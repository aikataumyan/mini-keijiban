'use strict';
const fs = require('node:fs');

const posts = [];

function handle(req, res) {
  switch (req.method) {
    case 'GET':
      let html = fs.readFileSync('./index.html', 'utf8');
const postsHtml = posts
        .map(post => {
          const m = post.content.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\s*/);
          const style = m ? ` style="color: #${m[1]};"` : '';
          const bodyText = m ? post.content.slice(m[0].length) : post.content;
          const text = escapeHtml(bodyText).replace(/\r?\n/g, '<br>');

          return `<p${style}>${text} <small>(${post.createdAt})</small></p><hr>`;
        })
        .join('');

      html = html.replace('{{POSTS}}', postsHtml || '<p>まだ投稿はありません</p>');

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      break;

    case 'POST':
      let body = '';
      req.on('data', chunk => {
        body += chunk;
      });
      req.on('end', () => {
        const params = new URLSearchParams(body);
        const content = params.get('content');

        if (content) {
          posts.unshift({
            content: content,
            createdAt: new Date().toLocaleTimeString('ja-JP', { timeZone: 'Asia/Tokyo' })
          });
          console.info(`新規投稿: ${content}`);
        }

        res.writeHead(303, { Location: '/posts' });
        res.end();
      });
      break;

    default:
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('未対応のメソッドです');
      break;
  }
}

// 修正後（文字列を連結する形にして自動変換を防ぎます）
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, match => ({
    '&': '&' + 'amp;',
    '<': '&' + 'lt;',
    '>': '&' + 'gt;',
    '"': '&' + 'quot;',
    "'": '&' + '#39;'
  }[match]));
}

module.exports = { handle };
