/**
 * End-to-End テストスクリプト
 * Puppeteer を使ってゲーム全フローをテストする
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

// テスト対象ファイルのパス
const gamePath = path.join(__dirname, 'game.html');
const gameUrl = `file://${gamePath}`;

// テスト結果ログ
const results = {
  passed: [],
  failed: [],
  startTime: new Date().toISOString()
};

/**
 * テスト実行メイン関数
 */
async function runTests() {
  let browser;
  try {
    // ブラウザ起動
    browser = await puppeteer.launch({
      headless: true,
      args: ['--disable-blink-features=AutomationControlled']
    });

    const page = await browser.newPage();

    // コンソールログをキャプチャ
    const consoleLogs = [];
    page.on('console', msg => {
      consoleLogs.push({
        type: msg.type(),
        text: msg.text()
      });
      console.log(`[${msg.type().toUpperCase()}] ${msg.text()}`);
    });

    // エラーをキャプチャ
    page.on('error', err => {
      console.error('[PAGE ERROR]', err);
      results.failed.push({
        test: '予期しないページエラー',
        error: err.message
      });
    });

    // ページナビゲーション
    console.log('\n========== テスト開始 ==========\n');
    console.log(`ゲームを開く: ${gameUrl}`);

    await page.goto(gameUrl, { waitUntil: 'networkidle0' });
    console.log('✓ ゲーム読み込み完了\n');

    // ステップ1: タイトル画面確認
    await testTitleScene(page);

    // ステップ2: 規約画面確認
    await testTermsScene(page);

    // ステップ3: プロローグ確認
    await testPrologueScene(page);

    // ステップ4: インタビュー（8問）
    await testInterviewScene(page);

    // ステップ5: ローディング画面
    await testLoadingScene(page);

    // ステップ6: ゲーム開始メッセージ
    await testGameStartScene(page);

    // ステップ7: ホーム画面
    await testHomeScene(page);

    // ステップ8: 週次アンケート
    await testWeeklyInterviewScene(page);

    // ステップ9: ルナとの会話
    await testChatScene(page);

    console.log('\n========== テスト完了 ==========\n');
    console.log(`成功: ${results.passed.length}件`);
    console.log(`失敗: ${results.failed.length}件\n`);

    if (results.failed.length > 0) {
      console.log('失敗した項目:');
      results.failed.forEach(f => {
        console.log(`  - ${f.test}: ${f.error}`);
      });
    }

  } catch (error) {
    console.error('テスト実行エラー:', error);
    results.failed.push({
      test: 'テスト実行エラー',
      error: error.message
    });
  } finally {
    if (browser) {
      await browser.close();
    }

    // 結果を JSON で保存
    const reportPath = path.join(__dirname, 'test-results.json');
    results.endTime = new Date().toISOString();
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`\nテスト結果: ${reportPath}`);
  }
}

/**
 * ステップ1: タイトル画面
 */
