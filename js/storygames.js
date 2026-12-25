// Games from the stories: the raft, the river crossing, the stepping stones, the rain and the Cat's swim.
// They share one small arcade engine: a canvas, keys and touch pads, a practice mode for the guide.
(() => {
  const M = MINI, esc = M.esc, hit = M.hit, RM = M.RM, data = M.store;
  const W = 960, H = 460, rnd = (a, b) => a + Math.random() * (b - a);
  const sp = (c, id, x, y, t, s, st = {}) => { c.save(); c.translate(x, y); c.scale(s, s); PLUSH.draw(c, id, 0, 0, t, st); c.restore(); };
  const save = (id, v, low) => { data[id] = data[id] || {}; const b = data[id].best; const nb = b === undefined || (low ? v < b : v > b); if (nb) { data[id].best = v; M.keep(); } return nb; };

  function arcade(root, cfg) {
    const pads = cfg.actions.map(a => '<button class="ar-pad" data-a="' + a.id + '"' + (a.say ? ' aria-label="' + a.say + '"' : '') + '>' + a.label + (a.kl ? ' <kbd>' + a.kl + '</kbd>' : '') + '</button>').join('');
    root.innerHTML = '<div class="row ar-top"><button class="btn" data-start>Start</button></div><p class="small ar-help">' + cfg.help + '</p>' +
      '<div class="ar-stage"><canvas class="ar-cv" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(cfg.aria) + '"></canvas><div class="ar-card"><h3>' + esc(cfg.name) + '</h3><p>' + esc(cfg.goal) + '</p><button class="btn ar-go">Start</button></div></div><div class="ar-pads" data-n="' + cfg.actions.length + '" style="grid-template-columns:repeat(' + Math.min(cfg.actions.length, 5) + ',1fr)">' + pads + '</div><p class="ar-msg" aria-live="polite"></p>';
    const cv = root.querySelector('canvas'), c = cv.getContext('2d'), msgEl = root.querySelector('.ar-msg'), card = root.querySelector('.ar-card'), top = root.querySelector('.ar-top');
    // The card on the picture: what to do and Start, and after a game what happened and Play again.
    const cardUp = (h, p, b) => { card.querySelector('h3').textContent = h; card.querySelector('p').textContent = p; card.querySelector('button').textContent = b; card.hidden = false; top.hidden = true; };
    const cardDown = () => { root.querySelectorAll('.win-bits').forEach(e => e.remove()); card.classList.remove('won'); card.hidden = true; top.hidden = false; };
    const KEY = {}; cfg.actions.forEach(a => a.keys.forEach(k => KEY[k] = a.id));
    const S = {}; let raf = 0, last = 0, live = 0;
    const say = t => { msgEl.textContent = t; };
    const over = (h, t, won) => { S.run = false; S.over = true; say(t); cardUp(h, t, 'Play again'); card.classList.toggle('won', !!won); if (won) card.insertAdjacentHTML('beforebegin', M.bits(40)); const b = card.querySelector('button'); b.disabled = true; setTimeout(() => { b.disabled = false; if (S.over && (!document.activeElement || document.activeElement === document.body || root.contains(document.activeElement))) b.focus({ preventScroll: true }); }, 700); }; // the pause keeps a last tap in the game from starting a new one
    const api = { say, end(t) { over(cfg.endless ? 'Well done!' : 'You won!', t, true); hit('gong'); }, lose(t) { over('So close!', t); } };
    function reset(opts) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { in: {}, tap: {}, t: 0, run: true, over: false, fx: [] }, opts || {}); cfg.init(S); }
    function loop(now) {
      const real = Math.min(.05, (now - (last || now)) / 1000), dt = real * A11Y.speed(); last = now;
      if (!A11Y.open && (S.run || !RM())) live += real; // with less motion, the picture waits for Start
      TS = Math.max(1, Math.min(1.9, 680 / (cv.clientWidth || W)));
      if (S.run && S.wait > 0) { const n = Math.ceil(S.wait / .7); S.wait -= dt; if (n !== S.cnt) { S.cnt = n; hit('tick'); } }
      else if (S.run) { S.t += dt; cfg.step(S, dt, api); }
      S.tap = {}; S.fx = (S.fx || []).filter(f => (f.life -= dt) > 0);
      cfg.draw(c, S, live); if (S.run && S.wait > 0) { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(W / 2, 170, 62, 0, 7); c.fill(); txt(c, String(Math.ceil(S.wait / .7)), W / 2, 198, 78 / TS, '#b3001b'); }
      raf = requestAnimationFrame(loop);
    }
    const down = (a, rep) => { if (!S.run || A11Y.open) return; S.in[a] = true; if (!rep && !(S.wait > 0)) S.tap[a] = true; }; // held through the countdown counts from its end
    const key = e => { const a = KEY[e.code]; if (!a || A11Y.quiet(e) || !S.run || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.code === 'Space' && document.activeElement.tagName === 'BUTTON' && !document.activeElement.classList.contains('ar-pad')) return; e.preventDefault(); down(a, e.repeat); };
    const up = e => { const a = KEY[e.code]; if (a) S.in[a] = false; };
    const drop = () => { if (S.in) S.in = {}; }; // another window took the key-up: let everything go
    document.addEventListener('keydown', key); document.addEventListener('keyup', up); addEventListener('blur', drop); document.addEventListener('visibilitychange', drop);
    root.querySelectorAll('.ar-pad').forEach(b => { const a = b.dataset.a;
      b.addEventListener('pointerdown', e => { e.preventDefault(); down(a); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => S.in[a] = false));
      b.addEventListener('click', e => { if (e.detail === 0) { down(a); setTimeout(() => S.in[a] = false, 250); } }); // screen readers, switches and voice control
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(a, e.repeat); } });
      b.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') S.in[a] = false; }); });
    if (cfg.click) cv.addEventListener('pointerdown', e => { if (!S.run) return; const r = cv.getBoundingClientRect(); cfg.click(S, (e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); });
    const begin = () => { reset({ wait: 2.1 }); cardDown(); say(cfg.startMsg || ''); root.querySelector('[data-start]').textContent = 'Restart'; root.querySelector('.ar-pad').focus({ preventScroll: true }); M.show(cv, root.querySelector('.ar-pads')); };
    root.querySelector('[data-start]').onclick = begin; card.querySelector('button').onclick = begin;
    const idle = () => { reset(); S.run = false; S.idle = true; cardUp(cfg.name, cfg.goal, 'Start'); };
    idle(); raf = requestAnimationFrame(loop);
    return { root, S, state: () => S, begin,
      practice(o) { cardDown(); reset(Object.assign({ practice: true }, o)); say(''); },
      endPractice() { if (!S.practice) return; idle(); say(''); },
      stop() { cancelAnimationFrame(raf); document.removeEventListener('keydown', key); document.removeEventListener('keyup', up); removeEventListener('blur', drop); document.removeEventListener('visibilitychange', drop); } };
  }

  let TS = 1; // how much bigger the words are drawn when the picture is small (phones)
  // shared scenery: sky, hills and a moving river from y0 down
  function river(c, t, y0, o = {}) {
    const sh = o.at !== undefined ? o.at % 80 : RM() ? 0 : (t * (o.flow || 60)) % 80, far = (o.at || 0) * .06; // at: how far the water has moved past, so that it keeps step with what floats on it
    const g = c.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, o.sky || '#bfe3f2'); g.addColorStop(1, '#eaf6f0'); c.fillStyle = g; c.fillRect(0, 0, W, y0);
    c.fillStyle = '#9fc79a'; c.beginPath(); c.moveTo(0, y0); for (let x = 0; x <= W; x += 40) c.lineTo(x, y0 - 40 - 26 * Math.sin((x + far) / 140 + 1)); c.lineTo(W, y0); c.fill();
    c.fillStyle = '#7fb07c'; c.beginPath(); c.moveTo(0, y0); for (let x = 0; x <= W; x += 40) c.lineTo(x, y0 - 14 - 14 * Math.sin((x + far * 1.6) / 90 + 3)); c.lineTo(W, y0); c.fill();
    const w = c.createLinearGradient(0, y0, 0, H); w.addColorStop(0, '#5fa8c9'); w.addColorStop(1, '#2f7598'); c.fillStyle = w; c.fillRect(0, y0, W, H - y0);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let y = y0 + 18; y < H; y += 26) for (let x = -80 + ((y / 26) % 2) * 40; x < W + 80; x += 80) { c.beginPath(); c.moveTo(x - sh, y); c.quadraticCurveTo(x + 10 - sh, y - 5, x + 22 - sh, y); c.stroke(); }
  }
  const bank = (c, x, y0, right) => { c.fillStyle = '#c9a66b'; c.beginPath(); if (right) { c.moveTo(x, H); c.lineTo(x + 30, y0 - 6); c.lineTo(W, y0 - 6); c.lineTo(W, H); } else { c.moveTo(0, H); c.lineTo(0, y0 - 6); c.lineTo(x - 30, y0 - 6); c.lineTo(x, H); } c.fill(); c.fillStyle = '#6fa86a'; if (right) c.fillRect(x + 26, y0 - 12, W - x, 8); else c.fillRect(0, y0 - 12, x - 26, 8); };
  const bar = (c, x, y, w, k, col, label) => { c.fillStyle = 'rgba(0,0,0,.25)'; y *= label ? TS : 1; c.fillRect(x, y, w, 12); c.fillStyle = col; c.fillRect(x, y, w * Math.max(0, Math.min(1, k)), 12); if (label) { c.fillStyle = '#1d2a33'; c.font = '600 ' + 14 * TS + 'px Fredoka, sans-serif'; c.textAlign = 'left'; c.fillText(label, x, y - 6); } };
  const txt = (c, s, x, y, size = 18, col = '#1d2a33', al = 'center') => { c.fillStyle = col; c.font = '600 ' + size * TS + 'px Fredoka, sans-serif'; c.textAlign = al; c.fillText(s, x, y); };
  const pop = (S, x, y, s, col) => S.fx.push({ x, y, s, col: col || '#fff', life: 1 });
  const drawFx = c => S => S.fx.forEach(f => { c.globalAlpha = Math.min(1, f.life * 1.5); txt(c, f.s, f.x, f.y - (1 - f.life) * 30, 18, f.col); c.globalAlpha = 1; });

  // =====================================================================
  // 6. The raft: the Goat, the Monkey and the Rooster
  const RAFT_T = { weed: ['monkey', 'Monkey', 'pull the weeds'], log: ['goat', 'Goat', 'push the driftwood away'], fog: ['rooster', 'Rooster', 'crow to clear the fog'] };
  function raft(root) {
    const ZX0 = 330, ZX1 = 480;
    return arcade(root, {
      name: 'The raft', goal: 'Tap the right friend as each thing reaches the gold zone.',
      aria: 'The Goat, the Monkey and the Rooster cross the river on a raft.',
      help: 'Each friend has a job. When something reaches the gold zone in front of the raft, press its friend: <kbd>1</kbd> or <kbd>A</kbd> Monkey (weeds), <kbd>2</kbd> or <kbd>S</kbd> Goat (driftwood), <kbd>3</kbd> or <kbd>D</kbd> Rooster (fog). With friends, each person can take one key.',
      startMsg: 'Push off! Work together to reach the far bank.',
      actions: [{ id: 'weed', label: 'Monkey: weeds', kl: '1', keys: ['Digit1', 'KeyA', 'Numpad1'] }, { id: 'log', label: 'Goat: push', kl: '2', keys: ['Digit2', 'KeyS', 'Numpad2'] }, { id: 'fog', label: 'Rooster: crow', kl: '3', keys: ['Digit3', 'KeyD', 'Numpad3'] }],
      init(S) { Object.assign(S, { dist: 0, obs: [], next: 1.2, score: 0, hits: 0, clears: { weed: 0, log: 0, fog: 0 }, n: 0, fog: 0, slow: 0, hop: {}, hint: 0, at: 0, slips: 0 }); },
      step(S, dt, api) {
        const sp0 = 190 + S.dist * 1.2, mv = S.slow > 0 ? .45 : 1; S.slow -= dt; S.fog -= dt; S.hint -= dt;
        S.at += sp0 * mv * dt; // the banks, the water and everything on it move past the raft together
        if (!S.practice || S.go) S.dist += dt * 1.65 * mv;
        S.next -= dt; if (S.next <= 0 && S.dist < 93) { const types = S.only || ['weed', 'log', 'fog', 'weed', 'log']; S.obs.push({ x: W + 40, type: types[Math.floor(Math.random() * types.length)] }); S.n++; S.next = S.practice ? 2.2 : Math.max(.95, 1.7 - S.dist / 120) + rnd(0, .5); }
        S.mix = Math.max(0, (S.mix || 0) - dt); // after a mix-up the friends need a moment
        for (const a of ['weed', 'log', 'fog']) if (S.tap[a] && !(S.mix > 0)) {
          S.hop[a] = .35; hit('click', .6);
          const o = S.obs.find(o => !o.done && o.x > ZX0 - 20 && o.x < ZX1 && o.type === a);
          if (o) { o.done = true; o.dt = 0; S.clears[a]++; S.score += 100; pop(S, o.x, 250, RAFT_T[a][1] + '!', '#ffe9b0'); hit(a === 'fog' ? 'chime' : 'drum', .5); }
          else { const w = S.obs.find(o => !o.done && o.x > ZX0 - 20 && o.x < ZX1); if (w && S.hint <= 0) { api.say('That is a job for the ' + RAFT_T[w.type][1] + ': ' + RAFT_T[w.type][2] + '.'); S.hint = 1.5; }
            if (w && !S.practice) { S.slips++; if (S.score > 0) { S.score = Math.max(0, S.score - 25); pop(S, 230, 230, '\u221225', '#ffe9b0'); } S.mix = .9; } } // the wrong friend costs a little, so pressing everything at once does not win
        }
        S.obs.forEach(o => { o.x -= sp0 * mv * dt; if (o.done) o.dt += dt;
          if (!o.done && !o.hit && o.x < ZX0 - 40) { o.hit = true; S.hits++; if (o.type === 'fog') { S.fog = 4; api.say('The fog rolled over the raft. The Rooster can help next time.'); } else { S.slow = 1.2; hit('low'); api.say('Bump! The raft lurches; the friends hold on tight.'); } } });
        S.obs = S.obs.filter(o => o.x > -80 && !(o.done && o.dt > .6));
        if (!S.practice && S.dist >= 100) { const nb = S.score > 0 && save('raft', S.score); api.end('The three friends reached the bank together! Score ' + S.score + (nb ? ' (a new best!)' : '') + ': ' + (S.clears.weed + S.clears.log + S.clears.fog) + ' jobs done, ' + S.hits + ' bumps.'); }
      },
      draw(c, S, t) {
        river(c, t, 250, { at: S.at });
        { const far = 372 + (100 - S.dist) / 1.65 * (190 + S.dist * 1.2); if (!S.practice && far < W + 40) bank(c, far, 250, true); }
        if (S.at < 220) bank(c, 160 - S.at, 250, false);
        c.fillStyle = 'rgba(255,211,74,.22)'; c.fillRect(ZX0, 250, ZX1 - ZX0, H - 250); c.strokeStyle = 'rgba(255,211,74,.9)'; c.setLineDash([8, 6]); c.lineWidth = 2; c.strokeRect(ZX0, 252, ZX1 - ZX0, H - 254); c.setLineDash([]);
        S.obs.forEach(o => { const y = 330, a = o.done ? Math.max(0, 1 - o.dt * 2) : 1; c.globalAlpha = a;
          const hidden = S.fog > 0 && o.x > 520 && !o.done;
          if (hidden) { c.fillStyle = '#9aa4aa'; c.beginPath(); c.ellipse(o.x, y, 34, 18, 0, 0, 7); c.fill(); txt(c, '?', o.x, y + 7, 22, '#fff'); }
          else if (o.type === 'weed') { c.strokeStyle = '#2f7d32'; c.lineWidth = 5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(o.x + i * 10, y + 20); c.quadraticCurveTo(o.x + i * 14 + Math.sin(t * 3 + i) * 6, y - 10, o.x + i * 8, y - 34); c.stroke(); } c.fillStyle = '#4f9a3f'; c.beginPath(); c.ellipse(o.x, y + 16, 40, 10, 0, 0, 7); c.fill(); }
          else if (o.type === 'log') { c.fillStyle = '#8a5a2a'; c.fillRect(o.x - 46, y - 8, 92, 26); c.fillStyle = '#c08a50'; c.beginPath(); c.ellipse(o.x + 46, y + 5, 8, 13, 0, 0, 7); c.fill(); c.strokeStyle = '#6b4320'; c.beginPath(); c.moveTo(o.x - 30, y); c.lineTo(o.x + 30, y); c.stroke(); }
          else { c.fillStyle = 'rgba(225,230,233,.92)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(o.x - 40 + i * 20, y - 40 + Math.sin(i * 2) * 14, 30, 0, 7); c.fill(); } }
          if (!hidden && !o.done) { const f = RAFT_T[o.type]; c.fillStyle = 'rgba(255,255,255,.9)'; const k = M.TOUCH() ? '' : ' ' + (o.type === 'weed' ? '1' : o.type === 'log' ? '2' : '3'); c.fillRect(o.x - 44 * TS, y - 92 - 24 * (TS - 1), 88 * TS, 24 * TS); txt(c, f[1] + k, o.x, y - 74 - 6 * (TS - 1), 15); }
          c.globalAlpha = 1; });
        if (S.fog > 0) { c.fillStyle = 'rgba(230,234,236,' + Math.min(.55, S.fog / 4) + ')'; c.fillRect(500, 0, W - 500, H); }
        // the raft and the three friends
        const bob = RM() ? 0 : Math.sin(t * 2.4) * 3, lurch = S.slow > 0 ? Math.sin(t * 30) * 3 : 0, rx = 230, ry = 322 + bob;
        c.fillStyle = '#a8743c'; c.fillRect(rx - 90 + lurch, ry, 200, 20); c.strokeStyle = '#6b4320'; c.lineWidth = 2; for (let i = 0; i < 6; i++) c.strokeRect(rx - 90 + lurch + i * 33, ry, 33, 20);
        [['goat', 'log', -50], ['monkey', 'weed', 10], ['rooster', 'fog', 70]].forEach(([id, a, dx]) => { const h = Math.max(0, S.hop[a] || 0); S.hop[a] = h - 1 / 60; sp(c, id, rx + dx + lurch, ry - Math.sin(h / .35 * Math.PI) * 26, t, 1.15, { run: h > 0 }); });
        txt(c, S.practice ? 'Practice' : 'Score ' + S.score, 20, 30 * TS, 18, '#1d2a33', 'left');
        if (!S.idle) bar(c, W - 260, 26, 240, S.dist / 100, '#d4a017', 'To the far bank');
        drawFx(c)(S);
      }
    });
  }

  // =====================================================================
  // 7. The river crossing: the Rat on the Ox
  function crossing(root) {
    return arcade(root, {
      name: 'The river crossing', goal: 'Swim steadily, hold on through the waves, and jump at the bank.',
      aria: 'The Ox swims across the river with the Rat on its head.',
      help: '<kbd>Space</kbd> or <kbd>K</kbd>: the Ox swims (steady strokes are fastest). <kbd>W</kbd> or <kbd>\u2191</kbd>: the Rat holds on as a wave hits. <kbd>J</kbd> or <kbd>\u2192</kbd>: the Rat jumps when the bank is close.',
      startMsg: 'Swim with steady strokes. Hold on when a wave comes!',
      actions: [{ id: 'swim', label: 'Ox: swim', kl: 'Space', keys: ['Space', 'KeyK'] }, { id: 'hold', label: 'Rat: hold on', kl: 'W', keys: ['KeyW', 'ArrowUp'] }, { id: 'jump', label: 'Rat: jump!', kl: 'J', keys: ['KeyJ', 'ArrowRight'] }],
      init(S) { Object.assign(S, { p: S.p0 || 0, v: 0, grip: 3, waves: [], nw: 2.4, last: -9, good: 0, strokes: 0, held: 0, holdT: -9, stroke: 0, slip: 0, jumpT: -1, fell: 0, splash: 0 }); },
      step(S, dt, api) {
        if (S.tap.swim && S.jumpT < 0) { const d = S.t - S.last; const g = d > .3 && d < .95; S.v += g ? .055 : .03; if (g) S.good++; S.strokes++; S.last = S.t; S.stroke = 1; hit('click', .35); }
        if (S.tap.hold) S.holdT = S.t; if (!S.in.hold) S.gripT = 0; else S.gripT = (S.gripT || 0) + dt; // holding on for ever tires the Rat's paws
        S.stroke = Math.max(0, S.stroke - dt * 3); S.slip = Math.max(0, S.slip - dt); S.splash = Math.max(0, S.splash - dt);
        S.v -= S.v * .9 * dt; const auto = S.practice === 'jump' ? .03 : 0;
        if (S.practice !== 'hold') S.p = Math.min(1, Math.max(0, S.p + (Math.max(S.v, auto) * .26 - .004) * dt));
        const ox = 150 + S.p * 560;
        if (S.practice !== 'swim' && S.practice !== 'jump') { S.nw -= dt; if (S.nw <= 0 && S.p < .88) { S.waves.push({ x: W + 30, done: false }); S.nw = rnd(2.2, 3.4); } }
        S.waves.forEach(w => { w.x -= 240 * dt; if (!w.done && w.x < ox + 25) { w.done = true;
          if (S.t - S.holdT < .45 || (S.in.hold && S.gripT < 1.5)) { S.held++; pop(S, ox, 240, 'Held on!', '#ffe9b0'); hit('chime'); }
          else { S.grip--; S.slip = .8; hit('low'); if (S.grip <= 0) { S.grip = 3; S.p = Math.max(0, S.p - .06); S.fell++; S.splash = 1; api.say('Splash! The Rat slipped into the water and scrambled back up the Ox\u2019s horn.'); } else api.say(S.in.hold ? 'The Rat\u2019s paws got tired. Let go, then hold on just as the wave arrives.' : 'A wave! The Rat nearly slipped. Hold on next time.'); } } });
        S.waves = S.waves.filter(w => w.x > -60);
        if (S.tap.jump && S.jumpT < 0) {
          if (S.p >= .92) { S.jumpT = 0; hit('drum'); }
          else if (S.p >= .8) { S.p = .8; S.splash = 1; api.say('Too early! The Rat landed in the water and climbed back on. Wait until the bank is close.'); hit('low'); }
        }
        if (S.jumpT >= 0) { S.jumpT += dt; if (S.jumpT > .8) { if (S.practice) { S.jumped = 1; S.run = false; api.say('The Rat leaps ashore first!'); } else { const sec = Math.round(S.t * 10) / 10; const nb = save('river', sec, true); api.end('The Rat leapt ashore first! You crossed in ' + sec + ' seconds' + (nb ? ' (a new best!)' : '') + ', with ' + S.held + ' waves held.'); } } }
        else if (S.p >= 1) { if (S.practice) { S.p = .9; api.say('The Ox reached the bank. Jump before it does!'); } else { api.lose('The Ox stepped ashore first. In the story the Rat jumps just before the bank: try again!'); } }
      },
      draw(c, S, t) {
        river(c, t, 230, { flow: 90 }); bank(c, 120, 230, false); bank(c, 760, 230, true);
        // the jump zone near the far bank
        if (!S.idle) { c.fillStyle = 'rgba(90,200,90,.22)'; c.fillRect(150 + .92 * 560, 230, (1 - .92) * 560 + 30, 30); }
        S.waves.forEach(w => { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(w.x - 34, 300); c.quadraticCurveTo(w.x - 10, 262, w.x + 6, 276); c.quadraticCurveTo(w.x + 20, 290, w.x + 34, 300); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(w.x, 300, 36, 8, 0, 0, 7); c.fill(); });
        const ox = 150 + S.p * 560, oy = 300 + (RM() ? 0 : Math.sin(t * 3) * 3) - S.stroke * 6;
        sp(c, 'ox', ox, oy, t, 1.6, { swim: true });
        let rx = ox + 26, ry = oy - 52;
        if (S.jumpT >= 0) { const k = Math.min(1, S.jumpT / .8); rx = rx + k * (860 - rx); ry = ry - Math.sin(k * Math.PI) * 90 + k * (222 - ry); }
        if (S.splash > 0) { c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(ox + 20 + Math.cos(i) * 30 * (1.2 - S.splash), oy - 40 - Math.sin(i * 2) * 20, 6, 0, 7); c.fill(); } }
        sp(c, 'rat', rx + (S.slip > 0 ? Math.sin(t * 40) * 5 : 0), ry, t, 1, { run: S.jumpT >= 0 });
        if (!S.idle) { bar(c, W - 260, 26, 240, S.p, '#d4a017', 'Across the river'); txt(c, 'Grip', 20, 26 * TS, 15, '#1d2a33', 'left'); for (let i = 0; i < 3; i++) { c.fillStyle = i < S.grip ? '#c8102e' : 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(20 + 50 * TS + i * 26, 21 * TS, 9 * Math.min(1.3, TS), 0, 7); c.fill(); }
          if (S.p > .82 && S.jumpT < 0) txt(c, S.p >= .92 ? (M.TOUCH() ? 'JUMP NOW!' : 'JUMP NOW! (J)') : 'Get ready to jump\u2026', W / 2, 120, 26, S.p >= .92 ? '#1a7f2e' : '#1d2a33'); }
        drawFx(c)(S);
      }
    });
  }

  // =====================================================================
  // 8. Stepping stones: the Rabbit
  function stones(root) {
    const ROWS = [262, 330, 398], COLS = n => [...Array(n)].map((_, i) => 200 + i * (560 / Math.max(1, n - 1)));
    let ctl;
    const pick = (S, row, api) => {
      if (S.phase !== 'hop' || S.anim > 0) return;
      const col = S.at + 1, ok = S.path[col] === row;
      if (ok) { S.at = col; S.row = row; S.anim = .35; hit('click'); if (S.at === S.len - 1) { S.phase = 'cross'; S.cross = 0; } }
      else { S.lives--; S.wrong = { col, row, t: 1 }; S.flash = 1.2; hit('low'); S.mist++;
        if (S.lives <= 0 && !S.practice) { api.lose('The Rabbit is soaked! You crossed ' + S.round + ' of 5 rivers. Try again.'); }
        else api.say('That stone sank! The right stone flashes gold. ' + (S.practice ? '' : S.lives + (S.lives === 1 ? ' carrot' : ' carrots') + ' left.')); }
    };
    let apiRef;
    ctl = arcade(root, {
      name: 'Stepping stones', goal: 'Watch the stones light up, then hop them in the same order.',
      aria: 'The Rabbit hops across the river on stepping stones.',
      help: 'Watch which stones light up, then hop across in the same order. <kbd>W</kbd>/<kbd>\u2191</kbd> far row, <kbd>D</kbd>/<kbd>\u2192</kbd> middle row, <kbd>S</kbd>/<kbd>\u2193</kbd> near row, or tap a stone.',
      startMsg: 'Watch the safe stones light up\u2026',
      actions: [{ id: 'top', label: 'Far row', kl: '\u2191', keys: ['KeyW', 'ArrowUp'] }, { id: 'mid', label: 'Middle row', kl: '\u2192', keys: ['KeyD', 'ArrowRight'] }, { id: 'bot', label: 'Near row', kl: '\u2193', keys: ['KeyS', 'ArrowDown'] }],
      init(S) { Object.assign(S, { round: 0, lives: 3, mist: 0, rounds: S.rounds || [3, 4, 5, 6, 7] }); newRound(S); },
      click(S, x, y) { if (S.phase !== 'hop') return; const col = S.at + 1, cx = COLS(S.len)[col]; if (Math.abs(x - cx) > 50) return; let r = -1, bd = 40; ROWS.forEach((ry, i) => { const d = Math.abs(y - ry); if (d < bd) { bd = d; r = i; } }); if (r >= 0) pick(S, r, apiRef); },
      step(S, dt, api) {
        apiRef = api; S.anim = Math.max(0, S.anim - dt); S.flash = Math.max(0, S.flash - dt); if (S.wrong) S.wrong.t -= dt;
        if (S.phase === 'show') { S.st += dt; const per = S.practice ? 1 : .75; S.lit = Math.floor(S.st / per); if (S.lit >= S.len + 1) { S.phase = 'hop'; api.say('Your turn: hop across on the stones that lit up.'); } }
        if (S.phase === 'hop') { if (S.tap.top) pick(S, 0, api); if (S.tap.mid) pick(S, 1, api); if (S.tap.bot) pick(S, 2, api); }
        if (S.phase === 'cross') { S.cross += dt; if (S.cross > .6) {
          S.round++; S.cleared = (S.cleared || 0) + 1;
          if (S.round >= S.rounds.length) { if (S.practice) { S.run = false; api.say('Across! Well hopped.'); } else { S.phase = 'log'; S.lt = 0; api.say('The last river is wide\u2026 the Rabbit slips! It grabs a floating log, and the Dragon blows a puff of wind to push it ashore.'); } }
          else { newRound(S); api.say('Across! Here comes a wider river. Watch the stones\u2026'); } } }
        if (S.phase === 'log') { S.lt += dt; if (S.lt > 4.5) { const sc = S.lives; const nb = save('stones', sc); api.end('The Rabbit reached the shore, just as in the story! Carrots left: ' + sc + ' of 3' + (nb ? ' (a new best!)' : '') + '.'); } }
      },
      draw(c, S, t) {
        river(c, t, 230, { flow: 30 }); bank(c, 130, 230, false); bank(c, 830, 230, true);
        if (S.phase === 'log') { const k = Math.min(1, S.lt / 4), lx = 300 + k * 520; c.fillStyle = '#8a5a2a'; c.fillRect(lx - 60, 340, 120, 24); sp(c, 'rabbit', lx, 344, t, 1.3, {}); const dx = 120 + Math.min(1, S.lt / 2) * 60; sp(c, 'dragon', dx, 130 + Math.sin(t * 2) * 8, t, 1.2, { air: true });
          if (S.lt > 1.2) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const x = dx + 60 + ((t * 200 + i * 60) % 240); c.beginPath(); c.moveTo(x, 190 + i * 30); c.quadraticCurveTo(x + 20, 182 + i * 30, x + 40, 190 + i * 30); c.stroke(); } }
          drawFx(c)(S); return; }
        const xs = COLS(S.len || 3);
        xs.forEach((x, col) => ROWS.forEach((y, row) => {
          const sunk = S.wrong && S.wrong.col === col && S.wrong.row === row && S.wrong.t > 0;
          const lit = (S.phase === 'show' && S.lit === col + 1 && S.path[col] === row) || (S.flash > 0 && col === S.at + 1 && S.path[col] === row && Math.sin(t * 16) > 0) || (col <= S.at && S.path[col] === row);
          const s = .7 + row * .15; c.fillStyle = sunk ? 'rgba(120,130,140,' + S.wrong.t + ')' : lit ? '#ffd34a' : '#a9a49a';
          c.beginPath(); c.ellipse(x, y + (sunk ? (1 - S.wrong.t) * 18 : 0), 38 * s, 13 * s, 0, 0, 7); c.fill(); c.strokeStyle = '#6f6a60'; c.lineWidth = 2; c.stroke(); }));
        let rx = 110, ry = 236; if (S.at >= 0) { rx = xs[S.at]; ry = ROWS[S.row] - 6; }
        if (S.phase === 'cross') { const k = Math.min(1, S.cross / .6); rx = rx + (860 - rx) * k; ry = ry + (236 - ry) * k - Math.sin(k * Math.PI) * 40; }
        if (S.anim > 0) ry -= Math.sin(S.anim / .35 * Math.PI) * 30;
        sp(c, 'rabbit', rx, ry, t, 1.25, { run: S.anim > 0 });
        if (!S.idle) { txt(c, S.practice ? 'Practice' : 'River ' + (S.round + 1) + ' of ' + S.rounds.length, 20, 30 * TS, 18, '#1d2a33', 'left'); if (!S.practice) for (let i = 0; i < 3; i++) { c.fillStyle = i < S.lives ? '#f08a24' : 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(W - 100 + i * 30, 16); c.lineTo(W - 92 + i * 30, 42); c.lineTo(W - 84 + i * 30, 16); c.fill(); }
          txt(c, S.phase === 'show' ? 'Watch the stones\u2026' : S.phase === 'hop' ? 'Your turn: hop!' : '', W / 2, TS > 1.2 ? 120 : 40, 22); }
        drawFx(c)(S);
      }
    });
    function newRound(S) { S.len = S.rounds[S.round]; S.path = [...Array(S.len)].map(() => Math.floor(Math.random() * 3)); S.phase = 'show'; S.st = -.6; S.lit = -1; S.at = -1; S.row = 1; S.anim = 0; S.wrong = null; }
    return ctl;
  }

  // =====================================================================
  // 9. Make the rain: the Dragon
  function rain(root) {
    const FX = [150, 280, 410, 550, 680, 810], G = 372, UMB = 318; // the ground, and the top of an umbrella
    // Three mornings, each with one new thing to think about. wind: the strongest it blows; folk: villagers with umbrellas.
    const DAYS = [{ time: 45, wind: 0, folk: 0, say: 'The rice fields are dry. Bring rain to all six before the sun is high!' }, { time: 45, wind: 290, folk: 0, say: 'Morning 2: the wind is up! It blows the rain sideways. Watch the blue ring: that is where the rain lands.' }, { time: 50, wind: 250, folk: 3, say: 'Morning 3: villagers are out with umbrellas! Rain on an umbrella does not reach the field. Keep raining and the villager runs on.' }];
    let from = 0; // a lost morning is the one that Play again starts with
    const at = (S, y) => S.x + S.wind * Math.max(0, y - S.y - 24) / 420; // where the rain is when it has fallen to y
    const folk = n => [...Array(n)].map((_, i) => ({ x: [90, 860, 480][i], to: FX[[1, 4, 3][i]], stay: 0, wet: 0, run: 0, coat: ['#2f6f8f', '#7a4b8f', '#4f7a3a'][i], umb: ['#c8102e', '#e08a1e', '#2f75b8'][i] }));
    const morning = (S, day) => { const D = DAYS[day]; Object.assign(S, { day, time: D.time, fields: FX.map(x => ({ x, wet: S.practice ? 0 : rnd(0, .15), saved: false })), folk: folk(D.folk && A11Y.get('gentle') ? 1 : D.folk), gust: 0, turn: day ? .5 : 1e9, told: false }); };
    return arcade(root, {
      name: 'Make the rain', goal: 'In Chinese legend, dragons live in rivers and clouds and bring the rain. Water six dry fields on each of three mornings!',
      aria: 'The Dragon flies over dry fields and brings rain.',
      help: 'Fly with the arrow keys or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>. Hold <kbd>Space</kbd> or <kbd>J</kbd> to rain on the field below. Fly into a cloud to fill up with water again.',
      startMsg: '',
      actions: [{ id: 'l', say: 'Left', label: '\u25c0', keys: ['ArrowLeft', 'KeyA'] }, { id: 'u', say: 'Up', label: '\u25b2', keys: ['ArrowUp', 'KeyW'] }, { id: 'd', say: 'Down', label: '\u25bc', keys: ['ArrowDown', 'KeyS'] }, { id: 'r', say: 'Right', label: '\u25b6', keys: ['ArrowRight', 'KeyD'] }, { id: 'rain', label: 'Rain', kl: 'Space', keys: ['Space', 'KeyJ'] }],
      init(S) { Object.assign(S, { x: 480, y: 190, water: 1, wind: 0, first: from, left: 0, hold: 0, clouds: [{ x: 140, y: 70 }, { x: 520, y: 60 }, { x: 860, y: 80 }], refills: 0, shooed: 0, drops: [], moved: 0 }); morning(S, S.practice ? S.day || 0 : from); S.land = S.x; if (S.practice && S.day === 2) S.folk[0].x = FX[1]; },
      step(S, dt, api) {
        const v = 320, D = DAYS[S.day]; const mx = (S.in.r ? 1 : 0) - (S.in.l ? 1 : 0), my = (S.in.d ? 1 : 0) - (S.in.u ? 1 : 0);
        if (!S.practice && !S.greet) { S.greet = true; api.say(D.say); }
        if (mx || my) S.moved += dt;
        S.x = Math.max(50, Math.min(W - 50, S.x + mx * v * dt)); S.y = Math.max(70, Math.min(240, S.y + my * v * dt)); S.face = mx ? mx < 0 : S.face;
        // The wind turns every few seconds, slowly enough to follow.
        S.turn -= dt; if (S.turn <= 0) { S.turn = rnd(4.5, 7); S.gust = (S.gust > 0 ? -1 : 1) * rnd(.5, 1) * D.wind * (A11Y.get('gentle') ? .5 : 1); }
        S.wind += Math.max(-220 * dt, Math.min(220 * dt, (S.blow || S.gust) - S.wind)); S.land = at(S, G);
        S.clouds.forEach((cl, i) => { cl.x += ((i % 2 ? -18 : 22) + S.wind * .08) * dt; if (cl.x > W + 80) cl.x = -80; if (cl.x < -80) cl.x = W + 80;
          if (Math.hypot(cl.x - S.x, cl.y - S.y) < 75 && S.water < 1) { S.water = Math.min(1, S.water + .7 * dt); if (S.water >= 1) { S.refills++; pop(S, S.x, S.y - 40, 'Full of rain!', '#1d2a33'); } } });
        // Villagers stop at the fields that still need rain. A wet umbrella sends its owner running to another one.
        S.folk.forEach(p => { p.run = Math.max(0, p.run - dt); if (p.stay > 0) { p.stay -= dt; p.go = false; return; }
          const d = p.to - p.x; p.go = Math.abs(d) > 3; if (p.go) { p.dir = Math.sign(d); p.x += p.dir * Math.min(Math.abs(d), (p.run > 0 ? 190 : 46) * dt); } else { const dry = S.fields.filter(f => !f.saved && Math.abs(f.x - p.x) > 20 && !S.folk.some(q => q !== p && q.to === f.x)); p.stay = p.run > 0 ? 0 : rnd(3, 5); p.to = (dry.length ? dry[Math.floor(Math.random() * dry.length)] : { x: p.x < W / 2 ? 860 : 90 }).x; } });
        if (S.hold > 0) S.hold -= dt; // between two mornings
        else if (S.in.rain && S.water > 0) { S.water = Math.max(0, S.water - .2 * dt); for (let i = 0; i < 3; i++) S.drops.push({ x: S.x + rnd(-40, 40), y: S.y + 24, v: rnd(380, 460) });
          const p = S.folk.find(p => Math.abs(p.x - at(S, UMB)) < 50);
          if (p) { p.wet += dt; if (!S.told) { S.told = true; api.say('The umbrella keeps the rain off the field. Keep raining and the villager runs on.'); } if (p.wet > .9 && !(p.run > 0)) { p.wet = 0; p.run = 1.6; p.stay = 0; S.shooed++; if (Math.abs(p.to - p.x) < 60) p.to = p.x < W / 2 ? p.x + 330 : p.x - 330; pop(S, p.x, 296, 'Off I go!', '#1d2a33'); hit('click'); } }
          else { const f = S.fields.filter(f => !f.saved && Math.abs(f.x - S.land) < 72).sort((a, b) => Math.abs(a.x - S.land) - Math.abs(b.x - S.land))[0]; if (f) { f.wet = Math.min(1, f.wet + .42 * dt * (1.2 - (S.y - 70) / 400)); if (f.wet >= 1) { f.saved = true; pop(S, f.x, 340, 'Saved!', '#1a7f2e'); hit('chime'); } } } }
        else if (S.in.rain && S.tap.rain) api.say('Out of rain! Fly up into a cloud to fill up.');
        S.drops.forEach(d => { d.y += d.v * dt; d.x += S.wind * d.v / 420 * dt; }); S.drops = S.drops.filter(d => d.y < 370 && !S.folk.some(p => d.y > UMB && Math.abs(d.x - p.x) < 46));
        if (S.hold > 0) return;
        S.fields.forEach(f => { if (!f.saved) f.wet = Math.max(0, f.wet - .025 * dt); });
        const n = S.fields.filter(f => f.saved).length;
        if (!S.practice) { S.time -= dt;
          if (n === S.fields.length) { S.left += S.time;
            if (S.day < DAYS.length - 1) { morning(S, S.day + 1); S.water = 1; S.hold = 2.4; from = S.day; api.say(DAYS[S.day].say); hit('gong'); return; }
            const left = Math.round(S.left), whole = S.first === 0; from = 0; const nb = whole && save('rain', left); api.end('Three mornings of rain, and every field is green! The farmers cheer, and the Dragon flies on to the race with ' + left + ' seconds to spare' + (nb ? ' (a new best!)' : '') + '.'); }
          else if (S.time <= 0) { from = S.day; api.lose('The sun is high on morning ' + (S.day + 1) + '. You saved ' + n + ' of 6 fields. You can try this morning again.'); } }
      },
      draw(c, S, t) {
        const g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, '#9fd3ee'); g.addColorStop(1, '#f6eed8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(80 + (60 - S.time) * 10, 70 - (60 - S.time) * .4, 30, 0, 7); c.fill();
        if (S.wind && !RM()) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = ((t * S.wind * .9 + i * 173) % (W + 120) + W + 120) % (W + 120) - 60, y = 110 + (i * 53) % 190; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - S.wind * .08, y - 7, x - S.wind * .18, y); c.stroke(); } }
        S.clouds.forEach(cl => { c.fillStyle = '#fff'; [[-30, 6, 26], [0, 0, 34], [32, 6, 26]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(cl.x + dx, cl.y + dy, r, 0, 7); c.fill(); }); });
        c.fillStyle = '#b7c98f'; c.fillRect(0, 370, W, H - 370);
        S.fields.forEach(f => { const k = f.wet; c.fillStyle = 'rgb(' + Math.round(176 - 96 * k) + ',' + Math.round(134 + 46 * k) + ',' + Math.round(84 - 10 * k) + ')'; c.fillRect(f.x - 58, 372, 116, 54); c.strokeStyle = '#7a5b34'; c.lineWidth = 2; c.strokeRect(f.x - 58, 372, 116, 54);
          if (k > .25) { c.strokeStyle = '#3f8a3a'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const sx = f.x - 48 + i * 16; c.beginPath(); c.moveTo(sx, 420); c.lineTo(sx + 3, 420 - 26 * k); c.stroke(); } }
          if (f.saved) txt(c, '\u2714', f.x + 46, 392, 18, '#1a7f2e'); else bar(c, f.x - 40, 436, 80, f.wet, '#2f75b8'); });
        [[90, 'house'], [480, 'house'], [900, 'house']].forEach(([x]) => { c.fillStyle = '#f3e3c3'; c.fillRect(x - 22, 340, 44, 30); c.fillStyle = '#b3001b'; c.beginPath(); c.moveTo(x - 30, 342); c.lineTo(x, 322); c.lineTo(x + 30, 342); c.fill(); });
        c.strokeStyle = 'rgba(47,117,184,.75)'; c.lineWidth = 2; S.drops.forEach(d => { c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + S.wind * .021, d.y + 9); c.stroke(); });
        // Villagers: a straw hat, a coat and a paper umbrella.
        (S.folk || []).forEach(p => { const st = p.go && !RM() ? Math.sin(t * (p.run > 0 ? 22 : 9)) * 5 : 0; c.save(); c.translate(p.x, 0); c.strokeStyle = '#3b2a22'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 392); c.lineTo(-5 - st, 406); c.moveTo(5, 392); c.lineTo(5 + st, 406); c.stroke();
          c.fillStyle = p.coat; c.beginPath(); c.roundRect(-13, 362, 26, 34, 9); c.fill(); c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(0, 353, 11, 0, 7); c.fill(); c.fillStyle = '#2a1712'; const e = (p.dir || 1) * 3; c.beginPath(); c.arc(e - 3, 353, 1.6, 0, 7); c.arc(e + 4, 353, 1.6, 0, 7); c.fill();
          c.strokeStyle = '#7a5b34'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 376); c.lineTo(14, 330); c.lineTo(0, UMB); c.stroke(); c.fillStyle = p.umb; c.beginPath(); c.moveTo(-48, 344); c.quadraticCurveTo(-34, UMB - 4, 0, UMB - 6); c.quadraticCurveTo(34, UMB - 4, 48, 344); c.quadraticCurveTo(24, 334, 0, 342); c.quadraticCurveTo(-24, 334, -48, 344); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, UMB - 6); c.lineTo(0, 341); c.moveTo(0, UMB - 6); c.quadraticCurveTo(-18, 322, -24, 337); c.moveTo(0, UMB - 6); c.quadraticCurveTo(18, 322, 24, 337); c.stroke(); c.restore(); });
        if (S.run && !S.idle && S.water > 0) { c.strokeStyle = '#1f5fb3'; c.lineWidth = 4; c.setLineDash([9, 6]); c.beginPath(); c.ellipse(S.land, 399, 46, 14, 0, 0, 7); c.stroke(); c.setLineDash([]); } // where the rain lands
        if (S.in && S.in.rain && S.water > 0) { c.fillStyle = 'rgba(120,130,150,.8)'; [[-30, 0, 22], [0, -6, 28], [30, 0, 22]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(S.x + dx, S.y + 30 + dy, r, 0, 7); c.fill(); }); }
        sp(c, 'dragon', S.x, S.y, t, 1.3, { air: true, flip: S.face });
        if (!S.idle) { bar(c, 20, 30, 180, S.water, '#2f75b8', 'Rain'); if (!S.practice) txt(c, Math.max(0, Math.ceil(S.time)) + ' s', W - 30, 34 * TS, 22, '#1d2a33', 'right'); txt(c, S.fields.filter(f => f.saved).length + ' of 6 fields', W / 2, 34 * TS, 20);
          if (Math.abs(S.wind) > 20) { const x = 60, y = 52 + 22 * TS, k = S.wind / 6, d = Math.sign(k) * 12; txt(c, 'Wind', 20, y + 5, 14, '#1d2a33', 'left'); c.strokeStyle = '#1d2a33'; c.lineWidth = 4; c.lineCap = 'round'; const m = x + 24 * TS + 48; c.beginPath(); c.moveTo(m - k, y); c.lineTo(m + k, y); c.moveTo(m + k - d, y - 9); c.lineTo(m + k, y); c.lineTo(m + k - d, y + 9); c.stroke(); }
          if (S.hold > 0) { c.fillStyle = 'rgba(255,248,236,.92)'; c.beginPath(); c.roundRect(W / 2 - 210, 150, 420, 86, 20); c.fill(); txt(c, 'Morning ' + (S.day + 1), W / 2, 190, 32 / Math.sqrt(TS), '#b3001b'); txt(c, S.day === 1 ? 'The wind slants the rain' : 'Umbrellas stop the rain', W / 2, 222, 20 / Math.sqrt(TS)); } }
        drawFx(c)(S);
      }
    });
  }

  // =====================================================================
  // 10. The Cat's swim (Vietnamese telling)
  function swim(root) {
    const LY = [292, 352, 412];
    return arcade(root, {
      name: 'The Cat\u2019s swim', endless: true, goal: 'Dodge the rocks and logs, and collect the lotus flowers.',
      aria: 'The Cat swims across the river, dodging rocks and driftwood.',
      help: '<kbd>W</kbd>/<kbd>\u2191</kbd> and <kbd>S</kbd>/<kbd>\u2193</kbd> move between the lanes. Dodge rocks and driftwood, collect lotus flowers. Blue arrows are currents: they push the Cat sideways.',
      startMsg: 'Swim, brave Cat! How far can you go?',
      actions: [{ id: 'u', label: '\u25b2 Up', kl: 'W', keys: ['KeyW', 'ArrowUp'] }, { id: 'd', label: '\u25bc Down', kl: 'S', keys: ['KeyS', 'ArrowDown'] }],
      click(S, x, y) { if (y < LY[1] - 10) S.tap.u = true; else if (y > LY[1] + 10) S.tap.d = true; },
      init(S) { Object.assign(S, { lane: 1, y: LY[1], speed: 230, dist: 0, bumps: 0, inv: 0, obs: [], next: 1, lotus: 0, passed: 0, moves: 0 }); },
      step(S, dt, api) {
        if (S.tap.u && S.lane > 0) { S.lane--; S.moves++; } if (S.tap.d && S.lane < 2) { S.lane++; S.moves++; }
        S.y += (LY[S.lane] - S.y) * Math.min(1, dt * 12); S.inv = Math.max(0, S.inv - dt);
        if (!S.practice) S.speed += 5 * dt; S.dist += S.speed * dt / 40; S.at = (S.at || 0) + S.speed * dt;
        S.next -= dt; if (S.next <= 0) { const kinds = S.only || ['rock', 'log', 'lotus', 'rock', 'cur', 'lotus']; const k = kinds[Math.floor(Math.random() * kinds.length)]; S.obs.push({ x: W + 40, lane: Math.floor(Math.random() * 3), k, dir: Math.random() < .5 ? -1 : 1 }); S.next = Math.max(.45, 1.1 - S.dist / 900) + rnd(0, .3); }
        S.obs.forEach(o => { o.x -= S.speed * dt; if (o.done || Math.abs(o.x - 200) > 26 || o.lane !== S.lane) { if (!o.done && !o.counted && o.x < 170) { o.counted = true; if (o.k === 'rock' || o.k === 'log') S.passed++; } return; }
          o.done = true;
          if (o.k === 'lotus') { S.lotus++; pop(S, 200, S.y - 50, '+ lotus', '#ffe9f2'); hit('chime'); }
          else if (o.k === 'cur') { const nl = Math.max(0, Math.min(2, S.lane + (S.lane === 0 ? 1 : S.lane === 2 ? -1 : o.dir))); S.lane = nl; pop(S, 200, S.y - 50, 'Current!', '#dff3ff'); }
          else if (S.inv <= 0) { S.bumps++; S.inv = 1.2; hit('low'); pop(S, 200, S.y - 50, 'Bump!', '#fff');
            if (S.bumps >= 3 && !S.practice) { const m = Math.round(S.dist); const nb = save('swim', m); api.end('The Cat climbs onto a rock to rest. You swam ' + m + ' metres and picked ' + S.lotus + ' lotus flowers' + (nb ? ' (a new best!)' : '') + '.'); } } });
        S.obs = S.obs.filter(o => o.x > -60);
      },
      draw(c, S, t) {
        river(c, t, 250, { at: S.at || 0 });
        LY.forEach(y => { c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y + 28); c.lineTo(W, y + 28); c.stroke(); });
        (S.obs || []).forEach(o => { if (o.done && o.k !== 'cur') return; const y = LY[o.lane];
          if (o.k === 'rock') { c.fillStyle = '#6f6a60'; c.beginPath(); c.ellipse(o.x, y + 6, 30, 20, 0, 0, 7); c.fill(); c.fillStyle = '#8c877c'; c.beginPath(); c.ellipse(o.x - 6, y, 14, 9, 0, 0, 7); c.fill(); }
          if (o.k === 'log') { c.fillStyle = '#8a5a2a'; c.fillRect(o.x - 40, y - 4, 80, 20); c.fillStyle = '#c08a50'; c.beginPath(); c.ellipse(o.x + 40, y + 6, 6, 10, 0, 0, 7); c.fill(); }
          if (o.k === 'lotus') { c.fillStyle = '#5bb04a'; c.beginPath(); c.ellipse(o.x, y + 12, 24, 8, 0, 0, 7); c.fill(); c.fillStyle = '#f7a8c4'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(o.x + (i - 2) * 6, y + 2 - Math.abs(i - 2) * -2, 5, 11, (i - 2) * .4, 0, 7); c.fill(); } }
          if (o.k === 'cur') { c.strokeStyle = '#dff3ff'; c.lineWidth = 4; const d = o.lane === 0 ? 1 : o.lane === 2 ? -1 : o.dir; for (let i = -1; i <= 1; i++) { const x = o.x + i * 22; c.beginPath(); c.moveTo(x, y - d * 14); c.lineTo(x, y + d * 14); c.lineTo(x - 7, y + d * 6); c.moveTo(x, y + d * 14); c.lineTo(x + 7, y + d * 6); c.stroke(); } } });
        if (!(S.inv > 0 && Math.sin(t * 30) > 0)) sp(c, 'vcat', 200, (S.y || LY[1]) + 4, t, 1.3, { swim: true });
        if (!S.idle) { txt(c, Math.round(S.dist) + ' m', 20, 34 * TS, 22, '#1d2a33', 'left'); txt(c, 'Lotus ' + S.lotus, 20, 60 * TS, 16, '#1d2a33', 'left'); if (!S.practice) for (let i = 0; i < 3; i++) { c.fillStyle = i < 3 - S.bumps ? '#c8102e' : 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(W - 90 + i * 26, 28, 9, 0, 7); c.fill(); } }
        drawFx(c)(S);
      }
    });
  }

  // =====================================================================
  const CN_SRC = [['Topmarks: The Great Race (the Chinese zodiac story)', 'https://www.topmarks.co.uk/chinesenewyear/ZodiacStory.aspx'], ['University of British Columbia: The 12 zodiacs and the Great Race', 'https://instrcc.ubc.ca/?p=21343']];
  const META = [
    { id: 'raft', group: 'story', name: 'The raft', han: '木筏', from: 'From the Chinese telling: the Goat, the Monkey and the Rooster', pic: 'goat', unit: ' points',
      blurb: 'Three friends, three jobs: clear the weeds, push away the driftwood and crow away the fog to reach the bank together.',
      about: ['In many Chinese tellings of the Great Race, the Goat, the Monkey and the Rooster crossed the river together. The Rooster found a raft, and the Goat and the Monkey cleared the weeds and pushed it to the shore.', 'The Jade Emperor was pleased that they had worked together, and they came eighth, ninth and tenth.'],
      ours: 'Giving each friend one job, and the fog for the Rooster, is our addition. So is the far bank\u2019s distance and the scoring.', src: CN_SRC },
    { id: 'river', group: 'story', name: 'The river crossing', han: '过河', from: 'From the tellings: the Rat rides the Ox', pic: 'ox', unit: ' s (fastest)',
      blurb: 'Swim the Ox across with steady strokes, hold on through the waves, and jump ashore first.',
      about: ['In most tellings the Rat and the Ox reach the river first. The Rat is too small to swim, so it rides on the Ox\u2019s back or head, and leaps off just before the bank to finish first. The Ox comes second.'],
      ours: 'The waves, the grip, the stroke rhythm and the jump timing are our game. In the stories the Ox is kind enough to carry the Rat, and the Rat is clever enough to jump.', src: CN_SRC },
    { id: 'stones', group: 'story', name: 'Stepping stones', han: '踏石', from: 'From the Chinese telling: the Rabbit', pic: 'rabbit', unit: ' carrots',
      blurb: 'Remember which stones are safe and hop the Rabbit across five rivers. On the last, a floating log and a friendly puff of wind.',
      about: ['The Rabbit could not swim, so it hopped across the river on stepping stones. In many tellings it slipped, grabbed a floating log, and the Dragon, flying by, blew a puff of wind that pushed the log to the shore. The Rabbit came fourth.'],
      ours: 'The memory game, the five rivers and the carrots are ours.', src: CN_SRC },
    { id: 'rain', group: 'story', name: 'Make the rain', han: '行雨', from: 'From the Chinese telling: the Dragon', pic: 'dragon', unit: ' s to spare',
      blurb: 'Fly the Dragon over dry rice fields, mind the wind and the umbrellas, and refill from the clouds before the sun is high.',
      about: ['Everyone expected the Dragon to win, because it could fly. But it came fifth. It explained that it had stopped to bring rain to people whose fields were dry, and on the way it helped the Rabbit to shore.', 'Why a dragon? In Chinese legend dragons live in rivers, seas and clouds, and the Dragon Kings rule the rain. When fields were dry, people held processions and dragon dances and hung up pictures of dragons to ask for rain.', 'In the Thai telling the great serpent Naga does the same.'],
      ours: 'The three mornings, the clouds that refill the Dragon, the wind, the umbrellas and the time limit are ours.', src: CN_SRC.concat([['World History Encyclopedia: The Dragon in Ancient China', 'https://www.worldhistory.org/article/1125/the-dragon-in-ancient-china'], ['Wikipedia: Dragon King', 'https://en.wikipedia.org/wiki/Dragon_King']]) },
    { id: 'swim', group: 'story', lang: 'vi', name: 'The Cat\u2019s swim', han: 'mèo bơi', from: 'From the Vietnamese telling: the Cat', pic: 'vcat', unit: ' m',
      blurb: 'Swim the brave Cat as far as you can through rocks, driftwood and currents.',
      about: ['The Vietnamese cycle has the Cat in place of the Rabbit. In our Vietnamese telling the brave Cat swims the river and comes fourth.', 'Why Vietnam has a Cat is not known for certain. One common explanation is that the old word for rabbit (mão) sounds like the word for cat (mèo).'],
      ours: 'This endless swim, with its lotus flowers and currents, is our game. Real cats mostly dislike swimming: this one is a legend.', src: [['Wikipedia: Vietnamese zodiac', 'https://en.wikipedia.org/wiki/Vietnamese_zodiac']] }
  ];
  const ST = S => S.state ? S.state() : S.S;
  const TUTS = {
    raft: [
      { t: 'Three friends, three jobs', hl: '.ar-cv', tb: '<p>The raft floats toward the far bank, and things drift toward it. When one reaches the <b>gold zone</b>, tap the friend named on its label.</p>', b: '<p>The raft floats toward the far bank. Things drift toward it. When one reaches the <b>gold zone</b> in front of the raft, press the friend who can deal with it.</p><p>The label above each one tells you who and which key.</p>' },
      { t: 'The Monkey pulls weeds', hl: '.ar-pads', enter: c => c.practice({ only: ['weed'] }), tb: '<p>Tap <b>Monkey</b> when the green weeds are in the gold zone.</p>', b: '<p>Green weeds: press <kbd>1</kbd> or <kbd>A</kbd>, or tap <b>Monkey</b>, when they are in the gold zone.</p>', todo: 'Clear 2 weeds.', until: c => ST(c).clears.weed >= 2 },
      { t: 'The Goat pushes driftwood', hl: '.ar-pads', enter: c => c.practice({ only: ['log'] }), tb: '<p>Tap <b>Goat</b> when the driftwood is in the gold zone.</p>', b: '<p>Driftwood: press <kbd>2</kbd> or <kbd>S</kbd>, or tap <b>Goat</b>.</p>', todo: 'Push away 2 logs.', until: c => ST(c).clears.log >= 2 },
      { t: 'The Rooster clears the fog', hl: '.ar-pads', enter: c => c.practice({ only: ['fog'] }), tb: '<p>Fog hides what is coming. Tap <b>Rooster</b> when it is in the gold zone.</p>', b: '<p>A fog bank hides what is coming. Press <kbd>3</kbd> or <kbd>D</kbd>, or tap <b>Rooster</b>, to crow it away.</p>', todo: 'Clear 2 fog banks.', until: c => ST(c).clears.fog >= 2 },
      { t: 'All together', hl: '.ar-cv', enter: c => c.practice({}), b: '<p>Now they come mixed. Read each label and press the right friend. Missing one bumps the raft and slows you down, but the raft never sinks.</p>', todo: 'Do 4 jobs in a row of mixed things.', until: c => { const s = ST(c).clears; return s.weed + s.log + s.fog >= 4; } },
      { t: 'You are ready!', enter: c => c.endPractice(), b: '<p>Press <b>Start</b> to cross the whole river. Playing with friends? Each person takes one key, just like the three animals.</p>' }
    ],
    river: [
      { t: 'Swim, Ox!', hl: '.ar-pads', enter: c => c.practice({ practice: 'swim' }), tb: '<p>Tap <b>Ox: swim</b> about twice a second. Steady strokes are faster than quick tapping.</p>', b: '<p>Press <kbd>Space</kbd> (or tap <b>Ox: swim</b>) to swim. Steady strokes, about two a second, are faster than mashing.</p>', todo: 'Make 6 steady strokes.', until: c => ST(c).good >= 6 },
      { t: 'Hold on, Rat!', hl: '.ar-pads', enter: c => c.practice({ practice: 'hold', p0: .3 }), tb: '<p>Waves roll in from the right. Just as one reaches the Ox, tap <b>Rat: hold on</b>.</p>', b: '<p>Waves roll in from the right. Just as one reaches the Ox, press <kbd>W</kbd> or <kbd>\u2191</kbd> (or tap <b>Rat: hold on</b>). Miss three and the Rat slips into the water.</p>', todo: 'Hold on through 2 waves.', until: c => ST(c).held >= 2 },
      { t: 'Jump at the bank', hl: '.ar-cv', enter: c => c.practice({ practice: 'jump', p0: .84 }), tb: '<p>When you see <b>JUMP NOW!</b>, tap <b>Rat: jump!</b> before the Ox reaches the bank. Too early and you splash.</p>', b: '<p>Near the far bank a green zone appears and the words <b>JUMP NOW!</b> Press <kbd>J</kbd> or <kbd>\u2192</kbd> (or tap <b>Rat: jump!</b>) then, before the Ox reaches the bank. Too early and you splash.</p>', todo: 'Jump ashore.', until: c => ST(c).jumped },
      { t: 'You are ready!', enter: c => c.endPractice(), b: '<p>Press <b>Start</b> for the whole crossing: swim, hold on and jump. Try to beat your fastest time.</p>' }
    ],
    stones: [
      { t: 'Watch, then hop', hl: '.ar-cv', enter: c => c.practice({ rounds: [3] }), b: '<p>Some stones are safe and some sink. First the safe stones light up <b>one at a time, from left to right</b>. Remember them!</p>', todo: 'Watch the stones light up.', until: c => ST(c).phase === 'hop' },
      { t: 'Hop across', hl: '.ar-pads', tb: '<p>Now hop in the same order: tap the stone that lit up in each column, from left to right.</p>', b: '<p>Now hop in the same order. Each hop goes to the next column: press <kbd>\u2191</kbd> for the far row, <kbd>\u2192</kbd> for the middle row, or <kbd>\u2193</kbd> for the near row, or tap the stone itself. A wrong stone sinks and the right one flashes.</p>', todo: 'Hop all the way across.', until: c => ST(c).cleared >= 1 },
      { t: 'You are ready!', enter: c => c.endPractice(), b: '<p>The real game has five rivers, each wider than the last, and three carrots: you lose one for each stone that sinks. Watch for the story ending on the last river!</p>' }
    ],
    rain: [
      { t: 'Why a dragon brings rain', hl: '.ar-cv', enter: c => c.practice({}), b: '<p>In Chinese legend, dragons live in rivers, seas and <b>clouds</b>, and they bring the rain that rice needs to grow. In a dry year, farmers asked the dragons for rain.</p><p>So this Dragon drinks from a cloud, then lets the water fall on the fields.</p>' },
      { t: 'Fly the Dragon', hl: '.ar-pads', enter: c => c.practice({}), tb: '<p>Hold the arrow buttons to fly the Dragon.</p>', b: '<p>Fly with the <b>arrow keys</b> or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, or hold the arrow pads.</p>', todo: 'Fly around for a moment.', until: c => ST(c).moved > 1 },
      { t: 'Make it rain', hl: '.ar-cv', tb: '<p>Fly over a brown field and <b>hold</b> the <b>Rain</b> button until the field turns green and shows a \u2714.</p>', b: '<p>Fly over a brown field and <b>hold</b> <kbd>Space</kbd> or <kbd>J</kbd> (or hold <b>Rain</b>). Keep raining until the field turns green and shows a \u2714. Flying lower rains a little faster.</p>', todo: 'Save one field.', until: c => ST(c).fields.some(f => f.saved) },
      { t: 'Fill up from a cloud', hl: '.ar-cv', enter: c => { const s = ST(c); s.water = .1; }, b: '<p>Your rain runs out (see the <b>Rain</b> bar). Fly up <b>into a white cloud</b> and stay there until the bar is full.</p>', todo: 'Fill up from a cloud.', until: c => ST(c).refills >= 1 },
      { t: 'Wind slants the rain', hl: '.ar-cv', enter: c => c.practice({ day: 1, blow: 260 }), b: '<p>The <b>blue ring</b> on the ground shows where your rain lands. Wind pushes it sideways. Move until the ring is on a brown field, then rain. Flying <b>low</b> slants it less.</p>', todo: 'Save one field in the wind.', until: c => ST(c).day === 1 && ST(c).fields.some(f => f.saved) },
      { t: 'Umbrellas', hl: '.ar-cv', enter: c => c.practice({ day: 2, blow: .001 }), b: '<p>Rain on an <b>umbrella</b> does not reach the field. Keep raining on it for a moment and the villager <b>runs on</b>, or water another field first.</p>', todo: 'Make one villager run on.', until: c => ST(c).shooed >= 1 },
      { t: 'You are ready!', enter: c => c.endPractice(), b: '<p>The real game has <b>three mornings</b>: dry fields, then wind, then wind and umbrellas. Fields slowly dry out again, so do not leave one half-wet!</p>' }
    ],
    swim: [
      { t: 'Change lanes', hl: '.ar-pads', enter: c => c.practice({ only: ['lotus'] }), tb: '<p>The Cat swims on its own. Tap <b>Up</b> or <b>Down</b> to change lanes, and swim into the pink <b>lotus flowers</b>.</p>', b: '<p>The Cat swims on its own. Move up and down between three lanes with <kbd>\u2191</kbd>/<kbd>W</kbd> and <kbd>\u2193</kbd>/<kbd>S</kbd>, or tap the top or bottom of the river.</p><p>Pink <b>lotus flowers</b> are good: swim into them.</p>', todo: 'Collect 3 lotus flowers.', until: c => ST(c).lotus >= 3 },
      { t: 'Dodge!', hl: '.ar-cv', enter: c => c.practice({ only: ['rock', 'log', 'lotus'] }), b: '<p><b>Rocks</b> and <b>driftwood</b> bump the Cat. Move to another lane before they reach it.</p>', todo: 'Dodge 4 rocks or logs.', until: c => ST(c).passed >= 4 },
      { t: 'Currents', hl: '.ar-cv', b: '<p>Pale blue <b>arrows</b> are currents. Swim into one and it pushes the Cat into the next lane, so look where it will send you.</p>' },
      { t: 'You are ready!', enter: c => c.endPractice(), b: '<p>In the real game the river gets faster and faster. Three bumps and the Cat climbs out to rest. How far can you swim?</p>' }
    ]
  };
  const FNS = { raft, river: crossing, stones, rain, swim };
  META.forEach(m => M.add(m, FNS[m.id], TUTS[m.id]));
})();
