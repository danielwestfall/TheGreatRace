// High-resolution spec-compliant Canvas 2D artwork generator for The Great Race.
// Renders:
//  1) 28 animal sprite families x 5 horizontal PNG strips (256x256 frames, anchor [128,232], 6px #2a1712 outline)
//     preserving the simple-shaped kawaii / Hello Kitty plush aesthetic with clean animation poses.
//  2) 67 unique 4-layer parallax backdrops (3840x1080 seamless left-to-right tiling: sky, far, mid, near)
//     in rich travel-poster / picture-book layered vector illustration style.
//  3) Branding images: assets/og.jpg (1200x630) and assets/icons/{icon-512,apple-touch-icon,favicon-32}.png.
window.ART_GEN = (() => {
  const OUTLINE = '#2a1712';
  const SEAM = 'rgba(58,28,18,0.36)';

  const hex = h => {
    if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  };
  const mix = (a, b, t) => {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
  };
  const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ============================================================================
  // 1. KAWAII / HELLO KITTY STYLE PLUSH SPRITE GENERATOR (28 ANIMALS x 5 ANIMS)
  // ============================================================================
  const ANIMALS = {
    rat:      { c:'#9ea0b0', c2:'#ece8f0', bw:15, bh:11, hr:15, leg:5, ear:'mouse', tail:'thin', nose:'#f28ca2', s:.82, tell:'cn' },
    ox:       { c:'#724c30', c2:'#eed6b2', bw:24, bh:16, hr:16.5, leg:9, ear:'side', tail:'tuft', horn:'ox', muz:'wide', s:1.06, tell:'cn' },
    tiger:    { c:'#f59c30', c2:'#fff4e0', bw:21, bh:13, hr:16, leg:8, ear:'round', tail:'stripe', stripes:1, s:1.04, tell:'cn' },
    rabbit:   { c:'#faf6f0', c2:'#ffdbe3', bw:15, bh:12, hr:15, leg:5, ear:'long', tail:'puff', nose:'#f28ca2', s:.86, tell:'cn' },
    dragon:   { c:'#dc362c', c2:'#ffd856', s:.86, dx:-3, tell:'cn', kind:'dragon' },
    snake:    { c:'#62b64c', c2:'#f6e886', s:1.0, tell:'cn', kind:'snake' },
    horse:    { c:'#b56430', c2:'#f4cea2', bw:22, bh:13, hr:14.5, leg:13, ear:'point', tail:'mane', mane:'#4c2614', muz:'long', s:1.08, tell:'cn' },
    goat:     { c:'#f5eee0', c2:'#fffcf4', bw:18, bh:12, hr:14.5, leg:9, ear:'side', tail:'puff', horn:'goat', beard:1, s:.95, tell:'cn' },
    sheep:    { c:'#fcf8ee', c2:'#fffcf5', hc:'#eed6b6', legc:'#dcbe98', bw:19, bh:13, hr:14, leg:8, ear:'side', tail:'puff', wool:1, s:.95, tell:'cn' },
    ram:      { c:'#f2e8d4', c2:'#fff8ea', hc:'#dfc5a0', legc:'#cca882', bw:20, bh:14, hr:14.5, leg:9, ear:'side', tail:'puff', wool:1, horn:'ram', s:.98, tell:'cn' },
    monkey:   { c:'#9e6734', c2:'#f6d8b2', bw:15, bh:12, hr:15, leg:7, ear:'monkey', tail:'curl', face:1, s:.92, tell:'cn' },
    rooster:  { c:'#f8f2e8', c2:'#ea562e', s:.96, tell:'cn', kind:'rooster' },
    dog:      { c:'#dc9e58', c2:'#fff3de', bw:19, bh:12, hr:15, leg:8, ear:'floppy', tail:'wag', spot:1, s:.96, tell:'cn' },
    pig:      { c:'#f8aec0', c2:'#ffd8e2', bw:21, bh:15, hr:15.5, leg:5, ear:'point', tail:'curl', snout:1, s:1.0, tell:'cn' },
    cat:      { c:'#eca860', c2:'#fff8ee', bw:16, bh:11, hr:15, leg:7, ear:'cat', tail:'stripe', stripes:1, nose:'#f28ca2', s:.92, tell:'cn' },
    buffalo:  { c:'#606670', c2:'#b2b7be', bw:24, bh:15, hr:16, leg:9, ear:'side', tail:'tuft', horn:'buffalo', muz:'wide', s:1.10, tell:'vn' },
    vcat:     { c:'#e89e52', c2:'#fff7ec', bw:16, bh:11, hr:15, leg:7, ear:'cat', tail:'stripe', stripes:1, nose:'#f28ca2', s:.92, tell:'vn' },
    boar:     { c:'#6e4e36', c2:'#b6906a', bw:21, bh:14, hr:15, leg:7, ear:'point', tail:'tuft', snout:1, tusk:1, bristle:1, s:1.0, tell:'jp' },
    naga:     { c:'#2ea06e', c2:'#ffd856', s:.90, dx:-2, tell:'th', kind:'naga' },
    elephant: { c:'#9298a4', c2:'#ced2da', s:.98, dx:-7, tell:'tai', kind:'elephant' },
    bird:     { c:'#3c6ed6', c2:'#ea7c2c', s:.94, tell:'bo', kind:'bird' },
    hen:      { c:'#cc8e4e', c2:'#e22830', s:.90, tell:'mn', kind:'hen' },
    camel:    { c:'#cca46e', c2:'#eed6ae', s:.92, dx:-7, tell:'mn', kind:'camel' },
    leopard:  { c:'#eae5da', c2:'#fdfaf4', bw:20, bh:12, hr:15, leg:8, ear:'round', tail:'thick', rosettes:1, s:.98, dx:7, tell:'kz' },
    snail:    { c:'#dcb88e', c2:'#f5e0be', shell:'#cc7830', s:1.0, tell:'kz', kind:'snail' },
    tcat:     { c:'#eea65e', c2:'#fff7ec', bw:16, bh:11, hr:15, leg:7, ear:'cat', tail:'stripe', stripes:1, nose:'#f28ca2', s:.92, tell:'tamu' },
    garuda:   { c:'#aa662c', c2:'#f4c64e', s:1.02, tell:'tamu', kind:'garuda' },
    deer:     { c:'#c47e40', c2:'#f8e0b8', bw:18, bh:11, hr:13.5, leg:12, ear:'point', tail:'puff', horn:'deer', muz:'long', s:.96, tell:'tamu' }
  };

  function ell(c, x, y, rx, ry, fill, rot = 0) {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), rot, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  }
  function plushFill(c, x, y, r, col) {
    const g = c.createRadialGradient(x - r * .38, y - r * .45, r * .08, x, y, r * 1.18);
    g.addColorStop(0, mix(col, '#ffffff', .48));
    g.addColorStop(.55, col);
    g.addColorStop(1, mix(col, '#1e0e0a', .20));
    return g;
  }
  function plushSheen(c, x, y, rx, ry, rot = -.35) {
    c.save(); c.globalAlpha = .22;
    ell(c, x - rx * .28, y - ry * .34, rx * .42, ry * .22, '#ffffff', rot);
    c.restore();
  }
  function seam(c, pts) {
    c.save(); c.setLineDash([2.1, 2.3]); c.strokeStyle = SEAM; c.lineWidth = 1.15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke();
    c.restore();
  }
  function eye(c, x, y, r, closed) {
    if (closed) {
      c.save(); c.strokeStyle = '#1d1414'; c.lineWidth = 1.75; c.lineCap = 'round';
      c.beginPath(); c.arc(x, y - r * .1, r * 1.05, .22, Math.PI - .22); c.stroke();
      c.restore(); return;
    }
    ell(c, x, y, r * .88, r * 1.04, '#1b1111');
    ell(c, x + r * .28, y - r * .34, r * .33, r * .33, '#ffffff');
    ell(c, x - r * .22, y + r * .32, r * .15, r * .15, 'rgba(255,255,255,0.55)');
  }
  function cheek(c, x, y, r) { ell(c, x, y, r * 1.08, r * .72, 'rgba(255,112,128,0.42)'); }

  let BAKE_CHARM = false;
  function charm(c, x, y, tid) {
    if (!BAKE_CHARM) return;
    c.save();
    if (tid === 'bo' || tid === 'mn' || tid === 'tamu') {
      c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.strokeStyle = '#eab932'; c.lineWidth = 1.45;
      c.strokeRect(-3.4, -3.4, 6.8, 6.8);
      c.beginPath(); c.moveTo(-3.4, 0); c.lineTo(3.4, 0); c.moveTo(0, -3.4); c.lineTo(0, 3.4); c.stroke(); c.restore();
      c.strokeStyle = tid === 'mn' ? '#2a7ac8' : '#d8282a'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x, y + 4.8); c.lineTo(x, y + 9); c.stroke();
    } else if (tid === 'kz') {
      c.fillStyle = '#c8102e'; c.strokeStyle = '#e4eaf2'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x - 4.6, y - 2.5); c.lineTo(x + 4.6, y - 2.5); c.lineTo(x, y + 4.2); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#2a7ac8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 4.2); c.lineTo(x, y + 9); c.stroke();
    } else if (tid === 'ko') {
      c.strokeStyle = '#d2141e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 1.2, y + 2); c.lineTo(x - 1.8, y + 9); c.moveTo(x + 1.2, y + 2); c.lineTo(x + 1.8, y + 9); c.stroke();
      c.fillStyle = '#5abf90'; c.strokeStyle = '#2a6a4e'; c.lineWidth = .8; c.beginPath(); c.arc(x, y - .5, 2.8, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ffcc3a'; c.fillRect(x - 2.2, y + 1.8, 4.4, 1.8);
    } else if (tid === 'jp') {
      c.lineWidth = 1.5; c.strokeStyle = '#d8282a'; c.beginPath(); c.arc(x - 2, y, 2.4, .4, 5.9); c.stroke();
      c.strokeStyle = '#fffaf0'; c.beginPath(); c.arc(x + 2, y, 2.4, -2.7, 2.7); c.stroke();
      c.fillStyle = '#ffcc3a'; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill();
    } else if (tid === 'buddha' || tid === 'th' || tid === 'tai' || tid === 'dai') {
      c.fillStyle = tid === 'th' ? '#fffaf0' : '#ff9ac0';
      for (const a of [-.65, 0, .65]) { c.beginPath(); c.ellipse(x + a * 3.2, y - .5, 1.8, 3.6, a, 0, 7); c.fill(); }
      c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x, y + 1.4, 1.8, 0, 7); c.fill();
      c.strokeStyle = '#d8282a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y + 3.2); c.lineTo(x, y + 8.5); c.stroke();
    } else {
      c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = '#d4141e'; c.fillRect(-3.3, -3.3, 6.6, 6.6);
      c.strokeStyle = '#ffd24a'; c.lineWidth = .9; c.strokeRect(-1.7, -1.7, 3.4, 3.4); c.restore();
      c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x, y + 4.2, 1.3, 0, 7); c.fill();
      c.strokeStyle = '#ffd24a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 4.5); c.lineTo(x, y + 9.2); c.stroke();
    }
    c.restore();
  }

  function leg(c, x, y, len, w, col, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = plushFill(c, 0, len * .4, w, col);
    c.beginPath(); c.roundRect(-w / 2, -2, w, len + 2, w / 2); c.fill();
    ell(c, 0, len, w * .56, w * .38, mix(col, '#1a0c08', .24));
    c.restore();
  }

  function drawQuad(c, p, id, ph, anim, fIdx, charmOut) {
    const isRun = anim === 'run', isJump = anim === 'jump', isSwim = anim === 'swim', isSleep = anim === 'sleep';
    const sw = isRun ? Math.sin(ph) * .54 : isJump ? (fIdx === 0 ? -.52 : .42) : isSwim ? Math.sin(ph) * .45 : 0;
    const bob = isRun ? -Math.abs(Math.sin(ph)) * 2.4 : isJump ? (fIdx === 0 ? -4 : -1.5) : isSwim ? Math.sin(ph) * 1.4 + 3.5 : isSleep ? Math.sin(ph) * .7 : Math.sin(ph) * .9;
    const breath = (anim === 'idle' || isSleep) ? 1 + Math.sin(ph) * .025 : 1;
    const blink = isSleep;

    if (isSleep) {
      // Adorable curled-up Hello Kitty plush nap pose on ground y = 0
      const by = -p.bh * .82 * breath, hc = p.hc || p.c;
      ell(c, -2, by, p.bw * 1.04, p.bh * .86 * breath, plushFill(c, -2, by, p.bw, p.c));
      if (p.wool) { const wr = p.bh * .42; for (let a = Math.PI * .95; a <= Math.PI * 2.05; a += Math.PI / 6) ell(c, -2 + Math.cos(a) * p.bw * .88, by + Math.sin(a) * p.bh * .76, wr, wr, plushFill(c, 0, by, wr, p.c)); }
      if (p.stripes) { c.strokeStyle = '#3a2416'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = -2; i <= 1; i++) { c.beginPath(); c.moveTo(i * 6.5, by - p.bh * .78); c.quadraticCurveTo(i * 6.5 - 2, by - p.bh * .3, i * 6.5 + 1, by - p.bh * .05); c.stroke(); } }
      if (p.rosettes) { c.strokeStyle = '#4a4440'; c.lineWidth = 1.5; for (const [dx, dy, r] of [[-.5, -.3, 3], [-.15, -.5, 2.8], [.2, -.3, 3]]) { c.beginPath(); c.arc(p.bw * dx, by + p.bh * dy, r, .3, 5.6); c.stroke(); } }
      seam(c, [-p.bw * .85, by + 2, -2, by - p.bh * .3, p.bw * .6, by + 2]);
      // tucked paws
      ell(c, -p.bw * .45, -2.5, 5, 3, mix(p.legc || p.c, '#000', .12));
      ell(c, p.bw * .35, -2.5, 5, 3, p.legc || p.c);
      // head resting low on front paws (high enough that goat beard clears frame margin)
      const hx = p.bw * .52, hy = -p.hr * (p.beard ? .98 : .82) + bob * .5, r = p.hr * .96;
      drawHead(c, p, hx, hy, r, hc, ph, true, null);
      // tail curled around front
      if (p.tail === 'puff') ell(c, -p.bw * .95, by + 2, 5.8, 5.8, plushFill(c, -p.bw * .95, by + 2, 6, '#ffffff'));
      else { c.save(); c.strokeStyle = p.tail === 'thin' ? '#f2a8b6' : p.mane || p.c; c.lineWidth = p.tail === 'thin' ? 2.4 : 5.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-p.bw * .9, by + 2); c.quadraticCurveTo(-p.bw * 1.15, -2, -p.bw * .45, -1.5); c.stroke(); c.restore(); }
      return;
    }

    const by = -p.leg - p.bh + bob;
    const hx = p.bw * .62, hy = by - p.bh * .55 - p.hr * .55 + (isJump ? (fIdx === 0 ? -1.5 : 1) : 0);
    const hc = p.hc || p.c, lc = p.legc || p.c, dark = mix(lc, '#000000', .18), lw = Math.max(6, p.bw * .38);

    // Tail
    c.save(); c.lineCap = 'round';
    const tx = -p.bw * .95, ty = by - p.bh * .2, tw = Math.sin(ph);
    if (p.tail === 'thin') { c.strokeStyle = '#f2a8b6'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - 16, ty - 16 + tw * 4, tx - 23, ty - 5); c.stroke(); }
    if (p.tail === 'tuft') { c.strokeStyle = p.c; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - 9, ty + 2, tx - 11 + tw * 2, ty + 11); c.stroke(); ell(c, tx - 11 + tw * 2, ty + 13, 4, 5, '#3a2416'); }
    if (p.tail === 'stripe') {
      const big = p.bw > 18, swd = big ? 6.5 : 5.5, ex = tx - 16, ey = ty - 19 + tw * 3;
      c.strokeStyle = p.c; c.lineWidth = swd; c.beginPath(); c.moveTo(tx + 2, ty); c.quadraticCurveTo(tx - 14, ty - 4, ex, ey); c.stroke();
      c.lineCap = 'butt'; c.strokeStyle = big ? '#3a2416' : mix(p.c, '#3a2416', .55); c.lineWidth = swd; c.setLineDash([2.5, 5.5]); c.lineDashOffset = -4; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
      if (big) ell(c, ex, ey, swd * .5, swd * .5, '#3a2416');
    }
    if (p.tail === 'thick') {
      const wv = tw * 3; c.strokeStyle = p.c; c.lineWidth = 8.8; c.beginPath(); c.moveTo(tx + 3, ty); c.bezierCurveTo(tx - 18, ty + 4, tx - 26, ty - 6, tx - 24, ty - 22 + wv); c.stroke();
      for (const [k, dx, dy] of [[.3, -10, 0], [.6, -20, -6], [.85, -24, -15]]) ell(c, tx + dx, ty + dy + wv * k, 2.5, 2.1, '#4a4440');
      ell(c, tx - 24, ty - 22 + wv, 4.4, 4.4, '#4a4440');
    }
    if (p.tail === 'puff') ell(c, tx, ty - 2, 6, 6, plushFill(c, tx, ty - 2, 6, '#ffffff'));
    if (p.tail === 'mane') { c.strokeStyle = p.mane; c.lineWidth = 7; c.beginPath(); c.moveTo(tx + 2, ty - 2); c.quadraticCurveTo(tx - 13, ty + tw * 4, tx - 15 + tw * 2, ty + 15); c.stroke(); }
    if (p.tail === 'curl') { c.strokeStyle = p.c; c.lineWidth = p.snout ? 2.6 : 4; c.beginPath(); c.arc(tx - 6, ty - 6, 6, .5, Math.PI * 1.9); c.stroke(); }
    if (p.tail === 'wag') { const a = tw * .55; c.strokeStyle = p.c; c.lineWidth = 6; c.beginPath(); c.moveTo(tx + 2, ty); c.quadraticCurveTo(tx - 8, ty - 6, tx - 10 + Math.sin(a) * 6, ty - 16); c.stroke(); }
    c.restore();

    // Far legs (or paddling front paw in swim)
    if (!isSwim) {
      leg(c, -p.bw * .5 + 3, by + p.bh * .5, p.leg + p.bh * .35, lw * .9, dark, -sw);
      leg(c, p.bw * .5 + 3, by + p.bh * .5, p.leg + p.bh * .35, lw * .9, dark, sw);
    } else {
      leg(c, p.bw * .55, by + p.bh * .25, p.leg * .75 + 4, lw * .85, dark, -.8 + sw);
    }

    // Body
    ell(c, 0, by, p.bw * breath, p.bh * breath, plushFill(c, 0, by, p.bw, p.c));
    plushSheen(c, 0, by, p.bw, p.bh);
    if (p.wool) { const wr = p.bh * .46; for (let a = Math.PI * .92; a <= Math.PI * 2.09; a += Math.PI / 7) { const wx = Math.cos(a) * p.bw * .9, wy = by + Math.sin(a) * p.bh * .88; ell(c, wx, wy, wr, wr, plushFill(c, wx, wy, wr, p.c)); } }
    ell(c, p.bw * .2, by + p.bh * .35, p.bw * .55, p.bh * .5, mix(p.c2, p.c, .22));
    if (p.stripes) { c.strokeStyle = '#3a2416'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = -2; i <= 1; i++) { c.beginPath(); c.moveTo(i * 7, by - p.bh * .95); c.quadraticCurveTo(i * 7 - 3, by - p.bh * .4, i * 7 + 1, by - p.bh * .1); c.stroke(); } }
    if (p.rosettes) { c.strokeStyle = '#4a4440'; c.lineWidth = 1.6; for (const [dx, dy, r] of [[-.6, -.35, 3.4], [-.25, -.6, 3], [.1, -.4, 3.4], [.42, -.62, 2.6], [-.5, .1, 2.8], [.3, -.05, 2.4]]) { c.beginPath(); c.arc(p.bw * dx, by + p.bh * dy, r, .3, 5.6); c.stroke(); ell(c, p.bw * dx, by + p.bh * dy, 1, 1, '#4a4440'); } }
    if (p.spot) ell(c, -p.bw * .35, by - p.bh * .3, 6, 5, '#8a5a2e');
    if (p.bristle) { c.fillStyle = mix(p.c, '#000000', .3); c.beginPath(); c.moveTo(-p.bw * .8, by - p.bh * .6); for (let i = 0; i <= 8; i++) c.lineTo(-p.bw * .8 + i * p.bw * .19, by - p.bh * (.95 + (i % 2) * .22)); c.lineTo(p.bw * .7, by - p.bh * .6); c.closePath(); c.fill(); }
    seam(c, [-p.bw * .9, by + 2, 0, by - p.bh * .35, p.bw * .7, by + 3]);

    // Near legs
    if (!isSwim) {
      leg(c, -p.bw * .55, by + p.bh * .55, p.leg + p.bh * .3, lw, lc, sw);
      leg(c, p.bw * .45, by + p.bh * .55, p.leg + p.bh * .3, lw, lc, -sw);
    } else {
      leg(c, p.bw * .48, by + p.bh * .32, p.leg * .75 + 4, lw * .9, lc, -.8 - sw);
    }

    const cx = hx - p.hr * .35, cy = hy + p.hr * .8;
    charmOut.x = cx; charmOut.y = cy;
    charm(c, cx, cy, p.tell);
    drawHead(c, p, hx, hy, p.hr, hc, ph, blink, charmOut);
  }

  function drawHead(c, p, hx, hy, r, hc, ph, blink, fineOut) {
    const earW = Math.sin(ph) * .06;
    if (p.ear === 'mouse') { ell(c, hx - r * .55, hy - r * .75, r * .56, r * .56, plushFill(c, hx - r * .55, hy - r * .75, r * .56, p.c)); ell(c, hx - r * .55, hy - r * .75, r * .33, r * .33, '#f7b6c4'); ell(c, hx + r * .3, hy - r * .9, r * .5, r * .5, plushFill(c, hx + r * .3, hy - r * .9, r * .5, p.c)); ell(c, hx + r * .3, hy - r * .9, r * .29, r * .29, '#f7b6c4'); }
    if (p.ear === 'long') { ell(c, hx - r * .35, hy - r * 1.32, r * .29, r * .84, plushFill(c, hx - r * .35, hy - r * 1.3, r * .6, p.c), -.24 + earW); ell(c, hx - r * .35, hy - r * 1.28, r * .14, r * .58, '#f7b6c4', -.24 + earW); ell(c, hx + r * .2, hy - r * 1.36, r * .29, r * .84, plushFill(c, hx + r * .2, hy - r * 1.35, r * .6, p.c), .1 + earW); ell(c, hx + r * .2, hy - r * 1.32, r * .14, r * .58, '#f7b6c4', .1 + earW); }
    if (p.ear === 'round') { ell(c, hx - r * .6, hy - r * .75, r * .33, r * .33, p.c); ell(c, hx + r * .35, hy - r * .88, r * .33, r * .33, p.c); ell(c, hx + r * .35, hy - r * .88, r * .16, r * .16, '#3a2416'); }
    if (p.ear === 'side') ell(c, hx - r * .95, hy - r * .25, r * .42, r * .2, mix(hc, '#000000', .08), -.4 + earW);
    if (p.ear === 'point' || p.ear === 'cat') {
      c.fillStyle = p.c;
      for (const ex of [-.5, .35]) { c.beginPath(); c.moveTo(hx + r * (ex - .3), hy - r * .6); c.lineTo(hx + r * (ex + .05), hy - r * 1.34); c.lineTo(hx + r * (ex + .35), hy - r * .6); c.fill(); }
      if (p.ear === 'cat') { c.fillStyle = '#f7b6c4'; c.beginPath(); c.moveTo(hx + r * .15, hy - r * .7); c.lineTo(hx + r * .4, hy - r * 1.15); c.lineTo(hx + r * .6, hy - r * .7); c.fill(); }
    }
    if (p.ear === 'monkey') { ell(c, hx - r * .95, hy - r * .1, r * .31, r * .36, p.c); ell(c, hx - r * .95, hy - r * .1, r * .18, r * .21, p.c2); }
    if (p.horn === 'ox') { c.strokeStyle = '#f6ecd6'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - r * .5, hy - r * .7); c.quadraticCurveTo(hx - r * 1.1, hy - r * 1.2, hx - r * .7, hy - r * 1.55); c.moveTo(hx + r * .3, hy - r * .8); c.quadraticCurveTo(hx + r * .9, hy - r * 1.3, hx + r * .5, hy - r * 1.65); c.stroke(); }
    if (p.horn === 'buffalo') { c.lineCap = 'round'; for (const [col, w, dx] of [['#bab0a0', 5.4, .25], ['#ece4d4', 6, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(hx - r * (.1 + dx), hy - r * .72); c.quadraticCurveTo(hx - r * (1.45 + dx), hy - r * 1.32, hx - r * (1.7 + dx), hy - r * .35); c.stroke(); } }
    if (p.horn === 'deer') { c.strokeStyle = '#ead4aa'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (const dx of [-.35, .2]) { c.moveTo(hx + r * dx, hy - r * .75); c.quadraticCurveTo(hx + r * (dx - .25), hy - r * 1.38, hx + r * (dx - .05), hy - r * 1.7); c.moveTo(hx + r * (dx - .12), hy - r * 1.22); c.lineTo(hx + r * (dx + .2), hy - r * 1.42); } c.stroke(); }
    if (p.horn === 'goat') { c.strokeStyle = '#ccb68c'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(hx - r * .5, hy - r * .55, r * .5, Math.PI * 1.1, Math.PI * 1.85); c.stroke(); }
    if (p.mane) { for (let i = 0; i < 4; i++) ell(c, hx - r * .7 - i * 3, hy - r * .55 + i * 5, 5, 6, p.mane); }

    ell(c, hx, hy, r, r * .95, plushFill(c, hx, hy, r, hc));
    plushSheen(c, hx, hy, r * .9, r * .85);
    if (p.wool) for (const [ox, oy] of [[-.55, -.68], [-.15, -.86], [.25, -.78]]) ell(c, hx + r * ox, hy + r * oy, r * .33, r * .3, plushFill(c, hx + r * ox, hy + r * oy, r * .33, p.c));
    seam(c, [hx - r * .1, hy - r * .95, hx - r * .45, hy, hx - r * .1, hy + r * .9]);
    if (p.stripes) { c.strokeStyle = '#3a2416'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const dy of [-.62, -.47, -.32]) { c.moveTo(hx + r * .05, hy + r * dy); c.lineTo(hx + r * .45, hy + r * dy); } c.moveTo(hx + r * .25, hy - r * .62); c.lineTo(hx + r * .25, hy - r * .32); c.stroke(); }
    if (p.horn === 'ram') {
      const cx = hx - r * .2, cy = hy - r * .2, N = 24; c.lineCap = 'round';
      for (const [col, wk] of [['#9c7f55', 1.25], ['#dcc296', 1]]) { c.strokeStyle = col;
        for (let i = 0; i < N; i++) { const k0 = i / N, k1 = (i + 1) / N; c.lineWidth = r * .42 * (1 - k0 * .6) * wk; c.beginPath();
          for (const k of [k0, k1]) { const a = -Math.PI * .45 - k * Math.PI * 1.75, R = r * .58 * (1 - k * .62); c[k === k0 ? 'moveTo' : 'lineTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); } c.stroke(); } }
    }
    if (p.rosettes) for (const [dx, dy] of [[-.1, -.65], [.15, -.75], [-.35, -.4], [.05, -.48]]) ell(c, hx + r * dx, hy + r * dy, 1.5, 1.4, '#4a4440');
    if (p.face) ell(c, hx + r * .25, hy + r * .1, r * .7, r * .72, p.c2);
    if (p.ear === 'floppy') ell(c, hx - r * .55, hy + r * .05, r * .32, r * .62, '#9a6232', .35 + earW);

    const mx = hx + r * .62, my = hy + r * .3;
    if (p.muz === 'wide') { ell(c, mx, my, r * .55, r * .4, p.c2); ell(c, mx + r * .1, my, 1.8, 1.4, '#5a3a2a'); ell(c, mx + r * .4, my, 1.8, 1.4, '#5a3a2a'); }
    else if (p.muz === 'long') { ell(c, mx + r * .1, my + r * .05, r * .6, r * .4, p.c2, .15); ell(c, mx + r * .5, my, 1.6, 1.3, '#5a3a2a'); }
    else if (p.snout) { ell(c, mx + r * .1, my - r * .05, r * .36, r * .3, mix(p.c, '#c0506a', .3)); ell(c, mx + r * .02, my - r * .05, 1.6, 2.2, '#8a3a4a'); ell(c, mx + r * .22, my - r * .05, 1.6, 2.2, '#8a3a4a'); }
    else { ell(c, mx, my, r * .38, r * .3, p.c2); ell(c, mx + r * .3, my - r * .12, 2.4, 1.9, p.nose || '#3a2416'); }
    if (p.tusk) { c.strokeStyle = '#fff6e6'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx + r * .2, my + r * .12); c.quadraticCurveTo(mx + r * .38, my - r * .05, mx + r * .32, my - r * .28); c.stroke(); }
    if (p.beard) { c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(mx - 2, my + r * .3); c.lineTo(mx + 3, my + r * .88); c.lineTo(mx + 6, my + r * .3); c.fill(); }
    if (p.nose || p.ear === 'cat') {
      // Queue delicate whiskers to draw AFTER the 6px outline so they stay crisp kawaii lines instead of an outlined blob
      if (fineOut) fineOut.whiskers = [mx + r * .18, my, r];
    }
    eye(c, hx + r * .35, hy - r * .12, Math.max(2.3, r * .165), blink);
    cheek(c, hx + r * .2, hy + r * .42, r * .23);
  }

  function drawSnake(c, p, ph, anim, fIdx, charmOut) {
    const isSleep = anim === 'sleep', isSwim = anim === 'swim', isJump = anim === 'jump';
    const blink = isSleep;
    if (isSleep) {
      for (const [ry, rx, y] of [[-5, 20, 6.5], [-12, 14, 5.5]]) { ell(c, -2, ry, rx, y, plushFill(c, -2, ry, rx, p.c)); }
      seam(c, [-16, -6, -2, -10, 14, -6]);
      ell(c, 5, -17, 11.5, 9, plushFill(c, 5, -17, 11.5, p.c));
      eye(c, 9, -19, 2.5, true); cheek(c, 7, -14, 2.8);
      return;
    }
    const yOff = isSwim ? -9 : isJump ? (fIdx === 0 ? -12 : -5) : 0;
    const N = 20, pts = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N, x = -36 + k * 46;
      pts.push([x, yOff - 7 - Math.sin(k * Math.PI * 2.2 - ph) * (anim === 'run' ? 4.8 : 2.2) * (1 - k * .3) - (k > .78 ? (k - .78) * 42 : 0)]);
    }
    const wd = k => 2.6 + 11 * Math.pow(k, .6), dark = mix(p.c, '#000000', .24);
    c.lineCap = 'round';
    for (const [col, ws, off] of [[dark, 1, .6], [p.c, .85, 0]])
      for (let i = 0; i < N; i++) { const k = (i + .5) / N; c.strokeStyle = col; c.lineWidth = wd(k) * ws; c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + off); c.lineTo(pts[i + 1][0], pts[i + 1][1] + off); c.stroke(); }
    for (let i = 1; i < N; i++) { const k = (i + .5) / N; c.strokeStyle = p.c2; c.lineWidth = wd(k) * .3; c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + wd(k) * .28); c.lineTo(pts[i + 1][0], pts[i + 1][1] + wd(k) * .28); c.stroke(); }
    const [nx, ny] = pts[N], hx = nx + 7, hy = ny - 6;
    ell(c, hx, hy, 12.5, 10, plushFill(c, hx, hy, 12.5, p.c));
    plushSheen(c, hx, hy, 11, 9);
    ell(c, hx + 4, hy + 4.5, 8, 3.8, p.c2);
    if (anim === 'run' && fIdx % 4 === 0) { c.strokeStyle = '#e02a3a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + 11, hy + 3); c.lineTo(hx + 17, hy + 3); c.lineTo(hx + 20, hy + .5); c.moveTo(hx + 17, hy + 3); c.lineTo(hx + 20, hy + 5.5); c.stroke(); }
    eye(c, hx + 4, hy - 3, 2.6, blink); cheek(c, hx + 2, hy + 4, 3);
    charmOut.x = nx - 5; charmOut.y = ny + 7;
    charm(c, charmOut.x, charmOut.y, p.tell);
  }

  function drawDragon(c, p, ph, anim, fIdx, naga, charmOut) {
    const isSleep = anim === 'sleep', blink = isSleep;
    if (isSleep) {
      for (const [ry, rx, y] of [[-7, 26, 8], [-15, 18, 7]]) ell(c, -3, ry, rx, y, plushFill(c, -3, ry, rx, p.c));
      const hx = 8, hy = -22;
      ell(c, hx, hy, 12.5, 11, plushFill(c, hx, hy, 12.5, p.c));
      ell(c, hx + 11, hy + 3, 9, 6, plushFill(c, hx + 11, hy + 3, 9, p.c));
      eye(c, hx + 4, hy - 2, 2.8, true); cheek(c, hx + 5, hy + 4, 2.8);
      return;
    }
    const yBase = anim === 'swim' ? -18 : anim === 'jump' ? (fIdx === 0 ? -34 : -24) : -26;
    const amp = anim === 'run' ? 11 : 5;
    const N = 24, pts = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N, x = -38 + k * 54;
      pts.push([x, yBase - Math.sin(k * Math.PI * 2.0 + ph) * amp * (1 - k * .45) - k * 7]);
    }
    const wd = k => 3.5 + 11.5 * Math.pow(k, .7);
    // Upward normal along rightward body: ny = -dx/L < 0 (points UP), Belly normal is -up (points DOWN)
    const upNrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dy / L, -dx / L]; };
    const dark = mix(p.c, '#000000', .24);
    c.fillStyle = '#ff9c2c';
    for (let i = 2; i < N - 1; i += 2) { const k = i / N, [x, y] = pts[i], [ux, uy] = upNrm(i), r = wd(k) / 2, h = 3.8 + k * 5;
      const bx = x + ux * r * .78, by = y + uy * r * .78;
      c.beginPath(); c.moveTo(bx - 2.6, by + 1); c.lineTo(bx + ux * h - 1, by + uy * h); c.lineTo(bx + 2.6, by + 1); c.fill(); }
    const legAt = (i, far) => {
      const [x, y] = pts[i], k = i / N, sw = Math.sin(ph + i) * 4, fx = x + sw + (far ? -3 : 0), fy = Math.min(-2, y + wd(k) / 2 + 11);
      c.strokeStyle = far ? dark : mix(p.c, '#000000', .1); c.lineWidth = 4.8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + (far ? -2 : 0), y + 2); c.quadraticCurveTo(x - 3 + sw, y + wd(k) / 2 + 4, fx, fy); c.stroke();
      c.strokeStyle = '#fff3c4'; c.lineWidth = 1.5; c.beginPath();
      for (const a of [-.45, 0, .45]) { c.moveTo(fx, fy); c.lineTo(fx + 3.5 + Math.cos(a) * 2.5, fy + 1.4 + Math.sin(a) * 2.5); } c.stroke();
    };
    if (!naga) { legAt(9, true); legAt(20, true); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, ws, off] of [[dark, 1, .6], [p.c, .86, 0]])
      for (let i = 0; i < N; i++) { const k = (i + .5) / N; c.strokeStyle = col; c.lineWidth = wd(k) * ws; c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + off); c.lineTo(pts[i + 1][0], pts[i + 1][1] + off); c.stroke(); }
    // Golden belly stripe along the underside (-ux, -uy)
    for (let i = 1; i < N; i++) { const k = (i + .5) / N, [ux, uy] = upNrm(i), r = wd(k) * .28;
      c.strokeStyle = p.c2; c.lineWidth = wd(k) * .28; c.beginPath(); c.moveTo(pts[i][0] - ux * r, pts[i][1] - uy * r); c.lineTo(pts[i + 1][0] - ux * r, pts[i + 1][1] - uy * r); c.stroke(); }
    const [tx, ty] = pts[0];
    if (!naga) {
      for (const [col, sz] of [['#ff7a1a', .9], ['#ffd24a', .56]]) { c.fillStyle = col; c.beginPath(); c.moveTo(tx + 2, ty);
        c.quadraticCurveTo(tx - 8 * sz, ty - 10 * sz, tx - 12 * sz, ty - 3 * sz); c.quadraticCurveTo(tx - 7 * sz, ty, tx - 12 * sz, ty + 6 * sz); c.quadraticCurveTo(tx - 5 * sz, ty + 7 * sz, tx + 2, ty + 2); c.fill(); }
      legAt(7, false); legAt(18, false);
    }
    const [nx0, ny0] = pts[N], hx = nx0 + 7, hy = ny0 - 7;
    charmOut.x = nx0 - 3; charmOut.y = ny0 + 8;
    if (naga) {
      for (let i = 0; i < 5; i++) {
        const a = -2.45 + i * .4, L = 19 - Math.abs(i - 2) * 2.5;
        for (const [col, k] of [['#e8a020', 1], ['#ffd24a', .68]]) {
          c.fillStyle = col; c.beginPath(); c.moveTo(hx - 5 + Math.cos(a - .3) * 6, hy - 2 + Math.sin(a - .3) * 6);
          c.quadraticCurveTo(hx - 5 + Math.cos(a) * L * k * .7, hy - 2 + Math.sin(a) * L * k * .7, hx - 5 + Math.cos(a) * L * k, hy - 2 + Math.sin(a) * L * k);
          c.quadraticCurveTo(hx - 5 + Math.cos(a + .3) * L * k * .5, hy - 2 + Math.sin(a + .3) * L * k * .5, hx - 5 + Math.cos(a + .3) * 6, hy - 2 + Math.sin(a + .3) * 6); c.fill();
        }
      }
      ell(c, hx, hy, 12.2, 10.8, plushFill(c, hx, hy, 12.2, p.c));
      ell(c, hx + 12.5, hy + 2.8, 10, 6.4, plushFill(c, hx + 12.5, hy + 2.8, 10, p.c), .08);
      ell(c, hx + 13.5, hy + 6.4, 8.5, 3.2, mix(p.c2, '#ffffff', .25), .08);
      eye(c, hx + 4.5, hy - 2.8, 2.8, blink); cheek(c, hx + 5.5, hy + 3.8, 2.7);
      charm(c, charmOut.x, charmOut.y, p.tell);
      return;
    }
    for (let i = 0; i < 4; i++) {
      const a = 2.45 + i * .4, L = 14 + (i % 2) * 3;
      c.fillStyle = i % 2 ? '#ffb02a' : '#ffd24a'; c.beginPath(); c.moveTo(hx - 2 + Math.cos(a - .4) * 7, hy - 1 + Math.sin(a - .4) * 7);
      c.quadraticCurveTo(hx - 2 + Math.cos(a) * L * .8, hy - 1 + Math.sin(a) * L * .8, hx - 2 + Math.cos(a) * L, hy - 1 + Math.sin(a) * L * .85);
      c.quadraticCurveTo(hx - 2 + Math.cos(a + .4) * 7, hy - 1 + Math.sin(a + .4) * 7, hx - 2 + Math.cos(a + .4) * 7, hy - 1 + Math.sin(a + .4) * 7); c.fill();
    }
    c.strokeStyle = '#f3d27a'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath();
    for (const bx of [-4.5, 1]) { c.moveTo(hx + bx, hy - 8); c.quadraticCurveTo(hx + bx - 4, hy - 16, hx + bx - 8, hy - 22); c.moveTo(hx + bx - 3, hy - 15); c.lineTo(hx + bx + 2.5, hy - 19); } c.stroke();
    ell(c, hx, hy, 12.2, 10.8, plushFill(c, hx, hy, 12.2, p.c));
    ell(c, hx + 12.5, hy + 2.8, 10, 6.4, plushFill(c, hx + 12.5, hy + 2.8, 10, p.c), .08);
    ell(c, hx + 13.5, hy + 6.4, 8.5, 3.2, mix(p.c2, '#ffffff', .25), .08);
    charmOut.dragonWhisker = [hx + 19, hy + 1.5, Math.sin(ph) * 2];
    eye(c, hx + 4.5, hy - 2.8, 2.8, blink); cheek(c, hx + 5.5, hy + 3.8, 2.7);
    charm(c, charmOut.x, charmOut.y, p.tell);
  }

  function drawRooster(c, p, ph, anim, fIdx, hen, monal, charmOut) {
    const isSleep = anim === 'sleep', isSwim = anim === 'swim', isJump = anim === 'jump';
    const blink = isSleep;
    const bob = anim === 'run' ? -Math.abs(Math.sin(ph)) * 2.2 : isJump ? (fIdx === 0 ? -4 : -1.5) : isSwim ? 4 + Math.sin(ph) * 1.2 : Math.sin(ph) * .7;
    if (!isSleep && !isSwim) {
      c.strokeStyle = '#f0b429'; c.lineWidth = 3; c.lineCap = 'round';
      const stp = anim === 'run' ? Math.sin(ph) * 5 : isJump ? (fIdx === 0 ? -3 : 3) : 0;
      for (const s of [1, -1]) { c.beginPath(); c.moveTo(-2 + s * 3, -12 + bob); c.lineTo(-2 + s * 3 + stp * s, 0); c.stroke(); }
    }
    const by = (isSleep ? -13 : -24) + bob;
    const fan = monal ? ['#c8561e', '#e8782a', '#d0662a'] : hen ? ['#7a4a22', '#5a3418', '#7a4a22'] : ['#1f5a46', '#2b3f8a', '#c2412a', '#1f5a46'];
    fan.forEach((f, i) => ell(c, -15, by - (hen ? 2 : 5), hen ? 5 : 6, monal ? 11 : hen ? 9 : 15, f, -1.25 + i * .3));
    const bodyCol = monal ? '#5a3a8a' : hen ? p.c : '#f6c35a';
    ell(c, 0, by, 16, 14, plushFill(c, 0, by, 16, bodyCol));
    plushSheen(c, 0, by, 14, 12);
    ell(c, -2, by + 2, 10, 7, plushFill(c, -2, by + 2, 10, monal ? '#2f8a6a' : hen ? '#8e5a2c' : '#e8542b'), -.2 + (isJump ? -.25 : 0));
    if (monal) { ell(c, -6, by - 7, 6, 3.5, '#ffffff', -.2); ell(c, 4, by + 8, 9, 5, '#1d1a2a'); }
    seam(c, [-12, by + 4, 0, by - 6, 12, by + 4]);
    const hx = 11, hy = by - (isSleep ? 10 : 16);
    ell(c, hx, hy, 11, 11, plushFill(c, hx, hy, 11, monal ? '#2f9a6a' : hen ? mix(p.c, '#ffffff', .15) : p.c));
    if (monal) {
      c.strokeStyle = '#2f9a6a'; c.lineWidth = 1.4;
      for (const a of [-.5, -.2, .1, .4]) { c.beginPath(); c.moveTo(hx - 2, hy - 9); c.lineTo(hx - 2 + Math.sin(a) * 10, hy - 18 - Math.cos(a) * 2); c.stroke(); ell(c, hx - 2 + Math.sin(a) * 10, hy - 19 - Math.cos(a) * 2, 2.2, 2.2, '#3a7ae0'); }
      ell(c, hx + 3, hy - 3, 4.4, 4.4, '#4aa0f0');
    } else if (hen) for (let i = 0; i < 2; i++) ell(c, hx - 1 + i * 4, hy - 11, 3, 3.4, '#e0262e');
    else for (let i = 0; i < 3; i++) ell(c, hx - 5 + i * 5, hy - 12, 4, 5, '#e0262e');
    c.fillStyle = '#f0b429'; c.beginPath(); c.moveTo(hx + 9, hy - 2); c.lineTo(hx + 17, hy + 1); c.lineTo(hx + 9, hy + 4); c.fill();
    if (!monal) ell(c, hx + 8, hy + 8, hen ? 2 : 3, hen ? 2.6 : 4, '#e0262e');
    eye(c, hx + 3, hy - 3, 2.4, blink); cheek(c, hx + 1, hy + 4, 3);
    if (!isSleep) { charmOut.x = hx - 8; charmOut.y = hy + 10; charm(c, charmOut.x, charmOut.y, p.tell); }
  }

  function drawSnail(c, p, ph, anim, fIdx, charmOut) {
    const isSleep = anim === 'sleep', blink = isSleep;
    const yOff = anim === 'swim' ? -6 : anim === 'jump' ? (fIdx === 0 ? -6 : -2) : 0;
    const str = anim === 'run' ? Math.sin(ph) * 2.6 : 0;
    if (!isSleep) {
      c.beginPath(); c.moveTo(-26, yOff); c.quadraticCurveTo(-30, yOff - 9, -18, yOff - 10); c.lineTo(14 + str, yOff - 12);
      c.quadraticCurveTo(26 + str, yOff - 14, 28 + str, yOff - 4); c.quadraticCurveTo(28 + str, yOff, 20, yOff); c.closePath();
      c.fillStyle = plushFill(c, 0, yOff - 6, 26, p.c); c.fill();
      c.strokeStyle = p.c; c.lineWidth = 3.2; c.lineCap = 'round';
      for (const [bx, ex, ey] of [[20, 24, -30], [24, 32, -27]]) {
        const wb = Math.sin(ph + bx) * 1.4;
        c.beginPath(); c.moveTo(bx + str, yOff - 11); c.quadraticCurveTo(bx + str + 1, yOff - 20, ex + str + wb, yOff + ey); c.stroke();
        ell(c, ex + str + wb, yOff + ey, 3.3, 3.3, p.c); eye(c, ex + str + wb + .6, yOff + ey, 2, blink);
      }
      cheek(c, 22 + str, yOff - 6, 2.6);
    }
    const sx = isSleep ? 0 : -4, sy = (isSleep ? -18 : -24) + yOff, R = 18.5;
    ell(c, sx, sy, R, R * .95, plushFill(c, sx, sy, R, p.shell));
    plushSheen(c, sx, sy, R * .85, R * .8);
    c.strokeStyle = mix(p.shell, '#000000', .3); c.lineWidth = 2.4; c.beginPath();
    for (let k = 0; k <= 1; k += .02) { const a = -Math.PI / 2 + k * Math.PI * 3.6, rr = R * .82 * (1 - k * .85); c[k ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } c.stroke();
    if (!isSleep) { charmOut.x = -4; charmOut.y = yOff - 6; charm(c, charmOut.x, charmOut.y, p.tell); }
  }

  function drawCamel(c, p, ph, anim, fIdx, charmOut) {
    const isSleep = anim === 'sleep', isSwim = anim === 'swim', isJump = anim === 'jump';
    const blink = isSleep;
    const sw = anim === 'run' ? Math.sin(ph) * .44 : isJump ? (fIdx === 0 ? -.42 : .35) : 0;
    const L = isSleep ? 6 : 24, bob = anim === 'run' ? -Math.abs(Math.sin(ph)) * 1.8 : isSwim ? 6 : 0;
    const by = -L - 12 + bob, dark = mix(p.c, '#000000', .2), lw = 6.6;
    c.strokeStyle = p.c; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, by - 2); c.quadraticCurveTo(-30, by + 5, -29, by + 14); c.stroke(); ell(c, -29, by + 16, 2.8, 3.8, '#6a4a2a');
    if (!isSleep && !isSwim) { leg(c, -13, by + 6, L, lw * .9, dark, -sw); leg(c, 15, by + 6, L, lw * .9, dark, sw); }
    ell(c, 0, by, 26, 13.5, plushFill(c, 0, by, 26, p.c));
    for (const hx of [-10, 8.5]) { ell(c, hx, by - 13, 9.5, 10.5, plushFill(c, hx, by - 13, 9.5, p.c)); ell(c, hx - 1, by - 21.5, 6.5, 3.8, '#9a7244'); }
    ell(c, 3, by + 5.5, 17, 5.5, mix(p.c2, p.c, .3));
    seam(c, [-22, by + 2, 0, by - 4, 22, by + 2]);
    if (!isSleep && !isSwim) { leg(c, -17, by + 8, L, lw, p.c, sw); leg(c, 11, by + 8, L, lw, p.c, -sw); }
    const nx = 20, ny = by - 4, hx = 37, hy = by - (isSleep ? 20 : 31) + bob * .4;
    c.strokeStyle = p.c; c.lineWidth = 10.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(nx, ny); c.bezierCurveTo(nx + 13, ny - 2, hx - 12, hy + 18, hx - 3, hy + 4); c.stroke();
    ell(c, hx - 5.5, hy - 5.5, 2.8, 4.8, mix(p.c, '#000000', .15), -.3);
    ell(c, hx, hy, 10.5, 8.2, plushFill(c, hx, hy, 10.5, p.c));
    ell(c, hx + 8.2, hy + 2.8, 6.5, 5.5, p.c2);
    ell(c, hx - 3.5, hy - 6.8, 5.5, 2.8, '#9a7244');
    eye(c, hx + 2.8, hy - 1.8, 2.4, blink); cheek(c, hx + 3.6, hy + 3.8, 2.5);
    if (!isSleep) { charmOut.x = nx + 2; charmOut.y = ny + 8; charm(c, charmOut.x, charmOut.y, p.tell); }
  }

  function drawElephant(c, p, ph, anim, fIdx, charmOut) {
    const isSleep = anim === 'sleep', isSwim = anim === 'swim', isJump = anim === 'jump';
    const blink = isSleep;
    const sw = anim === 'run' ? Math.sin(ph) * .38 : isJump ? (fIdx === 0 ? -.38 : .32) : 0;
    const L = isSleep ? 4 : 15, bob = anim === 'run' ? -Math.abs(Math.sin(ph)) * 1.8 : isSwim ? 5 : 0;
    const by = -L - 17 + bob, dark = mix(p.c, '#000000', .2), lw = 9.5;
    c.strokeStyle = p.c; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, by - 4); c.quadraticCurveTo(-32, by + 4, -31, by + 11); c.stroke(); ell(c, -31, by + 13, 2.4, 3.2, '#4a4a52');
    if (!isSleep && !isSwim) { leg(c, -15, by + 8, L + 5, lw * .9, dark, -sw); leg(c, 13, by + 8, L + 5, lw * .9, dark, sw); }
    ell(c, 0, by, 28, 19, plushFill(c, 0, by, 28, p.c));
    plushSheen(c, 0, by, 24, 16);
    seam(c, [-24, by + 2, 0, by - 8, 22, by + 2]);
    c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(-13, by - 17); c.lineTo(9, by - 18); c.lineTo(11, by + 2); c.lineTo(-15, by + 2); c.closePath(); c.fill();
    c.fillStyle = '#ffd24a'; c.fillRect(-15, by - 1, 26, 3);
    if (!isSleep && !isSwim) { leg(c, -18, by + 9, L + 5, lw, p.c, sw); leg(c, 11, by + 9, L + 5, lw, p.c, -sw); }
    const hx = 27, hy = by - 7 + bob * .3;
    ell(c, hx - 7, hy + 2, 9.5, 12.5, mix(p.c, '#000000', .1)); ell(c, hx - 7, hy + 2, 6, 8.5, '#dca4ac');
    ell(c, hx, hy, 14.5, 13.5, plushFill(c, hx, hy, 14.5, p.c));
    const tw = isSwim ? -10 : Math.sin(ph) * 3.5;
    c.strokeStyle = p.c; c.lineWidth = 7.5; c.beginPath();
    if (isSwim) { c.moveTo(hx + 10, hy + 2); c.quadraticCurveTo(hx + 20, hy - 4, hx + 18, hy - 16); }
    else { c.moveTo(hx + 10, hy + 4); c.bezierCurveTo(hx + 17, hy + 9, hx + 18, hy + 20, hx + 14 + tw, hy + 27); }
    c.stroke();
    c.strokeStyle = '#fff6e6'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + 8, hy + 9); c.quadraticCurveTo(hx + 13, hy + 15, hx + 18, hy + 13); c.stroke();
    eye(c, hx + 5, hy - 2, 2.6, blink); cheek(c, hx + 6, hy + 6, 3);
    if (!isSleep) { charmOut.x = hx - 11; charmOut.y = hy + 13; charm(c, charmOut.x, charmOut.y, p.tell); }
  }

  function drawGaruda(c, p, ph, anim, fIdx, charmOut) {
    const isSleep = anim === 'sleep', blink = isSleep;
    const fl = anim === 'run' ? Math.sin(ph) : anim === 'jump' ? (fIdx === 0 ? .8 : -.6) : Math.sin(ph) * .3;
    const by = isSleep ? -16 : anim === 'swim' ? -22 : -30;
    if (!isSleep) {
      c.strokeStyle = '#f0b429'; c.lineWidth = 3.2; c.lineCap = 'round';
      for (const s2 of [1, -1]) { c.beginPath(); c.moveTo(-2 + s2 * 4, by + 12); c.lineTo(-2 + s2 * 4, 0); c.stroke(); }
    }
    if (!isSleep) {
      c.fillStyle = mix(p.c, '#000000', .24); c.beginPath(); c.moveTo(-4, by - 4); c.quadraticCurveTo(-22, by - 26 - fl * 9, -38, by - 18 - fl * 12); c.lineTo(-32, by - 10 - fl * 7); c.lineTo(-26, by - 2); c.closePath(); c.fill();
    }
    c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(-14, by + 4); c.lineTo(-28, by + 13); c.lineTo(-24, by + 17); c.lineTo(-10, by + 8); c.fill();
    ell(c, 0, by, 17, 14, plushFill(c, 0, by, 17, p.c));
    ell(c, 3, by + 4, 10, 8, mix(p.c2, p.c, .38));
    c.fillStyle = p.c; c.beginPath(); c.moveTo(-2, by - 6);
    if (isSleep) { c.quadraticCurveTo(-16, by - 2, -22, by + 8); c.lineTo(-6, by + 8); }
    else { c.quadraticCurveTo(-15, by - 34 - fl * 10, -35, by - 32 - fl * 13); c.lineTo(-26, by - 22 - fl * 8); c.lineTo(-32, by - 16 - fl * 7); c.lineTo(-24, by - 8); c.lineTo(-10, by + 2); }
    c.closePath(); c.fill();
    const hx = 12, hy = by - (isSleep ? 9 : 14);
    ell(c, hx, hy, 10, 9.5, plushFill(c, hx, hy, 10, '#f6eed8'));
    c.fillStyle = '#f2c24a'; c.beginPath(); c.moveTo(hx + 7, hy - 2); c.quadraticCurveTo(hx + 17, hy - 2, hx + 15.5, hy + 6.5); c.lineTo(hx + 11.5, hy + 4); c.lineTo(hx + 7, hy + 4); c.closePath(); c.fill();
    eye(c, hx + 3, hy - 2, 2.5, blink); cheek(c, hx + 2, hy + 4, 2.6);
    if (!isSleep) { charmOut.x = hx - 8; charmOut.y = hy + 11; charm(c, charmOut.x, charmOut.y, p.tell); }
  }

  function renderSpriteStrip(id, anim, frames) {
    const p = ANIMALS[id];
    const FW = 256, FH = 256, AX = 128, AY = 232, U = 2.5; // 2.5 px per unit => scale = 0.4
    const strip = document.createElement('canvas');
    strip.width = FW * frames; strip.height = FH;
    const sc = strip.getContext('2d');

    // Supersample each frame at 2x (512x512) for ultra-clean plush curves & crisp 6px #2a1712 outline
    const SS = 2, W2 = FW * SS, H2 = FH * SS;
    const bodyCv = document.createElement('canvas'); bodyCv.width = W2; bodyCv.height = H2;
    const silCv = document.createElement('canvas'); silCv.width = W2; silCv.height = H2;
    const outCv = document.createElement('canvas'); outCv.width = W2; outCv.height = H2;
    const bc = bodyCv.getContext('2d'), lc = silCv.getContext('2d'), oc = outCv.getContext('2d');

    let charmPx = [AX + 14, AY - 44];
    for (let f = 0; f < frames; f++) {
      const ph = (f / frames) * Math.PI * 2;
      const offX = (p.dx || 0) * U * SS;
      bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, W2, H2);
      bc.setTransform(U * p.s * SS, 0, 0, U * p.s * SS, AX * SS + offX, AY * SS);
      const ch = { x: 6, y: -18 };
      if (p.kind === 'snake') drawSnake(bc, p, ph, anim, f, ch);
      else if (p.kind === 'dragon') drawDragon(bc, p, ph, anim, f, false, ch);
      else if (p.kind === 'naga') drawDragon(bc, p, ph, anim, f, true, ch);
      else if (p.kind === 'rooster') drawRooster(bc, p, ph, anim, f, false, false, ch);
      else if (p.kind === 'hen') drawRooster(bc, p, ph, anim, f, true, false, ch);
      else if (p.kind === 'bird') drawRooster(bc, p, ph, anim, f, false, true, ch);
      else if (p.kind === 'snail') drawSnail(bc, p, ph, anim, f, ch);
      else if (p.kind === 'camel') drawCamel(bc, p, ph, anim, f, ch);
      else if (p.kind === 'elephant') drawElephant(bc, p, ph, anim, f, ch);
      else if (p.kind === 'garuda') drawGaruda(bc, p, ph, anim, f, ch);
      else drawQuad(bc, p, id, ph, anim, f, ch);

      if (f === 0 && anim === 'idle') {
        charmPx = [Math.round(AX + (p.dx || 0) * U + ch.x * U * p.s), Math.round(AY + ch.y * U * p.s)];
      }

      // Build #2a1712 silhouette and stamp 6px * SS = 12px radius 24-direction outline
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W2, H2);
      lc.drawImage(bodyCv, 0, 0);
      lc.globalCompositeOperation = 'source-in';
      lc.fillStyle = OUTLINE; lc.fillRect(0, 0, W2, H2);
      lc.globalCompositeOperation = 'source-over';

      oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, W2, H2);
      const R = 6 * SS;
      for (const rad of [R, R * .55]) {
        const steps = rad === R ? 24 : 12;
        for (let k = 0; k < steps; k++) {
          const a = (k / steps) * Math.PI * 2;
          oc.drawImage(silCv, Math.cos(a) * rad, Math.sin(a) * rad);
        }
      }
      oc.drawImage(bodyCv, 0, 0);
      // Draw fine whiskers crisp on top without 6px outline bloat
      if (ch.whiskers || ch.dragonWhisker) {
        oc.save(); oc.setTransform(U * p.s * SS, 0, 0, U * p.s * SS, AX * SS + offX, AY * SS); oc.lineCap = 'round';
        if (ch.whiskers) {
          const [wx, wy, wr] = ch.whiskers;
          oc.strokeStyle = '#2a1712'; oc.lineWidth = 1.15;
          oc.beginPath(); oc.moveTo(wx, wy - .4); oc.lineTo(wx + wr * .56, wy - 2.4); oc.moveTo(wx, wy + 1.6); oc.lineTo(wx + wr * .56, wy + 3.2); oc.stroke();
        }
        if (ch.dragonWhisker) {
          const [wx, wy, wv] = ch.dragonWhisker;
          oc.strokeStyle = '#2a1712'; oc.lineWidth = 2.6;
          oc.beginPath(); oc.moveTo(wx, wy); oc.bezierCurveTo(wx + 5, wy - 1.5, wx + 7, wy + 5 + wv, wx + 11, wy + 3.5); oc.stroke();
          oc.strokeStyle = '#ffd24a'; oc.lineWidth = 1.4; oc.stroke();
        }
        oc.restore();
      }
      sc.drawImage(outCv, 0, 0, W2, H2, f * FW, 0, FW, FH);
    }
    return { canvas: strip, charm: charmPx, telling: p.tell };
  }

  // ============================================================================
  // 2. SEAMLESS 3840x1080 4-LAYER PARALLAX BACKDROP GENERATOR (67 PLACES)
  // ============================================================================
  const BW = 3840, BH = 1080, BGY = 810; // 2.7x of 400-unit world height (y=300 -> y=810px)
  const SKY = {
    terraces: ['#f29e74', '#fcd0a4', '#fff4d8'], bamboo: ['#b8d8a8', '#dff0cc', '#f9f6e2'], river: ['#8ec4d8', '#cde6ea', '#ffedd2'],
    peaks: ['#cbb4dc', '#ead6e8', '#ffead8'], wall: ['#a6c2e6', '#d6e4f4', '#fceee9'], palace: ['#ef843e', '#f9c270', '#ffecb2'],
    vnTerraces: ['#f0ab78', '#fbd6aa', '#fff5dc'], vnVillage: ['#b2d8c6', '#dcf0e0', '#fcf8e2'], vnRiver: ['#96cece', '#cceae4', '#fff2d6'],
    vnHaGiang: ['#bccce4', '#e0e6f0', '#ffece4'], vnHoiAn: ['#ee865e', '#f8be86', '#ffe6b8'], vnHue: ['#ee9c50', '#f8ca82', '#ffedc0'],
    jpFuji: ['#eeb488', '#fadab8', '#fff6e0'], jpBamboo: ['#b8dcac', '#def0ce', '#f8f8e4'], jpRiver: ['#a2cce0', '#d2e8f0', '#fff2e0'],
    jpAlps: ['#b6caec', '#dce6f6', '#fef0e8'], jpShirakawa: ['#b0c6e4', '#d8e4f2', '#faeee9'], jpHall: ['#f29e54', '#fad08c', '#fff0c6'],
    koJeju: ['#90c8e2', '#c8e6f0', '#fff4e0'], koBamboo: ['#b4d8ae', '#dcf0d2', '#f8f8e4'], koHan: ['#9ecae2', '#cee6f0', '#fff0e0'],
    koSeorak: ['#bec6e6', '#e0e0f0', '#ffece0'], koHanok: ['#eea478', '#f8d0ae', '#fff2da'], koPalace: ['#f09c54', '#f8cc8a', '#ffeecc'],
    kzSteppe: ['#f29876', '#f9c698', '#ffecbe'], kzCharyn: ['#a2c8e6', '#d2e6f4', '#fff0e0'], kzIli: ['#92c4e0', '#c8e2ee', '#fff2d8'],
    kzTianshan: ['#a8c2ea', '#d6e4f6', '#f8eeee'], kzAul: ['#92c8ea', '#cae6f4', '#f8f6e0'], kzRidge: ['#e67868', '#f6b27e', '#ffdea0'],
    thPlains: ['#f4a068', '#fad09c', '#fff2d2'], thTeak: ['#bed69e', '#e2eed0', '#faf4dc'], thRiver: ['#92cae2', '#cae6ee', '#fff2d6'],
    thDoi: ['#b6cce4', '#dce8f2', '#f8f2e6'], thSukhothai: ['#f29268', '#f8c49a', '#ffecbe'], thHall: ['#f29a4e', '#faca82', '#ffeeaa'],
    lnFields: ['#f0a878', '#f8d4aa', '#fff4d8'], lnMekong: ['#9ec8dc', '#cee4ec', '#fff2dc'], lnSuthep: ['#b2cce2', '#d8e8f2', '#faf2e4'], lnCity: ['#f09068', '#f8c29a', '#ffeac4'],
    boBarley: ['#74b6ea', '#b8dcf4', '#fef4e0'], boRhodo: ['#b6d2ae', '#dcead4', '#faf4e4'], boRiver: ['#7eb8ea', '#bedcf4', '#fcf2e0'],
    boPeaks: ['#86b2ea', '#c4daf6', '#f6f2f6'], boVillage: ['#84beec', '#c2e0f6', '#fdf4e4'], boPalace: ['#f2a05e', '#f8ce94', '#fff0cc'],
    mnSteppe: ['#f29878', '#f8c89c', '#ffeed0'], mnGobi: ['#92c4ea', '#c8e2f4', '#fff2dc'], mnOrkhon: ['#92c8ea', '#cae6f4', '#f8f6e0'],
    mnAltai: ['#a8c2ea', '#d6e4f6', '#f8eeee'], mnCamp: ['#92c8ea', '#cae6f4', '#f8f6e0'], mnHill: ['#e67868', '#f6b27e', '#ffdea0'],
    tmTerraces: ['#86beec', '#c4e0f6', '#fef4e0'], tmRiver: ['#94c4e6', '#cce4f2', '#faf2e4'], tmPeaks: ['#88b4ea', '#c6dcf6', '#f8f2ee'],
    tmVillage: ['#94c0e6', '#cce0f2', '#fcf2e4'], tmHall: ['#1b1e48', '#48386e', '#e68658'],
    bdLumbini: ['#92c8ea', '#cae6f4', '#fcf6e0'], bdSal: ['#b6d8a2', '#dceecc', '#faf6e4'], bdGanga: ['#f2a478', '#f8d0a4', '#fff2d6'],
    bdVulture: ['#b6c8e4', '#dce4f0', '#fcf2e4'], bdBodhgaya: ['#f2b078', '#f8d6a8', '#fff4dc'], bdKushi: ['#f4b06e', '#fad89e', '#fff6dc'],
    daiFields: ['#94cee4', '#cae8f2', '#fcf8e0'], daiForest: ['#a4d29e', '#d2eac8', '#f6f8e4'], daiTea: ['#b2d2ce', '#daece8', '#f8f6ec'], daiVillage: ['#f2a478', '#f8d0a6', '#fff2d8']
  };

  // Seamless periodic helpers (period = BW = 3840), rendered on a padded canvas [-PAD .. BW+PAD]
  const TAU = Math.PI * 2, BPAD = 820;
  function pWave(x, seed, sharp) {
    const u = (x / BW) * TAU;
    let y = Math.sin(u * 2 + seed) * .46 + Math.sin(u * 5 + seed * 1.9) * .28 + Math.sin(u * 11 + seed * 3.1) * .17 + Math.sin(u * 19 + seed * 4.7) * .09;
    if (sharp) y = Math.pow(Math.abs(y), .62) * Math.sign(y) * 1.18;
    return y * .5 + .5;
  }
  function wrapDraw(x, _pad, fn) {
    const bx = ((x % BW) + BW) % BW;
    for (const copy of [-BW, 0, BW]) {
      const wx = bx + copy;
      if (wx >= -BPAD - 700 && wx <= BW + BPAD + 700) fn(wx);
    }
  }
  function tileRepeat(count, jitter, pad, fn) {
    const step = BW / count;
    for (let i = 0; i < count; i++) {
      const x = (i * step + hash(i * 13 + count) * step * jitter) % BW;
      wrapDraw(x, pad, wx => fn(wx, i));
    }
  }
  function pRidge(c, base, amp, colTop, colBot, seed, sharp, rim, snowLine) {
    const pts = [];
    for (let x = -BPAD; x <= BW + BPAD; x += 12) pts.push([x, base - amp * pWave(x, seed, sharp)]);
    const g = c.createLinearGradient(0, base - amp, 0, BGY + 60);
    g.addColorStop(0, colTop); g.addColorStop(1, colBot || mix(colTop, '#ffffff', .35));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(-BPAD, BH);
    for (const [x, y] of pts) c.lineTo(x, y);
    c.lineTo(BW + BPAD, BH); c.closePath(); c.fill();

    // Smooth contiguous leeward mountain facet shading (zero vertical barcode stripes!)
    c.save();
    const sg = c.createLinearGradient(0, base - amp, 0, BGY + 30);
    sg.addColorStop(0, 'rgba(32,22,52,0.13)'); sg.addColorStop(1, 'rgba(32,22,52,0.01)');
    c.fillStyle = sg;
    let sIdx = -1;
    for (let i = 0; i < pts.length; i++) {
      const goingDown = i < pts.length - 1 && pts[i + 1][1] > pts[i][1] + .15;
      if (goingDown && sIdx < 0) sIdx = i;
      else if (!goingDown && sIdx >= 0) {
        if (i - sIdx >= 2) {
          c.beginPath(); c.moveTo(pts[sIdx][0], pts[sIdx][1]);
          for (let j = sIdx + 1; j <= i; j++) c.lineTo(pts[j][0], pts[j][1]);
          c.lineTo(pts[i][0] + 36, BGY + 40);
          c.quadraticCurveTo((pts[sIdx][0] + pts[i][0]) * .5, (pts[sIdx][1] + BGY) * .54, pts[sIdx][0] - 18, BGY + 40);
          c.closePath(); c.fill();
        }
        sIdx = -1;
      }
    }
    c.restore();

    if (snowLine) {
      c.save(); c.fillStyle = snowLine;
      c.beginPath();
      for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      for (let i = pts.length - 1; i >= 0; i--) { const [x, y] = pts[i]; c.lineTo(x, y + 14 + 10 * Math.sin((x / BW) * TAU * 17 + seed)); }
      c.closePath(); c.fill(); c.restore();
    }
    if (rim) {
      c.save(); c.strokeStyle = rim; c.lineWidth = 3.8; c.lineJoin = 'round';
      c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y + 1.5) : c.moveTo(x, y + 1.5)); c.stroke();
      c.restore();
    }
    return x => base - amp * pWave(x, seed, sharp);
  }

  function mist(c, y, h, col) {
    const g = c.createLinearGradient(0, y - h, 0, y + h);
    g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, .72)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(-BPAD, y - h, BW + BPAD * 2, h * 2);
  }

  function posterCloud(c, x, y, w, col, hi) {
    wrapDraw(x, w + 40, wx => {
      const bumps = Math.max(4, Math.round(w / 68)), r = w / bumps / 1.55;
      c.fillStyle = col; c.beginPath(); c.moveTo(wx, y);
      for (let i = 0; i < bumps; i++) {
        const cx = wx + r * .8 + i * (w - r * 1.6) / (bumps - 1);
        c.arc(cx, y - r * .28 - (i % 2 ? r * .38 : 0), r, Math.PI, 0);
      }
      c.lineTo(wx + w, y); c.closePath(); c.fill();
      if (hi) { c.fillStyle = hi; ell(c, wx + w * .42, y - r * 1.05, w * .3, r * .42); }
    });
  }

  function cloudSea(c, y, r, col, hi) {
    const count = Math.round(BW / (r * 1.55));
    const step = BW / count;
    const extra = Math.ceil(BPAD / step) + 2;
    c.fillStyle = col; c.beginPath(); c.moveTo(-BPAD - r * 2, BH); c.lineTo(-BPAD - r * 2, y);
    for (let i = -extra; i <= count + extra; i++) {
      const ii = ((i % count) + count) % count;
      const cx = i * step + step * .5;
      c.arc(cx, y - hash(ii * 7) * r * .45, r * (.82 + hash(ii * 11 + 3) * .38), Math.PI, 0);
    }
    c.lineTo(BW + BPAD + r * 2, BH); c.closePath(); c.fill();
    if (hi) { c.strokeStyle = hi; c.lineWidth = 3; c.stroke(); }
  }

  // Architectural & botanical vector illustration primitives (scaled for 1080p)
  function karstPeak(c, x, base, w, h, col, shade, rim) {
    const g = c.createLinearGradient(0, base - h, 0, base + 120);
    g.addColorStop(0, col); g.addColorStop(1, mix(col, '#ffffff', .35));
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, base + 180);
    c.bezierCurveTo(x - w * .52, base - h * .45, x - w * .32, base - h, x, base - h);
    c.bezierCurveTo(x + w * .3, base - h, x + w * .52, base - h * .5, x + w / 2, base + 180); c.closePath(); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(x - w / 2, base + 180);
    c.bezierCurveTo(x - w * .52, base - h * .45, x - w * .32, base - h, x, base - h);
    c.bezierCurveTo(x - w * .15, base - h * .6, x - w * .1, base - h * .2, x - w * .04, base + 180); c.closePath(); c.fill();
    if (rim) { c.strokeStyle = rim; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x - w * .02, base - h + 2); c.bezierCurveTo(x + w * .28, base - h + 2, x + w * .45, base - h * .55, x + w * .49, base - h * .18); c.stroke(); }
  }

  function alpinePeak(c, x, base, w, h, rock, shade, snow) {
    c.fillStyle = rock; c.beginPath();
    c.moveTo(x - w / 2, base + 120); c.lineTo(x - w * .2, base - h * .62); c.lineTo(x - w * .09, base - h * .72);
    c.lineTo(x, base - h); c.lineTo(x + w * .13, base - h * .75); c.lineTo(x + w * .24, base - h * .56); c.lineTo(x + w / 2, base + 120);
    c.closePath(); c.fill();
    c.fillStyle = shade; c.beginPath();
    c.moveTo(x - w / 2, base + 120); c.lineTo(x - w * .2, base - h * .62); c.lineTo(x - w * .09, base - h * .72);
    c.lineTo(x, base - h); c.lineTo(x - w * .04, base - h * .34); c.lineTo(x - w * .12, base + 120); c.closePath(); c.fill();
    c.fillStyle = snow; c.beginPath();
    c.moveTo(x - w * .15, base - h * .65); c.lineTo(x - w * .09, base - h * .72); c.lineTo(x, base - h);
    c.lineTo(x + w * .13, base - h * .75); c.lineTo(x + w * .18, base - h * .66);
    c.lineTo(x + w * .08, base - h * .63); c.lineTo(x + w * .02, base - h * .7); c.lineTo(x - w * .04, base - h * .58); c.closePath(); c.fill();
  }

  function cnRoof(c, x, y, w, h, col, ridgeCol) {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x - w * .09, y - h * .12); c.quadraticCurveTo(x + w * .1, y + h * .04, x + w * .2, y - h * .58);
    c.lineTo(x + w * .8, y - h * .58); c.quadraticCurveTo(x + w * .9, y + h * .04, x + w * 1.09, y - h * .12);
    c.lineTo(x + w, y + h * .14); c.lineTo(x, y + h * .14); c.closePath(); c.fill();
    if (ridgeCol) { c.fillStyle = ridgeCol; c.fillRect(x + w * .19, y - h * .63, w * .62, h * .08); }
  }

  function pagoda2(c, x, base, s, roofCol, wallCol, tiers = 5) {
    let y = base, w = 108 * s;
    for (let i = 0; i < tiers; i++) {
      const h = (i ? 32 : 42) * s;
      c.fillStyle = wallCol; c.fillRect(x - w * .32, y - h, w * .64, h + 3);
      c.fillStyle = 'rgba(255,225,150,0.65)'; c.fillRect(x - w * .08, y - h * .7, w * .16, h * .45);
      cnRoof(c, x - w / 2, y - h - 4 * s, w, 22 * s, roofCol, mix(roofCol, '#ffd878', .35));
      y -= h + 13 * s; w *= .84;
    }
    c.strokeStyle = roofCol; c.lineWidth = 4.5 * s; c.beginPath(); c.moveTo(x, y + 8 * s); c.lineTo(x, y - 34 * s); c.stroke();
    ell(c, x, y - 12 * s, 6 * s, 6 * s, '#ffd24a');
  }

  function grandHall(c, x, base, w, h, roofCol, wallCol, litCol) {
    c.fillStyle = mix(wallCol, '#ffffff', .35); c.fillRect(x + w * .05, base - 10, w * .9, 14);
    c.fillStyle = wallCol; c.fillRect(x + w * .1, base - h, w * .8, h);
    const n = Math.max(3, Math.round(w / 72));
    for (let i = 0; i < n; i++) {
      const wx = x + w * .16 + i * (w * .68) / n;
      c.fillStyle = litCol; c.fillRect(wx + 6, base - h * .74, w * .68 / n - 14, h * .5);
    }
    cnRoof(c, x, base - h - 4, w, Math.max(26, h * .48), roofCol, mix(roofCol, '#fff0b0', .35));
  }

  // Bell-shaped chedi (stupa) of Thailand and Lanna: square base, bell, ringed spire.
  function chedi(c, x, base, s, col, shade, gold) {
    c.fillStyle = shade; c.fillRect(x - 56 * s, base - 14 * s, 112 * s, 14 * s); c.fillRect(x - 46 * s, base - 28 * s, 92 * s, 14 * s);
    c.fillStyle = col; c.fillRect(x - 38 * s, base - 42 * s, 76 * s, 14 * s);
    c.beginPath(); c.moveTo(x - 34 * s, base - 42 * s); c.bezierCurveTo(x - 26 * s, base - 62 * s, x - 27 * s, base - 92 * s, x - 12 * s, base - 98 * s);
    c.lineTo(x + 12 * s, base - 98 * s); c.bezierCurveTo(x + 27 * s, base - 92 * s, x + 26 * s, base - 62 * s, x + 34 * s, base - 42 * s); c.closePath(); c.fill();
    c.fillStyle = 'rgba(50,30,50,0.10)'; c.beginPath(); c.moveTo(x + 6 * s, base - 98 * s); c.lineTo(x + 12 * s, base - 98 * s); c.bezierCurveTo(x + 27 * s, base - 92 * s, x + 26 * s, base - 62 * s, x + 34 * s, base - 42 * s); c.lineTo(x + 12 * s, base - 42 * s); c.closePath(); c.fill();
    c.fillStyle = shade; c.fillRect(x - 11 * s, base - 108 * s, 22 * s, 10 * s);
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - 10 * s, base - 108 * s); c.lineTo(x, base - 178 * s); c.lineTo(x + 10 * s, base - 108 * s); c.closePath(); c.fill();
    c.strokeStyle = shade; c.lineWidth = 2 * s; for (let k = 0; k < 4; k++) { const w = 8.4 - k * 1.7, y = base - (116 + k * 11) * s; c.beginPath(); c.moveTo(x - w * s, y); c.lineTo(x + w * s, y); c.stroke(); }
  }
  // Sukhothai's lotus-bud chedi: stepped base, slim tower, closed lotus bud on top.
  function lotusBud(c, x, base, s, col, shade) {
    c.fillStyle = shade; c.fillRect(x - 46 * s, base - 16 * s, 92 * s, 16 * s); c.fillRect(x - 36 * s, base - 32 * s, 72 * s, 16 * s);
    c.fillStyle = col; c.fillRect(x - 26 * s, base - 46 * s, 52 * s, 14 * s); c.fillRect(x - 17 * s, base - 100 * s, 34 * s, 54 * s);
    c.beginPath(); c.moveTo(x - 13 * s, base - 100 * s); c.bezierCurveTo(x - 26 * s, base - 122 * s, x - 12 * s, base - 140 * s, x, base - 172 * s); c.bezierCurveTo(x + 12 * s, base - 140 * s, x + 26 * s, base - 122 * s, x + 13 * s, base - 100 * s); c.closePath(); c.fill();
  }
  // Ayutthaya prang: a rounded, corn-cob shaped tower.
  function prang(c, x, base, s, col, shade) {
    c.fillStyle = shade; c.fillRect(x - 48 * s, base - 16 * s, 96 * s, 16 * s); c.fillRect(x - 36 * s, base - 34 * s, 72 * s, 18 * s);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 28 * s, base - 34 * s); c.bezierCurveTo(x - 30 * s, base - 110 * s, x - 20 * s, base - 160 * s, x, base - 176 * s); c.bezierCurveTo(x + 20 * s, base - 160 * s, x + 30 * s, base - 110 * s, x + 28 * s, base - 34 * s); c.closePath(); c.fill();
    c.strokeStyle = shade; c.lineWidth = 2.4 * s; for (let k = 0; k < 5; k++) { const y = base - (58 + k * 21) * s, w = 27 - k * k * .8; c.beginPath(); c.moveTo(x - w * s, y); c.lineTo(x + w * s, y); c.stroke(); }
    c.beginPath(); c.moveTo(x, base - 176 * s); c.lineTo(x, base - 192 * s); c.stroke();
  }
  // Thai and Lanna hall: steep straight gables in tiers.
  function thaiHall(c, x, base, w, h, roofCol, wallCol, trim) {
    c.fillStyle = wallCol; c.fillRect(x - w * .38, base - h * .5, w * .76, h * .5);
    c.fillStyle = '#ffe4a0'; for (let k = -2; k <= 2; k++) c.fillRect(x + k * w * .14 - w * .025, base - h * .38, w * .05, h * .28);
    for (const [hw, y, rh] of [[.54, .46, .5], [.38, .74, .5], [.22, 1.02, .5]]) {
      c.fillStyle = roofCol; c.beginPath(); c.moveTo(x - w * hw, base - h * y); c.lineTo(x - w * hw * .62, base - h * (y + rh * .7)); c.lineTo(x + w * hw * .62, base - h * (y + rh * .7)); c.lineTo(x + w * hw, base - h * y); c.closePath(); c.fill();
      c.strokeStyle = trim; c.lineWidth = 3; c.stroke();
    }
  }
  // House on stilts with a broad, steep roof (Dai, Lanna and central Thai countryside).
  function stiltHouse(c, x, base, s, roofCol, wallCol) {
    c.fillStyle = roofCol; for (const dx of [-34, -12, 10, 31]) c.fillRect(x + dx * s, base - 24 * s, 4 * s, 24 * s);
    c.fillStyle = wallCol; c.fillRect(x - 38 * s, base - 46 * s, 76 * s, 23 * s);
    c.fillStyle = '#ffe09c'; c.fillRect(x - 24 * s, base - 41 * s, 11 * s, 12 * s); c.fillRect(x + 12 * s, base - 41 * s, 11 * s, 12 * s);
    c.fillStyle = roofCol; c.beginPath(); c.moveTo(x - 54 * s, base - 42 * s); c.lineTo(x - 22 * s, base - 84 * s); c.lineTo(x + 22 * s, base - 84 * s); c.lineTo(x + 54 * s, base - 42 * s); c.closePath(); c.fill();
  }
  // Tibetan palace or gompa: inward-leaning white and red walls, small dark windows, low gilded roof.
  function tibHall(c, x, base, w, h, white, red, gold) {
    c.fillStyle = white; c.beginPath(); c.moveTo(x - w * .5, base); c.lineTo(x - w * .45, base - h * .7); c.lineTo(x + w * .45, base - h * .7); c.lineTo(x + w * .5, base); c.closePath(); c.fill();
    c.fillStyle = red; c.beginPath(); c.moveTo(x - w * .24, base); c.lineTo(x - w * .21, base - h); c.lineTo(x + w * .21, base - h); c.lineTo(x + w * .24, base); c.closePath(); c.fill(); c.fillRect(x - w * .455, base - h * .74, w * .91, h * .09);
    c.fillStyle = 'rgba(60,40,40,0.55)'; for (const k of [-.36, -.29, .29, .36]) for (const y of [.52, .28]) c.fillRect(x + k * w - w * .014, base - h * y, w * .028, h * .13);
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - w * .25, base - h); c.lineTo(x - w * .13, base - h * 1.2); c.lineTo(x + w * .13, base - h * 1.2); c.lineTo(x + w * .25, base - h); c.closePath(); c.fill();
  }
  // North Indian riverside temple: a curved shikhara tower beside a low hall.
  function shikhara(c, x, base, s, col, shade) {
    c.fillStyle = shade; c.fillRect(x - 40 * s, base - 30 * s, 92 * s, 30 * s);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 26 * s, base - 28 * s); c.bezierCurveTo(x - 26 * s, base - 74 * s, x - 14 * s, base - 104 * s, x, base - 116 * s); c.bezierCurveTo(x + 14 * s, base - 104 * s, x + 26 * s, base - 74 * s, x + 26 * s, base - 28 * s); c.closePath(); c.fill();
    c.fillStyle = shade; c.fillRect(x - 9 * s, base - 118 * s, 18 * s, 6 * s); c.fillRect(x - 1.5 * s, base - 134 * s, 3 * s, 18 * s);
  }

  function drawLanternGarland(c, y, sag, count, scale, multiColor) {
    const step = BW / count;
    const extra = Math.ceil(BPAD / step) + 1;
    const cols = ['#e83838', '#f4b828', '#9852d8', '#2c9cd8', '#ea68a6', '#3cb86e'];
    for (let i = -extra; i < count + extra; i++) {
      const ii = ((i % count) + count) % count;
      const x0 = i * step, x1 = x0 + step;
      c.strokeStyle = 'rgba(85,45,25,0.48)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + step / 2, y + sag * 2, x1, y); c.stroke();
      for (const [idx, f] of [[0, .2], [1, .5], [2, .8]]) {
        const lx = x0 + step * f, ly = (1 - f) * (1 - f) * y + 2 * (1 - f) * f * (y + sag * 2) + f * f * y;
        const s = scale * (f === .5 ? 1.15 : .92);
        const col = multiColor ? cols[(ii * 3 + idx) % 6] : '#e42828';
        const g = c.createRadialGradient(lx, ly + 22 * s, 3, lx, ly + 22 * s, 68 * s);
        g.addColorStop(0, rgba(multiColor ? col : '#ffb85c', .42)); g.addColorStop(1, rgba(col, 0));
        c.fillStyle = g; c.beginPath(); c.arc(lx, ly + 22 * s, 68 * s, 0, TAU); c.fill();
        ell(c, lx, ly + 22 * s, 22 * s, 18 * s, col);
        ell(c, lx - 5 * s, ly + 18 * s, 8 * s, 10 * s, mix(col, '#fff0b8', .45));
        c.fillStyle = '#f4b630'; c.fillRect(lx - 9 * s, ly + 2 * s, 18 * s, 4.5 * s); c.fillRect(lx - 9 * s, ly + 38 * s, 18 * s, 4.5 * s);
        c.strokeStyle = '#f4b630'; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(lx, ly + 42 * s); c.lineTo(lx, ly + 60 * s); c.stroke();
      }
    }
  }

  function prayerFlagSpan(c, x0, y0, x1, y1, sag) {
    const LUNGTA = ['#2c6ed8', '#ffffff', '#da2c2e', '#32a44e', '#f4c61c'];
    c.strokeStyle = 'rgba(80,60,40,0.55)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); c.stroke();
    const n = Math.max(5, Math.floor(Math.abs(x1 - x0) / 28));
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const x = (1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (x0 + x1) / 2 + k * k * x1;
      const y = (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * ((y0 + y1) / 2 + sag) + k * k * y1;
      c.fillStyle = LUNGTA[i % 5]; c.fillRect(x - 9, y, 18, 22);
    }
  }

  // Classify each of the 67 backdrops with rich custom landmark recipes
  function renderBackdrop(id) {
    const pal = SKY[id] || SKY.terraces;
    const H = (col, d) => mix(col, pal[2], d);
    const mkWork = () => { const cv = document.createElement('canvas'); cv.width = BW + BPAD * 2; cv.height = BH; const ctx = cv.getContext('2d'); ctx.translate(BPAD, 0); return [cv, ctx]; };
    const [skyW, sky] = mkWork(), [farW, far] = mkWork(), [midW, mid] = mkWork(), [nearW, near] = mkWork();
    const fillBand = (c, y, h, style) => { c.fillStyle = style; c.fillRect(-BPAD, y, BW + BPAD * 2, h); };

    // ---- LAYER 1: SKY (opaque, pf = 0) ----
    const sg = sky.createLinearGradient(0, 0, 0, BGY + 80);
    sg.addColorStop(0, pal[0]); sg.addColorStop(.52, pal[1]); sg.addColorStop(1, pal[2]);
    fillBand(sky, 0, BH, sg);

    const isNight = id === 'tmHall';
    const isDawn = id === 'kzSteppe' || id === 'kzRidge' || id === 'mnSteppe' || id === 'mnHill';
    const isPalace = /palace|Hall|Hue|Kushi|Ridge|Hill/i.test(id);

    if (isNight) {
      for (let i = 0; i < 180; i++) {
        const sx = hash(i * 7 + 1) * BW, sy = hash(i * 11 + 3) * 520, sr = 1.4 + hash(i * 5) * 2.4;
        wrapDraw(sx, 20, wx => { sky.fillStyle = `rgba(255,248,220,${0.35 + hash(i * 3) * 0.6})`; sky.beginPath(); sky.arc(wx, sy, sr, 0, TAU); sky.fill(); });
      }
      wrapDraw(BW * .24, 300, wx => {
        const mg = sky.createRadialGradient(wx, 190, 20, wx, 190, 210);
        mg.addColorStop(0, 'rgba(255,246,210,0.65)'); mg.addColorStop(1, 'rgba(255,246,210,0)');
        sky.fillStyle = mg; sky.beginPath(); sky.arc(wx, 190, 210, 0, TAU); sky.fill();
        ell(sky, wx, 190, 44, 44, '#fff8dc');
      });
    } else {
      const sx0 = isDawn ? BW * .76 : isPalace ? BW * .62 : BW * .72;
      const sy = isDawn ? 635 : isPalace ? 360 : 285;
      const sr = isDawn ? 128 : isPalace ? 98 : 72;
      wrapDraw(sx0, 680, sx => {
        for (const [rm, al] of [[4.8, .32], [2.6, .48], [1.4, .65]]) {
          const cg = sky.createRadialGradient(sx, sy, sr * .4, sx, sy, sr * rm);
          cg.addColorStop(0, `rgba(255,242,200,${al})`); cg.addColorStop(1, 'rgba(255,242,200,0)');
          sky.fillStyle = cg; sky.beginPath(); sky.arc(sx, sy, sr * rm, 0, TAU); sky.fill();
        }
        ell(sky, sx, sy, sr, sr, '#fff9e6');
      });
      // Soft diagonal sunbeams (wrapped seamlessly across tile)
      sky.save(); sky.fillStyle = 'rgba(255,250,228,0.11)';
      for (const [bx0, bw] of [[BW * .14, 130], [BW * .36, 95], [BW * .58, 155], [BW * .82, 105]]) {
        wrapDraw(bx0, 500, bx => {
          sky.beginPath(); sky.moveTo(bx, 0); sky.lineTo(bx + bw, 0); sky.lineTo(bx + bw - 380, BGY); sky.lineTo(bx - 380, BGY); sky.closePath(); sky.fill();
        });
      }
      sky.restore();
    }
    tileRepeat(7, .35, 520, (x, i) => posterCloud(sky, x, 190 + (i % 3) * 88, 310 + (i % 2) * 110, rgba(mix(pal[2], '#ffffff', .65), isNight ? .16 : .62), rgba('#ffffff', isNight ? .1 : .5)));
    if (id === 'palace' || id === 'vnHue') {
      // Festive golden-hour fireworks rays
      for (const [fx, fy, fr, col] of [[BW * .22, 190, 95, '#fff8e0'], [BW * .48, 145, 115, '#ffe08a'], [BW * .82, 205, 88, '#ffb088']]) {
        sky.save(); sky.strokeStyle = col; sky.lineWidth = 3.5; sky.lineCap = 'round'; sky.globalAlpha = .65;
        for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; sky.beginPath(); sky.moveTo(fx + Math.cos(a) * fr * .45, fy + Math.sin(a) * fr * .45); sky.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); sky.stroke(); }
        sky.restore();
      }
    }

    // ---- LAYER 2: FAR (pf = 0.05) ----
    const seed = [...id].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7) % 997;
    if (/River|Han$|Ili|Mekong|Orkhon|Ganga/.test(id) || id === 'river') {
      if (id === 'river' || id === 'vnRiver') {
        tileRepeat(28, .4, 340, (x, i) => karstPeak(far, x, 620, 180 + hash(i) * 110, 270 + hash(i + 2) * 170, H('#8eaec2', .5), H('#7898ae', .5), H('#eef8fc', .25)));
      } else if (id === 'kzIli' || id === 'boRiver') {
        tileRepeat(22, .35, 520, (x, i) => alpinePeak(far, x, 615, 420 + hash(i) * 150, 210 + hash(i + 1) * 120, H('#8a9ac0', .48), H('#7282a8', .48), H('#ffffff', .2)));
      } else {
        { const k = /^(thRiver|bdGanga)$/.test(id) ? .3 : 1; pRidge(far, 580 + (1 - k) * 80, 230 * k, H('#7f9ab4', .48), H('#a8c2d4', .62), seed, id === 'koHan', H('#eef6fc', .3)); }
      }
      mist(far, 620, 55, pal[2]);
    } else if (/Peaks|Alps|Seorak|HaGiang|Tianshan|Altai|Doi|Suthep|Vulture/.test(id) || id === 'peaks') {
      if (id === 'peaks' || id === 'koSeorak') {
        tileRepeat(32, .35, 260, (x, i) => karstPeak(far, x, 600, 110 + hash(i) * 70, 310 + hash(i + 3) * 190, H('#9c90b6', .46), H('#8478a0', .46), H('#f2eaf8', .25)));
      } else if (id === 'vnHaGiang') { // Dong Van karst: steep grey-green limestone cones, never snow
        tileRepeat(26, .35, 340, (x, i) => karstPeak(far, x, 620, 210 + hash(i) * 130, 230 + hash(i + 3) * 170, H('#7f93a0', .46), H('#6b7f8e', .46), H('#eef4f2', .25)));
      } else if (id === 'thDoi' || id === 'lnSuthep') { // forested northern Thai mountains, never snow
        pRidge(far, 560, 230, H('#7f98b0', .5), H('#a8bfca', .6), seed, false, H('#eef4f4', .3));
        pRidge(far, 625, 170, H('#6c9484', .42), H('#a2c0ae', .55), seed + 5, false, H('#e6f0dc', .3));
      } else if (id === 'bdVulture') { // the dry, rocky hills of Rajgir
        pRidge(far, 580, 170, H('#a08c94', .5), H('#c8b4b0', .6), seed, false, H('#f8e8d8', .3));
        pRidge(far, 635, 130, H('#94906e', .42), H('#c0b894', .55), seed + 5, true, H('#f4e6c4', .3));
      } else {
        tileRepeat(22, .3, 560, (x, i) => alpinePeak(far, x, 600, 460 + hash(i) * 160, 290 + hash(i + 2) * 150, H('#8292b4', .4), H('#68789c', .4), '#ffffff'));
        if (id === 'tmPeaks') wrapDraw(BW * .58, 420, wx => { // Machhapuchhre double fishtail summit
          far.fillStyle = H('#7080a4', .28); far.beginPath(); far.moveTo(wx - 320, 650); far.lineTo(wx - 28, 175); far.lineTo(wx + 10, 230); far.lineTo(wx + 44, 155); far.lineTo(wx + 320, 650); far.closePath(); far.fill();
          far.fillStyle = '#ffffff'; far.beginPath(); far.moveTo(wx - 96, 315); far.lineTo(wx - 28, 175); far.lineTo(wx + 10, 230); far.lineTo(wx + 44, 155); far.lineTo(wx + 120, 325); far.lineTo(wx + 35, 285); far.lineTo(wx - 15, 325); far.closePath(); far.fill();
        });
        if (id === 'boPeaks') wrapDraw(BW * .6, 520, wx => alpinePeak(far, wx, 595, 760, 460, H('#7c88aa', .26), H('#606c90', .26), '#ffffff'));
      }
      if (id === 'bdVulture' || id === 'vnHaGiang') mist(far, 645, 50, pal[2]); else cloudSea(far, 645, 62, 'rgba(255,255,255,0.9)', 'rgba(255,248,238,0.6)');
    } else if (id === 'jpFuji') {
      pRidge(far, 645, 115, H('#889eb8', .54), H('#b8cadc', .68), seed, false);
      // One majestic solitary Mount Fuji per 3840px tile with graceful concave slopes & sunlit snow cap
      wrapDraw(BW * .54, 780, wx => {
        const fg = far.createLinearGradient(0, 180, 0, 680);
        fg.addColorStop(0, H('#5c709e', .32)); fg.addColorStop(1, H('#8ea2c4', .52));
        far.fillStyle = fg; far.beginPath();
        far.moveTo(wx - 720, 685); far.quadraticCurveTo(wx - 220, 420, wx - 74, 195); far.lineTo(wx + 74, 195); far.quadraticCurveTo(wx + 220, 420, wx + 720, 685); far.closePath(); far.fill();
        // Eastern slope soft shadow
        far.fillStyle = 'rgba(55,65,105,0.14)'; far.beginPath();
        far.moveTo(wx + 8, 195); far.lineTo(wx + 74, 195); far.quadraticCurveTo(wx + 220, 420, wx + 720, 685); far.lineTo(wx + 90, 685); far.closePath(); far.fill();
        // Iconic jagged snow cap
        far.fillStyle = '#ffffff'; far.beginPath();
        far.moveTo(wx - 205, 368); far.quadraticCurveTo(wx - 118, 268, wx - 74, 195); far.lineTo(wx + 74, 195); far.quadraticCurveTo(wx + 118, 268, wx + 205, 368);
        for (let i = 0; i <= 6; i++) far.lineTo(wx + 205 - i * (410 / 6), 368 + (i % 2 ? 28 : -8));
        far.closePath(); far.fill();
      });
      mist(far, 665, 45, pal[2]);
    } else if (id === 'koJeju') {
      for (const fx of [BW * .45]) wrapDraw(fx, 980, wx => {
        far.fillStyle = H('#6e8aa2', .44); far.beginPath(); far.moveTo(wx - 920, 680); far.quadraticCurveTo(wx, 330, wx + 920, 680); far.closePath(); far.fill();
      });
      pRidge(far, 665, 85, H('#7ca66c', .42), H('#a8ca94', .58), seed, false);
    } else if (id === 'kzCharyn' || id === 'mnGobi') {
      pRidge(far, 585, 115, H('#c49878', .5), H('#e2be9c', .65), seed, false);
      tileRepeat(24, .35, 360, (x, i) => {
        const w = 230 + hash(i) * 120, h = 180 + hash(i + 2) * 130, base = 645;
        far.fillStyle = H('#d67e4e', .42); far.beginPath();
        far.moveTo(x - w / 2, base + 90); far.lineTo(x - w * .44, base - h * .72); far.lineTo(x - w * .26, base - h);
        far.lineTo(x + w * .14, base - h); far.lineTo(x + w * .38, base - h * .8); far.lineTo(x + w / 2, base + 90); far.closePath(); far.fill();
        far.fillStyle = H('#b25e36', .42); far.fillRect(x - w * .42, base - h * .72, w * .18, h * .72 + 90);
      });
    } else {
      const snowy = /^(wall|jpShirakawa|bo[A-Z].*|tm.*|kzAul)$/.test(id);
      const flat = /^(thPlains|bdSal|bdKushi|bdLumbini|bdBodhgaya|thHall)$/.test(id) ? .38 : 1; // river plains: only low, distant hills
      if (snowy) tileRepeat(18, .3, 560, (x, i) => alpinePeak(far, x, 600, 480 + hash(i) * 140, 230 + hash(i + 1) * 110, H('#8898b6', .44), H('#6e7e9e', .44), H('#ffffff', .15)));
      pRidge(far, 565 + (1 - flat) * 90, 210 * flat, H(isNight ? '#3e4272' : '#9c86a4', .5), H(isNight ? '#2e3258' : '#c6aec4', .65), seed, snowy, H('#ffe4d0', .35), snowy ? 'rgba(255,255,255,0.75)' : null);
      pRidge(far, 635 + (1 - flat) * 30, 165 * flat, H(isNight ? '#323a5e' : '#7e9094', .38), H(isNight ? '#28304c' : '#aac0ba', .55), seed + 5, false, H('#f8dcd0', .3));
      mist(far, 650, 55, isNight ? '#584878' : pal[2]);
    }

    // ---- LAYER 3: MID (pf = 0.15) ----
    if (/terraces|Terraces/.test(id)) {
      const cols = id === 'vnTerraces' ? ['#d2c44c', '#b4ca58', '#98be54'] : id === 'tmTerraces' ? ['#6ea05a', '#82b258', '#98c654'] : ['#92c05c', '#aad076', '#c6be64'];
      for (let row = 0; row < 7; row++) {
        const y0 = 640 + row * 23, amp = 34 - row * 3;
        mid.fillStyle = H(cols[row % 3], .34 - row * .03);
        mid.beginPath(); mid.moveTo(-BPAD, BH);
        for (let x = -BPAD; x <= BW + BPAD; x += 12) mid.lineTo(x, y0 - amp * pWave(x, seed + row * 1.1, false));
        mid.lineTo(BW + BPAD, BH); mid.closePath(); mid.fill();
        // gleaming water mirror reflection inside paddy terrace
        mid.strokeStyle = rgba(pal[1], .78); mid.lineWidth = 5;
        mid.beginPath();
        for (let x = -BPAD; x <= BW + BPAD; x += 12) { const yy = y0 + 6 - amp * pWave(x, seed + row * 1.1, false); x === -BPAD ? mid.moveTo(x, yy) : mid.lineTo(x, yy); }
        mid.stroke();
      }
    } else if (/bamboo|Bamboo/.test(id)) {
      tileRepeat(140, .4, 60, (x, i) => {
        mid.strokeStyle = H('#82b86c', .4 + hash(i) * .12); mid.lineWidth = 8 + (i % 3) * 2;
        mid.beginPath(); mid.moveTo(x, BGY + 30); mid.lineTo(x + ((i % 5) - 2) * 5, -20); mid.stroke();
      });
      mist(mid, 630, 95, pal[2]);
      if (id === 'bamboo') tileRepeat(5, .2, 240, x => pagoda2(mid, x, 695, .95, H('#5c3c2c', .28), H('#ba624c', .28), 4));
      if (id === 'koBamboo') tileRepeat(6, .2, 200, x => grandHall(mid, x - 70, 700, 140, 48, H('#4a4e54', .3), H('#8c3c2c', .3), '#ffe2a0'));
    } else if (/river|River|Han$|Ili|Mekong|Orkhon|Ganga/.test(id)) {
      pRidge(mid, 665, 110, H('#628e7e', .34), H('#94b8a8', .48), seed + 9, false);
      if (id === 'vnRiver' || id === 'river') tileRepeat(18, .35, 320, (x, i) => karstPeak(mid, x, 685, 190 + hash(i) * 90, 220 + hash(i + 4) * 140, H('#588878', .32), H('#467264', .32), H('#c8e8dc', .2)));
      if (id === 'thRiver') tileRepeat(4, .15, 320, x => { // Wat Arun silhouette
        for (const [dx, s] of [[-130, .7], [0, 1.25], [130, .7]]) {
          mid.fillStyle = H('#dcd0be', .32); mid.beginPath(); mid.moveTo(x + dx - 54 * s, 690);
          mid.quadraticCurveTo(x + dx - 26 * s, 690 - 220 * s, x + dx, 690 - 285 * s);
          mid.quadraticCurveTo(x + dx + 26 * s, 690 - 220 * s, x + dx + 54 * s, 690); mid.closePath(); mid.fill();
        }
      });
      if (id === 'kzIli') wrapDraw(BW * .48, 860, wx => { // Singing Dune of Altyn-Emel
        mid.fillStyle = H('#eac278', .32); mid.beginPath(); mid.moveTo(wx - 780, 688);
        mid.bezierCurveTo(wx - 300, 688, wx - 160, 535, wx + 60, 548); mid.bezierCurveTo(wx + 280, 560, wx + 480, 688, wx + 820, 688); mid.closePath(); mid.fill();
      });
      if (id === 'lnMekong') tileRepeat(5, .15, 220, x => chedi(mid, x, 690, .8, H('#c09a78', .3), H('#a07c62', .3), H('#dcae48', .25)));
      if (id === 'bdGanga') {
        fillBand(mid, 645, 52, H('#dab68c', .22));
        tileRepeat(14, .25, 180, x => shikhara(mid, x, 650, .95, H('#d8a878', .28), H('#c08c62', .28)));
      }
      if (id === 'tmRiver') tileRepeat(4, .15, 450, x => prayerFlagSpan(mid, x - 320, 595, x + 320, 605, 75));
      // Broad glistening river plane
      const wg = mid.createLinearGradient(0, 688, 0, BGY + 60);
      wg.addColorStop(0, H('#76b6cc', .22)); wg.addColorStop(1, H('#9cd0de', .35));
      fillBand(mid, 688, 170, wg);
      tileRepeat(42, .4, 120, (x, i) => { mid.fillStyle = 'rgba(255,255,255,0.46)'; mid.fillRect(x, 706 + (i % 4) * 18, 68 + (i % 3) * 24, 4.5); });
      if (id === 'jpRiver') { // Togetsukyo wooden bridge
        fillBand(mid, 680, 14, H('#7c5c3c', .22));
        for (let x = -768; x < BW + 768; x += 96) mid.fillRect(x, 694, 10, 44);
      }
    } else if (id === 'wall') {
      const ry = pRidge(mid, 650, 240, H('#6c84aa', .24), H('#b6cae2', .42), seed + 8, false, '#ffffff');
      mid.strokeStyle = '#bc9e82'; mid.lineWidth = 18; mid.lineJoin = 'round';
      mid.beginPath(); for (let x = -BPAD; x <= BW + BPAD; x += 12) x === -BPAD ? mid.moveTo(x, ry(x) - 6) : mid.lineTo(x, ry(x) - 6); mid.stroke();
      mid.strokeStyle = '#ffffff'; mid.lineWidth = 6;
      mid.beginPath(); for (let x = -BPAD; x <= BW + BPAD; x += 12) x === -BPAD ? mid.moveTo(x, ry(x) - 15) : mid.lineTo(x, ry(x) - 15); mid.stroke();
      tileRepeat(16, 0, 120, x => {
        const y = ry(x); mid.fillStyle = '#aa8e74'; mid.fillRect(x - 24, y - 58, 48, 52);
        cnRoof(mid, x - 32, y - 62, 64, 18, '#7a4a3a', '#ffffff');
      });
    } else if (id === 'vnHoiAn') {
      tileRepeat(24, 0, 160, (x, i) => {
        const wall = ['#f4cc50', '#e8b444', '#f2d676'][i % 3], sh = 95 + (i % 3) * 16;
        mid.fillStyle = H(wall, .24); mid.fillRect(x - 74, 672 - sh, 148, sh);
        // Dark timber balcony beam & warm lit wooden shutters
        mid.fillStyle = H('#683c28', .24); mid.fillRect(x - 76, 672 - sh * .54, 152, 7);
        mid.fillStyle = '#ffe090'; mid.fillRect(x - 46, 672 - sh * .84, 30, 24); mid.fillRect(x + 16, 672 - sh * .84, 30, 24);
        mid.fillStyle = H('#5e3422', .26); mid.fillRect(x - 46, 672 - 38, 32, 38); mid.fillRect(x + 14, 672 - 38, 32, 38);
        cnRoof(mid, x - 82, 672 - sh - 4, 164, 28, H('#6c3c2c', .24), H('#4c281c', .24));
        if (i % 3 === 1) { // Bougainvillea blossoms spilling over eaves
          for (const dx of [-24, 0, 22]) ell(mid, x + dx, 672 - sh * .5, 18, 11, H('#de3c78', .18));
        }
      });
      fillBand(mid, 670, 58, H('#64a2b6', .26));
      tileRepeat(18, .3, 80, (x, i) => { // Floating hoa dang paper lanterns on the Thu Bon River
        ell(mid, x, 694 + (i % 2) * 12, 10, 5, '#ffe28a');
      });
      tileRepeat(3, 0, 320, x => { // Japanese Covered Bridge
        mid.fillStyle = H('#da7c5c', .22); mid.fillRect(x - 135, 628, 270, 44);
        cnRoof(mid, x - 154, 624, 308, 38, H('#744434', .22), '#f2c868');
      });
    } else if (/Hanok|Shirakawa|Village|Aul|Camp|City|Sukhothai|Bodhgaya|Lumbini/.test(id)) {
      pRidge(mid, 675, 75, H('#7eaa62', .34), H('#b2d296', .48), seed + 6, false);
      if (id === 'jpShirakawa') {
        pRidge(mid, 710, 65, '#eef3fa', '#ffffff', seed + 12, false, '#ffffff');
        tileRepeat(18, .25, 180, (x, i) => {
          const s = 2.2 + (i % 3) * .25, base = 745;
          mid.fillStyle = H('#524030', .18); mid.fillRect(x - 22 * s, base - 14 * s, 44 * s, 14 * s);
          mid.fillStyle = '#ffd67e'; mid.fillRect(x - 13 * s, base - 10 * s, 8 * s, 6 * s); mid.fillRect(x + 5 * s, base - 10 * s, 8 * s, 6 * s);
          mid.fillStyle = H('#8c6c3c', .18); mid.beginPath(); mid.moveTo(x - 30 * s, base - 12 * s); mid.lineTo(x, base - 62 * s); mid.lineTo(x + 30 * s, base - 12 * s); mid.closePath(); mid.fill();
          mid.fillStyle = '#ffffff'; mid.beginPath(); mid.moveTo(x - 24 * s, base - 24 * s); mid.lineTo(x, base - 62 * s); mid.lineTo(x + 24 * s, base - 24 * s); mid.lineTo(x, base - 48 * s); mid.closePath(); mid.fill();
        });
      } else if (id === 'koHanok') {
        tileRepeat(22, .15, 180, x => grandHall(mid, x - 86, 735, 172, 54, H('#464850', .22), H('#eee2ce', .22), '#ffd686'));
      } else if (id === 'kzAul' || id === 'mnCamp') {
        tileRepeat(14, .25, 180, (x, i) => {
          const s = 2.4, base = 748, trim = id === 'mnCamp' ? '#3a6ac0' : (i % 2 ? '#c8102e' : '#2a6ac8');
          mid.fillStyle = '#faf5ea'; mid.beginPath(); mid.moveTo(x - 30 * s, base); mid.lineTo(x - 30 * s, base - 22 * s);
          mid.quadraticCurveTo(x - 28 * s, base - 42 * s, x, base - 47 * s); mid.quadraticCurveTo(x + 28 * s, base - 42 * s, x + 30 * s, base - 22 * s); mid.lineTo(x + 30 * s, base); mid.closePath(); mid.fill();
          mid.fillStyle = trim; mid.fillRect(x - 30 * s, base - 24 * s, 60 * s, 4.5 * s);
          mid.fillStyle = '#c8702e'; mid.fillRect(x - 6 * s, base - 18 * s, 12 * s, 18 * s);
        });
      } else if (id === 'thSukhothai' || id === 'lnCity') {
        fillBand(mid, 690, 38, H('#82b2bc', .28));
        if (id === 'lnCity') { // Chiang Mai: brick wall and moat, viharns and chedis
          tileRepeat(10, .2, 260, (x, i) => i % 2 ? chedi(mid, x, 690, .95, H('#c08a66', .24), H('#a26e50', .24), H('#e0b040', .2)) : thaiHall(mid, x, 690, 190, 84, H('#8a4632', .24), H('#ecdcc0', .24), H('#dcae48', .24)));
          fillBand(mid, 676, 16, H('#b06a4a', .28));
        } else tileRepeat(12, .2, 180, (x, i) => i % 3 === 2 ? chedi(mid, x, 695, .7, H('#c8b09a', .26), H('#a88c78', .26), H('#c8b09a', .26)) : lotusBud(mid, x, 695, .95 + (i % 2) * .2, H('#cbb49c', .26), H('#a88c78', .26)));
      } else if (id === 'bdBodhgaya') {
        tileRepeat(5, .1, 280, x => {
          mid.fillStyle = H('#dab88e', .26); mid.beginPath(); mid.moveTo(x - 54, 710); mid.lineTo(x - 20, 420); mid.lineTo(x + 20, 420); mid.lineTo(x + 54, 710); mid.closePath(); mid.fill();
          ell(mid, x, 412, 12, 12, '#eab832');
        });
      } else if (id === 'bdLumbini') {
        fillBand(mid, 706, 38, 'rgba(130,190,210,0.45)');
        tileRepeat(5, .1, 260, x => { mid.fillStyle = '#fcfaf4'; mid.fillRect(x - 84, 625, 168, 82); mid.fillStyle = '#d4c2a2'; mid.fillRect(x - 84, 615, 168, 12); });
      } else if (id === 'boVillage' || id === 'tmVillage') {
        tileRepeat(20, .2, 180, (x, i) => {
          const y = 720 - (i % 3) * 18;
          mid.fillStyle = H('#f6f0e6', .2); mid.beginPath(); mid.moveTo(x - 58, y); mid.lineTo(x - 50, y - 74); mid.lineTo(x + 50, y - 74); mid.lineTo(x + 58, y); mid.closePath(); mid.fill();
          mid.fillStyle = id === 'boVillage' ? H('#8c2c2c', .2) : H('#565c66', .2); mid.fillRect(x - 54, y - 82, 108, 12);
        });
      } else {
        tileRepeat(12, .25, 220, x => id === 'daiVillage' ? stiltHouse(mid, x, 716, 1.5, H('#6e5040', .26), H('#b88c62', .26)) : grandHall(mid, x - 95, 705, 190, 48, H('#624034', .28), H('#c47058', .28), '#ffe09c'));
      }
    } else if (isPalace) {
      if (id === 'tmHall') {
        pRidge(mid, 695, 70, H('#343c54', .2), H('#262c42', .2), seed + 4, false);
        tileRepeat(6, .15, 260, x => {
          const fg = mid.createRadialGradient(x, 745, 10, x, 745, 210);
          fg.addColorStop(0, 'rgba(255,204,96,0.75)'); fg.addColorStop(1, 'rgba(255,150,50,0)');
          mid.fillStyle = fg; mid.beginPath(); mid.arc(x, 745, 210, 0, TAU); mid.fill();
        });
      } else {
        const roofC = id === 'koPalace' ? '#464a52' : id === 'jpHall' ? '#5c3c2c' : id === 'thHall' ? '#ca342c' : '#e8a62c';
        const wallC = id === 'koPalace' ? '#2e8868' : id === 'jpHall' ? '#d44420' : id === 'thHall' ? '#f6eedc' : '#be3838';
        if (!/Ridge|Hill|Kushi/.test(id)) {
          if (id === 'vnHue') { // Hue Ngo Mon five-portal Meridian Gate
            tileRepeat(6, .1, 360, x => {
              mid.fillStyle = H('#9c8270', .32); mid.fillRect(x - 220, 585, 440, 115);
              mid.fillStyle = '#4c2c1c'; for (const dx of [-130, -48, 48, 130]) { mid.beginPath(); mid.roundRect(x + dx - 20, 635, 40, 65, [20, 20, 0, 0]); mid.fill(); }
              grandHall(mid, x - 180, 585, 360, 58, H('#eab83a', .26), H('#ba343a', .28), '#ffe4a2');
            });
          } else {
            if (id === 'thHall') tileRepeat(9, .15, 320, (x, i) => thaiHall(mid, x, 712 - (i % 2) * 24, 330, 130, H(roofC, .26), H(wallC, .1), H('#e8b83a', .2)));
            else if (id === 'boPalace') tileRepeat(7, .15, 360, (x, i) => tibHall(mid, x, 716 - (i % 2) * 22, 400, 150, H('#f8f2e6', .1), H('#8c2c2c', .28), H('#e8b034', .2)));
            else tileRepeat(12, .15, 320, (x, i) => grandHall(mid, x - 160, 685 - (i % 2) * 32, 320, 78, H(roofC, .26), H(wallC, .28), '#ffe4a0'));
          }
        } else if (id === 'bdKushi') {
          tileRepeat(18, .2, 220, x => {
            mid.fillStyle = H('#6a4a30', .32); mid.fillRect(x - 12, 520, 24, 175);
            for (const [dx, dy, r] of [[0, -210, 58], [-46, -175, 44], [46, -178, 44]]) ell(mid, x + dx, 695 + dy, r, r * .76, H('#5c9848', .32));
          });
        }
        cloudSea(mid, 760, 56, 'rgba(255,250,240,0.92)', 'rgba(255,235,195,0.65)');
      }
    } else if (/Peaks|Alps|Seorak|HaGiang|Tianshan|Altai|Doi|Suthep|Vulture/.test(id) || id === 'peaks') {
      if (id === 'peaks') {
        tileRepeat(22, .3, 220, (x, i) => {
          const h = 290 + hash(i + 4) * 170;
          karstPeak(mid, x, 735, 105 + hash(i) * 55, h, H('#84789c', .28), H('#6e6288', .28), H('#ece2f6', .2));
          if (i % 4 === 0) grandHall(mid, x - 48, 735 - h + 8, 96, 30, H('#7c3c2c', .25), H('#ba343a', .25), '#ffe09c');
        });
        cloudSea(mid, 755, 68, 'rgba(255,255,255,0.94)', 'rgba(255,246,236,0.6)');
      } else if (id === 'vnHaGiang') {
        const ry = pRidge(mid, 675, 220, H('#74887e', .3), H('#aebcae', .45), seed + 9, true, H('#e6ecf6', .28));
        mid.strokeStyle = H('#dfd6c6', .18); mid.lineWidth = 9; mid.setLineDash([26, 16]);
        mid.beginPath(); for (let x = -BPAD; x <= BW + BPAD; x += 12) { const y = ry(x) + 46 + Math.sin((x / BW) * TAU * 16) * 16; x === -BPAD ? mid.moveTo(x, y) : mid.lineTo(x, y); }
        mid.stroke(); mid.setLineDash([]);
      } else if (id === 'kzTianshan') {
        pRidge(mid, 660, 120, H('#6e80a0', .32), H('#9aaac4', .45), seed + 7, true);
        fillBand(mid, 668, 48, H('#44b2b8', .24)); // Big Almaty turquoise lake
      } else if (id === 'thDoi' || id === 'lnSuthep') {
        pRidge(mid, 690, 120, H('#4e8a4a', .28), H('#82b678', .42), seed + 7, false);
        tileRepeat(4, .1, 320, x => {
          if (id === 'lnSuthep') { chedi(mid, x, 668, 1.15, H('#e8b43a', .2), H('#c8902a', .2), H('#f0c040', .15)); return; }
          chedi(mid, x - 90, 668, .95, H('#a8764e', .26), H('#8a5c3c', .26), H('#e0b040', .2)); // King's chedi, earthy brown
          chedi(mid, x + 90, 668, .95, H('#a884b8', .26), H('#8a689c', .26), H('#e0b040', .2)); // Queen's chedi, lilac
        });
        cloudSea(mid, 742, 62, 'rgba(255,255,255,0.92)');
      } else if (id === 'koSeorak') {
        tileRepeat(24, .3, 220, (x, i) => karstPeak(mid, x, 725, 115 + hash(i) * 55, 270 + hash(i + 6) * 150, H('#948882', .28), H('#7c706c', .28), H('#eee2da', .2)));
        tileRepeat(72, .35, 90, (x, i) => {
          const col = ['#e25438', '#f4a238', '#ca3628', '#eab838'][i % 4];
          for (const [dx, dy, r] of [[0, -64, 32], [-24, -48, 24], [24, -48, 24]]) ell(mid, x + dx, 748 + dy, r, r, H(col, .16));
        });
      } else if (id === 'bdVulture') { // boulder-topped crag above dry scrub
        pRidge(mid, 690, 150, H('#8a8a58', .3), H('#b8b482', .44), seed + 7, true, H('#f0e4bc', .3));
        tileRepeat(26, .4, 160, (x, i) => { const w = 60 + hash(i) * 70, h = 46 + hash(i + 2) * 60, y = 712; mid.fillStyle = H('#a88c74', .26); mid.beginPath(); mid.moveTo(x - w * .6, y); mid.lineTo(x - w * .4, y - h * .8); mid.lineTo(x + w * .1, y - h); mid.lineTo(x + w * .5, y - h * .55); mid.lineTo(x + w * .62, y); mid.closePath(); mid.fill(); mid.fillStyle = H('#8a6e5c', .26); mid.beginPath(); mid.moveTo(x - w * .6, y); mid.lineTo(x - w * .4, y - h * .8); mid.lineTo(x - w * .1, y); mid.closePath(); mid.fill(); ell(mid, x + w * .9, y - 6, 26, 17, H('#7c9450', .24)); });
        mist(mid, 735, 40, pal[2]);
      } else {
        pRidge(mid, 690, 130, H('#5e8a62', .28), H('#96bc94', .42), seed + 7, true);
        if (id === 'boPeaks') tileRepeat(8, .2, 320, x => prayerFlagSpan(mid, x - 140, 675, x + 220, 710, 32));
        cloudSea(mid, 755, 64, 'rgba(255,255,255,0.92)');
      }
    } else if (id === 'mnGobi' || id === 'kzCharyn') {
      if (id === 'mnGobi') {
        tileRepeat(12, .25, 560, (x, i) => { // Khongoryn Els singing sand dunes
          const w = 880, h = 165 + hash(i) * 85, base = 695;
          mid.fillStyle = H('#eac27e', .3); mid.beginPath(); mid.moveTo(x - w / 2, base); mid.quadraticCurveTo(x - w * .08, base - h * 1.2, x + w * .1, base - h); mid.quadraticCurveTo(x + w * .28, base - h * .65, x + w / 2, base); mid.closePath(); mid.fill();
          mid.fillStyle = H('#cfa262', .3); mid.beginPath(); mid.moveTo(x + w * .1, base - h); mid.quadraticCurveTo(x + w * .28, base - h * .65, x + w / 2, base); mid.lineTo(x + w * .1, base); mid.closePath(); mid.fill();
        });
      }
      tileRepeat(18, .3, 380, (x, i) => {
        const w = 270 + hash(i + 3) * 140, h = 210 + hash(i + 5) * 140, base = 735;
        const cg = mid.createLinearGradient(0, base - h, 0, base + 20);
        cg.addColorStop(0, H('#dc7242', .18)); cg.addColorStop(.55, H('#c45832', .22)); cg.addColorStop(1, H('#e29a68', .28));
        mid.fillStyle = cg; mid.beginPath();
        mid.moveTo(x - w * .56, base + 12); mid.lineTo(x - w * .42, base - h * .75); mid.lineTo(x - w * .24, base - h);
        mid.lineTo(x + w * .16, base - h); mid.lineTo(x + w * .4, base - h * .8); mid.lineTo(x + w * .56, base + 12); mid.closePath(); mid.fill();
        // Shaded left canyon face & horizontal sedimentary strata lines
        mid.fillStyle = H('#9e4424', .26); mid.beginPath();
        mid.moveTo(x - w * .56, base + 12); mid.lineTo(x - w * .42, base - h * .75); mid.lineTo(x - w * .24, base - h);
        mid.lineTo(x - w * .1, base - h); mid.lineTo(x - w * .16, base + 12); mid.closePath(); mid.fill();
        mid.strokeStyle = 'rgba(255,218,175,0.32)'; mid.lineWidth = 3;
        for (const kf of [.35, .62]) { mid.beginPath(); mid.moveTo(x - w * .36, base - h * kf); mid.lineTo(x + w * .38, base - h * kf); mid.stroke(); }
      });
      if (id === 'kzCharyn') {
        fillBand(mid, 734, 34, H('#5ca8b4', .22));
        tileRepeat(28, .3, 80, (x, i) => ell(mid, x, 732, 22 + (i % 3) * 8, 18, H('#5a8c3c', .22))); // Sogdian ash trees along canyon river
      }
    } else {
      // Lush hills, forests, steppes, tea fields
      pRidge(mid, 668, 95, H('#6ea858', .32), H('#a6cc86', .46), seed + 11, false, H('#dcf0b8', .3));
      if (id === 'jpFuji' || id === 'daiTea') {
        for (let r = 0; r < 5; r++) pRidge(mid, 695 + r * 22, 22, H(r % 2 ? '#5c983c' : '#78b24c', .22), H('#98c86c', .35), seed + 20 + r, false);
      }
      if (/Steppe|Orkhon/.test(id)) {
        tileRepeat(9, .3, 200, x => { // grazing horse silhouettes
          mid.fillStyle = H('#6e4e32', .28);
          for (let k = 0; k < 3; k++) { ell(mid, x + k * 46, 725 - (k % 2) * 7, 18, 9, H('#6e4e32', .28)); mid.fillRect(x + k * 46 - 14, 725, 4, 18); mid.fillRect(x + k * 46 + 11, 725, 4, 18); }
        });
      }
      if (id === 'boBarley') {
        tileRepeat(6, .2, 360, x => { tibHall(mid, x, 668, 190, 84, H('#f6f0e4', .12), H('#902c2c', .3), H('#daa838', .28)); prayerFlagSpan(mid, x + 70, 610, x + 390, 665, 42); });
      }
    }

    // ---- LAYER 4: NEAR (pf = 0.30) ----
    if (/bamboo|Bamboo/.test(id)) {
      tileRepeat(72, .35, 110, (x, i) => {
        near.strokeStyle = H('#589442', .22); near.lineWidth = 16;
        near.beginPath(); near.moveTo(x, BGY + 20); near.lineTo(x + 10, -20); near.stroke();
        near.strokeStyle = H('#3e722e', .24); near.lineWidth = 4.5;
        for (let y = 70 + (i % 4) * 35; y < BGY - 20; y += 125) { near.beginPath(); near.moveTo(x - 8, y); near.lineTo(x + 18, y); near.stroke(); }
        near.fillStyle = H('#6eb054', .2);
        for (let k = 0; k < 4; k++) { const ly = 95 + k * 175 + (i % 3) * 40; for (let j = 0; j < 3; j++) ell(near, x + 32 + j * 14, ly + j * 14, 32, 8, H('#6eb054', .2), -.35 + j * .24); }
      });
      if (id === 'bamboo') {
        pRidge(near, 775, 42, H('#78b058', .14), H('#9cca78', .25), seed + 31, false);
        tileRepeat(14, .3, 140, (x, i) => { // cute background pandas munching bamboo
          if (i % 2) return;
          const py = 772, s = 2.4;
          ell(near, x, py - 14 * s, 15 * s, 13 * s, '#f6f6ee');
          ell(near, x - 9 * s, py - 4 * s, 6.5 * s, 5.5 * s, '#343834'); ell(near, x + 9 * s, py - 4 * s, 6.5 * s, 5.5 * s, '#343834');
          ell(near, x, py - 33 * s, 12 * s, 11 * s, '#f6f6ee');
          ell(near, x - 8.5 * s, py - 42 * s, 4.6 * s, 4.6 * s, '#343834'); ell(near, x + 8.5 * s, py - 42 * s, 4.6 * s, 4.6 * s, '#343834');
          ell(near, x - 4.5 * s, py - 34 * s, 3.2 * s, 4 * s, '#343834'); ell(near, x + 4.5 * s, py - 34 * s, 3.2 * s, 4 * s, '#343834');
        });
      }
    } else if (/Teak|Sal|Forest|Rhodo/.test(id)) {
      const leafC = id === 'boRhodo' ? '#3e6e3e' : '#468236';
      tileRepeat(32, .3, 220, (x, i) => {
        const s = 2.5 + (i % 3) * .35, base = 795;
        near.fillStyle = H('#5e422a', .18); near.fillRect(x - 10 * s, base - 68 * s, 20 * s, 68 * s);
        for (const [dx, dy, r] of [[0, -82, 26], [-20, -68, 20], [20, -70, 20], [0, -100, 18]]) ell(near, x + dx * s, base + dy * s, r * s, r * .82 * s, H(leafC, .18));
        if (id === 'boRhodo') {
          const fl = i % 2 ? '#de3248' : '#f27292';
          for (let k = 0; k < 8; k++) ell(near, x + Math.cos(k * 2.3) * 20 * s, base - 82 * s + Math.sin(k * 2.3) * 14 * s, 4.5 * s, 4.5 * s, H(fl, .12));
        }
      });
      if (id === 'thTeak' || id === 'daiForest') tileRepeat(5, .2, 220, x => {
        const s = 2.5, base = 768, col = H('#666a74', .26);
        ell(near, x, base - 20 * s, 22 * s, 14 * s, col); ell(near, x + 22 * s, base - 22 * s, 10 * s, 10 * s, col);
        near.fillStyle = col; for (const dx of [-14, -4, 8, 16]) near.fillRect(x + dx * s, base - 12 * s, 6 * s, 12 * s);
      });
    } else if (/Tianshan|Altai|Alps/.test(id)) {
      tileRepeat(96, .35, 110, (x, i) => {
        const s = 2.3 + hash(i) * .9, base = 795, col = (id === 'jpAlps' && i % 2) || (id === 'mnAltai' && i % 4) ? '#c69e3a' : '#2c5442';
        near.fillStyle = H(col, .18); near.beginPath(); near.moveTo(x, base - 64 * s); near.lineTo(x + 14 * s, base); near.lineTo(x - 14 * s, base); near.closePath(); near.fill();
      });
    } else if (/terraces|Terraces/.test(id)) {
      tileRepeat(18, .3, 160, (x, i) => {
        if (i % 3 === 0) { // Full blooming peach/cherry blossom canopy (no hollow ring)
          const base = 775;
          near.strokeStyle = H('#5c3c2c', .22); near.lineWidth = 7; near.lineCap = 'round';
          near.beginPath(); near.moveTo(x, base); near.quadraticCurveTo(x - 6, base - 38, x + 3, base - 68);
          near.moveTo(x, base - 46); near.lineTo(x - 24, base - 76); near.moveTo(x + 2, base - 52); near.lineTo(x + 24, base - 80); near.stroke();
          for (const [dx, dy, rx, ry, col] of [[0, -86, 32, 22, '#f6a8c0'], [-22, -76, 22, 16, '#f296b2'], [22, -78, 22, 16, '#f8b8cc'], [0, -96, 20, 14, '#fcd0de']]) {
            ell(near, x + dx, base + dy, rx, ry, H(col, .12));
          }
        } else if (id === 'terraces') { // Hani mushroom house
          const s = 2.1, base = 768;
          near.fillStyle = H('#c69c76', .24); near.fillRect(x - 15 * s, base - 22 * s, 30 * s, 22 * s);
          near.fillStyle = '#ffd67e'; near.fillRect(x - 4 * s, base - 15 * s, 8 * s, 9 * s);
          near.fillStyle = H('#9c7448', .22); near.beginPath(); near.moveTo(x - 27 * s, base - 20 * s); near.quadraticCurveTo(x, base - 52 * s, x + 27 * s, base - 20 * s); near.closePath(); near.fill();
        }
      });
    } else if (/River|river|Han$|Mekong|Ganga|Hue|Kushi|vnVillage|boVillage|tmVillage|Sukhothai|Lumbini/.test(id)) {
      if (/vn|Kushi|Hue|Sukhothai|Lumbini/.test(id)) {
        tileRepeat(44, .35, 90, (x, i) => {
          const y = 776 + (i % 3) * 10;
          ell(near, x, y, 28, 8, H('#5e9e4a', .18));
          for (const a of [-.5, 0, .5]) ell(near, x + a * 14, y - 13, 7, 14, H('#f4a0b8', .14), a);
        });
      }
      if (/River|river|Mekong|Ganga/.test(id)) {
        tileRepeat(9, .25, 160, x => {
          near.fillStyle = H('#6a4a30', .22); near.beginPath(); near.moveTo(x - 62, 742); near.quadraticCurveTo(x, 760, x + 62, 742); near.lineTo(x + 48, 752); near.lineTo(x - 48, 752); near.closePath(); near.fill();
          if (id === 'vnRiver') { near.fillStyle = H('#f2e2b0', .12); near.beginPath(); near.moveTo(x - 22, 715); near.lineTo(x, 698); near.lineTo(x + 22, 715); near.closePath(); near.fill(); }
        });
      }
    } else if (/Steppe|Ridge|Hill/.test(id)) {
      near.strokeStyle = 'rgba(255,248,225,0.75)'; near.lineWidth = 3.2; near.lineCap = 'round';
      tileRepeat(220, .4, 60, (x, i) => {
        const h = 38 + hash(i) * 34;
        near.beginPath(); near.moveTo(x, 805); near.quadraticCurveTo(x + 5, 805 - h * .6, x + 16, 805 - h); near.stroke();
        if (id === 'kzSteppe' && i % 7 === 0) ell(near, x + 12, 775, 8, 11, ['#e02830', '#f4c22c', '#ea582e'][i % 3]);
      });
    } else if (id === 'koJeju') {
      // Jeju black basalt batdam walls, tangerine trees, and dol hareubang grandfather statues
      for (let row = 0; row < 2; row++) {
        tileRepeat(160, .15, 40, (x, i) => ell(near, x, 738 + row * 34, 24 + (i % 3) * 5, 12, H('#363434', .14)));
      }
      tileRepeat(32, .3, 90, (x, i) => {
        if (i % 4 === 0) { // dol hareubang statue
          near.fillStyle = H('#4a4848', .14); near.beginPath(); near.roundRect(x - 18, 705, 36, 76, 14); near.fill();
          near.fillRect(x - 24, 700, 48, 8);
        } else { // tangerine tree
          ell(near, x, 742, 36, 34, H('#3c7838', .14));
          for (let k = 0; k < 6; k++) ell(near, x + Math.cos(k * 1.7) * 22, 742 + Math.sin(k * 1.7) * 18, 6.5, 6.5, '#f49a28');
        }
      });
    } else if (id === 'thPlains' || id === 'lnFields' || id === 'daiFields' || id === 'daiVillage') {
      tileRepeat(28, .3, 140, (x, i) => { // toddy / coconut palms & stilt houses
        near.strokeStyle = H('#5e4c3a', .18); near.lineWidth = 8; near.beginPath(); near.moveTo(x, 795); near.quadraticCurveTo(x + 12, 690, x + 6, 610); near.stroke();
        near.fillStyle = H('#488238', .18);
        for (let a = 0; a < 7; a++) { const an = (a / 7) * TAU; ell(near, x + 6 + Math.cos(an) * 28, 610 + Math.sin(an) * 18, 26, 7, H('#488238', .18), an); }
        if (id === 'thPlains' && i % 6 === 0) prang(near, x + 110, 772, .9, H('#b8866a', .24), H('#966a52', .24)); else if (i % 3 === 0) stiltHouse(near, x + 110, 772, 1.25, H('#6e4a36', .2), H('#a87a50', .2));
      });
    } else if (id === 'vnHaGiang') {
      pRidge(near, 762, 68, H('#8e867c', .18), H('#b6aea4', .28), seed + 25, true);
      tileRepeat(140, .4, 40, (x, i) => ell(near, x, 768 + hash(i) * 24, 6.5, 6.5, i % 2 ? '#f4a2c2' : '#ffffff'));
    } else if (id === 'koHanok') {
      tileRepeat(14, .25, 140, (x, i) => {
        // persimmon trees with bright orange fruit & onggi jars
        near.strokeStyle = H('#5a3a2a', .18); near.lineWidth = 6.5;
        near.beginPath(); near.moveTo(x, 785); near.lineTo(x, 705); near.moveTo(x, 735); near.lineTo(x - 34, 692); near.moveTo(x, 725); near.lineTo(x + 34, 684); near.stroke();
        for (const [dx, dy] of [[-34, -93], [34, -101], [-14, -80], [16, -108], [0, -92]]) ell(near, x + dx, 785 + dy, 8, 8, '#f48028');
        if (i % 2 === 0) for (const [ox, or] of [[52, 20], [88, 16], [118, 22]]) ell(near, x + ox, 785 - or, or, or * 1.1, H('#6a3a22', .14));
      });
    } else if (id === 'jpHall') {
      tileRepeat(36, 0, 120, x => {
        const s = 2.2, base = 790;
        near.fillStyle = H('#d2421e', .14); near.fillRect(x - 22 * s, base - 50 * s, 5 * s, 50 * s); near.fillRect(x + 17 * s, base - 50 * s, 5 * s, 50 * s); near.fillRect(x - 26 * s, base - 42 * s, 52 * s, 4 * s);
        near.fillStyle = H('#2a1712', .14); near.fillRect(x - 32 * s, base - 53 * s, 64 * s, 5 * s);
      });
    }

    // Festive overhead lantern garlands where culturally authentic
    if (['terraces', 'wall', 'palace', 'vnHue'].includes(id)) drawLanternGarland(near, 84, 32, 12, 1.0, false);
    if (id === 'vnHoiAn') { drawLanternGarland(near, 130, 28, 16, .95, true); drawLanternGarland(near, 310, 24, 16, .82, true); }

    // Safe-zone atmospheric haze across y = 650..810px and soft mask below y = 810px
    const hz = near.createLinearGradient(0, 640, 0, BGY + 30);
    hz.addColorStop(0, rgba(pal[2], 0));
    hz.addColorStop(.75, rgba(mix(pal[2], '#ffffff', .35), isNight ? .22 : .52));
    hz.addColorStop(1, rgba(mix(pal[2], '#ffffff', .45), isNight ? .4 : .78));
    fillBand(near, 640, BH - 640, hz);

    const crop = src => {
      const out = document.createElement('canvas'); out.width = BW; out.height = BH;
      out.getContext('2d').drawImage(src, BPAD, 0, BW, BH, 0, 0, BW, BH);
      return out;
    };
    return { sky: crop(skyW), far: crop(farW), mid: crop(midW), near: crop(nearW) };
  }

  // ============================================================================
  // 3. BRANDING GENERATOR: assets/og.jpg (1200x630) & assets/icons/*.png
  // ============================================================================
  function renderOgCard() {
    const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#c8122e'); g.addColorStop(.55, '#a40c24'); g.addColorStop(1, '#78081a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    // Warm golden moon/sun & travel-poster layered hills and clouds
    const sg = c.createRadialGradient(935, 255, 20, 935, 255, 250);
    sg.addColorStop(0, 'rgba(255,228,145,0.48)'); sg.addColorStop(.6, 'rgba(255,196,100,0.20)'); sg.addColorStop(1, 'rgba(255,196,100,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(935, 255, 250, 0, TAU); c.fill();
    ell(c, 935, 255, 142, 142, 'rgba(255,216,130,0.28)');

    // Festive bokeh & scalloped golden clouds
    c.fillStyle = 'rgba(255,228,150,0.10)';
    for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(70 + (i * 179) % (W - 100), 80 + (i * 97) % (H - 150), 16 + (i % 4) * 9, 0, TAU); c.fill(); }
    for (const [cx, cy, cw] of [[680, 155, 170], [1010, 130, 150], [560, 390, 190]]) {
      c.fillStyle = 'rgba(255,232,175,0.16)';
      c.beginPath(); c.moveTo(cx, cy);
      for (let k = 0; k < 4; k++) c.arc(cx + 24 + k * (cw - 48) / 3, cy - 10 - (k % 2) * 10, 26, Math.PI, 0);
      c.lineTo(cx + cw, cy); c.closePath(); c.fill();
    }

    // Layered travel-poster hills & distant pagoda silhouette
    c.fillStyle = 'rgba(255,226,170,0.14)';
    c.beginPath(); c.moveTo(0, H - 135); c.quadraticCurveTo(310, H - 245, 650, H - 165); c.quadraticCurveTo(930, H - 100, W, H - 205); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = 'rgba(255,240,210,0.12)';
    c.beginPath(); c.moveTo(0, H - 105); c.quadraticCurveTo(420, H - 175, 820, H - 120); c.quadraticCurveTo(1040, H - 95, W, H - 140); c.lineTo(W, H); c.lineTo(0, H); c.fill();

    // Hanging glowing lanterns in top-right corner
    c.strokeStyle = 'rgba(255,214,120,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(740, 38); c.quadraticCurveTo(950, 96, 1162, 38); c.stroke();
    for (const [lx, ly, ls] of [[825, 68, .9], [950, 82, 1.08], [1075, 68, .9]]) {
      const lg = c.createRadialGradient(lx, ly + 18, 2, lx, ly + 18, 46);
      lg.addColorStop(0, 'rgba(255,205,105,0.5)'); lg.addColorStop(1, 'rgba(255,205,105,0)');
      c.fillStyle = lg; c.beginPath(); c.arc(lx, ly + 18, 46, 0, TAU); c.fill();
      ell(c, lx, ly + 18, 16 * ls, 13 * ls, '#ef3232');
      c.fillStyle = '#f6c438'; c.fillRect(lx - 7 * ls, ly + 3, 14 * ls, 3.5); c.fillRect(lx - 7 * ls, ly + 30 * ls, 14 * ls, 3.5);
      c.strokeStyle = '#f6c438'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, ly + 34 * ls); c.lineTo(lx, ly + 48 * ls); c.stroke();
    }

    // Double gold border with Chinese corner fret accents
    c.strokeStyle = '#f2c230'; c.lineWidth = 9; c.strokeRect(22, 22, W - 44, H - 44);
    c.lineWidth = 2; c.strokeRect(38, 38, W - 76, H - 76);
    for (const [cx, cy, sx, sy] of [[38, 38, 1, 1], [W - 38, 38, -1, 1], [38, H - 38, 1, -1], [W - 38, H - 38, -1, -1]]) {
      c.save(); c.translate(cx, cy); c.scale(sx, sy); c.strokeStyle = '#f2c230'; c.lineWidth = 2;
      c.strokeRect(0, 0, 18, 18); c.strokeRect(6, 6, 18, 18); c.restore();
    }
    c.fillStyle = 'rgba(255,244,216,0.92)'; c.fillRect(40, H - 118, W - 80, 4);

    // Draw plush Rat, Ox, and Tiger from our upgraded sprite strip renderer
    BAKE_CHARM = true;
    for (const [id, x, frameIdx] of [['rat', 585, 1], ['ox', 815, 3], ['tiger', 1045, 6]]) {
      const strip = renderSpriteStrip(id, 'run', 8).canvas;
      c.drawImage(strip, frameIdx * 256, 0, 256, 256, x - 128 * .94, H - 118 - 232 * .94, 256 * .94, 256 * .94);
    }
    BAKE_CHARM = false;

    // Typography
    c.fillStyle = '#ffe08a'; c.font = '600 28px Fredoka, sans-serif'; c.textAlign = 'left';
    c.fillText('A free game and storybook', 78, 112);
    c.fillStyle = '#fffaf0'; c.font = '700 68px Fredoka, sans-serif';
    c.fillText('The Great Race', 78, 188);
    c.fillStyle = '#fff4dc'; c.font = '600 28px Nunito, sans-serif';
    const lines = [
      'Race the twelve zodiac animals of the',
      'New Year story, told across China,',
      'Vietnam, Korea, Japan, Tibet,',
      'Mongolia, Kazakhstan and beyond.'
    ];
    lines.forEach((ln, i) => c.fillText(ln, 78, 248 + i * 40));
    c.fillStyle = 'rgba(255,250,240,0.92)'; c.font = '600 23px Fredoka, sans-serif';
    c.fillText('greatzodiacrace.com', 78, H - 64);
    c.textAlign = 'right'; c.fillStyle = '#ffe08a'; c.font = '400 44px "Ma Shan Zheng", serif';
    c.fillText('十二生肖', W - 78, H - 60);
    return cv;
  }

  function renderAppIcon(size) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const c = cv.getContext('2d');
    const S = 512, m = document.createElement('canvas'); m.width = m.height = S;
    const g = m.getContext('2d');
    const bg = g.createRadialGradient(S * .38, S * .32, 20, S * .5, S * .5, S * .5);
    bg.addColorStop(0, '#dc1836'); bg.addColorStop(.7, '#b80e28'); bg.addColorStop(1, '#8c081c');
    g.fillStyle = bg; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 4, 0, TAU); g.fill();
    g.strokeStyle = '#f4c434'; g.lineWidth = 26; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 28, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,238,175,0.45)'; g.lineWidth = 4; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 48, 0, TAU); g.stroke();
    // Subtle auspicious cloud glow behind the Rat
    const hg = g.createRadialGradient(S * .52, S * .54, 10, S * .52, S * .54, 175);
    hg.addColorStop(0, 'rgba(255,228,150,0.28)'); hg.addColorStop(1, 'rgba(255,228,150,0)');
    g.fillStyle = hg; g.beginPath(); g.arc(S * .52, S * .54, 175, 0, TAU); g.fill();

    BAKE_CHARM = true;
    const ratIdle = renderSpriteStrip('rat', 'idle', 4).canvas;
    BAKE_CHARM = false;
    const sc = 1.62;
    g.drawImage(ratIdle, 0, 0, 256, 256, S * .52 - 128 * sc, S * .75 - 232 * sc, 256 * sc, 256 * sc);

    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(m, 0, 0, size, size);
    return cv;
  }

  // ============================================================================
  // 1B. DIGNIFIED JADE EMPEROR SPRITE STRIP (256x256 x 4 frames, anchor [128, 232])
  // ============================================================================
  function drawEmperorFigure(c, ph) {
    const sw = Math.sin(ph) * .9, br = Math.sin(ph) * .6;
    // Soft celestial golden halo behind throne
    const hg = c.createRadialGradient(0, -56, 6, 0, -56, 56);
    hg.addColorStop(0, 'rgba(255,244,185,0.85)'); hg.addColorStop(.55, 'rgba(255,216,115,0.36)'); hg.addColorStop(1, 'rgba(255,200,90,0)');
    c.fillStyle = hg; c.beginPath(); c.arc(0, -56, 56, 0, Math.PI * 2); c.fill();

    // Carved crimson-and-gold dragon-cloud throne back & white-jade dais
    c.fillStyle = '#f4efe4'; c.fillRect(-34, -8, 68, 8);
    c.fillStyle = '#d8a62e'; c.fillRect(-36, -10, 72, 3);
    c.fillStyle = '#9e1420'; c.beginPath(); c.roundRect(-27, -64, 54, 54, [12, 12, 3, 3]); c.fill();
    c.strokeStyle = '#f2c234'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-27, -64, 54, 54, [12, 12, 3, 3]); c.stroke();
    // Auspicious cloud-scroll throne arms
    for (const s of [-1, 1]) {
      c.fillStyle = '#b81824'; c.strokeStyle = '#f2c234'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(s * 22 - 7, -38, 14, 28, 5); c.fill(); c.stroke();
      ell(c, s * 28, -38, 5.5, 4.5, '#f2c234');
    }

    // Layered imperial golden brocade robes (gunfu) & wide draped sleeves
    const rg = c.createLinearGradient(-24, -56, 24, 0);
    rg.addColorStop(0, '#ffe066'); rg.addColorStop(.5, '#eeb424'); rg.addColorStop(1, '#c88814');
    c.fillStyle = rg;
    c.beginPath();
    c.moveTo(-26, -8);
    c.quadraticCurveTo(-28, -34, -19, -50 + br * .4);
    c.quadraticCurveTo(0, -56 + br * .4, 19, -50 + br * .4);
    c.quadraticCurveTo(28, -34, 26, -8);
    c.closePath(); c.fill();

    // Crimson brocade hem, wide sleeve cuffs, and crossed inner collar
    c.fillStyle = '#c81824';
    c.beginPath(); c.moveTo(-26, -13); c.lineTo(26, -13); c.lineTo(26, -8); c.lineTo(-26, -8); c.closePath(); c.fill();
    // Crossed imperial collar (jiaoling youren: left lapel over right, forming 'y')
    c.strokeStyle = '#c81824'; c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-8, -53 + br * .4); c.lineTo(2, -41 + br * .4); c.moveTo(8, -53 + br * .4); c.lineTo(-4, -38 + br * .4); c.stroke();
    c.strokeStyle = '#fff2c2'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-6.5, -53 + br * .4); c.lineTo(1, -43 + br * .4); c.moveTo(6.5, -53 + br * .4); c.lineTo(-3, -40 + br * .4); c.stroke();

    // Draped ceremonial sleeves curving inward to clasped hands
    for (const s of [-1, 1]) {
      const sg = c.createLinearGradient(s * 24, -46, s * 4, -20);
      sg.addColorStop(0, '#f8cc46'); sg.addColorStop(1, '#d89618');
      c.fillStyle = sg;
      c.beginPath();
      c.moveTo(s * 17, -49 + br * .4);
      c.quadraticCurveTo(s * 29, -36, s * 22, -21 + br * .3);
      c.quadraticCurveTo(s * 12, -16, s * 4, -26 + br * .3);
      c.quadraticCurveTo(s * 9, -39, s * 17, -49 + br * .4);
      c.closePath(); c.fill();
      // Crimson-and-gold sleeve cuff trim
      c.strokeStyle = '#c81824'; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(s * 5, -25 + br * .3); c.quadraticCurveTo(s * 11, -18, s * 19, -21 + br * .3); c.stroke();
      c.strokeStyle = '#ffe680'; c.lineWidth = 1.1; c.stroke();
    }

    // Jade belt sash & white-jade clasp
    c.fillStyle = '#2e8b68'; c.fillRect(-15, -22 + br * .3, 30, 4.2);
    c.fillStyle = '#e8f6ec'; c.strokeStyle = '#f2c234'; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(-4.5, -23 + br * .3, 9, 6, 2); c.fill(); c.stroke();

    // Subtle embroidered golden cloud medallions on lower robe
    c.strokeStyle = 'rgba(255,244,185,0.65)'; c.lineWidth = 1.3;
    for (const dx of [-9, 9]) { c.beginPath(); c.arc(dx, -15.5, 3.2, 0, Math.PI * 1.6); c.stroke(); }

    // Clasped hands holding ceremonial celadon-white jade hu/gui tablet
    c.save(); c.translate(0, -29 + br * .35);
    c.fillStyle = '#e6f5ec'; c.strokeStyle = '#82b69c'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-3.4, 2); c.lineTo(-2.6, -15); c.lineTo(0, -18); c.lineTo(2.6, -15); c.lineTo(3.4, 2); c.closePath(); c.fill(); c.stroke();
    ell(c, -3.5, -2, 3.4, 2.6, '#f6d5b0'); ell(c, 3.5, -2, 3.4, 2.6, '#f6d5b0');
    c.restore();

    // Benevolent head & ears
    const hy = -65 + br * .45;
    for (const s of [-1, 1]) {
      ell(c, s * 13, hy + 1, 2.8, 4.8, '#ecc49a');
      // Jade ear-bead (chong'er) hanging from crown side silk cord
      c.strokeStyle = '#c81824'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(s * 12.5, hy - 8); c.lineTo(s * 13, hy - 2); c.stroke();
      ell(c, s * 13, hy - 1.5, 1.7, 1.7, '#7ad0a8');
    }
    const fg = c.createRadialGradient(-4, hy - 5, 2, 0, hy, 15);
    fg.addColorStop(0, '#ffe8cc'); fg.addColorStop(.65, '#f5d2aa'); fg.addColorStop(1, '#dfb284');
    ell(c, 0, hy, 13, 13.5, fg);

    // Kind serene facial features: soft silver eyebrows, calm wise eyes, warm gentle smile
    c.strokeStyle = '#f4f2ee'; c.lineWidth = 2.1; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 2.5, hy - 4.8); c.quadraticCurveTo(s * 6, hy - 6.8, s * 9.5, hy - 4.2); c.stroke();
    }
    c.strokeStyle = '#2a1712'; c.lineWidth = 1.7;
    for (const s of [-1, 1]) {
      ell(c, s * 5.2, hy - 1.4, 1.6, 1.8, '#231614');
      ell(c, s * 5.2 + .5, hy - 2, .55, .55, '#ffffff');
    }
    cheek(c, -8.2, hy + 2.6, 2.4); cheek(c, 8.2, hy + 2.6, 2.4);
    // Tiny warm nose highlight above moustache
    ell(c, 0, hy + 1.8, 1.4, 1.1, '#e6b286');

    // Flowing silver-white moustache & three-part sage beard
    const bg = c.createLinearGradient(0, hy + 5, 0, hy + 30);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#dcd8d0');
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(-6.5, hy + 6.5);
    c.quadraticCurveTo(-8, hy + 18, -4.5 + sw * .3, hy + 24);
    c.quadraticCurveTo(-2, hy + 19, 0 + sw * .4, hy + 28);
    c.quadraticCurveTo(2, hy + 19, 4.5 + sw * .3, hy + 24);
    c.quadraticCurveTo(8, hy + 18, 6.5, hy + 6.5);
    c.quadraticCurveTo(0, hy + 9, -6.5, hy + 6.5);
    c.closePath(); c.fill();
    // Sweeping white moustache & gentle smile tucked right beneath it
    c.strokeStyle = '#f8f6f2'; c.lineWidth = 2.3; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 1.1, hy + 4.8); c.quadraticCurveTo(s * 6, hy + 4.4, s * 10.5, hy + 8.2); c.stroke();
    }
    c.strokeStyle = '#8c4c38'; c.lineWidth = 1.25;
    c.beginPath(); c.arc(0, hy + 5.6, 2.4, .25, Math.PI - .25); c.stroke();

    // Imperial Mianguan Crown (冕冠): gold-trimmed black cap, flat mianban top board, gold hairpin, and swaying pearl strands (liu)
    c.fillStyle = '#241a1c'; c.strokeStyle = '#f2c234'; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(-10.5, hy - 18, 21, 8, [5, 5, 1, 1]); c.fill(); c.stroke();
    // Golden crown band with front dragon-pearl emblem
    c.fillStyle = '#f2c234'; c.fillRect(-11, hy - 12.5, 22, 3);
    ell(c, 0, hy - 11, 2.2, 2.2, '#7ad0a8');
    // Gold hairpin (ji) projecting horizontally
    c.strokeStyle = '#f2c234'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-14.5, hy - 15); c.lineTo(14.5, hy - 15); c.stroke();
    ell(c, -15, hy - 15, 1.8, 1.8, '#ffe680'); ell(c, 15, hy - 15, 1.8, 1.8, '#ffe680');
    // Flat mortarboard (mianban) with crimson underside & dark lacquered top
    c.fillStyle = '#b81824';
    c.beginPath(); c.moveTo(-18, hy - 18.5); c.lineTo(18, hy - 18.5); c.lineTo(15, hy - 22.5); c.lineTo(-15, hy - 22.5); c.closePath(); c.fill();
    c.fillStyle = '#1c1518'; c.strokeStyle = '#f2c234'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(-18.5, hy - 19.5); c.lineTo(18.5, hy - 19.5); c.lineTo(15.5, hy - 23.5); c.lineTo(-15.5, hy - 23.5); c.closePath(); c.fill(); c.stroke();

    // Hanging pearl-and-jade bead strands (liu 旒) along front brim, gently swaying
    for (let i = -3; i <= 3; i++) {
      const lx = i * 4.4, sway = sw * .45;
      c.strokeStyle = 'rgba(200,24,36,0.85)'; c.lineWidth = .9;
      c.beginPath(); c.moveTo(lx, hy - 18.5); c.lineTo(lx + sway, hy - 8.8); c.stroke();
      for (let b = 0; b < 3; b++) {
        const by = hy - 16.5 + b * 3.4, bx = lx + sway * ((b + 1) / 3);
        ell(c, bx, by, 1.15, 1.15, b === 1 ? '#88dcb4' : '#fff8e6');
      }
    }
  }

  function renderEmperorStrip(frames = 4) {
    const FW = 256, FH = 256, AX = 128, AY = 232, U = 2.5, SS = 2, W2 = FW * SS, H2 = FH * SS;
    const strip = document.createElement('canvas'); strip.width = FW * frames; strip.height = FH;
    const sc = strip.getContext('2d');
    const bodyCv = document.createElement('canvas'); bodyCv.width = W2; bodyCv.height = H2;
    const silCv = document.createElement('canvas'); silCv.width = W2; silCv.height = H2;
    const outCv = document.createElement('canvas'); outCv.width = W2; outCv.height = H2;
    const bc = bodyCv.getContext('2d'), lc = silCv.getContext('2d'), oc = outCv.getContext('2d');

    for (let f = 0; f < frames; f++) {
      const ph = (f / frames) * Math.PI * 2;
      bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, W2, H2);
      bc.setTransform(U * SS, 0, 0, U * SS, AX * SS, AY * SS);
      drawEmperorFigure(bc, ph);

      // Build crisp 5px #2a1712 outline around solid pixels (alpha > 140 so soft golden halo isn't outlined!)
      const imgD = bc.getImageData(0, 0, W2, H2), d = imgD.data;
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W2, H2);
      const silD = lc.createImageData(W2, H2), sd = silD.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 150) { sd[i] = 0x2a; sd[i + 1] = 0x17; sd[i + 2] = 0x12; sd[i + 3] = 255; }
      }
      lc.putImageData(silD, 0, 0);

      oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, W2, H2);
      const R = 4.5 * SS;
      for (const rad of [R, R * .55]) {
        const steps = rad === R ? 24 : 12;
        for (let k = 0; k < steps; k++) { const a = (k / steps) * Math.PI * 2; oc.drawImage(silCv, Math.cos(a) * rad, Math.sin(a) * rad); }
      }
      oc.drawImage(bodyCv, 0, 0);
      sc.drawImage(outCv, 0, 0, W2, H2, f * FW, 0, FW, FH);
    }
    return { canvas: strip };
  }

  return { ANIMALS, SKY, renderSpriteStrip, renderEmperorStrip, renderBackdrop, renderOgCard, renderAppIcon };
})();
