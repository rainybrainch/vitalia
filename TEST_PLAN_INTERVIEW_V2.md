# 新インタビューガイド実機テスト計画
**INTERVIEW_GUIDE_CHATBOT_V2.md 統合版 / 2026-07-03**

---

## 🚀 テスト前準備

### 1. 環境セットアップ

```bash
# ローカル開発サーバー起動
cd c:\Users\fukuf\OneDrive\デスクトップ\WebPages\新小児がん
node api-server.js

# 別ターミナルでブラウザ起動
# http://localhost:3000/小児がん/game.html
# または公開URL（Firebase Hosting）
```

### 2. ブラウザ開発者ツール準備

**F12キー** で以下を開いておく：
- **Console** タブ：エラー・警告・ログ監視
- **Application** → **LocalStorage**：`vc_interview_step_*` と `vc_interview_data_*` を監視
- **Network** タブ：`/api/gemini-coach` への通信確認
- **Firestore** コンソール：`users` / `coach_sessions` コレクション監視

### 3. テストアカウント

```
メール：test@example.com
パスワード：Test123456
```

登録済みアカウントがない場合は、先に新規登録してください。

---

## 📋 事前チェック

ページロード後、コンソール実行：

```javascript
// ▼ コンソールペーストして実行
console.log('=== Pre-Test Check ===');
console.log('1. _coachState:', _coachState);
console.log('2. INTERVIEW_STEP_KEY():', INTERVIEW_STEP_KEY());
console.log('3. localStorage interview step:', localStorage.getItem(INTERVIEW_STEP_KEY()));
console.log('4. localStorage interview data:', localStorage.getItem(INTERVIEW_DATA_KEY()));
console.log('5. Gemini API Key:', process.env.GEMINI_API_KEY ? '✅ SET' : '❌ NOT SET');
console.log('=== End Pre-Test ===');
```

**期待結果：**
- `_coachState.interviewStep` = `"STEP1"`
- `_coachState.interview` = `{}`
- localStorage に `vc_interview_step_*` キーが存在（値は空または "STEP1"）

---

## 🧪 テストパターン A：困り事あり → 解決成功 → 健康行動 → GROW

### Aターン1：ラポール構築（STEP1）

**AI初期メッセージ確認：**
```
「こんにちは！私はルナです 🌙
小児がんサバイバーの皆さんの健康と毎日の工夫について、お話しするのが大好きです。

では、あなたのお名前を教えてもらってもいいですか？」
```

**ユーザー入力：**
```
太郎です
```

**期待動作：**
- ✅ ルナが「太郎さんですね。覚えておきます！」と返答
- ✅ 年齢・治療経過を聞く次の質問が出る
- ✅ コンソール確認：`_coachState.interviewStep` = `"STEP1"` のまま

**入力例：**
```
20歳です。治療終了して3年経ちました
```

**期待動作：**
- ✅ 基本情報を確認後、会話スコープを示す
- ✅ 「では、今のあなたについて、1つ教えてください：『最近、何か困っていることや、心配なことはありますか？』」

**確認内容：**
```javascript
console.log('STEP1完了確認：');
console.log('interview:', _coachState.interview);
console.log('userName:', localStorage.getItem(INTERVIEW_DATA_KEY()));
```

---

### Aターン2：困り事ヒアリング（STEP2）

**ユーザー入力：**
```
運動がなかなか続かなくて困っています
```

**期待動作：**
- ✅ 「運動が続かないんですね」で共感
- ✅ 相談相手の有無を聞く
- ✅ AI返答に `[INTERVIEW_STEP:STEP2]` タグが**含まれるが画面に表示されない**

**ユーザー入力：**
```
親には相談しています
```

**期待動作：**
- ✅ 親からどんなサポートを受けているかを聞く
- ✅ 「一緒に考えてくれる」「具体的なアドバイス」など選択肢を示す

**ユーザー入力：**
```
励ましてくれたり、時々一緒に運動してくれます
```

**期待動作：**
- ✅ 「親御さんのサポートがあるんですね」と確認
- ✅ 「その対応で改善しましたか？成功・失敗どっちですか？」と聞く

**ユーザー入力（解決成功を示す）：**
```
成功しました！週2回は続けられるようになりました
```

**期待動作：**
- ✅ 「素晴らしい！」と褒める
- ✅ 「どうして成功したと思いますか？」と成功理由を聞く
- ✅ **コンソール確認：** `_coachState.interviewStep` が `"STEP3"` に進むべき

**ユーザー入力：**
```
親が一緒にやってくれたから、一人じゃなくて頑張れました
```

