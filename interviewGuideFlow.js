/**
 * Vitalia インタビューガイドフロー定義 v2.0
 * STEP1-STEP8 + TTM + GROW統合 + 正式ガイド完全対応
 * 初回チュートリアル用
 *
 * 追加内容：
 * - STEP3 拡張：不安の完全フロー（困り事と対称）
 * - STEP3-2：小児がん理解（3問）
 * - STEP3-3：晩期合併症理解（3問）
 * - STEP4 拡張：健康行動を10項目に拡張 + TTM 5段階
 * - STEP4-2：各行動の成功/失敗判定
 * - STEP5 修正：動的ターゲット選定
 * - STEP6 拡張：GROWの詳細化
 */

const INTERVIEW_GUIDE_FLOW = {
  // ========== STEP1: ラポール構築 ==========
  STEP1: {
    title: 'ラポール構築',
    questions: [
      {
        id: 'step1_name',
        step: 'STEP1',
        text: 'では、あなたのお名前を教えてもらってもいいですか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step1_age',
        validation: 'required'
      },
      {
        id: 'step1_age',
        step: 'STEP1',
        text: '簡単なことでいいので、教えてもらえますか？\n・いま何才ですか？\n・がん治療が終わってからどのくらいですか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step2_trouble_check',
        validation: 'optional'
      }
    ]
  },

  // ========== STEP2: 困り事ヒアリング ==========
  STEP2: {
    title: '困り事・課題ヒアリング',
    questions: [
      {
        id: 'step2_trouble_check',
        step: 'STEP2',
        text: '最近、何か困っていることや、心配なことはありますか？',
        type: 'choice',
        options: [
          { label: 'あり', value: 'yes' },
          { label: 'なし', value: 'no' }
        ],
        branches: {
          'yes': 'step2_trouble_detail',
          'no': 'step3_anxiety_check'
        }
      },
      {
        id: 'step2_trouble_detail',
        step: 'STEP2',
        text: 'その困り事について、詳しく教えてもらえますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step2_support_person',
        saveAs: 'troubleText'
      },
      {
        id: 'step2_support_person',
        step: 'STEP2',
        text: '相談相手や手助けしてくれる人はいますか？',
        type: 'choice',
        options: [
          { label: 'はい', value: 'yes' },
          { label: 'いいえ', value: 'no' }
        ],
        branches: {
          'yes': 'step2_support_type',
          'no': 'step2_support_why_not'
        },
        saveAs: 'hasSupportPerson'
      },
      {
        id: 'step2_support_why_not',
        step: 'STEP2',
        text: 'そうなんですね。その理由は何ですか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step2_support_wish',
        saveAs: 'whyNoSupport'
      },
      {
        id: 'step2_support_type',
        step: 'STEP2',
        text: 'どんなサポートを受けていますか？（複数選択可）',
        type: 'checkbox',
        options: [
          { label: '励まし・共感', value: 'emotional' },
          { label: '具体的なアドバイス', value: 'advice' },
          { label: '一緒に取り組む', value: 'together' },
          { label: '物質的な支援', value: 'material' },
          { label: '行動のフィードバック', value: 'feedback' }
        ],
        nextQuestion: 'step2_attempt',
        saveAs: 'supportReceived'
      },
      {
        id: 'step2_support_wish',
        step: 'STEP2',
        text: 'どんなサポートがあればよかったと思いますか？（複数選択可）',
        type: 'checkbox',
        options: [
          { label: '励まし・共感', value: 'emotional' },
          { label: '具体的なアドバイス', value: 'advice' },
          { label: '一緒に取り組む', value: 'together' },
          { label: '物質的な支援', value: 'material' },
          { label: '行動のフィードバック', value: 'feedback' }
        ],
        nextQuestion: 'step2_attempt',
        saveAs: 'supportWished'
      },
      {
        id: 'step2_attempt',
        step: 'STEP2',
        text: 'その困り事に対して、どのように対応しましたか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step2_result',
        saveAs: 'attemptedSolution'
      },
      {
        id: 'step2_result',
        step: 'STEP2',
        text: 'その対応は成功したと思いますか？失敗したと思いますか？',
        type: 'choice',
        options: [
          { label: '成功した', value: 'success' },
          { label: '失敗した', value: 'failure' }
        ],
        branches: {
          'success': 'step2_success_reason',
          'failure': 'step2_failure_reason'
        },
        saveAs: 'solutionResult'
      },
      {
        id: 'step2_success_reason',
        step: 'STEP2',
        text: 'どうして成功したと思いますか？理由を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step2_continuation_intent',
        saveAs: 'successReason'
      },
      {
        id: 'step2_continuation_intent',
        step: 'STEP2',
        text: 'その対応を今後も続けようと思いますか？',
        type: 'choice',
        options: [
          { label: 'はい', value: 'yes' },
          { label: 'いいえ', value: 'no' }
        ],
        nextQuestion: 'step3_anxiety_check',
        saveAs: 'continuationIntent'
      },
      {
        id: 'step2_failure_reason',
        step: 'STEP2',
        text: 'どうして失敗したと思いますか？理由を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step2_improvement',
        saveAs: 'failureReason'
      },
      {
        id: 'step2_improvement',
        step: 'STEP2',
        text: 'では、どうすれば上手くいくと思いますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_anxiety_check',
        saveAs: 'improvementIdea'
      }
    ]
  },

  // ========== STEP3: 不安・心配事確認（拡張版） ==========
  STEP3: {
    title: '不安・心配事確認',
    questions: [
      {
        id: 'step3_anxiety_check',
        step: 'STEP3',
        text: '何か不安や心配に思っていることはありますか？',
        type: 'choice',
        options: [
          { label: 'あり', value: 'yes' },
          { label: 'なし', value: 'no' }
        ],
        branches: {
          'yes': 'step3_anxiety_detail',
          'no': 'step3_cancer_understanding'
        },
        saveAs: 'hasAnxiety'
      },
      {
        id: 'step3_anxiety_detail',
        step: 'STEP3',
        text: '不安や心配に思っていることは何ですか？具体的に教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_anxiety_support_person',
        saveAs: 'anxietyText'
      },
      {
        id: 'step3_anxiety_support_person',
        step: 'STEP3',
        text: 'その不安について、相談できる人や手助けしてくれる人はいますか？',
        type: 'choice',
        options: [
          { label: 'はい', value: 'yes' },
          { label: 'いいえ', value: 'no' }
        ],
        branches: {
          'yes': 'step3_anxiety_support_received',
          'no': 'step3_anxiety_support_wished'
        },
        saveAs: 'anxietySupportPerson'
      },
      {
        id: 'step3_anxiety_support_received',
        step: 'STEP3',
        text: 'どんなサポートを受けていますか？（複数選択可）',
        type: 'checkbox',
        options: [
          { label: '励まし・共感', value: 'emotional' },
          { label: '具体的なアドバイス', value: 'advice' },
          { label: '一緒に取り組む', value: 'together' },
          { label: '物質的な支援', value: 'material' },
          { label: '行動のフィードバック', value: 'feedback' }
        ],
        nextQuestion: 'step3_anxiety_support_wished',
        saveAs: 'anxietySupportReceived'
      },
      {
        id: 'step3_anxiety_support_wished',
        step: 'STEP3',
        text: 'どんなサポートがあればよかったと思いますか？（複数選択可）',
        type: 'checkbox',
        options: [
          { label: '励まし・共感', value: 'emotional' },
          { label: '具体的なアドバイス', value: 'advice' },
          { label: '一緒に取り組む', value: 'together' },
          { label: '物質的な支援', value: 'material' },
          { label: '行動のフィードバック', value: 'feedback' }
        ],
        nextQuestion: 'step3_anxiety_attempt',
        saveAs: 'anxietySupportWished'
      },
      {
        id: 'step3_anxiety_attempt',
        step: 'STEP3',
        text: 'その不安に対して、どのように対応しましたか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_anxiety_result',
        saveAs: 'anxietyAttempt'
      },
      {
        id: 'step3_anxiety_result',
        step: 'STEP3',
        text: 'その対応は成功したと思いますか？失敗したと思いますか？',
        type: 'choice',
        options: [
          { label: '成功した', value: 'success' },
          { label: '失敗した', value: 'failure' }
        ],
        branches: {
          'success': 'step3_anxiety_success_reason',
          'failure': 'step3_anxiety_failure_reason'
        },
        saveAs: 'anxietyResult'
      },
      {
        id: 'step3_anxiety_success_reason',
        step: 'STEP3',
        text: 'どうして成功したと思いますか？理由を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_anxiety_continuation_intent',
        saveAs: 'anxietySuccessReason'
      },
      {
        id: 'step3_anxiety_continuation_intent',
        step: 'STEP3',
        text: 'その対応を今後も続けようと思いますか？',
        type: 'choice',
        options: [
          { label: 'はい', value: 'yes' },
          { label: 'いいえ', value: 'no' }
        ],
        nextQuestion: 'step3_cancer_understanding',
        saveAs: 'anxietyContinuationIntent'
      },
      {
        id: 'step3_anxiety_failure_reason',
        step: 'STEP3',
        text: 'どうして失敗したと思いますか？理由を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_anxiety_improvement',
        saveAs: 'anxietyFailureReason'
      },
      {
        id: 'step3_anxiety_improvement',
        step: 'STEP3',
        text: 'では、どうすれば上手くいくと思いますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_cancer_understanding',
        saveAs: 'anxietyImprovementIdea'
      }
    ]
  },

  // ========== STEP3-2: 小児がん理解（新規） ==========
  'STEP3-2': {
    title: '小児がんの理解',
    questions: [
      {
        id: 'step3_cancer_understanding',
        step: 'STEP3-2',
        text: 'あなたが患った小児がんについて、主治医や医療者から説明を受けましたか？どのような説明を受けましたか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_cancer_info_source',
        saveAs: 'cancerExplanation'
      },
      {
        id: 'step3_cancer_info_source',
        step: 'STEP3-2',
        text: '小児がんについての情報は、どこから得ていますか？（複数選択可）',
        type: 'checkbox',
        options: [
          { label: '主治医・医療者', value: 'doctor' },
          { label: '家族・友人', value: 'family' },
          { label: 'インターネット・SNS', value: 'internet' },
          { label: '本・ガイドブック', value: 'books' },
          { label: 'NPO・患者会', value: 'npo' },
          { label: 'その他', value: 'other' }
        ],
        nextQuestion: 'step3_cancer_thought',
        saveAs: 'cancerInfoSource'
      },
      {
        id: 'step3_cancer_thought',
        step: 'STEP3-2',
        text: 'あなたが患った小児がんについて、今はどのように思っていますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_late_effect_understanding',
        saveAs: 'cancerThought'
      }
    ]
  },

  // ========== STEP3-3: 晩期合併症理解（新規） ==========
  'STEP3-3': {
    title: '晩期合併症の理解',
    questions: [
      {
        id: 'step3_late_effect_understanding',
        step: 'STEP3-3',
        text: '「晩期合併症」という言葉をご存じですか？主治医から説明を受けたことはありますか？どのような説明を受けましたか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step3_late_effect_info_source',
        saveAs: 'lateEffectExplanation'
      },
      {
        id: 'step3_late_effect_info_source',
        step: 'STEP3-3',
        text: '晩期合併症についての情報は、どこから得ていますか？（複数選択可）',
        type: 'checkbox',
        options: [
          { label: '主治医・医療者', value: 'doctor' },
          { label: '家族・友人', value: 'family' },
          { label: 'インターネット・SNS', value: 'internet' },
          { label: '本・ガイドブック', value: 'books' },
          { label: 'NPO・患者会', value: 'npo' },
          { label: 'その他', value: 'other' }
        ],
        nextQuestion: 'step3_late_effect_thought',
        saveAs: 'lateEffectInfoSource'
      },
      {
        id: 'step3_late_effect_thought',
        step: 'STEP3-3',
        text: '晩期合併症について、今はどのように思っていますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step4_health_behaviors_list',
        saveAs: 'lateEffectThought'
      }
    ]
  },

  // ========== STEP4: 健康行動評価（拡張版）==========
  STEP4: {
    title: '健康行動評価',
    questions: [
      {
        id: 'step4_health_behaviors_list',
        step: 'STEP4',
        text: '普段、どのように体調や健康を管理していますか？以下の中で実践している行動を選んでください。（主要なものは最大5つまで）',
        type: 'checkbox',
        options: [
          { label: '運動・スポーツ', value: 'exercise' },
          { label: '食事管理', value: 'food' },
          { label: '睡眠管理', value: 'sleep' },
          { label: 'ストレス管理', value: 'stress' },
          { label: '定期的な健康診断・検査', value: 'checkup' },
          { label: '医師や看護師への相談', value: 'consultation' },
          { label: 'サプリメント・栄養補助食品', value: 'supplements' },
          { label: 'リハビリテーション', value: 'rehab' },
          { label: '心理的サポート・カウンセリング', value: 'counseling' },
          { label: '生活習慣の記録', value: 'logging' }
        ],
        nextQuestion: 'step4_exercise_status',
        saveAs: 'healthBehaviorsList',
        validation: 'required'
      },
      // ========== TTM段階判定（行動ごと） ==========
      {
        id: 'step4_exercise_status',
        step: 'STEP4',
        text: '運動・スポーツについて。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。週1回以上、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。週1回以上、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'exercise',
        nextQuestion: 'step4_food_status',
        conditionalShow: 'step4_health_behaviors_list:exercise'
      },
      {
        id: 'step4_food_status',
        step: 'STEP4',
        text: '食事管理について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。毎日、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。毎日、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'food',
        nextQuestion: 'step4_sleep_status',
        conditionalShow: 'step4_health_behaviors_list:food'
      },
      {
        id: 'step4_sleep_status',
        step: 'STEP4',
        text: '睡眠管理について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。毎日、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。毎日、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'sleep',
        nextQuestion: 'step4_stress_status',
        conditionalShow: 'step4_health_behaviors_list:sleep'
      },
      {
        id: 'step4_stress_status',
        step: 'STEP4',
        text: 'ストレス管理について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。日常的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。日常的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'stress',
        nextQuestion: 'step4_checkup_status',
        conditionalShow: 'step4_health_behaviors_list:stress'
      },
      {
        id: 'step4_checkup_status',
        step: 'STEP4',
        text: '定期的な健康診断・検査について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。定期的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。定期的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'checkup',
        nextQuestion: 'step4_consultation_status',
        conditionalShow: 'step4_health_behaviors_list:checkup'
      },
      {
        id: 'step4_consultation_status',
        step: 'STEP4',
        text: '医師や看護師への相談について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。定期的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。定期的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'consultation',
        nextQuestion: 'step4_supplements_status',
        conditionalShow: 'step4_health_behaviors_list:consultation'
      },
      {
        id: 'step4_supplements_status',
        step: 'STEP4',
        text: 'サプリメント・栄養補助食品について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。日常的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。日常的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'supplements',
        nextQuestion: 'step4_rehab_status',
        conditionalShow: 'step4_health_behaviors_list:supplements'
      },
      {
        id: 'step4_rehab_status',
        step: 'STEP4',
        text: 'リハビリテーションについて。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。定期的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。定期的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'rehab',
        nextQuestion: 'step4_counseling_status',
        conditionalShow: 'step4_health_behaviors_list:rehab'
      },
      {
        id: 'step4_counseling_status',
        step: 'STEP4',
        text: '心理的サポート・カウンセリングについて。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。定期的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。定期的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'counseling',
        nextQuestion: 'step4_logging_status',
        conditionalShow: 'step4_health_behaviors_list:counseling'
      },
      {
        id: 'step4_logging_status',
        step: 'STEP4',
        text: '生活習慣の記録について。あなたは今、実践していますか？',
        type: 'choice',
        options: [
          { label: 'はい。日常的に、6ヶ月以上続けている（維持期）', value: 'maintenance' },
          { label: 'はい。日常的に、6ヶ月未満（実行期）', value: 'action' },
          { label: 'いいえ。でも1ヶ月以内に始めようと思っている（準備期）', value: 'preparation' },
          { label: 'いいえ。でも半年以内に始めようと思っている（熟考期）', value: 'contemplation' },
          { label: 'いいえ。近い将来、始めようとは思っていない（前熟考期）', value: 'pre_contemplation' }
        ],
        ttmField: 'logging',
        nextQuestion: 'step4_behavior_result',
        conditionalShow: 'step4_health_behaviors_list:logging'
      }
    ]
  },

  // ========== STEP4-2: 健康行動の成功/失敗判定（新規） ==========
  'STEP4-2': {
    title: '健康行動の実行状況評価',
    questions: [
      {
        id: 'step4_behavior_result',
        step: 'STEP4-2',
        text: '選択した健康行動の中で、最も取り組みたいものについて質問します。その行動は、成功していると思いますか？失敗していると思いますか？',
        type: 'choice',
        options: [
          { label: '成功している', value: 'success' },
          { label: '失敗している', value: 'failure' }
        ],
        branches: {
          'success': 'step4_behavior_success_reason',
          'failure': 'step4_behavior_failure_reason'
        },
        saveAs: 'behaviorResult'
      },
      {
        id: 'step4_behavior_success_reason',
        step: 'STEP4-2',
        text: 'どうして成功していると思いますか？理由を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step4_behavior_continuation_intent',
        saveAs: 'behaviorSuccessReason'
      },
      {
        id: 'step4_behavior_continuation_intent',
        step: 'STEP4-2',
        text: 'その行動を今後も続けようと思いますか？',
        type: 'choice',
        options: [
          { label: 'はい', value: 'yes' },
          { label: 'いいえ', value: 'no' }
        ],
        nextQuestion: 'step5_target_behavior',
        saveAs: 'behaviorContinuationIntent'
      },
      {
        id: 'step4_behavior_failure_reason',
        step: 'STEP4-2',
        text: 'どうして失敗していると思いますか？理由を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step4_behavior_improvement',
        saveAs: 'behaviorFailureReason'
      },
      {
        id: 'step4_behavior_improvement',
        step: 'STEP4-2',
        text: 'では、どうすれば上手くいくと思いますか？改善案を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step5_target_behavior',
        saveAs: 'behaviorImprovementIdea'
      }
    ]
  },

  // ========== STEP5: ターゲット選定（動的版） ==========
  STEP5: {
    title: '行動変容ターゲット選定',
    questions: [
      {
        id: 'step5_target_behavior',
        step: 'STEP5',
        text: 'STEP4で選択した健康行動の中から、最も変えたい・改善したい1つを選んでください。',
        type: 'choice',
        options: [],  // 動的に step4_health_behaviors_list から生成
        nextQuestion: 'step6_grow_goal',
        saveAs: 'targetBehavior',
        isDynamic: true,
        dynamicSource: 'step4_health_behaviors_list'
      }
    ]
  },

  // ========== STEP6: GROWコーチング（拡張版） ==========
  STEP6: {
    title: 'GROWコーチング',
    questions: [
      {
        id: 'step6_grow_goal',
        step: 'STEP6',
        growPhase: 'G',
        text: 'では、その行動について達成したいゴール・目標は何ですか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_goal_reason',
        saveAs: 'goal'
      },
      {
        id: 'step6_grow_goal_reason',
        step: 'STEP6',
        growPhase: 'G',
        text: 'なぜそのゴールを達成したいのですか？理由や背景を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_reality',
        saveAs: 'goalReason'
      },
      {
        id: 'step6_grow_reality',
        step: 'STEP6',
        growPhase: 'R',
        text: '今の状態をちょっと整理しましょう。目標と現状では、どんなギャップ（課題感）がありますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_reality_impact',
        saveAs: 'reality'
      },
      {
        id: 'step6_grow_reality_impact',
        step: 'STEP6',
        growPhase: 'R',
        text: 'そのギャップが生じている理由は何だと思いますか？（原因・背景）',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_options',
        saveAs: 'realityImpact'
      },
      {
        id: 'step6_grow_options',
        step: 'STEP6',
        growPhase: 'O',
        text: 'その目標を達成するために、どんな方法が考えられますか？あなたが「こうしたらいいと思う」というアイデアを3つ以上教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_options_feasibility',
        saveAs: 'options'
      },
      {
        id: 'step6_grow_options_feasibility',
        step: 'STEP6',
        growPhase: 'O',
        text: 'その方法の中で、最も実現可能だと思うのはどれですか？理由は？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_will',
        saveAs: 'optionsFeasibility'
      },
      {
        id: 'step6_grow_will',
        step: 'STEP6',
        growPhase: 'W',
        text: '実行計画を立てましょう。【最初の一歩】何をしますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_will_when',
        saveAs: 'willFirstStep'
      },
      {
        id: 'step6_grow_will_when',
        step: 'STEP6',
        growPhase: 'W',
        text: '【いつから】いつから始めますか？具体的な日時を教えてください。',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_will_where',
        saveAs: 'willWhen'
      },
      {
        id: 'step6_grow_will_where',
        step: 'STEP6',
        growPhase: 'W',
        text: '【どこで】どこでやりますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_will_monitoring',
        saveAs: 'willWhere'
      },
      {
        id: 'step6_grow_will_monitoring',
        step: 'STEP6',
        growPhase: 'W',
        text: '【進捗確認】どのように進捗を確認しますか？',
        type: 'text_input',
        options: [],
        nextQuestion: 'step6_grow_will_support',
        saveAs: 'willMonitoring'
      },
      {
        id: 'step6_grow_will_support',
        step: 'STEP6',
        growPhase: 'W',
        text: '【サポート】この計画を実行するとき、誰かのサポートがあれば助かりますか？どんなサポートが必要ですか？',
        type: 'text_input',
        options: [],
        nextQuestion: null,
        saveAs: 'willSupport',
        isLastQuestion: true
      }
    ]
  }
};

