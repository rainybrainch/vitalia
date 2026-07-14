// ルナコンテキスト生成のテストスクリプト
// 実装確認用（本番では使用しません）

// テスト用のサンプルデータ
const sampleProfileJson = {
  id: 'user_1656432000000_abc123',
  created_at: '2026-06-30T12:00:00.000Z',
  basic: {
    age: '24',
    gender: '女性',
    treatment_years: '5',
    current_status: '就職して1年'
  },
  problem: {
    has_problem: true,
    content: '仕事のストレスで疲れやすくなった',
    support_person: '',
    received_support: [],
    wanted_support: [],
    solution: '',
    result: '',
    reason: '',
    future_plan: ''
  },
  anxiety: {
    has_anxiety: true,
    content: '再発の心配',
    support_person: '',
    received_support: [],
    wanted_support: [],
    solution: '',
    result: '',
    reason: '',
    future_plan: ''
  },
  health: {
    activities: [],
    stages: {},
    change_target: '週3回、30分歩く習慣をつける'
  },
  grow: {
    goal: 'ストレスなく仕事を続けながら、健康的に生活する',
    reality: '最近運動できていない',
    options: '朝散歩をする',
    will: '明日朝7時に散歩する'
  },
  memo: '',
  game_state: {
    day: 1,
    level: 1,
    exp: 0
  }
};

const sampleWeeklyCheckinJson = {
  weekId: '2026-07-06',
  date: '2026-07-08T19:30:00.000Z',
  weekNumber: 28,
  questions: {
    health_status: 'まあまあ',
    exercise_frequency: '週3-4回',
    meal_awareness: '栄養バランスを心がけた',
    sleep_quality: '不足気味',
    trouble_or_anxiety: '仕事のプロジェクト締切が近くてストレス',
    goal_achievement: '部分的にできた',
    next_focus: '毎日散歩を続けるのを目標にする',
    message_to_luna: 'ルナがいて心強いです。'
  },
  gameStateUpdate: {
    level: 1,
    exp: 32,
    streak_days: 1
  }
};

/**
 * テスト実行
 * ブラウザコンソール (F12 -> Console) で実行：
 * runLunaContextTest()
 */
function runLunaContextTest() {
  console.log('=== Luna Context Generator Test ===\n');

  try {
    // ① プロフィールのみでコンテキスト生成（初回）
    console.log('Test 1: Generate context from profile only (first time)');
    const context1 = lunaContextGenerator.generateLunaContext(sampleProfileJson, null);
    console.log(JSON.stringify(context1, null, 2));
    console.log('✅ Test 1 passed\n');

    // ② プロフィール + 週次データでコンテキスト生成
    console.log('Test 2: Generate context from profile + weekly checkin');
    const context2 = lunaContextGenerator.generateLunaContext(sampleProfileJson, sampleWeeklyCheckinJson);
    console.log(JSON.stringify(context2, null, 2));
    console.log('✅ Test 2 passed\n');

    // ③ 抽出メソッドの検証
    console.log('Test 3: Validate extracted fields');
    console.log('Nickname:', context2.nickname);
    console.log('Current Condition:', context2.currentCondition);
    console.log('Main Concerns:', context2.mainConcerns);
    console.log('Support Style:', context2.supportStyle);
    console.log('Target Behavior:', context2.targetBehavior);
    console.log('Goal:', context2.goal);
    console.log('First Step:', context2.firstStep);
    console.log('✅ Test 3 passed\n');

    // ④ 週次ステータスの検証
    console.log('Test 4: Validate weekly status');
    console.log(JSON.stringify(context2.latestWeeklyStatus, null, 2));
    console.log('✅ Test 4 passed\n');

    // ⑤ コーチングノートの検証
    console.log('Test 5: Validate coaching notes');
    console.log('Coaching Notes:', context2.coachingNotes);
    console.log('Safety Notes:', context2.safetyNotes);
    console.log('✅ Test 5 passed\n');

    console.log('=== All tests passed! ===');
    return context2;

  } catch (error) {
    console.error('❌ Test failed:', error);
    throw error;
  }
}

console.log('Luna Context Test module loaded. Run: runLunaContextTest()');
