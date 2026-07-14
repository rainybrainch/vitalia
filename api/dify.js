/**
 * Dify API プロキシ（バックエンド）
 * フロントエンドから API キーを隠蔽し、サーバー側で API 呼び出しを処理
 *
 * 環境変数: DIFY_API_KEY
 */

module.exports = async (req, res) => {
  // CORS 対応
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const difyApiKey = process.env.DIFY_API_KEY;

    if (!difyApiKey) {
      console.error('[Dify] API key not configured in environment');
      res.status(500).json({ error: 'Dify API key not configured' });
      return;
    }

    const { message, profile_context, userId, conversationId } = req.body;

    if (!message) {
      res.status(400).json({ error: 'message is required' });
      return;
    }

    const payload = {
      inputs: {
        query: message,
        profile_context: profile_context || ''
      },
      response_mode: 'blocking',
      user: userId || 'anonymous',
      conversation_id: conversationId || ''
    };

    console.log('[Dify-Backend] Chat request:', {
      userId,
      messageLength: message.length,
      timestamp: new Date().toISOString()
    });

    const difyResponse = await fetch('https://api.dify.ai/v1/workflows/run', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${difyApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: 30000
    });

    if (!difyResponse.ok) {
      const errorText = await difyResponse.text();
      console.error('[Dify-Backend] Error:', {
        status: difyResponse.status,
        statusText: difyResponse.statusText,
        body: errorText
      });
      res.status(difyResponse.status).json({
        error: `Dify API error: ${difyResponse.statusText}`,
        details: errorText
      });
      return;
    }

    const responseData = await difyResponse.json();

    console.log('[Dify-Backend] Success:', {
      userId,
      outputLength: JSON.stringify(responseData).length
    });

    res.status(200).json(responseData);
  } catch (error) {
    console.error('[Dify-Backend] Exception:', error.message);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
};
