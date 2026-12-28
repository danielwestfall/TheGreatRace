// Robots play The long run (js/runcourse.js): node tests/run-robots.js [runs] [place 0-17] [kinds] [rabbit|goat|monkey|rooster|dog|pig|rat|ox|tiger|dragon|snake|horse]. perfect = plans ahead, good = small slips, kid = big slips, masher = presses all the time.
const SIM = require('../js/runcourse.js'), N = +process.argv[2] || 20, from = +process.argv[3] || 0, WHO = process.argv[5] || 'rabbit', AGAIN = { goat: h => [h], rooster: h => h < .3 ? [.34] : [.34, .66, .98], dog: h => [h], pig: h => [h], ox: h => [h], tiger: h => [h], snake: h => [h], horse: h => [h < .3 ? .48 : .6] }[WHO], // when to press again in the air, for each length of press
  H = WHO === 'dragon' ? [0, .5, 1] : [0, .2, .4], // the lengths of press to try
  grip = S => { if (WHO === 'tiger' && !S.on && !S.aim && S.skip && S.vy < 0 && S.vy > -30 && S.things.some(o => o.k === 'rock' && o.x > S.x && o.x < S.x + SIM.speed(S.n))) SIM.press(S); if (S.cling && S.clung > .15) SIM.press(S); }, DT = 1 / 120;
