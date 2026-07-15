/**
 * Vercel Serverless Function: Gemini AI Coach
 * 
 * Firebase Hosting からのリクエストを受け取り、
 * Gemini API を呼び出して AI コーチング応答を返す
 */

const AIProvider = require('../ai-provider');

// API キーを環境変数から取得
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';

// AI プロバイダーを初期化
const aiProvider = new AIProvider();

module.exports = async (req, res) => {
  // CORS ヘッダー追加
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // OPTIONS リクエストに対応
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // POST のみ受け付ける
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { history, userText, userId } = req.body;

    // バリデーション
    if (!userText) {
      return res.status(400).json({ error: 'userText is required' });
    }

    console.log('[Vercel API] 🚀 Request received');
    console.log('[Vercel API]   userText length:', userText.length);
    console.log('[Vercel API]   provider:', AI_PROVIDER);

    // APIキー確認
    if (!GEMINI_API_KEY) {
      console.error('[Vercel API] ❌ GEMINI_API_KEY not set');
      return res.status(500).json({
        error: 'API key not configured',
        success: false
      });
    }

    // AI プロバイダーで Chat を実行
    const reply = await aiProvider.chat(history || [], userText);

    console.log('[Vercel API] ✅ AI response generated');
    console.log('[Vercel API]   reply length:', reply.length);

    res.status(200).json({
      reply,
      success: true,
      provider: AI_PROVIDER.toUpperCase(),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Vercel API] ❌ Error:', error.message);

    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
      success: false
    });
  }
};
