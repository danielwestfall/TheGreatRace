// Lo hei: the New Year salad that everybody tosses. First put the eight parts on the plate, each with its wish, then toss it seven times, as high as you can.
// A friend's link (#g-lohei!h=38) brings the height they reached. Only the best height is kept.
(() => {
  const M = MINI, data = M.store, esc = M.esc, TOP = 88, TAU = Math.PI * 2, INK = '#2a1712';
  // [id, name, the wish in Chinese, how to say it, what it means, the clue, colours]
  const PARTS = [
    ['fish', 'Raw fish', '年年有余', 'niánnián yǒuyú', 'More than enough, every year', 'The word for me sounds just like “more than enough”.', ['#ffa07a', '#ffc2a8']],
    ['pomelo', 'Pomelo', '大吉大利', 'dàjí dàlì', 'Good luck and smooth sailing', 'I am a big, juicy fruit, and I bring good luck.', ['#ffe680', '#fff3b8']],
    ['spice', 'Pepper and cinnamon', '招财进宝', 'zhāocái jìnbǎo', 'Come in, wealth and treasure', 'I come in little red packets, like New Year money.', ['#d8202e', '#f0a04a']],
    ['oil', 'Oil and plum sauce', '一本万利', 'yīběn wànlì', 'A little work brings a great reward', 'Pour me round and round the plate.', ['#f5b82e', '#c8601e']],
    ['carrot', 'Carrot', '鸿运当头', 'hóngyùn dāngtóu', 'Good luck is on its way', 'I am bright orange, and rabbits are said to love me.', ['#ff7a1a', '#ff9a3a']],
    ['radish', 'Green radish', '青春永驻', 'qīngchūn yǒngzhù', 'Forever young', 'Green is the colour of spring, and of staying young.', ['#5ab04a', '#8ed06a']],
    ['peanut', 'Crushed peanuts', '金银满屋', 'jīnyín mǎnwū', 'A house full of gold and silver', 'I am crunchy, and I come out of a shell.', ['#d8a25a', '#f0cc8a']],
    ['crisps', 'Golden crisps', '满地黄金', 'mǎndì huángjīn', 'Gold all over the floor', 'I look like tiny golden pillows.', ['#ffc93a', '#ffe07a']]];
  // What everybody calls out with each toss, in order: [in Chinese, how to say it, what it means]. The last one is Hokkien, so no Mandarin voice reads it.
  const CALLS = [['万事如意', 'wànshì rúyì', 'May everything go as you wish'], ['身体健康', 'shēntǐ jiànkāng', 'May you be strong and healthy'], ['恭喜发财', 'gōngxǐ fācái', 'May you grow rich'], ['风生水起', 'fēngshēng shuǐqǐ', 'May everything go fast and well'], ['甜甜蜜蜜', 'tiántián mìmì', 'May your days together be sweet'], ['捞起', 'lāo qǐ', 'Toss it up! In Cantonese: lo hei'], ['发啊', 'Huat ah!', 'May you get lucky and grow rich']];
  const aloud = t => { if (!AUDIO.muted) NARRATE.call(t); };
  // How high is that? The world is drawn in metres, with these things in it.
  const MARKS = [[2.1, 'the door'], [4.2, 'the lanterns'], [8, 'the roof'], [15, 'the big tree'], [30, 'the pagoda'], [45, 'the kites'], [60, 'the clouds'], [TOP, 'the moon']];
  // Who stands where: [animal, x, where the feet are, height, mirrored]. Three behind the table and one at each side; the front is the player's place.
  const CREW = [['ox', -.72, .4, 1.26, 1], ['tiger', .72, .4, 1.26, 0], ['pig', 0, .4, 1.22, 0], ['rabbit', -1.33, .02, 1.3, 1], ['rat', 1.33, .02, 1.22, 0]], TOSSES = 7, TW = 1.08;
  // Each dance picture has eight poses. Where the hands are in some of them, as parts of the height: [out from the middle, up from the feet]
  const HANDS = { 0: [.4, .48], 2: [.33, .72], 5: [.38, .68] }, SHEET = {};
  const sheet = id => { let i = SHEET[id]; if (!i) { i = SHEET[id] = new Image(); i.onload = () => { i.ok = true; }; i.src = 'assets/dances/' + id + '.webp'; } return i.ok ? i : null; };
  const frame = id => { const s = ASSETS.sprite(id === 'goat' ? YANG.form : id, 'idle'), a = s && s.anims.idle; return a && ASSETS.loaded(a.img) ? a.img : null; };
  const over = h => { let m = ''; for (const [y, n] of MARKS) if (h >= y) m = n; return m; };
  const reach = (p, weak) => Math.max(.6, TOP * (p / TOSSES) ** 1.7 * (weak ? .55 : 1));

  function part(c, k, x, y, s, n = 9) { // a small heap of one part, s wide
    const [id, , , , , , [a, b]] = PARTS[k], R = i => { const q = Math.sin(i * 91.7 + k * 17.3) * 9999; return q - Math.floor(q); };
    c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(1, s * .035);
    for (let i = 0; i < n; i++) { const r = Math.sqrt(R(i)) * s * .36, t = R(i + 40) * TAU, px = Math.cos(t) * r, py = Math.sin(t) * r * .55 - (n - i < 4 ? s * .1 : 0); bit(c, id, px, py, s * .3, R(i + 80) * TAU, i % 2 ? a : b); }
    c.restore();
  }
  function bit(c, id, x, y, s, rot, col) { // one piece
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath();
    if (id === 'carrot' || id === 'radish') c.roundRect(-s * .8, -s * .14, s * 1.6, s * .28, s * .12);
    else if (id === 'fish') { c.moveTo(-s * .7, s * .1); c.quadraticCurveTo(0, -s * .6, s * .7, s * .05); c.quadraticCurveTo(0, s * .45, -s * .7, s * .1); }
    else if (id === 'pomelo') { c.moveTo(-s * .5, 0); c.quadraticCurveTo(0, -s * .5, s * .5, 0); c.quadraticCurveTo(0, s * .3, -s * .5, 0); }
    else if (id === 'spice') c.roundRect(-s * .32, -s * .46, s * .64, s * .92, s * .08);
    else if (id === 'oil') { c.moveTo(0, -s * .6); c.bezierCurveTo(s * .6, s * .1, s * .4, s * .5, 0, s * .5); c.bezierCurveTo(-s * .4, s * .5, -s * .6, s * .1, 0, -s * .6); }
    else if (id === 'peanut') c.ellipse(0, 0, s * .28, s * .2, 0, 0, TAU);
    else c.roundRect(-s * .42, -s * .32, s * .84, s * .64, s * .2);
    c.fill(); if (s > 9) c.stroke(); c.restore();
  }

  function game(root) {
    const from = /^#g-lohei!h=(\d{1,2})$/.exec(location.hash), rival = from ? Math.min(TOP, +from[1]) : 0, best = () => (data.lohei || {}).best || 0;
    const people = FESTIVE.today(), cn = TELLINGS.find(t => t.id === 'cn').start(people.getFullYear()), seventh = FESTIVE.gap(new Date(people.getFullYear(), cn.m - 1, cn.d), people) === 6;
    let S = null, raf = 0, last = 0, now = 0, zoom = 0, base = 0, V = { W: 800, H: 480, k: 1 };
    root.innerHTML = (rival ? '<p class="lh-rival"><b>Your friend tossed it ' + rival + ' m high.</b> <span>Can you go higher?</span></p>' : '') + (seventh ? '<p class="lh-rival"><b>Today is the seventh day of the New Year, everybody’s birthday!</b> <span>It is the best day for lo hei.</span></p>' : '') +
      '<div class="lh"><div class="lh-pic"><canvas class="lh-cv" role="img" aria-label="A round table with a big plate of salad, and animal friends with chopsticks"></canvas><p class="lh-shout" aria-hidden="true" hidden></p></div><div class="lh-low"></div><p class="small lh-msg" role="status"></p></div>';
    const $ = s => root.querySelector(s), cv = $('.lh-cv'), c = cv.getContext('2d', { alpha: false }), low = $('.lh-low'), say = t => { $('.lh-msg').textContent = t; };
    const fresh = () => ({ mode: 'start', k: 0, in: [], wrong: 0, n: 0, p: 0, heights: [], m: 0, mt: 0, fly: null, land: [], t: 0, over: false });

    // ---- the words and buttons under the picture
    function start() { S = fresh(); low.innerHTML = '<p class="lh-lead">Everybody stands round the table. Put the salad together, then toss it high and call out your wishes!</p><p class="row"><button class="btn big" type="button" data-start>Make the salad</button>' + (best() ? '<button class="btn ghost" type="button" data-skip>Straight to the toss</button>' : '') + '</p>'; $('[data-start]').onclick = () => { M.hit('click'); ask(); M.show($('.lh')); }; const k = $('[data-skip]'); if (k) k.onclick = () => { S.in = PARTS.map((p, i) => i); ready(); M.show($('.lh')); }; }
    function ask() {
      S.mode = 'build'; const k = S.k, w = PARTS[k], others = M.shuffle(PARTS.map((p, i) => i).filter(i => i !== k && !S.in.includes(i))), spare = M.shuffle(S.in.slice()), list = M.shuffle([k, ...others.concat(spare).slice(0, 2)]);
      low.innerHTML = '<div class="lh-wish"><p class="lh-n">' + (k + 1) + ' of ' + PARTS.length + '</p><p class="lh-zh"><b lang="zh-Hans" data-l10n="off">' + w[2] + '</b> <i data-l10n="off">' + w[3] + '</i></p><p class="lh-mean">' + w[4] + '</p><p class="lh-clue">' + w[5] + '</p></div><div class="lh-bowls" role="group" aria-label="What goes on the plate?">' + list.map(i => '<button type="button" data-p="' + i + '"><canvas width="160" height="110" aria-hidden="true"></canvas><b>' + PARTS[i][1] + '</b></button>').join('') + '</div>';
      low.querySelectorAll('[data-p]').forEach(b => { const q = b.querySelector('canvas').getContext('2d'); q.fillStyle = '#fff'; q.strokeStyle = INK; q.lineWidth = 4; q.beginPath(); q.ellipse(80, 66, 70, 36, 0, 0, TAU); q.fill(); q.stroke(); part(q, +b.dataset.p, 80, 62, 110);
        b.onclick = () => { const i = +b.dataset.p; if (i !== k) { b.disabled = true; M.hit('low'); say('That is for another wish. Read the clue again!'); const f = low.querySelector('[data-p]:not([disabled])'); if (f) f.focus({ preventScroll: true }); return; }
          S.in.push(k); S.drop = now; M.hit('chime'); aloud(w[2]); say(''); S.k++; if (S.k < PARTS.length) ask(); else ready(); const f = low.querySelector('button'); if (f) f.focus({ preventScroll: true }); }; });
    }
    function ready() {
      S.mode = 'toss'; S.mt = 0; low.innerHTML = '<div class="lh-wish lh-call"></div><p class="lh-count"></p><p class="row"><button class="btn big lh-go" type="button">Lo hei!</button></p><p class="small">Say the wish out loud, and press when the marker is in the gold. <span class="keyhint">(Space)</span></p>';
      $('.lh-go').onclick = toss; count(); say('The salad is ready. Lift your chopsticks!');
    }
    const count = () => { const w = CALLS[Math.min(TOSSES - 1, S.n)]; $('.lh-call').innerHTML = '<p class="lh-n">' + (S.n >= TOSSES - 1 ? 'The last one is the loudest!' : 'Call it out together!') + '</p><p class="lh-zh"><b lang="zh-Hans" data-l10n="off">' + w[0] + '</b> <i data-l10n="off">' + w[1] + '</i></p><p class="lh-mean">' + w[2] + '</p>'; $('.lh-count').innerHTML = '<span>Toss ' + Math.min(TOSSES, S.n + 1) + ' of ' + TOSSES + '</span>' + (S.heights.length ? ' <b>Highest: ' + top() + ' m</b>' : ''); };
    const top = () => Math.round(Math.max(0, ...S.heights)), gold = () => .2 - S.n * .008, speed = () => (1.9 + S.n * .3) * (M.RM() ? .7 : 1);
    function toss() {
      if (!S || S.mode !== 'toss' || S.fly) return; const d = Math.abs(S.m), g = gold(), q = d < g ? 1 : d < g * 2.6 ? .62 : .2; S.p += q; S.n++; S.good = q > .5;
      const h = reach(S.p, q < .5); S.heights.push(h); AUDIO.init(); M.hit(q === 1 ? 'gong' : q > .5 ? 'drum' : 'low'); if (q === 1 && S.n < TOSSES) AUDIO.fx('cheer');
      const call = CALLS[S.n - 1]; if (S.n < TOSSES) aloud(call[0]); else AUDIO.fx('cheer');
      S.fly = { h, call, t: 0, T: 1.5 + Math.sqrt(h) * .16, bits: Array.from({ length: 64 }, (_, i) => ({ k: S.in[i % S.in.length], f: i < 3 ? 1 - i * .04 : .3 + Math.random() * .66, x: (Math.random() - .5) * 1.3, r: Math.random() * TAU, v: (Math.random() - .5) * 9, d: Math.random() * .12 })) };
      const m = over(h), sh = $('.lh-shout'); sh.innerHTML = '<b>' + (S.n === TOSSES ? 'Huat ah!' : q === 1 ? 'Perfect!' : q > .5 ? 'Lo hei!' : 'Oops!') + '</b><span>' + Math.max(1, Math.round(h)) + ' m</span>'; sh.hidden = false; sh.classList.remove('pop'); void sh.offsetWidth; sh.classList.add('pop');
      say((q === 1 ? 'Right in the gold!' : q > .5 ? 'A good toss.' : 'A little too ' + (S.m < 0 ? 'early' : 'late') + '.') + (m === 'the moon' ? ' All the way to the moon!' : m ? ' Higher than ' + m + '!' : ''));
      if (S.n === TOSSES) { S.mode = 'last'; $('.lh-go').disabled = true; }
    }
    function end() {
      S.over = true; S.mode = 'end'; const h = top(), nb = h > best(), m = over(h); if (nb) { data.lohei = { best: h }; M.keep(); }
      const text = 'Your salad flew ' + h + ' m high!' + (m === 'the moon' ? ' All the way to the moon!' : m ? ' Higher than ' + m + '!' : '') + (nb ? ' That is a new best!' : ' Your best is ' + best() + ' m.') + (rival ? h > rival ? ' You beat your friend!' : h === rival ? ' Just as high as your friend!' : ' Your friend went ' + (rival - h) + ' m higher.' : '');
      low.innerHTML = '<p class="lh-lead">' + text + '</p><p class="row"><button class="btn" type="button" data-again>Toss again</button><button class="btn ghost" type="button" data-send>Send it to a friend</button><button class="btn ghost" type="button" data-start>Make the salad</button></p>'; say('');
      const again = () => { const k = S.in; S = fresh(); S.in = k.length ? k : PARTS.map((p, i) => i); ready(); }, send = async () => { const t = L10N.T('I tossed the New Year salad ' + h + ' m high. Can you go higher?'), url = INVITE.SITE_URL + '#g-lohei!h=' + Math.max(1, h); if (!await INVITE.send.share(null, '', t, url)) INVITE.send.copy(t, url, say); };
      $('[data-again]').onclick = again; $('[data-send]').onclick = send; $('[data-start]').onclick = () => { S = fresh(); ask(); };
      M.winner({ title: 'Huat ah!', text, after: 500, again, back: () => $('[data-again]'), look: 'See the table', extra: { label: 'Send it to a friend', go: send }, next: M.nextUp(['lion', 'crackers', 'kitchen', 'decorate', 'race']) });
    }

    // ---- the picture
    function size() { const w = cv.clientWidth, tall = w < 620, h = Math.round(Math.min(w * (tall ? 1.02 : .56), innerHeight * (tall ? .5 : .46))), d = Math.min(2, devicePixelRatio || 1); cv.style.height = h + 'px'; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } V = { W: w, H: h, d }; zoom = base = 0; }
    function draw() {
      const { W, H, d } = V, fl = S.fly, build = S.mode === 'build' || S.mode === 'start', peak = fl ? fl.h * Math.sin(Math.min(1, fl.t / (fl.T * .5)) * Math.PI / 2) : 0, still = M.RM();
      const low = build || S.mode === 'end' ? H * .93 : H - Math.min(54, H * .27); base = base ? base + (low - base) * .12 : low;
      const want = fl ? base * .95 / Math.max(3.4, peak * 1.16 + 1) : Math.min(base / (build ? 1.9 : 2.1), W / 3.6); zoom = zoom ? zoom + (want - zoom) * (fl && fl.t < fl.T * .55 ? .3 : .09) : want; const z = zoom, gy = base, X = m => W / 2 + m * z, Y = m => gy - m * z;
      c.setTransform(d, 0, 0, d, 0, 0); const up = Math.min(1, H / z / 90), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix('#3a2468', '#0b1038', up)); g.addColorStop(1, mix('#e8785a', '#40306e', up)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { const q = (i * .618) % 1, r = (i * .377 + .13) % 1; c.globalAlpha = (.25 + .7 * up) * (.5 + .5 * Math.sin(now * 1.6 + i)); c.fillStyle = '#fff6d6'; c.fillRect(q * W, r * H * .75, 2 + i % 3 * .6, 2 + i % 3 * .6); } c.globalAlpha = 1;
      // the moon, clouds, kites, pagoda, tree and house, each at its own height
      const mr = Math.max(5.5 * z, 26), mx = X(Math.min(20, W / z * .24)), my = Y(TOP) - mr * .2; if (my > -mr * 2) { c.fillStyle = 'rgba(255,242,192,.25)'; disc(mx, my, mr * 1.5); c.fillStyle = '#fff3cf'; disc(mx, my, mr); c.fillStyle = '#ecd9a4'; disc(mx - mr * .3, my - mr * .2, mr * .2); disc(mx + mr * .25, my + mr * .3, mr * .26); }
      const wide = W / z; for (const [x, y, s] of [[-.3, 60, 4.6], [.36, 57, 3.6], [.05, 63, 3]]) { const r = s * z; if (Y(y) < -r * 2) continue; c.fillStyle = 'rgba(255,255,255,.9)'; for (const [a, b, q] of [[-1, .1, .6], [-.3, -.3, .8], [.5, -.2, .7], [1.1, .15, .5]]) disc(X(x * Math.min(wide, 90)) + a * r, Y(y) + b * r, q * r); }
      for (const [x, col] of [[-16, '#e8404a'], [13, '#3aa0e0']]) { const s = 2.6 * z, kx = X(x) + Math.sin(now + x) * s * .2, ky = Y(44); if (ky < -s * 2) continue; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(kx, ky); c.quadraticCurveTo(X(x * .5), Y(20), X(x * .8), Y(0)); c.stroke(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = Math.max(1, s * .06); c.beginPath(); c.moveTo(kx, ky - s); c.lineTo(kx + s * .7, ky); c.lineTo(kx, ky + s); c.lineTo(kx - s * .7, ky); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd34a'; disc(kx, ky, s * .28); }
      const lw = m => { c.lineWidth = Math.max(1.2, Math.min(5, m * z)); c.strokeStyle = INK; };
      { const x0 = Math.max(-26, -wide * .36 - 4); for (let i = 0; i < 6; i++) { const w = 5.2 - i * .62, y = i * 4.5; c.fillStyle = '#b8323a'; lw(.14); c.fillRect(X(x0 - w * .36), Y(y + 4.5), w * .72 * z, 4.6 * z); c.strokeRect(X(x0 - w * .36), Y(y + 4.5), w * .72 * z, 4.6 * z); c.fillStyle = '#ffd873'; for (const q of [-.2, .06]) c.fillRect(X(x0 + w * q), Y(y + 2.9), w * .14 * z, 1.7 * z); roof(x0, y + 4.1, w * .68, 1.3, '#2f5f6a'); } c.beginPath(); c.moveTo(X(x0), Y(30.4)); c.lineTo(X(x0), Y(27)); lw(.4); c.strokeStyle = '#f5b82e'; c.stroke(); }
      { const x = Math.min(13, wide * .36 + 5); c.fillStyle = '#6a4434'; lw(.16); c.beginPath(); c.moveTo(X(x - .7), Y(0)); c.lineTo(X(x - .35), Y(9)); c.lineTo(X(x + .35), Y(9)); c.lineTo(X(x + .7), Y(0)); c.fill(); c.stroke(); for (const [a, b, r, f] of [[-2.3, 8.3, 2.5, '#2f7a4a'], [2.3, 8.6, 2.6, '#2f7a4a'], [0, 10.4, 3.2, '#3f9458'], [0, 12.7, 2.2, '#52aa66']]) { c.fillStyle = f; disc(X(x + a), Y(b), r * z); c.stroke(); } }
      // the house behind the table: 8 m high, with the door at 2.1 m and a row of lanterns at 4.2 m
      c.fillStyle = '#f2d9b0'; lw(.07); c.fillRect(X(-5.4), Y(5.6), 10.8 * z, 5.6 * z); c.strokeRect(X(-5.4), Y(5.6), 10.8 * z, 5.6 * z); c.fillStyle = '#b8323a'; for (const x of [-5.4, -1.9, 1.6, 5.1]) c.fillRect(X(x), Y(5.6), .3 * z, 5.6 * z);
      c.fillStyle = '#a3232c'; c.fillRect(X(-.95), Y(2.1), 1.9 * z, 2.1 * z); c.strokeRect(X(-.95), Y(2.1), 1.9 * z, 2.1 * z); c.beginPath(); c.moveTo(X(0), Y(2.1)); c.lineTo(X(0), Y(0)); c.stroke(); for (const x of [-4.4, 2.5]) { c.fillStyle = '#ffd873'; c.fillRect(X(x), Y(2.3), 1.9 * z, 1.3 * z); c.strokeRect(X(x), Y(2.3), 1.9 * z, 1.3 * z); c.beginPath(); for (const q of [.63, 1.27]) { c.moveTo(X(x + q), Y(2.3)); c.lineTo(X(x + q), Y(1)); } c.moveTo(X(x), Y(1.65)); c.lineTo(X(x + 1.9), Y(1.65)); c.stroke(); }
      for (let i = 0; i < 6; i++) { const x = -4 + i * 1.6 + Math.sin(now * 1.4 + i) * .03; c.strokeStyle = INK; c.beginPath(); c.moveTo(X(x), Y(5.4)); c.lineTo(X(x), Y(4.5)); c.stroke(); c.fillStyle = '#e8202f'; c.beginPath(); c.ellipse(X(x), Y(4.2), .38 * z, .31 * z, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd34a'; c.fillRect(X(x - .15), Y(4.56), .3 * z, .09 * z); c.fillRect(X(x - .15), Y(3.93), .3 * z, .09 * z); } roof(0, 5.6, 6.3, 2.4, '#3f6f7a');
      c.fillStyle = '#8a4a3a'; c.fillRect(0, Y(.42), W, H); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, Y(.42), W, Math.max(2, .03 * z));
      // friends, the table and the plate
      const age = S.drop ? now - S.drop : 9, adds = S.in.length && age < .7 ? (S.in.length - 1) % CREW.length : -1, joy = S.joy ? now - S.joy : 9;
      const pose = i => { // [pose, hop, lean, where the tips of the chopsticks are in the plate, 'up' in the air, or null when they are put down]
        const sway = still ? 0 : Math.sin(now * 2.2 + i * 1.9), side = CREW[i][1];
        if (fl) return fl.t < .14 ? [0, 0, 0, [0, -.03]] : fl.t < .6 ? [2, still ? 0 : Math.sin((fl.t - .14) / .46 * Math.PI) * .07, 0, 'up'] : [still || (fl.t * 3 + i * .5) % 2 < 1 ? 2 : 5, 0, sway * .04, 'up'];
        if (S.mode === 'end') return still ? [5, 0, 0, null] : [[0, 6, 0, 7, 2, 5, 2, 5][Math.floor(now * 2.6 + (i % 2) * 2) % 8], 0, 0, null];
        if (joy < 1.1 && S.good) return [5, still ? 0 : Math.abs(Math.sin(joy * 7 + i)) * .05, sway * .04, 'up'];
        if (i === adds) return [0, 0, side > 0 ? -.07 : side ? .07 : 0, [0, (1 - age / .7) * .3]];
        if (build && age < .9 && S.in.length) return [5, 0, sway * .03, 'up'];
        return [0, 0, sway * .025, S.mode === 'toss' ? [(still ? 0 : Math.sin(now * 5 + i * 2) * .07), .02 + (still ? 0 : Math.abs(Math.cos(now * 5 + i * 2)) * .05)] : [.1, .2]]; };
      const now5 = CREW.map((w, i) => pose(i));
      const pal = i => { const [id, x, y, s, flip] = CREW[i], [p, hop, lean] = now5[i], im = sheet(id === 'goat' ? YANG.form : id), k = s * z;
        c.fillStyle = 'rgba(30,10,10,.28)'; c.beginPath(); c.ellipse(X(x), Y(y), .3 * k, .055 * k, 0, 0, TAU); c.fill();
        c.save(); c.translate(X(x), Y(y + hop)); c.rotate(lean); if (flip) c.scale(-1, 1); if (im) { const w = im.width / 8, h = im.height; c.drawImage(im, p * w, 0, w, h, -k * w / h / 2, -k * .985, k * w / h, k); } else { const f = frame(id); if (f) c.drawImage(f, -k * .62, -k * 1.16, k * 1.25, k * 1.25); } c.restore(); };
      // one pair of chopsticks for everybody, from the hand nearest the plate to the salad
      const hand = (i, far) => { const [, x, y, s] = CREW[i], [p, hop, lean] = now5[i], q = (x > 0 ? -1 : 1) * (far ? -1 : 1), [a, b] = HANDS[p] || HANDS[0]; return [x + q * a * s * .96 + lean * b * s, y + hop + b * s]; };
      const sticks = i => { const t = now5[i][3]; if (!t || S.mode === 'start') return; const x = CREW[i][1], back = i < 3, q = x > 0 ? 1 : -1, up = t === 'up', [hx, hy] = hand(i, up && back), tx = up ? hx + (back ? q : -q) * .1 : (back ? x * .55 + (x ? 0 : .16) : q * .42) + t[0] * (back ? 1 : -q), ty = up ? hy + .36 : (back ? .7 : .68) + t[1] * (back ? .8 : 1);
        for (const o of [-1, 1]) { const dx = tx - hx, dy = ty - hy, l = Math.hypot(dx, dy) || 1, ex = hx - dx / l * .14, ey = hy - dy / l * .14, nx = -dy / l * .032 * o, ny = dx / l * .032 * o; for (const [col, w] of [[INK, .052], ['#e8404a', .03]]) { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w * z; c.beginPath(); c.moveTo(X(ex + nx * .6), Y(ey + ny * .6)); c.lineTo(X(tx + nx), Y(ty + ny)); c.stroke(); } } };
      for (const i of [0, 1, 2]) pal(i);
      c.fillStyle = 'rgba(30,10,10,.25)'; c.beginPath(); c.ellipse(X(0), Y(.06), .95 * z, .1 * z, 0, 0, TAU); c.fill(); c.fillStyle = '#8a4a24'; lw(.03); for (const q of [-.7, .58]) { c.fillRect(X(q), Y(.5), .12 * z, .46 * z); c.strokeRect(X(q), Y(.5), .12 * z, .46 * z); }
      c.fillStyle = '#b01826'; c.beginPath(); c.moveTo(X(-TW), Y(.64)); for (let i = 0; i < 8; i++) { const a = -TW + i * TW / 4; c.quadraticCurveTo(X(a + TW / 8), Y(.2 - Math.sin((i + .5) / 8 * Math.PI) * .16), X(a + TW / 4), Y(.38 - Math.sin((i + 1) / 8 * Math.PI) * .18)); } c.lineTo(X(TW), Y(.64)); c.fill(); c.stroke(); c.fillStyle = '#d8303c'; oval(0, .64, TW, .2); c.fillStyle = '#fffaf0'; oval(0, .66, .76, .145); c.fillStyle = '#ffeccc'; oval(0, .67, .61, .105);
      const inair = fl && fl.t > .14; if (!inair) S.in.forEach((k, i) => { const a = i / 8 * TAU - 1.2, mid = k === 0; let x = mid ? 0 : Math.cos(a) * .4, y = mid ? .71 : .68 + Math.sin(-a) * .06; if (i === S.in.length - 1 && adds >= 0) { const u = Math.min(1, age / .6), [hx, hy] = hand(adds); x = hx + (x - hx) * u; y = hy + (y - hy) * u + Math.sin(u * Math.PI) * .35; } part(c, k, X(x), Y(y), .36 * z); });
      for (const i of [0, 1, 2]) sticks(i); for (const i of [3, 4]) { pal(i); sticks(i); }
      for (const q of S.land) bit(c, PARTS[q.k][0], X(q.x), Y(q.y), .075 * z, q.r, PARTS[q.k][6][0]);
      if (rival && Y(rival) > 0) { c.setLineDash([8, 8]); c.strokeStyle = '#7ad0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Y(rival)); c.lineTo(W, Y(rival)); c.stroke(); c.setLineDash([]); label(L10N.T('Your friend') + ': ' + rival + ' m', W - 10, Y(rival) - 6, 'right'); }
      if (fl) { for (const b of fl.bits) { const u = Math.max(0, Math.min(1, (fl.t / fl.T - b.d * .4) / (1 - b.d * .4))); if (u >= 1) continue; const y = .8 + fl.h * b.f * 4 * u * (1 - u), x = b.x * (.5 + Math.sin(u * Math.PI) * (1 + fl.h * .1)); bit(c, PARTS[b.k][0], X(x), Y(y), Math.max(5.5, .12 * z), b.r + b.v * fl.t, PARTS[b.k][6][b.f > .6 ? 0 : 1]); }
        if (peak > 1.4) { const y = Y(.8 + peak); c.setLineDash([10, 8]); c.strokeStyle = '#ffd34a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]); label(Math.round(peak) + ' m', 10, y + 20, 'left'); } }
      if (fl && fl.call && fl.t > .12 && fl.t < 2) { const u = still ? 1 : Math.min(1, (fl.t - .12) / .18); c.globalAlpha = Math.min(1, (2 - fl.t) * 5); bubble(fl.call[0], -1, '"Ma Shan Zheng", serif', 30, u); bubble(fl.call[1], 1, 'Fredoka, sans-serif', 17, u); c.globalAlpha = 1; }
      function bubble(t, q, font, px, u) { const k = Math.max(.8, Math.min(1.25, W / 480, H / 230)) * u, gap = W > 620 ? 96 : 3, tx = X(q * 1.33), ty = Y(1.42); c.font = '600 ' + px * k + 'px ' + font; if (px === 30) c.font = px * k + 'px ' + font; const w = c.measureText(t).width + 24 * k, h = 42 * k, near = Math.max(6, Math.min(W - w - 6, tx - w / 2 + q * w * .2)), x = q < 0 ? Math.min(near, W / 2 - gap - w) : Math.max(near, W / 2 + gap), y = ty - h - 12 * k; c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.roundRect(x, y, w, h, 14 * k); c.stroke(); c.fill(); const a = Math.max(x + 18 * k, Math.min(x + w - 18 * k, tx)); c.beginPath(); c.moveTo(a - 7 * k, y + h - 1); c.lineTo(Math.max(a - 16 * k, Math.min(a + 16 * k, tx)), ty); c.lineTo(a + 7 * k, y + h - 1); c.stroke(); c.fill(); c.fillStyle = '#a00d24'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x + w / 2, y + h * .53); }
      if (S.mode === 'toss' && !fl) { const w = Math.min(W - 40, 440), x = W / 2, y = H - 26, g1 = gold(); c.fillStyle = '#2a1712'; c.beginPath(); c.roundRect(x - w / 2 - 4, y - 15, w + 8, 30, 15); c.fill(); c.fillStyle = '#8a5a4a'; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 22, 11); c.fill(); c.fillStyle = '#f0a04a'; c.fillRect(x - w / 2 * g1 * 2.6, y - 11, w * g1 * 2.6, 22); c.fillStyle = '#ffd34a'; c.fillRect(x - w / 2 * g1, y - 11, w * g1, 22);
        const mx = x + S.m * w / 2; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(mx - 6, y - 19, 12, 38, 6); c.fill(); c.stroke(); }
      function disc(x, y, r) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); c.fill(); }
      function oval(x, y, a, b) { c.beginPath(); c.ellipse(X(x), Y(y), a * z, b * z, 0, 0, TAU); c.fill(); c.stroke(); }
      function roof(x, y, w, h, f) { c.fillStyle = f; c.beginPath(); c.moveTo(X(x - w), Y(y + .12 * h)); c.quadraticCurveTo(X(x - w * .6), Y(y + h * .16), X(x - w * .5), Y(y + h)); c.lineTo(X(x + w * .5), Y(y + h)); c.quadraticCurveTo(X(x + w * .6), Y(y + h * .16), X(x + w), Y(y + .12 * h)); c.quadraticCurveTo(X(x + w * .9), Y(y - .1 * h), X(x + w * .8), Y(y - .1 * h)); c.lineTo(X(x - w * .8), Y(y - .1 * h)); c.quadraticCurveTo(X(x - w * .9), Y(y - .1 * h), X(x - w), Y(y + .12 * h)); c.fill(); c.stroke(); }
      function label(t, x, y, al) { c.font = '600 16px Fredoka, sans-serif'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#1c1030'; c.strokeText(t, x, Math.max(18, y)); c.fillStyle = '#ffe27a'; c.fillText(t, x, Math.max(18, y)); }
    }
    const mix = (a, b, t) => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join() + ')';
    function step(dt) {
      if (S.mode === 'toss' && !S.fly) { S.mt += dt * speed(); S.m = Math.sin(S.mt - Math.PI / 2); }
      const f = S.fly; if (f) { f.t += dt; if (f.t >= f.T) { S.land = f.bits.filter((b, i) => i % 7 === 0 || Math.abs(b.x) > .58).map(b => ({ k: b.k, x: b.x * 1.9, y: Math.abs(b.x) > .55 ? .02 : .68, r: b.r })).concat(S.land).slice(0, 40); S.fly = null; S.joy = now; $('.lh-shout').hidden = true; M.hit('sticks'); S.mt = 0; if (S.mode === 'last') end(); else count(); } }
    }
    function loop(ms) { raf = requestAnimationFrame(loop); if (!cv.isConnected) return; const dt = Math.min(.05, (ms - (last || ms)) / 1000) * (A11Y.open ? 0 : A11Y.speed()); last = ms; now += dt; if (cv.clientWidth !== V.W) size(); step(dt); draw(); }
    const key = e => { if (e.code === 'Space' && S.mode === 'toss' && !/INPUT|SELECT|TEXTAREA|BUTTON|A/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); toss(); } };
    document.addEventListener('keydown', key); cv.onpointerdown = () => toss(); const rs = () => size(); addEventListener('resize', rs);
    for (const [id] of CREW) sheet(id); start(); size(); raf = requestAnimationFrame(loop);
    return { root, get S() { return S; }, toss, ask, ready, step, draw, size, stop() { cancelAnimationFrame(raf); document.removeEventListener('keydown', key); removeEventListener('resize', rs); } };
  }
  M.add({ id: 'lohei', name: 'Lo hei', han: '捞起', from: 'Singapore and Malaysia · played at the New Year table', pic: 'pig', unit: ' m',
    blurb: 'Put the New Year salad together, one wish at a time, and toss it as high as you can. Will it reach the moon?',
    about: ['Lo hei is the tossing of yusheng, a big plate of raw fish and shredded vegetables. Everybody stands round the table and tosses it together with long chopsticks, calling out good wishes.',
      'Every part that goes on the plate has its own wish. Fish comes first: the word for fish, yú, sounds the same as the word for “more than enough”.',
      'Why so high? Lo hei is Cantonese for “tossing up”, and people say that the higher the salad flies, the better the year will be. A messy table is a good sign!',
      'Families and friends do it all through the New Year holiday. The seventh day is a favourite: it is called everybody’s birthday, because an old story says people were made on that day.',
      'With the first toss people wish that everything goes well, then good health, then wealth. “Huat ah!” comes last, and it is the loudest.',
      '“Huat ah!” is what many people in Singapore and Malaysia shout. Huat is the Hokkien word for doing well and growing rich.'],
    ours: 'Seven tosses, the gold marker and the heights are ours, and so is the order in the middle: some families say the fourth and fifth wishes when a food goes on the plate. Nobody has tossed a salad to the moon yet. Order and wishes differ from table to table.',
    src: [['The Singapore Women’s Weekly: Phrases to shout during lo hei', 'https://www.womensweekly.com.sg/food/huat-ah-auspicious-chinese-phrases-good-luck-and-fortune-lo-hei'], ['Honeycombers: Lo hei sayings', 'https://thehoneycombers.com/singapore/chinese-new-year-lo-hei-sayings-phrases'], ['National Heritage Board, Singapore: Yusheng and lo hei', 'https://www.roots.gov.sg/en/ich-landing/ich/yusheng-and-lo-hei'], ['Roots: The story of lo hei', 'https://roots.gov.sg/stories-landing/stories/lohei'], ['Mothership: A lo hei sequence guide', 'https://mothership.sg/2024/01/lo-hei-sequence-guide/'], ['Little Day Out: Renri, everybody’s birthday', 'https://www.littledayout.com/5-traditions-and-legends-associated-with-renri-everybodys-birthday/'], ['HoneyKids Asia: How to lo hei', 'https://honeykidsasia.com/how-to-lo-hei-yusheng-chinese-new-year-singapore/']] }, game);
})();
