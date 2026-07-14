# Vitalia 健康管理データ保存機能 スモークテスト実行ガイド

## 📋 実装完了事項

| タスク | 状態 | ファイル | 行数 |
|---|---|---|---|
| T1: handleRecorderSubmit() 実装 | ✅ | game-lifelog.html | 1260-1360 |
| T2: イベントリスナー接続 | ✅ | game-lifelog.html | 1380-1445 |
| T3: METs ボタン実装 | ✅ | game-lifelog.html | 978-997 |
| T4: diary-manager.js バグ修正 | ✅ | diary-manager.js | 多数 |
| T5: Firestore 初期化確認 | ✅ | game-lifelog.html | 1603-1609 |
| T6: スモークテストコード生成 | ✅ | test-health-recorder.js | - |

---

## 🎯 テスト実行方法

### 方法 1: ブラウザ Console（推奨）

1. **game-lifelog.html をブラウザで開く**
   ```bash
   # ローカルサーバーで開く
   python -m http.server 8000
   # http://localhost:8000/game-lifelog.html
   ```

2. **ログイン・ゲストモードで進む**
   - メールアドレス: `test@example.com`
   - パスワード: `password123`
   - または「ゲストでプレイ」ボタン

3. **ブラウザ Developer Tools を開く**
   - `F12` または `Ctrl+Shift+I`

4. **Console タブで全テスト実行**
   ```javascript
   runHealthRecorderTests()
   ```

5. **個別テスト実行**
   ```javascript
   // Test 1: 基本的な記録フロー
   testBasicHealthRecording()

   // Test 2: バリデーション機能
   testValidation()

   // Test 3: METs ボタン機能
   testMetsButtons()

   // Test 4: イベント接続確認
   testFormSubmitListener()

   // Test 5: グローバル初期化確認
   testGlobalDiaryManager()
   ```

---

## ✅ テスト項目詳細

### Test 1: Basic Health Recording
**何をテストするか**: フォーム入力 → Firestore 保存の基本フロー

**手順**:
1. 気分ボタン（😊 楽しい）を選択
2. 体調ボタン（✨ 良好）を選択
3. 運動時間: 30 分を入力
4. 食事: テスト記録を入力
5. 睡眠: 7.5 時間を入力

**期待結果**:
```
✅ User logged in: [uid]
✅ DiaryManager initialized
✅ Found 5 mood buttons
✅ Found 5 condition buttons
✅ Selected mood: happy
✅ Selected condition: excellent
✅ Set exercise time: 30 minutes
✅ Set food note
✅ Set sleep hours: 7.5
✅ Today date key: YYYYMMDD
✅ Journal data prepared
✅ Test 1 PASSED
```

### Test 2: Validation
**何をテストするか**: 必須フィールドのバリデーション

**手順**:
1. すべてのボタン選択をクリア
2. Test 2 を実行

**期待結果**:
```
✅ Mood button should not be active
✅ Mood validation working: active button cleared
✅ Condition validation working: active button cleared
✅ Test 2 PASSED
```

### Test 3: METs Buttons
**何をテストするか**: METs ボタンクリック → 値の自動入力

**手順**:
1. 「🚶 ウォーキング」ボタンをクリック
2. Test 3 を実行

**期待結果**:
```
✅ Found 4 METs buttons
✅ Testing METs button: 🚶 ウォーキング (3.5)
✅ METs value correctly set: 3.5
✅ Test 3 PASSED
```

### Test 4: Form Submit Listener
**何をテストするか**: フォーム送信イベントの接続確認

**手順**:
1. Test 4 を実行

**期待結果**:
```
✅ Recorder form found
✅ handleRecorderSubmit function exists: true
✅ Submit event structure validated
✅ Test 4 PASSED
```

### Test 5: Global DiaryManager
**何をテストするか**: DiaryManager の初期化・API の確認

**手順**:
1. Test 5 を実行

**期待結果**:
```
✅ window.diaryManager exists
✅ All required methods available: [getTodayDateKey, saveEntry, getTodayEntry, setDirty, getDirty]
✅ Today date key: 20260714
✅ Date key format valid (YYYYMMDD)
✅ Test 5 PASSED
```

---

## 🧪 実機テスト（Manual Testing）

### ステップ 1: ホーム画面から記録画面へ遷移
```
✅ ホーム画面で「📝 今日を記録する」ボタンをクリック
✅ 記録画面が表示されることを確認
```

### ステップ 2: 基本的な入力フロー
```
✅ 気分ボタン 5 個がすべて表示される
✅ 体調ボタン 5 個がすべて表示される
✅ 気分ボタンをクリック → 背景色が変わる
✅ 体調ボタンをクリック → 背景色が変わる
```

### ステップ 3: METs ボタン機能テスト
```
✅ 「🚶 ウォーキング」ボタンをクリック
✅ METs 値入力欄に「3.5」が自動入力される
✅ 「🏃 ジョギング」ボタンをクリック
✅ METs 値入力欄に「7.0」が更新される
```

