/**
 * JavaScript ファイルの構文チェックスクリプト
 */

const fs = require('fs');
const path = require('path');

const jsDir = path.join(__dirname, 'js');
const results = {
  passed: [],
  failed: [],
  warnings: []
};

console.log('========== JavaScript 構文チェック ==========\n');

// js ディレクトリ内のすべてのJSファイルをチェック
const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));

files.forEach(file => {
  const filePath = path.join(jsDir, file);
  const content = fs.readFileSync(filePath, 'utf8');

  try {
    // 簡単な構文チェック（AST解析ではなく正規表現）
    new Function(content); // コードを関数内で実行して構文チェック

    results.passed.push(file);
    console.log(`✓ ${file}`);
  } catch (error) {
    results.failed.push({
      file,
      error: error.message
    });
    console.error(`✗ ${file}: ${error.message}`);
  }

  // 警告チェック
  if (content.includes('TODO') || content.includes('FIXME')) {
    results.warnings.push({
      file,
      message: 'TODO/FIXME コメント存在'
    });
  }

  if (content.includes('console.log') && !content.includes('[DEBUG]')) {
    const logCount = (content.match(/console\.log/g) || []).length;
    if (logCount > 10) {
      results.warnings.push({
        file,
        message: `console.log が ${logCount} 個存在（本番環境で削除推奨）`
      });
    }
  }
});

console.log('\n========== チェック結果 ==========');
console.log(`成功: ${results.passed.length}ファイル`);
console.log(`失敗: ${results.failed.length}ファイル`);
console.log(`警告: ${results.warnings.length}件\n`);

if (results.failed.length > 0) {
  console.log('失敗の詳細:');
  results.failed.forEach(f => {
    console.log(`  ${f.file}: ${f.error}`);
  });
  console.log();
}

if (results.warnings.length > 0) {
  console.log('警告:');
  results.warnings.forEach(w => {
    console.log(`  ${w.file}: ${w.message}`);
  });
  console.log();
}

// 結果をJSON保存
const reportPath = path.join(__dirname, 'syntax-check-results.json');
fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
console.log(`\n結果レポート: ${reportPath}`);

process.exit(results.failed.length > 0 ? 1 : 0);
