# インタビュー設計 修正版（実装前の最終確認）
**作成日**: 2026-07-14
**バージョン**: v2.0 最終版
**ステータス**: 実装前設計確認中

---

## 概要

このドキュメントは、前回の分析における 8 つの訂正事項を完全に反映した修正版設計資料です。
実装ではなく、実装前の最終確認・精査用です。

### 訂正事項の反映状況

| # | 訂正事項 | 反映状況 |
|---|---------|---------|
| 1 | TTM は「10行動×5段階＝50問」ではなく「選択行動ごと1問＝最大5問」 | ✅ 反映 |
| 2 | 小児がん・晩期合併症理解（6問）は正式仕様（必須） | ✅ 反映 |
| 3 | 66問固定ではなく分岐型（不要な質問はスキップ） | ✅ 反映 |
| 4 | 中断・再開は本体と同時設計（必須） | ✅ 反映 |
| 5 | Firebase 保存失敗時は「1回答単位」 | ✅ 反映 |
| 6 | GROW情報の活用場所（ホーム・AIコメント・日記・カレンダー・週次振り返り） | ✅ 反映 |
| 7 | 名前・年齢はプロフィール登録済みならスキップ | ✅ 反映 |
| 8 | 健康行動の成功・失敗判定は改善対象の1行動のみ | ✅ 反映 |

---

## 1. 修正版の質問ツリー（分岐図）

```
初回アクセス
    ↓
    
【STEP1】ラポール構築（名前・年齢取得）
├─ Q1-1: 名前（プロフィール登録済みならスキップ → Q1-2またはSTEP2へ）
└─ Q1-2: 年齢・治療終了後の期間（プロフィール登録済みならスキップ → STEP2へ）
    ↓
    
【STEP2】困り事ヒアリング
├─ Q2-1: 困り事はありますか？
│  ├─ 「あり」 → Q2-2へ
│  └─ 「なし」 → Q2-7（STEP3へ）
│
├─ Q2-2: 具体的には？（テキスト入力）
│  ↓
├─ Q2-3: 相談相手がいますか？
│  ├─ 「はい」 → Q2-4へ
│  └─ 「いいえ」 → Q2-5へ
│
├─ Q2-4: 受けたサポート（複選）
│  ↓
├─ Q2-5: 欲しかったサポート（複選）
│  ↓
├─ Q2-6: 解決方法を試しましたか？
│  ├─ 「はい」 → Q2-7へ
│  └─ 「いいえ」 → STEP3へ
│
└─ Q2-7: 試した方法は成功しましたか？
   ├─ 「成功」 → Q2-8へ
   └─ 「失敗」 → Q2-9へ
   
Q2-8（成功時）: 成功理由（テキスト）
   ↓
Q2-9: 今後も続けたいですか？
   ↓ STEP3へ
   
Q2-9（失敗時）: 失敗理由（テキスト）
   ↓
Q2-10: どうすればうまくいくか？（テキスト）
   ↓ STEP3へ

【STEP3】不安・心配事ヒアリング（STEP2と同じ分岐構造）
├─ Q3-1: 不安や心配事はありますか？
│  ├─ 「あり」 → Q3-2へ
│  └─ 「なし」 → STEP3-2へ
│
├─ Q3-2～Q3-10: （STEP2と同じ流れ：相談相手→サポート→解決試行→成功/失敗→理由）
   ↓ STEP3-2へ

【STEP3-2】小児がんに対する理解（必須 3問）
├─ Q3-2-1: 主治医からどのように説明されたか？（テキスト）
├─ Q3-2-2: 情報源は？（複選）
└─ Q3-2-3: 本人はどのように思っているか？（テキスト）
   ↓

【STEP3-3】晩期合併症に対する理解（必須 3問）
├─ Q3-3-1: 主治医からどのように説明されたか？（テキスト）
├─ Q3-3-2: 情報源は？（複選）
└─ Q3-3-3: 本人はどのように思っているか？（テキスト）
   ↓

【STEP4】健康行動選択と TTM段階
├─ Q4-1: 普段の健康管理方法は？（テキスト）
├─ Q4-2: 実践している健康行動を選択（最大5つの複選）
│  選択肢：
│  □ A 運動
│  □ B 食事管理
│  □ C 睡眠
│  □ D ストレス管理
│  □ E 定期健康診断・検査
│  □ F 医師・看護師への相談
│  □ G サプリメント・栄養補助食品
│  □ H リハビリテーション
│  □ I 心理的サポート・カウンセリング
│  □ J 生活習慣の記録
│
└─ 選択した行動の数分だけ TTM段階を質問（最大5問）
   各行動ごと：
   Q4-3a～3e（TTM段階）: 「あなたは今、〇〇について実践していますか？」
   ├─ 維持期（6ヶ月以上実践）
   ├─ 実行期（6ヶ月未満実践）
   ├─ 準備期（1ヶ月以内に開始予定）
   ├─ 熟考期（6ヶ月以内に開始予定）
   └─ 前熟考期（開始予定なし）
   ↓

【STEP5】改善対象の1行動を選択
├─ Q5-1: STEP4で選択した行動の中から、改善したい行動を1つ選択
   ↓

【STEP6】GROW コーチング（選択した1行動について）
├─ Goal（目標）: 4問
│  ├─ Q6-1: どのような状況になりたいか？（テキスト）
│  ├─ Q6-2: 達成したい理由は？（テキスト）
│  └─ Q6-3: いつまでに達成したいか？（テキスト/日付選択）
│
├─ Reality（現状）: 3問
│  ├─ Q6-4: 現在どのような状態か？（テキスト）
│  ├─ Q6-5: うまくいっていることは？（テキスト）
│  └─ Q6-6: 課題や障害は？（テキスト）
│
├─ Options（選択肢）: 3問
│  ├─ Q6-7: どんな方法が考えられるか？（テキスト）
│  ├─ Q6-8: 今まで試したことは？（テキスト）
│  └─ Q6-9: 実現可能な方法は？（テキスト）
│
└─ Will（実行）: 5問
   ├─ Q6-10: 最初の一歩は何か？（テキスト）
   ├─ Q6-11: いつから始めるか？（日付）
   ├─ Q6-12: どこで実行するか？（テキスト）
   ├─ Q6-13: 進捗をどう確認するか？（テキスト）
   └─ Q6-14: 必要なサポートは何か？（テキスト）
   
   ↓
   
【完了】
├─ インタビュー結果を Firebase へ保存
├─ localStorage をクリア
└─ ホーム画面へ遷移（GROW情報表示）
```

---

## 2. 質問数の見積もり（修正版）

### 計算根拠

#### （A）基本質問（スキップ不可・選択不可）
| 項目 | 問題 | 数値 | 備考 |
|---|---|---|---|
| STEP1: 名前 | step1_name | 0-1 | プロフィール登録済みならスキップ |
| STEP1: 年齢 | step1_age | 0-1 | プロフィール登録済みならスキップ |
| STEP3-2: 小児がん理解① | step3_cancer_understanding | 1 | 主治医説明（必須） |
| STEP3-2: 小児がん理解② | step3_cancer_info_source | 1 | 情報源（複選だが数え方で1問） |
| STEP3-2: 小児がん理解③ | step3_cancer_thought | 1 | 本人の考え（必須） |
| STEP3-3: 晩期合併症理解① | step3_late_effect_understanding | 1 | 説明の有無（必須） |
| STEP3-3: 晩期合併症理解② | step3_late_effect_info_source | 1 | 情報源（複選だが数え方で1問） |
| STEP3-3: 晩期合併症理解③ | step3_late_effect_thought | 1 | 本人の考え（必須） |
| STEP4: 管理方法 | step4_health_management | 1 | 普段の管理方法（テキスト） |
| STEP4: 行動選択 | step4_health_behaviors_list | 1 | 最大5つの複選 |
| STEP5: ターゲット選定 | step5_target_behavior | 1 | 改善対象の1行動を選択 |
| STEP6: GROW（Goal） | step6_goal_* | 3 | 目標3問（状況・理由・期限） |
| STEP6: GROW（Reality） | step6_reality_* | 3 | 現状3問（状態・成功・課題） |
| STEP6: GROW（Options） | step6_options_* | 3 | 選択肢3問（方法・過去・実現性） |
| STEP6: GROW（Will） | step6_will_* | 5 | 実行5問（一歩・時期・場所・監視・サポート） |
| **小計（A）** | | **24-26問** | プロフィール登録状況で変動 |

#### （B）困り事フロー（分岐）
| パターン | 質問数 | 説明 |
|---------|-------|------|
| 困り事なし | 1問 | Q2-1（「なし」選択）→ STEP3へ |
| 困り事あり + 相談あり + 成功 | 6問 | Q2-1～2-5 + 理由 + 継続意思 |
| 困り事あり + 相談あり + 失敗 | 7問 | Q2-1～2-5 + 失敗理由 + 改善案 |
| 困り事あり + 相談なし + 成功 | 7問 | Q2-1～2-3 + 理由不答 + Q2-6～ + 理由 + 継続意思 |
| 困り事あり + 相談なし + 失敗 | 8問 | Q2-1～2-3 + 理由不答 + Q2-6～ + 失敗理由 + 改善案 |
| **最大値** | **8問** | 困り事あり・相談なし・解決試行・失敗時 |

