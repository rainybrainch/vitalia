# インタビューガイド V2 実機テスト実行ガイド

**作成日：2026-07-03 / 実装版：INTERVIEW_GUIDE_CHATBOT_V2.md**

---

## 📌 このドキュメントについて

新しいインタビューガイド（STEP1-STEP6 + TTM + GROW）をゲーム.htmlに統合し、実機テストを行うためのガイドです。

**テストに必要な時間：** 約 30-45 分（3パターン × 10-15分）

---

## 🎯 テストの目的

以下を確認します：

1. ✅ STEP1-STEP6 が自然に進行するか
2. ✅ 困り事あり/なし、成功/失敗の分岐が正しく動くか
3. ✅ AI タグ（[INTERVIEW_STEP:] など）がユーザーに表示されないか
4. ✅ localStorage と Firestore にデータが正しく保存されるか
5. ✅ ページ再読み込み後、途中から再開できるか
6. ✅ 既存機能に副作用がないか

---

## 🚀 実施手順

### ステップ 1：準備

#### 1-1. サーバー起動

```bash
# ターミナル1：API サーバー
cd c:\Users\fukuf\OneDrive\デスクトップ\WebPages\新小児がん
node api-server.js

# 期待出力：
# ✅ Server running at: http://localhost:5001
# 📍 AI Coach Endpoint: POST http://localhost:5001/api/gemini-coach
```

#### 1-2. ブラウザで起動

```
http://localhost:3000/小児がん/game.html
（または Firebase Hosting URL）
```

#### 1-3. ログイン

- テストアカウント：`test@example.com` / `Test123456`
- または新規登録

#### 1-4. コンソール開く

**F12 キー** → **Console タブ**を開いておく

#### 1-5. ローカルストレージ確認

**Application → LocalStorage**：
- `vc_interview_step_*` キーを監視
- `vc_interview_data_*` キーを監視

---

### ステップ 2：診断実行

**コンソールで以下をペーストして実行：**

```javascript
// 診断スクリプト実行
fetch('INTERVIEW_V2_DIAGNOSTICS.js').then(r=>r.text()).then(eval);
```

**期待結果：**
```
✅ OK - 異常なし
```

**問題が見つかった場合：**
```
❌ 問題あり - 修正が必要です
⚠️ 注意あり - 確認をお勧めします
```

問題がある場合は、**診断結果をコピー** して開発者に共有してください。

---

### ステップ 3：テストパターン実行

#### パターン A：困り事あり → 成功 → 健康行動 → GROW

**概要：** 最も基本的なフロー

**ユーザー入力例：**
```
1. 太郎
2. 20歳、治療終了3年
3. 運動が続かない
4. 親
5. 励ましと一緒に運動
6. 成功した
7. 親が一緒だから
8. はい、続けたい
9. 特に不安ない
10. 運動、食事、睡眠
11. 運動は週2回以上、6ヶ月以上
12. 食事を変えたい
13. 毎日野菜とたんぱく質
14. 週3-4日、毎日ではない
15. 朝の納豆ご飯から、明日から始める
```

**チェック項目：**
- [ ] STEP1 → STEP2 → STEP3 → STEP4 → STEP5 → STEP6 が自然に進む
- [ ] STEP2 で「成功」分岐が動く
- [ ] STEP4 で TTM 段階（維持期・準備期など）を判定
- [ ] STEP6 で GROW（G → R → O → W）が進む
- [ ] コンソール エラーなし

**期待される最終メッセージ：**
```
〇〇さん、素晴らしい計画ですね。

最後に、1つお伝えしたいことがあります。
始めてみると、「上手くいく日」もあれば、「できない日」もあると思います。
...
では、また話しましょう。
〇〇さんの頑張り、応援してます！
```

---

#### パターン B：困り事あり → 失敗 → 改善案 → 健康行動 → GROW

**概要：** 困り事対応が失敗した場合の分岐

**ユーザー入力例：**
```
1. 太郎（または別名）
2. 20歳、治療終了3年
3. 睡眠のリズムが乱れている
4. 医者
5. スマホ制限の指導を受けた
6. 寝る前1時間スマホなしにした
7. 失敗した
8. 朝が早い習慣がなくて、夜中に目が覚める
9. 朝日を浴びることと運動の習慣をつけたら改善するかもしれない
（以降は STEP3 → STEP6 通常フロー）
```

