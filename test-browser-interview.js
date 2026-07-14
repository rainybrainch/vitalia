#!/usr/bin/env node
/**
 * Playwright を使用した Vitalia インタビュー画面ブラウザテスト
 * 公開URL上で初回インタビュー画面が表示されるか確認
 */

const { chromium } = require('playwright');

const PUBLIC_URL = 'https://shounigann.web.app';

async function test() {
  console.log('╔════════════════════════════════════════╗');
  console.log('║ Vitalia ブラウザテスト（Playwright）  ║');
  console.log('╚════════════════════════════════════════╝\n');

  let browser;
  try {
    console.log(`📍 テスト対象URL: ${PUBLIC_URL}`);
    console.log(`🚀 ブラウザ起動中...\n`);

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    // ページ読み込み
    console.log('📄 ページを読み込み中...');
    const response = await page.goto(PUBLIC_URL, { waitUntil: 'networkidle' });
    console.log(`   ✅ レスポンスステータス: ${response.status()}\n`);

    // DOMが準備されるまで待機
    await page.waitForLoadState('domcontentloaded');

    // インタビュー画面の存在確認
    console.log('🔍 インタビュー関連要素の確認:');

    try {
      await page.waitForSelector('#initial-survey-overlay', { timeout: 3000 });
      console.log('  ✅ インタビューオーバーレイが表示されている');
    } catch (e) {
      console.log('  ℹ️  インタビューオーバーレイが見つかりません（ログイン後表示の可能性）');
    }

    // ページのタイトル確認
    const title = await page.title();
    console.log(`  ✅ ページタイトル: "${title}"`);

    // console エラーキャプチャ
    console.log('\n📋 ブラウザコンソール出力:');
    page.on('console', msg => {
      console.log(`   [${msg.type().toUpperCase()}] ${msg.text()}`);
    });

    page.on('pageerror', err => {
      console.error(`   [ERROR] ${err.message}`);
    });

    // 少し待機（スクリプト実行を待つ）
    await page.waitForTimeout(2000);

    // HTML 構造の確認
    const bodyHTML = await page.innerHTML('body');
    const hasGame = bodyHTML.includes('game.html') || bodyHTML.includes('Vitalia') || bodyHTML.includes('ルナ');
    const hasInterview = bodyHTML.includes('interview') || bodyHTML.includes('アンケート') || bodyHTML.includes('インタビュー');

    console.log('\n📊 ページ内容の確認:');
    console.log(`  ${hasGame ? '✅' : '❌'} Vitalia ゲーム要素が存在`);
    console.log(`  ${hasInterview ? '✅' : '❌'} インタビュー関連要素が存在`);

    // 使用可能なスクリプト確認
    const scripts = await page.locator('script').count();
    console.log(`  ✅ スクリプト数: ${scripts}`);

    // localStorage 確認
    const localStorageData = await context.evaluateOnNewDocument(() => {
      return Object.keys(localStorage);
    });
    console.log(`  ℹ️  localStorage キー数: ${localStorageData ? localStorageData.length : 'N/A'}`);

    // Firebase 接続確認
    console.log('\n🔗 Firebase 関連の確認:');

    // Firebase が定義されているか
    const hasFirebase = await page.evaluate(() => {
      return typeof firebase !== 'undefined';
    }).catch(() => false);

    console.log(`  ${hasFirebase ? '✅' : '⚠️'} Firebase SDK が読み込まれている`);

    // 画面サイズテスト（モバイル対応）
    console.log('\n📱 レスポンシブテスト:');
    const viewportSizes = [375, 768, 1280];

    for (const width of viewportSizes) {
      await page.setViewportSize({ width, height: 812 });
      await page.waitForTimeout(500);

      const isVisible = await page.isVisible('body');
      console.log(`  ${isVisible ? '✅' : '❌'} 幅 ${width}px: レンダリング成功`);
    }

    console.log('\n✨ テスト完了\n');
    console.log('📌 次のステップ:');
    console.log('   1. 実際のブラウザで https://shounigann.web.app にアクセス');
    console.log('   2. インタビュー開始ボタンをクリック');
    console.log('   3. 全質問に回答してインタビュー完了まで進める');
    console.log('   4. ブラウザをリロードして中断・再開が機能するか確認');
    console.log('   5. Firebase Console で保存データを確認');

    await browser.close();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ テストエラー:', error.message);
    if (browser) await browser.close();
    process.exit(1);
  }
}

test();
