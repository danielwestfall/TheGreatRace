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
// A line that names the Goat, Sheep or Ram becomes three rows, one for each.
const [goat, sheep, ram] = ['goat', 'sheep', 'ram'].map(lines), rows = [HEAD];
goat.forEach((r, i) => r[3] === sheep[i][3] ? rows.push(r) : [['goat', r], ['sheep', sheep[i]], ['ram', ram[i]]].forEach(([f, x]) => rows.push([x[0] + '-' + f, ...x.slice(1)])));
const DIR = { place: 'Bright and pleased, whatever the place: 12th is as warm as 1st', 'choice result': 'Kind and storybook-like, never scolding', intro: 'Inviting and excited, as if starting a story', ending: 'Celebratory and warm', choice: 'Curious: a real question to the listener', stage: 'Lively and descriptive, a kind sports commentator', 'story page': 'Calm storybook voice, small pauses for the pictures' };
// Many animals and tellings share the same words. Each text is recorded once; the map says every place it is used.
const byText = new Map(), map = {};
for (const r of rows.slice(1)) {
  const had = byText.get(r[3]);
  if (had) { had.used++; if (had.r[1] !== r[1]) had.r[1] = 'shared'; map[r[0]] = had.r[0]; }
  else { byText.set(r[3], { r, used: 1 }); map[r[0]] = r[0]; }
}
const out = [HEAD, ...[...byText.values()].map(({ r, used }) => [...r, DIR[r[2]] || '', r[3].split(/\s+/).length, used])];
fs.writeFileSync('docs/narration_script.csv', '\ufeff' + out.map(r => r.map(q).join(',')).join('\n') + '\n');
fs.writeFileSync('docs/narration_map.json', JSON.stringify(map, null, 1) + '\n');
console.log((out.length - 1) + ' lines to record, ' + out.slice(1).reduce((n, r) => n + r[5], 0) + ' words, used in ' + (rows.length - 1) + ' places. Wrote docs/narration_script.csv and docs/narration_map.json');
