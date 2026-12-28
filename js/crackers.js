// Firecracker chain: put the spare fireworks down, light one, and set off the whole street. The rules and the streets are in js/crackers-sim.js.
// The choices are on the page (.fc-m); the game fills the screen (dialog.pr.fc) and shares its frame and cards with Pack the raft (.pr).
(() => {
  const M = MINI, data = M.store, SIM = CRACKERS, calm = () => A11Y.calm(), TAU = Math.PI * 2;
  const rec = () => data.crackers || {}, mark = (k, v = 1) => { const r = data.crackers = data.crackers || {}; if (!(r[k] >= v)) { r[k] = v; M.keep(); } }; // 0-0 to 5-3: stars, s_0 to s_5: practices done

  // ---- every word the player reads. js/lang/ has the translations: sentences with a name or a number in them are patterns there.
  const WORDS = {
    lanes: ['Red String Row', 'Rocket Road', 'Double Bang Square', 'Ground Mouse Alley', 'Snowy Lane', 'Bamboo Bend'],
    surprise: 'Surprise street',
    friends: [['ox', 'dog'], ['monkey', 'horse'], ['tiger', 'rabbit'], ['rat', 'snake'], ['goat', 'pig'], ['dragon', 'rooster']],
    name: { s: 'string of firecrackers', w: 'damp string', r: 'rocket', k: 'double bang', m: 'ground mouse', b: 'bamboo bend' },
    // what each firework does, said when you tap it
    does: { s: 'A string sets off whatever is right beside it.', r: 'A rocket flies straight until it hits something.', k: 'A double bang jumps over one square and lands on the next.', m: 'A ground mouse skitters to the four corners.' },
    // practice streets, 5 squares wide. Each step allows one move: tap a square, put the spare on a square, turn it until it is `to`, or light.
    // miss: what to say when the chain is meant to stop there. Squares count from 0, along the rows.
    lessons: [
      { name: 'The basics', pic: 's', end: ['You\u2019ve got it!', 'Put the spares down, choose where to start, and light it. When the <b>whole street</b> goes off, Nian runs away.'], streets: [
        { map: '...../.sss./.....', done: 'One match, all three!', steps: [
          { tap: 6, say: 'Bangs scare Nian away! Tap this string to put your match there.' },
          { light: 1, say: 'The yellow ring shows what it will set off. Press Light it!' }] },
        { map: '...../ss.ss/.....', bag: 's', done: 'No more gap!', steps: [
          { tap: 5, say: 'This street has a gap. Let\u2019s see what happens. Tap here.' },
          { light: 1, say: 'Now press Light it!', miss: 'The spark couldn\u2019t cross the gap, so two didn\u2019t go off.' },
          { put: 7, say: 'You have a spare string. Drag it into the gap.' },
          { tap: 5, say: 'Now they all touch. Tap here to start.' },
          { light: 1, say: 'Light it!' }] },
        { map: '...../s>..s/.....', done: 'Start in the right place!', steps: [
          { tap: 9, say: 'It matters where you start. Try this end first.' },
          { light: 1, say: 'Nothing is beside it, so there\u2019s no yellow ring. Light it anyway!', miss: 'Only one went off. Its sparks had nothing beside them.' },
          { tap: 5, say: 'Now try the other end.' },
          { light: 1, say: 'This one sets off the rocket, and the rocket flies to the last string.' }] }] },
      { name: 'Rockets', pic: '>', end: ['Rockets fly straight', 'A rocket only goes the way it points. Tap your own rockets to turn them.'], streets: [
        { map: '...../s...s/.....', bag: 'r', done: 'Whoosh!', steps: [
          { put: 6, say: 'A rocket can cross a big gap. Drag it next to this string.' },
          { turn: 6, to: '>', say: 'It points up. Tap it to turn it toward the other string.' },
          { tap: 5, say: 'Now tap this string to start here.' },
          { light: 1, say: 'The string sets off the rocket. Light it!' }] }] },
      { name: 'Double bangs', pic: 'k', end: ['Double bangs jump', 'They skip the square beside them and set off the <b>next one along</b>.'], streets: [
        { map: '...../k.k.s/.....', done: 'Bang, bang!', steps: [
          { tap: 5, say: 'A double bang jumps over one square. Tap it to see where it lands.' },
          { light: 1, say: 'It skips the empty square and lands on the next one. Light it!' }] }] },
      { name: 'Ground mice', pic: 'm', end: ['Ground mice go to the corners', 'They never go straight ahead, only to the <b>four corners</b>.'], streets: [
        { map: '.s.s./..m../.s.s.', done: 'Skitter, skitter!', steps: [
          { tap: 7, say: 'A ground mouse runs to its four corners. Tap it to see.' },
          { light: 1, say: 'Four rings, one for each corner. Light it!' }] }] },
      { name: 'Damp strings', pic: 'w', end: ['Damp strings need two', 'Sparks must reach a damp string from <b>two</b> different fireworks. A match won\u2019t light it.'], streets: [
        { map: '.ss../.sw../.....', done: 'Two sparks did it!', steps: [
          { tap: 6, say: 'The snowy string is damp. It needs two sparks. Start with this one.' },
          { light: 1, say: 'One spark comes from the left and one from above. Light it!' }] }] },
      { name: 'Bamboo bends', pic: '1', end: ['Bends turn rockets', 'A rocket goes in one open end and comes out of the other. The bend itself doesn\u2019t need lighting.'], streets: [
        { map: '>..../...../..s..', bag: 'b', done: 'Round the corner!', steps: [
          { put: 2, say: 'The rocket will miss that string. Drag the bend into its path.' },
          { turn: 2, to: '3', say: 'Tap to turn it until one end faces the rocket and one the string.' },
          { tap: 0, say: 'Now tap the rocket. See the yellow path go round the corner?' },
          { light: 1, say: 'Light it!' }] }] }],
    guide: ['Drag the spare string to the gap, so that every string touches the next.', 'Good! Now tap any string to choose where your match goes.', 'Now press Light it!'],
    start: { bag: 'Put the spare ones down, then choose one to light.', none: 'No spares here. Tap one to see where its sparks go.' },
    wet: 'Too damp for a match. It needs sparks from two other fireworks.', bend: 'Bamboo turns a rocket round the corner.', wall: 'A barrel of water. Sparks stop here.', full: 'There\u2019s something there already.', empty: 'Pick up a spare one first.', none: 'All your spares are on the street. Drag one to move it.',
    held: (k, t) => `Tap an empty square for the ${WORDS.name[k]}.`, turned: 'Tap it again to turn it.', putFirst: n => n === 1 ? 'You still have a spare one. You may need it!' : `You still have ${n} spares. You may need them!`,
    stuck: 'Stuck? Press the light bulb. Each press puts one spare in the right place.',
    hintPut: k => `Try the ${WORDS.name[k]} here.`, hintLight: 'Everything is in place. Light this one!',
    miss: n => n === 1 ? 'One didn\u2019t go off. No spark reached it.' : `${n} didn\u2019t go off. No spark reached them.`, missDamp: n => (n === 1 ? 'A damp one got only one spark. It needs two.' : 'The damp ones got only one spark each. They need two.'), missBoth: (n) => `${n} didn\u2019t go off. A damp one got one spark, but it needs two.`,
    splash: 'The whole street!', ran: 'Nian ran away!', match: n => 'Match ' + n,
    end: { 3: 'One match!', 2: 'Boom! All gone!', 1: 'You did it!' }, how: (n, h) => h ? 'You had a hint. With one match and no hints, you get three stars.' : n === 1 ? 'You set off the whole street with one match.' : `You used ${n} matches. One match earns three stars${n > 3 ? ', and two or three earn two' : ''}.`,
    facts: [
      ['Bangs came from bamboo', 'More than 1,800 years ago, people threw bamboo into the fire because it burst with a loud bang. A Chinese word for firecracker, baozhu, still means \u201cexploding bamboo\u201d.'],
      ['Why all the noise?', 'In the story, a monster called Nian came out on New Year\u2019s Eve. Villagers found that the bang of burning bamboo frightened it away.'],
      ['Leave the red paper', 'Firecrackers leave the ground covered in red paper. Many families don\u2019t sweep it up straight away, so as not to sweep away good luck.'],
      ['The mouse that scared an empress', 'The ground mouse is real! A Chinese book from 1264 tells how one, called a \u201cground rat\u201d, startled the emperor\u2019s mother at a feast. It is one of the first things we know of that moved by rocket power.'],
      ['Strings are very old', 'Song dynasty firecracker makers (960 to 1279) rolled gunpowder in paper tubes, and strung them together so they went off one after another.']],
    safe: 'Real firecrackers are dangerous, and many Chinese cities limit or ban them. Leave them to grown-ups at a proper display. Here you can set off as many as you like!'
  };

  // ---- the pictures. Nothing here knows the rules, only the letters of the fireworks.
  const ART = (() => {
    const INK = '#2a1410', { beast, lantern, house, TREE } = NIANGATE.ART; // the Nian, the houses and the trees are those of Nian at the gate
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
    const C = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, E = (c, x, y, a, b, q = 0) => { c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); };
    const fs = (c, f, w = 3) => { if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
    const path = (c, d, f, w = 3, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = s; c.stroke(p); } };
    const SZ = 240 / 256; // where the feet are in the 256 px picture
    function animal(c, k, f, x, y, s, jump) {
      const id = k === 'goat' ? YANG.form : k, e = ASSETS.sprite(id, 'jump'), A = e && e.anims, i = A && (jump && ASSETS.loaded(A.jump.img) ? A.jump.img : ASSETS.loaded(A.idle.img) ? A.idle.img : null);
      if (i) c.drawImage(i, (f % (i === A.jump.img ? 2 : 4)) * 256, 0, 256, 256, x - s / 2, y - s * SZ, s, s); else { c.save(); c.translate(x, y); c.scale(s / 102, s / 102); PLUSH.draw(c, id, 0, 0, 0, { static: true }); c.restore(); }
    }
    const dot = (c, x, y, r, f) => { C(c, x, y, r); c.fillStyle = f; c.fill(); };

    // ---- the fireworks, drawn 64 wide around their middle
    const RED = '#e0262e', GOLD = '#ffd23a';
    const tube = (c, x, y, w, h, q, f = RED) => { c.save(); c.translate(x, y); c.rotate(q); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); fs(c, f, 2.6); c.fillStyle = GOLD; c.fillRect(-w / 2 + 1.3, -h / 2 + 2.6, w - 2.6, 3.4); c.restore(); };
    function string(c) { path(c, 'M0 -25 L0 21', null, 3); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) tube(c, s * 9, -12 + i * 13, 11, 18, -s * .45); path(c, 'M0 -25 q7 -3 8 2', null, 2.4, '#7a5236'); }
    function damp(c) { c.save(); string(c); c.restore(); path(c, 'M-21 -6 Q-24 -21 -9 -22 Q-2 -30 7 -23 Q23 -23 21 -7 Q15 -1 11 -8 Q6 0 1 -8 Q-5 1 -10 -7 Q-16 0 -21 -6Z', '#fff', 2.6); path(c, 'M15 11 q-7 9 0 12 q7 -3 0 -12Z', '#6cc0ee', 2.2); }
    function rocket(c) { path(c, 'M0 8 L0 28', null, 5); path(c, 'M0 8 L0 28', null, 2, '#c99a5a'); path(c, 'M-9 4 L-16 16 L-8 13Z M9 4 L16 16 L8 13Z', GOLD, 2.6); c.beginPath(); c.roundRect(-9, -13, 18, 28, 4); fs(c, RED, 2.8); c.fillStyle = '#fff'; c.fillRect(-7.6, -5, 15.200, 4.5); c.fillStyle = GOLD; c.fillRect(-7.6, 3, 15.2, 4.5); path(c, 'M-12 -12 Q-6 -20 0 -30 Q6 -20 12 -12Z', '#2f7d6e', 2.8); }
    function dbl(c) { E(c, 0, 20, 18, 6); c.fillStyle = 'rgba(20,10,40,.25)'; c.fill(); c.beginPath(); c.roundRect(-12, -2, 24, 23, 4); fs(c, RED, 2.8); c.beginPath(); c.roundRect(-12, -23, 24, 21, 4); fs(c, GOLD, 2.8); path(c, 'M-12 -2 L12 -2', null, 3); for (const y of [-12.500, 9.5]) { C(c, 0, y, 5); fs(c, y < 0 ? RED : GOLD, 2.2); } path(c, 'M5 -23 q3 -8 9 -5', null, 2.4, '#7a5236'); }
    function mouse(c) { C(c, 0, 2, 17); fs(c, '#8d8fa8', 2.8); C(c, 0, 2, 10.5); c.lineWidth = 3; c.strokeStyle = RED; c.stroke(); C(c, 0, 2, 5); fs(c, GOLD, 2); for (const x of [-1, 1]) { C(c, x * 13, -14, 7.5); fs(c, '#8d8fa8', 2.6); C(c, x * 13, -14, 3.4); c.fillStyle = '#ffb3b8'; c.fill(); dot(c, x * 6.5, -8, 2.3, INK); } path(c, 'M14 13 q12 2 9 12', null, 2.6); C(c, 0, -5.5, 2); c.fillStyle = '#ff8c94'; c.fill(); }
    function bend(c) { // open at the top and at the right
      const p = 'M0 -31 Q0 0 31 0'; path(c, p, null, 25); path(c, p, null, 19.500, '#6fae4e'); path(c, 'M-4 -30 Q-3 5 30 5', null, 3, '#a5d67c'); path(c, 'M-10 -24 L10 -24 M24 -10 L24 10 M-5 -3 L9 -13', null, 2.4, '#3d6b2a'); for (const [x, y, w, h] of [[-13, -33, 26, 6], [27, -13, 6, 26]]) { c.beginPath(); c.roundRect(x, y, w, h, 2); fs(c, '#8fca66', 2.4); } }
    function barrel(c) { E(c, 0, 20, 22, 7); c.fillStyle = 'rgba(20,10,40,.28)'; c.fill(); path(c, 'M-18 -16 Q-24 2 -17 19 Q0 25 17 19 Q24 2 18 -16Z', '#a9713f', 3); path(c, 'M-8 -13 Q-11 4 -8 21 M8 -13 Q11 4 8 21', null, 2, '#7a4a26'); path(c, 'M-21 -4 Q0 3 21 -4 M-20 10 Q0 17 20 10', null, 4.5); path(c, 'M-21 -4 Q0 3 21 -4 M-20 10 Q0 17 20 10', null, 2, '#c9ced8'); E(c, 0, -16, 18, 7); fs(c, '#4a9cc4', 2.8); path(c, 'M-8 -17 q5 -3 10 0', null, 2, '#bfe6f5'); }
    const nubs = (c, k) => { c.fillStyle = '#ffd23a'; const tri = (x, y, q) => { c.save(); c.translate(x, y); c.rotate(q); c.beginPath(); c.moveTo(0, -4); c.lineTo(4.5, 3); c.lineTo(-4.5, 3); c.closePath(); fs(c, '#ffd23a', 1.6); c.restore(); }; for (let i = 0; i < 4; i++) { const q = i * TAU / 4, x = Math.sin(q), y = -Math.cos(q); if (k === 's' || k === 'w') tri(x * 28, y * 28, q); if (k === 'k') { tri(x * 29, y * 29, q); tri(x * 23, y * 23, q); } if (k === 'm') tri((x - y) * 25, (x + y) * 25, q + TAU / 8); } };
    function piece(c, ch, x, y, s, o = {}) { const k = SIM.kind(ch); c.save(); c.translate(x, y); c.scale(s / 72, s / 72); c.lineJoin = c.lineCap = 'round'; if (o.alpha) c.globalAlpha = o.alpha; if (o.nubs) nubs(c, k); if (o.rot) c.rotate(o.rot);
      if (k === 'r') { c.rotate(SIM.ROCK.indexOf(ch) * TAU / 4); rocket(c); } else if (k === 'b') { c.rotate(SIM.BEND.indexOf(ch) * TAU / 4); bend(c); } else ({ s: string, w: damp, k: dbl, m: mouse, '#': barrel })[k](c); c.restore(); }
    function burnt(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 72, s / 72); c.lineJoin = 'round'; E(c, 0, 4, 21, 13); c.fillStyle = 'rgba(30,14,24,.35)'; c.fill(); for (const [a, b, q] of [[-9, 2, .9], [7, 7, -.6], [3, -6, 1.7]]) { c.save(); c.translate(a, b); c.rotate(q); c.beginPath(); c.roundRect(-5, -8, 10, 16, 3); fs(c, '#6b3a3e', 2); c.restore(); } c.restore(); }
    function spark(c, x, y, r, t) { c.lineCap = 'round'; for (const [w, f, q] of [[r * .5, '#ff8a1e', 1], [r * .22, '#fff6c8', .8]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); for (let a = 0; a < 6; a++) { const z = a * TAU / 6 + t * 7, l = r * q * (1 + .3 * Math.sin(t * 40 + a * 2)); c.moveTo(x, y); c.lineTo(x + Math.cos(z) * l, y + Math.sin(z) * l); } c.stroke(); } dot(c, x, y, r * .4, '#fff'); }

    // ---- the street itself: sky, hills, houses along the top, and paving. Drawn once.
    const PLACE = [
      { sky: ['#2b2a6b', '#e58a6a'], hill: '#4a3f7d', g: '#8f6c86', a: '#d9b48f', b: '#cfa680', e: '#8a5f56', tree: 'plum' },
      { sky: ['#1f3a6e', '#f0a35e'], hill: '#3d5a86', g: '#7a7f98', a: '#dcc49a', b: '#d1b688', e: '#85694c', tree: 'plum' },
      { sky: ['#4a1f5c', '#f07a5a'], hill: '#6e3a70', g: '#9a5f68', a: '#e2b592', b: '#d7a581', e: '#8c4f4c', tree: 'pine' },
      { sky: ['#1c2352', '#7a6fb8'], hill: '#363c78', g: '#5c6296', a: '#b3b2d2', b: '#a4a4c8', e: '#4d4c80', tree: 'pine', dark: 1 },
      { sky: ['#4f74b0', '#d6e4f4'], hill: '#93aed0', g: '#c3d5ea', a: '#eef4fb', b: '#e0eaf6', e: '#96adc9', tree: 'pine', snow: 1 },
      { sky: ['#1f5a5e', '#e9c67a'], hill: '#3f7a6c', g: '#7f9f72', a: '#e0cf9c', b: '#d5c28b', e: '#7f7446', tree: 'bamboo' }];
    function back(W, H, D, n, top, gy) { // top: where the sky starts, gy: where the houses stand
      const P = PLACE[n], s = canvas(W * D, H * D), c = s.getContext('2d', { alpha: false }); c.scale(D, D); c.lineJoin = c.lineCap = 'round'; let g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, gy + 2);
      let q = 77 + n * 31; const R = () => (q = q * 16807 % 2147483647) / 2147483647; if (!P.snow) for (let i = 0; i < W / 9; i++) dot(c, R() * W, R() * gy * .7, .7 + R(), 'rgba(255,255,255,.75)'); dot(c, W * .82, gy * .3, 15, P.snow ? '#fff' : '#fff2c4');
      c.fillStyle = P.hill; c.beginPath(); c.moveTo(0, gy); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, gy - 34 - Math.sin(x * .013 + n) * 18 - Math.sin(x * .031) * 9); c.lineTo(W + 20, gy); c.fill();
      c.fillStyle = P.g; c.fillRect(0, gy, W, H - gy); for (let i = 0; i < W * (H - gy) / 5200; i++) { E(c, R() * W, gy + 12 + R() * (H - gy), 12 + R() * 18, 4 + R() * 5); c.fillStyle = i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(20,10,50,.07)'; c.fill(); }
      const hs = Math.max(.62, Math.min(1.5, (gy - top) / 74)); let i = 0; for (let x = 30 * hs; x < W + 40; x += 92 * hs, i++) { c.save(); c.translate(x, gy); c.scale(hs, hs); house(c, 62, i + n); if (P.snow) path(c, 'M-24 -49 Q-14 -57 0 -54 Q14 -58 24 -49 Q16 -44 9 -48 Q2 -43 -6 -48 Q-15 -43 -24 -49Z', '#fff', 2.2); c.translate(46, 0); if (i % 2) { path(c, 'M0 0 L0 -44 L10 -44', null, 5); c.translate(10, -30); c.scale(.42, .42); lantern(c); } else { c.scale(.7, .7); TREE[P.tree](c, { snow: P.snow, dark: P.dark }); } c.restore(); }
      c.strokeStyle = 'rgba(42,20,16,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, gy + 1); c.lineTo(W, gy + 1); c.stroke(); return s;
    }
    function side(c, x, y, s, n, i) { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; const P = PLACE[n]; i % 3 === 1 ? house(c, 66, i + n) : TREE[P.tree](c, { snow: P.snow, dark: P.dark }); c.restore(); }
    function grid(c, x, y, cell, w, h, n) { const P = PLACE[n], m = 7; c.beginPath(); c.roundRect(x - m, y - m, w * cell + m * 2, h * cell + m * 2, 14); c.fillStyle = P.e; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { c.beginPath(); c.roundRect(x + i * cell + 1.5, y + j * cell + 1.5, cell - 3, cell - 3, 7); c.fillStyle = (i + j) % 2 ? P.a : P.b; c.fill(); } }
    function nian(c, x, y, s, run, look) { c.save(); c.translate(x, y); c.scale(-s, s); beast(c, 'great', run, look === 'scared', look === 'roar'); c.restore(); }
    function hand(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); path(c, 'M0 0 L0 24 L6 19 L11 29 L16 27 L11 17 L19 17Z', '#fff', 2.5); c.restore(); }
    const url = {}, pic = ch => url[ch] || (url[ch] = (() => { const v = canvas(176, 176); piece(v.getContext('2d'), ch, 88, 88, 176, { nubs: 1 }); return v.toDataURL(); })());
    return { animal, piece, burnt, spark, back, side, grid, nian, hand, pic, dot, canvas, INK };
  })();

  const WAYS = ['up', 'right', 'down', 'left'], PICS = ['s', '>', 'k', 'm', 'w', '1']; // the new thing in each street
  const starPic = on => '<svg' + (on ? ' class="on"' : '') + ' viewBox="0 0 24 24"><path d="M12 2l3 7 7.5.6-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5L9 9z"/></svg>', stars = (n, o = '') => '<span class="pr-st"' + (o || ' role="img" aria-label="' + n + ' of 3 stars"') + '>' + [1, 2, 3].map(i => starPic(i <= n)).join('') + '</span>';

  function crackers(root) {
    root.innerHTML = '<div class="pr-m fc-m"><canvas class="pr-stage" width="720" height="360" aria-hidden="true"></canvas><div class="pr-panel"><p class="pr-lead">Light one. Set off the whole street!</p><div class="fc-lanes"></div><div class="fc-two"><button class="btn fc-how" type="button">How to play</button><button class="btn ghost fc-sup" type="button">Surprise street</button></div></div><details class="fc-learn"><summary>Practice each firework</summary><div class="fc-pick"></div></details></div>' +
      '<dialog class="pr fc" aria-label="Firecracker chain"><canvas class="pr-c" tabindex="0" role="application" aria-label="The street. Arrow keys move, Enter puts down or chooses, 1 to 4 pick a spare, T turns, Backspace takes back, L lights."></canvas>' +
      '<div class="pr-hud"><div class="pr-top"><button class="pr-sq" data-b="menu" type="button" aria-label="Back to all streets"><svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg></button><b class="pr-when"></b><span class="pr-wet fc-n"></span><button class="btn ghost fc-skip" type="button" hidden>Skip</button><button class="pr-sq fc-hint" type="button" aria-label="Hint"><svg viewBox="0 0 24 24"><path d="M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8zM10 21h4"/></svg></button><button class="pr-sq" data-b="sound" type="button"></button></div><p class="pr-say fc-say" role="status"></p><p class="sr fc-at" role="status"></p></div>' +
      '<div class="fc-bar"><div class="fc-tray"></div><button class="btn ghost fc-turn" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2-5M18 3v5h-5"/></svg><span>Turn it</span></button><button class="btn fc-light" type="button">Light it!</button></div>' +
      '<div class="pr-splash" hidden></div><div class="pr-veil" hidden><div class="pr-card" role="dialog" aria-modal="true" aria-labelledby="fc-card-t" tabindex="-1"></div></div></dialog>';
    const Q = s => root.querySelector(s), D = Q('.fc'), $ = s => D.querySelector(s), cv = $('.pr-c'), c = cv.getContext('2d'), stop = new AbortController(), listen = (el, k, f) => el.addEventListener(k, f, { signal: stop.signal });
    let W = 0, H = 0, dpr = 1, cell = 60, gx = 0, gy = 0, ty = 90, ns = 1, hudH = 0, bg = null, paper = null, flat = false, mode = 'menu', gen = 0, t = 0, raf = 0;
    let L = null, S = null, own = {}, bag = [], sel = -1, arm = -1, drag = null, cur = -1, tries = 0, hinted = false, guide = -1; // L: the street, S: what is on it now, own: spares put down, arm: the spare picked up
    let run = null, bits = [], gone = {}, shake = 0, nx = 0, nianAway = 0, fail = null, count = 0, les = null;
    // Waiting goes by the game's own clock, so it is slower when the player asked for that.
    let due = []; const later = (s, f) => due.push([t + s, f]);
    const say = s => { $('.fc-say').textContent = s; };
    const at = i => ({ x: gx + (i % S.w + .5) * cell, y: gy + (Math.floor(i / S.w) + .5) * cell });

    // ---- sounds of its own: cracks, whistles and booms, louder and higher as the chain grows
    const SND = (() => { let a = null, out, buf, vol; const NOTE = [0, 2, 4, 7, 9];
      const on = () => { if (AUDIO.muted) return 0; if (a) vol.gain.value = .5 * A11Y.get('fx') / 100; if (!a) { const X = window.AudioContext || window.webkitAudioContext; if (!X) return 0; a = new X(); out = a.createDynamicsCompressor(); vol = a.createGain(); vol.gain.value = .5 * A11Y.get('fx') / 100; out.connect(vol); vol.connect(a.destination); buf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (a.state === 'suspended') a.resume(); return 1; };
      const hiss = (t, dur, f, v, type = 'bandpass') => { const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(q); q.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur); };
      const tone = (t, dur, f, f2, v, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur); };
      return { off() { if (a) a.close(); a = null; }, pop(k, n) { A11Y.heard('bang'); if (!on()) return; const t = a.currentTime + .01, f = 294 * Math.pow(2, (Math.floor(n / 5) * 12 + NOTE[n % 5]) / 12 / (n > 14 ? 1.2 : 1)); tone(t, .3, f, f * .99, .22, 'triangle');
        if (k === 's' || k === 'w') for (let i = 0; i < 6; i++) hiss(t + i * .055 + Math.random() * .02, .05, 1500 + Math.random() * 2500, .7); if (k === 'r') { tone(t, .4, 500, 1900, .1); hiss(t, .4, 3000, .25); } if (k === 'k') { tone(t, .25, 150, 45, .9); hiss(t, .12, 900, .8); tone(t + .4, .25, 200, 60, .8); hiss(t + .4, .15, 2200, .8); } if (k === 'm') { tone(t, .4, 900, 1500, .1, 'square'); hiss(t, .4, 4200, .25); } },
        match() { A11Y.heard('match'); if (on()) hiss(a.currentTime, .4, 3500, .4, 'highpass'); }, fizz() { A11Y.heard('fizz'); if (on()) hiss(a.currentTime, .3, 5000, .2, 'highpass'); }, sad() { A11Y.heard('low'); if (on()) { const t = a.currentTime; tone(t, .25, 330, 290, .2, 'triangle'); tone(t + .22, .4, 247, 200, .2, 'triangle'); } } }; })();

    // ---- where things go
    function layout() {
      if (!D.open || !S) return; W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; flat = H < 500 && W > 559; const css = getComputedStyle(D), safe = k => parseFloat(css.getPropertyValue(k)) || 0, sb = safe('--sb');
      if (flat) { cell = Math.min((H - 24 - sb) / S.h, 58, (W - 380 - safe('--sl') - safe('--sr')) / S.w); D.style.setProperty('--gw', cell * S.w + 14 + 'px'); gx = (W - cell * S.w) / 2; gy = (H - sb - cell * S.h) / 2; const h = $('.pr-hud').getBoundingClientRect().bottom; ty = H - 16 - sb; ns = Math.max(.3, Math.min(.72, (H - h - 34) / 130)); bg = back(lane(), H - 100 - sb, H - 38 - sb); }
      else { const top = $('.pr-hud').getBoundingClientRect().bottom, bot = $('.fc-bar').getBoundingClientRect().top - 12, strip = Math.max(52, Math.min(150, (bot - top) * .19)); cell = Math.min((W - 26) / S.w, (bot - top - strip - 18) / S.h, 92); const room = bot - top - cell * S.h - 14, sc = Math.max(strip, Math.min(room * .8, 190)); ty = top + sc; gx = (W - cell * S.w) / 2; gy = ty + 10 + Math.max(0, (bot - ty - 14 - cell * S.h) / 2); ns = Math.min(1.25, (ty - top) / 138); bg = back(lane(), top, ty - 10); }
      const g = bg.getContext('2d'); if (!flat && gx > 90) for (let k = 0; k < 2; k++) for (let y = ty + 90, i = 0; y < H + 20; y += 104, i++) for (let x = gx - 62; x > -40; x -= 118) ART.side(g, k ? W - x : x, y + (i % 2) * 14, 1.15, lane(), i + k + Math.round(x / 118) + 3); ART.grid(g, gx, gy, cell, S.w, S.h, lane()); paper = ART.canvas(W, H);
    }
    const back = (n, top, y) => ART.back(W, H, dpr, n, top, y), lane = () => L ? L.a : 0;
    const slots = () => { const r = $('.fc-tray').getBoundingClientRect(), n = Math.max(1, bag.length), v = flat && r.width < n * 62, s = Math.min(62, v ? r.height / n : r.width / n, r.height); return bag.map((k, i) => v ? { x: r.left + r.width / 2, y: r.top + r.height / 2 + (i - (n - 1) / 2) * s, s } : { x: flat ? r.left + r.width / 2 + (i - (n - 1) / 2) * s : r.left + s * (i + .5), y: r.top + r.height / 2, s }); };
    const cellAt = (x, y) => { const a = Math.floor((x - gx) / cell), b = Math.floor((y - gy) / cell); return a < 0 || b < 0 || a >= S.w || b >= S.h ? -1 : b * S.w + a; };

    // ---- playing
    function begin(a, b, lesson) { // a street (0 to 5) and its puzzle, a surprise (a = -1, b = its number), or a practice
      gen++; due = []; mode = 'play'; les = lesson || null; D.classList.toggle('lesson', !!les); shut(); show(); $('.pr-splash').hidden = true;
      if (les) { const q = WORDS.lessons[les.set].streets[les.n]; L = { a: les.set, b: 0, map: q.map, bag: q.bag || '', sol: q.map }; } else if (a < 0) { const Q = SIM.surprise(b); L = { a: b % 6, b, sup: 1, ...Q }; } else { const q = SIM.STREETS[a][b]; L = { a, b, map: q[0], bag: q[1], sol: q[2], start: q[3] }; }
      S = SIM.read(L.map); own = {}; bag = [...L.bag]; sel = arm = cur = -1; drag = run = fail = null; tries = 0; hinted = false; fly = []; gone = {}; bits = []; count = 0; nianAway = 0; nx = 0; guide = !les && a === 0 && b === 0 && !rec()['0-0'] ? 0 : -1;
      $('.pr-when').textContent = les ? WORDS.lessons[les.set].name : L.sup ? WORDS.surprise : `${WORDS.lanes[L.a]}\u00a0${L.b + 1}`; say(guide === 0 ? WORDS.guide[0] : L.bag ? WORDS.start.bag : WORDS.start.none); bar(); sound(); $('.fc-say').style.minHeight = ''; hudH = $('.pr-hud').offsetHeight; layout(); AUDIO.init(); AUDIO.play('city'); ASSETS.warmSprites(WORDS.friends[lane()].map(k => k === 'goat' ? YANG.form : k)); cv.focus({ preventScroll: true });
      if (les) tell();
    }
    // ---- practice streets: one move at a time, and only that move works
    const want = () => les && WORDS.lessons[les.set].streets[les.n].steps[les.step];
    function tell() { const w = want(); if (!w) return; if (w.put !== undefined || w.turn !== undefined) sel = w.turn !== undefined ? w.turn : -1; say(w.say); bar(); }
    function done() { les.step++; tell(); }
    function nudge() { const w = want(); if (!w) return; AUDIO.fx('beep'); say(w.say); const e = $('.fc-say'); e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }
    function lessonTap(i) { const w = want(); if (w.tap === i) { choose(i); done(); } else if (w.turn === i) { S.g[i] = SIM.turn(S.g[i]); AUDIO.fx('beep'); if (S.g[i] === w.to) done(); } else if (w.put === i) { put(0, i); done(); } else nudge(); }
    function learn(set, then) { begin(0, 0, { set, n: 0, step: 0, then: then || leave }); }
    function learned() { const q = les; if (q.n + 1 < WORDS.lessons[q.set].streets.length) { begin(0, 0, { ...q, n: q.n + 1, step: 0 }); return; } mark('s_' + q.set); $('.pr-splash').hidden = true; const e = WORDS.lessons[q.set].end;
      card('<div class="pr-pics"><img src="' + ART.pic(WORDS.lessons[q.set].pic) + '" alt=""></div><h2 id="fc-card-t">' + e[0] + '</h2><p>' + e[1] + '</p>', [q.then === leave ? ['All streets', leave] : ['Play now', q.then], ['Practice again', () => begin(0, 0, { ...q, n: 0, step: 0 }), 1]]); }
    const enter = (a, b) => { if (!rec()['s_' + a] && (a || !rec()['0-0'])) learn(a, () => begin(a, b)); else begin(a, b); };
    function bar() { const p = mode === 'play'; $('.fc-n').textContent = run ? `${count} of ${run.total}` : WORDS.match(tries + (p ? 1 : 0)); $('.fc-n').setAttribute('aria-label', run ? '' : 'This is match number ' + (tries + 1)); const ok = p && sel >= 0 && SIM.boom(S.g[sel]) && S.g[sel] !== 'w' && (!les || !!(want() || {}).light); $('.fc-light').setAttribute('aria-disabled', !ok); $('.fc-light').classList.toggle('go', ok && !bag.length); $('.fc-n').hidden = !!les && !run; $('.fc-skip').hidden = !les; $('.fc-hint').hidden = !!les; $('.fc-hint').classList.toggle('glow', stuck()); if (les) $('.fc-light').classList.toggle('go', p && !!(want() || {}).light); $('.fc-turn').hidden = !(p && !les && sel >= 0 && own[sel] && SIM.turns(S.g[sel])); $('.fc-light').textContent = run ? 'Boom!' : 'Light it!'; }
    function choose(i) { const ch = S.g[i], k = SIM.kind(ch); sel = i; arm = -1; AUDIO.fx('beep'); if (k === 'w') say(WORDS.wet); else if (k === 'b') say(WORDS.bend + (own[i] ? ' ' + WORDS.turned : '')); else if (guide >= 0 && !bag.length) { guide = 2; say(WORDS.guide[2]); } else say(WORDS.does[k] + (own[i] && k === 'r' ? ' ' + WORDS.turned : '')); bar(); }
    function put(n, i, ch) { const k = bag.splice(n, 1)[0]; S.g[i] = ch || SIM.forms(k)[0]; own[i] = 1; AUDIO.fx('bump'); const g = guide; choose(i); if (g === 0 && !bag.length) { guide = 1; sel = -1; say(SIM.starts(S, 1).length ? WORDS.guide[1] : 'Not every string is touching yet. Drag it to another square.'); if (!SIM.starts(S, 1).length) guide = 0; bar(); } }
    function take(i) { bag.push(SIM.kind(S.g[i])); S.g[i] = '.'; delete own[i]; if (sel === i) sel = -1; bar(); return bag.length - 1; }
    function turn(i) { if (i >= 0 && own[i] && SIM.turns(S.g[i])) { S.g[i] = SIM.turn(S.g[i]); AUDIO.fx('beep'); say(SIM.kind(S.g[i]) === 'r' ? WORDS.does.r : WORDS.bend); bar(); } }
    function tapCell(i) { if (les) return lessonTap(i); const ch = S.g[i]; if (ch === '.') { if (arm < 0 && new Set(bag).size === 1) arm = 0; if (arm >= 0) { const n = arm; arm = -1; put(n, i); } else { sel = -1; say(bag.length ? WORDS.empty : L.bag ? WORDS.none : WORDS.start.none); bar(); } } else if (arm >= 0) { if (ch !== '#') { arm = -1; choose(i); } else say(WORDS.full); } else if (ch === '#') { sel = -1; say(WORDS.wall); bar(); } else if (sel === i && own[i] && SIM.turns(ch)) turn(i); else choose(i); }

    function hint() {
      if (mode !== 'play' || drag) return; guide = -1; arm = -1; const st = SIM.starts(S)[0]; hinted = true; AUDIO.fx('coin'); if (st !== undefined) { sel = st; arm = -1; say(WORDS.hintLight); bar(); return; }
      const A = SIM.read(L.sol).g; for (const i of Object.keys(own).map(Number)) if (S.g[i] !== A[i]) { if (SIM.kind(S.g[i]) === SIM.kind(A[i])) { S.g[i] = A[i]; sel = i; say(WORDS.hintPut(SIM.kind(A[i]))); bar(); return; } take(i); }
      const i = A.findIndex((ch, j) => S.g[j] === '.' && ch !== '.'); if (i < 0) return; const k = SIM.kind(A[i]); put(bag.indexOf(k), i, A[i]); say(WORDS.hintPut(k));
    }

    function lightIt() {
      if (mode !== 'play' || drag) return; if (les && !(want() || {}).light) { nudge(); return; } if (sel < 0 || !SIM.boom(S.g[sel])) { say(guide >= 0 ? WORDS.guide[guide] : bag.length ? WORDS.start.bag : 'Tap the one you want to light first.'); return; } if (S.g[sel] === 'w') { say(WORDS.wet); return; }
      mode = 'fire'; tries++; guide = -1; run = { ...SIM.light(S, sel), t: -.55, k: 0, total: SIM.total(S), from: at(sel) }; run.end = Math.max(...run.ev.map(e => e.t + (e.out ? Math.max(0, ...e.out.map(f => SIM.delay(S.g[e.i], f))) : 0))); count = 0; gone = {}; arm = -1; sel = -1; say(''); bar(); SND.match(); fly = [];
    }
    let fly = [];
    function boom(e) {
      const p = at(e.i), k = SIM.kind(S.g[e.i]); if (e.damp) { SND.fizz(); bits.push({ x: p.x, y: p.y, txt: '1/2', life: 1.300, vx: 0, vy: -20 }); return; }
      gone[e.i] = 1; count++; SND.pop(k, count - 1); shake = calm() ? 0 : Math.min(7, 2 + count * .35); bar(); bits.push({ x: p.x, y: p.y, flash: 1, life: .28, vx: 0, vy: 0 }); bits.push({ x: p.x, y: p.y, txt: String(count), life: .9, vx: 0, vy: -46, big: 1 });
      const n = k === 'k' ? 26 : 16; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 190; bits.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .5 + Math.random() * .5, r: 2 + Math.random() * 3, f: ['#ffd23a', '#ff8a1e', '#fff6c8', '#e0262e'][i % 4] }); }
      if (k === 's' || k === 'w') for (let i = 0; i < 5; i++) bits.push({ x: p.x + (Math.random() - .5) * cell * .8, y: p.y + (Math.random() - .5) * cell * .8, flash: .45, wait: i * .06, life: .16, vx: 0, vy: 0 });
      const g = paper.getContext('2d'); for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = Math.pow(Math.random(), .7) * cell * .95; g.save(); g.translate(p.x + Math.cos(a) * v, p.y + Math.sin(a) * v); g.rotate(a * 3); g.fillStyle = i % 5 ? ['#d81f2a', '#f04a4a', '#b3121f'][i % 3] : '#ffcf4a'; g.fillRect(-3.5, -2, 7, 4); g.restore(); }
      for (const f of e.out) fly.push({ k, from: p, path: f.path.map(at), to: f.to, t0: run.t, dur: SIM.delay(S.g[e.i], f), out: f.to < 0 && f.out !== undefined ? f.out : -1 });
    }
    function ended() {
      const me = gen, won = count === run.total; if (won && les) { const Q = WORDS.lessons[les.set].streets, end = les.n + 1 === Q.length; mode = 'won'; if (end) nianAway = .01; AUDIO.fx('cheer'); const s = $('.pr-splash'); s.textContent = Q[les.n].done; s.hidden = false; later(2.1, () => { if (me === gen) learned(); }); return; } if (won) { mode = 'won'; nianAway = .01; AUDIO.fx('finish'); AUDIO.fx('cheer'); const s = $('.pr-splash'); s.textContent = WORDS.splash; s.hidden = false; if (!calm()) for (let i = 0; i < 70; i++) bits.push({ x: Math.random() * W, y: -10 - Math.random() * H * .4, vx: (Math.random() - .5) * 60, vy: 100 + Math.random() * 130, life: 3, paper: 1, f: ['#e0262e', '#ffd23a', '#fff', '#2f7d6e'][i % 4] }); later(1.3, () => { if (me === gen) s.textContent = WORDS.ran; }); later(2.7, () => { if (me === gen) finish(); }); return; }
      mode = 'fail'; const left = S.g.map((ch, i) => i).filter(i => SIM.boom(S.g[i]) && !gone[i]), dp = left.filter(i => run.got[i] === 1).length; fail = { t: 0, left }; SND.sad(); if (les) { say(want().miss || ''); return; } say(dp && dp === left.length ? WORDS.missDamp(dp) : dp ? WORDS.missBoth(left.length) : WORDS.miss(left.length));
    }
    const stuck = () => mode === 'play' && !les && tries >= 2 && !hinted; // two matches and no luck: point at the hint
    function again() { run = fail = null; fly = []; gone = {}; count = 0; mode = 'play'; paper = ART.canvas(W, H); if (les) { sel = -1; done(); return; } bar(); say(stuck() ? WORDS.stuck : bag.length ? WORDS.putFirst(bag.length) : L.bag ? 'Move something, or light a different one.' : 'Try lighting a different one.'); }
    function finish() {
      $('.pr-splash').hidden = true; const st = tries === 1 && !hinted ? 3 : tries <= 3 ? 2 : 1, key = L.a + '-' + L.b; if (!L.sup) mark(key, st); const f = WORDS.facts[L.sup ? L.b % 5 : (L.a * 4 + L.b) % 5], end = !L.sup && L.a === 5 && L.b === 3;
      const next = L.sup || end ? () => begin(-1, seed()) : L.b < 3 ? () => begin(L.a, L.b + 1) : () => enter(me.a + 1, 0), me = L;
      card(stars(st) + '<h2 id="fc-card-t">' + WORDS.end[st] + '</h2><p>' + WORDS.how(tries, hinted) + '</p><p class="pr-why"><b>' + f[0] + '</b> <span>' + f[1] + '</span></p>', [[L.sup ? 'Another surprise' : end ? 'Surprise street' : L.b < 3 ? 'Next puzzle' : 'Next street', next], ['Play again', () => begin(me.sup ? -1 : me.a, me.b), 1], ['All streets', leave, 1]]);
    }
    const seed = () => Math.floor(Math.random() * 1e6);

    // ---- the screen: open it, leave it, and the cards. Their buttons wake up after a moment, so that a last tap in the game cannot press one.
    function show() { if (!D.open) { D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }
    function leave() {
      const from = L && !L.sup && !les ? L.a + '-' + L.b : ''; gen++; due = []; mode = 'menu'; S = L = run = fail = drag = les = null; bits = []; fly = []; shut(); cancelAnimationFrame(raf); AUDIO.stop(); const cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap);
      if (D.open) D.close(); bg = paper = null; cv.width = cv.height = 1; menu(); const b = Q('.fc-lanes [data-l="' + from + '"]') || Q('.fc-how'); if (b) b.focus({ preventScroll: true });
    }
    function ask() { if (mode === 'play' && !les && (tries || Object.keys(own).length)) card('<h2 id="fc-card-t">Stop this street?</h2><p>Your spares will be back in the box when you return.</p>', [['Carry on', shut], ['Stop', leave, 1]], shut); else leave(); }
    let btns = [], esc = null, cardN = 0;
    function card(html, bs, out = null) { btns = bs; drag = null; const d = $('.pr-card'), id = ++cardN; d.innerHTML = html + '<div class="row">' + bs.map((b, i) => '<button type="button" class="btn' + (b[2] ? ' ghost' : '') + '" data-i="' + i + '" disabled>' + b[0] + '</button>').join('') + '</div>'; $('.pr-veil').hidden = false; d.scrollTop = 0; esc = null; d.focus({ preventScroll: true }); setTimeout(() => { if (id !== cardN || $('.pr-veil').hidden) return; d.querySelectorAll('button').forEach(b => { b.disabled = false; }); esc = out; d.querySelector('button').focus({ preventScroll: true }); }, 400); }
    function shut() { cardN++; esc = null; $('.pr-veil').hidden = true; if (D.open) cv.focus({ preventScroll: true }); }
    $('.pr-card').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) { AUDIO.fx('beep'); btns[b.dataset.i][1](); } };
    $('.pr-veil').onkeydown = e => { if (e.key === 'Tab') { const f = [...$('.pr-card').querySelectorAll('button:not([disabled])')], i = f.indexOf(document.activeElement); if (!f.length || (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); if (f.length) f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
    const sound = () => { const b = $('[data-b=sound]'), m = AUDIO.muted; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6"/>') + '</svg>'; b.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); };
    $('[data-b=menu]').onclick = ask; $('[data-b=sound]').onclick = () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); sound(); };
    $('.fc-skip').onclick = () => { const q = les; if (!q) return; mark('s_' + q.set); q.then(); }; $('.fc-hint').onclick = hint; $('.fc-light').onclick = lightIt; $('.fc-turn').onclick = () => turn(sel);
    D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('close', () => { if (mode !== 'menu' && !D.open) leave(); });
    D.addEventListener('keydown', e => { if (e.key !== 'Escape') return; e.preventDefault(); if (!$('.pr-veil').hidden) { if (esc) esc(); } else if (arm >= 0 && !les) { arm = -1; bar(); } else ask(); });

    // ---- fingers, mouse and keys
    cv.onpointerdown = e => {
      if (e.button) return; AUDIO.init(); if (mode === 'fail' && fail.t > .5) { again(); return; } if (mode !== 'play' || drag) return; const x = e.clientX, y = e.clientY, i = cellAt(x, y), n = slots().findIndex(s => Math.abs(x - s.x) < s.s / 2 && Math.abs(y - s.y) < s.s / 2 + 6); cur = -1;
      if (n < 0 && i < 0) return; try { cv.setPointerCapture(e.pointerId); } catch (q) {} drag = { id: e.pointerId, x0: x, y0: y, x, y, n, i, lift: e.pointerType === 'mouse' ? 0 : cell * .55, on: false };
    };
    cv.onpointermove = e => { if (!drag || drag.id !== e.pointerId) return; drag.x = e.clientX; drag.y = e.clientY; if (!drag.on && !(les && want().put === undefined) && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 9) { if (drag.n >= 0) { drag.on = true; drag.ch = SIM.forms(bag[drag.n])[0]; } else if (!les && own[drag.i]) { drag.on = true; drag.ch = S.g[drag.i]; drag.n = take(drag.i); } if (drag.on) { arm = -1; sel = -1; bar(); } } };
    const target = () => cellAt(drag.x, drag.y - drag.lift);
    cv.onpointerup = e => { if (!drag || drag.id !== e.pointerId) return; const d = drag, j = d.on ? target() : -1; drag = null; if (mode !== 'play') return; if (les && d.on) { if (j === want().put) { put(0, j); done(); } else nudge(); return; } if (les && d.n >= 0 && want().put === undefined) { nudge(); return; } if (d.on) { if (j >= 0 && S.g[j] === '.') put(d.n, j, d.ch); else { AUDIO.fx('beep'); say(j >= 0 ? WORDS.full : guide >= 0 ? WORDS.guide[0] : WORDS.start.bag); } return; } if (d.n >= 0) { arm = arm === d.n ? -1 : d.n; sel = -1; AUDIO.fx('beep'); bar(); say(arm >= 0 ? WORDS.held(bag[d.n]) : WORDS.start.bag); return; } if (cellAt(e.clientX, e.clientY) === d.i) tapCell(d.i); };
    cv.onpointercancel = () => { drag = null; };
    // For players who hear the street: what is on this square.
    function tellSquare(i) {
      const ch = S.g[i], k = SIM.kind(ch), what = ch === '.' ? 'empty' : ch === '#' ? 'barrel of water' : k === 'r' ? 'rocket pointing ' + WAYS[SIM.ROCK.indexOf(ch)] : k === 'b' ? 'bamboo bend, open ' + WAYS[SIM.BEND.indexOf(ch)] + ' and ' + WAYS[(SIM.BEND.indexOf(ch) + 1) % 4] : WORDS.name[k];
      $('.fc-at').textContent = `Row ${Math.floor(i / S.w) + 1}, square ${i % S.w + 1}: ${what}.`;
    }
    cv.onkeydown = e => {
      if (A11Y.quiet(e) || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (k === 'Tab' || k === 'Escape' || k === 'Shift') return; if (mode === 'fail') { if (fail.t > .5) { e.preventDefault(); again(); } return; } if (mode !== 'play' || drag) return; const d = { ArrowUp: -S.w, ArrowDown: S.w, ArrowLeft: -1, ArrowRight: 1 }[k];
      if (d) { e.preventDefault(); if (cur < 0) cur = sel >= 0 ? sel : 0; else { const x = cur % S.w; if (!((k === 'ArrowLeft' && x === 0) || (k === 'ArrowRight' && x === S.w - 1)) && S.g[cur + d] !== undefined) cur += d; } tellSquare(cur); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (e.repeat) return; if (cur >= 0) { if (S.g[cur] === '.' && arm < 0 && bag.length) arm = 0; tapCell(cur); } }
      else if (les) { if (/^(t|T|Backspace|Delete)$/.test(k)) nudge(); else if (/^[lL]$/.test(k)) lightIt(); }
      else if (/^[1-9]$/.test(k)) { if (bag[k - 1]) { arm = k - 1; sel = -1; AUDIO.fx('beep'); bar(); say(WORDS.held(bag[arm])); } }
      else if (/^[tT]$/.test(k)) turn(cur >= 0 && own[cur] ? cur : sel); else if ((k === 'Backspace' || k === 'Delete') && own[cur]) { e.preventDefault(); take(cur); AUDIO.fx('beep'); } else if (/^[lL]$/.test(k)) lightIt();
    };

    // ---- time
    function step(dt) {
      t += dt; if (due.some(d => d[0] <= t)) { const now = due.filter(d => d[0] <= t); due = due.filter(d => d[0] > t); now.forEach(d => d[1]()); } shake = Math.max(0, shake - dt * 16); if (nianAway) nianAway += dt;
      if (run && (mode === 'fire')) { run.t += dt; while (run.k < run.ev.length && run.ev[run.k].t <= run.t) boom(run.ev[run.k++]); if (run.k >= run.ev.length && run.t > run.end + .45) ended(); }
      if (fail) { fail.t += dt; if (fail.t > (les ? 5 : 3.2)) again(); } const f = run ? count / run.total : 0; nx += (f - nx) * Math.min(1, dt * 5);
      for (const b of bits) { if (b.wait > 0) { b.wait -= dt; continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.r) b.vy += 260 * dt; } bits = bits.filter(b => b.life > 0); if (run) fly = fly.filter(f => run.t < f.t0 + f.dur + (f.out >= 0 ? .5 : 0));
    }

    // ---- drawing
    const ring = (i, col, r = .5, w = 3.5) => { const p = at(i), s = cell * r; c.beginPath(); c.roundRect(p.x - s, p.y - s, s * 2, s * 2, 9); c.lineWidth = w + 2.5; c.strokeStyle = ART.INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    function trace(i, ch) { // where the sparks of this one would go
      const T = ch ? { ...S, g: S.g.map((q, j) => j === i ? ch : q) } : S, k = SIM.kind(T.g[i]); if (!SIM.boom(T.g[i])) return; const p = at(i); c.lineCap = 'round'; for (const f of SIM.sparks(T, i)) { if (f.to < 0 && k !== 'r') continue; const pts = [p, ...f.path.map(at)]; if (f.out >= 0) { const z = pts[pts.length - 1]; pts.push({ x: z.x + SIM.DX[f.out] * cell * .6, y: z.y + SIM.DY[f.out] * cell * .6 }); } for (const [w, col] of [[7, ART.INK], [4, f.to >= 0 ? '#ffd23a' : 'rgba(255,255,255,.75)']]) { c.lineWidth = w; c.strokeStyle = col; c.setLineDash([1, 9]); c.lineDashOffset = calm() ? 0 : -t * 22; c.beginPath(); if (k === 'k') { const z = pts[1], m = { x: (p.x + z.x) / 2 + (p.x === z.x ? cell * .35 : 0), y: (p.y + z.y) / 2 - (p.y === z.y ? cell * .55 : 0) }; c.moveTo(p.x, p.y); c.quadraticCurveTo(m.x, m.y, z.x, z.y); } else pts.forEach((q, n) => c[n ? 'lineTo' : 'moveTo'](q.x, q.y)); c.stroke(); } c.setLineDash([]); if (f.to >= 0) ring(f.to, '#ffd23a', .46, 5); } c.setLineDash([]);
    }
    function scene() {
      const jump = mode === 'won', f = calm() ? 0 : Math.floor(t * 6), A = WORDS.friends[lane()], s = flat ? ns * 95 : Math.min(120, ns * 100), left = flat ? W * .5 - cell * S.w / 2 : W, hop = (k) => !calm() && (jump || (run && run.t > 0 && count)) ? Math.abs(Math.sin(t * 9 + k)) * s * .16 : 0;
      const w = flat ? left : Math.min(W, 620), x0 = flat ? 0 : (W - w) / 2; A.forEach((k, i) => { const y = ty - hop(i * 1.7); ART.animal(c, k, f + i, x0 + s * (.5 + i * .72), y, s, jump); });
      const away = nianAway ? nianAway * nianAway * 260 : 0, x = x0 + w - ns * 74 - (1 - nx) * Math.max(0, w - s * 1.9 - ns * 190) * .55 + away, scared = nx > .35 || nianAway, mv = run && !fail; if (x < W + 150) { if (flat) { c.save(); c.beginPath(); c.rect(0, 0, left - 8, H); c.clip(); } ART.nian(c, x, ty, ns * .92, nianAway ? t * 16 : mv ? t * 6 : Math.sin(t) * .3, scared && mode !== 'fail' ? 'scared' : fail || (t % 6 < 1 && !run) ? 'roar' : ''); if (flat) c.restore(); }
    }
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(bg, 0, 0, W, H);
      if (shake) c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); scene();
      c.drawImage(paper, 0, 0); const empt = (arm >= 0 || drag && drag.on);
      S.g.forEach((ch, i) => { const p = at(i); if (ch === '.') { if (empt) { c.beginPath(); c.arc(p.x, p.y, cell * .13 + (calm() ? 0 : Math.sin(t * 5) * 1.5), 0, TAU); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); c.lineWidth = 2; c.strokeStyle = ART.INK; c.stroke(); } return; }
        if (gone[i]) { ART.burnt(c, p.x, p.y, cell); return; } if (own[i]) { c.beginPath(); c.arc(p.x, p.y, cell * .45, 0, TAU); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(); } const w = fail && fail.left.includes(i) ? Math.sin(t * 18) * .12 : 0; ART.piece(c, ch, p.x, p.y, cell, { nubs: !run, rot: w }); if (ch === 'w' && !run) { ART.dot(c, p.x + cell * .31, p.y - cell * .3, cell * .16, ART.INK); ART.dot(c, p.x + cell * .31, p.y - cell * .3, cell * .125, '#6cc0ee'); c.fillStyle = ART.INK; c.font = `700 ${cell * .22}px Fredoka,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2', p.x + cell * .31, p.y - cell * .285); } });
      if (fail) for (const i of fail.left) ring(i, '#fff', .47, 3);
      if (mode === 'play') {
        if (sel >= 0) { ring(sel, '#fff', .49, 4); trace(sel); if (SIM.boom(S.g[sel]) && S.g[sel] !== 'w') { const p = at(sel); match(p.x + cell * .4, p.y - cell * .42, cell / 66, false); } } if (cur >= 0 && document.activeElement === cv) ring(cur, '#6cc0ee', .49);
        slots().forEach((s, n) => { if (drag && drag.on && drag.n === n) return; c.beginPath(); c.roundRect(s.x - s.s / 2 + 2, s.y - s.s / 2 + 2, s.s - 4, s.s - 4, 14); c.fillStyle = arm === n ? '#ffc93a' : '#fff6e6'; c.fill(); c.lineWidth = 3; c.strokeStyle = ART.INK; c.stroke(); ART.piece(c, SIM.forms(bag[n])[0], s.x, s.y, s.s * .88, { nubs: 1 }); });
        if (drag && drag.on) { const j = target(), y = drag.y - drag.lift; if (j >= 0 && S.g[j] === '.') { ring(j, '#fff', .49, 4); trace(j, drag.ch); } ART.piece(c, drag.ch, drag.x, y, cell * 1.12, { nubs: 1 }); }
        if (les && !drag) { const w = want() || {}, i = w.tap !== undefined ? w.tap : w.turn !== undefined ? w.turn : w.put; if (i !== undefined) { const z = at(i), k = calm() ? 0 : Math.abs(Math.sin(t * 4)); if (w.put !== undefined) { const s = slots()[0], q = calm() ? .5 : Math.min(1, (t * .6) % 1.5), e = q * q * (3 - 2 * q); ring(i, '#fff', .44 + k * .05, 5); ART.piece(c, SIM.forms(bag[0])[0], s.x + (z.x - s.x) * e, s.y + (z.y - s.y) * e, cell, { alpha: .6 }); ART.hand(c, s.x + (z.x - s.x) * e, s.y + (z.y - s.y) * e, 1.3); } else { ring(i, '#fff', .46 + k * .06, 5); ART.hand(c, z.x + cell * .12, z.y + cell * (.12 + k * .16), 1.4); } } }
        if (guide === 0 && !drag && bag.length && $('.pr-veil').hidden) { const s = slots()[0], z = at(SIM.read(L.sol).g.findIndex((q, i) => q !== '.' && S.g[i] === '.')), q = calm() ? .5 : Math.min(1, (t * .6) % 1.5), e = q * q * (3 - 2 * q); ART.piece(c, 's', s.x + (z.x - s.x) * e, s.y + (z.y - s.y) * e, cell, { alpha: .6 }); ART.hand(c, s.x + (z.x - s.x) * e, s.y + (z.y - s.y) * e, 1); }
      }
      if (run && run.t < 0) { const q = Math.min(1, (run.t + .55) / .4); match(run.from.x + cell * (.9 - q * .7), run.from.y + cell * (.5 - q * .55), cell / 60, true); }
      if (run) for (const f of fly) { const q = (run.t - f.t0) / f.dur, a = f.from, b = f.path[f.path.length - 1]; if (q < 0) continue; if (f.k === 'r') { const pts = [a, ...f.path]; if (f.out >= 0) for (let n = 1; n < 12; n++) pts.push({ x: b ? b.x + SIM.DX[f.out] * cell * n : a.x + SIM.DX[f.out] * cell * n, y: b ? b.y + SIM.DY[f.out] * cell * n : a.y + SIM.DY[f.out] * cell * n }); const z = Math.max(0, (run.t - f.t0 - .1) / .085), n = Math.min(pts.length - 2, Math.floor(z)), u = Math.min(1, z - n); if (n < 0 || !pts[n + 1]) continue; const p = pts[n], r = pts[n + 1], x = p.x + (r.x - p.x) * u, y = p.y + (r.y - p.y) * u, d = r.x > p.x + 1 ? 1 : r.x < p.x - 1 ? 3 : r.y > p.y ? 2 : 0; if (f.out < 0 && z >= pts.length - 1) continue; ART.piece(c, SIM.ROCK[d], x, y, cell * .9); bits.push({ x: x - SIM.DX[d] * cell * .4, y: y - SIM.DY[d] * cell * .4, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, life: .3, r: 3, f: '#ffb020' }); continue; }
        if (q > 1 || !b) continue; const x = a.x + (b.x - a.x) * q; let y = a.y + (b.y - a.y) * q; if (f.k === 'k') { y -= Math.sin(q * Math.PI) * cell * .8; ART.spark(c, x, y, cell * .2, t); } else if (f.k === 'm') ART.piece(c, 'm', x + Math.sin(q * 18) * 4, y, cell * .5, { rot: t * 22 }); else ART.spark(c, x, y, cell * .17, t); }
      for (const b of bits) { if (b.wait > 0) continue; if (b.flash) { const r = cell * .75 * b.flash * (1.2 - b.life * 1.5); c.globalAlpha = Math.min(1, b.life * 5); c.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, z = r * (i % 2 ? .55 : 1.1); c[i ? 'lineTo' : 'moveTo'](b.x + Math.cos(q) * z, b.y + Math.sin(q) * z); } c.closePath(); c.fillStyle = '#ffd23a'; c.fill(); ART.dot(c, b.x, b.y, r * .5, '#fff'); c.globalAlpha = 1; } else if (b.txt) { c.globalAlpha = Math.min(1, b.life * 3); c.font = `700 ${b.big ? cell * .55 : cell * .34}px Fredoka,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = ART.INK; c.strokeText(b.txt, b.x, b.y - cell * .2); c.fillStyle = b.big ? '#fff' : '#bfe6f5'; c.fillText(b.txt, b.x, b.y - cell * .2); c.globalAlpha = 1; } else if (b.paper) { c.save(); c.translate(b.x, b.y); c.rotate(b.life * 4); c.fillStyle = b.f; c.fillRect(-4, -6, 8, 12); c.restore(); } else { c.globalAlpha = Math.min(1, b.life * 3); ART.dot(c, b.x, b.y, b.r, b.f); c.globalAlpha = 1; } }
    }
    function match(x, y, s, lit) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(.6); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = ART.INK; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#f0cf95'; c.stroke(); ART.dot(c, 0, 0, 5.5, ART.INK); ART.dot(c, 0, 0, 3.6, '#e0262e'); c.restore(); if (lit) ART.spark(c, x, y, 13 * s, t); }
    // Longer words (large text, another language) need more room: the street moves down once, and stays there.
    function fit() { const h = $('.pr-hud').offsetHeight; if (h > hudH + 1) { hudH = h; $('.fc-say').style.minHeight = $('.fc-say').offsetHeight + 'px'; if (!drag) layout(); } }
    let last = 0; function frame(ms) { raf = requestAnimationFrame(frame); const dt = Math.min(.12, (ms - (last || ms)) / 1000) * A11Y.speed(), n = Math.ceil(dt / .02); last = ms; for (let i = 0; i < n; i++) step(dt / n); if (D.open && S) { fit(); if (bg) draw(); } }

    // ---- the page: pick a street, learn how it works, or take a surprise
    function menu() {
      let go = 0; A11Y.hold(Q('.fc-lanes'), () => { Q('.fc-lanes').innerHTML = WORDS.lanes.map((n, a) => '<div class="fc-lane"><img alt="" src="' + ART.pic(PICS[a]) + '"><span>' + n + '</span><div>' + [0, 1, 2, 3].map(b => { const s = rec()[a + '-' + b] || 0, first = !s && !go; if (first) go = 1; return '<button type="button" data-l="' + a + '-' + b + '"' + (first ? ' class="go" data-start' : '') + ' aria-label="' + n + ' ' + (b + 1) + ', ' + s + ' of 3 stars">' + (b + 1) + stars(s, ' aria-hidden="true"') + '</button>'; }).join('') + '</div></div>').join(''); });
      Q('.fc-how').classList.toggle('first', !rec().s_0 && !rec()['0-0']); stage();
    }
    Q('.fc-pick').innerHTML = WORDS.lessons.map((q, i) => '<button type="button" data-p="' + i + '"><img alt="" src="' + ART.pic(q.pic) + '"><span>' + q.name + '</span></button>').join('');
    Q('.fc-lanes').onclick = e => { const b = e.target.closest('[data-l]'); if (b) enter(...b.dataset.l.split('-').map(Number)); }; Q('.fc-pick').onclick = e => { const b = e.target.closest('[data-p]'); if (b) learn(+b.dataset.p); };
    Q('.fc-how').onclick = () => learn(0, rec()['0-0'] ? leave : () => begin(0, 0)); Q('.fc-sup').onclick = () => begin(-1, seed());
    function stage() { // the picture on the page: friends, a string that has just been lit, and the Nian running off
      const g = Q('.pr-stage').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ART.back(720, 360, 1, 0, 24, 166), 0, 0); ART.grid(g, 60, 262, 75, 8, 1, 0);
      ART.animal(g, 'rat', 0, 84, 248, 158); ART.animal(g, 'dog', 0, 202, 250, 168); ART.animal(g, 'rabbit', 1, 326, 248, 162, true); ART.nian(g, 560, 246, 1.02, .8, 'scared');
      ['s', 's', 's', '>', '.', 'k', 'm', 's'].forEach((k, i) => { if (k !== '.') ART.piece(g, k, 97 + i * 75, 300, 75, { nubs: 1 }); }); ART.spark(g, 99, 272, 17, 1);
    }
    listen(window, 'resize', () => { if (D.open) { drag = null; $('.fc-say').style.minHeight = ''; hudH = $('.pr-hud').offsetHeight; layout(); } }); listen(window, 'assets:ready', () => { if (!D.open) stage(); }); listen(document, 'visibilitychange', () => { if (document.hidden) AUDIO.stop(); else if (D.open) AUDIO.play('city'); });
    menu(); setTimeout(() => Q('.fc-m') && M.show(Q('.pr-stage'), Q('.pr-panel')), 120);
    return { root, begin, learn, leave, get S() { return S; }, get L() { return L; }, get mode() { return mode; }, get bag() { return bag; }, get own() { return own; }, get sel() { return sel; }, get tries() { return tries; }, get count() { return count; }, get cell() { return cell; }, get les() { return les; }, get want() { return S && want(); }, at, slots, draw, stop() { leave(); SND.off(); stop.abort(); } };
  }

  M.add({ id: 'crackers', group: 'story', name: 'Firecracker chain', han: '放鞭炮', from: 'The story of Nian', pic: 'dog',
    blurb: 'Put the spare fireworks down, light one, and set off the whole street with a single match. The bangs scare Nian away!',
    about: WORDS.facts.map(f => f[1]),
    ours: 'Every firework here has one simple rule, made up for the puzzle. ' + WORDS.safe,
    src: [['China Highlights: Chinese New Year firecrackers', 'https://www.chinahighlights.com/travelguide/festivals/chinese-new-year-firecrackers.htm'], ['Wikipedia: Firework', 'https://en.wikipedia.org/wiki/Firework']] }, crackers);
})();
