# ルナAI個別化連携 ブラウザテスト ガイド

## テスト前提条件

1. **Firestore プロジェクト**: 新小児がん Firebase プロジェクトが接続済
2. **テストユーザー**: 参加者 A / B を事前作成（下記参照）
3. **ブラウザ**: Chrome / Firefox（DevTools Console 必須）
4. **テスト時間**: 各テスト約 5 分

---

## Firestore テストデータ設定

### 参加者 A のデータ構成

**users/{uid_A} ドキュメント**
```json
{
  "displayName": "参加者A",
  "participantId": "P001",
  "activeInterviewSessionId": "session_A_2026"
}
```

**users/{uid_A}/interviewSessions/session_A_2026 ドキュメント**
```json
{
  "answers": {
    "step5_target_behavior": "毎日10分歩く",
    "step6_grow_goal": "健康的な生活習慣",
    "step6_grow_reality": "週2回の運動が限界",
    "step6_grow_options": "朝の散歩 / 昼休みのストレッチ / 夜のヨガ",
    "step6_grow_will": "毎朝6時30分に散歩開始"
  }
}
```

**users/{uid_A}/dailyJournals/20260714 ドキュメント**
```json
{
  "journal": {
    "mood": "少し疲れている",
    "condition": "普通",
    "sleep": {
      "hours": 5
    },
    "exercise": {
      "metsValue": 3.5,
      "exerciseMinutes": 15
    },
    "food": "朝食なし、昼食は定食、夜食は軽め"
  }
}
```

### 参加者 B のデータ構成

**users/{uid_B} ドキュメント**
```json
{
  "displayName": "参加者B",
  "participantId": "P002",
  "activeInterviewSessionId": "session_B_2026"
}
```

**users/{uid_B}/interviewSessions/session_B_2026 ドキュメント**
```json
{
  "answers": {
    "step5_target_behavior": "朝食を毎日食べる",
    "step6_grow_goal": "栄養改善",
    "step6_grow_reality": "忙しくて朝食を抜くことが多い",
    "step6_grow_options": "前夜に食材準備 / 簡単レシピの用意 / 家族の協力",
    "step6_grow_will": "毎朝7時に15分で朝食準備"
  }
}
```

**users/{uid_B}/dailyJournals/20260714 ドキュメント**
```json
{
  "journal": {
    "mood": "元気",
    "condition": "元気",
    "sleep": {
      "hours": 8
    },
    "exercise": {
      "metsValue": 5.0,
      "exerciseMinutes": 45
    },
    "food": "朝食：ご飯と味噌汁、昼食：弁当、夜食：自炊"
  }
}
```

---

## テスト実行手順

### Step 1: 参加者 A のテスト

1. **ブラウザを開く**（新規プライベート/シークレットウィンドウ推奨）
   ```
   URL: https://[デプロイURL]/game-lifelog.html
   ```

2. **Firefox / Chrome DevTools を開く**
   ```
   F12 → Console タブを選択
   ```

3. **ログイン / インタビュー実行**
   - 「ゲストでプレイ」を選択（uid_A として認証を想定）
   - または UID が uid_A に設定される認証方法を実行

4. **コンソールに以下のログが出現するまで待機**
   ```
   [Luna] Loading user profile for uid: uid_A
   [Luna] User data loaded: P001
   [Luna] Interview data loaded: 5 answers
   [Luna] Today journal loaded
   [Luna] User profile created: {
     uid: 'uid_A',
     displayName: '参加者A',
     mainHealthGoal: '毎日10分歩く',
     todayMood: '少し疲れている',
     todayExercise: '3.5 METs (15分)'
   }
   [AIProvider] 📋 userProfile set:
   [AIProvider]   [NEW FORMAT] uid: uid_A
   [AIProvider]   - displayName: 参加者A
   [AIProvider]   - mainHealthGoal: 毎日10分歩く
   [AIProvider]   - todayMood: 少し疲れている
   [AIProvider]   - todayExercise: 3.5 METs (15分)
   [Luna] User profile set for AI: 参加者A
   ```

5. **コンソールで以下を実行し、プロフィール内容を確認**
   ```javascript
   console.log('[TEST A]', window.currentUserProfile);
   ```

   期待出力:
   ```
   {
     uid: 'uid_A',
     displayName: '参加者A',
     participantId: 'P001',
     mainHealthGoal: '毎日10分歩く',
     growGoal: '健康的な生活習慣',
     growWill: '毎朝6時30分に散歩開始',
     growReality: '週2回の運動が限界',
     growOptions: '朝の散歩 / 昼休みのストレッチ / 夜のヨガ',
     todayMood: '少し疲れている',
     todayCondition: '普通',
     todayExercise: '3.5 METs (15分)',
     todaySleep: '5時間',
     todayFood: '朝食なし、昼食は定食、夜食は軽め',
     loadedAt: '2026-07-14T...'
   }
   ```

