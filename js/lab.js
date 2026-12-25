// Ways of moving of the new cities and boat races: boats on rough water, lion dance posts, trams, sky lanterns, loads on ropes and rafts.
// A stage that uses them is two rows of letters: the ground in each square (base) and the thing on it (cells). GAME calls everything here.
const LAB = (() => {
  const GY = SCENE.GY, INK = SCENE.INK, CELL = 150, hash = SCENE.hash;
  const START = { wave: 60, every: 5, push: 200, swell: 6, wind: 0, you: 100, rivals: 100, jump: 100, gravity: 100, field: 11, bolts: 0, mode: 'normal', twist: 'none', flip: 0 };
  let cfg = { ...START }, now = 0; const test = { safe: false, slow: 1 }, easy = () => test.safe || A11Y.get('gentle');

  // ---- laying out a level. Every square has a ground (base) and one thing on it (cells).
  const runs = (s, ch, fn) => { for (let i = 0; i < s.length; i++) if (s[i] === ch) { let j = i; while (s[j + 1] === ch) j++; fn(i, j + 1); i = j; } };
  function lay(L, r) {
    SEAS.lay(L, r); const own = { ...cfg, ...(r.water || {}) }; // how rough the water is, the usual roughness, unless the place says otherwise
    const X = i => r.x0 + 420 + i * CELL, B = r.base, C = r.cells, item = (x, y, kind = 'env') => L.items.push({ x, y, kind }); let n = 0;
    runs(B, 'a', (a, b) => L.sail.push({ x0: X(a), x1: X(b), cfg: own })); runs(B, 'w', (a, b) => L.water.push({ x0: X(a) + 10, x1: X(b) - 10 }));
    runs(B, 'n', (a, b) => L.sea.push({ x0: X(a), x1: X(b) })); runs(B, 'i', (a, b) => L.ice.push({ x0: X(a), x1: X(b) })); runs(B, 'k', (a, b) => L.dark.push({ x0: X(a), x1: X(b) }));
    runs(B, 'l', (a, b) => L.hills.push({ x0: X(a), x1: X(b), h: Math.min(110, 16 + 26 * (b - a)), c: .5 }));
    runs(C, 'z', (a, b) => L.storm.push({ x0: X(a), x1: X(b) })); if (cfg.bolts) L.storm.push({ x0: r.x0 + 330, x1: r.x1 - 200 });
    runs(C, 't', (a, b) => L.decks.push({ x0: X(a) + 6, x1: X(b) - 6, h: 112, kind: ASIA.deck(r.bg, 1), n: n++ })); if (ASIA.STREET[r.bg]) runs(C, 't', (a, b) => { if (b - a < 3) return; const w = X(b) - X(a), stack = (x, up) => L.obs.push({ x, w: 32, h: 20, up, kind: 'stack', look: ASIA.street(r.bg, 'C') }); stack(X(a) + w * .62, 112); stack(X(a) + w * .4, 0); for (const k of [.24, .86]) pair(L, X(a) + w * k, GY - 144); }); // a long high path has something to jump, and so has the street below it, and both have the same gifts
    runs(C, 'D', (a, b) => trams(L, X(a), X(b), ASIA.street(r.bg, 'C')));
    runs(C, 'P', (a, b) => poles(L, X(a), X(b))); ISLES.lay(L, r, X, pair, trams);
    for (let i = 0; i < C.length; i++) {
      const k = C[i], g = B[i], m = X(i) + CELL / 2, boat = g === 'a', river = g === 'w';
      if (k === 'r') river ? L.plats.push({ x: m - 34, w: 68, top: GY + 6, kind: 'stone' }) : L.obs.push(boat ? { x: m - 20, w: 40, h: 24, kind: 'reef' } : { x: m - 14, w: 28, h: 22, kind: 'rock' });
      if (k === 'p') L.obs.push({ x: m - 25, w: 50, h: 0, kind: boat ? 'eddy' : river ? 'whirl' : 'puddle' });
      if (k === 'o') river ? L.plats.push({ x: m - 70, w: 140, top: GY + 12, kind: 'log' }) : L.obs.push({ x: m - 21, w: 42, h: 18, kind: 'drifter', boat });
      if (k === 'b') L.obs.push({ x: m + 40, w: 28, h: 25, kind: 'roller', stop: m - 60, v: 40 });
      if (k === 'K' && !boat && !river) { const look = ASIA.street(r.bg, k); L.obs.push({ x: m + 60, w: look === 'taxi' ? 50 : 42, h: 25, kind: 'roller', look, stop: m - 75, v: 62 }); }
      if (k === 'C') L.obs.push({ x: m - 17, w: 34, h: 25, kind: 'stack', look: ASIA.street(r.bg, k) });
      if (k === 'N') L.obs.push({ x: m - 19, w: 38, h: 27, up: 0, kind: 'load', look: ASIA.street(r.bg, k), n: i });
      if (k === 'c') L.obs.push({ x: m - 30, w: 32, h: 30, kind: 'chaser', top: m, end: m + 760 });
      if (k === 's') L.springs.push({ x: m - 22, w: 46 }); if (k === 'v') L.springs.push({ x: m - 31, w: 62, steam: true });
      if (k === 'd') L.decks.push({ x0: m - 55, x1: m + 55, h: 54, kind: ASIA.deck(r.bg, 0), n: n++ });
      if (k === 'S' && g !== 'n') { (L.lamps ||= []).push({ x: m, y: GY - 84 }); for (const d of [170, 330]) pair(L, m + d, GY - 142); }
      if (k === 'R') L.springs.push({ x: m - 31, w: 62, steam: true, light: true });
      if (k === 'B' && river) L.plats.push({ x: m - 62, w: 124, home: m - 62, top: GY + 6, kind: 'bumboat', n: i });
      if (k === 'm' && !boat && !river) L.gaps.push({ x0: m - 40, x1: m + 40 });
      if (k === 'j') { const y = 60 + 40 * hash(i); L.obs.push({ x: m - 17, w: 34, h: 34, up: y, base: y, kind: 'jelly', n: i }); }
      if (k === 'q') { if (river) L.cur.push({ x0: X(i) + 14, x1: X(i + 1) - 14 }); else if (g === 'n') L.flows.push({ x0: X(i), x1: X(i + 1), y: GY - 100 }); else L.tail.push({ x0: X(i), x1: X(i + 1) }); }
      if (k === 'W' || k === 'G') L.breakers.push({ x: m, h: k === 'G' ? 112 : Math.max(35, own.wave), wait: true, met: {} });
      if (k === 'x') item(m, GY - 48, 'glow'); if (k === 'e') item(m, GY - 50); if (k === 'u') item(m, GY - 122); // as high as the lowest jumper can reach
    }
    runs(C, 'F', (a, b) => { for (let i = a; i < b; i++) SEAS.raft(L, X(i) + CELL / 2); });
    L.breakers = L.breakers.filter(b => zone(L, b.x)); SEAS.rafts(L, r);
  }
  const pair = (L, x, y) => { const low = { x, y: GY - 48, kind: 'env' }, high = { x, y, kind: 'env', high: true, twin: low }; low.twin = high; L.items.push(low, high); }; // the same gift on both paths, counted once
  // Trams: they set off as you step on or run past, so the roof carries you along. They stop at the end of their line.
  const CAR = 250;
  function trams(L, a, b, look, kind = 'dingding') { const n = Math.max(1, Math.floor((b - a - 100) / (CAR + 62))), cars = []; for (let i = 0; i < n; i++) { const x = a + 4 + i * (CAR + 62), q = { x0: x, x1: x + CAR, h: 112, kind, n: i }; cars.push(q); L.decks.push(q); pair(L, x + CAR / 2 + 70, GY - 144); if (i) L.obs.push({ x: x + 30, w: 34, h: 25, kind: 'stack', look }); } (L.lines ||= []).push({ cars, end: b + 60, parade: kind === 'parade' }); }
  function ding(dt, S, L, all, api) { for (const l of L.lines || []) { if (!l.on) { if (all.some(p => p.x > l.cars[0].x0 + 24)) { l.on = true; api.fx('coin'); if (!S.tramTip) { S.tramTip = S.deckTip = 1; api.toast(l.parade ? 'The parade is moving! Ride the floats. They stop at a red light and go at a green one.' : 'Ding ding! The trams are off. Ride the roofs and leap from one to the next.', 2.8); } } continue; } const go = !l.parade || Math.sin(S.t * 1.7) > -.3, last = l.cars.at(-1), d = go ? Math.min((l.parade ? 115 : 95) * dt, l.end - last.x1) : 0; for (const q of l.cars) q.go = d > 0; if (d <= 0) continue; for (const p of all) if (p.ground && l.cars.includes(p.deck)) p.x += d; for (const q of l.cars) { q.x0 += d; q.x1 += d; } } }
  // Sky lanterns: jump up and catch one. It floats you over whatever is on the path, a little faster than running, and then lets you down.
  function lamps(dt, S, L, p, api) {
    if (p.lampT > 0) { p.lampT -= dt; if (p.flyT > 0 || p.washT > 0 || p.stunT > 0) { p.lampT = 0; return; } p.hop = null; p.ground = false; p.vy = 0; p.y += (GY - 122 + 9 * Math.sin(S.t * 3) - p.y) * Math.min(1, dt * 4); return; }
    for (const q of L.lamps || []) if (!q.got && !p.fin && !(p.flyT > 0) && Math.abs(p.x - q.x) < 30 && p.y < GY - 26 && p.y > q.y - 60) { q.got = true; p.lampT = 2; S.lamps = (S.lamps || 0) + 1; api.fx('coin'); api.puff(q.x, q.y, 10, '#ffd878', -120); if (S.lamps < 3) api.toast('You caught a sky lantern! Float along with your wish.', 2.2); }
  }
  // A lion dance: a row of posts, low first, then high and higher. Below them the path has drums to jump. Every gift is a pair, one up and one down.
  // Every fourth step is low and wide, so there is always another way up after a fall.
  const LOW = 50, HOP = 72;
  function poles(L, a, b) {
    let x = a + 8, was = null; const row = [];
    for (let i = 0; i < 3 || x + 84 < b; i++) { const low = i % 4 === 0, w = low ? 136 : 84, h = low ? LOW : i % 4 === 2 ? 112 : 84, q = { x0: x, x1: x + w, h, kind: 'pole', i, wide: low }; if (was) was.next = q; was = q; row.push(q); L.decks.push(q); x += w + HOP; }
    was.last = true;
    row.forEach((q, i) => { const m = (q.x0 + q.x1) / 2; if (i % 4 === 2 || (q.last && i % 4 !== 3)) { const low = { x: m, y: GY - 48, kind: 'env' }, high = { x: m, y: GY - q.h - 32, kind: 'env', high: true, twin: low }; low.twin = high; L.items.push(low, high); } if (i % 4 === 3) L.obs.push({ x: m - 14, w: 28, h: 22, kind: 'rock' }); });
  }
  const poleAt = (L, p) => p.ground && L.decks.find(q => q.kind === 'pole' && Math.abs(GY - q.h - p.y) < 2 && p.x > q.x0 - 7 && p.x < q.x1 + 7);
  // On a post the whole skill is when to jump. The leap itself always reaches the next post, for every animal and every speed.
  // Two kindnesses, because a post is short: a press just before you land counts as you land, and a press just after you ran off still leaps.
  const EARLY = 60, LATE = .3, leap = (p, o) => { p.off = null; p.ground = false; p.jumps = 2; p.hop = { x: p.x, y: p.y, to: o.next.x0 + (o.next.wide ? 26 : 18), y1: GY - o.next.h }; };
  function jump(S, p) {
    if (p.hop) { if (p.hop.to - p.x < EARLY) p.again = true; return true; }
    if (!p.ground && p.off && S.t - p.off.t < LATE && p.x < p.off.o.next.x0 - 8 && !(p.flyT > 0)) { AUDIO.fx('jump'); leap(p, p.off.o); return true; } return false;
  }
  function lion(dt, S, L, p, api) {
    if (p.hop) { const h = p.hop; if (p.flyT > 0 || p.washT > 0 || p.x < h.x - 30) p.hop = null; else { const u = Math.min(1, (p.x - h.x) / (h.to - h.x)); p.ground = false; p.vy = 0; p.y = h.y + (h.y1 - h.y) * u - 128 * u * (1 - u); if (u >= 1) { p.y = h.y1 - 3; p.vy = 60; p.under = false; p.hop = null; } } return; }
    const q = poleAt(L, p); const wants = p.again && q; if (p.ground) p.again = false; if (wants && q.next) api.fx('jump'); if (q) { if (!q.done) { q.done = true; S.posts = (S.posts || 0) + 1; api.puff(p.x, p.y, 4, '#ffd23a', -80); if (q.last) { p.boostT = Math.max(p.boostT, 1.6); api.fx('coin'); api.toast('You reached the greens! The lion brings good luck: a burst of speed.', 2.2); } else if (!S.postTip) { S.postTip = S.deckTip = 1; api.toast('Lion dance posts! Jump again before you run off each one.', 2.6); } } p.post = q; if (wants && q.next) { p.post = null; leap(p, q); } }
    else if (p.post) { const o = p.post; p.post = null; if (!p.ground && o.next && p.x < o.next.x0) { if (p.vy < 0) leap(p, o); else p.off = { o, t: S.t }; } }
  }
  function boats(S, L, all) { for (const q of L.plats) if (q.kind === 'bumboat') { const x = q.home + 34 * Math.sin(S.t * 1.1 + q.n * 1.7); for (const p of all) if (p.ground && Math.abs(p.y - q.top) < 2 && p.x > q.x - 5 && p.x < q.x + q.w + 5) p.x += x - q.x; q.x = x; } }
  // A load on a rope, or a drone: low, then high, then low again. Down: jump over it. Up: run under it. It keeps still once you are close, so what you see is what you get.
  function loads(dt, S, L, all) { for (const o of L.obs) if (o.kind === 'load') { const d = Math.min(...all.map(p => o.x - p.x > -200 ? o.x - p.x : 1e9)); if (d > 190) o.down = Math.sin(S.t * 2.2 + o.n * 2.4) > 0; o.up += ((o.down ? 0 : 96) - o.up) * Math.min(1, dt * 9); if (d < 420 && d > 0 && !S.loadTip) { S.loadTip = 1; S.loadSay = true; } } if (S.loadSay) { S.loadSay = false; return true; } }
  const built = L => { L.tall = L.tall || L.sail.length; L.busy = L.busy || L.obs.some(o => o.kind === 'chaser'); };

  // ---- the water under a boat. Its height is added when drawing, like the game's hills, so jumps are measured from the surface.
  const zone = (L, x) => L.sail.find(z => x > z.x0 && x < z.x1), inSail = (L, x) => !!L.sail.length && !!zone(L, x);
  function swell(L, x, t = now) {
    if (!L.sail.length) return 0; const z = zone(L, x); if (!z) return 0; const a = z.cfg.swell;
    let h = a * (Math.sin(x * .011 + t * 1.3) + .5 * Math.sin(x * .023 + t * 2.1));
    for (const b of L.breakers) { if (b.wait) continue; const d = x - b.x; if (d > -90 && d < 150) { const u = d < 0 ? 1 + d / 90 : 1 - d / 150; h += b.h * u * u * (3 - 2 * u); } }
    return h * Math.min(1, (x - z.x0) / 140, (z.x1 - x) / 140);
  }
  const slope = (L, x) => L.sail.length ? Math.max(-.6, Math.min(.6, (swell(L, x + 6) - swell(L, x - 6)) / 12)) : 0;
  const giant = b => b.h > 85;

  // ---- once a frame
  let nextIn = 3, gustIn = 4, blow = 0;
  function reset() { held = false; nextIn = 3; gustIn = 4; now = blow = 0; }
  // blow: how strong the headwind is just now, from the dial or the season
  function step(dt, S, L, p, api, hill, P2) {
    const all = P2 ? [p, P2] : [p], sea = zone(L, p.x) || (P2 && zone(L, P2.x));
    SEAS.step(dt, S, L, p, api, hill); SEAS.float(S, L, p); ferry(dt, S, L, p, api); boats(S, L, all); if (loads(dt, S, L, all)) api.toast('Is it down? Jump over it. Is it up? Run under it.', 2.6); ding(dt, S, L, all, api); ISLES.step(dt, S, L, all, api); for (const q of all) { lamps(dt, S, L, q, api); lion(dt, S, L, q, api); } blow = Math.max(sea ? sea.cfg.wind : cfg.wind, SEAS.wind(S));
    const was = all.map(q => swell(L, q.x)); now = S.t;
    if (L.sail.length) {
      const z = sea;
      for (const b of L.breakers) {
        if (b.wait) { if (b.x - p.x < 640 && p.x < b.x) { b.wait = false; api.fx('rumble'); } continue; }
        b.x -= 125 * dt; const home = zone(L, b.x + 100); if (!home || b.x < home.x0 + 20) { b.dead = true; continue; }
        meet(b, 'you', p.x, () => hitYou(b, S, L, p, api)); if (P2) meet(b, 'two', P2.x, () => hitYou(b, S, L, P2, api)); for (const r of S.rivals) if (!r.fin && r.mode === 'free') meet(b, r.id, r.x, () => hitRival(b, r));
      }
      L.breakers = L.breakers.filter(b => !b.dead);
      if (z && !p.fin && z.cfg.every > 0) {
        nextIn -= dt; const front = Math.max(...all.map(q => q.x), ...S.rivals.filter(r => !r.fin && r.x < p.x + 520).map(r => r.x)), x = front + 640;
        if (nextIn <= 0) { nextIn = z.cfg.every * (.7 + .6 * Math.random()); if (x < z.x1 - 60 && !L.breakers.some(b => Math.abs(b.x - x) < 300)) { L.breakers.push({ x, h: z.cfg.wave * (.8 + .4 * Math.random()), met: {} }); api.fx('splash'); } }
        if (!S.boatTip && S.toastT <= 0) { S.boatTip = 1; api.toast('Into the boats! Jump each wave just before it reaches you.', 3); }
      }
      all.forEach((q, i) => { if (!q.ground && !(q.flyT > 0)) q.y += swell(L, q.x) - was[i]; }); // a wave rising under a jump does not lift the jumper
    }
    for (const p of all) if (p.washT > 0) { const k = Math.min(dt, p.washT); p.washT -= dt; const z = zone(L, p.x); p.x = Math.max(z ? z.x0 + 20 : p.x - 1, p.x - p.washV * k / .8); if (!A11Y.calm() && Math.random() < .6) api.puff(p.x + 14, GY - 8, 1, '#ffffff', -90); }
    for (const r of S.rivals) { if (r.hopT > 0) r.hopT -= dt; if (r.washT > 0) { r.washT -= dt; r.x -= (sea || { cfg }).cfg.push / .8 * dt; } }
    for (const p of all) { if (p.braceT > 0) p.braceT -= dt; if (L.tail.some(q => p.x > q.x0 && p.x < q.x1)) p.boostT = Math.max(p.boostT, .3); }
    // the headwind
    if (blow > 0 && !p.fin) {
      if (S.gust > 0) S.gust -= dt; else if ((gustIn -= dt) <= 0 && !L.breakers.some(b => !b.wait && b.x > p.x - 40 && b.x - p.x < 460)) { S.gust = 1.8; gustIn = 4 + 3 * Math.random(); api.fx('wind'); if (!S.gustTip) { S.gustTip = 1; api.toast('A strong wind against you! Stay low: a jump lets it push you back.', 3); } }
    } else S.gust = 0;
  }
  const meet = (b, id, x, fn) => { const d = b.x - x; if (b.met[id] > 0 && d <= 0 && d > -120) fn(); b.met[id] = d; };
  function hitYou(b, S, L, p, api) {
    if (p.flyT > 0 || p.fin || !inSail(L, p.x)) return; const over = !p.ground && GY - p.y > 3;
    if (over) { S.wet = Math.max(0, (S.wet || 0) - 1); S.cleared = (S.cleared || 0) + 1; p.swoopT = .9; api.fx('coin'); api.puff(p.x, GY - 20, 8, '#ffe9a0', -120); if (S.cleared < 3) api.toast('Over the top! You surf down the other side.', 1.8); return; }
    if (p.braceT > 0) { S.wet = Math.max(0, (S.wet || 0) - 1); S.braced = (S.braced || 0) + 1; api.fx('splash'); api.puff(p.x, GY - 20, 14, '#ffffff', -160); return; }
    if (p.sprT > 0 && !giant(b)) { S.wet = 0; S.cleared = (S.cleared || 0) + 1; api.fx('splash'); api.puff(p.x + 20, GY - 26, 18, '#ffffff', -200); return; }
    if (easy()) return; S.washed = (S.washed || 0) + 1; S.wet = (S.wet || 0) + 1; const k = Math.max(0, (1.3 - .15 * S.wet - .15) * (1 - .08 * Math.max(0, S.washed - 12))); if (S.wet > 7) { api.fx('splash'); return api.toast('The river takes pity on you. Paddle on!', 1.6); } // wave after wave pushes less and less, so nobody is stuck for ever
    p.washT = .8; p.washV = zone(L, p.x).cfg.push * Math.sqrt(b.h / 60) * Math.min(1, k); p.stunT = .9; api.fx('splash'); api.fx('bump'); api.puff(p.x, GY - 20, 18, '#ffffff', -200);
    api.toast(giant(b) ? 'Too big to jump! Press Hold on just before a giant wave.' : 'Washed back! Jump a little before the wave reaches you.', 2.2);
  }
  function hitRival(b, r) { const a = CUSTOM.pool()[r.id].a; if (Math.random() < (['dragon', 'rooster'].includes(r.id) ? .85 : .28 + .38 * a.water) - (giant(b) ? .1 : 0)) r.hopT = .7; else r.washT = .8; }
  const rivalY = r => r.hopT > 0 ? GY - 58 * Math.sin((.7 - r.hopT) / .7 * Math.PI) : GY;
  // The yellow button in a boat: hold on tight. You nearly stop, but no wave can move you.
  function power(S, p, api) { if (!inSail(S.L, p.x)) return SEAS.power(S, p, api); if (p.cd <= 0) { p.cd = 3; p.braceT = 1.3; S.acts = (S.acts || 0) + 1; api.fx('bump'); } return true; }
  // On a raft you stand still and the raft does the travelling: it drifts slowly, and every press of Paddle pushes it on. It stops at the next raft, roof or river, so hop there.
  function ferry(dt, S, L, p, api) {
    const was = p.aboard; p.aboard = null; if (!(S.seas && S.seas.water > .5) || !p.ground || p.fin) return;
    const q = L.decks.find(q => q.kind === 'float' && p.x > q.x0 - 6 && p.x < q.x1 + 6 && Math.abs(GY - q.h - p.y) < 4); if (!q) return; p.aboard = q; if (q !== was) q.v = Math.max(q.v || 0, 60);
    if (!S.raftTip) { S.raftTip = 1; api.toast('The raft carries you. Tap Paddle to go faster, and jump to hop off.', 3); }
    q.v += (45 - q.v) * Math.min(1, dt * 1.3); const r = L.regs.find(r => q.x1 > r.x0 && q.x1 <= r.x1), ends = [r ? r.x1 - 130 : 1e9, ...L.decks.filter(o => o !== q && o.x0 > q.x0 + 20).map(o => o.x0 - 12), ...[...L.water, ...L.gaps, ...L.sail, ...L.sea, ...L.hills].filter(o => o.x0 > q.x0).map(o => o.x0 - 4)], d = Math.min(q.v * dt, Math.max(0, Math.min(...ends) - q.x1)); q.stuck = d < q.v * dt - .01; if (q.stuck) q.v = 0; q.x0 += d; q.x1 += d; p.x += d;
    if (q.v > 90 && Math.random() < .4) api.puff(q.x0, GY - 24, 1, '#dff4ff', -60);
  }
  const paddle = (S, p) => { if (!p.aboard) return false; p.aboard.v = Math.min(215, (p.aboard.v || 0) + 95); p.oarT = S.t; AUDIO.fx('splash'); return true; };
  let held = false; const hold = on => { held = !!on; }, still = (S, p) => p.ground && !p.fin && (!!p.aboard || held);
  const speed = (S, p) => (still(S, p) ? 0 : 1) * cfg.you / 100 * SEAS.speed(S, p) * ISLES.speed(S, p) * (p.lampT > 0 ? 1.3 : 1) * (p.braceT > 0 ? .22 : 1) * (S.gust > 0 ? (p.ground ? 1 - .1 * blow : Math.max(-.5, .7 - .42 * blow)) : 1);
  const rival = (S, r) => cfg.rivals / 100 * (S.mode === 'hard' && S.L.sail.some(q => r.x > q.x0 && r.x < q.x1) ? .95 : 1) * SEAS.rival(S, r) * ISLES.rival(S, r) * (S.gust > 0 ? 1 - .1 * blow : 1) * (r.washT > 0 ? .4 : 1);

  // For the helps in the Accessibility panel: the next wave, post or raft edge to jump from, and what to hold on for.
  function soon(S, p, L, ahead) {
    if (p.hop || p.lampT > 0) return null; if (p.aboard) return p.aboard.stuck ? p.aboard : null; const v = p.vx || 170;
    const q = poleAt(L, p); if (q) return q.next && q.x1 - p.x < 14 + v * Math.max(0, ahead - .1) ? q : null; const e = ISLES.soon(S, p, L, ahead); if (e) return e;
    return (inSail(L, p.x) && L.breakers.find(b => !b.wait && !giant(b) && b.x > p.x && b.x - p.x < (v + 125) * ahead)) || (L.lamps || []).find(q => !q.got && q.x > p.x && q.x - p.x < v * ahead * 1.2) || (S.seas && S.seas.wading && L.decks.find(q => q.kind === 'float' && q.x0 > p.x && q.x0 - p.x < v * ahead)) || null;
  }
  const brace = (S, p, L) => (ISLES.holding(p) && !!ISLES.aim(S, p) && ISLES.aim(S, p).x - p.x < 380) || (inSail(L, p.x) && p.cd <= 0 && L.breakers.some(b => !b.wait && giant(b) && b.x > p.x && b.x - p.x < 150)) || (SEAS.dustNear(S, p) && !(S.seas.scarf > 0) && S.seas.walls.some(w => !w.met && w.x - p.x < 130));

  // Where the player is, for the names on the buttons: on a raft, in a boat, or with a wall of dust on the way (and the scarf on already), or with a bucket to throw.
  const where = S => S.p.aboard ? 'raft' : inSail(S.L, S.p.x) ? 'boat' : SEAS.dustNear(S, S.p) ? SEAS.covered(S) ? 'covered' : 'dust' : ISLES.holding(S.p) ? 'pail' : '';

  // ---- drawing
  const DARK = L => L.sky === 'rain' || L.sky === 'night' || L.storm.length;
  function sheet(c, z, a, b, L, dy) { c.beginPath(); c.moveTo(a, 420); for (let x = a; x < b; x += 10) c.lineTo(x, GY - swell(L, x) + dy); c.lineTo(b, GY - swell(L, b) + dy); c.lineTo(b, 420); c.closePath(); }
  function back(c, L, x0, x1, t) {
    for (const z of L.sail) { const a = Math.max(z.x0, x0), b = Math.min(z.x1, x1); if (b <= a) continue; const g = c.createLinearGradient(0, GY - 100, 0, 400), d = DARK(L); g.addColorStop(0, d ? '#5d93a8' : '#8fd4ec'); g.addColorStop(.5, d ? '#2f6680' : '#3e94c0'); g.addColorStop(1, d ? '#143a52' : '#1b5680');
      sheet(c, z, a, b, L, 0); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(240,252,255,.85)'; c.lineWidth = 3.5; c.beginPath(); for (let x = a; x < b; x += 10) c[x === a ? 'moveTo' : 'lineTo'](x, GY - swell(L, x)); c.stroke(); }
    foam(c, L, x0, x1, t); ISLES.behind(c, L, x0, x1, t); ISLES.flow(c, GAME.state, L, x0, x1, t);
    for (const q of L.tail) if (q.x1 > x0 && q.x0 < x1) for (let k = 0; k < 4; k++) { const x = q.x0 + (k * 38 + t * 90) % 150, y = GY + 12 - swell(L, x); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 8, y - 7); c.lineTo(x, y); c.lineTo(x - 8, y + 7); c.stroke(); }
    for (const q of L.ice) { if (q.x1 < x0 || q.x0 > x1) continue; c.fillStyle = '#c9eefc'; c.fillRect(q.x0, GY - 1, q.x1 - q.x0, 15); c.fillStyle = '#ffffff'; for (let x = q.x0 + 12; x < q.x1 - 20; x += 44) c.fillRect(x, GY + 3, 20, 2.5); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(q.x0, GY - 1, q.x1 - q.x0, 15); }
  }
  function foam(c, L, x0, x1, t) { // the curling top of each wave, behind the boats
    for (const b of L.breakers) { if (b.wait || b.x < x0 - 100 || b.x > x1 + 100) continue; const y = x => GY - swell(L, x), h = swell(L, b.x); if (h < 16) continue; const top = y(b.x), k = h / 60;
      c.lineJoin = 'round'; c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(b.x + 46, y(b.x + 46) + 2); c.quadraticCurveTo(b.x + 10, top - 12 * k, b.x - 20 * k, top - 3); c.quadraticCurveTo(b.x - 46 * k, top + 8 * k, b.x - 36 * k, top + 26 * k); c.quadraticCurveTo(b.x - 24 * k, top + 12 * k, b.x - 6, top + 13 * k); c.quadraticCurveTo(b.x + 22, top + 10, b.x + 46, y(b.x + 46) + 2); c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(b.x - 34 * k + (hash(i + Math.floor(t * 6)) - .5) * 44, top + hash(i * 3 + Math.floor(t * 6)) * 24 * k - 8, 2 + i % 3, 0, 7); c.fill(); } }
  }
  function front(c, L, x0, x1, t) { ISLES.front(c, L, x0, x1, t); for (const q of L.lamps || []) if (!q.got && q.x > x0 - 40 && q.x < x1 + 40) SCENE.skyLantern(c, q.x, q.y + Math.sin(t * 2 + q.x) * 4, 1.15, t); for (const z of L.sail) { const a = Math.max(z.x0, x0), b = Math.min(z.x1, x1); if (b <= a) continue; sheet(c, z, a, b, L, 13); c.fillStyle = DARK(L) ? 'rgba(26,74,100,.72)' : 'rgba(40,120,165,.66)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let x = a - a % 70; x < b; x += 70) { if (x < a) continue; const y = GY + 24 - swell(L, x) + Math.sin(t * 2 + x) * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 5, x + 30, y); c.stroke(); } } }
  const HULLS = ['#3f7f8f', '#b8783a', '#5a7f4a', '#8a5a9a', '#c0674a', '#4a6aa8'];
  function boat(c, S, who, id, x, y) { // drawn over the animal, so it sits inside
    if (who === S.p && who.aboard) { const k = S.t - (who.oarT ?? -9), a = k < .4 ? Math.sin(k / .4 * Math.PI) : 0; c.save(); c.translate(x - 16, y - 20); c.rotate(.35 + a * .9); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = '#e2b77a'; c.beginPath(); c.roundRect(-2, -16, 4, 44, 2); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 32, 5.500, 9, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
    if (who === S.p && who.lampT > 0) { SCENE.skyLantern(c, x, y - 62, 1.25, S.t); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 9, y - 56); c.lineTo(x - 4, y - 34); c.moveTo(x + 9, y - 56); c.lineTo(x + 4, y - 34); c.stroke(); }
    if (!inSail(S.L, x)) return; const me = who === S.p || !!(S.two && who === S.two.p), col = me ? '#d2141e' : HULLS[(id.charCodeAt(0) + id.length) % 6], Y = Math.min(y, GY) - 13; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6; c.fillStyle = col;
    c.beginPath(); c.moveTo(x - 46, Y - 9); c.quadraticCurveTo(x - 34, Y + 1, x - 20, Y + 1); c.lineTo(x + 26, Y + 1); c.quadraticCurveTo(x + 42, Y - 1, x + 54, Y - 14); c.quadraticCurveTo(x + 50, Y + 20, x + 24, Y + 23); c.lineTo(x - 22, Y + 23); c.quadraticCurveTo(x - 44, Y + 18, x - 46, Y - 9); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd24a'; c.fillRect(x - 28, Y + 6, 58, 4); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 36, Y + 8, 4.4, 0, 7); c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x + 37.4, Y + 8, 2, 0, 7); c.fill();
    if (me && who.braceT > 0) { c.strokeStyle = '#ffd24a'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, Y - 12, 44, 36, 0, Math.PI, 0); c.stroke(); }
    else { const k = Math.sin(S.t * 7 + (who.seed || 0)) * .5; c.save(); c.translate(x + 6, Y - 4); c.rotate(.5 + k); c.fillStyle = '#e2b77a'; c.lineWidth = 2; c.beginPath(); c.roundRect(-2, -14, 4, 36, 2); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 25, 6, 9, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
  }
  function obs(c, o, t) { // GAME has moved the pen to the surface
    if (o.look && ASIA_LOOKS[o.look]) { c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4; ASIA_LOOKS[o.look](c, o.x, o.w, o.h, t, o); c.restore(); return true; }
    if (!['reef', 'eddy', 'drifter'].includes(o.kind)) return false; const x = o.x, w = o.w, h = o.h; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6;
    if (o.kind === 'reef') { c.fillStyle = '#756886'; c.beginPath(); c.moveTo(x - 6, GY + 8); c.lineTo(x + 4, GY - h * .7); c.lineTo(x + w * .4, GY - h - 3); c.lineTo(x + w * .75, GY - h * .8); c.lineTo(x + w + 6, GY + 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 6 + i * (w + 12) / 4, GY + 5 + Math.sin(t * 3 + i) * 2, 6, 0, 7); c.fill(); } }
    if (o.kind === 'drifter') { const b = o.boat ? Math.sin(t * 2 + x) * 2 : 0; c.fillStyle = '#a6703e'; c.beginPath(); c.roundRect(x, GY - h + b, w, h + 2, 9); c.fill(); c.stroke(); c.fillStyle = '#c89258'; c.fillRect(x + 8, GY - h + 4 + b, w - 18, 3); c.fillStyle = '#e8c084'; c.beginPath(); c.ellipse(x + w - 5, GY - h / 2 + b, 6, h / 2, 0, 0, 7); c.fill(); c.stroke(); }
    if (o.kind === 'eddy') { c.fillStyle = '#15506e'; c.beginPath(); c.ellipse(x + w / 2, GY + 3, w / 2, 10, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#d8f2ff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + w / 2, GY + 3, w / 2 * (.8 - i * .24), 8 * (.8 - i * .24), 0, t * 5 + i, t * 5 + i + 4); c.stroke(); } }
    c.restore(); return true;
  }
  function over(c, S, L, camX, W, t) {
    const p = S.p;
    if (S.gust > 0) { const a = Math.min(1, S.gust / .4, (1.8 - S.gust) / .3); c.save(); c.globalAlpha = Math.max(0, a); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.lineWidth = 2.4; for (let i = 0; i < 8 + 9 * blow; i++) { const len = 50 + hash(i) * 90, x = camX + W - ((hash(i + 9) * W * 1.4 + t * (460 + 260 * hash(i + 4))) % (W + 150)), y = 70 + hash(i + 30) * 230; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 8, x + len, y); c.stroke(); } c.restore(); }
    for (const b of L.breakers) { if (b.wait || b.met.you <= 0 || b.x > camX + W + 260) continue; const d = b.x - p.x; if (d < 30) continue; const far = b.x > camX + W - 20, x = far ? camX + W - 24 : b.x - 6, y = GY - swell(L, b.x) - 44, big = giant(b), ready = d < 210;
      c.save(); c.lineJoin = 'round'; c.textAlign = 'center'; c.font = '700 15px Fredoka, sans-serif'; c.lineWidth = 4.5; c.strokeStyle = INK;
      if (ready) { c.fillStyle = '#ffd23a'; const s = big ? 'Hold on!' : 'Jump!'; c.strokeText(s, x, y); c.fillText(s, x, y); } else { c.translate(x, far ? GY - 90 : y); c.rotate(Math.PI / 4); c.fillStyle = big ? '#7a1fa0' : '#d2141e'; c.beginPath(); c.roundRect(-11, -11, 22, 22, 4); c.fill(); c.lineWidth = 2.4; c.stroke(); c.rotate(-Math.PI / 4); c.fillStyle = '#fff'; c.fillText(big ? '!!' : '!', 0, 5); } c.restore(); }
  }
  const OAR = { t: 2.4, x: 1.5, fx: ['#d8f2ff', '#ffffff'] }; // paddling hard is the same plain sprint for every animal; on land some of them leap instead
  return { easy, where, soon, brace, jump, paddle, hold, still, OAR, START, CELL, lay, built, inSail, zone, swell, slope, step, reset, power, speed, rival, rivalY, back, front, boat, obs, over, test, get cfg() { return cfg; }, set cfg(o) { cfg = { ...START, ...o }; }, g: () => cfg.gravity / 100, j: () => Math.sqrt(cfg.jump / 100) };
})();
// Street things for the cities, drawn with the pen on the ground (or as high as the thing is).
const ASIA_LOOKS = (() => {
  const GY = SCENE.GY, INK = SCENE.INK;
  const shape = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.stroke(); };
  const box = (c, col, x, y, w, h, r = 3) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); };
  const ball = (c, col, x, y, r, r2 = r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r2, 0, 0, 7); c.fill(); c.stroke(); };
  const wheel = (c, x, r, t) => { ball(c, '#3a3440', x, GY - r, r); c.fillStyle = '#e8e4ee'; c.beginPath(); c.arc(x, GY - r, r * .45, 0, 7); c.fill(); };
  return {
    trishaw(c, x, w, h, t) { wheel(c, x + 9, 8); wheel(c, x + w - 7, 8); c.beginPath(); c.moveTo(x + w - 7, GY - 8); c.lineTo(x + w - 13, GY - 24); c.lineTo(x + 20, GY - 10); c.stroke(); box(c, '#c8372c', x + 1, GY - 22, 23, 11, 4); c.fillStyle = '#f2b830'; c.beginPath(); c.moveTo(x - 3, GY - 32); c.quadraticCurveTo(x + 12, GY - 48, x + 27, GY - 32); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + 23, GY - 32); c.lineTo(x + 23, GY - 21); c.stroke(); box(c, '#5a3a2a', x + w - 19, GY - 28, 12, 4, 2); },
    scooter(c, x, w) { wheel(c, x + 8, 7); wheel(c, x + w - 8, 7); shape(c, '#28a08c', [[x + 5, GY - 26], [x + 11, GY - 26], [x + 15, GY - 11], [x + 24, GY - 11], [x + 27, GY - 20], [x + w - 2, GY - 20], [x + w - 3, GY - 9], [x + 9, GY - 7]]); box(c, '#ff9a3a', x + w - 17, GY - 37, 18, 16); c.beginPath(); c.moveTo(x + 8, GY - 26); c.lineTo(x + 5, GY - 32); c.lineTo(x + 12, GY - 32); c.stroke(); ball(c, '#fff2a0', x + 4, GY - 24, 3); },
    taxi(c, x, w) { shape(c, '#d8d4dc', [[x + 9, GY - 16], [x + 16, GY - 29], [x + w - 13, GY - 29], [x + w - 6, GY - 16]]); box(c, '#d8281e', x, GY - 19, w, 13, 5); c.fillStyle = '#9ad0e4'; c.fillRect(x + 17, GY - 26, 8, 7); c.fillRect(x + 28, GY - 26, 8, 7); box(c, '#ffe27a', x + w / 2 - 6, GY - 34, 12, 5, 2); wheel(c, x + 11, 6); wheel(c, x + w - 11, 6); ball(c, '#fff2a0', x + 3, GY - 14, 2.5); },
    sacks(c, x, w, h) { for (const [dx, dy] of [[0, 0], [w / 2, 0], [w / 4, h / 2]]) { box(c, dy ? '#ecd6a4' : '#d8bc84', x + dx, GY - dy - h / 2, w / 2, h / 2 + 1, 6); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + dx + 5, GY - dy - h / 4); c.lineTo(x + dx + w / 2 - 5, GY - dy - h / 4); c.stroke(); c.lineWidth = 2.4; } },
    durians(c, x, w, h) { for (const [dx, dy, r] of [[8, 8, 9], [w - 8, 8, 9], [w / 2, h - 7, 9]]) { const X = x + dx, Y = GY - dy, pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, q = i % 2 ? r - 2 : r + 2.5; pts.push([X + Math.cos(a) * q, Y + Math.sin(a) * q]); } shape(c, '#a8b83a', pts); c.fillStyle = '#d8e070'; c.beginPath(); c.arc(X - 2, Y - 3, 2.5, 0, 7); c.fill(); } },
    orchids(c, x, w, h) { shape(c, '#f0ece4', [[x, GY - 12], [x + w, GY - 12], [x + w - 5, GY], [x + 5, GY]]); for (let i = 0; i < 4; i++) { const X = x + 5 + i * (w - 10) / 3, Y = GY - h + (i % 2) * 5; c.strokeStyle = '#3a7a4a'; c.beginPath(); c.moveTo(X, GY - 12); c.lineTo(X, Y); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.6; ball(c, i % 2 ? '#ffd0f0' : '#d868c8', X, Y, 5.5, 5); c.lineWidth = 2.4; } },
    steamers(c, x, w, h, t) { const n = 3, b = h / n; for (let i = 0; i < n; i++) { box(c, i % 2 ? '#d8a860' : '#ecc88a', x + 1, GY - (i + 1) * b, w - 2, b, 3); } ball(c, '#f4dcae', x + w / 2, GY - h - 1, w / 2 - 1, 4); c.strokeStyle = 'rgba(255,255,255,.85)'; for (const d of [-7, 6]) { c.beginPath(); c.moveTo(x + w / 2 + d, GY - h - 8); c.quadraticCurveTo(x + w / 2 + d + 4 * Math.sin(t * 3 + d), GY - h - 14, x + w / 2 + d, GY - h - 20); c.stroke(); } },
    net(c, x, w, h) { const m = x + w / 2; c.beginPath(); c.moveTo(m, GY - h - 9); c.lineTo(m, GY - 420); c.stroke(); for (const [dx, dy] of [[10, 9], [w - 10, 9], [m - x, 17]]) ball(c, dy > 10 ? '#ecd6a4' : '#d8bc84', x + dx, GY - dy, 11, 8); c.lineWidth = 1.5; for (const d of [-w / 2, -w / 5, w / 5, w / 2]) { c.beginPath(); c.moveTo(m, GY - h - 9); c.quadraticCurveTo(m + d, GY - h * .7, m + d * .7, GY - 1); c.stroke(); } c.lineWidth = 2.4; ball(c, '#8a8496', m, GY - h - 9, 4); },
    drone(c, x, w, h, t) { const m = x + w / 2; box(c, '#ff9a3a', m - 13, GY - 16, 26, 16); c.beginPath(); c.moveTo(m, GY - 16); c.lineTo(m, GY); c.stroke(); box(c, '#e8ecf4', m - 11, GY - 25, 22, 9, 4); c.beginPath(); c.moveTo(x, GY - 24); c.lineTo(x + w, GY - 24); c.stroke(); const s = 9 * Math.abs(Math.cos(t * 30)) + 2; for (const X of [x, x + w]) { c.fillStyle = 'rgba(120,200,230,.8)'; c.beginPath(); c.ellipse(X, GY - 28, s, 2.5, 0, 0, 7); c.fill(); c.stroke(); } c.fillStyle = Math.sin(t * 6) > 0 ? '#ff4a4a' : '#5af07a'; c.beginPath(); c.arc(m, GY - 20, 2.5, 0, 7); c.fill(); }
  };
})();
Object.assign(ASIA_LOOKS, ISLES.LOOKS);
