// Mini-games from New Year traditions: Yunnori (Korea), Shagai (Mongolia), lantern riddles and the
// lion dance (China), and a New Year kitchen (five dishes). Best results are kept on this device only.
const MINI = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const RM = () => A11Y.calm();
  const TOUCH = () => matchMedia('(hover:none) and (pointer:coarse)').matches; // no keyboard: leave the keys out of what we say
  const data = KEEP.box.mini.v; // cleaned, and shared with other open tabs (js/keep.js)
  let hook = null, cur = null;
  const keep = () => { KEEP.box.mini.save(); hook && hook(); };
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAMES = { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', goat: 'Goat', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' };
  // small pictures of the plush animals, for game pieces
  const PIC = {}, PIC_IS = {}; // PIC_IS: 'art' (painted), 'drawn', or 'wait' while the painted art loads
  function pic(id) {
    if (id === 'lion') {
      if (PIC.lion) return PIC.lion;
      try { const cv = document.createElement('canvas'); cv.width = cv.height = 96; drawPlushLionPortrait(cv); PIC.lion = cv.toDataURL(); } catch (e) { PIC.lion = ''; }
      return PIC.lion;
    }
    const art = typeof ASSETS !== 'undefined' && !!ASSETS.sprite(id);
    if (PIC[id] && (PIC_IS[id] === 'art' || (PIC_IS[id] === 'drawn' && !art))) return PIC[id];
    try {
      const cv = document.createElement('canvas'); cv.width = cv.height = 96; PLUSH.portrait(cv, id); const wait = cv.hasAttribute('data-wait');
      PIC[id] = wait ? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" id="' + id + '" width="96" height="96"/>') : cv.toDataURL(); // still loading: an empty picture, one for each animal
      PIC_IS[id] = wait ? 'wait' : art ? 'art' : 'drawn';
    } catch (e) { PIC[id] = ''; }
    return PIC[id];
  }
  // Pictures made before the painted art arrived are swapped for the new ones on the page.
  addEventListener('assets:ready', () => { for (const id of Object.keys(PIC_IS)) if (PIC_IS[id] !== 'art') { const old = PIC[id], now = pic(id); if (now === old) continue;
    document.querySelectorAll('img').forEach(i => { if (i.src === old) i.src = now; }); document.querySelectorAll('svg image').forEach(i => { if (i.getAttribute('href') === old) i.setAttribute('href', now); }); } });

  // ---- sound: drums, cymbals, gong and clicks, made live in the browser
  let AC = null, OUT = null, NB = null;
  function snd() {
    if (typeof AUDIO !== 'undefined' && AUDIO.muted) return null;
    if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); OUT = AC.createGain(); OUT.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    OUT.gain.value = .7 * A11Y.get('fx') / 100; if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); }
  function noise(a, t, type, f, q, peak, dec) { const s = a.createBufferSource(); s.buffer = NB; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = a.createGain(); env(g, t, .002, peak, dec); s.connect(fl); fl.connect(g); g.connect(OUT); s.start(t); s.stop(t + dec + .05); }
  function tone(a, t, type, f0, f1, peak, dec) { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dec * .6); const g = a.createGain(); env(g, t, .004, peak, dec); o.connect(g); g.connect(OUT); o.start(t); o.stop(t + dec + .05); }
  function hit(kind, v = 1) {
    A11Y.heard(kind); const a = snd(); if (!a) return; const t = a.currentTime + .005;
    if (kind === 'drum') { tone(a, t, 'sine', 170, 52, .9 * v, .42); noise(a, t, 'lowpass', 900, .7, .35 * v, .12); }
    else if (kind === 'cym') { noise(a, t, 'highpass', 5200, .6, .32 * v, .5); noise(a, t, 'bandpass', 8200, 2, .18 * v, .28); }
    else if (kind === 'gong') { [[1, .5], [2.02, .2], [2.76, .14], [3.9, .08]].forEach(([m, p]) => tone(a, t, 'sine', 92 * m, 0, p * v, 2.2)); noise(a, t, 'lowpass', 400, .5, .12 * v, .3); }
    else if (kind === 'click') { tone(a, t, 'triangle', 1100, 700, .25 * v, .06); noise(a, t, 'bandpass', 2400, 3, .2 * v, .05); }
    else if (kind === 'sticks') { for (let i = 0; i < 4; i++) { tone(a, t + i * .045 + Math.random() * .02, 'triangle', 900 + rnd(500), 500, .18, .07); } }
    else if (kind === 'chime') { tone(a, t, 'sine', 880, 0, .22, .7); tone(a, t + .08, 'sine', 1320, 0, .16, .8); }
    else if (kind === 'low') { tone(a, t, 'sine', 220, 160, .2, .25); }
    else if (kind === 'tick') { tone(a, t, 'square', 1500, 0, .06, .04); }
  }

  // ---- the games list
  const GAMES = [
    { id: 'yut', name: 'Yunnori', han: '윷놀이', from: 'Korea · played at Seollal', pic: 'horse',
      blurb: 'Throw four sticks, race four pieces round the board, take the shortcuts and send the other side home.',
      about: ['Yunnori (also written yutnori) is a board game Korean families play at Seollal, the Lunar New Year. Two people or two teams throw four wooden sticks, flat on one side and round on the other.',
        'The way the sticks land gives five scores, each named after an animal: do (pig) moves one step, gae (dog) two, geol (sheep) three, yut (cow) four and mo (horse) five. Yut and mo earn another throw.',
        'The board has 29 stations: a square with two diagonals. A piece that stops on a corner or in the centre may take the shortcut. Pieces of the same side on the same station move together; landing on the other side\u2019s piece sends it back to the start and earns another throw. The first side to bring all four pieces home wins.',
        'Many families play the back-do rule: one stick has a mark, and if only that stick lands flat side up, a piece moves one step back.'],
      ours: 'In our game the sticks land flat side up a little more often than round side up, as real sticks tend to, and a piece is home as soon as it reaches the start corner again. House rules differ from family to family.',
      src: [['Wikipedia: Yunnori', 'https://en.wikipedia.org/wiki/Yunnori'], ['The Soul of Seoul: How to play yut nori', 'https://thesoulofseoul.net/how-to-play-yut-nori-koreas-traditional-new-years-game/']] },
    { id: 'shagai', name: 'Shagai', han: 'шагай', from: 'Mongolia · ankle-bone games', pic: 'camel',
      blurb: 'Toss four shagai and race your horse out and back, or score sets of animals in Four Shagai.',
      about: ['Shagai are the small ankle bones of sheep or goats. Mongolian families keep sets of them and play many games, especially at holidays such as Naadam and Tsagaan Sar. Similar games are played across Central Asia, including Kazakhstan (asyk) and Kyrgyzstan.',
        'Each bone can land on four sides, and each side is named after an animal: horse (морь, mori), camel (тэмээ, temee), sheep (хонь, khoni) and goat (ямаа, yamaa).',
        'Horse Race: each player tosses four shagai, and every horse moves their horse one space. At the end of the track the horse turns and comes back. The first home wins. Four Shagai: score a set of four (one of each animal is best) and race to 20 points.'],
      ours: 'Our rules follow Indiana University\u2019s shagai activity pack, which plays with a deck of 16 shagai cards, four of each animal. Switch on \u201creal bones\u201d to toss bones with the odds measured in a study of real shagai, where horse and camel land far less often than sheep and goat. The track length is ours.',
      src: [['Indiana University: Mongolian shagai games activity pack', 'https://accessglobal.indiana.edu/doc/curriculum-and-lesson-plans/iaunrc/lesson-plans/mongolian-shagai-games-activity-pack_a1b.pdf'], ['UNESCO: Mongolian knuckle-bone shooting', 'https://ich.unesco.org/en/RL/mongolian-knuckle-bone-shooting-00959'], ['Wikipedia: Shagai', 'https://en.wikipedia.org/wiki/Shagai'], ['Journal of Mathematics Education (Sriwijaya University): probabilities of the shagai sides', 'https://jme.ejournal.unsri.ac.id/index.php/jme/article/download/3688/363/6947']] },
    { id: 'riddles', name: 'Lantern riddles', han: '猜灯谜', from: 'China · the Lantern Festival', pic: 'rabbit',
      blurb: 'Solve real Chinese riddles by lantern light. There is a new riddle every day, and you can send it to a friend.',
      about: ['The Lantern Festival falls on the fifteenth day of the first lunar month, the first full moon of the year, and closes the New Year holiday. People view lanterns, eat sweet rice balls (tangyuan or yuanxiao) and guess riddles hung beneath the lanterns.',
        'Guessing lantern riddles (猜灯谜, cāi dēngmí) goes back at least to the Song dynasty. Hard riddles were nicknamed \u201clantern tigers\u201d, because they were as hard to catch as a tiger.'],
      ours: 'The riddles with Chinese words below them are traditional, and the English is ours. The others are written for this site, about the animals, the tellings and New Year customs.',
      src: [['Shanghai government: The Lantern Festival', 'https://english.shanghai.gov.cn/en-KeyDatesAndCustoms/20260122/e6bf3e0801514c808f6b3d1545a88a3c.html'], ['Shanghai Daily: Why riddles can be as hard as catching a tiger', 'https://www.shine.cn/feature/art-culture/2502116218'], ['Tencent News: A hundred riddles with answers (in Chinese)', 'https://news.qq.com/rain/a/20251126A04IWZ00'], ['Maigoo: Riddles for children (in Chinese)', 'https://www.maigoo.com/top/433889.html'], ['Secret China: Riddles for the Lantern Festival (in Chinese)', 'https://www.secretchina.com/news/gb/2019/02/19/885132.html'], ['The World of Chinese: Riddles in Dream of the Red Chamber', 'https://www.theworldofchinese.com/post/red-riddles/'], ['Yoyo Chinese: Lantern riddles with characters', 'https://yoyochinese.com/blog/chinese-lantern-riddles-fun-challenge-hanzi-learners']] },
    { id: 'kitchen', name: 'New Year kitchen', han: '年菜', from: 'China, Vietnam, Korea, Mongolia, Kazakhstan', pic: 'pig',
      blurb: 'Put the steps of a New Year dish in order, then cook it and learn what each step means.',
      about: ['Food is at the heart of every New Year in this game\u2019s tellings. Each dish here is made for the holiday, and each has its own meaning.'],
      ours: 'The steps are simplified for the game. Every family has its own recipe.',
      src: [] },
    { id: 'lion', name: 'Lion dance', han: '舞狮', from: 'Southern China and Chinese communities worldwide', pic: 'lion',
      blurb: 'Play the drum, cymbals and gong in time, wake the lion, and help it pluck the greens.',
      about: ['The lion dance is performed at the New Year and other festivals to bring good luck. There are two main styles, the Northern lion and the Southern lion. The Southern lion is also called 醒狮 (xǐngshī), the \u201cawakened lion\u201d.',
        'The dancers follow the music: a big drum leads, with cymbals and a gong. The drummer and the dancers watch each other, and the rhythm tells the lion when to wake, explore, pounce or rest.',
        'A favourite part is 采青 (cǎi qīng), \u201cplucking the greens\u201d: the lion reaches a hanging lettuce, often with a red envelope tied to it, \u201ceats\u201d it, and scatters the leaves as a blessing.'],
      ours: 'Our drum patterns are made for the game, not copied from a lion dance troupe. Real lion dance music is learned from a teacher, and each troupe has its own.',
      src: [['Roots.gov.sg (National Heritage Board, Singapore): Lion dance', 'https://www.roots.gov.sg/ich-landing/ich/lion-dance'], ['Wikipedia: Lion dance', 'https://en.wikipedia.org/wiki/Lion_dance'], ['Shaolin Wahnam: The percussion music of the lion dance', 'https://shaolin.org/video-clips-5/lion-dance/lion-01/lion01.html']] }
  ];
  const byId = id => GAMES.find(g => g.id === id);
  function best(id) {
    if (id === 'decorate') return DECOR.best(KEEP.box.home.v);
    if (id === 'raise') { const p = data.pet, n = p && p.now; return n ? 'Day ' + n.day + ' with ' + n.name : p && p.album.length ? 'Grown up: ' + p.album.length : ''; }
    const d = data[id]; if (!d) return '';
    if (id === 'yut') return d.w ? 'Won ' + d.w + ' of ' + d.p : 'Played ' + d.p;
    if (id === 'shagai') return (d.w || 0) + (d.w === 1 ? ' win' : ' wins');
    if (id === 'riddles') return d.best ? 'Best: ' + d.best + ' of 12 lit' : '';
    if (id === 'kitchen') return Object.keys(d).length + ' of 5 dishes cooked';
    if (id === 'lion') return 'Best score ' + (d.best || 0);
    if (id === 'badluck') { const m = ['hard', 'normal', 'easy'].filter(k => d[k]), w = m.find(k => d[k] === 6), k = w || m[0], N = { easy: 'Easy', normal: 'Normal', hard: 'Hard' }[k]; return !k ? '' : w ? 'Won on ' + N : 'Reached night ' + d[k] + ' on ' + N; }
    if (id === 'packraft') { let n = 0; for (let i = 0; i < 7; i++) n += Math.max(d['help' + i] || 0, d['own' + i] || 0); return n ? n + ' of 21 stars' : ''; }
    if (id === 'jadegate') { let n = 0; for (let i = 0; i < 7; i++) n += Math.max(d['help' + i] || 0, d['own' + i] || 0); return n ? n + ' of 21 stars' : ''; }
    if (id === 'niangate') { let n = 0; for (let i = 0; i < 8; i++) n += Math.max(...['easy', 'normal', 'hard'].map(m => d[m + i] || 0)); return n ? n + ' of 24 stars' : ''; }
    if (id === 'papercut') { let n = 0; for (let i = 0; i < 12; i++) n += d['w' + i] || 0; return n ? n + ' of 36 stars' : d.best ? 'Best: ' + (d.best === 1 ? '1 picture' : d.best + ' pictures') : ''; }
    if (id === 'crackers') { let n = 0; for (const k in d) if (k[0] !== 's') n += d[k]; return n ? n + ' of 72 stars' : ''; }
    if (id === 'niantowers') { let n = 0; for (let i = 0; i < 8; i++) n += Math.max(d['help' + i] || 0, d['own' + i] || 0); return n ? n + ' of 24 stars' : ''; }
    const g = byId(id); return d.best !== undefined ? 'Best: ' + d.best + ((g && g.unit) || '') : '';
  }

  const langOf = g => g.lang || (g.id === 'yut' ? 'ko' : g.id === 'shagai' ? 'mn' : 'zh');
  // The picture on a game's card (tools/build-game-art.js draws them).
  const art = id => '<img class="mg-art" alt="" src="assets/games/' + id + '.webp" width="800" height="500" loading="lazy">';
  // Small cards for other pages, and the race itself as a card.
  const minis = ids => ids.map(byId).filter(Boolean).map(g => '<a class="mini" href="' + (g.href || '#g-' + g.id) + '">' + art(g.id) + '<b>' + esc(g.name) + '</b></a>').join('');
  const raceCard = (daily, h = 'h3') => '<div class="race-card">' + art('race') + '<div><' + h + '>The Great Race</' + h + '><p>Pick an animal and race through six real places.</p><p class="row"><a class="btn" href="#play">Play the race</a> ' + (daily ? '<button class="btn ghost" type="button" data-daily="' + daily + '">Race today\u2019s race</button>' : '') + '</p></div></div>';
  function cardsHTML(list) {
    return '<div class="mg-cards">' + list.map(g => '<a class="mg-card" href="' + (g.href || '#g-' + g.id) + '">' + art(g.id) + '<span class="mg-han" lang="' + langOf(g) + '">' + esc(g.han) + '</span><b>' + esc(g.name) + '</b><span class="small">' + esc(g.from) + '</span><span>' + esc(g.blurb) + '</span>' + (best(g.id) ? '<span class="mg-best">' + esc(best(g.id)) + '</span>' : '') + '</a>').join('') + '</div>';
  }
  function hub(root) { stop(); if (CLASSLINK.on) return classHub(root); root.innerHTML = '<div class="band"><div class="wrap">' + raceCard(CUSTOM.daily().key, 'h2') + '<h2 class="mg-h2">New Year games</h2><p>Real games and customs from the places where the race is told. Every game has a guided practice, and your best results stay on this device.</p>' + cardsHTML(GAMES.filter(g => !g.group)) +
    (GAMES.some(g => g.group === 'story') ? '<h2 class="mg-h2">Games from the stories</h2><p>Play the moments from the race itself.</p>' + cardsHTML(GAMES.filter(g => g.group === 'story')) : '') +
    (GAMES.some(g => g.group === 'more') ? '<h2 class="mg-h2">More ways to play</h2><p>New ways to race, a card to make, and a puzzle about the tellings.</p>' + cardsHTML(GAMES.filter(g => g.group === 'more')) : '') + '</div></div>'; }
  // The games page of a teacher's class link (js/classlink.js): only the games that the teacher ticked.
  function classHub(root) {
    const list = GAMES.filter(g => !g.href && CLASSLINK.has(g.id)), h1 = document.querySelector('#v-games h1'); h1.textContent = 'Games for your class';
    root.innerHTML = '<div class="band"><div class="wrap">' + (list.length || CLASSLINK.races ? '<p>Your teacher chose these games. Have fun!</p>' + (CLASSLINK.races ? raceCard(CUSTOM.daily().key, 'h2') : '') + cardsHTML(list) : '<p class="note">This class link has no games in it. Part of it may be missing, so ask your teacher for the link again.</p>') + '</div></div>';
  }
  function aboutHTML(g, extra = []) {
    const src = g.src.concat(extra);
    return '<details class="mg-about"><summary>About ' + esc(g.name) + ' and where it comes from</summary>' + g.about.map(p => '<p>' + esc(p) + '</p>').join('') +
      '<p class="note"><b>In our game:</b> ' + esc(g.ours) + '</p>' + (src.length ? '<h3>Sources</h3><ul class="small">' + src.map(([t, u]) => '<li><a href="' + u + '" target="_blank" rel="noopener">' + esc(t) + '</a></li>').join('') + '</ul>' : '') + '</details>';
  }
  // who: the animal chosen on a telling's page (js/playas.js). A game that can be played as that animal reads it from MINI.as.
  let as = null;
  function open(id, root, who = null) {
    as = who; stop(); const g = byId(id); if (!g || !FN[id]) { if (g && g.href) { location.hash = g.href; return; } return hub(root); }
    root.innerHTML = '<div class="band mg-wrap"><div class="wrap"><p class="mg-back"><a href="#games">\u2190 All games</a></p><div class="mg-head"><h2>' + esc(g.name) + ' <span class="mg-han" lang="' + langOf(g) + '">' + esc(g.han) + '</span></h2><p class="small">' + esc(g.from) + '</p></div><div class="mg-body"></div><div class="mg-foot"></div></div></div>';
    const body = root.querySelector('.mg-body'), foot = root.querySelector('.mg-foot');
    foot.innerHTML = aboutHTML(g);
    cur = FN[id](body, g, foot) || null;
    const tut = TUT[id];
    if (tut && cur) {
      root.querySelector('h2').insertAdjacentHTML('afterend', '<p class="row"><button class="btn ghost" id="mg-how">How to play: a guided practice</button></p>');
      root.querySelector('#mg-how').onclick = () => coach(cur, tut, id);
      data.seen = data.seen || {}; const c0 = cur; if (!data.seen[id] && id !== 'riddles') setTimeout(() => cur === c0 && coach(c0, tut, id), 50); // not if another game has been opened since
    }
  }
  // Starts the game that is open, for a link that promised to. Raise a zodiac animal asks for a name first, and a guided practice goes before a first game.
  function quickstart(id) { if (id === 'raise' || (TUT[id] && !(data.seen || {})[id])) return; const b = document.querySelector('#mg [data-start], #mg #ygo'); if (b) b.click(); }
  // ---- the big announcement when somebody has won: who, their animal, a shower of paper, and Play again.
  let party = null, partyT = 0;
  function calmDown() { clearTimeout(partyT); if (party) { const d = party; party = null; d.close(); d.remove(); } }
  const bits = n => RM() ? '' : '<span class="win-bits" aria-hidden="true">' + Array.from({ length: n }, (_, i) => '<i style="left:' + (i * 61.8 % 100).toFixed(1) + '%;background:' + ['#ffd24a', '#e8414a', '#2e9e6a', '#3a7ad0', '#ff9fb0'][i % 5] + ';animation-delay:' + (i * 37 % 100 / 90).toFixed(2) + 's;animation-duration:' + (2 + i * 53 % 100 / 70).toFixed(2) + 's"></i>').join('') + '</span>';
  // Where to go after a game: one thing the player has not tried yet, a different one each time. In a class link, only the teacher's games.
  let nextN = 0;
  function nextUp(ids) {
    const can = ids.filter(id => id === 'race' ? CLASSLINK.races : byId(id) && CLASSLINK.has(id)), fresh = can.filter(id => id === 'race' || !data[id] && !(data.seen || {})[id]), from = fresh.length > 1 ? fresh : can;
    if (!from.length) return null; const id = from[nextN++ % from.length]; return id === 'race' ? { id, name: 'The Great Race', href: '#play' } : { id, name: byId(id).name, href: byId(id).href || '#g-' + id };
  }
  function winner({ title, text, animal, happy = true, again, back, look = 'See the board', after = 650, next = null, extra = null }) {
    calmDown(); partyT = setTimeout(() => {
      const d = party = document.createElement('dialog'); d.className = 'win' + (happy ? '' : ' plain'); d.setAttribute('aria-labelledby', 'win-t'); d.setAttribute('aria-describedby', 'win-p');
      d.innerHTML = (happy ? bits(46) : '') + '<div class="win-in"><canvas width="320" height="240" aria-hidden="true"' + (animal ? '' : ' hidden') + '></canvas><h2 id="win-t">' + esc(title) + '</h2><p id="win-p">' + esc(text) + '</p>' + (next ? '<a class="win-next" href="' + next.href + '" inert>' + art(next.id).replace('loading="lazy"', '') + '<span><b>Play next</b> <span>' + esc(next.name) + '</span></span></a>' : '') + '<p class="row"><button class="btn' + (next ? ' ghost' : '') + '" data-w="again" disabled>Play again</button> ' + [].concat(extra || []).map(x => '<button class="btn ghost" data-w="extra" disabled>' + esc(x.label) + '</button> ').join('') + '<button class="btn ghost" data-w="back" disabled>' + esc(look) + '</button></p></div>';
      document.body.append(d); d.showModal(); const c = d.querySelector('canvas').getContext('2d'), t0 = performance.now(), btn = d.querySelectorAll('button');
      const paint = now => { if (party !== d) return; const t = (now - t0) / 1000; c.clearRect(0, 0, 320, 240); c.save(); c.translate(160, 218 - (happy && !RM() ? Math.abs(Math.sin(t * 5)) * 26 : 0)); c.scale(2.4, 2.4); if (animal) PLUSH.draw(c, animal, 0, 0, RM() ? 0 : t, {}); c.restore(); if (!RM()) requestAnimationFrame(paint); }; paint(t0);
      const leave = go => { calmDown(); if (go) again(); else if (back) A11Y.land(back()); }; btn[0].onclick = () => leave(true); btn[btn.length - 1].onclick = () => leave(false); d.querySelectorAll('[data-w=extra]').forEach((b, i) => { b.onclick = () => { calmDown(); [].concat(extra)[i].go(); }; }); d.oncancel = e => { e.preventDefault(); leave(false); };
      const nx = d.querySelector('.win-next'); if (nx) nx.onclick = () => calmDown();
      setTimeout(() => { btn.forEach(b => b.disabled = false); if (nx) nx.inert = false; if (party === d) btn[0].focus(); }, 700); // so a last tap in the game cannot press a button here
    }, after);
  }
  function stop() { calmDown(); endCoach(false, true); if (cur && cur.stop) cur.stop(); cur = null; }
  const FN = {}, TUT = {};
  function add(meta, fn, tut) { if (!byId(meta.id)) GAMES.push(meta); FN[meta.id] = fn; if (tut) TUT[meta.id] = tut; }

  // ---- the coach: a guided practice that walks through a game step by step.
  // Each step: { t: title, b: html, hl: selector to highlight, enter(ctl), until(ctl) -> true when the player has done it }
  let CO = null;
  function endCoach(done, leaving) {
    if (!CO) return; clearInterval(CO.iv); document.removeEventListener('keydown', CO.esc);
    document.querySelectorAll('.coach-hl').forEach(e => e.classList.remove('coach-hl')); CO.el.remove();
    const c = CO; CO = null; if (c.ctl && c.ctl.endPractice) c.ctl.endPractice(done);
    document.documentElement.classList.remove('guided');
    if (done && !leaving && c.ctl.begin) return c.ctl.begin(); // "Play a real game" does just that
    if (!leaving) A11Y.land(...(done ? ['.ar-go', '#mg [data-start]', '#lgo', '#sgo', '#ygo', '.sp-c[data-i]', '.mg-body button'] : []), '#mg-how');
  }
  function coach(ctl, steps, id) {
    endCoach(false, true); data.seen = data.seen || {}; data.seen[id] = 1; keep();
    const el = document.createElement('div'); el.className = 'coach'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'How to play');
    ctl.root.prepend(el); document.documentElement.classList.add('guided');
    CO = { el, ctl, i: 0, ok: false, iv: 0, hl: null, esc: e => { if (e.key === 'Escape') endCoach(); } };
    document.addEventListener('keydown', CO.esc);
    // The part of the window that shows the game: under the top bar, and above the guide where the guide sits at the bottom (phones).
    const view = () => { const bar = Math.max(0, ...[...document.querySelectorAll('.top, .bar')].filter(e => getComputedStyle(e).position === 'sticky').map(e => e.getBoundingClientRect()).filter(r => r.top <= 1 && r.bottom > 0).map(r => r.bottom)); return [bar + 6, (getComputedStyle(el).position === 'fixed' ? el.getBoundingClientRect().top : innerHeight) - 6]; };
    const inView = e => { const b = e.getBoundingClientRect(), [t, u] = el.contains(e) ? [0, innerHeight] : view(); return b.top >= t && b.bottom <= u; }; // the focus only goes to what can be seen
    const seen = e => e && e.getClientRects().length;
    const find = x => { const v = typeof x === 'function' ? x(ctl) : x; return v ? ctl.root.querySelector(v) : null; };
    // Scrolls so that what the step talks about can be seen, with as much of the game around it as fits.
    const bring = h => {
      const st = steps[CO.i], [top, end] = view(), want = [h, st.focus && find(st.focus), getComputedStyle(el).position === 'fixed' ? null : el, ...ctl.root.querySelectorAll('.ar-stage, .ar-pads, .ln-cv, .ln-pads, .lion-cv, .lion-pads, .yut-board, .sh-bones, .sh-track, #stoss')].filter(seen); if (!want.length) return;
      let a = 1e9, b = -1e9; for (const e of want) { const r = e.getBoundingClientRect(), x = Math.min(a, r.top - 6), y = Math.max(b, r.bottom + 6); if (b > a && y - x > end - top) continue; a = x; b = y; }
      const by = a < top || b - a > end - top ? a - top : b > end ? b - end : 0; if (Math.abs(by) > 2) scrollBy({ top: by, behavior: RM() ? 'auto' : 'smooth' });
    };
    // Some steps have two parts (throw, then move): the ring goes to the part that is next.
    const ring = () => { const st = steps[CO.i], h = CO.ok ? null : find(st.hl); if (h === CO.hl) return h; document.querySelectorAll('.coach-hl').forEach(e => e.classList.remove('coach-hl')); CO.hl = h; if (h) h.classList.add('coach-hl'); return h; };
    const go = (i, again) => {
      CO.i = i; CO.ok = false; CO.again = !!again; const st = steps[i];
      document.querySelectorAll('.coach-hl').forEach(e => e.classList.remove('coach-hl')); CO.hl = null;
      if (st.enter) st.enter(ctl);
      draw(); el.scrollTop = 0; bring(ring());
      if (!st.until) el.querySelector('.co-next').focus({ preventScroll: true }); else { const f = find(st.focus); const t = f && inView(f) ? f : f && el.querySelector('h3'); if (t) { if (t !== f) t.tabIndex = -1; t.focus({ preventScroll: true }); } A11Y.land(el.querySelector('h3')); }
    };
    const draw = () => {
      const st = steps[CO.i], last = CO.i === steps.length - 1, wait = st.until && !CO.ok;
      el.innerHTML = '<div class="co-top"><span class="kicker">How to play · ' + (CO.i + 1) + ' of ' + steps.length + '</span><button class="co-x" aria-label="Close the guide">✕</button></div><h3>' + st.t + '</h3><div class="co-b">' + (TOUCH() && st.tb ? st.tb : typeof st.b === 'function' ? st.b(ctl) : st.b) + '</div>' +
        (st.until ? '<p class="co-do" aria-live="polite">' + (CO.ok ? '✔ ' + (st.done || 'Well done!') : (CO.again ? 'Not that one. Try again! ' : '') + '▶ ' + (st.todo || 'Your turn: try it.')) + '</p>' : '') +
        '<p class="row">' + (CO.i ? '<button class="btn ghost small-btn co-back">Back</button>' : '') + '<button class="btn small-btn co-next"' + (wait ? ' disabled' : '') + '>' + (last ? (st.endLabel || 'Play a real game') : 'Next') + '</button>' + (wait && st.enter ? '<button class="btn ghost small-btn co-again">Set this step up again</button>' : '') + (last ? '' : '<button class="btn ghost small-btn co-skip">Skip the guide</button>') + '</p>';
      el.querySelector('.co-x').onclick = () => endCoach();
      const sk = el.querySelector('.co-skip'); if (sk) sk.onclick = () => endCoach();
      const ag = el.querySelector('.co-again'); if (ag) ag.onclick = () => go(CO.i);
      const bk = el.querySelector('.co-back'); if (bk) bk.onclick = () => go(CO.i - 1);
      el.querySelector('.co-next').onclick = () => last ? endCoach(true) : go(CO.i + 1);
    };
    CO.iv = setInterval(() => { if (!CO) return; const st = steps[CO.i];
      { const was = CO.hl, h = ring(); if (h && h !== was) bring(h); }
      if (st.redo && !CO.ok && st.redo(ctl)) return go(0); // what this step works on has been put away: start again from the first step
      // The practice ran out without the player doing what the step asks (a wrong move in Yunnori, say): set it up again.
      if (st.until && st.enter && !CO.ok && ctl.S && ctl.S.over && !st.until(ctl)) { if ((CO.dead = (CO.dead || 0) + 1) > 8) { CO.dead = 0; go(CO.i); } return; } CO.dead = 0; if (st.miss && !CO.ok && !st.until(ctl) && st.miss(ctl)) { if ((CO.lost = (CO.lost || 0) + 1) > 8) { CO.lost = 0; go(CO.i, true); } return; } CO.lost = 0;
      if (st.until && !CO.ok && st.until(ctl)) { CO.ok = true; hit('chime'); setTimeout(() => { if (!CO) return; draw(); const nx = el.querySelector('.co-next'); if (inView(nx)) nx.focus({ preventScroll: true }); }, st.delay || 700); } }, 150);
    go(0);
  }
  const say = (el, t) => { if (el) el.textContent = t; };
  // Scrolls a game's picture and its buttons into view together when a game starts.
  function show(...els) { els = els.filter(e => e && e.getClientRects().length); if (!els.length) return; const bar = Math.max(0, ...[...document.querySelectorAll('.top, .bar')].filter(e => getComputedStyle(e).position === 'sticky').map(e => e.getBoundingClientRect().bottom)), r = els.map(e => e.getBoundingClientRect()), a = Math.min(...r.map(x => x.top)), b = Math.max(...r.map(x => x.bottom)); if (a >= bar && b <= innerHeight) return; scrollBy({ top: a - bar - 8, behavior: RM() ? 'auto' : 'smooth' }); }

  // =====================================================================
  // Yunnori
  function yunnori(root) {
    const P = {}, L = 40, R = 400, step = 72, C = [220, 220];
    for (let i = 0; i <= 20; i++) P[i] = i <= 5 ? [R, R - step * i] : i <= 10 ? [R - step * (i - 5), L] : i <= 15 ? [L, L + step * (i - 10)] : [L + step * (i - 15), R];
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    P.a1 = lerp(P[5], C, 1 / 3); P.a2 = lerp(P[5], C, 2 / 3); P.C = C; P.a3 = lerp(C, P[15], 1 / 3); P.a4 = lerp(C, P[15], 2 / 3);
    P.b1 = lerp(P[10], C, 1 / 3); P.b2 = lerp(P[10], C, 2 / 3); P.b3 = lerp(C, P[20], 1 / 3); P.b4 = lerp(C, P[20], 2 / 3); P.H = P[20];
    const STN = [...Array(20).keys()].slice(1).concat(['a1', 'a2', 'C', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'H']);
    const BIG = new Set([5, 10, 15, 'C', 'H']);
    function nxt(pos, first, prev) {
      if (pos === 0) return 1; if (pos === 'H') return 'OUT';
      if (typeof pos === 'number') { if (first && pos === 5) return 'a1'; if (first && pos === 10) return 'b1'; return pos + 1 >= 20 ? 'OUT' : pos + 1; }
      return { a1: 'a2', a2: 'C', a3: 'a4', a4: 15, b1: 'b2', b2: 'C', b3: 'b4', b4: 'OUT', C: first || prev === 'b2' ? 'b3' : 'a3' }[pos];
    }
    function walk(hist, n) {
      const h = hist.slice(); let pos = h.length ? h[h.length - 1] : 0, sc = false;
      for (let i = 0; i < n; i++) { const prev = h.length > 1 ? h[h.length - 2] : null, nx = nxt(pos, i === 0, prev); if (i === 0 && typeof nx === 'string' && typeof pos === 'number' && pos > 0) sc = true; if (i === 0 && pos === 'C') sc = true; if (nx === 'OUT') return { pos: 'OUT', hist: [], sc }; h.push(nx); pos = nx; }
      return { pos, hist: h, sc };
    }
    function back(hist) { const h = hist.slice(); h.pop(); if (!h.length) h.push('H'); return { pos: h[h.length - 1], hist: h }; }
    const dist = p => p === null ? 20 : p === 'OUT' ? 0 : typeof p === 'number' ? (p < 5 ? 16 - p : p === 5 ? 11 : p < 10 ? 16 - p : p === 10 ? 6 : 20 - p) : { a1: 10, a2: 9, C: 3, a3: 8, a4: 7, b1: 5, b2: 4, b3: 2, b4: 1, H: 1 }[p];
    const TH = { 1: ['do', '도', 'pig', 'pig'], 2: ['gae', '개', 'dog', 'dog'], 3: ['geol', '걸', 'goat', 'sheep'], 4: ['yut', '윷', 'ox', 'cow'], 5: ['mo', '모', 'horse', 'horse'], '-1': ['back-do', '빽도', 'pig', 'pig'] };
    const PF = .6; // a stick lands flat side up a little more often
    const PROB = (() => { const b = k => [1, 4, 6, 4, 1][k] * PF ** k * (1 - PF) ** (4 - k); return { 5: b(0), 1: b(1) * .75, '-1': b(1) * .25, 2: b(2), 3: b(3), 4: b(4) }; })();
    // What the sticks say, in plain words: the flat sides facing up are the steps for one piece.
    const KEY = [[1, '1 flat', '1 step'], [2, '2 flat', '2 steps'], [3, '3 flat', '3 steps'], [4, '4 flat', '4 + again'], [5, 'no flat', '5 + again'], [-1, 'only \u2715', '1 back']];
    const WHY = { 1: '1 flat side is up, so one piece moves 1 step.', 2: '2 flat sides are up, so one piece moves 2 steps.', 3: '3 flat sides are up, so one piece moves 3 steps.', 4: 'All 4 flat sides are up, so one piece moves 4 steps.', 5: 'No flat side is up. That is the best throw: one piece moves 5 steps.', '-1': 'Only the \u2715 stick is flat, so one piece moves 1 step back.' };
    function why() {
      if (S.over) return ''; const n = S.q.length, bit = x => '<span>' + x + '</span>';
      if (!n) return !human() ? '' : bit(/Throw again!$/.test(S.log) ? 'You caught a piece, so you throw again.' : 'Throw the sticks first. The flat sides that land facing up are the steps for one piece.');
      if (S.phase === 'throw') return bit(WHY[S.q[n - 1]]) + (human() ? ' ' + bit('Throw again before you move.') : '');
      return n > 1 && human() ? bit('You have ' + n + ' throws to use. Each one moves one piece.') : bit(WHY[S.q[S.sel]]) + (human() ? ' ' + bit('Choose the piece.') : '');
    }
    const ids = Object.keys(NAMES);
    const me = ids.includes(as) ? as : 'rat';
    const S = { mode: 'ai', pick: [me, me === 'ox' ? 'rat' : 'ox'], sides: null, turn: 0, phase: 'throw', q: [], sel: 0, over: false, sticks: [1, 0, 1, 0], log: '' };
    let timer = 0;
    root.innerHTML = '<div class="mg-setup"><div class="row"><span class="seg" role="group" aria-label="Opponent"><button data-m="ai" aria-pressed="true">Against the computer</button><button data-m="two" aria-pressed="false">Two players</button><button data-m="team" aria-pressed="false">Two teams</button></span></div>' +
      '<div class="yut-teams" hidden><p>For the whole family, with one phone or the TV. Sit in two teams. Everybody gets a turn to throw, and your team helps you choose the move.</p><div class="yt-two">' + [0, 1].map(t => '<fieldset class="yt-t" data-t="' + t + '"><legend>' + (t ? 'Blue team' : 'Red team') + '</legend><label>Players <select data-n>' + [1, 2, 3, 4, 5, 6].map(n => '<option' + (n === 2 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><div class="yt-names"></div></fieldset>').join('') + '</div><p class="small">Names are only for this game. We do not save them.</p></div>' +
      '<div class="row"><label><span id="yp0l">Your pieces</span> <select id="yp0">' + ids.map(i => '<option value="' + i + '"' + (i === S.pick[0] ? ' selected' : '') + '>' + NAMES[i] + '</option>').join('') + '</select></label>' +
      '<label><span id="yp1l">Computer\u2019s pieces</span> <select id="yp1">' + ids.map(i => '<option value="' + i + '"' + (i === S.pick[1] ? ' selected' : '') + '>' + NAMES[i] + '</option>').join('') + '</select></label>' +
      '<button class="btn" id="ygo">Start</button></div></div><div class="yut" hidden><div class="yut-board"><svg viewBox="0 0 440 440" role="img" aria-label="The yunnori board"></svg></div><div class="yut-side">' +
      '<div class="yut-turn" aria-live="polite"></div><p class="yut-why" aria-live="polite"></p><div class="yut-mid"><div class="yut-sticks" aria-hidden="true"></div><div class="yut-q"></div></div><div class="yut-act"><p class="row yut-throw"><button class="btn" id="ythrow">Throw the sticks</button> <span class="small keyhint">(Space)</span></p><div class="yut-opts"></div></div><div class="yut-key" role="group" aria-label="How far each throw moves a piece">' + KEY.map(([v, a, b]) => '<div data-v="' + v + '"><div>' + a + '</div><div>' + b + '</div></div>').join('') + '</div><div class="yut-yards"></div><p class="small yut-log" aria-live="polite"></p><p class="row"><button class="btn ghost" id="yagain">New game</button></p></div></div>';
    const $ = s => root.querySelector(s), svg = $('svg');
    root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.mode = b.dataset.m; root.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); mode(); });
    const mode = () => { $('#yp1l').textContent = S.mode === 'ai' ? 'Computer\u2019s pieces' : S.mode === 'two' ? 'Player 2\u2019s pieces' : 'Blue team\u2019s pieces'; $('#yp0l').textContent = S.mode === 'team' ? 'Red team\u2019s pieces' : 'Your pieces'; $('.yut-teams').hidden = S.mode !== 'team'; };
    root.querySelectorAll('.yt-t').forEach(f => { const n = f.querySelector('[data-n]'), put = () => { const was = [...f.querySelectorAll('input')].map(i => i.value); f.querySelector('.yt-names').innerHTML = Array.from({ length: +n.value }, (_, i) => '<input type="text" maxlength="14" autocomplete="off" aria-label="Name of player ' + (i + 1) + '" placeholder="Player ' + (i + 1) + '">').join(''); f.querySelectorAll('input').forEach((e, i) => { e.value = was[i] || ''; }); }; n.onchange = put; put(); });
    $('#ygo').onclick = start; $('#yagain').onclick = () => { clearTimeout(timer); $('.yut').hidden = true; $('.mg-setup').hidden = false; };
    $('#ythrow').onclick = () => { if (human()) doThrow(); };
    const key = e => { if (e.code === 'Space' && !$('.yut').hidden && human() && S.phase === 'throw' && !/INPUT|SELECT|BUTTON|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); doThrow(); } };
    document.addEventListener('keydown', key);
    const human = () => !S.over && (S.practice || S.mode !== 'ai' || S.turn === 0);
    const sideName = i => S.mode === 'ai' ? (i === 0 ? 'You' : 'The computer') : S.mode === 'team' ? ['Red team', 'Blue team'][i] : 'Player ' + (i + 1);
    // whose turn it is in the team: a typed name, or Player 1, 2, 3
    const who = () => S.mode !== 'team' || S.practice || S.over ? '' : (l => { const i = S.at[S.turn] % l.length; return l[i] ? '<b data-l10n="off">' + esc(l[i]) + '</b>' : '<b>Player ' + (i + 1) + '</b>'; })(S.teams[S.turn]);
    function start() { calmDown(); clearTimeout(timer);
      S.pick = [$('#yp0').value, $('#yp1').value]; if (S.pick[0] === S.pick[1]) S.pick[1] = S.pick[0] === 'ox' ? 'rat' : 'ox';
      S.at = [0, 0]; S.teams = [...root.querySelectorAll('.yt-t')].map(f => [...f.querySelectorAll('input')].map(i => i.value.replace(/\s+/g, ' ').trim().slice(0, 14)));
      S.sides = [0, 1].map(() => ({ p: [0, 1, 2, 3].map(() => ({ pos: null, hist: [] })) }));
      Object.assign(S, { practice: false, script: [], turn: 0, phase: 'throw', q: [], sel: 0, over: false, at: S.at, trail: null, log: 'Throw the sticks to start. Each new piece enters at the bottom-right corner and travels up the right side.' });
      $('.mg-setup').hidden = true; $('.yut').hidden = false; render(); $('#ythrow').focus({ preventScroll: true });
      $('.yut').scrollIntoView({ block: 'start' }); // the board and every button of a turn fit in the window from here (style.css, .yut)
    }
    const FIX = { 5: [0, 0, 0, 0], 1: [0, 1, 0, 0], '-1': [1, 0, 0, 0], 2: [0, 1, 1, 0], 3: [0, 1, 1, 1], 4: [1, 1, 1, 1] };
    function roll() { if (S.script && S.script.length) { const v = S.script.shift(); S.sticks = FIX[v].slice(); return v; }
      const s = [0, 1, 2, 3].map(() => Math.random() < PF ? 1 : 0), n = s.reduce((a, b) => a + b, 0); S.sticks = s; return n === 0 ? 5 : n === 1 ? (s[0] ? -1 : 1) : n; }
    function doThrow() {
      if (!S.sides || S.phase !== 'throw' || S.over) return;
      hit('sticks'); const v = roll(); S.q.push(v); const [nm, , , en] = TH[v];
      if (v === 4 || v === 5) S.log = sideName(S.turn) + ' threw ' + nm + ' (' + en + ', ' + (v) + ' steps). Throw again!';
      else { S.phase = 'move'; S.log = sideName(S.turn) + ' threw ' + nm + ' (' + en + (v > 0 ? ', ' + v + (v > 1 ? ' steps' : ' step') : ', one step back') + ').'; }
      S.sel = 0; settle(); render(); if (human() && S.phase === 'move') setTimeout(() => { const b = $('.yut-opts button'); b && b.focus(); }, 0);
    }
    function options(side, v) {
      const sd = S.sides[side], out = [], seen = new Set();
      sd.p.forEach((p, i) => { if (p.pos === null || p.pos === 'OUT' || seen.has(String(p.pos))) return; seen.add(String(p.pos)); const r = v > 0 ? walk(p.hist, v) : back(p.hist); out.push({ i, from: p.pos, to: r.pos, r, n: sd.p.filter(q => q.pos === p.pos).length }); });
      if (v > 0) { const i = sd.p.findIndex(p => p.pos === null); if (i >= 0) { const r = walk([], v); out.push({ i, from: null, to: r.pos, r, n: 1 }); } }
      return out;
    }
    function settle() { // drop throws that cannot be used
      while (S.phase === 'move' && S.q.length) {
        const k = S.q.findIndex(v => options(S.turn, v).length); if (k >= 0) { if (!options(S.turn, S.q[S.sel]).length) S.sel = k; return; }
        S.log += ' No piece can move' + (S.q.includes(-1) ? ' back' : '') + ', so the throw is lost.'; S.q = [];
      }
      if (S.phase === 'move' && !S.q.length) endTurn();
    }
    function apply(side, o, v) {
      const sd = S.sides[side], en = S.sides[1 - side], group = o.from === null ? [sd.p[o.i]] : sd.p.filter(p => p.pos === o.from);
      group.forEach(p => { p.pos = o.r.pos; p.hist = o.r.hist.slice(); });
      let cap = 0; if (o.r.pos !== 'OUT') en.p.forEach(p => { if (p.pos !== null && p.pos !== 'OUT' && p.pos === o.r.pos) { p.pos = null; p.hist = []; cap++; } });
      return { cap, home: o.r.pos === 'OUT' ? group.length : 0, stack: o.r.pos !== 'OUT' && sd.p.filter(p => p.pos === o.r.pos).length > group.length };
    }
    const where = p => p === null ? 'waiting' : p === 'OUT' ? 'home' : p === 'C' ? 'the centre' : p === 'H' ? 'the start corner' : typeof p === 'number' ? 'station ' + p : 'the shortcut';
    function choose(o) {
      const v = S.q[S.sel], res = apply(S.turn, o, v), nm = sideName(S.turn);
      S.trail = o.r.pos === 'OUT' ? null : { side: S.turn, at: v < 0 ? [o.from, o.to] : (o.from === null ? [0] : []).concat(o.r.hist.slice(o.from === null ? -v : -v - 1)) }; // the way it went, step by step
      S.q.splice(S.sel, 1); S.sel = 0;
      const what = o.from === null ? 'a new piece' : o.n > 1 ? o.n + ' stacked pieces' : 'a piece';
      S.log = nm + ' moved ' + what + ' to ' + where(o.to) + (o.r.sc ? ', taking the shortcut' : '') + '.';
      if (res.stack) S.log += ' The pieces are stacked and now move together.';
      if (res.home) { S.log += ' ' + (res.home > 1 ? res.home + ' pieces are' : 'A piece is') + ' home!'; hit('chime'); } else hit('click');
      if (res.cap) { S.log += ' It caught ' + (res.cap > 1 ? res.cap + ' pieces' : 'a piece') + ' and sent ' + (res.cap > 1 ? 'them' : 'it') + ' back to the start. Throw again!'; S.phase = 'throw'; hit('low'); }
      if (S.sides[S.turn].p.every(p => p.pos === 'OUT')) { S.over = true; finish(); render(); return; }
      if (S.phase === 'move') settle(); render();
      if (human() && S.phase === 'move') setTimeout(() => { const b = $('.yut-opts button'); b && b.focus(); }, 0); else if (human()) $('#ythrow').focus();
    }
    function endTurn() { if (S.practice) { S.q = []; S.phase = 'throw'; S.sel = 0; return; } S.at[S.turn]++; S.turn = 1 - S.turn; S.q = []; S.phase = 'throw'; S.sel = 0; if (S.mode !== 'ai') S.log += ' ' + sideName(S.turn) + '\u2019s turn.'; }
    function finish() {
      const w = S.turn; S.log = (S.mode === 'ai' ? (w === 0 ? 'You win! All four of your pieces are home.' : 'The computer wins this time.') : sideName(w) + ' wins!');
      if (S.mode === 'ai' && !S.practice) { data.yut = data.yut || { w: 0, p: 0 }; data.yut.p++; if (w === 0) data.yut.w++; keep(); }
      hit('gong'); if (S.practice) return; const lost = S.mode === 'ai' && w === 1;
      winner({ title: sideName(w) + ' won!', text: lost ? 'All four of its pieces are home. So close!' : 'All four pieces are home: ' + NAMES[S.pick[w]] + '.', animal: S.pick[w], happy: !lost, again: start, back: () => $('#yagain') });
    }
    function score(side, o) {
      const en = S.sides[1 - side];
      let s = (dist(o.from) - dist(o.to)) * 3 * o.n;
      if (o.to === 'OUT') s += 40 * o.n;
      else {
        const caught = en.p.filter(p => p.pos === o.to).length; s += caught * 60;
        if (BIG.has(o.to) && o.to !== 'H') s += 10;
        if (S.sides[side].p.some((p, i) => p.pos === o.to && !(o.from !== null && p.pos === o.from))) s += 5;
        let risk = 0; en.p.forEach(p => { if (p.pos === 'OUT') return; for (const v of [1, 2, 3, 4, 5]) { const r = walk(p.hist, v); if (r.pos === o.to) risk += PROB[v]; } });
        s -= risk * 30 * (o.n + 0.5);
      }
      return s + Math.random();
    }
    function ai() {
      clearTimeout(timer); if (S.over || human()) return;
      timer = setTimeout(() => {
        if (S.over || human()) return;
        if (S.phase === 'throw') doThrow();
        else { let bestO = null, bv = 0, bs = -1e9; S.q.forEach((v, k) => options(S.turn, v).forEach(o => { const sc = score(S.turn, o) + (v < 0 ? -2 : 0); if (sc > bs) { bs = sc; bestO = o; bv = k; } })); if (bestO) { S.sel = bv; choose(bestO); } }
        ai();
      }, RM() ? 500 : 800);
    }
    function render() {
      const col = ['#c8102e', '#1f5fb3'];
      let g = '<rect x="20" y="20" width="400" height="400" rx="22" class="yut-cloth"/><path d="M40 40H400V400H40Z M400 40L40 400 M40 40L400 400" class="yut-line"/>';
      STN.forEach(s => { if (s === 'H') return; const [x, y] = P[s]; g += '<circle cx="' + x + '" cy="' + y + '" r="' + (BIG.has(s) ? 17 : 10) + '" class="yut-st' + (BIG.has(s) ? ' big' : '') + '"/>'; });
      g += '<circle cx="400" cy="400" r="17" class="yut-st big home"/><text x="400" y="434" text-anchor="middle" class="yut-lbl">Start · home</text>';
      const opts = !S.over && S.phase === 'move' && S.q.length ? options(S.turn, S.q[S.sel]) : [];
      if (human()) opts.forEach((o, k) => { if (o.to === 'OUT') return; const [x, y] = P[o.to]; g += '<circle cx="' + x + '" cy="' + y + '" r="22" class="yut-dest" data-o="' + k + '"><title>Move here</title></circle>'; });
      if (S.trail) { const pts = S.trail.at.map(q => P[q]); g += '<g class="yut-trail" stroke="' + col[S.trail.side] + '" fill="' + col[S.trail.side] + '"><polyline fill="none" points="' + pts.join(' ') + '"/>' + pts.slice(1, -1).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="6"/>').join('') + '</g>'; }
      if (S.sides) S.sides.forEach((sd, si) => { const seen = {}; sd.p.forEach(p => { if (p.pos === null || p.pos === 'OUT') return; const k = String(p.pos); seen[k] = (seen[k] || 0) + 1; });
        Object.entries(seen).forEach(([k, n]) => { const pos = isNaN(k) ? k : +k, [x, y] = P[pos], dx = si ? 6 : -6;
          g += '<g class="yut-pc"><circle cx="' + (x + dx) + '" cy="' + (y - 4) + '" r="19" fill="#fff" stroke="' + col[si] + '" stroke-width="4"/><image href="' + pic(S.pick[si]) + '" x="' + (x + dx - 17) + '" y="' + (y - 21) + '" width="34" height="34"/>' + (n > 1 ? '<circle cx="' + (x + dx + 15) + '" cy="' + (y - 18) + '" r="10" fill="' + col[si] + '"/><text x="' + (x + dx + 15) + '" y="' + (y - 14) + '" text-anchor="middle" class="yut-n">' + n + '</text>' : '') + '</g>'; }); });
      if (human() && opts.length > 1) opts.forEach((o, k) => { if (o.to === 'OUT') return; const [x, y] = P[o.to]; g += '<g class="yut-num"><circle cx="' + (x + 19) + '" cy="' + (y + 17) + '" r="11"/><text x="' + (x + 19) + '" y="' + (y + 22) + '" text-anchor="middle">' + (k + 1) + '</text></g>'; }); // the same number as its button
      svg.innerHTML = g;
      svg.querySelectorAll('.yut-dest').forEach(c => c.onclick = () => choose(opts[+c.dataset.o]));
      $('.yut-sticks').innerHTML = S.sticks.map((f, i) => '<i class="' + (f ? 'flat' : 'round') + '">' + (f && i === 0 ? '\u2715' : '') + '</i>').join('');
      $('.yut-turn').innerHTML = S.over ? '<b>Game over</b>' : '<b class="pc' + S.turn + '">' + esc(sideName(S.turn)) + '</b> ' + (who() ? '<span class="yut-who"><span>Pass it to</span> ' + who() + '</span> ' : '') + (who() ? '<span>' + (S.phase === 'throw' ? 'Throw the sticks' : 'Choose a move') + '</span>' : S.phase === 'throw' ? (S.turn === 0 || S.mode !== 'ai' ? '\u2014 throw the sticks' : 'is throwing\u2026') : '\u2014 ' + (human() ? 'choose a move' : 'is moving\u2026'));
      { const t = $('#ythrow'); if (document.activeElement === t) S.kept = true; t.disabled = !human() || S.phase !== 'throw'; if (S.kept && !t.disabled) { S.kept = false; A11Y.land(t); } } // your turn again: the focus comes back
      $('.yut-q').innerHTML = S.q.length ? '<p class="small">Throws to use' + (S.q.length > 1 ? ' (pick one)' : '') + ':</p><div class="row">' + S.q.map((v, k) => { const [nm, ko, a, en] = TH[v]; return '<button class="yut-chip" data-k="' + k + '" aria-pressed="' + (k === S.sel) + '"' + (human() ? '' : ' disabled') + '><img alt="" src="' + pic(a) + '"><b>' + nm + '</b> <span lang="ko">' + ko + '</span> <span class="small">' + en + ' \u00b7 ' + (v > 0 ? v : '\u22121') + '</span></button>'; }).join('') + '</div>' : '';
      root.querySelectorAll('.yut-chip').forEach(b => b.onclick = () => { S.sel = +b.dataset.k; render(); });
      $('.yut-opts').innerHTML = human() && opts.length ? '<div class="row">' + opts.map((o, k) => '<button class="btn ghost small-btn" data-o="' + k + '"' + (opts.length > 1 ? ' data-n="' + (k + 1) + '"' : '') + '>' + (o.from === null ? 'New piece' : (o.n > 1 ? o.n + ' pieces' : 'Piece') + ' on ' + where(o.from)) + ' \u2192 ' + where(o.to) + (o.r.sc ? ' (shortcut)' : '') + '</button>').join('') + '</div>' : '';
      $('.yut').classList.toggle('pick', human() && opts.length > 0); // the moves take the throw button's place
      root.querySelectorAll('.yut-opts [data-o]').forEach(b => b.onclick = () => choose(opts[+b.dataset.o]));
      if (S.sides) $('.yut-yards').innerHTML = S.sides.map((sd, si) => '<p><b class="pc' + si + '">' + esc(sideName(si)) + '</b> (' + NAMES[S.pick[si]] + '): ' + sd.p.filter(p => p.pos === null).length + ' waiting, ' + sd.p.filter(p => p.pos === 'OUT').length + ' home</p>').join('');
      const w = why(); if ($('.yut-why').innerHTML !== w) $('.yut-why').innerHTML = w;
      root.querySelectorAll('.yut-key [data-v]').forEach(e => e.classList.toggle('on', S.q.length > 0 && +e.dataset.v === (S.phase === 'throw' ? S.q[S.q.length - 1] : S.q[S.sel])));
      say($('.yut-log'), S.log);
      if (!human() && !S.over) ai();
    }
    const histTo = p => typeof p === 'number' ? [...Array(p).keys()].map(i => i + 1) : null;
    return { root, S, begin: () => start(), stop() { clearTimeout(timer); document.removeEventListener('keydown', key); },
      setup(me = [], them = [], script = [], log = '') {
        clearTimeout(timer); $('.mg-setup').hidden = true; $('.yut').hidden = false;
        S.sides = [me, them].map(list => ({ p: [0, 1, 2, 3].map(i => list[i] === undefined ? { pos: null, hist: [] } : { pos: list[i], hist: histTo(list[i]) }) }));
        Object.assign(S, { practice: true, script: script.slice(), trail: null, turn: 0, phase: 'throw', q: [], sel: 0, over: false, log, sticks: [1, 0, 1, 0] }); render();
      },
      endPractice(done) { if (!S.practice) return; S.practice = false; clearTimeout(timer); $('.yut').hidden = true; $('.mg-setup').hidden = false; } };
  }

  // =====================================================================
  // Shagai
  function shagai(root) {
    const F = { horse: ['Horse', 'морь', 'mori'], camel: ['Camel', 'тэмээ', 'temee'], sheep: ['Sheep', 'хонь', 'khoni'], goat: ['Goat', 'ямаа', 'yamaa'] }, FK = Object.keys(F);
    const ODDS = { horse: .12, camel: .13, sheep: .39, goat: .36 }, LEN = 7;
    const COL = ['#c8102e', '#1f5fb3', '#2e7d32', '#b26a00'], NM = ['You', 'Blue', 'Green', 'Gold'];
    const S = { mode: 'race', real: false, n: 2, pl: [], turn: 0, faces: ['horse', 'camel', 'sheep', 'goat'], over: true, log: '', tally: { horse: 0, camel: 0, sheep: 0, goat: 0 } };
    let timer = 0;
    root.innerHTML = '<div class="row"><span class="seg" role="group" aria-label="Game"><button data-g="race" aria-pressed="true">Horse Race</button><button data-g="four" aria-pressed="false">Four Shagai</button></span>' +
      '<label>Players <select id="sn"><option value="2">You and 1 more</option><option value="3">You and 2 more</option><option value="4">You and 3 more</option></select></label>' +
      '<label class="chk"><input type="checkbox" id="sreal"> Real bones (real odds)</label><button class="btn" id="sgo">Start</button></div>' +
      '<div class="sh-bones" aria-hidden="true"></div><p class="sh-faces" aria-live="polite"></p><canvas class="sh-track" width="900" height="260" role="img" aria-label="The race track"></canvas><div class="sh-scores"></div>' +
      '<p class="row"><button class="btn" id="stoss" aria-disabled="true">Toss the shagai</button> <span class="small keyhint">(Space)</span></p><p class="small sh-log" aria-live="polite"></p><p class="small sh-tally"></p>';
    const $ = s => root.querySelector(s), cv = $('.sh-track'), c = cv.getContext('2d');
    root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.mode = b.dataset.g; root.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); cv.hidden = S.mode !== 'race'; render(); });
    $('#sgo').onclick = () => { calmDown(); clearTimeout(timer); S.practice = false; S.script = []; S.n = +$('#sn').value; S.real = $('#sreal').checked; S.pl = [...Array(S.n)].map((_, i) => ({ name: NM[i], col: COL[i], pos: 0, score: 0 })); S.turn = 0; S.over = false; S.log = 'Your turn: toss the shagai.'; render(); $('#stoss').focus({ preventScroll: true }); show($('.sh-bones'), S.mode === 'race' ? cv : null, $('#stoss')); };
    $('#stoss').onclick = () => { if (!S.over && S.turn === 0) toss(); };
    const key = e => { if (e.code === 'Space' && !S.over && S.turn === 0 && !/INPUT|SELECT|BUTTON|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); toss(); } };
    document.addEventListener('keydown', key);
    function draw4() {
      if (S.script && S.script.length) return S.script.shift();
      if (S.real) return [0, 1, 2, 3].map(() => { let r = Math.random(); for (const k of FK) { r -= ODDS[k]; if (r <= 0) return k; } return 'goat'; });
      return shuffle(FK.flatMap(k => [k, k, k, k])).slice(0, 4);
    }
    function scoreFour(f) {
      const n = FK.map(k => f.filter(x => x === k).length).sort((a, b) => b - a);
      if (n[0] === 1) return [8, 'one of each animal']; if (n[0] === 4) return [4, 'all four the same']; if (n[0] === 3) return [3, 'three the same'];
      if (n[0] === 2 && n[1] === 2) return [2, 'two pairs']; return [1, 'one pair'];
    }
    function toss() {
      if (S.over) return; hit('sticks'); const f = draw4(), p = S.pl[S.turn]; S.faces = f; f.forEach(k => S.tally[k]++);
      const who = S.turn === 0 ? 'You' : p.name;
      if (S.mode === 'race') {
        const h = f.filter(x => x === 'horse').length; p.pos = Math.min(2 * LEN, p.pos + h);
        S.log = who + (h ? ' tossed ' + h + (h > 1 ? ' horses' : ' horse') + ' and moved ' + h + (h > 1 ? ' spaces.' : ' space.') : ' tossed no horses, so ' + (S.turn ? 'it stays' : 'you stay') + ' put.');
        if (h === 4) S.log += ' Four horses: the luckiest toss of all!';
        if (p.pos >= LEN && p.pos - h < LEN) S.log += ' ' + (S.turn ? 'Its' : 'Your') + ' horse turns for home.';
        if (p.pos >= 2 * LEN) return win(p);
      } else {
        const [pt, why] = scoreFour(f); p.score += pt; S.log = who + ' scored ' + pt + (pt > 1 ? ' points' : ' point') + ' for ' + why + '.';
        if (p.score >= 20) return win(p);
      }
      S.tosses = (S.tosses || 0) + 1; if (S.practice) { render(); return; }
      S.turn = (S.turn + 1) % S.n; if (S.turn === 0) S.log += ' Your turn.';
      render(); if (S.turn !== 0) { timer = setTimeout(toss, RM() ? 600 : 900); }
    }
    function win(p) {
      S.over = true; S.log += ' ' + (p === S.pl[0] ? 'You win!' : p.name + ' wins this time.');
      if (S.practice) { render(); return; }
      if (p === S.pl[0]) { data.shagai = data.shagai || { w: 0 }; data.shagai.w++; keep(); hit('gong'); } else hit('low');
      winner({ title: p.name + ' won!', text: S.mode === 'race' ? (p === S.pl[0] ? 'Your horse was the first one home.' : 'Its horse was the first one home. So close!') : p.score + ' points for four little bones.', animal: 'horse', happy: p === S.pl[0], again: () => $('#sgo').click(), back: () => $('#sgo') }); render();
    }
    function bone(k) {
      const b = document.createElement('canvas'); b.width = 120; b.height = 90; const g = b.getContext('2d');
      g.fillStyle = '#efe2c6'; g.strokeStyle = '#6b5233'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(20, 45); g.bezierCurveTo(16, 16, 50, 10, 62, 20); g.bezierCurveTo(78, 8, 106, 18, 102, 44); g.bezierCurveTo(106, 72, 78, 82, 62, 72); g.bezierCurveTo(46, 84, 16, 76, 20, 45); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#8a6c45'; g.fillStyle = '#d9c7a3'; g.lineWidth = 2.5;
      if (k === 'horse') { g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(58, 40, 28, 16, -.1, 0, 7); g.fill(); g.beginPath(); g.arc(60, 46, 26, 3.6, 5.9); g.stroke(); }
      if (k === 'camel') { g.beginPath(); g.moveTo(34, 52); g.quadraticCurveTo(48, 28, 60, 46); g.quadraticCurveTo(72, 28, 88, 52); g.stroke(); }
      if (k === 'sheep') { g.beginPath(); g.moveTo(32, 36); g.bezierCurveTo(52, 22, 54, 64, 90, 50); g.stroke(); g.beginPath(); g.moveTo(36, 56); g.lineTo(84, 34); g.stroke(); }
      if (k === 'goat') { g.beginPath(); g.ellipse(60, 46, 22, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#b9a37c'; g.beginPath(); g.ellipse(60, 47, 11, 6, 0, 0, 7); g.fill(); }
      return b;
    }
    function render() {
      const box = $('.sh-bones'); box.innerHTML = '';
      S.faces.forEach(k => { const d = document.createElement('div'); d.className = 'sh-bone' + (k === 'horse' && S.mode === 'race' ? ' hi' : ''); d.appendChild(bone(k)); const im = new Image(); im.alt = ''; im.src = pic(k); d.appendChild(im); d.insertAdjacentHTML('beforeend', '<b>' + F[k][0] + '</b><span lang="mn">' + F[k][1] + '</span>'); box.appendChild(d); });
      say($('.sh-faces'), 'The shagai landed: ' + S.faces.map(k => F[k][0].toLowerCase()).join(', ') + '.');
      $('#stoss').setAttribute('aria-disabled', S.over || S.turn !== 0); // not disabled, which would throw the focus off it while the others toss
      $('.sh-scores').innerHTML = S.pl.length ? '<p>' + S.pl.map((p, i) => '<b class="pc' + i + '">' + p.name + '</b>: ' + (S.mode === 'race' ? (p.pos >= 2 * LEN ? 'home' : p.pos < LEN ? p.pos + ' of ' + LEN + ' out' : (p.pos - LEN) + ' of ' + LEN + ' back') : p.score + ' points') + (i === S.turn && !S.over ? ' \u25c0' : '')).join(' \u00b7 ') + '</p>' : '<p class="small">Choose a game and press Start.</p>';
      say($('.sh-log'), S.log);
      const t = FK.reduce((a, k) => a + S.tally[k], 0);
      $('.sh-tally').textContent = t ? 'Every toss so far: ' + FK.map(k => F[k][0] + ' ' + Math.round(100 * S.tally[k] / t) + '%').join(', ') + ' (' + t + ' faces). ' + (S.real ? 'Real bones land on sheep and goat most often.' : 'A deck of 16 gives each animal the same chance.') : '';
      drawTrack();
    }
    function drawTrack() {
      if (S.mode !== 'race') return; const W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
      const z = Math.max(1, Math.min(2, 760 / (cv.clientWidth || W))), n = Math.max(2, S.pl.length || 2), lh = H / n, x0 = 70, dx = (W - 140) / LEN;
      for (let i = 0; i < n; i++) {
        const y = i * lh; c.fillStyle = i % 2 ? '#eadcc0' : '#f3e8d2'; c.fillRect(0, y, W, lh);
        for (let k = 0; k <= LEN; k++) { c.fillStyle = '#c9b48d'; c.beginPath(); c.ellipse(x0 + k * dx, y + lh - 14, 10, 6, 0, 0, 7); c.fill(); }
        c.fillStyle = '#6b5233'; c.font = '600 ' + 13 * z + 'px Fredoka, sans-serif'; c.textAlign = 'left'; c.fillText(k0(i), 8, y + 5 + 13 * z);
        const p = S.pl[i]; if (!p) continue;
        const k = p.pos <= LEN ? p.pos : 2 * LEN - p.pos, x = x0 + k * dx;
        c.save(); c.translate(x, y + lh - 12); const s = Math.min(.8, lh / 120); c.scale(s, s); PLUSH.draw(c, 'horse', 0, 0, 0, { flip: p.pos > LEN }); c.restore();
        c.fillStyle = p.col; c.beginPath(); c.arc(x, y + 12, 7, 0, 7); c.fill();
      }
      c.fillStyle = '#6b5233'; c.textAlign = 'center'; c.font = '600 ' + 12 * z + 'px Fredoka, sans-serif'; c.fillText('Start', x0, H - 2); c.fillText('Turn', x0 + LEN * dx, H - 2);
    }
    const k0 = i => (S.pl[i] ? S.pl[i].name : '');
    cv.hidden = false; render();
    const setMode = m => { S.mode = m; root.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x.dataset.g === m)); cv.hidden = m !== 'race'; };
    return { root, S, stop() { clearTimeout(timer); document.removeEventListener('keydown', key); },
      setup(mode, pos = 0, script = [], log = '', faces) { clearTimeout(timer); setMode(mode); S.n = 2; S.real = false; S.pl = [0, 1].map(i => ({ name: NM[i], col: COL[i], pos: i ? 0 : pos, score: 0 })); Object.assign(S, { practice: true, script: script.slice(), turn: 0, over: false, tosses: 0, log }); if (faces) S.faces = faces; render(); },
      endPractice() { if (!S.practice) return; S.practice = false; S.over = true; S.pl = []; S.log = 'Choose a game and press Start.'; setMode('race'); render(); show($('#sgo'), $('.sh-bones')); } };
  }

  // =====================================================================
  // Lantern riddles
  const RIDDLES = [
    ['I rode across the river on a kind friend\u2019s back, then jumped down to finish first.', ['The Rat', 'The Ox', 'The Cat'], 0, 'In most tellings the Rat rides on the Ox and leaps ahead at the end.', '#rat'],
    ['Strong and gentle, I carried a small passenger the whole way, and came second.', ['The Ox', 'The Horse', 'The Dog'], 0, 'The Ox is the second animal of the cycle.', '#ox'],
    ['I could have won, but I stopped to bring rain to thirsty fields.', ['The Dragon', 'The Snake', 'The Tiger'], 0, 'In the Chinese telling, the Dragon stops to help people and arrives fifth.', '#dragon'],
    ['Too small to swim, I hopped across on stones and a floating log.', ['The Rabbit', 'The Monkey', 'The Rooster'], 0, 'The Rabbit crossed the river by hopping and floating.', '#rabbit'],
    ['I hid, coiled on a hoof, and gave my rider a fright at the finish.', ['The Snake', 'The Rat', 'The Goat'], 0, 'The Snake surprised the Horse just before the line, so the Snake is sixth and the Horse seventh.', '#snake'],
    ['Three of us crossed the river together on a raft.', ['The Goat, Monkey and Rooster', 'The Rat, Ox and Tiger', 'The Dog, Pig and Horse'], 0, 'Many Chinese tellings say the Goat, Monkey and Rooster helped each other across.', '#goat'],
    ['In Vietnam I take the Rabbit\u2019s place in the twelve.', ['The Cat', 'The Water Buffalo', 'The Mouse'], 0, 'The Vietnamese cycle has the Cat instead of the Rabbit.', '#tellings'],
    ['In Vietnam I take the Ox\u2019s place, and I work in the rice fields.', ['The Water Buffalo', 'The Elephant', 'The Camel'], 0, 'The Vietnamese cycle has the Water Buffalo instead of the Ox.', '#tellings'],
    ['In Japan I run in the Pig\u2019s place.', ['The Wild Boar', 'The Bear', 'The Cat'], 0, 'The Japanese cycle has the wild boar (inoshishi).', '#tellings'],
    ['In the Kazakh telling I watched for the first light from a tall friend, and saw the sun first.', ['The Mouse', 'The Camel', 'The Snow Leopard'], 0, 'In the Kazakh telling the Mouse climbs up high and sees the sunrise before the Camel.', '#tellings'],
    ['Kazakh children know me in the Tiger\u2019s place: a cat of the high mountains.', ['The Snow Leopard', 'The Lion', 'The Lynx'], 0, 'The Kazakh cycle has the snow leopard (barys).', '#tellings'],
    ['Red outside and lucky inside, elders hand me to children at New Year.', ['A red envelope', 'A lantern', 'A firecracker'], 0, 'Red envelopes are hongbao in China, lì xì in Vietnam; in Korea the gift money is sebaetdon.', '#newyear'],
    ['Round white slices in a clear soup: eat me and you are a year older.', ['Tteokguk', 'Tangyuan', 'Buuz'], 0, 'Koreans eat tteokguk on the morning of Seollal.', '#ny-ko'],
    ['Square and green, wrapped in leaves and boiled through the night for Tết.', ['Bánh chưng', 'Niangao', 'Khapse'], 0, 'Families in northern Vietnam wrap and boil bánh chưng for many hours.', '#ny-vn'],
    ['On New Year\u2019s Eve in Japan I am rung one hundred and eight times.', ['A temple bell', 'A gong', 'A drum'], 0, 'Joya no kane: Buddhist temples ring their bells 108 times.', '#ny-jp'],
    ['Seven good things go into my pot each spring in Kazakhstan.', ['Nauryz kozhe', 'Guthuk', 'Tteokguk'], 0, 'Nauryz kozhe is made with seven ingredients for seven blessings.', '#ny-kz'],
    ['At Tsagaan Sar, younger people greet their elders by holding up my arms at the elbows.', ['Zolgokh', 'Sebae', 'Hatsum\u014dde'], 0, 'Zolgokh is the Mongolian New Year greeting.', '#ny-mn'],
    ['Wood, fire, earth, metal and water: five of us feed and check each other.', ['The five elements', 'The five senses', 'The five seasons'], 0, 'The five elements, 五行 (wǔxíng), pair with the animals.', '#home'],
    ['Twelve animals and five elements: count my years and I come round again.', ['Sixty years', 'Twelve years', 'One hundred years'], 0, 'Twelve animals and five elements make a 60-year cycle.', '#home'],
    ['Sweet and round, I am eaten under the first full moon of the year.', ['Tangyuan', 'Jiaozi', 'Mochi'], 0, 'Sweet rice balls are eaten at the Lantern Festival.', '#ny-cn'],
    ['I am tied up high with a red envelope; the lion jumps to eat me and scatters my leaves.', ['The lettuce greens', 'A paper lantern', 'A plum branch'], 0, '采青, plucking the greens, is a favourite part of the lion dance.', '#g-lion'],
    ['Pig, dog, sheep, cow and horse: my four sticks fall to name us.', ['Yunnori', 'Shagai', 'Mahjong'], 0, 'The yunnori throws are named after five animals.', '#g-yut'],
    ['Horse, camel, sheep and goat: I am a small bone that lands on one of them.', ['A shagai', 'A domino', 'A die'], 0, 'Shagai are ankle bones used for Mongolian games.', '#g-shagai'],
    ['I slept, I was not woken, and I have chased the winner ever since.', ['The Cat', 'The Dog', 'The Pig'], 0, 'In many tellings the Cat misses the race, which is said to be why cats chase rats.', '#tellings']
  ];
  // Traditional riddles that people in China grow up with, in our own English. [riddle, answers, the right one, why, link, the Chinese words]. "Today's riddle" and the links that friends send use the place in this list, so add new ones at the end.
  const OLD = [
    ['A rough little house with red curtains. Inside sleeps a chubby white baby.', ['A peanut', 'An egg', 'A walnut'], 0, 'The house is the shell, and the curtains are the thin red skin. The baby is the nut!', '', '麻屋子，红帐子，里面睡个白胖子。'],
    ['Seven or eight brothers sit around a pole. When they leave home, they tear their clothes.', ['Garlic', 'An orange', 'A bunch of bananas'], 0, 'The brothers are the cloves around the stem. Pull them apart, and the papery skin rips.', '', '兄弟七八个，围着柱子坐，大家一分手，衣服全扯破。'],
    ['A thousand threads, ten thousand threads. They fall in the water, and you cannot see one.', ['Rain', 'Noodles', 'Hair'], 0, 'Each falling drop looks like a thread, and in the pond they all disappear.', '', '千条线，万条线，掉进水里都不见。'],
    ['Sometimes I sit on the hill, sometimes I hang in a tree. Sometimes I am a round mirror, sometimes a thin sickle.', ['The moon', 'The sun', 'A kite'], 0, 'The moon changes its shape all month long. At the Lantern Festival it is round.', '', '有时落在山腰，有时挂在树梢，有时像面圆镜，有时像把镰刀。'],
    ['Lamps hang on a dark blue stone. Ask how many, and nobody can count them.', ['The stars', 'Fireflies', 'Lanterns'], 0, 'The stone is the night sky.', '', '青石板，板石青，青石板上挂明灯，若问明灯有多少，天下无人数得清。'],
    ['I look like flowers, but nobody plants me. I open and fall at once. Look for me in the coldest month.', ['Snow', 'Plum blossom', 'Cotton'], 0, 'A snowflake is the only flower that grows in the sky.', '', '像花花园不种它，花儿刚开就落下，春夏秋季它不长，寒冬腊月开白花。'],
    ['You cannot catch me, and I have no shadow. When I am small I shake the twigs. When I am big I push over houses.', ['The wind', 'A ghost', 'Thunder'], 0, 'You never see the wind, only what it moves.', '', '抓不住它的身子，看不到它的影子，小时摇动树枝，大时推倒房子。'],
    ['One pole and many beams, but no doors, no windows and no walls. It looks like a little pavilion, and keeps off rain and sun.', ['An umbrella', 'A mushroom', 'A tent'], 0, 'The beams are the ribs of the umbrella.', '', '一根柱子好些梁，没有门窗没有墙，好像一座小亭子，用它挡雨遮太阳。'],
    ['Flat and bright, I stand on the table. I always tell you if your face is dirty.', ['A mirror', 'A bowl of water', 'Your grandmother'], 0, 'A mirror never tells a lie. Your grandmother might tell you too!', '', '平又平，亮又亮，平平亮亮桌上放，它会告诉你，脸上脏不脏。'],
    ['Children look up at me in spring. When my thread breaks, I have no strength left, and the east wind takes me away.', ['A kite', 'A swallow', 'A paper lantern'], 0, 'Tanchun makes up this riddle at the Lantern Festival in Dream of the Red Chamber, a famous novel from the 1700s.', '#ny-cn', '阶下儿童仰面时，清明妆点最堪宜。游丝一断浑无力，莫向东风怨别离。'],
    ['My body is a tight roll, and my voice is thunder. Monsters run from me. You jump, you look back, and I am only ash.', ['A firecracker', 'A dragon', 'A drum'], 0, 'This one is from Dream of the Red Chamber too. Yuanchun sends it home from the palace for the Lantern Festival.', '#g-crackers', '能使妖魔胆尽摧，身如束帛气如雷。一声震得人方恐，回首相看已化灰。'],
    ['I wear a red hat and a coat of five colours. I am not in the opera, but I practise my singing every morning.', ['The Rooster', 'The Dragon', 'An opera singer'], 0, 'The hat is the red comb on the Rooster\u2019s head.', '#rooster', '头戴红帽子，身披五彩衣，从来不唱戏，喜欢吊嗓子。'],
    ['I am not old at all, but I have a long beard. I call everybody I meet \u201cMaaa\u201d.', ['The Goat', 'The Monkey', 'The Dog'], 0, 'In Chinese, m\u0101ma means mum. To a child, a bleating goat sounds as if it is calling for her.', '#goat', '年纪并不大，胡子一大把，不论遇见谁，总爱喊妈妈。'],
    ['My whiskers curl up, and I talk like a baby. I wash my face but never comb my hair. At night I need no lamp.', ['The Cat', 'The Rabbit', 'An owl'], 0, 'Cats see well when there is hardly any light.', '#tellings', '八字胡须往上翘，说话好像娃娃叫，只洗脸来不梳头，夜行不用灯光照。'],
    ['My feet leave plum flowers, and a curved sickle hangs behind me. I am taller sitting than standing.', ['The Dog', 'The Pig', 'The Ox'], 0, 'A paw print looks like a flower with five petals, and the sickle is the tail. A dog that sits up is taller than a dog on four legs.', '#dog', '粽子头，梅花脚，屁股挂把弯镰刀，坐着反比站着高。'],
    ['Long ears, a short tail, and a lip in three parts. I am shy, and I fill up on greens and radishes.', ['The Rabbit', 'The Rat', 'The Goat'], 0, 'In China people say a rabbit has three lips, because its upper lip is split in two.', '#rabbit', '耳朵长，尾巴短，红眼睛，白毛衫，三瓣嘴儿胆子小，青菜萝卜吃个饱。'],
    ['Two brothers, just as tall as each other. They get three meals a day, and never grow fat.', ['A pair of chopsticks', 'Two candles', 'Twins'], 0, 'They carry the food, but they never eat any.', '', '两个兄弟一般高，一日三餐不长膘。'],
    ['I have mountains but no trees, rivers but no water, and roads that nobody can walk on.', ['A map', 'A painting', 'A dream'], 0, 'On a map it is all drawn on paper.', '#places', '有山不见树，有河不见水，有路不能走，要走跑断腿。'],
    ['I wear a green coat, and my tummy is full of water. I have many, many children, and every one has a black face.', ['A watermelon', 'A frog', 'A pear'], 0, 'The children are the seeds.', '', '身穿绿衣裳，肚里水汪汪，生的子儿多，个个黑脸膛。'],
    ['A little girl stands in the middle of the water. She wears a pink dress and sits in a green boat.', ['A lotus flower', 'A swan', 'A goldfish'], 0, 'The green boat is the lotus leaf.', '', '一个小姑娘，生在水中央，身穿粉红衫，坐在绿船上。'],
    ['A hundred sisters, a thousand sisters. They all sleep in one bed, and each has a blanket of her own.', ['A pomegranate', 'A beehive', 'A pea pod'], 0, 'Each seed has its own thin red skin. With so many seeds, a pomegranate is a wish for a big family.', '#g-decorate', '百姐妹，千姐妹，同床睡，各盖被。'],
    ['The great general sits still in his tent. He lays out his maze, and waits for soldiers who fly.', ['A spider', 'A bee', 'A bat'], 0, 'The general is Zhuge Liang, the clever planner of the Three Kingdoms. The maze is the web.', '', '南阳诸葛亮，稳坐中军帐，摆起八卦阵，单捉飞来将。'],
    ['An old man with a bent back is stronger than anyone. He carries carts and horses all day long.', ['A bridge', 'The Ox', 'A camel'], 0, 'Many old Chinese bridges rise high in the middle, like a bent back.', '', '驼背公公，力大无穷；爱驮什么，车水马龙。'],
    ['One bite takes off the ox\u2019s tail. Which Chinese character is left?', ['告 (to tell)', '牛 (ox)', '口 (mouth)'], 0, 'Cut the tail off 牛, the ox, and write 口, a mouth, below it. Now it says 告, to tell. Riddles that hide a character are the classic kind at the Lantern Festival.', '#ox', '一口咬掉牛尾巴。'],
    ['Up and down are stuck together and cannot part. Which Chinese character am I?', ['卡 (stuck)', '上 (up)', '下 (down)'], 0, 'Put 上, up, on top of 下, down, and let them share one line. You get 卡, which really does mean stuck!', '', '上下难分。'],
    ['My bones are on the outside: my back, my hands and my feet.', ['A crab', 'A hedgehog', 'A fish'], 0, 'A crab wears its hard shell like armour.', '', '骨头骨脑骨眼睛，骨脚骨手骨背心。'],
    ['A little red bag, a little green bag. Some people are afraid of me, and some people love me.', ['A chilli pepper', 'A red envelope', 'A pair of socks'], 0, 'It depends on how hot you like your dinner!', '', '红口袋，绿口袋，有人怕，有人爱。'],
    ['Tall and green, with a round golden face. I smile at the sun every day, and nobody can count my children.', ['A sunflower', 'A banana tree', 'A lantern'], 0, 'People in China love to nibble sunflower seeds at New Year.', '#ny-cn', '高高个儿一身青，金黄圆脸喜盈盈，天天对着太阳笑，结的果实数不清。'],
    ['A bridge of seven colours hangs at the edge of the sky after the rain.', ['A rainbow', 'A kite string', 'The Dragon'], 0, 'You can only see it with the sun behind you and the rain in front of you.', '', '一座七彩桥，雨后挂天边。'],
    ['My hooves fly and my mane shakes. I pull the cart and carry the load. Farmers call me a partner, and riders call me a friend.', ['The Horse', 'The Ox', 'A camel'], 0, 'The Horse came seventh in the race, after a fright from the Snake.', '#horse', '四蹄飞奔鬃毛抖，拉车驮货多面手，农民夸它好伙伴，骑兵爱它如战友。'],
    ['My house has a front door and a back door, and I never close them. Lions do not scare me, but one tiny tiger does.', ['The Rat', 'The Rabbit', 'The Pig'], 0, 'The tiny tiger is a cat!', '#rat', '它家住在弯弯里，前门后门都不关，狮子豺狼都不怕，只怕小虎下了山。'],
    ['I have a head but no neck, and my body is cold. I have wings but cannot fly, and I travel with no feet.', ['A fish', 'A snake', 'A snowman'], 0, 'The wings are its fins. Fish are on many New Year tables, because the word for fish sounds like \u201cmore than enough\u201d.', '#g-lohei', '有头没有颈，身上冷冰冰，有翅不能飞，无脚也能行。']
  ];
  function riddles(root) {
    let set = [], lit = new Set(), tries = {}, open = -1;
    // Today's riddle: the same one for everybody, a new one at midnight. A link (#g-riddles!r=5) opens the riddle a friend chose.
    const now = new Date(), no = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5), rec = () => data.riddles = data.riddles || { best: 0 };
    const dr = /^#g-riddles!r=(\d{1,3})$/.exec(location.hash), sent = dr && OLD[dr[1]] ? +dr[1] : -1, daily = no * 11 % OLD.length;
    const row = () => { const v = (data.riddles || {}).dd || 0, d = Math.floor(v / 1000); return { done: d === no, n: d >= no - 1 ? v % 1000 : 0 }; };
    const zh = t => t ? '<p class="rd-zh" lang="zh-Hans" data-l10n="off">' + t + '</p>' : '';
    function one(box, at, friend) {
      const q = OLD[at], order = shuffle([0, 1, 2]), bad = new Set(); let told = !friend && row().done;
      const paint = focus => {
        const n = row().n;
        box.innerHTML = '<h3>' + (friend ? 'A friend sent you this riddle' : 'Today\u2019s riddle') + '</h3><p class="lan-text">' + esc(q[0]) + '</p>' + zh(q[5]) +
          (told ? '<p class="rd-why"><b>' + esc(q[1][q[2]]) + '.</b> <span>' + esc(q[3]) + '</span>' + (q[4] ? ' <a href="' + q[4] + '">Find out more</a>' : '') + '</p>' + (!friend && n ? '<p class="small"><span>' + (n > 1 ? n + ' days in a row!' : 'Come back tomorrow for a new one.') + '</span></p>' : '')
            : '<div class="row">' + order.map(k => '<button class="btn ghost" type="button" data-t="' + k + '"' + (bad.has(k) ? ' disabled' : '') + '>' + esc(q[1][k]) + '</button>').join('') + '</div>' + (bad.size ? '<p class="small">Not that one. Try again!</p>' : '')) +
          '<p class="row"><button class="btn' + (told ? '' : ' ghost') + ' sm-btn" type="button" data-send>Send it to a friend</button></p><p class="small rd-say" role="status"></p>';
        box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = +b.dataset.t; if (k === q[2]) { told = true; hit('chime'); if (!friend && !row().done) { const m = row().n + 1; rec().dd = no * 1000 + Math.min(999, m); keep(); } } else { bad.add(k); hit('low'); } paint(true); });
        box.querySelector('[data-send]').onclick = () => { const url = INVITE.SITE_URL + '#g-riddles!r=' + at, text = L10N.T('Can you solve this lantern riddle?') + ' ' + L10N.T(q[0]); INVITE.send.open(text, url, { page: INVITE.SITE_URL + 'games/lantern-riddles/' }); };
        if (focus) { const f = box.querySelector(told ? '[data-send]' : '[data-t]:not([disabled])'); if (f) f.focus({ preventScroll: true }); }
      }; paint();
    }
    root.innerHTML = '<div class="rd-top">' + (sent >= 0 ? '<div class="lan-card rd-one" data-rd="sent"></div>' : '') + '<div class="lan-card rd-one" data-rd="day"></div></div><p>Twelve lanterns hang tonight. Open one to read its riddle. Light all twelve!</p><div class="lan-row" role="group" aria-label="Lanterns"></div><div class="lan-q" aria-live="polite"></div><p class="row"><span class="lan-count"></span><button class="btn ghost" id="lnew">New lanterns</button></p>';
    const $ = s => root.querySelector(s); one($('[data-rd=day]'), daily, false); if (sent >= 0) one($('[data-rd=sent]'), sent, true);
    $('#lnew').onclick = () => { deal(); };
    function deal() { set = shuffle([...shuffle(OLD.filter((x, i) => i !== daily && i !== sent)).slice(0, 7), ...shuffle(RIDDLES.slice()).slice(0, 5)]).map(r => ({ r, order: shuffle([0, 1, 2]) })); /* seven traditional ones, and five about the race and New Year */ lit = new Set(); tries = {}; open = -1; draw(); }
    const LSVG = (on, i) => '<svg viewBox="0 0 60 92" aria-hidden="true"><line x1="30" y1="0" x2="30" y2="10" stroke="currentColor" stroke-width="2"/><rect x="20" y="10" width="20" height="7" rx="2" fill="#d4a017"/><ellipse cx="30" cy="44" rx="26" ry="27" fill="' + (on ? '#e8202f' : '#7a2430') + '"/>' +
      '<path d="M30 17V71M14 22Q4 44 14 66M46 22Q56 44 46 66" stroke="' + (on ? '#ff9a7a' : '#5a1a22') + '" stroke-width="2" fill="none"/>' + (on ? '<ellipse cx="30" cy="44" rx="12" ry="16" fill="#ffd34a" opacity=".55"/>' : '') + '<text x="30" y="50" text-anchor="middle" font-size="16" fill="' + (on ? '#fff3b0' : '#e8b7a8') + '">' + (on ? '福' : i + 1) + '</text><rect x="20" y="70" width="20" height="6" rx="2" fill="#d4a017"/><path d="M26 76v14M30 76v16M34 76v14" stroke="#d4a017" stroke-width="2"/></svg>';
    function draw() {
      $('.lan-row').innerHTML = set.map((s, i) => '<button class="lan' + (lit.has(i) ? ' on' : '') + (open === i ? ' open' : '') + '" data-i="' + i + '" aria-label="Lantern ' + (i + 1) + (lit.has(i) ? ', solved' : '') + '">' + LSVG(lit.has(i), i) + '</button>').join('');
      root.querySelectorAll('.lan').forEach(b => b.onclick = () => { open = +b.dataset.i; draw(); const f = root.querySelector('.lan-q button'); f && f.focus(); });
      $('.lan-count').textContent = lit.size + ' of 12 lanterns lit';
      if (open < 0) { $('.lan-q').innerHTML = '<p class="small">Choose a lantern.</p>'; return; }
      const { r, order } = set[open];
      if (lit.has(open)) { $('.lan-q').innerHTML = '<div class="lan-card ok"><p class="lan-text">' + esc(r[0]) + '</p>' + zh(r[5]) + '<p><b>' + esc(r[1][r[2]]) + '.</b> ' + esc(r[3]) + (r[4] ? ' <a href="' + r[4] + '">Find out more</a>' : '') + '</p>' + (lit.size === 12 ? '<p class="lan-all">All twelve lanterns are lit! 元宵节快乐 (Yuánxiāo jié kuàilè): Happy Lantern Festival!</p>' : '') + '</div>'; return; }
      $('.lan-q').innerHTML = '<div class="lan-card"><p class="kicker">Lantern ' + (open + 1) + '</p><p class="lan-text">' + esc(r[0]) + '</p>' + zh(r[5]) + '<div class="row">' + order.map(k => '<button class="btn ghost" data-k="' + k + '"' + (tries[open] && tries[open].has(k) ? ' disabled' : '') + '>' + esc(r[1][k]) + '</button>').join('') + '</div>' + (tries[open] ? '<p class="small">Not that one. Try again!</p>' : '') + '</div>';
      root.querySelectorAll('.lan-q [data-k]').forEach(b => b.onclick = () => {
        if (+b.dataset.k === r[2]) { lit.add(open); hit('chime'); data.riddles = data.riddles || { best: 0 }; if (lit.size > data.riddles.best) { data.riddles.best = lit.size; keep(); } }
        else { (tries[open] = tries[open] || new Set()).add(+b.dataset.k); hit('low'); const el = root.querySelector('.lan[data-i="' + open + '"]'); el && el.classList.add('sway'); }
        draw(); const f = root.querySelector('.lan-q a, .lan-q button:not([disabled])') || root.querySelector('.lan:not(.on)'); f && f.focus();
      });
    }
    deal();
    return { root, get open() { return open; }, get lit() { return lit.size; }, stop() {} };
  }

  // =====================================================================
  // New Year kitchen
  const DISHES = [
    { id: 'jiaozi', name: 'Jiaozi', local: '饺子', where: 'China · Spring Festival', meaning: 'In northern China, families fold dumplings together on New Year\u2019s Eve. Their shape is said to look like old silver ingots, a wish for a prosperous year, and some families hide a coin inside one for luck.',
      steps: [['Mix the filling', 'Minced pork with chopped cabbage or Chinese leek is a favourite in the north.'], ['Make the dough', 'Flour and water, kneaded and left to rest.'], ['Roll the wrappers', 'Small, thin rounds, a little thicker in the middle.'], ['Fill and fold', 'Pinch the edges shut. Many families fold them into the shape of silver ingots.'], ['Boil the dumplings', 'Cook them in a big pot of boiling water until they float.'], ['Share them on New Year\u2019s Eve', 'The whole family eats together at the reunion dinner.']],
      src: [['Wikipedia: Jiaozi', 'https://en.wikipedia.org/wiki/Jiaozi'], ['Asia for Educators (Columbia): The Lunar New Year', 'https://afe.easia.columbia.edu/special/china_general_lunar.htm']] },
    { id: 'banhchung', name: 'Bánh chưng', local: 'bánh chưng', where: 'Vietnam · Tết', meaning: 'The square cake stands for the earth, in the old legend of Prince Lang Liêu, who made it for his father the king. Families sit up together around the pot while it boils.',
      steps: [['Soak the rice and beans', 'Glutinous rice soaks overnight; mung beans soak for a couple of hours.'], ['Season the pork', 'Pork belly with salt, pepper and shallots.'], ['Line the mould with leaves', 'Clean lá dong leaves go into a square wooden mould.'], ['Fill in layers', 'Rice, then mung beans, then pork, then mung beans, then rice.'], ['Fold and tie', 'Fold the leaves over and tie the cake with bamboo strings.'], ['Boil it for hours', 'Eight to twelve hours, adding water as it boils away.'], ['Press, cool and offer', 'Press out the water and place cakes on the ancestors\u2019 altar before eating.']],
      src: [['Wikipedia: Bánh chưng', 'https://en.wikipedia.org/wiki/B%C3%A1nh_ch%C6%B0ng'], ['Saigoneer: Learn to wrap bánh chưng in one of Hanoi\u2019s oldest villages', 'https://saigoneer.com/saigon-food-culture/25395-this-t%E1%BA%BFt,-learn-to-wrap-b%C3%A1nh-ch%C6%B0ng-in-one-of-hanoi-s-oldest-villages']] },
    { id: 'tteokguk', name: 'Tteokguk', local: '떡국', where: 'Korea · Seollal', meaning: 'The white rice cakes and clear broth stand for a clean, fresh start, and the round slices for good fortune. People say a bowl on Seollal morning makes you a year older.',
      steps: [['Simmer the broth', 'Beef in water for a clear broth (some families use anchovy and kelp).'], ['Soak the rice cakes', 'Long white garaetteok, sliced into thin ovals.'], ['Make the egg garnish', 'Fry the yolks and whites into thin sheets and slice them into strips.'], ['Boil the rice cakes', 'Add them to the boiling broth until they are soft.'], ['Serve and garnish', 'Top each bowl with egg, beef, green onion and strips of gim (seaweed).'], ['Eat it on Seollal morning', 'After charye and sebae, the family shares the soup.']],
      src: [['Korea.net: Seollal and tteokguk', 'https://www.korea.net/NewsFocus/Culture/view?articleId=132527'], ['Wikipedia: Tteokguk', 'https://en.wikipedia.org/wiki/Tteokguk']] },
    { id: 'buuz', name: 'Buuz', local: 'бууз', where: 'Mongolia · Tsagaan Sar', meaning: 'Families make hundreds, even more than a thousand, so that every visiting relative and guest is welcomed with a steaming plate.',
      steps: [['Mince the meat', 'Mutton or beef with onion, garlic and salt.'], ['Make the dough', 'A firm dough of flour and water.'], ['Roll small circles', 'One for each dumpling.'], ['Fill and pleat', 'Fold the dough round the meat in pleats, leaving a small opening at the top.'], ['Freeze them outside', 'Weeks ahead, trays are left out in the winter cold to freeze.'], ['Steam for the guests', 'Steam them as visitors arrive, and eat them by hand.']],
      src: [['Wikipedia: Buuz', 'https://en.wikipedia.org/wiki/Buuz'], ['World Vision: Recipe for buuz, Mongolian dumplings', 'https://www.worldvision.org/blog/recipe-buuz-traditional-mongolian-dumplings']] },
    { id: 'kozhe', name: 'Nauryz kozhe', local: 'наурыз көже', where: 'Kazakhstan · Nauryz', meaning: 'Made with seven ingredients, each standing for a blessing hoped for in the new year, such as health, strength and wisdom.',
      steps: [['Soak the grains', 'Wheat or rice, soaked in water.'], ['Boil the grains', 'Cook them until they are soft.'], ['Cook the meat', 'Lamb or beef, cooked separately.'], ['Simmer together', 'Add the meat to the grains and simmer until thick.'], ['Add the milk', 'Stir in milk and the last of the seven ingredients.'], ['Share it hot', 'Serve family, friends and neighbours; elders are served first.']],
      src: [['e-history.kz: Nauryz kozhe, a spring dish', 'https://e-history.kz/en/news/show/339074']] }
  ];
  function kitchen(root, g, foot) {
    root.innerHTML = '<div class="kit-choose"><p>Choose a dish to make.</p><div class="kit-dishes"></div></div><div class="kit-work"></div>';
    const $ = s => root.querySelector(s);
    // The list of dishes and the dish being made take turns, so the guide always stands right above what it talks about.
    const list = () => { $('.kit-dishes').innerHTML = DISHES.map(d => '<button class="kit-d" data-d="' + d.id + '"><canvas width="120" height="80" data-dish="' + d.id + '" aria-hidden="true"></canvas><b>' + esc(d.name) + '</b><span class="small">' + esc(d.where) + '</span>' + (data.kitchen && data.kitchen[d.id] ? '<span class="mg-best">Cooked \u2713</span>' : '') + '</button>').join('');
    root.querySelectorAll('canvas[data-dish]').forEach(cv => dish(cv.getContext('2d'), cv.dataset.dish, 120, 80, 1));
    root.querySelectorAll('.kit-d').forEach(b => b.onclick = () => make(DISHES.find(d => d.id === b.dataset.d))); };
    const choose = d => { $('.kit-work').innerHTML = ''; $('.kit-choose').hidden = false; list(); foot.innerHTML = aboutHTML(g); A11Y.land('.kit-d[data-d="' + d.id + '"]'); root.scrollIntoView({ block: 'start' }); };
    list();
    function make(d) {
      foot.innerHTML = aboutHTML(g, d.src);
      const n = d.steps.length; let pool = shuffle(d.steps.map((s, i) => i)); if (pool.every((v, i) => v === i)) pool.reverse();
      let placed = [], locked = new Set(), checks = 0, calm = 0;
      $('.kit-choose').hidden = true;
      const w = $('.kit-work'); w.innerHTML = '<div class="kit-card"><div class="kit-in"></div><p class="kit-msg" role="status"></p><div class="kit-low"></div></div>'; // the message box stays while the card around it is drawn again
      function draw(msg) {
        w.querySelector('.kit-in').innerHTML = '<h3>' + esc(d.name) + ' <span>' + esc(d.local) + '</span></h3><p class="small">' + esc(d.where) + '</p><p>Tap the steps in the order you would do them.</p>' +
          '<ol class="kit-slots">' + [...Array(n)].map((_, i) => { const s = placed[i]; return '<li>' + (s === undefined ? '<span class="kit-empty">Step ' + (i + 1) + '</span>' : '<button class="kit-step' + (locked.has(i) ? ' ok' : '') + '" data-back="' + i + '"' + (locked.has(i) ? ' disabled' : '') + '><b>' + esc(d.steps[s][0]) + '</b>' + (locked.has(i) ? '<span class="small">' + esc(d.steps[s][1]) + '</span>' : '') + '</button>') + '</li>'; }).join('') + '</ol>';
        // "Check my order" is always there and never moves: if it went away after a check, a second tap would land on the button that took its place.
        const full = placed.length === n;
        w.querySelector('.kit-low').innerHTML = '<div class="kit-pool">' + pool.map(s => '<button class="kit-step" data-s="' + s + '"><b>' + esc(d.steps[s][0]) + '</b></button>').join('') + '</div>' +
          '<p class="row"><button class="btn" id="kcheck"' + (full ? '' : ' aria-disabled="true"') + '>Check my order</button> <button class="btn ghost" id="kback">Choose another dish</button></p>'; w.querySelector('.kit-msg').textContent = msg || '';
        w.querySelectorAll('[data-s]').forEach(b => b.onclick = e => { if (e.detail && performance.now() < calm) return; const s = +b.dataset.s; pool = pool.filter(x => x !== s); placed.push(s); hit('click'); draw(); const f = w.querySelector('[data-s]') || w.querySelector('#kcheck'); f && f.focus(); });
        w.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { const i = +b.dataset.back; pool = pool.concat(placed.splice(i)); draw(); const f = w.querySelector('[data-s]'); f && f.focus(); });
        w.querySelector('#kcheck').onclick = () => { if (full) return check(); w.querySelector('.kit-msg').textContent = 'Fill every step first, then check your order.'; };
        w.querySelector('#kback').onclick = e => { if (!e.detail || performance.now() >= calm) choose(d); }; // detail 0: a key or a switch, not a tap
      }
      function check() {
        checks++; calm = performance.now() + 450; /* the page moves under the finger: a double tap must not press what comes next */ let i = 0; while (i < n && placed[i] === i) i++;
        if (i === n) return cook();
        pool = shuffle(pool.concat(placed.slice(i))); placed = placed.slice(0, i); locked = new Set([...Array(i).keys()]);
        hit('low'); draw(i ? 'The first ' + (i > 1 ? i + ' steps are' : 'step is') + ' right. The rest are back in the pile: try again.' : 'The first step is not right yet. The steps are back in the pile: try again.'); A11Y.land('.kit-pool [data-s]');
      }
      function cook() {
        hit('chime'); data.kitchen = data.kitchen || {}; const first = !data.kitchen[d.id]; data.kitchen[d.id] = Math.min(data.kitchen[d.id] || 99, checks); keep();
        w.innerHTML = '<div class="kit-card done"><canvas width="360" height="220" aria-hidden="true"></canvas><h3>Your ' + esc(d.name) + ' is ready!</h3><p>' + esc(d.meaning) + '</p><ol>' + d.steps.map(s => '<li><b>' + esc(s[0]) + '.</b> ' + esc(s[1]) + '</li>').join('') + '</ol><p class="small">' + (checks === 1 ? 'Every step right first time!' : 'Done in ' + checks + ' tries.') + (first ? ' A new dish for your recipe book.' : '') + '</p><p class="row"><button class="btn" id="kback2">Make another dish</button> <a class="btn ghost" href="#newyear">New Year customs</a></p></div>';
        const cv = w.querySelector('canvas'), cc = cv.getContext('2d'); let t0 = performance.now(), raf = 0;
        const loop = now => { const t = (now - t0) / 1000; cc.clearRect(0, 0, 360, 220); dish(cc, d.id, 360, 220, 1, t); if (!RM() && t < 6 && document.body.contains(cv)) raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
        w.querySelector('#kback2').onclick = () => { cancelAnimationFrame(raf); choose(d); };
        w.querySelector('h3').setAttribute('tabindex', '-1'); w.querySelector('h3').focus({ preventScroll: true }); (root.querySelector('.coach') || w).scrollIntoView({ block: 'start' });
      }
      draw(); (root.querySelector('.coach') || w).scrollIntoView({ block: 'start' }); const f = w.querySelector('[data-s]'); f && f.focus({ preventScroll: true });
    }
    return { root, stop() {} };
  }
  // simple drawings of each dish; t animates steam
  function dish(c, id, W, H, k, t = 0) {
    const s = Math.min(W / 120, H / 80); c.save(); c.scale(s, s);
    const steam = () => { c.strokeStyle = 'rgba(160,160,160,.55)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = 44 + i * 16, ph = t * 2 + i; c.beginPath(); c.moveTo(x, 30); c.bezierCurveTo(x - 5, 22 - Math.sin(ph) * 2, x + 5, 16, x, 8 - (t * 3 % 4)); c.stroke(); } };
    const plate = (col) => { c.fillStyle = col || '#f5f0e6'; c.beginPath(); c.ellipse(60, 58, 50, 14, 0, 0, 7); c.fill(); c.strokeStyle = '#c9b48d'; c.lineWidth = 1.5; c.stroke(); };
    const bowl = (soup) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(60, 40, 40, 11, 0, 0, 7); c.fill(); c.fillStyle = soup; c.beginPath(); c.ellipse(60, 40, 35, 8, 0, 0, 7); c.fill(); c.fillStyle = '#e8e2d4'; c.beginPath(); c.moveTo(20, 40); c.quadraticCurveTo(24, 70, 60, 70); c.quadraticCurveTo(96, 70, 100, 40); c.quadraticCurveTo(60, 52, 20, 40); c.fill(); c.strokeStyle = '#2e5aa8'; c.lineWidth = 2; c.beginPath(); c.moveTo(26, 52); c.quadraticCurveTo(60, 66, 94, 52); c.stroke(); };
    if (id === 'jiaozi' || id === 'buuz') {
      plate(); for (let i = 0; i < 5; i++) { const x = 30 + i * 15, y = 52 - (i % 2) * 6; c.fillStyle = '#fbf6ea'; c.strokeStyle = '#cdbb98'; c.lineWidth = 1.2; c.beginPath();
        if (id === 'jiaozi') { c.moveTo(x - 9, y + 4); c.quadraticCurveTo(x, y - 12, x + 9, y + 4); c.quadraticCurveTo(x, y + 8, x - 9, y + 4); }
        else { c.ellipse(x, y, 8, 7, 0, 0, 7); }
        c.fill(); c.stroke(); if (id === 'buuz') { c.fillStyle = '#9a6a42'; c.beginPath(); c.arc(x, y - 5, 2, 0, 7); c.fill(); } }
      steam();
    } else if (id === 'banhchung') {
      plate(); c.fillStyle = '#3f8a3a'; c.fillRect(38, 22, 44, 34); c.strokeStyle = '#2a5e27'; c.lineWidth = 2; c.strokeRect(38, 22, 44, 34);
      c.strokeStyle = '#d9c38c'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(52, 22); c.lineTo(52, 56); c.moveTo(68, 22); c.lineTo(68, 56); c.moveTo(38, 33); c.lineTo(82, 33); c.moveTo(38, 45); c.lineTo(82, 45); c.stroke();
    } else if (id === 'tteokguk') {
      bowl('#f3eddc'); for (let i = 0; i < 6; i++) { c.fillStyle = '#fff'; c.strokeStyle = '#ddd'; c.beginPath(); c.ellipse(42 + i * 7, 39 + (i % 2) * 3, 6, 3.4, .3, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = '#f2c230'; c.fillRect(52, 35, 14, 2); c.fillStyle = '#fff6cf'; c.fillRect(56, 41, 12, 2); c.fillStyle = '#2e3b2a'; c.fillRect(64, 36, 8, 2); c.fillStyle = '#5aa64a'; c.fillRect(46, 37, 6, 2); steam();
    } else if (id === 'kozhe') {
      bowl('#efe6cf'); c.fillStyle = '#c99a5a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(40 + i * 5, 38 + (i % 3), 1.6, 0, 7); c.fill(); } c.fillStyle = '#8a5a3a'; c.beginPath(); c.arc(62, 39, 3.5, 0, 7); c.fill(); c.beginPath(); c.arc(72, 41, 3, 0, 7); c.fill(); steam();
    }
    c.restore();
  }

  // =====================================================================
  // Kawaii Stuffed-Animal Southern Lion Dance Lion (醒狮) — shared by #g-lion & #games card portrait
  const LION_INK = '#2a1712', LION_SEAM = 'rgba(58,28,18,0.38)';
  // The lions of the Southern lion dance have the colours of heroes from the Three Kingdoms. c: main colour, its shadow, trim, second colour. days: how many days of drumming in a row bring it; the last one comes from winning the New Year show.
  const LIONS = [
    { name: 'Red lion', who: 'The red lion is Guan Yu: brave, wise and true to his friends.', c: ['#dc1f2e', '#a41220', '#f5b82e', '#38a89d'], days: 0 },
    { name: 'Golden lion', who: 'The golden lion is Liu Bei, the eldest: kind, calm and lucky.', c: ['#f0a81c', '#b87408', '#fff0b8', '#c8283a'], days: 2 },
    { name: 'Black lion', who: 'The black lion is Zhang Fei, the youngest: fierce, loud and loyal.', c: ['#3b3a4a', '#1d1c28', '#e9e4da', '#2f9e6e'], days: 3 },
    { name: 'Green lion', who: 'The green lion is Zhao Yun: calm in danger, and always ready to help.', c: ['#2f9a52', '#196435', '#ffd24a', '#e8503a'], days: 5 },
    { name: 'Blue lion', who: 'The blue lion is Ma Chao: quick, and splendid to look at.', c: ['#2f86d4', '#17558f', '#ffe08a', '#f07a3a'], days: 7 },
    { name: 'New Year lion', who: 'This lion has danced in the New Year show.', c: ['#e0467e', '#9c1f50', '#ffd24a', '#7a4fc4'], days: 0, show: true }];
  let lionBodyCv = null, lionSilCv = null, lionCv = null, lionAt = 0; // lionCv: the finished lion, redrawn at most 30 times a second
  function pEll(c, x, y, rx, ry, fill, rot = 0) {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), rot, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  }
  function pFill(c, x, y, r, col) {
    const g = c.createRadialGradient(x - r * .38, y - r * .44, r * .08, x, y, r * 1.18);
    g.addColorStop(0, PLUSH.mix(col, '#ffffff', .46));
    g.addColorStop(.56, col);
    g.addColorStop(1, PLUSH.mix(col, '#1e0e0a', .22));
    return g;
  }
  function pSheen(c, x, y, rx, ry, rot = -.32) {
    c.save(); c.globalAlpha = .22;
    pEll(c, x - rx * .28, y - ry * .34, rx * .42, ry * .22, '#ffffff', rot);
    c.restore();
  }
  function pSeam(c, x0, y0, cx, cy, x1, y1, w = 2.2) {
    c.save(); c.setLineDash([4.2, 4.6]); c.strokeStyle = LION_SEAM; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
    c.restore();
  }
  function paintLionParts(bc, st, headOnly) {
    // Chibi 3/4 Plush Lion-Dance Cub (oversized expressive 3/4 face, big amber-ringed kawaii eyes,
    // fluffy cream eyebrows & moustache, joyful open mouth, short conical striped horn, flower-jade medallion,
    // dangling cheek bells, layered scalloped teal/gold/red cape, fur-cuffed limbs & chubby golden animal paws!)
    const open = st.sleepy ? .04 : (.28 + Math.max(0, Math.min(1.15, st.mouth || 0)) * .78);
    const stepT = st.step || 0;
    const [RED, DARK_RED, GOLD, TEAL] = (LIONS[st.pal || 0] || LIONS[0]).c, PAW = '#f2ad32', PAW_DARK = '#c98218';
    const CREAM = '#fff8ea', CREAM_SHADE = '#e5cfa8';

    // Fluffy plush fur-cuff helper (overlapping soft tufts with warm cream shading)
    const furBand = (pts, r = 5.6, shade = true) => {
      const dense = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * .7)));
        for (let s = 0; s < steps; s++) {
          const k = s / steps;
          dense.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, i + k]);
        }
      }
      dense.push([...pts[pts.length - 1], pts.length]);
      if (shade) {
        bc.fillStyle = 'rgba(92,14,20,0.34)';
        for (const [px, py, idx] of dense) {
          const rr = r * (.94 + Math.sin(idx * 4.7) * .1);
          bc.beginPath(); bc.arc(px, py + 2.2, rr + .5, 0, Math.PI * 2); bc.fill();
        }
      }
      bc.fillStyle = CREAM_SHADE;
      for (const [px, py, idx] of dense) {
        const rr = r * (.94 + Math.sin(idx * 4.7) * .1);
        bc.beginPath(); bc.arc(px, py + 1.1, rr, 0, Math.PI * 2); bc.fill();
      }
      for (const [px, py, idx] of dense) {
        const rr = r * (.84 + Math.sin(idx * 4.7) * .1);
        pEll(bc, px, py - .2, rr, rr * .92, pFill(bc, px, py - .2, rr, CREAM));
      }
    };

    // Chubby golden animal paw with cute rounded toes!
    const drawGoldenPaw = (x, y, rx, ry, rot, dark, showPad) => {
      bc.save(); bc.translate(x, y); bc.rotate(rot);
      const col = dark ? PAW_DARK : PAW;
      pEll(bc, 0, 0, rx, ry, pFill(bc, 0, 0, rx, col));
      if (showPad) {
        // Raised waving paw showing cute brown toe-beans!
        pEll(bc, -1, 2, rx * .46, ry * .38, '#7a3e18');
        for (const [tx, ty] of [[-rx * .42, -ry * .34], [0, -ry * .48], [rx * .42, -ry * .32]]) {
          pEll(bc, tx, ty, rx * .19, ry * .19, '#7a3e18');
        }
      } else {
        bc.strokeStyle = '#8c4e14'; bc.lineWidth = 1.9; bc.lineCap = 'round';
        for (const dx of [rx * .18, rx * .48]) {
          bc.beginPath(); bc.moveTo(dx, ry * .15); bc.quadraticCurveTo(dx + 2, ry * .62, dx - 1, ry * .85); bc.stroke();
        }
      }
      bc.restore();
    };

    // Little golden jingle bell + silk tassel helper
    const drawBell = (bx, by, r, sway = 0) => {
      bc.save(); bc.translate(bx, by); bc.rotate(sway);
      pEll(bc, 0, 0, r, r, pFill(bc, 0, 0, r, GOLD));
      bc.strokeStyle = '#7a4410'; bc.lineWidth = 1.5;
      bc.beginPath(); bc.moveTo(-r * .85, r * .1); bc.quadraticCurveTo(0, r * .35, r * .85, r * .1); bc.stroke();
      pEll(bc, 0, r * .45, r * .24, r * .24, '#4a2210');
      bc.restore();
    };

    if (!headOnly) {
      const sw = Math.sin(stepT);

      // 1. Perky Upward Flame/Brush Tail at the rump (fluffy cream outer fur + crimson inner tuft!)
      const tw = Math.sin(stepT * 1.4) * .12;
      bc.save(); bc.translate(-98, 22); bc.rotate(-.25 + tw);
      bc.fillStyle = pFill(bc, -10, -16, 22, CREAM);
      bc.beginPath();
      bc.moveTo(4, 6);
      bc.quadraticCurveTo(-22, 4, -22, -26);
      bc.quadraticCurveTo(-12, -18, -10, -32);
      bc.quadraticCurveTo(4, -18, 8, 2);
      bc.closePath(); bc.fill();
      bc.fillStyle = RED;
      bc.beginPath();
      bc.moveTo(2, 4); bc.quadraticCurveTo(-13, 2, -13, -15); bc.quadraticCurveTo(-2, -10, 4, 2);
      bc.closePath(); bc.fill();
      bc.restore();

      // 2. Far Hind Leg & Far Front Arm (dancing prance!)
      const drawHindLeg = (lx, ly, ph, dark) => {
        const dx = Math.sin(stepT + ph) * 4.5, dy = Math.max(0, -Math.cos(stepT + ph)) * 4.5;
        const col = dark ? DARK_RED : RED;
        bc.save(); bc.translate(lx + dx, ly - dy);
        bc.fillStyle = pFill(bc, 0, 14, 16, col);
        bc.beginPath(); bc.roundRect(-13, -4, 25, 32, 10); bc.fill();
        furBand([[-13, 12], [0, 16], [12, 12]], 4.4, true);
        furBand([[-12, 26], [0, 30], [11, 26]], 4.4, false);
        drawGoldenPaw(3, 35, 14.5, 8.2, .04, dark, false);
        bc.restore();
      };
      drawHindLeg(-48, 52, Math.PI, true);

      // Compact Plush Cub Torso & Turquoise-Gold Belly Sash
      pEll(bc, -46, 36, 46, 26, pFill(bc, -46, 36, 46, RED));
      // Decorative teal & gold scalloped waist sash peeking under chest
      bc.strokeStyle = TEAL; bc.lineWidth = 5; bc.lineCap = 'round';
      bc.beginPath(); bc.moveTo(-54, 48); bc.quadraticCurveTo(-30, 54, -10, 44); bc.stroke();
      bc.strokeStyle = GOLD; bc.lineWidth = 2.2;
      bc.beginPath(); bc.moveTo(-54, 45); bc.quadraticCurveTo(-30, 51, -10, 41); bc.stroke();

      // Near Hind Leg
      drawHindLeg(-78, 52, 0, false);

      // 3. Layered Scalloped / Rippled Cape draping down the back (Crimson, Teal & Gold wave-ripples + Thick Fluffy Cream Border!)
      bc.save();
      // Thick fluffy cream-fleece outer cape border
      furBand([[-34, 4], [-38, 22], [-44, 40], [-68, 50], [-96, 50], [-104, 34]], 6.2, true);
      // Main cape body
      bc.beginPath();
      bc.moveTo(-28, 2);
      bc.quadraticCurveTo(-66, 4, -96, 18);
      bc.quadraticCurveTo(-104, 32, -96, 45);
      bc.quadraticCurveTo(-66, 47, -40, 37);
      bc.quadraticCurveTo(-32, 20, -28, 2);
      bc.closePath();
      bc.fillStyle = pFill(bc, -66, 26, 44, RED);
      bc.fill();

      // 3 Overlapping Scalloped Wave-Ripple Tiers on the Cape (Gold, Teal & Crimson scale ripples!)
      bc.save(); bc.clip();
      const capeRipple = (yBase, col, trimCol, lobes) => {
        bc.beginPath();
        bc.moveTo(-106, yBase - 24); bc.lineTo(-24, yBase - 24);
        for (let i = lobes; i >= 0; i--) {
          const x1 = -104 + (i / lobes) * 78;
          const xm = -104 + ((i - .5) / lobes) * 78;
          if (i === lobes) bc.lineTo(x1, yBase);
          else bc.quadraticCurveTo(xm + 78 / lobes, yBase + 10, x1, yBase);
        }
        bc.closePath();
        bc.fillStyle = col; bc.fill();
        bc.strokeStyle = trimCol; bc.lineWidth = 2.6; bc.stroke();
      };
      capeRipple(36, RED, GOLD, 4);
      capeRipple(25, TEAL, GOLD, 4);
      capeRipple(15, RED, GOLD, 3);
      bc.restore();

      // Fluffy neck-shingle fur flaps behind the cheek
      for (const [fx, fy] of [[-28, 8], [-31, 18], [-34, 28]]) {
        pEll(bc, fx, fy, 10, 6, pFill(bc, fx, fy, 10, RED), .3);
        furBand([[fx - 7, fy + 2], [fx, fy + 6], [fx + 7, fy + 2]], 3.8, false);
      }
      pSeam(bc, -88, 38, -64, 34, -44, 26, 1.8);
      bc.restore();

      // 4. Playful Dancing Front Arms with Fur-Cuffed Red Sleeves & Chubby Golden Paws!
      // Lower/Left-side Front Arm (stepping/pouncing forward)
      {
        const lift = Math.sin(stepT) * 5;
        bc.save(); bc.translate(-16, 36 + lift * .5); bc.rotate(.25 - sw * .12);
        bc.fillStyle = pFill(bc, 8, 8, 16, RED);
        bc.beginPath(); bc.roundRect(-10, -8, 28, 20, 9); bc.fill();
        furBand([[4, -8], [7, 2], [4, 12]], 4.2, true);
        furBand([[16, -7], [19, 2], [16, 11]], 4.4, false);
        drawGoldenPaw(26, 3, 12.5, 9.8, .15, false, false);
        bc.restore();
      }
      // Raised Cheerful Waving / Reaching Right-side Front Paw (reaching toward the greens with cute toe-beans & golden tassel!)
      {
        const wave = Math.sin(stepT * 1.2) * .16;
        bc.save(); bc.translate(28, 24); bc.rotate(-.45 + wave);
        bc.fillStyle = pFill(bc, 8, 0, 15, DARK_RED);
        bc.beginPath(); bc.roundRect(-6, -9, 26, 18, 8); bc.fill();
        furBand([[16, -9], [19, 0], [16, 9]], 4.4, false);
        drawGoldenPaw(28, -1, 11.5, 11, .35, false, true);
        bc.restore();
      }
    }

    // =========================================================================
    // OVERSIZED CHIBI 3/4 PLUSH LION DANCE HEAD (Matches reference b23b064a.jpg!)
    // =========================================================================
    bc.save();
    bc.translate(4, -18);
    bc.rotate(-(st.tilt || 0));

    // Pointed Fluffy Cream Chin Beard Tuft + Red Collar beneath the smiling mouth!
    const chinY = 21 + open * 9;
    bc.fillStyle = pFill(bc, 12, chinY + 12, 22, CREAM);
    bc.beginPath();
    bc.moveTo(-10, chinY - 2);
    bc.quadraticCurveTo(-8, chinY + 16, 2, chinY + 18);
    bc.quadraticCurveTo(8, chinY + 26, 13, chinY + 29); // cute pointed center beard tip!
    bc.quadraticCurveTo(19, chinY + 24, 24, chinY + 17);
    bc.quadraticCurveTo(32, chinY + 14, 33, chinY - 2);
    bc.closePath(); bc.fill();
    bc.strokeStyle = CREAM_SHADE; bc.lineWidth = 1.8; bc.lineCap = 'round';
    for (const bx of [5, 13, 21]) {
      bc.beginPath(); bc.moveTo(bx, chinY + 4); bc.lineTo(bx + (bx - 13) * .15, chinY + (bx === 13 ? 22 : 16)); bc.stroke();
    }

    // Dangling Golden Pom-Poms & Little Golden Jingle Bells on BOTH cheeks!
    const bellSway = Math.sin(stepT * 1.5) * .18;
    pEll(bc, -34, -2, 8.5, 8.5, pFill(bc, -34, -2, 8.5, GOLD));
    bc.strokeStyle = RED; bc.lineWidth = 2; bc.beginPath(); bc.moveTo(-36, 5); bc.lineTo(-40, 12); bc.stroke();
    drawBell(-41, 15, 6.2, bellSway + .2);

    pEll(bc, 47, 1, 7.5, 7.5, pFill(bc, 47, 1, 7.5, GOLD));
    bc.strokeStyle = RED; bc.lineWidth = 2; bc.beginPath(); bc.moveTo(48, 7); bc.lineTo(51, 14); bc.stroke();
    drawBell(52, 17, 5.6, -bellSway - .15);

    // Pointed Fur-Trimmed Plush Cat/Lion Ears (Left & Right of Crown!)
    const drawPlushEar = (ex, ey, rot, flip) => {
      bc.save(); bc.translate(ex, ey); bc.rotate(rot); if (flip) bc.scale(-1, 1);
      // Fluffy cream fur outer ear silhouette
      bc.fillStyle = pFill(bc, 0, -12, 18, CREAM);
      bc.beginPath();
      bc.moveTo(-13, 4); bc.quadraticCurveTo(-17, -16, -6, -28); bc.quadraticCurveTo(8, -22, 13, 2); bc.closePath();
      bc.fill();
      // Red & gold inner ear flame
      bc.fillStyle = RED;
      bc.beginPath();
      bc.moveTo(-8, 2); bc.quadraticCurveTo(-10, -13, -4, -21); bc.quadraticCurveTo(5, -15, 8, 1); bc.closePath();
      bc.fill();
      bc.fillStyle = GOLD;
      bc.beginPath();
      bc.moveTo(-4, 2); bc.quadraticCurveTo(-5, -8, -2, -13); bc.quadraticCurveTo(3, -9, 4, 1); bc.closePath();
      bc.fill();
      bc.restore();
    };
    drawPlushEar(-24, -34, -.28, false);
    drawPlushEar(36, -31, .34, true);

    // Main Chubby 3/4 Chibi Plush Head Mask (rich crimson plush with soft top-left sheen & stitch seam!)
    pEll(bc, 8, -12, 41, 33, pFill(bc, 8, -12, 42, RED));
    pSheen(bc, -4, -28, 22, 10, -.25);
    pSeam(bc, 9, -42, 7, -28, 9, -14, 1.7);

    // Short Conical Red-and-Gold Striped Crown Horn (compact, cute pointed cone right at top center!)
    bc.save(); bc.translate(9, -42); bc.rotate(.06);
    bc.fillStyle = pFill(bc, 0, -10, 14, GOLD);
    bc.beginPath();
    bc.moveTo(-10, 2); bc.quadraticCurveTo(-6, -18, 1, -22); bc.quadraticCurveTo(8, -18, 10, 2); bc.closePath();
    bc.fill();
    bc.strokeStyle = RED; bc.lineWidth = 3.2; bc.lineCap = 'round';
    bc.beginPath();
    bc.moveTo(-7.5, -3); bc.quadraticCurveTo(0, -1, 7.5, -3);
    bc.moveTo(-5, -10); bc.quadraticCurveTo(0, -8.5, 5, -10);
    bc.stroke();
    bc.restore();

    // Ornate Turquoise-Jade & Gold Forehead Swirls + Flower-Petal Jade Medallion between the eyebrows!
    bc.strokeStyle = TEAL; bc.lineWidth = 2.6; bc.lineCap = 'round';
    bc.beginPath();
    bc.moveTo(-6, -34); bc.quadraticCurveTo(-1, -40, 4, -35);
    bc.moveTo(24, -33); bc.quadraticCurveTo(20, -39, 15, -34);
    bc.stroke();
    // Golden 6-petal flower bezel + glossy turquoise jewel at forehead center (x = 11, y = -27)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      pEll(bc, 11 + Math.cos(a) * 6.2, -27 + Math.sin(a) * 6.2, 4.2, 4.2, GOLD);
    }
    pEll(bc, 11, -27, 6.4, 6.4, pFill(bc, 11, -27, 6.5, TEAL));
    pEll(bc, 12.6, -28.8, 2.1, 1.8, '#ffffff');

    // =========================================================================
    // TWO BIG WARM GOLDEN-IRIS KAWAII EYES (3/4 perspective: Left eye & Right eye!)
    // =========================================================================
    const drawChibiLionEye = (ex, ey, rx, ry, rot) => {
      bc.save(); bc.translate(ex, ey); bc.rotate(rot);
      if (st.blink || st.sleepy) {
        pEll(bc, 0, 0, rx, ry * .85, CREAM);
        bc.strokeStyle = '#2a1712'; bc.lineWidth = 3.2; bc.lineCap = 'round';
        bc.beginPath(); bc.arc(0, 1, rx * .68, .2, Math.PI - .2); bc.stroke();
        bc.restore(); return;
      }
      // Crisp white outer eye shape
      pEll(bc, 0, 0, rx, ry, '#ffffff');
      // Warm golden-amber iris ring!
      pEll(bc, 1.0, .4, rx * .76, ry * .80, '#e8981e');
      pEll(bc, 1.2, .4, rx * .66, ry * .70, '#f7be3c');
      // Big lovable dark-espresso kawaii pupil
      pEll(bc, 1.5, .5, rx * .48, ry * .54, '#241210');
      // Bright kawaii catchlights!
      pEll(bc, 3.6, -ry * .26, rx * .21, rx * .21, '#ffffff');
      pEll(bc, -1.5, ry * .26, rx * .10, rx * .10, 'rgba(255,255,255,0.8)');
      bc.restore();
    };
    drawChibiLionEye(-9, -12, 12.5, 11.8, .10);  // Near-left big kawaii eye
    drawChibiLionEye(30, -11, 11.0, 10.8, -.10); // Front-right big kawaii eye

    // Decorative Teal & Gold Cheek Stripes under both eyes + Rosy Kawaii Blush!
    bc.strokeStyle = GOLD; bc.lineWidth = 2.6; bc.lineCap = 'round';
    bc.beginPath(); bc.arc(-9, -11, 14.2, .45, 2.45); bc.stroke();
    bc.beginPath(); bc.arc(30, -10, 12.6, .7, 2.65); bc.stroke();
    pEll(bc, -22, -1, 7.5, 4.5, 'rgba(255,112,128,0.45)');
    pEll(bc, 40, 0, 6.5, 4.2, 'rgba(255,112,128,0.45)');

    // =========================================================================
    // BIG CHUNKY FLUFFY CREAM-WHITE EYEBROW RIDGES (arching over each eye & flaring into outer tufts!)
    // =========================================================================
    furBand([[3, -18], [-3, -25], [-14, -26], [-26, -21], [-31, -26]], 5.5, true); // Left eyebrow ridge
    furBand([[19, -18], [25, -24], [35, -25], [44, -20], [48, -25]], 5.0, true);   // Right eyebrow ridge

    // =========================================================================
    // WIDE, JOYFUL KAWAII OPEN MOUTH (Under the moustache: white teeth rim + deep red mouth + cute pink tongue!)
    // =========================================================================
    const mw = 21, mh = 6 + open * 11, my = 12;
    // Red lower lip cushion
    pEll(bc, 12, my + 2, mw + 3, mh + 3, RED);
    // Crisp white teeth / inner mouth rim
    pEll(bc, 12, my + 1, mw, mh + .8, '#ffffff');
    // Deep berry-velvet mouth interior
    pEll(bc, 12, my + 1, mw - 2.4, Math.max(2, mh - 1.4), '#7a1222');
    // Happy coral-pink plush tongue!
    pEll(bc, 12, my + mh * .36, (mw - 4) * .78, Math.max(1.8, mh * .56), pFill(bc, 12, my + 4, 14, '#ff7d96'));

    // =========================================================================
    // CUTE RED-AND-GOLD STRIPED BUTTON NOSE + TURQUOISE/GOLD CHEEK CURLS
    // =========================================================================
    // Flanking turquoise-and-gold nostril/cheek curls
    for (const [cx, cy, r0] of [[0, -1, 5.4], [24, 0, 5.0]]) {
      pEll(bc, cx, cy, r0, r0 * .82, GOLD);
      pEll(bc, cx, cy - .5, r0 * .62, r0 * .52, TEAL);
    }
    // Central plump red-and-gold striped plush lion nose!
    pEll(bc, 12, -3, 8.5, 6.8, pFill(bc, 12, -3, 9, RED));
    bc.strokeStyle = GOLD; bc.lineWidth = 2.4; bc.lineCap = 'round';
    bc.beginPath();
    bc.moveTo(9.5, -8.5); bc.quadraticCurveTo(8.5, -3, 9.5, 2.5);
    bc.moveTo(14.5, -8.5); bc.quadraticCurveTo(15.5, -3, 14.5, 2.5);
    bc.stroke();
    pSheen(bc, 12, -5, 5.5, 2.8, 0);

    // =========================================================================
    // BIG FLUFFY CREAM-WHITE HANDLEBAR MOUSTACHE (arching proudly across the whole face!)
    // =========================================================================
    furBand([[-29, 2], [-18, 9], [-3, 9], [12, 5], [26, 9], [39, 10], [46, 4]], 6.2, true);

    bc.restore();
  }
  function renderPlushLion(c, x, y, s, st = {}, headOnly = false) {
    if (!lionBodyCv) {
      lionBodyCv = document.createElement('canvas'); lionBodyCv.width = 420; lionBodyCv.height = 300;
      lionSilCv = document.createElement('canvas'); lionSilCv.width = 420; lionSilCv.height = 300;
      lionCv = document.createElement('canvas'); lionCv.width = 420; lionCv.height = 300;
    }
    const W2 = 420, H2 = 300, OX = headOnly ? 198 : 236, OY = headOnly ? 174 : 158;
    if (headOnly || performance.now() - lionAt > 30) { lionAt = headOnly ? 0 : performance.now();
    const bc = lionBodyCv.getContext('2d'), lc = lionSilCv.getContext('2d'), oc = lionCv.getContext('2d');
    bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, W2, H2);
    bc.setTransform(1, 0, 0, 1, OX, OY);
    paintLionParts(bc, st, headOnly);

    // Stamp crisp #2a1712 plush toy silhouette outline around the unified stuffed lion
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W2, H2);
    lc.drawImage(lionBodyCv, 0, 0);
    lc.globalCompositeOperation = 'source-in';
    lc.fillStyle = LION_INK; lc.fillRect(0, 0, W2, H2);
    lc.globalCompositeOperation = 'source-over';
    oc.clearRect(0, 0, W2, H2); const R = 5.6; // the outline: the silhouette drawn once in each direction, then the lion on top
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; oc.drawImage(lionSilCv, Math.cos(a) * R, Math.sin(a) * R); }
    oc.drawImage(lionBodyCv, 0, 0); }

    c.save();
    c.translate(x, y);
    const k = headOnly ? s : s * 1.24;
    c.scale(k, k);
    if (!headOnly) {
      c.fillStyle = 'rgba(20,4,8,0.28)';
      c.beginPath(); c.ellipse(-44, 92, 76, 10, 0, 0, Math.PI * 2); c.fill();
    }
    c.drawImage(lionCv, -OX, -OY);
    c.restore();
  }
  function drawPlushLionPortrait(cv) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    renderPlushLion(c, W * .466, H * .61, W / 146, { mouth: .15, blink: false, tilt: 0 }, true);
  }

  // =====================================================================
  // A lion's face from the front, for the mask to print (1000 by 1000). The eyes are holes to look through.
  function lionMask(c, i) {
    const [M, D, G, T] = LIONS[i].c, INK = LION_INK, W = '#fff8ea', both = f => { f(); c.save(); c.translate(1000, 0); c.scale(-1, 1); f(); c.restore(); };
    const sh = (fill, path, lw = 12) => { c.beginPath(); path(); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }, el = (x, y, a, b, fill, lw, rot = 0) => sh(fill, () => c.ellipse(x, y, a, b, rot, 0, 7), lw);
    c.clearRect(0, 0, 1000, 1000); c.fillStyle = '#fff'; c.fillRect(0, 0, 1000, 1000);
    both(() => { sh(W, () => { c.moveTo(232, 330); c.quadraticCurveTo(70, 250, 96, 92); c.quadraticCurveTo(260, 92, 360, 236); c.closePath(); }); sh(M, () => { c.moveTo(232, 282); c.quadraticCurveTo(142, 226, 148, 142); c.quadraticCurveTo(236, 148, 300, 232); c.closePath(); }, 6); }); // ears
    for (let k = 0; k < 26; k++) { const a = Math.PI * (-.12 + 1.24 * k / 25); el(500 + Math.cos(a) * 404, 520 + Math.sin(a) * 352, 54, 54, W, 12); } // the fur around the chin
    el(500, 500, 408, 352, M, 14); sh(D, () => { c.moveTo(500, 150); c.quadraticCurveTo(486, 236, 500, 320); c.quadraticCurveTo(514, 236, 500, 150); }, 0);
    sh(G, () => { c.moveTo(430, 176); c.quadraticCurveTo(452, 60, 500, 24); c.quadraticCurveTo(548, 60, 570, 176); c.closePath(); }); c.strokeStyle = M; c.lineWidth = 18; c.beginPath(); c.moveTo(446, 142); c.quadraticCurveTo(500, 160, 554, 142); c.moveTo(464, 96); c.quadraticCurveTo(500, 110, 536, 96); c.stroke(); // horn
    for (let k = 0; k < 8; k++) el(500 + Math.cos(k * .785) * 46, 262 + Math.sin(k * .785) * 46, 24, 24, G, 6); el(500, 262, 40, 40, T, 8); el(512, 248, 12, 9, '#fff', 0);
    both(() => { c.strokeStyle = T; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(372, 236); c.quadraticCurveTo(320, 190, 262, 250); c.stroke(); // swirls
      el(318, 444, 122, 112, W, 12); el(318, 444, 92, 86, G, 8); // around the eye
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 5; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(318, 448, 58, 50, 0, 0, 7); c.fill(); c.stroke(); c.setLineDash([]);
      for (let k = 0; k < 7; k++) el(190 + k * 42, 356 - Math.sin(k / 6 * Math.PI) * 46, 34, 30, W, 8); // eyebrow
      el(214, 600, 74, 46, '#ff9aa8', 0); c.strokeStyle = G; c.lineWidth = 16; c.beginPath(); c.arc(318, 450, 150, .7, 2.3); c.stroke(); });
    sh('#7a1222', () => { c.moveTo(262, 690); c.quadraticCurveTo(500, 760, 738, 690); c.quadraticCurveTo(700, 862, 500, 866); c.quadraticCurveTo(300, 862, 262, 690); }); el(500, 812, 120, 46, '#ff7d96', 0); // mouth
    for (let k = 0; k < 6; k++) { const x = 340 + k * 64, y = 712 + Math.sin(k / 5 * Math.PI) * 18; sh('#fff', () => c.roundRect(x - 28, y - 8, 56, 42, 12), 7); }
    both(() => { el(416, 616, 58, 46, G, 10); el(416, 614, 32, 24, T, 0); }); el(500, 590, 84, 66, M, 12); c.strokeStyle = G; c.lineWidth = 14; c.beginPath(); c.moveTo(474, 540); c.quadraticCurveTo(464, 590, 474, 640); c.moveTo(526, 540); c.quadraticCurveTo(536, 590, 526, 640); c.stroke(); el(478, 564, 20, 10, 'rgba(255,255,255,.6)', 0);
    both(() => { for (let k = 0; k < 7; k++) el(470 - k * 46, 676 + Math.sin(k / 6 * Math.PI) * 26 - k * 5, 38, 34, W, 8); }); // moustache
    both(() => { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(104, 520, 13, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); }); // holes for a ribbon
  }
  // Lion dance rhythm
  function lion(root) {
    const LANES = [['cym', 'Cymbals', '钹', 'F'], ['drum', 'Drum', '鼓', 'J'], ['gong', 'Gong', '锣', 'G']];
    const KEYS = { KeyF: 0, KeyJ: 1, Space: 1, KeyG: 2, KeyD: 'both', KeyK: 1, KeyH: 2 };
    root.innerHTML = '<div class="row ar-top"><span class="seg" role="group" aria-label="Difficulty"><button data-d="0" aria-pressed="true">Easy</button><button data-d="1" aria-pressed="false">Normal</button><button data-d="2" aria-pressed="false">Hard</button></span><button class="btn" id="lgo">Start the dance</button><button class="btn ghost" id="lday">Today\u2019s drumming</button><button class="btn ghost" id="lshow" hidden>New Year show</button><button class="btn ghost" id="lmove">Move the buttons</button><button class="btn ghost" id="lpals"></button></div><p class="small lion-day"></p><div class="luck-at"></div>' +
      '<p class="small ar-help">Hit each beat as it reaches the circle. Easy has the drum and the gong, and Normal adds the cymbals. Keys: <kbd>F</kbd> cymbals, <kbd>J</kbd> or <kbd>Space</kbd> drum, <kbd>G</kbd> gong, or tap the buttons.</p><p class="small ar-help">When two beats are joined, press <kbd>D</kbd> or tap <b>Both</b> to play them together.</p>' +
      '<div class="lion-stage"><canvas class="lion-cv" width="960" height="460" role="img" aria-label="A lion dance. The lion wakes, explores and plucks the greens as you play."></canvas>' +
      '<div class="lion-pads">' + LANES.map((l, i) => '<button class="lion-pad p' + i + '" data-l="' + i + '"><b lang="zh">' + l[2] + '</b>' + l[1] + ' <kbd>' + l[3] + '</kbd></button>').join('') + '<button class="lion-pad both" data-l="both"><b lang="zh"></b><span>Both</span> <kbd>D</kbd></button></div><button class="lion-out" aria-label="Leave the full screen">\u2715</button></div><p class="lion-msg" aria-live="polite"></p><div class="lion-who"></div>';
    const $ = s => root.querySelector(s), cv = $('canvas'), c = cv.getContext('2d');
    let diff = 0, today = false, gala = false, V = null, S = null, raf = 0, mask = null; LUCK.put($('.luck-at'), 'lion');
    root.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { diff = +b.dataset.d; root.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x === b)); fit(); if (!S) still(); });
    $('#lgo').onclick = () => { today = gala = false; start(); }; $('#lday').onclick = () => { today = true; gala = false; start(); }; $('#lshow').onclick = () => { today = false; gala = true; start(); }; root.querySelectorAll('.lion-cv').forEach(x => x.addEventListener('pointerdown', () => { if (!CO && (!S || (S.done && !S.practice && now() - S.t0 > S.len + 2.5))) start(); })); // tap the picture to start
    root.querySelectorAll('.lion-pad').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); play(b.dataset.l); }));
    root.querySelectorAll('.lion-pad').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); play(b.dataset.l); } }));
    root.querySelectorAll('.lion-pad').forEach(b => b.addEventListener('click', e => { if (e.detail === 0) play(b.dataset.l); })); // screen readers, switches and voice control
    // Where the buttons are: two share one side, with Both between them, and the third has the other side to itself. 'cgdl': cymbals and gong share the left, and the drum is on the right. The player can change it (#lmove).
    // The animals that join in can be put away while the player drums (gr-lion-pals). They all come for the feast at the end.
    let along = true; try { along = localStorage.getItem('gr-lion-pals') !== 'off'; } catch (e) {} const alongLine = () => { $('#lpals').textContent = along ? 'Dancing animals: on' : 'Dancing animals: off'; }; alongLine();
    $('#lpals').onclick = () => { along = !along; try { localStorage.setItem('gr-lion-pals', along ? 'on' : 'off'); } catch (e) {} alongLine(); hit('click'); };
    const SEAT = 'cdg'; let seats = 'cgdl'; try { const v = localStorage.getItem('gr-lion-pads'); if (/^(?!.*(.).*\1)[cdg]{3}[lr]$/.test(v || '')) seats = v; } catch (e) {}
    const lane = i => SEAT.indexOf(seats[i]), pads = root.querySelectorAll('.lion-pad');
    function seat() {
      const P = [lane(0), lane(1), lane(2)], el = l => root.querySelector('.lion-pad.p' + l), both = root.querySelector('.lion-pad.both'), pair = [el(P[0]), both, el(P[1])], box = $('.lion-pads');
      box.append(...(seats[3] === 'l' ? [...pair, el(P[2])] : [el(P[2]), ...pair])); box.dataset.pair = seats[3]; both.firstChild.textContent = LANES[P[0]][2] + LANES[P[1]][2];
    }
    function play(l) { if (l !== 'both') return press(+l); if (V.both) { press(lane(0)); press(lane(1)); } else if (V.on.includes(0)) press(0); }
    // Beats of the two that share a side and come together are joined by a gold bar, so the player knows when to press Both.
    function link() { for (const n of S.notes) n.mate = null; if (!V.both) return; const at = {}; for (const n of S.notes) if (n.lane === lane(0)) at[n.t.toFixed(3)] = n; for (const n of S.notes) if (n.lane === lane(1)) { const m = at[n.t.toFixed(3)]; if (m) { m.mate = n; n.mate = m; } } }
    const key = e => { if (A11Y.quiet(e) || e.repeat || !(e.code in KEYS) || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.code === 'Space' && document.activeElement.tagName === 'BUTTON' && !document.activeElement.classList.contains('lion-pad')) return; if (!S || S.done) return; e.preventDefault(); play(KEYS[e.code]); };
    document.addEventListener('keydown', key);
    // The picture is wide on computers, and nearly square on phones, so that the beats and the lion are big enough to follow. Easy has no cymbals, so their row and button are put away.
    // On a phone held sideways the game fills the screen while it is played, with the buttons at the sides, under the thumbs (.on in css/style.css).
    const stage = $('.lion-stage'), SIDE = matchMedia('(max-height:500px) and (orientation:landscape)'), full = on => stage.classList.toggle('on', on);
    function fit() {
      const order = [lane(0), lane(1), lane(2)], both = !!diff || !!(S && S.practice && S.notes.some(n => n.lane === 0)), on = both ? order : order.filter(Boolean), short = document.documentElement.classList.contains('guided'), side = SIDE.matches && (short || stage.classList.contains('on')), tall = side || ((root.clientWidth || 999) < 560 && innerHeight > 500);
      pads.forEach(b => { const l = b.dataset.l; b.hidden = l === 'both' ? !both : !on.includes(+l); b.dataset.seat = l === 'both' ? 'm' : both ? 'abs'[order.indexOf(+l)] : 'es'[on.indexOf(+l)]; b.classList.remove('due'); }); $('.lion-pads').style.setProperty('--n', on.length + both); $('.lion-pads').classList.toggle('two', both && tall && !side); $('.lion-pads').classList.toggle('paired', both && !tall);
      const H = tall ? (short ? 400 : 600) : 460, W = side ? Math.round(H * Math.max(.8, Math.min(2.2, (cv.clientWidth || 1) / (cv.clientHeight || 1)))) : tall ? 600 : 960, lh = tall ? (short ? 62 : on.length > 2 ? 72 : 88) : on.length > 2 ? 50 : 66;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      V = { on, both, tall, W, H, lh, fx: tall ? W / 600 : 1, top: H - on.length * lh - (tall ? 0 : 10), hx: tall ? 84 : 110, r: tall ? 27 : on.length > 2 ? 19 : 23, spd: tall ? 300 : 330, gx: tall ? W - 90 : 800 };
    }
    const quit = () => { full(false); cancelAnimationFrame(raf); S = null; fit(); still(); $('#lgo').textContent = 'Start the dance'; $('#lday').textContent = 'Today\u2019s drumming'; $('#lshow').textContent = 'New Year show'; say($('.lion-msg'), ''); }; $('.lion-out').onclick = () => { quit(); A11Y.land('#lgo'); };
    // The player's own places for the buttons: tap two to swap them, or swap the sides.
    $('#lmove').onclick = () => {
      if (S) quit(); const d = document.createElement('dialog'); d.className = 'lp'; d.setAttribute('aria-labelledby', 'lp-t'); let pick = -1;
      d.innerHTML = '<h2 id="lp-t">Move the buttons</h2><p id="lp-p">Tap two buttons to swap them. <b>Both</b> plays the two that share a side.</p><div class="lp-at"></div><p class="row"><button class="btn ghost" data-k="side">Swap the sides</button> <button class="btn ghost" data-k="reset">Put them back</button> <button class="btn" data-k="done">Done</button></p>';
      const at = d.querySelector('.lp-at'), pad = i => { const l = lane(i); return '<button class="lion-pad p' + l + '" data-i="' + i + '" aria-pressed="' + (pick === i) + '"><b lang="zh">' + LANES[l][2] + '</b>' + LANES[l][1] + '</button>'; };
      const draw = f => { const two = '<div class="lp-side" role="group" aria-label="' + (seats[3] === 'l' ? 'Left side' : 'Right side') + '">' + pad(0) + '<span class="lion-pad both"><b lang="zh">' + LANES[lane(0)][2] + LANES[lane(1)][2] + '</b><span>Both</span></span>' + pad(1) + '</div>', one = '<div class="lp-side" role="group" aria-label="' + (seats[3] === 'l' ? 'Right side' : 'Left side') + '">' + pad(2) + '</div>'; at.innerHTML = seats[3] === 'l' ? two + one : one + two; if (f !== undefined) at.querySelector('[data-i="' + f + '"]').focus(); };
      const set = v => { seats = v; pick = -1; try { localStorage.setItem('gr-lion-pads', v); } catch (e) {} seat(); fit(); still(); };
      at.onclick = e => { const x = e.target.closest('[data-i]'); if (!x) return; const i = +x.dataset.i; if (pick < 0) pick = i; else if (pick === i) pick = -1; else { const v = [...seats]; [v[i], v[pick]] = [v[pick], v[i]]; set(v.join('')); } draw(i); };
      d.querySelector('[data-k=side]').onclick = () => { set(seats.slice(0, 3) + (seats[3] === 'l' ? 'r' : 'l')); draw(); }; d.querySelector('[data-k=reset]').onclick = () => { set('cgdl'); draw(); }; d.querySelector('[data-k=done]').onclick = () => d.close();
      d.onclose = () => { d.remove(); A11Y.land('#lmove'); }; draw(); root.append(d); d.showModal();
    };
    const resize = () => { fit(); if (!S) still(); }; addEventListener('resize', resize);
    // Today's drumming: made from the date, so it is new every day and the same for everyone. dd keeps the day and the days in a row, db the day and its best score (one number each, so the newest day wins when two copies are joined).
    const dayNo = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
    const row = () => { const v = (data.lion || {}).dd || 0, d = dayNo(), was = Math.floor(v / 1000); return { done: was === d, n: was >= d - 1 ? v % 1000 : 0 }; };
    const dayBest = () => { const v = (data.lion || {}).db || 0; return Math.floor(v / 1e6) === dayNo() ? v % 1e6 : 0; };
    function dayLine() { const r = row(); $('.lion-day').innerHTML = '<span>Today\u2019s drumming is new every day, and the same for everyone.</span>' + (r.n > 1 ? ' <b>' + r.n + ' days in a row!</b>' : r.done ? ' <span>Come back tomorrow for a new one.</span>' : '') + (r.done ? ' <span>Today\u2019s best: ' + dayBest() + '</span>' : r.n ? ' <span>Play today to keep it going.</span>' : '') + (galaOn() ? ' <b>The New Year show is on, until the Lantern Festival!</b>' : ' <span>The New Year show opens on ' + galaNext() + '.</span>'); $('#lshow').hidden = !galaOn(); }
    // Which lion dances. u: the most days in a row so far, c: the one chosen, m: a bit for each lion that has won a mask (1 << number), g: the New Year show has been won.
    const own = i => { const l = data.lion || {}; return LIONS[i].show ? !!l.g : Math.max(l.u || 0, row().n) >= LIONS[i].days; }, pal = () => { const i = (data.lion || {}).c || 0; return LIONS[i] && own(i) ? i : 0; };
    // The New Year show: from New Year's Eve to the Lantern Festival. ?fest=cn opens it at any time.
    const galaDay = y => { const a = TELLINGS.find(t => t.id === 'cn').start(y); return new Date(y, a.m - 1, a.d - 1); };
    const galaOn = () => { if (FESTIVE.TEST === 'cn') return true; const d = FESTIVE.gap(galaDay(new Date().getFullYear()), new Date()); return d >= 0 && d <= 15; };
    function galaNext() { const n = new Date(); let a = galaDay(n.getFullYear()); if (FESTIVE.gap(a, n) > 15) a = galaDay(n.getFullYear() + 1); return ['January', 'February'][a.getMonth()] + ' ' + a.getDate(); }
    function whoLine(f) {
      const at = pal(), box = $('.lion-who'), got = (data.lion || {}).m || 0, nx = LIONS.find((l, i) => l.days && !own(i));
      box.innerHTML = '<div class="lw-row" role="radiogroup" aria-label="Your lion">' + LIONS.map((l, i) => '<button type="button" role="radio" data-c="' + i + '" aria-checked="' + (i === at) + '"' + (own(i) ? '' : ' aria-disabled="true"') + '><canvas width="132" height="120" aria-hidden="true"></canvas><b>' + l.name + '</b>' + (own(i) ? '' : '<span class="small">' + (l.show ? 'Win the New Year show' : l.days + ' days in a row') + '</span>') + '</button>').join('') + '</div><p class="lw-say" role="status"><span>' + LIONS[at].who + '</span>' + (nx ? ' <span>Play today\u2019s drumming ' + nx.days + ' days in a row to meet the next lion.</span>' : '') + '</p>' + (got ? '<p class="row"><button class="btn ghost sm-btn" id="lmask">My lion masks</button></p>' : '');
      box.querySelectorAll('[data-c]').forEach((b, i) => { const c = b.querySelector('canvas').getContext('2d'); renderPlushLion(c, 62, 84, .8, { mouth: .15, pal: i }, true); if (!own(i)) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(70,50,50,.82)'; c.fillRect(0, 0, 132, 120); }
        b.onclick = () => { if (!own(i)) { box.querySelector('.lw-say').textContent = l10n(i); return; } data.lion = data.lion || { best: 0 }; data.lion.c = i; keep(); hit('click'); whoLine(i); if (!S) still(); }; });
      if (got) $('#lmask').onclick = () => masks(); if (f !== undefined) box.querySelector('[data-c="' + f + '"]').focus();
    }
    const l10n = i => LIONS[i].show ? 'This lion dances for the first time when you win the New Year show.' : 'This lion comes when you play today\u2019s drumming ' + LIONS[i].days + ' days in a row.';
    // The masks: a lion's face from the front, to save or to print, cut out and wear.
    function masks(first) {
      const got = (data.lion || {}).m || 0, mine = LIONS.map((l, i) => i).filter(i => got >> i & 1); let at = mine.includes(first) ? first : mine[mine.length - 1]; if (S && !S.done) quit();
      const d = document.createElement('dialog'); d.className = 'lp lmask'; d.setAttribute('aria-labelledby', 'lm-t');
      d.innerHTML = '<h2 id="lm-t">My lion masks</h2><p>Win a dance with each lion to get its mask. Print it, cut it out with a grown-up, and dance!</p><canvas width="1000" height="1000" role="img"></canvas><p class="row lm-pick">' + (mine.length > 1 ? mine.map(i => '<button class="btn ghost sm-btn" data-i="' + i + '">' + LIONS[i].name + '</button>').join(' ') : '') + '</p><p class="row"><button class="btn" data-k="save">Save the picture</button> <button class="btn ghost" data-k="print">Print it</button> <button class="btn ghost" data-k="done">Done</button></p>';
      const k = d.querySelector('canvas'), draw = () => { lionMask(k.getContext('2d'), at); k.setAttribute('aria-label', LIONS[at].name + ', a mask to cut out'); d.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === at)); };
      d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { at = +b.dataset.i; draw(); });
      d.querySelector('[data-k=save]').onclick = () => k.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'lion-mask.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
      d.querySelector('[data-k=print]').onclick = () => { const i = new Image(); i.className = 'lmask-paper'; i.alt = ''; i.onload = () => { document.body.append(i); document.documentElement.classList.add('print-mask'); const off = () => { i.remove(); document.documentElement.classList.remove('print-mask'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); print(); }; i.src = k.toDataURL(); };
      d.querySelector('[data-k=done]').onclick = () => d.close(); d.onclose = () => { d.remove(); A11Y.land($('#lmask') ? '#lmask' : '#lgo'); }; draw(); root.append(d); d.showModal();
    }
    function dayChart(seed = dayNo(), plan = [[88, 4, 0, 'The lion wakes'], [104, 8, 1, 'The lion explores'], [118, 8, 2, 'Plucking the greens']]) {
      let z = seed * 2654435761 >>> 0; const rnd = () => { z = z + 0x6D2B79F5 >>> 0; let q = Math.imul(z ^ z >>> 15, 1 | z); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }, one = a => a[Math.floor(rnd() * a.length)];
      const DRUM = [[[0, 2], [0, 2, 3], [0, 1, 2], [0, 2, 3, 3.5], [0, 1, 1.5, 2]], [[0, 1, 2, 3], [0, 1, 3, 3.5], [0, 1.5, 2, 3], [0, .5, 1, 2], [0, 1, 2, 2.5, 3], [0, 2, 2.5, 3]], [[0, 1, 1.5, 2, 3, 3.5], [0, .5, 1, 2, 2.5, 3], [0, 1, 2, 2.5, 3, 3.5], [0, .5, 1.5, 2, 3], [0, 1, 1.5, 2, 2.5, 3]]], CYM = [[[1, 3], [2], [3]], [[0, 2], [1, 3], [2, 3]], [[0, 1, 2, 3], [0, 2, 3], [1, 2, 3]]];
      const parts = plan.map(([b, bars, lv, name]) => ({ bpm: b + Math.floor(rnd() * 11), bars, lv, name })), notes = [], marks = []; let t = 0;
      parts.forEach(p => { const pi = p.lv, b = 60 / p.bpm, A = one(DRUM[pi]), B = one(DRUM[pi].filter(x => x !== A)), C = one(DRUM[pi].filter(x => x !== A && x !== B)), c1 = one(CYM[pi]), c2 = one(CYM[pi]), g = rnd() < .5 ? 2 : 4; marks.push([t, p.name, p.bpm]);
        for (let bar = 0; bar < p.bars; bar++) { const T = t + bar * 4 * b, k = bar % 4, add = (x, lane) => notes.push({ t: T + x * b, lane });
          for (const x of k === 1 ? B : k === 3 ? C : A) if (diff || x % 1 === 0 || b / 2 > .3) add(x, 1); // a tune of four bars: A, B, A, C
          if (bar % g === 0) add(0, 2); if (k === 3 && pi) add(3, 2);
          if (diff) for (const x of k % 2 ? c2 : c1) add(x, 0); if (diff === 2 && pi) for (const x of [.5, 2.5]) if (!(k === 1 ? B : k === 3 ? C : A).includes(x)) add(x, 1); }
        t += p.bars * 4 * b; });
      notes.push({ t, lane: 2, end: 1 }); notes.sort((a, b) => a.t - b.t || a.lane - b.lane); return { notes, marks, len: t + 2.5 };
    }
    const now = () => A11Y.clock() / 1000; // follows the chosen game speed, and stops while a panel is open
    function chart() {
      // three parts: waking (slow), exploring, plucking the greens (fast); patterns made for this game
      const parts = [{ bpm: 92, bars: 4, name: 'The lion wakes' }, { bpm: 108, bars: 6, name: 'The lion explores' }, { bpm: 124, bars: 6, name: 'Plucking the greens' }];
      const notes = [], marks = []; let t = 0;
      parts.forEach((p, pi) => { const b = 60 / p.bpm; marks.push([t, p.name, p.bpm]);
        for (let bar = 0; bar < p.bars; bar++) {
          const T = t + bar * 4 * b, add = (beat, lane) => notes.push({ t: T + beat * b, lane });
          if (bar === 0 || (pi === 2 && bar % 2 === 0)) add(0, 2);
          if (pi === 0) { add(0, 1); add(2, 1); if (bar % 2) { add(3, 1); add(3.5, 1); } if (diff) { add(1, 0); add(3, 0); } }
          if (pi === 1) { add(0, 1); add(1, 1); add(2, 1); add(3, 1); if (diff) { add(0, 0); add(2, 0); } if (diff === 2) { add(1.5, 1); add(3.5, 1); } else if (bar % 2) add(3.5, 1); }
          if (pi === 2) { add(0, 1); add(1, 1); add(1.5, 1); add(2, 1); add(3, 1); add(3.5, 1); if (diff) { add(0, 0); add(1, 0); add(2, 0); add(3, 0); } if (diff === 2) { add(.5, 1); add(2.5, 1); } }
        }
        t += p.bars * 4 * b; });
      notes.push({ t: t, lane: 2, end: 1 });
      if (diff === 0) { for (let i = notes.length - 1; i > 0; i--) if (notes[i].lane === 1 && notes[i].t - notes[i - 1].t < .3 && notes[i - 1].lane === 1 && (notes[i].t * 2 % 1)) notes.splice(i, 1); }
      notes.sort((a, b) => a.t - b.t || a.lane - b.lane);
      return { notes, marks, len: t + 2.5 };
    }
    function start() {
      snd(); cancelAnimationFrame(raf); const ch = today ? dayChart() : gala ? dayChart(88, [[92, 4, 0, 'The lion wakes'], [102, 8, 1, 'The lion bows to everyone'], [112, 8, 1, 'Firecrackers!'], [120, 8, 2, 'Plucking the greens']]) : chart(); const lead = 2.4; mask = LUCK.bring('lion'); LUCK.put($('.luck-at'), 'lion');
      S = { notes: ch.notes.map(n => Object.assign({}, n, { t: n.t + lead })), marks: ch.marks.map(([t, n, bpm]) => [t + lead, n, bpm]), len: ch.len + lead, t0: now(), score: 0, combo: 0, maxc: 0, hits: 0, perfect: 0, miss: 0, energy: .35, fx: [], mouth: 0, shake: 0, done: false, ticks: 0, part: '', saves: mask ? mask.gold ? 10 : 5 : 0 };
      S.today = today; S.gala = gala; S.pal = pal(); S.had = LIONS.map((l, i) => i).filter(own); S.cheer = 0; S.pals = []; S.gone = []; S.most = 0; PALS.forEach(sheet); full(true); fit(); link(); say($('.lion-msg'), V.both ? 'Get ready\u2026 When two beats are joined, press Both.' : 'Get ready\u2026'); $('#lgo').textContent = 'Restart'; $('#lshow').textContent = gala ? 'Restart the New Year show' : 'New Year show'; $('#lday').textContent = today ? 'Restart today\u2019s drumming' : 'Today\u2019s drumming'; if (today || gala) $('#lgo').textContent = 'Start the dance'; root.querySelector('.lion-pad.p1').focus({ preventScroll: true }); show(cv, $('.lion-pads'));
      raf = requestAnimationFrame(loop);
    }
    function practice(lanes, need, bpm = 66) {
      snd(); cancelAnimationFrame(raf); const lead = 1.6, b = 60 / bpm, notes = [];
      for (let i = 0; i < 400; i++) notes.push({ t: lead + i * b, lane: lanes[i % lanes.length] });
      S = { practice: true, need, notes, marks: [], len: 1e9, t0: now(), score: 0, combo: 0, maxc: 0, hits: 0, perfect: 0, miss: 0, energy: .35, fx: [], mouth: 0, shake: 0, done: false, ticks: 99, part: '' };
      fit(); link(); say($('.lion-msg'), ''); raf = requestAnimationFrame(loop);
    }
    function press(l) {
      if (!S || S.done || !V.on.includes(l)) return; const t = now() - S.t0; hit(LANES[l][0]);
      let bestN = null, bd = 1; for (const n of S.notes) { if (n.hit || n.missed || n.lane !== l) continue; const d = Math.abs(n.t - t); if (d < bd) { bd = d; bestN = n; } if (n.t - t > .3) break; }
      if (bestN && bd < .15) { bestN.hit = true; const p = bd < .065; S.hits++; if (p) S.perfect++; S.combo++; S.maxc = Math.max(S.maxc, S.combo); S.score += (p ? 100 : 60) * (1 + Math.min(S.combo, 40) / 20); S.energy = Math.min(1, S.energy + (p ? .03 : .018)); cheer(1, t); S.fx.push({ l, t, txt: p ? 'Perfect' : 'Good' });
        if (l === 1) S.mouth = 1; if (l === 0) S.shake = 1; if (l === 2) S.shake = 1.6;
        if (S.practice && S.hits >= S.need) { S.done = true; say($('.lion-msg'), 'Nice drumming!'); } }
      else { S.combo = 0; S.stray = (S.stray || 0) + 1; if (S.stray > 6 && !S.practice) S.energy = Math.max(0, S.energy - .02); S.fx.push({ l, t, txt: '' }); } // a few slips are free; drumming on everything tires the lion
    }
    // The twelve animals come to dance around the lion, in the order of the race. Every good beat cheers them on, and about 85 good beats in 100 bring all twelve. Missed beats send the last one away.
    const PALS = Object.keys(NAMES), ROOM = [[2, 1], [3, 1], [1, 0], [4, 0], [1, 1], [4, 1], [2, 0], [3, 0], [0, 1], [5, 1], [0, 0], [5, 0]];
    function cheer(v, t) {
      if (!S.pals) return; const need = S.notes.length * .85 / 12; S.cheer = Math.max(0, Math.min(need * 12.5, S.cheer + v)); const n = S.pals.length;
      if (n < 12 && S.cheer >= need * (n + 1)) { S.pals.push({ id: PALS[n], i: n, t }); S.most = Math.max(S.most, n + 1); if (along) S.joined = { text: n === 11 ? ['All twelve animals', 'are dancing!'] : ['The ' + NAMES[PALS[n]], 'joins the dance!'], t }; }
      else if (n && S.cheer < need * (n - 1)) S.gone.push({ ...S.pals.pop(), left: t });
    }
    // Their dance: eight drawn poses each (tools/build-dances.py), one on every beat, and two on every beat in the last bar of a phrase. Three groups have their own steps; the Snake sways on its coils.
    const DANCE = [[1, 3, 1, 3, 6, 7, 6, 7], [0, 2, 0, 2, 1, 3, 6, 7], [6, 7, 6, 7, 4, 2, 4, 2]], SIZE = { rat: .84, rabbit: .96, snake: .86, ox: 1.08, horse: 1.06, tiger: 1.03, dragon: 1.08 }, SHEET = {};
    function sheet(id) { const f = id === 'goat' ? YANG.form : id; let i = SHEET[f]; if (!i) { i = SHEET[f] = new Image(); i.onload = () => { i.ok = true; }; i.src = 'assets/dances/' + f + '.webp'; } return i.ok ? i : null; }
    function drawPals(t, front) {
      if (!S.pals || !along && !S.feast) return; const { W, tall, top, fx } = V, m = [...S.marks].reverse().find(x => t >= x[0]), bpm = m ? m[2] : 92, beat = Math.max(0, m ? (t - m[0]) * bpm / 60 : t * 1.5), still = RM(), won = S.done && (S.win || t > S.feast), down = S.feast ? Math.max(0, Math.min(1, t - S.feast)) : 0; S.gone = S.gone.filter(p => t - p.left < .8);
      const fast = won || beat % 16 >= 12 ? 2 : 1, n = Math.floor(beat * fast), u = beat * fast - n, snap = Math.exp(-6 * u) * Math.cos(12 * u); // u: how far into this step; snap: the little bounce as a pose lands
      for (const p of [...S.pals, ...S.gone]) { const [col, row] = ROOM[p.i]; if (!!row !== front) continue;
        const PL = tall ? [[40, 112, 186, 446, 504, 562], [48, 150, 250, 354, 454, 552]] : [[262, 346, 430, 672, 742, 922], [62, 196, 330, 620, 740, 850]], FE = tall ? [[36, 92, 148, 454, 508, 564], [44, 98, 158, 442, 502, 556]] : [[180, 260, 340, 660, 742, 900], [56, 166, 278, 640, 748, 860]], x1 = (PL[row][col] + (FE[row][col] - PL[row][col]) * down) * fx, // at the feast they stand back, so that the lion and the table can be seen
          y = (tall ? (row ? top - 10 : top * .67) : row ? 288 : 218) + (row ? down * (tall ? [128, 72, 20][Math.min(col, 5 - col)] : 46) : 0), h = (tall ? [82, 104] : [76, 96])[row] * (SIZE[p.id] || 1), side = x1 < W / 2 ? -70 : W + 70;
        const come = still ? 1 : Math.min(1, (t - p.t) / .9), go = p.left === undefined ? 0 : still ? 1 : Math.min(1, (t - p.left) / .8), x = side + (x1 - side) * (1 - (1 - come) ** 2) * (1 - go * go), img = sheet(p.id);
        const L = come < 1 || go ? [1, 3] : won ? [2, 5, 6, 5, 2, 5, 7, 5] : DANCE[p.id === 'snake' ? 0 : p.i % 3], pose = still ? 0 : L[n % L.length], up = pose === 5 && !still ? 4 * u * (1 - u) * h * .22 : 0;
        const lean = still ? 0 : [0, -1, 0, 1, 0, 0, -1, 1][pose] * .07 * (1 - snap * .8) + (pose === 0 || pose === 2 ? Math.sin(u * Math.PI * 2) * .06 : 0), sway = still ? 0 : [0, -1, 0, 1, 0, 0, 1, -1][pose] * 5 * Math.sin(u * Math.PI / 2), sy = still ? 1 : 1 + snap * .06 - (pose === 4 ? Math.sin(u * Math.PI) * .05 : 0);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, h * .32 * (1 - up / h), h * .06, 0, 0, 7); c.fill();
        c.save(); c.translate(x + sway, y - up); c.rotate(lean); c.scale(2 - sy, sy);
        if (img) { const w = img.width / 8, z = h / img.height; c.imageSmoothingQuality = 'high'; c.drawImage(img, pose * w, 0, w, img.height, -w * z / 2, 8 * z - h, w * z, h); } else { c.scale(h / 80, h / 80); PLUSH.draw(c, p.id, 0, 0, still ? 0 : t, { key: 'lion-' + p.id }); }
        c.restore(); if (S.feast) S.at[p.i] = [x + sway, y - up - h - 12]; }
    }
    // The feast: when the drumming is over, every animal comes with food for the lion. Six dishes stand on the table; the lion eats one after another, a new one is brought for each, and the dance goes on until the player leaves.
    const DISH = ['greens', 'oranges', 'buns', 'greens', 'cake', 'dumplings'], THROW = j => S.feast + (j < 6 ? 1.3 + j * .25 : 4.1 + (j - 6) * 1.2), EAT = j => S.feast + 3.9 + j * 1.2, FLY = .7, BITE = .5;
    function dish(kind, x, y, s) {
      c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = LION_INK; c.lineWidth = 2.6; c.lineJoin = 'round';
      const e = (x, y, a, b, f, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, q, 0, 7); c.fill(); c.stroke(); };
      if (kind === 'greens') { for (const [a, b, q] of [[-13, -12, -.5], [13, -12, .5], [-6, -20, -.2], [7, -20, .2]]) e(a, b, 11, 13, '#52a642', q); e(0, -11, 12, 12, '#8fd873'); c.fillStyle = '#dc1422'; c.beginPath(); c.roundRect(-7, -12, 14, 12, 2); c.fill(); c.stroke(); c.fillStyle = '#ffd34a'; c.fillRect(-2.5, -8.5, 5, 5); }
      if (kind === 'oranges') for (const [a, b] of [[-12, -9], [12, -9], [0, -9], [0, -23]]) { e(a, b, 10, 9.5, '#f58a1f'); c.fillStyle = '#4f9d3a'; c.beginPath(); c.ellipse(a + 2, b - 8, 4.5, 2.4, -.4, 0, 7); c.fill(); }
      if (kind === 'buns') for (const [a, b] of [[-12, -8], [12, -8], [0, -20]]) { e(a, b, 12, 9.5, '#fff6e8'); c.fillStyle = '#e8485a'; c.beginPath(); c.arc(a, b - 4, 2.8, 0, 7); c.fill(); }
      if (kind === 'cake') { c.fillStyle = '#b5622a'; c.beginPath(); c.roundRect(-20, -17, 40, 17, 6); c.fill(); c.stroke(); e(0, -17, 20, 6.5, '#d98a45'); e(0, -18, 4.5, 2.6, '#dc1422'); }
      if (kind === 'dumplings') for (const [a, b] of [[-12, -5], [12, -5], [0, -15]]) { c.fillStyle = '#fbe9c4'; c.beginPath(); c.moveTo(a - 13, b + 4); c.quadraticCurveTo(a, b - 17, a + 13, b + 4); c.quadraticCurveTo(a, b + 9, a - 13, b + 4); c.fill(); c.stroke(); }
      e(0, 2, 27, 5.5, '#fffaf0'); c.restore();
    }
    const spot = () => { const { W, tall, top } = V; return tall ? { x: W / 2, y: top + 118, w: Math.min(330, W * .56), s: 1.15, h: 46 } : { x: W / 2, y: 396, w: 330, s: .95, h: 40 }; };
    function table(t) { // the table, behind the dishes
      const a = spot(), u = RM() ? 1 : Math.min(1, (t - S.feast) / .8), y = a.y + (1 - u) ** 2 * 200; if (u <= 0) return;
      c.strokeStyle = LION_INK; c.lineWidth = 3; c.fillStyle = '#7c2f1a'; for (const d of [-1, 1]) { c.beginPath(); c.roundRect(a.x + d * a.w * .42 - 8, y, 16, a.h + 14, 4); c.fill(); c.stroke(); }
      c.fillStyle = '#d3152a'; c.beginPath(); c.roundRect(a.x - a.w * .46, y, a.w * .92, a.h, 6); c.fill(); c.stroke(); c.fillStyle = '#ffd34a'; c.fillRect(a.x - a.w * .46 + 3, y + a.h - 10, a.w * .92 - 6, 4);
      c.fillStyle = '#e8303f'; c.beginPath(); c.roundRect(a.x - a.w / 2, y - 12, a.w, 20, 9); c.fill(); c.stroke();
    }
    function feast(t, mx, my) { // mx, my: the lion's mouth
      const a = spot(), slot = j => [a.x + (j % 6 - 2.5) * a.w * .155, a.y - 6]; table(t);
      if (RM()) { DISH.forEach((d, j) => dish(d, ...slot(j), a.s)); return; }
      const n = Math.max(0, Math.floor((t - S.feast - 3.9) / 1.2));
      for (let j = Math.max(0, n - 1); j < n + 9; j++) { const [x, y] = slot(j), d = DISH[j % 6], from = S.at[j * 7 % 12], go = (t - THROW(j)) / FLY, eat = (t - EAT(j)) / BITE;
        if (go < 0) { if (go > -1.6 && from) dish(d, from[0], from[1] + 10, a.s * .8); }
        else if (go < 1) { const f = from || [a.x, 0]; dish(d, f[0] + (x - f[0]) * go, f[1] + (y - f[1]) * go - Math.sin(go * Math.PI) * 50, a.s * (.8 + .2 * go)); }
        else if (eat < 0) dish(d, x, y, a.s);
        else if (eat < 1) dish(d, x + (mx - x) * eat, y + (my - y) * eat - Math.sin(eat * Math.PI) * 30, a.s * (1 - .55 * eat));
        else if (eat < 2.2) { const k = (eat - 1) / 1.2; c.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283 + j; c.fillStyle = { greens: '#68be52', oranges: '#f58a1f', buns: '#fff6e8', cake: '#d98a45', dumplings: '#fbe9c4' }[d]; c.beginPath(); c.ellipse(mx + Math.cos(q) * (14 + 60 * k), my + Math.sin(q) * (10 + 40 * k) + k * k * 40, 6, 4, q, 0, 7); c.fill(); } c.globalAlpha = 1; } }
    }
    function loop() {
      if (!S) return; const t = now() - S.t0;
      if (t < 2.4) { const k = Math.floor(t / .6); if (k > S.ticks && k < 4) { S.ticks = k; hit('tick'); } }
      for (const n of S.notes) { if (!n.hit && !n.missed && t - n.t > .16) { if (S.saves > 0) { S.saves--; mask.use(); n.hit = true; S.hits++; S.mouth = 1; S.shake = 1; hit(LANES[n.lane][0]); S.fx.push({ l: n.lane, t, txt: 'Got it!' }); continue; } /* the lion mask charm (js/luck.js) */ n.missed = true; S.miss++; S.combo = 0; cheer(-1, t); S.energy = Math.max(0, S.energy - .045); } }
      for (const [mt, nm] of S.marks) if (t >= mt && S.part !== nm && t < mt + .1) { S.part = nm; say($('.lion-msg'), nm); }
      if (V.both) pads.forEach(b => { if (b.dataset.seat === 'm') b.classList.toggle('due', !S.done && S.notes.some(n => n.mate && !n.hit && !n.missed && n.t - t < .45 && n.t - t > -.16)); });
      S.mouth *= .88; S.shake *= .9;
      drawScene(t);
      if (t > S.len && !S.done) finish();
      if (S.practice && S.done) { drawScene(t); return; }
      if (S.feast && !RM()) { const b = Math.floor((t - S.feast) * 2); if (b !== S.thump && b >= 0 && b < 9) { S.thump = b; hit(b % 4 === 3 ? 'cym' : 'drum'); } } // a few more bars of drumming to dance to
      if (S.feast && t > S.feast + 4.4) S.energy = Math.min(1, S.energy + .0015); // a good meal wakes the lion up
      if (S.feast && t > S.feast) for (let i = 0; i < 12; i++) if (!S.pals.some(p => p.i === i) && t > S.feast + i * .07) S.pals.push({ id: PALS[i], i, t });
      if (!S.done || !RM() || t < S.feast + 3) raf = requestAnimationFrame(loop);
    }
    function finish() {
      S.done = true; const tot = S.notes.length, acc = Math.round(100 * S.hits / tot), ok = acc >= 60 && S.energy >= .45;
      S.win = ok; S.score = Math.round(S.score); S.at = []; S.feast = S.len + (RM() ? .1 : !ok ? 1.3 : S.gala ? 5.4 : 2.6); if (!along) S.pals = []; S.gone = []; // the feast begins when the greens, and the New Year wish, have had their turn
      data.lion = data.lion || { best: 0 }; const nb = S.score > data.lion.best; if (nb) { data.lion.best = S.score; keep(); }
      say($('.lion-msg'), (ok ? 'The lion plucked the greens and scattered the leaves for good luck! ' : 'The lion is tired, so its friends bring it a feast. Keep the beat steady to help it reach the greens. ') + 'Score ' + S.score + (nb ? ' (a new best!)' : '') + ', ' + acc + '% of beats, longest streak ' + S.maxc + '.');
      if (S.today) { const r = row(), d = dayNo(); if (!r.done) data.lion.dd = d * 1000 + Math.min(999, r.n + 1); data.lion.db = d * 1e6 + Math.max(dayBest(), S.score); keep(); dayLine(); }
      const mask1 = ok && !((data.lion.m || 0) >> S.pal & 1); if (S.today) data.lion.u = Math.max(data.lion.u || 0, row().n); if (ok) data.lion.m = (data.lion.m || 0) | 1 << S.pal; if (ok && S.gala) data.lion.g = 1; keep();
      const fresh = LIONS.findIndex((l, i) => own(i) && !S.had.includes(i)), won = (fresh > 0 ? ' The ' + LIONS[fresh].name.toLowerCase().replace('new year', 'New Year') + ' is yours now!' : '') + (mask1 ? ' You won a lion mask!' : ''), paper = ok ? { label: 'My lion mask', go: () => { full(false); masks(S ? S.pal : 0); } } : null; whoLine();
      const next = nextUp(['crackers', 'race', 'niangate', 'lanterns', 'badluck', 'run']), r = row(), line = S.today ? (r.n > 1 ? r.n + ' days in a row!' : 'Come back tomorrow for a new one.') : '', extra = [paper, S.today || r.done ? null : { label: 'Today\u2019s drumming', go: () => $('#lday').click() }].filter(Boolean), pals = !along ? '' : S.most === 12 ? ' All twelve animals joined your dance!' : S.most ? ' ' + S.most + ' of 12 animals joined your dance.' : '', again = () => S && S.today ? $('#lday').click() : S && S.gala ? $('#lshow').click() : $('#lgo').click();
      if (!ok) winner({ title: acc >= 45 ? 'So close!' : 'Good try!', happy: false, text: 'You hit ' + acc + '% of the beats. Keep the beat steady, and the lion will reach the greens.' + pals + won, after: RM() ? 700 : 6800, look: 'See my score', again, back: () => { full(false); fit(); drawScene(now() - S.t0); return $('#lgo'); }, next, extra });
      LUCK.put($('.luck-at'), 'lion'); hit(ok ? 'gong' : 'low'); if (ok && !S.practice) winner({ title: S.gala ? 'Happy New Year!' : 'You won!', text: (S.gala ? 'The lion plucked the greens and rolled out a New Year wish for you!' : 'The lion reached the greens and scattered the leaves for good luck!') + pals + won + (line ? ' ' + line : ''), after: RM() ? 700 : S.gala ? 11000 : 8200, look: 'See my score', again, back: () => { full(false); fit(); drawScene(now() - S.t0); return $('#lgo'); }, next, extra });
    }
    function drawScene(t) {
      const { W, H, tall, fx, gx, top, lh, hx, r: R0, spd: SPD } = V, k = tall ? 1.4 : Math.max(1, Math.min(1.8, 640 / (cv.clientWidth || W))); c.clearRect(0, 0, W, H); // k: bigger words where the picture is small
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.gala ? '#14103a' : '#3a1020'); g.addColorStop(1, S.gala ? '#6a1a3a' : '#7a1c24'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (S.gala) sky(t);
      // lanterns along the top
      for (let i = 0; i < (tall ? Math.round(W / 104) : 9); i++) { const x = (tall ? 38 : 60) + i * 105, y = 26 + Math.sin(t * 1.5 + i) * (RM() ? 0 : 3);
        c.strokeStyle = LION_INK; c.lineWidth = 2.6; c.fillStyle = '#e8202f'; c.beginPath(); c.ellipse(x, y, 18, 15, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#ffd34a'; c.fillRect(x - 6, y - 17, 12, 4); c.strokeRect(x - 6, y - 17, 12, 4); c.fillRect(x - 6, y + 13, 12, 4); c.strokeRect(x - 6, y + 13, 12, 4); }
      // the greens, hung from a pole on the right
      const fin = S.done ? Math.min(1, (t - S.len) / 2.5) : 0, gy = tall ? top * .42 : 150;
      c.strokeStyle = '#d4a017'; c.lineWidth = 4; c.beginPath(); c.moveTo(gx, 40); c.lineTo(gx, gy - 28); c.stroke();
      if (!(S.done && S.win && fin > .6)) {
        c.strokeStyle = LION_INK; c.lineWidth = 2.8;
        for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#6ec458' : '#52a642'; c.beginPath(); c.ellipse(gx + Math.cos(i * 1.3) * 12, gy - 10 + Math.sin(i * 1.3) * 8, 18, 12, i, 0, 7); c.fill(); c.stroke(); }
        c.fillStyle = '#dc1422'; c.beginPath(); c.roundRect(gx - 10, gy + 4, 20, 28, 3); c.fill(); c.stroke();
        c.fillStyle = '#ffd34a'; c.font = '700 14px "Ma Shan Zheng", serif'; c.textAlign = 'center'; c.fillText('福', gx, gy + 23);
      }
      else for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, r = 40 + (fin - .6) * 260; c.fillStyle = '#68be52'; c.strokeStyle = LION_INK; c.lineWidth = 2; c.beginPath(); c.ellipse(gx - 60 + Math.cos(a) * r, gy + 40 + Math.sin(a) * r * .6 + (fin - .6) * 120, 10, 6, a, 0, 7); c.fill(); c.stroke(); }
      // the lion: moves toward the greens as its energy rises
      const e = S.energy, bob = RM() ? 0 : Math.sin(t * 6) * 4 * (.4 + e);
      const ls = tall ? Math.min(.95, top / 340) : .72; let lx = tall ? (160 + e * 180) * fx : 230 + e * 330, ly = (tall ? top * .64 : 188) - e * 20 + bob;
      if (S.done && S.win) { lx += (gx - 64 - lx) * Math.min(1, fin * 2); ly -= Math.sin(Math.min(1, fin * 1.5) * Math.PI) * 50; }
      if (S.done && !S.win) { lx -= fin * 120; ly += fin * 10; }
      const fu = S.feast ? RM() ? 1 : Math.max(0, Math.min(1, (t - S.feast) / 1.1)) : 0, fe = fu * fu * (3 - 2 * fu), ate = S.feast && !RM() && t > S.feast + 3.9 ? (t - S.feast - 3.9) % 1.2 : 9, open = ate < BITE + .1 ? Math.min(1, ate / .2) : ate < 1.1 ? .5 + .5 * Math.sin(ate * 30) : 0; // the walk to the table, then a bite every 1.2 seconds
      if (fe) { lx += (W / 2 - 14 - lx) * fe; ly += ((tall ? top * .76 : 226) + bob - ly) * fe; c.globalAlpha = fe; c.fillStyle = '#8f2430'; c.fillRect(0, tall ? top - 30 : 268, W, H); c.fillStyle = 'rgba(255,211,74,.5)'; c.fillRect(0, tall ? top - 30 : 268, W, 4); c.globalAlpha = 1; }
      drawPals(t, false);
      drawLion(c, lx, ly, ls, { mouth: Math.max(S.mouth, S.done && S.win && fin > .4 && fin < .7 ? 1 : 0, open), blink: (t > 0 && (t % 3.7) < .12) || (t >= 0 && e < .15 && !fe), tilt: (RM() || t < 0 ? 0 : Math.sin(t * 3) * .05 * (.3 + e)) + S.shake * .08 * Math.sin(Math.max(0, t) * 40), sleepy: t >= 0 && t < 2.4, pal: S.pal || 0, step: RM() || t < 0 ? 0 : t * 7 });
      drawPals(t, true); // these dance in front of it
      if (fe) feast(t, lx + 14 * ls, ly + 26 * ls);
      if (S.gala) crackers(t); if (S.gala && S.done && S.win && fin > .5 && !fe) scroll(Math.min(1, (t - S.len - 1.3) / 1.2, (S.feast - t) / .5));
      // lanes; they make room for the feast
      if (!fe) V.on.forEach((n, i) => { const l = LANES[n], y = top + i * lh; c.fillStyle = i % 2 ? 'rgba(0,0,0,.28)' : 'rgba(0,0,0,.18)'; c.fillRect(0, y, W, lh); c.fillStyle = '#ffe9b0'; c.font = '600 ' + 14 * k + 'px Fredoka, sans-serif'; c.textAlign = 'left'; c.fillText(k > 1.2 ? l[2] : l[2] + ' ' + l[1], 8, y + lh / 2 + 5 * k); });
      if (!fe) V.on.forEach((n, i) => { const y = top + i * lh + lh / 2; c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.beginPath(); c.arc(hx, y, R0, 0, 7); c.stroke(); });
      for (const n of S.notes) { const m = n.mate; if (!m || n.lane !== lane(0) || n.hit || m.hit) continue; const x = hx + (n.t - t) * SPD; if (x < hx - 40 || x > W + 30) continue; c.globalAlpha = n.missed ? .3 : 1; const y = top + lh / 2; c.fillStyle = '#ffe9b0'; c.strokeStyle = '#3a1020'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 7, y, 14, lh, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
      for (const n of S.notes) { if (n.hit) continue; const x = hx + (n.t - t) * SPD; if (x < hx - 40 || x > W + 30) continue; const y = top + V.on.indexOf(n.lane) * lh + lh / 2;
        c.globalAlpha = n.missed ? .3 : 1; c.fillStyle = ['#f2c230', '#e8202f', '#c07a2a'][n.lane]; c.beginPath(); c.arc(x, y, R0 - (n.lane === 2 ? 2 : 5), 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
      S.fx = S.fx.filter(f => t - f.t < .5); S.fx.forEach(f => { if (!V.on.includes(f.l)) return; const y = top + V.on.indexOf(f.l) * lh + lh / 2, k1 = (t - f.t) / .5; c.strokeStyle = 'rgba(255,233,176,' + (1 - k1) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(hx, y, R0 + k1 * 16, 0, 7); c.stroke(); if (f.txt) { c.fillStyle = 'rgba(255,255,255,' + (1 - k1) + ')'; c.font = '600 ' + 15 * k + 'px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(f.txt, hx + R0 + 41 * k, y - 10 - k1 * 10); } });
      // hud
      c.strokeStyle = 'rgba(58,16,32,.9)'; c.lineWidth = 5; c.lineJoin = 'round'; const put = (x, y0) => { c.strokeText(x, 16, y0); c.fillText(x, 16, y0); };
      c.fillStyle = '#fff'; c.font = '600 ' + 18 * k + 'px Fredoka, sans-serif'; c.textAlign = 'left'; put('Score ' + Math.round(S.score), 54 + 22 * k); put('Streak ' + S.combo, 54 + 46 * k); const ey = 54 + 58 * k;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(16, ey, 200, 12); c.fillStyle = '#ffd34a'; c.fillRect(16, ey, 200 * e, 12); c.fillStyle = '#fff'; c.font = '600 ' + 13 * k + 'px Fredoka, sans-serif'; put('Lion\u2019s energy', ey + 15 + 15 * k);
      if (t >= 0 && t < 2.4) { c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 48px Fredoka, sans-serif'; c.fillText(String(4 - Math.max(1, Math.ceil(t / .6))), W / 2, tall ? top * .35 : 150); }
      if (V.both && !S.done && !S.practice && t >= 0 && t < 6) { c.fillStyle = '#ffd34a'; c.textAlign = 'center'; c.font = '600 ' + 17 * k + 'px Fredoka, sans-serif'; c.fillText('Joined beats: tap Both', tall ? 352 * fx : W / 2, tall ? 92 + 24 * k : 78 + 24 * k); }
      if (S.joined && t - S.joined.t < 1.5 && t >= 0) { c.fillStyle = '#ffd34a'; c.textAlign = 'center'; c.font = '700 ' + 19 * k + 'px Fredoka, sans-serif'; S.joined.text.forEach((x, i) => c.fillText(x, tall ? 352 * fx : W / 2, (tall ? 82 : 66) + i * 23 * k)); }
      else if (S.part && !S.done) { c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.font = '600 ' + 18 * k + 'px Fredoka, sans-serif'; c.fillText(S.part, tall ? 352 * fx : W / 2, tall ? 92 : 78); }
    }
    // The New Year show: fireworks over the roofs, strings of firecrackers at both sides, and a scroll with a wish at the end.
    function sky(t) {
      const { W, top, tall } = V, calm = RM(); c.fillStyle = '#0d0a28'; for (let i = 0; i < 7; i++) { const x = W / 7 * (i + .5), y = top * (tall ? .5 : .62), w = W / 8; c.beginPath(); c.moveTo(x - w * .7, y); c.quadraticCurveTo(x - w * .3, y - 8, x, y - 34); c.quadraticCurveTo(x + w * .3, y - 8, x + w * .7, y); c.lineTo(x + w * .46, y); c.lineTo(x + w * .46, top); c.lineTo(x - w * .46, top); c.lineTo(x - w * .46, y); c.fill(); c.fillStyle = 'rgba(255,200,90,.5)'; c.fillRect(x - w * .2, y + 14, w * .12, 14); c.fillRect(x + w * .1, y + 14, w * .12, 14); c.fillStyle = '#0d0a28'; }
      const COL = ['#ffd34a', '#ff7a9a', '#7ad0ff', '#9af08a', '#ffb25a'], big = S.done && S.win ? 3 : 2;
      for (let j = 0; j < big; j++) { const T = calm ? 1.1 : Math.max(0, t) + j * .9, n = Math.floor(T / 1.8), u = calm ? .55 : T / 1.8 - n, q = (n * 7 + j * 13) % 11 / 11, x = W * (.1 + .8 * q), y = 60 + (n * 5 + j * 3) % 7 / 7 * top * .24, R = (tall ? 62 : 54) * Math.sqrt(u); c.globalAlpha = (1 - u) * .9; c.fillStyle = COL[(n + j * 2) % 5];
        for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, rr = i % 2 ? R : R * .62; c.beginPath(); c.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr + u * u * 16, 3.2 - u * 1.6, 0, 7); c.fill(); } } c.globalAlpha = 1;
    }
    function crackers(t) {
      const { W, top, tall } = V, m = S.marks.find(x => x[1] === 'Firecrackers!'), n = tall ? 7 : 8, len = m ? 8 * 4 * 60 / m[2] : 1, u = m ? Math.max(0, Math.min(1, (t - m[0]) / len)) : 0, left = Math.ceil(n * (1 - u)), dy = tall ? 24 : 22;
      for (const x of tall ? [W - 18] : [W - 76, W - 30]) { c.strokeStyle = '#d4a017'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 46); c.lineTo(x, 52 + left * dy); c.stroke();
        for (let i = 0; i < left; i++) for (const d of [-1, 1]) { c.save(); c.translate(x + d * 9, 62 + i * dy); c.rotate(d * .42); c.fillStyle = '#e8202f'; c.strokeStyle = LION_INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-5, -10, 10, 20, 3); c.fill(); c.stroke(); c.fillStyle = '#ffd34a'; c.fillRect(-5, -9, 10, 3); c.restore(); }
        if (u > 0 && u < 1 && left) { const y = 60 + left * dy, k = RM() ? 1 : .7 + .5 * Math.abs(Math.sin(t * 23)); c.fillStyle = '#ffd34a'; for (let i = 0; i < 8; i++) { const a = i * .785 + (RM() ? 0 : Math.floor(t * 9)); c.beginPath(); c.moveTo(x + Math.cos(a - .16) * 8, y + Math.sin(a - .16) * 8); c.lineTo(x + Math.cos(a) * 24 * k, y + Math.sin(a) * 24 * k); c.lineTo(x + Math.cos(a + .16) * 8, y + Math.sin(a + .16) * 8); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } }
    }
    function scroll(u) {
      if (u <= 0) return; const { W, tall, top } = V, e = 1 - (1 - u) ** 3, w = tall ? 104 : 92, full = Math.min(top - 74, tall ? 300 : 236), h = full * e, x = W / 2, y = 50;
      c.save(); c.fillStyle = '#d3152a'; c.strokeStyle = LION_INK; c.lineWidth = 3; c.beginPath(); c.rect(x - w / 2, y, w, h); c.fill(); c.stroke(); c.clip(); c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.strokeRect(x - w / 2 + 7, y + 4, w - 14, full - 8);
      c.fillStyle = '#ffd34a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + full * .19 + 'px "Ma Shan Zheng", serif'; [...'新年快乐'].forEach((z, i) => c.fillText(z, x, y + full * (.16 + i * .225))); c.restore();
      c.fillStyle = '#f5b82e'; c.strokeStyle = LION_INK; c.lineWidth = 3; for (const yy of [y, y + h]) { c.beginPath(); c.roundRect(x - w / 2 - 12, yy - 7, w + 24, 14, 7); c.fill(); c.stroke(); }
    }
    function drawLion(c, x, y, s, st) {
      renderPlushLion(c, x, y, s, st, false);
    }
    // draw a still lion before the start
    function still() { S = { notes: [], marks: [], len: 0, t0: now(), score: 0, combo: 0, energy: .35, fx: [], mouth: 0, shake: 0, done: true, win: false, part: '', pal: pal() }; drawScene(-1); S = null; }
    seat(); dayLine(); whoLine(); fit(); still();
    return { root, state: () => S, practice, begin: () => start(), dayChart, stop() { cancelAnimationFrame(raf); S = null; removeEventListener('resize', resize); document.removeEventListener('keydown', key); },
      endPractice() { if (S && S.practice) { cancelAnimationFrame(raf); S = null; say($('.lion-msg'), ''); } fit(); if (!S) still(); } };
  }


  // ---- the guided practice for each game
  function TUTORIALS() {
    const mine = c => c.S.sides ? c.S.sides[0].p : [], theirs = c => c.S.sides ? c.S.sides[1].p : [];
    // In a step with a throw and a move, the ring is on whichever comes next. miss: the throws are used up and the piece went somewhere else.
    const NEXT = c => c.S.phase === 'throw' ? '#ythrow' : '.yut-opts', miss = n => c => c.S.phase === 'throw' && !c.S.q.length && c.S.script.length < n;
    TUT.yut = [
      { t: 'The aim', hl: '.yut-board', enter: c => c.setup([], [], [], 'This is the board. Your pieces enter at the pink corner, bottom right, and travel up the right side, round the square and back.'),
        b: '<p>Each side has <b>four pieces</b>. Race all four round the board and back to the start corner before the other side does.</p><p>The big circles are <b>corners</b> and the <b>centre</b>: they open shortcuts across the middle.</p>' },
      { t: 'The four sticks', hl: '.yut-sticks',
        b: '<p>You throw four sticks instead of dice. Each has a <b>flat side</b> (light, striped) and a <b>round side</b> (dark). Count the flat sides facing up: that is how many steps <b>one piece</b> of yours may move.</p><table class="co-tab"><tr><th>Flat sides up</th><th>Name</th><th>Move</th></tr><tr><td>1</td><td>do (pig)</td><td>1</td></tr><tr><td>2</td><td>gae (dog)</td><td>2</td></tr><tr><td>3</td><td>geol (sheep)</td><td>3</td></tr><tr><td>4</td><td>yut (cow)</td><td>4, and throw again</td></tr><tr><td>none</td><td>mo (horse)</td><td>5, and throw again</td></tr></table>' },
      { t: 'Throw', hl: '#ythrow', focus: '#ythrow', enter: c => c.setup([], [], [2], ''), tb: '<p>Tap <b>Throw the sticks</b>.</p>', b: '<p>Press <b>Throw the sticks</b> (or the Space bar).</p>', todo: 'Throw the sticks.', done: 'Two flat sides are up, so one piece may move two steps. Nothing moves until you choose the piece.', until: c => c.S.q.length > 0 },
      { t: 'Move a piece', hl: '.yut-opts', focus: '.yut-opts button', b: '<p>Now choose which piece to move: use a button under the throws, or tap the <b>dashed gold circle</b> on the board. You have no pieces out yet, so bring in a new one.</p>', todo: 'Move a new piece onto the board.', done: 'Two flat sides, two steps: the line shows the way it went.', until: c => mine(c).some(p => p.pos !== null) },
      { t: 'Corners and shortcuts', hl: NEXT, miss: miss(2), focus: '#ythrow', enter: c => c.setup([3], [], [2, 3], 'Your piece is on station 3, two steps from the top-right corner.'),
        b: '<p>If a piece <b>stops exactly on a corner</b>, its next move cuts across the diagonal, a shortcut toward home. Throw, then move your piece onto the corner.</p>', todo: 'Throw, then move to the corner.', done: 'You are on the corner.', until: c => mine(c).some(p => p.pos === 5) },
      { t: 'Take the shortcut', hl: NEXT, focus: '#ythrow', b: '<p>Throw again. From the corner your piece now heads down the diagonal toward the centre. Stopping on the centre is even better: from there it is only three steps home.</p>', todo: 'Throw and move along the diagonal.', until: c => mine(c).some(p => typeof p.pos === 'string' && p.pos !== 'H') },
      { t: 'Catch the other side', hl: NEXT, miss: miss(2), focus: '#ythrow', enter: c => c.setup([4], [7], [3, 2], 'The computer\u2019s blue piece is on station 7, three steps ahead of your piece on 4.'),
        b: '<p>Land on the other side\u2019s piece and it goes <b>back to the start</b>, and you get <b>another throw</b>. Throw, then move your piece onto the blue one.</p>', todo: 'Catch the blue piece.', done: 'Caught! Now you throw again.', until: c => theirs(c).every(p => p.pos === null) },
      { t: 'Stack your pieces', hl: NEXT, miss: miss(1), focus: '#ythrow', enter: c => c.setup([2, 4], [], [2], 'You have pieces on stations 2 and 4.'),
        b: '<p>If your piece lands on <b>your own</b> piece, they stack and move together from then on. That is fast, but a catch sends both back.</p>', todo: 'Throw, then move the piece on 2 onto the one on 4.', until: c => { const m = mine(c).filter(p => p.pos !== null); return m.length === 2 && m[0].pos === m[1].pos; } },
      { t: 'Back-do: one step back', hl: NEXT, focus: '#ythrow', enter: c => c.setup([8], [], [-1], 'Your piece is on station 8.'),
        b: '<p>One stick has an <b>\u2715</b> on its flat side. If only that stick lands flat, it is <b>back-do</b>: a piece moves one step <b>back</b>.</p>', todo: 'Throw, then move back.', until: c => mine(c).some(p => p.pos === 7) },
      { t: 'Saving up throws', hl: NEXT, focus: '#ythrow', enter: c => c.setup([], [], [4, 2], ''),
        b: '<p>A <b>yut</b> or <b>mo</b> means throw again before you move. Then you choose which throw to use first: tap a throw to pick it, and move.</p>', todo: 'Throw twice, then use both throws.', until: c => c.S.q.length === 0 && mine(c).some(p => p.pos !== null) && c.S.phase === 'throw' },
      { t: 'You are ready!', b: '<p>That is all of it. The computer plays by the same rules. In a real game the sticks fall at random, so plan: shortcuts, catches and stacks win games.</p>' }
    ];
    const pl = c => c.S.pl[0] || { pos: 0, score: 0 };
    TUT.shagai = [
      { t: 'Four sides, four animals', hl: '.sh-bones', enter: c => c.setup('race', 0, [], '', ['horse', 'camel', 'sheep', 'goat']),
        b: '<p>A shagai is a small ankle bone. It can land on <b>four sides</b>, and each side is named after an animal: <b>horse</b>, <b>camel</b>, <b>sheep</b> and <b>goat</b>.</p><p>You toss <b>four</b> at a time.</p>' },
      { t: 'Horse Race: toss', hl: '#stoss', focus: '#stoss', enter: c => c.setup('race', 0, [['horse', 'horse', 'sheep', 'goat']], 'Your red horse is at the start.'),
        tb: '<p>Every <b>horse</b> you toss moves your horse <b>one space</b>. Tap <b>Toss the shagai</b>.</p>', b: '<p>In the Horse Race, every <b>horse</b> you toss moves your horse <b>one space</b>. Press <b>Toss the shagai</b> (or Space).</p>', todo: 'Toss the shagai.', done: 'Two horses: two spaces.', until: c => pl(c).pos >= 2 },
      { t: 'No horses?', hl: '#stoss', focus: '#stoss', enter: c => c.setup('race', 2, [['camel', 'sheep', 'goat', 'goat']], ''), b: '<p>Toss again. If no horse lands up, your horse waits.</p>', todo: 'Toss the shagai.', done: 'No horse, no move.', until: c => c.S.tosses >= 1 },
      { t: 'Turn and race home', hl: '.sh-track', focus: '#stoss', enter: c => c.setup('race', 6, [['horse', 'horse', 'horse', 'goat'], ['horse', 'horse', 'horse', 'horse'], ['horse', 'horse', 'horse', 'horse']], 'Your horse is one space from the turn.'),
        b: '<p>At the end of the track your horse <b>turns round</b> and races back. The first horse home wins. Toss until you get home.</p>', todo: 'Toss until your horse is home.', done: 'Home! You win the practice race.', until: c => pl(c).pos >= 14 },
      { t: 'Four Shagai: score sets', hl: '#stoss', focus: '#stoss', enter: c => c.setup('four', 0, [['horse', 'camel', 'sheep', 'goat']], ''),
        b: '<p>The other game, <b>Four Shagai</b>, scores what you toss. The first to <b>20 points</b> wins.</p><table class="co-tab"><tr><td>One of each animal</td><td>8</td></tr><tr><td>All four the same</td><td>4</td></tr><tr><td>Three the same</td><td>3</td></tr><tr><td>Two pairs</td><td>2</td></tr><tr><td>One pair</td><td>1</td></tr></table>', todo: 'Toss the shagai.', done: 'One of each: 8 points!', until: c => pl(c).score > 0 },
      { t: 'You are ready!', b: '<p>Pick a game, choose how many players, and press <b>Start</b>. Try <b>Real bones</b> to see how rarely a real bone lands on its horse side.</p>', endLabel: 'Choose a game' }
    ];
    TUT.riddles = [
      { t: 'Open a lantern', hl: '.lan-row', focus: '.lan', b: '<p>Each lantern holds a riddle. Tap or click any lantern to read it.</p>', todo: 'Open a lantern.', until: c => c.open >= 0 },
      { t: 'Choose the answer', hl: '.lan-q', focus: '.lan-q button', b: '<p>Pick one of the three answers. If it is wrong the lantern sways and you can try again. If it is right, the lantern lights up.</p>', todo: 'Answer the riddle.', until: c => c.lit > 0 },
      { t: 'Learn more', hl: '.lan-q', b: '<p>Each answer explains itself and links to the page about it. Light all twelve lanterns to finish. <b>New lanterns</b> deals a fresh set.</p>', endLabel: 'Keep playing' }
    ];
    TUT.kitchen = [
      { t: 'Choose a dish', hl: '.kit-dishes', focus: '.kit-d', b: '<p>Pick any of the five New Year dishes.</p>', todo: 'Choose a dish.', until: c => !!c.root.querySelector('.kit-slots') },
      { t: 'Put the steps in order', hl: '.kit-pool', focus: '.kit-pool button', b: '<p>The steps are mixed up below the numbered slots. Tap the step you would do <b>first</b>, then the next, and so on. Tap a placed step to take it back.</p>', todo: 'Fill every slot.', redo: c => !c.root.querySelector('.kit-card'), until: c => !!c.root.querySelector('#kcheck:not([aria-disabled])') || !!c.root.querySelector('.kit-card.done') },
      { t: 'Check your order', hl: '.kit-card', focus: '#kcheck', b: '<p>Press <b>Check my order</b>. Steps that are right from the start stay in place and show what they mean; the rest go back to the pile. Put those in order and check again, as many times as you like.</p>', todo: 'Finish the dish.', redo: c => !c.root.querySelector('.kit-card'), until: c => !!c.root.querySelector('.kit-card.done') },
      { t: 'Cooked!', b: '<p>Each finished dish tells you what it means at New Year. Try all five.</p>', endLabel: 'Keep cooking' }
    ];
    const ls = c => c.state() || {};
    TUT.lion = [
      { t: 'Hit the drum', hl: '.lion-pads', enter: c => c.practice([1], 4), tb: '<p>Red beats slide to the <b>gold circle</b>. Tap <b>Drum</b> when one is inside it.</p>', b: '<p>Red beats slide to the <b>gold circle</b>. Press <kbd>J</kbd> or <kbd>Space</kbd>, or tap <b>Drum</b>, when one is inside it.</p>', todo: 'Hit 4 drum beats.', until: c => ls(c).hits >= 4 },
      { t: 'Add the gong', hl: '.lion-pads', enter: c => c.practice([1, 1, 2], 6), tb: '<p>Brown beats are the <b>gong</b>. Play drum, drum, gong.</p>', b: '<p>Brown beats are the <b>gong</b>: press <kbd>G</kbd> or tap <b>Gong</b>. Play drum, drum, gong.</p>', todo: 'Hit 6 beats.', until: c => ls(c).hits >= 6 },
      { t: 'Wake the lion', hl: '.lion-cv', enter: c => c.endPractice(), endLabel: 'Start the dance',
        b: '<p>Good beats fill the <b>lion\u2019s energy</b>, and it dances closer to the greens. Misses tire it. Keep the energy high to the end!</p>' }
    ];
  }
  Object.assign(FN, { yut: yunnori, shagai, riddles, kitchen, lion });
  TUTORIALS();
  return { get as() { return as; }, quickstart, winner, nextUp, bits, minis, raceCard, hub, best, open, stop, add, coach, show, TOUCH, hit, pic, esc, shuffle, RM, keep, GAMES, renderPlushLion, store: data, current: () => cur, data: () => data,
    // What goes into a save link: results only. The postcard draft can hold people's names, so it stays on this device.
    forLink: () => KEEP.forLink(data),
    set onSave(f) { hook = f; } };
})();
