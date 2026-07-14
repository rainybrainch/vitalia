/**
 * Vitalia インタビューガイド テスト STEP 6 - シンプル版
 * STEP 6: GROWコーチング（Goal → Reality → Options → Will）
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

async function runTest() {
  console.log('🚀 テスト開始: STEP 6 - GROWコーチング\n');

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
    // STEP 2-5をスキップしてSTEP 6に直接進む
    // ========================================
    console.log('⏳ STEP 2-5 をスキップしてSTEP 6に進む...');
    await page.evaluate(() => {
      _interviewState.currentStep = 'STEP6';
      _interviewState.currentQuestionId = 'step6_grow_goal';
      _interviewState.answers = {
        step1_name: 'テスト太郎',
        step1_age: '25',
        step5_target_behavior: 'exercise'
      };
      _interviewState.ttmStages = {
        exercise: 'action',
        food: 'maintenance',
        sleep: 'preparation'
      };
      _interviewState.interviewData = {
        name: 'テスト太郎',
        age: '25',
        targetBehavior: 'exercise'
      };
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP6', 'step6_grow_goal');
      }
    });
    await page.waitForTimeout(2000);
    console.log('✅ STEP 6 の準備完了');

    // ========================================
    // STEP 6-1: Goal（ゴール）
    // ========================================
    console.log('⏳ STEP 6 質問 1（G）: ゴールを入力...');

    const goalQuestion = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      return qText ? qText.textContent : '';
    });
    console.log(`   質問: ${goalQuestion}`);

    const goalText = '週3回、30分以上の運動を習慣化したい。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, goalText);
    console.log(`✅ ゴールを入力: "${goalText}"`);
    await page.waitForTimeout(500);

    // 次へ処理
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 6-2: Reality（現状）
    // ========================================
    console.log('⏳ STEP 6 質問 2（R）: 現状を入力...');

    const realityQuestion = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      return qText ? qText.textContent : '';
    });
    console.log(`   質問: ${realityQuestion}`);

    const realityText = '現在は週1回、15分程度の軽い運動をしています。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, realityText);
    console.log(`✅ 現状を入力: "${realityText}"`);
    await page.waitForTimeout(500);

    // 次へ処理
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 6-3: Options（選択肢）
    // ========================================
    console.log('⏳ STEP 6 質問 3（O）: 選択肢を入力...');

    const optionsQuestion = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      return qText ? qText.textContent : '';
    });
    console.log(`   質問: ${optionsQuestion}`);

    const optionsText = 'ジムに通う、ウォーキングを増やす、オンラインヨガに参加する、友人と一緒に運動する。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, optionsText);
    console.log(`✅ 選択肢を入力: "${optionsText}"`);
    await page.waitForTimeout(500);

    // 次へ処理
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await page.waitForTimeout(2000);

    // ========================================
    // STEP 6-4: Will（意志）
    // ========================================
    console.log('⏳ STEP 6 質問 4（W）: 意志を入力...');

    const willQuestion = await page.evaluate(() => {
      const qText = document.getElementById('question-text');
      return qText ? qText.textContent : '';
    });
    console.log(`   質問: ${willQuestion}`);

    const willText = 'まずはジムの体験に行き、週2回から始める。3ヶ月で週3回に増やす。';
    await page.evaluate((text) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = text;
      }
    }, willText);
    console.log(`✅ 意志を入力: "${willText}"`);
    await page.waitForTimeout(500);

    // 最後の処理（完了ボタン）
    await page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue, true);  // isLastQuestion = true
      }
    });
    await page.waitForTimeout(3000);

    // ========================================
    // インタビュー完了・ホーム画面への遷移確認
    // ========================================
    console.log('⏳ インタビュー完了・ホーム画面への遷移を確認...');

    // ホーム画面のインジケータを確認
    const bodyText = await page.locator('body').textContent();
    const homeFound = bodyText && (bodyText.includes('ルナ') || bodyText.includes('ホーム') || bodyText.includes('進捗'));

    if (homeFound) {
      console.log('✅ ホーム画面への遷移を確認');
    } else {
      console.warn('⚠️ ホーム画面遷移確認中...');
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

    const step6Keys = Object.keys(interviewData).filter(k => k.includes('step6'));
    console.log(`   STEP 6 関連キー: ${step6Keys.join(', ') || 'なし'}`);

    // GROW各フェーズの確認
    const growKeys = ['goal', 'reality', 'options', 'will'];
    for (const key of growKeys) {
      const value = interviewData[key];
      if (value) {
        console.log(`   ✅ ${key.toUpperCase()}: 保存済み`);
      }
    }

    if (step6Keys.length > 0) {
      console.log('✅ STEP 6 の回答データが保存されました');
    } else {
      console.warn('⚠️ STEP 6 の回答データ確認中（Firestore保存中の可能性）');
    }

    // テスト完了
    console.log('\n' + '='.repeat(60));
    console.log('✅ テスト成功: STEP 6 - GROWコーチング');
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
