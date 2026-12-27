// Lantern sky: the rules and the endless sky, with no drawing (the pictures, the words and the screen are in js/lanternsky.js). The sky is 420 wide; y goes up; 30 units are one metre.
const LANTERNSKY = (() => {
  const W = 420, M = 30, ZONE = 3000, R = 20, RISE = 104, GATE = ZONE * 6;
  const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
  const MUSIC = ['terraces', 'bamboo', 'ice', 'peaks', 'city', 'palace'];
  const T = { burn: 4, spark: 5.5, bump: 26, rain: 28, relight: 50, wind: 165, steer: 250, ramp: .11 }; // the numbers that set how hard it is
  let emit = () => {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = S => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---- pieces of sky. Each puts things in at height y and says how tall it is.
  const add = (S, o) => { o.id = ++S.ids; S.things.push(o); return o; };
  const sparks = (S, pts) => { for (const [x, y] of pts) add(S, { k: 'spark', x: clamp(x, 26, W - 26), y }); };
  const P = {
    open(S, y) { const a = 80 + rnd(S) * 260, b = 80 + rnd(S) * 260; sparks(S, [0, 1, 2, 3].map(i => [a + (b - a) * i / 3, y + 30 + i * 42])); return 210; },
    eave(S, y, look) { // one roof or branch from the side
      const side = S.side = -S.side, w = 170 + rnd(S) * 80, tip = side < 0 ? w : W - w; add(S, { k: 'eave', look, side, w, y: y + 110, lesson: look });
      const far = side < 0 ? (w + W) / 2 : (W - w) / 2; sparks(S, [[far, y + 70], [far, y + 110], [tip + side * 30, y + 172]]); return 200; },
    gap(S, y, look) { // one from each side, with a gap between
      const g = 118 + rnd(S) * 184, h = 76; add(S, { k: 'eave', look, side: -1, w: g - h, y: y + 120 }); add(S, { k: 'eave', look, side: 1, w: W - g - h, y: y + 120 });
      sparks(S, [[g, y + 80], [g, y + 122], [g, y + 164]]); return 250; },
    rope(S, y) { // a rope of lanterns with some missing
      const g = 90 + rnd(S) * 240, xs = []; for (let x = 22; x < W; x += 47) if (Math.abs(x - g) > 78) xs.push(x); add(S, { k: 'rope', xs, y: y + 110, lesson: 'rope' });
      sparks(S, [[g - 18, y + 70], [g, y + 112], [g + 18, y + 154]]); return 220; },
    wind(S, y, look) { // a wind that pushes, with a branch on the side it blows to
      const d = rnd(S) < .5 ? -1 : 1, h = 330; add(S, { k: 'wind', d, y: y + 40, h, lesson: 'wind' });
      const w = 150 + rnd(S) * 40; add(S, { k: 'eave', look, side: d, w, y: y + 270 }); const e = d < 0 ? W - 95 : 95;
      sparks(S, [[W / 2, y + 90], [e, y + 200], [e, y + 250], [e, y + 300]]); S.side = d; return 420; },
    draft(S, y) { // two winds, one after the other, and sparks where they carry you
      const d = rnd(S) < .5 ? -1 : 1; add(S, { k: 'wind', d, y: y + 20, h: 200 }); add(S, { k: 'wind', d: -d, y: y + 260, h: 200 });
      sparks(S, [[W / 2 + d * 60, y + 90], [W / 2 + d * 130, y + 160], [W / 2 + d * 150, y + 230], [W / 2 - d * 20, y + 330], [W / 2 - d * 120, y + 410]]); return 490; },
    geese(S, y, n = 1) { for (let i = 0; i < n; i++) { const d = (rnd(S) < .5) !== (i > 0) ? 1 : -1; add(S, { k: 'geese', d, v: 62 + rnd(S) * 26, gap: 205, o: rnd(S) * 205, y: y + 110 + i * 120, lesson: 'geese' }); } const x = 100 + rnd(S) * 220; sparks(S, [[x, y + 50], [x, y + 170 + (n - 1) * 120]]); return 220 + (n - 1) * 130; },
    crane(S, y) { add(S, { k: 'crane', x: W / 2, y: y + 120, a: 150, o: rnd(S) * 6, s: 1.05 }); sparks(S, [[70, y + 120], [W - 70, y + 120], [W / 2, y + 200]]); return 230; },
    cloud(S, y) { const side = S.side = -S.side, x = W / 2 + side * (70 + rnd(S) * 50); add(S, { k: 'cloud', x0: x, x, y: y + 260, w: 96, rain: 210, a: 26, o: rnd(S) * 6, lesson: 'cloud' }); const e = side < 0 ? W - 70 : 70; sparks(S, [[e, y + 90], [e, y + 150], [e, y + 210], [x, y + 330]]); return 350; },
    clouds(S, y) { const g = 110 + rnd(S) * 200; for (const x of [g - 170, g + 170]) add(S, { k: 'cloud', x0: x, x, y: y + 230, w: 92, rain: 180, a: 0, o: 0 }); sparks(S, [[g, y + 80], [g, y + 140], [g, y + 200], [g, y + 260]]); return 340; },
    burst(S, y, n = 1) { for (let i = 0; i < n; i++) { const x = n > 1 ? (i ? 320 : 100) : 130 + rnd(S) * 160; add(S, { k: 'burst', x, y: y + 150 + i * 190, r: 92, t: -1, hue: Math.floor(rnd(S) * 4), lesson: 'burst' }); } return 270 + (n - 1) * 200; },
    star(S, y) { const d = rnd(S) < .5 ? -1 : 1; add(S, { k: 'star', d, y: y + 150, x: -999, sy: 0, t: -1, lesson: 'star' }); const x = 100 + rnd(S) * 220; sparks(S, [[x, y + 40], [W - x, y + 210]]); return 230; },
    dragon(S, y) { const x = 100 + rnd(S) * 220; add(S, { k: 'dragon', x, y: y + 100, lesson: 'dragon' }); sparks(S, [0, 1, 2, 3, 4].map(i => [x, y + 210 + i * 80])); return 640; }
  };
  const SETS = [
    [['eave', 'roof'], ['gap', 'roof'], ['rope'], ['open'], ['eave', 'roof']],
    [['wind', 'pine'], ['eave', 'pine'], ['draft'], ['gap', 'pine'], ['open']],
    [['geese'], ['crane'], ['geese', 2], ['open'], ['draft']],
    [['cloud'], ['clouds'], ['cloud'], ['geese'], ['open']],
    [['burst'], ['burst', 2], ['rope'], ['burst'], ['open']],
    [['star'], ['dragon'], ['star'], ['geese'], ['burst'], ['star']]
  ];
  const FIRST = [[['open'], ['eave', 'roof'], ['eave', 'roof'], ['rope']], [['wind', 'pine']], [['geese']], [['cloud']], [['burst']], [['star'], ['dragon']]];
  function grow(S) {
    while (S.top < S.y + 1100) {
      const n = Math.floor(S.top / ZONE), z = n % 6, into = S.top - n * ZONE;
      if (n !== S.zone) { S.zone = n; S.queue = FIRST[z].slice(); S.put = 0; S.top += 130; }
      // two animals wait in each place, a little off the easy way
      if (S.put < 2 && into > [900, 2150][S.put]) { const a = z * 2 + S.put; S.put++; if (!S.friends.includes(a)) { const s = rnd(S) < .5 ? -1 : 1; add(S, { k: 'friend', a, x: W / 2 + s * 125, y: S.top + 70, lesson: 'friend' }); S.top += 150; continue; } }
      let p = S.queue.shift(); if (!p) { const all = n >= 6 && rnd(S) < .6 ? SETS[Math.floor(rnd(S) * 6)] : SETS[z]; do p = all[Math.floor(rnd(S) * all.length)]; while (p === S.was); S.was = p; }
      S.top += P[p[0]](S, S.top, p[1]);
    }
  }
  function start(seed, n = 0) {
    const S = { seed: seed | 0, ids: 0, x: W / 2, y: n * ZONE + (n ? 0 : 50), vx: 0, wx: 0, flame: 100, t: 0, n, n0: n, zone: -1, top: n * ZONE + (n ? 60 : 230), side: 1, put: 0, queue: [], things: [], friends: [], met: [], safe: 0, lift: 0, want: null, key: 0, lost: {}, dead: null, gate: false };
    grow(S); const f = S.things.find(o => o.k === 'spark'); if (f) f.lesson = 'spark'; return S;
  }
  const lose = (S, k, v) => { S.flame -= v; S.lost[k] = (S.lost[k] || 0) + v; };
  function bump(S, k, dx, o) {
    if (S.safe > 0 || S.lift > 0) return; lose(S, k, T.bump); S.safe = 1.3; S.vx = dx * 230; emit('bump', { k, o });
  }
  const seg = (px, py, x1, x2, y) => Math.hypot(px - clamp(px, Math.min(x1, x2), Math.max(x1, x2)), py - y);
  const geeseAt = (o, t) => { const n = Math.ceil((W + 160) / o.gap) + 1, span = n * o.gap, r = []; for (let i = 0; i < n; i++) r.push((((o.o + i * o.gap + o.d * o.v * t) % span) + span) % span - 80); return r; };
  const craneAt = (o, t) => [o.x + Math.sin(t * o.s + o.o) * o.a, o.y + Math.sin(t * 2.1 + o.o) * 16];

  function step(S, dt, ghost) {
    S.t += dt;
    if (S.dead) { S.y -= 46 * Math.min(1, S.t - S.deadAt) * dt; S.x += Math.sin(S.t * 2) * 14 * dt; return; }
    const v = S.key ? S.key * T.steer : S.want !== null ? clamp((S.want - S.x) * 4.2, -T.steer, T.steer) : 0;
    S.vx += (v - S.vx) * Math.min(1, dt * (S.key || S.want !== null ? 6 : 2));
    let push = 0, wet = false; S.safe = Math.max(0, S.safe - dt); S.lift = Math.max(0, S.lift - dt);
    for (const o of S.things) {
      const dy = S.y - o.y, dx = S.x - o.x;
      if (o.lesson && !ghost && o.y - S.y < (o.k === 'wind' ? 130 : o.k === 'burst' || o.k === 'star' ? 215 : 270)) { const l = o.lesson; o.lesson = ''; emit('lesson', { id: l, o }); }
      if (o.gone) continue;
      if (o.k === 'spark') { if (o.vy) { o.y += o.vy * dt; o.x += o.vx * dt; o.vy = Math.max(-26, o.vy - 90 * dt); o.vx *= 1 - dt * 1.5; } if (Math.hypot(dx, dy) < 40) { o.gone = 1; S.flame = Math.min(100, S.flame + T.spark); emit('spark', o); } }
      else if (o.k === 'friend') { if (Math.hypot(dx, dy) < 52) { o.gone = 1; S.friends.push(o.a); if (!S.met.includes(o.a)) S.met.push(o.a); emit('friend', o); } }
      else if (o.k === 'eave') {
        if (Math.abs(dy) > 140) continue; const e = o.side < 0 ? -200 : W + 200, tip = o.side < 0 ? o.w : W - o.w; let hit = seg(S.x, S.y, e, tip, o.y) < R + 11;
        if (o.look === 'roof' && dy < 0 && dy > -96 - R) hit = hit || (o.side < 0 ? S.x - R < o.w - 44 : S.x + R > W - o.w + 44);
        if (hit) { if (dy < 0 && S.safe <= 0 && !S.lift) { S.y = Math.min(S.y, o.y - R - 11); } bump(S, o.look, -o.side, o); if (!S.lift) { S.y -= RISE * .75 * dt; S.x -= o.side * 150 * dt; } }
      }
      else if (o.k === 'rope') { if (Math.abs(dy) < R + 15) for (const x of o.xs) if (Math.hypot(S.x - x, dy) < R + 14) { bump(S, 'rope', Math.sign(S.x - x) || 1, o); break; } }
      else if (o.k === 'wind') { if (dy > 0 && dy < o.h) push = o.d * T.wind; }
      else if (o.k === 'geese') { if (Math.abs(dy) < R + 13) for (const x of geeseAt(o, S.t)) if (Math.hypot((S.x - x) * .8, dy) < R + 12) { bump(S, 'geese', Math.sign(S.x - x) || 1, o); break; } }
      else if (o.k === 'crane') { const [x, y] = craneAt(o, S.t); if (Math.hypot((S.x - x) * .75, S.y - y) < R + 14) bump(S, 'geese', Math.sign(S.x - x) || 1, o); }
      else if (o.k === 'cloud') { o.x = o.x0 + Math.sin(S.t * .7 + o.o) * o.a; if (Math.abs(S.x - o.x) < o.w - 12 && dy > -o.rain && dy < 24) wet = true; }
      else if (o.k === 'burst') {
        if (o.t < 0) { if (dy > -300) { o.t = 0; emit('fuse', o); } } else { const b = o.t; o.t += dt;
          if (b < 2.3 && o.t >= 2.3) { emit('bang', o); if (Math.hypot(dx, dy) < o.r + R * .5) bump(S, 'burst', Math.sign(dx) || 1, o); if (!ghost) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .5; add(S, { k: 'spark', x: clamp(o.x + Math.cos(a) * 26, 26, W - 26), y: o.y + 40 + Math.sin(a) * 26, vx: Math.cos(a) * 95, vy: 60 + Math.sin(a) * 60 }); } } } }
      else if (o.k === 'star') {
        if (o.t < 0) { if (dy > -215) { o.t = 0; emit('streak', o); } } else { o.t += dt; const q = (o.t - 1.15) / 1.1; if (q > 0 && q < 1) { if (!o.go) { o.go = 1; emit('whoosh', o); } o.x = o.d > 0 ? -60 + q * 540 : 480 - q * 540; o.sy = o.y + 130 - q * 260; if (Math.hypot(S.x - o.x, S.y - o.sy) < R + 13) bump(S, 'star', o.d, o); } else o.x = -999; } }
      else if (o.k === 'dragon') { if (Math.hypot(dx, dy) < 62) { o.gone = 1; S.lift = 1.7; S.flame = Math.min(100, S.flame + 15); emit('dragon', o); } }
    }
    S.wx += (push - S.wx) * Math.min(1, dt * 3.5);
    S.x += (S.vx + (S.lift ? S.wx * .3 : S.wx)) * dt; if (S.x < 24) { S.x = 24; S.vx = Math.max(0, S.vx); } if (S.x > W - 24) { S.x = W - 24; S.vx = Math.min(0, S.vx); }
    S.y += (S.lift > 0 ? 340 : RISE * (.82 + .18 * S.flame / 100) * (1 + Math.min(.8, .16 * Math.floor(S.y / GATE)) + .02 * (S.n % 6))) * dt;
    if (!S.lift) { lose(S, 'burn', T.burn * (1 + T.ramp * S.n + .05 * Math.max(0, S.n - 6) ** 2) * dt); if (wet && S.safe <= 0) { lose(S, 'rain', T.rain * dt); if (!S.wet) emit('wet'); } } S.wet = wet && !S.lift;
    if (S.flame <= 0) { if (S.friends.length) { const a = S.friends.shift(); S.flame = T.relight; S.safe = 2; emit('relight', a); } else { S.flame = 0; S.dead = 'out'; S.deadAt = S.t; emit('dead'); return; } }
    if (ghost) return;
    const n = Math.floor(S.y / ZONE); if (n > S.n) { S.n = n; if (n === 6 && !S.gate) { S.gate = true; S.flame = 100; S.safe = 4; emit('gate'); } else emit('place', n); }
    if (S.things.some(o => o.gone || o.y + (o.h || 0) < S.y - 420)) S.things = S.things.filter(o => !o.gone && o.y + (o.h || 0) >= S.y - 420);
    grow(S);
  }
  const copy = S => ({ ...S, things: S.things.map(o => ({ ...o })), friends: S.friends.slice(), met: S.met.slice(), lost: { ...S.lost } });
  return { W, M, ZONE, GATE, R, T, ANIMALS, MUSIC, start, step, copy, geeseAt, craneAt, metres: S => Math.max(0, Math.floor(S.y / M)), on(f) { emit = f; }, hush(f) { const e = emit; emit = () => {}; try { return f(); } finally { emit = e; } } };
})();
if (typeof module !== 'undefined') module.exports = LANTERNSKY;
