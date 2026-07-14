/**
 * test-mets.js
 * METs 実装テスト
 */

// DiaryManager をインポート
const DiaryManager = require('./diary-manager.js');

// ダミー Firestore オブジェクト
const dummyDb = {};

// テスト実行
async function testMETs() {
  console.log('\n========================================');
  console.log('METs 消費カロリー計算テスト');
  console.log('========================================\n');

  // DiaryManager インスタンス作成
  const diaryManager = new DiaryManager(dummyDb, 'test_user');

  // テストケース
  const testCases = [
    {
      name: '3 METs, 60kg, 30分',
      mets: 3,
      weight: 60,
      minutes: 30,
      expected: 94.5
    },
    {
      name: '6 METs, 50kg, 60分',
      mets: 6,
      weight: 50,
      minutes: 60,
      expected: 315
    },
    {
      name: '3.5 METs, 60kg, 30分（ウォーキング）',
      mets: 3.5,
      weight: 60,
      minutes: 30,
      expected: 110.3
    },
    {
      name: '7.0 METs, 60kg, 30分（ジョギング）',
      mets: 7.0,
      weight: 60,
      minutes: 30,
      expected: 220.5
    },
    {
      name: '運動時間 0 分',
      mets: 5,
      weight: 60,
      minutes: 0,
      expected: 0
    },
    {
      name: '体重未入力',
      mets: 5,
      weight: null,
      minutes: 30,
      expected: null
    },
    {
      name: 'METs 未選択',
      mets: null,
      weight: 60,
      minutes: 30,
      expected: null
    },
    {
      name: 'METs 0',
      mets: 0,
      weight: 60,
      minutes: 30,
      expected: null
    },
    {
      name: '体重 0',
      mets: 5,
      weight: 0,
      minutes: 30,
      expected: null
    },
    {
      name: '時間マイナス値',
      mets: 5,
      weight: 60,
      minutes: -10,
      expected: null
    }
  ];

  // テスト実行
  let passCount = 0;
  let failCount = 0;

  console.log('【テストケース実行】\n');

  testCases.forEach((test, index) => {
    const result = diaryManager.calculateCaloriesBurned(test.mets, test.weight, test.minutes);

    // パスチェック
    let pass = false;
    if (result === null && test.expected === null) {
      pass = true;
    } else if (result !== null && test.expected !== null) {
      // 浮動小数点数比較（誤差許容）
      pass = Math.abs(result - test.expected) < 0.01;
    }

    if (pass) {
      console.log(`✅ [${index + 1}] ${test.name}`);
      console.log(`   入力: METs=${test.mets}, 体重=${test.weight}kg, 時間=${test.minutes}分`);
      console.log(`   結果: ${result !== null ? result.toFixed(1) : 'null'} kcal (期待: ${test.expected !== null ? test.expected.toFixed(1) : 'null'} kcal)`);
      passCount++;
    } else {
      console.log(`❌ [${index + 1}] ${test.name}`);
      console.log(`   入力: METs=${test.mets}, 体重=${test.weight}kg, 時間=${test.minutes}分`);
      console.log(`   結果: ${result !== null ? result.toFixed(1) : 'null'} kcal`);
      console.log(`   期待: ${test.expected !== null ? test.expected.toFixed(1) : 'null'} kcal`);
      failCount++;
    }
    console.log('');
  });

  // サマリー
  console.log('========================================');
  console.log('【テスト結果】');
  console.log('========================================\n');
  console.log(`成功: ${passCount}/${testCases.length}`);
  console.log(`失敗: ${failCount}/${testCases.length}`);
  console.log(`成功率: ${((passCount / testCases.length) * 100).toFixed(1)}%\n`);

  // スキーマテスト
  console.log('========================================');
  console.log('【スキーマテスト】');
  console.log('========================================\n');

  const emptyEntry = diaryManager.createEmptyEntry();
  const exercise = emptyEntry.journal.exercise;

  console.log('Exercise スキーマ:');
  console.log(`  metsValue: ${exercise.metsValue} (期待: null)`);
  console.log(`  exerciseMinutes: ${exercise.exerciseMinutes} (期待: 0)`);
  console.log(`  bodyWeightKg: ${exercise.bodyWeightKg} (期待: null)`);
  console.log(`  caloriesBurned: ${exercise.caloriesBurned} (期待: null)`);
  console.log(`  exerciseIntensityLabel: "${exercise.exerciseIntensityLabel}" (期待: "")`);
  console.log(`  note: "${exercise.note}" (期待: "")`);

  const schemaValid =
    exercise.metsValue === null &&
    exercise.exerciseMinutes === 0 &&
    exercise.bodyWeightKg === null &&
    exercise.caloriesBurned === null &&
    exercise.exerciseIntensityLabel === '' &&
    exercise.note === '';

  console.log(`\n${schemaValid ? '✅' : '❌'} スキーマチェック: ${schemaValid ? 'OK' : 'NG'}\n`);

  // 最終結果
  console.log('========================================');
  console.log('【最終結果】');
  console.log('========================================\n');

  if (failCount === 0 && schemaValid) {
    console.log('✅ PASS: すべてのテストに合格しました\n');
    process.exit(0);
  } else {
    console.log('❌ FAIL: テストに失敗しました\n');
    process.exit(1);
  }
}

// テスト実行
testMETs().catch(error => {
  console.error('[FATAL]', error);
  process.exit(1);
});
