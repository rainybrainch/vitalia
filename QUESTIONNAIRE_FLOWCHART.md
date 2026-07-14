# ルナ AI アンケート：状態遷移図（完全版）

## 全体フロー

```
START
  │
  ▼
【Scene: Title】
タイトル画面
  │
  ▼ "はじめる"ボタン
【Scene: Terms】
利用規約・プライバシー同意
  │
  ▼ 同意チェック → "次へ"
【Scene: Prologue】
ルナとの出会い
  │
  ▼ "インタビューを開始"
【Scene: Interview】
アンケート開始（8ステップ）
  │
  ├─ Step 1: 基本情報 - 年齢 【text入力】
  │
  ├─ Step 2: 基本情報 - 性別 【choice: 男性 / 女性 / その他】
  │
  ├─ Step 3: 基本情報 - 治療終了年 【text入力】
  │
  ├─ Step 4: 基本情報 - 現在の状況 【choice: 学生 / 就職 / 自営業 / 休職 / その他】
  │
  ├─ Step 5: 困り事有無 【choice: ある / ない】
  │     │
  │     ├─ "ある"
  │     │   │
  │     │   ▼
  │     │  Step 5b: 困り事内容 【text入力】
  │     │   │
  │     │   └──→ Step 6
  │     │
  │     └─ "ない"
  │         │
  │         └──→ Step 6（5b スキップ）
  │
  ├─ Step 6: 健康行動 - 変えたい行動
  │  【choice: 運動 / 食事 / 睡眠 / ストレス管理 / その他】
  │
  ├─ Step 7: GROW - ゴール定義 【text入力】
  │  「あなたのゴールは何ですか？（例：週3回、30分歩く）」
  │
  └─ Step 8: 自由記述（オプション） 【text入力】
      「他に伝えたいことはありますか？」
  │
  ▼ インタビュー完了
【Scene: Loading】
プロフィール解析中…
  │
  ├─ JSON生成（ローカル）
  ├─ 要約生成（ローカル）
  ├─ Vitalia ナレッジベースに保存
  ├─ Dify へ初期化情報を送信（非同期）
  │
  ├─ 3～5秒のローディング演出
  │ ✓ 困り事を解析
  │ ✓ 健康行動を解析
  │ ✓ コーチングプランを作成
  │
  ▼
【Scene: GameStart】
ルナ目覚め演出
  │
  ▼
【Scene: Home】
ホーム画面
  │
  ├─ 今日の目標
  ├─ ルナと話す
  ├─ 健康行動
  ├─ プロフィール
  └─ 知識を学ぶ
  │
  ▼
END
```

---

## 詳細：質問の樹形図

### 分岐1: 困り事パターン

```
Q5: 困っていることはありますか？
│
├─ 「ある」
│   │
│   └─ Q5b: どんなことで困っていますか？ 【text】
│
└─ 「ない」
    │
    └─ Q5b スキップ → Q6へ
```

### 将来対応：不安・心配事パターン

```
Q3: 不安・心配事はありますか？（現版では未実装）
│
├─ 「ある」
│   │
│   └─ Q3b: どんなことで不安ですか？ 【text】
│
└─ 「ない」
    │
    └─ Q3b スキップ
```

---

## 質問定義（完全版）

| Step | ID | Type | 質問 | 選択肢 / 入力形式 | 分岐条件 |
|---|---|---|---|---|---|
| 0 | basic_age | text | あなたの年齢を教えてください | 数値入力 | — |
| 1 | basic_gender | choice | 性別を教えてください | 男性 / 女性 / その他 | — |
| 2 | basic_treatment_years | text | 治療が終了してから何年たっていますか？ | 数値入力 | — |
| 3 | basic_current_status | choice | 現在の状況を教えてください | 学生 / 就職（会社員）/ 自営業 / 休職中 / その他 | — |
| 4 | problem_has | choice | 今、困っていることはありますか？ | ある / ない | — |
| 4b | problem_content | text | どんなことで困っていますか？ | 自由入力 | problem_has === 'ある' |
| 5 | health_change_target | choice | これから一番変えたい行動は何ですか？ | 運動 / 食事 / 睡眠 / ストレス管理 / その他 | — |
| 6 | grow_goal | text | あなたのゴールは何ですか？ | 自由入力（例：週3回、30分歩く） | — |
| 7 | memo | text | 他に伝えたいことはありますか？ | 自由入力（オプション） | — |

---

