# テスト実行用コンソールコマンド集

**ブラウザコンソール（F12）でペースト＆実行可能なコマンド集**

---

## 📍 テスト開始前

### 1. 環境チェック

```javascript
console.log('=== 環境チェック ===');
console.log('ページURL:', window.location.href);
console.log('ホスト:', window.location.hostname);
console.log('API Endpoint:', COACH_PROXY_URL);
console.log('UID:', uid || 'guest');
console.log('_coachState存在:', typeof _coachState !== 'undefined');
console.log('関数群：');
console.log('  - loadCoachHistory:', typeof loadCoachHistory === 'function' ? '✅' : '❌');
console.log('  - saveCoachHistory:', typeof saveCoachHistory === 'function' ? '✅' : '❌');
console.log('  - parseStepTag:', typeof parseStepTag === 'function' ? '✅' : '❌');
console.log('  - callCoachProxy:', typeof callCoachProxy === 'function' ? '✅' : '❌');
```

### 2. 診断スクリプト実行（推奨）

```javascript
fetch('INTERVIEW_V2_DIAGNOSTICS.js').then(r=>r.text()).then(eval);
```

---

## 🧪 パターン A/B/C テスト実行中

### A. 現在のSTEP確認

```javascript
console.log('現在のSTEP:', {
  interviewStep: _coachState.interviewStep,
  growStep: _coachState.step,
  historyLength: _coachState.history.length
});
```

### B. AIからの最新返答確認

```javascript
const lastAI = _coachState.history[_coachState.history.length - 1];
console.log('最新AI返答:', lastAI?.text);
```

### C. タグが含まれているか確認（AI返答）

```javascript
const lastAI = _coachState.history[_coachState.history.length - 1];
const reply = lastAI?.text || '';
const hasTags = /\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(reply);
console.log('AI返答にタグ含有:', hasTags ? '⚠️ YES（内部用）' : '✅ NO');
console.log('AI返答テキスト:', reply.substring(0, 200));
```

### D. ユーザーに表示されている内容確認

```javascript
const chatText = document.getElementById('coach-body').innerText;
const displayHasTags = /\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(chatText);
console.log('表示テキストにタグ混入:', displayHasTags ? '❌ YES（BUG）' : '✅ NO（OK）');
console.log('表示テキストプレビュー（最後500文字）:', chatText.substring(chatText.length - 500));
```

### E. インタビューデータ確認

```javascript
console.log('_coachState.interview:', JSON.stringify(_coachState.interview, null, 2));
```

### F. LocalStorage確認

```javascript
console.log('=== LocalStorage ===');
console.log('STEP key:', INTERVIEW_STEP_KEY());
console.log('STEP value:', localStorage.getItem(INTERVIEW_STEP_KEY()));
console.log('DATA key:', INTERVIEW_DATA_KEY());
const dataStr = localStorage.getItem(INTERVIEW_DATA_KEY());
try {
  console.log('DATA value:', JSON.stringify(JSON.parse(dataStr || '{}'), null, 2));
} catch (e) {
  console.log('DATA value (parse error):', dataStr);
}
```

### G. API 通信確認（Network タブ見ながら）

```javascript
// Network タブで POST /api/gemini-coach を確認
// Request Payload に以下が含まれているか確認
console.log('期待される Request Payload:');
console.log({
  userId: uid,
  history: '...',
  userText: '最新入力テキスト',
  context: {
    interviewStep: _coachState.interviewStep,
    interview: _coachState.interview
  }
});

// Response に以下が含まれているか確認
console.log('期待される Response:');
console.log({
  reply: 'ルナの返答テキスト',
  success: true,
  provider: 'GEMINI'
});
```

---

## 🔍 各STEP確認用コマンド

### STEP1確認

