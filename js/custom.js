// Custom race: any animal from any version, on any course.
// Each animal keeps a note of every version it appears in, and the place it has there.
// In Legendary, animals with the same place tie; an animal whose place differs between
// versions gets one of those versions at random for each race.
const CUSTOM = (() => {
  const short = T => T.name.replace(/ telling$/, '').replace(/^The /, '');
  // The Tamu lhokhor begins with the Eagle, which is fifth in the Chinese order, so every Tamu place shifts by four.
  const posIn = (T, i) => T.id === 'tamu' ? ((i - 4 + 12) % 12) + 1 : i + 1;
  let POOL = null;
  function pool() {
    if (POOL) return POOL;
    POOL = {};
    const add = (a, T, pos) => {
      const e = POOL[a.id] || (POOL[a.id] = { id: a.id, a, from: [] });
      if (!e.from.length || (e.from.every(f => !TELLINGS.find(t => t.id === f.t).ready) && T.ready)) e.a = a; // prefer an animal from a telling with a story
      e.from.push({ t: T.id, tn: short(T), name: a.name, pos, nostory: !!T.nostory });
    };
    for (const T of TELLINGS) {
      T.data.animals.forEach((a, i) => add(a, T, posIn(T, i)));
      if (T.extra) add(T.extra, T, null); // the Camel: in the story, but left without a year
      if (T.catBonus && T.data.cat) add(T.data.cat, T, null); // the Chinese Cat missed the race
    }
    return POOL;
  }
  const list = () => Object.values(pool());
  // A short summary of where an animal appears: "1st as the Rat: Chinese, Vietnamese ... · 9th as the Mouse: Tamu"
  function versions(id) {
    const g = {};
    for (const f of pool()[id].from) { const k = (f.pos ? f.pos : 0) + '|' + f.name; (g[k] = g[k] || []).push(f.tn + (f.nostory ? '*' : '')); }
    return Object.entries(g).sort((a, b) => (+a[0].split('|')[0] || 99) - (+b[0].split('|')[0] || 99))
      .map(([k, ts]) => { const [p, n] = k.split('|'); return (+p ? GAME.ord(+p) : 'No place') + ' as the ' + n + ': ' + ts.join(', '); });
  }
  // Build a telling for one race. cfg: { player, rivals: [ids], course: telling id }
  function build(cfg) {
    const P = pool(), C = TELLINGS.find(t => t.id === cfg.course) || TELLINGS[0];
    const ids = [cfg.player, ...cfg.rivals.filter(id => id !== cfg.player && P[id])];
    const pickV = id => { const fr = P[id].from; return fr[Math.random() * fr.length | 0]; }; // one version at random
    const chosen = ids.map(id => { const v = pickV(id); return { id, v, pos: v.pos || 13, r: Math.random() }; });
    chosen.sort((a, b) => a.pos - b.pos || a.r - b.r);
    const fatePlace = {}, fateFrom = {};
    chosen.forEach((e, i) => { const first = chosen.findIndex(x => x.pos === e.pos); fatePlace[e.id] = first + 1; fateFrom[e.id] = e.v; });
    const storyAll = {}; for (const [k, v] of Object.entries(C.data.story || {})) if (v && v.all) storyAll[k] = { all: v.all };
    const animals = chosen.map(e => P[e.id].a);
    return Object.assign({}, C, {
      custom: true, course: C.id, name: 'Custom race', catBonus: false, extra: null, snakeHoof: false,
      data: { animals, regions: C.data.regions, story: storyAll, moments: {}, choices: {}, cat: null },
      sprites: animals.map(a => a.id), lineup: animals.map(a => a.name), names: null, fatePlace, fateFrom,
      ties: id => Object.values(fatePlace).filter(p => p === fatePlace[id]).length > 1
    });
  }
  return { list, versions, build, pool };
})();
