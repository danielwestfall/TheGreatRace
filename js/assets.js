// Optional art and audio made outside the code. Everything is listed in assets/manifest.json
// (see docs/ASSET_SPEC.md). Anything not listed, or not yet loaded, falls back to the drawn
// plush toys, painted backdrops and synthesised music, so the site always works.
const ASSETS = (() => {
  let M = { sprites: {}, backgrounds: {}, music: {}, sfx: {}, narration: {} };
  const ok = new Set(); // images that have finished loading
  function img(src) { const i = new Image(); i.onload = () => ok.add(i); i.src = src; return i; }
  function audio(base) { // prefer .ogg where supported, else .mp3
    const a = new Audio(), canOgg = a.canPlayType('audio/ogg; codecs="vorbis"');
    a.src = base + (canOgg ? '.ogg' : '.mp3'); a.preload = 'auto'; return a;
  }
  async function load() {
    let j; try { const r = await fetch('assets/manifest.json', { cache: 'no-cache' }); if (!r.ok) return; j = await r.json(); } catch (e) { return; }
    M = Object.assign(M, j);
    for (const s of Object.values(M.sprites || {})) for (const a of Object.values(s.anims || {})) a.img = img((s.base || 'assets/sprites/') + a.file);
    for (const b of Object.values(M.backgrounds || {})) for (const l of b.layers || []) l.img = img((b.base || 'assets/backgrounds/') + l.file);
    for (const [k, v] of Object.entries(M.sfx || {})) M.sfx[k] = { el: audio('assets/sfx/' + v) };
  }
  const loaded = i => i && ok.has(i);
  return {
    load,
    // A sprite sheet for an animal, if every animation it uses has loaded.
    sprite(id) { const s = M.sprites && M.sprites[id]; return s && Object.values(s.anims || {}).some(a => loaded(a.img)) ? s : null; },
    frame(s, anim, t) { const a = (s.anims[anim] && loaded(s.anims[anim].img)) ? s.anims[anim] : s.anims.run || Object.values(s.anims)[0]; const n = a.frames || 1, f = Math.floor(t * (a.fps || 10)) % n; return { a, f }; },
    bg(id) { const b = M.backgrounds && M.backgrounds[id]; return b && b.layers && b.layers.length && b.layers.every(l => loaded(l.img)) ? b : null; },
    music(id) { return M.music && M.music[id] ? 'assets/music/' + M.music[id] : null; },
    sfx(kind) { return M.sfx && M.sfx[kind] ? M.sfx[kind].el : null; },
    narration(key) { return M.narration && M.narration[key] ? 'assets/narration/' + M.narration[key] : null; },
    loaded
  };
})();
ASSETS.load();