// ========== ナビゲーション関数 ==========

/**
 * 質問IDから質問オブジェクトを取得
 */
function getQuestion(questionId) {
  for (const [step, stepData] of Object.entries(INTERVIEW_GUIDE_FLOW)) {
    const found = stepData.questions.find(q => q.id === questionId);
    if (found) return found;
  }
  return null;
}

/**
 * STEPから最初の質問を取得
 */
function getFirstQuestionOfStep(step) {
  const stepData = INTERVIEW_GUIDE_FLOW[step];
  return stepData ? stepData.questions[0] : null;
}

/**
 * 次の質問IDを取得（分岐対応）
 */
function getNextQuestionId(currentQuestion, answerValue) {
  if (currentQuestion.branches) {
    return currentQuestion.branches[answerValue] || currentQuestion.nextQuestion;
  }
  return currentQuestion.nextQuestion;
}

/**
 * 質問からSTEPを抽出
 */
function getStepFromQuestion(question) {
  return question.step || 'UNKNOWN';
}

/**
 * TTM段階から次のSTEPへ
 */
function getNextStepAfter(step) {
  const stepOrder = ['STEP1', 'STEP2', 'STEP3', 'STEP3-2', 'STEP3-3', 'STEP4', 'STEP4-2', 'STEP5', 'STEP6'];
  const index = stepOrder.indexOf(step);
  return index < stepOrder.length - 1 ? stepOrder[index + 1] : null;
}

