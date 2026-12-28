// The rules of Nian's towers, with no drawing. The words, pictures and screen are in js/niantowers.js. Robots: tests/niantowers-robots.js.
// Distances are in field units: x runs right, y runs DOWN, the ground is y = 0. planck.js (Box2D) does the falling and knocking. It is a big file,
// so js/niantowers.js only fetches it when somebody opens the game. Nothing here needs it until start().
const NIANTOWERS = (() => {
  let PL = null; const M = 30, W = 720, G = 600, DT = 1 / 60, V = 700, SLING = { x: 96, y: -66 };
  // hp 0 means it never breaks. Stone also keeps the noise out.
  const MATS = { bamboo: { d: .45, hp: 1, fr: .6 }, wood: { d: 1, hp: 2.3, fr: .7 }, stone: { d: 2.3, hp: 0, fr: .8 }, box: { d: .8, hp: .5, fr: .7 }, rock: { d: 0, hp: 0, fr: .9 } };
  const NIANS = { cub: { size: .37, w: 42, h: 40, scares: 1 }, stubborn: { size: .46, w: 52, h: 50, scares: 2 }, great: { size: .8, w: 88, h: 88, scares: 4 } };
  // r size, R how far the bang pushes, S how far it scares, P how hard it pushes, v how fast it leaves the slingshot
  const KINDS = {
    monkey: { r: 8, R: 98, S: 64, P: 1, v: 1, d: 1 }, rooster: { r: 8, R: 70, S: 52, P: .75, v: 1, d: 1 }, horse: { r: 8, R: 100, S: 66, P: 1.35, v: 1, d: 1 },
    rabbit: { r: 9, R: 88, S: 62, P: .95, v: 1, d: 1 }, ox: { r: 15, R: 126, S: 84, P: 1.7, v: .92, d: 3.4 }
  };
  // Pieces are [material, middle x, bottom, width, height]. Nians are [kind, x, bottom]. par = firecrackers for three stars.
  const legs = (m, x, y, w, h, t = 12) => [[m, x - w / 2 + t / 2, y, t, h], [m, x + w / 2 - t / 2, y, t, h]], top = (m, x, y, w, t = 12) => [m, x, y, w, t];
  const table = (m, x, y, w, h, t = 12, over = 12) => [...legs(m, x, y, w, h, t), top(m, x, y + h, w + over, t)];
  const LEVELS = [
    { place: 'terraces', par: 1, bag: { monkey: 3 }, blocks: [...table('bamboo', 470, 0, 74, 62), ...table('bamboo', 470, 74, 58, 44)], nians: [['cub', 470, 130]] },
    { place: 'bamboo', par: 2, bag: { monkey: 4 }, blocks: [['stone', 400, 0, 24, 96], ['stone', 484, 0, 24, 96], ...table('bamboo', 610, 0, 80, 100), ...table('bamboo', 610, 112, 64, 50)], nians: [['cub', 442, 0], ['cub', 610, 174]] },
    { place: 'river', par: 2, bag: { rooster: 3, monkey: 1 }, blocks: [...table('bamboo', 360, 0, 60, 50), ...table('bamboo', 475, 0, 60, 90), ...table('bamboo', 600, 0, 60, 130)], nians: [['cub', 360, 62], ['cub', 475, 102], ['cub', 600, 142]] },
    { place: 'peaks', par: 2, bag: { monkey: 4 }, blocks: [...legs('stone', 400, 0, 92, 60, 16), ['box', 400, 0, 34, 34], top('stone', 400, 60, 116, 14), ...table('wood', 400, 74, 70, 46), ...legs('stone', 590, 0, 100, 60, 16), ['box', 566, 0, 34, 34], top('stone', 590, 60, 124, 14), ['box', 620, 74, 34, 34], ...legs('wood', 572, 74, 56, 44), top('wood', 572, 118, 74)], nians: [['cub', 400, 132], ['cub', 572, 74], ['cub', 572, 130]] },
    { place: 'wall', par: 2, bag: { horse: 3, monkey: 1 }, blocks: [['rock', 400, 0, 120, 64], ['rock', 446, 64, 28, 56], ['rock', 404, 120, 112, 20], ['wood', 420, 140, 50, 16], ['rock', 610, 0, 130, 100], ...legs('wood', 610, 100, 88, 58), top('stone', 610, 158, 116, 16), ['stone', 610, 174, 40, 26]], nians: [['cub', 400, 64], ['cub', 610, 100]] },
    { place: 'river', par: 2, bag: { rabbit: 3, monkey: 1 }, blocks: [['rock', 380, 0, 36, 80], ...table('wood', 610, 0, 90, 60), ['wood', 575, 72, 12, 70], ['wood', 645, 72, 12, 70], top('wood', 610, 142, 100, 14)], nians: [['cub', 452, 0], ['cub', 610, 72]] },
    { place: 'peaks', par: 2, bag: { ox: 4, monkey: 2 }, blocks: [...table('wood', 400, 0, 90, 70, 14), ...table('wood', 400, 84, 80, 60, 14), ...table('wood', 580, 0, 100, 70, 16), ['stone', 545, 86, 16, 60], ['stone', 615, 86, 16, 60], top('wood', 580, 146, 110, 14)], nians: [['stubborn', 400, 158], ['stubborn', 580, 86], ['cub', 400, 0]] },
    { place: 'palace', par: 4, bag: { monkey: 1, rooster: 1, horse: 1, rabbit: 1, ox: 2 }, blocks: [...table('wood', 350, 0, 64, 90, 14), ['rock', 550, 0, 220, 40], ...legs('stone', 550, 40, 190, 70, 18), ['wood', 550, 40, 18, 70], ['box', 500, 40, 32, 32], top('stone', 500, 110, 106, 14), top('stone', 606, 110, 104, 14), ...legs('wood', 550, 124, 150, 104, 14), top('wood', 550, 228, 180, 14), ['wood', 480, 242, 14, 34], ['wood', 620, 242, 14, 34]], nians: [['great', 550, 124], ['cub', 350, 104], ['cub', 602, 40], ['cub', 550, 242]] }
  ];
  let S = null, on = () => {};
  const say = (q, d) => { if (S && !S.quiet) on(q, d); };

  function start(n, mode, more = 0) {
    PL = PL || (typeof planck !== 'undefined' ? planck : require('./lib/planck-1.5.1.min.js')); const L = LEVELS[n], w = new PL.World({ gravity: { x: 0, y: G / M }, allowSleep: true }); S = { n, L, mode, world: w, blocks: [], nians: [], shots: [], bag: { ...L.bag }, used: 0, t: 0, state: 'aim', wait: 0, quiet: true, trail: [], last: [], bangs: [] };
    S.bag[Object.keys(L.bag)[0]] += (mode === 'help' ? 1 : 0) + more; S.kind = Object.keys(S.bag)[0];
    const me = S, g = w.createBody({ position: { x: 0, y: 1 } }); g.createFixture({ shape: new PL.Box(60, 1), friction: .85 }); g.setUserData({ mat: 'ground' });
    for (const [mat, x, y, W, H] of L.blocks) {
      const m = MATS[mat], b = w.createBody({ type: mat === 'rock' ? 'static' : 'dynamic', position: { x: x / M, y: -(y + H / 2) / M }, angularDamping: .3 }); b.createFixture({ shape: new PL.Box(W / 2 / M, H / 2 / M), density: m.d, friction: m.fr, restitution: .05 });
      const o = { mat, w: W, h: H, hp: m.hp, of: m.hp, b, id: S.blocks.length }; b.setUserData(o); S.blocks.push(o);
    }
    for (const [kind, x, y] of L.nians) {
      const N = NIANS[kind], b = w.createBody({ type: 'dynamic', position: { x: x / M, y: -(y + N.h / 2) / M }, angularDamping: 2.5 }), hx = N.w / 2 / M, hy = N.h / 2 / M, c = hx * .4;
      b.createFixture({ shape: new PL.Polygon([{ x: -hx, y: hy }, { x: -hx, y: -hy + c }, { x: -hx + c, y: -hy }, { x: hx - c, y: -hy }, { x: hx, y: -hy + c }, { x: hx, y: hy }]), density: .5, friction: .9, restitution: .05 }); const o = { nian: 1, kind, left: N.scares, cool: 0, b, id: S.nians.length }; b.setUserData(o); S.nians.push(o);
    }
    w.on('begin-contact', c => { for (const [a, o] of [[c.getFixtureA(), c.getFixtureB()], [c.getFixtureB(), c.getFixtureA()]]) { const s = a.getBody().getUserData(), q = o.getBody().getUserData(); if (s && s.shot && !(q && q.shot) && !s.hit) s.hit = me.t || 1e-6; } });
    w.on('post-solve', (c, imp) => { if (me.quiet) return; const p = Math.max(...imp.normalImpulses); if (p < .5) return; for (const f of [c.getFixtureA(), c.getFixtureB()]) { const b = f.getBody(), o = b.getUserData(), m = b.getMass(); if (!m || !o) continue; const dv = p / m; if (o.nian) { if (dv > 5.6) o.bump = 1; } else if (o.mat && o.hp > 0 && dv > 9) o.hurt = Math.max(o.hurt || 0, (dv - 9) / 7); } });
    for (let i = 0; i < 90; i++) w.step(DT, 8, 4); S.quiet = false; return S; // let the towers settle before anybody is looking
  }
  const pos = b => { const p = b.getPosition(); return { x: p.x * M, y: p.y * M }; }, count = () => Object.values(S.bag).reduce((a, b) => a + b, 0), left = () => S.nians.filter(n => n.left > 0).length;
  const clampA = a => Math.max(-.25, Math.min(1.45, a));
  function shot(kind, x, y, vx, vy, extra) { const K = KINDS[kind], b = S.world.createBody({ type: 'dynamic', bullet: true, position: { x: x / M, y: y / M }, linearVelocity: { x: vx / M, y: vy / M }, angularVelocity: kind === 'ox' ? 4 : 0 }); b.createFixture({ shape: new PL.Circle(K.r / M), density: K.d, friction: .6, restitution: kind === 'ox' ? .15 : .3, filterGroupIndex: -1 }); const s = { shot: 1, kind, b, t: 0, acted: false, hit: 0, ...extra }; b.setUserData(s); S.shots.push(s); return s; }
  function speed(kind, a, p) { const v = V * KINDS[kind].v * Math.max(.2, Math.min(1, p)); a = clampA(a); return [Math.cos(a) * v, -Math.sin(a) * v]; }
  function fire(a, p) { if (S.state !== 'aim' || !S.bag[S.kind]) return false; const [vx, vy] = speed(S.kind, a, p); S.last = S.trail; S.trail = []; const s = shot(S.kind, SLING.x, SLING.y, vx, vy); S.bag[S.kind]--; S.used++; S.state = 'fly'; say('fire', s); return true; }
  // Where the shot would go with nothing in the way: one point for every `gap` steps
  function path(kind, a, p, n, gap = 4) { let [vx, vy] = speed(kind, a, p), x = SLING.x, y = SLING.y; const o = []; for (let i = 1; i <= n * gap; i++) { vy += G * DT; x += vx * DT; y += vy * DT; if (y > 0) break; if (i % gap === 0) o.push([x, y]); } return o; }
  const ready = () => S.state === 'fly' && S.shots.find(s => !s.acted && !s.dead && !(s.kind === 'rabbit' && s.hops)); // the shot that the yellow button would work on
  function act() {
    const s = ready(); if (!s) return false; s.acted = true; const p = pos(s.b), v = s.b.getLinearVelocity(), vx = v.x * M, vy = v.y * M; say('act', { s, ...p });
    if (s.kind === 'monkey' || s.kind === 'ox') { bang(s, p); s.dead = true; }
    else if (s.kind === 'rooster') { s.dead = true; const q = Math.hypot(vx, vy), a = Math.atan2(vy, vx); for (const d of [-.3, 0, .3]) shot('rooster', p.x, p.y, Math.cos(a + d) * q, Math.sin(a + d) * q, { acted: true, small: 1 }); }
    else if (s.kind === 'horse') { const a = Math.max(-.9, Math.min(1.2, Math.atan2(vy, vx))); s.zoom = 1; s.b.setGravityScale(0); s.b.setLinearVelocity({ x: Math.cos(a) * 900 / M, y: Math.sin(a) * 900 / M }); }
    else if (s.kind === 'rabbit') hop(s, p);
    return true;
  }
  function hop(s, p) { s.hops = 1; s.acted = true; s.hit = 0; s.since = 0; bang(s, p, s); s.b.setLinearVelocity({ x: 130 / M, y: -400 / M }); say('hop', p); }
  function scare(n, how) {
    if (n.left <= 0 || n.cool > 0) return; n.left--; n.cool = .7; const p = pos(n.b); if (n.left > 0) return say('scare', { n, ...p, how });
    n.away = { x: p.x, y: p.y + NIANS[n.kind].h / 2, vy: -260, t: 0 }; S.world.destroyBody(n.b); n.b = null; say('away', { n, ...p, how });
  }
  // The bang: scares every Nian that can hear it, pushes everything close, breaks the weak pieces and sets off boxes of fireworks
  function bang(s, p, not) {
    const K = s.box ? { R: 132, S: 96, P: 1.6 } : KINDS[s.kind]; say('bang', { ...p, R: K.R, kind: s.kind, box: s.box });
    for (const n of S.nians) if (n.b) { const q = pos(n.b), d = Math.hypot(q.x - p.x, q.y - p.y) - NIANS[n.kind].w / 2; if (d < K.S) { if (d > 6 && muffled(p, q)) say('muffled', { n, ...q }); else scare(n, 'bang'); } }
    for (const b of [...S.blocks.map(o => [o, o.b, Math.sqrt(o.w * o.h)]), ...S.nians.filter(n => n.b).map(n => [n, n.b, NIANS[n.kind].w * .6])]) {
      const [o, B, size] = b; if (!B || o.mat === 'rock') continue; const loc = B.getLocalPoint({ x: p.x / M, y: p.y / M }), hx = (o.w || size) / 2 / M, hy = (o.h || size) / 2 / M, near = B.getWorldPoint({ x: Math.max(-hx, Math.min(hx, loc.x)), y: Math.max(-hy, Math.min(hy, loc.y)) }), c = B.getPosition(), d = Math.hypot(near.x * M - p.x, near.y * M - p.y); if (d >= K.R) continue;
      const f = (1 - d / K.R) * K.P, dx = c.x - p.x / M, dy = c.y - p.y / M - .25, l = Math.hypot(dx, dy) || 1, I = 11 * f * size / M; B.setAwake(true); B.applyLinearImpulse({ x: dx / l * I, y: dy / l * I }, { x: (near.x + c.x * 2) / 3, y: (near.y + c.y * 2) / 3 }, true); if (o.hp > 0) o.hurt = Math.max(o.hurt || 0, f * 1.9);
    }
  }
  // Would pressing the button now be a good idea? Used to pause the game the first time, when a press is sure to show what it does.
  function handy(s) {
    const p = pos(s.b), v = s.b.getLinearVelocity(), a = Math.max(-.9, Math.min(1.2, Math.atan2(v.y, v.x)));
    return S.nians.some(n => { if (!n.b) return false; const q = pos(n.b), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) - NIANS[n.kind].w / 2; if (s.kind === 'monkey' || s.kind === 'ox') return d < KINDS[s.kind].S - 6 && !muffled(p, q); if (s.kind === 'horse') return dx > 40 && dx < 330 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 16 && !muffled(p, q); if (s.kind === 'rabbit') return dx > 90 && dx < 175 && Math.abs(dy) < 120; return dx > 0 && dx < 190; });
  }
  function muffled(p, q) { let stone = false; S.world.rayCast({ x: p.x / M, y: p.y / M }, { x: q.x / M, y: q.y / M }, f => { const o = f.getBody().getUserData(); if (o && (o.mat === 'stone' || o.mat === 'rock')) { stone = true; return 0; } return -1; }); return stone; }

  function step() {
    if (!S) return; S.t += DT; S.world.step(DT, 8, 4);
    for (const s of S.shots) {
      if (s.dead) continue; s.t += DT; s.since = (s.since || 0) + DT; const p = pos(s.b); if (!s.small && Math.round(s.t / DT) % 4 === 0 && S.trail.length < 70) S.trail.push([p.x, p.y]);
      if (s.hit) { if (s.kind === 'ox') { if (S.t - s.hit > 2.2) { bang(s, p); s.dead = true; } } else if (s.kind === 'rabbit' && !s.hops) hop(s, p); else if (s.kind !== 'rabbit' || s.since > .12) { bang(s, p); s.dead = true; } else s.hit = 0; }
      if (!s.dead && (p.x > W + 260 || p.x < -260 || p.y < -1500 || s.t > 9)) { s.dead = true; say('miss', p); }
    }
    for (const s of S.shots) if (s.dead && s.b) { S.world.destroyBody(s.b); s.b = null; } S.shots = S.shots.filter(s => !s.dead);
    for (const n of S.nians) { n.cool = Math.max(0, n.cool - DT); if (n.b) { if (n.bump) scare(n, 'bump'); else if (Math.abs(pos(n.b).x - W / 2) > W / 2 - 14) { n.left = 1; n.cool = 0; scare(n, 'bump'); } } n.bump = 0; if (n.away) { const a = n.away; a.t += DT; a.vy += G * DT * 1.4; a.y = Math.min(0, a.y + a.vy * DT); if (a.y === 0) a.vy = a.x > W + 60 ? 0 : 0; a.x += (a.t < .25 ? 60 : 300) * DT; } }
    for (let i = 0; i < S.blocks.length; i++) { const o = S.blocks[i]; if (o.fuse) { o.fuse -= DT; if (o.fuse <= 0) { const p = pos(o.b); S.world.destroyBody(o.b); o.b = null; bang({ box: 1 }, p); } } else if (o.hurt) { o.hp -= o.hurt; o.hurt = 0; if (o.hp <= 0) { if (o.mat === 'box') { o.fuse = .16; continue; } const p = pos(o.b); say('break', { o, ...p, a: o.b.getAngle() }); S.world.destroyBody(o.b); o.b = null; } } }
    S.blocks = S.blocks.filter(o => o.b);
    if (S.state === 'won' || S.state === 'lost') return;
    if (!left()) { S.state = 'won'; return say('won'); }
    if (S.state === 'fly' && !S.shots.length) { S.state = 'rest'; S.wait = 0; }
    if (S.state === 'rest') { S.wait += DT; if (count()) { if (S.wait > .8) { if (!S.bag[S.kind]) S.kind = Object.keys(S.bag).find(k => S.bag[k]); S.state = 'aim'; say('aim'); } } else if (S.wait > 1 && (still() || S.wait > 6)) { S.state = 'lost'; say('lost'); } }
  }
  const still = () => !S.blocks.some(o => o.fuse) && [...S.blocks, ...S.nians].every(o => !o.b || !o.b.isAwake() || o.b.getLinearVelocity().length() < .15);
  const stars = () => S.used <= S.L.par ? 3 : S.used === S.L.par + 1 ? 2 : 1;
  return { W, M, DT, SLING, MATS, NIANS, KINDS, LEVELS, start, step, fire, act, ready, handy, path, pos, count, left, stars, clampA, still, on: f => on = f, pick: k => { if (S.state === 'aim' && S.bag[k]) { S.kind = k; return true; } return false; } };
})();
if (typeof module !== 'undefined') module.exports = NIANTOWERS;
