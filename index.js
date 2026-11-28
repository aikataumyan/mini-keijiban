'use strict';
const http = require('node:http');
const postsHandler = require('./posts-handler');

const server = http.createServer((req, res) => {
  switch (req.url) {
    case '/':
      res.writeHead(302, { Location: '/posts' });
      res.end();
      break;

    case '/posts':
      postsHandler.handle(req, res);
      break;

    default:
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('ページが見つかりません');
      break;
  }
});

const port = process.env.PORT || 8000;

server.listen(port, () => {
  console.info(`サーバー起動中: http://localhost:${port}/posts`);
});
