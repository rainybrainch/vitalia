// Dify API連携（Workflow API形式）
// ⚠️ API キー管理：バックエンド経由（api/dify.js）

class DifyAPI {
  constructor() {
    // API キーはサーバー側から取得（フロントエンドに公開しない）
    this.backendEndpoint = '/api/dify';
    this.timeout = 30000; // 30秒
  }

  /**
   * Vitalia ナレッジベースを Dify で初期化
   * （プロフィール作成後、Dify に「このユーザーの情報はナレッジベースを参照してね」と指示）
   */
  async initializeUserInDify() {
    if (!this.apiKey) {
      console.warn('Dify API キーが設定されていません');
      return;
    }

    try {
      // localStorage から userId を取得
      let userId = localStorage.getItem('vitalia_user_id');
      if (!userId) {
        userId = this.generateUserId();
        localStorage.setItem('vitalia_user_id', userId);
        console.log('[Dify] 新しい userId を生成・保存:', userId);
      }

      const payload = {
        inputs: {
          system_instruction: this.generateSystemInstruction()
        },
        response_mode: 'blocking',
        user: userId
      };

      console.log('[Dify] initializeUserInDify: リクエスト準備', {
        userId: userId,
        endpoint: this.endpoint,
        payload: JSON.stringify(payload)
      });

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('[Dify] レスポンスステータス:', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        console.log('Dify ユーザー初期化完了:', data);
        return data;
      } else {
        const errorData = await response.text();
        console.error('Dify 初期化失敗:', response.statusText, errorData);
      }
    } catch (error) {
      console.error('[Dify] initializeUserInDify エラー:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
    }
  }

  /**
   * userId を生成
   */
  generateUserId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `user_${timestamp}_${random}`;
  }

  /**
   * Dify のシステムインストラクション生成
   */
  generateSystemInstruction() {
    return `あなたはルナです。小児がん経験者のパーソナルコーチです。

【あなたの仕事】
1. ユーザーの Vitalia ナレッジベースを読む
2. ユーザーを理解する
3. パーソナルコーチとして対話する

【読むべきファイル】
- /users/{userId}/profile.json（基本情報）
- /users/{userId}/weekly/latest.json（最新の週次更新）
- /users/{userId}/summaries/latest.md（会話サマリー）
- /knowledge/medical/（医療参照用）

【ルール】
- ユーザーの個人ナレッジを勝手に書き換えない
- 情報は Vitalia が更新する
- あなたは読むだけ、助言するだけ
- 前回の会話を覚えて、継続的な支援をする`;
  }

