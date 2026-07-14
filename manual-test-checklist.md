# ヴィタリア (Vitalia) - End-to-End テストチェックリスト

## テスト環境
- ファイルパス: `C:\Users\fukuf\OneDrive\デスクトップ\WebPages\新小児がん\game.html`
- HTTP サーバー: `http://localhost:9999`
- テスト日時: 2026-06-30
- テスター: Claude Code

## テスト前提条件
- [ ] HTTP サーバーが起動している（`python -m http.server 9999`）
- [ ] ブラウザコンソール（F12）を開いておく
- [ ] JavaScript デバッガー有効
- [ ] LocalStorage クリア推奨（初回テスト時）

---

## ステップ1: タイトル画面 ✓

### 期待される動作
- ゲーム画面が読み込まれる
- タイトル「ヴィタリア」が表示
- サブタイトル「小児がん経験者のため...」が表示
- 2つのボタン表示：「はじめる」「続ける」

### 検証項目
- [ ] コンソールエラー：なし
- [ ] ページが完全に読み込まれた
- [ ] DOM要素 `#scene-title` が存在し、`active` クラスが付与
- [ ] ボタンのクリックイベント登録確認

### テスト手順
1. `game.html` をブラウザで開く
2. コンソール確認：`console.log` 出力確認
3. F12 → Console で以下実行:
   ```javascript
   // シーン確認
   console.log(gameState.currentScene);  // 'title'
   console.log(document.getElementById('scene-title').classList);  // 'active'を含む
   ```

---

## ステップ2: 利用規約画面 ✓

### 期待される動作
- 「はじめる」クリック → terms シーンへ遷移
- 規約・プライバシーポリシー表示
- チェックボックス unchecked → 「次へ」ボタン disabled
- チェックボックス checked → 「次へ」ボタン enabled

### 検証項目
- [ ] シーン遷移成功（`currentScene === 'terms'`）
- [ ] チェックボックスが unchecked
- [ ] 「次へ」ボタンが disabled（opacity: 0.5）
- [ ] チェック後、ボタンが enabled に変わる

### テスト手順
1. 「はじめる」ボタンをクリック
2. コンソール確認: `console.log(gameState.currentScene);`  // 'terms'
3. チェックボックス状態確認:
   ```javascript
   const checkbox = document.getElementById('agree-terms');
   console.log(checkbox.checked);  // false
   const btn = document.getElementById('btn-proceed');
   console.log(btn.disabled);  // true
   ```
4. チェックボックスをクリック
5. ボタン状態再確認:
   ```javascript
   console.log(btn.disabled);  // false に変わる
   ```

---

## ステップ3: プロローグ（ルナ登場） ✓

### 期待される動作
- 「次へ」クリック → prologue シーンへ遷移
- ルナのアイコン（😊）表示
- ルナのセリフ：「こんにちは。私はルナ...」
- 「インタビューを開始」ボタン表示

### 検証項目
- [ ] ルナヘッド（.luna-head）が表示されている
- [ ] ルナのセリフが正しく表示
- [ ] ボタンが機能している

### テスト手順
1. 「次へ」をクリック
2. ルナのセリフ確認:
   ```javascript
   const dialog = document.querySelector('.luna-dialog p');
   console.log(dialog.textContent);  // "こんにちは。"を含む
   ```
3. 「インタビューを開始」をクリック

---

## ステップ4: インタビュー（8問） ✓

### 期待される動作
- interview シーンへ遷移
- プログレスバーが「1 / 8」から「8 / 8」へ進む
- 質問が順序通り表示される
- 選択肢またはテキスト入力が正しく機能

### 質問リスト（条件分岐あり：実際は7〜8問）
1. 年齢（text）
2. 性別（choice）
3. 治療終了年（text）
4. 現在の状況（choice）
5. 困っていることはあるか（choice）
6. 困り事の内容（text、条件分岐）
7. 変えたい行動（choice）
8. ゴール（text）

### 検証項目
- [ ] プログレスバー更新が正しい（1/N → 2/N → ...）
- [ ] 各質問が表示される
- [ ] 選択肢クリック後、次の質問が表示
- [ ] テキスト入力後、「次へ」クリックで次の質問

### テスト手順
1. インタビュー開始
2. 各ステップでプログレス確認:
   ```javascript
   console.log(document.getElementById('progress-text').textContent);  // "N / 8"
   ```
3. 質問テキスト確認:
   ```javascript
   const questionText = document.querySelector('.luna-dialog p').textContent;
   console.log(questionText);
   ```
4. ランダムに選択肢をクリック（複数回）
5. テキスト入力箇所でテスト入力実施
6. すべての質問完了まで続行

---

## ステップ5: ローディング画面 ✓

### 期待される動作
- インタビュー完了後、loading シーンへ遷移
- プロフィール解析中...（タイトル表示）
- ローディングスピナー表示
- 3つのチェックアイテム（✓）が順序通り完了
  1. ✓ 困り事を解析
  2. ✓ 健康行動を解析
  3. ✓ コーチングプランを作成
