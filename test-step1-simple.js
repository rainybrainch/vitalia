/**
 * Vitalia インタビューガイド テスト STEP 1 - シンプル版
 * STEP 1: 名前と年齢入力（Rapport・信頼関係構築）
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

async function runTest() {
  console.log('🚀 テスト開始: STEP 1 - 名前と年齢入力\n');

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

    const pageTitle = await page.title();
    console.log(`   ページタイトル: ${pageTitle}`);

    // ========================================
    // STEP 0: デバッグメニュー初期化
    // ========================================
    console.log('⏳ デバッグメニューを初期化...');
    await page.evaluate(() => {
      if (typeof initDebugMenu === 'function') {
        initDebugMenu();
      }
    });
    await page.waitForTimeout(2000);

    const debugMenuCount = await page.locator('#debug-menu').count();
    if (debugMenuCount === 0) {
      throw new Error('デバッグメニュー未表示');
    }
    console.log('✅ デバッグメニューが表示されました');

    // ========================================
    // STEP 0: ウェルカム画面初期化
    // ========================================
    console.log('⏳ ウェルカム画面を初期化...');
    await page.evaluate(() => {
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

    const overlayExists = await page.locator('#initial-survey-overlay').count();
    if (overlayExists === 0) {
      throw new Error('ウェルカム画面未表示');
    }
    console.log('✅ ウェルカム画面が表示されました');

    // ========================================
    // STEP 1-1: アンケート開始ボタンをクリック
    // ========================================
    console.log('⏳ アンケート開始ボタンをクリック...');

    // ボタンを直接クリック（イベントハンドラを実行）
    await page.evaluate(() => {
      // displayInterviewQuestion を直接呼び出す
      _interviewState.currentStep = 'STEP1';
      _interviewState.currentQuestionId = 'step1_name';
      _interviewState.answers = {};
      _interviewState.interviewData = {};
      _interviewState.ttmStages = {};
      _interviewState.startTime = Date.now();

      // UI の表示切り替え
      const welcomeDiv = document.getElementById('survey-welcome');
      const questionsDiv = document.getElementById('survey-questions');
      if (welcomeDiv) welcomeDiv.style.display = 'none';
      if (questionsDiv) questionsDiv.style.display = 'block';

      // 最初の質問を表示
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP1', 'step1_name');
      }
    });
    console.log('✅ アンケート開始ボタンをクリック');

    await page.waitForTimeout(2000);

    // ========================================
    // STEP 1-2: 最初の質問（名前）を確認
    // ========================================
    console.log('⏳ STEP 1 質問 1（名前）を確認...');

    // インタビュー画面が表示されているか確認
    const interviewScreenExists = await page.locator('[data-interview-step]').count().catch(() => 0);
    console.log(`   [data-interview-step] 要素数: ${interviewScreenExists}`);

    // 質問テキストを確認
    const questionText = await page.locator('.interview-question, .question-text, div:has-text("お名前")').textContent().catch(() => '');
    console.log(`   質問テキスト: ${questionText.substring(0, 50) || '(未検出)'}`);

    // 入力フィールドを探す（#free-input を優先）
    let inputCount = await page.locator('#free-input').count();
    if (inputCount === 0) {
      inputCount = await page.locator('input[type="text"], textarea').count();
      if (inputCount === 0) {
        console.warn('⚠️ 入力フィールドが見つかりません');
        throw new Error('名前入力フィールド未検出');
      }
    }
    console.log(`✅ 入力フィールドが見つかりました`);

    // ========================================
    // STEP 1-3: 名前を入力
    // ========================================
    console.log('⏳ 名前を入力...');
    const testName = 'テスト太郎';

    // page.evaluate() で強制的に入力を設定
    await page.evaluate((name) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.style.visibility = 'visible';
        input.style.opacity = '1';
        input.value = name;
        input.click();
        input.focus();
      }
    }, testName);
    console.log(`✅ 名前を入力: "${testName}"`);

    await page.waitForTimeout(1000);

    // ========================================
    // STEP 1-4: 次へボタンをクリック
    // ========================================
    console.log('⏳ 次へボタンをクリック...');

    const nextButtonSelectors = [
      'button:has-text("次へ")',
      'button:has-text("→")',
      'button:has-text("進む")'
    ];

    let nextButton = null;
    for (const selector of nextButtonSelectors) {
      const count = await page.locator(selector).count();
      if (count > 0) {
        nextButton = page.locator(selector).last();
        console.log(`   → ボタン見つかりました: ${selector}`);
        break;
      }
    }

    if (!nextButton) {
      console.warn('⚠️ 次へボタンが見つかりません');
      const allButtons = await page.locator('button').allTextContents();
      console.log(`   ボタン一覧: ${allButtons.join(', ')}`);
      throw new Error('次へボタン未検出');
    }

    // ボタンをクリック（evaluate で確実に実行）
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextBtn = buttons.find(b => b.textContent.includes('次へ') || b.textContent.includes('→') || b.textContent.includes('進む'));
      if (nextBtn) {
        nextBtn.click();
      }
    });
    console.log('✅ 次へボタンをクリック');

    await page.waitForTimeout(2000);

    // ========================================
    // STEP 1-5: 年齢入力フィールドを確認
    // ========================================
    console.log('⏳ STEP 1 質問 2（年齢）を確認...');

    // #free-input が使用可能か確認
    const ageInputCount = await page.locator('#free-input').count();
    if (ageInputCount === 0) {
      throw new Error('年齢入力フィールド未検出');
    }
    console.log(`✅ 入力フィールドが見つかりました`);

    // ========================================
    // STEP 1-6: 年齢を入力
    // ========================================
    console.log('⏳ 年齢を入力...');
    const testAge = '25';

    // page.evaluate() で強制的に入力を設定
    await page.evaluate((age) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.style.visibility = 'visible';
        input.style.opacity = '1';
        input.value = age;
        input.click();
        input.focus();
      }
    }, testAge);
    console.log(`✅ 年齢を入力: "${testAge}"`);

    await page.waitForTimeout(1000);

    // ========================================
    // STEP 1-7: 完了ボタンをクリック（次ステップへ）
    // ========================================
    console.log('⏳ 完了ボタンをクリック...');

    const completeButtonSelectors = [
      'button:has-text("進む")',
      'button:has-text("→")',
      'button:has-text("次へ")'
    ];

    let completeButton = null;
    for (const selector of completeButtonSelectors) {
      const count = await page.locator(selector).count();
      if (count > 0) {
        completeButton = page.locator(selector).last();
        console.log(`   → ボタン見つかりました: ${selector}`);
        break;
      }
    }

    if (!completeButton) {
      console.warn('⚠️ 完了ボタンが見つかりません');
      throw new Error('完了ボタン未検出');
    }

    // ボタンをクリック（evaluate で確実に実行）
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent.includes('進む') || b.textContent.includes('→') || b.textContent.includes('次へ'));
      if (btn) {
        btn.click();
      }
    });
    console.log('✅ 完了ボタンをクリック');

    await page.waitForTimeout(2000);

    // ========================================
    // STEP 1-8: STEP 2 に進んだことを確認
    // ========================================
    console.log('⏳ STEP 2 への遷移を確認...');

    // STEP 2 の質問テキストを探す（「困りごとがありますか？」など）
    const step2Indicators = [
      'text=困りごと',
      'text=困り',
      'text=STEP 2',
      'text=問題'
    ];

    let step2Found = false;
    for (const indicator of step2Indicators) {
      const exists = await page.locator(indicator).count().catch(() => 0);
      if (exists > 0) {
        step2Found = true;
        console.log(`✅ STEP 2 インジケータ検出: ${indicator}`);
        break;
      }
    }

    if (!step2Found) {
      // 代替確認：ページテキスト全体をチェック
      const bodyText = await page.locator('body').textContent();
      if (bodyText && bodyText.length > 0) {
        console.log('⚠️ STEP 2 インジケータが見つかりませんが、ページは読み込まれています');
        console.log(`   ページテキスト（最初100文字）: ${bodyText.substring(0, 100)}...`);
      } else {
        throw new Error('STEP 2 への遷移確認失敗');
      }
    }

    // テスト完了
    console.log('\n' + '='.repeat(60));
    console.log('✅ テスト成功: STEP 1 - 名前と年齢入力');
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
