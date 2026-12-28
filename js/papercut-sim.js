// Paper-cut windows: the rules, with no drawing (js/papercut.js draws and plays it, tests/papercut-robots.js measures it). A state S is plain data, so it can be saved as it is.
const PAPERCUT = (() => {
  // Every window: its animal, its size, and what makes it different.
  // old: panes with last year's paper on them. fold: how often a shape is folded. moon: a round window. wind: a draught after every so many shapes.
  const LEVELS = [
    { a: 'rat', n: 6 }, { a: 'ox', n: 7 },
    { a: 'tiger', n: 7, old: 7 }, { a: 'rabbit', n: 8, old: 12 },
    { a: 'dragon', n: 8, fold: .34 }, { a: 'snake', n: 8, fold: .5 },
    { a: 'horse', n: 8, moon: 1 }, { a: 'goat', n: 8, moon: 1, old: 8 },
    { a: 'monkey', n: 8, wind: 5 }, { a: 'rooster', n: 8, wind: 4 },
    { a: 'dog', n: 8, old: 8, fold: .34 }, { a: 'pig', n: 8, moon: 1, wind: 5, fold: .25 },
    { a: 'cat', n: 8, endless: 1 }
  ];
  const TURNS = [{}, { old: 6 }, { fold: .34 }, { wind: 5 }, { old: 6, fold: .34 }, { wind: 4, old: 5 }]; // Cat's window: the rule changes with each picture
  // shapes as rows of text, with how often they come: small windows get fewer of the big ones
  const SHAPES = [['#', 2], ['##', 4], ['#|#', 4], ['###', 5], ['#|#|#', 5], ['####', 3], ['#|#|#|#', 3], ['#####', 1.5], ['#|#|#|#|#', 1.5], ['##|##', 6], ['###|###', 2.5], ['##|##|##', 2.5], ['###|###|###', 1.2],
    ['##|#.', 3], ['##|.#', 3], ['#.|##', 3], ['.#|##', 3], ['#.|#.|##', 2], ['.#|.#|##', 2], ['##|#.|#.', 2], ['##|.#|.#', 2], ['###|#..', 2], ['###|..#', 2], ['#..|###', 2], ['..#|###', 2],
    ['###|.#.', 2], ['.#.|###', 2], ['#.|##|#.', 2], ['.#|##|.#', 2], ['##.|.##', 1.5], ['.##|##.', 1.5], ['#.|##|.#', 1.5], ['.#|##|#.', 1.5], ['###|#..|#..', 1], ['###|..#|..#', 1], ['#..|#..|###', 1], ['..#|..#|###', 1]]
    .map(([t, w]) => { const c = []; t.split('|').forEach((r, y) => [...r].forEach((q, x) => q === '#' && c.push([x, y]))); return { c, w, bw: Math.max(...c.map(q => q[0])) + 1, bh: Math.max(...c.map(q => q[1])) + 1 }; });
  const PANE = 0, MOTIFS = 6;
  const rnd = S => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const inMoon = (n, x, y) => { const m = (n - 1) / 2; return (x - m) ** 2 + (y - m) ** 2 <= (n / 2) ** 2 + .3; };
  const copy = S => ({ ...S, g: S.g.slice(), done: S.done.slice(), tray: S.tray.slice() });
  const covered = S => S.done.reduce((q, d, i) => q + (!d && S.g[i] !== -1), 0), panes = S => S.g.reduce((q, v) => q + (v !== -1), 0);

  // g: -1 not a pane, 0 empty, 1 last year's paper, 2 and up a shape (its number, so that its panes stay joined)
  function start(lv, seed) {
    const L = LEVELS[lv], S = { lv, n: L.n, seed: seed | 0, g: [], done: [], tray: [], cut: 2, id: 2, used: 0, lines: 0, pics: 0, best: 0, swept: 0, rule: { old: L.old || 0, fold: L.fold || 0, wind: L.wind || 0 }, dir: 1, blow: L.wind || 0, over: 0 };
    for (let i = 0; i < L.n * L.n; i++) { S.g.push(L.moon && !inMoon(L.n, i % L.n, i / L.n | 0) ? -1 : 0); S.done.push(0); }
    paste(S, S.rule.old); deal(S); return S;
  }
  function paste(S, k) { // last year's paper goes on empty panes, never enough to fill a line or crowd one
    let t = 0; while (k > 0 && t++ < 400) { const i = Math.floor(rnd(S) * S.g.length); if (S.g[i] !== 0) continue; const ls = lines(S).filter(l => l.includes(i)); if (ls.some(l => l.filter(j => S.g[j] > 0).length >= l.length - 3)) continue; S.g[i] = 1; k--; }
  }
  const LN = {}; function lines(S) { const key = S.n + ':' + S.g.map(v => v === -1 ? 1 : 0).join(''); if (LN[key]) return LN[key]; const o = []; for (let a = 0; a < S.n; a++) { const r = [], c = []; for (let b = 0; b < S.n; b++) { if (S.g[a * S.n + b] !== -1) r.push(a * S.n + b); if (S.g[b * S.n + a] !== -1) c.push(b * S.n + a); } o.push(r, c); } return LN[key] = o.filter(l => l.length); }

  // the panes a shape would cover at x, y. A folded one also covers its mirror image.
  function cells(S, p, x, y) {
    const o = new Set(), n = S.n; for (const [a, b] of p.one ? [[0, 0]] : SHAPES[p.s].c) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= n || Y >= n) return null; o.add(Y * n + X); if (p.fold) o.add(Y * n + n - 1 - X); }
    return [...o];
  }
  const fits = (S, p, x, y) => { const c = cells(S, p, x, y); return c && c.every(i => S.g[i] === PANE) ? c : null; };
  const dims = p => p.one ? [1, 1] : [SHAPES[p.s].bw, SHAPES[p.s].bh], form = p => p.one ? [[0, 0]] : SHAPES[p.s].c;
  function spots(S, p) { const o = [], [w, h] = dims(p); for (let y = 0; y <= S.n - h; y++) for (let x = 0; x <= S.n - w; x++) if (fits(S, p, x, y)) o.push([x, y]); return o; }
  const full = (S, c) => { const put = new Set(c); return lines(S).filter(l => l.every(i => S.g[i] > 0 || put.has(i))); };

  function piece(S) {
    const small = S.n < 8, fold = rnd(S) < S.rule.fold, ok = s => s.c.length <= (fold ? 4 : small ? 5 : 9) && s.bw <= (fold ? 3 : 5) && (!small || Math.max(s.bw, s.bh) < 5) && !(fold && s.c.length < 2), sum = SHAPES.reduce((q, s) => q + (ok(s) ? s.w : 0), 0);
    let r = rnd(S) * sum, s = 0; for (let i = 0; i < SHAPES.length; i++) if (ok(SHAPES[i])) { s = i; r -= SHAPES[i].w; if (r <= 0) break; } return { s, m: Math.floor(rnd(S) * MOTIFS), ...(fold ? { fold: 1 } : {}) };
  }
  // Three new shapes that can all be placed, in some order, whenever such three can be found. A crowded window gets a kinder three: the ones that can leave it emptiest.
  function deal(S) {
    const crowd = S.g.filter(v => v > 0).length / panes(S), want = crowd > .5 ? 10 : crowd > .36 ? 5 : crowd > .24 ? 2 : 1; let last = null, found = 0, kind = 1e9; for (let t = 0; t < 40; t++) { const T = [piece(S), piece(S), piece(S)]; last = T; for (let r = 0; r < 10; r++) { const C = copy(S); let k = 0; for (const j of [[0, 1, 2], [2, 1, 0], [1, 0, 2], [2, 0, 1], [0, 2, 1], [1, 2, 0]][r % 6]) { const q = spots(C, T[j]); if (!q.length) break; let b = null, bv = -1; for (let z = 0; z < 6; z++) { const [x, y] = q[Math.floor(rnd(S) * q.length)], c = cells(C, T[j], x, y), v = full(C, c).length; if (v > bv) { bv = v; b = c; } } const f = full(C, b); for (const i of b) C.g[i] = 2; for (const l of f) for (const i of l) C.g[i] = 0; k++; } if (k === 3) { const v = C.g.filter(q => q > 0).length; if (v < kind) { kind = v; S.tray = T; } if (++found >= want) return; break; } } }
    if (found) return; last[0] = { s: 0, m: last[0].m }; S.tray = last;
  }
  const stuck = S => !S.tray.some(p => p && spots(S, p).length);

  // clear full lines: the picture shows through where they were. Two lines or more together let a few more panes shine.
  function clear(S, ev) {
    const f = full(S, []); if (!f.length) return; const c = [...new Set(f.flat())], bonus = [];
    for (const i of c) { S.g[i] = 0; S.done[i] = 1; } S.lines += f.length; S.best = Math.max(S.best, f.length);
    if (f.length > 1) { const left = S.done.map((d, i) => !d && S.g[i] !== -1 ? i : -1).filter(i => i >= 0); for (let k = (f.length - 1) * 2; k > 0 && left.length; k--) { const [i] = left.splice(Math.floor(rnd(S) * left.length), 1); S.done[i] = 1; bonus.push(i); } }
    ev.push({ k: 'clear', c, n: f.length, bonus, g: S.g.slice(), done: S.done.slice() });
  }
  function gust(S, ev) {
    const n = S.n, d = S.dir, moves = []; for (let y = 0; y < n; y++) for (let j = 1; j < n; j++) { const x = d > 0 ? n - 1 - j : j, i = y * n + x; if (S.g[i] > 1 && S.g[i + d] === 0) { S.g[i + d] = S.g[i]; S.g[i] = 0; moves.push([i, i + d]); } }
    ev.push({ k: 'wind', d, moves, g: S.g.slice(), done: S.done.slice() }); S.dir = -d; S.blow = S.rule.wind; clear(S, ev);
  }
  function won(S, ev) {
    if (covered(S)) return false; const L = LEVELS[S.lv]; if (!L.endless) { S.over = 1; ev.push({ k: 'win' }); return true; }
    S.pics++; const was = S.cut; S.cut = Math.min(3, S.cut + 1); S.done = S.done.map(() => 0); S.rule = { old: 0, fold: 0, wind: 0, ...TURNS[S.pics % TURNS.length] }; S.blow = S.rule.wind; S.dir = 1; paste(S, S.rule.old);
    ev.push({ k: 'pic', n: S.pics, more: S.cut > was, g: S.g.slice(), done: S.done.slice() }); return false;
  }
  function end(S, ev) { if (!S.over && S.tray.every(p => !p)) { deal(S); ev.push({ k: 'deal' }); } if (!S.over && stuck(S)) { if (S.cut) ev.push({ k: 'stuck' }); else { S.over = 2; ev.push({ k: 'over' }); } } return ev; }
  function place(S, t, x, y) {
    const p = S.tray[t], c = p && !S.over && fits(S, p, x, y); if (!c) return null; const ev = [], id = ++S.id * MOTIFS + p.m; for (const i of c) S.g[i] = id; S.tray[t] = null; S.used++;
    ev.push({ k: 'put', c, g: S.g.slice(), done: S.done.slice() }); clear(S, ev);
    if (!won(S, ev) && S.rule.wind && !ev.some(e => e.k === 'pic') && --S.blow <= 0) { gust(S, ev); won(S, ev); } return end(S, ev);
  }
  function snip(S, t) { const p = S.tray[t]; if (!p || p.one || S.over || S.cut < 1 || (!p.fold && form(p).length === 1)) return null; S.cut--; S.tray[t] = { s: 0, m: p.m, one: 1 }; return end(S, [{ k: 'snip', t }]); }
  // The window is full: shake off the loose paper and carry on. The picture stays, but only one star is left.
  function sweep(S) { if (S.over !== 2 || LEVELS[S.lv].endless) return null; S.over = 0; S.swept = 1; S.g = S.g.map(v => v > 1 ? 0 : v); const ev = [{ k: 'sweep', g: S.g.slice(), done: S.done.slice() }]; if (stuck(S)) deal(S); return ev; }
  const stars = S => S.swept ? 1 : S.cut + 1;
  const picture = S => LEVELS[S.lv].endless ? (S.pics + 12) % 13 : S.lv; // Cat's window starts with Cat, then goes round the twelve
  const good = S => { try { const L = LEVELS[S.lv], n2 = L.n * L.n, int = v => Number.isInteger(v); return S.n === L.n && S.g.length === n2 && S.done.length === n2 && S.g.every(v => int(v) && v >= -1) && S.g.every((v, i) => (v === -1) === !!(L.moon && !inMoon(L.n, i % L.n, i / L.n | 0))) && S.tray.length === 3 && S.tray.some(p => p) && S.tray.every(p => p === null || (int(p.s) && SHAPES[p.s] && int(p.m) && p.m >= 0 && p.m < MOTIFS)) && [S.seed, S.cut, S.id, S.used, S.lines, S.pics, S.best, S.blow, S.over, S.swept].every(int) && S.id > 1 && S.cut >= 0 && S.cut <= 3 && S.pics >= 0 && !S.over && Math.abs(S.dir) === 1 && covered(S) > 0 && ['old', 'fold', 'wind'].every(k => S.rule[k] >= 0); } catch (e) { return false; } };
  return { LEVELS, SHAPES, MOTIFS, start, place, snip, fits, cells, spots, full, copy, stuck, sweep, stars, covered, panes, form, dims, picture, good, inMoon };
})();
if (typeof module !== 'undefined') module.exports = PAPERCUT;
