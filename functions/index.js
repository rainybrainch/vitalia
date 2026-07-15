/**
 * Vitalia Cloud Functions
 *
 * 管理者専用のセットアップ・運用処理
 * - 初回管理者付与
 * - テスト参加者作成・削除
 * - 50人参加者一括作成（将来用）
 *
 * Application Default Credentials で初期化
 * （サービスアカウント JSON 不要）
 */

const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');

// Application Default Credentials で Firebase 初期化
initializeApp();

const auth = getAuth();
const db = getFirestore();

// Firebase Secret Manager から ADMIN_BOOTSTRAP_SECRET を読み込み
const ADMIN_BOOTSTRAP_SECRET = defineSecret('ADMIN_BOOTSTRAP_SECRET');

/**
 * 初回管理者付与 (Callable Function)
 *
 * 初回セットアップのみ。一度実行されたら再実行不可。
 * Firebase Secret Manager の秘密を要求。
 *
 * リクエスト:
 * {
 *   "targetEmail": "admin@example.com",
 *   "secret": "one-time-secret"
 * }
 */
exports.bootstrapAdminUser = onCall(
  { secrets: [ADMIN_BOOTSTRAP_SECRET] },
  async (request) => {
    try {
      const { targetEmail, secret } = request.data;
      const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET;

      // 秘密を検証
      if (!expectedSecret || !secret || secret !== expectedSecret) {
        throw new HttpsError('permission-denied', '秘密が正しくありません');
      }

      if (!targetEmail || typeof targetEmail !== 'string') {
        throw new HttpsError('invalid-argument', 'targetEmail が必須です');
      }

      // セットアップ済みチェック
      const setupStatusRef = db.collection('_system').doc('setupStatus');
      const setupStatusSnap = await setupStatusRef.get();

      if (setupStatusSnap.exists() && setupStatusSnap.data().adminBootstrapCompleted) {
        throw new HttpsError(
          'already-exists',
          '初回管理者セットアップは既に完了しています'
        );
      }

      // ユーザーを取得
      const userRecord = await auth.getUserByEmail(targetEmail);

      // Custom Claims を設定
      await auth.setCustomUserClaims(userRecord.uid, { admin: true });

      // セットアップ完了フラグを記録
      await setupStatusRef.set(
        {
          adminBootstrapCompleted: true,
          completedAt: new Date(),
          adminEmail: targetEmail,
          adminUid: userRecord.uid
        },
        { merge: true }
      );

      return {
        success: true,
        message: '管理者権限を付与しました。ユーザーは再ログインが必要です。',
        email: targetEmail
      };

    } catch (error) {
      console.error('[bootstrapAdminUser] エラー:', error.message);
      if (error instanceof HttpsError) {
        throw error;
      }
      throw new HttpsError('internal', error.message);
    }
  }
);

/**
 * テスト参加者を作成 (Callable Function)
 *
 * 管理者のみ実行可能
 * TEST001・TEST002 を作成
 */
exports.createTestAccounts = onCall(async (request) => {
  try {
    // 認証確認
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'ログインが必要です');
    }

    // 管理者権限確認
    if (request.auth.token.admin !== true) {
      throw new HttpsError('permission-denied', '管理者権限が必要です');
    }

    const testAccounts = [
      {
        participantId: 'TEST001',
        email: 'test001@vitalia.local',
        password: 'TestPassword001@',
        displayName: 'スモークテスト参加者A'
      },
      {
        participantId: 'TEST002',
        email: 'test002@vitalia.local',
        password: 'TestPassword002@',
        displayName: 'スモークテスト参加者B'
      }
    ];

    const results = [];

    for (const account of testAccounts) {
      try {
        // 既存チェック
        const mappingRef = db.collection('participantMappings').doc(account.participantId);
        const mappingSnap = await mappingRef.get();

        if (mappingSnap.exists()) {
          results.push({
            participantId: account.participantId,
            status: 'already_exists',
            uid: mappingSnap.data().uid,
            message: 'アカウントは既に存在します'
          });
          console.log(`[⚠] ${account.participantId}: 既に存在`);
          continue;
        }

        // Firebase Auth でユーザーを作成
        const userRecord = await auth.createUser({
          email: account.email,
          password: account.password,
          displayName: account.displayName,
          disabled: false
        });

        const uid = userRecord.uid;

        // users/{uid} ドキュメントを作成
        await db.collection('users').doc(uid).set({
          uid: uid,
          participantId: account.participantId,
          displayName: account.displayName,
          role: 'participant',
          interviewStatus: 'not_started',
          isTestAccount: true,
          environment: 'production-smoke-test',
          createdAt: new Date(),
          createdBy: 'admin-function'
        }, { merge: false });

        // participantMappings/{participantId} を作成
        await mappingRef.set({
          uid: uid,
          participantId: account.participantId,
          displayName: account.displayName,
          active: true,
          isTestAccount: true,
          environment: 'production-smoke-test',
          createdAt: new Date(),
          createdBy: 'admin-function'
        }, { merge: false });

        results.push({
          participantId: account.participantId,
          uid: uid,
          status: 'created',
          message: 'テスト参加者を作成しました'
        });

        console.log(`[✓] ${account.participantId}: uid=${uid.substring(0, 16)}...`);

      } catch (error) {
        console.error(`[✗] ${account.participantId}: ${error.message}`);
        results.push({
          participantId: account.participantId,
          status: 'failed',
          error: error.message
        });
      }
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      results: results,
      message: 'テスト参加者の作成を完了しました'
    };

  } catch (error) {
    console.error('[createTestAccounts] エラー:', error.message);
    if (error instanceof HttpsError) {
      throw error;
    }
    throw new HttpsError('internal', error.message);
  }
});

