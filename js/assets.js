// Optional art and audio made outside the code. Everything is listed in assets/manifest.json
// (see docs/ASSET_SPEC.md). Anything not listed, or that cannot be loaded, falls back to the drawn
// plush toys, painted backdrops and synthesised music, so the site always works. While a picture is
// still on its way its place stays empty (see waiting), so one picture is never swapped for another.
//
// Pictures load only when something asks to draw them. A full-size backdrop takes about 66 MB of
// memory once decoded, so only a few are kept at a time, and small canvases (phones, stage cards,
// stickers) use the half-size files. 'assets:ready' tells pages to repaint when new art arrives.
const ASSETS = (() => {
  let M = { sprites: {}, backgrounds: {}, music: {}, sfx: {}, narration: {} }, ready = false, timer = 0;
  const ok = new Set();                 // sprite pictures that have finished loading
  const live = new Map();               // backdrops in memory, oldest first: key -> { small, layers, left, ready }
  const KEEP = { full: 3, small: 8 };   // finished backdrops kept in memory
  const MAX_LOADING = 6;                // small backdrops loading at once (the sticker book can ask for all of them)
  const SMALL_BELOW = 760;              // canvas height in real pixels

  const PATIENCE = 8000;                // after this long (ms) the drawn picture is shown until the painted one arrives
  const asked = new Map();              // when each picture was first waited for
  let listDone = false;                 // the list has arrived, or cannot be had

  const notify = () => { if (!timer) timer = setTimeout(() => { timer = 0; dispatchEvent(new Event('assets:ready')); }, 60); };
  const ver = () => M.version ? '?v=' + M.version : '';
  const loaded = i => !!(i && ok.has(i));
  function audio(base) { // prefer .ogg where supported, else .mp3
    const a = new Audio(), canOgg = a.canPlayType('audio/ogg; codecs="vorbis"');
    a.src = base + (canOgg ? '.ogg' : '.mp3'); a.preload = 'auto'; return a;
  }
  function wantAnim(s, name) {
    const a = s.anims && s.anims[name]; if (!a || a.img) return;
    const i = a.img = new Image(); i.decoding = 'async'; i.onload = () => { ok.add(i); notify(); }; i.onerror = () => { a.bad = true; notify(); };
    i.src = (s.base || 'assets/sprites/') + a.file + ver();
  }
  function trim(small) {
    const done = [...live].filter(([, e]) => e.small === small && e.ready);
    for (const [k, e] of done.slice(0, Math.max(0, done.length - KEEP[small ? 'small' : 'full']))) { unfit(e); live.delete(k); }
  }
  // Shrinking four wide pictures on every frame was most of the work of drawing a race. So a backdrop that is drawn again and again
  // at one size is resized once, in the background, and those copies are used from then on. Without them the originals are drawn.
  const FIT_AFTER = 20, FIT_KEEP = 3, fits = []; // drawn this many times at one height; copies of this many backdrops are kept
  function unfit(e) { const i = fits.indexOf(e); if (i >= 0) fits.splice(i, 1); const L = e.fit; e.fit = null; if (L) L.forEach(l => l.img.close()); }
  async function makeFit(e, h) {
    e.fitting = h; let L = null;
    try { L = await Promise.all(e.layers.map(async l => ({ pf: l.pf, img: await createImageBitmap(l.img, { resizeWidth: Math.round(l.img.width * h / l.img.height), resizeHeight: h, resizeQuality: 'high' }) }))); } catch (x) { e.noFit = true; }
    e.fitting = 0; if (!L) return; if (L.some(l => l.img.height !== h)) { e.noFit = true; L.forEach(l => l.img.close()); return; } // this browser does not resize
    if (e.h !== h || ![...live.values()].includes(e)) { L.forEach(l => l.img.close()); return; } // the size changed meanwhile, or it is not needed any more
    unfit(e); e.fit = L; e.fitH = h; fits.push(e); while (fits.length > FIT_KEEP) unfit(fits[0]);
  }
  function patient(key) { // false once a picture has been waited for too long
    const now = performance.now(); if (!asked.has(key)) { asked.set(key, now); setTimeout(notify, PATIENCE + 50); }
    return now - asked.get(key) < PATIENCE;
  }
  async function load() {
    let j = null; try { const r = await fetch('assets/manifest.json', { cache: 'no-cache' }); if (r.ok) j = await r.json(); } catch (e) { /* the drawn pictures are used */ }
    listDone = true; if (!j) { notify(); return; }
    M = Object.assign(M, j); ready = true;
    for (const [k, v] of Object.entries(M.sfx || {})) if (typeof v === 'string') M.sfx[k] = { el: audio('assets/sfx/' + v) };
    notify();
  }
  const api = {
    load,
    get ready() { return ready; },
    // The sprite sheets for an animal, once the asked-for animation (or the idle one) has loaded.
    sprite(id, anim = 'idle') {
      const s = M.sprites && M.sprites[id]; if (!s) return null;
      wantAnim(s, 'idle'); wantAnim(s, anim);
      return Object.values(s.anims || {}).some(a => loaded(a.img)) ? s : null;
    },
    // Where the picture of an animal is, for a page that shows it itself. The same address as sprite() uses, so it is fetched once.
    url(id, anim = 'idle') { const s = M.sprites && M.sprites[id], a = s && s.anims && s.anims[anim]; return a ? (s.base || 'assets/sprites/') + a.file + ver() : 'assets/sprites/' + id + '/' + anim + '.webp'; },
    // True while the painted picture of an animal, or of a place, is still on its way: draw nothing yet.
    waiting(id) {
      if (api.sprite(id)) return false; const s = M.sprites && M.sprites[id];
      return (listDone ? !!s && Object.values(s.anims || {}).some(a => a.img && !a.bad) : true) && patient('sprite ' + id);
    },
    waitingBg(id, canvas) {
      if (api.bg(id, canvas)) return false; const b = M.backgrounds && M.backgrounds[id];
      return (listDone ? !!b && !!b.layers && !!b.layers.length && ![...live].some(([k, e]) => e.bad && k.split('|')[0] === id) : true) && patient('place ' + id);
    },
    // Fetch every animation of these animals before a race or a story starts.
    warmSprites(ids) { for (const id of ids) { const s = M.sprites && M.sprites[id]; if (s) for (const a of Object.keys(s.anims || {})) wantAnim(s, a); } },
    frame(s, anim, t, st) {
      const A = s.anims, a = A[anim] && loaded(A[anim].img) ? A[anim] : A.idle && loaded(A.idle.img) ? A.idle : Object.values(A).find(x => loaded(x.img));
      const n = a.frames || 1;
      let f = st && st.static ? 0 : Math.floor(Math.max(0, t) * (a.fps || 10)) % n;
      if (a === A.jump && n >= 2 && st) f = (st.vy || 0) > 40 ? 1 : 0;
      return { a, f };
    },
    // A painted backdrop for this canvas, or null until all its layers are here.
    bg(id, canvas) {
      const b = M.backgrounds && M.backgrounds[id]; if (!b || !b.layers || !b.layers.length) return null;
      const small = !!canvas && canvas.height <= SMALL_BELOW && b.layers.every(l => l.small), key = id + (small ? '|small' : '');
      let e = live.get(key);
      if (e) { live.delete(key); live.set(key, e); return e.ready ? e : null; } // now the most recently used
      if (small && [...live.values()].filter(x => x.small && x.left > 0).length >= MAX_LOADING) return null; // ask again on the next repaint
      e = { small, left: b.layers.length, ready: false, bad: false }; live.set(key, e);
      const step = good => { if (!good) e.bad = true; if (--e.left) return; e.ready = !e.bad; trim(small); notify(); };
      e.layers = b.layers.map(l => { const i = new Image(); i.decoding = 'async'; i.onload = () => step(true); i.onerror = () => step(false); i.src = (b.base || 'assets/backgrounds/') + (small ? l.small : l.file) + ver(); return { img: i, pf: l.pf }; });
      return null;
    },
    // The layers of a backdrop resized to exactly h real pixels high, or null while there are none.
    fitted(e, h) {
      if (e.h !== h) { e.h = h; e.n = 0; }
      if (e.fit && e.fitH === h) return e.fit;
      if (++e.n > FIT_AFTER && !e.fitting && !e.noFit && typeof createImageBitmap === 'function') makeFit(e, h);
      return null;
    },
    music(id) { return M.music && M.music[id] ? 'assets/music/' + M.music[id] : null; },
    sfx(kind) { return M.sfx && M.sfx[kind] ? M.sfx[kind].el : null; },
    narration(key) { return M.narration && M.narration[key] ? 'assets/narration/' + M.narration[key] : null; },
    loaded,
    // for the tests: how many backdrops are held in memory, and their decoded size
    get stats() { const all = [...live.values()]; return { held: all.length, loading: all.filter(e => e.left > 0).length, mb: Math.round(all.reduce((n, e) => n + (e.small ? 16.6 : 66.4), 0)) }; }
  };
  return api;
})();
ASSETS.load();