**チェック項目：**
- [ ] STEP2 の「失敗」分岐が正しく動く
- [ ] 失敗理由を聞く
- [ ] 改善策を提案する流れになっている
- [ ] コンソール エラーなし

---

#### パターン C：困り事なし → 不安なし → 健康行動 → GROW

**概要：** 困り事・不安の両方が「ない」場合の分岐

**ユーザー入力例：**
```
1. 花子
2. 22歳、治療終了5年
3. 特に困ってない
4. 不安もない
5. 運動、食事、睡眠に気をつけてます
6. 食事をもっと改善したい
（以降 STEP5 → STEP6）
```

**チェック項目：**
- [ ] 困り事「ない」で STEP2 スキップ → STEP3 へ
- [ ] 不安「ない」で STEP3 スキップ → STEP4 へ
- [ ] STEP4 以降は通常フロー
- [ ] コンソール エラーなし

---

### ステップ 4：共通確認項目チェック

#### 4-1. タグ表示確認

**ユーザーに見えるべきでないタグ：**
- `[INTERVIEW_STEP:STEP*]`
- `[STEP:G/R/O/W]`
- `[GOAL:...]`
- `[INTERVIEW_DATA:...]`

**コンソール確認：**
```javascript
const chatText = document.getElementById('coach-body').innerText;
const hasTags = /\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(chatText);
console.log(hasTags ? '❌ NG: タグあり' : '✅ OK: タグなし');
```

**期待：** `✅ OK: タグなし`

#### 4-2. LocalStorage 確認

```javascript
console.log('INTERVIEW_STEP:', localStorage.getItem(INTERVIEW_STEP_KEY()));
console.log('INTERVIEW_DATA:', localStorage.getItem(INTERVIEW_DATA_KEY()));
```

**期待：**
```
INTERVIEW_STEP: STEP6
INTERVIEW_DATA: {JSON形式の回答データ}
```

#### 4-3. ページ再読み込み

**F5 キー押下 → 確認**

```javascript
console.log('再読み込み後の状態：');
console.log('interviewStep:', _coachState.interviewStep);
console.log('historyLength:', _coachState.history.length);
```

**期待：**
- `interviewStep` が保存された値に復元
- 会話履歴が表示される
- localStorage データが復元

#### 4-4. Firestore 確認

**Firebase Console → Firestore → Collections**

**Collections: coach_sessions**
```
Filter: uid == "<your-uid>"
Order by: ts DESC
Limit: 5
```

**期待：**
- ドキュメント数 = 会話ターン数
- 各ドキュメントに以下フィールド：
  - `uid` ✅
  - `interviewStep` ✅ **【新】**
  - `interview` ✅ **【新】**
  - `step` ✅
  - `user_text` ✅
  - `luna_text` ✅
  - `ts` ✅

**Document: users/<uid>**
```
期待フィールド：
- interview ✅ 【新】
- interviewStep ✅ 【新】
- lastCoachUpdate ✅ 【新】
```

#### 4-5. Network タブ確認

**Browser DevTools → Network タブ**

**フィルタ：** `/api/gemini-coach`

**各リクエストで確認：**
```
✅ Method: POST
✅ Status: 200
✅ Request Body:
   {
     "userId": "xxx",
     "history": [...],
     "userText": "...",
     "context": {
       "interviewStep": "STEP2",
       "interview": {...}
     }
   }
✅ Response:
   {
     "reply": "...ルナの返答...",
     "success": true
   }
```

#### 4-6. Console エラー確認

**期待：** エラーがない

**NG パターン：**
```
❌ [Coach] ❌ API HTTP Error: 500
❌ Uncaught TypeError: Cannot read property 'xxx' of undefined
❌ ReferenceError: xxx is not defined
```

**OK パターン：**
```
✅ [Coach] ✅ API Response: {...}
✅ [Coach] Interview Step: STEP2
✅ Chat display preview: ...
```

#### 4-7. UI 副作用確認

- [ ] ✅ ログイン画面に影響なし
- [ ] ✅ キャラクター選択に影響なし
- [ ] ✅ 他のタブ（Training/Nutrition/Adventure）に影響なし
- [ ] ✅ ボタン・入力フィールド正常
- [ ] ✅ スクロール・アニメーション正常

---

