/**
 * Vitalia ライフログ - ホーム画面「最近のライフログ」読み込み
 * Phase B-1 実装
 */

/**
 * ホーム画面「最近のライフログ」を一括取得・表示（N+1 クエリ排除）
 * @param {number} days - 何日分取得するか（デフォルト: 7）
 */
async function loadRecentLogs(days = 7) {
  if (!window.vitaliaCurrentUser) {
    console.log('[Recent] ユーザーなし、スキップ');
    return;
  }

  if (!window.vitaliaDb) {
    console.error('[Recent] Firebase db が未初期化');
    return;
  }

  try {
    const diaryManager = new DiaryManager(window.vitaliaDb, window.vitaliaCurrentUser.uid);

    // 過去 N 日を 1 回のクエリで取得（N+1 排除）
    const logs = await diaryManager.getEntriesLastDays(days);

    const recentContainer = document.getElementById('recent-logs-content');
    if (!recentContainer) {
      console.warn('[Recent] recent-logs-content 要素が見つかりません');
      return;
    }

    if (logs.length === 0) {
      recentContainer.innerHTML = '<p style="color: var(--muted); font-size: 0.85rem;">📋 ライフログはまだありません</p>';
      console.log('[Recent] ログなし');
      return;
    }

    let html = '<div class="recent-logs-list" style="display: flex; flex-direction: column; gap: 10px;">';

    logs.forEach(({ dateKey, data }) => {
      const journal = data.journal || {};

      // 過去データの欠損対応：常に null チェック
      const mood = journal.mood ?? '記録なし';
      const exercise = journal.exercise?.minutes ?? null;
      const sleep = journal.sleep?.hours ?? null;

      // dateKey を見やすい形式に変換（YYYYMMDD -> YYYY年MM月DD日）
      const year = dateKey.substring(0, 4);
      const month = dateKey.substring(4, 6);
      const day = dateKey.substring(6, 8);
      const displayDate = `${year}年${month}月${day}日`;

      // 表示時に null チェック
      const exerciseStr = exercise !== null && exercise > 0 ? `${exercise}分` : '記録なし';
      const sleepStr = sleep !== null && sleep > 0 ? `${sleep}時間` : '記録なし';

      html += `
        <div class="recent-log-item" data-date="${dateKey}"
             style="
               background: rgba(14, 18, 32, 0.5);
               border: 1px solid rgba(201, 168, 76, 0.15);
               border-radius: 8px;
               padding: 10px 12px;
               cursor: pointer;
               transition: all 0.2s;
             "
             onmouseover="this.style.background='rgba(14, 18, 32, 0.7)'; this.style.borderColor='rgba(201, 168, 76, 0.3)';"
             onmouseout="this.style.background='rgba(14, 18, 32, 0.5)'; this.style.borderColor='rgba(201, 168, 76, 0.15)';">
          <div class="log-date" style="font-size: 0.75rem; color: var(--muted); margin-bottom: 6px;">${displayDate}</div>
          <div class="log-summary" style="font-size: 0.85rem; color: var(--text);">
            💭 ${mood} | 🏃 ${exerciseStr} | 😴 ${sleepStr}
          </div>
        </div>
      `;
    });

    html += '</div>';
    recentContainer.innerHTML = html;

    // クリックイベント登録
    document.querySelectorAll('.recent-log-item').forEach(item => {
      item.addEventListener('click', () => {
        const dateKey = item.dataset.date;
        console.log('[Recent] クリック:', dateKey);
        if (typeof showDetailModal === 'function') {
          showDetailModal(dateKey);
        } else {
          alert('詳細表示は Phase B で実装されます');
        }
      });
    });

    console.log(`[Recent] ${logs.length} 件のログを読み込み`);
  } catch (error) {
    console.error('[Recent] loadRecentLogs エラー発生:');
    console.error('  days:', days);
    console.error('  name:', error.name);
    console.error('  message:', error.message);
    console.error('  stack:', error.stack);
    console.error('  cause:', error.cause);
    console.error('  code:', error.code);

    // FetchError 特有の詳細情報
    if (error.name === 'FetchError') {
      console.error('=== FetchError 詳細情報 (lifelog-home-recent) ===');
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
      console.error('===============================================');
    }

    console.error('  error全体:', error);
    console.dir(error);
    const recentContainer = document.getElementById('recent-logs-content');
    if (recentContainer) {
      recentContainer.innerHTML = '<p style="color: var(--red); font-size: 0.85rem;">⚠️ エラーが発生しました</p>';
    }
  }
}

// DOMContentLoaded または スクリーン遷移時に実行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (window.vitaliaCurrentUser) {
      loadRecentLogs(7);
    }
  });
} else {
  if (window.vitaliaCurrentUser) {
    loadRecentLogs(7);
  }
}

// グローバル関数化
window.loadRecentLogs = loadRecentLogs;