**期待動作：**
- ✅ 「そうですか。では、これからも続けたいですか？」と継続意思を聞く
- ✅ コンソール確認：`_coachState.interview` に困り事データが蓄積されている

**コンソール確認内容：**
```javascript
console.log('STEP2完了確認：');
console.log('interview:', JSON.parse(localStorage.getItem(INTERVIEW_DATA_KEY())));
// 期待：{troubleCategory: '運動', supportPerson: '親', support: ['励まし', '一緒に運動'], result: '成功', ...}
```

---

### Aターン3：不安確認（STEP3）

**ユーザー入力：**
```
はい、続けたいです
```

**期待動作：**
- ✅ 「わかりました」で確認
- ✅ 「では、次に聞きたいことがあります」と不安確認へ移行
- ✅ 「何か不安や心配に思っていることはありますか？」を聞く
- ✅ **コンソール：** `_coachState.interviewStep` = `"STEP3"`

**ユーザー入力：**
```
特に不安はないです
```

**期待動作：**
- ✅ 「それは心強いですね」と肯定
- ✅ 「では、次へ進みますね」と STEP4 へ移行
- ✅ 健康行動の現状把握を聞く：「普段どのように体調や健康を管理していますか？」

---

### Aターン4：健康行動評価（STEP4）

**ユーザー入力：**
```
運動、食事、睡眠に気をつけています
```

**期待動作：**
- ✅ 「いろいろやってるんですね」で確認
- ✅ 各行動について TTM 段階を問う：「運動について。あなたは今、運動をしていますか？」
- ✅ TTM 5段階の選択肢を表示

**ユーザー入力：**
```
はい。週2回、半年以上続いています
```

**期待動作：**
- ✅ 「維持期ですね。素晴らしい！」と確認
- ✅ 「では、続けるために何か工夫していることはありますか？」
- ✅ 食事・睡眠についても同様に TTM 段階を問う

**ユーザー入力（食事）：**
```
いいえ、でも1ヶ月以内に始めようと思ってます
```

**期待動作：**
- ✅ 「準備期ですね。では、開始するために何か準備してることはありますか？」

**ユーザー入力（睡眠）：**
```
いいえ。でも半年以内には改善したいです
```

**期待動作：**
- ✅ 「熟考期ですね。では、なぜ半年以内に始めようと思ってるんですか？」と動機確認

**コンソール確認：**
```javascript
console.log('STEP4完了確認：');
console.log('interview:', _coachState.interview);
// 期待：healthBehaviors: { exercise: {status: '維持期'}, food: {status: '準備期'}, sleep: {status: '熟考期'} }
console.log('_coachState.interviewStep:', _coachState.interviewStep); // "STEP4"
```

---

### Aターン5：ターゲット選定（STEP5）

**AI質問：**
```
では、あなたが挙げた健康行動の中で、この行動を変えたいと思う行動は、ありますか？
```

**ユーザー入力：**
```
食事をもっと意識したいです
```

**期待動作：**
- ✅ 「食事をもっと意識したいんですね」と確認
- ✅ STEP6（GROW）へ移行
- ✅ コンソール：`_coachState.interviewStep` = `"STEP6"`
- ✅ GROW ステップ表示（G-R-O-W ボタン）が表示される

---

### Aターン6：GROW コーチング（STEP6）

#### Goal（目標設定）

**AI質問：**
```
では、食事について、あなたが達成したいゴール・目標は何ですか？
具体的に教えてもらえますか？
```

**ユーザー入力：**
```
毎日、野菜と たんぱく質を意識して食べるようにしたいです
```

**期待動作：**
- ✅ 「毎日、野菜とたんぱく質を意識した食事ですね」と確認
- ✅ コンソール：`_coachState.step` = `"G"`（GROW の Goal）
- ✅ AI返答に `[STEP:G]` が含まれるが画面に表示されない

#### Reality（現状把握）

**AI質問：**
```
では、今の状態をちょっと整理しましょう。
『毎日、野菜とたんぱく質を意識した食事』という目標に対して、
今のあなたはどんな状態ですか？
目標と今との間に、どんなギャップや課題がありますか？
```

**ユーザー入力：**
```
今は週に3～4日、野菜は食べてるんですけど、毎日ではないです。たんぱく質も意識していません
```

**期待動作：**
- ✅ 「そうですか。では『毎日』にするために何が課題ですか？」と掘り下げ
- ✅ コンソール：`_coachState.step` = `"R"`

#### Options（選択肢探索）

**AI質問：**
```
では、毎日、野菜とたんぱく質を意識した食事をするために、
どんな方法が考えられますか？あなたが「こうしたらいいと思う」というアイデアを聞かせてもらいたいです。
```

