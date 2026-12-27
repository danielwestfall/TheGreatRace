// Robots play the rules of Lantern sky without the screen: node tests/lanternsky-robots.js [runs] [place 0-5 or all] [perfect,good,fair,kid,still]. perfect looks ahead, kid is slow and misses, still never steers.
const SIM = require('../js/lanternsky-sim.js'), [runs = 20, from = '0', who = 'perfect,good,kid,still'] = process.argv.slice(2);
if (process.env.T) Object.assign(SIM.T, JSON.parse(process.env.T)); // try other numbers without changing the game
const near = S => { let b = null; for (const o of S.things) if ((o.k === 'spark' || o.k === 'friend') && !o.gone && o.y > S.y + 25 && o.y < S.y + 330 && (!b || o.y < b.y)) b = o; return b; };
function look(S, span, step) { // try some ways to steer and keep the best
  let best = -1e9, w = S.x; const sp = near(S);
  for (const x of [...new Set([S.x, 40, 95, 150, 210, 270, 325, 380, sp ? sp.x : S.x])]) { const G = SIM.copy(S); G.things = G.things.filter(o => o.y < G.y + 420); G.want = x; G.key = 0; const f0 = G.friends.length; for (let t = 0; t < span; t += step) SIM.step(G, step, true); const v = G.flame + (G.friends.length - f0) * 40 + (sp ? -Math.abs(G.x - sp.x) * .02 : 0) - Math.abs(x - S.x) * .003; if (v > best) { best = v; w = x; } } return w; }
const BOT = { perfect: { every: .12, late: 0, off: 0, miss: 0, see: 2 }, good: { every: .3, late: .22, off: 22, miss: .1, see: 1.7 }, fair: { every: .4, late: .32, off: 35, miss: .2, see: 1.4 }, kid: { every: .55, late: .45, off: 55, miss: .35, see: 1.1 } };
function play(kind, seed, n) {
  const S = SIM.start(seed, n), B = BOT[kind]; let next = 0, q = [], r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
  while (!S.dead && S.t < 420) { if (B && S.t >= next) { next = S.t + B.every; const x = SIM.hush(() => rand() < B.miss ? 40 + rand() * 340 : look(S, B.see, 1 / 15)); q.push([S.t + B.late, x + (rand() - .5) * 2 * B.off]); } while (q.length && q[0][0] <= S.t) S.want = q.shift()[1]; SIM.step(S, 1 / 60); }
  return S;
}
for (const n of from === 'all' ? [0, 1, 2, 3, 4, 5] : [+from]) for (const k of who.split(',')) {
  const R = Array.from({ length: +runs }, (_, i) => play(k, 100 + i * 77, n)), m = R.map(S => SIM.metres(S) - n * 100).sort((a, b) => a - b), lost = {}; R.forEach(S => { for (const c in S.lost) lost[c] = (lost[c] || 0) + S.lost[c] / S.t * 60 / R.length; });
  console.log('from', n, k.padEnd(8), 'climbed low/mid/high', m[0], m[m.length >> 1], m[m.length - 1], '| reached the gate', R.filter(S => S.gate).length + '/' + R.length, '| minutes', (R.reduce((a, S) => a + S.t, 0) / R.length / 60).toFixed(1), '| friends', (R.reduce((a, S) => a + S.met.length, 0) / R.length).toFixed(1), '| flame lost a minute', Object.entries(lost).map(([c, v]) => c + ' ' + v.toFixed(0)).join(', '));
}
