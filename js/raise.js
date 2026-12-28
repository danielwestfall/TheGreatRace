// Raise a zodiac animal: the page with the animal on it, the days, and the cards. The words are in js/raise-words.js, the pictures in js/raise-art.js,
// the courtyard in js/raise-yard.js, and breakfast, games and care in js/raise-play.js. The animal is kept with the other games (KEEP.PET in js/keep.js), and its charms work through js/luck.js.
(() => {
  const M = MINI, { INK, KINDS, FOODS, GAMES, HARDER, CARE, CHARMS, charmFor, FINDS, TRICKS, LOOKS, LATE, SOURCES, PICS } = RAISE, { NAMES } = KEEP.PET, esc = M.esc, fx = (k, n) => AUDIO.fx(k, n);
  // The twelve as the Chinese telling has them, whatever telling the race is set to. pages: one for each bedtime.
  const WHO = {}, dots = s => s.replace(/\.\.\./g, '…'), lines = s => dots(s).match(/[^.!?…]+[.!?…]+/g).map(x => x.trim());
  for (const a of TELLINGS.find(t => t.id === 'cn').data.animals) WHO[a.id] = {
    get name() { return a.name; }, friends: a.friends, get end() { return a.end; },
    get pages() { return [dots(a.intro), ...lines(a.legend), a.id === 'goat' ? '羊 can mean goat, sheep or ram, and tellings differ on which.' : a.other, a.fact, `Long ago, the hours of the day were named after the animals. ${a.hours} is the hour of the ${a.name}.`, `Your best friends in the zodiac are the ${WHO[a.friends[0]].name} and the ${WHO[a.friends[1]].name}. People say you get on well together.`]; }
  };
  const KIDS = Object.keys(WHO), pickOne = a => a[Math.random() * a.length | 0], today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const stageOf = s => s.day >= 12 ? 3 : s.day >= 8 ? 2 : s.day >= 4 ? 1 : 0, TIME = { morning: 'morning', food: 'morning', play: 'noon', care: 'evening', bed: 'evening', night: 'night' };
  function face(cv, id, st = {}, fit = 1) { const r = 2, w = cv.width = 116 * r; cv.height = 100 * r; const k = cv.getContext('2d'), y = st.young || 0, long = id === 'dragon' || id === 'snake', z = Math.min(2.2, 74 / PLUSH.tall(id, y), long ? (y ? 1.6 : 1.12) : 9) * fit; k.scale(r, r); k.translate(long ? 70 : 54, 93); k.scale(z, z); PLUSH.draw(k, id, 0, 0, .2, { ...st, young: y }); }
  const gameLink = id => CHARMS[id].to === 'race' ? '#play' : '#g-' + CHARMS[id].to;

  function raise(root) {
    root.innerHTML = '<div class="rz-m"></div><dialog class="rz" aria-label="Raise a zodiac animal"><header class="rz-hud"><button class="rz-sq rz-back" type="button" aria-label="Back to the page"><svg viewBox="0 0 24 24" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5l-7 7 7 7"/></svg></button><div class="rz-who"><b class="rz-name"></b><span><span class="rz-when"></span><span class="rz-hearts" role="img"></span></span></div>' +
      '<button class="rz-sq rz-treeb" type="button" aria-label="Plum tree"></button><button class="rz-sq rz-book" type="button" aria-label="Good luck charms"></button><button class="rz-sq rz-sound" type="button"></button></header>' +
      '<div class="rz-home"><div class="rz-stage" tabindex="-1"><div class="rz-say" role="status" hidden></div></div><section class="rz-drawer" aria-label="What to do"><div class="rz-note" role="status"></div><div class="rz-bar" hidden><i></i></div><div class="rz-pads"></div></section></div>' +
      '<div class="rz-splash" role="status" hidden></div><div class="rz-veil" hidden><div class="rz-card" role="dialog" aria-modal="true" aria-labelledby="rz-card-t" tabindex="-1"></div></div></dialog>';
    const P = root.querySelector('.rz-m'), D = root.querySelector('.rz'), $ = s => D.querySelector(s), veil = $('.rz-veil'), card = $('.rz-card'), ends = new AbortController(), listen = (el, k, f) => el.addEventListener(k, f, { signal: ends.signal });
    let S = null, Y = null, PLAY = null, away = 0; // S: the animal and its day. Y and PLAY are made each time the courtyard opens.
    const pet = () => M.store.pet || { c: {}, album: [] };
    // Leaving, or a new day, bumps the turn. Anything that was still waiting then stops, instead of acting on the new day.
    let turn = 0; const wait = s => { const t = turn; return new Promise(r => setTimeout(() => t === turn && r(), s * 1000)); }, mine = f => { const t = turn; return (...a) => t === turn && f(...a); };
    function save(f) { LUCK.edit(p => { if (S) p.now = S; if (f) f(p); }); if (S) S = pet().now; }
    const stage = () => stageOf(S), lv = () => Math.min(2, stage()), A = () => WHO[S.animal], N = () => esc(S.name), hearts = () => S.hearts.food + S.hearts.play + S.hearts.care, have = id => LUCK.made(id) > 0;
    // ---- the big buttons and the words
    let padF = [];
    const ui = { // what js/raise-play.js calls
      say(h, s) { const e = $('.rz-say'); e.innerHTML = h; e.hidden = !h; clearTimeout(ui.t); if (s) ui.t = setTimeout(() => { e.hidden = true; }, s * 1000); },
      note(h) { $('.rz-note').innerHTML = h; }, bar(v) { $('.rz-bar').hidden = v === null; $('.rz-bar i').style.width = (v || 0) * 100 + '%'; },
      pads(list, off, cls = '') {
        const p = $('.rz-pads'), same = p.dataset.k === list.map(l => l[0]).join('|'); padF = off ? [] : list; p.className = 'rz-pads ' + (cls || (list.length === 1 ? 'solo' : ''));
        if (!same) { p.dataset.k = list.map(l => l[0]).join('|'); p.innerHTML = list.map(l => `<button type="button" aria-label="${esc(l[0])}">${l[1]}</button>`).join(''); }
        for (const b of p.children) { b.classList.toggle('off', !!off); b.setAttribute('aria-disabled', !!off); }
      }, wish: null
    };
    const idx = e => { const b = e.target.closest && e.target.closest('.rz-pads button'); return b ? [...$('.rz-pads').children].indexOf(b) : -1; }, flash = i => { const b = $('.rz-pads').children[i]; if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 130); } };
    let holding = null; const press = i => { const f = padF[i]; if (f) { AUDIO.init(); flash(i); if (f[3]) holding = f[3]; f[2](); } }, release = () => { if (holding) { holding(); holding = null; } };
    $('.rz-pads').addEventListener('pointerdown', e => { const i = idx(e); if (i >= 0) press(i); }); for (const n of ['pointerup', 'pointercancel']) listen(window, n, release);
    $('.rz-pads').addEventListener('click', e => { if (e.detail === 0 && performance.now() - keyed > 400) { const i = idx(e); if (i >= 0) press(i); } }); $('.rz-pads').addEventListener('contextmenu', e => e.preventDefault());
    let keyed = -1e4; D.addEventListener('keydown', e => { if (!veil.hidden || e.repeat) { if (e.repeat && idx(e) >= 0) e.preventDefault(); return; } const go = e.key === ' ' || e.key === 'Enter'; let i = idx(e); if (i < 0 && go && !e.target.closest('button') && padF.length === 1) i = 0; else if (!go) i = '1234'.indexOf(e.key); if (e.key.length > 1 && !go) return; if (i >= 0) { e.preventDefault(); keyed = performance.now(); press(i); } });
      D.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { if (idx(e) >= 0) e.preventDefault(); release(); } });

    // ---- cards
    let out = null, back = null, shutF = null, shown = 0; // out: what Escape answers
    function dialog(html, list, cls = '') { // list: [[id, words, ghost]] ; resolves with the id that was pressed
      if (shutF) { const f = shutF; shutF = null; f(null); } back = back || document.activeElement; card.className = 'rz-card ' + cls; card.innerHTML = html + (list ? `<div class="row">${list.map(([a, t, g]) => `<button class="btn${g ? ' ghost' : ''}" data-a="${a}" type="button">${t}</button>`).join('')}</div>` : ''); veil.hidden = false; card.scrollTop = 0; card.focus({ preventScroll: true }); shown = performance.now(); out = list && list.length === 1 ? list[0][0] : null;
      return new Promise(r => { shutF = r; });
    }
    function shut(v) { veil.hidden = true; const f = shutF, b = back; shutF = null; back = null; if (b && b.isConnected) b.focus({ preventScroll: true }); if (f) f(v); }
    // A last tap in a game must not press a button on the card that comes after it.
    card.addEventListener('click', e => { const b = e.target.closest('[data-a]'), a = e.target.closest('a[href^="#"]'); if (b && performance.now() - shown > 350) { fx('beep'); shut(b.dataset.a); } if (a) leave(); }); veil.addEventListener('click', e => { if (e.target === veil && out && performance.now() - shown > 350) shut(out); });
    const escape = () => { if (veil.hidden || !out) leave(); else shut(out); };
    D.addEventListener('cancel', e => { e.preventDefault(); escape(); }); D.addEventListener('close', () => { if (Y) leave(); });
    D.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); escape(); return; } if (veil.hidden) return; if (e.key === 'Tab') { const L = [...card.querySelectorAll('button,a,summary')]; if (!L.length) return; const f = L[0], l = L[L.length - 1], a = document.activeElement; if (e.shiftKey && (a === f || a === card)) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && a === l) { e.preventDefault(); f.focus(); } } });
    const portrait = (id, st, sel = '.rz-card .pic canvas', fit) => { const c = $(sel); if (c) face(c, id, st, fit); }, me = x => ({ young: [1, .45, 0, 0][stage()], look: S.look, ...x });
    function splash(t, s = 2.2) { const e = $('.rz-splash'); e.textContent = t; e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(splash.t); splash.t = setTimeout(() => { e.hidden = true; }, s * 1000); }

    // ---- the line at the top
    function hud() { $('.rz-name').textContent = S.name; $('.rz-when').textContent = `Day ${S.day}`; $('.rz-hearts').innerHTML = [0, 1, 2].map(i => PICS.heart(i < hearts())).join(''); $('.rz-hearts').setAttribute('aria-label', hearts() + ' of 3 hearts today'); $('.rz-sound').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${AUDIO.muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>'}</svg>`; $('.rz-sound').setAttribute('aria-label', AUDIO.muted ? 'Turn sound on' : 'Turn sound off'); }
    $('.rz-treeb').innerHTML = `<svg viewBox="-24 -24 48 48">${[0, 72, 144, 216, 288].map(a => `<circle cx="${12 * Math.sin(a * .01745)}" cy="${-12 * Math.cos(a * .01745)}" r="10" fill="#ff8fb2" stroke="${INK}" stroke-width="3"/>`).join('')}<circle r="9" fill="#ffb3c8"/><circle r="5" fill="#ffd23a" stroke="${INK}" stroke-width="2"/></svg>`;
    $('.rz-book').innerHTML = `<img alt="" width="34" height="34" src="${PICS.charm('knot')}">`;
    $('.rz-sound').onclick = () => { AUDIO.init(); const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); hud(); if (!AUDIO.muted) AUDIO.play('menu'); }; $('.rz-back').onclick = () => leave();

    // ---- the day. Each step leads to the next, and the game can be closed at any of them.
    function enter(step) {
      S.step = step; save(); PLAY.clear(); Y.muds = []; Y.burrs = []; ui.bar(null); ui.note(''); ui.say(''); const p = Y.pet; p.hidden = false; p.sleep = false; p.shiver = 0; p.spin = 0; p.free = true; p.mood = ''; if (Math.abs(p.x) > Y.half()) p.x = p.tx = 0; hud();
      Y.set({ day: S.day, snow: S.day === 10, tod: TIME[step] }); ({ morning, food, play, care, bed, night })[step]();
    }
    function visit() { // open the courtyard, at the step where this day was left
      if (Y || !S) return; fresh(); if (yard) { yard.stop(); yard = null; } turn++; const old = $('.rz-yard'), cv = document.createElement('canvas'); if (old) old.remove(); cv.className = 'rz-yard'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your courtyard'); $('.rz-stage').prepend(cv);
      D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); AUDIO.init(); Y = RAISE.yard(cv); PLAY = RAISE.play(Y); const p = Y.pet = Y.make(S.animal, 0); p.look = S.look; Y.setStage(p, stage()); Y.size(); veil.hidden = true; $('.rz-splash').hidden = true; $('.rz-pads').dataset.k = ''; $('.rz-stage').focus({ preventScroll: true }); AUDIO.play('menu'); enter(S.step);
    }
    function leave() { // back to the page. The step is saved already.
      turn++; clearTimeout(ui.t); shutF = back = null; veil.hidden = true; holding = null; padF = []; if (PLAY) PLAY.clear(); if (Y) Y.stop(); Y = PLAY = null; AUDIO.stop(); const cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (D.open) D.close(); if (!ends.signal.aborted && P.isConnected) { page(); const b = P.querySelector('[data-start]'); if (b) b.focus({ preventScroll: true }); }
    }
    function visitor(id, line) { const f = Y.friend = Y.make(id, -Y.half() - 70); Y.setStage(f, Math.max(1, stage())); const g = pet().album.find(a => a.animal === id); if (g) f.look = g.look; f.free = false; Y.walk(f, -70, 120).then(() => { if (Y.friend === f) { f.free = true; PLAY.voice(f); } }); return f; }
    const wave = a => { if (!a) return; Y.walk(a, -Y.half() - 90, 130).then(() => { if (Y.friend === a) Y.friend = null; if (Y.cat === a) Y.cat = null; }); };

    function morning() {
      const p = Y.pet; p.free = false; p.x = p.tx = Y.bedX(); p.flip = true; p.sleep = true; const first = S.day === 1;
      ui.say(first ? `A baby ${A().name} is asleep in your basket!` : 'Zzz…'); ui.pads([['Wake up', `<b>${first ? 'Say hello' : 'Good morning!'}</b>`, wake]]); $('.rz-pads').firstChild.classList.add('glow'); Y.on.down = q => { if (Y.near(q)) wake(); };
    }
    async function wake() {
      if (S.step !== 'morning' || !Y.pet.sleep) return; const p = Y.pet; AUDIO.play('menu'); Y.on.down = () => {}; ui.pads([], true); p.sleep = false; PLAY.joy(p, 6); ui.say(''); await wait(.5); await Y.walk(p, 0, 140); await wait(0); p.free = true; const d = S.day, gone = away; away = 0;
      if (gone) { ui.say(`You’re back! I missed you. I played in the yard, and nothing was lost.`); PLAY.joy(p, 12); await wait(3.2); }
      if (FINDS[d]) { const f = FINDS[d]; ui.say(`Look what I found for our yard: <b>${f.name}</b>!`); fx('coin'); await wait(2.6); }
      if (d === 4 || d === 8) await grow(d); if (d === 12) { fx('finish'); ui.say('Today is the day of the big race. I’m ready!'); PLAY.joy(p, 14); await wait(2.6); }
      if (d === 5) { const f = A().friends[0]; visitor(f); ui.say(`My best friend the <b>${WHO[f].name}</b> is here to play!`); await wait(2.8); }
      if (d === 6) await catAsks(); if (d === 9) await day9();
      if (d === 10) { ui.say('It’s <b>snowing</b>! Look at my feet!'); await wait(2.4); }
      if (d === 11) { await dialog(`<div class="pic"><svg viewBox="-60 -44 120 88" height="100%"><rect x="-54" y="-36" width="108" height="72" rx="6" fill="#fff6e2" stroke="${INK}" stroke-width="5"/><path d="M-54-32L0 10L54-32" fill="none" stroke="${INK}" stroke-width="5"/><circle cy="10" r="14" fill="#d8262e" stroke="${INK}" stroke-width="4"/></svg></div><h2 id="rz-card-t">A letter from the Jade Emperor!</h2><p>“Dear ${N()}, please come to my <b>Great Race</b> tomorrow. Eat well and sleep well.”</p>`, [['ok', 'We’ll be there!']]); }
      if (S && S.step === 'morning' && S.day === d) enter('food');
    }
    async function grow(d) {
      const p = Y.pet; fx('gong'); p.spin = 0; Y.burst('star', p.x, -30, 20, 170); splash(`${S.name} grew!`); PLAY.joy(p, 10); await wait(1.7); const n = d === 4 ? 1 : 2, T = TRICKS[S.animal];
      if (d === 4) { const w = dialog(`<div class="pic"><canvas></canvas></div><h2 id="rz-card-t">${N()} is bigger now</h2><p>It learned a trick: <b>${T[1]}</b>. Tap ${N()} any time to see it.</p><p>There are <b>three new breakfasts</b>, and the games have something new, too.</p>`, [['ok', 'Show me!']]); portrait(S.animal, me()); await w; PLAY.trick(); await wait(2.2); }
      else { const c = dialog(`<h2 id="rz-card-t">Nearly grown up!</h2><p>${N()} is big enough to wear something special. Pick one:</p><div class="looks">${Object.keys(LOOKS).map(k => `<button type="button" data-a="${k}"><canvas></canvas>${LOOKS[k]}</button>`).join('')}</div>`); [...card.querySelectorAll('canvas')].forEach((v, i) => face(v, S.animal, { look: Object.keys(LOOKS)[i] })); S.look = Y.pet.look = await c || 'bell'; save(); PLAY.joy(p); await wait(1); }
    }
    async function catAsks() {
      const c = Y.cat = Y.make('cat', Y.half() + 70); Y.setStage(c, 2); c.free = false; Y.pet.free = false; Y.walk(Y.pet, -50, 90); await Y.walk(c, Math.min(110, Y.half() - 70), 90); Y.pet.flip = false; Y.pet.free = true; c.flip = true; PLAY.voice(c, 1); const w = dialog(`<div class="pic"><canvas></canvas></div><h2 id="rz-card-t">Cat smells breakfast</h2><p>In the story, Cat missed the Great Race and got no year of its own. Cat looks hungry.</p>`, [['no', 'Not today', 1], ['yes', 'Share breakfast']]); portrait('cat', {}); const r = await w; S.cat = r === 'yes' ? 1 : 0; save();
      if (S.cat) { PLAY.joy(c, 8); ui.say('That was kind! Cat won’t forget it.'); fx('coin'); } else { ui.say('Cat walks away slowly.'); PLAY.voice(c, 1); wave(c); } await wait(2.2);
    }
    async function day9() {
      if (S.cat) { const c = Y.cat = Y.make('cat', Y.half() + 70); Y.setStage(c, 2); c.free = false; await Y.walk(c, 100, 120); PLAY.joy(c, 8); const id = pickOne(Object.keys(CHARMS).filter(k => !have(k)).length ? Object.keys(CHARMS).filter(k => !have(k)) : Object.keys(CHARMS)); if (S.seen.present) return; S.seen.present = 1; give(id, true); await charmCard(id, true, `<h2 id="rz-card-t">Cat brought you a present!</h2><p>“You shared your breakfast with me. This is for you.”</p>`); c.free = true; }
      else { const f = A().friends[1]; visitor(f); ui.say(`My friend the <b>${WHO[f].name}</b> came to play!`); await wait(2.6); }
    }

    function food() {
      const L = Object.keys(FOODS).filter(k => FOODS[k].day <= S.day); if (!S.wish || !L.includes(S.wish)) { S.wish = pickOne(L.filter(k => k !== S.ate)); const other = k => pickOne(L.filter(x => FOODS[x].kind === k && x !== S.wish)) || L.find(x => FOODS[x].kind === k); S.menu = Object.keys(KINDS).map(k => FOODS[S.wish].kind === k ? S.wish : other(k)); save(); }
      ui.wish = S.wish; const w = FOODS[S.wish]; ui.say(S.day < 3 ? `I’m hungry! I’m dreaming of <span class="w">${PICS.food(S.wish)}</span>` : `I’m hungry! I’d love <b>${w.wish}</b>.`);
      ui.note(S.day === 1 ? 'Each food helps in its own way.' : 'What’s for breakfast?');
      ui.pads(S.menu.map(k => [`${FOODS[k].name}, ${KINDS[FOODS[k].kind].name}`, PICS.food(k) + `<b>${FOODS[k].name}</b>` + PICS.kind(FOODS[k].kind), () => { ui.pads([], true); ui.note(FOODS[k].why); S.food = FOODS[k].kind; S.ate = k; S.tally[S.food]++; ui.say(''); PLAY.eat(k, k === S.wish, ui, mine(ok => { S.hearts.food = ok ? 1 : 0; S.wish = null; if (Y.cat) wave(Y.cat); enter('play'); })); }]));
    }
    function play() {
      const L = Object.keys(GAMES).filter(k => GAMES[k].day <= S.day), fresh = L.find(k => GAMES[k].day === S.day); ui.say(S.day === 1 ? 'Now let’s play! Do you know <b>feather kick</b>?' : S.day === 2 || S.day === 3 ? `I know a new game: <b>${GAMES[fresh].name.toLowerCase()}</b>!` : 'Let’s play! You choose.');
      ui.note(L.length > 1 ? 'Breakfast + game = <b>tonight’s charm</b>' : '');
      ui.pads(L.map(k => { const id = charmFor(S.food, GAMES[k].kind), to = have(id) ? `<span class="to"><img alt="" src="${PICS.charm(id)}"></span>` : '<span class="to">?</span>'; return [`${GAMES[k].name}, ${KINDS[GAMES[k].kind].name}, ${have(id) ? 'makes the ' + CHARMS[id].name : 'makes a charm you have not seen'}`, PICS.ui(k) + `<b>${GAMES[k].name}</b>` + PICS.kind(GAMES[k].kind) + to, () => start(k)]; }), false, 'games'); stroke();
    }
    async function start(k) {
      const g = GAMES[k], l = lv(), key = k + l; ui.pads([], true); if (!S.seen[key]) { await dialog(`<div class="pic">${PICS.ui(k)}</div><h2 id="rz-card-t">${g.name}</h2>${l && HARDER[k][l] ? `<p class="gold">${HARDER[k][l]}</p>` : ''}<p>${k === 'kick' ? g.how : '“' + g.how + '”'}</p>${g.why ? `<p class="sm">${g.why}</p>` : ''}`, [['ok', 'Play']]); S.seen[key] = 1; save(); }
      ui.say(''); if (l && k === 'kick' && !Y.friend) visitor(A().friends[S.day % 2]); AUDIO.stop(); if (k === 'kick') AUDIO.play('bamboo');
      PLAY[k](l, ui, mine(async (won, how) => { AUDIO.play('menu'); ui.pads([], true); await wait(won ? .9 : .3); let r = 'ok'; if (!won) { const w = dialog(`<div class="pic"><canvas></canvas></div><h2 id="rz-card-t">That was fun!</h2><p>You got ${how}. Try once more for a heart, or carry on with the day.</p>`, [['ok', 'Carry on', 1], ['again', 'Play again']]); portrait(S.animal, me({ blink: 'happy' })); r = await w; } if (r === 'again') return start(k); S.play = g.kind; S.tally[g.kind]++; S.hearts.play = won ? 1 : 0; hud(); if (won) { ui.note(''); ui.say(`We did it! You ${how.startsWith('found') ? how : 'got ' + how}.`); await wait(1.6); } wave(Y.friend); enter('care'); }));
    }
    function care() { const k = ['bath', 'burrs', 'hug'][(S.day - 1) % 3], C = CARE[k]; ui.say(`<b>${C.title}</b> ${C.how}`); PLAY.care(k, ui, mine(() => { S.hearts.care = 1; hud(); enter('bed'); })); }
    function bed() {
      if (S.day === 12 && !S.raced) { ui.say('It’s time. Will you cheer for me?'); ui.pads([['To the Great Race!', '<b>To the Great Race!</b>', race]]); $('.rz-pads').firstChild.classList.add('glow'); return; }
      const p = Y.pet; p.free = false; Y.walk(p, Y.bedX(), 100).then(() => { if (S && S.step === 'bed') { p.flip = true; p.mood = 'lie'; } }); ui.say('I’m sleepy. Will you read to me?'); ui.pads([['Read a bedtime page', '<b>Read a bedtime page</b>', read]]);
    }
    function story() { const a = A(), d = S.day; if (d === 11) return LATE[3]; if (d === 12) return a.end; const L = [...a.pages, ...LATE.slice(0, 3)]; return L[d > 12 ? (d * 7) % L.length : Math.min(d - 1, L.length - 1)]; }
    async function read() {
      ui.pads([], true); ui.say(''); fx('sleep'); await dialog(`<h2 id="rz-card-t">${S.day > 12 ? 'A page we love' : `The Great Race, page ${S.day}`}</h2><p class="story">${story()}</p>`, [['ok', S.day < 11 ? 'Good night' : 'Sweet dreams']], 'night'); Y.pet.mood = ''; Y.pet.sleep = true; Y.set({ tod: 'night' }); fx('sleep'); await wait(1.6);
      const id = charmFor(S.food, S.play), gold = hearts() === 3; S.done = today(); S.step = 'night'; give(id, gold); hud(); await charmCard(id, gold); enter('night');
    }
    const give = (id, gold) => { LUCK.give(id, gold, p => { p.now = S; }); S = pet().now; $('.rz-book').classList.add('new'); };
    function charmBody(id, gold) { const C = CHARMS[id]; return `<div class="recipe">${PICS.kind(C.pair[0])} + ${PICS.kind(C.pair[1])}</div><canvas class="demo" role="img" aria-label="A little scene of the charm at work"></canvas><p><b>In ${C.game}:</b> ${C.does}${gold ? ` <span class="gold">${C.gold}</span>` : ''}</p><p class="sm">${C.why}</p>`; }
    function charmCard(id, gold, head) { fx('card'); const r = dialog((head || `<div class="pic"><img alt="" src="${PICS.charm(id, gold)}"></div><h2 id="rz-card-t">${N()} made you ${CHARMS[id].a}!</h2>`) + (head ? `<p><b>${CHARMS[id].name}</b></p>` : gold ? '<p class="gold">Three hearts today, so this one is golden!</p>' : '') + charmBody(id, gold), [['ok', 'Put it in my book']]); PICS.show($('.rz-card .demo'), id, S.animal); return r; }
    function night() {
      const p = Y.pet, id = charmFor(S.food, S.play), any = LUCK.left(id)[0] + LUCK.left(id)[1]; p.free = false; p.x = p.tx = Y.bedX(); p.flip = true; p.sleep = true; Y.friend = null; ui.say(''); ui.note(`<b>${N()} is fast asleep.</b><br>Come back tomorrow for day ${S.day + 1}.`);
      const go = [any && CLASSLINK.ok(gameLink(id).slice(1)) && [`Play ${CHARMS[id].game}`, `<img alt="" src="${PICS.charm(id, LUCK.left(id)[1] > 0)}"><b>Play ${CHARMS[id].game}</b>`, () => { leave(); location.hash = gameLink(id); }], ['Good luck charms', `<img alt="" src="${PICS.charm('knot')}"><b>Good luck charms</b>`, book], S.raced && ['Raise another animal', PICS.heart(true) + '<b>Raise another animal</b>', () => { leave(); page(true); }]].filter(Boolean); ui.pads(go, false, 'links');
    }
    function fresh() { // has a new day come? A clock that was set back counts from today.
      const t = today(); if (S.done > t) { S.done = t; save(); } if (S.step !== 'night' || t <= S.done) return false; const gap = t - S.done; Object.assign(S, { day: S.day + 1, step: 'morning', hearts: { food: 0, play: 0, care: 0 }, food: null, play: null, wish: null, menu: null }); away = gap > 2 ? gap : 0; save(); return true;
    }
    function check() { if (!S || !veil.hidden || !fresh()) return; if (Y) { Y.setStage(Y.pet, stage()); Y.friend = Y.cat = null; enter('morning'); } else page(); }
    const tick = setInterval(check, 20000); listen(document, 'visibilitychange', () => { if (document.hidden) AUDIO.stop(); else { if (Y) AUDIO.play('menu'); check(); } });
    // Stroke or tap the animal any time nothing else is going on.
    function stroke() { let lastT = 0; Y.on.down = q => { const p = Y.pet; if (Y.near(q)) { AUDIO.init(); if (stage() && !PLAY.trick.busy) PLAY.trick(); else if (!stage()) PLAY.joy(p, 4); } else if (Y.near(q, Y.friend)) PLAY.joy(Y.friend, 4); }; Y.on.move = q => { if (Y.near(q) && performance.now() - lastT > 220) { lastT = performance.now(); Y.pet.happy = 1; Y.burst('heart', q.x, q.y, 1, 30); } }; }

    // ---- day 12
    async function race() {
      ui.pads([], true); ui.say(''); const p = Y.pet, g = A().friends, h = Y.half(), F = -h + 30; AUDIO.play('palace'); PLAY.clear(); Y.set({ tod: 'noon' }); p.free = false; p.mood = 'game'; const small = Math.min(1, Y.W / 620); p.size *= small; Y.walk(p, F + 6, 240); Y.friend = Y.make(g[0], -h - 60); Y.cat = Y.make(g[1], -h - 80); for (const a of [Y.friend, Y.cat]) { Y.setStage(a, 2); a.size *= small; a.free = false; } await Promise.all([Y.walk(p, F + 6, 240), Y.walk(Y.friend, F + 26, 200), Y.walk(Y.cat, F - 6, 200)]); for (const a of [p, Y.friend, Y.cat]) a.flip = false;
      const fin = h - 70; let cut = false; Y.over = { clear: 1, back(c) { PICS.path(c, `M${fin} 0v-128M${fin + 46} 26v-134`, null, 11); PICS.path(c, `M${fin} 0v-128M${fin + 46} 26v-134`, null, 6, '#ffc93a'); PICS.path(c, `M${fin - 8}-128l62 20v-26l-62-20z`, '#e8323a', 4); }, front(c) { if (!cut) PICS.path(c, `M${fin} -30L${fin + 46} -14`, null, 9, '#e8323a'); } };
      for (const t of ['3', '2', '1']) { splash(t, .7); fx('beep'); await wait(.75); } splash('Go!', .8); fx('go'); Y.walk(Y.friend, fin - 75, 150 + Math.random() * 20); Y.walk(Y.cat, fin - 130, 145); const run = Y.walk(p, fin + 24, 185); Y.jump(p, 330); setTimeout(() => Y.jump(p, 380), 700); await run; cut = true; fx('finish'); fx('cheer'); for (let i = 0; i < 4; i++) Y.burst(['star', 'petal'][i % 2], fin - i * 60, -120, 16, 200); p.x = p.tx = fin + 20; splash(`${S.name} made it!`, 3.4); PLAY.joy(p, 14); await wait(3.2);
      S.raced = 1; const T = Object.entries(S.tally).sort((a, b) => b[1] - a[1]), nat = T[0][1] > T[1][1] * 1.8 ? 'very ' + KINDS[T[0][0]].word : `${KINDS[T[0][0]].word} and ${KINDS[T[1][0]].word}`; save(p => { if (!p.album.some(a => a.uid === S.uid)) p.album.push({ uid: S.uid, animal: S.animal, name: S.name, look: S.look }); }); PLAY.clear(); AUDIO.play('menu');
      const w = dialog(`<div class="pic"><canvas></canvas></div><h2 id="rz-card-t">${N()} is all grown up!</h2><p>You raised a <b>${nat}</b> ${A().name}. The breakfasts and games you chose made it that way.</p><p>All twelve flowers are open on your plum tree.</p>`, [['ok', 'Take ' + N() + ' home']]); portrait(S.animal, me()); await w; Y.friend = Y.cat = null; Y.setStage(p, stage()); enter('bed');
    }

    // ---- books
    $('.rz-treeb').onclick = async () => { const n = Math.min(12, S.day), w = dialog(`<div class="pic tall"><canvas width="400" height="440"></canvas></div><h2 id="rz-card-t">${n} of 12 flowers</h2><p>One flower opens for every day you two spend together. If you miss a day, the tree just waits for you.</p><p class="sm">Long ago in China, people counted the winter days on a picture of plum blossoms. Each day they painted one petal red, 81 in all, until spring came.</p>${sources()}`, [['ok', 'Close']]); const c = $('.rz-card .pic canvas').getContext('2d'); c.lineCap = c.lineJoin = 'round'; Y.tree(c, 205, 432, 1.9, n, 1); await w; };
    const sources = () => `<details><summary>Where this comes from</summary>${SOURCES.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</details>`;
    async function book() {
      $('.rz-book').classList.remove('new'); for (;;) {
        const all = Object.keys(CHARMS), album = pet().album, w = dialog(`<h2 id="rz-card-t">Good luck charms: ${all.filter(have).length} of 6</h2><p class="sm">Breakfast + game = tonight’s charm. Each one helps you in another game, and is only used up when it helps.</p><div class="charms">${all.map(k => { const C = CHARMS[k], b = LUCK.left(k); return have(k) ? `<button type="button" data-a="${k}"${b[0] + b[1] ? '' : ' class="none"'}><span class="ct">${b[0] + b[1]}</span><img alt="" src="${PICS.charm(k, b[1] > 0)}">${C.name}</button>` : `<button type="button" class="no" data-a="?${k}" aria-label="Not found yet: ${KINDS[C.pair[0]].name} and something else"><span class="q">?</span><span>${PICS.kind(C.pair[0])}</span><span>+ ?</span></button>`; }).join('')}</div>${album.length ? `<h3>Grown up</h3><div class="album">${album.map(a => `<div><canvas></canvas><span>${esc(a.name)}</span></div>`).join('')}</div>` : ''}`, [['x', 'Close']]);
        [...card.querySelectorAll('.album canvas')].forEach((v, i) => face(v, album[i].animal, { look: album[i].look })); const a = await w; if (!a || a === 'x') return; if (a[0] === '?') continue;
        const b = LUCK.left(a), v = dialog(`<h2 id="rz-card-t">${CHARMS[a].name}</h2>${charmBody(a, b[1] > 0 || !b[0])}<p class="sm">${b[0] || b[1] ? `You have ${b[0] + b[1]}.${b[1] ? ` Golden: ${b[1]}.` : ''}` : 'You have used them all. Make another one!'}</p><p><a class="btn ghost" href="${gameLink(a)}">Play ${CHARMS[a].game}</a></p>`, [['ok', 'Back']]); PICS.show($('.rz-card .demo'), a, S.animal); if (await v === null) return;
      }
    }
    $('.rz-book').onclick = book;

    // ---- the page: the animal in its yard, or the twelve to choose from
    let yard = null, who = null;
    function page(pick) {
      if (yard) { yard.stop(); yard = null; } S = pet().now || null; if (S) fresh(); if (!S || pick) return choose(); const n = N(), up = S.raced, i = KEEP.PET.STEPS.indexOf(S.step), L = Object.keys(CHARMS).filter(k => LUCK.left(k)[0] + LUCK.left(k)[1]);
      P.className = 'rz-m'; P.innerHTML = `<div class="rz-pic"><canvas role="img" aria-label="Your courtyard"></canvas></div><div class="rz-panel"><p class="rz-lead">${n}, day ${S.day}</p><p class="rz-now">${i === 5 ? `${n} is fast asleep. Come back tomorrow for day ${S.day + 1}.` : i ? `${n} is waiting for you to finish the day.` : `A new day! ${n} is waiting for you.`}</p><button class="btn rz-go" type="button" data-start>Visit ${n}</button>` +
        (L.length ? `<p class="rz-mine">${L.map(k => `<a href="${gameLink(k)}" aria-label="${CHARMS[k].name}: play ${CHARMS[k].game}"><img alt="" src="${PICS.charm(k, LUCK.left(k)[1] > 0)}"><span>${CHARMS[k].game}</span></a>`).join('')}</p>` : '<p class="small">Breakfast, one game, some care and a bedtime page. Then it makes you a good luck charm for another game.</p>') + `<button class="btn ghost rz-new" type="button">${up ? 'Raise another animal' : 'Start again with a new baby'}</button></div>`;
      yard = RAISE.yard(P.querySelector('canvas')); const p = yard.pet = yard.make(S.animal, 0); p.look = S.look; yard.setStage(p, stage()); if (i === 5 || !i) { p.free = false; p.x = p.tx = yard.bedX(); p.flip = p.sleep = true; } yard.set({ day: S.day, snow: S.day === 10, tod: TIME[S.step] }); yard.size(); if (p.sleep) p.x = p.tx = yard.bedX();
      P.querySelector('[data-start]').onclick = visit; P.querySelector('.rz-new').onclick = () => { page(true); P.querySelector('[aria-checked=true]').focus({ preventScroll: true }); M.show(P); };
    }
    function choose() {
      P.className = 'rz-m rz-choose'; const old = S;
      P.innerHTML = `<div class="rz-panel"><p class="rz-lead" id="rz-pick">Who will you look after?</p><p class="small">${old ? old.raced ? `${N()} is grown up and stays in your book.` : `${N()} will make room for the new baby. Your charms stay.` : 'Look after it a little each day. It grows up in twelve days, and every night it makes a good luck charm for another game.'}</p><div class="rz-animals" role="radiogroup" aria-labelledby="rz-pick">${KIDS.map(k => `<button type="button" role="radio" aria-checked="false" data-k="${k}"><canvas aria-hidden="true"></canvas>${WHO[k].name}</button>`).join('')}</div>` +
        `<div class="rz-nm"><label for="rz-nick">Its name</label><input id="rz-nick" maxlength="12" autocomplete="off" spellcheck="false"><button class="btn ghost rz-dice" type="button">Another name</button></div><div class="rz-row"><button class="btn rz-go" type="button" data-start>Bring it home</button>${old ? `<button class="btn ghost rz-keep" type="button">Back to ${N()}</button>` : ''}</div></div>`;
      const Q = s => P.querySelector(s), box = Q('#rz-nick'), T = n => L10N.T(n), nick = () => { box.value = T(pickOne(NAMES[who].filter(n => T(n) !== box.value))); };
      const set = k => { who = k; for (const b of Q('.rz-animals').children) { const on = b.dataset.k === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } nick(); };
      for (const b of Q('.rz-animals').children) { const k = b.dataset.k; face(b.firstChild, k, { young: 1 }, k === 'dragon' || k === 'snake' ? .95 : .82); b.onclick = () => { AUDIO.init(); set(k); fx('pop'); }; }
      Q('.rz-animals').onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); set(KIDS[(KIDS.indexOf(who) + d + 12) % 12]); Q('[aria-checked=true]').focus(); } };
      set(KIDS.includes(M.as) ? M.as : pickOne(KIDS)); Q('.rz-dice').onclick = nick; if (old) Q('.rz-keep').onclick = () => page();
      // A name from the list is kept as its place in the list, so it can follow the language, and a save link.
      Q('[data-start]').onclick = () => { const v = box.value.trim().slice(0, 12), name = NAMES[who].find(n => T(n) === v) || v || NAMES[who][0]; box.blur(); away = 0;
        S = { uid: Math.max(Date.now(), old ? old.uid + 1 : 0), animal: who, name, day: 1, step: 'morning', done: today(), hearts: {}, tally: {}, seen: {} }; save(); visit(); };
    }
    page(); setTimeout(() => P.isConnected && !D.open && M.show(P), 120);
    return { root, WHO, visit, leave, enter, check, press, ui, get S() { return S; }, get Y() { return Y; }, get PLAY() { return PLAY; }, get pads() { return padF; }, stop() { ends.abort(); clearInterval(tick); leave(); if (yard) yard.stop(); yard = null; } };
  }

  M.add({ id: 'raise', group: 'more', name: 'Raise a zodiac animal', han: '养生肖', from: 'The twelve animals', pic: 'rabbit',
    blurb: 'Bring a baby animal home. Feed it, play with it and read to it a little each day, and it makes good luck charms for your other games.',
    about: ['Long ago in China, people counted the winter days on a picture of plum blossoms. Each day they painted one petal red, 81 in all, until spring came. Your plum tree opens one flower a day.', 'The breakfasts are New Year foods, and each one is a wish: long noodles for a long life, dumplings that look like gold ingots for wealth.', 'Jianzi, the feather game, is a very old Chinese game. You can use anything but your hands.', 'Bats, fish, red knots and the upside-down fu are lucky because of how their names sound, or how they are made.'],
    ours: 'What each charm does in another game is our own idea, and so is the cat who comes for breakfast. A day here is a real day, and the animal waits for you if you miss one. A name that you type stays on this device: it is never put in a save link.', src: SOURCES }, raise);
})();
