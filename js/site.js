// Pages, progress and the birthday finder.
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const ALL = [...ANIMALS, CAT], byId = id => ALL.find(a => a.id === id), regById = id => REGIONS.find(r => r.id === id);
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  let prog = { done: {}, cards: [] }, pick = null, mode = 'gentle';
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem('gr-progress') || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem('gr-progress', JSON.stringify(prog)); } catch (e) {} };
  const catOpen = () => !!prog.done.rat;

  // ---- zodiac maths
  const lny = y => { const v = LNY[y - LNY_START]; return v ? { m: Math.floor(v / 100), d: v % 100 } : null; };
  const animalOf = y => ANIMALS[((y - 4) % 12 + 12) % 12];
  const elementOf = y => EL_ORDER[((y % 10) + 10) % 10];
  const yearsOf = i => { const out = []; for (let y = 1924 + i; y <= 2031; y += 12) out.push(y); return out; };
  const ny = new Date(); const thisZ = (() => { const y = ny.getFullYear(), l = lny(y); return (ny.getMonth() + 1) * 100 + ny.getDate() >= l.m * 100 + l.d ? y : y - 1; })();
  const nextNY = thisZ + 1, nl = lny(nextNY);

  // ---- portraits
  function paintPortraits(root = document) { root.querySelectorAll('canvas[data-p]').forEach(cv => PLUSH.portrait(cv, cv.dataset.p)); }
  const yangSeg = () => '<div class="seg" role="group" aria-label="Show 羊 as">' + YANG.FORMS.map(f => '<button data-yang="' + f + '" aria-pressed="' + (YANG.form === f) + '">' + YANG.NAMES[f] + '</button>').join('') + '</div>';
  const pc = (id, cls = '') => '<canvas class="pt ' + cls + '" data-p="' + id + '" aria-hidden="true"></canvas>';

  // ---- views
  function show(v) {
    NARRATE.stop();
    $$('main > section').forEach(s => s.hidden = true);
    const el = $('#v-' + v); if (el) el.hidden = false;
    $$('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v || (v === 'home' && a.getAttribute('href') === '#')));
    if (v !== 'play') { GAME.stop(); $('#stage').hidden = true; $('#pick').hidden = false; }
    paintPortraits(el || document);
    window.scrollTo(0, 0);
  }
  function route() {
    const h = location.hash.slice(1);
    if (!h) return show('home');
    if (['play', 'animals', 'places', 'finder'].includes(h)) { if (h === 'play') renderPick(); return show(h); }
    if (byId(h)) { renderAnimal(byId(h)); return show('animal'); }
    if (regById(h)) { renderRegion(regById(h)); return show('region'); }
    show('home');
  }

  // ---- home
  function renderHome() {
    const wheel = $('#wheel');
    wheel.innerHTML = ANIMALS.map((a, i) => {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      return '<a class="spoke" href="#' + a.id + '" style="--x:' + (50 + 41 * Math.cos(ang)).toFixed(2) + '%;--y:' + (50 + 41 * Math.sin(ang)).toFixed(2) + '%">' + pc(a.id) + '<span>' + (i + 1) + '. ' + a.name + ' <b>' + a.han + '</b></span></a>';
    }).join('') + '<div class="hub"><b>十二生肖</b><span>The twelve animals</span></div>';
    const na = animalOf(nextNY);
    $('#nextyear').innerHTML = 'Lunar New Year ' + nextNY + ' falls on <b>' + MON[nl.m - 1] + ' ' + nl.d + '</b>, starting the Year of the <a href="#' + na.id + '">' + elementOf(nextNY) + ' ' + na.name + '</a>.';
    $('#home-places').innerHTML = REGIONS.map((r, i) => '<a class="place" href="#' + r.id + '"><canvas class="scene" data-scene="' + r.id + '" aria-hidden="true"></canvas><b>Stage ' + (i + 1) + ': ' + esc(r.name) + '</b><span>' + esc(r.place) + '</span></a>').join('');
    $('#all-places').innerHTML = $('#home-places').innerHTML;
    $('#all-animals').innerHTML = ALL.map((a, i) => '<a class="card" href="#' + a.id + '">' + pc(a.id) + '<b>' + (a.id === 'cat' ? 'Bonus' : (i + 1) + '.') + ' ' + a.name + ' <span class="han">' + a.han + '</span></b><span>' + a.traits.join(', ') + '</span></a>').join('');
  }
  // small painted scene thumbnails
  function paintScenes(root = document) {
    root.querySelectorAll('canvas[data-scene]').forEach(cv => {
      const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1);
      cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); const s = r.height / 400 * d; c.scale(s, s);
      const W = r.width / (r.height / 400), id = cv.dataset.scene;
      SCENE.sky(c, W, id, id, 0); SCENE.far(c, 900, W, id, 1);
      if (id === 'river') { c.fillStyle = '#4f9bc2'; c.fillRect(0, 318, W, 90); } else if (id === 'peaks') { c.fillStyle = '#fff'; c.fillRect(0, 330, W, 80); SCENE.ground(c, id, W * .1, W * .6, true); } else SCENE.ground(c, id, 0, W, false);
      if (id !== 'river' && id !== 'peaks') SCENE.near(c, id, 0, W, 1, 3);
      PLUSH.draw(c, ANIMALS[REGIONS.findIndex(x => x.id === id) * 2].id, W * .45, id === 'river' ? 310 : 300, 1, {});
    });
  }

  // ---- animal page
  function renderAnimal(a) {
    const i = ANIMALS.indexOf(a), cat = a.id === 'cat';
    const ys = cat ? [] : yearsOf(i).slice(-8).reverse();
    const fr = a.friends.map(f => '<a href="#' + f + '">' + byId(f).name + ' ' + byId(f).han + '</a>').join(' and ');
    $('#v-animal').innerHTML =
      '<div class="band hero-a"><div class="wrap two"><div>' + pc(a.id, 'big') + (a.id === 'goat' ? '<div class="yang-row">' + yangSeg() + '</div>' : '') + '</div><div>' +
      '<p class="crumb"><a href="#animals">All animals</a></p>' +
      '<h1>' + (cat ? 'The Cat' : 'The ' + a.name) + ' <span class="han">' + a.han + '</span></h1>' +
      '<p class="py">' + a.py + (cat ? ' · the animal that missed the race' : ' · number ' + (i + 1) + ' of 12') + '</p>' +
      '<p class="lead">' + esc(a.legend) + '</p>' +
      (cat && !catOpen() ? '<p class="note">Finish the Rat\u2019s chapter to unlock the Cat\u2019s race.</p>' : '<a class="btn" href="#play" data-go="' + a.id + '">Play the ' + a.name + '\u2019s chapter</a>') +
      '</div></div></div>' +
      '<div class="band"><div class="wrap facts">' +
      (cat ? '' : '<div><h3>Fixed element</h3><p class="big">' + a.el + ' ' + ELEMENTS[a.el].han + '</p><p>' + ELEMENTS[a.el].d + '</p></div>' +
        '<div><h3>Yin or yang</h3><p class="big">' + a.yy + '</p><p>' + (a.yy === 'Yang' ? 'Yang is bright, active energy.' : 'Yin is calm, gentle energy.') + '</p></div>' +
        '<div><h3>Its hours</h3><p class="big">' + a.hours + '</p><p>Each animal also rules two hours of the day.</p></div>' +
        '<div><h3>Best friends</h3><p class="big">' + fr + '</p><p>Animals four places apart are said to get along best.</p></div>') +
      '<div><h3>Said to be</h3><p class="big">' + a.traits.join(', ') + '</p></div>' +
      '<div><h3>Special move in the game</h3><p class="big">' + esc(a.abN) + '</p><p>' + esc(a.abD) + '</p></div>' +
      '</div></div>' +
      (cat ? '' : '<div class="band alt"><div class="wrap"><h2>Years of the ' + a.name + '</h2><ul class="years">' +
        ys.map(y => { const l = lny(y); return '<li><b>' + y + '</b> ' + elementOf(y) + ' ' + a.name + '<span>from ' + MON[l.m - 1].slice(0, 3) + ' ' + l.d + '</span></li>'; }).join('') +
        '</ul><p class="small">Each zodiac year starts on Lunar New Year, so a birthday in January or early February may belong to the year before. <a href="#finder">Check a birthday</a>.</p></div></div>') +
      '<div class="band"><div class="wrap two-t"><div><h2>Did you know?</h2><p>' + esc(a.fact) + '</p></div><div><h2>Other tellings</h2><p>' + esc(a.other) + '</p></div></div></div>' +
      '<div class="band alt"><div class="wrap pager">' + pager(ALL, ALL.indexOf(a), x => 'The ' + x.name) + '</div></div>';
  }
  function pager(list, i, label) {
    const p = list[(i - 1 + list.length) % list.length], n = list[(i + 1) % list.length];
    return '<a href="#' + p.id + '">\u2190 ' + esc(label(p)) + '</a><a href="#' + n.id + '">' + esc(label(n)) + ' \u2192</a>';
  }
  // ---- region page
  function renderRegion(r) {
    const i = REGIONS.indexOf(r), got = prog.cards.includes(r.id);
    $('#v-region').innerHTML =
      '<div class="band hero-r"><canvas class="scene wide" data-scene="' + r.id + '" aria-hidden="true"></canvas><div class="wrap">' +
      '<p class="crumb"><a href="#places">All six stages</a></p><h1>Stage ' + (i + 1) + ': ' + esc(r.name) + '</h1><p class="py">' + esc(r.place) + (r.unesco ? ' · ' + esc(r.unesco) : '') + '</p></div></div>' +
      '<div class="band"><div class="wrap two-t"><div><h2>About this place</h2><p class="lead">' + esc(r.about) + '</p></div>' +
      '<div><h2>Things to see</h2><ul class="see">' + r.see.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div></div></div>' +
      '<div class="band alt"><div class="wrap two-t"><div><h2>In the game</h2><p>' + esc(r.stage) + '</p></div>' +
      '<div class="tcard' + (got ? ' got' : '') + '"><span class="han">宝</span><div><h3>Treasure card</h3><p>' + (got ? esc(r.fact) : 'Find the glowing treasure card in this stage to unlock a fact about ' + esc(r.place) + '.') + '</p></div></div></div></div>' +
      '<div class="band"><div class="wrap pager">' + pager(REGIONS, i, x => x.name) + '</div></div>';
    requestAnimationFrame(() => paintScenes($('#v-region')));
  }

  // ---- birthday finder
  function find(e) {
    e && e.preventDefault();
    const v = $('#bday').value, out = $('#bday-out'); if (!v) { out.innerHTML = ''; return; }
    const [y, m, d] = v.split('-').map(Number);
    if (y < 1901 || y > 2099) { out.innerHTML = '<p>Please pick a date between 1901 and 2099.</p>'; return; }
    const l = lny(y), before = m * 100 + d < l.m * 100 + l.d, zy = before ? y - 1 : y;
    const a = animalOf(zy), el = elementOf(zy), E = ELEMENTS[el], yy = zy % 2 ? 'Yin' : 'Yang';
    const zl = lny(zy);
    out.innerHTML = '<div class="result">' + pc(a.id, 'mid') + '<div><p class="small">Born ' + MON[m - 1] + ' ' + d + ', ' + y + '</p>' +
      '<h2>You are ' + (/^[AEIOU]/.test(el) ? 'an ' : 'a ') + el + ' ' + a.name + ' <span class="han">' + E.han + a.han + '</span></h2>' +
      '<p>Your zodiac year began on ' + MON[zl.m - 1] + ' ' + zl.d + ', ' + zy + '. ' + (before ? 'Your birthday comes before Lunar New Year ' + y + ' (' + MON[l.m - 1] + ' ' + l.d + '), so you belong to the year before.' : '') + '</p>' +
      '<p><b>' + el + ' ' + E.han + ' (' + E.py + '):</b> ' + E.d + ' <b>' + yy + '</b> year. The ' + a.name + ' is said to be ' + a.traits.join(', ').toLowerCase() + '.</p>' +
      '<p class="row"><a class="btn" href="#' + a.id + '">About the ' + a.name + '</a> <a class="btn ghost" href="#play" data-go="' + a.id + '">Race as the ' + a.name + '</a></p></div></div>';
    paintPortraits(out);
  }

  // ---- play
  function renderPick() {
    $('#grid').innerHTML = ALL.map((a, i) => {
      const lock = a.id === 'cat' && !catOpen(), dn = prog.done[a.id];
      return '<button class="ch' + (pick === a.id ? ' sel' : '') + '" data-id="' + a.id + '"' + (lock ? ' disabled' : '') + ' id="ch-' + a.id + '">' + pc(a.id) +
        '<b>' + a.name + ' <span class="han">' + a.han + '</span></b><span>' + (lock ? 'Locked: finish the Rat\u2019s story' : esc(a.abN)) + '</span>' +
        (dn ? '<i>Best: ' + GAME.ord(dn) + '</i>' : '') + '</button>';
    }).join('');
    $$('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('#yang-pick').innerHTML = '<span>羊 can be a goat, a sheep or a ram. Race as the</span> ' + yangSeg();
    paintPortraits($('#grid'));
  }
  function intro(id) {
    const a = byId(id); pick = id;
    $('#ov').innerHTML = '<div class="book">' + pc(id, 'mid') + '<h2>The ' + a.name + '\u2019s story <span class="han">' + a.han + '</span></h2><p>' + esc(a.intro) + '</p>' +
      '<p class="move"><b>Your special move: ' + esc(a.abN) + '.</b> ' + esc(a.abD) + '</p>' +
      '<p class="small">Jump: Space, Up arrow or tap the game. Sprint: F or Right arrow. Power: E or Shift. Pause: P.</p><p class="row"><button class="btn" id="go">Start the race</button> ' + narBtn() + '</p></div>';
    $('#ov').hidden = false; paintPortraits($('#ov')); $('#go').focus(); const rp = () => NARRATE.say(id + '-intro', a.intro); bindNar(rp); rp();
    $('#go').onclick = () => { NARRATE.stop(); const ch = CHOICES[id]; if (ch && ch.r === 0 && ch.f === 0) choice(ch, a2 => begin(id, { [a2.flag]: true })); else begin(id, {}); };
  }
  function choice(ch, cb) {
    $('#ov').innerHTML = '<div class="book"><h2>' + esc(ch.q) + '</h2><p class="row">' + ch.a.map((a, i) => '<button class="btn' + (i ? ' ghost' : '') + '" data-i="' + i + '">' + esc(a.t) + '</button>').join(' ') + '</p></div>';
    $('#ov').hidden = false; GAME.pause(true); NARRATE.say((pick || '') + '-choice', ch.q);
    $$('#ov [data-i]').forEach(b => b.onclick = () => { NARRATE.stop(); $('#ov').hidden = true; GAME.pause(false); cb(ch.a[+b.dataset.i]); });
    $('#ov [data-i]').focus();
  }
  function begin(id, flags) {
    $('#ov').hidden = true; $('#pick').hidden = true; $('#stage').hidden = false;
    $('#stage').scrollIntoView({ block: 'start' });
    GAME.start({ id, mode, flags, canvas: $('#cv') }, { choice, end, power: meter, sprint: spMeter });
    $('#pw-name').textContent = byId(id).abN;
  }
  let lastS = -1;
  function spMeter(f, on) { const v = Math.round(f * 20) / 20 + (on ? 2 : 0); if (v === lastS) return; lastS = v; const b = $('#sp'); b.style.setProperty('--p', Math.min(1, f)); b.classList.toggle('ready', f >= 1 && !on); b.classList.toggle('on', on); $('#sp-name').textContent = on ? 'Sprinting!' : 'Sprint'; }
  let lastP = -1;
  function meter(f, riding) { const v = Math.round(f * 20) / 20 + (riding ? 2 : 0); if (v === lastP) return; lastP = v; $('#pw').style.setProperty('--p', Math.min(1, f)); $('#pw').classList.toggle('ready', f >= 1 || riding); $('#pw-name').textContent = riding ? 'Jump off' : byId(pick).abN; }
  function end(r) {
    const a = byId(r.id), first = !prog.done[r.id], wasCat = catOpen();
    prog.done[r.id] = Math.min(prog.done[r.id] || 99, r.place);
    r.cards.forEach(c => { if (!prog.cards.includes(c)) prog.cards.push(c); }); save();
    const lines = Object.keys(r.flags).filter(f => ENDINGS[f]).map(f => '<p>' + esc(ENDINGS[f]) + '</p>').join('');
    const legendPlace = ANIMALS.indexOf(a) + 1;
    const cmp = r.id === 'cat' ? '' : r.place < legendPlace ? 'You beat the legend by ' + (legendPlace - r.place) + (legendPlace - r.place > 1 ? ' places!' : ' place!') : r.place === legendPlace ? 'Exactly like the legend!' : 'The legend placed the ' + a.name + ' ' + GAME.ord(legendPlace) + '.';
    $('#ov').innerHTML = '<div class="book wide"><div class="two-t"><div>' + pc(r.id, 'mid') + '<h2>You came ' + GAME.ord(r.place) + '!</h2><p class="small">Time ' + GAME.fmt(r.time) + ' · ' + r.env + ' red envelopes · ' + r.cards.length + (r.cards.length === 1 ? ' treasure card' : ' treasure cards') + '</p>' +
      '<p><b>' + cmp + '</b></p><p>' + esc(a.end) + '</p>' + lines +
      (r.id === 'rat' && !wasCat ? '<p class="unlock">You unlocked a bonus chapter: the Cat\u2019s story!</p>' : '') +
      (r.cards.length ? '<p class="small">Treasure cards: ' + r.cards.map(id => '<a href="#' + id + '">' + esc(regById(id).name) + '</a>').join(', ') + '</p>' : '') +
      '</div><ol class="rank">' + r.all.map(e => '<li' + (e.you ? ' class="you"' : '') + '><b>' + byId(e.id).name + '</b> ' + byId(e.id).han + (e.you ? ' (you)' : '') + '<span>' + GAME.fmt(e.t) + '</span></li>').join('') + '</ol></div>' +
      '<p class="row"><button class="btn" id="again">Race again</button> <button class="btn ghost" id="other">Choose another animal</button> <a class="btn ghost" href="#' + r.id + '">About the ' + a.name + '</a> ' + narBtn() + '</p></div>';
    $('#ov').hidden = false; paintPortraits($('#ov'));
    const rp = () => NARRATE.say(r.id + '-end', 'You came ' + GAME.ord(r.place) + '! ' + a.end + ' ' + Object.keys(r.flags).filter(f => ENDINGS[f]).map(f => ENDINGS[f]).join(' ')); bindNar(rp); rp();
    $('#again').onclick = () => intro(r.id);
    $('#other').onclick = () => { NARRATE.stop(); GAME.stop(); $('#ov').hidden = true; $('#stage').hidden = true; $('#pick').hidden = false; renderPick(); };
  }

  function narBtn() { return NARRATE.available ? '<button class="btn ghost" id="nar" aria-pressed="' + NARRATE.on + '">' + (NARRATE.on ? 'Narrator on' : 'Narrator off') + '</button>' : ''; }
  function bindNar(rp) { const b = $('#nar'); if (!b) return; b.onclick = () => { NARRATE.set(!NARRATE.on); b.textContent = NARRATE.on ? 'Narrator on' : 'Narrator off'; b.setAttribute('aria-pressed', NARRATE.on); if (NARRATE.on) rp(); }; }
  // ---- events
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]'); if (go) { pick = go.dataset.go; setTimeout(() => intro(pick), 30); }
    const ch = e.target.closest('.ch'); if (ch && !ch.disabled) { pick = ch.dataset.id; renderPick(); intro(pick); }
    const m = e.target.closest('#mode button'); if (m) { mode = m.dataset.m; renderPick(); }
    const yb = e.target.closest('[data-yang]'); if (yb) YANG.set(yb.dataset.yang);
  });
  // Switching goat / sheep / ram redraws every page that shows its name or picture, in place.
  YANG.on(f => {
    const h = location.hash.slice(1);
    renderHome();
    if (h === 'goat') renderAnimal(byId('goat'));
    if (h === 'play' && !$('#pick').hidden) renderPick();
    if (h === 'finder' && $('#bday').value) find();
    paintPortraits(); paintScenes();
    const b = $$('[data-yang="' + f + '"]').find(x => x.offsetParent); if (b) b.focus();
  });
  $('#finder-form').addEventListener('submit', find);
  $('#bday').addEventListener('change', find);
  $('#jump').addEventListener('pointerdown', e => { e.preventDefault(); GAME.jump(); });
  $('#pw').addEventListener('pointerdown', e => { e.preventDefault(); GAME.power(); });
  $('#sp').addEventListener('pointerdown', e => { e.preventDefault(); GAME.sprint(); });
  $('#cv').addEventListener('pointerdown', e => { e.preventDefault(); GAME.jump(); });
  $('#quit').addEventListener('click', () => { GAME.stop(); $('#ov').hidden = true; $('#stage').hidden = true; $('#pick').hidden = false; renderPick(); });
  const mute = $('#mute'); const setM = () => { mute.textContent = AUDIO.muted ? 'Sound off' : 'Sound on'; mute.setAttribute('aria-pressed', !AUDIO.muted); };
  mute.addEventListener('click', () => { AUDIO.setMuted(!AUDIO.muted); setM(); }); setM();
  let paused = false;
  addEventListener('keydown', e => {
    if (!GAME.state || $('#stage').hidden || !$('#ov').hidden) return;
    if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); GAME.jump(); }
    if (['KeyE', 'ShiftLeft', 'ShiftRight', 'Enter'].includes(e.code)) { e.preventDefault(); GAME.power(); }
    if (['KeyF', 'ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); GAME.sprint(); }
    if (e.code === 'KeyP' || e.code === 'Escape') { paused = !paused; GAME.pause(paused); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && GAME.state) { paused = true; GAME.pause(true); } });
  addEventListener('pointerdown', () => AUDIO.init(), { once: true });
  addEventListener('hashchange', route);
  let rt; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { paintPortraits(); paintScenes(); }, 150); }); ro.observe(document.body);

  const boot = d => { if (d && d.mode) mode = d.mode; if (d && d.pick) pick = d.pick; renderHome(); route(); requestAnimationFrame(() => paintScenes()); };
  window.claude?.hot?.snapshot(() => ({ mode, pick }));
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