async function testTitleScene(page) {
  console.log('[ステップ1] タイトル画面確認');
  try {
    // タイトル要素を確認
    const title = await page.$eval('h1', el => el.textContent);
    if (title !== 'ヴィタリア') {
      throw new Error(`タイトルが異なる: ${title}`);
    }

    // ボタンが表示されているか確認
    const buttons = await page.$$eval('.btn', els => els.length);
    if (buttons < 2) {
      throw new Error(`ボタンが足りない: ${buttons}個`);
    }

    results.passed.push('ステップ1: タイトル画面正常表示');
    console.log('✓ タイトル画面OK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ1: タイトル画面',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ2: 規約画面
 */
async function testTermsScene(page) {
  console.log('[ステップ2] 規約画面確認');
  try {
    // 「はじめる」ボタンをクリック
    await page.click('button:contains("はじめる")', { timeout: 5000 }).catch(() => {
      // セレクタが動作しない場合は最初のボタンをクリック
      return page.click('.btn-primary');
    });

    await page.waitForSelector('#agree-terms', { timeout: 5000 });
    console.log('✓ 規約画面へ遷移');

    // 「次へ」ボタンが disabled か確認
    const nextBtn = await page.$('#btn-proceed');
    const isDisabled = await page.evaluate(el => el.disabled, nextBtn);
    if (!isDisabled) {
      throw new Error('次へボタンが未チェック時に有効になっている');
    }

    // チェックボックスをクリック
    await page.click('#agree-terms');
    await page.waitForTimeout(300);

    // ボタンが有効になったか確認
    const isEnabled = await page.evaluate(el => !el.disabled, nextBtn);
    if (!isEnabled) {
      throw new Error('チェック後もボタンが無効');
    }

    // 「次へ」をクリック
    await page.click('#btn-proceed');
    await page.waitForSelector('#scene-prologue.active', { timeout: 5000 });

    results.passed.push('ステップ2: 規約画面正常動作');
    console.log('✓ 規約画面OK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ2: 規約画面',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ3: プロローグ
 */
async function testPrologueScene(page) {
  console.log('[ステップ3] プロローグ確認');
  try {
    const dialogText = await page.$eval('.luna-dialog', el => el.textContent);
    if (!dialogText.includes('ルナ')) {
      throw new Error('ルナのセリフが見つからない');
    }

    // インタビュー開始ボタンをクリック
    await page.click('button:not(#agree-terms):not(#btn-proceed)');
    await page.waitForSelector('#scene-interview.active', { timeout: 5000 });

    results.passed.push('ステップ3: プロローグ正常表示');
    console.log('✓ プロローグOK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ3: プロローグ',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ4: インタビュー（8問）
 */
async function testInterviewScene(page) {
  console.log('[ステップ4] インタビュー確認（8問）');
  try {
    const questionCount = 8;

    for (let i = 0; i < questionCount; i++) {
      // プログレスバー確認
      const progressText = await page.$eval('#progress-text', el => el.textContent);
      const expectedProgress = `${i + 1} / ${questionCount}`;
      if (progressText !== expectedProgress) {
        throw new Error(`プログレスが異なる: ${progressText} != ${expectedProgress}`);
      }

      console.log(`  問題 ${i + 1}/${questionCount}...`);

      // 質問テキスト確認
      const questionExists = await page.$('.luna-dialog p');
      if (!questionExists) {
        throw new Error(`問題${i + 1}が表示されていない`);
      }

      // 選択肢またはテキスト入力確認
      let hasInput = await page.$('.btn-choice') || await page.$('.input-field');
      if (!hasInput) {
        throw new Error(`問題${i + 1}の入力が見つからない`);
      }

      // ランダムに選択肢をクリック
      const choices = await page.$$('.btn-choice');
      if (choices.length > 0) {
        const randomIndex = Math.floor(Math.random() * choices.length);
        await page.click(`.btn-choice:nth-child(${randomIndex + 1})`);
      } else {
        // テキスト入力の場合
        await page.type('.input-field', `テスト回答${i + 1}`);
        await page.click('.btn-primary');
      }

      await page.waitForTimeout(300);
    }

    // インタビュー完了確認
    await page.waitForSelector('#scene-loading.active', { timeout: 5000 });

    results.passed.push('ステップ4: インタビュー8問完全表示');
    console.log('✓ インタビューOK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ4: インタビュー',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ5: ローディング画面
 */
async function testLoadingScene(page) {
  console.log('[ステップ5] ローディング画面確認');
  try {
    // ローディング要素確認
    const loadingExists = await page.$('.loading-spinner');
    if (!loadingExists) {
      console.warn('  警告: ローディングスピナーが見つかりません');
    }

    // チェックアイテム確認
    const checks = await page.$$('.check-item');
    if (checks.length !== 3) {
      throw new Error(`チェックアイテムが異なる: ${checks.length} != 3`);
    }

    // ゲーム開始シーンへ遷移待機（最大10秒）
    await page.waitForSelector('#scene-game-start.active', { timeout: 15000 });

    results.passed.push('ステップ5: ローディング画面正常動作');
    console.log('✓ ローディング画面OK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ5: ローディング画面',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ6: ゲーム開始
 */
async function testGameStartScene(page) {
  console.log('[ステップ6] ゲーム開始メッセージ確認');
  try {
    const messageExists = await page.$('#game-start-message');
    if (!messageExists) {
      throw new Error('ゲーム開始メッセージが見つからない');
    }

    const message = await page.$eval('#game-start-message', el => el.textContent);
    if (!message.includes('あなたのことを理解できました')) {
      throw new Error('パーソナライズされたメッセージが見つからない');
    }

    // ゲーム開始ボタンをクリック
    await page.click('button:contains("ゲーム開始")').catch(() => {
      return page.evaluate(() => {
        const buttons = document.querySelectorAll('.btn-primary');
        buttons[buttons.length - 1].click();
      });
    });

    await page.waitForSelector('#scene-home.active', { timeout: 5000 });

    results.passed.push('ステップ6: ゲーム開始メッセージ正常表示');
    console.log('✓ ゲーム開始OK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ6: ゲーム開始',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ7: ホーム画面
 */
async function testHomeScene(page) {
  console.log('[ステップ7] ホーム画面確認');
  try {
    const greeting = await page.$('#home-greeting');
    if (!greeting) {
      throw new Error('グリーティングメッセージが見つからない');
    }

    const greetingText = await page.evaluate(el => el.textContent, greeting);
    const validGreetings = ['おはよう', 'こんにちは', 'こんばんは'];
    const isValid = validGreetings.some(g => greetingText.includes(g));
    if (!isValid) {
      console.warn(`  警告: グリーティングが標準形式ではない: ${greetingText}`);
    }

    // メニューカード確認
    const cards = await page.$$('.home-card');
    if (cards.length < 4) {
      throw new Error(`メニューカード数が少ない: ${cards.length}`);
    }

    results.passed.push('ステップ7: ホーム画面正常表示');
    console.log('✓ ホーム画面OK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ7: ホーム画面',
      error: error.message
    });
    throw error;
  }
}

/**
 * ステップ8: 週次アンケート
 */
async function testWeeklyInterviewScene(page) {
  console.log('[ステップ8] 週次アンケート確認（8問）');
  try {
    // 「今週の振り返り」をクリック
    const weeklyBtn = await page.evaluateHandle(() => {
      const cards = document.querySelectorAll('.home-card');
      return cards[1]; // 2番目のカード
    });

    await page.evaluate(el => el.click(), weeklyBtn);
    await page.waitForSelector('#scene-weekly-interview.active', { timeout: 5000 });

    console.log('✓ 週次アンケートシーンへ遷移');

    // 8問のアンケートを回答
    const questionCount = 8;
    for (let i = 0; i < questionCount; i++) {
      const progressText = await page.$eval('#weekly-progress-text', el => el.textContent);
      const expectedProgress = `${i + 1} / ${questionCount}`;

      console.log(`  週次問題 ${i + 1}/${questionCount}...`);

      // 選択肢をクリック
      const choices = await page.$$('.btn-choice');
      if (choices.length > 0) {
        const randomIndex = Math.floor(Math.random() * choices.length);
        await page.click(`.btn-choice:nth-child(${randomIndex + 1})`);
      } else {
        // テキスト入力の場合
        const input = await page.$('.input-field');
        if (input) {
          await page.type('.input-field', `週次回答${i + 1}`);
          await page.click('.btn-primary');
        }
      }

      await page.waitForTimeout(300);
    }

    // ローディング画面へ遷移
    await page.waitForSelector('#scene-loading.active', { timeout: 5000 });

    results.passed.push('ステップ8: 週次アンケート8問完全表示');
    console.log('✓ 週次アンケートOK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ8: 週次アンケート',
      error: error.message
    });
    console.warn(`⚠️  ステップ8スキップ: ${error.message}\n`);
  }
}

/**
 * ステップ9: チャットシーン（ルナと話す）
 */
async function testChatScene(page) {
  console.log('[ステップ9] ルナとの会話シーン確認');
  try {
    // ホーム画面に戻ってから「ルナと話す」をクリック
    await page.goto(gameUrl, { waitUntil: 'networkidle0' });

    // home シーンへナビゲート
    await page.evaluate(() => {
      if (typeof gameState !== 'undefined') {
        gameState.goToScene('home');
      }
    });

    await page.waitForSelector('#scene-home.active', { timeout: 5000 });

    // 「ルナと話す」カードをクリック
    const chatBtn = await page.evaluateHandle(() => {
      const cards = document.querySelectorAll('.home-card');
      return cards[2]; // 3番目のカード
    });

    await page.evaluate(el => el.click(), chatBtn);

    // ローディング待機
    await page.waitForSelector('#scene-loading.active', { timeout: 5000 });
    console.log('✓ Difyリクエスト送信中...');

    // チャットシーンへ遷移
    await page.waitForSelector('#scene-chat.active', { timeout: 15000 });

    // ルナの返答確認
    const lunaResponse = await page.$('#luna-response-container');
    if (!lunaResponse) {
      throw new Error('ルナの返答コンテナが見つからない');
    }

    const responseText = await page.evaluate(el => el.textContent, lunaResponse);
    if (!responseText || responseText.trim().length === 0) {
      throw new Error('ルナの返答が空');
    }

    results.passed.push('ステップ9: ルナとの会話正常表示');
    console.log('✓ ルナとの会話OK\n');
  } catch (error) {
    results.failed.push({
      test: 'ステップ9: ルナとの会話',
      error: error.message
    });
    console.warn(`⚠️  ステップ9スキップ: ${error.message}\n`);
  }
}

// テスト実行
runTests().catch(console.error);
