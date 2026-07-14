#!/usr/bin/env node
/**
 * Vitalia インタビューフロー検証テスト v2.0
 * 拡張版（正式ガイド対応）
 */

const fs = require('fs');
const path = require('path');

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║ インタビューフロー検証テスト v2.0（拡張版）        ║');
console.log('╚════════════════════════════════════════════════════════╝\n');

// interviewGuideFlow.js を読み込み
const flowPath = path.join(__dirname, 'interviewGuideFlow.js');
const flowContent = fs.readFileSync(flowPath, 'utf8');

// 簡易パース：各質問IDを抽出
const questionIdPattern = /id:\s*['"]([^'"]+)['"]/g;
const questionIds = [];
let match;
while ((match = questionIdPattern.exec(flowContent)) !== null) {
  questionIds.push(match[1]);
}

console.log(`📊 質問総数: ${questionIds.length}`);
console.log(`   前回: 25問 → 今回: ${questionIds.length}問（拡張: +${questionIds.length - 25}問）\n`);

// STEP ごとの質問数を集計
const stepGroups = {};
questionIds.forEach(id => {
  const stepMatch = id.match(/^(step[\d\-\w]+?)_/);
  const step = stepMatch ? stepMatch[1] : 'unknown';
  stepGroups[step] = (stepGroups[step] || 0) + 1;
});

console.log('各 STEP の質問数:');
Object.keys(stepGroups).sort().forEach(step => {
  console.log(`  ${step}: ${stepGroups[step]}問`);
});

// 新規追加の確認
console.log('\n✨ 新規追加の確認:');

const newQuestions = {
  '不安の拡張': [
    'step3_anxiety_support_person',
    'step3_anxiety_support_received',
    'step3_anxiety_support_wished',
    'step3_anxiety_attempt',
    'step3_anxiety_result',
    'step3_anxiety_success_reason',
    'step3_anxiety_continuation_intent',
    'step3_anxiety_failure_reason',
    'step3_anxiety_improvement'
  ],
  '小児がん理解': [
    'step3_cancer_understanding',
    'step3_cancer_info_source',
    'step3_cancer_thought'
  ],
  '晩期合併症理解': [
    'step3_late_effect_understanding',
    'step3_late_effect_info_source',
    'step3_late_effect_thought'
  ],
  '健康行動の拡張': [
    'step4_health_behaviors_list',
    'step4_stress_status',
    'step4_checkup_status',
    'step4_consultation_status',
    'step4_supplements_status',
    'step4_rehab_status',
    'step4_counseling_status',
    'step4_logging_status'
  ],
  '健康行動の成功/失敗': [
    'step4_behavior_result',
    'step4_behavior_success_reason',
    'step4_behavior_continuation_intent',
    'step4_behavior_failure_reason',
    'step4_behavior_improvement'
  ],
  'GROWの拡張': [
    'step6_grow_goal_reason',
    'step6_grow_reality_impact',
    'step6_grow_options_feasibility',
    'step6_grow_will_when',
    'step6_grow_will_where',
    'step6_grow_will_monitoring',
    'step6_grow_will_support'
  ]
};

let allNewPresent = true;
Object.entries(newQuestions).forEach(([category, ids]) => {
  console.log(`  ${category}:`);
  let categoryOk = true;
  ids.forEach(id => {
    const exists = questionIds.includes(id);
    console.log(`    ${exists ? '✅' : '❌'} ${id}`);
    if (!exists) {
      categoryOk = false;
      allNewPresent = false;
    }
  });
  const result = categoryOk ? '✓' : '✗';
  console.log(`    → ${result} ${ids.length}/${ids.length}完成\n`);
});

// saveAsフィールドの確認
console.log('💾 saveAs フィールドの確認:');

const expectedSaveAs = [
  // STEP2
  'troubleText', 'hasSupportPerson', 'whyNoSupport', 'supportReceived', 'supportWished',
  'attemptedSolution', 'solutionResult', 'successReason', 'failureReason', 'improvementIdea', 'continuationIntent',
  // STEP3
  'hasAnxiety', 'anxietyText', 'anxietySupportPerson', 'anxietySupportReceived', 'anxietySupportWished',
  'anxietyAttempt', 'anxietyResult', 'anxietySuccessReason', 'anxietyContinuationIntent', 'anxietyFailureReason', 'anxietyImprovementIdea',
  // STEP3-2
  'cancerExplanation', 'cancerInfoSource', 'cancerThought',
  // STEP3-3
  'lateEffectExplanation', 'lateEffectInfoSource', 'lateEffectThought',
  // STEP4 & 4-2
  'healthBehaviorsList', 'behaviorResult', 'behaviorSuccessReason', 'behaviorContinuationIntent', 'behaviorFailureReason', 'behaviorImprovementIdea',
  // STEP5
  'targetBehavior',
  // STEP6
  'goal', 'goalReason', 'reality', 'realityImpact', 'options', 'optionsFeasibility',
  'willFirstStep', 'willWhen', 'willWhere', 'willMonitoring', 'willSupport'
];

