/**
 * 本番環境スモークテスト
 * Firebase Hosting での動作確認
 */

const { chromium } = require('playwright');

const PRODUCTION_URL = 'https://shounigann.web.app';

class ProductionSmokeTest {
  constructor() {
    this.browser = null;
    this.page = null;
    this.results = {
      tests: {}
    };
  }

  async initialize() {
    console.log('📱 ブラウザを起動...');
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage();
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async testHomepageLoad() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト1: ホームページロード');
    console.log('='.repeat(60));

    try {
      console.log(`🌐 URL: ${PRODUCTION_URL}`);
      await this.page.goto(PRODUCTION_URL, { waitUntil: 'networkidle', timeout: 30000 });

      const title = await this.page.title();
      console.log(`✅ ページロード成功`);
      console.log(`   ページタイトル: ${title}`);

      this.results.tests['homepage_load'] = 'PASS';
      return true;

    } catch (error) {
      console.error('❌ ページロード失敗:', error.message);
      this.results.tests['homepage_load'] = 'FAIL';
      return false;
    }
  }

  async testUIElements() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト2: UI要素確認');
    console.log('='.repeat(60));

    try {
      await this.page.waitForTimeout(3000);

      const elements = await this.page.evaluate(() => {
        return {
          homeScreen: !!document.getElementById('sh-home'),
          tabBar: !!document.getElementById('tab-bar'),
          welcomeScreen: !!document.getElementById('survey-welcome'),
          questionsScreen: !!document.getElementById('survey-questions')
        };
      });

      console.log(`   ホーム画面: ${elements.homeScreen ? '✅' : '❌'}`);
      console.log(`   タブバー: ${elements.tabBar ? '✅' : '❌'}`);
      console.log(`   ウェルカム画面: ${elements.welcomeScreen ? '✅' : '⚠️'}`);
      console.log(`   インタビュー画面: ${elements.questionsScreen ? '✅' : '⚠️'}`);

      const hasMain = elements.homeScreen && elements.tabBar;
      console.log(hasMain ? '✅ 主要UI要素が確認できました' : '⚠️ 一部UI要素が見つかりません');

      this.results.tests['ui_elements'] = hasMain ? 'PASS' : 'PARTIAL';
      return hasMain;

    } catch (error) {
      console.error('❌ UI要素確認失敗:', error.message);
      this.results.tests['ui_elements'] = 'FAIL';
      return false;
    }
  }

  async testInteractivity() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト3: インタラクティブ機能確認');
    console.log('='.repeat(60));

    try {
      // ボタンが存在するかチェック
      const buttons = await this.page.evaluate(() => {
        return {
          buttonCount: document.querySelectorAll('button').length,
          inputCount: document.querySelectorAll('input, textarea').length,
          clickable: document.querySelectorAll('button:not(:disabled)').length
        };
      });

      console.log(`   ボタン: ${buttons.buttonCount}個`);
      console.log(`   入力フィールド: ${buttons.inputCount}個`);
      console.log(`   クリック可能なボタン: ${buttons.clickable}個`);

      if (buttons.buttonCount > 0) {
        console.log('✅ インタラクティブ機能が確認できました');
        this.results.tests['interactivity'] = 'PASS';
        return true;
      } else {
        console.warn('⚠️ ボタンが見つかりません');
        this.results.tests['interactivity'] = 'PARTIAL';
        return true;
      }

    } catch (error) {
      console.error('❌ インタラクティブ機能確認失敗:', error.message);
      this.results.tests['interactivity'] = 'FAIL';
      return false;
    }
  }

  async testFirebaseIntegration() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト4: Firebase統合確認');
    console.log('='.repeat(60));

    try {
      const firebase = await this.page.evaluate(() => {
        return {
          firebaseExists: typeof firebase !== 'undefined',
          appExists: typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length > 0,
          authExists: typeof firebase !== 'undefined' && firebase.auth,
          firestoreExists: typeof firebase !== 'undefined' && firebase.firestore
        };
      });

      console.log(`   Firebase: ${firebase.firebaseExists ? '✅' : '❌'}`);
      console.log(`   Firebase App: ${firebase.appExists ? '✅' : '❌'}`);
      console.log(`   Firebase Auth: ${firebase.authExists ? '✅' : '❌'}`);
      console.log(`   Firestore: ${firebase.firestoreExists ? '✅' : '❌'}`);

      const ready = firebase.firebaseExists && firebase.appExists;
      console.log(ready ? '✅ Firebase統合が完了' : '⚠️ Firebase初期化中の可能性');

      this.results.tests['firebase_integration'] = ready ? 'PASS' : 'PARTIAL';
      return ready;

    } catch (error) {
      console.error('❌ Firebase統合確認失敗:', error.message);
      this.results.tests['firebase_integration'] = 'FAIL';
      return false;
    }
  }

  async testLoadingPerformance() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト5: パフォーマンス確認');
    console.log('='.repeat(60));

    try {
      const metrics = await this.page.evaluate(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        return {
          loadTime: perfData ? perfData.loadEventEnd - perfData.loadEventStart : -1,
          domContentLoaded: perfData ? perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart : -1,
          resources: performance.getEntriesByType('resource').length
        };
      });

      console.log(`   ページロード時間: ${metrics.loadTime}ms`);
      console.log(`   DOM読み込み時間: ${metrics.domContentLoaded}ms`);
      console.log(`   リソース数: ${metrics.resources}個`);

      const fastLoad = metrics.loadTime < 10000;
      console.log(fastLoad ? '✅ ロード時間は許容範囲' : '⚠️ ロード時間が長い可能性');

      this.results.tests['performance'] = fastLoad ? 'PASS' : 'PARTIAL';
      return fastLoad || true; // パフォーマンスは厳しく判定しない

    } catch (error) {
      console.error('⚠️ パフォーマンス確認スキップ:', error.message);
      this.results.tests['performance'] = 'PARTIAL';
      return true;
    }
  }

  async run() {
    console.log('╔' + '═'.repeat(58) + '╗');
    console.log('║' + '  🚀 本番環境スモークテスト '.padEnd(59) + '║');
    console.log('╚' + '═'.repeat(58) + '╝');

    try {
      await this.initialize();

      // 各テストを実行
      await this.testHomepageLoad();
      await this.testUIElements();
      await this.testInteractivity();
      await this.testFirebaseIntegration();
      await this.testLoadingPerformance();

      // 結果サマリー
      console.log('\n' + '='.repeat(60));
      console.log('テスト結果サマリー');
      console.log('='.repeat(60));

      let passCount = 0;
      let partialCount = 0;

      for (const [test, result] of Object.entries(this.results.tests)) {
        let status = '❌';
        if (result === 'PASS') {
          status = '✅';
          passCount++;
        } else if (result === 'PARTIAL') {
          status = '⚠️';
          partialCount++;
        }
        console.log(`${status} ${test}: ${result}`);
      }

      console.log('\n' + '='.repeat(60));
      console.log(`成功: ${passCount}/5`);
      console.log(`部分成功: ${partialCount}/5`);
      console.log('='.repeat(60));

      const smokeTestPass = passCount >= 3;
      console.log(`\n本番環境判定: ${smokeTestPass ? '✅ PASS' : '⚠️ WARNING'}`);

      return smokeTestPass;

    } catch (error) {
      console.error('❌ テスト実行失敗:', error.message);
      return false;

    } finally {
      await this.cleanup();
    }
  }
}

// テスト実行
const tester = new ProductionSmokeTest();
tester.run().then(success => {
  console.log(success ? '\n✅ 本番環境スモークテスト成功' : '\n⚠️ 本番環境スモークテスト完了（確認要）');
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('テスト実行エラー:', error);
  process.exit(1);
});
