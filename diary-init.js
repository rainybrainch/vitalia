/**
 * Vitalia 日記機能初期化スクリプト
 * game.html に以下を追加してください：
 * <script src="diary-schema.js"></script>
 * <script src="diary-manager.js"></script>
 * <script src="diary-init.js"></script>
 */

let diaryManager = null;

// ============================================================
// 初期化
// ============================================================

function initDiaryFeatures() {
  if (!db || !uid) {
    console.log('[Diary] Database not ready');
    return;
  }

  diaryManager = new DiaryManager(db, uid);
  console.log('[Diary] Manager initialized for user:', uid);

  // イベントリスナー登録
  registerDiaryEventListeners();

  // ホーム画面に日記ボタンを追加
  addDiaryButtonToHome();

  // 日記画面の初期化
  initDiaryScreen();

  // カレンダー画面の初期化
  initCalendarScreen();
}

// ============================================================
// ホーム画面への統合
// ============================================================

function addDiaryButtonToHome() {
  const homeSection = document.getElementById('compact-home');
  if (!homeSection) return;

  // 既に追加済みか確認
  if (document.getElementById('diary-widget-container')) return;

  const widget = document.createElement('div');
  widget.id = 'diary-widget-container';
  widget.style.cssText = `
    background: linear-gradient(135deg, #fff9f0, #ffe8d6);
    border: 1px solid #e0d0c0;
    padding: 16px;
    margin: 16px 0;
    border-radius: 12px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.08);
  `;

  widget.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
      <span style="font-size: 24px;">📖</span>
      <div style="flex-grow: 1;">
        <p style="margin: 0; font-size: 16px; font-weight: bold; color: #333;">今日を記録する</p>
        <p id="diary-status" style="margin: 0; font-size: 12px; color: #999;"></p>
      </div>
    </div>
    <button id="diary-home-btn" style="
      width: 100%;
      background: linear-gradient(135deg, #8B4513, #A0522D);
      color: white;
      border: none;
      padding: 12px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
      font-size: 14px;
      transition: transform 0.2s;
    ">日記を開く</button>
  `;

  homeSection.appendChild(widget);

  // イベントリスナー
  document.getElementById('diary-home-btn').addEventListener('click', async () => {
    await showDiaryScreen();
  });

  // 初期ステータス更新
  updateDiaryStatusDisplay();
}

function updateDiaryStatusDisplay() {
  if (!diaryManager) return;

  diaryManager.getTodayEntry().then(entry => {
    const statusEl = document.getElementById('diary-status');
    if (statusEl) {
      statusEl.textContent = entry.exists ? '✅ 今日の記録あり' : '記録待ち';
    }
  });
}

// ============================================================
// 日記入力画面の表示・操作
// ============================================================

async function showDiaryScreen() {
  const screen = document.getElementById('diary-screen');
  if (!screen) {
    console.error('[Diary] Screen element not found');
    return;
  }

  // 今日のデータを取得
  const entry = await diaryManager.getTodayEntry();

  // フォームにデータを入力
  loadDiaryForm(entry);

  // 画面表示
  screen.style.display = 'block';

  // ページトップへスクロール
  window.scrollTo(0, 0);
}

function loadDiaryForm(entry) {
  const journal = entry.data.journal;

  // 気分
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.style.borderColor = '#ddd';
    btn.style.background = 'white';
  });
  if (journal.mood) {
    const moodBtn = document.querySelector(`[data-mood="${journal.mood}"]`);
    if (moodBtn) {
      moodBtn.style.borderColor = '#8B4513';
      moodBtn.style.background = '#f5e6d3';
    }
  }
  document.getElementById('diary-mood-input').value = journal.mood || '';

  // 体調
  document.querySelectorAll('.condition-btn').forEach(btn => {
    btn.style.borderColor = '#ddd';
    btn.style.background = 'white';
  });
  if (journal.condition) {
    const condBtn = document.querySelector(`[data-condition="${journal.condition}"]`);
    if (condBtn) {
      condBtn.style.borderColor = '#8B4513';
      condBtn.style.background = '#f5e6d3';
    }
  }
  document.getElementById('diary-condition-input').value = journal.condition || '';

  // テキスト入力
  document.getElementById('diary-events').value = journal.events || '';
  document.getElementById('diary-achievements').value = journal.achievements || '';
  document.getElementById('diary-difficulties').value = journal.difficulties || '';
  document.getElementById('diary-tomorrow').value = journal.tomorrow || '';
  document.getElementById('diary-freetext').value = journal.freeText || '';

  // 生成画像があれば表示
  if (entry.data.image?.imageUrl) {
    const preview = document.getElementById('diary-image-preview');
    preview.style.display = 'block';
    document.getElementById('diary-generated-image').src = entry.data.image.imageUrl;
    if (entry.data.image.generatedAt) {
      const time = new Date(entry.data.image.generatedAt).toLocaleTimeString('ja-JP');
      document.getElementById('diary-image-timestamp').textContent = `生成時刻: ${time}`;
    }
  }

  // AIコメント
  if (entry.data.aiComment?.text) {
    const container = document.getElementById('diary-ai-comment-container');
    container.style.display = 'block';
    document.getElementById('diary-ai-comment').textContent = entry.data.aiComment.text;
  }

  // 日付表示
  const date = new Date(entry.data.date);
  document.getElementById('diary-date-display').textContent = date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long'
  });
}

// ============================================================
// 気分・体調ボタンのイベント
// ============================================================

function registerDiaryEventListeners() {
  // 気分ボタン
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('.mood-btn').forEach(b => {
        b.style.borderColor = '#ddd';
        b.style.background = 'white';
      });
      this.style.borderColor = '#8B4513';
      this.style.background = '#f5e6d3';
      document.getElementById('diary-mood-input').value = this.dataset.mood;
    });
  });

  // 体調ボタン
  document.querySelectorAll('.condition-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('.condition-btn').forEach(b => {
        b.style.borderColor = '#ddd';
        b.style.background = 'white';
      });
      this.style.borderColor = '#8B4513';
      this.style.background = '#f5e6d3';
      document.getElementById('diary-condition-input').value = this.dataset.condition;
    });
  });

  // 保存ボタン
  document.getElementById('diary-save-btn-form')?.addEventListener('click', saveDiary);
  document.getElementById('diary-save-btn')?.addEventListener('click', saveDiary);

  // 戻るボタン
  document.getElementById('diary-back-btn')?.addEventListener('click', () => {
    document.getElementById('diary-screen').style.display = 'none';
    updateDiaryStatusDisplay();
  });

  // 画像生成ボタン
  document.getElementById('diary-generate-img-btn')?.addEventListener('click', generateImage);

  // カレンダーボタン
  document.getElementById('diary-calendar-btn')?.addEventListener('click', showCalendarScreen);

  // カレンダー戻るボタン
  document.getElementById('calendar-back-btn')?.addEventListener('click', () => {
    document.getElementById('calendar-screen').style.display = 'none';
  });
}

// ============================================================
// 日記保存
// ============================================================

async function saveDiary() {
  if (!diaryManager) return;

  const dateKey = diaryManager.getTodayDateKey();
  const journalData = {
    journal: {
      events: document.getElementById('diary-events').value,
      mood: document.getElementById('diary-mood-input').value,
      condition: document.getElementById('diary-condition-input').value,
      achievements: document.getElementById('diary-achievements').value,
      difficulties: document.getElementById('diary-difficulties').value,
      tomorrow: document.getElementById('diary-tomorrow').value,
      freeText: document.getElementById('diary-freetext').value
    }
  };

  try {
    // ローカルストレージにダーティフラグを設定（オフライン対応）
    diaryManager.setDirty(dateKey, journalData);

    // Firebase に保存
    await diaryManager.saveEntry(dateKey, journalData);

    // 保存演出
    showSaveAnimation();

    // ステータス更新
    updateDiaryStatusDisplay();

    console.log('[Diary] Save complete:', dateKey);
  } catch (error) {
    console.error('[Diary] Save error:', error);
    alert('保存に失敗しました。通信を確認してください。');
  }
}

function showSaveAnimation() {
  const btn = document.getElementById('diary-save-btn-form');
  if (!btn) return;

  const originalText = btn.textContent;
  btn.textContent = '✅ 保存しました';
  btn.style.opacity = '0.7';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.opacity = '1';
    btn.disabled = false;
  }, 1500);
}

// ============================================================
// 画像生成（スタブ）
// ============================================================

async function generateImage() {
  alert('画像生成機能は実装中です。\n本実装では、日記内容を基に幻想的な画像を生成します。');
}

// ============================================================
// カレンダー表示
// ============================================================

function initCalendarScreen() {
  document.getElementById('calendar-prev-btn')?.addEventListener('click', () => {
    // 月移動（実装予定）
  });
  document.getElementById('calendar-next-btn')?.addEventListener('click', () => {
    // 月移動（実装予定）
  });
}

async function showCalendarScreen() {
  const screen = document.getElementById('calendar-screen');
  if (!screen) return;

  // 簡易版：30日間のカレンダー表示
  const grid = document.getElementById('calendar-grid');
  if (!grid) return;

  grid.innerHTML = '';

  const today = new Date();
  for (let i = 0; i < 35; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), i - today.getDay() + 1);
    const cell = document.createElement('div');

    cell.style.cssText = `
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      cursor: pointer;
      background: ${date.getMonth() !== today.getMonth() ? '#f5f5f5' : 'white'};
      font-size: 14px;
      font-weight: bold;
      color: ${date.getDate() === today.getDate() ? '#8B4513' : '#666'};
    `;

    cell.textContent = date.getDate();

    cell.addEventListener('click', () => {
      // 詳細表示（実装予定）
    });

    grid.appendChild(cell);
  }

  screen.style.display = 'block';
}

// ============================================================
// ゲーム起動時に初期化
// ============================================================

// game.html の showGameScreen() の後に呼び出すこと
function initializeDiaryAfterAuth() {
  setTimeout(() => {
    if (db && uid) {
      initDiaryFeatures();
    }
  }, 500);
}

// または、game.html のログイン完了後に直接呼び出し
console.log('[Diary] Module loaded. Call initDiaryFeatures() after authentication.');
