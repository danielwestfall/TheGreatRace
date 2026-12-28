// node tools/build-line-art.js  (needs Playwright; run it again if the animals in tools/art-renderer.js change)
// Draws the twelve animals, and the sheep and the ram, as outlines to colour in, for the printed sheets: teachers/art/<animal>.png.
// The shapes are the game's own (tools/art-renderer.js): each one is filled white and given a dark edge, and shading is left out.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'teachers/art/');
const IDS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig', 'sheep', 'ram'];
const SRC = fs.readFileSync(path.join(__dirname, 'art-renderer.js'), 'utf8').replace('return { ANIMALS,', 'return { drawQuad, drawSnake, drawDragon, drawRooster, ANIMALS,')
  .replace("if (p.horn === 'ram') {", "if (p.horn === 'ram') c.ramHorn(hx, hy, r); else if (0) {"); // the game draws the curl with short strokes, which look rough as an outline

function draw(ids) { // runs in the browser
  const INK = '#2a1712', EDGE = 1.1, out = {}, lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10; };
  const P = CanvasRenderingContext2D.prototype, real = { fill: P.fill, stroke: P.stroke, ellipse: P.ellipse, arc: P.arc, begin: P.beginPath, grad: P.createRadialGradient, move: P.moveTo, line: P.lineTo, quad: P.quadraticCurveTo };
  const shade = new WeakSet(), add = CanvasGradient.prototype.addColorStop; CanvasGradient.prototype.addColorStop = function (o, c) { if (/rgba/.test(c)) shade.add(this); return add.call(this, o, c); };
  let queue = [], path = null, size = 99;
  // Tubes such as the Snake's body are many short lines in one colour: all the dark edges first, then all the white insides.
  const flush = c => { const q = queue; queue = []; if (!q.length) return; c.save(); for (const pass of [0, 1]) for (const s of q) { c.setTransform(s.m); c.lineCap = s.cap; c.lineJoin = 'round'; c.setLineDash([]); c.strokeStyle = pass ? '#fff' : INK; c.lineWidth = pass ? Math.max(.1, s.w - EDGE) : s.w + EDGE; real.stroke.call(c, s.p); } c.restore(); };
  const rec = (n, r) => { P[n] = function (...a) { if (path) path[n](...a); return r.apply(this, a); }; };
  P.beginPath = function () { path = new Path2D(); size = 99; return real.begin.call(this); };
  for (const n of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'closePath', 'arc', 'roundRect']) rec(n, P[n]);
  P.ellipse = function (...a) { size = Math.max(a[2], a[3]); path.ellipse(...a); return real.ellipse.apply(this, a); };
  P.fill = function () {
    const f = this.fillStyle; if (this.globalAlpha < 1 || (typeof f !== 'string' ? shade.has(f) : !f.startsWith('#'))) return; flush(this); this.save();
    if (typeof f === 'string' && size < 3.4 && lum(f) < (size < 2.6 ? 190 : 75)) { this.fillStyle = INK; real.fill.call(this); } // eyes, noses, nostrils
    else { this.fillStyle = '#fff'; real.fill.call(this); if (path) path.closePath(); if (size > 1.3) { this.strokeStyle = INK; this.lineWidth = EDGE; this.lineJoin = 'round'; this.setLineDash([]); real.stroke.call(this, path); } }
    this.restore();
  };
  P.stroke = function () {
    const s = this.strokeStyle, dash = this.getLineDash().length; if (this.globalAlpha < 1 || typeof s !== 'string' || !s.startsWith('#')) return;
    if (dash || (lum(s) < 75 && this.lineWidth < 3) || this.lineWidth < 2) { flush(this); this.save(); this.strokeStyle = INK; if (!dash && lum(s) >= 75) this.lineWidth = EDGE * .8; real.stroke.call(this); this.restore(); return; }
    if (queue.length && queue[0].s !== s) flush(this); queue.push({ s, w: this.lineWidth, cap: this.lineCap, p: path, m: this.getTransform() });
  };
  P.ramHorn = function (hx, hy, r) { // one smooth curl with a few ridges to colour between
    flush(this); const N = 90, x = hx - r * .46, y = hy - r * .02, at = (k, side) => { const a = -Math.PI * (.4 + k * 2.6), R = r * (.62 * (1 - k * .72) + side * .2 * (1 - k * .8)); return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }, h = new Path2D();
    for (let i = 0; i <= N; i++) h.lineTo(...at(i / N, 1)); for (let i = N; i >= 0; i--) h.lineTo(...at(i / N, -1)); { const a = at(0, 1), b = at(0, -1); h.bezierCurveTo(b[0] + r * .2, b[1] + r * .02, a[0] + r * .2, a[1] + r * .06, ...a); } h.closePath();
    for (const k of [.13, .25, .37, .49]) { h.moveTo(...at(k, 1)); h.lineTo(...at(k + .02, -1)); }
    this.save(); this.fillStyle = '#fff'; real.fill.call(this, h); this.strokeStyle = INK; this.lineWidth = EDGE; this.lineJoin = this.lineCap = 'round'; this.setLineDash([]); real.stroke.call(this, h); this.restore();
  };
  for (const id of ids) {
    const p = ART_GEN.ANIMALS[id], cv = document.createElement('canvas'); cv.width = cv.height = 2200; const c = cv.getContext('2d', { willReadFrequently: true }), ch = {}; c.setTransform(17, 0, 0, 17, 1100, 1700);
    if (p.kind === 'snake') ART_GEN.drawSnake(c, p, 0, 'idle', 0, ch); else if (p.kind === 'dragon') ART_GEN.drawDragon(c, p, 0, 'idle', 0, false, ch); else if (p.kind === 'rooster') ART_GEN.drawRooster(c, p, 0, 'idle', 0, false, false, ch); else ART_GEN.drawQuad(c, p, id, 0, 'idle', 0, ch);
    flush(c); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = EDGE * .8; c.beginPath();
    if (ch.whiskers) { const [x, y, r] = ch.whiskers; c.moveTo(x, y - .4); c.lineTo(x + r * .56, y - 2.4); c.moveTo(x, y + 1.6); c.lineTo(x + r * .56, y + 3.2); }
    if (ch.dragonWhisker) { const [x, y] = ch.dragonWhisker; c.moveTo(x, y); c.bezierCurveTo(x + 5, y - 1.5, x + 7, y + 5, x + 11, y + 3.5); }
    real.stroke.call(c);
    const d = c.getImageData(0, 0, 2200, 2200).data; let x0 = 2200, x1 = 0, y0 = 2200, y1 = 0; for (let y = 0; y < 2200; y++) for (let x = 0; x < 2200; x++) if (d[(y * 2200 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = Math.min(1, (['goat', 'sheep', 'ram'].includes(id) ? 1200 : 700) / Math.max(x1 - x0, y1 - y0)), o = document.createElement('canvas'); o.width = Math.round((x1 - x0 + 1) * k); o.height = Math.round((y1 - y0 + 1) * k); const oc = o.getContext('2d'); oc.imageSmoothingQuality = 'high'; oc.drawImage(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, o.width, o.height); out[id] = o.toDataURL('image/png').split(',')[1];
  }
  return out;
}
(async () => {
  const b = await require(process.env.PLAYWRIGHT || 'playwright').chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage(); await p.setContent('<body></body>'); await p.addScriptTag({ content: SRC });
  const got = await p.evaluate(draw, IDS); fs.mkdirSync(OUT, { recursive: true }); for (const [id, d] of Object.entries(got)) fs.writeFileSync(OUT + id + '.png', Buffer.from(d, 'base64')); await b.close(); console.log(IDS.length + ' outlines written to teachers/art/');
})();
