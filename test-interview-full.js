#!/usr/bin/env node
/**
 * Vitalia インタビュー総合テスト
 * 全分岐・保存・復元をローカルで検証
 */

const fs = require('fs');
const path = require('path');

// ========== テスト対象データ読み込み ==========

const flowPath = path.join(__dirname, 'interviewGuideFlow.js');
const flowContent = fs.readFileSync(flowPath, 'utf8');

// INTERVIEW_GUIDE_FLOW を抽出
const flowMatch = flowContent.match(/const INTERVIEW_GUIDE_FLOW = \{[\s\S]*?\n\};/);
if (!flowMatch) {
  console.error('❌ INTERVIEW_GUIDE_FLOW を抽出できませんでした');
  process.exit(1);
}

// eval で読み込み（安全でない方法だが、テスト用）
eval(flowMatch[0]);

// ========== テスト実行 ==========

let passCount = 0;
let failCount = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passCount++;
  } catch (e) {
    console.error(`❌ ${name}`);
    console.error(`   ${e.message}`);
    failCount++;
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

console.log('╔════════════════════════════════════════╗');
console.log('║ Vitalia インタビュー総合テスト      ║');
console.log('╚════════════════════════════════════════╝\n');

// ========== テストケース ==========

// テスト1: STEP1 ラポール
test('STEP1: ラポール構築の質問が存在', () => {
  const step1 = INTERVIEW_GUIDE_FLOW.STEP1;
  assert(step1, 'STEP1 が定義されていない');
  assert(step1.questions.length >= 2, 'STEP1 の質問数が不足');
  assert(step1.questions[0].id === 'step1_name', '最初の質問は step1_name');
});

// テスト2: STEP2 困り事あり分岐
test('STEP2: 困り事あり分岐が存在', () => {
  const step2 = INTERVIEW_GUIDE_FLOW.STEP2;
  const troubleCheck = step2.questions.find(q => q.id === 'step2_trouble_check');
  assert(troubleCheck, 'step2_trouble_check が存在しない');
  assert(troubleCheck.branches.yes === 'step2_trouble_detail', '困り事ありの遷移先が不正');
  assert(troubleCheck.branches.no === 'step3_anxiety_check', '困り事なしの遷移先が不正');
});

// テスト3: STEP2 相談相手あり分岐
test('STEP2: 相談相手あり分岐が存在', () => {
  const step2 = INTERVIEW_GUIDE_FLOW.STEP2;
  const supportPerson = step2.questions.find(q => q.id === 'step2_support_person');
  assert(supportPerson, 'step2_support_person が存在しない');
  assert(supportPerson.branches.yes === 'step2_support_type', '相談相手ありの遷移先が不正');
  assert(supportPerson.branches.no === 'step2_support_why_not', '相談相手なしの遷移先が不正');
});

// テスト4: STEP2 「相談相手なし」時の質問
test('STEP2: 相談相手なし時の質問が存在', () => {
  const step2 = INTERVIEW_GUIDE_FLOW.STEP2;
  const whyNotSupport = step2.questions.find(q => q.id === 'step2_support_why_not');
  assert(whyNotSupport, 'step2_support_why_not が存在しない');
  assert(whyNotSupport.type === 'text_input', 'step2_support_why_not は text_input');
  assert(whyNotSupport.nextQuestion === 'step2_support_wish', '次の質問が正しい');
  assert(whyNotSupport.saveAs === 'whyNoSupport', 'saveAs が正しい');
});

// テスト5: STEP2 解決の成否分岐
test('STEP2: 成功/失敗分岐が存在', () => {
  const step2 = INTERVIEW_GUIDE_FLOW.STEP2;
  const resultQ = step2.questions.find(q => q.id === 'step2_result');
  assert(resultQ, 'step2_result が存在しない');
  assert(resultQ.branches.success === 'step2_success_reason', '成功分岐が不正');
  assert(resultQ.branches.failure === 'step2_failure_reason', '失敗分岐が不正');
});

// テスト6: STEP3 不安あり分岐
test('STEP3: 不安あり/なし分岐が存在', () => {
  const step3 = INTERVIEW_GUIDE_FLOW.STEP3;
  const anxietyCheck = step3.questions.find(q => q.id === 'step3_anxiety_check');
  assert(anxietyCheck, 'step3_anxiety_check が存在しない');
  assert(anxietyCheck.branches.yes === 'step3_anxiety_detail', '不安ありの遷移先が不正');
  assert(anxietyCheck.branches.no === 'step4_health_behavior', '不安なしの遷移先が不正');
});

// テスト7: STEP4 TTM段階の選択肢
test('STEP4: 運動のTTM選択肢が存在', () => {
  const step4 = INTERVIEW_GUIDE_FLOW.STEP4;
  const exercise = step4.questions.find(q => q.id === 'step4_exercise_status');
  assert(exercise, 'step4_exercise_status が存在しない');
  assert(exercise.options.length === 5, 'TTM段階は5つ');
  assert(exercise.ttmField === 'exercise', 'ttmField が正しい');
  const stages = exercise.options.map(o => o.value);
  assert(stages.includes('maintenance'), 'maintenance が存在');
  assert(stages.includes('pre_contemplation'), 'pre_contemplation が存在');
});

// テスト8: STEP5 ターゲット行動選択
test('STEP5: ターゲット行動選択が存在', () => {
  const step5 = INTERVIEW_GUIDE_FLOW.STEP5;
  const target = step5.questions.find(q => q.id === 'step5_target_behavior');
  assert(target, 'step5_target_behavior が存在しない');
  assert(target.type === 'choice', 'choice 型');
  assert(target.options.length === 3, '3つの選択肢（運動・食事・睡眠）');
  assert(target.saveAs === 'targetBehavior', 'saveAs が正しい');
});

// テスト9: STEP6 GROW モデル
test('STEP6: GROW（Goal/Reality/Options/Will）が存在', () => {
  const step6 = INTERVIEW_GUIDE_FLOW.STEP6;
  assert(step6.questions.length === 4, 'GROW は4ステップ');

  const goal = step6.questions[0];
  assert(goal.id === 'step6_grow_goal', 'Goal が最初');
  assert(goal.growPhase === 'G', 'growPhase が G');

  const reality = step6.questions[1];
  assert(reality.id === 'step6_grow_reality', 'Reality が2番目');
  assert(reality.growPhase === 'R', 'growPhase が R');

  const options = step6.questions[2];
  assert(options.id === 'step6_grow_options', 'Options が3番目');
  assert(options.growPhase === 'O', 'growPhase が O');

  const will = step6.questions[3];
  assert(will.id === 'step6_grow_will', 'Will が4番目');
  assert(will.growPhase === 'W', 'growPhase が W');
  assert(will.isLastQuestion === true, '最後の質問フラグが立っている');
});

// テスト10: 全STEPが存在
test('全STEPが定義されている', () => {
  const requiredSteps = ['STEP1', 'STEP2', 'STEP3', 'STEP4', 'STEP5', 'STEP6'];
  requiredSteps.forEach(step => {
    assert(INTERVIEW_GUIDE_FLOW[step], `${step} が定義されていない`);
  });
});

// テスト11: navigateFlow ヘルパー関数
test('getNextQuestionId ヘルパーが利用可能', () => {
  const step2 = INTERVIEW_GUIDE_FLOW.STEP2;
  const supportPerson = step2.questions.find(q => q.id === 'step2_support_person');

  // branches で定義されている質問
  function getNextQuestionId(currentQuestion, answerValue) {
    if (currentQuestion.branches) {
      return currentQuestion.branches[answerValue] || currentQuestion.nextQuestion;
    }
    return currentQuestion.nextQuestion;
  }

  const nextYes = getNextQuestionId(supportPerson, 'yes');
  const nextNo = getNextQuestionId(supportPerson, 'no');

  assert(nextYes === 'step2_support_type', 'yes 分岐が正しい');
  assert(nextNo === 'step2_support_why_not', 'no 分岐が正しい');
});

// テスト12: 選択肢の型チェック
test('すべての選択肢にラベル・バリューがある', () => {
  for (const [stepKey, stepData] of Object.entries(INTERVIEW_GUIDE_FLOW)) {
    stepData.questions.forEach(q => {
      if (q.type === 'choice' || q.type === 'checkbox') {
        q.options.forEach(opt => {
          assert(opt.label, `${q.id} の選択肢にラベルがない`);
          assert(opt.value !== undefined, `${q.id} の選択肢にバリューがない`);
        });
      }
    });
  }
});

// テスト13: saveAs フィールド検証
test('重要な質問に saveAs が設定されている', () => {
  const criticalQuestions = [
    'step1_name',
    'step2_trouble_detail',
    'step2_support_person',
    'step2_support_why_not',
    'step2_attempt',
    'step2_result',
    'step2_success_reason',
    'step2_failure_reason',
    'step2_improvement',
    'step3_anxiety_check',
    'step3_anxiety_detail',
    'step3_anxiety_shared',
    'step5_target_behavior',
    'step6_grow_goal',
    'step6_grow_reality',
    'step6_grow_options',
    'step6_grow_will'
  ];

  for (const qId of criticalQuestions) {
    let found = false;
    for (const [stepKey, stepData] of Object.entries(INTERVIEW_GUIDE_FLOW)) {
      const q = stepData.questions.find(q => q.id === qId);
      if (q && q.saveAs) {
        found = true;
        break;
      }
    }
    assert(found, `${qId} に saveAs が設定されていない`);
  }
});

// テスト14: フロー完全性（全質問が到達可能か）
test('すべての質問が到達可能', () => {
  const allQuestionIds = new Set();
  const allQuestions = {};

  for (const [stepKey, stepData] of Object.entries(INTERVIEW_GUIDE_FLOW)) {
    stepData.questions.forEach(q => {
      allQuestionIds.add(q.id);
      allQuestions[q.id] = q;
    });
  }

  // 最初の質問から始まる
  let reachable = new Set(['step1_name']);
  let queue = ['step1_name'];

  while (queue.length > 0) {
    const qId = queue.shift();
    const q = allQuestions[qId];

    if (!q) continue;

    // 次の質問を追加
    if (q.nextQuestion && !reachable.has(q.nextQuestion)) {
      reachable.add(q.nextQuestion);
      queue.push(q.nextQuestion);
    }

    // ブランチの先も追加
    if (q.branches) {
      Object.values(q.branches).forEach(branchId => {
        if (!reachable.has(branchId)) {
          reachable.add(branchId);
          queue.push(branchId);
        }
      });
    }
  }

  const unreachable = Array.from(allQuestionIds).filter(id => !reachable.has(id));
  assert(unreachable.length === 0, `到達不可能な質問: ${unreachable.join(', ')}`);
});

// テスト15: 最後の質問の確認
test('STEP6 が最後で isLastQuestion が設定されている', () => {
  const willQ = INTERVIEW_GUIDE_FLOW.STEP6.questions.find(q => q.id === 'step6_grow_will');
  assert(willQ.isLastQuestion === true, 'isLastQuestion フラグが立っている');
  assert(willQ.nextQuestion === null || willQ.nextQuestion === undefined, 'nextQuestion が null');
});

// ========== 結果出力 ==========

console.log(`\n╔════════════════════════════════════════╗`);
console.log(`║ テスト結果                            ║`);
console.log(`╠════════════════════════════════════════╣`);
console.log(`║ ✅ 成功: ${passCount.toString().padStart(3, ' ')}                         ║`);
console.log(`║ ❌ 失敗: ${failCount.toString().padStart(3, ' ')}                         ║`);
console.log(`╠════════════════════════════════════════╣`);

if (failCount === 0) {
  console.log(`║ 🎉 すべてのテストに合格しました！  ║`);
  console.log(`╚════════════════════════════════════════╝`);
  process.exit(0);
} else {
  console.log(`║ ⚠️  テスト失敗あり                    ║`);
  console.log(`╚════════════════════════════════════════╝`);
  process.exit(1);
}