**ユーザー入力：**
```
朝は納豆ご飯にする。昼はコンビニでサラダを買う。夜は親と一緒に調理するとき野菜を多めにする
```

**期待動作：**
- ✅ 「いろいろ考えてるんですね！」と褒める
- ✅ 「その中でも『自分ができそう』と思うのは？」と実現可能性を問う
- ✅ コンソール：`_coachState.step` = `"O"`

#### Will（意思・行動計画）

**AI質問：**
```
では、その方法で、具体的な行動計画を立てましょう。

【最初の一歩】最初に何をしますか？
【いつから】いつから始めますか？
【どこで・誰と】どこでやりますか？誰か一緒にやる人がいますか？
【進捗確認】どのように、自分の進捗を確認しますか？
```

**ユーザー入力：**
```
まずは朝の納豆ご飯から。明日から始めます。家で毎朝。進捗は毎日朝にチェックリストに〇をつけます
```

**期待動作：**
- ✅ 「わかりました。まとめましょう」と確認
- ✅ 決定内容を要約：「朝の納豆ご飯、明日から開始、毎日朝にチェック」
- ✅ AI返答に `[STEP:W]` と `[GOAL:毎日野菜とたんぱく質を意識した食事]` が含まれる
- ✅ コンソール：`_coachState.step` = `"W"`
- ✅ localStorage に週目標が保存される

**コンソール確認：**
```javascript
console.log('GROW完了確認：');
console.log('_coachState.step:', _coachState.step); // "W"
console.log('_coachState.interviewStep:', _coachState.interviewStep); // "STEP6"
console.log('週目標:', localStorage.getItem(`vc_goal_${uid}_${weekKey()}`));
// 期待：{text: '毎日野菜とたんぱく質を意識した食事', step: 'W', ts: ...}
console.log('interview完全版:', _coachState.interview);
```

#### 完了メッセージ

**AI返答：**
```
〇〇さん、素晴らしい計画ですね。

最後に、1つお伝えしたいことがあります。
始めてみると、「上手くいく日」もあれば、「できない日」もあると思います。
それは、誰にでもあることです。

大事なのは「できなかった」ことを責めることじゃなくて、
「続ける工夫」を一緒に考えることなんです。

では、また話しましょう。
〇〇さんの頑張り、応援してます！
```

**期待動作：**
- ✅ 上記メッセージが表示される
- ✅ タグが含まれない、完全なクロージングメッセージ

---

## 🧪 テストパターン B：困り事あり → 解決失敗 → 改善案 → 健康行動 → GROW

**前置き：** パターン A と同様に STEP1-STEP2 まで進めるが、STEP2 の「成功・失敗」で「失敗」を選ぶ

### BターンX：困り事失敗分岐（STEP2）

**ユーザー入力（困り事）：**
```
睡眠のリズムが乱れていて、毎日疲れています
```

**ユーザー入力（相談相手）：**
```
医者に相談したことがあります
```

**ユーザー入力（サポート内容）：**
```
医者からスマホを寝る前に見ないようにと言われました
```

**ユーザー入力（対応方法）：**
```
寝る前1時間はスマホを使わないようにしました
```

**ユーザー入力（成功・失敗）：**
```
失敗しました
```

**期待動作：**
- ✅ 「そうですか。上手くいかなかったんですね」と受け止める
- ✅ 「どうして失敗したと思いますか？」と失敗理由を聞く

**ユーザー入力（失敗理由）：**
```
朝起きるのが早い習慣がなくて、夜中に目が覚めてしまいます
```

**期待動作：**
- ✅ 「そうですか。では『こうすれば上手くいくと思う』という改善策や別の方法は思いつきますか？」

**ユーザー入力（改善策）：**
```
朝日を浴びることと、運動の習慣をつけたら改善するかもしれません
```

**期待動作：**
- ✅ 「なるほど。それは良さそうですね。では、それをいつから試してみようかな？」
- ✅ STEP6（GROW）へ移行してもいい段階。または STEP3 → STEP4 → STEP5 → STEP6 へ進む

**コンソール確認：**
```javascript
console.log('STEP2失敗分岐確認：');
console.log('interview:', _coachState.interview);
// 期待：troubleResult: '失敗', failureReason: '...'
```

---

## 🧪 テストパターン C：困り事なし → 不安なし → 健康行動 → GROW

### CターンX：困り事なし分岐

**STEP1 終了後、ユーザー入力：**
```
特に困っていることはないです
```

