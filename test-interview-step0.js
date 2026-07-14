/**
 * Vitalia インタビューガイド テスト STEP 0
 * チュートリアル表示準備の自動テスト
 */

const { chromium } = require('playwright');

// テスト設定
const TEST_CONFIG = {
  baseURL: 'http://localhost:3000/小児がん/game.html?debug=true',
  testAccount: {
    email: 'test@example.com',
    password: 'Test123456'
  },
  timeout: 30000
};

async function runTest() {
  console.log('🚀 テスト開始: STEP 0 - チュートリアル表示準備\n');

  let browser;
  let page;

  try {
    // ブラウザを起動
    console.log('📱 ブラウザを起動...');
    browser = await chromium.launch({ headless: false }); // headless: false で画面表示
    page = await browser.newPage();
    page.setDefaultTimeout(TEST_CONFIG.timeout);

    // ========================
    // STEP 1: URLにアクセス
    // ========================
    console.log('\n✅ STEP 1: URLにアクセス');
    console.log(`   ${TEST_CONFIG.baseURL}`);
    await page.goto(TEST_CONFIG.baseURL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);

    // ページ読み込み確認（メイン画面またはログイン画面が表示）
    const mainScreenExists = await page.isVisible('#main-screen') || await page.isVisible('#login-screen');
    if (!mainScreenExists) {
      console.log('   → ページが完全に読み込まれていません。スクリーンショット: page.png');
      await page.screenshot({ path: 'page.png' });
      throw new Error('ページロード失敗: メイン画面またはログイン画面が表示されていない');
    }

    // ログイン状態を確認（少し遅延させて確認）
    let isLoggedIn = false;
    try {
      isLoggedIn = await page.evaluate(() => {
        return !!firebase && !!firebase.auth && !!firebase.auth().currentUser;
      });
    } catch (e) {
      console.log('   → Firebase未読み込み、ログイン画面と判断');
      isLoggedIn = false;
    }

    if (!isLoggedIn) {
      // ========================
      // STEP 2: ログイン
      // ========================
      console.log('\n✅ STEP 2: ログイン（未ログイン状態）');
      console.log(`   メール: ${TEST_CONFIG.testAccount.email}`);

      // メール入力
      await page.fill('input[type="email"]', TEST_CONFIG.testAccount.email);
      console.log('   → メールアドレス入力完了');

      // パスワード入力
      await page.fill('input[type="password"]', TEST_CONFIG.testAccount.password);
      console.log('   → パスワード入力完了');

      // ログインボタンをクリック
      await page.click('button:has-text("ログイン")');
      console.log('   → ログインボタンクリック');

      // ログイン完了を待つ
      await page.waitForNavigation();
      await page.waitForTimeout(2000);
    } else {
      console.log('\n✅ STEP 2: スキップ（既にログイン状態）');
      const user = await page.evaluate(() => firebase.auth().currentUser.email);
      console.log(`   ユーザー: ${user}`);
    }

    // ========================
    // STEP 3: デバッグメニュー確認
    // ========================
    console.log('\n✅ STEP 3: デバッグメニュー確認');
    const debugMenuVisible = await page.isVisible('#debug-menu');
    if (debugMenuVisible) {
      console.log('   ✓ 「🔧 DEBUG MODE」が表示されている');
    } else {
      console.error('   ✗ デバッグメニューが表示されていない');
      throw new Error('デバッグメニューが見つかりません');
    }

    // ========================
    // STEP 4: リセットボタンをクリック
    // ========================
    console.log('\n✅ STEP 4: 「チュートリアルをリセット」ボタンをクリック');
    await page.click('#debug-reset-tutorial');
    console.log('   → ボタンクリック完了');

    // ========================
    // STEP 5: アラート確認
    // ========================
    console.log('\n✅ STEP 5: アラート確認');
    page.on('dialog', async dialog => {
      const message = dialog.message();
      console.log(`   ✓ アラートが表示されました: "${message}"`);
      await dialog.accept();
    });

    // アラート表示を待つ
    await page.waitForTimeout(500);

    // ========================
    // STEP 6: リロード後のチュートリアル確認
    // ========================
    console.log('\n✅ STEP 6: リロード後のチュートリアル表示確認');

    // ページリロード完了を待つ
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);

    // ウェルカムメッセージ確認
    const welcomeText = await page.locator('h2:has-text("✨ ようこそ、ルナへ")');
    const welcomeVisible = await welcomeText.isVisible();

    if (welcomeVisible) {
      console.log('   ✓ 「✨ ようこそ、ルナへ」が表示されている');
    } else {
      console.error('   ✗ ウェルカムメッセージが表示されていない');
      throw new Error('ウェルカムメッセージが見つかりません');
    }

    // アンケート開始ボタン確認
    const startButton = await page.locator('button:has-text("アンケートを開始")');
    const startButtonVisible = await startButton.isVisible();

    if (startButtonVisible) {
      console.log('   ✓ 「⚔ アンケートを開始」ボタンが表示されている');
    } else {
      console.error('   ✗ アンケート開始ボタンが表示されていない');
      throw new Error('アンケート開始ボタンが見つかりません');
    }

    // ========================
    // テスト完了
    // ========================
    console.log('\n' + '='.repeat(50));
    console.log('✅ テスト完了: STEP 0 - すべての項目が成功しました');
    console.log('='.repeat(50));

    return {
      success: true,
      message: 'チュートリアル表示準備テスト - 成功'
    };

  } catch (error) {
    console.error('\n' + '='.repeat(50));
    console.error('❌ テスト失敗');
    console.error('エラー:', error.message);
    console.error('='.repeat(50));

    return {
      success: false,
      message: `チュートリアル表示準備テスト - 失敗: ${error.message}`
    };

  } finally {
    // ブラウザを閉じる
    if (browser) {
      console.log('\n📱 ブラウザを終了...');
      await browser.close();
    }
  }
}

// テスト実行
runTest().then(result => {
  console.log('\n' + JSON.stringify(result, null, 2));
  process.exit(result.success ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
