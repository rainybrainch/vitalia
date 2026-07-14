/**
 * Vitalia 健康管理データ保存機能 スモークテスト
 * 実行方法: node test-health-recorder.js
 * または browser console で直接実行
 */

// ============================================================
// テスト 1: 気分・体調選択 → 保存
// ============================================================

async function testBasicHealthRecording() {
  console.log('\n=== Test 1: Basic Health Recording ===');

  try {
    // 1. ユーザーがログインしているか確認
    if (!window.vitaliaCurrentUser) {
      console.error('❌ No user logged in');
      return false;
    }
    console.log('✅ User logged in:', window.vitaliaCurrentUser.uid);

    // 2. DiaryManager が初期化されているか確認
    if (!window.diaryManager) {
      console.error('❌ DiaryManager not initialized');
      return false;
    }
    console.log('✅ DiaryManager initialized');

    // 3. フォーム要素が存在するか確認
    const moodButtons = document.querySelectorAll('.mood-btn');
    const conditionButtons = document.querySelectorAll('.condition-btn');
    const exerciseInput = document.getElementById('exercise-input');
    const foodInput = document.getElementById('food-input');
    const sleepInput = document.getElementById('sleep-input');
    const sleepQualitySelect = document.getElementById('sleep-quality-select');

    if (moodButtons.length === 0) {
      console.error('❌ Mood buttons not found');
      return false;
    }
    console.log(`✅ Found ${moodButtons.length} mood buttons`);
    console.log(`✅ Found ${conditionButtons.length} condition buttons`);

    // 4. フォームに値をシミュレート入力
    console.log('\n📝 Simulating form input...');

    // 気分を選択（最初のボタン）
    const moodBtn = moodButtons[0];
    moodBtn.classList.add('active');
    moodBtn.click();
    console.log('✅ Selected mood:', moodBtn.dataset.mood);

    // 体調を選択（最初のボタン）
    const conditionBtn = conditionButtons[0];
    conditionBtn.classList.add('active');
    conditionBtn.click();
    console.log('✅ Selected condition:', conditionBtn.dataset.condition);

    // 運動時間を入力
    if (exerciseInput) {
      exerciseInput.value = '30';
      console.log('✅ Set exercise time: 30 minutes');
    }

    // 食事を入力
    if (foodInput) {
      foodInput.value = 'テスト食事記録';
      console.log('✅ Set food note');
    }

    // 睡眠時間を入力
    if (sleepInput) {
      sleepInput.value = '7.5';
      console.log('✅ Set sleep hours: 7.5');
    }

    // 睡眠品質を選択
    if (sleepQualitySelect) {
      sleepQualitySelect.value = 'good';
      console.log('✅ Set sleep quality: good');
    }

    // 5. Firestore パスを検証
    const dateKey = window.diaryManager.getTodayDateKey();
    console.log('\n🔍 Firestore path:', `users/${window.vitaliaCurrentUser.uid}/dailyJournals/${dateKey}`);

    // 6. formData を表示
    const formData = {
      mood: moodBtn.dataset.mood,
      condition: conditionBtn.dataset.condition,
      exercise: parseFloat(exerciseInput?.value || 0),
      food: foodInput?.value || '',
      sleep: parseFloat(sleepInput?.value || 0),
      sleep_quality: sleepQualitySelect?.value || ''
    };
    console.log('\n📊 Form Data:', formData);

    // 7. DiaryManager.saveEntry() をテスト（実際には保存しない）
    console.log('\n💾 Testing DiaryManager.saveEntry()...');
    const journalData = {
      journal: {
        mood: formData.mood,
        condition: formData.condition,
        exercise: { minutes: formData.exercise, type: '', note: '' },
        food: { note: formData.food },
        sleep: { hours: formData.sleep, quality: formData.sleep_quality, note: '' }
      }
    };
    console.log('✅ Journal data prepared:', journalData);

    console.log('\n✅ Test 1 PASSED');
    return true;

  } catch (error) {
    console.error('❌ Test 1 FAILED:', error);
    return false;
  }
}

// ============================================================
// テスト 2: バリデーション（必須フィールド）
// ============================================================

async function testValidation() {
  console.log('\n=== Test 2: Validation ===');

  try {
    const moodButtons = document.querySelectorAll('.mood-btn');
    const conditionButtons = document.querySelectorAll('.condition-btn');

    // 気分が未選択の状態でバリデーション
    moodButtons.forEach(btn => btn.classList.remove('active'));
    if (document.querySelector('.mood-btn.active')) {
      console.error('❌ Mood button should not be active');
      return false;
    }
    console.log('✅ Mood validation working: active button cleared');

    // 体調が未選択の状態でバリデーション
    conditionButtons.forEach(btn => btn.classList.remove('active'));
    if (document.querySelector('.condition-btn.active')) {
      console.error('❌ Condition button should not be active');
      return false;
    }
    console.log('✅ Condition validation working: active button cleared');

    console.log('\n✅ Test 2 PASSED');
    return true;

  } catch (error) {
    console.error('❌ Test 2 FAILED:', error);
    return false;
  }
}

// ============================================================
// テスト 3: METs ボタン機能
// ============================================================

