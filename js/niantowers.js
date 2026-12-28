// Nian's towers: a slingshot game. Launch firecrackers at the towers the Nians have built, and scare them home to the mountains.
// The rules are in js/niantowers-sim.js. The game fills the screen in a <dialog> with the frame of Nian at the gate (.ng); the page holds the choices.
(() => {
  // Every word the player reads that belongs to a thing: animals, Nians and towers.
  const WORDS = {
    modes: { help: 'Helping hand', own: 'On my own' },
    // name, what it does, the yellow button, what the first-time pause says
    team: {
      monkey: ['Monkey', 'Shoots a firecracker. It bangs when it hits something, or when you press Bang!', 'Bang!', 'Press Bang! to set it off in the air.'],
      rooster: ['Rooster', 'Shoots a string of firecrackers. Press Split! and it becomes three.', 'Split!', 'Press Split! to turn it into three.'],
      horse: ['Horse', 'Shoots a rocket. Press Zoom! and it flies fast and straight.', 'Zoom!', 'Press Zoom! It flies straight the way it is pointing now.'],
      rabbit: ['Rabbit', 'Shoots a double banger. Press Hop! for one bang and a big hop, then it bangs again.', 'Hop!', 'Press Hop! It bangs, jumps over things and bangs again.'],
      ox: ['Ox', 'Shoots a heavy drum. It smashes through things and then goes off, or press Boom!', 'Boom!', 'Press Boom! when the drum is close to a Nian.']
    },
    nians: { cub: ['Little Nian', 'One good scare sends it home.'], stubborn: ['Stubborn Nian', 'Its thick fur means it needs two scares.'], great: ['The Great Nian', 'It needs four scares. A bang, a bump or a fall each count as one.'] },
    levels: [
      { name: 'First bang', foe: 'cub', title: 'Nian built a tower!', text: 'It is watching the village from up there. Pull back the slingshot, let go, and scare it home.', why: 'In the story, Nian comes at New Year and is afraid of loud noise, fire and the colour red.' },
      { name: 'Behind the wall', foe: 'cub', title: 'Bang in the air', text: 'One Nian hides between stone walls, and stone keeps the noise out. Bang above it, or drop one in.', why: 'The first firecrackers were pieces of bamboo. Bamboo has pockets of air inside, so it goes bang in a fire.' },
      { name: 'Three at once', foe: 'cub', title: 'Three towers', text: 'Three Nians, and not many firecrackers. Rooster can help!', friend: 'rooster' },
      { name: 'Stolen fireworks', foe: 'cub', title: 'Stolen fireworks', text: 'The Nians took the red boxes of fireworks and built with them. Oh dear! Any bang close by sets them off.' },
      { name: 'Straight in', foe: 'cub', title: 'Under the rock', text: 'Nothing can drop on this Nian from above, but its cave is open at the front. Horse can shoot straight in.', friend: 'horse' },
      { name: 'Hop over', foe: 'cub', title: 'The big rock', text: 'A Nian is sitting right behind a big rock. Rabbit knows how to get over it.', friend: 'rabbit' },
      { name: 'Heavy drum', foe: 'stubborn', title: 'Stubborn Nians', text: 'Their thick fur means they need two scares each. A bang, a bump or a fall all count.', friend: 'ox' },
      { name: 'The Great Nian', foe: 'great', title: 'The Great Nian\u2019s castle', text: 'It takes four scares to send the Great Nian home. Everybody is here to help!', why: 'Long strings of firecrackers are still a New Year sound. Real ones are only for grown-ups to light.' }
    ],
    eek: ['Eek!', 'Too loud!', 'I\u2019m off!', 'Mummy!', 'Waaah!'],
    tips: { stone: 'Stone keeps the noise out. Get the bang on the same side as the Nian.', stubborn: 'Some Nians need more than one scare. Knock the floor out from under them!', any: 'Aim low at the legs of a tower and it all comes down.' }
  };

  // The pictures: the Nians and the houses of Nian at the gate, the pieces of a tower, and the ground in front of a painted place.
  const ART = (() => {
    const A = NIANGATE.ART, { INK, C, E, fs, path, canvas, stamp } = A;
    const PLACES = { terraces: ['#8fae5a', '#6f8d42', '#a9c471'], bamboo: ['#6fa152', '#4f7d3b', '#8abb68'], river: ['#c9ad7c', '#a4865a', '#dcc497'], peaks: ['#8f86a8', '#6d6488', '#a9a0c0'], wall: ['#9fb0c9', '#7788a6', '#e9f1fb'], palace: ['#d3a35c', '#ab7a3b', '#e6bf80'] }, SMALL = { height: 1 };
    // One still picture for a screen of w x h dots, with the ground line gy dots from the top. Null until the painting is ready: draw nothing yet.
    function scene(place, w, h, gy, k) {
      const o = ASSETS.bg(place, SMALL); if (!o && ASSETS.waitingBg(place, SMALL)) return null;
      const P = PLACES[place], s = canvas(w, h), c = s.getContext('2d', { alpha: false }); c.fillStyle = '#a9d3ea'; c.fillRect(0, 0, w, h); c.imageSmoothingQuality = 'high';
      if (o) o.layers.forEach((l, i) => { const q = Math.max(w / 1920, k * .62), z = i ? q : Math.max(q, gy / 540), W = 1920 * z, H = 540 * z; c.drawImage(l.img, (w - W) * (i ? .5 : .62), gy - H + (i ? 34 * q : 0), W, H); }); // the sky fills the screen, the rest stands on the ground
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 0, w, gy);
      c.fillStyle = P[0]; c.fillRect(0, gy, w, h); c.fillStyle = P[2]; c.fillRect(0, gy, w, 9 * k); c.fillStyle = INK; c.fillRect(0, gy - 1.5 * k, w, 3.4 * k); let r = 77; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < w / k / 16; i++) { E(c, R() * w, gy + (18 + R() * 260) * k, (8 + R() * 16) * k, (2.5 + R() * 3) * k); c.fillStyle = i % 3 ? P[1] : P[2]; c.globalAlpha = .55; c.fill(); } c.globalAlpha = 1; return s;
    }
    const village = (c, edge) => { for (const x of [-60, -160, -260]) if (x - edge > -80) { c.save(); c.translate(x, 0); c.scale(1.25, 1.25); A.house(c, 62, Math.abs(x / 20) | 0); c.restore(); } }; // the houses behind the slingshot, as far as the screen goes
    const PIECE = {
      bamboo(c, w, h) { const v = h > w, L = v ? h : w, T = v ? w : h; if (v) c.rotate(Math.PI / 2); c.beginPath(); c.roundRect(-L / 2, -T / 2, L, T, 3); fs(c, '#a9c94a', 2.6); c.fillStyle = 'rgba(255,255,210,.55)'; c.fillRect(-L / 2 + 2, -T / 2 + 2, L - 4, T * .25); const n = Math.max(1, Math.round(L / 24)); for (let i = 1; i < n; i++) { const x = -L / 2 + L * i / n; path(c, `M${x} ${-T / 2} L${x} ${T / 2}`, null, 2.4, '#5f7d22'); } },
      wood(c, w, h) { const v = h > w, L = v ? h : w, T = v ? w : h; if (v) c.rotate(Math.PI / 2); c.beginPath(); c.roundRect(-L / 2, -T / 2, L, T, 2); fs(c, '#c98544', 2.8); c.fillStyle = 'rgba(255,225,170,.45)'; c.fillRect(-L / 2 + 2, -T / 2 + 2, L - 4, T * .22); path(c, `M${-L * .38} ${T * .08} L${L * .1} ${T * .08} M${L * .2} ${T * .2} L${L * .4} ${T * .2}`, null, 1.8, '#8a5426'); for (const x of [-L / 2 + 6, L / 2 - 6]) { C(c, x, 0, 1.8); c.fillStyle = '#6b3d18'; c.fill(); } },
      stone(c, w, h) { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); fs(c, '#a7aebb', 2.8); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-w / 2, -h / 2, w, 3.4); c.fillStyle = 'rgba(50,55,85,.2)'; c.fillRect(-w / 2, h / 2 - 5, w, 5); c.strokeStyle = '#7d8495'; c.lineWidth = 2; c.beginPath(); for (let y = -h / 2 + 16, i = 0; y < h / 2 + 12; y += 16, i++) { if (y < h / 2) { c.moveTo(-w / 2, y); c.lineTo(w / 2, y); } for (let x = -w / 2 + (i % 2 ? 13 : 26); x < w / 2 - 3; x += 26) { c.moveTo(x, y - 16); c.lineTo(x, y); } } c.stroke(); c.restore(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); fs(c, null, 2.8); },
      rock(c, w, h) { c.beginPath(); c.moveTo(-w / 2, h / 2 + 3); c.lineTo(-w / 2, -h / 2 + 5); c.lineTo(-w / 2 + 5, -h / 2); c.lineTo(w / 2 - 5, -h / 2); c.lineTo(w / 2, -h / 2 + 5); c.lineTo(w / 2, h / 2 + 3); c.closePath(); fs(c, '#77698a', 3); c.save(); c.clip(); c.fillStyle = '#8f81a3'; c.fillRect(-w / 2, -h / 2, w, 9); let r = 5; const R = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < w * h / 700; i++) { const x = (R() - .5) * w, y = (R() - .5) * h; path(c, `M${x} ${y} l9 -5 l8 6`, null, 2.4, '#5d5070'); } c.restore(); },
      box(c, w, h) { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); fs(c, '#d8262e', 2.8); path(c, `M${-w / 2} ${-h / 2 + 8} h${w} M${-w / 2} ${h / 2 - 8} h${w}`, null, 2.4, '#ffc93a'); c.save(); c.scale(w / 82, w / 82); A.ICON.cracker(c); c.restore(); }
    };
    const piece = o => stamp(['p', o.mat, o.w, o.h].join(), o.w + 10, o.h + 10, o.w / 2 + 5, o.h / 2 + 5, c => PIECE[o.mat](c, o.w, o.h));
    const cracks = (c, o) => { const v = o.h > o.w, L = (v ? o.h : o.w) / 2; c.save(); if (v) c.rotate(Math.PI / 2); path(c, `M${-L * .4} -5 L${-L * .25} 0 L${-L * .35} 5 M${L * .2} -5 L${L * .32} 1 L${L * .22} 5`, null, 2.2); c.restore(); };
    // What each animal shoots, pointing right
    const AMMO = {
      monkey(c) { c.beginPath(); c.roundRect(-11, -7, 22, 14, 3); fs(c, '#e0262e', 2.6); c.fillStyle = '#ffd23a'; c.fillRect(-7, -5.6, 4, 11.2); c.fillRect(3, -5.6, 4, 11.2); path(c, 'M-11 0 q-6 0 -8 -5', null, 2.4); },
      rooster(c) { path(c, 'M-15 0 L13 0', null, 2.6); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.save(); c.translate(-10 + i * 7, s * 5); c.rotate(s * .5); c.beginPath(); c.roundRect(-3, -5, 6, 10, 2); fs(c, i % 2 ? '#ffc93a' : '#e0262e', 2); c.restore(); } },
      small(c) { c.beginPath(); c.roundRect(-8, -5, 16, 10, 3); fs(c, '#ffc93a', 2.4); c.fillStyle = '#e0262e'; c.fillRect(-2.5, -3.8, 5, 7.6); },
      horse(c) { path(c, 'M-12 -5 L-20 -11 L-17 0 L-20 11 L-12 5Z', '#ffc93a', 2.4); c.beginPath(); c.roundRect(-14, -6, 24, 12, 3); fs(c, '#e0262e', 2.6); path(c, 'M10 -7 L21 0 L10 7Z', '#ffc93a', 2.4); C(c, -2, 0, 2.6); c.fillStyle = '#ffc93a'; c.fill(); },
      rabbit(c) { c.beginPath(); c.roundRect(-12, -7.5, 12, 15, 3); fs(c, '#fff4dc', 2.6); c.beginPath(); c.roundRect(0, -7.5, 12, 15, 3); fs(c, '#e0262e', 2.6); path(c, 'M-1 -7 L-1 7', null, 3, '#ffc93a'); },
      ox(c) { C(c, 0, 0, 16); fs(c, '#d8262e', 3); C(c, 0, 0, 10.5); fs(c, '#fff0d6', 2.4); for (let a = 0; a < 8; a++) { C(c, Math.cos(a * .785) * 13.2, Math.sin(a * .785) * 13.2, 1.3); c.fillStyle = '#ffc93a'; c.fill(); } path(c, 'M-5 -4 L5 4 M5 -4 L-5 4', null, 2.8, '#d8262e'); }
    };
    const ammo = k => stamp('a' + k, 48, 40, 25, 20, c => AMMO[k](c));
    function sling(c, front) { for (const f of front ? [1] : [0]) { const x = f ? 9 : -9; path(c, f ? 'M0 0 L0 -34 Q1 -46 9 -66' : 'M0 -34 Q-2 -48 -9 -66', null, 12); path(c, f ? 'M0 0 L0 -34 Q1 -46 9 -66' : 'M0 -34 Q-2 -48 -9 -66', null, 7, '#9a5c2c'); C(c, x, -66, 5); fs(c, '#ffc93a', 2.4); } }
    return { ...A, scene, village, piece, cracks, ammo, sling };
  })();
  const SIM = NIANTOWERS, M = MINI, data = M.store, TAU = Math.PI * 2, INK = ART.INK, calm = () => A11Y.calm(), ALL = SIM.LEVELS.length;
  // What is kept (js/keep.js knows the names): stars for each tower with the helping hand and without (help0 to own7), s_ help you have seen.
  const rec = () => data.niantowers || {}, mark = (k, v = 1) => { const d = data.niantowers = data.niantowers || {}; if (!(d[k] >= v)) { d[k] = v; M.keep(); } };
  const au = (q, ...a) => { try { return AUDIO[q](...a); } catch (e) {} }; // a sound that fails must never stop the game
  const name = k => WORDS.team[k][0], im = q => '<img class="ng-a" alt="" src="' + M.pic(q) + '">', many = n => n + ' firecracker' + (n === 1 ? '' : 's');
  const star = '<svg viewBox="0 0 24 24" class="X" aria-hidden="true"><path d="M12 2l3 6.6 7.1.8-5.3 4.8 1.5 7L12 17.7l-6.3 3.5 1.5-7L1.9 9.4 9 8.6z"/></svg>', stars = n => '<span class="ng-st" role="img" aria-label="' + n + ' of 3 stars">' + [0, 1, 2].map(i => star.replace('X', i < n ? 'on' : '')).join('') + '</span>';
  const friend = (c, id, x, y, t, jump) => { c.save(); c.translate(x, y); c.scale(.92, .92); PLUSH.draw(c, id, 0, 0, t, { air: jump, vy: 0 }); c.restore(); };
  // planck.js is fetched the first time somebody opens this page, not with the rest of the site.
  let getting = null; const engine = () => window.planck ? Promise.resolve() : getting = getting || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/lib/planck-1.5.1.min.js'; s.onload = () => ok(); s.onerror = () => { getting = null; s.remove(); no(new Error('planck')); }; document.head.append(s); });
  let mode = 'help';

  function niantowers(root) {
  const quit = new AbortController(), listen = (t, e, f) => t.addEventListener(e, f, { signal: quit.signal });
  root.innerHTML = '<div class="ng-m nt-m"><canvas class="ng-stage" width="720" height="360" aria-hidden="true"></canvas><div class="ng-panel"><p class="ng-lead" role="status">Launch firecrackers and scare every Nian home.</p><div class="ng-modes" role="radiogroup" aria-label="How much help"></div><div class="ng-nights"></div></div>' +
    '<details class="ng-book"><summary>Who does what</summary><ul>' + Object.keys(WORDS.team).map(q => '<li>' + im(q) + '<span><b>' + name(q) + '</b><span>' + WORDS.team[q][1] + '</span></span></li>').join('') + Object.keys(SIM.NIANS).map(q => '<li><img alt="" src="' + ART.face(q) + '"><span><b>' + WORDS.nians[q][0] + '</b><span>' + WORDS.nians[q][1] + '</span></span></li>').join('') + '</ul></details></div>' +
    '<dialog class="ng nt" aria-label="Nian\u2019s towers"><div class="ng-bar"><div class="ng-stat nt-foes" role="img"><img alt=""><b></b></div><b class="ng-wave"></b><button class="ng-pause" type="button" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button></div>' +
    '<div class="ng-field"><canvas class="ng-c" role="img" tabindex="0" aria-label="The slingshot and the tower. The arrow keys aim, Space lets go."></canvas><div class="ng-toast" role="status" hidden></div></div>' +
    '<div class="ng-ctrl"><p class="ng-msg" aria-live="polite"></p><div class="ng-cards"></div><div class="ng-acts"><button class="btn ng-go" type="button"></button><button class="ng-fast nt-again" type="button">Start again</button></div></div>' +
    '<div class="ng-veil" hidden><div class="ng-card" role="dialog" aria-labelledby="nt-card-t" tabindex="-1"></div></div></dialog>';
  const R = s => root.querySelector(s), D = R('.ng'), $ = s => D.querySelector(s), cv = $('.ng-c'), field = $('.ng-field'), c = cv.getContext('2d', { alpha: false });
  let S = null, playing = false, paused = false, frozen = '', now = 0, acc = 0, losses = 0, aim = null, keys = null, letGo = -9, jumpT = -9;
  const was = {}, put = (k, e, t) => { if (was[k] !== t) e.textContent = was[k] = t; return e; }; // what the page shows now, in English: it may show it in another language

  // ---- the size of things: V says where field (0, 0), the ground at the left edge, is on the canvas
  let V = null, ground = null;
  function size() {
    if (!D.open || !S) return; const w = field.clientWidth, h = field.clientHeight; if (!w || !h) return; const dpr = Math.min(2, devicePixelRatio || 1), k = Math.min(w / 684, h / 440); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    V = { w, h, k, dpr, ox: (w - 684 * k) / 2 - 8 * k, oy: h - Math.min(h * .3, 44 * k + Math.max(0, h - 480 * k) * .3) }; ART.scale(k * dpr); ground = null; paint(); aim = null; field.classList.remove('on');
  }
  function paint() { if (V && S && D.open && !ground) { ground = ART.scene(S.L.place, cv.width, cv.height, V.oy * V.dpr, V.k * V.dpr); if (!ground) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#7c0a1f'; c.fillRect(0, 0, cv.width, cv.height); } } }
  listen(window, 'resize', size);

  // ---- pulling the slingshot: start anywhere on the picture, pull back, let go
  const far = () => Math.max(62, Math.min(120, 96 * V.k)), canAim = () => playing && !paused && !frozen && S.state === 'aim';
  field.addEventListener('pointerdown', e => {
    field.classList.remove('kb'); if (e.button > 0 || !playing || paused) return; au('init'); if (frozen || S.state === 'fly') { e.preventDefault(); return act(); } if (!canAim() || aim) return; e.preventDefault(); keys = null; aim = { id: e.pointerId, x: e.clientX, y: e.clientY, a: .6, p: 0 }; try { field.setPointerCapture(e.pointerId); } catch (q) {} field.classList.add('on'); message();
  });
  field.addEventListener('pointermove', e => { if (!aim || e.pointerId !== aim.id) return; const dx = aim.x - e.clientX, dy = e.clientY - aim.y, d = Math.hypot(dx, dy); aim.p = Math.min(1, d / far()); if (d > 4) aim.a = SIM.clampA(dx < 0 && dy > 0 ? 1.45 : dx < 0 ? -.25 : Math.atan2(dy, dx)); message(); });
  const drop = (e, ok) => { if (!aim || e.pointerId !== aim.id) return; const q = aim; aim = null; field.classList.remove('on'); if (ok && q.p >= .2) shoot(q.a, q.p); else message(); };
  field.addEventListener('pointerup', e => drop(e, true)); field.addEventListener('pointercancel', e => drop(e, false));
  function shoot(a, p) { if (!canAim()) return; letGo = now; if (SIM.fire(a, p)) { keys = null; mark('s_pull'); panel(); } }
  function act() { if (!playing || paused || !SIM.ready()) return; if (frozen) { mark('s_' + frozen); frozen = ''; } SIM.act(); panel(); }
  $('.ng-go').onclick = act; $('.nt-again').onclick = () => { if (playing && !paused) play(S.n, true); };
  listen(window, 'keydown', e => {
    if (!D.open || A11Y.quiet(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!$('.ng-veil').hidden) { const all = [...D.querySelectorAll('.ng-card button:not([disabled])')]; if (e.key === 'Tab') { const i = all.indexOf(document.activeElement), l = all.length - 1; if (l < 0) e.preventDefault(); else if (e.shiftKey ? i <= 0 : i === l) { all[e.shiftKey ? l : 0].focus(); e.preventDefault(); } } if (e.key === 'Escape') { e.preventDefault(); if (esc) esc(); } return; }
    if (e.key === 'Escape') e.preventDefault(); if (!playing || paused) return; const f = document.activeElement, onB = f && f.tagName === 'BUTTON' && D.contains(f) && !f.classList.contains('ng-go');
    field.classList.add('kb'); if (/^Arrow/.test(e.key)) { e.preventDefault(); if (!canAim() || aim) return; keys = keys || { a: .75, p: .75 }; if (e.key === 'ArrowUp') keys.a = SIM.clampA(keys.a + .03); if (e.key === 'ArrowDown') keys.a = SIM.clampA(keys.a - .03); if (e.key === 'ArrowRight') keys.p = Math.min(1, keys.p + .02); if (e.key === 'ArrowLeft') keys.p = Math.max(.25, keys.p - .02); message(); }
    else if ((e.key === ' ' || e.key === 'Enter') && !onB) { e.preventDefault(); if (e.repeat) return; if (keys && canAim()) shoot(keys.a, keys.p); else act(); }
    else if (/^[1-5]$/.test(e.key)) { const k = Object.keys(S.L.bag)[e.key - 1]; if (k) take(k); }
    else if (e.code === 'KeyR' && !e.repeat) play(S.n, true); else if ((e.key === 'Escape' || e.code === 'KeyP') && !frozen) pause();
  });

  // ---- the words and buttons under the field
  function take(k) { if (!playing || paused || frozen) return; if (SIM.pick(k)) { au('fx', 'beep'); panel(); } }
  function message() {
    const m = $('.ng-msg'); let t = '', hot = false; const pull = aim || keys, s = SIM.ready();
    if (frozen) { t = WORDS.team[frozen][3]; hot = true; }
    else if (S.state === 'fly') t = s ? 'Press ' + WORDS.team[s.kind][2] + ' when you want.' : 'Here it goes!';
    else if (S.state === 'rest') t = SIM.count() ? 'Getting the next one ready.' : 'That was the last one. Let\u2019s see\u2026';
    else if (S.state === 'aim') { if (keys) t = 'Up and down turn it. Left and right change the power. Space lets go.'; else if (pull) t = pull.p < .2 ? 'Pull further back. Come back here to stop.' : 'Let go to launch!'; else if (!rec().s_pull) { t = 'Pull back from the slingshot, then let go.'; hot = true; } else t = WORDS.team[S.kind][1]; }
    put('msg', m, t).classList.toggle('tell', hot);
  }
  function panel() {
    if (!S) return; const box = $('.ng-cards');
    if (box.dataset.n !== String(S.n) || !box.children.length) { box.dataset.n = S.n; box.innerHTML = Object.keys(S.L.bag).map(k => '<button type="button" class="ng-k" data-k="' + k + '">' + im(k) + '<em>' + name(k) + '</em><i></i></button>').join(''); box.querySelectorAll('.ng-k').forEach(b => { b.onclick = () => take(b.dataset.k); delete was['bag_' + b.dataset.k]; }); }
    box.querySelectorAll('.ng-k').forEach(b => { const k = b.dataset.k, n = S.bag[k]; b.disabled = !n; b.classList.toggle('no', !n); b.classList.toggle('sel', S.kind === k); b.setAttribute('aria-pressed', S.kind === k); if (was['bag_' + k] !== n + ' left') { put('bag_' + k, b.lastElementChild, n + ' left'); b.setAttribute('aria-label', name(k) + ', ' + n + ' left'); } });
    const s = SIM.ready(), g = put('go', $('.ng-go'), s ? WORDS.team[s.kind][2] : S.state === 'aim' ? WORDS.team[S.kind][2] : 'Wait\u2026'), l = String(SIM.left()), e = $('.nt-foes'); g.disabled = !s; g.classList.toggle('ng-glow', !!s);
    if (was.foes !== l) { put('foes', e.lastElementChild, l); e.setAttribute('aria-label', l === '1' ? '1 Nian to scare' : l + ' Nians to scare'); e.classList.remove('ng-pop'); void e.offsetWidth; e.classList.add('ng-pop'); } message();
  }

  // ---- bits that fly about, and the sounds
  let fx = [], shake = 0, toastT = 0; const last = {}, snd = (q, gap = .08) => { if (now - (last[q] ?? -9) > gap) { last[q] = now; au('fx', q); } }, jolt = n => { if (!calm()) shake = Math.max(shake, n); };
  const bit = (x, y, n, cols, v = 160, life = .7, r = 4) => { if (calm()) n = Math.ceil(n / 3); if (fx.length > 260) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); fx.push({ k: 'bit', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, t: 0, life: life * (.7 + Math.random() * .6), r: r * (.6 + Math.random() * .8), col: cols[i % cols.length], q: Math.random() * 6 }); } };
  const ring = (x, y, r, col, life = .35, w = 8) => fx.push({ k: 'ring', x, y, r, col, t: 0, life, w }), say = (x, y, text, col = '#fff', size = 20) => fx.push({ k: 'say', x, y, text, col, size, t: 0, life: 1.1 }), toast = (t, s = 2.6) => { const e = $('.ng-toast'); e.textContent = t; e.hidden = false; toastT = s; };
  const RED = ['#e0262e', '#ffcc3a', '#ff7a3a', '#fff3b0'], COL = { bamboo: ['#a9c94a', '#6d8f2a', '#d8ec8a'], wood: ['#c98544', '#8a5426', '#e9b57a'] };
  const EV = {
    fire(s) { jumpT = now; snd('whoosh'); if (s.kind === 'ox') snd('bump'); }, act({ s, x, y }) { if (s.kind === 'horse') { snd('sprint'); ring(x, y, 40, '#ffd84a'); say(x, y - 24, 'Zoom!', '#ffe27a', 24); } if (s.kind === 'rooster') { snd('crack'); ring(x, y, 44, '#ffd84a'); say(x, y - 24, 'Split!', '#ffe27a', 24); } },
    hop({ x, y }) { snd('jump'); say(x, y - 40, 'Hop!', '#ffe27a', 24); },
    bang({ x, y, R, box }) { ring(x, y, R, '#ff6a2a', .34, 12); fx.push({ k: 'flash', x, y, r: R * .62, t: 0, life: .2 }); bit(x, y, box ? 46 : 30, RED, box ? 380 : 290, .9, 5); say(x, y - 30, box ? 'BOOM!' : 'BANG!', '#ffd24a', box ? 38 : 30); jolt(box ? 12 : 8); snd('bang', .04); },
    break({ o, x, y }) { const c = COL[o.mat]; if (c) bit(x, y, 9, c, 150, .8, 5); snd('crack', .05); },
    scare({ n, x, y }) { n.hurtT = now; say(x, y - 60, n.left === 1 ? 'Once more!' : 'Eek!', '#fff', 22); snd('jump'); if (n.kind === 'great') { jolt(6); snd('rumble'); toast(`The Great Nian needs ${n.left} more scare${n.left > 1 ? 's' : ''}!`, 2); } },
    away({ n, x, y }) { bit(x, y, 12, ['#fff', '#ffd84a', '#cfe4ff'], 170); say(x, y - 34, n.kind === 'great' ? 'TOO LOUD!' : WORDS.eek[n.id % 5], '#fff', n.kind === 'great' ? 34 : 22); snd('cheer', .3); panel(); },
    muffled({ x, y }) { say(x, y - 40, 'Hm? Too quiet', '#dfe6f5', 17); S.muffled = 1; }, aim() { panel(); }, miss() { if (S.nians.length) say(660, -150, 'Missed!', '#fff', 22); },
    won() { snd('finish'); const me = S; setTimeout(() => S === me && playing && end(true), 1500); }, lost() { snd('rumble'); const me = S; setTimeout(() => S === me && playing && end(false), 500); }
  };
  SIM.on((q, d) => EV[q] && EV[q](d));

  // ---- the picture
  const piece = (c, o, x, y, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); ART.put(c, ART.piece(o), 0, 0); if (o.hp < o.of && o.mat !== 'box') ART.cracks(c, o); c.restore(); };
  function draw() {
    if (!S || !ground) return; const v = V; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground, 0, 0);
    const j = shake > .2 ? [(Math.random() - .5) * shake, (Math.random() - .5) * shake] : [0, 0]; c.setTransform(v.k * v.dpr, 0, 0, v.k * v.dpr, (v.ox + j[0] * v.k) * v.dpr, (v.oy + j[1] * v.k) * v.dpr); c.lineJoin = c.lineCap = 'round'; const t = calm() ? 0 : now;
    ART.village(c, -v.ox / v.k); if (S.state === 'aim' && S.last.length) dots(c, S.last, 'rgba(255,255,255,.5)', 2.2); dots(c, S.trail, 'rgba(255,255,255,.85)', 3);
    for (const o of S.blocks) { const p = SIM.pos(o.b); piece(c, o, p.x, p.y, o.b.getAngle()); if (o.mat === 'box' && o.fuse) { c.save(); c.translate(p.x, p.y); c.scale(1.6, 1.6); ART.spark(c, now); c.restore(); } }
    for (const n of S.nians) if (n.b) nian(n, t); puller(t);
    for (const s of S.shots) if (s.b) { const p = SIM.pos(s.b), q = s.b.getLinearVelocity(); if (s.zoom) for (let i = 1; i < 5; i++) { ART.C(c, p.x - q.x * i * .35, p.y - q.y * i * .35, 9 - i * 1.6); c.fillStyle = ['#fff3b0', '#ffcf4a', '#ff9a2a', '#ff6a2a'][i - 1]; c.fill(); } c.save(); c.translate(p.x, p.y); c.rotate(s.kind === 'ox' || s.hit ? s.b.getAngle() : Math.atan2(q.y, q.x)); c.scale(1.15, 1.15); ART.put(c, ART.ammo(s.small ? 'small' : s.kind), 0, 0); c.restore(); const top = -v.oy / v.k; if (p.y < top + 6) { ART.path(c, `M${p.x} ${top + 8} l-11 15 h22Z`, '#ffd23a', 3); } }
    for (const n of S.nians) if (n.away && n.away.x < SIM.W + 500) runner(n);
    for (const p of fx) { const u = p.t / p.life; c.globalAlpha = Math.max(0, 1 - u * u); if (p.k === 'bit') { c.save(); c.translate(p.x, p.y); c.rotate(p.q + p.t * 6); c.fillStyle = p.col; c.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); c.restore(); } else if (p.k === 'ring') { ART.C(c, p.x, p.y, Math.max(1, p.r * (1 - (1 - u) ** 2))); c.lineWidth = p.w * (1 - u * .6); c.strokeStyle = p.col; c.stroke(); } else if (p.k === 'flash') { ART.C(c, p.x, p.y, p.r); c.fillStyle = '#fff6c8'; c.globalAlpha *= calm() ? .35 : .8; c.fill(); } }
    const top = -v.oy / v.k + 34; for (const p of fx) if (p.k === 'say') { const u = p.t / p.life, z = p.size * Math.max(1, .8 / v.k); c.globalAlpha = Math.max(0, 1 - u ** 3); c.font = `700 ${z}px Fredoka,sans-serif`; c.textAlign = 'center'; const m = c.measureText(p.text).width / 2 + 6, x = Math.max(-v.ox / v.k + m, Math.min((v.w - v.ox) / v.k - m, p.x)), y = Math.max(top, p.y - 26 * u); c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(p.text, x, y); c.fillStyle = p.col; c.fillText(p.text, x, y); } c.globalAlpha = 1;
  }
  const dots = (c, l, col, r) => { c.fillStyle = col; for (const [x, y] of l) { ART.C(c, x, y, r); c.fill(); } };
  function nian(n, t) {
    const N = SIM.NIANS[n.kind], p = SIM.pos(n.b), a = n.b.getAngle(), v = n.b.getLinearVelocity(), near = S.shots.some(s => s.b && Math.hypot(SIM.pos(s.b).x - p.x, SIM.pos(s.b).y - p.y) < 150), hurt = now - (n.hurtT ?? -9), scared = near || v.length() > 2 || hurt < 1.2, look = hurt < .1 ? 'hurt' : scared ? 'scared' : (now * .5 + n.id * .7) % 4 < .5 ? 'roar' : '';
    c.save(); c.translate(p.x, p.y); c.rotate(a); c.translate(0, N.h / 2 + (calm() ? 0 : Math.sin(t * 3 + n.id) * .6)); c.scale(-1, 1); ART.put(c, ART.nian(n.kind, 0, look, N.size), 6 * N.size, 0); c.restore();
    if (N.scares > 1 && n.left < 99) { const w = N.scares * 15, y = p.y - N.h / 2 - 34 * N.size - 10; for (let i = 0; i < N.scares; i++) { ART.C(c, p.x - w / 2 + 7.5 + i * 15, y, 5.6); ART.fs(c, i < n.left ? '#e0262e' : '#fff', 2.4); } }
  }
  function runner(n) { const N = SIM.NIANS[n.kind], a = n.away, f = calm() ? 0 : Math.floor(now * 24) & 7; c.save(); c.translate(a.x, a.y); ART.put(c, ART.nian(n.kind, f, 'scared', N.size), 0, 0); c.restore(); }
  function puller(t) {
    const L = SIM.SLING, k = S.kind, jump = now - jumpT < .35; c.save(); c.translate(L.x, 0); ART.sling(c, false); c.restore();
    let hx = L.x, hy = L.y, q = S.state === 'aim' ? aim || keys : null, wob = now - letGo < .4 && !calm() ? Math.sin((now - letGo) * 60) * 8 * (1 - (now - letGo) / .4) : 0; const demo = S.state === 'aim' && !rec().s_pull && !aim && !keys;
    if (demo) { const u = calm() ? 1 : Math.min(1, (now * .55 % 1) * 1.7); q = { a: .72, p: u * .8 }; }
    if (q) { const d = 64 * q.p; hx -= Math.cos(q.a) * d; hy += Math.sin(q.a) * d; if (hy > -8) hy = -8; }
    const has = S.state === 'aim'; const band = (x, y) => { for (const [w, col] of [[9, INK], [5, '#c8202c']]) { c.beginPath(); c.moveTo(x, y); c.lineTo(hx + (has ? -6 : wob), hy); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
    band(L.x - 9, -66); if (has) { c.save(); c.translate(hx, hy); if (q) c.rotate(-q.a); else c.rotate(-.5); c.scale(1.15, 1.15); ART.put(c, ART.ammo(k), 0, 0); c.restore(); } band(L.x + 9, -66); c.save(); c.translate(L.x, 0); ART.sling(c, true); c.restore();
    friend(c, k, 40, 3 - (jump && !calm() ? Math.sin((now - jumpT) / .35 * Math.PI) * 22 : 0), t, jump);
    if (q && q.p >= .2) { const l = SIM.path(k, q.a, q.p, S.mode === 'help' ? 40 : 7, 3); l.forEach(([x, y], i) => { ART.C(c, x, y, Math.max(2.2, 4.6 - i * .06)); c.fillStyle = '#fff'; c.globalAlpha = demo ? .6 : 1; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); }); c.globalAlpha = 1; }
    if (demo) { const x = hx - 2, y = hy + 6; ART.path(c, `M${x - 7} ${y + 30} Q${x - 18} ${y + 16} ${x - 10} ${y + 14} L${x - 5} ${y + 18} L${x - 5} ${y} Q${x} ${y - 6} ${x + 5} ${y} L${x + 5} ${y + 11} Q${x + 20} ${y + 10} ${x + 18} ${y + 20} L${x + 15} ${y + 32}Z`, '#fff', 3); }
  }

  // ---- cards
  let esc = null, cardN = 0;
  function card(html, cls = '', out = null, wait = 350) { const d = $('.ng-card'); d.className = 'ng-card' + (cls ? ' ng-' + cls : ''); d.innerHTML = html; d.scrollTop = 0; $('.ng-veil').hidden = false; esc = null; const b = d.querySelectorAll('button'), id = ++cardN; b.forEach(x => x.disabled = true); setTimeout(() => { if (id !== cardN) return; b.forEach(x => x.disabled = false); esc = out; const g = d.querySelector('[data-main]'); if (g && D.open) g.focus({ preventScroll: true }); }, wait); d.focus({ preventScroll: true }); /* a last tap in the game must not press a button here */ }
  const shut = () => { cardN++; $('.ng-veil').hidden = true; esc = null; cv.focus({ preventScroll: true }); }, on = (s, f) => { const e = $('.ng-card ' + s); if (e) e.onclick = f; };
  const music = () => au('play', S.L.place), extra = () => mode === 'help' ? Math.min(3, Math.floor(losses / 2)) : 0; // the helping hand helps more after every second loss at the same tower
  const LEAD = 'Launch firecrackers and scare every Nian home.', lead = t => { const e = R('.ng-lead'); if (e) put('lead', e, t); };
  async function play(n, quick) {
    au('init'); if (!window.planck) { lead('Getting the towers ready\u2026'); try { await engine(); } catch (e) { return lead('The towers did not arrive. Check the internet, then press again.'); } if (quit.signal.aborted || D.open) return; }
    lead(LEAD); if (!quick) losses = 0; S = SIM.start(n, mode, extra()); if (!D.open) { D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); then = 0; raf = requestAnimationFrame(frame); }
    ASSETS.warmSprites(Object.keys(S.L.bag)); playing = true; paused = false; frozen = ''; aim = keys = null; fx = []; shake = toastT = acc = 0; letGo = jumpT = -9; for (const q in last) delete last[q]; $('.ng-toast').hidden = true; delete was.foes; $('.nt-foes img').src = ART.face(WORDS.levels[n].foe); put('wave', $('.ng-wave'), 'Tower ' + (n + 1) + ' of ' + ALL); panel(); size(); music(); if (quick) return cv.focus({ preventScroll: true });
    paused = true; const N = WORDS.levels[n];
    card('<img class="ng-pic" alt="" src="' + ART.face(N.foe) + '"><p class="ng-n"><b>Tower ' + (n + 1) + ' of ' + ALL + '</b></p><h2 id="nt-card-t">' + N.title + '</h2><p>' + N.text + '</p>' + (N.friend ? '<div class="ng-friend">' + im(N.friend) + '<span><b>' + name(N.friend) + ' joins you!</b><span>' + WORDS.team[N.friend][1] + '</span></span></div>' : '') + (N.why ? '<p class="ng-why">' + N.why + '</p>' : '') + '<div class="row"><button class="btn" data-main data-go>Let\u2019s go!</button></div>'); on('[data-main]', () => { shut(); paused = false; au('fx', 'go'); });
  }
  function end(won) {
    if (!playing) return; playing = false; S.over = true; aim = null; const n = S.n, st = won ? SIM.stars() : 0, par = S.L.par; if (won) mark(mode + n, st); else losses++; au('stop'); $('.ng-toast').hidden = true;
    const stay = S.nians.filter(q => q.left > 0), tip = S.muffled ? 'stone' : stay.some(q => q.kind !== 'cub') ? 'stubborn' : 'any', alone = losses > 1 && mode === 'own', more = mode === 'help' && losses % 2 === 0 && losses < 7;
    const bits = calm() ? '' : Array.from({ length: 26 }, (_, i) => '<i style="left:' + i * 3.9 + '%;background:' + ['#e0262e', '#ffc93a', '#2f8f6a'][i % 3] + ';animation-delay:' + -(i * 7 % 30) / 10 + 's"></i>').join('');
    card(won ? '<div class="ng-bits" aria-hidden="true">' + bits + '</div><h2 id="nt-card-t">The village won!</h2><div class="ng-won">' + Object.keys(S.L.bag).map(im).join('') + '</div><p>' + stars(st) + '</p><p>Every Nian ran home. You used ' + many(S.used) + '.</p>' + (st < 3 ? '<p>Use ' + (par === 1 ? 'just 1' : par + ' or fewer') + ' for three stars.</p>' : '') + (n === ALL - 1 ? '<p><b>Happy New Year!</b></p>' : '') + '<div class="row">' + (n < ALL - 1 ? '<button class="btn" data-main data-n>Next tower</button>' : '') + '<button class="btn' + (n < ALL - 1 ? ' ghost" data-a' : '" data-main data-a') + '>Play again</button><button class="btn ghost" data-m>All towers</button></div>'
      : '<img class="ng-pic" alt="" src="' + ART.face(stay[0] ? stay[0].kind : 'cub') + '"><h2 id="nt-card-t">' + (stay.length === 1 ? 'One Nian is still there!' : stay.length + ' Nians are still there!') + '</h2><p>You are out of firecrackers.</p><p>' + WORDS.tips[tip] + '</p>' + (alone ? '<p>A helping hand shows where your shot will go and gives you one more.</p>' : '') + (more ? '<p><b>Here is one more firecracker to help.</b></p>' : '') + '<div class="row"><button class="btn" data-main data-a>Try again</button>' + (alone ? '<button class="btn ghost" data-h>Helping hand</button>' : '') + '<button class="btn ghost" data-m>All towers</button></div>', won ? 'win' : '', leave, 600);
    on('[data-n]', () => { shut(); play(n + 1); }); on('[data-a]', () => { shut(); play(n, true); }); on('[data-h]', () => { mode = 'help'; shut(); play(n, true); }); on('[data-m]', leave);
  }
  function pause() {
    if (!playing || paused || S.state === 'won' || S.state === 'lost') return; paused = true; aim = null; field.classList.remove('on'); au('stop'); const back = () => { shut(); paused = false; music(); message(); }, lab = () => AUDIO.muted ? 'Sound on' : 'Sound off';
    card('<h2 id="nt-card-t">Paused</h2><p>Tower ' + (S.n + 1) + ', ' + WORDS.modes[mode] + '</p>' + (M.TOUCH() || A11Y.get('noKeys') ? '' : '<p class="ng-why">Keys: the arrows aim, Space lets go and presses the yellow button, 1 to 5 pick an animal, R starts again, P pauses.</p>') + '<div class="row"><button class="btn" data-main>Carry on</button><button class="btn ghost" data-a>Start again</button><button class="btn ghost" data-s>' + lab() + '</button><button class="btn ghost" data-m>All towers</button></div>', '', back, 150);
    on('[data-main]', back); on('[data-a]', () => { shut(); play(S.n, true); }); on('[data-m]', leave); on('[data-s]', () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); $('.ng-card [data-s]').textContent = lab(); });
  }
  $('.ng-pause').onclick = () => { if (!frozen) pause(); }; listen(document, 'visibilitychange', () => { if (document.hidden) { if (playing && !paused && !frozen) pause(); else au('stop'); } else if (playing && !paused) music(); });
  // Back to the page. The big picture of the field is given back too.
  function leave() { playing = paused = false; frozen = ''; aim = keys = null; cardN++; esc = null; cancelAnimationFrame(raf); $('.ng-veil').hidden = $('.ng-toast').hidden = true; au('stop'); const was = D.open, cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (was) D.close(); ART.drop(); ground = null; cv.width = cv.height = 1; menu(); const p = R('[data-start]'); if (was && p) p.focus({ preventScroll: true }); }
  D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('close', () => { if (playing) leave(); });

  // ---- the page: pick how much help, and a tower
  function menu() {
    const box = R('.ng-modes'); if (!box) return; const all = Object.keys(WORDS.modes); A11Y.hold(box, () => { box.innerHTML = all.map(m => '<button type="button" role="radio" aria-checked="' + (m === mode) + '" tabindex="' + (m === mode ? 0 : -1) + '" data-m="' + m + '">' + WORDS.modes[m] + '</button>').join(''); });
    const to = m => { mode = m; menu(); R('.ng-modes [data-m=' + m + ']').focus({ preventScroll: true }); }; box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => to(b.dataset.m); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); to(all[(i + d + all.length) % all.length]); } }; });
    const next = Math.max(0, WORDS.levels.findIndex((_, i) => !rec()[mode + i])), L = R('.ng-nights'); A11Y.hold(L, () => { L.innerHTML = WORDS.levels.map((N, i) => '<button type="button" data-n="' + i + '"' + (i === next ? ' class="go" data-start' : '') + '><img alt="" src="' + ART.face(N.foe) + '"><b>' + (i + 1) + '</b><span>' + N.name + '</span>' + stars(rec()[mode + i] || 0) + '</button>').join(''); });
    L.querySelectorAll('button').forEach(b => b.onclick = () => play(+b.dataset.n)); stage();
  }
  function stage() { // the picture on the page: the last castle, standing still
    const e = R('.ng-stage'); if (!e || D.open) return; const g = e.getContext('2d'), k = .8, G = 330, L = SIM.LEVELS[ALL - 1], sky = ART.scene(L.place, 720, 360, G, k); g.setTransform(1, 0, 0, 1, 0, 0); if (!sky) return; g.drawImage(sky, 0, 0); g.setTransform(k, 0, 0, k, 84, G); g.lineJoin = g.lineCap = 'round'; ART.scale(k);
    for (const [mat, x, y, w, h] of L.blocks) piece(g, { mat, w, h }, x, -y - h / 2); for (const [kind, x, y] of L.nians) { const N = SIM.NIANS[kind]; g.save(); g.translate(x, -y); g.scale(-1, 1); ART.put(g, ART.nian(kind, 0, kind === 'great' ? 'roar' : '', N.size), 6 * N.size, 0); g.restore(); }
    const s = SIM.SLING, hx = s.x - 42, hy = s.y + 34, band = x => { for (const [w, col] of [[9, INK], [5, '#c8202c']]) { g.beginPath(); g.moveTo(x, -66); g.lineTo(hx - 6, hy); g.lineWidth = w; g.strokeStyle = col; g.stroke(); } }; g.save(); g.translate(s.x, 0); ART.sling(g, false); g.restore(); band(s.x - 9); g.save(); g.translate(hx, hy); g.rotate(-.68); g.scale(1.3, 1.3); ART.put(g, ART.ammo('monkey'), 0, 0); g.restore(); band(s.x + 9); g.save(); g.translate(s.x, 0); ART.sling(g, true); g.restore(); friend(g, 'monkey', 26, 4, 0, false);
    SIM.path('monkey', .68, .92, 13, 3).forEach(([x, y]) => { ART.C(g, x, y, 4); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }); ART.drop();
  }

  // ---- the clock. The rules always move in steps of the same size, so a shot goes the same way on every screen.
  let then = 0, raf = 0, hold = false; function frame(ms) { raf = requestAnimationFrame(frame); const dt = then ? Math.min(.05, (ms - then) / 1000) * A11Y.speed() : 0; then = ms; if (!hold) tick(dt); }
  // The first time each animal's firecracker is close to a Nian, the game stops until the yellow button is pressed.
  const teach = s => s && !rec()['s_' + s.kind] && (s.kind !== 'monkey' || S.n > 0) && !s.hit && s.t > .18 && SIM.handy(s);
  function tick(dt) {
    if (!S || !D.open) return; if (!paused || S.over) {
      now += dt; shake *= Math.exp(-dt * 9); if (toastT > 0 && (toastT -= dt) <= 0) $('.ng-toast').hidden = true;
      fx = fx.filter(p => (p.t += dt) < p.life); for (const p of fx) if (p.k === 'bit') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; if (p.y > 0) { p.y = 0; p.vy *= -.3; p.vx *= .7; } }
      if (!frozen) { acc += dt; const was = S.state + !!SIM.ready(); let i = 0; while (acc >= SIM.DT && i++ < 5) { acc -= SIM.DT; SIM.step(); const s = SIM.ready(); if (teach(s)) { frozen = s.kind; acc = 0; } if (frozen) break; } if (acc > SIM.DT) acc = 0; if (was !== S.state + !!SIM.ready() || frozen) panel(); }
    }
    draw();
  }
  listen(window, 'assets:ready', () => { paint(); stage(); }); menu(); engine().catch(() => {}); if (document.fonts) document.fonts.ready.then(() => { if (!quit.signal.aborted) size(); }); setTimeout(() => R('.ng-m') && M.show(R('.ng-stage'), R('.ng-panel')), 120);
  return { root, play, tick, size, get S() { return S; }, get frozen() { return frozen; }, get paused() { return paused; }, get view() { return V; }, set hold(v) { hold = v; }, // the last three and tick: for the tests
    stop() { leave(); quit.abort(); SIM.on(() => {}); } };
  }

  M.add({ id: 'niantowers', group: 'more', name: 'Nian\u2019s towers', han: '年兽的高塔', from: 'The story of Nian', pic: 'monkey',
    blurb: 'The Nians have built towers to watch the village. Pull back the slingshot, launch firecrackers and scare them home.',
    about: ['An old story says that a beast called Nian comes at New Year. It is afraid of loud noise, bright light and the colour red. In the story, villagers hit drums and plates and bowls to chase it away.', 'The first firecrackers were pieces of bamboo. Bamboo has pockets of air inside, so it goes bang in a fire. Later came gunpowder, packed into paper tubes.', 'Long strings of firecrackers are still a New Year sound in many places. Real ones are only for grown-ups to light.'],
    ours: 'The towers, the slingshot and the three kinds of Nian are made up, and so are the jobs the animals do. Nobody gets hurt: a scared Nian just runs home to the mountains.',
    src: [['Wikipedia: Nian', 'https://en.wikipedia.org/wiki/Nian'], ['NPR: The history of fireworks', 'https://www.npr.org/2024/07/04/nx-s1-5027826/fireworks-history-ancient-china-revolutionary-america'], ['Wikipedia: Firecracker', 'https://en.wikipedia.org/wiki/Firecracker'], ['The falling and knocking is worked out by planck.js, free software by Erin Catto and Ali Shakiba', 'https://github.com/piqnt/planck.js']] }, niantowers);
})();