#### （C）不安フロー（分岐、STEP2と同じ構造）
| パターン | 質問数 | 説明 |
|---------|-------|------|
| 不安なし | 1問 | Q3-1（「なし」選択）→ STEP3-2へ |
| 不安あり + 相談あり + 成功 | 6問 | Q3-1～3-5 + 理由 + 継続意思 |
| 不安あり + 相談あり + 失敗 | 7問 | Q3-1～3-5 + 失敗理由 + 改善案 |
| 不安あり + 相談なし + 成功 | 7問 | Q3-1～3-3 + 理由不答 + Q3-6～ + 理由 + 継続意思 |
| 不安あり + 相談なし + 失敗 | 8問 | Q3-1～3-3 + 理由不答 + Q3-6～ + 失敗理由 + 改善案 |
| **最大値** | **8問** | 不安あり・相談なし・解決試行・失敗時 |

#### （D）TTM段階（健康行動の選択数に応じて）
| 選択数 | 質問数 | 説明 |
|-------|-------|------|
| 0行動 | 0問 | 選択なし（入力必須なので実際は最小1） |
| 1行動 | 1問 | 選択行動1つの TTM段階 |
| 2行動 | 2問 | 選択行動2つの TTM段階×2 |
| 3行動 | 3問 | 選択行動3つの TTM段階×3 |
| 4行動 | 4問 | 選択行動4つの TTM段階×4 |
| 5行動 | 5問 | 選択行動5つの TTM段階×5 |
| **範囲** | **1-5問** | 最多5行動選択時に最大5問 |

### 質問数の総計（全シナリオ）

```
【最短フロー】困り事なし・不安なし・プロフィール登録済み・行動1選択
= A（22問：プロ登録済み-2） + B（1問） + C（1問） + D（1問）
= 22 + 1 + 1 + 1
= 25問
≈ 12-15分

【平均フロー】困り事あり（成功）・不安あり（失敗）・プロフィール登録済み・行動3選択
= A（22問） + B（6問） + C（8問） + D（3問）
= 22 + 6 + 8 + 3
= 39問
≈ 22-28分

【最長フロー】困り事あり（失敗）・不安あり（失敗）・プロフィール登録未登録・行動5選択
= A（26問：プロ未登録） + B（8問） + C（8問） + D（5問）
= 26 + 8 + 8 + 5
= 47問
≈ 28-35分
```

### 所要時間の算出

1回答あたりの平均処理時間：
- テキスト入力：30-40秒
- 選択肢（単一）：10-15秒
- 複選（2-5個選択）：20-30秒
- **平均: 25秒/問**

| シナリオ | 質問数 | 平均時間 |
|---------|-------|---------|
| 最短 | 25問 | 25問 × 25秒 = 625秒 ≈ **10-12分** |
| 平均 | 39問 | 39問 × 25秒 = 975秒 ≈ **16-18分** |
| 最長 | 47問 | 47問 × 25秒 = 1,175秒 ≈ **19-22分** |

> **注記**: 前回の「50問」という誤りは、TTMを「10行動×5段階」と誤解したことが原因。
> 正確には「選択行動ごと1問」であり、最大でも5問である。

---

## 3. TTMを正しく数え直した所要時間

### 前回の誤りと修正

| 項目 | 前回の誤り | 修正版の正確さ | 理由 |
|---|---|---|---|
| **TTM段階の計算** | 10行動 × 5段階 = 50問 | 選択行動 × 1問 = 最大5問 | 各行動に対して1問のみ（段階判定は選択肢で行われる） |
| **質問数合計** | 66問固定 | 25-47問（分岐型） | 困り事/不安の有無で大きく変動 |
| **所要時間** | 40-50分 | 10-22分 | 分岐型による大幅削減 |

### 修正版の TTM段階設計

#### TTM段階の質問構造

```
【各健康行動ごと 1問のみ】

質問テンプレート:
"〇〇について、あなたは今、実践していますか？"

選択肢（5段階）:
1. はい。6ヶ月以上続けている（維持期）→ TTM = 5
2. はい。6ヶ月未満（実行期） → TTM = 4
3. いいえ。でも1ヶ月以内に始めようと思っている（準備期） → TTM = 3
4. いいえ。でも半年以内に始めようと思っている（熟考期） → TTM = 2
5. いいえ。近い将来、始めようとは思っていない（前熟考期） → TTM = 1

【例】
選択行動: [exercise, diet, stress]（3つ）
↓
Q4-3a: 運動について実践していますか？（1問）
Q4-3b: 食事管理について実践していますか？（1問）
Q4-3c: ストレス管理について実践していますか？（1問）
↓
合計: 3問（10行動から選択したので、最大でも10問になり得るが、
       UI/UX考慮で最大5行動に制限 → 最大5問）
```

### 修正版の所要時間算定

#### シナリオ別の詳細計算

**【シナリオ1】最短フロー**
- 困り事: なし → 1問
- 不安: なし → 1問
- STEP3-2・3-3: 6問（スキップ不可）
- STEP4: 9問（管理方法1 + 行動選択1 + TTM 1行動のみ）
- STEP5: 1問（行動選択）
- STEP6: 14問（GROW 14問）
- 小計: 1 + 1 + 6 + 9 + 1 + 14 = **32問**

計算式:
```
32問 × 25秒/問 = 800秒 ÷ 60秒 = 13.3分
→ 約 12-15分（説明読み時間含む）
```

**【シナリオ2】平均フロー**
- 困り事: あり（相談あり・成功） → 6問
- 不安: あり（相談なし・失敗） → 8問
- STEP3-2・3-3: 6問（必須）
- STEP4: 11問（管理方法1 + 行動選択1 + TTM 3行動）
- STEP5: 1問（行動選択）
- STEP6: 14問（GROW 14問）
- 小計: 6 + 8 + 6 + 11 + 1 + 14 = **46問**

計算式:
```
46問 × 25秒/問 = 1,150秒 ÷ 60秒 = 19.2分
→ 約 18-22分（説明読み時間含む）
```

**【シナリオ3】最長フロー**
- 困り事: あり（相談なし・失敗） → 8問
- 不安: あり（相談なし・失敗） → 8問
- STEP3-2・3-3: 6問（必須）
- STEP4: 13問（管理方法1 + 行動選択1 + TTM 5行動）
- STEP5: 1問（行動選択）
- STEP6: 14問（GROW 14問）
- プロフィール未登録: +2問（name + age）
- 小計: 8 + 8 + 6 + 13 + 1 + 14 + 2 = **52問**

計算式:
```
52問 × 25秒/問 = 1,300秒 ÷ 60秒 = 21.7分
→ 約 20-25分（説明読み時間含む）
```

### 修正版のまとめ表

| シナリオ | 困り事 | 不安 | プロ | 行動数 | 質問数 | 所要時間 |
|---------|-------|------|------|--------|--------|---------|
| **最短** | なし | なし | 登録済 | 1個 | 32問 | **12-15分** |
| **短め** | なし | あり | 登録済 | 2個 | 37問 | **15-18分** |
| **平均** | あり | あり | 登録済 | 3個 | 46問 | **18-22分** |
| **長め** | あり | あり | 登録済 | 4個 | 49問 | **20-25分** |
| **最長** | あり | あり | 未登録 | 5個 | 52問 | **20-25分** |

> **前回との比較**
> - 前回: 66問固定 / 40-50分
> - 修正版: 32-52問（分岐型） / 12-25分
> - **削減率: 約 50%（時間）、約 30%（質問数）**

---

## 4. 各質問IDの完全リスト

### 質問ID 命名規則
```
stepN_category_field

N: STEP番号（1, 2, 3, 3-2, 3-3, 4, 5, 6）
category: ステップのカテゴリ（名前や困り事など）
field: 質問内容の分類（check, detail, reason 等）
```

### 質問ID 完全一覧

#### **STEP1（ラポール構築）** - 2問

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 1 | `step1_name` | 「あなたのお名前は？」 | text_input | プロフィール登録済みならスキップ |
| 2 | `step1_age` | 「今何才ですか？治療終了後は？」 | text_input | プロフィール登録済みならスキップ |

#### **STEP2（困り事ヒアリング）** - 12問（最大8問が表示）

| No | 質問ID | テキスト | 型 | 分岐条件 |
|----|--------|---------|----|----|
| 1 | `step2_trouble_check` | 「困っていることはありますか？」 | choice | yes → Q2-2, no → Q3-1 |
| 2 | `step2_trouble_detail` | 「具体的には？」 | text_input | Q2-1=yes の場合のみ表示 |
| 3 | `step2_support_person` | 「相談相手がいますか？」 | choice | yes → Q2-4, no → Q2-5 |
| 4 | `step2_support_received` | 「受けたサポートは？」 | checkbox | Q2-3=yes の場合のみ表示 |
| 5 | `step2_support_wished` | 「欲しかったサポートは？」 | checkbox | Q2-3=no の場合、または Q2-4後 |
| 6 | `step2_support_why_not` | 「相談しなかった理由は？」 | text_input | Q2-3=no の場合のみ表示 |
| 7 | `step2_attempted_solution` | 「どのように対応しましたか？」 | text_input | 常に表示（複選後） |
| 8 | `step2_result` | 「成功か失敗か？」 | choice | success → Q2-8, failure → Q2-9 |
| 9 | `step2_success_reason` | 「成功理由は？」 | text_input | Q2-8=success の場合のみ表示 |
| 10 | `step2_continuation_intent` | 「今後も続けますか？」 | choice | Q2-8=success の場合のみ表示 |
| 11 | `step2_failure_reason` | 「失敗理由は？」 | text_input | Q2-8=failure の場合のみ表示 |
| 12 | `step2_improvement` | 「どうすればうまくいきますか？」 | text_input | Q2-8=failure の場合のみ表示 |

