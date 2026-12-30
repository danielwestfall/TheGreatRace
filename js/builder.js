// Build your own level (#build): 24 squares, one thing in each, a place and its weather. A level is a short code, so it fits in a link.
// The code comes from an address that anybody can write, so read() takes in only known letters, places and weather.
const BUILDER = (() => {
  let H = null, S = null, tool = 'r', from = null; const N = 24, CELL = 150, KEY = 'gr-level'; const $ = s => document.querySelector(s), esc = s => H.esc(s), GY = SCENE.GY;
  const THINGS = { r: 'Rock', p: 'Puddle', b: 'Rolling stone', l: 'Hill', g: 'Gap', w: 'River', s: 'Bouncy leaf', d: 'Market stall', t: 'Rooftop', e: 'Gift on the ground', u: 'Gift up high' };
  const BACKS = ['terraces', 'bamboo', 'wall', 'cn-danxia', 'cn-mingsha', 'cn-harbin', 'cn-zigong', 'mn-storm', 'cn-huashan', 'jp-beppu'];
  const FIRST = { bg: 'cn-danxia', sky: 'none', cells: '.re.lluse.gep.ddtte.sub.', name: '' }; // something to change, for the first visit
  const clean = o => { const c = String(o.cells || ''); return !BACKS.includes(o.bg) || !CUSTOM.SKIES[o.sky] || c.length !== N || [...c].some(x => x !== '.' && !THINGS[x]) ? null : { bg: o.bg, sky: o.sky, cells: c, name: String(o.name || '').replace(/\s+/g, ' ').trim().slice(0, 30) }; };
  const code = o => o.bg + '~' + o.sky + '~' + o.cells, uncode = (t, name) => { const [bg, sky, cells] = String(t).slice(0, 90).split('~'); return clean({ bg, sky, cells: cells && cells.padEnd(N, '.'), name }); }; // chat apps leave the dots at the end out of a link
  const link = () => { const q = new URLSearchParams({ l: code(S) }); q.set(...(S.name ? ['n', S.name] : ['end', '1'])); return INVITE.SITE_URL + '#build!' + q; };
  // What is kept in this browser: the level you are building. Used by js/keep.js too.
  const stored = v => { const i = String(v).indexOf('|'), o = i < 0 ? null : uncode(v.slice(0, i), v.slice(i + 1)); return o ? code(o) + '|' + o.name : null; };
  const save = () => { try { localStorage.setItem(KEY, code(S) + '|' + S.name); } catch (e) {} };
  const load = () => { let v = null; try { v = stored(localStorage.getItem(KEY)); } catch (e) {} if (!v) return Object.assign({}, FIRST); const i = v.indexOf('|'); return uncode(v.slice(0, i), v.slice(i + 1)); };
  function read(q) { const l = q.get('l'); if (!l) return; const o = uncode(l, q.get('n') || ''); from = o || 'bad'; if (o) S = o; }

  // ---- laying it out. The same thing in squares side by side becomes one bigger thing.
  function lay(L, r) {
    const x0 = r.x0 + 420, C = r.cells; let n = 0;
    for (let i = 0; i < N; i++) {
      const k = C[i], x = x0 + i * CELL, m = x + CELL / 2, run = ch => { let j = i; while (C[j + 1] === ch) j++; return j - i + 1; }; let w = 1;
      if (k === 'r') L.obs.push({ x: m - 14, w: 28, h: 22, kind: 'rock' });
      if (k === 'p') L.obs.push({ x: m - 34, w: 68, h: 0, kind: 'puddle' });
      if (k === 'b') L.obs.push({ x: m + 40, w: 28, h: 25, kind: 'roller', stop: m - 60, v: 40 });
      if (k === 'l') { w = run('l'); L.hills.push({ x0: x, x1: x + w * CELL, h: Math.min(96, 16 + 26 * w), c: .5 }); }
      if (k === 'g') L.gaps.push({ x0: m - 40, x1: m + 40 });
      if (k === 'w') { w = run('w'); L.water.push({ x0: x + 10, x1: x + w * CELL - 10 }); }
      if (k === 's') L.springs.push({ x: m - 22, w: 46 });
      if (k === 'd') L.decks.push({ x0: m - 55, x1: m + 55, h: 54, kind: 'stall', n: n++ });
      if (k === 't') { w = run('t'); L.decks.push({ x0: x + 6, x1: x + w * CELL - 6, h: 112, kind: 'tile', n: n++ }); }
      if (k === 'e' || k === 'u') L.items.push({ x: m, y: GY - (k === 'e' ? 50 : 122), kind: 'env' });
      i += w - 1;
    }
  }
  const region = o => { const P = CUSTOM.placeById(o.bg); return { id: 'my-level', mech: 'built', bg: P.bg || P.id, name: o.name || 'My level', place: P.place, len: 420 + N * CELL + 260, cells: o.cells, fact: P.fact, about: '', see: [], stage: 'This level was built by a player. Look out for anything!', story: '' }; };
  function telling(o, who) {
    const rivals = TELLINGS[0].data.animals.map(a => a.id).filter(id => id !== who).slice(0, 11), T = CUSTOM.build({ player: who, rivals, course: 'cn', remix: 'pick', twist: 'none', stages: ['terraces'], title: 'My level' });
    T.data.regions = [region(o), T.data.regions[T.data.regions.length - 1]]; return Object.assign(T, { event: 'level', sky: o.sky });
  }
  const race = who => { from = from === 'bad' ? null : from; const me = who || H.who().id; H.start(telling(S, me), me, H.mode()); };
  function end(r) {
    H.show('<p class="kicker">' + (S.name ? '<span data-l10n="off">' + esc(S.name) + '</span>' : 'My level') + '</p>' + H.pc(r.id, 'mid') + '<h2>You came ' + GAME.ord(r.place) + '!</h2><p>Time: ' + GAME.fmt(r.time) + ' \u00b7 ' + 'Gifts and cards: ' + r.got + ' of ' + r.nItems + '</p><p class="row"><button class="btn" id="ev-go">Race again</button> <button class="btn ghost" id="ev-more">Change the level</button></p>');
    $('#ev-go').onclick = () => race(r.id); $('#ev-more').onclick = H.leave; $('#ev-go').focus();
  }

  // ---- the page
  const ART = { // one small picture for each thing, 40 by 40, standing on a line at y = 34
    r: '<path d="M8 34l4-13 9-5 9 6 3 12z" fill="#8a8496"/>', p: '<ellipse cx="20" cy="34" rx="16" ry="4.5" fill="#4f9bd2"/>', b: '<circle cx="20" cy="24" r="10" fill="#c8643c"/><path d="M12 19c5 3 11 3 16 0M11 27c6 3 12 3 18 0" fill="none"/>', l: '<path d="M2 34c9 0 10-20 18-20s9 20 18 20z" fill="#8fb85a"/>',
    g: '<path d="M1 34h9v5H1zM30 34h9v5h-9z" fill="#a8764a"/><path d="M14 14v14M20 11v19M26 14v14" stroke-dasharray="3 3" fill="none"/>', w: '<path d="M1 31c5-4 8-4 13 0s8 4 13 0 8-4 12 0v8H1z" fill="#4f9bc2"/>', s: '<path d="M7 34C16 30 26 22 33 9c2 13-8 24-20 25z" fill="#5cb04a"/>', d: '<path d="M7 20v14M33 20v14" /><path d="M4 14h32v5l-4 5-4-5-4 5-4-5-4 5-4-5-4 5-4-5z" fill="#d8413a"/>',
    t: '<path d="M3 16c5-1 8-6 9-9h16c1 3 4 8 9 9z" fill="#4a6a8a"/><path d="M9 16v18M31 16v18"/>', e: '<path d="M13 16h14v18H13z" fill="#d2141e"/><circle cx="20" cy="25" r="3.4" fill="#ffd23a"/>', u: '<path d="M14 3h12v16H14z" fill="#d2141e"/><circle cx="20" cy="11" r="3" fill="#ffd23a"/><path d="M20 24v9M16 28l4-4 4 4" fill="none"/>' };
  const pic = k => '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#2a1712" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (ART[k] || '') + '</g></svg>';
  const label = i => 'Square ' + (i + 1) + ': ' + (THINGS[S.cells[i]] || 'Empty');
  function render() {
    S = S || load(); $('#bl-from').hidden = !from; if (from) $('#bl-from').innerHTML = from === 'bad' ? '<b>We could not read this level.</b> <span>Part of the link may be missing. Ask your friend to send it again.</span>' : '<b>A friend built this level for you!</b> <span>Race it, or change it and send it back.</span>';
    $('#bl-tools').innerHTML = [...Object.keys(THINGS), '.'].map(k => '<button type="button" data-bl-t="' + k + '" aria-pressed="' + (tool === k) + '">' + (k === '.' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 11l18 18M29 11L11 29" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>' : pic(k)) + '<span>' + (THINGS[k] || 'Take away') + '</span></button>').join('');
    $('#bl-grid').innerHTML = [...S.cells].map((k, i) => '<button type="button" data-bl-c="' + i + '" class="' + (k === '.' ? '' : 'on') + '" aria-label="' + label(i) + '">' + pic(k) + '<i aria-hidden="true">' + (i + 1) + '</i></button>').join('');
    $('#bl-back').innerHTML = BACKS.map(id => '<option value="' + id + '"' + (id === S.bg ? ' selected' : '') + '>' + esc(CUSTOM.placeById(id).name) + '</option>').join(''); $('#bl-sky').innerHTML = Object.entries(CUSTOM.SKIES).map(([k, v]) => '<option value="' + k + '"' + (k === S.sky ? ' selected' : '') + '>' + esc(v.name) + '</option>').join('');
    if (document.activeElement !== $('#bl-name')) $('#bl-name').value = S.name;
  }
  function put(i, k) { S.cells = S.cells.slice(0, i) + k + S.cells.slice(i + 1); const b = $('[data-bl-c="' + i + '"]'); b.innerHTML = pic(k) + '<i aria-hidden="true">' + (i + 1) + '</i>'; b.classList.toggle('on', k !== '.'); b.setAttribute('aria-label', label(i)); save(); }
  const say = t => { $('#bl-note').textContent = t; };
  function surprise() { const easy = 'rrpples.', any = Object.keys(THINGS).join('') + 'eu..'; let c = '.'; while (c.length < N - 1) { const k = (c.length < 7 ? easy : any), x = k[Math.random() * k.length | 0]; c += x; if ('lwt'.includes(x) && c.length < N - 2) c += x; } S.cells = (c + '.'.repeat(N)).slice(0, N); S.bg = BACKS[Math.random() * BACKS.length | 0]; save(); render(); }
  const words = () => 'I built a level in The Great Race. Can you finish it?', copy = () => INVITE.send.copy(words(), link(), say);
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-bl-t]'), c = e.target.closest('[data-bl-c]'), id = e.target.id;
    if (t) { tool = t.dataset.blT; document.querySelectorAll('[data-bl-t]').forEach(b => b.setAttribute('aria-pressed', b === t)); }
    if (c) { const i = +c.dataset.blC; put(i, S.cells[i] === tool ? '.' : tool); }
    if (id === 'bl-go') race(); if (id === 'bl-copy') copy(); if (id === 'bl-share' && !await INVITE.send.share(null, '', words(), link())) copy();
    if (id === 'bl-new') { S.cells = '.'.repeat(N); save(); render(); } if (id === 'bl-rand') surprise();
  });
  document.addEventListener('change', e => { if (e.target.id === 'bl-back') { S.bg = e.target.value; save(); } if (e.target.id === 'bl-sky') { S.sky = e.target.value; save(); } });
  document.addEventListener('input', e => { if (e.target.id === 'bl-name') { S.name = e.target.value.slice(0, 30); save(); } });
  return { init: h => { H = h; }, read, render: () => A11Y.hold($('#v-build'), render), lay, end, stored, uncode, code, link, telling, N, THINGS, BACKS, get level() { return S; }, set level(o) { S = clean(o) || S; } };
})();
