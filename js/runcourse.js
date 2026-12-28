// The long run: the rules and the endless course, with no drawing, so that robots can play it too (tests/run-robots.js). The game itself is js/run.js.
// Each animal has its own way over big things: Rabbit holds the button for a big jump, the Goat presses again in the air, when the Rooster gives it a lift,
// the Monkey hops onto things, holds on and leaps off, the Rooster flaps in the air, the Dog barks big things down, the Pig flops onto its belly and bounces up high,
// the Rat hops onto the Ox's back and leaps off its head, the Ox charges through things,
// the Tiger pounces onto the next thing and springs off it, the Dragon flies while the button is held,
// the Snake dives into the ground and tunnels under things, and the Horse leaps high when the press comes just as it lands.
// x grows to the right, y grows upwards, and 0 is the ground at the start. 40 units are one metre.
const RUNCOURSE = (() => {
  const G = 1900, GH = 500, V0 = 480, TAP = .12, HOLD = .4; // a tap still counts as .12 s, so every tap jumps the same height
  const LIFT = 440, FLAP = 330, FLAPS = 4, GRIP = 1.8, FLOP = -1000, BOUNCE = 870, BARK = 1.15, DASH = .45, BACK = 76, OX = 160, SPRING = 580, FLY = 1.15, DIG = .8, LEAP = 830, BEAT = .28; // SPRING: how fast the Tiger goes up off a thing. FLY: how long the Dragon can fly before it has to land.
  // DIG: how long the Snake stays under the ground. LEAP, BEAT: how fast the Horse goes up on a leap, and how long after landing a press still makes one.
  // DASH: how long the Ox charges. BACK, OX: how high and how long the Ox's back is, for the Rat.
  // BARK: how far a bark reaches, in seconds of running. FLOP, BOUNCE: how fast the Pig comes down and goes up again.
  // how fast the Goat goes up on its second hop, the Rooster on a flap, how many flaps there are between landings, and how long the Monkey can hold on
  const PLACES = ['terraces', 'bamboo', 'river', 'peaks', 'wall', 'palace'], STAY = 26, M = 40, FULL = 30, MOST = 3;
  const speed = n => 300 + 15 * Math.min(n, 18); // places passed, not time: it only creeps up
  let hear = () => {}, quiet = false; const tell = (k, d) => { if (!quiet) hear(k, d); };
  const rnd = S => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (S, a) => a[Math.floor(rnd(S) * a.length)], mix = (S, a, b) => a + (b - a) * rnd(S);
  // height above the take-off after t seconds, for a jump held h seconds
  function path(t, h, V0 = 480) { h = Math.max(TAP, Math.min(HOLD, h)); if (t < h) return V0 * t - GH * t * t / 2; const y = V0 * h - GH * h * h / 2, v = V0 - GH * h, u = t - h; return y + v * u - G * u * u / 2; }
 const lifted = (t, v = LIFT) => t < .34 ? path(t, 0) : path(.34, 0) + path(t - .34, 0, v); // the Goat's two hops, the second at the top of the first

  const bounced = t => { const u = Math.max(0, t - .44); return u * BOUNCE - G * u * u / 2; }; // the Pig, after a hop and a flop

  const galloped = t => { const u = Math.max(0, t - .66) / 1.25; return u * LEAP - G * u * u / 2; }; // the Horse, after a hop; it also goes faster on a leap

  // ---- laying the ground. Lengths are in seconds of running, so a gap stays just as fair when the run gets faster.
  const gv = S => speed(S.gn);
  function seg(S, k, w, y) { const s = { id: S.ids++, k, x: S.gx, w, y, n: S.gn, d: 0, t: -1 }; S.segs.push(s); S.gx += w; return s; }
  function flat(S, sec) { const w = sec * gv(S), l = S.segs[S.segs.length - 1]; if (l && l.k === 'ground' && l.y === S.gy && l.n === S.gn && Math.abs(l.x + l.w - S.gx) < .5) { l.w += w; S.gx += w; } else seg(S, 'ground', w, S.gy); }
  const gap = (S, sec) => { S.gx += sec * gv(S); };
  const thing = (S, k, x, y, w, h, more) => { const o = { id: S.ids++, k, x, y, w, h, n: S.gn, ...more }; S.things.push(o); return o; };
  const coin = (S, x, y) => thing(S, 'coin', x, y, 0, 0);
  function arc(S, x0, y0, h, from, to, n) { for (let i = 0; i < n; i++) { const t = from + (to - from) * i / (n - 1); coin(S, x0 + t * gv(S), h === HOLD && S.who === 'snake' ? y0 - 34 : y0 + Math.max(0, h !== HOLD || S.who === 'rabbit' ? path(t, h) : S.who === 'monkey' ? 150 : S.who === 'dog' ? 60 : S.who === 'ox' ? 70 : S.who === 'tiger' ? 175 - Math.abs(t - .84) * 120 : S.who === 'dragon' ? 40 + Math.min(130, t * 300) : S.who === 'rat' ? BACK + path(t, 0) - 30 : S.who === 'pig' ? bounced(t) : S.who === 'horse' ? galloped(t) : lifted(t, S.who === 'rooster' ? FLAP : LIFT)) + 30); } }
  const lesson = (S, id, x) => thing(S, 'lesson', x, 0, 0, 0, { lesson: id, end: 0 });
  const low = (S, x) => thing(S, 'low', x, S.gy, 38, 36), tall = (S, x) => thing(S, 'tall', x, S.gy, 40, 118);
  const lead = S => S.gn < 6 ? .62 : .5, run = S => S.who === 'pig' ? .3 : S.who === 'horse' ? .85 : 0, tail = S => S.gn < 6 ? .5 : .42;

  const P = {
    row(S) { flat(S, .3); const x = S.gx; flat(S, 1); for (let i = 0; i < 5; i++) coin(S, x + i * 48, S.gy + 30); },
    low(S, teach) { flat(S, lead(S)); const c = S.gx; if (teach) lesson(S, 'tap', c - .34 * gv(S)); low(S, c); arc(S, c - .34 * gv(S), S.gy, 0, .16, .52, 3); flat(S, tail(S)); },
    ride(S, teach) { flat(S, lead(S)); const x = S.gx, v = gv(S), y = S.gy; if (teach) lesson(S, 'ride', x - .34 * v); flat(S, (OX + 48) / v); tall(S, S.gx); arc(S, S.gx - .4 * v, y, HOLD, .14, .62, 4); flat(S, tail(S) + .2); S.segs.splice(-1, 0, { id: S.ids++, k: 'ox', x, y: y + BACK, w: OX, n: S.gn, d: 0, t: -1, go: 2 }); }, // the Ox waits in front of something tall
    rocks(S) { flat(S, lead(S)); const v = gv(S), x = S.gx, a = lesson(S, 'rocks', x - .1 * v), n = 2 + (S.gn > 2 && rnd(S) < .5 ? 1 : 0); for (let i = 0; i < n; i++) { thing(S, 'rock', x + (.52 + i * .56) * v, S.gy, 60, 26); coin(S, x + (.52 + i * .56 + .2) * v, S.gy + 130); } gap(S, .52 + (n - 1) * .56 + .42); flat(S, tail(S) + .3); a.end = S.gx; }, // rocks in the gap, for the Tiger to pounce on
    ferry(S) { flat(S, lead(S)); const v = gv(S), x = S.gx, y = S.gy, a = lesson(S, 'ferry', x - .1 * v), far = mix(S, 1.3, 1.9) * v; S.gx += .3 * v; S.segs.push({ id: S.ids++, k: 'ox', x: S.gx, y: y + 10, w: OX, n: S.gn, d: 0, t: -1, go: 0, stop: S.gx + far }); for (let i = 0; i < 5; i++) coin(S, S.gx + OX / 2 + far * (.2 + i * .15), y + 40 + (i % 2) * 70); S.gx += far + OX + .3 * v; flat(S, tail(S) + .3); a.end = S.gx; }, // the Ox swims over with the Rat on its back
    horse(S) { flat(S, lead(S)); const v = gv(S), x = S.gx, y = S.gy, a = lesson(S, 'hoof', x - .34 * v), g = mix(S, .95, 1.25), far = OX + g * v + 30; S.segs.splice(-1, 0, { id: S.ids++, k: 'horse', x, y: y + BACK, w: OX, n: S.gn, d: 0, t: -1, go: 0, from: x, stop: x + far, y0: y + BACK }); for (let i = 1; i < 6; i++) coin(S, x + OX / 2 + far * i / 6, y + BACK + 40 + 110 * Math.sin(Math.PI * i / 6)); flat(S, (OX + 10) / v); gap(S, g); flat(S, (OX + 40) / v + tail(S) + .35); a.end = S.gx; }, // the Horse jumps the gap with the Snake on it
    tall(S, teach) { if (S.who === 'rat') return P.ride(S, teach); flat(S, lead(S) + .1 + run(S)); const c = S.gx, [how, d, a, b] = { goat: ['lift', .58, .3, .86], rooster: ['flap', .58, .3, .86], monkey: ['climb', .4, .42, .76], dog: ['woof', .72, .62, .98], pig: ['flop', .86, .6, 1.12], ox: ['charge', .56, .4, .94], tiger: ['pounce', .58, .62, 1.06], dragon: ['fly', .56, .28, .84], snake: ['burrow', .72, .48, 1.08], horse: ['gallop', 1.24, .92, 1.52] }[S.who] || ['hold', .46, .28, .82]; if (teach) lesson(S, how, c - d * gv(S)); tall(S, c); arc(S, c - d * gv(S) - (S.who === 'rabbit' ? .04 * gv(S) : 0), S.gy, HOLD, a - (S.who === 'rabbit' ? .04 : 0), b - (S.who === 'rabbit' ? .04 : 0), 4); flat(S, tail(S) + .15 + run(S) / 2); },
    two(S) { flat(S, lead(S)); low(S, S.gx); flat(S, mix(S, .98, 1.15)); low(S, S.gx); flat(S, tail(S)); },
    wide(S) { flat(S, lead(S)); const c = S.gx; low(S, c - 20); low(S, c + 20); arc(S, c - .45 * gv(S), S.gy, .3, .2, .66, 4); flat(S, tail(S)); },
    up(S) { if (S.gy > 60) return P.down(S); flat(S, lead(S)); S.gy += 48; flat(S, .75); },
    down(S) { if (S.gy < 40) return P.up(S); flat(S, lead(S)); S.gy -= 48; flat(S, .7); },
    gap(S, teach) { flat(S, lead(S)); const s = mix(S, .3, .42), x = S.gx; if (teach) lesson(S, 'gap', x - .1 * gv(S)); arc(S, x - .12 * gv(S), S.gy, 0, .15, .5, 3); gap(S, s); flat(S, tail(S) + .1); },
    chasm(S) { if (S.who === 'monkey') return P.vine(S); if (S.who === 'dog') return P.bridge(S); if (S.who === 'rat') return P.ferry(S); if (S.who === 'tiger') return P.rocks(S); if (S.who === 'snake') return P.horse(S); flat(S, lead(S) + run(S)); const x = S.gx, b = S.who === 'horse' ? .66 : run(S) && .4; arc(S, x - (.12 + b) * gv(S), S.gy, HOLD, .2 + b, .75 + b, 4); gap(S, S.who === 'rooster' ? mix(S, .8, 1) : S.who === 'pig' ? mix(S, .5, .62) : S.who === 'ox' || S.who === 'horse' ? mix(S, .78, .9) : S.who === 'dragon' ? mix(S, .9, 1.1) : mix(S, .55, .66)); flat(S, tail(S) + .15); },
    vine(S) { flat(S, lead(S)); const v = gv(S), x = S.gx, a = lesson(S, 'vine', x - .1 * v); thing(S, 'vine', x + .3 * v, S.gy, 10, 300); for (let i = 0; i < 4; i++) coin(S, x + (.42 + i * .14) * v, S.gy + 150 + [0, 22, 22, 0][i]); gap(S, mix(S, .95, 1.08)); flat(S, tail(S) + .3); a.end = S.gx; },
    bridge(S) { flat(S, lead(S) + .2); const v = gv(S), x = S.gx, a = lesson(S, 'bridge', x - .5 * v), w = mix(S, .95, 1.08) * v; for (let i = 0; i < 4; i++) coin(S, x + w * (.2 + i * .2), S.gy + 30); S.gx += w; thing(S, 'bridge', S.gx, S.gy, w, 0); flat(S, tail(S) + .3); a.end = S.gx; }, // a tall bamboo on the far side: a bark brings it down over the gap
    spring(S, teach) { flat(S, lead(S) + .15); const v = gv(S), c = S.gx + 60; thing(S, 'spring', c, S.gy, 118, 40); if (teach) lesson(S, 'spring', c - .58 * v);
      const f = c + .52 * v; thing(S, 'fence', f, S.gy, 44, 214); for (let i = 0; i < 4; i++) coin(S, f - 60 + i * 40, S.gy + 282 - Math.abs(i - 1.5) * 12); flat(S, 1.55 + 60 / v + (teach ? .2 : 0)); },
    stones(S, teach, n) { flat(S, lead(S)); n = n || 2 + Math.floor(rnd(S) * 3); for (let i = 0; i < n; i++) { const g = mix(S, .26, .34); arc(S, S.gx - .14 * gv(S), S.gy, 0, .2, .46, 2); gap(S, g); seg(S, 'stone', mix(S, .44, .54) * gv(S), S.gy + Math.round(mix(S, -6, 10))); } gap(S, .32); flat(S, tail(S)); },
    log(S, teach) { flat(S, lead(S)); if (teach) lesson(S, 'gap', S.gx - .1 * gv(S)); gap(S, .32); const w = mix(S, .85, 1.05) * gv(S), x = S.gx; seg(S, 'log', w, S.gy); for (let i = 0; i < 3; i++) coin(S, x + w * .35 + i * 44, S.gy + 30); if (teach) lesson(S, 'log', x + w - .14 * gv(S)); gap(S, .32); if (!teach && rnd(S) < .5) { seg(S, 'stone', .4 * gv(S), S.gy); gap(S, .32); } flat(S, tail(S) + .1); },
    logs(S) { flat(S, lead(S)); for (let i = 0; i < 3; i++) { gap(S, .32); seg(S, i === 1 ? 'stone' : 'log', (i === 1 ? .42 : .8) * gv(S), S.gy); } gap(S, .32); flat(S, tail(S) + .1); },
    wind(S, teach) { flat(S, lead(S)); const v = gv(S), x = S.gx, s = teach ? 1.5 : mix(S, 1.6, 2.5); if (teach) lesson(S, 'wind', x - .1 * v); thing(S, 'wind', x + .1 * v, -200, (s - .1) * v, 600); const n = Math.round(s * 4); for (let i = 1; i < n; i++) coin(S, x + s * v * i / n, S.gy + 118 + (teach ? 0 : 52 * Math.sin(i * 1.05))); gap(S, s); flat(S, tail(S) + .5); },
    lanterns(S, teach) { flat(S, lead(S)); const c = S.gx; if (teach) lesson(S, 'lanterns', c - .34 * gv(S)); low(S, c); for (const i of [-1, 0, 1]) thing(S, 'lantern', c + i * 62, S.gy + 180, 46, 150); flat(S, tail(S) + .1); },
    drum(S, teach) { flat(S, lead(S) + .75); thing(S, 'drum', S.gx, S.gy, 58, 58, { from: S.segs[S.segs.length - 1].x, lesson: teach ? 'drum' : '' }); flat(S, tail(S) + .1); },
    drums(S) { flat(S, lead(S) + .75); const from = S.segs[S.segs.length - 1].x; thing(S, 'drum', S.gx, S.gy, 58, 58, { from }); flat(S, 1.45); thing(S, 'drum', S.gx, S.gy, 58, 58, { from }); flat(S, tail(S) + .1); },
    poles(S, teach) { flat(S, lead(S)); const v = gv(S), n = teach ? 3 : 4 + Math.floor(rnd(S) * 3); if (teach) lesson(S, 'poles', S.gx - .1 * v); let y = S.gy; for (let i = 0; i < n; i++) { gap(S, .34); y = Math.max(0, Math.min(120, y + pick(S, teach ? [0] : [-14, 0, 14]))); const x = S.gx; seg(S, 'pole', .4 * v, y); coin(S, x + .2 * v, y + 30); } gap(S, .32); S.gy = Math.min(S.gy, y); flat(S, tail(S) + .4); }
  };
  // Each place brings one new thing of its own. From the second time round, places borrow from each other.
  const SETS = { terraces: ['low', 'low', 'tall', 'two', 'up', 'down', 'gap', 'row'], bamboo: ['spring', 'spring', 'low', 'tall', 'gap', 'wide'], river: ['stones', 'stones', 'log', 'log', 'logs', 'row'], peaks: ['wind', 'wind', 'gap', 'chasm', 'low', 'up', 'down'], wall: ['lanterns', 'lanterns', 'drum', 'drums', 'up', 'down', 'tall'], palace: ['poles', 'poles', 'low', 'tall', 'lanterns', 'two'] };
  const FIRST = { terraces: ['low', 'tall', 'gap'], bamboo: ['spring'], river: ['log'], peaks: ['wind'], wall: ['lanterns', 'drum'], palace: ['poles'] };
  const ANY = ['two', 'wide', 'chasm', 'spring', 'log', 'wind', 'lanterns', 'drum', 'poles', 'stones'];

  const first = (who, n) => ((who === 'rat' || who === 'tiger') && n % 6 === 2 || who === 'snake' && n % 6 === 3 ? ['chasm'] : []).concat(FIRST[PLACES[n % 6]]), sets = (S, name) => (S.who === 'rat' || S.who === 'tiger') && name === 'river' ? SETS.river.concat('chasm', 'chasm') : SETS[name]; // the Ox swims the Rat over the river, as in the story, and the Tiger fights its way over the current
  function more(S) { // lay one more piece of the course
    const name = PLACES[S.gn % 6];
    if (S.gx > S.gend) { S.gy = 0; flat(S, .5); S.gn++; const x = S.gx; S.marks.push({ x, n: S.gn }); S.gend = x + STAY * gv(S); S.todo = first(S.who, S.gn); S.last = ''; flat(S, 1.3); return; }
    if (S.todo.length) { const k = S.todo.shift(), a = S.things.length; P[k](S, S.gn < 6); for (const o of S.things.slice(a)) if (o.lesson) o.end = S.gx; flat(S, .25); return; }
    let k; do k = S.gn >= 6 && rnd(S) < .45 ? pick(S, ANY) : pick(S, sets(S, name)); while (k === S.last); S.last = k; P[k](S);
  }
  function start(seed, n = 0, who = 'rabbit') {
    const S = { seed: seed | 0, who, lift: who === 'goat', flaps: FLAPS, bark: who === 'dog', flop: false, charge: who === 'ox', dash: 0, aim: 0, fuel: FLY, dig: false, under: 0, beat: 0, hop: false, leaping: false, cling: 0, clung: 0, leap: false, skip: 0, ids: 1, t: 0, x: 0, x0: 0, y: 0, vy: 0, on: 0, coyote: 0, want: 0, air: 0, held: false, jumping: false, coins: 0, got: 0, dragons: 1, carry: 0, safe: 0, n, dead: '', segs: [], things: [], marks: [{ x: -500, n }], gx: -500, gy: 0, gn: n, gend: STAY * speed(n), todo: first(who, n), last: '' };
    flat(S, 500 / speed(n) + 1.1); S.on = S.segs[0].id; fill(S); return S;
  }
  function fill(S) { while (S.gx < S.x + 2400) more(S); if (S.segs[0] && S.segs[0].x + S.segs[0].w < S.x - 900) S.segs = S.segs.filter(s => s.x + s.w > S.x - 900); if (S.things.length > 60) S.things = S.things.filter(o => o.x > S.x - 900); if (S.marks.length > 3) S.marks.shift(); }

  function crash(S, why, o) {
    if (S.carry || S.dead) return;
    if (S.dragons > 0) { S.dragons--; S.carry = .001; S.want = 0; S.on = 0; S.jumping = false; tell('dragon', { why, o }); }
    else if (S.bats > 0) { S.bats--; S.carry = .001; S.want = 0; S.on = 0; S.jumping = false; tell('bats', { why, o }); } // the charm from Raise a zodiac animal (js/luck.js)
    else { S.dead = why; S.what = o ? o.k : ''; S.vy = why === 'bump' ? 330 : S.vy; tell('dead', { why, o }); }
  }
  const press = S => { S.held = true; S.want = S.who === 'horse' ? .24 : .13; }, release = S => { S.held = false; };
  const windAt = S => S.things.find(o => o.k === 'wind' && S.x > o.x && S.x < o.x + o.w);
  const clear = (S, a, b) => S.segs.some(s => s.k === 'ground' && s.x < a && s.x + s.w > b) && !S.things.some(o => ['low', 'tall', 'fence', 'lantern', 'spring', 'drum'].includes(o.k) && !o.down && o.x > a - 40 && o.x - (o.k === 'drum' ? 170 : 0) < b + 30);

  const soon = (S, v) => S.vy < 0 && S.segs.some(s => S.x + 14 + .1 * v > s.x && S.x - 14 < s.x + s.w && S.y >= s.y - s.d && S.y - s.y + s.d < -S.vy * .1); // about to land: a press now is for the next hop

  function bark(S, v) { // the nearest big thing ahead falls over, and is no longer in the way
    let o = null; for (const q of S.things) if (['tall', 'fence', 'drum', 'bridge'].includes(q.k) && !q.down && !q.gone) { const d = q.x - (q.k === 'bridge' ? q.w : 0) - S.x; if (d > -60 && d < BARK * v && (!o || q.x < o.x)) o = q; }
    if (o) { o.down = S.t; if (o.k === 'bridge') S.segs.push({ id: S.ids++, k: 'plank', x: o.x - o.w, w: o.w, y: o.y, n: o.n, d: 0, t: -1 }); }
    S.bark = false; S.want = 0; S.vy = Math.max(S.vy, 60); tell('bark', o);
  }
  const PREY = ['tall', 'fence', 'drum', 'rock'];
  function prey(S, v) { let o = null; for (const q of S.things) if (PREY.includes(q.k) && !q.gone && !q.down && q.id !== S.skip) { const d = q.x - S.x; if (d > 16 && d < 1.05 * v && (!o || q.x < o.x)) o = q; } return o; } // what the Tiger can pounce on
  function pounce(S, v, dt) { const o = S.things.find(q => q.id === S.aim), top = o.y + o.h, d = o.x - S.x, k = Math.min(1, 1.7 * v * dt / Math.max(1, d)); S.x += d * k; S.y += (top - S.y) * k; S.vy = 0; if (k === 1) { S.aim = 0; S.skip = o.id; S.vy = SPRING; tell('spring off', o); } }
  const blocked = S => S.things.some(o => ['low', 'tall', 'fence', 'drum', 'lantern', 'spring'].includes(o.k) && !o.gone && !o.down && Math.abs(o.x - S.x) < o.w / 2 + 34) || S.segs.some(s => s.k === 'ground' && s.y > S.y + 24 && s.x > S.x && s.x < S.x + 90); // no room to come up here
  const HOLDS = ['tall', 'fence', 'vine'];
  function hang(S, dt) { // the Monkey holds on, climbs to the top by itself, and leaps off when the button is pressed
    const o = S.things.find(q => q.id === S.cling), top = o.k === 'vine' ? S.y : o.y + o.h - 34; S.clung += dt; S.y = Math.min(top, S.y + 300 * dt); if (S.want > 0) { S.leap = true; S.want = 0; }
    if (S.leap && S.y >= top) { S.vy = V0; S.air = 0; S.jumping = true; S.cling = 0; S.skip = o.id; tell('leap', o); } else if (S.clung > GRIP) { S.cling = 0; S.skip = o.id; S.vy = 0; crash(S, 'bump', { k: 'slip' }); }
  }

  function bounce(S, o) { S.flop = false; S.vy = BOUNCE; S.jumping = false; if (o.k === 'log' && o.t < 0) o.t = 0; tell('bounce', o); }

  function step(S, dt) {
    S.t += dt; if (S.dead) { S.vy -= G * dt; S.y += S.vy * dt; return; }
    if (S.cling) return hang(S, dt);
    const v = speed(S.n), x0 = S.x, y0 = S.y; if (!S.aim) S.x += v * dt * (S.carry ? 1.5 : S.dash > 0 ? 1.6 : S.leaping ? 1.25 : 1); S.safe = Math.max(0, S.safe - dt); S.want = Math.max(0, S.want - dt); S.coyote = Math.max(0, S.coyote - dt); S.beat = Math.max(0, S.beat - dt);
    const mk = S.marks.find(m => m.n === S.n + 1); if (mk && S.x >= mk.x) { S.n++; tell('place', S.n); }
    for (const s of S.segs) if (s.k === 'log' && s.t >= 0) { s.t += dt; if (s.t > .35) s.d += (30 + 95 * (s.t - .35)) * dt; }
    for (const s of S.segs) if (s.k === 'ox' && s.go === 1) { s.x = Math.min(s.stop, s.x + v * dt); if (s.x === s.stop) s.go = 2; } // the Ox swims along under the Rat
    for (const s of S.segs) if (s.k === 'horse' && s.go === 1) { s.x = Math.min(s.stop, s.x + v * dt); s.y = s.y0 + 110 * Math.sin(Math.PI * (s.x - s.from) / (s.stop - s.from)); if (s.x === s.stop) { s.y = s.y0; s.go = 2; } }
    if (S.aim) pounce(S, v, dt); else if (S.carry) { S.dash = S.under = 0; S.dig = S.hop = S.leaping = false; S.fuel = FLY; // the Dragon's breath: high over everything, until there is clear ground to land on
      S.carry += dt; S.y += (190 - S.y) * Math.min(1, dt * 7); S.vy = 0; if (S.carry > 1 && clear(S, S.x + .25 * v, S.x + .95 * v)) { S.carry = 0; S.safe = .5; S.lift = S.who === 'goat'; S.flaps = FLAPS; S.bark = S.who === 'dog'; S.charge = S.who === 'ox'; S.flop = false; tell('down'); }
    } else {
      let on = S.on ? S.segs.find(s => s.id === S.on) : null;
      if (S.under) { // the Snake follows the ground up and down, and comes up when its time is over and there is room, or at the edge of a gap
        S.under = Math.max(.001, S.under - dt); const g = S.segs.find(s => s.k === 'ground' && S.x + 30 > s.x && S.x + 30 < s.x + s.w);
        if (!g) { S.under = S.on = S.want = S.air = 0; on = null; S.vy = V0; S.jumping = true; tell('out'); }
        else { on = g; S.on = g.id; if (S.under === .001 && !blocked(S)) { S.under = 0; tell('out'); } }
      }
      if (on && S.x - 14 > on.x + on.w) { on = null; S.on = 0; S.coyote = .1; S.vy = 0; }
      if (S.want > 0 && (on || S.coyote > 0) && !(S.under && blocked(S))) { S.leaping = S.beat > 0; S.hop = !S.leaping; S.vy = S.leaping ? LEAP : V0; S.air = 0; S.jumping = !S.leaping; S.under = S.beat = 0; S.on = 0; on = null; S.want = S.coyote = 0; tell(S.leaping ? 'gallop' : 'jump'); }
      if (on) { S.y = on.y - on.d; if (on.k === 'log' && on.d > 42) crash(S, 'sank', on); }
      else {
        const w = windAt(S); if (S.want > 0 && S.lift && !w && !soon(S, v)) { S.vy = LIFT; S.air = 0; S.jumping = true; S.lift = false; S.want = 0; tell('lift'); }
        if (S.want > 0 && S.who === 'rooster' && S.flaps > 0 && !w && !soon(S, v)) { S.vy = FLAP; S.air = 0; S.jumping = true; S.flaps--; S.want = 0; tell('flap'); }
        if (S.want > 0 && S.bark && !w && !soon(S, v)) bark(S, v);
        if (S.want > 0 && S.who === 'pig' && !S.flop && !w && !soon(S, v)) { S.flop = true; S.jumping = false; S.vy = FLOP; S.want = 0; tell('flop'); }
        if (S.want > 0 && S.charge && !w && !soon(S, v)) { S.charge = S.jumping = false; S.dash = DASH; S.want = 0; tell('charge'); }
        if (S.want > 0 && S.who === 'tiger' && !w && !soon(S, v)) { const o = prey(S, v); if (o) { S.aim = o.id; S.jumping = false; S.want = 0; tell('pounce', o); } }
        if (S.want > 0 && S.who === 'snake' && !S.dig && !w && !soon(S, v)) { S.dig = true; S.jumping = false; S.vy = FLOP; S.want = 0; tell('dive'); }
        const fly = S.who === 'dragon' && S.held && S.fuel > 0 && !S.jumping && !w; if (fly) S.fuel -= dt;
        S.air += dt; if (w) S.dash = 0; if (S.jumping && !(S.air < TAP || (S.held && S.air < HOLD && S.who === 'rabbit'))) S.jumping = false;
        if (S.dash > 0) { S.dash -= dt; S.vy = 0; if (S.dash <= 0) S.dash = 0; }
        else if (fly) S.vy += (S.vy < 240 ? Math.min(2200 * dt, 240 - S.vy) : -1400 * dt);
        else if (S.jumping) S.vy -= GH * dt; else if (w && S.held) S.vy += (S.vy < 190 ? 1500 : -400) * dt; else if (!(S.flop || S.dig) || w) S.vy -= G * (w ? .5 : 1) * dt;
        if (w && S.vy < -300) S.vy = -300; S.y += S.vy * dt; if (S.y > 300 && (w || S.who === 'rooster' || S.who === 'dragon')) { S.y = 300; S.vy = Math.min(0, S.vy); }
        if (S.vy <= 0) for (const s of S.segs) { const top = s.y - s.d; if (S.x + 14 > s.x && S.x - 14 < s.x + s.w && S.y <= top && y0 >= top - 24) { if (S.flop) { S.y = top; bounce(S, s); break; } S.y = top; S.vy = 0; S.on = s.id; S.jumping = false; S.lift = S.who === 'goat'; S.flaps = FLAPS; S.bark = S.who === 'dog'; S.charge = S.who === 'ox'; S.dash = 0; S.fuel = FLY; if (s.k === 'log' && s.t < 0) s.t = 0; if (s.go === 0) s.go = 1; S.beat = S.who === 'horse' && S.hop && s.k === 'ground' ? BEAT : 0; S.hop = S.leaping = false; tell('land', s); if (S.dig && s.k === 'ground') { S.under = DIG; tell('dig'); } S.dig = false; break; } }
        if (S.y < -110) crash(S, 'fell');
      }
      if (!S.carry && !S.dead && !S.on) for (const s of S.segs) if (x0 + 14 <= s.x && S.x + 14 > s.x && S.y < s.y - s.d - 24) crash(S, s.k !== 'horse' && !(s.k === 'ox' && s.go === 2) && S.y < s.y - s.d - 30 && !S.segs.some(q => Math.abs(q.x + q.w - s.x) < 2) ? 'fell' : 'step', s);
      if (!S.carry && !S.dead && S.on && !S.under) for (const s of S.segs) if (s.id !== S.on && x0 + 14 <= s.x && S.x + 14 > s.x && S.y < s.y - 24) crash(S, 'step', s);
    }
    for (const o of S.things) {
      if (o.gone) continue;
      if (o.k === 'drum' && !o.down && o.x - S.x < 620 && o.x > o.from + 30) o.x -= 110 * dt;
      const dx = o.x - S.x; if (dx > 200 || dx < -200) { if (!(o.k === 'drum' && o.lesson)) continue; }
      if (o.k === 'coin') { if (Math.abs(dx) < 40 && Math.abs(o.y - S.y - (S.under ? -30 : 30)) < (S.carry ? 300 : 46)) { o.gone = 1; S.got++; if (++S.coins >= FULL) { if (S.dragons < MOST) { S.coins = 0; S.dragons++; tell('full'); } else S.coins = FULL; } tell('coin', o); } continue; }
      if (o.lesson && !o.told && (o.k === 'lesson' ? dx <= 0 : dx < (v + 110) * .36)) { o.told = 1; tell('lesson', o); }
      if (S.carry || S.dead || S.under || S.aim === o.id) continue;
      if (o.k === 'spring') { if (Math.abs(dx) < o.w / 2 + 12 && !S.on && S.vy <= 0 && S.y <= o.y + o.h && y0 >= o.y + o.h - 14) { S.y = o.y + o.h; S.vy = 980; S.jumping = false; S.lift = false; S.flop = false; o.hit = S.t; tell('spring', o); } continue; }
      if (o.id === S.skip || o.down) continue;
      if (S.flop && (o.k === 'low' || o.k === 'drum') && Math.abs(dx) < o.w / 2 + 18 && S.y < o.y + o.h && y0 > o.y + 4) { o.gone = 1; S.y = o.y + o.h; bounce(S, o); tell('squash', o); continue; } // the Pig flops on small things
      if (S.who === 'monkey' && !S.on && HOLDS.includes(o.k) && Math.abs(dx) < o.w / 2 + 15 && S.y < o.y + o.h - 6 && S.y > o.y - 40) { S.cling = o.id; S.clung = 0; S.leap = S.want > 0; S.want = S.vy = 0; S.jumping = false; if (o.k !== 'vine') S.x = o.x - o.w / 2 - 15; else S.x = o.x; tell('grab', o); break; }
      if (S.dash && ['low', 'tall', 'fence', 'lantern', 'drum'].includes(o.k) && Math.abs(dx) < o.w / 2 + 22 && S.y < o.y + o.h && S.y + 54 > o.y) { o.gone = 1; tell('smash', o); continue; } // the Ox goes right through
      if (S.safe) continue;
      if (['low', 'tall', 'fence', 'lantern', 'drum'].includes(o.k) && Math.abs(dx) < o.w / 2 + 15 && S.y < o.y + o.h - 6 && S.y + 50 > o.y + 4) crash(S, 'bump', o);
    }
    fill(S);
  }
  const metres = S => Math.max(0, Math.floor((S.x - S.x0) / M)), hush = f => { const q = quiet; quiet = true; try { return f(); } finally { quiet = q; } };
  return { start, step, press, release, windAt, metres, speed, path, hush, FLY, BEAT, PLACES, FULL, FLAPS, M, P, on: f => { hear = f; }, copy: S => JSON.parse(JSON.stringify(S)) };
})();
if (typeof module !== 'undefined') module.exports = RUNCOURSE;
