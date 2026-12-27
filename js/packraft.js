// Pack the raft: a balancing puzzle with the twelve animals. The rules are in js/packraft-sim.js. The choices are on the page (.pr-m); the game fills the screen (dialog.pr).
(() => {
  const M = MINI, data = M.store, R = PACKRAFT, calm = () => A11Y.calm(), TAU = Math.PI * 2, INK = '#2a1410';
  const rec = () => data.packraft || {}, mark = (k, v = 1) => { const r = data.packraft = data.packraft || {}; if (!(r[k] >= v)) { r[k] = v; M.keep(); } }; // help0..own7: stars, f_: stories found, s_: help seen
  const NAMES = { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' }, NAME = k => k === 'goat' ? YANG.name : NAMES[k], LOOK = k => k === 'goat' ? YANG.form : k;
  const Y = s => s.replace(/\bGoat\b/g, YANG.name); // Goat, Sheep or Ram, as chosen

  // ---- every word the player reads. js/lang/ has the translations: sentences with a name or a number in them are patterns there.
  const TWO = n => n === 2 ? 'two' : 'three', SPLASHES = n => n === 1 ? '1 splash' : n + ' splashes';
  const WORDS = {
    levels: ['Calm water', 'In a line', 'All twelve', 'Hopping Rabbit', 'Old rivals', 'Gusty river', 'The great crossing', 'Surprise'],
    modes: { help: ['Helping hand', 'Shows who would tip the raft'], own: ['On my own', 'No hints, and a wobblier raft'] },
    news: [null, // the new thing in each crossing: heading, what to do, pictures
      ['Wait your turn', 'The animals stand in a line. Only the two glowing ones can board next.', ['pig', 'dog']],
      ['Climb on!', 'All twelve are coming, but there are only seven places. Small animals can ride on bigger ones, up to three high.', ['ox', 'rat']],
      ['Rabbit won\u2019t sit still', 'Once Rabbit is aboard, it hops one place after each go. Its arrow shows where to. With a friend on its back, it stays put.', ['rabbit']],
      ['Old rivals', 'Some pairs don\u2019t get along. Put them side by side, and one gets shoved into the river!', ['rat', 'horse']],
      ['Here comes the wind', 'Every third go, a gust pushes the raft. The sign shows which way and when, so lean the other way first.', ['dragon']],
      ['Everything at once', 'Twelve animals, a hopping Rabbit, old rivals and the wind. Good luck!', ['monkey', 'goat', 'rooster']]],
    surprise: L => ['New animals every time.', L.hop && 'Rabbit hops.', L.clash && 'Rivals squabble.', L.wind && 'The wind blows.', L.pick === 2 ? 'The front two can board.' : 'The front three can board.'].filter(Boolean).join(' '),
    guide: ['Drag Ox to the middle of the raft. You can also tap Ox, then tap the place.', 'The number shows how heavy each animal is. Now put Goat on the right.', 'See it lean? Even it out: put Monkey on the left, a little further out.', 'The further from the middle, the harder an animal pulls. Now get everyone aboard!'],
    pick: n => 'Pick one of the ' + TWO(n) + ' glowing animals.', any: 'Pick any animal to start.',
    lean: (l, r) => l === r ? 'Perfectly level!' : 'Left pulls ' + l + ', right pulls ' + r + '. It leans ' + (l > r ? 'left' : 'right') + ' by ' + Math.abs(l - r) + '.',
    tip: (e, lim) => (e.by === 'wind' ? 'With the wind, the raft leans ' : 'The raft leans ') + (e.s > 0 ? 'right' : 'left') + ' by ' + Math.abs(e.at) + '. That\u2019s more than ' + lim + '. Splash!',
    clash: (a, b) => NAME(a) + ' and ' + NAME(b) + ' are old rivals. ' + NAME(a) + ' gets shoved in!', hop: 'Hop! Rabbit moves one place.', sit: k => 'With ' + NAME(k) + ' on its back, Rabbit sits still.',
    wind: s => 'Whoosh! The wind pushes ' + (s > 0 ? 'right' : 'left') + '.', log: 'Lots of splashing! The raft gets an extra log, so it can lean further now.', peace: 'Everyone is too wet to squabble. The rivals make up!',
    wait: n => 'Wait your turn! Only the ' + TWO(n) + ' glowing ones can board.', small: (a, b) => NAME(b) + ' can\u2019t carry ' + NAME(a) + '. Riders must be lighter.', full: 'Three high is enough!', under: k => 'Someone is riding on ' + NAME(k) + '. Move the top one first.', held: k => NAME(k) + ' weighs ' + R.W[k] + '. Where to?', back: k => NAME(k) + ' hops back to the end of the line.', jam: 'No one at the front fits now. Move a glowing animal on the raft to another place, or back to the shore.',
    end: ['', 'Soggy, but across!', 'Nearly dry!', 'Not one splash!'],
    stories: { // six moments from the story, found by how you pack: name, what happened, a hint
      rat: ['Rat rides on Ox', 'In the story of the Great Race, kind Ox carried Rat across the river. Then Rat leapt off Ox\u2019s head and finished first.', 'Who carried Rat over the river?'],
      raft: ['The raft crew', 'Goat, Monkey and Rooster really did cross on a raft. Rooster found it, and Goat and Monkey cleared the weeds and pushed it to the shore.', 'Put the three friends who shared a raft side by side.'],
      snake: ['The sneaky ride', 'Snake wriggled out from around one of Horse\u2019s hooves at the finish. Horse jumped back, and Snake came sixth.', 'Someone hid on Horse.'],
      rabbit: ['A puff of wind', 'Rabbit was stuck on a floating log, until Dragon blew a puff of wind that pushed it to the shore.', 'Put Rabbit next to the one who helped it.'],
      dog: ['Bath time', 'Dog came eleventh. The river was so clean that Dog stopped for a bath.', 'One animal likes getting wet.'],
      pig: ['Last as always', 'Pig got hungry, stopped to eat, and finished last of the twelve.', 'Let the last one in the race board last. It takes a big crossing.'] },
    facts: ['For about two thousand years, people in China have weighed things with a stick called a g\u01cench\u00e8ng. A small weight slides along it: the further out it goes, the harder it pulls. Your raft works the same way.',
      'An old Chinese history tells of a boy called Cao Chong. He put an elephant on a boat and marked how deep it sank. Then he filled the boat with other things until it sank to the same mark, and weighed those.',
      'Put the twelve animals in a circle, and each one has another straight across from it. In Chinese tradition, these pairs are said not to get along: Rat and Horse, Ox and Goat, Tiger and Monkey, Rabbit and Rooster, Dragon and Dog, Snake and Pig.']
  };

  // ---- the pictures: the river, the raft and the animals. Nothing here knows the rules.
  const ART = (() => {
    // where a rider stands: height of the back in the 256 px picture, measured from the feet, and how far behind the middle
    const BACK = { ox: [112, -18], horse: [98, -14], dragon: [82, -22], tiger: [98, -14], pig: [100, -16], goat: [86, -14], dog: [74, -14], monkey: [74, -8], snake: [44, -20], rooster: [84, -8], rabbit: [84, -6], rat: [60, 0] };
    const SZ = 1.72; // picture size, in places on the raft
    const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    function animal(c, k, f, x, y, u, o = {}) { // feet at x, y
      const id = LOOK(k), e = ASSETS.sprite(id, 'jump'), A = e && e.anims, i = A && (o.jump && ASSETS.loaded(A.jump.img) ? A.jump.img : ASSETS.loaded(A.idle.img) ? A.idle.img : null), s = u * SZ;
      c.save(); c.translate(x, y); if (o.rot) { c.translate(0, -s * .3); c.rotate(o.rot); c.translate(0, s * .3); } const q = o.squash || 0; c.scale(1 + q, 1 - q);
      if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 14; } c.globalAlpha *= o.alpha || 1; if (i) c.drawImage(i, (f % (i === A.jump.img ? 2 : 4)) * 256, 0, 256, 256, -s / 2, -s * 240 / 256, s, s); else { c.scale(s / 102, s / 102); PLUSH.draw(c, id, 0, 0, 0, { static: true }); } c.restore();
    }
    function tag(c, x, y, n, r) { dot(c, x, y, r + 2.5, INK); dot(c, x, y, r, '#fff6e6'); c.fillStyle = INK; c.font = `700 ${Math.round(r * 1.5)}px Fredoka,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + r * .1); }
    function back(w, h, hor, dpr) { // sky, peaks and far water, drawn once. Two screens wide: the view moves along while the raft crosses.
      const L = ASSETS.bg('river', { height: 1 }), IM = L ? L.layers.map(l => l.img) : [];
      const v = document.createElement('canvas'); v.width = w * 2 * dpr; v.height = h * dpr; const c = v.getContext('2d'); c.scale(dpr, dpr); c.fillStyle = '#8fc7dc'; c.fillRect(0, 0, w * 2, h);
      const bh = Math.max(hor / .62, 200), bw = bh * 1920 / 540; for (let k = 0; k < 3 && k < IM.length; k++) { const y = k ? hor - bh * .64 : 0; for (let x = -bw * (k === 2 ? .15 : .05); x < w * 2; x += bw - 1) c.drawImage(IM[k], x, y, bw, k ? bh : hor * 1.25); }
      const g = c.createLinearGradient(0, hor, 0, h); g.addColorStop(0, '#a5d3dc'); g.addColorStop(.35, '#5fb2c4'); g.addColorStop(1, '#2f87a5'); c.fillStyle = g; c.fillRect(0, hor, w * 2, h); c.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = 0; i < 70; i++) { const y = hor + 5 + Math.pow(i / 70, 1.6) * (h - hor), l = 14 + i * .7; rr(c, (i * 397) % (w * 2), y, l, 2, 1); c.fill(); } return v;
    }
    function wave(c, w, h, y, t, col, a, len, edge) { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, y + Math.sin(x / len + t) * a + Math.sin(x / len * .43 - t * .7) * a * .6); c.lineTo(w + 12, h); c.fillStyle = col; c.fill(); if (edge) { c.beginPath(); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, y + Math.sin(x / len + t) * a + Math.sin(x / len * .43 - t * .7) * a * .6); c.strokeStyle = edge; c.lineWidth = 2.5; c.stroke(); } }
    function raft(c, u, logs) { // drawn around its middle, deck at y = 0
      const hw = u * 3.72, r = u * .115, n = 2 + Math.min(4, logs);
      for (let i = n - 1; i >= 0; i--) { const y = r + i * r * 1.75, x = hw - (i % 2) * u * .1 - i * u * .05, g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, i > 1 ? '#c99a5a' : '#d9cf6c'); g.addColorStop(1, i > 1 ? '#7d5428' : '#8d8a35'); rr(c, -x, y - r, x * 2, r * 2, r); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, u * .045); c.stroke(); c.lineWidth = Math.max(1.5, u * .03); for (let q = -3; q < 4; q++) { const nx = q * u + (i % 2 ? u * .3 : -u * .45); if (Math.abs(nx) > x - r) continue; c.beginPath(); c.moveTo(nx, y - r); c.quadraticCurveTo(nx + r * .5, y, nx, y + r); c.stroke(); } }
      const h = r * 1.75 * (n - 1) + r * 2; for (const x of [-2.5, -.5, .5, 2.5]) { rr(c, x * u - u * .06, -u * .03, u * .12, h + u * .05, 3); c.fillStyle = '#c8102e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
    }
    function steps(c, u, y) { c.font = `700 ${Math.max(13, u * .25)}px Fredoka,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = -3; i <= 3; i++) { const s = i ? Math.abs(i) : '\u25C6'; c.lineWidth = 4; c.strokeStyle = 'rgba(20,60,80,.85)'; c.strokeText(s, i * u, y); c.fillStyle = i ? '#fff' : '#ffc93a'; c.fillText(s, i * u, y); } }
    function mark(c, x, y, r, kind, on) { // what would happen here: ok, tip, no, clash
      const f = { ok: '#ffc93a', tip: '#c8102e', no: '#8f8578', clash: '#7a2c9c' }[kind]; dot(c, x, y, r + (on ? 6 : 2.5), on ? '#fff' : INK); if (on) dot(c, x, y, r + 2.5, INK); dot(c, x, y, r, f); c.strokeStyle = kind === 'ok' ? INK : '#fff'; c.fillStyle = '#fff'; c.lineWidth = r * .26; c.lineCap = c.lineJoin = 'round'; c.beginPath(); const q = r * .45;
      if (kind === 'ok') { c.moveTo(x, y - q); c.lineTo(x, y + q); c.moveTo(x - q * .8, y + q * .2); c.lineTo(x, y + q); c.lineTo(x + q * .8, y + q * .2); c.stroke(); }
      if (kind === 'no') { c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); c.stroke(); }
      if (kind === 'tip') { c.moveTo(x, y - q * 1.4); c.bezierCurveTo(x + q * 1.7, y + q * .5, x + q * .8, y + q * 1.3, x, y + q * 1.3); c.bezierCurveTo(x - q * .8, y + q * 1.3, x - q * 1.7, y + q * .5, x, y - q * 1.4); c.fill(); }
      if (kind === 'clash') { c.moveTo(x + q * .4, y - q * 1.3); c.lineTo(x - q * .7, y + q * .2); c.lineTo(x + q * .6, y - q * .1); c.lineTo(x - q * .4, y + q * 1.3); c.stroke(); } }
    function bank(c, w, y, h) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f1d296'); g.addColorStop(1, '#d9a95e'); c.beginPath(); c.moveTo(0, y + 8); for (let x = 0; x <= w + 40; x += 40) c.quadraticCurveTo(x + 20, y + (x / 40 % 2 ? 9 : -3), x + 40, y + 4); c.lineTo(w + 40, y + h + 60); c.lineTo(0, y + h + 60); c.fillStyle = g; c.fill(); c.strokeStyle = '#fff4d4'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = '#5b8a3a'; c.lineWidth = 3; c.lineCap = 'round'; for (const x of [6, 15, 24, w - 24, w - 13, w - 5]) { c.beginPath(); c.moveTo(x, y + 16); c.quadraticCurveTo(x + 2, y - 4, x + (x < 100 ? 7 : -7), y - 14 - x % 7); c.stroke(); } }
    function shore(c, x, y, u) { c.beginPath(); c.moveTo(x + u * 40, y + u * 14); c.lineTo(x - u * 1.2, y + u * 14); c.quadraticCurveTo(x, y + u * .1, x + u * .9, y - u * .35); c.lineTo(x + u * 40, y - u * .5); c.fillStyle = '#8dbb5a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = INK; c.fillRect(x + u * 1.2, y - u * 2.6, u * .1, u * 2.2); c.beginPath(); c.moveTo(x + u * 1.3, y - u * 2.6); c.lineTo(x + u * 2.5, y - u * 2.2); c.lineTo(x + u * 1.3, y - u * 1.75); c.closePath(); c.fillStyle = '#c8102e'; c.fill(); c.stroke(); }
    function hand(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.lineTo(6, 19); c.lineTo(11, 29); c.lineTo(16, 27); c.lineTo(11, 17); c.lineTo(19, 17); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); c.restore(); }
    return { animal, tag, back, wave, raft, steps, mark, bank, shore, hand, dot, BACK, SZ };
  })();

  const STORY = Object.keys(WORDS.stories), GUIDE = [['ox', 3], ['goat', 4], ['monkey', 1]];
  let how = 'help'; // Helping hand or On my own, until the page is closed
  const starPic = on => '<svg' + (on ? ' class="on"' : '') + ' viewBox="0 0 24 24"><path d="M12 2l3 7 7.5.6-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5L9 9z"/></svg>', stars = n => '<span class="pr-st" role="img" aria-label="' + n + ' of 3 stars">' + [1, 2, 3].map(i => starPic(i <= n)).join('') + '</span>', im = k => '<img alt="" src="' + M.pic(LOOK(k)) + '">';

  function packraft(root) {
    root.innerHTML = '<div class="pr-m"><canvas class="pr-stage" width="720" height="360" aria-hidden="true"></canvas><div class="pr-panel"><p class="pr-lead">Get everyone across without a splash!</p><div class="pr-levels"></div><div class="pr-modes" role="radiogroup" aria-label="How much help"></div></div><details class="pr-found"><summary></summary><ul></ul></details></div>' +
      '<dialog class="pr" aria-label="Pack the raft"><canvas class="pr-c" tabindex="0" role="application" aria-label="The raft. Left and right arrows choose, Enter picks up and puts down, Escape cancels."></canvas>' +
      '<div class="pr-hud"><div class="pr-top"><button class="pr-sq" data-b="menu" type="button" aria-label="Back to all crossings"><svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg></button><b class="pr-when"></b><span class="pr-wet"></span><button class="pr-sq" data-b="again" type="button" aria-label="Start this crossing again"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2-5M18 3v5h-5"/></svg></button><button class="pr-sq" data-b="sound" type="button"></button></div>' +
      '<div class="pr-scale" aria-hidden="true"><b class="pr-gl"></b><div class="pr-track"><i class="pr-safe"></i><i class="pr-mid"></i><i class="pr-ghost" hidden></i><i class="pr-bub"></i></div><b class="pr-gr"></b></div><div class="pr-extra"><span class="pr-wind" hidden></span><span class="pr-pairs" hidden></span></div><p class="pr-say" role="status"></p></div>' +
      '<div class="pr-splash" hidden></div><div class="pr-toast" role="status" hidden></div><div class="pr-veil" hidden><div class="pr-card" role="dialog" aria-modal="true" aria-labelledby="pr-card-t" tabindex="-1"></div></div></dialog>';
    const Q = s => root.querySelector(s), D = Q('.pr'), $ = s => D.querySelector(s), cv = $('.pr-c'), c = cv.getContext('2d'), stop = new AbortController(), listen = (el, k, f) => el.addEventListener(k, f, { signal: stop.signal });
    let W = 0, H = 0, dpr = 1, u = 50, cx = 0, wy = 0, bankY = 0, cell = 60, per = 6, sb = 0, bg = null, pan = 0, S = null, vis = null, mode = 'menu', busy = false, gen = 0, t = 0, ang = 0, va = 0, aim = 0, sink = 0, sail = 0, land = 0, held = null, kb = null, gust = 0, guide = -1, bits = [], quarrel = null, raf = 0;
    const P = {}; for (const k of R.ALL) P[k] = { x: 0, y: 0, path: [], sq: 0, rot: 0, wet: 0 };
    // Waiting goes by the game's own clock, so it is slower when the player asked for that, and stands still while a panel is open.
    let due = []; const later = (s, f) => due.push([t + s, f]), wait = s => new Promise(r => later(s, r));
    const say = s => { $('.pr-say').textContent = s; };

    function layout() {
      if (!D.open || !S) return; W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const flat = H < 500 && W > 560; sb = parseFloat(getComputedStyle(D).getPropertyValue('--sb')) || 0;
      const n = S.L.who.length, hud = $('.pr-hud').getBoundingClientRect().bottom + 4, h = H - sb; per = W >= 620 ? 12 : 6; cell = Math.min((W - 14) / per, flat ? 58 : W >= 620 ? 84 : 66); const rows = Math.ceil(n / per); bankY = h - rows * cell - (flat ? 8 : 16); cx = W / 2;
      u = Math.max(18, Math.min((W - 14) / 7.9, (bankY - hud) / (flat ? 4 : 5.1), 104)); wy = Math.min(bankY - u * .85, hud + (bankY - hud) * .5 + u * 2.4); bg = ART.back(W, H, Math.max(0, wy - u * 1.9), dpr > 1 ? 1.5 : 1);
    }
    // where things are, on the screen
    const deck = () => wy - u * .42 + sink + (calm() ? 0 : Math.sin(t * 1.6) * u * .03), ease = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }, rx = () => cx - ease((sail - .7) / .3) * u * 3.4 - ease(land) * (cx + u * .5 - W * .2); // near the far side, the view moves along to show the shore
    const onRaft = (lx, ly) => { const s = Math.sin(ang), q = Math.cos(ang); return { x: rx() + lx * q - ly * s, y: deck() + lx * s + ly * q }; };
    function seat(col, i, cols = vis.cols) { let y = 0, x = (col - 3) * u; for (let j = 0; j < i; j++) { const b = ART.BACK[cols[col][j]], s = u * ART.SZ / 256; y -= b[0] * s; x += b[1] * s; } return onRaft(x, y); }
    function slot(k) { let i = vis.bank.indexOf(k); if (i < 0) i = 0; const n = Math.min(per, vis.bank.length), row = Math.floor(i / per), inRow = Math.min(per, vis.bank.length - row * per); return { x: W / 2 + (i % per - (inRow - 1) / 2) * cell, y: bankY + cell * (row + 1) + 2 - cell * .08, n }; }
    const home = k => { if (P[k].ashore) return P[k].ashore(); for (let q = 0; q < 7; q++) { const i = vis.cols[q].indexOf(k); if (i >= 0) return seat(q, i); } return slot(k); }, aboard = k => vis.cols.some(q => q.includes(k));
    const size = k => aboard(k) || mode === 'menu' ? u : cell / 1.55;
    const go = (k, to, dur, arc, o = {}) => P[k].path.push({ to, dur, arc, t: 0, ...o });

    function splash(x, y, n = 16) { AUDIO.fx('splash'); for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 260, r: 2 + Math.random() * 5, life: 1, f: '#e4f7fb' }); bits.push({ x, y, ring: 1, r: 8, life: 1, vx: 0, vy: 0 }); }
    function confetti() { for (let i = 0; i < 70; i++) bits.push({ x: Math.random() * W, y: -20 - Math.random() * H * .4, vx: (Math.random() - .5) * 60, vy: 90 + Math.random() * 120, r: 5, life: 3, f: ['#c8102e', '#ffc93a', '#fff', '#86c95a'][i % 4], paper: 1 }); }

    function gauge() {
      const l = R.side(vis.cols, -1), r = R.side(vis.cols, 1), m = vis.limit * 1.25, T = R.pull(vis.cols) + (vis.push || 0), pos = v => 50 + Math.max(-1, Math.min(1, v / m)) * 48 + '%'; $('.pr-gl').textContent = l; $('.pr-gr').textContent = r; $('.pr-bub').style.left = pos(T);
      const g = $('.pr-ghost'), k = held && held.k, q = held ? held.col : -1; g.hidden = !(k && S.mode === 'help' && q >= 0 && R.can(S, k, q)); if (!g.hidden) { const v = R.lean(S, k, q); g.style.left = pos(v); g.classList.toggle('bad', Math.abs(v) > S.limit); }
      $('.pr-wet').textContent = SPLASHES(vis.wet);
    }
    function signs() {
      const w = $('.pr-wind'); w.hidden = !S.wind; if (S.wind) { const now = S.wind.in === 1; w.className = 'pr-wind' + (S.wind.side < 0 ? ' l' : '') + (now ? ' now' : ''); w.innerHTML = `<svg viewBox="0 0 34 20"><path d="M2 7h20q6 0 6-4M2 13h27M24 8l6 5-6 5"/></svg><em>Pushes ${S.wind.side < 0 ? 'left' : 'right'} ${S.push}, ${now ? 'after this go' : 'in ' + S.wind.in + ' goes'}</em>`; }
      const p = $('.pr-pairs'), on = S.L.clash && !S.peace; p.hidden = !on; if (on) { const done = {}; p.innerHTML = S.L.who.filter(k => S.L.who.includes(R.CLASH[k]) && !done[k] && (done[R.CLASH[k]] = 1)).map(k => `<i title="${NAME(k)} and ${NAME(R.CLASH[k])}">${im(k)}<svg viewBox="0 0 12 18"><path d="M8 0L1 10h4L3 18l8-11H6z"/></svg>${im(R.CLASH[k])}</i>`).join(''); }
    }

    // play back what the rules say happened, one thing at a time
    async function run(evs) {
      const me = gen; busy = true; held = null; kb = null; jam = [];
      for (const e of evs) {
        if (me !== gen) return; const far = Math.max(Math.abs(e.T), e.k === 'wind' ? Math.abs(e.T + e.s * e.push) : 0); if (fish && far > e.limit - S.extra && far <= e.limit) { fish.use(); fish = null; const q = $('.pr-toast'); q.innerHTML = '<img alt="" src="' + RAISE.PICS.charm('fish', S.extra > 2) + '"><span><b>Phew!</b><span>Your lucky fish is holding the raft up.</span></span>'; q.style.top = $('.pr-hud').getBoundingClientRect().bottom + 8 + 'px'; q.hidden = false; AUDIO.fx('coin'); const g = gen; later(() => { if (g === gen) q.hidden = true; }, 3.4); }
        const fresh = () => { vis.cols = e.cols; vis.bank = e.bank; vis.wet = e.wet; vis.limit = e.limit; aim = e.T / e.limit * .17; gauge(); };
        if (e.k === 'board' || e.k === 'back') { fresh(); P[e.id].path = []; go(e.id, home, .2, e.k === 'back' ? u : u * .25, { end: () => { P[e.id].sq = .22; if (e.k === 'board') va += (e.c - 3) * R.W[e.id] * .006; AUDIO.fx('bump'); } }); say(e.k === 'back' ? WORDS.back(e.id) : WORDS.lean(R.side(e.cols, -1), R.side(e.cols, 1))); await wait(.42); }
        if (e.k === 'tip') { say(WORDS.tip(e, e.limit)); aim = e.s * .4; gust = e.by === 'wind' ? e.s : 0; AUDIO.fx('rumble'); await wait(calm() ? 1 : .75); }
        if (e.k === 'clash') { say(WORDS.clash(e.a, e.b)); quarrel = [e.a, e.b]; AUDIO.fx('cue'); await wait(.9); quarrel = null; }
        if (e.k === 'fell') {
          const from = e.ids.map(k => ({ x: P[k].x, y: P[k].y })); fresh(); if (e.extra) aim = (e.T + e.extra) / e.limit * .17;
          e.ids.forEach((k, i) => { const x = Math.max(24, Math.min(W - 24, cx + e.s * u * (3.5 - i * .8))), y = wy + u * .5; P[k].path = []; P[k].spin = e.s; go(k, () => ({ x, y }), .5 + i * .12, u * (1 + i * .5), { from: from[i], jump: 1, end: () => { splash(x, wy); P[k].wet = 1; } }); go(k, () => ({ x: x + (W / 2 - x) * .3, y: Math.min(bankY + 4, wy + u * .75) }), .75, 0, { swim: 1 }); go(k, home, .35, u * .5, { end: () => { P[k].wet = 0; P[k].sq = .15; } }); }); await wait(.75 + e.ids.length * .1);
        }
        if (e.k === 'hop') { fresh(); say(WORDS.hop); AUDIO.fx('jump'); P.rabbit.path = []; go('rabbit', home, .32, u * .9, { jump: 1, end: () => { P.rabbit.sq = .2; } }); await wait(.5); }
        if (e.k === 'sit' && !rec().s_sit) { mark('s_sit'); const q = e.cols.find(z => z.includes('rabbit')); say(WORDS.sit(q[q.indexOf('rabbit') + 1])); await wait(1.2); }
        if (e.k === 'wind') { say(WORDS.wind(e.s)); gust = e.s; vis.push = e.s * e.push; aim = (e.T + vis.push) / e.limit * .17; gauge(); AUDIO.fx('wind'); await wait(1.1); }
        if (e.k === 'calm') { gust = 0; vis.push = 0; fresh(); await wait(.25); }
        if (e.k === 'log') { fresh(); vis.logs++; say(WORDS.log); AUDIO.fx('card'); await wait(1.7); }
        if (e.k === 'peace') { say(WORDS.peace); AUDIO.fx('coin'); await wait(1.5); }
        if (e.k === 'story') { const n = e.n, s = WORDS.stories[n]; if (!rec()['f_' + n]) { mark('f_' + n); AUDIO.fx('coin'); const q = $('.pr-toast'); q.innerHTML = `${im(n === 'raft' ? 'goat' : n)}<span><b>${s[0]}</b><span>Just like in the story!</span></span>`; q.style.top = $('.pr-hud').getBoundingClientRect().bottom + 8 + 'px'; q.hidden = false; const g = gen; later(() => { if (g === gen) q.hidden = true; }, 3.4); await wait(.7); } }
        if (e.k === 'win') { await wait(.6); if (me === gen) finish(); return; }
      }
      if (me !== gen) return; vis.push = 0; aim = R.pull(S.cols) / S.limit * .17; busy = false; signs(); gauge(); const h0 = H; if (h0) fit(); jam = jammed(); if (guide >= 0) teach(); else if (jam.length) { say(WORDS.jam); AUDIO.fx('cue'); }
    }
    // Nobody at the front can board anywhere: the riders whose move would make room (or all of them, if one move is not enough).
    let jam = []; function jammed() {
      const fits = Z => R.picks(Z).some(k => Z.cols.some((q, i) => R.can(Z, k, i))); if (!S.bank.length || fits(S)) return []; const tops = S.cols.map(q => q[q.length - 1]).filter(Boolean);
      const good = tops.filter(k => { const Z = R.copy(S); Z.cols = Z.cols.map(q => q.filter(z => z !== k)); return fits(Z); }); return good.length ? good : tops;
    }
    let hudH = 0; const fit = () => { const h = $('.pr-hud').offsetHeight; if (Math.abs(h - hudH) > 24) { hudH = h; layout(); } };
    function act(k, col) { const evs = col < 0 ? R.back(S, k) : R.place(S, k, col); run(evs); }

    function teach() { const on = S.cols.flat(); if (S.wet || on.length > 3) guide = -1; else if (!on.length) guide = 0; else if (on.length === 1) guide = on[0] === 'ox' ? 1 : 3; else if (on.length === 2 && on.includes('goat') && R.pull(S.cols) > 0) guide = 2; else guide = 3; if (guide >= 0) say(Y(WORDS.guide[guide])); if (guide === 3) guide = -1; }
    // ---- where to go: a crossing, the next one, or back to the page
    function show() { if (!D.open) { D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }
    let fish = null; // the charm brought from Raise a zodiac animal: it holds the raft when it leans past where it would tip
    function begin(n, seed, L) { // L: the same animals again, for a surprise
      gen++; due = []; mode = 'play'; S = R.start(n, how, seed || Math.floor(Math.random() * 1e9)); fish = LUCK.bring('fish'); S.extra = fish ? fish.times * 2 : 0; S.limit += S.extra; if (L) { S.L = L; S.bank = L.who.slice(); S.wind = L.wind ? { in: R.EVERY, side: 1 } : null; }
      vis = { cols: S.cols, bank: S.bank, limit: S.limit, wet: 0, push: 0, logs: 0 }; busy = false; held = kb = quarrel = skip = null; gust = sail = land = pan = sink = ang = va = aim = 0; bits = []; jam = []; shut(); show(); ASSETS.warmSprites(R.ALL.map(LOOK)); AUDIO.init();
      $('.pr-splash').hidden = $('.pr-toast').hidden = true; $('.pr-hud').hidden = false; $('.pr-when').textContent = WORDS.levels[n]; guide = n === 0 ? 0 : -1; say(S.L.pick ? WORDS.pick(S.L.pick) : WORDS.any); if (!guide) teach(); signs(); gauge(); sound(); hudH = $('.pr-hud').offsetHeight; layout();
      for (const k of S.L.who) { P[k].path = []; P[k].wet = P[k].rot = 0; P[k].ashore = null; Object.assign(P[k], home(k)); } AUDIO.play('river'); cv.focus({ preventScroll: true }); const w = WORDS.news[n];
      if (n === 7) card('<div class="pr-pics">' + S.L.who.slice(0, 3).map(im).join('') + '</div><h2 id="pr-card-t">A surprise crossing</h2><p>' + WORDS.surprise(S.L) + '</p>', [['Start', shut]]);
      else if (w && !rec()['s_' + n]) { mark('s_' + n); card('<div class="pr-pics">' + w[2].map(im).join('') + '</div><h2 id="pr-card-t">' + w[0] + '</h2><p>' + w[1] + '</p>', [['Start', shut]]); }
    }
    const RIDE = () => calm() ? 1 : 4.8; let skip = null, ride = 1; // seconds on the water; a tap goes straight to the stars
    function ashore() { // everyone hops off, the nearest to the bank first
      if (calm()) return; const ks = vis.cols.flatMap(q => q.slice().reverse()).sort((a, b) => P[b].x - P[a].x), from = u * 5, room = Math.min(W * .8 - u * 1.8, ks.length * u * .8);
      ks.forEach((k, i) => later(.15 + i * .13, () => { if (mode !== 'sail') return; const x = from + room * (1 - i / Math.max(1, ks.length - 1)), at = () => ({ x: rx() + x, y: wy - u * (.34 - (i % 2) * .26) }); P[k].path = []; P[k].ashore = at; go(k, at, .5, u * 1.3, { jump: 1, end: () => { P[k].sq = .2; } }); if (i % 2 === 0) AUDIO.fx('jump'); }));
    }
    function finish() {
      const me = gen; mode = 'sail'; ride = RIDE(); say('Everyone is aboard. Off we go!'); AUDIO.fx('go'); sail = .001; shut(); later(ride, () => { if (me !== gen || mode !== 'sail') return; ashore(); say(''); confetti(); AUDIO.fx('finish'); const s = $('.pr-splash'); s.textContent = 'Everyone made it!'; s.hidden = false; });
      let shown = false; const result = () => {
        if (me !== gen || shown) return; shown = true; skip = null; $('.pr-splash').hidden = true; const n = S.n, st = R.stars(S), by = Math.abs(R.pull(S.cols)); mark(S.mode + n, st);
        card(stars(st) + '<h2 id="pr-card-t">' + WORDS.end[st] + '</h2><p>' + (S.wet ? SPLASHES(S.wet) + '. ' + (st === 2 ? 'No splashes earns three stars.' : 'Three or fewer earns two stars.') : 'Everybody stayed dry.') + '</p>' + (by ? '<p class="pr-why">The raft leaned by ' + by + ' at the end. Can you get it to 0?</p>' : '<p><span class="pr-gold">Perfectly level raft!</span></p>') + '<p class="pr-why">' + Y(WORDS.facts[S.turns % 3]) + '</p>',
          [n < 7 ? ['Next crossing', () => begin(n + 1)] : ['Another surprise', () => begin(7)], ['Play again', () => begin(n, 0, S.L), 1], ['All crossings', leave, 1]]); AUDIO.fx('cheer'); };
      later(ride + (calm() ? 1.3 : 3.4), result); later(.6, () => { if (me === gen && !shown) skip = result; });
    }
    function leave() { const n = S ? S.n : 0; gen++; due = []; mode = 'menu'; S = held = kb = skip = null; bits = []; jam = []; shut(); cancelAnimationFrame(raf); AUDIO.stop(); const cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (D.open) D.close(); bg = null; cv.width = cv.height = 1; menu(); const b = Q('.pr-levels [data-n="' + n + '"]'); if (b) b.focus({ preventScroll: true }); }
    function ask() { if (mode === 'play' && S.turns) card('<h2 id="pr-card-t">Stop this crossing?</h2><p>The raft will be empty when you come back.</p>', [['Carry on', shut], ['Stop', leave, 1]], shut); else leave(); }

    // ---- cards. Their buttons wake up after a moment, so that a last tap in the game cannot press one.
    let btns = [], esc = null, cardN = 0;
    function card(html, bs, out = null) { held = null; btns = bs; const d = $('.pr-card'), id = ++cardN; d.innerHTML = html + '<div class="row">' + bs.map((b, i) => '<button type="button" class="btn' + (b[2] ? ' ghost' : '') + '" data-i="' + i + '" disabled>' + b[0] + '</button>').join('') + '</div>'; $('.pr-veil').hidden = false; d.scrollTop = 0; esc = null; d.focus({ preventScroll: true }); setTimeout(() => { if (id !== cardN || $('.pr-veil').hidden) return; d.querySelectorAll('button').forEach(b => { b.disabled = false; }); esc = out; d.querySelector('button').focus({ preventScroll: true }); }, 400); }
    function shut() { cardN++; esc = null; $('.pr-veil').hidden = true; if (D.open) cv.focus({ preventScroll: true }); }
    $('.pr-card').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) { AUDIO.fx('beep'); btns[b.dataset.i][1](); } };
    $('.pr-veil').onkeydown = e => { if (e.key === 'Tab') { const f = [...$('.pr-card').querySelectorAll('button:not([disabled])')], i = f.indexOf(document.activeElement); if (!f.length || (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); if (f.length) f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
    const sound = () => { const b = $('[data-b=sound]'), m = AUDIO.muted; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6"/>') + '</svg>'; b.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); };
    $('[data-b=menu]').onclick = ask; $('[data-b=again]').onclick = () => { if (mode === 'play') begin(S.n, 0, S.L); }; $('[data-b=sound]').onclick = () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); sound(); };
    D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('keydown', e => { if (e.key !== 'Escape') return; e.preventDefault(); if (!$('.pr-veil').hidden) { if (esc) esc(); } else if (mode === 'sail') { if (skip) skip(); } else if (held) { const k = held.k; held = null; go(k, home, .2, 0); gauge(); } else ask(); }); D.addEventListener('close', () => { if (mode !== 'menu') leave(); });

    // dragging, or tap an animal and then tap a place
    const colAt = x => { const q = Math.round((x - rx()) / u / Math.cos(ang)) + 3; return Math.abs(x - rx()) > u * 4.1 ? -1 : Math.max(0, Math.min(6, q)); };
    const grab = () => [...R.picks(S), ...S.cols.map(q => q[q.length - 1]).filter(Boolean)].filter(k => !P[k].path.length);
    function hit(x, y) { let b = null, d = 1e9; for (const k of S.L.who) { const s = size(k) * ART.SZ, q = Math.hypot((x - P[k].x) / (aboard(k) ? .8 : 1), y - (P[k].y - s * .3)); if (q < d && q < Math.max(30, s * .48)) { d = q; b = k; } } return b; }
    function no(k, col) { const q = S.cols[col].filter(z => z !== k); say(q.length >= 3 ? WORDS.full : WORDS.small(k, q[q.length - 1])); AUDIO.fx('beep'); }
    function drop(k, col) { if (R.at(S, k) === col) { held = null; go(k, home, .15, 0); return; } if (R.can(S, k, col)) act(k, col); else { no(k, col); const h = held; held = null; if (h) go(k, home, .25, u * .3); gauge(); } }
    cv.onpointerdown = e => {
      if (mode === 'sail' && skip) { skip(); return; }
      if (mode !== 'play' || busy || e.button || (held && held.drag)) return; AUDIO.init(); kb = null; const x = e.clientX, y = e.clientY, k = hit(x, y);
      if (held && y < bankY - 4 && colAt(x) >= 0 && k !== held.k) { drop(held.k, colAt(x)); return; }
      if (held && y >= bankY && !k && aboard(held.k)) { act(held.k, -1); return; }
      if (!k) { if (held) { held = null; gauge(); } return; }
      if (held && held.k === k) { held.again = true; } if (!grab().includes(k)) { if (!P[k].path.length) { say(aboard(k) ? WORDS.under(k) : WORDS.wait(S.L.pick)); AUDIO.fx('beep'); } return; }
      held = { k, drag: true, id: e.pointerId, x0: x, y0: y, x, y, moved: false, col: -1, again: held && held.again, lift: e.pointerType === 'mouse' ? 0 : 34 }; try { cv.setPointerCapture(e.pointerId); } catch (q) {} say(WORDS.held(k)); AUDIO.fx('jump'); gauge();
    };
    cv.onpointermove = e => { if (!held) { if (e.pointerType === 'mouse' && mode === 'play') { const k = !busy && hit(e.clientX, e.clientY); cv.style.cursor = k && grab().includes(k) ? 'grab' : ''; } return; } if (held.drag && e.pointerId !== held.id) return; const x = e.clientX, y = e.clientY; if (!held.drag) { if (e.pointerType === 'mouse') { held.col = y < bankY ? colAt(x) : -1; gauge(); } return; } held.x = x; held.y = y; if (Math.hypot(x - held.x0, y - held.y0) > 9) held.moved = true; const q = held.moved && y - held.lift < bankY - 6 ? colAt(x) : -1; if (q !== held.col) { held.col = q; gauge(); } };
    const up = e => { if (!held || !held.drag || e.pointerId !== held.id) return; const h = held; if (!h.moved) { if (h.again) { held = null; go(h.k, home, .15, 0); } else held = { k: h.k, col: -1 }; gauge(); return; } if (h.col >= 0 && e.type === 'pointerup') drop(h.k, h.col); else if (aboard(h.k) && h.y > bankY && e.type === 'pointerup') act(h.k, -1); else { held = null; go(h.k, home, .25, u * .2); gauge(); } }; cv.onpointerup = cv.onpointercancel = up;
    cv.onkeydown = e => {
      if (mode === 'sail' && skip && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skip(); return; }
      if (mode !== 'play' || busy) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], g = grab(); if (d) { e.preventDefault(); if (held) { held.col = held.col < 0 ? 3 : Math.max(0, Math.min(6, held.col + d)); const q = S.cols[held.col].filter(z => z !== held.k), top = q[q.length - 1]; say(`${held.col === 3 ? 'The middle' : Math.abs(held.col - 3) + (held.col < 3 ? ' left' : ' right')}. ${top ? 'On top of ' + NAME(top) + '.' : 'Empty.'}`); gauge(); } else { kb = g[(Math.max(-1, g.indexOf(kb)) + d + g.length) % g.length]; if (kb) say(`${NAME(kb)}, weight ${R.W[kb]}`); } }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (held && held.col >= 0) drop(held.k, held.col); else if (kb && !held) { held = { k: kb, col: -1 }; say(WORDS.held(kb)); } }
    };
    const tips = (k, q) => { const v = R.lean(S, k, q), g = S.wind && S.wind.in === 1 ? S.wind.side * S.push : 0; return Math.abs(v) > S.limit || Math.abs(v + g) > S.limit; };
    function step(dt) {
      t += dt; if (due.some(d => d[0] <= t)) { const now = due.filter(d => d[0] <= t); due = due.filter(d => d[0] > t); now.forEach(d => d[1]()); }
      const tip = Math.abs(aim) > .3, sway = calm() ? 0 : Math.sin(t * 1.1) * .012; va += ((aim + sway - ang) * (tip ? 26 : 38) - va * (tip ? 6 : 4.2)) * dt; ang += va * dt; ang = Math.max(-.45, Math.min(.45, ang)); const all = vis.cols.flat().reduce((a, k) => a + R.W[k], 0); sink += (all / 55 * u * .2 - sink) * Math.min(1, dt * 4);
      if (mode === 'sail') { sail = Math.min(1, sail + dt / ride); pan = ease(sail); if (sail === 1 && !calm()) land = Math.min(1, land + dt / 1.8); aim = calm() || sail === 1 ? 0 : Math.sin(sail * ride * 2.6) * (.05 + .09 * Math.sin(sail * Math.PI)); }
      for (const k of R.ALL) { const p = P[k]; p.sq *= Math.pow(.002, dt); if (held && held.k === k && held.drag && held.moved) { p.x += (held.x - p.x) * Math.min(1, dt * 25); p.y += (held.y - held.lift + u * .5 - p.y) * Math.min(1, dt * 25); p.path = []; p.rot = 0; continue; }
        if (!vis.bank.includes(k) && !aboard(k)) continue; const a = p.path[0]; if (a) { if (!a.t) a.from = a.from || { x: p.x, y: p.y }; a.t += dt; const q = Math.min(1, a.t / a.dur), e = a.swim ? q : q * q * (3 - 2 * q), to = a.to(k); p.x = a.from.x + (to.x - a.from.x) * e; p.y = a.from.y + (to.y - a.from.y) * e - Math.sin(q * Math.PI) * a.arc; p.jump = a.jump; p.swim = a.swim; p.rot = a.jump && p.spin ? q * p.spin * 1.2 : 0; if (q >= 1) { p.path.shift(); p.rot = 0; p.jump = p.swim = 0; if (!p.path.length) p.spin = 0; if (a.end) a.end(); } }
        else { const h = home(k); if (aboard(k)) { p.x = h.x; p.y = h.y; } else { p.x += (h.x - p.x) * Math.min(1, dt * 12); p.y += (h.y - p.y) * Math.min(1, dt * 12); } } }
      bits = bits.filter(b => (b.life -= dt * (b.paper ? 1 : 1.3)) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; if (!b.ring && !b.paper) b.vy += 620 * dt; if (b.ring) b.r += 70 * dt; }
    }

    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(bg, -pan * W * .7, 0, W * 2, H); const T = R.pull(vis.cols), play = mode === 'play', order = vis.cols.flat(); const f = k => calm() ? 0 : Math.floor(t * 4 + R.W[k] * 1.7);
      if (mode === 'sail') ART.shore(c, rx() + u * 3.9 + (1 - pan) * W, wy, u);
      ART.wave(c, W, H, wy - u * .12, t * .9, 'rgba(60,150,175,.55)', 3, 46);
      if (gust) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const l = 60 + i * 9, x = ((t * 620 + i * 211) % (W + 200)) - 100, y = wy - u * (.4 + (i * 1.37) % 3.6); c.beginPath(); const q = gust > 0 ? x : W - x; c.moveTo(q, y); c.quadraticCurveTo(q + gust * l * .5, y - 8, q + gust * l, y); c.stroke(); } }
      const swimmers = R.ALL.filter(k => P[k].wet && P[k].path.length && P[k].path[0].swim); for (const k of swimmers) { ART.animal(c, k, f(k), P[k].x, P[k].y + u * .35 + Math.sin(t * 9) * 3, u); }
      c.save(); const o = onRaft(0, 0); c.translate(o.x, o.y); c.rotate(ang); ART.raft(c, u, vis.logs); c.restore();
      const one = k => { const p = P[k], ab = aboard(k), z = size(k), h = held && held.k === k, can = play && (jam.length ? jam.includes(k) : !ab && (!S.L.pick || R.picks(S).includes(k))), sh = quarrel && quarrel.includes(k) ? Math.sin(t * 60) * 4 : 0, scared = ab && !p.ashore && Math.abs(aim) > .125 && Math.sign(p.x - cx) === Math.sign(aim);
        if (can && (S.L.pick || jam.length) && !busy && !h) { c.beginPath(); c.ellipse(p.x, p.y - 2, z * .72, z * .2, 0, 0, 7); c.fillStyle = '#ffc93a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
        ART.animal(c, k, p.jump ? 0 : f(k), p.x + sh, p.y - (h && !held.moved ? 8 : 0), z, { rot: p.rot + (ab && !p.ashore && !p.path.length ? ang : 0), squash: p.sq, jump: p.jump || scared && Math.abs(aim) > .3, glow: h || kb === k ? '#fff' : null, alpha: play && !ab && !can && !p.path.length ? .62 : 1 });
        if (scared) { c.fillStyle = '#d6f3fb'; c.strokeStyle = '#0b6d8c'; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(p.x + s * z * .45, p.y - z * (1.05 + (t * 1.5 + s * .25) % .4), 3, 5, 0, 0, 7); c.fill(); c.stroke(); } } };
      order.filter(k => !(held && held.k === k && held.drag)).forEach(k => { if (!(P[k].wet && P[k].path.length)) one(k); });
      if (mode === 'play') for (const k of order) { if (held && held.k === k && held.drag && held.moved) continue; const p = P[k], r = Math.max(9, u * .19), q = Math.sin(ang) * 0; ART.tag(c, p.x - u * .28 + q, p.y - r - u * .1, R.W[k], r); }
      if (play && vis.cols[R.at({ cols: vis.cols }, 'rabbit')] && S.L.hop && !busy) { const i = vis.cols.findIndex(q => q.includes('rabbit')), q = vis.cols[i]; if (q[q.length - 1] === 'rabbit') { let d = S.dir; const ok = v => i + v >= 0 && i + v < 7 && R.can(S, 'rabbit', i + v); if (!ok(d)) d = -d; if (ok(d)) { const x = P.rabbit.x + d * u * .55, y = P.rabbit.y - u * 1.15; c.lineWidth = u * .2; c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round'; for (const pass of [0, 1]) { if (pass) { c.strokeStyle = '#ffc93a'; c.lineWidth = u * .1; } c.beginPath(); c.moveTo(x - d * u * .35, y); c.quadraticCurveTo(x, y - u * .4, x + d * u * .3, y); c.moveTo(x + d * u * .06, y - u * .06); c.lineTo(x + d * u * .3, y); c.lineTo(x + d * u * .33, y - u * .24); c.stroke(); } } } }
      ART.wave(c, W, H, wy + u * .02, t * 1.2 + 2, 'rgba(47,135,165,.72)', 4, 38, 'rgba(255,255,255,.7)');
      if (mode === 'play') { c.save(); const q = onRaft(0, 0); c.translate(q.x, q.y); c.rotate(ang); ART.steps(c, u, u * .62 + Math.min(4, vis.logs) * u * .16); c.restore(); }
      const by = bankY + (mode === 'sail' ? pan * (H - bankY + 40) : 0); if (bankY < H) ART.bank(c, W, by, H - bankY);
      if (play) { for (const k of vis.bank) if (!(held && held.k === k && held.drag) && !(P[k].wet && P[k].path.length)) { one(k); ART.tag(c, P[k].x - cell * .27, P[k].y - cell * .17, R.W[k], Math.max(9, cell * .15)); } }
      for (const k of R.ALL) if (P[k].path.length && P[k].wet && !P[k].path[0].swim || (P[k].path.length && P[k].path[0].jump && !aboard(k))) one(k);
      if (quarrel) { const [a, b] = quarrel.map(k => P[k]); ART.mark(c, (a.x + b.x) / 2, Math.min(a.y, b.y) - u * 1.2, u * .3, 'clash'); }
      if (play && held && !busy) { for (let q = 0; q < 7; q++) { if (R.at(S, held.k) === q) continue; const cl = S.cols[q].filter(z => z !== held.k), tmp = S.cols.map(z => z.slice()); tmp[q] = [...cl, held.k]; const s = seat(q, cl.length, tmp), ok = R.can(S, held.k, q), kind = !ok ? 'no' : R.foe(S, held.k, q) ? 'clash' : S.mode === 'help' && tips(held.k, q) ? 'tip' : 'ok', y = ok ? s.y - u * .4 : seat(q, Math.max(0, cl.length - 1), tmp).y - u * 1; ART.mark(c, onRaft((q - 3) * u, 0).x, y, u * (held.col === q ? .3 : .22), kind, held.col === q); } if (held.drag) { one(held.k); ART.tag(c, P[held.k].x - u * .28, P[held.k].y - u * .3, R.W[held.k], Math.max(9, u * .19)); } }
      if (play && guide >= 0 && !held && !busy && $('.pr-veil').hidden) { const [k, q] = GUIDE[guide], a = P[k], b = onRaft((q - 3) * u, -u * .4), z = Math.min(1, (t % 2.2) / 1.5), e = z * z * (3 - 2 * z); const x = a.x + (b.x - a.x) * e, y = a.y - u * .4 + (b.y - a.y + u * .4) * e; ART.mark(c, b.x, b.y, u * .24, 'ok', true); c.globalAlpha = .75; if (z < 1) ART.animal(c, k, 0, x, y + u * .4, u * .8); c.globalAlpha = 1; ART.hand(c, x, y, 1.3); }
      for (const b of bits) { if (b.ring) { c.strokeStyle = `rgba(255,255,255,${b.life})`; c.lineWidth = 3; c.beginPath(); c.ellipse(b.x, b.y, b.r, b.r * .3, 0, 0, 7); c.stroke(); } else if (b.paper) { c.save(); c.translate(b.x, b.y); c.rotate(b.life * 4); c.fillStyle = b.f; c.fillRect(-4, -6, 8, 12); c.restore(); } else ART.dot(c, b.x, b.y, b.r, b.f); }
    }
    let last = 0; function frame(ms) { raf = requestAnimationFrame(frame); const dt = Math.min(.15, (ms - (last || ms)) / 1000) * A11Y.speed(), n = Math.ceil(dt / .017); last = ms; for (let i = 0; i < n; i++) step(dt / n); if (D.open && bg && S) draw(); }

    // ---- the page: pick a crossing and how much help
    function menu() {
      const b = n => rec()[how + n] || 0; let next = [0, 1, 2, 3, 4, 5, 6].find(n => !b(n)); if (next === undefined) next = 7;
      A11Y.hold(Q('.pr-levels'), () => { Q('.pr-levels').innerHTML = WORDS.levels.map((w, n) => '<button type="button" data-n="' + n + '"' + (n === next ? ' class="go" data-start' : '') + '><b>' + (n < 7 ? n + 1 : '?') + '</b><span>' + w + '</span>' + stars(b(n)) + '</button>').join(''); });
      Q('.pr-levels').querySelectorAll('button').forEach(x => { x.onclick = () => begin(+x.dataset.n); });
      A11Y.hold(Q('.pr-modes'), () => { Q('.pr-modes').innerHTML = Object.keys(WORDS.modes).map(k => '<button type="button" role="radio" data-m="' + k + '" aria-checked="' + (k === how) + '" tabindex="' + (k === how ? 0 : -1) + '"><b>' + WORDS.modes[k][0] + '</b><span>' + WORDS.modes[k][1] + '</span></button>').join(''); });
      Q('.pr-modes').querySelectorAll('button').forEach(x => { const to = k => { how = k; menu(); Q('[data-m=' + k + ']').focus({ preventScroll: true }); }; x.onclick = () => to(x.dataset.m); x.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); to(how === 'help' ? 'own' : 'help'); } }; });
      Q('.pr-found summary').textContent = 'Moments from the story you have found: ' + STORY.filter(k => rec()['f_' + k]).length + ' of 6'; LUCK.put(Q('.pr-panel'), 'fish');
      Q('.pr-found ul').innerHTML = STORY.map(k => { const s = WORDS.stories[k], on = rec()['f_' + k]; return '<li' + (on ? '' : ' class="off"') + '>' + im(k === 'raft' ? 'goat' : k) + '<span><b>' + (on ? s[0] : 'Not found yet') + '</b><span>' + (on ? Y(s[1]) : s[2]) + '</span></span></li>'; }).join(''); stage();
    }
    function stage() { // the picture on the page: a full raft
      const g = Q('.pr-stage').getContext('2d'), z = 80, y = 262; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ART.back(720, 360, 214, 1), 0, 0); ART.wave(g, 720, 360, y - 8, 1, 'rgba(60,150,175,.55)', 3, 46); g.save(); g.translate(360, y - 32); g.rotate(.025); ART.raft(g, z, 0);
      [['tiger'], ['pig', 'rooster'], ['goat'], ['ox', 'rat'], ['dragon'], ['monkey'], ['horse', 'rabbit']].forEach((q, i) => { let x = (i - 3) * z, h = 0; for (const k of q) { ART.animal(g, k, 0, x, h, z); const b = ART.BACK[k], s = z * ART.SZ / 256; h -= b[0] * s; x += b[1] * s; } }); g.restore(); ART.wave(g, 720, 360, y + 6, 2, 'rgba(47,135,165,.72)', 4, 38, 'rgba(255,255,255,.7)');
    }
    listen(window, 'resize', () => { hudH = $('.pr-hud').offsetHeight; layout(); }); listen(window, 'assets:ready', () => { if (D.open) layout(); else stage(); }); listen(document, 'visibilitychange', () => { if (document.hidden) AUDIO.stop(); else if (D.open) AUDIO.play('river'); });
    menu(); setTimeout(() => Q('.pr-m') && M.show(Q('.pr-stage'), Q('.pr-panel')), 120);
    return { root, begin, act, leave, get S() { return S; }, get mode() { return mode; }, get busy() { return busy; }, get at() { return { u, cx, wy, bankY, cell, H, W }; }, P, spot: q => onRaft((q - 3) * u, -u * .4), draw, stop() { leave(); stop.abort(); } };
  }

  M.add({ id: 'packraft', group: 'story', name: 'Pack the raft', han: '挤木筏', get from() { return 'The ' + YANG.name + ', the Monkey and the Rooster'; }, pic: 'goat',
    blurb: 'Twelve animals, one bamboo raft. Balance the heavy ones and the light ones, and get everyone across without a splash.',
    get about() { return ['In the story of the Great Race, the Rooster found a raft. The ' + YANG.name + ' and the Monkey cleared the weeds and pushed it to the shore, and the three friends crossed the river together.', ...WORDS.facts.map(Y)]; },
    ours: 'In the story only three friends shared a raft. Putting all twelve on one is our own idea, and so are their weights, from 1 for the Rat to 9 for the Dragon.',
    src: [['Topmarks: The Great Race (the Chinese zodiac story)', 'https://www.topmarks.co.uk/chinesenewyear/ZodiacStory.aspx'], ['Bowers Museum: Steelyard scales', 'https://bowers.org/index.php/collection/collections-blog/weighing-in-on-steelyard-scales'], ['Wikipedia: Cao Chong', 'https://en.wikipedia.org/wiki/Cao_Chong'], ['TravelChinaGuide: Which zodiac animals get along', 'https://www.travelchinaguide.com/intro/social_customs/zodiac/compatibility.htm']] }, packraft);
})();
