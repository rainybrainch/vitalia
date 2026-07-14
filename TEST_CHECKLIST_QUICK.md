# 新インタビューガイド V2 実機テスト クイックチェックリスト

**テスト実施日：___年___月___日 / テスター：_______________**

---

## 🚀 事前準備

- [ ] Firebase にログイン（またはゲストアカウント）
- [ ] `node api-server.js` が起動しているか確認
- [ ] ブラウザコンソール（F12）を開く
- [ ] Network タブで `/api/gemini-coach` をフィルタリング

---

## 📍 テスト実行（3パターン）

### パターン A：困り事あり → 成功 → 健康行動 → GROW

#### 入力シーケンス
```
ユーザー入力 1：太郎
ユーザー入力 2：20歳、治療終了3年
ユーザー入力 3：運動が続かない
ユーザー入力 4：親に相談している
ユーザー入力 5：励まされて一緒に運動
ユーザー入力 6：成功した
ユーザー入力 7：親が一緒だから
ユーザー入力 8：続けたい
ユーザー入力 9：不安ない
ユーザー入力 10：運動、食事、睡眠
ユーザー入力 11：週2回以上、6ヶ月以上（維持期）
ユーザー入力 12：食事を変えたい
ユーザー入力 13：毎日野菜とたんぱく質
ユーザー入力 14：週3-4日、毎日ではない
ユーザー入力 15：朝納豆ご飯から始める
```

#### 進行確認

| STEP | 期待される AI メッセージ | 確認 | コンソール |
|---|---|---|---|
| **STEP1** | 「お名前を教えてもらってもいいですか？」 | ✅ / ❌ | `interviewStep = "STEP1"` |
| **STEP2** | 「運動が続かないんですね...相談相手はいますか？」 | ✅ / ❌ | `interviewStep = "STEP2"` |
| **STEP3** | 「では、不安や心配なことはありますか？」 | ✅ / ❌ | `interviewStep = "STEP3"` |
| **STEP4** | 「普段、どのように健康を管理していますか？」 | ✅ / ❌ | `interviewStep = "STEP4"` |
| **STEP5** | 「変えたい行動を1つ選んでください」 | ✅ / ❌ | `interviewStep = "STEP5"` |
| **STEP6-G** | 「達成したいゴール・目標は何ですか？」 | ✅ / ❌ | `step = "G"` |
| **STEP6-R** | 「今の状態をちょっと整理しましょう」 | ✅ / ❌ | `step = "R"` |
| **STEP6-O** | 「どんな方法が考えられますか？」 | ✅ / ❌ | `step = "O"` |
| **STEP6-W** | 「行動計画を立てましょう」 | ✅ / ❌ | `step = "W"` |

#### 問題記録

| STEP | 問題内容 | コンソールエラー | 修正案 |
|---|---|---|---|
| | | | |
| | | | |

---

### パターン B：困り事あり → 失敗 → 改善案 → 健康行動 → GROW

#### 入力シーケンス（簡略版）
```
STEP1: 太郎 → 20歳、3年
STEP2: 睡眠が乱れてる → 医者に相談 → スマホ制限 → 失敗 → 朝が早くない
STEP2b: 朝日と運動で改善する
STEP3→STEP6: 通常フロー
```

#### 進行確認

| STEP | 正常 | エラー | コンソール |
|---|---|---|---|
| STEP2 (失敗分岐) | ✅ / ❌ | なし / あり | `step="STEP2"` |
| STEP2b (改善策) | ✅ / ❌ | なし / あり | `interview.failureReason = "..."` |
| STEP3～STEP6 | ✅ / ❌ | なし / あり | 通常進行 |

#### 問題記録

| 箇所 | 内容 | 対応 |
|---|---|---|
| | | |

---

### パターン C：困り事なし → 不安なし → 健康行動 → GROW

#### 入力シーケンス（簡略版）
```
STEP1: 太郎 → 20歳、3年
STEP2: 困ってない
STEP3: 不安ない
STEP4→STEP6: 通常フロー
```

#### 進行確認

| 分岐 | 正常 | エラー |
|---|---|---|
| 困り事なし → STEP3 | ✅ / ❌ | なし / あり |
| 不安なし → STEP4 | ✅ / ❌ | なし / あり |
| STEP4～STEP6 | ✅ / ❌ | なし / あり |

#### 問題記録

| 箇所 | 内容 |
|---|---|
| | |

---

## ✅ 共通確認項目

### 1. タグ表示確認

**コンソール実行：**
```javascript
const chatText = document.getElementById('coach-body').innerText;
const hasTags = /\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(chatText);
console.log(hasTags ? '❌ タグあり' : '✅ タグなし');
```

