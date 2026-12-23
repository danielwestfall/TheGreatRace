// Makes the calendar card pictures (assets/fests/<id>.webp) from the scenes in js/festival.js.
// Run with the site served at SITE: node tools/build-fest-art.js   Needs Playwright, Chrome and ImageMagick.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), cp = require('child_process'), path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, '..', 'assets/fests'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 640, height: 280 } });
  await p.goto(process.env.SITE || 'http://localhost:8123/'); await p.waitForTimeout(1000);
  for (const id of await p.evaluate(() => TELLINGS.filter(t => t.fest).map(t => t.id))) {
    await p.evaluate(id => { document.body.innerHTML = FESTIVE.scene(id); const e = document.querySelector('.fest-scene'); e.style.cssText += ';position:fixed;inset:0;height:280px;z-index:99;justify-content:space-around;padding:0 40px 8px'; e.querySelectorAll('svg').forEach(s => s.style.cssText = 'width:200px;height:200px'); }, id);
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(300); const f = path.join(out, id); await p.screenshot({ path: f + '.png' }); cp.execFileSync('convert', [f + '.png', '-quality', '82', f + '.webp']); fs.unlinkSync(f + '.png');
  }
  await b.close();
})();
