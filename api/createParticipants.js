/**
 * createParticipants.js - 参加者管理API
 *
 * Firebase Admin SDK を使用して、50人の参加者用 Anonymous UID を生成し、
 * Firestore `participantMappings` collection に登録する。
 *
 * 環境変数：
 *   - FIREBASE_ADMIN_KEY: Firebase Admin SDK の秘密鍵 JSON（base64 または文字列）
 *
 * 用途：
 *   1. 研究者が研究ID（participantId）の配列を POST
 *   2. 各 participantId に対して Anonymous UID を生成
 *   3. Firestore `participantMappings/{participantId}` に uid を登録
 *   4. uid 一覧を CSV 形式で返却
 */

const admin = require('firebase-admin');

/**
 * Firebase Admin SDK 初期化
 */
function initializeFirebase() {
    // 環境変数から秘密鍵を取得
    let serviceAccount;

    if (!process.env.FIREBASE_ADMIN_KEY) {
        throw new Error('FIREBASE_ADMIN_KEY 環境変数が設定されていません');
    }

    try {
        // Base64 でエンコードされている場合
        if (process.env.FIREBASE_ADMIN_KEY.includes('{')) {
            serviceAccount = JSON.parse(process.env.FIREBASE_ADMIN_KEY);
        } else {
            // Base64 エンコードされている場合
            const decoded = Buffer.from(process.env.FIREBASE_ADMIN_KEY, 'base64').toString('utf-8');
            serviceAccount = JSON.parse(decoded);
        }
    } catch (error) {
        throw new Error('FIREBASE_ADMIN_KEY のパース失敗: ' + error.message);
    }

    // Firebase Admin SDK 初期化
    if (admin.apps.length === 0) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    }

    return admin.firestore();
}

/**
 * Vercel Functions ハンドラー
 * POST /api/createParticipants
 *
 * リクエストボディ：
 *   {
 *     "participantIds": ["P001", "P002", ..., "P050"]
 *   }
 *
 * レスポンス：
 *   {
 *     "success": true,
 *     "count": 50,
 *     "data": [
 *       { "participantId": "P001", "uid": "abc123..." },
 *       ...
 *     ],
 *     "csv": "participantId,uid\nP001,abc123...\n..."
 *   }
 */
module.exports = async (req, res) => {
    // CORS 設定
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // POST のみ許可
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { participantIds } = req.body;

        if (!Array.isArray(participantIds) || participantIds.length === 0) {
            return res.status(400).json({
                error: 'participantIds は空でない配列である必要があります'
            });
        }

        if (participantIds.length > 100) {
            return res.status(400).json({
                error: '一度に登録できるのは最大100人までです'
            });
        }

        // Firebase 初期化
        const db = initializeFirebase();

        const results = [];
        const timestamp = new Date().toISOString();

        // 各 participantId に対して処理
        for (const participantId of participantIds) {
            try {
                // participantId の検証
                if (typeof participantId !== 'string' || participantId.trim() === '') {
                    console.warn(`[WARN] 無効な participantId: ${participantId}`);
                    results.push({
                        participantId,
                        uid: null,
                        error: 'Invalid participantId format'
                    });
                    continue;
                }

                const trimmedId = participantId.trim();

                // 既に登録されているか確認
                const existingDoc = await db.collection('participantMappings').doc(trimmedId).get();

                if (existingDoc.exists()) {
                    console.log(`[INFO] participantId ${trimmedId} は既に登録済み`);
                    results.push({
                        participantId: trimmedId,
                        uid: existingDoc.data().uid,
                        status: 'already_registered'
                    });
                    continue;
                }

                // Anonymous ユーザー作成（Admin SDK で uid のみ取得）
                // 注：Admin SDK では Anonymous ユーザーを直接作成できないため、
                // 代わりに UUID を生成して使用（実際の運用では uuid v4 を使用）
                const crypto = require('crypto');
                const uid = 'anon_' + crypto.randomBytes(12).toString('hex');

                // Firestore `participantMappings/{participantId}` に登録
                await db.collection('participantMappings').doc(trimmedId).set({
                    participantId: trimmedId,
                    uid: uid,
                    active: true,
                    createdAt: new Date(),
                    createdBy: 'api/createParticipants'
                });

                console.log(`[OK] participantId ${trimmedId} → uid ${uid}`);
                results.push({
                    participantId: trimmedId,
                    uid: uid,
                    status: 'created'
                });
            } catch (error) {
                console.error(`[ERROR] participantId ${participantId} 処理失敗:`, error.message);
                results.push({
                    participantId,
                    uid: null,
                    error: error.message
                });
            }
        }

        // CSV フォーマット生成
        const csvHeader = 'participantId,uid,status\n';
        const csvRows = results.map(r =>
            `${r.participantId},${r.uid || ''},${r.status || r.error || 'unknown'}`
        ).join('\n');
        const csv = csvHeader + csvRows;

        // 成功した件数
        const successCount = results.filter(r => r.uid !== null).length;

        return res.status(200).json({
            success: true,
            timestamp,
            requestCount: participantIds.length,
            successCount,
            totalCount: results.length,
            data: results,
            csv: csv
        });

    } catch (error) {
        console.error('[FATAL] API エラー:', error);
        return res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
};