- [ ] ✅ タグが画面に表示されない

### 2. LocalStorage 確認

**コンソール実行：**
```javascript
console.log('Step:', localStorage.getItem(INTERVIEW_STEP_KEY()));
console.log('Data:', localStorage.getItem(INTERVIEW_DATA_KEY()));
console.log('History:', JSON.parse(localStorage.getItem(COACH_HIST_KEY())||'[]').length, 'items');
```

- [ ] ✅ `INTERVIEW_STEP_KEY()` に STEP1～STEP6 が保存されている
- [ ] ✅ `INTERVIEW_DATA_KEY()` に JSON データが保存されている
- [ ] ✅ 会話履歴が増える

### 3. ページ再読み込みテスト

**F5 キー押下 → 確認**

- [ ] ✅ 同じ STEP から再開
- [ ] ✅ 過去の会話履歴が表示
- [ ] ✅ localStorage データが復元

### 4. Firestore データ確認

**Firebase Console → Firestore → Collections**

#### coach_sessions コレクション
```
フィルタ：uid == "<your-uid>"
期待フィールド：uid, week, step, interviewStep, user_text, luna_text, interview, ts
```

- [ ] ✅ `interviewStep` フィールドが存在
- [ ] ✅ `interview` フィールドに JSON データが保存

#### users ドキュメント
```
パス：users/<uid>
期待フィールド：interview, interviewStep, lastCoachUpdate
```

- [ ] ✅ `interview` フィールドが存在
- [ ] ✅ `interviewStep` フィールドが存在
- [ ] ✅ 最新データが反映

### 5. API 通信確認

**Network タブ**

- [ ] ✅ `/api/gemini-coach` への POST がある
- [ ] ✅ Request に `interviewStep` が含まれている
- [ ] ✅ Response に `reply` フィールドがある
- [ ] ✅ HTTP 200 OK

### 6. Console エラー確認

- [ ] ✅ `[Coach] ❌` エラーがない
- [ ] ✅ `Cannot read property` エラーがない
- [ ] ✅ `undefined is not a function` エラーがない

### 7. UI 副作用確認

- [ ] ✅ ログイン画面に影響なし
- [ ] ✅ キャラクター表示に影響なし
- [ ] ✅ ボタン・テキスト入力が正常
- [ ] ✅ 下部ナビゲーション正常
- [ ] ✅ モーダル開閉正常

---

## 📊 総合評価

### 正常に動いた STEP
```
✅ STEP1: ___
✅ STEP2: ___
✅ STEP3: ___
✅ STEP4: ___
✅ STEP5: ___
✅ STEP6: ___
```

### 止まった STEP
```
❌ STEP___: ___ （理由：_____）
```

### コンソールエラー
```
❌ エラー1：___
❌ エラー2：___
```

### 修正が必要な箇所
```
1. ___
2. ___
3. ___
```

---

## 📝 テスト結果サマリー

| 項目 | 結果 |
|---|---|
| **テスト日時** | ___年___月___日 ___:___ |
| **テスター** | _______________ |
| **テスト環境** | iOS / Android / PC（選択：___） |
| **ブラウザ** | Chrome / Safari / 他（___） |
| **ログイン状態** | 正規アカウント / ゲスト |
| **パターン A** | ✅ OK / ❌ NG（理由：___） |
| **パターン B** | ✅ OK / ❌ NG（理由：___） |
| **パターン C** | ✅ OK / ❌ NG（理由：___） |
| **タグ表示** | ✅ なし / ❌ あり |
| **LocalStorage** | ✅ OK / ❌ NG |
| **Firestore** | ✅ OK / ❌ NG |
| **再読み込み** | ✅ OK / ❌ NG |
| **UI副作用** | ✅ なし / ❌ あり |
| **Console エラー** | ✅ なし / ❌ あり |
| **総合判定** | ✅ 合格 / ⚠️ 条件付き合格 / ❌ 不合格 |

### 追加コメント
```
__________________________________________________________

__________________________________________________________

__________________________________________________________
```

---

## 🔧 問題が見つかった場合

**以下をコンソールで実行して診断情報を取得：**

```javascript
// 診断スクリプト実行
fetch('./INTERVIEW_V2_DIAGNOSTICS.js').then(r=>r.text()).then(eval);

// 結果をコピー
copy(JSON.stringify(window.interviewV2Diagnostics, null, 2));
```

**提出内容：**
1. このチェックリストの記入結果
2. 上記診断情報（JSON）
3. Console スクリーンショット（エラーが見える状態）
4. Network タブのリクエスト/レスポンス
5. 再現手順（どの入力でエラーが起きるか）

---

**テスト完了後、このファイルを保存して提出してください。**