const SHORT = 420; let laid = [];
for (const k in SIM.P) { const f = SIM.P[k]; SIM.P[k] = (S, a, b) => { laid.push([S.gx, k]); return f(S, a, b); }; }
const here = x => { let r = ''; for (const [a, k] of laid) if (a <= x) r = k; return r; };
const near = S => ({ ...S, segs: S.segs.filter(s => s.x + s.w > S.x - 60 && s.x < S.x + 1500).map(s => ({ ...s })), things: S.things.filter(o => o.k !== 'coin' && o.k !== 'lesson' && o.x + o.w > S.x - 80 && o.x < S.x + 1500).map(o => ({ ...o })), marks: S.marks, dragons: 0, gx: 1e12 });
function go(S, h, until) { // hold for h seconds, then see where we come down
  if (h !== null) { SIM.press(S); } let t = 0; const lim = 7;
  do { const w = SIM.windAt(S); if (h !== null && !AGAIN && t >= h && !w) SIM.release(S); if (AGAIN && h && !w) for (const q of AGAIN(h)) if (t >= q && t < q + DT) SIM.press(S); grip(S); if (w) S.held = S.y < 95 + (S.vy < 0 ? 25 : 0); SIM.step(S, DT); t += DT; } while (!S.dead && t < lim && (h === null ? t < until : (!S.on || t < .05))); S.held = false; return S;
}
function plan(S, goal, depth = 0, seen = new Set()) { // is there a way to reach goal alive? gives the first move
  if (S.dead) return null; if (S.x >= goal) return []; const key = Math.round(S.x / 8) + ':' + Math.round(S.y); if (seen.has(key) || depth > 60) return null; seen.add(key);
  if (!S.on) { const T = near(S); while (!T.on && !T.dead) { const w = SIM.windAt(T); if (w) T.held = T.y < 95; SIM.step(T, DT); } return plan(T, goal, depth + 1, seen) && [['w', .02]]; }
  for (const m of [['w', .06], ...H.map(h => ['j', h])]) { const r = plan(go(near(S), m[0] === 'w' ? null : m[1], m[1]), goal, depth + 1, seen); if (r) return [m]; } return null;
}
// People aim for the middle of the time that works, not the last moment: how wide is that time, for each length of press?
const WIDTH = {}, LOST = {};
function aim(S) {
  const goal = S.x + SHORT * 2.2, T = near(S); let best = null; const ok = Object.fromEntries(H.map(h => [h, []])); let t = 0;
  for (; t < .95 && T.on && !T.dead; t += .04) { for (const h of H) ok[h].push(!!plan(go(near(T), h), T.x + SHORT * 1.9)); go(T, null, .04); }
  if (T.on && !T.dead && plan(near(T), goal + 200)) return null; // nothing to do yet
  for (const h of H) { let i = 0; while (i < ok[h].length) { if (!ok[h][i]) { i++; continue; } let j = i; while (j < ok[h].length && ok[h][j]) j++; const w = (j - i) * .04 + (h === 0 ? .09 : 0); if (!best || w > best.w) best = { w, t: i ? (i + j - 1) / 2 * .04 : Math.min(.12, (j - 1) / 2 * .04), h }; i = j; } }
  return best;
}
function run(kind, seed) {
  laid = []; const S = SIM.start(seed, from, WHO), slip = { perfect: 0, good: .035, kid: .08 }[kind], G = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * slip; S.dragons = kind === 'perfect' ? 0 : 1; let saves = 0, i = 0, wait = -1, off = -1, tight = 9, at = '', more = [];
  SIM.on(k => { if (k === 'dragon') { saves++; const p = here(S.x); LOST[p] = (LOST[p] || 0) + 1; wait = off = -1; S.held = false; } }); const end = S.x + SIM.speed(from) * 26 * (kind === 'perfect' ? 12 : 24);
  while (!S.dead && S.x < end) {
    if (kind === 'masher') { if (i % 40 === 0) SIM.press(S); if (i % 40 === 12) SIM.release(S); SIM.step(S, DT); i++; continue; }
    if (SIM.windAt(S) && !S.on) { off = -1; if (i++ % Math.max(1, Math.round(slip * 220)) === 0) S.held = S.y < 95 + (S.vy < 0 ? 25 : 0) + G() * 300; SIM.step(S, DT); if (!SIM.windAt(S)) S.held = false; continue; }
    if (S.on && wait < 0 && off < 0 && !S.carry && i++ % 6 === 0) { const b = SIM.hush(() => aim(S)); if (b) { const p = here(S.x + b.t * SIM.speed(S.n)); (WIDTH[p] = WIDTH[p] || []).push(b.w); if (b.w < tight) { tight = b.w; at = p + ' in ' + SIM.PLACES[S.n % 6]; } wait = Math.max(0, b.t + G()); off = Math.max(.03, (AGAIN && b.h ? AGAIN(b.h)[0] : b.h) + G()); more = AGAIN && b.h ? AGAIN(b.h) : []; } }
    if (wait >= 0) { wait -= DT; if (wait < 0) SIM.press(S); } else if (off >= 0) { off -= DT; if (off < 0) { if (more.length && !S.on) { SIM.press(S); const q = more.shift(); off = more.length ? Math.max(.03, more[0] - q + G()) : -1; } else SIM.release(S); } }
    grip(S); SIM.step(S, DT); if (S.on && off < 0) S.held = false;
  }
  return { m: SIM.metres(S), dead: S.dead, what: S.what, n: S.n, saves, tight, at };
}
for (const k of (process.argv[4] || 'perfect,good,kid,masher').split(',')) { const t = Date.now(), R = []; for (let i = 0; i < N; i++) R.push(run(k, 100 + i * 77)); R.sort((a, b) => a.m - b.m); const why = {}; for (const r of R) { const w = (r.dead || 'still going') + ' ' + (r.what || '') + ' in ' + SIM.PLACES[r.n % 6]; why[w] = (why[w] || 0) + 1; } console.log(k, 'metres low/mid/high', R[0].m, R[N >> 1].m, R[N - 1].m, '| saves', (R.reduce((a, r) => a + r.saves, 0) / N).toFixed(1), '|', JSON.stringify(why), Date.now() - t + 'ms'); if (k === 'perfect') { for (const p in WIDTH) { const w = WIDTH[p].sort((a, b) => a - b); console.log('  ' + p.padEnd(9), 'room to press: least', w[0].toFixed(2), 'one in ten', w[Math.floor(w.length / 10)].toFixed(2), 'middle', w[w.length >> 1].toFixed(2), 'n', w.length, 'under .1:', w.filter(q => q < .1).length, 'lost', LOST[p] || 0); } R.sort((a, b) => a.tight - b.tight); console.log('  tightest press, seconds of room:', R.slice(0, 4).map(r => r.tight.toFixed(2) + ' ' + r.at).join(', ')); } }
