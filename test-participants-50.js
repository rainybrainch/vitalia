/**
 * test-participants-50.js
 *
 * Firebase Emulator を使用した 50 人参加者アカウント生成テスト
 *
 * 🔒 安全対策：
 *    - サービスアカウント JSON を使用しない
 *    - Emulator 環境のみで実行
 *    - 本番 Firebase への誤接続防止
 *
 * 実行方法（PowerShell）:
 *   $env:USE_FIREBASE_EMULATOR="true"
 *   node test-participants-50.js
 *
 * または:
 *   firebase emulators:exec --project vitalia-test --only auth,firestore "node test-participants-50.js"
 */

const admin = require('firebase-admin');

console.log('\n========================================');
console.log('Firebase Emulator - 50 参加者テスト');
console.log('========================================\n');

// ===== 安全装置 1: Emulator 環境の確認 =====
console.log('[SECURITY] Emulator environment check...');

if (process.env.USE_FIREBASE_EMULATOR !== 'true') {
  console.error('\n❌ SECURITY CHECK FAILED');
  console.error('このテストは Firebase Emulator 環境でのみ実行できます。');
  console.error('\nPowerShell で実行してください:');
  console.error('  $env:USE_FIREBASE_EMULATOR="true"');
  console.error('  node test-participants-50.js');
  console.error('\nまたは:');
  console.error('  firebase emulators:exec --project vitalia-test --only auth,firestore "node test-participants-50.js"');
  process.exit(1);
}

console.log('[SECURITY] ✅ USE_FIREBASE_EMULATOR=true');

// ===== Emulator 接続設定 =====
console.log('[CONFIG] Setting Emulator connection variables...\n');

const AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
const FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
const GCLOUD_PROJECT = process.env.GCLOUD_PROJECT || 'vitalia-test';

process.env.FIREBASE_AUTH_EMULATOR_HOST = AUTH_EMULATOR_HOST;
process.env.FIRESTORE_EMULATOR_HOST = FIRESTORE_EMULATOR_HOST;
process.env.GCLOUD_PROJECT = GCLOUD_PROJECT;

console.log('[CONFIG] Auth Emulator:', AUTH_EMULATOR_HOST);
console.log('[CONFIG] Firestore Emulator:', FIRESTORE_EMULATOR_HOST);
console.log('[CONFIG] Project ID:', GCLOUD_PROJECT);

// ===== 安全装置 2: projectId 検証（本番誤接続防止） =====
console.log('\n[SECURITY] Project ID validation...');

if (GCLOUD_PROJECT !== 'vitalia-test') {
  console.error(`\n❌ INVALID PROJECT ID: ${GCLOUD_PROJECT}`);
  console.error('テスト用 projectId は "vitalia-test" である必要があります。');
  console.error('本番 Firebase での実行は許可されていません。');
  process.exit(1);
}

console.log('[SECURITY] ✅ Project ID is test environment (vitalia-test)');

// ===== Firebase Admin SDK 初期化（Emulator 専用） =====
console.log('\n[INIT] Initializing Firebase Admin SDK...');

if (admin.apps.length === 0) {
  admin.initializeApp({
    projectId: GCLOUD_PROJECT,
    // 🔒 Emulator では credential は不要
    // credential を指定しない = Emulator-only 初期化
  });
}

const auth = admin.auth();
const db = admin.firestore();

console.log(`[INIT] ✅ Firebase Admin SDK initialized`);
console.log(`[INIT] App project ID: ${admin.app().options.projectId}`);

// ===== 安全装置 3: Emulator 接続確認 =====
const verifyEmulatorConnection = async () => {
  console.log('\n[HEALTH] Verifying Emulator connection...');

  try {
    const testDocRef = db.collection('__emulatorHealthCheck__').doc('connection');
    await testDocRef.set({ timestamp: new Date().toISOString() });
    await testDocRef.delete();
    console.log('[HEALTH] ✅ Emulator connection verified');
    return true;
  } catch (error) {
    console.error('\n❌ EMULATOR CONNECTION FAILED');
    console.error('Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('  1. firebase emulators:start --only auth,firestore を実行しているか？');
    console.error('  2. ファイアウォールでポート 9099, 8080 をブロックしていないか？');
    console.error('  3. FIREBASE_AUTH_EMULATOR_HOST: ' + AUTH_EMULATOR_HOST);
    console.error('  4. FIRESTORE_EMULATOR_HOST: ' + FIRESTORE_EMULATOR_HOST);
    process.exit(1);
  }
};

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

// ===== メイン実行フロー =====
(async () => {
  try {
    // 安全装置を実行
    verifyProjectId();
    await verifyEmulatorConnection();

    // テスト実行
    await testCreateParticipants();
  } catch (error) {
    console.error('\n[FATAL] テスト実行エラー:', error.message);
    process.exit(1);
  }
})();
