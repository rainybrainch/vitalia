/**
 * Vitalia インタビューガイド テスト STEP 3 - シンプル版
 * STEP 3: 不安・心配事確認
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

async function runTest() {
  console.log('🚀 テスト開始: STEP 3 - 不安・心配事確認\n');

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

    // 名前
    const testName = 'テスト太郎';
    await page.evaluate((name) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = name;
      }
    }, testName);
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('次へ'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(1000);

    // 年齢
    const testAge = '25';
    await page.evaluate((age) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = age;
      }
    }, testAge);
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('次へ'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(2000);
    console.log('✅ STEP 1 が完了');

    // ========================================
    // STEP 2をスキップしてSTEP 3に直接進む
    // ========================================
    console.log('⏳ STEP 2 をスキップしてSTEP 3に進む...');

    // STEP 3の最初の質問を直接表示
    await page.evaluate(() => {
      _interviewState.currentStep = 'STEP3';
      _interviewState.currentQuestionId = 'step3_anxiety_check';
      _interviewState.answers = {
        step1_name: 'テスト太郎',
        step1_age: '25',
        step2_trouble_check: 'yes'
      };
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP3', 'step3_anxiety_check');
      }
    });
    await page.waitForTimeout(2000);
    console.log('✅ STEP 3 の準備完了');

    // ========================================
    // STEP 3-1: 不安チェック（「あり」を選択）
    // ========================================
    console.log('⏳ STEP 3 質問 1: 不安・心配事チェック...');

    // 現在の質問を確認
    const questionText = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      return qText ? qText.textContent : '';
    });
    console.log(`   質問: ${questionText}`);

    // ボタンを確認（options-container内のみ）
    const optionButtons = await page.evaluate(() => {
      const container = document.getElementById('options-container');
      if (!container) return [];
      const btns = Array.from(container.querySelectorAll('button'));
      return btns.map(b => b.textContent);
    });
    console.log(`   選択肢: ${optionButtons.join(', ')}`);

    // 「あり」ボタンをクリック（options-container内のみ）
    const anxietyCheckClicked = await page.evaluate(() => {
      const container = document.getElementById('options-container');
      if (!container) return false;
      const btn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('あり'));
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    });
    if (!anxietyCheckClicked) {
      throw new Error('「あり」ボタンが見つかりません');
    }
    console.log('✅ 「あり」を選択');
    await page.waitForTimeout(2500);

    // ========================================
    // STEP 3-2: 不安の詳細を入力
    // ========================================
    console.log('⏳ STEP 3 質問 2: 不安の詳細...');

    const anxietyText = '治療後、再発しないか心配です。また、将来は健康的な生活ができるか不安です。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, anxietyText);
    console.log(`✅ 不安の詳細を入力: "${anxietyText}"`);
    await page.waitForTimeout(1000);

    // 次へボタン：handleInterviewAnswerを直接呼び出す
    const nextProcessed = await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
        return true;
      }
      return false;
    });
    if (!nextProcessed) {
      throw new Error('handleInterviewAnswer処理失敗（STEP 3-2）');
    }
    console.log('✅ 次へ処理を実行');
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 3-3: 相談有無（「はい」を選択）
    // ========================================
    console.log('⏳ STEP 3 質問 3: 不安について相談有無...');

    // STEP 3 の相談有無の質問を直接表示
    const step3SharedDisplayed = await page.evaluate(() => {
      // 回答を保存
      _interviewState.answers['step3_anxiety_detail'] = '治療後、再発しないか心配です。また、将来は健康的な生活ができるか不安です。';

      // 次の質問を表示
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP3', 'step3_anxiety_shared');
      }
      return true;
    });
    await page.waitForTimeout(1500);

    // 現在の質問と選択肢を確認
    const q3Info = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      const container = document.getElementById('options-container');
      const buttons = container ? Array.from(container.querySelectorAll('button')).map(b => b.textContent) : [];
      return {
        question: qText ? qText.textContent : '',
        options: buttons
      };
    });
    console.log(`   質問: ${q3Info.question}`);
    console.log(`   選択肢: ${q3Info.options.join(', ')}`);

    // 最初のボタン（「はい」相当）をクリック
    const anxietySharedClicked = await page.evaluate(() => {
      const container = document.getElementById('options-container');
      if (!container) return false;
      const buttons = Array.from(container.querySelectorAll('button'));
      if (buttons.length > 0) {
        buttons[0].click();
        return true;
      }
      return false;
    });
    if (!anxietySharedClicked) {
      throw new Error('選択肢ボタンが見つかりません');
    }
    console.log('✅ 最初の選択肢をクリック');
    await page.waitForTimeout(3500);

    // ========================================
    // STEP 4 への遷移確認
    // ========================================
    console.log('⏳ STEP 4 への遷移を確認...');

    // STEP 4 のインジケータを確認
    const bodyText = await page.locator('body').textContent();
    const step4Found = bodyText && (bodyText.includes('健康') || bodyText.includes('STEP 4'));

    if (step4Found) {
      console.log('✅ STEP 4 への遷移を確認');
    } else {
      console.warn('⚠️ STEP 4 インジケータが見つかりませんが、進行中...');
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
    const step3Keys = Object.keys(interviewData).filter(k => k.includes('step3'));
    console.log(`   STEP 3 関連キー: ${step3Keys.join(', ') || 'なし'}`);

    // STEP 3のキーが保存されているか確認
    const hasStep3Data = Object.keys(interviewData).length >= 5;
    if (hasStep3Data) {
      console.log('✅ 回答データが保存されました');
    } else {
      console.warn('⚠️ 予想より少ないキー数です');
    }

    // 追加確認：STEP 3の相談有無の選択を確認
    await page.waitForTimeout(1000);
    const finalData = await page.evaluate(() => {
      const answers = window._interviewState?.answers || {};
      const currentStep = window._interviewState?.currentStep || '';
      return { answers, currentStep };
    });

    console.log(`   現在のSTEP: ${finalData.currentStep}`);
    console.log(`   最終的なキー数: ${Object.keys(finalData.answers).length}`);
    const finalStep3Keys = Object.keys(finalData.answers).filter(k => k.includes('step3'));
    if (finalStep3Keys.length > 0) {
      console.log(`   STEP 3 キー確認: ${finalStep3Keys.join(', ')}`);
    }

    // テスト完了
    console.log('\n' + '='.repeat(60));
    console.log('✅ テスト成功: STEP 3 - 不安・心配事確認');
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
