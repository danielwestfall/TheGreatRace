// The wild places of custom races: a dark cave, stone pillars that crumble, hot springs, a bay with tides, a storm on the steppe,
// and the Dragon King's palace under the sea. Each has a layout, things that move, and its own drawing. GAME calls these; nothing here keeps state of its own.
const WILD = (() => {
  const GY = SCENE.GY, { hash, INK } = SCENE, TIDE = 10, TIDE_TIME = 11;
  const calm = () => A11Y.calm(), within = (list, x) => !!list && list.some(q => x > q.x0 && x < q.x1);

  // ---- layouts. a and b are where things may start and end; K has the helpers of GAME's own builder.
  const LAYOUTS = {
    // Pillars at different heights with the clouds between them. Every other one is cracked, and falls a moment after you land on it.
    pillars(L, r, a, b, { R, rnd, gift }) {
      let x = a - 20, y = 0; const mid = (a + b) / 2, run = (w, d = 0) => { L.rise.push({ x0: x, x1: x + w, a: y, b: y + d }); x += w; y += d; };
      for (let n = 0; b - x > 640; n++) {
        const gap = R(56, 82), cracked = n % 2 === 1, w = cracked ? R(190, 230) : R(240, 320);
        L.gaps.push({ x0: x, x1: x + gap }); if (n && rnd() < .5) gift(x + gap / 2, GY - 72); run(gap, x < mid ? R(16, 30) : -Math.min(y, R(18, 34)));
        if (cracked) L.cracked.push({ x0: x, x1: x + w, t: 0 }); else { L.obs.push(rnd() < .6 ? { x: x + w * .5, w: 28, h: 22, kind: 'rock' } : { x: x + w * .46, w: 64, h: 0, kind: 'puddle' }); gift(x + w * .5 + 14, GY - R(62, 80)); }
        run(w);
      }
      run(b - x, -y);
    },
    // Rows of steam vents to jump from, and bathhouses with roofs to run on.
    onsen(L, r, a, b, { R, gift, twins, city, reach }) {
      let x = a - 40;
      for (let n = 0; ; n++) {
        if (n % 2) { if (x + 850 > b) break; city(x + 60, x + 60 + 791); x += 920; continue; }
        if (x + 730 > b) break;
        for (let i = 0; i < 3; i++) {
          L.springs.push({ x, w: 62, steam: true }); if (x + 170 <= reach) twins({ x: x + 170, y: GY - R(46, 56), kind: 'env' }, { x: x + 170, y: GY - R(150, 165), kind: 'env' });
          L.obs.push(i % 2 ? { x: x + 142, w: 60, h: 0, kind: 'mud' } : { x: x + 128, w: 30, h: 22, kind: 'prop', look: 'tub' }); x += R(236, 250);
        }
      }
      if (x + 200 < b) gift(x + 120, GY - 66);
    },
    // Boats that rise and fall with the tide, and sandbanks that only show when the water is low.
    bay(L, r, a, b, { R, rnd, gift, WS }) {
      const w0 = r.x0 + 200, w1 = r.x1 - 200; L.water.push({ x0: w0, x1: w1, tide: true });
      for (let p = w0 + 90, n = 0; p < w1 - 330; n++) {
        const w = R(130, 180); L.plats.push({ x: p, w, base: GY + 8, top: GY + 8, kind: 'boat', n }); if (rnd() < .6) gift(p + w * .5, GY - R(58, 76)); p += w;
        if (n % 3 === 2) { const open = R(260, 320); L.cur.push({ x0: p + 14, x1: p + open - 14, tide: true }); if (rnd() < .6) L.obs.push({ x: p + open / 2 - 25, w: 50, h: 0, kind: 'whirl' }); gift(p + open * .78, WS - 60); p += open; }
        else { const gap = R(40, 56), s = R(84, 110); L.plats.push({ x: p + gap, w: s, top: GY + 25, kind: 'bank' }); p += gap * 2 + s; }
      }
    },
    // Rolling grassland. Lightning is not laid out here: it strikes where the runners are going (see step).
    storm(L, r, a, b, { R, rnd, gift }) {
      let p = a + 40; L.storm.push({ x0: r.x0 + 330, x1: r.x1 - 260 });
      for (let n = 0; ; n++) {
        const w = R(380, 460); if (p + w > b) break; L.hills.push({ x0: p, x1: p + w, h: R(40, 62), c: .5 });
        if (n % 2) L.obs.push({ x: p + w * .42, w: 28, h: 25, kind: 'roller', look: 'tumble', stop: p - 200, v: 90 }); gift(p + w * .5 + R(30, 60), GY - R(58, 78)); if (p + w + 230 < b) gift(p + w + 210, GY - R(46, 70)); p += w + R(400, 480);
        if (n % 2 === 0 && p - 150 < b) L.obs.push({ x: p - 130, w: 66, h: 0, kind: 'puddle' });
      }
    },
    // Under the sea: everything floats. Jellyfish drift up and down, urchins sit on the sand, and warm currents carry you along.
    sea(L, r, a, b, { R, rnd, gift }) {
      L.sea.push({ x0: r.x0 + (r.x0 ? 60 : -200), x1: r.x1 - 60 });
      for (let p = a, n = 0; p < b - 200; n++) {
        if (n % 3 === 2) { const w = R(340, 420), y = GY - (n % 2 ? 130 : 84); if (p + w > b) break; L.flows.push({ x0: p, x1: p + w, y }); for (const k of [.3, .7]) gift(p + w * k, y); p += w + R(70, 110); }
        else if (n % 3) { const y = R(64, 104); L.obs.push({ x: p, w: 34, h: 34, up: y, base: y, kind: 'jelly', n }); gift(p + 130, GY - (rnd() < .5 ? R(40, 60) : R(120, 150))); p += R(260, 320); }
        else { L.obs.push({ x: p, w: 30, h: 20, kind: 'prop', look: 'urchin' }); if (rnd() < .7) gift(p + 14, GY - R(96, 120)); p += R(230, 290); }
      }
    }
  };
  const empty = () => ({ cracked: [], storm: [], sea: [], flows: [], dark: [] });

  // ---- things that move, once a frame. api: { say, toast, fx, puff }
  const tideAt = t => Math.sin(t / TIDE_TIME * Math.PI * 2); // 1 = low water, -1 = high water
  function step(dt, S, L, players, api) {
    for (const q of L.cracked) {
      if (q.gone) { q.t += dt; continue; }
      const on = players.find(p => p.ground && !p.gust && p.x > q.x0 && p.x < q.x1);
      if (on && !q.go) { q.go = true; q.limit = Math.max(1.3, (q.x1 - q.x0) / Math.max(90, on.vx || 170) * 1.25); api.fx('rumble'); if (!S.crackTip) { S.crackTip = 1; api.toast('This pillar is crumbling! Keep moving!', 2.4); } }
      if (q.go && (q.t += dt) > q.limit) { // it falls, and the gaps on both sides become one
        q.gone = true; q.t = 0; const near = L.gaps.filter(g => Math.abs(g.x1 - q.x0) < 1 || Math.abs(g.x0 - q.x1) < 1); L.gaps = L.gaps.filter(g => !near.includes(g));
        L.gaps.push({ x0: Math.min(q.x0, ...near.map(g => g.x0)), x1: Math.max(q.x1, ...near.map(g => g.x1)), fell: true }); L.gaps.sort((a, b) => a.x0 - b.x0); api.fx('bump');
        for (let i = 0; i < 4; i++) api.puff(q.x0 + (q.x1 - q.x0) * (i + .5) / 4, GY + 8, 4, '#d8cfc4', -60);
      }
    }
    for (const o of L.obs) {
      if (o.kind === 'jelly') o.up = o.base + 26 * Math.sin(S.t * 1.1 + o.n * 2);
      if (o.kind === 'bolt') { const was = o.t; o.t += dt; if (was < 1 && o.t >= 1) { api.fx('rumble'); api.puff(o.x + o.w / 2, GY - 4, 12, '#fff2a8', -170); } if (o.t > 1.8) o.hit = true; }
    }
    const lead = players.reduce((a, p) => p.fin ? a : !a || p.x > a.x ? p : a, null);
    if (lead && within(L.storm, lead.x)) {
      S.boltIn = (S.boltIn ?? 1.2) - dt; const x = lead.x + (lead.vx || 170) * 1.35, end = L.storm.find(q => lead.x > q.x0 && lead.x < q.x1).x1;
      if (S.boltIn <= 0 && x < end && lead.ground && !L.obs.some(o => !o.hit && o.x + o.w > x - 190 && (o.go && o.kind === 'roller' ? o.x < x + 420 : o.x < x + 190))) {
        L.obs = L.obs.filter(o => o.kind !== 'bolt' || o.x > lead.x - 900); L.obs.push({ x: x - 25, w: 50, h: 0, kind: 'bolt', t: 0 }); S.boltIn = 2.2 + hash(S.t * 7) * 1.3;
        if (!S.boltTip) { S.boltTip = 1; api.toast('The ground glows where lightning will strike. Jump over the glow!', 3); }
      }
    }
    // the cave: light reaches a little way, and further for a while after you take a lantern
    const goal = lead && within(L.dark, lead.x) ? 1 : 0; S.dark = (S.dark || 0) + (goal - (S.dark || 0)) * Math.min(1, dt * 3); if (S.dark < .01) S.dark = 0;
    if (S.glowT > 0) S.glowT -= dt; S.reach = (S.reach || 250) + ((S.glowT > 0 ? 560 : 250) - (S.reach || 250)) * Math.min(1, dt * 4);
  }
  // How far the water has moved at x: 0 anywhere but in the bay, and fading to 0 at its shores.
  function tide(S, L, x) {
    const w = L.water.find(w => w.tide && x > w.x0 - 500 && x < w.x1 + 500); if (!w) return 0;
    const t = S.raceT || 0, was = L.flood; L.flood = tideAt(t + .1) < tideAt(t); // the tide is coming in
    if (was !== undefined && was !== L.flood && x > w.x0 && x < w.x1) L.turned = L.flood ? 'in' : 'out';
    const d = TIDE * tideAt(t); for (const q of L.plats) if (q.kind === 'boat') q.top = q.base + d; return d;
  }
  // Stepping off a bubbling vent throws you high into the air.
  const ventAt = (L, p) => L.springs.find(s => s.steam && p.ground && !p.deck && p.x > s.x - 6 && p.x < s.x + s.w + 6);
  const flowAt = (L, x, y) => L.flows.find(q => x > q.x0 && x < q.x1 && Math.abs(y - 22 - q.y) < 32);

  // ---- drawing
  const path = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); };
  function pillars(c, L, r, x0, x1, up, bottom, t) { // columns of rock with trees on top; cracked ones shake, then drop
    const cuts = [...L.gaps, ...L.cracked.filter(q => !q.gone)].filter(g => g.x1 > r.x0 && g.x0 < r.x1).sort((a, b) => a.x0 - b.x0); let s = r.x0;
    const column = (a, e, crack, dy = 0) => {
      if (e < x0 || a > x1 || e - a < 2) return; const y = GY - up((a + e) / 2) + dy, n = Math.max(2, Math.ceil((e - a) / 40)), tops = []; for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n; tops.push([x, GY - up(Math.min(e - .5, Math.max(a + .5, x))) + dy]); }
      const g = c.createLinearGradient(0, y, 0, y + 230); g.addColorStop(0, crack ? '#d2b49a' : '#c8b8a8'); g.addColorStop(.5, crack ? '#a8866c' : '#9c8a7c'); g.addColorStop(1, '#6e6668'); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round';
      const open = e >= r.x1 - 1, first = a <= r.x0 + 1; path(c, [...tops, [open ? e : e - 7, y + 50], [open ? e : e - 3, y + 110], [open ? e : e - 13, bottom], [first ? a : a + 12, bottom], [first ? a : a + 3, y + 120], [first ? a : a + 8, y + 60]]); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(70,52,48,.4)'; c.lineWidth = 2; for (let x = Math.max(a + 22, x0 - (x0 - a) % 46 + 22), k = 0; x < Math.min(e - 14, x1); x += 46, k++) { const h = hash(Math.round(x)); path(c, [[x, y + 24 + h * 16], [x + 5, y + 58 + h * 20], [x - 2, y + 96 + h * 30]]); c.stroke(); } // the rock stands in layers and columns
      c.strokeStyle = 'rgba(70,52,48,.25)'; for (let k = 34; k < 130; k += 30) { c.beginPath(); c.moveTo(a + 8, y + k); c.lineTo(e - 8, y + k + 3); c.stroke(); }
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 12; path(c, tops); c.stroke(); c.strokeStyle = crack ? '#c8ae7a' : '#86ac52'; c.lineWidth = 8; path(c, tops.map(([x, q]) => [x, q + 1])); c.stroke();
      if (crack) { c.strokeStyle = INK; c.lineWidth = 2.4; for (const k of [.2, .5, .8]) { const x = a + (e - a) * k, q = y; path(c, [[x, q + 5], [x + 8, q + 18], [x - 3, q + 30], [x + 6, q + 46]]); c.stroke(); path(c, [[x + 8, q + 18], [x + 18, q + 25]]); c.stroke(); } }
    };
    for (const g of cuts) { if (g.x0 > s) column(s, Math.min(g.x0, r.x1)); if (g.t !== undefined) { const k = g.go ? Math.min(1, g.t / g.limit) : 0; c.save(); if (k && !calm()) c.translate(Math.sin(t * 60) * 2.2 * k, Math.sin(t * 47) * 1.4 * k); column(g.x0, g.x1, true); c.restore(); } s = Math.max(s, g.x1); }
    if (s < r.x1) column(s, r.x1);
    for (const q of L.cracked) if (q.gone && q.t < 1.1) column(q.x0, q.x1, true, q.t * q.t * 420);
  }
  function plat(c, q, t, bob) { // a wooden boat with a round bamboo cover, or a bank of sand
    c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round';
    if (q.kind === 'bank') { c.fillStyle = '#ecd29a'; c.beginPath(); c.moveTo(q.x - 12, q.top + 30); c.quadraticCurveTo(q.x + 2, q.top, q.x + 18, q.top); c.lineTo(q.x + q.w - 18, q.top); c.quadraticCurveTo(q.x + q.w, q.top, q.x + q.w + 12, q.top + 30); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff2cc'; c.fillRect(q.x + 18, q.top + 2, q.w - 36, 3); c.fillStyle = '#e88a7a'; c.beginPath(); c.arc(q.x + q.w * .7, q.top + 9, 3.6, 0, 7); c.fill(); return; }
    const y = q.top + bob, e = q.x + q.w; c.fillStyle = ['#a8623a', '#3f7f8f', '#b8483a'][q.n % 3]; c.beginPath(); c.moveTo(q.x - 14, y - 7); c.quadraticCurveTo(q.x - 4, y + 1, q.x + 8, y); c.lineTo(e - 8, y); c.quadraticCurveTo(e + 4, y + 1, e + 14, y - 7); c.quadraticCurveTo(e + 4, y + 24, e - 22, y + 26); c.lineTo(q.x + 22, y + 26); c.quadraticCurveTo(q.x - 4, y + 24, q.x - 14, y - 7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e8c084'; c.beginPath(); c.roundRect(q.x + 6, y - 1, q.w - 12, 7, 3); c.fill(); c.stroke(); c.lineWidth = 1.3; c.strokeStyle = 'rgba(42,23,18,.5)'; for (let x = q.x + 24; x < e - 14; x += 22) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 5); c.stroke(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(q.x + 6, y + 12, 4, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(q.x + 5, y + 12, 2, 0, 7); c.fill(); // boats here have eyes painted on the bow
  }
  function vent(c, s, t, near, used) { // a pool of hot water; it bubbles and steams, more as you come near
    const x = s.x, w = s.w, m = x + w / 2; c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = '#c8b8a4'; c.beginPath(); c.ellipse(m, GY + 1, w / 2 + 7, 9, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#5ac8d8'; c.beginPath(); c.ellipse(m, GY, w / 2 - 1, 5.5, 0, 0, 7); c.fill(); c.lineWidth = 1.6; c.stroke();
    for (let i = 0; i < 7; i++) { const a = (t * (near ? 1.7 : .7) + i / 7) % 1; c.fillStyle = '#e4fbff'; c.globalAlpha = 1 - a; c.beginPath(); c.arc(x + 8 + (i * 17) % (w - 14), GY - 1 - a * (near ? 16 : 5), 2 + (i % 3), 0, 7); c.fill(); }
    const high = used ? 170 : near ? 74 : 40; for (let i = 0; i < 9; i++) { const a = (t * (used ? 1.6 : .55) + i / 9) % 1; c.globalAlpha = .62 * (1 - a) * (near || used ? 1 : .6); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m + Math.sin(i * 2.4 + t) * (6 + a * 14), GY - 4 - a * high, 7 + a * 13, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  function bolt(c, o, t) { // a glow on the ground, brighter and brighter, and then the lightning
    const m = o.x + o.w / 2, k = Math.min(1, o.t); if (o.t < 1) { const pulse = calm() ? .8 : .7 + .3 * Math.sin(o.t * 16); c.fillStyle = 'rgba(255,226,90,' + (.25 + .55 * k * pulse).toFixed(2) + ')'; c.beginPath(); c.ellipse(m, GY, o.w / 2 + 9, 9, 0, 0, 7); c.fill(); c.strokeStyle = '#b8480a'; c.lineWidth = 2.5; c.setLineDash([7, 5]); c.beginPath(); c.ellipse(m, GY, o.w / 2 + 9, 9, 0, 0, 7); c.stroke(); c.setLineDash([]); return; }
    const a = Math.max(0, 1 - (o.t - 1) / .8); if (!a) { c.fillStyle = 'rgba(60,40,30,.35)'; c.beginPath(); c.ellipse(m, GY + 1, o.w / 2, 6, 0, 0, 7); c.fill(); return; }
    const pts = [[m + 34, -60]]; for (let y = 0; y < GY; y += 42) pts.push([m + 30 * (1 - y / GY) + (hash(y + Math.round(o.x)) - .5) * 44, y]); pts.push([m, GY]); c.lineJoin = 'round'; c.globalAlpha = Math.min(1, a * 1.6); for (const [col, lw] of [['rgba(110,120,230,.5)', 16], ['#ffe67a', 7], ['#ffffff', 3]]) { c.strokeStyle = col; c.lineWidth = lw; path(c, pts); c.stroke(); }
    c.fillStyle = '#ffd23a'; c.strokeStyle = INK; c.lineWidth = 2.2; for (const d of [-20, 0, 20]) { const h = 13 + (calm() ? 3 : Math.sin(t * 22 + d) * 5); path(c, [[m + d - 7, GY + 2], [m + d - 2, GY - h * .6], [m + d, GY - h], [m + d + 3, GY - h * .5], [m + d + 7, GY + 2]]); c.closePath(); c.fill(); c.stroke(); } c.globalAlpha = 1;
  }
  function jelly(c, o, t) { // GAME has already moved the pen up to its height
    const m = o.x + o.w / 2, y = GY - o.h, p = calm() ? 0 : Math.sin(t * 4 + o.n) * 2.5; c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round'; c.fillStyle = o.n % 2 ? '#ff8ac0' : '#ffb04a'; for (const d of [-9, -3, 3, 9]) { c.beginPath(); c.moveTo(m + d, y + 14); c.quadraticCurveTo(m + d + p * 1.6, y + 24, m + d - p, y + 35); c.stroke(); }
    c.beginPath(); c.moveTo(m - 17 - p, y + 17); c.quadraticCurveTo(m - 16, y - 3, m, y - 3); c.quadraticCurveTo(m + 16, y - 3, m + 17 + p, y + 17); c.quadraticCurveTo(m + 8, y + 12, m, y + 17); c.quadraticCurveTo(m - 8, y + 12, m - 17 - p, y + 17); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(m - 6, y + 4, 4, 2.6, -.5, 0, 7); c.fill();
  }
  function flows(c, L, x0, x1, t) { for (const q of L.flows) { if (q.x1 < x0 || q.x0 > x1) continue; c.save(); c.beginPath(); c.roundRect(q.x0, q.y - 30, q.x1 - q.x0, 60, 30); c.fillStyle = 'rgba(180,250,255,.34)'; c.fill(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; for (let k = 0, off = (calm() ? 0 : t * 150) % 80; k < (q.x1 - q.x0) / 80 + 2; k++) for (const d of [-15, 0, 15]) { const x = q.x0 + k * 80 + off - 80 + d * 1.4, y = q.y + d; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 5, x + 38, y); c.stroke(); if (!d) { path(c, [[x + 31, y - 6], [x + 40, y], [x + 31, y + 6]]); c.stroke(); } } c.restore(); } }
  function glow(c, it, y, t) { const g = c.createRadialGradient(it.x, y, 3, it.x, y, 46); g.addColorStop(0, 'rgba(140,255,220,.95)'); g.addColorStop(1, 'rgba(140,255,220,0)'); c.fillStyle = g; c.beginPath(); c.arc(it.x, y, 46, 0, 7); c.fill(); SCENE.lantern(c, it.x, y - 16, .95, t, true); }
  // Darkness everywhere but around you. Drawn over the world, so what is outside the light really cannot be seen; the red ! signs are drawn after it.
  function dark(c, x, y, W, reach, k, col = '10,10,30') { const r = reach, g = c.createRadialGradient(x + 40, y - 40, r * .45, x + 40, y - 40, r); g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(.55, 'rgba(' + col + ',' + (.55 * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col + ',' + (.9 * k).toFixed(3) + ')'); return g; }
  function water(c, camX, W, t) { // under the sea: slow light from above, and bubbles
    c.fillStyle = 'rgba(30,120,170,.16)'; c.fillRect(camX, 0, W, 400); for (let i = 0; i < 5; i++) { const x = camX + ((hash(i) * 1.3 * W - camX * .1 + 9000 * W) % (W * 1.2)) - W * .1; c.fillStyle = 'rgba(255,255,255,' + (.05 + .03 * Math.sin((calm() ? 0 : t) * .8 + i)).toFixed(3) + ')'; path(c, [[x, 0], [x + 50, 0], [x - 40, 300], [x - 130, 300]]); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for (let i = 0; i < 18; i++) { const x = camX + ((hash(i + 3) * W - camX * .6 + 9000 * W) % W), y = 300 - ((hash(i + 40) * 300 + (calm() ? 0 : t * (24 + i * 2))) % 300); c.beginPath(); c.arc(x + Math.sin(t + i) * 5, y, 2 + i % 4, 0, 7); c.stroke(); }
  }
  function rain(c, camX, W, t, n = 70) { c.strokeStyle = 'rgba(215,232,255,.55)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); if (calm()) n = 24; for (let i = 0; i < n; i++) { const x = camX + ((hash(i) * W * 1.2 - camX * .4 - (calm() ? 0 : t * 150) + 9000 * W) % (W * 1.1)) - 10, y = (hash(i + 70) * 400 + (calm() ? 0 : t * (640 + i % 5 * 40))) % 420 - 20; c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke(); }

  // A still picture of each place, for its button and its sticker.
  function preview(c, mech, bg, W) {
    if (mech === 'pillars') { const L = { gaps: [.24, .56, .88].map(k => ({ x0: W * k, x1: W * k + 44 })), cracked: [] }; return pillars(c, L, { x0: -40, x1: W + 40 }, 0, W, x => x > W * .9 ? 20 : x > W * .58 ? 52 : x > W * .26 ? 24 : 0, 410, 1); }
    if (mech === 'bay') { c.fillStyle = '#3688b4'; c.fillRect(0, GY + 18, W, 100); plat(c, { kind: 'boat', x: W * .3, w: W * .36, top: GY + 10, n: 0 }, 1, 0); plat(c, { kind: 'bank', x: W * .82, w: W * .2, top: GY + 8 }, 1, 0); return; }
    SCENE.ground(c, bg, 0, W, false);
    if (mech === 'cave') { SCENE.deck(c, { x0: W * .56, x1: W * 1.1, kind: 'shelf', h: 112 }, GY - 112, GY, 1); const g = dark(c, W * .35, GY, W, W * .62, 1); c.fillStyle = g; c.fillRect(0, 0, W, 400); glow(c, { x: W * .3 }, GY - 60, 1); }
    if (mech === 'onsen') vent(c, { x: W * .42, w: 62 }, 1, true, true);
    if (mech === 'storm') { rain(c, 0, W, 1, 40); bolt(c, { x: W * .6, w: 64, t: 1.05 }, 1); }
    if (mech === 'sea') { water(c, 0, W, 1); c.save(); c.translate(0, -84); jelly(c, { x: W * .62, w: 34, h: 34, n: 1 }, 1); c.restore(); }
  }

  return { LAYOUTS, preview, empty, step, tide, ventAt, flowAt, within, pillars, plat, vent, bolt, jelly, flows, glow, dark, water, rain };
})();
