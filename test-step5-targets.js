/**
 * Vitalia インタビューガイド テスト STEP 5 - ターゲット行動選定
 * STEP 5: 行動変容ターゲット選定 - 全3選択肢テスト
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

class Step5TargetTester {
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

  async runStep1To4() {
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

    // STEP1-4をスキップしてSTEP5へ
    await this.page.evaluate(() => {
      _interviewState.currentStep = 'STEP5';
      _interviewState.currentQuestionId = 'step5_target_behavior';
      _interviewState.answers = {
        step1_name: 'テスト太郎',
        step1_age: '25',
        step4_exercise_status: 'action',
        step4_food_status: 'maintenance',
        step4_sleep_status: 'preparation'
      };
      _interviewState.ttmStages = {
        exercise: 'action',
        food: 'maintenance',
        sleep: 'preparation'
      };
      if (typeof displayInterviewQuestion === 'function') {
        displayInterviewQuestion('STEP5', 'step5_target_behavior');
      }
    });
    await this.page.waitForTimeout(2000);
  }

  async testPattern(patternName, targetIndex, expectedValue) {
    console.log('\n' + '='.repeat(60));
    console.log(`テストパターン: ${patternName}`);
    console.log('='.repeat(60));

    try {
      // ターゲット行動選択
      console.log(`⏳ ターゲット行動を選択（${patternName}）...`);
      await this.page.evaluate((idx) => {
        const container = document.getElementById('options-container');
        if (!container) return false;
        const buttons = Array.from(container.querySelectorAll('button'));
        if (buttons.length > idx) {
          buttons[idx].click();
          return true;
        }
        return false;
      }, targetIndex);

      // 選択値を確認
      const selected = await this.page.evaluate(() => {
        return window._interviewState?.answers['step5_target_behavior'] || '';
      });

      console.log(`✅ 「${patternName}」を選択`);
      console.log(`   保存値: ${selected}`);

      const isValid = selected === expectedValue;

      this.results.patterns[patternName] = {
        status: isValid ? 'PASS' : 'FAIL',
        expected: expectedValue,
        actual: selected
      };

      await this.page.waitForTimeout(2000);

      // STEP6へのリンク確認
      const bodyText = await this.page.locator('body').textContent();
      const step6Found = bodyText && (bodyText.includes('ゴール') || bodyText.includes('GROW') || bodyText.includes('STEP6'));
      console.log(`   STEP6遷移状態: ${step6Found ? '確認' : '未確認（async中の可能性）'}`);

      return isValid;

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
    console.log('║' + '  🧪 STEP 5 ターゲット行動選定テスト '.padEnd(59) + '║');
    console.log('╚' + '═'.repeat(58) + '╝');

    try {
      await this.initialize();

      // STEP 1-4 をスキップしてSTEP5へ
      await this.runStep1To4();
      console.log('✅ STEP1-4 完了');

      // パターン1: 運動
      await this.testPattern(
        '運動（Exercise）',
        0,  // 最初のボタン
        'exercise'
      );

      // ページリロード
      console.log('\n📄 ページをリロード...');
      await this.page.reload({ waitUntil: 'networkidle' });
      await this.page.waitForTimeout(5000);

      // STEP 1-4 を再実行
      await this.runStep1To4();

      // パターン2: 食事
      await this.testPattern(
        '食事（Food）',
        1,  // 2番目のボタン
        'food'
      );

      // ページリロード
      console.log('\n📄 ページをリロード...');
      await this.page.reload({ waitUntil: 'networkidle' });
      await this.page.waitForTimeout(5000);

      // STEP 1-4 を再実行
      await this.runStep1To4();

      // パターン3: 睡眠
      await this.testPattern(
        '睡眠（Sleep）',
        2,  // 3番目のボタン
        'sleep'
      );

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
const tester = new Step5TargetTester();
tester.run().then(success => {
  console.log(success ? '\n✅ STEP5ターゲット行動テスト完了' : '\n❌ STEP5ターゲット行動テスト失敗');
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
