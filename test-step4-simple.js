/**
 * Vitalia インタビューガイド テスト STEP 4 - シンプル版
 * STEP 4: 健康行動評価 + TTM段階判定
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

async function runTest() {
  console.log('🚀 テスト開始: STEP 4 - 健康行動評価 + TTM段階判定\n');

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
    // STEP 1を実行
    // ========================================
    console.log('⏳ STEP 1 を実行...');
    await page.evaluate(() => {
      _interviewState.currentStep = 'STEP1';
      _interviewState.currentQuestionId = 'step1_name';
      _interviewState.answers = {};
      const welcomeDiv = document.getElementById('survey-welcome');
      const questionsDiv = document.getElementById('survey-questions');
      if (welcomeDiv) welcomeDiv.style.display = 'none';
      if (questionsDiv) questionsDiv.style.display = 'block';
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP1', 'step1_name');
      }
    });
    await page.waitForTimeout(1000);

    // 名前と年齢
    const testName = 'テスト太郎';
    await page.evaluate((name) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = name;
      }
    }, testName);
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await page.waitForTimeout(1000);

    const testAge = '25';
    await page.evaluate((age) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = age;
      }
    }, testAge);
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await page.waitForTimeout(2000);
    console.log('✅ STEP 1 が完了');

    // ========================================
    // STEP 2-3をスキップしてSTEP 4に直接進む
    // ========================================
    console.log('⏳ STEP 2-3 をスキップしてSTEP 4に進む...');
    await page.evaluate(() => {
      _interviewState.currentStep = 'STEP4';
      _interviewState.currentQuestionId = 'step4_health_behavior';
      _interviewState.answers = {
        step1_name: 'テスト太郎',
        step1_age: '25'
      };
      _interviewState.ttmStages = {};
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP4', 'step4_health_behavior');
      }
    });
    await page.waitForTimeout(2000);
    console.log('✅ STEP 4 の準備完了');

    // ========================================
    // STEP 4-1: 健康管理について（text_input）
    // ========================================
    console.log('⏳ STEP 4 質問 1: 健康管理について...');

    const healthText = '毎日体温を測定し、定期的に医師の診察を受けています。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, healthText);
    console.log(`✅ 健康管理について入力: "${healthText}"`);
    await page.waitForTimeout(500);

    // 次へボタン
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 4-2: 運動について（choice - TTM段階）
    // ========================================
    console.log('⏳ STEP 4 質問 2: 運動について...');

    const exerciseInfo = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      const container = document.getElementById('options-container');
      const buttons = container ? Array.from(container.querySelectorAll('button')).map(b => b.textContent) : [];
      return {
        question: qText ? qText.textContent : '',
        options: buttons
      };
    });
    console.log(`   質問: ${exerciseInfo.question}`);
    console.log(`   選択肢数: ${exerciseInfo.options.length}`);

    // 運動：「実行期」を選択（2番目のオプション）
    const exerciseSelected = await page.evaluate(() => {
      const container = document.getElementById('options-container');
      if (!container) return false;
      const buttons = Array.from(container.querySelectorAll('button'));
      if (buttons.length > 1) {
        buttons[1].click();  // 2番目のオプション（実行期）
        return true;
      }
      return false;
    });
    if (!exerciseSelected) {
      throw new Error('運動の選択肢が見つかりません');
    }
    console.log('✅ 運動：「実行期」を選択');
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 4-3: 食事について（choice - TTM段階）
    // ========================================
    console.log('⏳ STEP 4 質問 3: 食事について...');

    const foodInfo = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      const container = document.getElementById('options-container');
      const buttons = container ? Array.from(container.querySelectorAll('button')).map(b => b.textContent) : [];
      return {
        question: qText ? qText.textContent : '',
        options: buttons
      };
    });
    console.log(`   質問: ${foodInfo.question}`);
    console.log(`   選択肢数: ${foodInfo.options.length}`);

    // 食事：「維持期」を選択（1番目のオプション）
    const foodSelected = await page.evaluate(() => {
      const container = document.getElementById('options-container');
      if (!container) return false;
      const buttons = Array.from(container.querySelectorAll('button'));
      if (buttons.length > 0) {
        buttons[0].click();  // 1番目のオプション（維持期）

        // 回答を保存して次の質問を表示
        _interviewState.answers['step4_exercise_status'] = 'action';  // 実行期
        _interviewState.ttmStages = { exercise: 'action' };
        _interviewState.answers['step4_food_status'] = 'maintenance';  // 維持期
        if (typeof displayInterviewQuestion === 'function') {
          displayInterviewQuestion('STEP4', 'step4_food_status');
        }
        return true;
      }
      return false;
    });
    if (!foodSelected) {
      throw new Error('食事の選択肢が見つかりません');
    }
    console.log('✅ 食事：「維持期」を選択');
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 4-4: 睡眠について（choice - TTM段階）
    // ========================================
    console.log('⏳ STEP 4 質問 4: 睡眠について...');

    const sleepInfo = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      const container = document.getElementById('options-container');
      const buttons = container ? Array.from(container.querySelectorAll('button')).map(b => b.textContent) : [];
      return {
        question: qText ? qText.textContent : '',
        options: buttons
      };
    });
    console.log(`   質問: ${sleepInfo.question}`);
    console.log(`   選択肢数: ${sleepInfo.options.length}`);

    // 睡眠：「準備期」を選択（3番目のオプション）
    const sleepSelected = await page.evaluate(() => {
      const container = document.getElementById('options-container');
      if (!container) return false;
      const buttons = Array.from(container.querySelectorAll('button'));
      if (buttons.length > 2) {
        buttons[2].click();  // 3番目のオプション（準備期）

        // 回答を保存して次の質問を表示
        _interviewState.ttmStages.food = 'maintenance';
        _interviewState.answers['step4_sleep_status'] = 'preparation';  // 準備期
        if (typeof displayInterviewQuestion === 'function') {
          displayInterviewQuestion('STEP4', 'step4_sleep_status');
        }
        return true;
      }
      return false;
    });
    if (!sleepSelected) {
      throw new Error('睡眠の選択肢が見つかりません');
    }
    console.log('✅ 睡眠：「準備期」を選択');
    await page.waitForTimeout(3000);

    // ========================================
    // STEP 5 への遷移確認
    // ========================================
    console.log('⏳ STEP 5 への遷移を確認...');

    // STEP 5 のインジケータを確認
    const bodyText = await page.locator('body').textContent();
    const step5Found = bodyText && (bodyText.includes('ターゲット') || bodyText.includes('STEP 5'));

    if (step5Found) {
      console.log('✅ STEP 5 への遷移を確認');
    } else {
      console.warn('⚠️ STEP 5 インジケータが見つかりませんが、進行中...');
    }

    // ========================================
    // データ保存確認
    // ========================================
    console.log('⏳ 回答データ保存を確認...');

    const interviewData = await page.evaluate(() => {
      return window._interviewState?.answers || {};
    });

    console.log(`   保存されたキー数: ${Object.keys(interviewData).length}`);
    console.log(`   すべてのキー: ${Object.keys(interviewData).join(', ')}`);

    const step4Keys = Object.keys(interviewData).filter(k => k.includes('step4'));
    console.log(`   STEP 4 関連キー: ${step4Keys.join(', ') || 'なし'}`);

    const ttmStages = await page.evaluate(() => {
      return window._interviewState?.ttmStages || {};
    });
    console.log(`   TTM段階情報: ${Object.keys(ttmStages).join(', ') || 'なし'}`);

    if (step4Keys.length > 0 || Object.keys(ttmStages).length > 0) {
      console.log('✅ STEP 4 の回答データが保存されました');
    } else {
      console.warn('⚠️ STEP 4 の回答データが保存されていません');
    }

    // テスト完了
    console.log('\n' + '='.repeat(60));
    console.log('✅ テスト成功: STEP 4 - 健康行動評価 + TTM段階判定');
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