```javascript
console.log('=== STEP1: ラポール構築 ===');
console.log('期待: interviewStep = STEP1');
console.log('実際:', _coachState.interviewStep);
console.log('AI発話例: 「お名前を教えてもらってもいいですか？」');
console.log('チェック:');
console.log('  - [ ] 初期メッセージが表示される');
console.log('  - [ ] プリセット候補が表示されない');
console.log('  - [ ] コンソールエラーがない');
```

### STEP2確認

```javascript
console.log('=== STEP2: 困り事ヒアリング ===');
console.log('期待: interviewStep = STEP2');
console.log('実際:', _coachState.interviewStep);
console.log('分岐確認:');
console.log('  A. 困り事「あり」 → サポート詳細へ');
console.log('  B. 困り事「なし」 → STEP3へ');
console.log('チェック:');
console.log('  - [ ] 困り事の有無を聞く');
console.log('  - [ ] 困りごと内容を聞く');
console.log('  - [ ] 相談相手を聞く');
console.log('  - [ ] サポート内容を確認');
console.log('  - [ ] 対応方法と成否を聞く');
```

### STEP3確認

```javascript
console.log('=== STEP3: 不安・心配事確認 ===');
console.log('期待: interviewStep = STEP3');
console.log('実際:', _coachState.interviewStep);
console.log('チェック:');
console.log('  - [ ] 不安の有無を聞く');
console.log('  - [ ] 不安「あり」の場合、内容を詳述');
console.log('  - [ ] 相談状況を確認');
```

### STEP4確認

```javascript
console.log('=== STEP4: 健康行動評価 + TTM段階判定 ===');
console.log('期待: interviewStep = STEP4');
console.log('実際:', _coachState.interviewStep);
console.log('TTM段階判定:');
console.log('  ① 前熟考期: 6ヶ月以内に開始予定なし');
console.log('  ② 熟考期: 半年以内に開始予定');
console.log('  ③ 準備期: 1ヶ月以内に開始予定');
console.log('  ④ 実行期: 開始6ヶ月未満');
console.log('  ⑤ 維持期: 6ヶ月以上継続');
console.log('チェック:');
console.log('  - [ ] 健康行動のリスト化');
console.log('  - [ ] 各行動の TTM 段階判定');
console.log('  - [ ] interview.healthBehaviors に保存');
```

### STEP5確認

```javascript
console.log('=== STEP5: 行動変容ターゲット選定 ===');
console.log('期待: interviewStep = STEP5');
console.log('実際:', _coachState.interviewStep);
console.log('チェック:');
console.log('  - [ ] 「変えたい行動」を1つ選ぶ');
console.log('  - [ ] ユーザー主導で選定（医者の指導ではなく）');
console.log('  - [ ] STEP6へ移行');
```

### STEP6確認（GROW）

```javascript
console.log('=== STEP6: GROW コーチング ===');
console.log('期待: interviewStep = STEP6');
console.log('実際:', _coachState.interviewStep);
console.log('GROW段階進行:');
console.log('  G (Goal):', _coachState.step === 'G' ? '✅ 現在地' : _coachState.step);
console.log('  R (Reality):', _coachState.step === 'R' ? '✅ 現在地' : 'future');
console.log('  O (Options):', _coachState.step === 'O' ? '✅ 現在地' : 'future');
console.log('  W (Will):', _coachState.step === 'W' ? '✅ 現在地' : 'future');
console.log('チェック:');
console.log('  - [ ] Goal（目標設定）を聞く');
console.log('  - [ ] Reality（現状把握）を聞く');
console.log('  - [ ] Options（選択肢探索）を聞く');
console.log('  - [ ] Will（意思・行動計画）を聞く');
console.log('  - [ ] 週目標が localStorage に保存');
```

---

## ✅ 各テストパターン完了後

### パターンA完了チェック

