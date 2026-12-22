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
    POOL = Object.create(null); // no built-in names: pool()['constructor'] is undefined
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
  // Twists change the rules of one race.
  const TWISTS = {
    none: { name: 'No twist', d: '' },
    low: { name: 'Low gravity', d: 'Everyone jumps high and floats down slowly.' },
    swift: { name: 'Everyone is speedy', d: 'The whole race runs a quarter faster.' },
    gifts: { name: 'Gift shower', d: 'Twice as many New Year gifts along the way.' },
    sleepy: { name: 'Sleepy rivals', d: 'Your rivals keep stopping for little naps.' },
  };
  // Course remixes: keep the course, shuffle its stages, or mix in stages from every telling. The last stage (the finish) always stays.
  function regionsFor(C, remix, rnd) {
    const regs = C.data.regions.slice(), fin = regs.pop();
    if (remix === 'shuffle') { const orig = regs.map(r => r.id).join(); for (let i = regs.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [regs[i], regs[j]] = [regs[j], regs[i]]; } if (regs.map(r => r.id).join() === orig) regs.push(regs.shift()); }
    if (remix === 'mix') {
      const others = TELLINGS.flatMap(t => t.data.regions.slice(0, -1).map(r => ({ r, t: t.id })));
      const out = [], used = new Set();
      while (out.length < 5 && others.length) { const k = rnd() * others.length | 0, e = others.splice(k, 1)[0]; if (used.has(e.t) && used.size < TELLINGS.length - 1) continue; used.add(e.t); out.push(e.r); }
      return [...out, fin];
    }
    return [...regs, fin];
  }
  const storyOf = id => { for (const t of TELLINGS) { const v = t.data.story && t.data.story[id]; if (v) return v; } return null; };
  // Build a telling for one race. cfg: { player, rivals: [ids], course: telling id, remix, twist, rng }
  function build(cfg) {
    const P = pool(), C = TELLINGS.find(t => t.id === cfg.course) || TELLINGS[0], rnd = cfg.rng || Math.random;
    const regions = regionsFor(C, cfg.remix || 'none', rnd);
    const ids = [cfg.player, ...cfg.rivals.filter(id => id !== cfg.player && P[id])];
    const pickV = id => { const fr = P[id].from; return fr[rnd() * fr.length | 0]; }; // one version at random
    const chosen = ids.map(id => { const v = pickV(id); return { id, v, pos: v.pos || 13, r: rnd() }; });
    chosen.sort((a, b) => a.pos - b.pos || a.r - b.r);
    const fatePlace = {}, fateFrom = {};
    chosen.forEach((e, i) => { const first = chosen.findIndex(x => x.pos === e.pos); fatePlace[e.id] = first + 1; fateFrom[e.id] = e.v; });
    const storyAll = {}; for (const r of regions) { const v = storyOf(r.id); if (v && v.all) storyAll[r.id] = { all: v.all }; }
    const animals = chosen.map(e => P[e.id].a);
    return Object.assign({}, C, {
      custom: true, course: C.id, courseKey: C.id + (cfg.remix && cfg.remix !== 'none' ? ':' + regions.map(r => r.id).join('-') : '') + (cfg.twist && cfg.twist !== 'none' ? '~' + cfg.twist : ''), name: cfg.title || 'Custom race', twist: cfg.twist && cfg.twist !== 'none' ? cfg.twist : null, daily: cfg.daily || null, catBonus: false, extra: null, snakeHoof: false,
      data: { animals, regions, story: storyAll, moments: {}, choices: {}, cat: null },
      sprites: animals.map(a => a.id), lineup: animals.map(a => a.name), names: null, fatePlace, fateFrom,
      ties: id => Object.values(fatePlace).filter(p => p === fatePlace[id]).length > 1
    });
  }
  // A small seeded random generator, so everyone gets the same daily race.
  function seeded(n) { return () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Today's race. On a real New Year day of any telling, it is that telling's New Year race with this year's animal.
  function daily(date = new Date()) {
    const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate(), rnd = seeded(key);
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    for (const T of TELLINGS.filter(t => t.ready && t.fest)) {
      let f; try { f = T.fest(date.getFullYear()); } catch (e) { continue; }
      if (f && day >= new Date(f[0].getFullYear(), f[0].getMonth(), f[0].getDate()) && day <= f[1]) {
        // The last day of the festival is always in the new year; on New Year's Eve the date itself is still in the old one.
        const slot = TELL.slotOf(TELL.yearOf(T, f[1])), a = T.data.animals[slot];
        return { key, festival: T, player: a.id, course: T.id, remix: 'none', twist: 'none', title: 'New Year race: ' + T.festival, rivals: T.data.animals.filter(x => x.id !== a.id).map(x => x.id) };
      }
    }
    const L = list(), courses = TELLINGS.filter(t => t.ready);
    const player = L[rnd() * L.length | 0].id, course = courses[rnd() * courses.length | 0].id;
    const ids = L.map(e => e.id).filter(id => id !== player); for (let i = ids.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const tw = Object.keys(TWISTS), twist = tw[rnd() * tw.length | 0], remix = ['none', 'shuffle', 'mix'][rnd() * 3 | 0];
    return { key, player, course, remix, twist, title: 'Daily race', rivals: ids.slice(0, 11) };
  }
  return { list, versions, build, pool, TWISTS, daily, seeded };
})();
