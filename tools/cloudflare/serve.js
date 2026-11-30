const http = require('http'), fs = require('fs'), path = require('path');
const R = process.argv[2], T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
http.createServer((q, s) => { let u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/index.html') { s.writeHead(307, { Location: '/' }); return s.end(); }
  let f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(R, 'index.html');
  s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(s); }).listen(+process.argv[3]);
