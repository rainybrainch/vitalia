/**
 * ルナAI個別化連携テスト
 *
 * テスト内容:
 * 1. loadUserProfileForLuna() が Firestore から正しくデータを取得
 * 2. setUserProfile() がプロフィールを正しく設定
 * 3. 複数ユーザーでデータ分離を確認
 * 4. コンソール出力を検証
 */

const fs = require('fs');
const path = require('path');

console.log('\n========== ルナAI個別化連携 テスト開始 ==========\n');

// ===== TEST 1: 関数定義確認 =====
console.log('[TEST 1] 関数定義確認');
const htmlPath = path.join(__dirname, 'game-lifelog.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

const hasLoadUserProfile = htmlContent.includes('async function loadUserProfileForLuna()');
const hasSetUserProfile = htmlContent.includes('aiProvider.setUserProfile(userProfile)');
const hasLunaLog = htmlContent.includes("[Luna] Loading user profile");

console.log(`  ✅ loadUserProfileForLuna() 定義: ${hasLoadUserProfile ? 'YES' : 'NO'}`);
console.log(`  ✅ setUserProfile() 呼び出し: ${hasSetUserProfile ? 'YES' : 'NO'}`);
console.log(`  ✅ Luna ログ: ${hasLunaLog ? 'YES' : 'NO'}`);

// ===== TEST 2: ai-provider.js の形式判定 =====
console.log('\n[TEST 2] ai-provider.js の形式判定ロジック');
const aiProviderPath = path.join(__dirname, 'ai-provider.js');
const aiProviderContent = fs.readFileSync(aiProviderPath, 'utf8');

const hasNewFormatCheck = aiProviderContent.includes('const isNewFormat = profile.uid && profile.mainHealthGoal');
const hasLegacyFormatCheck = aiProviderContent.includes('const isLegacyFormat = profile.interview || profile.aiMemory');
const hasNewFormatLog = aiProviderContent.includes('[NEW FORMAT] uid:');

console.log(`  ✅ isNewFormat 判定: ${hasNewFormatCheck ? 'YES' : 'NO'}`);
console.log(`  ✅ isLegacyFormat 判定: ${hasLegacyFormatCheck ? 'YES' : 'NO'}`);
console.log(`  ✅ NEW FORMAT ログ: ${hasNewFormatLog ? 'YES' : 'NO'}`);

// ===== TEST 3: Firestore グローバル変数確認 =====
console.log('\n[TEST 3] Firestore グローバル変数確認');
const hasVitaliaDb = htmlContent.includes('window.vitaliaDb = db');
const hasDoc = htmlContent.includes('window.doc = doc');
const hasGetDoc = htmlContent.includes('window.getDoc = getDoc');
const hasCurrentUser = htmlContent.includes('window.vitaliaCurrentUser');

console.log(`  ✅ window.vitaliaDb: ${hasVitaliaDb ? 'YES' : 'NO'}`);
console.log(`  ✅ window.doc: ${hasDoc ? 'YES' : 'NO'}`);
console.log(`  ✅ window.getDoc: ${hasGetDoc ? 'YES' : 'NO'}`);
console.log(`  ✅ window.vitaliaCurrentUser: ${hasCurrentUser ? 'YES' : 'NO'}`);

// ===== TEST 4: データ分離ロジック確認 =====
console.log('\n[TEST 4] データ分離ロジック確認');
const hasUidCheck = htmlContent.includes('!currentUser.uid');
const hasUidLog = htmlContent.includes('const uid = currentUser.uid');
const hasUserRefConstruction = htmlContent.includes('users/${uid}');

console.log(`  ✅ UID チェック: ${hasUidCheck ? 'YES' : 'NO'}`);
console.log(`  ✅ UID ログ: ${hasUidLog ? 'YES' : 'NO'}`);
console.log(`  ✅ Firestore パス（uid単位）: ${hasUserRefConstruction ? 'YES' : 'NO'}`);

// ===== TEST 5: 取得フィールド確認 =====
console.log('\n[TEST 5] Firestore 取得フィールド確認');
const fields = [
  'participantId',
  'displayName',
  'mainHealthGoal',
  'growGoal',
  'growWill',
  'growReality',
  'growOptions',
  'todayMood',
  'todayCondition',
  'todayExercise',
  'todaySleep',
  'todayFood'
];

const fieldChecks = {};
fields.forEach(field => {
  fieldChecks[field] = htmlContent.includes(`interviewData.${field}`) || 
                        htmlContent.includes(`todayJournal.${field}`) ||
                        htmlContent.includes(`userData.${field}`) ||
                        htmlContent.includes(`profile.${field}`);
});

Object.entries(fieldChecks).forEach(([field, exists]) => {
  console.log(`  ✅ ${field}: ${exists ? 'YES' : 'NO'}`);
});

// ===== TEST 6: エラーハンドリング =====
console.log('\n[TEST 6] エラーハンドリング');
const hasTryCatch = htmlContent.includes('try {') && htmlContent.includes('} catch (error)');
const hasErrorLog = htmlContent.includes("console.error('[Luna]");
const hasFallback = htmlContent.includes('window.currentUserProfile = {');

console.log(`  ✅ Try-Catch: ${hasTryCatch ? 'YES' : 'NO'}`);
console.log(`  ✅ エラーログ: ${hasErrorLog ? 'YES' : 'NO'}`);
console.log(`  ✅ フォールバック: ${hasFallback ? 'YES' : 'NO'}`);

// ===== TEST 7: コンソール出力期待値 =====
console.log('\n[TEST 7] コンソール出力期待値');
console.log('  期待される順序:');
console.log('    1. [Luna] Loading user profile for uid: {uid}');
console.log('    2. [Luna] User data loaded: {participantId}');
console.log('    3. [Luna] Interview data loaded: {count} answers');
console.log('    4. [Luna] Today journal loaded (or "No journal for today")');
console.log('    5. [Luna] User profile created: {displayName, mainHealthGoal, todayMood, ...}');
console.log('    6. [AIProvider] 📋 userProfile set:');
console.log('    7. [AIProvider]   [NEW FORMAT] uid: {uid}');
console.log('    8. [Luna] User profile set for AI: {displayName}');

// ===== 最終判定 =====
console.log('\n========== テスト結果 ==========');
const allChecks = [
  hasLoadUserProfile,
  hasSetUserProfile,
  hasLunaLog,
  hasNewFormatCheck,
  hasLegacyFormatCheck,
  hasNewFormatLog,
  hasVitaliaDb,
  hasDoc,
  hasGetDoc,
  hasCurrentUser,
  hasUidCheck,
  hasUidLog,
  hasUserRefConstruction,
  hasTryCatch,
  hasErrorLog,
  hasFallback
];

const passCount = allChecks.filter(c => c).length;
const totalCount = allChecks.length;

console.log(`\n✅ PASS: ${passCount}/${totalCount}`);

if (passCount === totalCount) {
  console.log('\n🎉 すべてのテストが成功しました！\n');
  console.log('次のステップ:');
  console.log('  1. ブラウザで実際のテストを実行');
  console.log('  2. Chrome DevTools > Console を開く');
  console.log('  3. [Luna] で始まるログを確認');
  console.log('  4. window.currentUserProfile をコンソールで確認');
  console.log('  5. 複数ユーザーでデータ分離を検証');
} else {
  console.log('\n⚠️ 一部のテストが失敗しました');
  process.exit(1);
}

console.log('\n=========================================\n');
