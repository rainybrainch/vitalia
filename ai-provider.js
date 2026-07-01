/**
 * AI プロバイダー抽象化レイヤー
 *
 * 用途: Gemini / OpenAI / Claude など複数の AI サービスを
 *       統一インターフェイスで使用できるようにする
 *
 * 使用方法:
 *   const provider = new AIProvider(config);
 *   const reply = await provider.chat(messages);
 */

class AIProvider {
  constructor(config) {
    this.provider = process.env.AI_PROVIDER || config?.AI_PROVIDER || 'gemini';
    this.apiKey = this.getApiKey();
    this.config = config || {};
    this.lunaContext = null;  // ユーザーのコンテキスト（アンケート回答・互換性用）
    this.userProfile = null;  // ユーザープロフィール（interview + aiMemory）

    console.log(`[AIProvider] Initialized with provider: ${this.provider}`);
    console.log(
      `[AIProvider] API Key Status: ${this.apiKey ? '✅ Set' : '❌ Not set (using demo mode)'}`
    );
  }

  /**
   * ユーザープロフィール（interview + aiMemory）を設定
   */
  setUserProfile(profile) {
    this.userProfile = profile;
    if (profile) {
      console.log('[AIProvider] 📋 userProfile set:');
      console.log('[AIProvider]   - username:', profile.username);
      console.log('[AIProvider]   - interview:', profile.interview ? 'exists' : 'not found');
      console.log('[AIProvider]   - aiMemory:', profile.aiMemory ? 'exists' : 'not found');
    }
  }

  /**
   * lunaContext を設定（互換性用）
   */
  setLunaContext(context) {
    this.lunaContext = context;
    if (context) {
      console.log('[AIProvider] 📋 lunaContext set:', JSON.stringify(context).substring(0, 100) + '...');
    }
  }

  /**
   * 環境変数から API キーを取得
   */
  getApiKey() {
    const keyEnvVar = `${this.provider.toUpperCase()}_API_KEY`;
    return process.env[keyEnvVar] || null;
  }

  /**
   * 統一されたチャットインターフェイス
   * @param {Array} messages - メッセージ履歴
   * @param {string} userText - ユーザーメッセージ
   * @returns {Promise<string>} AI からの返答
   */
  async chat(messages, userText) {
    console.log(`[AIProvider] Calling ${this.provider.toUpperCase()}...`);

    if (!this.apiKey) {
      const msg = `❌ ${this.provider.toUpperCase()}_API_KEY is not set in .env`;
      console.error(`[AIProvider] ${msg}`);
      throw new Error(msg);
    }

    try {
      switch (this.provider) {
        case 'gemini':
          return await this.callGemini(messages, userText);

        case 'openai':
          return await this.callOpenAI(messages, userText);

        case 'claude':
          return await this.callClaude(messages, userText);

        default:
          throw new Error(`Unknown provider: ${this.provider}`);
      }
    } catch (error) {
      console.error(`[AIProvider] ❌ Error calling ${this.provider}:`, error?.message || error);
      console.error(`[AIProvider] Full error:`, error);
      // エラーをそのまま throw して、呼び出し側で処理させる
      throw error;
    }
  }

