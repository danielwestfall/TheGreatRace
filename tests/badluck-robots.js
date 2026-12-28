// Robots play whole runs of “Bad luck, be gone!”: kid = slow and clumsy, good = quick, wild = random, still = does nothing.
//   node tests/badluck-robots.js [runs] [easy,normal,hard] [tiger,goat]
const BADLUCK = require('../js/badluck-sim.js'), N = +process.argv[2] || 60;
function play(animal, mode, kind, seed) {
  const S = BADLUCK.start(animal, mode, seed); let r = seed * 7 + 1; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; let inp = { x: 0, y: 0 }, think = 0, press = -1, real = 0;
  while (S.state !== 'won' && S.state !== 'lost' && S.t < 900) {
    if (S.state === 'intro') { BADLUCK.begin(); continue; } if (S.state === 'choose') { BADLUCK.choose(R() * S.choice.list.length | 0); continue; }
    const p = S.p; if ((think -= 1 / 30) <= 0) {
      const K = { kid: [.38, .5, 70], good: [.15, .12, 105] }[kind]; think = K ? K[0] * (.6 + R() * .8) : .5;
      if (kind === 'still') inp = { x: 0, y: 0 }; else if (kind === 'wild') { const a = R() * 6.28; inp = { x: Math.cos(a), y: Math.sin(a) }; if (R() < .3) press = 0; } else {
        let x = 0, y = 0; const see = K[2]; for (const e of S.foes) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, s = see + e.r; if (d < s && !(e.daze > 0) && !(e.sleep > 0)) { const w = (s - d) / s * 3; x += dx / d * w; y += dy / d * w; } }
        const reds = S.coins.filter(c => c.red), pool = reds.length ? reds : S.coins; let c = null, bd = 1e9; for (const q of pool) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; c = q; } }
        if (c) { x += (c.x - p.x) / (bd || 1) * .9; y += (c.y - p.y) / (bd || 1) * .9; } else { const t = S.boss && S.boss.daze > 0 ? S.boss : BADLUCK.near(p.x, p.y, 900); if (t) { const d = Math.hypot(t.x - p.x, t.y - p.y), want = animal === 'tiger' || animal === 'goat' ? 75 : animal === 'pig' ? 60 : animal === 'dog' ? 95 : 130; const s = d > want ? .7 : -.4; x += (t.x - p.x) / d * s; y += (t.y - p.y) / d * s; } }
        if (animal === 'ox') { const e = BADLUCK.near(p.x, p.y, 150); if (e && !(e.kind === 'sui' && e.daze <= 0)) { const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; x = (e.x - p.x) / d; y = (e.y - p.y) / d; } } // horns first
        x += (R() - .5) * 2 * K[1]; y += (R() - .5) * 2 * K[1]; const m = 130; if (p.x < m) x += .8; if (p.x > BADLUCK.W - m) x -= .8; if (p.y < m) y += .8; if (p.y > BADLUCK.H - m) y -= .8;
        const l = Math.hypot(x, y); inp = l > .1 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
        if (press < 0 && p.rest <= 0 && S.foes.filter(e => Math.hypot(e.x - p.x, e.y - p.y) < 150).length >= (S.boss ? 1 : 3)) press = kind === 'kid' ? .3 + R() * 1.2 : .1;
      }
    }
    if (press >= 0 && (press -= 1 / 30) < 0) BADLUCK.special(); BADLUCK.step(1 / 30, inp);
    if (!isFinite(p.x) || !isFinite(S.hearts)) throw Error('NaN ' + animal + seed);
  }
  return S;
}
for (const mode of (process.argv[3] || 'easy,normal,hard').split(',')) for (const kind of ['kid', 'good', 'wild', 'still']) { let line = mode.padEnd(7) + kind.padEnd(6); for (const a of (process.argv[4] || 'tiger,rabbit,rooster,goat,monkey,dog,pig,rat,ox,dragon,snake,horse').split(',')) { const out = Array.from({ length: N }, (_, i) => play(a, mode, kind, i + 1)), w = out.filter(s => s.state === 'won'), av = f => (out.reduce((q, s) => q + f(s), 0) / N); line += '| ' + a.padEnd(8) + String(Math.round(w.length / N * 100)).padStart(3) + '% won, night ' + (av(s => s.night) + 1).toFixed(1) + ', ' + (w.length ? Math.round(w.reduce((q, s) => q + s.t, 0) / w.length) : 0) + 's, packs ' + av(s => s.opened).toFixed(1) + ', boss ' + (w.length ? Math.round(w.reduce((q, s) => q + s.nt, 0) / w.length) : 0) + 's '; } console.log(line); }
