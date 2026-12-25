// Special races: the zodiac cup (four races, points and a trophy), a chase with Nian, and one challenge a week.
// Each is a custom race with something extra: T.event says which one it is, and end() draws its result. What can be won is in AWARDS;
// js/keep.js only ever keeps those.
const EVENTS = (() => {
  let H = null, cup = null; const $ = s => document.querySelector(s), esc = s => H.esc(s);
  // ---- the cups. Every race is one or two places and its weather.
  const CUPS = [
    { id: 'bamboo', name: 'Bamboo cup', d: 'Hills, hot springs and rooftops. A good first cup.', races: [[['bamboo', 'cn-danxia']], [['jp-beppu']], [['terraces', 'cn-mingsha'], 'rain'], [['cn-zigong']]] },
    { id: 'jade', name: 'Jade cup', d: 'A dark cave, an icy city, a bay with tides and a mountain.', races: [[['cn-ludi']], [['cn-harbin'], 'snow'], [['vn-halong']], [['cn-huashan']]] },
    { id: 'dragon', name: 'Dragon cup', d: 'Falling pillars, a storm, a city by moonlight, and the Dragon King\u2019s palace.', races: [[['cn-zhangjiajie'], 'fog'], [['mn-storm']], [['time-shanghai'], 'night'], [['sea-palace']]] }
  ];
  const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0]; // for first place, second place and so on
  // ---- the weekly challenge: one rule a week, in turn, the same for everyone
  const RULES = [
    { id: 'nosprint', name: 'No sprinting', d: 'The sprint button is asleep this week.', goal: 'Finish in the top three', rule: { noSprint: true }, mode: 'hard', won: r => r.place <= 3 },
    { id: 'gifts', name: 'Gift hunter', d: 'Never mind the others: this week the gifts count.', goal: 'Miss no more than two gifts and cards', pool: ['terraces', 'bamboo', 'wall', 'cn-danxia', 'cn-mingsha'], won: r => r.nItems - r.got <= 2 },
    { id: 'back', name: 'From the back', d: 'Everybody else starts a long way ahead of you.', goal: 'Finish in the top three', back: 480, mode: 'hard', won: r => r.place <= 3 },
    { id: 'careful', name: 'Careful feet', d: 'Look well ahead, and jump in good time.', goal: 'Bump into things no more than twice', pool: ['terraces', 'bamboo', 'wall', 'cn-danxia', 'cn-mingsha', 'cn-harbin'], won: r => r.bumps <= 2 },
    { id: 'moon', name: 'By moonlight', d: 'It is night, and clouds keep covering the moon.', goal: 'Finish in the top three', sky: 'night', mode: 'hard', won: r => r.place <= 3 },
    { id: 'nopower', name: 'No special moves', d: 'The yellow button is asleep this week.', goal: 'Finish in the top three', rule: { noPower: true }, mode: 'hard', won: r => r.place <= 3 },
    { id: 'jumps', name: 'Ten jumps', d: 'You have only ten jumps. Save them for what matters.', goal: 'Finish in the top five', pool: ['terraces', 'bamboo', 'wall'], rule: { jumps: 10 }, mode: 'hard', won: r => r.place <= 5 },
    { id: 'mirror', name: 'The wrong way round', d: 'You race from right to left, and the rivals are tough.', goal: 'Finish in the top five', flip: true, mode: 'hard', won: r => r.place <= 5 }
  ];
  const AWARDS = [...CUPS.map(c => ({ id: 'cup:' + c.id, set: 'cups', name: c.name, how: 'Finish the ' + c.name + ' in the top three' })), { id: 'nian:scared', set: 'cups', name: 'Nian scared away', how: 'Frighten Nian with firecrackers' }, ...RULES.map(r => ({ id: 'week:' + r.id, set: 'week', name: r.name, how: 'Win this weekly challenge' }))];
  const award = id => { const p = H.prog(); return p.awards[id] || 0; };
  const give = (id, v = 1) => { const p = H.prog(), was = p.awards[id] || 0; if (!was || v < was) { p.awards[id] = v; return true; } return false; };
  const placeOf = id => CUSTOM.placeById(id), nameOf = id => placeOf(id).name;

  // ---- setting up
  const ids = () => TELLINGS[0].data.animals.map(a => a.id);
  function field(who, rnd = Math.random) { const L = ids().filter(id => id !== who), out = []; while (out.length < 11 && L.length) out.push(L.splice(rnd() * L.length | 0, 1)[0]); return out; }
  const make = (o, more) => Object.assign(CUSTOM.build(Object.assign({ course: 'cn', remix: 'pick', twist: 'none' }, o)), more);
  const trophy = (n, size = 64) => { const col = { 1: ['#f7c62f', '#c98a10'], 2: ['#d5dde6', '#8b98a8'], 3: ['#dd9a5c', '#9a5a26'] }[n]; if (!col) return ''; return '<svg class="trophy" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" role="img" aria-label="' + ['', 'Gold trophy', 'Silver trophy', 'Bronze trophy'][n] + '"><g fill="' + col[0] + '" stroke="#2a1712" stroke-width="2.6" stroke-linejoin="round"><path d="M16 14H6c0 13 5 19 14 20M48 14h10c0 13-5 19-14 20" fill="none" stroke="' + col[1] + '" stroke-width="5"/><path d="M15 8h34c0 20-5 32-17 32S15 28 15 8z"/><path d="M28 40h8v8h-8z"/><path d="M19 48h26v8H19z" fill="' + col[1] + '"/></g><path d="M22 13c0 10 1 15 4 19" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/></svg>'; };
  const open = html => { H.away(); $('#ov').innerHTML = '<div class="book wide ev">' + '<button class="x" id="ov-x" type="button" aria-label="Close and go back to the animals">\u00d7</button>' + html + '</div>'; $('#ov').hidden = false; H.newCard(); H.paint($('#ov')); H.scenes($('#ov')); $('#ov-x').onclick = () => { cup = null; H.leave(); }; };
  const whoRow = (who, again) => { setTimeout(() => { const b = $('#ev-who'); if (b) b.onclick = () => { H.other(); again(); const n = $('#ev-who'); if (n) n.focus(); }; }, 0); return '<p class="q-who">' + H.pc(who.id) + '<span>You race as the <b>' + esc(who.name) + '</b>.</span> <button type="button" class="btn ghost sm-btn" id="ev-who">Another animal</button></p>'; };
  const scene = id => { const r = placeOf(id); return '<canvas data-scene="' + r.id + '" data-bg="' + (r.bg || r.id) + '" data-mech="' + (r.mech || r.id) + '" data-a="" aria-hidden="true"></canvas>'; };
  const skyName = k => k && k !== 'none' ? ' <span class="ev-sky">' + esc(CUSTOM.SKIES[k].name) + '</span>' : '';

  // ---- the cup
  function openCup() {
    cup = null; const who = H.who();
    open('<h2>Zodiac cup</h2><p>Four races in a row, always against the same eleven animals. First place is worth 15 points, second 12, third 10, and so on. The most points at the end win the trophy!</p>' + whoRow(who, openCup) + '<div class="cups">' +
      CUPS.map(c => '<button type="button" class="cupb" data-cup="' + c.id + '"><span class="cup-t">' + (trophy(award('cup:' + c.id), 40) || '<i aria-hidden="true">\u2606</i>') + '</span><b>' + esc(c.name) + '</b><span>' + esc(c.d) + '</span><span class="cup-s" aria-hidden="true">' + c.races.map(([st]) => scene(st[0])).join('') + '</span></button>').join('') + '</div><p class="small">The difficulty is the one you chose on the Play page. Legendary counts as Normal here.</p>');
    $('#ov').querySelectorAll('[data-cup]').forEach(b => b.onclick = () => startCup(b.dataset.cup, who.id)); $('#ov [data-cup]').focus();
  }
  function startCup(id, who) { const c = CUPS.find(c => c.id === id); cup = { c, who, n: 0, rivals: field(who), pts: {}, mode: H.mode() }; for (const a of [who, ...cup.rivals]) cup.pts[a] = 0; nextRace(); }
  function nextRace() {
    const [stages, sky] = cup.c.races[cup.n]; H.start(make({ player: cup.who, rivals: cup.rivals, stages, title: cup.c.name }, { event: 'cup', sky: sky || 'none' }), cup.who, cup.mode);
  }
  const table = (last, got) => { const L = Object.keys(cup.pts).sort((a, b) => cup.pts[b] - cup.pts[a] || last.indexOf(a) - last.indexOf(b)); return { L, html: '<ol class="rank cup-rank">' + L.map(id => '<li' + (id === cup.who ? ' class="you"' : '') + '><b>' + esc(H.name(id)) + '</b>' + (id === cup.who ? ' (you)' : '') + '<span>' + (got[id] ? '<small>+' + got[id] + '</small> ' : '') + cup.pts[id] + '</span></li>').join('') + '</ol>' }; };
  function endCup(r, kept) {
    const order = r.all.filter(e => !e.asleep).map(e => e.id), got = {}; order.forEach((id, i) => { got[id] = POINTS[i] || 0; if (id in cup.pts) cup.pts[id] += got[id]; }); cup.n++;
    const { L, html } = table(order, got), place = L.indexOf(cup.who) + 1, done = cup.n === cup.c.races.length, ord = GAME.ord; let head;
    if (done) { const better = place <= 3 && give('cup:' + cup.c.id, place); H.save(); head = '<p class="kicker">' + esc(cup.c.name) + '</p>' + trophy(place, 110) + '<h2>' + (place === 1 ? 'You won the cup!' : 'You came ' + ord(place) + ' in the cup!') + '</h2><p>' + (place > 3 ? 'The top three win a trophy. Try again!' : better ? 'Your trophy is in your <a href="#stickers">sticker book</a>.' : 'You already have a trophy as good as this one.') + '</p>'; }
    else { const [st, sky] = cup.c.races[cup.n]; head = '<p class="kicker">' + esc(cup.c.name) + '</p><h2>You came ' + ord(r.place) + '!</h2><p>That is <b>' + got[cup.who] + '</b> points. You are ' + ord(place) + ' in the cup.</p><p class="ev-next"><span>Next race:</span> <b>' + esc(nameOf(st[st.length - 1])) + '</b>' + skyName(sky) + '</p>' + scene(st[st.length - 1]); }
    open('<div class="two-t"><div>' + head + kept + '<p class="row">' + (done ? '<button class="btn" id="ev-go">Race this cup again</button> <button class="btn ghost" id="ev-more">Choose another cup</button>' : '<button class="btn big" id="ev-go">Race ' + (cup.n + 1) + ' of 4</button>') + '</p></div><div><h3>Points</h3>' + html + '</div></div>');
    const c = cup; $('#ev-go').onclick = () => done ? startCup(c.c.id, c.who) : nextRace(); if (done) $('#ev-more').onclick = openCup; $('#ev-go').focus();
  }

  // ---- the weekly challenge. A new one every Monday, by the date on this device.
  const DAY = 864e5, weekNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY + 3) / 7); // 1 January 1970 was a Thursday
  function week(d = new Date()) {
    const n = weekNo(d), W = RULES[n % RULES.length], rnd = CUSTOM.seeded(n * 97 + 5), pool = (W.pool || [...CUSTOM.PLACES, ...CUSTOM.WILDS, ...CUSTOM.ERAS].filter(r => !['sea-palace', 'vn-halong'].includes(r.id)).map(r => r.id)).slice(), stages = []; for (let i = 0; i < 2; i++) stages.push(pool.splice(rnd() * pool.length | 0, 1)[0]);
    return { n, W, stages, left: 7 - ((Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) + 3) % 7) };
  }
  function openWeek() {
    const w = week(), who = H.who(), has = award('week:' + w.W.id);
    open('<p class="kicker">This week\u2019s challenge</p><h2>' + esc(w.W.name) + '</h2><p class="lead">' + esc(w.W.d) + '</p><p><b>To win the sticker:</b> <span>' + esc(w.W.goal) + '</span>.</p><div class="ev-two">' + w.stages.map(id => '<figure>' + scene(id) + '<figcaption>' + esc(nameOf(id)) + '</figcaption></figure>').join('') + '</div>' + whoRow(who, openWeek) +
      '<p class="row"><button class="btn big" id="ev-go">Start the challenge</button></p><p class="small">' + (has ? 'You already have this sticker. ' : '') + (w.left === 1 ? 'Last day! A new challenge comes tomorrow.' : 'A new challenge comes in ' + w.left + ' days.') + '</p>');
    $('#ev-go').onclick = () => startWeek(w, who.id); $('#ev-go').focus();
  }
  function startWeek(w, who) { const W = w.W; H.start(make({ player: who, rivals: field(who, CUSTOM.seeded(w.n)), stages: w.stages, title: W.name, rng: CUSTOM.seeded(w.n + 1) }, { event: 'week', week: w, seed: w.n * 31 + 7, rule: W.rule, back: W.back, flip: W.flip, sky: W.sky || 'none' }), who, W.mode || 'normal'); }
  function endWeek(r, kept) {
    const w = TELL.T.week, ok = w.W.won(r), fresh = ok && give('week:' + w.W.id); H.save(); const how = { gifts: 'Gifts and cards: ' + r.got + ' of ' + r.nItems, careful: 'Bumps: ' + r.bumps, jumps: 'Jumps: ' + r.hops }[w.W.id];
    open('<p class="kicker">' + esc(w.W.name) + '</p>' + H.pc(r.id, 'mid') + '<h2>' + (ok ? 'Challenge won!' : 'Not this time') + '</h2><p>You came ' + GAME.ord(r.place) + '.' + (how ? ' ' + how + '.' : '') + '</p><p>' + (fresh ? 'New sticker for your <a href="#stickers">sticker book</a>!' : ok ? 'You already have this sticker.' : '<b>To win the sticker:</b> <span>' + esc(w.W.goal) + '</span>.') + '</p>' + kept + '<p class="row"><button class="btn" id="ev-go">Race again</button> <button class="btn ghost" id="ev-more">Choose another animal</button></p>');
    $('#ev-go').onclick = () => startWeek(w, r.id); $('#ev-more').onclick = openWeek; $('#ev-go').focus();
  }

  // ---- the chase with Nian
  function openNian() {
    const who = H.who();
    open('<h2>Scare off Nian!</h2><canvas class="ev-nian" data-ev="nian" width="640" height="220" aria-hidden="true"></canvas><p>An old story says that on the last night of the year a beast called Nian (\u5e74) comes looking for food. It is afraid of three things: the colour red, bright light and loud noise. That is why there are red papers on the doors and firecrackers in the street.</p>' +
      '<ul class="ev-how"><li>Nian runs after you. Pick up the firecrackers on the way.</li><li>Let it come close, then throw one with the yellow button (E).</li><li>When Nian roars, jump over the roar.</li><li>If it catches you three times, the chase is over.</li></ul>' + whoRow(who, openNian) + '<p class="row"><button class="btn big" id="ev-go">Run!</button></p><p class="small">Real firecrackers are dangerous, and only for grown-ups. These ones are only in the game.</p>');
    $('#ev-go').onclick = () => startNian(who.id); $('#ev-go').focus();
  }
  const startNian = who => H.start(make({ player: who, rivals: [], stages: ['bamboo', 'terraces', 'wall'], title: 'Scare off Nian!' }, { event: 'nian', nian: true, sky: 'none' }), who, H.mode());
  function endNian(r, kept) {
    const fresh = r.scared && give('nian:scared'); H.save();
    open('<canvas class="ev-nian" data-ev="' + (r.scared ? 'nian-off' : 'nian') + '" width="640" height="220" aria-hidden="true"></canvas><h2>' + (r.scared ? 'You scared Nian away!' : r.caught ? 'Nian caught you!' : 'Home safe!') + '</h2><p>' + (r.scared ? 'Nian runs back to the mountains, and the whole village cheers. People still say \u8fc7\u5e74 (gu\u00f2 ni\u00e1n) for celebrating the New Year: getting past Nian!' : r.caught ? 'You hide indoors until morning, behind the red paper on the door. Let Nian come close, and throw your firecrackers.' : 'You reached the village gate, but Nian is still out there. Throw more firecrackers next time.') + '</p>' + (fresh ? '<p class="unlock">New sticker for your <a href="#stickers">sticker book</a>!</p>' : '') + kept + '<p class="row"><button class="btn" id="ev-go">Run again</button> <button class="btn ghost" id="ev-more">Choose another animal</button></p>');
    $('#ev-go').onclick = () => startNian(r.id); $('#ev-more').onclick = openNian; $('#ev-go').focus();
  }

  // ---- the end of any special race
  function end(r) { const kept = H.cards(r.cards), k = TELL.T.event; if (k === 'cup' && cup) return endCup(r, kept); if (k === 'week') return endWeek(r, kept); if (k === 'nian') return endNian(r, kept); if (k === 'level') return BUILDER.end(r); H.leave(); }
  // The small pictures on the buttons.
  function paint(root) { root.querySelectorAll('canvas[data-ev]').forEach(cv => { const c = cv.getContext('2d'), w = cv.width, h = cv.height, k = h / 200; c.setTransform(1, 0, 0, 1, 0, 0); SCENE.sky(c, w, 'wall', 'wall', 0); c.fillStyle = 'rgba(30,24,80,.72)'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(w * .86, h * .2, h * .09, 0, 7); c.fill(); c.fillStyle = '#e8eef6'; c.fillRect(0, h * .86, w, h); c.setTransform(k, 0, 0, k, 0, h * .9 - 300 * k); const off = cv.dataset.ev === 'nian-off', m = w / k;
    NIAN.beast(c, off ? m * .24 : m * .3, 300, 1, { run: 1, back: off, scared: off, roar: !off }); NIAN.cracker(c, m * (off ? .5 : .62), 236, 1, 1.7); PLUSH.draw(c, 'rat', m * .8, 300, 1, { key: 'ev', run: !off }); }); }
  const tiles = () => { const w = week(); return [['ev:cup', scene('cn-danxia'), 'Zodiac cup'], ['ev:nian', '<canvas data-ev="nian" width="320" height="104" aria-hidden="true"></canvas>', 'Scare off Nian!'], ['ev:week', scene(w.stages[0]), 'This week: ' + w.W.name], ['ev:level', scene('cn-zhangjiajie'), 'Build your own level']]; };
  const go = k => ({ cup: openCup, week: openWeek, nian: openNian, level: () => { location.hash = 'build'; } })[k]();
  const show = open; return { show, CUPS, RULES, AWARDS, POINTS, init: h => { H = h; }, go, end, tiles, paint, week, trophy, award, get cup() { return cup; } };
})();
