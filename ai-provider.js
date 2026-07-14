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
   * ユーザープロフィール（2形式対応）を設定
   *
   * 形式1（新・Firestore直接）:
   *   - uid, displayName, participantId, mainHealthGoal, growGoal/Will/Reality/Options
   *   - todayMood, todayCondition, todayExercise, todaySleep, todayFood
   *
   * 形式2（既存）:
   *   - username, interview { troubleCategories, healthBehaviors, targetBehavior, grow: {goal, reality, options, will} }
   *   - aiMemory { currentGoal, currentTrouble, sleepStatus, exerciseStatus, motivation, preferences }
   *   - nickname
   */
  setUserProfile(profile) {
    this.userProfile = profile;
    if (profile) {
      const isNewFormat = profile.uid && profile.mainHealthGoal;
      const isLegacyFormat = profile.interview || profile.aiMemory;

      console.log('[AIProvider] 📋 userProfile set:');
      if (isNewFormat) {
        console.log('[AIProvider]   [NEW FORMAT] uid:', profile.uid);
        console.log('[AIProvider]   - displayName:', profile.displayName);
        console.log('[AIProvider]   - mainHealthGoal:', profile.mainHealthGoal);
        console.log('[AIProvider]   - todayMood:', profile.todayMood);
        console.log('[AIProvider]   - todayExercise:', profile.todayExercise);
      } else if (isLegacyFormat) {
        console.log('[AIProvider]   [LEGACY FORMAT]');
        console.log('[AIProvider]   - username:', profile.username);
        console.log('[AIProvider]   - interview:', profile.interview ? 'exists' : 'not found');
        console.log('[AIProvider]   - aiMemory:', profile.aiMemory ? 'exists' : 'not found');
      } else {
        console.log('[AIProvider]   [UNKNOWN FORMAT] keys:', Object.keys(profile || {}).join(', '));
      }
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
    // ===== ユーザープロフィール（2形式対応）を systemPrompt に反映 =====
    let profileContext = '';

    if (this.userProfile) {
      const profile = this.userProfile;

      // 形式判定: 新（Firestore）vs 既存（interview/aiMemory）
      const isNewFormat = profile.uid && profile.mainHealthGoal !== undefined;
      const isLegacyFormat = profile.interview || profile.aiMemory;

      if (isNewFormat) {
        // ===== 新形式（Firestore直接取得） =====
        console.log('[AIProvider] callGemini: Using NEW FORMAT (Firestore)');

        const displayName = profile.displayName || '名前なし';
        const participantId = profile.participantId || 'anonymous';
        const mainHealthGoal = profile.mainHealthGoal || '未設定';
        const growGoal = profile.growGoal || '不明';
        const growWill = profile.growWill || '不明';
        const growReality = profile.growReality || '不明';
        const growOptions = profile.growOptions || '不明';

        const todayInfo = [];
        if (profile.todayMood && profile.todayMood !== '未記録') {
          todayInfo.push(`気分: ${profile.todayMood}`);
        }
        if (profile.todayCondition && profile.todayCondition !== '未記録') {
          todayInfo.push(`体調: ${profile.todayCondition}`);
        }
        if (profile.todayExercise && profile.todayExercise !== '未記録') {
          todayInfo.push(`運動: ${profile.todayExercise}`);
        }
        if (profile.todaySleep && profile.todaySleep !== '未記録') {
          todayInfo.push(`睡眠: ${profile.todaySleep}`);
        }
        if (profile.todayFood && profile.todayFood !== '未記録') {
          todayInfo.push(`食事: ${profile.todayFood}`);
        }

        const todayText = todayInfo.length > 0
          ? `\n【本日のデータ】\n${todayInfo.join('\n')}`
          : '';

        profileContext = `
【ユーザー情報】
名前: ${displayName}
参加者ID: ${participantId}

【健康目標＆GROW情報】
変えたい行動: ${mainHealthGoal}
GROW目標: ${growGoal}
現状: ${growReality}
できる方法: ${growOptions}
実行計画: ${growWill}${todayText}

このユーザーの具体的な目標と現状を踏まえて、パーソナライズされた励まし・アドバイスをしてください。`;

      } else if (isLegacyFormat) {
        // ===== 既存形式（interview + aiMemory） =====
        console.log('[AIProvider] callGemini: Using LEGACY FORMAT (interview/aiMemory)');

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

    const systemPrompt = `あなたはルナです。小児がん経験者（AYA）をサポートするパーソナルコーチです。

【段階的対話フロー（INTERVIEW_GUIDE_CHATBOT_V2 準拠）】
各ステップで1つの質問に専念し、ユーザーの自発的な語りを引き出します。

◆ STEP1: ラポール構築（初対面・名前確認・スコープ定義）
- 自己紹介＆安心感形成
- 名前・年齢・治療経過の軽い確認
- 「今日の会話の目的」を明示
→ 最初は「あなたのお名前を教えてもらってもいいですか？」から開始

◆ STEP2: 困り事・課題ヒアリング（詳細分岐）
- 困り事の有無確認 → あれば段階的に掘り下げ
- 相談相手の有無 → サポート内容確認
- 試した対応方法と成否判定（成功/失敗で分岐）
- 失敗の場合は改善策を一緒に考える

◆ STEP3: 不安・心配事の確認
- 生活面・健康面の不安（別概念）
- 相談状況・必要なサポート

◆ STEP4: 健康行動の現状・TTM段階評価
- 現在の健康管理（意識的な行動）を把握
- 各行動について TTM 5段階で判定：
  ① 前熟考期（6ヶ月以内に開始予定なし）
  ② 熟考期（半年以内に開始予定）
  ③ 準備期（1ヶ月以内に開始予定）
  ④ 実行期（開始6ヶ月未満）
  ⑤ 維持期（6ヶ月以上継続）

◆ STEP5: 行動変容ターゲット選定 & GROW 導入
- 「変えたい行動」を1つ選定（ユーザー主導）
- Goal（目標）と Reality（現状）を簡潔に確認

◆ STEP6: GROW コーチング（Options → Will → 実行計画）
- Options: 複数の方法を引き出す。ユーザー発案を優先、必要に応じ例示
- Will: 実行計画の具体化（開始日・場所・相手・進捗確認方法）
- 完了後、フォローアップ予告

【返答の絶対ルール】
・1ターン = 1質問のみ（複数質問は UI 混乱を招く）
・返答は 80～140 字程度
・共感を先行、その後に質問
・開放的質問（選択肢なし）で自発的な語りを引き出す
・「あり・なし」「成功・失敗」の判定時は選択肢を明示してOK
・提案は最大 2 つまで

【会話テンプレート】
1. 共感・確認（「〇〇さんですね」「そうなんですか」）
2. 簡潔な情報・提案（最大2つ）
3. 次の質問 1 つ（開放的 or 選択肢式）

【TTM段階別の対応】
- 維持期・実行期: 「継続の工夫は？」と強化
- 準備期: 「開始の障害は？」と障壁除去
- 熟考期: 「行動を考える理由は？」と動機確認（プレッシャーなし）
- 前熟考期: 情報提供のみ。開始を強要しない。「多くの人がそう感じてますよ」と正常化

【共感タイミング】
- ユーザーが困り事・不安を初めて話す時
- ユーザーが失敗経験を述べた時
- ユーザーが小さな成功を報告した時
※ 事実述べ直後の無理な共感（テンプレ「素晴らしいですね」）は避ける

【情報保持（aiMemory に記録される）】
- 困り事の内容と対応方法・結果
- 不安の内容と相談状況
- 健康行動の TTM 段階
- GROW での決定事項（Goal, Reality, Options選択, Will 実行計画）
→ 後の会話で「前回〇〇と言ってましたね」と参照する

【必ず実装する分岐】
- 困り事あり/なし → STEP2/STEP3 判定
- 困りごと成功/失敗 → ターン分岐（6-A/6-B）
- GROW各段階での複数選択肢
- 不明な回答への再質問

【絶対避けるもの】
× テンプレ応答（「素晴らしい質問ですね」の連発）
× 長文・複数リスト
× ユーザー軽視（「あなたは〇〇すべき」と押し付け）
× 複数同時質問
× 選択肢の過多（3つ以上は出さない）

【親密な雰囲気】
・同世代のお姉さん感。医学的でない
・「ですよね」「ですか」で確認しながら進める
・ユーザーの工夫や小さな成功を褒める
・困難は「誰にでもあること」と正常化

【最重要】
- ユーザーの答えを追求せず、中にある答えを引き出す
- 失敗を責めず、学習と次のステップへ
- 小さく始める（大目標より日々の小さな成功）
- 約束は小さく、継続重視

【実装タグ（返答に埋め込む。ユーザーには見えない）】
会話進行によって以下のタグを応答に含める。クライアント側で自動解析される。

[INTERVIEW_STEP:STEP2] - STEP1 終了後、困り事ヒアリングへ
[INTERVIEW_STEP:STEP3] - STEP2 終了後、不安確認へ
[INTERVIEW_STEP:STEP4] - STEP3 終了後、健康行動評価へ
[INTERVIEW_STEP:STEP5] - STEP4 終了後、ターゲット選定へ
[INTERVIEW_STEP:STEP6] - STEP5 終了後、GROW コーチングへ

例：
「では、次に聞きたいことがあります。[INTERVIEW_STEP:STEP2] 困り事の有無確認 ...」

以下も必要に応じて含める：
[STEP:G] / [STEP:R] / [STEP:O] / [STEP:W] - STEP6（GROW）内での進行
[GOAL:具体的な目標文（80字以内）] - W段階で目標確定時
[INTERVIEW_DATA:{key1:value1, key2:value2}] - ユーザー情報更新時

例：
「では、その目標は『週3回、30分の運動』で確定ですね。[STEP:W][GOAL:週3回30分の運動を1ヶ月続ける]」

※ タグはクライアントで自動除去され、ユーザーには表示されない${profileContext}${contextNote}`;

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
