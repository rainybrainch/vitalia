/**
 * インタビューガイドV2 診断スクリプト
 *
 * 用途：ブラウザコンソール（F12）で以下をペースト＆実行
 *
 * copy & paste to console:
 * fetch('./INTERVIEW_V2_DIAGNOSTICS.js').then(r=>r.text()).then(eval)
 *
 * または直接ペーストしてフォローアップコマンドを実行
 */

console.log(`
╔════════════════════════════════════════════════════════════════╗
║        インタビューガイド V2 診断スクリプト                    ║
║          INTERVIEW_GUIDE_CHATBOT_V2 統合版                    ║
╚════════════════════════════════════════════════════════════════╝
`);

// ============================================================================
// 1. 基本状態チェック
// ============================================================================
console.group('🔍 1. 基本状態チェック');

const diagnostics = {
  timestamp: new Date().toISOString(),
  results: {},
  issues: [],
  warnings: []
};

// コーチ状態
const coachStateCheck = {
  exists: typeof _coachState !== 'undefined',
  interviewStep: _coachState?.interviewStep || 'N/A',
  historyLength: _coachState?.history?.length || 0,
  interviewDataLength: Object.keys(_coachState?.interview || {}).length,
  currentGrowStep: _coachState?.step || 'N/A'
};

console.log('_coachState:', coachStateCheck);
diagnostics.results.coachState = coachStateCheck;

if (!_coachState.interviewStep) {
  diagnostics.warnings.push('⚠️ _coachState.interviewStep が未設定');
}

if (!_coachState.interview) {
  diagnostics.warnings.push('⚠️ _coachState.interview が存在しない');
}

console.groupEnd();

// ============================================================================
// 2. LocalStorage チェック
// ============================================================================
console.group('💾 2. LocalStorage チェック');

const localStorageCheck = {
  interviewStepKey: INTERVIEW_STEP_KEY?.() || 'N/A',
  interviewDataKey: INTERVIEW_DATA_KEY?.() || 'N/A',
  interviewStepValue: localStorage.getItem(INTERVIEW_STEP_KEY?.() || ''),
  interviewDataValue: localStorage.getItem(INTERVIEW_DATA_KEY?.() || ''),
  coachHistoryLength: (() => {
    try {
      const h = JSON.parse(localStorage.getItem(COACH_HIST_KEY?.() || '[]'));
      return h?.length || 0;
    } catch (e) {
      return 'parse error';
    }
  })(),
  coachStepValue: localStorage.getItem(COACH_STEP_KEY?.() || '')
};

console.log('LocalStorage keys & values:', localStorageCheck);
diagnostics.results.localStorage = localStorageCheck;

if (!localStorageCheck.interviewStepValue) {
  diagnostics.warnings.push(`⚠️ LocalStorage に ${localStorageCheck.interviewStepKey} が未保存`);
}

console.groupEnd();

// ============================================================================
// 3. 会話表示チェック（タグ混入検出）
// ============================================================================
console.group('💬 3. 会話表示チェック（タグ混入検出）');

const chatBody = document.getElementById('coach-body');
if (chatBody) {
  const chatText = chatBody.innerText || '';
  const tagPatterns = [
    /\[INTERVIEW_STEP:[^\]]+\]/g,
    /\[STEP:[GROW]\]/g,
    /\[GOAL:[^\]]+\]/g,
    /\[INTERVIEW_DATA:{[^}]*}\]/g
  ];

  const foundTags = [];
  tagPatterns.forEach(pattern => {
    const matches = chatText.match(pattern);
    if (matches) {
      foundTags.push(...matches);
    }
  });

  if (foundTags.length > 0) {
    console.error('❌ NG：ユーザーに表示されるべきでないタグが見つかりました：', foundTags);
    diagnostics.issues.push(`タグ混入：${foundTags.join(', ')}`);
  } else {
    console.log('✅ OK：タグはユーザーに表示されていません');
  }

  console.log('Chat display preview (first 300 chars):', chatText.substring(0, 300));
  diagnostics.results.chatDisplay = {
    foundTags,
    previewLength: chatText.length,
    bubbleCount: document.querySelectorAll('.coach-bubble').length
  };
} else {
  diagnostics.warnings.push('⚠️ coach-body 要素が見つからない');
}

