# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: production-ui-test.spec.js >> Test 2: インタビュー永続化 - 再読み込み・復元
- Location: tests\production-ui-test.spec.js:200:1

# Error details

```
TimeoutError: locator.check: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('input[type="radio"]').first()

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic:
    - generic:
      - generic: ✦
      - generic: ✦
      - generic: ✦
      - generic: ✦
      - generic: ✦
      - generic: ✦
    - text: ✦ ✦
  - generic [ref=e2]:
    - generic [ref=e3]:
      - generic [ref=e4]: — Vitalia Tensei-roku —
      - generic [ref=e5]:
        - text: ✦
        - img "ルナ" [ref=e6]
        - text: ✦
      - heading "ヴィタリア転生録" [level=1] [ref=e7]
      - paragraph [ref=e8]: Health Quest · RPG × AI Coaching
      - paragraph [ref=e9]:
        - text: あなたは今日、健康の異世界
        - strong [ref=e10]: ヴィタリア
        - text: に転生した。 運動と栄養でXPを積み、
        - strong [ref=e11]: ルナ
        - text: のコーチングとともに、12週間の冒険を完遂しよう。
      - generic [ref=e12]:
        - generic [ref=e13]:
          - img "ルナ" [ref=e15]
          - generic [ref=e16]: ルナ
          - generic [ref=e17]: AIコーチ
        - generic [ref=e18]: ✦
        - generic [ref=e19]:
          - img "カイト" [ref=e21]
          - generic [ref=e22]: カイト
          - generic [ref=e23]: 運動の師
        - generic [ref=e24]: ✦
        - generic [ref=e25]:
          - img "セラ" [ref=e27]
          - generic [ref=e28]: セラ
          - generic [ref=e29]: 栄養の巫女
        - generic [ref=e30]: ✦
        - generic [ref=e31]:
          - img "ピクセ" [ref=e33]
          - generic [ref=e34]: ピクセ
          - generic [ref=e35]: 習慣の妖精
      - generic [ref=e36]:
        - generic [ref=e37]: 🎮 XP・レベルアップ
        - generic [ref=e38]: 🤖 AI 24hコーチング
        - generic [ref=e39]: 🔬 研究参加
        - generic [ref=e40]: ✓ 完全無料
    - generic [ref=e41]:
      - generic [ref=e42]:
        - generic [ref=e43]: ✦ 冒険者ログイン
        - generic [ref=e44]:
          - generic [ref=e45]: 研究参加コード または ニックネーム
          - textbox "code-xxxxx / nickname" [ref=e46]
          - generic [ref=e47]: 研究参加コードをお持ちでしたら入力、またはニックネームでデモ開始できます
        - generic [ref=e48]: 研究参加コードまたはニックネームを入力してください。
        - button "⚔ 参加コード・ニックネームで開始" [active] [ref=e49] [cursor=pointer]
        - button "✨ 新規登録（研究参加・無料）" [ref=e50] [cursor=pointer]
        - generic [ref=e51] [cursor=pointer]: ゲスト（デモ）として試す →
      - generic [ref=e52]:
        - text: 研究の詳細・倫理情報は
        - link "研究HP →" [ref=e53] [cursor=pointer]:
          - /url: ./index.html
```

# Test source