#### **STEP3（不安・心配事ヒアリング）** - 12問（最大8問が表示、STEP2と同構造）

| No | 質問ID | テキスト | 型 | 分岐条件 |
|----|--------|---------|----|----|
| 1 | `step3_anxiety_check` | 「不安や心配事はありますか？」 | choice | yes → Q3-2, no → Q3-2-1 |
| 2 | `step3_anxiety_detail` | 「具体的には？」 | text_input | Q3-1=yes の場合のみ表示 |
| 3 | `step3_anxiety_support_person` | 「相談相手がいますか？」 | choice | yes → Q3-4, no → Q3-5 |
| 4 | `step3_anxiety_support_received` | 「受けたサポートは？」 | checkbox | Q3-3=yes の場合のみ表示 |
| 5 | `step3_anxiety_support_wished` | 「欲しかったサポートは？」 | checkbox | Q3-3=no の場合、または Q3-4後 |
| 6 | `step3_anxiety_support_why_not` | 「相談しなかった理由は？」 | text_input | Q3-3=no の場合のみ表示 |
| 7 | `step3_anxiety_attempted_solution` | 「どのように対応しましたか？」 | text_input | 常に表示（複選後） |
| 8 | `step3_anxiety_result` | 「成功か失敗か？」 | choice | success → Q3-8, failure → Q3-9 |
| 9 | `step3_anxiety_success_reason` | 「成功理由は？」 | text_input | Q3-8=success の場合のみ表示 |
| 10 | `step3_anxiety_continuation_intent` | 「今後も続けますか？」 | choice | Q3-8=success の場合のみ表示 |
| 11 | `step3_anxiety_failure_reason` | 「失敗理由は？」 | text_input | Q3-8=failure の場合のみ表示 |
| 12 | `step3_anxiety_improvement` | 「どうすればうまくいきますか？」 | text_input | Q3-8=failure の場合のみ表示 |

#### **STEP3-2（小児がん理解）** - 3問（必須・スキップ不可）

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 1 | `step3_cancer_understanding` | 「主治医から小児がんについてどう説明されましたか？」 | text_input | 必須 |
| 2 | `step3_cancer_info_source` | 「情報源は？」 | checkbox | 複選（doctor/family/internet/books/npo/other） |
| 3 | `step3_cancer_thought` | 「今はどのように思っていますか？」 | text_input | 必須 |

#### **STEP3-3（晩期合併症理解）** - 3問（必須・スキップ不可）

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 1 | `step3_late_effect_understanding` | 「晩期合併症について主治医からどう説明されましたか？」 | text_input | 必須 |
| 2 | `step3_late_effect_info_source` | 「情報源は？」 | checkbox | 複選（doctor/family/internet/books/npo/other） |
| 3 | `step3_late_effect_thought` | 「今はどのように思っていますか？」 | text_input | 必須 |

#### **STEP4（健康行動評価）** - 11問（行動選択数による変動）

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 1 | `step4_health_management` | 「普段、どのように健康を管理していますか？」 | text_input | 本体質問 |
| 2 | `step4_health_behaviors_list` | 「実践している行動を選択（最大5つ）」 | checkbox | 必須・最大5個<br/>選択肢: exercise/food/sleep/stress/checkup/consultation/supplements/rehab/counseling/logging |
| 3-12 | `step4_[behavior]_status` | 「〇〇について実践していますか？」 | choice | 10行動分あるが、選択した行動のみ表示<br/>5段階TTM: maintenance/action/preparation/contemplation/pre_contemplation |

> 例：exercise, diet, stress を選択した場合
> - `step4_exercise_status`（1問）
> - `step4_food_status`（1問）
> - `step4_stress_status`（1問）
> - 合計: 3問追加

#### **STEP5（ターゲット行動選定）** - 1問

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 1 | `step5_target_behavior` | 「改善したい行動を1つ選択してください」 | choice/radio | STEP4で選択した行動から動的に生成 |

#### **STEP6（GROWコーチング）** - 14問（改善対象の1行動について）

##### Goal（目標）- 3問

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 1 | `step6_goal_desired` | 「どのような状況になりたいか？」 | text_input | 目標像の詳細 |
| 2 | `step6_goal_reason` | 「達成したい理由は？」 | text_input | 動機付け |
| 3 | `step6_goal_timeline` | 「いつまでに達成したいか？」 | text_input/date | 期限・タイムライン |

##### Reality（現状）- 3問

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 4 | `step6_reality_current` | 「現在どのような状態か？」 | text_input | 現在地の把握 |
| 5 | `step6_reality_success` | 「うまくいっていることは？」 | text_input | 強み・成功体験 |
| 6 | `step6_reality_gap` | 「課題や障害は？」 | text_input | 阻害要因 |

##### Options（選択肢）- 3問

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 7 | `step6_options_methods` | 「どんな方法が考えられるか？」 | text_input | ブレストレスト |
| 8 | `step6_options_past_attempts` | 「今まで試したことは？」 | text_input | 過去の経験 |
| 9 | `step6_options_feasibility` | 「実現可能な方法は？」 | text_input | 現実的な選択肢 |

##### Will（実行）- 5問

| No | 質問ID | テキスト | 型 | 備考 |
|----|--------|---------|----|----|
| 10 | `step6_will_first_step` | 「最初の一歩は何か？」 | text_input | 具体的アクション |
| 11 | `step6_will_when` | 「いつから始めるか？」 | date/text_input | 開始日時 |
| 12 | `step6_will_where` | 「どこで実行するか？」 | text_input | 環境設定 |
| 13 | `step6_will_monitoring` | 「進捗をどう確認するか？」 | text_input | KPI・測定方法 |
| 14 | `step6_will_support` | 「必要なサポートは何か？」 | text_input | サポート体制 |

### 質問ID サマリー

| STEP | 質問ID 数 | 表示質問数（範囲） | 備考 |
|------|----------|----------------|------|
| STEP1 | 2 | 0-2 | プロフィール登録で変動 |
| STEP2 | 12 | 1-8 | 困り事有無で大きく変動 |
| STEP3 | 12 | 1-8 | 不安有無で大きく変動 |
| STEP3-2 | 3 | 3 | 必須・スキップ不可 |
| STEP3-3 | 3 | 3 | 必須・スキップ不可 |
| STEP4 | 11 | 9-13 | 健康行動選択数で変動（最大5行動） |
| STEP5 | 1 | 1 | 必須 |
| STEP6 | 14 | 14 | 必須・14問固定 |
| **合計** | **58** | **32-52** | 分岐型による変動 |

---

## 5. 各分岐条件（判定ロジック）

### 分岐1：困り事の有無判定

```javascript
【条件】step2_trouble_check の値

分岐先：
- "yes" → step2_trouble_detail を表示
- "no" → step3_anxiety_check へスキップ（STEP3へ）

【実装例】
if (answers.step2_trouble_check === 'yes') {
  nextQuestion = 'step2_trouble_detail';
} else {
  nextQuestion = 'step3_anxiety_check';
}
```

### 分岐2：困り事の相談相手有無判定

```javascript
【条件】step2_support_person の値

分岐先：
- "yes" → step2_support_received を表示（複選：受けたサポート）
- "no" → step2_support_why_not を表示（テキスト：理由）

【実装例】
if (answers.step2_support_person === 'yes') {
  nextQuestion = 'step2_support_received';
} else {
  nextQuestion = 'step2_support_why_not';
}
```

### 分岐3：困り事の結果判定（成功/失敗）

```javascript
【条件】step2_result の値

分岐先：
- "success" → step2_success_reason を表示
- "failure" → step2_failure_reason を表示

【実装例】
if (answers.step2_result === 'success') {
  nextQuestion = 'step2_success_reason';
} else {
  nextQuestion = 'step2_failure_reason';
}
```

### 分岐4：不安の有無判定

```javascript
【条件】step3_anxiety_check の値

分岐先：
- "yes" → step3_anxiety_detail を表示
- "no" → step3_cancer_understanding へスキップ（STEP3-2へ）

【実装例】
if (answers.step3_anxiety_check === 'yes') {
  nextQuestion = 'step3_anxiety_detail';
} else {
  nextQuestion = 'step3_cancer_understanding';
}
```

### 分岐5：不安の相談相手有無判定（STEP2と同じ）

