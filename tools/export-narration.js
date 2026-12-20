// Writes docs/narration_script.csv: every line the narrator reads, with the file name it should be saved as.
// Run from the repo root:  node tools/export-narration.js
const fs = require('fs'), vm = require('vm');
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, Math, JSON, Object, Array, Date, Set, Map, WeakMap,
  document: { createElement: () => ({ getContext: () => ({}), width: 0, height: 0 }), documentElement: { dataset: {} } }, devicePixelRatio: 1 };
vm.createContext(ctx);
for (const f of ['lny', 'yang', 'data', 'tellings', 'plush', 'scenes', 'story']) vm.runInContext(fs.readFileSync('js/' + f + '.js', 'utf8').replace(/^(const|let) (\w+) =/gm, 'var $2 ='), ctx, { filename: f });
const rows = [['file', 'telling', 'kind', 'text', 'direction']], q = s => '"' + String(s).replace(/"/g, '""') + '"';
const N = s => s.replace(/\{N\}/g, 'Goat');
for (const T of ctx.TELLINGS.filter(t => t.ready)) {
  const p = T.id === 'cn' ? '' : T.id + '-', d = T.data, all = d.cat && T.catBonus ? [...d.animals, d.cat] : d.animals;
  for (const a of all) {
    rows.push([p + a.id + '-intro', T.id, 'intro', N(a.intro)]);
    rows.push([p + a.id + '-end', T.id, 'ending', N(a.end)]);
    const ch = d.choices[a.id]; if (ch) rows.push([p + a.id + '-choice', T.id, 'choice', N(ch.q)]);
    for (const r of d.regions) { const st = d.story[r.id] || {}; const txt = st[a.id] || st.all; if (txt) rows.push([a.id + '-' + r.id, T.id, 'stage', N(txt)]); }
  }
  ctx.STORYMODE.scenesFor(T.id).forEach((sc, i) => rows.push(['story-' + T.id + '-' + i, T.id, 'story page', N(sc.text)]));
}
const DIR = { intro: 'Inviting and excited, as if starting a story', ending: 'Celebratory and warm', choice: 'Curious: a real question to the listener', stage: 'Lively and descriptive, a kind sports commentator', 'story page': 'Calm storybook voice, small pauses for the pictures' };
rows.slice(1).forEach(r => r.push(DIR[r[2]] || ''));
fs.writeFileSync('docs/narration_script.csv', rows.map(r => r.map(q).join(',')).join('\n') + '\n');
console.log((rows.length - 1) + ' lines written to docs/narration_script.csv');
