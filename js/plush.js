// Plush-toy animals drawn on canvas. Each faces right with its feet at (0,0).
const PLUSH = (() => {
  const hex = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const P = {
    rat:    { c:'#9a97a6', c2:'#e4dfe8', bw:15, bh:11, hr:15, leg:5, ear:'mouse', tail:'thin', nose:'#f08aa0', s:.8 },
    ox:     { c:'#6e4a2e', c2:'#e8cfa8', bw:24, bh:16, hr:17, leg:9, ear:'side', tail:'tuft', horn:'ox', muz:'wide', s:1.15 },
    tiger:  { c:'#f29a2e', c2:'#fff2dc', bw:21, bh:13, hr:16, leg:8, ear:'round', tail:'stripe', stripes:1, s:1.05 },
    rabbit: { c:'#f7f3ec', c2:'#ffd9e1', bw:15, bh:12, hr:15, leg:5, ear:'long', tail:'puff', nose:'#f08aa0', s:.85 },
    horse:  { c:'#b0602e', c2:'#f0c89a', bw:22, bh:13, hr:14, leg:13, ear:'point', tail:'mane', mane:'#4a2614', muz:'long', s:1.1 },
    goat:   { c:'#f2ead8', c2:'#fffaf0', bw:18, bh:12, hr:14, leg:9, ear:'side', tail:'puff', horn:'goat', beard:1, s:.95 },
    // Vietnamese telling: the Water Buffalo (in place of the Ox). Its Cat uses the Cat drawing.
    buffalo:{ c:'#5d636b', c2:'#a9aeb4', bw:25, bh:15, hr:16, leg:9, ear:'side', tail:'tuft', horn:'buffalo', muz:'wide', s:1.15 },
    // Japanese and Kazakh tellings: the Wild Boar, with a bristly ridge and small tusks.
    boar:   { c:'#6b4b34', c2:'#b08a64', bw:21, bh:14, hr:15, leg:7, ear:'point', tail:'tuft', snout:1, tusk:1, bristle:1, s:1 },
    // 羊 can also be shown as a sheep or a ram (see yang.js): woolly body, tan face and legs.
    sheep:  { c:'#fbf6ea', c2:'#fffaf0', hc:'#ecd3b2', legc:'#d9bb94', bw:19, bh:13, hr:13.5, leg:8, ear:'side', tail:'puff', wool:1, s:.95 },
    ram:    { c:'#efe5cf', c2:'#fff6e6', hc:'#dcc29c', legc:'#c9aa80', bw:20, bh:14, hr:14.5, leg:9, ear:'side', tail:'puff', wool:1, horn:'ram', s:1 },
    monkey: { c:'#9a6431', c2:'#f4d3ab', bw:15, bh:12, hr:15, leg:7, ear:'monkey', tail:'curl', face:1, s:.9 },
    dog:    { c:'#d89a55', c2:'#fff0d8', bw:19, bh:12, hr:15, leg:8, ear:'floppy', tail:'wag', spot:1, s:.95 },
    pig:    { c:'#f6a9bb', c2:'#ffd3dd', bw:21, bh:15, hr:15, leg:5, ear:'point', tail:'curl', snout:1, s:1 },
    cat:    { c:'#e9a45c', c2:'#fff6ea', bw:16, bh:11, hr:15, leg:7, ear:'cat', tail:'stripe', stripes:1, nose:'#f08aa0', s:.9 },
    snake:  { c:'#5fb04a', c2:'#f3e27a', s:1 },
    dragon: { c:'#d8332a', c2:'#ffd24a', s:1.15 },
    // Thai telling: the Naga, a great serpent of the waters with a tall crest (no legs, no antlers)
    naga:   { c:'#2f9a6a', c2:'#ffd24a', s:1.15 },
    rooster:{ c:'#f4efe4', c2:'#e8542b', s:.95 },
    // Kazakh telling: the Snow Leopard (barys), the Snail (ulu), the Hen (tauyq) and the Bactrian Camel (tuye)
    leopard:{ c:'#e6e1d6', c2:'#fbf8f1', bw:21, bh:12, hr:15, leg:8, ear:'round', tail:'thick', rosettes:1, s:1.05 },
    snail:  { c:'#d9b48a', c2:'#f2dcb8', shell:'#c8742e', s:1 },
    hen:    { c:'#c98a4a', c2:'#e0262e', s:.88 },
    // Tibetan and Tamu tellings: the Bird, drawn as a Himalayan monal pheasant
    bird:   { c:'#3a6ad0', c2:'#e8782a', s:.92 },
    camel:  { c:'#c9a06a', c2:'#ead2a8', s:1.25 },
    // Lanna telling: the Asian Elephant, in the Pig's place
    elephant:{ c:'#8f949e', c2:'#c8ccd4', s:1.25 },
    // Tamu telling: the Garuda (drawn as a great golden eagle) and the Deer (a barking deer, with short antlers)
    garuda: { c:'#a8642a', c2:'#f2c24a', s:1.15 },
    deer:   { c:'#c07a3e', c2:'#f6dcb4', bw:18, bh:11, hr:13, leg:12, ear:'point', tail:'puff', horn:'deer', muz:'long', s:.95 }
  };
  const SEAM = 'rgba(60,30,20,.35)';
  const OUTLINE = '#2a1712';
  const mk = () => { const e = document.createElement('canvas'); e.width = 300; e.height = 260; return e; };
  const OC = mk(), SC = mk(), oc = OC.getContext('2d'), sc = SC.getContext('2d');
  const PSEL = id => id; // which drawing routine an id uses
  P.vcat = P.cat; P.tcat = P.cat;
  // Element looks: a soft glow behind the toy, a little badge, and something drifting around it.
  const EL_LOOK = { Wood: { c: '#4fae4a', han: '木' }, Fire: { c: '#ff5a2a', han: '火' }, Earth: { c: '#c8923a', han: '土' }, Metal: { c: '#e8c45a', han: '金' }, Water: { c: '#3a8ad8', han: '水' } };
  const hgt = p => (p.hr ? p.leg + p.bh * 2 + p.hr : p === P.camel ? 80 : p === P.elephant ? 64 : 40) * p.s;
  function aura(c, el, p, t, flip) {
    const L = EL_LOOK[el], h = hgt(p), cy = -h * .55, R = h * .85 + 10;
    const g = c.createRadialGradient(0, cy, R * .2, 0, cy, R); g.addColorStop(0, L.c + '55'); g.addColorStop(1, L.c + '00');
    c.fillStyle = g; c.beginPath(); c.arc(0, cy, R, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) { // drifting motif
      const k = (t * .6 + i / 4) % 1, ax = Math.cos(i * 1.7 + t) * (R * .8), ay = cy + R * .5 - k * R * 1.3;
      c.save(); c.globalAlpha = Math.sin(k * Math.PI) * .9; c.translate(ax, ay);
      if (el === 'Fire') { c.fillStyle = i % 2 ? '#ffcc3a' : '#ff6a2a'; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(4, 0, 0, 4); c.quadraticCurveTo(-4, 0, 0, -6); c.fill(); }
      if (el === 'Water') { c.strokeStyle = '#bfe6ff'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 2.5 + i % 2, 0, 7); c.stroke(); }
      if (el === 'Wood') { c.rotate(t * 2 + i); c.fillStyle = '#7fcf5a'; c.beginPath(); c.ellipse(0, 0, 4.5, 2, 0, 0, 7); c.fill(); }
      if (el === 'Metal') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 1.2 : 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
      if (el === 'Earth') { c.fillStyle = '#a8835a'; c.beginPath(); c.ellipse(0, 0, 3, 2.3, i, 0, 7); c.fill(); }
      c.restore();
    }
  }
  function badge(c, el, p, t, flip) {
    const L = EL_LOOK[el], h = hgt(p), bx = (flip ? 1 : -1) * Math.max(14, (p.bw || 16) * p.s * .7), by = -h - 4 + Math.sin(t * 3) * 1.5;
    c.fillStyle = L.c; c.strokeStyle = OUTLINE; c.lineWidth = 1.8; c.beginPath(); c.arc(bx, by, 8, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.font = '700 10px "Ma Shan Zheng", Fredoka, serif'; c.textAlign = 'center'; c.fillText(L.han, bx, by + 3.5); c.textAlign = 'start';
  }

  function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, 7); c.fillStyle = fill; c.fill(); }
  function soft(c, x, y, r, col) { // radial fill lit from the upper left
    const g = c.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r * 1.15);
    g.addColorStop(0, mix(col, '#ffffff', .45)); g.addColorStop(.6, col); g.addColorStop(1, mix(col, '#000000', .22));
    return g;
  }
  function seam(c, pts) { c.save(); c.setLineDash([2.2, 2.4]); c.strokeStyle = SEAM; c.lineWidth = 1.1; c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); c.restore(); }
  function eye(c, x, y, r, blink) {
    if (blink === 'happy') { c.strokeStyle = '#1d1414'; c.lineWidth = 1.9; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .5, r * 1.05, Math.PI + .25, -.25); c.stroke(); return; }
    if (blink) { c.strokeStyle = '#1d1414'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r, .2, Math.PI - .2); c.stroke(); return; }
    ell(c, x, y, r * .85, r, '#1d1414'); ell(c, x + r * .3, y - r * .35, r * .3, r * .3, '#fff');
  }
  function cheek(c, x, y, r) { ell(c, x, y, r, r * .7, 'rgba(255,110,120,.35)'); }
  let LOOK = null;
  const CACHE = new Map(); // finished pictures of runners, by key
  // Unlockable charms. Each replaces the telling's charm on the animal's chest.
  function lookCharm(c, x, y) {
    if (LOOK === 'coin') { // a lucky gold coin with a square hole and a red cord
      c.strokeStyle = '#d8282a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x, y - 9); c.stroke();
      c.fillStyle = '#f2c230'; c.strokeStyle = '#8a5a10'; c.lineWidth = .9; c.beginPath(); c.arc(x, y, 4.6, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#8a5a10'; c.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); return true; }
    if (LOOK === 'lantern') { // a tiny red lantern
      c.fillStyle = '#e0262e'; c.strokeStyle = '#7a0a14'; c.lineWidth = .8; c.beginPath(); c.ellipse(x, y + 1, 4.2, 5, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ffcc3a'; c.fillRect(x - 2.6, y - 4.6, 5.2, 1.6); c.fillRect(x - 2.6, y + 5.2, 5.2, 1.6); c.strokeStyle = '#ffcc3a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + 6.8); c.lineTo(x, y + 10); c.stroke(); return true; }
    if (LOOK === 'blossom') { // a plum blossom, flower of the new year
      c.fillStyle = '#ff9ac0'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.4, 0, 7); c.fill(); }
      c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); return true; }
    if (LOOK === 'bell') { // a small gold bell
      c.fillStyle = '#f2c230'; c.strokeStyle = '#8a5a10'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 4, y + 3); c.quadraticCurveTo(x - 4, y - 5, x, y - 5); c.quadraticCurveTo(x + 4, y - 5, x + 4, y + 3); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#8a5a10'; c.beginPath(); c.arc(x, y + 3.6, 1.2, 0, 7); c.fill(); return true; }
    return false;
  }
  function knotFor(c, x, y, tid) { // cultural chest charm for a given telling id
    if (LOOK) { c.save(); c.translate(x, y); c.scale(1.35, 1.35); const ok = lookCharm(c, 0, 0); c.restore(); if (ok) return; }
    if (tid === 'bo' || tid === 'mn' || tid === 'tamu') { // a little gold endless knot, one of the eight auspicious symbols
      c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.strokeStyle = '#e8b830'; c.lineWidth = 1.4; c.strokeRect(-3.4, -3.4, 6.8, 6.8); c.beginPath(); c.moveTo(-3.4, 0); c.lineTo(3.4, 0); c.moveTo(0, -3.4); c.lineTo(0, 3.4); c.stroke(); c.restore();
      c.strokeStyle = tid === 'mn' ? '#2a7ac8' : '#d8282a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 5); c.lineTo(x, y + 9); c.stroke(); return; }
    if (tid === 'kz') { // a tumar: a small triangular Kazakh amulet with a tassel
      c.fillStyle = '#c8102e'; c.strokeStyle = '#d8dfe8'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 4.5, y - 2.5); c.lineTo(x + 4.5, y - 2.5); c.lineTo(x, y + 4); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#2a7ac8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + 9); c.stroke(); return; }
    if (tid === 'ko') { // norigae: jade bead above a red-and-gold silk tassel
      c.strokeStyle = '#d2141e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 1.2, y + 2); c.lineTo(x - 1.8, y + 9); c.moveTo(x + 1.2, y + 2); c.lineTo(x + 1.8, y + 9); c.stroke();
      c.fillStyle = '#5abf90'; c.strokeStyle = '#2a6a4e'; c.lineWidth = .8; c.beginPath(); c.arc(x, y - .5, 2.8, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ffcc3a'; c.fillRect(x - 2.2, y + 1.8, 4.4, 1.8); return; }
    if (tid === 'jp') { // red-and-white mizuhiki cord knot
      c.lineWidth = 1.5; c.strokeStyle = '#d8282a'; c.beginPath(); c.arc(x - 2, y, 2.4, .4, 5.9); c.stroke();
      c.strokeStyle = '#fffaf0'; c.beginPath(); c.arc(x + 2, y, 2.4, -2.7, 2.7); c.stroke();
      c.fillStyle = '#ffcc3a'; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill(); return; }
    if (tid === 'buddha' || tid === 'th' || tid === 'tai' || tid === 'dai') { // soft pink-and-gold lotus / blossom charm
      c.fillStyle = tid === 'th' ? '#fffaf0' : '#ff9ac0';
      for (const a of [-.65, 0, .65]) { c.beginPath(); c.ellipse(x + a * 3.2, y - .5, 1.8, 3.6, a, 0, 7); c.fill(); }
      c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x, y + 1.4, 1.8, 0, 7); c.fill();
      c.strokeStyle = '#d8282a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y + 3.2); c.lineTo(x, y + 8); c.stroke(); return; }
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = '#d2141e'; c.fillRect(-3.2, -3.2, 6.4, 6.4);
    c.strokeStyle = '#ffcc3a'; c.lineWidth = .8; c.strokeRect(-1.6, -1.6, 3.2, 3.2); c.restore();
    c.strokeStyle = '#ffcc3a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + 9); c.stroke();
  }
  function knot(c, x, y) { knotFor(c, x, y, typeof TELL !== 'undefined' ? TELL.id : 'cn'); }
  function leg(c, x, y, len, w, col, ang) {
    c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col;
    c.beginPath(); c.roundRect(-w / 2, -2, w, len + 2, w / 2); c.fill();
    ell(c, 0, len, w * .55, w * .38, mix(col, '#000', .25)); c.restore();
  }

  function quad(c, p, id, t, st) {
    const ph = st.run ? t * 15 : 0, sw = Math.sin(ph) * .5, bob = st.run ? -Math.abs(Math.sin(ph)) * 2.2 : 0;
    const by = -p.leg - p.bh + bob, hx = p.bw * .62, hy = by - p.bh * .55 - p.hr * .55;
    const hc = p.hc || p.c, lc = p.legc || p.c, dark = mix(lc, '#000', .18), lw = Math.max(6, p.bw * .38);
    // tail
    c.save(); c.lineCap = 'round';
    const tx = -p.bw * .95, ty = by - p.bh * .2;
    if (p.tail === 'thin') { c.strokeStyle = '#f2a8b6'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - 18, ty - 18 + Math.sin(t * 6) * 5, tx - 26, ty - 6); c.stroke(); }
    if (p.tail === 'tuft') { c.strokeStyle = p.c; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - 10, ty + 2, tx - 12, ty + 12); c.stroke(); ell(c, tx - 12, ty + 14, 4, 5, '#3a2416'); }
    if (p.tail === 'stripe') { // an orange tail with separate dark bands (butt caps, so the bands don't merge) and a dark tip
      const big = p.bw > 18, sw = big ? 6.5 : 5.5, ex = tx - 18, ey = ty - 20 + Math.sin(t * 5) * 3;
      c.strokeStyle = p.c; c.lineWidth = sw; c.beginPath(); c.moveTo(tx + 2, ty); c.quadraticCurveTo(tx - 16, ty - 4, ex, ey); c.stroke();
      c.lineCap = 'butt'; c.strokeStyle = big ? '#3a2416' : mix(p.c, '#3a2416', .55); c.lineWidth = sw; c.setLineDash([2.5, 5.5]); c.lineDashOffset = -4; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'round';
      if (big) ell(c, ex, ey, sw * .5, sw * .5, '#3a2416'); }
    if (p.tail === 'thick') { const wv = Math.sin(t * 4) * 3; c.strokeStyle = p.c; c.lineWidth = 9; c.beginPath(); c.moveTo(tx + 3, ty); c.bezierCurveTo(tx - 20, ty + 4, tx - 30, ty - 6, tx - 28, ty - 24 + wv); c.stroke();
      c.fillStyle = '#4a4440'; for (const [k, dx, dy] of [[.3, -11, 0], [.6, -22, -6], [.85, -28, -16]]) ell(c, tx + dx, ty + dy + wv * k, 2.6, 2.2, '#4a4440'); ell(c, tx - 28, ty - 24 + wv, 4.6, 4.6, '#4a4440'); }
    if (p.tail === 'puff') { ell(c, tx, ty - 2, 6, 6, soft(c, tx, ty - 2, 6, '#ffffff')); }
    if (p.tail === 'mane') { c.strokeStyle = p.mane; c.lineWidth = 7; c.beginPath(); c.moveTo(tx + 2, ty - 2); c.quadraticCurveTo(tx - 14, ty + Math.sin(t * 8) * 4, tx - 16, ty + 16); c.stroke(); }
    if (p.tail === 'curl') { c.strokeStyle = p.c; c.lineWidth = p.snout ? 2.5 : 4; c.beginPath(); c.arc(tx - 6, ty - 6, 6, .5, Math.PI * 1.9); c.stroke(); }
    if (p.tail === 'wag') { const a = Math.sin(t * 18) * .5; c.strokeStyle = p.c; c.lineWidth = 6; c.beginPath(); c.moveTo(tx + 2, ty); c.quadraticCurveTo(tx - 8, ty - 6, tx - 10 + Math.sin(a) * 6, ty - 16); c.stroke(); }
    c.restore();
    // far legs
    if (!st.swim) {
      leg(c, -p.bw * .5 + 3, by + p.bh * .5, p.leg + p.bh * .35, lw * .9, dark, -sw);
      leg(c, p.bw * .5 + 3, by + p.bh * .5, p.leg + p.bh * .35, lw * .9, dark, sw);
    }
    // body
    ell(c, 0, by, p.bw, p.bh, soft(c, 0, by, p.bw, p.c));
    if (p.wool) { const wr = p.bh * .46; for (let a = Math.PI * .92; a <= Math.PI * 2.09; a += Math.PI / 7) { const wx = Math.cos(a) * p.bw * .9, wy = by + Math.sin(a) * p.bh * .88; ell(c, wx, wy, wr, wr, soft(c, wx, wy, wr, p.c)); } }
    ell(c, p.bw * .2, by + p.bh * .35, p.bw * .55, p.bh * .5, mix(p.c2, p.c, .25));
    if (p.stripes) { c.strokeStyle = '#3a2416'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = -2; i <= 1; i++) { c.beginPath(); c.moveTo(i * 7, by - p.bh * .95); c.quadraticCurveTo(i * 7 - 3, by - p.bh * .4, i * 7 + 1, by - p.bh * .1); c.stroke(); } }
    if (p.rosettes) { c.strokeStyle = '#4a4440'; c.lineWidth = 1.6; for (const [dx, dy, r] of [[-.6, -.35, 3.4], [-.25, -.6, 3], [.1, -.4, 3.4], [.42, -.62, 2.6], [-.5, .1, 2.8], [.3, -.05, 2.4]]) { c.beginPath(); c.arc(p.bw * dx, by + p.bh * dy, r, .3, 5.6); c.stroke(); ell(c, p.bw * dx, by + p.bh * dy, 1, 1, '#4a4440'); } }
    if (p.spot) ell(c, -p.bw * .35, by - p.bh * .3, 6, 5, '#8a5a2e');
    if (p.bristle) { c.fillStyle = mix(p.c, '#000', .3); c.beginPath(); c.moveTo(-p.bw * .8, by - p.bh * .6); for (let i = 0; i <= 8; i++) { const xx = -p.bw * .8 + i * p.bw * .19; c.lineTo(xx, by - p.bh * (.95 + (i % 2) * .22)); } c.lineTo(p.bw * .7, by - p.bh * .6); c.closePath(); c.fill(); }
    seam(c, [-p.bw * .9, by + 2, 0, by - p.bh * .35, p.bw * .7, by + 3]);
    // near legs
    if (!st.swim) {
      leg(c, -p.bw * .55, by + p.bh * .55, p.leg + p.bh * .3, lw, lc, sw);
      leg(c, p.bw * .45, by + p.bh * .55, p.leg + p.bh * .3, lw, lc, -sw);
    }
    knot(c, hx - p.hr * .35, hy + p.hr * .8);
    // ears behind head
    const r = p.hr;
    if (p.ear === 'mouse') { ell(c, hx - r * .55, hy - r * .75, r * .55, r * .55, p.c); ell(c, hx - r * .55, hy - r * .75, r * .32, r * .32, '#f6b3c0'); ell(c, hx + r * .3, hy - r * .9, r * .5, r * .5, p.c); ell(c, hx + r * .3, hy - r * .9, r * .28, r * .28, '#f6b3c0'); }
    if (p.ear === 'long') { const w = Math.sin(t * 3) * .08; ell(c, hx - r * .35, hy - r * 1.35, r * .28, r * .85, p.c, -.25 + w); ell(c, hx - r * .35, hy - r * 1.3, r * .13, r * .6, '#f6b3c0', -.25 + w); ell(c, hx + r * .2, hy - r * 1.4, r * .28, r * .85, p.c, .1 + w); ell(c, hx + r * .2, hy - r * 1.35, r * .13, r * .6, '#f6b3c0', .1 + w); }
    if (p.ear === 'round') { ell(c, hx - r * .6, hy - r * .75, r * .32, r * .32, p.c); ell(c, hx + r * .35, hy - r * .88, r * .32, r * .32, p.c); ell(c, hx + r * .35, hy - r * .88, r * .16, r * .16, '#3a2416'); }
    if (p.ear === 'side') { ell(c, hx - r * .95, hy - r * .25, r * .42, r * .2, mix(hc, '#000', .08), -.4); }
    if (p.ear === 'point' || p.ear === 'cat') { c.fillStyle = p.c; for (const ex of [-.5, .35]) { c.beginPath(); c.moveTo(hx + r * (ex - .3), hy - r * .6); c.lineTo(hx + r * (ex + .05), hy - r * 1.35); c.lineTo(hx + r * (ex + .35), hy - r * .6); c.fill(); } if (p.ear === 'cat') { c.fillStyle = '#f6b3c0'; c.beginPath(); c.moveTo(hx + r * .15, hy - r * .7); c.lineTo(hx + r * .4, hy - r * 1.15); c.lineTo(hx + r * .6, hy - r * .7); c.fill(); } }
    if (p.ear === 'monkey') { ell(c, hx - r * .95, hy - r * .1, r * .3, r * .35, p.c); ell(c, hx - r * .95, hy - r * .1, r * .17, r * .2, p.c2); }
    if (p.horn === 'ox') { c.strokeStyle = '#f5ead2'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - r * .5, hy - r * .7); c.quadraticCurveTo(hx - r * 1.1, hy - r * 1.2, hx - r * .7, hy - r * 1.55); c.moveTo(hx + r * .3, hy - r * .8); c.quadraticCurveTo(hx + r * .9, hy - r * 1.3, hx + r * .5, hy - r * 1.65); c.stroke(); }
    if (p.horn === 'buffalo') { // wide crescent horns that sweep back
      c.lineCap = 'round'; for (const [col, w, dx] of [['#b9b0a0', 5.5, .25], ['#e8e0cf', 6, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(hx - r * (.1 + dx), hy - r * .72); c.quadraticCurveTo(hx - r * (1.5 + dx), hy - r * 1.35, hx - r * (1.75 + dx), hy - r * .35); c.stroke(); } }
    if (p.horn === 'deer') { c.strokeStyle = '#e8d2a8'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath();
      for (const dx of [-.35, .2]) { c.moveTo(hx + r * dx, hy - r * .75); c.quadraticCurveTo(hx + r * (dx - .25), hy - r * 1.4, hx + r * (dx - .05), hy - r * 1.75); c.moveTo(hx + r * (dx - .12), hy - r * 1.25); c.lineTo(hx + r * (dx + .2), hy - r * 1.45); } c.stroke(); }
    if (p.horn === 'goat') { c.strokeStyle = '#c9b48a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(hx - r * .5, hy - r * .55, r * .5, Math.PI * 1.1, Math.PI * 1.85); c.stroke(); }
    if (p.mane) { c.fillStyle = p.mane; for (let i = 0; i < 4; i++) ell(c, hx - r * .7 - i * 3, hy - r * .55 + i * 5, 5, 6, p.mane); }
    // head
    ell(c, hx, hy, r, r * .95, soft(c, hx, hy, r, hc));
    if (p.wool) for (const [ox, oy] of [[-.55, -.68], [-.15, -.86], [.25, -.78]]) { const wx = hx + r * ox, wy = hy + r * oy; ell(c, wx, wy, r * .33, r * .3, soft(c, wx, wy, r * .33, p.c)); }
    seam(c, [hx - r * .1, hy - r * .95, hx - r * .45, hy, hx - r * .1, hy + r * .9]);
    if (p.stripes) { c.strokeStyle = '#3a2416'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); // the 王 mark on the forehead
      for (const dy of [-.62, -.47, -.32]) { c.moveTo(hx + r * .05, hy + r * dy); c.lineTo(hx + r * .45, hy + r * dy); } c.moveTo(hx + r * .25, hy - r * .62); c.lineTo(hx + r * .25, hy - r * .32); c.stroke(); }
    if (p.horn === 'ram') { // thick curled horn on the side of the head, tapering as it spirals in
      const cx = hx - r * .2, cy = hy - r * .2, N = 26; c.lineCap = 'round';
      for (const [col, wk] of [['#9c7f55', 1.25], ['#d8bf92', 1]]) { c.strokeStyle = col;
        for (let i = 0; i < N; i++) { const k0 = i / N, k1 = (i + 1) / N; c.lineWidth = r * .42 * (1 - k0 * .6) * wk; c.beginPath();
          for (const k of [k0, k1]) { const a = -Math.PI * .45 - k * Math.PI * 1.75, R = r * .58 * (1 - k * .62); c[k === k0 ? 'moveTo' : 'lineTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); } c.stroke(); } }
      c.strokeStyle = 'rgba(110,80,40,.45)'; c.lineWidth = .9; for (let k = .08; k < .8; k += .12) { const a = -Math.PI * .45 - k * Math.PI * 1.75, R = r * .58 * (1 - k * .62), w = r * .2 * (1 - k * .6); c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - w), cy + Math.sin(a) * (R - w)); c.lineTo(cx + Math.cos(a) * (R + w), cy + Math.sin(a) * (R + w)); c.stroke(); } }
    if (p.rosettes) for (const [dx, dy] of [[-.1, -.65], [.15, -.75], [-.35, -.4], [.05, -.48]]) ell(c, hx + r * dx, hy + r * dy, 1.5, 1.4, '#4a4440');
    if (p.face) ell(c, hx + r * .25, hy + r * .1, r * .7, r * .72, p.c2);
    if (p.ear === 'floppy') { ell(c, hx - r * .55, hy + r * .05, r * .32, r * .62, '#9a6232', .35); }
    // muzzle
    const mx = hx + r * .62, my = hy + r * .3;
    if (p.muz === 'wide') { ell(c, mx, my, r * .55, r * .4, p.c2); ell(c, mx + r * .1, my, 1.8, 1.4, '#5a3a2a'); ell(c, mx + r * .4, my, 1.8, 1.4, '#5a3a2a'); }
    else if (p.muz === 'long') { ell(c, mx + r * .1, my + r * .05, r * .6, r * .4, p.c2, .15); ell(c, mx + r * .5, my, 1.6, 1.3, '#5a3a2a'); }
    else if (p.snout) { ell(c, mx + r * .1, my - r * .05, r * .36, r * .3, mix(p.c, '#c0506a', .3)); ell(c, mx + r * .02, my - r * .05, 1.6, 2.2, '#8a3a4a'); ell(c, mx + r * .22, my - r * .05, 1.6, 2.2, '#8a3a4a'); }
    else { ell(c, mx, my, r * .38, r * .3, p.c2); ell(c, mx + r * .3, my - r * .12, 2.4, 1.9, p.nose || '#3a2416'); }
    if (p.tusk) { c.strokeStyle = '#fff6e6'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx + r * .2, my + r * .12); c.quadraticCurveTo(mx + r * .38, my - r * .05, mx + r * .32, my - r * .28); c.stroke(); }
    if (p.beard) { c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(mx - 2, my + r * .3); c.lineTo(mx + 3, my + r * .95); c.lineTo(mx + 6, my + r * .3); c.fill(); }
    if (p.nose || p.ear === 'cat') { c.strokeStyle = 'rgba(40,20,20,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(mx + r * .2, my); c.lineTo(mx + r * .9, my - 3); c.moveTo(mx + r * .2, my + 2); c.lineTo(mx + r * .9, my + 4); c.stroke(); }
    eye(c, hx + r * .35, hy - r * .12, Math.max(2.2, r * .16), st.blink);
    cheek(c, hx + r * .2, hy + r * .42, r * .22);
  }

  // The Snake: one smooth body that tapers to a thin tail and slithers in S-curves, with a raised head.
  function snake(c, p, t, st) {
    const w = st.run ? t * 9 : t * 1.2, N = 20, pts = [];
    for (let i = 0; i <= N; i++) { const k = i / N, x = 10 - (1 - k) * 50 * (p.len || 1); pts.push([x, -7 - Math.sin(k * Math.PI * 2.2 - w) * 4.5 * (1 - k * .3) - (k > .8 ? (k - .8) * 40 : 0)]); }
    const wd = k => 2.5 + 11 * Math.pow(k, .6), dark = mix(p.c, '#000000', .25);
    c.lineCap = 'round';
    for (const [col, ws, off] of [[dark, 1, .6], [p.c, .84, 0]]) for (let i = 0; i < N; i++) { const k = (i + .5) / N; c.strokeStyle = col; c.lineWidth = wd(k) * ws; c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + off); c.lineTo(pts[i + 1][0], pts[i + 1][1] + off); c.stroke(); }
    for (let i = 1; i < N; i++) { const k = (i + .5) / N; c.strokeStyle = p.c2; c.lineWidth = wd(k) * .3; c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + wd(k) * .28); c.lineTo(pts[i + 1][0], pts[i + 1][1] + wd(k) * .28); c.stroke(); }
    c.fillStyle = mix(p.c, '#1f5a1a', .45); for (let i = 3; i < N - 1; i += 2) { const [x, y] = pts[i], r = wd(i / N) * .22; c.beginPath(); c.moveTo(x - r, y - r * .6); c.lineTo(x, y - r * 1.6); c.lineTo(x + r, y - r * .6); c.lineTo(x, y + r * .3); c.closePath(); c.fill(); }
    const [nx, ny] = pts[N], hx = nx + 7, hy = ny - 6;
    ell(c, hx, hy, 12.5, 10, soft(c, hx, hy, 12.5, p.c));
    ell(c, hx + 4, hy + 4.5, 8, 3.8, p.c2);
    if (Math.sin(t * 4) > .4) { c.strokeStyle = '#e02a3a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + 11, hy + 3); c.lineTo(hx + 18, hy + 3); c.lineTo(hx + 21, hy); c.moveTo(hx + 18, hy + 3); c.lineTo(hx + 21, hy + 6); c.stroke(); }
    ell(c, hx + 10, hy - 1, 1.1, .9, '#1d3a16');
    eye(c, hx + 4, hy - 3, 2.6, st.blink); cheek(c, hx + 2, hy + 4, 3);
    knot(c, nx - 6, ny + 7);
  }

  // A Chinese long dragon: one long tapering body that waves up and down, a spiky ridge along the back,
  // a pale scaled belly, four clawed legs, antler horns, a flowing mane, a long snout and whiskers.
  function dragon(c, p, t, st, naga) {
    const w = st.run ? t * 7 : t * 2, N = 26, pts = [];
    for (let i = 0; i <= N; i++) { const k = i / N, x = 6 - (1 - k) * 76 * (p.len || 1);
      pts.push([x, -26 - Math.sin(k * Math.PI * 2.1 + w) * 13 * (1 - k * .5) - k * 8]); }
    const wd = k => 3.5 + 12 * Math.pow(k, .7);       // thickness: thin tail, thick chest
    const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dy / L, -dx / L]; };
    const dark = mix(p.c, '#000', .25), ridge = '#ff9a2a';
    // back ridge: spikes along the top edge
    c.fillStyle = ridge;
    for (let i = 2; i < N - 1; i += 2) { const k = i / N, [x, y] = pts[i], [nx, ny] = nrm(i), r = wd(k) / 2, h = 4 + k * 6;
      const bx = x - nx * r * .8, by = y - ny * r * .8;
      c.beginPath(); c.moveTo(bx - 3, by + 1); c.lineTo(bx - nx * h - 2, by - ny * h); c.lineTo(bx + 3, by); c.fill(); }
    // far legs behind the body
    const legAt = (i, far) => { const [x, y] = pts[i], k = i / N, sw = Math.sin(w * 1.6 + i + (far ? 2 : 0)) * 5, fx = x + sw + (far ? -4 : 0), fy = Math.min(-1, y + wd(k) / 2 + 12);
      c.strokeStyle = far ? dark : mix(p.c, '#000', .1); c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + (far ? -3 : 0), y + 2); c.quadraticCurveTo(x - 4 + sw, y + wd(k) / 2 + 4, fx, fy); c.stroke();
      c.strokeStyle = '#fff3c4'; c.lineWidth = 1.6; c.beginPath();
      for (const a of [-.5, 0, .5]) { c.moveTo(fx, fy); c.lineTo(fx + 4 + Math.cos(a) * 3, fy + 1.5 + Math.sin(a) * 3); } c.stroke(); };
    if (!naga) { legAt(10, true); legAt(22, true); }
    // body: stroked in short pieces so it tapers, then a belly stripe with scale lines
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, ws, off] of [[dark, 1, .6], [p.c, .86, 0]])
      for (let i = 0; i < N; i++) { const k = (i + .5) / N; c.strokeStyle = col; c.lineWidth = wd(k) * ws;
        c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + off); c.lineTo(pts[i + 1][0], pts[i + 1][1] + off); c.stroke(); }
    c.strokeStyle = mix(p.c, '#fff', .28); for (let i = 2; i < N; i++) { const k = (i + .5) / N, [nx, ny] = nrm(i); c.lineWidth = wd(k) * .18;
      c.beginPath(); c.moveTo(pts[i][0] - nx * wd(k) * .2, pts[i][1] - ny * wd(k) * .2); c.lineTo(pts[i + 1][0] - nx * wd(k) * .2, pts[i + 1][1] - ny * wd(k) * .2); c.stroke(); }
    for (let i = 1; i < N; i++) { const k = (i + .5) / N, [nx, ny] = nrm(i), r = wd(k) * .3;
      c.strokeStyle = p.c2; c.lineWidth = wd(k) * .3; c.beginPath(); c.moveTo(pts[i][0] + nx * r, pts[i][1] + ny * r); c.lineTo(pts[i + 1][0] + nx * r, pts[i + 1][1] + ny * r); c.stroke();
      if (i % 2 === 0) { c.strokeStyle = 'rgba(170,110,20,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(pts[i][0] + nx * r * .3, pts[i][1] + ny * r * .3); c.lineTo(pts[i][0] + nx * r * 1.6, pts[i][1] + ny * r * 1.6); c.stroke(); } }
    // scale dots on the back
    c.fillStyle = mix(p.c, '#000', .18); for (let i = 3; i < N; i += 2) { const [x, y] = pts[i], [nx, ny] = nrm(i), r = wd(i / N) * .18; ell(c, x - nx * r, y - ny * r, wd(i / N) * .11, wd(i / N) * .08, c.fillStyle); }
    // flame-like tail tuft
    const [tx, ty] = pts[0]; for (const [col, sz] of [['#ff7a1a', 1], ['#ffd24a', .62]]) { c.fillStyle = col; c.beginPath(); c.moveTo(tx + 3, ty);
      c.quadraticCurveTo(tx - 10 * sz, ty - 12 * sz, tx - 15 * sz, ty - 4 * sz + Math.sin(t * 6) * 2); c.quadraticCurveTo(tx - 8 * sz, ty - 1, tx - 16 * sz, ty + 7 * sz); c.quadraticCurveTo(tx - 6 * sz, ty + 8 * sz, tx + 3, ty + 2); c.fill(); }
    if (!naga) { legAt(8, false); legAt(20, false); }
    // head on the end of the neck
    const [nx0, ny0] = pts[N], hx = nx0 + 8, hy = ny0 - 8 - Math.sin(w + 1) * 2;
    if (naga) return nagaHead(c, p, t, st, hx, hy, nx0, ny0);
    // mane: gold flame tufts streaming back from the head
    for (let i = 0; i < 4; i++) { const a = 2.45 + i * .42, L = 16 + (i % 2) * 4, fl = Math.sin(t * 5 + i) * 2, cx = hx - 2, cy = hy - 1;
      const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * .85 + fl;
      c.fillStyle = i % 2 ? '#ffb02a' : '#ffd24a'; c.beginPath(); c.moveTo(cx + Math.cos(a - .45) * 8, cy + Math.sin(a - .45) * 8);
      c.quadraticCurveTo(cx + Math.cos(a - .25) * L * .8, cy + Math.sin(a - .25) * L * .8, ex, ey);
      c.quadraticCurveTo(cx + Math.cos(a + .3) * L * .75, cy + Math.sin(a + .3) * L * .7, cx + Math.cos(a + .45) * 8, cy + Math.sin(a + .45) * 8); c.fill(); }
    // antler horns
    c.strokeStyle = '#f3d27a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
    for (const [bx, lean] of [[-5, -1.15], [1, -.95]]) { const ex = hx + bx + Math.cos(lean - 1.2) * 4, tx2 = hx + bx - 9, ty2 = hy - 26;
      c.moveTo(hx + bx, hy - 9); c.quadraticCurveTo(ex - 6, hy - 18, tx2, ty2);
      c.moveTo(hx + bx - 4, hy - 17); c.lineTo(hx + bx + 3, hy - 22); } c.stroke();
    // skull and long snout
    ell(c, hx, hy, 13, 11.5, soft(c, hx, hy, 13, p.c));
    ell(c, hx + 14, hy + 3, 11, 7, soft(c, hx + 14, hy + 3, 11, p.c), .08);
    ell(c, hx + 15, hy + 7, 9.5, 3.6, mix(p.c2, '#fff', .25), .08);             // pale jaw
    ell(c, hx + 23, hy - 1, 3.6, 3.2, mix(p.c, '#fff', .12));                 // nose bulb
    ell(c, hx + 24, hy - 1.3, 1.3, 1, '#5a1a10');
    c.strokeStyle = '#5a1a10'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hx + 8, hy + 5); c.quadraticCurveTo(hx + 17, hy + 6.5, hx + 24, hy + 4); c.stroke();
    c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(hx + 19, hy + 5.4); c.lineTo(hx + 20.2, hy + 8.4); c.lineTo(hx + 21.4, hy + 5.2); c.fill();
    // eyebrow ridge and beard
    c.strokeStyle = '#ffd24a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx, hy - 7); c.quadraticCurveTo(hx + 6, hy - 11, hx + 11, hy - 7); c.stroke();
    c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(hx + 4, hy + 10); c.quadraticCurveTo(hx + 6, hy + 19 + Math.sin(t * 4) * 1.5, hx + 1, hy + 21); c.quadraticCurveTo(hx + 9, hy + 18, hx + 11, hy + 10); c.fill();
    // long whiskers
    c.strokeStyle = '#ffd24a'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(hx + 23, hy + 1); c.bezierCurveTo(hx + 32, hy - 2, hx + 34, hy + 10 + Math.sin(t * 5) * 4, hx + 42, hy + 8 + Math.sin(t * 5 + .6) * 4);
    c.moveTo(hx + 22, hy + 2); c.bezierCurveTo(hx + 28, hy + 10, hx + 24, hy + 20, hx + 32, hy + 24 + Math.sin(t * 5 + 1.4) * 3); c.stroke();
    eye(c, hx + 5, hy - 3, 3, st.blink); cheek(c, hx + 6, hy + 4, 2.8);
    knot(c, nx0 - 4, ny0 + 9);
  }

  // The Naga's head: a tall gold crest of pointed flames (like the kranok flame pattern), a long snout and fangs.
  function nagaHead(c, p, t, st, hx, hy, nx0, ny0) {
    for (let i = 0; i < 5; i++) { const a = -2.5 + i * .42, L = 22 - Math.abs(i - 2) * 3, fl = Math.sin(t * 4 + i) * 1.5;
      for (const [col, k] of [['#e8a020', 1], ['#ffd24a', .7]]) { c.fillStyle = col; c.beginPath(); c.moveTo(hx - 6 + Math.cos(a - .3) * 7, hy - 2 + Math.sin(a - .3) * 7);
        c.quadraticCurveTo(hx - 6 + Math.cos(a) * L * k * .7 - 2, hy - 2 + Math.sin(a) * L * k * .7, hx - 6 + Math.cos(a) * L * k + fl, hy - 2 + Math.sin(a) * L * k);
        c.quadraticCurveTo(hx - 6 + Math.cos(a + .3) * L * k * .5, hy - 2 + Math.sin(a + .3) * L * k * .5, hx - 6 + Math.cos(a + .3) * 7, hy - 2 + Math.sin(a + .3) * 7); c.fill(); } }
    ell(c, hx, hy, 13, 11.5, soft(c, hx, hy, 13, p.c));
    ell(c, hx + 14, hy + 3, 11, 7, soft(c, hx + 14, hy + 3, 11, p.c), .08);
    ell(c, hx + 15, hy + 7, 9.5, 3.6, mix(p.c2, '#ffffff', .25), .08);
    ell(c, hx + 23, hy - 1, 3.4, 3, mix(p.c, '#ffffff', .12)); ell(c, hx + 24, hy - 1.3, 1.3, 1, '#143a28');
    c.strokeStyle = '#143a28'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hx + 8, hy + 5); c.quadraticCurveTo(hx + 17, hy + 6.5, hx + 24, hy + 4); c.stroke();
    c.fillStyle = '#fffaf0'; for (const fx of [14, 20]) { c.beginPath(); c.moveTo(fx + hx - 1.2, hy + 5.4); c.lineTo(fx + hx, hy + 8.6); c.lineTo(fx + hx + 1.2, hy + 5.2); c.fill(); }
    c.strokeStyle = '#ffd24a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx, hy - 7); c.quadraticCurveTo(hx + 6, hy - 11, hx + 11, hy - 7); c.stroke();
    eye(c, hx + 5, hy - 3, 3, st.blink); cheek(c, hx + 6, hy + 4, 2.8);
    knot(c, nx0 - 4, ny0 + 9);
  }

  function rooster(c, p, t, st, hen, monal) {
    const ph = st.run ? t * 16 : 0, bob = st.run ? -Math.abs(Math.sin(ph)) * 2 : 0;
    c.strokeStyle = '#f0b429'; c.lineWidth = 3; c.lineCap = 'round';
    for (const s of [1, -1]) { c.beginPath(); c.moveTo(-2 + s * 3, -12 + bob); c.lineTo(-2 + s * 3 + Math.sin(ph) * s * 5, 0); c.stroke(); }
    const fan = monal ? ['#c8561e', '#e8782a', '#d0662a'] : hen ? ['#7a4a22', '#5a3418', '#7a4a22'] : ['#1f5a46', '#2b3f8a', '#c2412a', '#1f5a46'];
    if (monal) fan.forEach((f, i) => ell(c, -15, -24 + bob, 6, 11, f, -1.45 + i * .3)); else fan.forEach((f, i) => hen ? ell(c, -15, -26 + bob, 5, 9, f, -1.3 + i * .35) : ell(c, -16, -30 + bob, 6, 16, f, -1.1 + i * .3));
    const by = -24 + bob;
    ell(c, 0, by, 16, 14, soft(c, 0, by, 16, monal ? '#5a3a8a' : hen ? p.c : '#f6c35a'));
    ell(c, -2, by + 2, 10, 7, soft(c, -2, by + 2, 10, monal ? '#2f8a6a' : hen ? '#8e5a2c' : '#e8542b'), -.2);
    if (monal) { ell(c, -6, by - 7, 6, 3.5, '#ffffff', -.2); ell(c, 4, by + 8, 9, 5, '#1d1a2a'); }
    if (hen) { c.strokeStyle = 'rgba(90,50,20,.5)'; c.lineWidth = 1; for (const [dx, dy] of [[-8, -6], [-3, -9], [3, -7], [6, 4], [-10, 6]]) { c.beginPath(); c.arc(dx, by + dy, 2.2, .2, 2.9); c.stroke(); } }
    seam(c, [-12, by + 4, 0, by - 6, 12, by + 4]);
    const hx = 11, hy = by - 16;
    ell(c, hx, hy, 11, 11, soft(c, hx, hy, 11, monal ? '#2f9a6a' : hen ? mix(p.c, '#ffffff', .15) : p.c));
    if (monal) { c.strokeStyle = '#2f9a6a'; c.lineWidth = 1.4; for (const a of [-.5, -.2, .1, .4]) { c.beginPath(); c.moveTo(hx - 2, hy - 9); c.lineTo(hx - 2 + Math.sin(a) * 10, hy - 18 - Math.cos(a) * 2); c.stroke(); ell(c, hx - 2 + Math.sin(a) * 10, hy - 19 - Math.cos(a) * 2, 2.2, 2.2, '#3a7ae0'); } ell(c, hx + 3, hy - 3, 4.4, 4.4, '#4aa0f0'); } // crest of spoon-tipped feathers, blue eye ring
    else if (hen) for (let i = 0; i < 2; i++) ell(c, hx - 1 + i * 4, hy - 11, 3, 3.4, '#e0262e');
    else for (let i = 0; i < 3; i++) ell(c, hx - 5 + i * 5, hy - 12, 4, 5, '#e0262e');
    c.fillStyle = '#f0b429'; c.beginPath(); c.moveTo(hx + 9, hy - 2); c.lineTo(hx + 17, hy + 1); c.lineTo(hx + 9, hy + 4); c.fill();
    if (!monal) ell(c, hx + 8, hy + 8, hen ? 2 : 3, hen ? 2.6 : 4, '#e0262e');
    eye(c, hx + 3, hy - 3, 2.4, st.blink); cheek(c, hx + 1, hy + 4, 3);
    knot(c, hx - 8, hy + 10);
  }

  // The Snail: a soft body that ripples along, eye stalks, and a big spiral shell.
  function chick(c, t, st) { // the baby Rooster
    const ph = st.run ? t * 16 : 0, b = st.run ? -Math.abs(Math.sin(ph)) * 2 : 0;
    c.strokeStyle = '#f0902a'; c.lineWidth = 3; c.lineCap = 'round'; for (const s of [1, -1]) { c.beginPath(); c.moveTo(s * 4, -6 + b); c.lineTo(s * 4 + Math.sin(ph) * s * 4, 0); c.lineTo(s * 4 + Math.sin(ph) * s * 4 + 4, 0); c.stroke(); }
    ell(c, -13, -17 + b, 5, 4, '#ffcf3a', .5); ell(c, 0, -15 + b, 14, 12, soft(c, 0, -15 + b, 14, '#ffd84a')); ell(c, -3, -14 + b, 7, 5, '#f7b92a', -.3 + (st.air ? -.9 : 0));
    ell(c, 5, -39 + b, 2.4, 3.4, '#e8323a', -.3); ell(c, 9, -39 + b, 2.4, 3.2, '#e8323a', .3); ell(c, 7, -29 + b, 11.5, 11, soft(c, 7, -29 + b, 11.5, '#ffdf5a'));
    c.fillStyle = '#f0902a'; c.beginPath(); c.moveTo(17, -31 + b); c.lineTo(25, -28 + b); c.lineTo(17, -25 + b); c.fill(); knot(c, 3, -17 + b);
    eye(c, 11, -31 + b, 2.7, st.blink); cheek(c, 9, -25 + b, 3);
  }
  function snail(c, p, t, st) {
    const w = st.run ? t * 8 : t * 1.5, str = st.run ? Math.sin(w) * 2.5 : 0;
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-30, -9, -18, -10); c.lineTo(14 + str, -12); c.quadraticCurveTo(26 + str, -14, 28 + str, -4); c.quadraticCurveTo(28 + str, 0, 20, 0); c.closePath();
    c.fillStyle = soft(c, 0, -6, 26, p.c); c.fill();
    ell(c, 0, -2, 22, 2.4, mix(p.c, '#000', .12));
    // eye stalks
    c.strokeStyle = p.c; c.lineWidth = 3.2; c.lineCap = 'round';
    for (const [bx, ex, ey] of [[20, 24, -30], [24, 32, -27]]) { const wb = Math.sin(t * 3 + bx) * 1.6; c.beginPath(); c.moveTo(bx + str, -11); c.quadraticCurveTo(bx + str + 1, -20, ex + str + wb, ey); c.stroke(); ell(c, ex + str + wb, ey, 3.2, 3.2, p.c); eye(c, ex + str + wb + .6, ey, 2, st.blink); }
    c.strokeStyle = p.c; c.lineWidth = 2; c.beginPath(); c.moveTo(27 + str, -9); c.lineTo(31 + str, -6); c.stroke();
    cheek(c, 22 + str, -6, 2.6);
    // shell
    const sx = -4, sy = -24, R = 18;
    ell(c, sx, sy, R, R * .95, soft(c, sx, sy, R, p.shell));
    c.strokeStyle = mix(p.shell, '#000', .3); c.lineWidth = 2.4; c.beginPath();
    for (let k = 0; k <= 1; k += .02) { const a = -Math.PI / 2 + k * Math.PI * 3.6, rr = R * .82 * (1 - k * .85); c[k ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } c.stroke();
    c.strokeStyle = 'rgba(255,240,200,.6)'; c.lineWidth = 1.4; c.beginPath(); c.arc(sx - 4, sy - 6, R * .55, 3.6, 4.6); c.stroke();
    knot(c, -4, -6);
  }
  // The Bactrian Camel of the Kazakh steppe: two humps, long legs, a long curved neck and shaggy wool.
  function camel(c, p, t, st) {
    const ph = st.run ? t * 11 : 0, sw = Math.sin(ph) * .45, bob = st.run ? -Math.abs(Math.sin(ph)) * 2 : 0;
    const L = 30, by = -L - 12 + bob, dark = mix(p.c, '#000', .2), lw = 7;
    // tail
    c.strokeStyle = p.c; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, by - 2); c.quadraticCurveTo(-32, by + 6, -31, by + 16); c.stroke(); ell(c, -31, by + 18, 3, 4, '#6a4a2a');
    // far legs
    leg(c, -14, by + 6, L, lw * .9, dark, -sw); leg(c, 16, by + 6, L, lw * .9, dark, sw);
    // body and two humps
    ell(c, 0, by, 28, 14, soft(c, 0, by, 28, p.c));
    for (const hx of [-11, 9]) { ell(c, hx, by - 14, 10, 11, soft(c, hx, by - 14, 10, p.c)); ell(c, hx - 1, by - 23, 7, 4, '#9a7244'); }
    ell(c, 3, by + 6, 18, 6, mix(p.c2, p.c, .3));
    c.fillStyle = '#9a7244'; for (let i = 0; i < 6; i++) ell(c, -4 + i * 4, by + 12, 3, 4, '#9a7244'); // shaggy belly wool
    seam(c, [-24, by + 2, 0, by - 4, 24, by + 2]);
    // near legs, with knobbly knees and wide padded feet
    for (const [lx, a] of [[-18, sw], [12, -sw]]) { leg(c, lx, by + 8, L, lw, p.c, a); }
    // neck curving up and forward
    const nx = 22, ny = by - 4, hx = 44, hy = by - 40 + bob * .5;
    c.strokeStyle = p.c; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(nx, ny); c.bezierCurveTo(nx + 16, ny - 2, hx - 14, hy + 22, hx - 4, hy + 4); c.stroke();
    c.strokeStyle = '#9a7244'; c.lineWidth = 6; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(nx + 4, ny + 5); c.bezierCurveTo(nx + 16, ny + 4, hx - 16, hy + 26, hx - 8, hy + 10); c.stroke(); c.setLineDash([]);
    // head
    ell(c, hx - 6, hy - 6, 3, 5, mix(p.c, '#000', .15), -.3); // ear
    ell(c, hx, hy, 11, 8.5, soft(c, hx, hy, 11, p.c));
    ell(c, hx + 9, hy + 3, 7, 6, p.c2);
    c.strokeStyle = '#5a3a2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx + 10, hy + 5); c.quadraticCurveTo(hx + 13, hy + 7, hx + 16, hy + 5); c.stroke();
    ell(c, hx + 13, hy, 1.4, 1, '#5a3a2a');
    ell(c, hx - 4, hy - 7, 6, 3, '#9a7244'); // forelock
    eye(c, hx + 3, hy - 2, 2.5, st.blink); c.strokeStyle = '#3a2416'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx, hy - 5); c.lineTo(hx + 6, hy - 5.5); c.stroke();
    cheek(c, hx + 4, hy + 4, 2.6);
    knot(c, nx + 2, ny + 8);
  }

  // The Garuda of the Tamu cycle, drawn as a great golden eagle with spread wings (not as the Hindu-Buddhist deity).
  function garuda(c, p, t, st) {
    const fl = st.run ? Math.sin(t * 10) : Math.sin(t * 2) * .3, by = -30;
    c.strokeStyle = '#f0b429'; c.lineWidth = 3.4; c.lineCap = 'round'; for (const s2 of [1, -1]) { c.beginPath(); c.moveTo(-2 + s2 * 4, by + 12); c.lineTo(-2 + s2 * 4, 0); c.stroke(); c.beginPath(); c.moveTo(-2 + s2 * 4, 0); c.lineTo(3 + s2 * 4, 1); c.stroke(); }
    // far wing
    c.fillStyle = mix(p.c, '#000000', .25); c.beginPath(); c.moveTo(-4, by - 4); c.quadraticCurveTo(-26, by - 30 - fl * 10, -46, by - 22 - fl * 14); c.lineTo(-38, by - 12 - fl * 8); c.lineTo(-44, by - 6 - fl * 6); c.lineTo(-30, by - 2); c.closePath(); c.fill();
    // tail
    c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(-14, by + 4); c.lineTo(-30, by + 14); c.lineTo(-26, by + 18); c.lineTo(-10, by + 8); c.fill();
    ell(c, 0, by, 17, 14, soft(c, 0, by, 17, p.c));
    ell(c, 3, by + 4, 10, 8, mix(p.c2, p.c, .4));
    for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(70,40,20,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(-4 + i * 4, by + 2 + (i % 2) * 3, 2.4, .3, 2.8); c.stroke(); }
    // near wing, golden-edged
    c.fillStyle = p.c; c.beginPath(); c.moveTo(-2, by - 6); c.quadraticCurveTo(-16, by - 38 - fl * 12, -40, by - 36 - fl * 16); c.lineTo(-30, by - 26 - fl * 10); c.lineTo(-38, by - 20 - fl * 9); c.lineTo(-26, by - 14 - fl * 5); c.lineTo(-30, by - 8); c.lineTo(-10, by + 2); c.closePath(); c.fill();
    c.strokeStyle = p.c2; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, by - 6); c.quadraticCurveTo(-16, by - 38 - fl * 12, -40, by - 36 - fl * 16); c.stroke();
    const hx = 12, hy = by - 14;
    ell(c, hx, hy, 10, 9.5, soft(c, hx, hy, 10, '#f4ead4')); // pale head, like a Himalayan eagle
    c.fillStyle = '#f2c24a'; c.beginPath(); c.moveTo(hx + 7, hy - 2); c.quadraticCurveTo(hx + 18, hy - 2, hx + 16, hy + 7); c.lineTo(hx + 12, hy + 4); c.lineTo(hx + 7, hy + 4); c.closePath(); c.fill(); // hooked beak
    c.strokeStyle = '#7a4a22'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx - 2, hy - 7); c.lineTo(hx + 7, hy - 5); c.stroke(); // brow
    eye(c, hx + 3, hy - 2, 2.5, st.blink); cheek(c, hx + 2, hy + 4, 2.6);
    knot(c, hx - 8, hy + 12);
  }
  // The Asian Elephant: a big round body, a domed head with smaller ears, a swinging trunk and short tusks.
  function elephant(c, p, t, st) {
    const ph = st.run ? t * 10 : 0, sw = Math.sin(ph) * .4, bob = st.run ? -Math.abs(Math.sin(ph)) * 2 : 0;
    const L = 16, by = -L - 18 + bob, dark = mix(p.c, '#000000', .2), lw = 10;
    c.strokeStyle = p.c; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-28, by - 4); c.quadraticCurveTo(-34, by + 4, -33, by + 12); c.stroke(); ell(c, -33, by + 14, 2.5, 3.5, '#4a4a52');
    if (!st.swim) { leg(c, -16, by + 8, L + 6, lw * .9, dark, -sw); leg(c, 14, by + 8, L + 6, lw * .9, dark, sw); }
    ell(c, 0, by, 30, 20, soft(c, 0, by, 30, p.c));
    ell(c, 2, by + 9, 20, 8, mix(p.c2, p.c, .4));
    seam(c, [-26, by + 2, 0, by - 8, 24, by + 2]);
    // a red and gold saddle cloth, as on elephants in Lanna festivals
    c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(-14, by - 18); c.lineTo(10, by - 19); c.lineTo(12, by + 2); c.lineTo(-16, by + 2); c.closePath(); c.fill();
    c.fillStyle = '#ffd24a'; c.fillRect(-16, by - 1, 28, 3); for (let i = 0; i < 4; i++) ell(c, -12 + i * 7, by - 9, 1.6, 1.6, '#ffd24a');
    if (!st.swim) for (const [lx, a] of [[-20, sw], [12, -sw]]) { leg(c, lx, by + 10, L + 6, lw, p.c, a); }
    const hx = 30, hy = by - 8 + bob * .3;
    ell(c, hx - 8, hy + 2, 10, 13, mix(p.c, '#000000', .1)); ell(c, hx - 8, hy + 2, 6.5, 9, '#d8a0a8'); // ear
    ell(c, hx, hy, 15, 14, soft(c, hx, hy, 15, p.c)); ell(c, hx + 1, hy - 12, 9, 5, p.c); // domed head
    const tw = Math.sin(t * 3) * 4;
    c.strokeStyle = p.c; c.lineWidth = 8; c.beginPath(); c.moveTo(hx + 10, hy + 4); c.bezierCurveTo(hx + 18, hy + 10, hx + 20, hy + 22, hx + 16 + tw, hy + 30); c.stroke(); // trunk
    c.lineWidth = 5.5; c.beginPath(); c.moveTo(hx + 16 + tw, hy + 30); c.lineTo(hx + 19 + tw, hy + 33); c.stroke();
    c.strokeStyle = 'rgba(60,60,70,.35)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { const y = hy + 6 + k * 4.4; c.beginPath(); c.moveTo(hx + 13 + k * .9, y); c.lineTo(hx + 19 + k * .6, y + 1); c.stroke(); }
    c.strokeStyle = '#fff6e6'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + 9, hy + 10); c.quadraticCurveTo(hx + 14, hy + 16, hx + 19, hy + 14); c.stroke(); // tusk
    eye(c, hx + 5, hy - 2, 2.6, st.blink); cheek(c, hx + 6, hy + 6, 3);
    knot(c, hx - 12, hy + 14);
  }

  function draw(c, id, x, y, t, st = {}) {
    LOOK = st.look || null; // an unlocked charm, worn in place of the telling's own
    const vid = st.form ? st.form : id === 'goat' && typeof YANG !== 'undefined' && (typeof TELL === 'undefined' || TELL.T.yang !== false) ? YANG.form : id;
    const toy = st.young !== undefined; // for js/raise.js: 1 is a baby, 0 is grown up. Always drawn, never painted, so that it can grow.
    const ext = !toy && typeof ASSETS !== 'undefined' && ASSETS.sprite(vid, animOf(t, st));
    if (ext) { drawExt(c, ext, vid, x, y, t, st); return; }
    if (!st.key && !toy && typeof ASSETS !== 'undefined' && ASSETS.waiting(vid)) return; // still loading: nothing yet. Runners in a race (key) are always drawn.
    const p0 = P[vid]; if (!p0) return; const yg = st.young || 0, y1 = v => 1 + (v - 1) * yg, p = yg ? { ...p0, hr: (p0.hr || 0) * y1(1.12), bw: (p0.bw || 0) * y1(.68), bh: (p0.bh || 0) * y1(.8), leg: (p0.leg || 0) * y1(.62), len: y1(.6) } : p0;
    let sx = p.s, sy = p.s;
    if (st.air) { const k = Math.max(-.12, Math.min(.12, -(st.vy || 0) / 2500)); sx *= 1 - k * .6; sy *= 1 + k; }
    if (st.flip) sx = -sx;
    // Draw the toy into a scratch canvas, then stamp a dark silhouette around it as a cartoon outline,
    // so every animal reads clearly against any background.
    const m = c.getTransform(), ps = Math.min(toy ? 4 : 2, Math.max(.5, Math.hypot(m.a, m.b))); // at most 2x detail: sharper than that is not visible at the usual size
    // Runners in a race pass a key. Their finished picture (body + outline) is kept and redrawn only when the
    // pose changes (24 times a second, like cartoon animation), instead of being rebuilt every frame.
    const ow = st.thin ? 1.4 : 2.3, pad = Math.ceil(3 * ps);
    let ce = null, sig = '';
    if (st.key) {
      sig = vid + '|' + Math.floor(t * 24) + '|' + (st.run ? 1 : 0) + (st.swim ? 1 : 0) + (st.air ? 1 : 0) + (st.blink ? 1 : 0) + (st.sleep ? 1 : 0) + (st.flip ? 1 : 0) + (st.thin ? 1 : 0) + '|' + Math.round((st.vy || 0) / 250) + '|' + LOOK + '|' + ps.toFixed(2) + '|' + (typeof TELL !== 'undefined' ? TELL.id : '');
      ce = CACHE.get(st.key);
      if (ce && ce.sig === sig) {
        c.save(); c.translate(x, y); if (st.el && EL_LOOK[st.el]) aura(c, st.el, p, t, ce.flip);
        c.drawImage(ce.cv, 0, 0, ce.w, ce.h, -100 - pad / ps, -130 - pad / ps, ce.w / ps, ce.h / ps);
        if (st.el && EL_LOOK[st.el]) badge(c, st.el, p, t, ce.flip); c.restore(); return;
      }
    }
    const BX = 100, BT = 130, BB = 40, Wd = Math.ceil(BX * 2 * ps), Ht = Math.ceil((BT + BB) * ps);
    if (OC.width < Wd || OC.height < Ht) { OC.width = SC.width = Math.max(OC.width, Wd); OC.height = SC.height = Math.max(OC.height, Ht); }
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, Wd + 2, Ht + 2);
    oc.setTransform(ps * sx, 0, 0, ps * sy, BX * ps, BT * ps);
    const v = PSEL(id);
    if (v === 'snake') snake(oc, p, t, st); else if (v === 'dragon') dragon(oc, p, t, st); else if (v === 'naga') dragon(oc, p, t, st, true); else if (v === 'rooster' && yg > .7) chick(oc, t, st); else if (v === 'rooster') rooster(oc, p, t, st); else if (v === 'hen') rooster(oc, p, t, st, true); else if (v === 'bird') rooster(oc, p, t, st, false, true); else if (v === 'snail') snail(oc, p, t, st); else if (v === 'camel') camel(oc, p, t, st); else if (v === 'elephant') elephant(oc, p, t, st); else if (v === 'garuda') garuda(oc, p, t, st); else quad(oc, p, id, t, st);
    sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'copy'; sc.drawImage(OC, 0, 0);
    sc.globalCompositeOperation = 'source-in'; sc.fillStyle = OUTLINE; sc.fillRect(0, 0, Wd, Ht); sc.globalCompositeOperation = 'source-over';
    c.save(); c.translate(x, y);
    if (st.el && EL_LOOK[st.el]) aura(c, st.el, p, t, sx < 0);
    const sw = Wd / ps, sh = Ht / ps;
    if (st.key) { // build the finished picture once, then draw it
      if (!ce) { ce = { cv: document.createElement('canvas') }; CACHE.set(st.key, ce); if (CACHE.size > 64) CACHE.delete(CACHE.keys().next().value); }
      const w = Wd + pad * 2, h = Ht + pad * 2; if (ce.cv.width < w || ce.cv.height < h) { ce.cv.width = w; ce.cv.height = h; }
      const k = ce.cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, ce.cv.width, ce.cv.height);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.drawImage(SC, 0, 0, Wd, Ht, pad + Math.cos(a) * ow * ps, pad + Math.sin(a) * ow * ps, Wd, Ht); }
      k.drawImage(OC, 0, 0, Wd, Ht, pad, pad, Wd, Ht);
      ce.sig = sig; ce.w = w; ce.h = h; ce.flip = sx < 0;
      c.drawImage(ce.cv, 0, 0, w, h, -BX - pad / ps, -BT - pad / ps, w / ps, h / ps);
    } else {
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.drawImage(SC, 0, 0, Wd, Ht, -BX + Math.cos(a) * ow, -BT + Math.sin(a) * ow, sw, sh); }
      c.drawImage(OC, 0, 0, Wd, Ht, -BX, -BT, sw, sh);
    }
    if (st.el && EL_LOOK[st.el]) badge(c, st.el, p, t, sx < 0);
    c.restore();
  }
  // Height of the animal's back above its feet, for riders.
  const back = id => ({ ox: 40, buffalo: 40, horse: 4, dragon: 34, naga: 30, camel: 66, snail: 40, elephant: 52 }[id] || 26) * (P[id] ? P[id].s : 1);
  function portrait(cv, id, el, look) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cv.width = (r.width || 96) * d; cv.height = (r.height || 96) * d;
    const c = cv.getContext('2d'); c.scale(d * (r.width || 96) / 96, d * (r.height || 96) / 96);
    // Painted art is made to one scale in a 256 px frame, so every animal keeps its true size beside the others.
    const pv = id === 'goat' && typeof YANG !== 'undefined' && (typeof TELL === 'undefined' || TELL.T.yang !== false) ? YANG.form : id;
    const wait = typeof ASSETS !== 'undefined' && ASSETS.waiting(pv); cv.toggleAttribute('data-wait', wait); if (wait) return; // painted once it is here
    ell(c, 48, 82, 26, 5, 'rgba(0,0,0,.12)');
    if (typeof ASSETS !== 'undefined' && ASSETS.sprite(pv)) { const flies = id === 'dragon' || id === 'naga'; c.translate(48, flies ? 76 : 83); c.scale(.96, .96); draw(c, id, 0, 0, 0, { run: false, static: true, el, look }); return; }
    if (id === 'elephant') { c.translate(40, 86); c.scale(.7, .7); draw(c, id, 0, 0, 0, { run: false, static: true, el, look }); return; }
    if (id === 'camel') { c.translate(42, 86); c.scale(.72, .72); draw(c, id, 0, 0, 0, { run: false, static: true, el, look }); return; }
    if (id === 'dragon' || id === 'naga') { c.translate(50, 80); c.scale(.62, .62); draw(c, id, 0, 0, 0, { run: false, static: true, el, look }); return; }
    draw(c, id, 40, 82, 0, { run: false, static: true, el, look });
  }
  // Sprite sheets from assets/manifest.json: horizontal strips of frames, facing right, with their own outline.
  const animOf = (t, st) => st.sleep || (st.blink && t === 0) ? 'sleep' : st.swim ? 'swim' : st.air ? 'jump' : st.run ? 'run' : 'idle';
  function drawExt(c, s, id, x, y, t, st) {
    const anim = animOf(t, st);
    const { a, f } = ASSETS.frame(s, anim, t, st), fw = a.w || s.w || 256, fh = a.h || s.h || 256, u = s.scale || .4, [ax, ay] = s.anchor || [fw / 2, fh - 24];
    const p = P[id] || { s: 1, hr: 15, leg: 8, bh: 12, bw: 18 };
    let sx = st.flip ? -1 : 1, sy = 1;
    if (st.air) { const k = Math.max(-.1, Math.min(.1, -(st.vy || 0) / 2600)); sx *= 1 - k * .5; sy *= 1 + k * .85; }
    const tid = typeof TELL !== 'undefined' ? TELL.id : 'cn';
    c.save(); c.translate(x, y);
    if (st.el && EL_LOOK[st.el]) aura(c, st.el, p, t, !!st.flip);
    c.save(); c.scale(sx, sy);
    c.drawImage(a.img, f * fw, 0, fw, fh, -ax * u, -ay * u, fw * u, fh * u);
    const ch = (a && a.charm) || s.charm;
    if (ch && anim !== 'sleep') {
      const cx = (ch[0] - ax) * u, cy = (ch[1] - ay) * u, cs = p.s || 1;
      c.save(); c.translate(cx, cy); c.scale(cs, cs);
      knotFor(c, 0, 0, tid);
      c.restore();
    }
    c.restore();
    if (st.el && EL_LOOK[st.el]) badge(c, st.el, p, t, !!st.flip);
    c.restore();
  }
  const has = id => !!P[id] || !!(typeof ASSETS !== 'undefined' && ASSETS.sprite(id));
  // how high an animal stands, before it is scaled (js/raise.js)
  const tall = (id, yg = 0) => { const p = P[id]; return p.hr ? (p.leg * (1 - .38 * yg) + p.bh * 2 * (1 - .2 * yg) + p.hr * 1.4) * p.s : 48 * p.s; };
  return { tall, draw, back, portrait, mix, has, knotFor };
})();
