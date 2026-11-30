// Serveur local de test qui imite Cloudflare : /index.html → 307 vers /, application monopage,
// compression gzip des fichiers texte (comme Cloudflare), types MIME des polices et du modèle 3D.
// Usage : node tools/cloudflare/serve.js /chemin/absolu/vers/dist 8787
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const R = process.argv[2];
const T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' };
const COMPRESS = new Set(['.js', '.mjs', '.css', '.html', '.json', '.svg', '.webmanifest']);
http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/index.html') { s.writeHead(307, { Location: '/' }); return s.end(); }
  let f = path.join(R, u === '/' ? 'index.html' : u);
  if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(R, 'index.html');
  const ext = path.extname(f), headers = { 'Content-Type': T[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Vary': 'Accept-Encoding' };
  if (COMPRESS.has(ext) && /\bgzip\b/.test(q.headers['accept-encoding'] || '')) {
    s.writeHead(200, { ...headers, 'Content-Encoding': 'gzip' }); fs.createReadStream(f).pipe(zlib.createGzip()).pipe(s);
  } else { s.writeHead(200, headers); fs.createReadStream(f).pipe(s); }
}).listen(+process.argv[3]);
