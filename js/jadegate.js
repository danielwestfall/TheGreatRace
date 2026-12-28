// The Jade Emperor's gate: a puzzle about who finished where, and who is fibbing. The rules are in js/jadegate-sim.js and the words in js/jadegate-words.js.
// The choices are on the page (.jg-m); the game fills the screen (dialog.jg).
(() => {
  const M = MINI, data = M.store, SIM = JADEGATE, WORDS = JADEWORDS, nm = WORDS.nm, calm = () => A11Y.calm(), INK = '#2a1410', FG = '#3a1d14', TAU = Math.PI * 2;
  // What is kept: help0..own7 stars, s_ help seen, x_ the excuses heard from each animal, one bit for each.
  const rec = () => data.jadegate || {}, mark = (k, v = 1) => { const r = data.jadegate = data.jadegate || {}; if (!(r[k] >= v)) { r[k] = v; M.keep(); } }, heard = k => WORDS.excuses[k].map((s, i) => i).filter(i => (rec()['x_' + k] || 0) >> i & 1), hear = (k, i) => mark('x_' + k, (rec()['x_' + k] || 0) | 1 << i);
  const base = k => k.replace('2', ''), LOOK = k => k === 'goat' ? YANG.form : k, Y = s => s.replace(/\bGoat\b/g, YANG.name); // the pretender's id is the animal's with a 2

  // ---- the pictures: the gate in the clouds, the steps and the animals. Nothing here knows the rules.
  const ART = (() => {
    const pic = (id, st = 'idle') => { const e = ASSETS.sprite(id, st), A = e && e.anims, a = A && (A[st] && ASSETS.loaded(A[st].img) ? A[st] : A.idle && ASSETS.loaded(A.idle.img) ? A.idle : null); return a ? a.img : null; };
    const DOOR = { w: 78, h: 134, y: -18 }; // the gate is drawn in its own units: 270 high, about 320 wide, foot in the middle at 0, 0
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    function animal(c, k, f, x, y, s, o = {}) { // feet at x, y; s = the size of a step
      const id = LOOK(k), st = o.jump ? 'jump' : o.sleep ? 'sleep' : 'idle'; if (ASSETS.waiting(id)) return; const i = pic(id, st), n = i ? i.width / 256 : 1, z = s * 1.36, q = o.squash || 0;
      c.save(); c.translate(x, y); c.scale((o.flip ? -1 : 1) * (1 + q), 1 - q); if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 16; } if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
      if (i) c.drawImage(i, (f % n) * 256, 0, 256, 256, -z / 2, -z * 240 / 256, z, z); else { c.scale(z / 102, z / 102); PLUSH.draw(c, id, 0, 0, 0, { static: true }); } c.restore();
    }
    function scarf(c, x, y, s, col) { c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * .2, -s * .13); c.lineTo(-s * .2, s * .13); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * .2, -s * .13); c.lineTo(s * .2, s * .13); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, s * .065, 0, TAU); c.fill(); c.stroke(); c.restore(); }

    function frame(c) {
      const f = -105; c.fillStyle = '#f6f0e4'; c.strokeStyle = FG; c.lineWidth = 2; rr(c, f - 22, -18, 254, 18, [4, 4, 0, 0]); c.fill(); c.stroke(); c.fillStyle = '#d5c7a8'; c.fillRect(-49, -18, 98, 6); c.fillStyle = '#e8dec8'; c.fillRect(-55, -12, 110, 6); c.fillStyle = '#f2dcae'; // side walls
      for (const x of [f + 6, 55]) { c.fillStyle = '#d9414a'; c.fillRect(x, -152, 44, 134); c.strokeRect(x, -152, 44, 134); c.fillStyle = '#ffe9b0'; rr(c, x + 7, -126, 30, 52, 4); c.fill(); c.stroke(); c.lineWidth = 1.5; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(x + 7 + i * 10, -126); c.lineTo(x + 7 + i * 10, -74); c.moveTo(x + 7, -126 + i * 17); c.lineTo(x + 37, -126 + i * 17); c.stroke(); } c.lineWidth = 2; }
      for (const d of [-10, 50, 144, 204]) { const x = f + d; c.fillStyle = '#b81020'; c.fillRect(x, -190, 16, 172); c.strokeRect(x, -190, 16, 172); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 2, -188, 4, 168); c.fillStyle = '#e8b834'; for (const y of [-190, -25]) { c.fillRect(x - 2, y, 20, 7); c.strokeRect(x - 2, y, 20, 7); } }
      c.fillStyle = '#8e121c'; c.fillRect(-39, -192, 78, 40); c.strokeRect(-39, -192, 78, 40); c.fillRect(f - 14, -198, 244, 10); c.strokeRect(f - 14, -198, 244, 10); c.fillStyle = '#7a0e18'; c.fillRect(f + 16, -235, 178, 18); c.strokeRect(f + 16, -235, 178, 18); c.fillStyle = '#e8b834'; for (let x = f + 30; x < f + 184; x += 26) c.fillRect(x, -231, 14, 5);
      SCENE.roof(c, f - 42, -201, 294, 34, '#eeb21e', null, true); SCENE.roof(c, f - 10, -238, 230, 27, '#eeb21e', null, true); c.fillStyle = '#ffd85c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-5, -257); c.quadraticCurveTo(0, -269, 5, -257); c.closePath(); c.fill(); c.stroke();
      rr(c, -38, -185, 76, 30, 4); c.fillStyle = '#142e70'; c.fill(); c.strokeStyle = FG; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = '#f2c234'; c.lineWidth = 2.2; c.stroke(); c.fillStyle = '#ffe074'; c.font = '400 23px "Ma Shan Zheng",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('\u5929\u5bab', 0, -169); }
    function doors(c, open, t, f) { // open 0 to 1; behind them, golden light and the Emperor
      const { w, h, y } = DOOR; c.save(); c.beginPath(); c.rect(-w / 2, y - h, w, h); c.clip(); if (open > 0) { const g = c.createRadialGradient(0, y - h * .5, 5, 0, y - h * .5, h * .8); g.addColorStop(0, '#fffbe0'); g.addColorStop(.6, '#ffd873'); g.addColorStop(1, '#f0a53a'); c.fillStyle = g; c.fillRect(-w / 2, y - h, w, h); const i = pic('emperor'); if (i) c.drawImage(i, (f % 4) * 256, 0, 256, 256, -56, y - 112, 112, 112); }
      const dw = w / 2 * (1 - open * .86); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.translate(-w / 2, 0); const g = c.createLinearGradient(0, 0, dw, 0); g.addColorStop(0, '#a50d1d'); g.addColorStop(1, open ? '#7a0a16' : '#cf1a2c'); c.fillStyle = g; c.fillRect(0, y - h, dw, h); c.strokeStyle = FG; c.lineWidth = 2; c.strokeRect(0, y - h, dw, h); const q = dw / (w / 2); c.fillStyle = '#f5c542';
        for (let a = 0; a < 3; a++) for (let b = 0; b < 7; b++) { c.beginPath(); c.ellipse((8 + a * 10) * q, y - h + 14 + b * 18, 2.7 * q, 2.7, 0, 0, 7); c.fill(); } c.beginPath(); c.ellipse(34 * q, y - h * .47, 4.5 * q, 4.5, 0, 0, 7); c.fill(); c.lineWidth = 1.4; c.stroke(); c.beginPath(); c.ellipse(34 * q, y - h * .47 + 7, 4 * q, 5, 0, 0, 7); c.strokeStyle = '#f5c542'; c.lineWidth = 2; c.stroke(); c.restore(); } c.restore();
      c.strokeStyle = FG; c.lineWidth = 2; c.strokeRect(-w / 2, y - h, w, h); for (const x of [-99, 99]) SCENE.lantern(c, x, -150, 1.15, t, true); }
    function glow(c, x, y, r, a) { const g = c.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, `rgba(255,246,196,${a})`); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    function cloud(c, x, y, w, h, col) { c.fillStyle = col; c.beginPath(); const n = Math.max(4, Math.round(w / h / 1.1)); for (let i = 0; i <= n; i++) { const r = h * (.62 + (i * 37 % 10) / 28); c.moveTo(x + w * i / n + r, y + h * .4); c.arc(x + w * i / n, y + h * .4, r, 0, TAU); } c.rect(x, y + h * .2, w, h * 1.2); c.fill(); }
    function back(W, H, g, dpr) { // sky, far palaces and the gate, drawn once. g = where the gate stands
      const v = document.createElement('canvas'); v.width = W * dpr; v.height = H * dpr; const c = v.getContext('2d'), b = ASSETS.bg('palace', v), L = b ? b.layers.map(l => l.img) : []; c.scale(dpr, dpr); const bh = Math.max(g.y / .74, 260), bw = bh * 1920 / 540; c.fillStyle = '#ffeab0'; c.fillRect(0, 0, W, H);
      L.slice(0, 3).forEach((m, k) => { for (let x = g.x - bw * .62; x < W; x += bw - 1) c.drawImage(m, x, k ? g.y - bh * .76 : 0, bw, bh); }); c.fillStyle = '#ffe4ee'; c.fillRect(0, g.y - 2, W, H); glow(c, g.x, g.y - 120 * g.s, 210 * g.s, .8);
      for (let y = g.y + 6, i = 0; y < H + 40; y += 46, i++) cloud(c, -30 - (i % 2) * 40, y, W + 120, 26, ['#fff3f6', '#ffe0ea', '#fbd0de'][i % 3]); c.save(); c.translate(g.x, g.y); c.scale(g.s, g.s); frame(c); c.restore(); cloud(c, g.x - 178 * g.s, g.y - 2, 70 * g.s, 15 * g.s, '#fff'); cloud(c, g.x + 112 * g.s, g.y - 2, 70 * g.s, 15 * g.s, '#fff'); return v;
    }
    function step(c, x, y, w, n, on, empty) { // a stone step with its number; the animal stands at y
      const h = Math.max(18, w * .32), q = w * .47; c.strokeStyle = INK; c.lineWidth = 2.5; rr(c, x - q, y - 5, q * 2, h + 5, 6); c.fillStyle = on ? '#ffc93a' : '#e9dcc4'; c.fill(); c.stroke(); rr(c, x - q - 1, y - 7, q * 2 + 2, 9, 4); c.fillStyle = on ? '#fff0b8' : '#fffaf0'; c.fill(); c.stroke(); c.font = `700 ${Math.round(Math.min(22, h * .82))}px Fredoka,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(n, x, y + h * .56);
      if (empty) { c.save(); c.setLineDash([5, 5]); c.strokeStyle = on ? '#c8102e' : 'rgba(124,10,31,.5)'; c.lineWidth = on ? 3 : 2; rr(c, x - q * .8, y - w * .92, q * 1.6, w * .8, 10); c.fillStyle = on ? 'rgba(255,240,184,.75)' : 'rgba(255,255,255,.4)'; c.fill(); c.stroke(); c.restore(); } }
    function name(c, s, x, y, px, col) { c.font = `600 ${px}px Fredoka,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText(s, x, y); c.fillStyle = col || INK; c.fillText(s, x, y); }
    function hand(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.lineTo(6, 19); c.lineTo(11, 29); c.lineTo(16, 27); c.lineTo(11, 17); c.lineTo(19, 17); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); c.restore(); }
    // A close-up of a face, for the list: where it is in the 256 px picture (left, top, size). Until the picture is here, the usual small one is used.
    const CROP = { ox: [118, 30, 118], horse: [108, 56, 124], dragon: [112, 84, 130], tiger: [98, 72, 122], pig: [100, 76, 118], goat: [98, 92, 108], sheep: [98, 92, 108], ram: [98, 92, 108], dog: [96, 98, 112], monkey: [96, 106, 104], snake: [116, 132, 96], rooster: [104, 82, 108], rabbit: [92, 82, 112], rat: [92, 112, 104], cat: [94, 92, 112] }, FACE = {};
    function face(k) {
      const id = LOOK(k), i = pic(id); if (FACE[id] || !i) return FACE[id] || M.pic(id);
      try { const v = document.createElement('canvas'), b = CROP[id]; v.width = v.height = 96; v.getContext('2d').drawImage(i, b[0], b[1], b[2], b[2], 0, 0, 96, 96); return FACE[id] = v.toDataURL(); } catch (e) { return M.pic(id); }
    }
    return { animal, scarf, doors, glow, back, step, name, hand, face };
  })();

  let how = 'help'; // Helping hand or On my own, until the page is closed
  const star = on => '<svg' + (on ? ' class="on"' : '') + ' viewBox="0 0 24 24"><path d="M12 2l3 7 7.5.6-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5L9 9z"/></svg>', stars = n => '<span class="jg-st" role="img" aria-label="' + n + ' of 3 stars">' + [1, 2, 3].map(i => star(i <= n)).join('') + '</span>', im = k => '<img alt="" src="' + ART.face(base(k)) + '">';
  const YES = '<svg viewBox="0 0 24 24" role="img" aria-label="fits"><circle cx="12" cy="12" r="11" fill="#2f8f3a"/><path d="M6.5 12.5l4 4 7-8"/></svg>', NOT = '<svg viewBox="0 0 24 24" role="img" aria-label="does not fit"><circle cx="12" cy="12" r="11" fill="#c8102e"/><path d="M8 8l8 8M16 8l-8 8"/></svg>';
  const quote = s => '<span>\u201c' + s + '\u201d</span>', RED = '#e0142f', BLUE = '#2468d8', CHECK = 'Is that right? Then open the gate!';

  function jadegate(root) {
    root.innerHTML = '<div class="jg-m"><canvas class="jg-stage" width="720" height="360" aria-hidden="true"></canvas><div class="jg-panel"><p class="jg-lead">You keep the gate. Who really came first?</p><div class="jg-levels"></div><div class="jg-modes" role="radiogroup" aria-label="How much help"></div></div><details class="jg-book"><summary></summary><p>Pick an animal up again and again, and its excuses get sillier.</p><ul></ul></details></div>' +
      '<dialog class="jg" aria-label="The Jade Emperor\u2019s gate"><canvas class="jg-c" tabindex="0" role="application" aria-label="The steps in front of the gate. Left and right arrows choose an animal, a number key puts it on that step, 0 takes it off."></canvas>' +
      '<div class="jg-hud"><div class="jg-top"><button class="jg-sq" data-b="menu" type="button" aria-label="Back to all queues"><svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg></button><b class="jg-when"></b><button class="jg-sq jg-hint" data-b="hint" type="button" aria-label="Hint"><svg viewBox="0 0 24 24"><path d="M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8zM10 21h4"/></svg></button><button class="jg-sq" data-b="again" type="button" aria-label="Clear the steps"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2-5M18 3v5h-5"/></svg></button><button class="jg-sq" data-b="sound" type="button"></button></div><p class="jg-say" role="status"></p></div>' +
      '<section class="jg-desk" aria-label="What they say"><div class="jg-inc" hidden></div><div class="jg-clues"></div><div class="jg-go"><button class="btn ghost" data-b="book" type="button" hidden>Look in the book</button><button class="btn" data-b="open" type="button">Open the gate</button></div></section>' +
      '<div class="jg-bubble" role="status" hidden></div><div class="jg-splash" hidden></div><div class="jg-veil" hidden><div class="jg-card" role="dialog" aria-modal="true" aria-labelledby="jg-card-t" tabindex="-1"></div></div></dialog>';
    const Q = s => root.querySelector(s), D = Q('.jg'), $ = s => D.querySelector(s), B = k => $('[data-b=' + k + ']'), cv = $('.jg-c'), c = cv.getContext('2d'), stop = new AbortController(), listen = (el, k, f) => el.addEventListener(k, f, { signal: stop.signal });
    let W = 0, H = 0, dpr = 1, sw = 60, cx = 0, qy = 0, sy = 0, sy0 = 0, low = 0, G = { x: 0, y: 0, s: 1 }, bg = null, S = null, mode = 'menu', gen = 0, t = 0, door = 0, sel = null, drag = null, guide = -1, bits = [], said = {}, skip = null, shake = 0, race = '', talker = null, raf = 0;
    let P = {}; const pt = k => P[k] || (P[k] = { x: W / 2, y: H + 60, s: 1, sq: 0, a: 1, path: null });
    // Waiting goes by the game's own clock, so it is slower when the player asked for that, and stands still while a panel is open. A tap goes on.
    let due = []; const later = (s, f) => due.push([t + s, f]), wait = s => new Promise(r => { let done = false; const f = () => { if (done) return; done = true; if (skip === f) skip = null; r(); }; later(s, f); later(.35, () => { if (!done && mode === 'show') skip = f; }); });
    const twin = k => S && S.twin && (k === S.twin.k || k === S.twin.fake), red = k => k === S.twin.red, col = k => red(k) ? RED : BLUE, title = k => twin(k) ? nm[base(k)] + ' with the ' + (red(k) ? 'red' : 'blue') + ' bow' : nm[k], short = k => twin(k) ? (red(k) ? 'Red bow' : 'Blue bow') : nm[k];
    const say = (s, no) => { const e = $('.jg-say'); e.innerHTML = s; e.classList.toggle('no', !!no); };

    function layout() {
      if (!D.open || !S) return; W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
      const flat = H <= 500 && W >= 560, show = mode === 'show', desk = $('.jg-desk').getBoundingClientRect(), sb = parseFloat(getComputedStyle(D).getPropertyValue('--sb')) || 0, n = S.ans.length, m = Math.max(n, S.who.length), y0 = $('.jg-top').getBoundingClientRect().bottom + 4; let x1 = W, y1 = H - sb; if (!show) { if (flat) x1 = desk.left; else y1 = desk.top; }
      cx = x1 / 2; const h = Math.max(120, y1 - y0); sw = Math.min((x1 - 10) / m, h * (show ? .16 : h < 190 ? .28 : .24), show ? 96 : 92); qy = y1 - (sw < 44 ? 13 : 17) - (show ? H * .06 : 2); sy0 = show ? y0 + h * .66 : qy - sw * 1.1 - Math.max(18, sw * .32); low = !show && !flat && h < 270 ? Math.min(46, (qy - sy0) * .7) : 0; sy = down() ? sy0 + low : sy0;
      G = { x: cx, y: sy0 - sw * .12, s: 1 }; G.s = Math.max(.25, Math.min((G.y - y0 + (show ? 0 : 6)) / 272, x1 / 300, 1.8)); bg = ART.back(W, H, G, dpr > 1 ? 1.5 : 1);
    }
    // On a small screen the steps come down once nobody is waiting, so the message above never covers anyone.
    const down = () => low > 0 && S.slots.every(Boolean) && !S.twin, slotX = i => cx + (i - (S.ans.length - 1) / 2) * sw;
    function home(k) { const i = SIM.at(S, k); if (i >= 0) return { x: slotX(i), y: sy - 5 }; const q = S.who.filter(z => SIM.at(S, z) < 0), n = Math.max(1, q.length); return { x: cx + (q.indexOf(k) - (n - 1) / 2) * Math.min(sw * 1.25, W / n, sw * (S.who.length / n)), y: qy }; }
    const go = (k, to, dur, arc, o = {}) => { const p = pt(k); p.path = { x: p.x, y: p.y, s0: p.s, to, dur, arc, t: 0, ...o }; };

    // ---- the list of what they say
    const stuck = () => guide < 0 && S.tries - S.t0 >= 2 && !S.hint; // two wrong openings: point at the hint
    function desk() {
      const f = SIM.fits(S), at = document.activeElement, was = at && D.contains(at) && ['pick', 'fib'].map(k => at.dataset[k] && '[data-' + k + '="' + at.dataset[k] + '"]').find(Boolean);
      $('.jg-clues').innerHTML = S.clues.map((q, i) => { const k = q.by, v = S.mode === 'help' ? f[k] : undefined, on = S.stamp.includes(k);
        return '<div class="jg-clue' + (sel === k ? ' sel' : '') + (S.bad.includes(k) ? ' bad' : '') + (S.fib === 2 && i % 2 === 0 ? ' pal' : '') + '"><button type="button" class="jg-says" data-pick="' + k + '" aria-pressed="' + (sel === k) + '">' + (twin(k) ? im(k).replace('<img', '<img style="background:' + col(k) + '"') : im(k)) + '<span><b>' + short(k) + ':</b> <span>' + WORDS.clue(q, S) + '</span></span></button><span class="jg-tick">' + (v === undefined ? '' : v ? YES : NOT) + '</span>' +
          (S.fib ? '<button type="button" class="jg-fib" data-fib="' + k + '" aria-pressed="' + on + '" aria-label="' + title(k) + ' is fibbing">' + (on ? 'FIB!' : 'Fib?') + '</button>' : '') + '</div>'; }).join('');
      const r = SIM.ready(S); $('.jg-clues').classList.toggle('nudge', r === 'stamp'); B('open').classList.toggle('off', !!r); B('open').classList.toggle('now', !r); B('book').hidden = !S.twin; B('hint').hidden = guide >= 0; B('hint').classList.toggle('glow', stuck()); if (was && $(was)) $(was).focus({ preventScroll: true });
    }
    function incense() { const e = $('.jg-inc'), I = S.inc; e.hidden = !I; if (I) e.innerHTML = '<span>Taller incense, earlier arrival</span>' + S.who.filter(k => I[k]).map(k => '<i role="img" aria-label="' + nm[k] + ', ' + Math.round(I[k] * 100) + ' percent tall">' + im(k) + '<u style="height:' + Math.round(100 * (1 - (1 - I[k]) * 1.15)) + '%"></u></i>').join(''); }

    function show() { if (D.open) return; D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    function begin(n, o = {}) { // o.act, tries, hint: carried on from one part of the Great Race to the next
      gen++; due = []; mode = 'play'; S = Object.assign(SIM.start(n, how, o.seed || Math.floor(Math.random() * 1e9), o.act || 0, o.tries || 0), { hint: o.hint || 0, t0: o.tries || 0 }); sel = drag = skip = talker = null; door = shake = 0; bits = []; said = {}; P = {}; guide = n === 0 ? 0 : -1; race = n === 6 ? '' : WORDS.races[S.seed % WORDS.races.length];
      shut(); show(); AUDIO.init(); sound(); $('.jg-desk').hidden = false; $('.jg-splash').hidden = $('.jg-bubble').hidden = true; $('.jg-when').innerHTML = '<span>' + WORDS.levels[n] + '</span><small>' + (n === 6 ? 'Places ' + (S.from + 1) + ' to ' + (S.from + 4) : race) + '</small>'; for (const k of S.who) ASSETS.sprite(LOOK(base(k)), 'jump'); ASSETS.sprite('emperor'); if (S.twin || n === 6) ASSETS.sprite('cat', 'sleep'); desk(); incense(); layout();
      S.who.forEach((k, i) => { const p = pt(k); p.x = home(k).x + W * .5 + i * 30; p.y = qy; go(k, home, .45 + i * .08, sw * .3, { jump: 1 }); }); say(guide === 0 ? WORDS.guide[0] : WORDS.begin(S)); AUDIO.play('palace'); cv.focus({ preventScroll: true });
      const w = WORDS.news[n]; if (o.act) return; if (n === 7) card('<div class="jg-pics">' + S.who.filter(k => !twin(k)).slice(0, 3).map(im).join('') + '</div><h2 id="jg-card-t">A surprise queue</h2><p>' + WORDS.surprise(S) + '</p>', [['Start', shut]], shut); else if (w && !rec()['s_' + n]) { mark('s_' + n); card('<div class="jg-pics">' + w[2].map(im).join('') + '</div><h2 id="jg-card-t">' + w[0] + '</h2><p>' + w[1] + '</p>', [['Start', shut]], shut); }
    }
    function excuse(k) { // each time you pick somebody up, the excuse gets sillier
      const b = base(k), was = said[k], j = said[k] = was === undefined ? Math.min(3, Math.floor(S.n / 2) + S.act) : was === 5 ? Math.floor(Math.random() * 5) : was + 1; hear(b, j); say('<b>' + title(k) + ':</b> ' + quote(WORDS.excuses[b][j]));
    }
    function pick(k) { if (mode !== 'play') return; const same = sel === k; sel = same ? null : k; S.bad = []; if (!same) { AUDIO.fx('jump'); pt(k).sq = .2; if (guide < 0) excuse(k); } desk(); }
    function place(k, i) { if (mode !== 'play') return; if (SIM.at(S, k) === i) { sel = null; go(k, home, .15, 0); desk(); return; } const was = S.who.map(z => SIM.at(S, z)); SIM.put(S, k, i); moved(k, was); }
    function takeOff(k) { if (SIM.at(S, k) < 0) { sel = null; desk(); go(k, home, .2, 0); return; } const was = S.who.map(z => SIM.at(S, z)); SIM.off(S, k); moved(k, was); }
    function moved(k, was) {
      sel = null; AUDIO.fx('bump'); S.who.forEach((z, j) => { const n = SIM.at(S, z) !== was[j]; if (z === k || n || SIM.at(S, z) < 0) go(z, home, z === k ? .2 : .3, z === k ? sw * .2 : n ? sw * .6 : 0, { end: () => { if (z === k) pt(z).sq = .2; } }); }); desk();
      if (guide >= 0) teach(); else { const r = SIM.ready(S); if (r === 'stamp') say(WORDS.stamp); else if (!r) say(CHECK); }
    }
    function teach() { const i = S.ans.findIndex((k, j) => S.slots[j] !== k); guide = i < 0 ? 3 : i; say(WORDS.guide[guide]); }

    function open() {
      if (mode !== 'play') return; const r = SIM.ready(S); sel = null; if (r) { say(WORDS[r], 1); AUDIO.fx('beep'); desk(); return; }
      const o = SIM.open(S), n = WORDS.no; AUDIO.fx('go'); if (o.ok) { finish(); return; } shake = calm() ? 0 : 1; AUDIO.fx('rumble'); desk();
      say((o.why === 'clue' ? WORDS.broken(S.clues.find(q => q.by === o.bad[0]), S) : o.why === 'many' ? n.many(o.bad.length, S.fib) : o.why === 'fake' ? n.fake(S.twin.k) : o.why === 'inc' ? n.inc(o.a, o.b) : n[o.why]) + (stuck() ? ' ' + WORDS.hint.stuck : ''), 1);
    }
    function hint() {
      if (mode !== 'play' || drag || guide >= 0) return; AUDIO.fx('coin'); const was = S.who.map(z => SIM.at(S, z)), h = SIM.hint(S), w = WORDS.hint; sel = null; S.who.forEach((z, j) => { if (SIM.at(S, z) !== was[j]) go(z, home, .35, sw * .6, { end: () => { pt(z).sq = .2; } }); }); desk();
      say(h.k === 'cat' ? w.cat(title(h.who)) : h.k === 'fib' ? w.fib(WORDS.and(h.who), h.who.length) : h.k === 'step' ? w.step(nm[h.who], S.from + h.i) + (SIM.ready(S) ? '' : ' ' + w.done) : w.done);
    }
    const bubble = (k, who, s) => { const b = $('.jg-bubble'); talker = k; b.innerHTML = '<b>' + who + '</b>' + quote(s); b.hidden = false; }, hush = () => { talker = null; $('.jg-bubble').hidden = true; };
    const burst = (x, y, n, cols, v) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, q = v * (.4 + Math.random() * .6); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, r: 3 + Math.random() * 5, life: .5 + Math.random() * .5, f: cols[i % cols.length] }); } };
    const confetti = () => { if (!calm()) for (let i = 0; i < 80; i++) bits.push({ x: Math.random() * W, y: -20 - Math.random() * H * .4, vx: (Math.random() - .5) * 60, vy: 100 + Math.random() * 130, life: 3, f: ['#c8102e', '#ffc93a', '#fff', '#f59ac0'][i % 4], paper: 1 }); };

    async function finish() { // the fibbers own up, the doors open, and everyone goes in, in order
      const me = ++gen, gone = async s => { await wait(s); return me !== gen; }, L = SIM.LEVELS[S.n]; due = []; skip = null; mode = 'show'; guide = -1; if (!L.acts || S.act === L.acts - 1) mark(S.mode + S.n, SIM.stars(S)); $('.jg-desk').hidden = true; say(''); cv.focus({ preventScroll: true }); layout(); for (const k of S.who) go(k, home, .4, sw * .3); AUDIO.fx('card'); if (await gone(.7)) return;
      for (const k of S.fibs) { go(k, () => ({ x: cx, y: qy }), .4, sw * .8, { jump: 1, s: 1.5 }); if (await gone(.45)) return; bubble(k, nm[k] + (k === S.fibs[1] ? ' fibbed too!' : ' was fibbing!'), WORDS.caught[k]); AUDIO.fx('coin'); if (await gone(3.2)) return; hush(); go(k, home, .4, sw * .8, { jump: 1, s: 1 }); if (await gone(.3)) return; }
      if (S.twin) { const f = S.twin.fake; go(f, () => ({ x: cx, y: qy }), .4, sw * .5, { s: 1.5 }); if (await gone(.6)) return; const p = pt(f); burst(p.x, p.y - sw * .6, 34, ['#fff', '#ffe08a', '#f3c6d6'], 260); AUDIO.fx('power'); p.cat = 1; p.sq = .3; if (await gone(.35)) return; bubble(f, 'It was Cat!', WORDS.pretend[S.seed % 4]); if (await gone(3.4)) return; hush(); }
      AUDIO.fx('go'); if (calm()) door = 1; else for (let i = 1; i <= 24; i++) later(i * .03, () => { door = i / 24; }); if (await gone(.8)) return; door = 1;
      for (const k of S.ans) { go(k, () => ({ x: G.x, y: G.y - 20 * G.s }), calm() ? .2 : .55, sw * .7, { jump: 1, s: .55, fade: 1 }); AUDIO.fx('coin'); if (await gone(calm() ? .2 : .42)) return; }
      if (L.acts && S.act < L.acts - 1) { say(WORDS.and(S.ans) + ' are in. Who\u2019s next?'); AUDIO.fx('cheer'); if (await gone(1.8)) return; begin(S.n, { act: S.act + 1, tries: S.tries, hint: S.hint }); return; }
      if (await gone(.35)) return; const s = $('.jg-splash'); s.textContent = nm[L.acts ? 'rat' : S.ans[0]] + ' won!'; s.hidden = false; confetti(); AUDIO.fx('finish'); if (await gone(2.4)) return; s.hidden = true;
      if (L.acts) { P.cat = { x: cx, y: qy, s: 1.5, sq: 0, a: 1, path: null, sleep: 1, own: 1 }; bubble('cat', 'Cat', WORDS.cat); if (await gone(3.6)) return; hush(); }
      const st = SIM.stars(S), n = S.n, ln = L.acts ? SIM.ALL : S.ans; AUDIO.fx('cheer');
      card(stars(st) + '<h2 id="jg-card-t">' + WORDS.end[st] + '</h2><ol class="jg-line">' + ln.map((k, i) => '<li>' + im(k) + (i + 1) + '</li>').join('') + '</ol><p>' + [S.tries || !S.hint ? WORDS.tries(S.tries) : '', S.hint ? WORDS.hint.used : st < 3 ? 'No mistakes earns three stars.' : ''].join(' ') + '</p><p class="jg-why">' + Y(L.acts ? WORDS.catWhy : WORDS.facts[S.twin ? 0 : S.inc ? 2 : S.fib === 2 ? 3 : 1]) + '</p>',
        [n < 7 ? ['Next queue', () => begin(n + 1)] : ['Another surprise', () => begin(7)], [n === 0 || n === 6 ? 'Play again' : 'New puzzle', () => begin(n), 1], ['All queues', leave, 1]]);
    }
    function leave() { const n = S ? S.n : 0; gen++; due = []; mode = 'menu'; S = sel = drag = skip = talker = null; bits = []; P = {}; shut(); cancelAnimationFrame(raf); AUDIO.stop(); const cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (D.open) D.close(); bg = null; cv.width = cv.height = 1; menu(); const b = Q('.jg-levels [data-n="' + n + '"]'); if (b) b.focus({ preventScroll: true }); }
    function ask() { if (mode === 'play' && (S.act || S.slots.some(Boolean))) card('<h2 id="jg-card-t">Leave the gate?</h2><p>This queue starts again when you come back.</p>', [['Carry on', shut], ['Leave', leave, 1]], shut); else leave(); }

    // ---- cards. Their buttons wake up after a moment, so that a last tap in the game cannot press one.
    let btns = [], esc = null, cardN = 0;
    function card(html, bs, out = null) { drag = null; btns = bs; const d = $('.jg-card'), id = ++cardN; d.innerHTML = html + '<div class="row">' + bs.map((b, i) => '<button type="button" class="btn' + (b[2] ? ' ghost' : '') + '" data-i="' + i + '" disabled>' + b[0] + '</button>').join('') + '</div>'; $('.jg-veil').hidden = false; d.scrollTop = 0; esc = null; d.focus({ preventScroll: true }); setTimeout(() => { if (id !== cardN || $('.jg-veil').hidden) return; d.querySelectorAll('button').forEach(b => { b.disabled = false; }); esc = out; d.querySelector('button').focus({ preventScroll: true }); }, 400); }
    function shut() { cardN++; esc = null; $('.jg-veil').hidden = true; if (D.open) cv.focus({ preventScroll: true }); }
    $('.jg-card').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) { AUDIO.fx('beep'); btns[b.dataset.i][1](); } };
    $('.jg-veil').onkeydown = e => { if (e.key === 'Tab') { const f = [...$('.jg-card').querySelectorAll('button:not([disabled])')], i = f.indexOf(document.activeElement); if (!f.length || (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); if (f.length) f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
    const sound = () => { const b = B('sound'), m = AUDIO.muted; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6"/>') + '</svg>'; b.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); };
    B('menu').onclick = ask; B('open').onclick = open; B('hint').onclick = hint; B('sound').onclick = () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); sound(); };
    B('again').onclick = () => { if (mode !== 'play') return; S.who.forEach(k => SIM.off(S, k)); S.stamp = []; sel = null; S.who.forEach(k => go(k, home, .3, sw * .4)); desk(); if (guide >= 0) teach(); else say(WORDS.begin(S)); };
    B('book').onclick = () => { if (mode !== 'play') return; const k = S.twin.k; card('<h2 id="jg-card-t">The Emperor\u2019s book</h2><div class="jg-page">' + im(k) + '<span><b>' + nm[k] + '</b><span>' + Y(WORDS.cross[k][1]) + '</span></span></div><p>Which one tells the same story?</p>', [['Back to the gate', shut]], shut); };
    $('.jg-clues').onclick = e => {
      if (mode !== 'play') return; const f = e.target.closest('[data-fib]'), k = e.target.closest('[data-pick]'); if (k) pick(k.dataset.pick); if (!f) return; const id = f.dataset.fib; SIM.stamp(S, id); AUDIO.fx('bump'); desk();
      if (!SIM.ready(S)) say(CHECK); else if (S.stamp.length) say(S.fib === 2 ? WORDS.and(S.stamp) + ' are friends, so you stamped both.' : 'So ' + title(id) + ' is fibbing? Fill the steps, then open the gate.');
    };
    D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('close', () => { if (mode !== 'menu') leave(); });
    D.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); if (!$('.jg-veil').hidden) { if (esc) esc(); } else if (sel) { sel = null; desk(); } else ask(); return; }
      if (!$('.jg-veil').hidden || e.ctrlKey || e.metaKey || e.altKey) return; if (mode === 'show') { if (skip && !e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target === cv) { e.preventDefault(); skip(); } return; } if (mode !== 'play') return;
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); const i = S.who.indexOf(sel), n = S.who.length; pick(S.who[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n]); } if (/^[0-9]$/.test(e.key) && sel) { const i = +e.key - 1 - (S.from && +e.key > S.from ? S.from : 0); if (e.key === '0') takeOff(sel); else if (i >= 0 && i < S.ans.length) place(sel, i); }
    });

    // dragging, or tap an animal and then a step
    const hit = (x, y) => { let b = null, d = 1e9; for (const k of S.who) { const p = pt(k), q = Math.hypot(x - p.x, y - (p.y - sw * .5)); if (q < d && q < Math.max(26, sw * .62)) { d = q; b = k; } } return b; };
    const slotAt = (x, y) => { if (y > (sy > sy0 + 1 ? sy + sw * .6 : qy - sw * .75) || y < sy - sw * 1.5) return -1; const i = Math.round((x - slotX(0)) / sw); return i >= 0 && i < S.ans.length ? i : -1; };
    cv.onpointerdown = e => {
      if (mode === 'show') { if (skip) skip(); return; } if (mode !== 'play' || e.button || drag) return; const x = e.clientX, y = e.clientY, i = slotAt(x, y), k = hit(x, y); if (sel && i >= 0) { place(sel, i); return; } if (sel && !k && y > sy + sw * .3) { takeOff(sel); return; }
      if (!k) { if (i >= 0 && guide < 0) say('Tap an animal first, then this step.'); sel = null; desk(); return; }
      const again = sel === k; if (!again) { sel = null; pick(k); } drag = { k, id: e.pointerId, x0: x, y0: y, x, y, moved: false, again, lift: e.pointerType === 'mouse' ? 0 : 26 }; try { cv.setPointerCapture(e.pointerId); } catch (q) {}
    };
    cv.onpointermove = e => { if (!drag) { if (e.pointerType === 'mouse') cv.style.cursor = mode === 'play' && hit(e.clientX, e.clientY) ? 'grab' : ''; return; } if (e.pointerId !== drag.id) return; drag.x = e.clientX; drag.y = e.clientY; if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 9) drag.moved = true; };
    cv.onpointerup = cv.onpointercancel = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (mode !== 'play') return; if (!d.moved) { if (d.again) { sel = null; desk(); } return; } const i = e.type === 'pointerup' ? slotAt(d.x, d.y - d.lift + sw * .3) : -1; if (i >= 0) place(d.k, i); else takeOff(d.k); };

    function step(dt) {
      t += dt; if (due.some(d => d[0] <= t)) { const now = due.filter(d => d[0] <= t); due = due.filter(d => d[0] > t); now.forEach(d => d[1]()); } if (!S) return;
      if (mode === 'play' && low) sy += ((down() ? sy0 + low : sy0) - sy) * Math.min(1, dt * 12); shake = Math.max(0, shake - dt * 2.2);
      for (const k in P) { const p = P[k]; p.sq *= Math.pow(.002, dt); if (p.own) continue;
        if (drag && drag.k === k && drag.moved) { p.x += (drag.x - p.x) * Math.min(1, dt * 25); p.y += (drag.y - drag.lift + sw * .5 - p.y) * Math.min(1, dt * 25); p.path = null; continue; }
        const a = p.path; if (a) { a.t += dt; const q = Math.min(1, a.t / a.dur), e = q * q * (3 - 2 * q), to = a.to(k); p.x = a.x + (to.x - a.x) * e; p.y = a.y + (to.y - a.y) * e - Math.sin(q * Math.PI) * a.arc; if (a.s) p.s = a.s0 + (a.s - a.s0) * e; if (a.fade) p.a = q > .75 ? Math.max(0, 1 - (q - .75) * 4) : 1; p.jump = a.jump && q < 1; if (q >= 1) { p.stay = a.fade || a.s === 1.5; p.path = null; if (a.end) a.end(); } }
        else if (!p.stay && S.who.includes(k)) { const h = home(k); p.x += (h.x - p.x) * Math.min(1, dt * 14); p.y += (h.y - p.y) * Math.min(1, dt * 14); } }
      bits = bits.filter(b => (b.life -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; if (!b.paper) b.vy += 300 * dt; }
    }
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(bg, 0, 0, W, H); const still = calm(), fr = i => still ? 0 : Math.floor(t * 4 + i * 1.7); c.save(); c.translate(G.x + Math.sin(t * 60) * 5 * shake, G.y); c.scale(G.s, G.s); ART.doors(c, door, still ? 0 : t, still ? 0 : Math.floor(t * 3)); c.restore(); if (door > 0) ART.glow(c, G.x, G.y - 80 * G.s, 170 * G.s, .35 * door);
      const n = S.ans.length, over = sel || drag, hov = drag && drag.moved ? slotAt(drag.x, drag.y - drag.lift + sw * .3) : -1, gh = guide >= 0 && guide < 3 && !drag ? guide : -1; for (let i = 0; i < n; i++) ART.step(c, slotX(i), sy, sw, i + 1 + S.from, hov === i || gh === i || (over && hov < 0 && !S.slots[i]), mode === 'play' && !S.slots[i]);
      const one = k => { const p = pt(k), b = p.cat ? 'cat' : base(k), z = sw * p.s, on = sel === k, lift = drag && drag.k === k && drag.moved, flip = p.x > cx + 2; ART.animal(c, b, p.jump ? 0 : p.sleep ? (still ? 0 : Math.floor(t * 1.5)) : fr(SIM.ALL.indexOf(base(k))), p.x, p.y - (on && !lift ? sw * .08 : 0), z, { jump: p.jump, sleep: p.sleep, squash: p.sq, flip, glow: on ? '#fff' : null, alpha: p.a }); if (twin(k) && !p.cat) ART.scarf(c, p.x + (flip ? -1 : 1) * z * .1, p.y - z * .36, z, col(k)); if (mode === 'play' && SIM.at(S, k) < 0 && !lift) ART.name(c, twin(k) && sw < 56 && L10N.text === 'en' ? (red(k) ? 'Red' : 'Blue') : short(k), p.x, qy + (sw < 44 ? 7 : 9), sw < 50 ? 12 : 14, twin(k) ? col(k) : null); };
      const top = k => drag && drag.k === k ? 1 : 0; S.who.slice().sort((a, b) => top(a) - top(b) || pt(a).y - pt(b).y).forEach(one); if (P.cat) one('cat');
      if (mode === 'play' && gh >= 0 && $('.jg-veil').hidden) { const k = S.ans[guide], a = pt(k), b = { x: slotX(guide), y: sy - sw * .4 }, z = sel === k ? 1 : Math.min(1, (t % 2.4) / 1.5), e = z * z * (3 - 2 * z); ART.hand(c, a.x + (b.x - a.x) * e, a.y - sw * .45 + (b.y - a.y + sw * .45) * e, 1.25); }
      for (const b of bits) { c.globalAlpha = Math.min(1, b.life * 2); c.fillStyle = b.f; if (b.paper) { c.save(); c.translate(b.x, b.y); c.rotate(b.life * 4); c.fillRect(-4, -6, 8, 12); c.restore(); } else { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); } } c.globalAlpha = 1;
      if (talker) { const b = $('.jg-bubble'), p = pt(talker), w = b.offsetWidth / 2 + 8; b.style.left = Math.max(w, Math.min(W - w, p.x)) + 'px'; b.style.top = Math.max(b.offsetHeight + 62, p.y - sw * (p.s > 1.2 ? 1.85 : 1.2)) + 'px'; }
    }
    let last = 0; function frame(ms) { raf = requestAnimationFrame(frame); const dt = Math.min(.15, (ms - (last || ms)) / 1000) * A11Y.speed(), n = Math.ceil(dt / .034); last = ms; for (let i = 0; i < n; i++) step(dt / n); if (D.open && bg && S) draw(); }

    // ---- the page: pick a queue and how much help
    function menu() {
      const b = n => rec()[how + n] || 0; let next = [0, 1, 2, 3, 4, 5, 6].find(n => !b(n)); if (next === undefined) next = 7;
      A11Y.hold(Q('.jg-levels'), () => { Q('.jg-levels').innerHTML = WORDS.levels.map((w, n) => '<button type="button" data-n="' + n + '"' + (n === next ? ' class="go" data-start' : '') + '><b>' + (n < 7 ? n + 1 : '?') + '</b><span>' + w + '</span>' + stars(b(n)) + '</button>').join(''); });
      Q('.jg-levels').querySelectorAll('button').forEach(x => { x.onclick = () => begin(+x.dataset.n); });
      A11Y.hold(Q('.jg-modes'), () => { Q('.jg-modes').innerHTML = Object.keys(WORDS.modes).map(k => '<button type="button" role="radio" data-m="' + k + '" aria-checked="' + (k === how) + '" tabindex="' + (k === how ? 0 : -1) + '"><b>' + WORDS.modes[k][0] + '</b><span>' + WORDS.modes[k][1] + '</span></button>').join(''); });
      Q('.jg-modes').querySelectorAll('button').forEach(x => { const to = k => { how = k; menu(); Q('[data-m=' + k + ']').focus({ preventScroll: true }); }; x.onclick = () => to(x.dataset.m); x.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); to(how === 'help' ? 'own' : 'help'); } }; });
      Q('.jg-book summary').textContent = 'Excuses you have heard: ' + SIM.ALL.reduce((a, k) => a + heard(k).length, 0) + ' of 72'; Q('.jg-book ul').innerHTML = SIM.ALL.map(k => { const h = heard(k); return '<li' + (h.length ? '' : ' class="off"') + '>' + im(k) + '<span><b>' + nm[k] + ', ' + h.length + ' of 6</b>' + h.map(i => quote(WORDS.excuses[k][i])).join('') + '</span></li>'; }).join(''); stage();
    }
    function stage() { // the picture on the page: the gate, and seven who say they came first
      const g = Q('.jg-stage').getContext('2d'), at = { x: 360, y: 318, s: 1.12 }; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ART.back(720, 360, at, 1), 0, 0, 720, 360); g.save(); g.translate(at.x, at.y); g.scale(at.s, at.s); ART.doors(g, 0, 0, 0); g.restore(); ['ox', 'rat', 'tiger', 'dragon', 'goat', 'rooster', 'pig'].forEach((k, i) => ART.animal(g, k, 0, 360 + (i - 3) * 98, 350 - (i % 2 ? 0 : 6), 100, { flip: i > 3 }));
    }
    // The words may change size after they are drawn (another language, larger text), so the picture follows the panels.
    const eye = new ResizeObserver(() => { if (mode === 'play' && !drag) layout(); }); eye.observe($('.jg-desk')); eye.observe($('.jg-top')); listen(window, 'resize', layout); listen(window, 'assets:ready', () => { if (mode === 'menu') menu(); else { if (mode === 'play' && !drag) { desk(); incense(); } layout(); } }); listen(document, 'visibilitychange', () => { if (document.hidden) AUDIO.stop(); else if (D.open) AUDIO.play('palace'); });
    menu(); setTimeout(() => Q('.jg-m') && M.show(Q('.jg-stage'), Q('.jg-panel')), 120);
    return { root, begin, place, pick, leave, get S() { return S; }, get mode() { return mode; }, get sel() { return sel; }, get at() { return { sw, sy, qy, cx, W, H, G }; }, get P() { return P; }, slotX, stop() { leave(); eye.disconnect(); stop.abort(); } };
  }

  M.add({ id: 'jadegate', group: 'story', name: 'The Jade Emperor\u2019s gate', han: '守天门', from: 'The end of the Great Race', pic: 'dragon',
    blurb: 'You keep the gate of heaven. Work out who really finished where, spot who is fibbing, and hear some very silly excuses.',
    get about() { return WORDS.facts.map(Y); }, ours: WORDS.note, src: WORDS.sources }, jadegate);
})();
