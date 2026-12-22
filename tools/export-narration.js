// Writes docs/narration_script.csv (every line to record, once each, with its file name) and docs/narration_map.json
// (which recording each part of the game plays; this becomes the "narration" part of assets/manifest.json).
// Run from the repo root:  node tools/export-narration.js
const fs = require('fs'), vm = require('vm');
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, Math, JSON, Object, Array, Date, Set, Map, WeakMap,
  document: { createElement: () => ({ getContext: () => ({}), width: 0, height: 0 }), documentElement: { dataset: {} } }, devicePixelRatio: 1 };
vm.createContext(ctx);
for (const f of ['lny', 'yang', 'data', 'tellings', 'plush', 'scenes', 'story']) vm.runInContext(fs.readFileSync('js/' + f + '.js', 'utf8').replace(/^(const|let) (\w+) =/gm, 'var $2 ='), ctx, { filename: f });
const HEAD = ['file', 'telling', 'kind', 'text', 'direction', 'words', 'used'], q = s => '"' + String(s).replace(/"/g, '""') + '"', ORD = n => n + (['th', 'st', 'nd', 'rd'][n > 3 ? 0 : n]);
// Every line, with the Goat named as the given form (goat, sheep or ram).
function lines(form) {
  const rows = []; ctx.YANG.set(form); const N = s => s.replace(/\{N\}/g, ctx.YANG.name);
  for (let n = 1; n <= 13; n++) rows.push(['place-' + n, 'all', 'place', 'You came ' + ORD(n) + '!']);
  for (const [k, t] of Object.entries(ctx.ENDINGS)) rows.push(['end-' + k, 'all', 'choice result', N(t)]);
  for (const T of ctx.TELLINGS.filter(t => t.ready)) {
    ctx.TELL.set(T.id); // the texts depend on the telling in use
    const p = T.id === 'cn' ? '' : T.id + '-', d = T.data, all = d.cat && T.catBonus ? [...d.animals, d.cat] : d.animals;
    for (const a of all) {
      rows.push([p + a.id + '-intro', T.id, 'intro', N(a.intro)]);
      rows.push([p + a.id + '-end', T.id, 'ending', N(a.end)]);
      const ch = d.choices[a.id]; if (ch) rows.push([p + a.id + '-choice', T.id, 'choice', N(ch.q)]);
      for (const r of d.regions) { const st = d.story[r.id] || {}; const txt = st[a.id] || st.all; if (txt) rows.push([a.id + '-' + r.id, T.id, 'stage', N(txt)]); }
    }
    ctx.STORYMODE.scenesFor(T.id).forEach((sc, i) => rows.push(['story-' + T.id + '-' + i, T.id, 'story page', N(sc.text)]));
  }
  return rows;
}
// Lines that name the Goat, Sheep or Ram are recorded once, with the Goat. When a player has chosen the Sheep or the Ram,
// the device's own voice reads those few lines instead.
const goat = lines('goat'), sheep = lines('sheep'), rows = [HEAD, ...goat.map((r, i) => r[3] === sheep[i][3] ? r : [r[0] + '-goat', ...r.slice(1)])];
const DIR = { place: 'Bright and pleased, whatever the place: 12th is as warm as 1st', 'choice result': 'Kind and storybook-like, never scolding', intro: 'Inviting and excited, as if starting a story', ending: 'Celebratory and warm', choice: 'Curious: a real question to the listener', stage: 'Lively and descriptive, a kind sports commentator', 'story page': 'Calm storybook voice, small pauses for the pictures' };
// Many animals and tellings share the same words. Each text is recorded once; the map says every place it is used.
const byText = new Map(), map = {};
for (const r of rows.slice(1)) {
  const had = byText.get(r[3]);
  if (had) { had.used++; if (had.r[1] !== r[1]) had.r[1] = 'shared'; map[r[0]] = had.r[0]; }
  else { byText.set(r[3], { r, used: 1 }); map[r[0]] = r[0]; }
}
// One long recording ("take") for each telling, and one for the lines that several tellings share. The narrator reads a
// take straight through with a pause of two seconds between lines, and tools/split-narration.py cuts it into the files.
const TAKES = [['shared', 'Lines used in more than one telling'], ...ctx.TELLINGS.filter(t => t.ready).map(t => [t.id, t.name.replace(/^./, c => c.toUpperCase())])];
const ORDER = ['story page', 'intro', 'choice', 'stage', 'ending', 'choice result', 'place'], PART = { 'story page': 'The story, page by page', intro: 'Before the race: meet the animal', choice: 'A question for the player', stage: 'During the race', ending: 'After the race', 'choice result': 'What your choice led to', place: 'Your place' };
const all = [...byText.values()].map(({ r, used }) => ({ file: r[0], take: r[1] === 'all' ? 'shared' : r[1], kind: r[2], text: r[3], words: r[3].split(/\s+/).length, used }));
let n = 0; const takes = TAKES.map(([id, name], t) => ({ n: t + 1, id, name, lines: ORDER.flatMap(k => all.filter(l => l.take === id && l.kind === k)).map(l => Object.assign(l, { n: ++n })) }));
if (n !== all.length) throw new Error('a line is in no take');
fs.writeFileSync('docs/narration_script.csv', '\ufeff' + [['take', 'line', 'file', 'telling', 'kind', 'text', 'direction', 'words', 'used'], ...takes.flatMap(t => t.lines.map(l => [t.n, l.n, l.file, t.name, l.kind, l.text, DIR[l.kind], l.words, l.used]))].map(r => r.map(q).join(',')).join('\n') + '\n');
fs.writeFileSync('docs/narration_map.json', JSON.stringify(map, null, 1) + '\n');
const H = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), sum = L => L.reduce((a, l) => a + l.words, 0), mins = L => Math.max(1, Math.round((sum(L) / 140 * 60 + L.length * 2) / 60)); // 140 words a minute, two seconds between lines
const NAMES = { shared: 'Jade Emperor, Okhwang Sangje', cn: 'Yunnan, Sichuan, Huangshan', vn: 'Ngọc Hoàng, Sa Pa, Tam Cốc, Đồng Văn, Hà Giang, Hội An, Huế, đình, Tết', ko: 'Okhwang Sangje, Jeju, Damyang, Han, Seoraksan, hanok, onggi, mandu, Gyeongbokgung', jp: 'Arashiyama, Katsura, Togetsukyō, Shirakawa-gō, torii', bo: 'Yarlung Tsangpo, Himalaya', mn: 'Gobi, Orkhon, Altai, ger, buuz, Tsagaan Sar', kz: 'Charyn, Ili, Tian Shan, aul, baursak, Nauryz, mushel, khagan', buddha: 'Lumbini, sal, Vulture Peak, Bodh Gaya, Mahabodhi, Bodhi, Kushinagar, Ganges' };
const every = takes.flatMap(t => t.lines), tpl = fs.readFileSync('tools/narration-page.html', 'utf8');
fs.writeFileSync('docs/narration_script.html', tpl.replace(/%TAKES%/g, takes.length).replace(/%LINES%/g, n).replace(/%WORDS%/g, sum(every).toLocaleString('en-US')).replace(/%MINS%/g, takes.reduce((a, t) => a + mins(t.lines), 0))
  .replace('%LIST%', () => takes.map(t => '<li><a href="#take-' + t.n + '"><b>Take ' + t.n + '</b> ' + H(t.name) + '</a><span class="bar" style="width:' + Math.round(mins(t.lines) / 12 * 100) + '%"></span><span>' + t.lines.length + ' lines, ' + mins(t.lines) + ' min</span></li>').join(''))
  .replace('%BODY%', () => takes.map(t => '<section id="take-' + t.n + '"><h2>Take ' + t.n + ': ' + H(t.name) + '</h2><p>Save as <code>take-' + t.n + '.wav</code>. ' + t.lines.length + ' lines, about ' + mins(t.lines) + ' minutes. Names to practise: ' + H(NAMES[t.id] || '') + '.</p>' +
    ORDER.filter(k => t.lines.some(l => l.kind === k)).map(k => '<h3>' + PART[k] + '</h3><p class="dir">' + DIR[k] + '.</p><ol start="' + t.lines.find(l => l.kind === k).n + '">' + t.lines.filter(l => l.kind === k).map(l => '<li value="' + l.n + '">' + H(l.text) + '</li>').join('') + '</ol>').join('') + '</section>').join('')));
console.log(n + ' lines, ' + sum(every) + ' words, ' + takes.length + ' takes, used in ' + (rows.length - 1) + ' places'); takes.forEach(t => console.log('  take ' + t.n, t.id, t.lines.length + ' lines', mins(t.lines) + ' min'));
