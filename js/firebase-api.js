/**
 * Firebase API統合・Firestore保存機能（Modular SDK版）
 *
 * 注意: このクラスは game.html の modular SDK 実装と連携します。
 * 実際の初期化は game.html で行われるため、ここではユーティリティ関数として提供しています。
 */
class FirebaseAPI {
  constructor() {
    // modular SDK は game.html で初期化されることを想定
    // グローバル変数として db, collection, addDoc, doc, setDoc, serverTimestamp が利用可能
    this.userId = this.getUserId();
    this.db = typeof db !== 'undefined' ? db : null;
  }

  // Firebase 初期化は game.html で modular SDK を使用（不要）
  initFirebase() {
    console.log('[Firebase] Initialization delegated to game.html (modular SDK)');
  }

  /**
   * localStorageからuserIdを取得（DataManagerと同期）
   * DataManager が既にuserIdを生成している場合は、それを使用
   */
  getUserId() {
    // DataManager が vitalia_user_id を使用しているため、それを参照
    let userId = localStorage.getItem('vitalia_user_id');

    // DataManager が初期化されていない場合のフォールバック
    if (!userId) {
      // Firebase 専用のuserId も確認
      userId = localStorage.getItem('firebase_user_id');
    }

    if (!userId) {
      userId = this.generateUserId();
      // 両方に保存（DataManager との同期）
      localStorage.setItem('vitalia_user_id', userId);
      localStorage.setItem('firebase_user_id', userId);
      console.log('Generated new userId:', userId);
    }

    return userId;
  }

