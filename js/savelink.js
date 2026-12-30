// The save link: progress packed into the page address, so that a bookmark keeps it. Also save files, and deleting progress.
// Everything after # stays in the browser; js/keep.js checks whatever comes in.
const SAVELINK = (() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], prog = KEEP.box.progress.v; let route = () => {};
  // ---- save links: progress packed into the page address (?s=...), so a bookmark keeps it. Nothing is sent anywhere.
  const b64u = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, ch => ch.charCodeAt(0)); };
  async function pipe(u8, T) { const st = new Blob([u8]).stream().pipeThrough(new T('deflate-raw')); return new Uint8Array(await new Response(st).arrayBuffer()); }
  function packProg() { // the parts worth keeping; recent daily results only
    const dk = Object.keys(prog.daily || {}).sort().slice(-14), daily = {}; dk.forEach(k => { daily[k] = prog.daily[k]; });
    return { v: 1, d: prog.done, s: prog.stars, c: prog.cards, n: prog.ny, l: prog.looks, k: prog.look, y: daily, m: MINI.forLink(), h: DECOR.pack(KEEP.box.home.v), t: prog.trials, r: prog.relay, a: prog.awards };
  }
  async function encodeProg() {
    const raw = new TextEncoder().encode(JSON.stringify(packProg()));
    if (typeof CompressionStream !== 'undefined') try { return 'z' + b64u(await pipe(raw, CompressionStream)); } catch (e) {}
    return 'j' + b64u(raw);
  }
  // Unpacks a code, and stops as soon as it is bigger than any real save.
  async function unzip(u8, max) {
    const rd = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), out = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > max) { rd.cancel().catch(() => {}); throw new Error('too big'); } out.push(value); }
    const all = new Uint8Array(n); n = 0; for (const c of out) { all.set(c, n); n += c.length; } return all;
  }
  async function decodeProg(code) {
    if (code.length > 2e5) throw new Error('too big');
    const kind = code[0], u8 = unb64u(code.slice(1));
    const raw = kind === 'z' ? await unzip(u8, 1e6) : u8;
    const o = JSON.parse(new TextDecoder().decode(raw)); if (!o || o.v !== 1) throw new Error('unknown save');
    return o;
  }
  let linkT = 0, saveCode = '', leaving = false; // leaving: progress was just deleted or replaced, and the page is about to load again
  MINI.onSave = () => saveLinkSoon();
  // Everything after # stays in the browser: it is never sent to the web host. So the save code (and an
  // invitation's name and animals) live there, after a '!': #play!s=CODE. The part before '!' is the page.
  const routeOf = () => location.hash.slice(1).split('!')[0];
  const hashParams = (url = location.hash) => new URLSearchParams(url.slice(url.indexOf('#')).split('!')[1] || '');
  // An address this page wrote itself is marked in the history, so that opening a bookmark in the same tab can be told from pressing Back.
  const ownEntry = () => !!(history.state && history.state.gr);
  function withCode() { if (!saveCode || leaving) return; const want = '#' + routeOf() + '!s=' + saveCode; if (location.hash !== want || !ownEntry()) try { history.replaceState({ gr: 1 }, '', location.pathname + (FEST_Q ? '?fest=' + encodeURIComponent(FEST_Q) : CLASSLINK.query) + want); } catch (e) {} }
  const FEST_Q = new URLSearchParams(location.search).get('fest') || '';
  const INV0 = hashParams(); // an invitation's name and animals, read before the save code takes their place
  function saveLinkSoon() { clearTimeout(linkT); linkT = setTimeout(updateSaveLink, 300); }
  async function updateSaveLink() {
    try { saveCode = await encodeProg(); } catch (e) { return; }
    withCode(); SAVED.tick();
    const el = document.getElementById('save-link'); if (el) el.value = saveUrl();
  }
  // Very old links had the code after ?, which is sent to the web host. Move it behind # before anything else happens.
  { const qs = new URLSearchParams(location.search), old = qs.get('s'); if (old != null) { qs.delete('s'); const h = location.hash, code = /^[zj][\w-]+$/.test(old) && !hashParams().get('s') ? (h.includes('!') ? '&' : (h ? '' : '#home') + '!') + 's=' + old : ''; try { history.replaceState(history.state, '', location.pathname + (String(qs) ? '?' + qs : '') + h + code); } catch (e) {} } }
  const saveUrl = () => INVITE.SITE_URL + '#save!s=' + saveCode;
  async function loadSaveFromUrl() {
    const code = hashParams().get('s');
    if (!code) return updateSaveLink();
    // The page was only loaded again, or reached with Back: this is its own old code, not one that somebody opened. What is stored counts, so
    // progress that was deleted or replaced stays that way. Only if the browser has thrown its storage away (or blocks it) does the code bring the progress back.
    const mine = ownEntry(); if (mine && KEEP.stored()) return updateSaveLink();
    try { const o = await decodeProg(code); KEEP.addLink(o); if (!mine) SAVED.link(o); route(); } catch (e) { /* an old or damaged link: keep what is here, and say so */ if (!mine) { SAVED.link('bad'); if (routeOf() === 'save') SAVED.render(); SAVED.home(); } }
    updateSaveLink();
  }
  document.addEventListener('click', e => { if (e.target.id === 'save-copy') { const u = saveUrl(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { e.target.textContent = 'Copied!'; $('#save-said').textContent = 'Copied!'; setTimeout(() => { e.target.textContent = 'Copy my save link'; $('#save-said').textContent = ''; }, 1600); }).catch(() => prompt('Copy your save link:', u)); } });
  // delete everything this game keeps on this device
  document.addEventListener('click', e => { if (e.target.id !== 'wipe') return; if (!confirm('Delete all your progress, ghosts and settings for this game on this device? Bookmarks and save files you made are not affected.')) return;
    if (!KEEP.wipe()) return saveNote('This browser did not let the game delete your progress. You can delete it in your browser\u2019s own settings, by clearing the data of this site.');
    reopen('#home'); });
  // Loads the page again without the save code in the address, which would bring the old progress back.
  function reopen(h) { leaving = true; clearTimeout(linkT); try { history.replaceState(null, '', location.pathname + CLASSLINK.query + h); } catch (e) {} location.reload(); }
  // ---- back up and restore progress (everything is kept in this browser; there is no account)
  document.addEventListener('click', e => {
    if (e.target.id === 'bk-save') { INVITE.send.download(new Blob([KEEP.toFile()], { type: 'application/json' }), 'great-race-progress.json'); }
    if (e.target.id === 'bk-load') $('#bk-file').click();
  });
  document.addEventListener('change', async e => {
    const f = e.target.id === 'bk-file' && e.target.files[0]; if (!f) return; let all;
    try { if (f.size > 2e7) throw new Error('too big'); all = KEEP.fromFile(await f.text()); } catch (err) { all = null; } e.target.value = ''; // the same file can be chosen again
    if (!all) return alert('That file is not a Great Race progress file.');
    if (!confirm('Replace all the progress in this browser with the progress and settings in this file?')) return;
    if (KEEP.replace(all)) reopen('#save'); else alert('This browser could not store that file. There may not be enough room. Nothing was changed.');
  });
  // ---- a save that did not work: say so once, and point to the save link
  let noted = false;
  function saveNote(text, link) {
    const n = $('#save-note'), b = document.createElement('button'), p = document.createElement('p'); b.type = 'button'; b.className = 'btn sm-btn'; b.textContent = 'OK'; b.onclick = () => { n.replaceChildren(); const t = $('#ov').hidden ? $$('main h1').find(x => x.offsetParent) : $('#ov button, #ov a[href]'); if (t) { if (t.matches('h1')) t.tabIndex = -1; t.focus({ preventScroll: true }); } };
    p.textContent = text; if (link) { const a = document.createElement('a'); a.href = '#save'; a.textContent = link; p.append(' ', a); } n.replaceChildren(p, b);
  }
  KEEP.onFail = () => { if (noted) return; noted = true; saveNote('This browser could not save your progress.', 'Keep it with your save link'); };
  return { init: h => { route = h.route; }, routeOf, params: hashParams, first: INV0, own: ownEntry, stamp: withCode, soon: saveLinkSoon, update: updateSaveLink, load: loadSaveFromUrl, pack: packProg, url: () => saveCode && saveUrl(), get code() { return saveCode; } };
})();
