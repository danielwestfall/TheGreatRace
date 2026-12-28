// Nian at the gate (js/niangate.js): the rules, with no drawing, so robots can play it too (tests/niangate-robots.js).
// The field is 760 x 560, with the mountains on the left and the village on the right. On a tall screen it is drawn turned, mountains at the top.
const NIANGATE = (() => {
  const W = 760, H = 560, PLATES = 10, PICK = 5, ROAD = 25;
  // Courage is how much scaring a Nian takes. "thick" is taken off every scare, so many small ones hardly work.
  const NIANS = {
    cub: { hp: 32, v: 46, coin: 6, eats: 1, size: .44 },
    stubborn: { hp: 85, v: 34, coin: 13, eats: 2, size: .62, thick: 12 },
    runner: { hp: 34, v: 98, coin: 7, eats: 1, size: .44 },
    shadow: { hp: 48, v: 44, coin: 10, eats: 1, size: .5, hidden: true },
    carrier: { hp: 115, v: 38, coin: 2, eats: 4, size: .62, drops: 3 }, // three little ones ride on its back, and jump off when it runs away
    singer: { hp: 80, v: 37, coin: 12, eats: 1, size: .52, sings: 18 }, // its song gives courage back to those around it
    kite: { hp: 62, v: 50, coin: 9, eats: 1, size: .44, fly: true }, // hangs from a kite, over everything that works on the ground
    great: { hp: 1500, v: 17, coin: 0, eats: 10, size: 1.05, thick: 4 }
  };
  const UP = [1, 1.75, 2.8], RANGE = [1, 1.1, 1.2];
  const TEAM = {
    monkey: { cost: 50, r: 160, hit: 8, every: .8 },
    rooster: { cost: 70, r: 96, hit: 7, every: 1.25 },
    tiger: { cost: 110, r: 120, hit: 44, every: 2.8 },
    rabbit: { cost: 70, r: 112, slow: [.6, .5, .4] },
    dog: { cost: 80, r: 140, hit: 11, every: 1 },
    goat: { cost: 80, r: 110, hit: 16, every: 2.4, push: 74 },
    pig: { cost: 50, r: 0, every: 3.5, find: 6, most: 6 },
    rat: { cost: 50, r: 145, help: [.68, .58, .48] },
    ox: { cost: 90, r: 104, hit: 12, every: 4.5, bare: [3, 3.6, 4.2] },
    horse: { cost: 90, r: 95, hit: 20, every: 6, run: 340 },
    snake: { cost: 70, r: 155, hit: 34, every: 2.6, hold: [2.2, 2.8, 3.4] },
    dragon: { cost: 130, r: 155, hit: 28, every: 2.6, wide: 32 },
    cracker: { cost: 20, r: 66, hit: 46, max: 6 }
  };
  const MODES = { easy: { hp: .46, coins: 180 }, normal: { hp: 1, coins: 150 }, hard: { hp: 1.25, coins: 140 } };
  // team: who can come along. At most PICK of them do (plus firecrackers): the first ones, unless the player picks others. need: has to come.
  // Waves: [kind, how many, seconds between, seconds before the first, road]
  const NIGHTS = [
    { team: ['monkey', 'rooster', 'cracker'], roads: [[[-40, 130], [190, 130], [190, 420], [415, 420], [415, 140], [600, 140], [600, 320], [705, 320]]],
      waves: [[['cub', 5, 1.9, 0]], [['cub', 8, 1.5, 0]], [['cub', 6, .7, 0], ['cub', 6, .7, 9]], [['cub', 16, .95, 0]], [['cub', 10, .55, 0], ['cub', 14, .5, 10]]] },
    { team: ['monkey', 'rooster', 'tiger', 'goat', 'cracker'], roads: [[[-40, 280], [115, 280], [115, 95], [320, 95], [320, 455], [530, 455], [530, 200], [705, 200]]],
      waves: [[['cub', 7, 1.4, 0]], [['stubborn', 2, 4, 0], ['cub', 5, 1, 3]], [['cub', 12, .7, 0], ['stubborn', 2, 3, 6]], [['stubborn', 6, 2.4, 0]], [['cub', 20, .3, 0], ['stubborn', 5, 2, 5]], [['stubborn', 9, 1.5, 0], ['cub', 20, .3, 8]]] },
    { team: ['monkey', 'rooster', 'tiger', 'rabbit', 'pig', 'goat', 'cracker'], roads: [[[-40, 95], [570, 95], [570, 275], [110, 275], [110, 460], [705, 460]]],
      waves: [[['cub', 9, 1.1, 0]], [['runner', 6, 1.1, 0]], [['stubborn', 4, 2.4, 0], ['runner', 6, .8, 6]], [['runner', 18, .35, 0]], [['stubborn', 8, 1.8, 0], ['cub', 12, .6, 4]], [['runner', 14, .5, 0], ['stubborn', 7, 1.6, 3], ['runner', 14, .4, 15]]] },
    { team: ['monkey', 'rooster', 'tiger', 'dog', 'ox', 'rabbit', 'goat', 'pig', 'cracker'], need: 'dog', roads: [[[-40, 100], [245, 100], [245, 280], [410, 280], [410, 100], [585, 100], [585, 430], [705, 430]], [[-40, 460], [245, 460], [245, 280], [410, 280], [410, 100], [585, 100], [585, 430], [705, 430]]],
      waves: [[['cub', 6, 1.2, 0, 0], ['cub', 6, 1.2, 2, 1]], [['shadow', 5, 1.5, 0, 0]], [['runner', 8, .7, 0, 1], ['shadow', 6, 1.2, 3, 0]], [['stubborn', 5, 2, 0, 0], ['shadow', 8, 1, 2, 1]], [['runner', 12, .5, 0, 0], ['stubborn', 5, 1.8, 2, 1]], [['shadow', 12, .8, 0, 0], ['stubborn', 7, 1.6, 2, 1], ['runner', 12, .5, 12, 0]]] },
    { team: ['monkey', 'rooster', 'tiger', 'dog', 'rat', 'rabbit', 'goat', 'pig', 'ox', 'cracker'], need: 'dog', roads: [[[-40, 100], [170, 100], [170, 280], [345, 280], [345, 95], [520, 95], [520, 465], [705, 465]], [[-40, 460], [170, 460], [170, 280], [345, 280], [345, 95], [520, 95], [520, 465], [705, 465]]],
      waves: [[['cub', 10, .9, 0, 0], ['runner', 4, .8, 6, 1]], [['stubborn', 4, 2, 0, 1], ['shadow', 5, 1.2, 2, 0]], [['runner', 14, .5, 0, 0], ['shadow', 6, 1, 4, 1]], [['stubborn', 9, 1.5, 0, 0], ['cub', 14, .5, 4, 1]], [['great', 1, 1, 0, 0], ['cub', 14, 2.6, 5, 1], ['runner', 8, 3, 18, 0]]] },
    { team: ['horse', 'monkey', 'rooster', 'tiger', 'ox', 'rabbit', 'goat', 'pig', 'rat', 'dog', 'cracker'], roads: [[[-40, 460], [125, 460], [125, 110], [330, 110], [330, 330], [530, 330], [530, 150], [705, 150]]],
      waves: [[['cub', 14, .7, 0]], [['carrier', 3, 3.5, 0], ['cub', 8, .8, 3]], [['runner', 16, .45, 0], ['carrier', 4, 2.6, 3]], [['carrier', 12, 1.3, 0]], [['stubborn', 12, 1.2, 0], ['carrier', 10, 1.4, 2]], [['carrier', 20, 1, 0], ['runner', 26, .32, 6]]] },
    { team: ['snake', 'monkey', 'rooster', 'tiger', 'horse', 'ox', 'rabbit', 'goat', 'pig', 'rat', 'dog', 'cracker'], roads: [[[-40, 280], [150, 280], [150, 95], [370, 95], [370, 280], [560, 280], [560, 450], [705, 450]], [[-40, 280], [150, 280], [150, 465], [370, 465], [370, 280], [560, 280], [560, 450], [705, 450]]],
      waves: [[['cub', 7, 1, 0, 0], ['cub', 7, 1, .5, 1]], [['singer', 2, 3, 1, 0], ['cub', 10, .7, 0, 0]], [['singer', 2, 3, 1, 1], ['runner', 10, .6, 0, 1]], [['stubborn', 5, 2, 0, 0], ['singer', 3, 3, 1, 0]], [['carrier', 4, 2.8, 0, 1], ['singer', 4, 2.6, 1, 1]], [['stubborn', 6, 1.8, 0, 0], ['singer', 5, 2.4, 1, 0], ['carrier', 4, 2.8, 6, 1]]] },
    { team: ['dragon', 'monkey', 'rooster', 'tiger', 'horse', 'snake', 'ox', 'rabbit', 'goat', 'pig', 'rat', 'dog', 'cracker'], roads: [[[-40, 95], [430, 95], [430, 280], [200, 280], [200, 465], [570, 465], [570, 260], [705, 260]], [[-40, 280], [200, 280], [200, 465], [570, 465], [570, 260], [705, 260]]],
      waves: [[['kite', 9, 1, 0, 0]], [['cub', 14, .6, 0, 1], ['kite', 9, .8, 2, 0]], [['singer', 4, 2.2, 1, 1], ['kite', 14, .6, 0, 1]], [['carrier', 8, 1.7, 0, 1], ['kite', 12, .7, 4, 1]], [['stubborn', 9, 1.4, 0, 1], ['kite', 16, .5, 3, 1], ['singer', 4, 2.5, 2, 1]], [['great', 1, 1, 0, 1], ['kite', 24, 1.3, 4, 1], ['carrier', 7, 3.5, 6, 1]]] }
  ];

  // ---- roads: corners are rounded, then the road is cut into small even steps
  function pave(pts) {
    let p = pts.map(q => q.slice()); const out = [p[0]], R = 46;
    for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(R, u / 2, v / 2), s = [b[0] + (a[0] - b[0]) * r / u, b[1] + (a[1] - b[1]) * r / u], e = [b[0] + (c[0] - b[0]) * r / v, b[1] + (c[1] - b[1]) * r / v]; for (let k = 0; k <= 8; k++) { const t = k / 8, w = 1 - t; out.push([w * w * s[0] + 2 * w * t * b[0] + t * t * e[0], w * w * s[1] + 2 * w * t * b[1] + t * t * e[1]]); } }
    out.push(p[p.length - 1]); const even = [out[0]]; let left = 4; // a point every 4 units
    for (let i = 1; i < out.length; i++) { let [x, y] = out[i - 1]; const [X, Y] = out[i]; let d = Math.hypot(X - x, Y - y); while (d >= left) { x += (X - x) * left / d; y += (Y - y) * left / d; d -= left; even.push([x, y]); left = 4; } left -= d; }
    return even;
  }
  const at = (road, d) => road[Math.max(0, Math.min(road.length - 1, Math.round(d / 4)))];
  const maps = {};
  function map(n) { // roads, places for animals and places for firecrackers
    if (maps[n]) return maps[n]; const roads = NIGHTS[n].roads.map(pave), all = roads.flat(), pads = [], far = (x, y) => { let m = 1e9; for (const p of all) m = Math.min(m, Math.hypot(p[0] - x, p[1] - y)); return m; }, cand = [];
    for (let x = 45; x <= 655; x += 10) for (let y = 45; y <= H - 40; y += 10) { const d = far(x, y); if (d < 61 || d > 82) continue; let s = 0; for (const p of all) if (Math.hypot(p[0] - x, p[1] - y) < 120) s++; cand.push([x, y, s - (d - 61) * .5]); }
    cand.sort((a, b) => b[2] - a[2]); for (const q of cand) if (pads.length < 12 && pads.every(p => Math.hypot(p.x - q[0], p.y - q[1]) >= 100)) pads.push({ x: q[0], y: q[1], cover: q[2] });
    pads.sort((a, b) => a.x - b.x || a.y - b.y); const spots = [];
    for (const r of roads) for (let d = 110; d < r.length * 4 - 60; d += 92) { const [x, y] = at(r, d); if (x > 30 && spots.every(s => Math.hypot(s.x - x, s.y - y) > 70)) spots.push({ x, y }); }
    return maps[n] = { roads, pads, spots };
  }

  let S = null, hear = () => {}; const say = (k, d) => hear(k, d);
  const five = (night, pick) => { const all = NIGHTS[night].team.filter(k => k !== 'cracker'), must = NIGHTS[night].need, l = all.filter(k => (pick || all.slice(0, PICK)).includes(k)); if (must && !l.includes(must)) l.unshift(must); return l.slice(0, PICK).concat('cracker'); };
  function start(night, mode, seed, pick) {
    const M = map(night); let q = (seed || 1) * 48271 % 2147483647 || 7;
    S = { night, mode, M, pick: five(night, pick), t: 0, coins: MODES[mode].coins + night * 25, plates: PLATES, wave: 0, of: NIGHTS[night].waves.length, state: 'calm', foes: [], team: [], bangs: [], shots: [], line: [], runs: [], gong: 0, id: 1, scared: 0, gongs: 0, rnd: () => (q = q * 16807 % 2147483647) / 2147483647 }; return S;
  }
  const price = k => TEAM[k].cost, upPrice = a => a.lv >= 2 ? 0 : Math.round(TEAM[a.kind].cost * [.8, 1.4][a.lv] / 5) * 5, back = a => Math.round(a.paid * .75 / 5) * 5;
  const reach = a => TEAM[a.kind].r * RANGE[a.lv];
  function place(kind, i) { const T = TEAM[kind], p = S.M.pads[i]; if (!p || kind === 'cracker' || !S.pick.includes(kind) || S.team.some(a => a.pad === i) || S.coins < T.cost) return null; S.coins -= T.cost; const a = { kind, pad: i, x: p.x, y: p.y, lv: 0, cd: .3, paid: T.cost, ears: 0, act: 0, dir: 1 }; S.team.push(a); say('place', a); return a; }
  function lay(i) { const T = TEAM.cracker, p = S.M.spots[i]; if (!p || S.bangs.some(b => b.spot === i) || S.bangs.length >= T.max || S.coins < T.cost) return null; S.coins -= T.cost; const b = { spot: i, x: p.x, y: p.y, age: 0 }; S.bangs.push(b); say('lay', b); return b; }
  function lift(i) { const k = S.bangs.findIndex(b => b.spot === i); if (k < 0) return false; S.bangs.splice(k, 1); S.coins += TEAM.cracker.cost; return true; }
  function up(a) { const c = upPrice(a); if (!c || S.coins < c) return false; S.coins -= c; a.paid += c; a.lv++; say('up', a); return true; }
  function home(a) { S.runs = S.runs.filter(q => q.a !== a); S.coins += back(a); S.team.splice(S.team.indexOf(a), 1); say('home', a); }
  function go() { if (S.state !== 'calm') return false; S.state = 'wave'; S.wt = 0; for (const a of S.team) a.dug = 0; S.line = []; for (const [k, n, gap, first, road] of NIGHTS[S.night].waves[S.wave]) for (let i = 0; i < n; i++) S.line.push({ k, t: (first || 0) + i * gap, road: road || 0 }); S.line.sort((a, b) => a.t - b.t); say('wave', S.wave); return true; }

  function scare(f, n, from) { // take courage away
    if (f.gone) return; const thick = f.bare > 0 ? 0 : NIANS[f.kind].thick || 0, d = Math.max(1, n - thick); f.hp -= d; f.hurt = .18; say('hit', { f, d, weak: thick && n <= thick + 2, from });
    if (f.hp <= 0) { f.gone = 1; f.away = 0; S.coins += NIANS[f.kind].coin; S.scared++; if (S.gong < 100) { S.gong = Math.min(100, S.gong + (f.kind === 'stubborn' ? 7 : 4)); if (S.gong === 100) say('ready'); } say('away', f);
      for (let i = 0; i < (NIANS[f.kind].drops || 0); i++) { const b = born('cub', f.road, Math.max(0, f.d - 16 + i * 16)); b.stun = .35 + i * .15; b.seen = f.seen; } }
  }
  function born(kind, road, d) { const N = NIANS[kind], hp = N.hp * MODES[S.mode].hp, p = d > 0 ? at(S.M.roads[road], d) : [-40, 0], f = { id: S.id++, kind, road, d, x: p[0], y: p[1], hp, of: hp, hidden: !!N.hidden, fly: !!N.fly, seen: 0, stun: 0, slow: 1, hurt: 0, dir: 1, roar: 7, song: 1.5 }; S.foes.push(f); return f; }
  const seen = f => !f.gone && (!f.hidden || f.seen > 0) && f.x > 0;
  const near = (a, r, ok = seen) => S.foes.filter(f => ok(f) && Math.hypot(f.x - a.x, f.y - a.y) <= r + 14 * NIANS[f.kind].size);
  function gong() { if (S.gong < 100 || S.state !== 'wave') return false; S.gong = 0; S.gongs++; for (const a of S.team) a.ears = 0; for (const f of S.foes) if (!f.gone && f.x > -10) { f.seen = 4; f.stun = f.kind === 'great' ? 1.2 : 1.8; f.d = Math.max(0, f.d - (f.kind === 'great' ? 15 : 70)); scare(f, 10, 'gong'); } say('gong'); return true; }

  const first = L => L.reduce((m, g) => (S.M.roads[g.road].length * 4 - g.d) < (S.M.roads[m.road].length * 4 - m.d) ? g : m); // the one closest to the village
  // The goat pushes one Nian back, and those right beside it (they get a smaller scare). After that they stand firm for 5 seconds, so a row of goats can never hold them for ever.
  function butt(a, L, hit) {
    const soft = L.filter(f => !(f.firm > 0)), f = first(soft.length ? soft : L), T = TEAM.goat; a.cd = T.every * pace(a); a.act = .45; a.dir = f.x < a.x ? -1 : 1;
    for (const g of L) if (g === f || (g.road === f.road && Math.abs(g.d - f.d) < 34)) { if (!(g.firm > 0)) { g.push = T.push * [1, 1.2, 1.4][a.lv] * (g.kind === 'great' ? .2 : g.kind === 'stubborn' ? .5 : 1); g.stun = Math.max(g.stun, .7); g.firm = 5; } scare(g, g === f ? hit : hit * .4, 'goat'); }
    say('butt', { a, f });
  }
  // The ox stamps: Nians close by stop for a moment, and for a few seconds thick fur is no help. Nobody is stopped twice within 5 seconds.
  function stamp(a, L, hit) { const T = TEAM.ox; a.cd = T.every * pace(a); a.act = .45; for (const g of L) { g.bare = T.bare[a.lv]; if (!(g.still > 0)) { if (g.kind !== 'great') g.stun = Math.max(g.stun, .9); g.still = 5; } scare(g, hit, 'ox'); } say('stamp', { a, r: reach(a) }); }
  const pace = a => S.team.reduce((m, b) => b.kind === 'rat' && b !== a && !(b.ears > 0) && Math.hypot(b.x - a.x, b.y - a.y) <= reach(b) ? Math.min(m, TEAM.rat.help[b.lv]) : m, 1); // a rat makes the friends beside it quicker
  const LOW = ['tiger', 'goat', 'ox']; // the ones that cannot reach a Nian on a kite
  // The snake stares at the bravest Nian close by, which has to stand still. Nobody is stared at twice within 7 seconds.
  function stare(a, L, hit) { const free = L.filter(f => !(f.gaze > 0) && !(f.stun > .5)); if (!free.length) return; const val = f => f.hp + (NIANS[f.kind].sings ? 500 : 0), f = free.reduce((m, g) => val(g) > val(m) ? g : m), T = TEAM.snake; a.cd = T.every * pace(a); a.act = .45; a.dir = f.x < a.x ? -1 : 1; f.gaze = 7; f.stun = Math.max(f.stun, T.hold[a.lv] * (f.kind === 'great' ? .4 : 1)); scare(f, hit, 'snake'); say('stare', { a, f }); }
  // The horse jumps onto the road beside it and gallops up it, towards the mountains. It scares every Nian it meets on the ground, once.
  function lanes(p) { return p.lanes = p.lanes || S.M.roads.map(R => R.reduce((m, q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.y); return d <= TEAM.horse.r && (!m || i * 4 > m) ? i * 4 : m; }, 0)); }
  function gallop(a, hit) {
    if (a.away) return; const far = TEAM.horse.run * RANGE[a.lv], L = lanes(S.M.pads[a.pad]); let best = -1, n = 0;
    L.forEach((d, road) => { if (!d) return; const m = S.foes.filter(f => seen(f) && !f.fly && f.road === road && f.d < d + 10 && f.d > d - far).length; if (m > n) { n = m; best = road; } });
    if (best < 0) return; a.away = 1; a.cd = TEAM.horse.every * pace(a); S.runs.push({ a, road: best, d: L[best] + 10, end: Math.max(20, L[best] - far), hit, met: [], x: a.x, y: a.y }); say('gallop', a);
  }
  function dig(a) { const T = TEAM.pig; a.cd = T.every * pace(a); if (a.dug >= T.most) return; a.dug = (a.dug || 0) + 1; a.act = .45; const n = Math.round(T.find * UP[a.lv]); S.coins += n; say('dig', { a, n }); }

  function step(dt) {
    if (S.state !== 'wave') return; S.t += dt; S.wt += dt;
    while (S.line.length && S.line[0].t <= S.wt) { const { k, road } = S.line.shift(); born(k, road, 0); say('come', k); }
    for (const f of S.foes) f.slow = 1;
    for (const a of S.team) { // the ones that work all the time
      if (a.ears > 0) { a.ears -= dt; continue; }
      if (a.kind === 'rabbit') for (const f of near(a, reach(a), f => !f.gone)) f.slow = Math.min(f.slow, f.kind === 'great' ? .75 : TEAM.rabbit.slow[a.lv]);
      if (a.kind === 'dog') for (const f of near(a, reach(a), f => !f.gone && f.hidden)) { if (f.seen <= 0) say('found', f); f.seen = 1.6; }
    }
    for (const f of S.foes) {
      const N = NIANS[f.kind], R = S.M.roads[f.road]; f.hurt -= dt; if (f.seen > 0) f.seen -= dt;
      if (f.gone) { f.away += dt; f.d -= 240 * dt; const p = at(R, f.d); f.x = p[0]; f.y = p[1]; continue; }
      if (f.firm > 0) f.firm -= dt; if (f.bare > 0) f.bare -= dt; if (f.still > 0) f.still -= dt; if (f.push > 0) { const m = Math.min(f.push, 300 * dt); f.push -= m; f.d = Math.max(0, f.d - m); } else if (f.stun > 0) f.stun -= dt; else f.d += N.v * f.slow * dt; const p = at(R, f.d), dx = p[0] - f.x; if (Math.abs(dx) > .8) f.dir = Math.sign(dx); f.x = p[0]; f.y = p[1];
      if (f.gaze > 0) f.gaze -= dt; if (N.sings && f.d > 40 && !(f.stun > 0) && (f.song -= dt) <= 0) { f.song = 2.4; let n = 0; for (const g of S.foes) if (g !== f && !g.gone && g.hp < g.of && Math.hypot(g.x - f.x, g.y - f.y) < 115) { g.hp = Math.min(g.of, g.hp + N.sings * MODES[S.mode].hp); n++; } say('sing', { f, n }); }
      if (f.kind === 'great' && f.d > 120) { f.roar -= dt; if (f.roar <= 0) { f.roar = 11; f.roaring = 1.2; const deaf = S.team.filter(a => Math.hypot(a.x - f.x, a.y - f.y) < 230); for (const a of deaf) a.ears = 6; if (S.gong < 100) S.gong = Math.min(100, S.gong + 45); say('roar', { f, n: deaf.length }); } if (f.roaring > 0) f.roaring -= dt; }
      if (f.d >= R.length * 4 - 8) { f.ate = 1; S.plates = Math.max(S.gentle ? 1 : 0, S.plates - N.eats); /* gentle: the setting “Nothing slows me down” */ say('ate', f); }
    }
    S.foes = S.foes.filter(f => !f.ate && !(f.gone && f.away > 1.3));
    for (const a of S.team) {
      if (a.act > 0) a.act -= dt; if (a.ears > 0 || a.kind === 'rabbit' || a.kind === 'rat') continue; a.cd -= dt; if (a.cd > 0) continue; if (a.kind === 'pig') { dig(a); continue; } const T = TEAM[a.kind], r = reach(a), hit = T.hit * UP[a.lv]; if (a.kind === 'horse') { gallop(a, hit); continue; } const L = near(a, r, LOW.includes(a.kind) ? f => seen(f) && !f.fly : seen); if (!L.length) continue;
      if (a.kind === 'snake') { stare(a, L, hit); continue; }
      if (a.kind === 'ox') { stamp(a, L, hit); continue; }
      if (a.kind === 'goat') { butt(a, L, hit); continue; }
      const f = first(L); a.cd = T.every * pace(a); a.act = .45; a.dir = f.x < a.x ? -1 : 1;
      if (a.kind === 'rooster') { for (const g of L) scare(g, hit, 'rooster'); say('crow', { a, r }); }
      else if (a.kind === 'dragon') { const D = Math.hypot(f.x - a.x, f.y - a.y) || 1, ux = (f.x - a.x) / D, uy = (f.y - a.y) / D, R = r * 1.25; for (const g of S.foes) if (seen(g)) { const x = g.x - a.x, y = g.y - a.y, w = x * ux + y * uy; if (w > -10 && w < R && Math.abs(x * uy - y * ux) < T.wide) scare(g, hit, 'dragon'); } say('breathe', { a, ux, uy, R }); }
      else if (a.kind === 'tiger') { a.leap = [f.x, f.y]; const miss = f.kind === 'runner' && f.slow === 1 && !(f.stun > 0 || f.push > 0); if (!miss) scare(f, hit, 'tiger'); say('pounce', { a, f, miss }); } // a fast Nian jumps clear, unless a rabbit has slowed it down or a goat has made it dizzy
      else { S.shots.push({ kind: a.kind, x: a.x, y: a.y - 20, f, hit, t: 0 }); say('throw', a); }
    }
    for (const s of S.shots) { const dx = s.f.x - s.x, dy = s.f.y - 14 - s.y, d = Math.hypot(dx, dy), v = (s.kind === 'dog' ? 520 : 400) * dt; s.t += dt; if (d <= v || s.t > 1.5) { s.done = 1; if (!s.f.gone) scare(s.f, s.hit, s.kind); say('land', s); } else { s.x += dx * v / d; s.y += dy * v / d; } }
    S.shots = S.shots.filter(s => !s.done);
    for (const q of S.runs) { const was = q.d; q.d -= 330 * dt; const p = at(S.M.roads[q.road], q.d); q.dx = p[0] - q.x; q.x = p[0]; q.y = p[1]; for (const f of S.foes) if (!f.gone && !f.fly && seen(f) && !q.met.includes(f.id) && (f.road === q.road ? f.d <= was + 14 && f.d >= q.d - 14 : Math.hypot(f.x - q.x, f.y - q.y) < 24)) { q.met.push(f.id); scare(f, q.hit, 'horse'); } if (q.d <= q.end) { q.done = 1; q.a.away = 0; q.a.act = .45; say('back', q.a); } }
    S.runs = S.runs.filter(q => !q.done);
    for (const b of S.bangs) { b.age += dt; if (S.foes.some(f => !f.gone && !f.fly && Math.hypot(f.x - b.x, f.y - b.y) < 17)) { b.done = 1; for (const f of near(b, TEAM.cracker.r, f => !f.gone && !f.fly)) { f.seen = 3; if (f.kind !== 'great') f.stun = Math.max(f.stun, .5); scare(f, TEAM.cracker.hit, 'cracker'); } say('bang', b); } } S.bangs = S.bangs.filter(b => !b.done);
    if (S.plates <= 0) { S.state = 'lost'; say('lost'); return; }
    if (!S.line.length && !S.foes.some(f => !f.gone)) { S.wave++; S.foes = []; S.shots = []; S.runs = []; for (const a of S.team) { a.away = 0; a.ears = 0; a.act = 0; } if (S.wave >= S.of) { S.state = 'won'; say('won'); } else { const b = 25 + S.wave * 5; S.coins += b; S.state = 'calm'; say('calm', b); } }
  }
  const stars = () => S.plates >= 9 ? 3 : S.plates >= 5 ? 2 : 1;
  return { W, H, ROAD, PLATES, PICK, five, pace, NIANS, TEAM, MODES, NIGHTS, map, at, start, place, lay, lift, up, home, go, gong, step, price, upPrice, back, reach, stars, on: f => hear = f, get S() { return S; } };
})();
if (typeof module !== 'undefined') module.exports = NIANGATE;
