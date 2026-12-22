// Draws the profile pictures and covers for the site's social media pages. Every page has the same gold ring, with an animal of its own.
// Run from the repo root: node tools/build-social-art.js [output folder]   Needs Playwright and Chrome.
const path = require('path'), { run, ROOT } = require('./page-art.js');
function paint({ TAU, make, animal, cloud, blossom }) {
  const out = {};
  // ---- profile pictures: shown as small circles, so one big face, nothing near the corners
  const avatar = (name, id, S, sky, o = {}) => {
    const [cv, c] = make(1024, 1024); c.fillStyle = '#b80e28'; c.fillRect(0, 0, 1024, 1024);
    const g = c.createRadialGradient(512, 420, 40, 512, 512, 500); sky.forEach((s, i) => g.addColorStop(i / (sky.length - 1), s)); c.fillStyle = g; c.beginPath(); c.arc(512, 512, 466, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(512, 512, 466, 0, TAU); c.clip(); c.fillStyle = 'rgba(120,8,28,.9)'; c.beginPath(); c.ellipse(512, 1010, 640, 230, 0, 0, TAU); c.fill(); const z = o.z || 1; animal(c, id, 512 + (o.x || 0), 862 + (o.y || 0), 800 * z, 'idle', o.f || 0, o.flip); c.restore();
    c.lineWidth = 52; c.strokeStyle = '#f4c434'; c.beginPath(); c.arc(512, 512, 474, 0, TAU); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#2a1712'; for (const r of [448, 500]) { c.beginPath(); c.arc(512, 512, r, 0, TAU); c.stroke(); }
    const [a, d] = make(S, S); d.imageSmoothingQuality = 'high'; d.drawImage(cv, 0, 0, S, S); out[name + '.png'] = a; };
  const WARM = ['#fff3cf', '#ffd98a', '#f7b04a'], TEAL = ['#e6fbf4', '#a9e2d6', '#58b3ae'], PINK = ['#fff1f4', '#ffd0db', '#f39ab3'], BLUE = ['#eef8ff', '#b9def6', '#6fb0df'], GREEN = ['#f6fbe0', '#cfe8a4', '#8cc06a'], RED = ['#f04a4c', '#cf1a30', '#9c0a22'];
  avatar('facebook-profile', 'goat', 1024, RED, { z: 1.62, x: -40, y: 175 }); avatar('youtube-profile', 'dragon', 800, TEAL, { z: 1.42, x: -95, y: 95 }); avatar('instagram-profile', 'rabbit', 1024, PINK, { z: 1.66, x: -50, y: 215 });
  avatar('google-profile', 'tiger', 1024, TEAL, { z: 1.55, x: -95, y: 165 });
  avatar('tiktok-profile', 'monkey', 1024, GREEN, { z: 1.72, x: -70, y: 200 }); avatar('threads-profile', 'cat', 1024, BLUE, { z: 1.62, x: -110, y: 175 }); avatar('x-profile', 'rooster', 1024, WARM, { z: 1.5, x: -30, y: 185 });

  // ---- covers: a real place from the game, animals running along the ground
  const place = (c, W, H, id, gy, sc, shift = 0) => { // gy: where the ground starts; sc: size of the backdrop
    const L = ART_GEN.renderBackdrop(id), w = 3840 * sc, h = 1080 * sc, top = gy - 810 * sc; c.fillStyle = ART_GEN.SKY[id][0]; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high';
    for (const n of ['sky', 'far', 'mid', 'near']) { if (!L[n]) continue; for (let x = -shift % w; x < W; x += w) c.drawImage(L[n], x, top, w, h); if (n === 'sky' && top > 0) { c.fillStyle = ART_GEN.SKY[id][0]; c.fillRect(0, 0, W, top + 1); } }
    const u = W / 1500; c.fillStyle = '#7a5130'; c.fillRect(0, gy, W, H - gy); c.fillStyle = '#6a4326'; c.fillRect(0, gy + 62 * u, W, H); c.fillStyle = '#8fbf4a'; c.fillRect(0, gy - 3 * u, W, 13 * u); c.fillStyle = '#2a1712'; c.fillRect(0, gy - 5 * u, W, 3 * u); c.fillStyle = 'rgba(42,23,18,.35)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse((i * 397 + 60) * u % W, gy + (28 + (i * 53) % 60) * u, 9 * u, 4 * u, 0, 0, TAU); c.fill(); } };
  const row = (c, list, gy, size) => list.forEach(([id, x, f = 0, k = 1, dy = 0]) => animal(c, id, x, gy + dy, size * k, 'run', f));
  const words = (c, x, y, s, lines, align = 'center') => { c.textAlign = align; c.lineJoin = 'round'; lines.forEach(([t, k, col, fam, dy]) => { c.font = fam.replace('$', s * k); c.lineWidth = s * k * .2; c.strokeStyle = '#7c081b'; c.strokeText(t, x, y + dy * s); c.fillStyle = col; c.fillText(t, x, y + dy * s); }); };
  const T = (sub, url = true) => [['The Great Race', 1, '#fffaf0', '700 $px Fredoka', 0], [sub, .36, '#ffe08a', '600 $px Fredoka', .62], ...(url ? [['greatzodiacrace.com', .33, '#fffaf0', '600 $px Fredoka', 1.12]] : [])];

  { // Facebook, twice 851 x 315. Phones cut off the sides: everything that matters is inside the middle 1120. The profile picture covers the bottom left on computers.
    const W = 1702, H = 630, [cv, c] = make(W, H), gy = 545; place(c, W, H, 'terraces', gy, .62, 300);
    row(c, [['ox', 140, 3], ['pig', 1580, 5, .95], ['dog', 480, 1], ['tiger', 700, 6], ['horse', 940, 3, 1.05], ['snake', 1130, 2, .9], ['monkey', 1290, 5, .95]], gy, 215); words(c, W / 2, 150, 118, T('A free zodiac story game')); out['facebook-cover.jpg'] = cv; }
  { // X, 1500 x 500, drawn at twice the size. The profile picture covers the bottom left; the top and bottom 60 can be cropped.
    const W = 3000, H = 1000, [cv, c] = make(W, H), gy = 830; place(c, W, H, 'mnSteppe', gy, 1.02, 500);
    row(c, [['camel', 1210, 2, 1.02], ['sheep', 1560, 3, .95], ['leopard', 1900, 6], ['hen', 2210, 1, .85], ['boar', 2490, 5, .95], ['elephant', 2810, 3, 1]], gy, 375); words(c, 1900, 330, 210, T('A free zodiac story game')); out['x-header.jpg'] = cv; }
  { // YouTube, 2560 x 1440. Only the middle 1546 x 423 shows everywhere; televisions show the lot.
    const W = 2560, H = 1440, [cv, c] = make(W, H), gy = 905; place(c, W, H, 'jpFuji', gy, 1.1, 260);
    // Below the race, only televisions see this: a meadow with animals from the other tellings
    { const g = c.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#9ccb58'); g.addColorStop(1, '#5f9a3a'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 1075); c.quadraticCurveTo(640, 1000, 1280, 1050); c.quadraticCurveTo(1900, 1100, W, 1030); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.strokeStyle = '#2a1712'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 1075); c.quadraticCurveTo(640, 1000, 1280, 1050); c.quadraticCurveTo(1900, 1100, W, 1030); c.stroke();
      for (let i = 0; i < 30; i++) blossom(c, (i * 487 + 90) % W, 1130 + (i * 71) % 280, 13 + i % 3 * 4, i); }
    [['elephant', 250, 2, 1.08], ['snail', 640, 1, .85], ['camel', 1010, 4, 1.08], ['cat', 1400, 1, .9], ['leopard', 1770, 6, 1], ['deer', 2130, 3, 1], ['hen', 2430, 1, .85]].forEach(([id, x, f, k]) => animal(c, id, x, 1375, 320 * k, 'run', f));
    blossom(c, 300, 270, 60, .3); blossom(c, 410, 190, 38, 1); blossom(c, 2230, 250, 58, .7); blossom(c, 2120, 170, 36, .1);
    const ids = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'], order = ids.slice().reverse(); order.forEach((id, i) => animal(c, id, 1280 + (i - 5.5) * 205, gy, 208 * ({ rat: .95, dragon: 1.02, horse: 1.02 }[id] || 1), 'run', (i * 3) % 8));
    words(c, 1280, 650, 92, [['The Great Race', 1, '#fffaf0', '700 $px Fredoka', 0], ['Zodiac stories from across Asia', .4, '#ffe08a', '600 $px Fredoka', .62]]); out['youtube-banner.jpg'] = cv; }
  return out;
}
if (require.main === module) run(paint, path.resolve(process.argv[2] || path.join(ROOT, 'docs', 'social-art'))).catch(e => { console.error(e); process.exit(1); });