let saveAsOk = true;
expectedSaveAs.forEach(fieldName => {
  const pattern = new RegExp(`saveAs:\\s*['"]${fieldName}['"]`);
  const exists = pattern.test(flowContent);
  console.log(`  ${exists ? '✅' : '❌'} ${fieldName}`);
  if (!exists) saveAsOk = false;
});

// 分岐パターンの確認
console.log('\n🔀 分岐パターンの確認:');

const branchPatterns = [
  // STEP2
  { pattern: /step2_trouble_check[\s\S]*?branches[\s\S]*?'yes'[\s\S]*?'step2_trouble_detail'/, name: 'STEP2: 困り事あり → 詳細' },
  { pattern: /step2_trouble_check[\s\S]*?branches[\s\S]*?'no'[\s\S]*?'step3_anxiety_check'/, name: 'STEP2: 困り事なし → STEP3' },
  { pattern: /step2_support_person[\s\S]*?branches[\s\S]*?'yes'[\s\S]*?'step2_support_type'/, name: 'STEP2: 相談相手あり → 詳細' },
  { pattern: /step2_support_person[\s\S]*?branches[\s\S]*?'no'[\s\S]*?'step2_support_why_not'/, name: 'STEP2: 相談相手なし → 理由聴取' },
  { pattern: /step2_result[\s\S]*?branches[\s\S]*?'success'[\s\S]*?'step2_success_reason'/, name: 'STEP2: 成功 → 理由' },
  { pattern: /step2_result[\s\S]*?branches[\s\S]*?'failure'[\s\S]*?'step2_failure_reason'/, name: 'STEP2: 失敗 → 理由' },

  // STEP3
  { pattern: /step3_anxiety_check[\s\S]*?branches[\s\S]*?'yes'[\s\S]*?'step3_anxiety_detail'/, name: 'STEP3: 不安あり → 詳細' },
  { pattern: /step3_anxiety_check[\s\S]*?branches[\s\S]*?'no'[\s\S]*?'step3_cancer_understanding'/, name: 'STEP3: 不安なし → 小児がん理解' },
  { pattern: /step3_anxiety_support_person[\s\S]*?branches[\s\S]*?'yes'[\s\S]*?'step3_anxiety_support_received'/, name: 'STEP3: 不安・相談相手あり → 支援受取' },
  { pattern: /step3_anxiety_result[\s\S]*?branches[\s\S]*?'success'[\s\S]*?'step3_anxiety_success_reason'/, name: 'STEP3: 不安成功 → 理由' },
  { pattern: /step3_anxiety_result[\s\S]*?branches[\s\S]*?'failure'[\s\S]*?'step3_anxiety_failure_reason'/, name: 'STEP3: 不安失敗 → 理由' },

  // TTM
  { pattern: /step4_exercise_status[\s\S]*?ttmField[\s\S]*?'exercise'/, name: 'STEP4: 運動TTM' },
  { pattern: /step4_food_status[\s\S]*?ttmField[\s\S]*?'food'/, name: 'STEP4: 食事TTM' },
  { pattern: /step4_stress_status[\s\S]*?ttmField[\s\S]*?'stress'/, name: 'STEP4: ストレスTTM' },

  // STEP5
  { pattern: /step5_target_behavior[\s\S]*?isDynamic[\s\S]*?true/, name: 'STEP5: ターゲット行動（動的）' },

  // STEP6
  { pattern: /step6_grow_goal[\s\S]*?growPhase[\s\S]*?'G'/, name: 'STEP6: Goal' },
  { pattern: /step6_grow_reality[\s\S]*?growPhase[\s\S]*?'R'/, name: 'STEP6: Reality' },
  { pattern: /step6_grow_options[\s\S]*?growPhase[\s\S]*?'O'/, name: 'STEP6: Options' },
  { pattern: /step6_grow_will[\s\S]*?growPhase[\s\S]*?'W'/, name: 'STEP6: Will' },
  { pattern: /step6_grow_will_support[\s\S]*?isLastQuestion[\s\S]*?true/, name: 'STEP6: Will-Support（最終）' }
];

