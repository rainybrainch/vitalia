#!/usr/bin/env node
// ============================================
// Vitalia ローカル開発用 API サーバー
// ============================================
// 起動: node api-server.js
// エンドポイント: http://localhost:5001/api/gemini-coach

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const AIProvider = require('./ai-provider');

const app = express();
const PORT = process.env.PORT || 5001;

// AI プロバイダーを初期化
const aiProvider = new AIProvider();

// Firebase Admin SDK 初期化（lunaContext 取得用）
let db = null;
try {
  const admin = require('firebase-admin');
  const serviceAccount = require('./firebase-service-account.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://shonigann.firebaseapp.com'
  });
  db = admin.firestore();
  console.log('[API] ✅ Firebase Admin SDK initialized');
} catch (err) {
  console.log('[API] ⚠️  Firebase Admin SDK not available. lunaContext integration disabled.');
  console.log('[API]   Error:', err.message);
}

// ========== ミドルウェア ==========
app.use(cors());
app.use(express.json());

// ========== AI Coach エンドポイント（複数プロバイダー対応） ==========
app.post('/api/gemini-coach', async (req, res) => {
  console.log('[API] ════════════════════════════════════════');
  console.log('[API] POST /api/gemini-coach');
  console.log(`[API] Provider: ${aiProvider.provider.toUpperCase()}`);

  const { history, userText, userId } = req.body;

  // userText を詳細ログ
  console.log('[API] User Text: "' + (userText || 'EMPTY') + '"');
  console.log('[API] UserId: "' + (userId || 'EMPTY') + '"');
  console.log('[API] History length: ' + (history?.length || 0));

  // バリデーション
  if (!userText) {
    console.error('[API] ❌ userText is empty or missing');
    return res.status(400).json({ error: 'userText is required' });
  }

  try {
    // ユーザープロフィール（interview + aiMemory）を Firebase から取得
    let userProfile = null;
    if (db && userId) {
      try {
        console.log('[API] Fetching user profile for userId:', userId);
        const userDoc = await db.collection('users').doc(userId).get();
        if (userDoc.exists) {
          userProfile = userDoc.data();
          console.log('[API] ✅ User profile found');
          console.log('[API]   - username:', userProfile.username);
          console.log('[API]   - interview:', userProfile.interview ? 'exists' : 'not found');
          console.log('[API]   - aiMemory:', userProfile.aiMemory ? 'exists' : 'not found');

          // aiProvider にプロフィール情報をセット
          aiProvider.setUserProfile(userProfile);

          // 互換性のため、lunaContext もセット
          if (userProfile.lunaContext) {
            aiProvider.setLunaContext(userProfile.lunaContext);
          }
        } else {
          console.log('[API] ℹ️  User document not found for userId:', userId);
          aiProvider.setUserProfile(null);
          aiProvider.setLunaContext(null);
        }
      } catch (fbErr) {
        console.warn('[API] ⚠️  Failed to fetch user profile:', fbErr.message);
        aiProvider.setUserProfile(null);
        aiProvider.setLunaContext(null);
      }
    } else {
      aiProvider.setUserProfile(null);
      aiProvider.setLunaContext(null);
    }

    console.log('[API] Calling AIProvider.chat()...');

    // AIProvider を使用してチャット
    const reply = await aiProvider.chat(history || [], userText);

    console.log('[API] ✅ Success.');
    console.log('[API] Reply length: ' + reply.length);
    console.log('[API] Reply preview: "' + reply.substring(0, 100) + '"');
    console.log('[API] ════════════════════════════════════════');

    res.json({
      reply,
      success: true,
      provider: aiProvider.provider.toUpperCase()
    });
  } catch (error) {
    console.error('[API] ❌ ❌ ❌ エラーが発生しました ❌ ❌ ❌');
    console.error('[API]');
    console.error('[API] 【エラー詳細情報】');
    console.error('[API]   Error Type:', error.constructor.name);
    console.error('[API]   Error Message:', error.message);
    console.error('[API]   Error Code:', error.code || 'N/A');
    console.error('[API]   Error Name:', error.name);
    console.error('[API]   Has Cause:', !!error.cause);
    if (error.cause) {
      console.error('[API]   Cause:', error.cause);
    }
    console.error('[API]');
    console.error('[API] 【スタックトレース】');
    if (error.stack) {
      error.stack.split('\n').slice(0, 10).forEach(line => {
        console.error('[API]   ' + line);
      });
    }
    console.error('[API]');
    console.error('[API] 【診断情報】');
    console.error('[API]   userId:', userId || 'N/A');
    console.error('[API]   Provider:', aiProvider.provider);
    console.error('[API]   API Key exists:', !!process.env.GEMINI_API_KEY);
    console.error('[API]   Node version:', process.version);
    console.error('[API]');
    console.log('[API] ════════════════════════════════════════');

    // エラーレスポンスをクライアントに返す（定型文ではなくエラー内容）
    const errorMessage = error.message || 'Unknown error';
    const errorDetails = {
      error: `${aiProvider.provider.toUpperCase()} API Error`,
      message: errorMessage,
      errorName: error.name,
      errorCode: error.code,
      timestamp: new Date().toISOString(),
      success: false
    };

    // ログにもエラー詳細を出力
    console.error('[API] Error Response:', errorDetails);

    res.status(500).json(errorDetails);
  }
});

// ========== ヘルスチェック ==========
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ========== サーバー起動 ==========
app.listen(PORT, () => {
  const providerStatus = aiProvider.apiKey ? '✅ Set' : '❌ Not set (using demo mode)';
  const providerName = aiProvider.provider.toUpperCase();
  const apiKeyEnvVar = `${providerName}_API_KEY`;

  console.log(`
  ╔════════════════════════════════════════╗
  ║ Vitalia API Server (Local Development) ║
  ╚════════════════════════════════════════╝

  🚀 Server running at: http://localhost:${PORT}

  📍 AI Coach Endpoint:
     POST http://localhost:${PORT}/api/gemini-coach

  🤖 AI Provider Configuration:
     - AI_PROVIDER: ${providerName}
     - ${apiKeyEnvVar}: ${providerStatus}
     - SERVER_PORT: ${PORT}

  ℹ️  Notes:
     - If API key is not set, responses will be generated locally (demo mode)
     - To use actual API: set ${apiKeyEnvVar} in .env file
     - To switch provider: change AI_PROVIDER in .env (gemini, openai, claude)

  📚 Setup Guide:
     $ node setup-env.js

  Press Ctrl+C to stop the server.
  `);
});

// ========== エラーハンドリング ==========
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});