console.groupEnd();

// ============================================================================
// 4. API エンドポイントチェック
// ============================================================================
console.group('🌐 4. API エンドポイントチェック');

const apiCheck = {
  proxyUrl: COACH_PROXY_URL || 'N/A',
  isLocalhost: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
  expectedUrl: (() => {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:5001/api/gemini-coach';
    } else {
      return 'https://your-vercel-domain.vercel.app/api/gemini-coach';
    }
  })()
};

console.log('API Configuration:', apiCheck);
diagnostics.results.api = apiCheck;

if (apiCheck.proxyUrl !== apiCheck.expectedUrl) {
  diagnostics.warnings.push(`⚠️ API URL が期待と異なる：${apiCheck.proxyUrl}`);
}

console.groupEnd();

// ============================================================================
// 5. Firebase チェック
// ============================================================================
console.group('🔥 5. Firebase チェック');

const firebaseCheck = {
  authInitialized: typeof auth !== 'undefined',
  dbInitialized: typeof db !== 'undefined',
  uid: uid || 'guest',
  isLoggedIn: uid && uid !== 'guest'
};

console.log('Firebase status:', firebaseCheck);
diagnostics.results.firebase = firebaseCheck;

if (!firebaseCheck.isLoggedIn) {
  diagnostics.warnings.push('⚠️ ユーザーがログインしていない (Firestore同期は無効)');
}

console.groupEnd();

// ============================================================================
// 6. 関数存在チェック
// ============================================================================
console.group('⚙️ 6. 関数存在チェック');

const functionCheck = {
  loadCoachHistory: typeof loadCoachHistory === 'function',
  saveCoachHistory: typeof saveCoachHistory === 'function',
  parseStepTag: typeof parseStepTag === 'function',
  callCoachProxy: typeof callCoachProxy === 'function',
  syncCoachToFirestore: typeof syncCoachToFirestore === 'function',
  renderAllHistory: typeof renderAllHistory === 'function',
  renderCoachStep: typeof renderCoachStep === 'function'
};

console.log('Functions:', functionCheck);
diagnostics.results.functions = functionCheck;

const missingFunctions = Object.entries(functionCheck)
  .filter(([name, exists]) => !exists)
  .map(([name]) => name);

if (missingFunctions.length > 0) {
  diagnostics.issues.push(`関数未実装：${missingFunctions.join(', ')}`);
  console.error('❌ 以下の関数が定義されていません：', missingFunctions);
}

console.groupEnd();

// ============================================================================
// 7. インタビューデータの詳細
// ============================================================================
console.group('📋 7. インタビューデータの詳細');

try {
  const interviewData = JSON.parse(localStorage.getItem(INTERVIEW_DATA_KEY?.() || '{}'));
  console.log('Interview data structure:', {
    keys: Object.keys(interviewData),
    dataLength: JSON.stringify(interviewData).length,
    fullData: interviewData
  });
  diagnostics.results.interviewData = interviewData;
} catch (e) {
  console.warn('⚠️ インタビューデータの解析に失敗:', e.message);
  diagnostics.warnings.push(`Interview data parse error: ${e.message}`);
}

console.groupEnd();

// ============================================================================
// 8. STEP進行ログ
// ============================================================================
console.group('📍 8. STEP進行ログ');

const stepLog = {
  currentInterviewStep: _coachState.interviewStep,
  currentGrowStep: _coachState.step,
  conversationLength: _coachState.history.length,
  lastUserInput: _coachState.history[_coachState.history.length - 2]?.text || 'N/A',
  lastAIResponse: _coachState.history[_coachState.history.length - 1]?.text?.substring(0, 100) + '...' || 'N/A'
};

