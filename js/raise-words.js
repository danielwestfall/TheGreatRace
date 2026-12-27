// Raise a zodiac animal: every word that belongs to a thing (foods, games, care, charms, finds, the special days), and where the customs come from.
// The pictures are in js/raise-art.js, the courtyard in js/raise-yard.js, breakfast, games and care in js/raise-play.js, and the days in js/raise.js.
const RAISE = (() => {
  const INK = '#2a1410';
  // The three things an animal can be good at. Breakfast gives one, the game gives another, and the pair decides tonight's charm.
  const KINDS = {
    strong: { name: 'Strong', col: '#e8323a', word: 'strong' },
    quick: { name: 'Quick', col: '#2b7de0', word: 'quick' },
    lucky: { name: 'Lucky', col: '#e09a10', word: 'lucky' }
  };
  const FOODS = {
    dumplings: { name: 'Dumplings', kind: 'strong', day: 1, wish: 'something shaped like an old gold ingot', why: 'Dumplings look like old Chinese gold ingots, so they stand for wealth.' },
    noodles: { name: 'Noodles', kind: 'quick', day: 1, wish: 'something very, very long', why: 'Long noodles stand for a long life.' },
    oranges: { name: 'Oranges', kind: 'lucky', day: 1, wish: 'something round, bright and juicy', why: 'The Chinese word for this orange sounds like “good luck”.' },
    niangao: { name: 'New Year cake', kind: 'strong', day: 4, wish: 'something sticky that helps me grow', why: 'Its name sounds like “year high”: a wish to grow taller every year.' },
    rolls: { name: 'Spring rolls', kind: 'quick', day: 4, wish: 'something crunchy, like little gold bars', why: 'Golden spring rolls look like little bars of gold.' },
    tangyuan: { name: 'Sweet rice balls', kind: 'lucky', day: 4, wish: 'something soft and round in a warm bowl', why: 'They are round, like a whole family sitting together.' }
  };
  const GAMES = {
    kick: { name: 'Feather kick', kind: 'quick', day: 1, how: 'Keep the shuttlecock up! Press <b>Kick</b> when the ring turns gold.', why: 'Jianzi is a very old Chinese game. You can use anything but your hands.' },
    hide: { name: 'Hide and seek', kind: 'lucky', day: 2, how: 'Watch the basket I jump into. Then find me!', why: '' },
    drum: { name: 'Drum song', kind: 'strong', day: 3, how: 'Listen to my song. Then play it back to me!', why: 'Drums, gongs and cymbals play for the lion dance.' }
  };
  // What each new size changes in the games: a new rule, not only more speed.
  const HARDER = {
    kick: ['', 'New! A friend kicks it back to you. Some kicks are high and slow, some are low and fast.', 'New! Now there are two shuttlecocks.'],
    hide: ['', 'New! There are four baskets now.', 'New! Two pairs swap at the same time.'],
    drum: ['', 'New! There are cymbals now, too.', 'New! The songs are longer.']
  };
  const CARE = {
    bath: { title: 'I’m all muddy!', how: 'Rub the mud off me.', btn: 'Scrub', done: 'So clean!' },
    burrs: { title: 'Ouch, I’m full of prickly burrs!', how: 'Tap each burr to pick it off.', btn: 'Pick one off', done: 'Much better!' },
    hug: { title: 'Bang! Those firecrackers are loud.', how: 'Press and hold me until I feel safe.', btn: 'Hold to hug', done: 'I feel safe with you.' }
  };
  // The six charms: one for every pair of kinds, and each one helps in one other game (js/luck.js). `gold` is the charm after a day with three hearts.
  const CHARMS = {
    lion: { pair: ['strong', 'strong'], name: 'Lion mask', a: 'a lion mask', to: 'lion', game: 'Lion dance', does: 'The lion plays the first five beats you miss.', gold: 'Golden: the first ten.', why: 'Lions are guardians that keep a house safe.' },
    coins: { pair: ['strong', 'quick'], name: 'Coins on a red string', a: 'coins on a red string', to: 'race', game: 'The Great Race', does: 'You get a flying start.', gold: 'Golden: a second push at the river, too.', why: 'Children are given coins at New Year to keep bad luck away.' },
    knot: { pair: ['strong', 'lucky'], name: 'Red knot', a: 'a red knot', to: 'badluck', game: 'Bad luck, be gone!', does: 'If you run out of hearts, you get up again once.', gold: 'Golden: it works twice.', why: 'It is tied from one cord, with no beginning and no end.' },
    bats: { pair: ['quick', 'quick'], name: 'Red bats', a: 'some red bats', to: 'run', game: 'The long run', does: 'If you trip when the Dragon can’t help, the bats lift you over.', gold: 'Golden: they catch you twice.', why: 'The word for bat sounds like the word for good luck.' },
    fish: { pair: ['quick', 'lucky'], name: 'Lucky fish', a: 'a lucky fish', to: 'packraft', game: 'Pack the raft', does: 'It holds the raft up, so the raft can lean 2 further before it tips.', gold: 'Golden: 4 further.', why: 'The word for fish sounds like “more than enough”.' },
    fu: { pair: ['lucky', 'lucky'], name: 'Upside-down fu', a: 'an upside-down fu', to: 'lanterns', game: 'Lantern drop', does: 'Once in a game, you can swap the lantern you are holding for the next one.', gold: 'Golden: you can swap twice.', why: 'Fu means good luck. “Upside down” sounds like “arrived”, so it says: good luck is here!' }
  };
  const charmFor = (a, b) => Object.keys(CHARMS).find(k => { const p = CHARMS[k].pair; return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); });
  // What the animal carries home. Each one stays in the yard. at: where it goes (x from the middle, h: hangs, w: on the wall, s: stands).
  const FINDS = {
    2: { t: 'lantern', name: 'a red lantern', at: [66, 'h'] }, 3: { t: 'narcissus', name: 'a pot of narcissus', at: [-66, 's'] }, 4: { t: 'fishlantern', name: 'a fish lantern', at: [152, 'h'] }, 5: { t: 'kumquat', name: 'a kumquat tree', at: [82, 's'] },
    6: { t: 'flowercut', name: 'a paper cutting', at: [-76, 'w'] }, 7: { t: 'drum', name: 'a big red drum', at: [-172, 's'] }, 8: { t: 'firecrackers', name: 'a string of firecrackers', at: [108, 'h'] }, 9: { t: 'willow', name: 'some silver willow', at: [186, 's'] }, 10: { t: 'picture', name: 'a New Year picture', at: [94, 'w'] }
  };
  const TRICKS = { rat: ['leap', 'Big leap'], ox: ['dash', 'Steady charge'], tiger: ['dash', 'Mighty pounce'], rabbit: ['leap', 'Moon leap'], dragon: ['fly', 'Take flight'], snake: ['spin', 'Curl and twirl'], horse: ['dash', 'Gallop'], goat: ['leap', 'Mountain hop'], monkey: ['spin', 'Somersault'], rooster: ['crow', 'Wake the sun'], dog: ['spin', 'Chase my tail'], pig: ['nap', 'Quick nap'] };
  const LOOKS = { bell: 'Bell', lantern: 'Lantern', blossom: 'Blossom', coin: 'Coin' };
  // Bedtime pages for the nights after an animal's own story is told.
  const LATE = ['The Cat had asked its friend the Rat to wake it up. The Rat never did. When the Cat opened its eyes, the race was over and all twelve places were taken.',
    'Everyone had to cross the great river. Some swam, some hopped, some rode on a friend, and three of them shared a raft.',
    'At the end of the race stood the Jade Emperor. He gave each of the twelve animals a year of its own.',
    'Tomorrow is a big day. Sleep well, little one.'];
  const SOURCES = [
    ['The nine nines winter chart (Sixth Tone)', 'https://www.sixthtone.com/news/1014390'], ['What New Year foods stand for (History)', 'https://www.history.com/articles/symbolic-foods-of-chinese-new-year'], ['Jianzi, the feather game (Wikipedia)', 'https://en.wikipedia.org/wiki/Jianzi'], ['Hidden meanings of Chinese charms (Primaltrek)', 'https://www.primaltrek.com/impliedmeaning.html']
  ];
  return { INK, KINDS, FOODS, GAMES, HARDER, CARE, CHARMS, charmFor, FINDS, TRICKS, LOOKS, LATE, SOURCES };
})();
