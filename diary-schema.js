/**
 * Vitalia 日記データスキーマ定義
 * Firebase Firestore 構造
 */

const DIARY_SCHEMA = {
  // Firestore パス: dailyJournals/{userId}/{YYYYMMDD}

  /**
   * 日記ドキュメント構造
   */
  dailyEntry: {
    // 日付（ISO 8601）
    date: "2026-07-14",

    // タイムゾーン（日本時間）
    timezone: "Asia/Tokyo",

    // 日記内容
    journal: {
      // 今日の出来事
      events: "",

      // 気分（選択肢: 楽しい, 普通, 疲れた, 落ち込んだ, 不安, その他）
      mood: "楽しい",

      // 体調（選択肢: 良好, 普通, 疲労, 不調, その他）
      condition: "普通",

      // 今日できたこと
      achievements: "",

      // 困ったこと
      difficulties: "",

      // 明日やりたいこと
      tomorrow: "",

      // 自由記述
      freeText: ""
    },

    // 画像生成関連
    image: {
      // ステータス: "pending" | "generating" | "completed" | "failed"
      status: "pending",

      // 生成画像のURL（Firebase Storage）
      imageUrl: null,

      // プロンプトの概要（記録用）
      promptSummary: "",

      // 生成完了時刻
      generatedAt: null,

      // 当日の生成回数（1回制限確認用）
      generationCount: 0,

      // 生成失敗時のエラーメッセージ
      errorMessage: null,

      // 最後の生成試行時刻
      lastAttemptAt: null
    },

    // ルナのコメント
    aiComment: {
      text: null,
      generatedAt: null
    },

    // メタデータ
    createdAt: null,
    updatedAt: null,

    // 同期フラグ（オフライン対応用）
    isSynced: true
  },

  /**
   * Firestore 権限設定用の user ドキュメント拡張
   */
  userExtension: {
    // 日記関連統計
    journalStats: {
      totalEntries: 0,
      currentStreak: 0,  // 連続記録日数
      longestStreak: 0,
      lastEntryDate: null
    }
  },

  /**
   * 画像生成プロンプトテンプレート
   */
  imagePrompt: {
    system: `あなたは Vitalia の画像生成アーティストです。ユーザーの日記内容から、その日を象徴する幻想的で心温まる画像を生成します。

【画像の特徴】
- 夜の森、星空、月
- 冒険と成長の物語
- 記憶の一場面
- 幻想的で高級感のある表現
- 温かみのある色使い
- 希望と静寂が同居した雰囲気

【避けるべき表現】
- 写真のようなリアルさ
- 医療的なイメージ
- 暗くて重たい雰囲気
- 派手すぎる色
- ユーザーの顔や個人情報

【出力】
画像の詳細なテキストプロンプト（英語）を生成してください。
プロンプトは 150～200 語程度で、Stable Diffusion や DALL-E で実現可能な表現にしてください。`,

    user: (journalData) => {
      return `今日のユーザーの日記情報を基に、その日を象徴する画像を生成するプロンプトを作成してください。

【今日の記録】
- 気分：${journalData.mood}
- 体調：${journalData.condition}
- 出来事：${journalData.events}
- 成功したこと：${journalData.achievements}
- 困ったこと：${journalData.difficulties}
- 明日への想い：${journalData.tomorrow}

【ユーザーの目標】
改善したい行動：${journalData.targetBehavior || '（情報なし）'}
目標：${journalData.goal || '（情報なし）'}

この情報を基に、ユーザーの心情と成長を表現した幻想的な画像プロンプトを生成してください。`;
  },

  /**
   * AIコメント生成用プロンプト
   */
  aiCommentPrompt: {
    system: `あなたはVitaliaのAIパートナー「ルナ」です。小児がんサバイバーのユーザーの日記に対して、短く温かみのあるコメントを生成します。

【コメントの方針】
- 2～4文程度
- 日記の内容を受け止める
- 今日できたことを具体的に認める
- 無理に前向きにしすぎない
- 医療的診断をしない
- 明日への小さな一歩を示す
- 同じ定型文を繰り返さない
- 親しみやすく、でも持ち上げすぎない

【避けるべき表現】
- 「頑張りましたね」の機械的繰り返し
- 医学的なアドバイス
- 無責任な励まし
- 自分の経験の押し付け
- 長い説教`,

    user: (journalData) => {
      return `以下のユーザーの日記に対して、温かく、ユーザーを理解したコメントを2～4文で生成してください。

【今日の日記】
気分：${journalData.mood}
体調：${journalData.condition}
出来事：${journalData.events || '（記入なし）'}
できたこと：${journalData.achievements || '（記入なし）'}
困ったこと：${journalData.difficulties || '（記入なし）'}
明日へ：${journalData.tomorrow || '（記入なし）'}

ユーザーの気持ちに寄り添った短いコメントを生成してください。`;
  },

  /**
   * カレンダー表示用データ
   */
  calendarEntry: {
    date: "2026-07-14",
    hasJournal: true,
    hasImage: true,
    imageThumb: null,  // サムネイル URL
    mood: "楽しい",
    isToday: false,
    isStreakDay: false  // 連続記録の一部
  }
};

// Node.js / Webpack 対応
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DIARY_SCHEMA;
}
