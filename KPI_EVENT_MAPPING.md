# Vitalia KPI イベントマッピング v1.0.1

**作成日:** 2026-07-08  
**最終更新:** 2026-07-09  
**対象バージョン:** v1.0.1（イベント計測基盤実装版）  
**対象者:** 開発チーム・分析担当者

## ✅ 実装状況サマリー

| 項目 | 状況 | 進捗 |
|-----|------|------|
| **logEvent() 関数** | ✅ 完了 | 100% |
| **Session ID 生成** | ✅ 完了 | 100% |
| **Firestore 保存構造** | ✅ 完了 | 100% |
| **基本イベント記録** | ✅ 完了 | login/app_open/onboarding_started |
| **各ステップイベント** | 🔄 計画中 | step_completed |
| **AI 連携イベント** | 🔄 計画中 | ai_chat_started/ai_message_* |
| **BigQuery 統合** | 🔄 計画中 | v1.0.2 以降 |
| **ダッシュボード** | 🔄 計画中 | v1.0.2 以降 |

---

## 📋 目次

1. [イベント計測戦略](#イベント計測戦略)
2. [Firestore イベント構造](#firestore-イベント構造)
3. [KPI → イベント マッピング](#kpi--イベント-マッピング)
4. [実装チェックリスト](#実装チェックリスト)
5. [SQL クエリ集](#sql-クエリ集)

---

---

## 🚀 実装済みイベントロガー

### logEvent() 関数（v1.0.1 で実装）

**関数シグネチャ:**
```javascript
logEvent(eventType: string, eventData: object): Promise<boolean>
```

**実装内容:**
- ✅ Session ID の自動生成・管理
- ✅ Firestore への自動保存（`analytics/events` コレクション）
- ✅ タイムスタンプの自動付与（ServerTimestamp）
- ✅ メタデータの自動収集（User-Agent、ページURL等）
- ✅ エラーハンドリング（オフライン時は黙して失敗）
- ✅ window オブジェクトへの公開（テスト・分析用）

**使用例:**
```javascript
// ユーザーがボタンをクリック
logEvent('button_click', {
  button_id: 'next-step',
  step_number: 1
});

// STEP 完了
logEvent('step_completed', {
  step_number: 2,
  duration_seconds: 600
});
```

**Firestore 保存先:**
```
/analytics/events/{auto_generated_id}
```

**保存スキーマ:**
```json
{
  "event_type": "button_click",
  "user_id": "uid_abc123def456",
  "timestamp": "2026-07-09T14:30:00Z",
  "app_version": "1.0.0",
  "session_id": "sess_1720347000_xyz789abc",
  "event_data": {
    "button_id": "next-step",
    "step_number": 1
  },
  "metadata": {
    "user_agent": "Mozilla/5.0...",
    "page_url": "/index.html",
    "referrer": "/"
  }
}
```

---

## 🎯 イベント計測戦略

### 計測対象レイヤー

```
User Browser
    ↓
    └─→ Firestore Events Log （クライアント側ログ）
    └─→ Firebase Analytics（Google Analytics 統合）
    └─→ Cloud Logging（サーバー側エラー）
```

### イベント記録の優先順位

```
P1（必須）: ユーザー登録・STEP 完了・AI 会話
P2（重要）: エラー・パフォーマンス・セッション
P3（参考）: UI インタラクション・マイクロイベント
```

### イベント保持ポリシー

```
基本的なイベント: 365日保持
パフォーマンスイベント: 90日保持
デバッグイベント: 30日保持
```

---

## 🔧 Firestore イベント構造

### Firestore コレクション設計

```
firestore_events/
├── events/{eventId}
│   ├── event_type: "user_signup" | "step_completed" | "error" | ...
│   ├── user_id: "uid_xxxxx"
│   ├── timestamp: Timestamp
│   ├── session_id: "sess_xxxxx"
│   ├── event_data: {...}
│   └── metadata:
│       ├── user_agent: "Mozilla/5.0..."
│       ├── ip_address: "203.0.113.45"
│       ├── page_url: "/index.html"
│       └── referrer: "/"
```

### イベント ID 生成方法

```javascript
// Firebase Cloud Functions で実装
const generateEventId = () => {
  const timestamp = Math.floor(Date.now() / 1000);
  const randomId = crypto.randomBytes(8).toString('hex');
  return `evt_${timestamp}_${randomId}`;
};

// または Firestore 自動生成 ID を使用
db.collection('firestore_events').add({
  event_type: 'user_signup',
  // ...
});
```

### セッション ID 管理

```javascript
// localStorage に保存
const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
localStorage.setItem('vitalia_session_id', sessionId);

// イベント記録時に使用
const logEvent = (eventType, eventData) => {
  const sessionId = localStorage.getItem('vitalia_session_id');
  return db.collection('firestore_events').add({
    event_type: eventType,
    user_id: auth.currentUser.uid,
    timestamp: new Date(),
    session_id: sessionId,
    event_data: eventData
  });
};
```

---

## 🎯 KPI → イベント マッピング

### KPI-001: 日次新規登録数

| 項目 | 値 |
|-----|-----|
| **イベント名** | `user_signup` |
| **Firestore コレクション** | `firestore_events/events` |
| **イベント条件** | `event_type == 'user_signup'` |
| **記録タイミング** | Firebase Authentication 登録完了時 |
| **イベント本体** | - |
| **計測 SQL** | `SELECT DATE(timestamp), COUNT(*) FROM firestore_events WHERE event_type='user_signup' GROUP BY DATE(timestamp)` |
| **ダッシュボード表示** | Google Sheets（毎日 09:00 自動更新） |
| **実装状況** | ⚠️ 計画中 |

**イベントスキーマ:**
```json
{
  "event_type": "user_signup",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T14:30:00Z",
  "session_id": "sess_1720345200_xyz789",
  "event_data": {
    "signup_method": "google" | "email" | "anonymous",
    "age_group": "teens" | "young_adults",
    "referrer": "organic" | "campaign" | "direct"
  },
  "metadata": {
    "user_agent": "Mozilla/5.0...",
    "ip_address": "203.0.113.45",
    "country_code": "JP"
  }
}
```

**実装場所:** `index.html > finishOnboarding()`
```javascript
// Firebase onAuthStateChanged で new user 検出
firebase.auth().onAuthStateChanged((user) => {
  if (user && !localStorage.getItem('vitalia_user_registered_' + user.uid)) {
    logEvent('user_signup', {
      signup_method: 'google', // 実装時に判定
      age_group: 'young_adults'
    });
    localStorage.setItem('vitalia_user_registered_' + user.uid, 'true');
  }
});
```

---

### KPI-101: STEP 0 開始率

| 項目 | 値 |
|-----|-----|
| **イベント名** | `step_started` |
| **Firestore コレクション** | `firestore_events/events` |
| **イベント条件** | `event_type == 'step_started' AND step_number == 0` |
| **記録タイミング** | ウェルカム画面表示時 |
| **計測 SQL** | `SELECT COUNT(*) FROM firestore_events WHERE event_type='step_started' AND event_data.step=0` |

**イベントスキーマ:**
```json
{
  "event_type": "step_started",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T14:35:00Z",
  "event_data": {
    "step_number": 0,
    "step_name": "welcome",
    "time_from_signup_seconds": 300
  }
}
```

---

### KPI-102: STEP 1-6 完了率

| 項目 | 値 |
|-----|-----|
| **イベント名** | `step_completed` |
| **Firestore コレクション** | `firestore_events/events` + `users/{uid}/initialSurvey/latest` |
| **イベント条件** | `event_type == 'step_completed'` |
| **記録タイミング** | 各 STEP 完了時（ユーザーが次のステップに進むボタンをクリック） |
| **計測 SQL** | `SELECT event_data.step, COUNT(*) FROM firestore_events WHERE event_type='step_completed' GROUP BY event_data.step` |

**イベントスキーマ:**
```json
{
  "event_type": "step_completed",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T14:45:00Z",
  "event_data": {
    "step_number": 1,
    "step_name": "rapport_building",
    "duration_seconds": 600,
    "input_count": 2,
    "validation_errors": 0
  }
}
```

**実装場所:** `index.html > handleInterviewAnswer()`
```javascript
const logStepCompletion = (stepNumber, stepName, durationSeconds) => {
  logEvent('step_completed', {
    step_number: stepNumber,
    step_name: stepName,
    duration_seconds: durationSeconds,
    input_count: getInputFieldsFilled(stepNumber),
    validation_errors: 0
  });
};
```

---

### KPI-103: インタビュー完了率

| 項目 | 値 |
|-----|-----|
| **イベント名** | `interview_completed` |
| **Firestore コレクション** | `firestore_events/events` + `users/{uid}/initialSurvey/latest` |
| **イベント条件** | `event_type == 'interview_completed'` |
| **記録タイミング** | STEP 6 最終送信時 |
| **計測 SQL** | `SELECT COUNT(*) FROM firestore_events WHERE event_type='interview_completed'` |

**イベントスキーマ:**
```json
{
  "event_type": "interview_completed",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T15:30:00Z",
  "event_data": {
    "total_duration_seconds": 3600,
    "step_count": 6,
    "troubleCategory_count": 2,
    "grow_goal_length": 150,
    "ttm_exercise_stage": 2,
    "ttm_food_stage": 3,
    "ttm_sleep_stage": 2
  }
}
```

---

### KPI-106: AI 会話開始率

| 項目 | 値 |
|-----|-----|
| **イベント名** | `ai_conversation_started` |
| **Firestore コレクション** | `firestore_events/events` + `users/{uid}/lunaConversations` |
| **イベント条件** | `event_type == 'ai_conversation_started'` |
| **記録タイミング** | AI チャット画面から最初の質問を送信時 |
| **計測 SQL** | `SELECT COUNT(DISTINCT user_id) FROM firestore_events WHERE event_type='ai_conversation_started'` |

**イベントスキーマ:**
```json
{
  "event_type": "ai_conversation_started",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T15:40:00Z",
  "event_data": {
    "interview_to_conversation_delay_seconds": 600,
    "initial_prompt": "運動について相談したいです"
  }
}
```

---

### KPI-107: AI 平均対話数

| 項目 | 値 |
|-----|-----|
| **イベント名** | `ai_message_sent` / `ai_response_received` |
| **Firestore コレクション** | `users/{uid}/lunaConversations` |
| **イベント条件** | 対話メッセージレコード |
| **記録タイミング** | ユーザーメッセージ送信時 / AI 応答受信時 |
| **計測 SQL** | `SELECT user_id, COUNT(*) as conversation_count FROM users.lunaConversations GROUP BY user_id` |

**ドキュメントスキーマ:**
```json
{
  "conversation_id": "conv_abc123",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T15:50:00Z",
  "type": "user_message" | "ai_response",
  "content": "運動をもっとしたいです",
  "metadata": {
    "token_count": 45,
    "response_time_ms": 1200
  }
}
```

---

### KPI-201: DAU（Daily Active Users）

| 項目 | 値 |
|-----|-----|
| **イベント名** | `page_view` (最初の 1 回 / 日) |
| **Firestore コレクション** | `firestore_events/events` |
| **イベント条件** | `event_type == 'page_view' AND DATE(timestamp) == DATE(CURRENT_TIMESTAMP())` |
| **記録タイミング** | ページロード時（1セッション1回） |
| **計測 SQL** | `SELECT COUNT(DISTINCT user_id) FROM firestore_events WHERE event_type='page_view' AND DATE(timestamp)=CURRENT_DATE()` |

**イベントスキーマ:**
```json
{
  "event_type": "page_view",
  "user_id": "uid_abc123",
  "timestamp": "2026-07-08T09:00:00Z",
  "event_data": {
    "page_url": "/index.html",
    "session_is_first_today": true,
    "time_since_last_active_hours": 24
  }
}
```

---

### KPI-203: D1 リテンション（Day 1）

| 項目 | 値 |
|-----|-----|
| **イベント名** | `user_signup` → `page_view` (1日後) |
| **Firestore コレクション** | `firestore_events/events` + `users/{uid}` |
| **イベント条件** | `created_at` から 24時間以内に `page_view` |
| **計測 SQL** | 複雑な JOIN クエリ（下記参照） |

**計測 SQL（例）:**
```sql
WITH signup_cohort AS (
  SELECT
    DATE(timestamp) as signup_date,
    user_id,
    timestamp as signup_time
  FROM firestore_events
  WHERE event_type = 'user_signup'
)
SELECT
  signup_date,
  COUNT(*) as cohort_size,
  SUM(IF(next_pageview_time <= TIMESTAMP_ADD(signup_time, INTERVAL 1 DAY), 1, 0)) as d1_returning
FROM signup_cohort
LEFT JOIN (
  SELECT
    user_id,
    MIN(timestamp) as next_pageview_time
  FROM firestore_events
  WHERE event_type = 'page_view'
  GROUP BY user_id
) pv ON signup_cohort.user_id = pv.user_id
GROUP BY signup_date
ORDER BY signup_date DESC
```

---

### KPI-401: システム稼働率（Uptime）

| 項目 | 値 |
|-----|-----|
| **監視対象** | Firebase Hosting / Firestore / Authentication |
| **エラーイベント名** | `error_http_*` / `error_firestore_*` / `error_api_*` |
| **Firestore コレクション** | `firestore_events/errors` |
| **ログソース** | Cloud Logging |
| **計測方法** | Firebase 公式ダッシュボード + Cloud Monitoring |

**エラーイベントスキーマ:**
```json
{
  "event_type": "error_firestore_permission_denied",
  "timestamp": "2026-07-08T14:30:00Z",
  "error_data": {
    "error_code": "PERMISSION_DENIED",
    "error_message": "Missing or insufficient permissions",
    "resource_path": "users/uid_abc123/initialSurvey/latest",
    "operation": "read"
  },
  "metadata": {
    "user_id": "uid_abc123",
    "severity": "ERROR"
  }
}
```

---

### KPI-402: エラーレート

| 項目 | 値 |
|-----|-----|
| **監視対象** | HTTP エラー (400+) / Firestore エラー / API エラー |
| **ログソース** | Cloud Logging / Firebase Error Reporting |
| **計測 SQL** | `SELECT COUNT(severity='ERROR') / COUNT(*) FROM cloud_logging WHERE timestamp >= CURRENT_TIMESTAMP() - INTERVAL 24 HOUR` |
| **ダッシュボード** | Cloud Monitoring / Firebase Console |

---

## 📊 実装チェックリスト

### Phase 1: Firestore イベントコレクション作成

```javascript
// firestore.rules に以下を追加
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /firestore_events/{document=**} {
      allow create: if request.auth != null;
      allow read: if request.auth.uid == resource.data.user_id 
                   || request.auth.uid in ['admin_uid1', 'admin_uid2'];
    }
  }
}
```

### Phase 2: クライアント側イベント記録実装

```javascript
// index.html に logEvent() 関数追加

const logEvent = (eventType, eventData = {}) => {
  if (!firebase.auth().currentUser) {
    console.warn('User not authenticated, event not logged');
    return;
  }

  const sessionId = localStorage.getItem('vitalia_session_id');
  
  db.collection('firestore_events').add({
    event_type: eventType,
    user_id: firebase.auth().currentUser.uid,
    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    session_id: sessionId,
    event_data: eventData,
    metadata: {
      user_agent: navigator.userAgent,
      page_url: window.location.pathname,
      referrer: document.referrer || '/'
    }
  }).catch(err => {
    console.error('Failed to log event:', err);
  });
};

// 各タイミングで呼び出し
logEvent('step_started', { step_number: 1, step_name: 'rapport_building' });
logEvent('step_completed', { step_number: 1, duration_seconds: 600 });
logEvent('interview_completed', { total_duration_seconds: 3600 });
```

### Phase 3: Cloud Functions でバックアップログ

```javascript
// functions/src/index.js に追加

const admin = require('firebase-admin');
const functions = require('firebase-functions');

admin.initializeApp();

exports.logEventToCloudLogging = functions.firestore
  .document('firestore_events/{eventId}')
  .onCreate((snap, context) => {
    const eventData = snap.data();
    
    // Cloud Logging に記録
    console.log(JSON.stringify({
      severity: 'INFO',
      event_type: eventData.event_type,
      user_id: eventData.user_id,
      timestamp: new Date().toISOString(),
      event_data: eventData.event_data
    }));
    
    return Promise.resolve();
  });
```

### Phase 4: BigQuery エクスポート設定

```bash
# Firebase Console → Firestore → Firestore Logging 有効化
# Google Cloud Console → BigQuery → firestore_events テーブル確認

# BigQuery クエリで Firestore_events テーブルが自動作成される
# テーブル名: firestore_events
# スキーマ: event_type / user_id / timestamp / event_data / metadata
```

---

## 📊 SQL クエリ集

### クエリ 1: 日次新規登録数

```sql
SELECT
  DATE(timestamp) as date,
  COUNT(DISTINCT user_id) as new_registrations
FROM firestore_events
WHERE event_type = 'user_signup'
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY date
ORDER BY date DESC
```

### クエリ 2: STEP 別完了率

```sql
SELECT
  event_data.step_number as step,
  COUNT(DISTINCT user_id) as unique_users,
  COUNT(*) as total_events,
  ROUND(AVG(event_data.duration_seconds), 2) as avg_duration_seconds
FROM firestore_events
WHERE event_type = 'step_completed'
  AND timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
GROUP BY event_data.step_number
ORDER BY event_data.step_number
```

### クエリ 3: インタビュー完了率（ドロップオフ分析）

```sql
WITH step_events AS (
  SELECT
    user_id,
    MAX(CASE WHEN event_data.step_number = 0 THEN 1 ELSE 0 END) as completed_step_0,
    MAX(CASE WHEN event_data.step_number = 1 THEN 1 ELSE 0 END) as completed_step_1,
    MAX(CASE WHEN event_data.step_number = 2 THEN 1 ELSE 0 END) as completed_step_2,
    MAX(CASE WHEN event_data.step_number = 3 THEN 1 ELSE 0 END) as completed_step_3,
    MAX(CASE WHEN event_data.step_number = 4 THEN 1 ELSE 0 END) as completed_step_4,
    MAX(CASE WHEN event_data.step_number = 5 THEN 1 ELSE 0 END) as completed_step_5,
    MAX(CASE WHEN event_data.step_number = 6 THEN 1 ELSE 0 END) as completed_step_6
  FROM firestore_events
  WHERE event_type = 'step_completed'
  GROUP BY user_id
)
SELECT
  'STEP 0→1' as transition,
  SUM(completed_step_0) as completed_0,
  SUM(completed_step_1) as completed_1,
  ROUND(100.0 * SUM(completed_step_1) / SUM(completed_step_0), 2) as conversion_rate
FROM step_events
UNION ALL
SELECT 'STEP 1→2', SUM(completed_step_1), SUM(completed_step_2), ROUND(100.0 * SUM(completed_step_2) / SUM(completed_step_1), 2)
FROM step_events
-- ... 以下 STEP 2→3, 3→4, 4→5, 5→6 も同様
```

### クエリ 4: AI 会話開始率

```sql
WITH interview_users AS (
  SELECT DISTINCT user_id
  FROM firestore_events
  WHERE event_type = 'interview_completed'
)
SELECT
  COUNT(DISTINCT iu.user_id) as interview_completed_count,
  COUNT(DISTINCT CASE WHEN ai.user_id IS NOT NULL THEN ai.user_id END) as ai_conversation_started_count,
  ROUND(100.0 * COUNT(DISTINCT CASE WHEN ai.user_id IS NOT NULL THEN ai.user_id END) 
    / COUNT(DISTINCT iu.user_id), 2) as ai_start_rate
FROM interview_users iu
LEFT JOIN firestore_events ai ON iu.user_id = ai.user_id 
  AND ai.event_type = 'ai_conversation_started'
```

### クエリ 5: D7 リテンション

```sql
WITH signup_users AS (
  SELECT
    user_id,
    DATE(timestamp) as signup_date,
    timestamp as signup_time
  FROM firestore_events
  WHERE event_type = 'user_signup'
    AND DATE(timestamp) >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 37 DAY)
),
returning_users AS (
  SELECT DISTINCT
    user_id,
    MIN(timestamp) as first_pageview_time
  FROM firestore_events
  WHERE event_type = 'page_view'
  GROUP BY user_id
)
SELECT
  su.signup_date,
  COUNT(DISTINCT su.user_id) as cohort_size,
  COUNT(DISTINCT CASE WHEN ru.first_pageview_time <= TIMESTAMP_ADD(su.signup_time, INTERVAL 7 DAY) 
    THEN su.user_id END) as d7_returning_count,
  ROUND(100.0 * COUNT(DISTINCT CASE WHEN ru.first_pageview_time <= TIMESTAMP_ADD(su.signup_time, INTERVAL 7 DAY) 
    THEN su.user_id END) / COUNT(DISTINCT su.user_id), 2) as d7_retention_rate
FROM signup_users su
LEFT JOIN returning_users ru ON su.user_id = ru.user_id
GROUP BY su.signup_date
ORDER BY su.signup_date DESC
```

---

## 🚀 デプロイ チェックリスト

### ステップ 1: Firestore Rules 更新

```bash
firebase deploy --only firestore:rules --project=shounigann
```

### ステップ 2: Cloud Functions デプロイ

```bash
cd functions
npm install
firebase deploy --only functions --project=shounigann
```

### ステップ 3: クライアント側コード追加

```bash
# index.html に logEvent() 関数を追加
# git に Commit
git add index.html
git commit -m "feat: Add event logging for KPI tracking"
firebase deploy --only hosting --project=shounigann
```

### ステップ 4: BigQuery 確認

```bash
# Google Cloud Console で firestore_events テーブルが作成されたか確認
gcloud bigquery datasets list --project=shounigann
gcloud bigquery tables list --dataset_id=firestore_events --project=shounigann
```

### ステップ 5: テスト

```javascript
// ブラウザコンソールで以下を実行
logEvent('test_event', { test: true });

// Firestore Console で firestore_events コレクションに記録されたか確認
// → 確認したら test_event を削除
```

---

## 📈 計測ダッシュボード（Google Sheets）

推奨設定：

```
Sheet: KPI Daily Monitor
├─ A列: 日付
├─ B列: 新規登録数（SQLクエリで自動更新）
├─ C列: DAU
├─ D列: STEP 0→1 完了率
├─ E列: AI 会話開始率
├─ F列: エラーレート
└─ G列: 備考

Sheet: Step Funnel
├─ A列: Step 番号
├─ B列: 完了ユーザー数
├─ C列: 完了率
└─ グラフ: ファネルチャート
```

Google Sheets と BigQuery を連携：

```
Data → Data from BigQuery
→ Vitalia KPI クエリを実行
→ 1時間ごとに自動更新
```

---

**本書は実装に応じて随時更新されます。最後の更新: 2026-07-08**
