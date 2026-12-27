// Backdrops for the six regions, drawn as flat layered illustration: each layer is a flat shape,
// layers further away fade toward the sky colour, with lanterns, glows and a fine grain on top.
// The canvas is 400 units tall and the path is at y = 300. Everything behind the path is kept soft and
// light so the animals and obstacles (which have dark outlines) stand out in front of it.
const SCENE = (() => {
  const GY = 300;
  const mix = PLUSH.mix;
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const INK = '#2a1712', FG_INK = '#3d2118';
  // sky: top, horizon
  const SKY = {
    terraces: ['#f4ad86', '#fff0d2'], bamboo: ['#cfe4bd', '#f8f4dc'], river: ['#a9d3e0', '#ffe9cc'],
    peaks: ['#dcc6e6', '#ffe5d2'], wall: ['#bcd2ec', '#fbe9e6'], palace: ['#f39550', '#ffe6a6'],
    vnTerraces: ['#f2b98a', '#fff3d6'], vnVillage: ['#c6e2d4', '#fbf6dc'], vnRiver: ['#addad8', '#fff0d0'], vnHaGiang: ['#cfdcec', '#ffe6e0'], vnHoiAn: ['#f0956e', '#ffe2b0'], vnHue: ['#f0aa62', '#ffe9b8'],
    jpFuji: ['#f2c39a', '#fff4dc'], jpBamboo: ['#c9e4bc', '#f6f6e0'], jpRiver: ['#b8dae6', '#fff0dc'], jpAlps: ['#c9d8ee', '#fdeee6'], jpShirakawa: ['#c4d4ea', '#f8ece8'], jpHall: ['#f4ae66', '#ffeec0'],
    koJeju: ['#a9d4e6', '#fff2dc'], koBamboo: ['#c6e2c0', '#f6f6e0'], koHan: ['#b4d6e6', '#ffeedc'], koSeorak: ['#d0d4ea', '#ffe8dc'], koHanok: ['#f0b48a', '#fff0d6'], koPalace: ['#f2aa66', '#ffecc0'],
    kzSteppe: ['#f4a98a', '#ffe8c0'], kzCharyn: ['#b8d4ea', '#ffeedc'], kzIli: ['#a8d0e4', '#fff0d4'], kzTianshan: ['#bcd0ec', '#f6ecec'], kzAul: ['#a8d4ec', '#f6f4dc'], kzRidge: ['#e98a7a', '#ffd89a'],
    thPlains: ['#f6b07a', '#fff0cc'], thTeak: ['#cfe0b0', '#f8f2d8'], thRiver: ['#a8d6e6', '#fff0d0'], thDoi: ['#c8d8e8', '#f6f0e4'], thSukhothai: ['#f4a27a', '#ffe8c0'], thHall: ['#f4a860', '#ffeab0'],
    lnFields: ['#f2b88a', '#fff2d4'], lnMekong: ['#b0d4e2', '#fff0d8'], lnSuthep: ['#c4d8e8', '#f8f0e0'], lnCity: ['#f2a07a', '#ffe6c0'],
    boBarley: ['#8ec4ee', '#fdf2dc'], boRhodo: ['#c8dcc0', '#f8f2e0'], boRiver: ['#94c4ec', '#fbf0dc'], boPeaks: ['#9cc0ec', '#f4f0f4'], boVillage: ['#9ccaee', '#fcf2e0'], boPalace: ['#f4b070', '#ffeec8'],
    mnSteppe: ['#f4a98a', '#ffeccc'], mnGobi: ['#a8d0ec', '#fff0d8'], mnOrkhon: ['#a8d4ec', '#f6f4dc'], mnAltai: ['#bcd0ec', '#f6ecec'], mnCamp: ['#a8d4ec', '#f6f4dc'], mnHill: ['#e98a7a', '#ffd89a'],
    tmTerraces: ['#9ccaee', '#fdf2dc'], tmRiver: ['#a8d0e8', '#f8f0e0'], tmPeaks: ['#9cc0ec', '#f6f0ec'], tmVillage: ['#a8cce8', '#fbf0e0'], tmHall: ['#2a2a5a', '#e88a5a'],
    bdLumbini: ['#a8d4ec', '#fbf4dc'], bdSal: ['#c8e0b4', '#f8f4e0'], bdGanga: ['#f4b48a', '#fff0d0'], bdVulture: ['#c8d4e8', '#fbf0e0'], bdBodhgaya: ['#f4c08a', '#fff2d8'], bdKushi: ['#f6c080', '#fff4d8'],
    eraModernCity: ['#4a68c0', '#ffc8b8'], eraOldCity: ['#e2a874', '#fff0d2'], eraSong: ['#d8c592', '#fbf3da'], eraTangCity: ['#ee9a6a', '#ffe8c0'], eraShang: ['#a99cc0', '#ffdfb4'],
    cnLudi: ['#1c1a3e', '#5a4a86'], cnPillars: ['#a4cbe4', '#f6f2e4'], jpBeppu: ['#a8d0dc', '#fdeedd'], vnHaLong: ['#9ed4dc', '#fff0d2'], mnStorm: ['#4a4a78', '#c9b2bc'], cnDragonSea: ['#1d5c94', '#7fd0d8'],
    cnLantern: ['#2a2458', '#d86a6a'], cnHuashan: ['#9cc4ea', '#fbeee4'], cnHarbin: ['#34437f', '#f2c4d2'], cnDanxia: ['#8fc4e8', '#fff0dc'], cnMingsha: ['#f4a878', '#fff0cc'],
    daiFields: ['#a8d8e8', '#fbf6dc'], daiForest: ['#b8dcb0', '#f4f6e0'], daiTea: ['#c4dcd8', '#f6f4e8'], daiVillage: ['#f4b48a', '#fff0d4']
  };
  // ground: lip on top of the path, soil, soil stripe
  const GROUND = {
    terraces: ['#86bd4a', '#b98250', '#a26f43'], bamboo: ['#62a345', '#80593a', '#6c4a30'], river: ['#93ad5c', '#8f7257', '#7a604a'],
    peaks: ['#bdb6aa', '#948d83', '#7f786f'], wall: ['#fbfcff', '#b9a48e', '#a08b76'], palace: ['#f6e7bd', '#b8202e', '#951826'],
    vnTerraces: ['#a6c84a', '#a86f45', '#8f5c38'], vnVillage: ['#7cbc4c', '#8a6040', '#734f34'], vnRiver: ['#8fb65a', '#8a7058', '#76604b'], vnHaGiang: ['#b8b4ac', '#8e8a84', '#7a766f'], vnHoiAn: ['#ead9ac', '#b38b5c', '#9c774c'], vnHue: ['#f4e3b8', '#a8202c', '#8c1824'],
    jpFuji: ['#8cbf4a', '#8a6a48', '#765a3c'], jpBamboo: ['#7ab04c', '#7a5a3c', '#664a30'], jpRiver: ['#9cb85a', '#8a7058', '#76604b'], jpAlps: ['#c4beb4', '#958f86', '#807a72'], jpShirakawa: ['#fbfcff', '#9a8a7a', '#857565'], jpHall: ['#ece6d8', '#b8321e', '#962616'],
    koJeju: ['#8cbf4a', '#3e3a3a', '#2e2a2a'], koBamboo: ['#7ab04c', '#7a5a3c', '#664a30'], koHan: ['#9cb85a', '#8a7058', '#76604b'], koSeorak: ['#c8bfb4', '#9a8f84', '#857a70'], koHanok: ['#d8d0c0', '#9a8a78', '#857565'], koPalace: ['#ece4d0', '#2f7a5a', '#245f46'],
    kzSteppe: ['#d4bc5c', '#a8804e', '#916c40'], kzCharyn: ['#de9460', '#a8563a', '#8f4730'], kzIli: ['#cdbc7a', '#a88a5a', '#90744a'], kzTianshan: ['#fbfcff', '#8a8078', '#766c64'], kzAul: ['#8cbf4a', '#8a6a48', '#765a3c'], kzRidge: ['#dcc46a', '#9a6a3a', '#84582e'],
    thPlains: ['#9cc84a', '#9a6a40', '#845a36'], thTeak: ['#8aae4a', '#8a5e3a', '#744e30'], thRiver: ['#a8b85a', '#8f7257', '#7a604a'], thDoi: ['#7aac5a', '#806a54', '#6c5846'], thSukhothai: ['#d8c8a8', '#a8684a', '#90583c'], thHall: ['#f4e2b0', '#b8202e', '#951826'],
    lnFields: ['#9cc84a', '#9a6a40', '#845a36'], lnMekong: ['#b0b45a', '#8f7257', '#7a604a'], lnSuthep: ['#7aac5a', '#806a54', '#6c5846'], lnCity: ['#d8c4a0', '#9a5a3a', '#844a30'],
    boBarley: ['#d8b85a', '#9a7a52', '#846846'], boRhodo: ['#7aa84a', '#7a5a3c', '#664a30'], boRiver: ['#b8b07a', '#8f7a60', '#7a6650'], boPeaks: ['#d4ccc0', '#9a9086', '#857b72'], boVillage: ['#d8cbb4', '#9a8268', '#846e56'], boPalace: ['#f4ead8', '#8a2a2a', '#702020'],
    mnSteppe: ['#9cc84a', '#8a6a48', '#765a3c'], mnGobi: ['#e0a86a', '#b8683a', '#9a5430'], mnOrkhon: ['#8cbf4a', '#8a6a48', '#765a3c'], mnAltai: ['#fbfcff', '#8a8078', '#766c64'], mnCamp: ['#8cbf4a', '#8a6a48', '#765a3c'], mnHill: ['#a8c858', '#8a6a3a', '#74582e'],
    tmTerraces: ['#8cbf4a', '#9a6a40', '#845a36'], tmRiver: ['#9cb85a', '#8a7058', '#76604b'], tmPeaks: ['#b8b4ac', '#8e8a84', '#7a766f'], tmVillage: ['#b8b0a4', '#7a7068', '#665c56'], tmHall: ['#c8b898', '#6a4a30', '#583c26'],
    bdLumbini: ['#9cc84a', '#9a6a40', '#845a36'], bdSal: ['#7aac4a', '#7a5a3c', '#664a30'], bdGanga: ['#d8c898', '#a8805a', '#906c4a'], bdVulture: ['#c8b08a', '#9a7a5a', '#846648'], bdBodhgaya: ['#e0d0a8', '#a87850', '#906444'], bdKushi: ['#f4e8c8', '#c89a4a', '#a8803a'],
    eraModernCity: ['#cfd6de', '#5e6674', '#4e5562'], eraOldCity: ['#d6c8b4', '#8a7d74', '#756a62'], eraSong: ['#c8b888', '#a08660', '#8a7250'], eraTangCity: ['#e4d0a4', '#b28c5e', '#9a784e'], eraShang: ['#cdb47e', '#9c7648', '#86643c'],
    cnLudi: ['#a99cc4', '#5c5080', '#4c4270'], cnPillars: ['#9db866', '#a08c7c', '#8a786a'], jpBeppu: ['#d9cdb8', '#a08070', '#8a6c5e'], vnHaLong: ['#d8cf9a', '#9a8a6a', '#847658'], mnStorm: ['#7fa05a', '#7a6048', '#66503c'], cnDragonSea: ['#f2dfae', '#c9a878', '#b39264'],
    cnLantern: ['#c8b8b0', '#75606c', '#614e5c'], cnHuashan: ['#b4bc8c', '#a39c98', '#8a8380'], cnHarbin: ['#f4faff', '#7fa8cc', '#6892b8'], cnDanxia: ['#e8a05a', '#c8573a', '#a84430'], cnMingsha: ['#f2cd8c', '#d09a56', '#b98446'],
    daiFields: ['#9cc84a', '#9a6a40', '#845a36'], daiForest: ['#6aa84a', '#7a5a3c', '#664a30'], daiTea: ['#7aac4a', '#8a6a48', '#765a3c'], daiVillage: ['#d8c8a0', '#9a6a40', '#845a36']
  };

  function sky(c, W, rid, nid, k) {
    const a = SKY[rid] || SKY.terraces, b = SKY[nid] || a;
    const g = c.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, mix(a[0], b[0], k)); g.addColorStop(1, mix(a[1], b[1], k));
    c.fillStyle = g; c.fillRect(0, 0, W, 400);
  }
  const haze = (rid, col, d) => mix(col, SKY[rid][1], d); // fade a colour toward the horizon by depth 0..1

  // ---- shape helpers
  function ridgeY(wx, seed, sharp) {
    let y = Math.sin(wx * .004 + seed) * .5 + Math.sin(wx * .011 + seed * 2) * .3 + Math.sin(wx * .023 + seed * 3) * .2;
    if (sharp) y = Math.pow(Math.abs(y), .6) * Math.sign(y) * 1.2;
    return y * .5 + .5;
  }
  // A flat ridge with a light rim along its top edge.
  function ridge(c, camX, W, pf, base, amp, col, seed, sharp, rim) {
    const pts = [];
    for (let x = -8; x <= W + 16; x += 8) pts.push([x, base - amp * ridgeY(camX * pf + x, seed, sharp)]);
    c.fillStyle = col; c.beginPath(); c.moveTo(-8, 400); for (const [x, y] of pts) c.lineTo(x, y); c.lineTo(W + 16, 400); c.closePath(); c.fill();
    if (rim) { c.strokeStyle = rim; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y + 1.2) : c.moveTo(x, y + 1.2)); c.stroke(); }
    return x => base - amp * ridgeY(camX * pf + x, seed, sharp);
  }
  function each(camX, W, pf, gap, fn) { // repeat an item every `gap` units of parallax space
    const s = camX * pf, i0 = Math.floor((s - 260) / gap), i1 = Math.ceil((s + W + 260) / gap);
    for (let i = i0; i <= i1; i++) fn(i * gap + hash(i) * gap * .6 - s, i);
  }
  // A tall rounded limestone or granite peak with a shaded left face, like the Li River karst.
  function peak(c, x, base, w, h, col, shade, rim) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, base + 120);
    c.bezierCurveTo(x - w * .52, base - h * .45, x - w * .32, base - h, x, base - h);
    c.bezierCurveTo(x + w * .3, base - h, x + w * .52, base - h * .5, x + w / 2, base + 120); c.closePath(); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(x - w / 2, base + 120);
    c.bezierCurveTo(x - w * .52, base - h * .45, x - w * .32, base - h, x, base - h);
    c.bezierCurveTo(x - w * .16, base - h * .6, x - w * .12, base - h * .2, x - w * .05, base + 120); c.closePath(); c.fill();
    if (rim) { c.strokeStyle = rim; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * .02, base - h + 1); c.bezierCurveTo(x + w * .28, base - h + 1, x + w * .45, base - h * .55, x + w * .49, base - h * .2); c.stroke(); }
  }
  function sun(c, x, y, r, col, glow) {
    const g = c.createRadialGradient(x, y, r * .8, x, y, r * 4); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 4, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function cloud(c, x, y, s, col) { c.fillStyle = col; for (const [dx, dy, r] of [[0, 0, 20], [22, -8, 24], [46, 0, 18], [24, 6, 20]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); } }
  function fgCloudRow(c, f) {
    const puffs = [[0, 0, 20], [22, -8, 24], [46, 0, 18], [24, 6, 20]], s = 1.2;
    const all = [];
    for (let i = 0; i < 9; i++) {
      const bx = f - 120 + i * 50, by = GY + 10 + (i % 2) * 8;
      for (const [dx, dy, r] of puffs) all.push([bx + dx * s, by + dy * s, r * s]);
    }
    c.save();
    c.fillStyle = '#6b4736';
    for (const [px, py, pr] of all) { c.beginPath(); c.arc(px, py, pr + 1.7, 0, 7); c.fill(); }
    c.fillStyle = '#ede0ca';
    for (const [px, py, pr] of all) { c.beginPath(); c.arc(px, py + 1.2, pr, 0, 7); c.fill(); }
    c.fillStyle = '#fffdf8';
    for (const [px, py, pr] of all) { c.beginPath(); c.arc(px, py - .7, Math.max(1, pr - .7), 0, 7); c.fill(); }
    c.restore();
  }
  // Flat, stylised cloud: a scalloped top and a flat base, with a lighter top layer.
  function flatCloud(c, x, y, w, col, top) {
    const bumps = Math.max(3, Math.round(w / 26)), r = w / bumps / 1.6;
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y);
    for (let i = 0; i < bumps; i++) { const cx = x + r * .8 + i * (w - r * 1.6) / (bumps - 1); c.arc(cx, y - r * .3 - (i % 2 ? r * .35 : 0), r, Math.PI, 0); }
    c.lineTo(x + w, y); c.closePath(); c.fill();
    if (top) { c.fillStyle = top; c.beginPath(); c.ellipse(x + w * .45, y - r * 1.1, w * .28, r * .45, 0, 0, 7); c.fill(); }
  }
  // A sea of cloud: a long scalloped bank across the whole width.
  function cloudBank(c, camX, W, pf, y, col, r) {
    const s = camX * pf; c.fillStyle = col; c.beginPath(); c.moveTo(-10, 400); c.lineTo(-10, y);
    for (let x = -10 - ((s % (r * 2)) + r * 2) % (r * 2); x < W + r * 2; x += r * 1.6) { const k = Math.floor((x + s) / (r * 1.6)); c.arc(x + r, y - hash(k) * r * .5, r * (.8 + hash(k + 7) * .4), Math.PI, 0); }
    c.lineTo(W + 10, 400); c.closePath(); c.fill();
  }
  function pine(c, x, y, s, col) {
    c.strokeStyle = mix(col, '#2a1a12', .4); c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6 * s, y - 18 * s, x + 4 * s, y - 32 * s); c.stroke();
    c.fillStyle = col; for (const [dx, dy, w] of [[-16, -20, 18], [12, -28, 16], [-3, -38, 13]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, w * s, 4.5 * s, -.08, 0, 7); c.fill(); }
  }
  function roof(c, x, y, w, h, col, wall, fg) { // Chinese hall roof with upturned eaves
    if (wall) { c.fillStyle = wall; c.fillRect(x + w * .12, y, w * .76, h * 1.4); }
    if (!fg) {
      c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .08, y - h * .1); c.quadraticCurveTo(x + w * .1, y, x + w * .2, y - h * .55); c.lineTo(x + w * .8, y - h * .55); c.quadraticCurveTo(x + w * .9, y, x + w * 1.08, y - h * .1); c.lineTo(x + w, y + h * .12); c.lineTo(x, y + h * .12); c.closePath(); c.fill();
      return;
    }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // Dougong emerald-jade & lapis under-eave bracket shadow frieze so golden roofs separate cleanly from golden skies
    const bx = x + w * .05, bw = w * .9, bh = Math.max(4.5, h * .2);
    c.fillStyle = '#185845'; c.strokeStyle = FG_INK; c.lineWidth = 1.7;
    c.fillRect(bx, y + h * .1, bw, bh); c.strokeRect(bx, y + h * .1, bw, bh);
    c.fillStyle = '#1b3b7a';
    for (let gx = bx + 8; gx < bx + bw - 10; gx += 18) c.fillRect(gx, y + h * .1 + 1.2, 8, bh - 2.4);
    c.fillStyle = '#f2c234';
    for (let gx = bx + 4; gx < bx + bw - 4; gx += 18) c.fillRect(gx, y + h * .1 + 1, 2.4, bh - 2);
    // Dark warm-umber eave soffit underside
    c.fillStyle = '#562614';
    c.beginPath(); c.moveTo(x - w * .06, y - h * .04); c.lineTo(x + w * 1.06, y - h * .04); c.lineTo(x + w * .99, y + h * .13); c.lineTo(x + w * .01, y + h * .13); c.closePath(); c.fill(); c.stroke();
    // Glazed tile roof body with burnished amber-to-gold gradient
    const rg = c.createLinearGradient(0, y - h * .58, 0, y + h * .12);
    rg.addColorStop(0, mix(col, '#9c5206', .42));
    rg.addColorStop(.52, col);
    rg.addColorStop(.88, mix(col, '#ffe688', .36));
    rg.addColorStop(1, mix(col, '#7a3c06', .35));
    const path = () => {
      c.beginPath();
      c.moveTo(x - w * .08, y - h * .1);
      c.quadraticCurveTo(x + w * .1, y + h * .02, x + w * .2, y - h * .55);
      c.lineTo(x + w * .8, y - h * .55);
      c.quadraticCurveTo(x + w * .9, y + h * .02, x + w * 1.08, y - h * .1);
      c.lineTo(x + w, y + h * .1);
      c.lineTo(x, y + h * .1);
      c.closePath();
    };
    path(); c.fillStyle = rg; c.fill();
    // Subtle glazed tile ribs clipped to roof shape
    c.save(); path(); c.clip();
    c.strokeStyle = 'rgba(78,36,8,.28)'; c.lineWidth = 1.25;
    const ribs = Math.max(8, Math.round(w / 14));
    for (let i = 1; i < ribs; i++) {
      const f = i / ribs, tx = x + w * (.18 + f * .64), bx2 = x - w * .03 + w * 1.06 * f;
      c.beginPath(); c.moveTo(tx, y - h * .55); c.quadraticCurveTo((tx + bx2) * .5, y - h * .16, bx2, y + h * .12); c.stroke();
    }
    // Warm sunlit eave-drip lip highlight
    c.strokeStyle = 'rgba(255,246,196,.72)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(x - w * .04, y + h * .07); c.lineTo(x + w * 1.04, y + h * .07); c.stroke();
    c.restore();
    // Medium warm-dark architectural contour (lighter than 2.5px animal ink so animals pop in front)
    path(); c.strokeStyle = FG_INK; c.lineWidth = 1.9; c.stroke();
    // Sculpted dark bronze-umber main ridge bar + gold spine + upturned ridge finials (chiwen)
    const rx0 = x + w * .19, rx1 = x + w * .81, ry = y - h * .55;
    c.fillStyle = '#4a2818'; c.strokeStyle = FG_INK; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(rx0, ry - 4.2, rx1 - rx0, 5.2, 2); c.fill(); c.stroke();
    c.fillStyle = '#ffe078'; c.fillRect(rx0 + 3, ry - 3, Math.max(0, rx1 - rx0 - 6), 1.8);
    for (const [fx, dir] of [[rx0, -1], [rx1, 1]]) {
      c.fillStyle = mix(col, '#ffd862', .3); c.strokeStyle = FG_INK; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(fx, ry + 1); c.quadraticCurveTo(fx + dir * 7, ry - 2, fx + dir * 5, ry - 9.5); c.quadraticCurveTo(fx + dir * 1, ry - 6.5, fx - dir * 2, ry - 3); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }
  // A hall: walls with warm lit windows under a curved roof.
  function hall(c, x, y, w, h, roofCol, wallCol, lit) {
    c.fillStyle = wallCol; c.fillRect(x + w * .1, y - h, w * .8, h + 40);
    const n = Math.max(2, Math.round(w / 34));
    for (let i = 0; i < n; i++) { const wx = x + w * .16 + i * (w * .68) / n; c.fillStyle = lit; c.fillRect(wx + 3, y - h * .72, w * .68 / n - 8, h * .45); }
    roof(c, x, y - h - 2, w, Math.max(10, h * .45), roofCol);
  }
  function lantern(c, x, y, s, t, fg) {
    const sw = Math.sin(t * 2 + x * .01) * .08; c.save(); c.translate(x, y); c.rotate(sw);
    c.strokeStyle = fg ? FG_INK : '#5a3a1a'; c.lineWidth = fg ? 1.4 : 1; c.beginPath(); c.moveTo(0, -10 * s); c.lineTo(0, 0); c.stroke();
    const g = c.createRadialGradient(-3 * s, 6 * s, 1, 0, 9 * s, 12 * s); g.addColorStop(0, '#ff6a4a'); g.addColorStop(1, '#b30d1e');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 9 * s, 10 * s, 8 * s, 0, 0, 7); c.fill();
    if (fg) {
      c.strokeStyle = 'rgba(90,14,18,.45)'; c.lineWidth = 1;
      for (const rx of [4, 7.2]) { c.beginPath(); c.ellipse(0, 9 * s, rx * s, 7.8 * s, 0, 0, 7); c.stroke(); }
      c.strokeStyle = FG_INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 9 * s, 10 * s, 8 * s, 0, 0, 7); c.stroke();
    }
    c.fillStyle = '#f4b630'; c.fillRect(-4 * s, 0, 8 * s, 2.2 * s); c.fillRect(-4 * s, 15.8 * s, 8 * s, 2.2 * s);
    if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 1.2; c.strokeRect(-4 * s, 0, 8 * s, 2.2 * s); c.strokeRect(-4 * s, 15.8 * s, 8 * s, 2.2 * s); }
    c.strokeStyle = fg ? '#d89216' : '#f4b630'; c.lineWidth = fg ? 1.6 : 1; c.beginPath(); c.moveTo(0, 18 * s); c.lineTo(0, 26 * s); c.stroke(); c.restore();
  }
  // Strings of red lanterns hanging across the top of the sky, with a warm glow around each.
  function lanternString(c, camX, W, pf, y, t, s, sag) {
    const gap = 300, off = camX * pf;
    for (let i = Math.floor((off - gap) / gap); i <= Math.ceil((off + W + gap) / gap); i++) {
      const x0 = i * gap - off, x1 = x0 + gap, cy = y + sag;
      c.strokeStyle = 'rgba(90,50,30,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + gap / 2, cy + sag, x1, y); c.stroke();
      for (const f of [.2, .5, .8]) {
        const lx = x0 + gap * f, ly = (1 - f) * (1 - f) * y + 2 * (1 - f) * f * (cy + sag) + f * f * y;
        const g = c.createRadialGradient(lx, ly + 10 * s, 2, lx, ly + 10 * s, 30 * s); g.addColorStop(0, 'rgba(255,180,90,.45)'); g.addColorStop(1, 'rgba(255,180,90,0)');
        c.fillStyle = g; c.beginPath(); c.arc(lx, ly + 10 * s, 30 * s, 0, 7); c.fill();
        lantern(c, lx, ly + 8 * s, s * (f === .5 ? 1.15 : .9), t);
      }
    }
  }
  // Floating confetti and petals far behind the race.
  function confetti(c, camX, W, t, cols, n, alpha) {
    c.save(); c.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const sx = ((hash(i) * (W + 200) - camX * .12 + t * 8 * (1 + hash(i + 3))) % (W + 200) + W + 200) % (W + 200) - 100;
      const sy = (hash(i + 40) * 260 + t * 14 * (.5 + hash(i + 9))) % 260;
      c.save(); c.translate(sx, sy); c.rotate(t * (1 + hash(i + 5) * 2) + i); c.fillStyle = cols[i % cols.length]; c.fillRect(-2.5, -1.5, 5, 3); c.restore();
    }
    c.restore();
  }
  // Daytime fireworks: thin bright rays that bloom and fade.
  function fireworks(c, W, t) {
    for (let i = 0; i < 3; i++) {
      const T = (t * .35 + i / 3) % 1, x = W * (.2 + .3 * i) + Math.sin(i * 5.1 + Math.floor(t * .35 + i / 3) * 2.3) * 60, y = 70 + i * 22, R = 14 + T * 34;
      c.save(); c.globalAlpha = Math.max(0, 1 - T) * .75; c.strokeStyle = ['#ffffff', '#ffe08a', '#ff8a6a'][i]; c.lineWidth = 1.6; c.lineCap = 'round';
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.stroke(); }
      c.restore();
    }
  }
  function beams(c, W, col) { // soft diagonal light shafts
    c.fillStyle = col;
    for (const [x, w] of [[W * .12, 46], [W * .38, 30], [W * .62, 56], [W * .86, 26]]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - 150, 300); c.lineTo(x - 150, 300); c.closePath(); c.fill(); }
  }
  function mistBand(c, W, y, h, col) { const g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, y - h, W, h * 2); }
  // Fine grain, as in printed or vector-illustration art.
  let grainTile = null; const grainPats = new WeakMap();
  function grain(c, W) {
    if (!grainTile) { grainTile = document.createElement('canvas'); grainTile.width = grainTile.height = 96; const x = grainTile.getContext('2d'), d = x.createImageData(96, 96);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 16; }
      x.putImageData(d, 0, 0); }
    // The tile is made at the size of the screen's own pixels: a pattern that has to be stretched on every frame is many times slower.
    const m = c.getTransform(), d = Math.hypot(m.a, m.b), px = Math.max(8, Math.round(96 * d)); let g = grainPats.get(c);
    if (!g || g.px !== px) { const e = document.createElement('canvas'); e.width = e.height = px; e.getContext('2d').drawImage(grainTile, 0, 0, px, px); g = { px, pat: c.createPattern(e, 'repeat') }; grainPats.set(c, g); }
    c.save(); c.scale(1 / d, 1 / d); c.fillStyle = g.pat; c.fillRect(0, 0, W * d, GY * d); c.restore();
  }
  function panda(c, x, y, t, k = '#4a5048', w = '#f3f3ea', munch) {
    const e = (X, Y, rx, ry, f) => { c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, 7); c.fillStyle = f; c.fill(); };
    if (munch) { c.strokeStyle = '#6fa356'; c.lineWidth = 3; c.lineCap = 'round'; const a = Math.sin(t * 3) * .1; c.beginPath(); c.moveTo(x + 20, y - 4); c.lineTo(x + 6 + a * 20, y - 44); c.stroke(); c.fillStyle = '#7fb862'; c.beginPath(); c.ellipse(x + 5 + a * 20, y - 46, 8, 2.5, -.6, 0, 7); c.fill(); }
    e(x, y - 14, 16, 14, w); e(x - 10, y - 4, 7, 6, k); e(x + 10, y - 4, 7, 6, k);
    e(x, y - 34, 13, 12, w); e(x - 9, y - 44, 5, 5, k); e(x + 9, y - 44, 5, 5, k);
    e(x - 5, y - 35, 3.5, 4.5, k); e(x + 5, y - 35, 3.5, 4.5, k); e(x, y - 29, 2.5, 2, k);
    const wave = Math.sin(t * 6) * .5; c.save(); c.translate(x + 14, y - 22); c.rotate(-1 + wave); e(0, -8, 5, 10, k); c.restore();
  }
  function mushroomHouse(c, x, y, s, wall, thatch, lit) { // Hani house with a thatched mushroom roof
    c.fillStyle = wall; c.fillRect(x - 15 * s, y - 22 * s, 30 * s, 22 * s);
    c.fillStyle = lit; c.fillRect(x - 4 * s, y - 15 * s, 8 * s, 9 * s);
    c.fillStyle = thatch; c.beginPath(); c.moveTo(x - 27 * s, y - 20 * s); c.quadraticCurveTo(x - 24 * s, y - 46 * s, x, y - 48 * s); c.quadraticCurveTo(x + 24 * s, y - 46 * s, x + 27 * s, y - 20 * s); c.closePath(); c.fill();
  }

  // Pagoda: stacked storeys, each with upturned eaves, and a spire.
  function pagoda(c, x, base, s, roofCol, wallCol, tiers = 5) {
    let y = base, w = 40 * s;
    for (let i = 0; i < tiers; i++) {
      const h = (i ? 12 : 16) * s; c.fillStyle = wallCol; c.fillRect(x - w * .32, y - h, w * .64, h + 1);
      roof(c, x - w / 2, y - h - 2 * s, w, 8 * s, roofCol); y -= h + 5 * s; w *= .84;
    }
    c.strokeStyle = roofCol; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x, y + 4 * s); c.lineTo(x, y - 14 * s); c.stroke();
    c.fillStyle = roofCol; c.beginPath(); c.arc(x, y - 4 * s, 2.6 * s, 0, 7); c.fill();
  }
  // Pavilion (ting): a little open hut on posts with a double roof.
  function pavilion(c, x, base, s, roofCol, postCol) {
    c.fillStyle = postCol; for (const dx of [-14, -5, 5, 14]) c.fillRect(x + dx * s - 1.5 * s, base - 22 * s, 3 * s, 22 * s);
    c.fillRect(x - 20 * s, base - 2 * s, 40 * s, 3 * s);
    roof(c, x - 22 * s, base - 24 * s, 44 * s, 9 * s, roofCol); roof(c, x - 14 * s, base - 33 * s, 28 * s, 7 * s, roofCol);
    c.fillStyle = roofCol; c.beginPath(); c.arc(x, base - 38 * s, 2.4 * s, 0, 7); c.fill();
  }
  // Paifang: a ceremonial gateway arch with three roofs.
  function paifang(c, x, base, s, roofCol, postCol, beam) {
    c.fillStyle = postCol; for (const dx of [-30, -11, 11, 30]) c.fillRect(x + dx * s - 2.5 * s, base - 46 * s, 5 * s, 46 * s);
    c.fillStyle = beam; c.fillRect(x - 34 * s, base - 40 * s, 68 * s, 6 * s); c.fillRect(x - 14 * s, base - 52 * s, 28 * s, 10 * s);
    roof(c, x - 40 * s, base - 46 * s, 22 * s, 6 * s, roofCol); roof(c, x + 18 * s, base - 46 * s, 22 * s, 6 * s, roofCol); roof(c, x - 20 * s, base - 56 * s, 40 * s, 8 * s, roofCol);
  }
  // Stilt house (diaojiaolou) on posts over a river bank.
  function stiltHouse(c, x, base, s, roofCol, wallCol, postCol, lit) {
    c.fillStyle = postCol; for (const dx of [-16, -4, 8, 18]) c.fillRect(x + dx * s, base - 14 * s, 2.2 * s, 14 * s);
    c.fillStyle = wallCol; c.fillRect(x - 20 * s, base - 34 * s, 42 * s, 20 * s);
    c.fillStyle = lit; c.fillRect(x - 13 * s, base - 28 * s, 7 * s, 7 * s); c.fillRect(x + 4 * s, base - 28 * s, 7 * s, 7 * s);
    roof(c, x - 24 * s, base - 36 * s, 50 * s, 10 * s, roofCol);
  }
  function archBridge(c, x, base, s, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 60 * s, base); c.quadraticCurveTo(x, base - 34 * s, x + 60 * s, base); c.lineTo(x + 60 * s, base + 4 * s);
    c.lineTo(x + 26 * s, base + 4 * s); c.arc(x, base + 4 * s, 26 * s, 0, Math.PI, true); c.lineTo(x - 60 * s, base + 4 * s); c.closePath(); c.fill();
  }

  // ---- Vietnam helpers
  function blossomTree(c, x, base, s, trunk, bloom) { // peach (đào) or apricot (mai) blossom tree, the flowers of Tết
    c.strokeStyle = trunk; c.lineCap = 'round'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x - 6 * s, base - 20 * s, x + 2 * s, base - 34 * s); c.stroke();
    c.lineWidth = 2 * s; for (const [a, b] of [[-16, -40], [14, -44], [-4, -52]]) { c.beginPath(); c.moveTo(x + 2 * s, base - 30 * s); c.lineTo(x + a * s, base + b * s); c.stroke(); }
    c.fillStyle = bloom; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 6 + (i % 5) * 3.2; c.beginPath(); c.arc(x + Math.cos(a) * r * s, base - 42 * s + Math.sin(a) * r * .7 * s, 3.4 * s, 0, 7); c.fill(); }
  }
  function woodHouse(c, x, base, s, wall, roof) { // highland house with plank walls and a shingle roof
    c.fillStyle = wall; c.fillRect(x - 18 * s, base - 18 * s, 36 * s, 18 * s);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 24 * s, base - 16 * s); c.lineTo(x, base - 34 * s); c.lineTo(x + 24 * s, base - 16 * s); c.closePath(); c.fill();
  }
  function bambooClump(c, x, base, s, col) { // the arching bamboo hedges around a northern village
    c.strokeStyle = col; c.lineCap = 'round';
    for (let i = -4; i <= 4; i++) { c.lineWidth = 2.6 * s; c.beginPath(); c.moveTo(x + i * 3 * s, base); c.quadraticCurveTo(x + i * 6 * s, base - 50 * s, x + i * 14 * s, base - (88 - Math.abs(i) * 7) * s); c.stroke(); }
    c.fillStyle = col; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(x + i * 14 * s, base - (86 - Math.abs(i) * 7) * s, 12 * s, 5 * s, i * .12, 0, 7); c.fill(); }
  }
  function banana(c, x, base, s, col) { c.strokeStyle = col; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x + 2 * s, base - 40 * s); c.stroke(); c.fillStyle = col; for (const a of [-1, -.4, .3, 1]) { c.beginPath(); c.ellipse(x + 2 * s + Math.cos(a - 1.57) * 0 + a * 14 * s, base - 46 * s + Math.abs(a) * 6 * s, 16 * s, 5 * s, a * .5, 0, 7); c.fill(); } }
  function dinh(c, x, base, s, roof, wall) { // đình: a village communal house with a long, curved roof
    c.fillStyle = wall; c.fillRect(x - 40 * s, base - 16 * s, 80 * s, 16 * s);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 58 * s, base - 22 * s); c.quadraticCurveTo(x - 50 * s, base - 14 * s, x - 42 * s, base - 30 * s); c.lineTo(x + 42 * s, base - 30 * s); c.quadraticCurveTo(x + 50 * s, base - 14 * s, x + 58 * s, base - 22 * s); c.lineTo(x + 46 * s, base - 14 * s); c.lineTo(x - 46 * s, base - 14 * s); c.closePath(); c.fill();
    c.fillRect(x - 42 * s, base - 34 * s, 84 * s, 5 * s);
  }
  function lotus(c, x, y, s) { c.fillStyle = '#5f9e4a'; c.beginPath(); c.ellipse(x, y, 12 * s, 3.5 * s, 0, 0, 7); c.fill(); c.fillStyle = '#f4a0b8'; for (const a of [-.5, 0, .5]) { c.beginPath(); c.ellipse(x + a * 6 * s, y - 6 * s, 3 * s, 6 * s, a, 0, 7); c.fill(); } }
  function rowBoat(c, x, y, s, wood, hat) { // a small sampan with a rower in a conical hat (nón lá)
    c.fillStyle = wood; c.beginPath(); c.moveTo(x - 26 * s, y); c.quadraticCurveTo(x, y + 8 * s, x + 26 * s, y); c.lineTo(x + 20 * s, y + 4 * s); c.lineTo(x - 20 * s, y + 4 * s); c.closePath(); c.fill();
    c.fillStyle = '#4a5a8a'; c.fillRect(x - 2 * s, y - 12 * s, 4 * s, 12 * s);
    c.fillStyle = hat; c.beginPath(); c.moveTo(x - 9 * s, y - 12 * s); c.lineTo(x, y - 19 * s); c.lineTo(x + 9 * s, y - 12 * s); c.closePath(); c.fill();
  }
  function shophouse(c, x, base, s, wall, roof, wood) { // Hội An: yellow walls, dark tiled roof, wooden shutters
    c.fillStyle = wall; c.fillRect(x - 30 * s, base - 46 * s, 60 * s, 46 * s);
    c.fillStyle = wood; c.fillRect(x - 22 * s, base - 22 * s, 16 * s, 22 * s); c.fillRect(x + 4 * s, base - 22 * s, 16 * s, 22 * s); c.fillRect(x - 28 * s, base - 30 * s, 56 * s, 3 * s);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 36 * s, base - 44 * s); c.lineTo(x, base - 60 * s); c.lineTo(x + 36 * s, base - 44 * s); c.closePath(); c.fill();
  }
  function silkLanterns(c, camX, W, pf, y, t) { // strings of many-coloured Hội An silk lanterns
    const cols = ['#e8413a', '#f2b822', '#8a4ad8', '#2a9ad8', '#e86aa8', '#3ab86a'], gap = 46, off = camX * pf;
    c.strokeStyle = 'rgba(80,40,20,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 10) c.lineTo(x, y + Math.sin((x + off) * .012) * 8); c.stroke();
    for (let i = Math.floor(off / gap) - 1; i < (off + W) / gap + 1; i++) {
      const x = i * gap - off, yy = y + Math.sin((x + off) * .012) * 8 + 4, col = cols[((i % 6) + 6) % 6];
      const g = c.createRadialGradient(x, yy + 9, 2, x, yy + 9, 22); g.addColorStop(0, col + '66'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, yy + 9, 22, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(x, yy + 9, 7, 9, Math.sin(t * 2 + i) * .06, 0, 7); c.fill(); c.fillStyle = '#5a3a1a'; c.fillRect(x - 3, yy, 6, 2); c.fillRect(x - 3, yy + 17, 6, 2);
    }
  }
  function coveredBridge(c, x, base, s, wall, roofCol) { // Hội An's Japanese Covered Bridge
    c.fillStyle = wall; c.beginPath(); c.moveTo(x - 50 * s, base); c.quadraticCurveTo(x, base - 22 * s, x + 50 * s, base); c.lineTo(x + 50 * s, base - 16 * s); c.lineTo(x - 50 * s, base - 16 * s); c.closePath(); c.fill();
    roof(c, x - 56 * s, base - 34 * s, 112 * s, 14 * s, roofCol);
  }
  function meridianGate(c, x, base, s, stone, roofCol, post, lit) { // Huế's Ngọ Môn: a stone base with gates and a two-roofed pavilion on top
    c.fillStyle = stone; c.fillRect(x - 90 * s, base - 46 * s, 180 * s, 46 * s);
    c.fillStyle = '#4a2a1a'; for (const dx of [-54, -20, 20, 54]) { c.beginPath(); c.roundRect(x + dx * s - 8 * s, base - 26 * s, 16 * s, 26 * s, [8 * s, 8 * s, 0, 0]); c.fill(); }
    c.fillStyle = post; for (let i = -6; i <= 6; i++) c.fillRect(x + i * 11 * s - 1.5 * s, base - 66 * s, 3 * s, 20 * s);
    roof(c, x - 80 * s, base - 70 * s, 160 * s, 14 * s, roofCol); roof(c, x - 56 * s, base - 88 * s, 112 * s, 12 * s, roofCol);
    c.fillStyle = lit; c.fillRect(x - 70 * s, base - 62 * s, 140 * s, 6 * s);
  }

  // ---- the six backdrops
  const FAR = {
    terraces(c, camX, W, t) {
      const H = (col, d) => haze('terraces', col, d);
      sun(c, W * .7, 150, 30, '#fff6dc', 'rgba(255,232,180,.75)');
      ridge(c, camX, W, .04, 205, 85, H('#c98aa0', .55), 1, false, H('#ffd9c8', .3));
      ridge(c, camX, W, .09, 232, 80, H('#a87a9c', .4), 4, false, H('#f8c8c0', .3));
      each(camX, W, .09, 700, (x, i) => { if (hash(i + 1) < .7) pagoda(c, x, 226 - hash(i) * 20, .9, H('#8a5a6a', .45), H('#b98080', .45)); });
      mistBand(c, W, 236, 24, 'rgba(255,240,225,.8)');
      // terraced hillside: stacked curved paddies holding sky-coloured water
      const s = camX * .22;
      for (let row = 0; row < 6; row++) {
        const y = 246 + row * 9, amp = 13 - row;
        c.fillStyle = H(row % 2 ? '#8fbe5a' : '#a9cf78', .42 - row * .04); c.beginPath(); c.moveTo(0, 400);
        for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y - amp * Math.sin((x + s) * .006 + row * .7));
        c.lineTo(W, 400); c.fill();
        c.strokeStyle = 'rgba(255,240,215,.85)'; c.lineWidth = 2; c.beginPath();
        for (let x = 0; x <= W + 8; x += 8) { const yy = y + 3 - amp * Math.sin((x + s) * .006 + row * .7); x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
        c.stroke();
      }
      each(camX, W, .3, 150, (x, i) => { if (hash(i + 4) < .7) mushroomHouse(c, x, 276 - hash(i) * 14, .8 + hash(i + 2) * .2, H('#c49a74', .3), H('#9b7346', .25), '#ffd27a'); });
      each(camX, W, .3, 900, (x, i) => paifang(c, x, 288, .9, H('#7a3a2a', .25), H('#b8323a', .25), H('#e2a24a', .25)));
      lanternString(c, camX, W, .18, 34, t, .9, 12);
      confetti(c, camX, W, t, ['#e8414a', '#f2b822', '#ff9fb0'], 14, .55);
    },
    bamboo(c, camX, W, t) {
      const H = (col, d) => haze('bamboo', col, d);
      ridge(c, camX, W, .04, 190, 100, H('#8fae90', .55), 2, false);
      ridge(c, camX, W, .08, 220, 70, H('#7fa486', .45), 6, false);
      // far grove of thin stalks
      each(camX, W, .16, 22, (x, i) => { c.strokeStyle = H('#8fbf78', .45 + hash(i + 3) * .1); c.lineWidth = 3; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 2, -10); c.stroke(); });
      beams(c, W, 'rgba(255,252,225,.28)');
      mistBand(c, W, 236, 40, 'rgba(245,250,230,.85)');
      each(camX, W, .2, 620, (x, i) => { if (hash(i + 1) < .8) { pagoda(c, x, 262, .95, H('#5a3a2a', .3), H('#b8604a', .3), 4); } });
      // nearer stalks with nodes and leaf sprays, still well behind the path
      each(camX, W, .4, 46, (x, i) => {
        const col = H('#6fa356', .28), node = H('#4f8a3c', .28);
        c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 5, -10); c.stroke();
        c.strokeStyle = node; c.lineWidth = 2; for (let y = 30 + hash(i) * 20; y < 290; y += 48) { c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 8, y); c.stroke(); }
        c.fillStyle = H('#7fb862', .25); for (let k = 0; k < 3; k++) { const ly = 40 + k * 72 + hash(i) * 30; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(x + 14 + j * 5, ly + j * 6, 13, 3.2, -.35 + j * .25, 0, 7); c.fill(); } }
      });
      // a grassy bank behind the path where pandas sit munching bamboo
      ridge(c, camX, W, .45, 290, 26, H('#7fb45e', .1), 21, false, H('#b8dc94', .05));
      each(camX, W, .45, 210, (x, i) => { if (hash(i + 2) < .82) { c.save(); c.translate(x + 30, 286 - hash(i + 3) * 6); const s = 1.05 + hash(i) * .3; c.scale(hash(i + 9) < .5 ? -s : s, s); panda(c, 0, 0, t + i, '#2f3430', '#ffffff', true); if (hash(i + 5) < .45) { c.translate(28, 2); c.scale(.55, .55); panda(c, 0, 0, t + i + 1, '#2f3430', '#ffffff'); } c.restore(); } });
    },
    river(c, camX, W, t) {
      const H = (col, d) => haze('river', col, d);
      sun(c, W * .25, 120, 24, '#fff7e4', 'rgba(255,236,200,.6)');
      each(camX, W, .03, 110, (x, i) => peak(c, x, 225, 70 + hash(i) * 40, 110 + hash(i + 1) * 70, H('#9fb9cc', .55), H('#8aa6bd', .55)));
      mistBand(c, W, 228, 26, 'rgba(255,246,236,.85)');
      each(camX, W, .08, 140, (x, i) => peak(c, x, 250, 80 + hash(i + 5) * 50, 120 + hash(i + 6) * 70, H('#7e9fb4', .38), H('#6a8ca2', .38), H('#cfe6ef', .2)));
      mistBand(c, W, 258, 18, 'rgba(255,246,236,.7)');
      c.fillStyle = H('#8fc1d3', .25); c.fillRect(0, 262, W, 40); // the river behind the crossing
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 272 + (x % 3) * 6, 26, 2));
      each(camX, W, .2, 360, (x, i) => { if (hash(i + 3) < .6) stiltHouse(c, x, 266, .8, H('#5a3a2a', .25), H('#c9a27a', .25), H('#6a4a30', .25), '#ffd27a'); });
      each(camX, W, .2, 1300, (x) => archBridge(c, x + 180, 266, .9, H('#b8a890', .3)));
      each(camX, W, .2, 900, (x) => { // a junk boat with a red sail
        c.fillStyle = H('#4a3426', .3); c.beginPath(); c.moveTo(x, 270); c.lineTo(x + 50, 270); c.lineTo(x + 42, 278); c.lineTo(x + 8, 278); c.fill();
        c.fillStyle = H('#c8322a', .2); c.beginPath(); c.moveTo(x + 22, 268); c.lineTo(x + 24, 230); c.lineTo(x + 44, 240); c.lineTo(x + 40, 266); c.fill();
      });
      each(camX, W, .26, 240, (x, i) => { if (hash(i + 8) < .5) { const h = 70 + hash(i + 2) * 40; peak(c, x, 268, 70 + hash(i) * 30, h, H('#5f8a86', .25), H('#4e7774', .25), H('#bfe0d8', .2)); if (hash(i + 11) < .45) pagoda(c, x, 268 - h + 4, .55, H('#7a3a2a', .2), H('#c8a070', .2), 4); } });
    },
    peaks(c, camX, W, t) {
      const H = (col, d) => haze('peaks', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      each(camX, W, .05, 90, (x, i) => peak(c, x, 220, 34 + hash(i) * 20, 120 + hash(i + 1) * 80, H('#b6a6c4', .55), H('#a595b5', .55)));
      cloudBank(c, camX, W, .08, 236, 'rgba(255,255,255,.92)', 22);
      each(camX, W, .14, 120, (x, i) => { const w = 40 + hash(i + 2) * 22, h = 130 + hash(i + 9) * 70; peak(c, x, 258, w, h, H('#8e82a2', .35), H('#7a6f90', .35), H('#e2d8ee', .2)); if (hash(i + 13) < .3) pavilion(c, x, 258 - h + 3, .7, H('#7a3a2a', .3), H('#b8323a', .3)); else pine(c, x + 2, 258 - h + 4, .7, H('#3f6a52', .3)); });
      cloudBank(c, camX, W, .2, 276, 'rgba(255,255,255,.95)', 26);
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 260 - camX * .1) % (W + 300) + W + 300) % (W + 300) - 150, 80 + (i % 2) * 40, 110, 'rgba(255,255,255,.8)', 'rgba(255,255,255,.6)');
    },
    wall(c, camX, W, t) {
      const H = (col, d) => haze('wall', col, d);
      ridge(c, camX, W, .04, 190, 100, H('#93a8c9', .35), 5, true, '#ffffff');
      const ry = ridge(c, camX, W, .12, 240, 105, H('#6f87ad', .2), 8, false, '#ffffff');
      // the wall snaking over the ridge, with watchtowers
      c.strokeStyle = '#b89c80'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
      for (let x = 0; x <= W; x += 6) x ? c.lineTo(x, ry(x) - 2) : c.moveTo(x, ry(x) - 2); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 6) x ? c.lineTo(x, ry(x) - 5) : c.moveTo(x, ry(x) - 5); c.stroke();
      each(camX, W, .12, 200, (x) => { if (x < -20 || x > W + 20) return; const y = ry(x); c.fillStyle = '#a88c72'; c.fillRect(x - 8, y - 20, 16, 18); roof(c, x - 11, y - 22, 22, 7, '#7a4a3a'); c.fillStyle = '#fff'; c.fillRect(x - 11, y - 27, 22, 2.5); });
      ridge(c, camX, W, .3, 292, 46, '#eef3fa', 12, false, '#ffffff');
      each(camX, W, .3, 700, (x, i) => { if (hash(i + 4) < .6) { c.fillStyle = H('#a88c72', .15); c.fillRect(x - 34, 252, 68, 40); c.fillStyle = H('#5a3a2a', .15); c.beginPath(); c.roundRect(x - 9, 268, 18, 24, [9, 9, 0, 0]); c.fill(); hall(c, x - 40, 252, 80, 16, H('#7a4a3a', .15), H('#b8323a', .15), '#ffd27a'); c.fillStyle = '#fff'; c.fillRect(x - 44, 228, 88, 3); } });
      lanternString(c, camX, W, .16, 34, t, .85, 12);
    },
    palace(c, camX, W, t) {
      const H = (col, d) => haze('palace', col, d);
      sun(c, W * .62, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      fireworks(c, W, t);
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 280 - camX * .06) % (W + 340) + W + 340) % (W + 340) - 170, 110 + (i % 2) * 40, 140, H('#ffd9a8', .2), 'rgba(255,248,230,.7)');
      each(camX, W, .14, 170, (x, i) => hall(c, x, 246 - hash(i) * 22, 130, 30, H('#e2a24a', .4), H('#c5604a', .45), H('#ffe2a0', .3)));
      each(camX, W, .14, 760, (x, i) => pagoda(c, x + 60, 240, 1.1, H('#d99a2a', .35), H('#c5604a', .4), 5));
      mistBand(c, W, 252, 20, 'rgba(255,236,190,.75)');
      each(camX, W, .32, 260, (x, i) => hall(c, x, 288, 200, 40, H('#eaa62a', .18), H('#b8323a', .25), '#ffd27a'));
      each(camX, W, .32, 820, (x) => paifang(c, x + 120, 292, 1.1, H('#e8a72a', .15), H('#b8323a', .15), H('#2a5aa0', .15)));
      cloudBank(c, camX, W, .36, 296, 'rgba(255,250,240,.95)', 18);
      lanternString(c, camX, W, .22, 34, t, 1, 14);
      confetti(c, camX, W, t, ['#e8414a', '#f2b822', '#ffffff'], 22, .7);
    }
  };
  // ---- Japan helpers
  function teaRows(c, camX, W, pf, y0, col, top) { // rounded rows of tea bushes over gentle hills
    const s = camX * pf;
    for (let row = 0; row < 6; row++) {
      const y = y0 + row * 9; c.fillStyle = row % 2 ? col : top; c.beginPath(); c.moveTo(0, 400);
      for (let x = -10; x <= W + 10; x += 12) { const b = y - 6 * Math.abs(Math.sin((x + s + row * 30) * .05)) - 8 * Math.sin((x + s) * .004 + row); c.lineTo(x, b); }
      c.lineTo(W + 10, 400); c.fill();
    }
  }
  function fuji(c, x, base, s, rock, snow) {
    c.fillStyle = rock; c.beginPath(); c.moveTo(x - 190 * s, base); c.quadraticCurveTo(x - 60 * s, base - 120 * s, x - 22 * s, base - 160 * s); c.lineTo(x + 22 * s, base - 160 * s); c.quadraticCurveTo(x + 60 * s, base - 120 * s, x + 190 * s, base); c.closePath(); c.fill();
    c.fillStyle = snow; c.beginPath(); c.moveTo(x - 60 * s, base - 112 * s); c.quadraticCurveTo(x - 36 * s, base - 140 * s, x - 22 * s, base - 160 * s); c.lineTo(x + 22 * s, base - 160 * s); c.quadraticCurveTo(x + 36 * s, base - 140 * s, x + 60 * s, base - 112 * s);
    for (let i = 0; i < 6; i++) c.lineTo(x + 60 * s - i * 24 * s, base - (112 - (i % 2 ? -10 : 4)) * s); c.closePath(); c.fill();
  }
  function farmhouse(c, x, base, s, wall, roof) { c.fillStyle = wall; c.fillRect(x - 20 * s, base - 16 * s, 40 * s, 16 * s); c.fillStyle = roof; c.beginPath(); c.moveTo(x - 28 * s, base - 14 * s); c.lineTo(x - 12 * s, base - 30 * s); c.lineTo(x + 12 * s, base - 30 * s); c.lineTo(x + 28 * s, base - 14 * s); c.closePath(); c.fill(); }
  function maple(c, x, base, s, trunk, leaf) { c.strokeStyle = trunk; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - 20 * s); c.stroke(); c.fillStyle = leaf; for (const [dx, dy, r] of [[0, -32, 15], [-12, -24, 11], [12, -24, 11]]) { c.beginPath(); c.arc(x + dx * s, base + dy * s, r * s, 0, 7); c.fill(); } }
  function longBridge(c, camX, W, pf, y, wood, rail) { // Togetsukyō: a long, low wooden bridge on many piers
    const s = camX * pf, x0 = 1300 - (s % 2600), w = 900;
    for (const bx of [x0, x0 + 2600]) { if (bx > W || bx + w < 0) continue;
      c.fillStyle = wood; c.fillRect(bx, y, w, 6); for (let x = bx; x < bx + w; x += 36) c.fillRect(x, y + 6, 4, 18);
      c.strokeStyle = rail; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, y - 6); c.lineTo(bx + w, y - 6); c.stroke(); for (let x = bx; x < bx + w; x += 18) { c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y); c.stroke(); } }
  }
  function larch(c, x, base, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, base - 46 * s); c.lineTo(x + 10 * s, base); c.lineTo(x - 10 * s, base); c.closePath(); c.fill(); }
  function gassho(c, x, base, s, roof, snow, wall, lit) { // Shirakawa-gō farmhouse with a steep thatched roof
    c.fillStyle = wall; c.fillRect(x - 22 * s, base - 14 * s, 44 * s, 14 * s); c.fillStyle = lit; c.fillRect(x - 14 * s, base - 10 * s, 8 * s, 6 * s); c.fillRect(x + 6 * s, base - 10 * s, 8 * s, 6 * s);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 30 * s, base - 12 * s); c.lineTo(x, base - 62 * s); c.lineTo(x + 30 * s, base - 12 * s); c.closePath(); c.fill();
    c.fillStyle = snow; c.beginPath(); c.moveTo(x - 24 * s, base - 22 * s); c.lineTo(x, base - 62 * s); c.lineTo(x + 24 * s, base - 22 * s); c.lineTo(x + 14 * s, base - 30 * s); c.lineTo(x, base - 50 * s); c.lineTo(x - 14 * s, base - 30 * s); c.closePath(); c.fill();
  }
  function torii(c, x, base, s, col, top) {
    c.fillStyle = col; c.fillRect(x - 22 * s, base - 50 * s, 5 * s, 50 * s); c.fillRect(x + 17 * s, base - 50 * s, 5 * s, 50 * s); c.fillRect(x - 26 * s, base - 42 * s, 52 * s, 4 * s);
    c.fillStyle = top; c.beginPath(); c.moveTo(x - 34 * s, base - 54 * s); c.quadraticCurveTo(x, base - 50 * s, x + 34 * s, base - 54 * s); c.lineTo(x + 30 * s, base - 49 * s); c.lineTo(x - 30 * s, base - 49 * s); c.closePath(); c.fill();
  }
  function shrineHall(c, x, base, s, roof, post, wall, fg) { // a Shinto hall with crossed chigi on the roof ridge
    c.fillStyle = wall; c.fillRect(x - 50 * s, base - 30 * s, 100 * s, 30 * s);
    if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 1.7; c.strokeRect(x - 50 * s, base - 30 * s, 100 * s, 30 * s); }
    c.fillStyle = post; for (let i = -2; i <= 2; i++) { c.fillRect(x + i * 22 * s - 2.5 * s, base - 30 * s, 5 * s, 30 * s); if (fg) c.strokeRect(x + i * 22 * s - 2.5 * s, base - 30 * s, 5 * s, 30 * s); }
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 66 * s, base - 28 * s); c.quadraticCurveTo(x - 40 * s, base - 34 * s, x - 30 * s, base - 56 * s); c.lineTo(x + 30 * s, base - 56 * s); c.quadraticCurveTo(x + 40 * s, base - 34 * s, x + 66 * s, base - 28 * s); c.closePath(); c.fill();
    if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 1.8; c.stroke(); }
    c.strokeStyle = fg ? FG_INK : roof; c.lineWidth = (fg ? 4.2 : 3) * s; c.beginPath(); c.moveTo(x - 36 * s, base - 70 * s); c.lineTo(x - 24 * s, base - 54 * s); c.moveTo(x - 24 * s, base - 70 * s); c.lineTo(x - 36 * s, base - 54 * s); c.moveTo(x + 36 * s, base - 70 * s); c.lineTo(x + 24 * s, base - 54 * s); c.moveTo(x + 24 * s, base - 70 * s); c.lineTo(x + 36 * s, base - 54 * s); c.stroke();
    if (fg) { c.strokeStyle = '#c89b3c'; c.lineWidth = 2.2 * s; c.stroke(); }
  }
  // The finish for the Japanese telling: a great torii and the god's hall on the clouds. The god is never drawn.
  function shrineGate(c, f, t) {
    fgCloudRow(c, f);
    shrineHall(c, f + 105, GY - 40, 1.25, '#5a3a2a', '#d2421e', '#fff6e6', true);
    const k = '#d2421e'; c.fillStyle = k; c.strokeStyle = FG_INK; c.lineWidth = 1.9;
    c.fillRect(f + 4, GY - 200, 16, 200); c.strokeRect(f + 4, GY - 200, 16, 200);
    c.fillRect(f + 190, GY - 200, 16, 200); c.strokeRect(f + 190, GY - 200, 16, 200);
    c.fillRect(f - 10, GY - 168, 230, 12); c.strokeRect(f - 10, GY - 168, 230, 12);
    c.fillStyle = '#2a1712'; c.beginPath(); c.moveTo(f - 36, GY - 214); c.quadraticCurveTo(f + 105, GY - 196, f + 246, GY - 214); c.lineTo(f + 236, GY - 196); c.lineTo(f - 26, GY - 196); c.closePath(); c.fill();
    c.fillStyle = k; c.fillRect(f - 20, GY - 196, 250, 10); c.strokeRect(f - 20, GY - 196, 250, 10);
    c.strokeStyle = FG_INK; c.lineWidth = 7.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(f + 20, GY - 150); c.quadraticCurveTo(f + 105, GY - 128, f + 190, GY - 150); c.stroke();
    c.strokeStyle = '#d8c08a'; c.lineWidth = 4.6; c.stroke(); // shimenawa rope
    c.fillStyle = '#ffffff'; c.strokeStyle = FG_INK; c.lineWidth = 1.4; c.lineJoin = 'round';
    for (const dx of [50, 105, 160]) { c.beginPath(); c.moveTo(f + dx, GY - 140); c.lineTo(f + dx + 5, GY - 130); c.lineTo(f + dx - 2, GY - 124); c.lineTo(f + dx + 4, GY - 114); c.lineTo(f + dx - 2, GY - 114); c.lineTo(f + dx - 6, GY - 124); c.lineTo(f + dx, GY - 130); c.closePath(); c.fill(); c.stroke(); }
  }

  // ---- Korea helpers
  function batdam(c, camX, W, pf, y, col) { // Jeju's black basalt field walls
    c.fillStyle = col; const s = camX * pf;
    for (let row = 0; row < 3; row++) for (let x = -((s + row * 37) % 22) - 22; x < W + 22; x += 22) { const k = Math.floor((x + s) / 22) + row * 7; c.beginPath(); c.ellipse(x, y + row * 16 + Math.sin(k) * 1.5, 10 + hash(k) * 3, 5 + hash(k + 1) * 2, 0, 0, 7); c.fill(); }
  }
  function tangerine(c, x, base, s, leaf, fruit) { c.fillStyle = leaf; c.beginPath(); c.arc(x, base - 14 * s, 14 * s, 0, 7); c.fill(); c.fillStyle = fruit; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.7) * 9 * s, base - 14 * s + Math.sin(i * 1.7) * 8 * s, 2.4 * s, 0, 7); c.fill(); } }
  function hareubang(c, x, base, s, col) { // dol hareubang, Jeju's stone grandfather statues
    c.fillStyle = col; c.beginPath(); c.roundRect(x - 7 * s, base - 30 * s, 14 * s, 30 * s, 6 * s); c.fill(); c.beginPath(); c.ellipse(x, base - 34 * s, 8 * s, 6 * s, 0, Math.PI, 0); c.fill(); c.fillRect(x - 9 * s, base - 35 * s, 18 * s, 3 * s);
  }
  function giwaRoof(c, x, y, w, h, col, under, fg) { // a hanok roof: long, gently curved, with lifted corners
    c.fillStyle = under; c.fillRect(x + w * .1, y, w * .8, h * 1.2);
    if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 1.7; c.strokeRect(x + w * .1, y, w * .8, h * 1.2); }
    const path = () => {
      c.beginPath(); c.moveTo(x - w * .06, y - h * .35); c.quadraticCurveTo(x + w * .2, y + h * .15, x + w * .5, y + h * .1);
      c.quadraticCurveTo(x + w * .8, y + h * .15, x + w * 1.06, y - h * .35); c.lineTo(x + w * .86, y - h); c.lineTo(x + w * .14, y - h); c.closePath();
    };
    path(); c.fillStyle = col; c.fill();
    if (fg) {
      c.save(); path(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.2;
      const ribs = Math.max(8, Math.round(w / 15));
      for (let i = 1; i < ribs; i++) { const f = i / ribs; c.beginPath(); c.moveTo(x + w * (.14 + f * .72), y - h); c.lineTo(x - w * .04 + w * 1.08 * f, y + h * .16); c.stroke(); }
      c.restore();
      path(); c.strokeStyle = FG_INK; c.lineWidth = 1.9; c.lineJoin = 'round'; c.stroke();
      c.fillStyle = mix(col, '#ffffff', .18); c.fillRect(x + w * .14, y - h - 2.5, w * .72, 3.5); c.strokeRect(x + w * .14, y - h - 2.5, w * .72, 3.5);
    }
  }
  function hanok(c, x, base, s, roof, wall, wood) { c.fillStyle = wall; c.fillRect(x - 30 * s, base - 22 * s, 60 * s, 22 * s); c.fillStyle = wood; for (let i = -2; i <= 2; i++) c.fillRect(x + i * 13 * s - 1.5 * s, base - 22 * s, 3 * s, 22 * s); giwaRoof(c, x - 36 * s, base - 26 * s, 72 * s, 14 * s, roof, wood); }
  function jeongja(c, x, base, s, roof, post) { c.fillStyle = post; for (const dx of [-14, 14]) c.fillRect(x + dx * s - 1.5 * s, base - 22 * s, 3 * s, 22 * s); c.fillRect(x - 18 * s, base - 4 * s, 36 * s, 4 * s); giwaRoof(c, x - 22 * s, base - 24 * s, 44 * s, 10 * s, roof, post); }
  function onggiRow(c, x, base, s, col) { c.fillStyle = col; for (const [dx, r] of [[0, 9], [16, 7], [30, 10], [46, 6]]) { c.beginPath(); c.ellipse(x + dx * s, base - r * s, r * s, r * 1.1 * s, 0, 0, 7); c.fill(); } }
  function persimmon(c, x, base, s, trunk, fruit) { c.strokeStyle = trunk; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - 30 * s); c.moveTo(x, base - 20 * s); c.lineTo(x - 14 * s, base - 36 * s); c.moveTo(x, base - 24 * s); c.lineTo(x + 14 * s, base - 40 * s); c.stroke(); c.fillStyle = fruit; for (const [dx, dy] of [[-14, -37], [14, -41], [-6, -32], [6, -44], [0, -36]]) { c.beginPath(); c.arc(x + dx * s, base + dy * s, 3 * s, 0, 7); c.fill(); } }
  function palaceHall(c, x, base, s, roof, green, red) { // a Joseon hall painted in dancheong colours
    c.fillStyle = '#d8d0c0'; c.fillRect(x - 70 * s, base - 8 * s, 140 * s, 8 * s); c.fillStyle = red; for (let i = -3; i <= 3; i++) c.fillRect(x + i * 18 * s - 3 * s, base - 40 * s, 6 * s, 32 * s);
    c.fillStyle = green; c.fillRect(x - 62 * s, base - 46 * s, 124 * s, 7 * s);
    giwaRoof(c, x - 76 * s, base - 50 * s, 152 * s, 22 * s, roof, green);
  }

  // ---- Korea
  Object.assign(FAR, {
    koJeju(c, camX, W, t) {
      const H = (col, d) => haze('koJeju', col, d);
      sun(c, W * .74, 120, 26, '#fff6dc', 'rgba(255,232,180,.6)');
      { const x = W * .55 - camX * .008; c.fillStyle = H('#6f8aa0', .45); c.beginPath(); c.moveTo(x - 360, 252); c.quadraticCurveTo(x, 130, x + 360, 252); c.closePath(); c.fill(); } // Hallasan's gentle volcanic dome, always in view
      ridge(c, camX, W, .08, 250, 30, H('#7fa86a', .35), 4, false);
      c.fillStyle = H('#9cc86a', .3); c.fillRect(0, 252, W, 50);
      batdam(c, camX, W, .2, 258, H('#3a3838', .15));
      each(camX, W, .3, 90, (x, i) => { const k = hash(i + 2); if (k < .45) tangerine(c, x, 286, .9, H('#3f7a3a', .1), '#f29a2a'); else if (k < .58) hareubang(c, x, 288, .9, H('#4a4848', .1)); });
      batdam(c, camX, W, .4, 286, H('#2f2d2d', .08));
    },
    koBamboo(c, camX, W, t) {
      const H = (col, d) => haze('koBamboo', col, d);
      ridge(c, camX, W, .04, 200, 90, H('#8fae90', .5), 2, false);
      each(camX, W, .14, 18, (x, i) => { c.strokeStyle = H('#8fbf78', .42 + hash(i) * .1); c.lineWidth = 3; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 2, -10); c.stroke(); });
      beams(c, W, 'rgba(255,252,225,.28)');
      mistBand(c, W, 236, 40, 'rgba(245,250,230,.85)');
      each(camX, W, .24, 520, (x, i) => { if (hash(i + 3) < .7) jeongja(c, x, 262, 1, H('#4a4a4a', .3), H('#8a3a2a', .3)); });
      each(camX, W, .4, 40, (x, i) => { c.strokeStyle = H('#6fa356', .25); c.lineWidth = 6; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 4, -10); c.stroke(); c.fillStyle = H('#7fb862', .22); for (let k = 0; k < 3; k++) { const ly = 40 + k * 72 + hash(i) * 30; c.beginPath(); c.ellipse(x + 14, ly, 13, 3.2, -.35, 0, 7); c.fill(); } });
    },
    koHan(c, camX, W, t) {
      const H = (col, d) => haze('koHan', col, d);
      sun(c, W * .25, 120, 24, '#fff7e4', 'rgba(255,236,200,.6)');
      ridge(c, camX, W, .04, 214, 110, H('#8798b4', .5), 3, true); // Bukhansan's granite crags
      ridge(c, camX, W, .1, 246, 70, H('#5f8a6a', .35), 7, false);
      mistBand(c, W, 248, 16, 'rgba(255,246,236,.7)');
      each(camX, W, .14, 640, (x, i) => { if (hash(i + 4) < .7) { c.fillStyle = H('#8a8a7a', .3); c.beginPath(); c.moveTo(x - 40, 262); c.lineTo(x - 20, 226); c.lineTo(x + 30, 222); c.lineTo(x + 46, 262); c.fill(); jeongja(c, x + 4, 226, .9, H('#4a4a4a', .3), H('#8a3a2a', .3)); } });
      c.fillStyle = H('#8fc1d3', .25); c.fillRect(0, 262, W, 40);
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 272 + (x % 3) * 6, 26, 2));
      each(camX, W, .22, 600, (x, i) => { if (hash(i + 6) < .6) { c.fillStyle = H('#6a4a30', .2); c.beginPath(); c.moveTo(x - 26, 280); c.lineTo(x + 26, 280); c.lineTo(x + 20, 286); c.lineTo(x - 20, 286); c.fill(); c.fillStyle = H('#f4ead4', .2); c.beginPath(); c.moveTo(x - 2, 280); c.lineTo(x, 252); c.lineTo(x + 18, 276); c.fill(); } });
    },
    koSeorak(c, camX, W, t) {
      const H = (col, d) => haze('koSeorak', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      each(camX, W, .05, 80, (x, i) => peak(c, x, 220, 40 + hash(i) * 24, 120 + hash(i + 1) * 70, H('#a8a0b4', .5), H('#958ea4', .5)));
      cloudBank(c, camX, W, .08, 236, 'rgba(255,255,255,.9)', 22);
      each(camX, W, .14, 110, (x, i) => { const h = 120 + hash(i + 9) * 70; peak(c, x, 258, 44 + hash(i + 2) * 22, h, H('#9a8e88', .3), H('#857a76', .3), H('#e8dcd4', .2)); });
      each(camX, W, .2, 26, (x, i) => maple(c, x, 270 - hash(i) * 10, .7, H('#5a3a2a', .2), H(['#e0563a', '#f2a03a', '#c8382a', '#e8b83a'][i & 3], .15)));
      cloudBank(c, camX, W, .24, 280, 'rgba(255,255,255,.95)', 26);
    },
    koHanok(c, camX, W, t) {
      const H = (col, d) => haze('koHanok', col, d);
      sun(c, W * .7, 150, 30, '#fff0c8', 'rgba(255,220,160,.6)');
      ridge(c, camX, W, .04, 210, 90, H('#8a90a8', .5), 5, true); // the hills behind Seoul
      each(camX, W, .1, 110, (x, i) => hanok(c, x, 248 - hash(i) * 10, .8, H('#4a4a52', .4), H('#e8dcc8', .4), H('#7a4a2a', .4)));
      mistBand(c, W, 250, 16, 'rgba(255,240,220,.7)');
      each(camX, W, .3, 100, (x, i) => hanok(c, x, 288, 1.15, H('#3f3f46', .15), H('#efe4d0', .15), H('#7a4a2a', .15)));
      each(camX, W, .3, 230, (x, i) => { if (hash(i + 2) < .6) persimmon(c, x + 40, 262, 1, H('#5a3a2a', .15), '#f2802a'); });
      each(camX, W, .42, 260, (x, i) => { if (hash(i + 5) < .6) onggiRow(c, x, 292, .9, H('#6a3a22', .1)); });
    },
    koPalace(c, camX, W, t) {
      const H = (col, d) => haze('koPalace', col, d);
      sun(c, W * .62, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      ridge(c, camX, W, .03, 220, 120, H('#8f94b0', .45), 6, true); // Bugaksan's granite peaks behind the palace
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 280 - camX * .06) % (W + 340) + W + 340) % (W + 340) - 170, 110 + (i % 2) * 40, 140, H('#ffd9a8', .2), 'rgba(255,248,230,.7)');
      each(camX, W, .14, 560, (x) => palaceHall(c, x + 120, 250, 1, H('#4a4a52', .35), H('#2f8a6a', .35), H('#b8322a', .35)));
      mistBand(c, W, 256, 18, 'rgba(255,236,190,.75)');
      cloudBank(c, camX, W, .36, 296, 'rgba(255,250,240,.95)', 18);
    }
  });

  // ---- Japan
  Object.assign(FAR, {
    jpFuji(c, camX, W, t) {
      const H = (col, d) => haze('jpFuji', col, d);
      sun(c, W * .78, 120, 26, '#fff6dc', 'rgba(255,232,180,.7)');
      fuji(c, W * .62 - camX * .008, 252, 1.15, H('#6f7fa8', .45), '#ffffff'); // Mount Fuji, always in view and drifting slowly
      ridge(c, camX, W, .08, 248, 50, H('#7f9a7a', .45), 4, false);
      mistBand(c, W, 246, 18, 'rgba(255,245,230,.8)');
      teaRows(c, camX, W, .24, 252, H('#5f9a3c', .25), H('#79b04c', .25));
      each(camX, W, .24, 420, (x, i) => { if (hash(i + 2) < .6) farmhouse(c, x, 262, .9, H('#e8dcc4', .2), H('#4a4a52', .2)); });
    },
    jpBamboo(c, camX, W, t) {
      const H = (col, d) => haze('jpBamboo', col, d);
      each(camX, W, .12, 16, (x, i) => { c.strokeStyle = H('#8fbf6c', .4 + hash(i) * .1); c.lineWidth = 3; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 1, -10); c.stroke(); });
      beams(c, W, 'rgba(255,252,225,.3)');
      mistBand(c, W, 230, 40, 'rgba(245,250,230,.8)');
      each(camX, W, .35, 30, (x, i) => { c.strokeStyle = H('#5f9a44', .2); c.lineWidth = 7; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 3, -10); c.stroke(); c.strokeStyle = H('#4a7a34', .2); c.lineWidth = 2; for (let y = 20 + hash(i) * 30; y < 290; y += 52) { c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 7, y); c.stroke(); } });
      c.fillStyle = H('#b8955c', .1); c.fillRect(0, 270, W, 22); // a low fence woven from brushwood (shibagaki)
      c.strokeStyle = H('#8a6a3a', .1); c.lineWidth = 1; for (let x = -((camX * .45) % 6); x < W; x += 6) { c.beginPath(); c.moveTo(x, 270); c.lineTo(x + 2, 292); c.stroke(); }
      c.fillStyle = H('#6a4a2a', .1); c.fillRect(0, 268, W, 3);
    },
    jpRiver(c, camX, W, t) {
      const H = (col, d) => haze('jpRiver', col, d);
      ridge(c, camX, W, .04, 220, 90, H('#7f9ab0', .5), 3, false);
      ridge(c, camX, W, .1, 246, 80, H('#5f8a64', .35), 7, false);
      each(camX, W, .1, 34, (x, i) => maple(c, x, 250 - hash(i) * 30, .8, H('#5a3a2a', .35), H(['#e0563a', '#f2a03a', '#c8382a', '#7fa848'][i & 3], .3)));
      mistBand(c, W, 252, 14, 'rgba(255,246,236,.7)');
      c.fillStyle = H('#8fc1d3', .25); c.fillRect(0, 262, W, 40);
      longBridge(c, camX, W, .2, 258, H('#7a5a3a', .2), H('#5a3a22', .2));
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 276 + (x % 3) * 6, 26, 2));
      each(camX, W, .22, 520, (x, i) => { if (hash(i + 4) < .7) { c.fillStyle = H('#6a4a30', .2); c.beginPath(); c.moveTo(x - 30, 280); c.lineTo(x + 30, 280); c.lineTo(x + 24, 286); c.lineTo(x - 24, 286); c.fill(); c.fillStyle = H('#c8382a', .2); c.fillRect(x - 12, 272, 24, 8); } });
    },
    jpAlps(c, camX, W, t) {
      const H = (col, d) => haze('jpAlps', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      ridge(c, camX, W, .04, 200, 140, H('#8a98b8', .45), 5, true, '#ffffff');
      ridge(c, camX, W, .1, 236, 120, H('#6a7a94', .3), 11, true, '#ffffff');
      cloudBank(c, camX, W, .14, 262, 'rgba(255,255,255,.9)', 20);
      each(camX, W, .24, 26, (x, i) => { if (hash(i) < .7) larch(c, x, 290 - hash(i + 3) * 8, .8 + hash(i + 1) * .4, H(hash(i + 5) < .5 ? '#c8a03a' : '#5f8a5a', .2)); });
    },
    jpShirakawa(c, camX, W, t) {
      const H = (col, d) => haze('jpShirakawa', col, d);
      ridge(c, camX, W, .04, 200, 110, H('#a3b4cc', .4), 6, false, '#ffffff');
      ridge(c, camX, W, .1, 240, 90, H('#7f92ae', .25), 9, false, '#ffffff');
      ridge(c, camX, W, .2, 270, 40, '#eef3fa', 14, false, '#ffffff');
      each(camX, W, .26, 160, (x, i) => { if (hash(i + 1) < .75) gassho(c, x, 284, .9 + hash(i) * .3, H('#8a6a3a', .15), '#ffffff', H('#4a3a2a', .15), '#ffd27a'); });
      ridge(c, camX, W, .3, 292, 18, '#f4f7fc', 16, false, '#ffffff');
    },
    jpHall(c, camX, W, t) {
      const H = (col, d) => haze('jpHall', col, d);
      sun(c, W * .62, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 280 - camX * .06) % (W + 340) + W + 340) % (W + 340) - 170, 110 + (i % 2) * 40, 140, H('#ffd9a8', .2), 'rgba(255,248,230,.7)');
      each(camX, W, .14, 600, (x) => shrineHall(c, x + 100, 246, 1, H('#5a3a2a', .35), H('#d2421e', .35), H('#fff0e0', .3)));
      mistBand(c, W, 254, 18, 'rgba(255,236,190,.75)');
      each(camX, W, .32, 40, (x) => torii(c, x, 292, .9, H('#d2421e', .12), H('#2a1712', .12))); // a path of torii gates
      cloudBank(c, camX, W, .36, 298, 'rgba(255,250,240,.95)', 18);
    }
  });

  // ---- Vietnam
  Object.assign(FAR, {
    vnTerraces(c, camX, W, t) {
      const H = (col, d) => haze('vnTerraces', col, d);
      sun(c, W * .72, 140, 28, '#fff6dc', 'rgba(255,232,180,.7)');
      ridge(c, camX, W, .04, 200, 110, H('#8aa0bc', .5), 3, true, H('#dfe8f4', .3));
      ridge(c, camX, W, .09, 232, 90, H('#6f8f86', .4), 6, false, H('#cfe0d0', .3));
      mistBand(c, W, 236, 26, 'rgba(255,245,230,.85)');
      const s = camX * .22;
      for (let row = 0; row < 7; row++) {
        const y = 244 + row * 8, amp = 14 - row;
        c.fillStyle = H(row % 2 ? '#c8bf4a' : '#a8c25a', .35 - row * .03); c.beginPath(); c.moveTo(0, 400);
        for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y - amp * Math.sin((x + s) * .007 + row * .9));
        c.lineTo(W, 400); c.fill();
        c.strokeStyle = 'rgba(255,245,215,.8)'; c.lineWidth = 1.6; c.beginPath();
        for (let x = 0; x <= W + 8; x += 8) { const yy = y + 2.5 - amp * Math.sin((x + s) * .007 + row * .9); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
      }
      each(camX, W, .3, 170, (x, i) => { if (hash(i + 4) < .6) woodHouse(c, x, 278 - hash(i) * 14, .8, H('#6a4a32', .3), H('#4a4a52', .3)); else if (hash(i + 7) < .5) blossomTree(c, x, 282, .8, H('#5a3a2a', .3), H('#f2a0b8', .15)); });
      confetti(c, camX, W, t, ['#f4a0b8', '#ffd0dc', '#ffffff'], 12, .5);
    },
    vnVillage(c, camX, W, t) {
      const H = (col, d) => haze('vnVillage', col, d);
      ridge(c, camX, W, .03, 226, 40, H('#a8c0b0', .5), 2, false);
      c.fillStyle = H('#9cc86a', .35); c.fillRect(0, 238, W, 70); // the flat green paddies of the delta
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; for (let y = 246; y < 300; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      each(camX, W, .14, 520, (x, i) => { if (hash(i + 2) < .8) dinh(c, x, 244, .9, H('#5a3a32', .35), H('#b8584a', .35)); });
      each(camX, W, .3, 90, (x, i) => { const k = hash(i + 3); if (k < .55) bambooClump(c, x, 268, .8 + hash(i) * .3, H('#5f9e44', .25)); else if (k < .8) banana(c, x, 270, .9, H('#6fae4e', .25)); });
      mistBand(c, W, 262, 14, 'rgba(255,252,236,.6)');
      ridge(c, camX, W, .45, 290, 18, H('#7fb45e', .1), 21, false, H('#b8dc94', .05));
      each(camX, W, .45, 60, (x, i) => { if (hash(i + 5) < .6) lotus(c, x, 286 + hash(i) * 6, .9); });
    },
    vnRiver(c, camX, W, t) {
      const H = (col, d) => haze('vnRiver', col, d);
      sun(c, W * .25, 120, 24, '#fff7e4', 'rgba(255,236,200,.6)');
      each(camX, W, .03, 100, (x, i) => peak(c, x, 228, 70 + hash(i) * 40, 100 + hash(i + 1) * 60, H('#9fb9c0', .55), H('#8aa6ae', .55)));
      mistBand(c, W, 230, 24, 'rgba(255,246,236,.85)');
      each(camX, W, .08, 130, (x, i) => peak(c, x, 252, 80 + hash(i + 5) * 50, 110 + hash(i + 6) * 70, H('#5f8f7a', .35), H('#4f7a68', .35), H('#bfe0d0', .2)));
      c.fillStyle = H('#d8c45a', .3); c.fillRect(0, 252, W, 12); // golden rice at the foot of the peaks
      c.fillStyle = H('#8fc1c8', .25); c.fillRect(0, 262, W, 40);
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 272 + (x % 3) * 6, 26, 2));
      each(camX, W, .2, 260, (x, i) => { if (hash(i + 9) < .7) rowBoat(c, x, 272, .9, H('#6a4a30', .2), H('#f2e2b0', .1)); });
      each(camX, W, .26, 240, (x, i) => { if (hash(i + 8) < .5) peak(c, x, 268, 70 + hash(i) * 30, 70 + hash(i + 2) * 40, H('#4f8a6a', .25), H('#3f7458', .25), H('#bfe0c8', .2)); });
    },
    vnHaGiang(c, camX, W, t) {
      const H = (col, d) => haze('vnHaGiang', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      ridge(c, camX, W, .04, 200, 120, H('#a8b0c4', .5), 4, true, '#ffffff');
      const ry = ridge(c, camX, W, .1, 236, 120, H('#7f8796', .35), 9, true, H('#dfe4ee', .3));
      c.strokeStyle = H('#d8cfc0', .2); c.lineWidth = 3; c.setLineDash([10, 6]); c.beginPath(); // the winding pass road
      for (let x = 0; x <= W; x += 6) { const y = ry(x) + 18 + Math.sin(x * .03) * 6; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
      cloudBank(c, camX, W, .14, 262, 'rgba(255,255,255,.9)', 20);
      ridge(c, camX, W, .24, 280, 40, H('#9c9488', .2), 13, true);
      each(camX, W, .24, 30, (x, i) => { c.fillStyle = hash(i) < .5 ? H('#f2a0c0', .1) : H('#ffffff', .1); c.beginPath(); c.arc(x, 282 + hash(i + 2) * 10, 2.4, 0, 7); c.fill(); }); // buckwheat flowers
    },
    vnHoiAn(c, camX, W, t) {
      const H = (col, d) => haze('vnHoiAn', col, d);
      sun(c, W * .7, 150, 30, '#fff0c8', 'rgba(255,220,160,.6)');
      each(camX, W, .1, 120, (x, i) => shophouse(c, x, 246, .8, H('#e8c45a', .45), H('#7a4a3a', .45), H('#7a4a2a', .45)));
      c.fillStyle = H('#6fa8b8', .3); c.fillRect(0, 246, W, 16); // the Thu Bồn river
      each(camX, W, .16, 1100, (x) => coveredBridge(c, x + 200, 252, 1, H('#d87a5a', .3), H('#7a4a3a', .3)));
      each(camX, W, .3, 76, (x, i) => shophouse(c, x, 290, 1.05 + hash(i) * .1, H(['#f2c94c', '#e8b84a', '#f0d070'][((i % 3) + 3) % 3], .15), H('#6a3a2a', .15), H('#6a4024', .15)));
      silkLanterns(c, camX, W, .3, 150, t);
      silkLanterns(c, camX, W, .5, 60, t);
    },
    vnHue(c, camX, W, t) {
      const H = (col, d) => haze('vnHue', col, d);
      sun(c, W * .6, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      fireworks(c, W, t);
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 280 - camX * .06) % (W + 340) + W + 340) % (W + 340) - 170, 110 + (i % 2) * 40, 140, H('#ffd9a8', .2), 'rgba(255,248,230,.7)');
      each(camX, W, .14, 640, (x) => meridianGate(c, x + 120, 256, .95, H('#9a8270', .4), H('#e8b83a', .35), H('#b8323a', .35), H('#ffe2a0', .3)));
      mistBand(c, W, 258, 18, 'rgba(255,236,190,.75)');
      each(camX, W, .32, 70, (x, i) => { if (hash(i + 3) < .6) lotus(c, x, 290, 1.1); });
      cloudBank(c, camX, W, .36, 296, 'rgba(255,250,240,.95)', 18);
      lanternString(c, camX, W, .22, 34, t, 1, 14);
    }
  });
  // ---- Kazakhstan
  function featherGrass(c, camX, W, pf, y, col, n, t) { // the silvery feather grass (stipa) of the steppe, waving
    c.strokeStyle = col; c.lineWidth = 1.4; c.lineCap = 'round';
    each(camX, W, pf, n, (x, i) => { const h = 16 + hash(i) * 14, sw = Math.sin(t * 1.4 + i * .7) * 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - h * .6, x + 6 + sw, y - h); c.stroke(); });
  }
  function tulip(c, x, y, s, col) { c.strokeStyle = '#4f8a3a'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 12 * s); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x - 4 * s, y - 12 * s); c.quadraticCurveTo(x - 4.5 * s, y - 20 * s, x - 2 * s, y - 20 * s); c.lineTo(x, y - 16 * s); c.lineTo(x + 2 * s, y - 20 * s); c.quadraticCurveTo(x + 4.5 * s, y - 20 * s, x + 4 * s, y - 12 * s); c.closePath(); c.fill(); }
  function yurt(c, x, base, s, felt, trim, door, smoke, t) { // kiyiz üy: a felt yurt with a domed roof and a shangyraq crown
    c.fillStyle = felt; c.beginPath(); c.moveTo(x - 30 * s, base); c.lineTo(x - 30 * s, base - 22 * s); c.quadraticCurveTo(x - 28 * s, base - 40 * s, x, base - 46 * s); c.quadraticCurveTo(x + 28 * s, base - 40 * s, x + 30 * s, base - 22 * s); c.lineTo(x + 30 * s, base); c.closePath(); c.fill();
    c.fillStyle = trim; c.fillRect(x - 30 * s, base - 24 * s, 60 * s, 4 * s); c.fillRect(x - 30 * s, base - 6 * s, 60 * s, 2.5 * s);
    c.strokeStyle = trim; c.lineWidth = 1.6 * s; for (const dx of [-18, -6, 6, 18]) { c.beginPath(); c.moveTo(x + dx * s * .3, base - 45 * s); c.lineTo(x + dx * s, base - 24 * s); c.stroke(); }
    c.fillStyle = door; c.fillRect(x - 6 * s, base - 18 * s, 12 * s, 18 * s);
    c.fillStyle = trim; c.beginPath(); c.ellipse(x, base - 46 * s, 6 * s, 2 * s, 0, 0, 7); c.fill();
    if (smoke) { c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { const k = (t * .25 + i / 3) % 1; c.beginPath(); c.arc(x + Math.sin(k * 6 + i) * 4 * s, base - (50 + k * 40) * s, (3 + k * 6) * s, 0, 7); c.fill(); } }
  }
  function spruce(c, x, base, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, base - 70 * s); for (let k = 0; k < 5; k++) { const y = base - 70 * s + k * 13 * s, w = (3 + k * 2.3) * s; c.lineTo(x + w, y + 13 * s); c.lineTo(x + w * .4, y + 11 * s); } c.lineTo(x + 2 * s, base); c.lineTo(x - 2 * s, base); for (let k = 4; k >= 0; k--) { const y = base - 70 * s + k * 13 * s, w = (3 + k * 2.3) * s; c.lineTo(x - w * .4, y + 11 * s); c.lineTo(x - w, y + 13 * s); } c.closePath(); c.fill(); }
  function castleRock(c, x, base, w, h, col, shade, rim) { // Charyn's sandstone towers: flat tops, fluted sides
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, base + 60); c.lineTo(x - w * .46, base - h * .7); c.lineTo(x - w * .3, base - h * .74); c.lineTo(x - w * .26, base - h); c.lineTo(x + w * .1, base - h); c.lineTo(x + w * .14, base - h * .82); c.lineTo(x + w * .4, base - h * .8); c.lineTo(x + w / 2, base + 60); c.closePath(); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(x - w / 2, base + 60); c.lineTo(x - w * .46, base - h * .7); c.lineTo(x - w * .3, base - h * .74); c.lineTo(x - w * .26, base - h); c.lineTo(x - w * .14, base - h); c.lineTo(x - w * .2, base + 60); c.closePath(); c.fill();
    c.strokeStyle = shade; c.lineWidth = 2; for (let k = -.05; k < .45; k += .12) { c.beginPath(); c.moveTo(x + w * k, base - h * .78); c.lineTo(x + w * k + 2, base + 40); c.stroke(); }
    if (rim) { c.strokeStyle = rim; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * .26, base - h + 1); c.lineTo(x + w * .1, base - h + 1); c.moveTo(x + w * .14, base - h * .82 + 1); c.lineTo(x + w * .4, base - h * .8 + 1); c.stroke(); }
  }
  function horseHerd(c, camX, W, pf, y, col, gap, t) { // small grazing horses far away
    c.fillStyle = col; each(camX, W, pf, gap, (x, i) => { if (hash(i + 8) > .5) return; for (let k = 0; k < 3; k++) { const hx = x + k * 18, hy = y - (k % 2) * 3, bob = Math.sin(t * 1.2 + i + k) * .8;
      c.beginPath(); c.ellipse(hx, hy - 7, 7, 3.5, 0, 0, 7); c.fill(); c.fillRect(hx - 6, hy - 6, 1.6, 7); c.fillRect(hx + 4.5, hy - 6, 1.6, 7); c.beginPath(); c.moveTo(hx + 5, hy - 9); c.lineTo(hx + 10, hy - 3 + bob); c.lineTo(hx + 12, hy - 4 + bob); c.lineTo(hx + 7, hy - 11); c.fill(); } });
  }
  Object.assign(FAR, {
    kzSteppe(c, camX, W, t) {
      const H = (col, d) => haze('kzSteppe', col, d);
      sun(c, W * .82, 236, 34, '#fff1c8', 'rgba(255,214,150,.75)'); // dawn, low in the east
      for (let i = 0; i < 3; i++) flatCloud(c, ((i * 330 - camX * .03) % (W + 340) + W + 340) % (W + 340) - 170, 80 + i * 34, 150, H('#f6b8a0', .3), 'rgba(255,236,214,.7)');
      ridge(c, camX, W, .04, 246, 18, H('#b89a8a', .45), 2, false);
      each(camX, W, .07, 700, (x, i) => { if (hash(i + 5) < .6) { c.fillStyle = H('#c4a070', .4); c.beginPath(); c.ellipse(x, 252, 50, 14, 0, Math.PI, 0); c.fill(); } }); // kurgans, old burial mounds
      c.fillStyle = H('#d8b860', .3); c.fillRect(0, 250, W, 60);
      horseHerd(c, camX, W, .14, 262, H('#7a5a3a', .3), 420, t);
      featherGrass(c, camX, W, .22, 274, H('#f4ecd0', .1), 14, t);
      c.fillStyle = H('#cfae52', .15); c.fillRect(0, 274, W, 40);
      each(camX, W, .34, 26, (x, i) => { if (hash(i + 3) < .55) tulip(c, x, 296, 1, ['#e0262e', '#f4c22a', '#e8542b'][((i % 3) + 3) % 3]); });
      featherGrass(c, camX, W, .42, 302, 'rgba(255,250,230,.85)', 10, t);
    },
    kzCharyn(c, camX, W, t) {
      const H = (col, d) => haze('kzCharyn', col, d);
      sun(c, W * .7, 110, 26, '#fff6dc', 'rgba(255,232,190,.6)');
      ridge(c, camX, W, .03, 210, 40, H('#b8a8b4', .5), 3, false);
      each(camX, W, .07, 130, (x, i) => castleRock(c, x, 236, 90 + hash(i) * 50, 70 + hash(i + 1) * 50, H('#d4885a', .45), H('#b8704a', .45)));
      each(camX, W, .15, 170, (x, i) => castleRock(c, x, 262, 110 + hash(i + 3) * 60, 100 + hash(i + 4) * 70, H('#c8643a', .25), H('#a24e2e', .25), H('#f0b080', .2)));
      c.fillStyle = H('#6aa8b0', .25); c.fillRect(0, 268, W, 10); // the Charyn River far below
      each(camX, W, .26, 60, (x, i) => { if (hash(i + 6) < .5) { c.fillStyle = H('#5f8a3a', .2); c.beginPath(); c.arc(x, 270, 9 + hash(i) * 5, 0, 7); c.arc(x + 9, 266, 8, 0, 7); c.fill(); } }); // Sogdian ash trees
      each(camX, W, .36, 300, (x, i) => castleRock(c, x, 300, 150, 70 + hash(i + 7) * 40, H('#b85a34', .1), H('#923e22', .1), H('#e89a6a', .1)));
    },
    kzIli(c, camX, W, t) {
      const H = (col, d) => haze('kzIli', col, d);
      sun(c, W * .3, 110, 26, '#fff7e4', 'rgba(255,236,200,.6)');
      each(camX, W, .03, 120, (x, i) => peak(c, x, 228, 90 + hash(i) * 60, 60 + hash(i + 1) * 40, H('#8a9cc0', .55), H('#7a8cb0', .55), '#ffffff')); // the Tian Shan, far away
      { const x = W * .5 - camX * .01; c.fillStyle = H('#e8c078', .4); c.beginPath(); c.moveTo(x - 320, 252); c.bezierCurveTo(x - 120, 252, x - 60, 200, x + 30, 204); c.bezierCurveTo(x + 120, 210, x + 200, 252, x + 340, 252); c.closePath(); c.fill(); } // the Singing Dune of Altyn-Emel
      c.fillStyle = H('#cdb878', .3); c.fillRect(0, 250, W, 22);
      c.fillStyle = H('#7fb8cc', .25); c.fillRect(0, 266, W, 30);
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 276 + (x % 3) * 6, 26, 2));
      c.strokeStyle = H('#9a8a4a', .15); c.lineWidth = 2; each(camX, W, .3, 10, (x, i) => { if (hash(i) < .6) { const h = 18 + hash(i + 1) * 16; c.beginPath(); c.moveTo(x, 300); c.quadraticCurveTo(x - 2, 300 - h * .6, x + Math.sin(t + i) * 3, 300 - h); c.stroke(); } }); // reeds
    },
    kzTianshan(c, camX, W, t) {
      const H = (col, d) => haze('kzTianshan', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      each(camX, W, .04, 110, (x, i) => snowPeak(c, x, 234, 170 + hash(i) * 60, 110 + hash(i + 1) * 60, H('#8a96b4', .4), H('#6e7a98', .4), H('#ffffff', .1))); // snowy peaks
      each(camX, W, .08, 150, (x, i) => peak(c, x, 244, 120 + hash(i + 2) * 50, 70 + hash(i + 3) * 40, H('#8a96b4', .35), H('#76829e', .35), H('#eef2fa', .2)));
      c.fillStyle = H('#4ab0b4', .3); c.fillRect(0, 244, W, 14); // Big Almaty Lake
      each(camX, W, .14, 18, (x, i) => spruce(c, x, 266, .7 + hash(i) * .25, H('#2f5a4a', .35)));
      mistBand(c, W, 262, 14, 'rgba(250,250,255,.7)');
      each(camX, W, .26, 26, (x, i) => spruce(c, x, 298, 1 + hash(i + 3) * .4, H('#244a3c', .15)));
    },
    kzAul(c, camX, W, t) {
      const H = (col, d) => haze('kzAul', col, d);
      sun(c, W * .72, 120, 28, '#fff6dc', 'rgba(255,236,190,.6)');
      each(camX, W, .03, 120, (x, i) => peak(c, x, 216, 120 + hash(i) * 60, 70 + hash(i + 1) * 40, H('#90a0c0', .5), H('#8090b0', .5), '#ffffff'));
      ridge(c, camX, W, .06, 246, 60, H('#79aa5a', .4), 3, false);
      each(camX, W, .1, 34, (x, i) => { if (hash(i + 2) < .35) spruce(c, x, 240 - hash(i) * 12, .45, H('#3a6a4a', .45)); });
      c.fillStyle = H('#8cc05a', .3); c.fillRect(0, 252, W, 60);
      each(camX, W, .14, 260, (x, i) => { if (hash(i + 4) < .7) yurt(c, x, 262, .7, H('#f4ecdc', .3), H('#b8322a', .3), H('#8a5a2a', .3)); });
      horseHerd(c, camX, W, .18, 272, H('#6a4a2e', .25), 380, t);
      each(camX, W, .3, 190, (x, i) => { if (hash(i + 6) < .75) yurt(c, x, 296, 1.15, H('#faf4e6', .1), H(['#c8102e', '#2a6ac8'][i & 1], .1), H('#9a6a32', .1), hash(i) < .5, t); });
    },
    kzRidge(c, camX, W, t) {
      const H = (col, d) => haze('kzRidge', col, d);
      beams(c, W, 'rgba(255,236,190,.3)');
      sun(c, W * .74, 246, 54, '#fff0b8', 'rgba(255,200,120,.75)'); // the sun just rising over the eastern edge of the steppe
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 290 - camX * .04) % (W + 340) + W + 340) % (W + 340) - 170, 70 + (i % 2) * 46, 150, H('#f6a890', .2), 'rgba(255,230,200,.7)');
      ridge(c, camX, W, .05, 252, 24, H('#a87a6a', .4), 6, false);
      c.fillStyle = H('#d8a85a', .3); c.fillRect(0, 254, W, 60);
      featherGrass(c, camX, W, .24, 276, 'rgba(255,240,200,.85)', 14, t);
      c.fillStyle = H('#cc9c4a', .15); c.fillRect(0, 278, W, 40);
      featherGrass(c, camX, W, .4, 300, 'rgba(255,246,220,.9)', 10, t);
    }
  });
  // ---- Thailand
  function sugarPalm(c, x, base, s, trunk, leaf) { // toddy palms stand above the rice fields of the central plains
    c.strokeStyle = trunk; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x + 2 * s, base - 70 * s); c.stroke();
    c.fillStyle = leaf; c.beginPath(); c.arc(x + 2 * s, base - 72 * s, 13 * s, 0, 7); c.fill();
    c.strokeStyle = leaf; c.lineWidth = 2 * s; for (let a = 0; a < 7; a++) { const an = a / 6 * Math.PI * 2; c.beginPath(); c.moveTo(x + 2 * s, base - 72 * s); c.lineTo(x + 2 * s + Math.cos(an) * 18 * s, base - 72 * s + Math.sin(an) * 14 * s); c.stroke(); }
  }
  function chofaRoof(c, x, y, w, h, col, trim, fg) { // a steep Thai temple roof in tiers, with chofa finials curling up at the ends
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const ww = w * (1 - k * .18), xx = x + (w - ww) / 2, yy = y - k * h * .42, hh = h * (1 - k * .2);
      c.fillStyle = k % 2 ? trim : col; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + ww * .5, yy - hh); c.lineTo(xx + ww, yy); c.closePath(); c.fill();
      if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 4.2; c.stroke(); }
      c.strokeStyle = '#ffd24a'; c.lineWidth = 2.1; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + ww * .5, yy - hh); c.lineTo(xx + ww, yy); c.stroke(); }
    const top = y - h * .84 - h * .8;
    const drawFinials = () => {
      c.beginPath(); c.moveTo(x + w * .5, top + 6); c.quadraticCurveTo(x + w * .5 + 2, top - 6, x + w * .5 + 8, top - 8);
      for (const [ex, d] of [[x, -1], [x + w, 1]]) { c.moveTo(ex, y); c.quadraticCurveTo(ex + d * 6, y - 2, ex + d * 6, y - 10); }
      c.stroke();
    };
    if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 4.8; drawFinials(); }
    c.strokeStyle = '#ffd24a'; c.lineWidth = 2.4; drawFinials();
    c.restore();
  }
  function lotusChedi(c, x, base, s, col, shade) { // Sukhothai's lotus-bud chedi
    c.fillStyle = col; c.fillRect(x - 18 * s, base - 10 * s, 36 * s, 10 * s); c.fillRect(x - 13 * s, base - 20 * s, 26 * s, 10 * s); c.fillRect(x - 8 * s, base - 42 * s, 16 * s, 22 * s);
    c.beginPath(); c.moveTo(x - 10 * s, base - 42 * s); c.quadraticCurveTo(x - 10 * s, base - 62 * s, x, base - 72 * s); c.quadraticCurveTo(x + 10 * s, base - 62 * s, x + 10 * s, base - 42 * s); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x, base - 72 * s); c.lineTo(x, base - 88 * s); c.stroke();
    c.fillStyle = shade; c.fillRect(x - 18 * s, base - 10 * s, 6 * s, 10 * s); c.fillRect(x - 8 * s, base - 42 * s, 4 * s, 22 * s);
  }
  function bellChedi(c, x, base, s, col, gold) { // a bell-shaped chedi with a tall spire
    c.fillStyle = col; c.fillRect(x - 20 * s, base - 8 * s, 40 * s, 8 * s);
    c.beginPath(); c.moveTo(x - 18 * s, base - 8 * s); c.quadraticCurveTo(x - 18 * s, base - 36 * s, x, base - 40 * s); c.quadraticCurveTo(x + 18 * s, base - 36 * s, x + 18 * s, base - 8 * s); c.closePath(); c.fill();
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - 5 * s, base - 40 * s); c.lineTo(x, base - 84 * s); c.lineTo(x + 5 * s, base - 40 * s); c.closePath(); c.fill();
  }
  function prang(c, x, base, s, col, shade) { // a corncob-shaped prang tower, like Wat Arun's
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 22 * s, base); c.lineTo(x - 16 * s, base - 40 * s); c.quadraticCurveTo(x - 14 * s, base - 96 * s, x, base - 110 * s); c.quadraticCurveTo(x + 14 * s, base - 96 * s, x + 16 * s, base - 40 * s); c.lineTo(x + 22 * s, base); c.closePath(); c.fill();
    c.strokeStyle = shade; c.lineWidth = 1.6 * s; for (let k = 1; k < 7; k++) { const y = base - 40 * s - k * 10 * s, hw = 16 * s * (1 - k * .1); c.beginPath(); c.moveTo(x - hw, y); c.lineTo(x + hw, y); c.stroke(); }
    c.beginPath(); c.moveTo(x, base - 110 * s); c.lineTo(x, base - 126 * s); c.stroke();
  }
  function teakTree(c, x, base, s, trunk, leaf) { c.strokeStyle = trunk; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - 70 * s); c.stroke(); c.fillStyle = leaf; for (const [dx, dy, r] of [[0, -86, 20], [-16, -72, 15], [16, -74, 15], [-8, -98, 12], [10, -96, 13]]) { c.beginPath(); c.ellipse(x + dx * s, base + dy * s, r * s, r * .8 * s, 0, 0, 7); c.fill(); } }
  function elephantSil(c, x, base, s, col, t) { c.fillStyle = col; const b = Math.sin(t * 1.5 + x) * 1.2;
    c.beginPath(); c.ellipse(x, base - 20 * s, 22 * s, 14 * s, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 22 * s, base - 22 * s, 10 * s, 10 * s, 0, 0, 7); c.fill();
    for (const dx of [-14, -4, 8, 16]) c.fillRect(x + dx * s, base - 12 * s, 6 * s, 12 * s);
    c.strokeStyle = col; c.lineWidth = 5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 30 * s, base - 20 * s); c.quadraticCurveTo(x + 36 * s, base - 8 * s + b, x + 33 * s, base - 2 * s); c.stroke();
    c.beginPath(); c.ellipse(x + 17 * s, base - 22 * s, 7 * s, 9 * s, 0, 0, 7); c.fillStyle = mix(col, '#000000', .1); c.fill(); }
  function longTail(c, x, y, s, hull, t) { c.fillStyle = hull; c.beginPath(); c.moveTo(x - 30 * s, y); c.lineTo(x + 26 * s, y); c.quadraticCurveTo(x + 38 * s, y - 2 * s, x + 40 * s, y - 10 * s); c.lineTo(x + 30 * s, y + 5 * s); c.lineTo(x - 26 * s, y + 5 * s); c.closePath(); c.fill();
    c.strokeStyle = '#e8b83a'; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(x + 40 * s, y - 10 * s); c.lineTo(x + 44 * s, y - 14 * s); c.stroke(); c.strokeStyle = hull; c.beginPath(); c.moveTo(x - 28 * s, y); c.lineTo(x - 42 * s, y + 6 * s); c.stroke(); }
  Object.assign(FAR, {
    thPlains(c, camX, W, t) {
      const H = (col, d) => haze('thPlains', col, d);
      sun(c, W * .76, 130, 30, '#fff3d0', 'rgba(255,220,160,.65)');
      ridge(c, camX, W, .04, 232, 26, H('#a8a8b8', .5), 2, false);
      each(camX, W, .08, 520, (x, i) => { if (hash(i + 3) < .6) prang(c, x, 240, .7, H('#c8a888', .45), H('#a8886a', .45)); }); // the old temple towers of Ayutthaya
      c.fillStyle = H('#a6cc5a', .3); c.fillRect(0, 240, W, 70);
      c.strokeStyle = H('#8ab048', .25); c.lineWidth = 2; for (let y = 250; y < 300; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } // paddy dykes
      each(camX, W, .2, 120, (x, i) => { if (hash(i) < .6) sugarPalm(c, x, 270, .9 + hash(i + 1) * .3, H('#5a4a3a', .2), H('#4a7a3a', .2)); });
      c.fillStyle = 'rgba(200,230,255,.35)'; each(camX, W, .3, 80, x => c.fillRect(x, 290, 40, 3));
      each(camX, W, .36, 40, (x, i) => { c.strokeStyle = H('#7fb84a', .1); c.lineWidth = 1.6; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x + k * 3, 302); c.lineTo(x + k * 3 + (k - 2) * 2, 290); c.stroke(); } });
    },
    thTeak(c, camX, W, t) {
      const H = (col, d) => haze('thTeak', col, d);
      ridge(c, camX, W, .04, 210, 70, H('#8aa880', .5), 2, false);
      each(camX, W, .1, 70, (x, i) => teakTree(c, x, 250, .8 + hash(i) * .3, H('#7a5a3a', .4), H('#6a9a4a', .4)));
      beams(c, W, 'rgba(255,250,215,.3)');
      mistBand(c, W, 246, 26, 'rgba(250,250,230,.8)');
      each(camX, W, .2, 640, (x, i) => { if (hash(i + 4) < .7) elephantSil(c, x, 276, 1, H('#6a6a72', .25), t); });
      each(camX, W, .3, 110, (x, i) => teakTree(c, x, 300, 1.2 + hash(i + 2) * .3, H('#6a4a30', .15), H('#4f8a3a', .15)));
    },
    thRiver(c, camX, W, t) {
      const H = (col, d) => haze('thRiver', col, d);
      sun(c, W * .3, 120, 26, '#fff7e4', 'rgba(255,236,200,.6)');
      each(camX, W, .06, 900, (x) => { prang(c, x + 200, 254, 1.2, H('#d8cbb8', .4), H('#b8a890', .4)); prang(c, x + 140, 254, .7, H('#d8cbb8', .45), H('#b8a890', .45)); prang(c, x + 260, 254, .7, H('#d8cbb8', .45), H('#b8a890', .45)); }); // Wat Arun on the far bank
      each(camX, W, .1, 180, (x, i) => { if (hash(i + 2) < .5) stiltHouse(c, x, 258, .8, H('#8a5a3a', .35), H('#a8663a', .35), H('#5a3a2a', .35)); });
      c.fillStyle = H('#8fb8b0', .3); c.fillRect(0, 258, W, 40);
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 270 + (x % 3) * 6, 26, 2));
      each(camX, W, .24, 520, (x, i) => { if (hash(i + 6) < .7) longTail(c, x, 282 + Math.sin(t + i) * 1.5, 1, H('#9a5a32', .15), t); });
    },
    thDoi(c, camX, W, t) {
      const H = (col, d) => haze('thDoi', col, d);
      sun(c, W * .32, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      ridge(c, camX, W, .03, 200, 110, H('#8a9ab4', .5), 3, false);
      cloudBank(c, camX, W, .06, 222, 'rgba(255,255,255,.9)', 22);
      each(camX, W, .1, 900, (x) => { bellChedi(c, x + 120, 236, .9, H('#8a6a8a', .4), H('#c8a850', .4)); bellChedi(c, x + 200, 236, .9, H('#6a8ab0', .4), H('#c8a850', .4)); }); // the twin royal chedis near the summit of Doi Inthanon
      ridge(c, camX, W, .14, 262, 60, H('#4f8a4a', .3), 7, false);
      cloudBank(c, camX, W, .2, 270, 'rgba(255,255,255,.92)', 24);
      each(camX, W, .3, 46, (x, i) => { c.fillStyle = H('#3f7a3a', .15); c.beginPath(); c.arc(x, 288, 16 + hash(i) * 8, 0, 7); c.fill(); });
    },
    thSukhothai(c, camX, W, t) {
      const H = (col, d) => haze('thSukhothai', col, d);
      sun(c, W * .7, 150, 30, '#fff0c8', 'rgba(255,220,160,.6)');
      ridge(c, camX, W, .04, 222, 40, H('#9a8aa0', .5), 5, false);
      each(camX, W, .1, 150, (x, i) => lotusChedi(c, x, 252, .8 + hash(i) * .3, H('#a89482', .4), H('#8a7666', .4)));
      c.fillStyle = H('#8fb8c0', .3); c.fillRect(0, 252, W, 18); // the moats and ponds of the old city
      each(camX, W, .18, 60, (x, i) => { if (hash(i + 3) < .5) lotus(c, x, 262, 1); });
      each(camX, W, .3, 200, (x, i) => { const k = hash(i + 5); if (k < .45) lotusChedi(c, x, 298, 1.3, H('#9a8270', .15), H('#7a6656', .15)); else if (k < .8) sugarPalm(c, x, 298, 1.1, H('#5a4a3a', .15), H('#4a7a3a', .15)); });
    },
    thHall(c, camX, W, t) {
      const H = (col, d) => haze('thHall', col, d);
      sun(c, W * .62, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 280 - camX * .06) % (W + 340) + W + 340) % (W + 340) - 170, 110 + (i % 2) * 40, 140, H('#ffd9a8', .2), 'rgba(255,248,230,.7)');
      each(camX, W, .14, 560, (x) => { c.fillStyle = H('#f4ecd8', .35); c.fillRect(x + 50, 222, 140, 34); chofaRoof(c, x + 30, 224, 180, 40, H('#c8322a', .35), H('#2f6a4a', .35)); });
      mistBand(c, W, 256, 18, 'rgba(255,236,190,.75)');
      cloudBank(c, camX, W, .36, 296, 'rgba(255,250,240,.95)', 18);
    }
  });
  // ---- Lanna (northern Thailand)
  function lannaHouse(c, x, base, s, wood, roof) { // a teak house on stilts with crossed kalae boards on the gable
    c.fillStyle = wood; for (const dx of [-16, 0, 16]) c.fillRect(x + dx * s - 1.5 * s, base - 12 * s, 3 * s, 12 * s);
    c.fillRect(x - 20 * s, base - 30 * s, 40 * s, 18 * s);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 26 * s, base - 28 * s); c.lineTo(x, base - 48 * s); c.lineTo(x + 26 * s, base - 28 * s); c.closePath(); c.fill();
    c.strokeStyle = roof; c.lineWidth = 2.4 * s; c.beginPath(); c.moveTo(x - 6 * s, base - 54 * s); c.lineTo(x + 3 * s, base - 46 * s); c.moveTo(x + 6 * s, base - 54 * s); c.lineTo(x - 3 * s, base - 46 * s); c.stroke(); // kalae
  }
  function lannaViharn(c, x, base, s, roof, wall, gold) { // a Lanna temple hall: low, sweeping roofs stepping down in layers
    c.fillStyle = wall; c.fillRect(x - 34 * s, base - 22 * s, 68 * s, 22 * s);
    for (let k = 2; k >= 0; k--) { const w = (54 + k * 14) * s, y = base - 22 * s - (2 - k) * 9 * s; c.fillStyle = k % 2 ? gold : roof;
      c.beginPath(); c.moveTo(x - w / 2 - 8 * s, y + 6 * s); c.lineTo(x - w * .22, y - 12 * s); c.lineTo(x + w * .22, y - 12 * s); c.lineTo(x + w / 2 + 8 * s, y + 6 * s); c.closePath(); c.fill(); }
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - 10 * s, base - 22 * s); c.lineTo(x, base - 34 * s); c.lineTo(x + 10 * s, base - 22 * s); c.fill();
    c.fillStyle = mix(wall, '#000000', .35); c.fillRect(x - 5 * s, base - 16 * s, 10 * s, 16 * s);
  }
  function tung(c, x, base, s, col, t, fg) { c.strokeStyle = fg ? FG_INK : '#6a4a2a'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - 50 * s); c.stroke();
    const sw = Math.sin(t * 2 + x) * 3 * s; c.fillStyle = col; c.beginPath(); c.moveTo(x, base - 48 * s); c.lineTo(x + 8 * s + sw, base - 48 * s); c.lineTo(x + 8 * s + sw * 1.4, base - 18 * s); c.lineTo(x + 4 * s + sw * 1.2, base - 22 * s); c.lineTo(x + sw, base - 18 * s); c.closePath(); c.fill();
    if (fg) { c.strokeStyle = FG_INK; c.lineWidth = 1.2; c.stroke(); } }
  function sandChedi(c, x, base, s, t) { c.fillStyle = '#e8d8b0'; c.beginPath(); c.moveTo(x - 12 * s, base); c.lineTo(x, base - 22 * s); c.lineTo(x + 12 * s, base); c.closePath(); c.fill();
    for (const [dx, col] of [[-6, '#e0306a'], [0, '#ffd24a'], [6, '#3a9adf']]) tung(c, x + dx * s, base - 8 * s, .5 * s, col, t); }
  Object.assign(FAR, {
    lnFields(c, camX, W, t) {
      const H = (col, d) => haze('lnFields', col, d);
      sun(c, W * .76, 120, 28, '#fff3d0', 'rgba(255,220,160,.6)');
      ridge(c, camX, W, .03, 210, 90, H('#8a96b0', .5), 2, false);
      ridge(c, camX, W, .07, 236, 50, H('#6a9a6a', .4), 5, false);
      { const x = W * .3 - camX * .008; bellChedi(c, x, 196 - 40 * ridgeY(camX * .03 + W * .3, 2, false) + 30, .6, H('#e8c050', .4), H('#e8c050', .4)); } // Doi Suthep's gold chedi far away
      c.fillStyle = H('#a6cc5a', .3); c.fillRect(0, 246, W, 70);
      c.strokeStyle = H('#8ab048', .25); c.lineWidth = 2; for (let y = 256; y < 300; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      each(camX, W, .2, 300, (x, i) => { if (hash(i + 2) < .7) lannaHouse(c, x, 272, 1, H('#8a5a32', .2), H('#6a3a22', .2)); });
      each(camX, W, .34, 40, (x, i) => { c.strokeStyle = H('#7fb84a', .1); c.lineWidth = 1.6; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x + k * 3, 302); c.lineTo(x + k * 3 + (k - 2) * 2, 290); c.stroke(); } });
    },
    lnMekong(c, camX, W, t) {
      const H = (col, d) => haze('lnMekong', col, d);
      sun(c, W * .3, 120, 26, '#fff7e4', 'rgba(255,236,200,.6)');
      ridge(c, camX, W, .03, 224, 70, H('#8aa0b4', .5), 3, false); // the hills of Laos and Myanmar across the water
      ridge(c, camX, W, .07, 248, 34, H('#6a9a74', .4), 6, false);
      c.fillStyle = H('#b8a878', .3); c.fillRect(0, 256, W, 44); // the wide brown Mekong
      c.fillStyle = 'rgba(255,255,255,.35)'; each(camX, W, .2, 90, x => c.fillRect(x, 268 + (x % 3) * 6, 26, 2));
      each(camX, W, .14, 900, (x) => { bellChedi(c, x + 200, 256, 1, H('#a8907a', .35), H('#c8a850', .35)); }); // the old brick chedis of Chiang Saen
      each(camX, W, .24, 560, (x, i) => { if (hash(i + 6) < .7) longTail(c, x, 284 + Math.sin(t + i) * 1.5, 1, H('#7a4a2a', .15), t); });
    },
    lnSuthep(c, camX, W, t) {
      const H = (col, d) => haze('lnSuthep', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      ridge(c, camX, W, .03, 210, 110, H('#7a9a8a', .45), 4, false);
      { const x = W * .6 - camX * .01; bellChedi(c, x, 150, 1.1, H('#f2c040', .2), H('#f2c040', .2)); c.fillStyle = H('#c8322a', .3); c.fillRect(x - 40, 150, 80, 6); } // the golden chedi of Wat Phra That Doi Suthep
      cloudBank(c, camX, W, .08, 236, 'rgba(255,255,255,.9)', 22);
      ridge(c, camX, W, .14, 262, 50, H('#4f8a4a', .3), 7, false);
      cloudBank(c, camX, W, .2, 272, 'rgba(255,255,255,.92)', 24);
      each(camX, W, .3, 46, (x, i) => { c.fillStyle = H('#3f7a3a', .15); c.beginPath(); c.arc(x, 290, 16 + hash(i) * 8, 0, 7); c.fill(); });
    },
    lnCity(c, camX, W, t) {
      const H = (col, d) => haze('lnCity', col, d);
      sun(c, W * .7, 150, 30, '#fff0c8', 'rgba(255,220,160,.6)');
      ridge(c, camX, W, .03, 200, 80, H('#8a8aa8', .5), 4, false);
      each(camX, W, .1, 190, (x, i) => lannaViharn(c, x, 246, .8, H('#8a3a2a', .4), H('#f0e4d0', .4), H('#d8a838', .4)));
      c.fillStyle = H('#7fa8b0', .3); c.fillRect(0, 248, W, 12); // the old city moat
      c.fillStyle = H('#b8603a', .3); each(camX, W, .14, 120, x => { c.fillRect(x, 238, 90, 12); for (let k = 0; k < 6; k++) c.fillRect(x + k * 16, 232, 9, 6); }); // the old brick city wall
      each(camX, W, .3, 240, (x, i) => { if (hash(i + 4) < .6) lannaViharn(c, x, 292, 1.2, H('#7a2a1a', .12), H('#f4ead8', .12), H('#e0b040', .12)); else sandChedi(c, x, 296, 1.4, t); });
      each(camX, W, .44, 70, (x, i) => tung(c, x, 304, 1.2, ['#e0306a', '#ffd24a', '#3a9adf', '#3ab86a'][i & 3], t));
    }
  });
  // ---- Tibet and the Himalaya
  const LUNGTA = ['#2a6ad8', '#ffffff', '#d8282a', '#2fa04a', '#f2c418']; // prayer flags: blue, white, red, green, yellow
  function prayerFlags(c, x0, y0, x1, y1, sag, t, s = 1, fg) {
    c.strokeStyle = fg ? FG_INK : 'rgba(80,60,40,.6)'; c.lineWidth = fg ? 1.4 : 1; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); c.stroke();
    const n = Math.max(3, Math.floor(Math.abs(x1 - x0) / (12 * s)));
    for (let i = 1; i < n; i++) { const k = i / n, x = (1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (x0 + x1) / 2 + k * k * x1, y = (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * ((y0 + y1) / 2 + sag) + k * k * y1, w = Math.sin(t * 3 + i) * 1.5 * s;
      c.fillStyle = LUNGTA[((i % 5) + 5) % 5]; c.fillRect(x - 4 * s, y, 8 * s, 10 * s + w);
      if (fg) { c.strokeStyle = 'rgba(61,33,24,.55)'; c.lineWidth = 1; c.strokeRect(x - 4 * s, y, 8 * s, 10 * s + w); } }
  }
  function chorten(c, x, base, s, col, gold) { // a white stupa
    c.fillStyle = col; c.fillRect(x - 16 * s, base - 8 * s, 32 * s, 8 * s); c.fillRect(x - 12 * s, base - 16 * s, 24 * s, 8 * s);
    c.beginPath(); c.moveTo(x - 10 * s, base - 16 * s); c.quadraticCurveTo(x - 10 * s, base - 32 * s, x, base - 32 * s); c.quadraticCurveTo(x + 10 * s, base - 32 * s, x + 10 * s, base - 16 * s); c.closePath(); c.fill();
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - 3.5 * s, base - 32 * s); c.lineTo(x, base - 50 * s); c.lineTo(x + 3.5 * s, base - 32 * s); c.closePath(); c.fill(); c.beginPath(); c.arc(x, base - 52 * s, 2.5 * s, 0, 7); c.fill();
  }
  function tibHouse(c, x, base, s, wall, trim, wood) { // whitewashed, walls leaning in, dark window frames, firewood on the roof
    c.fillStyle = wall; c.beginPath(); c.moveTo(x - 24 * s, base); c.lineTo(x - 21 * s, base - 30 * s); c.lineTo(x + 21 * s, base - 30 * s); c.lineTo(x + 24 * s, base); c.closePath(); c.fill();
    c.fillStyle = trim; c.fillRect(x - 21 * s, base - 33 * s, 42 * s, 4 * s);
    c.fillStyle = wood; for (let i = 0; i < 6; i++) c.fillRect(x - 18 * s + i * 6 * s, base - 39 * s, 5 * s, 6 * s);
    c.fillStyle = '#2a2420'; for (const dx of [-12, 8]) { c.beginPath(); c.moveTo(x + dx * s - 3 * s, base - 14 * s); c.lineTo(x + dx * s - 2 * s, base - 22 * s); c.lineTo(x + dx * s + 6 * s, base - 22 * s); c.lineTo(x + dx * s + 7 * s, base - 14 * s); c.closePath(); c.fill(); }
  }
  function monastery(c, x, base, s, wall, red, gold) { // a hilltop gompa: white wings, a red centre, gold roof
    tibHouse(c, x - 34 * s, base, s, wall, red, wall); tibHouse(c, x + 34 * s, base, s, wall, red, wall);
    c.fillStyle = red; c.beginPath(); c.moveTo(x - 22 * s, base); c.lineTo(x - 18 * s, base - 48 * s); c.lineTo(x + 18 * s, base - 48 * s); c.lineTo(x + 22 * s, base); c.closePath(); c.fill();
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - 16 * s, base - 48 * s); c.lineTo(x, base - 60 * s); c.lineTo(x + 16 * s, base - 48 * s); c.closePath(); c.fill(); c.fillRect(x - 1.5 * s, base - 70 * s, 3 * s, 10 * s);
  }
  function yak(c, x, base, s, col, t) { c.fillStyle = col; const b = Math.sin(t + x) * .8;
    c.beginPath(); c.ellipse(x, base - 12 * s, 14 * s, 8 * s, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x - 6 * s, base - 16 * s, 8 * s, 6 * s, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x + 15 * s, base - 11 * s + b, 5 * s, 4.5 * s, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x - 12 * s, base - 6 * s); for (let k = 0; k <= 6; k++) c.lineTo(x - 12 * s + k * 4 * s, base - (k % 2 ? 1 : 4) * s); c.lineTo(x + 12 * s, base - 8 * s); c.fill(); // shaggy skirt of hair
    c.strokeStyle = col; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(x + 14 * s, base - 15 * s); c.quadraticCurveTo(x + 12 * s, base - 21 * s, x + 16 * s, base - 22 * s); c.stroke(); }
  function rhodo(c, x, base, s, trunk, leaf, flower) { c.strokeStyle = trunk; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x - 4 * s, base - 20 * s, x + 2 * s, base - 36 * s); c.stroke();
    c.fillStyle = leaf; for (const [dx, dy, r] of [[0, -44, 16], [-14, -34, 12], [13, -36, 12]]) { c.beginPath(); c.arc(x + dx * s, base + dy * s, r * s, 0, 7); c.fill(); }
    c.fillStyle = flower; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + Math.cos(i * 2.4) * 14 * s, base - 40 * s + Math.sin(i * 2.4) * 10 * s, 3 * s, 0, 7); c.fill(); } }
  function snowPeak(c, x, base, w, h, rock, shade, snow) { // a jagged Himalayan peak with a snow cap
    c.fillStyle = rock; c.beginPath(); c.moveTo(x - w / 2, base + 40); c.lineTo(x - w * .18, base - h * .62); c.lineTo(x - w * .08, base - h * .7); c.lineTo(x, base - h); c.lineTo(x + w * .12, base - h * .76); c.lineTo(x + w * .22, base - h * .58); c.lineTo(x + w / 2, base + 40); c.closePath(); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(x - w / 2, base + 40); c.lineTo(x - w * .18, base - h * .62); c.lineTo(x - w * .08, base - h * .7); c.lineTo(x, base - h); c.lineTo(x - w * .04, base - h * .3); c.lineTo(x - w * .1, base + 40); c.closePath(); c.fill();
    c.fillStyle = snow; c.beginPath(); c.moveTo(x - w * .13, base - h * .66); c.lineTo(x - w * .08, base - h * .7); c.lineTo(x, base - h); c.lineTo(x + w * .12, base - h * .76); c.lineTo(x + w * .15, base - h * .7);
    c.lineTo(x + w * .07, base - h * .66); c.lineTo(x + w * .03, base - h * .72); c.lineTo(x - w * .02, base - h * .6); c.lineTo(x - w * .07, base - h * .66); c.closePath(); c.fill();
  }
  function cairn(c, x, base, s, col) { c.fillStyle = col; for (const [w, h, y] of [[16, 6, 0], [12, 5, 6], [8, 4, 11], [5, 3, 15]]) { c.beginPath(); c.ellipse(x, base - (y + h / 2) * s, w / 2 * s, h / 2 * s, 0, 0, 7); c.fill(); } }
  Object.assign(FAR, {
    boBarley(c, camX, W, t) {
      const H = (col, d) => haze('boBarley', col, d);
      sun(c, W * .78, 100, 26, '#fffaf0', 'rgba(255,250,230,.6)');
      each(camX, W, .03, 140, (x, i) => snowPeak(c, x, 224, 220 + hash(i) * 60, 70 + hash(i + 1) * 40, H('#a8907a', .45), H('#8f7a66', .45), H('#f4eee4', .3))); // bare brown mountains, dusted with snow
      each(camX, W, .07, 700, (x, i) => { if (hash(i + 3) < .7) monastery(c, x, 236, .8, H('#f4eee4', .4), H('#8a2a2a', .4), H('#d8a838', .4)); });
      c.fillStyle = H('#e0c060', .3); c.fillRect(0, 242, W, 70);
      each(camX, W, .16, 220, (x, i) => { if (hash(i + 5) < .6) yak(c, x, 264, 1, H('#3a3030', .25), t); });
      each(camX, W, .2, 420, (x, i) => { if (hash(i + 2) < .7) { c.strokeStyle = H('#6a5a4a', .2); c.lineWidth = 2; c.beginPath(); c.moveTo(x, 274); c.lineTo(x, 220); c.stroke(); prayerFlags(c, x, 222, x + 180, 248, 14, t); } });
      c.strokeStyle = H('#c8a040', .1); c.lineWidth = 1.5; each(camX, W, .34, 12, (x, i) => { c.beginPath(); c.moveTo(x, 302); c.lineTo(x + 2, 286 - hash(i) * 6); c.stroke(); }); // barley stalks
    },
    boRhodo(c, camX, W, t) {
      const H = (col, d) => haze('boRhodo', col, d);
      each(camX, W, .03, 160, (x, i) => snowPeak(c, x, 204, 200 + hash(i) * 50, 110 + hash(i + 1) * 40, H('#8a96b4', .45), H('#6e7a98', .45), H('#ffffff', .2)));
      ridge(c, camX, W, .06, 234, 60, H('#6a8a6a', .45), 3, false);
      each(camX, W, .12, 60, (x, i) => rhodo(c, x, 256, .8 + hash(i) * .3, H('#5a4030', .35), H('#4a7a4a', .35), H(['#d8283a', '#f06a8a', '#ffffff'][((i % 3) + 3) % 3], .3)));
      mistBand(c, W, 252, 22, 'rgba(250,250,240,.8)');
      each(camX, W, .3, 80, (x, i) => rhodo(c, x, 300, 1.3 + hash(i + 2) * .3, H('#4a3020', .15), H('#3f6a3a', .15), H(['#d8283a', '#e84a6a'][((i % 2) + 2) % 2], .1)));
    },
    boRiver(c, camX, W, t) {
      const H = (col, d) => haze('boRiver', col, d);
      sun(c, W * .3, 110, 24, '#fffaf0', 'rgba(255,250,230,.6)');
      each(camX, W, .03, 130, (x, i) => snowPeak(c, x, 230, 200 + hash(i) * 60, 80 + hash(i + 1) * 50, H('#a89a8a', .45), H('#8a7e70', .45), H('#ffffff', .2)));
      c.fillStyle = H('#c8b888', .3); c.fillRect(0, 244, W, 20); // sandy river flats
      c.fillStyle = H('#7aaad0', .3); c.fillRect(0, 262, W, 34);
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 272 + (x % 3) * 6, 26, 2));
      each(camX, W, .24, 520, (x, i) => { if (hash(i + 6) < .7) { const y = 282 + Math.sin(t + i) * 1.5; c.fillStyle = H('#6a4a30', .15); c.beginPath(); c.ellipse(x, y, 16, 6, 0, 0, Math.PI); c.fill(); c.strokeStyle = H('#6a4a30', .15); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y - 12); c.lineTo(x + 10, y + 4); c.stroke(); } }); // yak-hide coracles
    },
    boPeaks(c, camX, W, t) {
      const H = (col, d) => haze('boPeaks', col, d);
      sun(c, W * .3, 80, 22, '#fffaf0', 'rgba(255,250,240,.6)');
      { const x = W * .62 - camX * .008; snowPeak(c, x, 220, 300, 190, H('#8a96b4', .3), H('#6a7694', .3), '#ffffff'); } // Chomolungma, always in view
      each(camX, W, .05, 120, (x, i) => snowPeak(c, x, 236, 170 + hash(i) * 60, 90 + hash(i + 1) * 60, H('#8a94b0', .35), H('#6e7894', .35), H('#ffffff', .1)));
      cloudBank(c, camX, W, .1, 246, 'rgba(255,255,255,.9)', 22);
      each(camX, W, .18, 360, (x, i) => { if (hash(i + 3) < .7) { cairn(c, x, 268, 1.2, H('#7a7068', .2)); prayerFlags(c, x, 248, x + 150, 262, 10, t); c.strokeStyle = H('#6a5a4a', .2); c.lineWidth = 2; c.beginPath(); c.moveTo(x, 268); c.lineTo(x, 246); c.stroke(); } });
      cloudBank(c, camX, W, .24, 286, 'rgba(255,255,255,.92)', 26);
    },
    boVillage(c, camX, W, t) {
      const H = (col, d) => haze('boVillage', col, d);
      sun(c, W * .7, 110, 26, '#fffaf0', 'rgba(255,250,230,.6)');
      each(camX, W, .03, 150, (x, i) => snowPeak(c, x, 220, 220 + hash(i) * 60, 90 + hash(i + 1) * 40, H('#b8a490', .45), H('#9a8874', .45), H('#ffffff', .3)));
      each(camX, W, .07, 600, (x) => { c.fillStyle = H('#a89078', .4); c.beginPath(); c.moveTo(x - 80, 244); c.quadraticCurveTo(x, 196, x + 80, 244); c.fill(); monastery(c, x, 214, .7, H('#f4eee4', .4), H('#8a2a2a', .4), H('#d8a838', .4)); }); // a gompa on its rocky hill
      c.fillStyle = H('#9cc05a', .3); c.fillRect(0, 244, W, 20); // green barley fields
      each(camX, W, .18, 110, (x, i) => tibHouse(c, x, 270, 1, H('#f6f0e6', .2), H('#8a2a2a', .2), H('#8a6a42', .2)));
      each(camX, W, .3, 240, (x, i) => { if (hash(i + 4) < .6) chorten(c, x, 298, 1.1, H('#fbf8f2', .12), H('#d8a838', .12)); });
      each(camX, W, .3, 240, (x, i) => { if (hash(i + 7) < .5) prayerFlags(c, x + 60, 248, x + 220, 252, 16, t); });
    },
    boPalace(c, camX, W, t) {
      const H = (col, d) => haze('boPalace', col, d);
      sun(c, W * .62, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      each(camX, W, .03, 160, (x, i) => snowPeak(c, x, 224, 220 + hash(i) * 50, 100 + hash(i + 1) * 40, H('#b8a8c0', .35), H('#9a8aa8', .35), H('#ffffff', .2)));
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 280 - camX * .06) % (W + 340) + W + 340) % (W + 340) - 170, 110 + (i % 2) * 40, 140, H('#ffd9a8', .2), 'rgba(255,248,230,.7)');
      mistBand(c, W, 252, 20, 'rgba(255,236,200,.75)');
      cloudBank(c, camX, W, .36, 296, 'rgba(255,250,240,.95)', 18);
    }
  });
  // ---- Mongolia
  function ger(c, x, base, s, t, smoke) { yurt(c, x, base, s, '#faf6ec', '#3a6ac0', '#e8782a', smoke, t); }
  function ovoo(c, x, base, s, t) { cairn(c, x, base, 1.6 * s, '#8a8078'); c.strokeStyle = '#6a5a4a'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x, base - 26 * s); c.lineTo(x, base - 44 * s); c.stroke();
    c.fillStyle = '#4a9ae8'; const w = Math.sin(t * 3 + x) * 2 * s; c.beginPath(); c.moveTo(x, base - 42 * s); c.lineTo(x + 12 * s + w, base - 38 * s); c.lineTo(x + 10 * s + w, base - 34 * s); c.lineTo(x, base - 36 * s); c.closePath(); c.fill(); }
  function dune(c, x, base, w, h, col, shade) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, base); c.quadraticCurveTo(x - w * .1, base - h * 1.2, x + w * .08, base - h); c.quadraticCurveTo(x + w * .25, base - h * .7, x + w / 2, base); c.closePath(); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(x + w * .08, base - h); c.quadraticCurveTo(x + w * .25, base - h * .7, x + w / 2, base); c.lineTo(x + w * .1, base); c.closePath(); c.fill(); }
  Object.assign(FAR, {
    mnSteppe(c, camX, W, t) {
      const H = (col, d) => haze('mnSteppe', col, d);
      sun(c, W * .82, 236, 34, '#fff1c8', 'rgba(255,214,150,.75)');
      ridge(c, camX, W, .04, 240, 40, H('#9a9aa8', .45), 2, false);
      ridge(c, camX, W, .08, 250, 26, H('#8ab05a', .4), 5, false);
      each(camX, W, .1, 600, (x, i) => { if (hash(i + 2) < .6) ovoo(c, x, 248, .8, t); });
      c.fillStyle = H('#a8cc5a', .3); c.fillRect(0, 254, W, 60);
      each(camX, W, .16, 380, (x, i) => { if (hash(i + 3) < .7) ger(c, x, 268, .7, t, hash(i) < .5); });
      horseHerd(c, camX, W, .22, 282, H('#6a4a2e', .2), 300, t);
      featherGrass(c, camX, W, .4, 302, 'rgba(240,250,220,.8)', 12, t);
    },
    mnGobi(c, camX, W, t) {
      const H = (col, d) => haze('mnGobi', col, d);
      sun(c, W * .7, 110, 28, '#fff6dc', 'rgba(255,232,190,.6)');
      each(camX, W, .03, 260, (x, i) => dune(c, x, 232, 420, 60 + hash(i) * 40, H('#e8c080', .45), H('#d0a468', .45))); // the singing dunes of Khongoryn Els
      each(camX, W, .12, 170, (x, i) => castleRock(c, x, 264, 120 + hash(i + 3) * 60, 70 + hash(i + 4) * 50, H('#d8683a', .25), H('#b04e2a', .25), H('#f4a070', .2))); // the Flaming Cliffs
      c.fillStyle = H('#e0b070', .2); c.fillRect(0, 266, W, 40);
      each(camX, W, .3, 340, (x, i) => { if (hash(i + 5) < .5) { c.fillStyle = H('#8a7a5a', .15); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + k * 9, 296 - Math.abs(k - 2) * 3, 6, 0, 7); c.fill(); } } }); // saxaul shrubs
    },
    mnOrkhon(c, camX, W, t) {
      const H = (col, d) => haze('mnOrkhon', col, d);
      sun(c, W * .3, 110, 26, '#fff7e4', 'rgba(255,236,200,.6)');
      ridge(c, camX, W, .04, 220, 70, H('#7a9a7a', .45), 3, false);
      each(camX, W, .08, 30, (x, i) => { if (hash(i + 1) < .4) larch(c, x, 236 - hash(i) * 10, .5, H('#3a6a4a', .4)); });
      ridge(c, camX, W, .1, 250, 30, H('#8ab85a', .35), 6, false);
      c.fillStyle = H('#7ab0d0', .3); c.fillRect(0, 258, W, 38);
      c.fillStyle = 'rgba(255,255,255,.45)'; each(camX, W, .2, 90, x => c.fillRect(x, 270 + (x % 3) * 6, 26, 2));
      each(camX, W, .22, 420, (x, i) => { if (hash(i + 4) < .6) ger(c, x, 256, .55, t); });
    },
    mnAltai(c, camX, W, t) {
      const H = (col, d) => haze('mnAltai', col, d);
      sun(c, W * .3, 90, 22, '#fffaf0', 'rgba(255,240,230,.6)');
      each(camX, W, .04, 110, (x, i) => snowPeak(c, x, 234, 170 + hash(i) * 60, 110 + hash(i + 1) * 60, H('#8a96b4', .4), H('#6e7a98', .4), H('#ffffff', .1)));
      each(camX, W, .14, 18, (x, i) => larch(c, x, 266, .7 + hash(i) * .25, H('#4a6a3a', .35)));
      mistBand(c, W, 262, 14, 'rgba(250,250,255,.7)');
      each(camX, W, .26, 26, (x, i) => larch(c, x, 298, 1 + hash(i + 3) * .4, H('#3a5a2e', .15)));
    },
    mnCamp(c, camX, W, t) {
      const H = (col, d) => haze('mnCamp', col, d);
      sun(c, W * .72, 120, 28, '#fff6dc', 'rgba(255,236,190,.6)');
      ridge(c, camX, W, .04, 230, 60, H('#8a9a8a', .45), 3, false);
      ridge(c, camX, W, .07, 250, 30, H('#7aaa5a', .4), 4, false);
      c.fillStyle = H('#8cc05a', .3); c.fillRect(0, 254, W, 60);
      each(camX, W, .14, 240, (x, i) => { if (hash(i + 4) < .7) ger(c, x, 266, .75, t); });
      each(camX, W, .3, 200, (x, i) => { if (hash(i + 6) < .75) ger(c, x, 298, 1.2, t, hash(i) < .5); else ovoo(c, x, 298, 1, t); });
    },
    mnHill(c, camX, W, t) {
      const H = (col, d) => haze('mnHill', col, d);
      beams(c, W, 'rgba(255,236,190,.3)');
      sun(c, W * .74, 246, 54, '#fff0b8', 'rgba(255,200,120,.75)');
      for (let i = 0; i < 4; i++) flatCloud(c, ((i * 290 - camX * .04) % (W + 340) + W + 340) % (W + 340) - 170, 70 + (i % 2) * 46, 150, H('#f6a890', .2), 'rgba(255,230,200,.7)');
      each(camX, W, .03, 180, (x, i) => snowPeak(c, x, 248, 160, 50 + hash(i) * 30, H('#a87a8a', .45), H('#8a6a7a', .45), H('#ffd8a0', .2))); // the mountain tops, lit first by the sun
      c.fillStyle = H('#b0c860', .3); c.fillRect(0, 254, W, 60);
      featherGrass(c, camX, W, .24, 276, 'rgba(255,240,200,.85)', 14, t);
      each(camX, W, .3, 520, (x, i) => { if (hash(i + 2) < .5) ovoo(c, x, 296, 1.2, t); });
    }
  });
  // ---- The Gurung hills of Nepal
  function slateHouse(c, x, base, s, stone, slate, wood) { // a Gurung stone house with a grey slate roof and a wooden verandah
    c.fillStyle = stone; c.fillRect(x - 22 * s, base - 22 * s, 44 * s, 22 * s);
    c.fillStyle = slate; c.beginPath(); c.moveTo(x - 27 * s, base - 21 * s); c.lineTo(x - 14 * s, base - 34 * s); c.lineTo(x + 14 * s, base - 34 * s); c.lineTo(x + 27 * s, base - 21 * s); c.closePath(); c.fill();
    c.fillStyle = wood; c.fillRect(x - 6 * s, base - 14 * s, 8 * s, 14 * s); c.fillRect(x + 8 * s, base - 16 * s, 8 * s, 6 * s);
    c.strokeStyle = mix(stone, '#000000', .2); c.lineWidth = 1 * s; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - 22 * s, base - k * 5.5 * s); c.lineTo(x + 22 * s, base - k * 5.5 * s); c.stroke(); }
  }
  function fishtail(c, x, base, s, rock, snow) { // Machhapuchhre: a tall, sharp double-pointed peak
    c.fillStyle = rock; c.beginPath(); c.moveTo(x - 120 * s, base + 30); c.lineTo(x - 10 * s, base - 170 * s); c.lineTo(x + 4 * s, base - 150 * s); c.lineTo(x + 16 * s, base - 176 * s); c.lineTo(x + 120 * s, base + 30); c.closePath(); c.fill();
    c.fillStyle = snow; c.beginPath(); c.moveTo(x - 34 * s, base - 120 * s); c.lineTo(x - 10 * s, base - 170 * s); c.lineTo(x + 4 * s, base - 150 * s); c.lineTo(x + 16 * s, base - 176 * s); c.lineTo(x + 44 * s, base - 116 * s); c.lineTo(x + 14 * s, base - 128 * s); c.lineTo(x - 4 * s, base - 112 * s); c.closePath(); c.fill();
  }
  function swingBridge(c, x0, x1, y, sag, t) { c.strokeStyle = 'rgba(70,60,50,.7)'; c.lineWidth = 1.6; for (const dy of [0, -10]) { c.beginPath(); c.moveTo(x0, y + dy); c.quadraticCurveTo((x0 + x1) / 2, y + dy + sag, x1, y + dy); c.stroke(); }
    prayerFlags(c, x0, y - 12, x1, y - 12, sag, t, .8); }
  function ghatuFire(c, x, base, t) { const g = c.createRadialGradient(x, base - 20, 4, x, base - 20, 90); g.addColorStop(0, 'rgba(255,200,90,.7)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, base - 20, 90, 0, 7); c.fill();
    for (let i = 0; i < 5; i++) { const h = 22 + Math.sin(t * 9 + i) * 6; c.fillStyle = i % 2 ? '#ffcc3a' : '#ff6a2a'; c.beginPath(); c.moveTo(x - 10 + i * 5, base); c.quadraticCurveTo(x - 12 + i * 5, base - h * .6, x - 8 + i * 5, base - h); c.quadraticCurveTo(x - 4 + i * 5, base - h * .5, x - 2 + i * 5, base); c.fill(); } }
  Object.assign(FAR, {
    tmTerraces(c, camX, W, t) {
      const H = (col, d) => haze('tmTerraces', col, d);
      sun(c, W * .76, 100, 26, '#fffaf0', 'rgba(255,250,230,.6)');
      each(camX, W, .02, 150, (x, i) => snowPeak(c, x, 190, 200 + hash(i) * 60, 100 + hash(i + 1) * 40, H('#8a96b4', .45), H('#6e7a98', .45), H('#ffffff', .1)));
      for (let k = 0; k < 5; k++) { const y = 214 + k * 17; ridge(c, camX, W, .05 + k * .04, y, 22 - k * 2, H(['#6a9a5a', '#7aaa58', '#86b456', '#92be54', '#9cc852'][k], .4 - k * .06), 3 + k, false, H('#c8e098', .3)); } // terraces climbing the hillside
      each(camX, W, .14, 260, (x, i) => { if (hash(i + 3) < .6) slateHouse(c, x, 262 - hash(i) * 14, .8, H('#c8beb0', .3), H('#5a5e66', .3), H('#7a4a2a', .3)); });
    },
    tmRiver(c, camX, W, t) {
      const H = (col, d) => haze('tmRiver', col, d);
      sun(c, W * .3, 110, 24, '#fffaf0', 'rgba(255,250,230,.6)');
      ridge(c, camX, W, .03, 210, 120, H('#5f8a6a', .45), 3, true); // steep green gorge walls
      ridge(c, camX, W, .08, 246, 60, H('#4f7a5a', .35), 6, true);
      each(camX, W, .1, 700, (x) => swingBridge(c, x - 120, x + 160, 232, 30, t));
      c.fillStyle = H('#9cc8d8', .3); c.fillRect(0, 262, W, 34);
      c.fillStyle = 'rgba(255,255,255,.6)'; each(camX, W, .22, 60, (x, i) => { c.beginPath(); c.ellipse(x, 270 + (i % 3) * 7, 14, 2.5, 0, 0, 7); c.fill(); }); // white water
    },
    tmPeaks(c, camX, W, t) {
      const H = (col, d) => haze('tmPeaks', col, d);
      sun(c, W * .28, 80, 22, '#fffaf0', 'rgba(255,250,240,.6)');
      each(camX, W, .03, 150, (x, i) => snowPeak(c, x, 220, 220 + hash(i) * 50, 120 + hash(i + 1) * 40, H('#8a96b4', .4), H('#6e7a98', .4), H('#ffffff', .1))); // the Annapurna range
      fishtail(c, W * .6 - camX * .008, 236, 1, H('#7a86a4', .3), '#ffffff'); // Machhapuchhre, always in view
      cloudBank(c, camX, W, .1, 250, 'rgba(255,255,255,.9)', 22);
      ridge(c, camX, W, .16, 270, 40, H('#5a8a4a', .25), 7, false);
      cloudBank(c, camX, W, .24, 286, 'rgba(255,255,255,.92)', 26);
    },
    tmVillage(c, camX, W, t) {
      const H = (col, d) => haze('tmVillage', col, d);
      sun(c, W * .7, 100, 26, '#fffaf0', 'rgba(255,250,230,.6)');
      fishtail(c, W * .32 - camX * .008, 200, .8, H('#7a86a4', .35), '#ffffff');
      each(camX, W, .03, 160, (x, i) => snowPeak(c, x, 206, 200 + hash(i) * 50, 90 + hash(i + 1) * 30, H('#8a96b4', .45), H('#6e7a98', .45), H('#ffffff', .1)));
      ridge(c, camX, W, .07, 240, 40, H('#6a9a5a', .4), 4, false);
      each(camX, W, .12, 90, (x, i) => slateHouse(c, x, 252 - (i % 3) * 8, .75, H('#c8beb0', .35), H('#5a5e66', .35), H('#7a4a2a', .35)));
      each(camX, W, .3, 120, (x, i) => slateHouse(c, x, 296, 1.25, H('#d0c6b8', .12), H('#4f535a', .12), H('#6a3a22', .12)));
      each(camX, W, .3, 360, (x, i) => { if (hash(i + 4) < .6) prayerFlags(c, x, 238, x + 200, 244, 18, t); });
    },
    tmHall(c, camX, W, t) { // night before Lhosar: stars, a big fire, people's lanterns
      const H = (col, d) => haze('tmHall', col, d);
      c.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { const x = (hash(i) * W * 1.5 - camX * .01) % W, y = hash(i + 9) * 180; c.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * 2 + i)); c.fillRect(x, y, 1.6, 1.6); } c.globalAlpha = 1;
      c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(W * .2, 70, 16, 0, 7); c.fill();
      each(camX, W, .03, 160, (x, i) => snowPeak(c, x, 220, 220 + hash(i) * 50, 110 + hash(i + 1) * 40, H('#4a4a7a', .2), H('#3a3a66', .2), H('#c8c8e8', .2)));
      ridge(c, camX, W, .08, 252, 30, H('#3a4a4a', .2), 6, false);
      each(camX, W, .14, 120, (x, i) => slateHouse(c, x, 262, .8, H('#8a8078', .2), H('#3a3e46', .2), H('#e8a040', .1)));
      each(camX, W, .24, 600, (x) => ghatuFire(c, x, 296, t));
    }
  });
  // The Lhosar finish: a stone gateway hung with prayer flags, with a fire and a banner.
  function lhosarGate(c, f, t, label = 'Tamu Lhosar', water) {
    if (water) { for (let i = 0; i < 30; i++) { const k = (t * .8 + i / 30) % 1, x = f + 250 + Math.sin(i * 2.1) * 50 * k, y = GY - 20 - Math.sin(Math.PI * k) * 150; c.fillStyle = 'rgba(120,200,255,' + (1 - k * .7) + ')'; c.beginPath(); c.arc(x, y, 3 + (i % 3), 0, 7); c.fill(); } }
    else ghatuFire(c, f + 260, GY, t);
    c.fillStyle = '#b8ae9e'; c.strokeStyle = INK; c.lineWidth = 2.5;
    for (const dx of [-10, 180]) { c.beginPath(); c.rect(f + dx, GY - 160, 30, 160); c.fill(); c.stroke(); c.strokeStyle = 'rgba(60,50,40,.4)'; c.lineWidth = 1; for (let y = GY - 150; y < GY; y += 14) { c.beginPath(); c.moveTo(f + dx, y); c.lineTo(f + dx + 30, y); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 2.5; }
    c.fillStyle = '#5a5e66'; c.beginPath(); c.moveTo(f - 30, GY - 160); c.lineTo(f + 30, GY - 196); c.lineTo(f + 180, GY - 196); c.lineTo(f + 240, GY - 160); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c8102e'; c.fillRect(f + 40, GY - 150, 130, 30); c.strokeRect(f + 40, GY - 150, 130, 30);
    c.fillStyle = '#ffe08a'; c.font = '700 17px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(label, f + 105, GY - 129); c.textAlign = 'start';
    if (water) for (let i = 0; i < 6; i++) tung(c, f - 4 + i * 40, GY - 196, .9, ['#e0306a', '#ffd24a', '#3a9adf', '#3ab86a'][i & 3], t, true); // paper tung flags
    else prayerFlags(c, f - 10, GY - 196, f + 210, GY - 196, 34, t, 1.1, true);
  }
  // ---- The Buddha's gathering: pilgrimage places of India and Nepal. The Buddha is never drawn.
  function salTree(c, x, base, s, trunk, leaf, fg) { c.strokeStyle = fg ? FG_INK : trunk; c.lineCap = 'round'; c.lineWidth = (fg ? 6.4 : 5) * s; c.beginPath(); c.moveTo(x, base); c.lineTo(x + 2 * s, base - 64 * s); c.stroke();
    if (fg) { c.strokeStyle = trunk; c.lineWidth = 4.6 * s; c.stroke(); }
    c.fillStyle = leaf; c.strokeStyle = FG_INK; c.lineWidth = 1.8;
    for (const [dx, dy, rx, ry] of [[0, -78, 22, 16], [-18, -64, 16, 12], [18, -66, 16, 12], [0, -94, 14, 11]]) { c.beginPath(); c.ellipse(x + dx * s, base + dy * s, rx * s, ry * s, 0, 0, 7); c.fill(); if (fg) c.stroke(); } }
  function mahabodhi(c, x, base, s, col, shade, gold) { // the tall stepped tower of the Mahabodhi Temple
    c.fillStyle = col; c.fillRect(x - 34 * s, base - 22 * s, 68 * s, 22 * s);
    c.beginPath(); c.moveTo(x - 20 * s, base - 22 * s); c.lineTo(x - 8 * s, base - 120 * s); c.lineTo(x + 8 * s, base - 120 * s); c.lineTo(x + 20 * s, base - 22 * s); c.closePath(); c.fill();
    c.strokeStyle = shade; c.lineWidth = 1.5 * s; for (let k = 1; k < 9; k++) { const y = base - 22 * s - k * 11 * s, hw = 20 * s - k * 1.4 * s; c.beginPath(); c.moveTo(x - hw, y); c.lineTo(x + hw, y); c.stroke(); }
    for (const dx of [-28, 28]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + dx * s - 6 * s, base - 22 * s); c.lineTo(x + dx * s, base - 46 * s); c.lineTo(x + dx * s + 6 * s, base - 22 * s); c.closePath(); c.fill(); }
    c.fillStyle = gold; c.beginPath(); c.arc(x, base - 124 * s, 4 * s, 0, 7); c.fill(); c.fillRect(x - 1 * s, base - 138 * s, 2 * s, 12 * s);
  }
  function whiteTemple(c, x, base, s, wall, shade) { c.fillStyle = wall; c.fillRect(x - 30 * s, base - 30 * s, 60 * s, 30 * s); c.fillStyle = shade; c.fillRect(x - 30 * s, base - 34 * s, 60 * s, 4 * s); c.fillRect(x - 6 * s, base - 16 * s, 12 * s, 16 * s); c.fillStyle = wall; c.beginPath(); c.moveTo(x - 10 * s, base - 34 * s); c.lineTo(x, base - 46 * s); c.lineTo(x + 10 * s, base - 34 * s); c.fill(); }
  function ghats(c, camX, W, pf, y, col, shade) { c.fillStyle = col; c.fillRect(0, y, W, 18); c.strokeStyle = shade; c.lineWidth = 1.2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(0, y + k * 4.5); c.lineTo(W, y + k * 4.5); c.stroke(); }
    each(camX, W, pf, 220, (x, i) => { if (hash(i + 3) < .6) { c.fillStyle = shade; c.fillRect(x, y - 34, 26, 34); c.beginPath(); c.moveTo(x - 2, y - 34); c.lineTo(x + 13, y - 50); c.lineTo(x + 28, y - 34); c.fill(); } }); }
  function lotusPond(c, camX, W, pf, y, t) { c.fillStyle = 'rgba(120,180,200,.5)'; c.fillRect(0, y, W, 14); each(camX, W, pf, 50, (x, i) => { if (hash(i) < .6) lotus(c, x, y + 6, 1); }); }
  Object.assign(FAR, {
    bdLumbini(c, camX, W, t) {
      const H = (col, d) => haze('bdLumbini', col, d);
      sun(c, W * .76, 110, 28, '#fff6dc', 'rgba(255,236,190,.6)');
      each(camX, W, .02, 160, (x, i) => snowPeak(c, x, 210, 200 + hash(i) * 60, 60 + hash(i + 1) * 30, H('#9aa4c4', .6), H('#8a94b4', .6), H('#ffffff', .4))); // the Himalaya, far to the north
      c.fillStyle = H('#a6cc5a', .35); c.fillRect(0, 230, W, 80);
      each(camX, W, .1, 900, (x) => { whiteTemple(c, x + 200, 250, 1, H('#fbf8f2', .3), H('#c8b898', .3)); prayerFlags(c, x + 120, 226, x + 290, 230, 14, t); }); // the white Maya Devi Temple, where the Buddha was born
      lotusPond(c, camX, W, .16, 258, t);
      each(camX, W, .26, 120, (x, i) => { if (hash(i + 2) < .6) salTree(c, x, 298, 1, H('#6a4a30', .15), H('#4f8a3a', .15)); });
    },
    bdSal(c, camX, W, t) {
      const H = (col, d) => haze('bdSal', col, d);
      ridge(c, camX, W, .04, 220, 50, H('#8aa880', .5), 2, false);
      each(camX, W, .1, 50, (x, i) => salTree(c, x, 252, .8 + hash(i) * .3, H('#6a4a30', .4), H('#5f9a4a', .4)));
      beams(c, W, 'rgba(255,250,215,.3)');
      mistBand(c, W, 248, 24, 'rgba(250,250,230,.8)');
      each(camX, W, .3, 90, (x, i) => salTree(c, x, 300, 1.3 + hash(i + 2) * .3, H('#5a3a22', .15), H('#4a7a32', .15)));
    },
    bdGanga(c, camX, W, t) {
      const H = (col, d) => haze('bdGanga', col, d);
      sun(c, W * .7, 160, 34, '#fff0c8', 'rgba(255,220,160,.7)');
      ghats(c, camX, W, .08, 240, H('#d8b48a', .15), H('#a8865e', .15)); // stone steps down to the river
      c.fillStyle = H('#9ab8c0', .3); c.fillRect(0, 258, W, 40);
      c.fillStyle = 'rgba(255,230,180,.5)'; each(camX, W, .2, 90, x => c.fillRect(x, 270 + (x % 3) * 6, 26, 2));
      each(camX, W, .24, 480, (x, i) => { if (hash(i + 6) < .7) longTail(c, x, 284 + Math.sin(t + i) * 1.5, 1, H('#6a4a2a', .15), t); });
    },
    bdVulture(c, camX, W, t) {
      const H = (col, d) => haze('bdVulture', col, d);
      sun(c, W * .3, 100, 24, '#fffaf0', 'rgba(255,250,230,.6)');
      ridge(c, camX, W, .03, 210, 80, H('#a8987a', .5), 3, true); // the rocky hills around Rajgir
      each(camX, W, .08, 120, (x, i) => peak(c, x, 246, 70 + hash(i) * 40, 60 + hash(i + 1) * 40, H('#b89a7a', .35), H('#9a7e60', .35), H('#e8d8c0', .3)));
      { const x = W * .58 - camX * .008; c.fillStyle = H('#fbf8f2', .3); c.fillRect(x - 12, 196, 24, 10); } // a small shrine on the peak
      cloudBank(c, camX, W, .16, 268, 'rgba(255,255,255,.85)', 22);
      each(camX, W, .26, 60, (x, i) => { c.fillStyle = H('#7a8a4a', .15); c.beginPath(); c.arc(x, 290, 14 + hash(i) * 6, 0, 7); c.fill(); });
    },
    bdBodhgaya(c, camX, W, t) {
      const H = (col, d) => haze('bdBodhgaya', col, d);
      sun(c, W * .74, 130, 30, '#fff0c8', 'rgba(255,220,160,.6)');
      each(camX, W, .08, 800, (x) => { mahabodhi(c, x + 200, 252, 1, H('#d8b890', .35), H('#b8966e', .35), H('#e8b830', .3)); salTree(c, x + 300, 252, 1.2, H('#6a4a30', .35), H('#4f8a3a', .35)); }); // the Mahabodhi Temple and the Bodhi tree
      c.fillStyle = H('#e8d4a8', .3); c.fillRect(0, 252, W, 50);
      each(camX, W, .3, 140, (x, i) => { if (hash(i + 3) < .5) chorten(c, x, 298, 1, H('#f4ead8', .12), H('#d8a838', .12)); });
      each(camX, W, .3, 300, (x, i) => { if (hash(i + 6) < .6) prayerFlags(c, x, 246, x + 180, 252, 16, t); });
    },
    bdKushi(c, camX, W, t) {
      const H = (col, d) => haze('bdKushi', col, d);
      sun(c, W * .62, 150, 40, '#fff4d0', 'rgba(255,230,160,.7)');
      each(camX, W, .1, 160, (x, i) => salTree(c, x, 254, 1, H('#6a4a30', .35), H('#5f9a4a', .35)));
      mistBand(c, W, 254, 22, 'rgba(255,240,200,.8)');
      each(camX, W, .3, 70, (x, i) => { if (hash(i + 2) < .6) lotus(c, x, 296, 1.3); });
    }
  });
  // ---- Xishuangbanna (Dai)
  function daiHouse(c, x, base, s, wood, roof) { // a Dai house on stilts with a steep, two-level roof
    c.fillStyle = wood; for (const dx of [-18, -6, 6, 18]) c.fillRect(x + dx * s - 1.5 * s, base - 14 * s, 3 * s, 14 * s);
    c.fillRect(x - 22 * s, base - 30 * s, 44 * s, 16 * s);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 30 * s, base - 26 * s); c.lineTo(x - 12 * s, base - 40 * s); c.lineTo(x - 8 * s, base - 54 * s); c.lineTo(x + 8 * s, base - 54 * s); c.lineTo(x + 12 * s, base - 40 * s); c.lineTo(x + 30 * s, base - 26 * s); c.closePath(); c.fill();
  }
  function palmTree(c, x, base, s, trunk, leaf, t) { c.strokeStyle = trunk; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + 6 * s, base - 40 * s, x + 4 * s, base - 76 * s); c.stroke();
    c.strokeStyle = leaf; c.lineWidth = 3 * s; const sw = Math.sin(t + x) * 2 * s; for (const a of [-2.6, -2, -1.2, -.6, -.1]) { c.beginPath(); c.moveTo(x + 4 * s, base - 76 * s); c.quadraticCurveTo(x + 4 * s + Math.cos(a) * 14 * s, base - 82 * s + Math.sin(a) * 6 * s, x + 4 * s + Math.cos(a) * 26 * s + sw, base - 70 * s + Math.abs(Math.sin(a)) * 8 * s); c.stroke(); } }
  function bigTree(c, x, base, s, trunk, leaf) { c.fillStyle = trunk; c.beginPath(); c.moveTo(x - 10 * s, base); c.lineTo(x - 4 * s, base - 90 * s); c.lineTo(x + 4 * s, base - 90 * s); c.lineTo(x + 10 * s, base); c.closePath(); c.fill();
    c.fillStyle = leaf; for (const [dx, dy, r] of [[0, -110, 30], [-26, -96, 22], [26, -98, 22], [-10, -126, 18], [14, -124, 18]]) { c.beginPath(); c.arc(x + dx * s, base + dy * s, r * s, 0, 7); c.fill(); } }
  Object.assign(FAR, {
    daiFields(c, camX, W, t) {
      const H = (col, d) => haze('daiFields', col, d);
      sun(c, W * .76, 110, 28, '#fff6dc', 'rgba(255,236,190,.6)');
      ridge(c, camX, W, .03, 220, 70, H('#7a9a8a', .5), 2, false);
      c.fillStyle = H('#a6cc5a', .3); c.fillRect(0, 240, W, 70);
      c.strokeStyle = H('#8ab048', .25); c.lineWidth = 2; for (let y = 250; y < 300; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      each(camX, W, .16, 220, (x, i) => { if (hash(i + 2) < .7) daiHouse(c, x, 264, .9, H('#8a5a32', .2), H('#6a4a3a', .2)); });
      each(camX, W, .24, 90, (x, i) => { if (hash(i + 5) < .6) palmTree(c, x, 290, 1, H('#6a5a3a', .15), H('#4a8a3a', .15), t); });
    },
    daiForest(c, camX, W, t) {
      const H = (col, d) => haze('daiForest', col, d);
      each(camX, W, .08, 80, (x, i) => bigTree(c, x, 250, .7 + hash(i) * .3, H('#6a5a44', .4), H('#4f8a4a', .4)));
      beams(c, W, 'rgba(255,250,215,.28)');
      mistBand(c, W, 246, 26, 'rgba(240,250,230,.8)');
      each(camX, W, .18, 560, (x, i) => { if (hash(i + 4) < .7) elephantSil(c, x, 276, 1.1, H('#6a6a72', .25), t); });
      each(camX, W, .3, 120, (x, i) => bigTree(c, x, 300, 1.1 + hash(i + 2) * .3, H('#5a4a34', .15), H('#3f7a3a', .15)));
    },
    daiTea(c, camX, W, t) {
      const H = (col, d) => haze('daiTea', col, d);
      sun(c, W * .3, 100, 24, '#fffaf0', 'rgba(255,250,230,.6)');
      ridge(c, camX, W, .03, 200, 90, H('#7a9a8a', .5), 3, false);
      cloudBank(c, camX, W, .07, 226, 'rgba(255,255,255,.9)', 22);
      ridge(c, camX, W, .12, 256, 50, H('#5f9a4a', .35), 5, false);
      teaRows(c, camX, W, .2, 262, H('#4f8a3a', .2), H('#6aa84a', .2));
    },
    daiVillage(c, camX, W, t) {
      const H = (col, d) => haze('daiVillage', col, d);
      sun(c, W * .7, 150, 30, '#fff0c8', 'rgba(255,220,160,.6)');
      ridge(c, camX, W, .03, 220, 60, H('#8a8aa8', .5), 4, false);
      each(camX, W, .1, 360, (x, i) => lannaViharn(c, x, 248, .8, H('#8a3a2a', .4), H('#f4ead8', .4), H('#e0b040', .4))); // a Dai Buddhist temple
      each(camX, W, .18, 140, (x, i) => daiHouse(c, x, 270, 1, H('#8a5a32', .2), H('#5a3a2a', .2)));
      each(camX, W, .3, 90, (x, i) => { if (hash(i + 3) < .5) palmTree(c, x, 300, 1.1, H('#6a5a3a', .12), H('#4a8a3a', .12), t); });
    }
  });
  // The finish of the Buddha's gathering: twin sal trees, soft golden light and a lotus. No figure is drawn.
  function lotusGate(c, f, t) {
    const x = f + 100, g = c.createRadialGradient(x, GY - 90, 10, x, GY - 90, 170); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(.5, 'rgba(255,225,150,.45)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, GY - 90, 170, 0, 7); c.fill();
    for (const dx of [-70, 270]) salTree(c, f + dx, GY, 2.1, '#6a4a30', '#5f9a4a', true);
    c.fillStyle = '#f4ead8'; c.strokeStyle = FG_INK; c.lineWidth = 2.1; c.beginPath(); c.roundRect(x - 70, GY - 18, 140, 18, 4); c.fill(); c.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI + (i + .5) / 7 * Math.PI, r = 34, px = x + Math.cos(a) * r * .9, py = GY - 22 + Math.sin(a) * r * .55;
      c.fillStyle = i % 2 ? '#f6b8c8' : '#f4a0b8'; c.beginPath(); c.ellipse(px, py, 9, 22, a + Math.PI / 2, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = '#ffd24a'; c.strokeStyle = FG_INK; c.lineWidth = 1.6; c.beginPath(); c.arc(x, GY - 34, 6, 0, 7); c.fill(); c.stroke();
    for (let i = 0; i < 8; i++) { const k = (t * .2 + i / 8) % 1; c.fillStyle = 'rgba(255,240,180,' + (1 - k) * .8 + ')'; c.beginPath(); c.arc(x + Math.sin(i * 2.3) * 60, GY - 60 - k * 120, 2.5, 0, 7); c.fill(); }
  }
  // The Tibetan palace gate at the finish: white walls leaning in, a dark red band, gold roof ornaments. The god is never drawn.
  function tibGate(c, f, t) {
    fgCloudRow(c, f);
    c.fillStyle = '#f6f0e6'; c.strokeStyle = FG_INK; c.lineWidth = 2.1;
    c.beginPath(); c.moveTo(f - 30, GY); c.lineTo(f - 18, GY - 190); c.lineTo(f + 228, GY - 190); c.lineTo(f + 240, GY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8a2a2a'; c.fillRect(f - 18, GY - 206, 246, 22); c.strokeRect(f - 18, GY - 206, 246, 22);
    c.fillStyle = '#d8a838'; c.beginPath(); c.moveTo(f + 50, GY - 206); c.lineTo(f + 105, GY - 236); c.lineTo(f + 160, GY - 206); c.closePath(); c.fill(); c.stroke();
    for (const dx of [-14, 224]) { c.fillRect(f + dx - 3, GY - 232, 6, 26); c.strokeRect(f + dx - 3, GY - 232, 6, 26); c.beginPath(); c.ellipse(f + dx, GY - 234, 6, 9, 0, 0, 7); c.fill(); c.stroke(); } // gyaltsen victory banners
    c.fillStyle = '#2a2420'; for (const dx of [10, 170]) for (const dy of [-150, -95]) { c.beginPath(); c.moveTo(f + dx - 2, GY + dy + 26); c.lineTo(f + dx, GY + dy); c.lineTo(f + dx + 26, GY + dy); c.lineTo(f + dx + 28, GY + dy + 26); c.closePath(); c.fill(); }
    c.fillStyle = '#8a2a2a'; c.beginPath(); c.moveTo(f + 70, GY); c.lineTo(f + 72, GY - 110); c.lineTo(f + 138, GY - 110); c.lineTo(f + 140, GY); c.closePath(); c.fill(); c.stroke(); // the open gate
    c.fillStyle = '#ffe9a0'; c.fillRect(f + 82, GY - 98, 46, 98);
    prayerFlags(c, f - 30, GY - 200, f + 240, GY - 200, 30, t, 1.2, true);
  }
  // ---- places that are only in custom races
  function iceTower(c, x, base, s, col, glow, tiers) { // ice walls lit from inside: bright in the middle, with block joints and a spire
    let w = 46 * s, y = base;
    for (let k = 0; k < tiers; k++) { const h = (40 - k * 4) * s;
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, col); g.addColorStop(.5, glow); g.addColorStop(1, col);
      c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - w / 2 - 3 * s, y - h, w + 6 * s, 4 * s);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); for (let q = 1; q < 4; q++) { c.moveTo(x - w / 2, y - h * q / 4); c.lineTo(x + w / 2, y - h * q / 4); } c.stroke();
      c.fillStyle = 'rgba(40,50,110,.35)'; c.beginPath(); c.arc(x, y - h * .42, w * .14, Math.PI, 0); c.lineTo(x + w * .14, y); c.lineTo(x - w * .14, y); c.closePath(); c.fill();
      y -= h; w *= .74; }
    c.fillStyle = glow; c.beginPath(); c.moveTo(x - w * .5, y); c.lineTo(x, y - 34 * s); c.lineTo(x + w * .5, y); c.closePath(); c.fill();
  }
  function sophia(c, x, base, s, brick, dome, trim) { // Saint Sophia Cathedral, Harbin: red brick, one great green onion dome and smaller tent roofs
    c.fillStyle = brick; c.fillRect(x - 44 * s, base - 46 * s, 88 * s, 46 * s); c.fillRect(x - 18 * s, base - 82 * s, 36 * s, 40 * s);
    c.fillStyle = dome; c.beginPath(); c.moveTo(x - 20 * s, base - 82 * s); c.bezierCurveTo(x - 34 * s, base - 108 * s, x - 8 * s, base - 118 * s, x, base - 136 * s); c.bezierCurveTo(x + 8 * s, base - 118 * s, x + 34 * s, base - 108 * s, x + 20 * s, base - 82 * s); c.closePath(); c.fill();
    for (const dx of [-32, 32]) { c.fillStyle = brick; c.fillRect(x + (dx - 9) * s, base - 60 * s, 18 * s, 20 * s); c.fillStyle = dome; c.beginPath(); c.moveTo(x + (dx - 11) * s, base - 60 * s); c.lineTo(x + dx * s, base - 88 * s); c.lineTo(x + (dx + 11) * s, base - 60 * s); c.closePath(); c.fill(); }
    c.fillStyle = trim; for (const dx of [-32, -11, 11, 32]) { c.beginPath(); c.arc(x + dx * s, base - 26 * s, 5 * s, Math.PI, 0); c.lineTo(x + (dx + 5) * s, base - 12 * s); c.lineTo(x + (dx - 5) * s, base - 12 * s); c.closePath(); c.fill(); }
    c.fillRect(x - 46 * s, base - 47 * s, 92 * s, 3 * s); c.fillRect(x - .8 * s, base - 146 * s, 1.6 * s, 11 * s);
  }
  function stripedRidge(c, camX, W, pf, base, amp, seed, cols, step) { // rock layers that follow the shape of the hill
    const top = x => base - amp * ridgeY(camX * pf + x, seed, false);
    cols.forEach((col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(-8, 400); for (let x = -8; x <= W + 16; x += 8) c.lineTo(x, top(x) + k * step + (k ? Math.sin((camX * pf + x) * .017 + k * 1.3 + seed) * step * .45 : 0)); c.lineTo(W + 16, 400); c.closePath(); c.fill(); });
  }
  function camelTrain(c, x, base, s, col, t) { // a line of two-humped Bactrian camels
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const q = x + i * 44 * s, b = Math.sin(t * 2 + i) * .8 * s; c.beginPath(); c.ellipse(q, base - 19 * s + b, 13 * s, 6 * s, 0, 0, 7); c.fill();
      for (const dx of [-5, 5]) { c.beginPath(); c.ellipse(q + dx * s, base - 25 * s + b, 4 * s, 6 * s, 0, 0, 7); c.fill(); }
      c.lineWidth = 3.4 * s; c.beginPath(); c.moveTo(q + 12 * s, base - 19 * s + b); c.quadraticCurveTo(q + 20 * s, base - 16 * s + b, q + 20 * s, base - 29 * s + b); c.stroke(); c.beginPath(); c.ellipse(q + 23 * s, base - 30 * s + b, 5 * s, 2.8 * s, .1, 0, 7); c.fill();
      c.lineWidth = 2.2 * s; for (const [dx, p] of [[-10, 0], [-6, 2], [7, 1], [11, 3]]) { c.beginPath(); c.moveTo(q + dx * s, base - 16 * s); c.lineTo(q + dx * s + Math.sin(t * 3 + p * 1.6 + i) * 2.5 * s, base); c.stroke(); } }
  }
  // A giant lantern shape: silk over a frame, lit from inside, with the ribs showing.
  function giantLantern(c, x, base, s, col, glow, path, ribs) {
    const g = c.createRadialGradient(x, base - 44 * s, 6, x, base - 44 * s, 110 * s); g.addColorStop(0, glow + '88'); g.addColorStop(1, glow + '00'); c.fillStyle = g; c.fillRect(x - 110 * s, base - 150 * s, 220 * s, 190 * s);
    c.save(); c.translate(x, base); c.scale(s, s); c.beginPath(); path(c); const f = c.createRadialGradient(0, -40, 4, 0, -40, 80); f.addColorStop(0, glow); f.addColorStop(1, col); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(70,30,50,.55)'; c.lineWidth = 2; c.stroke(); c.clip(); c.lineWidth = 1.1; for (let k = -ribs; k <= ribs; k++) { c.beginPath(); c.moveTo(k * 13, -120); c.quadraticCurveTo(k * 13 + 8, -50, k * 13, 6); c.stroke(); } c.restore();
  }
  const DINO = c => { c.moveTo(-86, -30); c.quadraticCurveTo(-50, -34, -34, -56); c.quadraticCurveTo(-4, -78, 26, -58); c.quadraticCurveTo(44, -70, 48, -104); c.quadraticCurveTo(50, -122, 68, -120); c.quadraticCurveTo(84, -116, 82, -108); c.quadraticCurveTo(66, -104, 64, -94); c.quadraticCurveTo(62, -54, 36, -30); c.lineTo(34, 0); c.lineTo(20, 0); c.lineTo(18, -22); c.lineTo(-14, -22); c.lineTo(-16, 0); c.lineTo(-30, 0); c.lineTo(-34, -26); c.quadraticCurveTo(-56, -16, -86, -30); };
  const CARP = c => { c.moveTo(58, -50); c.quadraticCurveTo(30, -88, -14, -74); c.quadraticCurveTo(-34, -66, -46, -52); c.quadraticCurveTo(-66, -76, -86, -76); c.quadraticCurveTo(-72, -50, -84, -22); c.quadraticCurveTo(-62, -26, -46, -44); c.quadraticCurveTo(-20, -20, 14, -26); c.quadraticCurveTo(44, -30, 58, -50); };
  // The round gate between one time and an older one: rings of light turning in a stone circle.
  function timeGate(c, x, t) {
    const r = 88; c.save(); c.translate(x, GY - 92); const g = c.createRadialGradient(0, 0, 8, 0, 0, r); g.addColorStop(0, 'rgba(255,250,220,.75)'); g.addColorStop(.6, 'rgba(150,120,230,.4)'); g.addColorStop(1, 'rgba(90,60,170,.55)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const a = k - t * (1.6 - k * .25); c.strokeStyle = k % 2 ? 'rgba(255,226,140,.9)' : 'rgba(255,255,255,.75)'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 20 + k * 17, a, a + 3.4); c.stroke(); } // turning backwards, like the years
    for (const [w, col] of [[17, INK], [12, '#e8dcc4']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r + 4, Math.PI * .56, Math.PI * 2.44); c.stroke(); }
    c.strokeStyle = 'rgba(42,23,18,.5)'; c.lineWidth = 2; for (let k = 0; k < 22; k++) { const a = Math.PI * (.6 + k * .0835); c.beginPath(); c.moveTo(Math.cos(a) * (r - 1), Math.sin(a) * (r - 1)); c.lineTo(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9)); c.stroke(); } c.restore();
  }
  function tower(c, x, base, w, h, col, win, seed) { c.fillStyle = col; c.fillRect(x - w / 2, base - h, w, h); c.fillStyle = win; for (let j = 0; j < (h - 10) / 11; j++) for (let k = 0; k < w / 9 - 1; k++) if (hash(seed * 31 + j * 7 + k * 3) < .5) c.fillRect(x - w / 2 + 5 + k * 9, base - h + 7 + j * 11, 4, 5); }
  function pearlTower(c, x, base, col, ball) {
    c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 6; for (const d of [-20, 0, 20]) { c.beginPath(); c.moveTo(x + d, base); c.lineTo(x + d * .35, base - 52); c.stroke(); }
    c.lineWidth = 9; c.beginPath(); c.moveTo(x, base - 40); c.lineTo(x, base - 128); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, base - 130); c.lineTo(x, base - 178); c.stroke(); c.fillStyle = ball; for (const [d, r] of [[50, 17], [122, 12], [146, 5]]) { c.beginPath(); c.arc(x, base - d, r, 0, 7); c.fill(); }
  }
  // The stone banks and hotels of the Bund, with a dome, a clock or a green pyramid on top.
  function bundHouse(c, x, base, s, wall, dark, i) {
    const w = 104, h = 78 + hash(i) * 26, k3 = ((i % 3) + 3) % 3; c.save(); c.translate(x, base); c.scale(s, s); c.fillStyle = wall; c.fillRect(-w / 2, -h, w, h); c.fillStyle = dark; for (let j = 0; j < 4; j++) for (let k = 0; k < 7; k++) c.fillRect(-w / 2 + 7 + k * 14, -h + 10 + j * 17, 6, 10); c.fillRect(-w / 2 - 3, -h - 3, w + 6, 5);
    if (k3 === 0) { c.beginPath(); c.arc(0, -h - 4, 20, Math.PI, 0); c.fill(); c.fillRect(-1.5, -h - 36, 3, 14); }
    if (k3 === 1) { c.fillStyle = wall; c.fillRect(-13, -h - 44, 26, 42); c.fillStyle = dark; c.beginPath(); c.moveTo(-15, -h - 43); c.lineTo(0, -h - 62); c.lineTo(15, -h - 43); c.fill(); c.fillStyle = '#fff8e4'; c.beginPath(); c.arc(0, -h - 28, 8, 0, 7); c.fill(); c.strokeStyle = dark; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -h - 34); c.lineTo(0, -h - 28); c.lineTo(4, -h - 26); c.stroke(); }
    if (k3 === 2) { c.fillStyle = '#7aa890'; c.beginPath(); c.moveTo(-22, -h - 2); c.lineTo(0, -h - 48); c.lineTo(22, -h - 2); c.fill(); } c.restore();
  }
  // Kaifeng's timber arch, with nothing standing in the water.
  function rainbowBridge(c, x, base, col, rail) {
    c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.moveTo(x - 126, base); c.quadraticCurveTo(x, base - 104, x + 126, base); c.stroke(); c.strokeStyle = rail; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 126, base - 18); c.quadraticCurveTo(x, base - 122, x + 126, base - 18); c.stroke();
    for (let k = -5; k < 6; k++) { const u = k / 5.5, y = base - 52 * (1 - u * u), px = x + u * 126; c.beginPath(); c.moveTo(px, y); c.lineTo(px, y - 18); c.stroke(); if (k % 2) { c.fillStyle = k % 4 === 1 ? '#c8584a' : '#5a7a9a'; c.beginPath(); c.arc(px + 10, y - 21, 4, 0, 7); c.fill(); c.fillRect(px + 5, y - 17, 10, 12); } }
  }
  // The same bridge, near enough to run over: you go up one side and leap from the top. up(x) is its height.
  function woodBridge(c, x0, x1, up) {
    const line = dy => { c.beginPath(); for (let x = x0; x <= x1; x += 6) c[x === x0 ? 'moveTo' : 'lineTo'](x, GY + dy - up(x)); }, m = (x0 + x1) / 2, w = (x1 - x0) / 2; c.save(); c.lineCap = 'butt'; c.lineJoin = 'round';
    c.fillStyle = '#7fb0ac'; c.beginPath(); c.moveTo(m - w * .52, GY + 34); c.quadraticCurveTo(m, GY - 66, m + w * .52, GY + 34); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.8; for (const [a, b] of [[-34, 8], [6, 16], [-14, 25]]) { c.beginPath(); c.moveTo(m + a, GY + b); c.lineTo(m + a + 26, GY + b); c.stroke(); } // the river underneath
    line(5); c.strokeStyle = INK; c.lineWidth = 14; c.stroke(); line(5); c.strokeStyle = '#b8683e'; c.lineWidth = 9.5; c.stroke(); c.strokeStyle = 'rgba(42,23,18,.5)'; c.lineWidth = 1.4; for (let x = x0 + 12; x < x1; x += 14) { c.beginPath(); c.moveTo(x, GY - up(x)); c.lineTo(x, GY + 10 - up(x)); c.stroke(); }
    c.strokeStyle = '#8a3a2a'; c.lineWidth = 3; line(-24); c.stroke(); c.lineWidth = 2.4; for (let x = x0 + 18; x < x1; x += 34) { c.beginPath(); c.moveTo(x, GY - up(x)); c.lineTo(x, GY - 27 - up(x)); c.stroke(); } c.restore();
  }
  function willow(c, x, base, trunk, leaf, t) { c.strokeStyle = trunk; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x - 6, base - 34, x + 4, base - 62); c.stroke(); c.fillStyle = leaf; c.beginPath(); c.ellipse(x + 4, base - 72, 40, 17, 0, 0, 7); c.fill(); c.strokeStyle = leaf; c.lineWidth = 5; for (let k = -5; k < 6; k++) { const a = x + 4 + k * 7.4; c.beginPath(); c.moveTo(a, base - 74); c.quadraticCurveTo(a + k * .8, base - 45, a + k * .5 + Math.sin(t * .8 + k * .6) * 4, base - 20 - ((k * k * 7) % 5) * 5); c.stroke(); } } // branches that hang straight down
  // A square brick pagoda of seven storeys, like the Giant Wild Goose Pagoda.
  function squarePagoda(c, x, base, col, shade) { let w = 65, y = base; for (let k = 0; k < 7; k++) { const h = 25 - k * 1.8; c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w * .47, y - h); c.lineTo(x + w * .47, y - h); c.lineTo(x + w / 2, y); c.fill(); c.fillStyle = shade; c.fillRect(x - w * .53, y - h - 2, w * 1.06, 4); c.beginPath(); c.arc(x, y - h * .45, 4, Math.PI, 0); c.lineTo(x + 4, y - 2); c.lineTo(x - 4, y - 2); c.fill(); y -= h + 2; w *= .87; } c.beginPath(); c.moveTo(x - w * .4, y); c.lineTo(x, y - 20); c.lineTo(x + w * .4, y); c.fill(); }
  function thatchHall(c, x, base, s, wall, thatch, post) { c.save(); c.translate(x, base); c.scale(s, s); c.fillStyle = post; c.fillRect(-46, -8, 92, 8); c.fillStyle = wall; c.fillRect(-38, -30, 76, 22); c.fillStyle = post; for (let k = -3; k < 4; k++) c.fillRect(k * 12 - 1.5, -30, 3, 22); c.fillStyle = thatch; c.beginPath(); c.moveTo(-52, -27); c.lineTo(-26, -62); c.lineTo(26, -62); c.lineTo(52, -27); c.closePath(); c.fill(); c.restore(); }
  // Something standing in the street or on a roof. Each has a dark outline, like every hazard.
  function prop(c, look, x, w, h, t, turn) {
    const box = (dx, dy, bw, bh, col, r = 3) => { c.fillStyle = col; c.beginPath(); c.roundRect(x + dx, GY - dy, bw, bh, r); c.fill(); c.stroke(); }, wheel = (dx, r, spokes = 6) => { c.save(); c.translate(x + dx, GY - r); c.fillStyle = '#7a5230'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8c890'; c.beginPath(); c.arc(0, 0, r - 3, 0, 7); c.fill(); c.rotate(turn); c.lineWidth = 1.8; for (let k = 0; k < spokes; k++) { c.rotate(Math.PI * 2 / spokes); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, r - 3); c.stroke(); } c.restore(); c.lineWidth = 2.6; };
    c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
    if (look === 'fruit') { c.fillStyle = '#c99a4a'; c.beginPath(); c.moveTo(x, GY - h); c.lineTo(x + w, GY - h); c.lineTo(x + w - 4, GY); c.lineTo(x + 4, GY); c.closePath(); c.fill(); c.stroke(); for (const [dx, col] of [[7, '#f2a63a'], [14, '#e8413a'], [21, '#f2a63a']]) { c.fillStyle = col; c.beginPath(); c.arc(x + dx, GY - h - 2, 4.6, 0, 7); c.fill(); c.stroke(); } }
    if (look === 'cat') { const b = Math.sin(t * 2) * .8; c.fillStyle = '#e8933a'; c.beginPath(); c.ellipse(x + w / 2, GY - 7 - b / 2, w / 2, 8 + b, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + 1, GY - 12); c.lineTo(x + 2, GY - 21); c.lineTo(x + 7, GY - 17); c.lineTo(x + 12, GY - 21); c.lineTo(x + 14, GY - 11); c.arc(x + 7.5, GY - 10, 7, .2, 3); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 4, GY - 11); c.lineTo(x + 6, GY - 11); c.moveTo(x + 9, GY - 11); c.lineTo(x + 11, GY - 11); c.moveTo(x + 18, GY - 14); c.lineTo(x + 19, GY - 8); c.moveTo(x + 23, GY - 13); c.lineTo(x + 24, GY - 7); c.stroke(); } // a street cat, fast asleep
    if (look === 'cone') { c.fillStyle = '#f2782a'; c.beginPath(); c.moveTo(x + 3, GY - 4); c.lineTo(x + w / 2 - 3, GY - h - 2); c.lineTo(x + w / 2 + 3, GY - h - 2); c.lineTo(x + w - 3, GY - 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x + w * .27, GY - 11); c.lineTo(x + w * .34, GY - 16); c.lineTo(x + w * .66, GY - 16); c.lineTo(x + w * .73, GY - 11); c.fill(); box(-1, 5, w + 2, 5, '#d8601a', 2); }
    if (look === 'vent') { box(2, h - 2, w - 4, h - 2, '#a8b0ba'); c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + 6, GY - 4 - k * 4); c.lineTo(x + w - 6, GY - 4 - k * 4); c.stroke(); } c.lineWidth = 2.6; box(-1, h + 1, w + 2, 4, '#7a848f', 2); }
    if (look === 'case') { box(0, h - 3, w, h - 3, '#a8643a', 4); c.beginPath(); c.arc(x + w / 2, GY - h + 3, 5, Math.PI, 0); c.stroke(); c.fillStyle = '#e8c070'; c.fillRect(x + 6, GY - h + 4, 4, h - 6); c.fillRect(x + w - 10, GY - h + 4, 4, h - 6); }
    if (look === 'jar') { c.fillStyle = '#5a8a8a'; c.beginPath(); c.moveTo(x + 8, GY); c.quadraticCurveTo(x - 4, GY - h * .6, x + 8, GY - h + 3); c.lineTo(x + w - 8, GY - h + 3); c.quadraticCurveTo(x + w + 4, GY - h * .6, x + w - 8, GY); c.closePath(); c.fill(); c.stroke(); box(7, h + 1, w - 14, 5, '#c8442e', 2); }
    if (look === 'silk') for (const [dx, dy, col] of [[0, 11, '#c8364a'], [w / 2, 11, '#3a7ab0'], [w / 4, 22, '#e8b03a']]) { box(dx, dy, w / 2, 11, col, 5); c.fillStyle = '#fff4dc'; c.beginPath(); c.arc(x + dx + 5, GY - dy + 5.5, 2.4, 0, 7); c.fill(); }
    if (look === 'ding') { for (const dx of [5, w - 9]) box(dx, 9, 4, 9, '#4a7a62', 1); box(0, h - 3, w, h - 11, '#5a9a7a', 3); box(-2, h, w + 4, 5, '#4a7a62', 2); c.lineWidth = 2; for (const dx of [6, w - 6]) { c.beginPath(); c.arc(x + dx, GY - h, 4, Math.PI, 0); c.stroke(); } c.strokeStyle = 'rgba(20,50,40,.7)'; c.lineWidth = 1.5; c.strokeRect(x + 7, GY - h + 9, 5, 4); c.strokeRect(x + w - 12, GY - h + 9, 5, 4); } // a square bronze vessel
    if (look === 'stal') { c.fillStyle = '#c9a0dc'; c.beginPath(); c.moveTo(x - 2, GY); c.quadraticCurveTo(x + w * .28, GY - h * .4, x + w * .36, GY - h - 4); c.quadraticCurveTo(x + w * .5, GY - h * .5, x + w * .6, GY - h * .35); c.lineTo(x + w * .74, GY - h * .8); c.quadraticCurveTo(x + w * .84, GY - h * .3, x + w + 2, GY); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + w * .33, GY - h * .8); c.lineTo(x + w * .25, GY - 5); c.stroke(); }
    if (look === 'bat') { const m = x + w / 2, y = GY - h / 2, f = Math.sin(t * 16) * 8; c.fillStyle = '#7a4a9a'; c.beginPath(); c.moveTo(m, y + 5); c.quadraticCurveTo(m - 12, y + 8, m - 21, y - f + 4); c.quadraticCurveTo(m - 20, y - 6 - f, m - 14, y - 8 - f); c.quadraticCurveTo(m - 6, y - 7, m, y - 3); c.quadraticCurveTo(m + 6, y - 7, m + 14, y - 8 - f); c.quadraticCurveTo(m + 20, y - 6 - f, m + 21, y - f + 4); c.quadraticCurveTo(m + 12, y + 8, m, y + 5); c.fill(); c.stroke(); c.fillStyle = '#9a6aba'; c.beginPath(); c.arc(m, y, 7.5, 0, 7); c.fill(); c.stroke(); for (const d of [-4, 4]) { c.beginPath(); c.moveTo(m + d - 3, y - 5); c.lineTo(m + d, y - 13); c.lineTo(m + d + 3, y - 5); c.fill(); c.stroke(); } c.fillStyle = '#fff6b0'; for (const d of [-3, 3]) { c.beginPath(); c.arc(m + d, y - 1, 2, 0, 7); c.fill(); } }
    if (look === 'tub') { box(0, h - 2, w, h - 2, '#d8a468', 3); c.fillStyle = '#b8763a'; c.fillRect(x + 1, GY - h + 8, w - 2, 3); c.fillRect(x + 1, GY - 6, w - 2, 3); c.lineWidth = 1.3; for (let k = 6; k < w - 3; k += 6) { c.beginPath(); c.moveTo(x + k, GY - h + 4); c.lineTo(x + k, GY - 1); c.stroke(); } c.lineWidth = 2.4; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x + 4, GY - h - 3, w - 9, 7, 3); c.fill(); c.stroke(); } // a wooden bath tub with a folded towel
    if (look === 'tumble') { const r = h / 2 + 3, cx = x + w / 2; c.save(); c.translate(cx, GY - r); c.rotate(turn); c.fillStyle = '#d8a85a'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1.7; c.strokeStyle = '#7a4e1e'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(Math.cos(k * 1.7) * 6, Math.sin(k * 1.7) * 6, 6 + k % 3 * 2, k, k + 3.4); c.stroke(); } c.restore(); }
    if (look === 'urchin') { const m = x + w / 2; c.fillStyle = '#6a3a9a'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8; c.beginPath(); c.moveTo(m + Math.cos(a) * 8, GY - 4 + Math.sin(a) * 7); c.lineTo(m + Math.cos(a) * (w / 2 + 3), GY - 3 + Math.sin(a) * (h + 1)); c.stroke(); } c.lineWidth = 2.4; c.beginPath(); c.arc(m, GY - 5, 10, Math.PI * .95, .05 * Math.PI); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b88ae0'; c.beginPath(); c.arc(m - 3, GY - 10, 2.6, 0, 7); c.fill(); }
    if (look === 'pots') for (const [dx, r] of [[7, 8], [21, 7]]) { c.fillStyle = dx > 10 ? '#b8683a' : '#c87a48'; c.beginPath(); c.arc(x + dx, GY - r, r, 0, 7); c.fill(); c.stroke(); box(dx - 5, r * 2 + 2, 10, 4, '#a85a32', 2); }
    if (look === 'robot') { const b = Math.sin(t * 9) * .8; box(1, h + b, w - 2, h - 5, '#f4f6fa', 5); c.fillStyle = '#2a3a5a'; c.beginPath(); c.roundRect(x + 4, GY - h + 4 - b, 14, 8, 3); c.fill(); c.fillStyle = '#7af0ff'; for (const dx of [8, 14]) { c.beginPath(); c.arc(x + dx, GY - h + 8 - b, 1.8, 0, 7); c.fill(); } c.lineWidth = 2; c.beginPath(); c.moveTo(x + w - 7, GY - h - b); c.lineTo(x + w - 7, GY - h - 12 - b); c.stroke(); c.fillStyle = '#ff5a4a'; c.beginPath(); c.moveTo(x + w - 7, GY - h - 13 - b); c.lineTo(x + w + 3, GY - h - 9 - b); c.lineTo(x + w - 7, GY - h - 5 - b); c.fill(); c.fillStyle = '#3a4250'; for (const dx of [7, w / 2, w - 7]) { c.beginPath(); c.arc(x + dx, GY - 4, 4, 0, 7); c.fill(); } } // a delivery robot with its little flag
    if (look === 'rickshaw') { c.fillStyle = '#3a5a4a'; c.beginPath(); c.moveTo(x + 10, GY - h - 13); c.quadraticCurveTo(x + w + 6, GY - h - 16, x + w, GY - 12); c.lineTo(x + 14, GY - 12); c.closePath(); c.fill(); c.stroke(); box(10, 17, w - 14, 7, '#c8443a'); c.beginPath(); c.moveTo(x + 12, GY - 12); c.lineTo(x - 12, GY - 15); c.stroke(); wheel(w / 2 + 2, 11, 8); }
    if (look === 'silkcart') { for (const [dx, col] of [[2, '#c8364a'], [12, '#3a7ab0'], [22, '#e8b03a']]) box(dx, h + 5, 10, 13, col, 5); box(0, h - 6, w, 6, '#8a5a34'); wheel(w / 2, 10); }
    if (look === 'chariot') { box(5, h + 4, w - 10, 17, '#a8442e', 3); c.fillStyle = '#e8c070'; c.fillRect(x + 8, GY - h + 1, w - 16, 3); c.beginPath(); c.moveTo(x + 8, GY - 11); c.lineTo(x - 14, GY - 17); c.stroke(); wheel(w / 2, 12, 10); }
    if (look === 'barrow') { box(4, h, w - 2, 12, '#b8763a'); for (const [dx, col] of [[9, '#e8413a'], [18, '#f2c83a'], [27, '#e8413a']]) { c.fillStyle = col; c.beginPath(); c.arc(x + dx, GY - h - 3, 5.5, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(x + w, GY - h + 5); c.lineTo(x + w + 13, GY - h - 1); c.stroke(); wheel(12, 9); }
  }
  // An awning you can bounce on.
  function awning(c, s, g, t) {
    const x = s.x - 6, w = s.w + 12, d = t ? Math.sin(t * 5 + s.x) * 1.5 : 9; c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; for (const q of [x + 3, x + w - 3]) { c.beginPath(); c.moveTo(q, g); c.lineTo(q, g - 26); c.stroke(); }
    c.lineWidth = 2.4; c.lineJoin = 'round'; for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#fff4dc' : '#e8413a'; const a = x + w * k / 4, e = x + w * (k + 1) / 4, y = q => g - 28 + d * Math.sin((q - x) / w * Math.PI); c.beginPath(); c.moveTo(a, y(a)); c.lineTo(e, y(e)); c.lineTo(e, y(e) + 9); c.quadraticCurveTo((a + e) / 2, y(a) + 16, a, y(a) + 9); c.closePath(); c.fill(); c.stroke(); }
  }
  // One layer of a cave: teeth of stone from the roof (dir 1) or the floor (dir -1).
  function teeth(c, camX, W, pf, base, h, col, dir, gap) { c.fillStyle = col; c.fillRect(0, dir > 0 ? 0 : base, W, dir > 0 ? base : 400 - base); each(camX, W, pf, gap, (x, i) => { const w = gap * (.5 + hash(i) * .6), q = h * (.35 + hash(i + 7) * .65); c.beginPath(); c.moveTo(x - w / 2, base); c.quadraticCurveTo(x - w * .12, base + dir * q * .3, x, base + dir * q); c.quadraticCurveTo(x + w * .12, base + dir * q * .3, x + w / 2, base); c.fill(); }); }
  function weed(c, x, base, h, col, t) { c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; for (const d of [-9, 0, 9]) { c.beginPath(); c.moveTo(x + d, base); c.bezierCurveTo(x + d + 12, base - h * .35, x + d - 12 + Math.sin(t + x) * 6, base - h * .7, x + d + Math.sin(t * .9 + x + d) * 10, base - h * (1 - Math.abs(d) * .02)); c.stroke(); } }
  Object.assign(FAR, {
    cnLudi(c, camX, W, t) { // the cave, with lamps of every colour behind the stone
      const H = (col, d) => haze('cnLudi', col, d), lamps = ['#38c8b0', '#d858a8', '#5a8af0', '#e8a040', '#8a62e0'];
      each(camX, W, .05, 210, (x, i) => { const col = lamps[((i % 5) + 5) % 5], g = c.createRadialGradient(x, 200, 8, x, 200, 150); g.addColorStop(0, col + 'cc'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - 150, 50, 300, 260); });
      teeth(c, camX, W, .05, 40, 130, H('#4a3f78', .2), 1, 74); teeth(c, camX, W, .05, 280, 110, H('#4a3f78', .2), -1, 88);
      each(camX, W, .1, 330, (x, i) => { c.fillStyle = H('#7a5aa0', .1); c.beginPath(); c.moveTo(x - 34, 0); c.quadraticCurveTo(x - 6, 130, x - 22, 300); c.lineTo(x + 26, 300); c.quadraticCurveTo(x + 8, 130, x + 36, 0); c.fill(); c.strokeStyle = 'rgba(255,210,250,.28)'; c.lineWidth = 2; for (const d of [-9, 1, 10]) { c.beginPath(); c.moveTo(x + d * 2, 0); c.quadraticCurveTo(x + d * .5, 140, x + d, 300); c.stroke(); } });
      teeth(c, camX, W, .16, 16, 96, '#2c2554', 1, 58); each(camX, W, .2, 260, (x, i) => { c.fillStyle = 'rgba(90,230,220,.5)'; c.beginPath(); c.ellipse(x, 291, 62, 6, 0, 0, 7); c.fill(); }); teeth(c, camX, W, .2, 293, 46, '#3a3266', -1, 120);
    },
    cnPillars(c, camX, W, t) {
      const H = (col, d) => haze('cnPillars', col, d), col = (x, base, w, h, a, b, tree) => { c.fillStyle = a; c.beginPath(); c.moveTo(x - w / 2, base); c.lineTo(x - w * .42, base - h * .5); c.lineTo(x - w * .5, base - h * .55); c.lineTo(x - w * .36, base - h); c.lineTo(x + w * .3, base - h - 5); c.lineTo(x + w * .46, base - h * .6); c.lineTo(x + w * .38, base - h * .5); c.lineTo(x + w / 2, base); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(x + w * .06, base); c.lineTo(x + w * .1, base - h - 3); c.lineTo(x + w * .3, base - h - 5); c.lineTo(x + w * .46, base - h * .6); c.lineTo(x + w * .38, base - h * .5); c.lineTo(x + w / 2, base); c.fill(); c.fillStyle = tree; for (const [dx, r] of [[-.24, .2], [0, .27], [.22, .19]]) { c.beginPath(); c.arc(x + w * dx, base - h - 3, w * r, 0, 7); c.fill(); } for (const k of [.3, .62]) { c.beginPath(); c.arc(x + w * (k - .55), base - h * k, w * .13, 0, 7); c.fill(); } };
      sun(c, W * .7, 84, 24, '#fffaf0', 'rgba(255,250,230,.7)');
      each(camX, W, .03, 86, (x, i) => col(x, 260, 42 + hash(i) * 20, 96 + hash(i + 3) * 92, H('#a8a4b0', .55), H('#9894a4', .55), H('#7a9a84', .5))); cloudBank(c, camX, W, .05, 240, 'rgba(255,255,255,.85)', 22);
      each(camX, W, .1, 158, (x, i) => col(x, 290, 58 + hash(i + 5) * 30, 120 + hash(i) * 104, H('#b49c88', .25), H('#94806e', .25), H('#5f8a58', .2))); cloudBank(c, camX, W, .16, 284, 'rgba(255,255,255,.95)', 26);
    },
    jpBeppu(c, camX, W, t) { // a hot spring town on a green slope, with steam from every roof
      const H = (col, d) => haze('jpBeppu', col, d); sun(c, W * .24, 96, 24, '#fffaf0', 'rgba(255,244,214,.7)');
      ridge(c, camX, W, .03, 200, 90, H('#8fb0a8', .5), 3); ridge(c, camX, W, .07, 244, 60, H('#7aa478', .35), 8);
      each(camX, W, .1, 96, (x, i) => hall(c, x, 262 - hash(i) * 10, 78, 20, H('#6a7488', .35), H('#e4d4bc', .3), '#ffe0a0')); each(camX, W, .1, 640, x => { c.fillStyle = H('#d84a3a', .2); c.fillRect(x - 4, 176, 8, 90); c.fillRect(x - 13, 200, 26, 4); c.fillRect(x - 10, 184, 20, 3); });
      mistBand(c, W, 262, 22, 'rgba(255,255,255,.7)'); each(camX, W, .2, 210, (x, i) => { hall(c, x, 288, 130, 26, H('#4e5a70', .1), H('#d8b890', .12), '#ffdf96'); c.fillStyle = i % 2 ? '#d86a5a' : '#5ac0d8'; c.beginPath(); c.ellipse(x + 106, 294, 34, 6, 0, 0, 7); c.fill(); });
      each(camX, W, .2, 105, (x, i) => { for (let k = 0; k < 6; k++) { const a = (k + (t * .3 + hash(i)) % 1) / 6; c.fillStyle = 'rgba(255,255,255,' + (.5 * (1 - a)).toFixed(3) + ')'; c.beginPath(); c.arc(x + Math.sin(k * 2 + t * .6) * 9 + a * 24, 284 - a * 150, 9 + a * 24, 0, 7); c.fill(); } });
    },
    vnHaLong(c, camX, W, t) { // steep green islands standing in calm water
      const H = (col, d) => haze('vnHaLong', col, d); sun(c, W * .66, 104, 28, '#fff8e4', 'rgba(255,238,196,.75)');
      each(camX, W, .025, 104, (x, i) => peak(c, x, 236, 74 + hash(i) * 40, 60 + hash(i + 1) * 66, H('#9cbcc0', .55), H('#88acb2', .55))); c.fillStyle = H('#6cc0c4', .3); c.fillRect(0, 232, W, 80);
      each(camX, W, .07, 250, (x, i) => { const h = 100 + hash(i) * 62; peak(c, x, 256, 112 + hash(i + 2) * 40, h, H('#6a9a7a', .3), H('#54866c', .3), H('#cfe8d0', .2)); c.fillStyle = 'rgba(40,110,120,.25)'; c.fillRect(x - 62, 255, 124, 8); });
      each(camX, W, .1, 620, (x, i) => { const q = x + 160, b = 262 + Math.sin(t + i) * 1.5; c.fillStyle = H('#6a3a2a', .15); c.beginPath(); c.moveTo(q - 38, b); c.lineTo(q + 40, b); c.lineTo(q + 28, b + 14); c.lineTo(q - 28, b + 14); c.fill(); c.fillStyle = H('#c8502e', .1); for (const [dx, s] of [[-16, .8], [12, 1.1]]) { c.beginPath(); c.moveTo(q + dx, b); c.lineTo(q + dx, b - 58 * s); c.quadraticCurveTo(q + dx + 34 * s, b - 40 * s, q + dx + 26 * s, b - 4); c.fill(); } }); // a junk with red sails
      c.fillStyle = 'rgba(255,255,255,.5)'; each(camX, W, .16, 90, x => c.fillRect(x, 270 + (x % 3) * 7, 28, 2)); each(camX, W, .17, 400, (x, i) => { peak(c, x, 296, 96, 84 + hash(i) * 40, H('#4f8a5c', .12), H('#3f7450', .12), H('#bfe0b8', .15)); c.fillStyle = 'rgba(30,60,60,.35)'; c.fillRect(x - 48, 288, 96, 5); });
    },
    mnStorm(c, camX, W, t) {
      const H = (col, d) => haze('mnStorm', col, d); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) cloud(c, ((i * 170 + r * 60 - camX * (.02 + r * .015) - t * (3 + r * 2)) % (W + 320) + W + 320) % (W + 320) - 150, 34 + r * 34 + hash(i + r) * 16, 1.9 - r * .3, ['#3c3c66', '#55557f', '#7a7498'][r]);
      c.fillStyle = 'rgba(120,120,170,.28)'; each(camX, W, .03, 420, x => { c.beginPath(); c.moveTo(x, 110); c.lineTo(x + 150, 110); c.lineTo(x + 90, 250); c.lineTo(x - 60, 250); c.fill(); }); // rain far away
      ridge(c, camX, W, .04, 236, 40, H('#6a7a8a', .4), 3); ridge(c, camX, W, .09, 256, 26, H('#6f9058', .25), 6); c.fillStyle = H('#7a9a56', .15); c.fillRect(0, 262, W, 50);
      each(camX, W, .14, 380, (x, i) => { if (hash(i + 4) < .8) ger(c, x, 278, .85, t); }); each(camX, W, .24, 26, (x, i) => { c.strokeStyle = H('#8ab05a', .1); c.lineWidth = 2; c.beginPath(); c.moveTo(x, 300); c.quadraticCurveTo(x - 4, 288, x - 13 - Math.sin(t * 3 + i) * 3, 283 - hash(i) * 5); c.stroke(); }); // grass lying in the wind
    },
    cnDragonSea(c, camX, W, t) { // the palace at the bottom of the sea
      const H = (col, d) => haze('cnDragonSea', col, d); ridge(c, camX, W, .03, 240, 70, H('#2f7fae', .35), 4); ridge(c, camX, W, .06, 264, 50, H('#2c8ca8', .25), 9);
      each(camX, W, .08, 900, x => { const q = x + 260, g = c.createRadialGradient(q, 200, 20, q, 200, 170); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(q - 170, 30, 340, 270); pagoda(c, q - 78, 276, .8, H('#2a9a94', .15), H('#e8b86a', .1), 3); pagoda(c, q + 78, 276, .8, H('#2a9a94', .15), H('#e8b86a', .1), 3); pagoda(c, q, 276, 1.25, H('#e8a83a', .1), H('#d85a5a', .1), 4); c.fillStyle = H('#f4e6c0', .15); c.fillRect(q - 118, 272, 236, 14); });
      each(camX, W, .12, 170, (x, i) => { const col = ['#e87a8a', '#f2a65a', '#b88ae0'][((i % 3) + 3) % 3]; c.strokeStyle = H(col, .15); c.lineWidth = 8; c.lineCap = 'round'; for (const [a, l] of [[-.7, 40], [-.2, 58], [.35, 48], [.8, 32]]) { c.beginPath(); c.moveTo(x, 294); c.quadraticCurveTo(x + Math.sin(a) * l * .3, 294 - l * .6, x + Math.sin(a) * l, 294 - Math.cos(a) * l); c.stroke(); } }); // coral
      each(camX, W, .1, 240, (x, i) => { const y = 90 + hash(i) * 100, q = x + Math.sin(t * .3 + i) * 40, col = i % 2 ? '#ffd45a' : '#ff9a6a'; for (let k = 0; k < 4; k++) { const fx = q + (k % 2) * 22 + k * 7, fy = y + k * 9 + Math.sin(t * 2 + k) * 2; c.fillStyle = H(col, .15); c.beginPath(); c.ellipse(fx, fy, 9, 5, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(fx - 7, fy); c.lineTo(fx - 15, fy - 5); c.lineTo(fx - 15, fy + 5); c.fill(); } }); // little shoals of fish
      each(camX, W, .22, 230, (x, i) => weed(c, x, 300, 70 + hash(i) * 60, H('#2f9a72', .1), t));
    },
    eraModernCity(c, camX, W, t) { // Shanghai today, at dusk
      const H = (col, d) => haze('eraModernCity', col, d);
      each(camX, W, .04, 52, (x, i) => tower(c, x, 268, 34 + hash(i) * 14, 56 + hash(i + 3) * 74, H('#5a6aa8', .45), 'rgba(255,232,170,.45)', i));
      each(camX, W, .07, 760, x => { const q = x + 120; c.fillStyle = H('#6a8ac8', .25); c.beginPath(); c.moveTo(q - 21, 272); c.bezierCurveTo(q - 26, 190, q - 12, 120, q - 9, 70); c.lineTo(q + 7, 62); c.bezierCurveTo(q + 14, 120, q + 24, 190, q + 21, 272); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q - 8, 272); c.bezierCurveTo(q + 14, 190, q - 6, 120, q + 5, 64); c.stroke(); pearlTower(c, q + 240, 276, H('#8a5a9a', .22), H('#e0508a', .12)); }); // Shanghai Tower and the Oriental Pearl
      mistBand(c, W, 262, 16, 'rgba(255,214,200,.6)');
      each(camX, W, .13, 88, (x, i) => tower(c, x, 292, 50 + hash(i + 7) * 20, 38 + hash(i) * 52, H('#46548a', .16), i % 3 ? 'rgba(255,224,140,.75)' : 'rgba(140,230,255,.75)', i + 50));
      const q = W + 320 - (t * 170) % (W + 1400); c.fillStyle = H('#7a86a8', .2); c.fillRect(0, 236, W, 5); each(camX, W, .16, 150, x => c.fillRect(x, 238, 7, 60)); c.fillStyle = '#f4f8ff'; c.beginPath(); c.roundRect(q - 260, 219, 260, 17, [16, 4, 4, 4]); c.fill(); c.fillStyle = '#4a78c8'; c.fillRect(q - 240, 224, 236, 5); // a fast train going by
    },
    eraOldCity(c, camX, W, t) { // the Bund in the 1930s
      const H = (col, d) => haze('eraOldCity', col, d);
      sun(c, W * .7, 104, 28, '#fff8e0', 'rgba(255,240,200,.7)');
      each(camX, W, .05, 118, (x, i) => bundHouse(c, x, 268, .82, H('#c0a48a', .4), H('#8a7060', .45), i));
      mistBand(c, W, 260, 14, 'rgba(255,240,214,.6)');
      each(camX, W, .12, 168, (x, i) => { bundHouse(c, x, 292, 1.12, H('#d8bc98', .15), H('#7e6250', .2), i + 1); c.fillStyle = H('#4a3a3a', .1); c.fillRect(x + 72, 200, 15, 62); c.fillStyle = ['#e84a5a', '#2aa8a0', '#f2a62a'][((i % 3) + 3) % 3]; c.globalAlpha = .75 + .25 * Math.sin(t * 2 + i); for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect(x + 75, 204 + k * 14.5, 9, 10, 3); c.fill(); } c.globalAlpha = 1; }); // shop signs lit with neon
      c.strokeStyle = 'rgba(60,44,40,.55)'; c.lineWidth = 1.5; for (const y of [146, 152]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } each(camX, W, .24, 300, x => { c.fillStyle = '#5a4a44'; c.fillRect(x, 140, 4, 160); c.fillRect(x - 14, 145, 32, 3); }); // tram wires
    },
    eraSong(c, camX, W, t) { // Kaifeng, in the colours of an old silk painting
      const H = (col, d) => haze('eraSong', col, d);
      ridge(c, camX, W, .03, 238, 44, H('#a8b090', .5), 3); each(camX, W, .06, 190, (x, i) => hall(c, x, 246 - hash(i) * 12, 110, 24, H('#7a7a6a', .4), H('#c8a878', .4)));
      c.fillStyle = H('#8ab0a8', .25); c.fillRect(0, 256, W, 44); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; each(camX, W, .1, 74, (x, i) => { const y = 264 + ((i % 4 + 4) % 4) * 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.stroke(); });
      each(camX, W, .1, 700, (x, i) => { rainbowBridge(c, x + 170, 276, H('#a8583a', .12), H('#7a3a2a', .15)); const b = x + 430 + Math.sin(t * .5 + i) * 8; c.fillStyle = H('#8a6040', .12); c.beginPath(); c.moveTo(b - 46, 270); c.quadraticCurveTo(b, 286, b + 46, 268); c.lineTo(b + 38, 281); c.lineTo(b - 38, 281); c.closePath(); c.fill(); c.fillStyle = H('#c8a868', .1); c.beginPath(); c.arc(b, 272, 17, Math.PI, 0); c.fill(); });
      each(camX, W, .2, 270, (x, i) => willow(c, x, 298, H('#6a5444', .12), H('#7a9a58', .18), t + i));
    },
    eraTangCity(c, camX, W, t) { // Chang'an: straight avenues, walled blocks and a brick pagoda
      const H = (col, d) => haze('eraTangCity', col, d);
      sun(c, W * .66, 128, 36, '#fff4cc', 'rgba(255,226,160,.75)'); ridge(c, camX, W, .02, 240, 50, H('#b08a90', .5), 5);
      each(camX, W, .05, 150, (x, i) => hall(c, x, 252 - hash(i) * 10, 110, 24, H('#6a7a6a', .4), H('#d88a6a', .4)));
      each(camX, W, .08, 820, x => { squarePagoda(c, x + 130, 272, H('#c89a68', .18), H('#8a6440', .22)); c.fillStyle = H('#b8906a', .2); c.beginPath(); c.moveTo(x + 400, 276); c.lineTo(x + 412, 214); c.lineTo(x + 588, 214); c.lineTo(x + 600, 276); c.fill(); c.fillStyle = H('#6a4a3a', .2); for (const d of [450, 488, 526]) { c.beginPath(); c.roundRect(x + d, 240, 24, 36, [12, 12, 0, 0]); c.fill(); } hall(c, x + 500, 214, 168, 30, H('#4a6a5a', .16), H('#c8483a', .2), '#ffe2a0'); }); // a city gate
      mistBand(c, W, 272, 12, 'rgba(255,236,200,.6)');
      each(camX, W, .2, 240, x => { c.fillStyle = H('#6a8a4a', .15); c.beginPath(); c.arc(x, 246, 20, 0, 7); c.arc(x + 20, 250, 15, 0, 7); c.fill(); }); c.fillStyle = H('#d0a878', .12); c.fillRect(0, 262, W, 40); c.fillStyle = H('#7a7a72', .15); c.fillRect(0, 257, W, 7); // trees behind the wall of a block
    },
    eraShang(c, camX, W, t) { // a walled town of pounded earth, with the smoke of the bronze workshops
      const H = (col, d) => haze('eraShang', col, d);
      sun(c, W * .3, 130, 34, '#fff2cc', 'rgba(255,220,160,.75)'); ridge(c, camX, W, .02, 222, 56, H('#9a88a0', .5), 2); ridge(c, camX, W, .05, 246, 34, H('#a89a78', .35), 7);
      c.fillStyle = H('#c89a62', .22); c.fillRect(0, 226, W, 74); c.strokeStyle = H('#a87a48', .3); c.lineWidth = 1.6; for (let y = 233; y < 298; y += 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } // the wall, one layer of earth on another
      each(camX, W, .1, 520, x => { c.fillStyle = H('#c89a62', .1); c.fillRect(x + 100, 208, 74, 92); c.fillStyle = H('#6a4a34', .2); c.fillRect(x + 122, 246, 30, 54); thatchHall(c, x + 137, 210, .85, H('#d8b078', .15), H('#a88448', .15), H('#7a4a34', .15)); });
      each(camX, W, .17, 260, (x, i) => { thatchHall(c, x, 298, 1.1, H('#e0b880', .08), H('#b08c4c', .1), H('#7a4a34', .1)); if (i % 2) { c.fillStyle = 'rgba(255,150,60,.8)'; c.beginPath(); c.arc(x + 84, 290, 8 + Math.sin(t * 8 + i) * 1.5, 0, 7); c.fill(); for (let k = 0; k < 5; k++) { const a = (k + (t * .45) % 1) / 5; c.fillStyle = 'rgba(90,80,90,' + (.32 * (1 - a)).toFixed(3) + ')'; c.beginPath(); c.arc(x + 84 + a * 26 + Math.sin(t + k) * 3, 276 - a * 100, 7 + a * 18, 0, 7); c.fill(); } } });
    },
    cnLantern(c, camX, W, t) { // Zigong on a festival night: giant lanterns of dinosaurs and fish over the roofs
      const H = (col, d) => haze('cnLantern', col, d);
      c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 36; i++) { c.globalAlpha = .3 + .5 * hash(i * 3); c.fillRect(hash(i) * W, hash(i + 90) * 110, 1.8, 1.8); } c.globalAlpha = 1;
      c.fillStyle = '#fff2cc'; c.beginPath(); c.arc(W * .8, 74, 21, 0, 7); c.fill();
      for (let i = 0; i < 9; i++) { const x = ((hash(i) * W * 1.3 - camX * .03 + Math.sin(t * .4 + i) * 8) % (W + 40) + W + 40) % (W + 40) - 20, y = 60 + hash(i + 5) * 110 - (t * 3 + i * 9) % 26; c.fillStyle = 'rgba(255,190,90,.9)'; c.beginPath(); c.roundRect(x, y, 7, 10, 3); c.fill(); } // sky lanterns
      each(camX, W, .05, 210, (x, i) => hall(c, x, 250 - hash(i) * 16, 120, 26, H('#5a3a6a', .3), H('#8a4a6a', .35), '#ffd27a'));
      each(camX, W, .05, 760, x => pagoda(c, x + 90, 246, 1.15, H('#6a3a62', .25), H('#e8945a', .15), 6));
      mistBand(c, W, 256, 18, 'rgba(255,170,120,.5)');
      each(camX, W, .13, 420, (x, i) => i % 2 ? giantLantern(c, x + 60, 282, 1.1, '#3a9a6a', '#d8ffb0', DINO, 6) : giantLantern(c, x + 60, 286 + Math.sin(t + i) * 3, 1.15, '#e8583a', '#ffe28a', CARP, 6));
      each(camX, W, .2, 230, (x, i) => hall(c, x, 290, 150, 26, H('#4a2a52', .08), H('#a8485a', .15), '#ffd98a'));
      lanternString(c, camX, W, .16, 40, t, 1, 16);
    },
    cnHuashan(c, camX, W, t) { // sheer pale peaks with pines on every edge, and a temple on one of them
      const H = (col, d) => haze('cnHuashan', col, d);
      sun(c, W * .76, 92, 26, '#fffaf0', 'rgba(255,246,220,.65)');
      each(camX, W, .03, 150, (x, i) => peak(c, x, 262, 110 + hash(i) * 50, 104 + hash(i + 4) * 62, H('#a8b0c4', .5), H('#949cb4', .5)));
      mistBand(c, W, 236, 22, 'rgba(255,255,255,.75)');
      each(camX, W, .08, 230, (x, i) => { const w = 120 + hash(i + 2) * 60, h = 110 + hash(i) * 70, top = 278 - h; peak(c, x, 278, w, h, H('#b8b0b0', .22), H('#978f94', .22), H('#f4ece4', .2));
        c.strokeStyle = H('#8a8288', .25); c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const q = x + (k - .6) * w * .16; c.beginPath(); c.moveTo(q, top + 26 + k * 6); c.quadraticCurveTo(q + 5, top + h * .5, q - 3, top + h * .82); c.stroke(); }
        for (let k = 0; k < 4; k++) pine(c, x + (k - 1.5) * w * .2, top + 5 + Math.abs(k - 1.5) * 13, .42, H('#4a7050', .18));
        if (i % 4 === 1) { pagoda(c, x + 3, top + 3, .5, H('#5a4a4a', .1), H('#c8584a', .12), 2); } });
      mistBand(c, W, 280, 18, 'rgba(255,255,255,.8)');
    },
    cnHarbin(c, camX, W, t) {
      const H = (col, d) => haze('cnHarbin', col, d);
      c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) { c.globalAlpha = .35 + .5 * hash(i * 3); c.fillRect(hash(i) * W, hash(i + 90) * 130, 1.8, 1.8); } c.globalAlpha = 1;
      each(camX, W, .05, 46, (x, i) => { const h = 26 + hash(i) * 40; c.fillStyle = H('#5a5a94', .42); c.fillRect(x - 20, 262 - h, 40, h); c.fillStyle = 'rgba(255,226,160,.55)'; for (let k = 0; k < 6; k++) if (hash(i * 7 + k) < .55) c.fillRect(x - 14 + (k % 3) * 11, 268 - h + (k / 3 | 0) * 13, 4, 6); });
      each(camX, W, .09, 900, x => sophia(c, x + 200, 266, .95, H('#a8483a', .2), H('#2f7a5c', .15), H('#f4dcc0', .1)));
      const lit = [['#5a8ae8', '#c8f0ff'], ['#c85aa8', '#ffd8f0'], ['#3aa8b8', '#d0fff4'], ['#d88a4a', '#fff0c0'], ['#7a62d8', '#e4dcff']];
      each(camX, W, .15, 170, (x, i) => { const [a, b] = lit[((i % 5) + 5) % 5], s = .8 + hash(i) * .5, g = c.createRadialGradient(x, 230, 6, x, 230, 90); g.addColorStop(0, a + '88'); g.addColorStop(1, a + '00'); c.fillStyle = g; c.fillRect(x - 90, 140, 180, 150); iceTower(c, x, 284, s, H(a, .12), b, 2 + (hash(i + 5) * 3 | 0)); });
      c.fillStyle = '#eaf4ff'; c.beginPath(); c.moveTo(0, 400); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, 284 - 5 * Math.sin((x + camX * .24) * .011)); c.lineTo(W + 12, 400); c.fill();
      each(camX, W, .3, 330, (x, i) => { const [a, b] = lit[(((i + 2) % 5) + 5) % 5]; c.fillStyle = H(a, .2); c.beginPath(); c.moveTo(x - 34, 298); c.lineTo(x - 34, 262); c.arc(x, 262, 34, Math.PI, 0); c.lineTo(x + 34, 298); c.lineTo(x + 21, 298); c.lineTo(x + 21, 264); c.arc(x, 264, 21, 0, Math.PI, true); c.lineTo(x - 21, 298); c.closePath(); c.fill(); c.strokeStyle = b; c.lineWidth = 2; c.stroke(); }); // ice arches
    },
    cnDanxia(c, camX, W, t) {
      const H = (col, d) => haze('cnDanxia', col, d);
      sun(c, W * .74, 96, 28, '#fff8e4', 'rgba(255,238,200,.7)');
      for (let i = 0; i < 3; i++) cloud(c, ((i * 330 - camX * .02) % (W + 260) + W + 260) % (W + 260) - 130, 66 + (i % 2) * 34, .7, 'rgba(255,255,255,.75)');
      each(camX, W, .03, 200, (x, i) => snowPeak(c, x, 216, 260, 74 + hash(i) * 34, H('#8fa0bc', .5), H('#7a8cac', .5), H('#ffffff', .1))); // the Qilian mountains
      const S1 = ['#d86a48', '#f0b866', '#c04a3a', '#f4d8a0', '#b85a4a', '#e8934e', '#8aa088', '#cc5a40', '#f2c47c', '#b04838'];
      stripedRidge(c, camX, W, .08, 236, 72, 2, S1.map(x => H(x, .42)), 9);
      mistBand(c, W, 244, 14, 'rgba(255,240,224,.6)');
      stripedRidge(c, camX, W, .16, 276, 84, 6, [...S1.slice(3), ...S1.slice(0, 3)].map(x => H(x, .2)), 10);
    },
    cnMingsha(c, camX, W, t) {
      const H = (col, d) => haze('cnMingsha', col, d);
      sun(c, W * .7, 128, 38, '#fff4cc', 'rgba(255,222,150,.75)');
      each(camX, W, .04, 300, (x, i) => dune(c, x, 250, 560, 90 + hash(i) * 50, H('#eab878', .4), H('#cc8c58', .4)));
      each(camX, W, .1, 420, (x, i) => { dune(c, x, 276, 640, 84 + hash(i + 3) * 40, H('#efbf7c', .22), H('#cf9258', .22)); });
      each(camX, W, .16, 1100, x => { // Crescent Lake and its pavilion
        const q = x + 420; c.fillStyle = H('#e4b878', .15); c.fillRect(q - 150, 270, 300, 30); c.fillStyle = H('#4aa0b8', .15); c.beginPath(); c.moveTo(q - 92, 278); c.quadraticCurveTo(q, 306, q + 92, 278); c.quadraticCurveTo(q, 290, q - 92, 278); c.fill();
        c.fillStyle = H('#6a8a4a', .2); for (let k = -6; k < 7; k++) { c.beginPath(); c.ellipse(q + k * 13, 275 - Math.abs(k) % 2 * 2, 7, 5, 0, 0, 7); c.fill(); } pagoda(c, q + 40, 274, .62, H('#7a4a34', .15), H('#d89a6a', .2), 3); });
      each(camX, W, .22, 620, (x, i) => { if (hash(i + 8) < .75) camelTrain(c, x, 288, .85, H('#7a4a2c', .12), t); });
      c.fillStyle = H('#f0c482', .1); c.beginPath(); c.moveTo(0, 400); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, 288 - 7 * Math.sin((x + camX * .28) * .008)); c.lineTo(W + 12, 400); c.fill();
    }
  });
  // Hilly ground: the same path as below, but its top follows up(x), the height of the hill at x.
  function hills(c, rid, x0, x1, up, sheet) { // sheet: the part covered with ice
    if (x1 <= x0) return;
    const [lip, soil, stripe] = GROUND[rid] || GROUND.terraces, xs = []; for (let x = x0; x < x1; x += 8) xs.push(x); xs.push(x1);
    const line = (dy, k = 1) => { c.beginPath(); xs.forEach((x, i) => c[i ? 'lineTo' : 'moveTo'](x, GY + dy - up(x) * k)); };
    const band = (a, b, col, k = 1) => { line(a, k); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], GY + b - up(xs[i]) * k); c.closePath(); c.fillStyle = col; c.fill(); };
    const g = c.createLinearGradient(0, GY - 90, 0, 405); g.addColorStop(0, mix(soil, '#ffffff', .12)); g.addColorStop(.6, soil); g.addColorStop(1, mix(soil, '#1a0e0a', .26));
    line(0); c.lineTo(x1, 410); c.lineTo(x0, 410); c.closePath(); c.fillStyle = g; c.fill();
    if (rid === 'cnDanxia') ['#f0bc6a', '#b8432f', '#f4dcae', '#d8703f', '#8e9c80', '#c04e36', '#eeb05c'].forEach((col, k) => band(20 + k * 15, 28 + k * 15, col, 1 - k * .07)); // rock layers
    else { band(36, 44, stripe, .85); band(70, 75, stripe, .6); if (rid === 'cnMingsha') { c.strokeStyle = 'rgba(255,240,205,.5)'; c.lineWidth = 1.4; for (const k of [22, 54, 88]) { line(k, 1 - k / 200); c.stroke(); } } }
    if (sheet) { const all = xs.slice(), keep = f => { xs.length = 0; xs.push(...all.filter(x => x >= sheet.x0 && x <= sheet.x1)); if (xs.length > 1) f(); xs.length = 0; xs.push(...all); };
      band(-2, 11, lip); keep(() => { band(-1, 21, '#7cc6e8'); band(-1, 9, '#d4f2ff'); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let x = Math.ceil(xs[0] / 58) * 58; x < xs[xs.length - 1] - 20; x += 58) { const d = x + hash(x) * 20; c.moveTo(d, GY + 7 - up(d)); c.lineTo(d + 9, GY + 15 - up(d + 9)); } c.stroke(); });
      c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; line(-2); c.stroke(); keep(() => { c.strokeStyle = 'rgba(30,60,90,.5)'; c.lineWidth = 1.3; line(21); c.stroke(); }); return; }
    band(9, 15, 'rgba(20,10,8,.2)'); band(-2, 11, lip); band(-1.5, 2, mix(lip, '#ffffff', .42));
    c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; line(-2); c.stroke(); c.strokeStyle = 'rgba(42,23,18,.38)'; c.lineWidth = 1.3; line(11); c.stroke();
  }
  // The mountain: a rocky slope with carved ledges and stairs. walls = the cliff behind the plank walk, bottom = how far down to paint.
  function mountain(c, rid, x0, x1, up, ledges, rise, walls, bottom, t) {
    if (x1 <= x0) return; const [lip, soil, stripe] = GROUND[rid] || GROUND.peaks, xs = [];
    for (let x = x0; x < x1; x += 10) xs.push(x); xs.push(x1); for (const q of ledges) if (q.x > x0 && q.x < x1) xs.push(q.x - .01, q.x + .01); for (const q of rise) if (q.x0 > x0 && q.x0 < x1) xs.push(q.x0 + .02); xs.sort((a, b) => a - b);
    const ys = xs.map(x => GY - up(x)), line = dy => { c.beginPath(); xs.forEach((x, i) => c[i ? 'lineTo' : 'moveTo'](x, ys[i] + dy)); };
    for (const w of walls) if (w.x1 > x0 && w.x0 < x1) { const b = GY - up((w.x0 + w.x1) / 2), top = b - 178; // the cliff face, with cracks and tufts of pine
      const g = c.createLinearGradient(0, top, 0, b); g.addColorStop(0, '#d8d0ca'); g.addColorStop(1, '#b8aeaa'); c.fillStyle = g; c.strokeStyle = 'rgba(42,23,18,.55)'; c.lineWidth = 2; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(w.x0, b); c.lineTo(w.x0 + 26, top + 70); for (let x = w.x0 + 60, k = 0; x < w.x1 - 50; x += 64, k++) c.lineTo(x, top + hash(k) * 26); c.lineTo(w.x1 - 26, top + 64); c.lineTo(w.x1, b); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(120,108,108,.45)'; c.lineWidth = 2; for (let x = w.x0 + 70, k = 0; x < w.x1 - 60; x += 46, k++) { const y = top + 40 + hash(k + 3) * 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y + 22, x - 2, y + 44 + hash(k) * 20); c.stroke(); }
      for (let x = w.x0 + 90, k = 0; x < w.x1 - 60; x += 190, k++) pine(c, x, top + 8 + hash(k) * 14, .7, '#5a8058'); }
    const hi = Math.min(...ys), g = c.createLinearGradient(0, hi, 0, hi + 330); g.addColorStop(0, mix(soil, '#ffffff', .2)); g.addColorStop(.5, soil); g.addColorStop(1, mix(soil, '#1a0e0a', .3));
    line(0); c.lineTo(x1, bottom); c.lineTo(x0, bottom); c.closePath(); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.strokeStyle = stripe; c.lineWidth = 3; c.lineCap = 'round'; c.globalAlpha = .7; // cracks in the rock
    for (let i = Math.floor(x0 / 84); i <= Math.ceil(x1 / 84); i++) { const x = i * 84 + hash(i) * 50, y = GY - up(x) + 34 + hash(i + 7) * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y + 26); c.lineTo(x + 3, y + 52); c.moveTo(x + 9, y + 26); c.lineTo(x + 26, y + 40); c.stroke(); }
    c.restore();
    const strip = (a, b, col, keep) => { c.fillStyle = col; const seg = []; const flush = () => { if (seg.length > 1) { c.beginPath(); seg.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y + a)); for (let i = seg.length - 1; i >= 0; i--) c.lineTo(seg[i][0], seg[i][1] + b); c.closePath(); c.fill(); } seg.length = 0; }; xs.forEach((x, i) => { if (!keep || keep(ys[i])) seg.push([x, ys[i]]); else flush(); }); flush(); };
    strip(-2, 10, lip); strip(-3, 13, '#ffffff', y => GY - y > 250); strip(9, 14, 'rgba(120,150,190,.45)', y => GY - y > 250); // snow higher up
    c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; line(-2); c.stroke();
    for (const q of rise) if (q.x1 > x0 && q.x0 < x1 && q.b - q.a > 40 && q.x1 - q.x0 < 260) { // stone stairs with a chain to hold
      const n = Math.round((q.x1 - q.x0) / 15), w = (q.x1 - q.x0) / n, r = (q.b - q.a) / n; c.fillStyle = '#d8d2ca'; c.strokeStyle = INK; c.lineWidth = 1.6;
      for (let i = 0; i < n; i++) { const x = q.x0 + i * w, y = GY - q.a - r * i; c.beginPath(); c.moveTo(x, y + 9); c.lineTo(x, y - r - 1); c.lineTo(x + w + 1, y - r - 1); c.lineTo(x + w + 1, y + 9 - r); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - r - 1); c.lineTo(x + w, y - r - 1); c.stroke(); }
      const P = [0, .33, .66, 1].map(k => [q.x0 + (q.x1 - q.x0) * k, GY - q.a - (q.b - q.a) * k]); c.strokeStyle = '#6a5a52'; c.lineWidth = 3; for (const [x, y] of P) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30); c.stroke(); }
      c.lineWidth = 1.8; c.setLineDash([4, 2.5]); c.beginPath(); P.forEach(([x, y], i) => i ? c.quadraticCurveTo((x + P[i - 1][0]) / 2, (y + P[i - 1][1]) / 2 - 19, x, y - 29) : c.moveTo(x, y - 29)); c.stroke(); c.setLineDash([]); }
    for (const q of ledges) if (q.x > x0 && q.x < x1) { const y = GY - up(q.x + .5); c.fillStyle = '#c4bcb4'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(q.x - 2, y - 2, 18, q.d + 2, 3); c.fill(); c.stroke(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(42,23,18,.45)'; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(q.x, y + q.d * k / 3); c.lineTo(q.x + 14, y + q.d * k / 3); c.stroke(); } }
  }
  // One platform of a high path. y = its top, g = the ground below it.
  function deck(c, q, y, g, t) {
    if (ISLES.DECKS[q.kind]) { c.save(); ISLES.DECKS[q.kind](c, q, y, g, t); c.restore(); return; }
    if (q.kind === 'float' || q.kind === 'pole' || q.kind === 'dingding' || q.kind === 'planter' || q.kind === 'skyway') return moreDecks(c, q, y, g, t);
    const w = q.x1 - q.x0; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK;
    if (q.kind === 'stall') { // a market stall: a sturdy table with a striped cloth
      c.lineWidth = 3; for (const x of [q.x0 + 8, q.x1 - 8]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, g); c.stroke(); } c.lineWidth = 2.4; c.fillStyle = '#c98a4a'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 9, 3); c.fill(); c.stroke();
      for (let k = 0; k < 6; k++) { const a = q.x0 + 4 + (w - 8) * k / 6; c.fillStyle = k % 2 ? '#fff0d0' : '#d8413a'; c.beginPath(); c.moveTo(a, y + 8); c.lineTo(a + (w - 8) / 6, y + 8); c.lineTo(a + (w - 8) / 6, y + 19); c.quadraticCurveTo(a + (w - 8) / 12, y + 26, a, y + 19); c.closePath(); c.fill(); } }
    if (q.kind === 'car') { c.lineWidth = 2.6; c.fillStyle = '#3ab0a0'; c.beginPath(); c.moveTo(q.x0 + 1, g - 8); c.lineTo(q.x0 + 1, y + 6); c.quadraticCurveTo(q.x0 + 2, y - 1, q.x0 + 12, y - 1); c.lineTo(q.x1 - 16, y - 1); c.quadraticCurveTo(q.x1 - 8, y, q.x1 - 5, g - 26); c.lineTo(q.x1, g - 21); c.lineTo(q.x1, g - 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dff4ff'; const m = (w - 34) / 2; c.beginPath(); c.roundRect(q.x0 + 9, y + 5, m, 14, 3); c.roundRect(q.x0 + 14 + m, y + 5, m, 14, 3); c.fill(); for (const x of [q.x0 + 20, q.x1 - 20]) { c.fillStyle = '#2a2a34'; c.beginPath(); c.arc(x, g - 8, 8.5, 0, 7); c.fill(); c.fillStyle = '#c8d0dc'; c.beginPath(); c.arc(x, g - 8, 3.5, 0, 7); c.fill(); } } // a small van
    if (q.kind === 'crates') { c.lineWidth = 2.4; for (let k = 0; k < 4; k++) { const cw = w / 2, a = q.x0 + (k % 2) * cw, b = y - 1 + (k > 1 ? (g - y) / 2 : 0); c.fillStyle = k % 3 ? '#b87f48' : '#c99458'; c.beginPath(); c.roundRect(a, b, cw, (g - y) / 2 + 1, 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(90,56,26,.45)'; c.fillRect(a + 4, b + 10, cw - 8, 3); } }
    if (q.kind === 'mound' || q.kind === 'earth') { // pounded earth, built up in thin layers
      const gr = c.createLinearGradient(0, y, 0, g); gr.addColorStop(0, '#d8ac70'); gr.addColorStop(1, '#b8874c'); c.fillStyle = gr; c.strokeStyle = 'rgba(42,23,18,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x0 + 2, y); c.lineTo(q.x1 - 2, y); c.lineTo(q.x1 + 4, g); c.lineTo(q.x0 - 4, g); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(130,84,40,.4)'; c.lineWidth = 1.5; for (let k = y + 13; k < g - 2; k += 8) { c.beginPath(); c.moveTo(q.x0 + 2, k); c.lineTo(q.x1 - 2, k); c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#e8c88a'; c.beginPath(); c.roundRect(q.x0 - 3, y - 1, w + 6, 9, 3); c.fill(); c.stroke(); }
    if (q.kind === 'train') { // a metro train standing on its bridge
      c.fillStyle = 'rgba(138,148,168,.8)'; for (let x = q.x0 + 34; x < q.x1 - 20; x += 118) c.fillRect(x, y + 46, 14, g - y - 46); c.lineWidth = 2.5; c.fillStyle = '#a4aec0'; c.beginPath(); c.roundRect(q.x0 - 4, y + 41, w + 8, 9, 2); c.fill(); c.stroke(); c.fillStyle = '#f4f7fb'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 40, [9, 9, 4, 4]); c.fill(); c.stroke(); c.fillStyle = ['#e0485a', '#2a9ad8', '#3ab07a'][(q.n || 0) % 3]; c.fillRect(q.x0 + 2, y + 27, w - 4, 6); c.fillStyle = '#ffe9a8'; for (let x = q.x0 + 12; x < q.x1 - 26; x += 30) { c.beginPath(); c.roundRect(x, y + 9, 21, 13, 3); c.fill(); } c.fillStyle = '#c8d0dc'; c.fillRect(q.x0 + 7, y + 1, w - 14, 2.5); }
    if (q.kind === 'tram') { // an old green tram, waiting at its stop
      c.fillStyle = 'rgba(74,70,70,.8)'; for (let x = q.x0 + 34; x < q.x1 - 20; x += 62) { c.beginPath(); c.arc(x, g - 9, 9, 0, 7); c.fill(); } c.lineWidth = 2; c.strokeStyle = 'rgba(42,23,18,.6)'; c.fillStyle = '#5a9478'; c.beginPath(); c.roundRect(q.x0 + 6, y + 8, w - 12, g - y - 20, 6); c.fill(); c.stroke(); c.fillStyle = '#efe2c0'; c.fillRect(q.x0 + 8, y + 12, w - 16, 34); c.fillStyle = 'rgba(120,160,170,.75)'; for (let x = q.x0 + 16; x < q.x1 - 34; x += 34) c.fillRect(x, y + 16, 26, 26); c.fillStyle = '#e0b85a'; c.fillRect(q.x0 + 8, y + 56, w - 16, 3);
      c.lineWidth = 2.5; c.strokeStyle = INK; c.fillStyle = '#7a4a34'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 10, 5); c.fill(); c.stroke(); }
    if (q.kind === 'tile') { // a shop: soft walls behind the street, and a firm tiled roof to run on
      const song = q.era === 'song', tang = q.era === 'tang', bay = (w - 32) / 4;
      if (song || tang) { c.fillStyle = song ? ['#d8b888', '#c8a478', '#d8c098'][(q.n || 0) % 3] : '#f0e0c4'; c.fillRect(q.x0 + 12, y + 8, w - 24, g - y - 8); c.fillStyle = song ? '#9a6a48' : '#c8604a'; for (let k = 0; k < 5; k++) c.fillRect(q.x0 + 12 + bay * k, y + 10, 8, g - y - 10); if (tang) c.fillRect(q.x0 + 12, y + 20, w - 24, 6); c.fillStyle = song ? 'rgba(110,70,44,.4)' : 'rgba(110,140,110,.65)'; for (let k = 0; k < 4; k++) c.fillRect(q.x0 + 28 + bay * k, y + 36, bay - 24, song ? 5 : 22);
        if (song) for (const k of [1, 3]) { const x = q.x0 + 16 + bay * k, f = Math.sin(t * 2 + x) * 2; c.fillStyle = k > 1 ? '#3a6a8a' : '#b8483a'; c.beginPath(); c.moveTo(x - 7, y + 18); c.lineTo(x + 7, y + 18); c.lineTo(x + 7 + f, y + 54); c.lineTo(x + f, y + 48); c.lineTo(x - 7 + f, y + 54); c.fill(); } } // cloth signs over the shop doors
      const wall = ['#8a5062', '#7a5a78', '#9a5a54'][(q.n || 0) % 3]; if (!song && !tang) { c.fillStyle = wall; c.fillRect(q.x0 + 12, y + 8, w - 24, g - y - 8); c.fillStyle = 'rgba(255,206,120,.75)'; const nw = Math.max(2, Math.round((w - 40) / 46)); for (let k = 0; k < nw; k++) { const a = q.x0 + 24 + (w - 48) * k / nw, ww = (w - 48) / nw - 10; c.fillRect(a, y + 30, ww, 34); c.fillStyle = wall; c.fillRect(a + ww / 2 - 1, y + 30, 2, 34); c.fillRect(a, y + 46, ww, 2); c.fillStyle = 'rgba(255,206,120,.75)'; } }
      c.lineWidth = 2.5; c.fillStyle = song ? '#6e6a62' : tang ? '#4a6a5c' : '#4a5a72'; c.beginPath(); c.moveTo(q.x0 - 8, y + 13); c.quadraticCurveTo(q.x0 - 1, y + 9, q.x0 + 3, y - 1); c.lineTo(q.x1 - 3, y - 1); c.quadraticCurveTo(q.x1 + 1, y + 9, q.x1 + 8, y + 13); c.lineTo(q.x1 - 6, y + 18); c.lineTo(q.x0 + 6, y + 18); c.closePath(); c.fill(); c.stroke(); c.fillStyle = song ? '#a8a294' : tang ? '#8ab09a' : '#8a9ab4'; c.fillRect(q.x0 + 5, y, w - 10, 3); c.lineWidth = 1.4; c.strokeStyle = 'rgba(20,20,40,.5)'; for (let x = q.x0 + 14; x < q.x1 - 8; x += 12) { c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + 16); c.stroke(); }
      if (!song) for (const x of [q.x0 + 20, q.x1 - 20]) lantern(c, x, y + 20, .62, t + x); }
    if (q.kind === 'boulder' || q.kind === 'shelf') { // cave stone: a block to climb on, or a long ledge hung with stone icicles
      c.lineWidth = 2.5; c.fillStyle = '#8a7ab4'; c.beginPath(); if (q.kind === 'boulder') { c.moveTo(q.x0 - 6, g); c.quadraticCurveTo(q.x0 - 4, y + 4, q.x0 + 8, y); c.lineTo(q.x1 - 8, y); c.quadraticCurveTo(q.x1 + 4, y + 4, q.x1 + 6, g); } else { c.moveTo(q.x0, y); c.lineTo(q.x1, y); c.lineTo(q.x1 - 4, y + 12); for (let x = q.x1 - 14, k = 0; x > q.x0 + 14; x -= 20, k++) { c.lineTo(x, y + 13); c.lineTo(x - 5, y + 19 + hash(k + Math.round(q.x0)) * 17); c.lineTo(x - 11, y + 13); } c.lineTo(q.x0 + 4, y + 12); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8c8f0'; c.beginPath(); c.roundRect(q.x0 + 4, y + 1, w - 8, 4, 2); c.fill(); }
    if (q.kind === 'tubs') { c.lineWidth = 2.4; for (let k = 0; k < 2; k++) { const a = q.x0 + k * w / 2, bw = w / 2; c.fillStyle = k ? '#c98e52' : '#d8a468'; c.beginPath(); c.roundRect(a + 1, y - 1, bw - 2, g - y + 1, 4); c.fill(); c.stroke(); c.fillStyle = '#9a6230'; c.fillRect(a + 2, y + 10, bw - 4, 4); c.fillRect(a + 2, g - 13, bw - 4, 4); } } // two tall bath tubs, upside down
    if (q.kind === 'plank') { // boards on beams set in the rock, with a chain along the cliff
      c.strokeStyle = '#6a4a34'; c.lineWidth = 6; for (let x = q.x0 + 14; x < q.x1 - 6; x += 52) { c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x - 9, y + 24); c.stroke(); }
      if (q.h > 60) { c.strokeStyle = 'rgba(80,66,60,.8)'; c.lineWidth = 2; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(q.x0 + 4, y - 40); for (let x = q.x0 + 4; x < q.x1 - 30; x += 56) c.quadraticCurveTo(x + 28, y - 30, Math.min(q.x1 - 4, x + 56), y - 40); c.stroke(); c.setLineDash([]); }
      c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#a8774a'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 10, 3); c.fill(); c.stroke(); c.fillStyle = '#cf9c66'; c.fillRect(q.x0 + 3, y + 1, w - 6, 2.6);
      c.lineWidth = 1.3; c.strokeStyle = 'rgba(42,23,18,.55)'; for (let x = q.x0 + 24; x < q.x1 - 8; x += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 8); c.stroke(); }
    }
  }
  // The snow rushing down behind you: ground(x) gives the slope.
  function avalanche(c, x, x0, ground, t) {
    for (const [dx, col, k] of [[-26, '#a9c4e0', 1.12], [-8, '#dcebf8', 1], [-16, '#ffffff', .82]]) { c.fillStyle = col;
      for (let i = 0; i < 9; i++) { const q = x + dx - i * 34, r = (30 + 13 * hash(i) + i * 4 + Math.sin(t * 9 + i * 2) * 4) * k; if (q + r < x0) break; const y = ground(q); c.beginPath(); c.arc(q, y - r * .55, r, 0, 7); c.fill(); if (i) { c.beginPath(); c.arc(q + 10, y - r * 1.5 - Math.sin(t * 7 + i) * 5, r * .7, 0, 7); c.fill(); } } }
    c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(80,120,160,.6)'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const a = (t * 2.2 + i / 6) % 1, q = x - 6 + a * 34 + i * 3; c.beginPath(); c.arc(q, ground(q) - 12 - Math.sin(a * Math.PI) * (26 + i * 5), 3.5 + i % 3, 0, 7); c.fill(); c.stroke(); }
  }
  // Clouds you climb up through, and then look down on.
  function cloudSea(c, camX, W, alt, t) {
    const y = Math.min(276, 60 + alt * .5), a = Math.min(1, alt / 160); c.save(); c.globalAlpha = a;
    for (const [pf, dy, s, col] of [[.05, -16, 1.5, 'rgba(255,255,255,.7)'], [.11, 8, 2, 'rgba(255,255,255,.92)']]) for (let i = -1; i < W / 110 + 2; i++) { const o = ((camX * pf + t * 3) % 110 + 110) % 110; cloud(c, i * 110 - o + (dy > 0 ? 40 : 0), y + dy + 5 * Math.sin(i * 2.1), s, col); }
    if (alt > 420) { c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(0, y + 24, W, 400); } c.restore();
  }
  // Painted parallax layers from assets/manifest.json, each covering the full 400-unit height and tiling sideways.
  function layers(c, camX, W, b) {
    const m = c.getTransform(), d = m.d, fit = !m.b && !m.c && d > 0 && Math.abs(m.a) === d && ASSETS.fitted(b, Math.round(400 * d));
    if (fit) { // copies of exactly the right size, laid on whole pixels
      c.save(); c.setTransform(Math.sign(m.a), 0, 0, 1, Math.round(m.e), Math.round(m.f));
      for (const l of fit) { const w = l.img.width, off = ((Math.round(camX * (l.pf || 0) * d)) % w + w) % w; for (let x = -off; x < W * d; x += w) c.drawImage(l.img, x, 0); }
      c.restore(); return;
    }
    for (const l of b.layers) {
      const im = l.img, dh = 400, dw = im.width * dh / im.height, off = ((camX * (l.pf || 0)) % dw + dw) % dw;
      for (let x = -off; x < W; x += dw) c.drawImage(im, x, 0, dw, dh);
    }
  }
  function far(c, camX, W, rid, t) {
    const ext = typeof ASSETS !== 'undefined' && ASSETS.bg(rid, c.canvas);
    if (ext) layers(c, camX, W, ext); else if (typeof ASSETS === 'undefined' || !ASSETS.waitingBg(rid, c.canvas)) (FAR[rid] || FAR.terraces)(c, camX, W, t);
    // soften everything just above the path so the race reads on top of it
    const g = c.createLinearGradient(0, 230, 0, GY); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, mix((SKY[rid] || SKY.terraces)[1], '#ffffff', .3) + '99');
    c.fillStyle = g; c.fillRect(0, 230, W, GY - 230);
    grain(c, W);
    return !!ext; // true when the painted art was used, so thumbnails know they are finished
  }
  // Nothing stands on the path any more except things you play with; this adds multi-toned pebbles, strata stones and tiny grass blades in the soil.
  function near(c, rid, x0, x1, t, seed, skip) {
    const [lip, soil] = GROUND[rid] || GROUND.terraces;
    const dark = mix(soil, '#1a0e0a', .18), lite = mix(soil, '#ffffff', .18), tuft = mix(lip, '#2a4a18', .18);
    for (let i = Math.floor(x0 / 72); i <= Math.ceil(x1 / 72); i++) {
      const x = i * 72 + hash(i + seed) * 52; if (x < x0 || x > x1 || (skip && skip(x))) continue;
      if (/palace|Palace|Hall|Hue/.test(rid)) continue; // no pebbles in a lacquered palace floor
      const py = GY + 26 + hash(i * 7) * 52, rx = 3.5 + hash(i) * 4.5, ry = 2.2 + hash(i + 3) * 1.4;
      c.fillStyle = dark; c.beginPath(); c.ellipse(x, py, rx, ry, 0, 0, 7); c.fill();
      c.fillStyle = lite; c.beginPath(); c.ellipse(x - rx * .2, py - ry * .25, rx * .55, ry * .45, 0, 0, 7); c.fill();
      if (hash(i * 11) < .45 && !/wall|Palace|palace|Hall|Hue|HoiAn|Hanok|City|Sukhothai|Bodhgaya|Kushi/.test(rid)) {
        c.strokeStyle = tuft; c.lineWidth = 1.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, GY - 1); c.lineTo(x - 2.5, GY - 5.5); c.moveTo(x + 2, GY - 1); c.lineTo(x + 4, GY - 5); c.stroke();
      }
    }
  }
  // The path. A sculpted lip sits on top with a crisp dark edge line, layered soil gradient, and stonework where fitting.
  function ground(c, rid, x0, x1, floating) {
    const [lip, soil, stripe] = GROUND[rid] || GROUND.terraces;
    if (floating) { // sculpted granite peak top over the clouds
      const fg = c.createLinearGradient(0, GY, 0, GY + 140);
      fg.addColorStop(0, mix(soil, '#ffffff', .12)); fg.addColorStop(.55, soil); fg.addColorStop(1, mix(soil, '#1e1624', .28));
      c.fillStyle = fg; c.beginPath(); c.roundRect(x0, GY, x1 - x0, 140, [10, 10, 32, 32]); c.fill();
      c.fillStyle = stripe; c.fillRect(x0 + 8, GY + 30, Math.max(0, x1 - x0 - 16), 6); c.fillRect(x0 + 14, GY + 62, Math.max(0, x1 - x0 - 28), 5);
      c.fillStyle = lip; c.beginPath(); c.roundRect(x0, GY - 2, x1 - x0, 13, [8, 8, 3, 3]); c.fill();
      c.fillStyle = mix(lip, '#ffffff', .38); c.beginPath(); c.roundRect(x0 + 3, GY - 1, Math.max(0, x1 - x0 - 6), 3.5, 2); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x0, GY - 2, x1 - x0, 142, [10, 10, 32, 32]); c.stroke();
      return;
    }
    const sg = c.createLinearGradient(0, GY, 0, 405);
    sg.addColorStop(0, mix(soil, '#ffffff', .08)); sg.addColorStop(.45, soil); sg.addColorStop(1, mix(soil, '#1a0e0a', .26));
    c.fillStyle = sg; c.fillRect(x0, GY, x1 - x0, 110);
    if (rid === 'wall' || rid === 'vnHoiAn' || rid === 'koHanok' || rid === 'thSukhothai' || rid === 'lnCity' || rid === 'boVillage' || rid === 'tmVillage' || rid === 'tmHall' || rid === 'bdBodhgaya') { // dressed stone walkway: shaded courses & highlights
      for (let y = GY + 20, r = 0; y < 400; y += 18, r++) {
        c.fillStyle = r % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'; c.fillRect(x0, y, x1 - x0, 18);
        c.strokeStyle = 'rgba(60,42,34,.36)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
        for (let x = Math.ceil(x0 / 44) * 44 + (r % 2) * 22; x < x1; x += 44) {
          c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18); c.stroke();
        }
      }
    } else {
      // Soft organic earth strata bands
      c.fillStyle = stripe;
      c.beginPath(); c.moveTo(x0, GY + 38);
      for (let x = x0; x <= x1; x += 36) c.lineTo(x, GY + 38 + Math.sin(x * .018) * 2.2);
      for (let x = x1; x >= x0; x -= 36) c.lineTo(x, GY + 47 + Math.sin(x * .018 + .5) * 2.2);
      c.closePath(); c.fill();
      c.globalAlpha = .72; c.fillRect(x0, GY + 74, x1 - x0, 5); c.globalAlpha = 1;
    }
    // Soft shadow under the lip, sculpted two-tone lip, and crisp dark ground line
    c.fillStyle = 'rgba(20,10,8,.20)'; c.fillRect(x0, GY + 11, x1 - x0, 5);
    const lg = c.createLinearGradient(0, GY - 2, 0, GY + 11);
    lg.addColorStop(0, mix(lip, '#ffffff', .22)); lg.addColorStop(.45, lip); lg.addColorStop(1, mix(lip, '#000000', .14));
    c.fillStyle = lg; c.fillRect(x0, GY - 2, x1 - x0, 13);
    c.fillStyle = mix(lip, '#ffffff', .42); c.fillRect(x0, GY - 1.5, x1 - x0, 3);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, GY - 2); c.lineTo(x1, GY - 2); c.stroke();
    c.strokeStyle = 'rgba(42,23,18,.38)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0, GY + 11); c.lineTo(x1, GY + 11); c.stroke();
    if (rid === 'palace' || rid === 'vnHue' || rid === 'jpHall' || rid === 'koPalace' || rid === 'thHall' || rid === 'boPalace' || rid === 'bdKushi') {
      c.fillStyle = '#f4be28'; c.fillRect(x0, GY + 18, x1 - x0, 4.5);
      c.fillStyle = 'rgba(255,248,200,.55)'; c.fillRect(x0, GY + 18, x1 - x0, 1.5);
    }
  }
  // The dark edge where the path stops at a river bank or a cliff.
  function edge(c, x, dir) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, GY - 2); c.lineTo(x, GY + 14); c.stroke(); }
  // The Jade Emperor on his throne, for the finish gate and Story mode.
  // Uses assets/sprites/emperor/idle.png when loaded, with a matching procedural fallback.
  function emperor(c, ex, ey, t = 0) {
    const ext = typeof ASSETS !== 'undefined' && ASSETS.sprite('emperor');
    if (ext) {
      const { a, f } = ASSETS.frame(ext, 'idle', t), fw = a.w || ext.w || 256, fh = a.h || ext.h || 256, u = ext.scale || .4, [ax, ay] = ext.anchor || [128, 232];
      c.drawImage(a.img, f * fw, 0, fw, fh, ex - ax * u, ey - ay * u, fw * u, fh * u);
      return;
    }
    if (typeof ASSETS !== 'undefined' && ASSETS.waiting('emperor')) return;
    const sw = Math.sin(t * 2) * .8, hy = ey - 65;
    const hg = c.createRadialGradient(ex, ey - 56, 6, ex, ey - 56, 54);
    hg.addColorStop(0, 'rgba(255,244,185,.85)'); hg.addColorStop(1, 'rgba(255,200,90,0)');
    c.fillStyle = hg; c.beginPath(); c.arc(ex, ey - 56, 54, 0, 7); c.fill();
    // Throne back & jade dais
    c.fillStyle = '#f4efe4'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(ex - 34, ey - 8, 68, 8); c.strokeRect(ex - 34, ey - 8, 68, 8);
    c.fillStyle = '#9e1420'; c.beginPath(); c.roundRect(ex - 26, ey - 63, 52, 53, [11, 11, 3, 3]); c.fill(); c.stroke();
    c.strokeStyle = '#f2c234'; c.lineWidth = 1.8; c.beginPath(); c.roundRect(ex - 24, ey - 61, 48, 49, [10, 10, 2, 2]); c.stroke();
    // Imperial golden brocade robes, crimson collar & cuffs, jade sash
    c.fillStyle = '#f2bd2e'; c.strokeStyle = INK; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(ex - 25, ey - 8); c.quadraticCurveTo(ex - 27, ey - 34, ex - 18, ey - 50); c.quadraticCurveTo(ex, ey - 56, ex + 18, ey - 50); c.quadraticCurveTo(ex + 27, ey - 34, ex + 25, ey - 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c81824'; c.fillRect(ex - 24, ey - 13, 48, 4.5);
    c.strokeStyle = '#c81824'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(ex - 8, ey - 52); c.lineTo(ex + 2, ey - 40); c.moveTo(ex + 8, ey - 52); c.lineTo(ex - 4, ey - 38); c.stroke();
    c.fillStyle = '#2e8b68'; c.fillRect(ex - 15, ey - 22, 30, 4);
    // Ceremonial jade tablet & clasped hands
    c.fillStyle = '#e6f5ec'; c.strokeStyle = '#6da488'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(ex - 3.2, ey - 27); c.lineTo(ex - 2.4, ey - 43); c.lineTo(ex, ey - 46); c.lineTo(ex + 2.4, ey - 43); c.lineTo(ex + 3.2, ey - 27); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f5d2aa'; c.beginPath(); c.ellipse(ex - 3.4, ey - 31, 3.2, 2.4, 0, 0, 7); c.ellipse(ex + 3.4, ey - 31, 3.2, 2.4, 0, 0, 7); c.fill();
    // Face, silver brows, flowing beard & Mianguan pearl-fringed crown
    c.fillStyle = '#f5d2aa'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(ex, hy, 12.8, 13.2, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#231614'; c.beginPath(); c.arc(ex - 5, hy - 1.4, 1.6, 0, 7); c.arc(ex + 5, hy - 1.4, 1.6, 0, 7); c.fill();
    c.fillStyle = '#f6f4f0'; c.beginPath(); c.moveTo(ex - 6, hy + 6); c.quadraticCurveTo(ex - 7, hy + 18, ex - 4 + sw * .3, hy + 23); c.quadraticCurveTo(ex, hy + 28, ex + 4 + sw * .3, hy + 23); c.quadraticCurveTo(ex + 7, hy + 18, ex + 6, hy + 6); c.closePath(); c.fill();
    c.fillStyle = '#1e1618'; c.strokeStyle = '#f2c234'; c.lineWidth = 1.4;
    c.beginPath(); c.roundRect(ex - 10.5, hy - 18, 21, 8, [5, 5, 1, 1]); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(ex - 18, hy - 19); c.lineTo(ex + 18, hy - 19); c.lineTo(ex + 15, hy - 23); c.lineTo(ex - 15, hy - 23); c.closePath(); c.fill(); c.stroke();
    for (let i = -3; i <= 3; i++) { const lx = ex + i * 4.3; c.strokeStyle = '#c81824'; c.lineWidth = .9; c.beginPath(); c.moveTo(lx, hy - 18.5); c.lineTo(lx + sw * .4, hy - 9); c.stroke(); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(lx + sw * .25, hy - 13, 1.1, 0, 7); c.fill(); }
  }
  // The Kazakh finish: the top of the ridge, with the sun rising behind it and a row of felt pennants.
  function sunrise(c, f, t) {
    const sx = f + 60, sy = GY - 40;
    c.save(); c.translate(sx, sy); c.rotate(t * .1); c.fillStyle = 'rgba(255,214,120,.38)';
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(-10, -60); c.lineTo(0, -230); c.lineTo(10, -60); c.closePath(); c.fill(); } c.restore();
    const g = c.createRadialGradient(sx, sy, 20, sx, sy, 110); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, 110, 0, 7); c.fill();
    c.fillStyle = '#ffd24a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, 58, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(sx - 14, sy - 22, 18, 0, 7); c.fill();
    // the crest of the ridge in front of the sun
    c.fillStyle = '#d8b65a'; c.beginPath(); c.moveTo(f - 120, GY); c.quadraticCurveTo(f + 60, GY - 46, f + 260, GY); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    // a string of pennants across the finish
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(f - 6, GY); c.lineTo(f - 6, GY - 150); c.moveTo(f + 150, GY); c.lineTo(f + 150, GY - 150); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(f - 6, GY - 146); c.quadraticCurveTo(f + 72, GY - 120, f + 150, GY - 146); c.stroke();
    for (let i = 0; i < 8; i++) { const k = (i + .5) / 8, px = f - 6 + k * 156, py = GY - 146 + Math.sin(k * Math.PI) * 13 * 2 * (1 - Math.abs(k - .5)) + 2 + Math.sin(t * 3 + i) * 1.2;
      c.fillStyle = ['#1f8ac0', '#ffd24a', '#c8102e', '#ffffff'][((i % 4) + 4) % 4]; c.beginPath(); c.moveTo(px - 7, py); c.lineTo(px + 7, py); c.lineTo(px, py + 15); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); }
  }
  // The heavenly gate at the finish, with the Jade Emperor seated on his throne inside the golden portal.
  function heavenGate(c, f, t, label = '天宫', latin, style) {
    const cx = f + 105;
    // Warm golden portal radiance behind the central bay
    const pg = c.createRadialGradient(cx, GY - 90, 12, cx, GY - 90, 145);
    pg.addColorStop(0, 'rgba(255,242,185,.92)'); pg.addColorStop(.55, 'rgba(255,214,125,.38)'); pg.addColorStop(1, 'rgba(255,200,100,0)');
    c.fillStyle = pg; c.beginPath(); c.arc(cx, GY - 90, 145, 0, 7); c.fill();

    // White marble terrace plinth & steps
    c.fillStyle = '#f6f0e4'; c.strokeStyle = FG_INK; c.lineWidth = 2.0;
    c.beginPath(); c.roundRect(f - 22, GY - 18, 254, 18, [4, 4, 0, 0]); c.fill(); c.stroke();
    c.fillStyle = '#e8dec8'; c.fillRect(f + 56, GY - 18, 98, 6); c.fillRect(f + 62, GY - 12, 86, 6);

    // Four lacquered palace pillars with carved stone bases & dougong bracket caps
    const pCol = style === 'th' ? '#f4ecd8' : '#b81020';
    for (const dx of [-10, 50, 144, 204]) {
      const px = f + dx;
      c.fillStyle = pCol; c.strokeStyle = FG_INK; c.lineWidth = 2.0;
      c.fillRect(px, GY - 190, 16, 172); c.strokeRect(px, GY - 190, 16, 172);
      // Pillar highlight & golden collar/base
      c.fillStyle = style === 'th' ? 'rgba(180,140,80,.18)' : 'rgba(255,255,255,.18)'; c.fillRect(px + 2, GY - 188, 4, 168);
      c.fillStyle = '#e8b834'; c.fillRect(px - 2, GY - 190, 20, 7); c.strokeRect(px - 2, GY - 190, 20, 7);
      c.fillRect(px - 2, GY - 25, 20, 7); c.strokeRect(px - 2, GY - 25, 20, 7);
    }

    // Crossbeams & tiered roofs (with dark connecting clerestory & dougong brackets so roofs stand out against bright skies)
    if (style === 'th') {
      c.fillStyle = '#f4ecd8'; c.strokeStyle = FG_INK; c.lineWidth = 1.9;
      c.fillRect(f - 12, GY - 198, 240, 10); c.strokeRect(f - 12, GY - 198, 240, 10);
      chofaRoof(c, f - 30, GY - 196, 270, 64, '#c8322a', '#1f6a4a', true);
    } else if (style === 'ko') {
      c.fillStyle = '#246e54'; c.strokeStyle = FG_INK; c.lineWidth = 1.9;
      c.fillRect(f - 20, GY - 204, 250, 14); c.strokeRect(f - 20, GY - 204, 250, 14);
      c.fillStyle = '#8e1820'; c.fillRect(f + 8, GY - 234, 194, 16); c.strokeRect(f + 8, GY - 234, 194, 16);
      giwaRoof(c, f - 40, GY - 200, 290, 28, '#3f424a', '#246e54', true);
      giwaRoof(c, f - 10, GY - 234, 230, 24, '#3f424a', '#246e54', true);
    } else {
      // Main lintel beam & recessed upper clerestory connecting the double-eave pagoda roof
      c.fillStyle = '#8e121c'; c.strokeStyle = FG_INK; c.lineWidth = 1.9;
      c.fillRect(f - 14, GY - 198, 244, 10); c.strokeRect(f - 14, GY - 198, 244, 10);
      c.fillStyle = '#7a0e18';
      c.fillRect(f + 16, GY - 235, 178, 18); c.strokeRect(f + 16, GY - 235, 178, 18);
      // Lattice panel detail on the upper storey neck
      c.fillStyle = '#e8b834';
      for (let lx = f + 30; lx < f + 184; lx += 26) c.fillRect(lx, GY - 231, 14, 5);
      roof(c, f - 42, GY - 201, 294, 34, '#eeb21e', null, true);
      roof(c, f - 10, GY - 238, 230, 27, '#eeb21e', null, true);
      // Central imperial lotus/flaming-pearl finial atop the upper ridge
      c.fillStyle = '#ffd85c'; c.strokeStyle = FG_INK; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(cx - 5, GY - 257); c.quadraticCurveTo(cx, GY - 269, cx + 5, GY - 257); c.closePath(); c.fill(); c.stroke();
    }

    // Gold-framed imperial lapis plaque
    const pw = Math.max(74, (String(label).length > 5 ? 112 : 76));
    c.fillStyle = '#142e70'; c.strokeStyle = FG_INK; c.lineWidth = 3.8;
    c.beginPath(); c.roundRect(cx - pw / 2, GY - 183, pw, 30, 4); c.stroke();
    c.fillStyle = '#142e70'; c.strokeStyle = '#f2c234'; c.lineWidth = 2.2;
    c.beginPath(); c.roundRect(cx - pw / 2, GY - 183, pw, 30, 4); c.fill(); c.stroke();
    c.fillStyle = '#ffe074'; c.font = latin ? '700 15px Fredoka, sans-serif' : '700 20px "Ma Shan Zheng", Fredoka, serif';
    c.textAlign = 'center'; c.fillText(label, cx, GY - 162); c.textAlign = 'start';

    // The Jade Emperor, seated small inside the central bay. Only the Chinese, Vietnamese and Korean tellings have him.
    if (style !== 'th') emperor(c, cx, GY - 14, t);

    if (style !== 'th') for (const dx of [-2, 212]) lantern(c, f + dx + 8, GY - 158, 1.2, t, true);
    fgCloudRow(c, f);
  }
  // ---- the new cities: Singapore then and now, George Town, Kuala Lumpur, Hong Kong and Taipei
  Object.assign(SKY, { hkCity: ['#1f5f80', '#ffcfa0'], taipeiCity: ['#2b2a60', '#f2a27c'], sgOldCity: ['#8cc4d8', '#fff0cc'], sgNewCity: ['#3a3f8c', '#f4a8b8'], myPenangCity: ['#f09a7c', '#ffeac2'], myKLCity: ['#4a86c8', '#ffe2c4'] });
  Object.assign(GROUND, { hkCity: ['#d4cfc4', '#5a6068', '#4a5058'], taipeiCity: ['#d8b8a8', '#6a4c60', '#583e52'], sgOldCity: ['#d8c4a0', '#9a7a5e', '#846650'], sgNewCity: ['#d4d0e0', '#5c5a7c', '#4c4a6a'], myPenangCity: ['#e2b48c', '#a4684c', '#8c563e'], myKLCity: ['#cfd2c8', '#6e7468', '#5e6458'] });
  const lone = (camX, W, pf, at, gap, fn) => { const s = camX * pf; for (let i = Math.floor((s - 500 - at) / gap); i * gap + at < s + W + 500; i++) fn(i * gap + at - s, i); }; // a landmark, evenly spaced so two never stand side by side
  const SHOPS = ['#f2c14e', '#7cc0b0', '#e88a78', '#8cb4dc', '#f0dcb0', '#b8d08a', '#d8a0c0'];
  // A shophouse: a shop below behind a covered walk, rooms with tall shutters above, and a tiled roof. b = one house's width.
  function kopiHouse(c, x, base, b, h, col, trim, roofCol, dark, i, signs) {
    c.fillStyle = col; c.fillRect(x, base - h, b, h); c.fillStyle = roofCol; c.beginPath(); c.moveTo(x - 3, base - h + 2); c.lineTo(x + 4, base - h - 13); c.lineTo(x + b - 4, base - h - 13); c.lineTo(x + b + 3, base - h + 2); c.closePath(); c.fill();
    c.fillStyle = trim; c.fillRect(x, base - h * .5, b, 3); c.fillRect(x, base - h, 3, h); c.fillRect(x + b - 3, base - h, 3, h); c.fillStyle = dark; const w = (b - 14) / 3;
    for (let k = 0; k < 3; k++) { const q = x + 7 + k * w; c.beginPath(); c.roundRect(q + 1, base - h * .9, w - 3, h * .33, [w / 2, w / 2, 0, 0]); c.fill(); } c.fillRect(x + 6, base - h * .4, b - 12, h * .4); c.fillStyle = trim; c.fillRect(x + b * .5 - 1.5, base - h * .4, 3, h * .4);
    if (signs && i % 2) { c.fillStyle = '#b8342c'; c.fillRect(x + b - 11, base - h * .84, 7, h * .4); c.fillStyle = '#ffd874'; for (let k = 0; k < 3; k++) c.fillRect(x + b - 9, base - h * .8 + k * 7, 3, 4); }
  }
  function cargoBoat(c, x, y, s, col, wood) { // a bumboat seen from the side, with its curved cover
    c.fillStyle = wood; c.beginPath(); c.moveTo(x - 17 * s, y - 6 * s); c.quadraticCurveTo(x - 15 * s, y - 19 * s, x + 2 * s, y - 19 * s); c.quadraticCurveTo(x + 14 * s, y - 18 * s, x + 15 * s, y - 6 * s); c.closePath(); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 34 * s, y - 12 * s); c.quadraticCurveTo(x, y - 1 * s, x + 32 * s, y - 13 * s); c.quadraticCurveTo(x + 26 * s, y + 5 * s, x + 14 * s, y + 6 * s); c.lineTo(x - 18 * s, y + 6 * s); c.quadraticCurveTo(x - 30 * s, y + 3 * s, x - 34 * s, y - 12 * s); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 22 * s, y - 5 * s, 2.6 * s, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x + 22.6 * s, y - 5 * s, 1.2 * s, 0, 7); c.fill();
  }
  function palm(c, x, base, h, col, trunk, t) {
    c.strokeStyle = trunk; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + 6, base - h * .5, x + 3, base - h); c.stroke(); c.strokeStyle = col; c.lineWidth = 4.5;
    for (let k = 0; k < 7; k++) { const a = -Math.PI * (.02 + k * .16), s = Math.sin(t * 1.2 + x + k) * 2; c.beginPath(); c.moveTo(x + 3, base - h); c.quadraticCurveTo(x + 3 + Math.cos(a) * 16, base - h + Math.sin(a) * 16 - 5, x + 3 + Math.cos(a) * 29, base - h + Math.sin(a) * 19 + 9 + s); c.stroke(); }
  }
  function supertree(c, x, base, h, trunk, glow, t, i) { // a steel tree with plants up its trunk and a fan of branches
    const top = base - h, r = h * .36; c.fillStyle = trunk; c.beginPath(); c.moveTo(x - h * .085, base); c.quadraticCurveTo(x - h * .05, top + h * .4, x - h * .1, top + h * .2); c.lineTo(x + h * .1, top + h * .2); c.quadraticCurveTo(x + h * .05, top + h * .4, x + h * .085, base); c.fill();
    c.strokeStyle = glow; c.lineCap = 'round'; c.lineWidth = Math.max(1.3, h * .014); for (let k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(x + k * h * .013, base - h * .5); c.bezierCurveTo(x + k * h * .02, top + h * .22, x + k * r * .12, top + h * .1, x + k * r / 5, top + Math.abs(k) * h * .006); c.stroke(); }
    c.beginPath(); c.ellipse(x, top + 1, r, h * .035, 0, 0, 7); c.stroke(); for (let k = 0; k < 7; k++) { const a = .5 + .5 * Math.sin(t * 2.2 + k * 1.3 + i); c.fillStyle = 'rgba(255,240,170,' + (.35 + .6 * a).toFixed(2) + ')'; c.beginPath(); c.arc(x + (k - 3) * r * .3, top + 1 + Math.sin(k * 2) * 2, h * .02, 0, 7); c.fill(); }
  }
  function water(c, W, y, h, a, b, t) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, W, h); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 16; i++) c.fillRect((hash(i) * W * 1.3 + t * 5) % (W + 60) - 30, y + 3 + hash(i + 40) * (h - 6), 14 + hash(i + 9) * 22, 1.6); }
  function skyLantern(c, x, y, s, t, a) { // a paper sky lantern with a small flame under it
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3 + x) * .06); c.scale(s, s); c.globalAlpha *= a === undefined ? 1 : a; const g = c.createLinearGradient(0, -34, 0, 6); g.addColorStop(0, '#f0603a'); g.addColorStop(1, '#ffd878'); c.fillStyle = g; c.beginPath(); c.moveTo(-11, 6); c.lineTo(-17, -18); c.quadraticCurveTo(-17, -36, 0, -36); c.quadraticCurveTo(17, -36, 17, -18); c.lineTo(11, 6); c.closePath(); c.fill(); if (s > .8) { c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, 6); c.stroke(); } c.fillStyle = '#fff6c8'; c.beginPath(); c.ellipse(0, 3, 6, 4, 0, 0, 7); c.fill(); c.restore();
  }
  function junk(c, x, y, s, t) { // a harbour junk with red sails like fans
    c.fillStyle = '#6a3f30'; c.beginPath(); c.moveTo(x - 30 * s, y - 11 * s); c.lineTo(x + 28 * s, y - 8 * s); c.quadraticCurveTo(x + 22 * s, y + 5 * s, x + 12 * s, y + 6 * s); c.lineTo(x - 20 * s, y + 6 * s); c.closePath(); c.fill(); for (const [d, h] of [[-13, 40], [8, 50]]) { c.fillStyle = '#c23a30'; c.beginPath(); c.moveTo(x + d * s, y - 10 * s); c.lineTo(x + (d - 3) * s, y - h * s); c.quadraticCurveTo(x + (d + 17) * s, y - h * .8 * s, x + (d + 19) * s, y - 11 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,20,20,.6)'; c.lineWidth = 1.2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x + (d - 1) * s, y - (10 + (h - 10) * k / 5) * s); c.lineTo(x + (d + 18 - k) * s, y - (10 + (h - 12) * k / 5.6) * s); c.stroke(); } }
  }
  Object.assign(FAR, {
    hkCity(c, camX, W, t) { // the harbour at dusk: the green peak, a wall of towers, a ferry and a junk
      const H = (col, d) => haze('hkCity', col, d); sun(c, W * .72, 176, 26, '#fff0cc', 'rgba(255,206,150,.8)'); ridge(c, camX, W, .02, 246, 128, H('#3f7a78', .42), 8);
      each(camX, W, .035, 38, (x, i) => tower(c, x, 268, 22 + hash(i) * 12, 58 + hash(i + 3) * 84, H('#4a7a94', .34), 'rgba(255,232,176,.55)', i));
      lone(camX, W, .055, 300, 1150, q => { // a tower of glass triangles, and a tall one with a crown
        c.fillStyle = H('#7fb0c8', .1); c.beginPath(); c.moveTo(q - 21, 270); c.lineTo(q - 21, 150); c.lineTo(q, 122); c.lineTo(q, 104); c.lineTo(q + 21, 134); c.lineTo(q + 21, 270); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; for (const y of [150, 190, 230]) { c.beginPath(); c.moveTo(q - 21, y); c.lineTo(q + 21, y + 40); c.moveTo(q + 21, y); c.lineTo(q - 21, y + 40); c.stroke(); } c.lineWidth = 1.6; for (const d of [2, 8]) { c.beginPath(); c.moveTo(q + d, 116); c.lineTo(q + d, 82); c.stroke(); }
        const m = q + 210; c.fillStyle = H('#a8c4d0', .08); c.beginPath(); c.roundRect(m - 20, 98, 40, 172, [16, 16, 0, 0]); c.fill(); c.fillStyle = H('#e8f0f0', .05); for (let k = -2; k < 3; k++) c.fillRect(m + k * 7 - 1.500, 88 + Math.abs(k) * 4, 3, 16); c.fillStyle = 'rgba(60,90,120,.45)'; for (let y = 116; y < 266; y += 9) c.fillRect(m - 16, y, 32, 3); });
      each(camX, W, .08, 56, (x, i) => { const h = 34 + hash(i) * 50; tower(c, x, 278, 36 + hash(i + 7) * 14, h, H('#35607e', .12), i % 3 ? 'rgba(255,224,140,.8)' : 'rgba(255,150,170,.8)', i + 60); if (i % 3 === 0) { c.fillStyle = ['#ff5a7a', '#4ae0d0', '#ffc83a'][((i / 3 % 3) + 3) % 3]; c.fillRect(x - 5, 282 - h, 10, 22); } }); // signs lit up on the walls
      water(c, W, 277, 60, H('#4f9aa4', .15), H('#24647e', .06), t); for (let i = 0; i < 24; i++) { c.fillStyle = ['rgba(255,220,140,.4)', 'rgba(255,130,150,.35)', 'rgba(110,240,225,.35)'][i % 3]; c.fillRect(((i * 67 - camX * .08) % (W + 40) + W + 40) % (W + 40) - 20, 279, 4, 10 + hash(i) * 16); }
      const f = ((W * .3 + t * 9 - camX * .13) % (W + 260) + W + 260) % (W + 260) - 130; c.fillStyle = '#2f7a56'; c.beginPath(); c.moveTo(f - 44, 291); c.lineTo(f + 44, 291); c.lineTo(f + 36, 303); c.lineTo(f - 36, 303); c.closePath(); c.fill(); c.fillStyle = '#fbf6e6'; c.fillRect(f - 36, 278, 72, 13); c.fillRect(f - 24, 268, 48, 9); c.fillStyle = '#4a7a6a'; for (let k = 0; k < 8; k++) c.fillRect(f - 32 + k * 8.4, 281, 5, 6); c.fillStyle = '#2f7a56'; c.fillRect(f - 5, 256, 10, 12);
      lone(camX, W, .15, 660, 980, x => junk(c, x, 298 + Math.sin(t * 1.2) * 1.4, 1.15, t));
    },
    taipeiCity(c, camX, W, t) { // the tall tower like a stalk of bamboo, green hills, a night market, and sky lanterns going up
      const H = (col, d) => haze('taipeiCity', col, d); for (let i = 0; i < 22; i++) { c.fillStyle = 'rgba(255,255,240,' + (.3 + .4 * hash(i)) + ')'; c.fillRect(hash(i + 60) * W, hash(i + 90) * 110, 2, 2); }
      ridge(c, camX, W, .02, 244, 88, H('#4a5a80', .42), 5); each(camX, W, .035, 58, (x, i) => tower(c, x, 268, 32 + hash(i) * 16, 26 + hash(i + 3) * 44, H('#54508c', .34), 'rgba(255,220,150,.6)', i));
      lone(camX, W, .055, 430, 1150, q => { const s = H('#5aa09c', .08), d = H('#3f7a80', .1); c.fillStyle = s; c.beginPath(); c.moveTo(q - 34, 270); c.lineTo(q - 21, 214); c.lineTo(q + 21, 214); c.lineTo(q + 34, 270); c.fill(); for (let k = 0; k < 8; k++) { const y = 214 - k * 15.5; c.fillStyle = s; c.beginPath(); c.moveTo(q - 14.500, y); c.lineTo(q - 21, y - 15.5); c.lineTo(q + 21, y - 15.5); c.lineTo(q + 14.500, y); c.closePath(); c.fill(); c.fillStyle = d; c.beginPath(); c.moveTo(q + 4, y); c.lineTo(q + 6, y - 15.5); c.lineTo(q + 21, y - 15.5); c.lineTo(q + 14.500, y); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,232,160,.85)'; c.fillRect(q - 20, y - 15.5, 40, 1.8); } c.fillStyle = s; c.fillRect(q - 11, 76, 22, 14); c.fillRect(q - 6, 62, 12, 14); c.fillRect(q - 1.6, 34, 3.2, 28); });
      ridge(c, camX, W, .09, 272, 44, H('#3a5a5c', .2), 11);
      for (let i = 0; i < 26; i++) { const k = .22 + hash(i + 5) * .5, y = 262 - ((hash(i) * 260 + t * (5 + 9 * k)) % 260), x = ((hash(i + 31) * (W + 80) - camX * .05 * k + Math.sin(t * .4 + i) * 9) % (W + 80) + W + 80) % (W + 80) - 40; skyLantern(c, x, y, k, t + i, Math.min(1, (262 - y) / 40, y / 40) * .95); }
      mistBand(c, W, 264, 12, 'rgba(255,186,150,.5)');
      const n = 50, off = camX * .14, i0 = Math.floor(off / n) - 1; for (let i = i0; i < i0 + W / n + 3; i++) { const j = ((i % 97) + 97) % 97, x = i * n - off; if (j % 4 === 3) { c.fillStyle = H('#6a4a5a', .15); c.fillRect(x + 5, 274, 3, 28); c.fillRect(x + n - 8, 274, 3, 28); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#fff0d4' : ['#d8483a', '#2f8a7a', '#e0a030'][j % 3]; c.fillRect(x + 1 + k * 9.6, 264, 9.6, 12); } c.fillStyle = 'rgba(255,220,130,.55)'; c.fillRect(x + 8, 277, n - 16, 25); } else kopiHouse(c, x, 302, n, 42 + hash(j + 5) * 14, H(['#b06a5a', '#c89068', '#a85e52'][j % 3], .1), H('#f0dcc0', .1), H('#4a4a5a', .15), 'rgba(255,214,130,.75)', j, true); }
      each(camX, W, .14, 40, x => lantern(c, x, 252, .42, t + x));
    },
    sgOldCity(c, camX, W, t) { // the Singapore River in the 1950s: boats, warehouses and shophouses along the bend
      const H = (col, d) => haze('sgOldCity', col, d); sun(c, W * .28, 92, 26, '#fffbe8', 'rgba(255,246,206,.8)'); cloud(c, W * .6 - (t * 3) % 60, 70, 1.1, 'rgba(255,255,255,.75)'); cloud(c, W * .86 - (t * 2) % 60, 108, .8, 'rgba(255,255,255,.6)');
      ridge(c, camX, W, .02, 238, 24, H('#7aa07a', .55), 4);
      lone(camX, W, .05, 420, 1100, q => { c.fillStyle = H('#e8dcc8', .3); c.fillRect(q - 92, 202, 184, 60); c.fillStyle = H('#b8a890', .3); for (let k = 0; k < 12; k++) c.fillRect(q - 84 + k * 15, 212, 5, 50); c.fillStyle = H('#d8c8ac', .25); c.fillRect(q - 97, 197, 194, 7); c.fillStyle = H('#f0e6d2', .25); c.fillRect(q + 122, 148, 26, 114); c.beginPath(); c.moveTo(q + 118, 150); c.quadraticCurveTo(q + 135, 108, q + 152, 150); c.fill(); c.fillStyle = H('#fffdf2', .1); c.beginPath(); c.arc(q + 135, 168, 8.5, 0, 7); c.fill(); c.strokeStyle = H('#5a4a40', .2); c.lineWidth = 1.6; c.beginPath(); c.moveTo(q + 135, 168); c.lineTo(q + 135, 162); c.moveTo(q + 135, 168); c.lineTo(q + 139, 170); c.stroke(); }); // the pillared offices and a clock tower
      mistBand(c, W, 252, 12, 'rgba(255,246,220,.6)');
      const n = 46, off = camX * .12, i0 = Math.floor(off / n) - 1; for (let i = i0; i < i0 + W / n + 3; i++) { const j = ((i % 97) + 97) % 97, x = i * n - off, tall = 46 + hash(j) * 16; if (j % 9 === 4) { c.fillStyle = H('#c8b49a', .2); c.fillRect(x, 224, n, 48); c.fillStyle = H('#8a5a48', .2); c.beginPath(); c.moveTo(x - 2, 226); c.lineTo(x + n / 2, 208); c.lineTo(x + n + 2, 226); c.fill(); c.fillStyle = H('#6a4a3a', .2); c.fillRect(x + n / 2 - 9, 244, 18, 28); continue; } kopiHouse(c, x, 272, n, tall, H(SHOPS[j % 7], .34), H('#fff6e4', .2), H('#b8604a', .24), H('#6a6a6a', .4), j); }
      c.fillStyle = H('#a89a8a', .2); c.fillRect(0, 271, W, 6); water(c, W, 276, 60, H('#6aa8a4', .2), H('#3f8488', .1), t);
      each(camX, W, .2, 126, (x, i) => cargoBoat(c, x, 291 + hash(i) * 5 + Math.sin(t * 1.4 + i) * 1.3, .95 + hash(i + 4) * .3, H(['#a8483a', '#3f7a6a', '#7a5238'][((i % 3) + 3) % 3], .05), H('#b8864a', .1)));
    },
    sgNewCity(c, camX, W, t) { // Marina Bay today, when the lights come on
      const H = (col, d) => haze('sgNewCity', col, d);
      each(camX, W, .035, 46, (x, i) => tower(c, x, 266, 28 + hash(i) * 16, 62 + hash(i + 3) * 84, H('#4a4e98', .4), 'rgba(255,226,170,.5)', i));
      lone(camX, W, .06, 330, 1150, q => { // three leaning towers with a garden like a long boat across the top, a big wheel and a flower-shaped museum
        for (let k = 0; k < 3; k++) { const a = q + k * 44; c.fillStyle = H('#b4b4ec', .05); c.beginPath(); c.moveTo(a - 17, 270); c.quadraticCurveTo(a - 6, 210, a - 11, 146); c.lineTo(a + 11, 146); c.quadraticCurveTo(a + 9, 210, a + 17, 270); c.fill(); c.fillStyle = 'rgba(90,84,160,.75)'; for (let j = 0; j < 10; j++) for (let m = 0; m < 3; m++) if (hash(j * 5 + m + k * 31) < .62) c.fillRect(a - 8 + m * 6, 154 + j * 11, 3, 5); }
        c.fillStyle = H('#ffffff', .04); c.beginPath(); c.moveTo(q - 34, 139); c.quadraticCurveTo(q + 44, 150, q + 134, 134); c.quadraticCurveTo(q + 118, 150, q + 96, 150); c.lineTo(q - 16, 150); c.quadraticCurveTo(q - 30, 147, q - 34, 139); c.fill(); c.fillStyle = H('#4a9a78', .2); for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(q - 16 + k * 15, 137 + Math.sin(k * .5) * 2, 4.5, 0, 7); c.fill(); }
        const w = q + 300; c.strokeStyle = H('#c8a4e8', .1); c.lineWidth = 3; c.beginPath(); c.arc(w, 208, 50, 0, 7); c.stroke(); c.lineWidth = 1; for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7 + t * .05; c.beginPath(); c.moveTo(w, 208); c.lineTo(w + Math.cos(a) * 50, 208 + Math.sin(a) * 50); c.stroke(); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(w + Math.cos(a) * 53, 208 + Math.sin(a) * 53, 2.6, 0, 7); c.fill(); } c.lineWidth = 4; c.beginPath(); c.moveTo(w - 26, 270); c.lineTo(w, 208); c.lineTo(w + 26, 270); c.stroke();
        const m = q + 200; for (let k = -3; k <= 3; k++) { c.fillStyle = H(k % 2 ? '#f8f0fa' : '#d8cce8', .16); c.beginPath(); c.moveTo(m, 270); c.quadraticCurveTo(m + k * 11 - 9, 250, m + k * 15 - 4, 232 + Math.abs(k) * 5); c.quadraticCurveTo(m + k * 13 + 8, 250, m, 270); c.fill(); } });
      mistBand(c, W, 262, 12, 'rgba(255,190,214,.5)'); water(c, W, 268, 60, H('#6a62b4', .2), H('#453f86', .1), t); for (let i = 0; i < 22; i++) { c.fillStyle = ['rgba(255,224,150,.35)', 'rgba(150,230,255,.3)', 'rgba(255,150,210,.3)'][i % 3]; c.fillRect(((i * 71 - camX * .06) % (W + 40) + W + 40) % (W + 40) - 20, 270, 4, 12 + hash(i) * 18); }
      c.fillStyle = H('#2f6a64', .16); each(camX, W, .14, 60, (x, i) => { c.beginPath(); c.arc(x, 296, 15 + hash(i) * 11, 0, 7); c.fill(); });
      const grove = []; each(camX, W, .17, 270, (x, i) => grove.push([x, i, 84 + hash(i + 2) * 74])); for (const [x, i, h] of grove) supertree(c, x, 306, h, H(['#7a3f8a', '#4a5aa8', '#8a3a6a'][((i % 3) + 3) % 3], .1), ['#f08ad8', '#8ae0f0', '#ffb86a'][((i % 3) + 3) % 3], t, i);
    },
    myPenangCity(c, camX, W, t) { // George Town at New Year: the hill temple covered in lights, the shophouses, and the jetty houses on the water
      const H = (col, d) => haze('myPenangCity', col, d); const top = ridge(c, camX, W, .025, 246, 104, H('#5a8a80', .5), 6); ridge(c, camX, W, .05, 262, 60, H('#4a8468', .34), 9);
      lone(camX, W, .05, 640, 1200, q => { const y = 246; c.fillStyle = H('#4a8468', .3); c.beginPath(); c.ellipse(q, y + 28, 130, 48, 0, 0, 7); c.fill(); // the pagoda: eight-sided below, Thai in the middle, a gold Burmese crown
        const wd = [58, 52, 46, 40, 34, 29, 24]; for (let k = 0; k < 7; k++) { const b = y - k * 17, w = wd[k]; c.fillStyle = H('#fff4dc', .12); c.fillRect(q - w / 2, b - 17, w, 17); c.fillStyle = H(k < 3 ? '#c84a3a' : k < 5 ? '#e08a3a' : '#e8b83a', .16); c.beginPath(); c.moveTo(q - w / 2 - 7, b - 13); c.lineTo(q - w / 2 + 2, b - 19); c.lineTo(q + w / 2 - 2, b - 19); c.lineTo(q + w / 2 + 7, b - 13); c.closePath(); c.fill(); c.fillStyle = H('#8a5a4a', .3); for (let m = -1; m < 2; m++) { c.beginPath(); c.roundRect(q + m * w * .28 - 3, b - 11, 6, 10, [3, 3, 0, 0]); c.fill(); } }
        c.fillStyle = H('#f2c23a', .06); c.beginPath(); c.moveTo(q - 12, y - 119); c.quadraticCurveTo(q - 11, y - 140, q - 2, y - 152); c.lineTo(q, y - 170); c.lineTo(q + 2, y - 152); c.quadraticCurveTo(q + 11, y - 140, q + 12, y - 119); c.closePath(); c.fill();
        for (let k = 0; k < 46; k++) { const a = .55 + .45 * Math.sin(t * 2 + k * 2.1), r = k / 46, side = k % 2 ? 1 : -1; c.fillStyle = ['rgba(255,226,110,', 'rgba(255,120,90,', 'rgba(255,250,220,'][k % 3] + a.toFixed(2) + ')'; c.beginPath(); c.arc(k < 28 ? q + side * (34 - r * 34) : q + (k - 37) * 13, k < 28 ? y - r * 190 : y + 8 + Math.abs(k - 37) * 1.6, 2.4, 0, 7); c.fill(); } });
      mistBand(c, W, 252, 12, 'rgba(255,232,196,.55)');
      const n = 50, off = camX * .13, i0 = Math.floor(off / n) - 1; for (let i = i0; i < i0 + W / n + 3; i++) { const j = ((i % 97) + 97) % 97, x = i * n - off, h = 50 + hash(j + 5) * 12; if (j % 11 < 3) { c.fillStyle = H('#7ab4b4', .2); c.fillRect(x, 272, n, 34); c.strokeStyle = H('#7a5a44', .2); c.lineWidth = 3; for (let k = 6; k < n; k += 13) { c.beginPath(); c.moveTo(x + k, 268); c.lineTo(x + k, 292); c.stroke(); } c.fillStyle = H(['#a8c0a0', '#c8a884', '#98b4c4'][j % 3], .2); c.fillRect(x + 3, 242, n - 6, 25); c.fillStyle = H('#8a5a4a', .2); c.beginPath(); c.moveTo(x - 2, 244); c.lineTo(x + n / 2, 228); c.lineTo(x + n + 2, 244); c.fill(); c.fillStyle = H('#5a4034', .2); c.fillRect(x + 19, 250, 11, 17); c.fillStyle = H('#b08a64', .2); c.fillRect(x, 266, n, 4); } else { kopiHouse(c, x, 290, n, h, H(SHOPS[(j + 2) % 7], .2), H('#fff8e8', .12), H('#b8543e', .14), H('#5f6a70', .3), j, true); } }
      c.strokeStyle = 'rgba(110,50,40,.6)'; c.lineWidth = 1.4; const sag = x => 222 + 9 * Math.sin((x + camX * .13) * .03); c.beginPath(); for (let x = 0; x <= W; x += 10) c[x ? 'lineTo' : 'moveTo'](x, sag(x)); c.stroke(); each(camX, W, .13, 44, x => lantern(c, x, sag(x), .5, t + x));
    },
    myKLCity(c, camX, W, t) { // Kuala Lumpur: the twin towers with their bridge, and the painted steps up to the limestone caves
      const H = (col, d) => haze('myKLCity', col, d); cloudBank && cloud(c, W * .2 - (t * 3) % 60, 82, 1.4, 'rgba(255,255,255,.75)'); cloud(c, W * .78 - (t * 2) % 60, 60, 1, 'rgba(255,255,255,.65)'); ridge(c, camX, W, .02, 238, 40, H('#6a94a0', .55), 3);
      each(camX, W, .04, 50, (x, i) => tower(c, x, 268, 30 + hash(i) * 14, 40 + hash(i + 3) * 62, H('#7a94b8', .42), 'rgba(255,255,255,.42)', i));
      lone(camX, W, .07, 380, 1250, q => { const s = H('#b8cadc', .1), d = H('#7f98b4', .16); for (const e of [-29, 29]) { const a = q + e; [[17, 270, 150], [14.5, 152, 122], [11.500, 124, 100], [8, 102, 84], [4.500, 86, 72]].forEach(([w, b, u]) => { c.fillStyle = s; c.fillRect(a - w, u, w * 2, b - u); c.fillStyle = d; c.fillRect(a + w * .25, u, w * .75, b - u); }); c.fillStyle = s; c.fillRect(a - 1.3, 46, 2.6, 28); c.beginPath(); c.arc(a, 66, 3.4, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,96,128,.4)'; c.lineWidth = 1.5; for (let y = 108; y < 268; y += 8) { const w = y < 122 ? 11 : y < 150 ? 14 : 17; c.beginPath(); c.moveTo(a - w, y); c.lineTo(a + w, y); c.stroke(); } }
        c.fillStyle = H('#e8f0f6', .05); c.fillRect(q - 13, 184, 26, 7); c.strokeStyle = H('#8fa4ba', .1); c.lineWidth = 2.5; c.beginPath(); c.moveTo(q - 12, 208); c.lineTo(q, 191); c.lineTo(q + 12, 208); c.stroke();
        const m = q + 430; c.fillStyle = H('#a8a8a4', .12); c.beginPath(); c.moveTo(m - 170, 300); c.bezierCurveTo(m - 160, 190, m - 120, 176, m - 84, 150); c.bezierCurveTo(m - 40, 112, m + 40, 120, m + 76, 150); c.bezierCurveTo(m + 130, 178, m + 150, 214, m + 164, 300); c.fill(); c.fillStyle = H('#5a9058', .16); for (let k = 0; k < 15; k++) { c.beginPath(); c.arc(m - 128 + k * 18, 168 - 40 * Math.sin((k + .5) / 15 * Math.PI) + hash(k) * 20, 15 + hash(k + 3) * 9, 0, 7); c.fill(); } // the limestone hill
        c.fillStyle = H('#4a4450', .16); c.beginPath(); c.moveTo(m - 38, 206); c.quadraticCurveTo(m - 34, 164, m, 162); c.quadraticCurveTo(m + 36, 164, m + 38, 206); c.fill(); const R = ['#e8584a', '#f29a3a', '#f4d24a', '#5ab86a', '#4a9ad8', '#8a6ac8']; for (let k = 0; k < 18; k++) { const y = 202 + k * 5.2, w = 17 + k * 1.1; for (let j = 0; j < 3; j++) { c.fillStyle = H(R[(k + j * 2) % 6], .14); c.fillRect(m - w + j * w * 2 / 3, y, w * 2 / 3 - 2, 4.6); } } });
      mistBand(c, W, 262, 12, 'rgba(255,236,214,.6)');
      const n = 52, off = camX * .14, i0 = Math.floor(off / n) - 1; for (let i = i0; i < i0 + W / n + 3; i++) { const j = ((i % 97) + 97) % 97; if (j % 5 > 2) continue; kopiHouse(c, i * n - off, 296, n, 40 + hash(j + 5) * 10, H(SHOPS[(j * 3 + 1) % 7], .22), H('#fffaf0', .12), H('#a85a48', .18), H('#5f6a70', .3), j, true); }
      each(camX, W, .15, 170, (x, i) => palm(c, x, 304, 62 + hash(i) * 26, H('#4a8a52', .1), H('#8a6a4e', .2), t));
    }
  });
  // Things to stand on. A pole is one of a lion dancer's high posts, a skyway is the walk between the steel trees.
  function moreDecks(c, q, y, g, t) {
    const w = q.x1 - q.x0;
    if (q.kind === 'pole') { const m = (q.x0 + q.x1) / 2; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4;
      if (q.wide) { for (const e of [q.x0 + 31, q.x1 - 31]) { c.fillStyle = '#c8281e'; c.beginPath(); c.moveTo(e - 25, y + 6); c.quadraticCurveTo(e - 34, (y + g) / 2, e - 25, g); c.lineTo(e + 25, g); c.quadraticCurveTo(e + 34, (y + g) / 2, e + 25, y + 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2b830'; for (let k = -2; k < 3; k++) { c.beginPath(); c.arc(e + k * 10, y + 14, 2.6, 0, 7); c.arc(e + k * 10, g - 7, 2.6, 0, 7); c.fill(); } } c.fillStyle = q.done ? '#ffd23a' : '#fff0d0'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 10, 5); c.fill(); c.stroke(); return; } /* two big drums: the way up */ c.fillStyle = '#d8dde6'; c.beginPath(); c.rect(m - 4.5, y + 6, 9, g - y - 6); c.fill(); c.stroke(); c.fillStyle = '#d2281e'; for (let a = y + 16; a < g - 8; a += 24) c.fillRect(m - 3.4, a, 6.800, 11); c.fillStyle = '#5a4a48'; c.beginPath(); c.moveTo(m - 15, g); c.lineTo(m - 5, g - 9); c.lineTo(m + 5, g - 9); c.lineTo(m + 15, g); c.closePath(); c.fill(); c.stroke(); c.fillStyle = q.done ? '#ffd23a' : '#e8413a'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 10, 5); c.fill(); c.stroke(); c.fillStyle = q.done ? '#fff3b8' : '#ff9a84'; c.fillRect(q.x0 + 6, y + 1.5, w - 12, 2.4); if (q.last) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(m + 12, y); c.lineTo(m + 12, y - 40); c.stroke(); c.fillStyle = '#5cb04a'; for (const [a, b] of [[-7, -36], [7, -36], [0, -44], [-4, -30], [5, -30]]) { c.beginPath(); c.ellipse(m + 12 + a, y + b, 8, 6, a * .1, 0, 7); c.fill(); c.stroke(); } } return; } // the greens hang over the last post
    if (q.kind === 'float') { // what the water carries off: a bamboo raft, a wooden door on barrels, a crate raft
      const e = q.x1, k = q.n % 3, tip = q.h > 20 ? Math.sin(t * 2.2 + q.x0) * .025 : 0; c.save(); c.translate((q.x0 + e) / 2, y); c.rotate(tip); c.translate(-(q.x0 + e) / 2, -y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4;
      if (k === 1) for (const x of [q.x0 + 18, e - 18]) { c.fillStyle = '#3a78b0'; c.beginPath(); c.roundRect(x - 13, y + 3, 26, 16, 6); c.fill(); c.stroke(); c.fillStyle = '#9ccbe8'; c.fillRect(x - 9, y + 11, 18, 3); }
      if (k === 0) { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#b8c45a' : '#d2d878'; c.beginPath(); c.ellipse(q.x0 + 12 + i * (w - 24) / 4, y + 10, 9, 7, 0, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#c4cc68'; } else c.fillStyle = k === 1 ? '#b8683a' : '#c89258';
      c.beginPath(); c.roundRect(q.x0, y - 1, w, k === 2 ? 15 : 9, 4); c.fill(); c.stroke(); c.lineWidth = 1.6; for (let x = q.x0 + 20; x < e - 8; x += 21) { c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y + (k === 2 ? 12 : 6)); c.stroke(); } c.restore(); return; }
    if (q.kind === 'dingding') { // a double-decker tram, moving along; you run on its roof
      const cols = ['#1f7a4c', '#c8372c', '#2a68a8'], col = cols[q.n % 3], e = q.x1; c.lineJoin = 'round'; c.fillStyle = '#4a4444'; for (const x of [q.x0 + 40, q.x0 + 62, e - 62, e - 40]) { c.beginPath(); c.arc(x, g - 7, 7.5, 0, 7); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = col; c.beginPath(); c.roundRect(q.x0 + 5, y + 7, w - 10, g - y - 18, [7, 7, 4, 4]); c.fill(); c.stroke(); c.fillStyle = '#fff4d8'; c.fillRect(q.x0 + 7, y + 51, w - 14, 7); for (const [a, h] of [[y + 17, 28], [y + 64, 24]]) for (let x = q.x0 + 15; x < e - 28; x += 27) { c.fillStyle = 'rgba(255,238,180,.92)'; c.beginPath(); c.roundRect(x, a, 21, h, 3); c.fill(); } c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(e - 11, g - 24, 4, 0, 7); c.fill();
      c.lineWidth = 2.5; c.fillStyle = '#efe6d0'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 10, 5); c.fill(); c.stroke(); return; }
    if (q.kind === 'planter') { c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#e4e0f0'; c.beginPath(); c.moveTo(q.x0, y); c.lineTo(q.x1, y); c.lineTo(q.x1 - 8, g); c.lineTo(q.x0 + 8, g); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4a9a68'; for (let x = q.x0 + 10; x < q.x1 - 8; x += 13) { c.beginPath(); c.ellipse(x, y + 12, 9, 7, 0, 0, 7); c.fill(); } c.fillStyle = '#ff8ac8'; for (let x = q.x0 + 16; x < q.x1 - 12; x += 26) { c.beginPath(); c.arc(x, y + 13, 3.4, 0, 7); c.fill(); } c.fillStyle = '#f8f6ff'; c.beginPath(); c.roundRect(q.x0 - 3, y - 1, w + 6, 8, 3); c.fill(); c.stroke(); return; }
    if (q.kind === 'skyway') { c.lineJoin = c.lineCap = 'round'; for (let x = q.x0 + 60, i = 0; x < q.x1 - 20; x += 190, i++) supertree(c, x, g, g - y + 52, 'rgba(122,63,138,.75)', ['#f08ad8', '#8ae0f0', '#ffb86a'][i % 3], t, i); c.strokeStyle = 'rgba(255,236,180,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x0 + 2, y - 24); for (let x = q.x0 + 2; x < q.x1; x += 40) c.quadraticCurveTo(x + 20, y - 19, Math.min(q.x1 - 2, x + 40), y - 24); c.stroke(); c.strokeStyle = 'rgba(42,23,18,.5)'; c.lineWidth = 1.5; for (let x = q.x0 + 2; x <= q.x1; x += 20) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 23); c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = '#f2b830'; c.beginPath(); c.roundRect(q.x0, y - 1, w, 11, 4); c.fill(); c.stroke(); c.fillStyle = '#ffe48a'; c.fillRect(q.x0 + 4, y + 1.500, w - 8, 2.600); }
  }
  function lightRing(c, s, t, near, used) { // a ring of lights in the ground at the foot of a steel tree; jump from it to go up to the skyway
    const m = s.x + s.w / 2, k = near ? 1 : .6; c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = '#4a3f7a'; c.beginPath(); c.ellipse(m, GY + 1, s.w / 2 + 7, 9, 0, 0, 7); c.fill(); c.stroke(); const g = c.createLinearGradient(0, GY - (used ? 190 : 110), 0, GY); g.addColorStop(0, 'rgba(255,150,230,0)'); g.addColorStop(1, 'rgba(255,170,240,' + .7 * k + ')'); c.fillStyle = g; c.beginPath(); c.moveTo(m - s.w * .42, GY); c.lineTo(m - s.w * .6, GY - (used ? 190 : 110)); c.lineTo(m + s.w * .6, GY - (used ? 190 : 110)); c.lineTo(m + s.w * .42, GY); c.fill();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, on = (Math.floor(t * 6) + i) % 3 === 0; c.fillStyle = on ? '#fff6b0' : '#f08ad8'; c.beginPath(); c.arc(m + Math.cos(a) * s.w * .45, GY + 1 + Math.sin(a) * 6, on ? 3.6 : 2.6, 0, 7); c.fill(); } for (let i = 0; i < 6; i++) { const a = (t * (near ? 1.3 : .6) + i / 6) % 1; c.globalAlpha = 1 - a; c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(m + (hash(i) - .5) * s.w * .8, GY - a * 90, 2.4, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  function bumboat(c, q, t, bob) { // a cargo boat that crosses back and forth: a flat deck to land on, sacks under the cover, and eyes on the bow
    const y = q.top + bob, e = q.x + q.w, col = ['#c8402e', '#2f7f6a', '#3a5fa0'][q.n % 3]; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = '#7a4a30'; c.beginPath(); c.moveTo(q.x - 14, y - 9); c.quadraticCurveTo(q.x, y + 1, q.x + 12, y); c.lineTo(e - 12, y); c.quadraticCurveTo(e + 4, y, e + 18, y - 13); c.quadraticCurveTo(e + 10, y + 24, e - 18, y + 28); c.lineTo(q.x + 18, y + 28); c.quadraticCurveTo(q.x - 8, y + 22, q.x - 14, y - 9); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(q.x - 6, y + 5); c.lineTo(e + 9, y + 5); c.quadraticCurveTo(e + 6, y + 13, e + 1, y + 16); c.lineTo(q.x - 4, y + 16); c.closePath(); c.fill(); c.fillStyle = '#e8c084'; c.beginPath(); c.roundRect(q.x + 4, y - 1, q.w - 8, 7, 3); c.fill(); c.stroke(); for (const d of [1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(e - 2 * d, y + 11, 5, 0, 7); c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(e - .5, y + 11, 2.3, 0, 7); c.fill(); }
  }
  // ---- Indonesia, the Philippines and Cambodia
  Object.assign(SKY, { idSelatCity: ['#3a9cc6', '#fff3cc'], idSingkawangCity: ['#b8485e', '#ffd69a'], idSemarangCity: ['#5590c4', '#ffe8c0'], phBinondoCity: ['#3a4494', '#ffb698'], phBanaue: ['#5fb0d6', '#f2f6d6'], khTonleSap: ['#e0906c', '#fff0c4'], khPhnomPenhCity: ['#46387e', '#f9a98a'] });
  Object.assign(GROUND, { idSelatCity: ['#d8c49c', '#8c7a68', '#786858'], idSingkawangCity: ['#e0b890', '#8e5a50', '#784a42'], idSemarangCity: ['#dcc8a8', '#96705a', '#805e4a'], phBinondoCity: ['#cdc6d4', '#605a78', '#504a66'], phBanaue: ['#7fb648', '#8a6a44', '#745838'], khTonleSap: ['#d0a870', '#a07850', '#8a6642'], khPhnomPenhCity: ['#d6b8a8', '#6c5068', '#5a4258'] });
  const strung = (c, camX, W, pf, y, gap, t, s = .5) => { const sx = camX * pf, i0 = Math.floor(sx / gap) - 1; c.strokeStyle = 'rgba(80,30,30,.5)'; c.lineWidth = 1.4; for (let i = i0; i * gap < sx + W + gap; i++) { const x = i * gap - sx, d = 22 + 8 * hash(i); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + gap / 2, y + d * 2, x + gap, y); c.stroke(); for (const u of [.2, .5, .8]) { const px = x + gap * u, py = y + 4 * d * u * (1 - u), w = Math.sin(t * 1.4 + i + u * 5) * 1.5; c.fillStyle = '#e0302a'; c.beginPath(); c.ellipse(px + w, py + 13 * s * 2, 11 * s * 1.6, 9 * s * 1.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,214,110,.8)'; c.beginPath(); c.ellipse(px + w, py + 13 * s * 2, 4.5 * s * 1.6, 7 * s * 1.6, 0, 0, 7); c.fill(); } } }; // lanterns on strings across the street
  const farTemple = (c, x, base, s, wall, roofCol, trim) => { // a Chinese temple hall with a curved roof, seen from far away
    c.fillStyle = wall; c.fillRect(x - 40 * s, base - 30 * s, 80 * s, 30 * s); c.fillStyle = trim; for (let k = -2; k < 3; k++) c.fillRect(x + k * 17 * s - 2 * s, base - 30 * s, 4 * s, 30 * s); for (const [y, w] of [[-28, 58], [-46, 36]]) { c.fillStyle = roofCol; c.beginPath(); c.moveTo(x - w * s, base + (y - 5) * s); c.quadraticCurveTo(x - w * .55 * s, base + (y - 2) * s, x - w * .5 * s, base + (y - 17) * s); c.lineTo(x + w * .5 * s, base + (y - 17) * s); c.quadraticCurveTo(x + w * .55 * s, base + (y - 2) * s, x + w * s, base + (y - 5) * s); c.lineTo(x + w * .8 * s, base + (y + 3) * s); c.lineTo(x - w * .8 * s, base + (y + 3) * s); c.closePath(); c.fill(); c.fillStyle = trim; c.fillRect(x - w * .5 * s, base + (y - 19) * s, w * s, 3 * s); } };
  const lakeHouse = (c, x, base, s, wall, roofCol, i) => { c.strokeStyle = '#6e4e3a'; c.lineWidth = 2.6 * s; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x + (k * 12 - 24) * s, base - 34 * s); c.lineTo(x + (k * 12 - 24) * s, base + 4); c.stroke(); } c.fillStyle = wall; c.fillRect(x - 28 * s, base - 58 * s, 56 * s, 26 * s); c.fillStyle = roofCol; c.beginPath(); c.moveTo(x - 36 * s, base - 55 * s); c.lineTo(x - 14 * s, base - 76 * s); c.lineTo(x + 18 * s, base - 76 * s); c.lineTo(x + 36 * s, base - 55 * s); c.closePath(); c.fill(); c.fillStyle = 'rgba(60,40,50,.55)'; c.fillRect(x - 6 * s, base - 52 * s, 11 * s, 20 * s); if (i % 2) c.fillRect(x + 12 * s, base - 50 * s, 9 * s, 9 * s); };
  const bangka = (c, x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 30 * s, y - 7 * s); c.quadraticCurveTo(x, y + 2 * s, x + 32 * s, y - 9 * s); c.quadraticCurveTo(x + 16 * s, y + 7 * s, x - 14 * s, y + 6 * s); c.closePath(); c.fill(); c.fillStyle = '#5a4050'; c.beginPath(); c.arc(x - 6 * s, y - 13 * s, 4.500 * s, 0, 7); c.fill(); c.fillRect(x - 9 * s, y - 9 * s, 7 * s, 8 * s); c.fillStyle = '#f0d898'; c.beginPath(); c.moveTo(x - 14 * s, y - 14 * s); c.lineTo(x - 6 * s, y - 21 * s); c.lineTo(x + 2 * s, y - 14 * s); c.closePath(); c.fill(); };
  Object.assign(FAR, {
    idSelatCity(c, camX, W, t) { // an island town on a strait: wooden shophouses, palms, ferries, and red lanterns over the street
      const H = (col, d) => haze('idSelatCity', col, d); sun(c, W * .22, 86, 24, '#fffbe0', 'rgba(255,248,200,.8)'); for (const [x, y, s] of [[120, 74, 1.1], [430, 52, .8], [700, 92, 1.2]]) cloud(c, ((x - camX * .012) % (W + 160) + W + 160) % (W + 160) - 80, y, s, 'rgba(255,255,255,.9)');
      water(c, W, 214, 60, H('#4fb0c4', .2), H('#2c86a4', .1), t); ridge(c, camX, W, .02, 220, 16, H('#4f9a78', .4), 4); lone(camX, W, .05, 260, 760, x => { const y = 236 + Math.sin(t) * 1.3; c.fillStyle = '#fbf6ea'; c.fillRect(x - 40, y - 24, 66, 16); c.fillRect(x - 26, y - 36, 38, 13); c.fillStyle = '#2f7ab0'; for (let k = 0; k < 7; k++) c.fillRect(x - 36 + k * 9, y - 20, 5, 6); c.fillStyle = '#d8402e'; c.beginPath(); c.moveTo(x - 52, y - 9); c.lineTo(x + 50, y - 12); c.lineTo(x + 34, y + 6); c.lineTo(x - 42, y + 6); c.closePath(); c.fill(); });
      each(camX, W, .1, 92, (x, i) => { if (i % 2) palm(c, x, 280, 46 + hash(i) * 26, H('#2f8a56', .12), H('#7a5a40', .12), t); }); lone(camX, W, .16, 420, 1300, x => farTemple(c, x, 288, 1.25, H('#d8604a', .08), H('#c03a2e', .05), H('#ffd070', .05)));
      each(camX, W, .16, 74, (x, i) => { if (((i % 18) + 18) % 18 < 2) return; kopiHouse(c, x, 292, 66, 58 + hash(i) * 14, H(SHOPS[((i % 7) + 7) % 7], .06), H('#fff6e4', .05), H('#8a5a48', .1), 'rgba(70,52,60,.55)', i, true); }); strung(c, camX, W, .2, 150, 210, t);
    },
    idSingkawangCity(c, camX, W, t) { // the city of a thousand temples at sunset, with thousands of lanterns
      const H = (col, d) => haze('idSingkawangCity', col, d); sun(c, W * .5, 180, 34, '#fff0b8', 'rgba(255,200,120,.85)'); ridge(c, camX, W, .02, 246, 86, H('#8a5a7a', .42), 3); ridge(c, camX, W, .04, 262, 56, H('#7a4a68', .22), 9);
      each(camX, W, .08, 170, (x, i) => { if (i % 3 === 0) { for (let k = 0; k < 4; k++) { const w = 30 - k * 6, y = 282 - k * 26; c.fillStyle = H('#c8503e', .16); c.fillRect(x - w / 2, y - 24, w, 24); c.fillStyle = H('#8a2a34', .14); c.beginPath(); c.moveTo(x - w * .9, y - 20); c.quadraticCurveTo(x - w * .4, y - 23, x - w * .4, y - 31); c.lineTo(x + w * .4, y - 31); c.quadraticCurveTo(x + w * .4, y - 23, x + w * .9, y - 20); c.closePath(); c.fill(); } } else farTemple(c, x, 284, .8 + hash(i) * .35, H('#d86a4e', .14), H(i % 2 ? '#a8323a' : '#3f8a6a', .1), H('#ffd070', .08)); });
      each(camX, W, .15, 80, (x, i) => { if (((i % 14) + 14) % 14 === 5) { const m = x + 40; c.fillStyle = H('#b8302e', .02); for (const d of [-44, -20, 20, 44]) c.fillRect(m + d - 3, 226, 6, 68); c.fillStyle = H('#e8a83a', .02); for (const [a, b, y] of [[-58, 58, 226], [-32, 32, 210]]) { c.beginPath(); c.moveTo(m + a, y + 2); c.quadraticCurveTo(m + a * .7, y, m + a * .66, y - 12); c.lineTo(m + b * .66, y - 12); c.quadraticCurveTo(m + b * .7, y, m + b, y + 2); c.closePath(); c.fill(); } return; } kopiHouse(c, x, 292, 72, 50 + hash(i) * 16, H(['#e8a070', '#d88a8a', '#f0c890', '#b8a0c0'][((i % 4) + 4) % 4], .06), H('#ffe8c8', .05), H('#7a3a44', .08), 'rgba(80,36,52,.6)', i, true); }); strung(c, camX, W, .11, 104, 170, t, .36); strung(c, camX, W, .2, 138, 220, t, .56);
    },
    idSemarangCity(c, camX, W, t) { // the hall of doors, a church with a copper dome, and a volcano behind the port
      const H = (col, d) => haze('idSemarangCity', col, d); for (const [x, y, s] of [[200, 60, 1], [560, 86, 1.2]]) cloud(c, ((x - camX * .012) % (W + 160) + W + 160) % (W + 160) - 80, y, s, 'rgba(255,255,255,.88)'); lone(camX, W, .02, W * .4, 900, x => { c.fillStyle = H('#5a7a9a', .45); c.beginPath(); c.moveTo(x - 260, 270); c.quadraticCurveTo(x - 60, 220, x - 24, 118); c.lineTo(x + 20, 122); c.quadraticCurveTo(x + 70, 224, x + 270, 270); c.closePath(); c.fill(); }); ridge(c, camX, W, .04, 262, 30, H('#5f9a72', .3), 5);
      lone(camX, W, .08, 520, 1100, x => { c.fillStyle = H('#f4ead6', .06); c.fillRect(x - 46, 232, 92, 52); for (const d of [-54, 54]) { c.fillRect(x + d - 10, 196, 20, 88); c.fillStyle = H('#b06a4a', .06); c.beginPath(); c.arc(x + d, 197, 11, Math.PI, 0); c.fill(); c.fillStyle = H('#f4ead6', .06); } c.fillStyle = H('#c8704e', .05); c.beginPath(); c.arc(x, 232, 38, Math.PI, 0); c.fill(); c.fillStyle = H('#f4ead6', .06); c.fillRect(x - 6, 178, 12, 18); c.fillStyle = 'rgba(80,70,90,.4)'; for (const d of [-30, -10, 10, 30]) { c.beginPath(); c.roundRect(x + d - 5, 246, 10, 26, [5, 5, 0, 0]); c.fill(); } });
      lone(camX, W, .14, 60, 1240, x => { c.fillStyle = H('#f6eedc', .03); c.fillRect(x - 150, 216, 330, 76); c.fillStyle = H('#b0503a', .04); c.beginPath(); c.moveTo(x - 156, 218); c.lineTo(x - 138, 190); c.lineTo(x + 168, 190); c.lineTo(x + 186, 218); c.closePath(); c.fill(); for (const d of [-122, -58]) { c.fillStyle = H('#f6eedc', .02); c.fillRect(x + d - 19, 164, 38, 128); c.fillStyle = H('#a8462f', .03); c.beginPath(); c.moveTo(x + d - 24, 166); c.lineTo(x + d - 13, 138); c.lineTo(x + d + 13, 138); c.lineTo(x + d + 24, 166); c.closePath(); c.fill(); c.fillStyle = 'rgba(90,110,120,.5)'; c.beginPath(); c.roundRect(x + d - 7, 176, 14, 22, [7, 7, 0, 0]); c.fill(); } c.fillStyle = 'rgba(90,110,120,.5)'; for (let k = 0; k < 14; k++) for (const y of [226, 260]) { const q = x - 30 + k * 15; c.beginPath(); c.roundRect(q, y, 9, 25, [5, 5, 0, 0]); c.fill(); } });
      each(camX, W, .16, 78, (x, i) => { if (((i % 16) + 16) % 16 < 6) return; kopiHouse(c, x, 292, 70, 46 + hash(i) * 18, H(SHOPS[((i % 7) + 7) % 7], .08), H('#fff2dc', .05), H('#a8583e', .06), 'rgba(80,60,70,.5)', i, true); }); strung(c, camX, W, .2, 146, 240, t);
    },
    phBinondoCity(c, camX, W, t) { // Binondo at dusk: the old bell tower, the welcome arch, and a bridge with lamps over the river
      const H = (col, d) => haze('phBinondoCity', col, d); for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(255,250,230,' + (.25 + .4 * hash(i)) + ')'; c.fillRect(hash(i + 60) * W, 20 + hash(i + 90) * 90, 2, 2); } each(camX, W, .03, 44, (x, i) => tower(c, x, 262, 24 + hash(i) * 14, 40 + hash(i + 3) * 100, H('#5a5a9a', .42), 'rgba(255,226,160,.5)', i)); each(camX, W, .06, 60, (x, i) => tower(c, x, 274, 34 + hash(i + 7) * 16, 34 + hash(i) * 54, H('#4a4684', .2), 'rgba(255,220,140,.75)', i + 40));
      water(c, W, 270, 40, H('#7a78b0', .1), H('#4a4a88', .05), t); lone(camX, W, .1, 240, 1300, x => { const s = H('#d8c8c8', .05); c.fillStyle = s; for (let k = 0; k < 4; k++) c.fillRect(x + k * 86 - 6, 262, 12, 32); c.beginPath(); c.moveTo(x - 14, 268); c.lineTo(x - 14, 256); c.lineTo(x + 272, 256); c.lineTo(x + 272, 268); for (let k = 2; k >= 0; k--) { c.lineTo(x + k * 86 + 80, 290); c.quadraticCurveTo(x + k * 86 + 43, 258, x + k * 86 + 6, 290); } c.closePath(); c.fill(); for (let k = 0; k < 7; k++) { const q = x + k * 43; c.fillStyle = s; c.fillRect(q - 1.5, 236, 3, 20); const g = c.createRadialGradient(q, 233, 1, q, 233, 12); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(q, 233, 12, 0, 7); c.fill(); } });
      lone(camX, W, .14, 40, 1250, x => { const s = H('#c8a49a', .04), d = H('#8a5a62', .04); for (let k = 0; k < 4; k++) { const w = 23 - k * 4; c.fillStyle = s; c.beginPath(); c.moveTo(x - w, 292 - k * 33); c.lineTo(x - w, 262 - k * 33); c.lineTo(x - w * .5, 257 - k * 33); c.lineTo(x + w * .5, 257 - k * 33); c.lineTo(x + w, 262 - k * 33); c.lineTo(x + w, 292 - k * 33); c.closePath(); c.fill(); c.fillStyle = d; c.beginPath(); c.roundRect(x - 5, 270 - k * 33, 10, 16, [5, 5, 0, 0]); c.fill(); c.fillRect(x - w - 2, 290 - k * 33, w * 2 + 4, 3); } c.beginPath(); c.arc(x, 158, 10, Math.PI, 0); c.fill(); c.fillStyle = s; c.fillRect(x + 23, 236, 104, 56); c.fillStyle = d; c.beginPath(); c.moveTo(x + 20, 238); c.lineTo(x + 75, 210); c.lineTo(x + 130, 238); c.closePath(); c.fill(); });
      each(camX, W, .17, 82, (x, i) => { const k = ((i % 17) + 17) % 17; if (k === 9) { const m = x + 38; c.fillStyle = H('#c8322e', 0); for (const d of [-48, 48]) c.fillRect(m + d - 6, 208, 12, 86); c.fillStyle = H('#2f8a64', 0); for (const [w, y] of [[70, 208], [42, 192]]) { c.beginPath(); c.moveTo(m - w, y + 2); c.quadraticCurveTo(m - w * .7, y, m - w * .66, y - 12); c.lineTo(m + w * .66, y - 12); c.quadraticCurveTo(m + w * .7, y, m + w, y + 2); c.closePath(); c.fill(); } c.fillStyle = '#ffd874'; c.fillRect(m - 42, 212, 84, 9); return; } if (k < 2) return; kopiHouse(c, x, 294, 74, 56 + hash(i) * 24, H(['#a87a9a', '#c88a7a', '#8a86b8', '#d0a888'][k % 4], .04), H('#f8dcc8', .04), H('#5a3a5a', .05), 'rgba(255,214,130,.55)', i, true); }); strung(c, camX, W, .2, 140, 230, t, .52);
    },
    phBanaue(c, camX, W, t) { // steps of rice climbing the mountain, with water shining in each one, and thatched houses
      const H = (col, d) => haze('phBanaue', col, d); ridge(c, camX, W, .015, 200, 120, H('#5a92a8', .5), 6); ridge(c, camX, W, .03, 226, 120, H('#4f8f86', .32), 2); mistBand(c, W, 196, 26, 'rgba(255,255,255,.6)');
      for (const [pf, y0, amp, seed, d, n] of [[.055, 242, 132, 11, .2, 9], [.1, 272, 104, 5, .06, 8]]) for (let k = 0; k < n; k++) { const f = k / n; ridge(c, camX, W, pf, y0 + k * 11, amp * (1 - f * .82), H(k % 2 ? '#6cae44' : '#84c04e', d), seed + k * .05, false, k % 3 === 1 ? 'rgba(206,240,250,.95)' : H('#4f8a3a', d)); }
      each(camX, W, .1, 330, (x, i) => { const y = 268 - hash(i) * 26; c.fillStyle = H('#7a5236', .06); c.fillRect(x - 11, y - 10, 22, 9); for (const k of [-9, 8]) c.fillRect(x + k, y - 2, 3, 12); c.fillStyle = H('#c89a4e', .05); c.beginPath(); c.moveTo(x - 21, y - 8); c.lineTo(x, y - 36); c.lineTo(x + 21, y - 8); c.closePath(); c.fill(); }); for (const [x, y, s] of [[150, 92, 1.3], [520, 130, 1.5]]) cloud(c, ((x - camX * .03 + t * 2) % (W + 200) + W + 200) % (W + 200) - 100, y, s, 'rgba(255,255,255,.8)');
      each(camX, W, .17, 120, (x, i) => { c.fillStyle = H('#3f8a42', .03); for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2) * 13, 286 - hash(i + k) * 9, 13, 11, 0, 0, 7); c.fill(); } });
    },
    khTonleSap(c, camX, W, t) { // sunrise on the great lake: houses on tall stilts, boats, and trees standing in the water
      const H = (col, d) => haze('khTonleSap', col, d); sun(c, W * .7, 158, 30, '#fff6d0', 'rgba(255,224,160,.9)'); for (const [x, y, s] of [[90, 70, 1], [400, 96, 1.3], [660, 58, .9]]) cloud(c, ((x - camX * .012) % (W + 160) + W + 160) % (W + 160) - 80, y, s, 'rgba(255,238,220,.8)'); ridge(c, camX, W, .02, 214, 12, H('#8a7a86', .5), 3);
      water(c, W, 208, 130, H('#f0b890', .25), H('#5f8f9c', .05), t); c.fillStyle = 'rgba(255,246,206,.55)'; for (let k = 0; k < 9; k++) c.fillRect(W * .7 - 26 + Math.sin(t * 2 + k) * 6 + k * 1.5, 212 + k * 8, 52 - k * 3, 2.4);
      each(camX, W, .05, 66, (x, i) => { if (i % 3 === 0) return; c.fillStyle = H('#5f7a5a', .3); c.fillRect(x - 1.5, 214, 3, 18); c.beginPath(); c.ellipse(x, 210, 14 + hash(i) * 8, 11, 0, 0, 7); c.fill(); }); each(camX, W, .085, 104, (x, i) => lakeHouse(c, x, 252, .85, H(['#7aa0b0', '#c88a5a', '#8aa87a'][((i % 3) + 3) % 3], .16), H('#8a5a48', .16), i)); each(camX, W, .13, 260, (x, i) => bangka(c, x, 274 + Math.sin(t * 1.4 + i) * 1.5, 1, H('#7a4a34', .04)));
      each(camX, W, .17, 330, (x, i) => { lakeHouse(c, x, 296, 1.35, H(['#d89a5a', '#5f98b0', '#c87a62'][((i % 3) + 3) % 3], .04), H('#7a4438', .04), i); if (i % 2) palm(c, x + 110, 300, 74, H('#4a8a5a', .05), H('#7a5a44', .05), t); });
    },
    khPhnomPenhCity(c, camX, W, t) { // the riverside at dusk: golden spires far away, the market with its great dome, and palms
      const H = (col, d) => haze('khPhnomPenhCity', col, d); for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(255,246,230,' + (.25 + .4 * hash(i)) + ')'; c.fillRect(hash(i + 60) * W, 18 + hash(i + 90) * 90, 2, 2); } each(camX, W, .03, 74, (x, i) => tower(c, x, 262, 26 + hash(i) * 12, 26 + hash(i + 3) * 74, H('#6a5a9a', .42), 'rgba(255,226,170,.5)', i));
      lone(camX, W, .05, 420, 1000, x => { const g = H('#e8a84a', .16); for (const [d, s] of [[-96, .6], [0, 1], [96, .6]]) { c.fillStyle = H('#f0d8b0', .18); c.fillRect(x + d - 32 * s, 272 - 34 * s, 64 * s, 36 * s); c.fillStyle = g; for (let k = 0; k < 3; k++) { const w = (44 - k * 12) * s, y = 272 - (32 + k * 13) * s; c.beginPath(); c.moveTo(x + d - w, y); c.lineTo(x + d - w * .45, y - 17 * s); c.lineTo(x + d + w * .45, y - 17 * s); c.lineTo(x + d + w, y); c.closePath(); c.fill(); } c.beginPath(); c.moveTo(x + d - 7 * s, 272 - 74 * s); c.lineTo(x + d, 272 - 124 * s); c.lineTo(x + d + 7 * s, 272 - 74 * s); c.closePath(); c.fill(); } });
      water(c, W, 268, 34, H('#8a78a8', .1), H('#5a4a80', .05), t); lone(camX, W, .13, 120, 1260, x => { const y = H('#f2c878', .02), d = H('#c08a50', .04); c.fillStyle = y; c.fillRect(x - 150, 252, 300, 42); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? d : y; const w = 86 - k * 15, b = 254 - k * 17; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x - w + 6, b - 17); c.lineTo(x + w - 6, b - 17); c.lineTo(x + w, b); c.closePath(); c.fill(); } c.fillStyle = d; c.fillRect(x - 3, 150, 6, 22); c.fillStyle = 'rgba(96,60,80,.5)'; for (let k = -6; k <= 6; k++) c.fillRect(x + k * 22 - 5, 264, 10, 24); });
      each(camX, W, .17, 84, (x, i) => { const k = ((i % 15) + 15) % 15; if (k > 9) { if (k % 2) palm(c, x + 30, 296, 82, H('#3f7a62', .05), H('#6a4a50', .05), t); return; } kopiHouse(c, x, 294, 76, 52 + hash(i) * 20, H(['#e8b86a', '#c88a8a', '#e0a070', '#a890b8'][k % 4], .04), H('#fff0d8', .04), H('#6a3a4e', .05), 'rgba(255,206,120,.6)', i, i % 3 === 0); }); strung(c, camX, W, .2, 150, 250, t, .5);
    }
  });
  return { skyLantern, lightRing, bumboat, sky, far, near, ground, hills, mountain, timeGate, woodBridge, prop, awning, deck, avalanche, cloudSea, edge, lantern, roof, cloud, GY, hash, INK, FG_INK, emperor, heavenGate, shrineGate, sunrise, yurt, tibGate, lhosarGate, lotusGate, prayerFlags, pagoda, panda };
})();