**期待動作：**
- ✅ 「それは良かった！では、最近上手くいってることはありますか？」と肯定的に進める
- ✅ STEP3（不安確認）へ直接移行
- ✅ コンソール：`_coachState.interviewStep` = `"STEP3"`

### CターンY：不安なし分岐

**STEP3 ユーザー入力：**
```
不安もないです
```

**期待動作：**
- ✅ 「そうですか。それは心強いですね」と肯定
- ✅ 「では、次へ進みますね」と STEP4 へ移行

### CターンZ：STEP4 以降

**パターン A と同様に STEP4 → STEP5 → STEP6（GROW）へ進む**

---

## ✅ 共通確認項目（全パターン）

### 1. UI・タグ表示確認

```javascript
// コンソール実行
const chatText = document.getElementById('coach-body').innerText;
console.log('Chat表示テキスト:', chatText);
if(chatText.includes('[INTERVIEW_STEP:') || chatText.includes('[STEP:') || chatText.includes('[GOAL:')) {
  console.error('❌ NGエラー：タグがユーザーに表示されている！');
} else {
  console.log('✅ OKタグ表示なし');
}
```

### 2. LocalStorage 確認

```javascript
console.log('=== LocalStorage Confirmation ===');
const stepKey = INTERVIEW_STEP_KEY();
const dataKey = INTERVIEW_DATA_KEY();
console.log('Step key:', stepKey);
console.log('Step value:', localStorage.getItem(stepKey));
console.log('Data key:', dataKey);
console.log('Data value:', localStorage.getItem(dataKey));
console.log('History key:', COACH_HIST_KEY());
console.log('History length:', JSON.parse(localStorage.getItem(COACH_HIST_KEY()) || '[]').length);
```

### 3. ページ再読み込みテスト

```javascript
// 途中の STEP で F5 キーをリロード
// 期待：
// - 同じ STEP から再開
// - 過去の会話履歴が表示
// - localStorage のデータが復元される
```

**ブラウザで F5 キー押下後、コンソール確認：**
```javascript
console.log('再読み込み後の状態：');
console.log('_coachState.interviewStep:', _coachState.interviewStep);
console.log('_coachState.history.length:', _coachState.history.length);
console.log('_coachState.interview:', _coachState.interview);
```

### 4. Firestore データ確認

**Firebase Console → Firestore → Collections**

#### `coach_sessions` コレクション
- `uid`：ユーザーID
- `week`：週情報
- `step`：GROW段階（G/R/O/W）
- `interviewStep`：インタビュー段階（STEP1-STEP6）★新規★
- `user_text`：ユーザー入力テキスト
- `luna_text`：AI返答テキスト
- `interview`：回答データ ★新規★
- `ts`：タイムスタンプ

#### `users` ドキュメント
- `uid`：ユーザーID
- `interview`：最新インタビューデータ ★新規★
- `interviewStep`：現在のステップ ★新規★
- `lastCoachUpdate`：最終更新時刻 ★新規★

**確認SQL（Firebase Firestore）：**
```
collection: coach_sessions
filter: uid == "<your-uid>"
order: ts desc
limit: 5
```

**期待結果：**
```json
[
  {
    "uid": "xxx",
    "interviewStep": "STEP6",
    "step": "W",
    "user_text": "...",
    "luna_text": "...",
    "interview": {
      "userName": "太郎",
      "troubleCategory": "運動",
      ...
    },
    "ts": "2026-07-03T..."
  }
]
```

### 5. API 呼び出し確認

**ブラウザ開発者ツール → Network タブ**

`/api/gemini-coach` への POST リクエストを確認：

**Request Body：**
```json
{
  "userId": "xxx",
  "history": [...],
  "userText": "ユーザー入力",
  "context": {
    "interviewStep": "STEP2",
    "interview": {...}
  }
}
```

**Response：**
```json
{
  "reply": "ルナの返答テキスト[INTERVIEW_STEP:STEP2]...",
  "success": true,
  "provider": "GEMINI"
}
```

### 6. Consoleエラー確認

**期待：** `[Coach] ❌` で始まるエラーがない

**NGパターン例：**
```javascript
[Coach] ❌ API HTTP Error: 500
[Coach] ❌ API Returned Error: ...
❌ NGエラー：タグがユーザーに表示されている！
```

**OKパターン例：**
```javascript
[Coach] ✅ API Response: {reply: "...", success: true, provider: "GEMINI"}
[Coach] ✅ Success. Reply length: 120
```

---

## 📝 テスト結果レポート

### テスト実施ログテンプレート

