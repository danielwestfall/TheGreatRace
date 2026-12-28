// The rules of “Bad luck, be gone!”, with no drawing in them, so that robots can play it too (node tests/badluck-robots.js).
// BADLUCK.start() makes a run; BADLUCK.step(dt, input) moves it on; anything to see or hear goes to BADLUCK.on(event, data). The screen is js/badluck.js.
const BADLUCK = (() => {
  const W = 1200, H = 900, EDGE = 74, NIGHTS = 5, TAU = Math.PI * 2;
  const LEN = [36, 42, 48, 50, 0]; // seconds in each night; the last one ends when Sui runs away
  const MODES = { easy: { v: .76, rate: .68, hearts: 3, boss: .7 }, normal: { v: .95, rate: .92, hearts: 0, boss: .95 }, hard: { v: 1.25, rate: 1.65, hearts: 0, boss: 1.4 } };

  const ANIMALS = {
    tiger: { name: 'Tiger', hearts: 6, v: 160, cd: .56, rest: 6, special: 'Pounce' },
    rabbit: { name: 'Rabbit', hearts: 5, v: 188, cd: .36, rest: 9, special: 'Moonbeam' },
    rooster: { name: 'Rooster', hearts: 4, v: 156, cd: .6, rest: 12, special: 'Crow' },
    goat: { name: 'Goat', hearts: 5, v: 166, cd: .54, rest: 9, special: 'Charge' }, // shown as Goat, Sheep or Ram (js/yang.js)
    monkey: { name: 'Monkey', hearts: 4, v: 172, cd: .78, rest: 12, special: 'Copycat' },
    dog: { name: 'Dog', hearts: 6, v: 178, cd: .56, rest: 10, special: 'Fetch' },
    pig: { name: 'Pig', hearts: 6, v: 150, cd: .62, rest: 11, special: 'Gobble' },
    rat: { name: 'Rat', hearts: 5, v: 194, cd: .5, rest: 12, special: 'Ox ride' },
    ox: { name: 'Ox', hearts: 6, v: 152, cd: .5, rest: 11, special: 'Plough' },
    dragon: { name: 'Dragon', hearts: 5, v: 162, cd: .4, rest: 12, special: 'Storm' },
    snake: { name: 'Snake', hearts: 5, v: 176, cd: .5, rest: 11, special: 'Hide' },
    horse: { name: 'Horse', hearts: 5, v: 158, cd: .8, rest: 12, special: 'Herd' }
  };
  const FOES = { // hp: how much it takes to chase it away. v: speed. r: size. luck: coins it drops
    puff: { hp: 2.6, v: 54, r: 16, luck: 1 }, bowl: { hp: 5.5, v: 46, r: 20, luck: 1 }, shard: { hp: 1, v: 96, r: 10, luck: 0 },
    broom: { hp: 7, v: 92, r: 18, luck: 2 }, four: { hp: 6.5, v: 40, r: 19, luck: 2 }, big: { hp: 34, v: 40, r: 34, luck: 0 }, sui: { hp: 300, v: 66, r: 40, luck: 0 }
  };
  // Red packets: small powers that stack, up to four of each.
  const PACKETS = ['own', 'cracker', 'lantern', 'gong', 'cake', 'drum', 'shoes', 'noodles', 'orange'], WEAPON = ['own', 'cracker', 'lantern', 'gong'], MAX = 4;
  // Charms: one after each night. Each one changes a rule.
  const CHARMS = ['fu', 'fish', 'bats', 'knot', 'eight', 'coins', 'lion', 'peach'];

  let S = null, on = () => {};
  const rnd = () => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const lv = k => S.packs[k] || 0, has = k => S.charms.includes(k), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pow = () => 1 + .22 * lv('cake'), haste = () => 1 / (1 + .16 * lv('drum'));
  const need = n => 6 + n * 3.6;
  const pickSome = (list, n) => { const a = list.slice(), out = []; while (a.length && out.length < n) out.push(a.splice(rnd() * a.length | 0, 1)[0]); return out; };

  function start(animal, mode = 'normal', seed = Math.random() * 1e9 | 0) {
    const A = ANIMALS[animal], M = MODES[mode], hearts = A.hearts + M.hearts;
    S = { animal, mode, A, M, seed, t: 0, night: 0, nt: 0, state: 'intro', hearts, max: hearts, luck: 0, opened: 0, packs: {}, charms: [], away: 0, lost: 0, touched: 0,
      p: { x: W / 2, y: H / 2 + 40, dir: 1, ang: 0, vx: 0, vy: 0, safe: 0, cd: .5, rest: 3, leap: null, swing: 0, moving: false },
      foes: [], coins: [], drops: [], shots: [], bombs: [], lights: [], copies: [], mice: [], full: 0, mud: [], pearl: null, rain: null, trail: [], herd: null, gallop: 0, spawnIn: 1, fourIn: 6, bigDone: false, crackIn: 1.5, gongIn: 2.5, attacks: 0, knot: false, boss: null, choice: null, owed: 0 };
    return S;
  }
  function begin() { if (S.state !== 'intro') return; S.state = 'play'; if (S.night === NIGHTS - 1 && !S.boss) boss(); }

  // ---- bad luck arrives
  function place(d0, d1) { // somewhere out of reach, inside the walls
    for (let i = 0; i < 12; i++) { const a = rnd() * TAU, d = d0 + rnd() * (d1 - d0), x = S.p.x + Math.cos(a) * d, y = S.p.y + Math.sin(a) * d; if (x > EDGE && x < W - EDGE && y > EDGE && y < H - EDGE) return { x, y }; }
    return { x: S.p.x < W / 2 ? W - EDGE - 20 : EDGE + 20, y: clamp(S.p.y + (rnd() - .5) * 300, EDGE, H - EDGE) };
  }
  function foe(kind, x, y, more) {
    const F = FOES[kind], e = Object.assign({ kind, x, y, r: F.r, hp: F.hp * (1 + S.night * .16) * (S.mode === 'hard' ? 1.15 : 1), v: F.v * S.M.v, grow: .8, flash: 0, sleep: 0, kx: 0, ky: 0, bag: 0, id: S.id = (S.id || 0) + 1, ph: rnd() * 9 }, more);
    e.of = e.hp; S.foes.push(e); return e;
  }
  function spawn() {
    if (S.foes.length > 64) return; const n = S.night, r = rnd(), q = place(240, 390);
    const kind = n === 0 ? 'puff' : n === 1 ? (r < .42 ? 'bowl' : 'puff') : n === 2 ? (r < .22 ? 'broom' : r < .42 ? 'bowl' : 'puff') : (r < .16 ? 'broom' : r < .4 ? 'bowl' : 'puff');
    if (kind === 'broom' && S.foes.filter(e => e.kind === 'broom').length > 3) return foe('puff', q.x, q.y);
    foe(kind, q.x, q.y);
    if (kind === 'puff') for (let i = rnd() * (1 + n * .7) | 0; i > 0; i--) foe('puff', clamp(q.x + (rnd() - .5) * 70, EDGE, W - EDGE), clamp(q.y + (rnd() - .5) * 70, EDGE, H - EDGE));
  }
  function fours() { // four of them march round you in a ring that slowly gets smaller
    const set = { a: rnd() * TAU, d: 215, n: 4, x: S.p.x, y: S.p.y }; for (let i = 0; i < 4; i++) { const a = set.a + i * TAU / 4; foe('four', clamp(S.p.x + Math.cos(a) * set.d, EDGE, W - EDGE), clamp(S.p.y + Math.sin(a) * set.d, EDGE, H - EDGE), { set, i }); }
    on('fours');
  }
  function boss() { S.boss = foe('sui', W / 2, EDGE + 110, { grow: 1.6, daze: 0, lunge: null, next: 4, call: 5, lamp: 2.2 }); S.boss.hp = S.boss.of = FOES.sui.hp * S.M.boss; on('boss'); }

  // ---- chasing it away
  function hurt(e, d, fx, fy, push = 60) {
    if (e.grow > 0 || e.gone) return false; let k = e.sleep > 0 ? 2 : 1; if (e.kind === 'sui' && e.daze <= 0) k *= .12;
    e.hp -= d * k; e.flash = .14; const dx = e.x - fx, dy = e.y - fy, l = Math.hypot(dx, dy) || 1, m = push * (e.kind === 'sui' ? 0 : e.kind === 'big' ? .25 : 1); e.kx += dx / l * m * 4; e.ky += dy / l * m * 4;
    on('hit', { e, d: d * k, weak: e.kind === 'sui' && e.daze <= 0 }); if (e.hp <= 0) away(e); return true;
  }
  function away(e) {
    if (e.gone) return; e.gone = true; S.away++; on('away', e);
    for (let i = 0; i < FOES[e.kind].luck + e.bag; i++) coin(e.x + (rnd() - .5) * 26, e.y + (rnd() - .5) * 26);
    if (e.kind === 'bowl') for (let i = 0; i < 3; i++) { const a = e.ph + i * TAU / 3; foe('shard', clamp(e.x + Math.cos(a) * 16, EDGE, W - EDGE), clamp(e.y + Math.sin(a) * 16, EDGE, H - EDGE), { grow: .25, kx: Math.cos(a) * 260, ky: Math.sin(a) * 260 }); }
    if (e.kind === 'shard' && rnd() < .34) coin(e.x, e.y);
    if (e.kind === 'four' && !e.set.broken) { e.set.broken = true; on('broken', e); for (const o of S.foes) if (o.set === e.set && !o.gone) { o.hp *= .5; o.sleep = 1.6; } }
    if (e.kind === 'big') S.coins.push({ x: e.x, y: e.y, red: 1, t: 0 });
    if (has('eight') && S.away % 8 === 0) { on('eight', e); for (let i = 0; i < 8; i++) shot(e.x, e.y, i * TAU / 8, 3 * pow(), 'spark', .7); }
    if (has('lion') && S.p.rest > 0) S.p.rest = Math.max(0, S.p.rest - .3);
    if (e.kind === 'sui') { S.state = 'won'; for (const o of S.foes) if (!o.gone) { o.gone = true; on('away', o); } S.foes = []; on('won'); }
  }
  const coin = (x, y) => S.coins.push({ x: clamp(x, EDGE, W - EDGE), y: clamp(y, EDGE, H - EDGE), t: 0 });
  const shot = (x, y, a, d, look, life = .8, r = 11) => S.shots.push({ x, y, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, d, look, life, r, through: look === 'spark' ? 2 : 1, seen: [] });
  function burst(x, y, r, d, push, look) { let n = 0; for (const e of S.foes.slice()) if (!e.gone && Math.hypot(e.x - x, (e.y - y)) < r + e.r) { if (hurt(e, d, x, y, push)) n++; } on('burst', { x, y, r, look }); return n; }
  const busy = p => p.leap || p.charge || p.fetch || p.gobble || p.ride || p.plough || p.hide;
  const near = (x, y, d) => { let b = null, bd = d; for (const e of S.foes) if (!e.gone && e.grow <= 0) { const q = Math.hypot(e.x - x, e.y - y) - e.r; if (q < bd) { bd = q; b = e; } } return b; };

  // ---- the animal's own attack: it happens by itself
  function attack(p) {
    const n = lv('own'), big = has('bats') && (S.attacks + 1) % 5 === 0, B = big ? 2.2 : 1;
    if (S.animal === 'tiger') {
      const reach = (98 + n * 10) * (big ? 1.35 : 1), e = near(p.x, p.y, reach + 6); if (!e) return false; const a = Math.atan2(e.y - p.y, e.x - p.x), half = big ? 3.2 : 1.2 + n * .16;
      for (const o of S.foes.slice()) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (o.gone || d > reach + o.r) continue; let q = Math.abs(Math.atan2(o.y - p.y, o.x - p.x) - a); if (q > Math.PI) q = TAU - q; if (q < half || d < 34) hurt(o, (2.5 + n * .8) * pow() * B, p.x, p.y, 95); }
      if (Math.abs(Math.cos(a)) > .2) p.dir = Math.cos(a) > 0 ? 1 : -1; p.face = .3; on('swipe', { a, reach, half, big });
    } else if (S.animal === 'rabbit') {
      if (!p.moving && (S.idle = !S.idle)) return true; // standing still makes only half as much
      S.drops.push({ x: p.x, y: p.y + 4, t: 0, life: 4.6 + n * .5, r: (40 + n * 7) * (big ? 1.6 : 1), d: (2.8 + n * .8) * pow() * B, big }); on('drop');
    } else if (S.animal === 'goat') { // a butt sends bad luck flying, and it crashes into the rest
      const reach = 66 + n * 5, e = near(p.x, p.y, reach); if (!e) return false; const a = Math.atan2(e.y - p.y, e.x - p.x);
      for (const o of S.foes.slice()) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (o.gone || o.grow > 0 || o.fly || d > reach + o.r || !(big || o === e || Math.cos(Math.atan2(o.y - p.y, o.x - p.x) - a) > .8)) continue; butt(o, big ? Math.atan2(o.y - p.y, o.x - p.x) : a, B); }
      if (Math.abs(Math.cos(a)) > .2) p.dir = Math.cos(a) > 0 ? 1 : -1; p.face = .3; p.butt = .18; p.buttAng = a; on('butt', { a, reach, big });
    } else if (S.animal === 'monkey') { // a peach that bounces from one bad luck to the next
      const e = near(p.x, p.y, 230); if (!e) return false; peach(p, e, big); if (Math.abs(e.x - p.x) > 12) p.dir = e.x > p.x ? 1 : -1; p.face = .3;
    } else if (S.animal === 'dog') { // a bark hits everything in front, and it turns tail for a moment
      const reach = (112 + n * 10) * (big ? 1.5 : 1), e = near(p.x, p.y, reach - 8); if (!e) return false; const a = Math.atan2(e.y - p.y, e.x - p.x), half = big ? 3.2 : .85 + n * .1;
      for (const o of S.foes.slice()) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (o.gone || d > reach + o.r) continue; let q = Math.abs(Math.atan2(o.y - p.y, o.x - p.x) - a); if (q > Math.PI) q = TAU - q; if (q < half || d < 34) { o.scared = .7; hurt(o, (2.4 + n * .75) * pow() * B, p.x, p.y, 65); } }
      if (Math.abs(Math.cos(a)) > .2) p.dir = Math.cos(a) > 0 ? 1 : -1; p.face = .3; on('bark', { a, reach, half: Math.min(half, Math.PI), big });
    } else if (S.animal === 'pig') { // a belly bump all round, and every coin makes the belly bigger
      const reach = (62 + n * 6 + S.full * 6) * (big ? 1.5 : 1), e = near(p.x, p.y, reach - 8); if (!e) return false;
      for (const o of S.foes.slice()) if (!o.gone && Math.hypot(o.x - p.x, o.y - p.y) < reach + o.r) hurt(o, (2.2 + n * .75 + S.full * .14) * pow() * B, p.x, p.y, 110);
      if (Math.abs(e.x - p.x) > 12) p.dir = e.x > p.x ? 1 : -1; p.face = .3; p.bump = .2; on('belly', { reach, big });
    } else if (S.animal === 'rat' || S.animal === 'ox') return false; // the little rats and the horns do the work: mice() and horns()
    else if (S.animal === 'snake') { // a quick bite, but the long body does most of the work: see body()
      const e = near(p.x, p.y, (92 + n * 6) * (big ? 1.4 : 1)); if (!e) return false; hurt(e, (2.6 + n * .5) * pow() * B, p.x, p.y, 60); if (Math.abs(e.x - p.x) > 8) p.dir = e.x > p.x ? 1 : -1; p.face = .25; p.toss = .16; p.ang2 = Math.atan2(e.y - p.y, e.x - p.x); on('bite', { x: e.x, y: e.y, big });
    }
    else if (S.animal === 'horse') { // a kick at anything close, for when it is not running: see gallop()
      const reach = (58 + n * 5) * (big ? 1.5 : 1), e = near(p.x, p.y, reach); if (!e) return false; for (const o of S.foes.slice()) if (!o.gone && Math.hypot(o.x - p.x, o.y - p.y) < reach + o.r) hurt(o, (2.4 + n * .6) * pow() * B, p.x, p.y, 130); p.kick = .2; on('kick', { reach, big });
    }
    else if (S.animal === 'dragon') { // a pearl that flies out and always comes back, wherever you are by then
      if (S.pearl) return false; const e = near(p.x, p.y, 235 + n * 12); if (!e) return false; const a = Math.atan2(e.y - p.y, e.x - p.x), d = Math.hypot(e.x - p.x, e.y - p.y) + 70;
      S.pearl = { x: p.x, y: p.y, a, left: d, back: false, seen: [], r: (15 + n * 3) * (big ? 2 : 1), d: (2.5 + n * .75) * pow() * B, big }; if (Math.abs(Math.cos(a)) > .2) p.dir = Math.cos(a) > 0 ? 1 : -1; p.face = .3; on('pearl');
    }
    else {
      const e = near(p.x, p.y, 255); if (!e) return false; const a = Math.atan2(e.y - p.y, e.x - p.x), c = 1 + (n > 0) + (n > 2); for (let i = 0; i < c; i++) shot(p.x, p.y - 14, a + (i - (c - 1) / 2) * .2, (1.95 + n * .35) * pow() * B, big ? 'bigfeather' : 'feather', .8, big ? 24 : 12);
      if (n > 1) for (const s of S.shots.slice(-c)) s.through = n > 3 ? 3 : 2; if (Math.abs(Math.cos(a)) > .2) p.dir = Math.cos(a) > 0 ? 1 : -1; p.face = .3; on('feather');
    }
    S.attacks++; return true;
  }
  function peach(from, e, big) { const n = lv('own'); shot(from.x, from.y - 14, Math.atan2(e.y - from.y + 14, e.x - from.x), (1.9 + n * .4) * pow() * (big ? 2.2 : 1), big ? 'bigpeach' : 'peach', .8, big ? 24 : 12); S.shots[S.shots.length - 1].through = 2 + (n + 1 >> 1) + (big ? 3 : 0); on('peach'); }
  // The Monkey's copies: bad luck runs after them, and they pop when they are caught.
  function copycats(dt) {
    for (const m of S.copies) { m.t += dt; const e = near(m.x, m.y, 230); if (e) m.dir = e.x > m.x ? 1 : -1; if ((m.cd -= dt) <= 0) { m.cd = e ? 1.3 * haste() : .1; if (e) peach(m, e); }
      const c = near(m.x, m.y, 14); if (m.t > 4.6 || (c && m.t > .3)) { m.done = true; on('pop', m); burst(m.x, m.y, 74, 4 * pow(), 130, 'pop'); if (S.state !== 'play') return; } }
    S.copies = S.copies.filter(m => !m.done);
  }
  const lure = (e, p) => { let b = p, d = S.copies.length ? 1e9 : 0; for (const m of S.copies) { const q = Math.hypot(m.x - e.x, m.y - e.y); if (q < d) { d = q; b = m; } } return b; };
  // The Dog's run: from coin to coin, knocking bad luck over on the way. With no coins left it goes for bad luck.
  function fetch(dt, p) {
    const f = p.fetch; f.t += dt; let b = null, bd = 480; for (const c of S.coins) if (!c.done) { const d = Math.hypot(c.x - p.x, c.y - p.y) * (c.red ? .4 : 1); if (d < bd) { bd = d; b = c; } }
    if (!b) { bd = 330; for (const e of S.foes) if (!e.gone && e.grow <= 0 && !f.seen.includes(e.id)) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; b = e; } } }
    if (!b || f.t > 1.7) { p.fetch = null; return; }
    const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 700 * dt); p.x = clamp(p.x + dx / d * m, EDGE, W - EDGE); p.y = clamp(p.y + dy / d * m, EDGE, H - EDGE); p.ang = Math.atan2(dy, dx); if (Math.abs(dx) > 8) p.dir = dx < 0 ? -1 : 1;
    for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !f.seen.includes(e.id) && Math.hypot(e.x - p.x, e.y - p.y) < 40 + e.r) { f.seen.push(e.id); hurt(e, 6.5 * pow(), p.x, p.y, 150); if (S.state !== 'play') return; }
  }
  // The Pig's big breath: bad luck and coins fly into its mouth, and out comes a burp.
  function gobble(dt, p) {
    const g = p.gobble; g.t += dt; for (const c of S.coins) if (!c.red && Math.hypot(c.x - p.x, c.y - p.y) < 330) c.pull = 1;
    for (const e of S.foes.slice()) { if (e.gone || e.grow > 0 || e.kind === 'sui' || e.kind === 'big') continue; const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; if (d > 310) continue; const m = Math.min(d, (260 + 90 * g.t) * dt); e.x += dx / d * m; e.y += dy / d * m; e.held = .1; if (d < 34 && !g.seen.includes(e.id)) { g.seen.push(e.id); g.n++; on('gulp', e); hurt(e, 11 * pow(), p.x, p.y, 0); } }
    if (g.t > 1.3) { p.gobble = null; burst(p.x, p.y, 120 + Math.min(10, g.n) * 9, (4 + Math.min(10, g.n) * .5) * pow(), 170, 'burp'); }
  }
  // The Rat's little ones: each runs to the nearest bad luck that has no nibbler yet, and comes home when there is none.
  function mice(dt, p) {
    const n = lv('own'); while (S.mice.length < 2 + n) S.mice.push({ x: p.x, y: p.y, cd: 0, dir: 1, bite: 0 }); const taken = [];
    for (const [i, m] of S.mice.entries()) {
      m.cd -= dt; if (m.bite > 0) m.bite -= dt; let b = null, bd = 235; for (const e of S.foes) if (!e.gone && e.grow <= 0) { const d = Math.hypot(e.x - p.x, e.y - p.y) + (taken.includes(e.id) ? 110 : 0); if (d < bd) { bd = d; b = e; } }
      const a = p.ang + Math.PI + (i - (S.mice.length - 1) / 2) * .55, tx = b ? b.x : p.x + Math.cos(a) * 46, ty = b ? b.y : p.y + Math.sin(a) * 46 + 8, dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1, stop = b ? b.r + 8 : 3; if (b) taken.push(b.id);
      m.run = d > stop; if (m.run) { const v = Math.min(d - stop, 390 * dt); m.x += dx / d * v; m.y += dy / d * v; if (Math.abs(dx) > 6) m.dir = dx > 0 ? 1 : -1; }
      if (b && d < stop + 12 && m.cd <= 0) { m.cd = S.A.cd * haste(); m.bite = .16; const big = has('bats') && ++S.attacks % 5 === 0; hurt(b, (1.4 + n * .14) * pow() * (big ? 2.2 : 1), m.x, m.y, 26); on('nibble', { x: b.x, y: b.y, big }); if (S.state !== 'play') return; }
    }
  }
  function steer(dt, p, r, ix, iy, v) { // running fast: it turns towards where you point, and bounces off the walls
    r.t += dt; if (Math.hypot(ix, iy) > .2) { let q = Math.atan2(iy, ix) - r.a; q = Math.atan2(Math.sin(q), Math.cos(q)); r.a += clamp(q, -7 * dt, 7 * dt); }
    let ux = Math.cos(r.a), uy = Math.sin(r.a); if ((p.x <= EDGE + 12 && ux < 0) || (p.x >= W - EDGE - 12 && ux > 0)) ux = -ux; if ((p.y <= EDGE + 12 && uy < 0) || (p.y >= H - EDGE - 12 && uy > 0)) uy = -uy; r.a = p.ang = Math.atan2(uy, ux);
    p.x = clamp(p.x + ux * v * dt, EDGE, W - EDGE); p.y = clamp(p.y + uy * v * dt, EDGE, H - EDGE); if (Math.abs(ux) > .15) p.dir = ux > 0 ? 1 : -1; return [ux, uy];
  }
  // The Ox's horns: whatever is in front of it gets tossed, and cannot hurt it. Its back is not so safe.
  const facing = (e, p) => Math.cos(Math.atan2(e.y - p.y, e.x - p.x) - p.ang) > .42;
  function horns(p) {
    const n = lv('own'), reach = 40 + n * 5; for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !(e.horn > S.t) && Math.hypot(e.x - p.x, e.y - p.y) < reach + e.r && facing(e, p)) {
      e.horn = S.t + S.A.cd * haste(); const big = has('bats') && ++S.attacks % 5 === 0; hurt(e, (3 + n * .9) * pow() * (big ? 2.2 : 1), p.x, p.y, 150); p.toss = .16; on('toss', { x: e.x, y: e.y, big }); if (S.state !== 'play') return; }
  }
  // Ploughing: the furrow stays for a while, and bad luck gets stuck in the mud.
  function plough(dt, p, ix, iy) {
    const r = p.plough, [ux, uy] = steer(dt, p, r, ix, iy, 300), l = S.mud[S.mud.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 24) S.mud.push({ x: p.x, y: p.y + 8, t: 0, a: r.a });
    for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !(e.horn > S.t) && Math.hypot(e.x - p.x, e.y - p.y) < 40 + e.r) { e.horn = S.t + .6; on('trample', e); hurt(e, 5 * pow(), p.x - ux * 30, p.y - uy * 30, 120); if (S.state !== 'play') return; }
    if (r.t > 2.4) p.plough = null;
  }
  function muddy(dt) {
    for (const m of S.mud) m.t += dt; S.mud = S.mud.filter(m => m.t < 6);
    for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && S.mud.some(m => Math.abs(m.x - e.x) < 24 + e.r * .5 && Math.abs(m.y - e.y) < 20 + e.r * .5)) { e.stuck = .1; if (!(e.mudAt > S.t)) { e.mudAt = S.t + .5; hurt(e, 1.5 * pow(), e.x, e.y, 0); if (S.state !== 'play') return; } }
  }
  function pearl(dt, p) {
    const q = S.pearl; if (!q.back) { q.x += Math.cos(q.a) * 480 * dt; q.y += Math.sin(q.a) * 480 * dt; if ((q.left -= 480 * dt) <= 0 || q.x < EDGE || q.x > W - EDGE || q.y < EDGE || q.y > H - EDGE) { q.back = true; q.seen = []; } }
    else { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, m = 540 * dt; if (d < m + 16) { S.pearl = null; p.cd = S.A.cd * haste(); return; } q.x += dx / d * m; q.y += dy / d * m; }
    for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !q.seen.includes(e.id) && Math.hypot(e.x - q.x, e.y - q.y) < e.r + q.r) { q.seen.push(e.id); on('ping', e); hurt(e, q.d, p.x, p.y, q.back ? 0 : 40); if (S.state !== 'play') return; }
  }
  function storm(dt, p) {
    const q = S.rain; q.t += dt; if ((q.next -= dt) <= 0) { q.next = .24; const l = S.foes.filter(e => !e.gone && e.grow <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 460), e = l.find(o => o.kind === 'sui' && o.daze > 0) || l[rnd() * l.length | 0]; if (e) { on('bolt', e); burst(e.x, e.y, 46, 4.6 * pow(), 30, 'bolt'); if (S.state !== 'play') return; } }
    if (q.t > 3) S.rain = null;
  }
  // The Snake's long body follows it. Bad luck that bumps into it gets hurt, and a closed ring squeezes everything inside.
  function body(dt, p) {
    const n = lv('own'), max = 52 + n * 6, T = S.trail, put = (x, y) => { let l = T[0] || { x, y }, d = Math.hypot(x - l.x, y - l.y); if (!T.length) T.push(l); while (d >= 8) { l = { x: l.x + (x - l.x) / d * 8, y: l.y + (y - l.y) / d * 8 }; T.unshift(l); d -= 8; } };
    if (p.moving || !T.length) { p.coil = null; put(p.x, p.y + 6); } else { if (p.coil == null) p.coil = p.ang; p.coil += 4.4 * dt; put(p.x + Math.cos(p.coil) * 37, p.y + 6 + Math.sin(p.coil) * 33); } // standing still, it curls up
    if (T.length > max) T.length = max; if (p.hide) return;
    for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !(e.bitten > S.t)) { const m = T.find((q, i) => i > 1 && Math.hypot(q.x - e.x, q.y - e.y) < e.r + 9); if (m) { e.bitten = S.t + .45 * haste(); hurt(e, (1.9 + n * .35) * pow(), m.x, m.y, 60); on('rub', m); if (S.state !== 'play') return; } }
    if (p.squeeze > 0) p.squeeze -= dt; else if (p.moving) for (let i = 11; i < T.length; i++) if (Math.hypot(T[i].x - p.x, T[i].y - p.y - 6) < 24) {
      const ring = T.slice(0, i + 1); p.squeeze = .9 * haste(); on('squeeze', ring);
      for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && inside(ring, e.x, e.y)) { hurt(e, (6 + n * 1.1) * pow(), p.x, p.y, 0); if (S.state !== 'play') return; } break; }
  }
  const inside = (R, x, y) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i].y > y) !== (R[j].y > y) && x < (R[j].x - R[i].x) * (y - R[i].y) / (R[j].y - R[i].y) + R[i].x) c = !c; return c; };
  // Hiding: bad luck wanders about and cannot find it, until the Snake springs out, as it did from the Horse's hoof.
  function hide(dt, p) { if ((p.hide.t += dt) < 2.3) return; p.hide = null; p.safe = Math.max(p.safe, .8); for (const e of S.foes) if (Math.hypot(e.x - p.x, e.y - p.y) < 250) e.scared = 1.3; burst(p.x, p.y, 155, 9 * pow(), 170, 'boo'); }
  // The Horse gets faster while it runs one way. At a gallop it knocks bad luck over and nothing can touch it; a sharp turn slows it down.
  const fast = () => S.animal === 'horse' && S.gallop > .55;
  function gallop(dt, p, a) {
    if (!p.moving) { S.gallop = Math.max(0, S.gallop - dt * 1.6); return; }
    const t = Math.cos(a - p.ang); if (t < .5) S.gallop *= t < -.3 ? .35 : .75; S.gallop = Math.min(1, S.gallop + dt * .6);
  }
  function hooves(p) {
    const n = lv('own'); for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !(e.horn > S.t) && Math.hypot(e.x - p.x, e.y - p.y) < 32 + n * 3 + e.r) { e.horn = S.t + .5; on('trample', e); hurt(e, (3.7 + n * .9) * pow(), p.x, p.y, 190); S.gallop -= e.kind === 'big' ? .3 : .08; if (S.state !== 'play') return; }
  }
  function herd(dt) { // eight horses side by side
    const h = S.herd; h.x += h.dir * 620 * dt; for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !h.seen.includes(e.id) && Math.abs(e.x - h.x) < 46 + e.r) { h.seen.push(e.id); on('trample', e); hurt(e, 8 * pow(), h.x - h.dir * 60, e.y, 190); if (S.state !== 'play') return; }
    if (h.dir * (h.x - h.end) > 0) S.herd = null;
  }
  // The ride on the Ox's back. You steer, it bounces off the walls, and at the end the Rat jumps off the front, as in the race.
  function ride(dt, p, ix, iy) {
    const r = p.ride, [ux, uy] = steer(dt, p, r, ix, iy, 345);
    for (const e of S.foes.slice()) if (!e.gone && e.grow <= 0 && !(r.hit[e.id] > r.t) && Math.hypot(e.x - p.x, e.y - p.y) < 46 + e.r) { r.hit[e.id] = r.t + .6; on('trample', e); hurt(e, 6 * pow(), p.x - ux * 30, p.y - uy * 30, 170); if (S.state !== 'play') return; }
    if (r.t > 2.3) { p.ride = null; p.leap = { x0: p.x, y0: p.y, x1: clamp(p.x + ux * 130, EDGE, W - EDGE), y1: clamp(p.y + uy * 130, EDGE, H - EDGE), t: 0 }; on('hop'); }
  }
  // where most of the bad luck is, for a run in a straight line
  function crowd(p) {
    let a = p.ang, bn = 0; for (let i = 0; i < 16; i++) { const q = i * TAU / 16, ux = Math.cos(q), uy = Math.sin(q); let n = 0; for (const e of S.foes) { if (e.gone) continue; const dx = e.x - p.x, dy = e.y - p.y, f = dx * ux + dy * uy; if (f > -20 && f < 400 && Math.abs(dy * ux - dx * uy) < 95 + e.r) n += e.kind === 'sui' ? 6 : 1; } if (n > bn) { bn = n; a = q; } }
    return a;
  }
  function butt(e, a, k = 1) {
    if (e.kind === 'sui' || e.kind === 'big') return hurt(e, (3.8 + lv('own') * 1.1) * pow() * k, S.p.x, S.p.y, 120);
    e.flash = .14; e.fly = { a, t: .42 + lv('own') * .04, d: (2.9 + lv('own') * .85) * pow() * k, n: 1 + (lv('own') > 1) + (lv('own') > 3) }; return true;
  }
  function flies(e, dt) { // until it hits a wall, or enough other bad luck
    const f = e.fly; f.t -= dt; e.x += Math.cos(f.a) * 560 * dt; e.y += Math.sin(f.a) * 560 * dt; const wall = e.x < EDGE || e.x > W - EDGE || e.y < EDGE || e.y > H - EDGE; e.x = clamp(e.x, EDGE, W - EDGE); e.y = clamp(e.y, EDGE, H - EDGE);
    for (const o of S.foes.slice()) if (o !== e && !o.gone && !o.fly && o.grow <= 0 && o.hitBy !== f && Math.hypot(o.x - e.x, o.y - e.y) < o.r + e.r + 6) { o.hitBy = f; f.n--; on('crash', e); hurt(o, f.d, e.x - Math.cos(f.a) * 20, e.y - Math.sin(f.a) * 20, 90); if (S.state !== 'play') return; }
    if (wall || f.t <= 0 || f.n <= 0) { e.fly = null; if (wall) on('crash', e); hurt(e, f.d * (wall ? 1.4 : 1), e.x - Math.cos(f.a) * 20, e.y - Math.sin(f.a) * 20, wall ? 0 : 40); }
  }
  // ---- the yellow button
  function special() {
    const p = S.p; if (S.state !== 'play' || p.rest > 0 || busy(p)) return false; p.rest = S.A.rest; S.specials = (S.specials || 0) + 1;
    if (S.animal === 'tiger') { // leap to where most of the bad luck is
      let best = null, bn = 0; for (const e of S.foes) if (!e.gone && Math.hypot(e.x - p.x, e.y - p.y) < 270) { let n = e.kind === 'sui' ? 6 : 0; for (const o of S.foes) if (!o.gone && Math.hypot(e.x - o.x, e.y - o.y) < 100) n++; if (n > bn) { bn = n; best = e; } }
      const tx = best ? best.x : p.x + Math.cos(p.ang) * 160, ty = best ? best.y : p.y + Math.sin(p.ang) * 160; p.leap = { x0: p.x, y0: p.y, x1: clamp(tx, EDGE, W - EDGE), y1: clamp(ty, EDGE, H - EDGE), t: 0 }; p.dir = tx < p.x ? -1 : 1; p.safe = Math.max(p.safe, 1.2); on('leap');
    } else if (S.animal === 'rabbit') { p.safe = Math.max(p.safe, .8); for (const e of S.foes) if (Math.hypot(e.x - p.x, e.y - p.y) < 235 + e.r && !e.gone) { if (e.kind === 'sui') { if (e.daze > 0) e.daze += 1.5; else e.lunge = null, e.next = Math.max(e.next, 2.5); } else e.sleep = 3.6; } on('moon', { r: 235 }); }
    else if (S.animal === 'goat') { // three abreast, to where most of the bad luck is
      const a = crowd(p);
      p.charge = { a, t: 0, seen: [] }; p.ang = a; if (Math.abs(Math.cos(a)) > .1) p.dir = Math.cos(a) < 0 ? -1 : 1; p.safe = Math.max(p.safe, 1.3); on('charge'); }
    else if (S.animal === 'monkey') { p.safe = Math.max(p.safe, 1); const a0 = rnd() * TAU; for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3; S.copies.push({ x: clamp(p.x + Math.cos(a) * 105, EDGE, W - EDGE), y: clamp(p.y + Math.sin(a) * 105, EDGE, H - EDGE), t: 0, cd: .2 + i * .15, dir: Math.cos(a) < 0 ? -1 : 1 }); } on('copycat'); }
    else if (S.animal === 'dog') { p.safe = Math.max(p.safe, 2); p.fetch = { t: 0, seen: [] }; on('fetch'); }
    else if (S.animal === 'pig') { p.safe = Math.max(p.safe, 1.9); p.gobble = { t: 0, n: 0, seen: [] }; on('gobble'); }
    else if (S.animal === 'rat') { p.safe = Math.max(p.safe, 3.3); p.ride = { t: 0, a: crowd(p), hit: {} }; on('ride'); }
    else if (S.animal === 'ox') { p.safe = Math.max(p.safe, 2.9); p.plough = { t: 0, a: crowd(p) }; on('plough'); }
    else if (S.animal === 'dragon') { p.safe = Math.max(p.safe, 1.2); S.rain = { t: 0, next: .1 }; on('storm'); }
    else if (S.animal === 'snake') { p.safe = Math.max(p.safe, 2.6); p.hide = { t: 0 }; on('hide'); }
    else if (S.animal === 'horse') { p.safe = Math.max(p.safe, 1.4); let l = 0; for (const e of S.foes) if (!e.gone && Math.abs(e.x - p.x) < 520) l += Math.sign(e.x - p.x) * (e.kind === 'sui' ? 6 : 1); const dir = l ? Math.sign(l) : p.dir; S.herd = { x: p.x - dir * 480, dir, end: p.x + dir * 560, seen: [] }; on('herd'); }
    else { p.safe = Math.max(p.safe, .8); on('crow'); for (const e of S.foes.slice()) if (!e.gone && Math.hypot(e.x - p.x, e.y - p.y) < 430) hurt(e, 4.5 * pow(), p.x, p.y, e.kind === 'big' ? 300 : 190); }
    return true;
  }
  function touched(e) {
    const p = S.p; if (p.safe > 0 || busy(p) || S.state !== 'play' || (S.animal === 'ox' && !(e.lunge && e.lunge.t > .95) && facing(e, p)) || fast()) return; if (!S.gentle) S.hearts--; /* the setting “Nothing slows me down” */ S.touched++; p.safe = 1.5; on('ouch', e);
    for (const o of S.foes) { const d = Math.hypot(o.x - p.x, o.y - p.y) || 1; if (d < 120 && o.kind !== 'sui') { o.kx += (o.x - p.x) / d * 330; o.ky += (o.y - p.y) / d * 330; } }
    if (has('coins')) burst(p.x, p.y, 130, 5 * pow(), 90, 'gold');
    if (S.hearts <= 0) { if (has('knot') && !S.knot) { S.knot = true; S.hearts = 2; p.safe = 3; burst(p.x, p.y, 190, 8, 150, 'gold'); on('knot'); } else if (S.again > 0) { S.again--; S.hearts = 2; p.safe = 3; burst(p.x, p.y, 190, 8, 150, 'gold'); on('again'); /* the red knot from Raise a zodiac animal (js/luck.js) */ } else { S.hearts = 0; S.state = 'lost'; on('lost'); } }
  }

  // ---- choices
  function packet() {
    const open = PACKETS.filter(k => lv(k) < MAX && !(k === 'noodles' && S.max >= S.A.hearts + S.M.hearts + 3)); if (!open.length) { S.hearts = Math.min(S.max, S.hearts + 1); return; }
    let list = pickSome(open, 3); if (S.opened < 2 && !list.some(k => WEAPON.includes(k))) list[0] = pickSome(WEAPON.filter(k => !list.includes(k)), 1)[0];
    S.opened++; S.choice = { kind: 'packet', list }; S.state = 'choose'; on('choose', S.choice);
  }
  function charm() { const list = pickSome(CHARMS.filter(k => !has(k)), 3); S.choice = { kind: 'charm', list }; S.state = 'choose'; on('choose', S.choice); }
  function choose(i) {
    const c = S.choice; if (!c || !c.list[i]) return; const k = c.list[i]; S.choice = null;
    if (c.kind === 'packet') { S.packs[k] = lv(k) + 1; if (k === 'noodles') { S.max++; S.hearts = Math.min(S.max, S.hearts + 2); } S.state = 'play'; S.p.safe = Math.max(S.p.safe, .8); if (S.owed > 0) { S.owed--; packet(); } else if (S.dawn) S.state = 'dawn'; }
    else { S.charms.push(k); if (k === 'fish') S.hearts = Math.min(S.max, S.hearts + 1); nextNight(); }
  }
  function nextNight() {
    S.night++; S.nt = 0; S.dawn = 0; S.spawnIn = 1; S.fourIn = 5; S.bigDone = false; S.foes = []; S.shots = []; S.bombs = []; S.drops = []; S.coins = [];
    S.hearts = Math.min(S.max, S.hearts + 1 + (has('fish') ? 1 : 0)); S.p.leap = S.p.charge = S.p.fetch = S.p.gobble = S.p.ride = S.p.plough = S.p.hide = null; S.trail = []; S.herd = null; S.gallop = 0; S.copies = []; S.mice = []; S.mud = []; S.pearl = S.rain = null; S.p.x = W / 2; S.p.y = H / 2 + 60; S.p.rest = Math.min(S.p.rest, 2); S.state = 'intro'; on('night', S.night);
  }
  function gain(red) {
    if (red) { on('red'); return S.boss ? dazzle() : packet(); }
    S.luck += has('fu') ? 1.5 : 1; on('coin'); S.full = Math.min(8, S.full + 1); if (S.luck >= need(S.opened)) { S.luck -= need(S.opened); if (S.state === 'choose') S.owed++; else packet(); }
  }
  function dazzle() { const b = S.boss; b.daze = 5; b.lunge = null; b.next = 7; b.lamp = 9; on('dazzle', b); for (const e of S.foes.slice()) if (e !== b) hurt(e, 6, S.p.x, S.p.y, 160); }

  // ---- one small step of time
  function step(dt, inp) {
    if (S.state !== 'play' && S.state !== 'dawn') return; const p = S.p; S.t += dt; S.nt += dt;
    if (p.safe > 0) p.safe -= dt; if (p.rest > 0) p.rest -= dt; if (p.face > 0) p.face -= dt; if (p.butt > 0) p.butt -= dt; if (p.bump > 0) p.bump -= dt; if (p.toss > 0) p.toss -= dt; if (p.kick > 0) p.kick -= dt; S.full = Math.max(0, S.full - dt * .3); // only the Pig shows it
    let ix = inp.x || 0, iy = inp.y || 0; const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; } p.moving = il > .15;
    if (p.leap) { const l = p.leap; l.t += dt / .42; const k = Math.min(1, l.t); p.x = l.x0 + (l.x1 - l.x0) * k; p.y = l.y0 + (l.y1 - l.y0) * k; if (l.t >= 1) { p.leap = null; burst(p.x, p.y, 118, 8 * pow(), 130, 'slam'); } }
    else if (p.charge) { const l = p.charge, ux = Math.cos(l.a), uy = Math.sin(l.a); l.t += dt; p.x = clamp(p.x + ux * 470 * dt, EDGE, W - EDGE); p.y = clamp(p.y + uy * 470 * dt, EDGE, H - EDGE);
      for (const e of S.foes.slice()) { const dx = e.x - p.x, dy = e.y - p.y, side = dy * ux - dx * uy; if (!e.gone && e.grow <= 0 && !l.seen.includes(e.id) && Math.abs(side) < 92 + e.r && Math.abs(dx * ux + dy * uy) < 40 + e.r) { l.seen.push(e.id); e.fly = null; hurt(e, 8 * pow(), p.x - ux * 60, p.y - uy * 60, 170); if (S.state !== 'play') break; } }
      if (l.t > .8) p.charge = null; }
    else if (p.fetch) fetch(dt, p);
    else if (p.ride) ride(dt, p, ix, iy);
    else if (p.plough) plough(dt, p, ix, iy);
    else if (p.moving) { if (S.animal === 'horse') gallop(dt, p, Math.atan2(iy, ix)); const v = S.A.v * (1 + .09 * lv('shoes')) * (p.gobble ? .6 : p.hide ? 1.3 : 1) * (1 + S.gallop * .62); p.x = clamp(p.x + ix * v * dt, EDGE, W - EDGE); p.y = clamp(p.y + iy * v * dt, EDGE, H - EDGE); p.ang = Math.atan2(iy, ix); if (!(p.face > 0) && Math.abs(ix) > .15) p.dir = ix > 0 ? 1 : -1; }
    else if (S.gallop) gallop(dt, p);
    if (S.state === 'play') fight(dt, p);
    if (S.state === 'play' || S.state === 'dawn') pickUp(dt, p);
    if (S.state === 'dawn') { S.dawn += dt; if (S.dawn > 1.9 && (!S.coins.length || S.dawn > 4)) { S.coins = []; charm(); } }
  }
  function fight(dt, p) {
    const n = S.night, M = S.M, last = n === NIGHTS - 1;
    if (!last) {
      if ((S.spawnIn -= dt) <= 0) { spawn(); S.spawnIn = Math.max(.32, (1.5 - n * .17 - S.nt / LEN[n] * .5)) / M.rate * (.8 + rnd() * .4); }
      if (n === 3 && (S.fourIn -= dt) <= 0) { if (!S.foes.some(e => e.set && !e.set.broken)) fours(); S.fourIn = 11; }
      if (n > 0 && !S.bigDone && S.nt > LEN[n] * .45) { S.bigDone = true; const q = place(260, 360); foe('big', q.x, q.y, { grow: 1.4 }); on('big'); }
      if (S.nt >= LEN[n]) { for (const e of S.foes) if (!e.gone) { e.gone = true; on('away', e); if (e.kind !== 'shard') coin(e.x, e.y); if (e.kind === 'big') S.coins.push({ x: e.x, y: e.y, red: 1, t: 0 }); } S.foes = []; S.drops = []; S.dawn = .001; S.state = 'dawn'; on('dawn', n); return; }
    }
    // attacks
    if ((p.cd -= dt) <= 0 && !busy(p)) p.cd = attack(p) ? S.A.cd * haste() : .06;
    const c = lv('cracker'), g = lv('gong'), l = lv('lantern');
    if (c && (S.crackIn -= dt) <= 0) { S.crackIn = (2.5 - c * .15) * haste(); const near0 = S.foes.filter(e => !e.gone && e.grow <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 270); for (let i = 0; i < (c > 2 ? 2 : 1) && near0.length; i++) { const e = near0.splice(rnd() * near0.length | 0, 1)[0]; S.bombs.push({ x0: p.x, y0: p.y - 20, x: e.x, y: e.y, t: 0, r: 52 + c * 8, d: (2.6 + c * 1) * pow() }); } }
    for (const b of S.bombs) if ((b.t += dt / .5) >= 1) { b.done = true; burst(b.x, b.y, b.r, b.d, 80, 'cracker'); if (S.state !== 'play') return; }
    if (g && (S.gongIn -= dt) <= 0) { S.gongIn = 3.8 * haste(); burst(p.x, p.y, 92 + g * 17, (1.3 + g * .7) * pow(), 120, 'gong'); }
    S.lights.length = 0; if (l) for (let i = 0; i < l + 1; i++) { const a = S.t * 2.5 + i * TAU / (l + 1), x = p.x + Math.cos(a) * 82, y = p.y - 6 + Math.sin(a) * 82; S.lights.push({ x, y }); for (const e of S.foes.slice()) if (!e.gone && !((e.lit || 0) > S.t) && Math.hypot(e.x - x, e.y - y) < e.r + 17) { e.lit = S.t + .45; hurt(e, (1.3 + l * .3) * pow(), p.x, p.y, 45); } }
    if (S.state !== 'play') return;
    if (p.gobble) gobble(dt, p); if (S.animal === 'rat' && S.state === 'play') mice(dt, p); if (S.state !== 'play') return;
    if (S.animal === 'ox' && !p.plough) { if (!p.moving) { const e = near(p.x, p.y, 170); if (e) { const q = Math.atan2(e.y - p.y, e.x - p.x) - p.ang; p.ang += clamp(Math.atan2(Math.sin(q), Math.cos(q)), -2.6 * dt, 2.6 * dt); if (Math.abs(Math.cos(p.ang)) > .2) p.dir = Math.cos(p.ang) > 0 ? 1 : -1; } } /* standing still, it turns to look */ horns(p); }
    if (S.mud.length && S.state === 'play') muddy(dt); if (S.pearl && S.state === 'play') pearl(dt, p); if (S.rain && S.state === 'play') storm(dt, p); if (S.state !== 'play') return;
    if (S.animal === 'snake') body(dt, p); if (p.hide && S.state === 'play') hide(dt, p); if (fast() && S.state === 'play') hooves(p); if (S.herd && S.state === 'play') herd(dt); if (S.state !== 'play') return;
    if (S.copies.length) copycats(dt); if (S.state !== 'play') return;
    for (const d of S.drops) { d.t += dt; const e = near(d.x, d.y, 120); if (e && d.t > .15) { const q = Math.hypot(e.x - d.x, e.y - d.y) || 1; d.x += (e.x - d.x) / q * 62 * dt; d.y += (e.y - d.y) / q * 62 * dt; if (q < e.r + 13) { d.done = true; burst(d.x, d.y, d.r, d.d, 42, d.big ? 'bigdrop' : 'drop'); if (S.state !== 'play') return; } } if (d.t > d.life) d.done = true; }
    for (const s of S.shots) { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; for (const e of S.foes.slice()) if (!s.done && !e.gone && e.grow <= 0 && !s.seen.includes(e.id) && Math.hypot(e.x - s.x, e.y - s.y) < e.r + s.r) { s.seen.push(e.id); hurt(e, s.d, s.x - s.vx * .1, s.y - s.vy * .1, 40); if (--s.through <= 0 && s.look !== 'bigfeather') s.done = true; else if (/peach/.test(s.look)) { let b = null, bd = 190; for (const o of S.foes) if (!o.gone && o.grow <= 0 && !s.seen.includes(o.id)) { const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < bd) { bd = d; b = o; } } if (!b) s.done = true; else { const a = Math.atan2(b.y - s.y, b.x - s.x); s.vx = Math.cos(a) * 430; s.vy = Math.sin(a) * 430; s.life = .6; } break; } } if (s.life <= 0) s.done = true; }
    if (S.state !== 'play') return;
    // bad luck moves
    for (const e of S.foes) { if (e.gone) continue; if (e.flash > 0) e.flash -= dt; if (e.fly) { flies(e, dt); if (S.state !== 'play') return; continue; } if (e.grow > 0) { e.grow -= dt; continue; } if (e.held > 0) { e.held -= dt; continue; } if (e.sleep > 0) { e.sleep -= dt; slide(e, dt); continue; } move(e, dt, p); if (S.state !== 'play') return; }
    for (let i = 0; i < S.foes.length; i++) for (let j = i + 1; j < S.foes.length; j++) { const a = S.foes[i], b = S.foes[j], dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * .82; if (Math.abs(dx) > m || Math.abs(dy) > m || a.kind === 'sui' || b.kind === 'sui') continue; const d = Math.hypot(dx, dy) || 1; if (d < m) { const k = (m - d) / 2 * .3, ux = dx / d || 1, uy = dy / d; a.x -= ux * k; a.y -= uy * k; b.x += ux * k; b.y += uy * k; } }
    S.foes = S.foes.filter(e => !e.gone); S.shots = S.shots.filter(s => !s.done); S.bombs = S.bombs.filter(b => !b.done); S.drops = S.drops.filter(d => !d.done);
  }
  function slide(e, dt) { e.x = clamp(e.x + e.kx * dt, EDGE - 10, W - EDGE + 10); e.y = clamp(e.y + e.ky * dt, EDGE - 10, H - EDGE + 10); const f = Math.pow(.004, dt); e.kx *= f; e.ky *= f; }
  function go(e, x, y, v, dt) { const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy) || 1; if (d > 2) { e.x += dx / d * v * dt; e.y += dy / d * v * dt; e.dir = dx < 0 ? -1 : 1; } return d; }
  function move(e, dt, p) {
    let v = e.v; if (has('peach') && Math.hypot(e.x - p.x, e.y - p.y) < 150) v *= .62; if (e.stuck > 0) { e.stuck -= dt; v *= .22; } if (S.rain) v *= .6;
    const t = lure(e, p); if (e.scared > 0) e.scared -= dt;
    if (p.hide && e.kind !== 'sui' && !(e.set && !e.set.broken)) { const a = e.ph + S.t * .9; go(e, e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90, v * .7, dt); } // it has lost you
    else if (e.kind === 'sui') sui(e, dt, t, v);
    else if (e.scared > 0 && e.kind !== 'big' && !(e.set && !e.set.broken)) go(e, e.x * 2 - p.x, e.y * 2 - p.y, v * 1.3, dt);
    else if (e.kind === 'broom') { // it is after your coins, and gives them all back when it is chased away
      let c = null, bd = 420; for (const q of S.coins) if (!q.red && !q.pull) { const d = Math.hypot(q.x - e.x, q.y - e.y); if (d < bd) { bd = d; c = q; } }
      if (c) { if (go(e, c.x, c.y, v, dt) < 20) { c.done = true; e.bag++; on('swept', e); S.coins = S.coins.filter(q => !q.done); } } else go(e, t.x, t.y, v * .55, dt);
    } else if (e.kind === 'four' && !e.set.broken) { const s = e.set; if (e.i === lead(s)) { s.a += dt * .55; s.d = Math.max(20, s.d - dt * 17 * S.M.v); s.x += (p.x - s.x) * Math.min(1, dt * 1.1); s.y += (p.y - s.y) * Math.min(1, dt * 1.1); } const a = s.a + e.i * TAU / 4; go(e, clamp(s.x + Math.cos(a) * s.d, EDGE, W - EDGE), clamp(s.y + Math.sin(a) * s.d, EDGE, H - EDGE), v * 3.2, dt); }
    else go(e, t.x, t.y, v, dt);
    slide(e, dt); if (!(e.kind === 'sui' && e.daze > 0) && Math.hypot(e.x - p.x, e.y - p.y) < e.r * .8 + 15) touched(e);
  }
  const lead = s => { for (const e of S.foes) if (e.set === s && !e.gone) return e.i; return -1; };
  // Sui, who hides in the dark. Gold light dazzles him, and only then can he be chased away.
  function sui(e, dt, p, v) {
    if (e.daze > 0) { e.daze -= dt; if (e.daze <= 0) on('hides', e); return; }
    if (!S.coins.some(c => c.red) && (e.lamp -= dt) <= 0) { for (let i = 0; i < 2; i++) { const q = place(170, 300); S.coins.push({ x: q.x, y: q.y, red: 1, t: 0 }); } e.lamp = 4; on('lamps'); }
    if ((e.call -= dt) <= 0) { e.call = 6.5 / S.M.rate; for (let i = 0; i < 3; i++) { const q = place(190, 320); if (S.foes.length < 26) foe(rnd() < .3 ? 'bowl' : 'puff', q.x, q.y); } }
    if (e.lunge) { const l = e.lunge; l.t += dt; if (l.t > .95) { e.x = clamp(e.x + Math.cos(l.a) * 400 * dt, EDGE, W - EDGE); e.y = clamp(e.y + Math.sin(l.a) * 400 * dt, EDGE, H - EDGE); if (l.t > 1.65) { e.lunge = null; e.next = 4.5 / S.M.v; } } else if (l.t < .6) l.a = Math.atan2(p.y - e.y, p.x - e.x); return; }
    if ((e.next -= dt) <= 0) { e.lunge = { t: 0, a: Math.atan2(p.y - e.y, p.x - e.x) }; on('ready', e); return; }
    go(e, p.x, p.y, v, dt);
  }
  function pickUp(dt, p) {
    const pull = 58 * (1 + .45 * lv('orange')), dawn = S.state === 'dawn';
    for (const c of S.coins) { if (c.done) continue; c.t += dt; const d = Math.hypot(c.x - p.x, c.y - p.y); if (dawn || (!c.red && d < pull)) c.pull = 1; if (c.pull) { const v = dawn ? 620 : 380, q = Math.min(1, v * dt / (d || 1)); c.x += (p.x - c.x) * q; c.y += (p.y - c.y) * q; } if (d < (c.red ? 34 : 20)) { c.done = true; gain(c.red); } }
    S.coins = S.coins.filter(c => !c.done);
  }
  return { W, H, EDGE, NIGHTS, LEN, ANIMALS, FOES, PACKETS, CHARMS, MAX, MODES, start, begin, step, special, choose, need, near, on: f => { on = f; }, get S() { return S; }, set S(v) { S = v; } };
})();
if (typeof module !== 'undefined') module.exports = BADLUCK;
