// What a season does to a race: shade and water in the heat, fires in the snow, water that rises, walls of dust, fog, and a wind that helps.
// A season belongs to one stage (region.season), so a run can cross several. LAB calls everything here.
const SEAS = (() => {
  const GY = SCENE.GY, INK = SCENE.INK, hash = SCENE.hash, CELL = 150;
  const spec = r => (r && r.season && COURSES.SEASONS[r.season]) || null, regAt = (L, x) => L.regs.find(r => x >= r.x0 && x < r.x1), kindAt = (L, x) => { const s = spec(regAt(L, x)); return s ? s.kind : ''; };
  const on = (list, x, m = 0) => list.some(q => x > q.x0 - m && x < q.x1 + m), inside = (L, x) => on(L.sea, x) || on(L.dark, x);

  // ---- the pieces. Yours are used as they are. If a level has none of what its season needs, some are added on empty land.
  function lay(L, r) {
    const X = i => r.x0 + 420 + i * CELL + CELL / 2, B = r.base, C = r.cells, k = spec(r) && spec(r).kind, put = { y: x => L.shade.push({ x0: x - 105, x1: x + 105 }), h: (x, i) => L.jars.push({ x, y: GY - (i % 2 ? 104 : 46) }), f: x => L.fires.push({ x }), x: x => L.items.push({ x, y: GY - 48, kind: 'glow' }), D: x => L.obs.push({ x: x - 32, w: 60, h: 0, kind: 'drift' }) };
    for (let i = 0; i < C.length; i++) if ('yhf'.includes(C[i])) put[C[i]](X(i), C[i] === 'h' ? 0 : i);
    const need = { heat: 'yh', snow: 'f', night: 'f', fog: 'x' }[k]; if (need && ![...need].some(q => C.includes(q))) { // spread out over the empty squares
      const order = { heat: 'hyh', snow: 'fDD', night: 'f', fog: 'x' }[k], gap = { heat: 3, snow: 2, night: 5, fog: 5 }[k]; let last = -9, n = 0;
      for (let i = 1; i < C.length - 1; i++) { if (i - last < gap || !(C[i] === '.' || (C[i] === 'e' && k !== 'heat')) || !'.al'.includes(B[i])) continue; const q = order[n % order.length]; if (B[i] === 'a' && q !== 'h' && q !== 'x') { n++; continue; } put[q](X(i), n); last = i; n++; }
    }
  }

  // ---- high water. The flood and the rivers share one surface: it is 18 below the ground when low and 26 above it when high.
  const RISE = 44, wet = S => (S.seas && S.seas.r && S.seas.water) || 0, rise = (S, L, x) => kindAt(L, x) === 'flood' ? -RISE * wet(S) : 0;
  // Things that float: they lie on the ground, and go up and down with the water. On land that floods, rows of them fill every long stretch with no roof.
  const REST = 14, raft = (L, x, w = 104) => L.decks.push({ x0: x - w / 2, x1: x + w / 2, h: REST, kind: 'float', n: L.decks.length });
  function rafts(L, r) {
    if (!spec(r) || spec(r).kind !== 'flood') return; const free = (a, b) => !L.decks.some(q => a < q.x1 + 70 && b > q.x0 - 70) && ![...L.water, ...L.gaps, ...L.sail, ...L.sea, ...L.hills].some(q => a < q.x1 + 24 && b > q.x0 - 24) && !L.obs.some(o => a < o.x + o.w + 26 && b > o.x - 26) && !L.springs.some(s => a < s.x + s.w + 20 && b > s.x - 20);
    let n = 0; for (let x = r.x0 + 330; x < r.x1 - 250; x += 20) if (free(x - 52, x + 52)) { raft(L, x); x += n++ % 2 ? 360 : 80; } // two close together to hop, then open water to paddle over
  }
  function float(S, L, p) {
    const d = rise(S, L, p.x); for (const q of L.decks) if (q.kind === 'float') { const on = p.ground && p.x > q.x0 - 6 && p.x < q.x1 + 6 && Math.abs(GY - q.h - p.y) < 3, h = Math.max(REST, REST - 18 - (kindAt(L, q.x0) === 'flood' ? d : 0)); q.h = h; if (on) p.y = GY - h; }
    for (const q of L.plats) if (q.kind !== 'stone' && kindAt(L, q.x) === 'flood') { q.top0 ??= q.top; const on = p.ground && Math.abs(p.y - q.top) < 3 && p.x > q.x - 5 && p.x < q.x + q.w + 5; q.top = q.top0 + d; if (on) p.y = q.top; }
  }

  // ---- once a frame
  const fresh = r => ({ r, body: 1, wind: 0, windIn: 2.5, clouds: [], cloudIn: .5, water: 0, tide: 5, up: 0, walls: [], wallIn: 4, dusted: 0, scarf: 0, burst: 0 });
  const st = S => S.seas || fresh(null);
  function step(dt, S, L, p, api, hill) {
    const r = regAt(L, p.x), sp = spec(r); if (!S.seas || S.seas.r !== r) { const old = S.seas; S.seas = fresh(r); if (old && old.r) S.hits = S.hits || 0; }
    const q = S.seas; q.hill = hill; if (!sp || p.fin) { q.body = 1; q.wind = q.water = 0; q.walls = []; q.clouds = []; return; }
    const k = sp.kind, safe = LAB.easy(), cover = inside(L, p.x); q.t = (q.t || 0) + dt; if (q.burst > 0) q.burst -= dt;
    if (q.t > .7 && !q.tip && S.toastT <= 0) { q.tip = 1; api.toast(sp.tip || sp.d, 3.6); }
    for (const j of L.jars) if (!j.got && Math.abs(j.x - p.x) < 28 && Math.abs(j.y - (p.y - 24)) < 40) { j.got = 1; q.body = Math.min(1, q.body + .5); q.burst = 1.4; p.spr = Math.min(1, p.spr + .5); p.cd = Math.max(0, p.cd - 2); S.drinks = (S.drinks || 0) + 1; api.fx('splash'); api.puff(j.x, j.y, 12, '#8fe0ff', -140); }
    if (k === 'heat') {
      for (const c of q.clouds) c.x += c.v * dt; q.clouds = q.clouds.filter(c => c.x + c.w > p.x - 500 && c.x < r.x1); q.cloudIn -= dt;
      if (q.cloudIn <= 0 && q.clouds.length < 2) { q.cloudIn = 5 + 2 * hash(S.t); const w = 230 + 90 * hash(S.t * 7); q.clouds.push({ x: p.x + 420, w, v: 118 + 34 * hash(S.t * 3) }); }
      q.shaded = cover || on(L.shade, p.x) || on(L.water, p.x) || LAB.inSail(L, p.x) /* it is cool on a river */ || q.clouds.some(c => p.x > c.x && p.x < c.x + c.w); q.body += dt * (q.shaded ? .07 : -.115);
    } else if (k === 'night') {
      q.near = L.fires.some(f => Math.abs(f.x - p.x) < 120); if (q.near) q.glow = 3.2; else if (q.glow > 0) q.glow -= dt; q.body += dt * (q.near ? .5 : -.11); q.see = (q.see || 700) + ((q.glow > 0 || S.glowT > 0 ? 760 : 270) - (q.see || 700)) * Math.min(1, dt * 2.5);
    } else if (k === 'snow') {
      q.near = L.fires.some(f => Math.abs(f.x - p.x) < 120); q.body += dt * (q.near ? .42 : cover ? 0 : -.1);
      for (const o of L.obs) if (o.hit && !o.cold && o.x > r.x0) { o.cold = 1; if (o.kind === 'drift') q.body -= .14; }
    } else if (k === 'flood') {
      q.tide -= dt; if (q.up) { q.water = Math.min(1, q.water + dt * 1.6); if (q.tide <= 0) { q.up = 0; q.tide = 6; } } else { q.water = Math.max(0, q.water - dt * .9); if (q.tide < 1.9 && !q.warned) { q.warned = 1; api.fx('rumble'); if (!q.told) { q.told = 1; api.toast('The water is rising! Get up high.', 1.8); } } if (q.tide <= 0) { q.up = 1; q.tide = 3.6; q.warned = 0; } }
      q.wading = !safe && q.water > .5 && !cover && !p.deck && hill < 26 && GY - p.y < 26 && !LAB.inSail(L, p.x) && !on(L.water, p.x); if (q.wading && !q.boatTip && S.toastT <= 0 && q.water > .9) { q.boatTip = 1; api.toast('Jump onto a raft! The water cannot slow you up there.', 2.4); } if (q.wading) { S.waded = (S.waded || 0) + dt; if (Math.random() < .3) api.puff(p.x, GY - 24, 1, '#dff4ff', -80); }
    } else if (k === 'dust') {
      if (q.scarf > 0 && !q.walls.some(w => !w.met)) q.scarf -= dt; /* the scarf stays on until the dust has gone by */ if (q.dusted > 0) q.dusted -= dt; q.wallIn -= dt;
      if (q.wallIn <= 0) { q.wallIn = 7 + 3 * hash(S.t); if (p.x + 700 < r.x1) { q.walls.push({ x: p.x + 760, met: 0 }); api.fx('wind'); } }
      for (const w of q.walls) { w.x -= 130 * dt; if (!w.met && w.x < p.x) { w.met = 1; if (cover || safe || q.scarf > 0 || p.braceT > 0) { S.covered = (S.covered || 0) + 1; q.burst = 1.2; api.fx('coin'); } else { q.dusted = 2.4; S.hits = (S.hits || 0) + 1; api.fx('bump'); api.toast('Dust in your eyes! Press Cover up next time.', 2.2); } } } q.walls = q.walls.filter(w => w.x > p.x - 900);
    } else if (k === 'fair') {
      if (q.wind > 0) q.wind -= dt; else if ((q.windIn -= dt) <= 0) { q.wind = 2.3; q.windIn = 4 + 3 * hash(S.t); api.fx('wind'); }
    } else if (k === 'fog') q.see = (q.see || 700) + ((S.glowT > 0 ? 900 : 300) - (q.see || 700)) * Math.min(1, dt * 2.5);
    if (safe) q.body = 1; q.body = Math.max(0, Math.min(1, q.body)); if (q.body <= 0) { S.faint = (S.faint || 0) + dt; if (!q.low && S.toastT <= 0) { q.low = 1; api.toast(k === 'heat' ? 'Too hot! Find shade or a water jar.' : 'Freezing! Get to a fire.', 2.2); } } else if (q.body > .3) q.low = 0;
  }
  const dustNear = (S, p) => { const q = S.seas; return !!q && q.walls.some(w => !w.met && w.x - p.x < 460); };
  function power(S, p, api) { const q = S.seas; if (!dustNear(S, p)) return false; if (!(q.scarf > 0)) { q.scarf = .5; S.acts = (S.acts || 0) + 1; api.fx('jump'); } return true; } // cover up: any press while the button says so works, but the scarf slows you a little, so a late press is quicker
  const covered = S => !!S.seas && S.seas.scarf > 0;
  const wind = S => (S.seas && S.seas.r && kindOf(S) === 'snow' ? 2 : 0), kindOf = S => { const s = spec(S.seas && S.seas.r); return s ? s.kind : ''; };
  function speed(S, p) { const q = S.seas; if (!q) return 1; const k = kindOf(S); let m = q.burst > 0 ? 1.3 : 1; if (k === 'heat' && q.body <= 0) m *= .62; if ((k === 'snow' || k === 'night') && q.body <= 0) m *= .66; if (q.wading) m *= .5; if (q.dusted > 0) m *= .42; else if (q.scarf > 0) m *= .8; if (k === 'fair' && q.wind > 0 && !p.ground && p.flyT <= 0) m *= 1.42; return m; }
  function rival(S, r) { const q = S.seas; if (!q || !q.r) return 1; const k = kindAt(S.L, r.x); if (k === 'heat') return .95; if (k === 'snow' || k === 'night') return .95; if (k === 'flood') return q.water > .5 ? .74 : 1; if (k === 'dust') return q.walls.some(w => r.x > w.x && r.x < w.x + 330) && hash(r.id.charCodeAt(0) + r.id.length) < .6 ? .62 : 1; return 1; }

  // ---- drawing
  const TINT = { flood: 'rgba(74,90,122,.55)', snow: 'rgba(206,222,240,.62)', fog: 'rgba(226,233,238,.66)', dust: 'rgba(214,168,104,.46)', heat: 'rgba(255,190,90,.24)', night: 'rgba(16,20,74,.76)' };
  function backdrop(c, L, camX, W) { const x = camX + W * .5, k = kindAt(L, x); if (TINT[k] && !inside(L, x)) { c.fillStyle = TINT[k]; c.fillRect(0, 0, W, 400); } if (k === 'heat' && !inside(L, x)) { const g = c.createRadialGradient(W * .8, 78, 10, W * .8, 78, 120); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(.22, 'rgba(255,226,120,.95)'); g.addColorStop(.3, 'rgba(255,214,110,.4)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(W * .8 - 120, 0, 240, 200); } }
  function shadow(c, L, a, b, up) { c.beginPath(); c.moveTo(a, GY - up(a)); for (let x = a; x < b; x += 14) c.lineTo(x, GY - up(x)); c.lineTo(b, GY - up(b)); c.lineTo(b - 14, GY + 46 - up(b)); c.lineTo(a + 14, GY + 46 - up(a)); c.closePath(); c.fillStyle = 'rgba(28,26,70,.42)'; c.fill(); }
  function back(c, S, L, x0, x1, t, up) {
    for (const r of L.regs) { const s = spec(r); if (!s || r.x1 < x0 || r.x0 > x1 || s.kind !== 'snow') continue; let go = false; c.beginPath(); // snow lying on the ground
      for (let x = Math.floor(Math.max(x0, r.x0) / 20) * 20; x < Math.min(x1, r.x1); x += 20) { if (on(L.sail, x, 6) || on(L.water, x) || on(L.gaps, x) || inside(L, x)) { go = false; continue; } c[go ? 'lineTo' : 'moveTo'](x, GY + 2 - up(x) + hash(x) * 2); go = true; }
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#a9c4da'; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 7.5; c.stroke(); }
    const q = st(S); for (const z of q.clouds) if (z.x < x1 && z.x + z.w > x0) shadow(c, L, z.x, z.x + z.w, up);
    c.lineJoin = c.lineCap = 'round';
    for (const z of L.shade) { if (z.x1 < x0 - 30 || z.x0 > x1 + 30) continue; const m = (z.x0 + z.x1) / 2, y = GY - up(m); shadow(c, L, z.x0, z.x1, up); c.strokeStyle = INK; c.lineWidth = 2.6; c.fillStyle = '#a6703e'; for (const x of [z.x0 + 12, z.x1 - 18]) { c.beginPath(); c.rect(x, y - 172, 7, 172); c.fill(); c.stroke(); }
      const n = 6, w = (z.x1 - z.x0 + 24) / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff4dc' : '#2f8f8a'; const x = z.x0 - 12 + i * w; c.beginPath(); c.moveTo(x, y - 184); c.lineTo(x + w, y - 184); c.lineTo(x + w, y - 162); c.quadraticCurveTo(x + w / 2, y - 148 + Math.sin(t * 2 + i) * 2, x, y - 162); c.closePath(); c.fill(); c.stroke(); } }
    for (const f of L.fires) { if (f.x < x0 - 130 || f.x > x1 + 130) continue; const y = GY - up(f.x), g = c.createRadialGradient(f.x, y - 16, 6, f.x, y - 16, 120); g.addColorStop(0, 'rgba(255,190,80,.7)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(f.x - 120, y - 136, 240, 150);
      c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#7a4a2a'; for (const a of [-.35, .35]) { c.save(); c.translate(f.x, y - 4); c.rotate(a); c.beginPath(); c.roundRect(-24, -4, 48, 8, 4); c.fill(); c.stroke(); c.restore(); }
      for (const [col, k] of [['#ff7a2a', 1], ['#ffd23a', .58]]) { const s = k * (1 + .08 * Math.sin(t * 11 + f.x)); c.fillStyle = col; c.beginPath(); c.moveTo(f.x - 17 * s, y - 8); c.quadraticCurveTo(f.x - 20 * s, y - 28 * s, f.x + Math.sin(t * 7) * 4, y - 52 * s); c.quadraticCurveTo(f.x + 20 * s, y - 26 * s, f.x + 17 * s, y - 8); c.closePath(); c.fill(); if (k === 1) c.stroke(); } }
    for (const j of L.jars) { if (j.got || j.x < x0 - 30 || j.x > x1 + 30) continue; const y = j.y - up(j.x) + Math.sin(t * 3 + j.x) * 3, x = j.x; c.fillStyle = 'rgba(160,226,255,.5)'; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = '#3f8fc8'; c.beginPath(); c.moveTo(x - 7, y - 15); c.lineTo(x + 7, y - 15); c.quadraticCurveTo(x + 19, y - 2, x + 10, y + 16); c.lineTo(x - 10, y + 16); c.quadraticCurveTo(x - 19, y - 2, x - 7, y - 15); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + 9, y + 4, x, y + 9); c.quadraticCurveTo(x - 9, y + 4, x, y - 8); c.fill(); }
  }
  function front(c, S, L, x0, x1, t, up) { // the flood, in front of the runners
    const q = st(S); if (!(q.water > 0) || !q.r) return; const top = GY + 18 - q.water * RISE, a0 = Math.max(x0, q.r.x0), b0 = Math.min(x1, q.r.x1); c.fillStyle = 'rgba(96,140,150,.72)'; c.strokeStyle = 'rgba(240,250,255,.85)'; c.lineWidth = 3;
    let a = null; const flush = b => { if (a === null) return; c.beginPath(); c.moveTo(a, 400); for (let x = a; x < b; x += 12) c.lineTo(x, top + Math.sin(x * .05 + t * 4) * 2.5); c.lineTo(b, top); c.lineTo(b, 400); c.closePath(); c.fill(); c.beginPath(); for (let x = a; x < b; x += 12) c[x === a ? 'moveTo' : 'lineTo'](x, top + Math.sin(x * .05 + t * 4) * 2.5); c.stroke(); a = null; };
    for (let x = Math.floor(a0 / 12) * 12; x < b0; x += 12) { const dry = (!on(L.water, x) && top > GY - 1) || up(x) > GY - top || on(L.sail, x) || inside(L, x); if (dry) flush(x); else if (a === null) a = x; } flush(b0);
  }
  function bar(c, camX, k, v) { const x = camX + 16, y = 96, low = v < .3; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = 'rgba(255,250,240,.92)'; c.beginPath(); c.roundRect(x + 14, y, 118, 15, 8); c.fill(); c.stroke(); c.fillStyle = low ? '#e0262e' : k === 'heat' ? '#3f9fd8' : '#ff8a2a'; if (v > .02) { c.beginPath(); c.roundRect(x + 17, y + 3, 112 * v, 9, 5); c.fill(); }
    c.fillStyle = k === 'heat' ? '#3f9fd8' : '#ff8a2a'; c.beginPath(); const Y = y + 8; c.moveTo(x + 8, Y - 15); c.quadraticCurveTo(x + 23, Y + 4, x + 8, Y + 11); c.quadraticCurveTo(x - 7, Y + 4, x + 8, Y - 15); c.fill(); c.stroke(); c.restore(); }
  function over(c, S, L, camX, W, t) {
    const p = S.p, x = camX + W * .5, sp = spec(regAt(L, x)), k = sp && sp.kind, q = st(S); if (!sp || inside(L, x)) return;
    if (k === 'flood') { c.fillStyle = 'rgba(40,62,96,.18)'; c.fillRect(camX, 0, W, 400); WILD.rain(c, camX, W, t); if (q.warned && !p.fin) sign(c, camX + W * .5, 132, 'Water rising: get up high!', '#ffd23a'); }
    if (k === 'heat') { c.fillStyle = 'rgba(255,170,60,.1)'; c.fillRect(camX, 0, W, 400); for (const z of q.clouds) puffs(c, z.x + z.w / 2, 74, z.w * .4); }
    if (k === 'snow') { const g = S.gust > 0 ? Math.min(1, S.gust / .4, (1.8 - S.gust) / .3) : 0; c.fillStyle = 'rgba(228,238,250,' + (.14 + .5 * Math.max(0, g)) + ')'; c.fillRect(camX, 0, W, 400); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); for (let i = 0; i < 80; i++) { const sx = camX + W - ((hash(i) * W * 1.3 + camX * .3 + t * (30 + i % 4 * 12 + 420 * Math.max(0, g))) % (W * 1.1)), y = (hash(i + 50) * 400 + t * (40 + i % 5 * 11)) % 400, r = 1.5 + i % 3 * .8; c.moveTo(sx + r, y); c.arc(sx, y, r, 0, 7); } c.fill(); }
    if (k === 'fair') { const g = q.wind > 0 ? 1 : 0, leaf = sp.look === 'leaf', cols = leaf ? ['#e0702a', '#c8321e', '#f0b030'] : ['#ffc4da', '#ff9cc2', '#fff0f6']; for (let i = 0; i < 24; i++) { const sx = camX + (hash(i) * W * 1.3 + 9000 * W - camX * .3 + t * (24 + i % 4 * 9)) % (W * 1.1) - 20 , y = (hash(i + 70) * 400 + t * (22 + i % 5 * 7)) % 330; c.save(); c.translate(sx, y); c.rotate(t * (1 + i % 3) + i); c.fillStyle = cols[i % 3]; c.beginPath(); c.ellipse(0, 0, leaf ? 7 : 5, leaf ? 4 : 3, 0, 0, 7); c.fill(); c.restore(); }
      if (g) { const a = Math.min(1, q.wind / .4, (2.3 - q.wind) / .3); c.save(); c.globalAlpha = Math.max(0, a) * .8; c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 16; i++) { const len = 40 + hash(i) * 70, sx = camX - 120 + (hash(i + 9) * W * 1.4 + t * (460 + 240 * hash(i + 4))) % (W + 140), y = 60 + hash(i + 30) * 220; c.moveTo(sx, y); c.quadraticCurveTo(sx + len / 2, y - 7, sx + len, y); } c.stroke(); c.restore(); if (p.ground && !p.fin) sign(c, p.x, p.y - 92, 'Jump!', '#ffd23a'); } }
    if (k === 'dust') for (const w of q.walls) { if (w.x > camX + W + 60 && !w.met) { const d = w.x - p.x; if (d < 800) mark(c, camX + W - 24, 170, t); continue; } const g = c.createLinearGradient(w.x - 30, 0, w.x + 340, 0); g.addColorStop(0, 'rgba(206,152,82,0)'); g.addColorStop(.14, 'rgba(206,152,82,.86)'); g.addColorStop(.6, 'rgba(214,168,104,.6)'); g.addColorStop(1, 'rgba(214,168,104,0)'); c.fillStyle = g; c.fillRect(w.x - 30, 0, 370, 400); c.fillStyle = 'rgba(206,152,82,.86)'; c.beginPath(); c.rect(w.x + 12, 0, 26, 400); for (let i = 0; i < 9; i++) { c.moveTo(w.x + 50, 20 + i * 42); c.arc(w.x + 12 + 14 * Math.sin(i * 2 + t * 3), 20 + i * 42, 30 + 8 * hash(i), 0, 7); } c.fill(); }
    if (k === 'dust' && !p.fin && dustNear(S, p)) { if (q.scarf > 0) sign(c, p.x + 10, p.y - (q.hill || 0) - 100, 'Covered!', '#ffd23a'); else if (!(S.teach && S.teach.on)) button(c, Math.max(camX + 130, Math.min(camX + W - 130, p.x + 60)), 128, coverText(), t); }
    if (k === 'dust' && q.scarf > 0) { const Y = p.y - (q.hill || 0), y = Y - 40, f = Math.sin(t * 14) * 4; c.lineJoin = 'round'; c.fillStyle = '#c8102e'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p.x - 6, y + 2); c.quadraticCurveTo(p.x - 26, y - 6 + f, p.x - 44, y + 2 + f); c.lineTo(p.x - 40, y + 13 + f); c.quadraticCurveTo(p.x - 24, y + 6 + f, p.x - 6, y + 13); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.roundRect(p.x - 10, y, 38, 15, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffd24a'; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x + 4, Y - 28, 50, 48, 0, -1.4, 1.4); c.stroke(); } // the scarf, and a shield on the side the dust comes from
    if (k === 'fog') { const see = Math.max(230, Math.min(q.see || 700, S.glowT > 0 ? 900 : W * .55)); c.fillStyle = WILD.dark(c, p.x, p.y, W, see, 1, '232,238,242'); c.fillRect(camX, 0, W, 400); }
    if (k === 'burst') { // fireworks: one opens every second and a half, and lights the street for a moment. They fade in and out softly.
      const gap = 1.6, calm = A11Y.calm(); let lit = calm ? .6 : 0; const shells = []; for (let i = Math.floor(t / gap); i > t / gap - 2; i--) { const a = (t - i * gap) / 2; if (a < 1) { shells.push([i, a]); lit = Math.max(lit, Math.min(1, a * 6) * (1 - a)); } }
      c.fillStyle = WILD.dark(c, p.x, p.y, W, 330 + 420 * lit, .86 - .3 * lit, '20,14,58'); c.fillRect(camX, 0, W, 400);
      for (const [i, a] of shells) { const m = camX + W * (.16 + .7 * hash(i * 3)), y = 66 + 60 * hash(i * 5), r = (calm ? .8 : 1 - (1 - a) ** 3) * (62 + 26 * hash(i)), col = ['#ffd24a', '#ff7a8a', '#7ae0ff', '#a8f07a'][Math.abs(i) % 4]; c.globalAlpha = calm ? .7 : Math.min(1, 1.6 * (1 - a)); c.fillStyle = col; c.beginPath(); for (let k = 0; k < 26; k++) { const q = k / 26 * 6.283 + i, d = r * (k % 2 ? 1 : .6); const px = m + Math.cos(q) * d, py = y + Math.sin(q) * d + 16 * a * a; c.moveTo(px + 3, py); c.arc(px, py, 3, 0, 7); } c.fill(); } c.globalAlpha = 1;
    }
    if (k === 'night') { // stars, a thin moon, and the dark all round; every fire shows from far away
      c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * .8 + i)); c.fillRect(camX + hash(i + 200) * W, 26 + hash(i + 300) * 110, 2.2, 2.2); } c.globalAlpha = 1; const mx = camX + W * .84; c.save(); c.beginPath(); c.arc(mx, 74, 21, 0, 7); c.fillStyle = '#fff3c4'; c.fill(); c.beginPath(); c.arc(mx + 10, 69, 18, 0, 7); c.fillStyle = '#4a5488'; c.fill(); c.restore();
      c.fillStyle = WILD.dark(c, p.x, p.y, W, Math.max(230, Math.min(q.see || 700, W * .8)), 1, '14,16,52'); c.fillRect(camX, 0, W, 400);
      for (const f of L.fires) { if (f.x < camX - 80 || f.x > camX + W + 80) continue; const g = c.createRadialGradient(f.x, GY - 24, 4, f.x, GY - 24, 74); g.addColorStop(0, 'rgba(255,214,120,.85)'); g.addColorStop(.3, 'rgba(255,150,60,.4)'); g.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = g; c.fillRect(f.x - 74, GY - 98, 148, 148); }
      const nx = L.fires.find(f => f.x > camX + W - 20); if (nx && !p.fin) { c.save(); c.globalAlpha = .5 + .3 * Math.sin(t * 4); c.fillStyle = '#ffb040'; c.beginPath(); c.arc(camX + W - 14, GY - 30, 9, 0, 7); c.fill(); c.restore(); }
    }
    if (k === 'heat' || k === 'snow' || k === 'night') bar(c, camX, k, q.body);
  }
  function sign(c, x, y, s, col) { c.save(); c.textAlign = 'center'; c.font = '700 17px Fredoka, sans-serif'; c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = INK; c.fillStyle = col; c.strokeText(s, x, y); c.fillText(s, x, y); c.restore(); }
  // What to press, on a sign that looks like the yellow button itself.
  const coverText = () => matchMedia('(hover:none) and (pointer:coarse)').matches ? 'Tap Cover up!' : A11Y.get('noKeys') ? 'Press Shift to cover up!' : 'Press E to cover up!';
  function button(c, x, y, s, t) { c.save(); c.textAlign = 'center'; c.font = '700 19px Fredoka, sans-serif'; const w = c.measureText(s).width + 34, g = A11Y.calm() ? 0 : 2 + 2 * Math.sin(t * 7); c.lineWidth = 3; c.strokeStyle = INK; c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(x - w / 2 - 4 - g, y - 25 - g, w + 8 + 2 * g, 44 + 2 * g, 24); c.fill(); c.stroke(); c.fillStyle = '#f2b822'; c.beginPath(); c.roundRect(x - w / 2, y - 21, w, 36, 18); c.fill(); c.fillStyle = '#3a1a00'; c.fillText(s, x, y + 4); c.restore(); }
  function mark(c, x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 6) * 3); c.rotate(Math.PI / 4); c.fillStyle = '#b8732a'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-12, -12, 24, 24, 4); c.fill(); c.stroke(); c.rotate(-Math.PI / 4); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 16px Fredoka, sans-serif'; c.fillText('!', 0, 6); c.restore(); }
  function puffs(c, x, y, w) { // a cloud, and the soft shade under it
    c.save(); c.fillStyle = 'rgba(28,26,70,.13)'; c.beginPath(); c.moveTo(x - w * .8, y); c.lineTo(x + w * .8, y); c.lineTo(x + w * 1.25, GY); c.lineTo(x - w * 1.25, GY); c.closePath(); c.fill();
    const path = m => { c.beginPath(); for (const [a, b, r] of [[-.72, 2, 17], [-.36, -9, 26], [.08, -15, 31], [.46, -7, 25], [.78, 3, 16]]) { c.moveTo(x + a * w + r + m, y + b); c.arc(x + a * w, y + b, r + m, 0, 7); } c.rect(x - .72 * w, y, 1.5 * w, 18 + m); c.fill(); }; c.fillStyle = INK; path(2.4); c.fillStyle = '#fff'; path(0); c.restore(); }
  return { lay, rafts, raft, float, rise, step, power, dustNear, covered, button, wind, speed, rival, backdrop, back, front, over, kindOf, regAt };
})();