```markdown
## 実施日時：2026-07-03

### テストパターン A：困り事あり → 解決成功 → 健康行動 → GROW

#### STEP1：ラポール構築
- [ ] 初期メッセージが表示される
- [ ] ユーザー入力「太郎です」に正常に応答
- [ ] 名前確認後、年齢・治療経過を聞く
- [ ] **コンソールエラー**：なし / あり（詳細：___）
- [ ] **localStorage保存**：✅ interviewStep = "STEP1"

#### STEP2：困り事ヒアリング
- [ ] 困り事有無を確認
- [ ] 「運動が続かない」の相談相手を聞く
- [ ] 親からのサポート内容を確認
- [ ] 対応方法と成功を確認
- [ ] **タグ表示**：なし / あり（タグ：___）
- [ ] **コンソールエラー**：なし / あり（詳細：___）

#### STEP3：不安確認
- [ ] 不安の有無を聞く
- [ ] ユーザーが「不安ない」で STEP4 へ移行
- [ ] **UIに副作用**：なし / あり（詳細：___）

#### STEP4：健康行動評価
- [ ] 健康行動のリスト化
- [ ] TTM段階：運動を「維持期」と判定
- [ ] 食事を「準備期」と判定
- [ ] 睡眠を「熟考期」と判定
- [ ] **localStorage保存**：✅ interview.healthBehaviors

#### STEP5：ターゲット選定
- [ ] 「食事」を変えたい行動として選択
- [ ] STEP6 へ移行
- [ ] **_coachState.interviewStep** = "STEP6"

#### STEP6：GROW コーチング
- [ ] Goal設定：「毎日、野菜とたんぱく質を意識した食事」
- [ ] Reality確認：「週3-4日、野菜は食べるが毎日ではない」
- [ ] Options探索：複数案を提示
- [ ] Will確認：「明日から朝の納豆ご飯から」
- [ ] 週目標が localStorage に保存
- [ ] **[STEP:G/R/O/W]タグ画面表示**：なし / あり
- [ ] **[GOAL:...]タグ画面表示**：なし / あり

#### Firestore 確認
- [ ] coach_sessions コレクション に新規レコード作成
- [ ] users ドキュメント に interview 更新
- [ ] interviewStep フィールド が STEP6 に更新

#### 再読み込みテスト
- [ ] F5でリロード
- [ ] 同じSTEPから再開
- [ ] 過去履歴が表示
- [ ] 中途データが復元

#### 総合評価
- **正常STEP**：STEP1 ～ STEP6
- **止まったSTEP**：なし / STEP__（理由：___）
- **コンソールエラー**：なし / あり（詳細：___）
- **修正必要項目**：なし / あり（詳細：___）
```

---

## 🔍 よくある問題と対処

### Q1：[INTERVIEW_STEP:STEP2] がユーザーに表示される

**原因**：`parseStepTag()` が呼ばれていない

**対処**：
```javascript
// console で確認
console.log('parseStepTag関数の存在：', typeof parseStepTag);
// AI返答に [INTERVIEW_STEP] タグが含まれているか確認
const resp = await callCoachProxy('テスト');
console.log('API返答生テキスト:', resp);
```

### Q2：interviewStep が localStorage に保存されない

**原因**：`saveCoachHistory()` が呼ばれていない

**対処**：
```javascript
// AI返答後に手動実行
saveCoachHistory();
console.log('保存後:', localStorage.getItem(INTERVIEW_STEP_KEY()));
```

### Q3：Firestore に interviewStep が保存されない

**原因**：`syncCoachToFirestore()` で新フィールドが含まれていない

**対処**：
- ai-provider.js の返答に [INTERVIEW_STEP:...] タグが含まれているか確認
- Network タブで POST `/api/gemini-coach` のレスポンスを確認

### Q4：STEP2 の分岐（困り事あり/なし）が機能しない

**原因**：AI がユーザーの回答から「あり」「なし」を判定できていない

**対処**：
```javascript
// AI システムプロンプトを確認
console.log('System Prompt includes STEP2:', 
  systemPrompt.includes('困り事の有無確認'));
```

---

## 🎯 テスト完了条件

✅ **全チェック項目が OK** の場合、テスト完了とします：

1. ✅ 12個の確認項目すべてで動作確認
2. ✅ 3パターン（A/B/C）すべてで実行
3. ✅ Consoleエラーなし
4. ✅ タグがユーザーに表示されない
5. ✅ localStorage と Firestore にデータが保存
6. ✅ ページ再読み込み後、データが復元
7. ✅ 既存機能（ログイン・キャラ表示・通常会話）に副作用なし

---

**テスト実施後、結果レポートを提出してください。**
