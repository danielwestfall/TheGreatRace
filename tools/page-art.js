// Shared by the build-*-art.js tools: draws pictures in a hidden Chrome with the game's plush animals, places and fonts.
const fs = require('fs'), path = require('path'), http = require('http');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const ROOT = path.resolve(__dirname, '..');
// The animals again, four times the size of the game's sprites, so they stay sharp in big pictures.
const big = s => { const n = s.replace('const FW = 256, FH = 256, AX = 128, AY = 232, U = 2.5;', 'const K = 4, FW = 256 * K, FH = 256 * K, AX = 128 * K, AY = 232 * K, U = 2.5 * K;').replace('const SS = 2, W2 = FW * SS', 'const SS = 1, W2 = FW * SS').replace('const R = 6 * SS;', 'const R = 6 * K * SS;').replace('return { ANIMALS, SKY,', 'return { bake: v => { BAKE_CHARM = v; }, ANIMALS, SKY,'); if (n.split('* K').length < 6) throw new Error('art-renderer.js has changed'); return n; };

// Everything a picture needs; runs inside the page.
function kit() {
  const TAU = Math.PI * 2, INK = '#2a1712', GOLD = '#f2c230';
  const make = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; };
  const animal = (c, id, x, y, size, anim = 'idle', f = 0, flip = false) => { ART_GEN.bake(true); const s = ART_GEN.renderSpriteStrip(id, anim, { idle: 4, run: 8, jump: 2 }[anim]).canvas; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.fillStyle = 'rgba(60,0,8,.28)'; c.beginPath(); c.ellipse(0, 0, size * .34, size * .05, 0, 0, TAU); c.fill(); c.imageSmoothingQuality = 'high'; c.drawImage(s, f * 1024, 0, 1024, 1024, -size / 2, -size * 232 / 256, size, size); c.restore(); };
  function ground(c, W, H, gx, gy, r) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#d3152f'); g.addColorStop(.55, '#ad0d26'); g.addColorStop(1, '#7c081b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const s = c.createRadialGradient(gx, gy, r * .1, gx, gy, r); s.addColorStop(0, 'rgba(255,226,140,.62)'); s.addColorStop(.55, 'rgba(255,200,100,.24)'); s.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = s; c.fillRect(0, 0, W, H);
  }
  function cloud(c, x, y, s, a) { c.fillStyle = 'rgba(255,232,175,' + a + ')'; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) c.arc(x + s * (.22 + k * .2), y - s * (.05 + (k % 2) * .07), s * .17, Math.PI, 0); c.lineTo(x + s, y); c.closePath(); c.fill(); }
  function blossom(c, x, y, r, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.lineWidth = r * .1; c.strokeStyle = INK; for (const st of [1, 0]) for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * r * .58, Math.sin(a) * r * .58, r * .46, 0, TAU); if (st) c.stroke(); else { c.fillStyle = i % 2 ? '#ffc2d3' : '#ffd3df'; c.fill(); } } c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(0, 0, r * .22, 0, TAU); c.fill(); c.restore(); }
  function coin(c, x, y, r, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#f6c83c'; c.strokeStyle = INK; c.lineWidth = r * .13; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#c98f14'; c.lineWidth = r * .1; c.beginPath(); c.arc(0, 0, r * .74, 0, TAU); c.stroke(); c.fillStyle = '#8a1020'; c.strokeStyle = INK; c.lineWidth = r * .1; const q = r * .25; c.beginPath(); c.rect(-q, -q, q * 2, q * 2); c.fill(); c.stroke(); c.restore(); }
  function envelope(c, x, y, w, rot = 0) { // centre x, y
    const h = w * 1.42, r = w * .07; c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round';
    c.fillStyle = 'rgba(60,0,8,.3)'; c.beginPath(); c.roundRect(-w / 2 + w * .03, -h / 2 + w * .05, w, h, r); c.fill();
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#f03a3c'); g.addColorStop(1, '#cf1726'); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = w * .035; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.fill(); c.stroke();
    c.strokeStyle = GOLD; c.lineWidth = w * .014; c.beginPath(); c.roundRect(-w * .44, -h / 2 + w * .06, w * .88, h - w * .12, r * .7); c.stroke();
    c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.clip(); c.fillStyle = '#b80f22'; c.strokeStyle = GOLD; c.lineWidth = w * .02; c.beginPath(); c.moveTo(-w / 2 - 9, -h / 2 - 9); c.lineTo(-w / 2 - 9, -h * .3); c.quadraticCurveTo(0, h * .02, w / 2 + 9, -h * .3); c.lineTo(w / 2 + 9, -h / 2 - 9); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.strokeStyle = INK; c.lineWidth = w * .035; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.stroke();
    c.fillStyle = '#ffd34a'; c.lineWidth = w * .026; c.beginPath(); c.arc(0, -h * .1, w * .25, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#c98f14'; c.lineWidth = w * .012; c.beginPath(); c.arc(0, -h * .1, w * .21, 0, TAU); c.stroke();
    c.fillStyle = '#a80d20'; c.font = '400 ' + w * .34 + 'px "Ma Shan Zheng"'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText('福'); c.fillText('福', 0, -h * .1 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    c.strokeStyle = 'rgba(255,211,74,.75)'; c.lineWidth = w * .016; for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); c.beginPath(); c.arc(w * .28, h * .34, w * .05, 0, Math.PI, true); c.arc(w * .15, h * .34, w * .08, 0, Math.PI, true); c.closePath(); c.stroke(); c.restore(); }
    c.restore(); }
  return { TAU, INK, GOLD, make, animal, ground, cloud, blossom, coin, envelope };
}
// paint(kit) runs in the page and returns { 'name.png': canvas, 'name.jpg': canvas }.
async function run(paint, OUT) {
  fs.mkdirSync(OUT, { recursive: true });
  const T = { '.css': 'text/css', '.woff2': 'font/woff2' }, srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end('<!doctype html><link rel="stylesheet" href="/css/fonts.css"><body>'); } const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const b = await pw.chromium.launch({ executablePath: ['/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync) }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.addScriptTag({ content: big(fs.readFileSync(path.join(__dirname, 'art-renderer.js'), 'utf8')) });
  await p.evaluate(() => Promise.all(['600 50px Fredoka', '700 50px Fredoka', '600 42px Nunito', '400 99px "Ma Shan Zheng"'].map(f => document.fonts.load(f, 'The Great Race 福'))));
  for (const [n, d] of Object.entries(await p.evaluate('(() => { const out = (' + paint + ')((' + kit + ')()); return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, /jpg$/.test(k) ? v.toDataURL("image/jpeg", .9) : v.toDataURL("image/png")])); })()'))) { fs.writeFileSync(path.join(OUT, n), Buffer.from(d.split(',')[1], 'base64')); console.log(n, Math.round(fs.statSync(path.join(OUT, n)).size / 1024) + ' KB'); }
  await b.close(); srv.close();
}
module.exports = { run, ROOT };
