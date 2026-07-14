/**
 * Production Smoke Test for Vitalia - Version 2
 *
 * 簡潔版：主要機能の検証
 *
 * 実行：
 *   npm run test:production-smoke
 */

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const screenshotsDir = path.join(__dirname, '../test-results/production-smoke-v2');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

const testRunId = `smoke-v2-${Date.now()}`;
let results = {
  userA_uid: null,
  userB_uid: null,
  tests: {}
};

async function takeScreenshot(page, name) {
  const filePath = path.join(screenshotsDir, `${name}.png`);
  try {
    await page.screenshot({ path: filePath });
    console.log(`📸 ${name}`);
  } catch (e) {
    console.log(`⚠️  Screenshot failed: ${name}`);
  }
}

async function getUid(page) {
  try {
    return await page.evaluate(() => {
      return window.auth?.currentUser?.uid || null;
    });
  } catch (e) {
    console.log('UID取得失敗:', e.message);
    return null;
  }
}

test('本番URL確認', async ({ page }) => {
  console.log('\n🔍 本番URL接続確認');
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(2000);

  const title = await page.title();
  console.log(`✓ Page title: ${title}`);
  results.tests['page_load'] = 'PASS';

  await takeScreenshot(page, '00-landing');
});

test('ユーザーA: ゲスト認証', async ({ browser }) => {
  console.log('\n🟢 ユーザーA: ゲスト認証');
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(3000);

    await takeScreenshot(page, '01-A-landing');

    // ゲストボタン検索（複数パターン試行）
    let guestBtn = null;
    const selectors = [
      'text=ゲストで続行',
      'text=ゲスト',
      'button:has-text("続行")',
      '[onclick*="showGuestOption"]',
      'button.btn-secondary'
    ];

    for (const selector of selectors) {
      try {
        guestBtn = await page.locator(selector).first();
        if (await guestBtn.isVisible({ timeout: 2000 })) {
          console.log(`✓ Found guest button with selector: ${selector}`);
          break;
        }
      } catch (e) {}
    }

    if (!guestBtn || !await guestBtn.isVisible()) {
      // ボタンテキストで検索
      const buttons = await page.locator('button').all();
      for (const btn of buttons) {
        const text = await btn.textContent();
        if (text.includes('ゲスト') || text.includes('続行')) {
          guestBtn = btn;
          break;
        }
      }
    }

    if (guestBtn && await guestBtn.isVisible()) {
      await guestBtn.click();
      await page.waitForTimeout(3000);
    }

    const uid = await getUid(page);
    results.userA_uid = uid;

    console.log(`✓ User A UID: ${uid ? uid.substring(0, 12) + '...' : 'NOT FOUND'}`);
    results.tests['A_auth'] = uid ? 'PASS' : 'FAIL';

    await takeScreenshot(page, '02-A-authenticated');

  } finally {
    await context.close();
  }
});

test('ユーザーB: データ分離', async ({ browser }) => {
  console.log('\n🔵 ユーザーB: データ分離');
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(3000);

    // ゲストボタンをクリック
    const buttons = await page.locator('button').all();
    let clicked = false;
    for (const btn of buttons) {
      const text = await btn.textContent();
      if (text.includes('ゲスト') || text.includes('続行')) {
        await btn.click();
        clicked = true;
        break;
      }
    }

    await page.waitForTimeout(3000);

    const uid = await getUid(page);
    results.userB_uid = uid;

    console.log(`✓ User B UID: ${uid ? uid.substring(0, 12) + '...' : 'NOT FOUND'}`);

    const uidsAreDifferent = results.userA_uid && results.userB_uid && results.userA_uid !== results.userB_uid;
    console.log(`✓ UIDs are different: ${uidsAreDifferent ? 'YES' : 'NO'}`);

    results.tests['B_separate_uid'] = uidsAreDifferent ? 'PASS' : 'FAIL';

    await takeScreenshot(page, '03-B-separate');

  } finally {
    await context.close();
  }
});

test('Firestore接続確認', async ({ page }) => {
  console.log('\n📊 Firestore接続確認');
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(2000);

  const hasFirebase = await page.evaluate(() => {
    return !!window.db && !!window.getDoc && !!window.setDoc;
  });

  console.log(`✓ Firebase SDK available: ${hasFirebase ? 'YES' : 'NO'}`);
  results.tests['firebase_sdk'] = hasFirebase ? 'PASS' : 'FAIL';
});

test('最終報告', async () => {
  console.log('\n\n========================================');
  console.log('📋 PRODUCTION SMOKE TEST REPORT (v2)');
  console.log('========================================\n');

  console.log(`Test Run ID: ${testRunId}`);
  console.log(`Timestamp: ${new Date().toISOString()}`);
  console.log(`\nUser A UID: ${results.userA_uid ? results.userA_uid.substring(0, 12) + '...' : 'NOT FOUND'}`);
  console.log(`User B UID: ${results.userB_uid ? results.userB_uid.substring(0, 12) + '...' : 'NOT FOUND'}`);

  console.log('\n📊 Test Results:\n');
  Object.entries(results.tests).forEach(([name, result]) => {
    const icon = result === 'PASS' ? '✅' : '❌';
    console.log(`${icon} ${name}: ${result}`);
  });

  const passCount = Object.values(results.tests).filter(r => r === 'PASS').length;
  const totalCount = Object.values(results.tests).length;

  console.log(`\n📈 Summary: ${passCount}/${totalCount} tests passed`);
  console.log(`\n📁 Results: ${screenshotsDir}`);
  console.log('========================================\n');

  // JSON 保存
  const reportPath = path.join(screenshotsDir, 'report.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    testRunId,
    timestamp: new Date().toISOString(),
    userA_uid: results.userA_uid ? results.userA_uid.substring(0, 12) + '...' : null,
    userB_uid: results.userB_uid ? results.userB_uid.substring(0, 12) + '...' : null,
    results: results.tests,
    summary: `${passCount}/${totalCount} passed`
  }, null, 2));

  console.log(`📄 JSON report saved\n`);
});
