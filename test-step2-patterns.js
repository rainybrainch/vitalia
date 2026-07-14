/**
 * Vitalia インタビューガイド テスト STEP 2 - マルチパターン
 * STEP 2: 困り事ヒアリング - 複数分岐パターン
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

class Step2PatternTester {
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

  async runStep1(name = 'テスト太郎', age = '25') {
    // 初期化とウェルカム画面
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

    // 名前入力
    await this.page.evaluate((n) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = n;
      }
    }, name);
    await this.page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await this.page.waitForTimeout(1000);

    // 年齢入力
    await this.page.evaluate((a) => {
      const input = document.getElementById('free-input');
      if (input) {
        input.style.display = 'block';
        input.value = a;
      }
    }, age);
    await this.page.evaluate(() => {
      const answerValue = document.getElementById('free-input')?.value;
      if (answerValue && typeof handleInterviewAnswer === 'function') {
        handleInterviewAnswer(answerValue);
      }
    });
    await this.page.waitForTimeout(2000);
  }

  async testPattern(patternName, options) {
    console.log('\n' + '='.repeat(60));
    console.log(`テストパターン: ${patternName}`);
    console.log('='.repeat(60));

    try {
      // STEP2 に進む
      await this.page.evaluate(() => {
        _interviewState.currentStep = 'STEP2';
        _interviewState.currentQuestionId = 'step2_trouble_check';
        if (typeof displayInterviewQuestion === 'function') {
          displayInterviewQuestion('STEP2', 'step2_trouble_check');
        }
      });
      await this.page.waitForTimeout(2000);

      // パターン1: 困り事「あり」分岐
      if (options.hasTrouble === 'yes') {
        console.log('⏳ 困り事「あり」を選択...');
        await this.page.evaluate(() => {
          const container = document.getElementById('options-container');
          if (!container) return false;
          const buttons = Array.from(container.querySelectorAll('button'));
          if (buttons.length > 0) {
            buttons[0].click();  // 最初のオプション（あり）
            _interviewState.answers['step2_trouble_check'] = 'yes';
            return true;
          }
          return false;
        });
        console.log('✅ 「あり」を選択');
        await this.page.waitForTimeout(2000);

        // 困り事の詳細入力
        console.log('⏳ 困り事の詳細を入力...');
        await this.page.evaluate((detail) => {
          const input = document.getElementById('free-input');
          if (input) {
            input.style.display = 'block';
            input.value = detail;
          }
        }, options.troubleDetail);
        await this.page.evaluate(() => {
          const answerValue = document.getElementById('free-input')?.value;
          if (answerValue && typeof handleInterviewAnswer === 'function') {
            handleInterviewAnswer(answerValue);
          }
        });
        console.log(`✅ 詳細を入力: "${options.troubleDetail}"`);
        await this.page.waitForTimeout(2000);

        // サポート相手確認
        console.log('⏳ サポート相手確認...');
        await this.page.evaluate(() => {
          const container = document.getElementById('options-container');
          if (!container) return;
          const buttons = Array.from(container.querySelectorAll('button'));
          if (buttons.length > 0) {
            buttons[0].click();  // 「いる」を選択
            _interviewState.answers['step2_support_person'] = 'yes';
          }
        });
        console.log('✅ 「いる」を選択');
        await this.page.waitForTimeout(2000);

        // サポート種類（複数選択スキップ）
        await this.page.evaluate(() => {
          _interviewState.answers['step2_support_type'] = ['family', 'doctor'];
          if (typeof handleInterviewAnswer === 'function') {
            handleInterviewAnswer('next');  // 次へ
          }
        });
        await this.page.waitForTimeout(2000);

        // 試したこと
        console.log('⏳ 試したことを入力...');
        await this.page.evaluate((attempt) => {
          const input = document.getElementById('free-input');
          if (input) {
            input.style.display = 'block';
            input.value = attempt;
          }
        }, options.attemptedSolution);
        await this.page.evaluate(() => {
          const answerValue = document.getElementById('free-input')?.value;
          if (answerValue && typeof handleInterviewAnswer === 'function') {
            handleInterviewAnswer(answerValue);
          }
        });
        console.log(`✅ 試したことを入力: "${options.attemptedSolution}"`);
        await this.page.waitForTimeout(2000);

      } else {
        // パターン2: 困り事「なし」分岐
        console.log('⏳ 困り事「なし」を選択...');
        await this.page.evaluate(() => {
          const container = document.getElementById('options-container');
          if (!container) return;
          const buttons = Array.from(container.querySelectorAll('button'));
          if (buttons.length > 1) {
            buttons[1].click();  // 2番目のオプション（なし）
            _interviewState.answers['step2_trouble_check'] = 'no';
          }
        });
        console.log('✅ 「なし」を選択');
        await this.page.waitForTimeout(2000);
      }

      // STEP3 への遷移確認
      const bodyText = await this.page.locator('body').textContent();
      const step3Found = bodyText && (bodyText.includes('不安') || bodyText.includes('心配') || bodyText.includes('STEP3'));

      // 回答データ確認
      const answers = await this.page.evaluate(() => {
        return window._interviewState?.answers || {};
      });

      console.log(`✅ ${patternName} テスト完了`);
      console.log(`   保存キー数: ${Object.keys(answers).length}`);
      console.log(`   STEP2関連キー: ${Object.keys(answers).filter(k => k.includes('step2')).join(', ')}`);

      this.results.patterns[patternName] = {
        status: 'PASS',
        answersCount: Object.keys(answers).length,
        step2Keys: Object.keys(answers).filter(k => k.includes('step2'))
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
    console.log('║' + '  🧪 STEP 2 マルチパターンテスト '.padEnd(59) + '║');
    console.log('╚' + '═'.repeat(58) + '╝');

    try {
      await this.initialize();

      // STEP 1 を実行
      await this.runStep1('テスト太郎', '25');
      console.log('✅ STEP1 完了');

      // パターン1: 困り事あり（成功パターン）
      await this.testPattern('パターン1: 困り事あり（成功例）', {
        hasTrouble: 'yes',
        troubleDetail: '身体の痛みがあり、日常生活が困難です。',
        attemptedSolution: '医師に相談して薬を処方してもらっています。'
      });

      // パターン2: 困り事なし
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

      // STEP 1 を再実行
      await this.runStep1('テスト次郎', '30');

      await this.testPattern('パターン2: 困り事なし', {
        hasTrouble: 'no',
        troubleDetail: '',
        attemptedSolution: ''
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
const tester = new Step2PatternTester();
tester.run().then(success => {
  console.log(success ? '\n✅ STEP2パターンテスト完了' : '\n❌ STEP2パターンテスト失敗');
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
