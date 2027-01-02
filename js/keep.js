// Everything the game keeps in this browser goes through here.
// Saved data can be damaged, come from a link or a file someone else made, or be changed by another open tab. So:
//   - only known names (tellings, animals, places, charms, games) and sensible numbers are ever taken in;
//   - each kind of data is a "box" that takes in what another tab saved before it writes its own copy;
//   - a write that fails is reported once (KEEP.onFail), never lost in silence.
const KEEP = (() => {
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), str = v => JSON.stringify(v);
  const num = (lo, hi) => v => typeof v === 'number' && v >= lo && v <= hi, int = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi;
  // ---- the names we know
  const LOOKS = ['coin', 'lantern', 'blossom', 'bell'], TID = new Set(TELLINGS.map(t => t.id)), RID = new Set([...TELLINGS.flatMap(t => t.data.regions.map(r => r.id)), ...CUSTOM.NEW.map(r => r.id)]);
  const AID = new Set(['cat', ...TELLINGS.flatMap(t => [...t.data.animals, t.extra, t.data.cat].filter(Boolean).map(a => a.id))]);
  const any = s => '(?:' + [...s].join('|') + ')', A = any(AID), T = any(TID), R = any(RID);
  const COURSE = '(?:(?:' + T + '|c:(?:jp-chase|' + T + '(?::' + R + '(?:-' + R + '){0,11})?(?:~(?:' + Object.keys(CUSTOM.TWISTS).join('|') + '))?))(?:\\^(?:' + Object.keys(CUSTOM.SKIES).join('|') + '))?)'; // the course a race was run on, custom courses too, and its weather
  const is = re => { const x = new RegExp('^(?:' + re + ')$'); return k => k.length < 240 && x.test(k); };
  const K = { animal: k => AID.has(k), tell: k => TID.has(k), run: is('(?:(?:custom|' + T + '):)?' + A), course: is(COURSE), trial: is('t:' + COURSE + ':' + R + ':' + A), award: k => EVENTS.AWARDS.some(a => a.id === k), ghost: is('(?:' + COURSE + '|t:' + COURSE + ':' + R + '):' + A), day };
  function day(k) { if (!/^20\d{6}$/.test(k)) return false; const y = +k.slice(0, 4), m = +k.slice(4, 6), d = +k.slice(6), t = new Date(y, m - 1, d); return y > 2024 && t.getMonth() === m - 1 && t.getDate() === d && t - Date.now() < 2 * 864e5; }
  // One list of results. strict (for save links): a wrong value or too many of them refuses the whole link. Unknown names are left out.
  function list(o, key, val, strict, max = 3000) {
    const out = {}; if (o == null) return out; if (!isObj(o)) { if (strict) throw new Error('bad list'); return out; }
    let n = 0; for (const k of Object.keys(o)) { if (++n > max) { if (strict) throw new Error('too many'); break; } if (!key(k) || o[k] == null) continue; if (val(o[k])) out[k] = o[k]; else if (strict) throw new Error('bad value'); }
    return out;
  }
  const names = (v, known, strict) => { if (v == null) return []; if (!Array.isArray(v) || (strict && (v.length > 500 || v.some(x => typeof x !== 'string')))) { if (strict) throw new Error('bad names'); return []; } return [...new Set(v.filter(x => known(x)))]; };
  const place = int(1, 20), secs = num(3, 1e5), nyMax = t => ((typeof NEWYEAR !== 'undefined' && NEWYEAR[t] && NEWYEAR[t].items) || []).length;
  function progress(o, strict) {
    if (!isObj(o)) { if (strict) throw new Error('not progress'); o = {}; }
    const looks = {}; for (const [k, v] of Object.entries(list(o.looks, K.animal, v => !strict || Array.isArray(v), strict))) looks[k] = names(v, x => LOOKS.includes(x), strict);
    const ny = list(o.ny, K.tell, int(0, 99), strict); for (const k in ny) ny[k] = Math.min(ny[k], nyMax(k));
    const p = { done: list(o.done, K.run, place, strict), cards: names(o.cards, x => RID.has(x), strict), stars: list(o.stars, K.run, int(0, 7), strict), looks, look: list(o.look, K.animal, v => v === '' || LOOKS.includes(v), strict), ny,
      daily: list(o.daily, K.day, place, strict), trials: list(o.trials, K.trial, secs, strict), relay: list(o.relay, K.course, place, strict, 1000), awards: list(o.awards, K.award, int(1, 3), strict, 200) };
    if (TID.has(o.picked)) p.picked = o.picked; return p;
  }
  // ---- the New Year games: what each one keeps. LOW: the lowest number is the best. COUNT: a running total. BITS: a set, one bit for each thing in it.
  const BEST = { riddles: int(0, 12), lion: num(0, 1e5), raft: num(0, 1e5), river: num(3, 1e5), stones: int(0, 3), rain: num(0, 160), swim: num(0, 1e5), postcard: int(0, 1e5), quiz: int(0, 10), lanterns: int(0, 1e6), run: int(0, 1e6), lanternsky: int(0, 1e6), lohei: int(0, 88) }, LUCK = /^(?:easy|normal|hard|c_(?:fu|fish|bats|knot|eight|coins|lion|peach)|s_(?:walk|tiger|rabbit|rooster|goat|monkey|dog|pig|rat|ox|dragon|snake|horse))$/, total = int(0, 1e5);
  const DISH = ['jiaozi', 'banhchung', 'tteokguk', 'buuz', 'kozhe'], GAME_IDS = ['yut', 'shagai', 'kitchen', 'spot', 'badluck', 'packraft', 'niangate', 'niantowers', 'jadegate', 'decorate', 'raise', 'papercut', 'crackers', ...Object.keys(BEST)];
  const LOW = (g, k) => g === 'kitchen' || (g === 'river' && k === 'best'), COUNT = (g, k) => g === 'yut' || g === 'shagai' || (g === 'postcard' && k === 'best'), BITS = (g, k) => (g === 'jadegate' && k[0] === 'x') || (g === 'lion' && k === 'm');
  function mini(o, strict) {
    if (o == null) return {}; if (!isObj(o)) { if (strict) throw new Error('not games'); return {}; }
    const out = {}, put = (g, key, val) => { if (o[g] == null) return; if (strict || isObj(o[g])) { const v = list(o[g], key, val, strict, 100); if (Object.keys(v).length) out[g] = v; } };
    put('seen', k => GAME_IDS.includes(k), int(0, 1)); put('kitchen', k => DISH.includes(k), int(1, 99)); put('shagai', k => k === 'w', total); put('yut', k => k === 'w' || k === 'p', total);
    if (out.yut) { const y = out.yut; y.w = y.w || 0; y.p = y.p || 0; if (y.w > y.p) { if (strict) throw new Error('more wins than games'); y.w = y.p; } }
    for (const g of Object.keys(BEST)) if (g !== 'run' && g !== 'lanternsky' && g !== 'lion' && g !== 'riddles') put(g, k => k === 'best', BEST[g]);
    put('riddles', k => k === 'best' || k === 'dd', num(0, 1e8)); if (out.riddles && out.riddles.best > 12) { if (strict) throw new Error('bad value'); delete out.riddles.best; } // dd: the day of the last daily riddle and the days in a row
    put('lion', k => /^(?:best|dd|db|u|c|m|g)$/.test(k), num(0, 1e12)); if (out.lion) for (const [k, top] of [['best', 1e5], ['dd', 1e8], ['db', 1e11], ['u', 999], ['c', 5], ['m', 63], ['g', 1]]) if (out.lion[k] > top) { if (strict) throw new Error('bad value'); delete out.lion[k]; } // dd: the day of the last daily drumming and the days in a row, db: that day and its best score (js/minigames.js)
    put('run', k => k === 'best' || /^m-(rat|ox|tiger|rabbit|dragon|snake|horse|goat|monkey|rooster|dog|pig)$/.test(k) || /^h-(tap|hold|lift|climb|vine|flap|woof|bridge|flop|ride|ferry|charge|pounce|rocks|fly|burrow|hoof|gallop|gap|spring|log|wind|lanterns|drum|poles|dragon)$/.test(k), BEST.run); // m-: the best run of each animal, h-: help that has been shown
    put('lanternsky', k => k === 'best' || /^m-[0-5]$/.test(k) || /^h-(steer|spark|roof|pine|rope|friend|wind|geese|cloud|burst|star|dragon)$/.test(k), BEST.lanternsky); // m-: the best from each starting place, h-: help that has been shown
    put('badluck', k => LUCK.test(k), int(1, 6)); // how far on each level, charms had, help seen (js/badluck.js)
    put('packraft', k => /^(?:(?:help|own)[0-7]|f_(?:rat|raft|snake|rabbit|dog|pig)|s_(?:[1-6]|sit))$/.test(k), int(1, 3)); // stars for each crossing, story moments found, help seen (js/packraft.js)
    put('niangate', k => /^(?:(?:easy|normal|hard)[0-7]|s_(?:guide|gong|cracker|ate))$/.test(k), int(1, 3)); // stars for each night on each level, help seen (js/niangate.js)
    put('papercut', k => k === 'best' || /^(?:w(?:\d|1[01])|s_(?:drag|clear|old|fold|moon|wind|cat))$/.test(k), int(1, 999)); if (out.papercut) for (const k of Object.keys(out.papercut)) if (k !== 'best' && out.papercut[k] > 3) { if (strict) throw new Error('more than three stars'); out.papercut[k] = 3; } // stars for each window, pictures lit in Cat's window, help seen (js/papercut.js)
    put('crackers', k => /^(?:[0-5]-[0-3]|s_[0-5])$/.test(k), int(1, 3)); // stars for each street, practices done (js/crackers.js)
    put('jadegate', k => /^(?:(?:help|own)[0-7]|s_[1-6]|x_(?:rat|ox|tiger|rabbit|dragon|snake|horse|goat|monkey|rooster|dog|pig))$/.test(k), int(1, 63)); // stars for each queue, help seen, and the excuses heard from each animal, one bit for each (js/jadegate.js)
    if (out.jadegate) for (const k in out.jadegate) if (!BITS('jadegate', k) && out.jadegate[k] > 3) { if (strict) throw new Error('bad value'); delete out.jadegate[k]; }
    put('niantowers', k => /^(?:(?:help|own)[0-7]|s_(?:pull|monkey|rooster|horse|rabbit|ox))$/.test(k), int(1, 3)); // stars for each tower with help and without, help seen (js/niantowers.js)
    put('spot', k => k === 'best' || TID.has(k), int(0, 99)); if (out.spot) count(out.spot);
    { const p = pet(o.pet, strict); if (p) out.pet = p; }
    if (!strict) { const c = card(o.card); if (c) out.card = c; } // a postcard can hold names, so it is never taken from a link
    return out;
  }
  const count = d => { d.best = Object.keys(d).filter(x => x !== 'best').length; };
  function card(c) {
    if (!isObj(c) || !Array.isArray(c.items)) return null; const t = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', xy = num(-1e4, 1e4), word = v => typeof v === 'string' && /^[a-z]{1,12}$/.test(v);
    return { bg: word(c.bg) ? c.bg : 'red', greet: int(0, 99)(c.greet) ? c.greet : 1, to: t(c.to, 30), from: t(c.from, 30), line: t(c.line, 70),
      items: c.items.filter(i => isObj(i) && (i.t === 'a' ? AID.has(i.k) : i.t === 's' && word(i.k)) && xy(i.x) && xy(i.y) && num(.1, 20)(i.s)).slice(0, 500).map(i => ({ t: i.t, k: i.k, x: i.x, y: i.y, s: i.s, f: i.f ? 1 : 0 })) };
  }
  // ---- the home in Ready for New Year (js/decorate-rules.js). It is one thing: of two copies the later one is kept, never a mix.
  const homes = o => DECOR.clean(o), newHome = (n, w) => str(n) === str(w) ? null : n, joinHome = (a, b, tab) => Object.assign({}, !b || !b.host ? a : tab ? b : DECOR.newer(a, b));
  // ---- the animal being raised (js/raise.js). c: the charms, as four running totals each: made, made golden, used, used golden. now: the animal and its day. album: the grown-up ones.
  // A name that was typed in is never put in a link or a file, and never taken from a link: there, a name is its place in PET.NAMES.
  const PET = { STEPS: ['morning', 'food', 'play', 'care', 'bed', 'night'], KINDS: ['strong', 'quick', 'lucky'], FOODS: ['dumplings', 'noodles', 'oranges', 'niangao', 'rolls', 'tangyuan'], CHARMS: ['lion', 'coins', 'knot', 'bats', 'fish', 'fu'], LOOKS: ['bell', 'lantern', 'blossom', 'coin'], ALBUM: 60,
    NAMES: { rat: ['Pip', 'Sesame', 'Button'], ox: ['Bao', 'Clover', 'Biscuit'], tiger: ['Stripe', 'Mango', 'Ember'], rabbit: ['Mochi', 'Moon', 'Tofu'], dragon: ['Puff', 'Ruby', 'Cloud'], snake: ['Noodle', 'Jade', 'Wiggle'], horse: ['Maple', 'Comet', 'Star'], goat: ['Dandelion', 'Cotton', 'Pepper'], monkey: ['Peanut', 'Peach', 'Kiki'], rooster: ['Sunny', 'Popcorn', 'Corn'], dog: ['Lucky', 'Bean', 'Toast'], pig: ['Dumpling', 'Plum', 'Acorn'] } };
  function pet(o, strict) {
    if (o == null) return null; const bad = () => { if (strict) throw new Error('not an animal'); return null; }; if (!isObj(o)) return bad();
    const own = (k, t) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k), day = int(1, 1e5), when = int(0, 9e15), of = (l, v, no) => l.includes(v) ? v : no, bit = v => v === 1 ? 1 : 0, amount = v => int(0, 1e5)(v) ? v : 0;
    const who = x => isObj(x) && own(x.animal, PET.NAMES) && when(x.uid), called = x => { const L = PET.NAMES[x.animal], n = !strict && typeof x.name === 'string' ? x.name.trim().slice(0, 12) : ''; return n || L[int(0, 2)(x.nm) ? x.nm : 0]; };
    const p = { c: {} }; if (o.c != null && !isObj(o.c)) return bad();
    for (const k of PET.CHARMS) { const v = (o.c || {})[k]; if (v == null) continue; if (!Array.isArray(v) || v.length !== 4 || !v.every(int(0, 1e5))) { if (strict) return bad(); continue; } if (v[0] + v[1]) p.c[k] = [v[0], v[1], Math.min(v[0], v[2]), Math.min(v[1], v[3])]; }
    if (o.album != null && !Array.isArray(o.album)) return bad(); const met = new Set(); p.album = (o.album || []).filter(a => who(a) && !met.has(a.uid) && met.add(a.uid)).slice(-PET.ALBUM).map(a => ({ uid: a.uid, animal: a.animal, name: called(a), look: of(PET.LOOKS, a.look, 'bell') }));
    const n = o.now; if (n != null) { if (!who(n) || !day(n.day) || !PET.STEPS.includes(n.step)) { if (strict) return bad(); } else {
      const h = isObj(n.hearts) ? n.hearts : {}, t = isObj(n.tally) ? n.tally : {}, s = p.now = { uid: n.uid, animal: n.animal, name: called(n), day: n.day, step: n.step, done: int(0, 1e6)(n.done) ? n.done : 0, look: n.day >= 8 ? of(PET.LOOKS, n.look, null) : null, cat: bit(n.cat), raced: bit(n.raced), hearts: { food: bit(h.food), play: bit(h.play), care: bit(h.care) }, tally: {}, seen: {}, food: of(PET.KINDS, n.food, null), play: of(PET.KINDS, n.play, null), ate: of(PET.FOODS, n.ate, null), wish: of(PET.FOODS, n.wish, null), menu: Array.isArray(n.menu) && n.menu.length === 3 && n.menu.every(k => PET.FOODS.includes(k)) ? n.menu.slice() : null };
      for (const k of PET.KINDS) s.tally[k] = amount(t[k]); if (isObj(n.seen)) for (const k of Object.keys(n.seen)) if (/^(?:(?:kick|hide|drum)[0-2]|present)$/.test(k)) s.seen[k] = 1; if (!s.menu || !s.menu.includes(s.wish)) s.wish = s.menu = null;
      if (!s.food && PET.STEPS.indexOf(s.step) > 1) s.food = 'lucky'; if (!s.play && PET.STEPS.indexOf(s.step) > 2) s.play = 'quick'; } } // what a damaged save lost is filled in, so that the animal is never lost
    return p.now || p.album.length || Object.keys(p.c).length ? p : null;
  }
  const petRank = n => n.day * 20 + PET.STEPS.indexOf(n.step) * 2 + n.raced + (n.wish ? .5 : 0) + n.hearts.care * .1;
  // Two copies: the most of every total, all the grown-up animals, and the one that is further along. Another animal takes this one's place only if it was picked in this browser, or if this one is grown up.
  function joinPet(a, b, tab) {
    if (!a || !b) return a || b; const o = { c: {}, album: a.album.concat(b.album.filter(x => !a.album.some(y => y.uid === x.uid))).slice(-PET.ALBUM) };
    for (const k of PET.CHARMS) if (a.c[k] || b.c[k]) o.c[k] = [0, 1, 2, 3].map(i => Math.max((a.c[k] || [])[i] || 0, (b.c[k] || [])[i] || 0));
    const x = a.now, y = b.now, n = !x || !y ? x || y : x.uid !== y.uid ? (tab || (x.raced && y.uid > x.uid) ? y : x) : petRank(y) > petRank(x) || (tab && petRank(y) === petRank(x)) ? Object.assign({}, y, { name: x.name }) : x; if (n) o.now = n; return o;
  }
  const petLink = p => { const f = x => { const o = Object.assign({}, x), i = PET.NAMES[x.animal].indexOf(x.name); delete o.name; if (i > 0) o.nm = i; for (const k in o) if (o[k] === null || o[k] === 0) delete o[k]; return o; }; return p && Object.assign({ c: p.c }, p.album.length && { album: p.album.map(f) }, p.now && { now: f(p.now) }); };
  // The game data as it goes into a link or a file. A postcard can hold names, so it stays here.
  const forLink = m => { const o = Object.assign({}, m); delete o.card; if (o.pet) o.pet = petLink(o.pet); return o; };

  // ---- ghosts (recordings of your best runs) and the element chosen for each animal
  const trail = p => Array.isArray(p) && p.length >= 20 && p.length <= 40000 && p.length % 2 === 0 && p.every(Number.isFinite);
  function ghosts(o) { const g = list(o, K.ghost, v => isObj(v) && secs(v.t) && trail(v.p), false, 200), out = {}; for (const k in g) out[k] = { t: g[k].t, p: g[k].p, at: Number.isFinite(g[k].at) ? g[k].at : 0 }; return out; }
  const elements = o => list(o, K.animal, v => typeof v === 'string' && Object.keys(ELEMENTS).includes(v));

  // ---- putting two copies together. b is what was just done in this tab (tab = true: totals are added), or a save link (the best of both).
  const low = (a, b, max = Infinity) => { const o = Object.assign({}, a); let n = Object.keys(o).length; for (const k in b) if (k in o) o[k] = Math.min(o[k], b[k]); else if (n++ < max) o[k] = b[k]; return o; };
  function joinProgress(a, b, tab) {
    const stars = Object.assign({}, a.stars), looks = Object.assign({}, a.looks), ny = Object.assign({}, a.ny);
    for (const k in b.stars) stars[k] = (stars[k] || 0) | b.stars[k]; for (const k in b.looks) looks[k] = [...new Set([...(looks[k] || []), ...b.looks[k]])];
    for (const k in b.ny) ny[k] = Math.min(nyMax(k), tab ? (ny[k] || 0) + b.ny[k] : Math.max(ny[k] || 0, b.ny[k]));
    const o = { done: low(a.done, b.done), cards: [...new Set([...a.cards, ...b.cards])], stars, looks, look: tab ? Object.assign({}, a.look, b.look) : Object.assign({}, b.look, a.look), ny, daily: low(a.daily, b.daily), trials: low(a.trials, b.trials, 3000), relay: low(a.relay, b.relay, 1000), awards: low(a.awards, b.awards) };
    const p = tab ? b.picked || a.picked : a.picked; if (p) o.picked = p; return o;
  }
  function joinMini(a, b, tab) {
    const o = Object.assign({}, a);
    for (const g in b) { if (g === 'card') { o.card = b.card; continue; } if (g === 'pet') { o.pet = joinPet(o.pet, b.pet, tab); continue; } const d = o[g] = Object.assign({}, o[g]);
      for (const k in b[g]) { const v = b[g][k], h = k in d; d[k] = !h ? v : COUNT(g, k) && tab ? d[k] + v : LOW(g, k) ? Math.min(d[k], v) : BITS(g, k) ? d[k] | v : Math.max(d[k], v); }
      if (g === 'spot') count(d); if (g === 'yut') { d.w = d.w || 0; d.p = Math.max(d.p || 0, d.w); } }
    return o;
  }
  // What this tab has done since it last matched the stored copy.
  const fresh = (now, was) => Object.fromEntries(Object.entries(now || {}).filter(([k, v]) => str(v) !== str((was || {})[k])));
  const more = (now, was, f) => { const o = fresh(now, was); for (const k in o) o[k] = f(o[k], (was || {})[k] || 0); return o; };
  const newProgress = (n, w) => ({ done: fresh(n.done, w.done), cards: n.cards.filter(c => !w.cards.includes(c)), stars: more(n.stars, w.stars, (a, b) => a & ~b), looks: Object.fromEntries(Object.entries(fresh(n.looks, w.looks)).map(([k, v]) => [k, v.filter(x => !(w.looks[k] || []).includes(x))])), look: fresh(n.look, w.look),
    ny: more(n.ny, w.ny, (a, b) => Math.max(0, a - b)), daily: fresh(n.daily, w.daily), trials: fresh(n.trials, w.trials), relay: fresh(n.relay, w.relay), awards: fresh(n.awards, w.awards), picked: n.picked !== w.picked ? n.picked : undefined });
  const newMini = (n, w) => { const o = {}; for (const g in n) { if (str(n[g]) === str(w[g])) continue; if (g === 'card' || g === 'pet') { o[g] = n[g]; continue; } o[g] = fresh(n[g], w[g]); for (const k in o[g]) if (COUNT(g, k)) o[g][k] = Math.max(0, o[g][k] - ((w[g] || {})[k] || 0)); } return o; };
  const joinGhosts = (a, b) => { const o = Object.assign({}, a); for (const k in b) if (!o[k] || b[k].t < o[k].t) o[k] = b[k]; return o; };

  // ---- the boxes
  const parse = s => { try { return s == null ? null : JSON.parse(s); } catch (e) { return null; } };
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return undefined; } }; // undefined: storage is blocked
  const api = { onFail: null, onChange: null,
    stored: () => read('gr-progress') != null, // false if nothing was ever kept, the browser threw it away, or storage is blocked
    runKey: (telling, animal) => telling === 'cn' ? animal : telling + ':' + animal }; // under what name a race is kept. The Chinese telling was the first and has no prefix; saves and links depend on this.
  function box(key, clean, since, join) {
    let last = read(key); if (last === undefined) last = null; const v = clean(parse(last));
    const fill = o => { for (const k of Object.keys(v)) delete v[k]; Object.assign(v, o); };
    // Take in what another tab saved, replaced or deleted. True if there was something new.
    const sync = () => { const raw = read(key); if (raw === undefined || raw === last) return false; const mine = since(v, clean(parse(last))); fill(join(clean(parse(raw)), mine, true)); last = raw; return true; };
    const write = () => { const s = str(v); try { localStorage.setItem(key, s); last = s; return true; } catch (e) { return false; } };
    if (last && last.length > 1e6 && str(v).length < last.length / 2) write(); // a stuffed copy gives its room back at once
    return { key, v, sync, fill, write, save() { sync(); const ok = write(); if (!ok && api.onFail) api.onFail(); return ok; } };
  }
  const B = api.box = { progress: box('gr-progress', progress, newProgress, joinProgress), mini: box('gr-mini', mini, newMini, joinMini), ghosts: box('gr-ghosts', ghosts, fresh, joinGhosts), el: box('gr-el', elements, fresh, (a, b) => Object.assign({}, a, b)), home: box('gr-home', homes, newHome, joinHome) };
  const syncAll = () => { if (Object.values(B).filter(b => b.sync()).length && api.onChange) api.onChange(); };
  addEventListener('storage', e => { if (e.key === null || Object.values(B).some(b => b.key === e.key)) syncAll(); });
  addEventListener('pageshow', syncAll); document.addEventListener('visibilitychange', () => { if (!document.hidden) syncAll(); });

  // ---- save links: check the whole code first, then add it. Throws, with nothing changed, if any part is wrong.
  function addLink(o) {
    if (!isObj(o) || o.v !== 1) throw new Error('unknown save');
    const p = progress({ done: o.d, stars: o.s, cards: o.c, ny: o.n, looks: o.l, look: o.k, daily: o.y, trials: o.t, relay: o.r, awards: o.a }, true), m = mini(o.m, true), h = o.h == null ? null : DECOR.clean(DECOR.unpack(o.h), true);
    B.progress.sync(); B.mini.sync(); if (h) { B.home.sync(); B.home.fill(joinHome(B.home.v, h)); B.home.save(); } B.progress.fill(joinProgress(B.progress.v, p)); B.mini.fill(joinMini(B.mini.v, m)); const ok = B.progress.save(); return B.mini.save() && ok;
  }

  // ---- progress files
  const oneOf = (...a) => v => a.includes(v) ? v : null, flag = oneOf('0', '1'), onOff = oneOf('on', 'off');
  const SET = { 'gr-tell': v => TELLINGS.some(t => t.id === v && t.ready) ? v : null, 'gr-cards': onOff, 'gr-ghost-on': onOff, 'gr-lion-pals': onOff, 'gr-dir': oneOf('ltr', 'rtl'), 'gr-lion-pads': v => /^(?!.*(.).*\1)[cdg]{3}[lr]$/.test(v) ? v : null, 'gr-yang': oneOf('goat', 'sheep', 'ram'), 'gr-theme': oneOf('light', 'dark', 'contrast', 'contrast-dark'), 'gr-muted': flag, 'gr-narrate': flag, 'gr-join': flag, 'gr-level': v => BUILDER.stored(v),
    'gr-a11y': v => { const o = parse(v); return isObj(o) ? str(list(o, k => /^[a-zA-Z]{1,12}$/.test(k), x => typeof x === 'boolean' || Number.isFinite(x), false, 40)) : null; },
    'gr-lang': v => { const o = parse(v); return isObj(o) ? str(list(o, k => ['text', 'second', 'voice', 'draft'].includes(k), x => typeof x === 'boolean' || (typeof x === 'string' && /^[A-Za-z-]{0,12}$/.test(x)), false, 9)) : null; } };
  const CLEAN = { 'gr-progress': progress, 'gr-mini': mini, 'gr-ghosts': ghosts, 'gr-el': elements, 'gr-home': homes };
  api.toFile = () => { syncAll(); const o = { app: 'the-great-race', saved: new Date().toISOString(), data: {} }; for (const b of Object.values(B)) o.data[b.key] = str(b === B.mini ? forLink(b.v) : b.v); for (const k in SET) { const v = read(k); if (v != null) o.data[k] = v; } return str(o); };
  // Reads a file without changing anything: what to store under each key (null: nothing). Throws if it is not one of ours.
  api.fromFile = text => {
    const o = JSON.parse(text); if (!isObj(o) || o.app !== 'the-great-race' || !isObj(o.data)) throw new Error('not ours');
    const has = k => Object.prototype.hasOwnProperty.call(o.data, k), out = {}; if (!Object.keys(CLEAN).some(has)) throw new Error('no progress');
    for (const k in CLEAN) { if (!has(k)) { out[k] = null; continue; } const v = JSON.parse(o.data[k]); if (v !== null && !isObj(v) || k === 'gr-progress' && v === null) throw new Error('damaged'); out[k] = str(CLEAN[k](v)); }
    for (const k in SET) if (has(k) && typeof o.data[k] === 'string') { const v = SET[k](o.data[k]); if (v != null) out[k] = v; }
    return out;
  };
  // Stores all of it or none of it. What gets smaller goes first, to make room for the rest.
  api.replace = out => {
    { const mine = B.mini.v.card, had = B.mini.v.pet, m = parse(out['gr-mini'] || null) || {}; let same = true; if (mine && !m.card) { m.card = mine; same = false; }
      if (had && m.pet) { const own = new Map(had.album.concat(had.now || []).map(x => [x.uid, x.name])); for (const x of m.pet.album.concat(m.pet.now || [])) if (own.has(x.uid)) { x.name = own.get(x.uid); same = false; } } if (!same) out['gr-mini'] = str(m); } // the postcard being made is not in the file, so keep it. The same goes for a name typed for an animal.
    const old = {}; for (const k in out) { old[k] = read(k); if (old[k] === undefined) return false; }
    const size = s => (s || '').length, put = (k, v) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v), did = [];
    try { for (const k of Object.keys(out).sort((a, b) => (size(out[a]) - size(old[a])) - (size(out[b]) - size(old[b])))) { put(k, out[k]); did.push(k); } return true; }
    catch (e) { try { did.forEach(k => localStorage.removeItem(k)); did.forEach(k => put(k, old[k])); } catch (e2) {} return false; }
  };
  // Deletes everything the game stored. False if the browser would not let us.
  api.wipe = () => { let keys; try { keys = Object.keys(localStorage).filter(k => k.startsWith('gr-')); } catch (e) { return true; } // blocked: nothing was ever stored
    try { keys.forEach(k => localStorage.removeItem(k)); localStorage.setItem('gr-progress', '{}'); return true; } /* the empty record tells this and other tabs that deleting was meant (js/savelink.js) */ catch (e) { return false; } };
  return Object.assign(api, { addLink, LOOKS, PET, cleanPet: o => pet(o), forLink });
})();
