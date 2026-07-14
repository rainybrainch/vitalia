/**
 * Vitalia ライフログ - カレンダー画面月間記録読み込み
 * Phase B-1 実装
 */

/**
 * カレンダー画面の月間記録を一括取得・マーク表示（N+1 排除）
 */
async function loadCalendarRecords() {
  if (!window.vitaliaCurrentUser) {
    console.log('[Calendar] ユーザーなし、スキップ');
    return;
  }

  if (!window.calendarMonth) {
    console.warn('[Calendar] calendarMonth が未初期化');
    return;
  }

  if (!window.vitaliaDb) {
    console.error('[Calendar] Firebase db が未初期化');
    return;
  }

  try {
    const diaryManager = new DiaryManager(window.vitaliaDb, window.vitaliaCurrentUser.uid);
    const year = window.calendarMonth.getFullYear();
    const month = window.calendarMonth.getMonth() + 1; // JavaScript は 0-11、Firestore 用に 1-12 に変換

    // 月間データを 1 回のクエリで取得（N+1 排除）
    const entriesMap = await diaryManager.getEntriesByMonth(year, month);

    if (entriesMap.size === 0) {
      console.log(`[Calendar] ${year}-${month} の記録なし`);
      return;
    }

    // カレンダーの各日付にマークを適用
    entriesMap.forEach((data, dateKey) => {
      const dateCell = document.querySelector(`[data-date="${dateKey}"]`);
      if (dateCell) {
        // has-log クラスを追加（CSS で既に定義）
        dateCell.classList.add('has-log');

        // ツールチップを追加
        const journal = data.journal || {};
        const mood = journal.mood || '記録あり';
        dateCell.title = `${mood}`;

        // クリック時に詳細表示へ
        if (!dateCell.dataset.hasClickListener) {
          dateCell.addEventListener('click', () => {
            console.log(`[Calendar] クリック: ${dateKey}`);
            if (typeof showDetailModal === 'function') {
              showDetailModal(dateKey, data);
            } else {
              alert(`${dateKey}: 記録があります\n詳細表示は Phase B で実装されます`);
            }
          });
          dateCell.dataset.hasClickListener = 'true';
        }
      }
    });

    console.log(`[Calendar] ${entriesMap.size} 件の記録をマーク (${year}-${month})`);
  } catch (error) {
    console.error('[Calendar] loadCalendarRecords エラー発生:');
    console.error('  year:', year);
    console.error('  month:', month);
    console.error('  name:', error.name);
    console.error('  message:', error.message);
    console.error('  stack:', error.stack);
    console.error('  cause:', error.cause);
    console.error('  code:', error.code);

    // FetchError 特有の詳細情報
    if (error.name === 'FetchError') {
      console.error('=== FetchError 詳細情報 (calendar-load) ===');
      console.error('  url:', error.url);
      console.error('  status:', error.status);
      console.error('  statusCode:', error.statusCode);
      console.error('  errno:', error.errno);
      console.error('  syscall:', error.syscall);
      console.error('  address:', error.address);
      console.error('  port:', error.port);
      if (error.cause) {
        console.error('--- Cause チェーン ---');
        console.error('  cause.name:', error.cause.name);
        console.error('  cause.message:', error.cause.message);
        console.error('  cause.code:', error.cause.code);
        console.error('  cause.errno:', error.cause.errno);
        console.error('  cause.syscall:', error.cause.syscall);
      }
      console.error('=========================================');
    }

    console.error('  error全体:', error);
    console.dir(error);
  }
}

/**
 * カレンダー月移動時に記録を再読込
 */
async function refreshCalendarRecords() {
  try {
    // 既存マークをクリア
    document.querySelectorAll('.calendar-date.has-log').forEach(cell => {
      cell.classList.remove('has-log');
      cell.title = '';
    });

    // 新しい月のデータを読み込み
    await loadCalendarRecords();
  } catch (error) {
    console.error('[Calendar] refreshCalendarRecords エラー発生:');
    console.error('  name:', error.name);
    console.error('  message:', error.message);
    console.error('  stack:', error.stack);
    console.error('  cause:', error.cause);
    console.error('  code:', error.code);

    // FetchError 特有の詳細情報
    if (error.name === 'FetchError') {
      console.error('=== FetchError 詳細情報 (calendar-refresh) ===');
      console.error('  url:', error.url);
      console.error('  status:', error.status);
      console.error('  statusCode:', error.statusCode);
      console.error('  errno:', error.errno);
      console.error('  syscall:', error.syscall);
      console.error('  address:', error.address);
      console.error('  port:', error.port);
      if (error.cause) {
        console.error('--- Cause チェーン ---');
        console.error('  cause.name:', error.cause.name);
        console.error('  cause.message:', error.cause.message);
        console.error('  cause.code:', error.cause.code);
        console.error('  cause.errno:', error.cause.errno);
        console.error('  cause.syscall:', error.cause.syscall);
      }
      console.error('============================================');
    }

    console.error('  error全体:', error);
    console.dir(error);
  }
}

// ✅ High 6: 初期化フラグで二重登録を排除
let calendarInitialized = false;

/**
 * カレンダー初期化（一度だけ実行）
 */
function initCalendar() {
  if (calendarInitialized) {
    console.log('[Calendar] カレンダーは既に初期化済み、スキップ');
    return;
  }

  calendarInitialized = true;

  // ① 初期読み込み
  if (window.vitaliaCurrentUser) {
    setTimeout(() => {
      loadCalendarRecords();
    }, 100);
  }

  // ② 月移動ボタンのイベント登録
  const prevBtn = document.getElementById('prev-month-btn');
  const nextBtn = document.getElementById('next-month-btn');

  if (prevBtn && nextBtn) {
    // 既存のイベントを保持しつつ、新しいハンドラを追加
    const originalPrevClick = prevBtn.onclick;
    const originalNextClick = nextBtn.onclick;

    prevBtn.addEventListener('click', async (e) => {
      if (originalPrevClick) {
        originalPrevClick.call(prevBtn, e);
      }
      // renderCalendar() の後に読み込み
      setTimeout(() => {
        refreshCalendarRecords();
      }, 50);
    });

    nextBtn.addEventListener('click', async (e) => {
      if (originalNextClick) {
        originalNextClick.call(nextBtn, e);
      }
      setTimeout(() => {
        refreshCalendarRecords();
      }, 50);
    });

    console.log('[Calendar] 月移動イベント登録完了');
  } else {
    console.warn('[Calendar] prev/next ボタンが見つかりません');
  }
}

// DOMContentLoaded 後に初期化（二重登録排除）
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCalendar);
} else {
  initCalendar();
}

// グローバル関数化（再初期化用）
window.initCalendar = initCalendar;

// グローバル関数化
window.loadCalendarRecords = loadCalendarRecords;
window.refreshCalendarRecords = refreshCalendarRecords;