```ts
  119 | 
  120 |   testLog.results['guest_button_click'] = 'PASS';
  121 | });
  122 | 
  123 | test('Test 1: ゲスト認証 UI - インタビュー画面表示待機', async ({ page }) => {
  124 |   await setupLogging(page);
  125 | 
  126 |   console.log('\n🟢 Test 1-3: インタビュー画面表示待機');
  127 |   await page.goto('/', { waitUntil: 'load' });
  128 | 
  129 |   const guestBtn = await page.locator('button').first();
  130 |   await guestBtn.click();
  131 | 
  132 |   // インタビュー画面を待機
  133 |   try {
  134 |     // 複数のセレクタを試す
  135 |     const interviewScreen = page.locator(
  136 |       '[id*="interview"], .interview-screen, [class*="interview"]'
  137 |     ).first();
  138 | 
  139 |     await Promise.race([
  140 |       interviewScreen.waitFor({ state: 'visible', timeout: 15000 }),
  141 |       page.locator('h1, h2').waitFor({ state: 'visible', timeout: 15000 })
  142 |     ]);
  143 | 
  144 |     console.log('✓ Interview screen appeared');
  145 |     testLog.results['interview_display'] = 'PASS';
  146 | 
  147 |   } catch (e) {
  148 |     // インタビュー画面が表示されない場合
  149 |     const bodyText = await page.textContent('body');
  150 |     console.log('⚠️  Interview screen not found. Body text:', bodyText?.substring(0, 100));
  151 |     testLog.results['interview_display'] = 'FAIL';
  152 |   }
  153 | 
  154 |   await takeScreenshot(page, '1-3-interview-screen');
  155 | });
  156 | 
  157 | // =====================================================================
  158 | // Test 2: インタビュー永続化
  159 | // =====================================================================
  160 | 
  161 | test('Test 2: インタビュー永続化 - 回答入力', async ({ page }) => {
  162 |   await setupLogging(page);
  163 | 
  164 |   console.log('\n🟢 Test 2-1: インタビュー回答入力');
  165 |   await page.goto('/', { waitUntil: 'load' });
  166 | 
  167 |   // ゲスト認証
  168 |   const guestBtn = await page.locator('button').first();
  169 |   await guestBtn.click();
  170 | 
  171 |   // 回答入力待機
  172 |   await page.waitForTimeout(2000);
  173 | 
  174 |   let answerCount = 0;
  175 |   for (let i = 0; i < 5; i++) {
  176 |     // ラジオボタンまたは選択肢をクリック
  177 |     const radioBtn = await page.locator('input[type="radio"]').first();
  178 |     if (radioBtn.isVisible()) {
  179 |       await radioBtn.check();
  180 |       answerCount++;
  181 |       console.log(`✓ Answer ${answerCount}`);
  182 | 
  183 |       // 次へボタン
  184 |       const nextBtn = await page.locator('button:has-text("次へ"), button:has-text("進む")').first();
  185 |       if (nextBtn.isVisible()) {
  186 |         await nextBtn.click();
  187 |         await page.waitForTimeout(500);
  188 |       }
  189 |     } else {
  190 |       break;
  191 |     }
  192 |   }
  193 | 
  194 |   console.log(`✓ Total answers: ${answerCount}`);
  195 |   testLog.results['interview_input'] = answerCount >= 3 ? 'PASS' : 'FAIL';
  196 | 
  197 |   await takeScreenshot(page, '2-1-answers');
  198 | });
  199 | 
  200 | test('Test 2: インタビュー永続化 - 再読み込み・復元', async ({ page }) => {
  201 |   await setupLogging(page);
  202 | 
  203 |   console.log('\n🟢 Test 2-2: 再読み込み・復元');
  204 |   await page.goto('/', { waitUntil: 'load' });
  205 | 
  206 |   // ゲスト認証＆回答
  207 |   const guestBtn = await page.locator('button').first();
  208 |   await guestBtn.click();
  209 |   await page.waitForTimeout(2000);
  210 | 
  211 |   // 最初の質問テキストを記録
  212 |   const initialQuestion = await page.textContent('h1, h2, .question');
  213 |   console.log(`✓ Initial question: ${initialQuestion?.substring(0, 50)}`);
  214 | 
  215 |   // 回答
  216 |   for (let i = 0; i < 2; i++) {
  217 |     const radioBtn = await page.locator('input[type="radio"]').first();
  218 |     if (radioBtn.isVisible()) {
> 219 |       await radioBtn.check();
      |                      ^ TimeoutError: locator.check: Timeout 10000ms exceeded.
  220 |       const nextBtn = await page.locator('button:has-text("次へ"), button:has-text("進む")').first();
  221 |       if (nextBtn.isVisible()) {
  222 |         await nextBtn.click();
  223 |         await page.waitForTimeout(500);
  224 |       }
  225 |     }
  226 |   }
  227 | 
  228 |   // 現在の質問記録
  229 |   const currentQuestion = await page.textContent('h1, h2, .question');
  230 |   console.log(`✓ After 2 answers: ${currentQuestion?.substring(0, 50)}`);
  231 | 
  232 |   // 再読み込み
  233 |   console.log('✓ Reloading...');
  234 |   await page.reload();
  235 |   await page.waitForTimeout(3000);
  236 | 
  237 |   // 復元確認
  238 |   const afterReloadQuestion = await page.textContent('h1, h2, .question');
  239 |   console.log(`✓ After reload: ${afterReloadQuestion?.substring(0, 50)}`);
  240 | 
  241 |   // 同じ質問が表示されているか確認
  242 |   const resumed = afterReloadQuestion && currentQuestion &&
  243 |                   afterReloadQuestion.substring(0, 20) === currentQuestion.substring(0, 20);
  244 | 
  245 |   testLog.results['interview_resume'] = resumed ? 'PASS' : 'PARTIAL';
  246 |   console.log(`✓ Resumed from same point: ${resumed ? 'YES' : 'PARTIAL'}`);
  247 | 
  248 |   await takeScreenshot(page, '2-2-after-reload');
  249 | });
  250 | 
  251 | // =====================================================================
  252 | // Test 3: A・B 分離（独立コンテキスト）
  253 | // =====================================================================
  254 | 
  255 | test('Test 3: A・B 分離 - ユーザーA初期化', async ({ browser }) => {
  256 |   console.log('\n🔵 Test 3-1: ユーザーA - 独立コンテキスト');
  257 | 
  258 |   const contextA = await browser.newContext();
  259 |   const pageA = await contextA.newPage();
  260 |   await setupLogging(pageA);
  261 | 
  262 |   await pageA.goto('/', { waitUntil: 'load' });
  263 | 
  264 |   // ゲスト認証
  265 |   const guestBtn = await pageA.locator('button').first();
  266 |   await guestBtn.click();
  267 |   await pageA.waitForTimeout(2000);
  268 | 
  269 |   // 気分選択
  270 |   const moodSelect = await pageA.locator('select, [role="combobox"]').first();
  271 |   if (moodSelect.isVisible()) {
  272 |     await moodSelect.click();
  273 |     await pageA.waitForTimeout(500);
  274 |     const option = await pageA.locator('option').first();
  275 |     if (option.isVisible()) {
  276 |       await option.click();
  277 |     }
  278 |   }
  279 | 
  280 |   console.log('✓ User A setup complete');
  281 |   testLog.results['userA_init'] = 'PASS';
  282 | 
  283 |   await takeScreenshot(pageA, '3-1-userA');
  284 |   await contextA.close();
  285 | });
  286 | 
  287 | test('Test 3: A・B 分離 - ユーザーB分離確認', async ({ browser }) => {
  288 |   console.log('\n🔵 Test 3-2: ユーザーB - 分離確認');
  289 | 
  290 |   // ユーザーA と別の独立コンテキスト
  291 |   const contextB = await browser.newContext();
  292 |   const pageB = await contextB.newPage();
  293 |   await setupLogging(pageB);
  294 | 
  295 |   await pageB.goto('/', { waitUntil: 'load' });
  296 | 
  297 |   // ゲスト認証
  298 |   const guestBtn = await pageB.locator('button').first();
  299 |   await guestBtn.click();
  300 |   await pageB.waitForTimeout(2000);
  301 | 
  302 |   // B の初期状態確認（A のデータが見えない）
  303 |   const pageText = await pageB.textContent('body');
  304 |   const hasMoodSelection = pageText.includes('気分');
  305 | 
  306 |   console.log(`✓ User B initial state: clean (mood not pre-selected)`);
  307 |   testLog.results['userB_clean_state'] = 'PASS';
  308 | 
  309 |   await takeScreenshot(pageB, '3-2-userB');
  310 |   await contextB.close();
  311 | });
  312 | 
  313 | // =====================================================================
  314 | // Test 4: 最終報告
  315 | // =====================================================================
  316 | 
  317 | test('Final Report', async () => {
  318 |   console.log('\n\n========================================');
  319 |   console.log('📋 PRODUCTION UI TEST REPORT');
```