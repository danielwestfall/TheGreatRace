// Quiz cards (a game on the Games page) and the printable class sheet (#classroom).
// Every question comes from this site's own tellings, places and customs, so the answers always match the pages they link to.
const QUIZ = (() => {
  const M = MINI, esc = M.esc, clean = n => n.replace(/\*+$/, '').replace(/ \(.*\)$/, ''), READY = TELLINGS.filter(t => t.ready), by = id => READY.find(t => t.id === id) || READY[0];
  const the = T => /^the /i.test(T.name) ? 'the' + T.name.slice(3) : 'the ' + T.name, ORD = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  // Questions about each story: [question, right answer, two wrong answers, why]
  const STORY = {
    cn: [['Who carried the Rat across the river?', 'The Ox', ['The Tiger', 'The Horse'], 'The kind Ox let the Rat ride on its back, and the Rat leapt off at the end to come first.'],
      ['Why did the Dragon come fifth, when it could fly?', 'It stopped to make rain', ['It lost its way', 'It fell asleep'], 'The farmers\u2019 fields were dry, so the Dragon stopped to help them.'],
      ['Who hid on the Horse\u2019s hoof?', 'The Snake', ['The Rat', 'The Rabbit'], 'The Snake shot out just before the gate, and the startled Horse came seventh.'],
      ['Who crossed the river on a raft?', 'The Goat, the Monkey and the Rooster', ['The Dog and the Pig', 'The Rat and the Ox'], 'The three friends worked together to cross.'],
      ['Why was the Pig last?', 'It stopped to eat and nap', ['It could not swim', 'It went back for the Cat'], 'The Pig smelled something delicious, ate, and had a little nap.'],
      ['Why did the Cat miss the race?', 'The Rat never woke it up', ['It was afraid of water', 'It was not invited'], 'The story says this is why cats have chased rats ever since.']],
    vn: [['Who carried the Rat across the river?', 'The Water Buffalo', ['The Tiger', 'The Horse'], 'In Vietnam the Water Buffalo takes the Ox\u2019s place.'],
      ['Who bravely swam the river and came fourth?', 'The Cat', ['The Rabbit', 'The Dog'], 'There is no Rabbit in the Vietnamese telling. The Cat has a year of its own.'],
      ['What is the Jade Emperor called in Vietnamese?', 'Ng\u1ecdc Ho\u00e0ng', ['Okhwang Sangje', 'Lang Li\u00eau'], 'Ng\u1ecdc Ho\u00e0ng is the ruler of heaven who called the race.']],
    ko: [['What is the Jade Emperor called in Korean?', 'Okhwang Sangje', ['Ng\u1ecdc Ho\u00e0ng', 'Sibijisin'], 'The Sibijisin are the twelve animal guardians.'], ['Who carried the Rat across the river?', 'The Ox', ['The Tiger', 'The Horse'], 'In our story the race follows the Chinese telling.']],
    jp: [['Which day did the Rat tell the Cat?', 'January 2', ['January 1', 'December 31'], 'The greeting was on January 1, so the Cat arrived a day too late.'], ['When did the Ox set out?', 'At midnight', ['At noon', 'At sunset'], 'The Ox knew it was slow, so it started early, with the Rat hidden on its back.'],
      ['Who walked between the Monkey and the Dog to keep the peace?', 'The Rooster', ['The Sheep', 'The Snake'], 'In Japan, people who never get along are said to be like the dog and the monkey.']],
    bo: [['Where did the Mouse hide?', 'On the Ox\u2019s back', ['In the palace', 'On the Horse\u2019s hoof'], 'The Mouse was so small and light that the Ox never noticed.'], ['Why does the Cat wash its face so carefully?', 'It hopes to be made king one day', ['It dislikes the mud', 'The Mouse told it to'], 'The gatekeeper told the Cat to come back when it had washed its face.']],
    mn: [['Which way did the clever Mouse face?', 'West', ['East', 'North'], 'The first rays of the sun lit the tops of the western mountains.'], ['Who did the Mouse compete with for the first year?', 'The Camel', ['The Cow', 'The Tiger'], 'Whoever saw the first light of morning would win.']],
    kz: [['How did the Mouse see the sun first?', 'It climbed onto the Camel\u2019s head', ['It ran the fastest', 'It woke up earliest'], 'The Camel was the tallest, but the Mouse was higher still.'], ['Which animal was left without a year?', 'The Camel', ['The Snail', 'The Horse'], 'It was so busy being proud that it was left out.']],
    buddha: [['Why did the Buddha call the animals?', 'To say goodbye', ['To run a race', 'To share a meal'], 'Only twelve came, and a year was named after each. Other tellings say it was a birthday or a New Year feast.']]
  };
  const given = (q, a) => a.toLowerCase().split(/[^\p{L}]+/u).some(w => w.length > 4 && q.toLowerCase().includes(w)); // the question already says the answer
  const pickN = (list, n) => M.shuffle(list.slice()).slice(0, n);
  function questions(T, n = 10) {
    const L = T.lineup.map(clean), Q = [], link = i => T.sprites && T.data.animals[i] ? '#' + T.data.animals[i].id : '#tellings', wrong = (i, k = 2) => pickN(L.filter((x, j) => j !== i), k);
    const add = (q, a, w, why, href) => Q.push({ q, a, w, why, href });
    for (const [q, a, w, why] of pickN(STORY[T.id] || [], 4)) add(q, a, w, why, '#watch');
    for (const i of pickN([...L.keys()], 4)) add('Which animal is number ' + (i + 1) + ' of the twelve?', L[i], wrong(i), 'In order: ' + L.join(', ') + '.', link(i));
    for (const i of pickN([...L.keys()].slice(0, 11), 3)) add('Which animal comes straight after the ' + L[i] + '?', L[i + 1], pickN(L.filter((x, j) => j !== i && j !== i + 1), 2), 'The ' + L[i] + ' is ' + ORD(i + 1) + ' and the ' + L[i + 1] + ' is ' + ORD(i + 2) + '.', link(i + 1));
    const base = READY[0].lineup.map(clean), only = L.map((x, i) => [x, i]).filter(([x]) => !base.includes(x) && x !== 'Sheep' && !(x === 'Mouse' || x === 'Hare' || x === 'Cow'));
    if (T !== READY[0] && only.length) { const [x, i] = pickN(only, 1)[0]; add('Which of these is not one of the twelve in the Chinese telling?', x, pickN(L.filter(y => base.includes(y)), 2), 'The Chinese telling has the ' + base[i] + ' in this place.', '#g-spot'); }
    const R = T.data.regions.filter(r => r.place), many = R.length > 2; if (many) for (const r of pickN(R, 2)) if (!given(r.name, r.place) && !given(r.place, r.name) && new Set(R.map(x => x.place)).size === R.length) add('Where is this stage of the race: ' + r.name + '?', r.place, pickN(R.filter(x => x !== r), 2).map(x => x.place), 'In our game, every stage is a real place.', '#' + r.id);
    const NY = NEWYEAR[T.id]; if (NY && NY.items && NY.items.length > 2) { const it = pickN(NY.items.filter(x => !given(x[1], x[0])), 1)[0]; if (it) add('Which New Year custom is this? ' + it[1], it[0], pickN(NY.items.filter(x => x !== it), 2).map(x => x[0]), 'It is one of the customs of ' + T.festival + '.', '#ny-' + T.id); }
    if (T.elements === 'five') { const E = { Metal: '0 or 1', Water: '2 or 3', Wood: '4 or 5', Fire: '6 or 7', Earth: '8 or 9' }, e = pickN(Object.keys(E), 1)[0]; add('Which element do years ending in ' + E[e] + ' have?', e, pickN(Object.keys(E).filter(x => x !== e), 2), 'The last digit of the year gives its element.', '#finder'); }
    return pickN(Q, n).map(q => Object.assign(q, { opts: M.shuffle([q.a, ...q.w.filter((x, i, a) => x !== q.a && a.indexOf(x) === i)]) }));
  }

  function game(root) {
    let T = by(TELL.T.custom ? 'cn' : TELL.T.id), mode = 'quiz', qs = [], i = 0, right = 0, state = 'ask', chosen = -1;
    root.innerHTML = '<div class="row"><label>Telling <select id="qz-t">' + READY.map(t => '<option value="' + t.id + '"' + (t === T ? ' selected' : '') + '>' + esc(t.name) + '</option>').join('') + '</select></label>' +
      '<div class="seg" id="qz-mode" role="group" aria-label="Kind of cards"><button data-m="quiz" aria-pressed="true">Quiz</button><button data-m="flip" aria-pressed="false">Flip cards</button></div></div><div class="qz"><div class="qz-card"><div class="qz-top"></div><div class="qz-why" id="qz-why" role="status"></div><p class="row qz-acts"></p></div></div>';
    const box = root.querySelector('.qz'), card = box.firstChild, top = box.querySelector('.qz-top'), why = box.querySelector('.qz-why'), acts = box.querySelector('.qz-acts'), data = M.store;
    const deal = () => { qs = questions(T); i = 0; right = 0; state = 'ask'; chosen = -1; draw(); };
    function draw(focus) {
      const q = qs[i]; card.classList.toggle('end', !q); // the card and its answer box stay, only their words change: a screen reader speaks changes in a box it already knows
      if (!q) { top.innerHTML = '<h3 id="qz-h">' + (mode === 'flip' ? 'That is the whole set!' : 'You got ' + right + ' of ' + qs.length + '!') + '</h3>'; why.innerHTML = '<p>' + (mode === 'flip' ? 'Try the quiz when you are ready.' : right === qs.length ? 'Every one right. You know this telling well!' : 'Each round asks different questions. Watch the story again, or try another round.') + '</p>'; acts.innerHTML = '<button class="btn" id="qz-again" aria-describedby="qz-h qz-why">Another round</button> <a class="btn ghost" href="#watch">Watch the story</a>';
        root.querySelector('#qz-again').onclick = () => { deal(); box.querySelector('button').focus(); }; if (focus) root.querySelector('#qz-again').focus(); return; }
      const done = state === 'told';
      top.innerHTML = '<p class="kicker">Card ' + (i + 1) + ' of ' + qs.length + '</p><h3 class="qz-q" id="qz-h">' + esc(q.q) + '</h3>' +
        (mode === 'quiz' ? '<div class="qz-opts" role="group" aria-labelledby="qz-h">' + q.opts.map((o, k) => '<button class="btn ghost' + (done && o === q.a ? ' yes' : done && k === chosen ? ' no' : '') + '" data-o="' + k + '"' + (done ? ' disabled' : '') + '>' + (done && o === q.a ? '<span aria-hidden="true">\u2714</span> ' : done && k === chosen ? '<span aria-hidden="true">\u2718</span> ' : '') + '<span>' + esc(o) + '</span></button>').join('') + '</div>' : '');
      why.innerHTML = (done ? (mode === 'quiz' ? '<p><b>' + (q.opts[chosen] === q.a ? 'Right!' : 'Not quite.') + '</b></p>' : '') + '<p>Answer: <b>' + esc(q.a) + '</b></p><p>' + esc(q.why) + '</p>' : '');
      acts.innerHTML = (done ? '<button class="btn" id="qz-next" aria-describedby="qz-why">' + (i === qs.length - 1 ? 'Finish' : 'Next card') + '</button> <a class="btn ghost" href="' + q.href + '">Find out more</a>' : mode === 'flip' ? '<button class="btn" id="qz-show" aria-describedby="qz-h">Show the answer</button>' : '');
      box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => tell(+b.dataset.o));
      const s = root.querySelector('#qz-show'); if (s) { s.onclick = () => tell(-1); if (focus) s.focus(); }
      const n = root.querySelector('#qz-next'); if (n) { n.onclick = next; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } else if (focus && !s) box.querySelector('[data-o]').focus();
    }
    function tell(k) { const q = qs[i]; chosen = k; state = 'told'; if (k >= 0) { const ok = q.opts[k] === q.a; if (ok) right++; M.hit(ok ? 'chime' : 'low'); } else M.hit('click'); draw(); }
    function next() { i++; state = 'ask'; chosen = -1; if (i >= qs.length) { if (mode === 'quiz') { const d = data.quiz = data.quiz || {}; d.best = Math.max(d.best || 0, right); M.keep(); } M.hit(right === qs.length ? 'gong' : 'chime'); } draw(true); }
    root.querySelector('#qz-t').onchange = e => { T = by(e.target.value); deal(); };
    root.querySelector('#qz-mode').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; root.querySelectorAll('#qz-mode button').forEach(x => x.setAttribute('aria-pressed', x === b)); deal(); };
    deal();
    return { root, get S() { return { over: i >= qs.length, q: qs[i], i, right, n: qs.length }; }, answer: tell, next, stop() {} };
  }
  M.add({ id: 'quiz', group: 'more', name: 'Quiz cards', han: '\u95ee\u7b54', from: 'How well do you know the tellings?', pic: 'monkey', unit: ' of 10 right',
    blurb: 'Ten questions about a telling, its places and its New Year. Or turn them into flip cards to study first.',
    about: ['Quiz cards ask about the stories, the order of the animals, the places on the race and the New Year customs. Each answer explains itself and links to the page it comes from.'],
    ours: 'The questions are made from this site\u2019s own pages, so they ask how each story is told here. Your family may tell it differently.', src: [] }, game);

  // ---- the class sheet: one page to print, and the answers on a second page
  function sheet(T) {
    const L = T.lineup.map((n, i) => ({ i, n: clean(n), nat: T.names ? T.names[i] : T.data.animals[i].han + ' ' + (T.data.animals[i].py || ''), id: T.sprites[i] })), mix = M.shuffle(L.slice()), qs = questions(T, 5);
    const pic = a => '<img alt="" src="' + M.pic(a.id) + '">';
    return '<div class="sheet"><h2>' + esc(T.name) + ' of the twelve animals</h2><p class="sheet-name"><span>Name</span> <span>Date</span></p><h3>1. What order did they come in?</h3><p>Write a number from 1 to 12 beside each animal.</p><ol class="sheet-an">' + mix.map(a => '<li><span class="boxy"></span>' + pic(a) + '<b>' + esc(a.n) + '</b><span class="nat">' + esc(a.nat) + '</span></li>').join('') + '</ol>' +
      '<h3>2. Circle the answer</h3><ol class="sheet-q">' + qs.map(q => '<li>' + esc(q.q) + '<span class="sheet-o">' + q.opts.map(o => '<span>' + esc(o) + '</span>').join('') + '</span></li>').join('') + '</ol><h3>3. Write or draw</h3><p>Which animal would you like to be in the race, and how would you cross the river?</p><div class="sheet-draw"></div><p class="sheet-foot">The Great Race \u00b7 greatzodiacrace.com</p></div>' +
      '<div class="sheet"><h2>Answers</h2><p><b>1.</b> ' + L.map(a => (a.i + 1) + ' ' + esc(a.n)).join(', ') + '.</p><ol class="sheet-q">' + qs.map(q => '<li>' + esc(q.q) + ' <b>' + esc(q.a) + '.</b> ' + esc(q.why) + '</li>').join('') + '</ol></div>';
  }
  function classroom() {
    const s = document.querySelector('#cl-t'), out = document.querySelector('#cl-sheet'); if (!s) return;
    if (!s.options.length) { s.innerHTML = READY.map(t => '<option value="' + t.id + '">' + esc(t.name) + '</option>').join(''); s.value = by(TELL.T.id).id; s.onchange = make; document.querySelector('#cl-new').onclick = make; document.querySelector('#cl-print').onclick = () => print(); }
    if (!out.innerHTML) make();
    function make() { out.dataset.tl = by(s.value).id; out.innerHTML = sheet(by(s.value)); }
  }
  return { questions, classroom, STORY, READY };
})();