6. **参加者 A 特有データの確認**
   ```javascript
   console.log('A の mainHealthGoal:', window.currentUserProfile.mainHealthGoal);
   // 期待: '毎日10分歩く'
   
   console.log('A の todaySleep:', window.currentUserProfile.todaySleep);
   // 期待: '5時間'
   ```

7. ✅ **成功判定**: 上記のログと値が一致したら PASS

---

### Step 2: 参加者 B のテスト（データ分離確認・重要）

1. **新しいブラウザウィンドウを開く**（異なるプロファイル推奨）
   ```
   URL: https://[デプロイURL]/game-lifelog.html
   ```

2. **DevTools Console を開く**

3. **UID が uid_B の ユーザーとしてログイン / インタビュー実行**

4. **コンソール出力を確認**（ログは uid_B に変わる）
   ```
   [Luna] Loading user profile for uid: uid_B
   [Luna] User data loaded: P002
   ...
   [Luna] User profile created: {
     uid: 'uid_B',
     displayName: '参加者B',
     mainHealthGoal: '朝食を毎日食べる',
     todayMood: '元気',
     todayExercise: '5.0 METs (45分)'
   }
   ```

5. **コンソールで以下を実行**
   ```javascript
   console.log('[TEST B]', window.currentUserProfile);
   ```

   期待出力:
   ```
   {
     uid: 'uid_B',
     displayName: '参加者B',
     participantId: 'P002',
     mainHealthGoal: '朝食を毎日食べる',
     growGoal: '栄養改善',
     todayMood: '元気',
     todayCondition: '元気',
     todayExercise: '5.0 METs (45分)',
     todaySleep: '8時間',
     ...
   }
   ```

6. **データ分離を確認**（重要: A のデータが混入していないか）
   ```javascript
   // A のデータが B に混入していないか確認
   console.log('B の mainHealthGoal:', window.currentUserProfile.mainHealthGoal);
   // 期待: '朝食を毎日食べる'
   // ❌ '毎日10分歩く' が出たら NG
   
   console.log('B の todaySleep:', window.currentUserProfile.todaySleep);
   // 期待: '8時間'
   // ❌ '5時間' が出たら NG
   
   console.log('B の todayMood:', window.currentUserProfile.todayMood);
   // 期待: '元気'
   // ❌ '少し疲れている' が出たら NG
   ```

7. ✅ **成功判定**: A のデータが一切出現しなかったら PASS

---

## トラブルシューティング

### ❌ `[Luna] No current user for profile loading` が出る

**原因**: window.vitaliaCurrentUser が設定されていない

**対処**:
```javascript
// ブラウザコンソールで確認
console.log('currentUser:', window.vitaliaCurrentUser);

// currentUser が null の場合、ログイン / インタビュー完了後に再実行
```

---

### ❌ `[Luna] User document not found` が出る

**原因**: Firestore に users/{uid} ドキュメントが存在しない

**対処**:
1. Firestore Console で users コレクションを確認
2. テストユーザーの UID が正しいか確認
3. ドキュメント構造が正しいか確認

---

### ❌ `window.currentUserProfile` が undefined

**原因**: loadUserProfileForLuna() がエラーで return null

**対処**:
```javascript
// コンソールでエラーログを確認
console.log('Luna エラーを確認:');
// [Luna] Error loading user profile: ... が出ている場合、
// その後の詳細エラーメッセージから原因を特定
```

---

### ❌ AI チャット画面で AI 返答がない

**原因**: setUserProfile() が実行されていない、または userProfile が undefined

**対処**:
```javascript
// AIProvider が初期化されているか確認
console.log('window.AIProvider:', window.AIProvider);
console.log('currentUserProfile:', window.currentUserProfile);

// 手動でリセット
window.currentUserProfile = null;
// 再度ページをリロード
```

---

## テスト結果レポート

テスト完了後、以下を報告:

### 参加者 A テスト
- [ ] コンソールログが期待通り出現
- [ ] window.currentUserProfile が正しい値
- [ ] uid_A が正しく記録
- [ ] mainHealthGoal = '毎日10分歩く'
- [ ] todaySleep = '5時間'

### 参加者 B テスト
- [ ] コンソールログが期待通り出現
- [ ] window.currentUserProfile が正しい値
- [ ] uid_B が正しく記録
- [ ] mainHealthGoal = '朝食を毎日食べる'
- [ ] todaySleep = '8時間'

### データ分離確認
- [ ] A のデータが B に混入しない
- [ ] B のデータが A に混入しない
- [ ] UID による完全な分離を確認

### AI チャット統合
- [ ] Luna チャットでパーソナライズされた返答
- [ ] 複数ユーザーで異なる返答（A: 運動励まし / B: 栄養励まし）

---

## テスト完了条件

✅ すべてのテストが PASS かつ以下を満たすこと:
1. 参加者 A / B の両者でコンソールログが期待通り
2. window.currentUserProfile に正しいデータが設定
3. UID による完全なデータ分離
4. AI チャットでパーソナライズされた返答

