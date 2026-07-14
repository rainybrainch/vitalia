/**
 * Production Smoke Test for Vitalia
 *
 * 本番環境での主要機能確認
 * - ユーザーA：匿名認証 → インタビュー → 日次記録 → METs → ルナAI → 会話復元
 * - ユーザーB：データ分離確認
 * - Firestore 保存確認（クライアント SDK 使用）
 *
 * 実行：
 *   npm run test:production-smoke
 *   npm run test:production-smoke:headed
 */

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// テスト結果ディレクトリ
const screenshotsDir = path.join(__dirname, '../test-results/production-smoke');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

// テスト実行ID
const testRunId = `smoke-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)}`;

let userAUid = null;
let userBUid = null;
const testResults = {};

/**
 * スクリーンショット保存ヘルパー
 */
async function takeScreenshot(page, name) {
  const filePath = path.join(screenshotsDir, `${name}.png`);
  await page.screenshot({ path: filePath });
  console.log(`📸 Screenshot: ${filePath}`);
  return filePath;
}

/**
 * UID 取得ヘルパー（クライアント SDK から）
 */
async function getUid(page) {
  return await page.evaluate(() => {
    // Firebase Auth クライアント状態から取得
    if (window.auth && window.auth.currentUser) {
      return window.auth.currentUser.uid;
    }
    return null;
  });
}

/**
 * Firestore ドキュメント読取ヘルパー（クライアント SDK）
 */
async function getFirestoreDoc(page, path) {
  return await page.evaluate((docPath) => {
    if (!window.db || !window.doc || !window.getDoc) {
      console.error('Firestore SDK not available');
      return null;
    }

    return new Promise(async (resolve) => {
      try {
        const docRef = window.doc(window.db, ...docPath.split('/'));
        const docSnap = await window.getDoc(docRef);
        if (docSnap.exists()) {
          resolve(docSnap.data());
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('Firestore error:', error.message);
        resolve(null);
      }
    });
  }, path);
}

/**
 * コンソール エラー キャプチャ
 */
async function captureConsoleErrors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', (error) => {
    errors.push(error.toString());
  });
  return errors;
}

// =====================================================================
// テスト：ユーザーA
// =====================================================================

test('A: 匿名認証とログイン', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🟢 Test A-1: 匿名認証とログイン [${testRunId}]`);

    // 本番 URL を開く
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // 「ゲストで続行」ボタンをクリック
    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();

    // ログイン完了を待つ
    await page.waitForTimeout(2000);

    // UID を取得
    userAUid = await getUid(page);
    console.log(`✓ User A UID: ${userAUid ? userAUid.substring(0, 16) + '...' : 'NOT FOUND'}`);

    testResults['A_anonymous_auth'] = userAUid ? 'PASS' : 'FAIL';

    // スクリーンショット
    await takeScreenshot(page, 'A-login');

    expect(userAUid).toBeTruthy();

  } finally {
    await context.close();
  }
});

// =====================================================================
test('A: インタビュー最低5問回答', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🟢 Test A-2: インタビュー5問回答`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // ゲストで続行
    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userAUid = await getUid(page);

    // インタビュー画面まで進む
    let questionCount = 0;
    const maxQuestions = 10;

    while (questionCount < maxQuestions) {
      // 質問フォーム要素を探す
      const inputFields = await page.locator('input[type="text"], textarea, select, input[type="radio"]').all();
      const submitBtn = await page.locator('button:has-text("次へ"), button:has-text("進む"), button:has-text("完了")').first();

      if (inputFields.length === 0) break;

      // ラジオボタンまたは選択肢をクリック
      const radioBtn = await page.locator('input[type="radio"]').first();
      if (radioBtn.isVisible()) {
        await radioBtn.check();
      } else {
        // テキスト入力
        const textInput = await page.locator('input[type="text"]').first();
        if (textInput.isVisible()) {
          await textInput.fill(`テスト回答 ${questionCount + 1}`);
        }
      }

      // 次へボタンをクリック
      if (await submitBtn.isVisible()) {
        await submitBtn.click();
        await page.waitForTimeout(500);
        questionCount++;
      } else {
        break;
      }

      if (questionCount >= 5) break;
    }

    console.log(`✓ Answered ${questionCount} questions`);
    testResults['A_interview_save'] = questionCount >= 5 ? 'PASS' : 'FAIL';

    await takeScreenshot(page, 'A-interview-before-reload');

    // Firestore に保存されたか確認
    await page.waitForTimeout(2000);
    const interviewData = await getFirestoreDoc(page, `users/${userAUid}/interviewAnswers`);
    console.log(`✓ Interview data saved: ${interviewData ? 'YES' : 'NO'}`);

    expect(questionCount >= 5).toBeTruthy();

  } finally {
    await context.close();
  }
});