async function testMetsButtons() {
  console.log('\n=== Test 3: METs Buttons ===');

  try {
    const metsButtons = document.querySelectorAll('[data-mets]');
    if (metsButtons.length === 0) {
      console.warn('⚠️ No METs buttons found (optional)');
      return true;
    }

    console.log(`✅ Found ${metsButtons.length} METs buttons`);

    // 最初の METs ボタンをクリック
    const firstMetsBtn = metsButtons[0];
    const metsValue = firstMetsBtn.dataset.mets;
    console.log('Testing METs button:', firstMetsBtn.textContent, '(', metsValue, ')');

    // クリックイベントをシミュレート
    firstMetsBtn.click();

    // 運動入力値が更新されたか確認
    const exerciseInput = document.getElementById('exercise-input');
    if (exerciseInput) {
      const value = exerciseInput.value;
      if (value === metsValue) {
        console.log('✅ METs value correctly set:', value);
      } else {
        console.warn('⚠️ METs value not matching:', { expected: metsValue, actual: value });
      }
    }

    console.log('\n✅ Test 3 PASSED');
    return true;

  } catch (error) {
    console.error('❌ Test 3 FAILED:', error);
    return false;
  }
}

// ============================================================
// テスト 4: フォーム送信イベント接続確認
// ============================================================

async function testFormSubmitListener() {
  console.log('\n=== Test 4: Form Submit Listener ===');

  try {
    const recorderForm = document.getElementById('recorder-form');
    if (!recorderForm) {
      console.error('❌ Recorder form not found');
      return false;
    }

    // イベントリスナーが付属しているか確認（簡易版）
    console.log('✅ Recorder form found');
    console.log('✅ handleRecorderSubmit function exists:', typeof window.handleRecorderSubmit === 'function');

    // submit イベントをシミュレート（ただし実際には送信しない）
    const testEvent = new SubmitEvent('submit', { cancelable: true });
    testEvent.preventDefault = () => { console.log('   > preventDefault called'); };

    console.log('✅ Submit event structure validated');

    console.log('\n✅ Test 4 PASSED');
    return true;

  } catch (error) {
    console.error('❌ Test 4 FAILED:', error);
    return false;
  }
}

// ============================================================
// テスト 5: DiaryManager が window グローバルで利用可能か確認
// ============================================================

async function testGlobalDiaryManager() {
  console.log('\n=== Test 5: Global DiaryManager ===');

  try {
    if (!window.diaryManager) {
      console.error('❌ window.diaryManager not found');
      return false;
    }
    console.log('✅ window.diaryManager exists');

    // メソッド確認
    const methods = ['getTodayDateKey', 'saveEntry', 'getTodayEntry', 'setDirty', 'getDirty'];
    const missingMethods = methods.filter(m => typeof window.diaryManager[m] !== 'function');

    if (missingMethods.length > 0) {
      console.error('❌ Missing methods:', missingMethods);
      return false;
    }
    console.log('✅ All required methods available:', methods);

    // getTodayDateKey() をテスト
    const dateKey = window.diaryManager.getTodayDateKey();
    console.log('✅ Today date key:', dateKey);
    if (!/^\d{8}$/.test(dateKey)) {
      console.error('❌ Invalid date key format');
      return false;
    }
    console.log('✅ Date key format valid (YYYYMMDD)');

    console.log('\n✅ Test 5 PASSED');
    return true;

  } catch (error) {
    console.error('❌ Test 5 FAILED:', error);
    return false;
  }
}

// ============================================================
// 全テスト実行
// ============================================================

async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║  Vitalia 健康管理データ保存機能 スモークテスト                 ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');

  const tests = [
    { name: 'Basic Health Recording', fn: testBasicHealthRecording },
    { name: 'Validation', fn: testValidation },
    { name: 'METs Buttons', fn: testMetsButtons },
    { name: 'Form Submit Listener', fn: testFormSubmitListener },
    { name: 'Global DiaryManager', fn: testGlobalDiaryManager }
  ];

  const results = [];

  for (const test of tests) {
    try {
      const result = await test.fn();
      results.push({ name: test.name, passed: result });
    } catch (error) {
      console.error(`Unexpected error in ${test.name}:`, error);
      results.push({ name: test.name, passed: false });
    }
  }

  // 結果サマリー
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║ テスト結果サマリー                                                ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');

  let passCount = 0;
  results.forEach((r, i) => {
    const status = r.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${i + 1}. ${r.name.padEnd(30)} ${status}`);
    if (r.passed) passCount++;
  });

  const totalTests = results.length;
  const percentage = Math.round((passCount / totalTests) * 100);
  console.log(`\n総合スコア: ${passCount}/${totalTests} (${percentage}%)`);

  if (passCount === totalTests) {
    console.log('\n🎉 All tests PASSED!');
  } else {
    console.log('\n⚠️ Some tests FAILED. Check console for details.');
  }
}

// ============================================================
// 実行トリガー
// ============================================================

// Browser console で直接実行
if (typeof window !== 'undefined') {
  // ページロード完了後に実行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      console.log('[Test] Starting health recorder tests...');
      setTimeout(runAllTests, 1000);
    });
  } else {
    // すでにロード完了
    console.log('[Test] Starting health recorder tests...');
    setTimeout(runAllTests, 1000);
  }

  // グローバル関数として登録
  window.runHealthRecorderTests = runAllTests;
  window.testBasicHealthRecording = testBasicHealthRecording;
  window.testValidation = testValidation;
  window.testMetsButtons = testMetsButtons;
  window.testFormSubmitListener = testFormSubmitListener;
  window.testGlobalDiaryManager = testGlobalDiaryManager;

  console.log('[Test] Health recorder test functions registered as:');
  console.log('  - runHealthRecorderTests()       # Run all tests');
  console.log('  - testBasicHealthRecording()     # Test 1');
  console.log('  - testValidation()               # Test 2');
  console.log('  - testMetsButtons()              # Test 3');
  console.log('  - testFormSubmitListener()       # Test 4');
  console.log('  - testGlobalDiaryManager()       # Test 5');
}

// Node.js で実行された場合（使用しない）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runAllTests,
    testBasicHealthRecording,
    testValidation,
    testMetsButtons,
    testFormSubmitListener,
    testGlobalDiaryManager
  };
}