console.log('Step progress:', stepLog);
diagnostics.results.stepLog = stepLog;

console.groupEnd();

// ============================================================================
// 9. サマリー
// ============================================================================
console.group('📊 診断サマリー');

const summary = {
  timestamp: diagnostics.timestamp,
  totalIssues: diagnostics.issues.length,
  totalWarnings: diagnostics.warnings.length,
  issues: diagnostics.issues,
  warnings: diagnostics.warnings,
  verdict: (() => {
    if (diagnostics.issues.length > 0) {
      return '❌ 問題あり - 修正が必要です';
    } else if (diagnostics.warnings.length > 0) {
      return '⚠️ 注意あり - 確認をお勧めします';
    } else {
      return '✅ OK - 異常なし';
    }
  })()
};

console.log(summary);

// JSON形式でコピー可能な形式でもログ出力
console.log('=== 診断結果（JSON形式）===');
console.log(JSON.stringify(diagnostics, null, 2));

console.groupEnd();

// ============================================================================
// 10. 次のステップ提案
// ============================================================================
console.group('💡 次のステップ提案');

console.log(`
【テスト続行コマンド】

1️⃣ ユーザー入力をシミュレートして、次のAI応答を待つ：
   document.getElementById('coach-input').value = 'テスト入力';
   await sendCoachMessage();

2️⃣ 会話をリセット：
   resetCoachConversation();

3️⃣ 現在のステップ情報を表示：
   console.table({
     interviewStep: _coachState.interviewStep,
     growStep: _coachState.step,
     historyLength: _coachState.history.length,
     interviewKeys: Object.keys(_coachState.interview)
   });

4️⃣ LocalStorage を完全にクリア（テスト用）：
   localStorage.removeItem(INTERVIEW_STEP_KEY());
   localStorage.removeItem(INTERVIEW_DATA_KEY());
   localStorage.removeItem(COACH_HIST_KEY());
   location.reload();

5️⃣ 最新のAPI通信を確認：
   (ブラウザの Developer Tools → Network タブで
    /api/gemini-coach への POST をフィルタリング)

【問題が見つかった場合】
上記の診断結果（JSON形式）をコピーして、
開発者に提出してください。
`);

console.groupEnd();

// ============================================================================
// 11. API 通信テスト（オプション）
// ============================================================================
console.group('🌐 11. API 通信テスト（オプション）');

console.log(`
【手動 API テスト】

以下をコンソールで実行して、API が正常に機能するか確認：

const testPayload = {
  userId: uid || 'test-user',
  history: [{ role: 'user', text: '名前は太郎です' }],
  userText: 'テスト入力',
  context: { interviewStep: 'STEP1' }
};

fetch('${apiCheck.proxyUrl}', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testPayload)
})
.then(r => {
  console.log('HTTP Status:', r.status);
  return r.json();
})
.then(data => {
  console.log('API Response:', data);
  console.log('Reply length:', data.reply?.length || 'N/A');
  console.log('Has tags:', /\[INTERVIEW_STEP:|\\[STEP:|\\[GOAL:|\\[INTERVIEW_DATA:/.test(data.reply) ? '✅ Yes（タグあり）' : '❌ No（タグなし）');
})
.catch(e => console.error('API Error:', e.message));
`);

console.groupEnd();

// ============================================================================
console.log(`
╔════════════════════════════════════════════════════════════════╗
║                     診断完了                                  ║
║  結果は上記を参照してください。問題があれば修正が必要です。  ║
╚════════════════════════════════════════════════════════════════╝
`);

// グローバルに診断結果を保存（参照可能にするため）
window.interviewV2Diagnostics = diagnostics;
console.log('診断結果は window.interviewV2Diagnostics で参照可能です');