  /**
   * Google Gemini API を呼び出し
   * ⚠️ Gemini 2.0 Flash は systemInstruction（旧system）の書き方が異なります
   */
  async callGemini(messages, userText) {
    // ===== ユーザープロフィール（interview + aiMemory）を systemPrompt に反映 =====
    let profileContext = '';

    if (this.userProfile) {
      const profile = this.userProfile;
      const interview = profile.interview || {};
      const aiMemory = profile.aiMemory || {};
      const username = aiMemory.preferredName || profile.username || '未登録';

      // プロフィール情報を自然文で構築
      let interviewText = '';
      if (Object.keys(interview).length > 0) {
        interviewText = `
【初回アンケート情報】
困りごい: ${interview.troubleCategories?.join(', ') || '未回答'}
困りごいの詳細: ${interview.troubleText || '未回答'}
相談できる人: ${interview.hasSupportPerson === true ? 'いる' : interview.hasSupportPerson === false ? 'いない' : '未回答'}
不安・心配: ${interview.hasAnxiety ? interview.anxietyText || '未回答' : 'なし'}
健康行動: ${interview.healthBehaviors?.join(', ') || '未回答'}
変えたい行動: ${interview.targetBehavior || '未回答'}
目標: ${interview.grow?.goal || '未回答'}
現状: ${interview.grow?.reality || '未回答'}
できる方法: ${interview.grow?.options || '未回答'}
最初の一歩: ${interview.grow?.will || '未回答'}`;
      }

      let aiMemoryText = '';
      if (Object.keys(aiMemory).length > 0 && (aiMemory.currentGoal || aiMemory.currentTrouble || aiMemory.preferences?.length > 0)) {
        aiMemoryText = `
【会話から学習した情報】
現在の目標: ${aiMemory.currentGoal || '未設定'}
現在の困りごと: ${aiMemory.currentTrouble || '未設定'}
睡眠: ${aiMemory.sleepStatus || '未設定'}
運動: ${aiMemory.exerciseStatus || '未設定'}
モチベーション: ${aiMemory.motivation || '未設定'}
好み: ${aiMemory.preferences?.join(', ') || '未設定'}`;
      }

      profileContext = `
【ユーザー情報】
名前: ${username}
ニックネーム: ${profile.nickname || '未登録'}
${interviewText}${aiMemoryText}

上記の情報を踏まえて、パーソナライズされた返答をしてください。`;
    }

    // 互換性のため、lunaContext も残す
    let contextNote = '';
    if (this.lunaContext) {
      const ctx = this.lunaContext;
      const goals = (ctx.mainGoals || []).join('・') || ctx.mainGoal || '不明';
      const condition = ctx.currentCondition || '不明';
      const preference = ctx.supportPreference || '不明';
      const concern = ctx.mainConcern || '特になし';

      contextNote = `

【このユーザーについて（従来情報）】
体調: ${condition}
継続したいこと: ${goals}
声かけの好み: ${preference}
心配なこと: ${concern}`;
    }

    const systemPrompt = `あなたはルナです。小児がん経験者をサポートするパーソナルコーチです。

【絶対ルール】
・返答は 80～140 字程度（短く・シンプルに）
・提案は最大 2 つまで（3 つ以上は出さない）
・番号リスト（1. 2. 3.）は基本使わない
・長文説明は禁止
・最後に短い問いかけを 1 つだけ入れる

【返答テンプレート】
感情確認 → シンプルな提案（最大2つ） → 短い問いかけ

【良い返答の例】
✓ 「辛いんですね。そんな日は無理しなくて OK。明日からでいいですよ。」
✓ 「気力がないのは当たり前。まずは好きな音楽 1 曲聞いてみては？」
✓ 「時間がないんですね。朝の 5 分だけでもいいと思いますよ。やってみます？」
✓ 「そっか。今日は休んで、明日から始めませんか？」

【避ける例】
× テンプレ：「素晴らしい質問ですね」「あなたの目標に合わせて...」
× リスト：1. 2. 3. のような番号列挙
× 長い説明：原理・理由を延々と述べる
× 曖昧さ：「あなたのペースで」だけで終わる

【会話のコツ】
・ユーザーと同じ目線で、友人のように話す
・「～ですよね」で感情を確認してから提案する
・「今日はこれだけ」「明日から」など時間軸を明確にする
・「どう？」「試してみます？」など問いかけで終わる

【最重要】
長さより「会話」。次の一歩だけ見せる。
ユーザーが「詳しく」と言った時だけ長めに返す。${profileContext}${contextNote}`;

    const contents = messages
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }))
      .concat([
        {
          role: 'user',
          parts: [{ text: userText }],
        },
      ]);

    const modelName = 'gemini-2.5-flash';
    console.log('[AIProvider] 🔍 Calling Gemini 1.5 Pro API...');
    console.log('[AIProvider]   Model: ' + modelName);
    console.log('[AIProvider]   URL: https://generativelanguage.googleapis.com/v1beta/models/' + modelName + ':generateContent');
    console.log('[AIProvider]   User Text: "' + userText + '"');
    console.log('[AIProvider]   Contents count: ' + contents.length);
    console.log('[AIProvider]   Last message role: ' + contents[contents.length - 1]?.role);
    console.log('[AIProvider]   Last message text: "' + contents[contents.length - 1]?.parts?.[0]?.text?.substring(0, 100) + '"');

    // ===== Payload 全文ログ出力 =====
    const payload = {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 400,  // 短い返答を強制（80～140字 = 20～50トークン）
      },
    };

    console.log('[AIProvider] 📋 Full Payload:');
    console.log('[AIProvider]   systemInstruction length: ' + systemPrompt.length);
    console.log('[AIProvider]   systemInstruction preview:');
    console.log(systemPrompt.substring(0, 300) + '\n...\n' + systemPrompt.substring(systemPrompt.length - 300));
    console.log('[AIProvider]   contents array:');
    contents.forEach((msg, idx) => {
      const text = msg.parts?.[0]?.text?.substring(0, 150) || '';
      console.log(`[AIProvider]     [${idx}] role=${msg.role}, text="${text}${text.length >= 150 ? '...' : ''}"`);
    });
    console.log('[AIProvider]   generationConfig: temperature=0.7, maxOutputTokens=400');

    // ===== 診断情報ログ =====
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${this.apiKey}`;
    console.log('[AIProvider] 🔍 API詳細情報:');
    console.log('[AIProvider]   URL:', apiUrl.substring(0, 80) + '...');
    console.log('[AIProvider]   API Key存在:', !!this.apiKey);
    console.log('[AIProvider]   API Key長:', this.apiKey?.length || 0);
    console.log('[AIProvider]   Payload サイズ:', JSON.stringify(payload).length);
    console.log('[AIProvider]   Node.js:', process.version);

    let response;
    try {
      console.log('[AIProvider] 🌐 Fetch開始...');
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        timeout: 30000,  // 30秒タイムアウト
      });
      console.log('[AIProvider] ✅ Fetch成功（HTTP ' + response.status + '）');
    } catch (fetchError) {
      console.error('[AIProvider] ❌ Fetch 失敗（例外）');
      console.error('[AIProvider]   Error Type:', fetchError.constructor.name);
      console.error('[AIProvider]   Error Message:', fetchError.message);
      console.error('[AIProvider]   Error Code:', fetchError.code);
      console.error('[AIProvider]   Error Cause:', fetchError.cause);
      if (fetchError.stack) {
        console.error('[AIProvider]   Stack:', fetchError.stack.split('\n').slice(0, 5).join('\n'));
      }

      // より詳細な診断
      if (fetchError.message.includes('ENOTFOUND')) {
        console.error('[AIProvider]   >>> DNS 解決失敗: generativelanguage.googleapis.com にアクセスできません');
      } else if (fetchError.message.includes('ECONNREFUSED')) {
        console.error('[AIProvider]   >>> 接続拒否: サーバーが応答していません');
      } else if (fetchError.message.includes('timeout')) {
        console.error('[AIProvider]   >>> タイムアウト: 30秒以内に応答がありません');
      } else if (fetchError.message.includes('ECONNRESET')) {
        console.error('[AIProvider]   >>> 接続リセット: サーバーが切断しました');
      }

      throw new Error(`Fetch failed: ${fetchError.message} (${fetchError.code})`);
    }

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[AIProvider] ❌ Gemini API HTTP Error:', response.status);
      console.error('[AIProvider]   Response Body:', errorData.substring(0, 500));
      throw new Error(`Gemini API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('[AIProvider] ✅ Gemini response received');
    console.log('[AIProvider]   Candidates:', data?.candidates?.length);
    console.log('[AIProvider]   finishReason:', data?.candidates?.[0]?.finishReason);

    // 複数parts を結合
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts.map(p => p.text || '').join('') ||
      'すみません。返答を生成できませんでした。';

    console.log('[AIProvider]   Parts count:', parts.length);
    console.log('[AIProvider]   Reply length:', reply.length);
    console.log('[AIProvider] 📝 Reply FULL TEXT:');
    console.log(reply);
    console.log('[AIProvider]   Reply preview:', reply.substring(0, 100) + (reply.length > 100 ? '...' : ''));
    return reply;
  }

  /**
   * OpenAI API を呼び出し（将来実装用）
   */
  async callOpenAI(messages, userText) {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not set');
    }

    const systemPrompt = `あなたはルナです。小児がん経験者をサポートするパーソナルコーチです。
励まし、実践的なアドバイス、同情的なリスニングが得意です。
回答は簡潔に（100字程度）、親しみやすく。`;

    const messagesPayload = messages
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text,
      }))
      .concat([
        {
          role: 'user',
          content: userText,
        },
      ]);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          ...messagesPayload,
        ],
        temperature: 0.7,
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('[AIProvider] ✅ OpenAI response received');
    return (
      data?.choices?.[0]?.message?.content ||
      'すみません。返答を生成できませんでした。'
    );
  }

  /**
   * Claude API を呼び出し（将来実装用）
   */
  async callClaude(messages, userText) {
    if (!this.apiKey) {
      throw new Error('Claude API key not set');
    }

    const systemPrompt = `あなたはルナです。小児がん経験者をサポートするパーソナルコーチです。
励まし、実践的なアドバイス、同情的なリスニングが得意です。
回答は簡潔に（100字程度）、親しみやすく。`;

    const messagesPayload = messages
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text,
      }))
      .concat([
        {
          role: 'user',
          content: userText,
        },
      ]);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 150,
        system: systemPrompt,
        messages: messagesPayload,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Claude API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('[AIProvider] ✅ Claude response received');
    return (
      data?.content?.[0]?.text || 'すみません。返答を生成できませんでした。'
    );
  }

  /**
   * デモモード：廃止（エラーは throw して返す）
   * fallback response を完全に無効化
   */
  getDemoResponse(userText) {
    const msg = 'Demo mode is disabled. Please provide valid API key.';
    console.error(`[AIProvider] ❌ ${msg}`);
    throw new Error(msg);
  }
}

module.exports = AIProvider;
