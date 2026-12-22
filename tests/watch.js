// Plays the whole site in a visible frame, so a person can watch and write notes. Open it with the .bat file or
// `node tests/serve.js`. It runs only on this computer: it clears saved progress for its own address between tests.
const $ = s => document.querySelector(s), f = $('#f'), sleep = ms => new Promise(r => setTimeout(r, ms));
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), Q = new URLSearchParams(location.search);
const R = window.RESULTS = { passed: 0, failed: 0, log: [], stats: {}, notes: JSON.parse(localStorage.getItem('tgr-watch-notes') || '[]'), now: '', done: false };
let paused = false, skip = false, errs = [];
const w = () => f.contentWindow, d = () => f.contentDocument, q = s => d().querySelector(s), qa = s => [...d().querySelectorAll(s)], ev = s => w().eval(s);
const speed = () => +$('#speed').value;
const now = t => { R.now = t; $('#now').textContent = t; };
function ok(c, msg) { c ? R.passed++ : R.failed++; R.log.push([!!c, msg]); $('#tot').textContent = R.passed + ' passed, ' + R.failed + ' failed'; const li = document.createElement('li'); li.className = c ? 'good' : 'bad'; li.textContent = (c ? '✔ ' : '✘ ') + msg; $('#log').prepend(li); return c; }
async function rest(ms) { for (const end = Date.now() + ms; Date.now() < end || paused;) await sleep(40); }
const wait = async (fn, ms = 8000) => { for (const end = Date.now() + ms; Date.now() < end || paused;) { let v; try { v = fn(); } catch (e) {} if (v) return v; await sleep(40); } return null; };

// Load the site fresh. store: saved settings to start with. width: phone or full size.
async function open(hash = '', { store = {}, width = 0, keep = false } = {}) {
  f.style.width = width ? width + 'px' : '100%'; f.style.height = width ? '780px' : '100vh';
  if (!keep) { for (const k of Object.keys(localStorage)) if (k.startsWith('gr-')) localStorage.removeItem(k); }
  for (const [k, v] of Object.entries(Object.assign({ 'gr-narrate': '0', 'gr-muted': '1' }, store))) localStorage.setItem(k, v);
  f.src = 'about:blank'; await sleep(60); f.src = '../index.html' + (hash ? '#' + hash : '');
  await wait(() => d().URL.includes('index.html') && d().body && w().eval('typeof MINI') !== 'undefined' && q('#wheel a'), 20000);
  w().addEventListener('error', e => errs.push(e.message || 'could not load ' + (e.target.src || e.target.href)), true); w().addEventListener('unhandledrejection', e => errs.push('promise: ' + e.reason));
  const ce = w().console.error; w().console.error = (...a) => { errs.push(a.join(' ')); ce(...a); };
  w().confirm = () => true; w().alert = m => errs.push('alert: ' + m);
}
function clean(label) { // no errors and nothing requested from another site
  const out = w().performance.getEntriesByType('resource').map(e => e.name).filter(u => !u.startsWith(location.origin) && !/^(data|blob):/.test(u));
  ok(!errs.length && !out.length, label + ': no errors, no outside requests' + (errs.length ? ' — ' + [...new Set(errs)].slice(0, 3).join(' | ') : '') + (out.length ? ' — ' + out[0] : '')); errs = [];
}
const key = (code, up = true) => { const t = d().activeElement && d().activeElement !== d().body ? d().body : d().body, o = { code, key: code.replace(/^Key|^Digit/, '').toLowerCase(), bubbles: true, cancelable: true }; t.dispatchEvent(new (w().KeyboardEvent)('keydown', o)); if (up) t.dispatchEvent(new (w().KeyboardEvent)('keyup', o)); };
const go = async h => { w().location.hash = h; await sleep(150); };

