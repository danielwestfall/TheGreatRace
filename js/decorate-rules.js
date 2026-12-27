// Ready for New Year, the rules that are only lists: what can be bought, what the guests hope for, the customs to find, the market days. The pictures are in
// js/decorate-art.js and the game in js/decorate.js. Loaded before js/keep.js, which uses clean, pack, unpack and newer to look after the saved home.
const DECOR = (() => {
  const ANIMALS = { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', get goat() { return YANG.name; }, monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' }, KINDS = Object.keys(ANIMALS);
  const WHO = Object.create(ANIMALS, { cat: { value: 'Cat', enumerable: true } }), known = a => a === 'cat' || KINDS.includes(a);

  // zone: hang (from the roof), wall, yard (stands on the ground), top (goes on a table). day: the first day it is in the shop.
  const ITEMS = {
    lantern: { name: 'Red lantern', zone: 'hang', price: 4, day: 1, why: 'A red lantern in front of the door is said to drive bad luck away.' },
    firecrackers: { name: 'Firecrackers', zone: 'hang', price: 6, day: 1, why: 'In the old story, loud bangs and the colour red scared away Nian, the New Year beast.' },
    goldlantern: { name: 'Spring lantern', zone: 'hang', price: 5, day: 3, why: 'The word on it is 春, spring. The holiday is also called the Spring Festival.' },
    fishlantern: { name: 'Fish lantern', zone: 'hang', price: 7, day: 4, why: 'The Chinese word for fish sounds like the word for “more than enough”.' },
    line: { name: 'Lantern line', zone: 'yard', price: 5, day: 1, why: 'Stand it anywhere outside. Then drag lanterns onto the rope to hang them there.' },
    fu: { name: 'Lucky word', zone: 'wall', price: 3, day: 1, turn: 1, why: '福 means good fortune. Many families put it on the door. Some even turn it over.' },
    flowercut: { name: 'Paper flower', zone: 'wall', price: 3, day: 1, why: 'In northern and central China, people paste red paper cuttings on doors and windows.' },
    couplets: { name: 'Door poem', zone: 'wall', price: 8, day: 3, why: 'One line for each side of the door: “Firecrackers send off the old year. Red plum blossoms greet the spring.”' },
    banner: { name: 'Door banner', zone: 'wall', price: 5, day: 3, why: 'The short line above a door poem is a wish for the year. This one says “May everything go your way.”' },
    picture: { name: 'New Year picture', zone: 'wall', price: 6, day: 4, why: 'Bright New Year pictures go up on doors and walls.' },
    table: { name: 'Round table', zone: 'yard', price: 10, day: 2, why: 'On New Year\u2019s Eve, families come home to eat together.' },
    stool: { name: 'Stool', zone: 'yard', price: 3, day: 2, why: 'One more seat for one more guest.' },
    narcissus: { name: 'Narcissus', zone: 'yard', price: 5, day: 3, why: 'Its Chinese name means “water immortal”. It flowers at New Year and stands for good fortune.' },
    blossom: { name: 'Peach blossom', zone: 'yard', price: 6, day: 3, why: 'Branches of blossom in a big vase bring spring to the house.' },
    willow: { name: 'Pussy willow', zone: 'yard', price: 6, day: 4, why: 'All its soft buds stand for growth, and for good things on the way.' },
    kumquat: { name: 'Kumquat tree', zone: 'yard', price: 9, day: 4, why: 'In Cantonese, the first part of its name sounds like the word for gold.' },
    drum: { name: 'Drum', zone: 'yard', price: 8, day: 5, why: 'Loud drums and cymbals are believed to chase bad spirits away.' },
    lion: { name: 'Dancing lion', zone: 'yard', price: 12, day: 5, flip: 1, why: 'Two dancers share one lion, and they follow the beat of the drum.' },
    oranges: { name: 'Two oranges', zone: 'top', price: 4, day: 2, why: 'Oranges are given in twos. Their Chinese name sounds like “good luck”.' },
    dumplings: { name: 'Dumplings', zone: 'top', price: 5, day: 2, why: 'They are shaped like the gold bars of old China, so they stand for wealth.' },
    teapot: { name: 'Teapot', zone: 'top', price: 4, day: 3, flip: 1, why: 'Hot tea makes visitors feel welcome.' },
    niangao: { name: 'New Year cake', zone: 'top', price: 5, day: 4, why: 'Its name, nián gāo, sounds like “higher every year”.' },
    tray: { name: 'Sweet tray', zone: 'top', price: 6, day: 5, why: 'The tray of togetherness often has eight parts, each with its own treat for visitors.' },
    fish: { name: 'Whole fish', zone: 'top', price: 7, day: 5, flip: 1, why: 'Families leave a little fish uneaten, to wish for more than enough next year.' }
  };
  const TABS = [['hang', 'Hang', ['lantern', 'line', 'firecrackers', 'goldlantern', 'fishlantern']], ['wall', 'Walls', ['fu', 'flowercut', 'couplets', 'banner', 'picture']], ['yard', 'Yard', ['table', 'stool', 'narcissus', 'blossom', 'willow', 'kumquat', 'drum', 'lion']], ['top', 'Food', ['oranges', 'dumplings', 'teapot', 'niangao', 'tray', 'fish']], ['gift', 'Gifts', []]];

  // What the guests hope for, in order. The other eleven animals take one each, in the order of the race.
  // ok(P) looks at P, what is out in the courtyard. hint is shown when somebody taps the wish.
  const near = (a, b, d) => Math.abs(a.x - b.x) <= d, FLOWERS = ['narcissus', 'blossom', 'willow'], FOOD = ['oranges', 'dumplings', 'niangao', 'tray', 'fish'];
  const WISHES = [
    { day: 1, say: 'a red lantern', tab: 'hang', hint: 'Buy a red lantern. It can hang from a roof, the garden rope or a lantern line.', ok: P => P.some(p => p.t === 'lantern') },
    { day: 1, say: 'a lucky word on the door', tab: 'wall', hint: 'Buy the lucky word and drag it onto the red door.', ok: P => P.some(p => p.t === 'fu' && onDoor(p)) },
    { day: 2, say: 'food on a table', tab: 'yard', hint: 'Buy a round table, then put any food on top of it.', ok: P => P.some(p => FOOD.includes(p.t) && p.on) },
    { day: 2, say: 'somewhere to sit', tab: 'yard', hint: 'Buy two stools and put them near the table.', ok: P => P.some(t => t.t === 'table' && P.filter(s => s.t === 'stool' && near(s, t, 280)).length > 1) },
    { day: 3, say: 'two kinds of flowers', tab: 'yard', hint: 'Buy two different plants from narcissus, peach blossom and pussy willow.', ok: P => new Set(P.filter(p => FLOWERS.includes(p.t)).map(p => p.t)).size > 1 },
    { day: 3, say: 'a poem round the door', tab: 'wall', hint: 'Buy the door poem. Put one line on each side of the door.', ok: P => P.some(a => a.t === 'coupA' && P.some(b => b.t === 'coupB' && Math.min(a.x, b.x) >= 330 && Math.min(a.x, b.x) <= 400 && Math.max(a.x, b.x) >= 600 && Math.max(a.x, b.x) <= 670)) },
    { day: 4, say: 'a tree full of gold', tab: 'yard', hint: 'Which little tree has a name that sounds like gold?', ok: P => P.some(p => p.t === 'kumquat') },
    { day: 4, say: 'three lights in a row', tab: 'hang', hint: 'Hang three lanterns of the same kind next to each other.', ok: P => { const L = P.filter(p => ITEMS[p.t] && ITEMS[p.t].zone === 'hang').sort((a, b) => (a.on || 0) - (b.on || 0) || a.x - b.x), same = (a, b) => b && a.t === b.t && (a.on || 0) === (b.on || 0) && Math.floor(a.x / 1000) === Math.floor(b.x / 1000); return L.some((p, i) => p.t !== 'firecrackers' && same(p, L[i + 1]) && same(p, L[i + 2])); } },
    { day: 5, say: 'something very loud', tab: 'hang', hint: 'What goes bang and scares Nian away? Or what goes boom?', ok: P => P.some(p => p.t === 'firecrackers' || p.t === 'drum') },
    { day: 5, say: 'eight sweet treats', tab: 'top', hint: 'Find the round tray with eight parts and put it on a table.', ok: P => P.some(p => p.t === 'tray' && p.on) },
    { day: 6, say: 'a busy yard with a clear path', tab: 'yard', hint: 'Put at least five things in the yard, but keep the ground clear all the way from the door steps to the front of the yard.', ok: P => P.filter(p => ITEMS[p.t] && ITEMS[p.t].zone === 'yard').length > 4 && !P.some(p => ITEMS[p.t] && ITEMS[p.t].zone === 'yard' && Math.abs(p.x - 500) < 90 + (p.t === 'table' ? 100 : p.t === 'line' ? 160 : 20)) }
  ];
  const onDoor = p => p.x > 400 && p.x < 600 && p.y > 400, onWindow = p => [212, 788].some(x => Math.abs(p.x - x) < 70 && Math.abs(p.y - 502) < 70);

  // Six customs to find by trying things out. Only the clue is shown until one is found.
  const SECRETS = [
    { id: 'fu', name: 'Luck has arrived', pic: 'fu', clue: 'Turn a lucky word on its head, on the door.', why: 'In Chinese, “upside down” sounds like “arrived”. So an upside-down 福 says: good fortune has arrived!', ok: P => P.some(p => p.t === 'fu' && p.f && onDoor(p)) },
    { id: 'light', name: 'Lights by the door', pic: 'lantern', clue: 'Bad luck does not like a red light at each side of the door.', why: 'A red lantern in front of the door is believed to drive off bad luck.', ok: P => { const L = P.filter(p => p.t === 'lantern' && !p.on); return L.some(p => p.x >= 310 && p.x < 480) && L.some(p => p.x > 520 && p.x <= 690); } },
    { id: 'paper', name: 'Paper on the glass', pic: 'flowercut', clue: 'Red paper looks best with light behind it. Fill both windows.', why: 'Red paper cuttings on windows are an old custom, above all in the north of China.', ok: P => [212, 788].every(x => P.some(p => (p.t === 'flowercut' || p.t.startsWith('cut-')) && onWindow(p) && Math.abs(p.x - x) < 71)) },
    { id: 'pair', name: 'Good things in pairs', pic: 'oranges', clue: 'One plate of oranges is good. What about another, on the same table?', why: 'Oranges in pairs are a wish for good fortune, so nobody gives just one.', ok: P => P.some(a => a.t === 'oranges' && a.on && P.some(b => b !== a && b.t === 'oranges' && b.on === a.on)) },
    { id: 'dance', name: 'The lion wakes up', pic: 'lion', clue: 'This dancer will not move until it hears a beat close by.', why: 'Lion dancers follow the drum. The noise is meant to chase bad spirits away.', ok: P => P.some(a => a.t === 'lion' && P.some(b => b.t === 'drum' && near(a, b, 230))) },
    { id: 'feast', name: 'The lucky dinner', pic: 'fish', clue: 'A fish, a cake and a plate of little gold bars, all on one table.', why: 'Fish for plenty, dumplings for wealth and New Year cake for a better year: a dinner full of good wishes.', ok: P => P.some(t => t.t === 'table' && ['fish', 'niangao', 'dumplings'].every(k => P.some(p => p.t === k && p.on === t.i))) }
  ];

  // The good-luck wishes that go on an invitation, and what a guest says to each. All four are common New Year greetings.
  const LUCK = [['luck', '万事如意', 'May everything go your way', 'fu'], ['health', '身体健康', 'Good health', 'kumquat'], ['plenty', '年年有余', 'More than enough, every year', 'fish'], ['wealth', '恭喜发财', 'Good fortune', 'oranges']];
  const REPLY = { luck: 'Everything is going my way already!', health: 'I feel stronger from here!', plenty: 'More than enough? I will help you eat it!', wealth: 'What a lucky New Year!' };

  // What each thing on the stall is called in a riddle, and then the market days. n: how many customers. Each day adds one new thing and keeps the ones before it.
  const GOODS = { lantern: 'It glows at night', fu: 'One lucky word', oranges: 'Round and juicy', dumplings: 'Like little gold bars', blossom: 'It has pink petals', firecrackers: 'Bang! Bang! Bang!', tray: 'Eight sweet treats', fish: 'It has fins' };
  const DAYS = [null,
    { n: 7, goods: 6, title: 'Open your stall', text: 'Customers show you what they want. Tap it on your stall to sell it.', pic: 'lantern' },
    { n: 8, goods: 6, title: 'Two things at once', text: 'Some customers now want two things. And remember: oranges are always given in twos, so tap them twice.', pic: 'oranges' },
    { n: 8, goods: 8, title: 'Riddles', text: 'Some customers will not say what they want. They give you a riddle. Read it, then tap the answer.', pic: 'fu' },
    { n: 9, goods: 8, title: 'Gifts to wrap', text: 'A customer with a red bow is buying a gift. Hand over the thing, then press the yellow button to wrap it.', pic: 'gift' },
    { n: 10, goods: 8, title: 'Watch out for Cat!', text: 'Cat was left out of the zodiac, and is in the mood for a prank. When Cat grabs something, tap Cat to get it back.', pic: 'cat' }
  ];
  const SOURCES = [['Asian Art Museum: Fruits and flowers of the New Year', 'https://education.asianart.org/wp-content/uploads/sites/6/2019/12/Fruits-Flowers-Brochure.pdf'], ['China Highlights: New Year decorations', 'https://www.chinahighlights.com/travelguide/festivals/new-year-decoration.htm'], ['History.com: Symbolic foods of Chinese New Year', 'https://www.history.com/news/symbolic-foods-of-chinese-new-year'], ['UBC Botanical Garden: Lucky plants', 'https://botanicalgarden.ubc.ca/?p=18696'], ['Cathay Pacific: The tray of togetherness', 'https://www.cathaypacific.com/cx/en_GB/inspiration/dining/chuen-hup-oft-overlooked-lunar-new-year-tradition.html'], ['Wikipedia: Chunlian (door poems)', 'https://en.wikipedia.org/wiki/Chunlian'], ['Wikipedia: Chinese New Year', 'https://en.wikipedia.org/wiki/Chinese_New_Year']];

  // ---- the saved home. n: which home this is (it goes up with "Start a new home"), v: how many times it has been saved. Between two copies the later one is kept whole.
  const whole = (v, lo, hi, d) => typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), MAX = 240;
  const isItem = t => typeof t === 'string' && (t !== 'couplets' && has(ITEMS, t) || t === 'coupA' || t === 'coupB' || /^cut-/.test(t) && known(t.slice(4)));
  const isSeen = k => /^(?:home|wide|eve|wrap|cat)$/.test(k) || /^new-/.test(k) && has(ITEMS, k.slice(4)), some = (L, ok, max) => Array.isArray(L) ? [...new Set(L)].filter(x => typeof x === 'string' && ok(x)).slice(0, max) : [];
  // Takes in only what makes sense, whatever it is given. {} is no home at all. strict (save links): something that is not a home is refused.
  function clean(o, strict) {
    const real = !!o && typeof o === 'object' && !Array.isArray(o); if (!real || !KINDS.includes(o.host) || !Array.isArray(o.items)) { if (strict) throw new Error('not a home'); return {}; }
    const ids = new Set(), items = []; for (const p of o.items.slice(0, MAX * 2)) {
      if (items.length >= MAX || !p || typeof p !== 'object' || !isItem(p.t) || !Number.isInteger(p.i) || p.i < 1 || p.i > 1e6 || ids.has(p.i)) continue; ids.add(p.i); const q = { i: p.i, t: p.t };
      if (p.out && Number.isFinite(p.x) && Number.isFinite(p.y)) { Object.assign(q, { out: 1, x: whole(p.x, -1000, 2000), y: whole(p.y, 100, 1045), n: whole(p.n, 0, 1e6, 0) }); if (p.f) q.f = 1; if (p.on) Object.assign(q, { on: p.on, dx: whole(p.dx, -200, 200, 0), dy: whole(p.dy, -330, 0, -110) }); } items.push(q); }
    const under = new Map(items.filter(p => p.out && /^(?:table|line)$/.test(p.t)).map(p => [p.i, p.t])); // food stands on a table, lanterns hang on a line
    for (const p of items) if (p.on && under.get(p.on) !== { top: 'table', hang: 'line' }[(ITEMS[p.t] || {}).zone]) { delete p.on; delete p.dx; delete p.dy; }
    const seen = {}, sent = {}; if (o.seen && typeof o.seen === 'object') for (const k of Object.keys(o.seen).slice(0, 200)) if (isSeen(k) && o.seen[k]) seen[k] = 1; if (o.sent && typeof o.sent === 'object') for (const k of Object.keys(o.sent).slice(0, 50)) if (known(k) && LUCK.some(l => l[0] === o.sent[k])) sent[k] = o.sent[k];
    const guest = a => KINDS.includes(a) && a !== o.host, day = whole(o.day, 1, 7, 1);
    return { host: o.host, n: whole(o.n, 1, 1e6, 1), v: whole(o.v, 0, 1e9, 0), calm: o.calm ? 1 : 0, day, phase: o.phase === 'home' || day === 6 ? 'home' : 'market', coins: whole(o.coins, 0, 9999, 0), items, uid: Math.max(whole(o.uid, 0, 2e6, 0), 1, ...items.map(p => Math.max(p.i, p.n || 0))), guests: some(o.guests, guest, 11), secrets: some(o.secrets, i => SECRETS.some(s => s.id === i), 6), seen, sent, cat: o.cat ? 1 : 0 };
  }
  // The home in as few letters as possible, for the save link: things in the order they were put down, and what stands on something names its place in that row.
  function pack(s) {
    if (!s || !s.host) return undefined; const L = s.items.slice().sort((a, b) => (a.n || 0) - (b.n || 0)), at = i => L.findIndex(p => p.i === i) + 1;
    return [1, s.host, s.n, s.v, s.calm, s.day, s.phase === 'home' ? 1 : 0, s.coins, s.guests.join('.'), s.secrets.join('.'), Object.keys(s.seen).join('.'), Object.keys(s.sent).map(k => k + ':' + s.sent[k]).join('.'), s.cat, L.map(p => p.out ? [p.t, p.x, p.y, p.f || 0, ...(p.on ? [at(p.on), p.dx, p.dy] : [])].join() : p.t).join(';')];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a[0] !== 1 || a.length !== 14 || [8, 9, 10, 11, 13].some(i => typeof a[i] !== 'string' || a[i].length > 2e4)) throw new Error('not a home'); const cut = s => s ? s.split('.') : [];
    return { host: a[1], n: a[2], v: a[3], calm: a[4], day: a[5], phase: a[6] ? 'home' : 'market', coins: a[7], guests: cut(a[8]), secrets: cut(a[9]), seen: Object.fromEntries(cut(a[10]).map(k => [k, 1])), sent: Object.fromEntries(cut(a[11]).map(x => x.split(':'))), cat: a[12],
      items: (a[13] ? a[13].split(';') : []).map((x, i) => { const [t, X, y, f, on, dx, dy] = x.split(','); return X === undefined ? { i: i + 1, t } : { i: i + 1, n: i + 1, t, out: 1, x: +X, y: +y, f: +f, on: +on || 0, dx: +dx, dy: +dy }; }) };
  }
  const newer = (a, b) => !b || !b.host ? a : !a || !a.host ? b : b.n !== a.n ? (b.n > a.n ? b : a) : b.v > a.v ? b : a;
  const came = s => s.guests.length + (s.cat ? 1 : 0), best = s => s && s.host ? came(s) + ' of 12 guests' : ''; // for the card on the Games page
  return { ANIMALS, KINDS, WHO, ITEMS, TABS, WISHES, SECRETS, LUCK, REPLY, GOODS, DAYS, SOURCES, MAX, near, came, best, clean, pack, unpack, newer };
})();
if (typeof module !== 'undefined') module.exports = DECOR;
