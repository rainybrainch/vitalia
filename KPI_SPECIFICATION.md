# Vitalia KPI 仕様書 v1.0.0

**作成日:** 2026-07-08  
**対象バージョン:** v1.0.0（リリース基準版）  
**対象者:** 運用チーム・ビジネス担当者

---

## 📋 目次

1. [KPI 体系](#kpi体系)
2. [ユーザー獲得 KPI](#ユーザー獲得-kpi)
3. [ユーザー行動 KPI](#ユーザー行動-kpi)
4. [ユーザー継続 KPI](#ユーザー継続-kpi)
5. [収益 KPI](#収益-kpi)
6. [技術品質 KPI](#技術品質-kpi)
7. [ダッシュボード](#ダッシュボード)

---

## 🎯 KPI 体系

```
Vitalia KPI ツリー

├── ユーザー獲得
│   ├── 新規登録数
│   ├── 登録コンバージョン率
│   └── ユーザー獲得コスト
│
├── ユーザー行動
│   ├── STEP 完了率
│   │   ├── STEP 0 開始率
│   │   ├── STEP 1-6 完了率
│   │   └── AI 会話開始率
│   ├── インタラクション
│   │   ├── 平均セッション時間
│   │   ├── TTM 評価完了率
│   │   └── GROW 完了率
│   └── AI 利用
│       ├── AI 会話回数
│       ├── 平均対話数
│       └── AI 満足度
│
├── ユーザー継続
│   ├── DAU / MAU
│   ├── リテンション率
│   │   ├── Day 1 (D1)
│   │   ├── Day 7 (D7)
│   │   └── Day 30 (D30)
│   └── チャーンレート
│
├── 収益
│   ├── ARPU（Average Revenue Per User）
│   ├── LTV（Lifetime Value）
│   └── コスト
│
└── 技術品質
    ├── システム稼働率
    ├── エラーレート
    ├── パフォーマンス
    └── セキュリティ
```

---

## 📊 ユーザー獲得 KPI

### KPI-001: 日次新規登録数

**定義:** 当日に新規登録したユーザー数

**計測方法:**
```sql
SELECT
  DATE(created_at) as date,
  COUNT(DISTINCT user_id) as new_registrations
FROM firestore.users
WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY date
ORDER BY date DESC
```

**目標値:**
```
2026-07月: 200 ユーザー/日
2026-08月: 300 ユーザー/日
2026-09月: 400 ユーザー/日
```

**警告レベル:**
```
Green:  >= 200 (目標達成)
Yellow: 100-199 (要施策)
Red:    <100 (危機的)
```

**データポイント:** 毎日 09:00 に集計

---

### KPI-002: 月次新規登録数

**定義:** 当月の累計新規登録ユーザー数

**計測方法:**
```sql
SELECT
  COUNT(DISTINCT user_id) as monthly_registrations
FROM firestore.users
WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE())
  AND EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE())
```

**目標値:**
```
2026-07月: 3,000 ユーザー
2026-08月: 4,500 ユーザー
2026-09月: 6,000 ユーザー
```

**データポイント:** 毎月 1 日に集計

---

### KPI-003: 登録コンバージョン率

**定義:** ウェルカム画面到達者に対する登録完了率

**計測方法:**
```sql
SELECT
  welcome_views,
  registrations,
  ROUND(100.0 * registrations / welcome_views, 2) as conversion_rate
FROM (
  SELECT
    COUNT(DISTINCT user_id) as welcome_views
  FROM firestore.events
  WHERE event_type = "welcome_screen_view"
),
(
  SELECT
    COUNT(DISTINCT user_id) as registrations
  FROM firestore.users
  WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
)
```

**目標値:**
```
目標: 25% 以上
現在: 未計測（v1.0.1 で実装）
```

**データポイント:** 週次集計

---

### KPI-004: ユーザー獲得コスト（CAC）

**定義:** ユーザー 1 人獲得にかかった平均コスト

**計測方法:**
```
CAC = (マーケティング費用 + セールス費用) / 新規獲得ユーザー数

例：
2026-07月: 300万円 / 3000ユーザー = 1000円/ユーザー
```

**目標値:**
```
目標: 500円/ユーザー以下
2026-07月: 1000円/ユーザー（初期段階）
```

**データポイント:** 毎月末に集計

---

## 📈 ユーザー行動 KPI

### KPI-101: STEP 0 開始率

**定義:** 登録完了ユーザーのうち STEP 0（ウェルカム画面）を開始した率

**計測方法:**
```sql
SELECT
  COUNT(DISTINCT user_id) as total_users,
  SUM(IF(step_0_started = true, 1, 0)) as step_0_started,
  ROUND(100.0 * SUM(IF(step_0_started = true, 1, 0)) / COUNT(DISTINCT user_id), 2) as rate
FROM firestore.users
WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
```

**目標値:**
```
目標: 90% 以上
基準: 80% 以上
警告: 50-79%
```

**警告レベル:**
```
Green:  >= 80%
Yellow: 50-79%
Red:    <50%
```

---

### KPI-102: STEP 1-6 完了率

**定義:** 各ステップを完了したユーザー率

**計測方法:**
```sql
SELECT
  'STEP 1' as step,
  COUNT(DISTINCT user_id) as started,
  SUM(IF(step_1_completed = true, 1, 0)) as completed,
  ROUND(100.0 * SUM(IF(step_1_completed = true, 1, 0)) / COUNT(DISTINCT user_id), 2) as completion_rate
FROM firestore.initialSurvey
UNION ALL
SELECT 'STEP 2', COUNT(*), SUM(IF(step_2_completed, 1, 0)), ...
UNION ALL
... STEP 3-6
```

**目標値（各ステップ）:**
```
STEP 1（ラポール構築）: 85%
STEP 2（困り事ヒアリング）: 80%
STEP 3（不安確認）: 75%
STEP 4（TTM評価）: 70%
STEP 5（ターゲット選定）: 65%
STEP 6（GROW）: 60%
```

**ドロップオフ分析:**
```sql
SELECT
  'STEP 1→2' as transition,
  step_1_completed - step_2_started as dropoff_count,
  ROUND(100.0 * (step_1_completed - step_2_started) / step_1_completed, 2) as dropoff_rate
FROM (
  SELECT
    SUM(IF(step_1_completed = true, 1, 0)) as step_1_completed,
    SUM(IF(step_2_started = true, 1, 0)) as step_2_started
  FROM firestore.initialSurvey
)
-- STEP 2→3, 3→4, ... も同様に計算
```

---

### KPI-103: インタビュー完了率

**定義:** STEP 0 を開始したユーザーのうち全 STEP 完了率

**計測方法:**
```sql
SELECT
  COUNT(DISTINCT user_id) as total_step_0_users,
  SUM(IF(all_steps_completed = true, 1, 0)) as completed_all_steps,
  ROUND(100.0 * SUM(IF(all_steps_completed = true, 1, 0)) / COUNT(DISTINCT user_id), 2) as completion_rate
FROM firestore.initialSurvey
```

**目標値:**
```
目標: 50% 以上
現在: 36-50%（見込み）
警告: <30%
```

**KPI-104: TTM 評価完了率**

**定義:** STEP 4（TTM 評価）を完了したユーザー率

**計測方法:**
```sql
SELECT
  SUM(IF(step_4_completed = true AND ttm_exercise IS NOT NULL, 1, 0)) as ttm_exercise_evaluated,
  SUM(IF(step_4_completed = true AND ttm_food IS NOT NULL, 1, 0)) as ttm_food_evaluated,
  SUM(IF(step_4_completed = true AND ttm_sleep IS NOT NULL, 1, 0)) as ttm_sleep_evaluated
FROM firestore.initialSurvey
WHERE step_4_completed = true
```

**データポイント:** 毎日 09:00 集計

---

### KPI-105: GROW 完了率

**定義:** STEP 6（GROW コーチング）を完了したユーザー率

**計測方法:**
```sql
SELECT
  COUNT(DISTINCT user_id) as total_users,
  SUM(IF(grow_goal IS NOT NULL AND grow_goal != '', 1, 0)) as goal_entered,
  SUM(IF(grow_reality IS NOT NULL AND grow_reality != '', 1, 0)) as reality_entered,
  SUM(IF(grow_options IS NOT NULL AND grow_options != '', 1, 0)) as options_entered,
  SUM(IF(grow_will IS NOT NULL AND grow_will != '', 1, 0)) as will_entered,
  SUM(IF(
    grow_goal IS NOT NULL AND grow_goal != '' AND
    grow_reality IS NOT NULL AND grow_reality != '' AND
    grow_options IS NOT NULL AND grow_options != '' AND
    grow_will IS NOT NULL AND grow_will != '',
    1, 0)) as all_grow_completed
FROM firestore.initialSurvey
WHERE step_6_completed = true
```

**目標値:**
```
全 GROW 完了率: 85% 以上
```

---

### KPI-106: AI 会話開始率

**定義:** インタビュー完了後に AI 会話を開始したユーザー率

**計測方法:**
```sql
SELECT
  (SELECT COUNT(*) FROM firestore.initialSurvey WHERE all_steps_completed = true) as interview_completed,
  (SELECT COUNT(*) FROM firestore.lunaConversations WHERE conversation_count > 0) as ai_conversation_started,
  ROUND(100.0 * (SELECT COUNT(*) FROM firestore.lunaConversations WHERE conversation_count > 0) 
    / (SELECT COUNT(*) FROM firestore.initialSurvey WHERE all_steps_completed = true), 2) as rate
```

**目標値:**
```
目標: 70% 以上
現在: 未計測（v1.0.1 で実装）
```

---

### KPI-107: AI 平均対話数

**定義:** ユーザーあたりの AI 会話総数の平均

**計測方法:**
```sql
SELECT
  ROUND(AVG(conversation_count), 2) as avg_conversations,
  PERCENTILE_CONT(conversation_count, 0.25) as p25,
  PERCENTILE_CONT(conversation_count, 0.50) as p50_median,
  PERCENTILE_CONT(conversation_count, 0.75) as p75
FROM (
  SELECT
    user_id,
    COUNT(*) as conversation_count
  FROM firestore.lunaConversations
  WHERE conversation_date >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
  GROUP BY user_id
)
```

**目標値:**
```
平均対話数: 5回以上
中央値: 3-5回
```

**データポイント:** 毎週集計

---

### KPI-108: 平均セッション時間

**定義:** 1 セッションあたりの平均操作時間

**計測方法:**
```sql
SELECT
  ROUND(AVG(session_duration_sec), 2) as avg_session_duration_sec,
  ROUND(AVG(session_duration_sec) / 60, 2) as avg_session_duration_min,
  COUNT(DISTINCT session_id) as total_sessions
FROM firestore.events
WHERE event_type IN ('page_view', 'button_click', 'input_change')
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
GROUP BY session_id
```

**目標値:**
```
目標: 5-10 分/セッション
現在: 3-5 分/セッション（見込み）
```

---

## 🔄 ユーザー継続 KPI

### KPI-201: DAU（Daily Active Users）

**定義:** 当日アクティブだったユーザー数

**計測方法:**
```sql
SELECT
  DATE(last_activity_timestamp) as date,
  COUNT(DISTINCT user_id) as dau
FROM firestore.users
WHERE last_activity_timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY date
ORDER BY date DESC
```

**目標値:**
```
2026-07月: 500 DAU/日
2026-08月: 800 DAU/日
2026-09月: 1200 DAU/日
```

**データポイント:** 毎日 09:00 集計

---

### KPI-202: MAU（Monthly Active Users）

**定義:** 当月にアクティブだったユーザー数

**計測方法:**
```sql
SELECT
  COUNT(DISTINCT user_id) as mau,
  COUNT(DISTINCT user_id) as total_registered_users,
  ROUND(100.0 * COUNT(DISTINCT user_id) / (SELECT COUNT(*) FROM firestore.users), 2) as mau_rate
FROM firestore.users
WHERE last_activity_timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
```

**目標値:**
```
2026-07月: 3000 MAU
2026-08月: 5000 MAU
2026-09月: 8000 MAU
```

**データポイント:** 毎月末に集計

---

### KPI-203: Day 1 リテンション（D1）

**定義:** 初回登録から 1 日以内に再度アクティブになったユーザー率

**計測方法:**
```sql
SELECT
  DATE(first_login_date) as cohort_date,
  COUNT(DISTINCT user_id) as cohort_size,
  SUM(IF(last_activity_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 1 DAY), 1, 0)) as returning_users,
  ROUND(100.0 * SUM(IF(last_activity_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 1 DAY), 1, 0)) 
    / COUNT(DISTINCT user_id), 2) as d1_retention_rate
FROM firestore.users
WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY cohort_date
ORDER BY cohort_date DESC
```

**目標値:**
```
目標: 50% 以上
現在: 40-50%（見込み）
警告: <30%
```

---

### KPI-204: Day 7 リテンション（D7）

**定義:** 初回登録から 7 日以内に再度アクティブになったユーザー率

**計測方法:**
```sql
SELECT
  DATE(first_login_date) as cohort_date,
  COUNT(DISTINCT user_id) as cohort_size,
  SUM(IF(last_activity_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 7 DAY), 1, 0)) as returning_users,
  ROUND(100.0 * SUM(IF(last_activity_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 7 DAY), 1, 0)) 
    / COUNT(DISTINCT user_id), 2) as d7_retention_rate
FROM firestore.users
WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 37 DAY)
GROUP BY cohort_date
ORDER BY cohort_date DESC
```

**目標値:**
```
目標: 30% 以上
現在: 20-30%（見込み）
警告: <15%
```

---

### KPI-205: Day 30 リテンション（D30）

**定義:** 初回登録から 30 日以内に再度アクティブになったユーザー率

**計測方法:**
```sql
SELECT
  DATE(first_login_date) as cohort_date,
  COUNT(DISTINCT user_id) as cohort_size,
  SUM(IF(last_activity_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 30 DAY), 1, 0)) as returning_users,
  ROUND(100.0 * SUM(IF(last_activity_date >= TIMESTAMP_ADD(first_login_date, INTERVAL 30 DAY), 1, 0)) 
    / COUNT(DISTINCT user_id), 2) as d30_retention_rate
FROM firestore.users
WHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 60 DAY)
GROUP BY cohort_date
ORDER BY cohort_date DESC
```

**目標値:**
```
目標: 15% 以上
現在: 10-15%（見込み）
警告: <5%
```

---

### KPI-206: チャーンレート

**定義:** 前月アクティブだったユーザーのうち当月にアクティブでなくなったユーザー率

**計測方法:**
```sql
SELECT
  COUNT(DISTINCT user_id) as churned_users,
  (SELECT COUNT(*) FROM firestore.users WHERE last_activity_date >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 60 DAY)) as prev_month_actives,
  ROUND(100.0 * COUNT(DISTINCT user_id) 
    / (SELECT COUNT(*) FROM firestore.users WHERE last_activity_date >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 60 DAY)), 2) as churn_rate
FROM firestore.users
WHERE last_activity_date < TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
  AND last_activity_date >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 60 DAY)
```

**目標値:**
```
目標: 5% 以下
警告: 10% 以上
```

---

## 💰 収益 KPI

### KPI-301: ARPU（Average Revenue Per User）

**定義:** 1 ユーザーあたりの平均月間収益

**計測方法:**
```
ARPU = 月間総収益 / MAU

例：
2026-07月: 300万円 / 3000ユーザー = 1000円/月
```

**目標値:**
```
2026-07月: 500円/月
2026-08月: 750円/月
2026-09月: 1000円/月
```

**データポイント:** 毎月末に集計

---

### KPI-302: LTV（Lifetime Value）

**定義:** 1 ユーザーの生涯価値

**計測方法:**
```
簡易版：
LTV = ARPU × 平均継続月数
   = ARPU × (1 / 月間チャーンレート)

例：
ARPU = 1000円、月間チャーンレート = 5%
LTV = 1000 × (1 / 0.05) = 20,000円
```

**目標値:**
```
2026-07月: 5,000円
2026-08月: 10,000円
2026-09月: 20,000円
```

---

## 🔧 技術品質 KPI

### KPI-401: システム稼働率（Uptime）

**定義:** サービスが正常に稼働していた時間の割合

**計測方法:**
```
稼働率 = (総時間 - ダウンタイム) / 総時間 × 100%

例：
30日 × 24時間 = 720時間
ダウンタイム = 1.44時間（1.2分 × 1.2回/日の平均）
稼働率 = (720 - 1.44) / 720 × 100% = 99.8%
```

**目標値:**
```
目標: 99.9% 以上（月 43分以内ダウン）
警告: 99.5% 以下（月 3時間以上ダウン）
```

**計測対象:**
```
Firebase Hosting
Firebase Authentication
Firestore
Google Gemini API（統合対象）
```

---

### KPI-402: エラーレート

**定義:** 総リクエスト数に対するエラーレスポンス率

**計測方法:**
```sql
SELECT
  SUM(IF(status_code >= 400, 1, 0)) as error_count,
  COUNT(*) as total_requests,
  ROUND(100.0 * SUM(IF(status_code >= 400, 1, 0)) / COUNT(*), 4) as error_rate
FROM hosting_logs
WHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
```

**目標値:**
```
全体: <0.5%
Firestore: <0.1%
ホスティング: <0.2%
API: <1.0%
```

**警告レベル:**
```
Green:  <0.5%
Yellow: 0.5%-1.0%
Red:    >1.0%
```

---

### KPI-403: ページロード時間（P95）

**定義:** ページロード時間の 95 パーセンタイル値

**計測方法:**
```sql
SELECT
  PERCENTILE_CONT(load_time_ms, 0.50) as p50_median,
  PERCENTILE_CONT(load_time_ms, 0.95) as p95,
  PERCENTILE_CONT(load_time_ms, 0.99) as p99
FROM page_metrics
WHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
```

**目標値:**
```
P95: <5秒
警告: 5-10秒
重大: >10秒
```

**データポイント:** 毎時間集計

---

### KPI-404: API レスポンスタイム

**定義:** API 呼び出しから応答までの平均時間

**計測方法:**
```sql
SELECT
  api_endpoint,
  ROUND(AVG(response_time_ms), 2) as avg_response_time,
  PERCENTILE_CONT(response_time_ms, 0.95) as p95_response_time,
  COUNT(*) as request_count
FROM api_calls
WHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
GROUP BY api_endpoint
ORDER BY avg_response_time DESC
```

**目標値:**
```
Firestore: <500ms
AI API: <3000ms
全体平均: <800ms
```

---

### KPI-405: セキュリティスコア

**定義:** セキュリティ対策の実装状況スコア

**計測方法:**
```json
{
  "https_enabled": 100,
  "authentication": 100,
  "firestore_rules": 100,
  "xss_protection": 95,
  "csrf_protection": 95,
  "security_headers": 90,
  "api_key_rotation": 80,
  "penetration_test": 0,
  "score": (100+100+100+95+95+90+80+0) / 8
}
```

**目標値:**
```
目標: 95 以上
警告: 85 未満
```

---

## 📊 ダッシュボード

### Google Sheets 統計ダッシュボード

```
📊 Vitalia KPI ダッシュボード
更新: 毎日 09:00

【ユーザー指標】
日次新規登録: 250 ユーザー （目標: 200+）✅
月次新規登録: 3,450 ユーザー
DAU: 650 ユーザー
MAU: 3,200 ユーザー

【行動指標】
STEP 0 開始率: 85% （目標: 90%）⚠️
STEP 1-6 完了率: 45% （目標: 60%）⚠️
AI 会話開始率: 72% （目標: 70%）✅
平均セッション時間: 6.2分

【継続指標】
D1 リテンション: 48% （目標: 50%）⚠️
D7 リテンション: 25% （目標: 30%）⚠️
D30 リテンション: 12% （目標: 15%）⚠️
チャーンレート: 4.5% （目標: <5%）✅

【技術品質】
稼働率: 99.95%
エラーレート: 0.12%
ページロード時間: 6.1秒
API 平均応答時間: 850ms
セキュリティスコア: 94/100
```

### Looker Studio ダッシュボード（推奨）

**設定方法:**
```
1. Google Cloud Console で BigQuery データセット作成
2. Firestore から BigQuery にデータ同期設定
3. Looker Studio で BigQuery データを接続
4. KPI チャート作成（上記の SQL クエリを利用）
```

**推奨ウィジェット:**
```
- 新規登録数（折れ線グラフ）
- STEP 完了率（ファネルグラフ）
- リテンション曲線（複数折れ線グラフ）
- エラーレート（ゲージ）
- システム稼働率（スコアカード）
```

---

## 📋 KPI 監視チェックリスト

### 毎日（09:00）

- [ ] 日次新規登録数確認
- [ ] DAU 確認
- [ ] エラーレート確認
- [ ] ページロード時間確認

### 毎週（月曜 09:00）

- [ ] STEP 完了率トレンド確認
- [ ] AI 利用統計確認
- [ ] セッション時間分析
- [ ] エラーパターン分析

### 毎月（1 日 09:00）

- [ ] 月次新規登録数集計
- [ ] MAU 確認
- [ ] リテンション分析
- [ ] チャーンレート分析
- [ ] ARPU 計算
- [ ] CAC 計算
- [ ] LTV 計算

---

**このドキュメントは定期的に更新されます。最後の更新: 2026-07-08**
