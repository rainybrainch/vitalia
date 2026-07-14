# Vitalia 開発レポート（2026-07-01）

## 📊 本日の成果

### ✅ 実装完了機能

#### 1. **会話型オンボーディングUI**
- 7問のアンケートを会話風で表示
- ルナキャラクターとの対話イメージ
- 進捗バー表示（N/7形式）
- ナビゲーションボタン（前へ・次へ・開始する）

**質問構成：**
1. 体調確認（単一選択）
2. 今いちばん続けたいこと（**複数選択**）
3. 運動への自信（単一選択）
4. 食事改善への自信（単一選択）
5. 声かけの好み（単一選択）
6. 不安なこと（単一選択 ※次回リリースで複数選択化）
7. フリーテキスト入力

#### 2. **Firestore データ永続化**
```javascript
// 2階層構造での保存

// 層1: 研究用詳細データ
users/{userId}/initialSurvey/latest
├── userId
├── userName
├── participationCode
├── completedAt
├── startedAt
├── currentCondition
├── mainGoals: ["exercise", "food"]  // 複数選択対応
├── exerciseConfidence
├── foodConfidence
├── supportPreference
├── mainConcern
├── freeNote
└── version: 1

// 層2: ルナAIが参照するコンテキスト
users/{userId}.lunaContext
├── currentCondition
├── mainGoals: ["exercise", "food"]  // 複数選択対応
├── mainGoal: "exercise"  // 互換性（最初の1件）
├── exerciseConfidence
├── foodConfidence
├── supportPreference
├── mainConcern
├── freeNote
└── updatedAt
```

#### 3. **ルナAI Coach API サーバー**

**ファイル構成：**
- `ai-provider.js`: Gemini APIの抽象化層
- `api-server.js`: Express.js ローカル開発サーバー
- `setup-env.js`: 環境変数セットアップウィザード

**エンドポイント：**
```
POST http://localhost:5001/api/gemini-coach

Request:
{
  "userId": "user123",
  "history": [
    { "role": "user", "text": "..." },
    { "role": "model", "text": "..." }
  ],
  "userText": "今週のおすすめの運動を教えてください"
}

Response:
{
  "reply": "ルナの返答テキスト",
  "success": true,
  "provider": "GEMINI"
}
```

**API機能：**
- Firebase Admin SDK でユーザーコンテキスト取得
- lunaContext を systemInstruction に動的に反映
- Gemini 1.5 Pro でテキスト生成
- エラー詳細情報をブラウザに返す

#### 4. **セキュリティ対策**

`.gitignore` に追加：
```
.env
firebase-service-account.json
.env.local
.env.*.local
```

配置ファイル：
- `.env.example`: サンプル環境変数
- `firebase-service-account.example.json`: サンプルサービスアカウント（予定）

#### 5. **ドキュメント整備**
- `SETUP_COACH_API.md`: API サーバーセットアップガイド
- `FIRESTORE_LUNA_GUIDE.md`: Firestore構造とデータ保存の詳細
- `VERIFICATION_CHECKLIST.md`: 検証チェックリスト

---

## 🔴 既知の課題

### 優先度1: ルナAIの返答品質
**現象：**
```
ユーザー「続けるのが少し辛くなってきました。」
ルナ（現在）「ご指摘ありがとうございます。あなたの目標に合わせてサポートします。」
```

**原因：**
- systemPrompt がテンプレート文言を許可していた
- Gemini API で demo/fallback response に落ちている可能性
- lunaContext の反映が不十分

**対応予定：**
1. Gemini API ペイロル全文をログに出力して検証
2. systemPrompt の禁止文言から定型句を完全に削除
3. lunaContext が空でも質問に直接答えるロジック
4. fallback response の完全無効化

### 優先度2: オンボーディングUIの世界観統一
**問題：**
- 現在のUIが「ベージュ背景・白カード・茶色ボタン」
- ログイン画面・ホーム画面との世界観が異なる
- 「別アプリ」のように見える

**対応予定：**
1. 背景を星空グラデーション（ログイン画面と統一）
2. Glassmorphism ガラス風カード
3. 紫系グラデーションボタン
4. ルナ立ち絵を大きく表示
5. チャット吹き出し風UI
6. テキストアニメーション（文字送り）

### 優先度3: ホーム画面リデザイン
**計画：**
- 5タブ構成（ホーム / 記録 / AI / 冒険 / 成長）
- ホームシンプル化（スクロール減）
- 本日の進捗・ミッション・ルナボタン集約

---

## 🛠️ 技術スタック

