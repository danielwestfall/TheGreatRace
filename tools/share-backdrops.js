// Several places use the very same sky, hills or ground. This keeps one copy of each picture and points the manifest at it.
// Run it after tools/build-art.js: node tools/share-backdrops.js   (running it twice changes nothing)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'assets/backgrounds'), MF = path.join(ROOT, 'assets/manifest.json');
const M = JSON.parse(fs.readFileSync(MF, 'utf8')), first = new Map(), drop = new Set(); let saved = 0;
// The home page's celebration scenes and the game cards name these folders themselves, so their copy is the one to keep.
const KEEP = ['terraces', 'palace', 'vnHoiAn', 'koHanok', 'jpShirakawa', 'boVillage', 'mnCamp', 'kzAul', 'thSukhothai', 'lnCity', 'daiVillage', 'tmVillage'];
const ids = [...KEEP.filter(id => M.backgrounds[id]), ...Object.keys(M.backgrounds).filter(id => !KEEP.includes(id))];
for (const id of ids) for (const l of M.backgrounds[id].layers) for (const k of ['file', 'small']) {
  const p = path.resolve(DIR, id, l[k]), h = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  if (!first.has(h)) { first.set(h, p); continue; }
  const keep = first.get(h); if (keep === p) continue;
  l[k] = path.relative(path.join(DIR, id), keep).split(path.sep).join('/'); drop.add(p);
}
for (const p of drop) { saved += fs.statSync(p).size; fs.unlinkSync(p); }
if (drop.size) fs.writeFileSync(MF, JSON.stringify(M, null, 1) + '\n');
console.log(drop.size + ' copies removed, ' + (saved / 1048576).toFixed(1) + ' MB');