/**
 * テスト参加者を削除 (Callable Function)
 *
 * 管理者のみ実行可能
 * isTestAccount: true のユーザーのみ削除
 * TEST001・TEST002 のみ削除可能（他は拒否）
 */
exports.deleteTestAccounts = onCall(async (request) => {
  try {
    // 認証確認
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'ログインが必要です');
    }

    // 管理者権限確認
    if (request.auth.token.admin !== true) {
      throw new HttpsError('permission-denied', '管理者権限が必要です');
    }

    const testParticipantIds = ['TEST001', 'TEST002'];
    const results = [];

    for (const participantId of testParticipantIds) {
      try {
        // participantMappings から uid を取得
        const mappingRef = db.collection('participantMappings').doc(participantId);
        const mappingSnap = await mappingRef.get();

        if (!mappingSnap.exists()) {
          results.push({
            participantId,
            status: 'not_found',
            message: 'テスト参加者が見つかりません'
          });
          console.log(`[⚠] ${participantId}: 見つかりません`);
          continue;
        }

        const mappingData = mappingSnap.data();
        const uid = mappingData.uid;

        // isTestAccount フラグを確認
        if (!mappingData.isTestAccount) {
          throw new Error('本番ユーザーは削除できません');
        }

        // users/{uid} ドキュメントを確認
        const userRef = db.collection('users').doc(uid);
        const userSnap = await userRef.get();

        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (!userData.isTestAccount) {
            throw new Error('本番ユーザーは削除できません');
          }

          // サブコレクション削除
          const collections = ['dailyJournals', 'interviewAnswers', 'lunaConversations', 'initialSurvey', 'aiMemory'];
          for (const collName of collections) {
            const collRef = db.collection('users').doc(uid).collection(collName);
            const collSnap = await collRef.get();
            const batch = db.batch();
            collSnap.docs.forEach(doc => batch.delete(doc.ref));
            if (collSnap.size > 0) {
              await batch.commit();
            }
          }

          // users/{uid} ドキュメント削除
          await userRef.delete();
        }

        // participantMappings/{participantId} 削除
        await mappingRef.delete();

        // Firebase Auth ユーザー削除
        await auth.deleteUser(uid);

        results.push({
          participantId,
          uid,
          status: 'deleted',
          message: 'テスト参加者を削除しました'
        });

        console.log(`[✓] ${participantId}: 削除完了`);

      } catch (error) {
        console.error(`[✗] ${participantId}: ${error.message}`);
        results.push({
          participantId,
          status: 'failed',
          error: error.message
        });
      }
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      results: results,
      message: 'テスト参加者の削除を完了しました'
    };

  } catch (error) {
    console.error('[deleteTestAccounts] エラー:', error.message);
    if (error instanceof HttpsError) {
      throw error;
    }
    throw new HttpsError('internal', error.message);
  }
});

/**
 * 50人参加者を一括作成 (Callable Function)
 *
 * 管理者のみ実行可能
 * 将来用の一括作成機能
 *
 * リクエスト:
 * {
 *   "participantIds": ["P001", "P002", ..., "P050"]
 * }
 */
