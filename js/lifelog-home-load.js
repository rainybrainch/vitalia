/**
 * Vitalia ライフログ - ホーム画面「今日の記録状況」読み込み
 * Phase B-1 実装
 */

/**
 * ホーム画面の「今日の記録状況」を読み込み・表示
 */
async function loadTodayStatus() {
  if (!window.vitaliaCurrentUser) {
    console.log('[Home] ユーザーなし、スキップ');
    return;
  }

  if (!window.vitaliaDb) {
    console.error('[Home] Firebase db が未初期化');
    return;
  }

  try {
    const diaryManager = new DiaryManager(window.vitaliaDb, window.vitaliaCurrentUser.uid);
    const todayEntry = await diaryManager.getTodayEntry();

    const statusContent = document.getElementById('today-status-content');
    if (!statusContent) {
      console.warn('[Home] today-status-content 要素が見つかりません');
      return;
    }

    if (todayEntry.exists) {
      const data = todayEntry.data;
      const journal = data.journal || {};

      // 過去データの欠損対応（null チェック）
      const mood = journal.mood ?? null;
      const condition = journal.condition ?? null;
      const exercise = journal.exercise?.minutes ?? null;
      const sleep = journal.sleep?.hours ?? null;
      const events = journal.events ?? '';
      const freeText = journal.freeText ?? '';

      let html = '<div class="status-items" style="display: flex; flex-direction: column; gap: 8px;">';

      if (mood) {
        html += `<div class="status-item" style="font-size: 0.85rem; color: var(--text);">💭 心の状態: <strong>${mood}</strong></div>`;
      }

      if (condition) {
        html += `<div class="status-item" style="font-size: 0.85rem; color: var(--text);">🏥 体調: <strong>${condition}</strong></div>`;
      }

      if (exercise !== null && exercise > 0) {
        html += `<div class="status-item" style="font-size: 0.85rem; color: var(--text);">🏃 運動: <strong>${exercise}分</strong></div>`;
      }

      if (sleep !== null && sleep > 0) {
        html += `<div class="status-item" style="font-size: 0.85rem; color: var(--text);">😴 睡眠: <strong>${sleep}時間</strong></div>`;
      }

      if (events) {
        const preview = events.substring(0, 60).replace(/\n/g, ' ');
        html += `<div class="status-item" style="font-size: 0.85rem; color: var(--text);">📝 出来事: <strong>${preview}${events.length > 60 ? '...' : ''}</strong></div>`;
      }

      html += '</div>';

      statusContent.innerHTML = html;
      console.log('[Home] 今日の記録を読み込み');
    } else {
      statusContent.innerHTML = '<p style="color: var(--muted); font-size: 0.85rem;">📋 本日の記録がありません</p>';
      console.log('[Home] 本日の記録なし');
    }
  } catch (error) {
    console.error('[Home] loadTodayStatus エラー発生:');
    console.error('  name:', error.name);
    console.error('  message:', error.message);
    console.error('  stack:', error.stack);
    console.error('  cause:', error.cause);
    console.error('  code:', error.code);

    // FetchError 特有の詳細情報
    if (error.name === 'FetchError') {
      console.error('=== FetchError 詳細情報 (lifelog-home-load) ===');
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
      console.error('=============================================');
    }

    console.error('  error全体:', error);
    console.dir(error);
    const statusContent = document.getElementById('today-status-content');
    if (statusContent) {
      statusContent.innerHTML = '<p style="color: var(--red); font-size: 0.85rem;">⚠️ エラーが発生しました</p>';
    }
  }
}

// DOMContentLoaded または スクリーン遷移時に実行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (window.vitaliaCurrentUser) {
      loadTodayStatus();
    }
  });
} else {
  if (window.vitaliaCurrentUser) {
    loadTodayStatus();
  }
}

// グローバル関数化
window.loadTodayStatus = loadTodayStatus;