// The racing bot. At higher speeds it runs the game's own update several times per frame.
async function race(label, max = 240) {
  const G = ev('GAME'); let stages = 0, bad = false; const end = Date.now() + max * 1000; skip = false;
  for (;;) {
    if (paused) { await sleep(60); continue; } if (skip) return { skipped: true }; if (Date.now() > end) return { timeout: true };
    if (!q('#ov').hidden) { const b = q('#cont') || q('#ov [data-i]'); if (b) { if (b.id === 'cont') { stages++; await rest(speed() < 90 ? 900 : 20); } b.click(); await sleep(20); continue; } if (!G.state || !G.state.done) return { stuck: q('#ov').textContent.slice(0, 90) }; }
    const S = G.state; if (!S) { await sleep(40); if (!G.state && q('#ov').hidden) return { lost: true }; continue; }
    if (S.done) break;
    for (let i = 0; i < speed(); i++) { if (S.done || S.phase === 'stage' || S.phase === 'choice') break; const p = S.p, L = S.L;
      if (S.phase === 'race' && !p.ride) { const v = p.vx || 170;
        const near = L.obs.some(o => !o.hit && o.kind !== 'whirl' && o.x > p.x && o.x - p.x < v * .2 + 14), gap = L.gaps.some(g => g.x0 > p.x && g.x0 - p.x < 16), gift = L.items.some(it => !it.got && it.y < 255 && it.x > p.x && it.x - p.x < v * .32);
        if (p.ground && (near || gap || gift)) G.jump(); if (p.cd <= 0) G.power(); if (p.spr >= 1) G.sprint(); }
      if (S.two && S.two.p.ground && Math.random() < .02) G.jump2();
      if (i) G._update(1 / 60); if (!isFinite(p.x) || !isFinite(p.y)) bad = true; }
    await new Promise(r => w().requestAnimationFrame(r));
  }
  await wait(() => !q('#ov').hidden && !q('#cont'), 6000); const S = G.state;
  return { stages, bad, time: S ? S.p.fin : 0, got: S ? S.got : 0, items: S ? S.nItems : 0, text: q('#ov').textContent };
}
const TELLS = ['cn', 'vn', 'ko', 'jp', 'bo', 'mn', 'kz', 'buddha'], NAME = { cn: 'Chinese', vn: 'Vietnamese', ko: 'Korean', jp: 'Japanese', bo: 'Tibetan', mn: 'Mongolian', kz: 'Kazakh', buddha: 'Buddha’s gathering' };
async function pickRace(t, mode, id) {
  now(NAME[t] + ' telling, ' + mode + ', the ' + id); const o = q('#other'); if (o) o.click(); q('#mode [data-m=' + mode + ']').click(); q('#ch-' + id).click(); await rest(speed() < 90 ? 700 : 0); q('#go').click();
  const r = await race(); if (r.skipped) { const x = q('#quit'); x && x.click(); q('#ov').hidden = true; return; } const m = /You came (\d+)/.exec(r.text || '');
  ok(m && !r.bad && r.stages === 6, NAME[t] + ' ' + mode + ' ' + id + (m ? ': ' + m[1] + ', ' + Math.round(r.time) + ' s, ' + r.got + '/' + r.items + ' items' : ': ' + JSON.stringify(r).slice(0, 160)));
  if (m) (R.stats[t + ' ' + mode] = R.stats[t + ' ' + mode] || []).push([id, +m[1], Math.round(r.time), r.got, r.items]); await rest(speed() < 90 ? 1500 : 0);
}

