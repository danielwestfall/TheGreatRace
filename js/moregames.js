// More ways to play: the New Year postcard maker and Spot the difference between tellings.
// The relay race and time trials live on the Play page; their cards here link there.
(() => {
  const M = MINI, esc = M.esc, hit = M.hit, data = M.store;

  // =====================================================================
  // Postcard maker
  const CW = 1200, CH = 800;
  const BGS = [
    ['red', 'Red and gold'], ['night', 'Lantern night'], ['blossom', 'Spring blossoms'], ['snow', 'Winter steppe'], ['fields', 'Rice fields']
  ];
  const GREET = [
    ['Happy New Year!', '', 'English'],
    ['新年快乐', 'Xīnnián kuàilè · Happy New Year', 'Chinese (Mandarin)'],
    ['恭喜发财', 'Gōngxǐ fācái · Wishing you prosperity', 'Chinese'],
    ['Chúc mừng năm mới', 'Happy New Year', 'Vietnamese'],
    ['새해 복 많이 받으세요', 'Saehae bok mani badeuseyo · Receive many blessings in the new year', 'Korean'],
    ['あけましておめでとう', 'Akemashite omedetō · Happy New Year', 'Japanese'],
    ['Losar Tashi Delek', 'Good fortune for Losar', 'Tibetan'],
    ['Сар шинэдээ сайхан шинэлээрэй', 'Sar shinedee saikhan shineleerei · Have a good new month', 'Mongolian'],
    ['Наурыз мейрамы құтты болсын!', 'Nauryz meiramy qutty bolsyn · Happy Nauryz', 'Kazakh']
  ];
  const SYMS = [['lantern', 'Lantern'], ['envelope', 'Red envelope'], ['coin', 'Lucky coin'], ['blossom', 'Plum blossom'], ['orange', 'Mandarin orange'], ['fu', '福 Good fortune'], ['knot', 'Lucky knot']];
  function sym(c, k, s) { // drawn at the origin, about 100 x 100 at s = 1
    c.save(); c.scale(s, s);
    if (k === 'lantern') { c.strokeStyle = '#d4a017'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -62); c.lineTo(0, -46); c.stroke(); c.fillStyle = '#d4a017'; c.fillRect(-16, -48, 32, 10); c.fillRect(-16, 38, 32, 10);
      c.fillStyle = '#e8202f'; c.beginPath(); c.ellipse(0, -4, 42, 40, 0, 0, 7); c.fill(); c.strokeStyle = '#a3001b'; c.lineWidth = 2; for (const d of [-24, 0, 24]) { c.beginPath(); c.ellipse(0, -4, Math.abs(d) || 1, 40, 0, 0, 7); c.stroke(); }
      c.strokeStyle = '#d4a017'; c.lineWidth = 3; for (const d of [-8, 0, 8]) { c.beginPath(); c.moveTo(d, 48); c.lineTo(d, 70); c.stroke(); } }
    else if (k === 'envelope') { c.fillStyle = '#d4101e'; c.fillRect(-34, -48, 68, 96); c.fillStyle = '#b3001b'; c.beginPath(); c.moveTo(-34, -48); c.lineTo(0, -14); c.lineTo(34, -48); c.fill(); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(0, -12, 13, 0, 7); c.fill(); c.fillStyle = '#b3001b'; c.font = '700 16px serif'; c.textAlign = 'center'; c.fillText('福', 0, -6); c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.strokeRect(-26, 10, 52, 30); }
    else if (k === 'coin') { c.fillStyle = '#e0b23a'; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill(); c.strokeStyle = '#9a7411'; c.lineWidth = 4; c.stroke(); c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect; c.fillStyle = '#9a7411'; c.fillRect(-11, -11, 22, 22); c.fillStyle = '#f6d77a'; c.fillRect(-7, -7, 14, 14); c.strokeStyle = '#c99a2a'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke(); c.strokeStyle = '#c8102e'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -44); c.lineTo(0, -70); c.stroke(); }
    else if (k === 'blossom') { c.strokeStyle = '#5a3a28'; c.lineWidth = 6; c.beginPath(); c.moveTo(-60, 40); c.quadraticCurveTo(-10, 0, 50, -40); c.stroke(); [[-30, 18], [8, -6], [40, -34], [-4, 22]].forEach(([x, y], i) => { c.fillStyle = i % 2 ? '#f7a8c4' : '#f48fb1'; for (let j = 0; j < 5; j++) { const a = j * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8, 0, 7); c.fill(); } c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }); }
    else if (k === 'orange') { c.fillStyle = '#f08a24'; c.beginPath(); c.arc(0, 6, 40, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(-14, -8, 10, 0, 7); c.fill(); c.fillStyle = '#3f8a3a'; c.beginPath(); c.ellipse(14, -36, 18, 8, -.5, 0, 7); c.fill(); }
    else if (k === 'fu') { c.save(); c.rotate(Math.PI / 4); c.fillStyle = '#d4101e'; c.fillRect(-40, -40, 80, 80); c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.strokeRect(-34, -34, 68, 68); c.restore(); c.fillStyle = '#ffd34a'; c.font = '400 58px "Ma Shan Zheng", Fredoka, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', 0, 4); c.textBaseline = 'alphabetic'; }
    else if (k === 'knot') { c.strokeStyle = '#d4101e'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -46); c.lineTo(34, -12); c.lineTo(0, 22); c.lineTo(-34, -12); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(-17, -29); c.lineTo(17, 5); c.moveTo(17, -29); c.lineTo(-17, 5); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-6, 24); c.lineTo(-10, 66); c.moveTo(6, 24); c.lineTo(10, 66); c.stroke(); c.fillStyle = '#ffd34a'; c.fillRect(-10, 20, 20, 10); }
    c.restore();
  }
  function bg(c, k) {
    if (k === 'red') {
      const g = c.createLinearGradient(0, 0, CW, CH); g.addColorStop(0, '#c8122e'); g.addColorStop(.55, '#a40c24'); g.addColorStop(1, '#7a081a'); c.fillStyle = g; c.fillRect(0, 0, CW, CH);
      const hg = c.createRadialGradient(CW / 2, 260, 20, CW / 2, 260, 420); hg.addColorStop(0, 'rgba(255,226,145,.24)'); hg.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = hg; c.fillRect(0, 0, CW, CH);
      c.fillStyle = 'rgba(255,224,138,.12)'; for (let i = 0; i < 24; i++) { c.beginPath(); c.arc((i * 191) % CW, (i * 113) % CH, 18 + (i % 4) * 10, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,235,190,.12)'; c.beginPath(); c.moveTo(0, 640); c.quadraticCurveTo(320, 540, 680, 620); c.quadraticCurveTo(960, 680, CW, 575); c.lineTo(CW, CH); c.lineTo(0, CH); c.fill();
    }
    if (k === 'night') {
      const g = c.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#121838'); g.addColorStop(.6, '#2a1d4c'); g.addColorStop(1, '#4c2658'); c.fillStyle = g; c.fillRect(0, 0, CW, CH);
      c.fillStyle = '#fff6c8'; for (let i = 0; i < 80; i++) { c.globalAlpha = .35 + (i % 4) * .18; c.beginPath(); c.arc((i * 97) % CW, (i * 53) % 480, 1.2 + (i % 3) * .8, 0, 7); c.fill(); } c.globalAlpha = 1;
      const mg = c.createRadialGradient(990, 145, 16, 990, 145, 170); mg.addColorStop(0, 'rgba(255,244,195,.55)'); mg.addColorStop(1, 'rgba(255,244,195,0)'); c.fillStyle = mg; c.beginPath(); c.arc(990, 145, 170, 0, 7); c.fill();
      c.fillStyle = '#fff4c2'; c.beginPath(); c.arc(990, 145, 56, 0, 7); c.fill();
      c.fillStyle = 'rgba(20,18,48,.55)'; c.beginPath(); c.moveTo(0, 650); c.quadraticCurveTo(280, 555, 620, 625); c.quadraticCurveTo(920, 685, CW, 570); c.lineTo(CW, CH); c.lineTo(0, CH); c.fill();
    }
    if (k === 'blossom') {
      const g = c.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#fff0f5'); g.addColorStop(.6, '#fbd8e4'); g.addColorStop(1, '#f4b8cc'); c.fillStyle = g; c.fillRect(0, 0, CW, CH);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(0, 630); c.quadraticCurveTo(360, 545, 740, 615); c.quadraticCurveTo(1000, 660, CW, 585); c.lineTo(CW, CH); c.lineTo(0, CH); c.fill();
      c.fillStyle = 'rgba(240,128,168,.36)'; for (let i = 0; i < 48; i++) { c.beginPath(); c.ellipse((i * 211) % CW, (i * 89) % CH, 10, 5.5, i, 0, 7); c.fill(); }
    }
    if (k === 'snow') {
      const g = c.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#a8d2ee'); g.addColorStop(.55, '#dceef9'); g.addColorStop(1, '#f4f9fd'); c.fillStyle = g; c.fillRect(0, 0, CW, CH);
      c.fillStyle = 'rgba(155,185,218,.45)'; c.beginPath(); c.moveTo(0, 585); c.lineTo(240, 440); c.lineTo(480, 555); c.lineTo(790, 415); c.lineTo(1040, 545); c.lineTo(CW, 470); c.lineTo(CW, CH); c.lineTo(0, CH); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 620); c.quadraticCurveTo(300, 540, 640, 600); c.quadraticCurveTo(940, 650, CW, 560); c.lineTo(CW, CH); c.lineTo(0, CH); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 75; i++) { c.beginPath(); c.arc((i * 137) % CW, (i * 71) % 580, 2.5 + (i % 2) * 1.5, 0, 7); c.fill(); }
    }
    if (k === 'fields') {
      const g = c.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#a8daf0'); g.addColorStop(.5, '#eef8f0'); g.addColorStop(.52, '#9ad07c'); g.addColorStop(1, '#4c983c'); c.fillStyle = g; c.fillRect(0, 0, CW, CH);
      for (let r = 0; r < 5; r++) { const y = 465 + r * 58; c.fillStyle = r % 2 ? 'rgba(168,220,120,.45)' : 'rgba(110,178,84,.45)'; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(400, y - 28, 800, y + 14); c.quadraticCurveTo(1020, y + 32, CW, y - 8); c.lineTo(CW, CH); c.lineTo(0, CH); c.fill();
        c.strokeStyle = 'rgba(255,252,230,.55)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, y + 4); c.quadraticCurveTo(400, y - 24, 800, y + 18); c.quadraticCurveTo(1020, y + 36, CW, y - 4); c.stroke(); }
    }
    const gold = k === 'blossom' || k === 'snow' || k === 'fields' ? '#c8102e' : '#f2c230';
    c.strokeStyle = gold; c.lineWidth = 10; c.strokeRect(22, 22, CW - 44, CH - 44); c.lineWidth = 2; c.strokeRect(40, 40, CW - 80, CH - 80);
    for (const [cx, cy, sx, sy] of [[40, 40, 1, 1], [CW - 40, 40, -1, 1], [40, CH - 40, 1, -1], [CW - 40, CH - 40, -1, -1]]) {
      c.save(); c.translate(cx, cy); c.scale(sx, sy); c.strokeStyle = gold; c.lineWidth = 2; c.strokeRect(0, 0, 18, 18); c.strokeRect(6, 6, 18, 18); c.restore();
    }
  }
  const ink = k => k === 'red' || k === 'night' ? ['#fffaf0', '#ffe08a'] : ['#5a0a12', '#8a0a1e'];
  const MOVES = [['ArrowLeft', '← Left'], ['ArrowRight', '→ Right'], ['ArrowUp', '↑ Up'], ['ArrowDown', '↓ Down']];
  function postcard(root) {
    let card = data.card && data.card.items ? JSON.parse(JSON.stringify(data.card)) : null;
    if (card) { if (!BGS.some(b => b[0] === card.bg)) card.bg = 'red'; if (!GREET[card.greet]) card.greet = 1; card.items = card.items.filter(i => i.t === 'a' || SYMS.some(s => s[0] === i.k)); }
    if (!card) card = { bg: 'red', greet: 1, to: '', from: '', line: '', items: [{ t: 'a', k: TELL.T.sprites ? TELL.T.sprites[0] : 'rat', x: 860, y: 610, s: 2.6, f: 0 }, { t: 's', k: 'lantern', x: 160, y: 190, s: 1.2, f: 0 }, { t: 's', k: 'lantern', x: 1040, y: 190, s: 1.2, f: 0 }] };
    let sel = -1, drag = null, shown = '', last = 0;
    const animals = (TELL.T.sprites || ANIMALS.map(a => a.id)).filter((v, i, a) => a.indexOf(v) === i);
    const nameOf = id => { const i = (TELL.T.sprites || []).indexOf(id); return i >= 0 && TELL.T.lineup ? TELL.T.lineup[i] : id; };
    root.innerHTML = '<div class="pc-wrap"><div class="pc-tools">' +
      '<label>Background <select id="pc-bg">' + BGS.map(([k, n]) => '<option value="' + k + '">' + n + '</option>').join('') + '</select></label>' +
      '<label>Greeting <select id="pc-gr">' + GREET.map((g, i) => '<option value="' + i + '"' + (A11Y.mostly(g[0]) ? ' lang="' + A11Y.mostly(g[0]) + '"' : '') + '>' + esc(g[2] + ': ' + g[0]) + '</option>').join('') + '</select></label>' +
      '<label>To <input id="pc-to" maxlength="30" placeholder="Grandma"></label><label>Your message <input id="pc-line" maxlength="70" placeholder="Wishing you a lucky year!"></label><label>From <input id="pc-from" autocomplete="nickname" maxlength="30" placeholder="Your name"></label>' +
      '<h3>Add an animal</h3><div class="pc-add" id="pc-an">' + animals.map(id => '<button data-add="a:' + id + '" title="' + esc(nameOf(id)) + '"><img alt="' + esc(nameOf(id)) + '" src="' + M.pic(id) + '"></button>').join('') + '</div>' +
      '<h3>Add a New Year sticker</h3><div class="pc-add" id="pc-sy">' + SYMS.map(([k, n]) => '<button data-add="s:' + k + '" title="' + esc(n) + '"><canvas width="64" height="64" data-sym="' + k + '" aria-hidden="true"></canvas><span class="sr">' + esc(n) + '</span></button>').join('') + '</div>' +
      '</div><div class="pc-main"><canvas class="pc-cv" width="' + CW + '" height="' + CH + '" role="application" aria-label="Your New Year postcard. The arrow keys move the selected sticker."></canvas><p class="sr" role="status" id="pc-said"></p>' +
      '<div class="pc-sel row" aria-live="polite"></div>' +
      '<p class="row"><button class="btn" id="pc-dl">Download the picture</button> <button class="btn ghost" id="pc-share" hidden>Share</button> <button class="btn ghost" id="pc-new">Start a new card</button></p>' +
      '<p class="small">Drag stickers to move them, or select one and use the Move buttons. You can also make it bigger or smaller, flip it or remove it; with a keyboard, the arrow keys move it too. Your card stays on this device.</p></div></div>';
    const $ = s => root.querySelector(s), cv = $('.pc-cv'), c = cv.getContext('2d');
    root.querySelectorAll('canvas[data-sym]').forEach(x => { const g = x.getContext('2d'); g.translate(32, 34); sym(g, x.dataset.sym, .5); });
    $('#pc-bg').value = card.bg; $('#pc-gr').value = card.greet; $('#pc-to').value = card.to; $('#pc-from').value = card.from; $('#pc-line').value = card.line;
    const store = () => { data.card = card; M.keep(); };
    const draw = () => {
      bg(c, card.bg); const [a, b] = ink(card.bg), G = GREET[card.greet];
      card.items.forEach((it, i) => { c.save(); c.translate(it.x, it.y); if (it.f) c.scale(-1, 1);
        if (it.t === 'a') { c.scale(it.s, it.s); try { PLUSH.draw(c, it.k, 0, 0, 1.2, {}); } catch (e) {} } else sym(c, it.k, it.s);
        c.restore();
        if (i === sel) { const r = box(it); c.strokeStyle = '#1f5fb3'; c.lineWidth = 4; c.setLineDash([10, 8]); c.strokeRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); c.setLineDash([]); } });
      c.textAlign = 'center'; c.fillStyle = b; c.font = '600 34px Fredoka, sans-serif'; if (card.to) c.fillText('Dear ' + card.to + ',', CW / 2, 120);
      c.fillStyle = a; c.font = '700 ' + (G[0].length > 16 ? 62 : 84) + 'px Fredoka, "Ma Shan Zheng", sans-serif'; c.fillText(G[0], CW / 2, 230, CW - 160);
      if (G[1]) { c.font = '500 26px Nunito, Fredoka, sans-serif'; c.fillStyle = b; c.fillText(G[1], CW / 2, 278, CW - 200); }
      if (card.line) { c.font = '600 34px Fredoka, sans-serif'; c.fillStyle = a; c.fillText(card.line, CW / 2, 350, CW - 200); }
      if (card.from) { c.font = '600 32px Fredoka, sans-serif'; c.fillStyle = b; c.textAlign = 'left'; c.fillText('From ' + card.from, 80, CH - 80); }
      c.textAlign = 'right'; c.font = '600 18px Fredoka, sans-serif'; c.fillStyle = b; c.globalAlpha = .7; c.fillText('greatzodiacrace.com', CW - 70, CH - 62); c.globalAlpha = 1;
      selUI();
    };
    function box(it) { const h = it.t === 'a' ? 40 * it.s : 60 * it.s; return [it.x - h, it.y - (it.t === 'a' ? h * 1.6 : h), it.x + h, it.y + (it.t === 'a' ? h * .2 : h)]; }
    function selUI() {
      const it = card.items[sel], el = $('.pc-sel');
      const html = it ? '<b>Selected: ' + esc(it.t === 'a' ? nameOf(it.k) : SYMS.find(s => s[0] === it.k)[1]) + '</b> <button class="btn ghost small-btn" data-do="big">Bigger</button><button class="btn ghost small-btn" data-do="small">Smaller</button><button class="btn ghost small-btn" data-do="flip">Flip</button><button class="btn ghost small-btn" data-do="front">To the front</button><button class="btn ghost small-btn" data-do="del">Remove</button><button class="btn ghost small-btn" data-do="none">Done</button><span class="pc-mv" role="group" aria-label="Move the sticker"><span>Move:</span>' + MOVES.map(([k, t]) => '<button class="btn ghost small-btn" data-mv="' + k + '">' + t + '</button>').join('') + '</span>' : '<span class="small">Tap a sticker on the card to select it' + (card.items.length ? ', or pick one here: ' : '.') + '</span>' + card.items.map((it, i) => '<button class="btn ghost small-btn" data-pick="' + i + '">' + esc(it.t === 'a' ? nameOf(it.k) : SYMS.find(s => s[0] === it.k)[1]) + '</button>').join('');
      if (html === shown) return; shown = html; // nothing new to say: the buttons and the focus stay as they are
      A11Y.hold(el, () => { el.innerHTML = html; }, '.pc-sel [data-pick="' + Math.min(last, card.items.length - 1) + '"]', '#pc-an button');
      el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => act(b.dataset.do));
      el.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => move(b.dataset.mv, 40));
      el.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { sel = +b.dataset.pick; draw(); cv.focus(); });
    }
    // The same step for the arrow keys and the Move buttons. The sticker's own point always stays on the card.
    function move(k, st) {
      const it = card.items[sel], d = { ArrowLeft: [-1, 0, 'Moved left'], ArrowRight: [1, 0, 'Moved right'], ArrowUp: [0, -1, 'Moved up'], ArrowDown: [0, 1, 'Moved down'] }[k]; if (!it || !d) return false;
      it.x = Math.max(0, Math.min(CW, it.x + d[0] * st)); it.y = Math.max(0, Math.min(CH, it.y + d[1] * st)); store(); draw(); $('#pc-said').textContent = d[2] + (said++ % 2 ? '\u00a0' : ''); return true;
    }
    function act(d) {
      const it = card.items[sel]; if (!it && d !== 'none') return; last = Math.max(0, sel);
      if (d === 'big') it.s = Math.min(it.t === 'a' ? 6 : 3.5, it.s * 1.15); if (d === 'small') it.s = Math.max(it.t === 'a' ? .8 : .35, it.s / 1.15);
      if (d === 'flip') it.f = it.f ? 0 : 1; if (d === 'front') { card.items.splice(sel, 1); card.items.push(it); sel = card.items.length - 1; }
      if (d === 'del') { card.items.splice(sel, 1); sel = -1; } if (d === 'none') sel = -1;
      hit('click', .5); store(); draw();
    }
    root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const [t, k] = b.dataset.add.split(':'); card.items.push({ t, k, x: 300 + Math.random() * 600, y: t === 'a' ? 620 : 480 + Math.random() * 140, s: t === 'a' ? 2.2 : 1, f: 0 }); sel = card.items.length - 1; hit('click'); store(); draw(); });
    $('#pc-bg').onchange = e => { card.bg = e.target.value; store(); draw(); };
    $('#pc-gr').onchange = e => { card.greet = +e.target.value; store(); draw(); };
    [['#pc-to', 'to'], ['#pc-from', 'from'], ['#pc-line', 'line']].forEach(([q, k]) => $(q).oninput = e => { card[k] = e.target.value; store(); draw(); });
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * CW / r.width, (e.clientY - r.top) * CH / r.height]; };
    cv.tabIndex = 0; let said = 0; // the same words twice are read again only if the text differs
    cv.addEventListener('pointerdown', e => { const [x, y] = pt(e); sel = -1; for (let i = card.items.length - 1; i >= 0; i--) { const r = box(card.items[i]); if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) { sel = i; drag = { dx: x - card.items[i].x, dy: y - card.items[i].y }; cv.setPointerCapture(e.pointerId); break; } } draw(); });
    cv.addEventListener('pointermove', e => { if (!drag || sel < 0) return; const [x, y] = pt(e), it = card.items[sel]; it.x = Math.max(0, Math.min(CW, x - drag.dx)); it.y = Math.max(0, Math.min(CH, y - drag.dy)); draw(); });
    cv.addEventListener('pointerup', () => { if (drag) store(); drag = null; });
    cv.addEventListener('keydown', e => { const it = card.items[sel]; if (!it) return; 
      if (move(e.key, e.shiftKey ? 40 : 10)) e.preventDefault(); if (e.key === '+' || e.key === '=') act('big'); if (e.key === '-') act('small'); if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); act('del'); } });
    const blob = () => new Promise(r => { const was = sel; sel = -1; draw(); cv.toBlob(b => { sel = was; draw(); r(b); }, 'image/png'); });
    $('#pc-dl').onclick = async () => { INVITE.send.download(await blob(), 'new-year-card.png'); data.card = card; data.postcard = { best: (data.postcard && data.postcard.best || 0) + 1 }; M.keep(); dispatchEvent(new Event('card:sent')); };
    if (navigator.canShare && navigator.share) { $('#pc-share').hidden = false; $('#pc-share').onclick = async () => { const b = await blob(), f = new File([b], 'new-year-card.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'A New Year card' }).then(() => dispatchEvent(new Event('card:sent'))).catch(() => {}); }; }
    $('#pc-new').onclick = () => { if (!confirm('Start a new card? This one will be cleared.')) return; card = { bg: card.bg, greet: card.greet, to: '', from: card.from, line: '', items: [] }; sel = -1; $('#pc-to').value = ''; $('#pc-line').value = ''; store(); draw(); };
    draw(); if (document.fonts) document.fonts.ready.then(draw);
    const repaint = () => drag || draw(); addEventListener('assets:ready', repaint);
    return { root, get card() { return card; }, get sel() { return sel; }, stop() { removeEventListener('assets:ready', repaint); } };
  }

  // =====================================================================
  // Spot the difference: two tellings side by side
  const COUSIN = [['rat', 'mouse'], ['ox', 'cow'], ['goat', 'sheep'], ['rabbit', 'hare'], ['rooster', 'hen', 'bird'], ['pig', 'boar', 'wild boar']];
  const cousins = (a, b) => COUSIN.some(g => g.includes(a.toLowerCase()) && g.includes(b.toLowerCase()));
  function spot(root) {
    const base = TELLINGS.find(t => t.id === 'cn'), others = TELLINGS.filter(t => t.id !== 'cn' && t.id !== 'buddha' && t.lineup && t.sprites);
    let ri = 0, found = new Set(), wrong = 0, tries = 0;
    const clean = s => String(s).replace(/\*+$/, '');
    const diffs = T => T.lineup.map((n, i) => clean(n).toLowerCase() !== base.lineup[i].toLowerCase() ? i : -1).filter(i => i >= 0);
    root.innerHTML = '<p class="row"><label>Compare the Chinese telling with <select id="sp-t">' + others.map((t, i) => '<option value="' + i + '">' + esc(t.name.replace(/ telling$/, '')) + '</option>').join('') + '</select></label> <button class="btn ghost small-btn" id="sp-next">Next telling \u2192</button></p><div class="sp-body"></div>';
    const $ = s => root.querySelector(s);
    $('#sp-t').onchange = e => { ri = +e.target.value; reset(); };
    $('#sp-next').onclick = () => { ri = (ri + 1) % others.length; $('#sp-t').value = ri; reset(); };
    function reset() { found = new Set(); wrong = 0; tries = 0; if (!$('.sp-top')) $('.sp-body').innerHTML = '<div class="sp-top"></div><p class="sp-msg" role="status"></p><div class="sp-end"></div>'; draw(); }
    function row(T, clickable) {
      return '<div class="sp-row" data-tl="' + T.id + '" role="' + (clickable ? 'group' : 'list') + '" aria-label="' + esc(T.name) + '">' + T.lineup.map((n, i) => { const id = T.sprites[i], f = T !== base && found.has(i);
        return (clickable ? '<button class="sp-c' + (f ? ' found' : '') + '" data-i="' + i + '" aria-label="' + (i + 1) + ': ' + esc(clean(n)) + (f ? ', a difference you found' : '') + '">' : '<div role="listitem" class="sp-c' + (f ? ' found' : '') + '">') + '<span class="sp-n">' + (i + 1) + '</span><img alt="" src="' + M.pic(id) + '"><b>' + esc(clean(n)) + '</b>' + (clickable ? '</button>' : '</div>'); }).join('') + '</div>';
    }
    function draw(msg) {
      const T = others[ri], d = diffs(T), done = d.every(i => found.has(i));
      $('.sp-top').innerHTML = '<p><b>' + esc(base.name) + '</b></p>' + row(base, false) + '<p><b>' + esc(T.name) + '</b> <span class="small">(' + esc(T.where.split('.')[0]) + ')</span></p>' + row(T, !done);
      $('.sp-msg').innerHTML = (done ? '<b>All ' + d.length + ' found!</b>' : 'Tap each animal in the <b>' + esc(T.name) + '</b> that is different. Found ' + found.size + ' of ' + d.length + '.') + (msg ? ' ' + msg : '');
      $('.sp-end').innerHTML = (done ? '<ul class="sp-notes">' + d.map(i => { const a = base.lineup[i], b = clean(T.lineup[i]); return '<li><b>' + (i + 1) + '.</b> ' + esc(b) + ' instead of ' + esc(a) + '. ' + (cousins(a, b) ? 'A close cousin: many languages use one word for both, so the tellings name it differently.' : 'A different animal.') + '</li>'; }).join('') + '</ul><p class="row"><button class="btn" id="sp-go">Next telling</button> <a class="btn ghost" href="#tellings">Read about the tellings</a></p>' : '');
      root.querySelectorAll('.sp-c[data-i]').forEach(b => b.onclick = () => {
        const i = +b.dataset.i; if (found.has(i)) return; tries++;
        if (d.includes(i)) { found.add(i); hit('chime'); if (d.every(k => found.has(k))) { data.spot = data.spot || {}; data.spot[T.id] = 1; data.spot.best = Object.keys(data.spot).filter(k => k !== 'best').length; M.keep(); } draw(); const n = root.querySelector('.sp-c[data-i]:not(.found)') || root.querySelector('#sp-go'); n && n.focus(); }
        else { wrong++; hit('low'); b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 500); draw('The ' + clean(T.lineup[i]) + ' is the same in both. Keep looking!'); root.querySelector('.sp-c[data-i="' + i + '"]').focus(); }
      });
      const go = $('#sp-go'); if (go) go.onclick = () => { $('#sp-next').click(); A11Y.land('.sp-c[data-i]'); };
    }
    reset();
    return { root, get found() { return found.size; }, get done() { const d = diffs(others[ri]); return d.every(i => found.has(i)); }, stop() {} };
  }

  // =====================================================================
  const META = [
    { id: 'relay', group: 'more', href: '#relay', name: 'Relay race', han: '接力', from: 'On the Play page', pic: 'horse', blurb: 'Pick a team of three animals. Each runs a stage and hands over to the next.', about: [], ours: '', src: [] },
    { id: 'trials', group: 'more', href: '#trials', name: 'Time trials', han: '计时', from: 'On the Play page', pic: 'rabbit', blurb: 'Race one stage on your own, against the clock and your own ghost.', about: [], ours: '', src: [] },
    { id: 'postcard', group: 'more', name: 'Postcard maker', han: '贺卡', from: 'Make a New Year card', pic: 'rooster', unit: ' cards saved',
      blurb: 'Choose a background and a greeting in one of nine languages, add animals and New Year stickers, and download your card.',
      about: ['Sending New Year cards and greetings is part of the holiday in many places. Chinese families hang the character 福 (fú, good fortune), often upside down, because \u201cupside down\u201d (倒, dào) sounds like \u201carrived\u201d (到, dào): good fortune has arrived.', 'Red envelopes, lanterns, plum blossoms and mandarin oranges are lucky New Year symbols in Chinese and Vietnamese homes.'],
      ours: 'The greetings are common ones for each New Year; each language has many more. Check the spelling with a speaker before you send one to someone who reads that language.',
      src: [['Asia for Educators (Columbia): The Lunar New Year', 'https://afe.easia.columbia.edu/special/china_general_lunar.htm'], ['Wikipedia: Fu (character)', 'https://en.wikipedia.org/wiki/Fu_(character)'], ['Confucius Institute, The Open University: The character 福 explained', 'https://confucius-institute.open.ac.uk/sites/confucius-institute.open.ac.uk/files/files/%E7%A6%8F%20(fu)%20Chinese%20Character%20Explained%20.pdf']] },
    { id: 'spot', group: 'more', name: 'Spot the difference', han: '找不同', from: 'Compare the tellings', pic: 'vcat', unit: ' tellings compared',
      blurb: 'Line up two tellings side by side and find every animal that changes.',
      about: ['The twelve-year cycle is shared across much of Asia, but some places have their own animals: the Cat in Vietnam, the Snow leopard and the Snail in Kazakhstan, the Naga in Thailand, the Elephant in Lanna and Dai calendars, and more.', 'Some changes are really one animal named two ways. The Chinese character 羊 (yáng) can mean goat or sheep, and 鼠 (shǔ) rat or mouse, so tellings translate them differently.'],
      ours: 'The lineups come from this site\u2019s tellings pages, which list their own sources. The Chinese telling is used as the one to compare with only because it is the best known. No telling here is the right one or the wrong one.', src: [] }
  ];
  const ST = c => c;
  const TUTS = {
    postcard: [
      { t: 'Choose the look', hl: '.pc-tools', b: '<p>Pick a <b>background</b> and a <b>greeting</b>. Add who it is <b>to</b>, a <b>message</b> and who it is <b>from</b>.</p>' },
      { t: 'Add stickers', hl: '#pc-an', focus: '#pc-an button', b: '<p>Tap an animal or a New Year sticker to add it to the card.</p>', todo: 'Add a sticker.', until: c => c.card.items.length > 0 && c.sel >= 0 },
      { t: 'Move and resize', hl: '.pc-main', b: '<p>Drag a sticker on the card to move it. When one is selected (dashed box), the buttons under the card move it too, and <b>Bigger</b>, <b>Smaller</b>, <b>Flip</b> and <b>Remove</b> change it. With a keyboard: the arrow keys move it, <kbd>+</kbd> and <kbd>-</kbd> resize it.</p>' },
      { t: 'Save your card', hl: '#pc-dl', b: '<p><b>Download the picture</b> to keep it, print it, or send it to someone. Your card also stays on this device for next time.</p>', endLabel: 'Make my card' }
    ],
    spot: [
      { t: 'Two tellings, side by side', hl: '.sp-body', b: '<p>The top row is the Chinese telling. The second row is another telling. Some animals are the same; some are different.</p>' },
      { t: 'Find the differences', hl: '.sp-body', focus: '.sp-c[data-i]', b: '<p>Tap each animal in the <b>second row</b> that is different from the one above it. A wrong guess just shakes.</p>', todo: 'Find one difference.', until: c => c.found > 0 },
      { t: 'Learn what changed', hl: '.sp-body', b: '<p>When you find them all, each one is explained: is it a different animal, or a close cousin with a different name? Then try the next telling.</p>', endLabel: 'Keep playing' }
    ]
  };
  const FNS = { postcard, spot };
  META.forEach(m => M.add(m, FNS[m.id] || null, TUTS[m.id]));
})();