- 3～5秒後、自動的に game-start シーンへ遷移

### 検証項目
- [ ] `.loading-spinner` が表示されている
- [ ] チェックアイテムが 3 個存在
- [ ] チェックアイテムが順番に `done` クラスを取得
- [ ] プログレスバーが 0% → 100% へ進む

### 検証項目（Firebase）
- [ ] `localStorage` に `vitalia_user_id` が存在
- [ ] `localStorage` に `_pending_profile` が存在（保存中） → 消滅（保存完了後）
- [ ] コンソール：「Profile saved successfully to Firestore」ログ

### テスト手順
1. インタビュー完了を待つ
2. ローディング画面が表示される
3. コンソール確認:
   ```javascript
   console.log(localStorage.getItem('vitalia_user_id'));  // user_xxxxx
   console.log(localStorage.getItem('_pending_profile'));  // 保存中は値あり
   ```
4. 3～5秒待機
5. コンソール確認:
   ```javascript
   console.log(localStorage.getItem('_pending_profile'));  // null に
   ```
6. game-start シーンへ自動遷移を確認

---

## ステップ6: ゲーム開始メッセージ ✓

### 期待される動作
- game-start シーンへ遷移
- ルナのパーソナライズされたメッセージ表示
- メッセージ内容：プロフィール情報に基づいた個人向けテキスト
  - 例：「困り事について少し不安があるんですね。」
  - 例：「運動を変えたいんですね。素敵な目標です✨」
- 「ゲーム開始」ボタン表示

### 検証項目
- [ ] `#game-start-message` が表示
- [ ] メッセージが個人化されている（単なるテンプレートでない）
- [ ] ボタンが機能している

### テスト手順
1. game-start シーン表示待機
2. メッセージ確認:
   ```javascript
   const msg = document.getElementById('game-start-message').textContent;
   console.log(msg);  // 個人化されたテキスト
   ```
3. 「ゲーム開始」クリック

---

## ステップ7: ホーム画面 ✓

### 期待される動作
- home シーンへ遷移
- ルナのアイコン表示（😊）
- グリーティング表示：時間帯に応じて
  - 朝（0-11時）：「おはよう！」
  - 昼（12-17時）：「こんにちは！」
  - 夜（18-23時）：「こんばんは！」
- 6 つのメニューカード表示（2x3 グリッド）：
  1. 📊 今日の目標
  2. 📈 今週の振り返り
  3. 💬 ルナと話す
  4. 💪 健康行動
  5. 📋 プロフィール（またはアイコン異なる）

### 検証項目
- [ ] 時間帯に応じたグリーティング表示
- [ ] メニューカード数が 4～6 個
- [ ] 各カードにアイコン + タイトル表示
- [ ] ホバー時、カードが上下移動（CSS animation）

### テスト手順
1. ホーム画面が表示される
2. グリーティング確認:
   ```javascript
   const greeting = document.getElementById('home-greeting').textContent;
   console.log(greeting);  // "おはよう！" / "こんにちは！" / "こんばんは！"
   ```
3. カード確認:
   ```javascript
   const cards = document.querySelectorAll('.home-card');
   console.log(cards.length);  // 4+
   cards.forEach((c, idx) => {
     const icon = c.querySelector('.home-card-icon').textContent;
     const title = c.querySelector('.home-card-title').textContent;
     console.log(`${idx}: ${icon} ${title}`);
   });
   ```
4. カードをホバーして CSS animation 確認
5. 次のステップへ進む前に、ここで一度停止

---

## ステップ8: 週次アンケート ✓

### 期待される動作
- 「今週の振り返り」カードをクリック
- weekly-interview シーンへ遷移
- プログレスバー「1 / 8」から開始
- 8 問の週次アンケート表示

### 週次アンケート内容
1. 体調（choice）
2. 運動頻度（choice）
3. 食事意識（choice）
4. 睡眠（choice）
5. 困ったこと（text、optional）
6. 目標達成度（choice）
7. 来週の意識事項（text）
8. ルナへのメッセージ（text、optional）

### 検証項目
- [ ] プログレスバー「1 / 8」から開始
- [ ] 8 問すべてが表示される
- [ ] 選択肢とテキスト入力が正しく機能
- [ ] プログレスが 8/8 で完了メッセージ表示

### テスト手順
1. 「今週の振り返り」をクリック
2. プログレス確認: `1 / 8` から開始
3. 各質問に回答（選択またはテキスト入力）
4. 8 問完了で「完了」ボタン表示を待機
5. 「完了」をクリック → loading シーン

---

## ステップ9: 週次プロフィール保存 ✓

### 期待される動作
- loading シーンが表示される
- 2～3 秒待機
- コンソール：「Weekly checkin saved successfully」ログ
- `localStorage._pending_weekly` が削除される
- 自動的に home シーンへ遷移

