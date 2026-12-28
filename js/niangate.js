// Nian at the gate: a tower defense. Put animals beside the road and scare the Nians away before they eat the New Year dumplings.
// The rules are in js/niangate-sim.js. The game fills the screen in a <dialog>; the page holds the choices.
(() => {
  // Every word the player reads that belongs to a thing: animals, Nians and nights.
  const WORDS = {
    team: {
      monkey: ['Monkey', 'Throws firecrackers a long way, at one Nian at a time.'],
      rooster: ['Rooster', 'Crows at every Nian close by. Good against crowds.', 'For hundreds of years, families have put a picture of a rooster on the door at New Year. Its crow is said to drive the dark away.'],
      tiger: ['Tiger', 'One huge pounce, then a rest. Good against stubborn Nians. Fast ones dodge it.', 'Long ago, people in China painted tigers on their doors to keep evil out.'],
      rabbit: ['Rabbit', 'Moonlight slows every Nian close by. It does not scare them.', 'In the old stories, a rabbit lives on the moon.'],
      dog: ['Dog', 'Sniffs out shadow Nians so that everyone can see them. Barks too.'],
      goat: ['Goat', 'Butts Nians back down the road. Dizzy Nians cannot dodge.', 'Three goats together are an old Chinese wish for a good new year.'],
      pig: ['Pig', 'Digs up coins while the Nians are here. It does not scare them.', 'In China, the pig is a symbol of wealth.'],
      rat: ['Rat', 'Helps the friends beside it to be quicker. It does not scare Nians.', 'In the story of the race, the Rat rode across the river on the Ox.'],
      ox: ['Ox', 'Stamps, and Nians close by stop. Then small scares work on stubborn ones too.', 'In the story of the race, the Ox was strong enough to carry the Rat across the river.'],
      horse: ['Horse', 'Gallops up the road and scares every Nian it meets.'],
      snake: ['Snake', 'Stares at one brave Nian, and it has to stop. Nians cannot sing while it stares.'],
      dragon: ['Dragon', 'Breathes a long line of sparks. It reaches flying Nians too.'],
      cracker: ['Firecrackers', 'Go on the road. They bang when a Nian steps on them.']
    },
    nians: { cub: ['little', 'Little Nians'], stubborn: ['stubborn', 'Stubborn Nians'], runner: ['fast', 'Fast Nians'], shadow: ['shadow', 'Shadow Nians'], carrier: ['piggyback', 'Piggyback Nians'], singer: ['singing', 'Singing Nians'], kite: ['flying', 'Flying Nians'], great: ['the Great Nian', 'The Great Nian'] },
    hints: { stubborn: 'Small scares hardly work on stubborn Nians. Use a tiger, an ox or firecrackers.', runner: 'Fast Nians dodge the tiger. A rabbit slows them down.', shadow: 'Nobody can see shadow Nians until a dog sniffs them out.', carrier: 'Three little ones jump off when it runs away. A horse scares them all.', singer: 'Their song makes other Nians brave again. A snake makes them stop.', kite: 'Firecrackers cannot reach flying Nians. Use a dragon, a monkey or a rooster.', great: 'The Great Nian roars. Bang the gong to wake your friends up!', cub: '' },
    nights: [
      { name: 'First snow', foe: 'cub', title: 'The Nians are coming!', text: 'They want the New Year dumplings. Put animals beside the road to scare them back to the mountains.', why: 'In the story, Nian comes at New Year, and it is afraid of loud noise, bright light and the colour red.' },
      { name: 'Bamboo road', foe: 'stubborn', title: 'Stubborn Nians', text: 'Their thick fur keeps out small scares. Your new friend Tiger gives one huge scare.', friend: ['tiger', 'goat'] },
      { name: 'Frozen terraces', foe: 'runner', title: 'Fast Nians', text: 'They run past everybody, and even dodge Tiger. Your new friend Rabbit slows them down with moonlight.', friend: ['rabbit', 'pig'] },
      { name: 'No moon tonight', foe: 'shadow', title: 'Shadow Nians', text: 'Nobody can scare what they can\u2019t see. Your new friend Dog sniffs them out. There are two roads now!', friend: ['dog', 'ox'], nowhy: 1 },
      { name: 'New Year\u2019s Eve', foe: 'great', title: 'The Great Nian', text: 'It comes last, and it could eat every dumpling. Its roar makes your friends cover their ears. Bang the gong to wake them!', friend: ['rat'], why: 'In the story, villagers hit drums and plates and bowls to chase Nian away.' },
      { name: 'New Year\u2019s Day', foe: 'carrier', title: 'Piggyback Nians', text: 'The Nians are back! These carry three little ones, who jump off when the big one runs away. Your new friend Horse scares them all.', friend: ['horse'], why: 'In the story, the villagers wear red and let off firecrackers every New Year\u2019s Eve from then on.' },
      { name: 'Drums and songs', foe: 'singer', title: 'Singing Nians', text: 'Their song makes the other Nians brave again. Your new friend Snake stares until they stop.', friend: ['snake'], why: 'At New Year, lion dancers follow the beat of the drum.' },
      { name: 'Lantern Festival', foe: 'kite', title: 'Flying Nians', text: 'They hang from kites, high over the road. Your new friend Dragon can reach them. And the Great Nian wants one last try!', friend: ['dragon'], why: 'On the fifteenth day of the New Year, at the first full moon, people light lanterns.' }
    ]
  };

  // The pictures: the Nians (the one from js/nian.js, in new colours), the roads, the village and the small things.
  const ART = (() => {
    const INK = '#2a1410', TAU = Math.PI * 2;
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
    const C = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, E = (c, x, y, a, b, q = 0) => { c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); };
    const fs = (c, f, w = 3) => { if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
    const path = (c, d, f, w = 3, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = s; c.stroke(p); } };
    const LOOK = { // body, far legs, mane, face
      cub: ['#3f7fc4', '#27558c', '#ff9a2a', '#d8413a'], stubborn: ['#8a5f42', '#63412b', '#f3e6cc', '#e8913a'], runner: ['#f0c23a', '#b98a1c', '#ff5f4a', '#fff0c8'], shadow: ['#5b4a86', '#3c2f60', '#8f7cc8', '#7463a8'], carrier: ['#c2693a', '#8c4522', '#ffd9a0', '#4fa3a0'], singer: ['#e88fb0', '#b45c80', '#fff0c8', '#8f4fae'], kite: ['#5fbf8f', '#3c8a63', '#ffe27a', '#e8604a'], great: ['#b8202e', '#7c1020', '#ffc93a', '#3f7fc4'] };

    function beast(c, kind, run, scared, roar) {
      const [body, far, mane, face] = LOOK[kind], hop = Math.abs(Math.sin(run)) * 7; c.lineJoin = c.lineCap = 'round'; c.fillStyle = 'rgba(20,10,40,.22)'; E(c, -14, 3, 62, 8); c.fill(); c.translate(0, -hop); c.strokeStyle = INK; c.lineWidth = 4;
      const leg = (a, k, col) => { const s = Math.sin(run + k) * 13; c.fillStyle = col; c.beginPath(); c.moveTo(a - 9, -34); c.lineTo(a - 9 + s, -5); c.quadraticCurveTo(a - 8 + s, 1, a + 2 + s, 1); c.lineTo(a + 13 + s, 1); c.quadraticCurveTo(a + 15 + s, -7, a + 9 + s, -9); c.lineTo(a + 10, -34); c.closePath(); c.fill(); c.stroke(); };
      leg(-50, 0, far); leg(8, 3.1, far);
      c.fillStyle = mane; c.beginPath(); c.moveTo(-66, -52); c.quadraticCurveTo(-104, -66 + Math.sin(run) * 5, -98, -96); c.quadraticCurveTo(-88, -84, -84, -92); c.quadraticCurveTo(-76, -76, -62, -68); c.closePath(); c.fill(); c.stroke();
      if (kind === 'stubborn') { c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 1.12 : .92; c[i ? 'lineTo' : 'moveTo'](-24 + Math.cos(a) * 54 * r, -48 + Math.sin(a) * 34 * r); } c.closePath(); fs(c, body, 4); } else { E(c, -24, -50, 50, 30, -.05); fs(c, body, 4); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (const [a, b] of [[-54, -58], [-40, -68], [-38, -48], [-22, -60], [-58, -42]]) { c.beginPath(); if (kind === 'runner') { c.moveTo(a - 6, b); c.lineTo(a + 9, b - 3); } else c.arc(a, b, 7, .3, 2.7); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 4;
      leg(-38, 2, body); leg(20, 5, body); const big = kind === 'stubborn' ? 1.16 : kind === 'great' ? 1.12 : 1;
      c.fillStyle = mane; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = (i % 2 ? 49 : 39) * big; c[i ? 'lineTo' : 'moveTo'](26 + Math.cos(a) * r, -70 + Math.sin(a) * r * .95); } c.closePath(); c.fill(); c.stroke();
      E(c, 32, -68, 32, 30); fs(c, face, 4);
      c.fillStyle = '#ffe08a'; for (const [a, b] of kind === 'great' ? [[8, -20], [44, 18]] : [[34, 12]]) { c.beginPath(); c.moveTo(a - 8, -95); c.quadraticCurveTo(a - 6, -121, a + b, -130); c.quadraticCurveTo(a + 8, -110, a + 8, -95); c.closePath(); c.fill(); c.stroke(); }
      for (const e of [20, 44]) { E(c, e, -78, 9, scared ? 11 : 9); fs(c, '#fff', 3); C(c, e + (scared ? 0 : 3), -77, scared ? 2.8 : 4.4); c.fillStyle = INK; c.fill(); }
      c.lineWidth = 5; c.beginPath(); if (scared) { c.moveTo(11, -92); c.lineTo(25, -98); c.moveTo(40, -98); c.lineTo(54, -92); } else { c.moveTo(10, -95); c.lineTo(27, -87); c.moveTo(38, -87); c.lineTo(55, -95); } c.stroke();
      E(c, 36, -64, 7, 5); fs(c, '#ffb0a0'); E(c, 36, -50, 17, roar ? 17 : scared ? 10 : 6); fs(c, '#5a1018'); for (const e of [25, 43]) path(c, `M${e} -53 L${e + 7} -53 L${e + 3.5} -44Z`, '#fff', 2.4);
    }
    const cache = {}; let K = 2; // K: screen dots for one unit of the field
    function scale(k) { if (Math.abs(k - K) > .01) { K = k; for (const x in cache) delete cache[x]; } }
    function stamp(key, w, h, ox, oy, fn) { if (cache[key]) return cache[key]; const s = canvas(w * K, h * K), c = s.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.scale(K, K); c.translate(ox, oy); fn(c); s.w = w; s.h = h; s.ox = ox; s.oy = oy; return cache[key] = s; }
    const put = (c, s, x, y) => c.drawImage(s, x - s.ox, y - s.oy, s.w, s.h);
    function nian(kind, frame, look, size) { // look: '' | scared | roar | hurt | dark
      return stamp(['n', kind, frame, look, size].join(), 222 * size, 172 * size, 118 * size, 156 * size, c => { c.scale(size, size); beast(c, kind, frame / 8 * TAU, look === 'scared' || look === 'hurt', look === 'roar'); if (look === 'hurt' || look === 'dark') { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = look === 'hurt' ? 'rgba(255,255,255,.7)' : 'rgba(24,14,58,.94)'; c.fillRect(0, 0, 9999, 9999); if (look === 'dark') { c.globalCompositeOperation = 'source-over'; c.scale(K, K); c.translate(118 * size, 156 * size); c.scale(size, size); for (const e of [20, 44]) { C(c, e, -78, 9); c.fillStyle = '#d9ff6a'; c.fill(); C(c, e + 3, -77, 4); c.fillStyle = INK; c.fill(); } } } });
    }
    const url = {}, src = (key, w, h, fn) => { if (url[key]) return url[key]; const s = canvas(w * 2, h * 2), c = s.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.scale(2, 2); c.translate(w / 2, h / 2); fn(c); return url[key] = s.toDataURL(); };
    const face = kind => src('f' + kind, 180, 150, c => { c.translate(8, 66); if (kind === 'kite') { c.translate(6, 12); c.scale(.8, .8); } if (kind === 'carrier' || kind === 'singer') { c.translate(kind === 'singer' ? -4 : 4, 4); c.scale(.86, .86); } beast(c, kind, .4, false, kind === 'great' || kind === 'singer'); extra(c, kind, 0); });
    // What the Nians of the last three nights bring along, drawn on top of a beast: little ones, notes, a kite.
    function extra(c, kind, t) {
      if (kind === 'carrier') for (const [x, y] of [[-62, -72], [-34, -84], [-8, -112]]) { c.save(); c.translate(x, y + Math.sin(t * 9 + x) * 2); c.scale(.36, .36); beast(c, 'cub', 0, false, false); c.restore(); }
      if (kind === 'singer') for (const [x, y, k] of [[78, -92, 0], [-40, -108, 2]]) { const Y = y + Math.sin(t * 5 + k) * 5; for (const [w, col] of [[11, INK], [5, '#ffe27a']]) { c.lineWidth = w; c.strokeStyle = c.fillStyle = col; c.beginPath(); c.moveTo(x + 7, Y); c.lineTo(x + 7, Y - 25); c.lineTo(x + 18, Y - 19); c.stroke(); E(c, x, Y, 7, 5.4, -.3); c.stroke(); c.fill(); } }
      if (kind === 'kite') { path(c, 'M-24 -76 L-8 -124', null, 5); c.beginPath(); c.moveTo(-8, -196); c.lineTo(46, -158); c.lineTo(-8, -118); c.lineTo(-62, -158); c.closePath(); fs(c, '#e8323a', 4.5); path(c, 'M-8 -196 V-118 M-62 -158 H46', null, 3.5); c.beginPath(); c.arc(-8, -158, 14, 0, TAU); fs(c, '#ffc93a', 4); }
    }

    function cracker(c) { c.strokeStyle = INK; path(c, 'M0 -24 L0 22', null, 3); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { c.save(); c.translate(s * 9, -12 + i * 14); c.rotate(-s * .45); c.beginPath(); c.roundRect(-5.5, -9, 11, 18, 3); fs(c, '#e0262e', 2.6); c.fillStyle = '#ffd23a'; c.fillRect(-4.2, -6.5, 8.4, 3.4); c.restore(); } }
    function spark(c, t) { c.strokeStyle = '#ffb020'; c.lineWidth = 3; const r = 9 + Math.sin(t * 20) * 2.5; c.beginPath(); for (let a = 0; a < 6; a++) { c.moveTo(Math.cos(a * 1.05) * 3, -25 + Math.sin(a * 1.05) * 3); c.lineTo(Math.cos(a * 1.05) * r, -25 + Math.sin(a * 1.05) * r); } c.stroke(); }
    function lantern(c) { path(c, 'M0 -28 L0 -19 M0 17 L0 28', null, 3); E(c, 0, -1, 21, 17); fs(c, '#e8323a'); path(c, 'M-9 -16 Q-15 -1 -9 14 M9 -16 Q15 -1 9 14', null, 2.2, '#a0101c'); E(c, 0, -1, 7, 15); c.fillStyle = 'rgba(255,214,90,.8)'; c.fill(); for (const y of [-21, 13]) { c.beginPath(); c.roundRect(-9, y, 18, 6, 2); fs(c, '#ffc93a', 2.6); } }
    function gong(c) { path(c, 'M-26 28 L-26 -24 L26 -24 L26 28', null, 7); path(c, 'M-26 28 L-26 -24 L26 -24 L26 28', null, 3.4, '#c8302a'); C(c, 0, 3, 19); fs(c, '#e8a92a'); C(c, 0, 3, 10); fs(c, '#ffd968', 2.4); path(c, 'M-9 -23 L-8 -13 M9 -23 L8 -13', null, 2.6); }
    function dumpling(c) { path(c, 'M-22 10 Q-24 -13 0 -14 Q24 -13 22 10 Q0 18 -22 10Z', '#fff4dc'); path(c, 'M-17 -4 Q-12 -14 -7 -8 Q-3 -17 1 -9 Q6 -17 9 -8 Q15 -13 17 -4', null, 2.6); path(c, 'M-15 7 Q0 12 15 7', null, 2, '#d9b98a'); }
    function coin(c) { C(c, 0, 0, 14); fs(c, '#ffc93a'); C(c, 0, 0, 9.5); c.lineWidth = 2; c.strokeStyle = '#c98a10'; c.stroke(); c.beginPath(); c.rect(-3.6, -3.6, 7.2, 7.2); fs(c, '#7a4a10', 0); }
    const ICON = { cracker, lantern, gong, dumpling, coin }, icon = k => src('i' + k, 64, 64, ICON[k]), small = (k, s) => stamp('s' + k + s, 64 * s, 64 * s, 32 * s, 32 * s, c => { c.scale(s, s); ICON[k](c); });

    // ---- the five places
    const PLACE = [
      { g: '#c6d8ee', h: '#dce8f6', l: '#a9c0dd', road: '#b98d62', edge: '#8c6440', tree: 'pine', snow: 1, hill: '#8fa6cc' },
      { g: '#a9bf8c', h: '#bccf9d', l: '#8ea872', road: '#c79f6c', edge: '#8d6a40', tree: 'bamboo', hill: '#6f9474' },
      { g: '#b4d3d6', h: '#cde5e5', l: '#8fb8be', road: '#b58c69', edge: '#83613f', tree: 'pine', snow: 1, step: 1, hill: '#7fa3b8' },
      { g: '#56629a', h: '#6470aa', l: '#454f82', road: '#9c8aa0', edge: '#3c3560', tree: 'pine', dark: 1, hill: '#38406e' },
      { g: '#b5808f', h: '#c4909c', l: '#99667a', road: '#d3a877', edge: '#7c4a4e', tree: 'plum', fest: 1, hill: '#7a5476' },
      { g: '#c9cf9a', h: '#dbe0b2', l: '#a9b27a', road: '#c28f62', edge: '#865a38', tree: 'plum', fest: 1, hill: '#86a08a' },
      { g: '#c99a8c', h: '#d8ac9c', l: '#ab7a70', road: '#dcb98a', edge: '#855046', tree: 'lamp', fest: 1, hill: '#8a5f78' },
      { g: '#47558f', h: '#54639f', l: '#38447a', road: '#a08fa6', edge: '#342e5a', tree: 'lamp', dark: 1, fest: 1, hill: '#323a68' }
    ];
    const TREE = {
      lamp: c => { E(c, 0, 1, 13, 4.5); c.fillStyle = 'rgba(30,10,30,.22)'; c.fill(); path(c, 'M0 0 V-52 H15 V-44', null, 6.5); path(c, 'M0 0 V-52 H15 V-44', null, 3, '#8a4a30'); const g = c.createRadialGradient(15, -32, 0, 15, -32, 26); g.addColorStop(0, 'rgba(255,210,100,.55)'); g.addColorStop(1, 'rgba(255,210,100,0)'); c.fillStyle = g; c.fillRect(-11, -58, 52, 52); c.save(); c.translate(15, -31); c.scale(.5, .5); lantern(c); c.restore(); },
      pine: (c, P) => { E(c, 0, 1, 17, 6); c.fillStyle = 'rgba(20,10,50,.2)'; c.fill(); path(c, 'M-3 0 L-3 -10 L3 -10 L3 0Z', '#7a5236', 2); for (const [y, w] of [[-6, 17], [-19, 13], [-31, 9]]) { path(c, `M${-w} ${y} L0 ${y - 19} L${w} ${y} Q0 ${y + 5} ${-w} ${y}Z`, P.dark ? '#2f4a6a' : '#3f7a68', 2.4); if (P.snow) path(c, `M${-w * .42} ${y - 11} L0 ${y - 19} L${w * .42} ${y - 11} Q${w * .2} ${y - 7} 0 ${y - 10} Q${-w * .2} ${y - 6} ${-w * .42} ${y - 11}Z`, '#fff', 0); } },
      bamboo: c => { E(c, 0, 1, 15, 5); c.fillStyle = 'rgba(20,30,20,.2)'; c.fill(); for (const [x, h, q] of [[-8, 46, -.08], [0, 58, 0], [8, 42, .1]]) { c.save(); c.translate(x, 0); c.rotate(q); c.beginPath(); c.roundRect(-3, -h, 6, h, 2); fs(c, '#6fae4e', 2.2); for (let y = 12; y < h; y += 13) path(c, `M-3 ${-y} L3 ${-y}`, null, 2); path(c, `M0 ${-h + 3} q-14 -3 -18 8 q12 1 18 -8Z M0 ${-h + 7} q14 -5 19 6 q-12 3 -19 -6Z M0 ${-h} q3 -12 12 -12 q-1 10 -12 12Z`, '#4d9440', 1.8); c.restore(); } },
      plum: c => { E(c, 0, 1, 16, 5); c.fillStyle = 'rgba(30,10,30,.22)'; c.fill(); path(c, 'M-4 0 Q-1 -14 -9 -26 M-2 -14 Q8 -22 12 -34 M-4 -20 Q0 -30 -3 -42', null, 6); path(c, 'M-4 0 Q-1 -14 -9 -26 M-2 -14 Q8 -22 12 -34 M-4 -20 Q0 -30 -3 -42', null, 3, '#7a4a3a'); for (const [x, y] of [[-11, -27], [-16, -20], [12, -35], [6, -26], [17, -28], [-3, -43], [4, -39], [-8, -36]]) { C(c, x, y, 5.4); fs(c, '#ffb3c8', 1.8); C(c, x, y, 1.8); c.fillStyle = '#ffd23a'; c.fill(); } }
    };
    function house(c, w, i) { // a small tiled house with red papers by the door
      E(c, 0, 1, w * .62, 7); c.fillStyle = 'rgba(20,10,40,.25)'; c.fill(); c.beginPath(); c.rect(-w / 2, -30, w, 30); fs(c, i & 1 ? '#e9d3b0' : '#f3e4c8', 2.6); for (const x of [-w * .3, w * .3]) { c.beginPath(); c.rect(x - 6, -22, 12, 11); fs(c, '#ffd86a', 2.2); } c.beginPath(); c.rect(-7, -20, 14, 20); fs(c, '#8a2a2a', 2.2); c.fillStyle = '#e0262e'; c.fillRect(-12, -21, 3.6, 16); c.fillRect(8.4, -21, 3.6, 16);
      path(c, `M${-w / 2 - 9} -28 Q${-w / 2 + 2} -34 ${-w * .3} -52 L${w * .3} -52 Q${w / 2 - 2} -34 ${w / 2 + 9} -28Z`, ['#3f5f86', '#8a3a3a', '#4f7a6a'][i % 3], 2.8); for (let x = -w * .36; x <= w * .37; x += 9) path(c, `M${x * .8} -51 L${x * 1.15} -30`, null, 1.5, 'rgba(255,255,255,.35)');
    }
    function gate(c) { // the way into the village
      c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(-52, -3, 104, 8); for (const x of [-42, 42]) { c.beginPath(); c.roundRect(x - 6, -66, 12, 68, 2); fs(c, '#c8202c', 2.8); } c.beginPath(); c.roundRect(-50, -72, 100, 12, 2); fs(c, '#ffc93a', 2.8); path(c, 'M-64 -70 Q-46 -76 -36 -94 L36 -94 Q46 -76 64 -70Z', '#2f6a5e', 3); for (let x = -40; x <= 40; x += 11) path(c, `M${x * .78} -92 L${x * 1.2} -73`, null, 1.6, 'rgba(255,255,255,.35)'); c.beginPath(); c.arc(0, -66, 9, 0, TAU); fs(c, '#c8202c', 2.4); path(c, 'M-4 -66 h8 M0 -70 v8', null, 2, '#ffd23a');
      for (const x of [-25, 25]) { c.save(); c.translate(x, -45); c.scale(.52, .52); lantern(c); c.restore(); }
    }
    // The whole ground, drawn once for a screen of w x h dots. at(x, y) turns field places into screen units.
    function ground(n, w, h, k, ox, oy, tall) {
      const P = PLACE[n], M = NIANGATE.map(n), s = canvas(w, h), c = s.getContext('2d', { alpha: false }), at = (x, y) => tall ? [y, x] : [x, y]; c.fillStyle = P.g; c.fillRect(0, 0, w, h); c.setTransform(k, 0, 0, k, ox, oy); c.lineJoin = c.lineCap = 'round';
      const X0 = -ox / k, Y0 = -oy / k, X1 = (w - ox) / k, Y1 = (h - oy) / k; let q = 91 + n * 37; const R = () => (q = q * 16807 % 2147483647) / 2147483647, all = M.roads.flat(), far = (x, y) => { let m = 1e9; for (let i = 0; i < all.length; i += 4) { const [a, b] = at(all[i][0], all[i][1]); m = Math.min(m, Math.hypot(a - x, b - y)); } return m; };
      if (P.step) for (let y = Y0 - 60, i = 0; y < Y1 + 80; y += 74, i++) { c.beginPath(); c.moveTo(X0, y); for (let x = X0; x <= X1 + 30; x += 30) c.lineTo(x, y + Math.sin(x * .012 + i * 1.7) * 22); c.lineTo(X1 + 30, Y1 + 99); c.lineTo(X0, Y1 + 99); c.closePath(); c.fillStyle = i & 1 ? P.h : P.g; c.fill(); c.lineWidth = 5; c.strokeStyle = P.l; c.stroke(); }
      else for (let i = 0; i < 60; i++) { E(c, X0 + R() * (X1 - X0), Y0 + R() * (Y1 - Y0), 40 + R() * 80, 14 + R() * 26); c.fillStyle = i % 3 ? P.h : P.l; c.globalAlpha = i % 3 ? .75 : .35; c.fill(); } c.globalAlpha = 1;
      for (const [lw, col, dy] of [[62, P.edge, 3], [54, P.road, 0]]) for (const r of M.roads) { c.beginPath(); r.forEach((p, i) => { const [x, y] = at(p[0], p[1]); c[i ? 'lineTo' : 'moveTo'](x, y + dy); }); if (tall) c.lineTo(r[r.length - 1][1], Math.max(Y1, 760) + 20); else c.lineTo(Math.max(X1, 760) + 20, r[r.length - 1][1]); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
      for (const r of M.roads) for (let i = 6; i < r.length; i += 9) { const [x, y] = at(r[i][0], r[i][1]); c.fillStyle = i % 2 ? 'rgba(255,240,210,.35)' : 'rgba(70,35,20,.16)'; E(c, x + R() * 38 - 19, y + R() * 38 - 19, 3 + R() * 4, 2 + R() * 2); c.fill(); }
      if (P.fest) for (let i = 0; i < 170; i++) { const r = M.roads[i % M.roads.length], p = r[Math.floor(R() * r.length)], [x, y] = at(p[0], p[1]); c.save(); c.translate(x + R() * 60 - 30, y + R() * 60 - 30); c.rotate(R() * 6); c.fillStyle = ['#e0262e', '#ffcc3a', '#ff7a5a'][i % 3]; c.fillRect(-3, -1.6, 6, 3.2); c.restore(); }
      // the mountains, where the Nians live
      const len = tall ? X1 - X0 : Y1 - Y0, list = [];
      if (tall) { for (let x = X0 - 20, i = 0; x < X1 + 60; x += 74, i++) { const m = 36 + (i * 53 % 34); path(c, `M${x - 66} ${Y0} L${x - 58} ${Y0 + 8} L${x - 14} ${Y0 + m} L${x + 10} ${Y0 + m - 12} L${x + 62} ${Y0 + 6} L${x + 66} ${Y0}Z`, P.hill, 0); } }
      for (let i = 0; i < len / 62; i++) { const u = (i + .5) * 62 + R() * 18, [x, y] = tall ? [X0 + u, Math.max(Y0 + 34, 6)] : [Math.max(X0 + 14, -30) + (i & 1) * 16, Y0 + u]; if (far(x, y - 14) > 66) list.push({ y: y + 18, f: () => { const z = .8 + (i * 37 % 10) / 20; c.save(); c.translate(x, y + 18); c.scale(z, z); path(c, 'M-44 0 L-26 -40 L-14 -30 L2 -66 L20 -34 L28 -42 L44 0Z', P.hill, 3); path(c, 'M-7 -48 L2 -66 L12 -48 L6 -42 L1 -49 L-3 -42Z M-31 -29 L-26 -40 L-19 -34 L-24 -28Z', '#fff', 0); c.restore(); } }); }
      // trees, off the road and away from where animals stand
      const used = M.pads.concat(M.spots).map(p => at(p.x, p.y)); for (let i = 0; i < 700; i++) { const x = X0 + R() * (X1 - X0), y = Y0 + 40 + R() * (Y1 - Y0); if ((tall ? y : x) > 640 || (tall ? y : x) < 70 || far(x, y - 14) < 52 || used.some(p => Math.hypot(p[0] - x, p[1] - y + 14) < 54)) continue; used.push([x, y]); const z = .85 + R() * .35; list.push({ y, f: () => { c.save(); c.translate(x, y); c.scale(z, z); TREE[P.tree](c, P); c.restore(); } }); }
      // the village
      const end = M.roads[0][M.roads[0].length - 1], [gx, gy] = at(end[0], end[1]);
      if (tall) { for (let x = X0 + 34, i = 0; x < X1; x += 82, i++) for (const y of [726, 800, 874]) if (Math.abs(x - gx) > 84 && y < Y1 + 60) list.push({ y: y + (i & 1) * 9, f: () => { c.save(); c.translate(x, y + (i & 1) * 9); house(c, 58, i + y); c.restore(); } }); }
      else for (let y = Y0 + 62, i = 0; y < Y1 + 40; y += 76, i++) for (const x of [716, 800, 884, 968]) if ((y < gy - 40 || y > gy + 92) && x < X1 + 40) list.push({ y: y + (x > 760 ? 12 : 0), f: () => { c.save(); c.translate(x, y + (x > 760 ? 12 : 0)); house(c, 58, i + x); c.restore(); } });
      for (const o of list.sort((a, b) => a.y - b.y)) o.f();
      if (P.dark) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(18,14,60,.2)'; c.fillRect(0, 0, w, h); c.restore(); }
      for (const [r, a] of [[210, .5]]) { const g = c.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, `rgba(255,190,80,${a})`); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(gx - r, gy - r, r * 2, r * 2); }
      c.save(); c.translate(gx, gy + 32); gate(c); c.restore();
      return s;
    }
    function pad(c, on, glow, t) { E(c, 0, 4, 31, 20); c.fillStyle = 'rgba(30,15,50,.28)'; c.fill(); E(c, 0, 0, 30, 19); fs(c, on ? '#d8262e' : '#f6ead2', 3); E(c, 0, -1, 22, 13); c.lineWidth = 2.4; c.strokeStyle = on ? '#ffc93a' : '#c9a878'; c.stroke(); if (!on) path(c, 'M-7 -1 h14 M0 -6 v10', null, 3.4, '#b98d5a'); if (glow) { E(c, 0, 0, 34 + Math.sin(t * 5) * 3, 23 + Math.sin(t * 5) * 2); c.lineWidth = 5; c.strokeStyle = '#ffd23a'; c.stroke(); } }
    const drop = () => { for (const x in cache) delete cache[x]; }; // gives the memory back
    return { INK, TAU, C, E, fs, path, canvas, stamp, scale, drop, beast, extra, lantern, house, TREE, nian, face, icon, small, put, ground, pad, spark, ICON };
  })();
  NIANGATE.ART = ART; // also drawn by Firecracker chain (js/crackers.js) and Nian's towers (js/niantowers.js)
  const SIM = NIANGATE, T = SIM.TEAM, M = MINI, data = M.store, TAU = Math.PI * 2, calm = () => A11Y.calm(), MODE = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
  // What is kept (js/keep.js knows the names): stars for each night on each level (easy0 to hard7), s_ help you have seen.
  const rec = () => data.niangate || {}, mark = (k, v = 1) => { const d = data.niangate = data.niangate || {}; if (!(d[k] >= v)) { d[k] = v; M.keep(); } };
  const au = (q, ...a) => { try { return AUDIO[q](...a); } catch (e) {} }; // a sound that fails must never stop a tap from working
  const goat = () => TELL.T.yang === false ? 'goat' : YANG.form, name = k => k === 'goat' ? YANG.NAMES[goat()] : WORDS.team[k][0], im = q => q === 'cracker' ? '<img alt="" src="' + ART.icon(q) + '">' : '<img class="ng-a" alt="" src="' + M.pic(q) + '">';
  const star = '<svg viewBox="0 0 24 24" class="X" aria-hidden="true"><path d="M12 2l3 6.6 7.1.8-5.3 4.8 1.5 7L12 17.7l-6.3 3.5 1.5-7L1.9 9.4 9 8.6z"/></svg>', stars = n => '<span class="ng-st" role="img" aria-label="' + n + ' of 3 stars">' + [0, 1, 2].map(i => star.replace('X', i < n ? 'on' : '')).join('') + '</span>';
  const LAST = WORDS.nights.length; let mode = 'easy';

  function niangate(root) {
  const quit = new AbortController(), listen = (t, e, f) => t.addEventListener(e, f, { signal: quit.signal });
  root.innerHTML = '<div class="ng-m"><canvas class="ng-stage" width="720" height="360" aria-hidden="true"></canvas><div class="ng-panel"><p class="ng-lead">Scare the Nians away before they eat the New Year dumplings.</p><div class="ng-modes" role="radiogroup" aria-label="How hard"></div><div class="ng-nights"></div></div>' +
    '<details class="ng-book"><summary>Who does what</summary><ul>' + Object.keys(T).map(q => '<li>' + im(q) + '<span><b>' + name(q) + '</b><span>' + WORDS.team[q][1] + '</span></span></li>').join('') + Object.keys(SIM.NIANS).map(q => '<li><img alt="" src="' + ART.face(q) + '"><span><b>' + WORDS.nians[q][1] + '</b><span>' + (WORDS.hints[q] || 'They come in crowds. A rooster scares many at once.') + '</span></span></li>').join('') + '</ul></details></div>' +
    '<dialog class="ng" aria-label="Nian at the gate"><div class="ng-bar"><div class="ng-stat ng-plates" role="img"><img alt="" src="' + ART.icon('dumpling') + '"><b></b></div><div class="ng-stat ng-coins" role="img"><img alt="" src="' + ART.icon('coin') + '"><b></b></div><b class="ng-wave"></b><button class="ng-pause" type="button" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button></div>' +
    '<div class="ng-field"><canvas class="ng-c" role="img" aria-label="The road from the mountains to the village gate"></canvas><div class="ng-spots"></div><div class="ng-toast" role="status" hidden></div></div>' +
    '<div class="ng-ctrl"><p class="ng-msg" aria-live="polite"></p><div class="ng-cards"></div><div class="ng-acts"><button class="btn ng-go" type="button"></button><button class="ng-gong" type="button"><i></i><img alt="" src="' + ART.icon('gong') + '"><b>Gong</b></button><button class="ng-fast" type="button" aria-pressed="false">Speed 1</button></div></div>' +
    '<div class="ng-veil" hidden><div class="ng-card" role="dialog" aria-labelledby="ng-card-t" tabindex="-1"></div></div></dialog>';
  const R = s => root.querySelector(s), D = R('.ng'), $ = s => D.querySelector(s), cv = $('.ng-c'), c = cv.getContext('2d', { alpha: false });
  let S = null, playing = false, paused = false, frozen = false, fast = false, now = 0, held = null, spot = null, chosen = null, guide = 0; const mine = {}; // who comes along each night, once the player has changed it
  const was = {}; // what the numbers and words show now, in English: the page may show them in another language
  // The guide only looks at what is on the field, so no order of taps can jam it: 1 pick an animal, 2 pick a place, 3 start.
  const steps = () => { if (guide) guide = S.team.length ? 3 : held && held !== 'cracker' ? 2 : 1; };

  // ---- the size of things
  let tall = true, k = 1, ox = 0, oy = 0, dpr = 1, ground = null;
  const at = (x, y) => tall ? [y, x] : [x, y];
  function size() {
    if (!D.open || !S) return; const r = $('.ng-field').getBoundingClientRect(); if (!r.width || !r.height) return; tall = r.height > r.width * .95; dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr;
    const w = tall ? SIM.H : SIM.W, h = tall ? SIM.W : SIM.H; k = Math.min(r.width / w, r.height / h); ox = (r.width - w * k) / 2; oy = (r.height - h * k) / 2; ART.scale(k * dpr); ground = ART.ground(S.night, cv.width, cv.height, k * dpr, ox * dpr, oy * dpr, tall); buttons();
  }
  listen(window, 'resize', size);

  // ---- places to tap: real buttons over the picture, so keys and screen readers can use them too
  function buttons() {
    const box = $('.ng-spots'), f = document.activeElement, was = box.contains(f) && [...box.children].indexOf(f); box.textContent = ''; if (!S) return; const road = held === 'cracker';
    (road ? S.M.spots : S.M.pads).forEach((p, i) => {
      const b = document.createElement('button'), [x, y] = at(p.x, p.y), d = Math.max(44, Math.min(76, 92 * k)), a = !road && S.team.find(a => a.pad === i); b.type = 'button'; b.dataset.p = i; b.style.cssText = `left:${ox + x * k}px;top:${oy + (y - (a ? 14 : 0)) * k}px;width:${d}px;height:${d}px;margin:${-d / 2}px`;
      b.setAttribute('aria-label', road ? `Road, place ${i + 1}${S.bangs.some(b => b.spot === i) ? ', firecrackers here' : ''}` : a ? `${name(a.kind)}, level ${a.lv + 1}` : `Empty place ${i + 1}`); b.onclick = () => road ? tapRoad(i) : tapPad(i); box.append(b);
    });
    if (was !== false) (box.children[was] || box.children[0]).focus({ preventScroll: true }); // the buttons are new, but the focus stays
  }
  cv.parentNode.addEventListener('click', e => { if (e.target.closest('button') || frozen || !playing) return; if (held && held !== 'cracker') { let m = 1e9, j = -1; const r = cv.getBoundingClientRect(); S.M.pads.forEach((p, i) => { const [x, y] = at(p.x, p.y), d = Math.hypot(ox + x * k - e.clientX + r.left, oy + y * k - e.clientY + r.top); if (d < m) { m = d; j = i; } }); if (m < 40) return tapPad(j); } held = spot = chosen = null; panel(); });
  function tapPad(i) {
    if (frozen) return; const a = S.team.find(a => a.pad === i); if (a) { chosen = a; held = spot = null; au('fx', 'beep'); return panel(); }
    chosen = null; if (held) return put(held, i); spot = spot === i ? null : i; au('fx', 'beep'); panel();
  }
  function put(kind, i) { if (S.coins < T[kind].cost) return poor(T[kind].cost); if (SIM.place(kind, i)) { held = spot = null; panel(); } }
  function tapRoad(i) { if (frozen) return; if (SIM.lift(i)) { au('fx', 'beep'); return panel(); } if (S.bangs.length >= T.cracker.max) return tell(`Only ${T.cracker.max} strings of firecrackers fit on the road at once.`); if (S.coins < T.cracker.cost) return poor(T.cracker.cost); SIM.lay(i); mark('s_cracker'); panel(); }
  function take(kind) {
    if (frozen || !S.pick.includes(kind)) return; chosen = null; if (S.coins < T[kind].cost) { held = null; panel(); return poor(T[kind].cost); }
    if (spot !== null && kind !== 'cracker') return put(kind, spot); spot = null; held = held === kind && !guide ? null : kind; au('fx', 'beep'); panel();
  }
  const poor = n => { tell(`That costs ${n} coins. Scare more Nians to earn some.`); au('fx', 'bump'); };
  let tellT = 0, tellText = ''; const tell = t => { tellText = t; tellT = 2.6; message(); };

  // ---- the words and buttons under the field
  function coming() { const n = {}; for (const [q, m] of SIM.NIGHTS[S.night].waves[S.wave]) n[q] = (n[q] || 0) + m; return Object.entries(n).map(([q, m]) => q === 'great' ? WORDS.nians[q][0] : m + ' ' + WORDS.nians[q][0]).join(', ').replace(/, ([^,]*)$/, ' and $1') + (n.great ? '' : ' Nians'); }
  function message() {
    const m = $('.ng-msg'); let t = '', hot = false; const room = (innerWidth < 600 ? 96 : innerHeight < 560 ? 92 : 160) / Math.min(1.25, A11Y.get('size') / 100); // letters that fit
    if (tellT > 0) { t = tellText; hot = true; }
    else if (guide && held !== 'cracker' && !chosen) { t = guide === 1 && spot !== null ? 'Now tap the monkey below to put it there.' : ['', 'Tap the monkey below to pick it.', 'Now tap a shining place beside the road.', 'Good! Now press Start wave 1.'][guide]; hot = true; }
    else if (held === 'cracker') t = 'Tap the road to lay firecrackers. Tap them again to pick them up.';
    else if (held) { t = WORDS.team[held][1]; if (t.length < room - 30) t += ' Tap a place beside the road.'; }
    else if (chosen) t = `${name(chosen.kind)}, level ${chosen.lv + 1} of 3. ${WORDS.team[chosen.kind][1]}`;
    else if (spot !== null) t = 'Who should stand here?';
    else if (S.state === 'calm') { const q = SIM.NIGHTS[S.night].waves[S.wave].map(w => WORDS.hints[w[0]]).filter(Boolean); t = 'Next: ' + coming() + '.'; const need = SIM.NIGHTS[S.night].waves[S.wave].some(w => w[0] === 'shadow') && !S.team.some(a => a.kind === 'dog'); if (need) { t += ' You need a dog to find the shadows!'; hot = true; } else if (S.night === 0 && S.wave === 1 && !rec().s_cracker) { t = 'New! Pick the firecrackers, then tap the road. They bang when a Nian steps on them.'; hot = true; } else if (q[0] && t.length + q[0].length < room) t += ' ' + q[0]; }
    else t = S.gong >= 100 ? 'The gong is ready. It pushes every Nian back!' : 'Tap an animal to level it up.';
    if (was.msg !== t) m.textContent = was.msg = t; m.classList.toggle('tell', hot);
  }
  function panel() {
    if (!S) return; steps(); const box = $('.ng-cards'), team = S.pick, f = document.activeElement, was = box.contains(f) && Object.keys(f.dataset)[0], A = chosen;
    if (A) {
      const u = SIM.upPrice(A); box.className = 'ng-cards two'; box.innerHTML = `<button type="button" data-u ${u && S.coins >= u ? '' : 'disabled'}>${u ? 'Level up<small>' + u + ' coins. ' + (innerHeight < 420 ? '' : A.kind === 'rabbit' ? 'Slows more, reaches further' : A.kind === 'goat' ? 'Pushes further, reaches further' : A.kind === 'pig' ? 'Finds more coins' : A.kind === 'horse' ? 'Scares more, runs further' : A.kind === 'snake' ? 'Stares longer, reaches further' : A.kind === 'rat' ? 'Helps more, reaches further' : A.kind === 'ox' ? 'Works longer, reaches further' : 'Scares more, reaches further') + '</small>' : 'Top level!<small>As good as it gets</small>'}</button><button type="button" class="w" data-h>Send home<small>Get ${SIM.back(A)} coins back</small></button><button type="button" class="w" data-x>Done</button>`;
      box.querySelector('[data-u]').onclick = () => { if (SIM.up(A)) panel(); }; box.querySelector('[data-h]').onclick = () => { SIM.home(A); chosen = null; panel(); }; box.querySelector('[data-x]').onclick = () => { chosen = null; panel(); };
    } else {
      if (box.className !== 'ng-cards' || box.dataset.n !== String(team) || !box.children.length) { box.className = 'ng-cards'; box.dataset.n = team; box.innerHTML = Object.keys(T).filter(x => team.includes(x)).map(x => `<button type="button" class="ng-k" data-k="${x}" aria-label="${name(x)}, ${T[x].cost} coins">${im(x)}<em>${x === 'cracker' ? 'Crackers' : name(x)}</em><i>${T[x].cost}</i></button>`).join(''); box.querySelectorAll('.ng-k').forEach(b => b.onclick = () => take(b.dataset.k)); }
      box.querySelectorAll('.ng-k').forEach(b => { const x = b.dataset.k; b.classList.toggle('no', S.coins < T[x].cost); b.classList.toggle('sel', held === x); b.setAttribute('aria-pressed', held === x); b.classList.toggle('ng-glow', (guide === 1 && x === 'monkey') || (x === 'cracker' && S.night === 0 && S.wave === 1 && S.state === 'calm' && !rec().s_cracker && !held && !chosen)); });
    }
    if (was && !box.contains(document.activeElement)) (box.querySelector('[data-' + was + ']:not([disabled])') || box.querySelector('button:not([disabled])')).focus({ preventScroll: true });
    const g = $('.ng-go'); g.disabled = S.state !== 'calm'; g.textContent = S.state === 'calm' ? (S.wave + 1 === S.of ? 'Start last wave' : 'Start wave ' + (S.wave + 1)) : 'Here they come!'; g.classList.toggle('ng-glow', guide === 3); message(); buttons(); hud();
  }
  function hud() {
    for (const [id, v] of [['plates', S.plates], ['coins', S.coins]]) if (was[id] !== v) { const e = $('.ng-' + id); e.lastElementChild.textContent = v; e.setAttribute('aria-label', v + (id === 'plates' ? ' dumplings left' : ' coins')); if (was[id] !== undefined && (id === 'plates' || v > was[id])) { e.classList.remove('ng-pop'); void e.offsetWidth; e.classList.add('ng-pop'); } was[id] = v; if (!chosen) D.querySelectorAll('.ng-cards .ng-k').forEach(b => b.classList.toggle('no', S.coins < T[b.dataset.k].cost)); else { const u = $('.ng-cards [data-u]'), q = SIM.upPrice(chosen); if (u) u.disabled = !q || S.coins < q; } }
    const w = `Wave ${Math.min(S.wave + 1, S.of)} of ${S.of}`; if (was.wave !== w) $('.ng-wave').textContent = was.wave = w; const G = $('.ng-gong'), on = S.gong >= 100; G.firstElementChild.style.width = S.gong + '%'; if (G.classList.contains('ready') !== on) { G.classList.toggle('ready', on); G.setAttribute('aria-label', on ? 'Bang the gong' : 'Gong, not ready yet'); message(); } G.classList.toggle('ng-glow', frozen);
  }
  $('.ng-go').onclick = () => { if (frozen || !SIM.go()) return; if (guide) { guide = 0; mark('s_guide'); } if (held !== 'cracker') held = null; spot = null; au('fx', 'go'); panel(); };
  $('.ng-gong').onclick = () => { if (S.gong < 100) return tell('Scare more Nians to get the gong ready.'); if (S.state !== 'wave') return tell('Save the gong for when the Nians come.'); if (frozen) { frozen = false; mark('s_gong'); $('.ng-toast').hidden = true; } SIM.gong(); hud(); };
  $('.ng-fast').onclick = () => { fast = !fast; $('.ng-fast').textContent = fast ? 'Speed 2' : 'Speed 1'; $('.ng-fast').setAttribute('aria-pressed', fast); };
  listen(window, 'keydown', e => {
    if (!D.open || A11Y.quiet(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!$('.ng-veil').hidden) { const all = [...D.querySelectorAll('.ng-card button:not([disabled])')]; if (e.key === 'Tab') { const i = all.indexOf(document.activeElement), l = all.length - 1; if (l < 0) e.preventDefault(); else if (e.shiftKey ? i <= 0 : i === l) { all[e.shiftKey ? l : 0].focus(); e.preventDefault(); } } if (e.key === 'Escape') { e.preventDefault(); if (esc) esc(); } return; }
    if (e.key === 'Escape') e.preventDefault(); if (!playing) return; const q = '123456'.indexOf(e.key); if (q >= 0 && e.key.length === 1) { const L = Object.keys(T).filter(x => S.pick.includes(x)); if (L[q]) take(L[q]); } if (e.code === 'KeyG') $('.ng-gong').click(); if (e.key === 'Escape') { if (held || chosen || spot !== null) { held = chosen = spot = null; panel(); } else if (!frozen) pause(); } if (e.code === 'KeyP' && !frozen) pause();
    if (/^Arrow/.test(e.key)) { const L = [...D.querySelectorAll('.ng-spots button')], i = L.indexOf(document.activeElement), dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0; let to = L[0]; if (i >= 0) { const a = L[i].getBoundingClientRect(); let m = 1e9; to = null; for (const b of L) { const r = b.getBoundingClientRect(), x = r.x - a.x, y = r.y - a.y, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 8 && f + s * 2 < m) { m = f + s * 2; to = b; } } } if (to) to.focus(); e.preventDefault(); }
  });

  // ---- bits that fly about, and the sounds
  let fx = [], shake = 0; const bit = (x, y, n, cols, v = 120, life = .6, r = 4) => { if (calm()) n = Math.ceil(n / 3); if (fx.length > 240) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .8); fx.push({ k: 'bit', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 40, t: 0, life: life * (.7 + Math.random() * .6), r: r * (.6 + Math.random() * .8), col: cols[i % cols.length] }); } };
  const ring = (x, y, r, col, life = .35, w = 7) => fx.push({ k: 'ring', x, y, r, col, t: 0, life, w }), say = (x, y, text, col = '#fff', size = 19) => fx.push({ k: 'say', x, y, text, col, size, t: 0, life: 1 }), jolt = n => { if (!calm()) shake = Math.max(shake, n); };
  const last = {}, snd = (q, gap = .1) => { if (now - (last[q] ?? -9) > gap) { last[q] = now; au('fx', q); } }, GOLD = ['#ffd84a', '#fff3b0', '#ff9a2a'], RED = ['#e0262e', '#ffcc3a', '#ff7a3a'];
  let toastT = 0; const toast = (t, s = 2.6) => { const e = $('.ng-toast'); e.textContent = t; e.hidden = false; toastT = s; };
  const here = o => at(o.x, o.y), over = f => { const [x, y] = at(f.x, f.y); return [x, y - (f.fly ? 34 : 0)]; }, // over: where a flying Nian is seen
    once = q => { if (rec()['s_' + q]) return false; mark('s_' + q); return true; };
  const EV = {
    place(a) { const [x, y] = here(a); a.born = now; bit(x, y, 14, GOLD, 150); au('fx', 'coin'); }, lay() { au('fx', 'coin'); }, up(a) { const [x, y] = here(a); bit(x, y - 20, 24, GOLD, 200); say(x, y - 66, 'Level ' + (a.lv + 1) + '!', '#ffe27a'); au('fx', 'card'); }, home() { au('fx', 'jump'); },
    hit({ f, weak, from }) { const [x, y] = over(f); if (weak && from !== 'gong' && from !== 'goat' && now - (f.told || -9) > 2) { f.told = now; say(x, y - 62, 'Hmph!', '#fff', 16); } },
    away(f) { const [x, y] = here(f), N = SIM.NIANS[f.kind]; bit(x, y - 18, 8, ['#fff', '#ffd84a', '#cfe4ff'], 130); if (N.coin) say(x, y - 50, '+' + N.coin, '#ffe27a', 17); snd('jump', .12); if (f.kind === 'great') { jolt(10); bit(x, y - 40, 60, RED, 320, 1.1, 6); toast('The Great Nian runs away!', 4); snd('finish'); } },
    crow({ a, r }) { const [x, y] = here(a); ring(x, y - 10, r, '#ffcf4a', .42, 6); snd('cue', .5); }, pounce({ a, f, miss }) { const [x, y] = here(f); a.pt = now; a.to = [x, y]; if (miss && now - (f.told || -9) > 1.5) { f.told = now; say(x, y - 56, 'Too fast!', '#fff', 17); } setTimeout(() => { bit(x, y - 10, 10, ['#ff9a2e', '#fff', '#2a1410'], 170); }, 130); jolt(3); snd('bump', .12); }, throw() { snd('beep', .16); },
    butt({ a, f }) { const [x, y] = here(f); a.pt = now; a.to = [x, y]; setTimeout(() => { bit(x, y - 14, 12, ['#fff', '#ffe27a', '#cfe4ff'], 190); ring(x, y - 10, 34, '#fff', .25, 6); }, 130); if (now - (a.told || -9) > 4) { a.told = now; say(x, y - 56, 'Bonk!', '#fff', 20); } jolt(4); snd('bump', .12); }, gallop(a) { const [x, y] = here(a); bit(x, y + 6, 10, ['#e8c89a', '#fff'], 150, .5, 5); if (now - (a.told || -9) > 6) { a.told = now; say(x, y - 56, 'Clip-clop!', '#ffe27a', 18); } snd('go', .5); }, back(a) { const [x, y] = here(a); a.born = now; bit(x, y, 6, GOLD, 110); },
    stare({ a, f }) { const [x, y] = here(a), [X, Y] = over(f); fx.push({ k: 'beam', x, y: y - 26, X, Y: Y - 20, col: '#a8f06a', w: 6, t: 0, life: .5 }); ring(X, Y - 14, 30, '#a8f06a', .5, 6); if (now - (a.told || -9) > 5) { a.told = now; say(X, Y - 60, 'Sssss!', '#d9ff9a', 18); } snd('beep', .3); },
    breathe({ a, ux, uy, R }) { const [x, y] = here(a), [vx, vy] = at(ux, uy); fx.push({ k: 'beam', x: x + vx * 20, y: y - 16 + vy * 20, X: x + vx * R, Y: y - 16 + vy * R, col: '#ffb43a', w: 22, t: 0, life: .4 }); for (let i = 1; i < 6; i++) bit(x + vx * R * i / 5, y - 16 + vy * R * i / 5, 4, GOLD, 90, .5, 4); snd('cue', .4); },
    sing({ f, n }) { const [x, y] = over(f); if (n) { ring(x, y - 14, 115, '#ff9ad0', .6, 5); if (now - (f.told || -9) > 4) { f.told = now; say(x, y - 66, 'La la la!', '#ffd0ea', 17); } snd('card', .8); } },
    stamp({ a, r }) { const [x, y] = here(a); ring(x, y + 8, r, '#c98a4a', .45, 10); bit(x, y + 10, 16, ['#e8c89a', '#fff', '#b98d62'], 190, .5, 5); if (now - (a.told || -9) > 4) { a.told = now; say(x, y - 56, 'Stomp!', '#ffe27a', 20); } jolt(5); snd('bump', .12); }, dig({ a, n }) { const [x, y] = here(a); say(x, y - 52, '+' + n, '#ffe27a', 19); bit(x, y + 4, 9, GOLD, 140); snd('coin', .2); },
    land(s) { const [x, y] = here(s); if (s.kind === 'dog') ring(x, y, 20, '#fff', .2, 4); else bit(x, y, 6, RED, 130, .35, 3.4); }, bang(b) { const [x, y] = here(b); ring(x, y, T.cracker.r, '#ff6a2a', .32, 11); bit(x, y, 30, RED, 270, .8, 5); say(x, y - 34, 'BANG!', '#ffd24a', 30); jolt(7); snd('bump', .05); snd('rumble', .3); if (held === 'cracker') buttons(); },
    gong() { const r = SIM.W; jolt(8); ring(tall ? SIM.H / 2 : SIM.W, tall ? SIM.W : SIM.H / 2, r, '#ffd84a', .8, 20); snd('go'); toast('GONG! Every Nian jumps back!', 1.6); }, ready() { snd('card'); if (rec().s_gong) toast('The gong is ready!', 1.6); },
    found(f) { const [x, y] = here(f); say(x, y - 50, 'Sniff! Found!', '#ffe27a', 16); snd('cue', .4); }, ate(f) { const e = S.M.roads[0], [x, y] = at(...e[e.length - 1]); say(x - 30, y - 60, 'Yum!', '#ffb0b8', 26); snd('rumble', .3); jolt(6); if (once('ate')) toast('Nian ate a dumpling! Keep at least one safe.'); },
    come(q) { if (q === 'great') { toast('The Great Nian is here!', 3); snd('rumble'); } else if (q === 'shadow' && !S.team.some(a => a.kind === 'dog')) toast('Who is there? Nobody can see the shadows without a dog!', 3); },
    roar({ f, n }) { const [x, y] = here(f); ring(x, y - 40, 230, '#b8202e', .6, 14); jolt(9); snd('rumble'); say(x, y - 130, 'ROOAAR!', '#ffd0a0', 32); if (n) toast(S.gong >= 100 ? 'Your friends cover their ears! Bang the gong!' : 'Your friends cover their ears for a moment!', 3); },
    wave() {}, calm(b) { toast(`Wave ${S.wave} is over! ${b} coins for you.`, 2.4); snd('cheer'); panel(); }, lost() { snd('rumble'); const me = S; setTimeout(() => S === me && end(false), 900); }, won() { snd('finish'); const me = S; setTimeout(() => S === me && end(true), 1300); } // unless the player has started another night meanwhile
  };
  SIM.on((q, d) => EV[q] && EV[q](d));

  // ---- the picture
  const sprite = (a, up, x, y, z, dir, t) => { c.save(); c.translate(x, y); c.scale(z, z); PLUSH.draw(c, a, 0, 0, t, { air: up !== 0, vy: up > 0 ? 60 : 0, flip: dir < 0 }); c.restore(); }; // up: -1 rising, 1 coming down
  const halo = (x, y, r, col, line) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = 3; c.setLineDash([10, 9]); c.strokeStyle = line; c.stroke(); c.setLineDash([]); } };
  function draw() {
    if (!ground) return; const j = shake > .2 ? [(Math.random() - .5) * shake, (Math.random() - .5) * shake] : [0, 0]; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground, 0, 0); c.setTransform(k * dpr, 0, 0, k * dpr, (ox + j[0] * k) * dpr, (oy + j[1] * k) * dpr); c.lineJoin = c.lineCap = 'round'; const t = calm() ? 0 : now;
    for (const a of S.team) { const [x, y] = here(a); if (a.kind === 'rabbit' && !(a.ears > 0)) halo(x, y, SIM.reach(a), 'rgba(235,245,255,.26)'); if (a.kind === 'dog' && !(a.ears > 0)) halo(x, y, SIM.reach(a), 'rgba(255,214,110,.13)'); }
    for (const a of S.team) if (a.kind === 'rat' && !(a.ears > 0)) { const [x, y] = here(a); halo(x, y, SIM.reach(a), 'rgba(255,226,122,.16)', 'rgba(255,226,122,.8)'); }
    if (chosen) { const [x, y] = here(chosen); halo(x, y, SIM.reach(chosen), 'rgba(255,255,255,.22)', '#fff'); }
    if (held && held !== 'cracker') { const f = document.activeElement, h = $('.ng-spots button:hover') || (f && f.closest('.ng-spots') && f); if (h) { const p = S.M.pads[+h.dataset.p], [x, y] = here(p); halo(x, y, T[held].r, 'rgba(255,255,255,.22)', '#fff'); } }
    S.M.pads.forEach((p, i) => { const [x, y] = here(p), a = S.team.find(a => a.pad === i); c.save(); c.translate(x, y); ART.pad(c, !!a, !a && (spot === i || (held && held !== 'cracker')), t); c.restore(); });
    if (held === 'cracker') S.M.spots.forEach((p, i) => { if (S.bangs.some(b => b.spot === i)) return; const [x, y] = here(p); c.beginPath(); c.arc(x, y, 17 + Math.sin(t * 5) * 2, 0, TAU); c.fillStyle = 'rgba(255,226,122,.55)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); });
    const L = []; for (const b of S.bangs) { const [x, y] = here(b); L.push([y, () => { ART.put(c, ART.small('cracker', .92), x, y - 6); c.save(); c.translate(x, y - 6); ART.spark(c, t + b.spot); c.restore(); }]); }
    for (const f of S.foes) { const [x, y] = here(f); if (x < -90 || y < -60) continue; L.push([y + .1, () => nian(f, x, y, t)]); }
    for (const q of S.runs) { const [x, y] = here(q); L.push([y + 1, () => { c.save(); c.translate(x, y + 8); c.scale(1.05, 1.05); PLUSH.draw(c, 'horse', 0, 0, t, { run: true, flip: (q.face = Math.abs(at(q.dx, 0)[0]) > .5 ? Math.sign(at(q.dx, 0)[0]) : q.face || 1) < 0 }); c.restore(); }]); }
    for (const a of S.team) { const [x, y] = here(a); if (a.away) continue; L.push([y + (now - a.pt < .34 ? 40 : 0), () => animal(a, x, y, t)]); }
    L.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
    for (const s of S.shots) { const [x, y] = here(s); c.save(); c.translate(x, y); if (s.kind === 'dog') { const [q, w] = here(s.f); c.rotate(Math.atan2(w - 14 - y, q - x)); c.strokeStyle = ART.INK; for (const [col, lw] of [[ART.INK, 8], ['#fff', 4]]) { c.strokeStyle = col; c.lineWidth = lw; for (const d of [-7, 3]) { c.beginPath(); c.arc(d - 6, 0, 11, -.8, .8); c.stroke(); } } } else { c.rotate(now * 14); c.beginPath(); c.roundRect(-5, -9, 10, 18, 3); c.fillStyle = '#e0262e'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = ART.INK; c.stroke(); c.fillStyle = '#ffd23a'; c.fillRect(-4, -6, 8, 4); } c.restore(); }
    for (const p of fx) { const u = p.t / p.life; c.globalAlpha = Math.max(0, 1 - u * u); if (p.k === 'bit') { c.fillStyle = p.col; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 1.5); } else if (p.k === 'beam') { for (const [w, col] of [[p.w, p.col], [p.w * .4, '#fff']]) { c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.X, p.Y); c.lineWidth = w * (1 - u * .6); c.strokeStyle = col; c.stroke(); } } else if (p.k === 'ring') { c.beginPath(); c.arc(p.x, p.y, p.r * (1 - (1 - u) ** 2), 0, TAU); c.lineWidth = p.w; c.strokeStyle = p.col; c.stroke(); } else { c.font = `700 ${p.size * Math.max(1, .8 / k)}px Fredoka, sans-serif`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = ART.INK; c.strokeText(p.text, p.x, p.y - 26 * u); c.fillStyle = p.col; c.fillText(p.text, p.x, p.y - 26 * u); } } c.globalAlpha = 1;
  }
  function animal(a, x, y, t) {
    const pop = a.born && now - a.born < .3 ? 1 + Math.sin((now - a.born) / .3 * Math.PI) * .25 : 1, z = .92 * (1 + a.lv * .07) * pop, deaf = a.ears > 0; let up = 0, X = x, Y = y + 6;
    if (now - a.pt < .34) { const u = (now - a.pt) / .34, q = Math.sin(u * Math.PI); X += (a.to[0] - x) * q; Y += (a.to[1] - y) * q - 26 * Math.sin(u * TAU / 2); up = u < .5 ? -1 : 1; } else if (a.act > .2 && a.kind !== 'tiger' && a.kind !== 'goat') { up = -1; Y -= calm() ? 0 : 8 * Math.sin((a.act - .2) / .25 * Math.PI); }
    if (deaf) c.globalAlpha = .6; sprite(a.kind, up, X, Y, z, at(a.dir, 0)[0] || 1, t + a.pad * .37); c.globalAlpha = 1;
    if (deaf) { c.font = '700 26px Fredoka, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = ART.INK; c.fillStyle = '#ffe27a'; const s = 'Too loud!'; c.font = `700 ${17 * Math.max(1, .75 / k)}px Fredoka, sans-serif`; c.strokeText(s, x, y - 62); c.fillText(s, x, y - 62); }
    if (!deaf && a.kind !== 'rat' && a.kind !== 'rabbit' && SIM.pace(a) < 1) for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * .5) % 1, X = x + (i ? 24 : -24), Y = y - 14 - u * 20; c.globalAlpha = calm() ? 1 : 1 - u; c.beginPath(); c.moveTo(X - 6, Y + 5); c.lineTo(X, Y - 3); c.lineTo(X + 6, Y + 5); c.lineWidth = 6.5; c.strokeStyle = ART.INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffe27a'; c.stroke(); c.globalAlpha = 1; } // quicker, thanks to a rat
    for (let i = 0; i < a.lv; i++) { c.beginPath(); c.arc(x - (a.lv - 1) * 8 + i * 16, y + 17, 6, 0, TAU); c.fillStyle = '#ffc93a'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = ART.INK; c.stroke(); }
  }
  function nian(f, x, y, t) {
    const N = SIM.NIANS[f.kind], hide = f.hidden && f.seen <= 0 && !f.gone, look = f.gone ? 'scared' : hide ? 'dark' : f.hurt > .08 ? 'hurt' : f.roaring > 0 ? 'roar' : f.stun > 0 || f.push > 0 ? 'scared' : '', fr = calm() || f.stun > 0 ? 0 : Math.floor(f.id * 3 + (f.gone ? now * 26 : f.d * .16 / N.size * .62)) & 7; let dir = f.dir; if (tall) { const R = S.M.roads[f.road], p = SIM.at(R, f.d + 24), q = SIM.at(R, f.d - 24), dx = p[1] - q[1]; if (Math.abs(dx) > 14) f.face = Math.sign(dx); dir = f.face || (f.id & 1 ? 1 : -1); } else { const R = S.M.roads[f.road], p = SIM.at(R, f.d + 24), q = SIM.at(R, f.d - 24), dx = p[0] - q[0]; if (Math.abs(dx) > 14) f.face = Math.sign(dx); dir = f.face || 1; } if (f.gone) dir = -dir;
    if (f.fly) { c.beginPath(); c.ellipse(x, y + 8, 20, 6, 0, 0, TAU); c.fillStyle = 'rgba(20,10,40,.28)'; c.fill(); y -= 34 + (calm() ? 0 : Math.sin(t * 3 + f.id) * 3); }
    c.save(); c.translate(x, y + 9); c.scale(dir, 1); if (f.gone) c.globalAlpha = Math.max(0, 1 - f.away / 1.3); else if (hide) c.globalAlpha = .55; ART.put(c, ART.nian(f.kind, fr, look, N.size), 0, 0); if (f.kind === 'carrier' && !f.gone) for (const [X, Y, i] of [[-62, -72, 0], [-34, -84, 3], [-8, -112, 5]]) ART.put(c, ART.nian('cub', 0, look, N.size * .4), X * N.size, Y * N.size + Math.sin(t * 9 + i) * 1.4); if (f.kind === 'kite' || (f.kind === 'singer' && !f.gone && !(f.stun > 0))) { c.scale(N.size, N.size); ART.extra(c, f.kind, t); } c.restore();
    if (f.bare > 0 && !f.gone && N.thick) { c.beginPath(); c.ellipse(x, y + 8, 30 * N.size / .44 * .8, 9, 0, 0, TAU); c.lineWidth = 4; c.strokeStyle = '#ffc93a'; c.stroke(); }
    if (f.slow < 1 && !f.gone) { c.beginPath(); c.ellipse(x, y + 8, 26 * N.size / .44 * .8, 7, 0, 0, TAU); c.lineWidth = 3.4; c.strokeStyle = '#fff'; c.stroke(); }
    if (!f.gone && f.hp < f.of) { const big = f.kind === 'great', w = big ? 120 : 34 + N.size * 14, Y = y - 132 * N.size - 4; c.beginPath(); c.roundRect(x - w / 2, Y, w, big ? 13 : 8, 5); c.fillStyle = '#4a2030'; c.fill(); c.beginPath(); c.roundRect(x - w / 2, Y, Math.max(5, w * f.hp / f.of), big ? 13 : 8, 5); c.fillStyle = '#ffc93a'; c.fill(); c.beginPath(); c.roundRect(x - w / 2, Y, w, big ? 13 : 8, 5); c.lineWidth = 2.6; c.strokeStyle = ART.INK; c.stroke(); }
  }

  // ---- cards
  let esc = null, cardN = 0;
  function card(html, cls = '', out = null, wait = 350) { const d = $('.ng-card'); d.className = 'ng-card' + (cls ? ' ng-' + cls : ''); d.innerHTML = html; d.scrollTop = 0; $('.ng-veil').hidden = false; esc = null; const b = d.querySelectorAll('button'), id = ++cardN; b.forEach(x => x.disabled = true); setTimeout(() => { if (id !== cardN) return; b.forEach(x => x.disabled = false); esc = out; const g = d.querySelector('[data-main]'); if (g && D.open) g.focus({ preventScroll: true }); }, wait); d.focus({ preventScroll: true }); /* a last tap in the game must not press a button here */ }
  const shut = () => { cardN++; $('.ng-veil').hidden = true; esc = null; const g = $('.ng-cards button'); if (g) g.focus({ preventScroll: true }); }, on = (s, f) => { const e = $('.ng-card ' + s); if (e) e.onclick = f; };
  const music = () => au('play', ['terraces', 'bamboo', 'peaks', 'ice', 'palace', 'city', 'river', 'mountain'][S.night]);
  function play(n, seed) {
    au('init'); S = SIM.start(n, mode, seed || Date.now() % 1e6 + 1, mine[n]); S.gentle = A11Y.get('gentle'); if (!D.open) { D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); then = 0; raf = requestAnimationFrame(frame); }
    ASSETS.warmSprites(SIM.NIGHTS[n].team.filter(q => q !== 'cracker').map(q => q === 'goat' ? goat() : q)); playing = true; paused = true; frozen = false; held = spot = chosen = null; fx = []; tellT = toastT = shake = bank = 0; $('.ng-toast').hidden = true; for (const q in was) delete was[q]; guide = n === 0 && !rec().s_guide ? 1 : 0; $('.ng-cards').textContent = ''; panel(); size(); music();
    intro();
  }
  // The card before a night: which Nian is coming, which friends are new, and who comes along.
  const choice = () => SIM.NIGHTS[S.night].team.filter(q => q !== 'cracker');
  function intro() {
    const n = S.night, N = WORDS.nights[n], why = N.why || (N.friend && !N.nowhy && WORDS.team[N.friend[0]][2]), pick = choice().length > SIM.PICK;
    card('<img class="ng-pic" alt="" src="' + ART.face(N.foe) + '"><p class="ng-n"><b>Night ' + (n + 1) + ' of ' + LAST + '</b></p><h2 id="ng-card-t">' + N.title + '</h2><p>' + N.text + '</p>' + (N.friend || []).map(q => '<div class="ng-friend">' + im(q) + '<span><b>' + name(q) + ' joins you!</b><span>' + WORDS.team[q][1] + '</span></span></div>').join('') + (why ? '<p class="ng-why">' + why + '</p>' : '') + '<div class="row"><button class="btn" data-main data-go>Let\u2019s go!</button>' + (pick ? '<button class="btn ghost ng-mine" data-t aria-label="Change your team"><span>' + S.pick.filter(q => q !== 'cracker').map(im).join('') + '</span>Change team</button>' : '') + '</div>'); on('[data-t]', squad); on('[data-main]', () => { shut(); paused = false; au('fx', 'go'); });
  }
  // Only five friends can come along, so from the third night on the player chooses.
  function squad() {
    const n = S.night, need = SIM.NIGHTS[n].need, all = choice(); let l = S.pick.filter(q => q !== 'cracker'), text = '';
    card('<h2 id="ng-card-t">Who comes along?</h2><div class="ng-pick">' + all.map(q => '<button type="button" data-q="' + q + '">' + im(q) + '<b>' + name(q) + '</b></button>').join('') + '</div><p class="ng-who" role="status"></p><div class="row"><button class="btn" data-main></button></div>', '', () => intro());
    const show = () => { const d = $('.ng-card'), left = SIM.PICK - l.length; d.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.q))); d.querySelector('.ng-who').textContent = text || 'Tap a friend to leave it at home or to bring it along.'; const m = d.querySelector('[data-main]'); m.textContent = left ? 'Pick ' + left + ' more' : 'Ready!'; m.setAttribute('aria-disabled', !!left); };
    $('.ng-card').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = b.dataset.q; au('fx', 'beep'); if (q === need && l.includes(q)) text = 'Dog has to come. Nobody else can sniff out the shadow Nians.'; else if (l.includes(q)) { l = l.filter(x => x !== q); text = name(q) + ' stays at home.'; } else if (l.length >= SIM.PICK) text = 'Only five can come. Tap one of them to leave it at home first.'; else { l.push(q); text = WORDS.team[q][1]; } show(); });
    on('[data-main]', () => { if (l.length < SIM.PICK) { text = 'Pick five friends.'; return show(); } mine[n] = l; S.pick = SIM.five(n, l); panel(); intro(); }); show();
  }
  function end(won) {
    if (!playing) return; playing = false; S.over = true; const n = S.night, st = won ? SIM.stars() : 0; if (won) mark(mode + n, st); au('stop'); $('.ng-toast').hidden = true; const foe = !won && S.foes.find(f => !f.gone), tip = foe && WORDS.hints[foe.kind];
    const bits = calm() ? '' : Array.from({ length: 26 }, (_, i) => '<i style="left:' + i * 3.9 + '%;background:' + ['#e0262e', '#ffc93a', '#2f8f6a'][i % 3] + ';animation-delay:' + -(i * 7 % 30) / 10 + 's"></i>').join('');
    card(won ? '<div class="ng-bits" aria-hidden="true">' + bits + '</div><h2 id="ng-card-t">The village won!</h2><div class="ng-won">' + [...new Set(S.team.map(a => a.kind))].map(im).join('') + '</div><p>' + stars(st) + '</p><p>You scared off ' + S.scared + ' Nians and kept ' + S.plates + ' of ' + SIM.PLATES + ' dumplings.</p>' + (st < 3 ? '<p>Keep 9 or more for three stars.</p>' : '') + (n === 4 || n === LAST - 1 ? '<p><b>Happy New Year!</b></p>' : '') + '<div class="row">' + (n < LAST - 1 ? '<button class="btn" data-main data-n>Next night</button>' : '') + '<button class="btn' + (n < LAST - 1 ? ' ghost" data-a' : '" data-main data-a') + '>Play again</button><button class="btn ghost" data-m>All nights</button></div>'
      : '<img class="ng-pic" alt="" src="' + ART.face(foe ? foe.kind : 'cub') + '"><h2 id="ng-card-t">Nian ate all the dumplings!</h2><p>You got to wave ' + (S.wave + 1) + ' of ' + S.of + '.</p><p>' + (tip || 'Put animals where the road bends, so they can reach it twice. Level up your best ones.') + '</p><div class="row"><button class="btn" data-main data-a>Try again</button><button class="btn ghost" data-m>All nights</button></div>', won ? 'win' : '', leave, 600);
    on('[data-n]', () => { shut(); play(n + 1); }); on('[data-a]', () => { shut(); play(n); }); on('[data-m]', leave);
  }
  function pause() {
    if (!playing || paused) return; paused = true; au('stop'); const back = () => { shut(); paused = false; music(); }, lab = () => AUDIO.muted ? 'Sound on' : 'Sound off';
    card('<h2 id="ng-card-t">Paused</h2><p>Night ' + (S.night + 1) + ', ' + MODE[mode] + '</p>' + (M.TOUCH() || A11Y.get('noKeys') ? '' : '<p class="ng-why">Keys: 1 to 6 pick a card, the arrows and Enter pick a place, G is the gong, P pauses.</p>') + '<div class="row"><button class="btn" data-main>Carry on</button><button class="btn ghost" data-a>Start this night again</button><button class="btn ghost" data-s>' + lab() + '</button><button class="btn ghost" data-m>All nights</button></div>', '', back, 150);
    on('[data-main]', back); on('[data-a]', () => { shut(); play(S.night); }); on('[data-m]', leave); on('[data-s]', () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); $('.ng-card [data-s]').textContent = lab(); });
  }
  $('.ng-pause').onclick = () => { if (!frozen) pause(); }; listen(document, 'visibilitychange', () => { if (document.hidden) { if (playing && !paused && !frozen) pause(); else au('stop'); } else if (playing && !paused) music(); });
  // Back to the page. The big picture of the field is given back too.
  function leave() { playing = paused = frozen = false; cardN++; esc = null; cancelAnimationFrame(raf); $('.ng-veil').hidden = $('.ng-toast').hidden = true; au('stop'); const was = D.open, cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (was) D.close(); ART.drop(); ground = null; cv.width = cv.height = 1; menu(); const p = R('[data-start]'); if (was && p) p.focus({ preventScroll: true }); }
  D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('close', () => { if (playing) leave(); });

  // ---- the page: pick a level and a night
  function menu() {
    const box = R('.ng-modes'); if (!box) return; A11Y.hold(box, () => { box.innerHTML = Object.keys(MODE).map(m => '<button type="button" role="radio" aria-checked="' + (m === mode) + '" tabindex="' + (m === mode ? 0 : -1) + '" data-m="' + m + '">' + MODE[m] + '</button>').join(''); });
    const all = Object.keys(MODE), to = m => { mode = m; menu(); R('.ng-modes [data-m=' + m + ']').focus({ preventScroll: true }); }; box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => to(b.dataset.m); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); to(all[(i + d + 3) % 3]); } }; });
    const next = Math.max(0, WORDS.nights.findIndex((_, i) => !rec()[mode + i])), L = R('.ng-nights'); A11Y.hold(L, () => { L.innerHTML = WORDS.nights.map((N, i) => '<button type="button" data-n="' + i + '"' + (i === next ? ' class="go" data-start' : '') + '><img alt="" src="' + ART.face(N.foe) + '"><b>' + (i + 1) + '</b><span>' + N.name + '</span>' + stars(rec()[mode + i] || 0) + '</button>').join(''); });
    L.querySelectorAll('button').forEach(b => b.onclick = () => play(+b.dataset.n)); stage();
  }
  function stage() { // the picture on the page: the Great Nian meets the animals
    const g = R('.ng-stage').getContext('2d'), W = 720, H = 360, G = 306; g.setTransform(1, 0, 0, 1, 0, 0); g.lineJoin = g.lineCap = 'round';
    const s = g.createLinearGradient(0, 0, 0, G); s.addColorStop(0, '#3c4b94'); s.addColorStop(.6, '#8d86c4'); s.addColorStop(1, '#f7b98f'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    for (const [y, col, a] of [[.42, '#6f78b6', 90], [.24, '#56649f', 70]]) { g.beginPath(); g.moveTo(0, H); for (let x = 0, i = 0; x <= W + 90; x += 90, i++) g.lineTo(x, G - G * y - (i & 1 ? a : a * .3) * (.7 + (i * 37 % 10) / 14)); g.lineTo(W + 90, H); g.closePath(); g.fillStyle = col; g.fill(); }
    g.fillStyle = '#dce8f6'; g.beginPath(); g.ellipse(W / 2, H + 40, W * .8, 110, 0, 0, TAU); g.fill(); const put = (x, y, q, f) => { g.save(); g.translate(x, y); g.scale(q, q); f(); g.restore(); };
    put(226, 312, 1.95, () => ART.beast(g, 'great', .4, false, true)); for (const [a, x, y, q] of [['rooster', 470, 316, 1.6], ['monkey', 556, 300, 1.6], ['dog', 640, 326, 1.65]]) put(x, y, q, () => PLUSH.draw(g, a, 0, 0, 0, { static: true, flip: true }));
    put(392, 316, 1.5, () => ART.ICON.cracker(g)); for (const x of [52, 676]) put(x, 84, 1.7, () => { g.beginPath(); g.moveTo(0, -60); g.lineTo(0, -26); g.lineWidth = 3; g.strokeStyle = '#2a1410'; g.stroke(); ART.ICON.lantern(g); });
  }

  // ---- the clock
  let then = 0, bank = 0, raf = 0, hold = false; function frame(ms) { raf = requestAnimationFrame(frame); const dt = then ? Math.min(.05, (ms - then) / 1000) * A11Y.speed() : 0; then = ms; if (!hold) tick(dt); }
  // The first time the gong is ready the game stops until it is pressed.
  function teach() { if (rec().s_gong || S.gong < 100 || S.state !== 'wave' || S.foes.filter(f => !f.gone && f.d > 90).length < 2) return; frozen = true; held = spot = chosen = null; tellT = 0; panel(); toast('Your gong is ready! Press the yellow Gong button to push every Nian back.', 1e9); }
  function tick(dt) {
    if (!S || !D.open) return; now += dt; const live = playing && !paused; if (live && !frozen) teach(); if (live && !frozen) { bank += dt * (fast ? 2 : 1); while (bank >= 1 / 60) { SIM.step(1 / 60); bank -= 1 / 60; } }
    for (const p of fx) { p.t += dt; if (p.k === 'bit') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; } } fx = fx.filter(p => p.t < p.life); shake *= .86; if (!paused) { if (toastT > 0 && (toastT -= dt) <= 0) $('.ng-toast').hidden = true; if (tellT > 0 && (tellT -= dt) <= 0) message(); } if (playing) hud(); draw();
  }
  listen(window, 'assets:ready', stage); menu(); if (document.fonts) document.fonts.ready.then(() => { if (!quit.signal.aborted) size(); }); setTimeout(() => R('.ng-m') && M.show(R('.ng-stage'), R('.ng-panel')), 120);
  return { root, play, tick, size, get S() { return S; }, get frozen() { return frozen; }, get paused() { return paused; }, set hold(v) { hold = v; }, // tick and hold: for the tests
    stop() { leave(); quit.abort(); SIM.on(() => {}); } };
  }

  M.add({ id: 'niangate', group: 'more', name: 'Nian at the gate', han: '年兽来了', from: 'The story of Nian', pic: 'rooster',
    blurb: 'The Nians want the New Year dumplings. Put animals beside the road, lay firecrackers and bang the gong to scare them home.',
    about: ['An old story says that a beast called Nian comes at New Year. It is afraid of loud noise, bright light and the colour red. In the story, villagers hit drums and plates and bowls to chase it away.', 'Animals have guarded doors in China for a very long time. Families have put pictures of roosters on the door at New Year since at least the sixth century, and long ago people painted tigers on their doors to keep evil out.', 'In Chinese, goats and sheep share one name, yáng, which sounds like the word for sun. Pictures of three of them together are an old wish for a good new year. Pigs are a symbol of wealth.', 'In the story of the great race, the Rat rode across the river on the Ox. So here the Rat is good at helping its friends.', 'Nobody knows how old the story of Nian really is. The first written version we know of is only about a hundred years old.'],
    ours: 'The stubborn, fast, shadow, piggyback, singing and flying Nians are made up, and so are the jobs the animals do. Nobody gets hurt: a Nian that has been scared enough runs home to the mountains.',
    src: [['Wikipedia: Nian', 'https://en.wikipedia.org/wiki/Nian'], ['Topmarks: The Story of Nian', 'https://www.topmarks.co.uk/chinese-new-year/story-of-nian'], ['University of Michigan Museum of Art: The Rooster Protects the House', 'https://umma.umich.edu/objects/the-rooster-protects-the-house-from-suzhou-2006-2-47'], ['Wikipedia: Shenshu and Y\u00f9l\u01dc', 'https://en.wikipedia.org/wiki/Shenshu_and_Yul%C3%BC'], ['The Met: Welcoming Spring, with three goats', 'https://www.metmuseum.org/art/collection/search/39730'], ['The Met: Celebrating the Year of the Pig', 'https://www.metmuseum.org/exhibitions/listings/2019/year-of-pig']] }, niangate);
})();
