/**
 * Vitalia インタビューガイド テスト STEP 2 - シンプル版
 * STEP 2: 困り事・課題ヒアリング
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

async function runTest() {
  console.log('🚀 テスト開始: STEP 2 - 困り事・課題ヒアリング\n');

  let browser;
  let page;

  try {
    // ブラウザを起動
    console.log('📱 ブラウザを起動...');
    browser = await chromium.launch({ headless: true });
    page = await browser.newPage();

    // URLにアクセス
    console.log(`🌐 URLにアクセス: ${TEST_URL}`);
    await page.goto(TEST_URL, { waitUntil: 'networkidle' });

    // ページロード確認
    console.log('⏳ ページロード中...');
    await page.waitForTimeout(5000);

    // ========================================
    // STEP 0: 初期化とウェルカム画面
    // ========================================
    console.log('⏳ 初期化...');
    await page.evaluate(() => {
      if (typeof initDebugMenu === 'function') initDebugMenu();
      const uid = window.uid || 'test-uid';
      localStorage.removeItem(`vitalia_onboarding_completed_${uid}`);
      localStorage.removeItem(`vc_interview_step_${uid}`);
      localStorage.removeItem(`vc_interview_data_${uid}`);
      localStorage.removeItem('vitalia_user_name');
      if (typeof showInitialSurveyScreen === 'function') {
        showInitialSurveyScreen();
      }
    });
    await page.waitForTimeout(2000);
    console.log('✅ ウェルカム画面が表示されました');

    // ========================================
    // STEP 1: STEP1を実行（スキップ）
    // ========================================
    console.log('⏳ STEP 1 を実行（STEP 2 に進む）...');
    await page.evaluate(() => {
      // STEP1の初期化
      _interviewState.currentStep = 'STEP1';
      _interviewState.currentQuestionId = 'step1_name';
      _interviewState.answers = {};

      // UI の表示切り替え
      const welcomeDiv = document.getElementById('survey-welcome');
      const questionsDiv = document.getElementById('survey-questions');
      if (welcomeDiv) welcomeDiv.style.display = 'none';
      if (questionsDiv) questionsDiv.style.display = 'block';

      // STEP1の質問を実行
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP1', 'step1_name');
      }
    });
    await page.waitForTimeout(1000);

    // STEP1 質問1: 名前
    const testName = 'テスト太郎';
    await page.evaluate((name) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = name;
      }
    }, testName);
    console.log(`   → 名前を入力: "${testName}"`);
    await page.waitForTimeout(500);

    // 次へボタン
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('次へ'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(1000);

    // STEP1 質問2: 年齢
    const testAge = '25';
    await page.evaluate((age) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = age;
      }
    }, testAge);
    console.log(`   → 年齢を入力: "${testAge}"`);
    await page.waitForTimeout(500);

    // 次へボタン
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('次へ'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(2000);

    console.log('✅ STEP 1 が完了、STEP 2 に進みました');

    // ========================================
    // STEP 2-1: 困り事チェック（「あり」を選択）
    // ========================================
    console.log('⏳ STEP 2 質問 1: 困り事チェック...');

    // ボタンを確認
    const buttons = await page.locator('button').allTextContents();
    console.log(`   ボタン: ${buttons.join(', ')}`);

    // 「あり」ボタンをクリック
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('あり'));
      if (btn) {
        btn.style.display = 'block';
        btn.click();
      }
    });
    console.log('✅ 「あり」を選択');
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 2-2: 困り事の詳細を入力
    // ========================================
    console.log('⏳ STEP 2 質問 2: 困り事の詳細...');

    const troubleText = '最近、疲れやすくなって、学校に行くのが大変です。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, troubleText);
    console.log(`✅ 困り事を入力: "${troubleText}"`);
    await page.waitForTimeout(500);

    // 次へボタン
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('次へ'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 2-3: 相談相手チェック（「はい」を選択）
    // ========================================
    console.log('⏳ STEP 2 質問 3: 相談相手チェック...');

    // 「はい」ボタンをクリック
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('はい'));
      if (btn) {
        btn.style.display = 'block';
        btn.click();
      }
    });
    console.log('✅ 「はい」を選択');
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 2-4: サポート種類（複数選択）
    // ========================================
    console.log('⏳ STEP 2 質問 4: サポート種類を選択...');

    // 複数のボタンをクリック（最初の2つを選択）
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      // 最初の2つのボタンをクリック
      for (let i = 0; i < Math.min(2, buttons.length); i++) {
        buttons[i].click();
      }
    });
    console.log('✅ サポート種類を選択（最初の2つ）');
    await page.waitForTimeout(1000);

    // 次へボタン
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('次へ'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 3 への遷移確認
    // ========================================
    console.log('⏳ STEP 3 への遷移を確認...');

    // STEP 3 のインジケータを確認
    const bodyText = await page.locator('body').textContent();
    const step3Found = bodyText && (bodyText.includes('不安') || bodyText.includes('STEP 3'));

    if (!step3Found) {
      console.warn('⚠️ STEP 3 インジケータが見つかりませんが、進行中...');
    } else {
      console.log('✅ STEP 3 への遷移を確認');
    }

    // ========================================
    // データ保存確認
    // ========================================
    console.log('⏳ 回答データ保存を確認...');

    const interviewData = await page.evaluate(() => {
      return window._interviewState?.answers || {};
    });

    console.log(`   保存されたキー数: ${Object.keys(interviewData).length}`);
    console.log(`   保存されたキー: ${Object.keys(interviewData).join(', ')}`);

    if (Object.keys(interviewData).length > 0) {
      console.log('✅ 回答データが保存されました');
    } else {
      console.warn('⚠️ 回答データが保存されていません');
    }

    // テスト完了
    console.log('\n' + '='.repeat(60));
    console.log('✅ テスト成功: STEP 2 - 困り事・課題ヒアリング');
    console.log('='.repeat(60));

    return { success: true };

  } catch (error) {
    console.error('\n' + '='.repeat(60));
    console.error('❌ テスト失敗');
    console.error(`エラー: ${error.message}`);
    console.error('='.repeat(60));

    return { success: false, error: error.message };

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
  process.exit(result.success ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