### ステップ 5：テスト結果記録

**以下の形式で記録してください：**

```markdown
## テスト実施結果

**実施日：** 2026-07-03  
**テスター：** ___________________  
**環境：** iOS / Android / PC（選択：___）  
**ブラウザ：** Chrome / Safari / 他  

### パターン A：困り事あり → 成功
- [ ] ✅ 正常完了
- [ ] ❌ エラー発生（詳細：___）

### パターン B：困り事あり → 失敗
- [ ] ✅ 正常完了
- [ ] ❌ エラー発生（詳細：___）

### パターン C：困り事なし
- [ ] ✅ 正常完了
- [ ] ❌ エラー発生（詳細：___）

### 共通チェック
- [ ] ✅ タグ表示なし
- [ ] ✅ LocalStorage 保存
- [ ] ✅ Firestore 保存
- [ ] ✅ 再読み込み後復元
- [ ] ✅ Console エラーなし
- [ ] ✅ UI 副作用なし

### 問題があった場合

**問題 1：**
- 箇所：STEP___ 
- 症状：___
- コンソールエラー：___
- 再現手順：___

### 総合判定
- [ ] ✅ 合格（全項目 OK）
- [ ] ⚠️ 条件付き合格（軽微な問題あり）
- [ ] ❌ 不合格（重大な問題あり）
```

---

## 🔍 トラブルシューティング

### Q1：API が 404 エラーを返す

**原因：** `api-server.js` が起動していない

**対処：**
```bash
node api-server.js
# 起動していることを確認
# ✅ Server running at: http://localhost:5001
```

---

### Q2：タグが画面に表示される

**原因：** `parseStepTag()` が実行されていない

**対処：**
```javascript
// コンソール で確認
console.log('parseStepTag 存在:', typeof parseStepTag);
// 手動実行
const raw = "テストです[INTERVIEW_STEP:STEP2]";
const cleaned = parseStepTag(raw);
console.log('クリーニング結果:', cleaned);
```

---

### Q3：Firestore に interview が保存されない

**原因：** `syncCoachToFirestore()` の新フィールド未対応

**対処：**
```javascript
// コンソール で確認
console.log('syncCoachToFirestore 存在:', typeof syncCoachToFirestore);
// コンソール確認：Network で POST body に context.interview が含まれるか
```

---

### Q4：localStorage に interviewStep が保存されない

**原因：** `saveCoachHistory()` がコールされていない

**対処：**
```javascript
// 手動実行して確認
saveCoachHistory();
console.log('保存後:', localStorage.getItem(INTERVIEW_STEP_KEY()));
```

---

## 📊 テスト完了判定

**以下のすべてが ✅ の場合、テスト完了とします：**

- [ ] ✅ パターン A：正常完了
- [ ] ✅ パターン B：正常完了
- [ ] ✅ パターン C：正常完了
- [ ] ✅ タグが画面に表示されない
- [ ] ✅ LocalStorage に STEP とデータが保存
- [ ] ✅ Firestore に interviewStep と interview が保存
- [ ] ✅ ページ再読み込み後、データ復元
- [ ] ✅ Console エラーなし
- [ ] ✅ UI 副作用なし

---

## 📝 提出方法

**以下をまとめて提出してください：**

1. **TEST_CHECKLIST_QUICK.md** （記入済み）
2. 診断結果 JSON
   ```javascript
   copy(JSON.stringify(window.interviewV2Diagnostics, null, 2));
   ```
3. Console スクリーンショット（エラーが見える状態）
4. Network タブ POST `/api/gemini-coach` のリクエスト/レスポンス
5. Firestore の coach_sessions と users ドキュメントのスクリーンショット
6. 問題があった場合：再現手順

---

## 📚 関連ファイル

| ファイル | 用途 |
|---|---|
| **INTERVIEW_GUIDE_CHATBOT_V2.md** | インタビューガイド仕様（テスト対象） |
| **TEST_PLAN_INTERVIEW_V2.md** | 詳細テスト計画書 |
| **TEST_CHECKLIST_QUICK.md** | クイックチェックリスト |
| **INTERVIEW_V2_DIAGNOSTICS.js** | 自動診断スクリプト |
| **README_TEST_V2.md** | このファイル |

---

**テスト実施をお願いします。質問や問題が出たら、診断結果とともにご報告ください。**
