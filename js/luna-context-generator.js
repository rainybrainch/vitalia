// ルナAIの文脈生成クラス
// Firebase の profileJson と weeklyCheckinJson を、Dify のルナAI が理解しやすい形式に変換

class LunaContextGenerator {
  constructor() {}

  /**
   * ルナコンテキストを生成
   * profileJson と latestWeeklyCheckinJson から、ルナAIが理解しやすい文脈JSONを作成
   *
   * @param {Object} profileJson - 初回プロフィールJSON（firebase から取得）
   * @param {Object} latestWeeklyCheckinJson - 最新の週次チェックインJSON（firebase から取得）
   * @returns {Object} lunaContextJson
   */
  generateLunaContext(profileJson, latestWeeklyCheckinJson) {
    if (!profileJson) {
      throw new Error('profileJson is required');
    }

    // profileJson から基本情報を抽出
    const nickname = this.extractNickname(profileJson);
    const currentCondition = this.extractCurrentCondition(profileJson);
    const mainConcerns = this.extractMainConcerns(profileJson);
    const supportStyle = this.extractSupportStyle(profileJson);
    const targetBehavior = this.extractTargetBehavior(profileJson);
    const goal = this.extractGoal(profileJson);
    const firstStep = this.extractFirstStep(profileJson);

    // 最新の週次ステータスを抽出
    let latestWeeklyStatus = null;
    if (latestWeeklyCheckinJson) {
      latestWeeklyStatus = this.extractLatestWeeklyStatus(latestWeeklyCheckinJson);
    }

    // コーチング用の注意点を生成
    const coachingNotes = this.extractCoachingNotes(profileJson, latestWeeklyCheckinJson);

    // ルナコンテキストを構築
    const lunaContextJson = {
      nickname: nickname,
      currentCondition: currentCondition,
      mainConcerns: mainConcerns,
      supportStyle: supportStyle,

      targetBehavior: targetBehavior,
      goal: goal,
      firstStep: firstStep,

      latestWeeklyStatus: latestWeeklyStatus,

      coachingNotes: coachingNotes,
      safetyNotes: this.generateSafetyNotes(),
      lastUpdated: new Date().toISOString()
    };

    return lunaContextJson;
  }

  /**
   * ニックネームを抽出（年齢と性別から推定）
   * @param {Object} profileJson
   * @returns {string}
   */
  extractNickname(profileJson) {
    const basic = profileJson.basic || {};
    const age = basic.age || '不明';
    const gender = basic.gender || '';

    // 呼び方を推定（例：「24歳の女性」→「24歳さん」）
    if (age && age !== '不明') {
      return `${age}歳`;
    }
    return 'ユーザー';
  }

  /**
   * 現在の状況をシンプルに抽出
   * @param {Object} profileJson
   * @returns {string}
   */
  extractCurrentCondition(profileJson) {
    const basic = profileJson.basic || {};
    const parts = [];

    // 就職・進学など
    if (basic.current_status) {
      parts.push(basic.current_status);
    }

    // 治療終了からの年数
    if (basic.treatment_years) {
      parts.push(`治療終了${basic.treatment_years}年`);
    }

    if (parts.length > 0) {
      return parts.join('。');
    }

    return '小児がん経験者';
  }

  /**
   * 主な困りごとを配列で抽出
   * @param {Object} profileJson
   * @returns {Array<string>}
   */
  extractMainConcerns(profileJson) {
    const concerns = [];

    const problem = profileJson.problem || {};
    if (problem.has_problem && problem.content) {
      concerns.push(problem.content);
    }

    const anxiety = profileJson.anxiety || {};
    if (anxiety.has_anxiety && anxiety.content) {
      concerns.push(anxiety.content);
    }

    return concerns.length > 0 ? concerns : ['悩みや不安がある'];
  }

  /**
   * ユーザーが求める支援スタイルを推定
   * @param {Object} profileJson
   * @returns {string}
   */
  extractSupportStyle(profileJson) {
    const problem = profileJson.problem || {};
    const grow = profileJson.grow || {};

    // 問題が具体的で、解決志向 → アドバイス型
    if (problem.content && problem.content.length > 20) {
      return 'アドバイス型';
    }

    // ゴールが明確 → 励まし型（達成を応援）
    if (grow.goal) {
      return '励まし型';
    }

    // デフォルト
    return '傾聴型';
  }

  /**
   * 変えたい行動を抽出
   * @param {Object} profileJson
   * @returns {string}
   */
  extractTargetBehavior(profileJson) {
    const health = profileJson.health || {};
    return health.change_target || '健康な生活習慣を整える';
  }