const PARTS = {
  async 'Pages'() {
    now('A first visit, with no telling chosen'); await open('home'); await rest(600); { const s = document.createElement('script'); s.src = 'vendor/axe.min.js'; await new Promise(r => { s.onload = r; s.onerror = () => { window.axe = null; r(); }; document.head.append(s); }); if (window.axe) { w().eval(await (await fetch('vendor/axe.min.js')).text()); const res = await w().axe.run(d(), { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] }); ok(!res.violations.length, 'axe first visit' + res.violations.map(v => ' — ' + v.id + ' ' + v.nodes[0].target.join(' ')).join('')); } }
    const routes = ['home', 'tellings', 'play', 'animals', 'dragon', 'places', 'river', 'finder', 'custom', 'newyear', 'games', 'stickers', 'invite', 'sources', 'privacy'];
    const saved = JSON.stringify({ done: { rat: 1 }, cards: [], stars: { rat: 7 } });
    for (const width of [0, 360]) for (const theme of width ? [''] : ['', 'dark', 'contrast', 'contrast-dark', 'light']) {
      await open('home', { width, store: Object.assign({ 'gr-tell': 'cn', 'gr-progress': saved }, theme ? { 'gr-theme': theme } : {}) }); let titles = new Set();
      for (const h of routes) { now((width ? 'Phone, ' : (theme || 'auto') + ' colours, ') + h); await go(h); await rest(speed() >= 90 ? 250 : 900); titles.add(d().title);
        const over = d().documentElement.scrollWidth - w().innerWidth; if (over > 1) { const b = qa('body *').find(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w().innerWidth + 1 && !e.closest('.scroll'); }); ok(false, (width || 'wide') + ' ' + h + ' is ' + over + 'px too wide: ' + (b && (b.id || b.className || b.tagName))); }
        if (width) { const small = qa('main button, main select, main input:not([type=checkbox]), .top a, footer select').filter(e => e.offsetParent && !e.closest('[hidden]') && e.type !== 'file').filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }); ok(!small.length, 'phone ' + h + ': buttons at least 44 px' + (small.length ? ' — ' + small.length + ' smaller, e.g. ' + small.slice(0, 3).map(e => (e.id || e.className || e.textContent).toString().slice(0, 20) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height)).join(', ') : '')); }
        if (window.axe === undefined) await new Promise(r => { const s = document.createElement('script'); s.src = 'vendor/axe.min.js'; s.onload = r; s.onerror = () => { window.axe = null; r(); }; document.head.append(s); });
        if (window.axe) { if (!w().axe) w().eval(await (await fetch('vendor/axe.min.js')).text()); const res = await w().axe.run(d(), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations'] }); for (const v of res.violations) ok(false, 'axe ' + (width || theme || 'auto') + ' ' + h + ': ' + v.id + ' ×' + v.nodes.length + ' ' + v.nodes[0].target.join(' ') + ' ' + (v.nodes[0].any[0] ? v.nodes[0].any[0].message.slice(0, 110) : '')); if (!res.violations.length) ok(true, 'axe ' + (width || theme || 'auto') + ' ' + h); } }
      const check = async label => { if (!w().axe) return; await rest(speed() >= 90 ? 150 : 700); const res = await w().axe.run(d(), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'], resultTypes: ['violations'] }); ok(!res.violations.length, 'axe ' + (width || theme || 'auto') + ' ' + label + res.violations.map(v => ' — ' + v.id + ' ×' + v.nodes.length + ' ' + v.nodes[0].target.join(' ') + ' ' + (v.nodes[0].any[0] ? v.nodes[0].any[0].message.slice(0, 110) : '')).join('')); };
      now((width ? 'Phone' : theme || 'auto') + ': pop-ups'); await go('play'); q('#ch-ox').click(); await check('animal intro'); q('#go').click(); await wait(() => q('#cont')); await check('stage card'); ev('GAME').stop(); await go('relay'); await wait(() => q('#relay-go')); await check('relay picker'); q('#relay-x').click(); await go('trials'); await wait(() => q('#tr-x')); await check('time trials'); q('#tr-x').click(); await go('finder'); q('#bday').value = '1990-02-10'; q('#finder-form').requestSubmit(); await check('birthday result');
      for (const g of ['yut', 'shagai', 'riddles', 'kitchen', 'lion', 'raft', 'stones', 'postcard', 'spot']) { now((width ? 'Phone' : theme || 'auto') + ': ' + g); await go('g-' + g); await check('game ' + g); const o = d().documentElement.scrollWidth - w().innerWidth; ok(o <= 1, (width || 'wide') + ' ' + g + ' fits the screen' + (o > 1 ? ', ' + o + 'px too wide' : '')); }
      ok(titles.size >= routes.length - 1, 'each page has its own title (' + titles.size + ')'); clean((width ? 'phone' : theme || 'auto') + ' pages'); }
  },
  // Every animal must be able to collect everything. A search plays each course with the jump button alone until it finds a perfect run.
  async 'Perfect scores'() {
    const RUNS = 5, hooks = { choice: (ch, cb) => cb(ch.a[0]), stage() {}, end() {}, power() {}, say() {} };
    const tryAll = async (label, o) => { const G = ev('GAME'), cv = q('#cv'); let good = 0, bad = ''; for (let i = 0; i < RUNS; i++) { G.start({ mode: 'normal', flags: {}, canvas: cv, ...o }, hooks); const s = solvePerfect(G); s.ok ? good++ : bad = s.got + ' of ' + s.of; await sleep(speed() >= 90 ? 5 : 120); G.stop(); } ok(good === RUNS, label + ': ' + good + ' of ' + RUNS + ' courses can be perfect' + (bad && ' (best ' + bad + ')')); };
    for (const t of TELLS) { await open('play', { store: { 'gr-tell': t } }); q('#stage').hidden = false; q('#pick').hidden = true; q('#stage').scrollIntoView(); const ids = ev('ANIMALS.map(a => a.id).concat(TELL.T.catBonus ? ["cat"] : [])');
      for (const id of ids) { while (paused) await sleep(80); now('Perfect run: ' + t + ', ' + id); await tryAll(t + ' ' + id, { id }); } clean('Perfect scores ' + t); }
    for (const tw of ['low', 'swift', 'gifts', 'sleepy']) { ev('TELL.T.twist = "' + tw + '"'); now('Perfect run, twist: ' + tw); for (const id of ['snake', 'rabbit', 'horse', 'pig']) if (ev('ANIMALS.some(a => a.id === "' + id + '")')) await tryAll('twist ' + tw + ', ' + id, { id }); } ev('TELL.T.twist = ""');
  },
  async 'Donations and narrator'() {
    now('No donation box until a page is set'); await open('home'); ok(q('#support').hidden && q('#priv-don').hidden, 'no donation box while no page is set');
    now('The donation box'); const src = await (await fetch('../js/invite.js')).text(), real = src.replace('links: []', 'links: [{ url: "https://donate.example.com/x", label: "Donate by card, Alipay or WeChat Pay" }, { url: "https://www.example.org/y", label: "Donate with PayPal" }]'); const s = d().createElement('script'); s.textContent = '{' + real.replace('const INVITE =', 'window.__I =') + '}'; d().body.append(s); w().eval('INVITE.DONATE.links.push(...__I.DONATE.links)'); w().eval('showDonate()'); q('#support').scrollIntoView({ block: 'center' }); await rest(3000);
    const t = q('#support').textContent; ok(!q('#support').hidden && /real-money donation/.test(t) && /does not unlock anything/.test(t) && /opens donate\.example\.com/.test(t), 'the box says it is a real-money donation, unlocks nothing, and where it goes'); ok(!q('#priv-don').hidden, 'the privacy page explains donations');
    now('Narrator'); const N = ev('NARRATE'); ok(!/online/i.test(N.voiceName), 'the narrator voice is stored on this device: ' + (N.voiceName || 'none, so it stays silent'));
    const map = await (await fetch('../docs/narration_map.json')).json(); ev('ASSETS').narration = k => map[k] ? '../tests/no-such-file/' + map[k] : null; const played = []; w().Audio = function (u) { this.canPlayType = () => ''; this.pause = () => {}; this.play = () => { played.push(u); setTimeout(() => this.onended && this.onended(), 5); return Promise.resolve(); }; }; N.set(true); let end = 0;
    N.say([{ key: 'place-3', text: '' }, { key: 'goat-end', text: '' }, { key: 'end-carry', text: '' }], () => { end = 1; }); await wait(() => end); ok(end && played.length === 3 && /goat-end-goat/.test(played[1]), 'recorded lines play one after another, with the right Goat, Sheep or Ram'); N.set(false);
    const miss = []; for (const T of TELLS) { ev('TELL').set(T); const p = T === 'cn' ? '' : T + '-'; for (const a of ev('ANIMALS')) for (const k of [p + a.id + '-intro', p + a.id + '-end', ...ev('REGIONS').map(r => a.id + '-' + r.id)]) if (!map[k] && !map[k + '-goat']) miss.push(k); } ok(!miss.length, 'the recording script covers every line' + (miss.length ? ', missing ' + miss.slice(0, 5).join(', ') : ''));
    clean('Donations and narrator');
  },
  async 'Every place and animal page'() {
    for (const t of TELLS) { await open('home', { store: { 'gr-tell': t } }); const places = ev('REGIONS.map(r => [r.id, r.name])'), animals = ev('ANIMALS.map(a => [a.id, a.name])');
      for (const [id, name] of places.concat(animals)) { now(NAME[t] + ': the page for ' + name); await go(id); await rest(speed() >= 90 ? 40 : 450); const h = d().querySelector('main > section:not([hidden]) h1'), tx = q('main').innerText; ok(h && h.textContent.includes(name) && !/\b(undefined|NaN)\b|\[object/.test(tx), NAME[t] + ' page: ' + name); }
      now(NAME[t] + ': tapping a stage card'); await go('home'); q('#home-places a').click(); await sleep(200); ok(!q('#v-region').hidden, NAME[t] + ': tapping a stage card opens its page'); clean(NAME[t] + ' place and animal pages'); }
  },
  async 'Art'() {
    await open('stickers', { store: { 'gr-tell': 'cn' } }); const cards = ev('TELLINGS.flatMap(t => t.data.regions.map(r => r.id))');
    await open('stickers', { store: { 'gr-tell': 'cn', 'gr-progress': JSON.stringify({ done: {}, stars: {}, cards }) } }); now('Sticker book with every place: all the painted backdrops should appear, then stop loading');
    const all = await wait(() => qa('#stk-list canvas').length && qa('#stk-list canvas').every(c => c.dataset.art), 60000); ok(all, 'every place sticker shows its painted art (' + qa('#stk-list canvas').filter(c => c.dataset.art).length + ' of ' + qa('#stk-list canvas').length + ')');
    const n = w().performance.getEntriesByType('resource').length; await rest(2500); ok(w().performance.getEntriesByType('resource').length - n < 3, 'the sticker book stops loading once it is complete'); const st = ev('ASSETS.stats'); ok(st.mb < 400, 'backdrops in memory: ' + st.held + ' held, about ' + st.mb + ' MB');
    if (speed() < 90) for (let y = 0; y < d().body.scrollHeight; y += 260) { w().scrollTo(0, y); await rest(160); } clean('sticker book');
    for (const t of TELLS) { await open('home', { store: { 'gr-tell': t } }); now(NAME[t] + ': home page art'); await wait(() => qa('#home-places canvas').every(c => c.dataset.art), 15000); ok(qa('#home-places canvas').every(c => c.dataset.art), NAME[t] + ' stage cards use the painted art'); w().scrollTo(0, 500); await rest(1200); clean(NAME[t] + ' home'); }
  },
  async 'Races to watch'() {
    let k = 0; for (const t of TELLS) { await open('play', { store: { 'gr-tell': t } }); const ids = ev('ANIMALS.map(a => a.id)'); for (const mode of ['easy', 'normal', 'legend']) await pickRace(t, mode, ids[(k++ * 5) % 12]); clean(NAME[t] + ' races'); }
  },
  async 'Other ways to race'() {
    await open('play', { store: { 'gr-tell': 'cn' } }); let r; now('Two players');
    q('#players [data-pl="2"]').click(); q('#ch-ox').click(); q('#go').click(); r = await race(); ok(/Player [12] wins/.test(r.text), 'two players finish ' + (r.text ? '' : JSON.stringify(r))); q('#other') && q('#other').click(); q('#players [data-pl="1"]').click();
    now('The daily race'); q('[data-daily]').click(); await sleep(80); q('#go').click(); r = await race(); ok(/You came/.test(r.text) && /Custom race on/.test(r.text), 'daily race finishes');
    for (const [c, x, t] of [['cn', 'none', 'low'], ['kz', 'shuffle', 'swift'], ['th', 'none', 'gifts'], ['dai', 'mix', 'sleepy'], ['tamu', 'none', 'none'], ['tai', 'none', 'none']]) { now('Custom race: ' + [c, x, t].join(', ')); await go('custom');
      for (const [s, v] of [['#cz-course', c], ['#cz-remix', x], ['#cz-twist', t]]) { const e = q(s); e.value = v; e.dispatchEvent(new (w().Event)('change', { bubbles: true })); } q('#cz-rand').click(); await rest(400); q('#cz-go').click(); await sleep(60); q('#go').click(); r = await race(); ok(/You came/.test(r.text || ''), 'custom race ' + [c, x, t].join(', ') + (r.text ? '' : ' ' + JSON.stringify(r))); }
    for (const [who, without] of [['rat', 'ox'], ['snake', 'horse']]) { now('Custom race: the ' + who + ', with no ' + without); await go('custom'); q('[data-cz=you][data-id=' + who + ']').click(); await sleep(60); q('#cz-clear').click(); for (const id of ['tiger', 'pig', 'dog']) { q('[data-cz=riv][data-id=' + id + ']').click(); await rest(150); } const c = q('#cz-course'); c.value = 'cn'; c.dispatchEvent(new (w().Event)('change', { bubbles: true })); q('#cz-remix').value = 'none'; q('#cz-remix').dispatchEvent(new (w().Event)('change', { bubbles: true })); q('#cz-go').click(); await sleep(60); q('#go').click(); r = await race(); ok(/You came/.test(r.text || ''), 'the ' + who + ' can race without the ' + without + (r.text ? '' : ' ' + JSON.stringify(r))); }
    ok(await (async () => { await go('custom'); q('[data-cz=you][data-id=rat]').click(); await sleep(60); q('#cz-clear').click(); q('[data-cz=riv][data-id=tiger]').click(); q('#cz-go').click(); await sleep(80); await go('relay'); await wait(() => q('#relay-go')); const n = qa('#ov [data-r]').length; q('#relay-x').click(); return n >= 3; })(), 'after a two-animal custom race, the relay still offers enough animals'); await go('home');
    now('Relay race'); await go('relay'); await wait(() => q('#relay-go')); for (const id of ['ox', 'rabbit', 'dragon']) { q('#ov [data-r="' + id + '"]').click(); await rest(200); } q('#relay-go').click(); r = await race(); ok(/Your team came/.test(r.text || ''), 'relay finishes'); q('#rl-done') && q('#rl-done').click();
    await go('trials'); await wait(() => q('#ov [data-t]')); for (let i = 0; i < 6; i++) { now('Time trial, stage ' + (i + 1)); q('#tr-other') && q('#tr-other').click(); q('#ov [data-t="' + i + '"]').click(); r = await race(); ok(/first time on this stage/.test(r.text || ''), 'time trial ' + (i + 1) + (r.time ? ': ' + r.time.toFixed(1) + ' s' : ' ' + JSON.stringify(r))); } for (const id of ev('ANIMALS.map(a => a.id)')) { now('Time trial on stage 3 with the ' + id); q('#tr-other') && q('#tr-other').click(); const s = q('#tr-who'); s.value = id; s.dispatchEvent(new (w().Event)('change')); await sleep(40); q('#ov [data-t="2"]').click(); r = await race('', 60); ok(/time on this stage|new best|Your best|matched/i.test(r.text || ''), 'time trial with the ' + id + (r.text ? '' : ' ' + JSON.stringify(r))); } clean('other races');
    await open('play', { store: { 'gr-tell': 'jp' } }); now('The Cat’s chase, after a Japanese race'); q('#ch-dog').click(); q('#go').click(); await race(); q('#chase').click(); await sleep(80); q('#go').click(); r = await race(); ok(/caught the Rat|got away/.test(r.text || ''), 'the Cat’s chase finishes'); clean('chase');
    now('Pause and keyboard checks'); await open('play', { store: { 'gr-tell': 'cn', 'gr-cards': 'off' } }); const G = ev('GAME'), begin = async () => { q('#ch-ox').click(); q('#go').click(); await wait(() => G.state); G.state.phase = 'race'; G._update(1 / 60); await sleep(80); };
    await begin(); key('KeyP'); ok(G.state.paused, 'P pauses'); await rest(500); q('#quit').click(); await begin(); key('Space'); ok(!G.state.p.ground, 'a pause does not swallow the first jump of the next race'); q('#quit').click();
    await begin(); q('#jump').click(); ok(!G.state.p.ground, 'the Jump button works from the keyboard, a switch or voice control'); q('#quit').click(); clean('controls');
  },
  async 'Story mode'() {
    for (const t of TELLS) { await open('watch', { store: { 'gr-tell': t } }); const S = ev('STORYMODE'); await wait(() => S.state); let n = 0; const words = new Set(); while (q('#ov').hidden && n < 60) { now(NAME[t] + ' story, page ' + (n + 1)); const tx = q('#watch-text').textContent; words.add(tx); await rest(speed() >= 90 ? 250 : 5200 / Math.max(1, speed() / 2)); const i = S.state && S.state.i; q('#w-next').click(); n++; await sleep(60); if (S.state && S.state.i === i && q('#ov').hidden) { await wait(() => !q('#ov').hidden, 1500); break; } } ok(!q('#ov').hidden && words.size > 5, NAME[t] + ' story plays through ' + words.size + ' pages'); clean(NAME[t] + ' story'); }
  },
  async 'Games'() {
    const hold = {}, keys = { tap: c => key(c), hold(c, on) { if (!!hold[c] === on) return; hold[c] = on; d().body.dispatchEvent(new (w().KeyboardEvent)(on ? 'keydown' : 'keyup', { code: c, bubbles: true, cancelable: true })); } };
    let swimT = 0, t0 = 0; const PLAY = { // one small step of play, called about 30 times a second
      yut() { const b = q('.mg-setup:not([hidden]) #ygo'); if (b) return b.click(); const t = q('#ythrow'); if (Date.now() - swimT < 350) return; swimT = Date.now(); if (t && !t.disabled) t.click(); else { const o = qa('.yut-opts [data-o]'); o.length && o[Math.random() * o.length | 0].click(); } },
      shagai() { if (Date.now() - swimT < 350) return; swimT = Date.now(); const b = q('#stoss'); if (b && !b.disabled) b.click(); },
      riddles() { if (Date.now() - swimT < 180) return; swimT = Date.now(); const a = qa('.lan-q [data-k]'); if (a.length) return a[Math.random() * a.length | 0].click(); const l = q('.lan:not(.on)'); l && l.click(); },
      kitchen() { if (Date.now() - swimT < 250) return; swimT = Date.now(); if (q('.kit-card.done')) return; const s = qa('.kit-pool [data-s]').sort((a, b) => a.dataset.s - b.dataset.s)[0]; if (s) return s.click(); const c = q('#kcheck'); if (c) return c.click(); if (!q('.kit-slots')) q('.kit-d').click(); },
      lion(S) { if (!S) return; const t = w().performance.now() / 1000 - S.t0; for (const n of S.notes) { if (n.t - t > .05) break; if (!n.hit && !n.missed && Math.abs(n.t - t) < .05) key(['KeyF', 'KeyJ', 'KeyG'][n.lane]); } },
      raft(S) { const o = S.obs.find(o => !o.done && o.x > 335 && o.x < 470); if (o) key({ weed: 'Digit1', log: 'Digit2', fog: 'Digit3' }[o.type]); },
      river(S) { if (S.t - (S._l || -1) > .45 && S.practice !== 'hold') { S._l = S.t; key('KeyK'); } const ox = 150 + S.p * 560; if (S.waves.some(v => !v.done && v.x - ox < 90)) key('KeyW'); if (S.p >= .92 && S.jumpT < 0) key('KeyJ'); },
      stones(S) { if (S.phase === 'hop' && S.anim <= 0) key(['KeyW', 'KeyD', 'KeyS'][S.path[S.at + 1]]); },
      rain(S) { const need = S.water < .15 || S._fill, cl = S.clouds.slice().sort((a, b) => Math.abs(a.x - S.x) - Math.abs(b.x - S.x))[0], fl = S.fields.filter(x => !x.saved).sort((a, b) => b.wet - a.wet)[0]; if (S.water < .15) S._fill = true; if (S.water >= 1) S._fill = false; const tg = need ? cl : fl; if (!tg) return; const dx = tg.x - S.x; keys.hold('KeyD', dx > 14); keys.hold('KeyA', dx < -14); keys.hold('KeyW', need && S.y > 95); keys.hold('KeyS', false); keys.hold('Space', !need && Math.abs(dx) < 45); },
      postcard() { if (Date.now() - swimT < 500) return; swimT = Date.now(); q('#pc-an button').click(); },
      spot() { if (Date.now() - swimT < 300) return; swimT = Date.now(); const b = qa('.sp-c[data-i]:not(.found)'); b[Math.random() * b.length | 0].click(); },
      swim(S) { const hazard = l => S.obs.some(o => !o.done && o.lane === l && (o.k === 'rock' || o.k === 'log') && o.x > 180 && o.x < 200 + S.speed * .6); const quick = S.practice && S.only && S.only[0] === 'cur'; if (S.practice || Date.now() - t0 < 25000) { if (Date.now() - swimT < 160) return; const lot = S.obs.find(o => !o.done && o.k === 'lotus' && o.x > 200 && o.x < 460); let want = S.lane; if (hazard(S.lane)) want = [1, 0, 2].find(l => !hazard(l) && Math.abs(l - S.lane) === 1) ?? S.lane; else if (lot && !hazard(lot.lane)) want = lot.lane; else if (S.practice && !S.moves) want = 0; else if (S.practice && S.moves < 3) want = S.lane ? S.lane - 1 : 1; if (want !== S.lane) { swimT = Date.now(); key(want < S.lane ? 'KeyW' : 'KeyS'); } } }
    };
    const over = { yut: S => S.over, shagai: S => S.over, riddles: () => qa('.lan.on').length === 12, kitchen: () => q('.kit-card.done') };
    for (const g of (Q.get('games') || 'yut,shagai,riddles,kitchen,lion,raft,river,stones,rain,swim,postcard,spot').split(',')) { skip = false;
      await open('g-' + g, { store: { 'gr-tell': 'cn' } }); const M = ev('MINI'), S = () => { const c = M.current(); return c && (c.state ? c.state() : c.S); }; await sleep(300);
      const step = async fn => { if (paused) return sleep(60); const s = S(); try { fn && fn(s); } catch (e) { errs.push(g + ' bot: ' + e.message); } await sleep(16); };
      if (q('.coach') || await wait(() => q('.coach'), 1200)) { let stuck = 0, last = '', done = false, seen = 0; const end = Date.now() + 150000;
        while (Date.now() < end && !skip) { const c = q('.coach'); if (!c) { done = true; break; } const nx = c.querySelector('.co-next'), ti = c.querySelector('h3').textContent; if (ti !== last) { last = ti; seen++; stuck = Date.now(); now(g + ' guide: ' + ti); await rest(speed() >= 90 ? 80 : 900); }
          if (!nx.disabled) { await rest(speed() >= 90 ? 40 : 500); for (const k in hold) keys.hold(k, false); nx.click(); await sleep(60); continue; } if (Date.now() - stuck > 40000) break; await step(PLAY[g]); }
        ok(done || skip, g + ': the guided practice can be finished' + (done ? ' (' + seen + ' steps)' : ', stopped at “' + last + '”')); for (const k in hold) keys.hold(k, false); }
      now(g + ': a real game'); t0 = Date.now(); const start = q('[data-start]') || q('#lgo') || q('#ygo') || q('#sgo'); start && start.offsetParent && start.click(); await sleep(100);
      if (g === 'postcard') { const had = M.current().card.items.length; for (const b of qa('.pc-add button').slice(0, 3).concat(qa('#pc-sy button').slice(0, 2))) { b.click(); await rest(300); } for (const v of [...q('#pc-bg').options].map(o => o.value)) { const s = q('#pc-bg'); s.value = v; s.dispatchEvent(new (w().Event)('change')); await rest(500); } const t = q('#pc-to'); t.value = 'Grandma'; t.dispatchEvent(new (w().Event)('input')); await sleep(500); ok(M.current().card.items.length === had + 5, 'postcard: stickers can be added'); ok(!JSON.stringify(M.forLink()).includes('Grandma'), 'postcard: names are never put in the save link'); }
      else if (g === 'spot') { const n = q('#sp-t').options.length; for (let i = 0; i < n; i++) { for (let j = 0; j < 12 && !M.current().done; j++) { const b = q('.sp-c[data-i="' + j + '"]'); b && b.click(); await rest(speed() >= 90 ? 5 : 60); } ok(M.current().done, 'spot the difference: ' + q('#sp-t').selectedOptions[0].text); await rest(300); q('#sp-next').click(); } }
      else { const fin = () => { const s = S(); return over[g] ? over[g](s) : s && (s.over || s.done); }; const lim = Date.now() + (g === 'yut' ? 240000 : 100000); while (!fin() && Date.now() < lim && !skip) await step(PLAY[g]); const el = Math.round((Date.now() - t0) / 1000); ok(fin() || skip, g + ': a real game ends (' + el + ' s) ' + ((q('.ar-msg') || q('.lion-msg') || q('.yut-log') || { textContent: '' }).textContent).slice(0, 120)); await rest(1200); for (const k in hold) keys.hold(k, false); }
      clean(g); }
  },
  async 'Saving'() {
    const full = { done: { rat: 1, 'jp:dog': 3 }, stars: { rat: 7 }, cards: ['terraces'], ny: { cn: 2 }, looks: { rat: ['coin'] }, look: { rat: 'coin' }, trials: { 't:cn:river:ox': 12.5 }, relay: { cn: 2 }, daily: {} };
    now('Save link, there and back'); await open('stickers', { store: { 'gr-progress': JSON.stringify(full), 'gr-mini': JSON.stringify({ lion: { best: 900 }, card: { to: 'Grandma', from: 'Dan', items: [] } }) } }); const link = await wait(() => /!s=\w{10}/.test(q('#save-link').value) && q('#save-link').value); const code = link.split('!s=')[1]; ok(link.startsWith('https://greatzodiacrace.com/#home!s='), 'the save link uses greatzodiacrace.com');
    await rest(900); await open('home!s=' + code); await rest(700); const g = JSON.parse(localStorage.getItem('gr-progress')); ok(g.done.rat === 1 && g.stars.rat === 7 && g.cards.includes('terraces') && g.trials['t:cn:river:ox'] === 12.5 && g.relay.cn === 2 && g.looks.rat[0] === 'coin', 'everything in the save link comes back on a clean device'); ok(!(localStorage.getItem('gr-mini') || '').includes('Grandma') && /900/.test(localStorage.getItem('gr-mini')), 'names on a postcard are not in the link; game results are');
    now('A tampered link'); const evil = { v: 1, d: { rat: '<img src=x onerror=1>' }, s: {}, c: ['<b>x'], l: { rat: ['"><img src=x>'] }, k: { rat: '"><img src=x>' }, m: { lion: { best: '<img src=x>' }, zzz: { a: 1 } }, t: {}, r: {} }; await open('play!s=j' + btoa(JSON.stringify(evil)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), { store: { 'gr-tell': 'cn' } }); await rest(600); q('#ch-rat').click(); await rest(500); const dirty = !!q('img[src="x"]'); await go('games'); await rest(400); ok(!dirty && !q('img[src="x"]'), 'a tampered save link cannot put anything on the page'); await open('home!s=zBROKEN'); await rest(400); ok(q('#wheel a'), 'a broken link changes nothing'); errs = [];
    now('Backup file, restore and delete'); await open('stickers', { store: { 'gr-progress': JSON.stringify(full), 'gr-theme': 'dark' } }); let blob = null; const U = w().URL, old = U.createObjectURL; U.createObjectURL = b => { blob = b; return old.call(U, b); }; w().HTMLAnchorElement.prototype.click = () => {}; q('#bk-save').click(); const file = blob && JSON.parse(await blob.text()); ok(file && file.data['gr-theme'] === 'dark' && file.data['gr-narrate'] === '0' && file.data['gr-muted'] === '1', 'the backup file holds progress, sound and narrator settings');
    await open('stickers'); const dt = new (w().DataTransfer)(); dt.items.add(new (w().File)([JSON.stringify(file)], 'p.json')); q('#bk-file').files = dt.files; q('#bk-file').dispatchEvent(new (w().Event)('change', { bubbles: true })); await sleep(1500); ok(/"rat":1/.test(localStorage.getItem('gr-progress')) && localStorage.getItem('gr-theme') === 'dark', 'restoring the file brings everything back');
    await wait(() => q('#wheel a')); w().confirm = () => true; await go('privacy'); await rest(500); q('#wipe').click(); await sleep(1500); const left = Object.keys(localStorage).filter(k => k.startsWith('gr-')); ok(!/"rat":1/.test(localStorage.getItem('gr-progress') || ''), 'the delete button clears progress' + (left.length ? ' (kept: ' + left + ')' : '')); errs = [];
  },
  async 'Every race, flat out'() {
    $('#speed').value = '90'; for (const t of TELLS) { await open('play', { store: { 'gr-tell': t, 'gr-cards': 'on' } }); const ids = ev('ANIMALS.map(a => a.id)'); for (const mode of ['easy', 'normal', 'legend']) for (const id of ids) { while (paused) await sleep(80); await pickRace(t, mode, id); } clean(NAME[t] + ', all races'); }
  }
};
async function send() { try { await fetch('/tests/result', { method: 'POST', body: JSON.stringify(R) }); } catch (e) {} }
async function run() {
  $('#go').disabled = true; R.done = false; const names = $('#part').value === 'all' ? Object.keys(PARTS) : [$('#part').value], sp = $('#speed').value;
  for (const n of names) { $('#speed').value = sp; try { errs = []; await PARTS[n](); } catch (e) { ok(false, n + ' stopped at “' + R.now + '”: ' + (e.stack || e).toString().slice(0, 300)); } await send(); }
  $('#speed').value = sp; R.done = true; now('Finished: ' + R.passed + ' passed, ' + R.failed + ' failed.'); $('#go').disabled = false; await send();
}
function drawNotes() { $('#notes').replaceChildren(...R.notes.map(n => { const li = document.createElement('li'); li.textContent = n.text + '  (' + n.at + ')'; return li; })); }
$('#part').innerHTML = '<option value="all">Everything</option>' + Object.keys(PARTS).map(n => '<option>' + n + '</option>').join('');
$('#save').onclick = () => { const t = $('#note').value.trim(); if (!t) return; R.notes.push({ text: t, at: R.now, page: w().location.hash.split('!')[0], when: new Date().toISOString() }); localStorage.setItem('tgr-watch-notes', JSON.stringify(R.notes)); $('#note').value = ''; drawNotes(); send(); };
$('#pause').onclick = () => { paused = !paused; $('#pause').textContent = paused ? 'Go on' : 'Pause'; try { const S = ev('GAME').state; if (S) S.paused = paused; } catch (e) {} };
$('#skip').onclick = () => { skip = true; }; $('#speed').value = Q.get('speed') || '4'; if (Q.get('part')) $('#part').value = Q.get('part'); drawNotes();
if (!LOCAL) { now('This page only runs on your own computer, because it clears saved progress. Start it with node tests/serve.js.'); $('#go').disabled = true; }
else { $('#go').onclick = run; f.src = '../index.html'; if (Q.has('auto')) run(); }
