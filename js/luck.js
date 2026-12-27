// Good luck charms: made by the animal in Raise a zodiac animal (js/raise.js), and used in the other games. What each one does is in RAISE.CHARMS.
// A game calls bring(id) when it starts, and use() at the moment the charm helps. A charm is only used up when it has helped.
const LUCK = (() => {
  const off = {}, pet = () => MINI.store.pet || { c: {}, album: [] }, MOST = 9; // off: charms the player would rather save, until the page is closed
  function edit(f) { const p = pet(); f(p); const c = KEEP.cleanPet(p); if (c) MINI.store.pet = c; else delete MINI.store.pet; MINI.keep('raise'); }
  const left = id => { const v = pet().c[id]; return v ? [v[0] - v[2], v[1] - v[3]] : [0, 0]; }, made = id => { const v = pet().c[id]; return v ? v[0] + v[1] : 0; };
  // f: more to save at the same moment
  const give = (id, gold, f) => edit(p => { const v = p.c[id] = p.c[id] || [0, 0, 0, 0], g = gold ? 1 : 0; if (left(id)[g] < MOST) v[g]++; if (f) f(p); });
  // The charm for this go, or null: { gold, times: 1 or 2, use() }. Golden ones go first.
  function bring(id) { const n = left(id), gold = n[1] > 0; if (off[id] || !(n[0] + n[1])) return null; let used = false; return { gold, times: gold ? 2 : 1, use() { if (used) return; used = true; edit(p => { p.c[id][gold ? 3 : 2]++; }); } }; }
  // The switch on a game's own page: which charm it is, how many there are, and what it does. Nothing for a player who has none.
  function put(el, id) {
    if (!el) return; let b = el.querySelector(':scope > .luck'); const n = left(id), C = RAISE.CHARMS[id]; if (!(n[0] + n[1])) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'luck'; b.setAttribute('role', 'switch'); el.append(b); b.onclick = () => { off[id] = !off[id]; put(el, id); }; }
    b.setAttribute('aria-checked', !off[id]); b.innerHTML = '<img alt="" src="' + RAISE.PICS.charm(id, n[1] > 0) + '"><span><b>' + C.name + ' ×' + (n[0] + n[1]) + '</b> <span>' + (off[id] ? 'Saved for later. Tap to bring it.' : C.does + (n[1] ? ' ' + C.gold : '')) + '</span></span>';
  }
  return { edit, left, made, give, bring, put, off };
})();