```javascript
【条件】step3_anxiety_support_person の値

分岐先：
- "yes" → step3_anxiety_support_received を表示
- "no" → step3_anxiety_support_why_not を表示

【実装例】
if (answers.step3_anxiety_support_person === 'yes') {
  nextQuestion = 'step3_anxiety_support_received';
} else {
  nextQuestion = 'step3_anxiety_support_why_not';
}
```

### 分岐6：不安の結果判定（STEP2と同じ）

```javascript
【条件】step3_anxiety_result の値

分岐先：
- "success" → step3_anxiety_success_reason を表示
- "failure" → step3_anxiety_failure_reason を表示

【実装例】
if (answers.step3_anxiety_result === 'success') {
  nextQuestion = 'step3_anxiety_success_reason';
} else {
  nextQuestion = 'step3_anxiety_failure_reason';
}
```

### 分岐7：健康行動選択時の TTM質問表示（動的生成）

```javascript
【条件】step4_health_behaviors_list の配列

分岐先：選択した行動ごとに TTM段階質問を生成

【実装例】
const selectedBehaviors = answers.step4_health_behaviors_list; // e.g., ['exercise', 'food', 'stress']

const questionSequence = selectedBehaviors.map(behavior => {
  return `step4_${behavior}_status`;
});
// ['step4_exercise_status', 'step4_food_status', 'step4_stress_status']

// 各質問を順番に表示
```

> **重要**：TTMは「選択した行動の数 = 表示質問数」
> - 1行動選択 → TTM 1問
> - 3行動選択 → TTM 3問
> - 5行動選択 → TTM 5問

### 分岐8：ターゲット行動の動的生成（STEP5）

```javascript
【条件】step4_health_behaviors_list の配列

分岐先：STEP5 の選択肢を動的生成

【実装例】
const selectedBehaviors = answers.step4_health_behaviors_list; // e.g., ['exercise', 'food']

// STEP5の選択肢を selectedBehaviors から生成
const step5Options = selectedBehaviors.map(behavior => {
  return {
    label: getBehaviorLabel(behavior),  // 「運動」「食事管理」等
    value: behavior
  };
});

// step5_target_behavior の選択肢 = step5Options
```

### 分岐9：プロフィール登録済みの判定

```javascript
【条件】プロフィール情報の存在確認

分岐先：
- 登録済み → step1_name, step1_age をスキップ → step2_trouble_check から開始
- 未登録 → step1_name, step1_age を表示

【実装例】
async function checkProfileStatus() {
  const profile = await firebase.getProfile(uid);
  
  if (profile && profile.name && profile.age) {
    // 登録済み
    currentQuestion = 'step2_trouble_check';
    skip(['step1_name', 'step1_age']);
  } else {
    // 未登録
    currentQuestion = 'step1_name';
  }
}
```

### 分岐10：サポート有無分岐後の nextQuestion

```javascript
【条件】step2_support_person (or step3_anxiety_support_person) = 'yes' 完了後

分岐処理：
1. step2_support_received（複選）を表示
2. ユーザーが複数選択して確認
3. 複選確定後 → step2_support_wished へ移動

【注記】
- "no"の場合は step2_support_why_not（テキスト）を表示
- "yes"の場合は step2_support_received（複選）を表示するが、
  複選後の nextQuestion は step2_support_wished（常に表示）
```

### 実装時の分岐ロジック統合図

```
question_flow = {
  'step2_trouble_check': {
    branches: { yes: 'step2_trouble_detail', no: 'step3_anxiety_check' }
  },
  'step2_support_person': {
    branches: { yes: 'step2_support_received', no: 'step2_support_why_not' }
  },
  'step2_result': {
    branches: { success: 'step2_success_reason', failure: 'step2_failure_reason' }
  },
  'step3_anxiety_check': {
    branches: { yes: 'step3_anxiety_detail', no: 'step3_cancer_understanding' }
  },
  'step3_anxiety_support_person': {
    branches: { yes: 'step3_anxiety_support_received', no: 'step3_anxiety_support_why_not' }
  },
  'step3_anxiety_result': {
    branches: { success: 'step3_anxiety_success_reason', failure: 'step3_anxiety_failure_reason' }
  },
  'step4_health_behaviors_list': {
    dynamic: true,  // 選択数に応じて TTM質問を動的生成
    generateNext: (selectedArray) => {
      return selectedArray.map(b => `step4_${b}_status`);
    }
  },
  'step5_target_behavior': {
    dynamic: true,  // STEP4の選択行動から選択肢を生成
    generateOptions: (selectedArray) => selectedArray
  }
}
```

---

## 6. Firestore保存フィールド（修正版）

### Collection パス

```
users/{uid}/initialSurvey/latest
```

### 完全なドキュメントスキーマ

```javascript
{
  // ==================== メタデータ ====================
  "meta": {
    "submittedAt": "2026-07-14T14:32:00Z",  // ISO8601形式
    "version": "2.0",
    "status": "completed" | "in_progress",
    "completedAt": "2026-07-14T14:45:00Z",  // 完了時刻（status=completedの時のみ）
    "startedAt": "2026-07-14T14:30:00Z",
    "lastUpdatedAt": "2026-07-14T14:45:00Z",
    "deviceType": "mobile" | "desktop",
    "sessionId": "sess_abc123xyz"
  },

  // ==================== STEP1: プロフィール ====================
  "profile": {
    "name": "string or null",        // プロフィール登録済みならnull
    "age": "string or null",          // プロフィール登録済みならnull（「15歳」など）
    "treatmentEndAge": "string or null"  // 「治療終了後5年」など
  },

  // ==================== STEP2: 困り事 ====================
  "concern": {
    "hasConcern": true | false,
    "detail": "string or null",       // 困り事の詳細（hasConcern=trueの時のみ）
    "supportPerson": true | false | null,
    "supportReceived": ["string"] | null,  // 複選：['emotional', 'advice', ...]
    "supportWished": ["string"] | null,    // 複選
    "supportWhyNot": "string or null",     // supportPerson=falseの時のみ
    "attemptedSolution": "string or null", // hasConcern=trueの時のみ
    "result": "success" | "failure" | null,
    "successReason": "string or null",     // result='success'の時のみ
    "continuationIntent": true | false | null,  // result='success'の時のみ
    "failureReason": "string or null",     // result='failure'の時のみ
    "improvementIdea": "string or null"    // result='failure'の時のみ
  },

  // ==================== STEP3: 不安・心配事 ====================
  "anxiety": {
    "hasAnxiety": true | false,
    "detail": "string or null",       // 不安の詳細（hasAnxiety=trueの時のみ）
    "supportPerson": true | false | null,
    "supportReceived": ["string"] | null,  // 複選
    "supportWished": ["string"] | null,
    "supportWhyNot": "string or null",
    "attemptedSolution": "string or null",
    "result": "success" | "failure" | null,
    "successReason": "string or null",
    "continuationIntent": true | false | null,
    "failureReason": "string or null",
    "improvementIdea": "string or null"
  },

  // ==================== STEP3-2: 小児がん理解（必須） ====================
  "cancerUnderstanding": {
    "explanation": "string",          // 主治医からの説明
    "infoSource": ["string"],         // 複選：['doctor', 'family', 'internet', ...]
    "thought": "string"               // 本人の考え
  },

  // ==================== STEP3-3: 晩期合併症理解（必須） ====================
  "lateEffectsUnderstanding": {
    "explanation": "string",          // 主治医からの説明
    "infoSource": ["string"],         // 複選
    "thought": "string"               // 本人の考え
  },

  // ==================== STEP4: 健康行動評価 ====================
  "healthManagement": {
    "managementMethod": "string",     // 普段の管理方法
    "selectedBehaviors": ["string"]   // 選択した行動の配列（最大5個）
                                      // 例：['exercise', 'food', 'stress', 'checkup', 'consultation']
  },

  // ==================== STEP4 続き: TTM段階（各行動ごと、選択した場合のみ） ====================
  "ttmStages": {
    "exercise": 1 | 2 | 3 | 4 | 5 | null,         // TTMスコア（1=前熟考, 5=維持期）
    "food": 1 | 2 | 3 | 4 | 5 | null,
    "sleep": 1 | 2 | 3 | 4 | 5 | null,
    "stress": 1 | 2 | 3 | 4 | 5 | null,
    "checkup": 1 | 2 | 3 | 4 | 5 | null,
    "consultation": 1 | 2 | 3 | 4 | 5 | null,
    "supplements": 1 | 2 | 3 | 4 | 5 | null,
    "rehab": 1 | 2 | 3 | 4 | 5 | null,
    "counseling": 1 | 2 | 3 | 4 | 5 | null,
    "logging": 1 | 2 | 3 | 4 | 5 | null
  },

  // ==================== STEP5: ターゲット行動選定 ====================
  "selectedBehavior": {
    "behaviorId": "string",           // 改善対象：'exercise', 'food', 等
    "behaviorLabel": "string",        // 日本語ラベル：「運動」「食事管理」等
    "selectedAt": "ISO8601"           // 選定日時
  },

  // ==================== STEP6: GROW コーチング（選択した1行動について） ====================
  "grow": {
    "targetBehavior": "string",       // 参照：selectedBehavior.behaviorId
    
    "goal": {
      "desired": "string",            // どのような状況になりたいか
      "reason": "string",             // 達成したい理由
      "timeline": "string"            // いつまでに（例：「2026-10-14」）
    },
    
    "reality": {
      "current": "string",            // 現在の状態
      "success": "string",            // うまくいっていること
      "gap": "string"                 // 課題・障害
    },
    
    "options": {
      "methods": "string",            // 考えられる方法
      "pastAttempts": "string",       // 今まで試したこと
      "feasibility": "string"         // 実現可能な方法
    },
    
    "will": {
      "firstStep": "string",          // 最初の一歩
      "when": "string or ISO8601",    // いつから始めるか
      "where": "string",              // どこで実行するか
      "monitoring": "string",         // 進捗をどう確認するか
      "support": "string"             // 必要なサポート
    }
  },

  // ==================== STEP6 続き: AIコメント・活用情報 ====================
  "aiInsight": {
    "summaryComment": "string",       // AI生成の要約コメント
    "nextStepSuggestion": "string",   // 次のステップ提案
    "similarPattern": "string or null" // 類似パターン（参考用）
  },

  // ==================== 参照・リンク情報 ====================
  "references": {
    "weeklyReviewsPath": "users/{uid}/weeklyReviews",  // 週次振り返り（参照）
    "aiProfilePath": "users/{uid}/aiProfile",          // AIプロフィール（参照）
    "growJournalPath": "users/{uid}/growJournal",      // GROW記録（参照）
    "calendarPath": "users/{uid}/calendar"             // カレンダー（参照）
  },

  // ==================== GROW活用情報（複数の場所で参照） ====================
  "growUsage": {
    "homeScreenDisplay": true,                 // ホーム画面で表示するか
    "aiCommentEnabled": true,                  // AIコメント機能を有効化
    "journalIntegration": true,                // 日記に組み込むか
    "calendarIntegration": true,               // カレンダーに組み込むか
    "weeklyReviewIntegration": true            // 週次振り返りに組み込むか
  }
}
```