```javascript
console.log('=== パターンA完了確認 ===');
console.log('✓ STEP1 → STEP2 → STEP3 → STEP4 → STEP5 → STEP6 が進んだか');
console.log('✓ STEP2で「成功」分岐が動いたか');
console.log('✓ STEP6で GROW（G→R→O→W）が進んだか');
console.log('✓ 週目標:', localStorage.getItem(`vc_goal_${uid}_${weekKey()}`));
console.log('✓ interview:', _coachState.interview);
```

### パターンB完了チェック

```javascript
console.log('=== パターンB完了確認 ===');
console.log('✓ STEP2で「失敗」分岐が動いたか');
console.log('✓ 失敗理由を聞いたか');
console.log('✓ 改善策を提案したか');
console.log('✓ その後 STEP3 → STEP6 へ進んだか');
console.log('✓ interview.failureReason:', _coachState.interview.failureReason);
```

### パターンC完了チェック

```javascript
console.log('=== パターンC完了確認 ===');
console.log('✓ STEP2「困り事なし」で STEP3 へスキップしたか');
console.log('✓ STEP3「不安なし」で STEP4 へスキップしたか');
console.log('✓ STEP4 → STEP5 → STEP6 へ正常に進んだか');
```

---

## 🔄 ページ再読み込みテスト

### 再読み込み前（テスト中のどのSTEPでも実行可）

```javascript
console.log('=== 再読み込み前の状態保存 ===');
const preReloadState = {
  interviewStep: _coachState.interviewStep,
  historyLength: _coachState.history.length,
  interview: JSON.parse(JSON.stringify(_coachState.interview))
};
console.log('保存:', JSON.stringify(preReloadState, null, 2));
```

### 再読み込み後

**F5 キー押下 → ページ再読み込み**

```javascript
console.log('=== 再読み込み後の状態確認 ===');
console.log('STEP復元:', _coachState.interviewStep);
console.log('履歴復元:', _coachState.history.length, 'items');
console.log('データ復元:', JSON.stringify(_coachState.interview, null, 2));
console.log('Chat表示:', document.getElementById('coach-body').innerText.substring(0, 300));

// 比較
console.log('STEP変わってないか:', preReloadState.interviewStep === _coachState.interviewStep ? '✅' : '❌');
console.log('履歴変わってないか:', preReloadState.historyLength === _coachState.history.length ? '✅' : '❌');
console.log('データ変わってないか:', JSON.stringify(preReloadState.interview) === JSON.stringify(_coachState.interview) ? '✅' : '❌');
```

---

## 🐛 エラー検出

### エラー監視（テスト中、常時チェック）

```javascript
// コンソールにこれらが出ていないか確認
console.log('=== エラー検出リスト ===');
console.log('以下のいずれかが出ていたら NG：');
console.log('❌ [Coach] ❌ API HTTP Error:');
console.log('❌ Uncaught TypeError');
console.log('❌ Cannot read property');
console.log('❌ undefined is not a function');
console.log('❌ ReferenceError');
console.log('❌ SyntaxError');
console.log('⚠️ Warning は OK');
```

### API エラー詳細確認

```javascript
// API 呼び出し時のエラーを詳細に見る
// Network タブで POST /api/gemini-coach を選択
// Response タブ でエラー内容を確認
console.log('API呼び出しエラー確認:');
console.log('1. Network タブを開く');
console.log('2. POST /api/gemini-coach をクリック');
console.log('3. Status コード を確認（200=OK, 400-599=NG）');
console.log('4. Response タブ でエラーメッセージ確認');
console.log('5. Request タブ でペイロード確認');
```

---

## 📊 テスト終了時の最終確認

### 全体サマリー出力

```javascript
console.log(`
╔════════════════════════════════════════════════════════════════╗
║                   テスト完了サマリー                          ║
╚════════════════════════════════════════════════════════════════╝

【STEP進行】
- 最終STEP: ${_coachState.interviewStep}
- 会話ターン数: ${_coachState.history.length}
- GROW段階: ${_coachState.step}

