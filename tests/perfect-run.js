// Is a perfect run possible on every street, river and journey in js/courses.js, for every animal?
// It plays the real game forward in small steps, keeps the best few dozen moments, and looks for a run with no bump, no fall,
// every gift and the treasure card. Every jump must also work a tenth of a second late, because nobody's thumb is perfect.
//   node tests/perfect-run.js                         every course, 27 animals (slow: about a minute for each course)
//   node tests/perfect-run.js my-kl taipei:rainy      only these
//   MODE=power SKY=rain TWIST=low SEED=3 WHO=ox,cat   use the animal's power and sprint; weather; twist; another race; only these animals
// Needs Playwright (NODE_PATH=$(npm root -g)). Nothing else has to be running.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png' };
// The search has to put the boats and seasons back as they were, so it needs two extra doors into js/lab.js.
const DOORS = 'return { _get: () => [held, nextIn, gustIn, now, blow], _set: a => { [held, nextIn, gustIn, now, blow] = a; }, easy,';

function finder() {
  window.PF = (() => {
  const noop = () => {}, cv = document.createElement('canvas'); let rs = 1; const RND = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
  const NOCOPY = new Set(['r', 'o', 'A', 'regs', 'rivals', 'rule', 'trail', 'labels', 'cfg', 'els', 'flags']);
  function copy(v, M) { if (v === null || typeof v !== 'object') return v; const h = M.get(v); if (h) return h; if (Array.isArray(v)) { const a = []; M.set(v, a); for (let i = 0; i < v.length; i++) a.push(copy(v[i], M)); return a; } const o = {}; M.set(v, o); for (const k in v) o[k] = NOCOPY.has(k) ? v[k] : copy(v[k], M); return o; }
  const snap = S => ({ s: copy(S, new Map()), rs, lab: LAB._get() });
  function load(n) { const S = GAME.state, c = copy(n.s, new Map()); for (const k in S) if (!(k in c)) delete S[k]; Object.assign(S, c); rs = n.rs; LAB._set(n.lab); }
  function begin(r, o) {
    const MR = Math.random; rs = o.seed || 7; Math.random = RND; for (const k of ['fx', 'play']) AUDIO[k] = noop; A11Y.calm = () => true; GAME.opts.cards = false; GAME.opts.sky = o.sky || 'none';
    const T = CUSTOM.build({ player: o.who, rivals: [], course: 'cn', remix: 'pick', twist: o.twist || 'none', stages: ['terraces'], title: 'x' }), P = CUSTOM.placeById(r.place);
    T.data.regions = [{ ...P, ...r, id: r.place, mech: P.mech === 'boats' ? 'boats' : 'street', len: 680 + r.cells.length * 150 }, T.data.regions.at(-1)]; if (P.sky && !o.sky) T.sky = P.sky; TELL.setCustom(T);
    GAME.start({ canvas: cv, id: o.who, mode: 'normal', flags: {}, el: o.el }, { power: noop, sprint: noop, say: noop, end: noop, choice: noop, stage: noop }); GAME.pause(true); const S = GAME.state; S.paused = true; S.phase = 'race'; S.count = 0; S.goT = 0; S.trail = Object.assign([], { push: noop, length: 1e9 });
    const end = S.L.regs[0].x1; S.L.fin = end; for (const k of ['obs', 'items']) S.L[k] = S.L[k].filter(i => i.x < end - 20); S.nItems = S.L.items.filter(i => !i.high && (i.kind === 'env' || i.kind === 'card')).length; S.reg = 0; S.L.regs = [S.L.regs[0], { ...S.L.regs[1], mech: 'none' }]; S.cheerT = 1e9; if (o.mode === 'power') S.trial = 0;
  }
  const frame = () => { const S = GAME.state; S.paused = false; S.toastT = 0; GAME._update(1 / 60); S.parts.length = 0; S.paused = true; };
  const behind = (i, x) => i.x < x - 30;
  function bad(S) { const p = S.p; if (S.bumps) return 'bump'; if (S.washed) return 'washed'; if (S.hits) return 'dust'; if (p.gust) return 'fall'; for (const i of S.L.items) if (!i.got && (i.kind === 'env' || i.kind === 'card') && behind(i, p.x) && (!i.twin || behind(i.twin, p.x))) return 'missed ' + i.kind + ' at ' + Math.round(i.x) + ',' + Math.round(300 - i.y); return ''; }
  function act(a) { GAME.state.paused = false; if (a === 'J') GAME.jump(); if (a === 'P') GAME.power(); if (a === 'S') GAME.sprint(); LAB.hold(a === 'W'); }
  const near = L => { for (const k of ['obs', 'items', 'decks', 'plats', 'springs']) { const x = GAME.state.p.x - 700; if (L[k].length && (L[k][0].x1 ?? L[k][0].x) < x) L[k] = L[k].filter(q => (q.x1 ?? q.x) > x); } };
  const key = S => { const p = S.p; return [Math.round(p.x / 5), Math.round(p.y / 9), Math.round(p.vy / 70), p.ground | 0, p.jumps, p.hop ? 1 : 0, p.lampT > 0 | 0, p.under | 0, p.deck ? 1 : 0, p.cd > 0 | 0, p.abT > 0 | 0, p.sprT > 0 | 0].join(); };
  function run(o) {
    const MR = Math.random; const t0 = performance.now(); let out; try { out = search(o); } finally { Math.random = MR; LAB.hold(false); GAME.stop(); } out.ms = Math.round(performance.now() - t0); return out;
  }
  function search(o) {
    begin(o.region, o); const D = 6, WIN = o.win ?? 6, MAXB = o.beam || 36; let beam = [{ n: snap(GAME.state), path: '', x: 0, stall: 0 }], why = {}, far = 0, last = null;
    for (let t = 0; t < 1500; t++) {
      const next = new Map(); let tried = 0;
      for (const b of beam) {
        load(b.n); const S0 = GAME.state, p0 = S0.p, x0 = p0.x, can = (p0.ground || p0.hop || p0.off || ['rabbit', 'cat', 'vcat', 'tcat', 'rooster', 'hen', 'bird'].includes(o.who) && p0.jumps < 2 || S0.L.sea.length) && !p0.again;
        const acts = ['.']; if (can) acts.push('J'); if (p0.ground && b.stall < 25) acts.push('W'); if (p0.aboard) acts.push('S'); if (o.mode === 'power') { if (p0.cd <= 0) acts.push('P'); if (p0.spr >= 1) acts.push('S'); } else if ((LAB.inSail(S0.L, p0.x) || SEAS.dustNear(S0, p0)) && p0.cd <= 0) acts.push('P');
        for (const a of acts) {
          tried++;
          if (a === 'J' && WIN && p0.ground) { // a person's thumb: a little early and a little late must work too
            let ok = true; for (const late of [0, WIN]) { load(b.n); let S = GAME.state; for (let f = 0; f < late + 40; f++) { if (f === late) act('J'); frame(); if (bad(S)) { ok = false; break; } if (S.p.ground && f > late + 12) break; } if (!ok) break; } if (!ok) { why.window = (why.window || 0) + 1; continue; }
          }
          load(b.n); const S = GAME.state; let w = ''; const at = a === 'J' && WIN ? WIN >> 1 : 0; for (let f = 0; f < D; f++) { if (f === at) act(a); else if (f === 0) act('.'); frame(); w = bad(S); if (w || S.p.fin) break; }
          far = Math.max(far, S.p.x); if (w) { if (S.p.x > far - 200) why[w] = Math.round(S.p.x); continue; }
          if (S.p.fin) return { ok: true, t: +(S.raceT).toFixed(1), path: b.path + a, got: S.got, of: S.nItems, wade: +(S.waded || 0).toFixed(1), faint: +(S.faint || 0).toFixed(1) };
          near(S.L); const k = key(S), h = next.get(k), v = S.p.x - 3 * (S.waded || 0); if (!h || h.v < v) next.set(k, { n: snap(S), path: b.path + a, x: S.p.x, v, stall: a === 'W' ? b.stall + 1 : Math.max(0, b.stall - .1) });
        }
      }
      let list = [...next.values()].sort((a, b) => b.x - a.x); if (!list.length) return { ok: false, far: Math.round(far), cell: Math.floor((far - 420) / 150), why, path: beam[0].path };
      if (list.length > MAXB) { const top = list.slice(0, MAXB * .55), rest = list.slice(MAXB * .55), m = MAXB - top.length; for (let i = 0; i < m; i++) top.push(rest[Math.floor(i * rest.length / m)]); list = top; } beam = list;
    }
    return { ok: false, far: Math.round(far), why: { time: 1 } };
  }
  function flat(o) { const MR = Math.random; let S; try { begin(o.region, { who: 'ox', ...o }); S = GAME.state; const L = S.L, xs = [...L.obs.map(q => q.x), ...L.gaps.map(q => q.x0), ...L.springs.map(q => q.x), ...L.decks.flatMap(q => q.kind === 'float' ? [q.x0] : [q.x0, q.x1]), ...L.plats.map(q => q.x), ...(L.lamps || []).map(q => q.x), ...L.hills.flatMap(q => [q.x0, q.x1]), ...L.sea.flatMap(q => [q.x0, q.x1]), ...L.breakers.map(q => q.x)].sort((a, b) => a - b); let g = 0, at = 0, was = 350; for (const x of [...xs, L.fin - 150]) { if (x - was > g) { g = x - was; at = was; } was = Math.max(was, x); } return { gap: Math.round(g), at: Math.round(at), n: xs.length, obs: L.obs.length, gifts: S.nItems, card: L.items.some(i => i.kind === 'card') }; } finally { Math.random = MR; GAME.stop(); } }
  return { run, flat, frame, begin, bad };
})();
}