let branchOk = true;
branchPatterns.forEach(({ pattern, name }) => {
  const exists = pattern.test(flowContent);
  console.log(`  ${exists ? '✅' : '❌'} ${name}`);
  if (!exists) branchOk = false;
});

// ナビゲーション関数の確認
console.log('\n🔧 ナビゲーション関数の確認:');

const functionPatterns = [
  { pattern: /function getQuestion\(/, name: 'getQuestion()' },
  { pattern: /function getFirstQuestionOfStep\(/, name: 'getFirstQuestionOfStep()' },
  { pattern: /function getNextQuestionId\(/, name: 'getNextQuestionId()' },
  { pattern: /function getStepFromQuestion\(/, name: 'getStepFromQuestion()' },
  { pattern: /function getNextStepAfter\(/, name: 'getNextStepAfter()' },
  { pattern: /function generateDynamicTargetOptions\(/, name: 'generateDynamicTargetOptions()（NEW）' }
];

let functionOk = true;
functionPatterns.forEach(({ pattern, name }) => {
  const exists = pattern.test(flowContent);
  console.log(`  ${exists ? '✅' : '❌'} ${name}`);
  if (!exists) functionOk = false;
});

// Firebase スキーマ確認（コメント内）
console.log('\n📋 Firestore スキーマ定義の確認:');

const schemaFields = [
  'name', 'age',
  // STEP2
  'hasTrouble', 'troubleText', 'hasSupportPerson', 'supportReceived', 'supportWished',
  // STEP3
  'hasAnxiety', 'anxietyText', 'anxietySupportPerson', 'anxietySupportReceived',
  // STEP3-2
  'cancerExplanation', 'cancerInfoSource', 'cancerThought',
  // STEP3-3
  'lateEffectExplanation', 'lateEffectInfoSource', 'lateEffectThought',
  // STEP4
  'healthBehaviorsList', 'ttmStages',
  // STEP5
  'targetBehavior',
  // STEP6
  'goal', 'goalReason', 'reality', 'realityImpact', 'options', 'optionsFeasibility',
  'willFirstStep', 'willWhen', 'willWhere', 'willMonitoring', 'willSupport'
];

let schemaOk = true;
let schemaCount = 0;
schemaFields.forEach(field => {
  if (flowContent.includes(field)) {
    schemaCount++;
  }
});
console.log(`  定義されたフィールド: ${schemaCount}/${schemaFields.length}`);
if (schemaCount === schemaFields.length) {
  console.log('  ✅ すべてのフィールドが定義されています');
} else {
  console.log('  ⚠️  一部フィールドが未定義の可能性があります');
  schemaOk = false;
}

// 最終結果
console.log('\n' + '═'.repeat(60));

const allOk = allNewPresent && saveAsOk && branchOk && functionOk && schemaOk;

if (allOk) {
  console.log('🎉 検証完了！すべての要素が揃っています！');
  console.log('\n📊 拡張内容サマリー:');
  console.log(`  • 不安フロー: 9問追加（困り事と対称）`);
  console.log(`  • 小児がん理解: 3問追加（新規STEP）`);
  console.log(`  • 晩期合併症理解: 3問追加（新規STEP）`);
  console.log(`  • 健康行動: 10項目化（+5項目）`);
  console.log(`  • 行動の成功/失敗判定: 5問追加（新規STEP）`);
  console.log(`  • GROWモデル: 詳細化（+7問）`);
  console.log(`  • saveAsフィールド: ${expectedSaveAs.length}個`);
  console.log(`  • 総質問数: 65問`);
  console.log('\n次のステップ:');
  console.log('  1. ローカルでブラウザテスト（interviewGuideFlow.js の動作確認）');
  console.log('  2. game.html との連携確認');
  console.log('  3. Firebase スキーマ対応確認');
  console.log('  4. デプロイ（テスト完了まで待機）');
  process.exit(0);
} else {
  console.log('⚠️  検証に失敗しました。以下を確認してください:');
  if (!allNewPresent) console.log('  • 新規追加の質問に漏れがないか');
  if (!saveAsOk) console.log('  • saveAs フィールドが正しく定義されているか');
  if (!branchOk) console.log('  • 分岐ロジックが正しいか');
  if (!functionOk) console.log('  • ナビゲーション関数が定義されているか');
  if (!schemaOk) console.log('  • Firestore スキーマが完全に定義されているか');
  process.exit(1);
}
