/**
 * Vitalia ライフログ - 記録画面フォーム送信処理
 * Phase B-1 実装
 */

/**
 * 記録画面のフォーム送信を処理
 */
async function handleRecorderSubmit(event) {
  event.preventDefault();

  if (!window.vitaliaCurrentUser) {
    alert('ログインしてください');
    return;
  }

  if (!window.vitaliaDb) {
    console.error('[Recorder] Firebase db が未初期化');
    alert('アプリケーションの初期化に失敗しました');
    return;
  }

  const saveBtn = document.querySelector('.submit-btn');
  const diaryManager = new DiaryManager(window.vitaliaDb, window.vitaliaCurrentUser.uid);
  const dateKey = diaryManager.getTodayDateKey();

  try {
    // フォームデータを集める
    const formData = {
      journal: {
        mood: document.getElementById('mood-input').value || '',
        condition: document.getElementById('condition-input').value || '',
        exercise: {
          minutes: parseInt(document.getElementById('exercise-input').value) || 0,
          note: ''
        },
        food: {
          note: document.getElementById('food-input').value || ''
        },
        sleep: {
          hours: parseFloat(document.getElementById('sleep-input').value) || 0,
          quality: null,
          note: ''
        },
        events: document.getElementById('events-input').value || '',
        freeText: document.getElementById('freetext-input').value || '',
        // 既存フィールド（互換性維持）
        achievements: '',
        difficulties: '',
        tomorrow: ''
      }
    };

    // フォーム検証（最小限）
    if (!formData.journal.mood && !formData.journal.condition && formData.journal.exercise.minutes === 0 && !formData.journal.events) {
      alert('少なくとも1つのデータを入力してください');
      return;
    }

    // ボタン無効化（双クリック防止・フォーム送信直後に実施）
    saveBtn.disabled = true;
    saveBtn.textContent = '保存中...';
    saveBtn.style.opacity = '0.6';

    // 既存データがあるか確認
    const existingResult = await diaryManager.saveEntry(dateKey, formData, { skipConfirm: false });

    if (existingResult.requiresConfirmation) {
      // 上書き確認
      const confirmed = confirm(existingResult.message);
      if (!confirmed) {
        console.log('[Recorder] 上書きキャンセル');
        // キャンセル時はボタンを復帰
        saveBtn.disabled = false;
        saveBtn.textContent = '記録を保存';
        saveBtn.style.opacity = '1';
        return;
      }
      // 確認済みで再保存（forceOverwrite で 1 回のクエリで完結）
      await diaryManager.saveEntry(dateKey, formData, { skipConfirm: true, forceOverwrite: true });
    }

    // localStorage ダーティフラグクリア
    diaryManager.clearDirty(dateKey);

    // 成功メッセージ
    console.log('[Recorder] 記録保存完了:', dateKey);
    alert('記録を保存しました！');

    // フォームリセット
    document.getElementById('recorder-form').reset();
    document.querySelectorAll('.mood-btn, .condition-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    // ホームに戻る
    setTimeout(() => {
      navigateTo('home');
      // ホーム画面を再読込
      if (typeof loadTodayStatus === 'function') {
        loadTodayStatus();
      }
      if (typeof loadRecentLogs === 'function') {
        loadRecentLogs();
      }
    }, 500);

  } catch (error) {
    console.error('[Recorder] handleRecorderSubmit エラー発生:');
    console.error('  dateKey:', dateKey);
    console.error('  name:', error.name);
    console.error('  message:', error.message);
    console.error('  stack:', error.stack);
    console.error('  cause:', error.cause);
    console.error('  code:', error.code);
    console.error('  error全体:', error);
    console.dir(error);
    alert('保存に失敗しました: ' + error.message);
  } finally {
    // ボタン復元（必ず実施）
    saveBtn.disabled = false;
    saveBtn.textContent = '記録を保存';
    saveBtn.style.opacity = '1';
  }
}

// ✅ High 5: 二重登録排除フラグ
let recorderFormListenerInitialized = false;

/**
 * フォームリスナーを初期化（一度だけ）
 */
function initRecorderFormListener() {
  if (recorderFormListenerInitialized) {
    console.log('[Recorder] フォームリスナーは既に登録済み、スキップ');
    return;
  }

  const recorderForm = document.getElementById('recorder-form');
  if (recorderForm) {
    recorderForm.addEventListener('submit', handleRecorderSubmit);
    recorderFormListenerInitialized = true;
    console.log('[Recorder] フォームリスナー登録完了');
  } else {
    console.warn('[Recorder] recorder-form 要素が見つかりません');
  }
}

// DOMContentLoaded または モジュール読み込み後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initRecorderFormListener);
} else {
  // 既に読み込み完了
  initRecorderFormListener();
}

// グローバル関数化（再初期化用）
window.initRecorderFormListener = initRecorderFormListener;

// グローバル関数化（HTML インラインハンドラ互換性用）
window.handleRecorderSubmit = handleRecorderSubmit;
