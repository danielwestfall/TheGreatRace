// Painted backdrops for the six regions. Canvas is 400 units tall; the path is at y = 300.
const SCENE = (() => {
  const GY = 300;
  const mix = PLUSH.mix;
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const SKY = {
    terraces: ['#fbe2b4', '#f2a27e'], bamboo: ['#eef3d8', '#b8d49c'], river: ['#d7e8ee', '#97c0d2'],
    peaks: ['#f3e8f4', '#f9cdb8'], wall: ['#e4ecf4', '#b7c8db'], palace: ['#ffd779', '#ee8448']
  };
  const GROUND = {
    terraces: ['#7fae4a', '#a5703f'], bamboo: ['#4f8a3a', '#6b4a2e'], river: ['#8c9a6a', '#7b6a55'],
    peaks: ['#8e8b84', '#6f6c66'], wall: ['#f4f7fb', '#9a8f84'], palace: ['#c8102e', '#8a0f22']
  };
  function sky(c, W, rid, nid, k) {
    const a = SKY[rid], b = SKY[nid] || a;
    const g = c.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, mix(a[0], b[0], k)); g.addColorStop(1, mix(a[1], b[1], k));
    c.fillStyle = g; c.fillRect(0, 0, W, 400);
  }
  // A ridge line built from a few sines, in world space scaled by the parallax factor.
  function ridge(c, camX, W, pf, base, amp, col, seed, sharp) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 400);
    for (let x = 0; x <= W + 10; x += 8) {
      const wx = camX * pf + x;
      let y = Math.sin(wx * .004 + seed) * .5 + Math.sin(wx * .011 + seed * 2) * .3 + Math.sin(wx * .023 + seed * 3) * .2;
      if (sharp) y = Math.pow(Math.abs(y), .6) * Math.sign(y) * 1.2;
      c.lineTo(x, base - amp * (y * .5 + .5));
    }
    c.lineTo(W, 400); c.closePath(); c.fill();
  }
  function mist(c, W, y, h, col) { const g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, y - h, W, h * 2); }
  function each(camX, W, pf, gap, fn) { // repeat an item every `gap` units of parallax space
    const s = camX * pf, i0 = Math.floor((s - 200) / gap), i1 = Math.ceil((s + W + 200) / gap);
    for (let i = i0; i <= i1; i++) fn(i * gap + hash(i) * gap * .6 - s, i);
  }
  function sun(c, W, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function cloud(c, x, y, s, col) { c.fillStyle = col; for (const [dx, dy, r] of [[0, 0, 20], [22, -8, 24], [46, 0, 18], [24, 6, 20]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); } }
  function pine(c, x, y, s, col) {
    c.strokeStyle = '#3d2c22'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6 * s, y - 20 * s, x + 4 * s, y - 34 * s); c.stroke();
    c.fillStyle = col; for (const [dx, dy, w] of [[-14, -22, 18], [10, -30, 16], [-2, -40, 14]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, w * s, 5 * s, -.1, 0, 7); c.fill(); }
  }
  function roof(c, x, y, w, h, col, wall) { // Chinese hall roof with upturned eaves
    if (wall) { c.fillStyle = wall; c.fillRect(x + w * .12, y, w * .76, h * 1.4); }
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .08, y - h * .1); c.quadraticCurveTo(x + w * .1, y, x + w * .2, y - h * .55); c.lineTo(x + w * .8, y - h * .55); c.quadraticCurveTo(x + w * .9, y, x + w * 1.08, y - h * .1); c.lineTo(x + w, y + h * .12); c.lineTo(x, y + h * .12); c.closePath(); c.fill();
  }
  function lantern(c, x, y, s, t) {
    const sw = Math.sin(t * 2 + x * .01) * .08; c.save(); c.translate(x, y); c.rotate(sw);
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -10 * s); c.lineTo(0, 0); c.stroke();
    const g = c.createRadialGradient(-3 * s, 6 * s, 1, 0, 9 * s, 12 * s); g.addColorStop(0, '#ff6a4a'); g.addColorStop(1, '#b30d1e');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 9 * s, 10 * s, 8 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#f4b630'; c.fillRect(-4 * s, 0, 8 * s, 2 * s); c.fillRect(-4 * s, 16 * s, 8 * s, 2 * s);
    c.strokeStyle = '#f4b630'; c.beginPath(); c.moveTo(0, 18 * s); c.lineTo(0, 26 * s); c.stroke(); c.restore();
  }
  const FAR = {
    terraces(c, camX, W, t) {
      sun(c, W, W * .72, 92, 34, 'rgba(255,240,200,.9)');
      ridge(c, camX, W, .06, 210, 90, 'rgba(150,140,170,.45)', 1);
      ridge(c, camX, W, .14, 240, 80, 'rgba(120,130,140,.55)', 4);
      mist(c, W, 230, 30, 'rgba(255,235,220,.7)');
      // terraced hillside: stacked curved paddies holding sky-coloured water
      const s = camX * .3;
      for (let row = 0; row < 7; row++) {
        const y = 250 + row * 9, amp = 14 - row;
        c.fillStyle = row % 2 ? '#8fb85a' : '#a9c97a'; c.beginPath(); c.moveTo(0, 400);
        for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y - amp * Math.sin((x + s) * .006 + row * .7));
        c.lineTo(W, 400); c.fill();
        c.strokeStyle = 'rgba(255,230,200,.7)'; c.lineWidth = 2.5; c.beginPath();
        for (let x = 0; x <= W + 8; x += 8) { const yy = y + 3 - amp * Math.sin((x + s) * .006 + row * .7); x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
        c.stroke();
      }
    },
    bamboo(c, camX, W, t) {
      ridge(c, camX, W, .06, 200, 100, 'rgba(120,150,120,.4)', 2);
      mist(c, W, 210, 40, 'rgba(240,248,230,.8)');
      each(camX, W, .35, 26, (x, i) => { c.strokeStyle = mix('#7aa860', '#a8c890', hash(i + 3)); c.lineWidth = 4; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 3, 60); c.stroke(); });
      each(camX, W, .6, 40, (x, i) => {
        c.strokeStyle = '#5f9a44'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 6, 0); c.stroke();
        c.strokeStyle = '#3f7030'; c.lineWidth = 2; for (let y = 40; y < 300; y += 46) { c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 10, y); c.stroke(); }
        c.fillStyle = '#6fae4e'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x + 14, 60 + k * 70 + hash(i) * 30, 14, 3.5, -.4, 0, 7); c.fill(); }
      });
    },
    river(c, camX, W, t) {
      ridge(c, camX, W, .05, 160, 110, 'rgba(110,130,140,.45)', 3, 1);
      ridge(c, camX, W, .12, 200, 150, 'rgba(80,105,100,.6)', 7, 1);
      mist(c, W, 220, 30, 'rgba(235,245,250,.75)');
      ridge(c, camX, W, .22, 250, 90, '#4f6e5a', 11, 1);
      each(camX, W, .22, 900, (x) => { // a junk boat with a red sail far away
        c.fillStyle = '#3b2a1e'; c.beginPath(); c.moveTo(x, 262); c.lineTo(x + 50, 262); c.lineTo(x + 42, 270); c.lineTo(x + 8, 270); c.fill();
        c.fillStyle = '#b8322a'; c.beginPath(); c.moveTo(x + 22, 260); c.lineTo(x + 24, 222); c.lineTo(x + 44, 232); c.lineTo(x + 40, 258); c.fill();
      });
      c.fillStyle = '#6f9fb5'; c.fillRect(0, 262, W, 40);
    },
    peaks(c, camX, W, t) {
      sun(c, W, W * .3, 80, 26, 'rgba(255,250,240,.9)');
      each(camX, W, .1, 120, (x, i) => { const h = 120 + hash(i) * 90; c.fillStyle = 'rgba(150,140,160,.45)'; c.beginPath(); c.roundRect(x, 300 - h, 34 + hash(i + 1) * 20, h + 100, 16); c.fill(); });
      mist(c, W, 230, 40, 'rgba(255,255,255,.8)');
      each(camX, W, .25, 150, (x, i) => { const h = 150 + hash(i + 9) * 80, w = 46 + hash(i + 2) * 24; c.fillStyle = '#7d7a86'; c.beginPath(); c.roundRect(x, 320 - h, w, h + 100, 20); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 6, 330 - h, 8, h); pine(c, x + w * .5, 322 - h, .9, '#2f5a3a'); });
      for (let i = 0; i < 6; i++) cloud(c, ((i * 170 - camX * .4) % (W + 300) + W + 300) % (W + 300) - 150, 300 + (i % 2) * 14, 1.4, 'rgba(255,255,255,.95)');
    },
    wall(c, camX, W, t) {
      ridge(c, camX, W, .06, 190, 100, '#a9b6c8', 5);
      ridge(c, camX, W, .06, 186, 100, 'rgba(255,255,255,.0)', 5);
      ridge(c, camX, W, .16, 240, 110, '#7e8ea2', 8);
      // the wall snaking over the ridge, with watchtowers
      const s = camX * .16; c.strokeStyle = '#c9b9a2'; c.lineWidth = 5; c.beginPath();
      const ry = x => { const wx = s + x; const y = Math.sin(wx * .004 + 8) * .5 + Math.sin(wx * .011 + 16) * .3 + Math.sin(wx * .023 + 24) * .2; return 240 - 110 * (y * .5 + .5) + 2; };
      for (let x = 0; x <= W; x += 6) x ? c.lineTo(x, ry(x)) : c.moveTo(x, ry(x)); c.stroke();
      each(camX, W, .16, 220, (x) => { if (x < -20 || x > W + 20) return; const y = ry(x); c.fillStyle = '#b9a88f'; c.fillRect(x - 7, y - 16, 14, 16); c.fillStyle = '#f4f7fb'; c.fillRect(x - 8, y - 18, 16, 3); });
      ridge(c, camX, W, .3, 280, 60, '#e9eef5', 12);
    },
    palace(c, camX, W, t) {
      sun(c, W, W * .6, 110, 46, 'rgba(255,240,190,.85)');
      for (let i = 0; i < 5; i++) cloud(c, ((i * 230 - camX * .08) % (W + 300) + W + 300) % (W + 300) - 150, 70 + (i % 3) * 30, 1.1, 'rgba(255,240,220,.6)');
      each(camX, W, .2, 160, (x, i) => roof(c, x, 240 - hash(i) * 20, 120, 26, '#d99a1e', '#a8202a'));
      mist(c, W, 262, 20, 'rgba(255,220,170,.6)');
      each(camX, W, .45, 230, (x, i) => roof(c, x, 250, 180, 34, '#e7a923', '#b3172a'));
    }
  };
  function far(c, camX, W, rid, t) { FAR[rid](c, camX, W, t); }
  // Decorations standing just behind the path, in world coordinates.
  function near(c, rid, x0, x1, t, seed, skip) {
    const gap = 260;
    for (let i = Math.floor(x0 / gap); i <= Math.ceil(x1 / gap); i++) {
      const x = i * gap + hash(i + seed) * 120, h = hash(i * 3 + seed);
      if (x < x0 || x > x1 || (skip && (skip(x - 30) || skip(x + 30)))) continue;
      if (rid === 'terraces' && h < .35) { // Hani mushroom house
        c.fillStyle = '#c9a77a'; c.fillRect(x - 16, GY - 24, 32, 24); c.fillStyle = '#6b4a2a'; c.fillRect(x - 4, GY - 14, 8, 14);
        c.fillStyle = '#b08a4a'; c.beginPath(); c.ellipse(x, GY - 28, 28, 18, 0, Math.PI, 0); c.fill(); c.fillStyle = '#d8b878'; c.beginPath(); c.ellipse(x, GY - 30, 22, 12, 0, Math.PI, 0); c.fill();
      } else if (rid === 'terraces' && h < .6) { c.fillStyle = '#e45a6a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + k * 6 - 15, GY - 4 - (k % 2) * 4, 3, 0, 7); c.fill(); } }
      if (rid === 'bamboo') {
        c.strokeStyle = '#4c8a36'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, GY); c.lineTo(x + 4, GY - 220); c.stroke();
        c.strokeStyle = '#2f6024'; c.lineWidth = 2; for (let y = GY - 40; y > GY - 220; y -= 44) { c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 9, y); c.stroke(); }
        if (h < .22) panda(c, x + 30, GY, t);
      }
      if (rid === 'river' && h < .3) { c.fillStyle = '#6a7a5a'; c.beginPath(); c.ellipse(x, GY, 22, 10, 0, Math.PI, 0); c.fill(); }
      if (rid === 'peaks' && h < .5) pine(c, x, GY, 1.2, '#2f5a3a');
      if (rid === 'wall') { // parapet with crenellations at the back of the walkway
        c.fillStyle = '#a99886'; c.fillRect(x - 130, GY - 30, 260, 30);
        for (let k = -130; k < 130; k += 26) { c.fillRect(x + k, GY - 42, 16, 12); c.fillStyle = '#f4f7fb'; c.fillRect(x + k - 1, GY - 44, 18, 3); c.fillStyle = '#a99886'; }
        if (h < .25) { c.fillStyle = '#9a8a78'; c.fillRect(x - 40, GY - 120, 80, 120); c.fillStyle = '#3b2a22'; c.beginPath(); c.roundRect(x - 14, GY - 46, 28, 46, [14, 14, 0, 0]); c.fill(); roof(c, x - 50, GY - 124, 100, 22, '#5a4a40'); c.fillStyle = '#f4f7fb'; c.fillRect(x - 52, GY - 140, 104, 5); }
      }
      if (rid === 'palace') { c.fillStyle = '#a8172a'; c.fillRect(x - 130, GY - 70, 260, 70); roof(c, x - 140, GY - 70, 280, 16, '#e7a923'); if (h < .6) lantern(c, x, GY - 52, 1.1, t); }
    }
  }
  function panda(c, x, y, t) {
    const e = (X, Y, rx, ry, f) => { c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, 7); c.fillStyle = f; c.fill(); };
    e(x, y - 14, 16, 14, '#f7f5f0'); e(x - 10, y - 4, 7, 6, '#222'); e(x + 10, y - 4, 7, 6, '#222');
    e(x, y - 34, 13, 12, '#f7f5f0'); e(x - 9, y - 44, 5, 5, '#222'); e(x + 9, y - 44, 5, 5, '#222');
    e(x - 5, y - 35, 3.5, 4.5, '#222'); e(x + 5, y - 35, 3.5, 4.5, '#222'); e(x, y - 29, 2.5, 2, '#222');
    const wave = Math.sin(t * 6) * .5; c.save(); c.translate(x + 14, y - 22); c.rotate(-1 + wave); e(0, -8, 5, 10, '#222'); c.restore();
  }
  function ground(c, rid, x0, x1, floating) {
    const [top, soil] = GROUND[rid];
    if (floating) { // granite peak top over the clouds
      c.fillStyle = '#8a8680'; c.beginPath(); c.roundRect(x0, GY, x1 - x0, 140, [10, 10, 30, 30]); c.fill();
      c.fillStyle = '#a7a39c'; c.fillRect(x0, GY, x1 - x0, 8); return;
    }
    c.fillStyle = soil; c.fillRect(x0, GY, x1 - x0, 110);
    if (rid === 'wall') { c.fillStyle = '#b4a593'; c.fillRect(x0, GY + 6, x1 - x0, 104); c.strokeStyle = 'rgba(80,60,50,.35)'; c.lineWidth = 1; for (let y = GY + 20; y < 400; y += 16) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } }
    if (rid === 'palace') { c.fillStyle = '#e8d7b5'; c.fillRect(x0, GY + 4, x1 - x0, 14); }
    c.fillStyle = top; c.fillRect(x0, GY - 2, x1 - x0, 8);
  }
  return { sky, far, near, ground, lantern, roof, cloud, GY, hash };
})();
