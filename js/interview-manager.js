/**
 * Vitalia インタビューマネージャー
 * Phase B-2: 初回インタビュー管理・Firestore 連携
 */

class InterviewSession {
  constructor(userId, db) {
    this.userId = userId;
    this.db = db;
    this.sessionId = `v1_${new Date().toISOString()}`;
    this.answers = {};
    this.currentQuestionId = null;
    this.status = 'in_progress';
    this.startedAt = new Date();
    this.updatedAt = new Date();
    this.completedAt = null;
  }

  /**
   * 新規セッションを Firestore に作成
   */
  async create() {
    if (!this.db) {
      console.error('[B2] Firebase db not available');
      return false;
    }

    try {
      const sessionRef = window.doc(
        this.db,
        `users/${this.userId}/interviewSessions/${this.sessionId}`
      );

      await window.setDoc(sessionRef, {
        sessionId: this.sessionId,
        userId: this.userId,
        status: 'in_progress',
        interviewVersion: 'v1',
        answers: {},
        currentQuestionId: null,
        startedAt: window.serverTimestamp(),
        updatedAt: window.serverTimestamp(),
        completedAt: null
      });

      console.log('[B2] Interview session created:', this.sessionId);
      return true;
    } catch (error) {
      console.error('[B2] Failed to create session:', error);
      return false;
    }
  }

  /**
   * 回答を保存（逐次）
   */
  async saveAnswer(questionId, answerValue) {
    if (!this.db) {
      console.error('[B2] Firebase db not available');
      return false;
    }

    try {
      this.answers[questionId] = answerValue;
      this.currentQuestionId = questionId;
      this.updatedAt = new Date();

      const sessionRef = window.doc(
        this.db,
        `users/${this.userId}/interviewSessions/${this.sessionId}`
      );

      await window.updateDoc(sessionRef, {
        answers: this.answers,
        currentQuestionId: questionId,
        updatedAt: window.serverTimestamp()
      });

      console.log('[B2] Answer saved:', questionId, '=', answerValue);
      return true;
    } catch (error) {
      console.error('[B2] Failed to save answer:', error);
      return false;
    }
  }

  /**
   * セッションを読み込み（復元）
   */
  async load() {
    if (!this.db) {
      console.error('[B2] Firebase db not available');
      return false;
    }

    try {
      // 最新のセッションを検索
      const sessionsRef = window.collection(
        this.db,
        `users/${this.userId}/interviewSessions`
      );

      const q = window.query(
        sessionsRef,
        window.where('status', '==', 'in_progress'),
        window.orderBy('startedAt', 'desc')
      );

      const snapshot = await window.getDocs(q);

      if (snapshot.empty) {
        console.log('[B2] No session found');
        return false;
      }

      const sessionData = snapshot.docs[0].data();
      this.sessionId = sessionData.sessionId;
      this.answers = sessionData.answers || {};
      this.currentQuestionId = sessionData.currentQuestionId;
      this.status = sessionData.status;

      console.log('[B2] Session loaded:', this.sessionId);
      return true;
    } catch (error) {
      console.error('[B2] Failed to load session:', error);
      return false;
    }
  }

  /**
   * インタビュー完了
   */
  async complete() {
    if (!this.db) {
      console.error('[B2] Firebase db not available');
      return false;
    }

    try {
      // セッションを完了
      const sessionRef = window.doc(
        this.db,
        `users/${this.userId}/interviewSessions/${this.sessionId}`
      );

      await window.updateDoc(sessionRef, {
        status: 'completed',
        completedAt: window.serverTimestamp()
      });

      // ユーザードキュメントを更新
      const userRef = window.doc(this.db, `users/${this.userId}`);

      await window.updateDoc(userRef, {
        interviewCompleted: true,
        interviewCompletedAt: window.serverTimestamp(),
        interviewVersion: 'v1',
        activeInterviewSessionId: null
      });

      console.log('[B2] Interview completed');
      return true;
    } catch (error) {
      console.error('[B2] Failed to complete interview:', error);
      return false;
    }
  }
}

/**
 * STEPの最初の質問を取得
 */
window.VitaliaInterview.getFirstQuestionOfStep = function(step) {
  if (typeof window.getFirstQuestionOfStep === 'function') {
    return window.getFirstQuestionOfStep(step);
  }
  return null;
};

/**
 * メイン API
 */
window.VitaliaInterview.session = null;

/**
 * インタビューを開始
 */