  /**
   * ランダムなuserIdを生成
   */
  generateUserId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `user_${timestamp}_${random}`;
  }

  /**
   * プロフィールをFirestore保存
   * @param {Object} profile - プロフィールオブジェクト
   * @returns {Promise} 保存完了を示すPromise
   */
  async saveProfile(profile) {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      // users/{userId}ドキュメント内のprofileフィールドに保存
      const userRef = this.db.collection('users').doc(this.userId);

      // Firestoreのサーバータイムスタンプを使用
      const profileData = {
        profile: {
          ...profile,
          savedAt: firebase.firestore.FieldValue.serverTimestamp()
        },
        onboardingCompleted: true,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      await userRef.update(profileData);

      console.log('Profile saved successfully to Firestore:', this.userId);
      return {
        success: true,
        userId: this.userId,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error saving profile to Firestore:', error);
      throw new Error(`Failed to save profile: ${error.message}`);
    }
  }

  /**
   * Firestoreからプロフィールを読み込み
   * @returns {Promise<Object>} プロフィールオブジェクト
   */
  async loadProfile() {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);
      const doc = await userRef.get();

      if (doc.exists && doc.data().profile) {
        console.log('Profile loaded from Firestore');
        return doc.data().profile;
      } else {
        console.log('No profile found in Firestore');
        return null;
      }
    } catch (error) {
      console.error('Error loading profile from Firestore:', error);
      throw new Error(`Failed to load profile: ${error.message}`);
    }
  }

  /**
   * ゲーム進捗状態を更新
   * @param {Object} gameState - ゲーム状態オブジェクト
   * @returns {Promise} 更新完了を示すPromise
   */
  async updateGameState(gameState) {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);

      const updateData = {
        'profile.game_state': gameState,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      await userRef.update(updateData);

      console.log('Game state updated successfully');
      return {
        success: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error updating game state:', error);
      throw new Error(`Failed to update game state: ${error.message}`);
    }
  }

  /**
   * 日次チェックデータを記録
   * @param {Object} dailyCheck - 日次チェックデータ
   * @returns {Promise} 記録完了を示すPromise
   */
  async saveDailyCheck(dailyCheck) {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);
      const todayDate = new Date().toISOString().split('T')[0];

      const checkData = {
        userId: this.userId,
        date: todayDate,
        answer: dailyCheck.answer,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
      };

      // サブコレクション: users/{userId}/dailyChecks/{date}
      await userRef.collection('dailyChecks').doc(todayDate).set(checkData);

      console.log('Daily check saved successfully');
      return {
        success: true,
        date: todayDate,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error saving daily check:', error);
      throw new Error(`Failed to save daily check: ${error.message}`);
    }
  }

  /**
   * 週次チェックインデータを保存
   * @param {Object} weeklyCheckinJson - 週次チェックインJSON
   * @returns {Promise} 保存完了を示すPromise
   */
  async saveWeeklyCheckin(weeklyCheckinJson) {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);
      const weekId = weeklyCheckinJson.weekId;

      const checkInData = {
        ...weeklyCheckinJson,
        userId: this.userId,
        savedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      // サブコレクション: users/{userId}/weeklyCheckins/{weekId}
      await userRef.collection('weeklyCheckins').doc(weekId).set(checkInData);

      console.log('Weekly checkin saved successfully:', weekId);
      return {
        success: true,
        userId: this.userId,
        weekId: weekId,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error saving weekly checkin:', error);
      throw new Error(`Failed to save weekly checkin: ${error.message}`);
    }
  }

  /**
   * 週次チェックインデータを読み込み
   * @param {string} weekId - YYYY-MM-DD形式のweekId
   * @returns {Promise<Object>} 週次チェックインデータ
   */
  async loadWeeklyCheckin(weekId) {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);
      const doc = await userRef.collection('weeklyCheckins').doc(weekId).get();

      if (doc.exists) {
        console.log('Weekly checkin loaded from Firestore');
        return doc.data();
      } else {
        console.log('No weekly checkin found for weekId:', weekId);
        return null;
      }
    } catch (error) {
      console.error('Error loading weekly checkin:', error);
      throw new Error(`Failed to load weekly checkin: ${error.message}`);
    }
  }

  /**
   * 最新の週次チェックインデータを取得
   * users/{userId}/weeklyCheckins コレクションから最新の weekId を取得
   *
   * @returns {Promise<Object|null>} 最新の週次チェックインデータ、または null
   */
  async getLatestWeeklyCheckin() {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);

      // weeklyCheckins コレクションを weekId の降順でソートして、最初の1件を取得
      const query = userRef
        .collection('weeklyCheckins')
        .orderBy('weekId', 'desc')
        .limit(1);

      const snapshot = await query.get();

      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        console.log('Latest weekly checkin loaded from Firestore');
        return doc.data();
      } else {
        console.log('No weekly checkin found');
        return null;
      }
    } catch (error) {
      console.error('Error loading latest weekly checkin:', error);
      throw new Error(`Failed to load latest weekly checkin: ${error.message}`);
    }
  }

  /**
   * ルナとの会話メッセージを Firestore に保存
   * @param {Object} conversationData
   * @returns {Promise}
   *
   * パラメータ:
   *   - conversationId: "conv_20260701_abc123"
   *   - userId: ユーザーID
   *   - userName: ユーザーネーム
   *   - role: "user" | "model"
   *   - text: メッセージテキスト
   *   - mode: "G" | "R" | "O" | "W"
   *
   * Firestore パス:
   *   users/{userId}/lunaConversations/{conversationId}/messages/{messageId}
   */
  async saveLunaConversationMessage(conversationData) {
    if (!this.db || typeof collection === 'undefined' || typeof addDoc === 'undefined') {
      console.warn('[Firebase] Modular SDK not available. Message not saved.');
      return null;
    }

    try {
      const { conversationId, userId, userName, role, text, mode } = conversationData;

      // Firestore: users/{userId}/lunaConversations/{conversationId}/messages
      const messagesRef = collection(
        this.db,
        'users',
        userId,
        'lunaConversations',
        conversationId,
        'messages'
      );

      const messageData = {
        timestamp: typeof serverTimestamp === 'function' ? serverTimestamp() : new Date(),
        role: role,                    // "user" | "model"
        text: text,
        userId: userId,
        userName: userName,
        mode: mode                     // G/R/O/W
      };

      const docRef = await addDoc(messagesRef, messageData);

      console.log('[Firebase] ✅ Message saved:', {
        conversationId,
        messageId: docRef.id,
        role: role,
        textLength: text.length
      });

      return {
        success: true,
        messageId: docRef.id
      };
    } catch (error) {
      console.error('[Firebase] ❌ Error saving message:', error?.message || error);
      return null; // エラーはサイレント（ローカル履歴は保持される）
    }
  }

  /**
   * ルナとの会話セッション（Conversation）を初期化
   * @param {string} conversationId - セッションID (conv_YYYYMMDD_xxxxx)
   * @param {string} userId - ユーザーID
   * @param {string} userName - ユーザー名
   * @param {string} mode - GROW段階（G/R/O/W）
   * @returns {Promise}
   *
   * Firestore パス:
   *   users/{userId}/lunaConversations/{conversationId}
   *
   * ドキュメント構造:
   *   - userId: ユーザーID
   *   - userName: ユーザー名
   *   - mode: G/R/O/W
   *   - startedAt: タイムスタンプ
   *   - updatedAt: タイムスタンプ
   *   - messageCount: 0
   *   - lastUserMessage: ""
   *   - lastLunaReply: ""
   *   - summaryStatus: "raw"（将来的に要約処理用）
   */
  async initializeLunaConversation(conversationId, userId, userName, mode) {
    if (!this.db || typeof doc === 'undefined' || typeof setDoc === 'undefined') {
      console.warn('[Firebase] Modular SDK not available. Conversation not initialized.');
      return null;
    }

    try {
      // Firestore: users/{userId}/lunaConversations/{conversationId}
      const conversationRef = doc(this.db, 'users', userId, 'lunaConversations', conversationId);

      const conversationData = {
        conversationId: conversationId,
        userId: userId,
        userName: userName,
        mode: mode,
        startedAt: typeof serverTimestamp === 'function' ? serverTimestamp() : new Date(),
        updatedAt: typeof serverTimestamp === 'function' ? serverTimestamp() : new Date(),
        messageCount: 0,
        lastUserMessage: '',
        lastLunaReply: '',
        summaryStatus: 'raw'  // 将来的に：raw → summarized
      };

      await setDoc(conversationRef, conversationData);

      console.log('[Firebase] ✅ Conversation initialized:', {
        userId,
        conversationId,
        mode
      });

      return {
        success: true,
        conversationId: conversationId
      };
    } catch (error) {
      console.error('[Firebase] ❌ Error initializing conversation:', error?.message || error);
      return null;
    }
  }

  /**
   * ルナとの会話セッションを更新
   * （メッセージ送受信後、メタデータを更新）
   * @param {string} conversationId - セッションID
   * @param {string} userId - ユーザーID
   * @param {Object} updateData - 更新データ
   * @returns {Promise}
   *
   * updateData パラメータ例:
   *   {
   *     messageCount: 2,
   *     lastUserMessage: "今日のおすすめを教えて",
   *     lastLunaReply: "素晴らしい質問ですね..."
   *   }
   */
  async updateLunaConversation(conversationId, userId, updateData) {
    if (!this.db || typeof doc === 'undefined' || typeof updateDoc === 'undefined') {
      console.warn('[Firebase] Modular SDK not available. Conversation not updated.');
      return null;
    }

    try {
      // Firestore: users/{userId}/lunaConversations/{conversationId}
      const conversationRef = doc(this.db, 'users', userId, 'lunaConversations', conversationId);

      const dataToUpdate = {
        ...updateData,
        updatedAt: typeof serverTimestamp === 'function' ? serverTimestamp() : new Date()
      };

      // updateDoc が定義されているかチェック
      if (typeof updateDoc !== 'undefined') {
        await updateDoc(conversationRef, dataToUpdate);
      } else {
        console.warn('[Firebase] updateDoc not available. Using setDoc instead.');
        // フォールバック: modular SDK で updateDoc を import している場合
        // ここでは updateDoc を使わず、代わりに別の方法を使用する
        return null;
      }

      console.log('[Firebase] ✅ Conversation updated:', {
        userId,
        conversationId
      });

      return { success: true };
    } catch (error) {
      console.error('[Firebase] ❌ Error updating conversation:', error?.message || error);
      return null;
    }
  }

  /**
   * ルナとの会話セッションを終了
   * @param {string} conversationId - セッションID
   * @param {string} userId - ユーザーID
   * @returns {Promise}
   */
  async finalizeLunaConversation(conversationId, userId) {
    if (!this.db || typeof doc === 'undefined' || typeof updateDoc === 'undefined') {
      console.warn('[Firebase] Modular SDK not available. Conversation not finalized.');
      return null;
    }

    try {
      const conversationRef = doc(this.db, 'users', userId, 'lunaConversations', conversationId);

      const updateData = {
        endedAt: typeof serverTimestamp === 'function' ? serverTimestamp() : new Date()
      };

      if (typeof updateDoc !== 'undefined') {
        await updateDoc(conversationRef, updateData);
      }

      console.log('[Firebase] ✅ Conversation finalized:', {
        userId,
        conversationId
      });

      return {
        success: true,
        conversationId: conversationId
      };
    } catch (error) {
      console.error('[Firebase] ❌ Error finalizing conversation:', error?.message || error);
      return null;
    }
  }

  /**
   * ユーザーの全ルナ会話を取得（研究者向け）
   * @returns {Promise<Array>} 会話セッション一覧
   */
  async getAllLunaConversations() {
    if (!this.db) {
      throw new Error('Firebase not initialized');
    }

    try {
      const userRef = this.db.collection('users').doc(this.userId);
      const snapshot = await userRef.collection('lunaConversations').get();

      const conversations = [];
      for (const doc of snapshot.docs) {
        const data = doc.data();
        const messagesSnapshot = await doc.ref.collection('messages').get();

        conversations.push({
          conversationId: doc.id,
          ...data,
          messageCount: messagesSnapshot.size,
          messages: messagesSnapshot.docs.map(m => m.data())
        });
      }

      console.log('[Firebase] ✅ Conversations loaded:', conversations.length);
      return conversations;
    } catch (error) {
      console.error('[Firebase] ❌ Error loading conversations:', error);
      throw new Error(`Failed to load conversations: ${error.message}`);
    }
  }

  /**
   * エラーメッセージを標準化
   * @param {Error} error - エラーオブジェクト
   * @returns {string} ユーザーフレンドリーなエラーメッセージ
   */
  getErrorMessage(error) {
    const errorCode = error.code || '';

    if (errorCode.includes('permission-denied')) {
      return 'データベースへのアクセス権限がありません。管理者に連絡してください。';
    } else if (errorCode.includes('network')) {
      return 'ネットワーク接続に問題があります。インターネット接続を確認してください。';
    } else if (errorCode.includes('unavailable')) {
      return 'サービスが一時的に利用できません。しばらくしてから再度お試しください。';
    } else {
      return 'データ保存に失敗しました。再度お試しください。';
    }
  }
}

// グローバルインスタンス
const firebaseAPI = new FirebaseAPI();
