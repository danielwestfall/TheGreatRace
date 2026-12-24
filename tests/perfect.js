// Can this animal collect every gift and treasure card on this course, using nothing but the jump button?
// Plays the real game forward in small steps and goes back to an earlier moment whenever something is missed.
// Returns { ok, got, of, missed: [items], steps }. Used by the "Perfect scores" part of the watch page.
function solvePerfect(G, { max = 60000 } = {}) {
  const trail = { length: 1e9 }, S = G.state, DT = 1 / 60, items = S.L.items.slice(), flat = o => ({ ...o });
  const settle = () => { for (let i = 0; i < 9 && G.state && !S.done; i++) { if (S.phase === 'stage') G.resume(); else break; } };
  const save = () => ({ s: flat(S), p: flat(S.p), rivals: S.rivals.map(flat), ms: S.rivals.map(r => r.ms.map(m => m.done)), n: S.L.items.length, got: S.L.items.map(i => i.got), obs: S.L.obs.map(flat), sp: S.L.springs.map(o => o.hit),
    order: S.order.slice(), cards: S.cards.slice(), events: flat(S.events), choiceDone: flat(S.choiceDone), flags: flat(S.flags), light: S.light && flat(S.light) });
  const put = (o, v) => { for (const k of Object.keys(o)) if (!(k in v)) delete o[k]; Object.assign(o, v); };
  const load = b => { const keep = S.p; put(S, b.s); S.p = keep; put(S.p, b.p); S.rivals.forEach((r, i) => { put(r, b.rivals[i]); r.ms.forEach((m, j) => { m.done = b.ms[i][j]; }); });
    S.L.items.length = b.n; S.L.items.forEach((it, i) => { it.got = b.got[i]; }); S.L.obs.forEach((o, i) => put(o, b.obs[i])); S.L.springs.forEach((o, i) => { o.hit = b.sp[i]; });
    S.order = b.order.slice(); S.cards = b.cards.slice(); S.events = flat(b.events); S.choiceDone = flat(b.choiceDone); S.flags = flat(b.flags); S.light = b.light && flat(b.light); S.parts = []; };
  const missed = () => items.find(i => !i.got && i.x < S.p.x - 27 && !(i.twin && i.twin.x >= S.p.x - 27)) /* a gift on two paths is missed once both are behind */;
  const tick = () => { settle(); S.parts.length = 0; S.trail = trail; G._update(DT); };
  let steps = 0, worst = {}, best = 0;
  while (S.phase !== 'race') tick();
  // Go forward from the ground to the next moment a jump could be pressed: 5 frames of running, or a whole jump.
  const go = jump => { if (jump) { G.jump(); } let n = 0; do { tick(); n++; steps++; if (S.p.gust || missed()) return false; } while (!S.done && !S.p.fin && n < 600 && (n < 5 || !S.p.ground || S.p.pause > 0 || S.p.sleepT > 0)); return true; };
  const seen = new Set(), key = () => [Math.round(S.p.x / 3), S.p.surf, S.p.stunT > 0 | 0, S.p.slowT > 0 | 0, S.p.boostT > 0 | 0, Math.round(S.p.y)].join();
  const stack = [{ b: save(), t: 0 }];
  while (stack.length && steps < max * 10) {
    const top = stack[stack.length - 1]; if (top.t > 1) { stack.pop(); continue; }
    load(top.b); const fine = go(top.t++ === 1);
    if (!fine) { const m = missed(); if (m) { const i = items.indexOf(m); worst[i] = (worst[i] || 0) + 1; } continue; }
    best = Math.max(best, S.got);
    if (S.p.fin || S.done) { if (items.every(i => i.got)) return { ok: true, got: S.nItems, of: S.nItems, steps, missed: [] }; for (const i of items) if (!i.got) worst[items.indexOf(i)] = 1; if (items.some(i => !i.got && i.x > S.p.x)) return { ok: false, got: S.got, of: items.length, steps, beyond: true, missed: items.filter(i => !i.got) }; continue; }
    const k = key(); if (seen.has(k)) continue; seen.add(k); stack.push({ b: save(), t: 0 });
  }
  const last = Math.max(...Object.keys(worst).map(Number)), it = items.slice().sort((a, b) => a.x - b.x).find(i => worst[items.indexOf(i)] && !Number.isNaN(last));
  const far = Object.keys(worst).map(i => items[i]).sort((a, b) => b.x - a.x)[0];
  return { ok: false, got: best, of: S.nItems, steps, missed: far ? [far] : [] };
}