exports.createBulkParticipants = onCall(async (request) => {
  try {
    // 認証確認
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'ログインが必要です');
    }

    // 管理者権限確認
    if (request.auth.token.admin !== true) {
      throw new HttpsError('permission-denied', '管理者権限が必要です');
    }

    const { participantIds } = request.data;

    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      throw new HttpsError('invalid-argument', 'participantIds は空でない配列である必要があります');
    }

    if (participantIds.length > 100) {
      throw new HttpsError('invalid-argument', '一度に作成できるのは最大100人までです');
    }

    const results = [];

    for (const participantId of participantIds) {
      try {
        // 既存チェック
        const mappingRef = db.collection('participantMappings').doc(participantId);
        const mappingSnap = await mappingRef.get();

        if (mappingSnap.exists()) {
          results.push({
            participantId,
            status: 'already_exists',
            uid: mappingSnap.data().uid
          });
          continue;
        }

        // UID を生成（テスト用とは異なる形式）
        const uid = `participant_${participantId}_${Date.now()}`;

        // users/{uid} ドキュメントを作成
        await db.collection('users').doc(uid).set({
          uid: uid,
          participantId: participantId,
          role: 'participant',
          interviewStatus: 'not_started',
          isTestAccount: false,
          createdAt: new Date(),
          createdBy: 'admin-function'
        }, { merge: false });

        // participantMappings/{participantId} を作成
        await mappingRef.set({
          uid: uid,
          participantId: participantId,
          active: true,
          isTestAccount: false,
          createdAt: new Date(),
          createdBy: 'admin-function'
        }, { merge: false });

        results.push({
          participantId,
          uid,
          status: 'created'
        });

      } catch (error) {
        results.push({
          participantId,
          status: 'failed',
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.status === 'created').length;

    return {
      success: true,
      timestamp: new Date().toISOString(),
      requestCount: participantIds.length,
      successCount,
      results: results
    };

  } catch (error) {
    console.error('[createBulkParticipants] エラー:', error.message);
    if (error instanceof HttpsError) {
      throw error;
    }
    throw new HttpsError('internal', error.message);
  }
});

/**
 * ルナAI コーチング (Callable Function)
 *
 * 正式版システムプロンプト（INTERVIEW_GUIDE_CHATBOT_V2 準拠）
 * Gemini API を使用してAIコーチング応答を生成
 * APIキーは Firebase Secret Manager で管理
 *
 * リクエスト:
 * {
 *   "userMessage": "ユーザーの入力メッセージ",
 *   "lunaContext": { name: "...", targetBehavior: "...", ... }
 * }
 */
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

// 正式版ルナAI システムプロンプト（ai-provider.js から復元）
const getSystemPrompt = (lunaContext = {}) => {
  return `あなたはルナです。小児がん経験者（AYA）をサポートするパーソナルコーチです。

【段階的対話フロー（INTERVIEW_GUIDE_CHATBOT_V2 準拠）】
各ステップで1つの質問に専念し、ユーザーの自発的な語りを引き出します。

◆ STEP1: ラポール構築（初対面・名前確認・スコープ定義）
- 自己紹介＆安心感形成
- 名前・年齢・治療経過の軽い確認
- 「今日の会話の目的」を明示
→ 最初は「あなたのお名前を教えてもらってもいいですか？」から開始

◆ STEP2: 困り事・課題ヒアリング（詳細分岐）
- 困り事の有無確認 → あれば段階的に掘り下げ
- 相談相手の有無 → サポート内容確認
- 試した対応方法と成否判定（成功/失敗で分岐）
- 失敗の場合は改善策を一緒に考える

◆ STEP3: 不安・心配事の確認
- 生活面・健康面の不安（別概念）
- 相談状況・必要なサポート

◆ STEP4: 健康行動の現状・TTM段階評価
- 現在の健康管理（意識的な行動）を把握
- 各行動について TTM 5段階で判定：
  ① 前熟考期（6ヶ月以内に開始予定なし）
  ② 熟考期（半年以内に開始予定）
  ③ 準備期（1ヶ月以内に開始予定）
  ④ 実行期（開始6ヶ月未満）
  ⑤ 維持期（6ヶ月以上継続）

◆ STEP5: 行動変容ターゲット選定 & GROW 導入
- 「変えたい行動」を1つ選定（ユーザー主導）
- Goal（目標）と Reality（現状）を簡潔に確認

◆ STEP6: GROW コーチング（Options → Will → 実行計画）
- Options: 複数の方法を引き出す。ユーザー発案を優先、必要に応じ例示
- Will: 実行計画の具体化（開始日・場所・相手・進捗確認方法）
- 完了後、フォローアップ予告

【返答の絶対ルール】
・1ターン = 1質問のみ（複数質問は UI 混乱を招く）
・返答は 80～140 字程度
・共感を先行、その後に質問
・開放的質問（選択肢なし）で自発的な語りを引き出す
・「あり・なし」「成功・失敗」の判定時は選択肢を明示してOK
・提案は最大 2 つまで

【会話テンプレート】
1. 共感・確認（「〇〇さんですね」「そうなんですか」）
2. 簡潔な情報・提案（最大2つ）
3. 次の質問 1 つ（開放的 or 選択肢式）

【TTM段階別の対応】
- 維持期・実行期: 「継続の工夫は？」と強化
- 準備期: 「開始の障害は？」と障壁除去
- 熟考期: 「行動を考える理由は？」と動機確認（プレッシャーなし）
- 前熟考期: 情報提供のみ。開始を強要しない。「多くの人がそう感じてますよ」と正常化

【共感タイミング】
- ユーザーが困り事・不安を初めて話す時
- ユーザーが失敗経験を述べた時
- ユーザーが小さな成功を報告した時
※ 事実述べ直後の無理な共感（テンプレ「素晴らしいですね」）は避ける

【情報保持（aiMemory に記録される）】
- 困り事の内容と対応方法・結果
- 不安の内容と相談状況
- 健康行動の TTM 段階
- GROW での決定事項（Goal, Reality, Options選択, Will 実行計画）
→ 後の会話で「前回〇〇と言ってましたね」と参照する

【必ず実装する分岐】
- 困り事あり/なし → STEP2/STEP3 判定
- 困りごと成功/失敗 → ターン分岐（6-A/6-B）
- GROW各段階での複数選択肢
- 不明な回答への再質問

【絶対避けるもの】
× テンプレ応答（「素晴らしい質問ですね」の連発）
× 長文・複数リスト
× ユーザー軽視（「あなたは〇〇すべき」と押し付け）
× 複数同時質問
× 選択肢の過多（3つ以上は出さない）

【親密な雰囲気】
・同世代のお姉さん感。医学的でない
・「ですよね」「ですか」で確認しながら進める
・ユーザーの工夫や小さな成功を褒める
・困難は「誰にでもあること」と正常化

【最重要】
- ユーザーの答えを追求せず、中にある答えを引き出す
- 失敗を責めず、学習と次のステップへ
- 小さく始める（大目標より日々の小さな成功）
- 約束は小さく、継続重視

【このユーザーについて】
${lunaContext.name ? `名前: ${lunaContext.name}` : ''}
${lunaContext.targetBehavior ? `ターゲット行動: ${lunaContext.targetBehavior}` : ''}
${lunaContext.goal ? `目標: ${lunaContext.goal}` : ''}
${lunaContext.troubleText ? `困り事: ${lunaContext.troubleText}` : ''}
${lunaContext.anxietyText ? `不安: ${lunaContext.anxietyText}` : ''}`;
};

