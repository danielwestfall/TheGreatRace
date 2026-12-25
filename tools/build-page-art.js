// node tools/build-page-art.js  (after the art changes; needs playwright, and the site served at the address in SITE)
// Draws the pictures for the pages in /tellings/ with the game's own drawing code: every animal, every place, and a share card per telling.
const fs = require('fs'), path = require('path'), { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const SITE = process.env.SITE || 'http://localhost:8765/', OUT = path.join(__dirname, '..', 'tellings', 'img'), P = require('./page-data.js');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 });
  await p.goto(SITE); await p.waitForFunction(() => ASSETS.ready); await p.evaluate(() => Promise.all(['700 60px Fredoka', '600 30px Fredoka', '500 30px Nunito', '400 40px "Ma Shan Zheng"'].map(f => document.fonts.load(f, 'The 十二生肖'))));
  const save = (name, url) => fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64'));
  const T = await p.evaluate(() => TELLINGS.map(t => ({ id: t.id, sprites: t.sprites, regions: t.data.regions.map(r => ({ id: r.id, bg: r.bg || r.id, mech: r.mech || r.id })) })));
  for (const id of [...new Set(T.flatMap(t => t.sprites)), 'camel', 'cat']) save(id + '.webp', await p.evaluate(async id => {
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;width:192px;height:192px'; document.body.append(c); TELL.setCustom({ ...TELL.T, yang: false, sprites: [id] });
    for (let i = 0; i < 60; i++) { PLUSH.portrait(c, id); if (!ASSETS.sprite(id) || i > 25) { if (i > 40) break; } await new Promise(r => setTimeout(r, 40)); } PLUSH.portrait(c, id); const u = c.toDataURL('image/webp', .86); c.remove(); return u; }, id));
  T.push({ id: 'city', noCard: true, sprites: [], regions: await p.evaluate(() => CUSTOM.CITIES.map(r => ({ id: r.id, bg: r.bg, mech: r.mech }))) }); // the new cities, for /new-year/
  for (const t of T) for (const r of t.regions) save(t.id + '-' + r.id + '.webp', await p.evaluate(async r => {
    const w = 640, h = 360, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; const W = w / (h / 400);
    for (let i = 0; i < 80; i++) { x.setTransform(h / 400, 0, 0, h / 400, 0, 0); SCENE.sky(x, W, r.bg, r.bg, 0); const ok = SCENE.far(x, 900, W, r.bg, 1);
      if (r.mech === 'river') { x.fillStyle = '#4f9bc2'; x.fillRect(0, 318, W, 90); } else SCENE.ground(x, r.bg, 0, W, false);
      if (r.mech !== 'river') SCENE.near(x, r.bg, 0, W, 1, 3); if (ok && i > 3) break; await new Promise(q => setTimeout(q, 60)); }
    return c.toDataURL('image/webp', .72); }, r));
  for (const t of T.filter(t => !t.noCard)) save('card-' + t.id + '.jpg', await p.evaluate(({ t, d }) => { const c = document.createElement('canvas'); c.width = 1200; c.height = 630; INVITE.draw(c.getContext('2d'), { kicker: 'The Great Race', title: d.card, msg: d.desc, animals: d.show, mark: t.id === 'cn' ? undefined : '' }); return c.toDataURL('image/jpeg', .84); }, { t, d: P[t.id] }));
  await b.close(); console.log(fs.readdirSync(OUT).length + ' pictures');
})().catch(e => { console.error(e); process.exit(1); });
