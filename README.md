# Vitalia - 小児がん経験者向け AI コーチングシステム

**プロジェクト名:** Vitalia v1.0.0  
**ステータス:** 🟢 **本番運用中（LIVE）**  
**ホスティング URL:** https://shounigann.web.app  
**リリース日:** 2026-07-08

---

## 📖 プロジェクト概要

Vitalia は、小児がん経験者（AYA: Adolescents and Young Adults）向けの段階的インタビュー・AI コーチングシステムです。

### 主要機能

- **6段階インタビュー流（STEP 0-6）**
  - STEP 1: ラポール構築（名前・年齢）
  - STEP 2: 困り事ヒアリング（課題分析）
  - STEP 3: 不安確認（心理的評価）
  - STEP 4: TTM 評価（行動変容ステージ）
  - STEP 5: ターゲット選定（運動・食事・睡眠）
  - STEP 6: GROW コーチング（目標設定）

- **AI コーチング統合**
  - Google Gemini API による自動コーチング
  - ユーザーの困り事に合わせたパーソナライズ対応

- **データ保存**
  - Firebase Authentication によるユーザー認証
  - Firestore による非同期データ保存

---

## 🏗️ ドキュメント体系

### 📋 運用ドキュメント（v1.0.0 本番運用用）

| ドキュメント | 目的 | 対象者 | 更新頻度 |
|-----------|------|--------|---------|
| [**OPERATION_MANUAL.md**](./OPERATION_MANUAL.md) | 日次・週次・月次運用手順 | 運用チーム | 月次 |
| [**MONITORING_GUIDE.md**](./MONITORING_GUIDE.md) | 監視・ダッシュボード・アラート設定 | 監視担当者 | 週次 |
| [**KPI_SPECIFICATION.md**](./KPI_SPECIFICATION.md) | KPI 定義・計測方法・目標値 | ビジネス責任者 | 月次 |
| [**KPI_EVENT_MAPPING.md**](./KPI_EVENT_MAPPING.md) | イベント計測の実装・Firestore マッピング | 開発チーム | 都度 |
| [**OPERATION_START_CHECKLIST.md**](./OPERATION_START_CHECKLIST.md) | 初日・1週間・1ヶ月運用チェック | 運用責任者 | 使用時 |
| [**RELEASE_PROCESS.md**](./RELEASE_PROCESS.md) | デプロイ・ロールバック・リリースプロセス | 開発リード | 参照 |
| [**HOTFIX_POLICY.md**](./HOTFIX_POLICY.md) | 本番緊急対応・ホットフィックス判定基準 | 運用責任者・開発チーム | 参照 |

### 📋 開発計画ドキュメント

| ドキュメント | 目的 | 対象者 |
|-----------|------|--------|
| [**V1.0.1_DEVELOPMENT_PLAN.md**](./V1.0.1_DEVELOPMENT_PLAN.md) | v1.0.1 開発計画・タスク一覧・スケジュール | 開発チーム・PM |
| [**TECHNICAL_DEBT_AND_ROADMAP.md**](./TECHNICAL_DEBT_AND_ROADMAP.md) | 技術的負債・3年ロードマップ | 開発リード・CTO |

### 📋 リリース・品質ドキュメント

| ドキュメント | 目的 | ステータス |
|-----------|------|----------|
| [**RELEASE_NOTES_v1.0.0.md**](./RELEASE_NOTES_v1.0.0.md) | v1.0.0 ユーザー向けリリースノート | ✅ 公開済み |
| [**UAT_FINAL_REPORT.md**](./UAT_FINAL_REPORT.md) | v1.0.0 本番リリース前 UAT テスト結果 | ✅ 完了 |
| [**PROJECT_STATUS_v1.0.0.md**](./PROJECT_STATUS_v1.0.0.md) | v1.0.0 プロジェクト完成度・実装状況 | ✅ 完了 |

### 📋 技術・実装ドキュメント

| ドキュメント | 目的 |
|-----------|------|
| [**FINAL_IMPLEMENTATION_REPORT.md**](./FINAL_IMPLEMENTATION_REPORT.md) | v1.0.0 実装詳細・技術仕様 |
| [**DEPLOYMENT_REPORT.md**](./DEPLOYMENT_REPORT.md) | Firebase Hosting デプロイ手順・確認 |
| [**IMPLEMENTATION_SUMMARY.md**](./IMPLEMENTATION_SUMMARY.md) | v1.0.0 機能実装サマリー |
| [**INTERVIEW_GUIDE.md**](./INTERVIEW_GUIDE.md) | インタビュー流・質問詳細 |

---

## 🚀 クイックスタート

### 1. 環境確認

```bash
# リポジトリ確認
ls -la

# Firebase プロジェクト確認
firebase projects:list
# > shounigann（本番環境）

# Node.js バージョン確認
node --version
# v18.x 以上推奨
```

### 2. 初期セットアップ

```bash
# Firebase CLI の認証
firebase login

# 開発環境での確認（オプション）
firebase emulators:start

# 本番環境での確認
firebase hosting:channel:list --project=shounigann
```

### 3. ライブサイトへのアクセス