  /**
   * Difyとの会話（チャット）- バックエンド経由
   * @param {String} message - ユーザーメッセージ
   */
  async chat(message) {
    try {
      const profile = gameState.userProfile;
      const summary = profileGenerator.generateSummary(profile);
      const systemPrompt = profileGenerator.generateDifySystemPrompt(profile, summary);

      const payload = {
        message: message,
        profile_context: summary,
        userId: profile.id,
        conversationId: this.userSession || ''
      };

      console.log('[Dify] Chat request via backend:', {
        userId: profile.id,
        message: message.substring(0, 50) + '...'
      });

      const response = await fetch(this.backendEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('[Dify-HTTP] ========== チャットレスポンス ==========');
      console.log('[Dify-HTTP] Status:', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        console.log('[Dify-HTTP] レスポンスボディ:', JSON.stringify(data, null, 2));
        console.log('[Dify-HTTP] ================================');

        // セッション情報を保存
        if (data.conversation_id) {
          this.userSession = data.conversation_id;
          localStorage.setItem('dify_user_session', data.conversation_id);
        }

        const lunaResponse = data.output?.text || data.answer || '';

        // ===== Firestore への会話保存 =====
        // クライアント側で saveLunaConversation があれば呼び出し
        if (typeof window.saveLunaConversation === 'function' && profile.id) {
          const context = {
            mood: profile.current?.mood || 'unknown',
            metsValue: profile.current?.mets || 0,
            sleepHours: profile.current?.sleep_hours || 0,
            changeTarget: profile.health?.change_target || '',
            summary: window.profileGenerator?.generateSummary(profile) || ''
          };

          await window.saveLunaConversation(message, lunaResponse, context);
        }

        return lunaResponse;
      } else {
        const errorText = await response.text();
        console.error('[Dify-HTTP] チャット失敗:', response.status, response.statusText);
        console.error('[Dify-HTTP] エラーボディ:', errorText);
        console.log('[Dify-HTTP] ================================');
        return null;
      }
    } catch (error) {
      console.error('[Dify] chat エラー:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      return null;
    }
  }

  /**
   * Dify へプロフィール送信
   * （completeInterview後に呼ばれる）
   */
  async sendProfile(profile) {
    // APIキーがない場合はデモモード
    if (!this.apiKey) {
      console.log('Dify デモモード: プロフィール送信スキップ');
      return;
    }

    try {
      await this.initializeUserInDify();
    } catch (error) {
      console.error('Dify プロフィール送信エラー:', error);
      // エラーはログするが、ゲーム進行は継続する
    }
  }

  /**
   * API キーを設定（初期化）
   */
  setApiKey(apiKey, workflowId) {
    this.apiKey = apiKey;
    this.workflowId = workflowId;
    localStorage.setItem('dify_api_key', apiKey);
    localStorage.setItem('dify_workflow_id', workflowId);
  }

  /**
   * デモモード：ローカルレスポンス
   */
  getDemoResponse(profile) {
    const healthTarget = profile.health.change_target;
    const responses = {
      '運動': `そうですね。${profile.basic.age}歳で${healthTarget}を始めたいというのは素敵な目標ですね。一緒に無理のないペースで進めていきましょう。`,
      '食事': `食事の改善ですね。${healthTarget}は健康の基本です。あなたのペースに合わせてサポートします。`,
      '睡眠': `睡眠は回復に大切ですね。${healthTarget}の改善で、より良い毎日が過ごせると思います。`,
      'ストレス管理': `ストレスとの付き合い方は大切ですね。一緒に考えていきましょう。`,
      'その他': `ご指摘ありがとうございます。あなたの目標に合わせてサポートします。`
    };

    return responses[healthTarget] || responses['その他'];
  }

  /**
   * ルナの初期メッセージを Dify Workflow から取得
   * @param {string} userId - ユーザーID
   * @param {object} lunaContext - lunaContextJson オブジェクト
   * @returns {Promise<string>} ルナの返答テキスト
   * @throws {Error} API失敗時
   */
  async sendLunaInitialMessage(userId, lunaContext) {
    if (!this.apiKey) {
      console.warn('Dify API キーが未設定です。デモモードで返答を生成します。');
      return this.generateDemoLunaResponse(lunaContext);
    }

    try {
      const payload = {
        inputs: {
          luna_context: JSON.stringify(lunaContext),
          query: "こんにちは。今日の状況に合わせて、最初の声かけをしてください。"
        },
        response_mode: "blocking",
        user: userId
      };

      console.log('[Dify] sendLunaInitialMessage: リクエスト準備', {
        endpoint: this.endpoint,
        apiKey: `${this.apiKey.substring(0, 10)}...${this.apiKey.substring(this.apiKey.length - 5)}`,
        user: userId,
        payload: payload
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      // ========== デバッグ: fetch パラメータを詳細ログ出力 ==========
      const fetchUrl = this.endpoint;
      const fetchMethod = 'POST';
      const fetchHeaders = {
        'Authorization': `Bearer ${this.apiKey.substring(0, 20)}...${this.apiKey.substring(this.apiKey.length - 10)}`,
        'Content-Type': 'application/json'
      };
      const fetchBody = payload;

      console.log('[Dify-HTTP] ========== リクエスト詳細 ==========');
      console.log('[Dify-HTTP] URL:', fetchUrl);
      console.log('[Dify-HTTP] Method:', fetchMethod);
      console.log('[Dify-HTTP] Headers:', fetchHeaders);
      console.log('[Dify-HTTP] Body:', JSON.stringify(fetchBody, null, 2));
      console.log('[Dify-HTTP] ================================');

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('[Dify-HTTP] ========== レスポンス ==========');
      console.log('[Dify-HTTP] Status:', response.status, response.statusText);
      console.log('[Dify-HTTP] Content-Type:', response.headers.get('content-type'));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Dify-HTTP] エラーボディ:', errorText);
        console.log('[Dify-HTTP] ================================');

        let errorData = {};
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { rawError: errorText };
        }

        throw new DifyAPIError(
          `Dify API エラー: ${response.status}`,
          response.status,
          errorData
        );
      }

      const data = await response.json();
      console.log('[Dify-HTTP] レスポンスボディ:', JSON.stringify(data, null, 2));
      console.log('[Dify-HTTP] ================================');

      const answer = this.getAnswer(data);
      if (!answer) {
        throw new Error('Dify からの返答が見つかりません');
      }

      console.log('[Dify] 返答抽出成功:', answer.substring(0, 50) + '...');

      // ===== Firestore への会話保存（初期メッセージ） =====
      if (typeof window.saveLunaConversation === 'function') {
        const context = {
          mood: lunaContext.mood || 'unknown',
          metsValue: lunaContext.metsValue || 0,
          sleepHours: lunaContext.sleepHours || 0,
          mainConcerns: lunaContext.mainConcerns || [],
          goal: lunaContext.goal || ''
        };

        await window.saveLunaConversation(
          "こんにちは。今日の状況に合わせて、最初の声かけをしてください。",
          answer,
          context
        );
      }

      return answer;

    } catch (error) {
      console.error('[Dify] sendLunaInitialMessage エラー:', {
        name: error.name,
        message: error.message,
        code: error.code,
        stack: error.stack
      });

      if (error.name === 'AbortError') {
        throw new Error('Dify API: タイムアウト（30秒以上応答がありません）');
      }

      if (error instanceof DifyAPIError) {
        // 詳細なエラーメッセージ
        switch (error.status) {
          case 401:
            throw new Error('Dify API: API キーが無効です');
          case 404:
            throw new Error('Dify API: Workflow が見つかりません');
          case 429:
            throw new Error('Dify API: リクエストが多すぎます（しばらく待ってから再試行してください）');
          case 500:
          case 502:
          case 503:
            throw new Error('Dify API: サーバーエラーが発生しました');
          default:
            throw error;
        }
      }

      throw new Error(`Dify 連携エラー: ${error.message}`);
    }
  }

  /**
   * レスポンスから答えを抽出
   * @param {object} response - Dify API レスポンス
   * @returns {string|null} 抽出された答え、見つからない場合は null
   */
  getAnswer(response) {
    // 優先順序に従って探索
    if (response?.outputs?.answer) {
      return response.outputs.answer;
    }
    if (response?.data?.outputs?.answer) {
      return response.data.outputs.answer;
    }
    if (response?.answer) {
      return response.answer;
    }
    if (response?.text) {
      return response.text;
    }
    return null;
  }

  /**
   * デモモード: ローカルで返答を生成
   * @param {object} lunaContext
   * @returns {string} デモ返答
   */
  generateDemoLunaResponse(lunaContext) {
    console.log('Dify デモモード: ローカル返答を生成');

    const nickname = lunaContext.nickname || 'ユーザー';
    const concern = lunaContext.mainConcerns?.[0] || 'ご状況';
    const goal = lunaContext.goal || '目標達成';

    return `こんにちは、${nickname}さん。

私はルナです。あなたが${concern}について考えていることが分かりました。

「${goal}」という素敵な目標を立てているんですね。

これからは、あなた専属のコーチとして、一緒に歩んでいきます。

まずは小さな一歩から始めましょう。あなたなら絶対にできます。
応援しています！`;
  }
}

/**
 * Dify API エラークラス
 */
class DifyAPIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'DifyAPIError';
    this.status = status;
    this.data = data;
  }
}

// グローバルインスタンス
const difyAPI = new DifyAPI();

// 注：実装時には、管理者が以下を設定する必要があります：
// localStorage.setItem('dify_api_key', 'your-api-key');
