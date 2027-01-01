// Pages, progress and the birthday finder.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  let ALL = []; const refreshAll = () => { ALL = TELL.T.catBonus ? [...ANIMALS, CAT] : TELL.T.extra ? [...ANIMALS, TELL.T.extra] : [...ANIMALS]; }; refreshAll();
  const byId = id => ALL.find(a => a.id === id) || (id === 'cat' ? CN.cat : undefined), regById = id => REGIONS.find(r => r.id === id);
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // "the Chinese telling", but never "the The Buddha's gathering"
  const theName = T => /^the /i.test(T.name) ? 'the' + T.name.slice(3) : 'the ' + T.name;
  const prog = KEEP.box.progress.v; // cleaned, and shared with other open tabs (js/keep.js)
  const routeOf = SAVELINK.routeOf;
  let pick = null, mode = 'normal', players = 1, pick2 = null;
  // Unlockable charms for each animal (in any telling), worn in place of the telling's own charm.
  const LOOKS = [['coin', 'Lucky coin', 'Win a race as this animal'], ['lantern', 'Red lantern', 'Earn all three stars with this animal'], ['blossom', 'Plum blossom', 'Defy fate in a Legendary race'], ['bell', 'Gold bell', 'Finish a daily race as this animal']];
  // The Rat (or Mouse) is already first in the legend, so its Plum blossom is for winning a Legendary race.
  const howLook = (id, k, how) => k === 'blossom' && (TELL.T.fatePlace ? TELL.T.fatePlace[id] : ANIMALS.findIndex(a => a.id === id) + 1) === 1 ? 'Win a Legendary race' : how;
  const hasLook = (id, k) => LOOKS.some(l => l[0] === k) && (prog.looks[id] || []).includes(k);
  const lookOf = id => { const k = prog.look[id]; return k && hasLook(id, k) ? k : ''; };
  // Three stars per animal per telling: 1 = a top-three finish, 2 = every gift and card, 4 = beating the legend.
  const STAR = [[1, 'Finish in the top three'], [2, 'Collect every gift and treasure card'], [4, 'Beat the legend\u2019s place']];
  const starsOf = id => prog.stars[pk(id)] || 0;
  // Ghosts: your best run for each animal on each course, kept on this device.
  const ghosts = KEEP.box.ghosts.v;
  // The course that a time counts for. A race in the rain is not a race in the sun, so each weather has times of its own.
  const tellKey = () => { const w = GAME.skyNow(); return (TELL.T.custom ? 'c:' + (TELL.T.courseKey || TELL.T.course) : TELL.T.id) + (w === 'none' ? '' : '^' + w); };
  const ghostKey = id => tellKey() + ':' + id;
  function saveGhost(id, time, trail) { return saveGhostK(ghostKey(id), time, trail); }
  function saveGhostK(k, time, trail) {
    const old = ghosts[k]; if (!trail || trail.length < 20 || (old && old.t <= time)) return false;
    ghosts[k] = { t: time, p: trail, at: Date.now() };
    // When there are too many, time trials go first (their times are kept with the progress too; the best time of a whole race is only here), then the oldest.
    const keys = Object.keys(ghosts).filter(x => x !== k).sort((a, b) => b.startsWith('t:') - a.startsWith('t:') || ghosts[a].at - ghosts[b].at); keys.push(k); while (keys.length > 40) delete ghosts[keys.shift()];
    const G = KEEP.box.ghosts; G.sync(); if (!G.write()) { const all = Object.assign({}, ghosts); let kept = false; while (!kept && keys.length > 1) { delete ghosts[keys.shift()]; kept = G.write(); } if (!kept) G.fill(all); } // no room: the oldest ghosts go first
    return !!old;
  }
  const starHTML = (b, big) => '<span class="stars' + (big ? ' big' : '') + '" aria-label="' + STAR.filter(([m]) => b & m).length + ' of 3 stars" role="img">' + STAR.map(([m, t]) => '<i class="' + (b & m ? 'on' : '') + '" title="' + t + '">' + (b & m ? '\u2605' : '\u2606') + '</i>').join('') + '</span>';
  const save = () => { KEEP.box.progress.save(); SAVELINK.soon(); };
  // Progress is kept per telling (the Chinese telling keeps the old keys so earlier progress stays).
  const pk = id => KEEP.runKey(TELL.T.custom ? 'custom' : TELL.T.id, id);
  const done = id => prog.done[pk(id)];
  const catOpen = () => !!prog.done.rat;
  // An animal's place in the legend. The Chinese Cat has none: it comes after the twelve. An animal that is first in the legend cannot beat its place, so matching it earns the third star.
  const legendOf = id => TELL.T.fatePlace ? TELL.T.fatePlace[id] : ANIMALS.findIndex(a => a.id === id) + 1 || ANIMALS.length + 1;
  const starText = (id, m, t) => m === 4 && legendOf(id) === 1 ? 'Match the legend: finish first' : t;

  // ---- zodiac maths
  const elementOf = y => EL_ORDER[((y % 10) + 10) % 10];
  const yearsOf = i => { const out = []; for (let y = 1924 + i; y <= 2031; y += 12) out.push(y); return out; };

  // ---- portraits
  // Portraits that are not on show are left alone: every page paints its own when it opens.
  function paintPortraits(root = document) { root.querySelectorAll('canvas[data-p]').forEach(cv => cv.offsetParent && PLUSH.portrait(cv, cv.dataset.p, cv.dataset.el || undefined, cv.dataset.look || undefined)); }
  const pc = (id, cls = '', el = '', look = '') => '<canvas class="pt ' + cls + '" data-p="' + id + '"' + (el ? ' data-el="' + esc(el) + '"' : '') + (look ? ' data-look="' + esc(look) + '"' : '') + ' aria-hidden="true"></canvas>';
  // ---- elements
  let paused = false; // the race is paused (P, Escape, or the tab was hidden)
  const elFor = KEEP.box.el.v;
  // An element's colour under writing, and the colour of the writing: at least 4.5:1
  const EL_ON = { Metal: ['#b8bcc4', '#1d120c'], Water: ['#2d6fb3', '#ffffff'], Wood: ['#2f7d3b', '#ffffff'], Fire: ['#c93a21', '#ffffff'], Earth: ['#8a6420', '#ffffff'] };
  const elOf = id => elFor[id] || byId(id).el || 'Fire';
  const setElFor = (id, el) => { elFor[id] = el; KEEP.box.el.sync(); KEEP.box.el.write(); };
  const PAIR_AS = { buffalo: ['ox', /\bOx\b/g, 'Water Buffalo'], vcat: ['cat', null, ''] };
  const nk = k => (TELL.id && TELL.id !== 'cn' ? TELL.id + '-' : '') + k; // narration keys are per telling
  // ---- sources, footnotes and feedback
  const srcOf = T => SOURCES[T.id] || { src: [], gaps: [], notes: [] };
  const fnHTML = T => { const n = srcOf(T).notes || []; return n.length ? '<div class="fn">' + n.map(([m, t, u]) => '<p><sup>' + esc(m) + '</sup> ' + esc(t) + ' <a href="' + u + '" target="_blank" rel="noopener">Source</a></p>').join('') + '</div>' : ''; };
  const fbURL = (ctx, T) => FEEDBACK.issues + '?title=' + encodeURIComponent('Correction or source: ' + (T ? T.name + ' \u2014 ' : '') + ctx) +
    '&body=' + encodeURIComponent('Telling: ' + (T ? T.name : '') + '\nPage: ' + ctx + '\n\nWhat should change?\n\n\nYour source (a link, a book, or who told you):\n\n');
  const fbMail = (ctx, T) => FEEDBACK.email ? 'mailto:' + FEEDBACK.email + '?subject=' + encodeURIComponent('The Great Race: ' + (T ? T.name + ', ' : '') + ctx) + '&body=' + encodeURIComponent('What should change?\n\n\nYour source (a link, a book, or who told you):\n') : '';
  // Feedback on a translation: the mail already asks for what we need to correct it.
  const trMail = id => 'mailto:' + FEEDBACK.email + '?subject=' + encodeURIComponent('The Great Race: translation, ' + L10N.NAMES[id || L10N.text]) + '&body=' + encodeURIComponent('Language: ' + L10N.NAMES[id || L10N.text] + '\nPage: ' + (routeOf() || 'home') + '\n\nThe words that are wrong:\n\n\nWhat they should say:\n');
  function renderTranslations() { $('#tr-langs').innerHTML = L10N.DRAFT.map(id => '<li><b lang="' + id + '">' + L10N.NAMES[id] + '</b> <a class="btn ghost sm-btn" href="?lang=' + id + '#home">Open in ' + TR_EN[id] + '</a> <a href="' + trMail(id) + '" aria-label="Email a correction for ' + TR_EN[id] + '">Email a correction</a></li>').join(''); }
  const TR_EN = { 'zh-Hans': 'Mandarin', 'yue-Hant': 'Cantonese', 'nan-Hant': 'Hokkien', 'nan-Hant-TW': 'Taiwanese' };
  const fbHTML = (ctx, T) => '<p class="fb">Spot a mistake, or know a better source? <a href="' + fbURL(ctx, T) + '" target="_blank" rel="noopener">Suggest a correction or source</a>' +
    (FEEDBACK.email ? ' or <a href="' + fbMail(ctx, T) + '">email us</a>' : '') + '. <a href="#sources">See all our sources</a>.</p>' +
    '<p class="fb">' + (L10N.text === 'en' ? 'Do you read Chinese, Cantonese, Hokkien or Taiwanese? <a href="#translations">Help us check our AI translations</a>.' : 'This translation was made with AI. <a href="' + trMail() + '">Tell us about a wrong word</a>, and we will correct it.') + '</p>';
  function renderSources() {
    $('#src-list').innerHTML = TELLINGS.map(t => { const S = srcOf(t);
      return '<div class="srcblock" id="src-' + t.id + '" data-tl="' + t.id + '"><h2>' + esc(t.name) + '</h2>' +
        '<h3>Sources</h3><ul>' + S.src.map(([n, u]) => '<li><a href="' + u + '" target="_blank" rel="noopener">' + esc(n) + '</a></li>').join('') + '</ul>' + fnHTML(t) +
        (S.gaps && S.gaps.length ? '<h3>Still to check</h3><ul class="gaps">' + S.gaps.map(g => '<li>' + esc(g) + '</li>').join('') + '</ul>' : '') + fbHTML('Sources page', t) + '</div>'; }).join('');
    $('#src-fb').innerHTML = fbHTML('Sources page');
  }
  const an = w => (/^[AEIOU]/.test(w) ? 'an ' : 'a ') + w;
  // Tibetan years say iron where the Chinese ones say metal. The Chinese character of an element goes only in front of another one.
  const elName = el => TELL.T.elements === 'tibetan' && el === 'Metal' ? 'Iron' : el, elHan = (a, el) => /^[\u3400-\u9fff]/.test(a.han) ? ELEMENTS[el].han : '';
  const pairLine = (id, el) => { const m = PAIR_AS[id]; let t = ((ELEMENT_PAIRS[m ? m[0] : id] || {})[el] || ''); if (m && m[1]) t = t.replace(m[1], m[2]); return t.replace(/\{N\}/g, YANG.name); };
  const yangSeg = () => '<div class="seg" role="group" aria-label="Show 羊 as">' + YANG.FORMS.map(f => '<button data-yang="' + f + '" aria-pressed="' + (YANG.form === f) + '">' + YANG.NAMES[f] + '</button>').join('') + '</div>';

  // ---- views
  const wake = () => { if (!paused) return false; paused = false; GAME.pause(false); return true; }; // go on after a pause; true if it was paused
  const toPick = () => { if (GAME.state && !GAME.state.done) return; if (GAME.state) GAME.stop(); $('#stage').hidden = true; $('#pick').hidden = false; paintPortraits($('#pick')); }; // no race is running: back to the animals
  let cameFrom = null; // the page before the race: the window at the end of a race leads back to it
  // The menu shows where you are, by colour and for screen readers.
  const markNav = v => $$('nav a').forEach(a => { const on = a.getAttribute('href') === (v === 'home' ? '#' : '#' + v); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  function show(v) {
    if (v === 'play' && !CLASSLINK.races && routeOf() !== 'watch') { history.replaceState(null, '', '#games'); v = 'games'; MINI.hub($('#mg')); }
    if (v !== 'play' && v !== 'custom' && v !== 'build') cameFrom = { v, h: v === 'tellings' && needTell ? 'tellings' : routeOf() || 'home' };
    NARRATE.stop();
    MINI.stop();
    if (!$('#ov').hidden && (v !== 'play' || !(typeof GAME !== 'undefined' && GAME.state && !GAME.state.done))) $('#ov').hidden = true; // don't leave an intro or result open over another page
    $$('main > section').forEach(s => s.hidden = true);
    const el = $('#v-' + v); if (el) el.hidden = false;
    { const now = v === 'play' && routeOf() === 'watch' ? 'watch' : v; markNav(now); $$('.tabs').forEach(t => { t.hidden = !t.dataset.for.split(' ').includes(now); }); } // pages that belong together share a row of tabs
    if (v === 'home') renderFest(); else $('#fest').hidden = true;
    if (v === 'play') toPick();
    if (v !== 'play') { GAME.stop(); $('#stage').hidden = true; $('#pick').hidden = false; if (TELL.isCustom) { TELL.clearCustom(); refreshAll(); } }
    if (STORYMODE.state) { STORYMODE.stop(); $('#watch').hidden = true; $('#pick').hidden = false; }
    paintPortraits(el || document);
    window.scrollTo(0, 0);
    // Tell screen readers about the new page: its title, and focus on its heading (not on the first load).
    delete document.documentElement.dataset.title; const h1 = el && el.querySelector('h1'), name = v === 'home' || !h1 ? '' : L10N.read(h1);
    document.title = (name ? name + ' · ' : '') + 'The Great Race' + (name ? '' : ': the zodiac animals\u2019 New Year story');
    if (show.shown && show.shown !== routeOf() && h1 && $('#ov').hidden) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    show.shown = routeOf() || 'home';
  }
  // A link to a part of a page: shows it, and moves the focus to its heading.
  const toPart = id => setTimeout(() => { const e = document.getElementById(id); if (!e) return; e.scrollIntoView(); const h = e.matches('h2') ? e : e.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, 30);
  // A page that shares its heading with another gets a title of its own.
  const own = name => { document.documentElement.dataset.title = 'own'; document.title = name + ' \u00b7 The Great Race'; };
  function route() {
    let h = routeOf(); if (CLASSLINK.on && !CLASSLINK.ok(h)) { go = null; h = 'games'; history.replaceState(null, '', '#games'); } // a class link shows only the teacher's games
    if (h === 'play' && go && quickRace()) return; setTimeout(SAVELINK.stamp, 0);
    if (!h) return show('home');
    if (h === 'tellings' || h === 'nostory') { renderTellings(); show('tellings'); if (h === 'nostory') toPart(h); return; }
    if (h === 'homescreen') { const f = $('#priv-fb'); if (f && !f.innerHTML) f.innerHTML = fbHTML('Privacy question'); show('privacy'); toPart(h); return; }
    if (h === 'privacy') { const f = $('#priv-fb'); if (f && !f.innerHTML) f.innerHTML = fbHTML('Privacy question'); return show('privacy'); }
    if (h === 'relay' || h === 'trials') { if (TELL.isCustom && (TELL.T.chase || ANIMALS.length < 3)) { TELL.clearCustom(); refreshAll(); } // a relay needs three animals
      renderPick(); show('play'); history.replaceState(null, '', '#play' + (SAVELINK.code ? '!s=' + SAVELINK.code : '')); setTimeout(() => h === 'relay' ? openRelay() : openTrials(), 0); return; }
    if (h === 'games') { show('games'); MINI.hub($('#mg')); return; }
    if (h.startsWith('g-')) { const who = go && go.as; go = null; show('games'); if (who === 'sheep') YANG.visit('sheep'); MINI.open(h.slice(2), $('#mg'), who === 'sheep' ? 'goat' : who); if (who) MINI.quickstart(h.slice(2)); const g = MINI.GAMES.find(x => x.id === h.slice(2)); if (g) own(g.name); return; }
    if (h === 'classroom') { QUIZ.classroom(); return show('classroom'); }
    if (h === 'challenge') { CHALLENGE.render(); return show('challenge'); }
    if (h === 'build') { BUILDER.render(); return show('build'); }
    if (h === 'invite') { INVITES.render(); return show('invite'); }
    if (h === 'save') { SAVED.render(); show('save'); document.title = SAVED.title(); return; }
    if (h === 'stickers') { renderStickers(); return show('stickers'); }
    if (h === 'custom') { TELL.clearCustom(); refreshAll(); renderCustom(); return show('custom'); }
    if (h === 'newyear' || h.startsWith('ny-')) { renderNewYear(); show('newyear'); if (h !== 'newyear') toPart(h); return; }
    if (h === 'sources' || h === 'translations' || h.startsWith('src-')) { renderSources(); renderTranslations(); show('sources'); if (h !== 'sources') toPart(h); return; }
    if ((h === 'watch' || h === 'play') && !TELL.chosen && homeT().ready) TELL.set(homeT().id); // the telling shown on the home page counts as chosen
    if ((h === 'watch' || h === 'play') && !TELL.chosen) { needTell = h; renderTellings(true); return show('tellings'); }
    if (h === 'watch') { show('play'); own('Watch the story'); return watch(); }
    { const m = h.match(/^(places|animals)(?:-(\w+))?$/); if (m) { if (TELL.isCustom) { TELL.clearCustom(); refreshAll(); } seen[m[1]] = m[2] || 'all'; m[1] === 'places' ? renderPlaces() : renderAnimals(); show(m[1]); if (m[1] === 'places') requestAnimationFrame(() => paintScenes($('#v-places'))); return; } }
    if (['play', 'finder'].includes(h)) { if (h === 'play') renderPick(); return show(h); }
    if (byId(h)) { renderAnimal(byId(h)); return show('animal'); }
    { const e = CUSTOM.pool()[h]; if (e) { // an animal from another telling: say where it lives instead of quietly going home
      const ready = e.from.filter(f => TELLINGS.find(t => t.id === f.t).ready), other = e.from.filter(f => !TELLINGS.find(t => t.id === f.t).ready);
      $('#v-animal').innerHTML = '<div class="band hero-a"><div class="wrap two"><div>' + pc(h, 'big') + '</div><div><h1>The ' + esc(e.a.name) + '</h1><p class="lead">The ' + esc(e.a.name) + ' is not in ' + esc(theName(TELL.T)) + '. It appears in: ' + CUSTOM.versions(h).map(esc).join('; ') + '.</p>' +
        '<p class="row">' + ready.map(f => '<button class="btn" data-tell-animal="' + f.t + '|' + h + '">Switch to ' + esc(theName(TELLINGS.find(t => t.id === f.t))) + '</button>').join(' ') + ' <a class="btn ghost" href="#custom">Race it in a Custom race</a>' + (other.length ? ' <a class="btn ghost" href="#nostory">About the calendars with no story</a>' : '') + '</p></div></div></div>';
      paintPortraits($('#v-animal')); return show('animal'); } }
    { const e = allPlaces().find(e => e.r.id === h); if (e) { renderRegion(e); return show('region'); } }
    show('home');
  }

  // ---- home
  function renderElements() {
    const box = $('#els-more'); if (!box) return;
    const P = (i, r) => [210 + Math.sin(i * 2 * Math.PI / 5) * r, 175 - Math.cos(i * 2 * Math.PI / 5) * r];
    const sh = (a, b, k) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [a[0] + dx * k / L, a[1] + dy * k / L, b[0] - dx * k / L, b[1] - dy * k / L]; };
    const ln = (a, b, col, w, dash, m) => { const [x1, y1, x2, y2] = sh(a, b, 44); return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="5 5"' : '') + ' marker-end="url(#' + m + ')"/>'; };
    let svg = '<svg viewBox="0 0 420 350" class="cycle" role="img" aria-label="The five elements cycle. Solid arrows: Wood feeds Fire, Fire feeds Earth, Earth feeds Metal, Metal feeds Water, Water feeds Wood. Dashed arrows: Wood checks Earth, Earth checks Water, Water checks Fire, Fire checks Metal, Metal checks Wood.">' +
      '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#b3001b"/></marker><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a7a6a"/></marker></defs>';
    for (let i = 0; i < 5; i++) svg += ln(P(i, 130), P((i + 2) % 5, 130), '#8a7a6a', 2, 1, 'ah2');
    for (let i = 0; i < 5; i++) svg += ln(P(i, 130), P((i + 1) % 5, 130), '#b3001b', 3, 0, 'ah');
    EL_LIST.forEach((e, i) => { const [x, y] = P(i, 130); svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="38" fill="' + EL_ON[e][0] + '"/><text x="' + x.toFixed(1) + '" y="' + (y + 2).toFixed(1) + '" text-anchor="middle" class="ch" style="fill:' + EL_ON[e][1] + '">' + ELEMENTS[e].han + '</text><text x="' + x.toFixed(1) + '" y="' + (y + 22).toFixed(1) + '" text-anchor="middle" class="nm" style="fill:' + EL_ON[e][1] + '">' + e + '</text>'; });
    svg += '</svg>';
    const ends = { Metal: '0 or 1', Water: '2 or 3', Wood: '4 or 5', Fire: '6 or 7', Earth: '8 or 9' };
    box.innerHTML = '<div class="two-t cyc">' + svg + '<div><h3>How the elements work together</h3><p>The five elements, 五行 (wǔxíng), are five kinds of energy that the ancient Chinese saw in everything: the seasons, the directions, colours, and people\u2019s characters.</p>' +
      '<p><b class="red">Each element feeds the next</b> (solid arrows, 相生 xiāngshēng): Wood feeds Fire, Fire makes Earth, Earth grows Metal, Metal gathers Water, and Water nourishes Wood.</p>' +
      '<p><b>Each element also keeps another in check</b> (dashed arrows, 相克 xiāngkè): Wood breaks up Earth, Earth holds back Water, Water puts out Fire, Fire melts Metal, and Metal cuts Wood.</p>' +
      '<p>Every year has an animal and an element, set by the last digit of the year. Twelve animals and five elements make a 60-year cycle, so each pairing, like the Fire Horse, comes around once every 60 years.</p></div></div>' +
      '<div class="elcards">' + EL_LIST.map(e => { const E = ELEMENTS[e]; return '<div class="elcard" style="--ec:' + E.c + '"><p class="big"><span class="han">' + E.han + '</span> ' + e + ' <span class="py">' + E.py + '</span></p><p class="small">Years ending in ' + ends[e] + '</p><p>' + E.more + '</p>' +
        '<ul class="elfacts"><li><b>Season</b> ' + E.season + '</li><li><b>Direction</b> ' + E.direction + '</li><li><b>Colour</b> ' + E.colour + '</li><li><b>Virtue</b> ' + E.virtue + '</li><li><b>Said to be</b> ' + E.traits.join(', ') + '</li></ul>' +
        '<p class="small">' + E.why + '</p><p class="small"><b>In the race: ' + E.power.n + '.</b> ' + esc(E.power.d) + '</p></div>'; }).join('') + '</div>';
  }
  // ---- tellings
  let needTell = '';
  const festToday = () => FESTIVE.on().map(x => x.t); // ?fest=vn previews a festival (js/festival.js)
  // None of the stories we found says where the race took place, so every telling shows this note beside its stages.
  const placesNote = T => T.id === 'buddha' ? 'The stories do not say where the animals travelled from. In our game, the stages are real places in India and Nepal linked to the Buddha\u2019s life.' : 'The story does not say where the race took place. In our game, the stages are real places in ' + (T.country || 'the region') + ', where this telling is told.';
  // ---- New Year customs: the chosen telling first, then the other tellings, then those with no story
  function renderNewYear() {
    const order = [TELL.T, ...TELLINGS.filter(t => t !== TELL.T && !t.nostory), ...TELLINGS.filter(t => t !== TELL.T && t.nostory)];
    $('#ny-cal').innerHTML = calYear(); paintPortraits($('#ny-cal'));
    $('#ny-list').innerHTML = order.filter(t => NEWYEAR[t.id]).map(t => {
      const n = NEWYEAR[t.id];
      if (n.none) return '<div class="nyblock" id="ny-' + t.id + '"><h2>' + esc(t.name) + '</h2><p>' + esc(n.none) + '</p></div>';
      const date = nextNewYear(t);
      return '<div class="nyblock" id="ny-' + t.id + '" data-tl="' + t.id + '"><p class="kicker">' + esc(t.name) + (t.nostory ? ' · no story found' : '') + '</p><h2>' + esc(n.name) + '</h2>' +
        (n.greet[0] ? '<p class="greet"><span class="nat">' + esc(n.greet[0]) + '</span> <span class="small">' + esc(n.greet[1]) + '</span></p>' : '') +
        '<p><b>When:</b> ' + esc(n.when) + (date ? ' ' + date : '') + '</p>' +
        '<div class="nyitems">' + n.items.map(([h, x]) => '<div class="nyitem"><h3>' + esc(h) + '</h3><p>' + esc(x) + '</p></div>').join('') + '</div>' +
        '<p class="small srcs"><b>Sources:</b> ' + n.src.map(([l, u]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(l) + '</a>').join(' · ') + '</p>' +
        (NYPAGE[t.id] ? '<p><a href="new-year/' + NYPAGE[t.id][0] + '/">What is shared and what is special</a></p>' : '') +
        (t.ready ? '<p class="row"><button class="btn sm-btn" data-tell-go="' + t.id + '">Play ' + esc(theName(t)) + '</button></p>' : '') + '</div>';
    }).join('') + '<div class="nyblock">' + fbHTML('New Year customs') + '</div>';
  }
  // ---- custom race
  const short = T => T.name.replace(/ telling$/, '').replace(/^The /, '');
  const cz = { player: null, rivals: [], course: 'cn', remix: 'none', twist: 'none', stages: [] };
  function czRandom() { const ids = CUSTOM.list().map(e => e.id).filter(id => id !== cz.player); for (let i = ids.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; } cz.rivals = ids.slice(0, 11); }
  // one animal for each of the twelve places, drawn from any version (so the rivals make a full cycle)
  function czLegend() {
    const P = CUSTOM.pool(), byPos = {};
    for (const e of Object.values(P)) for (const f of e.from) if (f.pos) (byPos[f.pos] = byPos[f.pos] || new Set()).add(e.id);
    const mine = new Set(P[cz.player].from.map(f => f.pos).filter(Boolean));
    cz.rivals = [];
    for (let p = 1; p <= 12; p++) { if (mine.has(p) && cz.rivals.length + 1 >= 12) continue; const opts = [...(byPos[p] || [])].filter(id => id !== cz.player && !cz.rivals.includes(id)); if (opts.length) cz.rivals.push(opts[Math.random() * opts.length | 0]); }
    cz.rivals = cz.rivals.slice(0, 11);
  }
  function czCard(e, on, kind) {
    const tags = [...new Set(e.from.map(f => f.tn + (f.nostory ? '*' : '')))];
    return '<button type="button" class="cz' + (on ? ' sel' : '') + '" data-cz="' + kind + '" data-id="' + e.id + '" title="' + esc(CUSTOM.versions(e.id).join('\n')) + '" aria-pressed="' + on + '">' + pc(e.id) + '<b>' + esc(e.a.name) + '</b><span class="cztags">' + esc(tags.length > 4 ? tags.slice(0, 3).join(', ') + ' +' + (tags.length - 3) : tags.join(', ')) + '</span></button>';
  }
  const renderCustom = () => A11Y.hold($('#v-custom'), drawCustom);
  function drawCustom() {
    const L = CUSTOM.list();
    if (!cz.player) { cz.player = pick && CUSTOM.pool()[pick] ? pick : 'rat'; czRandom(); }
    $('#cz-you').innerHTML = L.map(e => czCard(e, e.id === cz.player, 'you')).join('');
    const me = CUSTOM.pool()[cz.player];
    $('#cz-info').innerHTML = '<b>' + esc(me.a.name) + '</b> appears in ' + me.from.length + (me.from.length === 1 ? ' version' : ' versions') + ':<ul>' + CUSTOM.versions(cz.player).map(v => '<li>' + esc(v) + '</li>').join('') + '</ul><p class="small">* We have no story for this version, only its calendar.</p>';
    $('#cz-riv').innerHTML = L.filter(e => e.id !== cz.player).map(e => czCard(e, cz.rivals.includes(e.id), 'riv')).join('');
    $('#cz-count').textContent = '(' + cz.rivals.length + ' of 11)';
    $('#cz-course').innerHTML = TELLINGS.map(t => '<option value="' + t.id + '"' + (t.id === cz.course ? ' selected' : '') + '>' + esc(short(t)) + ': ' + esc(t.country || '') + '</option>').join('');
    const C = TELLINGS.find(t => t.id === cz.course);
    $('#cz-remix').value = cz.remix;
    $('#cz-twist').innerHTML = Object.entries(CUSTOM.TWISTS).map(([k, v]) => '<option value="' + k + '"' + (k === cz.twist ? ' selected' : '') + '>' + esc(v.name) + '</option>').join('');
    drawPlaces(C); renderQuick(true); paintQuick(true);
    $('#cz-course-p').textContent = (cz.remix === 'pick' ? 'Your own route, then the ' + C.data.regions[C.data.regions.length - 1].name.replace(/^The /, '') + ' finish.' : cz.remix === 'mix' ? 'Five stages picked at random from every telling, then the ' + C.data.regions[C.data.regions.length - 1].name.replace(/^The /, '') + ' finish.' : cz.remix === 'shuffle' ? 'The stages of this course in a new order each race, ending at ' + C.data.regions[C.data.regions.length - 1].name.replace(/^The /, 'the ') + '.' : C.data.regions.map(r => r.name).join(' \u2192 ') + '.') + (cz.twist !== 'none' ? ' Twist: ' + CUSTOM.TWISTS[cz.twist].d : '');
    $$('#cz-mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('#cz-mode-note').textContent = mode === 'legend' ? 'Legendary: each animal takes its place from one of its versions, chosen at random. Animals with the same place tie, and you must defy fate to finish higher.' : MODE_NOTE[mode];
    $('#cz-go').disabled = !cz.rivals.length || (cz.remix === 'pick' && !cz.stages.length);
    paintPortraits($('#v-custom'));
  }
  // Picking the places: tap to add or take away; the numbers show the order. The pictures are made once and kept, as there are many.
  function drawPlaces(C) {
    const box = $('#cz-pick'); $('#cz-new-p').hidden = cz.remix === 'pick'; box.hidden = cz.remix !== 'pick'; if (box.hidden) return;
    if (!cz.stages.length && !cz.picked) cz.stages = CUSTOM.PLACES.map(r => r.id); cz.picked = true; // the first time, start with the new places
    const list = $('#cz-places');
    if (!list.firstChild) {
      list.innerHTML = CUSTOM.places().map((g, i) => '<details' + (i ? '' : ' open') + '><summary>' + esc(g.name) + '</summary><div class="czgrid czp-grid">' + g.list.map(r => '<button type="button" class="cz czp" data-czp="' + r.id + '" aria-pressed="false"><canvas data-scene="' + r.id + '" data-bg="' + (r.bg || r.id) + '" data-mech="' + (r.mech || r.id) + '" data-a="" aria-hidden="true"></canvas><b>' + esc(r.name) + '</b><span class="cztags">' + esc(r.place) + '</span><span class="czn" aria-hidden="true"></span></button>').join('') + '</div></details>').join('');
      list.addEventListener('toggle', e => { if (e.target.open) requestAnimationFrame(() => paintScenes(e.target, true)); }, true);
      requestAnimationFrame(() => paintScenes(list));
    }
    const full = cz.stages.length >= CUSTOM.MOST;
    $$('#cz-places .czp').forEach(b => { const k = cz.stages.indexOf(b.dataset.czp); b.classList.toggle('sel', k >= 0); b.setAttribute('aria-pressed', k >= 0); b.setAttribute('aria-disabled', full && k < 0); b.querySelector('.czn').textContent = k < 0 ? '' : k + 1; });
    $('#cz-places-n').textContent = '(' + cz.stages.length + ' of ' + CUSTOM.MOST + ')';
    $('#cz-route').innerHTML = cz.stages.map((id, i) => { const n = esc(CUSTOM.placeById(id).name), b = (d, sign, say, off) => '<button type="button" class="btn ghost sm-btn" data-czm="' + d + '" data-i="' + i + '" aria-label="' + say + ': ' + n + '"' + (off ? ' disabled' : '') + '>' + sign + '</button>';
      return '<li><span class="czr-n">' + (i + 1) + '</span><b>' + n + '</b><span class="czr-b">' + b('up', '\u2191', 'Earlier', !i) + b('down', '\u2193', 'Later', i === cz.stages.length - 1) + b('out', '\u2715', 'Remove') + '</span></li>'; }).join('') + '<li class="czr-fin"><span class="czr-n">\u2691</span><b>' + esc(C.data.regions[C.data.regions.length - 1].name) + '</b></li>';
  }
  function placeTap(e) {
    const p = e.target.closest('[data-czp]'), m = e.target.closest('[data-czm]'), a = cz.stages;
    if (p) { const id = p.dataset.czp, k = a.indexOf(id); if (k >= 0) a.splice(k, 1); else if (a.length < CUSTOM.MOST) a.push(id); else return; }
    else if (m) { const i = +m.dataset.i, d = m.dataset.czm; if (d === 'out') a.splice(i, 1); else { const j = i + (d === 'up' ? -1 : 1); [a[i], a[j]] = [a[j], a[i]]; } }
    else if (e.target.closest('#cz-p-rand')) { const all = CUSTOM.places().flatMap(g => g.list.map(r => r.id)); cz.stages = []; while (cz.stages.length < 5) { const id = all.splice(Math.random() * all.length | 0, 1)[0]; cz.stages.push(id); } }
    else if (e.target.closest('#cz-p-clear')) cz.stages = [];
    else return;
    renderCustom();
  }
  let rtl = false; // races run from left to right, unless the player turns them around (the quick play switch or the tick box)
  // ---- quick play: one tap starts a race, with the last animal (or any animal) and the rest chosen for you
  let quickWho = null, season = 'any'; // the season of the new cities
  const someOf = a => a[Math.random() * a.length | 0];
  const quickAnimal = custom => { if (custom) return cz.player; const ids = playable().map(a => a.id); if (!ids.includes(quickWho)) quickWho = pick && ids.includes(pick) ? pick : someOf(ids); return quickWho; };
  function renderQuick(custom) {
    const box = $(custom ? '#quick-custom' : '#quick-play'), id = quickAnimal(custom), a = custom ? CUSTOM.pool()[id].a : byId(id);
    const b = (k, t) => '<button type="button" class="btn sm-btn" data-q="' + k + '">' + esc(t) + '</button>';
    const modes = custom ? [['surprise', 'Surprise race'], ['mix', 'Mixed stages'], ...Object.entries(CUSTOM.TWISTS).filter(([k]) => k !== 'none').map(([k, v]) => ['tw:' + k, v.name])] : [['easy', 'Easy race'], ['normal', 'Normal race'], ['hard', 'Tough race'], ['legend', 'Legendary race'], ['two', 'Two players'], ['relay', 'Relay race'], ['trial', 'Time trial'], ['surprise', 'Surprise race']];
    const tile = (k, r, name) => '<button type="button" class="qtile" data-q="' + k + '"><canvas data-scene="' + r.id + '" data-bg="' + (r.bg || r.id) + '" data-mech="' + (r.mech || r.id) + '" data-a="" aria-hidden="true"></canvas><b>' + esc(name) + '</b></button>';
    box.querySelector('.q-who').innerHTML = pc(id) + '<span>One tap and you race as the <b>' + esc(a.name) + '</b>.</span> <button type="button" class="btn ghost sm-btn" data-q="who">Another animal</button>'; paintPortraits(box.querySelector('.q-who'));
    if (!custom) LUCK.put($('#luck-race'), 'coins'); renderSky(); if (box.querySelector('.q-lv').firstChild) return; // the rest never changes
    box.querySelector('.q-modes').innerHTML = modes.map(([k, t]) => b(k, t)).join('');
    const ev = box.querySelector('.q-ev'); if (ev) { ev.innerHTML = EVENTS.tiles().map(([k, art, name]) => '<button type="button" class="qtile" data-q="' + k + '">' + art + '<b>' + esc(name) + '</b></button>').join(''); requestAnimationFrame(() => EVENTS.paint(ev)); }
    for (const [q, list] of [['.q-ct', CUSTOM.CITIES], ['.q-bt', CUSTOM.BOATS]]) box.querySelector(q).innerHTML = list.map(r => tile('lv:' + r.id, r, r.name)).join('');
    box.querySelector('.q-jr').innerHTML = COURSES.RUNS.map(j => tile('jr:' + j.id, CUSTOM.placeById(j.legs[0][0]), j.name).replace('</button>', '<span class="small">' + esc(j.d) + '</span></button>')).join('');
    box.querySelector('.q-lv').innerHTML = [...CUSTOM.WILDS, ...CUSTOM.PLACES].map(r => tile('lv:' + r.id, r, r.name)).join('') + tile('time', CUSTOM.ERAS[0], 'Cities through time') + (custom ? CUSTOM.ERAS.map(r => tile('lv:' + r.id, r, r.name)).join('') : '');
    const all = document.createElement('button'); all.type = 'button'; all.className = 'btn ghost sm-btn q-all'; all.textContent = 'Show all levels'; box.querySelector('.q-lv').after(all); // seen on phones only
    all.onclick = () => { box.classList.add('all'); all.previousElementSibling.children[6].focus(); paintQuick(custom); };
  }
  function renderSky() {
    const now = GAME.opts.sky, K = WEATHER.KINDS;
    $$('.wx').forEach(b => { if (!b.firstChild) b.innerHTML = Object.entries(K).map(([k, v]) => '<button type="button" data-sky="' + k + '">' + esc(v.name) + '</button>').join(''); [...b.children].forEach(x => x.setAttribute('aria-pressed', x.dataset.sky === now)); });
    $$('.wx-d').forEach(p => { p.textContent = K[now].d; });
    const Z = COURSES.SEASONS, S = [['any', 'Surprise', 'Each race picks a season that the city really has.'], ['', 'No season', 'Dry streets and a clear sky.'], ...['spring', 'rainy', 'hot', 'fest'].map(k => [k, Z[k].name, Z[k].d])];
    $$('.ssn').forEach(b => { if (!b.firstChild) b.innerHTML = S.map(([k, n]) => '<button type="button" data-season="' + k + '">' + esc(n) + '</button>').join(''); [...b.children].forEach(x => x.setAttribute('aria-pressed', x.dataset.season === season)); });
    $$('.ssn-d').forEach(p => { p.textContent = S.find(x => x[0] === season)[2]; });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-sky]'); if (b) { GAME.opts.sky = b.dataset.sky; renderSky(); } const s = e.target.closest('[data-season]'); if (s) { season = s.dataset.season; renderSky(); } });
  const paintQuick = custom => requestAnimationFrame(() => paintScenes($(custom ? '#quick-custom' : '#quick-play'), true));
  function quick(k, custom, here) { // here: the address already is #play
    if (k === 'who') { const ids = custom ? CUSTOM.list().map(e => e.id) : playable().map(a => a.id), now = quickAnimal(custom), id = someOf(ids.filter(x => x !== now)); if (custom) { cz.player = id; cz.rivals = cz.rivals.filter(x => x !== id); if (!cz.rivals.length) czRandom(); renderCustom(); } else { quickWho = id; renderQuick(false); } const w = $(custom ? '#quick-custom [data-q=who]' : '#quick-play [data-q=who]'); if (w) w.focus({ preventScroll: true }); return; }
    if (k.startsWith('ev:')) return EVENTS.go(k.slice(3));
    const who = quickAnimal(custom), own = { surprise: ['mix', someOf(Object.keys(CUSTOM.TWISTS))], mix: ['mix'], time: ['pick', 'none', CUSTOM.ERAS.map(r => r.id)] }[k] || (k.startsWith('tw:') ? ['none', k.slice(3)] : k.startsWith('lv:') ? ['pick', 'none', [k.slice(3)]] : k.startsWith('jr:') ? ['none'] : null);
    if (own) { // a custom race
      const L = CUSTOM.list().map(e => e.id).filter(id => id !== who), rivals = []; while (rivals.length < 11) rivals.push(L.splice(Math.random() * L.length | 0, 1)[0]);
      players = 1; TELL.setCustom(CUSTOM.build({ player: who, rivals, course: 'cn', remix: own[0], twist: own[1] || 'none', stages: own[2] || [], season, journey: k.startsWith('jr:') ? k.slice(3) : '' })); refreshAll(); pick = who; if (!here) history.pushState(null, '', '#play'); SAVELINK.stamp(); show('play'); renderPick(); return begin(who, {});
    }
    if (TELL.isCustom) { TELL.clearCustom(); refreshAll(); }
    const all = playable().map(a => a.id), me = all.includes(who) ? who : someOf(all), rest = all.filter(id => id !== me); pick = me;
    if (k === 'relay') { relayTeam = [me]; while (relayTeam.length < 3) relayTeam.push(rest.splice(Math.random() * rest.length | 0, 1)[0]); return startAlt({ id: me, team: relayTeam.slice(), els: Object.fromEntries(relayTeam.map(i => [i, elOf(i)])) }); }
    if (k === 'trial') return startAlt({ id: me, trial: Math.random() * REGIONS.length | 0 });
    players = k === 'two' ? 2 : 1; if (k === 'two') { if (!rest.includes(pick2)) pick2 = someOf(rest); if (mode === 'legend') mode = 'normal'; } else mode = k;
    const ch = CHOICES[me]; begin(me, ch && ch.r === 0 && ch.f === 0 ? { [ch.a[1].flag]: true } : {}); // the Rat's opening question is answered as in the legend
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) quick(b.dataset.q, !!b.closest('#quick-custom')); });
  // A card on a telling's page (js/playas.js): #play!tell=vn&as=vcat&go=relay starts that race at once. Anything unknown just opens the page.
  let go = null; const askedGo = q => { const as = q.get('as'); go = as && CUSTOM.pool()[as] ? { as, race: q.get('go') || '' } : null; if (go) history.replaceState(null, '', '#' + routeOf()); }; // out of the address, so that Back does not start it again
  function quickRace() {
    const { as, race } = go, own = ['surprise', 'mix', 'time'].includes(race) || (race.startsWith('lv:') && CUSTOM.CITIES.some(r => 'lv:' + r.id === race)); go = null;
    if (own) { cz.player = as; cz.rivals = cz.rivals.filter(x => x !== as); if (!cz.rivals.length) czRandom(); cz.player = as; }
    else if ((race === 'relay' || race === 'trial') && playable().some(a => a.id === as)) { quickWho = as; renderPick(); show('play'); }
    else return false;
    quick(race, own, true); return true;
  }
  // ---- daily race
  function dailyHTML(where) {
    const d = CUSTOM.daily(), P = CUSTOM.pool(), a = P[d.player].a, C = TELLINGS.find(t => t.id === d.course), best = prog.daily[d.key];
    const bits = [esc(a.name) + ' on the ' + esc(short(C)) + ' course'];
    if (d.remix === 'shuffle') bits.push('stages shuffled'); if (d.remix === 'mix') bits.push('stages from every telling'); if (d.twist && d.twist !== 'none') bits.push(esc(CUSTOM.TWISTS[d.twist].name.toLowerCase()));
    return (where === 'home' ? '<h2>' + esc(d.title) + '</h2>' : '<b>' + esc(d.title) + ':</b> ') + '<span>' + pc(d.player) + bits.join(' · ') + '. A new race every day, the same for everyone.' + (best ? ' Your best today: ' + GAME.ord(best) + '.' : '') + '</span> <button class="btn' + (where === 'home' ? '' : ' sm-btn') + '" data-daily="' + d.key + '" type="button">' + (best ? 'Race again' : 'Race today\u2019s race') + '</button>';
  }
  function renderDaily() { for (const [id, w] of [['#daily-play', 'play']]) { const el = $(id); if (el) { el.innerHTML = dailyHTML(w); paintPortraits(el); } } }
  function dailyStart(k) { const d = CUSTOM.daily(new Date(k / 1e4 | 0, (k / 100 | 0) % 100 - 1, k % 100, 12)); /* the race on the card, even if midnight has passed */ TELL.setCustom(CUSTOM.build(Object.assign({}, d, { rng: CUSTOM.seeded(d.key + 7), daily: d.key }))); mode = 'normal'; refreshAll(); pick = d.player; history.pushState(null, '', '#play'); SAVELINK.stamp(); show('play'); renderPick(); intro(d.player); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-daily]'); if (b) dailyStart(+b.dataset.daily); });
  // ---- Japanese epilogue: the Cat, told the wrong day, chases the Rat
  function chaseStart() {
    const J = TELLINGS.find(t => t.id === 'jp'), regs = J.data.regions.slice(-2), rat = J.data.animals[0]; // the Cat's words here come from the Japanese telling, not from the Chinese Cat who overslept
    const jpCat = Object.assign({}, CN.cat, { intro: 'The Cat woke up and hurried to the palace, but it was a day too late: the Rat had told it the wrong day!', end: J.minute[1] });
    const intro0 = 'In our game, the Cat chases the Rat. Catch it before it reaches the gate.';
    const T = Object.assign({}, J, { custom: true, chase: true, course: 'jp', courseKey: 'jp-chase', name: 'The Cat\u2019s chase', catBonus: false, extra: null, twist: null,
      data: { animals: [rat, jpCat], regions: regs, story: { [regs[0].id]: { all: intro0 }, [regs[1].id]: { all: 'Faster, Cat! The Rat is almost at the palace gate.' } }, moments: {}, choices: {}, cat: null },
      sprites: ['rat', 'cat'], lineup: [rat.name, 'Cat'], names: null, fatePlace: { rat: 1, cat: 2 }, fateFrom: { rat: { tn: 'Japanese', pos: 1, name: rat.name }, cat: { tn: 'Japanese', pos: null, name: 'Cat' } }, ties: () => false });
    NARRATE.stop(); GAME.stop(); TELL.setCustom(T); mode = 'normal'; refreshAll(); pick = 'cat'; show('play'); renderPick(); intro(pick);
  }
  function czStart() {
    if (!cz.rivals.length || (cz.remix === 'pick' && !cz.stages.length)) return;
    TELL.setCustom(CUSTOM.build({ ...cz, season })); refreshAll(); pick = cz.player;
    history.pushState(null, '', '#play'); SAVELINK.stamp(); show('play'); renderPick(); intro(cz.player);
  }
  // ---- sticker book: every treasure card (a place) and every New Year custom, across all the tellings
  setTimeout(() => INVITES.greet(SAVELINK.first), 0);
  setTimeout(SAVELINK.load, 0);
  // The donation line (see DONATE in js/invite.js): a button in the footer, and one line under a card that has just been sent.
  if (INVITE.DONATE.line()) { $('#support').innerHTML = INVITE.DONATE.packet(); $('#support').hidden = false; $('#priv-don').hidden = false; }
  addEventListener('card:sent', () => { const row = $$('#inv-share, #cg-share, #pc-dl').map(b => b.closest('.row') || b.parentElement).find(r => r.offsetParent); if (!row || !INVITE.DONATE.line() || row.parentElement.querySelector('.after-card')) return; const p = document.createElement('p'); p.className = 'small after-card'; p.innerHTML = INVITE.DONATE.line(); (row.parentElement.querySelector('#inv-note, #cg-note') || row).after(p); });
  // Another open tab saved, replaced or deleted progress: this tab has taken it in, so its address and its open page follow.
  KEEP.onChange = () => {
    SAVELINK.update(); const h = routeOf(); if (GAME.state && !GAME.state.done && !$('#stage').hidden) return;
    if (!h || h === 'home') { renderHome(); paintPortraits(); } if (h.startsWith('animals')) { renderAnimals(); paintPortraits($('#v-animals')); } if (h === 'stickers') renderStickers(); if (h === 'save') SAVED.render(); if (h === 'challenge') CHALLENGE.render(); if (h === 'games') MINI.hub($('#mg')); if (h === 'play' && !$('#pick').hidden && $('#ov').hidden) renderPick();
  };
  const stickerSet = (id, title, cards) => '<div class="stkset" data-tl="' + id + '"><h2>' + title + '</h2><div class="stkgrid">' + cards + '</div></div>';
  function renderStickers() {
    let got = 0, all = 0;
    const html = TELLINGS.map(t => {
      const regs = t.data.regions, ny = NEWYEAR[t.id] && NEWYEAR[t.id].items || [], nyGot = prog.ny[t.id] || 0;
      const places = regs.map(r => { all++; const on = prog.cards.includes(r.id); if (on) got++;
        return '<div class="stk' + (on ? ' on' : '') + '">' + (on ? '<canvas data-scene="' + r.id + '" data-bg="' + (r.bg || r.id) + '" data-mech="' + (r.mech || r.id) + '" data-a=""></canvas><b>' + esc(r.name) + '</b><span>' + esc(r.place) + '</span>' : '<div class="q">?</div><b>A place</b><span>Find the treasure card on stage ' + (regs.indexOf(r) + 1) + '</span>') + '</div>'; }).join('');
      const cust = ny.map((it, i) => { all++; const on = i < nyGot; if (on) got++;
        return '<div class="stk cu' + (on ? ' on' : '') + '">' + (on ? '<div class="cuic">\u2728</div><b>' + esc(it[0]) + '</b><span>' + esc(it[1]) + '</span>' : '<div class="q">?</div><b>A New Year custom</b><span>Finish a race on this course to find it</span>') + '</div>'; }).join('');
      return stickerSet(t.id, esc(t.name) + (t.nostory ? ' <span class="small">(no story; play it in a Custom race)</span>' : ''), places + cust);
    }).join('');
    const newSet = list => list.map(r => { all++; const on = prog.cards.includes(r.id); if (on) got++;
      return '<div class="stk' + (on ? ' on' : '') + '">' + (on ? '<canvas data-scene="' + r.id + '" data-bg="' + r.bg + '" data-mech="' + r.mech + '" data-a=""></canvas><b>' + esc(r.name) + '</b><span>' + esc(r.place) + '</span>' : '<div class="q">?</div><b>A place</b><span>Pick a new place in a Custom race and find its treasure card</span>') + '</div>'; }).join('');
    const awardSet = set => EVENTS.AWARDS.filter(a => a.set === set).map(a => { all++; const v = prog.awards[a.id]; if (v) got++;
      return '<div class="stk aw' + (v ? ' on' : '') + '">' + (v ? '<div class="cuic">' + (a.id.startsWith('cup:') ? EVENTS.trophy(v, 70) : a.id.startsWith('nian') ? '<canvas data-ev="nian-off" width="300" height="180" aria-hidden="true"></canvas>' : '\u2605') + '</div><b>' + esc(a.name) + '</b>' : '<div class="q">?</div><b>' + esc(a.name) + '</b><span>' + esc(a.how) + '</span>') + '</div>'; }).join('');
    $('#stk-list').innerHTML = html + stickerSet('new', 'New places', newSet(CUSTOM.PLACES)) + stickerSet('wild', 'Wild places', newSet(CUSTOM.WILDS)) + stickerSet('time', 'Cities through time', newSet(CUSTOM.ERAS)) + stickerSet('city', 'New cities', newSet(CUSTOM.CITIES)) + stickerSet('boats', 'Boat races', newSet(CUSTOM.BOATS)) + stickerSet('cups', 'Trophies', awardSet('cups')) + stickerSet('week', 'Weekly challenges', awardSet('week')); $('#stk-count').textContent = got + ' of ' + all + ' stickers';
    requestAnimationFrame(() => { paintScenes($('#stk-list')); EVENTS.paint($('#stk-list')); });
  }
  // each finished race on a course reveals that telling's next New Year custom
  // ---- special races: the cup, the weekly challenge, Nian and levels you built (js/events.js, js/builder.js)
  function eventOver() { const back = TELL.T.event === 'level' ? 'build' : ''; NARRATE.stop(); GAME.stop(); TELL.clearCustom(); refreshAll(); closeAlt(); if (back) location.hash = back; else A11Y.land('.q-ev .qtile', '#v-play h1'); }
  const EV = { esc, pc, paint: paintPortraits, scenes: el => { paintScenes(el); EVENTS.paint(el); }, prog: () => prog, save, newCard: () => newCard(), cards: keepCards, mode: () => mode === 'legend' ? 'normal' : mode, name: id => CUSTOM.pool()[id].a.name, leave: eventOver,
    away() { if (GAME.state && !GAME.state.done) GAME.stop(); },
    who() { GAME.stop(); $('#stage').hidden = true; $('#pick').hidden = false; if (TELL.isCustom) { TELL.clearCustom(); refreshAll(); renderPick(); } return CUSTOM.pool()[quickAnimal(false)].a; },
    other() { const ids = playable().map(a => a.id); quickWho = someOf(ids.filter(x => x !== quickWho)); renderQuick(false); },
    start(T, who, m) { players = 1; TELL.setCustom(T); refreshAll(); pick = who; if (routeOf() !== 'play') { history.pushState(null, '', '#play'); SAVELINK.stamp(); } show('play'); $('#ov').hidden = true; begin(who, {}, m); } };
  EVENTS.init(EV); BUILDER.init(Object.assign({ show: EVENTS.show }, EV)); BUILDER.read(SAVELINK.first);
  CHALLENGE.init({ esc, pc, paint: paintPortraits, fmt: t => fmtT(t),
    go(tid, aid, st) { TELL.set(tid); if (TELL.isCustom) TELL.clearCustom(); refreshAll(); if (mode === 'legend') mode = 'normal'; players = 1; pick = aid; location.hash = 'play'; setTimeout(() => st >= 0 ? startAlt({ id: aid, trial: st }) : intro(aid), 60); } });
  CHALLENGE.read(SAVELINK.first);
  SAVELINK.init({ route });
  INVITES.init({ esc, pc, paint: paintPortraits });
  SAVED.init({ esc, pc, starHTML, theName, LOOKS, paint: paintPortraits, pack: SAVELINK.pack, url: SAVELINK.url,
    go(tid, aid) { TELL.set(tid); if (TELL.isCustom) TELL.clearCustom(); refreshAll(); mode = mode === 'legend' ? 'normal' : mode; pick = aid; location.hash = 'play'; setTimeout(() => intro(aid), 60); } });
  function nextCustom(tid) { const ny = NEWYEAR[tid] && NEWYEAR[tid].items; if (!ny) return null; const n = prog.ny[tid] || 0; if (n >= ny.length) return null; prog.ny[tid] = n + 1; return ny[n]; }
  // Each telling's own page (made by tools/build-pages.js from tools/page-data.js; a test checks that the two lists match).
  const PAGE = { cn: ['chinese-zodiac', 'The Chinese zodiac story'], vn: ['vietnamese-zodiac', 'The Vietnamese zodiac story'], ko: ['korean-zodiac', 'The Korean zodiac story'], jp: ['japanese-zodiac', 'The Japanese zodiac story'], bo: ['tibetan-zodiac', 'The Tibetan zodiac story'], mn: ['mongolian-zodiac', 'The Mongolian zodiac story'], kz: ['kazakh-zodiac', 'The Kazakh zodiac story'], buddha: ['buddhas-gathering', 'The Buddha\u2019s gathering'], th: ['thai-zodiac', 'The Thai zodiac'], tai: ['lanna-zodiac', 'The Lanna zodiac'], dai: ['dai-zodiac', 'The Dai zodiac'], tamu: ['tamu-gurung-zodiac', 'The Tamu (Gurung) zodiac'] };
  function renderTellings(need) {
    $('#tell-need').hidden = !need;
    const fest = festToday().map(t => t.id);
    const card = t => {
      const sp = t.sprites.map((id, i) => PLUSH.has(id) ? pc(id, 'xs') : '<span class="xs-miss" title="' + esc(t.lineup[i]) + '">' + esc(t.lineup[i][0]) + '</span>').join('');
      return '<div class="tell' + (t.ready ? '' : ' soon') + (TELL.id === t.id ? ' on' : '') + '" data-tl="' + t.id + '">' +
        '<div class="tell-h"><h2>' + esc(t.name) + (t.native ? ' <span class="nat">' + esc(t.native) + '</span>' : '') + '</h2>' + (fest.includes(t.id) ? '<span class="tag fest-tag">' + esc(t.festival) + ' today!</span>' : '') + (t.ready ? '' : t.nostory ? '<span class="tag">No story found</span>' : '<span class="tag">Coming soon</span>') + '</div>' +
        '<div class="tell-sp">' + sp + '</div>' +
        '<p>' + esc(t.frame) + '</p>' +
        '<p class="small"><b>The twelve:</b> ' + t.lineup.map((n, i) => esc(n) + (t.names ? ' <span class="nat">' + esc(t.names[i]) + '</span>' : '')).join(', ') + '</p>' +
        fnHTML(t) + (t.nostory ? '' : '<p class="small"><b>Where the race goes:</b> ' + esc(placesNote(t)) + '</p>') + '<p class="small"><b>Followed in:</b> ' + esc(t.where) + '</p><p class="small"><b>The year starts:</b> ' + esc(t.starts) + '</p>' +
        ((srcOf(t).gaps || []).length ? '<p class="small gapnote"><b>Still to check:</b> ' + esc(srcOf(t).gaps[0]) + ' <a href="#src-' + t.id + '">Sources and open questions</a></p>' : '') +
        (t.places && !t.ready && !t.nostory ? '<p class="small">' + esc(t.places) + '</p>' : '') +
        (t.ready ? '<p class="row"><button class="btn" data-tell="' + t.id + '">' + (TELL.id === t.id ? 'Chosen' : 'Choose this telling') + '</button></p>' : '') + (PAGE[t.id] ? '<p class="small tell-page"><span>Read it as one page:</span> <a href="tellings/' + PAGE[t.id][0] + '/">' + esc(PAGE[t.id][1]) + '</a>' + '</p>' + (t.calendar === false ? '' : '<p class="small tell-chart"><a href="tellings/' + PAGE[t.id][0] + '/#chart">' + esc(chartName(t.id)) + '</a></p>') : '') + '</div>';
    };
    $('#tells').innerHTML = TELLINGS.filter(t => !t.nostory).map(card).join('') +
      '<div class="nostory" id="nostory"><h2>We have no story for these</h2><p>These traditions count the years with the same twelve-year cycle, but their animals, names or new year are different. We have not found a story of how their animals were chosen, so there is no race or story to play for them. If you know one, please <a href="#sources">send us a source</a>.</p></div>' +
      TELLINGS.filter(t => t.nostory).map(card).join('');
    paintPortraits($('#tells'));
  }
  // While a celebration is on: its garland on every page, and its place and things on the home page with the animal of the new year.
  const newYearName = x => { const T = x.t, y = T.prevYear ? x.y + 1 : x.y, e = elementOf(y), five = T.elements === 'five' ? e + ' ' : T.elements === 'tibetan' ? (e === 'Metal' ? 'Iron' : e) + ' ' : ''; return 'Year of the ' + five + T.lineup[FESTIVE.slot(x)].replace(/\*+$/, ''); };
  function renderFest() {
    const f = FESTIVE.on(), box = $('#fest'); document.documentElement.dataset.fest = f.length ? f[0].t.deco : '';
    if (!f.length) { box.hidden = true; return; }
    const x = f[0], t = x.t;
    box.innerHTML = FESTIVE.scene(t.id, pc(FESTIVE.animal(x), 'fest-an')) + '<div class="wrap fest-in"><div><p class="fest-greet">' + (t.greet[0] ? '<span class="nat">' + esc(t.greet[0]) + '</span> ' : '') + '<span>' + esc(t.greet[1]) + '</span></p><h2>It is ' + esc(t.festival.replace(/^The /, 'the ')) + '!</h2><p class="fest-yr">' + esc(newYearName(x)) + '</p></div><p class="row">' +
      (t.ready ? '<button class="btn big" type="button" data-tell-go="' + t.id + '">Play ' + esc(theName(t)) + '</button>' : t.nostory ? '<a class="btn" href="#nostory">About the ' + esc(t.name.replace(/ telling$/, '')) + ' twelve animals</a>' : '') + ' <a class="btn ghost" href="#ny-' + t.id + '">How it is celebrated</a></p>' +
      (f.length > 1 ? '<p class="row fest-also"><span>Also today:</span> ' + f.slice(1).map(o => '<button class="btn ghost sm-btn" type="button" data-fest-show="' + o.t.id + '">' + esc(o.t.festival) + '</button>').join(' ') + '</p>' : '') + '</div>';
    box.hidden = routeOf() !== '' && routeOf() !== 'home'; paintPortraits(box);
  }
  // ---- the calendar of celebrations
  const calDate = x => { const d = n => MON[n.getMonth()] + ' ' + n.getDate(); if (FESTIVE.SPAN.includes(x.t.id)) return (x.t.approx ? 'around ' : '') + d(x.from) + ' to ' + x.to.getDate(); return (x.t.approx ? 'around ' : '') + d(x.start) + ', ' + x.start.getFullYear(); };
  const inDays = n => n === 1 ? 'tomorrow' : 'in ' + n + ' days';
  const calCard = (x, tag, now) => { const t = x.t; return '<li class="cal-card' + (now ? ' now' : '') + '" data-fest-id="' + t.id + '"><img alt="" src="assets/fests/' + t.id + '.webp" width="640" height="280" loading="lazy"><div>' + (tag ? '<span class="cal-tag">' + esc(tag) + '</span>' : '') + '<h3>' + esc(t.festival) + '</h3><p class="cal-when">' + esc(calDate(x)) + '</p><p class="small">' + esc((t.country || '').replace(/^./, c => c.toUpperCase())) + '</p><p class="cal-yr">' + pc(FESTIVE.animal(x)) + '<span>' + esc(newYearName(x)) + '</span></p><a href="#ny-' + t.id + '">How it is celebrated</a>' + (t.ready ? '<button class="linkish" type="button" data-tell-go="' + t.id + '">Play ' + esc(theName(t)) + '</button>' : '<a href="#nostory">Its twelve animals</a>') + '</div></li>'; };
  function renderCal() {
    const A = FESTIVE.all(), left = x => FESTIVE.gap(A.d, x.start), cards = [];
    if (A.recent) cards.push(calCard(A.recent, 'Most recent'));
    for (const x of FESTIVE.on()) cards.push(calCard(x, 'Happening now', true));
    const n = Math.max(1, 4 - cards.length); A.next.slice(0, n).forEach((x, i) => cards.push(calCard(x, left(x) > 28 ? 'Coming up: ' + MON[x.start.getMonth()] : (i ? 'Then: ' : 'Next: ') + inDays(left(x)), !i && !A.now.length)));
    $('#cal').innerHTML = cards.join(''); $('#race-card').innerHTML = MINI.raceCard(CUSTOM.daily().key); $('#home-games').innerHTML = $('#play-games').innerHTML = MINI.minis(['lion', 'yut', 'kitchen', 'riddles', 'raft', 'quiz']); paintPortraits($('#cal'));
    const row = $('#cal'), first = row.querySelector('.now'); if (first && row.scrollWidth > row.clientWidth + 4) row.scrollLeft = first.offsetLeft - row.firstChild.offsetLeft; // on a phone the row starts at what is on now, or next
  }
  const calYear = () => { const A = FESTIVE.all(), seen = new Set(); return [...FESTIVE.on(), ...A.next].filter(x => !seen.has(x.t.id) && seen.add(x.t.id)).map(x => calCard(x, A.now.some(n => n.t === x.t) ? 'Happening now' : '', A.now.some(n => n.t === x.t))).join(''); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-fest-show]'); if (!b) return; FESTIVE.show(b.dataset.festShow); renderFest(); const h = $('#fest h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); });
  function renderChip() { const t = TELL.T; $('#tchip').textContent = TELL.chosen ? t.name : 'Choose a telling'; $('#tchip').classList.toggle('pick', !TELL.chosen); }
  // The home page pages through every telling with arrows. Ready tellings switch the whole site;
  // planned ones show a preview of their animals, story and places.
  const HT = TELLINGS.filter(t => !t.nostory); // the home arrows page only through tellings with a told story
  let homeIdx = Math.max(0, HT.findIndex(t => t.id === (TELL.id || 'cn')));
  const homeT = () => HT[homeIdx];
  function stepTelling(d) {
    homeIdx = (homeIdx + d + HT.length) % HT.length; const T = homeT();
    if (T.ready && TELL.id !== T.id) TELL.set(T.id); else { renderHome(); paintPortraits(); paintScenes(); }
  }
  function nextNewYear(T) {
    if (T.calendar === false) return '';
    const now = new Date(); let y = now.getFullYear(), st = T.start(y), d = new Date(y, st.m - 1, st.d);
    if (d <= now) { y++; st = T.start(y); d = new Date(y, st.m - 1, st.d); }
    const zy = T.prevYear ? y + 1 : y, slot = TELL.slotOf(zy), e = elementOf(zy);
    const five = T.elements === 'five' ? e + ' ' : T.elements === 'tibetan' ? (e === 'Metal' ? 'Iron' : e) + ' ' : '';
    return esc(T.festival) + ' ' + y + (T.approx ? ' falls around' : ' falls on') + ' <b>' + MON[d.getMonth()] + ' ' + d.getDate() + '</b>, starting the Year of the ' + five + esc(T.lineup[slot]) + (T.names ? ' <span class="nat">' + esc(T.names[slot]) + '</span>' : '') + '.';
  }
  function renderHome() {
    try { renderDaily(); } catch (e) {}
    renderElements(); renderFest(); renderCal(); renderChip(); SAVED.home();
    const T = homeT(), preview = !T.ready;
    $('#t-name').textContent = T.name + (preview ? ' (coming soon)' : '');
    $('#t-dots').innerHTML = HT.map((t, i) => '<i class="' + (i === homeIdx ? 'on' : '') + (t.ready ? '' : ' soon') + '"></i>').join('');
    $('#hero-lead').textContent = preview ? T.frame + ' This telling is coming soon.' : TELL.chosen ? T.lead + ' You are playing ' + theName(T) + '.' : T.lead;
    $('#hero-cta').innerHTML = preview ? '<a class="btn big" href="#tellings">Learn about this telling</a> <a class="btn ghost" href="#finder">Find your animal</a>'
      : '<a class="btn big" href="#play">Play the race</a> <a class="btn ghost" href="#watch">Watch the story</a> <a class="btn ghost" href="#finder">Find your animal</a> <a class="btn ghost" href="#tellings">All tellings</a>';
    $('#nextyear').innerHTML = nextNewYear(T);
    const wheel = $('#wheel'), spokes = preview ? T.sprites.map((id, i) => ({ id, name: T.lineup[i], nat: T.names ? T.names[i] : '', href: '#tellings' }))
      : ANIMALS.map(a => ({ id: a.id, name: a.short || a.name, nat: a.han, href: '#' + a.id }));
    // This year's animal, worked out from today's date with this telling's own new year (the Buddha's gathering uses the Chinese calendar).
    const CT = T.calendar === false || !T.start ? TELLINGS[0] : T, nowY = TELL.yearOf(CT, new Date()), nowSlot = TELL.slotOf(nowY);
    const pos = i => { const ang = (i / 12) * Math.PI * 2 - Math.PI / 2; return '--x:' + (50 + 41 * Math.cos(ang)).toFixed(2) + '%;--y:' + (50 + 41 * Math.sin(ang)).toFixed(2) + '%'; };
    // Portraits first, then every label in a layer on top, so no white circle can cover a label.
    wheel.innerHTML = spokes.map((a, i) => {
      const img = PLUSH.has(a.id) ? pc(a.id) : '<span class="pt miss">' + esc(a.name[0]) + '</span>';
      return '<a class="spoke' + (i === nowSlot ? ' now' : '') + '" href="' + a.href + '" style="' + pos(i) + '" aria-label="' + esc((i + 1) + '. ' + a.name + (i === nowSlot ? ', ' + nowY + ', this year\u2019s animal' : '')) + '">' + img + (i === nowSlot ? '<em class="nowtag">' + nowY + '</em>' : '') + '</a>';
    }).join('') + spokes.map((a, i) => '<span class="wlab' + (i === nowSlot ? ' now' : '') + '" style="' + pos(i) + '" aria-hidden="true">' + (i + 1) + '. ' + esc(a.name) + (a.nat ? ' <b>' + esc(a.nat) + '</b>' : '') + '</span>').join('') + '<div class="hub"><b' + (T.latin || T.hubLatin ? ' class="lat"' : '') + '>' + esc(T.hub || '十二生肖') + '</b><span>The twelve animals</span></div>';
    document.documentElement.dataset.homeTell = T.id;
    $('#stages-h').textContent = (preview ? 'Six planned stages through ' : 'Six stages through ') + (T.country || 'China');
    $('#stages-p').textContent = preview ? (T.places || '') : (T.stagesP || '') + ' ' + placesNote(T);
    // fixed lines that used to assume the Chinese telling
    { const fl = $('#finder-lead'); if (fl) fl.textContent = 'Your animal comes from the year you were born' + (T.elements === 'none' ? '' : ', and your element comes from the last digit of that year') + '. ' + (T.id === 'jp' ? 'In Japan the zodiac year starts on January 1.' : 'The zodiac year starts at ' + (T.festival || 'Lunar New Year') + ', not January 1.'); }
    { const lg = $('.logo .han'); if (lg) { lg.textContent = T.hub && T.hub !== '12' ? T.hub : '\u5341\u4e8c\u751f\u8096'; lg.lang = ({ cn: 'zh', vn: 'vi', ko: 'ko', jp: 'ja', bo: 'bo', mn: 'mn', kz: 'kk' })[T.id] || ''; } }
    $('#minute').innerHTML = (T.minute || [T.frame]).map(p => '<p>' + esc(p) + '</p>').join('') + fnHTML(T) + '<p class="small"><a href="#src-' + T.id + '">Sources and open questions for ' + esc(theName(T)) + '</a></p>';
    if (preview) { $('#home-places').innerHTML = ''; return; }
    $('#home-places').innerHTML = REGIONS.map((r, i) => '<a class="place" href="#' + r.id + '"><canvas class="scene" data-scene="' + r.id + '" aria-hidden="true"></canvas><b>Stage ' + (i + 1) + ': ' + esc(r.name) + '</b><span>' + esc(r.place) + '</span></a>').join('');
  }
  // ---- the places and the animals: every one, or those of a single telling. #places-vn and #animals-vn open a page already filtered.
  const seen = { places: 'all', animals: 'all' }, EXTRA = [['new', 'New places', CUSTOM.PLACES], ['wild', 'Wild places', CUSTOM.WILDS], ['time', 'Cities through time', CUSTOM.ERAS], ['city', 'New cities', CUSTOM.CITIES], ['boats', 'Boat races', CUSTOM.BOATS]];
  const inTelling = T => T.catBonus ? [...T.data.animals, T.data.cat || CAT] : T.extra ? [...T.data.animals, T.extra] : T.data.animals;
  let placeList = null; // { r: the place, T: its telling (none for the places of custom races), g: its group, i: its stage }
  const allPlaces = () => placeList || (placeList = [...TELLINGS.flatMap(T => T.data.regions.map((r, i) => ({ r, T, g: T.id, i }))), ...EXTRA.flatMap(([g, , list]) => list.map((r, i) => ({ r, g, i })))]);
  const groupName = g => { const x = EXTRA.find(x => x[0] === g); return x ? x[1] : TELLINGS.find(t => t.id === g).name; };
  const sceneOf = (e, cls = '') => '<canvas class="scene' + cls + '" data-scene="' + e.r.id + '" data-bg="' + (e.r.bg || e.r.id) + '" data-mech="' + (e.r.mech || e.r.id) + '" data-a="' + (e.T ? e.T.data.animals[e.i * 2].id : '') + '" aria-hidden="true"></canvas>';
  function filterMenu(page) { // the menu that picks a telling, filled in once
    const sel = $('#' + page + '-f'); if (!sel.firstChild) {
      const opt = (v, t) => '<option value="' + v + '">' + esc(t) + '</option>', group = (n, list) => '<optgroup label="' + n + '">' + list.join('') + '</optgroup>';
      sel.innerHTML = opt('all', 'All tellings') + group('Tellings with a story', TELLINGS.filter(t => !t.nostory).map(t => opt(t.id, t.name))) + group('Calendars with no story', TELLINGS.filter(t => t.nostory).map(t => opt(t.id, t.name))) + (page === 'places' ? group('Only in custom races', EXTRA.map(x => opt(x[0], x[1]))) : '');
      sel.onchange = () => { seen[page] = sel.value; history.replaceState(null, '', '#' + page + (sel.value === 'all' ? '' : '-' + sel.value) + (SAVELINK.code ? '!s=' + SAVELINK.code : '')); if (page === 'places') { renderPlaces(); requestAnimationFrame(() => paintScenes($('#v-places'))); } else { renderAnimals(); paintPortraits($('#v-animals')); } };
    }
    if (![...sel.options].some(o => o.value === seen[page])) seen[page] = 'all'; sel.value = seen[page]; return seen[page];
  }
  // The page of New Year traditions (in /new-year/) for a telling or for a place of a custom race; made by tools/build-pages.js from tools/newyear-data.js.
  const chartName = id => PAGE[id][1].replace(/^The /, '').replace(/ story$/, '') + ' chart'; // the same words as tools/build-pages.js
  const NYPAGE = { id: ['indonesia', 'Indonesia'], ph: ['philippines', 'the Philippines'], kh: ['cambodia', 'Cambodia'], cn: ['china', 'China'], vn: ['vietnam', 'Vietnam'], ko: ['korea', 'Korea'], jp: ['japan', 'Japan'], bo: ['tibet-and-the-himalaya', 'Tibet and the Himalaya'], mn: ['mongolia', 'Mongolia'], kz: ['kazakhstan', 'Kazakhstan'], th: ['thailand', 'Thailand'], tai: ['northern-thailand', 'northern Thailand'], dai: ['xishuangbanna', 'Xishuangbanna'], tamu: ['tamu-gurung-nepal', 'the Gurung hills of Nepal'],
    sg: ['singapore', 'Singapore'], my: ['malaysia', 'Malaysia'], 'hong-kong': ['hong-kong', 'Hong Kong'], taipei: ['taipei', 'Taipei'], time: ['china', 'China'] };
  const nyOf = e => NYPAGE[e.T ? e.g : e.r.id] || (e.T ? null : e.r.id === 'ph-banaue' ? null : NYPAGE[e.r.id.split('-')[0]]), nyLink = n => '<a class="ny-link" href="new-year/' + n[0] + '/">New Year in ' + esc(n[1]) + '</a>';
  const nyRow = list => { const seen = new Set(), a = list.map(nyOf).filter(n => n && !seen.has(n[0]) && seen.add(n[0])); return a.length ? '<p class="ny-links">' + a.map(nyLink).join(' ') + '</p>' : ''; };
  function renderPlaces() {
    const f = filterMenu('places'), T = TELLINGS.find(t => t.id === f), list = allPlaces().filter(e => f === 'all' || e.g === f);
    $('#places-p').textContent = T ? placesNote(T) : 'The places the animals race through, in every telling. The stories do not say where the race took place, so in our game the stages are real places in the lands where each telling is told.';
    $('#places-n').textContent = list.length + ' places';
    $('#all-places').innerHTML = [...new Set(list.map(e => e.g))].map(g => '<h2>' + esc(groupName(g)) + '</h2>' + nyRow(list.filter(e => e.g === g)) + '<div class="places">' + list.filter(e => e.g === g).map(e => '<a class="place" href="#' + e.r.id + '">' + sceneOf(e) + '<b>' + esc(e.r.name) + '</b><span class="pl-at">' + esc(e.r.place) + '</span><span class="pl-about">' + esc(e.r.about) + '</span></a>').join('') + '</div>').join('');
  }
  function renderAnimals() {
    const f = filterMenu('animals'), T = TELLINGS.find(t => t.id === f), POOL = CUSTOM.pool(), list = T ? inTelling(T) : CUSTOM.list().map(e => byId(e.id) || e.a);
    const host = T && { cn: 'the Jade Emperor', vn: 'the Jade Emperor (Ng\u1ecdc Ho\u00e0ng)', ko: 'the Jade Emperor (Okhwang Sangje)', jp: 'the gathering on New Year\u2019s morning', buddha: 'the Buddha\u2019s gathering' }[T.id];
    $('#animals-p').textContent = !T ? 'Every animal from every telling. Most of them appear in many tellings, and some in only one.' : (host ? 'In the order they reached ' + host : 'In the order of ' + theName(T).replace(/^The /, '')) + (T.catBonus ? ', plus the Cat who missed the race.' : T.extra ? ', plus the ' + T.extra.name + ', who has no year.' : '.');
    $('#animals-n').textContent = list.length + ' animals';
    const other = T && T !== TELL.T; $('#animals-go').hidden = !(other && T.ready); $('#animals-go').textContent = other && T.ready ? 'Opening an animal here also switches the game to ' + theName(T) + '.' : '';
    $('#all-animals').innerHTML = list.map((a, i) => { const story = !T || !T.nostory, tag = other && !T.ready ? 'div' : other ? 'button' : 'a', n = !T ? '' : T.data.animals.includes(a) ? (i + 1) + '. ' : 'Bonus ';
      return '<' + tag + ' class="card acard"' + (tag === 'a' ? ' href="#' + a.id + '"' : tag === 'button' ? ' type="button" data-tell-animal="' + T.id + '|' + a.id + '"' : '') + '>' + pc(a.id) + '<span class="ac-t"><b>' + n + esc(a.name) + (a.han && a.han.trim() ? ' <span class="han">' + esc(a.han) + '</span>' : '') + '</b><span>' + esc(a.traits.join(', ')) + '</span><span class="ac-l">' + esc(story && !/^The legend says only/.test(a.legend) ? a.legend : a.fact) + '</span>' +
        (T ? '' : '<span class="ac-in"><span>Appears in</span> ' + POOL[a.id].from.map(x => '<span>' + esc(x.tn) + '</span>').join(', ') + '</span>') + '</span></' + tag + '>'; }).join('');
  }
  // small painted scene thumbnails
  // onlyMissing: repaint just the ones still waiting for their painted art, so the sticker book settles instead of reloading for ever.
  // Pictures more than a screen away wait until they come near, so their files are not downloaded for nothing.
  const soon = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; soon.unobserve(e.target); if (e.target.dataset.poster) e.target.poster = e.target.dataset.poster; else paintScene(e.target); }), { rootMargin: '100% 0px' }) : null;
  $$('video[data-poster]').forEach(v => { if (soon) soon.observe(v); else v.poster = v.dataset.poster; });
  const paintScenes = (root = document, onlyMissing = false) => root.querySelectorAll('canvas[data-scene]').forEach(cv => {
    if (onlyMissing && cv.dataset.art) return; const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    if (soon && (r.top > innerHeight * 2 || r.bottom < -innerHeight)) { delete cv.dataset.art; soon.observe(cv); } else paintScene(cv, r);
  });
  function paintScene(cv, r = cv.getBoundingClientRect()) {
    if (!r.width || !r.height) return; const d = Math.min(2, devicePixelRatio || 1);
    const W = r.width / (r.height / 400), id = cv.dataset.scene, rg = cv.dataset.bg ? null : regById(id), bg = cv.dataset.bg || (rg ? (rg.bg || rg.id) : id), mech = cv.dataset.mech || (rg ? (rg.mech || rg.id) : id);
    const who = cv.dataset.a || (rg ? ANIMALS[Math.max(0, REGIONS.indexOf(rg)) * 2].id : 'rat');
    // Still loading: leave the place empty, or keep the finished picture that is there, until all of it can be painted at once.
    const late = [ASSETS.waitingBg(bg, { height: r.height * d }), cv.dataset.a !== '' && ASSETS.waiting(who)].some(Boolean);
    if (late) { if (!cv.dataset.art) cv.dataset.wait = ''; delete cv.dataset.art; return; } delete cv.dataset.wait;
    cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); const s = r.height / 400 * d; c.scale(s, s);
    SCENE.sky(c, W, bg, bg, 0); if (SCENE.far(c, 900, W, bg, 1)) cv.dataset.art = 1; else delete cv.dataset.art;
    if (cv.dataset.a !== '' && !ASSETS.sprite(who)) delete cv.dataset.art;
    if (mech === 'river') { c.fillStyle = '#4f9bc2'; c.fillRect(0, 318, W, 90); } else if (mech === 'peaks') { c.fillStyle = '#fff'; c.fillRect(0, 330, W, 80); SCENE.ground(c, bg, W * .1, W * .6, true); } else if (mech === 'boats') { c.fillStyle = '#4f9bc2'; c.beginPath(); c.moveTo(0, 410); for (let x = 0; x <= W; x += 8) c.lineTo(x, 300 - 12 * Math.sin(x / 46)); c.lineTo(W, 410); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, 300 - 12 * Math.sin(x / 46)); c.stroke(); } else if (mech === 'street') { SCENE.ground(c, bg, 0, W, false); if (ASIA.STREET[bg]) for (const x of [-.12, .42, .96]) SCENE.deck(c, { x0: W * x, x1: W * (x + .42), h: 96, kind: bg === 'hkCity' ? 'dingding' : ASIA.deck(bg, 1), n: 1 }, 300 - 96, 300, 1); } else if (mech === 'city') { SCENE.ground(c, bg, 0, W, false); for (const x of [-.12, .42, .96]) SCENE.deck(c, { x0: W * x, x1: W * (x + .42), h: 96, kind: ({ eraModernCity: 'train', eraOldCity: 'tram', eraShang: 'earth' })[bg] || 'tile', era: ({ eraSong: 'song', eraTangCity: 'tang' })[bg], n: 1 }, 300 - 96, 300, 1); } else if (mech === 'mountain') { const st = [0, .2, .38, .56, .74].map(k => k * W), up = x => 34 * (st.filter(q => q < x).length - 1); SCENE.mountain(c, bg, 0, W, up, st.slice(1).map(x => ({ x, d: 34 })), [], [], 410, 1); } else if (WILD.LAYOUTS[mech] || mech === 'cave') WILD.preview(c, mech, bg, W); else if (/^(hills|dunes|ice)$/.test(mech)) SCENE.hills(c, bg, 0, W, x => 38 * (1 - Math.cos(x / 62)), mech === 'ice' && { x0: 0, x1: W }); else SCENE.ground(c, bg, 0, W, false);
    if (!/river|boats|peaks|hills|dunes|ice|mountain|city|cave|pillars|onsen|bay|storm|sea/.test(mech)) SCENE.near(c, bg, 0, W, 1, 3);
    if (cv.dataset.a !== '') PLUSH.draw(c, who, W * .45, mech === 'river' ? 310 : mech === 'mountain' ? 232 : mech === 'city' ? 204 : 300, 1, {});
  }

  // ---- animal page
  // Vietnamese names use Latin letters, so nothing else can tell them from English.
  const vi = s => TELL.T.id === 'vn' && s && s.trim() ? '<span lang="vi">' + esc(s) + '</span>' : s;
  function renderAnimal(a) {
    const i = ANIMALS.indexOf(a), extra = a === TELL.T.extra, cat = a.id === 'cat' || extra, noEl = TELL.T.elements === 'none', T = TELL.T;
    const ys = cat ? [] : yearsOf(i).slice(-8).reverse();
    const fr = a.friends.map(f => '<a href="#' + f + '">' + byId(f).name + ' ' + vi(byId(f).han) + '</a>').join(' and ');
    $('#v-animal').innerHTML =
      '<div class="band hero-a"><div class="wrap two"><div>' + pc(a.id, 'big') + (a.id === 'goat' && TELL.T.yang !== false ? '<div class="yang-row">' + yangSeg() + '</div>' : '') + '</div><div>' +
      '<p class="crumb"><a href="#animals-' + T.id + '">All animals</a></p>' +
      '<h1>' + (a.id === 'cat' ? 'The Cat' : 'The ' + a.name) + ' <span class="han">' + a.han + '</span></h1>' +
      '<p class="py">' + vi(a.py) + (extra ? ' · the animal left without a year' : cat ? ' · the animal that missed the race' : ' · number ' + (i + 1) + ' of 12') + '</p>' +
      '<p class="lead">' + esc(a.legend) + '</p>' +
      (extra ? '<p class="note">The ' + a.name + ' races in every chapter of this telling. Play the ' + byId('rat').name + '\u2019s chapter to ride it.</p>' : cat && !catOpen() ? '<p class="note">Finish the Rat\u2019s chapter to unlock the Cat\u2019s race.</p>' : '<a class="btn" href="#play" data-go="' + a.id + '">Play the ' + a.name + '\u2019s chapter</a>') +
      '</div></div></div>' +
      '<div class="band"><h2 class="sr">Facts about the ' + esc(a.name) + '</h2><div class="wrap facts">' +
      (cat ? '' : noEl ? (T.mushel ? '<div><h3>Mushel</h3><p>' + esc(T.mushel) + '</p></div>' : '') : '<div><h3>Fixed element</h3><p class="big">' + elName(a.el) + ' ' + ELEMENTS[a.el].han + '</p><p>' + ELEMENTS[a.el].d + '</p></div>' +
        '<div><h3>Yin or yang</h3><p class="big">' + a.yy + '</p><p>' + (a.yy === 'Yang' ? 'Yang is bright, active energy.' : 'Yin is calm, gentle energy.') + '</p></div>' +
        '<div><h3>Its hours</h3><p class="big">' + a.hours + '</p><p>Each animal also rules two hours of the day.</p></div>' +
        '<div><h3>Best friends</h3><p class="big">' + fr + '</p><p>Animals four places apart are said to get along best.</p></div>') +
      '<div><h3>Said to be</h3><p class="big">' + a.traits.join(', ') + '</p></div>' +
      (T.temples && T.temples[a.id] ? '<div><h3>Birth-year temple</h3><p class="big">' + esc(T.temples[a.id]) + '</p><p>People born in this year visit its relic temple to make merit, often at the new year.</p></div>' : '') +
      (extra ? '' : '<div><h3>Special move in the game</h3><p class="big">' + esc(a.abN) + '</p><p>' + esc(a.abD) + '</p></div>') +
      '</div>' + (['bo', 'mn'].includes(T.id) && !noEl && !extra ? '<div class="wrap"><p class="small">The fixed element, yin or yang, hours and best friends here come from the Chinese calendar. We are still looking for sources on how this telling uses them.</p></div>' : '') + '</div>' +
      (cat ? '' : '<div class="band alt"><div class="wrap"><h2>Years of the ' + a.name + '</h2><ul class="years">' +
        ys.map(y => { const l = T.start(T.prevYear ? y - 1 : y); return '<li><b>' + y + '</b> ' + (noEl ? '' : elName(elementOf(y)) + ' ') + a.name + '<span>from ' + MON[l.m - 1].slice(0, 3) + ' ' + l.d + (T.prevYear ? ', ' + (y - 1) : '') + '</span></li>'; }).join('') +
        '</ul><p class="small">' + (T.id === 'jp' ? 'In this telling each year starts on January 1. ' : noEl || ['bo', 'mn'].includes(T.id) ? 'In this telling each year starts at ' + esc(T.festival) + ', so a birthday before that day belongs to the year before. ' : 'Each zodiac year starts on Lunar New Year, so a birthday in January or early February may belong to the year before. ') + '<a href="#finder">Check a birthday</a>.</p>' + (PAGE[T.id] && T.calendar !== false ? '<p class="small"><a href="tellings/' + PAGE[T.id][0] + '/#chart">' + esc(chartName(T.id)) + '</a></p>' : '') + '</div></div>') +
      (cat || noEl ? '' : '<div class="band"><div class="wrap"><h2>The ' + a.name + ' in each element</h2><p>Every year has an animal and one of the five elements, so each animal comes in five kinds. Its fixed element, ' + elName(a.el) + ', is its natural home.</p><div class="elrows">' +
        EL_LIST.map(el => { const yrs = yearsOf(i).filter(y => elementOf(y) === el); return '<div class="elrow" style="--ec:' + ELEMENTS[el].c + '">' + pc(a.id, 'sm', el) + '<div><h3>' + elName(el) + ' ' + a.name + ' <span class="han">' + elHan(a, el) + a.han + '</span>' + (el === a.el ? ' <span class="tag">fixed element</span>' : '') + '</h3><p>' + esc(pairLine(a.id, el)) + '</p><p class="small">Years: ' + yrs.join(', ') + '</p></div></div>'; }).join('') +
        '</div></div></div>') +
      '<div class="band"><div class="wrap two-t"><div><h2>Did you know?</h2><p>' + esc(a.fact) + '</p></div><div><h2>Other tellings</h2><p>' + esc(a.other) + '</p></div></div></div>' +
      '<div class="band"><div class="wrap">' + (/\*/.test(a.han + a.name + a.legend + a.py) || T.id === 'tamu' || T.id === 'dai' ? fnHTML(T) : '') + fbHTML('The ' + a.name + ' page', T) + '</div></div>' +
      '<div class="band alt"><div class="wrap pager">' + pager(ALL, ALL.indexOf(a), x => 'The ' + x.name) + '</div></div>';
  }
  function pager(list, i, label) {
    const p = list[(i - 1 + list.length) % list.length], n = list[(i + 1) % list.length];
    return '<a href="#' + p.id + '">\u2190 ' + esc(label(p)) + '</a><a href="#' + n.id + '">' + esc(label(n)) + ' \u2192</a>';
  }
  // ---- region page
  // What you do on a stage, for places that have no line of their own. Each one matches what the game really does.
  const stageLine = (r, T) => { if (r.stage || !T) return r.stage || ''; const snowy = T.id === 'jp' || T.id === 'kz' || T.herd;
    return ({ terraces: 'Jump the rocks and the puddles. Puddles slow you down.', bamboo: 'Bounce off the green leaf springs, and jump the stumps.',
      river: 'Swim, or hop across on the stones and logs. Jump over the whirlpools: they spin you around.', peaks: 'Jump at the very edge of each cliff. If you fall, a gust of wind lifts you back.',
      wall: 'Jump the snow drifts and the ' + (snowy ? 'piles of firewood' : 'fallen bricks') + '.', town: 'Jump the puddles and the ' + (T.id === 'kz' || T.herd ? 'hay bales' : T.id === 'ko' ? 'onggi jars' : 'baskets') + ' in the lanes.',
      palace: T.gate === 'sun' ? 'The race ends at first light. Get as far up the ridge as you can, and jump just as the first ray lands.' : 'The last stretch. Run for the finish!' })[r.mech || r.id] || ''; };
  function renderRegion(e) {
    const { r, T, g, i } = e, got = prog.cards.includes(r.id), here = T === TELL.T, sibs = allPlaces().filter(x => x.g === g).map(x => x.r);
    $('#v-region').innerHTML =
      '<div class="band hero-r">' + sceneOf(e, ' wide') + '<div class="wrap">' +
      '<p class="crumb"><a href="#places-' + g + '">' + esc(groupName(g)) + '</a> \u00b7 <a href="#places-all">All places</a></p><h1>' + (T ? 'Stage ' + (i + 1) + ': ' : '') + esc(r.name) + '</h1><p class="py">' + esc(r.place) + (r.unesco ? ' · ' + esc(r.unesco) : '') + '</p>' + nyRow([e]) + '</div></div>' +
      '<div class="band"><div class="wrap two-t"><div><h2>About this place</h2><p class="lead">' + esc(r.about) + '</p></div>' +
      (r.see ? '<div><h2>Things to see</h2><ul class="see">' + r.see.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' : '') + '</div></div>' +
      '<div class="band alt"><div class="wrap two-t"><div><h2>In the game</h2><p>' + esc(stageLine(r, T)) + '</p>' + (here ? '' : T && T.ready ? '<p><button class="btn" type="button" data-tell-animal="' + T.id + '|play">Play ' + esc(theName(T)) + '</button></p>' : '<p><a class="btn" href="#custom">Race here in a custom race</a></p>') + '</div>' +
      '<div class="tcard' + (got ? ' got' : '') + '"><span class="han">宝</span><div><h3>Treasure card</h3><p>' + (got ? esc(r.fact) : 'Find the glowing treasure card in this stage to unlock a fact about ' + esc(r.place) + '.') + '</p></div></div></div></div>' +
      '<div class="band"><div class="wrap pager">' + pager(sibs, i, x => x.name) + '</div></div>';
    requestAnimationFrame(() => paintScenes($('#v-region')));
  }

  // ---- birthday finder
  // The animal (and element) a birthday falls under in every telling, since each starts its year on a different day.
  function underTelling(T, date) {
    const zy = TELL.yearOf(T, date), slot = TELL.slotOf(zy), five = T.elements === 'five' || T.elements === 'tibetan';
    let el = five ? elementOf(zy) : '';
    if (T.elements === 'tibetan') el = (el === 'Metal' ? 'Iron' : el) + (zy % 2 ? ' female' : ' male');
    return { T, zy, slot, name: T.lineup[slot], nat: T.names ? T.names[slot] : '', sprite: T.sprites[slot], el, fiveEl: five && T.elements === 'five' ? elementOf(zy) : '' };
  }
  function find(e) {
    e && e.preventDefault();
    const v = $('#bday').value, out = $('#bday-out'); if (!v) { out.innerHTML = ''; return; }
    const [y, m, d] = v.split('-').map(Number);
    if (y < 1901 || y > 2099) { out.innerHTML = '<p>Please pick a date between 1901 and 2099.</p>'; return; }
    const date = new Date(y, m - 1, d), T = TELL.T, me = underTelling(T, date);
    const sy = T.prevYear ? me.zy - 1 : me.zy; // a Tamu-style new year in late December starts the year that follows
    const a = ANIMALS[me.slot], el = me.fiveEl || elementOf(me.zy), E = ELEMENTS[el], yy = me.zy % 2 ? 'Yin' : 'Yang', zl = T.start(sy);
    const before = !T.prevYear && (m * 100 + d) < (T.start(y).m * 100 + T.start(y).d);
    const mushel = T.mushel ? '<p class="small"><b>Mushel:</b> ' + esc(T.mushel) + '</p>' : '';
    const main = T.elements === 'none' ? '<div class="result">' + pc(a.id, 'mid') + '<div><p class="small">Born ' + MON[m - 1] + ' ' + d + ', ' + y + ' · in ' + (/^the /i.test(T.name) ? '' : 'the ') + esc(T.name) + '</p>' +
      '<h2>You are ' + an(a.short || a.name) + ' <span class="han">' + a.han + '</span></h2>' +
      '<p>Your year began at ' + esc(T.festival) + ' on ' + MON[zl.m - 1] + ' ' + zl.d + ', ' + sy + '. ' + (before ? 'Your birthday comes before ' + esc(T.festival) + ' in ' + y + ', so you belong to the year before.' : '') + '</p>' +
      '<p class="lead">' + esc(a.legend) + '</p><p>The ' + a.name + ' is said to be ' + a.traits.join(', ').toLowerCase() + '. ' + esc(a.fact) + '</p>' + mushel + (T.temples && T.temples[a.id] ? '<p class="small"><b>Your birth-year temple:</b> ' + esc(T.temples[a.id]) + '.</p>' : '') +
      '<p class="small">This telling does not use the five elements, so you race with a bonus power you choose.</p>' +
      '<p class="row"><a class="btn" href="#play" data-go="' + a.id + '">Race as the ' + a.name + '</a> <a class="btn ghost" href="#' + a.id + '">About the ' + a.name + '</a></p></div></div>' : '';
    out.innerHTML = main ? main + '<h3 class="others-h">Your animal in every telling</h3><p class="small">Each telling starts its year on its own day, so a birthday near a new year can belong to different years. Tellings that do not use the five elements show only the animal.</p>' + OTHERS() : '<div class="result">' + pc(a.id, 'mid', el) + '<div><p class="small">Born ' + MON[m - 1] + ' ' + d + ', ' + y + ' · in ' + esc(theName(T)) + '</p>' +
      '<h2>You are ' + an(elName(el)) + ' ' + (a.short || a.name) + ' <span class="han">' + elHan(a, el) + a.han + '</span></h2>' +
      '<p>Your zodiac year began on ' + MON[zl.m - 1] + ' ' + zl.d + ', ' + sy + '. ' + (before ? 'Your birthday comes before the ' + esc(T.festival) + ' new year of ' + y + ', so you belong to the year before.' : '') + '</p>' +
      '<p class="lead">' + esc(pairLine(a.id, el)) + '</p>' +
      '<p><b>' + elName(el) + ' ' + E.han + ' (' + E.py + '):</b> ' + E.more + ' It is a <b>' + yy + '</b> year. The ' + a.name + ' is said to be ' + a.traits.join(', ').toLowerCase() + '.</p>' +
      '<ul class="elfacts"><li><b>Season</b> ' + E.season + '</li><li><b>Direction</b> ' + E.direction + '</li><li><b>Colour</b> ' + E.colour + '</li><li><b>Virtue</b> ' + E.virtue + '</li><li><b>Feeds</b> ' + E.feeds + '</li><li><b>Keeps in check</b> ' + E.checks + '</li></ul>' +
      '<p class="small">In the race, ' + elName(el) + ' gives you <b>' + E.power.n + '</b>: ' + esc(E.power.d) + '</p>' +
      '<p class="row"><a class="btn" href="#play" data-go="' + a.id + '" data-el="' + el + '">Race as your ' + el + ' ' + a.name + '</a> <a class="btn ghost" href="#' + a.id + '">About the ' + a.name + '</a></p></div></div>' +
      '<h3 class="others-h">Your animal in every telling</h3><p class="small">Each telling starts its year on its own day, so a birthday near a new year can belong to different years. Tellings that do not use the five elements show only the animal.</p>' + OTHERS();
    out.insertAdjacentHTML('beforeend', TELLINGS.some(t => (srcOf(t).notes || []).length) ? '<div class="fn"><p class="small">* and ** mark names we could only check against one source. <a href="#sources">See the footnotes and sources</a>.</p></div>' : '');
    paintPortraits(out);
    function OTHERS() { return '<div class="others">' + TELLINGS.filter(t => t.calendar !== false).map(t => {
        const u = underTelling(t, date), caution = t.approx && m <= 3 ? '<p class="small warn">Born January to March? ' + esc(t.festival) + ' can fall later than Chinese New Year, so check an almanac.</p>' : '';
        return '<div class="other' + (t.ready ? '' : ' soon') + '" data-tl="' + t.id + '">' + (PLUSH.has(u.sprite) ? pc(u.sprite, 'sm', u.fiveEl || undefined) : '<span class="pt sm xs-miss big-miss">' + esc(u.name[0]) + '</span>') +
          '<div><p class="small">' + esc(t.name) + '</p><b>' + (u.el ? esc(u.el) + ' ' : '') + esc(u.name) + '</b>' + (u.nat ? ' <span class="nat">' + esc(u.nat) + '</span>' : '') +
          '<p class="small">Year from ' + MON[t.start(t.prevYear ? u.zy - 1 : u.zy).m - 1] + ' ' + t.start(t.prevYear ? u.zy - 1 : u.zy).d + ', ' + (t.prevYear ? u.zy - 1 : u.zy) + '</p>' + caution +
          (t.ready ? '<button class="btn sm-btn" data-tell-pick="' + t.id + '|' + u.sprite + '|' + (u.fiveEl || 'Fire') + '">Race this telling</button>' : t.nostory ? '<a class="tag" href="#nostory">No story found</a>' : '<span class="tag">Coming soon</span>') + '</div></div>';
      }).join('') + '</div>'; }
  }

  // ---- play
  const MODE_NOTE = {
    easy: 'A gentle race. The others are slower, and everyone lines up together again at the start of each stage.',
    normal: 'A fair race. Everyone keeps their place between stages.',
    hard: 'The rivals are quick, and each one races in its own way. The Ox never slows down, the Rabbit sprints and then rests, the Monkey takes short cuts, and the Dragon fights back when you pass.',
    legend: 'Fate holds every animal to its place in the legend. To finish higher, defy fate: collect every gift and treasure card along the way, and use your power at just the right moment. Stumble, and the animals behind you will slip past.'
  };
  const renderPick = () => A11Y.hold($('#pick'), drawPick, '#ch-' + pick);
  function drawPick() {
    try { renderDaily(); } catch (e) {}
    renderQuick(false); paintQuick(false);
    $('#grid').innerHTML = ALL.filter(a => a !== TELL.T.extra && !(TELL.T.chase && a.id !== 'cat')).map((a, i) => {
      const lock = a.id === 'cat' && !catOpen() && !TELL.T.custom, dn = done(a.id);
      return '<button class="ch' + (pick === a.id ? ' sel' : '') + '" data-id="' + a.id + '"' + (lock ? ' disabled' : '') + ' id="ch-' + a.id + '">' + pc(a.id) +
        '<b>' + a.name + ' <span class="han">' + a.han + '</span></b><span>' + (lock ? 'Locked: finish the Rat\u2019s story' : esc(a.abN)) + '</span>' +
        (dn ? '<i>Best: ' + GAME.ord(dn) + '</i>' : '') + (lock ? '' : starHTML(starsOf(a.id)).replace(STAR[2][1], starText(a.id, ...STAR[2]))) + '</button>';
    }).join('');
    $$('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('#mode-note').textContent = MODE_NOTE[mode];
    $$('#players button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.pl === players));
    $('#players-note').textContent = players === 2 ? 'Player 1: W or Space to jump, E power, F sprint. Player 2: Up arrow to jump, Left arrow power, Right arrow sprint. Legendary is for one player. Pick Player 1\u2019s animal; you choose Player 2\u2019s next.' : '';
    { const tot = ALL.filter(a => a !== TELL.T.extra).reduce((n, a) => n + STAR.filter(([m]) => starsOf(a.id) & m).length, 0); const st = $('#star-total'); if (st) st.textContent = '\u2605 ' + tot + ' of ' + ALL.filter(a => a !== TELL.T.extra).length * 3 + ' stars in ' + theName(TELL.T); }
    $('#yang-pick').innerHTML = ANIMALS.some(a => a.id === 'goat') && TELL.T.yang !== false ? '<span>羊 can be a goat, a sheep or a ram. Race as the</span> ' + yangSeg() : '';
    paintPortraits($('#grid'));
  }
  function intro(id, again) {
    if (!CLASSLINK.races) return;
    const a = byId(id); if (!a || !ALL.includes(a)) { pick = null; $('#ov').hidden = true; return; } pick = id; cardAt = 0; // this window is opened by choosing an animal, so its buttons work at once
    const el = elOf(id);
    $('#ov').innerHTML = '<div class="book intro"><button class="x" id="x" aria-label="Back to the animals">\u00d7</button>' + pc(id, 'mid', el, lookOf(id)) + '<h2>The ' + a.name + '\u2019s story <span class="han">' + a.han + '</span></h2><p>' + esc(a.intro) + '</p>' +
      '<div class="powers"><div class="move"><span class="key">Animal power · E</span><p><b>' + esc(a.abN) + '.</b> ' + esc(a.abD) + '</p></div><div class="move elp" id="elp"></div></div>' +
      '<h3 class="elh">' + (TELL.T.elements === 'none' ? 'Choose a bonus power' : 'Choose your element') + '</h3>' + (TELL.T.elements === 'tibetan' ? '<p class="small">Tibetan years also have five elements: wood, fire, earth, iron and water, each year male or female.</p>' : '') + (TELL.T.elements === 'none' ? '<p class="small">This telling does not use the five elements. In the game you can still pick one of these five bonus powers, which come from the Chinese elements.</p>' : '') + '<div class="seg elpick" role="group" aria-label="Element">' + EL_LIST.map(e => '<button data-el="' + e + '" style="--ec:' + EL_ON[e][0] + ';--ei:' + EL_ON[e][1] + '">' + (TELL.T.elements === 'tibetan' ? (e === 'Metal' ? 'Iron' : e) : '<span class="han">' + ELEMENTS[e].han + '</span> ' + e) + '</button>').join('') + '</div>' +
      '<p class="pair" id="pair"></p>' +
      (players === 2 ? (() => { const opts = ALL.filter(x => x !== TELL.T.extra && x.id !== id && !(x.id === 'cat' && !catOpen() && !TELL.T.custom)); if (!pick2 || pick2 === id || !opts.some(x => x.id === pick2)) pick2 = opts[0] && opts[0].id; return '<h3 class="elh">Player 2\u2019s animal</h3><div class="seg p2pick" role="group" aria-label="Player 2">' + opts.map(x => '<button data-p2="' + x.id + '" aria-pressed="' + (x.id === pick2) + '">' + esc(x.name) + '</button>').join('') + '</div>'; })() : '') +
      '<h3 class="elh">Charm</h3><div class="seg lookpick" role="group" aria-label="Charm"><button data-look="" aria-pressed="' + !lookOf(id) + '">This telling\u2019s charm</button>' + LOOKS.map(([k, n, how]) => '<button data-look="' + k + '" aria-pressed="' + (lookOf(id) === k) + '"' + (hasLook(id, k) ? '' : ' disabled title="' + howLook(id, k, how) + '"') + '>' + (hasLook(id, k) ? '' : '\uD83D\uDD12 ') + n + '</button>').join('') + '</div><p class="small">' + (LOOKS.every(([k]) => hasLook(id, k)) ? 'Every charm unlocked!' : 'Locked charms: ' + LOOKS.filter(([k]) => !hasLook(id, k)).map(([, n, how]) => n + ' (' + how.toLowerCase() + ')').join('; ') + '.') + '</p>' +
      '<p class="small">Jump: Space, Up arrow or tap the game. Element power: F or Right arrow. Animal power: E or Shift. Pause: P.</p><p class="row"><button class="btn" id="go">Start the race</button> <button class="btn ghost" id="back">Choose another animal</button> ' + narBtn() + '</p></div>';
    const setEl = e => {
      setElFor(id, e); const E = ELEMENTS[e];
      $('#elp').innerHTML = '<span class="key">' + (TELL.T.elements === 'none' ? 'Bonus power' : 'Element power') + ' · F</span><p><b>' + E.power.n + '.</b> ' + esc(E.power.d) + ' It charges only when you are behind.</p>';
      $('#pair').innerHTML = TELL.T.elements !== 'five' ? '' : '<b>' + e + ' ' + a.name + ' ' + E.han + a.han + ':</b> ' + esc(pairLine(id, e)) + (a.el && e === a.el ? ' <span class="tag">fixed element</span>' : '');
      $$('#ov [data-el]').forEach(b => b.setAttribute('aria-pressed', b.dataset.el === e));
      const cv = $('#ov canvas.pt'); cv.dataset.el = e; PLUSH.portrait(cv, id, e);
    };
    $$('#ov [data-el]').forEach(b => b.onclick = () => setEl(b.dataset.el));
    const close = () => { NARRATE.stop(); $('#ov').hidden = true; toPick(); renderPick(); };
    $('#x').onclick = close; $('#back').onclick = close;
    $('#ov').hidden = false; paintPortraits($('#ov')); setEl(el); $('#go').focus({ preventScroll: true }); $('#ov').scrollTop = 0; { const r = $('#go').getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) { const h = $('#ov h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); } } /* opens at its title; on a small screen, where the button is further down, the title gets the focus */ const rp = () => NARRATE.say([{ key: nk(id + '-intro'), text: a.intro }]); bindNar(rp); rp();
    $('#go').onclick = () => { NARRATE.stop(); const ch = CHOICES[id]; if (ch && ch.r === 0 && ch.f === 0) choice(ch, a2 => begin(id, { [a2.flag]: true })); else begin(id, {}); };
  }
  function choice(ch, cb) {
    $('#ov').innerHTML = '<div class="book"><h2>' + esc(ch.q) + '</h2><p class="row">' + ch.a.map((a, i) => '<button class="btn' + (i ? ' ghost' : '') + '" data-i="' + i + '">' + esc(a.t) + '</button>').join(' ') + '</p></div>';
    $('#ov').hidden = false; newCard(); GAME.pause(true); NARRATE.say([{ key: nk((runner() || '') + '-choice'), text: ch.q }]);
    $$('#ov [data-i]').forEach(b => b.onclick = () => { NARRATE.stop(); $('#ov').hidden = true; paused = false; GAME.pause(false); cb(ch.a[+b.dataset.i]); });
    $('#ov [data-i]').focus();
  }
  // A card that has just opened ignores presses that were meant for the race: everything in the first 0.6 s, and after that
  // any press less than 0.6 s after the one before it (a key being mashed). The focus still moves at once, and the first calm press works.
  let cardAt = 0, lastPress = -1e9, pressOk = true, keyOk = '';
  const newCard = () => { cardAt = performance.now(); pressOk = true; keyOk = ''; };
  const tooSoon = t => !!cardAt && (t - cardAt < 600 || t - lastPress < 600); // t: when the key or finger went down, even if the page was busy
  { const ov = $('#ov'), drop = e => { e.preventDefault(); e.stopImmediatePropagation(); }, early = e => !!cardAt && (!pressOk || e.timeStamp - cardAt < 600), press = e => ['Space', 'Enter', 'NumpadEnter'].includes(e.code) && e.target.closest && e.target.closest('button, a');
    document.addEventListener('pointerdown', e => { pressOk = !tooSoon(e.timeStamp); lastPress = e.timeStamp; }, true);
    ov.addEventListener('mousedown', e => { if (early(e)) e.preventDefault(); }, true); // keeps the focus where it is
    ov.addEventListener('click', e => { if (e.detail > 0 && early(e)) drop(e); else cardAt = 0; }, true); // detail 0: a keyboard, switch or screen reader
    ov.addEventListener('keydown', e => { if (!press(e)) return; if (e.repeat) return drop(e); const no = tooSoon(e.timeStamp); lastPress = e.timeStamp; keyOk = no ? '' : e.code; if (no) drop(e); else cardAt = 0; }, true);
    ov.addEventListener('keyup', e => { if (e.code === 'Space' && press(e) && keyOk !== 'Space') drop(e); }, true); }
  // ---- story mode
  function watch() {
    GAME.stop(); $('#ov').hidden = true; $('#pick').hidden = true; $('#stage').hidden = true; $('#watch').hidden = false;
    $('#watch').scrollIntoView({ block: 'start' });
    const nb = $('#w-nar'); nb.textContent = NARRATE.on ? 'Narrator on' : 'Narrator off'; nb.setAttribute('aria-pressed', NARRATE.on); nb.hidden = !NARRATE.available;
    joinLabel();
    STORYMODE.start($('#scv'), { ask: t => { const b = $('#w-do'), had = document.activeElement === b; b.hidden = !t; if (t) { b.textContent = t; if (!document.activeElement || document.activeElement === document.body) b.focus({ preventScroll: true }); } else if (had) $('#w-pause').focus({ preventScroll: true }); }, scene: (i, n, text) => { $('#watch-text').textContent = 'Page ' + (i + 1) + ' of ' + n + '. ' + (text || ''); }, end: storyEnd });
    playLabel(); $('#w-start').focus({ preventScroll: true });
  }
  const playLabel = () => { const s = STORYMODE.state; $('#w-start').hidden = !s || !s.wait; $('#w-pause').textContent = s && s.paused ? 'Play' : 'Pause'; };
  const joinLabel = () => { const b = $('#w-join'); b.textContent = STORYMODE.join ? 'Join in: on' : 'Join in: off'; b.setAttribute('aria-pressed', STORYMODE.join); };
  function leaveWatch() { STORYMODE.stop(); if (!CLASSLINK.races) { $('#ov').hidden = true; location.hash = 'games'; return; } setTimeout(() => A11Y.land('#watch-btn'), 0); $('#ov').hidden = true; $('#watch').hidden = true; $('#pick').hidden = false; if (routeOf() === 'watch') history.replaceState(null, '', '#play' + (SAVELINK.code ? '!s=' + SAVELINK.code : '')); renderPick(); markNav('play'); }
  function storyEnd() {
    $('#ov').innerHTML = '<div class="book"><h2>The end</h2><p>' + (TELL.T.id === 'cn' ? 'That is the legend of the Great Race and the twelve animals of the Chinese zodiac.' : 'That is ' + esc(theName(TELL.T)) + ' of the twelve animals.' + (TELL.T.id === 'buddha' ? '' : ' The race is told our way, and the Sources page says which parts come from the tradition.')) + '</p><p class="row"><button class="btn" id="s-play">' + (CLASSLINK.races ? 'Play the race' : 'Back to the games') + '</button> <button class="btn ghost" id="s-again">Watch again</button> <a class="btn ghost" href="#finder">Find your animal</a></p></div>';
    $('#ov').hidden = false; newCard(); $('#s-play').focus();
    $('#s-play').onclick = () => leaveWatch();
    $('#s-again').onclick = () => { $('#ov').hidden = true; STORYMODE.replay(); playLabel(); $('#w-pause').focus({ preventScroll: true }); };
  }
  // The first race explains its three buttons, one at a time, when each is first useful (js/game.js, lesson).
  const taught = () => { try { return !!localStorage.getItem('gr-taught'); } catch (e) { return true; } };
  const SHOWN = { cover: 'gr-dust', throw: 'gr-pail' }, toShow = () => Object.keys(SHOWN).filter(k => { try { return !localStorage.getItem(SHOWN[k]); } catch (e) { return false; } }); // new uses of the yellow button that have not been explained yet
  function teach(k) {
    let el = $('#teach'); const done = () => { try { localStorage.setItem('gr-taught', '1'); } catch (e) {} };
    if (!el) { el = document.createElement('div'); el.id = 'teach'; el.className = 'teach'; el.innerHTML = '<p role="status"></p><button type="button">Skip the tips</button>'; $('#stage .frame').append(el); el.querySelector('button').onclick = () => { done(); GAME.skipTeach(); $('#cv').focus({ preventScroll: true }); }; }
    const t = MINI.TOUCH();
    $$('.teach-hl').forEach(e => e.classList.remove('teach-hl')); el.hidden = !k; if (!k) { if (!SHOWN[el.dataset.k] && (!GAME.state || !GAME.state.teach || !GAME.state.teach.todo.length)) done(); return; }
    el.dataset.k = k; if (SHOWN[k]) { try { localStorage.setItem(SHOWN[k], '1'); } catch (e) {} }
    $({ jump: '#jump', sprint: '#sp', power: '#pw', cover: '#pw', throw: '#pw' }[k]).classList.add('teach-hl'); el.querySelector('p').textContent = { jump: t ? 'Something is in the way! Tap Jump.' : 'Something is in the way! Press Space to jump.', sprint: t ? 'You are behind. Tap the blue button to sprint!' : 'You are behind. Press F to sprint!', power: t ? 'Now your special move. Tap the yellow button!' : 'Now your special move. Press E!', throw: t ? 'You have water! The yellow button now says Throw. Tap it to splash whoever is ahead.' : A11Y.get('noKeys') ? 'You have water! Press Shift to splash whoever is ahead.' : 'You have water! Press E to splash whoever is ahead.', cover: t ? 'Here comes the dust! The yellow button now says Cover up. Tap it to pull your scarf over your face.' : A11Y.get('noKeys') ? 'Here comes the dust! Press Shift to pull your scarf over your face.' : 'Here comes the dust! Press E to pull your scarf over your face.' }[k];
  }
  function begin(id, flags, m = mode) {
    if (!CLASSLINK.races) return;
    GAME.opts.flip = TELL.T.flip || rtl;
    paused = false; $('#ov').hidden = true; $('#pick').hidden = true; $('#stage').hidden = false;
    $('#stage').scrollIntoView({ block: 'start' });
    GAME.opts.ghost = TELL.T.event ? null : ghosts[ghostKey(id)] || null; GAME.opts.look = lookOf(id) || null;
    const coins = players === 2 || TELL.T.event || TELL.T.custom || TELL.T.nian ? null : LUCK.bring('coins'); // from Raise a zodiac animal
    GAME.start({ id, coins, mode: players === 2 && m === 'legend' ? 'normal' : m, flags, el: elOf(id), canvas: $('#cv'), p2: players === 2 && pick2 ? { id: pick2, el: elOf(pick2) } : null, show: toShow(), teach: players !== 2 && !taught() && !TELL.T.chase && !TELL.T.event }, { choice, end, teach, power: meter, sprint: spMeter, stage, say: t => { $('#race-text').textContent = t; } });
    $('#pw-name').textContent = TELL.T.nian ? 'Firecracker' : byId(id).abN; lastS = lastP = -1; waits(); if ($('#teach')) $('#teach').hidden = true;
  }
  // The Wait button is there on the stages where standing still helps. The key works everywhere, except with two players.
  const waits = () => { const S = GAME.state; $('#wt').hidden = !S || !!S.two || !S.L.regs.some(r => r.mech === 'street' || r.mech === 'boats'); };
  // ---- other ways to play: a relay team of three, and time trials of one stage
  const fmtT = t => { const s = Math.round(t * 10) / 10, m = Math.floor(s / 60), r = s - m * 60; return m ? m + ':' + r.toFixed(1).padStart(4, '0') : r.toFixed(1) + ' s'; };
  const trialKey = (ri, id) => 't:' + tellKey() + ':' + REGIONS[ri].id + ':' + id;
  const playable = () => ALL.filter(a => a !== TELL.T.extra && !(a.id === 'cat' && !catOpen() && !TELL.T.custom));
  let relayTeam = [], lastAlt = null;
  function startAlt(o) {
    if (!CLASSLINK.races) return;
    GAME.opts.flip = rtl;
    lastAlt = o; paused = false; $('#ov').hidden = true; $('#pick').hidden = true; $('#stage').hidden = false; $('#stage').scrollIntoView({ block: 'start' });
    pick = o.id;
    GAME.opts.ghost = o.trial != null ? (ghosts[trialKey(o.trial, o.id)] || null) : null; GAME.opts.look = lookOf(o.id) || null;
    GAME.start(Object.assign({ mode: mode === 'legend' ? 'normal' : mode, flags: {}, el: elOf(o.id), canvas: $('#cv'), p2: null, show: toShow() }, o), { choice, end, teach, power: meter, sprint: spMeter, stage, say: t => { $('#race-text').textContent = t; } });
    $('#pw-name').textContent = byId(o.id).abN; lastS = lastP = -1; waits(); if ($('#teach')) $('#teach').hidden = true;
  }
  function closeAlt() { GAME.stop(); $('#ov').hidden = true; $('#stage').hidden = true; $('#pick').hidden = false; renderPick(); }
  function openRelay() {
    if (typeof GAME !== 'undefined' && GAME.state && !GAME.state.done) GAME.stop();
    $('#stage').hidden = true; $('#pick').hidden = false;
    const list = playable(); relayTeam = relayTeam.filter(id => list.some(a => a.id === id));
    const best = (prog.relay || {})[tellKey()];
    const draw = focusId => {
      $('#ov').innerHTML = '<div class="book wide"><h2>Relay race</h2><p>Pick a team of three animals. Runner 1 races the first stage, runner 2 the next, runner 3 the one after, and then round again. At each new stage the next runner takes over right where the last one stopped. Each runner has its own special move, so pick animals that suit their stages.</p>' +
        '<ol class="relay-legs">' + REGIONS.map((r, i) => { const id = relayTeam[i % 3]; return '<li><b>' + esc(r.name) + '</b> → ' + (id ? 'the ' + esc(byId(id).name) : '<span class="small">runner ' + (i % 3 + 1) + '</span>') + '</li>'; }).join('') + '</ol>' +
        '<div class="grid relay-grid">' + list.map(a => { const k = relayTeam.indexOf(a.id); return '<button class="ch' + (k >= 0 ? ' sel' : '') + '" data-r="' + a.id + '" aria-pressed="' + (k >= 0) + '">' + pc(a.id) + '<b>' + a.name + '</b>' + (k >= 0 ? '<i>Runner ' + (k + 1) + '</i>' : '<span>' + esc(a.abN) + '</span>') + '</button>'; }).join('') + '</div>' +
        '<p class="row"><button class="btn" id="relay-go"' + (relayTeam.length === 3 ? '' : ' disabled') + '>Start the relay</button> <button class="btn ghost" id="relay-x">Back</button></p>' +
        '<p class="small">' + (relayTeam.length < 3 ? 'Choose ' + (3 - relayTeam.length) + ' more. Tap a runner again to take it off the team.' : 'Your team races the other animals.') + (best ? ' Best relay in this telling: ' + GAME.ord(best) + '.' : '') + ' In our game only: the stories have no relay.</p></div>';
      $('#ov').hidden = false; paintPortraits($('#ov'));
      $$('#ov [data-r]').forEach(b => b.onclick = () => { const id = b.dataset.r, k = relayTeam.indexOf(id); if (k >= 0) relayTeam.splice(k, 1); else if (relayTeam.length < 3) relayTeam.push(id); draw(id); });
      $('#relay-go').onclick = () => startAlt({ id: relayTeam[0], team: relayTeam.slice(), els: Object.fromEntries(relayTeam.map(i => [i, elOf(i)])) });
      $('#relay-x').onclick = () => { $('#ov').hidden = true; A11Y.land('.ways [href="#relay"]'); };
      const f = focusId ? $('#ov [data-r="' + focusId + '"]') : $('#ov [data-r]'); f && f.focus();
    };
    draw();
  }
  function openTrials(who) {
    if (typeof GAME !== 'undefined' && GAME.state && !GAME.state.done) GAME.stop();
    $('#stage').hidden = true; $('#pick').hidden = false;
    const list = playable(); who = who && list.some(a => a.id === who) ? who : pick && list.some(a => a.id === pick) ? pick : list[0].id;
    const tr = prog.trials || {};
    $('#ov').innerHTML = '<div class="book wide"><h2>Time trials</h2><p>Race one stage on your own, against the clock and your own ghost. Your best run on each stage becomes the ghost to beat.</p>' +
      '<p><label>Animal <select id="tr-who">' + list.map(a => '<option value="' + a.id + '"' + (a.id === who ? ' selected' : '') + '>' + esc(a.name) + '</option>').join('') + '</select></label></p>' +
      '<div class="trial-list">' + stages() + '</div>' +
      '<p class="row"><button class="btn ghost" id="tr-x">Back</button></p></div>';
    function stages() { return REGIONS.map((r, i) => { const b = tr[trialKey(i, who)]; return '<button class="trial" data-t="' + i + '"><span class="kicker">Stage ' + (i + 1) + '</span><b>' + esc(r.name) + '</b><span class="small">' + esc(r.place) + '</span><span class="tr-best">' + (b ? 'Best ' + fmtT(b) : 'No time yet') + '</span></button>'; }).join(''); }
    $('#ov').hidden = false;
    $('#tr-who').onchange = e => { who = e.target.value; $('#ov .trial-list').innerHTML = stages(); }; // only the times change, so the arrow keys keep working in the menu
    $('#ov .trial-list').onclick = e => { const b = e.target.closest('[data-t]'); if (b) startAlt({ id: who, trial: +b.dataset.t }); };
    $('#tr-x').onclick = () => { $('#ov').hidden = true; A11Y.land('.ways [href="#trials"]'); };
    $('#ov [data-t]').focus();
  }
  // A treasure card found in a time trial or a relay goes into the sticker book too.
  function keepCards(cards) { const n = cards.filter(c => !prog.cards.includes(c)); prog.cards.push(...n); return n.length ? '<p class="unlock">New sticker' + (n.length > 1 ? 's' : '') + ' for your <a href="#stickers">sticker book</a>: ' + n.map(id => esc(regById(id).name)).join(', ') + '</p>' : ''; }
  // The ways out of the window at the end of a race: a close button (to where races are set up), the custom race page and the page the player came from.
  const BACK = { home: 'Back to Home', animal: 'Back to the animal\u2019s page', animals: 'Back to the animals page', region: 'Back to the place\u2019s page', places: 'Back to the places page', tellings: 'Back to the tellings', stickers: 'Back to the sticker book', save: 'Back to your saved game', games: 'Back to the games', finder: 'Back to the birthday page', newyear: 'Back to the New Year page', challenge: 'Back to the challenge card' };
  const ownRace = () => TELL.isCustom && !TELL.T.daily && !TELL.T.chase; // a race built on the custom race page
  const closeBtn = () => '<button class="x" id="ov-x" type="button" aria-label="' + (ownRace() ? 'Close and go back to the custom race page' : 'Close and go back to the animals') + '">\u00d7</button>';
  const waysOut = () => '<a class="btn ghost" href="#custom">' + (ownRace() ? 'Change the custom race' : 'Set up a custom race') + '</a> ' + (cameFrom ? '<a class="btn ghost" id="ov-back" href="#' + cameFrom.h + '">' + (BACK[cameFrom.v] || 'Back to the page before') + '</a> ' : '');
  function bindClose() { $('#ov-x').onclick = () => { NARRATE.stop(); if (ownRace()) { GAME.stop(); $('#ov').hidden = true; location.hash = 'custom'; return; } if (TELL.isCustom) { GAME.stop(); TELL.clearCustom(); refreshAll(); } closeAlt(); }; }
  function trialEnd(r) {
    prog.trials = prog.trials || {}; const k = trialKey(r.trial, r.id), prev = prog.trials[k], t = Math.round(r.time * 100) / 100, nb = !prev || t < prev;
    const kept = keepCards(r.cards); if (nb) prog.trials[k] = t; saveGhostK(k, r.time, r.trail); save();
    const reg = REGIONS[r.trial];
    $('#ov').innerHTML = '<div class="book ending">' + closeBtn() + '<p class="kicker">Time trial · the ' + esc(byId(r.id).name) + '</p><h2>' + esc(reg.name) + ': ' + fmtT(t) + '</h2>' +
      '<p class="unlock">' + (nb ? (prev ? 'A new best! ' + fmtT(prev - t) + ' faster than before. Your ghost now runs this race.' : 'Your first time on this stage. Race again to beat your ghost!') : (t === prev ? 'You matched your best time exactly!' : 'Your best is ' + fmtT(prev) + '. Your ghost is still ' + fmtT(t - prev) + ' ahead.')) + '</p>' + kept + CHALLENGE.result(k, t, nb) +
      '<p class="row"><button class="btn" id="tr-again">Race it again</button> <button class="btn ghost" id="tr-other">Another stage</button> <button class="btn ghost" id="tr-done">Back to the animals</button> ' + waysOut() + '</p></div>';
    $('#ov').hidden = false; newCard(); $('#tr-again').focus(); bindClose();
    $('#tr-again').onclick = () => startAlt(lastAlt); $('#tr-other').onclick = () => { GAME.stop(); openTrials(r.id); }; $('#tr-done').onclick = closeAlt;
  }
  function relayEnd(r) {
    prog.relay = prog.relay || {}; const k = tellKey(), prev = prog.relay[k], nb = !prev || r.place < prev, kept = keepCards(r.cards); if (nb) prog.relay[k] = r.place; save();
    const n = r.all.filter(e => !e.asleep).length + (r.all.some(e => e.you) ? 0 : 1);
    $('#ov').innerHTML = '<div class="book ending">' + closeBtn() + '<p class="kicker">Relay race</p><h2>Your team came ' + GAME.ord(r.place) + ' of ' + n + '</h2>' +
      '<p>' + r.team.map((id, i) => 'Runner ' + (i + 1) + ': the ' + esc(byId(id).name)).join(' · ') + '</p><p>Time: ' + fmtT(r.time) + '.' + (nb && prev ? ' A new best relay!' : prev && !nb ? ' Your best relay here: ' + GAME.ord(prev) + '.' : '') + '</p>' + kept +
      '<p class="row"><button class="btn" id="rl-again">Race again</button> <button class="btn ghost" id="rl-team">Change the team</button> <button class="btn ghost" id="rl-done">Back to the animals</button> ' + waysOut() + '</p></div>';
    $('#ov').hidden = false; newCard(); $('#rl-again').focus(); bindClose();
    $('#rl-again').onclick = () => startAlt(lastAlt); $('#rl-team').onclick = () => { GAME.stop(); openRelay(); }; $('#rl-done').onclick = closeAlt;
  }
  const runner = () => { const S = GAME.state; return S ? S.o.id : pick; }; // the animal running now (it changes in a relay), whatever has been picked on the page since
  let lastS = -1;
  function spMeter(f, on, lead) { const at = GAME.where(), raft = at === 'raft', v = runner() + at + (Math.floor(f * 20) / 20 + (on ? 2 : 0) + (lead ? 4 : 0)); if (v === lastS) return; lastS = v; const b = $('#sp'); b.style.setProperty('--p', raft ? 1 : lead ? 0 : Math.min(1, f)); b.classList.toggle('ready', raft || f >= 1 && !on && !lead); b.classList.toggle('on', on); b.classList.toggle('lead', !!lead && !on && !raft); const n = at === 'boat' ? 'Paddle hard' : ELEMENTS[elOf(runner())].power.n; $('#sp-name').textContent = raft ? 'Paddle' : on ? n + '!' : lead ? 'Leading' : n; }
  // The storybook screen between stages. The race is frozen behind it.
  function stage(s) {
    const skip = '<p class="small"><button class="btn ghost sm-btn" id="cards-off" type="button">Skip stage cards from now on</button></p>';
    const own = TELL.T.custom && TELL.T.courseKey !== TELL.T.course, pn = s.n === 1 && !own ? /* a route of your own can go anywhere */ '<p class="small placenote">' + esc(placesNote(TELL.T)) + '</p>' : '';
    const a = byId(s.runner || pick); if (s.relay) $('#pw-name').textContent = a.abN;
    const where = s.n === 1 ? '' : '<p class="small">You are <b>' + GAME.ord(s.rank) + '</b> of ' + s.of + '.' + (s.mode === 'legend' ? ' The legend says you finish <b>' + GAME.ord(s.fate) + '</b>.' : '') + (s.regroup ? ' Easy race: everyone lines up together again for this stage.' : '') + '</p>';
    $('#ov').innerHTML = '<div class="book wide stagebook"><canvas class="scene" data-scene="' + s.id + '" data-a="' + (s.runner || pick) + '" aria-hidden="true"></canvas>' +
      '<p class="kicker">' + (s.trial ? 'Time trial' : 'Stage ' + s.n + ' of ' + s.total) + ' · ' + esc(s.place) + (s.relay ? ' · Runner: the ' + esc(a.name) : '') + '</p><h2>' + esc(s.name) + '</h2><p class="lead" id="ov-d">' + esc(s.text) + '</p><p class="tip">' + esc(s.hint) + '</p>' + where + pn + skip +
      '<p class="row"><button class="btn" id="cont"' + (s.n === 1 || s.trial ? ' aria-describedby="ov-d"' : '') + '>' + (s.n === 1 ? 'Start the race' : 'Continue the race') + '</button> ' + narBtn() + ' <button class="btn ghost" id="ov-quit" type="button">Leave race</button></p></div>';
    $('#ov').hidden = false; newCard(); paintScenes($('#ov')); $('#cont').focus();
    const rp = () => NARRATE.say([{ key: s.key, text: s.text }]); bindNar(rp); rp();
    $('#ov-quit').onclick = () => { NARRATE.stop(); $('#quit').click(); };
    $('#cont').onclick = () => { NARRATE.stop(); $('#ov').hidden = true; wake(); GAME.resume(); }; // the focus goes back to the race below, where the window closes
  }
  let lastP = -1;
  function meter(f, riding) { const at = GAME.where(), v = runner() + at + (Math.floor(f * 20) / 20 + (riding ? 2 : 0)); if (v === lastP) return; lastP = v; $('#pw').style.setProperty('--p', Math.min(1, f)); $('#pw').classList.toggle('ready', f >= 1 || riding || at === 'dust' || at === 'pail'); $('#pw').classList.toggle('now', at === 'dust' || at === 'pail'); $('#pw-name').textContent = at === 'pail' ? 'Throw' : at === 'dust' ? 'Cover up' : at === 'covered' ? 'Covered!' : riding ? 'Jump off' : at === 'boat' ? 'Hold on' : TELL.T.nian ? 'Firecracker' : (byId(runner()) || {}).abN || ''; }
  // The Jade Emperor is only in the Chinese, Vietnamese and Korean tellings, and Vietnam has a Water Buffalo where others have an Ox.
  const endOf = f => TELL.T.id === 'vn' && !TELL.T.custom && ENDINGS[f + 'Vn'] ? f + 'Vn' : (TELL.T.custom || !['cn', 'vn', 'ko'].includes(TELL.T.id)) && ENDINGS[f + 'Own'] ? f + 'Own' : f;
  // Puts a finished race into the progress, and says what was new about it. Nothing is drawn here.
  function record(r) {
    const wasCat = catOpen();
    prog.done[pk(r.id)] = Math.min(done(r.id) || 99, r.place);
    const lp = legendOf(r.id), beat = lp === 1 ? r.place === 1 : r.mode === 'legend' ? r.place < r.fate : r.place < lp;
    const won = (r.place <= 3 ? 1 : 0) | (r.allItems ? 2 : 0) | (beat ? 4 : 0), oldStars = starsOf(r.id), newStars = won & ~oldStars;
    prog.stars[pk(r.id)] = oldStars | won;
    if (TELL.T.daily) prog.daily[TELL.T.daily] = Math.min(prog.daily[TELL.T.daily] || 99, r.place);
    const lk = prog.looks[r.id] || (prog.looks[r.id] = []), newLooks = [];
    const earn = (k, ok) => { if (ok && !lk.includes(k)) { lk.push(k); newLooks.push(LOOKS.find(l => l[0] === k)[1]); } };
    earn('coin', r.place === 1); earn('lantern', prog.stars[pk(r.id)] === 7); earn('blossom', r.mode === 'legend' && (r.place < r.fate || r.fate === 1 && r.place === 1)); earn('bell', !!TELL.T.daily);
    const newCustom = nextCustom(TELL.T.custom ? TELL.T.course : TELL.T.id), found = r.cards.concat(r.p2 ? r.p2.cards : []), newCards = found.filter(c => !prog.cards.includes(c)); // a card found by either player is kept
    const hadGhost = !!ghosts[ghostKey(r.id)], prevBest = hadGhost ? ghosts[ghostKey(r.id)].t : 0, newBest = saveGhost(r.id, r.time, r.trail);
    found.forEach(c => { if (!prog.cards.includes(c)) prog.cards.push(c); }); save();
    return { wasCat, won, oldStars, newStars, newLooks, newCustom, newCards, hadGhost, prevBest, newBest };
  }
  function end(r) {
    if (TELL.T.event) return EVENTS.end(r);
    if (r.trial != null) return trialEnd(r);
    if (r.team) return relayEnd(r);
    const a = byId(r.id), { wasCat, won, oldStars, newStars, newLooks, newCustom, newCards, hadGhost, prevBest, newBest } = record(r);
    const ends = Object.keys(r.flags).filter(f => ENDINGS[f]).map(endOf), lines = ends.map(f => '<p>' + esc(ENDINGS[f]) + '</p>').join('');
    const legendPlace = TELL.T.fatePlace ? TELL.T.fatePlace[r.id] : ANIMALS.indexOf(a) + 1;
    const fateLine = r.mode !== 'legend' ? '' : r.place < r.fate ? 'You defied fate! The legend says ' + GAME.ord(r.fate) + ', but you came ' + GAME.ord(r.place) + '.' : r.place === r.fate ? 'Fate held. You came ' + GAME.ord(r.place) + ', just as the legend says' + (r.tied ? ' (a tied place).' : '.') : 'Fate slipped away from you. The legend says ' + GAME.ord(r.fate) + (r.tied ? ' (tied).' : '.');
    const idleLine = r.acts < 4 && r.mode !== 'easy' ? (MINI.TOUCH() ? 'You hardly tapped a button! Jump, sprint (blue) and use your power (yellow) to race faster.' : 'You hardly pressed a key! Jump (Space), use your power (E) and sprint (F) to race faster.') : '';
    const fins = r.all.filter(e => !e.asleep && !e.you).map(e => e.t), together = fins.length && Math.max(...fins) - r.time < 20;
    const gatherLine = (TELL.T.course || TELL.T.id) === 'buddha' ? '<p class="unlock">You cheered on ' + r.helped + (r.helped === 1 ? ' friend' : ' friends') + ' along the way.' + (together ? ' Everyone arrived at the gathering together!' : ' Help more friends, and everyone will arrive together.') + '</p>' : '';
    const chaseLine = TELL.T.chase ? (r.caught ? 'You caught the Rat! Japanese tellings say that is why cats chase rats to this day.' : 'The Rat reached the palace first. Try again: sprint, and jump the obstacles!') : '';
    const twoLine = r.p2 ? '<p class="unlock">Player 1 (' + esc(a.name) + ') came ' + GAME.ord(r.place) + ', Player 2 (' + esc(byId(r.p2.id).name) + ') came ' + GAME.ord(r.p2.place) + '. ' + (r.place < r.p2.place ? 'Player 1 wins!' : 'Player 2 wins!') + '</p><p class="small">Player 2 found ' + r.p2.got + ' of ' + r.nItems + ' gifts and cards.</p>' : '';
    const cmp = chaseLine ? chaseLine : idleLine ? idleLine : fateLine || r.id === 'cat' ? fateLine : r.place < legendPlace ? 'You beat the legend by ' + (legendPlace - r.place) + (legendPlace - r.place > 1 ? ' places!' : ' place!') : r.place === legendPlace ? 'Exactly like the legend!' : 'The legend placed the ' + a.name + ' ' + GAME.ord(legendPlace) + '.';
    $('#ov').innerHTML = '<div class="book wide ending">' + closeBtn() + '<div class="two-t"><div>' + pc(r.id, 'mid') + '<h2>' + (r.p2 ? (r.place < r.p2.place ? 'Player 1 wins!' : 'Player 2 wins!') : TELL.T.chase ? (r.caught ? 'You caught the Rat!' : 'The Rat got away!') : 'You came ' + GAME.ord(r.place) + '!') + '</h2><p class="small">Time ' + GAME.fmt(r.time) + ' · ' + r.env + ' ' + esc(TELL.T.envName ? TELL.T.envName : 'red envelopes') + ' · ' + r.cards.length + (r.cards.length === 1 ? ' treasure card' : ' treasure cards') + '</p>' +
      '<p><b>' + cmp + '</b></p>' + twoLine + gatherLine + (newBest ? '<p class="unlock">New best time! ' + GAME.fmt(r.time) + ' (was ' + GAME.fmt(prevBest) + '). Your ghost will race it next time.</p>' : hadGhost ? '<p class="small">Your best on this course: ' + GAME.fmt(ghosts[ghostKey(r.id)].t) + '</p>' : '<p class="small">Next time, your ghost from this run will race with you.</p>') + (newCustom || newCards.length ? '<p class="unlock">New sticker' + (newCards.length + (newCustom ? 1 : 0) > 1 ? 's' : '') + ' for your <a href="#stickers">sticker book</a>: ' + [...newCards.map(id => esc(regById(id).name)), ...(newCustom ? [esc(newCustom[0])] : [])].join(', ') + '</p>' : '') + (!r.p2 && !TELL.T.custom ? CHALLENGE.result(ghostKey(r.id), r.time, newBest || !hadGhost) : '') + (newLooks.length ? '<p class="unlock">New charm for the ' + esc(a.name) + ': ' + newLooks.join(', ') + '! Choose it before your next race.</p>' : '') + '<div class="starrow">' + STAR.map(([m, t]) => '<span class="' + (won & m ? 'on' : '') + (newStars & m ? ' new' : '') + '"><i aria-hidden="true">' + ((won | oldStars) & m ? '\u2605' : '\u2606') + '</i> ' + starText(r.id, m, t) + ' <em>' + ((won | oldStars) & m ? 'earned' : 'not yet') + '</em>' + (newStars & m ? ' <b>New!</b>' : '') + '</span>').join('') + '</div>' + (r.allItems ? '' : '<p class="small">Gifts and cards: ' + r.got + ' of ' + r.nItems + '</p>') + '<p>' + esc(a.end) + '</p>' + lines +
      (r.id === 'rat' && TELL.T.catBonus && !wasCat ? '<p class="unlock">You unlocked a bonus chapter: the Cat\u2019s story!</p>' : '') +
      (r.cards.length ? '<p class="small">Treasure cards: ' + r.cards.map(id => '<a href="#' + id + '">' + esc(regById(id).name) + '</a>').join(', ') + '</p>' : '') +
      '</div><ol class="rank">' + r.all.map(e => '<li' + (e.you || e.p2 ? ' class="you"' : e.asleep ? ' class="zz"' : '') + '><b>' + byId(e.id).name + '</b> ' + byId(e.id).han + (e.you ? (r.p2 ? ' (Player 1)' : ' (you)') : e.p2 ? ' (Player 2)' : '') + '<span>' + (e.asleep ? (byId(e.id).outLabel || 'Fell asleep') : GAME.fmt(e.t)) + '</span></li>').join('') + '</ol></div>' +
      (TELL.T.id === 'jp' && !TELL.T.custom ? '<p class="unlock">Epilogue: the Cat arrives a day late. <button class="btn sm-btn" id="chase" type="button">Play the Cat\u2019s chase</button></p>' : '') + '<p class="row"><button class="btn" id="again">Race again</button> <button class="btn ghost" id="other">Choose another animal</button> ' + waysOut() + '<a class="btn ghost" href="#' + r.id + '">About the ' + a.name + '</a> ' + narBtn() + '</p></div>';
    $('#ov').hidden = false; newCard(); paintPortraits($('#ov'));
    const rp = () => NARRATE.say([{ key: 'place-' + r.place, text: 'You came ' + GAME.ord(r.place) + '!' }, { key: nk(r.id + '-end'), text: a.end }, ...ends.map(f => ({ key: 'end-' + f, text: ENDINGS[f] }))]); bindNar(rp); rp();
    $('#again').onclick = () => intro(r.id, true); bindClose(); { const ch = $('#chase'); if (ch) ch.onclick = chaseStart; }
    if (TELL.T.custom && !TELL.T.chase) { const ff = TELL.T.fateFrom[r.id]; $('#ov .two-t > div').insertAdjacentHTML('beforeend', '<p class="small">Custom race on the ' + esc(short(TELLINGS.find(t => t.id === TELL.T.course))) + ' course. Your place in the legend came from the ' + esc(ff.tn) + (ff.pos ? ' version (' + GAME.ord(ff.pos) + ')' : ' version, where the ' + esc(ff.name) + ' has no place') + (TELL.T.ties(r.id) ? ', tied with another animal' : '') + '.</p>'); }
    $('#other').onclick = () => { NARRATE.stop(); GAME.stop(); $('#ov').hidden = true; $('#stage').hidden = true; $('#pick').hidden = false; renderPick(); };
  }

  function narBtn() { return NARRATE.available ? '<button class="btn ghost" id="nar" aria-pressed="' + NARRATE.on + '">' + (NARRATE.on ? 'Narrator on' : 'Narrator off') + '</button>' : ''; }
  function bindNar(rp) { const b = $('#nar'); if (!b) return; b.onclick = () => { NARRATE.set(!NARRATE.on); b.textContent = NARRATE.on ? 'Narrator on' : 'Narrator off'; b.setAttribute('aria-pressed', NARRATE.on); if (NARRATE.on) rp(); }; }
  // ---- events
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]'); if (go) { pick = go.dataset.go; if (go.dataset.el) setElFor(pick, go.dataset.el); setTimeout(() => intro(pick), 30); }
    const ch = e.target.closest('.ch'); if (ch && !ch.disabled && !ch.dataset.r) { pick = ch.dataset.id; renderPick(); intro(pick); }
    const m = e.target.closest('#mode button'); if (m) { mode = m.dataset.m; if (mode === 'legend' && players === 2) players = 1; renderPick(); }
    const pl = e.target.closest('#players button'); if (pl) { players = +pl.dataset.pl; if (players === 2 && mode === 'legend') mode = 'normal'; renderPick(); }
    const p2b = e.target.closest('#ov [data-p2]'); if (p2b) { pick2 = p2b.dataset.p2; $$('#ov [data-p2]').forEach(b => b.setAttribute('aria-pressed', b === p2b)); }
    const lb = e.target.closest('#ov [data-look]'); if (lb && !lb.disabled && pick) { prog.look[pick] = lb.dataset.look; save(); $$('#ov [data-look]').forEach(b => b.setAttribute('aria-pressed', b === lb)); const cv = $('#ov .intro canvas.pt'); if (cv) { cv.dataset.look = lb.dataset.look; paintPortraits($('#ov')); } }
    const cm = e.target.closest('#cz-mode button'); if (cm) { mode = cm.dataset.m; renderCustom(); }
    const cb = e.target.closest('[data-cz]'); if (cb) { const id = cb.dataset.id;
      if (cb.dataset.cz === 'you') { cz.player = id; cz.rivals = cz.rivals.filter(x => x !== id); if (!cz.rivals.length) czRandom(); }
      else if (cz.rivals.includes(id)) cz.rivals = cz.rivals.filter(x => x !== id); else if (cz.rivals.length < 11) cz.rivals.push(id);
      renderCustom(); }
    if (e.target.closest('#cz-rand')) { czRandom(); renderCustom(); }
    if (e.target.closest('#cz-legend')) { czLegend(); renderCustom(); }
    if (e.target.closest('#cz-clear')) { cz.rivals = []; renderCustom(); }
    if (e.target.closest('#cz-new')) { cz.remix = 'pick'; cz.stages = CUSTOM.PLACES.map(r => r.id); cz.picked = true; renderCustom(); $('#cz-remix').focus(); }
    if (e.target.closest('#cz-time')) { cz.remix = 'pick'; cz.stages = CUSTOM.ERAS.map(r => r.id); cz.picked = true; renderCustom(); $('#cz-remix').focus(); }
    if (e.target.closest('#cz-pick')) placeTap(e);
    if (e.target.closest('#cz-go')) czStart();
    const yb = e.target.closest('[data-yang]'); if (yb) YANG.set(yb.dataset.yang);
    const tb = e.target.closest('[data-tell]'); if (tb) { TELL.set(tb.dataset.tell); const go = needTell || (CLASSLINK.races ? 'play' : 'watch'); needTell = ''; location.hash = go; if (location.hash === '#' + go) route(); }
    const ta = e.target.closest('[data-tell-animal]'); if (ta) { const [tid, aid] = ta.dataset.tellAnimal.split('|'); TELL.set(tid); location.hash = aid; route(); }
    const tg = e.target.closest('[data-tell-go]'); if (tg) { TELL.set(tg.dataset.tellGo); location.hash = 'play'; }
    const fb = e.target.closest('[data-tell-pick]'); if (fb) { const [tid, aid, el] = fb.dataset.tellPick.split('|'); TELL.set(tid); pick = aid; setElFor(aid, el); location.hash = 'play'; setTimeout(() => intro(aid), 60); }
  });
  // Switching goat / sheep / ram redraws every page that shows its name or picture, in place.
  TELL.on(() => { if (typeof GAME !== 'undefined' && GAME.state && !TELL.isCustom) { GAME.stop(); $('#stage').hidden = true; $('#pick').hidden = false; $('#ov').hidden = true; } // a telling change ends any race in progress
  refreshAll(); if (pick && !byId(pick)) { pick = null; if (!(typeof GAME !== 'undefined' && GAME.state && !GAME.state.done)) $('#ov').hidden = true; } prog.picked = TELL.id; homeIdx = Math.max(0, HT.findIndex(t => t.id === TELL.id)); renderHome(); paintPortraits(); paintScenes(); });
  YANG.on(f => {
    const h = routeOf();
    renderHome();
    if (h === 'goat') renderAnimal(byId('goat'));
    if (h === 'play' && !$('#pick').hidden) renderPick();
    if (h === 'finder' && $('#bday').value) find();
    paintPortraits(); paintScenes();
    const b = $$('[data-yang="' + f + '"]').find(x => x.offsetParent); if (b) b.focus();
  });
  $('#finder-form').addEventListener('submit', find);
  $('#watch-btn').addEventListener('click', () => { location.hash = 'watch'; });
  $('#t-prev').addEventListener('click', () => stepTelling(-1));
  $('#t-next').addEventListener('click', () => stepTelling(1));
  $('#w-prev').addEventListener('click', () => STORYMODE.prev());
  $('#w-next').addEventListener('click', () => STORYMODE.next());
  $('#w-pause').addEventListener('click', () => { const s = STORYMODE.state; if (!s) return; STORYMODE.pause(!s.paused); playLabel(); });
  $('#w-start').addEventListener('click', () => { const s = STORYMODE.state; if (!s || !s.wait) return; STORYMODE.pause(false); playLabel(); $('#w-pause').focus({ preventScroll: true }); });
  $('#w-nar').addEventListener('click', () => { NARRATE.set(!NARRATE.on); $('#w-nar').textContent = NARRATE.on ? 'Narrator on' : 'Narrator off'; $('#w-nar').setAttribute('aria-pressed', NARRATE.on); });
  $('#w-join').addEventListener('click', () => { STORYMODE.join = !STORYMODE.join; joinLabel(); });
  $('#w-do').addEventListener('click', () => STORYMODE.help());
  $('#scv').addEventListener('click', () => { const s = STORYMODE.state; s && s.wait ? $('#w-start').click() : STORYMODE.help(); });
  $('#w-quit').addEventListener('click', leaveWatch);
  $('#bday').addEventListener('change', find);
  $('#jump').addEventListener('pointerdown', e => { e.preventDefault(); if (!wake()) GAME.jump(); });
  $('#pw').addEventListener('pointerdown', e => { e.preventDefault(); if (!wake()) GAME.power(); });
  $('#sp').addEventListener('pointerdown', e => { e.preventDefault(); if (!wake()) GAME.sprint(); });
  // Enter or Space on a focused button, a switch, a screen reader or voice control sends a click with no pointer (detail 0).
  for (const [id, fn] of [['#jump', 'jump'], ['#pw', 'power'], ['#sp', 'sprint']]) $(id).addEventListener('click', e => { if (e.detail === 0) { if (paused) { paused = false; GAME.pause(false); } else GAME[fn](); } });
  $('#cv').addEventListener('pointerdown', e => { e.preventDefault(); GAME.jump(); });
  { // Wait: stand still for as long as it is held down. A press with no pointer (a switch, a screen reader) turns it on, and the next one off.
    const b = $('#wt'), set = on => { GAME.hold(on); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }, off = () => set(false); off();
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (!wake()) set(true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, off); b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('click', e => { if (e.detail === 0 && !wake()) set(!b.classList.contains('on')); });
    addEventListener('keydown', e => { if (['KeyS', 'ArrowDown'].includes(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey && !A11Y.quiet(e) && GAME.state && !GAME.state.two && !$('#stage').hidden && $('#ov').hidden && !paused) { e.preventDefault(); if (!e.repeat) set(true); } });
    addEventListener('keyup', e => { if (['KeyS', 'ArrowDown'].includes(e.code)) off(); }); addEventListener('blur', off); document.addEventListener('visibilitychange', off);
  }
  $('#quit').addEventListener('click', () => { if (TELL.T.event) return eventOver(); if (TELL.isCustom) { GAME.stop(); $('#ov').hidden = true; location.hash = 'custom'; return; } GAME.stop(); $('#ov').hidden = true; $('#stage').hidden = true; $('#pick').hidden = false; renderPick(); A11Y.land('#ch-' + pick, '#v-play h1'); });
  const mute = $('#mute'); const setM = () => { mute.textContent = AUDIO.muted ? 'Sound off' : 'Sound on'; mute.setAttribute('aria-pressed', !AUDIO.muted); };
  mute.addEventListener('click', () => { AUDIO.setMuted(!AUDIO.muted); setM(); }); setM();
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#ov').hidden && $('#ov .intro')) { NARRATE.stop(); $('#ov').hidden = true; toPick(); renderPick(); return; }
    if (A11Y.quiet(e)) return; // letter keys turned off in the Accessibility panel
    if (STORYMODE.state && !$('#watch').hidden && $('#ov').hidden) { if (STORYMODE.asking && ['Space', 'Enter'].includes(e.code) && !(e.target.closest && e.target.closest('button:not(#w-do), a, input, select'))) { e.preventDefault(); STORYMODE.help(); return; } if (e.code === 'ArrowRight') STORYMODE.next(); if (e.code === 'ArrowLeft') STORYMODE.prev(); if (e.code === 'Space' || e.code === 'KeyP') { e.preventDefault(); $('#w-pause').click(); } if (e.code === 'Escape') leaveWatch(); return; }
    if (e.key === 'Escape' && !$('#ov').hidden) { const x = $('#ov-x') || $('#relay-x') || $('#tr-x') || $('#tr-done') || $('#rl-done') || $('#other'); if (x && $('#ov').contains(x)) x.click(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return; // leave browser and screen-reader shortcuts (Ctrl+F, Ctrl+D...) alone
    if (!GAME.state || $('#stage').hidden || !$('#ov').hidden) return;
    if (['Space', 'Enter'].includes(e.code) && e.target.closest && e.target.closest('button, a, input, select')) return; // let keyboard users press Leave race and Sound
    if (paused && /^(Tab|Shift|Control|Alt|Meta|CapsLock|Insert|F\d+)$/.test(e.key)) return; // moving to a button, or a screen reader's own key, does not end the pause
    if (paused && e.code !== 'KeyP' && e.code !== 'Escape') { paused = false; GAME.pause(false); return; } // any key resumes a paused race
    if (GAME.state.two) {
      if (['Space', 'KeyW'].includes(e.code)) { e.preventDefault(); GAME.jump(e.repeat); }
      if (['KeyE', 'ShiftLeft'].includes(e.code)) { e.preventDefault(); GAME.power(); }
      if (['KeyF', 'KeyD'].includes(e.code)) { e.preventDefault(); GAME.sprint(); }
      if (e.code === 'Enter' && A11Y.get('noKeys')) { e.preventDefault(); GAME.sprint(); return; } // without letters, Enter is Player 1's; Player 2 still has the Left arrow and the right Shift
      if (e.code === 'ArrowUp') { e.preventDefault(); GAME.jump2(e.repeat); }
      if (['ArrowLeft', 'ShiftRight', 'Enter'].includes(e.code)) { e.preventDefault(); GAME.power2(); }
      if (['ArrowRight', 'ArrowDown'].includes(e.code)) { e.preventDefault(); GAME.sprint2(); }
    } else {
    if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); GAME.jump(e.repeat); }
    if (['KeyE', 'ShiftLeft', 'ShiftRight', 'Enter'].includes(e.code)) { e.preventDefault(); GAME.power(); }
    if (['KeyF', 'ArrowRight', 'KeyD'].includes(e.code) || e.code === 'ArrowLeft' && GAME.state && GAME.state.flip) { e.preventDefault(); GAME.sprint(); }
    }
    if (e.code === 'KeyP' || e.code === 'Escape') { paused = !paused; GAME.pause(paused); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && GAME.state && !GAME.state.done) { paused = true; GAME.pause(true); } else if (paused) GAME.pause(true); }); // back again: say once more that the race is paused
  addEventListener('resize', () => setTimeout(() => { if (GAME.state && !GAME.state.done && !$('#stage').hidden && $('#ov').hidden && document.activeElement === document.body) $('#cv').focus({ preventScroll: true }); }, 50)); // a phone turned sideways hides the bar: the focus goes to the race
  addEventListener('a11y:close', () => { if (paused) setTimeout(() => paused && GAME.pause(true), 300); });
  // tapping the race canvas resumes a paused race (phones have no P key)
  document.addEventListener('pointerdown', e => { if (paused && GAME.state && e.target.closest && e.target.closest('#stage canvas')) { paused = false; GAME.pause(false); } });
  addEventListener('pointerdown', () => AUDIO.init(), { once: true });
  // stage cards on/off, remembered between visits
  const setGhost = (on, keep = true) => { GAME.opts.ghostOn = on; if (keep) try { localStorage.setItem('gr-ghost-on', on ? 'on' : 'off'); } catch (e) {} $$('.opt-ghost').forEach(c => { c.checked = on; }); };
  try { setGhost(localStorage.getItem('gr-ghost-on') !== 'off', false); } catch (e) { setGhost(true, false); }
  document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('opt-ghost')) setGhost(e.target.checked); });
  const setRtl = (on, keep = true) => { rtl = on; if (keep) try { localStorage.setItem('gr-dir', on ? 'rtl' : 'ltr'); } catch (e) {} $$('.opt-rtl').forEach(c => { c.checked = on; }); $$('[data-dir]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.dir === 'rtl') === on)); };
  try { setRtl(localStorage.getItem('gr-dir') === 'rtl', false); localStorage.removeItem('gr-rtl'); } catch (e) { setRtl(false, false); } // gr-rtl: the old tick box, easy to leave on without knowing, so everyone starts again from left to right
  $$('.opt-rtl').forEach(c => { c.onchange = () => setRtl(c.checked); });
  $$('[data-dir]').forEach(b => { b.onclick = () => setRtl(b.dataset.dir === 'rtl'); });
  const setCards = (on, keep = true) => { GAME.opts.cards = on; if (keep) try { localStorage.setItem('gr-cards', on ? 'on' : 'off'); } catch (e) {} $$('.opt-cards').forEach(c => { c.checked = on; }); };
  try { setCards(localStorage.getItem('gr-cards') !== 'off', false); } catch (e) { setCards(true, false); }
  document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('opt-cards')) setCards(e.target.checked); });
  document.addEventListener('click', e => { if (e.target.id === 'cards-off') { setCards(false); const c = $('#cont'); c && c.click(); } });
  // The pop-up window behaves as a dialog: focus moves into it, Tab stays inside it, and focus returns when it closes.
  { const ov = $('#ov'); let back = null, at = '', wasOpen = false;
    document.addEventListener('focusin', e => { if (!e.target.closest('#ov, dialog, #save-note')) { back = e.target; at = A11Y.address(back); } }); // where the keyboard was before the window opened
    new MutationObserver(() => {
      if (!ov.hidden) { wasOpen = true; const h = ov.querySelector('h2'); ov.querySelector('#ov-d') ? ov.setAttribute('aria-describedby', 'ov-d') : ov.removeAttribute('aria-describedby'); ov.setAttribute('aria-label', h ? L10N.read(h) : 'Game window');
        setTimeout(() => { const f = ov.querySelector('#go, #cont, #again, [data-i]') || ov.querySelector('button:not([disabled]):not(#cards-off), a[href]'); if (f && !ov.contains(document.activeElement)) { const b = f.getBoundingClientRect(), t = h && (b.top < 0 || b.bottom > innerHeight) ? h : f; if (t === h) h.tabIndex = -1; t.focus({ preventScroll: true }); } }, 30); }
      else if (wasOpen) { wasOpen = false; if (GAME.state && !GAME.state.done && !$('#stage').hidden) A11Y.land(back, '#cv'); else A11Y.land('#ch-' + pick, back, at, 'main > section:not([hidden]) h1'); } // closed: to the race, the animal, or where it was before
    }).observe(ov, { attributes: true, attributeFilter: ['hidden'], childList: true });
    const note = $('#save-note'); [ov, note].forEach(x => x.addEventListener('keydown', e => { if (e.key !== 'Tab' || ov.hidden) return; const f = [...ov.querySelectorAll('button:not([disabled]), a[href], input, select, textarea'), ...note.querySelectorAll('a, button')].filter(x => x.offsetParent !== null || note.contains(x)); if (!f.length) return;
      const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (note.firstChild) { const i = f.indexOf(document.activeElement), j = i + (e.shiftKey ? -1 : 1); if (i >= 0 && note.contains(f[i]) !== note.contains(f[j])) { e.preventDefault(); f[j].focus(); } } })); // the save note stays in reach
  }
  // colour mode: Auto (device), Light, Dark, High contrast, High contrast dark
  { const sel = $('#theme'); if (sel) { sel.value = document.documentElement.dataset.theme || '';
    sel.addEventListener('change', () => { const v = sel.value; if (v) document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme; try { v ? localStorage.setItem('gr-theme', v) : localStorage.removeItem('gr-theme'); } catch (e) {} }); } }
  A11Y.start();
  addEventListener('a11y:open', () => { if (GAME.state && !GAME.state.done && !$('#stage').hidden) { paused = true; GAME.pause(true); } if (STORYMODE.state && !$('#watch').hidden && !STORYMODE.state.paused) $('#w-pause').click(); });
  const narLabel = () => $$('#w-nar, #nar').forEach(b => { b.textContent = NARRATE.on ? 'Narrator on' : 'Narrator off'; b.setAttribute('aria-pressed', NARRATE.on); });
  addEventListener('a11y:narrator', narLabel);
  document.fonts?.addEventListener?.('loadingdone', () => repaint()); // canvases drawn before a font arrived
  // A bookmark opened in a tab that already shows the game only changes the part after #, so its save is taken in here.
  // A link from a telling's own page names the telling: #play!tell=vn
  const askedTell = q => { const t = q.get('tell'); if (t && t !== TELL.id && TELLINGS.some(x => x.id === t && x.ready)) TELL.set(t); };
  addEventListener('hashchange', e => { const q = SAVELINK.params(e.newURL); /* not location.hash: the save code may have replaced it already */ CHALLENGE.read(q); BUILDER.read(q); askedTell(q); askedGo(q); INVITES.greet(q); if (q.get('s') && !SAVELINK.own()) SAVELINK.load(); route(); });
  document.addEventListener('change', e => { if (e.target.id === 'cz-course') { cz.course = e.target.value; renderCustom(); } if (e.target.id === 'cz-remix') { cz.remix = e.target.value; renderCustom(); } if (e.target.id === 'cz-twist') { cz.twist = e.target.value; renderCustom(); } });
  // New art, a new font or another width: one repaint for all of them. fresh: only scenes still waiting for their art.
  let rt = 0, all = false; function repaint(fresh) { all = all || !fresh; clearTimeout(rt); rt = setTimeout(() => { paintPortraits(); paintScenes(document, !all); all = false; if (!$('#v-invite').hidden) INVITES.draw(); }, fresh ? 60 : 150); }
  new ResizeObserver(() => repaint()).observe(document.body);
  addEventListener('assets:ready', () => repaint(true));

  askedTell(SAVELINK.first); askedGo(SAVELINK.first);
  const boot = d => { if (d && ['easy', 'normal', 'hard', 'legend'].includes(d.mode)) mode = d.mode; if (d && d.pick) pick = d.pick; renderHome(); route(); requestAnimationFrame(() => paintScenes()); };
  window.claude?.hot?.snapshot(() => ({ mode, pick }));
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
  L10N.start(); // last: from here on, new words are translated as they appear
})();