/**
 * 動的ターゲット選定：step4_health_behaviors_list から選択肢を生成
 */
function generateDynamicTargetOptions(selectedBehaviors) {
  if (!selectedBehaviors || selectedBehaviors.length === 0) {
    return [
      { label: '運動', value: 'exercise' },
      { label: '食事管理', value: 'food' },
      { label: '睡眠管理', value: 'sleep' }
    ];
  }

  const behaviorLabels = {
    'exercise': '運動・スポーツ',
    'food': '食事管理',
    'sleep': '睡眠管理',
    'stress': 'ストレス管理',
    'checkup': '定期的な健康診断・検査',
    'consultation': '医師や看護師への相談',
    'supplements': 'サプリメント・栄養補助食品',
    'rehab': 'リハビリテーション',
    'counseling': '心理的サポート・カウンセリング',
    'logging': '生活習慣の記録'
  };

  return selectedBehaviors.map(behavior => ({
    label: behaviorLabels[behavior] || behavior,
    value: behavior
  }));
}

/**
 * Firestore保存構造定義（コメント）
 *
 * Interview Document Structure:
 * {
 *   // STEP1
 *   name: string,
 *   age: string,
 *
 *   // STEP2 - 困り事
 *   hasTrouble: boolean,
 *   troubleText: string,
 *   hasSupportPerson: boolean,
 *   whyNoSupport: string (optional),
 *   supportReceived: string[], (複選)
 *   supportWished: string[], (複選)
 *   attemptedSolution: string,
 *   solutionResult: 'success' | 'failure',
 *   successReason: string,
 *   continuationIntent: 'yes' | 'no',
 *   failureReason: string,
 *   improvementIdea: string,
 *
 *   // STEP3 - 不安
 *   hasAnxiety: boolean,
 *   anxietyText: string,
 *   anxietySupportPerson: boolean,
 *   anxietySupportReceived: string[], (複選)
 *   anxietySupportWished: string[], (複選)
 *   anxietyAttempt: string,
 *   anxietyResult: 'success' | 'failure',
 *   anxietySuccessReason: string,
 *   anxietyContinuationIntent: 'yes' | 'no',
 *   anxietyFailureReason: string,
 *   anxietyImprovementIdea: string,
 *
 *   // STEP3-2 - 小児がん理解
 *   cancerExplanation: string,
 *   cancerInfoSource: string[], (複選)
 *   cancerThought: string,
 *
 *   // STEP3-3 - 晩期合併症理解
 *   lateEffectExplanation: string,
 *   lateEffectInfoSource: string[], (複選)
 *   lateEffectThought: string,
 *
 *   // STEP4 - 健康行動
 *   healthBehaviorsList: string[], (複選：最大5)
 *   ttmStages: {
 *     exercise: 'maintenance' | 'action' | 'preparation' | 'contemplation' | 'pre_contemplation',
 *     food: ...,
 *     sleep: ...,
 *     stress: ...,
 *     checkup: ...,
 *     consultation: ...,
 *     supplements: ...,
 *     rehab: ...,
 *     counseling: ...,
 *     logging: ...
 *   },
 *
 *   // STEP4-2 - 健康行動の成功/失敗
 *   behaviorResult: 'success' | 'failure',
 *   behaviorSuccessReason: string,
 *   behaviorContinuationIntent: 'yes' | 'no',
 *   behaviorFailureReason: string,
 *   behaviorImprovementIdea: string,
 *
 *   // STEP5 - ターゲット行動
 *   targetBehavior: string (1つ),
 *
 *   // STEP6 - GROWコーチング
 *   goal: string,
 *   goalReason: string,
 *   reality: string,
 *   realityImpact: string,
 *   options: string,
 *   optionsFeasibility: string,
 *   willFirstStep: string,
 *   willWhen: string,
 *   willWhere: string,
 *   willMonitoring: string,
 *   willSupport: string,
 *
 *   // メタ
 *   createdAt: timestamp,
 *   updatedAt: timestamp,
 *   userId: string
 * }
 */

