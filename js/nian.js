// The chase with Nian, the New Year beast. It runs behind you. Pick up firecrackers, let it come close, and throw one to frighten it.
// When its courage is gone it runs away; if it catches you three times, you hide indoors. GAME calls these; the chase itself is S.nian.
const NIAN = (() => {
  const GY = SCENE.GY, INK = SCENE.INK, NEAR = 270, HOLD = 3, LIVES = 3, HP = { easy: 5, normal: 8, hard: 11 };
  const calm = () => A11Y.calm();
  function add(L, rnd) { // firecrackers all along the way, some low and some high
    for (let x = 620, n = 0; x < L.fin - 500; x += 430 + rnd() * 120, n++) if (WEATHER.flat(L, x, 90) || n % 3 === 0) L.items.push({ x, y: GY - (n % 3 === 1 ? 104 : 52), kind: 'cracker' });
    L.busy = L.eve = true; // the last evening of the year
  }
  const start = mode => ({ x: -260, y: GY, hp: HP[mode] || 8, of: HP[mode] || 8, bag: 1, lives: LIVES, stun: 0, roarIn: 7, run: 0 });
  const gap = S => S.p.x - S.nian.x, ready = S => S.nian.bag > 0 && gap(S) < NEAR && !S.nian.gone && !(S.nian.stun > 0);
  function step(dt, S, L, p, api) {
    const n = S.nian; if (!n) return; if (n.flash > 0) n.flash -= dt; if (n.safe > 0) n.safe -= dt;
    if (n.gone) { n.x -= 330 * dt; n.run += dt * 13; return; }
    if (p.fin) { n.run = 0; return; }
    if (n.stun > 0) { n.stun -= dt; n.x -= 60 * dt; return; }
    const g = gap(S), v = 170 * S.A.land; n.x += (Math.max(v, (p.avg || v) * .97) * (S.mode === 'hard' ? 1.3 : S.mode === 'easy' ? 1.06 : 1.18) + Math.max(0, g - 160) * .8) * dt; /* it keeps up with fast runners too, so there is always something to run from */ n.run += dt * 11;
    if (g < NEAR && n.bag && !S.nianTip) { S.nianTip = 1; api.toast(MINI.TOUCH() ? 'Nian is close! Tap the yellow button to throw a firecracker!' : 'Nian is close! Press E to throw a firecracker!', 3); }
    if (g < 34 && !(n.safe > 0) && p.flyT <= 0 && !p.gust) {
      n.x = p.x - 340; n.safe = 2.5; n.stun = .5; p.stunT = .9; p.boostT = 0; api.fx('bump'); api.puff(p.x, GY - 20, 14, '#fff0c0', -160);
      if (!A11Y.get('gentle')) n.lives--; if (n.lives <= 0) { S.caught = true; p.fin = S.raceT; api.toast('Nian caught you! Quick, everybody indoors!', 2.4); return; }
      api.toast(n.lives === 1 ? 'Nian caught you! One more time, and you have to hide.' : 'Nian caught you! Up you get. Throw a firecracker when it is close.', 2.6); return;
    }
    n.roarIn -= dt; const ahead = L.obs.some(o => !o.hit && o.x > p.x - 40 && o.x < p.x + v * 1.7), wild = n.hp <= n.of / 2; // it never roars when there is something to jump
    if (n.roarIn <= 0 && !ahead && g > 90 && g < 520 && p.x < L.fin - 900 && !L.obs.some(o => o.look === 'roar' && !o.hit)) {
      n.roarIn = wild ? 2.8 : 5; n.roar = .8; api.fx('rumble'); L.obs.push({ x: n.x + 60, w: 30, h: 26, kind: 'chaser', look: 'roar', go: true, top: 0, end: p.x + 420 });
      if (!S.roarTip) { S.roarTip = 1; api.toast('Nian roars! Jump when the roar reaches you.', 2.8); }
    }
    if (n.roar > 0) n.roar -= dt;
  }
  function pick(S, api) { const n = S.nian; if (n.bag < HOLD) n.bag++; api.fx('coin'); }
  // The yellow button. A firecracker is only used when Nian is near enough to be frightened.
  function throwOne(S, api) {
    const n = S.nian; if (n.gone || n.stun > 0) return; if (!n.bag) return api.toast('No firecrackers left. Pick up some more!', 1.8); if (gap(S) >= NEAR) return api.toast('Nian is too far away. Let it come closer!', 1.8);
    n.bag--; n.hp--; n.flash = .7; n.roarIn = Math.max(n.roarIn, 3); S.good++; api.fx('cheer'); api.fx('bump'); for (const col of ['#ff5a3a', '#ffcc3a', '#ffffff']) api.puff(n.x + 40, GY - 40, 9, col, -220);
    if (n.hp <= 0) { n.gone = true; S.scared = S.raceT || 1; S.L.obs = S.L.obs.filter(o => o.look !== 'roar'); api.toast('Hooray! Nian runs away to the mountains!', 3.2); S.L.fin = Math.min(S.L.fin, S.p.x + 1500); S.L.lastDraw = null; /* home is close now */ for (let i = 0; i < 5; i++) api.puff(S.p.x - 100 + i * 70, GY - 150, 10, ['#e0262e', '#ffcc3a', '#ff7a3a'][i % 3], -120); return; }
    n.stun = 1.7; n.x -= 130; api.toast(n.hp === 1 ? 'BANG! One more should do it!' : 'BANG! Nian jumps back!', 1.6);
  }

  // ---- drawing
  function cracker(c, x, y, t, k = 1) { // a string of red firecrackers with a lit fuse
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(calm() ? .1 : Math.sin(t * 3 + x) * .14); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 16); c.stroke();
    for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { c.save(); c.translate(d * 5.5, -10 + i * 10); c.rotate(d * -.45); c.fillStyle = '#e0262e'; c.beginPath(); c.roundRect(-3.4, -5.5, 6.8, 12, 2); c.fill(); c.stroke(); c.fillStyle = '#ffd23a'; c.fillRect(-2.6, -4.6, 5.2, 2.4); c.restore(); }
    const s = calm() ? 5 : 5 + Math.sin(t * 20) * 1.6; c.strokeStyle = '#ffb020'; c.lineWidth = 2; for (let a = 0; a < 6; a++) { c.beginPath(); c.moveTo(Math.cos(a * 1.05) * 2, -21 + Math.sin(a * 1.05) * 2); c.lineTo(Math.cos(a * 1.05) * s, -21 + Math.sin(a * 1.05) * s); c.stroke(); } c.restore();
  }
  // Nian: a big shaggy beast with one horn. Fierce, but round and silly enough for small children.
  function beast(c, x, y, t, o = {}) {
    const run = o.still ? 0 : o.run || 0, hop = calm() ? 0 : Math.abs(Math.sin(run)) * 7, scared = o.scared; c.save(); c.translate(x, y); if (o.back) c.scale(-1, 1); if (!calm() && o.stun) c.translate(Math.sin(t * 40) * 2, 0); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-14, 3, 62, 7, 0, 0, 7); c.fill(); c.translate(0, -hop);
    const leg = (a, k, col) => { const s = Math.sin(run + k) * 13; c.fillStyle = col; c.beginPath(); c.moveTo(a - 9, -34); c.lineTo(a - 9 + s, -5); c.quadraticCurveTo(a - 8 + s, 1, a + 2 + s, 1); c.lineTo(a + 13 + s, 1); c.quadraticCurveTo(a + 15 + s, -7, a + 9 + s, -9); c.lineTo(a + 10, -34); c.closePath(); c.fill(); c.stroke(); };
    leg(-50, 0, '#27558c'); leg(8, 3.1, '#27558c');
    c.fillStyle = '#ff9a2a'; c.beginPath(); c.moveTo(-66, -52); c.quadraticCurveTo(-104, -66 + Math.sin(run) * 5, -98, -96); c.quadraticCurveTo(-88, -84, -84, -92); c.quadraticCurveTo(-76, -76, -62, -68); c.closePath(); c.fill(); c.stroke(); // tail of flame
    c.fillStyle = '#3f7fc4'; c.beginPath(); c.ellipse(-24, -50, 50, 30, -.05, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4; for (const [a, b] of [[-54, -58], [-40, -68], [-38, -48], [-22, -60], [-58, -42]]) { c.beginPath(); c.arc(a, b, 7, .3, 2.7); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 3;
    leg(-38, 2, '#3f7fc4'); leg(20, 5, '#3f7fc4');
    c.fillStyle = '#ff9a2a'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 2, r = i % 2 ? 49 : 39; c[i ? 'lineTo' : 'moveTo'](26 + Math.cos(a) * r, -70 + Math.sin(a) * r * .95); } c.closePath(); c.fill(); c.stroke(); // the mane
    c.fillStyle = '#d8413a'; c.beginPath(); c.ellipse(32, -68, 32, 30, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(26, -96); c.quadraticCurveTo(28, -122, 46, -128); c.quadraticCurveTo(42, -110, 42, -96); c.closePath(); c.fill(); c.stroke(); // one horn
    for (const e of [20, 44]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(e, -78, 9, scared ? 11 : 9, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(e + (scared ? 0 : 3), -77, scared ? 2.6 : 4, 0, 7); c.fill(); }
    c.lineWidth = 4; c.beginPath(); if (scared) { c.moveTo(11, -90); c.lineTo(25, -96); c.moveTo(40, -96); c.lineTo(54, -90); } else { c.moveTo(10, -94); c.lineTo(27, -87); c.moveTo(38, -87); c.lineTo(55, -94); } c.stroke(); c.lineWidth = 3;
    c.fillStyle = '#ffb0a0'; c.beginPath(); c.ellipse(36, -64, 7, 5, 0, 0, 7); c.fill(); c.stroke(); const open = o.roar ? 15 : scared ? 9 : 5; c.fillStyle = '#5a1018'; c.beginPath(); c.ellipse(36, -50, 17, open, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fff'; for (const e of [25, 43]) { c.beginPath(); c.moveTo(e, -53); c.lineTo(e + 7, -53); c.lineTo(e + 3.5, -44); c.closePath(); c.fill(); c.stroke(); } c.restore();
  }
  function roar(c, o, t) { const y = GY - 13, k = calm() ? 0 : Math.sin(t * 18) * 2; c.lineCap = 'round'; for (const [col, lw] of [[INK, 9], ['#ff9a2a', 5]]) { c.strokeStyle = col; c.lineWidth = lw; for (const d of [0, 11, 22]) { c.beginPath(); c.arc(o.x + d - 6, y, 13 + k, -.95, .95); c.stroke(); } } }
  function draw(c, S, up, camX, t) {
    const n = S.nian; if (!n) return; if (n.x > camX - 130) beast(c, n.x, GY - up(n.x), t, { run: n.run, stun: n.stun > 0, scared: n.stun > 0 || n.gone, roar: n.roar > 0, back: n.gone, still: S.phase !== 'race' });
    if (n.flash > 0) { c.globalAlpha = Math.min(1, n.flash * 2); c.textAlign = 'center'; c.font = '700 34px Fredoka, sans-serif'; c.lineWidth = 7; c.strokeStyle = '#8a0f22'; c.fillStyle = '#ffd24a'; const y = GY - 140 - up(n.x); c.strokeText('BANG!', Math.max(camX + 60, n.x + 50), y); c.fillText('BANG!', Math.max(camX + 60, n.x + 50), y); c.textAlign = 'start'; c.globalAlpha = 1; }
  }
  function hud(c, S, W) { // how brave Nian still is, your firecrackers and your lanterns
    const n = S.nian; c.lineWidth = 2.2; c.strokeStyle = INK;
    for (let i = 0; i < LIVES; i++) { c.globalAlpha = i < n.lives ? 1 : .28; c.save(); c.translate(26 + i * 24, 52); c.fillStyle = '#e0262e'; c.beginPath(); c.ellipse(0, 0, 9, 8, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffd23a'; c.fillRect(-4, -11, 8, 3); c.fillRect(-4, 8, 8, 3); c.restore(); }
    for (let i = 0; i < HOLD; i++) { c.globalAlpha = i < n.bag ? 1 : .28; cracker(c, 28 + i * 24, 92, 0, .72); } c.globalAlpha = 1;
    const w = W < 640 ? 118 : 150, x = W - w - 20, y = 58; c.font = '700 16px Fredoka, sans-serif'; c.textAlign = 'end'; c.lineWidth = 4; c.strokeStyle = 'rgba(40,20,10,.7)'; c.fillStyle = '#fffaf0'; c.strokeText('Nian', W - 20, y - 6); c.fillText('Nian', W - 20, y - 6); c.textAlign = 'start';
    for (let i = 0; i < n.of; i++) { c.fillStyle = i < n.hp ? '#ff9a2a' : 'rgba(255,250,240,.75)'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x + i * w / n.of, y, w / n.of - 3, 13, 4); c.fill(); c.stroke(); }
    const g = gap(S); if (!n.gone && S.phase === 'race' && !S.p.fin) { const near = g < NEAR, txt = near ? (n.bag ? 'Throw now!' : 'Find firecrackers!') : ''; if (txt) { c.textAlign = 'center'; c.font = '700 20px Fredoka, sans-serif'; c.lineWidth = 5; c.strokeStyle = '#8a0f22'; c.fillStyle = '#ffe08a'; c.strokeText(txt, W / 2, 112); c.fillText(txt, W / 2, 112); c.textAlign = 'start'; } }
  }
  return { add, start, step, pick, throwOne, ready, draw, hud, beast, cracker, roar, LIVES };
})();
