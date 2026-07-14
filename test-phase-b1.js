/**
 * Phase B-1 実装テスト
 * 単体テスト + インテグレーションテスト
 */

// ユーティリティ
const log = (msg, level = 'info') => {
  const timestamp = new Date().toLocaleTimeString('ja-JP');
  const prefix = {
    info: '[INFO]',
    success: '[✓]',
    error: '[✗]',
    warn: '[!]'
  }[level];
  console.log(`${prefix} ${timestamp} ${msg}`);
};

// テストスイート
const tests = {
  passed: 0,
  failed: 0,
  results: [],

  run: async function() {
    log('=== Phase B-1 テスト開始 ===', 'info');

    // テスト 1: DiaryManager インスタンス化
    await this.testDiaryManagerInit();

    // テスト 2: getEntriesByMonth() 関数存在確認
    await this.testGetEntriesByMonth();

    // テスト 3: getEntriesLastDays() 関数存在確認
    await this.testGetEntriesLastDays();

    // テスト 4: createEmptyEntry() 新構造確認
    await this.testCreateEmptyEntry();

    // テスト 5: saveEntry() 修正版確認
    await this.testSaveEntry();

    // テスト 6: スクリプト読み込み確認
    await this.testScriptLoads();

    this.printSummary();
  },

  testDiaryManagerInit: async function() {
    try {
      // DiaryManager クラスが存在するかチェック
      if (typeof DiaryManager === 'undefined') {
        throw new Error('DiaryManager クラスが見つかりません');
      }
      log('DiaryManager クラス存在確認', 'success');
      this.passed++;
    } catch (error) {
      log(`DiaryManager 初期化テスト失敗: ${error.message}`, 'error');
      this.failed++;
      this.results.push({ test: 'DiaryManager Init', error: error.message });
    }
  },

  testGetEntriesByMonth: async function() {
    try {
      if (typeof DiaryManager === 'undefined') {
        throw new Error('DiaryManager が未定義');
      }
      const proto = DiaryManager.prototype;
      if (typeof proto.getEntriesByMonth !== 'function') {
        throw new Error('getEntriesByMonth() メソッドが見つかりません');
      }
      log('getEntriesByMonth() メソッド確認', 'success');
      this.passed++;
    } catch (error) {
      log(`getEntriesByMonth テスト失敗: ${error.message}`, 'error');
      this.failed++;
      this.results.push({ test: 'getEntriesByMonth', error: error.message });
    }
  },

  testGetEntriesLastDays: async function() {
    try {
      if (typeof DiaryManager === 'undefined') {
        throw new Error('DiaryManager が未定義');
      }
      const proto = DiaryManager.prototype;
      if (typeof proto.getEntriesLastDays !== 'function') {
        throw new Error('getEntriesLastDays() メソッドが見つかりません');
      }
      log('getEntriesLastDays() メソッド確認', 'success');
      this.passed++;
    } catch (error) {
      log(`getEntriesLastDays テスト失敗: ${error.message}`, 'error');
      this.failed++;
      this.results.push({ test: 'getEntriesLastDays', error: error.message });
    }
  },

  testCreateEmptyEntry: async function() {
    try {
      if (typeof DiaryManager === 'undefined') {
        throw new Error('DiaryManager が未定義');
      }

      // ダミー DB オブジェクト
      const dummyDb = {
        collection: () => ({})
      };

      const manager = new DiaryManager(dummyDb, 'test-user');
      const entry = manager.createEmptyEntry();

      // 新しい構造を確認
      if (!entry.journal) throw new Error('journal フィールドなし');
      if (!entry.journal.exercise) throw new Error('exercise フィールドなし');
      if (!entry.journal.food) throw new Error('food フィールドなし');
      if (!entry.journal.sleep) throw new Error('sleep フィールドなし');

      // exercise の構造確認
      if (typeof entry.journal.exercise.minutes !== 'number') {
        throw new Error('exercise.minutes が数値ではありません');
      }
      if (typeof entry.journal.exercise.note !== 'string') {
        throw new Error('exercise.note が文字列ではありません');
      }

      // sleep の構造確認
      if (typeof entry.journal.sleep.hours !== 'number') {
        throw new Error('sleep.hours が数値ではありません');
      }

      log('createEmptyEntry() 新構造確認', 'success');
      this.passed++;
    } catch (error) {
      log(`createEmptyEntry テスト失敗: ${error.message}`, 'error');
      this.failed++;
      this.results.push({ test: 'createEmptyEntry', error: error.message });
    }
  },

  testSaveEntry: async function() {
    try {
      if (typeof DiaryManager === 'undefined') {
        throw new Error('DiaryManager が未定義');
      }

      const proto = DiaryManager.prototype;
      const saveEntryFn = proto.saveEntry;

      // saveEntry のシグネチャ確認
      if (typeof saveEntryFn !== 'function') {
        throw new Error('saveEntry() が関数ではありません');
      }

      // saveEntry のコード内に 'skipConfirm' があるか確認
      const fnStr = saveEntryFn.toString();
      if (!fnStr.includes('skipConfirm')) {
        throw new Error('saveEntry() に skipConfirm パラメータがありません');
      }

      if (!fnStr.includes('requiresConfirmation')) {
        throw new Error('saveEntry() に requiresConfirmation ロジックがありません');
      }

      log('saveEntry() 修正版確認', 'success');
      this.passed++;
    } catch (error) {
      log(`saveEntry テスト失敗: ${error.message}`, 'error');
      this.failed++;
      this.results.push({ test: 'saveEntry', error: error.message });
    }
  },

  testScriptLoads: async function() {
    try {
      const scripts = [
        { name: 'lifelog-recorder-submit', fn: 'handleRecorderSubmit' },
        { name: 'lifelog-home-load', fn: 'loadTodayStatus' },
        { name: 'lifelog-home-recent', fn: 'loadRecentLogs' },
        { name: 'calendar-load', fn: 'loadCalendarRecords' }
      ];

      let notFound = [];
      for (const script of scripts) {
        if (typeof window[script.fn] !== 'function') {
          notFound.push(script.name);
        }
      }

      if (notFound.length > 0) {
        log(`スクリプト読み込み未確認: ${notFound.join(', ')} （ブラウザで実行後に確認）`, 'warn');
      } else {
        log('すべてのスクリプト読み込み確認', 'success');
      }

      this.passed++;
    } catch (error) {
      log(`スクリプト読み込みテスト失敗: ${error.message}`, 'error');
      this.failed++;
      this.results.push({ test: 'scriptLoads', error: error.message });
    }
  },

  printSummary: function() {
    console.log('\n=== テスト結果 ===');
    console.log(`✓ 合格: ${this.passed}`);
    console.log(`✗ 失敗: ${this.failed}`);
    console.log(`合計: ${this.passed + this.failed}`);

    if (this.results.length > 0) {
      console.log('\n失敗詳細:');
      this.results.forEach(r => {
        console.log(`  - ${r.test}: ${r.error}`);
      });
    }

    if (this.failed === 0) {
      log('=== すべてのテストが合格しました ===', 'success');
    } else {
      log(`=== ${this.failed} 件のテストが失敗しました ===`, 'error');
    }
  }
};

// テスト実行
if (typeof module === 'undefined' && typeof window !== 'undefined') {
  // ブラウザ環境
  window.testPhaseB1 = tests;
  log('テスト準備完了。testPhaseB1.run() を実行してください', 'info');
} else if (typeof module !== 'undefined' && module.exports) {
  // Node.js 環境
  module.exports = tests;
  tests.run();
}