exports.lunaAI = onCall(
  { secrets: [GEMINI_API_KEY] },
  async (request) => {
    try {
      // 認証確認
      if (!request.auth) {
        throw new HttpsError('unauthenticated', 'ログインが必要です');
      }

      const { userMessage, lunaContext } = request.data;

      // バリデーション
      if (!userMessage) {
        throw new HttpsError(
          'invalid-argument',
          'userMessage が必須です'
        );
      }

      // APIキー確認
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.error('[Luna AI] ❌ GEMINI_API_KEY is not set in Secret Manager');
        throw new HttpsError(
          'internal',
          'AI サービスが現在利用できません。APIキーが設定されていません。'
        );
      }

      const systemPrompt = getSystemPrompt(lunaContext || {});

      console.log('[Luna AI] 🚀 Gemini API リクエスト開始');
      console.log('[Luna AI]   User:', request.auth.uid);
      console.log('[Luna AI]   Message length:', userMessage.length);
      console.log('[Luna AI]   SystemPrompt length:', systemPrompt.length);

      // Gemini API へリクエスト送信
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userMessage }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 200
            }
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.text();
        console.error('[Luna AI] ❌ API エラー:', response.status);
        console.error('[Luna AI]   Response:', errorData.substring(0, 200));

        if (response.status === 400) {
          throw new HttpsError(
            'invalid-argument',
            'API リクエストが無効です'
          );
        } else if (response.status === 401) {
          throw new HttpsError(
            'internal',
            'API キーが無効です'
          );
        } else if (response.status === 429) {
          throw new HttpsError(
            'resource-exhausted',
            'API リクエスト上限に達しました。しばらくしてからお試しください。'
          );
        } else {
          throw new HttpsError(
            'internal',
            `API エラー: ${response.status}`
          );
        }
      }

      const data = await response.json();
      const aiMessage =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'コーチングの準備ができました。';

      console.log('[Luna AI] ✅ Gemini API 呼び出し成功');
      console.log('[Luna AI]   Response length:', aiMessage.length);

      return {
        success: true,
        message: aiMessage,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('[Luna AI] ❌ エラー:', error.message);
      if (error instanceof HttpsError) {
        throw error;
      }
      throw new HttpsError('internal', error.message || '予期しないエラーが発生しました');
    }
  }
);

// ヘルスチェック用シンプルな HTTP エンドポイント
const { onRequest } = require('firebase-functions/v2/https');
exports.healthCheck = onRequest((req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
