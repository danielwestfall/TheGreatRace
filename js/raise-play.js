// Breakfast, the three games and the three kinds of care. Each one takes a "ui" and calls done(won) once.
// ui: say(html), pads([[label, html, onDown, onUp]]) for the big buttons under the yard, note(html) for the small line above them.
RAISE.play = Y => { // Y: the courtyard
  const { INK, FOODS, CARE, TRICKS, PICS } = RAISE, fx = (k, n) => AUDIO.fx(k, n), wait = s => new Promise(r => setTimeout(r, s * 1000)), { C, fs, path } = PICS, TAU = Math.PI * 2;
  const VOICE = { rat: 1.9, rabbit: 1.7, rooster: 1.6, cat: 1.5, monkey: 1.4, snake: 1.3, dog: 1.15, goat: 1.1, pig: 1, tiger: .85, dragon: .8, horse: .8, ox: .65 }, voice = (a, sad) => fx(sad ? 'aww' : 'voice', VOICE[a.id] * (1 + a.young * .35));
  let live = 0; const clear = () => { live++; Y.over = null; Y.on.down = Y.on.move = () => {}; Y.on.up = () => {}; if (Y.pet) Y.pet.mood = ''; };
  const joy = (a = Y.pet, n = 8) => { a.happy = 2; Y.jump(a, 300); Y.burst('heart', a.x, -Y.tall(a), n); voice(a); };

  async function eat(food, right, ui, done) {
    const p = Y.pet, img = PICS.img('food-' + food, () => PICS.food(food)); let left = 1, fall = 0; clear(); const me = live;
    const bx = -20, sc = 74 / Math.max(img.w, img.h);
    Y.over = { step(dt) { fall = Math.min(1, fall + dt * 2.6); }, back(c) { const y = -(1 - fall) * (1 - fall) * 260, w = img.w * sc, h = img.h * sc; c.save(); c.globalAlpha = .2; c.fillStyle = INK; c.beginPath(); c.ellipse(bx, 14, 44, 8, 0, 0, TAU); c.fill(); c.restore(); c.save(); c.beginPath(); c.rect(bx - 60, 14 + y - h * left, 120, h * left + 4); c.clip(); if (img.complete && left > 0) c.drawImage(img, bx - w / 2, 14 + y - h, w, h); c.restore(); path(c, `M${bx - 46} ${10 + y}h92q-6 14-22 14h-48q-16 0-22-14z`, '#fff', 3.5); } };
    fx('jump'); const side = bx - 44 - Y.tall(p) * .2; await Y.walk(p, side, 170); if (me !== live) return; p.flip = false; p.tx = p.x;
    for (let i = 0; i < 4; i++) { await wait(.34); if (me !== live) return; left -= .25; p.y = -6; fx('munch'); Y.burst('crumb', bx - 14, -14, 5, 60); }
    await wait(.35); if (me !== live) return; clear();
    if (right) { joy(); ui.say('Yum! That is just what I wanted!'); fx('coin'); } else { p.happy = 1; Y.jump(p, 180); voice(p); ui.say(`Mmm, thank you! But I was dreaming of <b>${FOODS[ui.wish].name.toLowerCase()}</b>.`); }
    p.free = true; await wait(1.7); done(right);
  }

  // Feather kick: press when the shuttlecock is in the ring.
  function kick(lv, ui, done) {
    clear(); const p = Y.pet, f = lv ? Y.friend : null, goal = [6, 8, 10][lv]; let n = 0, lost = 0, over = false, cool = 0, S = []; p.free = false; p.mood = 'game'; if (f) f.free = false; const me = live;
    const home = f ? -60 : 0, there = 85, floor = -20, G = 520; Y.walk(p, home, 200); if (f) Y.walk(f, there, 200).then(() => { f.flip = true; });
    const send = (s, from, to, T) => { s.x0 = from; s.x1 = to; s.T = T; s.t = 0; s.y0 = s.t === 0 && s.y !== undefined ? Math.max(-90, s.y) : -150; s.to = to < 40 || !f ? 'me' : 'friend'; };
    const add = d => { const s = { wait: d, y: -210, dead: false }; send(s, home, home + (f ? 0 : 20), 1.5); s.y0 = -260; S.push(s); };
    add(1.1); if (lv === 2) add(2.1);
    const where = s => { const u = s.t / s.T, h = G * s.T * s.T / 8; s.x = s.x0 + (s.x1 - s.x0) * u; s.y = s.y0 + (floor - s.y0) * u - h * 4 * u * (1 - u) * .9; };
    const left = s => s.T - s.t, ready = s => s.to === 'me' && !s.wait && !s.dead && left(s) < [.34, .3, .27][lv] && left(s) > -.16;
    const note = () => ui.note(`<b>${n}</b> of ${goal} kicks <span class="lives">${'●'.repeat(3 - lost)}${'○'.repeat(lost)}</span>`);
    function hit() { if (over || cool > 0) return; const s = S.filter(ready).sort((a, b) => left(a) - left(b))[0]; Y.jump(p, 170); if (!s) { cool = lv ? .42 : .28; return; }
      n++; fx('kick', n % 6); Y.burst('star', s.x, s.y, 5, 70); note(); p.happy = .5; const fast = lv && Math.random() < .45; if (f) send(s, s.x, there - 12, .95 + Math.random() * .25); else { let x = home + (Math.random() - .5) * 170; send(s, s.x, x, 1.35 - Math.min(.25, n * .02) + Math.random() * .2); p.next = x; } if (n >= goal) end(true); }
    function end(won) { if (over) return; over = true; S.forEach(s => { s.dead = true; }); setTimeout(() => { if (me !== live) return; clear(); p.free = true; if (f) f.free = true; if (won) { joy(p, 12); if (f) joy(f, 5); fx('card'); } done(won, `${n} kicks`); }, 700); }
    Y.over = { clear: 1, step(dt) {
      cool -= dt; for (const s of S) { if (s.wait) { s.wait = Math.max(0, s.wait - dt); continue; } if (s.dead) { s.y = Math.min(6, (s.y || 0) + 260 * dt); continue; } s.t += dt; where(s);
        if (s.to === 'friend' && s.t >= s.T) { fx('kick', 3); Y.jump(f, 170); const high = Math.random() < .5; send(s, s.x, home + (Math.random() - .5) * 60, high ? 1.7 : 1.02); }
        else if (s.to === 'me' && left(s) < -.16) { s.dead = true; lost++; fx('bump'); voice(p, 1); Y.burst('dust', s.x, 0, 6, 50); note(); if (lost >= 3) end(false); else setTimeout(() => { if (me === live && !over) { S.splice(S.indexOf(s), 1); add(.7); } }, 700); } }
      const s = S.filter(s => s.to === 'me' && !s.dead).sort((a, b) => left(a) - left(b))[0]; if (s && !over) { p.tx = s.x1 - 14; p.sp = 260; } },
      front(c) { for (const s of S) { if (s.wait) continue; if (!s.dead && s.to === 'me') { const r = ready(s); c.save(); c.globalAlpha = r ? 1 : .55; C(c, s.x1, floor, 25); c.lineWidth = r ? 8 : 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = r ? 5 : 2; c.strokeStyle = r ? '#ffd23a' : '#fff'; c.stroke(); c.restore(); if (r) { C(c, s.x1, floor, 21); c.fillStyle = '#ffd23a55'; c.fill(); } }
        c.save(); c.translate(s.x, Math.max(Y.top + 30, s.y)); c.rotate(s.dead ? 1.6 : Math.sin(s.t * 7) * .22); c.scale(.62, .62); path(c, 'M0 4L-15-44q-4-20 8-20q7 0 7 14q0-14 7-14q12 0 8 20z', '#fff', 4); path(c, 'M-4-8L-9-48M4-8L9-48', null, 3, '#e8323a'); path(c, 'M-12 0h24v13h-24z', '#ffc93a', 4); c.restore(); } } };
    Y.on.down = hit; ui.pads([['Kick', PICS.ui('kick') + '<b>Kick!</b>', hit]]); note();
    kick.bot = () => S.some(s => ready(s) && left(s) < .12) && hit();
  }

  // Hide and seek: follow the basket.
  async function hide(lv, ui, done) {
    clear(); const me = live, p = Y.pet, N = [3, 4, 4][lv], gap = Math.min(96, (Y.W - 108) / (N - 1)), xs = [...Array(N)].map((_, i) => (i - (N - 1) / 2) * gap), B = xs.map((x, i) => ({ x, slot: i, lift: 0, arc: 0 })); let inn = null, pick = null, shown = 0; p.free = false; p.mood = 'game'; if (Y.friend) { Y.friend.free = false; Y.walk(Y.friend, -Y.half() - 80, 200); }
    const z = Math.min(1.2, gap / 80), basket = (c, b, front) => { c.save(); c.translate(b.x, 26 + b.arc * 13); c.scale(z, z); if (front) path(c, 'M-34-44L-27 0H27L34-44Z', '#d99a4a', 4), path(c, 'M-32-30H32M-29-15H29M-14-43V-1M14-43V-1', null, 3, '#9c6426'); c.save(); c.translate(0, -44 - b.lift * 34); c.rotate(b.lift * .25); path(c, 'M-40 0Q0-34 40 0Z', '#e8b060', 4); C(c, 0, -20, 6); fs(c, '#e8323a', 3.4); c.restore(); c.restore(); };
    Y.over = { clear: 1, front(c) { for (const b of [...B].sort((a, b) => a.arc - b.arc)) basket(c, b, 1); if (shown) for (const b of B) { c.save(); C(c, b.x, 26 + 17, 11); fs(c, '#fff', 3); c.font = '600 15px Fredoka,sans-serif'; c.textAlign = 'center'; c.fillStyle = INK; c.fillText(b.slot + 1, b.x, 48.5); c.restore(); } } };
    const tween = (T, f) => new Promise(r => { let t = 0; const o = Y.over, s = o.step; o.step = dt => { if (s) s(dt); t += dt; f(Math.min(1, t / T)); if (t >= T) { o.step = s; r(); } }; }), ease = u => u * u * (3 - 2 * u);
    const choose = i => { if (pick) { const f = pick; pick = null; f(B.find(b => b.slot === i)); } };
    Y.on.down = q => { const b = B.find(b => Math.abs(q.x - b.x) < gap / 2 && q.y > -90); if (b) choose(b.slot); };
    const pads = on => ui.pads(xs.map((_, i) => ['Basket ' + (i + 1), `<b class="num">${i + 1}</b>`, () => choose(i)]), !on); let won = 0;
    for (let r = 0; r < 3; r++) {
      pads(false); ui.note(`Round <b>${r + 1}</b> of 3`); shown = 0; const b = B[Math.random() * N | 0]; p.hidden = false; await Y.walk(p, b.x, 260); if (me !== live) return; await tween(.25, u => { b.lift = u; }); Y.jump(p, 360); fx('jump'); await wait(.55); if (me !== live) return; p.hidden = true; inn = b; fx('pop'); await tween(.25, u => { b.lift = 1 - u; }); if (me !== live) return;
      const swaps = [2, 4, 6][r] + lv, T = Math.max(.4, .78 - r * .12 - lv * .03);
      for (let i = 0; i < swaps; i++) { const o = [...Array(N).keys()].sort(() => Math.random() - .5), pairs = [[o[0], o[1]]]; if (lv === 2 && r) pairs.push([o[2], o[3]]); const M = pairs.flatMap(([a, c]) => { const A = B.find(b => b.slot === a), Z = B.find(b => b.slot === c); return [[A, A.x, xs[c], c, 1], [Z, Z.x, xs[a], a, -1]]; }); fx('rub'); await tween(T, u => { for (const [q, x0, x1, , s] of M) { q.x = x0 + (x1 - x0) * ease(u); q.arc = Math.sin(u * Math.PI) * s; } }); if (me !== live) return; for (const m of M) { m[0].slot = m[3]; m[0].arc = 0; } }
      shown = 1; ui.note('<b>Where am I?</b> Tap a basket.'); pads(true); hide.at = inn.slot; const g = await new Promise(r => { pick = r; }); if (me !== live) return; pads(false); await tween(.2, u => { g.lift = u; }); p.x = p.tx = inn.x;
      if (g === inn) { won++; p.hidden = false; joy(p, 8); ui.note('<b>You found me!</b>'); fx('coin'); await wait(1); } else { fx('aww'); ui.note('Not that one…'); await wait(.5); if (me !== live) return; await tween(.2, u => { inn.lift = u; }); p.hidden = false; Y.jump(p, 330); voice(p); ui.note('<b>Here I am!</b>'); await wait(1); g.lift = 0; }
      if (me !== live) return; inn.lift = 0;
    }
    clear(); p.hidden = false; p.free = true; if (Y.friend) Y.friend.free = true; if (won > 1) { joy(p, 12); fx('card'); } done(won > 1, `found ${won} of 3`);
  }

  // Drum song: listen, then play it back.
  async function drum(lv, ui, done) {
    clear(); const me = live, p = Y.pet, K = ['drum', 'gong', 'cymbal'].slice(0, lv ? 3 : 2), L = [[2, 3, 4], [3, 4, 5], [4, 5, 6]][lv], X = K.length === 2 ? [-62, 62] : [-104, 0, 104], ring = [0, 0, 0]; p.free = false; p.mood = 'game'; let turn = null, won = 0, dots = [], di = -1; if (Y.friend) { Y.friend.free = false; Y.walk(Y.friend, -Y.half() - 80, 200); }
    Y.over = { clear: 1, step(dt) { for (let i = 0; i < 3; i++) ring[i] = Math.max(0, ring[i] - dt * 3); }, front(c) { K.forEach((k, i) => { const im = PICS.img('ui-' + k, () => PICS.ui(k)), z = .85 + ring[i] * .16; if (ring[i]) { C(c, X[i], 26, 48 + (1 - ring[i]) * 18); c.lineWidth = 6 * ring[i]; c.strokeStyle = '#ffd23a'; c.stroke(); } if (im.complete) c.drawImage(im, X[i] - 42 * z, 28 - 48 * z, 84 * z, 86 * z); });
      const w = 24, y = -Y.tall(p) - 34; dots.forEach((d, i) => { C(c, (i - (dots.length - 1) / 2) * w, y, 8.5); fs(c, i <= di ? '#ffd23a' : '#fff', 3); }); } };
    const beat = i => { ring[i] = 1; fx(K[i]); }, pads = on => ui.pads(K.map((k, i) => [k === 'drum' ? 'Drum' : k === 'gong' ? 'Gong' : 'Cymbals', PICS.ui(k) + `<b>${k === 'drum' ? 'Drum' : k === 'gong' ? 'Gong' : 'Cymbals'}</b>`, () => { if (turn) turn(i); }]), !on);
    Y.on.down = q => { const i = X.findIndex(x => Math.abs(q.x - x) < 46); if (i >= 0 && turn && q.y > -40) turn(i); }; await Y.walk(p, 0, 220); let miss = 0;
    for (let r = 0; r < 3;) {
      const song = drum.keep && miss === 1 ? drum.keep : [...Array(L[r])].map(() => Math.random() * K.length | 0); if (new Set(song).size === 1) song[song.length - 1] = (song[0] + 1) % K.length; drum.keep = song; pads(false); dots = song; di = -1; ui.note(`Song <b>${r + 1}</b> of 3. Listen…`); await wait(.7);
      for (let i = 0; i < song.length; i++) { if (me !== live) return; di = i; beat(song[i]); p.flip = X[song[i]] < 0; Y.jump(p, 170); await wait([.62, .54, .48][lv]); } if (me !== live) return; di = -1; pads(true); ui.note(`<b>Your turn!</b> Play it back.`); let ok = true; drum.song = song; drum.pos = 0;
      for (let i = 0; i < song.length && ok; i++) { drum.pos = i; const g = await new Promise(f => { turn = f; }); turn = null; if (me !== live) return; beat(g); ui.press && ui.press(g); if (g === song[i]) { di = i; } else ok = false; await wait(.06); }
      drum.song = null; pads(false); await wait(.35); if (me !== live) return;
      if (ok) { won++; joy(p, 6); ui.note('<b>That’s it!</b>'); miss = 0; r++; await wait(.9); } else if (!miss) { miss = 1; voice(p, 1); ui.note('Nearly! Listen once more.'); await wait(1); } else { miss = 0; r++; ui.note('Let’s try another one.'); await wait(.9); }
      if (me !== live) return;
    }
    clear(); p.free = true; if (Y.friend) Y.friend.free = true; if (won > 1) { joy(p, 12); fx('card'); } done(won > 1, `${won} of 3 songs`);
  }

  // Care. There is no way to lose: it only ends when the animal feels good.
  async function care(kind, ui, done) {
    clear(); const me = live, p = Y.pet; p.mood = 'game'; p.free = false; if (Math.abs(p.x) > 6) await Y.walk(p, 0, 170); if (me !== live) return; p.tx = p.x = 0; p.flip = false; let end = false;
    const bar = v => ui.bar(v), finish = () => { if (end) return; end = true; setTimeout(() => { if (me !== live) return; clear(); Y.muds = []; Y.burrs = []; p.shiver = 0; p.free = true; joy(p, 12); fx('card'); ui.say(CARE[kind].done); setTimeout(() => { if (me + 1 === live) done(true); }, 1500); }, 350); };
    if (kind === 'bath') { const M = Y.points(9, 30 * p.size / 1.6).map(q => ({ ...q, a: 1, r: 11 + Math.random() * 6 })); Y.muds = M; let q0 = 0; const total = M.length;
      const rub = (x, y, w) => { let hit = false; for (const m of M) if (m.a > 0) { const q = Y.onPet(m); if (Math.hypot(q.x - x, q.y - y) < m.r + 17) { m.a = Math.max(0, m.a - w); hit = true; } } const now = performance.now(); if (now - q0 > 90) { q0 = now; if (hit) { fx('rub'); p.happy = .4; } Y.burst('foam', x, y, 2, 30); } bar(1 - M.reduce((s, m) => s + m.a, 0) / total); if (M.every(m => m.a <= 0)) { Y.burst('drop', p.x, -Y.tall(p) / 2, 16, 150); finish(); } };
      let l = null; Y.on.down = q => { l = q; rub(q.x, q.y, .3); }; Y.on.move = q => { const d = l ? Math.hypot(q.x - l.x, q.y - l.y) : 0; if (d > 3) { rub(q.x, q.y, Math.min(.3, d * .017)); l = q; } }; ui.pads([['Scrub', '<b>Scrub</b>', () => { const m = M.find(m => m.a > 0); if (m) { const q = Y.onPet(m); rub(q.x, q.y, .5); } }]]); bar(0); care.left = () => M.filter(m => m.a > 0).map(Y.onPet); }
    if (kind === 'burrs') { const M = Y.points(7, 34 * p.size / 1.6); Y.burrs = M; const total = M.length, off = i => { const q = Y.onPet(M[i]); M.splice(i, 1); fx('pop'); Y.burst('star', q.x, q.y, 5, 90); p.happy = .7; Y.jump(p, 130); bar(1 - M.length / total); if (M.length % 3 === 0) voice(p); if (!M.length) finish(); };
      Y.on.down = q => { let best = -1, d = 26; M.forEach((m, i) => { const w = Y.onPet(m), e = Math.hypot(w.x - q.x, w.y - q.y); if (e < d) { d = e; best = i; } }); if (best >= 0) off(best); }; ui.pads([['Pick one off', '<b>Pick one off</b>', () => M.length && off(0)]]); bar(0); care.left = () => M.map(Y.onPet); }
    if (kind === 'hug') { let on = false, v = 0, bang = .6; p.shiver = 1; p.mood = 'game'; Y.over = { step(dt) { if (end) return; bang -= dt; if (bang < 0) { bang = 1.5 + Math.random(); fx('bump'); const x = (Math.random() < .5 ? -1 : 1) * (70 + Math.random() * 80); Y.burst('star', x, Y.top * .7, 12, 130); if (!on) Y.jump(p, 150); } v = Math.max(0, Math.min(1, v + (on ? dt / 3.2 : -dt / 14))); p.shiver = on ? 0 : 1; if (on) { p.happy = .3; if (Math.random() < dt * 4) Y.burst('heart', p.x, -Y.tall(p) * .7, 1, 40); } bar(v); if (v >= 1) { on = false; finish(); } },
      front(c) { if (!on) return; c.save(); c.globalAlpha = .8; C(c, p.x, -Y.tall(p) / 2, Y.tall(p) * .75 + Math.sin(performance.now() / 200) * 3); c.lineWidth = 7; c.strokeStyle = '#ff8fa0'; c.stroke(); c.restore(); } };
      Y.on.down = q => { if (Y.near(q)) on = true; }; Y.on.up = () => { on = false; }; ui.pads([['Hold to hug', '<b>Hold to hug</b>', () => { on = true; }, () => { on = false; }]]); bar(0); care.left = () => [{ x: 0, y: -30 }]; }
  }

  // Tricks, learned on day 4. Each one is the animal's power in the main game, made small.
  async function trick(p = Y.pet) {
    if (trick.busy) return; trick.busy = true; const k = TRICKS[p.id][0], me = live, x = p.x, was = p.free; p.free = false; p.tx = p.x; voice(p);
    const over = (T, f) => new Promise(r => { const t0 = performance.now(); (function s() { const u = Math.min(1, (performance.now() - t0) / T); if (me === live) f(u); if (u < 1 && me === live) requestAnimationFrame(s); else r(); })(); });
    if (k === 'leap') { fx('jump'); Y.jump(p, 540); await wait(.45); if (me === live) { p.vy = -430; fx('jump'); Y.burst('dust', p.x, p.y, 6, 50); } await wait(1.1); }
    if (k === 'dash') { fx('sprint'); await Y.walk(p, Y.half() + 110, 520); if (me === live) { p.x = -Y.half() - 110; await Y.walk(p, x, 420); fx('bump'); Y.burst('dust', p.x, 0, 10, 80); } }
    if (k === 'spin') { fx('wind'); Y.jump(p, 400); await over(760, u => { p.spin = u * TAU * (p.flip ? -1 : 1); }); p.spin = 0; }
    if (k === 'fly') { fx('wind'); await over(2600, u => { p.y = -Math.sin(u * Math.PI) * 120 - .01; p.vy = 0; p.x = p.tx = x + Math.sin(u * TAU) * 90; p.flip = Math.cos(u * TAU) < 0; }); p.y = 0; }
    if (k === 'crow') { fx('gong'); Y.jump(p, 260); Y.burst('star', p.x, -Y.tall(p) - 20, 18, 190); await wait(1); }
    if (k === 'nap') { fx('sleep'); p.sleep = true; await wait(1.7); p.sleep = false; Y.jump(p, 260); fx('pop'); }
    p.spin = 0; if (me === live) { p.happy = 1.5; p.free = was; } trick.busy = false;
  }
  return { eat, kick, hide, drum, care, trick, clear, joy, voice, wait };
};
