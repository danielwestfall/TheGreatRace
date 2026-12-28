// Ready for New Year: sell at the market by day, decorate the home in the evening, and see who comes to the New Year's Eve party. The lists are in js/decorate-rules.js,
// the drawings in js/decorate-art.js. The choices are on the page (.dcm); the game fills the screen (dialog.dc). English first: js/lang/ has the translations.
(() => {
  const M = MINI, { ANIMALS, KINDS, WHO, ITEMS, TABS, WISHES, SECRETS, LUCK, REPLY, GOODS, DAYS, SOURCES, near } = DECOR, ART = DECOR_ART, LOOK = a => a === 'goat' ? YANG.form : a;
  const face = (a, k = 'idle', cls = '') => `<i class="spr ${cls}" data-k="${k}" style="background-image:url(${ASSETS.url(LOOK(a), k)})"></i>`;
  const GIFT = '<svg class="ic" viewBox="-54 -58 108 112" aria-hidden="true"><rect x="-40" y="-20" width="80" height="66" rx="6" fill="#d4142c" stroke="#2a1410" stroke-width="6"/><rect x="-48" y="-32" width="96" height="22" rx="6" fill="#ef3a3f" stroke="#2a1410" stroke-width="6"/><path d="M0-32v78" stroke="#ffc93a" stroke-width="13"/><path d="M0-34Q-36-62-34-38Q-30-28 0-32Q30-28 34-38Q36-62 0-34z" fill="#ffc93a" stroke="#2a1410" stroke-width="5" stroke-linejoin="round"/></svg>';
  const BOW = '<svg class="bow" viewBox="-40 -30 80 54" aria-hidden="true"><path d="M0 0L-14 22M0 0L14 22" stroke="#2a1410" stroke-width="12" stroke-linecap="round"/><path d="M0 0L-14 22M0 0L14 22" stroke="#ef3a3f" stroke-width="5" stroke-linecap="round"/><path d="M0 0Q-36-28-34 0Q-34 22 0 0Q34 22 34 0Q36-28 0 0z" fill="#ef3a3f" stroke="#2a1410" stroke-width="5" stroke-linejoin="round"/><circle r="7" fill="#ffc93a" stroke="#2a1410" stroke-width="4"/></svg>';

  function decorate(root) {
    root.innerHTML = '<div class="dcm"><svg class="dcm-pic" viewBox="0 150 1000 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><div class="dcm-panel"><p class="dcm-lead">Decorate your home and invite everyone!</p><p id="dc-pickme"></p><div id="dc-animals" role="radiogroup" aria-labelledby="dc-pickme"></div><div id="dc-modes" role="radiogroup" aria-label="How busy the market is"></div><button class="btn big" id="dc-play" type="button" data-start>Start</button><button class="btn ghost" id="dc-again" type="button" hidden>Start a new home</button></div></div>' +
      `<dialog class="dc" aria-label="Ready for New Year">
<header id="dc-hud"><button class="sq" id="dc-back" type="button" aria-label="Back to the start page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5l-7 7 7 7"/></svg></button><b id="dc-when"></b><span id="dc-purse" role="img"></span><button class="sq" id="dc-book" type="button" aria-label="Guests and customs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 3 4v14q5-1 9 2q4-3 9-2V4q-5-1-9 2zv14"/></svg></button><button class="sq" id="dc-sound" type="button"></button><button class="dc-btn" id="dc-next" type="button"></button></header>
<div id="dc-home" hidden>
<div id="dc-wishes"></div>
<div id="dc-yard"><svg id="dc-view" role="group" aria-label="Your courtyard"><g id="dc-scene"></g><g id="dc-things"></g><g id="dc-night"></g><g id="dc-folk"></g></svg><canvas id="dc-sparks" aria-hidden="true"></canvas><nav id="dc-places" aria-label="Parts of your home"><button type="button">Garden</button><button type="button">House</button><button type="button">Hall</button><button type="button">All</button></nav></div>
<section id="dc-drawer" aria-label="Decorations"><div id="dc-tabs" role="tablist"></div><div id="dc-shelf"></div><div id="dc-held" hidden></div></section>
</div>
<div id="dc-market" hidden>
<div id="dc-street"><svg class="town" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="400" cy="210" r="120" fill="#ffe3a4"/><g fill="#ee9a5a"><path d="M-60 400V230h30q-30-4-46-24q90-10 116-60h150q26 50 116 60q-16 20-46 24h30v170zM520 400V210h30q-30-4-46-24q90-10 116-60h150q26 50 116 60q-16 20-46 24v190z"/></g><g fill="#ffd694"><path d="M0 260h60v60H0zM100 260h60v60h-60zM200 260h50v60h-50zM580 240h60v60h-60zM690 240h60v60h-60z"/></g><g fill="#e2834a"><path d="M250 400V300h22q-24-4-34-18q60-8 84-40h156q24 32 84 40q-10 14-34 18h22v100z"/></g><path d="M0 356h800v44H0z" fill="#c96f3c"/><path d="M-10 70Q200 170 400 96T810 70" fill="none" stroke="#7a3a1c" stroke-width="4"/><g fill="#d4142c" stroke="#2a1410" stroke-width="4"><ellipse cx="90" cy="130" rx="20" ry="16"/><ellipse cx="220" cy="148" rx="20" ry="16"/><ellipse cx="345" cy="132" rx="20" ry="16"/><ellipse cx="470" cy="104" rx="20" ry="16"/><ellipse cx="600" cy="102" rx="20" ry="16"/><ellipse cx="720" cy="100" rx="20" ry="16"/></g></svg><div class="awning" aria-hidden="true"></div><div id="dc-line"></div></div>
<div id="dc-stall"><p id="dc-ask" role="status"></p><div id="dc-goods"></div><button class="dc-btn dc-big" id="dc-wrap" type="button">Wrap the gift</button></div>
</div>
<div id="dc-toast" role="status" hidden></div><div id="dc-splash" hidden></div><div id="dc-veil" hidden><div id="dc-card" role="dialog" aria-modal="true" aria-labelledby="dc-card-t" tabindex="-1"></div></div></dialog>`;
    const D = root.querySelector('.dc'), $ = s => root.querySelector(s), $$ = s => root.querySelectorAll(s), off = new AbortController(), listen = (el, k, f) => el.addEventListener(k, f, { signal: off.signal }), clocks = [], every = (ms, f) => clocks.push(setInterval(f, ms));

    // ==== the market stall: customers come, ask, and are served. It runs on its own small clock, so that it can wait for a first-time player ====
    const MARKET = (() => {
      const pick = a => a[Math.random() * a.length | 0];
      let M = null, raf = 0, last = 0;
      const label = g => g === 'oranges' ? 'Oranges' : ITEMS[g].name, shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

      function open(day, host, calm, seen, done, friend) {
        const D = DAYS[Math.min(day, 5)], goods = Object.keys(GOODS).slice(0, D.goods);
        M = { day, calm, seen, done, friend, D, goods, queue: shuffle(KINDS.filter(a => a !== host)), slots: [null, null, null], made: 0, served: 0, coins: 0, wait: .4, cat: null, catT: 9, gone: {}, hold: null, over: false, streak: 0 };
        $('#dc-goods').className = 'g' + goods.length; $('#dc-goods').innerHTML = goods.map(g => `<button type="button" data-g="${g}">${ART.icon(g)}<span>${label(g)}</span></button>`).join('');
        $('#dc-line').innerHTML = '<div class="slot"></div>'.repeat(3); $('#dc-wrap').hidden = day < 4; $('#dc-wrap').className = 'dc-btn dc-big dc-off'; ask('Here come your customers!');
        last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      }
      const ask = (t, now) => { $('#dc-ask').innerHTML = t; };
      function order(n) {
        const { day, goods } = M, w = [], first = n === 0, g = goods.slice(); let kind = 'one';
        if (day >= 3 && (first && day === 3 || Math.random() < .28)) kind = 'riddle'; else if (day >= 2 && (first && day === 2 || Math.random() < .45)) kind = 'two';
        const a = first && day === 1 ? 'lantern' : first && day === 2 ? 'oranges' : pick(g); w.push(a); if (kind === 'two') w.push(pick(g.filter(x => x !== a)));
        return { kind, wrap: day >= 4 && (first && day === 4 || Math.random() < .35), wants: w.map(x => ({ g: x, n: x === 'oranges' && day > 1 && kind !== 'riddle' ? 2 : 1 })) };
      }
      function enter(i) {
        const o = order(M.made), a = M.queue[M.made % M.queue.length]; M.made++;
        const c = { ...o, i, a, st: 'wait', max: 15 + (o.wants.length - 1) * 5 + (o.kind === 'riddle' ? 6 : 0) + (o.wrap ? 4 : 0) }; c.p = c.max; M.slots[i] = c; draw(c, true); AUDIO.fx('jump');
        if (M.day === 1 && M.made === 1) { M.hold = 'first'; glow('lantern'); ask(`<b>${ANIMALS[a]} wants a red lantern.</b> Tap it on your stall!`); }
        else if (M.day === 3 && M.made === 1) ask(`<b>A riddle!</b> ${GOODS[o.wants[0].g]}. What could it be?`);
        else if (M.day === 2 && M.made === 1) ask('<b>Two things!</b> And tap the oranges twice.');
      }
      const glow = g => $$('#dc-goods button').forEach(b => b.classList.toggle('dc-glow', b.dataset.g === g));
      function draw(c, fresh) {
        const e = $$('.slot')[c.i], w = c.wants, left = w.filter(x => x.n);
        const say = c.st === 'wrap' ? GIFT : c.st === 'happy' ? '<em>Thank you!</em>' : c.st === 'sad' ? '<em>Maybe next time.</em>' : c.kind === 'riddle' ? `<em>${GOODS[w[0].g]}</em>` : w.map(x => `<span class="${x.n ? '' : 'dc-got'}">${ART.icon(x.g)}${x.n > 1 ? '<b>×' + x.n + '</b>' : ''}</span>`).join('');
        const what = c.kind === 'riddle' ? 'a riddle: ' + GOODS[w[0].g] : left.map(x => (x.n > 1 ? x.n + ' × ' : '') + label(x.g)).join(' and ');
        e.innerHTML = `<div class="cust ${fresh ? 'in' : ''} ${c.st}" ${c.st === 'wait' ? `role="img" aria-label="${ANIMALS[c.a]} wants ${what}"` : ''}><div class="bub ${c.st === 'wrap' ? 'w' : ''}">${say}${c.wrap && c.st === 'wait' ? BOW : ''}</div>${face(c.a, c.st === 'happy' ? 'jump' : 'idle')}<div class="pat" ${M.calm || c.st === 'happy' || c.st === 'sad' ? 'hidden' : ''}><i></i></div></div>`;
      }
      function sell(g) {
        if (!M || M.over || M.hold === 'wrap' || M.hold === 'cat') return; if (M.hold === 'first' && g !== 'lantern') return bad(g, 'Look at the picture above the customer. It is the <b>red lantern</b>.');
        if (M.gone[g] > 0) return bad(g, 'That one is gone. A new one is on its way.'); if (M.cat && M.cat.g === g) return shoo();
        const c = M.slots.filter(c => c && c.st === 'wait' && c.wants.some(x => x.g === g && x.n)).sort((a, b) => a.p - b.p)[0];
        if (!c) { M.streak = 0; if (!M.calm) M.slots.forEach(c => c && c.st === 'wait' && (c.p = Math.max(1, c.p - 1.5))); return bad(g, `Nobody is asking for that right now.`); }
        c.wants.find(x => x.g === g && x.n).n--; fly(g, c.i); AUDIO.fx('coin');
        if (M.hold === 'first') { M.hold = null; glow(null); ask('<b>Well done!</b> Watch what the next one wants.'); }
        if (c.wants.every(x => !x.n)) { if (c.wrap) { c.st = 'wrap'; draw(c); wrapReady(c); } else pay(c); } else { draw(c); if (c.wants.some(x => x.g === 'oranges' && x.n === 1) && g === 'oranges') ask('<b>One more orange!</b> They are given in twos.'); }
      }
      function wrapReady(c) { const b = $('#dc-wrap'); b.className = 'dc-btn dc-big dc-glow'; if (!M.seen.wrap) { M.seen.wrap = 1; M.hold = 'wrap'; ask(`<b>It is a gift!</b> Press the yellow button to wrap it for ${ANIMALS[c.a]}.`); } else ask(`Wrap the gift for <b>${ANIMALS[c.a]}</b>!`); }
      function wrap() {
        const c = M && M.slots.filter(c => c && c.st === 'wrap').sort((a, b) => a.p - b.p)[0]; if (!c) { if (M) ask('There is nothing to wrap yet. Look for a red bow.'); return; }
        if (M.hold === 'wrap') M.hold = null; AUDIO.fx('card'); pay(c); const e = $$('.slot')[c.i]; e.insertAdjacentHTML('beforeend', `<div class="bigwrap">${GIFT}</div>`);
        if (!M.slots.some(c => c && c.st === 'wrap')) $('#dc-wrap').className = 'dc-btn dc-big dc-off';
      }
      function pay(c) {
        const quick = M.calm || c.p > c.max * .4, n = 2 + (c.wants.length - 1) + (quick ? 1 : 0) + (c.wrap ? 1 : 0) + (c.kind === 'riddle' ? 1 : 0); M.streak++;
        const extra = M.streak % 4 === 0 ? 1 : 0; M.coins += n + extra; M.served++; c.st = 'happy'; c.t = 1.1; draw(c); AUDIO.fx(extra ? 'card' : 'coin');
        $$('.slot')[c.i].insertAdjacentHTML('beforeend', `<div class="plus">+${n + extra}${ART.coin}</div>`); purse(M.coins);
        if (extra) ask(`<b>Four in a row!</b> One extra coin.`); else if (c.kind === 'riddle') ask(`<b>Yes!</b> The answer is: ${label(c.wants[0].g)}.`); else if (!M.hold && M.made > 1) ask(quick ? `<b>${ANIMALS[c.a]}</b> is happy.` : `<b>${ANIMALS[c.a]}</b> waited a while, but got it.`);
      }
      const purse = n => MAIN.purse(n);
      function bad(g, t) { const b = $(`[data-g="${g}"]`); b.classList.remove('dc-no'); void b.offsetWidth; b.classList.add('dc-no'); AUDIO.fx('bump'); ask(t); }
      function fly(g, i) { if (A11Y.calm()) return; const a = $(`[data-g="${g}"] .ic`).getBoundingClientRect(), b = $$('.slot')[i].getBoundingClientRect(), e = document.createElement('div'); e.className = 'fly'; e.innerHTML = ART.icon(g); e.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; D.append(e); e.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.bottom - 70 - a.top - a.height / 2}px) scale(.8)` }], { duration: 260, easing: 'ease-out' }).onfinish = () => e.remove(); }

      // Cat grabs one thing. Tap Cat (or the thing) in time and it lets go.
      function catIn() { const free = M.goods.filter(g => !(M.gone[g] > 0)), g = pick(free); M.cat = { g, t: 3.4 }; const b = $(`[data-g="${g}"]`); b.classList.add('cat'); b.insertAdjacentHTML('beforeend', `<div class="thief">${face('cat')}<b>Shoo!</b></div>`); b.setAttribute('aria-label', 'Cat has this. Tap to shoo Cat away.'); AUDIO.fx('cue'); if (!M.seen.cat) { M.seen.cat = 1; M.hold = 'cat'; ask('<b>Cat has got something!</b> Tap Cat to shoo it away.'); } else ask('<b>Cat is here!</b> Tap Cat!'); }
      function catOut() { const b = $(`[data-g="${M.cat.g}"]`); b.classList.remove('cat'); b.removeAttribute('aria-label'); b.querySelector('.thief').remove(); M.cat = null; M.catT = 7 + Math.random() * 4; }
      function shoo() { if (M.hold === 'cat') M.hold = null; catOut(); M.coins++; purse(M.coins); AUDIO.fx('sprint'); ask('<b>Shoo!</b> Cat runs off. You found a coin that Cat dropped.'); }

      function tick(dt) {
        if (!M || M.over) return;
        M.slots.forEach((c, i) => {
          if (!c) return; if (c.st === 'happy' || c.st === 'sad') { c.t -= dt; if (c.t <= 0) { M.slots[i] = null; $$('.slot')[i].innerHTML = ''; } return; }
          if (M.hold || M.calm) return; c.p -= dt; const bar = $$('.slot')[i].querySelector('.pat i'); if (bar) { const k = Math.max(0, c.p / c.max); bar.style.width = k * 100 + '%'; bar.style.background = k > .4 ? '#3aa648' : k > .2 ? '#f0a020' : '#e0303a'; }
          if (c.p <= 0) { c.st = 'sad'; c.t = 1.4; M.streak = 0; draw(c); AUDIO.fx('bump'); ask(`${ANIMALS[c.a]} could not wait any longer.`); if (!M.slots.some(c => c && c.st === 'wrap')) $('#dc-wrap').className = 'dc-btn dc-big dc-off'; }
        });
        if (M.hold) return;
        M.wait -= dt; const i = M.slots.findIndex(c => !c); if (M.made < M.D.n && i >= 0 && M.wait <= 0 && !(M.day === 1 && M.made < 3 && M.slots.some(c => c && c.st === 'wait'))) { enter(i); M.wait = M.calm ? 2.2 : 1.6; }
        for (const g in M.gone) if (M.gone[g] > 0 && (M.gone[g] -= dt) <= 0) $(`[data-g="${g}"]`).classList.remove('gone');
        if (M.day >= 5 && !M.friend) { if (M.cat) { if ((M.cat.t -= dt) <= 0) { const g = M.cat.g; catOut(); M.gone[g] = 4; $(`[data-g="${g}"]`).classList.add('gone'); ask(`Cat ran off with it! A new one is on its way.`); } } else if (M.made < M.D.n && (M.catT -= dt) <= 0) catIn(); }
        if (M.made >= M.D.n && M.slots.every(c => !c)) { M.over = true; cancelAnimationFrame(raf); if (M.cat) catOut(); M.done({ served: M.served, of: M.D.n, coins: M.coins }); }
      }
      function loop(t) { raf = requestAnimationFrame(loop); const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; if (!MAIN.paused()) tick(dt * A11Y.speed()); }
      $('#dc-goods').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; if (M && M.cat && M.cat.g === b.dataset.g) shoo(); else sell(b.dataset.g); });
      $('#dc-wrap').addEventListener('click', wrap);
      return { open, tick, get M() { return M; }, close() { cancelAnimationFrame(raf); M = null; } };
    })();

    // ==== the courtyard: buying, dragging, the guests' wishes, the hidden customs and the party ====
    const HOME = (() => {
      const view = $('#dc-view');
      let G = null, tab = 'hang', sel = null, drag = null, folk = [], cam = 500, whole = false, pan = null, RW = 0, RH = 0, party = false, frame = 0, box = { x: 0, y: 0, w: 1000, h: 860 }, told = 0;
      const kind = t => t.startsWith('cut-') ? { name: WHO[t.slice(4)] + ' paper cutting', who: WHO[t.slice(4)], zone: 'wall', why: `A gift from ${WHO[t.slice(4)]}. Red paper cuttings look lovely on a window.` } : t.startsWith('coup') ? { ...ITEMS.couplets, name: t === 'coupA' ? 'Door poem, first line' : 'Door poem, second line' } : ITEMS[t];
      const out = () => G.items.filter(p => p.out), byId = i => G.items.find(p => p.i === i), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), depth = y => .82 + clamp((y - 700) / 290, 0, 1) * .26;

      function open(g) { G = g; party = false; sel = null; D.classList.remove('party'); folk = []; cam = 500; whole = false; addFolk(G.host, 640, 716, true); everyone().reverse().forEach((a, i) => addFolk(a, STAND[i], 716)); size(); back(); render(); shelf(); wishes(); check(true); }
      // Where guests like to stand: near the door first, then in the hall and the garden.
      const STAND = [150, 850, 270, 1240, -640, 1700, -300, 1400, -820, 1860, -180, 1550], everyone = () => [...G.guests, ...(G.cat ? ['cat'] : [])];
      // The camera. The home is 3000 wide; a screen shows about a third of it, or all of it with "All".
      function look(x) { cam = x; const s = whole ? Math.min(RW / 3060, RH / 920) : Math.min(RW / 1000, RH / 920), w = RW / s, h = RH / s, cx = w >= 3060 ? 500 : clamp(cam, w / 2 - 1030, 2030 - w / 2); cam = cx; box = { x: cx - w / 2, y: 1062 - h + (whole && h > 1200 ? (h - 1200) * .4 : 0), w, h, s }; view.setAttribute('viewBox', `${box.x} ${box.y} ${w} ${h}`); const a = whole ? 3 : area(); $$('#dc-places button').forEach((b, i) => b.setAttribute('aria-pressed', i === a)); }
      const area = () => whole ? 1 : clamp(Math.round((cam + 500) / 1000), 0, 2);
      let glide = 0; function go(x) { cancelAnimationFrame(glide); if (A11Y.calm()) return look(x); const a = cam, t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 380); look(a + (x - a) * (1 - (1 - k) ** 3)); if (k < 1) glide = requestAnimationFrame(f); }; glide = requestAnimationFrame(f); }
      function visit(i) { if (i === 3) { whole = !whole; look(500); } else { if (whole) { whole = false; look(-500 + i * 1000); } else go(-500 + i * 1000); } }
      $('#dc-places').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { G.seen.wide = 1; visit([...$('#dc-places').children].indexOf(b)); } });
      function size() { const r = $('#dc-yard').getBoundingClientRect(); if (!r.width || !r.height) return; RW = r.width; RH = r.height; look(cam); const c = $('#dc-sparks'); c.width = r.width; c.height = r.height; }
      const dark = () => party || G.day > 6;
      function back() { $('#dc-scene').innerHTML = ART.scene(dark()); }

      // ---- drawing ----
      function addFolk(a, x, y, me) { if (!folk.some(f => f.a === a)) folk.push({ a, x, y, tx: x, me, hop: 0, dir: 1, k: me ? .74 : .66 }); }
      const spot = p => { const t = p.on && byId(p.on); if (!t) return [p.x, p.y, p.zone === 'x' ? 1 : /yard|top/.test(kind(p.t).zone) ? depth(p.y) : 1]; const k = depth(t.y); return [t.x + p.dx * k, t.y + p.dy * k, t.t === 'line' ? k * .8 : k]; };
      const place = p => { const [x, y, k] = spot(p); if (p.on) { p.x = x; p.y = y; } return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`; };
      const turned = p => p.f ? (kind(p.t).turn ? 'rotate(180)' : 'scale(-1 1)') : '';
      const order = p => { const z = kind(p.t).zone; if (z === 'wall') return p.t === 'banner' ? 1 : 0 + (p.n || 0) / 1e5; if (z === 'hang') return 2; const t = p.on && byId(p.on); return t ? t.y + .1 + (p.dy + 200) / 1e4 : p.y; };
      function render() {
        const T = $('#dc-things'), all = [...out().map(p => ({ o: order(p), p })), ...(party ? [] : folk.map(f => ({ o: f.y, f })))].sort((a, b) => a.o - b.o);
        const foc = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.i;
        T.innerHTML = all.map(({ p, f }) => {
          if (f) return folkSvg(f); const b = ART.box(p.t), k = kind(p.t), pad = Math.max(0, (86 - (b[2] - b[0])) / 2);
          return `<g class="it ${sel === p.i ? 'dc-sel' : ''}" data-i="${p.i}" tabindex="0" role="button" aria-label="${k.name}" transform="${place(p)}">${k.zone === 'yard' ? `<ellipse class="sh" cx="0" cy="2" rx="${(b[2] - b[0]) * .42}" ry="13"/>` : ''}<rect class="hit" x="${b[0] - pad}" y="${b[1]}" width="${b[2] - b[0] + pad * 2}" height="${b[3] - b[1]}"/><g class="art"><g transform="${turned(p)}">${ART.draw(p.t)}</g></g></g>`;
        }).join(''); if (foc) { const e = T.querySelector(`[data-i="${foc}"]`); if (e) e.focus({ preventScroll: true }); }
        night();
      }
      const folkSvg = f => `<g class="folk" data-f="${f.a}" transform="translate(${f.x} ${f.y - f.hop})"><g transform="scale(${f.dir * f.k} ${f.k})"><ellipse class="sh" cy="${f.hop / f.k}" rx="58" ry="11"/><svg x="-128" y="-232" width="256" height="256" viewBox="0 0 256 256"><image href="${ASSETS.url(LOOK(f.a))}" width="1024" height="256" x="0"/></svg></g></g>`;
      function night() {
        const N = $('#dc-night'); if (!dark() || drag) { N.innerHTML = ''; return; }
        const L = out().filter(p => /lantern/.test(p.t)), win = [212, 788, 1212, 1788].map(x => `<rect x="${x - 70}" y="432" width="140" height="140" fill="#ffd86a" opacity=".45"/><circle cx="${x}" cy="502" r="190" fill="url(#dc-glow)" opacity=".5"/>`).join('');
        N.innerHTML = `<rect x="-1300" y="-5000" width="3600" height="9000" fill="#141a52" opacity=".3"/>${win}<circle cx="1500" cy="502" r="94" fill="#ffd86a" opacity=".45"/><circle cx="1500" cy="502" r="210" fill="url(#dc-glow)" opacity=".5"/>${L.map(p => { const [x, y, k] = spot(p), cy = y + 76 * k; return `<circle cx="${x}" cy="${cy}" r="190" fill="url(#dc-glow)"/><g transform="${place(p)}">${ART.draw(p.t)}</g><circle cx="${x}" cy="${cy}" r="70" fill="url(#dc-glow)" opacity=".6"/>`; }).join('')}`;
      }
      // A slow clock moves the animals. Six frames a second is what their pictures are made for.
      function tick() {
        if (!G || $('#dc-home').hidden || document.hidden) return; frame++; const calm = A11Y.calm();
        for (const f of folk) {
          const d = f.tx - f.x; if (Math.abs(d) > 4) { f.x += clamp(d, -26, 26); f.dir = d > 0 ? 1 : -1; f.hop = calm ? 0 : frame % 2 * 14; } else { f.hop = f.joy > 0 && !calm ? [0, 26, 34, 18][frame % 4] : 0; if (f.joy > 0) f.joy--; if (f.face) f.dir = f.face; }
          const e = $(`[data-f="${f.a}"]`); if (!e) continue; e.setAttribute('transform', `translate(${f.x} ${f.y - f.hop})`); e.firstChild.setAttribute('transform', `scale(${f.dir * f.k} ${f.k})`); e.querySelector('.sh').setAttribute('cy', f.hop / f.k); e.querySelector('image').setAttribute('x', -256 * ((calm ? 0 : frame + f.a.length) % 4));
        }
        if (!calm) for (const p of out()) if (p.t === 'lion' && (party || out().some(d => d.t === 'drum' && near(p, d, 230)))) { const e = $(`[data-i="${p.i}"] .art`); if (e) e.setAttribute('transform', `translate(0 ${-[0, 16, 24, 10][frame % 4]}) rotate(${[-4, 0, 4, 0][(frame >> 2) % 4]})`); }
      }
      every(150, tick);

      // ---- the drawer ----
      const boxed = t => G.items.filter(p => !p.out && (t === 'couplets' ? p.t.startsWith('coup') : p.t === t));
      function shelf() {
        const gifts = G.items.filter(p => !p.out && p.t.startsWith('cut-')), day = Math.min(G.day, 6);
        $('#dc-tabs').innerHTML = TABS.map(([k, n, L]) => { const fresh = L.some(t => ITEMS[t].day === day && !G.seen['new-' + t]) || k === 'gift' && gifts.length; return `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}${fresh ? `<i class="dot">${k === 'gift' ? gifts.length : 'new'}</i>` : ''}</button>`; }).join('');
        const list = tab === 'gift' ? gifts.map(p => p.t) : TABS.find(t => t[0] === tab)[2];
        $('#dc-shelf').className = tab === 'gift' ? 'gifts' : 'n' + list.length; $('#dc-shelf').innerHTML = list.map(t => {
          const gift = tab === 'gift', it = gift ? kind(t) : ITEMS[t], lock = !gift && it.day > day, n = gift ? 0 : boxed(t).length;
          return lock ? `<div class="tile lock"><span class="pic">?</span><span class="cost">Day ${it.day}</span></div>` : `<button type="button" class="tile ${!gift && it.day === day && !G.seen['new-' + t] ? 'fresh' : ''} ${!gift && !n && G.coins < it.price ? 'dear' : ''}" data-t="${t}" aria-label="${it.name}, ${gift ? 'a gift' : n ? 'yours, put it out' : it.price + ' coins'}"><span class="pic">${t === 'couplets' ? ART.couplets : ART.icon(t)}</span><span class="dc-nm">${it.who || it.name}</span>${gift ? '' : `<span class="cost">${n ? 'Yours' : ART.coin + it.price}</span>`}</button>`;
        }).join('') || '<p class="dc-none">When a guest is happy, you get a paper cutting from them. It shows up here.</p>';
        MAIN.purse(G.coins); held();
      }
      function held() {
        const p = sel && byId(sel), H = $('#dc-held'); H.hidden = !p; $('#dc-tabs').hidden = $('#dc-shelf').hidden = !!p; if (!p) return; const k = kind(p.t);
        H.innerHTML = `<div class="dc-hp">${ART.icon(p.t)}</div><div class="ht"><b>${k.name}</b><p>${k.why}</p></div><div class="hb">${k.turn ? '<button class="dc-btn dc-ghost" data-h="turn" type="button">Turn over</button>' : k.flip ? '<button class="dc-btn dc-ghost" data-h="turn" type="button">Turn round</button>' : ''}<button class="dc-btn dc-ghost" data-h="away" type="button">Put away</button><button class="dc-btn" data-h="ok" type="button">Done</button></div>`;
      }
      function choose(i) { sel = i; $$('.it').forEach(e => e.classList.toggle('dc-sel', +e.dataset.i === i)); held(); if (!i) shelf(); }

      // Take a thing from the shelf: from the box if there is one, or by paying for it.
      function take(t) {
        let L = t.startsWith('cut-') ? G.items.filter(p => !p.out && p.t === t).slice(0, 1) : boxed(t); if (t !== 'couplets') L = L.slice(0, 1);
        if (!L.length) {
          if (G.items.length >= DECOR.MAX - 40) { AUDIO.fx('bump'); MAIN.toast('Your boxes are full. Use something you already have.'); return null; } const c = ITEMS[t].price; if (G.coins < c) { AUDIO.fx('bump'); MAIN.toast(`You need ${c - G.coins} more ${c - G.coins === 1 ? 'coin' : 'coins'}. ${G.day < 5 ? 'The market opens again tomorrow.' : G.day < 6 ? 'You can still move what you have.' : 'After the party, the market opens again.'}`); const e = $(`[data-t="${t}"]`); e.classList.remove('dc-no'); void e.offsetWidth; e.classList.add('dc-no'); return null; }
          G.coins -= c; for (const x of t === 'couplets' ? ['coupA', 'coupB'] : [t]) { const p = { i: ++G.uid, t: x }; G.items.push(p); L.push(p); }
        }
        G.seen['new-' + t] = 1; return L;
      }
      const area0 = () => (area() - 1) * 1000, HOOKS = [300, 700, 150, 850, 420, 580, 225, 775], YARD = [[230, 900], [790, 900], [120, 800], [890, 800], [330, 800], [680, 800], [70, 940], [940, 960], [420, 930], [600, 940]], SPOTS = { fu: [[366, 470], [634, 470], [366, 590]], coupA: [[262, 510]], coupB: [[738, 510]], banner: [[788, 385]], flowercut: [[90, 420], [910, 420], [640, 430]], picture: [[100, 520], [900, 520], [640, 520]] };
      function home(p) { // a free place to start from; the player then drags it to where it should be
        const z = kind(p.t).zone, B = area0(), at0 = L => L.map(([x, y]) => [x + B, y]), O = out().filter(q => q !== p), free = (L, d) => L.find(([x, y]) => !O.some(q => kind(q.t).zone === z && Math.abs(q.x - x) < d && Math.abs(q.y - y) < (z === 'yard' ? 70 : d))) || L[Math.random() * L.length | 0];
        if (z === 'hang') moveTo(p, free(at0([...HOOKS, 360, 640, 90, 910, 500].map(x => [x, B < 0 ? 330 : 330])), 58)[0], 330);
        else if (z === 'wall') { const s = free(at0(!B && SPOTS[p.t] || (p.t === 'coupA' ? [[280, 520]] : p.t === 'coupB' ? [[720, 520]] : [[350, 480], [650, 480], [120, 480], [880, 480], [350, 600], [650, 600], [212, 502], [788, 502]])), 40); moveTo(p, ...s); }
        else if (z === 'yard') [p.x, p.y] = free(at0([...(p.t === 'line' ? [[740, 780], [260, 780], [500, 800]] : p.t === 'table' ? [[260, 900], [760, 900]] : p.t === 'stool' ? [[430, 960], [90, 960], [600, 960], [920, 960]] : YARD), ...[1020, 860, 940, 740].flatMap(y => [140, 860, 300, 700, 460, 580].map(x => [x, y]))]), 90);
        else { const t = O.filter(q => q.t === 'table' && q.x > box.x && q.x < box.x + box.w).sort((a, b) => O.filter(q => q.on === a.i).length - O.filter(q => q.on === b.i).length)[0], [x, y] = t ? [0, 0] : free(at0([[400, 880], [560, 900], [300, 930], [700, 930]]), 90); if (t) { const S = [[-62, -122], [58, -124], [0, -98], [-88, -104], [86, -102], [0, -134]], u = O.filter(q => q.on === t.i), s = S.find(s => !u.some(q => Math.hypot(q.dx - s[0], (q.dy - s[1]) * 2) < 40)) || S[Math.random() * 6 | 0]; p.on = t.i; [p.dx, p.dy] = s; spotTo(p); } else { p.x = x; p.y = y; p.on = 0; } }
      }
      const spotTo = p => { const [x, y] = spot(p); p.x = x; p.y = y; };
      function show(t) { const L = take(t); if (!L) return; for (const p of L) { p.out = 1; p.n = ++G.uid; home(p); } AUDIO.fx('coin'); after(L[0], true); if (t === 'couplets') MAIN.toast('Two lines! Drag one to each side of the door.', 5); }
      function after(p, pop) { sel = p.i; render(); shelf(); if (pop) { const e = $(`[data-i="${p.i}"] .art`); if (e && !A11Y.calm()) e.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 320 }); } const me = folk.find(f => f.me); if (me && !party) { me.tx = clamp(p.x + (p.x > 500 ? -130 : 130), -960, 1960); me.joy = 5; } MAIN.save(); check(); }

      // ---- dragging ----
      const at = e => { const r = view.getBoundingClientRect(); return [box.x + (e.clientX - r.left) / box.s, box.y + (e.clientY - r.top) / box.s]; };
      function begin(p, e, dx, dy) { drag = { p, dx, dy, id: e.pointerId, moved: false, x0: e.clientX, y0: e.clientY }; }
      function moveTo(p, x, y) {
        const z = kind(p.t).zone, b = ART.box(p.t); p.on = 0;
        if (z === 'hang') { // the nearest thing to hang from: a roof, the garden rope or a lantern line
          const L = [[60, 940], [1060, 1940]].map(([l, r]) => ({ x: clamp(x, l, r), y: 330 })), gx = clamp(x, -915, -85); L.push({ x: gx, y: ART.rope(gx) });
          for (const t of out()) if (t.t === 'line') { const k = depth(t.y), dx = clamp((x - t.x) / k, -172, 172), dy = -300 + 30 * (1 - (dx / 195) ** 2); L.push({ x: t.x + dx * k, y: t.y + dy * k, on: t.i, dx, dy }); }
          const s = L.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; p.x = s.x; p.y = s.y; p.on = s.on || 0; p.dx = s.dx; p.dy = s.dy;
        } else if (z === 'wall') { const [l, r, u] = x < 0 ? [-930, -70, 414] : x < 1000 ? [72, 928, 352] : [1072, 1928, 352]; p.x = clamp(x, l - b[0], r - b[2]); p.y = clamp(y, u - b[1], 662 - b[3]); }
        else { p.x = clamp(x, -960, 1960); p.y = clamp(y, z === 'top' ? 560 : 700, 1045); }
      }
      function overTable(p) { return out().filter(t => t.t === 'table').sort((a, b) => b.y - a.y).find(t => { const k = depth(t.y); return Math.abs(p.x - t.x) < 140 * k && p.y > t.y - 185 * k && p.y < t.y - 60 * k; }); }
      function drop(p) {
        const z = kind(p.t).zone;
        if (z === 'wall') { const s = (x, y, d = 34) => Math.abs(p.x - x) < d && Math.abs(p.y - y) < (p.t.startsWith('coup') ? 120 : d) && ([p.x, p.y] = [x, y]); if (p.t.startsWith('coup')) s(368, 530, 46) || s(632, 530, 46); else if (p.t === 'banner') s(500, 384, 60); else if (p.t === 'fu') s(452, 490) || s(548, 490); else if (p.t !== 'picture') [212, 788, 1212, 1500, 1788].some(x => s(x, 502, 50)); }
        if (z === 'top') { const t = overTable(p); if (t) { const k = depth(t.y); p.on = t.i; p.dx = clamp((p.x - t.x) / k, -100, 100); p.dy = clamp((p.y - t.y) / k, -136, -92); spotTo(p); } else { p.on = 0; p.y = Math.max(p.y, 700); } }
        p.n = ++G.uid;
      }
      view.addEventListener('pointerdown', e => { const g = e.target.closest('.it'); if (drag || pan) return; if (party || !g) { cancelAnimationFrame(glide); pan = { id: e.pointerId, x0: e.clientX, cam }; try { view.setPointerCapture(e.pointerId); } catch (_) {} return; } const p = byId(+g.dataset.i), [x, y] = at(e); e.preventDefault(); try { view.setPointerCapture(e.pointerId); } catch (_) {} if (p.on) spotTo(p); begin(p, e, p.x - x, p.y - y); });
      $('#dc-shelf').addEventListener('pointerdown', e => { const b = e.target.closest('[data-t]'); if (!b || drag) return; drag = { t: b.dataset.t, id: e.pointerId, x0: e.clientX, y0: e.clientY }; });
      listen(window, 'pointermove', e => {
        if (pan && e.pointerId === pan.id) { const d = e.clientX - pan.x0; if (pan.moved || Math.abs(d) > 7) { pan.moved = true; G.seen.wide = 1; look(pan.cam - d / box.s); } return; } last = e;
        if (!drag || e.pointerId !== drag.id) return; if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
        if (drag.t) { const L = take(drag.t); if (!L) { drag = null; return; } L.forEach((p, i) => { p.out = 1; p.n = ++G.uid; if (i) home(p); }); const p = L[0], b = ART.box(p.t); begin(p, e, 0, kind(p.t).zone === 'wall' ? 0 : kind(p.t).zone === 'hang' ? 0 : (b[3] - b[1]) / 2); drag.fromShelf = 1; const [x, y] = at(e); moveTo(p, x + drag.dx, y + drag.dy); drag.moved = true; render(); lift(p); return; }
        const p = drag.p, first = !drag.moved; drag.moved = true; if (first) { sel = null; render(); lift(p); } const [x, y] = at(e); moveTo(p, x + drag.dx, y + drag.dy);
        follow(p);
        const t = kind(p.t).zone === 'top' && overTable(p); $$('.aim').forEach(e => e.classList.remove('aim')); if (t) $(`[data-i="${t.i}"]`).classList.add('aim');
      });
      // Holding something at the edge of the picture moves the picture along.
      let last = null; every(30, () => { if (!drag || !drag.p || !drag.moved || !last || whole) return; const r = view.getBoundingClientRect(), y = last.clientY; if (y < r.top || y > r.bottom) return; const e = Math.min(44, r.width * .09), d = last.clientX < r.left + e ? -1 : last.clientX > r.right - e && last.clientX < r.right + 12 ? 1 : 0; if (!d) return; const c = cam; look(cam + d * 15); if (cam === c) return; const [x, Y] = at(last); moveTo(drag.p, x + drag.dx, Y + drag.dy); follow(drag.p); });
      function follow(p) { $(`[data-i="${p.i}"]`).setAttribute('transform', place(p)); if (/table|line/.test(p.t)) out().filter(q => q.on === p.i).forEach(q => $(`[data-i="${q.i}"]`).setAttribute('transform', place(q))); }
      const lift = p => { const T = $('#dc-things'), els = [p, ...out().filter(q => q.on === p.i)].map(q => $(`[data-i="${q.i}"]`)); els.forEach(e => { T.append(e); }); els[0].classList.add('lift'); };
      function up(e) {
        if (pan && e.pointerId === pan.id) { const m = pan.moved; pan = null; if (!m && sel) choose(null); return; }
        if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
        if (d.t) return; if (!d.moved) { choose(sel === d.p.i ? null : d.p.i); return; } // a tap on the shelf is handled by its click
        const r = $('#dc-drawer').getBoundingClientRect(), over = e.type === 'pointerup' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
        if (over) { away(d.p); return; } drop(d.p); AUDIO.fx('beep'); if (d.fromShelf) suppress = performance.now(); after(d.p);
      }
      let suppress = -1e9;
      listen(window, 'pointerup', up); listen(window, 'pointercancel', up);
      $('#dc-shelf').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || performance.now() - suppress < 300) return; show(b.dataset.t); });
      $('#dc-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; shelf(); } });
      function away(p) { for (const q of [p, ...out().filter(q => q.on === p.i)]) { q.out = 0; q.on = 0; q.f = 0; } sel = null; render(); shelf(); MAIN.save(); check(); }
      function turn(p) { p.f = p.f ? 0 : 1; AUDIO.fx('jump'); render(); MAIN.save(); check(); }
      $('#dc-held').addEventListener('click', e => { const b = e.target.closest('[data-h]'), p = byId(sel); if (!b || !p) return; if (b.dataset.h === 'turn') turn(p); else if (b.dataset.h === 'away') away(p); else choose(null); });
      view.addEventListener('focusin', e => { const g = e.target.closest('.it'), p = g && byId(+g.dataset.i); if (p && !drag && g.matches(':focus-visible') && (p.x < box.x + 40 || p.x > box.x + box.w - 40)) go(p.x); });
      view.addEventListener('keydown', e => { const g = e.target.closest('.it'); if (!g || party) return; const p = byId(+g.dataset.i), D = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (D) { e.preventDefault(); if (p.on) spotTo(p); const [x, y] = [p.x + D[0], p.y + D[1]]; moveTo(p, x, y); const [a, b] = [p.x, p.y]; if (kind(p.t).zone === 'top') drop(p); if (!p.on) [p.x, p.y] = [a, b]; render(); MAIN.save(); check(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(p.i); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); away(p); } });

      // ---- wishes and customs ----
      const guestOf = i => KINDS.filter(a => a !== G.host)[i], open_ = () => WISHES.map((w, i) => ({ ...w, i, a: guestOf(i) })).filter(w => w.day <= G.day && !G.guests.includes(w.a));
      function wishes() {
        const L = open_(), n = L.length, c = $('#dc-wishes'); c.innerHTML = n ? L.slice(0, matchMedia('(max-width:619px)').matches && innerHeight > innerWidth && n > 2 ? 2 : 3).map(w => `<button type="button" class="wish" data-w="${w.i}">${face(w.a)}<span><b>${ANIMALS[w.a]}</b> hopes for ${w.say}</span></button>`).join('') + (n > 2 ? `<button type="button" class="wish dc-more" data-w="all" aria-label="All wishes">All</button>` : '') : `<p class="wish dc-ok">${G.day > 6 ? 'Nobody is waiting for anything. Make your home just how you like it!' : 'Every guest is happy today! Decorate some more, or go on.'}</p>`;
        $('#dc-next').classList.toggle('dc-glow', !n && G.day < 7);
      }
      $('#dc-wishes').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; if (b.dataset.w === 'all') return MAIN.book(); const w = WISHES[b.dataset.w]; tab = w.tab; choose(null); if (whole) visit(1); else go(500); MAIN.toast(w.hint, 5); });
      function check(quiet) {
        const P = out(), news = [];
        for (const w of open_()) if (w.ok(P)) { G.guests.push(w.a); G.items.push({ i: ++G.uid, t: 'cut-' + w.a }); news.push(`<b>${ANIMALS[w.a]} will come to the party!</b> You get a paper cutting as a thank-you.`); addFolk(w.a, folk.length % 2 ? box.x - 140 : box.x + box.w + 140, 716); const f = folk.find(f => f.a === w.a); f.tx = clamp(area0() + [150, 270, 850, 390, 60, 740][G.guests.length % 6], -960, 1960); f.joy = 14; }
        for (const s of SECRETS) if (!G.secrets.includes(s.id) && s.ok(P)) { G.secrets.push(s.id); G.coins += 3; news.push(`<b>You found a custom: ${s.name}!</b> ${s.why} <span class="nb">+3 ${ART.coin}</span>`); }
        if (news.length) { MAIN.save(); render(); if (sel) { MAIN.purse(G.coins); } else shelf(); AUDIO.fx('card'); news.forEach(t => MAIN.toast(t, 5.5, true)); burst(box.x + box.w * .3, box.y + box.h * .25); burst(box.x + box.w * .7, box.y + box.h * .2); } wishes();
      }

      // ---- fireworks ----
      let bits = [], run = 0; const cv = $('#dc-sparks'), cx = cv.getContext('2d');
      function burst(x, y, big) { if (A11Y.calm()) return; const px = (x - box.x) * box.s, py = (y - box.y) * box.s, c = ['#ffc93a', '#ff5a4a', '#ff9ab8', '#7ad0ff', '#fff'], a = c[Math.random() * 5 | 0]; for (let i = 0; i < (big ? 70 : 30); i++) { const t = Math.random() * 6.28, v = (big ? 210 : 130) * (.35 + Math.random() * .65); bits.push({ x: px, y: py, vx: Math.cos(t) * v, vy: Math.sin(t) * v, l: 1, c: Math.random() < .7 ? a : '#ffe9a0', r: big ? 3.4 : 2.6 }); } if (!run) { run = performance.now(); requestAnimationFrame(sparks); } }
      function sparks(t) { const dt = Math.min(.05, (t - run) / 1000); run = t; cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => (b.l -= dt * .75) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .975; b.vy = b.vy * .975 + 90 * dt; cx.globalAlpha = Math.min(1, b.l * 1.6); cx.fillStyle = b.c; cx.beginPath(); cx.arc(b.x, b.y, b.r * (.4 + b.l * .6), 0, 7); cx.fill(); } cx.globalAlpha = 1; if (bits.length) requestAnimationFrame(sparks); else run = 0; }

      // ---- the party ----
      let timers = [];
      function start(done, fresh = []) {
        stop(); party = true; sel = null; cam = 500; whole = false; D.classList.add('party'); size(); back(); const list = [G.host, ...everyone()], n = list.length, w = Math.min(box.w - 120, 1500); folk = [];
        list.forEach((a, i) => { const j = i % 2 ? Math.ceil(i / 2) : -i / 2, x = 500 + j * Math.min(210, w / Math.max(n, 5)); folk.push({ a, x: fresh.length && !fresh.includes(a) ? x : j < 0 ? box.x - 150 - i * 60 : box.x + box.w + 150 + i * 60, tx: x, y: 1042 - (Math.abs(j) % 2) * 34, hop: 0, joy: 400, dir: 1, face: j <= 0 ? 1 : -1, k: n > 8 ? .74 : .84 }); });
        render(); $('#dc-folk').innerHTML = folk.slice().sort((a, b) => a.y - b.y).map(folkSvg).join(''); AUDIO.play('city'); AUDIO.fx('go');
        const T = (s, f) => timers.push(setTimeout(f, s * 1000)), pop = () => { burst(box.x + box.w * (.12 + Math.random() * .76), box.y + box.h * (.06 + Math.random() * .2), true); AUDIO.fx('bump'); };
        for (let i = 0; i < 26; i++) T(2 + i * .55, pop); if (out().some(p => p.t === 'firecrackers')) for (let i = 0; i < 12; i++) T(1.4 + i * .3, () => { const L = out().filter(p => p.t === 'firecrackers'), p = L[i % L.length]; burst(p.x, 420 + Math.random() * 90); });
        fresh.forEach((a, i) => T(1.4 + i * 1.7, () => { MAIN.toast(`<b>${WHO[a]}:</b> ${REPLY[G.sent[a]] || 'Thank you for asking me!'}`, 1.7); AUDIO.fx('card'); })); const late = fresh.length * 1.7; T(3 + late, () => { $('#dc-splash').innerHTML = fresh.length ? `<b>Good luck, everyone!</b><span lang="zh-Hans">万事如意</span>` : `<b>Happy New Year!</b><span class="dc-same" lang="zh-Hans">新年快乐</span>`; $('#dc-splash').hidden = false; AUDIO.fx('finish'); AUDIO.fx('cheer'); }); T(7.5 + late, () => { $('#dc-splash').hidden = true; done(); });
      }
      function stop() { timers.forEach(clearTimeout); timers = []; $('#dc-folk').innerHTML = ''; $('#dc-splash').hidden = true; }
      listen(window, 'resize', () => { if (G && !$('#dc-home').hidden) { size(); render(); } });
      return { open, start, stop, size, wishes, guestOf, shelf, get G() { return G; }, get folk() { return folk; }, get box() { return box; }, visit, look, show, moveTo, drop, after, turn, tabTo(t) { tab = t; shelf(); } };
    })();

    // ==== the days, saving, and the cards that explain things ====
    const MAIN = (() => {
      const veil = $('#dc-veil'), card = $('#dc-card'), box = KEEP.box.home; let S = null, host = KINDS.includes(M.as) ? M.as : 'rabbit', calm = 0, busy = false;
      const copy = o => JSON.parse(JSON.stringify(o)), load = () => { box.sync(); const s = DECOR.clean(copy(box.v)); return s.host ? s : null; };
      const save = () => { if (!S) return; S.v++; box.fill(DECOR.clean(copy(S))); box.save(); M.keep(); }; // M.keep: the bookmark takes it in too
      const fresh = n => ({ host, calm, n, v: 0, day: 1, phase: 'market', coins: 6, items: [{ i: 1, t: 'cut-' + host }], uid: 1, guests: [], secrets: [], seen: {}, sent: {}, cat: 0 });
      const purse = n => { $('#dc-purse').innerHTML = ART.coin + `<b>${n}</b>`; $('#dc-purse').setAttribute('aria-label', n + (n === 1 ? ' coin' : ' coins')); };
      const only = id => { for (const m of ['home', 'market']) $('#dc-' + m).hidden = m !== id; D.dataset.at = id; };

      // One line of news at a time, at the top of the picture. New hints replace old hints; good news waits for its turn.
      let q = [], tt = 0; function toast(t, s = 3.6, wait) { if (!wait) q = []; q.push([t, s]); if (!wait || !tt) step(); }
      function step() { clearTimeout(tt); tt = 0; const e = $('#dc-toast'), n = q.shift(); if (!n) { e.hidden = true; return; } e.innerHTML = `<span>${n[0]}</span>`; e.hidden = false; tt = setTimeout(step, n[1] * 1000 / (A11Y.speed() || 1)); }
      $('#dc-toast').addEventListener('click', step);

      let back = null, acts = {}; function dialog(html, cls = '') { back = back || document.activeElement; card.className = cls; card.innerHTML = html; veil.hidden = false; card.scrollTop = 0; card.focus({ preventScroll: true }); }
      function shut() { veil.hidden = true; const b = back; back = null; if (b && b.isConnected && b.getClientRects().length) b.focus({ preventScroll: true }); else if (D.open) $('#dc-back').focus({ preventScroll: true }); }
      card.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { AUDIO.fx('beep'); const f = acts[b.dataset.a]; shut(); f && f(); } });
      D.addEventListener('cancel', e => { e.preventDefault(); if (veil.hidden) leaveAsk(); else if (acts.close) { shut(); acts.close(); } }); D.addEventListener('close', () => { if (S) leave(); }); // a browser may close it by itself
      D.addEventListener('keydown', e => { if (veil.hidden || e.key !== 'Tab') return; const L = [...card.querySelectorAll('button:not([disabled]):not([hidden]),a,summary')].filter(x => x.tabIndex >= 0 && x.getClientRects().length); if (!L.length) return; const f = L[0], l = L[L.length - 1]; if (e.shiftKey && (document.activeElement === f || document.activeElement === card)) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); } });
      const btn = (a, t, g) => `<button class="dc-btn ${g ? 'dc-ghost' : ''}" data-a="${a}" type="button">${t}</button>`;

      function market() {
        S.phase = 'market'; save(); only('market'); const d = Math.min(S.day, 5), T = DAYS[d]; $('#dc-when').textContent = S.day > 6 ? 'Market' : `Day ${S.day} of 5`; $('#dc-next').hidden = true; $('#dc-book').hidden = true; purse(S.coins); MARKET.close(); $('#dc-goods').innerHTML = ''; $('#dc-line').innerHTML = ''; $('#dc-ask').textContent = ''; $('#dc-wrap').hidden = true;
        AUDIO.play('city'); acts = { go: () => { busy = true; MARKET.open(d, S.host, S.calm, S.seen, sold, S.cat); } };
        dialog(`<div class="pic">${T.pic === 'gift' ? GIFT : T.pic === 'cat' ? face('cat') : ART.icon(T.pic)}</div><h2 id="dc-card-t">${S.day > 6 ? 'Back to the market' : T.title}</h2><p>${S.day > 6 ? 'New customers, riddles and gifts. ' + (S.cat ? 'Cat is your friend now, so nothing goes missing.' : 'And watch out for Cat!') : T.text}</p><div class="dc-row">${btn('go', 'Open the stall')}</div>`);
      }
      function sold(r) {
        busy = false; S.coins += r.coins; S.phase = 'home'; save(); AUDIO.fx('finish'); purse(S.coins); acts = { go: home };
        const n = Object.values(ITEMS).filter(i => i.day === S.day).length;
        dialog(`<div class="pic">${face(S.host, 'jump')}</div><h2 id="dc-card-t">The market closes</h2><div class="stats"><span><b>${r.served} of ${r.of}</b>happy customers</span><span><b>${r.coins}</b>coins earned</span></div><p>${S.day > 1 && S.day < 6 && n ? `There are ${n} new decorations in the shop.` : 'Time to decorate your home!'}</p><div class="dc-row">${btn('go', 'Go home')}</div>`);
      }
      function home() {
        S.phase = 'home'; save(); MARKET.close(); only('home'); purse(S.coins); $('#dc-book').hidden = false; $('#dc-next').hidden = false; $('#dc-next').onclick = null; $('#dc-when').textContent = S.day > 6 ? 'New Year' : S.day === 6 ? 'New Year\u2019s Eve' : `Evening ${S.day}`; $('#dc-next').textContent = S.day > 6 ? 'Market' : S.day === 6 ? 'Party!' : 'Next day';
        AUDIO.play('menu'); HOME.open(S);
        if (!S.seen.home) { S.seen.home = 1; save(); HOME.tabTo('gift'); acts = { ok() {}, close() {} }; dialog(`<div class="pic">${ART.icon('cut-' + S.host)}</div><h2 id="dc-card-t">Welcome home</h2><p>The other animals say at the top what they <b>hope to see</b>. Make it happen, and they come to your New Year party.</p><p>Tap a decoration to put it out. Then <b>drag it</b> where you want it. Here is a first one to try: put it on a window!</p><div class="dc-row">${btn('ok', 'Decorate')}</div>`); }
        else if (!S.seen.wide) { S.seen.wide = 1; save(); toast('<b>Your home has more rooms!</b> Tap Garden or Hall to decorate there too.', 7); }
        if (S.day === 6 && !S.seen.eve && veil.hidden) { S.seen.eve = 1; save(); acts = { ok() {}, close() {} }; dialog(`<div class="pic">${ART.icon('lantern')}</div><h2 id="dc-card-t">It is New Year\u2019s Eve!</h2><p>The market is closed. Put up your last decorations, then start the party.</p><div class="dc-row">${btn('ok', 'Finish my home')}</div>`); }
      }
      function next() {
        if (S.day > 6) return market(); if (S.day === 6) { const m = 11 - S.guests.length; if (!m) return party(); acts = { go: party, close() {} }; return dialog(`<h2 id="dc-card-t">Ready to start?</h2><p>${m === 1 ? 'One animal is' : m + ' animals are'} still hoping for something. You can start now and send ${m === 1 ? 'an invitation' : 'them an invitation'} later.</p><div class="dc-row">${btn('close', 'Not yet', 1)}${btn('go', 'Start the party')}</div>`); }
        S.day++; if (S.day < 6) market(); else home();
      }
      const missing = () => [...(S.cat ? [] : ['cat']), ...KINDS.filter(a => a !== S.host && !S.guests.includes(a))], came = () => DECOR.came(S);
      function party(fresh) {
        q = []; step(); $('#dc-next').hidden = $('#dc-book').hidden = true; $('#dc-next').onclick = null; $('#dc-when').textContent = 'Happy New Year!';
        HOME.start(ending, Array.isArray(fresh) ? fresh : []);
      }
      function ending() {
        const miss = missing(), n = miss.length, onlyCat = n === 1 && miss[0] === 'cat'; S.day = 7; save();
        acts = { keep: () => { HOME.stop(); home(); }, invite, look: () => { $('#dc-next').hidden = false; $('#dc-next').textContent = 'Go on'; $('#dc-next').onclick = () => { $('#dc-next').onclick = null; HOME.stop(); home(); }; } };
        dialog(`<h2 id="dc-card-t">${!n ? 'Everybody is here!' : came() ? 'What a party!' : 'A quiet New Year'}</h2><div class="crowd">${[S.host, ...S.guests, ...(S.cat ? ['cat'] : [])].map(a => face(a)).join('')}</div><div class="stats"><span><b>${came()} of 12</b>guests</span><span><b>${S.secrets.length} of 6</b>customs found</span><span><b>${S.items.filter(p => p.out).length}</b>decorations</span></div><p>${!n ? 'All twelve animals and Cat are celebrating together. What a lucky New Year!' : onlyCat ? 'Everyone came but <b>Cat</b>, who missed the great race long ago. Will you invite Cat?' : `${n} friends are not here yet${S.cat ? '' : ', and one of them is <b>Cat</b>'}. Send them an invitation and share your good luck!`}</p><div class="dc-row">${n ? btn('invite', onlyCat ? 'Invite Cat' : 'Send invitations') : ''}${btn('look', 'Watch the party', 1)}${btn('keep', 'Keep decorating', n)}</div>`);
      }
      // Invitations: choose a good-luck wish, then tap a friend to send it. Everyone who gets one comes to a second party.
      let wish = 'luck', post = [];
      function invite() {
        post = []; const miss = missing(); acts = { close: () => { if (post.length) return welcome(); HOME.stop(); home(); }, go: welcome };
        dialog(`<h2 id="dc-card-t">Send invitations</h2><p class="stp" id="dc-w-l">1. Choose a good-luck wish</p><div class="luck" role="radiogroup" aria-labelledby="dc-w-l">${LUCK.map(([k, han, t, pic]) => `<button type="button" role="radio" data-l="${k}">${ART.icon(pic)}<span><i lang="zh-Hans">${han}</i><span>${t}</span></span></button>`).join('')}</div><p class="stp">2. Tap a friend to send it</p><div class="mail">${miss.map(a => `<button type="button" data-to="${a}">${face(a)}<b>${WHO[a]}</b></button>`).join('')}</div><div class="dc-row stick"><button class="dc-btn dc-ghost" data-a="close" type="button" id="dc-w-c">Not now</button><button class="dc-btn" data-a="go" type="button" id="dc-w-go" hidden>Welcome them in</button></div>`, 'dc-wide'); picked();
      }
      const picked = () => card.querySelectorAll('[data-l]').forEach(b => { b.setAttribute('aria-checked', b.dataset.l === wish); b.tabIndex = b.dataset.l === wish ? 0 : -1; });
      card.addEventListener('keydown', e => { const b = e.target.closest('[data-l]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !d) return; e.preventDefault(); const L = [...card.querySelectorAll('[data-l]')], n = L[(L.indexOf(b) + d + L.length) % L.length]; wish = n.dataset.l; picked(); n.focus(); });
      card.addEventListener('click', e => {
        const l = e.target.closest('[data-l]'), t = e.target.closest('[data-to]'); if (l) { wish = l.dataset.l; picked(); AUDIO.fx('beep'); } if (!t || t.disabled) return;
        const a = t.dataset.to, L = LUCK.find(x => x[0] === wish); post.push(a); S.sent[a] = wish; if (a === 'cat') S.cat = 1; else S.guests.push(a); S.items.push({ i: ++S.uid, t: 'cut-' + a }); save(); AUDIO.fx('coin');
        t.setAttribute('aria-disabled', 'true'); t.disabled = true; t.classList.add('sent'); t.insertAdjacentHTML('beforeend', `<span class="env"><i lang="zh-Hans">${L[1]}</i></span><em>Sent!</em>`); $('#dc-w-go').hidden = false; $('#dc-w-c').hidden = true; $('#dc-w-go').textContent = post.length === 1 ? `Welcome ${WHO[a]} in` : `Welcome all ${post.length} in`; if (!missing().length || document.activeElement === document.body || document.activeElement === t) $('#dc-w-go').focus({ preventScroll: true });
      });
      const welcome = () => party(post.slice());
      function book() {
        acts = { close() {}, party, invite: () => { $('#dc-next').hidden = $('#dc-book').hidden = true; invite(); } }; const all = KINDS.filter(a => a !== S.host);
        dialog(`<h2 id="dc-card-t">Guests and customs</h2><div class="dc-book"><h3>Guests: ${came()} of 12</h3><ul class="gl">${all.map((a, i) => { const w = WISHES[i], c = S.guests.includes(a), known = w.day <= S.day; return `<li class="${c ? '' : 'dc-off'}">${face(a)}<span><b>${ANIMALS[a]}</b><span>${c ? 'is coming!' : known ? 'hopes for ' + w.say : 'has not said yet'}</span></span></li>`; }).join('')}<li class="${S.cat ? '' : 'dc-off'}">${face('cat')}<span><b>Cat</b><span>${S.cat ? 'is your friend now!' : S.day > 6 ? 'is waiting for an invitation' : 'was left out of the race long ago'}</span></span></li></ul><h3>Customs to find: ${S.secrets.length} of 6</h3><ul>${SECRETS.map(s => { const f = S.secrets.includes(s.id); return `<li class="${f ? '' : 'dc-off'}">${f ? ART.icon(s.pic) : '<i class="qm">?</i>'}<span>${f ? `<b>${s.name}</b>` : ''}<span>${f ? s.why : s.clue}</span></span></li>`; }).join('')}</ul><p class="why">The wishes and the animals\u2019 visits are made up for this game. The customs are real. Families and regions keep them in different ways.</p></div><div class="dc-row stick">${S.day > 6 ? (missing().length ? btn('invite', 'Send invitations') : '') + btn('party', 'Party again', 1) : ''}${btn('close', 'Close')}</div>`, 'dc-wide');
      }

      // ---- in and out of the big screen
      function show() { if (!D.open) { D.showModal(); const c = document.getElementById('captions'); if (c) D.append(c); } AUDIO.init(); ASSETS.warmSprites([...KINDS, 'cat'].map(LOOK)); sound(); }
      function leaveAsk() { if (!busy) return leave(); acts = { close() {}, yes: leave }; dialog(`<h2 id="dc-card-t">Leave the market?</h2><p>Your home is saved. This market day will start again when you come back.</p><div class="dc-row">${btn('yes', 'Leave', 1)}${btn('close', 'Keep selling')}</div>`); }
      function leave() {
        if (!S) return; busy = false; MARKET.close(); HOME.stop(); q = []; step(); veil.hidden = true; back = null; S = null; AUDIO.stop(); const c = document.getElementById('captions'); if (c && D.contains(c)) document.body.append(c); if (D.open) D.close(); D.classList.remove('party'); if (!root.isConnected) return; menu(); $('#dc-play').focus({ preventScroll: true });
      }

      // ---- the page: who are you, and how busy is the market
      const poster = () => { $('.dcm-pic').innerHTML = ART.scene(false, 'dcm') + [['lantern', 290, 330], ['lantern', 710, 330], ['coupA', 368, 530], ['coupB', 632, 530], ['banner', 500, 384], ['fu', 452, 490], ['cut-dragon', 212, 502], ['cut-rabbit', 788, 502], ['kumquat', 180, 800], ['drum', 830, 810]].map(([t, x, y]) => `<g transform="translate(${x} ${y})">${ART.draw(t)}</g>`).join(''); };
      function menu() {
        const s = load(); if (s) { host = s.host; calm = s.calm; } $('#dc-again').hidden = !s; $('#dc-animals').hidden = $('#dc-modes').hidden = !!s; $('#dc-play').textContent = s ? 'Go on' : 'Start';
        $('#dc-pickme').innerHTML = s ? `${face(s.host)}<span><b>Welcome back, ${ANIMALS[s.host]}!</b><span>${s.day > 6 ? 'The New Year is here.' : s.day === 6 ? 'It is New Year\u2019s Eve.' : s.phase === 'home' ? `It is the evening of day ${s.day}.` : `Market day ${s.day} is next.`} ${DECOR.best(s)}.</span></span>` : 'Who are you?'; $('#dc-pickme').className = s ? 'dcm-who' : ''; if (!s) picks();
      }
      function picks() {
        A11Y.hold($('#dc-animals'), () => { $('#dc-animals').innerHTML = KINDS.map(a => `<button type="button" role="radio" aria-checked="${a === host}" tabindex="${a === host ? 0 : -1}" data-k="${a}">${face(a)}<span>${ANIMALS[a]}</span></button>`).join(''); });
        A11Y.hold($('#dc-modes'), () => { $('#dc-modes').innerHTML = [[0, 'Busy market', 'Customers wait, but not for ever'], [1, 'Take my time', 'Customers wait as long as you like']].map(([v, t, d]) => `<button type="button" role="radio" aria-checked="${v === calm}" tabindex="${v === calm ? 0 : -1}" data-m="${v}"><b>${t}</b><span>${d}</span></button>`).join(''); });
      }
      $('#dc-animals').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { host = b.dataset.k; picks(); } }); $('#dc-modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { calm = +b.dataset.m; picks(); } });
      for (const g of ['#dc-animals', '#dc-modes']) $(g).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const L = [...$(g).children], i = (L.findIndex(b => b.tabIndex === 0) + d + L.length) % L.length; L[i].click(); $(g).children[i].focus(); });
      function play() { S = load() || fresh((box.v.n || 0) + 1); show(); if (S.phase === 'market') market(); else home(); }
      $('#dc-play').addEventListener('click', play);
      $('#dc-again').addEventListener('click', () => { const s = load(); if (!s) return menu(); if (!confirm('Start a new home? This clears the home you have now.')) return; again(s.n + 1); });
      function again(n) { box.fill({}); box.v.n = n; $('#dc-again').hidden = true; menu(); $('#dc-animals [tabindex="0"]').focus({ preventScroll: true }); } // the old home is only replaced once the new one is begun
      $('#dc-next').addEventListener('click', () => { if (!$('#dc-next').onclick) { AUDIO.fx('beep'); next(); } }); $('#dc-book').addEventListener('click', book); $('#dc-back').addEventListener('click', leaveAsk);
      const sound = () => { $('#dc-sound').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${AUDIO.muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11"/>'}</svg>`; $('#dc-sound').setAttribute('aria-label', AUDIO.muted ? 'Sound is off' : 'Sound is on'); }; $('#dc-sound').addEventListener('click', () => { AUDIO.setMuted(!AUDIO.muted); sound(); });
      listen(document, 'visibilitychange', () => { if (document.hidden) AUDIO.stop(); else if (S) AUDIO.play(D.dataset.at === 'home' && !D.classList.contains('party') ? 'menu' : 'city'); });
      listen(window, 'assets:ready', () => { if (!D.open) $$('.dcm .spr').forEach(e => { const a = e.closest('[data-k]:not(.spr)'), u = `url("${ASSETS.url(LOOK(a ? a.dataset.k : host), 'idle')}")`; if (e.style.backgroundImage !== u) e.style.backgroundImage = u; }); });
      return { menu, poster, save, leave, play, market, home, purse: n => purse(D.dataset.at === 'market' && S ? S.coins + n : n), toast, book, paused: () => !veil.hidden || document.hidden || !D.open, get S() { return S; } };
    })();
    MAIN.poster(); MAIN.menu(); setTimeout(() => root.isConnected && $('.dcm') && M.show($('.dcm-pic'), $('.dcm-panel')), 120);
    return { root, HOME, MARKET, MAIN, get S() { return MAIN.S; }, stop() { MAIN.leave(); off.abort(); clocks.forEach(clearInterval); } };
  }

  M.add({ id: 'decorate', group: 'more', name: 'Ready for New Year', han: '过年啦', from: 'China \u00b7 the days before the Spring Festival', pic: 'rabbit',
    blurb: 'Sell at the New Year market, hang lanterns and paper cuttings at home, and see who comes to your party.',
    about: ['In the days before the Chinese New Year, families clean the house, go to the New Year market and put up red decorations: lanterns, door poems, paper cuttings and the word \u798f, good fortune.',
      'Many of them are a wish hidden in a sound. The word for fish sounds like \u201cmore than enough\u201d, New Year cake sounds like \u201chigher every year\u201d, and \u798f turned upside down says that good fortune has arrived.',
      'On New Year\u2019s Eve, families come home to eat together. Six customs in the game are found by trying things out at home.'],
    ours: 'The market, the prices, the guests\u2019 wishes and the animals\u2019 visits are made up. The customs are real, but families and regions keep them in different ways.',
    src: SOURCES }, decorate);
})();