// =====================================================================
test('A: 再読み込み後に途中再開', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🟢 Test A-3: 途中再開`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // ゲストで続行
    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userAUid = await getUid(page);

    // 前回の回答が復元されているか確認
    await page.waitForTimeout(1000);
    const interviewState = await page.evaluate(() => {
      return localStorage.getItem('interviewProgress') || null;
    });

    console.log(`✓ Interview state restored: ${interviewState ? 'YES' : 'NO'}`);
    testResults['A_resume'] = interviewState ? 'PASS' : 'FAIL';

    await takeScreenshot(page, 'A-interview-after-reload');

  } finally {
    await context.close();
  }
});

// =====================================================================
test('A: 日次健康管理とMETs', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🟢 Test A-4: 日次健康管理・METs`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userAUid = await getUid(page);

    // ホーム画面に移動
    const homeBtn = await page.locator('button:has-text("ホーム"), a:has-text("ホーム")').first();
    if (homeBtn.isVisible()) {
      await homeBtn.click();
      await page.waitForTimeout(1000);
    }

    // METs ボタンをクリック（3.5 METs）
    const metsBtn = await page.locator('button:has-text("ウォーキング"), text="3.5"').first();
    if (await metsBtn.isVisible()) {
      await metsBtn.click();
    }

    // 運動時間を入力（30分）
    const timeInput = await page.locator('input[placeholder*="時間"], input[placeholder*="分"]').first();
    if (timeInput.isVisible()) {
      await timeInput.fill('30');
    }

    // 体重を入力（60kg）
    const weightInput = await page.locator('input[placeholder*="体重"], input[placeholder*="kg"]').nth(1);
    if (await weightInput.isVisible()) {
      await weightInput.fill('60');
    }

    // 保存ボタンをクリック
    const saveBtn = await page.locator('button:has-text("保存"), button:has-text("記録")').first();
    if (saveBtn.isVisible()) {
      await saveBtn.click();
      await page.waitForTimeout(1000);
    }

    // 消費カロリーが表示されているか確認
    // 期待値: 3.5 * 60 * 0.5 * 1.05 = 110.3 kcal
    const calorieText = await page.textContent('.calorie, [id*="calorie"]');
    console.log(`✓ Calories displayed: ${calorieText ? 'YES' : 'NO'}`);
    testResults['A_mets'] = calorieText ? 'PASS' : 'FAIL';

    await takeScreenshot(page, 'A-mets');

  } finally {
    await context.close();
  }
});

// =====================================================================
test('A: ルナAI個別化応答', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🟢 Test A-5: ルナAI個別化応答`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userAUid = await getUid(page);

    // ルナAI画面に移動
    const lunaBtn = await page.locator('button:has-text("ルナ"), a:has-text("ルナ")').first();
    if (lunaBtn.isVisible()) {
      await lunaBtn.click();
      await page.waitForTimeout(1000);
    }

    // メッセージ入力
    const msgInput = await page.locator('input[placeholder*="メッセージ"], textarea[placeholder*="メッセージ"]').first();
    if (msgInput.isVisible()) {
      await msgInput.fill('今日何を意識したらいい？');

      // 送信ボタン
      const sendBtn = await page.locator('button:has-text("送信"), button[type="submit"]').first();
      await sendBtn.click();

      // AI応答を待つ
      await page.waitForTimeout(3000);

      // 応答が表示されているか確認
      const response = await page.textContent('.message, .response, [id*="response"]');
      console.log(`✓ Luna response: ${response ? 'YES' : 'NO'}`);
      testResults['A_luna'] = response ? 'PASS' : 'FAIL';

      await takeScreenshot(page, 'A-luna');
    } else {
      testResults['A_luna'] = 'SKIP - Luna button not found';
    }

  } finally {
    await context.close();
  }
});

// =====================================================================
test('A: 会話履歴復元', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🟢 Test A-6: 会話履歴復元`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userAUid = await getUid(page);

    // ルナAI画面に移動
    const lunaBtn = await page.locator('button:has-text("ルナ"), a:has-text("ルナ")').first();
    if (lunaBtn.isVisible()) {
      await lunaBtn.click();
      await page.waitForTimeout(1000);

      // ページ再読み込み
      await page.reload();
      await page.waitForTimeout(2000);

      // 過去会話が復元されているか確認
      const conversations = await page.locator('.message, .conversation').count();
      console.log(`✓ Conversations restored: ${conversations > 0 ? 'YES' : 'NO'}`);
      testResults['A_conversation_restore'] = conversations > 0 ? 'PASS' : 'FAIL';

      await takeScreenshot(page, 'A-luna-after-reload');
    }

  } finally {
    await context.close();
  }
});

// =====================================================================
// テスト：ユーザーB（データ分離確認）
// =====================================================================

