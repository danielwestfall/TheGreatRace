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
  // Places that are only in custom races, with ground of their own: ice, and hills to run up and down.
  const PLACES = [
    { id: 'cn-harbin', mech: 'ice', bg: 'cnHarbin', name: 'The ice city of Harbin', place: 'Harbin, Heilongjiang', len: 3900,
      fact: 'The ice for Harbin\u2019s palaces and towers is sawn from the frozen Songhua River, in blocks two to three feet thick.', about: 'Harbin is in China\u2019s far north-east, where the winters are long and very cold. Its ice lantern shows began in 1963. Today, from late December to late February, whole streets of palaces and towers are built from river ice and lit from inside in every colour.',
      see: ['Ice palaces glowing after dark', 'Blocks of ice being sawn from the river', 'The green dome of Saint Sophia Cathedral'], stage: 'Slide down the great ice hills and fly off the ramps. Jump the ice blocks, the thin ice and any snowball that chases you.',
      story: 'The river has frozen as hard as stone, and towers of ice glow in every colour. It is fast out here, and very slippery!' },
    { id: 'cn-danxia', mech: 'hills', bg: 'cnDanxia', name: 'The rainbow hills of Zhangye', place: 'Zhangye, Gansu', len: 3400,
      fact: 'The stripes are layers of sandstone and siltstone. Iron and other minerals colour them red, yellow and green.', about: 'These striped hills stand near the Qilian mountains in north-west China. Layers of sand and mud slowly turned to stone, one on top of another. Then the land was pushed up and folded, and wind and rain wore it into hills that show every layer.',
      see: ['Red, orange and yellow stripes running over the hills', 'Colours that change with the light', 'Wooden walkways up to the viewpoints'], stage: 'Run up and over the striped hills. Jump at the gold arrows, land on the way down to speed up, and leap the rolling rocks, even the ones behind you.',
      story: 'The path climbs over hills striped like a rainbow. Slow going up, and then... whee, all the way down!' },
    { id: 'cn-mingsha', mech: 'dunes', bg: 'cnMingsha', name: 'The singing sands of Dunhuang', place: 'Dunhuang, Gansu', len: 3000,
      fact: 'The name of these dunes, Mingsha, means "singing sand". They hum and drum when the wind blows, and scientists still discuss exactly why.', about: 'Dunhuang was a resting place for travellers on the Silk Road. Tall dunes rise beside the town, and between them lies Crescent Lake, a small spring-fed lake shaped like a new moon. The Mogao Caves, full of Buddhist paintings, are not far away.',
      see: ['Crescent Lake and its pavilion among the dunes', 'Lines of camels crossing the sand', 'The painted Mogao Caves nearby'], stage: 'Climb the long side of each dune, then fly down the steep side. When the sand blows, stay on the ground.',
      story: 'The dunes are humming! Climb the long side, leap from the top, and let the sand carry you down.' },
    { id: 'cn-huashan', mech: 'mountain', bg: 'cnHuashan', name: 'The cliffs of Mount Hua', place: 'Huayin, Shaanxi', len: 6700,
      fact: 'The plank walk on Mount Hua is only about 30 centimetres (1 foot) wide in places, with a sheer drop below. Real climbers wear a safety harness.', about: 'Mount Hua, or Huashan, stands about 120 kilometres east of Xi\u2019an. It has five peaks, and the highest, South Peak, is about 2,155 metres tall. For centuries people have climbed it on steps cut into the rock, holding on to chains. There are temples on its slopes and peaks.',
      see: ['Steep stone steps with chains to hold', 'Planks fixed to the side of a cliff', 'Pine trees growing out of bare rock'], stage: 'Jump up the ledges at the gold arrows. Take the quick planks or the path below: both have the same gifts. Then race down the far side ahead of an avalanche.',
      story: 'Up and up, on steps cut into the rock, until the clouds are below your feet. And then there is only one way down...' },
    { id: 'cn-zigong', mech: 'city', era: 'lantern', bg: 'cnLantern', name: 'The lantern streets of Zigong', place: 'Zigong, Sichuan', len: 4000,
      fact: 'For the 2026 lantern festival, Zigong\u2019s makers built a lion-like beast from 100 kilograms of straw and a phoenix from 15,000 red chillies.', about: 'Zigong, in Sichuan, grew rich from its salt wells. People there have shown lanterns for the Spring Festival since the Tang dynasty, more than a thousand years ago. Dinosaur bones have been found nearby too, so many of today\u2019s giant lanterns are dinosaurs.',
      see: ['Dinosaurs as tall as houses, glowing from inside', 'Silk stretched over wire frames', 'Whole streets lit up for the Spring Festival'], stage: 'Jump onto a stall or bounce off an awning to run along the rooftops, or stay in the street. Both paths have the same gifts. Watch for runaway carts and sleeping cats.',
      story: 'Every roof and doorway is hung with lights, and a dinosaur glows above the houses. Will you run along the rooftops, or through the market below?' }
  ];
  // One city after another, each older than the last. A round gate leads from one to the next.
  const ERAS = [
    { id: 'time-shanghai', mech: 'city', era: 'modern', gate: true, bg: 'eraModernCity', name: 'Shanghai today', place: 'Shanghai, today', len: 2700,
      fact: 'Shanghai Tower is 632 metres tall and has 127 floors above the ground. It is the tallest building in China.', about: 'Shanghai is one of the biggest cities in the world. On one side of its river stand the old stone buildings of the Bund. On the other side, in Pudong, stand some of the tallest towers on Earth. Metro trains carry people under the streets and over them.',
      see: ['Shanghai Tower, which twists as it rises', 'The round pink balls of the Oriental Pearl Tower', 'Trains on bridges above the street'], stage: 'Hop onto a van, then up onto the trains, or stay in the street. The trains are the quickest way, and both paths have the same gifts. Watch out for delivery robots.',
      story: 'What if the Great Race were run today? The animals line up under the towers, and a train rushes by overhead. Up ahead, a round gate opens, and the years begin to turn back...' },
    { id: 'time-bund', mech: 'city', era: 'old', gate: true, bg: 'eraOldCity', name: 'Shanghai in the 1930s', place: 'Shanghai, the 1930s', len: 2700,
      fact: 'Shanghai\u2019s first electric tram line opened in 1908, and ran from Jing\u2019an Temple to the Bund. The last tram on the old lines ran in 1975.', about: 'In the 1930s Shanghai was already a busy, modern port. Trams rolled along the streets, neon signs glowed over the shops, and grand stone banks and hotels looked out over the river.',
      see: ['Trams waiting at their stops', 'Neon signs over the shops', 'Clock towers and domes along the river'], stage: 'Climb the crates to the tram roofs, or weave through the street. Jump the suitcases and the runaway rickshaws.',
      story: 'What if the animals had come by tram? Bells ring, neon flickers, and somebody has left their suitcases all over the road.' },
    { id: 'time-kaifeng', mech: 'city', era: 'song', gate: true, bg: 'eraSong', name: 'Kaifeng, the river city', place: 'Kaifeng, about 900 years ago', len: 2700,
      fact: 'The Rainbow Bridge in Kaifeng crossed the river in one great wooden arch, with no posts in the water, so boats could pass underneath.', about: 'Kaifeng was the capital of the Northern Song dynasty and one of the largest cities in the world. A famous painted scroll, Along the River During the Qingming Festival, shows its shops, boats, bridge and crowds. It is said that some shops stayed open all night.',
      see: ['The great wooden Rainbow Bridge', 'Boats on the river beside the shops', 'Cloth signs hanging over the doors'], stage: 'Run along the shop roofs, or through the busy street below. Then run up the bridge and leap from the top.',
      story: 'What if you could step inside an old painting? Here are the willows, the boats and the bridge, and a street full of things to jump over.' },
    { id: 'time-changan', mech: 'city', era: 'tang', gate: true, bg: 'eraTangCity', name: 'Chang\u2019an, city of a million', place: 'Chang\u2019an (now Xi\u2019an), about 1,250 years ago', len: 2700,
      fact: 'In the 700s about a million people lived inside the walls of Chang\u2019an. It was one of the biggest cities in the world.', about: 'Chang\u2019an was the capital of the Tang dynasty, at the eastern end of the Silk Road. Straight avenues divided it into blocks, each with its own wall, and traders from many lands came to its two great markets. Most nights everyone had to stay inside their block, but for the Lantern Festival people could stay out for three nights.',
      see: ['A tall brick pagoda', 'Bales of silk for the Silk Road', 'Trees behind the walls of the blocks'], stage: 'Leap along the tiled roofs, or dodge the bales of silk and the carts in the avenue.',
      story: 'What if you were a trader on the Silk Road? After months in the desert, you walk through the gate, and there is a city of a million people.' },
    { id: 'time-zhengzhou', mech: 'city', era: 'shang', gate: true, bg: 'eraShang', name: 'The walled town at Zhengzhou', place: 'Zhengzhou, about 3,500 years ago', len: 2700,
      fact: 'The inner wall of this town was almost 7 kilometres long. People built it by pounding earth into thin layers, one on top of another.', about: 'In the time of the Shang dynasty a great walled town stood where the city of Zhengzhou is today. Its workshops made pottery, bone tools and heavy bronze vessels. The builders pounded each layer of the wall until it was hard, and each layer was only about as thick as a hand is wide.',
      see: ['Walls of pounded earth, layer on layer', 'Smoke from the bronze workshops', 'Halls with thick thatched roofs'], stage: 'Run along the earth walls, or down among the workshops. Jump the bronze vessels and the runaway chariots.',
      story: 'What if there had been a race this long ago? No trains, no trams, no lanterns of silk. Only earth walls, bronze, and the sound of paws.' }
  ];
  const MOST = 8; // places in one race, before the finish
  // Every place a custom race can go through, in groups. A course's last stage is its finish, so it is not in the list.
  const places = () => [{ id: 'new', name: 'New places', list: PLACES }, { id: 'time', name: 'Cities through time', list: ERAS }, ...TELLINGS.map(t => ({ id: t.id, name: short(t), list: t.data.regions.slice(0, -1) }))];
  const placeById = id => { for (const g of places()) { const r = g.list.find(r => r.id === id); if (r) return r; } return null; };
  // Course remixes: keep the course, shuffle its stages, mix in stages from every telling, or pick the places yourself. The last stage (the finish) always stays.
  function regionsFor(C, remix, rnd, stages) {
    const regs = C.data.regions.slice(), fin = regs.pop();
    if (remix === 'pick') { const mine = [...new Set(stages || [])].map(placeById).filter(Boolean).slice(0, MOST); if (mine.length) return [...mine, fin]; }
    if (remix === 'shuffle') { const orig = regs.map(r => r.id).join(); for (let i = regs.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [regs[i], regs[j]] = [regs[j], regs[i]]; } if (regs.map(r => r.id).join() === orig) regs.push(regs.shift()); }
    if (remix === 'mix') {
      const others = TELLINGS.flatMap(t => t.data.regions.slice(0, -1).map(r => ({ r, t: t.id })));
      const out = [], used = new Set();
      while (out.length < 5 && others.length) { const k = rnd() * others.length | 0, e = others.splice(k, 1)[0]; if (used.has(e.t) && used.size < TELLINGS.length - 1) continue; used.add(e.t); out.push(e.r); }
      return [...out, fin];
    }
    return [...regs, fin];
  }
  const storyOf = id => { const N = [...PLACES, ...ERAS].find(r => r.id === id); if (N) return { all: N.story }; for (const t of TELLINGS) { const v = t.data.story && t.data.story[id]; if (v) return v; } return null; };
  // Build a telling for one race. cfg: { player, rivals: [ids], course: telling id, remix, twist, rng }
  function build(cfg) {
    const P = pool(), C = TELLINGS.find(t => t.id === cfg.course) || TELLINGS[0], rnd = cfg.rng || Math.random;
    const regions = regionsFor(C, cfg.remix || 'none', rnd, cfg.stages);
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
  return { PLACES, ERAS, MOST, places, placeById, list, versions, build, pool, TWISTS, daily, seeded };
})();
