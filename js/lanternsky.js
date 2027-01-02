// Lantern sky: float a sky lantern as high as it will go. The rules and the endless sky are in js/lanternsky-sim.js; the words, the pictures and the screen are here.
// The first time something new comes up the sky waits and says what to do, so there is no separate guide.
(() => {
  const M = MINI, SIM = LANTERNSKY, data = M.store, calm = () => M.RM(), W = SIM.W, DT = 1 / 120, look = id => id === 'goat' ? YANG.form : id;
  const NAMES = { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', get goat() { return YANG.name; }, monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' }, name = a => NAMES[SIM.ANIMALS[a]];
  const WORDS = {
    // The colours mean what they mean on the lanterns in Pingxi. [on the paper, the wish, the wish in a sentence, paper, light, colour]. Links that friends send use the place in this list.
    wishes: [['康', 'Health', 'health and peace', '#e3262e', '#ff8a4a', 'Red'], ['情', 'Love', 'love', '#e07a00', '#ffc04a', 'Orange'], ['旺', 'All goes well', 'everything going well', '#2f8f46', '#a8d85a', 'Green'], ['喜', 'Joy', 'joy', '#e0609a', '#ffb0cc', 'Pink'],
      ['金', 'Good fortune', 'good fortune', '#d8a800', '#ffe46a', 'Yellow'], ['工', 'Good work', 'good work', '#2f8fd0', '#9adcff', 'Blue'], ['光', 'Bright future', 'a bright future', '#d8d4c8', '#fffbe8', 'White'], ['文', 'School', 'doing well at school', '#7a4ac0', '#c8a0ff', 'Purple']],
    places: [['The old street', 'Street'], ['Tea hills', 'Hills'], ['Where the geese fly', 'Geese'], ['Rain clouds', 'Rain'], ['Fireworks', 'Fireworks'], ['Among the stars', 'Stars']],
    news: ['Up between the rooftops!', 'The wind pushes you here.', 'Slip between the geese.', 'Rain puts your flame out.', 'Stay out of the rings!', 'Look for the Dragon.'],
    about: ['rooftops and ropes of lanterns.', 'wind that pushes you.', 'geese flying across.', 'rain that wets your flame.', 'fireworks that go bang.', 'falling stars, and the Dragon.'],
    // [what to do, what the yellow button says]
    lessons: {
      steer: ['Slide your finger left and right. Your lantern floats after it.', 'Let’s go!'],
      keys: ['Move the mouse, or press the left and right arrow keys. Your lantern floats after it.', 'Let’s go!'],
      spark: ['Your flame gets smaller as you climb. Catch sparks to keep it bright.', 'Got it'],
      roof: ['A rooftop! Float around it. A bump makes your flame smaller.', 'Got it'],
      pine: ['A branch! Float around it.', 'Got it'],
      rope: ['Find the gap in the rope of lanterns.', 'Got it'],
      friend: ['A friend is waiting! Touch them and they float along. If your flame goes out, a friend lights it again.', 'Got it'],
      wind: ['This wind pushes you sideways. Steer against it to stay off the branch.', 'Got it'],
      geese: ['Geese! Wait for a space between two of them and float through.', 'Got it'],
      cloud: ['Rain makes your flame shrink fast. Go around the cloud.', 'Got it'],
      burst: ['A firework will go bang inside this ring. Stay out, then come back for the sparks.', 'Got it'],
      star: ['A star is about to fall along the dotted line. Keep off the line.', 'Got it'],
      dragon: ['The Dragon is blowing upwards. Float into the breath for a big lift!', 'Got it']
    },
    why: {
      burn: 'Your flame burned down. Catch more sparks on the way up.', roof: 'The rooftops took most of your flame. Look up early, and start moving before you reach them.', pine: 'The branches took most of your flame. In the wind, lean the other way.', rope: 'The ropes of lanterns took most of your flame. Look for the gap early.',
      geese: 'The geese took most of your flame. Let one go past, then float through behind it.', rain: 'The rain took most of your flame. Go around the clouds, not under them.', burst: 'The fireworks took most of your flame. Stay out of the ring until after the bang.', star: 'Falling stars took most of your flame. Keep off the dotted line.'
    }
  };

  // ---- the pictures. World things are drawn with y already turned to point down (screen y = -world y).
  const ART = (() => {
    const INK = '#1c1030', TAU = Math.PI * 2, W = SIM.W;
    // one frame of an animal, or nothing while its picture is on the way
    const plush = (id, anim) => { const s = ASSETS.sprite(id, anim), a = s && s.anims[anim]; return a && ASSETS.loaded(a.img) ? a.img : null; };
    const line = (c, w = 4, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
    const dot = (c, x, y, r, f, w = 0) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); if (w) line(c, w); };
    const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
    const mix = (a, b, t) => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join() + ')';
    // a soft light, made once for each colour
    const glows = {}; function glow(c, x, y, r, col, a = 1) { let g = glows[col]; if (!g) { g = glows[col] = document.createElement('canvas'); g.width = g.height = 128; const q = g.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, col); d.addColorStop(.35, col + '88'); d.addColorStop(1, col + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128); } const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = o; }

    // ---- the sky behind, in screen pixels. h is how high we are, in places (0 street ... 6 the gate ...)
    const SKY = [['#28286e', '#ef8354'], ['#22306f', '#9c62a4'], ['#16306f', '#5b86c4'], ['#1d2b48', '#557089'], ['#1a1048', '#7a2f86'], ['#0a0c34', '#34389a'], ['#4a1f6e', '#eaa53f'], ['#0b1c46', '#1f7f86'], ['#1b0f4a', '#8a3f9a'], ['#071a3c', '#2f6fb0']];
    const skyAt = h => { const at = i => SKY[i < SKY.length ? i : 6 + (i - 6) % 4], i = Math.floor(h), t = Math.max(0, (h - i - .75) * 4); return [0, 1].map(k => mix(at(i)[k], at(i + 1)[k], t)); };
    function back(c, w, H, S, Z, t) {
      const h = Math.max(0, S.y / SIM.ZONE), s = skyAt(h), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.fillStyle = g; c.fillRect(0, 0, w, H);
      const stars = Math.min(1, .25 + h * .16) * (h > 2.8 && h < 4 ? .3 : 1), off = S.y * Z * .05; for (let i = 0; i < 90; i++) { const r = hash(i + .5), y = ((hash(i * 3.1) * H * 1.1 + off * (.5 + r)) % (H * 1.1)) - 8; c.globalAlpha = stars * (.35 + .6 * r) * (.75 + .25 * Math.sin(t * 2 + i)); c.fillStyle = '#fff6d6'; const q = 1 + r * 1.9; c.fillRect(hash(i * 7.7) * w, y, q, q); } c.globalAlpha = 1;
      // the first full moon of the year
      const my = H * (-.25 + (h - 1.2) * .5), R = Math.min(w, H) * .17; if (my > -R * 2 && my < H + R * 2) { const x = w * .5 + Math.min(w * .27, 260); glow(c, x, my, R * 2.6, '#fff2c0', .75); dot(c, x, my, R, '#fff3cf'); c.globalAlpha = .5; for (const [a, b, r] of [[-.35, -.2, .22], [.25, .3, .28], [.3, -.4, .14], [-.2, .45, .13]]) dot(c, x + a * R, my + b * R, r * R, '#ecd9a4'); c.globalAlpha = 1; }
      // hills far away, going down as we go up
      for (let k = 0; k < 3; k++) { const base = H * (.62 + k * .1) + S.y * Z * (.05 + k * .05); if (base > H + 160) continue; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= w + 20; x += 20) { const q = x / Z / (150 + k * 40) + k * 9; c.lineTo(x, base - (Math.sin(q) * 46 + Math.sin(q * 2.3 + k) * 22) * Z); } c.lineTo(w + 20, H); c.fillStyle = mix(['#5a3f86', '#3d2f70', '#2a2358'][k], '#1c1c48', Math.min(1, h)); c.fill(); }
      // other people's lanterns, far off
      for (let i = 0; i < 16; i++) { const d = .4 + hash(i * 2.3) * .6, y = H + 40 - ((hash(i * 5.9) * H * 1.3 + t * 9 * d - S.y * Z * .1 * d) % (H + 90) + H + 90) % (H + 90), x = hash(i * 9.1) * w + Math.sin(t * .3 + i) * 10, q = 5 * d * Math.max(1, Z * .9); c.globalAlpha = .75 * d; glow(c, x, y, q * 3.4, '#ffb347', .6); c.fillStyle = ['#ffb04a', '#ff8a4a', '#ffd36a'][i % 3]; c.beginPath(); c.roundRect(x - q * .8, y - q, q * 1.6, q * 2.1, [q * .8, q * .8, q * .3, q * .3]); c.fill(); } c.globalAlpha = 1;
    }
    const puff = (c, x, y, r, f) => { c.beginPath(); for (const [a, b, q] of [[-1, .1, .62], [-.35, -.35, .8], [.45, -.25, .72], [1.05, .15, .55], [0, .25, .75]]) { c.moveTo(x + a * r + q * r, y + b * r); c.arc(x + a * r, y + b * r, q * r, 0, TAU); } c.fillStyle = f; c.fill(); };
    function edge(c, y0, y1, x0, x1, t) { // outside the part of the sky you can fly in, on wide screens
      if (x0 > -6) return; for (const s of [-1, 1]) { c.beginPath(); const e = s < 0 ? x0 : x1, b = s < 0 ? 0 : W; c.moveTo(e, y0 - 80); for (let y = Math.floor(y0 / 74) * 74 - 74; y < y1 + 150; y += 74) { const r = 40 + hash(y * .37 + s) * 12, x = b + s * (r + 4 + Math.sin(t * .5 + y) * 3); c.lineTo(x, y - r * .8); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, s < 0 ? false : true); } c.lineTo(e, y1 + 160); c.closePath(); c.fillStyle = 'rgba(14,10,48,.5)'; c.fill(); }
    }

    // ---- things
    const HOUSE = ['#8c3b3b', '#7a4a2f', '#4a4a7c', '#6b3560'];
    function eave(c, o, x0, x1) { // drawn as if from the left, turned round for the right
      c.save(); if (o.side > 0) { c.translate(W, 0); c.scale(-1, 1); } const w = o.w, y = -o.y, e = Math.min(-30, o.side < 0 ? x0 : W - x1) - 20;
      if (o.look === 'roof') {
        const col = HOUSE[o.id % 4], b = w - 44; c.beginPath(); c.rect(e, y, b - e, 98); c.fillStyle = col; c.fill(); line(c); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(e, y + 4, b - e - 2, 20);
        for (let x = b - 44; x > e; x -= 54) { c.beginPath(); c.roundRect(x, y + 34, 30, 42, 5); c.fillStyle = hash(o.id + x) < .75 ? '#ffd873' : '#3a2a4a'; c.fill(); line(c, 3); c.beginPath(); c.moveTo(x + 15, y + 34); c.lineTo(x + 15, y + 76); c.moveTo(x, y + 55); c.lineTo(x + 30, y + 55); line(c, 2.5); }
        c.beginPath(); c.moveTo(e, y - 38); c.lineTo(b - 26, y - 34); c.quadraticCurveTo(w - 40, y - 4, w + 8, y - 12); c.quadraticCurveTo(w + 4, y + 12, w - 26, y + 13); c.lineTo(e, y + 13); c.closePath(); c.fillStyle = '#3f5f7a'; c.fill(); line(c); c.save(); c.clip(); for (let x = b + 26; x > e; x -= 20) { c.beginPath(); c.moveTo(x - 24, y - 40); c.quadraticCurveTo(x - 8, y - 8, x, y + 14); line(c, 3, '#2c4560'); } c.restore(); c.beginPath(); c.moveTo(e, y + 10); c.lineTo(w - 24, y + 10); line(c, 5, '#f0b040');
      } else {
        c.beginPath(); c.moveTo(e, y + 34); c.quadraticCurveTo(w * .4, y + 8, w - 12, y - 1); c.quadraticCurveTo(w * .4, y - 10, e, y - 4); c.closePath(); c.fillStyle = '#6a4434'; c.fill(); line(c);
        for (let i = 0; i < 9; i++) { const x = w - 14 - i * 36; if (x < e - 20) break; const r = 17 + hash(o.id + i) * 7, q = y - 4 + (i % 2 ? 6 : -5); c.beginPath(); for (let a = 0; a < 5; a++) c.arc(x + (a - 2) * r * .5, q - (a % 2 ? 6 : 0), r * .56, Math.PI, 0); c.closePath(); c.fillStyle = i % 2 ? '#2f7a5a' : '#3f9468'; c.fill(); line(c, 3.5); }
      }
      c.restore();
    }
    function rope(c, o, x0, x1, t) {
      const y = -o.y; c.beginPath(); c.moveTo(Math.min(0, x0), y - 28); c.lineTo(Math.max(W, x1), y - 28); line(c, 3, '#1c1030');
      const xs = o.xs.slice(); for (let i = 1; -i * 47 > x0 - 20; i++) xs.push(22 - i * 47, 398 + i * 47); for (const x of xs) { const s = Math.sin(t * 1.6 + x) * 2; c.beginPath(); c.moveTo(x, y - 28); c.lineTo(x + s, y - 14); line(c, 3); glow(c, x + s, y, 34, '#ff7a3a', .5); c.beginPath(); c.ellipse(x + s, y, 18, 15, 0, 0, TAU); c.fillStyle = '#d8202e'; c.fill(); line(c, 3.5); c.beginPath(); c.ellipse(x + s, y, 7, 15, 0, 0, TAU); line(c, 2, '#ff9a5a'); c.fillStyle = '#ffc93a'; c.fillRect(x + s - 7, y - 18, 14, 5); c.fillRect(x + s - 6, y + 13, 12, 4); c.beginPath(); c.moveTo(x + s, y + 17); c.lineTo(x + s, y + 25); line(c, 3, '#ffc93a'); }
    }
    function wind(c, o, x0, x1, t) {
      const y1 = -o.y, y0 = y1 - o.h, w = x1 - x0; c.fillStyle = 'rgba(200,235,255,.13)'; c.fillRect(x0, y0, w, o.h); c.lineCap = 'round';
      for (let i = 0; i < o.h / 26; i++) { const y = y0 + 14 + i * 26, sp = 230 + hash(i + o.id) * 120, q = ((hash(i * 3 + o.id) * w + t * sp) % (w + 160)) - 80, x = o.d > 0 ? x0 + q : x1 - q, L = 60 + hash(i) * 40; c.globalAlpha = .75; c.beginPath(); c.moveTo(x - o.d * L, y); c.quadraticCurveTo(x - o.d * L * .4, y - 9, x, y); if (i % 3 === 0) c.arc(x, y - 9, 9, Math.PI / 2, o.d > 0 ? -Math.PI : 0, o.d > 0); line(c, 3.5, '#eaf8ff'); } c.globalAlpha = 1;
    }
    function bird(c, x, y, d, t, big) {
      c.save(); c.translate(x, y); c.scale(d * (big || 1), big || 1); const f = Math.sin(t * 9 + x * .02);
      c.beginPath(); c.moveTo(2, -4); c.quadraticCurveTo(-10, -12 - f * 26, -20, -14 - f * 30); c.quadraticCurveTo(-18, -4, -12, 2); c.closePath(); c.fillStyle = big ? '#d8dcea' : '#8d7a6a'; c.fill(); line(c, 3.5);
      c.beginPath(); c.moveTo(-28, 2); c.quadraticCurveTo(-6, -13, 14, -5); c.lineTo(27, -12); c.quadraticCurveTo(37, -14, 36, -7); c.lineTo(44, -4); c.lineTo(34, -2); c.quadraticCurveTo(22, 2, 14, 7); c.quadraticCurveTo(-8, 14, -28, 2); c.fillStyle = big ? '#fff' : '#b8a48f'; c.fill(); line(c, 3.5);
      c.beginPath(); c.moveTo(35, -9); c.lineTo(45, -5); c.lineTo(35, -3); c.closePath(); c.fillStyle = '#f2a33a'; c.fill(); if (big) dot(c, 30, -13, 4, '#e3262e'); dot(c, 31, -8, 2, INK);
      c.beginPath(); c.moveTo(6, -3); c.quadraticCurveTo(-4, -14 - f * 26, -10, -18 - f * 32); c.quadraticCurveTo(-20, -6, -10, 3); c.closePath(); c.fillStyle = big ? '#fff' : '#a08c78'; c.fill(); line(c, 3.5); c.restore();
    }
    function cloud(c, o, t) {
      const x = o.x, y = -o.y; c.beginPath(); c.rect(x - o.w + 14, y, o.w * 2 - 28, o.rain); const g = c.createLinearGradient(0, y, 0, y + o.rain); g.addColorStop(0, 'rgba(150,200,240,.34)'); g.addColorStop(1, 'rgba(150,200,240,.05)'); c.fillStyle = g; c.fill();
      c.beginPath(); for (let i = 0; i < 22; i++) { const q = (hash(i + o.id) * o.rain + t * 330) % o.rain, a = x - o.w + 20 + hash(i * 4.4) * (o.w * 2 - 40); c.moveTo(a, y + q); c.lineTo(a - 3, y + Math.min(o.rain, q + 17)); } line(c, 3, 'rgba(200,232,255,.8)');
      puff(c, x, y, o.w * .55 + 4, INK); puff(c, x, y, o.w * .55, '#7486a3'); puff(c, x - 3, y - 8, o.w * .42, '#a9b8cf');
    }
    const FIRE = [['#ff5a5a', '#ffd84a'], ['#5ad1ff', '#fff'], ['#ff7ad1', '#ffd84a'], ['#8dff8a', '#fff6b0']];
    function burst(c, o, t) {
      const x = o.x, y = -o.y, [a, b] = FIRE[o.hue], q = Math.max(0, o.t); if (q < 2.3) {
        const near = q / 2.3; c.fillStyle = 'rgba(255,90,90,' + (.1 + near * .2) + ')'; c.beginPath(); c.arc(x, y, o.r, 0, TAU); c.fill(); c.setLineDash([12, 12]); line(c, 5, '#ff9a8a'); c.setLineDash([]); if (o.t >= 0) { c.beginPath(); c.arc(x, y, o.r * (1 - near) + 8, 0, TAU); line(c, 5, '#fff'); const ry = y + (1 - near) ** 2 * 420; for (let i = 0; i < 6; i++) dot(c, x + Math.sin(i * 9 + t * 30) * 3, ry + 16 + i * 11, 5 - i * .7, i % 2 ? '#ffd84a' : '#ff8a3a'); dot(c, x, ry, 9, a, 3); }
      } else { const k = (q - 2.3) / 1.1; if (k > 1) return; const r = o.r * (1 - (1 - k) ** 3) * 1.12; c.globalAlpha = 1 - k * k; glow(c, x, y, r * 1.5, a, .6); for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 14; i++) { const g = i / 14 * TAU + ring * .2, d = r * (1 - ring * .3); c.beginPath(); c.moveTo(x + Math.cos(g) * d * .72, y + Math.sin(g) * d * .72 + k * k * 18); c.lineTo(x + Math.cos(g) * d, y + Math.sin(g) * d + k * k * 26); line(c, 5 - k * 3, ring % 2 ? b : a); } c.globalAlpha = 1; }
    }
    function star(c, o, t) {
      if (o.t < 0) return; const x1 = o.d > 0 ? -60 : 480, x2 = o.d > 0 ? 480 : -60, y1 = -(o.y + 130), y2 = -(o.y - 130); if (o.t < 1.75) { c.globalAlpha = o.t < 1.15 ? .6 + .4 * Math.sin(t * 12) : .3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.setLineDash([4, 16]); line(c, 7, '#ffe27a'); c.setLineDash([]); c.globalAlpha = 1; }
      if (o.x < -100) return; const a = Math.atan2(y2 - y1, x2 - x1), y = -o.sy; c.save(); c.translate(o.x, y); c.rotate(a); const g = c.createLinearGradient(-150, 0, 0, 0); g.addColorStop(0, 'rgba(255,226,122,0)'); g.addColorStop(1, '#fff3b0'); c.fillStyle = g; c.beginPath(); c.moveTo(-150, 0); c.lineTo(0, -13); c.lineTo(0, 13); c.fill(); c.restore(); glow(c, o.x, y, 46, '#ffe27a'); star5(c, o.x, y, 19, t * 8);
    }
    function star5(c, x, y, r, a) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10, d = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } c.closePath(); c.fillStyle = '#ffd84a'; c.fill(); line(c, 3.5); }
    function breath(c, o, t) {
      const x = o.x, y = -o.y, g = c.createLinearGradient(0, y + 30, 0, y - 420); g.addColorStop(0, 'rgba(160,255,240,.55)'); g.addColorStop(1, 'rgba(160,255,240,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 34, y + 34); c.lineTo(x - 66, y - 420); c.lineTo(x + 66, y - 420); c.lineTo(x + 34, y + 34); c.fill(); for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 6) % 1, w = 32 + q * 26, yy = y + 30 - q * 330; c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(x - w, yy + 14); c.quadraticCurveTo(x, yy - 16, x + w, yy + 14); line(c, 5, '#eafffb'); } c.globalAlpha = 1;
      const dragon = plush('dragon', 'jump'); if (dragon) { c.save(); c.translate(x - 26, y + 78 + Math.sin(t * 2) * 4); c.rotate(-.75); c.drawImage(dragon, 8, 70, 232, 135, -86, -50, 172, 100); c.restore(); }
    }
    function spark(c, x, y, t, id) { const s = 1 + Math.sin(t * 6 + id) * .1; glow(c, x, y, 26 * s, '#ffb347', .85); c.save(); c.translate(x, y); c.scale(s, s); flame(c, 0, 9, 10); c.restore(); }
    function flame(c, x, y, r) { for (const [k, f] of [[1, '#ff7a1a'], [.62, '#ffe27a']]) { const q = r * k; c.beginPath(); c.moveTo(x, y - q * 2.3); c.bezierCurveTo(x + q * 1.5, y - q * .9, x + q, y + q * .15, x, y + q * .15); c.bezierCurveTo(x - q, y + q * .15, x - q * 1.5, y - q * .9, x, y - q * 2.3); c.fillStyle = f; c.fill(); } }
    function animal(c, a, x, y, s, flip) { const im = plush(look(SIM.ANIMALS[a]), 'idle'); if (!im) return; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); const k = s / 165; c.drawImage(im, 0, 0, 256, 256, -122 * k, -238 * k, 256 * k, 256 * k); c.restore(); }
    // a sky lantern: tall paper, open at the bottom, with a flame. lit goes from 0 to 1
    function lantern(c, x, y, s, wish, lit, tilt, t, han = true, halo = true) {
      const [ch, , , c1, c2] = WORDS.wishes[wish], fl = 1 + Math.sin(t * 13) * .03 + Math.sin(t * 7.3) * .03; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); if (halo) glow(c, 0, 6, 96 * (.55 + .45 * lit) * fl, '#ffa040', .25 + .5 * lit);
      const body = () => { c.beginPath(); c.moveTo(-19, 32); c.bezierCurveTo(-26, 12, -32, -4, -28, -20); c.bezierCurveTo(-24, -37, -10, -41, 0, -41); c.bezierCurveTo(10, -41, 24, -37, 28, -20); c.bezierCurveTo(32, -4, 26, 12, 19, 32); c.closePath(); };
      body(); c.fillStyle = c1; c.fill(); c.save(); c.clip(); const g = c.createRadialGradient(0, 24, 4, 0, 14, 62); g.addColorStop(0, '#fff3b8'); g.addColorStop(.45, c2); g.addColorStop(1, c1); c.globalAlpha = .18 + .82 * lit; c.fillStyle = g; c.fillRect(-40, -50, 80, 90); c.globalAlpha = .35; for (const q of [-13, 13]) { c.beginPath(); c.moveTo(q * .8, 34); c.quadraticCurveTo(q * 1.5, -8, q * .5, -42); line(c, 2.5, c1); } c.globalAlpha = 1; c.restore();
      if (han) { c.font = '34px "Ma Shan Zheng", "Kaiti SC", KaiTi, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(ch, 0, -8); }
      body(); line(c, 4); c.beginPath(); c.ellipse(0, 32, 19, 5, 0, 0, TAU); c.fillStyle = '#5a2a1a'; c.fill(); line(c, 3); if (lit > .01) flame(c, 0, 37, (5 + 7 * lit) * fl); c.restore();
    }
    function friend(c, a, x, y, t, s = 1) { const b = Math.sin(t * 2 + a) * 3; c.save(); c.translate(x, y + b); c.scale(s, s); c.beginPath(); c.moveTo(-9, -12); c.lineTo(-15, 14); c.moveTo(9, -12); c.lineTo(15, 14); line(c, 2.5); lantern(c, 0, -26, .5, a % 4, .8, Math.sin(t + a) * .06, t, false); c.beginPath(); c.moveTo(-22, 24); c.quadraticCurveTo(0, 46, 22, 24); c.closePath(); c.fillStyle = '#b5793f'; c.fill(); line(c, 3); animal(c, a, 0, 32, 46); c.beginPath(); c.moveTo(-23, 25); c.lineTo(23, 25); line(c, 5, '#7a4a24'); c.restore(); }
    function thing(c, o, S, t, x0, x1) {
      if (o.k === 'eave') eave(c, o, x0, x1); else if (o.k === 'wind') wind(c, o, x0, x1, t); else if (o.k === 'rope') rope(c, o, x0, x1, t); else if (o.k === 'geese') { for (const x of SIM.geeseAt(o, S.t)) bird(c, x, -o.y, o.d, t); } else if (o.k === 'crane') { const [x, y] = SIM.craneAt(o, S.t); bird(c, x, -y, Math.cos(S.t * o.s + o.o) > 0 ? 1 : -1, t * .6, 1.3); }
      else if (o.k === 'cloud') cloud(c, o, t); else if (o.k === 'burst') burst(c, o, t); else if (o.k === 'star') star(c, o, t); else if (o.k === 'dragon') breath(c, o, t);
      else if (o.k === 'spark') spark(c, o.x, -o.y, t, o.id); else if (o.k === 'friend') { c.beginPath(); c.arc(o.x, -o.y, 48 + Math.sin(t * 4) * 3, 0, TAU); c.setLineDash([8, 9]); line(c, 3, 'rgba(255,240,190,.85)'); c.setLineDash([]); friend(c, o.a, o.x, -o.y, t); }
    }
    function town(c, x0, x1, bottom, t) { // where the lantern sets off: the railway in the old street
      c.fillStyle = '#2c2140'; c.fillRect(x0, 12, x1 - x0, bottom); for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) { c.fillStyle = '#6a4a3a'; c.fillRect(x + 6, 20, 24, 40); } for (const y of [22, 50]) { c.fillStyle = '#b9bdd0'; c.fillRect(x0, y, x1 - x0, 6); }
      [0, 3, 6, 10].forEach((a, i) => animal(c, a, [70, 135, 285, 350][i], 16 + Math.abs(Math.sin(t * 5 + i)) * -5, 56, i > 1));
    }
    function gate(c, y, x0, x1, t) { // the palace gate at the top
      c.save(); c.translate(W / 2, -y); glow(c, 0, -60, 330, '#ffe08a', .7); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.beginPath(); c.rect(118, -100, 34, 190); c.fillStyle = '#c8202f'; c.fill(); line(c); c.fillStyle = '#ffc93a'; c.fillRect(120, -72, 30, 9); c.fillRect(120, 60, 30, 9); puff(c, 160, 100, 46, '#fff'); puff(c, 230, 116, 40, '#f4e6ff'); c.restore(); }
      for (const [w, h] of [[196, -100], [140, -158]]) { c.beginPath(); c.moveTo(-w, h - 10); c.quadraticCurveTo(-w + 34, h + 6, -w + 60, h - 40); c.lineTo(w - 60, h - 40); c.quadraticCurveTo(w - 34, h + 6, w, h - 10); c.quadraticCurveTo(w - 10, h + 14, w - 40, h + 14); c.lineTo(-w + 40, h + 14); c.quadraticCurveTo(-w + 10, h + 14, -w, h - 10); c.fillStyle = '#f0a81e'; c.fill(); line(c); c.beginPath(); c.moveTo(-w + 40, h + 9); c.lineTo(w - 40, h + 9); line(c, 5, '#c8202f'); }
      c.restore();
    }
    function flag(c, y, x0, x1, text) { c.globalAlpha = .85; c.beginPath(); c.moveTo(x0, -y); c.lineTo(x1, -y); c.setLineDash([14, 12]); line(c, 3, '#ffe27a'); c.setLineDash([]); c.globalAlpha = 1; c.font = '600 17px Fredoka, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.lineWidth = 5; c.strokeStyle = INK; c.strokeText(text, 10, -y - 5); c.fillStyle = '#ffe27a'; c.fillText(text, 10, -y - 5); }
    function icon(k) { const v = document.createElement('canvas'); v.width = v.height = 160; const c = v.getContext('2d'); c.scale(2, 2); lantern(c, 40, 42, .9, k, 1, 0, 0, true, false); return v.toDataURL(); }
    return { back, edge, thing, town, gate, flag, lantern, friend, dot, icon, line };
  })();

  let wish = 0, from = 0, words = ''; // kept while the site is open. words: a wish the player typed; it is never saved, and only goes into a link or a picture that they send
  const tidy = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\S*(?:https?:|www\.|\w\.\w{2,}\/)\S*/gi, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  // A lantern from a friend: #g-lanternsky!c=3&w=...
  function letter() { const m = /^#g-lanternsky!(.+)$/.exec(location.hash); if (!m) return null; const q = new URLSearchParams(m[1]), c = q.get('c'); return /^[0-7]$/.test(c || '') ? { c: +c, w: tidy(q.get('w')) } : null; }
  // The picture to send: the night sky over Pingxi, the lantern and the words
  function picture(cv, k, w) {
    cv.width = cv.height = 1080; const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 1080), q = WORDS.wishes[k]; g.addColorStop(0, '#141450'); g.addColorStop(1, '#8a4a86'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);
    for (let i = 0; i < 120; i++) { const x = (i * .618 % 1) * 1080, y = (i * .377 % 1) * 900; c.globalAlpha = .3 + i % 5 * .14; ART.dot(c, x, y, 1.5 + i % 3, '#fff6d6'); } c.globalAlpha = 1; ART.dot(c, 890, 170, 96, '#fff3cf');
    for (const [x, y, s, i] of [[130, 300, .9, 1], [940, 480, 1, 3], [180, 700, .7, 4], [880, 760, .8, 5], [300, 130, .6, 7]]) ART.lantern(c, x, y, s, i, 1, .06, 0, false); c.fillStyle = '#1c1448'; c.beginPath(); c.moveTo(0, 1000); c.quadraticCurveTo(270, 900, 540, 985); c.quadraticCurveTo(820, 1060, 1080, 930); c.lineTo(1080, 1080); c.lineTo(0, 1080); c.fill();
    ART.lantern(c, 540, w ? 360 : 450, w ? 6.4 : 8, k, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const put = (t, y, size, col) => { c.font = '700 ' + size + 'px Fredoka, Nunito, sans-serif'; c.lineWidth = 12; c.strokeStyle = '#1c1030'; c.strokeText(t, 540, y, 980); c.fillStyle = col; c.fillText(t, 540, y, 980); };
    if (w) { c.font = '700 58px Fredoka, Nunito, sans-serif'; const L = ['']; for (const x of /\s/.test(w) ? w.split(' ').map(x => x + ' ') : [...w]) { if (c.measureText(L[L.length - 1] + x).width > 900 && L[L.length - 1]) L.push(''); L[L.length - 1] += x; } L.slice(0, 3).forEach((t, i) => put(t.trim(), 745 + i * 70, 58, '#fff')); }
    put(L10N.T(q[1]), w ? 975 : 860, 42, '#ffe27a'); c.font = '600 26px Fredoka, sans-serif'; c.fillStyle = '#ffe9c0'; c.fillText(INVITE.SITE_URL.replace(/^https:\/\//, '').replace(/\/$/, ''), 540, 1040);
  }
  const relearn = new Set(); // help the player has asked to see again

  function sky(root) { // the frame, the buttons and the cards share their looks with The long run (.rr in css/style.css)
    root.innerHTML = '<div class="rr ls"><canvas class="rr-cv" tabindex="-1" role="img" aria-label="The sky. Slide your finger, move the mouse or press the left and right arrow keys to steer the lantern."></canvas>' +
      '<div class="rr-hud" hidden><div><b class="rr-far">0 m</b><span class="rr-best"></span></div><div class="rr-help"><div class="rr-luck" role="meter" aria-label="Flame" aria-valuemin="0" aria-valuemax="100"><i></i><span>Flame</span></div><div class="ls-pals"></div></div><button class="rr-pause" type="button" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button></div>' +
      '<p class="rr-toast" role="status" hidden></p><div class="ls-win" role="status" hidden></div><div class="rr-tip ls-tip" role="alert" hidden><p></p><button class="btn" type="button">Got it</button></div><div class="rr-card"></div></div>';
    const $ = s => root.querySelector(s), box = $('.rr'), cv = $('.rr-cv'), c = cv.getContext('2d', { alpha: false }), tip = $('.ls-tip'), okBtn = $('.ls-tip .btn'), toastEl = $('.rr-toast'), winEl = $('.ls-win'), cardEl = $('.rr-card'), luck = $('.rr-luck');
    const mine = () => data.lanternsky = data.lanternsky || {}, know = id => !!mine()['h-' + id] && !relearn.has(id), learn = id => { relearn.delete(id); mine()['h-' + id] = 1; M.keep(); }, bestOf = () => mine()['m-' + from] || 0;
    let S = null, mode = 'menu', now = 0, raf = 0, last = 0, w = 1, h = 1, Z = 1, ox = 0, line0 = 1, music = false; // menu, play, help, pause, over
    function size() { const a = box.clientWidth, b = box.clientHeight; if (!a || !b) return; w = a; h = b; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0); box.dataset.shape = h < 430 ? 'flat' : w <= h ? 'tall' : 'wide'; box.classList.toggle('short', h >= 430 && h < 540); Z = Math.min(w / W, Math.max(h < 430 ? .54 : .6, Math.min(h / 620, 1.9))); ox = (w - W * Z) / 2; line0 = h * (h > 500 ? .66 : .74); place(); spare(); draw(); }
    const tune = n => { music = true; AUDIO.play(SIM.MUSIC[n % 6]); }, hush = () => { if (music) AUDIO.stop(); music = false; };

    // ---- steering: the lantern floats after a finger or the mouse, or leans with the arrow keys
    let finger = null, keys = []; const touchy = matchMedia('(pointer:coarse)').matches, DIR = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
    const live = () => mode === 'play' || (mode === 'help' && help === 'steer'), aim = e => { S.want = Math.max(20, Math.min(W - 20, (e.clientX - cv.getBoundingClientRect().left - ox) / Z)); };
    const turn = () => { if (!S) return; S.key = keys.length ? DIR[keys[keys.length - 1]] : 0; if (S.key) S.want = null; }, letGo = () => { keys = []; finger = null; if (S) { S.key = 0; S.want = null; } };
    cv.addEventListener('pointerdown', e => { if (e.button || (mode !== 'play' && mode !== 'help')) return; e.preventDefault(); AUDIO.init(); if (mode === 'help' && help !== 'steer' && !resume()) return; if (finger !== null && e.pointerType === 'touch') return; finger = e.pointerId; try { cv.setPointerCapture(finger); } catch (x) {} aim(e); });
    cv.addEventListener('pointermove', e => { if (live() && (e.pointerId === finger || (e.pointerType === 'mouse' && !keys.length))) aim(e); });
    const lift = e => { if (e.pointerId === finger) { finger = null; if (S && e.pointerType !== 'mouse') S.want = null; } }; cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => { if (mode !== 'menu') e.preventDefault(); });
    const key = e => {
      if (A11Y.open || A11Y.quiet(e) || e.ctrlKey || e.metaKey || e.altKey || (mode !== 'play' && mode !== 'help')) return; const a = document.activeElement; if (a && a !== document.body && !box.contains(a) && a.matches('button,a,input,select,textarea,summary')) return;
      if (DIR[e.code]) { e.preventDefault(); if (e.repeat) return; keys = keys.filter(k => k !== e.code).concat(e.code); AUDIO.init(); if (mode === 'help' && help !== 'steer') resume(); turn(); } else if (e.code === 'KeyP' || e.key === 'Escape') { e.preventDefault(); pause(); }
    };
    const keyup = e => { if (keys.includes(e.code)) { keys = keys.filter(k => k !== e.code); turn(); } }, away = () => { if (document.hidden) pause(); letGo(); };

    // ---- help: the first time something new comes up, the sky waits
    let help = '', helpAt = 0, helpO = null, moved = 0, up = 0, clear0 = 0; // up: how far the picture has moved so that the help does not cover the lantern
    const spare = () => { clear0 = mode !== 'help' || box.dataset.shape === 'flat' ? 0 : Math.max(0, line0 - (tip.getBoundingClientRect().top - box.getBoundingClientRect().top - (help === 'steer' ? 104 : 54) * Z)); };
    function ask(id, o) { help = id; helpO = o; helpAt = performance.now(); moved = 0; mode = 'help'; const L = WORDS.lessons[id === 'steer' && !touchy ? 'keys' : id]; tip.querySelector('p').textContent = L[0]; okBtn.textContent = L[1]; tip.hidden = false; toastEl.hidden = true; okBtn.focus({ preventScroll: true }); AUDIO.fx('beep'); spare(); }
    function resume() { if (mode !== 'help' || performance.now() - helpAt < 400) return false; learn(help); mode = 'play'; clear0 = 0; tip.hidden = true; cv.focus({ preventScroll: true }); if (help === 'steer') { AUDIO.fx('go'); hello(); } return true; }
    okBtn.addEventListener('click', resume);

    // ---- sparks and paper that fly about, in the units of the sky
    let fx = [], shake = 0, hurt = 0, flash = 0, hist = [], leaving = [], tilt = 0, toastT = 0, winT = 0;
    const bit = (x, y, n, cols, v = 130) => { if (calm()) n = Math.ceil(n / 3); for (let i = 0; i < n && fx.length < 180; i++) { const a = Math.random() * 6.28, q = v * (.4 + Math.random() * .8); fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q + 40, t: 0, life: .5 + Math.random() * .4, r: 2.5 + Math.random() * 3.5, col: cols[i % cols.length] }); } };
    const toast = (t, s = 2.2) => { if (winT > 0) return; toastEl.textContent = t; toastEl.hidden = false; toastT = s; }, jolt = n => { shake = calm() ? 0 : n; };
    const hello = () => { const n = S.n; toast(WORDS.places[n % 6][0] + '. ' + (n < 6 ? WORDS.news[n] : n % 6 ? 'Everything is mixed up now!' : 'Higher than the palace!'), 2.8); };
    const pals = () => { $('.ls-pals').innerHTML = S.friends.map(a => '<img alt="' + name(a) + '" src="' + M.pic(look(SIM.ANIMALS[a])) + '">').join(''); };
    const GOLD = ['#ffd84a', '#fff3b0', '#ff9a2a'], EV = {
      lesson({ id, o }) { if (S.dead || know(id)) return; if (mode === 'help' || S.lift || winT > 0) { o.lesson = id; return; } ask(id, o); }, // busy: ask again in a moment
      spark(o) { AUDIO.fx('coin'); bit(o.x, o.y, 5, GOLD, 90); },
      friend(o) { AUDIO.fx('card'); bit(o.x, o.y, 14, GOLD, 150); pals(); toast('The ' + name(o.a) + ' is coming with you!'); },
      bump() { AUDIO.fx('bump'); jolt(9); hurt = 1; bit(S.x, S.y, 12, [WORDS.wishes[wish][3], '#fff', '#ffd84a'], 170); },
      wet() { AUDIO.fx('splash'); bit(S.x, S.y + 30, 8, ['#bfe4ff', '#fff'], 120); },
      fuse() { AUDIO.fx('wind'); }, bang() { AUDIO.fx('finish'); AUDIO.fx('rumble'); jolt(6); flash = calm() ? 0 : .3; }, streak() { AUDIO.fx('beep'); }, whoosh() { AUDIO.fx('sprint'); },
      dragon(o) { AUDIO.fx('wind'); AUDIO.fx('cheer'); bit(o.x, o.y, 18, ['#eafffb', '#a0fff0', '#ffd84a'], 220); toast('Whoosh! The Dragon lifts you up!'); },
      relight(a) { leaving.push({ a, x: S.x, y: S.y - 60, t: 0 }); AUDIO.fx('power'); bit(S.x, S.y - 20, 20, GOLD, 200); pals(); toast('The ' + name(a) + ' lit your flame again, and waves goodbye.', 2.8); },
      place(n) { tune(n); AUDIO.fx('go'); hello(); },
      gate() { tune(5); AUDIO.fx('finish'); AUDIO.fx('cheer'); for (let i = 0; i < 5; i++) bit(60 + i * 75, S.y + 100 + (i % 2) * 90, 20, [...GOLD, '#ff7ad1', '#5ad1ff'], 230); toastEl.hidden = true; winEl.innerHTML = '<b>Your wish reached the palace!</b><span>The Jade Emperor smiles at your wish for ' + WORDS.wishes[wish][2] + '. How much higher can it go?</span>'; winEl.hidden = false; winT = 4.2; },
      dead() { AUDIO.fx('wind'); mode = 'over'; pals(); const me = S; setTimeout(() => { if (S === me && mode === 'over' && box.isConnected) over(); }, 1500); }
    };
    const on = (k, d) => { if (EV[k]) EV[k](d); };

    // ---- one frame
    let acc = 0, shown = -1, bar = -1, cheered = false;
    function step(dt) {
      if (mode === 'help' && help === 'steer') { const v = S.key ? S.key * SIM.T.steer : S.want !== null ? Math.max(-250, Math.min(250, (S.want - S.x) * 4.2)) : 0, x = S.x; S.vx += (v - S.vx) * Math.min(1, dt * 6); S.x = Math.max(24, Math.min(W - 24, S.x + S.vx * dt)); moved += Math.abs(S.x - x); if (moved > 230) resume(); }
      if (mode === 'play' || mode === 'over') { acc = Math.min(acc + dt, .1); while (acc >= DT && (mode === 'play' || mode === 'over')) { acc -= DT; SIM.step(S, DT); } if (!hist.length || S.y - hist[0][0] > 5) { hist.unshift([S.y, S.x]); hist.length = Math.min(hist.length, 150); } }
      up += (clear0 - up) * Math.min(1, dt * 9); const m = SIM.metres(S); if (m !== shown && !S.dead) { shown = m; $('.rr-far').textContent = m + ' m'; if (mode === 'play' && !cheered && bestOf() && m > bestOf()) { cheered = true; toast('New best!'); AUDIO.fx('cheer'); } }
      const b = Math.ceil(S.flame); if (b !== bar) { bar = b; luck.firstChild.style.width = b + '%'; luck.classList.toggle('low', b < 28); luck.setAttribute('aria-valuenow', b); }
      if (mode !== 'help') { for (const f of fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 260 * dt; } fx = fx.filter(f => f.t < f.life); for (const f of leaving) { f.t += dt; f.y += 60 * dt; f.x += (f.x < W / 2 ? -1 : 1) * 70 * dt; } leaving = leaving.filter(f => f.t < 3); }
      if (toastT > 0 && (toastT -= dt) <= 0) toastEl.hidden = true; if (winT > 0 && (winT -= dt) <= 0) winEl.hidden = true;
      shake = Math.max(0, shake - dt * 24); hurt = Math.max(0, hurt - dt * 2); flash = Math.max(0, flash - dt * 1.4); tilt += (Math.max(-.4, Math.min(.4, (S.vx + S.wx * .8) / 620)) - tilt) * Math.min(1, dt * 7);
    }
    const past = y => { for (const q of hist) if (q[0] <= y) return q[1]; return hist.length ? hist[hist.length - 1][1] : S.x; };
    // where the lantern hangs beside the first card
    let home = { x: 0, y: 0, s: 1 }; function place() { if (mode !== 'menu') return; const a = box.getBoundingClientRect(), b = cardEl.getBoundingClientRect(), side = box.dataset.shape !== 'tall', room = side ? Math.min(b.left - a.left, h) : b.top - a.top; home = side ? { x: (b.left - a.left) / 2, y: h * .5, s: Math.max(.5, Math.min(2.4, room / 130 / Z)) } : { x: w / 2, y: room / 2 + 2, s: Math.max(.3, Math.min(1.8, (room - 14) / 88 / Z)) }; }
    function draw() {
      if (!S) return; const t = now, q = calm() ? 0 : t, atHome = mode === 'menu', cy = atHome ? home.y : line0 - up; let sx = 0, sy = 0; if (shake) { sx = Math.sin(t * 90) * shake; sy = Math.cos(t * 77) * shake * .6; }
      ART.back(c, w, h, S, Z, q); const x0 = -ox / Z, x1 = (w - ox) / Z, top = S.y + cy / Z, low = S.y - (h - cy) / Z; c.save(); c.translate(ox + sx, cy + sy); c.scale(Z, Z); c.translate(0, S.y);
      if (low < 20 && !atHome) ART.town(c, x0 - 20, x1 + 20, 900, q); if (Math.abs(S.y - SIM.GATE) < 1100) ART.gate(c, SIM.GATE + 20, x0, x1, q); if (!atHome) ART.edge(c, -top - 20, -low + 20, x0 - 20, x1 + 20, q);
      const best = bestOf(); if (best > 20 && !atHome) { const y = best * SIM.M; if (y < top + 40 && y > low - 20) ART.flag(c, y, Math.max(x0, 0), Math.min(x1, W), 'Your best: ' + best + ' m'); }
      const order = { wind: 0, dragon: 1, eave: 2, cloud: 3, rope: 4 }, see = S.things.filter(o => !o.gone && o.y - 260 < top && o.y + (o.h || 0) + 460 > low).sort((a, b) => (order[a.k] ?? 5) - (order[b.k] ?? 5)); if (!atHome) for (const o of see) ART.thing(c, o, S, q, x0 - 20, x1 + 20);
      S.friends.forEach((a, i) => { const y = S.y - 84 - i * 62; if (y > low - 60) ART.friend(c, a, past(y) + Math.sin(q * 1.3 + i) * 5, -y, q, .74); }); // friends float up behind, along the way you came
      for (const f of leaving) { c.globalAlpha = Math.max(0, 1 - f.t / 3); ART.friend(c, f.a, f.x, -f.y, q, .9); } c.globalAlpha = 1;
      if (S.lift) for (let i = 0; i < 9; i++) { const y = -S.y + ((i * 57 + q * 900) % 460) - 230, x = S.x + Math.sin(i * 7) * 70; c.globalAlpha = .7; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); ART.line(c, 4, '#eafffb'); c.globalAlpha = 1; }
      const blink = !calm() && S.safe > 0 && hurt > 0 && Math.sin(t * 34) > .3; if (!blink) ART.lantern(c, atHome ? (home.x - ox) / Z : S.x, -S.y + Math.sin(q * 2) * 2, atHome ? home.s : 1, wish, S.dead ? Math.max(0, .1 - (S.t - S.deadAt) * .1) : .12 + .88 * S.flame / 100, tilt + Math.sin(q * 1.7) * .035, q);
      if (S.lift || (S.safe > 1.4 && !hurt)) { c.beginPath(); c.arc(S.x, -S.y, 58, 0, 6.3); ART.line(c, 4, 'rgba(255,240,170,.75)'); }
      for (const f of fx) { c.globalAlpha = 1 - f.t / f.life; ART.dot(c, f.x, -f.y, f.r, f.col); } c.globalAlpha = 1;
      if (mode === 'help') { if (help === 'steer') { const x = W / 2 + Math.sin(t * 2.2) * 105, y = -S.y + 74; c.beginPath(); c.moveTo(W / 2 - 120, y); c.lineTo(W / 2 + 120, y); c.setLineDash([3, 14]); ART.line(c, 6, '#ffe27a'); c.setLineDash([]); ART.dot(c, x, y, 17, '#fff', 4); ART.dot(c, x, y, 8, '#ffc93a'); } else if (helpO) { const [px, py, pr] = ring(helpO), r = calm() ? 1 : 1 + Math.sin(t * 6) * .06; if (pr) { c.beginPath(); c.arc(px, -py, pr * r, 0, 6.3); ART.line(c, 7, '#ffe27a'); } } }
      c.restore(); if (S.flame < 28 && !S.dead && !atHome) { c.fillStyle = 'rgba(8,4,30,' + (28 - S.flame) / 28 * .38 + ')'; c.fillRect(0, 0, w, h); } if (flash) { c.fillStyle = 'rgba(255,240,200,' + flash + ')'; c.fillRect(0, 0, w, h); }
    }
    const gapOf = o => { let a = 0, b = 0, p = -10; for (const x of [...o.xs, W + 10]) { if (x - p > b) { b = x - p; a = (x + p) / 2; } p = x; } return a; };
    function ring(o) { return o.k === 'eave' ? [o.side < 0 ? o.w - 40 : W - o.w + 40, o.y, 70] : o.k === 'wind' ? [W / 2, o.y + 70, 80] : o.k === 'rope' ? [gapOf(o), o.y, 62] : o.k === 'geese' ? [W / 2, o.y, 150] : o.k === 'burst' ? [o.x, o.y, 112] : o.k === 'cloud' ? [o.x, o.y - 40, 130] : o.k === 'star' ? [0, 0, 0] : [o.x, o.y, o.k === 'spark' ? 34 : 66]; } // what the help is about: x, y, size
    function loop(ms) { raf = requestAnimationFrame(loop); const real = Math.min(.05, (ms - (last || ms)) / 1000); last = ms; if (A11Y.open || mode === 'pause') return; const dt = real * A11Y.speed(); now += dt; step(dt); draw(); }

    // ---- the cards: the first screen, a pause, and how high you got
    function card(html, wait) { cardEl.innerHTML = html; cardEl.hidden = false; cardEl.scrollTop = 0; toastEl.hidden = winEl.hidden = tip.hidden = true; toastT = winT = 0; if (!wait) return; const b = [...cardEl.querySelectorAll('button')]; b.forEach(x => { x.disabled = true; }); setTimeout(() => { if (!b[0] || !b[0].isConnected) return; b.forEach(x => { x.disabled = false; }); const a = document.activeElement; if (!a || a === document.body || root.contains(a)) b[0].focus({ preventScroll: true }); }, 450); } // so a last tap in the game cannot press a button here
    const tap = (s, f) => { const e = cardEl.querySelector(s); if (e) e.onclick = f; };
    function clear() { fx = []; hist = []; leaving = []; acc = up = clear0 = shake = hurt = flash = tilt = winT = toastT = 0; shown = bar = -1; cheered = false; letGo(); winEl.hidden = tip.hidden = toastEl.hidden = true; }
    function begin() { S = SIM.start((Math.random() * 1e9) | 0, from); clear(); SIM.on(on); mode = 'play'; box.classList.add('live'); cardEl.hidden = true; $('.rr-hud').hidden = false; cv.focus({ preventScroll: true }); pals(); $('.rr-best').textContent = bestOf() ? 'Best: ' + bestOf() + ' m' : ''; AUDIO.init(); tune(from); M.show(box); if (!know('steer')) ask('steer'); else { AUDIO.fx('go'); hello(); } }
    let back = 'play'; function pause() { if (mode !== 'play' && mode !== 'help') return; back = mode; mode = 'pause'; letGo(); hush(); const tipOn = !tip.hidden, winWas = winT;
      card('<h3>Paused</h3><p>Your wish is ' + SIM.metres(S) + ' m up.</p><p class="row"><button class="btn" data-go type="button">Keep floating</button><button class="btn ghost" data-menu type="button">Back to the start</button></p>', true);
      tap('[data-go]', () => { cardEl.hidden = true; mode = back; tip.hidden = !tipOn; winT = winWas; winEl.hidden = !(winT > 0); last = 0; (tipOn ? okBtn : cv).focus({ preventScroll: true }); tune(S.n); }); tap('[data-menu]', menu); }
    const reason = () => { let k = 'burn', v = 40; for (const q in S.lost) if (q !== 'burn' && S.lost[q] > v) { v = S.lost[q]; k = q; } return k; }; // what took the most flame. Burning is normal, so it only counts when nothing else did much
    function over() {
      const m = SIM.metres(S), b = bestOf(), nw = m > b, i = S.n % 6, n = S.met.length; hush(); box.classList.remove('live'); if (nw) { mine()['m-' + from] = m; mine().best = Math.max(mine().best || 0, m); M.keep(); } if (nw && b) M.hit('gong');
      card((nw && b ? M.bits(30) : '') + '<h3>' + (nw && b ? 'New best!' : S.gate ? 'Your wish reached the palace!' : 'Your wish for ' + WORDS.wishes[wish][2] + ' went up!') + '</h3><p class="rr-num">' + m + ' m</p>' + (b ? '<p>' + (nw ? 'Your old best was ' + b + ' m.' : 'Your best is ' + b + ' m.') + '</p>' : '') +
        (S.gate ? '<p>That is ' + (m - 600) + ' m above the palace.</p>' : '<ol class="rr-trail">' + WORDS.places.map((p, k) => '<li' + (k === i ? ' class="here" aria-current="step"' : k >= S.n0 && k < S.n ? ' class="done"' : '') + '>' + (k === i ? '<img alt="" src="' + ART.icon(wish) + '">' : '') + '<span>' + p[1] + '</span></li>').join('') + '</ol>') +
        '<p>' + (n > 11 ? 'All twelve friends came with you!' : n ? n + ' of 12 friends came with you.' : 'Friends wait along the way. Can you find one?') + '</p>' + (n ? '<div class="ls-came" aria-hidden="true">' + S.met.map(a => '<img alt="" src="' + M.pic(look(SIM.ANIMALS[a])) + '">').join('') + '</div>' : '') +
        '<p class="rr-why">' + WORDS.why[reason()] + '</p><p class="row"><button class="btn" data-go type="button">Fly again</button><button class="btn ghost" data-send type="button">Send your lantern</button><button class="btn ghost" data-menu type="button">Back to the start</button></p>', true);
      tap('[data-go]', begin); tap('[data-menu]', menu); tap('[data-send]', send);
    }
    let icons = [];
    // your own words, and a lantern to send to a friend or from a friend
    const plain = () => { hush(); mode = 'menu'; box.classList.remove('live'); };
    function write() {
      plain(); const q = WORDS.wishes[wish];
      card('<h3>Write your own wish</h3><img class="ls-big" alt="" src="' + ART.icon(wish) + '"><p>' + q[5] + ' is for ' + q[2] + '.</p><label class="ls-field"><span>Your wish</span><textarea rows="2" maxlength="60"></textarea></label><p class="small">We do not save your words. They only go where you send them.</p><p class="row"><button class="btn" data-go type="button">Put it on the lantern</button><button class="btn ghost" data-menu type="button">Back</button></p>');
      const t = cardEl.querySelector('textarea'), put = () => { words = tidy(t.value); menu(); }; t.value = words; t.focus({ preventScroll: true }); tap('[data-go]', put); tap('[data-menu]', menu); t.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); put(); } };
    }
    function send() {
      plain(); card('<h3>Send your lantern</h3><canvas class="ls-pic" role="img" aria-label="Your lantern in the night sky"></canvas>' + (words ? '<p data-l10n="off">“' + M.esc(words) + '”</p>' : '<p>You can write your own words on it first.</p>') + '<p class="row"><button class="btn" data-go type="button">Send it to a friend</button><button class="btn ghost" data-save type="button">Save the picture</button><button class="btn ghost" data-write type="button">' + (words ? 'Change your own words' : 'Write your own wish') + '</button><button class="btn ghost" data-menu type="button">Back to the start</button></p><p class="small" role="status"></p>');
      const cv2 = cardEl.querySelector('.ls-pic'), out = t => { const e = cardEl.querySelector('[role=status]'); if (e) e.textContent = t; }; picture(cv2, wish, words);
      const url = INVITE.SITE_URL + '#g-lanternsky!' + new URLSearchParams(Object.assign({ c: wish }, words ? { w: words } : {})), text = L10N.T('I sent a lantern up into the sky for you.');
      tap('[data-go]', async () => { const b = await INVITE.send.blob(cv2); if (!await INVITE.send.share(b, 'lantern.png', text, url)) INVITE.send.copy(text, url, out); }); tap('[data-save]', async () => INVITE.send.download(await INVITE.send.blob(cv2), 'lantern.png')); tap('[data-write]', () => write()); tap('[data-menu]', menu); cardEl.querySelector('[data-go]').focus({ preventScroll: true });
    }
    function arrive(l) {
      wish = l.c; plain(); const q = WORDS.wishes[l.c]; card('<h3>A lantern has come for you!</h3><img class="ls-big" alt="" src="' + ART.icon(l.c) + '">' + (l.w ? '<p class="ls-words" data-l10n="off">“' + M.esc(l.w) + '”</p>' : '') + '<p>' + q[5] + ' is for ' + q[2] + '.</p><p class="row"><button class="btn" data-go type="button">Send a wish back</button></p>');
      tap('[data-go]', () => { menu(); }); cardEl.querySelector('[data-go]').focus({ preventScroll: true });
    }
    function menu() {
      hush(); mode = 'menu'; box.classList.remove('live'); S = SIM.start(7, from); S.x = W / 2; if (from) S.y += 200; clear(); $('.rr-hud').hidden = true;
      const pick = (list, cur, at) => list.map((t, i) => '<button type="button" aria-pressed="' + (i === cur) + '" data-' + at + '="' + i + '">' + t + '</button>').join('');
      A11Y.hold(cardEl, () => card('<h3>How high can your wish go?</h3><p class="rr-from-t" id="ls-wish">What do you wish for?</p><div class="ls-wish" role="group" aria-labelledby="ls-wish">' + pick(WORDS.wishes.map((q, i) => (icons[i] ? '<img alt="" src="' + icons[i] + '">' : '') + '<span>' + q[1] + '</span>'), wish, 'w') + '</div><p class="ls-own"><button class="rr-link" data-write type="button">' + (words ? 'Change your own words' : 'Write your own wish') + '</button>' + (words ? ' <span data-l10n="off">“' + M.esc(words) + '”</span>' : '') + '</p><p class="rr-from-t" id="ls-from">Where do you want to start?</p><div class="rr-from" role="group" aria-labelledby="ls-from">' + pick(WORDS.places.map(p => p[1]), from, 'i') + '</div><p>New here: ' + WORDS.about[from] + '</p><p class="row"><button class="btn" data-go data-start type="button">Let it fly!</button></p>' + (know('steer') ? '<button class="rr-link" data-help type="button">Show the help again</button>' : '')), '[data-start]');
      for (const [at, set] of [['w', v => { wish = v; }], ['i', v => { from = v; }]]) cardEl.querySelectorAll('[data-' + at + ']').forEach(b => { b.onclick = () => { const v = +b.dataset[at]; set(v); menu(); const e = cardEl.querySelector('[data-' + at + '="' + v + '"]'); if (e) e.focus({ preventScroll: true }); }; });
      tap('[data-write]', write); tap('[data-go]', begin); tap('[data-help]', () => { for (const k in WORDS.lessons) relearn.add(k); const b = cardEl.querySelector('[data-help]'); b.textContent = 'The help will show next time.'; b.disabled = true; cardEl.querySelector('[data-start]').focus({ preventScroll: true }); }); place();
    }
    $('.rr-pause').addEventListener('click', () => pause());
    let turned = innerWidth > innerHeight; // a phone that is turned mid-game: bring the picture back into view
    const eye = new ResizeObserver(() => { size(); const t = innerWidth > innerHeight; if (t !== turned) { turned = t; if (mode !== 'menu') M.show(box); } }), eye2 = new ResizeObserver(place);
    document.addEventListener('keydown', key); document.addEventListener('keyup', keyup); addEventListener('blur', letGo); document.addEventListener('visibilitychange', away);
    for (const a of SIM.ANIMALS) ASSETS.sprite(look(a)); ASSETS.sprite('dragon', 'jump'); menu(); size(); let post = letter(); if (post) arrive(post); eye.observe(box); eye2.observe(cardEl); raf = requestAnimationFrame(loop);
    const paint = () => { if (!box.isConnected) return; icons = WORDS.wishes.map((_, i) => ART.icon(i)); if (post) { arrive(post); post = null; } else if (mode === 'menu' && cardEl.querySelector('[data-start]')) menu(); }; document.fonts.load('34px "Ma Shan Zheng"', WORDS.wishes.map(q => q[0]).join('')).then(paint, paint); // the brush characters first, then the small lanterns
    setTimeout(() => box.isConnected && M.show(box), 120); // straight to the game, so that the button is on the screen on a phone
    return { root, begin, pause, step, draw, get S() { return Object.assign(S, { over: mode === 'over' && !cardEl.hidden }); }, set S(v) { S = v; }, get mode() { return mode; }, get help() { return help; }, get n() { return now; },
      stop() { cancelAnimationFrame(raf); hush(); mode = 'menu'; SIM.on(() => {}); eye.disconnect(); eye2.disconnect(); document.removeEventListener('keydown', key); document.removeEventListener('keyup', keyup); removeEventListener('blur', letGo); document.removeEventListener('visibilitychange', away); } };
  }

  M.add({ id: 'lanternsky', group: 'more', name: 'Lantern sky', han: '放天灯', from: 'Sky lanterns at the Lantern Festival', pic: 'rabbit', unit: ' m',
    blurb: 'Choose a colour, write your own wish and guide your lantern up past rooftops, geese and fireworks. Then send it to a friend.',
    about: ['In Pingxi, in the hills near Taipei, people once hid in the mountains from bandits each winter. The story says sky lanterns told them when it was safe to come home.',
      'Today people write wishes on a sky lantern and let it go at the Lantern Festival, the first full moon of the new year.',
      'The colour of the paper is part of the wish. In Pingxi red is for health and peace, orange for love, green for everything going well, pink for joy, yellow for good fortune, blue for good work, white for a bright future and purple for school and exams. Lists differ a little from shop to shop.',
      'The flame warms the air inside. Warm air is lighter than cold air, so the lantern goes up, like a hot air balloon.',
      'Please do not try this at home. Real sky lanterns can start fires, and they hurt animals when they come down. Most places do not allow them. Pingxi is a special place that does.'],
    ours: 'The Jade Emperor held the Great Race, so we put his palace gate at the top. The friends, the sparks and the Dragon\u2019s breath are made up too.',
    src: [['GoFunIt: Releasing sky lanterns in Pingxi, with the colours (in Chinese)', 'https://gofunit.com/平溪放天燈/'], ['Cathay Pacific: The story of the Pingxi lantern festival', 'https://www.cathaypacific.com/cx/en_GB/inspiration/travel/story-pingxi-lantern-festival.html'], ['Wikipedia: Pingxi Sky Lantern Festival', 'https://en.wikipedia.org/wiki/Pingxi_Sky_Lantern_Festival'], ['US National Park Service: Sky lanterns and fire', 'https://www.nps.gov/articles/fire-prevention-52-sky-lanterns.htm'], ['Taipei Times: Sky lanterns, rules and wildlife (2016)', 'https://www.taipeitimes.com/News/feat/archives/2016/02/04/2003638775'], ['Shanghai government: The Lantern Festival', 'https://english.shanghai.gov.cn/en-KeyDatesAndCustoms/20260122/e6bf3e0801514c808f6b3d1545a88a3c.html']] }, sky);
})();
