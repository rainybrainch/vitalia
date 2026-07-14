/**
 * Vitalia 日記管理モジュール
 * Firebase Firestore との連携
 * Firebase SDK v9+ modular API
 */

// v9+ modular API imports
// これらは HTML の module script で window にグローバル化される
// window.doc, window.getDoc, window.collection, window.query などが必須

class DiaryManager {
  constructor(db, userId) {
    this.db = db;
    this.userId = userId;
    this.collectionPath = `users/${userId}/dailyJournals`;
    this.timezone = 'Asia/Tokyo';
  }

  /**
   * 今日の日付を YYYYMMDD 形式で取得（日本時間基準）
   */
  getTodayDateKey() {
    const now = new Date();
    const jstDate = new Date(now.toLocaleString('ja-JP', { timeZone: this.timezone }));

    const year = jstDate.getFullYear();
    const month = String(jstDate.getMonth() + 1).padStart(2, '0');
    const day = String(jstDate.getDate()).padStart(2, '0');

    return `${year}${month}${day}`;
  }

  /**
   * 日付文字列を YYYYMMDD 形式で取得
   */
  getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  }

  /**
   * YYYYMMDD を ISO 8601 形式に変換
   */
  formatDateFromKey(dateKey) {
    if (!dateKey || dateKey.length !== 8) return null;
    const year = dateKey.substring(0, 4);
    const month = dateKey.substring(4, 6);
    const day = dateKey.substring(6, 8);
    return `${year}-${month}-${day}`;
  }

  /**
   * 今日の日記を取得（新規作成または編集用）
   * @returns {Promise<Object>} { exists, data, dateKey }
   */
  async getTodayEntry() {
    try {
      const dateKey = this.getTodayDateKey();
      // v9+ modular API
      const docRef = window.doc(this.db, this.collectionPath, dateKey);
      const docSnap = await window.getDoc(docRef);

      if (docSnap.exists()) {
        return {
          exists: true,
          data: docSnap.data(),
          dateKey: dateKey
        };
      } else {
        // 新規作成用のテンプレート
        return {
          exists: false,
          data: this.createEmptyEntry(),
          dateKey: dateKey
        };
      }
    } catch (error) {
      console.error('[DiaryManager] getTodayEntry エラー発生:');
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      throw error;
    }
  }

  /**
   * 特定日の日記を取得
   * @param {string} dateKey - YYYYMMDD 形式
   * @returns {Promise<Object>} { exists, data, dateKey }
   */
  async getEntry(dateKey) {
    try {
      // v9+ modular API
      const docRef = window.doc(this.db, this.collectionPath, dateKey);
      const docSnap = await window.getDoc(docRef);

      if (docSnap.exists()) {
        return {
          exists: true,
          data: docSnap.data(),
          dateKey: dateKey
        };
      } else {
        return {
          exists: false,
          data: null,
          dateKey: dateKey
        };
      }
    } catch (error) {
      console.error('[DiaryManager] getEntry エラー発生:');
      console.error('  dateKey:', dateKey);
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      throw error;
    }
  }

  /**
   * 日記を保存（新規・更新共通）
   * @param {string} dateKey - YYYYMMDD 形式
   * @param {Object} journalData - { journal: {...} }
   * @param {Object} options - { skipConfirm: false, forceOverwrite: false }
   * @returns {Promise<Object>} { exists, dateKey, savedAt }
   */
  async saveEntry(dateKey, journalData, options = {}) {
    try {
      // v9+ modular API
      const docRef = window.doc(this.db, this.collectionPath, dateKey);
      const existingDocSnap = await window.getDoc(docRef);

      // 既存データがあり、確認をスキップしない場合
      if (existingDocSnap.exists() && !options.skipConfirm && !options.forceOverwrite) {
        return {
          exists: true,
          doc: existingDocSnap,
          requiresConfirmation: true,
          message: '本日のデータが既に存在します。上書きしますか？'
        };
      }

      if (existingDocSnap.exists()) {
        // 更新（既存フィールド保護で merge: true を使う）
        await window.setDoc(docRef, {
          journal: journalData.journal,
          updatedAt: window.serverTimestamp(),
          isSynced: true
        }, { merge: true });
        console.log('[DiaryManager] Entry updated:', dateKey);
      } else {
        // 新規作成
        const entry = this.createEmptyEntry();
        entry.journal = journalData.journal;
        entry.createdAt = window.serverTimestamp();
        entry.updatedAt = window.serverTimestamp();
        entry.date = this.formatDateFromKey(dateKey);

        await window.setDoc(docRef, entry);
        console.log('[DiaryManager] Entry created:', dateKey);
      }

      return {
        exists: existingDocSnap.exists(),
        dateKey,
        savedAt: new Date()
      };
    } catch (error) {
      console.error('[DiaryManager] saveEntry エラー発生:');
      console.error('  dateKey:', dateKey);
      console.error('  options:', options);
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      throw error;
    }
  }

  /**
   * 画像生成状態を更新
   * @param {string} dateKey - YYYYMMDD 形式
   * @param {string} status - 'pending' | 'completed' | 'failed'
   * @param {string} imageUrl - 画像URL（status='completed'時は画像URL、'failed'時はエラーメッセージ）
   * @param {string} promptSummary - プロンプト要約
   * @returns {Promise<boolean>}
   */
  async updateImageStatus(dateKey, status, imageUrl = null, promptSummary = '') {
    try {
      // v9+ modular API
      const docRef = window.doc(this.db, this.collectionPath, dateKey);
      const update = {
        'image.status': status,
        'image.lastAttemptAt': new Date()
      };

      if (status === 'completed' && imageUrl) {
        update['image.imageUrl'] = imageUrl;
        update['image.generatedAt'] = new Date();
        // 既存の生成回数を取得
        const existingDocSnap = await window.getDoc(docRef);
        const existingCount = existingDocSnap.data()?.image?.generationCount || 0;
        update['image.generationCount'] = existingCount + 1;
      }

      if (status === 'failed') {
        update['image.errorMessage'] = imageUrl; // エラーメッセージ格納
      }

      if (promptSummary) {
        update['image.promptSummary'] = promptSummary;
      }

      await window.updateDoc(docRef, update);
      console.log('[DiaryManager] Image status updated:', dateKey, status);
      return true;
    } catch (error) {
      console.error('[DiaryManager] updateImageStatus エラー発生:');
      console.error('  dateKey:', dateKey);
      console.error('  status:', status);
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      throw error;
    }
  }

  /**
   * 当日の画像生成可能か判定
   * @param {string} dateKey - YYYYMMDD 形式
   * @returns {Promise<boolean>}
   */
  async canGenerateImage(dateKey) {
    try {
      // v9+ modular API
      const docRef = window.doc(this.db, this.collectionPath, dateKey);
      const docSnap = await window.getDoc(docRef);

      if (!docSnap.exists()) return true;

      const imageData = docSnap.data()?.image;
      if (!imageData) return true;

      // completed or failed の場合は生成済み扱い
      return imageData.status !== 'completed' && imageData.status !== 'failed';
    } catch (error) {
      console.error('[DiaryManager] canGenerateImage error:', error);
      return false;
    }
  }

  /**
   * AIコメントを保存
   * @param {string} dateKey - YYYYMMDD 形式
   * @param {string} commentText - コメント内容
   * @returns {Promise<boolean>}
   */
  async saveAIComment(dateKey, commentText) {
    try {
      // v9+ modular API
      const docRef = window.doc(this.db, this.collectionPath, dateKey);
      await window.updateDoc(docRef, {
        'aiComment.text': commentText,
        'aiComment.generatedAt': new Date()
      });
      return true;
    } catch (error) {
      console.error('[DiaryManager] saveAIComment エラー発生:');
      console.error('  dateKey:', dateKey);
      console.error('  commentText:', commentText);
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      throw error;
    }
  }

  /**
   * 月の日記一覧を一括取得（Firestore クエリ最適化版・N+1 排除）
   * @param {number} year - 年
   * @param {number} month - 月（1-12）
   * @returns {Promise<Map<string, Object>>} YYYYMMDD -> データのマップ
   */
  async getEntriesByMonth(year, month) {
    try {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const startDateStr = startDate.toISOString().split('T')[0]; // YYYY-MM-DD
      const endDateStr = endDate.toISOString().split('T')[0];

      // v9+ modular API
      const q = window.query(
        window.collection(this.db, this.collectionPath),
        window.where('date', '>=', startDateStr),
        window.where('date', '<=', endDateStr)
      );

      const snapshot = await window.getDocs(q);

      // Map<YYYYMMDD, data> で返す
      const result = new Map();
      snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        const dateStr = data.date; // YYYY-MM-DD
        const [y, m, d] = dateStr.split('-');
        const dateKey = `${y}${m}${d}`;
        result.set(dateKey, data);
      });

      console.log(`[DiaryManager] getEntriesByMonth: ${result.size} entries loaded (${year}-${month})`);
      return result;
    } catch (error) {
      console.error('[DiaryManager] getEntriesByMonth エラー発生:');
      console.error('  year:', year);
      console.error('  month:', month);
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      return new Map();
    }
  }

  /**
   * 過去 N 日間の日記を一括取得（N+1 排除）
   * @param {number} days - 日数（デフォルト: 7）
   * @returns {Promise<Array>} { dateKey, data } の配列（最新順）
   */
  async getEntriesLastDays(days = 7) {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days + 1);

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // v9+ modular API
      const q = window.query(
        window.collection(this.db, this.collectionPath),
        window.where('date', '>=', startDateStr),
        window.where('date', '<=', endDateStr)
      );

      const snapshot = await window.getDocs(q);

      const results = snapshot.docs
        .map(doc => {
          const data = doc.data();
          const dateStr = data.date; // YYYY-MM-DD
          const [y, m, d] = dateStr.split('-');
          const dateKey = `${y}${m}${d}`;
          return { dateKey, data };
        })
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey)); // 最新順

      console.log(`[DiaryManager] getEntriesLastDays: ${results.length} entries (last ${days} days)`);
      return results;
    } catch (error) {
      console.error('[DiaryManager] getEntriesLastDays エラー発生:');
      console.error('  days:', days);
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      return [];
    }
  }

  /**
   * 月の日記一覧を取得（旧版・互換性維持）
   */
  async getMonthEntries(year, month) {
    try {
      const startDay = 1;
      const endDay = new Date(year, month, 0).getDate();

      const entries = [];
      for (let day = startDay; day <= endDay; day++) {
        const dateKey = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
        const entry = await this.getEntry(dateKey);
        if (entry.exists) {
          entries.push({
            dateKey: dateKey,
            ...entry.data
          });
        }
      }

      return entries;
    } catch (error) {
      console.error('[DiaryManager] getMonthEntries error:', error);
      return [];
    }
  }

  /**
   * 連続記録日数を計算
   * @returns {Promise<number>} 連続記録日数
   */
  async getStreakCount() {
    try {
      const jstDate = new Date(new Date().toLocaleString('ja-JP', { timeZone: this.timezone }));
      let streak = 0;
      let checkDate = new Date(jstDate);

      while (true) {
        const dateKey = this.getDateKey(checkDate);
        // v9+ modular API
        const docRef = window.doc(this.db, this.collectionPath, dateKey);
        const docSnap = await window.getDoc(docRef);

        if (docSnap.exists() && docSnap.data().journal && Object.values(docSnap.data().journal).some(v => v)) {
          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }

      return streak;
    } catch (error) {
      console.error('[DiaryManager] getStreakCount エラー発生:');
      console.error('  name:', error.name);
      console.error('  message:', error.message);
      console.error('  stack:', error.stack);
      console.error('  cause:', error.cause);
      console.error('  code:', error.code);

      // FetchError 特有の詳細情報
      if (error.name === 'FetchError') {
        console.error('=== FetchError 詳細情報 ===');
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
        console.error('========================');
      }

      console.error('  error全体:', error);
      console.dir(error);
      return 0;
    }
  }

  /**
   * 消費カロリーを計算
   * 計算式: METs × 体重kg × 運動時間h × 1.05
   * @param {number} mets - METs値（3～10）
   * @param {number} weightKg - 体重（kg）
   * @param {number} durationMinutes - 運動時間（分）
   * @returns {number|null} 消費カロリー（kcal）、無効値は null
   */
  calculateCaloriesBurned(mets, weightKg, durationMinutes) {
    // 無効値チェック
    if (mets === null || mets === undefined || weightKg === null || weightKg === undefined || durationMinutes === null || durationMinutes === undefined) {
      return null;
    }

    // 数値型チェック
    const metsNum = Number(mets);
    const weightNum = Number(weightKg);
    const durationNum = Number(durationMinutes);

    if (isNaN(metsNum) || isNaN(weightNum) || isNaN(durationNum)) {
      return null;
    }

    // 範囲チェック
    if (metsNum <= 0 || weightNum <= 0 || durationNum < 0) {
      return null;
    }

    // 消費カロリー = METs × 体重kg × 運動時間h × 1.05
    const durationHours = durationNum / 60;
    const calories = metsNum * weightNum * durationHours * 1.05;

    // 小数第1位で四捨五入
    return Math.round(calories * 10) / 10;
  }

  /**
   * 空の日記エントリを作成
   */
  createEmptyEntry() {
    return {
      date: this.formatDateFromKey(this.getTodayDateKey()),
      timezone: this.timezone,
      journal: {
        mood: '',
        condition: '',
        exercise: {
          metsValue: null,           // METs値（3～10）
          exerciseMinutes: 0,        // 運動時間（分）
          bodyWeightKg: null,        // 体重（kg）
          caloriesBurned: null,      // 消費カロリー（kcal）
          exerciseIntensityLabel: '', // 「軽い」「普通」等
          note: ''
        },
        food: {
          note: ''
        },
        sleep: {
          hours: 0,
          quality: null,
          note: ''
        },
        events: '',
        freeText: '',
        // 既存フィールド互換性維持
        achievements: '',
        difficulties: '',
        tomorrow: ''
      },
      image: {
        status: 'pending',
        imageUrl: null,
        promptSummary: '',
        generatedAt: null,
        generationCount: 0,
        errorMessage: null,
        lastAttemptAt: null
      },
      aiComment: {
        text: null,
        generatedAt: null
      },
      createdAt: null,
      updatedAt: null,
      isSynced: true
    };
  }

  /**
   * localStorage にダーティフラグを設定（オフライン対応）
   */
  setDirty(dateKey, journalData) {
    const key = `diary_dirty_${dateKey}`;
    localStorage.setItem(key, JSON.stringify({
      dateKey: dateKey,
      data: journalData,
      timestamp: Date.now()
    }));
  }

  /**
   * localStorage のダーティデータを取得
   */
  getDirty(dateKey) {
    const key = `diary_dirty_${dateKey}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  /**
   * localStorage のダーティデータをクリア
   */
  clearDirty(dateKey) {
    const key = `diary_dirty_${dateKey}`;
    localStorage.removeItem(key);
  }
}

// モジュール化
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DiaryManager;
}
