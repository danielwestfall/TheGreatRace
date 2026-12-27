// Lantern drop: drop lanterns into a box; two of the same animal join and make the next animal in the race, from first to twelfth.
// The twelve come from the telling in use, so each telling has its own set. The physics are round balls only, worked out in fixed small steps.
(() => {
  const M = MINI, esc = M.esc, hit = M.hit, RM = M.RM, data = M.store;
  const W = 400, H = 560, L = 10, R = W - 10, FLOOR = H - 12, TOP = 52, LINE = 112; // the box, where lanterns hang, and the line they must stay under
  const SIZE = [16, 21, 26, 32, 38, 44, 50, 57, 64, 71, 78, 86];
  const COL = ['#8fa6ba', '#b06a3a', '#f08a24', '#f7b4cc', '#1f9e74', '#9ccc4a', '#b8322a', '#f0e2b0', '#d9a520', '#e8414a', '#3a7ad0', '#ff86ae'];
  const DROPS = 5, G = 1500, STEP = 1 / 120, FULL = 3, HORSE = 6, SMALL = 3, MAXF = 3; // DROPS: only the first five animals are dropped. FULL: seconds over the line. SMALL: a firecracker pops the first three animals.
  const points = t => (t + 1) * (t + 2) / 2;
  const clean = s => String(s).replace(/\*+$/, ''), a = n => (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n, many = n => n.replace(/(ox|mouse|\w+)$/i, w => ({ ox: 'oxen', mouse: 'mice', sheep: 'sheep', buffalo: 'buffalo', deer: 'deer' }[w.toLowerCase()] || w + 's').replace(/^./, x => /^[A-Z]/.test(w) ? x.toUpperCase() : x));
  let kept = null; // a game that was left half way is still here when the player comes back to it

  function lanterns(root) {
    const T = TELL.T, ids = T.sprites, names = T.lineup.map(clean), tid = T.id;
    root.innerHTML = '<div class="ln"><div class="ln-hud"><p class="ln-n"><span>Score</span><b class="ln-score">0</b></p><p class="ln-n"><span>Best</span><b class="ln-best">0</b></p><p class="ln-n ln-nx"><span>Next up</span><canvas class="ln-next" width="88" height="88" role="img" aria-label="Next up"></canvas></p><button class="btn ghost small-btn ln-new">Start again</button></div>' +
      '<ol class="ln-chain" aria-label="The order of the lanterns, smallest to biggest">' + ids.map((id, i) => '<li style="--c:' + COL[i] + '" title="' + esc(names[i]) + '"><img alt="' + esc(names[i]) + '" src="' + M.pic(id) + '"><span aria-hidden="true">' + esc(names[i]) + '</span></li>').join('') + '</ol>' +
      '<p class="ln-msg" role="status"></p>' +
      '<div class="ln-play"><canvas class="ln-cv" role="img" aria-label="A box of round lanterns, each with an animal on it"></canvas>' +
      '<div class="ln-pads"><button class="ar-pad" data-a="left" aria-label="Move left">\u25c0</button><button class="ar-pad" data-a="drop">Drop <kbd>Space</kbd></button><button class="ar-pad" data-a="right" aria-label="Move right">\u25b6</button><button class="ar-pad ln-fire" data-a="fire"><span class="ln-ft">Firecracker</span> <b class="ln-fn"></b> <kbd>F</kbd></button><button class="ar-pad ln-swap" data-a="swap" hidden><img alt=""><span class="ln-ft">Swap with the next one</span> <b class="ln-sn"></b> <kbd>E</kbd></button></div></div></div>';
    const $ = s => root.querySelector(s), cv = $('.ln-cv'), c = cv.getContext('2d'), nx = $('.ln-next'), fire = $('.ln-fire');
    const S = {}; let raf = 0, last = 0, acc = 0, shown = '', sure = 0;
    const say = t => { $('.ln-msg').textContent = t; };
    const pick = () => S.queue && S.queue.length ? S.queue.shift() : Math.floor(Math.random() * (S.n < 3 ? 3 : DROPS));
    function reset(o) {
      for (const k of Object.keys(S)) delete S[k];
      Object.assign(S, { balls: [], x: W / 2, hold: 0, next: 0, wait: 0, score: 0, n: 0, made: 0, chain: 0, top: 0, fires: 1, fired: 0, full: 0, t: 0, fx: [], in: {}, run: true, over: false, won: false, bang: 0 }, o || {});
      S.hold = pick(); S.next = pick(); acc = 0; shown = ''; hud();
      if (!S.practice) { fu = LUCK.bring('fu'); S.swaps = fu ? fu.times : 0; } swaps();
    }
    const ball = (t, x, y, o) => Object.assign({ t, x, y, vx: 0, vy: 0, r: SIZE[t], a: 0, w: 0, age: 0 }, o);

    // ---- one small step of the world
    function step(dt) {
      const B = S.balls; S.t += dt; S.wait = Math.max(0, S.wait - dt); S.bang = Math.max(0, S.bang - dt);
      const go = (S.in.right ? 1 : 0) - (S.in.left ? 1 : 0); if (go) aim(S.x + go * 300 * dt);
      for (const b of B) { b.age += dt; if (b.r < SIZE[b.t]) b.r = Math.min(SIZE[b.t], b.r + (SIZE[b.t] - b.from) * dt / .14); b.vy += G * dt; b.px = b.x; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.touch = 0; }
      const met = [];
      for (let k = 0; k < 8; k++) {
        for (let i = 0; i < B.length; i++) { const p = B[i];
          for (let j = i + 1; j < B.length; j++) { const q = B[j], dx = q.x - p.x, dy = q.y - p.y, rr = p.r + q.r; if (Math.abs(dx) >= rr || Math.abs(dy) >= rr) continue;
            const d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue;
            if (p.t === q.t && !p.gone && !q.gone) { p.gone = q.gone = 1; met.push([p, q]); }
            const d = Math.sqrt(d2) || .01, nX = d2 ? dx / d : 1, nY = dy / d, push = (rr - d) * .9, mp = p.r * p.r, mq = q.r * q.r, kp = mq / (mp + mq);
            p.x -= nX * push * kp; p.y -= nY * push * kp; q.x += nX * push * (1 - kp); q.y += nY * push * (1 - kp);
            if (k === 7) { const tv = (q.vx - p.vx) * -nY + (q.vy - p.vy) * nX, f = tv * .06; p.fx = (p.fx || 0) - nY * f * kp; p.fy = (p.fy || 0) + nX * f * kp; q.fx = (q.fx || 0) + nY * f * (1 - kp); q.fy = (q.fy || 0) - nX * f * (1 - kp); p.touch = q.touch = 1; } } }
        for (const b of B) { if (b.x < L + b.r) b.x = L + b.r; if (b.x > R - b.r) b.x = R - b.r; if (b.y > FLOOR - b.r) { b.y = FLOOR - b.r; b.floor = 1; } }
      }
      for (const b of B) { // the speed is how far it really moved; friction and air take a little away
        b.vx = (b.x - b.px) / dt * .999 + (b.fx || 0); b.vy = Math.max(-500, (b.y - b.py) / dt + (b.fy || 0)); b.fx = b.fy = 0;
        if (b.floor) { b.vx *= .985; b.w += (b.vx / b.r - b.w) * .3; } else if (b.touch) { b.vx *= .996; b.w *= .97; } b.floor = 0;
        if (Math.abs(b.vx) < 3 && b.touch) b.vx *= .8; b.a += b.w * dt;
      }
      for (const [p, q] of met) join(p, q);
      if (met.length) S.balls = S.balls.filter(b => !b.gone);
      const high = S.balls.some(b => b.age > .8 && b.y - b.r < LINE);
      S.full = high ? S.full + dt : Math.max(0, S.full - dt * 2);
      if (S.full >= FULL && !S.practice) finish();
    }
    function join(p, q) {
      const t = p.t + 1, x = (p.x * q.r + q.x * p.r) / (p.r + q.r), y = (p.y + q.y) / 2; S.made++; S.chain++;
      const got = points(t) * Math.min(S.chain, 5); S.score += got;
      S.fx.push({ k: 'pop', x, y, r: p.r, col: COL[p.t], life: 1 }, { k: 'txt', x, y: y - 8, s: '+' + got + (S.chain > 1 ? '  \u00d7' + Math.min(S.chain, 5) : ''), life: 1 });
      if (t >= ids.length) { S.fires = MAXF; S.fx.push({ k: 'big', s: 'Two ' + many(names[11]) + '!', life: 2.4 }); say('Two ' + many(names[11]) + ' together! They float away, and you have three firecrackers.'); hit('gong'); return hud(); }
      S.balls.push(ball(t, x, y, { r: p.r, from: p.r, vx: (p.vx + q.vx) / 2, vy: Math.min(0, (p.vy + q.vy) / 2), a: 0 }));
      hit(t > 6 ? 'gong' : t > 3 ? 'drum' : 'chime', .35 + t * .05);
      let line = '';
      if (t === HORSE && S.fires < MAXF && !S.practice) { S.fires++; line = ' You also get a firecracker.'; S.fx.push({ k: 'txt', x, y: y + 22, s: '+1 firecracker', w: 92, life: 1.6 }); }
      if (t > S.top) { S.top = t; say('Two ' + many(names[t - 1]) + ' made ' + a(names[t]) + '.' + line); if (t > 4) S.fx.push({ k: 'big', s: names[t] + '!', life: 1.6 }); } else if (line) say(line.trim());
      if (t === ids.length - 1 && !S.won) { S.won = true; hit('cym'); say('You made the ' + names[t] + '! All twelve animals are here. Keep going for a higher score.'); if (!S.practice) cv.insertAdjacentHTML('afterend', M.bits(46)); setTimeout(() => root.querySelectorAll('.win-bits').forEach(e => e.remove()), 6000); }
      hud();
    }

    // ---- what the player does
    // The upside-down fu from Raise a zodiac animal (js/luck.js): change the held lantern for the next one.
    let fu = null; const sw = $('.ln-swap');
    function swaps() { const n = S.practice || S.over ? 0 : S.swaps || 0; sw.hidden = !n; if (n) { sw.querySelector('img').src = RAISE.PICS.charm('fu', !!(fu && fu.gold)); $('.ln-sn').textContent = n; } }
    function swap() { if (!S.run || S.practice || !S.swaps || S.hold === S.next) return; S.swaps--; if (fu) fu.use(); [S.hold, S.next] = [S.next, S.hold]; aim(S.x); S.fx.push({ k: 'txt', x: S.x, y: TOP + 60, s: 'Swapped!', w: 60, life: 1.4 }); hit('click', .6); hud(); swaps(); if (sw.hidden) $('[data-a=drop]').focus({ preventScroll: true }); }
    function aim(x) { const r = SIZE[S.hold]; S.x = Math.max(L + r + 1, Math.min(R - r - 1, x)); }
    function drop() {
      if (!S.run || S.wait > 0 || A11Y.open) return; aim(S.x);
      S.balls.push(ball(S.hold, S.x + (Math.random() - .5) * .6, TOP, { vy: 120 })); S.n++; S.chain = 0; S.wait = .5; S.hold = S.next; S.next = pick(); aim(S.x); hit('click', .6); hud();
    }
    function bang() {
      if (!S.run || A11Y.open) return; if (!S.fires) return say('No firecrackers left. Make ' + a(names[HORSE]) + ' to get one.');
      const gone = S.balls.filter(b => b.t < SMALL); if (!gone.length) return say('There is no ' + names[0] + ', ' + names[1] + ' or ' + names[2] + ' to pop. Save your firecracker.');
      S.fires--; S.fired++; S.bang = .5; S.balls = S.balls.filter(b => b.t >= SMALL); for (const b of S.balls) { b.vy -= 260; b.vx += (Math.random() - .5) * 160; }
      gone.forEach(b => S.fx.push({ k: 'pop', x: b.x, y: b.y, r: b.r * 1.6, col: '#ffd24a', life: 1 })); S.fx.push({ k: 'big', s: 'Bang!', life: 1 }); S.full = 0;
      hit('drum'); hit('cym'); say('Bang! Every ' + names[0] + ', ' + names[1] + ' and ' + names[2] + ' is gone.'); hud();
    }
    function finish() {
      S.run = false; S.over = true; kept = null; S.in = {};
      const was = (data.lanterns && data.lanterns.best) || 0, nb = S.score > was; if (nb) { data.lanterns = { best: S.score }; M.keep(); }
      hud(); hit(S.won ? 'gong' : 'low'); say('The box is full. Score ' + S.score + '.');
      M.winner({ title: S.won ? 'You won!' : nb && was ? 'New best!' : 'Well done!', text: 'The box is full. You got as far as the ' + names[S.top] + ' and scored ' + S.score + (nb ? was ? ', beating your best of ' + was + '.' : '.' : '. Your best is ' + was + '.'), animal: ids[S.top], look: 'See the box', again: begin, back: () => $('.ln-new') });
    }

    // ---- the picture
    const FACE = {};
    function face(i, px) { // one lantern, drawn once for each size
      const k = i + '|' + px + '|' + (ASSETS.sprite(ids[i]) ? 'art' : ASSETS.waiting(ids[i]) ? 'wait' : 'drawn'); if (FACE[k]) return FACE[k];
      const g = document.createElement('canvas'); g.width = g.height = px; const x = g.getContext('2d'), r = px / 2; x.translate(r, r); x.scale(r / 50, r / 50);
      const o = x.createRadialGradient(-14, -16, 4, 0, 0, 50); o.addColorStop(0, '#fff'); o.addColorStop(.45, COL[i]); o.addColorStop(1, COL[i]); x.fillStyle = o; x.beginPath(); x.arc(0, 0, 47.5, 0, 7); x.fill();
      x.save(); x.clip(); x.strokeStyle = 'rgba(60,10,16,.2)'; x.lineWidth = 2; for (const e of [16, 34]) { x.beginPath(); x.ellipse(0, 0, e, 48, 0, 0, 7); x.stroke(); }
      x.fillStyle = '#f2c230'; x.fillRect(-20, -50, 40, 10); x.fillRect(-20, 40, 40, 10); x.restore();
      const s = document.createElement('canvas'); s.width = s.height = 384; const y = s.getContext('2d', { willReadFrequently: true }); y.scale(3, 3); y.translate(64, 96); y.scale(.9, .9); // the animal, cut to its own edges so that small ones fill their lantern too
      try { PLUSH.draw(y, ids[i], 0, 0, 0, { run: false, static: true }); const d = y.getImageData(0, 0, 384, 384).data; let x0 = 384, x1 = 0, y0 = 384, y1 = 0; for (let v = 0; v < 384; v += 2) for (let u = 0; u < 384; u += 2) if (d[(v * 384 + u) * 4 + 3] > 40) { x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
        const w = x1 - x0, h = y1 - y0, z = 93 / Math.hypot(w, h); if (w > 0) x.drawImage(s, x0, y0, w, h, -w * z / 2, -h * z / 2, w * z, h * z); } catch (e) {}
      x.strokeStyle = '#3a1210'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 48, 0, 7); x.stroke();
      return FACE[k] = g;
    }
    const lamp = (i, x, y, r, ang) => { const px = Math.max(24, Math.ceil(SIZE[i] * 2 * K / 8) * 8); c.save(); c.translate(x, y); c.rotate(ang); c.drawImage(face(i, px), -r, -r, r * 2, r * 2); c.restore(); };
    const word = (s, x, y, z, col) => { c.font = '700 ' + z + 'px Fredoka, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z / 4; c.strokeStyle = '#4a0a14'; c.strokeText(s, x, y); c.fillStyle = col || '#fff'; c.fillText(s, x, y); };
    let K = 1, BACK = null;
    function back() {
      BACK = document.createElement('canvas'); BACK.width = cv.width; BACK.height = cv.height; const x = BACK.getContext('2d'); x.scale(K, K);
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1746'); g.addColorStop(.55, '#4a1f58'); g.addColorStop(1, '#7a2440'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff6c8'; for (let i = 0; i < 42; i++) { x.globalAlpha = .25 + i % 4 * .14; x.beginPath(); x.arc(i * 97 % W, 8 + i * 61 % 300, 1 + i % 3 * .5, 0, 7); x.fill(); } x.globalAlpha = 1;
      x.fillStyle = 'rgba(20,10,40,.45)'; for (const [u, w, h] of [[-20, 130, 90], [84, 110, 130], [180, 120, 100], [286, 140, 140]]) { x.fillRect(u + 14, H - h, w - 28, h); x.beginPath(); x.moveTo(u, H - h + 6); x.quadraticCurveTo(u + 22, H - h - 4, u + w / 2, H - h - 34); x.quadraticCurveTo(u + w - 22, H - h - 4, u + w, H - h + 6); x.fill(); } // rooftops
      x.strokeStyle = '#d4a017'; x.lineWidth = 5; x.beginPath(); x.moveTo(L - 3, LINE - 26); x.lineTo(L - 3, FLOOR + 3); x.lineTo(R + 3, FLOOR + 3); x.lineTo(R + 3, LINE - 26); x.stroke(); x.fillStyle = '#c8102e'; x.fillRect(0, FLOOR + 5, W, H);
    }
    function draw() {
      const w = cv.clientWidth, d = Math.min(2.5, devicePixelRatio || 1), pw = Math.max(1, Math.round(w * d)); if (!w) return;
      if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * H / W); K = pw / W; BACK = null; for (const k in FACE) delete FACE[k]; } if (!BACK) back();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(BACK, 0, 0); c.setTransform(K, 0, 0, K, 0, 0);
      const near = S.full > .4, blink = near && (RM() || Math.sin(S.t * 12) > -.2);
      c.setLineDash([10, 8]); c.lineWidth = near ? 5 : 2.5; c.strokeStyle = blink ? '#ff5a4a' : 'rgba(255,226,145,.7)'; c.beginPath(); c.moveTo(L, LINE); c.lineTo(R, LINE); c.stroke(); c.setLineDash([]);
      if (S.run) { const r = SIZE[S.hold]; if (S.wait <= .25) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.setLineDash([3, 8]); c.beginPath(); c.moveTo(S.x, TOP + r); c.lineTo(S.x, FLOOR); c.stroke(); c.setLineDash([]); lamp(S.hold, S.x, TOP, r, 0); } }
      for (const b of S.balls) { lamp(b.t, b.x, b.y, b.r, RM() ? 0 : b.a); if (near && b.y - b.r < LINE && b.age > .8 && blink) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 5; c.beginPath(); c.arc(b.x, b.y, b.r + 2, 0, 7); c.stroke(); } }
      for (const f of S.fx) { const k = Math.max(0, Math.min(1, f.life));
        if (f.k === 'pop') { c.globalAlpha = k; c.strokeStyle = f.col; c.lineWidth = 6 * k; c.beginPath(); c.arc(f.x, f.y, f.r * (1 + (RM() ? .3 : (1 - k) * 1.1)), 0, 7); c.stroke(); if (!RM()) for (let i = 0; i < 8; i++) { const q = i * .785, z = f.r * (.8 + (1 - k) * 1.8); c.fillStyle = i % 2 ? '#ffe08a' : f.col; c.beginPath(); c.arc(f.x + Math.cos(q) * z, f.y + Math.sin(q) * z, 4 * k, 0, 7); c.fill(); } }
        else if (f.k === 'txt') { c.globalAlpha = Math.min(1, k * 2); word(f.s, Math.max(f.w || 60, Math.min(W - (f.w || 60), f.x)), f.y - (RM() ? 0 : (1 - k) * 34), 21, '#ffe08a'); }
        else { c.globalAlpha = Math.min(1, k * 2); word(f.s, W / 2, 190, f.s.length > 12 ? 38 : 54, '#ffe08a'); } }
      c.globalAlpha = 1;
      if (near && !S.over) word(S.practice ? 'Too full!' : 'Too full! ' + Math.max(1, Math.ceil(FULL - S.full)), W / 2, 262, 34, '#ffb3a8');
    }
    function hud() {
      const b = Math.max((data.lanterns && data.lanterns.best) || 0, S.practice ? 0 : S.score), k = [S.score, b, S.next, S.fires, S.top].join();
      if (k === shown) return; shown = k; $('.ln-score').textContent = S.score; $('.ln-best').textContent = b;
      nx.setAttribute('aria-label', names[S.next]); const x = nx.getContext('2d'); x.clearRect(0, 0, 88, 88); x.drawImage(face(S.next, 88), 0, 0);
      $('.ln-fn').textContent = '\u00d7' + S.fires; fire.classList.toggle('none', !S.fires); root.querySelectorAll('.ln-chain li').forEach((e, i) => e.classList.toggle('on', i <= S.top && (i > 0 || S.n > 0)));
    }
    function loop(now) {
      const dt = Math.min(.05, (now - (last || now)) / 1000) * A11Y.speed(); last = now;
      if (S.run) { acc += dt; while (acc >= STEP && S.run) { acc -= STEP; step(STEP); } }
      if (!A11Y.open) S.fx = S.fx.filter((f, i) => (f.life -= dt * 1.1) > 0 && !(f.k === 'big' && S.fx.some((o, j) => j > i && o.k === 'big')));
      const want = S.run && S.full > .4 && S.fires > 0 && S.balls.some(b => b.t < SMALL); if (want !== fire.classList.contains('glow')) { fire.classList.toggle('glow', want); if (want && !S.practice) say('Nearly full! Press Firecracker to pop the small lanterns.'); }
      draw(); raf = requestAnimationFrame(loop);
    }

    // ---- keys, touch and buttons
    const at = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; }; let held = false;
    cv.addEventListener('pointerdown', e => { if (e.button) return; held = true; aim(at(e)); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (held || e.pointerType === 'mouse') aim(at(e)); });
    cv.addEventListener('pointerup', e => { if (!held) return; held = false; aim(at(e)); drop(); }); cv.addEventListener('pointercancel', () => { held = false; });
    const press = (k, rep) => { if (!S.run || A11Y.open) return; if (k === 'drop') { if (!rep) drop(); } else if (k === 'swap') { if (!rep) swap(); } else if (k === 'fire') { if (!rep) bang(); } else { if (!rep) aim(S.x + (k === 'left' ? -8 : 8)); S.in[k] = true; } };
    const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'drop', ArrowDown: 'drop', KeyF: 'fire', KeyE: 'swap' };
    const key = e => { const k = KEY[e.code]; if (!k || A11Y.quiet(e) || e.ctrlKey || e.metaKey || e.altKey || !S.run || document.querySelector('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.code === 'Space' && /^(BUTTON|A|SUMMARY)$/.test(document.activeElement.tagName) && !document.activeElement.classList.contains('ar-pad')) return; e.preventDefault(); press(k === 'drop' && e.code === 'Space' && document.activeElement === fire ? 'fire' : k, e.repeat); };
    const up = e => { const k = KEY[e.code]; if (k && S.in) S.in[k] = false; }, let0 = () => { S.in = {}; held = false; };
    document.addEventListener('keydown', key); document.addEventListener('keyup', up); addEventListener('blur', let0); document.addEventListener('visibilitychange', let0);
    root.querySelectorAll('.ar-pad').forEach(b => { const k = b.dataset.a;
      b.addEventListener('pointerdown', e => { if (e.button) return; if (k === 'left' || k === 'right') press(k); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(v => b.addEventListener(v, () => { S.in[k] = false; }));
      b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); press(k, e.repeat); } }); b.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.in[k] = false; } });
      b.addEventListener('click', e => { if (k === 'drop' || k === 'fire' || k === 'swap') press(k); else if (e.detail === 0) { aim(S.x + (k === 'left' ? -24 : 24)); } }); }); // a click with no pointer: screen readers, switches and voice control
    const nw = $('.ln-new'), calm = () => { sure = 0; nw.textContent = 'Start again'; };
    nw.onclick = () => { if (S.over || !S.n || sure) { begin(); return; } sure = 1; nw.textContent = 'Sure? Press again'; setTimeout(calm, 3500); };
    function begin() { calm(); root.querySelectorAll('.win-bits').forEach(e => e.remove()); reset(); say('Move, then drop. Two of the same animal join.'); if (!M.TOUCH()) root.querySelector('[data-a="drop"]').focus({ preventScroll: true }); requestAnimationFrame(() => M.show($('.ln-hud'), $('.ln-play'))); }
    const redo = () => { shown = ''; BACK = null; hud(); }; addEventListener('assets:ready', redo);
    if (kept && kept.tid === tid) { reset(); Object.assign(S, kept.S, { in: {}, fx: [] }); shown = ''; hud(); say('Your last game is still here. Carry on!'); } else { reset(); say('Move, then drop. Two of the same animal join.'); }
    raf = requestAnimationFrame(loop);
    setTimeout(() => cv.isConnected && !document.querySelector('.coach') && M.show($('.ln-hud'), $('.ln-play')), 120); // straight to the box, except when the guide is opening
    let mine = null; // the real game waits while the guide sets up its own
    return { root, S, names, begin, step, drop, bang, aim,
      practice(list, queue, o) { if (!S.practice && S.n && !S.over) mine = Object.assign({}, S); reset(Object.assign({ practice: true, queue: queue.slice(), balls: list.map(([t, x, y]) => ball(t, x, y === undefined ? FLOOR - SIZE[t] : y)) }, o)); say(''); },
      endPractice() { if (!S.practice) return; reset(); if (mine) { Object.assign(S, mine, { in: {}, fx: [] }); mine = null; } shown = ''; hud(); swaps(); say('Move, then drop. Two of the same animal join.'); },
      stop() { if (S.run && S.n && !S.practice) kept = { tid, S: Object.assign({}, S) }; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); document.removeEventListener('keyup', up); removeEventListener('blur', let0); document.removeEventListener('visibilitychange', let0); removeEventListener('assets:ready', redo); } };
  }

  M.add({ id: 'lanterns', group: 'more', name: 'Lantern drop', han: '叠灯笼', from: 'Join the twelve animals in order', pic: 'dragon', unit: ' points',
    blurb: 'Drop lanterns into the box. Two of the same animal join and make the next one. Can you get from the first animal to the twelfth?',
    about: ['The lanterns grow in the order of the race: the first animal is the smallest and the twelfth is the biggest. The order comes from the telling you have chosen, so the animals change when you choose another telling.', 'Lanterns are hung for the New Year and shown at the Lantern Festival, on the fifteenth day of the first month. Firecrackers are set off at the New Year because their noise was believed to frighten away evil spirits. In one legend it frightened the monster Nian.'],
    ours: 'Lanterns that join are our game, not a New Year custom. It belongs to a well-known kind of puzzle where matching things are dropped together to make bigger ones. The sizes, the points and what a firecracker does are ours too.',
    src: [['Shanghai government: The Lantern Festival', 'https://english.shanghai.gov.cn/en-KeyDatesAndCustoms/20260122/e6bf3e0801514c808f6b3d1545a88a3c.html'], ['David K. Jordan, UC San Diego: The tale of Demon Nián', 'https://pages.ucsd.edu/~dkjordan/chin/chtales/story201.html'], ['National Library Board, Singapore: Firecrackers', 'https://eresources.nlb.gov.sg/infopedia/articles/SIP_749_2005-01-11.html']] }, lanterns, [
    { t: 'Two of the same make the next', hl: '.ln-chain', enter: c => c.practice([], [0, 0, 0]), b: c => '<p>Each lantern has an animal on it. When two of the <b>same animal</b> touch, they join and become the <b>next animal in the race</b>.</p><p>Two ' + esc(many(c.names[0])) + ' make ' + a(esc(c.names[1])) + '. The last and biggest is the ' + esc(c.names[11]) + '.</p>' },
    { t: 'Drop a lantern', hl: '.ln-play', enter: c => c.practice([[0, 200]], [0, 0, 0, 0, 0, 0, 0, 0]), tb: '<p>Tap the box where you want the lantern to fall. You can also slide your finger first, then let go.</p>', b: '<p>Point where you want the lantern to fall and click. With a keyboard, use <kbd>\u2190</kbd> <kbd>\u2192</kbd> to move and <kbd>Space</kbd> to drop.</p>', todo: 'Drop yours onto the one in the box.', done: 'They joined and made the next animal.', until: c => c.S.made >= 1 },
    { t: 'Start a chain', hl: '.ln-play', enter: c => c.practice([[1, 58], [2, 36, 486], [0, 95], [7, 156], [11, 303]], [0, 0, 0, 0, 0, 0, 0, 0]), b: '<p>A new animal joins again at once if its twin is next to it. Each join in a row is worth more: \u00d72, \u00d73. Drop yours <b>into the gap</b>, onto the smallest one.</p>', todo: 'Make 3 joins.', done: 'One drop, three joins! Keep neighbours side by side.', until: c => c.S.made >= 3 },
    { t: 'Stay under the line', hl: '.ln-play', enter: c => c.practice([[9, 81], [8, 222], [7, 333], [10, 150, 370], [6, 332, 385], [5, 250, 300]], [1, 2, 0]), b: '<p>If a lantern stays above the <b>dashed line</b> for three seconds, the box is full and the game ends. Nothing hurries you: take as long as you like over each drop.</p>' },
    { t: 'Light a firecracker', hl: '.ln-fire', focus: '.ln-fire', enter: c => c.practice([[7, 80], [0, 158], [2, 203], [1, 253], [6, 328]], [3, 4, 3], { fires: 1 }), b: c => '<p>Too many small ones? A firecracker pops <b>every ' + esc(c.names[0]) + ', ' + esc(c.names[1]) + ' and ' + esc(c.names[2]) + '</b>. You start with one, and get another when you make ' + a(esc(c.names[HORSE])) + '.</p>', todo: 'Press Firecracker.', done: 'Bang! Firecrackers are said to frighten evil spirits away.', until: c => c.S.fired > 0 },
    { t: 'You are ready!', b: c => '<p>Try to make the ' + esc(c.names[11]) + ', and beat your best score. Tip: keep the big ones low and to one side.</p>', endLabel: 'Play' }
  ]);
})();