test('B: 独立コンテキスト・異なるUID', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🔵 Test B-1: 独立コンテキスト・異なるUID`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userBUid = await getUid(page);

    console.log(`✓ User B UID: ${userBUid ? userBUid.substring(0, 16) + '...' : 'NOT FOUND'}`);
    console.log(`✓ UID different from A: ${userAUid !== userBUid ? 'YES' : 'NO'}`);

    testResults['B_separate_uid'] = (userBUid && userAUid !== userBUid) ? 'PASS' : 'FAIL';

    await takeScreenshot(page, 'B-login');

  } finally {
    await context.close();
  }
});

// =====================================================================
test('B: AのデータがBに見えない', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🔵 Test B-2: データ分離確認`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userBUid = await getUid(page);

    // B 自身のホーム画面を確認
    const homeBtn = await page.locator('button:has-text("ホーム"), a:has-text("ホーム")').first();
    if (homeBtn.isVisible()) {
      await homeBtn.click();
      await page.waitForTimeout(1000);
    }

    // B のデータのみ表示されることを確認
    const bData = await getFirestoreDoc(page, `users/${userBUid}/dailyJournals`);
    console.log(`✓ User B own data accessible: ${bData ? 'YES' : 'NO'}`);

    // A のデータにアクセスしようとする（拒否されるはず）
    const accessDenied = await page.evaluate(async (uidA) => {
      if (!window.db || !window.doc || !window.getDoc) return false;
      try {
        const docRef = window.doc(window.db, 'users', uidA, 'dailyJournals', 'test');
        const snap = await window.getDoc(docRef);
        return false; // アクセスできた場合は FAIL
      } catch (error) {
        return error.message.includes('permission');
      }
    }, userAUid);

    console.log(`✓ Access to A's data denied: ${accessDenied ? 'YES' : 'NO'}`);
    testResults['B_data_isolation'] = accessDenied ? 'PASS' : 'FAIL';

    await takeScreenshot(page, 'B-clean-state');

  } finally {
    await context.close();
  }
});

// =====================================================================
test('B: B自身のデータ保存・復元', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\n🔵 Test B-3: B自身のデータ保存・復元`);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const guestBtn = await page.locator('button:has-text("ゲストで続行"), button:has-text("続行")').first();
    await guestBtn.click();
    await page.waitForTimeout(2000);

    userBUid = await getUid(page);

    // B が気分を保存
    const moodBtn = await page.locator('button:has-text("気分"), select').first();
    if (moodBtn.isVisible()) {
      await moodBtn.click();
      await page.waitForTimeout(500);
    }

    // 保存後、ページ再読み込み
    await page.reload();
    await page.waitForTimeout(2000);

    // B のデータが復元されているか確認
    const bDataAfterReload = await getFirestoreDoc(page, `users/${userBUid}/dailyJournals`);
    console.log(`✓ User B data persisted after reload: ${bDataAfterReload ? 'YES' : 'NO'}`);

    testResults['B_persistence'] = bDataAfterReload ? 'PASS' : 'FAIL';

    await takeScreenshot(page, 'B-own-data');

  } finally {
    await context.close();
  }
});

// =====================================================================
// テスト：最終報告
// =====================================================================

test('Final Report', async () => {
  console.log('\n\n========================================');
  console.log('🎯 PRODUCTION SMOKE TEST REPORT');
  console.log('========================================\n');

  console.log('Test Run ID:', testRunId);
  console.log('Timestamp:', new Date().toISOString());
  console.log('User A UID (last 16):', userAUid ? userAUid.substring(0, 16) + '...' : 'NOT FOUND');
  console.log('User B UID (last 16):', userBUid ? userBUid.substring(0, 16) + '...' : 'NOT FOUND');

  console.log('\n📊 Test Results:\n');
  Object.entries(testResults).forEach(([test, result]) => {
    const status = result === 'PASS' ? '✅' : result === 'FAIL' ? '❌' : '⏭️ ';
    console.log(`${status} ${test}: ${result}`);
  });

  const passCount = Object.values(testResults).filter(r => r === 'PASS').length;
  const totalCount = Object.values(testResults).length;

  console.log(`\n📈 Summary: ${passCount}/${totalCount} tests passed`);
  console.log('\n📁 Screenshots saved to: test-results/production-smoke/');
  console.log('📋 Full report: playwright-report/index.html');
  console.log('========================================\n');

  // JSON 形式でも保存
  const reportPath = path.join(screenshotsDir, 'report.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    testRunId,
    timestamp: new Date().toISOString(),
    userA: userAUid ? userAUid.substring(0, 16) + '...' : null,
    userB: userBUid ? userBUid.substring(0, 16) + '...' : null,
    results: testResults,
    summary: `${passCount}/${totalCount} tests passed`
  }, null, 2));

  console.log(`📄 JSON report: ${reportPath}\n`);
});
