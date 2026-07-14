/**
 * test-mets-analysis.js
 *
 * METs機能の実装状況を分析するスクリプト
 */

const fs = require('fs');
const path = require('path');

console.log('\n========================================');
console.log('METs 機能実装分析');
console.log('========================================\n');

// ファイルリスト
const filesToCheck = [
  'game.html',
  'game-lifelog.html',
  'diary-manager.js',
  'diary-init.js'
];

const analysisResults = {
  metsUI: {
    status: 'UNKNOWN',
    files: [],
    details: []
  },
  metsEventListeners: {
    status: 'UNKNOWN',
    files: [],
    details: []
  },
  firestoreSchema: {
    status: 'UNKNOWN',
    files: [],
    details: []
  },
  calculations: {
    status: 'UNKNOWN',
    files: [],
    details: []
  }
};

// 1. METs UI ボタン確認
console.log('【1】METs UI ボタン確認\n');
try {
  const gameHtml = fs.readFileSync('game.html', 'utf-8');
  const lifelogHtml = fs.readFileSync('game-lifelog.html', 'utf-8');

  const gameMetsButtons = gameHtml.match(/data-mets="[\d.]+"/g) || [];
  const lifelogMetsButtons = lifelogHtml.match(/data-mets="[\d.]+"/g) || [];

  console.log('game.html:');
  console.log(`  - data-mets ボタン数: ${gameMetsButtons.length}`);
  gameMetsButtons.forEach(btn => console.log(`    • ${btn}`));

  console.log('\ngame-lifelog.html:');
  console.log(`  - data-mets ボタン数: ${lifelogMetsButtons.length}`);
  lifelogMetsButtons.forEach(btn => console.log(`    • ${btn}`));

  analysisResults.metsUI.status = gameMetsButtons.length > 0 && lifelogMetsButtons.length > 0 ? 'IMPLEMENTED' : 'MISSING';
  analysisResults.metsUI.files = ['game.html', 'game-lifelog.html'];
  analysisResults.metsUI.details = [
    `game.html: ${gameMetsButtons.length} buttons`,
    `game-lifelog.html: ${lifelogMetsButtons.length} buttons`
  ];
} catch (error) {
  console.log('❌ Error reading HTML files:', error.message);
  analysisResults.metsUI.status = 'ERROR';
}

// 2. イベントリスナー確認
console.log('\n【2】METs イベントリスナー確認\n');
try {
  const lifelogHtml = fs.readFileSync('game-lifelog.html', 'utf-8');

  if (lifelogHtml.includes('querySelectorAll(\'[data-mets]\')')) {
    console.log('✅ METs イベントリスナー検出');
    console.log('  - 場所: game-lifelog.html (line ~1415)');
    console.log('  - 機能: data-mets 属性クリック時に exerciseInput に値を設定');

    if (lifelogHtml.includes('exerciseInput.value')) {
      console.log('  - 状態: 正常（exerciseInput に値を設定中）');
      analysisResults.metsEventListeners.status = 'IMPLEMENTED';
    }
    analysisResults.metsEventListeners.files = ['game-lifelog.html'];
    analysisResults.metsEventListeners.details = [
      'Event listener attached to METs buttons',
      'Updates exercise-input value on click'
    ];
  } else {
    console.log('❌ METs イベントリスナー未検出');
    analysisResults.metsEventListeners.status = 'MISSING';
  }
} catch (error) {
  console.log('❌ Error analyzing event listeners:', error.message);
  analysisResults.metsEventListeners.status = 'ERROR';
}

