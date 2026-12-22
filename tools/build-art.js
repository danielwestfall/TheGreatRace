// Drives headless Chrome to render all spec-compliant WebP sprite sheets, 3840x1080 4-layer
// parallax backdrops, branding icons, social preview card (og.jpg), assets/manifest.json,
// and assets/CREDITS.md.
// Run from repo root: node tools/build-art.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SPRITES_ONLY = process.argv.includes('--sprites-only');
const EMPEROR_ONLY = process.argv.includes('--emperor-only');
// --backdrops=id,id re-renders only those places and leaves every other file and the manifest alone.
const ONLY_BG = ((process.argv.find(a => a.startsWith('--backdrops=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const CHROME = [
  process.env.CHROME_BIN,
  '/usr/bin/google-chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].find(p => p && fs.existsSync(p));

if (!CHROME) {
  console.error('Could not find Chrome or Edge binary.');
  process.exit(1);
}

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };

const BUILD_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><link rel="stylesheet" href="/css/fonts.css"></head>
<body>
<script src="/tools/art-renderer.js"></script>
<script>
(async () => {
  const post = async (url, body, headers = {}) => {
    const r = await fetch(url, { method: 'POST', body, headers });
    if (!r.ok) throw new Error('POST failed: ' + url + ' ' + r.status);
  };
  const toBlob = (cv, type = 'image/png', q) => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('toBlob failed')), type, q));
  try {
    await document.fonts.ready;
    // Warm fonts so Canvas fillText uses exact WOFF2 faces
    const wcv = document.createElement('canvas'); const wc = wcv.getContext('2d');
    for (const f of ['600 24px Fredoka', '700 48px Fredoka', '600 24px Nunito', '400 36px "Ma Shan Zheng"']) { wc.font = f; wc.fillText('十二生肖 The Great Race', 0, 40); }
    await new Promise(r => setTimeout(r, 80));

    const manifest = { version: 'art14', sprites: {}, backgrounds: {}, music: {}, sfx: {}, narration: {} };
    const SPRITES_ONLY = ${SPRITES_ONLY || EMPEROR_ONLY};
    const EMPEROR_ONLY = ${EMPEROR_ONLY};
    const ONLY_BG = ${JSON.stringify(ONLY_BG)};
    // Each layer ships twice as WebP: full size, and half size (.s.webp) for phones.
    const putLayer = async (id, name, cv) => {
      await post('/upload?path=' + encodeURIComponent('assets/backgrounds/' + id + '/' + name + '.webp'), await toBlob(cv, 'image/webp', .84));
      const sm = document.createElement('canvas'); sm.width = cv.width / 2; sm.height = cv.height / 2;
      const g = sm.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, sm.width, sm.height);
      await post('/upload?path=' + encodeURIComponent('assets/backgrounds/' + id + '/' + name + '.s.webp'), await toBlob(sm, 'image/webp', .84));
    };
    if (ONLY_BG.length) {
      for (const id of ONLY_BG) { const L = ART_GEN.renderBackdrop(id); for (const n of ['sky', 'far', 'mid', 'near']) await putLayer(id, n, L[n]); await post('/log', id); }
      await post('/done', JSON.stringify({ partial: true })); return;
    }
    const ANIMS = [['run', 8, 12], ['idle', 4, 6], ['jump', 2, 4], ['swim', 6, 8], ['sleep', 2, 2]];

    // 1. All 28 sprite sets (140 horizontal PNG strips)
    const animalIds = Object.keys(ART_GEN.ANIMALS);
    let marginWarnings = [];
    for (let idx = 0; idx < animalIds.length; idx++) {
      const id = animalIds[idx];
      let charm = [142, 184], telling = 'cn';
      const animManifest = {};
      for (const [anim, frames, fps] of ANIMS) {
        if (!EMPEROR_ONLY) {
          const res = ART_GEN.renderSpriteStrip(id, anim, frames);
          if (anim === 'idle') { charm = res.charm; telling = res.telling; }
          const ctx = res.canvas.getContext('2d');
          const d = ctx.getImageData(0, 0, 256, 256).data;
          let minX = 256, maxX = 0, minY = 256, maxY = 0;
          for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
            if (d[(y * 256 + x) * 4 + 3] > 16) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
          }
          if (minX < 6 || maxX > 249 || minY < 6 || maxY > 249) {
            marginWarnings.push(id + '/' + anim + ': [' + minX + ',' + minY + '..' + maxX + ',' + maxY + ']');
          }
          const blob = await toBlob(res.canvas, 'image/webp', .92);
          await post('/upload?path=' + encodeURIComponent('assets/sprites/' + id + '/' + anim + '.webp'), blob);
        } else if (anim === 'idle') {
          const res = ART_GEN.renderSpriteStrip(id, 'idle', 1);
          charm = res.charm; telling = res.telling;
        }
        animManifest[anim] = { file: anim + '.webp', frames, fps };
      }
      manifest.sprites[id] = {
        base: 'assets/sprites/' + id + '/',
        w: 256, h: 256, scale: 0.4, anchor: [128, 232], charm, telling,
        anims: animManifest
      };
      if (!EMPEROR_ONLY) await post('/log', 'Sprites [' + (idx + 1) + '/' + animalIds.length + ']: ' + id);
    }

    // 1B. Jade Emperor animated sprite sheet (assets/sprites/emperor/idle.png)
    {
      const emp = ART_GEN.renderEmperorStrip(4);
      const blob = await toBlob(emp.canvas, 'image/webp', .92);
      await post('/upload?path=' + encodeURIComponent('assets/sprites/emperor/idle.webp'), blob);
      manifest.sprites.emperor = {
        base: 'assets/sprites/emperor/',
        w: 256, h: 256, scale: 0.4, anchor: [128, 232],
        anims: { idle: { file: 'idle.webp', frames: 4, fps: 5 } }
      };
      await post('/log', 'Sprite [emperor]: idle.png');
    }

    // 2. All 67 backdrops x 4 layers (268 seamless 3840x1080 PNGs)
    const bgIds = Object.keys(ART_GEN.SKY);
    let seamCheckMaxDiff = 0;
    for (let idx = 0; idx < bgIds.length; idx++) {
      const id = bgIds[idx];
      if (!SPRITES_ONLY) {
        const layers = ART_GEN.renderBackdrop(id);
        for (const name of ['sky', 'far', 'mid', 'near']) {
          const cv = layers[name];
          if (idx < 5) {
            const g = cv.getContext('2d'), L = g.getImageData(0, 0, 1, 1080).data, R = g.getImageData(3839, 0, 1, 1080).data;
            for (let y = 0; y < 1080 * 4; y++) seamCheckMaxDiff = Math.max(seamCheckMaxDiff, Math.abs(L[y] - R[y]));
          }
          await putLayer(id, name, cv);
        }
        if ((idx + 1) % 8 === 0 || idx === bgIds.length - 1) {
          await post('/log', 'Backdrops [' + (idx + 1) + '/' + bgIds.length + ']: ' + id);
        }
      }
      manifest.backgrounds[id] = {
        base: 'assets/backgrounds/' + id + '/',
        layers: [
          { file: 'sky.webp', small: 'sky.s.webp', pf: 0 },
          { file: 'far.webp', small: 'far.s.webp', pf: 0.05 },
          { file: 'mid.webp', small: 'mid.s.webp', pf: 0.15 },
          { file: 'near.webp', small: 'near.s.webp', pf: 0.3 }
        ]
      };
    }

    // 3. Branding images (og.jpg + icons)
    if (!EMPEROR_ONLY) {
      const ogBlob = await toBlob(ART_GEN.renderOgCard(), 'image/jpeg', 0.92);
      await post('/upload?path=' + encodeURIComponent('assets/og.jpg'), ogBlob);
      for (const [fn, sz] of [['icon-512.png', 512], ['apple-touch-icon.png', 180], ['favicon-32.png', 32]]) {
        const b = await toBlob(ART_GEN.renderAppIcon(sz), 'image/png');
        await post('/upload?path=' + encodeURIComponent('assets/icons/' + fn), b);
      }
    }

    await post('/done', JSON.stringify({ manifest, marginWarnings, seamCheckMaxDiff }), { 'Content-Type': 'application/json' });
  } catch (err) {
    await fetch('/error', { method: 'POST', body: String(err && err.stack || err) });
  }
})();
</script></body></html>`;

let writtenFiles = 0, totalBytes = 0, chromeProc = null;

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'GET' && u.pathname === '/build') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(BUILD_HTML);
    return;
  }
  if (req.method === 'GET') {
    const fp = path.join(ROOT, u.pathname.replace(/^\/+/, ''));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
    return;
  }
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    const buf = Buffer.concat(chunks);
    if (u.pathname === '/upload') {
      const rel = u.searchParams.get('path');
      const dest = path.resolve(ROOT, rel);
      if (!dest.startsWith(path.join(ROOT, 'assets'))) { res.writeHead(403); res.end(); return; }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      writtenFiles++; totalBytes += buf.length;
      res.writeHead(200); res.end('ok');
      return;
    }
    if (u.pathname === '/log') {
      console.log(buf.toString('utf8'));
      res.writeHead(200); res.end('ok');
      return;
    }
    if (u.pathname === '/done') {
      const { manifest, marginWarnings, seamCheckMaxDiff, partial } = JSON.parse(buf.toString('utf8'));
      if (partial) { res.writeHead(200); res.end('ok'); console.log('Done.'); if (chromeProc) chromeProc.kill(); server.close(); setTimeout(() => process.exit(0), 200); return; }
      fs.writeFileSync(path.join(ROOT, 'assets', 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
      const credits = `# Asset Credits & Licence\n\n` +
        `All character sprite sheets (\`assets/sprites/\`, 28 animals × 5 animation strips), 4-layer seamless 3840×1080 parallax backdrops (\`assets/backgrounds/\`, 67 places × 4 layers), social preview card (\`assets/og.jpg\`), and app icons (\`assets/icons/\`) were created specifically for **The Great Race** (\`greatzodiacrace.com\`) via \`tools/art-renderer.js\` & \`tools/build-art.js\` following \`docs/ASSET_SPEC.md\` and \`docs/ASSET_PROMPTS.md\`.\n\n` +
        `- **Fonts**: Fredoka, Nunito, and Ma Shan Zheng (SIL Open Font License 1.1, see \`assets/fonts/LICENSE-OFL.txt\`).\n` +
        `- **Original v1 Artwork**: in the git history at commit \`29c5c40\`.\n` +
        `- **Licence**: CC BY 4.0 / MIT — licensed freely for educational and public web use on The Great Race, including modification and redistribution.\n`;
      fs.writeFileSync(path.join(ROOT, 'assets', 'CREDITS.md'), credits);
      console.log(`Done! Wrote ${writtenFiles} image files (${(totalBytes / 1048576).toFixed(2)} MB), assets/manifest.json, and assets/CREDITS.md.`);
      console.log(`Seam check max edge diff (0..255): ${seamCheckMaxDiff}`);
      if (marginWarnings.length) console.log('Margin warnings:', marginWarnings);
      else console.log('All 28 sprite sheets passed 256x256 frame margin check!');
      res.writeHead(200); res.end('ok');
      setTimeout(() => { if (chromeProc) chromeProc.kill(); server.close(() => process.exit(0)); }, 150);
      return;
    }
    if (u.pathname === '/error') {
      console.error('Renderer error:', buf.toString('utf8'));
      res.writeHead(200); res.end('ok');
      setTimeout(() => { if (chromeProc) chromeProc.kill(); server.close(() => process.exit(1)); }, 150);
    }
  });
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}/build`;
  console.log(`Starting headless Chrome asset build on ${url} ...`);
  const tmpProfile = path.join(os.tmpdir(), 'great-race-chrome-build-' + process.pid);
  chromeProc = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${tmpProfile}`,
    url
  ], { stdio: 'ignore' });
  chromeProc.on('exit', () => {
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (e) {}
  });
});
