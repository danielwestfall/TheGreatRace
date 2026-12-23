// Challenge cards (#challenge): choose some of your own best times, and send them as a picture and a link.
// The link holds only what the sender chose: those times, and a name if they typed one. It sits after #, so no server sees it.
// A challenge that was opened is kept in memory for this visit and is not saved.
const CHALLENGE = (() => {
  let H = null, rival = null, pre = ''; const chosen = new Set(), MAX = 3; // rival: { from, items: [{ k, t }] }
  const $ = s => document.querySelector(s), esc = s => H.esc(s), told = id => TELLINGS.find(t => t.id === id && t.ready);
  // What a time is for. Races: 'cn:rat'. Time trials: 't:cn:river:rat'. Null if the game has no such race.
  function about(k) {
    const p = String(k).split(':'), trial = p[0] === 't', t = told(p[trial ? 1 : 0]); if (!t || p.length !== (trial ? 4 : 2)) return null;
    const id = p[p.length - 1], a = [...t.data.animals, ...(t.catBonus && t.data.cat ? [t.data.cat] : [])].find(x => x.id === id), i = trial ? t.data.regions.findIndex(r => r.id === p[2]) : -1;
    return a && (!trial || i >= 0) ? { k, t, a, stage: i, place: trial ? t.data.regions[i].name : 'The whole race' } : null;
  }
  // Every best time on this device, the newest telling first.
  function mine() {
    const out = [], g = KEEP.box.ghosts.v, tr = KEEP.box.progress.v.trials, add = (k, t) => { const x = about(k); if (x && t > 0) out.push(Object.assign(x, { time: t })); };
    for (const k in g) if (!k.startsWith('t:')) add(k, g[k].t); for (const k in tr) add(k, tr[k]);
    const n = x => TELLINGS.indexOf(x.t) * 100 + (x.stage + 1); return out.sort((a, b) => (b.t.id === TELL.id) - (a.t.id === TELL.id) || n(a) - n(b) || a.time - b.time);
  }
  // ---- the link
  const link = (items, from) => { const q = new URLSearchParams(); if (from) q.set('from', from.slice(0, 30)); q.set('t', items.map(x => x.k + '~' + x.time.toFixed(2)).join(',')); return INVITE.SITE_URL + '#challenge!' + q; };
  function read(q) { // q: what stood after the ! in the address. True if it was a challenge.
    if (!q.get('t')) return false; const items = [];
    for (const s of q.get('t').slice(0, 400).split(',').slice(0, MAX)) { const [k, v] = s.split('~'), t = Number(v), x = about(k); if (x && t >= 3 && t < 1e5) items.push({ k, t }); }
    rival = { from: (q.get('from') || '').replace(/\s+/g, ' ').trim().slice(0, 30), items }; return true;
  }
  // ---- the page
  const who = () => rival.from || 'Your friend';
  const catLocked = items => !KEEP.box.progress.v.done.rat && items.some(i => { const x = about(i.k); return x.t.catBonus && x.a === x.t.data.cat; }); // a challenge may be raced with the Cat before it is unlocked; the Play page keeps it locked
  const row = (x, time) => '<b>' + esc(x.a.name) + '</b> <span>' + esc(x.place) + '</span> <span class="small">' + esc(x.t.name) + '</span> <span class="cg-time">' + H.fmt(time) + '</span>';
  function drawRival() {
    const el = $('#cg-in'); el.hidden = !rival; if (!rival) return;
    if (!rival.items.length) { el.innerHTML = '<h2>We could not read this challenge</h2><p>Part of the link may be missing. Ask your friend to send it again.</p>'; return; }
    el.innerHTML = '<h2><span data-l10n="off">' + (rival.from ? esc(rival.from) + ' ' : '') + '</span><span>' + (rival.from ? 'has challenged you!' : 'You have a challenge!') + '</span></h2><p>Race as the same animal, and try to be faster.</p><ul class="cg-list">' + rival.items.map(i => { const x = about(i.k);
      return '<li>' + H.pc(x.a.id, 'sm') + '<div>' + row(x, i.t) + '</div><button class="btn sm-btn" type="button" data-cg-go="' + i.k + '">Take the challenge</button></li>'; }).join('') + '</ul>' + (catLocked(rival.items) ? '<p class="note" id="cg-cat">The Cat is usually locked until you finish the Rat\u2019s chapter. This challenge opens it for you now.</p>' : '');
  }
  const picked = () => mine().filter(x => chosen.has(x.k));
  const opts = () => ({ title: 'Can you beat my time?', kicker: 'A challenge for you', from: $('#cg-from').value.trim(), animals: [...new Set(picked().map(x => x.a.id))], lines: picked().map(x => ['The ' + x.a.name + ', ' + (x.stage < 0 ? 'whole race' : x.place), H.fmt(x.time), x.t.name]) });
  const card = () => { const c = $('#cg-card'); INVITE.draw(c.getContext('2d'), opts()); c.setAttribute('aria-label', 'Challenge card: ' + opts().lines.map(l => l[0] + ', ' + l[1] + ', ' + l[2]).join('. ') + (opts().from ? '. From ' + opts().from : '')); };
  function draw() {
    const M = mine(); if (pre && M.some(x => x.k === pre)) { chosen.clear(); chosen.add(pre); } pre = ''; for (const k of [...chosen]) if (!M.some(x => x.k === k)) chosen.delete(k); if (!chosen.size && M.length) chosen.add(M[0].k);
    drawRival(); $('#cg-none').hidden = M.length > 0; $('#cg-make').hidden = !M.length; if (!M.length) return H.paint($('#v-challenge'));
    $('#cg-times').innerHTML = M.map(x => '<li><label><input type="checkbox" data-cg="' + x.k + '"' + (chosen.has(x.k) ? ' checked' : chosen.size >= MAX ? ' disabled' : '') + '>' + H.pc(x.a.id, 'xs') + '<span class="cg-what">' + row(x, x.time) + '</span></label></li>').join('');
    $('#cg-count').textContent = '(' + chosen.size + ' of ' + MAX + ')'; for (const id of ['share', 'dl', 'copy']) $('#cg-' + id).disabled = !chosen.size; H.paint($('#v-challenge')); card();
  }
  const render = () => A11Y.hold($('#v-challenge'), draw);
  // ---- sending it
  const say = t => { $('#cg-note').textContent = t; }, FILE = 'great-race-challenge.png', blob = () => { card(); return INVITE.send.blob($('#cg-card')); };
  const words = () => 'Can you beat my time in The Great Race? ' + opts().lines.map(l => l[0] + ': ' + l[1]).join('. ') + '.', url = () => link(picked(), $('#cg-from').value.trim());
  const copy = () => INVITE.send.copy(words(), url(), say);
  async function share() { if (!await INVITE.send.share(await blob(), FILE, words(), url())) await copy(); }
  async function save() { INVITE.send.download(await blob(), FILE); INVITE.send.sent(); }
  // ---- after a race: how it went against the friend's time, and a way to send this one
  function result(k, time, best) {
    if (!about(k)) return ''; const r = rival && rival.items.find(i => i.k === k), d = r ? Math.round((r.t - time) * 100) / 100 : 0, gap = Math.abs(d) < .1 ? Math.abs(d).toFixed(2) + ' s' : H.fmt(Math.abs(d)), n = r && '<span data-l10n="off">' + esc(who()) + '</span>';
    return (r ? '<p class="unlock cg-res">' + (d > 0 ? '<b>You won the challenge!</b> <span>' + gap + '</span> <span>faster than</span> ' + n : d === 0 ? '<b>A tie!</b> <span>Exactly the same time as</span> ' + n : '<b>Not this time.</b> <span>' + gap + '</span> <span>slower than</span> ' + n) + '</p>' : '') +
      (best ? '<p><a class="btn ghost sm-btn" href="#challenge" data-cg-pre="' + k + '">' + (r && d > 0 ? 'Send your time back' : 'Challenge a friend with this time') + '</a></p>' : '');
  }
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-cg-pre]'); if (p) pre = p.dataset.cgPre;
    const g = e.target.closest('[data-cg-go]'); if (g) { const x = about(g.dataset.cgGo); H.go(x.t.id, x.a.id, x.stage); }
    if (e.target.id === 'cg-share') share(); if (e.target.id === 'cg-dl') save(); if (e.target.id === 'cg-copy') copy();
  });
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.cg; if (!k) return; e.target.checked ? chosen.add(k) : chosen.delete(k); if (!chosen.size) { say('Choose at least one time.'); } else say(''); const has = chosen.size;
    document.querySelectorAll('[data-cg]').forEach(i => { i.disabled = !i.checked && has >= MAX; }); $('#cg-count').textContent = '(' + has + ' of ' + MAX + ')'; for (const id of ['share', 'dl', 'copy']) $('#cg-' + id).disabled = !has; card(); });
  document.addEventListener('input', e => { if (e.target.id === 'cg-from') card(); });
  return { init: h => { H = h; }, render, read, result, link, mine, get rival() { return rival; } };
})();