### フィールド数カウント（明細）

```
メタデータ: 8フィールド
profile: 3フィールド
concern: 11フィールド
anxiety: 11フィールド
cancerUnderstanding: 3フィールド
lateEffectsUnderstanding: 3フィールド
healthManagement: 2フィールド
ttmStages: 10フィールド
selectedBehavior: 3フィールド
grow: 14フィールド（Goal:3 + Reality:3 + Options:3 + Will:5）
aiInsight: 3フィールド
references: 4フィールド
growUsage: 5フィールド

合計: 8+3+11+11+3+3+2+10+3+14+3+4+5 = 84フィールド
（注：ネストされたオブジェクトの "." 区切りカウント）
```

### Firestore セキュリティルール

```javascript
// firestore.rules

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ユーザー認証確認ヘルパー
    function isAuthenticated() {
      return request.auth.uid != null;
    }

    function isOwner(uid) {
      return request.auth.uid == uid;
    }

    // ==================== initialSurvey コレクション ====================
    match /users/{uid}/initialSurvey/{document=**} {
      // 読み取り：所有者のみ
      allow read: if isOwner(uid);

      // 書き込み：所有者のみ、かつ meta.version == "2.0" の確認
      allow write: if isOwner(uid) && request.resource.data.meta.version == "2.0";

      // 削除：管理者のみ（本体では削除しない）
      allow delete: if false;
    }

    // ==================== weeklyReviews コレクション（参照） ====================
    match /users/{uid}/weeklyReviews/{document=**} {
      allow read: if isOwner(uid);
      allow write: if isOwner(uid);
    }

    // ==================== aiProfile コレクション（参照） ====================
    match /users/{uid}/aiProfile/{document=**} {
      allow read: if isOwner(uid);
      allow write: if isOwner(uid);
    }

    // ==================== growJournal コレクション（新規） ====================
    match /users/{uid}/growJournal/{document=**} {
      allow read: if isOwner(uid);
      allow write: if isOwner(uid);
    }

    // ==================== calendar コレクション（参照） ====================
    match /users/{uid}/calendar/{document=**} {
      allow read: if isOwner(uid);
      allow write: if isOwner(uid);
    }
  }
}
```

---

## 7. 中断・再開の状態遷移

### 全体フロー図

```
【ユーザーアクション】
     ↓
【初回アクセス】
     ↓
  状態: NOT_STARTED
  ↓
【インタビュー開始】
  状態: IN_PROGRESS
  ↓
  ┌─ 回答を1つ入力 → localStorage 保存 + Firebase 非同期保存
  │
  ├─ ページを離脱 / ブラウザ閉じる
  │  状態: IN_PROGRESS（保持）
  │  ↓
  ├─【再ログイン / ページ再読み込み】
  │  localStorage から復元
  │  ┌─ 状態: NOT_STARTED → インタビュー初期画面へ
  │  ├─ 状態: IN_PROGRESS → 未完了画面を表示
  │  │                      「続きから始める」「最初からやり直す」ボタン
  │  └─ 状態: COMPLETED → ホーム画面へ
  │
  ├─【続きから始める】
  │  状態: IN_PROGRESS（復元）
  │  現在質問ID: localStorage から復元
  │  例：step4_food_status から再開
  │  ↓
  ├─【最初からやり直す】
  │  状態: NOT_STARTED（リセット）
  │  localStorage クリア
  │  現在質問ID: step1_name
  │  ↓
  └─【インタビュー完了】
     状態: COMPLETED
     ↓
     Firestore に最終保存
     localStorage をクリア
     ↓
     ホーム画面へ遷移
     GROW情報表示（ホーム・AIコメント・日記・カレンダー・週次振り返り）
```

### 状態管理の詳細

#### 状態種別と遷移

| 状態 | 説明 | 遷移先 | 条件 |
|------|------|--------|------|
| `NOT_STARTED` | インタビュー未開始 | `IN_PROGRESS` | ユーザーが回答入力開始 |
| `IN_PROGRESS` | インタビュー途中 | `COMPLETED` | ユーザーがSTEP6 完了 |
| `IN_PROGRESS` | インタビュー途中 | `IN_PROGRESS` | ページ離脱・再読み込み時に復元 |
| `COMPLETED` | インタビュー完了 | （状態変更なし） | GROW情報をホーム画面に表示 |

#### localStorage の構造

```javascript
【キー】"vitalia_interview_session"

【値】
{
  "interviewState": {
    // 現在の質問
    "currentQuestionId": "step4_diet_stage",
    "currentStep": 4,
    
    // ステータス
    "status": "in_progress" | "completed" | "not_started",
    
    // タイムスタンプ
    "startedAt": "2026-07-14T14:30:00Z",
    "lastSavedAt": "2026-07-14T14:32:00Z",
    
    // バージョン管理
    "guideVersion": "2.0",
    
    // 入力済み回答（すべてを保存）
    "answers": {
      "step1_name": "山田太郎",
      "step2_trouble_check": "yes",
      "step2_trouble_detail": "最近体の疲れが...",
      "step2_support_person": "yes",
      "step2_support_received": ["emotional", "advice"],
      "step2_support_wished": ["material"],
      // ... 以降の回答も保存
      "step4_exercise_status": "maintenance",
      "step4_food_status": "action",
      // ... 現在の質問まで
    },
    
    // 保存失敗情報
    "failedAnswers": [
      {
        "questionId": "step3_cancer_thought",
        "answer": "不安な気持ちが...",
        "failureTime": "2026-07-14T14:31:45Z",
        "retryCount": 2
      }
    ],
    
    // UI状態
    "expandedSections": ["STEP2", "STEP3"],  // 展開中のセクション
    "focusedField": "step4_diet_stage"       // フォーカス中のフィールド
  }
}
```

### 中断・再開の処理フロー

#### 【1】初回アクセス時

```javascript
function initializeInterview() {
  // localStorage をチェック
  const stored = localStorage.getItem('vitalia_interview_session');
  
  if (!stored) {
    // 初回 → NOT_STARTED
    state = {
      status: 'not_started',
      currentQuestionId: null,
      answers: {},
      startedAt: null
    };
    
    // プロフィール確認
    if (hasProfileData()) {
      currentQuestionId = 'step2_trouble_check';  // プロフィール登録済みならスキップ
    } else {
      currentQuestionId = 'step1_name';
    }
    
    showInterviewQuestion(currentQuestionId);
  } else {
    // 既存セッション → 復元
    state = JSON.parse(stored);
    handleExistingSession(state);
  }
}
```

#### 【2】回答入力時

```javascript
async function handleAnswerSubmit(questionId, answer) {
  // ローカル保存（即座）
  answers[questionId] = answer;
  state.answers = answers;
  state.lastSavedAt = now();
  state.currentQuestionId = getNextQuestionId(questionId, answer);
  
  localStorage.setItem('vitalia_interview_session', JSON.stringify(state));
  
  // Firebase 非同期保存（バックグラウンド）
  try {
    await saveAnswerToFirestore(questionId, answer);
    
    // 成功 → 次の質問へ
    showNextQuestion();
  } catch (error) {
    // 失敗 → failedAnswers に記録
    state.failedAnswers = state.failedAnswers || [];
    state.failedAnswers.push({
      questionId: questionId,
      answer: answer,
      failureTime: now(),
      retryCount: 0
    });
    
    localStorage.setItem('vitalia_interview_session', JSON.stringify(state));
    
    // ユーザーに「接続に失敗」を通知（画面上に表示）
    showRetryDialog({
      message: '接続に失敗しました。再試行してください。',
      questionId: questionId,
      answer: answer
    });
  }
}
```

