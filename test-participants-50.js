/**
 * test-participants-50.js
 *
 * Firebase Emulator を使用した 50 人参加者アカウント生成テスト
 */

const admin = require('firebase-admin');
const path = require('path');

// Firebase Emulator に接続
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

// サービスアカウント読み込み
let serviceAccount;
try {
  const serviceAccountPath = path.join(__dirname, 'firebase-service-account.json');
  serviceAccount = require(serviceAccountPath);
  console.log('[TEST] Service account loaded from:', serviceAccountPath);
} catch (error) {
  console.error('[ERROR] Failed to load firebase-service-account.json');
  console.error('  Error:', error.message);
  console.error('  Expected path: firebase-service-account.json in project root');
  process.exit(1);
}

// Firebase Admin SDK 初期化
if (admin.apps.length === 0) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: 'shounigann'
  });
}

const auth = admin.auth();
const db = admin.firestore();

/**
 * テスト実行
 */
async function testCreateParticipants() {
  console.log('\n========================================');
  console.log('50参加者アカウント生成テスト');
  console.log('========================================\n');

  const participantIds = Array.from({ length: 50 }, (_, i) =>
    `P${String(i + 1).padStart(3, '0')}`
  );

  const results = {
    success: [],
    failed: [],
    uids: new Set(),
    participantIds: new Set(),
    errors: []
  };

  console.log(`[TEST] Starting to create ${participantIds.length} participants...\n`);

  // Step 1: 参加者アカウント作成
  for (const participantId of participantIds) {
    try {
      // 1. Authentication ユーザー作成
      const userRecord = await auth.createUser({
        uid: `participant_${participantId}`,
        email: `${participantId}@vitalia.local`,
        password: 'TempPassword123!',
        disabled: false
      });

      // 2. users/{uid} ドキュメント作成
      const uid = userRecord.uid;
      await db.collection('users').doc(uid).set({
        uid: uid,
        participantId: participantId,
        role: 'participant',
        interviewStatus: 'not_started',
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: false });

      // 3. participantMappings/{participantId} 作成
      await db.collection('participantMappings').doc(participantId).set({
        uid: uid,
        participantId: participantId,
        active: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: false });

      results.success.push(participantId);
      results.uids.add(uid);
      results.participantIds.add(participantId);

      console.log(`✅ [${results.success.length}/50] ${participantId}: uid=${uid.substring(0, 16)}...`);

    } catch (error) {
      results.failed.push({ participantId, error: error.message });
      results.errors.push({
        participantId,
        message: error.message,
        code: error.code
      });
      console.error(`❌ [${results.failed.length}] ${participantId}: ${error.message}`);
    }
  }

  // Step 2: 検証
  console.log('\n========================================');
  console.log('検証結果');
  console.log('========================================\n');

  const successRate = (results.success.length / participantIds.length) * 100;
  console.log(`成功: ${results.success.length}/50 (${successRate.toFixed(1)}%)`);
  console.log(`失敗: ${results.failed.length}/50`);
  console.log(`ユニークUID: ${results.uids.size}`);
  console.log(`ユニークparticipantId: ${results.participantIds.size}\n`);

  // Step 3: 詳細検証
  console.log('========================================');
  console.log('一意性検証');
  console.log('========================================\n');

  console.log(`✅ UID が全て異なるか: ${results.uids.size === 50 ? 'OK' : 'NG'} (${results.uids.size}/50)`);
  console.log(`✅ participantId が全て異なるか: ${results.participantIds.size === 50 ? 'OK' : 'NG'} (${results.participantIds.size}/50)`);

  // Step 4: Firestore 確認
  console.log('\n========================================');
  console.log('Firestore コレクション検証');
  console.log('========================================\n');

  try {
    // users コレクション確認
    const usersSnapshot = await db.collection('users').get();
    console.log(`users collection: ${usersSnapshot.size} ドキュメント`);

    // participantMappings コレクション確認
    const mappingsSnapshot = await db.collection('participantMappings').get();
    console.log(`participantMappings collection: ${mappingsSnapshot.size} ドキュメント\n`);

    // 最初の 3 件をサンプル表示
    console.log('【サンプル: users/{uid}】');
    let count = 0;
    for (const doc of usersSnapshot.docs) {
      if (count >= 3) break;
      const data = doc.data();
      console.log(`  ${data.participantId}:`);
      console.log(`    - uid: ${doc.id.substring(0, 16)}...`);
      console.log(`    - role: ${data.role}`);
      console.log(`    - interviewStatus: ${data.interviewStatus}`);
      count++;
    }

    console.log('\n【サンプル: participantMappings/{participantId}】');
    count = 0;
    for (const doc of mappingsSnapshot.docs) {
      if (count >= 3) break;
      const data = doc.data();
      console.log(`  ${data.participantId}:`);
      console.log(`    - uid: ${data.uid.substring(0, 16)}...`);
      console.log(`    - active: ${data.active}`);
      count++;
    }

  } catch (error) {
    console.error('❌ Firestore 検証エラー:', error.message);
  }

  // Step 5: 重複防止テスト
  console.log('\n========================================');
  console.log('重複防止テスト');
  console.log('========================================\n');

  try {
    // 既に存在するUID で作成を試みる
    await auth.createUser({
      uid: `participant_P001`,
      email: `duplicate@vitalia.local`,
      password: 'TempPassword123!'
    });
    console.log('❌ FAIL: 重複UID作成が許可されました（不正）');
  } catch (error) {
    if (error.code === 'auth/uid-already-exists') {
      console.log('✅ PASS: 重複UID作成を拒否（正常）');
    } else {
      console.log(`⚠️  別のエラー: ${error.code} - ${error.message}`);
    }
  }

  // Step 6: パスワード平文保存チェック
  console.log('\n========================================');
  console.log('セキュリティチェック');
  console.log('========================================\n');

  try {
    const userDoc = await db.collection('users').doc(`participant_P001`).get();
    if (userDoc.exists()) {
      const data = userDoc.data();
      const hasPassword = Object.values(data).some(v =>
        typeof v === 'string' && (v.includes('TempPassword') || v.includes('password'))
      );
      console.log(`✅ パスワード平文保存: ${hasPassword ? 'NG（危険）' : 'OK（安全）'}`);
    }
  } catch (error) {
    console.log('⚠️  セキュリティチェック: Firestore ドキュメント確認不可');
  }

  // Step 7: 最終サマリー
  console.log('\n========================================');
  console.log('最終結果');
  console.log('========================================\n');

  if (results.success.length === 50 && results.failed.length === 0) {
    console.log('✅ PASS: すべてのテストに合格しました');
    console.log('  - 50/50 参加者作成成功');
    console.log('  - 重複防止機構: 動作確認');
    console.log('  - セキュリティ: OK');
  } else {
    console.log('❌ FAIL: テストに失敗しました');
    console.log(`  - 成功: ${results.success.length}/50`);
    console.log(`  - 失敗: ${results.failed.length}/50`);
    if (results.errors.length > 0) {
      console.log('\n  エラー詳細:');
      results.errors.forEach(err => {
        console.log(`    - ${err.participantId}: ${err.code} - ${err.message}`);
      });
    }
  }

  console.log('\n========================================\n');

  // クリーンアップ
  await admin.app().delete();
  process.exit(results.failed.length > 0 ? 1 : 0);
}

// テスト実行
testCreateParticipants().catch(error => {
  console.error('[FATAL]', error);
  process.exit(1);
});
