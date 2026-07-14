# 毎週アンケート設計

## 概要

- **実施頻度**: 毎週（初回アンケート 1 週間後から）
- **所要時間**: 3～5 分
- **目的**: ユーザーの変化・成長を記録し、Dify が「最新のあなた」を理解できるようにする
- **更新先**: `/users/{userId}/weekly/2026-07-08.json`

---

## 毎週アンケート フロー

```
ホーム画面
    │
    ▼
「今週の振り返りをしませんか？」
    │
    ▼
【週次インタビュー開始】
    │
    ├─ Q1: 目標達成度
    ├─ Q2: 健康行動
    ├─ Q3: 気分スコア
    ├─ Q4: 睡眠時間
    ├─ Q5: 不安レベル
    └─ Q6: 自由記述
    │
    ▼
【プロフィール更新中…】
    │
    ├─ Vitalia DB 更新
    ├─ Dify に「変化」を送信
    │
    ▼
【完了】
「データが更新されました」
```

---

## 毎週アンケート 質問定義

| No. | ID | Type | 質問 | 選択肢 / 入力形式 |
|---|---|---|---|---|
| 1 | weekly_goal_achievement | choice | 目標の達成度はどうですか？ | 達成できた / 部分的に達成 / 達成できなかった |
| 2 | weekly_health_activities | choice | この 1 週間で取り組んだ行動は？ | [複数選択] 運動 / 食事 / 睡眠 / ストレス管理 / その他 / なし |
| 3 | weekly_mood_score | choice | この 1 週間の気分スコア（1～10） | 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10 |
| 4 | weekly_sleep_hours | choice | 平均睡眠時間は？ | 5時間以下 / 5～6時間 / 6～7時間 / 7～8時間 / 8時間以上 |
| 5 | weekly_anxiety_level | choice | 不安・心配レベル（1～10） | 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10 |
| 6 | weekly_note | text | この 1 週間で気づいたこと・変化は？ | 自由入力（オプション） |

---

## 毎週アップデート JSON スキーマ

```json
{
  "week": 1,
  "date": "2026-07-08",
  "timestamp": "2026-07-08T19:30:00.000Z",

  "goal_achievement": "達成できた",
  "health_activities": ["運動", "睡眠"],
  "mood_score": 7,
  "sleep_hours": "6～7時間",
  "anxiety_level": 5,
  "note": "この週は運動を3回できました。気分も良くなっています。",

  "changes_from_previous": {
    "mood_trend": "+2",
    "sleep_trend": "+1h",
    "anxiety_trend": "-1",
    "achievements": ["運動習慣開始"]
  }
}
```

---

## Dify へ渡す「週次更新」フォーマット

毎週アンケート完了後、Vitalia は以下を Dify に送信します。

```json
{
  "user_id": "user_1234567890_abcdefgh",
  "type": "weekly_update",
  "week": 1,
  "date": "2026-07-08T19:30:00.000Z",

  "summary": {
    "goal_achievement": "達成できた",
    "health_activities": "運動、睡眠",
    "mood_score": "7/10",
    "sleep_improvement": "+1時間",
    "anxiety_improvement": "-1点",
    "user_note": "この週は運動を3回できました。気分も良くなっています。"
  },

  "context_for_conversation": {
    "previous_week_mood": 5,
    "current_mood": 7,
    "trend": "improving",
    "recent_achievements": ["運動習慣開始"]
  }
}
```

### Dify がこの更新を受け取ったときの返答例

```
🌙 ルナ

お疲れ様です。先週の振り返りをありがとう。

運動を3回もできたんですね！
気分スコアが7になったのは素晴らしい😊

睡眠時間も1時間増えて、心身の調子が上向いているようですね。

その調子で、今週も頑張ってみてください。
何か困ったことがあれば、いつでも相談してくださいね。
```

---

## 変化検出ロジック（Vitalia が自動計算）

毎週アンケート完了時、前週データと比較して「変化」を計算します。

```javascript
// 疑似コード
const previousWeek = getWeeklyData(week - 1);
const currentWeek = getWeeklyData(week);

const changes = {
  mood_trend: currentWeek.mood_score - previousWeek.mood_score,
  sleep_trend: getSleepHours(currentWeek.sleep_hours) - getSleepHours(previousWeek.sleep_hours),
  anxiety_trend: currentWeek.anxiety_level - previousWeek.anxiety_level,
  new_activities: findNewActivities(currentWeek.health_activities, previousWeek.health_activities)
};
```

---

## Vitalia 内部の保存形式

毎週アンケート完了後、以下を Vitalia のナレッジベースに保存します：

```
/users/{userId}/weekly/2026-07-08.json

{
  "week": 1,
  "date": "2026-07-08",
  ... (完全なアンケート回答)
  "changes_from_previous": {
    "mood_trend": "+2",
    "sleep_trend": "+1h",
    "anxiety_trend": "-1"
  }
}
```

そして自動で以下を更新：

```
/users/{userId}/weekly/latest.json
→ 最新の週次データにシンボリックリンク
```

---

## UI フロー（毎週アンケート画面）

### 各ステップの画面イメージ

#### Step 1: 目標達成度
```
┌─────────────────────────────┐
│  進捗: ■□□□□□ 1/6       │
└─────────────────────────────┘

┌─────────────────────────────┐
│                             │
│  😊 ルナ                   │
│                             │
│  先週の目標、どうでしたか？ │
│                             │
│  ○ 達成できた              │
│  ○ 部分的に達成            │
│  ○ 達成できなかった        │
│                             │
└─────────────────────────────┘
```

#### Step 3: 気分スコア
```
┌─────────────────────────────┐
│  進捗: ■■□□□□ 3/6       │
└─────────────────────────────┘

┌─────────────────────────────┐
│                             │
│  🤔 ルナ                   │
│                             │
│  この 1 週間の気分スコアは？ │
│  （1: 最悪 ~ 10: 最高）   │
│                             │
│  ① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ │
│                             │
└─────────────────────────────┘
```

---

## スケジュール

- **初回アンケート**: Day 0
- **Week 1 アンケート**: Day 7（初回から 7 日後）
- **Week 2 アンケート**: Day 14
- **以降**: 毎週日曜日（推奨）

---

## 今後の拡張

### Long-term Trend
3 ヶ月ごとに「再評価アンケート」を実施し、より詳細な変化を記録。

```
3ヶ月後

【再評価アンケート】

Q1: 治療終了後の生活に変化はありましたか？
Q2: 健康行動は習慣化しましたか？
Q3: 心理的な変化は？
Q4: 目標達成に向けての進捗は？

→ JSON 更新
→ Dify に大幅なコンテキスト更新
```

### グラフ化
Vitalia が週次データを蓄積すると、以下のグラフを表示可能：

```
【気分スコアの推移】
Week 1: ■■■■■□□□□□ 5/10
Week 2: ■■■■■■□□□□ 6/10
Week 3: ■■■■■■■□□□ 7/10

【睡眠時間の推移】
Week 1: 6時間
Week 2: 6.5時間
Week 3: 7時間
```
