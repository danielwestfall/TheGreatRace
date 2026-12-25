// The weather of a race: rain, snow, fog or moonlight, on any course. Each one changes how you race, not only how it looks.
// GAME calls add once when the course is built, step once a frame, and the drawing functions; the race itself (S) holds all that changes.
const WEATHER = (() => {
  const GY = SCENE.GY, hash = SCENE.hash, calm = () => A11Y.calm();
  const KINDS = CUSTOM.SKIES;
  const veiled = k => k === 'fog' || k === 'night'; // you see only what is near you
  const WIND = 2.2; // how long the wind blows, in seconds

  // Things on the course that come with the weather, only where the ground is flat, dry and empty.
  const hit = (list, x, m) => list.some(q => x > q.x0 - m && x < q.x1 + m);
  const flat = (L, x, room = 210) => !hit(L.water, x, 90) && !hit(L.sail, x, 90) && !hit(L.gaps, x, Math.min(170, room)) && !hit(L.rise, x, 40) && !hit(L.sea, x, 60) && !hit(L.hills, x, Math.min(150, room)) && !hit(L.decks, x, Math.min(150, room)) && !hit(L.ice, x, 60) && !hit(L.slides, x, 200) && !hit(L.dark, x, 0) && ![...L.springs, ...(L.jets || []), ...(L.awns || [])].some(s => Math.abs(s.x + 30 - x) < room + 20) && !L.obs.some(o => Math.abs(o.x + o.w / 2 - x) < room);
  function add(L, kind, rnd) {
    if (!KINDS[kind] || kind === 'none') return; L.sky = kind;
    for (const r of L.regs) if (!r.season) for (let x = r.x0 + 520, last = -1e9; x < Math.min(r.x1 - 200, L.fin - 260); x += 40) {
      if (x - last < (veiled(kind) ? 900 : 420) || !flat(L, x) || rnd() < .4) continue; last = x;
      if (veiled(kind)) L.items.push({ x, y: GY - 48, kind: 'glow' }); else L.obs.push({ x: x - (kind === 'rain' ? 26 : 32), w: kind === 'rain' ? 50 : 54, /* no wider: the slowest animals must be able to jump it */ h: 0, kind: kind === 'rain' ? 'puddle' : 'drift' });
    }
  }
  const covered = (S, L, x) => WILD.within(L.sea, x) || WILD.within(L.dark, x); // no rain or snow under the sea or in the cave
  function step(dt, S, L, p, api) {
    if (!L.sky || p.fin) { S.wind = 0; return; }
    if (!S.skyTip && S.raceT > 2.5 && S.toastT <= 0) { S.skyTip = 1; api.toast(TIP[L.sky], 3.4); }
    if (veiled(L.sky)) {
      const moon = L.sky === 'night' && !calm() ? 110 * Math.sin(S.t / 4) : 0, want = S.glowT > 0 ? 900 : (L.sky === 'fog' ? 340 : 400) + moon;
      S.seeing = (S.seeing || 700) + (want - (S.seeing || 700)) * Math.min(1, dt * 2.5);
    }
    if (L.sky !== 'snow') return;
    if (S.wind > 0) { S.wind -= dt; return; }
    S.windIn = (S.windIn ?? 4) - dt; const rg = L.regs.find(r => p.x >= r.x0 && p.x < r.x1);
    if (S.windIn <= 0 && !covered(S, L, p.x) && !(rg && rg.mech === 'dunes')) { S.wind = WIND; S.windIn = 4 + hash(S.t * 3) * 3; api.fx('wind'); if (!S.windTip) { S.windTip = 1; api.toast('The wind is behind you! Jump now, and it carries you along.', 2.6); } }
  }
  const TIP = { rain: 'Rain! Jump the puddles. On wet ground your sprint slides on for longer.', snow: 'Snow! Jump the drifts. When the wind blows, jump: it carries you along.', fog: 'Fog! Trust the red ! signs, and take the lanterns to see further.', night: 'Moonlight! Trust the red ! signs, and take the lanterns to see further.' };
  // How much quicker the weather makes this runner, just now.
  const speed = (S, p) => S.wind > 0 && !p.ground && p.surf === 'land' ? 1.45 : 1;
  const slide = (S, p) => S.L.sky === 'rain' && p.ground && p.surf === 'land' && !covered(S, S.L, p.x) ? .35 : 0; // how much of the time a sprint lasts comes back

  // ---- drawing. Everything here is over the world, before the red ! signs and the names.
  const TINT = { rain: 'rgba(74,90,122,.58)', snow: 'rgba(206,222,240,.6)', fog: 'rgba(226,233,238,.66)', night: 'rgba(22,28,86,.68)' };
  function backdrop(c, L, camX, W) { const k = L.sky || (L.eve ? 'night' : ''); if (k && !covered(null, L, camX + W * .5)) { c.fillStyle = TINT[k]; c.fillRect(0, 0, W, 400); } } // the sky and the hills far away take the colour of the weather
  function ground(c, S, L, x0, x1, up) { // a layer of snow on the ground
    if (L.sky !== 'snow') return; const bare = x => WILD.within(L.water, x) || WILD.within(L.gaps, x) || covered(S, L, x) || LAB.inSail(L, x); let on = false;
    c.beginPath(); for (let x = Math.floor(x0 / 24) * 24; x < x1; x += 24) { if (bare(x)) { on = false; continue; } const y = GY - up(x) + 2 + hash(x) * 2; c[on ? 'lineTo' : 'moveTo'](x, y); on = true; }
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#a9c4da'; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 7.5; c.stroke();
  }
  function flakes(c, S, camX, W, t) {
    const w = S.wind > 0 ? 1 : 0, n = calm() ? 20 : 70; c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath();
    for (let i = 0; i < n; i++) { const x = camX + ((hash(i) * W * 1.3 - camX * .3 + (calm() ? 0 : t * (12 + i % 4 * 8)) + 9000 * W) % (W * 1.1)) - 10, y = (hash(i + 50) * 400 + (calm() ? 0 : t * (34 + i % 5 * 11))) % 400, r = 1.4 + i % 3 * .8; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill();
    if (w) { const a = Math.min(1, S.wind / .4, (WIND - S.wind) / .3); c.globalAlpha = Math.max(0, a); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineCap = 'round'; c.lineWidth = 2.4; c.beginPath();
      for (let i = 0, k = calm() ? 8 : 26; i < k; i++) { const len = 40 + hash(i) * 70, x = camX - 120 + ((hash(i + 9) * W * 1.4 + (calm() ? 0 : t * (460 + 240 * hash(i + 4)))) % (W + 140)), y = 60 + hash(i + 30) * 230; c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 7, x + len, y); } c.stroke(); c.globalAlpha = 1; }
  }
  function moon(c, camX, camY, W, S, t) {
    c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { c.globalAlpha = .35 + .5 * Math.abs(Math.sin((calm() ? 0 : t) * .7 + i)); c.fillRect(camX + hash(i + 200) * W, 34 + hash(i + 300) * 80 - camY, 2, 2); } c.globalAlpha = 1;
    const x = camX + W * .84, y = 74 - camY, g = c.createRadialGradient(x, y, 14, x, y, 74); g.addColorStop(0, 'rgba(255,246,200,.55)'); g.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = g; c.fillRect(x - 74, y - 74, 148, 148);
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill(); c.fillStyle = 'rgba(214,190,130,.55)'; for (const [a, b, r] of [[-7, -5, 4.5], [6, 4, 5.5], [-3, 9, 3]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill(); }
    const d = calm() ? 60 : 44 * Math.sin(S.t / 4) + 22; c.fillStyle = 'rgba(58,66,112,.94)'; for (const [a, r] of [[-20, 13], [0, 17], [20, 13]]) { c.beginPath(); c.arc(x + d + a, y + 9, r, 0, 7); c.fill(); } // the cloud that covers it
  }
  function over(c, S, L, camX, camY, W, t, me) {
    if (!L.sky) return; const mid = camX + W * .5;
    if (!covered(S, L, mid)) {
      if (L.sky === 'rain') { c.fillStyle = 'rgba(40,62,96,.2)'; c.fillRect(camX, -camY, W, 400); c.save(); c.translate(0, -camY); WILD.rain(c, camX, W, t); c.restore(); }
      if (L.sky === 'snow') { c.save(); c.translate(0, -camY); c.fillStyle = 'rgba(225,238,250,.16)'; c.fillRect(camX, 0, W, 400); flakes(c, S, camX, W, t); c.restore(); }
    }
    if (veiled(L.sky) && !(S.dark > .4)) { const far = A11Y.get('gentle') ? Math.max(700, S.seeing || 0) : S.seeing || 700, see = Math.max(210, Math.min(far, S.glowT > 0 ? 900 : W * .5)); c.fillStyle = WILD.dark(c, me.x, me.y, W, see, 1, L.sky === 'fog' ? '232,238,242' : '16,20,58'); c.fillRect(camX, -camY, W, 400 + camY); if (L.sky === 'night') { c.fillStyle = 'rgba(20,28,84,.24)'; c.fillRect(camX, -camY, W, 400 + camY); moon(c, camX, camY, W, S, t); } }
  }
  return { KINDS, veiled, flat, add, step, speed, slide, backdrop, ground, over };
})();
