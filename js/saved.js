// "Your saved game" (#save): what is in the save, what has been unlocked, what to do next, and how to keep a copy up to date.
// It only reads progress. Nothing extra is stored for it.
const SAVED = (() => {
  let H = null, opened = null; // H: helpers from js/site.js. opened: the save in the link or bookmark this visit began with ('bad' if it could not be read)
  const P = () => KEEP.box.progress.v, $ = s => document.querySelector(s), STAR = [1, 2, 4], bits = b => STAR.filter(m => b & m).length;
  const told = () => TELLINGS.filter(t => t.ready), key = (t, id) => KEEP.runKey(t.id, id);
  const animals = t => [...t.data.animals, ...(t.catBonus && t.data.cat ? [t.data.cat] : [])];
  const customs = t => ((NEWYEAR[t.id] || {}).items || []).length;
  // ---- counting
  function tell(t) {
    const p = P(), list = animals(t).map((a, i) => ({ a, first: i === 0, stars: p.stars[key(t, a.id)] || 0, best: p.done[key(t, a.id)] || 0, locked: a.id === 'cat' && t.catBonus && !p.done.rat }));
    const places = t.data.regions.filter(r => p.cards.includes(r.id)).length, ny = Math.min(p.ny[t.id] || 0, customs(t));
    return { t, list, stars: list.reduce((n, x) => n + bits(x.stars), 0), starsOf: list.length * 3, places, ny, stick: places + ny, stickOf: t.data.regions.length + customs(t) };
  }
  function count() {
    const p = P(), tells = TELLINGS.map(tell), ready = tells.filter(x => x.t.ready), sum = (l, k) => l.reduce((n, x) => n + x[k], 0), games = MINI.GAMES.filter(g => !g.href);
    return { tells, ready, stars: sum(ready, 'stars'), starsOf: sum(ready, 'starsOf'), stick: sum(tells, 'stick') + CUSTOM.NEW.filter(r => p.cards.includes(r.id)).length + EVENTS.AWARDS.filter(a => p.awards[a.id]).length, stickOf: sum(tells, 'stickOf') + CUSTOM.NEW.length + EVENTS.AWARDS.length,
      charms: Object.values(p.looks).reduce((n, l) => n + l.length, 0), charmsOf: CUSTOM.list().length * H.LOOKS.length, games, played: games.filter(g => MINI.best(g.id)).length,
      any: Object.keys(p.done).length + Object.keys(p.trials).length + Object.keys(p.relay).length + Object.keys(p.awards).length + p.cards.length + games.filter(g => MINI.best(g.id)).length > 0 };
  }
  // ---- what to do next: the nearest unlock of each kind, in the telling being played
  const need = x => { const m = STAR.find(m => !(x.stars & m)); return !m ? '' : m === 1 ? 'Finish in the top three' : m === 2 ? 'Collect every gift and treasure card' : x.first ? 'Match the legend: finish first' : 'Beat the legend\u2019s place'; };
  function next(c) {
    const p = P(), out = [], here = c.ready.find(x => x.t.id === (TELL.isCustom ? p.picked : TELL.id)) || c.ready[0], race = (t, a) => t.id + '|' + a.id;
    if (!c.any) return [{ pic: 'rat', t: 'Run your first race', how: 'Finish a race to earn stars and your first stickers.', b: 'Choose an animal', href: '#play' }];
    const order = [here, ...c.ready.filter(x => x !== here)];
    const near = l => l.filter(x => !x.locked && x.stars !== 7).sort((a, b) => (b.best > 0) - (a.best > 0) || bits(b.stars) - bits(a.stars))[0];
    const S = order.find(x => near(x.list)); if (S) { const x = near(S.list); out.push({ pic: x.a.id, t: 'Next star: the ' + x.a.name, how: need(x), where: S.t.name, b: 'Race as the ' + x.a.name, go: race(S.t, x.a) }); }
    const cn = c.ready.find(x => x.t.catBonus); if (cn && !p.done.rat) out.push({ pic: 'cat', t: 'Unlock the Cat\u2019s race', how: 'Finish a race as the Rat', where: cn.t.name, b: 'Race as the Rat', go: race(cn.t, cn.list[0].a) });
    const K = order.find(x => x.stick < x.stickOf);
    if (K) { const i = K.t.data.regions.findIndex(r => !p.cards.includes(r.id)), r = near(K.list) || K.list[0];
      out.push({ pic: r.a.id, t: 'Next sticker', how: i >= 0 ? 'Find the treasure card on stage ' + (i + 1) : 'Finish any race to reveal a New Year custom', where: K.t.name, b: 'Race for a sticker', go: race(K.t, r.a) }); }
    const has = (id, k) => (p.looks[id] || []).includes(k), CH = ['coin', 'lantern', 'blossom'].map(k => H.LOOKS.find(l => l[0] === k));
    for (const T of order) { const x = T.list.find(x => x.best && CH.some(l => !has(x.a.id, l[0]))); if (!x) continue; const l = CH.find(l => !has(x.a.id, l[0]));
      out.push({ pic: x.a.id, look: l[0], t: 'Next charm for the ' + x.a.name + ': ' + l[1], how: l[0] === 'blossom' && x.first ? 'Win a Legendary race' : l[2], where: T.t.name, b: 'Race as the ' + x.a.name, go: race(T.t, x.a) }); break; }
    const N = c.ready.find(x => x !== here && !x.list.some(y => y.best)); if (N) out.push({ pic: N.list[0].a.id, t: 'Try another telling', how: N.t.name, b: 'Play ' + H.theName(N.t), tell: N.t.id });
    const G = c.games.find(g => !MINI.best(g.id)); if (G) out.push({ img: G.pic, t: 'Play a New Year game', how: G.name, b: 'Play ' + G.name, href: '#g-' + G.id });
    return out;
  }
  // ---- the page
  const button = n => n.href ? '<a class="btn sm-btn" href="' + n.href + '">' + H.esc(n.b) + '</a>' : '<button class="btn sm-btn" type="button" ' + (n.tell ? 'data-tell-go="' + n.tell + '"' : 'data-sv-go="' + n.go + '"') + '>' + H.esc(n.b) + '</button>';
  const bar = (label, a, b, href) => '<li><a href="' + href + '">' + label + '</a> <b>' + a + ' of ' + b + '</b><span class="sv-bar" aria-hidden="true"><i style="width:' + (b ? Math.max(a ? 2 : 0, 100 * a / b) : 0).toFixed(1) + '%"></i></span></li>';
  // The parts of a save that count, in one order, so that two saves can be compared.
  const flat = v => Array.isArray(v) ? [...v].sort() : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, flat(v[k])]).filter(([, x]) => x !== '' && !(x && typeof x === 'object' && !Object.keys(x).length))) : v;
  const same = o => { const f = x => { const m = Object.assign({}, x.m); delete m.seen; return JSON.stringify(flat(Object.assign({}, x, { m }))); }; return f(o) === f(H.pack()); };
  const state = any => opened === 'bad' ? ['bad', 'We could not read the save in the link or bookmark you opened. Part of it may be missing. This page shows the progress kept in this browser.']
    : opened && !same(opened) ? ['old', 'Your newest progress is loaded. This browser has more than the link or bookmark you opened, so nothing is lost. Make a new bookmark if you want a newer spare copy.']
    : opened ? ['ok', 'Your save is loaded, and your link or bookmark is up to date.'] : any ? ['', 'This is the progress kept in this browser.'] : ['', 'There is no progress in this browser yet. If you have a bookmark or a save link, open it now to load your game.'];
  function status(any) { const [k, s] = state(any), el = $('#sv-state'); if (el.dataset.k === k + s) return; el.dataset.k = k + s; el.className = 'sv-state ' + k; el.innerHTML = '<p>' + s + '</p>' + (any ? '<button class="btn sm-btn" type="button" id="sv-how">How to update your save</button>' : ''); }
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // The page's title is the name a new bookmark gets, so it says when the save was made.
  const title = () => { const d = new Date(), c = count(); return 'Great Race save: ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() + ', ' + c.stars + (c.stars === 1 ? ' star' : ' stars'); };
  function tile(t, x) {
    const n = need(x), a = x.a;
    return '<li><button type="button" class="sv-an"' + (x.locked ? ' disabled' : ' data-sv-go="' + t.id + '|' + a.id + '"') + '>' + H.pc(a.id) + '<b>' + H.esc(a.name) + '</b>' + (x.locked ? '<span>Locked: finish the Rat\u2019s story</span>' : H.starHTML(x.stars) + (x.best ? '<span>Best: ' + GAME.ord(x.best) + '</span>' : '<span>Not raced yet</span>') + (n ? '<span class="sv-need">' + n + '</span>' : '<span class="sv-need">Every star earned!</span>')) + '</button></li>';
  }
  function draw() {
    const p = P(), c = count(), N = next(c), open = new Set([...document.querySelectorAll('#sv-tells details[open]')].map(d => d.dataset.t)); if (!$('#sv-tells').children.length) open.add(TELL.isCustom ? p.picked || 'cn' : TELL.id || 'cn');
    status(c.any); $('#sv-first').hidden = c.any; $('#sv-all').hidden = !c.any;
    $('#sv-sum').innerHTML = bar('Stars', c.stars, c.starsOf, '#play') + bar('Stickers', c.stick, c.stickOf, '#stickers') + bar('Charms', c.charms, c.charmsOf, '#play') + bar('New Year games', c.played, c.games.length, '#games');
    $('#sv-next').innerHTML = N.length ? N.map(n => '<li>' + (n.img ? '<img alt="" src="' + MINI.pic(n.img) + '">' : H.pc(n.pic, 'sm', '', n.look)) + '<div><h3>' + H.esc(n.t) + '</h3><p>' + H.esc(n.how) + '</p>' + (n.where ? '<p class="small">' + H.esc(n.where) + '</p>' : '') + button(n) + '</div></li>').join('') : '<li><div><h3>You have unlocked everything!</h3><p>There is still a new daily race every day.</p></div></li>';
    $('#sv-tells').innerHTML = c.ready.map(x => '<details data-t="' + x.t.id + '" data-tl="' + x.t.id + '"' + (open.has(x.t.id) ? ' open' : '') + '><summary><b>' + H.esc(x.t.name) + '</b> <span>' + x.stars + ' of ' + x.starsOf + ' stars</span> <span>' + x.stick + ' of ' + x.stickOf + ' stickers</span></summary><ul class="sv-grid">' + x.list.map(y => tile(x.t, y)).join('') + '</ul></details>').join('');
    const names = Object.fromEntries(CUSTOM.list().map(e => [e.id, e.a.name])), got = Object.entries(p.looks).filter(([id, l]) => l.length && names[id]);
    $('#sv-charms').innerHTML = H.LOOKS.map(([k, n, how]) => { const w = got.filter(([, l]) => l.includes(k)); return '<li><b>' + n + '</b><span>' + how + '</span>' + (w.length ? '<span class="sv-who">' + w.map(([id]) => '<span>' + H.pc(id, 'xs', '', k) + H.esc(names[id]) + '</span>').join('') + '</span>' : '<span class="small">None yet</span>') + '</li>'; }).join('');
    $('#sv-games').innerHTML = c.games.map(g => '<li><a href="#g-' + g.id + '">' + H.esc(g.name) + '</a> <span>' + (H.esc(MINI.best(g.id)) || 'Not played yet') + '</span></li>').join('');
    const n = o => Object.keys(o || {}).length;
    $('#sv-more').innerHTML = [['Daily races', n(p.daily), '#play'], ['Time trials', n(p.trials), '#trials'], ['Relay races', n(p.relay), '#relay']].map(([l, v, h]) => '<li><a href="' + h + '">' + l + '</a> <span>' + (v ? v + ' finished' : 'Not played yet') + '</span></li>').join('');
    const s = $('#save-link'); if (s && H.url()) s.value = H.url(); H.paint($('#v-save'));
  }
  const render = () => A11Y.hold($('#v-save'), draw);
  // The line on the home page, for someone who has played before.
  function home() {
    const el = $('#sv-home'), c = count(); el.hidden = !c.any && opened !== 'bad'; if (el.hidden) return; const N = next(c)[0];
    const html = '<div class="wrap"><div><h2>' + (opened && opened !== 'bad' ? 'Your save is loaded' : 'Welcome back') + '</h2><p><span>' + c.stars + ' of ' + c.starsOf + ' stars</span> <span>' + c.stick + ' of ' + c.stickOf + ' stickers</span></p>' + (opened === 'bad' ? '<p>We could not read the save in the link or bookmark you opened.</p>' : N ? '<p><span>' + H.esc(N.t) + '</span> <span>' + H.esc(N.how) + '</span></p>' : '') + '</div><a class="btn" href="#save">See your saved game</a></div>'; if (el.dataset.k !== html) { el.dataset.k = html; el.innerHTML = html; }
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-sv-go]'); if (g) { const [t, a] = g.dataset.svGo.split('|'); H.go(t, a); }
    if (e.target.closest('#sv-how')) { const h = $('#sv-update'); h.scrollIntoView(); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('#sv-tells details') && e.target.open) H.paint(e.target); }, true);
  return { init: h => { H = h; }, render, home, title, count, next, link: o => { opened = o; }, tick: () => { home(); if ($('#v-save').hidden) return; status(count().any); document.title = title(); } };
})();