## JSON スキーマ（アンケート回答後の保存形式）

```json
{
  "id": "user_1234567890_abcdefgh",
  "created_at": "2024-01-15T10:30:00.000Z",

  "basic": {
    "age": "24",
    "gender": "女性",
    "treatment_years": "8",
    "current_status": "就職"
  },

  "problem": {
    "has_problem": true,
    "content": "就職について少し不安があります",
    "support_person": null,
    "received_support": [],
    "wanted_support": [],
    "solution": null,
    "result": null,
    "reason": null,
    "future_plan": null
  },

  "anxiety": {
    "has_anxiety": false,
    "content": null,
    "support_person": null,
    "received_support": [],
    "wanted_support": [],
    "solution": null,
    "result": null,
    "reason": null,
    "future_plan": null
  },

  "health": {
    "activities": [],
    "stages": {},
    "change_target": "運動"
  },

  "grow": {
    "goal": "週3回、30分歩く",
    "reality": null,
    "options": null,
    "will": null
  },

  "memo": null,

  "game_state": {
    "day": 1,
    "level": 1,
    "exp": 0
  }
}
```

---

## Vitalia ナレッジベース保存構造

```
/users
  /user_1234567890_abcdefgh
    ├── profile.json          ← 基本プロフィール（初回アンケート）
    │
    ├── weekly/
    │   ├── 2026-07-01.json  ← Week 1 アップデート
    │   ├── 2026-07-08.json  ← Week 2 アップデート
    │   └── latest.json      ← 最新の週次アップデート
    │
    ├── diary/
    │   ├── 2026-07-01.md
    │   ├── 2026-07-02.md
    │   └── ...
    │
    ├── summaries/
    │   ├── latest.md        ← Dify が読む会話サマリー
    │   └── weekly_review.md
    │
    ├── chat_history/
    │   ├── 2026-07-01.json
    │   └── ...
    │
    └── vectors/
        └── embeddings.json  （将来：RAG用）
```

---

## Dify へ渡すデータ形式（初回）

### プロフィール初期化時

```json
{
  "user_id": "user_1234567890_abcdefgh",
  "type": "profile_init",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "knowledge_paths": {
    "profile": "/users/user_1234567890_abcdefgh/profile.json",
    "weekly": "/users/user_1234567890_abcdefgh/weekly/latest.json",
    "summaries": "/users/user_1234567890_abcdefgh/summaries/latest.md"
  },
  "context": {
    "basic_info": "24歳、女性、治療終了8年、現在就職中",
    "health_goal": "運動を週3回、30分続ける",
    "problem": "就職について少し不安がある"
  }
}
```

---

## Dify の System Prompt（テンプレート）

```
あなたはルナです。小児がん経験者をサポートするパーソナルコーチです。

【ユーザー情報の読み方】
1. /users/{userId}/profile.json を読む（基本情報）
2. /users/{userId}/weekly/latest.json を読む（最新の週次更新）
3. /users/{userId}/summaries/latest.md を読む（会話履歴・気づき）

【あなたの役割】
- ユーザーのパーソナルコーチ
- 共感・要約・コーチング・GROW を通じた支援
- 小児がん経験者ならではの心理的背景を理解

【ルール】
- ユーザーの個人ナレッジを読むだけ。書き換えない。
- 不足情報だけを質問する（最大1質問）
- 前回からの変化・成長を認める

【コーチングの軸】
- Goal（達成したいこと）
- Reality（現状）
- Options（考えられる方法）
- Will（実行決意）
```

---

## ローディング演出の段階

```
START
  │
  ├─ 0秒: Loading 画面表示
  │
  ├─ 1秒: JSON生成（ローカル）
  │
  ├─ 1.5秒: ✓ 困り事を解析（UI表示）
  │
  ├─ 2秒: Dify へ POST 開始（非同期、バックグラウンド）
  │
  ├─ 2.3秒: ✓ 健康行動を解析（UI表示）
  │
  ├─ 3秒: ✓ コーチングプランを作成（UI表示）
  │
  ├─ 3.5秒: Dify からレスポンス受け取り（期待）
  │
  ├─ 4秒: GameStart シーン遷移
  │
  └─ 完了
```

---

## 次のステップ

1. ✅ 状態遷移図（このドキュメント）
2. ⬜ 毎週アンケートの設計（新規）
3. ⬜ JSON 更新スキーマ
4. ⬜ Dify へ渡す「変化」データフォーマット
5. ⬜ 実装開始
