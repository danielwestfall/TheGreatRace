// The courtyard and everyone in it. Drawn on one canvas in "yard units": the middle is x 0, the ground is y 0, up is minus.
RAISE.yard = cv => { // cv: the canvas. stop() ends its clock.
  const { INK, FINDS, PICS } = RAISE, c = cv.getContext('2d'), TAU = Math.PI * 2, { C, fs, path } = PICS;
  let W = 400, H = 440, S = 1, D = 1, day = 1, tod = 'morning', snow = false, open = 1, last = 0, clock = 0, scene = null, old = null, fade = 1, stale = true, over = null, muds = [], burrs = [], bits = [], shake = 0;
  const calm = () => A11Y.calm(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, spread = () => clamp(W / 400, .87, 1.75), TOP = 84; // ground to the bottom edge
  const half = () => W / 2;
  // ---- animals
  const make = (id, x) => ({ id, x, y: 0, vy: 0, tx: x, sp: 95, flip: false, young: 1, size: 1.55, t: Math.random() * 5, wait: 1, free: true, happy: 0, sleep: false, hidden: false, spin: 0, look: null, shiver: 0, done: null, mood: '' });
  let pet = null, friend = null, cat = null;
  const STAGE = [[1, 1.75], [.45, 2.1], [0, 2.35], [0, 2.5]]; // how young it looks, how big it is drawn
  const setStage = (a, n) => { [a.young, a.size] = STAGE[n]; if (a.id === "dragon") a.size *= .8; if (a.id === "ox" || a.id === "horse") a.size *= .9; };
  const tall = a => PLUSH.tall(a.id, a.young) * a.size;
  function walk(a, x, sp = 130) { a.free = false; a.tx = x; a.sp = sp; return new Promise(r => { if (a.done) a.done(); a.done = r; }); }
  const jump = (a, v = 330) => { if (a.y >= 0) { a.vy = -v; a.y = -.01; } };
  function move(a, dt) {
    a.t += dt; a.happy = Math.max(0, a.happy - dt);
    const d = a.tx - a.x, s = a.sp * dt; a.run = false;
    if (Math.abs(d) > 1.5) { a.x += Math.abs(d) < s ? d : Math.sign(d) * s; a.flip = d < 0; a.run = true; } else { a.x = a.tx; if (a.done) { const f = a.done; a.done = null; f(); } }
    if (a.y < 0 || a.vy) { a.vy += 1050 * dt; a.y += a.vy * dt; if (a.y >= 0) { a.y = 0; a.vy = 0; } }
    if (a.free && !a.sleep && !a.run && (a.wait -= dt) < 0) { a.wait = 1.6 + Math.random() * 3; const r = Math.random(); if (r < .55) { a.sp = 60; a.tx = clamp((Math.random() - .5) * 210, -half() + 50, half() - 60); } else if (r < .75) jump(a, 200); }
  }
  function drawPet(a, k = c, dx = 0) {
    if (a.hidden) return; const st = { run: a.run, flip: a.flip, air: a.y < -3, vy: a.vy, young: a.young, look: a.look, blink: a.sleep ? 1 : a.happy > 0 ? 'happy' : (a.t % 3.7) < .13 ? 1 : 0, swim: a.sleep || a.mood === 'lie' };
    const low = st.swim ? 7 * a.size * (1 - a.young * .35) : 0;
    if (k === c) { c.save(); c.globalAlpha = .22 * clamp(1 + a.y / 200, .3, 1); c.fillStyle = INK; c.beginPath(); c.ellipse(a.x, 2, 24 * a.size * PLUSH_W(a), 6 * a.size * .8, 0, 0, TAU); c.fill(); c.restore(); }
    k.save(); k.translate(a.x + dx + (a.shiver ? Math.sin(a.t * 55) * 1.6 : 0), a.y + low); if (a.spin) { k.translate(0, -tall(a) / 2); k.rotate(a.spin); k.translate(0, tall(a) / 2); } if (a.sleep) k.scale(1, 1 + Math.sin(a.t * 2.2) * .018); k.scale(a.size, a.size);
    PLUSH.draw(k, a.id, 0, 0, a.t, st); k.restore();
  }
  const PLUSH_W = a => ({ rat: .8, rabbit: .8, monkey: .85, cat: .85, rooster: .7, ox: 1.2, horse: 1.1, dragon: 1.5, snake: 1.1 }[a.id] || 1) * (1 - a.young * .25);

  // ---- mud and burrs sit on the animal itself: points are found on its own picture
  const PC = document.createElement('canvas'), PX = PC.getContext('2d', { willReadFrequently: true });
  function points(n, gap) { // n spots on the body, in yard units from the animal's feet
    const w = 460, h = 360, ox = 260, oy = 310; PC.width = w; PC.height = h; PX.setTransform(1, 0, 0, 1, 0, 0); const x = pet.x, f = pet.flip, y = pet.y; pet.x = 0; pet.y = 0; pet.flip = false; PX.translate(ox, oy); drawPet(pet, PX); pet.x = x; pet.y = y; pet.flip = f;
    const d = PX.getImageData(0, 0, w, h).data, ok = (x, y) => d[((y | 0) * w + (x | 0)) * 4 + 3] > 200, out = []; let tries = 0;
    while (out.length < n && tries++ < 9000) { const px = Math.random() * w, py = Math.random() * h, m = 6; if (!ok(px, py) || !ok(px - m, py) || !ok(px + m, py) || !ok(px, py - m) || !ok(px, py + m)) continue; const g = gap * (1 - tries / 9000); if (out.some(o => Math.hypot(o.x - px + ox, o.y - py + oy) < g)) continue; out.push({ x: px - ox, y: py - oy }); }
    return out;
  }
  const onPet = p => ({ x: pet.x + (pet.flip ? -p.x : p.x), y: pet.y + p.y });
  function drawMuddy() {
    const k = Math.min(3, S * D); if (PC.width !== Math.ceil(460 * k)) { PC.width = Math.ceil(460 * k); PC.height = Math.ceil(360 * k); }
    PX.setTransform(1, 0, 0, 1, 0, 0); PX.clearRect(0, 0, PC.width, PC.height); PX.setTransform(k, 0, 0, k, (230 - pet.x) * k, 310 * k); drawPet(pet, PX); PX.globalCompositeOperation = 'source-atop';
    for (const m of muds) if (m.a > 0) { const p = onPet(m); PX.globalAlpha = Math.min(1, m.a * 1.3); PX.fillStyle = '#6b4423'; for (let i = 0; i < 6; i++) { PX.beginPath(); PX.arc(p.x + Math.cos(i * 1.9 + m.x) * m.r * .55, p.y + Math.sin(i * 1.9 + m.x) * m.r * .5, m.r * (.5 + (i % 3) * .1), 0, TAU); PX.fill(); } PX.fillStyle = '#8d6238'; PX.beginPath(); PX.ellipse(p.x - m.r * .2, p.y - m.r * .3, m.r * .4, m.r * .2, -.4, 0, TAU); PX.fill(); }
    PX.globalAlpha = 1; PX.globalCompositeOperation = 'source-over';
    c.save(); c.globalAlpha = .22; c.fillStyle = INK; c.beginPath(); c.ellipse(pet.x, 2, 24 * pet.size * PLUSH_W(pet), 9, 0, 0, TAU); c.fill(); c.restore(); c.drawImage(PC, pet.x - 230, -310, 460, 360);
  }
  function drawBurr(p) { c.save(); c.translate(p.x, p.y); c.strokeStyle = INK; c.lineWidth = 2.6; for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(0, 5); c.lineTo(0, 13); c.stroke(); } C(c, 0, 0, 8); fs(c, '#8aa03a', 2.6); C(c, -2, -3, 2.4); fs(c, '#c8dc72', 0); c.restore(); }

  // ---- little flying things: hearts, foam, sparks, petals
  function burst(kind, x, y, n = 8, up = 90) { if (calm()) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * up; bits.push({ kind, x: x + (Math.random() - .5) * 24, y: y + (Math.random() - .5) * 18, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a) * v) - (kind === 'heart' ? 50 : 20), t: 0, life: .7 + Math.random() * .7, r: 4 + Math.random() * 6, a }); } }
  function drawBit(b) { const u = b.t / b.life; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.5); c.translate(b.x, b.y); const r = b.r;
    if (b.kind === 'heart') { c.scale(r / 14, r / 14); path(c, 'M0 20C-30 0-20-22-8-18Q-2-16 0-9Q2-16 8-18C20-22 30 0 0 20Z', '#ef3b4c', 4); }
    if (b.kind === 'foam') { C(c, 0, 0, r * 1.2); c.fillStyle = '#ffffffd8'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#7fb8e0'; c.stroke(); }
    if (b.kind === 'star') { c.rotate(b.a + b.t * 3); c.fillStyle = '#ffd23a'; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r * 1.25; c.lineTo(Math.cos(i * TAU / 10) * q, Math.sin(i * TAU / 10) * q); } c.closePath(); fs(c, '#ffd23a', 1.6); }
    if (b.kind === 'crumb') { C(c, 0, 0, r * .4); fs(c, '#f0bd6a', 1.4); }
    if (b.kind === 'drop') { C(c, 0, 0, r * .6); c.fillStyle = '#6fb6ea'; c.fill(); }
    if (b.kind === 'petal') { c.rotate(b.a + b.t * 2); c.beginPath(); c.ellipse(0, 0, r, r * .6, 0, 0, TAU); fs(c, '#ff9ab8', 1.4); }
    if (b.kind === 'dust') { C(c, 0, 0, r); c.fillStyle = '#ffffff90'; c.fill(); }
    if (b.kind === 'z') { c.font = `600 ${10 + r * 1.6}px Fredoka,sans-serif`; c.fillStyle = '#fff'; c.fillText('z', 0, 0); } c.restore(); }

  // ---- the plum tree: one flower opens for every day together
  const BUDS = [[-6, -92], [26, -110], [-38, -118], [50, -138], [-62, -146], [4, -150], [32, -172], [-34, -168], [66, -176], [-72, -184], [-8, -196], [40, -208]];
  function tree(k, x, y, s, n, fresh = 0) {
    k.save(); k.translate(x, y); k.scale(s, s); k.lineCap = k.lineJoin = 'round'; const B = 'M2 0Q-10-46 0-84M0-70Q22-92 30-112Q44-128 68-178M0-84Q-22-104-40-118Q-58-134-74-186M0-84Q6-120 2-152Q0-176-10-198M30-112Q30-150 42-210M-40-118Q-40-146-34-170';
    for (const [w, f] of [[1, INK], [0, '#7a4a2c']]) { const p = new Path2D(B); k.strokeStyle = f; k.lineWidth = w ? 15 : 8; k.stroke(p); k.lineWidth = w ? 26 : 18; k.beginPath(); k.moveTo(3, 0); k.quadraticCurveTo(-9, -40, 0, -78); k.stroke(); }
    BUDS.forEach(([bx, by], i) => { k.save(); k.translate(bx, by); if (i < n) { const z = i === n - 1 && fresh ? 1.9 - .6 * fresh : 1.3; k.scale(z, z); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - TAU / 4; C(k, Math.cos(a) * 7, Math.sin(a) * 7, 6.2); fs(k, i > 10 ? '#ffd23a' : '#ff8fb2', 2); } C(k, 0, 0, 5); fs(k, i > 10 ? '#fff' : '#ffb3c8', 0); C(k, 0, 0, 3.2); fs(k, i > 10 ? '#e8323a' : '#ffd23a', 0); } else { C(k, 0, 0, 5.4); fs(k, '#d86a8a', 2.4); } k.restore(); });
    k.restore();
  }
  const treeX = () => -half() + 64 + (spread() - 1) * 90;
  const bedX = () => half() - 74 - (spread() - 1) * 60;

  // ---- the scene behind the animals, drawn once for each time of day
  const SKY = { morning: ['#ffd59a', '#fff0cf', '#e9b98f', '#c9d3a0'], noon: ['#7cc7ee', '#d8f1fb', '#9cc4cf', '#a9cf83'], evening: ['#f0785a', '#ffd08a', '#b87a8a', '#b79a72'], night: ['#1d2456', '#48508e', '#343a72', '#3d4a70'] };
  function paint() {
    const v = document.createElement('canvas'), k = v.getContext('2d'); v.width = cv.width; v.height = cv.height; k.setTransform(S * D, 0, 0, S * D, v.width / 2, (H - TOP) * S * D); k.lineCap = k.lineJoin = 'round';
    const w = half() + 2, top = -(H - TOP), [a, b, m1, m2] = SKY[tod], wall = -152, dark = tod === 'night', sp = spread();
    const g = k.createLinearGradient(0, top, 0, wall); g.addColorStop(0, a); g.addColorStop(1, b); k.fillStyle = g; k.fillRect(-w, top, w * 2, H);
    if (dark) { k.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { k.globalAlpha = .4 + (i % 5) * .12; C(k, -w + ((i * 137.5) % (w * 2)), top + ((i * 61.8) % Math.max(60, H - TOP - 190)), 1 + (i % 3) * .5); k.fill(); } k.globalAlpha = 1; }
    const sx = { morning: .3, noon: .05, evening: -.18, night: .3 }[tod] * w * 2 * .8, sy = top + (H - TOP + wall) * { morning: .72, noon: .34, evening: .72, night: .3 }[tod]; if (dark) { C(k, sx, sy, 27); fs(k, '#fff3c4', 0); C(k, sx - 8, sy - 5, 6); fs(k, '#ecdca0', 0); C(k, sx + 9, sy + 8, 4); fs(k, '#ecdca0', 0); } else { C(k, sx, sy, 46); k.fillStyle = '#ffffff40'; k.fill(); C(k, sx, sy, 28); fs(k, '#fffbe2', 0); }
    if (!dark) for (const [x, y, s] of [[-.62, .5, 1], [.55, .36, .8], [-.1, .66, .7]]) { k.fillStyle = '#ffffffb8'; for (const [dx, r] of [[-22, 11], [0, 17], [22, 12]]) { C(k, x * w + dx * s, top + (H - TOP + wall) * y, r * s); k.fill(); } k.fillRect(x * w - 30 * s, top + (H - TOP + wall) * y + 2 * s, 60 * s, 11 * s); }
    k.fillStyle = m1; k.beginPath(); k.moveTo(-w, 0); for (let x = -w; x <= w; x += 8) k.lineTo(x, wall - 34 - Math.abs(Math.sin(x * .013 + 1)) * 52 - Math.sin(x * .05) * 5); k.lineTo(w, 0); k.fill();
    k.fillStyle = m2; k.beginPath(); k.moveTo(-w, 0); for (let x = -w; x <= w; x += 8) k.lineTo(x, wall - 14 - Math.abs(Math.sin(x * .021 + 2.4)) * 24); k.lineTo(w, 0); k.fill();
    // the wall with a moon gate
    k.fillStyle = '#f6e2bf'; k.fillRect(-w, wall, w * 2, 152); k.fillStyle = '#e6c899'; k.fillRect(-w, -34, w * 2, 34); k.strokeStyle = '#cfa874'; k.lineWidth = 2.5; k.beginPath(); for (let x = -w; x < w; x += 46) { k.moveTo(x, -34); k.lineTo(x, 0); } k.moveTo(-w, -17); k.lineTo(w, -17); k.stroke();
    k.save(); C(k, 0, -62, 62); k.lineWidth = 17; k.strokeStyle = INK; k.stroke(); k.lineWidth = 10; k.strokeStyle = '#c8302a'; k.stroke(); k.clip(); k.fillStyle = b; k.fillRect(-70, -130, 140, 140); k.fillStyle = m1; k.beginPath(); k.moveTo(-70, 0); k.lineTo(-70, -70); k.quadraticCurveTo(-30, -112, 4, -66); k.quadraticCurveTo(30, -92, 70, -60); k.lineTo(70, 0); k.fill(); k.fillStyle = m2; k.fillRect(-70, -48, 140, 60); path(k, 'M-14-44Q10-30-6-18Q-30-6-36 6L36 6Q10-12 14-26Q12-38-4-44Z', '#f3dcae', 0); k.strokeStyle = '#3c7a44'; k.lineWidth = 5; k.beginPath(); for (const [x, h] of [[-46, 74], [-36, 58], [42, 66], [50, 84]]) { k.moveTo(x, 0); k.lineTo(x, -h); } k.stroke(); k.fillStyle = '#58a35a'; for (const [x, y] of [[-50, -74], [-40, -60], [40, -68], [48, -86], [52, -50], [-44, -44]]) { k.beginPath(); k.ellipse(x, y, 13, 5, -.5, 0, TAU); k.fill(); k.beginPath(); k.ellipse(x + 8, y + 6, 12, 4.5, .5, 0, TAU); k.fill(); } k.restore();
    k.fillStyle = '#d9c09a'; k.fillRect(-46, -6, 92, 8); k.lineWidth = 3; k.strokeStyle = INK; k.strokeRect(-46, -6, 92, 8);
    // tiles on top of the wall
    k.fillStyle = '#3f5a6b'; k.fillRect(-w, wall - 16, w * 2, 18); k.lineWidth = 3; for (let x = -w - (w % 20); x < w; x += 20) { k.beginPath(); k.arc(x + 10, wall + 1, 10, 0, Math.PI); fs(k, '#54788b', 3); k.beginPath(); k.moveTo(x, wall - 16); k.lineTo(x, wall); k.stroke(); } k.beginPath(); k.roundRect(-w - 9, wall - 24, w * 2 + 18, 11, 5); fs(k, '#2f4654', 3);
    // the ground
    const gg = k.createLinearGradient(0, 0, 0, TOP); gg.addColorStop(0, '#dcb585'); gg.addColorStop(1, '#c99763'); k.fillStyle = gg; k.fillRect(-w, 0, w * 2, TOP + 4); k.strokeStyle = '#b98753'; k.lineWidth = 2.5; k.beginPath(); for (const y of [14, 34, 60]) { k.moveTo(-w, y); k.lineTo(w, y); } for (let i = -14; i <= 14; i++) for (const [y0, y1, o] of [[0, 14, 0], [14, 34, .5], [34, 60, 0], [60, TOP + 4, .5]]) { const f = y => 44 + y * .75; k.moveTo((i + o) * f(y0), y0); k.lineTo((i + o) * f(y1), y1); } k.stroke(); k.lineWidth = 4; k.strokeStyle = INK; k.beginPath(); k.moveTo(-w, 0); k.lineTo(-50, 0); k.moveTo(50, 0); k.lineTo(w, 0); k.stroke();
    // what the animal has carried home, then the tree
    for (const d in FINDS) if (d <= day) { const f = FINDS[d], [x, how] = f.at, px = x * sp; if (Math.abs(px) > w - 16) continue; const z = how === 'w' ? .42 : how === 'h' ? .4 : .36, b = PICS.box(f.t); const i = PICS.img(f.t, () => PICS.icon(f.t)); if (!i.complete) { i.onload = () => { stale = true; }; continue; } const y = how === 'h' ? wall + 2 : how === 'w' ? -92 : 6; k.drawImage(i, px + (b[0] - 6) * z, y + (b[1] - 6) * z, i.w * z, i.h * z); }
    k.fillStyle = '#8a5a34'; k.beginPath(); k.ellipse(treeX(), 5, 44, 11, 0, 0, TAU); fs(k, '#8a5a34', 3.5); 
    if (snow) { k.fillStyle = '#fff'; for (let x = -w; x < w; x += 26) { C(k, x + 10, wall - 24, 13); k.fill(); } k.globalAlpha = .75; k.fillRect(-w, 3, w * 2, TOP); k.globalAlpha = 1; }
    if (dark) { k.fillStyle = 'rgba(30,34,96,.42)'; k.fillRect(-w, wall - 30, w * 2, H); const glow = k.createRadialGradient(bedX(), -40, 0, bedX(), -40, 150); glow.addColorStop(0, 'rgba(255,196,92,.55)'); glow.addColorStop(1, 'rgba(255,196,92,0)'); k.fillStyle = glow; k.fillRect(bedX() - 150, -190, 300, 290); }
    if (tod === 'evening') { k.fillStyle = 'rgba(214,84,70,.15)'; k.fillRect(-w, wall - 30, w * 2, H); }
    return v;
  }
  function bed(front) { const x = bedX(); c.save(); c.translate(x, 6); if (!front) { c.beginPath(); c.ellipse(0, -20, 62, 17, 0, 0, TAU); fs(c, '#a8702e', 4); c.beginPath(); c.ellipse(0, -18, 50, 12, 0, 0, TAU); fs(c, '#e8505a', 0); } else { path(c, 'M-62-20Q-60 12-44 16H44Q60 12 62-20Q36-4 0-4Q-36-4-62-20Z', '#d99a4a', 4); c.strokeStyle = '#a8702e'; c.lineWidth = 3; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * 15 - 5, -4); c.lineTo(i * 14 + 5, 13); c.moveTo(i * 15 + 7, -4); c.lineTo(i * 14 - 3, 13); } c.stroke(); } c.restore(); }

  // ---- size and the loop
  function size() { const r = cv.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; D = Math.min(2, devicePixelRatio || 1); S = Math.min(r.width / 350, r.height / 380); S = clamp(S, .5, 1.7); W = r.width / S; H = r.height / S; cv.width = Math.round(r.width * D); cv.height = Math.round(r.height * D); old = null; fade = 1; stale = true; }
  const eye = new ResizeObserver(size); eye.observe(cv.parentElement);
  function step(dt) {
    clock += dt; for (const a of [cat, friend, pet]) if (a) move(a, dt); if (over && over.step) over.step(dt);
    for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.kind === 'heart' || b.kind === 'z' || b.kind === 'dust' ? -10 : 220) * dt; } bits = bits.filter(b => b.t < b.life); open = Math.min(1, open + dt * 1.4); fade = Math.min(1, fade + dt * 1.6);
    if (pet && pet.sleep && Math.random() < dt * .7) bits.push({ kind: 'z', x: pet.x + 26, y: -tall(pet) - 6, vx: 12, vy: -26, t: 0, life: 1.8, r: 4 + Math.random() * 5, a: 0 });
  }
  function draw() {
    if (stale) { stale = false; scene = paint(); } const M = () => c.setTransform(S * D, 0, 0, S * D, cv.width / 2, (H - TOP) * S * D);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(scene, 0, 0); if (old && fade < 1) { c.globalAlpha = 1 - fade; c.drawImage(old, 0, 0); c.globalAlpha = 1; } else old = null; M(); c.lineCap = c.lineJoin = 'round';
    tree(c, treeX(), 4, clamp(W / 420, .82, 1.02), Math.min(12, day), open);
    if (over && over.back) over.back(c);
    const inBed = pet && pet.mood !== 'game' && Math.abs(pet.x - bedX()) < 4 && (pet.sleep || pet.mood === 'lie'); if (!over || !over.clear) bed(false);
    if (inBed) { drawPet(pet); bed(true); } else if (!over || !over.clear) bed(true);
    if (cat) drawPet(cat); if (friend) drawPet(friend); if (pet && !inBed) { if (muds.some(m => m.a > 0)) drawMuddy(); else drawPet(pet); }
    for (const b of burrs) drawBurr(onPet(b)); if (over && over.front) over.front(c); for (const b of bits) drawBit(b);
    if (snow && !calm()) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const y = ((i * 71 + clock * (26 + i % 5 * 7)) % H) - (H - TOP); C(c, ((i * 97 + Math.sin(clock + i) * 14) % W) - half(), y, 1.6 + i % 3 * .8); c.fill(); } }
    if (tod === 'night') { c.fillStyle = 'rgba(24,26,84,.16)'; c.fillRect(-half(), -(H - TOP), W, H); }
  }
  let raf = 0; function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0) * A11Y.speed(); last = now; if (!document.hidden && cv.offsetParent) { step(dt); draw(); } raf = requestAnimationFrame(loop); } raf = requestAnimationFrame(loop);
  // ---- touch
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / S - half(), y: (e.clientY - r.top) / S - (H - TOP) }; };
  const near = (p, a = pet) => a && !a.hidden && Math.abs(p.x - a.x) < 34 * a.size * PLUSH_W(a) + 14 && p.y < a.y + 22 && p.y > a.y - tall(a) - 24;
  const on = { down() {}, move() {}, up() {} }; let held = false;
  cv.addEventListener('pointerdown', e => { held = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} on.down(pos(e)); }); cv.addEventListener('pointermove', e => { if (held) on.move(pos(e)); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (held) { held = false; on.up(); } }); cv.addEventListener('contextmenu', e => e.preventDefault());

  return { make, setStage, walk, jump, tall, points, onPet, burst, tree, near, on, bedX, treeX, half, size, step, draw, drawPet, stop() { cancelAnimationFrame(raf); eye.disconnect(); cv.width = cv.height = 1; },
    set(o) { const was = tod + snow; if ('day' in o && o.day !== day) { if (o.day === day + 1) open = 0; day = o.day; stale = true; } if ('tod' in o) tod = o.tod; if ('snow' in o) snow = o.snow; if (was !== tod + snow) { old = scene; fade = 0; stale = true; } },
    get pet() { return pet; }, set pet(p) { pet = p; }, get friend() { return friend; }, set friend(p) { friend = p; }, get cat() { return cat; }, set cat(p) { cat = p; }, get muds() { return muds; }, set muds(m) { muds = m; }, get burrs() { return burrs; }, set burrs(m) { burrs = m; }, set over(o) { over = o; }, get over() { return over; }, get top() { return -(H - TOP); }, get W() { return W; }, get S() { return S; } };
};
