// Pack the raft: the rules, with no drawing. js/packraft.js draws the game, and tests/packraft-robots.js plays it.
const PACKRAFT = (() => {
  // how heavy everyone is: whole numbers, so a child can add them up
  const W = { rat: 1, rabbit: 2, rooster: 2, snake: 3, monkey: 3, dog: 4, goat: 4, pig: 6, tiger: 6, horse: 7, ox: 8, dragon: 9 }, ALL = Object.keys(W);
  // six pairs that sit opposite each other on the zodiac wheel and don't get along
  const CLASH = { rat: 'horse', ox: 'goat', tiger: 'monkey', rabbit: 'rooster', dragon: 'dog', snake: 'pig' }; for (const k of Object.keys(CLASH)) CLASH[CLASH[k]] = k;
  const N = 7, MID = 3, LIMIT = { help: 16, own: 11 }, PUSH = { help: 6, own: 5 }, EVERY = 3, HIGH = 3, MERCY = 4;
  // pick: how many at the front of the line may board (0 = anyone)
  const LEVELS = [
    { who: ['ox', 'goat', 'monkey', 'rat', 'tiger'], pick: 0 },
    { who: ['pig', 'dog', 'horse', 'rabbit', 'monkey', 'ox', 'goat'], pick: 2 },
    { who: ['tiger', 'rat', 'goat', 'ox', 'rooster', 'pig', 'monkey', 'horse', 'snake', 'dog', 'rabbit', 'dragon'], pick: 3 },
    { who: ['rabbit', 'ox', 'dog', 'tiger', 'rat', 'goat', 'horse', 'snake'], pick: 2, hop: 1 },
    { who: ['tiger', 'dragon', 'rat', 'monkey', 'pig', 'horse', 'dog', 'snake'], pick: 2, clash: 1 },
    { who: ['goat', 'ox', 'rooster', 'tiger', 'monkey', 'dragon', 'rat', 'pig', 'dog'], pick: 2, wind: 1 },
    { who: ['rabbit', 'horse', 'goat', 'pig', 'tiger', 'rat', 'dog', 'ox', 'rooster', 'dragon', 'monkey', 'snake'], pick: 3, hop: 1, clash: 1, wind: 1 }
  ];
  const rnd = S => (S.seed = (S.seed * 16807) % 2147483647) / 2147483647;
  function surprise(seed) {
    const S = { seed: seed % 2147483646 + 1 }; for (let i = 0; i < 5; i++) rnd(S); const who = ALL.slice(); for (let i = 11; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [who[i], who[j]] = [who[j], who[i]]; }
    const n = 8 + Math.floor(rnd(S) * 5), L = { who: who.slice(0, n), pick: 2 + (rnd(S) < .5), hop: rnd(S) < .5 && who.indexOf('rabbit') < n, clash: rnd(S) < .5, wind: rnd(S) < .5 }; if (!L.hop && !L.clash) L.wind = true; return L;
  }
  function start(n, mode, seed = 7) { // n = 0..6, or 7 for a surprise
    const L = LEVELS[n] || surprise(seed); return { n, mode, seed: seed % 2147483646 + 1, L, cols: Array.from({ length: N }, () => []), bank: L.who.slice(), limit: LIMIT[mode], logs: 0, push: PUSH[mode], wet: 0, turns: 0, dir: 1, wind: L.wind ? { in: EVERY, side: 1 } : null, found: [], over: false };
  }
  const colW = c => c.reduce((a, k) => a + W[k], 0), pull = cols => cols.reduce((a, c, i) => a + colW(c) * (i - MID), 0), side = (cols, s) => cols.reduce((a, c, i) => a + (Math.sign(i - MID) === s ? colW(c) * Math.abs(i - MID) : 0), 0);
  const at = (S, k) => S.cols.findIndex(c => c.includes(k)), free = (S, k) => { const i = at(S, k); return i < 0 || S.cols[i][S.cols[i].length - 1] === k; };
  const picks = S => S.L.pick ? S.bank.slice(0, S.L.pick) : S.bank.slice();
  function can(S, k, c) { const q = S.cols[c].filter(z => z !== k); return q.length === 0 || (q.length < HIGH && W[q[q.length - 1]] > W[k]); }
  const foe = (S, k, c) => { const e = CLASH[k]; if (!S.L.clash || S.peace || !e) return null; const i = at(S, e); return i >= 0 && Math.abs(i - c) <= 1 ? e : null; };
  function take(S, k) { const i = at(S, k); if (i >= 0) S.cols[i] = S.cols[i].filter(z => z !== k); S.bank = S.bank.filter(z => z !== k); }
  const lean = (S, k, c) => { const q = S.cols.map(z => z.filter(y => y !== k)); if (c >= 0) q[c].push(k); return pull(q); };
  function stories(S, ev) {
    const on = (a, b) => S.cols.some(c => c.includes(a) && c.indexOf(a) === c.indexOf(b) + 1 && c.includes(b)), i = k => at(S, k), got = n => { if (!S.found.includes(n)) { S.found.push(n); ev({ k: 'story', n }); } };
    if (on('rat', 'ox')) got('rat'); if (on('snake', 'horse')) got('snake'); if (i('dragon') >= 0 && i('rabbit') >= 0 && Math.abs(i('dragon') - i('rabbit')) <= 1) got('rabbit');
    const t = ['goat', 'monkey', 'rooster'].map(i).sort((a, b) => a - b); if (t[0] >= 0 && t[1] - t[0] <= 1 && t[2] - t[1] <= 1) got('raft');
  }
  function turn(S, k, act) { // one go: something moves, then everything that follows from it
    const evs = [], ev = e => evs.push({ ...e, cols: S.cols.map(c => c.slice()), bank: S.bank.slice(), T: pull(S.cols), limit: S.limit, wet: S.wet }), last = S.bank.length === 1 && S.bank[0] === k; act(ev); S.turns++;
    const spill = (extra = 0) => { for (;;) { const T = pull(S.cols) + extra; if (Math.abs(T) <= S.limit) return; const s = Math.sign(T); let c = s > 0 ? N - 1 : 0; while (!S.cols[c].length) c -= s; const ids = S.cols[c]; ev({ k: 'tip', s, at: T, ids, by: extra ? 'wind' : 'weight', L: side(S.cols, -1), R: side(S.cols, 1) }); S.cols[c] = []; S.bank.push(...ids); S.wet += ids.length; ev({ k: 'fell', ids, s, extra }); if (ids.includes('dog') && !S.found.includes('dog')) { S.found.push('dog'); ev({ k: 'story', n: 'dog' }); } } };
    const squabble = q => { const c = at(S, q), e = c >= 0 && foe(S, q, c); if (!e) return; const ids = S.cols[c].slice(S.cols[c].indexOf(q)), s = Math.sign(c - at(S, e)) || (c >= MID ? 1 : -1); ev({ k: 'clash', a: q, b: e }); S.cols[c] = S.cols[c].filter(z => !ids.includes(z)); S.bank.push(...ids); S.wet += ids.length; ev({ k: 'fell', ids, s }); if (ids.includes('dog') && !S.found.includes('dog')) { S.found.push('dog'); ev({ k: 'story', n: 'dog' }); } };
    squabble(k); spill(); stories(S, ev);
    if (S.L.hop && k !== 'rabbit' && at(S, 'rabbit') >= 0) {
      const c = at(S, 'rabbit'); if (!free(S, 'rabbit')) ev({ k: 'sit' }); else {
        const ok = d => c + d >= 0 && c + d < N && can(S, 'rabbit', c + d); if (!ok(S.dir)) S.dir = -S.dir;
        if (ok(S.dir)) { take(S, 'rabbit'); S.cols[c + S.dir].push('rabbit'); ev({ k: 'hop', c: c + S.dir }); squabble('rabbit'); spill(); stories(S, ev); }
      }
    }
    if (S.wind && --S.wind.in <= 0) { const s = S.wind.side; ev({ k: 'wind', s, push: S.push }); spill(s * S.push); S.wind = { in: EVERY, side: rnd(S) < .5 ? -1 : 1 }; ev({ k: 'calm' }); }
    if (S.bank.length && Math.floor(S.wet / MERCY) > S.logs) { S.logs++; S.limit += 2; ev({ k: 'log' }); if (S.L.clash && S.logs === 2) { S.peace = true; ev({ k: 'peace' }); } } // enough splashes: a wider, steadier raft
    if (!S.bank.length) { S.over = true; if (last && k === 'pig' && S.L.who.length > 6) { S.found.push('pig'); ev({ k: 'story', n: 'pig' }); } ev({ k: 'win' }); }
    return evs;
  }
  const place = (S, k, c) => turn(S, k, ev => { take(S, k); S.cols[c].push(k); ev({ k: 'board', id: k, c }); });
  const back = (S, k) => turn(S, k, ev => { take(S, k); S.bank.push(k); ev({ k: 'back', id: k }); });
  const stars = S => S.wet === 0 ? 3 : S.wet <= 3 ? 2 : 1;
  const copy = S => JSON.parse(JSON.stringify(S));
  return { W, ALL, CLASH, N, MID, LEVELS, EVERY, start, place, back, can, foe, free, at, picks, pull, side, lean, stars, copy };
})();
if (typeof module !== 'undefined') module.exports = PACKRAFT;