window.VitaliaInterview.start = async function(user) {
  console.log('[B2] Interview.start() called');

  if (!user) {
    console.error('[B2] No user provided');
    return false;
  }

  try {
    console.log('[B2] User loaded', { uid: user.uid, email: user.email, isAnonymous: user.isAnonymous });

    // ゲストユーザーの場合：sessionStorage で管理
    if (user.isAnonymous || user.uid.startsWith('guest_')) {
      console.log('[B2] Guest user - using sessionStorage');

      // sessionStorage から状態を復元
      const guestState = window.guestInterviewState || {};

      if (guestState.completed) {
        console.log('[B2] Guest interview already completed');
        return false;
      }

      // セッションを初期化
      window.VitaliaInterview.session = {
        userId: user.uid,
        sessionId: guestState.sessionId || `guest_session_${Date.now()}`,
        answers: guestState.answers || {},
        currentQuestionId: guestState.currentQuestionId || null,
        status: 'in_progress',

        // ゲスト向けメソッド
        async saveAnswer(questionId, answerValue) {
          this.answers[questionId] = answerValue;
          this.currentQuestionId = questionId;

          // sessionStorage に保存
          if (window.guestInterviewState) {
            window.guestInterviewState.answers = this.answers;
            window.guestInterviewState.currentQuestionId = questionId;

            try {
              sessionStorage.setItem('guestInterviewState', JSON.stringify(window.guestInterviewState));
            } catch (error) {
              console.error('[B2] Failed to save to sessionStorage:', error);
            }
          }

          console.log('[B2] Answer saved (guest):', questionId);
          return true;
        },

        async complete() {
          if (window.guestInterviewState) {
            window.guestInterviewState.completed = true;
          }
          console.log('[B2] Interview completed (guest)');
          return true;
        }
      };

      console.log('[B2] Starting formal interview (guest)');
      return true;
    }

    // 通常のFirebaseユーザー
    if (!window.vitaliaDb) {
      console.error('[B2] Firebase db not initialized');
      return false;
    }

    // ユーザーの interview 状態を確認
    const userRef = window.doc(window.vitaliaDb, `users/${user.uid}`);
    const userSnap = await window.getDoc(userRef);
    const userData = userSnap.data() || {};

    console.log('[B2] Interview completed', userData.interviewCompleted || false);

    // 既に完了している場合
    if (userData.interviewCompleted) {
      console.log('[B2] Interview already completed, skipping');
      return false;
    }

    // 進行中のセッションを探す
    window.VitaliaInterview.session = new InterviewSession(user.uid, window.vitaliaDb);

    const sessionExists = await window.VitaliaInterview.session.load();

    if (!sessionExists) {
      // 新規セッションを作成
      const created = await window.VitaliaInterview.session.create();
      if (!created) {
        console.error('[B2] Failed to create interview session');
        return false;
      }
    }

    console.log('[B2] Starting formal interview (Firestore)');
    return true;
  } catch (error) {
    console.error('[B2] Error starting interview:', error);
    return false;
  }
};

/**
 * 次の質問を取得
 */
window.VitaliaInterview.getNextQuestion = function(currentQuestionId, answerValue) {
  const nextId = window.VitaliaInterview.getNextQuestionId(currentQuestionId, answerValue);
  if (!nextId) return null;

  const question = window.VitaliaInterview.getQuestion(nextId);
  return question;
};

/**
 * 回答を提出
 */
window.VitaliaInterview.submitAnswer = async function(questionId, answerValue) {
  console.log('[B2] submitAnswer:', questionId, '=', answerValue);

  if (!window.VitaliaInterview.session) {
    console.error('[B2] No session active');
    return { success: false, error: 'Session not found' };
  }

  // Firestore に保存
  const saved = await window.VitaliaInterview.session.saveAnswer(questionId, answerValue);

  if (!saved) {
    return { success: false, error: 'Failed to save answer' };
  }

  console.log('[B2] Answer saved');

  // 次の質問を取得
  const nextQuestion = window.VitaliaInterview.getNextQuestion(questionId, answerValue);

  return {
    success: true,
    nextQuestion: nextQuestion,
    currentAnswers: window.VitaliaInterview.session.answers
  };
};

/**
 * インタビュー状態を取得
 */
window.VitaliaInterview.getState = function() {
  if (!window.VitaliaInterview.session) return null;

  return {
    sessionId: window.VitaliaInterview.session.sessionId,
    currentQuestionId: window.VitaliaInterview.session.currentQuestionId,
    answers: window.VitaliaInterview.session.answers,
    status: window.VitaliaInterview.session.status
  };
};

/**
 * 次の質問オブジェクトを取得
 */
window.VitaliaInterview.getQuestion = function(questionId) {
  if (typeof window.getQuestion === 'function') {
    return window.getQuestion(questionId);
  }
  return null;
};

/**
 * 次の質問IDを決定（分岐処理）
 */
window.VitaliaInterview.getNextQuestionId = function(currentQuestionId, answerValue) {
  if (typeof window.getNextQuestionId === 'function') {
    return window.getNextQuestionId(currentQuestionId, answerValue);
  }
  return null;
};

/**
 * インタビューを完了
 */
window.VitaliaInterview.complete = async function() {
  console.log('[B2] Interview completed');

  if (!window.VitaliaInterview.session) {
    console.error('[B2] No session active');
    return false;
  }

  const completed = await window.VitaliaInterview.session.complete();
  window.VitaliaInterview.session = null;

  return completed;
};