  /**
   * 達成したいことを抽出
   * @param {Object} profileJson
   * @returns {string}
   */
  extractGoal(profileJson) {
    const grow = profileJson.grow || {};
    return grow.goal || '目標を決めていません';
  }

  /**
   * 最初にやることを決めたことを抽出
   * @param {Object} profileJson
   * @returns {string}
   */
  extractFirstStep(profileJson) {
    const grow = profileJson.grow || {};
    return grow.will || '最初の一歩をまだ決めていません';
  }

  /**
   * 最新の週次ステータスを抽出
   * @param {Object} latestWeeklyCheckinJson
   * @returns {Object}
   */
  extractLatestWeeklyStatus(latestWeeklyCheckinJson) {
    const questions = latestWeeklyCheckinJson.questions || {};
    const weekId = latestWeeklyCheckinJson.weekId || '';
    const weekNumber = latestWeeklyCheckinJson.weekNumber || 1;

    return {
      week: weekNumber,
      date: weekId,
      condition: questions.health_status || '未回答',
      exercise: questions.exercise_frequency || '未回答',
      nutrition: questions.meal_awareness || '未回答',
      sleep: questions.sleep_quality || '未回答',
      anxietyOrProblem: questions.trouble_or_anxiety || '特にありません',
      previousStepResult: questions.goal_achievement || '未回答',
      nextFocus: questions.next_focus || '目標を立てていません'
    };
  }

  /**
   * コーチング用の注意点を生成
   * profileJson と weeklyCheckinJson から変化を検出し、ルナへの指示を生成
   *
   * @param {Object} profileJson - 初回プロフィール
   * @param {Object} latestWeeklyCheckinJson - 最新の週次データ
   * @returns {string}
   */
  extractCoachingNotes(profileJson, latestWeeklyCheckinJson) {
    const notes = [];

    if (!latestWeeklyCheckinJson) {
      return 'まだ週次データがないため、初回コーチングです。丁寧にヒアリングしてください。';
    }

    const questions = latestWeeklyCheckinJson.questions || {};

    // 体調の変化をチェック
    if (questions.health_status === '不調' || questions.health_status === 'かなり不調') {
      notes.push('体調が良くない可能性があります。無理を避けるように促してください。');
    }

    if (questions.health_status === '良好') {
      notes.push('体調が良好です。その調子を褒めて、モチベーションを保つよう励ましてください。');
    }

    // 運動実績をチェック
    if (questions.exercise_frequency === 'できなかった') {
      notes.push('運動ができていません。障壁を探り、小さな目標から始めることを提案してください。');
    }

    if (questions.exercise_frequency === '毎日' || questions.exercise_frequency === '週3-4回') {
      notes.push('運動が習慣化しています。この成功を認め、継続を励ましてください。');
    }

    // 睡眠をチェック
    if (questions.sleep_quality === 'かなり不足' || questions.sleep_quality === '不足気味') {
      notes.push('睡眠不足が見られます。睡眠改善の重要性を丁寧に説明し、実現可能な策を一緒に考えてください。');
    }

    // 困りごとや不安の記述がある場合
    if (questions.trouble_or_anxiety && questions.trouble_or_anxiety.trim()) {
      notes.push('今週困ったことや不安があったようです。その背景を丁寧に傾聴し、一緒に解決策を探ってください。');
    }

    // 前週の目標達成をチェック
    if (questions.goal_achievement === 'できた') {
      notes.push('前回決めた目標が達成できています。大いに褒めて、自信を高めてください。');
    }

    if (questions.goal_achievement === 'できなかった') {
      notes.push('前回決めた目標ができていません。失敗を責めず、その理由を理解し、より現実的な目標に調整してください。');
    }

    // 来週の目標が立てられている場合
    if (questions.next_focus && questions.next_focus.trim()) {
      notes.push('来週の目標が明確です。その目標が達成可能か確認し、必要に応じて調整してください。');
    }

    // 利用者からのメッセージがある場合
    if (questions.message_to_luna && questions.message_to_luna.trim()) {
      notes.push('ルナへのメッセージがあります。ユーザーの声に直接応答し、特別な関係感を作ってください。');
    }

    // デフォルト
    if (notes.length === 0) {
      return '週次データを確認した上で、パーソナルコーチとしてユーザーに寄り添ってください。';
    }

    return notes.join(' ');
  }

  /**
   * 医療判断を避けるための安全注記を生成（テンプレート）
   * @returns {string}
   */
  generateSafetyNotes() {
    return '注意：このコーチングは医療診断や治療判断ではなく、生活支援・行動支援を目的とします。症状が強い場合や長く続く場合は、医師や専門家への相談を必ずお勧めしてください。';
  }
}

// グローバルインスタンス
const lunaContextGenerator = new LunaContextGenerator();
