// "Pick your animal and play", on the page of each telling (the buttons are made by tools/build-pages.js).
// Choosing an animal shows three games that can be played as that animal, drawn at random. Each card starts its game at once:
//   #g-<game>!as=<animal>            a New Year game (js/minigames.js passes the animal on to the game)
//   #play!tell=<telling>&as=..&go=.. a quick race (askedGo in js/site.js)
// Only games that really start as the chosen animal are listed here. tests/watch.js opens every card for every animal.
const PLAYAS = (() => {
  const TWELVE = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
  // who: the animals that can play it. cast: the telling must have all of these, for the games that play a moment of the story.
  const GAMES = [
    { id: 'yut', name: 'Yunnori', text: 'Throw the sticks and race home', who: TWELVE },
    { id: 'decorate', name: 'Ready for New Year', text: 'Run a market and decorate your home', who: TWELVE },
    { id: 'raise', name: 'Raise a zodiac animal', text: 'Look after a baby animal', who: TWELVE },
    { id: 'papercut', name: 'Paper-cut windows', text: 'Light up your own window', who: TWELVE },
    { id: 'run', name: 'The long run', text: 'One button. How far can you get?', who: ['rabbit', 'goat', 'monkey', 'rooster', 'dog', 'pig', 'rat', 'ox', 'tiger', 'dragon', 'snake', 'horse'] },
    { id: 'badluck', name: 'Bad luck, be gone!', text: 'Chase bad luck away', who: ['tiger', 'rabbit', 'rooster', 'goat', 'monkey', 'dog', 'pig', 'rat', 'ox', 'dragon', 'snake', 'horse'] },
    { id: 'river', name: 'The river crossing', text: 'Cross the river together', who: ['rat', 'ox'], cast: ['rat', 'ox'] },
    { id: 'stones', name: 'Stepping stones', text: 'Hop across the river', who: ['rabbit'], cast: ['rabbit'] },
    { id: 'rain', name: 'Make the rain', text: 'Bring rain to the dry fields', who: ['dragon'], cast: ['dragon'] },
    { id: 'raft', name: 'The raft', text: 'Steer the raft with your friends', who: ['goat', 'monkey', 'rooster'], cast: ['goat', 'monkey', 'rooster'] },
    { id: 'swim', name: 'The Cat’s swim', text: 'Swim across the river', who: ['vcat'], cast: ['vcat'] }
  ];
  // Races are for every animal. ready: only where the telling has a race of its own.
  const RACES = [
    { go: 'surprise', name: 'Surprise race', text: 'Every race is different', pic: 'assets/games/race.webp' },
    { go: 'mix', name: 'Mixed stages', text: 'Places from many tellings', pic: 'tellings/img/mn-mn-altai.webp' },
    { go: 'time', name: 'Cities through time', text: 'Run through China’s old cities', pic: 'tellings/img/cn-wall.webp' },
    { go: 'relay', name: 'Relay race', text: 'Three animals, one team', pic: 'assets/games/relay.webp', ready: true },
    { go: 'trial', name: 'Time trial', text: 'One stage against the clock', pic: 'assets/games/trials.webp', ready: true }
  ];
  const CITIES = [['sg-old', 'Old Singapore'], ['sg-new', 'Singapore today'], ['my-penang', 'George Town'], ['my-kl', 'Kuala Lumpur'], ['hong-kong', 'Hong Kong'], ['taipei', 'Taipei'], ['id-selat', 'Selatpanjang'], ['id-singkawang', 'Singkawang'], ['id-semarang', 'Semarang'], ['ph-binondo', 'Binondo'], ['kh-phnompenh', 'Phnom Penh']]
    .map(([id, name]) => ({ go: 'lv:' + id, city: true, name, text: 'Race through the city', pic: 'tellings/img/city-' + id + '.webp' }));
  const base = id => id === 'sheep' ? 'goat' : id; // the New Year games have one animal for 羊, drawn as a goat or a sheep
  const shuffle = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Every game for one animal of a telling. sprites: the telling's animals. saved: a home or a pet from an earlier visit, which those two games go on with.
  function list(animal, { sprites, ready, saved = {} }) {
    const has = sprites.map(base), me = base(animal);
    const C = typeof CLASSLINK === 'undefined' ? { has: () => true, races: true } : CLASSLINK; // a teacher's class link
    return [...GAMES.filter(g => C.has(g.id) && g.who.includes(me) && (g.cast || []).every(a => has.includes(a)) && !(g.id === 'decorate' && saved.home && saved.home !== me) && !(g.id === 'raise' && saved.pet)).map(g => ({ ...g, pic: 'assets/games/' + g.id + '.webp' })),
      ...(C.races ? [...RACES.filter(r => ready || !r.ready), ...CITIES] : [])];
  }
  const link = (g, animal, tell) => g.go ? '#play!tell=' + tell + '&as=' + animal + '&go=' + g.go : '#g-' + g.id + '!as=' + animal;
  // Three of them: a New Year game first when there is one, at most one city, and what has not been shown for the longest time. shown: the names so far, in order.
  function draw(all, shown = []) {
    const fresh = shuffle(all).sort((a, b) => shown.lastIndexOf(a.name) - shown.lastIndexOf(b.name)), out = [fresh.find(g => g.id && !shown.slice(-3).includes(g.name)) || fresh[0]];
    for (const g of fresh) if (out.length < 3 && !out.includes(g) && !(g.city && out.some(o => o.city))) out.push(g);
    return shuffle(out);
  }
  function saved() { // read only: the game itself checks and cleans what it keeps (js/keep.js)
    const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
    return { home: read('gr-home').host, pet: !!(read('gr-mini').pet || {}).now };
  }

  function start(box) {
    const radios = [...box.querySelectorAll('[role=radio]')], out = box.querySelector('.pa-games'), home = document.documentElement.dataset.home, tell = document.documentElement.dataset.telling;
    const opts = { sprites: radios.map(b => b.dataset.k), ready: box.dataset.ready === '1' }; let me = null, last = [];
    function deal(focus) {
      const all = list(me.dataset.k, { ...opts, saved: saved() }); if (!all.length) { out.innerHTML = '<p>None of your class games can be played as this animal. Try another one.</p>'; box.querySelector('.sr').textContent = out.textContent; return; }
      const three = draw(all, last), name = me.dataset.n; last.push(...three.map(g => g.name));
      out.innerHTML = '<h3></h3><div class="minis">' + three.map(g => '<a class="mini" href="' + home + link(g, me.dataset.k, tell) + '"><img class="mg-art" src="' + home + g.pic + '" width="800" height="500" alt=""><b>' + g.name + '</b><span class="pa-text">' + g.text + '</span><span class="pa-go">Play now</span></a>').join('') + '</div><p><button class="btn ghost pa-more" type="button">Show me other games</button></p>';
      out.querySelector('h3').textContent = box.querySelector('.sr').textContent = 'Play as the ' + name; out.querySelector('.pa-more').onclick = () => deal(true);
      if (focus) out.querySelector('.pa-more').focus({ preventScroll: true });
    }
    function pick(b) { if (b !== me) last = []; me = b; radios.forEach(r => { r.setAttribute('aria-checked', r === b); r.tabIndex = r === b ? 0 : -1; }); deal(); }
    radios.forEach((b, i) => { b.onclick = () => { pick(b); out.scrollIntoView({ block: 'nearest', behavior: A11Y.calm() ? 'auto' : 'smooth' }); };
      b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = radios[(i + d + radios.length) % radios.length]; pick(n); n.focus(); }; });
    box.hidden = !radios.some(b => list(b.dataset.k, opts).length);
  }
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { const box = document.querySelector('#play-as'); if (box) start(box); });
  return { list, draw, link, GAMES, RACES, CITIES };
})();
