// The long run: an endless run with one button, through the six places of the race. The rules and the course are in js/runcourse.js.
// The first time something new comes up the run stops, says what to do and waits for the press, so there is no separate guide.
(() => {
  const M = MINI, esc = M.esc, RC = RUNCOURSE, PLACES = RC.PLACES, data = M.store, INK = '#2a1410', TAU = Math.PI * 2, DT = 1 / 120, calm = () => M.RM();
  const NAMES = ['Rice terraces', 'Bamboo forest', 'The river', 'Misty peaks', 'The Great Wall', 'Lantern palace'], SHORT = ['Rice', 'Bamboo', 'River', 'Peaks', 'Wall', 'Palace'];
  const NEWS = ['Off we go!', 'Bounce on the bent bamboo.', 'Hop on stones and logs.', 'Hold on to float on the wind.', 'Low lanterns and rolling drums.', 'Hop along the lion dance poles.'];
  const HERE = ['New here: hops and big jumps.', 'New here: bamboo that bounces you.', 'New here: stones, and logs that sink.', 'New here: wind you can float on.', 'New here: low lanterns and rolling drums.', 'New here: lion dance poles.'];
  // what to do, what the yellow button says, what we say if it goes wrong
  const LESSONS = {
    tap: ['Press to hop over.', 'Hop!', 'Nearly! Press right now.'], hold: ['This one is tall. Hold the button down for a big jump.', 'Hold!', 'Nearly! Keep holding a little longer.'], gap: ['Water ahead! Hop across, just before the edge.', 'Hop!', 'Nearly! Press right now.'],
    spring: ['Hop onto the bent bamboo. It will bounce you over the fence.', 'Hop!', 'Nearly! Just one quick press, to land on the bamboo.'], log: ['Logs sink under your feet. Hop off before this one does!', 'Hop!', 'Nearly! Press before the end of the log.'],
    wind: ['Jump, and keep holding. The wind carries you. Let go to come down.', 'Hold!', 'Nearly! Keep holding until you are over the ground, then let go.'], lanterns: ['Low lanterns! Just a quick press, so you stay under them.', 'Quick hop!', 'Nearly! Let go straight away, so the hop stays small.'],
    drum: ['A drum is rolling at you. Hop over it!', 'Hop!', 'Nearly! Press right now.'], poles: ['Lion dance poles! Press once for each one: hop, hop, hop.', 'Hop!', 'Nearly! Press again each time you land.'],
    lift: ['This one is tall. Hop, then press again in the air.', 'Hop!', 'Nearly! Hop now, then press again in the air.'], again: ['Now! Press again, and the Rooster lifts you.', 'Again!', ''],
    climb: ['This one is tall. Hop onto it, and the Monkey holds on.', 'Hop!', 'Nearly! Hop now, onto the tall one.'], vine: ['Too wide to hop! Hop to the vine, and the Monkey holds on.', 'Hop!', 'Nearly! Hop now, just before the edge.'], leap: ['Now! Press again to leap off.', 'Leap!', ''],
    flap: ['This one is tall. Hop, then press again to flap.', 'Hop!', 'Nearly! Hop now, then press again to flap.'], beat: ['Now! Press to flap. You have four flaps until you land.', 'Flap!', ''],
    woof: ['This one is tall. Hop, then press again to bark.', 'Hop!', 'Nearly! Hop now, then press again to bark.'], bark: ['Now! Press to bark, and down it comes.', 'Woof!', ''], bridge: ['Too wide to hop! Hop, then press again to bark at the bamboo.', 'Hop!', 'Nearly! Hop now, then press again to bark.'],
    flop: ['This one is tall. Hop, then press again to belly-flop.', 'Hop!', 'Nearly! Hop now, then press again to belly-flop.'], boing: ['Now! Press to flop, and the Pig bounces up high.', 'Flop!', ''],
    ride: ['The Ox gives you a ride! Hop onto its back.', 'Hop!', 'Nearly! Hop now, onto the Ox.'], ferry: ['Too wide to hop! Hop onto the Ox, and it swims you over.', 'Hop!', 'Nearly! Hop now, just before the edge.'], head: ['Now! Leap off the Ox’s head.', 'Leap!', ''],
    charge: ['This one is tall. Hop, then press again to charge.', 'Hop!', 'Nearly! Hop now, then press again to charge.'], ram: ['Now! Press to charge, and smash right through.', 'Charge!', ''],
    pounce: ['This one is tall. Hop, then press again to pounce on it.', 'Hop!', 'Nearly! Hop now, then press again to pounce.'], spring1: ['Now! Press to pounce, and you spring off the top.', 'Pounce!', ''], spring2: ['And again! Pounce on the next rock.', 'Pounce!', ''], rocks: ['Too wide to hop! Hop, then press again to pounce on the rock.', 'Hop!', 'Nearly! Hop now, then press again to pounce.'],
    fly: ['This one is tall. Hold the button down to fly.', 'Hold!', 'Nearly! Keep holding a little longer.'], cloud: ['A rain cloud carried you out of trouble! Catch 30 coins to call the cloud again.', 'Go on!', ''],
    burrow: ['This one is tall. Hop, then press again to dive into the ground.', 'Hop!', 'Nearly! Hop now, then press again to dive.'], dig: ['Now! Press to dive, and tunnel right under it.', 'Dive!', ''], hoof: ['Too wide to hop! Hop onto the Horse, and it jumps over with you.', 'Hop!', 'Nearly! Hop now, onto the Horse.'],
    gallop: ['This one is tall. Hop, then press again just as you land.', 'Hop!', 'Nearly! Hop now, then press again as you land.'], clop: ['Now! Press as you land, and the Horse leaps high.', 'Leap high!', ''],
    dragon: ['The Dragon blew you out of trouble! Catch 30 coins to call the Dragon again.', 'Go on!', '']
  };
  const WHY = {
    low: 'You ran into something small. A quick press hops over it.', tall: 'That one was tall. Hold the button down for a big jump.', fence: 'The fence is too high to jump. Land on the bent bamboo first, and it bounces you over.', lantern: 'You jumped up into the lanterns. A quick press keeps the hop small.',
    drum: 'A drum rolled into you. Hop a little before it reaches you.', step: 'You ran into a step. Hop up onto it.', sank: 'The log sank under you. Hop off sooner.', pole: 'You missed a pole. Press again each time you land.', wind: 'The wind let go of you. Hold the button down to float.', fell: 'You fell into the gap. Press just before the edge, and hold for a wide one.'
  };

  // the runners: how each gets over big things, and what we say instead when it has a way of its own
  const RUNNERS = {
    rabbit: { get name() { return 'Rabbit'; }, pic: () => 'rabbit', how: 'Hold the button for a big jump.', why: {} },
    goat: { get name() { return YANG.name; }, pic: () => YANG.form, how: 'Press again in the air, and the Rooster lifts you.', why: { tall: 'That one was tall. Hop, then press again in the air.', fell: 'You fell into the gap. Press just before the edge, and again in the air for a wide one.' } },
    monkey: { get name() { return 'Monkey'; }, pic: () => 'monkey', how: 'Hop onto tall things and vines to hold on, then press to leap off.', why: { tall: 'That one was tall. Hop onto it to hold on, then press to leap off.', fence: 'Hop onto the fence to hold on, then press to leap off.', slip: 'You held on too long. Press to leap off.', fell: 'You fell into the gap. Press just before the edge.' } },
    rooster: { get name() { return 'Rooster'; }, pic: () => 'rooster', how: 'Press again in the air to flap, up to four times.', why: { tall: 'That one was tall. Hop, then press again to flap.', fence: 'The fence is high. Hop, then keep flapping.', fell: 'You fell into the gap. Press just before the edge, and flap over a wide one.' } },
    dog: { get name() { return 'Dog'; }, pic: () => 'dog', how: 'Press again in the air to bark. Big things fall over, and bamboo drops to make a bridge.', why: { tall: 'That one was tall. Hop, then press again to bark it down.', fence: 'Hop, then press again to bark the fence down.', fell: 'You fell into the gap. Press just before the edge. For a wide one, hop and bark at the bamboo.' } },
    pig: { get name() { return 'Pig'; }, pic: () => 'pig', how: 'Press again in the air to belly-flop and bounce up high. Small things get squashed.', why: { tall: 'That one was tall. Hop, press again to belly-flop, and bounce over it.', fell: 'You fell into the gap. Press just before the edge. For a wide one, belly-flop first and bounce over.' } },
    rat: { get name() { return 'Rat'; }, pic: () => 'rat', how: 'Hop onto the Ox for a ride, then leap off its head.', why: { tall: 'That one was tall. Hop onto the Ox, then leap off its head.', step: 'Hop a little sooner, to land on top.', fell: 'You fell into the gap. Press just before the edge, or when the Ox stops, to leap off its head.' } },
    ox: { get name() { return 'Ox'; }, pic: () => 'ox', how: 'Press again in the air to charge straight ahead and smash through things.', why: { tall: 'That one was tall. Hop, then press again to charge through it.', fence: 'Hop, then press again to charge through the fence.', fell: 'You fell into the gap. Press just before the edge, and charge over a wide one.' } },
    tiger: { get name() { return 'Tiger'; }, pic: () => 'tiger', how: 'Press again in the air to pounce on the next big thing, and spring off it.', why: { tall: 'That one was tall. Hop, then press again to pounce on it.', fence: 'Hop, then press again to pounce on the fence.', fell: 'You fell into the gap. Press just before the edge. For a wide one, pounce from rock to rock.' } },
    dragon: { get name() { return 'Dragon'; }, pic: () => 'dragon', how: 'Hold the button to fly. Let go to come down.', why: { tall: 'That one was tall. Hold the button down to fly over it.', fence: 'The fence is high. Hold the button down to fly over it, or bounce on the bent bamboo.', fell: 'You fell into the gap. Press just before the edge, and hold to fly over a wide one.' } },
    snake: { get name() { return 'Snake'; }, pic: () => 'snake', how: 'Press again in the air to dive into the ground and tunnel under things.', why: { tall: 'That one was tall. Hop, then press again to dive under it.', fence: 'Hop, then press again to dive under the fence.', step: 'Hop a little sooner, to land on top.', fell: 'You fell into the gap. Press just before the edge. For a wide one, hop onto the Horse.' } },
    horse: { get name() { return 'Horse'; }, pic: () => 'horse', how: 'Press again just as you land, and the Horse leaps high and far.', why: { tall: 'That one was tall. Hop, then press again as you land, to leap over it.', fell: 'You fell into the gap. Press just before the edge. For a wide one, hop first, then leap as you land.' } }
  };
  const CLOUD = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M18 46a11 11 0 0 1-1-22 15 15 0 0 1 28-3 12.500 12.500 0 0 1 2 25z" fill="#fff" stroke="#2a1410" stroke-width="4" stroke-linejoin="round"/></svg>'); // helps when the Dragon is the one running
  const onOx = S => S.on && S.segs.find(s => s.id === S.on && s.k === 'ox'), atHead = S => { const o = onOx(S); return o && o.go === 2 && S.x > o.x + o.w - .2 * RC.speed(S.n); };
  const TWO = { lift: ['again', S => !S.on && S.vy < 60], flap: ['beat', S => !S.on && S.vy < 60], climb: ['leap', S => S.cling], vine: ['leap', S => S.cling], woof: ['bark', S => !S.on && S.vy < 60], bridge: ['bark', S => !S.on && S.vy < 60], flop: ['boing', S => !S.on && S.vy < 60], charge: ['ram', S => !S.on && S.vy < 60], ride: ['head', atHead], ferry: ['head', atHead], pounce: ['spring1', S => !S.on && S.vy < 60], rocks: ['spring1', S => !S.on && S.vy < 60, 'spring2', S => !S.on && !S.aim && S.vy < 60], burrow: ['dig', S => !S.on && S.vy < 60], gallop: ['clop', S => S.on && S.beat > 0] }; // help in two parts: what comes next, and when
  const relearn = new Set(); // help the player has asked to see again

  // ---- the pictures. Drawn in the units of the course, with y pointing down from the ground line.
  const LOOK = [ // top, its light edge, earth, darker earth, what is in the gaps, its light edge
    ['#7fb54a', '#b5d96a', '#b98350', '#a06c3d', '#5fb0c9', '#d8f3f5'], ['#5fa052', '#9acb74', '#8f7047', '#785b37', '#5aa9a5', '#d3f0e4'], ['#d9bd84', '#f3dfae', '#b48f5c', '#9a7748', '#3f93b8', '#c9ecf5'],
    ['#8d7fa6', '#c3b7d8', '#75688f', '#62567a', '#efe6f5', '#ffffff'], ['#f4f7fb', '#ffffff', '#a99684', '#8f7d6c', '#dfe7f3', '#ffffff'], ['#c8202f', '#ffc93a', '#a31527', '#860f20', '#fbd58c', '#fff3d0']];
  const line = (c, w = 4) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const box = (c, x, y, w, h, r, f, lw = 4) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (lw) line(c, lw); };
  const box$ = box; // `box` is the frame of the game further down
  const dot = (c, x, y, r, f, lw = 4) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); if (lw) line(c, lw); };
  const poly = (c, p, f, lw = 4) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = f; c.fill(); if (lw) line(c, lw); };

  function back(c, W, H, gy, x, n, dpr) { // the painted backdrop, in screen pixels
    const e = ASSETS.bg(PLACES[n % 6], { height: 1 }), h = gy / .73; if (!e) { const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#f3a56f'); g.addColorStop(1, '#fdf0d0'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else { const w = h * e.layers[0].img.width / e.layers[0].img.height, L = ASSETS.fitted(e, Math.round(h * dpr)) || e.layers; for (const l of L) { let q = -((x * l.pf) % w); if (q > 0) q -= w; for (; q < W; q += w - .5) c.drawImage(l.img, q, 0, w, h); } }
    if (Math.floor(n / 6) % 2) { c.fillStyle = 'rgba(28,22,78,.46)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,248,220,' + (.3 + (i * 7 % 6) / 10) + ')'; c.fillRect((i * 173.3) % W, (i * 71.7) % (gy * .5), 2.4, 2.4); } }
  }
  function under(c, x0, x1, bottom, n, t, dark) { // water or mist in the gaps
    const L = LOOK[n % 6], misty = [3, 4, 5].includes(n % 6); c.fillStyle = L[4]; c.beginPath(); c.moveTo(x0, bottom);
    if (misty) { const s = 70; for (let x = Math.floor(x0 / s) * s; x < x1 + s; x += s) c.arc(x + s / 2, 58 + Math.sin(t * .8 + x) * 3, s * .56, Math.PI, 0); } else for (let x = Math.floor(x0 / 12) * 12; x < x1 + 12; x += 12) c.lineTo(x, 34 + Math.sin(x * .045 + t * 2.4) * 4);
    c.lineTo(x1, bottom); c.fill(); c.strokeStyle = L[5]; c.lineWidth = 4; if (!misty) { c.beginPath(); for (let x = Math.floor(x0 / 12) * 12; x < x1 + 12; x += 12) c.lineTo(x, 36 + Math.sin(x * .045 + t * 2.4) * 4); c.stroke(); c.globalAlpha = .5; for (let r = 0; r < 3; r++) for (let x = Math.floor(x0 / 170) * 170; x < x1; x += 170) { const q = x + r * 57 + Math.sin(t + r) * 10; c.beginPath(); c.moveTo(q, 74 + r * 42); c.lineTo(q + 52, 74 + r * 42); c.stroke(); } c.globalAlpha = 1; }
    if (dark) { c.fillStyle = 'rgba(28,22,78,.3)'; c.fillRect(x0, 20, x1 - x0, bottom); }
  }
  function ground(c, s, bottom, x0, x1) {
    const L = LOOK[s.n % 6], y = -s.y, a = Math.max(s.x, x0 - 20), b = Math.min(s.x + s.w, x1 + 20), p = s.n % 6; if (b <= a) return; c.save(); c.beginPath(); c.rect(a, y, b - a, bottom - y + 20); c.fillStyle = L[2]; c.fill(); c.clip(); c.fillStyle = L[3];
    const each = (g, f) => { for (let x = Math.floor(a / g) * g; x < b + g; x += g) f(x, Math.round(x / g)); };
    if (p === 0) for (let r = 0; r < 6; r++) { c.fillStyle = r % 2 ? L[2] : '#96b34d'; c.beginPath(); c.moveTo(a, bottom + 40); for (let x = Math.floor(a / 40) * 40; x < b + 40; x += 40) c.lineTo(x, y + 58 + r * 46 + Math.sin(x * .008 + r) * 9); c.lineTo(b, bottom + 40); c.fill(); }
    else if (p === 4) { for (let r = 0; r < 9; r++) { c.fillRect(a, y + 24 + r * 34, b - a, 4); each(76, x => c.fillRect(x + (r % 2) * 38, y + 24 + r * 34, 4, 34)); } }
    else if (p === 5) { c.fillRect(a, y + 60, b - a, bottom); c.fillStyle = L[1]; c.fillRect(a, y + 52, b - a, 7); each(120, x => { dot(c, x + 60, y + 100, 17, L[1], 0); dot(c, x + 60, y + 100, 11, L[3], 0); c.fillStyle = L[1]; c.fillRect(x + 55, y + 95, 10, 10); }); }
    else if (p === 3) each(96, (x, i) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + (i * 37 % 30), bottom + 20); c.lineTo(x + 90, bottom + 20); c.lineTo(x + 34, y); c.fill(); });
    else each(88, (x, i) => { for (let r = 0; r < 5; r++) { c.beginPath(); c.ellipse(x + (r % 2) * 44 + (i * 31 % 17), y + 54 + r * 46, 15, 8, 0, 0, TAU); c.fill(); } });
    c.fillStyle = L[0]; c.fillRect(a, y, b - a, 20); c.beginPath(); each(34, x => c.arc(x + 17, y + 18, p === 5 ? 0 : 13, 0, Math.PI)); c.fill(); c.fillStyle = L[1]; c.fillRect(a, y + 2, b - a, 6); c.restore();
    c.beginPath(); if (s.x >= a) { c.moveTo(s.x, bottom + 20); c.lineTo(s.x, y); } else c.moveTo(a, y); c.lineTo(b, y); if (s.x + s.w <= b) c.lineTo(b, bottom + 20); line(c, 5);
  }
  function float(c, s, t, bottom) {
    const y = -s.y + s.d;
    if (s.k === 'stone') { c.beginPath(); c.moveTo(s.x, y + 10); c.quadraticCurveTo(s.x, y, s.x + 16, y); c.lineTo(s.x + s.w - 16, y); c.quadraticCurveTo(s.x + s.w, y, s.x + s.w, y + 10); c.lineTo(s.x + s.w + 12, y + 74); c.lineTo(s.x - 12, y + 74); c.closePath(); c.fillStyle = '#9aa0a6'; c.fill(); line(c, 5); c.fillStyle = '#c9ced2'; c.fillRect(s.x + 16, y + 6, s.w - 32, 7); }
    if (s.k === 'log') { const r = s.t > .1 ? Math.sin(t * 40) * 1.5 : Math.sin(t * 2) * 2; box(c, s.x, y + r, s.w, 38, 18, '#a8683a', 5); c.strokeStyle = '#7f4a26'; c.lineWidth = 4; for (let x = s.x + 40; x < s.x + s.w - 60; x += 74) { c.beginPath(); c.moveTo(x, y + r + 14 + (x % 3) * 5); c.lineTo(x + 38, y + r + 14 + (x % 3) * 5); c.stroke(); } dot(c, s.x + s.w - 18, y + r + 19, 15, '#e7bd86', 4); dot(c, s.x + s.w - 18, y + r + 19, 6, '#c98f56', 0); }
    if (s.k === 'ox') { const wet = s.stop !== undefined; c.save(); if (wet) { c.beginPath(); c.rect(s.x - 60, -2000, s.w + 120, 2036); c.clip(); } plush(c, 'ox', wet ? 'swim' : 'idle', t * (s.go === 1 ? 9 : 5), s.x + s.w / 2 + 6, y + 76, .76); c.restore(); }
    if (s.k === 'horse') plush(c, 'horse', s.go === 1 ? 'jump' : 'idle', s.go === 1 ? (s.x - s.from > (s.stop - s.from) / 2 ? 1 : 0) : t * 5, s.x + s.w / 2 + 6, y + 76, .76);
    if (s.k === 'plank') return;
    if (s.k === 'pole') { const m = s.x + s.w / 2; box(c, m - 13, y + 14, 26, bottom - y, 0, '#c8202f'); c.fillStyle = '#ffc93a'; for (let q = y + 60; q < bottom; q += 80) c.fillRect(m - 11, q, 22, 12); box(c, s.x, y, s.w, 20, 9, '#ffc93a', 5); c.fillStyle = '#fff0b8'; c.fillRect(s.x + 10, y + 5, s.w - 20, 4); }
  }
  const low = [
    (c, w) => { box(c, -w, -26, w * 2, 26, 7, '#c98f4e'); c.fillStyle = '#a06c3d'; c.fillRect(-w + 4, -15, w * 2 - 8, 4); for (const [x, y] of [[-11, -28], [10, -28], [0, -37]]) dot(c, x, y, 9, '#ff9a2a'); },
    c => { for (const [x, h] of [[-13, 26], [12, 30], [0, 40]]) { poly(c, [[x - 11, 0], [x - 6, -h * .6], [x, -h], [x + 6, -h * .6], [x + 11, 0]], '#b6884a'); c.fillStyle = '#8fc05a'; c.fillRect(x - 2, -h + 5, 4, 9); } },
    c => { poly(c, [[-22, 0], [-18, -24], [-4, -38], [13, -32], [22, 0]], '#8d9298'); poly(c, [[-12, -22], [-3, -31], [6, -28], [-2, -20]], '#c3c8cc', 0); },
    c => { poly(c, [[-22, 0], [-16, -30], [2, -40], [17, -24], [22, 0]], '#7c6f95'); poly(c, [[-10, -25], [1, -33], [8, -26]], '#b8abd0', 0); },
    c => { dot(c, 0, -15, 20, '#fff'); c.fillStyle = '#fff'; c.fillRect(-24, -4, 48, 6); dot(c, 0, -32, 11, '#fff'); dot(c, 4, -34, 2.4, INK, 0); poly(c, [[9, -31], [20, -28], [9, -27]], '#ff8a2a', 2.5); },
    c => { box(c, -21, -34, 42, 34, 5, '#e0262e'); c.fillStyle = '#ffc93a'; c.fillRect(-4, -32, 8, 30); c.fillRect(-19, -21, 38, 7); dot(c, 0, -37, 6, '#ffc93a', 3); }
  ];
  function tall(c, p) {
    if (p < 2) { poly(c, [[-22, 0], [-26, -50], [-12, -96], [0, -120], [12, -96], [26, -50], [22, 0]], '#e6b64a'); c.strokeStyle = '#b98326'; c.lineWidth = 4; for (const x of [-12, 0, 12]) { c.beginPath(); c.moveTo(x, -6); c.quadraticCurveTo(x * 1.3, -60, x * .3, -104); c.stroke(); } box(c, -26, -68, 52, 11, 4, '#c8202f', 3); }
    else if (p < 5) { box(c, -20, -14, 40, 14, 3, '#9aa0a6'); box(c, -9, -58, 18, 46, 2, '#b9bec2'); box(c, -20, -92, 40, 36, 4, '#9aa0a6'); box(c, -11, -84, 22, 20, 3, '#ffd96a', 3); poly(c, [[-32, -90], [-10, -112], [0, -122], [10, -112], [32, -90]], '#7e858b'); }
    else { c.strokeStyle = '#6d4327'; c.lineWidth = 6; for (const [x, y] of [[-20, -112], [2, -122], [20, -106]]) { c.beginPath(); c.moveTo(0, -56); c.quadraticCurveTo(x * .3, -80, x, y); c.stroke(); } for (const [x, y] of [[-20, -110], [-13, -92], [2, -120], [5, -96], [20, -104], [14, -84], [-6, -78]]) { dot(c, x, y, 8, '#ff9fb6', 2.5); dot(c, x, y, 2.5, '#fff3b0', 0); } c.beginPath(); c.moveTo(-9, -62); c.lineTo(9, -62); c.quadraticCurveTo(8, -52, 21, -36); c.quadraticCurveTo(24, -10, 11, 0); c.lineTo(-11, 0); c.quadraticCurveTo(-24, -10, -21, -36); c.quadraticCurveTo(-8, -52, -9, -62); c.fillStyle = '#f3f7ff'; c.fill(); line(c); c.fillStyle = '#2f62b8'; c.fillRect(-18, -34, 36, 5); dot(c, 0, -18, 7, '#2f62b8', 0); }
  }
  function lantern(c, x, y, t, up) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x, y - up); c.stroke(); c.save(); c.translate(x, y - 46); c.rotate(Math.sin(t * 2 + x) * .05); box(c, -10, -4, 20, 8, 2, '#ffc93a', 3); c.beginPath(); c.ellipse(0, 20, 24, 18, 0, 0, TAU); c.fillStyle = '#e0262e'; c.fill(); line(c); c.strokeStyle = '#ff8a6a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 20, 10, 16, 0, 0, TAU); c.stroke(); box(c, -9, 35, 18, 6, 2, '#ffc93a', 3); c.restore(); }
  function drum(c, x, y, a) { c.save(); c.translate(x, y - 29); c.rotate(a); dot(c, 0, 0, 29, '#c8202f', 5); dot(c, 0, 0, 20, '#fff0d6', 3); for (let i = 0; i < 8; i++) dot(c, Math.cos(i * TAU / 8) * 24.5, Math.sin(i * TAU / 8) * 24.5, 2.5, '#ffc93a', 0); c.fillStyle = '#c8202f'; c.beginPath(); c.arc(0, 0, 11, 0, Math.PI); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 11, Math.PI, 0); c.fill(); c.restore(); }
  function thing(c, o, S, t, top) {
    const p = o.n % 6, x = o.x, y = -o.y, tip = o.down === undefined ? 0 : (calm() ? 1 : Math.min(1, (S.t - o.down) / .32) ** 2) * Math.PI / 2; // tip: how far it has fallen over after a bark
    if (o.k === 'bridge') { c.save(); c.translate(x, y); c.rotate(-tip); box(c, -11, -o.w - 14, 22, o.w + 14, 6, '#7fb54a', 5); c.fillStyle = '#4f8433'; for (let r = 40; r < o.w; r += 56) c.fillRect(-9, -r, 18, 6); if (!tip) { poly(c, [[8, -120], [44, -140], [30, -114]], '#8fc05a', 3); poly(c, [[-8, -176], [-44, -196], [-30, -170]], '#8fc05a', 3); } c.restore(); return; }
    if (tip) { c.save(); c.translate(x + 18, y); c.rotate(tip); c.translate(-18, 0); o.k === 'tall' ? tall(c, p) : o.k === 'drum' ? drum(c, 0, 0, 0) : [-15, 0, 15].forEach(q => box(c, q - 8, -o.h, 16, o.h, 4, '#7fb54a', 4)); c.restore(); return; }
    if (o.k === 'coin') { const w = Math.abs(Math.cos(t * 3 + o.id * .4)); c.save(); c.translate(x, y); c.scale(.35 + .65 * w, 1); dot(c, 0, 0, 13, '#ffc93a', 3.5); c.strokeStyle = '#b97a12'; c.lineWidth = 2.5; c.strokeRect(-4, -4, 8, 8); c.restore(); return; }
    if (o.k === 'low' || o.k === 'tall') { c.save(); c.translate(x, y); o.k === 'low' ? low[p](c, 21) : tall(c, p); c.restore(); }
    if (o.k === 'rock') { poly(c, [[x - 38, y + 130], [x - 31, y - o.h + 14], [x - 18, y - o.h], [x + 16, y - o.h], [x + 31, y - o.h + 14], [x + 38, y + 130]], '#9aa0a6', 5); poly(c, [[x - 18, y - o.h + 8], [x + 12, y - o.h + 8], [x + 8, y - o.h + 18], [x - 20, y - o.h + 18]], '#c9ced2', 0); }
    if (o.k === 'lantern') lantern(c, x, y, t, 900);
    if (o.k === 'drum') drum(c, x, y, x / 29);
    if (o.k === 'fence') { for (const q of [-15, 0, 15]) { box(c, x + q - 8, y - o.h, 16, o.h, 4, '#7fb54a', 4); c.fillStyle = '#4f8433'; for (let r = 40; r < o.h; r += 46) c.fillRect(x + q - 6, y - r, 12, 5); } box(c, x - 27, y - 170, 54, 11, 3, '#c98f4e', 3); box(c, x - 27, y - 60, 54, 11, 3, '#c98f4e', 3); }
    if (o.k === 'spring') { const d = o.hit !== undefined ? Math.max(0, 1 - (S.t - o.hit) * 2.4) : 0, q = d * Math.cos((S.t - (o.hit || 0)) * 30) * 22; for (const [lw, col] of [[17, INK], [9, '#ffc93a']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 62, y); c.quadraticCurveTo(x - 50, y - 38 + q * .5, x, y - 34 + q); c.quadraticCurveTo(x + 50, y - 38 + q * .5, x + 62, y); c.stroke(); } c.fillStyle = '#b97a12'; for (const k of [-30, 0, 30]) c.fillRect(x + k - 2, y - 40 + q + Math.abs(k) * .12, 4, 10); poly(c, [[x + 58, y - 6], [x + 84, y - 26], [x + 72, y - 2]], '#7fb54a', 3); }
    if (o.k === 'vine') { const a = Math.sin(t * 1.6 + o.id) * (S.cling === o.id ? 0 : 7); for (const [lw, col] of [[13, INK], [6, '#7fb54a']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x, y - 200, x + a, y - 34); c.stroke(); } for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, v = y - 70 - i * 62; poly(c, [[x + 3 * q, v], [x + 24 * q, v - 15], [x + 28 * q, v + 3], [x + 10 * q, v + 9]], '#8fc05a', 3); } dot(c, x + a, y - 32, 9, '#5fa052', 3.5); }
    if (o.k === 'wind') { c.save(); c.beginPath(); c.rect(x, top, o.w, 900); c.clip(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i * 62 < o.w; i++) { const q = x + 30 + i * 62, r = ((t * 170 + i * 97) % 420), a = Math.sin(Math.PI * r / 420); c.globalAlpha = a; c.beginPath(); for (let k = 0; k < 9; k++) c.lineTo(q + Math.sin(k * .8 + i) * 9, 90 - r - k * 9); c.stroke(); } c.restore(); }
  }
  function gate(c, x, n, label) { // a gate at the start of each place
    c.save(); c.translate(x, 0); for (const q of [-88, 88]) { box(c, q - 9, -196, 18, 196, 2, '#c8202f'); box(c, q - 14, -14, 28, 14, 3, '#b9bec2'); } box(c, -112, -190, 224, 40, 6, '#1f5f86'); poly(c, [[-138, -192], [-116, -216], [116, -216], [138, -192]], '#ffc93a'); poly(c, [[-98, -216], [-80, -234], [80, -234], [98, -216]], '#ffc93a'); c.fillStyle = '#fff'; c.font = '600 22px Fredoka,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, -169); c.restore();
  }
  function flag(c, x, y, text) { c.save(); c.translate(x, y); box(c, -4, -150, 8, 150, 3, '#fff0d6', 3); poly(c, [[4, -148], [96, -140], [80, -122], [96, -104], [4, -100]], '#1d5fd0'); c.fillStyle = '#fff'; c.font = '600 18px Fredoka,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, 12, -123); c.restore(); }
  const FR = { run: 8, idle: 4, jump: 2, swim: 6 };
  function plush(c, id, anim, f, x, y, s, rot = 0) { const sh = ASSETS.sprite(id, anim), a = sh && sh.anims[anim]; c.save(); c.translate(x, y - 34); c.rotate(rot); if (a && ASSETS.loaded(a.img)) { c.scale(s, s); c.drawImage(a.img, (Math.floor(f) % FR[anim]) * 256, 0, 256, 256, -132, -232 + 34 / s, 256, 256); } else { c.scale(s / .4, s / .4); PLUSH.draw(c, id, 0, 34 * .4 / s, f / 8, {}); } c.restore(); }

  function run(root) {
    root.innerHTML = '<div class="rr"><canvas class="rr-cv" role="img" aria-label="The run. Press the button to hop."></canvas>' +
      '<div class="rr-hud" hidden><div><b class="rr-far">0 m</b><span class="rr-best"></span></div><div class="rr-help"><div class="rr-puffs" role="img"></div><div class="rr-luck"><i></i><span></span></div></div><button class="rr-pause" type="button" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button></div>' +
      '<p class="rr-toast" role="status" hidden></p><p class="rr-tip" role="alert" hidden></p><button class="rr-jump" type="button" hidden>Jump</button><div class="rr-card"></div></div>';
    const $ = s => root.querySelector(s), box = $('.rr'), cv = $('.rr-cv'), c = cv.getContext('2d', { alpha: false }), btn = $('.rr-jump'), tip = $('.rr-tip'), toastEl = $('.rr-toast'), cardEl = $('.rr-card');
    const mine = () => data.run = data.run || {}, know = id => !!mine()['h-' + id] && !relearn.has(id), learn = id => { relearn.delete(id); mine()['h-' + id] = 1; M.keep(); };
    if (mine().best && !Object.keys(mine()).some(k => k.startsWith('m-'))) mine()['m-rabbit'] = mine().best; // from before there was a choice of animal
    const bestOf = () => mine()['m-' + who] || 0;
    let who = RUNNERS[M.as] ? M.as : 'rabbit', from = 0, S = null, mode = 'menu', now = 0, held = false, raf = 0, last = 0, W = 1, H = 1, Z = 1, gy = 1, ox = 1, dpr = 1, music = false; // menu, play, help, pause, over
    function size() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); box.dataset.shape = H < 430 ? 'flat' : W <= H ? 'tall' : 'wide'; box.toggleAttribute('data-short', H < 560); Z = Math.max(.42, Math.min(W / 620, H / 480, 1.7)); gy = H * (W <= H ? (H < 620 ? .56 : .6) : H > 500 ? .66 : .7); ox = Math.max(64, W * (W > H ? .24 : .2)); draw(); }
    const tune = n => { music = true; AUDIO.play(PLACES[n % 6]); }, hush = () => { if (music) AUDIO.stop(); music = false; };

    // ---- the one button. The whole picture works too.
    let said = ''; const label = t => { if (t !== said) btn.textContent = said = t; };
    function press() {
      if (A11Y.open) return; held = true;
      if (mode === 'help') { if (performance.now() - helpAt < 300) return; mode = 'play'; tip.hidden = true; label('Jump'); btn.classList.remove('glow'); if (help === 'dragon') { S.held = false; return; } if (teach) teach.x = 1; RC.press(S); return; }
      if (mode === 'play' && !S.dead) RC.press(S);
    }
    const release = () => { held = false; if (S) RC.release(S); }, ids = new Set();
    for (const e of [cv, btn, tip]) { e.addEventListener('pointerdown', q => { if (q.button || (mode !== 'play' && mode !== 'help')) return; q.preventDefault(); AUDIO.init(); ids.add(q.pointerId); press(); }); e.addEventListener('contextmenu', q => { if (mode === 'play' || mode === 'help') q.preventDefault(); }); }
    const up = q => { if (ids.delete(q.pointerId) && !ids.size) release(); }, free = () => { ids.clear(); release(); };
    btn.addEventListener('click', e => { if (e.detail === 0) { press(); setTimeout(release, help === 'wind' ? 1300 : help === 'fly' ? 600 : 260); } }); // screen readers, switches and voice control
    const KEYS = ['Space', 'ArrowUp', 'KeyW', 'Enter'];
    const key = e => { if (A11Y.open || A11Y.quiet(e) || (mode !== 'play' && mode !== 'help')) return; const a = document.activeElement; if (a && a !== btn && a !== document.body && a.matches('button,a,input,select,textarea,summary')) return; if (KEYS.includes(e.code)) { e.preventDefault(); if (!e.repeat) press(); } else if (e.code === 'KeyP' || e.key === 'Escape') { e.preventDefault(); pause(); } };
    const keyup = e => { if (KEYS.includes(e.code)) { if (mode === 'play' && document.activeElement === btn) e.preventDefault(); release(); } }, away = () => { if (document.hidden) pause(); free(); };

    // ---- help: the first time something new comes up, the run stops until the right press. If it goes wrong, that bit starts again.
    let help = '', helpAt = 0, teach = null, redo = false, metDragon = false;
    function ask(id, text) { help = id; helpAt = performance.now(); mode = 'help'; tip.textContent = text || LESSONS[id][0]; tip.hidden = false; toastEl.hidden = true; label(LESSONS[id][1]); btn.classList.add('glow'); }
    const again = () => { S = RC.copy(teach.snap); teach.two = 0; teach.tries++; fx = []; tunnels = []; ask(teach.id, LESSONS[teach.id][2]); };

    // ---- little bits that fly about, in the units of the course
    let fx = [], shake = 0, dragon = null, bird = 0, woof = 0, perch = 0, sunk = 0, tunnels = [], squash = 0, fade = 0, was = 0, toastT = 0, shown = -1, cheered = false;
    const bit = (x, y, n, cols, v = 130) => { if (calm()) n = Math.ceil(n / 3); for (let i = 0; i < n && fx.length < 200; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .8); fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, t: 0, life: .5 + Math.random() * .3, r: 3 + Math.random() * 4, col: cols[i % cols.length] }); } };
    const toast = (t, s = 2.4) => { toastEl.textContent = t; toastEl.hidden = false; toastT = s; }, jolt = n => { if (!calm()) shake = n; };
    const me = () => S.who === 'dragon';
    function hud() { const f = RC.FULL; $('.rr-luck i').style.width = Math.min(100, S.coins / f * 100) + '%'; $('.rr-luck span').textContent = S.dragons >= RC.MOST ? (me() ? 'Cloud help is full' : 'Dragon help is full') : S.coins + ' of ' + f + ' coins'; const p = $('.rr-puffs'); p.innerHTML = Array.from({ length: RC.MOST }, (_, i) => '<img alt="" src="' + (me() ? CLOUD : M.pic('dragon')) + '"' + (i < S.dragons ? '' : ' class="off"') + '>').join(''); p.setAttribute('aria-label', (me() ? 'Cloud help left: ' : 'Dragon help left: ') + S.dragons); }
    const GOLD = ['#ffd84a', '#fff3b0', '#ff9a2a'], DIRT = ['#8a5a34', '#c98f4e', '#e7bd86'], EV = {
      lesson(o) { if (!know(o.lesson) && !S.dead && !S.carry) teach = { id: o.lesson, end: o.end, tries: 0 }; },
      jump() { AUDIO.fx('jump'); squash = -.16; bit(S.x - 10, -S.y, 4, ['#fff'], 70); },
      lift() { AUDIO.fx('jump'); AUDIO.fx('wind'); squash = -.24; bird = .6; bit(S.x, -S.y, 8, ['#fff', '#ffd84a', '#e0262e'], 120); },
      flap() { AUDIO.fx('jump'); squash = -.2; bit(S.x, -S.y - 10, 5, ['#fff', '#ffd84a', '#e0262e'], 100); },
      bark(o) { AUDIO.fx('voice'); AUDIO.fx('bump'); squash = .2; woof = .5; if (o) { jolt(4); bit(o.x - (o.k === 'bridge' ? o.w / 2 : 0), -o.y - 40, 10, ['#fff', '#ffd84a', '#8fc05a'], 150); } },
      pounce() { AUDIO.fx('whoosh'); squash = -.2; }, 'spring off'(o) { AUDIO.fx('kick'); squash = -.3; jolt(3); bit(S.x, -S.y, 12, GOLD, 170); },
      dive() { AUDIO.fx('whoosh'); squash = -.2; }, dig() { AUDIO.fx('rumble'); AUDIO.fx('munch'); jolt(4); tunnels.push([[S.x - 34, -S.y - 4]]); bit(S.x, -S.y, 16, DIRT, 190); }, out() { AUDIO.fx('jump'); squash = -.24; bit(S.x + 10, -S.y, 14, DIRT, 180); },
      gallop() { AUDIO.fx('sprint'); AUDIO.fx('kick'); squash = -.3; jolt(3); bit(S.x, -S.y, 14, GOLD, 190); },
      charge() { AUDIO.fx('sprint'); AUDIO.fx('rumble'); squash = .18; bit(S.x - 30, -S.y - 20, 8, ['#fff', '#ffd84a'], 120); }, smash(o) { AUDIO.fx('crack'); jolt(6); bit(o.x, -o.y - Math.min(60, o.h / 2), 18, o.k === 'low' ? ['#ff9a2a', '#c98f4e'] : o.k === 'lantern' || o.k === 'drum' ? ['#e0262e', '#ffc93a'] : ['#e6b64a', '#8fc05a', '#fff'], 260); },
      flop() { AUDIO.fx('whoosh'); squash = .24; }, bounce() { AUDIO.fx('kick'); squash = -.34; jolt(5); bit(S.x, -S.y, 12, ['#fff', '#ffd84a', '#ff9fb6'], 170); }, squash(o) { AUDIO.fx(o.k === 'low' ? 'munch' : 'drum'); bit(o.x, -o.y - 20, 12, ['#ff9a2a', '#c98f4e', '#fff'], 190); },
      grab() { AUDIO.fx('bump'); squash = .16; bit(S.x + 12, -S.y - 30, 5, ['#8fc05a', '#fff'], 80); }, leap() { AUDIO.fx('jump'); squash = -.24; bit(S.x, -S.y, 8, GOLD, 120); },
      land(s) { squash = .2; if (s.k === 'pole') { AUDIO.fx('bump'); bit(S.x, -S.y, 8, GOLD, 120); } else if (s.k === 'log' || s.k === 'stone') bit(S.x, -S.y + 24, 6, ['#fff', '#c9ecf5'], 110); },
      spring() { AUDIO.fx('sprint'); squash = -.3; bit(S.x, -S.y, 10, GOLD, 170); }, coin(o) { AUDIO.fx('coin'); bit(o.x, -o.y, 4, GOLD, 90); hud(); },
      full() { AUDIO.fx('card'); toast(me() ? 'Your rain cloud is ready to help again!' : 'The Dragon is ready to help again!'); },
      dragon() { dragon = { t: 0 }; AUDIO.fx('wind'); AUDIO.fx('cheer'); jolt(8); hud(); metDragon = !know('dragon'); if (!metDragon) toast(me() ? 'Your rain cloud carries you over!' : 'A puff of wind from the Dragon!'); },
      bats() { dragon = { t: 0, bats: 1 }; if (bats) bats.use(); AUDIO.fx('wind'); AUDIO.fx('cheer'); jolt(8); hud(); toast('Your lucky red bats lift you over!'); },
      down() { bit(S.x, -S.y, 10, ['#fff', '#cfe4ff'], 150); },
      place(n) { fade = 1; was = n - 1; tune(n); AUDIO.fx('go'); toast(NAMES[n % 6] + '. ' + (n < 6 ? NEWS[n] : n % 6 ? 'Everything is mixed up now!' : 'You have run the whole race! Round again.'), 2.8); },
      dead({ why }) { AUDIO.fx(why === 'fell' || why === 'sank' ? (S.n % 6 < 3 ? 'splash' : 'wind') : 'bump'); AUDIO.fx('rumble'); jolt(10); bit(S.x, -S.y - 20, 16, ['#fff', '#ffd84a'], 200); mode = 'over'; btn.hidden = true; const was = S; setTimeout(() => { if (S === was && mode === 'over' && box.isConnected) over(); }, 1000); }
    };
    const on = (k, d) => { if ((k === 'dragon' || k === 'bats' || k === 'dead') && teach && teach.x && teach.tries < 3) { redo = true; return; } if (EV[k]) EV[k](d); };

    // ---- one frame
    let acc = 0, lift = 0, room = 0;
    function step(dt) {
      if (mode === 'play' || mode === 'over') { acc = Math.min(acc + dt, .1); while (acc >= DT && (mode === 'play' || mode === 'over')) { acc -= DT; if (S.on && !held) S.held = false; RC.step(S, DT); if (redo) { redo = false; again(); break; }
        if (teach) { if (!teach.snap) { teach.snap = RC.copy(S); held = false; ids.clear(); S.held = teach.snap.held = false; ask(teach.id); break; } const two = TWO[teach.id]; if (two && teach.x && two[teach.two * 2 || 0] && two[(teach.two || 0) * 2 + 1](S)) { ask(two[(teach.two || 0) * 2]); teach.two = (teach.two || 0) + 1; break; } if (S.x > teach.end || S.carry || S.dead) { learn(teach.id); teach = null; } }
        if (metDragon && S.carry > .7) { metDragon = false; learn('dragon'); ask('dragon', me() ? LESSONS.cloud[0] : ''); break; } } }
      if (mode === 'play' && !S.dead) label(S.cling || onOx(S) ? 'Leap!' : S.on && S.beat > 0 || S.hop && S.vy < -200 ? 'Leap high!' : S.on || S.carry || RC.windAt(S) ? 'Jump' : S.lift ? 'Again!' : S.who === 'rooster' && S.flaps ? 'Flap!' : S.bark ? 'Woof!' : S.charge ? 'Charge!' : S.who === 'tiger' && !S.aim ? 'Pounce!' : S.who === 'dragon' && S.fuel > 0 ? 'Fly!' : S.who === 'snake' && !S.dig ? 'Dive!' : S.who === 'pig' && !S.flop ? 'Flop!' : 'Jump'); if (mode === 'play' && S.who === 'horse') btn.classList.toggle('glow', S.on && S.beat > 0 || S.hop && S.vy < -200); if (mode !== 'help') { if (bird > 0) bird -= dt; if (woof > 0) woof -= dt; }
      if (mode === 'pause') return; const m = RC.metres(S); if (m !== shown) { shown = m; $('.rr-far').textContent = m + ' m'; if (mode === 'play' && !cheered && bestOf() && m > bestOf()) { cheered = true; toast('New best!'); AUDIO.fx('cheer'); } }
      if (mode !== 'help') { for (const f of fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; } fx = fx.filter(f => f.t < f.life); if (dragon && (dragon.t += dt) > 2.2) dragon = null; }
      if (toastT > 0 && (toastT -= dt) <= 0) toastEl.hidden = true; shake = Math.max(0, shake - dt * 22); squash *= Math.exp(-dt * 11); fade = Math.max(0, fade - dt * 1.4);
    }
    function draw() {
      if (!S) return; const t = calm() ? 0 : now, n = S.n, bestAt = bestOf(), G = mode === 'menu' && box.dataset.shape === 'tall' ? H * .4 : gy, top = -G / Z - 40; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      lift += ((mode === 'play' ? Math.max(0, S.y - 150) * .5 : 0) - lift) * .1; room += ((dragon && dragon.t < 1.8 ? Math.max(0, 230 - ox / Z) : 0) - room) * .12; const cx = S.x - ox / Z - room, x1 = cx + W / Z, bottom = (H - G) / Z + 200, dark = Math.floor(n / 6) % 2 === 1;
      const nx = S.marks.find(m => m.n === n + 1); if (nx && nx.x - S.x < 2200) ASSETS.bg(PLACES[(n + 1) % 6], { height: 1 }); // fetched before we get there
      back(c, W, H, G, S.x * Z, n, dpr); if (fade > 0) { c.globalAlpha = fade; back(c, W, H, G, S.x * Z, was, dpr); c.globalAlpha = 1; }
      c.save(); if (shake) c.translate(Math.sin(now * 90) * shake, Math.cos(now * 77) * shake * .6); c.translate(0, G + lift * Z); c.scale(Z, Z); c.translate(-cx, 0);
      under(c, cx - 20, x1 + 20, bottom, n, t, dark); if (fade > 0) { c.globalAlpha = fade; under(c, cx - 20, x1 + 20, bottom, was, t, dark); c.globalAlpha = 1; }
      const seen = o => o.x + o.w > cx - 160 && o.x - o.w < x1 + 160;
      for (const o of S.things) if (o.k === 'wind' && seen(o)) thing(c, o, S, now, top);
      for (const m of S.marks) if (m.x > cx - 200 && m.x < x1 + 200 && m.n > S.n0) gate(c, m.x, m.n, NAMES[m.n % 6]);
      for (const s of S.segs) if (s.k !== 'ground' && seen(s)) float(c, s, t, bottom); for (const s of S.segs) if (s.k === 'ground') ground(c, s, bottom, cx, x1);
      if (bestAt > 40) { const bx = S.x0 + bestAt * RC.M; if (bx > cx - 100 && bx < x1 + 20) { const g = S.segs.find(s => bx >= s.x && bx <= s.x + s.w); flag(c, bx, g ? -g.y : 0, 'Best ' + bestAt); } }
      if (S.under) { const l = tunnels[tunnels.length - 1], q = [S.x + 18, -S.y + 44]; if (l && l[l.length - 1][0] < q[0] - 5) l.push(q); if (Math.random() < .3 && mode === 'play') bit(S.x + 20, -S.y, 1, DIRT, 110); } tunnels = tunnels.filter(l => l[l.length - 1][0] > cx - 60); // where the Snake has dug
      for (const [lw, col] of [[56, INK], [47, '#4a2d1d']]) for (const l of tunnels) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); l.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b + 20)); c.stroke(); }
      for (const o of S.things) if (!o.gone && o.k !== 'wind' && o.k !== 'lesson' && seen(o)) thing(c, o, S, calm() ? 1 : now, top);
      { const o = onOx(S); perch += ((o ? 34 * Math.max(0, Math.min(1, ((S.x - o.x) / o.w - .4) / .4)) : 0) - perch) * (mode === 'help' ? 0 : .25); } // up onto the Ox's head
      sunk += ((S.under ? 62 : 0) - sunk) * (mode === 'help' ? 0 : .35); const y = -S.y - perch + sunk; if (S.beat > 0 && S.on) for (const [lw, col] of [[10, INK], [5, '#ffc93a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(S.x, y, 40 + (RC.BEAT - S.beat) * 60, 11, 0, 0, TAU); c.stroke(); } // press now to leap
      if (S.on && !S.dead && !S.under) { c.fillStyle = 'rgba(42,20,16,.22)'; c.beginPath(); c.ellipse(S.x, y + 3, 26, 5, 0, 0, TAU); c.fill(); }
      if (!(S.dead && S.y < -60)) { c.save(); c.translate(S.x, y); c.scale(1 + squash, 1 - squash); const k = mode === 'menu' ? 'idle' : S.who === 'dragon' && !S.on && S.held && S.fuel > 0 && !S.dead ? 'run' : S.dead || S.carry || !S.on ? 'jump' : 'run'; plush(c, RUNNERS[S.who].pic(), k, k === 'run' ? S.x / 26 : k === 'idle' ? t * 5 : S.vy > 0 ? 0 : 1, 0, 0, .42, S.dead ? S.t * 5 % TAU : S.carry ? Math.sin(t * 9) * .12 : S.cling ? -.5 : S.on ? 0 : Math.max(-.3, Math.min(.3, -S.vy / 1900))); c.restore(); }
      if (S.who === 'rooster' && !S.on && !S.carry && !S.dead && mode !== 'menu') for (let i = 0; i < RC.FLAPS; i++) dot(c, S.x - 24 + i * 16, y - 92, 5.5, i < S.flaps ? '#ffc93a' : 'rgba(255,255,255,.45)', 3); // flaps left
      if (S.who === 'dragon' && !S.on && !S.carry && !S.dead && mode !== 'menu') { box$(c, S.x - 34, y - 100, 68, 13, 6, 'rgba(255,255,255,.7)', 3); if (S.fuel > .02) box$(c, S.x - 32, y - 98, 64 * S.fuel / RC.FLY, 9, 4, '#ffc93a', 0); } // how long it can still fly
      if (S.dash > 0 || S.leaping && !S.on) { c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const q = y - 14 - i * 15, r = 46 + (i % 2) * 22; for (const [lw, col] of [[9, INK], [4, '#fff']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(S.x - r, q); c.lineTo(S.x - r - 44, q); c.stroke(); } } } // the charge
      if (woof > 0) { const q = 1 - woof * 2; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = 26 + i * 24 + q * 60; c.globalAlpha = Math.max(0, 1 - q); for (const [lw, col] of [[11, INK], [5, '#ffc93a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(S.x + 22, y - 36, r, -.6, .6); c.stroke(); } } c.globalAlpha = 1; } // the bark
      if (bird > 0) { c.globalAlpha = Math.min(1, bird * 5); plush(c, 'rooster', 'jump', now * 14, S.x - 2, y - 62 - (.6 - bird) * 40, .3); c.globalAlpha = 1; }
      if (dragon && dragon.bats) { const q = dragon.t; c.globalAlpha = Math.max(0, Math.min(1, q * 4, (2.2 - q) * 2.5)); for (const [bx, by, bz] of [[-46, -58, .9], [40, -72, 1.05], [-4, -112, .8]]) { c.save(); c.translate(S.x + bx, y + by + (calm() ? 0 : Math.sin(t * 6 + bx) * 4)); c.scale(bz * (calm() ? 1 : 1 + Math.sin(t * 22 + bx) * .16), bz); RAISE.PICS.sign(c, 'bats'); c.restore(); } c.globalAlpha = 1; }
      else if (dragon && me()) { c.globalAlpha = Math.max(0, Math.min(1, dragon.t * 4, (2.2 - dragon.t) * 2.5)); for (const pass of [0, 1]) for (const [a, b, r] of [[-46, 14, 22], [-16, 6, 28], [18, 8, 26], [46, 16, 19]]) dot(c, S.x + a, y + b + Math.sin(now * 5) * 2, r - pass * 2, pass ? '#fff' : INK, pass ? 0 : 5); c.globalAlpha = 1; } // the rain cloud
      else if (dragon) { const q = dragon.t, a = Math.min(1, q * 3, (2.2 - q) * 2.5), dx = S.x - 175 - (1 - Math.min(1, q * 3)) * 160, dy = y - 60; c.globalAlpha = Math.max(0, a); plush(c, 'dragon', 'run', t * 12, dx, dy + 70, .85); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const r = (q * 260 + i * 34) % 130; c.beginPath(); c.moveTo(dx + 100 + r, dy + 2 + i * 13); c.quadraticCurveTo(dx + 125 + r, dy - 8 + i * 13, dx + 150 + r, dy + 2 + i * 13); c.stroke(); } c.globalAlpha = 1; }
      for (const f of fx) { c.globalAlpha = 1 - f.t / f.life; dot(c, f.x, f.y, f.r, f.col, 0); } c.globalAlpha = 1; c.restore();
    }
    function loop(ms) { raf = requestAnimationFrame(loop); const real = Math.min(.05, (ms - (last || ms)) / 1000); last = ms; if (A11Y.open || mode === 'pause') return; const dt = real * A11Y.speed(); now += dt; step(dt); draw(); }

    // ---- the cards: where to start, a pause, and how far you got
    const ground0 = () => { S = RC.start(7, from, who); S.n0 = S.n; fx = []; tunnels = []; sunk = 0; dragon = teach = null; redo = metDragon = false; fade = lift = shake = room = 0; };
    function card(html, land) { cardEl.innerHTML = html; cardEl.hidden = false; cardEl.scrollTop = 0; toastEl.hidden = tip.hidden = btn.hidden = true; toastT = 0; const b = [...cardEl.querySelectorAll('button')]; if (land) { b.forEach(x => { x.disabled = true; }); setTimeout(() => { if (!b[0] || !b[0].isConnected) return; b.forEach(x => { x.disabled = false; }); const a = document.activeElement; if (!a || a === document.body || root.contains(a)) b[0].focus({ preventScroll: true }); }, 450); } } // so a last tap in the run cannot press a button here
    const tap = (s, f) => { const e = cardEl.querySelector(s); if (e) e.onclick = f; };
    let bats = null; // the charm brought from Raise a zodiac animal
    function begin() { free(); S = RC.start((Math.random() * 1e9) | 0, from, who); bats = LUCK.bring('bats'); S.bats = bats ? bats.times : 0; S.n0 = S.n; RC.on(on); fx = []; teach = dragon = null; bird = woof = perch = sunk = 0; tunnels = []; redo = metDragon = cheered = false; acc = lift = fade = shake = room = 0; shown = -1; mode = 'play'; cardEl.hidden = true; tip.hidden = true; $('.rr-hud').hidden = btn.hidden = false; label('Jump'); btn.classList.remove('glow'); btn.focus({ preventScroll: true }); hud(); $('.rr-best').textContent = bestOf() ? 'Best: ' + bestOf() + ' m' : ''; AUDIO.init(); tune(from); AUDIO.fx('go'); toast(NAMES[from] + '. ' + NEWS[from]); M.show(box); }
    let back1 = 'play'; function pause() { if (mode !== 'play' && mode !== 'help') return; back1 = mode; mode = 'pause'; free(); hush(); const tipOn = !tip.hidden; card('<h3>Paused</h3><p>You have run ' + RC.metres(S) + ' m.</p><p class="row"><button class="btn" data-go type="button">Keep running</button><button class="btn ghost" data-menu type="button">Stop this run</button></p>', true);
      tap('[data-go]', () => { cardEl.hidden = true; btn.hidden = false; tip.hidden = !tipOn; mode = back1; helpAt = 0; last = 0; btn.focus({ preventScroll: true }); tune(S.n); }); tap('[data-menu]', menu); }
    function reason() { if (S.dead === 'bump') return S.what; if (S.dead === 'sank' || S.dead === 'step') return S.dead; if (S.things.some(o => o.k === 'wind' && S.x > o.x - 40 && S.x < o.x + o.w + 60)) return 'wind'; return S.segs.some(q => q.k === 'pole' && Math.abs(q.x - S.x) < 260) ? 'pole' : 'fell'; }
    function over() {
      const m = RC.metres(S), b = bestOf(), nw = m > b, i = S.n % 6, round = S.n - S.n0 >= 6; hush(); if (nw) { mine()['m-' + who] = m; mine().best = Math.max(mine().best || 0, m); M.keep(); } if (nw && b) M.hit('gong');
      card((nw && b ? M.bits(30) : '') + '<h3>' + (nw && b ? 'New best!' : 'Well run!') + '</h3><p class="rr-num">' + m + ' m</p>' + (b ? '<p>' + (nw ? 'Your old best was ' + b + ' m.' : 'Your best is ' + b + ' m.') + '</p>' : '') + '<ol class="rr-trail">' + SHORT.map((p, k) => '<li' + (k === i ? ' class="here" aria-current="step"' : round || (k >= S.n0 && k < S.n) ? ' class="done"' : '') + '>' + (k === i ? '<img alt="" src="' + M.pic(RUNNERS[who].pic()) + '">' : '') + '<span>' + p + '</span></li>').join('') + '</ol><p class="rr-why">' + (RUNNERS[who].why[reason()] || WHY[reason()]) + '</p><p class="row"><button class="btn" data-go type="button">Run again</button><button class="btn ghost" data-menu type="button">Back to the start</button></p>', true);
      tap('[data-go]', begin); tap('[data-menu]', menu);
    }
    function menu() {
      hush(); mode = 'menu'; ground0(); $('.rr-hud').hidden = true;
      A11Y.hold(cardEl, () => card('<h3>One button. How far can you get?</h3><div class="rr-who" role="group" aria-label="Choose your animal">' + Object.keys(RUNNERS).map(k => '<button type="button" aria-pressed="' + (k === who) + '" data-who="' + k + '"><img alt="" src="' + M.pic(RUNNERS[k].pic()) + '"><span>' + RUNNERS[k].name + '</span></button>').join('') + '</div><p class="rr-how">' + RUNNERS[who].how + '</p><p class="rr-from-t" id="rr-from">Where do you want to start?</p><div class="rr-from" role="group" aria-labelledby="rr-from">' + SHORT.map((p, i) => '<button type="button" aria-pressed="' + (i === from) + '" data-i="' + i + '">' + p + '</button>').join('') + '</div><p class="rr-here">' + HERE[from] + '</p><p class="row"><button class="btn" data-go data-start type="button">Run!</button></p>' + (know('tap') ? '<button class="rr-link" data-help type="button">Show the help again</button>' : '')), '[data-start]');
      cardEl.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { from = +b.dataset.i; menu(); const e = cardEl.querySelector('[data-i="' + from + '"]'); if (e) e.focus({ preventScroll: true }); }; });
      cardEl.querySelectorAll('[data-who]').forEach(b => { b.onclick = () => { who = b.dataset.who; menu(); const e = cardEl.querySelector('[data-who="' + who + '"]'); if (e) e.focus({ preventScroll: true }); }; });
      LUCK.put(cardEl, 'bats'); tap('[data-go]', begin); tap('[data-help]', () => { for (const k of Object.keys(LESSONS)) relearn.add(k); const b = cardEl.querySelector('[data-help]'); b.textContent = 'You will see the help next time.'; b.disabled = true; cardEl.querySelector('[data-start]').focus({ preventScroll: true }); });
    }
    $('.rr-pause').addEventListener('click', () => pause());
    let turned = innerWidth > innerHeight; // a phone that is turned mid-run: bring the picture back into view
    const eye = new ResizeObserver(() => { size(); const t = innerWidth > innerHeight; if (t !== turned) { turned = t; if (mode !== 'menu') M.show(box); } }), redraw = () => draw();
    addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('keydown', key); document.addEventListener('keyup', keyup); addEventListener('blur', free); document.addEventListener('visibilitychange', away); addEventListener('assets:ready', redraw);
    ASSETS.warmSprites(['rabbit', YANG.form, 'monkey', 'rooster', 'dog', 'pig', 'rat', 'ox', 'tiger', 'dragon', 'snake', 'horse']); menu(); size(); eye.observe(box); raf = requestAnimationFrame(loop);
    setTimeout(() => box.isConnected && M.show(box), 120); // straight to the game, so that Run! is on the screen on a phone
    return { root, begin, press, release, pause, get S() { return Object.assign(S, { over: mode === 'over' && !cardEl.hidden }); }, set S(v) { S = v; S.n0 = S.n0 === undefined ? S.n : S.n0; }, get mode() { return mode; }, get help() { return help; }, draw,
      stop() { cancelAnimationFrame(raf); hush(); mode = 'menu'; RC.on(() => {}); eye.disconnect(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.removeEventListener('keydown', key); document.removeEventListener('keyup', keyup); removeEventListener('blur', free); document.removeEventListener('visibilitychange', away); removeEventListener('assets:ready', redraw); } };
  }

  M.add({ id: 'run', group: 'story', name: 'The long run', han: '一路快跑', get from() { return 'The Rabbit, the ' + YANG.name + ' and their friends'; }, pic: 'rabbit', unit: ' m',
    blurb: 'Hop with one button through the six places of the race. How far can you get before the Dragon runs out of puff?',
    get about() { return ['In the story of the Great Race, the Rabbit did not swim. It hopped across the river on stepping stones, then found a floating log. The Dragon could have won, but it stopped to make rain. Then it saw the Rabbit on its log, and blew a puff of wind to push it to the river bank.',
      'The ' + YANG.name + ' crossed with friends. The Rooster found a raft, and the ' + YANG.name + ' and the Monkey cleared the weeds and pushed it to the shore. So here the Rooster helps the ' + YANG.name + ' again, and you can run as all three.',
      'The Dog and the Pig came last. The river was so clean that the Dog stopped for a bath. The Pig stopped to eat, and then fell asleep. Here they get another try.',
      'The Rat came first. It rode across the river on the back of the kind Ox, then jumped down and ran ahead. So here the Ox carries the Rat again. The Tiger swam against the strong current, and came third.',
      'The Snake hid by the Horse’s hoof. Near the end it wriggled out, and the Horse jumped back in surprise. So the Snake came sixth, and the Horse came seventh.',
      'The poles in the palace come from the lion dance. Lion dancers leap from pole to pole, high above the ground, and lion dances are believed to bring good luck.', 'The drums come from the Great Wall. Its towers passed on warnings with smoke by day and fire by night. On cloudy or rainy days, they used drums.']; },
    ours: 'The run is ours: in the story the Rabbit only hops across the river, no one is lifted into the air, and nobody rolled drums along the wall. The bouncing bamboo, the vines, the bamboo that falls when the Dog barks, the things that the Ox smashes, the rocks that the Tiger pounces on, the tunnels and rides of the Snake and the wind you can float on are made up too.',
    src: [['Topmarks: The Great Race (the Chinese zodiac story)', 'https://www.topmarks.co.uk/chinesenewyear/ZodiacStory.aspx'], ['Roots.gov.sg (National Heritage Board, Singapore): Lion dance', 'https://www.roots.gov.sg/ich-landing/ich/lion-dance'], ['TravelChinaGuide: Beacon towers of the Great Wall', 'https://www.travelchinaguide.com/china_great_wall/construction/tower/']] }, run);
})();