【データ保存】
- LocalStorage STEP: ${localStorage.getItem(INTERVIEW_STEP_KEY())}
- LocalStorage 数: ${localStorage.getItem(INTERVIEW_DATA_KEY())?.length || 0} bytes
- 週目標: ${localStorage.getItem(`vc_goal_${uid}_${weekKey()}`)?.substring(0, 50) || 'なし'}

【UI確認】
- Chat表示バブル数: ${document.querySelectorAll('.coach-bubble').length}
- タグ混入: ${/\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(document.getElementById('coach-body').innerText) ? '❌ YES（BUG）' : '✅ NO（OK）'}

【総合判定】
${_coachState.interviewStep === 'STEP6' && _coachState.step === 'W' ? '✅ STEP1-STEP6完走' : '⚠️ 途中段階'}
${localStorage.getItem(INTERVIEW_STEP_KEY()) ? '✅ LocalStorage保存' : '❌ 未保存'}
${/\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(document.getElementById('coach-body').innerText) ? '❌ タグ混入あり' : '✅ タグなし'}

`);
```

### Firestore 保存確認用

```javascript
console.log(`
【Firestore確認手順】
1. https://console.firebase.google.com へアクセス
2. プロジェクト「shonigann」を選択
3. Firestore Database → Collections
4. coach_sessions コレクション内の最新ドキュメントを確認
5. 以下フィールドの存在を確認：
   ✓ uid
   ✓ interviewStep (STEP1-STEP6)
   ✓ interview (JSON)
   ✓ step (G/R/O/W)
   ✓ user_text
   ✓ luna_text
   ✓ ts (タイムスタンプ)
6. users ドキュメント → 以下フィールド確認：
   ✓ interview (最新データ)
   ✓ interviewStep (現在のSTEP)
   ✓ lastCoachUpdate (更新時刻)
`);
```

---

## 💡 トラブルシューティング用コマンド

### API エンドポイント再確認

```javascript
console.log('API設定確認:', {
  proxyUrl: COACH_PROXY_URL,
  hostname: window.location.hostname,
  isLocalhost: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
  expectedUrl: window.location.hostname === 'localhost' ? 'http://localhost:5001/api/gemini-coach' : 'Vercel URL'
});
```

### LocalStorage 完全クリア（テストリセット用）

```javascript
// ⚠️ 過去のデータをすべて削除（テスト再スタート時のみ）
if(confirm('LocalStorageをクリアしますか？ (過去データが消えます)')) {
  localStorage.removeItem(INTERVIEW_STEP_KEY());
  localStorage.removeItem(INTERVIEW_DATA_KEY());
  localStorage.removeItem(COACH_HIST_KEY());
  localStorage.removeItem(COACH_STEP_KEY());
  console.log('✅ クリア完了。ページをリロードしてください。');
  location.reload();
}
```

### 会話をリセット（LunaChatのみ）

```javascript
// Lunaの会話履歴のみリセット（ページリロードなし）
if(confirm('Lunaとの会話をリセットしますか？')) {
  resetCoachConversation();
  console.log('✅ リセット完了');
}
```

---

## 🎯 問題が見つかった場合の報告用

```javascript
// 以下をまとめてコピーして報告
console.log(`
【問題報告テンプレート】

発生STEP: STEP__
症状: _______________
ユーザー入力: _______________
AI返答: _______________
コンソールエラー:
${console.log_buffer || '（上記のコンソール履歴を参照）'}

再現手順:
1. ___
2. ___
3. ___

環境:
- ブラウザ: ___
- OS: ___
- URL: ${window.location.href}

診断結果:
${JSON.stringify(window.interviewV2Diagnostics, null, 2).substring(0, 500)}...
`);

// 診断結果をコピー用に
copy(JSON.stringify(window.interviewV2Diagnostics, null, 2));
console.log('✅ 診断結果をクリップボードにコピーしました');
```

---

**テスト実行中は上記コマンドを随時実行して、データが正しく保存・進行しているか確認してください。**