// ========== ブラウザ用ヘルパー関数 ==========

/**
 * 質問IDから質問オブジェクトを取得
 */
function getQuestion(questionId) {
  for (const step in INTERVIEW_GUIDE_FLOW) {
    const stepData = INTERVIEW_GUIDE_FLOW[step];
    if (stepData.questions) {
      const found = stepData.questions.find(q => q.id === questionId);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 回答から次の質問IDを決定（分岐処理）
 */
function getNextQuestionId(currentQuestionId, answerValue) {
  const question = getQuestion(currentQuestionId);
  if (!question) return null;

  // 分岐条件を確認
  if (question.branches && question.branches[answerValue]) {
    return question.branches[answerValue];
  }

  // 通常の nextQuestion
  if (question.nextQuestion) {
    return question.nextQuestion;
  }

  return null;
}

/**
 * STEPの最初の質問を取得
 */
function getFirstQuestionOfStep(step) {
  const stepData = INTERVIEW_GUIDE_FLOW[step];
  if (stepData && stepData.questions && stepData.questions.length > 0) {
    return stepData.questions[0];
  }
  return null;
}

/**
 * ウィンドウに公開
 */
window.VitaliaInterview = {
  getQuestion,
  getNextQuestionId,
  getFirstQuestionOfStep,
  INTERVIEW_GUIDE_FLOW
};
