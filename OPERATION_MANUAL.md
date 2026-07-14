# Vitalia 運用マニュアル v1.0.0

**作成日:** 2026-07-08  
**対象バージョン:** v1.0.0（リリース基準版）  
**対象者:** 運用チーム・管理者

---

## 📋 目次

1. [運用体制](#運用体制)
2. [日次監視](#日次監視)
3. [定期メンテナンス](#定期メンテナンス)
4. [アラート対応](#アラート対応)
5. [バックアップと復元](#バックアップと復元)
6. [デプロイ手順](#デプロイ手順)
7. [トラブルシューティング](#トラブルシューティング)

---

## 👥 運用体制

### 体制構成

```
運用責任者（Weekly チェック）
  ├─ 監視・アラート対応（Daily）
  ├─ Firestore 管理（Weekly）
  └─ バックアップ管理（Monthly）
```

### 連絡体制

| 事象 | 対応時間 | 連絡先 |
|------|---------|--------|
| **セキュリティインシデント** | 即座 | 運用責任者 + IT管理者 |
| **サービス停止** | 1時間以内 | 運用チーム |
| **エラー増加（1時間内100+件）** | 2時間以内 | 運用責任者 |
| **通常エラー** | 日次まとめ対応 | 開発チーム |

---

## 🔍 日次監視

### 毎日実施すべき確認（10分程度）

#### 1. Firebase Console にアクセス
```
URL: https://console.firebase.google.com/project/shounigann/overview
```

#### 2. 確認項目

**A. Authentication タブ**
```
□ ユーザー新規登録数（前日比）
□ ログイン失敗率
□ 異常なログイン パターン
```

**B. Firestore タブ**
```
□ 読み込み・書き込みの統計
□ エラーレート（1% 以下が目標）
□ ドキュメント数の増加傾向
```

**C. Hosting タブ**
```
□ 訪問数（前日比）
□ ページロード時間（5-7秒以内）
□ エラーレート
```

**D. Cloud Logging タブ** (Google Cloud Console)
```
URL: https://console.cloud.google.com/logs/query?project=shounigann
```
```sql
-- 毎日実行
SELECT
  timestamp,
  severity,
  json_payload,
  COUNT(*) as error_count
FROM `shounigann.firebase_.log`
WHERE severity = "ERROR"
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
GROUP BY timestamp, severity, json_payload
ORDER BY timestamp DESC
```

### チェックリスト（毎朝9時）

- [ ] Firebase Console にログイン確認
- [ ] 前日の新規ユーザー数を記録
- [ ] エラーログを確認（赤フラグがないか）
- [ ] Firestore の読み書きが正常か確認
- [ ] Hosting エラーレート < 1% か確認

---

## 🔧 定期メンテナンス

### 週次（毎週月曜9時）

**所要時間:** 30 分

```
1. 運用ダッシュボード確認（15分）
   - KPI データ集計
   - エラートレンド確認
   - ユーザー行動分析

2. Firestore 最適化（10分）
   - インデックス使用状況確認
   - クエリ効率分析
   - ストレージ使用量確認

3. セキュリティ確認（5分）
   - Firestore Security Rules の効果確認
   - 異常アクセスパターン確認
```

**実施手順:**

```bash
# Week 1: データベース確認
firebase firestore:indexes --project=shounigann

# Week 2: API 統計確認
gcloud logging read "resource.type=api" \
  --project=shounigann \
  --limit=100 \
  --format=json

# Week 3: ユーザー分析確認
firebase database:inspect / --project=shounigann
```

### 月次（毎月1日9時）

**所要時間:** 1-2 時間

```
1. バックアップ確認（30分）
   - Firestore バックアップの作成確認
   - Security Rules のバージョン管理確認
   - 復元手順の実演テスト

2. セキュリティ監査（30分）
   - Firestore Security Rules の見直し
   - Firebase Authentication 設定確認
   - API キー管理確認

3. パフォーマンスレビュー（30分）
   - Core Web Vitals 分析
   - API レスポンス時間傾向
   - ユーザー体験スコア

4. コスト確認（15分）
   - Firebase 利用量確認
   - 予算超過リスク確認
```

**チェックリスト:**

- [ ] Firestore バックアップが正常に作成されたか確認
- [ ] Security Rules が最新版か確認
- [ ] API キーが有効か確認（期限確認）
- [ ] エラー率が 1% 以下か確認
- [ ] コスト予算内か確認

### 四半期（毎Q 初日）

**所要時間:** 2-3 時間

```
1. 容量計画（1時間）
   - Firestore ストレージ増加見積もり
   - API 呼び出し数の増加見積もり
   - スケーリング計画

2. セキュリティ監査（1時間）
   - 脆弱性スキャン
   - アクセス権限監査
   - GDPR/個人情報保護法対応確認

3. 機能レビュー（1時間）
   - ユーザーフィードバック集計
   - バグ報告分析
   - 次版機能の優先度確認
```

---

## 🚨 アラート対応

### アラート設定

#### 1. エラーレート急増

**条件:** 1時間内にエラーが 100 件以上

**対応:**
```
1. Firebase Console → Cloud Logging でエラーログ確認
2. エラーの種類を分類（API / Firestore / Authentication）
3. 該当コンポーネントのログを詳細確認
4. 必要に応じて開発チームに報告
```

**対応ツール:**
```bash
# リアルタイムエラー監視
firebase emulators:exec 'npm test' --project=shounigann

# エラーログの詳細確認
gcloud logging read \
  'severity>=ERROR AND timestamp>="2026-07-08T00:00:00Z"' \
  --project=shounigann \
  --limit=50
```

#### 2. ユーザーログイン失敗増加

**条件:** 失敗率が 5% 以上

**対応:**
```
1. Firebase Console → Authentication で失敗パターン確認
2. IP アドレス・ブラウザの異常集中を検出
3. 通常のユーザーが影響を受けていないか確認
4. 必要に応じてセキュリティアラート発動
```

#### 3. API レスポンス時間が 10 秒以上

**条件:** P95 レスポンスタイム > 10秒

**対応:**
```
1. Firestore クエリログ確認
2. インデックス不足 or 過剰なデータ読み込みを検出
3. 優化案を提案
4. 開発チームにエスカレーション
```

### アラート通知先

| 重要度 | 通知方法 | 対応時間 |
|--------|--------|---------|
| **Critical** | Email + Slack | 1時間以内 |
| **High** | Slack | 2時間以内 |
| **Medium** | Email | 24時間以内 |
| **Low** | 日次レポート | Weekly |

---

## 💾 バックアップと復元

### Firestore バックアップ戦略

#### 自動バックアップ（推奨）

**Google Cloud Console で設定:**
```
1. Firestore → バックアップと復元
2. スケジュール作成
   - 毎日 02:00 UTC に自動実行
   - 保持期間: 90日
   - リージョン: us-central1
```

**確認方法:**
```bash
gcloud firestore backups list --project=shounigann
```

#### 手動バックアップ（緊急時）

```bash
# 全コレクションをバックアップ
gcloud firestore export \
  gs://shounigann-backup/backup-$(date +%Y%m%d-%H%M%S)/ \
  --project=shounigann

# バックアップ一覧確認
gsutil ls -r gs://shounigann-backup/
```

### 復元手順

**手順 1: バックアップポイント確認**
```bash
gcloud firestore backups list --project=shounigann
# 復元したいバックアップの BACKUP_ID をメモ
```

**手順 2: 復元実行**
```bash
gcloud firestore restore BACKUP_ID \
  --project=shounigann \
  --collection-ids=users,lunaConversations,aiMemory
```

**手順 3: 復元確認**
```bash
firebase firestore:indexes --project=shounigann
# ドキュメント数と最終更新時刻を確認
```

**復元所要時間:** コレクション数により 5-30 分

### Security Rules バージョン管理

```bash
# 現在の Rules をエクスポート
firebase firestore:rules:export current-rules.txt --project=shounigann

# ローカルで編集後、デプロイ
firebase deploy --only firestore:rules --project=shounigann

# デプロイ履歴確認
git log --oneline firestore.rules
```

---

## 📤 デプロイ手順

### v1.0.1 以降のデプロイ

**環境:**
- デプロイ権限のあるユーザーが実行
- 営業時間内（9-17時）に実施
- バックアップ完了後に実行

**デプロイ手順:**

```bash
# 1. 現在の状態確認
firebase --version
firebase projects:list

# 2. リリース前チェック
npm test
npm run build

# 3. Staging 環境で検証（存在する場合）
firebase deploy --project=shounigann-staging

# 4. 本番環境へのデプロイ
firebase deploy --project=shounigann \
  --only hosting,firestore:rules

# 5. デプロイ確認
firebase hosting:channel:list --project=shounigann
```

**デプロイ完了後:**
- [ ] Firebase Console でビルド成功を確認
- [ ] https://shounigann.web.app が正常に表示されるか確認
- [ ] Chrome DevTools でエラーがないか確認
- [ ] API 呼び出しが成功しているか確認

---

## 🔧 トラブルシューティング

### よくある問題と対応

#### 問題 1: ユーザーがログインできない

**確認項目:**
```
1. Firebase Authentication の設定確認
   - Provider が有効か確認（Google / Email）
   - Authorized domains に現在のドメインが含まれているか

2. ブラウザの確認
   - 別のブラウザでテスト
   - シークレットウィンドウでテスト
   - ブラウザキャッシュをクリア

3. Firebase Console での確認
   - Authentication → Users でユーザーが存在するか
   - 認証メソッドの有効化状態を確認
```

**復旧手順:**
```bash
# ユーザーを手動で有効化
firebase auth:export users.json --project=shounigann

# ユーザーを再作成
firebase auth:import users.json --project=shounigann
```

#### 問題 2: Firestore への書き込みが失敗する

**確認項目:**
```
1. Security Rules の権限確認
   - Cloud Logging でエラーメッセージを確認
   - Rules が期待通りか確認

2. Firestore コレクションの確認
   - 書き込み先のコレクションが存在するか
   - ドキュメント ID のフォーマットが正しいか
```

**復旧手順:**
```bash
# Security Rules の構文チェック
firebase firestore:rules --project=shounigann

# Rules を修正してデプロイ
firebase deploy --only firestore:rules --project=shounigann
```

#### 問題 3: AI API が応答しない

**確認項目:**
```
1. API キーの有効性確認
   - Google AI Studio で API キーをテスト
   - quota 使用状況確認

2. ネットワーク確認
   - Cloud Logging で API 呼び出しの状態確認
   - タイムアウトエラーがないか確認
```

**復旧手順:**
```bash
# API キーを更新（必要な場合）
# .env ファイルを修正
GEMINI_API_KEY=<new-key>

# デプロイ
firebase deploy --project=shounigann
```

#### 問題 4: ページロードが遅い

**確認項目:**
```
1. ネットワーク確認
   - Chrome DevTools → Network でロード時間確認
   - 重いリソースを特定

2. Firestore クエリ確認
   - Cloud Logging でクエリ実行時間確認
   - インデックスが適切に設定されているか確認
```

**復旧手順:**
```bash
# インデックスの状態確認
gcloud firestore indexes list --project=shounigann

# 必要に応じてインデックスを追加
firebase deploy --only firestore:indexes --project=shounigann
```

---

## 📞 緊急時対応

### 24時間連絡体制

**時間帯別対応:**

| 時間 | 対応者 | 連絡先 |
|------|--------|--------|
| 09:00-17:00（平日） | 運用チーム | Slack #operations |
| 17:00-09:00（夜間） | オンコール | <on-call-number> |
| 土日祝 | オンコール | <on-call-number> |

### 緊急対応フロー

1. **検知** → アラート受信
2. **初動** → 10分以内に状況把握
3. **判定** → Critical / High / Medium の判定
4. **対応** → 対応開始
5. **報告** → 進捗 30分ごとに報告
6. **復旧** → 復旧完了を確認
7. **振返り** → 翌日に原因分析

---

## 📊 運用レポート

### 週次レポート（毎週月曜 16:00）

**含める情報:**
- ユーザー新規登録数
- エラーレート（0-1% が目標）
- API 平均応答時間
- Firestore 読み書き数
- 報告されたバグ数

**テンプレート:**
```markdown
## Vitalia 週次運用レポート

**期間:** 2026-07-08 ～ 2026-07-14

### KPI 概要
- 新規ユーザー: 150 名
- エラーレート: 0.2%
- API 平均応答時間: 800ms
- AI 利用回数: 1,200 回

### インシデント
- なし

### 次週予定
- v1.0.1 開発開始
- 監視ダッシュボード構築
```

---

**このマニュアルは定期的に更新されます。最後の更新: 2026-07-08**
