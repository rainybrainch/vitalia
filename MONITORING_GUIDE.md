# Vitalia 監視ガイド v1.0.0

**作成日:** 2026-07-08  
**対象バージョン:** v1.0.0（リリース基準版）  
**対象者:** 運用チーム・監視担当者

---

## 📋 目次

1. [監視体制](#監視体制)
2. [監視ダッシュボード](#監視ダッシュボード)
3. [アラート設定](#アラート設定)
4. [ログ分析](#ログ分析)
5. [パフォーマンス監視](#パフォーマンス監視)
6. [セキュリティ監視](#セキュリティ監視)
7. [ユーザー行動分析](#ユーザー行動分析)

---

## 👥 監視体制

### 監視シフト

```
営業時間（9:00-17:00 平日）
  ├─ 監視担当者 A（Morning: 9:00-13:00）
  ├─ 監視担当者 B（Afternoon: 13:00-17:00）
  └─ エスカレーション: 運用責任者

夜間・休日（17:00-09:00）
  ├─ オンコール（待機中）
  └─ Critical アラート受信時：即時対応

休祝日
  └─ オンコール対応（平日基準で対応）
```

### 責務分業

| 役割 | 責務 | 対応時間 |
|------|------|--------|
| **監視担当者** | アラート検知・初動対応 | 9:00-17:00 |
| **運用責任者** | エスカレーション判定 | 9:00-17:00 |
| **オンコール** | 夜間・休日対応 | 17:00-09:00 |
| **開発チーム** | 技術サポート | 要請時 |

---

## 📊 監視ダッシュボード

### 推奨ダッシュボード構成

#### 1. Firebase Console （毎日確認）

**URL:** https://console.firebase.google.com/project/shounigann/overview

**確認項目:**
```
┌─ Authentication
│  ├─ アクティブユーザー数
│  ├─ 本日の新規登録数
│  ├─ ログイン成功率
│  └─ ログイン失敗数
│
├─ Firestore
│  ├─ ドキュメント読み込み数
│  ├─ ドキュメント書き込み数
│  ├─ ストレージ使用量
│  └─ エラー数
│
├─ Hosting
│  ├─ ページロード数
│  ├─ 帯域幅使用量
│  ├─ キャッシュヒット率
│  └─ エラー数
│
└─ Cloud Logging
   ├─ ERROR ログ数
   ├─ WARNING ログ数
   └─ API レスポンス時間
```

#### 2. Google Cloud Console （週次確認）

**URL:** https://console.cloud.google.com/monitoring?project=shounigann

**メトリクス:**
```
CPU 使用率
メモリ使用率
ディスク容量
ネットワーク帯域幅
API 呼び出し数
エラーレート
```

#### 3. Firebase Performance Monitoring

**計測項目:**
```
ページロード時間（TTI - Time to Interactive）
API レスポンス時間
Firestore クエリ時間
エラーレート
```

### ダッシュボードテンプレート（JSON）

```json
{
  "dashboard_name": "Vitalia オペレーションダッシュボード",
  "refresh_interval": "1分",
  "charts": [
    {
      "name": "本日ユーザー登録数",
      "metric": "authentication/signup_count",
      "threshold_warning": 500,
      "threshold_critical": 1000
    },
    {
      "name": "Firestore エラーレート",
      "metric": "firestore/error_rate",
      "threshold_warning": 0.5,
      "threshold_critical": 1.0
    },
    {
      "name": "API 平均レスポンス時間",
      "metric": "api/response_time_avg",
      "threshold_warning": 1000,
      "threshold_critical": 3000
    },
    {
      "name": "Hosting 帯域幅",
      "metric": "hosting/bandwidth_gb",
      "threshold_warning": 10,
      "threshold_critical": 20
    }
  ]
}
```

---

## 🚨 アラート設定

### アラート優先度マトリックス

```
     影響度
       ↑
  High │  🔴 P1      🔴 P1
       │  すぐ対応   即座に対応
       │  (30min)   (5min)
  Med  │  🟡 P2      🟡 P2
       │  1h以内    30min以内
       │
  Low  │  🟢 P3
       │  4h以内
       └─────────────────→
         深刻度
```

### P1（Critical）アラート

#### 1. Firestore エラーレート > 1%

**検出条件:**
```
SELECT
  timestamp,
  error_count,
  total_count,
  error_rate
FROM firestore_metrics
WHERE error_rate > 0.01
  AND timestamp >= CURRENT_TIMESTAMP() - INTERVAL 5 MINUTE
ORDER BY timestamp DESC
LIMIT 1
```

**通知:**
- Email + Slack #critical-alerts
- SMS: オンコール担当者

**対応:**
```
1. Cloud Logging でエラーメッセージ確認
   → SELECT * FROM `shounigann.firebase_.log`
      WHERE severity="ERROR" LIMIT 100
      
2. エラーの種類を分類（Quota / Rules / Auth / ...）
3. 該当コンポーネントを特定
4. 開発チームにエスカレーション
5. Status Page 更新
6. 復旧まで 15分ごとに進捗報告
```

#### 2. Hosting HTTP エラー率 > 5%

**検出条件:**
```
SELECT
  timestamp,
  status_code,
  COUNT(*) as count,
  error_rate
FROM hosting_logs
WHERE status_code >= 400
  AND timestamp >= CURRENT_TIMESTAMP() - INTERVAL 10 MINUTE
GROUP BY status_code
```

**通知:**
- Slack #critical-alerts
- Email

**対応:**
```
1. Firebase Hosting Console でキャッシュ確認
2. エラーコード別に分類（4xx / 5xx）
3. 4xx（クライアント側） → キャッシュクリア
4. 5xx（サーバー側） → Firebase サポートに連絡
5. デプロイ履歴確認（最後のデプロイが原因か）
```

#### 3. ページロード時間 > 15秒

**検出条件:**
```
SELECT
  timestamp,
  PERCENTILE_CONT(load_time, 0.95) as p95_load_time
FROM page_metrics
WHERE timestamp >= CURRENT_TIMESTAMP() - INTERVAL 5 MINUTE
HAVING p95_load_time > 15000
```

**通知:**
- Slack #alerts
- Email（1時間後集計）

**対応:**
```
1. ネットワーク遅延か リソース遅延か確認
   → Chrome DevTools Network タブで分析
   
2. 原因別対応：
   a. リソース遅延 → CDN キャッシュ確認
   b. API 遅延 → Firestore クエリ分析
   c. JavaScript 実行 → プロファイリング
```

### P2（High）アラート

#### 1. Firestore 読み込み数が月額予測を超過

**検出条件:**
```
SELECT
  DATE(timestamp) as date,
  SUM(read_count) as daily_reads,
  SUM(read_count) * 30 / EXTRACT(DAY FROM CURRENT_DATE()) as monthly_projection
FROM firestore_metrics
WHERE timestamp >= CURRENT_TIMESTAMP() - INTERVAL 24 HOUR
HAVING monthly_projection > BUDGET_LIMIT
```

**通知:**
- Email: 運用責任者・CFO
- Slack: #operations

**対応:**
```
1. Firestore クエリを最適化
   → インデックス追加
   → キャッシング戦略見直し
   
2. コスト削減案を検討
   → クエリ削減
   → キャッシュ期間延長
```

#### 2. AI API エラー率 > 5%

**検出条件:**
```
SELECT
  timestamp,
  error_count,
  total_count,
  error_rate
FROM ai_api_metrics
WHERE error_rate > 0.05
  AND timestamp >= CURRENT_TIMESTAMP() - INTERVAL 30 MINUTE
```

**通知:**
- Slack: #alerts
- Email: 開発チーム

**対応:**
```
1. Google AI Studio で API キー確認
2. Quota 使用状況確認
3. エラーメッセージを確認（Rate limit / Auth / ...）
4. 必要に応じて API キーをローテーション
```

### P3（Medium）アラート

#### 1. ログ容量が 95% に達成

**検出条件:**
```
SELECT
  storage_used_gb,
  storage_limit_gb,
  ROUND(100.0 * storage_used_gb / storage_limit_gb, 2) as usage_percent
FROM cloud_logging_metrics
HAVING usage_percent >= 95
```

**通知:**
- Email: 運用責任者

**対応:**
```
1. ログ保持ポリシー確認
2. 古いログの削除検討
3. ログレベルの見直し（DEBUG → INFO）
```

#### 2. 認証失敗率 > 2%

**検出条件:**
```
SELECT
  timestamp,
  failure_count,
  total_count,
  failure_rate
FROM auth_metrics
WHERE failure_rate > 0.02
  AND timestamp >= CURRENT_TIMESTAMP() - INTERVAL 60 MINUTE
```

**通知:**
- Slack: #alerts

**対応:**
```
1. 失敗パターンを分析
2. ブルートフォース攻撃か確認
3. 必要に応じて IP ブロック
4. ユーザーに通知（メール等）
```

---

## 📊 ログ分析

### ログ収集戦略

#### Google Cloud Logging への統合

**ログレベル:**
```
ERROR   - エラー（ユーザーに影響）
WARN    - 警告（注意が必要）
INFO    - 情報（正常な運用ログ）
DEBUG   - デバッグ（開発時のみ）
```

**ログソース:**
```
firebase_.log           → Firebase システムログ
application.log         → アプリケーションログ
api_calls.log          → API 呼び出しログ
security.log           → セキュリティイベント
user_actions.log       → ユーザー操作ログ
```

### ログクエリ例

#### 例 1: 過去 24 時間の全エラー

```sql
SELECT
  timestamp,
  severity,
  json_payload.message as message,
  json_payload.user_id as user_id,
  json_payload.error_code as error_code
FROM `shounigann.firebase_.log`
WHERE severity = "ERROR"
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
ORDER BY timestamp DESC
LIMIT 1000
```

#### 例 2: Firestore エラーの詳細

```sql
SELECT
  timestamp,
  json_payload.operation as operation,
  json_payload.collection as collection,
  json_payload.error_message as error_message,
  COUNT(*) as count
FROM `shounigann.firebase_.log`
WHERE json_payload.component = "firestore"
  AND severity = "ERROR"
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
GROUP BY timestamp, operation, collection, error_message
ORDER BY count DESC
```

#### 例 3: ユーザーアクションの追跡

```sql
SELECT
  timestamp,
  json_payload.user_id as user_id,
  json_payload.action as action,
  json_payload.step as step,
  json_payload.duration_ms as duration_ms
FROM `shounigann.user_actions.log`
WHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
ORDER BY timestamp DESC
LIMIT 10000
```

### ログ保持ポリシー

```
ERROR / WARN        → 90 日間
INFO                → 30 日間
DEBUG               → 7 日間
ユーザーアクション   → 365 日間（個人情報保護法対応）
```

---

## 📈 パフォーマンス監視

### Core Web Vitals

**計測指標:**

| 指標 | 目標値 | 警告値 | 判定 |
|------|-------|-------|------|
| **LCP** (Largest Contentful Paint) | <2.5s | >4.0s | ⚠️ 必要 |
| **FID** (First Input Delay) | <100ms | >300ms | ⚠️ 必要 |
| **CLS** (Cumulative Layout Shift) | <0.1 | >0.25 | ⚠️ 必要 |
| **FCP** (First Contentful Paint) | <1.8s | >3.0s | ⚠️ 必要 |
| **TTI** (Time to Interactive) | <3.8s | >7.3s | ⚠️ 必要 |

**計測方法:**
```javascript
// Google Analytics 統合
gtag('config', 'GA_MEASUREMENT_ID', {
  'page_path': window.location.pathname,
  'web_vitals': true
});

// Core Web Vitals API
import {getLCP, getFID, getCLS, getFCP, getLCPMetric} from 'web-vitals';

getLCP(console.log);
getFID(console.log);
getCLS(console.log);
```

### API パフォーマンス監視

**計測項目:**
```
API エンドポイント別レスポンス時間
Firestore クエリ実行時間
AI API 応答時間
キャッシュヒット率
エラー率
```

**Google Cloud Trace 統合:**
```javascript
const {CloudTraceExporter} = require('@google-cloud/trace-exporter');
const exporter = new CloudTraceExporter();

const tracer = new trace.Tracer({
  exporter: exporter,
  projectId: 'shounigann'
});

// トレース開始
const span = tracer.startSpan('firestore_query');
// ... クエリ実行 ...
span.end();
```

---

## 🔒 セキュリティ監視

### セキュリティイベント監視

#### 1. 認証試行監視

**監視項目:**
```
ログイン成功・失敗数
失敗理由（Wrong Password / User Not Found / ...）
IP アドレス・ブラウザ情報
地理的位置
```

**ブルートフォース検出:**
```sql
SELECT
  user_id,
  COUNT(*) as failure_count,
  ARRAY_AGG(DISTINCT ip_address) as ip_addresses
FROM `shounigann.security.log`
WHERE event_type = "login_failure"
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR)
GROUP BY user_id
HAVING failure_count >= 5
```

**対応:**
```
1. 該当ユーザーのアカウントをロック
2. IP アドレスを一時ブロック
3. ユーザーにメール通知
4. 管理者に通知
```

#### 2. データアクセス監視

**監視項目:**
```
Firestore 読み込み・書き込みの許可拒否
Security Rules 違反
権限外のアクセス試行
```

**ルール違反検出:**
```sql
SELECT
  timestamp,
  json_payload.user_id as user_id,
  json_payload.resource as resource,
  json_payload.operation as operation,
  json_payload.denial_reason as denial_reason,
  COUNT(*) as count
FROM `shounigann.firestore.log`
WHERE json_payload.decision = "DENY"
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
GROUP BY timestamp, user_id, resource, operation, denial_reason
ORDER BY count DESC
```

#### 3. API キー監視

**監視項目:**
```
API キー使用状況
Quota 使用率
不正な API 呼び出し（Rate Limit エラー）
```

**警告条件:**
```
- Quota 使用率 > 80%
- 短時間に大量の 429（Too Many Requests）エラー
- 異常な地域からのリクエスト
```

---

## 📊 ユーザー行動分析

### ユーザーメトリクス

#### 1. 登録・ログイン指標

```sql
-- 日次新規登録数
SELECT
  DATE(created_at) as date,
  COUNT(DISTINCT user_id) as new_users
FROM firestore.users
WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY date
ORDER BY date DESC

-- ユーザーリテンション
SELECT
  DATE(first_login_date) as cohort_date,
  COUNT(DISTINCT user_id) as day0_users,
  SUM(IF(last_active_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 1 DAY), 1, 0)) as day1_users,
  SUM(IF(last_active_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 7 DAY), 1, 0)) as day7_users,
  SUM(IF(last_active_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 30 DAY), 1, 0)) as day30_users
FROM firestore.users
GROUP BY cohort_date
ORDER BY cohort_date DESC
```

#### 2. インタビュー進捗指標

```sql
-- STEP 別完了率
SELECT
  step_number,
  COUNT(DISTINCT user_id) as total_users,
  SUM(IF(completed = true, 1, 0)) as completed_count,
  ROUND(100.0 * SUM(IF(completed = true, 1, 0)) / COUNT(DISTINCT user_id), 2) as completion_rate
FROM firestore.initialSurvey
GROUP BY step_number
ORDER BY step_number
```

#### 3. AI 利用指標

```sql
-- AI 会話数・平均トークン数
SELECT
  DATE(conversation_date) as date,
  COUNT(DISTINCT user_id) as active_users,
  COUNT(*) as total_conversations,
  ROUND(AVG(token_count), 2) as avg_tokens,
  ROUND(AVG(response_time_ms), 2) as avg_response_time_ms
FROM firestore.lunaConversations
WHERE conversation_date >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY date
ORDER BY date DESC
```

### ダッシュボード構成

```json
{
  "user_metrics": {
    "total_users": "SELECT COUNT(DISTINCT user_id) FROM firestore.users",
    "active_users_7d": "SELECT COUNT(DISTINCT user_id) FROM firestore.users WHERE last_active_date >= CURRENT_DATE() - 7",
    "new_users_today": "SELECT COUNT(DISTINCT user_id) FROM firestore.users WHERE DATE(created_at) = CURRENT_DATE()",
    "step_completion_rate": "SELECT step_number, completion_rate FROM step_metrics",
    "ai_usage": "SELECT DATE(conversation_date), COUNT(*) FROM firestore.lunaConversations GROUP BY DATE(conversation_date)"
  }
}
```

---

## 📞 通知設定

### 通知チャネル

| 優先度 | チャネル | 遅延 | 受信者 |
|--------|---------|------|--------|
| **P1** | Slack + SMS + Email | 即座 | オンコール + 運用責任者 |
| **P2** | Slack + Email | 5分 | 監視担当者 + 開発チーム |
| **P3** | Slack | 1時間 | 監視担当者 |

### Slack 統合

```json
{
  "slack_webhook_urls": {
    "critical_alerts": "https://hooks.slack.com/services/...",
    "high_alerts": "https://hooks.slack.com/services/...",
    "operations": "https://hooks.slack.com/services/..."
  },
  "message_format": {
    "critical": {
      "color": "#FF0000",
      "title": "🚨 CRITICAL ALERT",
      "fields": ["timestamp", "severity", "message", "action"]
    }
  }
}
```

### Email テンプレート

```
件名: [ALERT] Vitalia - Firebase エラーレート > 1%

本文:
────────────────────────
重要度: P1 (Critical)
検出時刻: 2026-07-08 14:23 UTC
────────────────────────

【状況】
Firestore エラーレートが 1% を超過しました。

エラーレート: 1.2%
エラー数: 45件
発生箇所: users/{uid}/initialSurvey コレクション

【対応】
1. Cloud Logging でエラーメッセージを確認してください
2. 必要に応じて開発チームにエスケレーション
3. 復旧まで 15分ごとに進捗を報告

【ダッシュボード】
https://console.firebase.google.com/project/shounigann/firestore/databases

オンコール: +81-90-XXXX-XXXX
```

---

## 📋 監視チェックリスト（毎日実施）

### 朝礼（9:00）

- [ ] Firebase Console にログイン
- [ ] 前日のアラート件数確認
- [ ] Firestore エラーレート確認（1% 以下か）
- [ ] ページロード時間確認（5-7秒以内か）
- [ ] ユーザー登録数確認

### 定時チェック（12:00 / 18:00）

- [ ] Firestore 読み書き数確認
- [ ] API エラー数確認
- [ ] ホスティング エラーレート確認（<1% か）
- [ ] 進行中のアラートを確認

### 夜間チェック（17:00 - 翌09:00）

- [ ] P1 アラートの監視
- [ ] エラーログの定期確認（1時間ごと）
- [ ] 異常なアクセスパターンの検出

---

## 🎯 監視メトリクス目標値

| メトリクス | 目標値 | 警告値 | 重大値 |
|-----------|--------|--------|--------|
| **Firestore エラーレート** | <0.1% | >0.5% | >1.0% |
| **ページロード時間** | <3秒 | 5-7秒 | >10秒 |
| **API レスポンス時間** | <500ms | >1000ms | >3000ms |
| **ホスティング エラーレート** | <0.1% | >1.0% | >5.0% |
| **AI API エラーレート** | <1% | >3% | >5% |
| **認証失敗率** | <1% | >2% | >5% |
| **ログイン成功率** | >99% | <98% | <95% |

---

**このガイドは定期的に更新されます。最後の更新: 2026-07-08**
