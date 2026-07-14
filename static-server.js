/**
 * 静的ファイルサーバー（開発用）
 * localhost:3000 でゲーム画面を提供
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const STATIC_DIR = __dirname;

const server = http.createServer((req, res) => {
  let filePath = path.join(STATIC_DIR, req.url);

  // デフォルトファイル
  if (req.url === '/' || req.url === '') {
    filePath = path.join(STATIC_DIR, 'game.html');
  }

  // ファイル読み込み
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    // Content-Type を自動判定
    let contentType = 'text/plain';
    const ext = path.extname(filePath);
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml'
    };
    contentType = mimeTypes[ext] || 'text/plain';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`🌐 Static Server started at http://localhost:${PORT}`);
});
