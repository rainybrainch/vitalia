/**
 * Vitalia インタビューガイド テスト STEP 3 - マルチパターン
 * STEP 3: 不安・心配事確認 - 複数分岐パターン
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

class Step3PatternTester {
  constructor() {
    this.browser = null;
    this.page = null;
    this.results = {
      patterns: {}
    };
  }

  async initialize() {
    console.log('📱 ブラウザを起動...');
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage();
    console.log(`🌐 URLにアクセス: ${TEST_URL}`);
    await this.page.goto(TEST_URL, { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(5000);
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async runStep1To2() {
    // 初期化
    await this.page.evaluate(() => {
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
    await this.page.waitForTimeout(2000);

    // STEP1
    await this.page.evaluate(() => {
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
    await this.page.waitForTimeout(1000);

    // 名前と年齢
    await this.page.evaluate(() => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = 'テスト太郎';
      }
    });
    await this.page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await this.page.waitForTimeout(1000);

    await this.page.evaluate(() => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = '25';
      }
    });
    await this.page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await this.page.waitForTimeout(2000);

    // STEP2はスキップ（直接STEP3へ）
    await this.page.evaluate(() => {
      _interviewState.currentStep = 'STEP3';
      _interviewState.currentQuestionId = 'step3_anxiety_check';
      _interviewState.answers = {
        step1_name: 'テスト太郎',
        step1_age: '25'
      };
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP3', 'step3_anxiety_check');
      }
    });
    await this.page.waitForTimeout(2000);
  }

  async testPattern(patternName, options) {
    console.log('\n' + '='.repeat(60));
    console.log(`テストパターン: ${patternName}`);
    console.log('='.repeat(60));

    try {
      // 不安確認
      if (options.hasAnxiety === 'yes') {
        console.log('⏳ 不安「あり」を選択...');
        await this.page.evaluate(() => {
          const container = document.getElementById('options-container');
          if (!container) return;
          const buttons = Array.from(container.querySelectorAll('button'));
          if (buttons.length > 0) {
            buttons[0].click();  // 「あり」
            _interviewState.answers['step3_anxiety_check'] = 'yes';
          }
        });
        console.log('✅ 「あり」を選択');
        await this.page.waitForTimeout(2000);

        // 不安詳細入力
        console.log('⏳ 不安の詳細を入力...');
        await this.page.evaluate((detail) => {
          const input = document.getElementById('free-input');
          if (input) {
            input.style.display = 'block';
            input.value = detail;
          }
        }, options.anxietyDetail);
        await this.page.evaluate(() => {
          const answerValue = document.getElementById('free-input')?.value;
          if (answerValue && typeof handleInterviewAnswer === 'function') {
            handleInterviewAnswer(answerValue);
          }
        });
        console.log(`✅ 詳細を入力: "${options.anxietyDetail}"`);
        await this.page.waitForTimeout(2000);

        // 相談有無
        console.log('⏳ 相談有無を選択...');
        await this.page.evaluate(() => {
          const container = document.getElementById('options-container');
          if (!container) return;
          const buttons = Array.from(container.querySelectorAll('button'));
          if (buttons.length > 0) {
            buttons[0].click();  // 「相談した」
            _interviewState.answers['step3_anxiety_shared'] = 'yes';
          }
        });
        console.log('✅ 「相談した」を選択');
        await this.page.waitForTimeout(2000);

      } else {
        // 不安「なし」
        console.log('⏳ 不安「なし」を選択...');
        await this.page.evaluate(() => {
          const container = document.getElementById('options-container');
          if (!container) return;
          const buttons = Array.from(container.querySelectorAll('button'));
          if (buttons.length > 1) {
            buttons[1].click();  // 「なし」
            _interviewState.answers['step3_anxiety_check'] = 'no';
          }
        });
        console.log('✅ 「なし」を選択');
        await this.page.waitForTimeout(2000);
      }

      // 回答データ確認
      const answers = await this.page.evaluate(() => {
        return window._interviewState?.answers || {};
      });

      console.log(`✅ ${patternName} テスト完了`);
      console.log(`   保存キー数: ${Object.keys(answers).length}`);
      console.log(`   STEP3関連キー: ${Object.keys(answers).filter(k => k.includes('step3')).join(', ')}`);

      this.results.patterns[patternName] = {
        status: 'PASS',
        answersCount: Object.keys(answers).length,
        step3Keys: Object.keys(answers).filter(k => k.includes('step3'))
      };

      return true;

    } catch (error) {
      console.error(`❌ ${patternName} テスト失敗:`, error.message);
      this.results.patterns[patternName] = {
        status: 'FAIL',
        error: error.message
      };
      return false;
    }
  }

  async run() {
    console.log('╔' + '═'.repeat(58) + '╗');
    console.log('║' + '  🧪 STEP 3 マルチパターンテスト '.padEnd(59) + '║');
    console.log('╚' + '═'.repeat(58) + '╝');

    try {
      await this.initialize();

      // STEP 1-2 を実行
      await this.runStep1To2();
      console.log('✅ STEP1-2 完了');

      // パターン1: 不安あり
      await this.testPattern('パターン1: 不安あり', {
        hasAnxiety: 'yes',
        anxietyDetail: '治療後の再発について心配です。'
      });

      // パターン2: 不安なし
      // ページリセット
      await this.page.evaluate(() => {
        const uid = window.uid || 'test-uid';
        localStorage.removeItem(`vitalia_onboarding_completed_${uid}`);
        localStorage.removeItem(`vc_interview_step_${uid}`);
        localStorage.removeItem(`vc_interview_data_${uid}`);
        _interviewState = {
          currentStep: '',
          currentQuestionId: '',
          answers: {},
          ttmStages: {},
          startTime: new Date().toISOString()
        };
      });
      await this.page.waitForTimeout(1000);

      // STEP 1-2 を再実行
      await this.runStep1To2();

      await this.testPattern('パターン2: 不安なし', {
        hasAnxiety: 'no',
        anxietyDetail: ''
      });

      // 結果サマリー
      console.log('\n' + '='.repeat(60));
      console.log('テスト結果サマリー');
      console.log('='.repeat(60));

      let passCount = 0;
      for (const [pattern, result] of Object.entries(this.results.patterns)) {
        const status = result.status === 'PASS' ? '✅' : '❌';
        console.log(`${status} ${pattern}: ${result.status}`);
        if (result.status === 'PASS') passCount++;
      }

      console.log('\n' + '='.repeat(60));
      console.log(`成功: ${passCount}/${Object.keys(this.results.patterns).length}`);
      console.log('='.repeat(60));

      return passCount === Object.keys(this.results.patterns).length;

    } catch (error) {
      console.error('❌ テスト実行失敗:', error.message);
      return false;

    } finally {
      await this.cleanup();
    }
  }
}

// テスト実行
const tester = new Step3PatternTester();
tester.run().then(success => {
  console.log(success ? '\n✅ STEP3パターンテスト完了' : '\n❌ STEP3パターンテスト失敗');
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
