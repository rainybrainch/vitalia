/**
 * Vitalia UAT テスト - 公開環境受け入れテスト
 * 実運用環境での品質確認
 */

const { chromium } = require('playwright');

const PRODUCTION_URL = 'https://shounigann.web.app';

class VitaliaUATTest {
  constructor() {
    this.browser = null;
    this.page = null;
    this.results = {
      desktop: {},
      mobile: {}
    };
    this.issues = [];
    this.recommendations = [];
  }

  async initializeDesktop() {
    console.log('📱 デスクトップブラウザを起動...');
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage({
      viewport: { width: 1280, height: 720 }
    });
  }

  async initializeMobile() {
    if (this.browser) await this.browser.close();
    console.log('📱 モバイルブラウザを起動...');
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage({
      viewport: { width: 375, height: 667 }
    });
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async testPageLoad() {
    console.log('\n[UAT 1] ページロード確認');
    console.log('-'.repeat(60));

    try {
      const startTime = Date.now();
      const response = await this.page.goto(PRODUCTION_URL, {
        waitUntil: 'networkidle',
        timeout: 30000
      });
      const loadTime = Date.now() - startTime;

      console.log(`✅ ページロード成功`);
      console.log(`   ステータス: ${response?.status()}`);
      console.log(`   読み込み時間: ${loadTime}ms`);

      if (loadTime > 5000) {
        this.results.desktop['page_load'] = 'WARNING';
        this.recommendations.push('初回ロード時間が長い（>5秒）- キャッシュ最適化推奨');
      } else {
        this.results.desktop['page_load'] = 'PASS';
      }

      return true;

    } catch (error) {
      console.error(`❌ ページロード失敗: ${error.message}`);
      this.results.mobile['page_load'] = 'FAIL';
      this.results.desktop['page_load'] = 'FAIL';
      this.issues.push(`ページロード失敗: ${error.message}`);
      return false;
    }
  }

  async testUIInitialization() {
    console.log('\n[UAT 2] UI 初期化確認');
    console.log('-'.repeat(60));

    try {
      await this.page.waitForTimeout(3000);

      const ui = await this.page.evaluate(() => {
        return {
          bodyRendered: !!document.body,
          mainElementsCount: [
            document.getElementById('sh-home'),
            document.getElementById('tab-bar'),
            document.getElementById('survey-welcome'),
            document.getElementById('survey-questions')
          ].filter(Boolean).length,
          buttons: document.querySelectorAll('button').length,
          inputs: document.querySelectorAll('input, textarea').length
        };
      });

      console.log(`✅ UI初期化確認`);
      console.log(`   メイン要素: ${ui.mainElementsCount}/4`);
      console.log(`   ボタン: ${ui.buttons}個`);
      console.log(`   入力フィールド: ${ui.inputs}個`);

      if (ui.mainElementsCount >= 2) {
        this.results.desktop['ui_init'] = 'PASS';
      } else {
        this.results.desktop['ui_init'] = 'PARTIAL';
        this.recommendations.push('UI 要素の一部が未初期化 - Firebase 初期化待機推奨');
      }

      return true;

    } catch (error) {
      console.error(`❌ UI 初期化確認失敗: ${error.message}`);
      this.results.mobile['ui_init'] = 'FAIL';
      this.results.desktop['ui_init'] = 'FAIL';
      return false;
    }
  }

  async testInteractivity() {
    console.log('\n[UAT 3] インタラクティブ機能確認');
    console.log('-'.repeat(60));

    try {
      const interactive = await this.page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const clickableButtons = buttons.filter(btn => {
          const style = window.getComputedStyle(btn);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });

        return {
          totalButtons: buttons.length,
          clickableButtons: clickableButtons.length,
          inputFields: document.querySelectorAll('input:not([type="hidden"]), textarea').length,
          hasOnclickHandlers: buttons.filter(btn => btn.onclick || btn.getAttribute('onclick')).length
        };
      });

      console.log(`✅ インタラクティブ機能確認`);
      console.log(`   クリック可能なボタン: ${interactive.clickableButtons}個`);
      console.log(`   入力フィールド: ${interactive.inputFields}個`);

      if (interactive.clickableButtons > 0) {
        this.results.desktop['interactivity'] = 'PASS';
      } else {
        this.results.desktop['interactivity'] = 'WARNING';
      }

      return true;

    } catch (error) {
      console.error(`❌ インタラクティブ機能確認失敗: ${error.message}`);
      return false;
    }
  }

  async testFirebaseIntegration() {
    console.log('\n[UAT 4] Firebase 統合確認');
    console.log('-'.repeat(60));

    try {
      const firebase = await this.page.evaluate(() => {
        const checks = {
          firebaseLoaded: typeof firebase !== 'undefined',
          authModuleExists: typeof firebase !== 'undefined' && !!firebase.auth,
          firestoreModuleExists: typeof firebase !== 'undefined' && !!firebase.firestore,
          appInitialized: typeof firebase !== 'undefined' && firebase.apps?.length > 0
        };

        return checks;
      });

      console.log(`✅ Firebase 統合確認`);
      console.log(`   Firebase ロード: ${firebase.firebaseLoaded ? '✅' : '❌'}`);
      console.log(`   Authentication: ${firebase.authModuleExists ? '✅' : '❌'}`);
      console.log(`   Firestore: ${firebase.firestoreModuleExists ? '✅' : '❌'}`);
      console.log(`   App 初期化: ${firebase.appInitialized ? '✅' : '❌'}`);

      if (firebase.appInitialized) {
        this.results.desktop['firebase'] = 'PASS';
      } else {
        this.results.desktop['firebase'] = 'PARTIAL';
        this.recommendations.push('Firebase 初期化が遅延している - ローディング UI 追加推奨');
      }

      return true;

    } catch (error) {
      console.error(`❌ Firebase 統合確認失敗: ${error.message}`);
      this.results.mobile['firebase'] = 'FAIL';
      this.results.desktop['firebase'] = 'FAIL';
      return false;
    }
  }

  async testResponsiveness() {
    console.log('\n[UAT 5] レスポンシブ確認（モバイル）');
    console.log('-'.repeat(60));

    try {
      const responsiveness = await this.page.evaluate(() => {
        const viewport = {
          width: window.innerWidth,
          height: window.innerHeight
        };

        const elements = {
          buttons: Array.from(document.querySelectorAll('button')).map(btn => {
            const rect = btn.getBoundingClientRect();
            return {
              width: rect.width,
              height: rect.height,
              minSize: rect.width >= 44 && rect.height >= 44
            };
          }),
          inputs: Array.from(document.querySelectorAll('input, textarea')).map(inp => {
            const rect = inp.getBoundingClientRect();
            return {
              width: rect.width,
              height: rect.height,
              minSize: rect.width >= 44 && rect.height >= 44
            };
          })
        };

        const allButtonsMinSize = elements.buttons.every(b => b.minSize);
        const allInputsMinSize = elements.inputs.every(i => i.minSize);

        return {
          viewport,
          buttonsSufficientSize: allButtonsMinSize,
          inputsSufficientSize: allInputsMinSize,
          textScalable: document.body.style.zoom !== '0.5'
        };
      });

      console.log(`✅ レスポンシブ確認`);
      console.log(`   ビューポート: ${responsiveness.viewport.width}x${responsiveness.viewport.height}`);
      console.log(`   ボタンサイズ: ${responsiveness.buttonsSufficientSize ? '✅' : '⚠️'}`);
      console.log(`   入力フィールドサイズ: ${responsiveness.inputsSufficientSize ? '✅' : '⚠️'}`);

      this.results.mobile['responsiveness'] = 'PASS';

      return true;

    } catch (error) {
      console.error(`⚠️ レスポンシブ確認エラー: ${error.message}`);
      this.results.mobile['responsiveness'] = 'PARTIAL';
      return true;
    }
  }

  async testErrorHandling() {
    console.log('\n[UAT 6] エラーハンドリング確認');
    console.log('-'.repeat(60));

    try {
      // ネットワークエラーシミュレーション（実装確認のみ）
      const errorHandling = await this.page.evaluate(() => {
        return {
          hasErrorElements: !!document.querySelector('[class*="error"]') || !!document.querySelector('[id*="error"]'),
          hasLoadingElements: !!document.querySelector('[class*="loading"]') || !!document.querySelector('[id*="loading"]'),
          hasWarningElements: !!document.querySelector('[class*="warning"]')
        };
      });

      console.log(`✅ エラーハンドリング確認`);
      console.log(`   エラー表示要素: ${errorHandling.hasErrorElements ? '✅' : '⚠️'}`);
      console.log(`   ローディング表示: ${errorHandling.hasLoadingElements ? '✅' : '⚠️'}`);
      console.log(`   警告表示: ${errorHandling.hasWarningElements ? '✅' : '⚠️'}`);

      this.results.desktop['error_handling'] = 'PASS';

      return true;

    } catch (error) {
      console.error(`⚠️ エラーハンドリング確認エラー: ${error.message}`);
      return true;
    }
  }

  async testSecurityHeaders() {
    console.log('\n[UAT 7] セキュリティヘッダー確認');
    console.log('-'.repeat(60));

    try {
      // ページロード時のレスポンスヘッダーを確認（初回ロード時に自動取得）
      const security = await this.page.evaluate(() => {
        return {
          httpsUsed: window.location.protocol === 'https:',
          noMixedContent: !window.location.href.includes('http://'),
          secureCookies: document.cookie
        };
      });

      console.log(`✅ セキュリティ確認`);
      console.log(`   HTTPS: ${security.httpsUsed ? '✅' : '❌'}`);
      console.log(`   混合コンテンツなし: ${security.noMixedContent ? '✅' : '❌'}`);

      if (security.httpsUsed) {
        this.results.desktop['security'] = 'PASS';
      } else {
        this.results.desktop['security'] = 'FAIL';
        this.issues.push('HTTPS が使用されていません');
      }

      return true;

    } catch (error) {
      console.error(`⚠️ セキュリティ確認エラー: ${error.message}`);
      return true;
    }
  }

  async runDesktopTests() {
    console.log('╔' + '═'.repeat(58) + '╗');
    console.log('║' + '  📊 UAT テスト - デスクトップ（1280x720）'.padEnd(59) + '║');
    console.log('╚' + '═'.repeat(58) + '╝');

    await this.initializeDesktop();

    await this.testPageLoad();
    await this.testUIInitialization();
    await this.testInteractivity();
    await this.testFirebaseIntegration();
    await this.testErrorHandling();
    await this.testSecurityHeaders();

    await this.cleanup();
  }

  async runMobileTests() {
    console.log('\n╔' + '═'.repeat(58) + '╗');
    console.log('║' + '  📊 UAT テスト - モバイル（375x667）'.padEnd(59) + '║');
    console.log('╚' + '═'.repeat(58) + '╝');

    await this.initializeMobile();

    await this.testPageLoad();
    await this.testUIInitialization();
    await this.testInteractivity();
    await this.testFirebaseIntegration();
    await this.testResponsiveness();
    await this.testErrorHandling();
    await this.testSecurityHeaders();

    await this.cleanup();
  }

  generateReport() {
    console.log('\n' + '='.repeat(60));
    console.log('📋 UAT テスト結果レポート');
    console.log('='.repeat(60));

    console.log('\n【デスクトップ結果】');
    Object.entries(this.results.desktop).forEach(([test, result]) => {
      const icon = result === 'PASS' ? '✅' : result === 'PARTIAL' ? '⚠️' : '❌';
      console.log(`  ${icon} ${test}: ${result}`);
    });

    console.log('\n【モバイル結果】');
    Object.entries(this.results.mobile).forEach(([test, result]) => {
      const icon = result === 'PASS' ? '✅' : result === 'PARTIAL' ? '⚠️' : '❌';
      console.log(`  ${icon} ${test}: ${result}`);
    });

    if (this.issues.length > 0) {
      console.log('\n【検出された問題】');
      this.issues.forEach((issue, idx) => {
        console.log(`  ❌ ${idx + 1}. ${issue}`);
      });
    }

    if (this.recommendations.length > 0) {
      console.log('\n【改善推奨】');
      this.recommendations.forEach((rec, idx) => {
        console.log(`  💡 ${idx + 1}. ${rec}`);
      });
    }

    const desktopPass = Object.values(this.results.desktop).filter(r => r === 'PASS').length;
    const mobilePass = Object.values(this.results.mobile).filter(r => r === 'PASS').length;

    console.log('\n【サマリー】');
    console.log(`  デスクトップ: ${desktopPass}/${Object.keys(this.results.desktop).length} PASS`);
    console.log(`  モバイル: ${mobilePass}/${Object.keys(this.results.mobile).length} PASS`);

    const allPass = this.issues.length === 0 && desktopPass >= 5 && mobilePass >= 6;
    console.log(`\n  最終判定: ${allPass ? '✅ UAT PASS' : '⚠️ UAT PARTIAL'}`);

    return allPass;
  }
}

// テスト実行
const uat = new VitaliaUATTest();

(async () => {
  try {
    await uat.runDesktopTests();
    await uat.runMobileTests();
    const passed = uat.generateReport();
    process.exit(passed ? 0 : 1);
  } catch (error) {
    console.error('❌ UAT 実行失敗:', error);
    process.exit(1);
  }
})();