### 検証項目（Firebase）
- [ ] Firestore に `users/{userId}/weeklyCheckins/{weekId}` ドキュメント作成
- [ ] `weekId` が YYYY-MM-DD 形式の月曜日
- [ ] `localStorage._pending_weekly` が削除
- [ ] コンソール：成功ログ表示

### テスト手順
1. 週次アンケート完了 → loading シーン
2. コンソール確認:
   ```javascript
   console.log(localStorage.getItem('_pending_weekly'));  // 保存中は値あり
   ```
3. 3～5 秒待機
4. コンソール確認:
   ```javascript
   console.log(localStorage.getItem('_pending_weekly'));  // null に
   ```
5. ホーム画面へ自動遷移を確認

---

## ステップ10: ルナとの会話 ✓

### 期待される動作
- ホーム画面の「ルナと話す」カードをクリック
- loading シーンへ遷移（Dify API リクエスト送信中）
- 3～10 秒待機
- chat シーンへ遷移
- ルナの返答テキスト表示
- 「了解」「もっと話す」ボタン表示

### 検証項目（Dify）
- [ ] コンソール：Dify API リクエストログ
- [ ] リクエスト内容：
  - 正しい Authorization ヘッダ
  - inputs に luna_context を含む
  - query に「こんにちは...」を含む
- [ ] ルナの返答が表示される（空でない）
- [ ] 返答が日本語・適切な内容

### 検証項目（lunaContextJson生成）
- [ ] `localStorage.lunaContext` に JSON が保存
- [ ] JSON 構造：
  ```json
  {
    "nickname": "...",
    "currentCondition": "...",
    "mainConcerns": "...",
    "targetBehavior": "...",
    "goal": "...",
    "firstStep": "...",
    "latestWeeklyStatus": {...},
    "coachingNotes": "...",
    "safetyNotes": "..."
  }
  ```

### テスト手順
1. ホーム画面で「ルナと話す」をクリック
2. loading シーンが表示される
3. コンソール確認:
   ```javascript
   // Dify API リクエストログを確認
   console.log('[DIFY REQUEST]');  // コンソールで検索
   ```
4. 3～10 秒待機
5. chat シーンが表示される
6. ルナの返答確認:
   ```javascript
   const response = document.getElementById('luna-response-container');
   console.log(response.textContent);  // テキスト表示確認
   ```
7. 「了解」をクリック → ホーム画面へ戻る

---

## ステップ11: プロフィール表示 

### 期待される動作
- ホーム画面の「プロフィール」カードをクリック
- profile シーンへ遷移
- 保存されたプロフィール情報表示：
  - 年齢
  - 性別
  - 治療終了年
  - 現在の状況
  - 変えたい行動（存在する場合）
  - ゲームレベル・経験値（存在する場合）

### 検証項目
- [ ] すべてのプロフィール項目が表示
- [ ] 内容が正しい（インタビュー時の回答と一致）

### テスト手順
1. 「プロフィール」をクリック
2. 情報表示確認:
   ```javascript
   const profile = document.getElementById('profile-display').textContent;
   console.log(profile);  // すべての情報表示
   ```
3. 「戻る」でホーム画面へ

---

## 最終確認チェックリスト

### コンソールエラー
- [ ] 全ステップで JavaScript エラーなし
- [ ] Network タブで 404 なし
- [ ] CORS エラーなし

### localStorage 状態
- [ ] `vitalia_user_id` が永続化
- [ ] `userProfile` が保存
- [ ] Firebase 関連キー正常

### UI/UX
- [ ] すべてのテキストが日本語（正しい）
- [ ] ボタンがすべてクリック可能
- [ ] レスポンシブ対応（375px / 768px / 1280px）

### パフォーマンス
- [ ] シーン遷移が滑らか（<200ms）
- [ ] アニメーション正常（スピナー、プログレスバー）
- [ ] ローディング時間妥当（3～10秒）

---

## 報告フォーマット

### 成功時
✓ **全ステップ正常完了**
- ステップ 1-10: 全て正常
- コンソールエラー: 0 件
- 実装品質: 本番リリース可能

### 問題検出時
✗ **エラー検出**
- ステップ N: [エラー内容]
- エラーメッセージ: [スタックトレース]
- 再現手順: [手順]
- 優先度: 🔴 高 / 🟠 中 / 🟡 低

---

## 追加テスト（時間があれば）

1. **デバイス互換性**
   - モバイル (375px)
   - タブレット (768px)
   - デスクトップ (1280px+)

2. **エッジケース**
   - ブラウザバック（←）ボタン動作
   - リロード（F5）時の状態復帰
   - localStorage 満杯時の動作

3. **セキュリティ**
   - XSS 検査（入力値の適切なエスケープ）
   - CSRF トークン確認（API呼び出し）
   - 個人情報の暗号化（localStorage）

---

**テスト完了報告メール送信先**: fukuisho0603@gmail.com
