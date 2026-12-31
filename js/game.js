// The Great Race: a side-scrolling race through six regions of China.
const GAME = (() => {
  const hop = (a, boat) => boat ? a.jump : Math.min(a.jump, .86); // Every animal jumps to about the same height, low enough to stay in the lower half of the picture, and high enough for the highest gifts (122 above the path) and for the step from a stall to the roofs. In a boat race the old jump stays, because the gifts there hang higher. tests/perfect.js and tests/perfect-run.js check that everything can still be reached.
  const GY = SCENE.GY, G = 1500; let WS = GY + 22, SWIM = WS + 12; // the water, and how deep a swimmer sits in it; both move with the tide
  const waterAt = d => { WS = GY + 22 + d; SWIM = WS + 12; };
  const TF = { bird:1.08, sheep:1.06, boar:1.2, buffalo:.86, vcat:.94, ox:.86, tiger:.9, rabbit:.94, dragon:.98, horse:1.02, goat:1.06, monkey:1.07, rooster:1.08, dog:1.12, pig:1.2, cat:1.0, rat:1.05, snake:1.04, leopard:.9, snail:.98, hen:1.08, camel:.8, naga:.98, elephant:1.2, garuda:.98, deer:1.2, tcat:1.0 };
  const R = (a, b) => a + Math.random() * (b - a);
  const legend = () => ANIMALS.map(a => a.id); // the legend's finishing order for the current telling
  const BAMBOO = /bamboo|vnVillage/i; // places where the stumps really are bamboo; elsewhere they are tree stumps
  const mech = r => r.mech || r.id, bgOf = r => r.bg || r.id;
  const PACE = { easy: 1.1, normal: 1.0, hard: .88, legend: 1.0 };
  let cv, c, W = 800, scale = 1, dpr = 1, raf = 0, last = 0, ui = {};
  let S = null; // the race state

  const skyNow = () => TELL.T.sky || (TELL.T.daily || TELL.T.chase ? 'none' : OPTS.sky); // the daily race is the same for everyone
  const inCur = (L, x) => L.cur && L.cur.some(q => x >= q.x0 && x <= q.x1 && (!q.tide || L.flood));
  const FLY = id => id === 'dragon' || id === 'garuda'; // these rivals fly over the river and gaps
  function byId(id) { const X = TELL.T.extra; return id === 'cat' ? CAT : X && id === X.id ? X : ANIMALS.find(a => a.id === id); }

  // Hilly ground. Heights are always measured from the ground under an animal's feet (y = GY), and the hills are added only
  // when drawing, so rocks, gifts and landings work the same on a slope as on the flat. Each hill: { x0, x1, h, c }, c = where its top is.
  // A mountain also has a height of its own, which the view follows: L.rise is a list of { x0, x1, a, b }, straight pieces from height a to b,
  // and L.ledges the steps between them, { x, d }: jump, or bump into the edge and scramble up.
  const riseOf = (L, x) => L.rise.find(q => x >= q.x0 && x < q.x1), riseAt = (L, x) => { const q = L.rise.length ? riseOf(L, x) : null; return q ? q.a + (q.b - q.a) * (x - q.x0) / (q.x1 - q.x0) : 0; };
  const hillAt = (L, x) => bumpAt(L, x) + riseAt(L, x) + LAB.swell(L, x);
  function bumpAt(L, x) { for (const q of L.hills) if (x > q.x0 && x < q.x1) { const u = (x - q.x0) / (q.x1 - q.x0), v = u < q.c ? u / q.c / 2 : .5 + (u - q.c) / (1 - q.c) / 2; return q.h * (1 - Math.cos(v * Math.PI * 2)) / 2; } return 0; }
  const slopeAt = (L, x) => { const q = L.rise.length ? riseOf(L, x) : null; return (L.hills.length ? (bumpAt(L, x + 5) - bumpAt(L, x - 5)) / 10 : 0) + (q ? (q.b - q.a) / (q.x1 - q.x0) : 0) + LAB.slope(L, x); }; // above 0 = going up
  // The high path: platforms { x0, x1, h, kind } above the ground. You can jump up through one, and running off the end drops you to the path below.
  const STEP = 54, HIGH = 112; // the way up, and the high path: as high as the Ox can jump, with room below it for everyone else
  const deckAt = (L, x, y) => { let best = null; for (const q of L.decks) if (x > q.x0 - 6 && x < q.x1 + 6 && y <= GY - q.h + 3 && (!best || q.h > best.h)) best = q; return best; };
  const deckLift = (L, x) => { let h = 0; for (const q of L.decks) { const k = Math.min(1, (x - q.x0 + 46) / 46, (q.x1 + 46 - x) / 46); if (k > 0) h = Math.max(h, q.h * Math.sin(k * Math.PI / 2)); } return h; };
  const ledgeHop = (L, x) => { for (const q of L.ledges) { const u = x - q.x; if (u > -50 && u <= 0) return (q.d + 8) * Math.sin((u + 50) / 50 * Math.PI / 2); if (u > 0 && u < 26) return 8 * Math.cos(u / 26 * Math.PI / 2); } return 0; }; // how rivals hop up a ledge
  const onIce = (L, x) => L.ice.some(q => x > q.x0 && x < q.x1);
  const footing = (L, x) => (L.tall ? (s => s > 0 ? Math.max(.85, 1 - .3 * s) : Math.min(1.4, 1 - .8 * s))(slopeAt(L, x)) : 1) * (L.ice.length && onIce(L, x) ? 1.22 : 1); // a little slower uphill, much faster downhill, and fast on ice

  const inRace = id => S.o.id === id || S.rivals.some(r => r.id === id); // a custom race may leave out the Ox or the Horse
  const nameOf = id => { const a = byId(id) || (CUSTOM.pool()[id] || {}).a; return a ? a.name : 'other animal'; };

  // A rock (or a snowball) that waits at the top of a hill until you have gone over, then comes down after you.
  const chaser = (x, w, c, snow) => ({ x: x + w * c - 30, w: 32, h: 30, kind: 'chaser', top: x + w * c, end: x + w + 150, snow });
  function build(only, pair) { // pair: two players share one screen, so the seasons, which look after one runner, stay at home
    waterAt(0);
    const seed = TELL.T.seed || (TELL.T.daily ? TELL.T.daily + 13 : 0), rnd = seed && only == null ? CUSTOM.seeded(seed) : Math.random, R = (a, b) => a + rnd() * (b - a); // the daily and weekly races have the same obstacles and gifts for everyone
    let x = 0; const regs = (only == null ? REGIONS : [REGIONS[only]]).map(r => { const o = { ...r, season: pair ? '' : r.season || '', mech: mech(r), bg: bgOf(r), x0: x, x1: x + r.len }; x += r.len; return o; });
    const L = { regs, fin: x - 260, water: [], gaps: [], plats: [], obs: [], items: [], springs: [], cur: [], hills: [], ice: [], rise: [], ledges: [], decks: [], slides: [], walls: [], ...WILD.empty(), sail: [], breakers: [], tail: [], shade: [], jars: [], fires: [] };
    for (const r of regs) {
      const a = r.x0 + (r.x0 ? 480 : 420), b = r.x1 - 160;
      // Every gift must be within reach: well before the finish line, and in a race that ends at first light,
      // early enough on the last stage for the slowest animal to get there before the sun.
      const lastReg = r === regs[regs.length - 1], reach = !lastReg ? r.x1 : TELL.T.gate === 'sun' && only == null ? r.x0 + 1050 : L.fin - 80;
      const gift = (gx, gy) => { if (TELL.T.twist === 'low' && !inWater(L, gx) && !inGap(L, gx)) gy = Math.max(gy, GY - 54); /* low gravity makes jumps so long that high gifts close together cannot all be caught */ if (gx <= reach) L.items.push({ x: gx, y: gy, kind: 'env' }); };
      const either = (gx, hx) => { if (Math.max(gx, hx) <= reach) twins(L, { x: gx, y: GY - R(44, 58), kind: 'env' }, { x: hx, y: GY - HIGH - R(44, 54), kind: 'env' }); }; // a gift on the low path and the same one on the high path
      if (r.mech === 'street' || r.mech === 'boats') LAB.lay(L, r);
      else if (r.mech === 'river') {
        const w0 = r.x0 + 180, w1 = r.x1 - 180; L.water.push({ x0: w0, x1: w1 });
        let p = w0 + 140;
        while (p < w1 - 260) {
          const open = R(130, 300);
          if (open > 200 && rnd() < .75) L.obs.push({ x: p + open / 2 - 25, w: 50, h: 0, kind: 'whirl' });
          if (rnd() < .5) gift(p + open / 2, WS - 70);
          if ((TELL.T.course || TELL.T.id) === 'vn' && open > 150) L.cur.push({ x0: p + 12, x1: p + open - 12 }); // Vietnamese river: fast currents, as the Cat swam the river
          p += open;
          if (rnd() < .55) { const n = 3 + (rnd() * 3 | 0); for (let i = 0; i < n; i++) { const w = R(56, 76); L.plats.push({ x: p, w, top: GY + 6, kind: 'stone' }); p += w + R(40, 85); } }
          else { const w = R(170, 230); L.plats.push({ x: p, w, top: GY + 12, kind: 'log' }); p += w + R(40, 70); }
        }
      } else if (r.mech === 'peaks') {
        let p = a + 80;
        while (p < b - 200) {
          p += R(260, 480); const gw = R(55, 88); if (p + gw > b) break; L.gaps.push({ x0: p, x1: p + gw });
          if (rnd() < .4) gift(p + gw / 2, GY - 70);
          p += gw;
        }
      } else if (r.mech === 'hills' || r.mech === 'dunes') { // up and over: gifts float past each top, and the way down is always clear
        const sand = r.mech === 'dunes'; let p = a - 60;
        for (;;) {
          const w = sand ? R(460, 640) : R(400, 560), h = sand ? R(74, 108) : R(56, 100), top = sand ? .62 : .5; if (p + w > b) break;
          L.hills.push({ x0: p, x1: p + w, h, c: top });
          const nth = L.hills.length; if (sand) { if (rnd() < .4) L.obs.push({ x: p + w * .2, w: 56, h: 0, kind: 'sand' }); }
          else if (nth > 1 && rnd() < .6) L.obs.push({ x: p + w * .4, w: 26, h: 24, kind: 'roller', stop: p - 10 }); // waits near the top, then rolls down towards you; never on the first hill
          if (rnd() < .7) gift(p + w * top + R(30, 70), GY - R(56, 80));
          if (!sand && nth > 1 && !L.obs.some(o => o.kind === 'roller' && o.x > p) && p + w + 330 < b) { L.obs.push(chaser(p, w, top)); p += w + 330; continue; } // instead of a rock coming up, one that comes after you
          p += w; const flat = nth > 1 && rnd() < .4 ? 24 : R(170, 280); // sometimes two hills in a row, like a roller coaster
          if (flat > 190 && p + flat < b) L.obs.push(sand && rnd() < .5 ? { x: p + flat / 2 + 10, w: 56, h: 0, kind: 'sand' } : { x: p + flat / 2 + 30, w: 28, h: 22, kind: 'rock' });
          p += flat;
        }
      } else if (r.mech === 'built') { BUILDER.lay(L, r);
      } else if (WILD.LAYOUTS[r.mech]) WILD.LAYOUTS[r.mech](L, r, a, b, { R, rnd, gift, reach, WS: GY + 22, twins: (low, high) => twins(L, low, high), city: (p, q) => city(L, { ...r, len: 0 }, p, q, R, gift, either) });
      else if (r.mech === 'mountain') climb(L, r, a, b, R, rnd, gift, either);
      else if (r.mech === 'city' || r.mech === 'cave') { city(L, r, a, b, R, gift, either); if (r.mech === 'cave') L.dark.push({ x0: r.x0 + (r.x0 ? 120 : -200), x1: r.x1 - 120 }); }
      else {
        let p = a, end = b;
        if (r.mech === 'ice') { // flat ice first, then the great slides: a short climb, a long way down, and at the foot a ramp or a snowball
          L.ice.push({ x0: r.x0 + (r.x0 ? 200 : 260), x1: r.x1 - 120 }); end = a + 430;
          for (let q = end + 60, n = 0; ; n++) {
            const w = R(540, 660), h = R(84, 118), c = .38; if (q + w + 330 > b) break;
            L.hills.push({ x0: q, x1: q + w, h, c });
            if (n % 2) L.obs.push(chaser(q, w, c, true));
            else { L.springs.push({ x: q + w + 26, w: 46, ramp: true }); gift(q + w + 26 + 96, GY - 142); if (n && rnd() < .6) L.obs.push({ x: q + w * .26, w: 26, h: 24, kind: 'roller', stop: q - 10, snow: true }); }
            q += w + (n % 2 ? 260 : 400);
          }
        }
        while (p < end) {
          p += R(240, 420); if (p > end) break;
          const k = rnd();
          if (r.mech === 'terraces') L.obs.push(k < .65 ? { x: p, w: 28, h: 22, kind: 'rock' } : { x: p, w: 70, h: 0, kind: 'puddle' });
          if (r.mech === 'bamboo') { if (k < .6) L.obs.push({ x: p, w: 22, h: 26, kind: 'stump', tree: !BAMBOO.test(r.bg) }); else L.springs.push({ x: p, w: 40 }); }
          if (r.mech === 'wall') L.obs.push(k < .55 ? { x: p, w: 80, h: 0, kind: 'drift' } : { x: p, w: 30, h: 24, kind: 'brick' });
          if (r.mech === 'palace' && p < x - 700) L.obs.push({ x: p, w: 30, h: 26, kind: 'drum' });
          if (r.mech === 'ice') { p += 90; if (p > end) break; /* the ice is fast, so there is more room to see what is coming */ L.obs.push(k < .5 ? { x: p, w: 30, h: 24, kind: 'iceblock' } : { x: p, w: 74, h: 0, kind: 'thin' }); }
          if (r.mech === 'town') L.obs.push(k < .6 ? { x: p, w: 30, h: 22, kind: 'basket' } : { x: p, w: 70, h: 0, kind: 'puddle' });
          if (rnd() < .55) gift(p + R(100, 160), GY - R(40, 80));
        }
      }
      if (r.mech === 'street' || r.mech === 'boats') { // the gift nearest the middle is the treasure card, on both paths if it is a pair
        const near = L.items.filter(i => i.kind === 'env' && i.x > r.x0 && i.x < r.x1 && !i.high).sort((q, u) => Math.abs(q.x - r.x0 - r.len * .6) - Math.abs(u.x - r.x0 - r.len * .6))[0]; for (const i of near ? [near, near.twin] : []) if (i) { i.kind = 'card'; i.region = r.id; }
        continue;
      }
      if (r.mech === 'built') continue; // a level somebody built has only what they put in it
      // one treasure card per region, up high
      let cx = Math.min(r.x0 + r.len * .6, reach - 40), cy = GY - 105; const own = L.cardX && L.cardX > r.x0 && L.cardX < r.x1; if (own) cx = L.cardX;
      if (inWater(L, cx)) { // over the middle of a log, or of a stepping stone if there is no log, never over open water
        const near = L.plats.filter(q => q.x > r.x0 && q.x < r.x1).sort((q, u) => Math.abs(q.x - cx) - Math.abs(u.x - cx)), q = near.find(q => q.kind === 'log') || near[0];
        if (q) { cx = q.x + q.w * .6; cy = q.top - 96; }
      }
      if (L.hills.length && !own) { const near = L.hills.filter(q => q.x0 > r.x0 && q.x1 < r.x1 && q.x0 + (q.x1 - q.x0) * q.c < reach - 40).map(q => q.x0 + (q.x1 - q.x0) * q.c).sort((q, u) => Math.abs(q - cx) - Math.abs(u - cx)); if (near.length) { cx = near[0]; L.items = L.items.filter(i => i.kind === 'card' || Math.abs(i.x - cx) > 110); } } // on the top of a hill, by itself
      const roofs = own || L.hills.some(q => q.x0 > r.x0 && q.x1 < r.x1) ? [] : L.decks.filter(q => q.first && q.x0 > r.x0 && q.x0 + 150 < Math.min(r.x1, reach - 40)).map(q => q.x0 + 150).sort((q, u) => Math.abs(q - cx) - Math.abs(u - cx));
      if (roofs.length) twins(L, { x: roofs[0], y: GY - 80, kind: 'card', region: r.id }, { x: roofs[0], y: GY - HIGH - 40, kind: 'card', region: r.id });
      else L.items.push({ x: cx, y: cy, kind: 'card', region: r.id });
    }
    if (TELL.T.twist === 'low') { // a low-gravity jump is long: leave room to land around cards, springs and cliffs
      const high = [...L.items.filter(i => i.kind === 'card').map(i => i.x), ...L.springs.map(q => q.x), ...L.gaps.map(g => g.x0)];
      L.items = L.items.filter(i => i.kind === 'card' || !high.some(h => i.x > h - 330 && i.x < h + 480));
    }
    if (L.decks.length) L.items = L.items.filter(i => !i.twin || L.items.includes(i.twin)); // never half a pair
    if (TELL.T.twist === 'gifts') for (const it of L.items.slice()) if (it.twin) { if (it.kind === 'env' && !it.high) twins(L, { x: it.x + 70, y: it.y - 26, kind: 'env' }, { x: it.twin.x + 70, y: it.twin.y, kind: 'env' }); } else if (it.kind === 'env' && it.x + 70 < L.fin - 60) L.items.push({ x: it.x + 70, y: inWater(L, it.x + 70) ? it.y : it.y - 26, kind: 'env' }); // gift shower
    WEATHER.add(L, skyNow(), rnd);
    L.tall = L.hills.length + L.rise.length; L.busy = L.tall || L.ice.length || L.obs.some(o => o.kind === 'roller'); LAB.built(L);
    if (TELL.T.nian) NIAN.add(L, rnd); // things that roll at you are drawn in front of the pack
    return L;
  }
  // Where the way splits, every gift and card is on both paths, so neither path has more. Taking one takes the other too, and the pair counts once.
  const twins = (L, low, high) => { low.twin = high; high.twin = low; high.high = true; L.items.push(low, high); };
  // A city street with rooftops above it. Up on the roofs it is quicker, with gaps to jump; down in the street there are more things in the way.
  // up = something asleep or loose on the roofs, low = what stands in the street, cart = what comes rolling down it.
  const CITY = { lantern: { roof: 'tile', step: 'stall', up: ['cat', 'loose'], low: 'fruit', cart: 'barrow' },
    modern: { roof: 'train', step: 'car', up: ['vent', 'vent'], low: 'cone', cart: 'robot' }, old: { roof: 'tram', step: 'crates', up: ['cat', 'vent'], low: 'case', cart: 'rickshaw' },
    song: { roof: 'tile', step: 'stall', up: ['cat', 'loose'], low: 'jar', cart: 'barrow', arch: true }, tang: { roof: 'tile', step: 'stall', up: ['loose', 'cat'], low: 'silk', cart: 'silkcart' },
    shang: { roof: 'earth', step: 'mound', up: ['pots', 'loose'], low: 'ding', cart: 'chariot' },
    onsen: { roof: 'tile', step: 'tubs', up: ['cat', 'loose'], low: 'tub', cart: 'barrow' }, cave: { roof: 'shelf', step: 'boulder', up: ['stal', 'stal'], low: 'stal', bats: true } };
  function city(L, r, a, b, R, gift, either) {
    const K = CITY[r.era] || CITY.lantern, prop = (x, look, up, w = 28, h = 22) => L.obs.push(look === 'loose' ? { x, w: 34, h: 0, up, kind: 'loose' } : { x, w, h, up, kind: 'prop', look });
    let x = a - 60;
    for (let n = 0; ; n++) {
      const m = r.len > 3000 && n % 2 ? 3 : 2, W3 = m > 2 ? 1180 : 790; if (x + W3 > b) break;
      let q; if (K.bats) L.items.push({ x: x - 30, y: GY - 34, kind: 'glow' }); if (n % 2 && !K.bats) { L.springs.push({ x, w: 46, awning: true }); q = x + 100; } else { L.decks.push({ x0: x, x1: x + 100, h: STEP, kind: K.step, era: r.era }); q = x + 142; }
      const s = q, up = []; for (let i = 0; i < m; i++) { const w = i ? R(305, 325) : R(175, 205); L.decks.push({ x0: q, x1: q + w, h: HIGH, kind: K.roof, era: r.era, n: n * 3 + i, first: !i }); up.push(q + (!i ? 85 : TELL.T.twist === 'swift' ? 130 : 100)); if (i && !(K.bats && i === m - 1)) prop(q + 195, /* room to land first, and to jump again after */ K.up[(n + i) % 2], HIGH, 28, 16); q += w + R(56, 70); }
      either(s + 60, up[0]); prop(s + 150, K.low); either(s + (TELL.T.twist === 'low' ? 330 : 262), up[1]); /* long jumps land further on */
      if (K.bats) { const d = L.decks[L.decks.length - 1]; L.obs.push({ x: d.x1 - 20, w: 28, h: 16, up: HIGH + 6, kind: 'roller', look: 'bat', stop: d.x0 + 60, v: 62 }, { x: q - 330, w: 66, h: 0, kind: 'puddle' }); } // a bat up on the ledges, a stream below
      else L.obs.push({ x: q - 90, w: 34, h: 24, kind: 'roller', look: K.cart, stop: Math.max(s + 300, q - 400), v: 75 }); if (m > 2) either(s + 420, up[2]);
      if (m > 2) prop(q - 470, K.low); x = q + R(60, 90); if (x + 260 < b) { if (K.arch) { if (x + 380 > b) break; L.hills.push({ x0: x, x1: x + 310, h: 58, c: .5, arch: true }); x += R(370, 400); continue; } if (n % 2) prop(x, K.low); else L.obs.push({ x, w: 66, h: 0, kind: 'puddle' }); gift(x + 130, GY - R(56, 78)); x += R(230, 270); }
    }
    if (x + 150 < b) { prop(x + 60, K.low); gift(x + 170, GY - R(56, 78)); }
  }
  // One big mountain: ledges and stone stairs, a cliff walk with a high path of planks and a low path below it, more ledges with rocks
  // rolling down, the summit, and then a long slide down the snow with an avalanche behind.
  function climb(L, r, a, b, R, rnd, gift, either) {
    let x = a - 60, y = 0; const run = (w, up = 0) => { L.rise.push({ x0: x, x1: x + w, a: y, b: y + up }); x += w; y += up; }, ledge = d => { L.ledges.push({ x, d }); y += d; };
    const rock = q => L.obs.push({ x: q, w: 28, h: 22, kind: 'rock' });
    for (let i = 0; i < 4; i++) { ledge(R(34, 40)); if (i % 2) { run(100); run(R(170, 210), R(56, 70)); run(70); } else { const s = x, w = R(270, 310); run(w); if (i) rock(s + w * .5); else gift(s + w * .5, GY - R(50, 70)); } }
    { const s = x, w = 1330; run(w); L.walls.push({ x0: s + 60, x1: s + w - 60 }); // the plank walk: quicker, but there are gaps, and creaky boards that slow you down
      const top = HIGH, up = []; let q = s + 150; L.decks.push({ x0: q, x1: q + 120, h: STEP, kind: 'plank' }); q += 170;
      for (let i = 0; i < 3; i++) { const w2 = i ? R(300, 315) : R(180, 200); L.decks.push({ x0: q, x1: q + w2, h: top, kind: 'plank' }); up.push(q + (i ? 100 : 85)); if (i) L.obs.push({ x: q + 190, w: 34, h: 0, up: top, kind: 'loose' }); q += w2 + R(58, 74); }
      rock(s + 400); either(s + 520, up[0]); L.obs.push({ x: s + 640, w: 64, h: 0, kind: 'puddle' }); either(s + 760, up[1]); rock(s + 900); either(s + 1030, up[2]); L.obs.push({ x: s + 1150, w: 64, h: 0, kind: 'puddle' }); }
    for (let i = 0; i < 4; i++) { ledge(R(36, 42)); const s = x, w = i % 2 ? 440 : R(280, 320); run(w); if (i % 2) L.obs.push({ x: s + w - 50, w: 26, h: 24, kind: 'roller', stop: s + 60, v: 95 }); else if (i) L.obs.push({ x: s + w * .5, w: 30, h: 24, kind: 'iceblock' }); else gift(s + w * .5, GY - R(50, 70)); }
    { run(R(170, 200), R(56, 70)); run(380); L.cardX = x - 210; L.top = { x: x - 60, y }; }
    const s = x, w = b - 150 - x; run(w, -y); L.slides.push({ x0: s, x1: s + w }); L.snowY = y || 0;
    for (let q = s + 190, i = 0; q < s + w - 330; i++) { // snow bumps to leap from, rocks, and ramps
      if (i % 3 === 0) { L.hills.push({ x0: q, x1: q + 320, h: 42, c: .42 }); q += 320 + R(130, 170); }
      else if (i % 3 === 1) { rock(q); q += R(200, 240); }
      else { L.springs.push({ x: q, w: 46, ramp: true }); gift(q + 150, GY - 130); rock(q + R(400, 430)); q += R(590, 620); }
    }
  }
  // The coins on a red string from Raise a zodiac animal (js/luck.js): a flying start, and with golden ones a second push at the first river.
  function coinPush(n) { const p = S.p; S.coins = n; if (n === 1) S.o.coins.use(); p.boostT = Math.max(p.boostT, 3.2); AUDIO.fx('coin'); AUDIO.fx('sprint'); puff(p.x, GY - 40, 26, '#ffcc3a', -220); toast(n === 1 ? 'Your lucky coins give you a flying start!' : 'Your golden coins give you a second push!', 2.4); }
  const inWater = (L, x) => L.water.some(w => x > w.x0 && x < w.x1);
  const inGap = (L, x) => L.gaps.some(g => x > g.x0 && x < g.x1);
  const platAt = (L, x) => L.plats.find(p => x >= p.x - 4 && x <= p.x + p.w + 4 && (p.kind !== 'bank' || p.top < WS - 2)); // a sandbank only shows at low water
  const regAt = (L, x) => L.regs.findIndex(r => x < r.x1) < 0 ? L.regs.length - 1 : L.regs.findIndex(r => x < r.x1);

  function floorAt(p) {
    const L = S.L;
    if (inWater(L, p.x)) { const pl = platAt(L, p.x); if (pl && p.y <= pl.top + 3) return pl.top; if (p.raftT > 0) return WS - 2; return SWIM; }
    if (inGap(L, p.x)) return S.p.sprT > 0 && S.el === 'Earth' ? GY : Infinity;
    const q = L.decks.length && !p.under ? deckAt(L, p.x, p.y) : null; return q ? GY - q.h : GY;
  }

  function newRace(o) {
    LAB.reset(); const L = build(o.trial, !!o.p2);
    const mode = PACE[o.mode] ? o.mode : 'normal', A0 = byId(o.id), A = TELL.T.id === 'vn' && o.id === 'vcat' ? Object.assign({}, A0, { water: Math.max(A0.water, 1.1) }) : A0, pace = PACE[mode]; // the Vietnamese Cat swims the river
    const landLen = L.fin - L.water.reduce((s, w) => s + w.x1 - w.x0, 0), waterLen = L.fin - landLen;
    const Tref = landLen / 170 + waterLen / (110 * .85);
    const field = o.trial != null ? [] : ANIMALS.map(a => a.id).filter(id => id !== o.id && !(o.p2 && id === o.p2.id) && !(o.team && o.team.includes(id))); // in a two-player race both animals are players; a time trial has no rivals; a relay team never races itself
    const alt = o.trial != null || !!o.team, catCame = !alt && o.id === 'rat' && (o.flags.wokeCat || o.flags.toldTruth);
    if (catCame) field.push('cat');
    if (TELL.T.extra && o.trial == null) field.push(TELL.T.extra.id); // the Kazakh Camel races too, but is left without a year
    const rivals = field.map((id, i) => {
      const a = byId(id), ms = (MOMENTS[id] || []).map(m => ({ ...m, x: L.regs[m.r].x0 + L.regs[m.r].len * m.f, done: false }));
      const T0 = landLen / (170 * a.land) + waterLen / (FLY(id) ? 170 * a.land : 110 * a.water), pz = ms.reduce((s, m) => s + m.dur, 0);
      const target = Tref * (id === 'camel' && TELL.T.custom ? .98 : TF[id] ?? 1) /* in its own story the Camel hurries ahead to wait for the sun; in a custom race it keeps up with the pack */ * pace * R(.98, 1.02);
      return { id, a, x: 50 - i * 16, y: GY, k: T0 / Math.max(10, target - pz), pause: 0, say: '', sayT: 0, ms, fin: 0, seed: Math.random() * 6, host: null, mode: 'free' };
    });
    const cat = rivals.find(r => r.id === 'cat');
    if (cat && TELL.T.id === 'cn' && !TELL.T.custom) { // Chinese telling: naps at two or three random spots; the last one lasts forever
      const n = 2 + (Math.random() * 2 | 0), spots = Array.from({ length: n }, () => R(.12, .9) * L.fin).sort((a, b) => a - b);
      cat.ms = spots.map((x, i) => ({ x, done: false, dur: i === n - 1 ? 0 : R(4, 7), say: i === n - 1 ? 'Zzz... just a little nap...' : 'Zzz...', forever: i === n - 1 }));
    }
    const camel = rivals.find(r => r.id === 'camel');
    if (camel && !TELL.T.custom) camel.out = true; // never counted in the places (in a custom race the Camel races like everyone else)
    if (camel && !TELL.T.custom) camel.ms = [{ x: L.fin - 120, done: false, dur: 0, say: 'I am the tallest! I will see the sun first...', forever: true, stand: true }];
    const find = id => id === o.id ? 'player' : rivals.find(r => r.id === id);
    for (const r of rivals) {
      const host = TELL.T.ratHost || 'ox';
      if (r.id === 'rat') { const h = find(host); if (h && L.water.length && /* with no river to cross, it simply races */ !(o.id === host && o.flags.noCarry)) { r.host = h; r.mode = 'beside'; } }
      if (r.id === 'snake' && TELL.T.snakeHoof !== false) { const h = find('horse'); if (h) { r.host = h; r.mode = 'hoof'; } }
    }
    // Legendary: everyone's place in the legend. You start at your own and must defy fate to move up.
    const order = legend().map(id => id === o.id ? 'you' : id); if (o.id === 'cat' && !order.includes('you')) order.push('you'); if (catCame) order.push('cat');
    if (TELL.T.chase && !alt) rivals.forEach(r => { r.x += 560; r.k = (r.k || 1) * .97; }); // a head start, but the Rat is a little slower than a sprinting Cat
    const nItems = L.items.filter(i => !i.high && i.kind !== 'glow' && i.kind !== 'cracker').length;
    if (TELL.T.back) rivals.forEach(r => { r.x += TELL.T.back; }); // this week you start from the back
    S = { nian: TELL.T.nian ? NIAN.start(mode) : null, rule: TELL.T.rule || {}, bumps: 0, hops: 0, flip: OPTS.flip, raceT: 0, o, A, L, rivals, mode, order, el: EP[o.el] ? o.el : defaultEl(o.id), fate: TELL.T.fatePlace ? TELL.T.fatePlace[o.id] : order.indexOf('you') + 1, defy: 0, good: 0, nItems, got: 0, cheerT: 6, goT: 0, t: 0, phase: 'stage', count: 3.4, p: { x: 60, y: GY, vy: 0, ground: true, surf: 'land', jumps: 0, stunT: 0, slowT: 0, boostT: 0, cd: 0, abT: 0, flyT: 0, raftT: 0, leap: false, ride: null, rideT: 0, pause: 0, say: '', sayT: 0, safe: 60, fin: 0, sleepT: o.id === 'cat' && !TELL.T.custom ? 10 : 0, spr: 1, sprT: 0 },
      reg: 0, trial: o.trial == null ? null : o.trial, team: o.team || null, els: o.els || {}, story: null, toast: '', toastT: 0, two: o.p2 ? mkTwo(o.p2) : null, teach: o.teach ? { todo: ['jump', 'sprint', 'power'], on: '', next: 0 } : null, parts: [], env: 0, cards: [], labels: [], events: {}, flags: o.flags, choiceDone: {}, done: false };
    if (TELL.T.chase && S.two) S.two.p.x = S.two.p.safe = 320; // the Rat (Player 2) gets a head start on the Cat
    if (mode === 'legend') { // line up in legend order around you, ahead or behind
      const iP = order.indexOf('you');
      for (const r of rivals) { const iR = order.indexOf(r.id); if (r.mode === 'free') r.x = 60 + (iP - iR) * 22; r.side = iR < iP ? 1 : -1; }
    }
    if (o.id === 'cat' && !TELL.T.custom) say(S.p, 'Zzz...', 10);
  }

  function say(who, txt, dur = 2.6) { who.say = txt; who.sayT = dur; }
  // Each rival has its own character: a word when it passes you, and a word when you pass it. Never more than one every six seconds.
  const TALK = {
    rat: ['Quick and clever!', 'I have a plan...'], ox: ['Slow and steady.', 'Well run, friend.'], tiger: ['Make way for the Tiger!', 'I will catch you!'], rabbit: ['Hop, hop, bye!', 'Oh my, so fast!'], dragon: ['Lovely day to fly.', 'After you!'], snake: ['Sssee you later.', 'Sssneaky!'],
    horse: ['Eat my dust!', 'Neigh! No fair!'], goat: ['Pardon me!', 'Oh, well done!'], monkey: ['Can\u2019t catch me!', 'Ooh, cheeky!'], rooster: ['Cock-a-doodle-do!', 'I saw that!'], dog: ['This is so fun!', 'Wait for me!'], pig: ['Snacks ahead!', 'No rush, no rush.'],
    buffalo: ['Slow and steady.', 'Well run, friend.'], vcat: ['Nothing stops this Cat!', 'I will catch you!'], cat: ['I\u2019m awake now!', 'Just a stretch...'], camel: ['Tall and proud!', 'I can still see you.'], leopard: ['Rocks are easy!', 'I will catch you!'], snail: ['Never give up!', 'I will get there.'], boar: ['Straight ahead!', 'No turning back!'], bird: ['Light as air!', 'Good flying!'], hen: ['Coming through!', 'I saw that!']
  }; TALK.sheep = TALK.goat;
  function banter(r, p) {
    if (r.fin || r.asleep || r.nap || r.out || r.mode === 'ride' || r.mode === 'hoof' || r.mode === 'beside' || p.ride || S.t < 3) { r.lead = undefined; return; }
    const d = r.x - p.x, lead = d > 26 ? 1 : d < -26 ? 0 : r.lead; if (r.lead === undefined || lead === r.lead) { r.lead = lead; return; } r.lead = lead;
    if (S.t - (S.talkAt || -9) < 6 || r.sayT > 0 || !TALK[r.id]) return; S.talkAt = S.t; say(r, TALK[r.id][lead ? 0 : 1], 1.8);
  }
  // A long line on a narrow screen: two lines, broken near the middle. Chinese has no spaces, so there any place will do.
  const halves = t => { const m = t.length / 2, at = [...t].map((q, i) => q === ' ' ? i : -1).filter(i => i > 0).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0] || Math.ceil(m); return [t.slice(0, at), t.slice(at).trim()]; };
  function toast(t, d = 2.8) { S.toast = t; S.toastT = d; ui.say && ui.say(t); }
  // People who ask their device to reduce motion get far fewer particles and no flashes.
  const RM = () => A11Y.calm();
  function puff(x, y, n, col, vy = -80) { if (RM()) n = Math.min(n, 2); for (let i = 0; i < n; i++) S.parts.push({ x, y, vx: R(-60, 60), vy: R(vy, vy * .3), life: R(.4, .8), col, r: R(2, 4) }); }

  // ---- input
  function jump(held) { // held: the key is still down from the last jump, so it must not start the second jump in the air
    if (!S || S.phase !== 'race' || S.paused) return; if (!learnt('jump')) return; const p = S.p;
    if (p.sleepT > 0 || p.pause > 0 || p.fin) return;
    if (S.rule.jumps && S.hops >= S.rule.jumps) return toast('You have no jumps left! Run on to the finish.', 1.8); S.hops++;
    if (LAB.jump(S, p)) return; if (p.ride) { if (!S.rideHint) { S.rideHint = 1; toast('Your ride jumps for you. Press E (or the power button) to leap off.', 2.4); } return; } // only E leaps off, so tapping jump never throws a young player off
    S.acts = (S.acts || 0) + 1; const vent = WILD.ventAt(S.L, p);
    if (vent) { vent.usedAt = S.t; p.vy = -790; p.ground = false; p.jumps = 1; p.bounce = true; p.boostT = 1.2; AUDIO.fx('jump'); AUDIO.fx('splash'); say(p, 'Wheee!', 1.2); puff(p.x, GY, 14, '#ffffff', -240); }
    else if (WILD.within(S.L.sea, p.x)) { p.vy = -245; p.ground = false; p.jumps = 1; AUDIO.fx('jump'); puff(p.x - 12, p.y, 3, '#dffaff', -60); } // a stroke: swim up as often as you like
    else if (p.ground) { p.vy = -(p.surf === 'water' && !p.raftT ? 460 : 545) * hop(S.A, (S.L.sail || []).length > 0) * LAB.j(); p.ground = false; p.jumps = 1; AUDIO.fx('jump'); if (p.surf === 'water') AUDIO.fx('splash'); }
    else if (['rabbit', 'cat', 'vcat', 'tcat', 'rooster', 'hen', 'bird'].includes(S.o.id) && p.jumps < 2 && p.flyT <= 0) { if (held === true) return; p.vy = -320; p.jumps = 2; AUDIO.fx('jump'); }
  }
  function power() {
    if (!S || S.phase !== 'race' || S.paused) return; const at = LAB.where(S), own = { dust: 'cover', pail: 'throw' }, on = S.teach && S.teach.on; if (!learnt(on ? (Object.values(own).includes(on) ? on : 'power') : own[at] || 'power')) return; const p = S.p, A = S.A;
    if (p.sleepT > 0 || p.pause > 0 || p.fin) return;
    if (at === 'dust' && SEAS.power(S, p, WILDAPI) || at === 'pail' && ISLES.toss(S, p, WILDAPI)) return; // the button says Cover up or Throw, so that is what it does, even on somebody's back
    if (p.ride) { dismount(); return; }
    if (S.nian) { S.acts = (S.acts || 0) + 1; return NIAN.throwOne(S, WILDAPI); } if (S.rule.noPower) return toast('No special moves this week!', 1.6);
    if (LAB.power(S, p, WILDAPI)) return; if (p.cd > 0) return; S.acts = (S.acts || 0) + 1;
    p.cd = 8; AUDIO.fx('power');
    const near = S.rivals.find(r => r.id === A.abT);
    if (A.ab === 'ride') {
      if (near && !near.fin && Math.abs(near.x - p.x) < 340 && near.x < S.L.fin - 260) { S.good++; p.ride = near; p.rideT = A.id === 'rat' ? 9 : 8; toast(A.id === 'rat' ? 'You hop onto the ' + nameOf(A.abT) + '\u2019s back!' : 'You coil around the Horse\u2019s hoof. Shh!'); return; }
      toast(inRace(A.abT) ? 'The ' + nameOf(A.abT) + ' is too far away, so you dash instead!' : 'The ' + nameOf(A.abT) + ' is not in this race, so you dash instead!'); p.abT = 2; p.kind = 'dash'; return;
    }
    p.kind = A.ab;
    if (A.ab === 'leap') { p.vy = -660; p.ground = false; p.leap = true; p.jumps = 2; }
    else if (A.ab === 'fly') { p.flyT = A.id === 'hen' ? 1.8 : 3.5; }
    else if (A.ab === 'raft') { if (inWater(S.L, p.x + 40) || inWater(S.L, p.x)) { S.good++; p.raftT = 5; toast('Raft time! Your friends paddle with you.'); } else p.abT = 2; }
    else { p.abT = { charge: 3, gallop: 2.6, feast: 3.5, swim: 3.2, shell: 3 }[A.ab] || 2.5; if (A.ab !== 'swim' || p.surf === 'water') S.good++; }
    if (A.ab === 'leap' || A.ab === 'fly') S.good++;
  }
  // Sprint: every animal's second move. A short burst of speed that recharges over time,
  // faster the further behind you are, and a little with each red envelope.
  function sprint() {
    if (!S || S.phase !== 'race') return; if (!learnt('sprint')) return; const p = S.p; if (LAB.paddle(S, p)) return;
    if (p.sleepT > 0 || p.pause > 0 || p.fin || p.ride || p.gust) return;
    if (S.rule.noSprint) return toast('No sprinting this week!', 1.6);
    if (leading(p)) { toast('You are in the lead! Sprint is for catching up.', 1.8); return; }
    if (p.spr < 1) return;
    S.acts = (S.acts || 0) + 1; const e = EP[S.el]; const oar = LAB.inSail(S.L, p.x); p.spr = 0; p.sprT = oar ? LAB.OAR.t : e.t; AUDIO.fx('sprint'); puff(p.x - 10, p.y - 20, 12, (oar ? LAB.OAR : e).fx[0], -60);
    if (S.el === 'Wood' && !oar) { p.vy = -700 * S.A.jump; p.ground = false; p.leap = true; p.jumps = 2; }
  }
  const WILDAPI = { toast, puff, fx: k => AUDIO.fx(k) };
  const leading = p => S.trial == null && !S.nian && placeOf(p) === 1; // against the clock there is nobody to lead, so sprint always works
  const SPRINT_RECHARGE = 14;
  // Element powers: the second move. t = how long it lasts, x = speed on land, xw = speed in water.
  const EP = { Fire: { t: 2, x: 1.55, fx: ['#ff7a2a', '#ffcc3a'] }, Water: { t: 3.2, x: 1.2, xw: 1.9, fx: ['#7fc8f0', '#d8f2ff'] },
    Wood: { t: 1.1, x: 1, fx: ['#6fbf4a', '#b8e07a'] }, Metal: { t: 3.4, x: 1.25, fx: ['#ffe9a0', '#ffffff'] }, Earth: { t: 3.8, x: 1.3, fx: ['#c49a5a', '#8a6a3a'] } };
  const defaultEl = id => (byId(id) || {}).el || 'Fire';
  const placeOf = p => S.rivals.filter(r => !r.asleep && !r.out && (r.fin ? (!p.fin || r.fin < p.fin) : r.x > p.x)).length + 1;
  function dismount() { const p = S.p; const h = p.ride; p.ride = null; p.y = h.y - PLUSH.back(h.id); p.vy = -480; p.ground = false; p.leap = true; p.surf = 'land'; toast(S.o.id === 'rat' ? 'You leap off!' : 'You spring out!', 1.6); }

  // ---- help chosen in the Accessibility panel
  // The next thing to jump over: a rock, puddle, whirlpool or gap starting within `ahead` seconds of running.
  function hazard(p, L, ahead) {
    const v = p.vx || 170, d = Math.max(16, v * ahead);
    return L.obs.find(o => !o.hit && o.x + o.w > p.x && o.x - p.x < d + 12 && Math.abs(GY - (o.up || 0) - p.y) < 40 && (o.kind === 'whirl' ? p.surf === 'water' : o.kind !== 'chaser')) || L.obs.find(o => o.kind === 'chaser' && o.go && !o.hit && o.x < p.x && p.x - o.x - o.w < 12 + 200 * Math.min(.13, ahead)) || L.gaps.find(g => g.x1 > p.x && g.x0 - p.x < Math.min(d, ahead > .25 ? 60 : 18)) || WILD.ventAt(L, p) || LAB.soon(S, p, L, ahead);
  }
  // The next ledge to jump up, or on the high path the next gap between two platforms.
  function edge(p, L, ahead) {
    const v = p.vx || 170, q = L.ledges.find(q => q.x > p.x && q.x - p.x < v * ahead * 1.25); if (q) return q;
    if (p.deck && p.ground) { const k = L.decks.find(k => GY - k.h === p.y && p.x > k.x0 - 6 && p.x < k.x1 + 6); if (k && k.x1 - p.x < 16 + v * Math.max(0, ahead - .2) && L.decks.some(o => o.x0 > k.x1 && o.x0 - k.x1 < 110)) return k; }
    return null;
  }
  function assist(p, L) {
    if (S.two || p.sleepT > 0 || p.pause > 0 || p.gust) return;
    const place = placeOf(p);
    if (A11Y.get('places') && S.saidPlace !== place && S.t - (S.saidAt || 0) > 4) { if (S.saidPlace) ui.say && ui.say('You are ' + ord(place) + '.'); S.saidPlace = place; S.saidAt = S.t; }
    if (p.ride) return;
    if (A11Y.get('cue') && p.ground) { const h = hazard(p, L, .34) || edge(p, L, .34); if (h && !h.cued) { h.cued = true; AUDIO.fx('cue'); } }
    if (A11Y.get('autoJump') && p.ground) {
      const v = p.vx || 170, high = L.items.some(i => !i.got && !(i.high && !p.deck) && i.y < p.y - 58 && i.x > p.x && i.x - p.x < v * .32);
      if (high || hazard(p, L, .2) || edge(p, L, .2) || (L.hills.length && !(S.blow > 0) && L.hills.some(q => { const t = q.x0 + (q.x1 - q.x0) * q.c; return p.x > t - 45 && p.x < t; }))) jump();
    }
    if (A11Y.get('autoPower')) {
      if (LAB.brace(S, p, L)) return power(); if (p.aboard) { if ((p.aboard.v || 0) < 120) sprint(); return; }
      const wet = inWater(L, p.x), near = S.rivals.find(r => r.id === S.A.abT);
      if (p.cd <= 0 && (S.A.ab === 'swim' ? wet : S.A.ab === 'raft' ? wet || !L.water.some(w => w.x0 > p.x) : S.A.ab === 'ride' ? (near && Math.abs(near.x - p.x) < 340) || !L.water.some(w => w.x1 > p.x) : true)) power();
      if (p.spr >= 1 && p.sprT <= 0 && !leading(p) && !(S.el === 'Water' && !wet && L.water.some(w => w.x0 > p.x))) sprint();
    }
  }

  // ---- the first race: it stops at the first rock, and at the first good moment for a sprint and for the animal's
  // power, and waits there, however long it takes, until the player has pressed that button.
  function lesson() {
    const T = S.teach, p = S.p, L = S.L; if (T.on) return true; if (!T.todo.length || p.fin) { skipTeach(); return false; }
    if (S.raceT < T.next || !p.ground || p.sleepT > 0 || p.pause > 0 || p.stunT > 0 || p.slowT > 0 || p.ride || p.gust || p.sprT > 0 || p.abT > 0 || p.leap) return false;
    const v = p.vx || 170, ob = L.obs.find(o => !o.hit && o.kind !== 'whirl' && o.kind !== 'chaser' && o.x + o.w > p.x), d = ob ? ob.x - p.x : 1e9, k = T.todo[0]; let now = false;
    if (k === 'jump') { if (A11Y.get('autoJump') || A11Y.get('gentle')) { T.todo.shift(); return false; } now = ob && p.surf === 'land' && d > 8 && d < Math.max(16, (v * .7 * hop(S.A) - ob.w) / 2); }
    else if (A11Y.get('autoPower')) { T.todo.shift(); return false; }
    else if (k === 'sprint') now = p.spr >= 1 && !leading(p) && (d > 230 || S.raceT > T.next + 6);
    else if (LAB.where(S)) return false; // the button means something else just now, such as Cover up
    else { const wet = inWater(L, p.x), near = S.rivals.find(r => r.id === S.A.abT); now = p.cd <= 0 && (S.A.ab === 'swim' || S.A.ab === 'raft' ? wet : S.A.ab === 'ride' ? near && !near.fin && Math.abs(near.x - p.x) < 300 : d > 200 || S.raceT > T.next + 6); }
    if (!now) return false;
    T.on = k; if (ui.teach) ui.teach(k); return true;
  }
  // The first wall of dust a player ever meets waits for them in the same way, until they have pressed Cover up. So does the first bucket, once there is somebody to throw it at.
  function newButton() {
    const p = S.p, at = LAB.where(S), k = { dust: 'cover', pail: 'throw' }[at], told = S.told || (S.told = {}); if (!k || !(S.o.show || []).includes(k) || told[k] || S.two || p.fin || (S.teach && S.teach.on) || A11Y.get('autoPower') || LAB.easy()) return false;
    if (!p.ground || p.sleepT > 0 || p.pause > 0 || p.gust || p.stunT > 0) return false; if (k === 'cover' ? !S.seas.walls.some(w => !w.met && w.x - p.x < 210) : !(ISLES.aim(S, p) && ISLES.aim(S, p).x - p.x < 260)) return false;
    told[k] = 1; S.teach = S.teach || { todo: [], on: '', next: 0 }; S.teach.todo.unshift(k); S.teach.on = k; S.toastT = 0; if (ui.teach) ui.teach(k); return true;
  }
  // The button asked for was pressed: the race goes on. Any other button does nothing meanwhile.
  function learnt(k) { const T = S && S.teach; if (!T) return true; if (!T.on) { T.todo = T.todo.filter(x => x !== k); return true; } if (T.on !== k) return false; // a button found without help needs no lesson
    T.todo.shift(); T.on = ''; T.next = S.raceT + 2.5; if (ui.teach) ui.teach(''); return true; }
  function skipTeach() { if (S && S.teach) { S.teach = null; if (ui.teach) ui.teach(''); } }

  // ---- update
  function update(dt) {
    S.t += dt; const L = S.L, p = S.p, A = S.A;
    if (S.toastT > 0) S.toastT -= dt;
    for (const q of S.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt; }
    S.parts = S.parts.filter(q => q.life > 0); if (RM() && S.parts.length > 24) S.parts.length = 24;
    if (S.phase === 'count') { const before = Math.ceil(S.count); S.count -= dt; if (Math.ceil(S.count) !== before && S.count > 0) AUDIO.fx('beep'); if (S.count <= 0) { S.phase = 'race'; S.goT = 1; AUDIO.fx('go'); if (S.o.coins && !S.coins) coinPush(1); } return; }
    if (S.phase === 'choice' || S.phase === 'stage') return;
    if (S.goT > 0) S.goT -= dt;
    if (newButton() || S.teach && lesson()) return;
    const P2 = S.two && S.two.p, ff = p.fin && (!P2 || P2.fin) ? 8 : 1; S.raceT = (S.raceT || 0) + dt * ff;
    // region change
    const ri = regAt(L, P2 ? Math.max(p.x, P2.x) : p.x);
    if (ri > S.reg) { S.reg = ri; if (S.team) handoff(ri); const rg = L.regs[ri]; AUDIO.play(ASSETS.music(rg.bg) ? rg.bg : rg.mech); stageBreak(ri); return; }
    if (TELL.T.gate === 'sun' && S.trial == null && S.reg === L.regs.length - 1 && (!p.fin || (P2 && !P2.fin))) firstLight(L, p);
    if (S.lightT > 0) S.lightT -= dt;
    if (S.banner && (S.banner.t -= dt) <= 0) S.banner = null;
    if (!p.fin) { const tr = S.trail || (S.trail = []); while (tr.length / 2 <= S.raceT * 10) tr.push(Math.round(p.x), Math.round(p.y)); } // record this run for the ghost
    // choices
    const ch = CHOICES[S.o.id];
    if (ch && S.trial == null && !S.choiceDone[S.o.id] && L.regs[ch.r] && !(ch.r === 0 && ch.f === 0)) { const cx = L.regs[ch.r].x0 + L.regs[ch.r].len * ch.f + (ch.f === 0 ? 120 : 0); if (p.x >= cx && (!S.team || regAt(L, p.x) === ch.r)) { S.choiceDone[S.o.id] = 1; S.phase = 'choice'; ui.choice(ch, pick); return; } }
    if (!p.fin) { assist(p, L); updatePlayer(dt, A, L, p); }
    if (P2 && !P2.fin) asTwo(() => updatePlayer(dt, S.A, L, S.p));
    if (P2 && TELL.T.chase && !p.fin && !P2.fin && p.x >= P2.x - 22) { S.caught = true; p.fin = S.raceT; P2.fin = S.raceT + .1; say(P2, 'Eek! You caught me!', 3); toast('You caught the Rat!', 2.4); AUDIO.fx('finish'); }
    if (P2) { // keep the two players on one screen: the wind carries whoever falls far behind
      const lead = Math.max(p.fin ? -1e9 : p.x, P2.fin ? -1e9 : P2.x), lag = !p.fin && lead - p.x > W * .72 ? p : !P2.fin && lead - P2.x > W * .72 ? P2 : null;
      if (lag && !inWater(L, lead - 180) && !L.gaps.some(g => lead - 180 > g.x0 - 20 && lead - 180 < g.x1 + 20)) { lag.x = lead - 180; lag.y = GY; lag.vy = 0; lag.ground = true; lag.surf = 'land'; puff(lag.x, GY - 30, 10, '#ffffff'); toast((lag === p ? 'Player 1' : 'Player 2') + ' is carried along by the wind!', 1.6); }
    }
    if (L.rise.length) S.camY = (S.camY || 0) + (Math.min(riseAt(L, P2 ? (p.x + P2.x) / 2 : p.x), riseAt(L, p.x + 340) + 14) - (S.camY || 0)) * Math.min(1, dt * 5); // the view climbs with you, and on the way down it looks ahead
    NIAN.step(dt, S, L, p, WILDAPI); WEATHER.step(dt, S, L, p, WILDAPI); LAB.step(dt, S, L, p, WILDAPI, hillAt(L, p.x), P2); WILD.step(dt, S, L, P2 ? [p, P2] : [p], WILDAPI); waterAt(WILD.tide(S, L, p.x) + SEAS.rise(S, L, p.x)); if (L.turned) { if (!p.fin) toast(L.turned === 'in' ? 'The tide is coming in: the bright currents carry you along!' : 'The tide is going out: look for sandbanks to hop on!', 2.6); L.turned = ''; }
    for (const r of S.rivals) updateRival(r, dt * ff, L);
    if (S.mode === 'legend') updateFate();
    if (p.fin && (!P2 || P2.fin) && !S.done && (S.waitT = (S.waitT || 0) + dt) > 20) // a safety net: after 20 seconds (160 of race time) nobody waits any longer, and the rest are placed where they are
      S.rivals.filter(r => !r.fin && !r.asleep && !r.out).sort((a, b) => b.x - a.x).forEach((r, i) => { r.fin = S.raceT + i * .05; });
    if (p.fin && (!P2 || P2.fin) && !S.done && S.rivals.every(r => r.fin || r.asleep || r.out)) finish();
  }
  // Two players: player 2 has its own animal, body and element, and runs the same player code with the state swapped in.
  function mkTwo(o2) {
    const A2 = byId(o2.id), el2 = EP[o2.el] ? o2.el : defaultEl(o2.id);
    return { o: Object.assign({}, o2, { flags: {} }), A: A2, el: el2, got: 0, env: 0, cards: [], p: { x: 30, y: GY, vy: 0, ground: true, surf: 'land', jumps: 0, stunT: 0, slowT: 0, boostT: 0, cd: 0, abT: 0, flyT: 0, raftT: 0, leap: false, ride: null, rideT: 0, pause: 0, say: '', sayT: 0, safe: 30, fin: 0, sleepT: 0, spr: 1, sprT: 0, two: true } };
  }
  function asTwo(fn) { const T2 = S.two, keep = [S.p, S.A, S.o, S.el]; S.p = T2.p; S.A = T2.A; S.o = T2.o; S.el = T2.el; try { return fn(); } finally { [S.p, S.A, S.o, S.el] = keep; } }
  function pick(a) {
    S.flags[a.flag] = true; S.phase = 'race';
    if (a.pause) { S.p.pause = a.pause; say(S.p, a.flag === 'rain' ? 'Rain, rain, come down!' : a.flag === 'splash' ? 'Splash!' : 'Yum!', a.pause); }
    if (a.boost) S.p.boostT = a.boost;
    if (a.flag === 'rain') S.rainT = a.pause + 1;
    if (a.flag === 'noCarry') { const rat = S.rivals.find(r => r.id === 'rat'); if (rat) { rat.host = null; rat.mode = 'free'; say(rat, 'Oh no! I\u2019ll swim, then.'); } }
  }
  // Relay: at each new stage the next animal of the team takes over where the last one stopped.
  function handoff(ri) {
    const id = S.team[ri % S.team.length]; if (id === S.o.id) return;
    const A0 = byId(id); S.o = Object.assign({}, S.o, { id });
    S.A = TELL.T.id === 'vn' && id === 'vcat' ? Object.assign({}, A0, { water: Math.max(A0.water, 1.1) }) : A0;
    S.el = EP[S.els[id]] ? S.els[id] : defaultEl(id);
    Object.assign(S.p, { ride: null, rideT: 0, abT: 0, cd: 0, sprT: 0, flyT: 0, raftT: 0, boostT: 0, slowT: 0, stunT: 0, leap: false });
    S.handoffs = (S.handoffs || 0) + 1; puff(S.p.x, S.p.y - 20, 14, '#ffd34a');
    toast('Hand over! The ' + A0.name + ' runs this stage.', 2.6);
  }
  function stageInfo(ri) {
    const r = S.L.regs[ri], st = STORY[r.id] || {}, txt = (st[S.o.id] || st.all || '').replace(/\{N\}/g, YANG.name);
    return { n: ri + 1, total: S.L.regs.length, id: r.id, name: r.name, place: r.place, text: txt, hint: r.season ? 'Season: ' + COURSES.SEASONS[r.season].name + '. ' + COURSES.SEASONS[r.season].d : hint(S.o.id, r.mech, r.bg),
      runner: S.o.id, relay: !!S.team, trial: S.trial != null, rank: placeOf(S.p), of: S.rivals.filter(r => !r.asleep && !r.out).length + 1, mode: S.mode, fate: S.mode === 'legend' ? S.fate : 0, regroup: S.mode === 'easy' && ri > 0, key: S.o.id + '-' + r.id };
  }
  // Stage cards can be turned off for quick replays: then a banner names the stage and the race runs on.
  const OPTS = { cards: true, ghost: null, ghostOn: true, look: null, flip: false, sky: 'none' }; // ghost: { t, p: [x0, y0, x1, y1, ...] } sampled every 0.1 s of race time
  const warmStage = ri => { for (const r of S.L.regs.slice(ri, ri + 2)) ASSETS.bg(r.bg, cv); }; // this stage's backdrop and the next one
  function stageBreak(ri) {
    if (ri) warmStage(ri);
    if (!OPTS.cards || S.nian) {
      const s = stageInfo(ri); S.banner = { t: 2.6, a: 'Stage ' + s.n + ' of ' + s.total, b: s.name + (S.L.regs[ri].season ? ': ' + COURSES.SEASONS[S.L.regs[ri].season].name : '') };
      if (ri === 0) { S.phase = 'count'; S.count = 3.4; } // still count down at the start
      return;
    }
    S.phase = 'stage'; ui.stage && ui.stage(stageInfo(ri));
  }
  // Called when the player presses Continue on the stage screen.
  function resume() {
    if (!S || S.phase !== 'stage') return;
    if (S.mode === 'easy' && S.reg > 0) { // everyone lines up together again
      S.rivals.forEach((r, i) => { if (r.mode === 'ride' || r.mode === 'hoof') return; r.x = S.p.x + (i % 2 ? 1 : -1) * (16 + (i >> 1) * 15); r.fin = 0; r.pause = 0; r.y = GY; });
    }
    S.phase = 'count'; S.count = 3.4;
  }

  function hint(id, rid, bg) {
    if (rid === 'palace' && TELL.T.gate === 'sun') return id === 'rat' ? 'Tip: this race ends at first light, not at the top. Ride high on the Camel\u2019s back to see the sun first!' : 'Tip: this race ends at first light, not at the top! Be as far up the ridge as you can, and jump just as the first ray lands.';
    if (rid === 'terraces') return id === 'snake' && TELL.T.snakeHoof !== false && inRace('horse') ? 'Tip: get close to the Horse and use your power to coil around its hoof.' : id === 'cat' ? 'Tip: once you wake up, run! You can jump twice.' : MINI.TOUCH() ? 'Tip: jump anything with a red ! above it. Tap the blue button to sprint.' : 'Tip: jump anything with a red ! above it. Press F to sprint.';
    if (rid === 'bamboo') return 'Tip: green leaf springs bounce you high. ' + (BAMBOO.test(bg) ? 'Bamboo' : 'Tree') + ' stumps trip you up.';
    if (rid === 'river') {
      if (id === 'rat' && inRace(TELL.T.ratHost || 'ox')) return 'Tip: get close to the ' + nameOf(TELL.T.ratHost || 'ox') + ' and use your power to hop on.';
      if (id === 'snail') return 'Tip: you float slowly. Slide in your shell on the banks to make up time.';
      if (id === 'tiger') return 'Tip: use Mighty swim to fight the current, and sprint when it runs out.';
      if (['goat', 'monkey', 'rooster'].includes(id)) return 'Tip: use your power in the water to ride the raft.';
      if (id === 'vcat') return 'Tip: you can swim! Use your pounce to leap from log to log.';
      if (id === 'rabbit' || id === 'cat') return 'Tip: hop from stone to stone. Falling in is slow!';
      if (id === 'buffalo') return 'Tip: you are a strong swimmer. Whirlpools cannot spin you around.';
      return 'Tip: jump over the whirlpools. They spin you around and slow you down.';
    }
    if (rid === 'boats') return 'Tip: jump each wave just before it reaches you. Your power button holds the boat steady, and Paddle hard is a sprint.';
    if (rid === 'street') return { idSelatCity: 'Tip: jump over low water, and stay on the ground when it is high. Catch the buckets and press Throw to splash them back.', idSingkawangCity: 'Tip: climb the crates and leap along the dragon\u2019s back. Both paths have the same gifts.', idSemarangCity: 'Tip: a green light means the door is open. Upstairs and downstairs have the same gifts.', phBinondoCity: 'Tip: climb the crates and ride the parade floats. They stop at a red light.', phBanaue: 'Tip: run onto a raft, and the water lifts you to the terrace above. Jump over it to stay below.', khTonleSap: 'Tip: when the river runs against you, keep hopping. In the dry season you run under the houses instead.', khPhnomPenhCity: 'Tip: run onto an awning while its lights are on, and it bounces you up to the roofs.', hkCity: 'Tip: climb the crates and ride the tram roofs. Both paths have the same gifts.', taipeiCity: 'Tip: jump up to catch a sky lantern, and it carries you over the street.', sgNewCity: 'Tip: press jump on a ring of light to reach the skyway. Both paths have the same gifts.', sgOldCity: 'Tip: hop across the river on the cargo boats. When a load on a rope is up, run under it.' }[bg] || 'Tip: on the lion dance posts, jump again before you run off each one. Both paths have the same gifts.';
    if (rid === 'cave') return 'Tip: it is dark in here! Take the lanterns to see further, and trust the red ! signs. Both paths have the same gifts.';
    if (rid === 'pillars') return 'Tip: pillars with cracks fall soon after you land on them. Keep moving, and jump at the very edge.';
    if (rid === 'onsen') return 'Tip: press jump while you are on a bubbling vent, and the steam throws you high into the air.';
    if (rid === 'bay') return 'Tip: when the tide goes out, sandbanks appear between the boats. When it comes in, bright currents carry you along.';
    if (rid === 'storm') return 'Tip: the ground glows just before lightning strikes there. Jump over the glow, and over the rolling tumbleweeds.';
    if (rid === 'sea') return 'Tip: tap jump again and again to swim up, and stop to sink. Ride the bright currents, and keep away from the jellyfish.';
    if (rid === 'city' && S.L.regs[0].gate) return 'Tip: jump at the gold arrow to reach the high path. It is quicker up there, and both paths have the same gifts.';
    if (rid === 'city') return 'Tip: jump onto a stall or bounce off an awning to reach the rooftops. It is quicker up there, and both paths have the same gifts.';
    if (rid === 'mountain') return 'Tip: jump at each gold arrow to climb the ledges. The planks are quicker, and both paths have the same gifts. On the way down, stay ahead of the snow!';
    if (rid === 'ice') return 'Tip: slide down the ice hills and off the ramps for big jumps. If a snowball rolls after you, jump when it reaches you.';
    if (rid === 'hills') return 'Tip: jump at the gold arrow on top of a hill and land on the way down for a burst of speed. Jump the rocks that roll at you, and the ones that chase you!';
    if (rid === 'dunes') return 'Tip: jump at the gold arrow on top of a dune and land on the steep side for a burst of speed. When the sand blows, stay on the ground.';
    if (rid === 'peaks') return 'Tip: jump at the very edge of each cliff.';
    if (rid === 'wall') return TELL.T.id === 'jp' || TELL.T.id === 'kz' || TELL.T.herd ? 'Tip: snow drifts and piles of firewood slow you down. Jump them.' : 'Tip: snow drifts and fallen bricks slow you down. Jump them.';
    if (rid === 'town') return TELL.T.id === 'kz' || TELL.T.herd ? 'Tip: jump the hay bales and puddles between the ' + (TELL.T.id === 'mn' ? 'gers.' : 'yurts.') : TELL.T.id === 'ko' ? 'Tip: jump the onggi jars and puddles in the village lanes.' : 'Tip: jump the baskets and puddles in the lantern-lit streets.';
    return 'Tip: this is the last stretch. If you are behind, save a sprint for it!';
  }

  function updatePlayer(dt, A, L, p) {
    if (p.sleepT > 0) { p.sleepT -= dt; if (p.sleepT <= 0) { say(p, 'I\u2019m late!', 2); } return; }
    for (const k of ['stunT', 'slowT', 'boostT', 'cd', 'abT', 'flyT', 'raftT', 'sayT', 'sprT']) if (p[k] > 0) p[k] -= dt;
    if (S.rainT > 0) { S.rainT -= dt; for (let i = 0; i < 3; i++) S.parts.push({ x: p.x + R(-200, 300), y: 60, vx: -20, vy: 500, life: .5, col: '#7fb6e8', r: 1.6 }); }
    const place = placeOf(p);
    if (p.sprT <= 0 && p.spr < 1 && (place > 1 || S.trial != null || S.nian)) p.spr = Math.min(1, p.spr + dt / (S.mode === 'legend' ? 26 : SPRINT_RECHARGE) * (S.mode === 'legend' ? 1 : 1 + .15 * Math.min(10, place - 2)));
    // When you fall two or more places behind, the crowd cheers 加油 and a token appears ahead that fills your sprint.
    if (S.cheerT > 0) S.cheerT -= dt;
    if (S.mode !== 'legend' && place >= 3 && S.cheerT <= 0 && !S.L.items.some(it => it.kind === 'cheer' && !it.got)) {
      let x = p.x + 460; while ((inGap(S.L, x) || (inWater(S.L, x) && !platAt(S.L, x))) && x < p.x + 900) x += 30;
      const fl = inWater(S.L, x) ? (platAt(S.L, x) ? platAt(S.L, x).top : SWIM) : GY;
      if (x < S.L.fin - 150) { S.L.items.push({ x, y: fl - 30, kind: 'cheer' }); S.cheerT = 8; }
    }
    if (p.pause > 0) { p.pause -= dt; return; }
    if (p.gust) { // a gust of wind swirls you up and sets you down on a cliff
      const g = p.gust; g.t += dt; const k = Math.min(1, g.t / g.dur), e = k * k * (3 - 2 * k);
      p.x = g.x0 + (g.x1 - g.x0) * e; p.y = g.y0 + (GY - g.y0) * e - Math.sin(Math.PI * k) * 130; p.vy = 0;
      if (Math.random() < .6) S.parts.push({ x: p.x + R(-30, 30), y: p.y - R(0, 50), vx: R(-40, 40), vy: R(-120, -40), life: R(.3, .6), col: 'rgba(255,255,255,.9)', r: R(1.5, 3) });
      if (k >= 1) { p.gust = null; p.y = GY; p.ground = true; p.safe = p.x; p.stunT = .2; }
      checkItems(p); return;
    }
    // riding a host
    if (p.ride) {
      const h = p.ride; p.rideT -= dt;
      p.x += (h.x + (S.o.id === 'snake' ? 10 : -4) - p.x) * Math.min(1, dt * 8);
      p.y = S.o.id === 'snake' ? h.y : h.y - PLUSH.back(h.id); p.vy = 0;
      if (p.rideT <= 0 || h.x > L.fin - 200 || h.fin) dismount();
      checkItems(p); return;
    }
    const rab = S.o.id === 'rabbit', inW = inWater(L, p.x);
    if (rab && inW && !S.events.gust && p.x > L.water[0].x0 + (L.water[0].x1 - L.water[0].x0) * .7) { S.events.gust = 1; p.boostT = 3; toast(ANIMALS.some(a => a.id === 'dragon') ? 'Whoosh! A gust from the Dragon pushes you along!' : ANIMALS.some(a => a.id === 'naga') ? 'Whoosh! A wave from the Naga pushes you along!' : 'Whoosh! A gust of wind pushes you along!'); }
    // speed
    let base = (p.surf === 'water' && !p.raftT) ? 110 * A.water : 170 * A.land, m = 1;
    if (p.surf === 'water' && inCur(L, p.x)) { m *= 1.55; if (!S.curHint) { S.curHint = 1; toast('A fast current! Swim in the bright streams to speed across, like the Cat who swam the river.', 3); } if (Math.random() < .3) puff(p.x - 20, WS + 4, 1, '#d8f2ff', -60); }
    if (p.stunT > 0) m *= .4; else if (p.slowT > 0) m *= .5;
    if (S.coins === 1 && S.o.coins.gold && !p.fin && (S.L.water.length ? inWater(S.L, p.x) : p.x > S.L.fin / 2)) coinPush(2);
    if (p.boostT > 0) m *= 1.3;
    if (p.abT > 0) m *= ({ charge: 1.5, gallop: 1.75, feast: 1.45, dash: 1.5, raft: 1.35, shell: 1.6 }[p.kind] || 1) * (p.kind === 'swim' ? (p.surf === 'water' ? 2.1 : 1.2) : 1);
    if (p.flyT > 0) { base = 170 * A.land; m = Math.max(m, 1.5); }
    if (p.sprT > 0) { const e = LAB.inSail(L, p.x) ? LAB.OAR : EP[S.el]; m *= p.surf === 'water' && e.xw ? e.xw : e.x; if (Math.random() < .5) puff(p.x - 16, p.y - R(4, 30), 1, e.fx[Math.random() < .5 ? 0 : 1], -40); }
    if (p.leap) m *= 1.8;
    if (TELL.T.twist === 'swift') m *= 1.25; m *= LAB.speed(S, p);
    if (L.sky) { m *= WEATHER.speed(S, p); if (p.sprT > 0) p.sprT += dt * WEATHER.slide(S, p); }
    const sea = WILD.within(L.sea, p.x), flow = sea && WILD.flowAt(L, p.x, p.y); if (sea) { if (p.leap && p.vy > -60) p.leap = false; m *= flow ? 1.55 : p.ground ? .9 : 1; if (flow && !S.flowTip) { S.flowTip = 1; toast('A warm current! Stay in it to ride along.', 2.4); } }
    if (p.deck) m *= p.deck.kind === 'train' ? 1.4 : 1.3; // the high path is quicker, and a train is quickest of all
    if (L.tall || L.ice.length || L.decks.length) {
      if (p.ground && p.surf === 'land') p.foot = footing(L, p.x);
      if (p.flyT <= 0 && p.surf === 'land') m *= p.foot || 1; // in the air you keep the speed you left the ground with, so hopping up a hill is no faster than running
      if (S.blow > 0 && !p.ground && p.flyT <= 0) m *= .4;
      if (onIce(L, p.x)) { const want = base * m; p.glide = p.glide === undefined ? want : p.glide + (want - p.glide) * Math.min(1, dt * 1.5); m = p.glide / base; if (p.ground && !RM() && Math.random() < .25) puff(p.x - 14, p.y, 1, '#ffffff', -40); } // on ice the speed changes slowly: a sprint glides on, and so does a stumble
      else p.glide = undefined;
      if (p.ground) p.runT = (p.runT || 0) + dt;
      else if (p.wasG && p.runT < .22 && onIce(L, p.x) && p.glide) { p.glide *= .8; if (!S.slipTip) { S.slipTip = 1; toast('Slippery! Take a few steps before you jump again.', 2.6); } } // no grip yet
      if (p.swoopT > 0) { p.swoopT -= dt; if (p.ground) m *= 1.45; }
    }
    if (L.busy) hillsMove(dt, L, p);
    if (L.slides.length) avalanche(dt, L, p, A);
    const up0 = hillAt(L, p.x), px0 = p.x, left = !p.ground && p.wasG; p.wasG = p.ground;
    p.vx = base * m; p.x += base * m * dt; if (!p.ground && p.flyT <= 0 && L.tall) { if (left) { p.vy -= slopeAt(L, p.x) * p.vx; p.fromTop = L.hills.some((q, i) => { p.topN = i; const t = q.x0 + (q.x1 - q.x0) * q.c; return p.x > t - 80 && p.x < t + 35; });
      if (p.swoopT > 0 && p.runT < .35) p.swoopT = 0; } /* hopping straight off again wastes the speed */ p.y += hillAt(L, p.x) - up0; p.airT = (p.airT || 0) + dt; } // in the air the ground rises or falls away below
    const lg = L.ledges.length && p.flyT <= 0 ? L.ledges.find(q => px0 < q.x && p.x >= q.x) : null;
    if (lg && (p.ground || p.y > GY + 7)) { // too low: you bump the edge and scramble up
      p.y = GY; p.vy = 0; p.ground = true; p.sink = lg.d; p.steps = 0; const easy = A11Y.get('gentle') || (p.abT > 0 && p.kind === 'shell');
      if (!easy) { p.stunT = .8; AUDIO.fx('bump'); puff(p.x + 8, GY - 4, 6, '#bfae98'); if (!S.ledgeTip) { S.ledgeTip = 1; toast('Jump just before each ledge, at the gold arrow!', 2.6); } }
    }
    else if (lg) { // a clean step up, jumped from close by, gives a burst of speed
      if (lg.x - p.fromX < 70) { p.steps = (p.steps || 0) + 1; p.swoopT = .55 + .15 * Math.min(4, p.steps); AUDIO.fx('coin'); puff(p.x, GY, 5, '#ffe9a0', -90); if (p.steps > 1) say(p, p.steps + ' in a row!', 1); } else p.steps = 0;
    }
    if (p.sink > 0) p.sink = Math.max(0, p.sink - dt * 150);
    p.avg = (p.avg || base) + (base * m - (p.avg || base)) * Math.min(1, dt / 4); // smoothed real speed, for fate
    // vertical
    if (p.flyT > 0) { p.y += (GY - 90 - p.y) * Math.min(1, dt * 4); p.vy = 0; p.ground = false; }
    else {
      if (p.ground) { p.from = GY - p.y; p.fromX = p.x; } // where this jump began
      const prevY = p.y; p.vy += G * LAB.g() * (flow ? 0 : sea ? .3 : TELL.T.twist === 'low' ? .55 : 1) * dt; if (sea && p.vy > 150) p.vy = 150; if (flow) p.vy += (flow.y + 22 - p.y) * 2.4 * dt - p.vy * Math.min(1, dt * 1.6); p.y += p.vy * dt; if (sea && p.y < 92) { p.y = 92; p.vy = Math.max(0, p.vy); }
      if (L.decks.length && !p.ground && p.vy < 0 && !p.leap && !p.bounce && !(p.from > 40)) { const q = L.decks.find(q => q.h > 60 && p.x > q.x0 - 6 && p.x < q.x1 + 6); if (q && p.y < GY - q.h + 26) p.under = true; } // a jump from the low path goes its full height, passing in front of the high path, and comes down on the low one again
      const pl = inWater(L, p.x) ? platAt(L, p.x) : null; let f;
      if (pl && prevY <= pl.top + 3) f = pl.top; else f = floorAt({ x: p.x, y: Math.min(prevY, p.y), raftT: p.raftT, under: p.under });
      if (f === GY && p.y > GY && p.y - GY < 45 && prevY >= GY - 2) { p.y = GY; } // climbing out of the river
      if (p.y >= f) {
        if (!p.ground && p.vy > 200) puff(p.x, f, 4, f >= SWIM ? '#cfe8f5' : '#e8d8c0');
        if (!p.ground && f === SWIM && p.vy > 200) AUDIO.fx('splash');
        const dk = f < GY && L.decks.length ? deckAt(L, p.x, f) : null; if (dk && !p.deck && dk.h > 60 && !S.deckTip) { S.deckTip = 1; toast('You are on the high path! It is quicker, but mind the gaps.', 2.6); } if (!p.ground && dk && dk.h > 60 && p.deck && p.deck !== dk) { if (p.deck.x1 - p.fromX < 38) { p.steps = (p.steps || 0) + 1; p.swoopT = .55 + .15 * Math.min(4, p.steps); AUDIO.fx('coin'); puff(p.x, f, 5, '#ffe9a0', -90); if (p.steps > 1) say(p, p.steps + ' in a row!', 1); } else p.steps = 0; } /* a leap from the very edge gives a burst of speed */ p.deck = dk && dk.h > 60 ? dk : null;
        if (L.ice.length || L.tall) { if (!p.ground) p.runT = 0; p.wasG = true; }
        if (!p.ground && L.tall) { // landing on the way down turns the fall into speed
          if (p.fromTop && p.airT > .3 && f === GY && slopeAt(L, p.x) < -.1) { S.swoops = (S.swoops || 0) + 1; p.row = p.topN === p.lastTop + 1 ? p.row + 1 : 1; p.lastTop = p.topN; p.swoopT = 1 + .3 * Math.min(3, p.row); if (p.row > 1) say(p, p.row + ' in a row!', 1.2); AUDIO.fx('coin'); puff(p.x - 10, GY, 8, '#ffe9a0', -110); if (S.swoops === 1) toast('Whee! You jumped from the top and landed on the way down: a burst of speed!', 2.4); }
          p.airT = 0; p.fromTop = false; p.runT = 0;
        }
        p.y = f; p.vy = 0; p.ground = true; p.from = GY - f; p.fromX = p.x; /* so a jump in the very moment of landing counts from here */ p.jumps = 0; p.leap = p.bounce = p.under = false;
        p.surf = (f === SWIM || f === WS - 2) ? (f === WS - 2 ? 'raft' : 'water') : 'land';
        if (p.surf === 'raft') p.surf = 'land';
        if (f === GY) p.safe = p.x;
      } else p.ground = false;
      if (p.y > 395 && inGap(L, p.x)) {
        const g = L.gaps.find(g => p.x > g.x0 - 10 && p.x < g.x1 + 10) || L.gaps.find(g => g.x0 > p.safe - 5 && g.x0 < p.safe + 200);
        p.falls = (p.lastGap === g ? (p.falls || 0) : 0) + 1; p.lastGap = g;
        const across = g && (p.falls >= 2 || g.fell || A11Y.get('gentle'));
        p.gust = { t: 0, dur: 1.5, x0: p.x, y0: p.y, x1: across ? g.x1 + 34 : Math.min(p.safe, g ? g.x0 - 24 : p.safe) };
        AUDIO.fx('splash'); toast(across ? 'Whoosh! The wind carries you all the way across!' : 'Whoosh! A gust of wind lifts you back up. Jump at the very edge!', 2.4);
      }
    }
    // obstacles
    const ep = p.sprT > 0 ? S.el : '';
    if (p.flyT <= 0 && !A11Y.get('gentle')) for (const o of L.obs) {
      if (o.hit || (o.kind === 'chaser' && !o.go) || p.x + 10 < o.x || p.x - 10 > o.x + o.w) continue;
      const base = GY - (o.up || 0); if (p.y > base + 8 || (p.ground && p.y < base - 8)) continue; // it is on the other path
      // a chaser is not there until it rolls
      if (p.abT > 0 && p.kind === 'shell') { if (!o.hit && o.h > 0) puff(o.x + o.w / 2, GY - 6, 5, '#d9b48a'); o.hit = true; continue; } // the Snail rolls over it in its shell
      if (ep === 'Metal' && o.h > 0 && p.y > base - o.h + 3) { o.hit = true; o.smashed = true; AUDIO.fx('bump'); puff(o.x + o.w / 2, GY - o.h / 2, 12, '#c9c0d4', -160); continue; }
      if (o.kind === 'bolt') { if (p.ground && o.t > .95) { o.hit = true; S.bumps++; p.stunT = .8; AUDIO.fx('bump'); puff(p.x, GY - 20, 10, '#ffe67a', -160); say(p, 'Bzzzt!', 1.1); } continue; }
      if ((ep === 'Water' || ep === 'Earth') && o.h === 0) { o.hit = true; continue; }
      if (o.h > 0 && p.y > base - o.h + 3 && p.surf === 'land') { o.hit = true; S.bumps++; p.stunT = .6; if (o.kind === 'jelly') { p.vy = 40; say(p, 'Boing!', 1); } p.x -= 8; AUDIO.fx('bump'); puff(p.x + 10, GY - 10, 6, '#bfae98'); }
      if (o.kind === 'whirl' && p.ground && p.surf === 'water' && S.o.id !== 'ox' && S.o.id !== 'buffalo') { o.hit = true; S.bumps++; p.slowT = 1.1; toast('A whirlpool spins you around!', 1.5); }
      if ((o.kind === 'eddy' || o.kind === 'puddle' || o.kind === 'drift' || o.kind === 'sand' || o.kind === 'thin' || o.kind === 'loose' || o.kind === 'mud') && p.ground) { o.hit = true; S.bumps++; p.slowT = .8; if (o.kind === 'thin' || o.kind === 'loose') AUDIO.fx('bump'); puff(p.x, GY, 6, { drift: '#ffffff', thin: '#d8f4ff', sand: '#e8c488' }[o.kind] || '#8a6a4a'); }
    }
    for (const s of L.springs) if (!s.hit && !s.steam && p.ground && p.x > s.x && p.x < s.x + s.w) { s.hit = true; p.vy = s.ramp ? -(560 + .3 * p.vx) : -720; p.bounce = true; p.ground = false; p.boostT = 1; p.jumps = 1; AUDIO.fx('jump'); if (s.ramp) { say(p, 'Wheee!', 1.2); puff(p.x, GY, 10, '#e4f8ff', -160); } }
    checkItems(p);
    if ((TELL.T.course || TELL.T.id) === 'buddha' && !p.fin) for (const r of S.rivals) { // the gathering: everyone you pass gets a cheer and a lift
      if (r.out || r.asleep || r.fin || r.mode === 'ride') continue;
      const ahead = r.x > p.x; if (r.wasAhead && !ahead && !r.helped && p.x - r.x < 60) { r.helped = true; r.boostT = 2.6; S.helped = (S.helped || 0) + 1; say(r, ['Thank you, friend!', 'Let\u2019s go together!', 'You\u2019re kind!'][S.helped % 3], 1.8); for (let i = 0; i < 8; i++) S.parts.push({ x: r.x + R(-14, 14), y: r.y - R(20, 50), vx: R(-40, 40), vy: R(-90, -20), life: R(.7, 1.3), col: ['#ff9ac0', '#ffd6e6', '#ffe08a'][i % 3], r: R(2, 3.5) }); if (S.helped === 1) toast('At the gathering, everyone comes together: each animal you pass gets a cheer and a burst of speed.', 3.2); }
      r.wasAhead = ahead;
    }
    if (S.trial == null && !p.fin) for (const r of S.rivals) banter(r, p);
    if (TELL.T.chase && !S.team && !p.fin && S.rivals[0]) { const rr = S.rivals[0]; if (rr.x - p.x < 110 && S.t > (rr.dodgeAt || 0)) { rr.dodgeAt = S.t + 6; rr.boostT = 1.3; say(rr, 'Can\u2019t catch me!', 1.3); } } // the Rat scampers off when the Cat gets close
    if (TELL.T.chase && !S.team && !p.fin) { const rr = S.rivals[0]; if (rr && !rr.fin && p.x >= rr.x - 22) { S.caught = true; p.fin = S.raceT; rr.fin = S.raceT + .1; say(rr, 'Eek! You caught me!', 3); toast('You caught the Rat!', 2.4); AUDIO.fx('finish'); } }
    if (p.x >= L.fin && !p.fin) { p.fin = S.raceT; AUDIO.fx('finish'); if (!S.two) ui.say && ui.say('You crossed the finish line!'); for (let i = 0; i < 40; i++) S.parts.push({ x: p.x + R(-80, 80), y: GY - 150, vx: R(-120, 120), vy: R(-200, 50), life: R(1, 2), col: ['#e0262e', '#ffcc3a', '#ff7a3a'][i % 3], r: R(2, 4) }); }
  }
  // Hills that do something: rocks that roll down towards you, and sand that blows across the dunes.
  function hillsMove(dt, L, p) {
    if (!S.hillTip && L.hills.some(q => p.x > q.x0 && p.x < q.x0 + 60)) { S.hillTip = 1; toast('Jump at the gold arrow and land on the way down to go faster.', 3); }
    if (S.two && p === S.two.p) return; // once a frame is enough
    for (const o of L.obs) if (o.kind === 'roller' && !o.smashed && o.x > o.stop && (o.go || o.x - p.x < 430)) { o.go = true; o.x -= ((o.v || 30) + 190 * Math.max(0, slopeAt(L, o.x))) * dt; o.turn = (o.turn || 0) - dt * 7; }
    for (const o of L.obs) if (o.kind === 'chaser' && !o.smashed) {
      if (!o.go) { if (p.x > o.top + 40) { o.go = true; o.x = p.x - 390; AUDIO.fx('rumble'); if (!S.chaseTip) { S.chaseTip = 1; toast(o.snow ? 'A snowball is rolling after you! Jump when it reaches you.' : 'A boulder is rolling after you! Jump when it reaches you.', 3); } } continue; }
      o.x += (Math.max(150, p.vx || 170) + (o.x < p.x ? 200 : 260)) * dt; o.turn = (o.turn || 0) + dt * 11;
      if (o.x > o.end && o.x > p.x + 30) { o.hit = o.smashed = true; if (o.x < p.x + W) puff(o.x, GY - 8, 12, o.snow ? '#ffffff' : '#c8643c', -150); } // it breaks up at the foot of the hill
    }
    const rg = L.regs[regAt(L, p.x)], open = rg.mech === 'dunes' && p.x > rg.x0 + 500 && p.x < rg.x1 - 260;
    if (!open) { S.blow = 0; S.blowIn = 1.5; return; }
    if (S.blow > 0) { S.blow -= dt; if (S.blow <= 0) S.blowIn = 1.6; return; }
    S.blowIn = (S.blowIn ?? 1.5) - dt; const far = p.x + (p.vx || 170) * 1.5, busy = x => x > p.x - 60 && x < far; // it never blows when there is something to jump, or at the top of a dune
    if (S.blowIn <= 0 && !L.obs.some(o => !o.hit && busy(o.x)) && !L.hills.some(q => busy(q.x0 + (q.x1 - q.x0) * q.c))) { S.blow = 1.4; AUDIO.fx('wind'); if (!S.blowTip) { S.blowTip = 1; toast('The sand is blowing! Stay on the ground: jumping into the wind slows you down.', 3); } }
  }
  // Snow that comes down behind you on the long slide. It is a little quicker than a steady runner, so good jumps keep you ahead and stumbles let it catch up.
  function avalanche(dt, L, p, A) {
    const two = S.two && p === S.two.p, sl = L.slides.find(q => p.x > q.x0 + 30 && p.x < q.x1 + 260);
    if (!two) {
      if (!sl) { if (S.avX) S.avX = 0; }
      else if (!S.avX) { S.avX = p.x - 250; AUDIO.fx('rumble'); toast('Avalanche! Keep running, and jump the rocks, to stay ahead of the snow.', 3); }
      else { const v = 170 * A.land * (TELL.T.twist === 'swift' ? 1.25 : 1); S.avX = p.x > sl.x1 - 20 ? S.avX + Math.max(0, sl.x1 - 60 - S.avX) * Math.min(1, dt * .9) : Math.max(p.x - 340, S.avX + v * footing(L, Math.max(S.avX + 40, sl.x0 + 20)) * 1.18 * dt); }
    }
    if (p.snowT > 0) p.snowT -= dt;
    if (S.avX && sl && p.x < sl.x1 - 20 && p.flyT <= 0 && !(p.snowT > 0) && S.avX > p.x - 34 && !A11Y.get('gentle')) {
      p.snowT = 1.5; p.stunT = .8; if (!two) S.avX -= 330; S.tumbles = (S.tumbles || 0) + 1; AUDIO.fx('bump'); puff(p.x, GY - 16, 16, '#ffffff', -170); toast('Tumbled by the snow! Up you get.', 1.8);
    }
  }
  function checkItems(p) {
    const mine = S.two && p === S.two.p ? S.two : S, tall = p.ride || p.flyT > 0 ? 95 : 34; // riding or flying, you cannot choose your height, so you pick up everything you pass
    for (const it of S.L.items) {
      if (it.got || Math.abs(it.x - p.x) > 26 || Math.abs(it.y - (p.y - 22)) > tall) continue;
      it.got = true; if (it.kind === 'cracker') { NIAN.pick(S, WILDAPI); puff(it.x, it.y, 8, '#ff5a3a'); continue; } if (it.kind === 'glow') { S.glowT = 7; AUDIO.fx('card'); puff(it.x, it.y, 10, '#8cffdc'); if (!S.glowTip) { S.glowTip = 1; toast('A lantern! Now you can see much further.', 2.4); } continue; } if (it.twin) { it.twin.got = true; if (Math.abs(it.twin.y - it.y) > 50) puff(it.twin.x, it.twin.y, 4, '#ffcc3a'); }
      if (it.kind === 'cheer') { p.spr = 1; AUDIO.fx('cheer'); puff(it.x, it.y, 10, '#ffcc3a'); { const CH = cheerOf(); toast(CH[0] + ' ' + CH[1] + ' The crowd cheers you on. Sprint is ready!', 2.4); } continue; }
      mine.got++; // each player's gifts and cards are their own
      if (it.kind === 'env') { mine.env++; p.boostT = Math.max(p.boostT, 1.2); p.cd = Math.max(0, p.cd - 1); p.spr = Math.min(1, p.spr + .2); AUDIO.fx('coin'); puff(it.x, it.y, 6, '#ffcc3a'); }
      else { mine.cards.push(it.region); AUDIO.fx('card'); toast('Treasure card found: ' + REGIONS.find(r => r.id === it.region).name + '!', 2.6); }
    }
  }
  // What is in a rival's way. It jumps in time, but now and then it misses, and then it bumps and slows down like you do.
  // Only a special ability keeps an animal safe from a kind of obstacle: the Dragon and Garuda fly over everything, the Snail rolls over solid things
  // in its shell, and whirlpools do not turn the Ox and the Water Buffalo, or a raft.
  const MISS = { easy: .3, normal: .2, hard: .13, legend: .13 }, HOPH = 64;
  const safe = (r, o) => FLY(r.id) || (r.a.ab === 'shell' && o.h > 0) || (o.kind === 'whirl' && ['ox', 'buffalo', 'goat', 'monkey', 'rooster'].includes(r.id));
  const inHop = r => r.hop && S.t < r.hop.t + r.hop.T;
  const hopY = r => { if (!inHop(r)) return 0; const u = (S.t - r.hop.t) / r.hop.T; return 4 * r.hop.h * u * (1 - u); };
  function foes(r, v, L) { // v: how fast it runs now
    const sea = WILD.within(L.sea, r.x); if (r.x > L.fin - 40) return;
    if (r.over && r.trip <= .1) { const o = r.over; r.over = null; r.trip = 0; r.hop = { t: S.t, T: Math.max(.5, 2 * Math.max(10, o.x + o.w / 2 - r.x) / Math.max(60, v)), h: HOPH }; } // up again, and over it
    for (const o of L.obs) {
      if (o.smashed || (o.kind === 'chaser' && !o.go) || Math.abs(o.x - r.x) > 420) continue;
      const mid = o.x + o.w / 2, half = o.w / 2 + 12, seen = r.seen || (r.seen = new Map()), k = seen.get(o); if (k === 'done') continue;
      if (safe(r, o)) { seen.set(o, 'done'); continue; }
      if (!sea && Math.abs((o.up || 0) - (o.kind === 'load' ? 0 : deckOf(r, L))) > 26) continue; // it is on the other path, or hangs high above
      const ov = o.go && !o.hit ? (o.kind === 'roller' ? -(o.v || 30) : o.kind === 'chaser' ? Math.max(150, S.p.vx || 170) + 220 : 0) : 0, rel = v - ov, near = (mid - r.x) / (rel || 1); // seconds until they meet
      if (!k) { // decide once, when it comes close
        if (near < 0 || near > .75) { if (near < 0 && Math.abs(mid - r.x) > half && !ov) seen.set(o, 'done'); continue; }
        if (S.t - (r.hopAt ?? -9) < .8) { seen.set(o, 'done'); continue; } // a short cut takes it right over
        seen.set(o, Math.random() < (MISS[S.mode] ?? .2) ? 'miss' : 'jump'); continue;
      }
      const T = Math.min(1.05, Math.max(.58, (2 * half + 10) / Math.max(60, Math.abs(rel)) * 1.35));
      if (k === 'jump') { if (near <= T / 2) { if (!inHop(r)) r.hop = { t: S.t, T, h: Math.max(HOPH, (o.h || 0) + 34) }; seen.set(o, 'done'); } continue; }
      if (Math.abs(mid - r.x) < half && !inHop(r) && (o.kind !== 'bolt' || o.t > .95)) { // it ran right into it
        seen.set(o, 'done'); const hard = o.h > 0 || o.kind === 'bolt'; r.trip = hard ? .75 : .95; r.tripV = hard ? .06 : .45; r.over = hard && o.kind !== 'bolt' ? o : null; r.trips = (r.trips || 0) + 1;
        if (Math.abs(r.x - S.p.x) < W) puff(r.x + 8, r.y - 8, 6, hard ? '#bfae98' : '#8a6a4a'); if (Math.random() < .5) chat(r, ['Oof!', 'Ouch!', 'Whoops!', 'Oh no!'][Math.random() * 4 | 0]);
      }
    }
    if (r.trip > 0) return r.tripV; return 1;
  }
  function updateRival(r, dt, L) {
    if (r.fin) { r.x += 60 * dt; return; }
    if (r.sayT > 0) r.sayT -= dt;
    if (r.fight > 0) r.fight -= dt;
    const host = r.host === 'player' ? S.p : r.host;
    if (r.mode === 'beside' && host && (host.fin || host.x > L.fin - 220)) r.mode = 'dash'; // its host is about to finish: never wait beside it for ever
    if (r.mode === 'beside' && host) { r.x = host.x - 26; r.y = host.y; if (inWater(L, r.x + 30)) { r.mode = 'ride'; say(r, 'Thank you, ' + byId(host.id || S.o.id).name + '!'); } r.y = rivalY(r, L); return; }
    if (r.asleep) { r.y = rivalY(r, L); return; }
    if (r.mode === 'ride' && host) { r.x = host.x - 2; r.y = host.y - PLUSH.back(host === S.p ? S.o.id : host.id); if (host.x > L.fin - 220 || host.fin) { r.mode = 'dash'; say(r, TELL.T.gate === 'sun' ? 'I see the sun!' : 'Wheee! First!'); if (host === S.p) toast('The ' + byId('rat').name + ' leaps off your head and races ahead!'); } return; }
    if (r.mode === 'hoof' && host) { r.x = host.x + 10; r.y = host === S.p ? S.p.y : host.y; if (host.x > L.fin - 160 || host.fin) { r.mode = 'dash'; say(r, 'Surprise!'); if (host === S.p) { S.p.stunT = 1; toast('A Snake shoots out from your hoof! You jump back in fright.'); } else { host.pause = 1; say(host, 'Eek! A snake!'); } } return; }
    if (r.pause > 0) { r.pause -= dt; r.y = rivalY(r, L); return; }
    for (const m of r.ms) if (!m.done && r.x >= m.x) { m.done = true; r.pause = m.dur; say(r, m.say, Math.max(2.4, m.dur)); if (m.forever) { r.asleep = true; r.nap = !m.stand; r.stand = !!m.stand; return; } if (r.id === 'cat') r.nap = true; }
    if (r.nap && r.pause <= 0 && !r.asleep) r.nap = false;
    const v = r.mode === 'dash' ? 380 : S.mode === 'legend' ? fateSpeed(r, L) : (inWater(L, r.x) && !FLY(r.id) ? 110 * r.a.water * (inCur(L, r.x) ? 1.3 : 1) : 170 * r.a.land) * r.k * (1 + .05 * Math.sin(S.t * .9 + r.seed));
    if (TELL.T.twist === 'sleepy' && r.mode !== 'dash') { if (!r.napAt) r.napAt = S.t + R(5, 12); if (S.t > r.napAt) { r.napAt = S.t + R(8, 14); r.pause = 1.6; say(r, 'Zzz...', 1.6); } }
    if (r.boostT > 0) r.boostT -= dt;
    const own = S.mode === 'hard' && r.mode === 'free' ? styled(r, dt, L) : 1;
    const foot = (L.tall || L.ice.length) && S.mode !== 'legend' && !FLY(r.id) ? footing(L, r.x) : 1;
    const pace = v * LAB.rival(S, r) * own * foot * (TELL.T.twist === 'swift' ? 1.25 : 1) * (r.boostT > 0 ? 1.35 : 1) * (S.mode === 'legend' ? 1 : 1.02); // a little quicker, to make up for the stumbles
    if (r.trip > 0) r.trip -= dt; r.x += pace * (r.mode === 'dash' ? 1 : foes(r, pace, L) ?? 1) * dt; r.y = rivalY(r, L);
    if (r.x >= L.fin) r.fin = S.raceT;
  }
  // In a Tough race every rival runs in its own style, and answers what you do:
  //   steady: never slows;  burst: sprints, then has to rest;  trick: leaps ahead through a short cut;  hunt: speeds up when it is close behind you;
  //   guard: fights back when you pass it;  herd: quicker in company;  snack: stops for a bite, then has more energy.
  const STYLES = { steady: ['ox', 'buffalo', 'elephant', 'camel', 'snail'], burst: ['rabbit', 'horse', 'leopard', 'deer', 'cat', 'vcat', 'tcat'], trick: ['monkey', 'rat', 'snake'], hunt: ['tiger', 'dog', 'boar'],
    guard: ['dragon', 'naga', 'garuda', 'rooster', 'hen', 'bird'], herd: ['goat', 'sheep'], snack: ['pig'] }, STYLE = Object.fromEntries(Object.entries(STYLES).flatMap(([k, v]) => v.map(id => [id, k])));
  const chat = (r, txt) => { if (S.t - (S.talkAt || -9) > 3 && !(r.sayT > 0) && Math.abs(r.x - S.p.x) < 420) { S.talkAt = S.t; say(r, txt, 1.4); } };
  function styled(r, dt, L) {
    const p = S.p, gap = p.fin ? -9 : r.x - p.x, st = STYLE[r.id] || 'steady', now = S.t; r.turnAt = r.turnAt || now + R(2.5, 6);
    let m = p.fin ? 1 : gap < -380 ? 1.08 : gap > 520 ? .92 : 1; // nobody runs right away, and nobody is left right behind
    if (now < (r.fastEnd || 0)) m *= r.fast; else if (now < (r.restEnd || 0)) m *= .84;
    const go = (fast, secs, rest, next) => { r.fast = fast; r.fastEnd = now + secs; r.restEnd = r.fastEnd + rest; r.turnAt = r.restEnd + next; if (Math.abs(gap) < W) puff(r.x - 14, r.y - 10, 6, '#fff6e0', -60); };
    const due = now > r.turnAt, clear = !inWater(L, r.x + 40) && !L.gaps.some(g => g.x1 > r.x - 40 && g.x0 < r.x + 340);
    if (st === 'steady') return m * 1.03;
    if (st === 'burst') { if (due) { go(1.38, 2.2, 1.7, R(1.5, 3.5)); chat(r, 'Zoom!'); } else if (now > (r.fastEnd || 1e9) && now < r.restEnd && !r.puffed) { r.puffed = r.restEnd; chat(r, 'Huff, puff...'); } if (r.puffed && now > r.puffed) r.puffed = 0; }
    if (st === 'trick' && due && clear) { go(1.75, .8, 0, R(4.5, 7)); r.hopAt = now; chat(r, 'Short cut!'); }
    if (st === 'hunt' && due && gap < -10 && gap > -280) { go(1.24, 2.6, 1.2, R(1, 2.5)); chat(r, 'I am right behind you!'); }
    if (st === 'guard') { if (r.wasFront && gap < -8 && now > (r.guardAt || 0)) { r.guardAt = now + 7; go(1.3, 2.2, .6, 0); chat(r, 'Not so fast!'); } r.wasFront = gap > 8; }
    if (st === 'herd') m *= 1 + Math.min(.12, .04 * S.rivals.filter(q => q !== r && !q.fin && Math.abs(q.x - r.x) < 110).length);
    if (st === 'snack' && due) { r.pause = .5; go(1.32, 2.6, 0, R(3, 5)); chat(r, 'Snack time! Now I can fly!'); }
    return m;
  }
  // In Legendary, each rival keeps its slot in the legend order relative to you. A rival just ahead
  // defends its place; you get past with well-timed powers and sprints, and the more items you collect
  // the weaker fate's hold becomes. A rival just behind shadows you and slips past if you stumble.
  function fateSpeed(r, L) {
    const p = S.p, pn = (inWater(L, r.x) && !FLY(r.id)) ? 110 * S.A.water : 170 * S.A.land * (L.tall || L.ice.length ? footing(L, r.x) : 1);
    if (p.fin) return pn * 1.1;
    const iP = S.order.indexOf('you'), iR = S.order.indexOf(r.id), want = (iP - iR) * 40, g = r.x - p.x;
    let v = pn * (1 + Math.max(-.4, Math.min(.4, (want - g) / 300)));
    const d = S.defy * S.defy, cur = p.vx || pn; // fate weakens slowly at first, then quickly once you have most of the items
    const hold = Math.max((p.avg || pn) * (1.3 - .45 * d), cur * (1.06 - .4 * d));
    if (!r.lapseAt) r.lapseAt = S.t + R(6, 11);
    if (S.t > r.lapseAt) { r.lapseEnd = S.t + 2 + 1.5 * d; r.lapseAt = S.t + R(7, 12) * (1 - .45 * d); if (want > 0 && g > -14 && g < 260) say(r, ['Huff, puff...', 'Phew!', 'Need a breath...'][Math.random() * 3 | 0], 1.2); }
    const lapse = S.t < (r.lapseEnd || 0); // a moment of tiredness: your chance to slip past
    if (lapse && want > 0 && g > -14 && g < 260) v = Math.min(v, pn * (.72 - .15 * d));
    else if (want > 0 && g > -14 && g < 260) v = Math.max(v, hold);
    if (r.fight > 0 && g < 0 && g > -160 && !lapse) v = Math.max(v, hold * .97); // just passed: it fights to get its place back
    if (want < 0 && g < 14 && g > -100) v = Math.min(v, pn * .97);
    if (p.pause > 0 && want < 0 && g > -220) v = Math.min(v, pn * .25);
    if (p.gust && want < 0 && g > -300) v = Math.min(v, pn * .35); // the kind wind that lifts you after a fall holds the others back too // story pauses (like the Dragon's rain) are fate too
    return v * (1 + .03 * Math.sin(S.t * .9 + r.seed));
  }
  // Keep the fate order in step with who has actually passed whom.
  function updateFate() {
    const p = S.p; S.defy = Math.min(1, S.got / Math.max(1, S.nItems) * .85 + Math.min(5, S.good) * .03);
    if (p.gust || p.stunT > 0) S.lastFall = S.t; // a fall or a bump: passes made now don't change fate
    for (const r of S.rivals) {
      if (r.mode === 'ride' || r.mode === 'hoof' || r.fin || p.fin) continue;
      const side = r.x > p.x + 4 ? 1 : r.x < p.x - 4 ? -1 : r.side; if (side === r.side) continue; r.side = side; // only an actual pass counts
      const iP = S.order.indexOf('you'), iR = S.order.indexOf(r.id);
      if (side > 0 && iR > iP && S.t - (S.lastFall ?? -9) < 2.5) continue; // it slipped by while you were down: fate gives you a chance to catch up
      if (side > 0 && iR > iP) { S.order.splice(iP, 1); S.order.splice(S.order.indexOf(r.id) + 1, 0, 'you'); }
      if (side < 0 && iR < iP) r.fight = S.t < (r.lapseEnd || 0) + .6 ? 0 : 3; // a pass made while it was tired sticks
      if (side < 0 && iR < iP) { S.order.splice(iP, 1); S.order.splice(S.order.indexOf(r.id), 0, 'you'); }
    }
  }
  const deckOf = (r, L) => L.decks.length && r.seed > 3 ? deckLift(L, r.x) : 0; // about half of them take the high path
  function rivalY(r, L) { const h = hopY(r); return h ? Math.min(flatY(r, L), GY + 6) - h : flatY(r, L); }
  function flatY(r, L) {
    if (LAB.inSail(L, r.x)) return LAB.rivalY(r);
    if (WILD.within(L.sea, r.x)) return GY - 52 - 44 * Math.sin(S.t * .9 + r.seed * 3);
    if (S.t - (r.hopAt ?? -9) < .8 && !inWater(L, r.x)) return GY - Math.max(deckOf(r, L), ledgeHop(L, r.x)) - 62 * Math.sin((S.t - r.hopAt) / .8 * Math.PI);
    if (FLY(r.id)) return GY - 34 + Math.sin(S.t * 2 + r.seed) * 6;
    if (inWater(L, r.x)) return ['goat', 'monkey', 'rooster'].includes(r.id) ? WS - 2 : SWIM;
    const g = L.gaps.find(g => r.x > g.x0 - 30 && r.x < g.x1 + 30);
    if (g) return GY - 46 * Math.sin(Math.PI * (r.x - g.x0 + 30) / (g.x1 - g.x0 + 60));
    const h = deckOf(r, L); if (h) return GY - h;
    return L.ledges.length ? GY - ledgeHop(L, r.x) : GY;
  }
  // Kazakh and Mongolian tellings: the race is won by whoever sees the sun first. On the last stage the sun
  // rises on a timer, a little before the fastest animal could reach the top. When the first ray lands, everyone
  // still racing is placed by how far up the ridge they are, and how high: jumping, or riding on a taller
  // animal's back (as the Mouse rides the Camel), lifts you into the light.
  function firstLight(L, p) {
    const live = S.rivals.filter(r => !r.out && !r.asleep), P2 = S.two && S.two.p, us = [p, P2].filter(q => q && !q.fin); // both players race for the light
    if (!S.light) {
      const lead = Math.max(...us.map(q => q.x), ...live.map(r => r.x));
      S.light = { t: S.raceT + Math.max(9, (L.fin - 60 - lead) / 185) };
      toast('The race ends at first light! Whoever is highest when the first ray of sun lands sees it first. Climb, and jump just as it lands!', 3.6);
    }
    if (S.light.done || S.raceT < S.light.t) return;
    S.light.done = true; S.lightT = 1.8;
    const score = (x, y) => x + Math.max(0, GY - y) * 3;
    const ents = [...us.map(q => ({ me: q, s: score(q.x, q.y) })), ...live.filter(r => !r.fin).map(r => ({ r, s: score(r.x, r.y) }))].sort((a, b) => b.s - a.s);
    ents.forEach((e, i) => { const t = S.raceT + i * .05; (e.me || e.r).fin = t; });
    const top = ents[0], early = [...live, p, P2].some(r => r && r.fin && r.fin < S.raceT - .01);
    toast(early ? 'First light! The sun rises over the ridge.' : top.me && !P2 ? 'First light! You see the sun first!' : 'First light! The ' + (top.me === p ? S.A : top.me ? S.two.A : top.r.a).name + ' sees the sun first!', 3);
    AUDIO.fx('finish'); for (let i = 0; i < 50; i++) S.parts.push({ x: p.x + R(-300, 300), y: GY - R(80, 220), vx: R(-60, 60), vy: R(-120, 20), life: R(1, 2), col: ['#ffe08a', '#ffcc3a', '#fff6c8'][i % 3], r: R(2, 4) });
  }
  function finish() {
    S.done = true;
    const all = [{ id: S.o.id, t: S.p.fin, you: true }, ...(S.two ? [{ id: S.two.o.id, t: S.two.p.fin, p2: true }] : []), ...S.rivals.filter(r => !r.asleep && !r.out).map(r => ({ id: r.id, t: r.fin }))].sort((a, b) => a.t - b.t);
    S.rivals.filter(r => r.asleep || r.out).forEach(r => all.push({ id: r.id, t: 0, asleep: true }));
    const place = all.findIndex(e => e.you) + 1, place2 = all.findIndex(e => e.p2) + 1;
    const R0 = S, res = { id: S.o.id, place, all, flags: S.flags, cards: S.cards, env: S.env, time: S.p.fin, mode: S.mode, fate: S.fate, acts: S.acts || 0, bumps: S.bumps, hops: S.hops, scared: !!S.scared, allItems: S.got >= S.nItems, caught: !!S.caught, p2: S.two ? { id: S.two.o.id, place: place2, time: S.two.p.fin, got: S.two.got, cards: S.two.cards } : null, helped: S.helped || 0, trail: S.trail || [], got: S.got, nItems: S.nItems, tied: !!(TELL.T.ties && TELL.T.ties(S.o.id)), team: S.team, trial: S.trial, stageId: S.trial != null ? S.L.regs[0].id : null };
    setTimeout(() => { if (S === R0) ui.end(res); }, 1400); // skip if the race was left in the meantime
  }

  // ---- drawing
  // A race from right to left is the same race seen in a mirror: only the drawing is turned over, so times and ghosts stay fair.
  // Writing is turned back again, about its own middle, so every sign and name still reads the right way.
  const readable = name => function (txt, x, y, ...max) {
    if (!turned) return CanvasRenderingContext2D.prototype[name].call(this, txt, x, y, ...max);
    const w = this.textAlign === 'center' ? 0 : this.measureText(txt).width / 2;
    this.save(); this.translate(x + w, y); this.scale(-1, 1); CanvasRenderingContext2D.prototype[name].call(this, txt, -w, 0, ...max); this.restore();
  };
  let turned = false;
  function draw() {
    turned = S.flip; if (turned && !Object.hasOwn(c, 'fillText')) { c.fillText = readable('fillText'); c.strokeText = readable('strokeText'); }
    try { drawRace(); } finally { turned = false; }
  }
  function drawRace() {
    const L = S.L, p = S.p, t = S.t;
    c.setTransform((S.flip ? -scale : scale) * dpr, 0, 0, scale * dpr, S.flip ? cv.width : 0, 0);
    const P2c = S.two && S.two.p, camX = Math.max(0, P2c ? (Math.max(p.x, P2c.x) + Math.min(p.x, P2c.x)) / 2 - W * .45 : p.x - W * (S.nian && W < 640 ? .44 : .3)), camY = S.camY || 0;
    const ri = regAt(L, camX + W * .5), reg = L.regs[ri], nx = L.regs[ri + 1], rb = reg.bg, nb = nx ? nx.bg : rb;
    const k = nx ? Math.max(0, Math.min(1, (camX + W * .5 - (reg.x1 - 500)) / 500)) : 0;
    SCENE.sky(c, W, rb, nb, k);
    c.save(); c.globalAlpha = 1; if (camY) c.translate(0, camY * .1); SCENE.far(c, camX, W, rb, t, camY); c.restore(); if (camY > 1 && reg.mech !== 'pillars') SCENE.cloudSea(c, camX, W, camY, t);
    if (k > 0 && nx) { c.save(); c.globalAlpha = k; SCENE.sky(c, W, nb, nb, 0); SCENE.far(c, camX, W, nb, t); c.restore(); }
    WEATHER.backdrop(c, L, camX, W); SEAS.backdrop(c, L, camX, W);
    c.save(); c.translate(-camX, camY);
    const x0 = camX - 40, x1 = camX + W + 40;
    // ground, with holes for water and gaps
    const lastReg = L.regs[L.regs.length - 1];
    for (const r0 of L.regs) {
      const r = r0 === lastReg ? (L.lastDraw || (L.lastDraw = { ...r0, x1: r0.x1 + 2400 })) : r0; // the ground runs on past the finish, so finished animals never walk into empty space
      if (r.x1 < x0 || r.x0 > x1) continue;
      const cuts = [...L.sail, ...L.water, ...L.gaps.map(g => ({ x0: g.x0, x1: g.x1 }))].filter(w => w.x1 > r.x0 && w.x0 < r.x1).sort((a, b) => a.x0 - b.x0);
      let s = Math.max(r.x0, x0);
      if (r.mech === 'hills' || r.mech === 'dunes' || r.mech === 'ice') { SCENE.hills(c, r.bg, s, Math.min(r.x1, x1), x => hillAt(L, x), L.ice.find(q => q.x0 < r.x1 && q.x1 > r.x0)); continue; }
      if (r.mech === 'pillars') { WILD.pillars(c, L, r, x0, x1, x => hillAt(L, x), 412 - camY, t); continue; }
      if (r.mech === 'mountain') { SCENE.mountain(c, r.bg, s, Math.min(r.x1, x1), x => hillAt(L, x), L.ledges, L.rise, L.walls, 412 - camY, t); continue; }
      for (const w of cuts) { if (w.x0 > s) SCENE.ground(c, r.bg, s, Math.min(w.x0, x1), r.mech === 'peaks'); s = Math.max(s, w.x1); }
      if (s < Math.min(r.x1, x1)) SCENE.ground(c, r.bg, s, Math.min(r.x1, x1), r.mech === 'peaks');
      SCENE.near(c, r.bg, Math.max(r.x0, x0), Math.min(r.x1, x1), t, r.x0 * .001, x => inGap(L, x) || inWater(L, x) || LAB.inSail(L, x));
      for (const w of cuts) { if (w.x0 > x0 && w.x0 < x1) SCENE.edge(c, w.x0); if (w.x1 > x0 && w.x1 < x1) SCENE.edge(c, w.x1); }
      for (const q of L.hills) if (!q.arch && q.x0 >= r.x0 && q.x0 < r.x1 && q.x1 > x0 && q.x0 < x1) SCENE.hills(c, r.bg, Math.max(q.x0, x0), Math.min(q.x1, x1), x => hillAt(L, x)); // hills on ground that is flat everywhere else
    }
    // clouds in the Huangshan gaps
    for (const g of L.gaps) if (!g.fell && g.x1 > x0 && g.x0 < x1) {
      c.fillStyle = 'rgba(61,33,24,.38)';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(g.x0 + i * (g.x1 - g.x0) / 3, 360 + Math.sin(t + i) * 4, 27.4, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.94)';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(g.x0 + i * (g.x1 - g.x0) / 3, 360 + Math.sin(t + i) * 4, 25.8, 0, 7); c.fill(); }
    }
    // water
    for (const w of L.water) {
      if (w.x1 < x0 || w.x0 > x1) continue;
      const gr = c.createLinearGradient(0, WS - 4, 0, 400); gr.addColorStop(0, '#62b6da'); gr.addColorStop(.45, '#3688b4'); gr.addColorStop(1, '#184e74');
      c.fillStyle = gr; c.fillRect(w.x0, WS - 4, w.x1 - w.x0, 120);
      c.fillStyle = 'rgba(220,248,255,.55)'; c.fillRect(w.x0, WS - 4, w.x1 - w.x0, 4);
      for (const q of L.cur) { if ((q.tide && !L.flood) || q.x1 < x0 || q.x0 > x1 || q.x0 < w.x0 || q.x1 > w.x1) continue; c.save(); c.beginPath(); c.rect(q.x0, WS - 2, q.x1 - q.x0, 40); c.clip(); c.fillStyle = 'rgba(190,236,255,.34)'; c.fillRect(q.x0, WS - 2, q.x1 - q.x0, 34); c.strokeStyle = 'rgba(255,255,255,.78)'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let k = 0, off = (t * 140) % 60; k < (q.x1 - q.x0) / 60 + 2; k++) { const sx = q.x0 + k * 60 + off - 60, sy = WS + 8 + (k % 3) * 8; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 22, sy); c.lineTo(sx + 16, sy - 4); c.stroke(); } c.restore(); }
      c.fillStyle = '#7d6a52'; c.beginPath(); c.moveTo(w.x0 - 2, GY); c.lineTo(w.x0 + 24, 400); c.lineTo(w.x0 - 2, 400); c.fill(); c.beginPath(); c.moveTo(w.x1 + 2, GY); c.lineTo(w.x1 - 24, 400); c.lineTo(w.x1 + 2, 400); c.fill();
      c.strokeStyle = SCENE.INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(w.x0, GY - 2); c.lineTo(w.x0 + 24, 400); c.moveTo(w.x1, GY - 2); c.lineTo(w.x1 - 24, 400); c.stroke();
    }
    LAB.back(c, L, x0, x1, t); SEAS.back(c, S, L, x0, x1, t, x => hillAt(L, x)); WEATHER.ground(c, S, L, x0, x1, x => hillAt(L, x));
    for (const q of L.plats) { if (q.x + q.w < x0 || q.x > x1) continue; const bob = q.kind === 'log' || q.kind === 'boat' ? Math.sin(t * 2 + q.x) * 1.5 : 0; if (q.kind === 'bumboat') { SCENE.bumboat(c, q, t, bob); continue; } if (q.kind === 'boat' || q.kind === 'bank') { WILD.plat(c, q, t, bob); continue; }
      c.strokeStyle = SCENE.INK; c.lineWidth = 2.5;
      if (q.kind === 'stone') {
        const sg = c.createLinearGradient(0, q.top, 0, q.top + 40); sg.addColorStop(0, '#beb8ae'); sg.addColorStop(1, '#847e74');
        c.fillStyle = sg; c.beginPath(); c.roundRect(q.x, q.top, q.w, 40, 12); c.fill(); c.stroke();
        c.fillStyle = '#e4ded2'; c.beginPath(); c.roundRect(q.x + 5, q.top + 3, q.w - 10, 6, 3); c.fill();
        c.fillStyle = 'rgba(110,168,84,.65)'; c.beginPath(); c.roundRect(q.x + 8, q.top + 1, Math.min(18, q.w * .35), 3.5, 2); c.fill();
      } else {
        const lg = c.createLinearGradient(0, q.top + bob, 0, q.top + 16 + bob); lg.addColorStop(0, '#a6703e'); lg.addColorStop(1, '#6e4622');
        c.fillStyle = lg; c.beginPath(); c.roundRect(q.x, q.top + bob, q.w, 16, 8); c.fill(); c.stroke();
        c.fillStyle = '#c89258'; c.fillRect(q.x + 8, q.top + 3.5 + bob, q.w - 16, 3);
        c.fillStyle = '#e8c084'; c.beginPath(); c.ellipse(q.x + q.w - 4, q.top + 8 + bob, 5, 7, 0, 0, 7); c.fill(); c.stroke();
      } }
    for (const r of L.regs) if (r.gate && r.x0 > 0 && r.x0 > x0 - 140 && r.x0 < x1 + 120) SCENE.timeGate(c, r.x0 + 40, RM() ? 0 : t); // through the gate, into an older city
    for (const q of L.hills) if (q.arch && q.x1 > x0 - 20 && q.x0 < x1 + 20) SCENE.woodBridge(c, q.x0, q.x1, x => bumpAt(L, x));
    for (const q of L.decks) if (q.x1 > x0 - 20 && q.x0 < x1 + 20) { c.save(); c.translate(0, -riseAt(L, q.x0 + 1)); SCENE.deck(c, q, GY - q.h, GY, t); c.restore(); }
    if (L.flows.length) WILD.flows(c, L, x0, x1, t);
    for (const q of L.ledges) if (q.x > x0 && q.x < x1) goldArrow(q.x - 34, GY - riseAt(L, q.x - 2) - 34, t); // jump here
    for (const q of L.decks) if (q.h < 60 && q.kind !== 'float' && q.kind !== 'lift' && q.x0 > x0 && q.x0 < x1) goldArrow(q.x0 - 22, GY - riseAt(L, q.x0) - 40, t); // the way up to the high path
    for (const q of L.hills) { const top = q.x0 + (q.x1 - q.x0) * q.c - 20; if (top < x0 - 20 || top > x1 + 20) continue; // where to jump
      const y = GY - hillAt(L, top) - 8 + (RM() ? 0 : Math.sin(t * 6 + top) * 3); c.lineJoin = 'round'; c.lineCap = 'round';
      for (const [col, lw] of [[SCENE.INK, 8], ['#ffd23a', 4.5]]) { c.strokeStyle = col; c.lineWidth = lw; for (const k of [0, 11]) { c.beginPath(); c.moveTo(top - 10, y - k); c.lineTo(top, y - 9 - k); c.lineTo(top + 10, y - k); c.stroke(); } } }
    if (S.el === 'Earth' && p.sprT > 0) for (const g of L.gaps) if (g.x1 > x0 && g.x0 < x1) { c.fillStyle = '#a8835a'; c.strokeStyle = SCENE.INK; c.lineWidth = 2; for (let x = g.x0 - 4; x < g.x1; x += 22) { c.beginPath(); c.roundRect(x, GY - 2, 24, 14, 5); c.fill(); c.stroke(); } }
    const hilly = L.busy, marks = () => { for (const o of L.obs) { const d = o.x - p.x; if (!o.hit && !(o.kind === 'load' && o.up > 40) && o.kind !== 'chaser' && d > -12 && d < 760 && o.x < x1) { const mx = o.x + o.w / 2, my = (o.kind === 'whirl' ? WS : GY - o.h - (o.up || 0)) - 26 - hillAt(L, mx); signs.push({ x: mx, y: my }); warn(mx, my, t); } } }, signs = [];
    const dim = L.dark.length || WEATHER.veiled(L.sky); 
    for (const s of L.springs) { if (s.x < x0 - 60 || s.x > x1) continue; onHill(L, s.x + 23, () => { if (s.steam) { const d = s.x + s.w / 2 - p.x, near = d > -40 && d < 420; if (s.light) { SCENE.lightRing(c, s, t, near, S.t - (s.usedAt ?? -9) < .9); if (near) goldArrow(s.x + s.w / 2, GY - 40, t); return; } WILD.vent(c, s, t, near, S.t - (s.usedAt ?? -9) < .9); if (near) goldArrow(s.x + s.w / 2, GY - 40, t); return; } // a ramp on a slope stands on the snow
      if (s.ramp) { // a ramp of packed snow and ice
        c.lineJoin = 'round'; c.fillStyle = '#bfe8fa'; c.strokeStyle = SCENE.INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s.x - 14, GY); c.quadraticCurveTo(s.x + 26, GY - 2, s.x + s.w, GY - 30); c.lineTo(s.x + s.w + 7, GY); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x - 4, GY - 3); c.quadraticCurveTo(s.x + 26, GY - 5, s.x + s.w - 4, GY - 27); c.stroke();
        const b = RM() ? 0 : Math.sin(t * 6 + s.x) * 3; for (const [col, lw] of [[SCENE.INK, 7], ['#ffd23a', 4]]) { c.strokeStyle = col; c.lineWidth = lw; for (const k of [0, 11]) { c.beginPath(); c.moveTo(s.x + 34 + k, GY - 46 - k + b); c.lineTo(s.x + 48 + k, GY - 48 - k + b); c.lineTo(s.x + 48 + k, GY - 34 - k + b); c.stroke(); } }
        return; }
      if (s.awning) { SCENE.awning(c, s, GY, s.hit ? 0 : RM() ? 1 : t); goldArrow(s.x + s.w / 2, GY - 58, t); return; }
      const up = s.hit ? 1 : 0;
      c.lineCap = 'round'; c.beginPath(); c.moveTo(s.x - 10, GY); c.quadraticCurveTo(s.x + 30, GY - (up ? 60 : 20), s.x + 60, GY - (up ? 70 : 34));
      c.strokeStyle = SCENE.INK; c.lineWidth = 10; c.stroke(); c.strokeStyle = up ? '#8fc06a' : '#5fae3a'; c.lineWidth = 6; c.stroke();
      c.fillStyle = '#7fd04e'; c.strokeStyle = SCENE.INK; c.lineWidth = 2.2; c.beginPath(); c.ellipse(s.x + 62, GY - (up ? 72 : 36), 14, 5, -.4, 0, 7); c.fill(); c.stroke();
      if (!up) { const b = Math.sin(t * 6 + s.x) * 3; c.strokeStyle = '#f2b822'; c.lineWidth = 3.5; c.lineJoin = 'round'; for (const k of [0, 10]) { c.beginPath(); c.moveTo(s.x + 18, GY - 40 - k + b); c.lineTo(s.x + 26, GY - 48 - k + b); c.lineTo(s.x + 34, GY - 40 - k + b); c.stroke(); } } }); }
    for (const it of L.items) { if (it.got || it.x < x0 || it.x > x1) continue; c.save(); c.translate(0, -hillAt(L, it.x)); drawItem(it, t); c.restore(); }
    gates(c, L, t, x0, x1);
    // animals
    const runners = S.rivals.filter(r => r.x > x0 - 60 && r.x < x1 + 60);
    for (const r of runners) {
      if (r.mode === 'ride' || r.mode === 'hoof') continue;
      const inw = inWater(L, r.x) && r.y > WS - 3 && !FLY(r.id);
      drawRunner(r.id, r.x, r.y, r.pause <= 0 && !r.fin && !r.asleep, inw && r.y !== WS - 2, r.id, r, .92, (r.nap || r.asleep) && !r.stand ? { sleep: 1 } : inHop(r) ? { air: true, vy: (S.t - r.hop.t) / r.hop.T < .5 ? -300 : 200 } : undefined);
    }
    if (S.nian) NIAN.draw(c, S, x => hillAt(L, x), camX, t);
    const G = OPTS.ghostOn && OPTS.ghost; // your best run, as a faint ghost
    if (G && G.p.length > 4) {
      const k = (S.raceT || 0) * 10, i = Math.min(G.p.length / 2 - 2, Math.floor(k)), f = Math.min(1, k - i);
      const gx = G.p[i * 2] + (G.p[i * 2 + 2] - G.p[i * 2]) * f, gy = G.p[i * 2 + 1] + (G.p[i * 2 + 3] - G.p[i * 2 + 1]) * f, gh = hillAt(L, gx);
      if (gx > x0 - 60 && gx < x1 + 60) { c.save(); c.translate(0, -gh); c.globalAlpha = .34; PLUSH.draw(c, S.o.id, gx, gy, S.t * .97, { key: 'ghost', run: gy >= GY - 1 && S.raceT < G.t, air: gy < GY - 1 }); c.globalAlpha = .7; c.fillStyle = '#3a2a4a'; c.font = '600 12px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('Your best', gx, gy - 74); c.restore(); }
    }
    const ps = { run: p.ground && p.pause <= 0 && p.sleepT <= 0 && !p.fin || p.ride, air: !p.ground && !p.ride, vy: p.vy };
    ps.el = S.el; ps.look = OPTS.look; drawRunner(S.o.id, p.x, p.y, ps.run, inWater(L, p.x) && p.surf === 'water', S.o.id, p, 1, ps);
    if (S.two) { const q = S.two.p, qs = { run: q.ground && q.pause <= 0 && !q.fin || q.ride, air: !q.ground && !q.ride, vy: q.vy, el: S.two.el }; drawRunner(S.two.o.id, q.x, q.y, qs.run, inWater(L, q.x) && q.surf === 'water', S.two.o.id, q, 1, qs); }
    for (const r of runners) if (r.mode === 'ride' || r.mode === 'hoof') drawRunner(r.id, r.x, r.y, false, false, r.id, r, .95, { run: r.mode === 'hoof' });
    // always in front of the pack, with its sign, so nothing you have to jump is hidden
    for (const o of L.obs) { if (o.x + o.w < x0 || o.x > x1 || o.smashed) continue; c.save(); if (o.up) c.translate(0, -o.up); onHill(L, o.x + o.w / 2, () => drawObs(o, t)); c.restore(); }
    if (hilly) {
      for (const o of L.obs) if (o.kind === 'chaser' && o.go && !o.hit && o.x < p.x) { const mx = Math.max(o.x + o.w / 2, camX + 20); warn(mx, GY - o.h - 26 - hillAt(L, mx), t); } } // in front of the pack, so nothing coming at you is hidden
    if (S.avX) SCENE.avalanche(c, S.avX, x0, x => GY - hillAt(L, x), RM() ? 0 : t);
    // water front, covering what is under the surface
    for (const w of L.water) { if (w.x1 < x0 || w.x0 > x1) continue; c.fillStyle = 'rgba(40,110,150,.72)'; c.fillRect(w.x0, WS + 4, w.x1 - w.x0, 100);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let x = Math.max(w.x0, x0 - (x0 % 60)); x < Math.min(w.x1, x1); x += 60) { const y = WS + 2 + Math.sin(t * 2 + x) * 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 3, x + 24, y); c.stroke(); } }
    LAB.front(c, L, x0, x1, t); SEAS.front(c, S, L, x0, x1, t, x => hillAt(L, x));
    for (const q of S.parts) { c.fillStyle = q.col; c.globalAlpha = Math.min(1, q.life * 2); c.beginPath(); c.arc(q.x, q.y - hillAt(L, q.x), q.r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    if (reg.mech === 'wall' || reg.mech === 'ice' || camY > 300) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 40; i++) { const sx = camX + ((SCENE.hash(i) * W + t * 20 * (1 + i % 3)) % W), sy = (SCENE.hash(i + 50) * 400 + t * 40 * (1 + i % 2)) % 400; c.beginPath(); c.arc(sx, sy - camY, 1.5 + i % 2, 0, 7); c.fill(); } }
    if (S.blow > 0) { // sand on the wind, blowing against the runners
      const a = Math.min(1, S.blow / .4, (1.4 - S.blow) / .3); c.save(); c.globalAlpha = Math.max(0, a); c.fillStyle = 'rgba(236,190,120,.28)'; c.fillRect(camX, 0, W, 400); c.lineCap = 'round';
      for (let i = 0, n = RM() ? 10 : 34; i < n; i++) { const len = 40 + SCENE.hash(i) * 70, sx = camX + W - ((SCENE.hash(i + 9) * W * 1.4 + (RM() ? 0 : t * (420 + 260 * SCENE.hash(i + 4)))) % (W + 140)), sy = 90 + SCENE.hash(i + 30) * 210; c.strokeStyle = i % 3 ? 'rgba(255,244,214,.85)' : 'rgba(150,96,40,.6)'; c.lineWidth = 1.6 + i % 2; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + len / 2, sy - 7, sx + len, sy); c.stroke(); }
      c.restore(); }
    if (WILD.within(L.storm, camX + W * .5)) WILD.rain(c, camX, W, t); if (WILD.within(L.sea, camX + W * .5)) WILD.water(c, camX, W, t);
    WEATHER.over(c, S, L, camX, camY, W, t, { x: p.x, y: p.y - hillAt(L, p.x) });
    if (S.dark > 0) { c.fillStyle = WILD.dark(c, p.x, p.y - hillAt(L, p.x), W, A11Y.get('gentle') ? Math.max(480, S.reach) : S.reach || 250, S.dark); c.fillRect(camX, -camY, W, 400 + camY); }
    if (dim) { for (const it of L.items) if (it.kind === 'glow' && !it.got && it.x > x0 && it.x < x1) drawItem(it, t); marks(); }
    SEAS.over(c, S, L, camX, W, t); LAB.over(c, S, L, camX, W, t);
    // name labels, skipping ones that would overlap; yours always shows
    if (!dim) marks(); // over the water, the sand and the snow
    S.labels = S.labels.filter(l => l.you || signs.every(q => Math.abs(q.x - l.x) > 44 || Math.abs(q.y - l.y) > 24)); // a name never covers a sign
    const shown = S.labels.filter(l => l.you); // players' labels always show (both, in a two-player race)
    for (const l of S.labels.sort((a, b) => a.x - b.x)) if (!l.you && shown.every(o => Math.abs(o.x - l.x) > 56 || Math.abs(o.y - l.y) > 16)) shown.push(l);
    c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)';
    for (const l of shown) { c.font = (l.you ? '700 15px' : '600 13px') + ' Fredoka, sans-serif'; c.strokeText(l.txt, l.x, l.y); c.fillStyle = l.txt === 'P2' ? '#1f5fb3' : l.you ? '#b3001b' : '#3a2a22'; c.fillText(l.txt, l.x, l.y); }
    c.textAlign = 'start'; S.labels = [];
    // speech bubbles
    for (const r of runners) if (r.sayT > 0) bubble(r.x, r.y - 60 - hillAt(L, r.x), r.say);
    if (p.sayT > 0) bubble(p.x, p.y - 66 - hillAt(L, p.x), p.say);
    c.restore(); turned = false;
    hud(L, p);
  }
  function goldArrow(x, y, t) { y += RM() ? 0 : Math.sin(t * 6 + x) * 3; c.lineJoin = 'round'; c.lineCap = 'round'; for (const [col, lw] of [[SCENE.INK, 8], ['#ffd23a', 4.5]]) { c.strokeStyle = col; c.lineWidth = lw; for (const k of [0, 11]) { c.beginPath(); c.moveTo(x - 10, y - k); c.lineTo(x, y - 9 - k); c.lineTo(x + 10, y - k); c.stroke(); } } }
  // Draws something that stands on the ground at x: lifted to the height of the hill there, and tilted with its slope.
  function onHill(L, x, fn) { const h = hillAt(L, x), s = slopeAt(L, x); if (!h && !s) return fn(); c.save(); c.translate(x, GY - h); c.rotate(-Math.atan(s)); c.translate(-x, -GY); fn(); c.restore(); }
  function drawRunner(id, x, y, run, swim, label, who, alpha, st) {
    const up = hillAt(S.L, x) - (who.sink || 0);
    c.save(); if (up) { c.translate(x, y - up); c.rotate(-Math.atan(slopeAt(S.L, x)) * (y >= GY - 1 ? .8 : .35)); c.translate(-x, -y); } c.globalAlpha = alpha;
    if (!swim && y >= GY - 1) { c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(x, GY + 2, 22, 4, 0, 0, 7); c.fill(); }
    if (Math.abs(y - (WS - 2)) < .5 && inWater(S.L, x)) { c.fillStyle = '#9a6a3a'; c.beginPath(); c.roundRect(x - 34, WS - 2, 68, 10, 4); c.fill(); c.fillStyle = '#c08a4a'; for (let i = -30; i < 30; i += 12) c.fillRect(x + i, WS - 2, 8, 3); }
    if ((who === S.p && S.p.sleepT > 0) || (st && st.sleep)) { PLUSH.draw(c, id, x, y, 0, { blink: true }); c.fillStyle = '#3a2a4a'; c.font = '600 16px Fredoka, sans-serif'; c.fillText('z', x + 18, y - 50 - (S.t * 20 % 20)); c.fillText('Z', x + 28, y - 64 - (S.t * 14 % 20)); }
    else PLUSH.draw(c, id, x, y, S.t + (who.seed || 0), { key: who === S.p ? 'p1' : S.two && who === S.two.p ? 'p2' : 'r-' + id, run: run && !LAB.inSail(S.L, x) && !(who === S.p && LAB.still(S, S.p)), swim, air: st && st.air, vy: st && st.vy, el: st && st.el, look: st && st.look, blink: (S.t + (who.seed || 0)) % 3.3 < .12 });
    if (who === S.p && S.p.gust) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y - 26, 30 + i * 8, 10 + i * 3, 0, S.t * 7 + i * 2, S.t * 7 + i * 2 + 3.6); c.stroke(); } }
    if (who === S.p && (S.p.flyT > 0 || S.p.sprT > 0)) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 40 - i * 14, y - 20 + i * 8); c.lineTo(x - 70 - i * 14, y - 20 + i * 8); c.stroke(); } }
    LAB.boat(c, S, who, id, x, y); c.restore();
    S.labels.push({ x: x + 6, y: y - up - (FLY(id) ? 64 : id === 'camel' ? 112 : id === 'ox' || id === 'horse' ? 70 : 54), txt: who === S.p ? (S.two ? 'P1' : 'You') : S.two && who === S.two.p ? 'P2' : (byId(id) || { name: '' }).name, you: who === S.p || (S.two && who === S.two.p) });
  }
  function bubble(x, y, txt) {
    c.font = '600 14px Fredoka, sans-serif'; const w = c.measureText(txt).width + 18;
    c.fillStyle = '#fffaf0'; c.strokeStyle = '#3a2a22'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - w / 2, y - 36, w, 26, 12); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 5, y - 10); c.lineTo(x, y - 2); c.lineTo(x + 5, y - 10); c.fill();
    c.fillStyle = '#3a2a22'; c.textAlign = 'center'; c.fillText(txt, x, y - 18); c.textAlign = 'start';
  }
  // Hazards share one look: saturated colours with a thick dark outline, and a red ! marker as you approach.
  function drawObs(o, t) {
    if (LAB.obs(c, o, t)) return;
    const x = o.x, w = o.w, h = o.h, I = SCENE.INK;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.6; c.strokeStyle = I;
    if (o.kind === 'rock') {
      c.fillStyle = '#756886'; c.beginPath(); c.moveTo(x - 3, GY); c.lineTo(x, GY - h * .7); c.lineTo(x + w * .34, GY - h - 3); c.lineTo(x + w * .78, GY - h); c.lineTo(x + w + 3, GY - h * .45); c.lineTo(x + w + 3, GY); c.closePath(); c.fill();
      c.fillStyle = '#b4a8c4'; c.beginPath(); c.moveTo(x + 2, GY - h * .68); c.lineTo(x + w * .34, GY - h - 1); c.lineTo(x + w * .58, GY - h * .56); c.lineTo(x + w * .2, GY - h * .38); c.closePath(); c.fill();
      c.fillStyle = '#584c68'; c.beginPath(); c.moveTo(x + w * .58, GY - h * .56); c.lineTo(x + w * .78, GY - h + 1); c.lineTo(x + w + 2, GY - h * .45); c.lineTo(x + w + 2, GY - 1); c.lineTo(x + w * .45, GY - 1); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x - 3, GY); c.lineTo(x, GY - h * .7); c.lineTo(x + w * .34, GY - h - 3); c.lineTo(x + w * .78, GY - h); c.lineTo(x + w + 3, GY - h * .45); c.lineTo(x + w + 3, GY); c.closePath(); c.stroke();
    }
    if (o.kind === 'brick' && (TELL.T.id === 'jp' || TELL.T.id === 'kz' || TELL.T.herd)) { // a stack of firewood beside a farmhouse
      for (const [dy, dx] of [[0, 0], [-9, 4], [-18, 8]]) { c.fillStyle = '#9a6a3a'; c.beginPath(); c.roundRect(x - 2 + dx, GY - 9 + dy, w + 4 - dx * 2, 9, 4); c.fill(); c.stroke(); c.fillStyle = '#e2b77a'; c.beginPath(); c.arc(x + 3 + dx, GY - 4.5 + dy, 3, 0, 7); c.fill(); }
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x + w / 2, GY - h - 1, w / 2 - 4, 3.5, 0, Math.PI, 0); c.fill();
    } else if (o.kind === 'brick') {
      for (const [bx, by, bw] of [[x - 2, GY - h * .5, w + 4], [x + 3, GY - h, w - 6]]) { c.fillStyle = '#c0674a'; c.beginPath(); c.roundRect(bx, by, bw, h * .5, 2); c.fill(); c.stroke(); c.strokeStyle = 'rgba(42,23,18,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx + bw / 2, by + 2); c.lineTo(bx + bw / 2, by + h * .5 - 2); c.stroke(); c.strokeStyle = I; c.lineWidth = 2.6; }
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x + w / 2, GY - h, w / 2 - 1, 4, 0, Math.PI, 0); c.fill(); c.stroke();
    }
    if (o.kind === 'stump' && o.tree) {
      c.fillStyle = '#7a5232'; c.beginPath(); c.moveTo(x - 4, GY); c.quadraticCurveTo(x + 1, GY - 6, x + 1, GY - h); c.lineTo(x + w - 1, GY - h); c.quadraticCurveTo(x + w - 1, GY - 6, x + w + 4, GY); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#d9b27c'; c.beginPath(); c.ellipse(x + w / 2, GY - h + 1, w / 2, 4.5, 0, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(90,55,25,.7)'; c.beginPath(); c.ellipse(x + w / 2, GY - h + 1, w / 4, 2.2, 0, 0, 7); c.stroke();
    } else if (o.kind === 'stump') {
      c.fillStyle = '#4f9a32'; c.beginPath(); c.moveTo(x, GY); c.lineTo(x, GY - h); c.lineTo(x + w, GY - h + 4); c.lineTo(x + w, GY); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#d8eeb0'; c.beginPath(); c.ellipse(x + w / 2, GY - h + 2, w / 2, 4, .18, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#2f6a1e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, GY - h * .45); c.lineTo(x + w - 2, GY - h * .45 + 2); c.stroke();
    }
    if (o.kind === 'basket' && (TELL.T.id === 'kz' || TELL.T.herd)) { // a round bale of hay for the herds
      c.fillStyle = '#e2bc5a'; c.beginPath(); c.roundRect(x, GY - h, w, h, 8); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(140,100,30,.6)'; c.lineWidth = 1.2; for (let i = 5; i < w - 2; i += 5) { c.beginPath(); c.moveTo(x + i, GY - h + 3); c.lineTo(x + i + 2, GY - 3); c.stroke(); }
      c.strokeStyle = '#c8102e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, GY - h * .5); c.lineTo(x + w, GY - h * .5); c.stroke();
    } else if (o.kind === 'basket' && TELL.T.id === 'ko') { // an onggi earthenware jar
      c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(x + 6, GY); c.quadraticCurveTo(x - 4, GY - h * .6, x + 6, GY - h); c.lineTo(x + w - 6, GY - h); c.quadraticCurveTo(x + w + 4, GY - h * .6, x + w - 6, GY); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#5a3420'; c.beginPath(); c.ellipse(x + w / 2, GY - h, w / 2 - 4, 4, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,230,200,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 6, GY - h * .55); c.quadraticCurveTo(x + w / 2, GY - h * .45, x + w - 6, GY - h * .55); c.stroke();
    } else if (o.kind === 'basket') { // a round bamboo basket of fruit
      c.fillStyle = '#c99a4a'; c.beginPath(); c.moveTo(x, GY - h); c.lineTo(x + w, GY - h); c.lineTo(x + w - 4, GY); c.lineTo(x + 4, GY); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(90,60,20,.6)'; c.lineWidth = 1.2; for (let i = 6; i < w - 2; i += 6) { c.beginPath(); c.moveTo(x + i, GY - h + 2); c.lineTo(x + i - 1, GY - 2); c.stroke(); }
      c.strokeStyle = I; c.lineWidth = 2.6; for (const [dx, col] of [[8, '#f2a63a'], [15, '#e8413a'], [22, '#9cc94a']]) { c.fillStyle = col; c.beginPath(); c.arc(x + dx, GY - h - 2, 4.5, 0, 7); c.fill(); c.stroke(); }
    }
    if (o.kind === 'drum' && TELL.T.id !== 'cn' && TELL.T.id !== 'vn' && TELL.T.id !== 'ko' && !(TELL.T.gate === 'sun' || ['bo', 'tamu', 'mn'].includes(TELL.T.id))) { // outside the Chinese-style tellings, a fallen log instead of a palace drum
      c.fillStyle = '#8a5a32'; c.beginPath(); c.roundRect(x - 2, GY - h * .8, w + 4, h * .8, h * .4); c.fill(); c.stroke();
      c.fillStyle = '#d9b07a'; c.beginPath(); c.ellipse(x + w, GY - h * .4, h * .28, h * .38, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(90,50,20,.7)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x + w, GY - h * .4, h * .13, h * .18, 0, 0, 7); c.stroke();
      c.strokeStyle = '#6aa83a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, GY - h * .8); c.lineTo(x + 3, GY - h * .8 - 7); c.stroke();
    } else if (o.kind === 'drum' && (TELL.T.gate === 'sun' || ['bo', 'tamu', 'mn'].includes(TELL.T.id))) { // a rounded boulder with a tuft of grass
      c.fillStyle = '#9a8a7a'; c.beginPath(); c.moveTo(x - 2, GY); c.quadraticCurveTo(x - 2, GY - h, x + w * .45, GY - h); c.quadraticCurveTo(x + w + 2, GY - h * .9, x + w + 2, GY); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#bcae9e'; c.beginPath(); c.ellipse(x + w * .35, GY - h * .7, w * .2, h * .15, -.3, 0, 7); c.fill();
      c.strokeStyle = '#8aa83a'; c.lineWidth = 2; for (const dx of [-2, 2, 6]) { c.beginPath(); c.moveTo(x + w + dx, GY); c.lineTo(x + w + dx + 3, GY - 9); c.stroke(); }
    } else if (o.kind === 'drum') {
      c.fillStyle = '#d2141e'; c.beginPath(); c.roundRect(x, GY - h, w, h, 6); c.fill(); c.stroke();
      c.fillStyle = '#f6dca8'; c.beginPath(); c.ellipse(x + w / 2, GY - h, w / 2, 5, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ffcc3a'; for (let i = 5; i < w; i += 7) { c.beginPath(); c.arc(x + i, GY - h + 7, 1.6, 0, 7); c.fill(); c.beginPath(); c.arc(x + i, GY - 5, 1.6, 0, 7); c.fill(); }
    }
    if (o.kind === 'puddle') {
      c.fillStyle = '#6b4a2e'; c.beginPath(); c.ellipse(x + w / 2, GY + 1, w / 2 + 3, 7, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#3f9fd8'; c.beginPath(); c.ellipse(x + w / 2, GY, w / 2 - 4, 4.5, 0, 0, 7); c.fill();
      c.strokeStyle = '#d6f0ff'; c.lineWidth = 1.6; const b = Math.sin(t * 4 + x) * 2; c.beginPath(); c.moveTo(x + w * .25 + b, GY - 1); c.lineTo(x + w * .45 + b, GY - 1); c.moveTo(x + w * .58 - b, GY + 1); c.lineTo(x + w * .72 - b, GY + 1); c.stroke();
    }
    if (o.kind === 'jelly') { WILD.jelly(c, o, t); c.restore(); return; }
    if (o.kind === 'bolt') { WILD.bolt(c, o, t); c.restore(); return; }
    if (o.kind === 'mud') { c.fillStyle = '#7a5a4a'; c.beginPath(); c.ellipse(x + w / 2, GY + 1, w / 2 + 3, 7, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#c89a80'; c.beginPath(); c.ellipse(x + w / 2, GY, w / 2 - 4, 4.5, 0, 0, 7); c.fill(); c.lineWidth = 1.5; for (const k of [.3, .52, .74]) { const q = RM() ? .5 : (t * .8 + k * 3) % 1; c.beginPath(); c.arc(x + w * k, GY - 1, 1.5 + q * 4, Math.PI, 0); c.stroke(); } }
    if (o.look === 'roar') { NIAN.roar(c, o, t); c.restore(); return; }
    if ((o.kind === 'roller' || o.kind === 'chaser') && !(o.look && o.kind === 'roller')) { // a round red rock with bands, or a snowball, turning as it rolls
      if (o.kind === 'chaser' && !o.go) { c.restore(); return; }
      const r = h / 2 + 2, cx = x + w / 2; c.save(); c.translate(cx, GY - r); c.rotate(o.turn || 0); c.fillStyle = o.snow ? '#ffffff' : '#b8452f'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = o.snow ? '#cfe6f6' : '#f2c47c'; c.fillRect(-r, -4, r * 2, 5); c.fillStyle = o.snow ? '#a4c8e4' : '#8a2f22'; c.fillRect(-r, 5, r * 2, 4); c.restore(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.restore();
      if (o.go && o.kind === 'roller' && o.x > o.stop) { c.strokeStyle = 'rgba(255,240,215,.9)'; c.lineWidth = 2; for (const k of [0, 8]) { c.beginPath(); c.moveTo(x + w + 6, GY - 8 - k); c.lineTo(x + w + 18, GY - 8 - k); c.stroke(); } }
    }
    if (o.kind === 'sand') { // a hollow of soft sand
      c.fillStyle = '#b07a3a'; c.beginPath(); c.ellipse(x + w / 2, GY + 1, w / 2 + 3, 7, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#f0cf94'; c.beginPath(); c.ellipse(x + w / 2, GY + 1.5, w / 2 - 5, 4.5, 0, 0, 7); c.fill();
      c.strokeStyle = '#a06a30'; c.lineWidth = 1.5; for (const k of [.28, .5, .72]) { c.beginPath(); c.arc(x + w * k, GY + 4, 5, 3.6, 5.8); c.stroke(); }
    }
    if (o.kind === 'prop' || o.look) { SCENE.prop(c, o.look, x, w, h, RM() ? 0 : t, o.turn || 0); c.restore(); return; }
    if (o.kind === 'loose') { // two creaky boards on the plank walk
      for (const k of [0, 1]) { c.save(); c.translate(x + w * (.25 + k * .5), GY + 1); c.rotate((k ? -.16 : .14) + (RM() ? 0 : Math.sin(t * 5 + x + k) * .04)); c.fillStyle = k ? '#6e4526' : '#7e5230'; c.beginPath(); c.roundRect(-w * .25, -3, w * .5, 7, 2); c.fill(); c.stroke(); c.restore(); }
    }
    if (o.kind === 'thin') { // thin ice: a dark patch with white cracks
      c.fillStyle = '#1f5f8a'; c.beginPath(); c.ellipse(x + w / 2, GY + 1, w / 2 + 3, 7, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x + 6, GY + 1); c.lineTo(x + w * .3, GY - 2); c.lineTo(x + w * .42, GY + 4); c.lineTo(x + w * .62, GY - 1); c.lineTo(x + w * .74, GY + 3); c.lineTo(x + w - 6, GY); c.moveTo(x + w * .3, GY - 2); c.lineTo(x + w * .24, GY + 5); c.moveTo(x + w * .62, GY - 1); c.lineTo(x + w * .56, GY - 5); c.stroke();
    }
    if (o.kind === 'iceblock') { // a block of river ice, sawn for building
      c.fillStyle = '#a8def4'; c.beginPath(); c.roundRect(x, GY - h, w, h, 3); c.fill(); c.stroke();
      c.fillStyle = '#e4f8ff'; c.beginPath(); c.moveTo(x + 1, GY - h); c.lineTo(x + 6, GY - h - 6); c.lineTo(x + w + 5, GY - h - 6); c.lineTo(x + w - 1, GY - h); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#6cb4d8'; c.beginPath(); c.moveTo(x + w, GY - h); c.lineTo(x + w + 6, GY - h - 6); c.lineTo(x + w + 6, GY - 5); c.lineTo(x + w, GY); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, GY - h + 6); c.lineTo(x + 13, GY - h + 15); c.stroke();
    }
    if (o.kind === 'drift') {
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 4, GY); c.quadraticCurveTo(x + w * .2, GY - 20, x + w * .45, GY - 16); c.quadraticCurveTo(x + w * .7, GY - 24, x + w + 4, GY); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#bcd4ee'; c.beginPath(); c.moveTo(x + w * .5, GY - 2); c.quadraticCurveTo(x + w * .75, GY - 16, x + w, GY - 2); c.closePath(); c.fill();
    }
    if (o.kind === 'whirl') {
      c.fillStyle = '#1d4f75'; c.beginPath(); c.ellipse(x + w / 2, WS + 2, w / 2 + 4, 8, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#e6f6ff'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + w / 2, WS + 2, w / 2 - i * 8, 6 - i * 1.6, 0, t * 5 + i, t * 5 + i + 4.2); c.stroke(); }
    }
    c.restore();
  }
  function warn(x, y, t) {
    const b = Math.sin(t * 5 + x) * 2.5; c.save(); c.translate(x, y + b);
    c.fillStyle = '#e0262e'; c.strokeStyle = SCENE.INK; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, -11); c.lineTo(11, 0); c.lineTo(0, 11); c.lineTo(-11, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.font = '700 15px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, 5.5); c.restore();
  }
  function cheerOf() { return ({ cn: ['加油', 'Jiāyóu!'], vn: ['Cố lên', 'Cố lên!'], ko: ['화이팅', 'Hwaiting!'], jp: ['がんばれ', 'Ganbare!'], th: ['สู้ๆ', 'Su su!'], tai: ['สู้ๆ', 'Su su!'] })[TELL.T.id] || ['★', 'Go, go!']; }
  function cardGlyph() { return TELL.T.id === 'cn' || TELL.T.id === 'jp' ? '宝' : '★'; }
  function drawItem(it, t) {
    const y = it.y + Math.sin(t * 3 + it.x) * 4;
    if (it.kind === 'glow') return WILD.glow(c, it, y, t); if (it.kind === 'cracker') return NIAN.cracker(c, it.x, y, t, 1.15);
    if (it.kind === 'cheer') { const g = c.createRadialGradient(it.x, y, 4, it.x, y, 40); g.addColorStop(0, 'rgba(255,220,100,.85)'); g.addColorStop(1, 'rgba(255,220,100,0)'); c.fillStyle = g; c.beginPath(); c.arc(it.x, y, 40, 0, 7); c.fill();
      c.fillStyle = '#d2141e'; c.strokeStyle = SCENE.INK; c.lineWidth = 2.5; c.beginPath(); c.arc(it.x, y, 17, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffcc3a'; c.lineWidth = 2; c.beginPath(); c.arc(it.x, y, 13, 0, 7); c.stroke();
      c.fillStyle = '#ffe08a'; const CH = cheerOf(); c.font = CH[0].length > 3 ? '700 10px Fredoka, sans-serif' : '700 13px "Ma Shan Zheng", Fredoka, serif'; c.textAlign = 'center'; c.fillText(CH[0], it.x, y + 5); c.textAlign = 'start'; return; }
    if (it.kind === 'env' && TELL.T.id === 'jp') { // otoshidama: a small decorated paper envelope tied with a red and white cord
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.fillStyle = '#fff6ee'; c.strokeStyle = '#2a1712'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(-8, -11, 16, 22, 2); c.fill(); c.stroke();
      c.fillStyle = '#f4a0b8'; c.beginPath(); c.arc(-2, 5, 3, 0, 7); c.arc(3, 2, 2.5, 0, 7); c.fill(); c.fillStyle = '#d2141e'; c.fillRect(-8, -4, 16, 3); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'dai') { // a splash of festival water
      c.save(); c.translate(it.x, y); c.strokeStyle = '#2a1712'; c.lineWidth = 1.1; c.fillStyle = '#4ab0e8';
      c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(9, 0, 7, 5); c.arc(0, 5, 7, 0, Math.PI); c.quadraticCurveTo(-9, 0, 0, -12); c.fill(); c.stroke();
      c.fillStyle = '#d8f4ff'; c.beginPath(); c.ellipse(-2.5, 2, 2, 3.5, -.4, 0, 7); c.fill(); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'buddha') { // a lotus flower
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1;
      for (const a of [-1.1, -.55, 0, .55, 1.1]) { c.fillStyle = a ? '#f6b8c8' : '#f4a0b8'; c.beginPath(); c.ellipse(Math.sin(a) * 6, -Math.cos(a) * 3, 3.6, 9, a, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = '#5f9e4a'; c.beginPath(); c.ellipse(0, 8, 11, 3, 0, 0, 7); c.fill(); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'tamu') { // sel roti: a ring of sweet fried rice bread, made for festivals
      c.save(); c.translate(it.x, y); c.rotate(t * .5 + it.x); c.strokeStyle = '#2a1712'; c.lineWidth = 1.1; c.fillStyle = '#c8782a';
      c.beginPath(); c.arc(0, 0, 11, 0, 7); c.arc(0, 0, 5, 0, 7, true); c.fill('evenodd'); c.beginPath(); c.arc(0, 0, 11, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 5, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,220,150,.7)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 8, 3.6, 5); c.stroke(); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'bo') { // khapse: a twisted fried Losar biscuit
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1.2; c.fillStyle = '#d9963e';
      c.beginPath(); c.ellipse(-4, 0, 6, 11, -.35, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(4, 0, 6, 11, .35, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#f2c27a'; c.beginPath(); c.ellipse(0, 0, 2.2, 7, 0, 0, 7); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(-5, -5, 1.3, 0, 7); c.arc(5, 4, 1.3, 0, 7); c.fill(); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'mn') { // a khadag: a blue silk scarf offered at Tsagaan Sar
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1.1; c.fillStyle = TELL.T.id === 'mn' ? '#4a9ae8' : '#fffdf6';
      c.beginPath(); c.moveTo(-9, -12); c.quadraticCurveTo(0, -4, 9, -12); c.lineTo(7, 12); c.lineTo(3, 9); c.lineTo(0, 13); c.lineTo(-3, 9); c.lineTo(-7, 12); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(200,180,140,.8)'; c.beginPath(); c.moveTo(-5, -4); c.lineTo(-4, 8); c.moveTo(5, -4); c.lineTo(4, 8); c.stroke(); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'tai') { // tung: a paper flag like those placed on sand chedis at Lanna new year
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-6, -13); c.lineTo(-6, 14); c.stroke();
      c.fillStyle = '#e0306a'; c.beginPath(); c.moveTo(-6, -12); c.lineTo(7, -12); c.lineTo(7, 8); c.lineTo(.5, 4); c.lineTo(-6, 8); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffd24a'; c.fillRect(-4, -8, 9, 3); c.fillRect(-4, -2, 9, 3); c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'th') { // phuang malai: a garland of jasmine and marigold, given to elders at Songkran
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1.1;
      c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(0, 0, 9, 12, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f2a03a'; c.beginPath(); c.ellipse(0, 0, 4.5, 7, 0, 0, 7); c.fill();
      c.fillStyle = '#e0306a'; c.beginPath(); c.arc(0, 12, 3, 0, 7); c.fill(); c.strokeStyle = '#3a9a4a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 15); c.lineTo(-3, 22); c.moveTo(0, 15); c.lineTo(3, 22); c.stroke();
      c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'kz') { // baursak: golden puffs of fried dough, made for Nauryz and every celebration
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1.2;
      for (const [dx, dy, r] of [[-5, 3, 6], [5, 3, 6], [0, -5, 6.5]]) { c.fillStyle = '#e8a64a'; c.beginPath(); c.roundRect(dx - r, dy - r * .85, r * 2, r * 1.7, r * .7); c.fill(); c.stroke(); c.fillStyle = '#f6d08a'; c.beginPath(); c.ellipse(dx - r * .25, dy - r * .3, r * .45, r * .3, -.4, 0, 7); c.fill(); }
      c.restore(); }
    else if (it.kind === 'env' && TELL.T.id === 'ko') { // bokjumeoni: a silk lucky pouch with a drawstring
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15); c.strokeStyle = '#2a1712'; c.lineWidth = 1.2;
      c.fillStyle = '#e0306a'; c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(-12, 10, 0, 11); c.quadraticCurveTo(12, 10, 6, -6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2a8ad8'; c.fillRect(-7, -9, 14, 4); c.fillStyle = '#ffcc3a'; c.beginPath(); c.arc(0, 3, 3, 0, 7); c.fill(); c.restore(); }
    else if (it.kind === 'env') {
      c.save(); c.translate(it.x, y); c.rotate(Math.sin(t * 2 + it.x) * .15);
      const rg = c.createRadialGradient(0, 0, 2, 0, 0, 20); rg.addColorStop(0, 'rgba(255,216,110,.55)'); rg.addColorStop(1, 'rgba(255,216,110,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill();
      c.fillStyle = '#dc1622'; c.strokeStyle = SCENE.INK; c.lineWidth = 1.6; c.beginPath(); c.roundRect(-8.5, -11.5, 17, 23, 2.5); c.fill(); c.stroke();
      c.fillStyle = '#b00e18'; c.beginPath(); c.moveTo(-8, -11); c.lineTo(0, -3.5); c.lineTo(8, -11); c.closePath(); c.fill();
      c.strokeStyle = '#ffd658'; c.lineWidth = 1; c.strokeRect(-6.2, -9, 12.4, 18);
      c.fillStyle = '#ffcc3a'; c.beginPath(); c.arc(0, -2, 3.8, 0, 7); c.fill();
      c.restore();
    }
    else { const g = c.createRadialGradient(it.x, y, 2, it.x, y, 30); g.addColorStop(0, 'rgba(255,230,120,.9)'); g.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(it.x, y, 30, 0, 7); c.fill();
      c.fillStyle = '#fffaf0'; c.strokeStyle = '#c8102e'; c.lineWidth = 2; c.beginPath(); c.roundRect(it.x - 12, y - 16, 24, 32, 3); c.fill(); c.stroke(); c.fillStyle = '#c8102e'; c.font = '700 14px "Ma Shan Zheng", Fredoka, serif'; c.textAlign = 'center'; c.fillText(cardGlyph(), it.x, y + 5); c.textAlign = 'start'; }
  }
  function gates(c, L, t, x0, x1) {
    const eastGate = ['cn', 'vn', 'ko'].includes(TELL.T.id);
    if (x0 < 200 && !eastGate) { // start: two wooden poles with a banner in the telling's colours (the red gate and lanterns are only for the Chinese-style tellings)
      c.fillStyle = '#8a5a2e'; c.strokeStyle = SCENE.FG_INK; c.lineWidth = 1.9;
      for (const px of [24, 168]) { c.fillRect(px, GY - 140, 8, 140); c.strokeRect(px, GY - 140, 8, 140); c.fillStyle = '#d8a838'; c.beginPath(); c.arc(px + 4, GY - 143, 4.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#8a5a2e'; }
      c.fillStyle = ({ jp: '#c8102e', bo: '#8a1f2a', buddha: '#c96f0e' })[TELL.T.id] || '#176fa0'; c.strokeStyle = SCENE.FG_INK; c.lineWidth = 2.1; c.beginPath(); c.roundRect(30, GY - 128, 140, 34, 4); c.fill(); c.stroke();
      c.strokeStyle = '#ffd24a'; c.lineWidth = 2; for (const ox of [44, 156]) { c.beginPath(); c.arc(ox - 5, GY - 111, 5, -1.6, 1.6, true); c.arc(ox + 5, GY - 111, 5, 1.6, -1.6, true); c.stroke(); } // ram's-horn curls
      c.fillStyle = '#ffe694'; c.font = '700 15px Fredoka, Nunito, sans-serif'; c.textAlign = 'center'; c.fillText(TELL.T.startLabel || 'Start', 100, GY - 106); c.textAlign = 'start';
    } else if (x0 < 200) { // start gate
      c.strokeStyle = SCENE.FG_INK; c.lineWidth = 1.9;
      for (const px of [20, 170]) {
        c.fillStyle = '#b3001b'; c.fillRect(px, GY - 130, 12, 130); c.strokeRect(px, GY - 130, 12, 130);
        c.fillStyle = '#e8b834'; c.fillRect(px - 1.5, GY - 8, 15, 6); c.strokeRect(px - 1.5, GY - 8, 15, 6);
      }
      c.fillStyle = '#8e121c'; c.fillRect(16, GY - 132, 168, 8); c.strokeRect(16, GY - 132, 168, 8);
      SCENE.roof(c, 4, GY - 134, 192, 22, '#eeb21e', null, true);
      c.fillStyle = '#b80d22'; c.strokeStyle = SCENE.FG_INK; c.lineWidth = 3.2; c.beginPath(); c.roundRect(40, GY - 110, 120, 26, 4); c.stroke();
      c.strokeStyle = '#f2c234'; c.lineWidth = 1.8; c.beginPath(); c.roundRect(40, GY - 110, 120, 26, 4); c.fill(); c.stroke();
      c.fillStyle = '#ffe488'; c.font = '700 17px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(TELL.T.startLabel || 'Start  起点', 100, GY - 91); c.textAlign = 'start';
      SCENE.lantern(c, 40, GY - 82, 1, t, true); SCENE.lantern(c, 160, GY - 82, 1, t, true);
    }
    const f = L.fin;
    if (f > x0 - 300 && f < x1 + 300) { // the Jade Emperor's heavenly gate
      if (TELL.T.gate === 'shrine') { SCENE.shrineGate(c, f, t); return; }
      if (TELL.T.gate === 'sun') { SCENE.sunrise(c, f, t); return; }
      if (TELL.T.gate === 'bo') { SCENE.tibGate(c, f, t); return; }
      if (TELL.T.gate === 'tamu') { SCENE.lhosarGate(c, f, t); return; }
      if (TELL.T.gate === 'dai') { SCENE.lhosarGate(c, f, t, TELL.T.gateLabel, true); return; }
      if (TELL.T.gate === 'lotus') { SCENE.lotusGate(c, f, t); return; }
      SCENE.heavenGate(c, f, t, TELL.T.gateLabel || '天宫', TELL.T.latin, TELL.T.gateStyle);
      if (!TELL.T.gateStyle) { c.strokeStyle = '#c8102e'; c.lineWidth = 4; c.beginPath(); c.moveTo(f, GY - 60); c.lineTo(f, GY); c.stroke(); }
    }
  }
  function hud(L, p) {
    c.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    if (S.light && !S.light.done) { // countdown to first light
      const left = Math.max(0, S.light.t - S.raceT), urgent = left < 3.5;
      c.save(); c.textAlign = 'center'; c.fillStyle = urgent ? 'rgba(200,16,46,.85)' : 'rgba(40,20,10,.55)'; c.beginPath(); c.roundRect(W / 2 - 120, 44, 240, 34, 17); c.fill();
      c.fillStyle = '#ffe08a'; c.font = '700 ' + (urgent ? 19 : 17) + 'px Fredoka, sans-serif'; c.fillText('\u2600 First light in ' + left.toFixed(1) + ' s' + (urgent ? ': jump!' : ''), W / 2, 67); c.restore();
    }
    if (S.banner && S.phase === 'race') { // quick stage banner (stage cards off)
      const a = Math.min(1, S.banner.t / .4, (2.6 - S.banner.t) / .3);
      c.save(); c.globalAlpha = Math.max(0, a); c.textAlign = 'center'; c.fillStyle = 'rgba(40,20,10,.6)'; c.beginPath(); c.roundRect(W / 2 - 190, 86, 380, 54, 16); c.fill();
      c.fillStyle = '#ffe08a'; c.font = '600 13px Fredoka, sans-serif'; c.fillText(S.banner.a, W / 2, 106); c.fillStyle = '#fffaf0'; c.font = '700 20px Fredoka, sans-serif'; c.fillText(S.banner.b, W / 2, 130); c.restore();
    }
    if (S.lightT > 0 && !RM()) { c.fillStyle = 'rgba(255,236,170,' + (S.lightT / 1.8 * .55).toFixed(3) + ')'; c.fillRect(0, 0, W, 400); }
    // route strip
    const x0 = 16, w = W - 32, y = 12, total = L.fin; c.save(); if (S.flip) { c.translate(W, 0); c.scale(-1, 1); }
    c.fillStyle = 'rgba(40,20,10,.45)'; c.beginPath(); c.roundRect(x0 - 6, y - 4, w + 12, 26, 13); c.fill();
    const cols = { terraces: '#8fb85a', bamboo: '#4f8a3a', river: '#4f9bc2', peaks: '#a7a3b4', wall: '#e4ecf4', palace: '#e7a923', town: '#f2c94c', ice: '#9fe0f6', hills: '#e88a5c', dunes: '#ecc77c' };
    for (const r of L.regs) { const a = x0 + w * r.x0 / total, b = x0 + w * Math.min(r.x1, total) / total; c.fillStyle = cols[r.mech]; c.fillRect(a, y + 6, b - a - 2, 6); }
    for (const r of S.rivals) { const dx = x0 + w * Math.min(1, r.x / total); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(dx, y + 9, 4, 0, 7); c.fill(); }
    const px = x0 + w * Math.min(1, p.x / total); c.fillStyle = '#d2141e'; c.strokeStyle = '#ffd24a'; c.lineWidth = 2; c.beginPath(); c.arc(px, y + 9, 7, 0, 7); c.fill(); c.stroke(); c.restore();
    // place and time
    if (S.nian) NIAN.hud(c, S, W); else {
    const ahead = S.rivals.filter(r => !r.asleep && !r.out && (r.fin ? (!p.fin || r.fin < p.fin) : r.x > p.x)).length + 1;
    c.font = '700 22px Fredoka, sans-serif'; c.fillStyle = '#fffaf0'; c.strokeStyle = 'rgba(40,20,10,.6)'; c.lineWidth = 4;
    const pl = ord(ahead) + ' of ' + (S.rivals.filter(r => !r.out).length + 1); c.strokeText(pl, 16, 62); c.fillText(pl, 16, 62);
    c.font = '600 15px Fredoka, sans-serif'; const tm = fmt(p.fin || S.raceT || 0) + '   ' + (TELL.T.envName || '红包') + ' ' + (S.env + (S.two ? S.two.env : 0)) + '   ' + cardGlyph() + ' ' + (S.cards.length + (S.two ? S.two.cards.length : 0)) + '/' + L.regs.filter(r => r.mech !== 'built').length;
    c.strokeText(tm, 16, 84); c.fillText(tm, 16, 84); }
    if (S.mode === 'legend') { // fate and how far you've gone in defying it
      const f = S.fate; c.font = '600 14px Fredoka, sans-serif'; c.fillStyle = '#fffaf0'; const tx = 'Legend: ' + ord(f) + (TELL.T.ties && TELL.T.ties(S.o.id) ? ' (tied)' : '') + '   Defy fate';
      c.strokeText(tx, 16, 106); c.fillText(tx, 16, 106); const bx = 16 + c.measureText(tx).width + 8;
      bar(bx + 3, 93, 100, 14, S.defy); }
    if (S.phase === 'count' && S.reg >= 0) { const r = L.regs[S.reg]; c.textAlign = 'center'; c.font = '700 22px Fredoka, sans-serif'; c.fillStyle = '#fffaf0'; c.strokeStyle = 'rgba(40,20,10,.6)'; c.lineWidth = 4; const tt = 'Stage ' + (S.reg + 1) + ': ' + r.name; c.strokeText(tt, W / 2, 130); c.fillText(tt, W / 2, 130); c.textAlign = 'start'; }
    if (S.toastT > 0) { c.globalAlpha = Math.min(1, S.toastT * 2); c.font = '600 16px Fredoka, sans-serif'; const all = c.measureText(S.toast).width, lines = all > W - 60 ? halves(S.toast) : [S.toast], tw = Math.min(W - 40, Math.max(...lines.map(l => c.measureText(l).width)) + 30), up = (lines.length - 1) * 20; c.fillStyle = 'rgba(255,250,240,.95)'; c.beginPath(); c.roundRect(W / 2 - tw / 2, 336 - up, tw, 36 + up, 18); c.fill(); c.fillStyle = '#3a2a22'; c.textAlign = 'center'; lines.forEach((l, i) => c.fillText(l, W / 2, 359 - up + i * 20, W - 60)); c.textAlign = 'start'; c.globalAlpha = 1; }
    if (S.phase === 'count') { const n = Math.ceil(S.count); c.textAlign = 'center'; c.font = '700 96px Fredoka, sans-serif'; c.fillStyle = '#ffd24a'; c.strokeStyle = '#8a0f22'; c.lineWidth = 8; const txt = n > 3 ? '' : String(n); c.strokeText(txt, W / 2, 230); c.fillText(txt, W / 2, 230); c.textAlign = 'start'; }
    if (S.phase === 'race' && S.goT > 0) { c.textAlign = 'center'; c.font = '700 80px Fredoka, sans-serif'; c.fillStyle = '#ffd24a'; c.strokeStyle = '#8a0f22'; c.lineWidth = 8; c.strokeText('Go!', W / 2, 230); c.fillText('Go!', W / 2, 230); c.textAlign = 'start'; }
    if (S.nian) ui.power(NIAN.ready(S) ? 1 : S.nian.bag ? .5 : 0, false); else ui.power(/^(dust|covered|pail)$/.test(LAB.where(S)) ? 1 : S.rule.noPower ? 0 : p.cd > 0 ? Math.max(0, 1 - p.cd / (LAB.where(S) === 'boat' ? 3 : 8)) : 1, !!p.ride);
    if (ui.sprint) ui.sprint(p.spr, p.sprT > 0, leading(p));
  }
  // A meter that reads on any backdrop: solid colours (gold on dark is over 10:1), a light outline and a dark edge.
  function bar(x, y, w, h, v) {
    const box = d => { c.beginPath(); c.roundRect(x - d, y - d, w + d * 2, h + d * 2, h / 2 + d); };
    c.save(); box(3.5); c.fillStyle = '#2a1712'; c.fill(); box(2); c.fillStyle = '#fffaf0'; c.fill(); box(0); c.fillStyle = '#2a1712'; c.fill();
    if (v > 0) { box(0); c.clip(); const fw = Math.max(5, w * Math.min(1, v)); c.fillStyle = '#ffcc3a'; c.fillRect(x, y, fw, h); if (v < 1) { c.fillStyle = '#fffaf0'; c.fillRect(x + fw, y, 2, h); } }
    c.restore();
  }
  const ord = n => (n = Math.floor(+n) || 0) + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function resize() {
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; // hidden: keep the last size
    dpr = Math.min(2, devicePixelRatio || 1);
    scale = r.height / 400; W = r.width / scale;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); // asked for first, so one mistake in a frame can never freeze the race
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (S && !S.paused && !A11Y.open) update(dt * A11Y.speed());
    if (S) draw();
    if (S && S.paused && (S.phase === 'race' || S.phase === 'count') && !S.done) { // show that the race is paused, and how to go on
      c.save(); c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0); c.fillStyle = 'rgba(20,12,8,.45)'; c.fillRect(0, 0, W, 400);
      c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.font = '700 34px Fredoka, sans-serif'; c.fillText('Paused', W / 2, 185);
      c.font = '600 16px Fredoka, sans-serif'; c.fillText('Tap the race or press any key to go on', W / 2, 215); c.restore(); }
  }
  function start(o, hooks) {
    ui = hooks; cv = o.canvas; c = cv.getContext('2d');
    newRace(o); resize(); stageBreak(0);
    ASSETS.warmSprites([...new Set([o.id, ...(o.team || []), ...(o.p2 ? [o.p2.id] : []), ...S.rivals.map(r => r.id)])].map(id => id === 'goat' ? YANG.form : id)); warmStage(0);
    if (!start.bound) { start.bound = 1; const ro = new ResizeObserver(() => cv && resize()); ro.observe(cv); }
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
    AUDIO.play('terraces');
  }
  function stop() { cancelAnimationFrame(raf); S = null; AUDIO.play('menu'); }
  function pause(v) { if (!S) return; const was = S.paused; S.paused = v; if (!S.done && (S.phase === 'race' || S.phase === 'count') && (v || was)) ui.say && ui.say(v ? 'Paused. Tap the race or press any key to go on.' : 'Go!'); }
  const two = fn => (...a) => { if (S && S.two) asTwo(() => fn(...a)); };
  return { start, stop, skyNow, jump, power, sprint, jump2: two(jump), power2: two(power), sprint2: two(sprint), resume, pause, skipTeach, hold: LAB.hold, where: () => S ? LAB.where(S) : '', ord, fmt, opts: OPTS, get state() { return S; }, _update: dt => update(dt) };
})();