> **重要**：Firebase 保存は「1回答単位」で行い、STEP 単位ではない。
> 理由：1行の回答でも失敗する可能性があり、ユーザーの入力を絶対に失わないため

#### 【3】ページ離脱時

```javascript
function onPageUnload() {
  // state.status = 'in_progress' のまま
  // localStorage に自動保存済み（毎回答後に保存）
  
  // ※ confirmDialog 表示（オプション）
  window.addEventListener('beforeunload', (e) => {
    if (state.status === 'in_progress' && state.failedAnswers?.length > 0) {
      e.preventDefault();
      e.returnValue = '未保存の回答があります。よろしいですか？';
    }
  });
}
```

#### 【4】再ログイン / ページ再読み込み時

```javascript
function handleExistingSession(state) {
  if (state.status === 'in_progress') {
    // 未完了画面を表示
    showUnfinishedDialog({
      lastQuestion: state.currentQuestionId,
      lastSavedAt: state.lastSavedAt,
      failedAnswerCount: state.failedAnswers?.length || 0,
      options: [
        {
          label: '続きから始める',
          action: () => {
            // 前回の currentQuestionId から再開
            showInterviewQuestion(state.currentQuestionId);
          }
        },
        {
          label: '最初からやり直す',
          action: () => {
            // リセット
            localStorage.removeItem('vitalia_interview_session');
            initializeInterview();
          }
        }
      ]
    });
  } else if (state.status === 'completed') {
    // 完了 → ホーム画面へ遷移
    goToHomeScreen();
  }
}
```

#### 【5】続きから始める時

```javascript
function resumeFromInterrupt() {
  // localStorage から復元
  const state = JSON.parse(localStorage.getItem('vitalia_interview_session'));
  
  // failedAnswers を確認
  if (state.failedAnswers && state.failedAnswers.length > 0) {
    // 保存失敗した回答を再試行
    const failed = state.failedAnswers[0];
    
    retryFailedAnswer({
      questionId: failed.questionId,
      answer: failed.answer
    });
  } else {
    // 保存失敗なし → 次の質問へ
    showNextQuestion(state.currentQuestionId);
  }
}
```

#### 【6】インタビュー完了時

```javascript
async function completeInterview() {
  // 1. Firestore へ最終保存
  const finalData = {
    ...state.answers,
    meta: {
      version: "2.0",
      status: "completed",
      completedAt: now(),
      submittedAt: now()
    }
  };
  
  await firestore.collection('users').doc(uid)
    .collection('initialSurvey')
    .doc('latest')
    .set(finalData, { merge: true });
  
  // 2. localStorage クリア
  localStorage.removeItem('vitalia_interview_session');
  
  // 3. ホーム画面へ遷移（GROW情報表示）
  goToHomeScreen({
    showGrowInfo: true,
    focusOn: state.answers.step5_target_behavior
  });
}
```

### 通信失敗時の再試行メカニズム

#### 失敗パターン1：Firestore 保存失敗

```javascript
【状況】step3_cancer_thought 入力後、Firebase へ保存しようとしたが失敗

【処理フロー】
1. 画面上に「接続に失敗しました」メッセージ表示
2. 「再試行」ボタンを表示
3. ユーザーが「再試行」をタップ
   → failedAnswers[0] を再送信
4. 成功 → failedAnswers から削除、次の質問へ
5. 失敗 → retryCount++, 再度「再試行」ボタン表示
   （最大3回まで再試行可能）

【コード例】
async function retryFailedAnswer(failedItem) {
  try {
    await saveAnswerToFirestore(failedItem.questionId, failedItem.answer);
    
    // 成功 → 配列から削除
    state.failedAnswers = state.failedAnswers.filter(
      item => item.questionId !== failedItem.questionId
    );
    
    localStorage.setItem('vitalia_interview_session', JSON.stringify(state));
    
    // 次の質問へ
    showNextQuestion();
  } catch (error) {
    // 失敗 → retryCount++
    failedItem.retryCount++;
    
    if (failedItem.retryCount < 3) {
      showRetryDialog({
        message: `再試行 ${failedItem.retryCount}/${3}...`,
        allowRetry: true
      });
    } else {
      // 3回失敗 → ユーザーにエラー報告
      showCriticalError({
        message: '接続の再試行に失敗しました。サポートにお問い合わせください。',
        email: 'support@vitalia.jp'
      });
    }
  }
}
```

#### 失敗パターン2：ページ閉じる前に再試行

```javascript
【状況】ユーザーが誤ってページを閉じてしまった → 再ログイン

【処理フロー】
1. localStorage から復元
2. failedAnswers を確認
3. 「前回の保存に失敗した回答があります。再試行しますか？」
4. ユーザーが「はい」 → retryFailedAnswer()
5. 成功 → 次の質問へ
6. 失敗 → 「オフラインモードで続行」オプション提示
```

### localStorage とFirestore の同期戦略

```
【リアルタイム同期】

ユーザー入力
  ↓
localStorage 保存（即座 / 100ms以内）
  ↓ ← ここで即座に「保存完了」をユーザーに示す
  ↓
Firebase 非同期保存（バックグラウンド / 1-3秒）
  ↓
  成功 → failedAnswers クリア
  失敗 → failedAnswers に追加 / ユーザーに「再試行」通知

【最終保存】

インタビュー完了
  ↓
合計データを Firestore へ送信（一括）
  ↓
成功 → localStorage クリア
失敗 → 「最終保存に失敗」エラー表示（重要）
```

---

## 8. questionnaire.js からの移行手順

### Step 1: バックアップ作成

```bash
# 移行前にバックアップを作成
cd c:\Users\fukuf\OneDrive\デスクトップ\WebPages\新小児がん

# questionnaire.js をアーカイブ
cp js/questionnaire.js archive/questionnaire.js.backup-2026-07-14

# git にコミット（トラッキング開始）
git add archive/
git commit -m "chore: backup questionnaire.js before migration"
```

### Step 2: 新しいコントローラー・レンダラー作成

#### 2a. interview-controller.js を新規作成

```javascript
// ファイル: js/interview-controller.js
// 役割: インタビューナビゲーション・状態管理

class InterviewController {
  constructor() {
    this._state = this.loadState();
    this._currentQuestion = null;
    this._answers = this._state.answers || {};
  }

  /**
   * 現在の質問を取得
   */
  getCurrentQuestion() {
    const questionId = this._state.currentQuestionId;
    return INTERVIEW_GUIDE_FLOW.getQuestionById(questionId);
  }

  /**
   * 回答を保存して次の質問へ
   */
  async submitAnswer(questionId, answer) {
    // ローカル保存
    this._answers[questionId] = answer;
    this._state.answers = this._answers;
    this._state.lastSavedAt = new Date().toISOString();
    this._saveState();

    // Firebase 非同期保存
    try {
      await this.saveToFirestore(questionId, answer);
    } catch (error) {
      this.addFailedAnswer(questionId, answer);
      throw error;
    }

    // 次の質問ID を計算
    const nextId = this.getNextQuestionId(questionId, answer);
    this._state.currentQuestionId = nextId;
    this._saveState();

    return nextId;
  }

  /**
   * 次の質問ID を計算（分岐ロジック）
   */
  getNextQuestionId(currentId, answer) {
    const question = INTERVIEW_GUIDE_FLOW.getQuestionById(currentId);
    
    if (question.branches) {
      return question.branches[answer] || question.nextQuestion;
    }
    
    if (question.dynamic) {
      // 動的生成（step4_health_behaviors_list など）
      return question.generateNext(answer)[0];
    }
    
    return question.nextQuestion;
  }

  /**
   * Firestore へ保存
   */
  async saveToFirestore(questionId, answer) {
    const uid = firebase.auth().currentUser.uid;
    
    await firebase.firestore()
      .collection('users').doc(uid)
      .collection('initialSurvey')
      .doc('latest')
      .set({
        meta: { version: '2.0', lastUpdatedAt: new Date().toISOString() },
        [this.getFirestorePath(questionId)]: answer
      }, { merge: true });
  }

  /**
   * Firestore パスを計算
   */
  getFirestorePath(questionId) {
    // step2_trouble_check → concern.hasConcern
    const map = {
      'step2_trouble_check': 'concern.hasConcern',
      'step2_trouble_detail': 'concern.detail',
      // ... 全質問ID マッピング
      'step6_goal_desired': 'grow.goal.desired',
      'step6_goal_reason': 'grow.goal.reason',
      // ...
    };
    return map[questionId] || questionId;
  }

  /**
   * 失敗した回答を記録
   */
  addFailedAnswer(questionId, answer) {
    if (!this._state.failedAnswers) {
      this._state.failedAnswers = [];
    }
    
    this._state.failedAnswers.push({
      questionId: questionId,
      answer: answer,
      failureTime: new Date().toISOString(),
      retryCount: 0
    });
    
    this._saveState();
  }

  /**
   * localStorage に状態を保存
   */
  _saveState() {
    localStorage.setItem('vitalia_interview_session', JSON.stringify(this._state));
  }

  /**
   * localStorage から状態を復元
   */
  loadState() {
    const stored = localStorage.getItem('vitalia_interview_session');
    return stored ? JSON.parse(stored) : this._initNewState();
  }

  /**
   * 新規インタビューの初期状態
   */
  _initNewState() {
    return {
      status: 'not_started',
      currentQuestionId: null,
      answers: {},
      failedAnswers: [],
      startedAt: new Date().toISOString(),
      lastSavedAt: null
    };
  }
}

// グローバル インスタンス
const interviewController = new InterviewController();
```