```
フロントエンド:
- HTML5 + Vanilla JavaScript
- localStorage + Firestore DB
- Firebase Authentication

バックエンド:
- Node.js + Express.js
- Firebase Admin SDK
- Google Gemini API 1.5 Pro

開発環境:
- npm / package.json
- dotenv（環境変数管理）
- .gitignore（セキュリティ）

デプロイ:
- GitHub（ソースコード管理）
- ローカル開発サーバー（port 5001）
```

---

## 📝 テスト実施状況

### ✅ 実装テスト
- [x] 質問2複数選択の UI 動作
- [x] mainGoals を配列で保存
- [x] Firestore への保存確認
- [x] Gemini 1.5 Pro への API 呼び出し

### ⏳ 今後のテスト
- [ ] ルナAIの会話品質（systemPrompt 最適化後）
- [ ] オンボーディング UIデザイン
- [ ] ホーム画面の 5タブ動作
- [ ] エンドツーエンドテスト（初回登録〜AI相談）

---

## 🔧 セットアップ手順

### 1. リポジトリクローン
```bash
git clone https://github.com/rainybrainch/vitalia.git
cd vitalia
```

### 2. 環境変数設定
```bash
# .env.example をコピー
cp .env.example .env

# 編集
nano .env
```

設定内容：
```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_api_key_here
```

### 3. Firebase Service Account 設定

Firebase Console から `firebase-service-account.json` をダウンロード：

1. Firebase Console → プロジェクト設定
2. サービスアカウント → 新しい秘密鍵を生成
3. JSON をダウンロード → プロジェクトルートに配置

### 4. Node.js 依存関係
```bash
npm install
```

### 5. API サーバー起動
```bash
npm run dev
```

ターミナル出力：
```
🚀 Server running at: http://localhost:5001
📍 AI Coach Endpoint: POST http://localhost:5001/api/gemini-coach
```

### 6. game.html をブラウザで開く
```
http://localhost:8000/game.html
```

---

## 📌 次回実装予定

### フェーズ1: ルナAI会話品質向上（優先度1）
- systemPrompt 完全リビジョン
- Gemini API ペイロード検証
- demo/fallback 無効化
- lunaContext 統合検証

### フェーズ2: オンボーディング UIリデザイン（優先度2）
- 星空背景 + グラデーション
- Glassmorphism カード
- ルナ立ち絵表示
- チャット風UI
- アニメーション（吹き出し・文字送り）
- 質問6も複数選択化

### フェーズ3: ホーム画面リデザイン（優先度3）
- 5タブ構成実装
- 本日の進捗集約
- スクロール量削減
- 既存機能の再配置

### フェーズ4: GitHub Actions CI/CD
- 自動テスト実行
- リント・フォーマット自動化
- デプロイ自動化

---

## 💡 設計思想

### Vitalia の3層構造
1. **ユーザーレイヤー**: game.html（ブラウザUI）
2. **API レイヤー**: api-server.js（AI + Firestore）
3. **AI レイヤー**: ai-provider.js（Gemini 統合）

### データフロー
```
ユーザー入力
   ↓
callCoachProxy() で API 呼び出し
   ↓
api-server.js: userId からコンテキスト取得
   ↓
Firestore: lunaContext 読み込み
   ↓
ai-provider.js: systemPrompt に反映
   ↓
Gemini API: テキスト生成
   ↓
ブラウザに返答表示
```

### セキュリティ原則
- 機密情報は `.gitignore` で除外
- 環境変数は `.env` で管理
- API キーはコミット対象外
- firebase-service-account.json は ローカル専用

---

## 📞 ユーザーへのお願い

**確認が必要な項目：**

1. ローカルテストの実施
   - オンボーディングの複数選択動作確認
   - Firestore への保存確認
   - API サーバーのエラーログ確認

2. ルナAI の返答品質フィードバック
   - systemPrompt の有効性確認
   - 固定文ではなく実返答になっているか
   - lunaContext の反映状況

3. UI/UX フィードバック
   - オンボーディング画面の違和感
   - ホーム画面の改善希望箇所

---

**レポート作成日:** 2026-07-01  
**実装エンジニア:** Claude Code + RBAI Inc.  
**次回対応予定:** 2026-07-02（ルナAI会話品質向上）

---

## 📈 GitHub 統計

| 項目 | 値 |
|---|---|
| コミット | feat: implement Luna onboarding and AI coaching foundation |
| 変更ファイル数 | 10 |
| 追加行 | 11,181 |
| 削除行 | 504 |
| ステージ対象外 | .env, firebase-service-account.json |

**最新コミット:** `7f67dad`