(async () => {
  const E = process.env, b = await chromium.launch(), only = process.argv.slice(2);
  const open = async () => {
    const p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.message));
    await p.route('http://race.test/**', r => { const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname)); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); let body = fs.readFileSync(f); if (/js.lab\.js$/.test(f)) { body = String(body); if (!body.includes('return { easy,')) throw new Error('js/lab.js has changed: update DOORS'); body = body.replace('return { easy,', DOORS); } r.fulfill({ body, contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); });
    await p.goto('http://race.test/index.html#home'); await p.waitForFunction(() => typeof LAB !== 'undefined' && typeof CUSTOM !== 'undefined'); await p.waitForTimeout(500); await p.evaluate('(' + finder + ')()'); return p;
  };
  const p0 = await open(), jobs = (await p0.evaluate(() => [...[...CUSTOM.CITIES, ...CUSTOM.BOATS].flatMap(c => Object.entries(COURSES.of(c.id)).flatMap(([s, maps]) => maps.map((m, i) => [c.id + ':' + s + ':' + i, c.id, s, m]))), ...COURSES.RUNS.flatMap(r => r.legs.map((l, i) => ['journey-' + r.id + ':' + l[0] + ':' + i, ...l]))])).filter(j => !only.length || only.some(o => (j[0] + ':').startsWith(o + ':'))); await p0.close();
  let next = 0, bad = 0; const T = Date.now();
  await Promise.all([...Array(+E.N || 3)].map(async () => { while (next < jobs.length) {
    const [name, place, season, map] = jobs[next++], p = await open(), r = await p.evaluate(([place, season, map, o]) => { const region = { place, season, ...COURSES.read(map) }, out = []; let n = 0, slow = 0; for (const e of CUSTOM.list()) { if (o.who && !o.who.includes(e.id)) continue; n++; const ask = beam => PF.run({ region, who: e.id, mode: o.mode, sky: o.sky, twist: o.twist, seed: o.seed, beam }), one = ask(), r = one.ok && one.got === one.of ? one : ask(110); /* a closer look before giving up */ slow = Math.max(slow, (r.wade || 0) + (r.faint || 0)); if (!r.ok || r.got !== r.of) out.push(e.id + ': ' + JSON.stringify(r.why || [r.got, r.of])); } return { n, out, slow, flat: PF.flat({ region }) }; }, [place, season, map, { who: E.WHO && E.WHO.split(','), mode: E.MODE, sky: E.SKY, twist: E.TWIST, seed: +E.SEED || 7 }]); await p.close();
    if (r.out.length) bad++; console.log((r.out.length ? '\u2718 ' : '\u2713 ') + name, (r.n - r.out.length) + ' of ' + r.n, 'longest empty stretch ' + r.flat.gap, r.flat.obs + ' obstacles', r.flat.gifts + ' gifts, slowed for ' + r.slow.toFixed(1) + 's', r.out.join(' | '));
  } }));
  console.log(bad ? bad + ' of ' + jobs.length + ' courses are not fair' : 'All ' + jobs.length + ' courses have a perfect run for everybody', Math.round((Date.now() - T) / 1000) + 's'); await b.close(); process.exit(bad ? 1 : 0);
})();
