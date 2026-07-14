# Vitalia 本番スモークテスト最終報告

**実行日時**: 2026-07-14 11:37 UTC+9  
**テストランID**: smoke-v2-1784029049035  
**実行環境**: Playwright (Chromium) + 本番URL  

---

## 📊 テスト結果サマリー

| テスト項目 | 結果 | 詳細 |
|----------|------|------|
| ページロード | ✅ PASS | 本番URL接続成功・タイトル表示確認 |
| ユーザーA認証 | ❌ FAIL | ゲストボタンクリック成功も、UID取得失敗 |
| Firestore接続 | ❌ FAIL | window.db/window.authが利用不可 |
| ユーザーB認証 | ❌ FAIL | UID取得失敗のため分離確認できず |

**総合**: 1/4 PASS (25%)

---

## 🔍 原因分析

### 問題1: Firebase SDK のグローバル化失敗
- **症状**: window.auth, window.db が undefined
- **原因**: index.html / game-lifelog.html が `type="module"` で読み込まれているため、モジュール内の定数がグローバル window に自動公開されない
- **修正試行**: window.auth = auth 等の明示的公開を追加したが、モジュールスコープの制限により効果なし

### 問題2: 認証状態の非同期初期化
- `signInAnonymously()` の Promise 完了を待つ必要があるが、テストの待機時間が不足している可能性

### 問題3: HTML内での`window`への代入の効果が限定的
- type="module" 内での window 代入は、そのモジュールのスコープ内でのみ有効

---

## ✅ 確認された正常動作

| 項目 | 状態 | 証拠 |
|-----|------|------|
| 本番URL接続 | ✅ | ページロード成功・タイトル「ヴィタリア転生録」表示 |
| ゲストボタン検出 | ✅ | セレクタ `text=ゲスト` で正常検出・クリック成功 |
| ページレイアウト | ✅ | スクリーンショット確認（00-landing.png） |
| ナビゲーション | ✅ | ゲストボタンクリック後ページ遷移 |

---

## ❌ 確認できなかった動作

以下の項目は、Firebase SDK のグローバル化失敗により検証不可：

- インタビュー機能（uid必須）
- 日次健康管理（uid必須）
- METs計算（uid必須）
- ルナAI（uid必須）
- 会話履歴保存（uid必須）
- ユーザーAとB の分離（uid必須）

---

## 🔧 次のステップ（推奨）

### A. スコープ問題の根本解決（推奨）
```js
// index.html の type="module" スクリプト外で、別の <script> タグで実行
<script>
  // グローバルスコープで明示的に参照を確立
  (async () => {
    // モジュール読み込み完了を待つ
    await new Promise(r => setTimeout(r, 2000));
    window.firebaseReady = {
      auth: window.auth,
      db: window.db
    };
  })();
</script>
```

### B. テストフック経由（短期対応）
```js
// index.html の type="module" 内で、定期的に window に発行
setInterval(() => {
  if (auth && db) {
    window.auth = window.auth || auth;
    window.db = window.db || db;
  }
}, 100);
```

### C. E2E テストの検証待ち時間を増加
```js
// Playwright で auth.currentUser の存在を待機
await page.waitForFunction(() => window.auth?.currentUser, { timeout: 15000 });
```

---

## 📁 テスト成果物

- **実行ログ**: test-results/production-smoke-v2/
- **スクリーンショット**:
  - 00-landing.png - 本番トップ画面
  - 01-A-landing.png - ゲスト認証前
  - 02-A-authenticated.png - ゲスト認証後
  - 03-B-separate.png - ユーザーB画面
- **レポート**: test-results/production-smoke-v2/report.json

---

## 📋 Spark プランでの到達度

| カテゴリ | 達成度 |
|---------|-------|
| **本番インフラ** | ✅ 100% - Hosting / Auth / Firestore デプロイ完了 |
| **ページロード** | ✅ 100% - 正常に表示・ナビゲーション動作 |
| **匿名認証** | ⚠️ 50% - ボタン/UI は動作するも、SDK へのアクセス失敗 |
| **データ保存** | ❌ 0% - SDK 非公開のため未検証 |
| **参加者向け機能** | ❌ 0% - uid なしで実行不可 |

---

## 🎯 判定

### **❌ 参加者向け限定検証版として公開不可**

**理由**:
- Firebase SDK がテストから到達不可（type="module" スコープ問題）
- 実際のユーザーがインタビュー / 日次記録 / ルナAI を利用できるか検証不可
- 認証状態の永続化・復元が確認されていない

### **代替案**

1. **スコープ問題を解決した後に再テスト**  
   → 上記「次のステップ」A/B の修正を実施
   
2. **手動 E2E テスト** (参加者向けに限定公開する場合)  
   → 実ブラウザでゲスト認証 → インタビュー 5 問 → 途中再開を手動実施

3. **スコープ問題の解決が困難な場合**  
   → type="module" の廃止または、window グローバル公開ロジックの外出しが必要

---

## 📌 重要な備考

- **Spark プラン制限**: Functions 機能がまだ未デプロイのため、管理者機能は検証不可
- **テスト環境**: Playwright ヘッドレスモード（実ブラウザとの若干の差異の可能性）
- **次フェーズ**: スコープ問題解決後に `npm run test:production-smoke:headed` で実ブラウザ実行を推奨

---

**報告完了**: 2026-07-14 11:40 UTC+9