// 3. Firestore スキーマ確認
console.log('\n【3】Firestore スキーマ確認\n');
try {
  const diaryManager = fs.readFileSync('diary-manager.js', 'utf-8');

  // exercise フィールドを確認
  if (diaryManager.includes('exercise:')) {
    const exerciseMatch = diaryManager.match(/exercise:\s*\{[^}]*\}/);
    if (exerciseMatch) {
      console.log('✅ exercise フィールド検出');
      console.log(`  - スキーマ: ${exerciseMatch[0]}`);

      if (exerciseMatch[0].includes('minutes') && exerciseMatch[0].includes('type')) {
        console.log('  - 項目: minutes (数値), type (文字列)');
        console.log('  - ⚠️  注意: METs専用フィールドがない');
        console.log('     現在は exercise.minutes に METs値が保存されている');
        analysisResults.firestoreSchema.status = 'PARTIAL';
        analysisResults.firestoreSchema.details = [
          'exercise.minutes stores METs value',
          'exercise.type stores exercise type',
          'Missing dedicated mets field'
        ];
      } else {
        analysisResults.firestoreSchema.status = 'IMPLEMENTED';
      }
    } else {
      console.log('❌ exercise スキーマが不正');
      analysisResults.firestoreSchema.status = 'ERROR';
    }
    analysisResults.firestoreSchema.files = ['diary-manager.js'];
  } else {
    console.log('❌ exercise フィールドが見つかりません');
    analysisResults.firestoreSchema.status = 'MISSING';
  }

  // Firestore 保存ロジック確認
  const lifelogHtml = fs.readFileSync('game-lifelog.html', 'utf-8');
  if (lifelogHtml.includes('formData.exercise') && lifelogHtml.includes('saveEntry')) {
    console.log('\n✅ Firestore 保存ロジック検出');
    console.log('  - 場所: game-lifelog.html (handleRecorderSubmit)');
    console.log('  - 処理: formData.exercise を diary-manager に渡す');
  }
} catch (error) {
  console.log('❌ Error analyzing Firestore schema:', error.message);
  analysisResults.firestoreSchema.status = 'ERROR';
}

// 4. 計算式確認
console.log('\n【4】METs 計算式確認（カロリー消費など）\n');
try {
  const files = [
    'diary-manager.js',
    'diary-init.js',
    'game-lifelog.html'
  ];

  let calculationFound = false;
  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf-8');

      // 計算パターン: METs × 体重 × 時間
      if (content.match(/mets\s*\*|METs\s*\*|calories|カロリー|消費/i)) {
        if (content.match(/mets\s*\*.*weight|mets\s*\*.*時間|METs.*計算/i)) {
          console.log(`✅ 計算式検出: ${file}`);
          calculationFound = true;
          analysisResults.calculations.files.push(file);
          analysisResults.calculations.status = 'IMPLEMENTED';
        }
      }
    } catch (e) {
      // ファイルなし
    }
  }

  if (!calculationFound) {
    console.log('❌ METs 計算式が実装されていません');
    console.log('  期待: METs × 体重(kg) × 時間(h) = カロリー消費(kcal)');
    console.log('  現状: METs値の入力のみ、計算なし');
    analysisResults.calculations.status = 'NOT_IMPLEMENTED';
    analysisResults.calculations.details = [
      'METs input UI exists',
      'No calorie calculation found',
      'Ready for Phase 2 implementation'
    ];
  }
} catch (error) {
  console.log('⚠️  Error analyzing calculations:', error.message);
}

// 5. 最終サマリー
console.log('\n========================================');
console.log('実装状況サマリー');
console.log('========================================\n');

const statusMap = {
  'IMPLEMENTED': '✅',
  'PARTIAL': '⚠️ ',
  'NOT_IMPLEMENTED': '❌',
  'MISSING': '❌',
  'ERROR': '⚠️ '
};

console.log('1. METs UI ボタン:', statusMap[analysisResults.metsUI.status], analysisResults.metsUI.status);
console.log('2. イベントリスナー:', statusMap[analysisResults.metsEventListeners.status], analysisResults.metsEventListeners.status);
console.log('3. Firestore スキーマ:', statusMap[analysisResults.firestoreSchema.status], analysisResults.firestoreSchema.status);
console.log('4. METs 計算式:', statusMap[analysisResults.calculations.status], analysisResults.calculations.status);

const overallStatus = [
  analysisResults.metsUI.status,
  analysisResults.metsEventListeners.status,
  analysisResults.firestoreSchema.status,
  analysisResults.calculations.status
];

const hasError = overallStatus.includes('MISSING') || overallStatus.includes('ERROR');
const isPartial = overallStatus.includes('PARTIAL') || overallStatus.includes('NOT_IMPLEMENTED');

console.log('\n========================================');
if (!hasError && !isPartial) {
  console.log('結論: ✅ 完全実装');
} else if (!hasError && isPartial) {
  console.log('結論: ⚠️  部分実装');
} else {
  console.log('結論: ❌ 未実装 / エラー');
}
console.log('========================================\n');

// ファイル構造確認
console.log('【METs 関連ファイル】\n');
console.log('game.html - UIボタン定義とスタイル');
console.log('game-lifelog.html - メイン実装（イベントリスナー、Firestore保存）');
console.log('diary-manager.js - スキーマ定義（exercise フィールド）');
console.log('diary-init.js - 初期化ロジック\n');

process.exit(0);
