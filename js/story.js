// Story mode: watch the whole legend as an animated storybook, one scene at a time,
// with the narrator reading each page. Edit the words and staging in SCENES below.
//
// Each scene: bg = which backdrop, ch = chapter title, text = what is read (use {N} for Goat/Sheep/Ram),
// cam = [start, end] pan of the backdrop, gate = where the Jade Emperor's gate stands (0 to 1 across the screen),
// cast = animals. Each cast member has keyframes k: [[time 0..1, x 0..1 across the screen], ...]
// and optional: y ('swim', 'raft', 'air', 'hop', 'leap'), ride (host id, until a time), hoof (host id, until), sleep, say [time, words], flip, n (a number to show).
const STORYMODE = (() => {
  const GY = SCENE.GY, WS = GY + 22, SWIM = WS + 12;
  const LINE = (ids, x0, dx) => ids.map((id, i) => ({ id, k: [[0, x0 + i * dx]] }));
  const SCENES = [
    { bg: 'palace', ch: 'The Jade Emperor\u2019s race', gate: .6, cam: [0, 40],
      text: 'Long, long ago, the Jade Emperor, ruler of heaven, wanted a way to measure the years. So he announced a great race.' },
    { bg: 'palace', ch: 'The Jade Emperor\u2019s race', gate: .78, cam: [40, 90],
      text: 'Every animal was invited. The first twelve to cross the great river and reach his palace would each have a year named after them.',
      cast: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'].map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, -.2 - i * .06], [.75, .04 + i * .052]] })) },
    { bg: 'terraces', ch: 'The Cat and the Rat', cam: [0, 20],
      text: 'The Cat and the Rat were good friends. Neither of them could swim very well. The night before the race, the Cat asked the Rat to wake it up in the morning.',
      cast: [{ id: 'cat', sleep: 1, k: [[0, .56]], say: [.15, 'Wake me up?'] }, { id: 'rat', k: [[0, .38]], say: [.55, 'Of course!'] }] },
    { bg: 'terraces', ch: 'The Cat and the Rat', cam: [20, 60],
      text: 'But on the morning of the race, the Rat was so excited that it crept away on tiptoe, and let the Cat sleep.',
      cast: [{ id: 'cat', sleep: 1, k: [[0, .3]] }, { id: 'rat', k: [[0, .4], [.25, .4], [1, 1.1]], say: [.1, 'Shh...'] }] },
    { bg: 'terraces', ch: 'The race begins', cam: [0, 520],
      text: 'The race began! Off went the animals, through the rice terraces of Yunnan, as fast as their legs could carry them.',
      cast: ['horse', 'tiger', 'ox', 'dog', 'rabbit', 'goat', 'monkey', 'rooster', 'pig', 'snake', 'dragon'].map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, -.15 - i * .05], [1, .95 - i * .075 + (id === 'horse' ? .02 : 0)]] }))
        .concat([{ id: 'rat', ride: 'ox', k: [] }]) },
    { bg: 'terraces', ch: 'The kind Dragon', cam: [500, 560],
      text: 'The Dragon could have flown straight to the palace. But far below, it saw that the farmers\u2019 rice fields were dry and cracked. So it stopped to make rain.',
      fx: [{ rain: .55, t: [.25, 1] }],
      cast: [{ id: 'dragon', y: 'air', k: [[0, .2], [.25, .55]], say: [.3, 'Rain for the farmers!'] }, { id: 'pig', k: [[.4, -.1], [1, .4]] }] },
    { bg: 'bamboo', ch: 'The hungry Pig', cam: [0, 40],
      text: 'In the misty bamboo forests of Sichuan, the Pig smelled something delicious. Dumplings! It stopped for a snack, and then another, and then another.',
      fx: [{ basket: .6 }],
      cast: [{ id: 'pig', k: [[0, .05], [.35, .52]], say: [.4, 'Yum, dumplings!'] }] },
    { bg: 'river', ch: 'The great river', cam: [0, 120],
      text: 'At the great river, the clever little Rat asked the kind Ox for a ride. The Ox was a strong swimmer, so it let the Rat hop onto its back.',
      cast: [{ id: 'ox', y: 'swim', k: [[0, .05], [1, .85]], say: [.08, 'Hop on!'] }, { id: 'rat', ride: 'ox', k: [], say: [.4, 'Thank you, Ox!'] }] },
    { bg: 'river', ch: 'The great river', cam: [120, 200],
      text: 'The Tiger was strong too. But the current was stronger, and it kept pushing the Tiger back downstream. The Tiger swam on with all its might.',
      fx: [{ swirl: .55 }],
      cast: [{ id: 'tiger', y: 'swim', wob: .06, k: [[0, .15], [1, .62]], say: [.35, 'This current is strong!'] }] },
    { bg: 'river', ch: 'The great river', cam: [200, 260], stones: [.12, .26, .4],
      text: 'The Rabbit could not swim at all. It hopped from stone to stone, then clung to a floating log. A kind puff of breath from the Dragon blew the log safely to the shore.',
      fx: [{ gust: .52, t: [.55, 1] }],
      cast: [{ id: 'rabbit', y: 'hop', till: .5, k: [[0, .02], [.5, .42]] }, { id: 'rabbit', y: 'log', k: [[.5, .5], [1, .92]], from: .5 }, { id: 'dragon', y: 'air', k: [[.3, -.15], [.55, .3]], say: [.6, 'Whoosh!'] }] },
    { bg: 'river', ch: 'Friends on a raft', cam: [260, 360],
      text: 'The {N}, the Monkey and the Rooster found a raft. The Rooster steered, the Monkey cleared away the weeds, and together they floated across.',
      cast: [{ id: 'rooster', y: 'raft', k: [[0, .0], [1, .72]] }, { id: 'goat', y: 'raft', k: [[0, .07], [1, .79]] }, { id: 'monkey', y: 'raft', k: [[0, .14], [1, .86]], say: [.4, 'Clearing the weeds!'] }] },
    { bg: 'river', ch: 'The playful Dog', cam: [360, 380],
      text: 'The Dog was the best swimmer of all. But the water was so cool and sparkling that it stopped to splash and play.',
      fx: [{ splash: .5 }],
      cast: [{ id: 'dog', y: 'swim', wob: .04, k: [[0, .45], [1, .52]], say: [.3, 'Splash! So fun!'] }] },
    { bg: 'peaks', ch: 'The sneaky Snake', cam: [0, 420],
      text: 'Over the misty peaks of Huangshan galloped the Horse, far ahead of the others. It had no idea that the sneaky Snake was coiled around its hoof.',
      cast: [{ id: 'horse', k: [[0, .05], [1, .8]], say: [.25, 'Nobody is faster!'] }, { id: 'snake', hoof: 'horse', k: [], say: [.6, 'Shh...'] }] },
    { bg: 'wall', ch: 'Over the Great Wall', cam: [0, 480],
      text: 'Across the snowy Great Wall raced the animals, closer and closer to the Jade Emperor\u2019s palace.',
      fx: [{ snow: 1 }],
      cast: [{ id: 'tiger', k: [[0, -.05], [1, .85]] }, { id: 'rabbit', y: 'hop', k: [[0, -.15], [1, .72]] }, { id: 'dragon', y: 'air', k: [[0, -.3], [1, .6]] }, { id: 'goat', k: [[0, -.45], [1, .45]] }, { id: 'dog', k: [[0, -.6], [1, .3]] }] },
    { bg: 'palace', ch: 'The finish', gate: .8, cam: [0, 60],
      text: 'The Ox was about to win. But just before the gate, the Rat leapt off the Ox\u2019s head and landed first! The Ox came second, and the brave Tiger came third.',
      cast: [{ id: 'ox', k: [[0, .05], [.6, .6], [1, .7]] }, { id: 'rat', ride: 'ox', until: .55, y: 'leap', k: [[.55, .56], [.78, .86]], say: [.6, 'Wheee! First!'], n: [.8, 1] },
        { id: 'tiger', k: [[.5, -.15], [1, .5]] }] },
    { bg: 'palace', ch: 'The finish', gate: .8, cam: [60, 120],
      text: 'The Rabbit hopped in fourth and the Dragon flew in fifth. Then, just before the gate, the Snake shot out from the Horse\u2019s hoof. Eek! The Snake came sixth, and the startled Horse came seventh.',
      cast: [{ id: 'rabbit', y: 'hop', k: [[0, .3], [.3, .72]] }, { id: 'dragon', y: 'air', k: [[0, -.1], [.4, .62]] }, { id: 'horse', k: [[.3, -.1], [.75, .5], [1, .52]], say: [.78, 'Eek! A snake!'] },
        { id: 'snake', hoof: 'horse', until: .72, k: [[.72, .52], [1, .7]], say: [.8, 'Surprise!'] }] },
    { bg: 'palace', ch: 'The finish', gate: .8, cam: [120, 180],
      text: 'Next came the {N}, the Monkey and the Rooster from their raft, then the Dog, still dripping wet. Last of all, full of dumplings and very sleepy, came the Pig.',
      cast: [{ id: 'goat', k: [[0, .1], [.35, .7]] }, { id: 'monkey', k: [[0, .02], [.35, .62]] }, { id: 'rooster', k: [[0, -.06], [.35, .54]] }, { id: 'dog', k: [[.3, -.1], [.6, .42]] }, { id: 'pig', k: [[.55, -.15], [1, .28]], say: [.8, 'Zzz... made it!'] }] },
    { bg: 'palace', ch: 'The twelve animals', gate: .5, cam: [180, 180], recap: 1,
      text: 'And so the Jade Emperor named the years after them, in the order they arrived: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, {N}, Monkey, Rooster, Dog and Pig. Every twelve years, the cycle begins again.',
      cast: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'].map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'palace', ch: 'And the Cat?', gate: .82, cam: [180, 240],
      text: 'And the Cat? It woke up far too late. By the time it reached the palace, the race was over and all twelve places were taken. And that, the story says, is why cats have chased rats ever since.',
      cast: [{ id: 'rat', k: [[0, .62], [.55, .62], [1, 1.2]], say: [.5, 'Eek!'] }, { id: 'cat', k: [[0, -.15], [.5, .42], [1, 1.02]], say: [.4, 'You didn\u2019t wake me!'] }] }
  ];

  // The Vietnamese telling: Ngọc Hoàng's race, with the Water Buffalo and the swimming Cat.
  const VN12 = ['rat', 'buffalo', 'tiger', 'vcat', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
  const SCENES_VN = [
    { bg: 'vnHue', ch: 'Ngọc Hoàng\u2019s race', gate: .6, cam: [0, 40], gateLabel: 'Thiên Cung',
      text: 'Long, long ago, Ngọc Hoàng, the Jade Emperor, ruler of heaven, wanted a way to count the years. So he announced a great race.' },
    { bg: 'vnHue', ch: 'Ngọc Hoàng\u2019s race', gate: .78, cam: [40, 90], gateLabel: 'Thiên Cung',
      text: 'Every animal was invited. The first twelve to cross the great river and reach his palace would each have a year named after them.',
      cast: VN12.map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, -.2 - i * .06], [.75, .04 + i * .052]] })) },
    { bg: 'vnTerraces', ch: 'The race begins', cam: [0, 520],
      text: 'The race began! Off went the animals, down through the rice terraces of Sa Pa, as fast as their legs could carry them.',
      cast: ['horse', 'tiger', 'buffalo', 'vcat', 'dog', 'goat', 'monkey', 'rooster', 'pig', 'snake', 'dragon'].map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, -.15 - i * .05], [1, .95 - i * .075]] })).concat([{ id: 'rat', ride: 'buffalo', k: [] }]) },
    { bg: 'vnTerraces', ch: 'The kind Dragon', cam: [500, 560],
      text: 'The Dragon could have flown straight to the palace. But below, it saw that the people\u2019s fields were dry. So it stopped to bring them rain.',
      fx: [{ rain: .55, t: [.25, 1] }], cast: [{ id: 'dragon', y: 'air', k: [[0, .2], [.25, .55]], say: [.3, 'Rain for the fields!'] }, { id: 'pig', k: [[.4, -.1], [1, .4]] }] },
    { bg: 'vnVillage', ch: 'The hungry Pig', cam: [0, 40],
      text: 'In a village of the Red River Delta, past the bamboo hedges and lotus ponds, the Pig smelled something delicious. It stopped for a snack.',
      fx: [{ basket: .6 }], cast: [{ id: 'pig', k: [[0, .05], [.35, .52]], say: [.4, 'Something smells good!'] }] },
    { bg: 'vnRiver', ch: 'The great river', cam: [0, 120],
      text: 'At the great river, the clever little Rat asked the kind Water Buffalo for a ride. The Buffalo was a fine swimmer, so it let the Rat climb onto its back.',
      cast: [{ id: 'buffalo', y: 'swim', k: [[0, .05], [1, .85]], say: [.08, 'Hop on!'] }, { id: 'rat', ride: 'buffalo', k: [], say: [.4, 'Thank you, Buffalo!'] }] },
    { bg: 'vnRiver', ch: 'The great river', cam: [120, 200],
      text: 'The Tiger was strong, but the current kept pushing it back downstream. It swam on with all its might.',
      fx: [{ swirl: .55 }], cast: [{ id: 'tiger', y: 'swim', wob: .06, k: [[0, .15], [1, .62]], say: [.35, 'This current is strong!'] }] },
    { bg: 'vnRiver', ch: 'The brave Cat', cam: [200, 300],
      text: 'Most cats hate the water, but not this one! The Cat dived in and swam bravely across the great river.',
      fx: [{ splash: .3 }], cast: [{ id: 'vcat', y: 'swim', k: [[0, .1], [1, .82]], say: [.3, 'I can swim!'] }] },
    { bg: 'vnRiver', ch: 'Friends on a raft', cam: [300, 400],
      text: 'The {N}, the Monkey and the Rooster found a raft. The Rooster steered, the Monkey cleared away the weeds, and together they floated across.',
      cast: [{ id: 'rooster', y: 'raft', k: [[0, .0], [1, .72]] }, { id: 'goat', y: 'raft', k: [[0, .07], [1, .79]] }, { id: 'monkey', y: 'raft', k: [[0, .14], [1, .86]], say: [.4, 'Clearing the weeds!'] }] },
    { bg: 'vnRiver', ch: 'The playful Dog', cam: [400, 420],
      text: 'The Dog loved the water so much that it stopped to splash and play.',
      fx: [{ splash: .5 }], cast: [{ id: 'dog', y: 'swim', wob: .04, k: [[0, .45], [1, .52]], say: [.3, 'Splash! So fun!'] }] },
    { bg: 'vnHaGiang', ch: 'The sneaky Snake', cam: [0, 420],
      text: 'Along the twisting mountain roads of Hà Giang galloped the Horse. It had no idea that the sneaky Snake was coiled around its hoof.',
      cast: [{ id: 'horse', k: [[0, .05], [1, .8]], say: [.25, 'Nobody is faster!'] }, { id: 'snake', hoof: 'horse', k: [], say: [.6, 'Shh...'] }] },
    { bg: 'vnHoiAn', ch: 'Through the lantern town', cam: [0, 480],
      text: 'Through Hội An raced the animals, past yellow walls and glowing silk lanterns, closer and closer to the palace.',
      cast: [{ id: 'tiger', k: [[0, -.05], [1, .85]] }, { id: 'vcat', k: [[0, -.15], [1, .72]] }, { id: 'dragon', y: 'air', k: [[0, -.3], [1, .6]] }, { id: 'goat', k: [[0, -.45], [1, .45]] }, { id: 'dog', k: [[0, -.6], [1, .3]] }] },
    { bg: 'vnHue', ch: 'The finish', gate: .8, cam: [0, 60], gateLabel: 'Thiên Cung',
      text: 'The Water Buffalo was about to win. But just before the gate, the Rat leapt off its head and landed first! The Buffalo came second, and the Tiger third.',
      cast: [{ id: 'buffalo', k: [[0, .05], [.6, .6], [1, .7]] }, { id: 'rat', ride: 'buffalo', until: .55, y: 'leap', k: [[.55, .56], [.78, .86]], say: [.6, 'Wheee! First!'], n: [.8, 1] }, { id: 'tiger', k: [[.5, -.15], [1, .5]] }] },
    { bg: 'vnHue', ch: 'The finish', gate: .8, cam: [60, 120], gateLabel: 'Thiên Cung',
      text: 'Then the Cat padded in fourth, still dripping from its swim, and the Dragon flew in fifth. Just before the gate, the Snake shot out from the Horse\u2019s hoof! The Snake came sixth, and the startled Horse seventh.',
      cast: [{ id: 'vcat', k: [[0, .3], [.3, .72]], say: [.1, 'I made it!'] }, { id: 'dragon', y: 'air', k: [[0, -.1], [.4, .62]] }, { id: 'horse', k: [[.3, -.1], [.75, .5], [1, .52]], say: [.78, 'Eek! A snake!'] }, { id: 'snake', hoof: 'horse', until: .72, k: [[.72, .52], [1, .7]], say: [.8, 'Surprise!'] }] },
    { bg: 'vnHue', ch: 'The finish', gate: .8, cam: [120, 180], gateLabel: 'Thiên Cung',
      text: 'Next came the {N}, the Monkey and the Rooster from their raft, then the soaking wet Dog. Last of all, full and sleepy, came the Pig.',
      cast: [{ id: 'goat', k: [[0, .1], [.35, .7]] }, { id: 'monkey', k: [[0, .02], [.35, .62]] }, { id: 'rooster', k: [[0, -.06], [.35, .54]] }, { id: 'dog', k: [[.3, -.1], [.6, .42]] }, { id: 'pig', k: [[.55, -.15], [1, .28]], say: [.8, 'Made it!'] }] },
    { bg: 'vnHue', ch: 'The twelve animals', gate: .5, cam: [180, 180], recap: 1, gateLabel: 'Thiên Cung',
      text: 'And so Ngọc Hoàng named the years after them, in the order they arrived: Rat, Water Buffalo, Tiger, Cat, Dragon, Snake, Horse, {N}, Monkey, Rooster, Dog and Pig.',
      cast: VN12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'vnTerraces', ch: 'The Year of the Cat', cam: [0, 60],
      text: 'That is why, in Vietnam, there is a Year of the Cat instead of a Year of the Rabbit. Cats are seen as lucky, and every twelve years, at Tết, Vietnam welcomes the Cat.',
      cast: [{ id: 'vcat', k: [[0, .3], [1, .55]], say: [.4, 'Chúc mừng năm mới!'] }] }
  ];
  // The Japanese telling: a god's New Year greeting. The god is never drawn; his hall stands in the clouds.
  const JP12 = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'boar'];
  const SCENES_JP = [
    { bg: 'jpHall', ch: 'The god\u2019s letter', gate: .6, shrine: 1, cam: [0, 40],
      text: 'Long ago, on the last day of the year, a god wrote a letter to all the animals. "The first twelve to greet me on the morning of New Year\u2019s Day will each be king of the animals for one year, in turn."' },
    { bg: 'jpFuji', ch: 'The god\u2019s letter', cam: [0, 60],
      text: 'All the animals read the letter, and they were very excited. Each one wanted to be first.',
      cast: JP12.map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, .05 + i * .08]], say: i === 2 ? [.3, 'I will be first!'] : i === 4 ? [.55, 'No, I will!'] : undefined })) },
    { bg: 'jpFuji', ch: 'The Cat and the Rat', cam: [60, 80],
      text: 'Only the Cat had not read the letter, so it asked its friend the Rat which day the greeting was. The Rat told a fib: "It\u2019s January 2."',
      cast: [{ id: 'cat', k: [[0, .58]], say: [.1, 'Which day is it?'] }, { id: 'rat', k: [[0, .4]], say: [.45, 'January 2!'] }] },
    { bg: 'jpFuji', ch: 'Setting out at midnight', cam: [80, 380],
      text: 'The Ox knew it was slow, so it set out at midnight. The clever Rat quietly climbed onto its back, and the Ox never noticed.',
      cast: [{ id: 'ox', k: [[0, .05], [1, .75]] }, { id: 'rat', ride: 'ox', k: [], say: [.4, 'Shh...'] }] },
    { bg: 'jpBamboo', ch: 'Setting out at midnight', cam: [0, 300],
      text: 'All night long the Ox walked on, through the creaking bamboo groves of Arashiyama, with the Rat riding secretly on its back.',
      cast: [{ id: 'ox', k: [[0, .1], [1, .8]] }, { id: 'rat', ride: 'ox', k: [], say: [.6, 'Zzz...'] }] },
    { bg: 'jpRiver', ch: 'The others set off', cam: [0, 420],
      text: 'At dawn the other animals hurried after them: the Tiger, the Rabbit, the Dragon, the Snake and the Horse, past the Katsura River and the long Togetsukyō bridge.',
      cast: [{ id: 'tiger', k: [[0, -.1], [1, .85]] }, { id: 'rabbit', y: 'hop', k: [[0, -.25], [1, .72]] }, { id: 'dragon', y: 'air', k: [[0, -.4], [1, .6]] }, { id: 'horse', k: [[0, -.55], [1, .48]] }, { id: 'snake', k: [[0, -.7], [1, .34]] }] },
    { bg: 'jpAlps', ch: 'The Monkey and the Dog', cam: [0, 360],
      text: 'The Monkey and the Dog quarrelled the whole way, so the Rooster walked between them to keep the peace. In Japan, people who never get along are still said to be "like the dog and the monkey."',
      cast: [{ id: 'monkey', k: [[0, .05], [1, .7]], say: [.15, 'Hmph!'] }, { id: 'rooster', k: [[0, .13], [1, .78]], say: [.5, 'Now, now, you two!'] }, { id: 'dog', k: [[0, .21], [1, .86]], say: [.3, 'Grr!'] }] },
    { bg: 'jpShirakawa', ch: 'The Wild Boar', cam: [0, 520],
      text: 'Through the snowy village of Shirakawa-gō charged the Wild Boar, straight ahead without stopping, as wild boars do. Behind it walked the gentle Sheep.',
      cast: [{ id: 'boar', k: [[0, -.1], [1, 1.0]], say: [.3, 'Straight ahead!'] }, { id: 'sheep', k: [[0, -.3], [1, .55]] }] },
    { bg: 'jpHall', ch: 'New Year\u2019s morning', gate: .8, shrine: 1, cam: [0, 60],
      text: 'As the sun rose on New Year\u2019s Day, the Ox reached the god\u2019s gate first. But the Rat jumped down from its back and greeted the god before it! The Rat was first, and the Ox second.',
      cast: [{ id: 'ox', k: [[0, .05], [.6, .6], [1, .7]] }, { id: 'rat', ride: 'ox', until: .55, y: 'leap', k: [[.55, .56], [.78, .86]], say: [.6, 'Happy New Year!'], n: [.8, 1] }] },
    { bg: 'jpHall', ch: 'New Year\u2019s morning', gate: .8, shrine: 1, cam: [60, 120],
      text: 'Then came the Tiger, the Rabbit, the Dragon, the Snake, the Horse and the Sheep.',
      cast: [{ id: 'tiger', k: [[0, .2], [.3, .72]] }, { id: 'rabbit', y: 'hop', k: [[0, .05], [.4, .64]] }, { id: 'dragon', y: 'air', k: [[.1, -.1], [.5, .56]] }, { id: 'snake', k: [[.2, -.1], [.6, .47]] }, { id: 'horse', k: [[.3, -.1], [.7, .38]] }, { id: 'sheep', k: [[.4, -.1], [.85, .28]] }] },
    { bg: 'jpHall', ch: 'New Year\u2019s morning', gate: .8, shrine: 1, cam: [120, 180],
      text: 'After them came the Monkey, the Rooster and the Dog, still quarrelling, and last of all the Wild Boar, charging in at full speed.',
      cast: [{ id: 'monkey', k: [[0, .05], [.4, .68]] }, { id: 'rooster', k: [[0, -.03], [.4, .6]] }, { id: 'dog', k: [[0, -.11], [.4, .52]], say: [.3, 'Grr!'] }, { id: 'boar', k: [[.4, -.15], [1, .4]], say: [.7, 'Made it!'] }] },
    { bg: 'jpHall', ch: 'The twelve animals', gate: .5, shrine: 1, cam: [180, 180], recap: 1,
      text: 'So the god made them kings of the animals in turn, in the order they arrived: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Sheep, Monkey, Rooster, Dog and Wild Boar.',
      cast: JP12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'jpHall', ch: 'And the Cat?', gate: .82, shrine: 1, cam: [180, 240],
      text: 'The next morning, January 2, the Cat arrived, ready to greet the god. But it was a day too late. The Cat was furious with the Rat for fibbing, and that is why, the story says, cats have chased rats ever since.',
      cast: [{ id: 'rat', k: [[0, .62], [.55, .62], [1, 1.2]], say: [.5, 'Eek!'] }, { id: 'cat', k: [[0, -.15], [.5, .42], [1, 1.02]], say: [.35, 'You fibbed!'] }] }
  ];
  // The Korean telling follows the Chinese race in Korean places, with the Sheep and Okhwang Sangje.
  // The Rat-and-Cat pages are left out, as the sources do not give them for Korea.
  const KO_BG = { palace: 'koPalace', terraces: 'koJeju', bamboo: 'koBamboo', river: 'koHan', peaks: 'koSeorak', wall: 'koHanok' };
  const KO_TXT = [[/the Jade Emperor, ruler of heaven/g, 'Okhwang Sangje, the Jade Emperor, ruler of heaven'], [/through the rice terraces of Yunnan/g, 'between the black stone walls of Jeju'],
    [/In the misty bamboo forests of Sichuan/g, 'In the bamboo groves of Damyang'], [/Dumplings!/g, 'Mandu dumplings!'], [/Over the misty peaks of Huangshan/g, 'Over the granite peaks of Seoraksan'],
    [/Across the snowy Great Wall raced the animals/g, 'Through a hanok village raced the animals'], [/the Jade Emperor(?!, ruler)/g, 'Okhwang Sangje'], [/The Jade Emperor/g, 'Okhwang Sangje'], [/\{N\}/g, 'Sheep']];
  const SCENES_KO = SCENES.filter((sc, i) => ![2, 3, SCENES.length - 1].includes(i)).map(sc => Object.assign({}, sc, {
    bg: KO_BG[sc.bg] || sc.bg, gateLabel: sc.gate != null ? '\u5929\u5bae' : undefined, gateStyle: 'ko', fx: (sc.fx || []).filter(f => !f.snow),
    ch: sc.ch.replace('The Jade Emperor\u2019s race', 'Okhwang Sangje\u2019s race').replace('Over the Great Wall', 'Through the hanok village'),
    text: KO_TXT.reduce((t, [a, b]) => t.replace(a, b), sc.text),
    cast: sc.cast && sc.cast.map(m => Object.assign({}, m, { id: m.id === 'goat' ? 'sheep' : m.id }))
  }));
  // The Thai telling follows the Chinese race in Thai places, with the Naga and Ngek Sian Hongte.
  // The Rat-and-Cat pages are left out, as Thai retellings do not always include them.
  const TH_BG = { palace: 'thHall', terraces: 'thPlains', bamboo: 'thTeak', river: 'thRiver', peaks: 'thDoi', wall: 'thSukhothai' };
  const SCENES_TH = SCENES.filter((sc, i) => ![2, 3, SCENES.length - 1].includes(i)).map(sc => Object.assign({}, sc, {
    bg: TH_BG[sc.bg] || sc.bg, gateLabel: sc.gate != null ? '\u0e27\u0e34\u0e21\u0e32\u0e19' : undefined, gateStyle: 'th', fx: (sc.fx || []).filter(f => !f.snow),
    ch: thx(sc.ch).replace('Over the Great Wall', 'Through Sukhothai').replace('Ngek Sian Hongte\u2019s race', 'The Jade Emperor\u2019s race'),
    text: thx(sc.text),
    cast: sc.cast && sc.cast.map(m => Object.assign({}, m, m.id === 'dragon' ? { id: 'naga', y: m.y === 'air' ? (TH_BG[sc.bg] === 'thRiver' ? 'swim' : '') : m.y } : {}, m.say ? { say: [m.say[0], thx(m.say[1])] } : {}))
  }));
  // The Lanna telling: the Thai race in northern Thailand, with the Elephant in the Pig's place.
  const LN_BG = { thHall: 'thHall', thPlains: 'lnFields', thTeak: 'thTeak', thRiver: 'lnMekong', thDoi: 'lnSuthep', thSukhothai: 'lnCity' };
  const LN_TXT = [[/through the rice fields of the central plains/g, 'through the rice fields of the Chiang Mai valley'], [/In the teak forests of the north/g, 'In the hill forests of Chiang Rai'],
    [/the Chao Phraya River/g, 'the Mekong'], [/The Chao Phraya River/g, 'The Mekong'], [/Over the misty peaks of Doi Inthanon/g, 'Up the slopes of Doi Suthep'], [/Through the old city of Sukhothai/g, 'Through the old city of Chiang Mai'],
    [/Through Sukhothai/g, 'Through Chiang Mai'], [/Pig/g, 'Elephant']];
  const lnx = t => LN_TXT.reduce((a, [x, y]) => a.replace(x, y), t);
  const SCENES_TAI = SCENES_TH.filter(sc => !/The hungry Pig/.test(sc.ch)).map(sc => Object.assign({}, sc, {
    bg: LN_BG[sc.bg] || sc.bg, ch: lnx(sc.ch), text: lnx(sc.text)
      .replace('Last of all, full of sticky rice and very sleepy, came the Elephant.', 'In our story, last of all, still dripping from a bath in the river, came the gentle Elephant.'),
    cast: sc.cast && sc.cast.map(m => Object.assign({}, m, m.id === 'pig' ? { id: 'elephant' } : {}, m.say ? { say: [m.say[0], lnx(m.say[1])] } : {}))
  }));
  // The Tibetan telling, after "Why Cat Is Not in the Twelve-Year Cycle". The god is never drawn: only his palace and its gate.
  const BO12 = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'bird', 'dog', 'pig'];
  const SCENES_BO = [
    { bg: 'boPalace', ch: 'The god\u2019s message', gate: .6, tib: 1, cam: [0, 40],
      text: 'Long ago, at the end of the year, a god told all the animals: "Come and wish me a happy New Year on the morning of the first day of the first month. Whoever arrives first will be king of the animals for the year, and the next for the year after, and so on."' },
    { bg: 'boBarley', ch: 'The god\u2019s message', cam: [0, 60],
      text: 'The animals were delighted, and every one of them wanted to be first.',
      cast: BO12.map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, .05 + i * .08]], say: i === 2 ? [.3, 'I will be first!'] : i === 4 ? [.55, 'No, I will!'] : undefined })) },
    { bg: 'boBarley', ch: 'The Cat and the Mouse', cam: [60, 80],
      text: 'But the Cat had forgotten which day it was, so it asked the Mouse. The Mouse told a fib: "It\u2019s the morning of the second day!"',
      cast: [{ id: 'cat', k: [[0, .58]], say: [.1, 'Which day is it?'] }, { id: 'rat', k: [[0, .4]], say: [.45, 'The second day!'] }] },
    { bg: 'boBarley', ch: 'Before dawn', cam: [80, 380],
      text: 'The Ox knew it walked slowly, so it set off before dawn. The tiny Mouse quietly hid on its back. It was so small and light that the Ox never noticed.',
      cast: [{ id: 'ox', k: [[0, .05], [1, .75]] }, { id: 'rat', ride: 'ox', k: [], say: [.4, 'Shh...'] }] },
    { bg: 'boRhodo', ch: 'Across the Himalaya', cam: [0, 380],
      text: 'In our story, the way to the god\u2019s palace crosses the Himalaya, through forests of red rhododendrons. Behind the Ox hurried the Tiger, the Hare and the Dragon.',
      cast: [{ id: 'ox', k: [[0, .3], [1, .9]] }, { id: 'rat', ride: 'ox', k: [] }, { id: 'tiger', k: [[0, .05], [1, .72]] }, { id: 'rabbit', y: 'hop', k: [[0, -.1], [1, .6]] }, { id: 'dragon', y: 'air', k: [[0, -.25], [1, .5]] }] },
    { bg: 'boRiver', ch: 'The Yarlung Tsangpo', cam: [0, 380],
      text: 'The Ox waded steadily across the wide Yarlung Tsangpo, with the Mouse still riding on its back. The Tiger and the Dog swam hard against the icy current.',
      fx: [{ swirl: .5 }], cast: [{ id: 'ox', y: 'swim', k: [[0, .2], [1, .8]] }, { id: 'rat', ride: 'ox', k: [] }, { id: 'tiger', y: 'swim', k: [[0, .0], [1, .62]], say: [.4, 'So cold!'] }, { id: 'dog', y: 'swim', k: [[0, -.15], [1, .5]] }] },
    { bg: 'boPeaks', ch: 'Over the high passes', cam: [0, 380],
      text: 'Up over the high passes of the Himalaya climbed the Snake, the Horse, the Sheep and the Monkey, past cairns and fluttering prayer flags.',
      fx: [{ snow: .4 }], cast: [{ id: 'horse', k: [[0, .0], [1, .8]] }, { id: 'snake', k: [[0, -.1], [1, .68]] }, { id: 'sheep', k: [[0, -.25], [1, .56]] }, { id: 'monkey', k: [[0, -.4], [1, .44]] }] },
    { bg: 'boVillage', ch: 'Nearly there', cam: [0, 380],
      text: 'Through a village of white houses came the Bird, the Dog and the Pig. The god\u2019s palace was close!',
      cast: [{ id: 'bird', k: [[0, .0], [1, .76]] }, { id: 'dog', k: [[0, -.15], [1, .62]] }, { id: 'pig', k: [[0, -.3], [1, .46]], say: [.6, 'Wait for me!'] }] },
    { bg: 'boPalace', ch: 'New Year\u2019s morning', gate: .8, tib: 1, cam: [0, 60],
      text: 'At dawn on New Year\u2019s Day the palace gate opened. The Ox was there first, but the Mouse jumped down from its back and bowed to the god before it! The Ox ran after the Mouse, but could not catch it.',
      cast: [{ id: 'ox', k: [[0, .05], [.6, .6], [1, .7]] }, { id: 'rat', ride: 'ox', until: .55, y: 'leap', k: [[.55, .56], [.78, .86]], say: [.6, 'Happy New Year!'], n: [.8, 1] }] },
    { bg: 'boPalace', ch: 'New Year\u2019s morning', gate: .8, tib: 1, cam: [60, 120],
      text: 'So the Mouse was first and the Ox second. Then came the Tiger, the Hare, the Dragon, the Snake, the Horse and the Sheep.',
      cast: [{ id: 'tiger', k: [[0, .2], [.3, .72]] }, { id: 'rabbit', y: 'hop', k: [[0, .05], [.4, .64]] }, { id: 'dragon', y: 'air', k: [[.1, -.1], [.5, .56]] }, { id: 'snake', k: [[.2, -.1], [.6, .47]] }, { id: 'horse', k: [[.3, -.1], [.7, .38]] }, { id: 'sheep', k: [[.4, -.1], [.85, .28]] }] },
    { bg: 'boPalace', ch: 'New Year\u2019s morning', gate: .8, tib: 1, cam: [120, 180],
      text: 'After them came the Monkey, the Bird, the Dog and, last of all, the Pig.',
      cast: [{ id: 'monkey', k: [[0, .05], [.4, .68]] }, { id: 'bird', k: [[0, -.03], [.4, .6]] }, { id: 'dog', k: [[0, -.11], [.4, .52]] }, { id: 'pig', k: [[.4, -.15], [1, .4]], say: [.7, 'Made it!'] }] },
    { bg: 'boPalace', ch: 'The twelve animals', gate: .5, tib: 1, cam: [180, 180], recap: 1,
      text: 'Ever since, these twelve have taken turns to be king of the animals, one each year: Mouse, Ox, Tiger, Hare, Dragon, Snake, Horse, Sheep, Monkey, Bird, Dog and Pig.',
      cast: BO12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'boPalace', ch: 'And the Cat?', gate: .82, tib: 1, cam: [180, 240],
      text: 'The Cat arrived on the second day. "You don\u2019t even know the day!" said the gatekeeper. "Go away, and come back when you have washed your face!" The Cat still hopes to be made king one day, so it washes its face carefully, all day and all night.',
      cast: [{ id: 'cat', k: [[0, -.15], [.45, .6], [.6, .6], [1, .3]], say: [.5, 'Oh no! A day late!'] }] }
  ];
  // The Mongolian telling: the Camel and the Mouse. Some tellings say the Buddha was giving out the years; he is never drawn.
  const MN12 = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'hen', 'dog', 'pig'];
  const SCENES_MN = [
    { bg: 'mnSteppe', ch: 'Who will be first?', cam: [0, 40],
      text: 'Long ago, when the years of the twelve-year cycle were being given their animals (some tellings say by the Buddha), the first place was still empty. Both the Camel and the Mouse wanted it.',
      cast: [{ id: 'camel', k: [[0, .62]], say: [.2, 'It should be mine!'] }, { id: 'rat', k: [[0, .4]], say: [.55, 'No, mine!'] }] },
    { bg: 'mnSteppe', ch: 'The contest', cam: [40, 60],
      text: 'They argued and argued, until at last they agreed on a contest: whoever saw the first light of the morning sun would win the first year.',
      cast: [{ id: 'camel', k: [[0, .62]] }, { id: 'rat', k: [[0, .4]], say: [.4, 'It\u2019s a deal!'] }] },
    { bg: 'mnGobi', ch: 'Everyone comes to watch', cam: [0, 400],
      text: 'In our game, all the other animals hurry across Mongolia to watch, past the red Flaming Cliffs of the Gobi.',
      cast: [{ id: 'horse', k: [[0, .0], [1, .82]] }, { id: 'tiger', k: [[0, -.12], [1, .7]] }, { id: 'rabbit', y: 'hop', k: [[0, -.24], [1, .6]] }, { id: 'dragon', y: 'air', k: [[0, -.36], [1, .5]] }, { id: 'sheep', k: [[0, -.5], [1, .4]] }] },
    { bg: 'mnOrkhon', ch: 'Everyone comes to watch', cam: [0, 380],
      text: 'They cross the wide Orkhon River, and pass a ger camp where families are steaming buuz dumplings for Tsagaan Sar.',
      cast: [{ id: 'ox', y: 'swim', k: [[0, .1], [1, .7]] }, { id: 'dog', y: 'swim', k: [[0, -.05], [1, .58]] }, { id: 'snake', y: 'swim', k: [[0, -.2], [1, .46]] }] },
    { bg: 'mnHill', ch: 'The tall Camel', sun: .82, cam: [0, 60],
      text: 'The night before, the proud Camel climbed a high hill and faced east, where the sun would rise. "I am the tallest animal of all. I will surely see it first!"',
      cast: [{ id: 'camel', k: [[0, .5]], say: [.4, 'I will see it first!'] }] },
    { bg: 'mnHill', ch: 'Facing west', sun: .82, cam: [60, 60],
      text: 'The tiny Mouse quietly climbed up onto the Camel\u2019s hump. But instead of facing east, it sat facing west, towards the tall mountains.',
      cast: [{ id: 'camel', k: [[0, .5]] }, { id: 'rat', ride: 'camel', k: [], flip: true, say: [.5, 'Hmm...'] }] },
    { bg: 'mnHill', ch: 'First light', sun: .82, cam: [60, 90],
      text: 'When the sun came up, its very first rays lit the tops of the western mountains. "I see the light!" squeaked the Mouse. The Mouse had seen it first, and won the first year!',
      fx: [{ beams: 1 }], cast: [{ id: 'camel', k: [[0, .5]], say: [.7, 'What?!'] }, { id: 'rat', ride: 'camel', k: [], flip: true, say: [.3, 'I see the light!'], n: [.5, 1] }] },
    { bg: 'mnHill', ch: 'The twelve years', sun: .5, cam: [120, 120], recap: 1,
      text: 'So the Mouse leads the twelve years of the cycle: Mouse, Cow, Tiger, Hare, Dragon, Snake, Horse, Sheep, Monkey, Hen, Dog and Pig.',
      cast: MN12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'mnCamp', ch: 'And the Camel?', cam: [0, 120],
      text: 'And the Camel? Mongolian herders say that is why camels love to roll in the ashes thrown out of the ger: they are still trying to shake off that clever mouse!',
      cast: [{ id: 'camel', k: [[0, .2], [1, .55]], say: [.5, 'Where is that mouse?'] }] }
  ];
  // The Tamu telling: the lhokhor and Tamu Lhosar. No race legend is told; the race is the game's own idea, and the pages say so.
  const TM12 = ['garuda', 'snake', 'horse', 'sheep', 'monkey', 'bird', 'dog', 'deer', 'rat', 'ox', 'tiger', 'tcat'];
  const SCENES_TAMU = [
    { bg: 'tmVillage', ch: 'The lhokhor', cam: [0, 60],
      text: 'In the hills of Nepal, below the Annapurna mountains, the Tamu people, also called the Gurung, count time in a twelve-year cycle, the lhokhor. Each year is a lho, and each lho has an animal.' },
    { bg: 'tmTerraces', ch: 'Twelve lho', cam: [0, 0], recap: 1,
      text: 'The twelve lho are the Eagle, Snake, Horse, Sheep, Monkey, Bird, Dog, Deer, Mouse, Cow, Tiger and Cat. The first, the Eagle, is also called the Garuda.',
      cast: TM12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]] })) },
    { bg: 'tmVillage', ch: 'The 15th of Poush', cam: [60, 140],
      text: 'Every year on the 15th day of the Nepali month of Poush, around December 30, the Tamu celebrate Tamu Lhosar, and a new lho begins.' },
    { bg: 'tmHall', ch: 'Midnight', cam: [0, 60],
      text: 'On the night before Lhosar, young people and priests stay up around the fire, singing and dancing. At midnight they say goodbye to the old lho and welcome the new one.' },
    { bg: 'tmVillage', ch: 'Blessings and sel roti', cam: [140, 220],
      text: 'On Lhosar day people dress in their finest clothes. Elders give blessings to the young, families share sel roti and other food, and there are Ghatu and Sorathi songs and dances.' },
    { bg: 'tmTerraces', ch: 'In our game', cam: [0, 400],
      text: 'The Tamu tradition does not tell a story of a race. But in this game, the twelve lho animals race through the Gurung hills to welcome the new year.',
      cast: [{ id: 'horse', k: [[0, .0], [1, .84]] }, { id: 'deer', y: 'hop', k: [[0, -.12], [1, .72]] }, { id: 'tcat', k: [[0, -.24], [1, .62]] }, { id: 'sheep', k: [[0, -.36], [1, .5]] }, { id: 'ox', k: [[0, -.5], [1, .38]] }] },
    { bg: 'tmRiver', ch: 'In our game', cam: [0, 380],
      text: 'They cross the roaring Marsyangdi River below its swinging bridges...',
      fx: [{ swirl: .5 }], cast: [{ id: 'ox', y: 'swim', k: [[0, .1], [1, .7]] }, { id: 'rat', ride: 'ox', k: [] }, { id: 'dog', y: 'swim', k: [[0, -.05], [1, .58]] }, { id: 'snake', y: 'swim', k: [[0, -.2], [1, .46]] }, { id: 'garuda', y: 'air', k: [[0, -.3], [1, .9]] }] },
    { bg: 'tmPeaks', ch: 'In our game', cam: [0, 380],
      text: '...and climb below the Annapurna range, where the sacred peak of Machhapuchhre, the "Fishtail", points at the sky.',
      cast: [{ id: 'tiger', k: [[0, .0], [1, .82]] }, { id: 'monkey', k: [[0, -.14], [1, .68]] }, { id: 'bird', k: [[0, -.28], [1, .54]] }] },
    { bg: 'tmHall', ch: 'Welcome, new lho!', gate: .7, lhosar: 1, cam: [0, 60],
      text: 'At midnight they reach the fire, just in time to say goodbye to the old lho and welcome the new one. Happy Tamu Lhosar!',
      cast: TM12.map((id, i) => ({ id, y: id === 'garuda' ? 'air' : '', k: [[0, -.2 - i * .05], [.8, .04 + i * .05]] })) }
  ];
  // The Buddha's gathering. The Buddha is never drawn: his presence is shown only as soft light and a lotus.
  const BD12 = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
  const SCENES_BD = [
    { bg: 'bdKushi', ch: 'The Buddha\u2019s message', gate: .6, lotus: 1, cam: [0, 40],
      text: 'Long ago, before the Buddha left this world, he sent a message to all the animals: "Come and say goodbye."' },
    { bg: 'bdLumbini', ch: 'Only twelve came', cam: [0, 60],
      text: 'Many animals were too busy, or did not listen. Only twelve set out: the Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, {N}, Monkey, Rooster, Dog and Pig.',
      cast: BD12.map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, .05 + i * .08]] })) },
    { bg: 'bdSal', ch: 'Through the sal forest', cam: [0, 380],
      text: 'In our story they set off from Lumbini, where the Buddha was born, and travelled through forests of sal trees, which Buddhists hold sacred.',
      cast: [{ id: 'ox', k: [[0, .1], [1, .8]] }, { id: 'rat', k: [[0, .0], [1, .7]] }, { id: 'tiger', k: [[0, -.15], [1, .6]] }, { id: 'rabbit', y: 'hop', k: [[0, -.3], [1, .5]] }] },
    { bg: 'bdGanga', ch: 'The wide river', cam: [0, 380],
      text: 'In our story a wide river lay in the way. The clever Rat asked the kind Ox for a ride, and the Ox carried it across. The Tiger fought the current, and the Dragon flew over the water.',
      fx: [{ swirl: .5 }], cast: [{ id: 'ox', y: 'swim', k: [[0, .1], [1, .75]] }, { id: 'rat', ride: 'ox', k: [], say: [.4, 'Thank you, Ox!'] }, { id: 'tiger', y: 'swim', k: [[0, -.05], [1, .6]] }, { id: 'dragon', y: 'air', k: [[0, -.2], [1, .9]] }] },
    { bg: 'bdVulture', ch: 'Over the hills', cam: [0, 380],
      text: 'On they went, over the rocky hills around Vulture Peak, where the Buddha had often taught.',
      cast: [{ id: 'horse', k: [[0, .0], [1, .82]] }, { id: 'snake', k: [[0, -.12], [1, .68]] }, { id: 'goat', k: [[0, -.24], [1, .56]] }, { id: 'monkey', k: [[0, -.36], [1, .46]] }] },
    { bg: 'bdBodhgaya', ch: 'Past the Bodhi tree', cam: [0, 380],
      text: 'They passed Bodh Gaya, where the Buddha had become enlightened under the Bodhi tree. Behind came the Rooster, the Dog and the Pig.',
      cast: [{ id: 'rooster', k: [[0, .0], [1, .74]] }, { id: 'dog', k: [[0, -.14], [1, .6]] }, { id: 'pig', k: [[0, -.3], [1, .44]] }] },
    { bg: 'bdKushi', ch: 'The gathering', gate: .8, lotus: 1, cam: [0, 60],
      text: 'At last they reached the grove of sal trees at Kushinagar. The Rat jumped down from the Ox\u2019s back and arrived first, then the Ox, then the Tiger.',
      cast: [{ id: 'ox', k: [[0, .05], [.6, .55], [1, .6]] }, { id: 'rat', ride: 'ox', until: .5, y: 'leap', k: [[.5, .52], [.78, .72]], n: [.8, 1] }, { id: 'tiger', k: [[.4, -.15], [1, .4]] }] },
    { bg: 'bdKushi', ch: 'Twelve years', gate: .5, lotus: 1, cam: [60, 60], recap: 1,
      text: 'To thank the twelve animals for coming, the Buddha named a year after each one, in the order they arrived: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, {N}, Monkey, Rooster, Dog and Pig.',
      cast: BD12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'bdLumbini', ch: 'Other tellings', cam: [60, 120],
      text: 'Other tellings say the animals were invited to the Buddha\u2019s birthday, or to a New Year feast. In the versions we know, only twelve came, and each was given a year.' }
  ];
  // The Dai telling: the Water-Splashing Festival. No Dai race legend was found; the pages say so.
  const DAI12 = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'elephant'];
  const SCENES_DAI = [
    { bg: 'daiVillage', ch: 'The Dai New Year', cam: [0, 60],
      text: 'In Xishuangbanna, in the far south of Yunnan, the Dai people celebrate their New Year, Sangkan Bimai, in the middle of April with the Water-Splashing Festival.' },
    { bg: 'daiFields', ch: 'Twelve years', cam: [0, 0], recap: 1,
      text: 'The Dai twelve-year cycle is said to have the Elephant* where the Chinese zodiac has the Pig: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, {N}, Monkey, Rooster, Dog and Elephant.',
      cast: DAI12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]], y: id === 'dragon' ? 'air' : '' })) },
    { bg: 'daiVillage', ch: 'Splashing water', cam: [60, 140], fx: [{ rain: .4 }],
      text: 'At the festival people splash water on each other, to wash away the bad luck of the old year and wish each other well. There are dragon-boat races on the river, and bamboo rockets shoot into the sky.' },
    { bg: 'daiFields', ch: 'An old story', cam: [0, 80],
      text: 'At the festival, the Dai also retell an old story about a Demon King and seven women, who are remembered each New Year.' },
    { bg: 'daiFields', ch: 'In our game', cam: [0, 400],
      text: 'We have not found a Dai story of a race. But in this game, the twelve animals race through Xishuangbanna to the festival.',
      cast: [{ id: 'horse', k: [[0, .0], [1, .84]] }, { id: 'tiger', k: [[0, -.12], [1, .72]] }, { id: 'rabbit', y: 'hop', k: [[0, -.24], [1, .62]] }, { id: 'goat', k: [[0, -.36], [1, .5]] }] },
    { bg: 'daiForest', ch: 'In our game', cam: [0, 380],
      text: 'They pass through the rainforest, home to most of China\u2019s wild Asian elephants...',
      cast: [{ id: 'elephant', k: [[0, .0], [1, .7]], say: [.4, 'Home sweet home!'] }, { id: 'monkey', k: [[0, -.15], [1, .58]] }, { id: 'dog', k: [[0, -.3], [1, .46]] }] },
    { bg: 'lnMekong', ch: 'In our game', cam: [0, 380],
      text: '...and cross the wide Lancang River, as the upper Mekong is called in China.',
      fx: [{ swirl: .5 }], cast: [{ id: 'ox', y: 'swim', k: [[0, .1], [1, .7]] }, { id: 'rat', ride: 'ox', k: [] }, { id: 'snake', y: 'swim', k: [[0, -.1], [1, .56]] }, { id: 'dragon', y: 'air', k: [[0, -.2], [1, .9]] }] },
    { bg: 'daiVillage', ch: 'Happy New Year!', gate: .7, daiGate: 1, cam: [0, 60], fx: [{ rain: .5 }],
      text: 'At last they reach the festival, just in time to be splashed! Happy Sangkan Bimai!',
      cast: DAI12.map((id, i) => ({ id, y: id === 'dragon' ? 'air' : '', k: [[0, -.2 - i * .05], [.8, .04 + i * .05]] })) }
  ];
  // The Kazakh telling: who will see the sunrise first? The race east across the country is this game's own addition.
  const KZ12 = ['rat', 'ox', 'leopard', 'rabbit', 'snail', 'snake', 'horse', 'sheep', 'monkey', 'hen', 'dog', 'boar'];
  const SCENES_KZ = [
    { bg: 'kzSteppe', ch: 'Who will lead the years?', cam: [0, 40],
      text: 'Long ago, the animals could not agree who should lead the count of years. At last they decided: whoever saw the sunrise first would be first, and the others would follow in turn.',
      cast: KZ12.map((id, i) => ({ id, k: [[0, .05 + i * .075]], say: i === 2 ? [.3, 'It should be me!'] : i === 6 ? [.55, 'No, me!'] : undefined })).concat([{ id: 'camel', k: [[0, .96]] }]) },
    { bg: 'kzSteppe', ch: 'The proud Camel', cam: [40, 60],
      text: 'The Camel laughed. "I am the tallest of all of you. I will surely see the sun first!" The tiny Mouse said nothing. It had an idea.',
      cast: [{ id: 'camel', k: [[0, .6]], say: [.15, 'I am the tallest!'] }, { id: 'rat', k: [[0, .3]], say: [.6, 'Hmm...'] }] },
    { bg: 'kzCharyn', ch: 'Before dawn', cam: [0, 420],
      text: 'In our story, the animals hurry east in the dark before dawn to meet the sun, past the red towers of Charyn Canyon. The Mouse quietly climbs onto the Camel\u2019s back.',
      cast: [{ id: 'camel', k: [[0, .1], [1, .8]] }, { id: 'rat', ride: 'camel', k: [], say: [.5, 'Shh...'] }, { id: 'leopard', k: [[0, -.1], [1, .66]] }, { id: 'horse', k: [[0, -.25], [1, .55]] }] },
    { bg: 'kzIli', ch: 'The Ili River', cam: [0, 380],
      text: 'They came to the wide Ili River. Kazakhs tell another legend about this river: a khagan drove the animals into the Ili, and only twelve came out safely, the Mouse first.',
      fx: [{ swirl: .5 }], cast: [{ id: 'camel', k: [[0, .1], [1, .75]] }, { id: 'rat', ride: 'camel', k: [] }, { id: 'dog', y: 'swim', k: [[0, -.1], [1, .6]], say: [.4, 'Splash!'] }, { id: 'snake', y: 'swim', k: [[0, -.2], [1, .5]] }, { id: 'ox', y: 'swim', k: [[0, -.3], [1, .42]] }] },
    { bg: 'kzTianshan', ch: 'Into the mountains', cam: [0, 400],
      text: 'Up through the snowy spruce forests of the Tian Shan they climbed. The Snow Leopard bounded from rock to rock, and the Snail crept on, slowly but steadily.',
      fx: [{ snow: .5 }], cast: [{ id: 'leopard', y: 'hop', k: [[0, -.05], [1, .85]], say: [.3, 'Wheee!'] }, { id: 'rabbit', y: 'hop', k: [[0, -.2], [1, .7]] }, { id: 'snail', k: [[0, .2], [1, .4]], say: [.6, 'Slow and steady...'] }] },
    { bg: 'kzAul', ch: 'The yurt camp', cam: [0, 420],
      text: 'They hurried past a yurt camp on the summer pasture, where families were frying baursak, little golden puffs of dough, ready for the new year.',
      cast: [{ id: 'horse', k: [[0, -.05], [1, .85]] }, { id: 'sheep', k: [[0, -.15], [1, .7]] }, { id: 'monkey', k: [[0, -.25], [1, .6]] }, { id: 'hen', k: [[0, -.35], [1, .5]] }, { id: 'boar', k: [[0, -.5], [1, .38]], say: [.6, 'Mmm, baursak!'] }] },
    { bg: 'kzRidge', ch: 'Waiting for the sun', sun: .82, cam: [0, 60],
      text: 'At last everyone stood on the ridge, facing east, waiting. The Camel stood tall and proud, staring at the sky.',
      cast: [{ id: 'camel', k: [[0, .5]], say: [.3, 'Any moment now...'] }, { id: 'rat', ride: 'camel', k: [] }, { id: 'ox', k: [[0, .28]] }, { id: 'leopard', k: [[0, .16]] }, { id: 'horse', k: [[0, .04]] }] },
    { bg: 'kzRidge', ch: 'Sunrise', sun: .82, cam: [60, 80],
      text: 'But the clever Mouse had climbed right up onto the Camel\u2019s head. The very first ray of sunlight reached it before anyone else. "I see the sun!" squeaked the Mouse. The Mouse was first!',
      cast: [{ id: 'camel', k: [[0, .46]], say: [.75, 'What?!'] }, { id: 'rat', ride: 'camel', until: .3, y: 'leap', k: [[.3, .5], [.6, .64]], say: [.35, 'I see the sun!'], n: [.6, 1] }] },
    { bg: 'kzRidge', ch: 'One by one', sun: .82, cam: [80, 120],
      text: 'In our story, the others then saw the sun one by one: the Cow, the Snow Leopard, the Hare, the Snail, the Snake, the Horse, the Sheep, the Monkey, the Hen, the Dog and the Boar.',
      cast: KZ12.slice(1).map((id, i) => ({ id, y: id === 'rabbit' ? 'hop' : '', k: [[i * .05, -.15], [.4 + i * .05, .7 - i * .055]] })) },
    { bg: 'kzRidge', ch: 'The twelve years', sun: .5, cam: [120, 120], recap: 1,
      text: 'So the twelve animals each gave their name to a year of the mushel, the 12-year cycle: Mouse, Cow, Snow Leopard, Hare, Snail, Snake, Horse, Sheep, Monkey, Hen, Dog and Boar.',
      cast: KZ12.map((id, i) => ({ id, n: [0, i + 1], k: [[0, .05 + i * .08]] })) },
    { bg: 'kzRidge', ch: 'And the Camel?', sun: .82, cam: [120, 160],
      text: 'And the Camel? It had been so busy being proud that it was left without a year. Even so, Kazakhs honour the Camel, and another legend says it became a sacred animal.',
      cast: [{ id: 'camel', k: [[0, .2], [1, .5]], say: [.5, 'Oh dear...'] }] }
  ];
  const BY = () => (typeof TELL === 'undefined' ? SCENES : TELL.id === 'vn' ? SCENES_VN : TELL.id === 'jp' ? SCENES_JP : TELL.id === 'ko' ? SCENES_KO : TELL.id === 'kz' ? SCENES_KZ : TELL.id === 'th' ? SCENES_TH : TELL.id === 'tai' ? SCENES_TAI : TELL.id === 'bo' ? SCENES_BO : TELL.id === 'mn' ? SCENES_MN : TELL.id === 'tamu' ? SCENES_TAMU : TELL.id === 'buddha' ? SCENES_BD : TELL.id === 'dai' ? SCENES_DAI : SCENES);

  let cv, c, W = 800, scale = 1, dpr = 1, raf = 0, last = 0, ui = {}, S = null;
  const N = s => s.replace(/\{N\}/g, YANG.name);
  const ease = k => k * k * (3 - 2 * k);
  const est = txt => 2.4 + (L10N.words(L10N.T(txt)) + L10N.words(L10N.sub(txt)) * .7) * .37; // both languages need reading time

  // Joining in: on some pages the story waits a moment for a tap, then goes on. Worked out from what happens on the page,
  // so every telling has them. After eight seconds it goes on by itself.
  let join = true; try { join = localStorage.getItem('gr-join') !== '0'; } catch (e) {}
  const has = (sc, id) => (sc.cast || []).some(m => m.id === id), fxOf = (sc, k) => (sc.fx || []).find(f => f[k]);
  function askOf(sc) {
    const rain = fxOf(sc, 'rain'), gust = fxOf(sc, 'gust'), leap = (sc.cast || []).find(m => m.y === 'leap' && m.until), sky = has(sc, 'naga') ? 'naga' : 'dragon';
    if (rain && has(sc, sky)) return { id: sky, k: rain.t[0] - .02, t: 'Bring the rain!', fx: 'splash' };
    if (gust && has(sc, sky)) return { id: sky, k: gust.t[0], t: 'Help the Dragon blow!', fx: 'sprint' };
    if (fxOf(sc, 'basket') && has(sc, 'pig')) return { id: 'pig', k: .37, t: 'Give the Pig a snack!', fx: 'coin' };
    if (leap) return { id: leap.ride, k: leap.until - .01, t: 'Help the ' + byName(leap.id) + ' jump!', fx: 'cheer' };
    if ((sc.cast || []).filter(m => m.y === 'raft').length > 1) return { id: 'rooster', k: .35, t: 'Help them paddle!', fx: 'splash' };
    if (fxOf(sc, 'splash')) return has(sc, 'dog') ? { id: 'dog', k: .28, t: 'Splash with the Dog!', fx: 'splash' } : has(sc, 'vcat') ? { id: 'vcat', k: .3, t: 'Cheer for the Cat!', fx: 'cheer' } : null;
    return null;
  }
  const asking = () => !!(S && S.ask && !S.did && S.t >= S.ask.k * S.T);
  function help() { if (!asking()) return false; S.did = true; AUDIO.fx(S.ask.fx); ui.ask && ui.ask(null); return true; }

  function at(m, t) { // x (0..1) at scene time t from keyframes
    const k = m.k; if (!k.length) return null; if (t <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i], f = ease((t - a[0]) / Math.max(.001, b[0] - a[0])); return a[1] + (b[1] - a[1]) * f; }
    return k[k.length - 1][1];
  }
  const moving = (m, t) => m.k.some((p, i) => i && t > m.k[i - 1][0] && t < p[0] && p[1] !== m.k[i - 1][1]);

  function go(i) {
    S.i = Math.max(0, Math.min(BY().length - 1, i)); S.t = 0; S.spoken = false; S.did = false; S.held = 0; S.told = false;
    const sc = BY()[S.i]; S.ask = join ? askOf(sc) : null; ui.ask && ui.ask(null); S.T = Math.max(sc.dur || 0, est(N(sc.text)));
    if (!S.wait) AUDIO.play(sc.bg);
    for (const n of BY().slice(S.i, S.i + 2)) { ASSETS.bg(n.bg, cv); ASSETS.warmSprites((n.cast || []).map(m => m.id)); }
    const me = S.i;
    if (!S.wait) NARRATE.say([{ key: 'story-' + (TELL.id || 'cn') + '-' + S.i, text: N(sc.text) }], () => { if (S && S.i === me) S.spoken = true; });
    ui.scene && ui.scene(S.i, BY().length, N(sc.text));
  }
  function update(dt) {
    if (S.paused) return;
    if (asking()) { if (!S.told) { S.told = true; ui.ask && ui.ask(S.ask.t); } S.held += dt; if (S.held < 8) return; S.did = true; ui.ask && ui.ask(null); }
    S.t += dt;
    const done = S.t >= S.T && (S.spoken || !NARRATE.on || !NARRATE.available || S.t > S.T * 2 + 4);
    if (done && S.t > S.T + .8) { if (S.i < BY().length - 1) go(S.i + 1); else if (!S.ended) { S.ended = true; ui.end && ui.end(); } }
  }

  // ---- drawing
  // Which kind of stage a backdrop belongs to (river, peaks, ...), read from every telling's stage list.
  let MECHS = null;
  function bgMech(bg) { if (!MECHS) { MECHS = {}; for (const t of TELLINGS) for (const r of ((t.data && t.data.regions) || [])) if (r.bg && !MECHS[r.bg]) MECHS[r.bg] = r.mech; } return MECHS[bg] || bg; }
  function draw() {
    const sc = BY()[S.i], k = Math.min(1, S.t / S.T), now = live; // live stops with Pause, so nothing in the picture moves
    c.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    const camX = sc.cam[0] + (sc.cam[1] - sc.cam[0]) * k;
    SCENE.sky(c, W, sc.bg, sc.bg, 0); SCENE.far(c, camX, W, sc.bg, now);
    const mech = bgMech(sc.bg), river = sc.bg === 'jpRiver' ? !!sc.water : mech === 'river';
    c.save(); c.translate(-camX, 0);
    if (river) { const g = c.createLinearGradient(0, WS, 0, 400); g.addColorStop(0, '#4f9bc2'); g.addColorStop(1, '#1f5f86'); c.fillStyle = g; c.fillRect(camX, WS - 4, W, 120); }
    else if (mech === 'peaks') { c.fillStyle = '#ffffff'; c.fillRect(camX, GY + 30, W, 100); SCENE.ground(c, sc.bg, camX - 20, camX + W + 20, true); }
    else SCENE.ground(c, sc.bg, camX - 20, camX + W + 20, false);
    if (sc.sun != null) SCENE.sunrise(c, camX + sc.sun * W - 60, now);
    if (sc.gate != null) { if (sc.shrine) SCENE.shrineGate(c, camX + sc.gate * W - 105, now); else if (sc.tib) SCENE.tibGate(c, camX + sc.gate * W - 105, now); else if (sc.lhosar) SCENE.lhosarGate(c, camX + sc.gate * W - 105, now); else if (sc.lotus) SCENE.lotusGate(c, camX + sc.gate * W - 105, now); else if (sc.daiGate) SCENE.lhosarGate(c, camX + sc.gate * W - 105, now, 'Sangkan Bimai', true); else SCENE.heavenGate(c, camX + sc.gate * W - 105, now, sc.gateLabel, !!sc.gateLabel && sc.gateLabel.charCodeAt(0) < 256, sc.gateStyle); }
    for (const sx of sc.stones || []) { const x = camX + sx * W; c.fillStyle = '#a49e94'; c.strokeStyle = SCENE.INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - 30, GY + 6, 60, 40, 12); c.fill(); c.stroke(); }
    for (const f of sc.fx || []) if (f.basket) basket(camX + f.basket * W, GY);
    c.restore();
    // cast
    const pos = {}, list = [];
    for (const m of sc.cast || []) {
      if (m.from != null && k < m.from) continue;
      if (m.till != null && k >= m.till) continue;
      if (m.ride && !m.until) continue; // drawn with its host
      if ((m.ride || m.hoof) && k < m.until) continue;
      let fx = at(m, k); if (fx == null) continue;
      if (m.wob) fx += Math.sin(now * 2.2 + fx * 9) * m.wob;
      const x = fx * W; let y = GY, run = moving(m, k) && !m.sleep, swim = false;
      if (m.y === 'swim') { y = SWIM; swim = true; }
      if (m.y === 'raft' || m.y === 'log') y = WS - 2;
      if (m.y === 'air') y = GY - 46 + Math.sin(now * 2 + x * .01) * 6;
      if (m.y === 'hop' && run) y = GY - Math.abs(Math.sin(now * 7 + x * .02)) * 38;
      if (m.y === 'hop' && river) y = GY + 6 - (run ? Math.abs(Math.sin(now * 7)) * 40 : 0);
      if (m.y === 'leap') { const a = m.k[0][0], b = m.k[m.k.length - 1][0], q = Math.max(0, Math.min(1, (k - a) / (b - a))); y = GY - Math.sin(Math.PI * q) * 70; run = q < 1; }
      pos[m.id] = { x, y }; list.push({ m, x, y, run, swim });
    }
    for (const m of sc.cast || []) { // riders and the Snake on the Horse's hoof
      const h = pos[m.ride || m.hoof]; if (!h || (m.until && k >= m.until)) continue;
      if (m.ride) list.push({ m, x: h.x - 4, y: h.y - PLUSH.back(m.ride), run: false });
      if (m.hoof) list.push({ m, x: h.x + 10, y: h.y, run: true });
    }
    for (const e of list) {
      if (e.m.y === 'raft' && !list.some(o => o !== e && o.m.y === 'raft' && o.x < e.x)) { const xs = list.filter(o => o.m.y === 'raft').map(o => o.x); raft(Math.min(...xs) - 30, Math.max(...xs) + 30); }
      if (e.m.y === 'log') log(e.x);
    }
    for (const e of list) {
      if (!e.swim && e.y >= GY - 1 && !river) { c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(e.x, GY + 2, 22, 4, 0, 0, 7); c.fill(); }
      PLUSH.draw(c, e.m.id, e.x, e.y, now + e.x * .01, { run: e.run, swim: e.swim, sleep: !!e.m.sleep, blink: e.m.sleep || (now + e.x) % 3.3 < .12, flip: e.m.flip });
      if (e.m.sleep) { c.fillStyle = '#3a2a4a'; c.font = '600 16px Fredoka, sans-serif'; c.fillText('z', e.x + 18, e.y - 50 - (now * 20 % 20)); c.fillText('Z', e.x + 28, e.y - 64 - (now * 14 % 20)); }
    }
    if (river) { c.fillStyle = 'rgba(40,110,150,.72)'; c.fillRect(0, WS + 4, W, 100); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let x = -((camX) % 60); x < W; x += 60) { const y = WS + 2 + Math.sin(now * 2 + x) * 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 3, x + 24, y); c.stroke(); } }
    // effects
    for (const f of sc.fx || []) {
      const on = !f.t || (k >= f.t[0] && k <= f.t[1]);
      if (f.rain && on) { c.strokeStyle = 'rgba(120,170,230,.8)'; c.lineWidth = 1.6; for (let i = 0; i < 40; i++) { const rx = f.rain * W - 120 + SCENE.hash(i) * 240, ry = (SCENE.hash(i + 9) * 300 + now * 420) % 260 + 40; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 3, ry + 10); c.stroke(); } }
      if (f.gust && on) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const gx = f.gust * W + ((now * 160 + i * 60) % 240) - 120; c.beginPath(); c.arc(gx, GY - 10 - i * 8, 14, Math.PI, Math.PI * 1.8); c.stroke(); } }
      if (f.swirl) { c.strokeStyle = 'rgba(230,246,255,.9)'; c.lineWidth = 2.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(f.swirl * W + 60, WS + 3, 40 - i * 10, 6 - i * 1.5, 0, now * 4 + i, now * 4 + i + 4); c.stroke(); } }
      if (f.splash) { c.fillStyle = 'rgba(220,240,255,.9)'; for (let i = 0; i < 10; i++) { const q = (now * 1.6 + i / 10) % 1, sx = f.splash * W + Math.cos(i * 2.4) * 30 * q, sy = WS - Math.sin(Math.PI * q) * 40; c.beginPath(); c.arc(sx, sy, 2.4, 0, 7); c.fill(); } }
      if (f.snow) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 40; i++) { const sx = (SCENE.hash(i) * W + now * 20 * (1 + i % 3)) % W, sy = (SCENE.hash(i + 50) * 400 + now * 40 * (1 + i % 2)) % 400; c.beginPath(); c.arc(sx, sy, 1.5 + i % 2, 0, 7); c.fill(); } }
    }
    if (asking()) { const e = list.find(o => o.m.id === S.ask.id); if (e) { const r = 46 + (A11Y.calm() ? 0 : Math.sin(now * 5) * 5), y = e.y - 24; for (const [w, col] of [[9, '#3a2a22'], [5, '#ffd24a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(e.x, y, r, 0, 7); c.stroke(); } } }
    // names, place numbers, speech
    c.textAlign = 'center';
    for (const e of list) {
      const rider = list.some(o => o !== e && Math.abs(o.x - e.x) < 44 && o.y < e.y - 14); // someone rides on this one's back: name it under its feet
      const id = e.m.id, ty = rider ? e.y - 34 : e.y - (id === 'dragon' ? 64 : id === 'ox' || id === 'horse' ? 70 : 54), lx = rider ? e.x + 62 : e.x; // a carrier is named beside itself
      if (sc.recap || (e.m.n && !sc.recap && k >= e.m.n[0])) {
        const num = sc.recap ? e.m.n[1] : e.m.n[1];
        c.fillStyle = '#d2141e'; c.strokeStyle = SCENE.INK; c.lineWidth = 2; c.beginPath(); c.arc(e.x, ty - 22, 12, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#ffe08a'; c.font = '700 14px Fredoka, sans-serif'; c.fillText(String(num), e.x, ty - 17);
      }
      c.font = '600 13px Fredoka, sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; const nm = byName(id); c.strokeText(nm, lx, ty); c.fillStyle = '#3a2a22'; c.fillText(nm, lx, ty);
    }
    c.textAlign = 'start';
    for (const e of list) if (e.m.say && k >= e.m.say[0] && k < e.m.say[0] + .3) bubble(e.x, e.y - (e.m.id === 'ox' || e.m.id === 'horse' ? 74 : 60), e.m.say[1]);
    caption(sc, k);
  }
  const byName = id => { const X = TELL.T.extra, a = id === 'cat' ? CN.cat : X && X.id === id ? X : ANIMALS.find(a => a.id === id); return a ? (a.short || a.name) : id; };
  function basket(x, y) { // a bamboo steamer full of dumplings
    c.fillStyle = '#d8b068'; c.strokeStyle = SCENE.INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 22, y - 18, 44, 18, 4); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(120,80,30,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 22, y - 9); c.lineTo(x + 22, y - 9); c.stroke();
    c.fillStyle = '#fff8ec'; for (const dx of [-12, 0, 12]) { c.beginPath(); c.arc(x + dx, y - 20, 6, Math.PI, 0); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (const dx of [-8, 6]) { c.beginPath(); c.moveTo(x + dx, y - 30); c.quadraticCurveTo(x + dx + 6, y - 40, x + dx, y - 50); c.stroke(); }
  }
  function raft(x0, x1) { c.fillStyle = '#9a6a3a'; c.strokeStyle = SCENE.INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x0, WS - 2, x1 - x0, 10, 4); c.fill(); c.stroke(); c.fillStyle = '#c08a4a'; for (let x = x0 + 4; x < x1 - 8; x += 12) c.fillRect(x, WS - 2, 8, 3); }
  function log(x) { c.fillStyle = '#8a5a30'; c.strokeStyle = SCENE.INK; c.lineWidth = 2.2; c.beginPath(); c.roundRect(x - 50, WS - 2, 100, 14, 7); c.fill(); c.stroke(); }
  function bubble(x, y, txt) {
    c.font = '600 14px Fredoka, sans-serif'; const w = c.measureText(txt).width + 18;
    c.fillStyle = '#fffaf0'; c.strokeStyle = '#3a2a22'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - w / 2, y - 36, w, 26, 12); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 5, y - 10); c.lineTo(x, y - 2); c.lineTo(x + 5, y - 10); c.fill();
    c.fillStyle = '#3a2a22'; c.textAlign = 'center'; c.fillText(txt, x, y - 18); c.textAlign = 'start';
  }
  const wrap = (txt, w) => L10N.wrap(c, L10N.T(txt), w);
  // The words of the page, at the bottom of the picture, below the path.
  function caption(sc, k) {
    const sm = W < 640, fs = sm ? 13 : 15, lh = sm ? 16 : 19, pad = 16, cw = Math.min(W - 24, 760), cx = (W - cw) / 2;
    c.font = '600 ' + fs + 'px Nunito, sans-serif'; const lines = wrap(N(sc.text), cw - pad * 2);
    const fs2 = fs - 2, lh2 = lh - 3, f2 = '400 ' + fs2 + 'px Nunito, sans-serif', two = L10N.sub(N(sc.text)); let under = []; // the second language, if one is chosen
    if (two) { c.font = f2; L10N.plain(() => { under = L10N.wrap(c, two, cw - pad * 2); }); c.font = '600 ' + fs + 'px Nunito, sans-serif'; }
    const h = 16 + lines.length * lh + (under.length ? 5 + under.length * lh2 : 0), cy = 396 - h;
    c.globalAlpha = Math.min(1, S.t * 3);
    c.fillStyle = 'rgba(255,248,232,.95)'; c.strokeStyle = SCENE.INK; c.lineWidth = 2; c.beginPath(); c.roundRect(cx, cy, cw, h, 12); c.fill(); c.stroke();
    c.fillStyle = '#3a2a22'; lines.forEach((l, i) => c.fillText(l, cx + pad, cy + 12 + fs * .8 + i * lh));
    if (under.length) { c.font = f2; c.fillStyle = '#5a463a'; L10N.plain(() => under.forEach((l, i) => c.fillText(l, cx + pad, cy + 17 + lines.length * lh + fs2 * .8 + i * lh2))); }
    // chapter chip and page dots at the top
    c.font = '700 15px Fredoka, sans-serif'; const tw = c.measureText(sc.ch).width + 24;
    c.fillStyle = '#b3001b'; c.beginPath(); c.roundRect(14, 14, tw, 28, 14); c.fill(); c.fillStyle = '#ffe08a'; c.fillText(sc.ch, 26, 33);
    const NS = BY().length, dy = 14 + tw > W - 28 - NS * 13 ? 56 : 28; for (let i = 0; i < NS; i++) { c.fillStyle = i === S.i ? '#b3001b' : i < S.i ? 'rgba(179,0,27,.45)' : 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(W - 16 - (NS - 1 - i) * 13, dy, 4.5, 0, 7); c.fill(); }
    // progress through this page
    c.fillStyle = 'rgba(179,0,27,.6)'; c.fillRect(cx + 10, cy + h - 3, (cw - 20) * Math.min(1, k), 2);
    c.globalAlpha = 1;
  }

  function resize() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); scale = r.height / 400; W = r.width / scale; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  let live = 0;
  function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (S) { if (!S.paused && !A11Y.open) live += dt; update(dt); draw(); } raf = requestAnimationFrame(loop); }
  function start(canvas, hooks) {
    ui = hooks || {}; cv = canvas; c = cv.getContext('2d'); S = { i: 0, t: 0, T: 1, wait: true, paused: true, spoken: false, ended: false }; // it waits on the first page, silent, until someone presses Play
    resize(); if (!start.bound) { start.bound = 1; new ResizeObserver(() => cv && S && resize()).observe(cv); }
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); go(0);
  }
  function stop() { cancelAnimationFrame(raf); S = null; NARRATE.stop(); AUDIO.play('menu'); }
  function pause(v) { if (!S) return; if (S.wait) { if (!v) { S.wait = S.paused = false; go(S.i); } return; } S.paused = v; if (v) NARRATE.stop(); else { S.spoken = true; } }
  function next() { if (!S) return; if (S.i >= BY().length - 1) { if (!S.ended) { S.ended = true; ui.end && ui.end(); } return; } S.ended = false; go(S.i + 1); } // Next on the last page ends the story
  function prev() { if (S) { S.ended = false; go(S.i - 1); } }
  function replay() { if (S) { S.ended = S.wait = S.paused = false; go(0); } }
  return { scenesFor: id => (id === 'vn' ? SCENES_VN : id === 'jp' ? SCENES_JP : id === 'ko' ? SCENES_KO : id === 'kz' ? SCENES_KZ : id === 'th' ? SCENES_TH : id === 'tai' ? SCENES_TAI : id === 'bo' ? SCENES_BO : id === 'mn' ? SCENES_MN : id === 'tamu' ? SCENES_TAMU : id === 'buddha' ? SCENES_BD : id === 'dai' ? SCENES_DAI : SCENES), start, stop, pause, next, prev, replay, help, askOf, get asking() { return asking(); }, get join() { return join; }, set join(v) { join = v; try { localStorage.setItem('gr-join', v ? '1' : '0'); } catch (e) {} if (S && !v) { S.ask = null; ui.ask && ui.ask(null); } else if (S) S.ask = askOf(BY()[S.i]); }, get state() { return S; }, get count() { return BY().length; }, _update: dt => update(dt) };
})();