#### 2b. interview-renderer.js を新規作成

```javascript
// ファイル: js/interview-renderer.js
// 役割: インタビュー画面の描画

class InterviewRenderer {
  constructor(controller) {
    this._controller = controller;
    this._container = document.getElementById('interview-container');
  }

  /**
   * 現在の質問を表示
   */
  async render() {
    const question = this._controller.getCurrentQuestion();
    
    if (!question) {
      this.showCompletionScreen();
      return;
    }

    this._container.innerHTML = '';
    
    const questionEl = this._createQuestionElement(question);
    this._container.appendChild(questionEl);
    
    // スクロール
    this._container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /**
   * 質問要素を生成
   */
  _createQuestionElement(question) {
    const el = document.createElement('div');
    el.className = 'interview-question';
    el.dataset.questionId = question.id;
    
    // タイトル
    const titleEl = document.createElement('h2');
    titleEl.textContent = question.text;
    el.appendChild(titleEl);
    
    // 入力フォーム
    const formEl = this._createFormElement(question);
    el.appendChild(formEl);
    
    return el;
  }

  /**
   * フォーム要素を生成
   */
  _createFormElement(question) {
    const form = document.createElement('form');
    form.className = 'interview-form';
    
    switch (question.type) {
      case 'text_input':
        return this._createTextInput(form, question);
      case 'choice':
        return this._createChoiceInput(form, question);
      case 'checkbox':
        return this._createCheckboxInput(form, question);
      default:
        return form;
    }
  }

  /**
   * テキスト入力フォーム
   */
  _createTextInput(form, question) {
    const textarea = document.createElement('textarea');
    textarea.placeholder = '入力してください...';
    textarea.className = 'interview-textarea';
    
    const submitBtn = document.createElement('button');
    submitBtn.textContent = '次へ';
    submitBtn.type = 'button';
    
    submitBtn.addEventListener('click', async () => {
      if (!textarea.value.trim()) {
        alert('入力してください');
        return;
      }
      
      try {
        const nextId = await this._controller.submitAnswer(question.id, textarea.value);
        this._controller._state.currentQuestionId = nextId;
        this.render();
      } catch (error) {
        this.showRetryDialog(question.id, textarea.value);
      }
    });
    
    form.appendChild(textarea);
    form.appendChild(submitBtn);
    
    return form;
  }

  /**
   * 選択肢フォーム
   */
  _createChoiceInput(form, question) {
    const fieldset = document.createElement('fieldset');
    
    question.options.forEach(option => {
      const label = document.createElement('label');
      label.className = 'choice-option';
      
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = question.id;
      radio.value = option.value;
      
      const span = document.createElement('span');
      span.textContent = option.label;
      
      label.appendChild(radio);
      label.appendChild(span);
      fieldset.appendChild(label);
    });
    
    const submitBtn = document.createElement('button');
    submitBtn.textContent = '次へ';
    submitBtn.type = 'button';
    
    submitBtn.addEventListener('click', async () => {
      const selected = form.querySelector(`input[name="${question.id}"]:checked`);
      if (!selected) {
        alert('選択してください');
        return;
      }
      
      try {
        const nextId = await this._controller.submitAnswer(question.id, selected.value);
        this.render();
      } catch (error) {
        this.showRetryDialog(question.id, selected.value);
      }
    });
    
    form.appendChild(fieldset);
    form.appendChild(submitBtn);
    
    return form;
  }

  /**
   * チェックボックスフォーム（複選）
   */
  _createCheckboxInput(form, question) {
    const fieldset = document.createElement('fieldset');
    
    question.options.forEach(option => {
      const label = document.createElement('label');
      label.className = 'checkbox-option';
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.name = question.id;
      checkbox.value = option.value;
      
      const span = document.createElement('span');
      span.textContent = option.label;
      
      label.appendChild(checkbox);
      label.appendChild(span);
      fieldset.appendChild(label);
    });
    
    const submitBtn = document.createElement('button');
    submitBtn.textContent = '次へ';
    submitBtn.type = 'button';
    
    submitBtn.addEventListener('click', async () => {
      const selected = Array.from(form.querySelectorAll(`input[name="${question.id}"]:checked`))
        .map(el => el.value);
      
      if (selected.length === 0) {
        alert('少なくとも1つ選択してください');
        return;
      }
      
      try {
        const nextId = await this._controller.submitAnswer(question.id, selected);
        this.render();
      } catch (error) {
        this.showRetryDialog(question.id, selected);
      }
    });
    
    form.appendChild(fieldset);
    form.appendChild(submitBtn);
    
    return form;
  }

  /**
   * 再試行ダイアログ
   */
  showRetryDialog(questionId, answer) {
    const dialog = document.createElement('div');
    dialog.className = 'retry-dialog';
    dialog.innerHTML = `
      <div class="dialog-content">
        <h3>接続に失敗しました</h3>
        <p>インターネット接続を確認してから「再試行」してください。</p>
        <button id="retry-btn">再試行</button>
        <button id="cancel-btn">キャンセル</button>
      </div>
    `;
    
    document.body.appendChild(dialog);
    
    document.getElementById('retry-btn').addEventListener('click', async () => {
      try {
        const nextId = await this._controller.submitAnswer(questionId, answer);
        dialog.remove();
        this.render();
      } catch (error) {
        // 再度失敗
        alert('再試行に失敗しました。もう一度お試しください。');
      }
    });
    
    document.getElementById('cancel-btn').addEventListener('click', () => {
      dialog.remove();
    });
  }

  /**
   * 完了画面
   */
  showCompletionScreen() {
    this._container.innerHTML = `
      <div class="completion-screen">
        <h2>インタビュー完了！</h2>
        <p>ご協力ありがとうございました。</p>
        <button id="go-home-btn">ホーム画面へ</button>
      </div>
    `;
    
    document.getElementById('go-home-btn').addEventListener('click', () => {
      window.location.href = '/index.html#home';
    });
  }
}

// グローバル インスタンス
const interviewRenderer = new InterviewRenderer(interviewController);
```

### Step 3: game.html を修正

```html
<!-- game.html 修正部分 -->

<!-- ======== 削除対象 ======== -->
<!-- <script src="js/questionnaire.js"></script> これを削除 -->

<!-- ======== 追加対象（head末尾またはbody末尾） ======== -->
<script src="interviewGuideFlow.js"></script>
<script src="js/interview-controller.js"></script>
<script src="js/interview-renderer.js"></script>

<!-- ======== HTML 修正（interview-container 要素） ======== -->
<div id="interview-container" style="padding: 20px; max-width: 600px; margin: 0 auto;">
  <!-- interviewRenderer がここに質問を描画 -->
</div>

<!-- ======== JavaScript 修正（game.html 内のスクリプト） ======== -->
<script>
  // 旧: showInterviewQuestion() は削除
  // 新: interviewRenderer.render() を使用

  async function startInterview() {
    // プロフィール確認
    const hasProfile = await checkProfileExists();
    
    if (!hasProfile) {
      // プロフィール登録フロー
      showProfileRegistration();
    } else {
      // インタビュー開始
      interviewRenderer.render();
    }
  }

  // ページ読み込み時
  window.addEventListener('load', () => {
    interviewController._state.startedAt = new Date().toISOString();
    interviewController._saveState();
    startInterview();
  });

  // ページ離脱時
  window.addEventListener('beforeunload', (e) => {
    const state = interviewController._state;
    if (state.status === 'in_progress' && state.failedAnswers?.length > 0) {
      e.preventDefault();
      e.returnValue = '未保存の回答があります。';
    }
  });
</script>
```

### Step 4: questionnaire.js への参照をすべて削除

```bash
# 参照検索
grep -r "questionnaire" --include="*.js" --include="*.html" .

# 削除対象の例：
# - questionnaire.getQuestions()
# - questionnaire.id
# - import * as questionnaire from '...'
# - <script src="js/questionnaire.js"></script>
```

### Step 5: 参照ゼロを確認

```bash
# 最終確認
grep -r "questionnaire" --include="*.js" --include="*.html" . | wc -l
# 0 が表示されるはず
```

### Step 6: ローカルでテスト

#### テストケース1：初回インタビュー（全フロー）

