# Firebase 統合 - 詳細仕様

## 概要
初回アンケート完了 → profileJson 生成 → Firestore 保存 → ホーム遷移

## 処理フロー

```
completeInterview()
  ↓
profileJson 生成（メモリ）
  ↓
localStorage に _pending_profile として一時保存 ← 【重要】
  ↓
Firebase.saveProfile(profile)
  ↓
  ├─ 成功 → localStorage から削除 → home 遷移
  │
  └─ 失敗 → error 表示 + 再試行ボタン
           localStorage に _pending_profile 残存（復帰可能）
```

## データロス防止

Firebase 保存失敗時も：
1. localStorage に `_pending_profile` として保存済み
2. ユーザーが「再試行」をクリック → localStorage から復帰
3. 再度 Firebase.saveProfile() を実行

```javascript
// completeInterview() の疑似フロー
async completeInterview() {
  const profile = profileGenerator.generateProfile(this.interviewData);
  
  // ① ローカル保存（バックアップ）
  localStorage.setItem('_pending_profile', JSON.stringify(profile));
  
  try {
    // ② Firebase 保存
    await firebaseAPI.saveProfile(profile);
    
    // ③ 成功時のみ削除
    localStorage.removeItem('_pending_profile');
    this.goToScene('home');
    
  } catch (error) {
    // ④ 失敗時は localStorage に残す
    this.showErrorMessage('データ保存に失敗しました。再度試してください。', () => {
      this.completeInterview(); // 再試行
    });
  }
}
```

## 再試行時の処理

エラーメッセージに「再試行」ボタンを表示。
クリック時に `completeInterview()` を再度呼び出し。
localStorage の `_pending_profile` が残っていれば、それを使用。

## 検証項目

完了後に以下を確認：

1. **Firestore 保存先**: `users/{userId}/profile` ではなく `users/{userId}` 内の `profile` フィールド
2. **localStorage userId**: 初回ユーザーで Random ID 生成・保存されているか
3. **profile フィールド**: profileJson が保存されているか
4. **home 遷移**: 成功時に home シーンに遷移するか
5. **失敗時の再試行**: エラーメッセージが表示され、再試行ボタンで再開できるか
6. **データ永続性**: 保存失敗時も localStorage に `_pending_profile` が残っているか