```
https://shounigann.web.app
```

---

## 📊 運用ダッシュボード

### Firebase Console
- [Authentication（ユーザー管理）](https://console.firebase.google.com/project/shounigann/authentication)
- [Firestore（データベース）](https://console.firebase.google.com/project/shounigann/firestore)
- [Hosting（ホスティング）](https://console.firebase.google.com/project/shounigann/hosting)

### Google Cloud Console
- [Cloud Logging（ログ監視）](https://console.cloud.google.com/logs/query?project=shounigann)
- [Cloud Monitoring（メトリクス）](https://console.cloud.google.com/monitoring?project=shounigann)

---

## 📈 KPI ダッシュボード

### 日次監視対象（毎朝 09:00 確認）

| KPI | 目標値 | 計測方法 | ダッシュボード |
|-----|--------|---------|----------|
| **新規登録数** | 200/日 | Firestore SQL | [Firebase Console](https://console.firebase.google.com/project/shounigann/authentication) |
| **Firestore エラーレート** | <0.1% | Cloud Logging | [Cloud Logging](https://console.cloud.google.com/logs/query?project=shounigann) |
| **ページロード時間（P95）** | <5秒 | Google Analytics | [Google Analytics](https://analytics.google.com) |
| **ホスティング エラーレート** | <1% | Firebase Console | [Firebase Hosting](https://console.firebase.google.com/project/shounigann/hosting) |

詳細は [**KPI_SPECIFICATION.md**](./KPI_SPECIFICATION.md) を参照。

---

## 🔄 運用フロー

### 日次運用（毎日 09:00）

```
1. 監視担当者がログイン
2. Firebase Console で以下確認：
   ├─ 前日ユーザー登録数
   ├─ エラーログ件数
   ├─ Firestore 読み書き数
   └─ ホスティング アクセス数

3. アラートがあれば以下を実施：
   ├─ Cloud Logging で詳細確認
   ├─ エラーの種類を分類
   └─ 必要に応じて開発チームにエスカレーション

→ 実施内容は [OPERATION_MANUAL.md](./OPERATION_MANUAL.md) 参照
```

### 週次レビュー（毎週月曜 09:00）

```
1. 前週の KPI 集計
2. ユーザー行動分析
3. エラートレンド分析
4. 次週の施策決定

→ 実施内容は [OPERATION_MANUAL.md](./OPERATION_MANUAL.md) 参照
```

### 本番リリース（スケジュール決定時）

```
1. デプロイ前チェック
   [RELEASE_PROCESS.md](./RELEASE_PROCESS.md) の チェックリスト実施

2. ステージング環境での検証

3. 本番環境へのデプロイ
   firebase deploy --project=shounigann

4. デプロイ後確認
   → 確認ページは [RELEASE_PROCESS.md](./RELEASE_PROCESS.md) 参照
```

### 緊急対応（Critical アラート発生時）

```
1. 即座に状況把握（< 5分）
2. [HOTFIX_POLICY.md](./HOTFIX_POLICY.md) に基づいて判定
3. 必要に応じてホットフィックス実施
4. リリース後 30分ごとに進捗報告
```

---

## 🎯 現在のマイルストーン

### ✅ v1.0.0（完了・本番運用中）

```
実装完了: 2026-07-08
リリース日: 2026-07-08
ステータス: LIVE - 本番運用中

実装機能:
 ✅ 6段階インタビュー（STEP 0-6）
 ✅ TTM 行動変容評価
 ✅ GROW コーチングフレームワーク
 ✅ AI コーチング統合
 ✅ Firestore データ保存
 ✅ Firebase Authentication
 ✅ Firestore Security Rules
```

### 📅 v1.0.1（計画中・開発予定）

```
開発期間: 2026-07-15 ～ 2026-08-15（5週間）
主要改善:
 - Firebase 初期化ローディング UI
 - API キー管理（Cloud Functions 中継）
 - モバイルタップ領域統一（48px）
 - Firestore Security Rules 厳格化
 - エラーメッセージ詳細化

詳細は [V1.0.1_DEVELOPMENT_PLAN.md](./V1.0.1_DEVELOPMENT_PLAN.md) 参照
```

### 🔮 v2.0（3-6ヶ月後）

```
目標: 多言語対応・モバイルアプリ化・高度な分析機能

詳細は [TECHNICAL_DEBT_AND_ROADMAP.md](./TECHNICAL_DEBT_AND_ROADMAP.md) 参照
```

---

## 📂 ディレクトリ構成

```
新小児がん/
├── index.html                 # メインアプリケーション
├── ai-provider.js            # AI API 抽象化層
├── firestore.rules           # Firestore セキュリティルール
├── firebase.json             # Firebase 設定
├── js/
│   ├── interviewGuideFlow.js # インタビュー質問定義
│   ├── luna-context-generator.js
│   └── ...
├── 📋 運用ドキュメント
│   ├── README.md （このファイル）
│   ├── OPERATION_MANUAL.md
│   ├── MONITORING_GUIDE.md
│   ├── KPI_SPECIFICATION.md
│   ├── KPI_EVENT_MAPPING.md ← 新規
│   ├── OPERATION_START_CHECKLIST.md ← 新規
│   ├── RELEASE_PROCESS.md ← 新規
│   ├── HOTFIX_POLICY.md ← 新規
│   └── V1.0.1_DEVELOPMENT_PLAN.md
├── 📊 テスト・品質
│   ├── UAT_FINAL_REPORT.md
│   ├── PROJECT_STATUS_v1.0.0.md
│   └── TECHNICAL_DEBT_AND_ROADMAP.md
└── 📝 その他ドキュメント
    ├── DEPLOYMENT_REPORT.md
    ├── RELEASE_NOTES_v1.0.0.md
    └── INTERVIEW_GUIDE.md
```

---

## 🔗 重要なリンク集

### ホスティング・デプロイ
- **ライブサイト:** https://shounigann.web.app
- **Firebase Console:** https://console.firebase.google.com/project/shounigann
- **Google Cloud Console:** https://console.cloud.google.com/home/dashboard?project=shounigann

### 監視・分析
- **Cloud Logging:** https://console.cloud.google.com/logs/query?project=shounigann
- **Cloud Monitoring:** https://console.cloud.google.com/monitoring?project=shounigann
- **Google Analytics:** https://analytics.google.com

### コラボレーション
- **GitHub Repository:** [rainybrainch/shounigann](https://github.com/rainybrainch/shounigann)
- **Issue Tracker:** GitHub Issues
- **Project Board:** GitHub Projects → v1.0.1

---

## 📞 サポート・エスカレーション

### 対応時間帯

| 時間 | 対応者 | 連絡先 |
|------|--------|--------|
| 09:00-17:00 平日 | 運用チーム | Slack #operations |
| 17:00-09:00 夜間 | オンコール | Emergency hotline |
| 土日祝日 | オンコール | Emergency hotline |

### サポート優先度

| 優先度 | 条件 | 対応時間 |
|--------|------|---------|
| **P1 (Critical)** | サービス停止・セキュリティ | 5分以内 |
| **P2 (High)** | エラー増加・パフォーマンス低下 | 30分以内 |
| **P3 (Medium)** | 通常バグ・軽微な問題 | 24時間以内 |

詳細は [HOTFIX_POLICY.md](./HOTFIX_POLICY.md) を参照。

---

## 📚 ドキュメント更新履歴

| 日付 | 内容 | 対象ドキュメント |
|------|------|----------------|
| 2026-07-08 | v1.0.0 リリース | RELEASE_NOTES_v1.0.0.md |
| 2026-07-08 | 運用基盤整備 | OPERATION_MANUAL.md / MONITORING_GUIDE.md |
| 2026-07-08 | KPI 定義 | KPI_SPECIFICATION.md |
| 2026-07-08 | v1.0.1 計画 | V1.0.1_DEVELOPMENT_PLAN.md |
| 2026-07-08 | 運用開始フェーズ | 本 README + 各チェックリスト |

---

## 🎓 新規スタッフ向けオンボーディング

### 1日目
1. [README.md](./README.md) （本ドキュメント）を読む
2. [OPERATION_MANUAL.md](./OPERATION_MANUAL.md) の「運用体制」セクション確認
3. Firebase Console にアクセス・UI 確認
4. 既存の運用チームに引き継ぎを受ける

### 1週間
1. [MONITORING_GUIDE.md](./MONITORING_GUIDE.md) を読む
2. 日次監視を 1週間実施
3. [OPERATION_START_CHECKLIST.md](./OPERATION_START_CHECKLIST.md) で各項目を実施
4. KPI 計測方法を理解

### 1ヶ月
1. [KPI_SPECIFICATION.md](./KPI_SPECIFICATION.md) 全体を理解
2. [HOTFIX_POLICY.md](./HOTFIX_POLICY.md) を理解
3. [RELEASE_PROCESS.md](./RELEASE_PROCESS.md) でリリース流を理解
4. v1.0.1 開発計画に参加

---

## ✅ チェックリスト

### リポジトリ管理者向け（初期セットアップ）

- [ ] すべての運用ドキュメントを Commit
- [ ] GitHub Projects に v1.0.1 タスクをインポート
- [ ] このドキュメント（README.md）をリポジトリトップに配置
- [ ] 各ドキュメントの相互リンク確認
- [ ] GitHub Actions で定期的なドキュメント同期設定（オプション）

### 運用チーム向け（運用開始時）

- [ ] [OPERATION_MANUAL.md](./OPERATION_MANUAL.md) を読んで理解
- [ ] [OPERATION_START_CHECKLIST.md](./OPERATION_START_CHECKLIST.md) を使用して初日チェック実施
- [ ] Firebase Console アカウントアクセス確認
- [ ] Cloud Logging クエリテスト
- [ ] アラート受信チャネル（Slack・Email）確認

---

## 📄 ライセンス

プロジェクト: Vitalia v1.0.0  
Copyright (c) 2026 RAINYBRAIN  
All rights reserved.

---

**最終更新:** 2026-07-08  
**次回更新予定:** 2026-08-08（運用1ヶ月後レビュー）

---

*Vitalia - Small victories lead to greater lives.*
