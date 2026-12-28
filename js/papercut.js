// Paper-cut windows: a block puzzle with red paper shapes. The rules are in js/papercut-sim.js. The windows to choose from are on the page (.pcw-m); the game fills the screen (dialog.pcw).
(() => {
  const M = MINI, data = M.store, SIM = PAPERCUT, LV = SIM.LEVELS, CAT = LV.length - 1, calm = () => A11Y.calm(), INK = '#2a1410';
  const rec = () => data.papercut || {}, mark = (k, v = 1) => { const r = data.papercut = data.papercut || {}; if (!(r[k] >= v)) { r[k] = v; M.keep(); } }; // w0..w11: stars, best: pictures lit in Cat's window, s_: help seen
  const NAMES = { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig', cat: 'Cat' }, NAME = k => k === 'goat' ? YANG.name : NAMES[k], LOOK = k => k === 'goat' ? YANG.form : k; // Goat, Sheep or Ram, as chosen
  const src = k => 'assets/windows/' + LOOK(k) + '.webp';

  // ---- every word the player reads. js/lang/ has the translations: sentences with a name or a number in them are patterns there.
  const WORDS = {
    // one true thing for each window, shown when it is finished
    FACTS: {
      rat: ['Rats at the wedding', 'Rats and rabbits have lots of babies, so they appear in paper-cuts made for weddings.'],
      ox: ['Window flowers', 'Paper-cuts for windows are called chuang hua, which means window flowers. In northern China people paste them up to welcome the new season.'],
      tiger: ['Out with the old', 'People like to put up fresh paper-cuts each New Year. Taking down last year’s is part of a clean start.'],
      rabbit: ['Windows made of paper', 'Traditional houses had paper in their windows, not glass. At night the light inside made the paper-cuts glow for people walking by.'],
      dragon: ['Fold, then cut', 'Fold paper once before you cut, and it opens into a mirror picture. Fold it twice for a square pattern, three times for one with six sides.'],
      snake: ['Snake and Rabbit', 'A paper-cut of a snake holding a rabbit is a wish for good fortune.'],
      horse: ['As round as the moon', 'Chinese gardens often have round doorways in their walls. They are called moon gates.'],
      goat: ['A treasure of the world', 'In 2009 UNESCO put Chinese paper-cutting on its list of the world’s living traditions.'],
      monkey: ['Paper keeps out the wind', 'Window paper was oiled and made from things like mulberry bark or rice straw. Most villages had no glass windows until about 1950.'],
      rooster: ['Animals on the glass', 'In north-east China, window flowers show pigs, roosters, cabbages, and children with fish.'],
      dog: ['Eight at once', 'A paper cutter can fasten up to eight sheets together and cut them all in one go.'],
      pig: ['Very old paper', 'One of the oldest paper-cuts ever found is about 1,500 years old. The dry air of north-west China kept it safe.']
    },
    NEWS: {
      old: ['Last year’s paper', 'Some panes still have old, faded paper on them. You can’t cover it. Fill the line it is in, and it comes off.'],
      fold: ['Folded paper', 'A shape with a dotted line is folded. Put it on one side, and its mirror image opens on the other side too.'],
      moon: ['A round window', 'The lines at the edge are short, so they fill up fast. The ones in the middle are long.'],
      wind: ['A draught!', 'Every few shapes, the wind blows all the loose paper one pane along. The arrow shows which way. It can fill a line for you!'],
      cat: ['Cat’s window', 'Cat wants every picture there is! When one is finished, the next begins, with a new rule. How many can you light up?']
    },
    drag: 'Drag a shape into the window.', fill: 'Now fill a whole line, across or down.', shine: 'The picture shines through! Light up every pane.', fold: 'Folded! It opens on both sides.',
    many: (n, b) => `${['', '', 'Double', 'Triple', 'Four-line'][n] || 'Giant'} cut!${b ? ` ${b} extra pane${b > 1 ? 's' : ''} lit.` : ''}`, left: n => n === 1 ? 'Only 1 dark pane left!' : `Only ${n} dark panes left.`,
    no: 'It doesn’t fit there.', stuck: 'No shape fits. Press Scissors, then a shape.', snip: 'Tap a shape. It is cut down to one small piece.', snipped: 'Snip! One small piece.', none: 'No scissors left.', off: 'The window is clear again.', small: 'That one is already as small as it gets.',
    wind: d => `Whoosh! The paper blows ${d > 0 ? 'right' : 'left'}.`, blow: (d, n) => `Wind blows ${d > 0 ? 'right' : 'left'} ${n === 1 ? 'after this shape' : 'in ' + n + ' shapes'}`, pic: k => `${NAME(k)} is lit! Here comes the next picture.`,
    tap: 'Now tap the window.', keys: 'Arrows move it, Enter puts it down.', at: (x, y, ok) => `Row ${y + 1}, column ${x + 1}. ${ok ? 'It fits.' : 'It doesn’t fit there.'}`, piece: (i, n, f) => `Shape ${i + 1}, ${n === 1 ? '1 pane' : n + ' panes'}.${f ? ' It is folded.' : ''}`,
    of: k => NAME(k) + '’s window', lit: k => NAME(k) + '’s window is lit!', pictures: n => n === 1 ? '1 picture' : n + ' pictures'
  };

  // ---- the pictures: the wall, the window, and red paper with patterns cut out of it. Nothing here knows the rules.
  const ART = (() => {
    const RED = ['#d4142f', '#e0264a', '#c20f3a', '#db2a22', '#cf1746', '#c81a1a'], cache = {}, cuts = {};
    const mk = (w, h) => { const q = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(w)); q.height = Math.max(1, Math.ceil(h)); return q; }, pic = k => { const id = LOOK(k); if (!cuts[id]) { cuts[id] = new Image(); cuts[id].src = src(k); } return cuts[id]; };
    function petal(g, x, y, r, n, turn = -Math.PI / 2) { for (let i = 0; i < n; i++) { const t = turn + i * 2 * Math.PI / n; g.moveTo(x + Math.cos(t) * r * .62 + r * .36, y + Math.sin(t) * r * .62); g.arc(x + Math.cos(t) * r * .62, y + Math.sin(t) * r * .62, r * .36, 0, 7); } }
    // what is cut out of one square of paper, for each of the six patterns
    const HOLES = [
      (g, s) => petal(g, s / 2, s / 2, s * .27, 5),
      (g, s) => { g.arc(s / 2, s / 2, s * .24, 0, 7); g.rect(s * .42, s * .42, s * .16, s * .16); },
      (g, s) => { for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2, x = s / 2 + Math.cos(t) * s * .17, y = s / 2 + Math.sin(t) * s * .17, r = s * .115; g.moveTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.lineTo(x, y - r); g.closePath(); } },
      (g, s) => { for (const [y, q] of [[.36, 0], [.5, 1], [.64, 0]]) for (const x of q ? [.32, .5, .68] : [.41, .59]) { g.moveTo(s * (x - .08), s * y); g.arc(s * x, s * y, s * .08, Math.PI, 0); g.quadraticCurveTo(s * x, s * (y + .05), s * (x - .08), s * y); } },
      (g, s) => { for (const m of [-1, 1]) { g.moveTo(s * (.5 + m * .04), s * .5); g.bezierCurveTo(s * (.5 + m * .1), s * .22, s * (.5 + m * .32), s * .26, s * (.5 + m * .24), s * .5); g.bezierCurveTo(s * (.5 + m * .32), s * .7, s * (.5 + m * .12), s * .76, s * (.5 + m * .04), s * .5); } },
      (g, s) => petal(g, s / 2, s / 2, s * .27, 8, 0)
    ];
    // one square of paper. mask says which sides join on to more of the same shape: 1 up, 2 right, 4 down, 8 left
    function tile(s, m, mask, kind = 'new') {
      const key = [s, m, mask, kind].join(); if (cache[key]) return cache[key]; const q = mk(s, s), g = q.getContext('2d'), old = kind === 'old', i = Math.max(1, s * .035), r = s * .13;
      const a = mask & 8 ? 0 : i, b = mask & 1 ? 0 : i, c = s - (mask & 2 ? 0 : i), d = s - (mask & 4 ? 0 : i), R = (x, y) => mask & x || mask & y ? 0 : r;
      g.beginPath(); g.moveTo(a + R(8, 1), b); g.lineTo(c - R(1, 2), b); g.arcTo(c, b, c, b + R(1, 2), R(1, 2)); g.lineTo(c, d - R(2, 4)); g.arcTo(c, d, c - R(2, 4), d, R(2, 4)); g.lineTo(a + R(4, 8), d); g.arcTo(a, d, a, d - R(4, 8), R(4, 8)); g.lineTo(a, b + R(8, 1)); g.arcTo(a, b, a + R(8, 1), b, R(8, 1)); g.closePath();
      g.fillStyle = old ? '#a98f92' : RED[m]; g.fill();
      if (old) { g.strokeStyle = '#7d666d'; g.lineWidth = Math.max(1, s * .035); g.beginPath(); g.moveTo(s * .2, s * .28); g.lineTo(s * .42, s * .4); g.lineTo(s * .36, s * .58); g.lineTo(s * .62, s * .7); g.moveTo(s * .7, s * .2); g.lineTo(s * .62, s * .36); g.lineTo(s * .8, s * .46); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(s, s); g.lineTo(s * .74, s); g.lineTo(s * .8, s * .86); g.lineTo(s * .9, s * .84); g.lineTo(s, s * .7); g.moveTo(0, 0); g.lineTo(s * .22, 0); g.lineTo(s * .13, s * .12); g.lineTo(0, s * .18); g.fill(); }
      else {
        // a lighter line just inside the edge, small teeth along the free sides, then the pattern
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); const n = 4, h = s * .085, in0 = s * .11, w = (s - 2 * in0) / n; for (let z = 0; z < 4; z++) if (!(mask & [1, 2, 4, 8][z])) for (let k = 0; k < n; k++) [[in0 + k * w + w * .15, i + s * .055], [in0 + k * w + w * .85, i + s * .055], [in0 + (k + .5) * w, i + s * .055 + h]].forEach(([x, y], j) => { const [X, Y] = z === 0 ? [x, y] : z === 1 ? [s - y, x] : z === 2 ? [x, s - y] : [y, x]; j ? g.lineTo(X, Y) : g.moveTo(X, Y); });
        g.fill(); g.beginPath(); HOLES[m](g, s); g.fill('evenodd');
      }
      return cache[key] = q;
    }
    const maskOf = (has, x, y) => (has(x, y - 1) ? 1 : 0) | (has(x + 1, y) ? 2 : 0) | (has(x, y + 1) ? 4 : 0) | (has(x - 1, y) ? 8 : 0);
    function shape(g, form, m, x, y, s, alpha = 1, px = Math.round(s * 2)) { const has = (a, b) => form.some(q => q[0] === a && q[1] === b); g.globalAlpha = alpha; for (const [a, b] of form) g.drawImage(tile(px, m, maskOf(has, a, b)), x + a * s, y + b * s, s, s); g.globalAlpha = 1; }
    // the animal's picture in another colour
    function tint(a, size, col) { const k = ['t', LOOK(a), size, col].join(); if (cache[k]) return cache[k]; const q = mk(size, size), g = q.getContext('2d'), i = pic(a); if (!i.naturalWidth) return q; g.drawImage(i, 0, 0, size, size); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, size, size); return cache[k] = q; }
    // a brick wall at night
    function wall(W, H, D) {
      const q = mk(W * D, H * D), g = q.getContext('2d'); g.scale(D, D); g.fillStyle = '#27305c'; g.fillRect(0, 0, W, H); const h = 22, w = 58; let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
      for (let y = 0, k = 0; y < H; y += h, k++) for (let x = -(k % 2) * w / 2; x < W; x += w) { g.fillStyle = ['#323d70', '#36427a', '#2e3868', '#3a4680'][Math.floor(r() * 4)]; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); }
      const v = g.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .3, W / 2, H * .45, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(20,20,60,0)'); v.addColorStop(1, 'rgba(12,12,44,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return q;
    }
    return { tile, shape, tint, wall, maskOf, pic, wipe() { for (const k in cache) delete cache[k]; } };
  })();
  const DEMO = { // small moving pictures for the new rules
    old: g => { const s = 40; for (let i = 0; i < 5; i++) { g.fillStyle = '#a9b5d8'; g.fillRect(20 + i * s, 20, s - 1, s - 1); g.drawImage(ART.tile(80, 0, i === 2 ? 0 : i === 0 || i === 3 ? 2 : 8, i === 2 ? 'old' : 'new'), 20 + i * s, 20, s, s); } },
    fold: g => { const s = 26, f = [[0, 0], [0, 1], [1, 1]]; ART.shape(g, f, 0, 56, 14, s); ART.shape(g, f.map(([a, b]) => [1 - a, b]), 0, 132, 14, s, .5); g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(120, 4); g.lineTo(120, 76); g.stroke(); },
    moon: g => { const s = 9; for (let i = 0; i < 64; i++) if (SIM.inMoon(8, i % 8, i / 8 | 0)) { g.fillStyle = '#ffdf8c'; g.fillRect(84 + i % 8 * s, 4 + (i / 8 | 0) * s, s - 1, s - 1); } },
    wind: g => { ART.shape(g, [[0, 0], [0, 1], [1, 1]], 0, 40, 14, 26, .35); ART.shape(g, [[0, 0], [0, 1], [1, 1]], 0, 66, 14, 26); g.strokeStyle = '#0b6d8c'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(140, 40); g.lineTo(196, 40); g.moveTo(180, 24); g.lineTo(197, 40); g.lineTo(180, 56); g.stroke(); }
  };

  // Unfinished windows wait here, one for each animal. They stay on this device: a save link has the stars only.
  const DESK = 'gr-papercut', last = { n: -1 };
  function desk() { const o = {}; last.n = -1; try { const q = JSON.parse(localStorage.getItem(DESK) || '{}'), g = q && q.games; for (let i = 0; i <= CAT; i++) if (g && SIM.good(g[i]) && g[i].lv === i) o[i] = g[i]; if (o[q.last]) last.n = q.last; } catch (e) {} return o; }
  const star = on => `<svg${on ? ' class="on"' : ''} viewBox="0 0 24 24"><path d="M12 2l3 7 7.5.6-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5L9 9z"/></svg>`, stars = n => `<span class="pcw-st" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`, im = k => `<img alt="" src="${src(k)}" width="640" height="640">`;

  function papercut(root) {
    root.innerHTML = '<div class="pcw-m"><p class="pcw-lead">Light up every window for New Year!</p><div class="pcw-levels"></div></div><details class="pcw-book"><summary></summary><ul></ul></details>' +
      '<dialog class="pcw" aria-label="Paper-cut windows"><canvas class="pcw-c" tabindex="0" role="application" aria-label="The window and your three shapes. Left and right arrows choose a shape, Enter takes it and puts it down, Escape puts it back."></canvas>' +
      '<div class="pcw-hud"><div class="pcw-top"><button class="pcw-sq" data-b="menu" type="button" aria-label="Back to all windows"><svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg></button><div class="pcw-who"><b class="pcw-name"></b><span class="pcw-bar"><i></i><em></em></span></div><button class="pcw-cut" data-b="cut" type="button"><svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.7L21 17M8.5 16.3L21 7"/></svg><b></b></button><button class="pcw-sq" data-b="sound" type="button"></button></div>' +
      '<p class="pcw-wind" hidden></p><p class="pcw-say" role="status"></p></div>' +
      '<div class="pcw-splash" hidden></div><div class="pcw-veil" hidden><div class="pcw-card" role="dialog" aria-modal="true" aria-labelledby="pcw-card-t" tabindex="-1"></div></div></dialog>';
    const Q = s => root.querySelector(s), D = Q('.pcw'), $ = s => D.querySelector(s), cv = $('.pcw-c'), c = cv.getContext('2d'), stop = new AbortController(), listen = (el, k, f) => el.addEventListener(k, f, { signal: stop.signal });
    let games = desk(), W = 0, H = 0, dpr = 1, side = false, u = 40, bx = 0, by = 0, tr = { x: 0, y: 0, w: 0, h: 0 }, wall = null, S = null, vis = null, mode = 'menu', busy = false, gen = 0, t = 0, held = null, sel = -1, cutting = false, glow = 0, red = 0, bits = [], flash = [], slide = null, pop = [0, 0, 0], guide = false, raf = 0;
    const flakes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2, v: .02 + Math.random() * .03 }));
    // Waiting goes by the game's own clock, so it is slower when the player asked for that, and stands still while a panel is open.
    let due = []; const later = (s, f) => due.push([t + s, f]), wait = s => new Promise(r => later(s, r));
    async function tween(s, f) { const me = gen, t0 = t; for (;;) { const k = Math.min(1, (t - t0) / s); f(k); if (k >= 1 || me !== gen) return; await wait(0); } }
    const say = s => { $('.pcw-say').textContent = s; };
    let read = ''; function fitSay() { const e = $('.pcw-say'); if (e.textContent === read) return; read = e.textContent; e.classList.remove('sm'); if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) e.classList.add('sm'); } // a long line gets smaller letters, so that the window never moves

    function layout() {
      if (!D.open || !S) return; W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; wall = ART.wall(W, H, dpr > 1 ? 1.5 : 1); read = '';
      const css = getComputedStyle(D), v = k => parseFloat(css.getPropertyValue(k)) || 0, st = v('--st'), sb = v('--sb'), sl = v('--sl'), w = W - sl - v('--sr'), h = H - st - sb, big = Math.min(v('--ts') || 1, 1.35), n = S.n, F = .9, hud = $('.pcw-hud'); // F: how much of a pane the frame takes, both sides together
      side = w > h * 1.12; D.classList.toggle('side', side); hud.style.cssText = '';
      if (side) {
        const pw = Math.max(270, Math.min(400, w * .36)) * Math.min(big, 1.15); u = Math.floor(Math.min((h - 24) / (n + F), (w - pw - 36) / (n + F), 84)); const B = u * (n + F), x0 = sl + (w - B - pw - 20) / 2, mid = st + h / 2; bx = x0 + u * F / 2; by = mid - u * n / 2;
        hud.style.left = x0 + B + 20 + 'px'; hud.style.width = pw + 'px'; hud.style.top = Math.max(st, mid - B / 2 - 8) + 'px'; const top = hud.getBoundingClientRect().bottom + 6; tr = { x: x0 + B + 20, y: top, w: pw, h: Math.min(st + h - 10 - top, mid + B / 2 - top, pw * .8) };
      } else {
        hud.style.width = Math.min(w, 720) + 'px'; hud.style.left = sl + (w - Math.min(w, 720)) / 2 + 'px'; hud.style.top = st + 'px'; const top = hud.getBoundingClientRect().bottom + 6, end = st + h, min = Math.max(108, Math.min(230, h * .19)); u = Math.floor(Math.min((w - 12) / (n + F), (end - top - min - 14) / (n + F), 88)); const B = u * (n + F), spare = end - top - B - min - 14; bx = sl + (w - u * n) / 2; by = top + u * F / 2 + Math.max(0, spare * .2);
        const ty = by + u * (n + F / 2) + 8; tr = { x: sl + Math.max(6, (w - 640) / 2), y: ty, w: Math.min(w - 12, 640), h: Math.min(end - ty - 6, 250) };
      }
    }
    const slot = i => ({ x: tr.x + tr.w * (i + .5) / 3, y: tr.y + tr.h / 2, w: tr.w / 3 });

    // ---- drawing
    const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    const pane = i => [bx + i % S.n * u, by + Math.floor(i / S.n) * u];
    function frame() {
      const n = S.n, B = u * n, f = u * .45, moon = !!LV[S.lv].moon;
      c.save(); const g = c.createRadialGradient(bx + B / 2, by + B / 2, B * .3, bx + B / 2, by + B / 2, B * .95); g.addColorStop(0, `rgba(255,200,90,${.1 + glow * .5})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(bx - B, by - B, B * 3, B * 3);
      c.fillStyle = '#8e1424'; c.strokeStyle = INK; c.lineWidth = Math.max(2.5, u * .07); rr(bx - f + 2, by - f + 2, B + 2 * f - 4, B + 2 * f - 4, moon ? u * 3.2 : u * .3); c.fill(); c.stroke(); c.strokeStyle = '#d9a441'; c.lineWidth = Math.max(1.5, u * .04); rr(bx - f * .5, by - f * .5, B + f, B + f, moon ? u * 2.9 : u * .16); c.stroke();
      if (!moon) { c.fillStyle = '#5c2a1e'; c.fillRect(bx - 1.5, by - 1.5, B + 3, B + 3); }
      else { c.fillStyle = '#5c2a1e'; c.beginPath(); for (let i = 0; i < n * n; i++) if (S.g[i] !== -1) { const [x, y] = pane(i); c.rect(x - 3, y - 3, u + 6, u + 6); } c.fill(); }
      // snow on the sill
      c.fillStyle = '#eef3ff'; const sx = moon ? bx + u * 2.4 : bx - f, sw = moon ? B - u * 4.8 : B + 2 * f, q = moon ? 6 : 12; c.beginPath(); c.moveTo(sx, by - f + 5); for (let i = 0; i <= q; i++) { const x = sx + sw * i / q; c.quadraticCurveTo(x - sw / q / 2, by - f - 7 - (i * 37 % 5), x, by - f + 3 + (i % 3)); } c.closePath(); c.fill(); c.restore();
    }
    function board() {
      const n = S.n, B = u * n, L = SIM.picture(vis.S), a = LV[L].a, gold = ART.tint(a, Math.round(B * dpr), '#e79a2b'), full = red > 0 ? ART.tint(a, Math.round(B * dpr), '#c8102e') : null, line = Math.max(1, u * .03);
      for (let i = 0; i < n * n; i++) { if (S.g[i] === -1) continue; const [x, y] = pane(i), on = vis.done[i]; c.fillStyle = on ? '#ffdf8c' : '#a9b5d8'; c.fillRect(x + line, y + line, u - 2 * line, u - 2 * line); if (on) c.drawImage(gold, (x - bx) * dpr, (y - by) * dpr, u * dpr, u * dpr, x, y, u, u); else { c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(x + line, y + line); c.lineTo(x + u * .6, y + line); c.lineTo(x + line, y + u * .6); c.fill(); } }
      if (red > 0) { c.save(); c.beginPath(); for (let i = 0; i < n * n; i++) if (S.g[i] !== -1) { const [x, y] = pane(i); c.rect(x, y, u, u); } c.clip(); c.globalAlpha = Math.min(1, red); c.fillStyle = '#fff0c4'; c.fillRect(bx, by, B, B); c.drawImage(full, bx, by, B, B); c.restore(); }
      // where a folded shape would open
      if (S.tray.some(p => p && p.fold)) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(bx + B / 2, by); c.lineTo(bx + B / 2, by + B); c.stroke(); c.restore(); }
      const has = (v, x, y) => x >= 0 && y >= 0 && x < n && y < n && v > 1 && vis.g[y * n + x] === v;
      for (let i = 0; i < n * n; i++) { const v = vis.g[i]; if (v < 1) continue; let [x, y] = pane(i); if (slide && slide.to[i] !== undefined) x -= slide.d * u * (1 - slide.k); c.drawImage(ART.tile(Math.round(u * dpr), v === 1 ? 0 : v % SIM.MOTIFS, v === 1 ? 0 : ART.maskOf((a, b) => has(v, a, b), i % n, i / n | 0), v === 1 ? 'old' : 'new'), x, y, u, u); }
      for (const f of flash) { const [x, y] = pane(f.i), k = Math.max(0, f.t); if (f.t > f.life) continue; const q = k / f.life; c.globalAlpha = 1 - q; if (f.v) { c.save(); c.translate(x + u / 2, y + u / 2 + q * u * .5); c.rotate(q * f.r); c.scale(1 - q * .5, 1 - q * .5); c.drawImage(ART.tile(Math.round(u * dpr), f.v === 1 ? 0 : f.v % SIM.MOTIFS, 0, f.v === 1 ? 'old' : 'new'), -u / 2, -u / 2, u, u); c.restore(); } c.fillStyle = '#fffbe0'; c.globalAlpha = Math.max(0, .9 - q * 1.6); c.fillRect(x, y, u, u); c.globalAlpha = 1; }
    }
    // the shape in the hand: where it would land, and which lines it would fill
    function aim() {
      const h = held; if (!h || !S.tray[h.i]) return; const p = S.tray[h.i], [w, hh] = SIM.dims(p), C = h.at && SIM.cells(S, p, ...h.at), good = h.at && SIM.fits(S, p, ...h.at);
      if (good) { for (const l of SIM.full(S, good)) for (const i of l) { const [x, y] = pane(i); c.fillStyle = 'rgba(255,246,170,.75)'; c.fillRect(x, y, u, u); } const set = new Set(good); for (const i of good) { const [x, y] = pane(i); c.globalAlpha = .55; c.drawImage(ART.tile(Math.round(u * dpr), p.m, ART.maskOf((a, b) => a >= 0 && a < S.n && set.has(b * S.n + a), i % S.n, i / S.n | 0)), x, y, u, u); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, u - 4, u - 4); } }
      else if (h.key && C) for (const i of C) { const [x, y] = pane(i); c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([5, 4]); c.strokeRect(x + 3, y + 3, u - 6, u - 6); c.setLineDash([]); if (S.g[i] !== 0) { c.beginPath(); c.moveTo(x + u * .3, y + u * .3); c.lineTo(x + u * .7, y + u * .7); c.moveTo(x + u * .7, y + u * .3); c.lineTo(x + u * .3, y + u * .7); c.stroke(); } }
      if (!h.key && h.moved) { c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 12; c.shadowOffsetY = 8; ART.shape(c, SIM.form(p), p.m, h.x - w * u / 2, h.y - hh * u / 2, u, .96, Math.round(u * dpr)); c.restore(); }
    }
    function tray() {
      c.save(); c.fillStyle = '#b8182c'; c.strokeStyle = INK; c.lineWidth = 3; rr(tr.x, tr.y, tr.w, tr.h, 18); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,214,120,.6)'; c.lineWidth = 1.5; rr(tr.x + 6, tr.y + 6, tr.w - 12, tr.h - 12, 13); c.stroke(); c.restore();
      for (let i = 0; i < 3; i++) {
        const p = S.tray[i], q = slot(i), hot = cutting && p && !(SIM.form(p).length === 1 && !p.fold); c.fillStyle = hot ? '#ffc93a' : sel === i || (held && held.i === i) ? '#fff' : '#ffeccb'; rr(q.x - q.w / 2 + 11, tr.y + 11, q.w - 22, tr.h - 22, 12); c.fill(); if (hot || sel === i) { c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
        if (!p || (held && held.i === i && held.moved && !held.key)) continue; const [w, h] = SIM.dims(p), dead = !SIM.spots(S, p).length, k = calm() ? 1 : Math.min(1, pop[i]), room = q.w - 30, wide = p.fold ? w * 2 + .4 : w, S0 = Math.min(u * .62, room / wide, (tr.h - 34) / h), s = S0 * (.6 + .4 * Math.max(0, k)), px = Math.round(S0 * dpr), x = q.x - wide * s / 2, y = q.y - h * s / 2, al = dead && !cutting ? .35 : 1;
        ART.shape(c, SIM.form(p), p.m, x, y, s, al, px);
        if (p.fold) { ART.shape(c, SIM.form(p).map(([a, b]) => [w - 1 - a, b]), p.m, x + (w + .4) * s, y, s, al * .4, px); c.strokeStyle = INK; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(q.x, y - 8); c.lineTo(q.x, y + h * s + 8); c.stroke(); c.setLineDash([]); }
      }
    }
    function hand() { // the first time: show how to drag
      const i = S.tray.findIndex(p => p), p = S.tray[i], q = p && SIM.spots(S, p); if (!q || !q.length) return; const [x, y] = q[q.length >> 1], [w, h] = SIM.dims(p), a = slot(i), b = { x: bx + (x + w / 2) * u, y: by + (y + h / 2) * u }; let k = calm() ? 1 : Math.min(1, Math.max(0, (t % 2.4 - .4) / 1.2)); k = k * k * (3 - 2 * k); const X = a.x + (b.x - a.x) * k, Y = a.y + (b.y - a.y) * k;
      ART.shape(c, SIM.form(p), p.m, X - w * u / 2, Y - h * u / 2, u, .5, Math.round(u * dpr)); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(X, Y + 6, 13, 0, 7); c.fill(); c.stroke();
    }
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(wall, 0, 0, W, H);
      if (!calm()) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); for (const f of flakes) { const x = ((f.x + Math.sin(t * .5 + f.y * 9) * .01) % 1 + 1) % 1 * W, y = f.y * H; c.moveTo(x + f.r, y); c.arc(x, y, f.r, 0, 7); } c.fill(); }
      frame(); board(); tray(); if (guide && !held && mode === 'play') hand(); aim();
      if (slide) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = bx + ((i * .37 + slide.k * 1.3 * slide.d) % 1 + 1) % 1 * u * S.n, y = by + (i + .5) / 7 * u * S.n; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * .7, y - u * .3, x + u * 1.4, y); c.stroke(); } }
      for (const b of bits) { c.globalAlpha = Math.min(1, b.life * 2); c.fillStyle = b.f; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); c.restore(); } c.globalAlpha = 1;
    }
    function step(d) {
      t += d; if (due.some(q => q[0] <= t)) { const now = due.filter(q => q[0] <= t); due = due.filter(q => q[0] > t); now.forEach(q => q[1]()); } if (!S) return;
      for (const f of flakes) { f.y += f.v * d * 2; if (f.y > 1) { f.y = 0; f.x = Math.random(); } } for (const f of flash) f.t += d; flash = flash.filter(f => f.t < f.life);
      for (const b of bits) { b.x += b.vx * d; b.y += b.vy * d; b.vy += b.g * d; b.a += b.w * d; b.life -= d; } bits = bits.filter(b => b.life > 0); for (let i = 0; i < 3; i++) pop[i] += d * 5; glow += ((mode === 'won' ? 1 : 1 - SIM.covered(vis.S) / SIM.panes(S)) - glow) * Math.min(1, d * 3);
    }
    let was = 0; function tick(ms) { raf = requestAnimationFrame(tick); const d = Math.min(.05, (ms - (was || ms)) / 1000) * A11Y.speed(); was = ms; step(d); if (D.open && S && wall) { draw(); fitSay(); } }
    function burst(i, n = 5) { if (calm()) return; const [x, y] = pane(i); for (let k = 0; k < n; k++) bits.push({ x: x + u / 2, y: y + u / 2, vx: (Math.random() - .5) * 220, vy: -60 - Math.random() * 160, g: 420, r: 2 + Math.random() * 4, a: Math.random() * 6, w: (Math.random() - .5) * 12, life: .8, f: ['#d4142f', '#ffc93a', '#fff'][k % 3] }); }
    function confetti() { if (calm()) return; for (let i = 0; i < 80; i++) bits.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 60, vy: 90 + Math.random() * 130, g: 20, r: 5, a: Math.random() * 6, w: (Math.random() - .5) * 8, life: 3.5, f: ['#d4142f', '#ffc93a', '#fff', '#ff8a5c'][i % 4] }); }

    function hud() {
      const L = LV[S.lv], all = SIM.panes(S), lit = all - SIM.covered(S); $('.pcw-name').textContent = L.endless ? 'Cat, picture ' + (S.pics + 1) : WORDS.of(L.a); $('.pcw-bar em').textContent = lit + ' of ' + all + ' lit'; $('.pcw-bar i').style.width = lit / all * 100 + '%';
      const b = $('.pcw-cut'), w = $('.pcw-wind'), off = w.hidden; b.querySelector('b').textContent = S.cut; b.setAttribute('aria-label', 'Scissors, ' + S.cut + ' left'); b.setAttribute('aria-pressed', cutting); b.classList.toggle('call', !S.over && S.cut > 0 && !cutting && SIM.stuck(S)); b.classList.toggle('off', !S.cut);
      w.hidden = !S.rule.wind; if (S.rule.wind) { w.className = 'pcw-wind' + (S.dir < 0 ? ' l' : '') + (S.blow === 1 ? ' now' : ''); w.innerHTML = '<svg viewBox="0 0 34 20"><path d="M2 7h20q6 0 6-4M2 13h27M24 8l6 5-6 5"/></svg><span>' + WORDS.blow(S.dir, S.blow) + '</span>'; } if (off !== w.hidden) layout();
    }
    // play back what the rules say happened, one thing at a time
    async function run(evs) {
      const me = gen; busy = true; for (const e of evs) {
        if (me !== gen) return;
        if (e.k === 'put') { vis.g = e.g; AUDIO.fx('bump'); await wait(.09); }
        if (e.k === 'clear') { const old = vis.g; AUDIO.fx('card'); if (e.n > 1) later(.16, () => AUDIO.fx('coin')); e.c.forEach((i, k) => { flash.push({ i, v: old[i], t: -(k % S.n) * .025, life: .45, r: (Math.random() - .5) * 2 }); burst(i, 3); }); for (const i of e.bonus) { flash.push({ i, v: 0, t: 0, life: .7, r: 0 }); burst(i, 6); } vis.g = e.g; vis.done = e.done; const left = e.done.reduce((q, d, i) => q + (!d && S.g[i] !== -1), 0); say(e.n > 1 ? WORDS.many(e.n, e.bonus.length) : !rec().s_clear ? WORDS.shine : left && left <= 9 ? WORDS.left(left) : ''); if (e.n > 2) big(WORDS.many(e.n, 0), .9); mark('s_clear'); await wait(.42); }
        if (e.k === 'wind') { say(WORDS.wind(e.d)); AUDIO.fx('wind'); const to = {}; for (const [, b] of e.moves) to[b] = 1; slide = { d: e.d, to, k: 0 }; vis.g = e.g; await tween(calm() ? .3 : .65, k => { if (slide) slide.k = k * k * (3 - 2 * k); }); if (me !== gen) return; slide = null; await wait(.12); }
        if (e.k === 'snip') { AUDIO.fx('jump'); pop[e.t] = 0; say(WORDS.snipped); await wait(.15); }
        if (e.k === 'pic') { const a = LV[(e.n + 11) % 13].a; red = 1; AUDIO.fx('cheer'); confetti(); say(WORDS.pic(a)); big(NAME(a) + ' is lit!', 1.4); mark('best', e.n); await wait(1.5); if (me !== gen) return; red = 0; vis = { g: e.g, done: e.done, S: SIM.copy(S) }; for (const k of ['old', 'fold', 'wind'].filter(k => S.rule[k] && !rec()['s_' + k])) { await news(k); if (me !== gen) return; } }
        if (e.k === 'deal') { pop = [0, -.4, -.8]; AUDIO.fx('beep'); }
        if (e.k === 'sweep') { vis.g.forEach((v, i) => { if (v > 1) { flash.push({ i, v, t: -Math.random() * .2, life: .6, r: (Math.random() - .5) * 3 }); burst(i, 2); } }); vis.g = e.g; AUDIO.fx('wind'); say(WORDS.off); await wait(.6); }
        if (e.k === 'stuck') { say(WORDS.stuck); AUDIO.fx('beep'); }
        if (e.k === 'win') return won();
        if (e.k === 'over') { await wait(.5); if (me === gen) over(); return; }
      }
      if (me !== gen) return; vis = { g: S.g.slice(), done: S.done.slice(), S }; busy = false; hud();
    }
    // The window on the wall is kept after every shape. A full one is kept too, so that it can still be shaken off after a break.
    function keep() { if (S.over === 1 || (S.over && LV[S.lv].endless)) { delete games[S.lv]; last.n = -1; } else { games[S.lv] = S.over ? { ...S, over: 0 } : S; last.n = S.lv; } try { localStorage.setItem(DESK, JSON.stringify({ games, last: last.n })); } catch (e) {} }
    let bigN = 0; function big(s, sec) { const e = $('.pcw-splash'), id = ++bigN; e.textContent = s; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; later(sec, () => { if (id === bigN) e.hidden = true; }); }
    const nobusy = async () => { while (busy) await wait(.03); };
    async function put(i, x, y) { const me = gen; await nobusy(); if (me !== gen || mode !== 'play') return; const ev = SIM.place(S, i, x, y); if (!ev) return; held = null; sel = -1; cutting = false; if (guide) { guide = false; mark('s_drag'); say(WORDS.fill); } else say(!rec().s_clear && S.used < 4 ? WORDS.fill : ''); keep(); hud(); run(ev); }
    async function snip(i) { const me = gen; await nobusy(); if (me !== gen || mode !== 'play' || !S.tray[i]) return; cutting = false; const ev = SIM.snip(S, i); if (!ev) { say(S.cut ? WORDS.small : WORDS.none); hud(); return; } sel = -1; keep(); hud(); run(ev); }
    function scissors() { if (mode !== 'play') return; if (!S.cut) { say(WORDS.none); return; } cutting = !cutting; held = null; sel = -1; say(cutting ? WORDS.snip : SIM.stuck(S) ? WORDS.stuck : ''); hud(); }

    async function won() {
      const me = gen, lv = S.lv, n = SIM.stars(S), a = LV[lv].a, all0 = lit(), F = WORDS.FACTS[a]; mode = 'won'; mark('w' + lv, n); hud(); say(''); held = null; AUDIO.fx('finish');
      vis.g.forEach((v, i) => { if (v > 0) flash.push({ i, v, t: -Math.random() * .3, life: .6, r: 1 }); }); vis.g = vis.g.map(v => v > 0 ? 0 : v); await tween(.7, k => { red = Math.max(red, k); }); if (me !== gen) return;
      confetti(); AUDIO.fx('cheer'); big(WORDS.lit(a), 1.9); await wait(2); if (me !== gen) return; const all = all0 < CAT && lit() === CAT, next = lv + 1;
      card('<div class="pcw-win">' + im(a) + '</div><h2 id="pcw-card-t">' + (all ? 'Every window is lit!' : WORDS.lit(a)) + '</h2>' + stars(n) + '<p class="pcw-small">' + (n === 3 ? 'You didn’t need the scissors!' : S.swept ? 'Finish without a full window for more stars.' : 'Each pair of scissors you keep is a star.') + '</p><p class="pcw-why"><b>' + F[0] + '</b><span>' + F[1] + '</span></p>', [[next === CAT ? WORDS.of('cat') : 'Next: ' + NAME(LV[next].a), () => begin(next)], ['All windows', leave, 1]], leave);
    }
    const lit = () => LV.filter((_, i) => i < CAT && rec()['w' + i]).length;
    function over() {
      mode = 'over'; hud(); if (LV[S.lv].endless) { const rest = S.pics > 0 && S.pics >= (rec().best || 0) ? 'That is your best yet!' : rec().best ? 'Your best is ' + rec().best + '.' : ''; return card('<div class="pcw-win">' + im('cat') + '</div><h2 id="pcw-card-t">' + WORDS.pictures(S.pics) + ' lit!</h2><p>The window is full. You filled ' + (S.lines === 1 ? '1 line' : S.lines + ' lines') + '. ' + rest + '</p>', [['Play again', () => begin(S.lv, true)], ['All windows', leave, 1]], leave); }
      card('<h2 id="pcw-card-t">The window is full</h2><p>No shape fits, and the scissors are gone. You can shake off the loose paper and keep your picture, for one star.</p>', [['Shake it off', () => { shut(); mode = 'play'; const ev = SIM.sweep(S); keep(); hud(); if (ev) run(ev); }], ['Start again', () => begin(S.lv, true), 1], ['All windows', leave, 1]], leave);
    }

    // ---- cards. Their buttons wake up after a moment, so that a last tap in the game cannot press one.
    let btns = [], esc = null, cardN = 0;
    function card(html, bs, out = null) { held = null; btns = bs; const d = $('.pcw-card'), id = ++cardN; d.innerHTML = html + '<div class="row">' + bs.map((b, i) => '<button type="button" class="btn' + (b[2] ? ' ghost' : '') + '" data-i="' + i + '" disabled>' + b[0] + '</button>').join('') + '</div>'; $('.pcw-veil').hidden = false; $('.pcw-hud').inert = true; d.scrollTop = 0; esc = null; d.focus({ preventScroll: true }); setTimeout(() => { if (id !== cardN || $('.pcw-veil').hidden) return; d.querySelectorAll('button').forEach(b => { b.disabled = false; }); esc = out; d.querySelector('button').focus({ preventScroll: true }); }, 400); }
    function shut() { cardN++; esc = null; $('.pcw-veil').hidden = true; $('.pcw-hud').inert = false; if (D.open) cv.focus({ preventScroll: true }); }
    $('.pcw-card').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) { AUDIO.fx('beep'); btns[b.dataset.i][1](); } };
    $('.pcw-veil').onkeydown = e => { if (e.key === 'Tab') { const f = [...$('.pcw-card').querySelectorAll('button:not([disabled])')], i = f.indexOf(document.activeElement); if (!f.length || (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); if (f.length) f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
    function news(k) { return new Promise(r => { const N = WORDS.NEWS[k], ok = () => { shut(); r(); }; mark('s_' + k); card((DEMO[k] ? '<canvas class="pcw-demo" width="480" height="160" aria-hidden="true"></canvas>' : '<div class="pcw-win">' + im('cat') + '</div>') + '<h2 id="pcw-card-t">' + N[0] + '</h2><p>' + N[1] + '</p>', [['Got it', ok]], ok); const d = $('.pcw-demo'); if (d) { const g = d.getContext('2d'); g.scale(2, 2); DEMO[k](g); } }); }

    // ---- where to go: a window, the next one, or back to the page
    async function begin(lv, fresh) {
      const me = ++gen, old = !fresh && games[lv], L = LV[lv]; due = []; busy = false; held = slide = null; sel = -1; cutting = false; red = glow = 0; bits = []; flash = []; bigN++; $('.pcw-splash').hidden = true; shut();
      S = old ? SIM.copy(old) : SIM.start(lv, Math.floor(Math.random() * 2 ** 31)); vis = { g: S.g.slice(), done: S.done.slice(), S }; mode = 'play'; guide = !rec().s_drag; pop = [0, -.4, -.8]; if (L.endless) SIM.LEVELS.forEach(q => ART.pic(q.a)); else ART.pic(L.a);
      if (!D.open) { D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); was = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } AUDIO.init(); AUDIO.play(L.endless ? 'city' : 'terraces');
      say(guide ? WORDS.drag : old && S.used ? 'Welcome back! Carry on.' : ''); sound(); hud(); layout(); cv.focus({ preventScroll: true });
      for (const k of [L.old && 'old', L.fold && 'fold', L.moon && 'moon', L.wind && 'wind', L.endless && 'cat']) if (k && !rec()['s_' + k]) { await news(k); if (me !== gen) return; } if (SIM.stuck(S)) { if (S.cut) say(WORDS.stuck); else { S.over = 2; over(); } }
    }
    function leave() { const n = S ? S.lv : 0; gen++; due = []; mode = 'menu'; S = held = slide = null; bits = []; flash = []; busy = false; shut(); cancelAnimationFrame(raf); AUDIO.stop(); const cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (D.open) D.close(); ART.wipe(); wall = null; cv.width = cv.height = 1; menu(); const b = Q('.pcw-levels [data-n="' + n + '"]'); if (b) b.focus({ preventScroll: true }); }
    const sound = () => { const b = $('[data-b=sound]'), m = AUDIO.muted; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6"/>') + '</svg>'; b.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); };
    $('[data-b=menu]').onclick = leave; $('[data-b=cut]').onclick = () => { scissors(); cv.focus({ preventScroll: true }); }; $('[data-b=sound]').onclick = () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); sound(); };
    D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('close', () => { if (mode !== 'menu' && !D.open) leave(); });
    D.addEventListener('keydown', e => { if (e.key !== 'Escape') return; e.preventDefault(); if (!$('.pcw-veil').hidden) { if (esc) esc(); } else if (cutting) scissors(); else if (held || sel >= 0) { held = null; sel = -1; say(''); } else leave(); });

    // ---- hands: drag, or tap a shape and then the window, or the keyboard
    const inTray = (x, y) => x > tr.x && x < tr.x + tr.w && y > tr.y - 6 && y < tr.y + tr.h + 10 ? Math.min(2, Math.max(0, Math.floor((x - tr.x) / (tr.w / 3)))) : -1, inWindow = (x, y) => x > bx && x < bx + u * S.n && y > by && y < by + u * S.n, no = () => { say(WORDS.no); AUDIO.fx('beep'); };
    function nearest(p, X, Y, reach) { // the closest place where it fits, if there is one near
      const [w, h] = SIM.dims(p), fx = (X - bx) / u - w / 2, fy = (Y - by) / u - h / 2; let b = null, bd = reach; for (let y = Math.floor(fy) - 1; y <= fy + 2; y++) for (let x = Math.floor(fx) - 1; x <= fx + 2; x++) { const d = Math.hypot(x - fx, y - fy); if (d < bd && SIM.fits(S, p, x, y)) { bd = d; b = [x, y]; } } return b;
    }
    cv.onpointerdown = e => {
      if (mode !== 'play' || e.button || (held && !held.key && held.id !== e.pointerId)) return; AUDIO.init(); const x = e.clientX, y = e.clientY, i = inTray(x, y);
      if (cutting) { if (i >= 0) snip(i); else scissors(); return; }
      if (i >= 0) { if (!S.tray[i]) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {} held = { i, id: e.pointerId, x0: x, y0: y, was: sel, touch: e.pointerType !== 'mouse', x: 0, y: 0, at: null, moved: false }; return; }
      if (held && held.key) held = null; if (sel >= 0 && S.tray[sel]) { const q = nearest(S.tray[sel], x, y, 1.6); if (q) put(sel, ...q); else if (inWindow(x, y)) no(); }
    };
    cv.onpointermove = e => { const h = held; if (!h || h.key || h.id !== e.pointerId || !S || !S.tray[h.i]) return; if (!h.moved && Math.hypot(e.clientX - h.x0, e.clientY - h.y0) < 7) return; const p = S.tray[h.i]; if (!h.moved) { h.moved = true; sel = -1; if (p.fold) say(WORDS.fold); } h.x = e.clientX; h.y = e.clientY - (h.touch ? SIM.dims(p)[1] * u / 2 + u * .9 : 0); h.at = nearest(p, h.x, h.y, 1.1); };
    const drop = e => { const h = held; if (!h || h.key || h.id !== e.pointerId || !S) return; held = null; if (!h.moved) { sel = h.was === h.i ? -1 : h.i; if (sel >= 0) say(S.tray[sel] && S.tray[sel].fold ? WORDS.fold : WORDS.tap); return; } if (e.type === 'pointercancel') return; if (h.at) put(h.i, ...h.at); else if (h.y > by - u && h.y < by + u * S.n && inTray(e.clientX, e.clientY) < 0) no(); };
    cv.onpointerup = cv.onpointercancel = drop; cv.oncontextmenu = e => e.preventDefault();
    cv.onkeydown = e => {
      if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, go = k === 'Enter' || k === ' ', arrow = /^Arrow/.test(k); if (go || arrow) e.preventDefault(); if (e.repeat && go) return;
      const take = i => { const p = S.tray[i]; if (!p) return; if (cutting) { snip(i); return; } const q = SIM.spots(S, p), [w, h] = SIM.dims(p); held = { key: true, i, at: q[q.length >> 1] || [(S.n - w) >> 1, (S.n - h) >> 1] }; sel = i; say(p.fold ? WORDS.fold : WORDS.keys); };
      if (/^[123]$/.test(k) && !A11Y.quiet(e)) take(k - 1); else if (/^s$/i.test(k) && !A11Y.quiet(e)) scissors();
      else if (held && held.key) { if (!S.tray[held.i]) return; if (arrow) { const [w, h] = SIM.dims(S.tray[held.i]), [x, y] = held.at; held.at = [Math.max(0, Math.min(S.n - w, x + (k === 'ArrowRight') - (k === 'ArrowLeft'))), Math.max(0, Math.min(S.n - h, y + (k === 'ArrowDown') - (k === 'ArrowUp')))]; say(WORDS.at(...held.at, SIM.fits(S, S.tray[held.i], ...held.at))); } else if (go) { if (SIM.fits(S, S.tray[held.i], ...held.at)) put(held.i, ...held.at); else no(); } }
      else if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = k === 'ArrowLeft' ? 2 : 1; let i = sel < 0 ? (d === 1 ? 2 : 0) : sel; for (let q = 0; q < 3; q++) { i = (i + d) % 3; if (S.tray[i]) break; } if (S.tray[i]) { sel = i; const p = S.tray[i]; say(WORDS.piece(i, SIM.form(p).length, p.fold)); } }
      else if (go && sel >= 0) take(sel);
    };

    // ---- the page: pick a window
    function menu() {
      let next = LV.findIndex((_, i) => i < CAT && !rec()['w' + i]); if (next < 0) next = CAT; if (games[last.n]) next = last.n; const mine = LV.findIndex(L => L.a === M.as); if (mine >= 0) next = mine; // chosen on a telling's page: that animal's own window
      A11Y.hold(Q('.pcw-levels'), () => { Q('.pcw-levels').innerHTML = LV.map((L, i) => { const cat = i === CAT, n = rec()['w' + i] || 0, best = rec().best || 0, on = cat ? best : n, open = games[i] && games[i].used; return '<button type="button" data-n="' + i + '" class="' + (on ? 'lit' : '') + (i === next ? ' go' : '') + (cat ? ' cat' : '') + '"' + (i === next ? ' data-start' : '') + '><span class="pcw-p">' + im(L.a) + '</span><b>' + (cat ? 'Cat’s endless window' : NAME(L.a)) + '</b>' + (open ? '<em>Carry on</em>' : cat ? '<em>' + (best ? 'Best: ' + WORDS.pictures(best) : 'A new rule each time') + '</em>' : i === next && !n ? '<em>Play</em>' : stars(n)) + '</button>'; }).join(''); });
      Q('.pcw-levels').querySelectorAll('button').forEach(x => { x.onclick = () => begin(+x.dataset.n); });
      Q('.pcw-book summary').textContent = 'Paper-cut stories you have found: ' + lit() + ' of 12';
      Q('.pcw-book ul').innerHTML = LV.slice(0, CAT).map((L, i) => { const F = WORDS.FACTS[L.a], on = rec()['w' + i]; return '<li' + (on ? '' : ' class="off"') + '>' + im(L.a) + '<span><b>' + (on ? F[0] : NAME(L.a)) + '</b><span>' + (on ? F[1] : 'Light this window to read its story.') + '</span></span></li>'; }).join('');
    }
    listen(window, 'resize', () => { if (held && !held.key) held = null; ART.wipe(); layout(); }); listen(document, 'visibilitychange', () => { if (document.hidden) AUDIO.stop(); else if (D.open && S) AUDIO.play(LV[S.lv].endless ? 'city' : 'terraces'); });
    if (document.fonts) document.fonts.ready.then(() => D.open && layout());
    menu(); setTimeout(() => Q('.pcw-m') && M.show(Q('.pcw-m')), 120);
    return { root, begin, put, snip, leave, slot, get S() { return S; }, get mode() { return mode; }, get busy() { return busy; }, get geo() { return { u, bx, by, tr, W, H }; }, draw, stop() { leave(); stop.abort(); } };
  }

  M.add({ id: 'papercut', group: 'more', name: 'Paper-cut windows', han: '剪窗花', from: 'Window flowers for the Spring Festival', pic: 'rat',
    blurb: 'Fit red paper shapes into the window. Every full line lets more of an animal’s picture shine through.',
    about: ['At New Year, families in northern China have long pasted red paper-cuts on their windows. They are called 窗花 (chuānghuā), “window flowers”. When windows were made of paper, the light inside made them glow at night.',
      'The oldest paper-cuts found so far are about 1,500 years old. In 2009, UNESCO put Chinese paper-cutting on its list of the world’s living traditions.'],
    ours: 'The puzzle, the shapes and the animal pictures are made for this game. A real paper-cut is cut from one whole sheet, with scissors or a knife, not put together from pieces.',
    src: [['Wikipedia: Chinese paper cutting', 'https://en.wikipedia.org/wiki/Chinese_paper_cutting'], ['UNESCO: Chinese paper-cut', 'https://ich.unesco.org/en/RL/00219'], ['Chinasage: Paper-cuts', 'https://www.chinasage.info/paper-cuts.htm'], ['Chinese Folk Crafts: New Year window flowers', 'https://chinesefolkcrafts.com/paper-cutting/chinese-new-year-window-flowers/'], ['Wikipedia: Moon gate', 'https://en.wikipedia.org/wiki/Moon_gate']] }, papercut);
})();
