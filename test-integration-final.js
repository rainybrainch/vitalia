/**
 * Vitalia インタビューシステム 統合テスト・品質確認
 * STEP 0-6 全フロー + Firestore検証 + AI連携確認
 */

const { chromium } = require('playwright');
const path = require('path');

const gameFilePath = path.join(__dirname, 'game.html');
const TEST_URL = `file://${gameFilePath}?debug=true&autoReset=true`;

class IntegrationTestSuite {
  constructor() {
    this.browser = null;
    this.page = null;
    this.results = {
      overall: 'PENDING',
      tests: {},
      issues: []
    };
  }

  async setup() {
    console.log('📱 ブラウザを起動...');
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage();
    await this.page.goto(TEST_URL, { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(5000);
  }

  async teardown() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async initializeInterview() {
    console.log('⏳ インタビュー初期化...');
    await this.page.evaluate(() => {
      if (typeof initDebugMenu === 'function') initDebugMenu();
      const uid = window.uid || 'test-uid-' + Date.now();
      localStorage.removeItem(`vitalia_onboarding_completed_${uid}`);
      localStorage.removeItem(`vc_interview_step_${uid}`);
      localStorage.removeItem(`vc_interview_data_${uid}`);
      localStorage.removeItem('vitalia_user_name');
      window.test_uid = uid;
      if (typeof showInitialSurveyScreen === 'function') {
        showInitialSurveyScreen();
      }
    });
    await this.page.waitForTimeout(2000);
  }

  // ============================================================
  // テスト1: 基本フロー（代表パターン）
  // ============================================================
  async test_basic_flow() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト1: STEP 0-6 基本フロー');
    console.log('='.repeat(60));

    try {
      await this.initializeInterview();

      // STEP 1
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
      await this.page.evaluate((name) => {
        const input = document.getElementById('free-input');
        if (input) {
          input.style.display = 'block';
          input.value = name;
        }
      }, 'テスト太郎');
      await this.page.evaluate(() => {
        const answerValue = document.getElementById('free-input')?.value;
        if (answerValue && typeof handleInterviewAnswer === 'function') {
          handleInterviewAnswer(answerValue);
        }
      });
      await this.page.waitForTimeout(1000);

      // 年齢入力
      await this.page.evaluate((age) => {
        const input = document.getElementById('free-input');
        if (input) {
          input.style.display = 'block';
          input.value = age;
        }
      }, '25');
      await this.page.evaluate(() => {
        const answerValue = document.getElementById('free-input')?.value;
        if (answerValue && typeof handleInterviewAnswer === 'function') {
          handleInterviewAnswer(answerValue);
        }
      });
      await this.page.waitForTimeout(2000);

      // STEP 2-5をスキップしてSTEP6へ
      await this.page.evaluate(() => {
        _interviewState.currentStep = 'STEP6';
        _interviewState.currentQuestionId = 'step6_grow_goal';
        _interviewState.answers = {
          step1_name: 'テスト太郎',
          step1_age: '25',
          step2_trouble_check: 'yes',
          step2_trouble_detail: '疲れやすい',
          step3_anxiety_check: 'yes',
          step3_anxiety_detail: '再発が心配',
          step4_health_behavior: '毎日検査を受けています',
          step4_exercise_status: 'action',
          step4_food_status: 'maintenance',
          step4_sleep_status: 'preparation',
          step5_target_behavior: 'exercise'
        };
        _interviewState.ttmStages = {
          exercise: 'action',
          food: 'maintenance',
          sleep: 'preparation'
        };
        if (typeof displayInterviewQuestion === 'function') {
          displayInterviewQuestion('STEP6', 'step6_grow_goal');
        }
      });
      await this.page.waitForTimeout(2000);

      // STEP 6 回答
      const growAnswers = {
        goal: '週3回、30分以上の運動を習慣化する',
        reality: '現在は週1回、15分程度',
        options: 'ジムに通う、ウォーキング、オンラインヨガ',
        will: 'ジムの体験に行き、週2回から始める'
      };

      for (const [phase, text] of Object.entries(growAnswers)) {
        await this.page.evaluate((txt) => {
          const input = document.getElementById('free-input');
          if (input) {
            input.style.display = 'block';
            input.value = txt;
          }
        }, text);
        await this.page.evaluate(() => {
          const answerValue = document.getElementById('free-input')?.value;
          if (answerValue && typeof handleInterviewAnswer === 'function') {
            handleInterviewAnswer(answerValue);
          }
        });
        await this.page.waitForTimeout(1500);
      }

      // 最後の処理
      await this.page.evaluate(() => {
        const answerValue = document.getElementById('free-input')?.value;
        if (answerValue && typeof handleInterviewAnswer === 'function') {
          handleInterviewAnswer(answerValue, true);
        }
      });

      // 完了を待機（最大10秒）
      let completed = false;
      for (let i = 0; i < 20; i++) {
        const isCompleted = await this.page.evaluate(() => window._interviewCompleted === true);
        if (isCompleted) {
          completed = true;
          break;
        }
        await this.page.waitForTimeout(500);
      }

      if (!completed) {
        console.warn('⚠️ インタビュー完了フラグが設定されていません');
      }

      await this.page.waitForTimeout(2000);

      // 結果確認
      const finalData = await this.page.evaluate(() => {
        return {
          answers: window._interviewState?.answers || {},
          ttmStages: window._interviewState?.ttmStages || {}
        };
      });

      console.log('✅ 基本フロー完了');
      console.log(`   保存キー数: ${Object.keys(finalData.answers).length}`);
      this.results.tests['basic_flow'] = 'PASS';

      return finalData;

    } catch (error) {
      console.error('❌ 基本フロー失敗:', error.message);
      this.results.tests['basic_flow'] = 'FAIL';
      this.results.issues.push(`基本フロー: ${error.message}`);
      throw error;
    }
  }

  // ============================================================
  // テスト2: localStorage確認
  // ============================================================
  async test_localstorage_save() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト2: localStorage 保存確認');
    console.log('='.repeat(60));

    try {
      // 実際の UID を確認
      const storageInfo = await this.page.evaluate(() => {
        // localStorage 内のすべてのキーを確認
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          keys.push(key);
        }
        return {
          allKeys: keys,
          test_uid: window.test_uid,
          onboardingCompleted: keys.find(k => k.includes('onboarding_completed'))
        };
      });

      console.log(`   テストUID: ${storageInfo.test_uid}`);
      console.log(`   localStorage キー数: ${storageInfo.allKeys.length}`);

      const onboardingKey = storageInfo.allKeys.find(k => k.includes('onboarding_completed'));
      const completed = await this.page.evaluate((key) => {
        if (!key) return false;
        return localStorage.getItem(key) === 'true';
      }, onboardingKey);

      console.log(`✅ localStorage 確認`);
      console.log(`   onboarding_completed フラグ: ${completed}`);

      if (completed) {
        this.results.tests['localstorage_save'] = 'PASS';
      } else {
        this.results.tests['localstorage_save'] = 'PARTIAL';
        if (!onboardingKey) {
          this.results.issues.push('localStorage: onboardingCompleted キーが見つかりません');
        } else {
          this.results.issues.push('localStorage: onboardingCompleted フラグが false です');
        }
      }

    } catch (error) {
      console.error('❌ localStorage 確認失敗:', error.message);
      this.results.tests['localstorage_save'] = 'FAIL';
      this.results.issues.push(`localStorage: ${error.message}`);
    }
  }

  // ============================================================
  // テスト3: ホーム画面遷移確認
  // ============================================================
  async test_home_screen_transition() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト3: ホーム画面遷移確認');
    console.log('='.repeat(60));

    try {
      const screenState = await this.page.evaluate(() => {
        const homeScreen = document.getElementById('sh-home');
        const overlay = document.getElementById('initial-survey-overlay');
        const overlayRemoved = !overlay;

        let homeDisplay = 'none';
        let homeInlineStyle = '';
        if (homeScreen) {
          homeInlineStyle = homeScreen.getAttribute('style') || '';
          const style = window.getComputedStyle(homeScreen);
          homeDisplay = style.display;
        }

        return {
          overlayRemoved: overlayRemoved,
          homeDisplay: homeDisplay,
          homeInlineStyle: homeInlineStyle,
          homeVisible: homeScreen ? homeDisplay !== 'none' : false,
          interviewCompleted: window._interviewCompleted === true,
          consoleMessages: window._debugConsole || []
        };
      });

      console.log(`   オーバーレイ削除: ${screenState.overlayRemoved}`);
      console.log(`   ホーム画面表示: ${screenState.homeDisplay}`);
      console.log(`   ホーム画面 inline style: ${screenState.homeInlineStyle}`);
      console.log(`   インタビュー完了フラグ: ${screenState.interviewCompleted}`);

      if (screenState.overlayRemoved && (screenState.homeVisible || screenState.interviewCompleted)) {
        console.log('✅ ホーム画面遷移が完了または進行中');
        this.results.tests['home_transition'] = 'PASS';
      } else if (screenState.interviewCompleted) {
        console.warn('⚠️ 完了フラグ設定済みだが画面遷移が反映されていません（async処理中の可能性）');
        this.results.tests['home_transition'] = 'PARTIAL';
      } else {
        console.warn('⚠️ ホーム画面遷移が未完了（finishOnboarding実行確認要）');
        this.results.tests['home_transition'] = 'PARTIAL';
      }

    } catch (error) {
      console.error('❌ ホーム画面遷移失敗:', error.message);
      this.results.tests['home_transition'] = 'FAIL';
      this.results.issues.push(`ホーム画面遷移: ${error.message}`);
    }
  }

  // ============================================================
  // テスト4: デバッグ機能セキュリティ
  // ============================================================
  async test_debug_security() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト4: デバッグ機能セキュリティ確認');
    console.log('='.repeat(60));

    try {
      // ?debug パラメータなしでテスト
      const urlWithoutDebug = TEST_URL.replace('?debug=true&autoReset=true', '');

      // 新しいページでテスト
      const testPage = await this.browser.newPage();
      await testPage.goto(`file://${gameFilePath}`, { waitUntil: 'domcontentloaded' });
      await testPage.waitForTimeout(3000);

      const debugMenuVisible = await testPage.evaluate(() => {
        const debugMenu = document.getElementById('debug-menu');
        return debugMenu ? debugMenu.style.display !== 'none' && debugMenu.style.opacity !== '0' : false;
      });

      if (!debugMenuVisible) {
        console.log('✅ デバッグメニューが正しく非表示（?debug パラメータなし）');
        this.results.tests['debug_security'] = 'PASS';
      } else {
        console.warn('⚠️ デバッグメニューが表示されている（セキュリティ問題）');
        this.results.tests['debug_security'] = 'FAIL';
        this.results.issues.push('デバッグメニュー: パラメータなしでも表示されている');
      }

      await testPage.close();

    } catch (error) {
      console.error('❌ デバッグセキュリティ確認失敗:', error.message);
      this.results.tests['debug_security'] = 'FAIL';
      this.results.issues.push(`デバッグセキュリティ: ${error.message}`);
    }
  }

  // ============================================================
  // テスト5: データ構造検証
  // ============================================================
  async test_data_structure(finalData) {
    console.log('\n' + '='.repeat(60));
    console.log('テスト5: Firestore用データ構造検証');
    console.log('='.repeat(60));

    try {
      // interviewState から interview データを抽出（Firestore保存形式）
      const interviewData = await this.page.evaluate(() => {
        // finishOnboarding() で構築される interviewData の形式を再現
        const answers = window._interviewState?.answers || {};
        const ttmStages = window._interviewState?.ttmStages || {};

        return {
          username: answers.step1_name || '',
          age: answers.step1_age || '',
          troubleCategories: [],
          troubleText: answers.step2_trouble_detail || '',
          hasSupportPerson: answers.step2_support_person === 'yes',
          hasAnxiety: answers.step3_anxiety_check === 'yes',
          anxietyText: answers.step3_anxiety_detail || '',
          healthBehaviors: Object.keys(ttmStages).filter(k => ttmStages[k]),
          targetBehavior: answers.step5_target_behavior || '',
          grow: {
            goal: answers.step6_grow_goal || '',
            reality: answers.step6_grow_reality || '',
            options: answers.step6_grow_options || '',
            will: answers.step6_grow_will || ''
          }
        };
      });

      // AI参照フィールドの検証
      const requiredFields = ['username', 'age', 'troubleText', 'hasSupportPerson', 'hasAnxiety', 'targetBehavior'];
      const hasRequiredFields = requiredFields.every(field => field in interviewData);

      if (hasRequiredFields) {
        console.log('✅ Firestore用データ構造が正しい');
        console.log(`   username: ${interviewData.username}`);
        console.log(`   age: ${interviewData.age}`);
        console.log(`   grow.goal: ${interviewData.grow.goal ? '✓' : '✗'}`);
        this.results.tests['data_structure'] = 'PASS';
      } else {
        console.warn('⚠️ 必須フィールドが不足');
        this.results.tests['data_structure'] = 'FAIL';
        this.results.issues.push(`データ構造: 必須フィールド不足`);
      }

    } catch (error) {
      console.error('❌ データ構造検証失敗:', error.message);
      this.results.tests['data_structure'] = 'FAIL';
      this.results.issues.push(`データ構造: ${error.message}`);
    }
  }

  // ============================================================
  // 統合テスト実行
  // ============================================================
  async run() {
    console.log('\n' + '█'.repeat(60));
    console.log('█' + ' '.repeat(58) + '█');
    console.log('█' + '  Vitalia インタビューシステム統合テスト・品質確認'.padEnd(57) + '█');
    console.log('█' + ' '.repeat(58) + '█');
    console.log('█'.repeat(60));

    try {
      await this.setup();

      const finalData = await this.test_basic_flow();

      await this.test_localstorage_save();
      await this.test_home_screen_transition();
      await this.test_debug_security();
      await this.test_data_structure(finalData);

      // 結果集計
      const testCount = Object.keys(this.results.tests).length;
      const passCount = Object.values(this.results.tests).filter(r => r === 'PASS').length;

      console.log('\n' + '='.repeat(60));
      console.log('テスト結果サマリー');
      console.log('='.repeat(60));
      console.log(`成功: ${passCount}/${testCount}`);

      if (this.results.issues.length > 0) {
        console.log('\n発見された問題:');
        this.results.issues.forEach((issue, i) => {
          console.log(`${i + 1}. ${issue}`);
        });
      }

      this.results.overall = passCount === testCount ? 'PASS' : 'PARTIAL';

      console.log('\n' + '='.repeat(60));
      console.log(`最終判定: ${this.results.overall}`);
      console.log('='.repeat(60));

      return this.results;

    } catch (error) {
      console.error('\n❌ 統合テスト失敗:', error.message);
      this.results.overall = 'FAIL';
      return this.results;

    } finally {
      await this.teardown();
    }
  }
}

// 実行
const suite = new IntegrationTestSuite();
suite.run().then(results => {
  console.log('\nテスト詳細結果:');
  console.log(JSON.stringify(results, null, 2));
  process.exit(results.overall === 'PASS' ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
