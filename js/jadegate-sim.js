// The Jade Emperor's gate, the rules (js/jadegate.js draws it): who is in the queue, what they say, and whether an order fits. Pure logic, no page, so tests/jadegate-robots.js can play it.
const JADEGATE = (() => {
  const ALL = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
  const TRIOS = [['rat', 'dragon', 'monkey'], ['ox', 'snake', 'rooster'], ['tiger', 'horse', 'dog'], ['rabbit', 'goat', 'pig']], trio = k => TRIOS.findIndex(q => q.includes(k));
  // Crossings that sound alike, so a pretender never tells a story that could be right.
  const ALIKE = [['goat', 'monkey', 'rooster'], ['snake', 'horse'], ['rat', 'ox'], ['rabbit', 'dragon']];
  // n: how many are let in. fib: how many tell a fib. inc: how many incense sticks. twin: a pretender. at: most "I came second" clues allowed.
  const LEVELS = [
    { n: 3 },
    { n: 5, at: 0 },
    { n: 4, fib: 1, at: 2 },
    { n: 5, fib: 1, inc: 3, at: 2 },
    { n: 4, twin: 1, inc: 2, at: 1 },
    { n: 6, fib: 2, at: 2 },
    { acts: 3 },
    { surprise: 1 }];
  const FIRST = { who: ['tiger', 'rat', 'ox'], ans: ['rat', 'ox', 'tiger'], clues: [{ by: 'tiger', t: 'at', a: 'tiger', n: 2 }, { by: 'rat', t: 'at', a: 'rat', n: 0 }, { by: 'ox', t: 'next', a: 'ox', b: 'rat' }] };
  // The Great Race itself, four at a time. The order is the one in the story.
  const ACTS = [
    { who: ['tiger', 'ox', 'rabbit', 'rat'], ans: ['rat', 'ox', 'tiger', 'rabbit'], fibs: ['tiger'], inc: ['rat', 'tiger'], clues: [{ by: 'tiger', t: 'at', a: 'tiger', n: 0 }, { by: 'ox', t: 'next', a: 'ox', b: 'rat' }, { by: 'rabbit', t: 'next', a: 'rabbit', b: 'tiger' }, { by: 'rat', t: 'at', a: 'rat', n: 0 }] },
    { who: ['goat', 'horse', 'dragon', 'snake'], ans: ['dragon', 'snake', 'horse', 'goat'], fibs: ['horse'], inc: ['snake', 'horse'], clues: [{ by: 'goat', t: 'at', a: 'goat', n: 3 }, { by: 'horse', t: 'before', a: 'horse', b: 'snake' }, { by: 'dragon', t: 'at', a: 'dragon', n: 0 }, { by: 'snake', t: 'next', a: 'horse', b: 'snake' }] },
    { who: ['pig', 'rooster', 'dog', 'monkey'], ans: ['monkey', 'rooster', 'dog', 'pig'], fibs: ['pig'], inc: ['dog', 'pig'], clues: [{ by: 'pig', t: 'at', a: 'pig', n: 0 }, { by: 'rooster', t: 'before', a: 'rooster', b: 'dog' }, { by: 'dog', t: 'before', a: 'dog', b: 'pig' }, { by: 'monkey', t: 'next', a: 'rooster', b: 'monkey' }] }];

  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), CACHE = {};
  const orders = n => CACHE[n] || (CACHE[n] = perms([...Array(n).keys()])); // orders(n)[i][k] is where animal k stands

  // Is this clue true, when pos says where everyone stands (0 = first)? Unknown places give undefined.
  function truth(q, pos, n) {
    const a = pos[q.a], b = pos[q.b]; if (a === undefined || (q.b && b === undefined)) return undefined;
    return { at: () => a === q.n, not: () => a !== q.n, before: () => a < b, after: () => a > b, next: () => a === b + 1, gap: () => Math.abs(a - b) === 2, end: () => a === 0 || a === n - 1 }[q.t]();
  }
  // Every order that could be right: the wrong clues must be exactly one fibber, or exactly one pair of friends.
  function solve(S, most = 2) {
    const ks = S.ans, n = ks.length, out = []; for (const p of orders(n)) { const pos = {}; ks.forEach((k, i) => { pos[k] = p[i]; });
      if (!incOK(S, pos)) continue; let bad = []; for (const q of S.clues) if (q.t && !truth(q, pos, n)) { bad.push(q.by); if (bad.length > S.fib) break; }
      if (bad.length !== S.fib || (S.fib === 2 && trio(bad[0]) !== trio(bad[1]))) continue; out.push({ pos, bad }); if (out.length >= most) break; } return out;
  }
  const incOK = (S, pos) => { const k = Object.keys(S.inc || {}).filter(z => pos[z] !== undefined); return k.every(a => k.every(b => a === b || (S.inc[a] > S.inc[b]) === (pos[a] < pos[b]))); };

  function incense(ans, ks, r) { let h = 1; const o = {}; ans.forEach(k => { if (ks.includes(k)) o[k] = h; h -= .14 + r() * .05; }); return o; } // the stick burns down while the animals arrive
  function clue(by, S, want, r) { // one thing this animal could say that is true (or a fib)
    const n = S.ans.length, pos = {}; S.ans.forEach((k, i) => { pos[k] = i; }); const others = S.ans.filter(k => k !== by), any = () => others[Math.floor(r() * others.length)];
    for (let i = 0; i < 40; i++) {
      const z = r(), b = any(); let q; if (z < .2) q = { t: 'before', a: by, b }; else if (z < .38) q = { t: 'after', a: by, b }; else if (z < .52) q = { t: 'next', a: by, b }; else if (z < .62) q = { t: 'next', a: b, b: by }; else if (z < .72) q = { t: 'at', a: by, n: want ? pos[by] : r() < .6 ? 0 : Math.floor(r() * n) };
      else if (z < .78) q = { t: 'not', a: by, n: r() < .5 ? 0 : n - 1 }; else if (z < .87 && n > 3) q = { t: 'gap', a: by, b }; else if (z < .91) q = { t: 'end', a: by }; else { const c = others.filter(k => k !== b)[0]; q = { t: 'before', a: b, b: c }; }
      if (truth(q, pos, n) === want) return { by, ...q };
    } return null;
  }
  function make(L, r) {
    for (let go = 0; go < 6000; go++) {
      let ks; if (L.fib === 2) ks = shuffle(TRIOS, r).slice(0, 3).flatMap(q => shuffle(q, r).slice(0, 2)); else ks = shuffle(ALL, r).slice(0, L.n);
      const S = { ans: shuffle(ks, r), fib: L.fib || 0, fibs: [], clues: [], inc: null, twin: null };
      if (S.fib === 1) S.fibs = [ks[0]]; if (S.fib === 2) S.fibs = ks.slice(0, 2); if (L.inc) S.inc = incense(S.ans, shuffle(ks, r).slice(0, L.inc), r);
      const speak = L.twin ? ks.slice(1) : ks; S.clues = speak.map(k => clue(k, S, !S.fibs.includes(k), r)); if (S.clues.some(q => !q)) continue;
      if (S.clues.filter(q => q.t === 'at').length > L.at) continue; const said = S.clues.map(q => [q.t === 'after' ? 'before' : q.t, ...(q.t === 'after' ? [q.b, q.a] : q.t === 'gap' ? [q.a, q.b].sort() : [q.a, q.b]), q.n].join()); if (new Set(said).size < said.length) continue;
      if (solve(S).length !== 1) continue;
      if (S.inc && !L.twin && solve({ ...S, inc: null }).length === 1) continue; // the incense has to matter
      if (L.twin) { const k = ks[0], f = ALL.filter(z => z !== k && !ALIKE.some(q => q.includes(z) && q.includes(k)) && !ks.includes(z)); S.twin = { k, fake: k + '2', red: r() < .5 ? k : k + '2' }; S.clues.push({ by: k, story: k }, { by: k + '2', story: f[Math.floor(r() * f.length)] }); }
      const all = [...S.ans, ...(S.twin ? [S.twin.fake] : [])]; if (S.fib === 2) S.who = shuffle([0, 1, 2], r).flatMap(i => shuffle(ks.slice(i * 2, i * 2 + 2), r)); else S.who = shuffle(all, r);
      S.clues.sort((a, b) => S.who.indexOf(a.by) - S.who.indexOf(b.by)); return S;
    } throw new Error('no puzzle');
  }
  function start(n, mode, seed, act = 0, tries = 0) {
    const r = rng(seed), L = LEVELS[n]; let S; const fixed = q => ({ ...JSON.parse(JSON.stringify(q)), fibs: q.fibs || [], fib: (q.fibs || []).length, twin: null, inc: q.inc ? incense(q.ans, q.inc, r) : null });
    if (n === 0) S = fixed(FIRST); else if (L.acts) S = fixed(ACTS[act]); else S = make(L.surprise ? [{ n: 6, fib: 1, inc: 3, at: 2 }, { n: 5, twin: 1, inc: 3, at: 1 }, { n: 6, fib: 2, at: 2 }, { n: 6, at: 0 }][Math.floor(r() * 4)] : L, r);
    return Object.assign(S, { n, mode, seed, act, from: act * 4, slots: S.ans.map(() => null), stamp: [], tries, bad: [], over: false });
  }
  const at = (S, k) => S.slots.indexOf(k), real = (S, k) => S.twin && k === S.twin.fake ? S.twin.k : k;
  function put(S, k, i) { // on step i; whoever stood there takes the old place, or goes back to the queue
    const was = at(S, k), there = S.slots[i], tw = S.twin && (k === S.twin.k ? S.twin.fake : k === S.twin.fake ? S.twin.k : null); if (was >= 0) S.slots[was] = null; if (was >= 0 && there !== k) S.slots[was] = there; S.slots[i] = k;
    if (tw && at(S, tw) >= 0) S.slots[at(S, tw)] = null; S.bad = []; } // only one of the look-alikes can go in
  function off(S, k) { const i = at(S, k); if (i >= 0) S.slots[i] = null; S.bad = []; }
  function stamp(S, k) { S.bad = []; if (S.stamp.includes(k)) { S.stamp = []; return; } const f = S.fib === 2 ? S.who.find(z => z !== k && trio(z) === trio(k)) : null; S.stamp = f ? [k, f] : [k]; }
  const where = S => { const pos = {}; S.slots.forEach((k, i) => { if (k) pos[real(S, k)] = i; }); return pos; };
  const fits = S => { const pos = where(S), o = {}; for (const q of S.clues) o[q.by] = q.t ? truth(q, pos, S.ans.length) : undefined; return o; };
  const ready = S => S.slots.includes(null) ? 'wait' : S.fib && !S.stamp.length ? 'stamp' : null;
  function open(S) { // press the gong
    const f = fits(S), bad = S.clues.filter(q => f[q.by] === false).map(q => q.by), pos = where(S), inc = !incOK(S, pos), order = S.ans.every((k, i) => real(S, S.slots[i]) === k), fake = !!S.twin && at(S, S.twin.fake) >= 0, st = S.fib && !(S.stamp.length === S.fib && S.fibs.every(k => S.stamp.includes(k)));
    if (order && !fake && !st) { S.over = true; return { ok: true }; } S.tries++;
    if (order) return { ok: false, why: fake ? 'fake' : 'stamp' }; S.bad = S.fib ? [] : bad;
    if (inc) { const ks = Object.keys(S.inc), a = ks.find(x => ks.some(y => S.inc[x] > S.inc[y] && pos[x] > pos[y])); return { ok: false, why: 'inc', a, b: ks.find(y => S.inc[a] > S.inc[y] && pos[a] > pos[y]) }; }
    return { ok: false, why: S.fib === 2 && bad.length === 2 ? 'pair' : S.fib ? 'many' : 'clue', bad };
  }
  // One thing the player hasn't sorted out yet, put right for them. First who isn't who they say, then who fibs, then the first wrong step.
  function hint(S) {
    S.hint = 1; S.bad = []; if (S.twin && !S.told) { S.told = 1; off(S, S.twin.fake); return { k: 'cat', who: S.twin.fake }; } if (S.twin && at(S, S.twin.fake) >= 0) { off(S, S.twin.fake); return { k: 'cat', who: S.twin.fake }; }
    if (S.fib && !(S.stamp.length === S.fib && S.fibs.every(k => S.stamp.includes(k)))) { S.stamp = S.fibs.slice(); return { k: 'fib', who: S.fibs }; }
    const i = S.ans.findIndex((k, j) => S.slots[j] !== k); if (i < 0) return { k: 'done' }; put(S, S.ans[i], i); return { k: 'step', who: S.ans[i], i };
  }
  const stars = S => S.tries === 0 && S.hint ? 2 : S.tries === 0 ? 3 : S.tries <= (LEVELS[S.n].acts ? 2 : 1) ? 2 : 1;
  return { ALL, TRIOS, LEVELS, ACTS, start, put, off, stamp, hint, fits, ready, open, stars, solve, at, real, trio, where };
})();
if (typeof module !== 'undefined') module.exports = JADEGATE;