```javascript
// ブラウザコンソール
const testFullFlow = async () => {
  // 1. 初期化
  localStorage.removeItem('vitalia_interview_session');
  
  // 2. インタビュー開始
  interviewRenderer.render();
  
  // 3. 各STEP を順番に完了
  // - STEP1: 名前・年齢
  // - STEP2: 困り事（あり → 成功）
  // - STEP3: 不安（なし → スキップ）
  // - STEP3-2: 小児がん理解
  // - STEP3-3: 晩期合併症理解
  // - STEP4: 健康行動（3行動選択）
  // - STEP5: ターゲット選定
  // - STEP6: GROW（14問）
  
  console.log('✓ 全フロー完了');
};
```

#### テストケース2：困り事なし → 不安へスキップ

```javascript
const testSkipFlow = async () => {
  // Q2-1 で「なし」選択
  // → Q3-1（不安）へスキップ
  
  const result = interviewController.getNextQuestionId('step2_trouble_check', 'no');
  console.assert(result === 'step3_anxiety_check', '✓ スキップ動作確認');
};
```

#### テストケース3：複選（サポート）の動作確認

```javascript
const testMultiSelect = async () => {
  const question = INTERVIEW_GUIDE_FLOW.getQuestionById('step2_support_received');
  
  console.assert(question.type === 'checkbox', '✓ 複選型');
  console.assert(question.options.length > 0, '✓ 選択肢あり');
  
  // 複数選択を試行
  const selected = ['emotional', 'advice'];
  const nextId = await interviewController.submitAnswer('step2_support_received', selected);
  
  console.log('✓ 複選入力完了:', selected);
};
```

#### テストケース4：TTM 質問の正しい表示

```javascript
const testTTMDisplay = async () => {
  // STEP4 で 3行動を選択
  await interviewController.submitAnswer('step4_health_behaviors_list', ['exercise', 'food', 'stress']);
  
  // TTM段階が 3問だけ表示されるか確認
  const ttmQuestions = [
    'step4_exercise_status',
    'step4_food_status',
    'step4_stress_status'
  ];
  
  ttmQuestions.forEach(qId => {
    const q = INTERVIEW_GUIDE_FLOW.getQuestionById(qId);
    console.assert(q !== undefined, `✓ ${qId} 表示確認`);
  });
  
  console.log('✓ TTM 3問の正しい表示確認');
};
```

#### テストケース5：GROW 14問の完全実行

```javascript
const testGROWCompleteness = async () => {
  // STEP6 に到達
  // 14問のすべてが表示されるか確認
  
  const growQuestions = [
    'step6_goal_desired', 'step6_goal_reason', 'step6_goal_timeline',
    'step6_reality_current', 'step6_reality_success', 'step6_reality_gap',
    'step6_options_methods', 'step6_options_past_attempts', 'step6_options_feasibility',
    'step6_will_first_step', 'step6_will_when', 'step6_will_where',
    'step6_will_monitoring', 'step6_will_support'
  ];
  
  growQuestions.forEach((qId, idx) => {
    const q = INTERVIEW_GUIDE_FLOW.getQuestionById(qId);
    console.assert(q !== undefined, `✓ GROW Q${idx + 1}: ${qId}`);
  });
  
  console.log(`✓ GROW ${growQuestions.length}問の完全性確認`);
};
```

#### テストケース6：中断・再開機能

```javascript
const testInterrupt = async () => {
  // 1. STEP4 の途中でページを閉じると想定
  const state = interviewController._state;
  state.currentQuestionId = 'step4_stress_status';
  localStorage.setItem('vitalia_interview_session', JSON.stringify(state));
  
  // 2. ページをリロード
  location.reload();
  
  // 3. 復元確認
  const restored = interviewController._state;
  console.assert(restored.currentQuestionId === 'step4_stress_status', '✓ 状態復元確認');
  
  // 4. 「続きから始める」
  interviewRenderer.render();
  console.log('✓ 中断・再開完了');
};
```

#### テストケース7：通信失敗・再試行

```javascript
const testRetry = async () => {
  // Firebase を一時的に無効化（オフラインシミュレーション）
  firebase.firestore().settings({ experimentalAutoDetectLongPolling: false });
  
  // 回答を試行
  try {
    await interviewController.submitAnswer('step6_goal_desired', 'テスト目標');
    console.error('✗ 失敗すべきが成功');
  } catch (error) {
    console.assert(interviewController._state.failedAnswers.length > 0, '✓ 失敗記録');
    console.log('✓ 再試行ダイアログ表示');
  }
  
  // 再度オンライン化
  firebase.firestore().settings({ experimentalAutoDetectLongPolling: true });
  
  // 再試行
  await interviewController.submitAnswer('step6_goal_desired', 'テスト目標');
  console.log('✓ 再試行成功');
};
```

#### テストケース8：ブラウザコンソールエラーゼロ

```javascript
const testNoErrors = async () => {
  // ブラウザコンソールをモニタリング
  // SyntaxError / TypeError / ReferenceError がないか確認
  
  // 完全なインタビューフローを実行
  // → コンソール出力が「エラーなし」であることを確認
  
  console.log('✓ ブラウザコンソール エラー = 0');
};
```

### Step 7: Firebase へデプロイ

```bash
# デプロイ前の確認
firebase deploy --dry-run

# デプロイ実行
firebase deploy --only hosting

# デプロイ後ログ確認
firebase hosting:channel:list
```

### Step 8: デプロイ後テスト（公開URL）

```javascript
// 公開 URL でテストケース 1-8 をすべて実行
// → 本番環境で動作確認
```

### Step 9: archive へ移動

```bash
# 移行完了後、questionnaire.js をアーカイブへ
mkdir -p archive/old-questionnaire
mv js/questionnaire.js archive/old-questionnaire/questionnaire.js-archived-2026-07-14

# git にコミット
git add archive/old-questionnaire/
git commit -m "chore: archive questionnaire.js after migration to interviewGuideFlow v2.0"
```

---

## 最終確認チェックリスト

### 【実装前の確認】

- [ ] interviewGuideFlow.js の構文エラー = 0
- [ ] interview-controller.js の構文エラー = 0
- [ ] interview-renderer.js の構文エラー = 0
- [ ] game.html の修正完了
- [ ] questionnaire.js への参照 = 0
- [ ] INTERVIEW_GUIDE_FLOW の全質問ID がカバーされているか確認
- [ ] 分岐条件 10個すべてが実装されているか確認
- [ ] TTM動的生成ロジックが正確か確認
- [ ] Firestore スキーマとマッピングが一致しているか確認
- [ ] localStorage 構造が正確か確認

### 【ローカルテスト完了】

- [ ] テストケース 1-8 すべて完了
- [ ] ブラウザコンソール エラー = 0
- [ ] 各STEP の質問が正しく表示される
- [ ] 分岐が正しく機能する
- [ ] TTM 質問数が選択数と一致
- [ ] Firebase 保存成功
- [ ] 中断・再開が正常に動作
- [ ] 再試行メカニズムが動作
- [ ] localStorage が正しく保存・復元される

### 【デプロイ後テスト】

- [ ] 公開 URL で初回アクセス確認
- [ ] テストユーザーでインタビュー完全実行
- [ ] Firebase データが正しく保存されている
- [ ] GROW情報がホーム画面に表示される
- [ ] AIコメント機能が動作
- [ ] 日記・カレンダー・週次振り返り連携確認

### 【修正とレビュー】

- [ ] コード品質チェック（ESLint / Prettier）
- [ ] パフォーマンス確認（Lighthouse）
- [ ] アクセシビリティ確認（WCAG 2.1 AA）
- [ ] 最終セキュリティレビュー（Firestore ルール）

---

## 修正内容の総括

### 前回からの改善点

| 項目 | 前回 | 修正版 |
|---|---|---|
| **TTM計算** | 50問（10×5誤解） | 5問（選択数による） |
| **質問数** | 66問固定 | 32-52問（分岐型） |
| **所要時間** | 40-50分 | 12-25分 |
| **小児がん理解** | 削除候補 | 必須（3問） |
| **晩期合併症理解** | 削除候補 | 必須（3問） |
| **中断・再開** | 後回し | 本体と同時設計 |
| **Firebase保存** | STEP単位 | 1回答単位 |
| **GROW活用** | 不明確 | 5箇所で活用（ホーム・AI・日記・カレンダー・週次） |
| **プロフィール** | 常に入力 | 登録済みならスキップ |
| **成功/失敗判定** | すべての行動 | 改善対象の1行動のみ |

### 実装の複雑度

| フェーズ | 複雑度 | 主要タスク |
|---------|-------|-----------|
| Step 1-3 | ⭐ 低 | ファイルバックアップ・新規ファイル作成 |
| Step 4-6 | ⭐⭐⭐ 中 | interview-controller/renderer 実装・分岐ロジック |
| Step 7-9 | ⭐⭐ 中 | テスト・デプロイ・アーカイブ |

---

## 次のステップ（実装準備）

このドキュメントが確認・承認されたら、以下を実行します：

1. **実装開始**: Step 2（新しいコントローラー・レンダラー作成）から開始
2. **並行テスト**: Step 6（ローカルテスト）で全テストケースを実行
3. **段階的デプロイ**: Step 7-8（テスト環境 → 本番環境）
4. **運用開始**: Step 9（archive へ移動・完了）

---

**作成者**: Claude Code (RBAI Inc.)
**バージョン**: 2.0 最終版
**ステータス**: 実装前設計確認中（承認待ち）
