// node tests/serve.js : serves the site on this computer only, and opens the page where you can watch the tests play.
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), PORT = 8765, URL0 = 'http://localhost:' + PORT + '/tests/watch.html';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (q.method === 'POST' && u === '/tests/result') { let b = ''; q.on('data', c => { if (b.length < 5e6) b += c; }); q.on('end', () => { fs.writeFileSync(path.join(__dirname, 'last-run.json'), b); r.end('ok'); }); return; }
  const f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => { console.log('Watch the tests at ' + URL0 + '\nClose this window to stop.'); if (!process.argv.includes('--quiet')) exec((process.platform === 'win32' ? 'start "" ' : process.platform === 'darwin' ? 'open ' : 'xdg-open ') + '"' + URL0 + '"'); });