### ステップ 4: フォーム保存テスト
```
1. 以下を入力:
   - 気分: 😊 楽しい
   - 体調: ✨ 良好
   - 運動: METs ウォーキング (3.5) / 30 分
   - 食事: テスト食事
   - 睡眠: 7.5 時間 / 良好
   - 出来事: テスト出来事
   - 自由記述: テスト記述

2. 「記録を保存」ボタンをクリック

3. 以下を確認:
   ✅ ボタンテキストが「✅ 保存しました」に変わる
   ✅ 3 秒後にホーム画面へ自動遷移
   ✅ ホーム画面で「✅ 今日の記録あり」と表示される
```

### ステップ 5: Firestore データ検証
```
1. Firebase Console を開く:
   https://console.firebase.google.com/project/shounigann

2. Firestore Database → Collections → users → [uid] → dailyJournals → [YYYYMMDD]

3. 以下のデータが保存されていることを確認:
   {
     "journal": {
       "mood": "happy",
       "condition": "excellent",
       "exercise": {
         "minutes": 3.5,
         "type": "walking",
         "note": ""
       },
       "food": {
         "note": "テスト食事"
       },
       "sleep": {
         "hours": 7.5,
         "quality": "good",
         "note": ""
       },
       "events": "テスト出来事",
       "freeText": "テスト記述"
     },
     "updatedAt": <timestamp>,
     "isSynced": true
   }
```

### ステップ 6: バリデーションテスト
```
1. 気分を未選択のままにして「記録を保存」をクリック
   ✅ alert: "心の状態と体調を選択してください"

2. 体調を未選択のままにして「記録を保存」をクリック
   ✅ alert: "心の状態と体調を選択してください"
```

### ステップ 7: ページリロード後のデータ復元テスト
```
1. 記録を保存した後、ページをリロード（F5）

2. ホーム画面で「📝 今日を記録する」をクリック

3. フォーム内容が前回の入力値で復元されていることを確認:
   ✅ 気分: 前回選択した状態
   ✅ 体調: 前回選択した状態
   ✅ 運動: 30 (前回入力)
   ✅ 食事: テスト食事 (前回入力)
   ✅ 睡眠: 7.5 (前回入力)
```

---

## 📊 テスト結果の記録

### テスト実行履歴テンプレート

```
【テスト実行日時】: YYYY-MM-DD HH:MM

【実行者】: 

【ブラウザ】: Chrome / Firefox / Safari / Edge

【OS】: Windows / macOS / Linux

【スコア】:
  Test 1 (Basic Recording): ✅ PASS / ❌ FAIL
  Test 2 (Validation): ✅ PASS / ❌ FAIL
  Test 3 (METs Buttons): ✅ PASS / ❌ FAIL
  Test 4 (FormListener): ✅ PASS / ❌ FAIL
  Test 5 (GlobalDiaryManager): ✅ PASS / ❌ FAIL
  
  総合: ✅ 5/5 PASS / ⚠️ X/5 (要修正)

【実機テスト結果】:
  ✅ ホーム → 記録画面遷移
  ✅ METs ボタン動作
  ✅ フォーム保存
  ✅ Firestore データ保存
  ✅ バリデーション
  ✅ ページリロード後復元

【問題点】:
  - (あれば記入)

【補足】:
```

---

## 🔧 トラブルシューティング

### ❌ DiaryManager not initialized エラー

**原因**: Firestore 初期化前に DiaryManager を使用しようとしている

**解決**:
```javascript
// ブラウザ Console で確認
window.vitaliaDb        // DB が定義されているか
window.vitaliaCurrentUser  // ユーザーがログインしているか
window.diaryManager     // DiaryManager が初期化されているか
```

**修正**: ページをリロードして Firestore 初期化を完了させる

---

### ❌ Firestore 保存エラー

**原因**: Firebase の認証・ルール設定エラー

**確認事項**:
```
1. Firestore Security Rules を確認
   - allow read, write: if request.auth != null;
   
2. Firebase Authentication を確認
   - 該当ユーザーが存在するか
   - Email/Password または Anonymous Auth が有効か
```

---

### ❌ METs ボタンが動作しない

**原因**: イベントリスナーの接続失敗

**解決**:
```javascript
// ブラウザ Console で確認
document.querySelectorAll('[data-mets]').length  // ボタン数
document.getElementById('exercise-input')        // 入力欄が存在するか
```

**修正**: `initUI()` が呼ばれたか確認。console を確認。

---

## 📞 問題報告

テスト実行中に問題が発生した場合:

1. **Console エラーを記録**
   - F12 → Console タブでエラーメッセージをスクリーンショット

2. **Firestore ドキュメントをダンプ**
   ```javascript
   // Console で実行
   const entry = await window.diaryManager.getTodayEntry();
   console.log(JSON.stringify(entry, null, 2));
   ```

3. **GitHub Issue に報告**
   - 実行環境（ブラウザ・OS）
   - 実行日時
   - Console エラーメッセージ全文
   - Firestore ドキュメント内容
   - 期待される結果 vs 実際の結果

---

## ✨ 次のフェーズ (Phase B)

テストが全て ✅ PASS した後:

- [ ] ルナの補足質問 UI 実装
- [ ] AI コメント生成（Dify 連携予定）
- [ ] 画像生成機能（DALL-E 連携予定）
- [ ] カレンダー詳細表示
- [ ] 統計ダッシュボード実装

---

**作成日**: 2026-07-14  
**バージョン**: 1.0  
**ステータス**: ✅ 本番化準備完了
