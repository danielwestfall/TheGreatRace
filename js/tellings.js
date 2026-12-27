// Tellings: the legend of the twelve animals as told by different peoples.
// Every telling shares the same 12-year cycle, so slot 0 is always the year of 2020, 2032, ...
// A telling marked ready: true can be played and watched. The others are planned, and the site shows
// what is known about them (animals, where they are followed, when the year starts) so people can learn.
// Sources for these facts are listed in docs/TELLINGS_PLAN.md. Anything marked check: is still to be confirmed.

const clone = (o, over = {}) => Object.defineProperties(Object.defineProperties({}, Object.getOwnPropertyDescriptors(o)), Object.getOwnPropertyDescriptors(over));
// Keep our own copies of the Chinese telling, because switching tellings refills the shared lists in place.
const CN = { animals: ANIMALS.slice(), regions: REGIONS.slice(), story: Object.assign({}, STORY), moments: Object.assign({}, MOMENTS), choices: Object.assign({}, CHOICES), cat: CAT };
const md = (m, d) => ({ m, d });
const lnyMD = y => { const v = LNY[y - LNY_START]; return v ? md(Math.floor(v / 100), v % 100) : md(2, 1); };

// ---------- Vietnamese telling (Tết) ----------
const VN_NAMES = { rat: ['Chuột', 'Tý'], ox: ['Trâu', 'Sửu'], tiger: ['Hổ', 'Dần'], rabbit: ['Mèo', 'Mão'], dragon: ['Rồng', 'Thìn'], snake: ['Rắn', 'Tỵ'],
  horse: ['Ngựa', 'Ngọ'], goat: ['Dê', 'Mùi'], monkey: ['Khỉ', 'Thân'], rooster: ['Gà', 'Dậu'], dog: ['Chó', 'Tuất'], pig: ['Lợn', 'Hợi'] };
const VN_SWAP = { ox: 'buffalo', rabbit: 'vcat' };
const vnFriend = id => VN_SWAP[id] || id;
const VN_ANIMALS = CN.animals.map(a => {
  const [nm, br] = VN_NAMES[a.id], base = { han: nm, py: br, friends: a.friends.map(vnFriend) };
  if (a.id === 'rat') return clone(a, Object.assign(base, { abT: 'buffalo',
    legend: 'The clever Rat could not swim the wide river, so it asked the kind Water Buffalo for a ride. Just before the finish, it leapt off the Buffalo\u2019s head and came first.',
    intro: 'You are tiny and cannot swim the great river. But the Water Buffalo is strong and kind. Stay close, and ask for a ride...',
    end: 'In the legend, the Rat rode across the river on the Water Buffalo\u2019s back and leapt ahead to come first.' }));
  if (a.id === 'ox') return clone(a, Object.assign(base, { id: 'buffalo', name: 'Water buffalo', short: 'Buffalo',
    legend: 'The Water Buffalo was strong, patient and a fine swimmer. It kindly carried the little Rat across the river, but the Rat jumped ahead at the finish, so the Buffalo came second.',
    other: 'In the Chinese telling this animal is the Ox. Vietnam honours the water buffalo, the animal that ploughs its rice fields.',
    fact: 'Water buffalo have pulled ploughs through Vietnam\u2019s flooded rice paddies for thousands of years, and they are a much-loved symbol of village life and hard work.',
    intro: 'You woke before sunrise, as you always do. You love the water, and the river does not scare you. A tiny voice asks for a ride...',
    end: 'In the legend, the Water Buffalo came second after carrying the Rat across the river.' }));
  if (a.id === 'rabbit') return clone(CN.cat, Object.assign(base, { id: 'vcat', name: 'Cat', el: a.el, yy: a.yy, hours: a.hours, traits: ['Calm', 'Clever', 'Artistic'],
    land: 1.04, water: .92, jump: 1.12, ab: 'leap', abN: 'Pounce', abD: 'You can jump twice, and your power is a giant pounce.',
    legend: 'In the Vietnamese telling there is no Rabbit. The Cat was not afraid of the water. It swam bravely across the great river and came fourth.',
    other: 'In the Chinese telling the Rat tricks the Cat out of the race, and the Rabbit takes fourth place.',
    fact: 'Vietnam is the only country whose zodiac has the Cat in place of the Rabbit (the Tamu (Gurung) people of Nepal also have a Cat year). One idea is that the old name M\u00e3o sounded like m\u00e8o, the word for cat.',
    intro: 'Other cats hate getting wet, but not you! The river is wide and fast, and you are ready to swim it.',
    end: 'In the Vietnamese legend, the Cat swam the river and came fourth.' }));
  if (a.id === 'dragon') return clone(a, Object.assign(base, {
    legend: 'The Dragon could have flown straight to the palace, but it stopped to bring rain to the people\u2019s dry fields below. So it came fifth.' }));
  return clone(a, base);
});
const VN_REGIONS = [
  { id: 'vn-sapa', mech: 'terraces', bg: 'vnTerraces', name: 'Rice terraces of Sa Pa', place: 'Sa Pa, in Vietnam\u2019s northern mountains', len: 2600,
    fact: 'Sa Pa\u2019s rice terraces climb the valleys below Fansipan, the highest mountain in Vietnam at about 3,140 metres.',
    about: 'Around Sa Pa, in the mountains of far northern Vietnam, the Hmong, Dao and other peoples have built rice terraces that step down the valley sides. In late summer the terraces turn gold before the harvest.' },
  { id: 'vn-village', mech: 'bamboo', bg: 'vnVillage', name: 'A bamboo village', place: 'The Red River Delta', len: 2600,
    fact: 'Villages in northern Vietnam were traditionally ringed by tall hedges of bamboo. Each village had a đình, a communal house where people met and honoured the village\u2019s guardian spirit.',
    about: 'The flat, green Red River Delta around Hà Nội is dotted with old villages. Bamboo hedges, banana trees, lotus ponds and the curved roof of the đình are part of a scene Vietnamese people know from songs and paintings.' },
  { id: 'vn-river', mech: 'river', bg: 'vnRiver', name: 'The river of Tam Cốc', place: 'Ninh Bình', len: 3600,
    fact: 'At Tam Cốc and Tràng An, boat rowers paddle visitors through rivers and caves between limestone peaks, and some row with their feet! The Tràng An landscape is a UNESCO World Heritage Site.',
    about: 'South of Hà Nội, the Ngô Đồng River winds between towering limestone peaks and rice fields. The area is sometimes called the Hạ Long Bay on land.' },
  { id: 'vn-hagiang', mech: 'peaks', bg: 'vnHaGiang', name: 'The Đồng Văn karst plateau', place: 'Hà Giang, at Vietnam\u2019s northern tip', len: 2800,
    fact: 'The Mã Pí Lèng Pass winds high above the Nho Quế River on the Đồng Văn Karst Plateau, a UNESCO Global Geopark.',
    about: 'In Vietnam\u2019s far north, near the border with China, jagged grey limestone mountains rise above deep gorges. In autumn the valleys bloom with pink and white buckwheat flowers.' },
  { id: 'vn-hoian', mech: 'town', bg: 'vnHoiAn', name: 'Hội An Ancient Town', place: 'Hội An, central Vietnam', len: 2600,
    fact: 'Hội An was a busy trading port for centuries. It is famous for its silk lanterns and its Japanese Covered Bridge, and the old town is a UNESCO World Heritage Site.',
    about: 'Hội An\u2019s yellow-walled shops and wooden houses line the Thu Bồn River. Every month, on the night of the full moon, the town turns off its electric lights and glows with lanterns.' },
  { id: 'vn-hue', mech: 'palace', bg: 'vnHue', name: 'The Jade Emperor\u2019s palace', place: 'In the clouds above the Imperial City of Huế', len: 2200,
    fact: 'Huế was the capital of Vietnam\u2019s last dynasty, the Nguyễn, from 1802 to 1945. Its monuments are a UNESCO World Heritage Site.',
    about: 'In Vietnamese, the Jade Emperor is called Ngọc Hoàng. In this telling his palace floats above Huế, whose Imperial City has red and gold gates, moats and lotus ponds.' }
];
const VN_STORY = {
  'vn-sapa': { all: 'Ngọc Hoàng, the Jade Emperor, announced a great race. The first twelve animals to cross the river and reach his palace would each give their name to a year. Off they went, through the rice terraces of Sa Pa!',
    rat: 'You are the smallest animal in the race, and the cleverest. The Water Buffalo is big, kind and a strong swimmer. Stay close to it.',
    buffalo: 'You are not fast, but you are strong and patient, and you love the water. You set off before sunrise.',
    vcat: 'You are quick and clever, and unlike most cats, you are not afraid of a little water. Today you will prove it!',
    dragon: 'You could fly straight to the palace. But down below, the farmers\u2019 fields are dry...' },
  'vn-village': { all: 'The path runs through a village in the Red River Delta, past bamboo hedges, lotus ponds and the curved roof of the đình, the village communal house.',
    pig: 'Mmm, what is that smell? Someone in the village is cooking. Your tummy rumbles.' },
  'vn-river': { all: 'Now comes the hardest part: the great river, winding between the limestone peaks of Tam Cốc. Every animal must find its own way across.',
    rat: 'You cannot swim this river alone. The kind Water Buffalo is wading in. Maybe it will carry you?',
    buffalo: 'A tiny voice squeaks behind you. It is the Rat, asking for a ride.',
    vcat: 'This is your moment! Other cats would turn back, but you dive in and swim with all your might.',
    tiger: 'You are strong, but the current is stronger. Swim with all your might!',
    goat: 'You do not like getting wet. Luckily, the Rooster has found a raft, and the Monkey is clearing the way!',
    dog: 'The water is cool and sparkling. Just a quick splash would not hurt...' },
  'vn-hagiang': { all: 'On the far bank, the trail climbs the Đồng Văn karst plateau, where the road twists along the edge of deep gorges. Mind the gaps!',
    horse: 'You are galloping well ahead. But something is tickling your hoof...', snake: 'You are coiled tight around the Horse\u2019s hoof. It has no idea you are there. Shh!' },
  'vn-hoian': { all: 'The race rushes through Hội An, past yellow walls and glowing silk lanterns. The palace is close now!' },
  'vn-hue': { all: 'The Jade Emperor\u2019s palace floats in the clouds above Huế. One last dash! Who will reach the gate first?',
    rat: 'The Water Buffalo is almost at the gate. Leap off and dash for the finish!', snake: 'The gate is right ahead. Uncoil and surprise the Horse!' }
};
const VN_MOMENTS = {
  dragon: [{ r: 0, f: .45, dur: 4, say: 'Rain for the farmers!' }], pig: [{ r: 1, f: .5, dur: 3, say: 'Something smells good!' }, { r: 5, f: .3, dur: 4, say: 'Zzz...' }],
  dog: [{ r: 2, f: .45, dur: 4, say: 'Splash! So fun!' }], tiger: [{ r: 2, f: .3, dur: 0, say: 'This current is strong!' }], vcat: [{ r: 2, f: .2, dur: 0, say: 'I can swim!' }],
  monkey: [{ r: 2, f: .4, dur: 0, say: 'Clearing the weeds!' }], rooster: [{ r: 2, f: .85, dur: 0, say: 'Land ahoy!' }], goat: [{ r: 2, f: .15, dur: 0, say: 'All aboard the raft!' }],
  horse: [{ r: 3, f: .5, dur: 0, say: 'Nobody is faster!' }], buffalo: [{ r: 2, f: .05, dur: 0, say: 'Hop on, little Rat.' }]
};
const VN_CHOICES = {
  buffalo: { r: 2, f: 0, q: 'A tiny Rat asks to ride on your back across the river. Will you carry it?', a: [{ t: 'Hop on, little friend', flag: 'carry' }, { t: 'Sorry, not today', flag: 'noCarry' }] },
  dragon: CN.choices.dragon, dog: CN.choices.dog, pig: { r: 1, f: .45, q: 'Someone in the village is cooking, and it smells wonderful. Stop for a snack?', a: [{ t: 'Yes, please!', flag: 'feast', pause: 2, boost: 6 }, { t: 'Keep running', flag: 'noFeast' }] }
};

// ---------- Japanese telling (Shōgatsu) ----------
const JP_NAMES = { rat: ['子', 'ne'], ox: ['丑', 'ushi'], tiger: ['寅', 'tora'], rabbit: ['卯', 'u'], dragon: ['辰', 'tatsu'], snake: ['巳', 'mi'],
  horse: ['午', 'uma'], goat: ['未', 'hitsuji'], monkey: ['申', 'saru'], rooster: ['酉', 'tori'], dog: ['戌', 'inu'], pig: ['亥', 'i'] };
const JP_SWAP = { goat: 'sheep', pig: 'boar' };
const JP_ANIMALS = CN.animals.map(a => {
  const [kj, rd] = JP_NAMES[a.id], base = { han: kj, py: rd, friends: a.friends.map(f => JP_SWAP[f] || f) };
  if (a.id === 'rat') return clone(a, Object.assign(base, {
    legend: 'The Rat tricked the Cat into thinking the greeting was on January 2. Then it quietly climbed onto the Ox\u2019s back, rode all night, and jumped down at the gate to greet the god first.',
    intro: 'A god has written to all the animals: the first twelve to greet him on New Year\u2019s morning will each be king for a year. Your friend the Cat did not read the letter, and it is asking you which day it is...',
    end: 'In the Japanese legend, the Rat rode on the Ox\u2019s back and jumped down to greet the god first.' }));
  if (a.id === 'ox') return clone(a, Object.assign(base, {
    legend: 'The Ox knew it was slow, so it set out at midnight. It walked all night and reached the gate first, but the Rat, riding secretly on its back, jumped down ahead of it. The Ox came second.',
    other: 'In the Chinese telling, the Ox knowingly carries the Rat across a river. In the Japanese telling, the Ox never notices the Rat riding on its back.',
    intro: 'You are slow, so you set out at midnight, while the others are still asleep. Something light has just landed on your back... probably a leaf.',
    end: 'In the Japanese legend, the Ox set out at midnight and came second, never knowing the Rat was on its back.' }));
  if (a.id === 'goat') return clone(a, Object.assign(base, { id: 'sheep', name: 'Sheep', get legend() { return 'The gentle Sheep walked steadily all night and came eighth.'; },
    other: 'In Japan the eighth animal is the Sheep (hitsuji). In China the same character can mean a goat, sheep or ram.', get fact() { return 'Sheep were rare in old Japan, but the Sheep has always been the eighth animal of the Japanese zodiac.'; },
    get end() { return 'In the Japanese legend, the Sheep came eighth.'; } }));
  if (a.id === 'pig') return clone(a, Object.assign(base, { id: 'boar', name: 'Wild boar', short: 'Boar', traits: ['Brave', 'Determined', 'Honest'],
    legend: 'The Wild Boar charged straight ahead, as wild boars do, and came twelfth.',
    other: 'In Japan the twelfth animal is the Wild Boar (inoshishi) rather than the Pig.',
    fact: 'The Japanese saying \u732a\u7a81\u731b\u9032 (chototsu m\u014dshin), "rushing ahead like a wild boar", describes charging straight at a goal without stopping.',
    intro: 'You do not like to turn or stop. Once you start running, you charge straight ahead!',
    end: 'In the Japanese legend, the Wild Boar charged in twelfth.' }));
  if (a.id === 'snake') return clone(a, Object.assign(base, { ab: 'swim', abN: 'Slither', abD: 'Slither through the water at top speed.', legend: 'The Snake slithered quietly along all night and came sixth.', other: 'In the Chinese telling the Snake hides on the Horse\u2019s hoof.', intro: 'You have no legs, but you are quick and quiet. Slither along, and do not let the others leave you behind!', end: 'In the Japanese legend, the Snake came sixth.' }));
  if (a.id === 'horse') return clone(a, Object.assign(base, { legend: 'The Horse galloped hard and came seventh.', other: 'In the Chinese telling a Snake hides on the Horse\u2019s hoof.', intro: 'You are the fastest runner on land. The god\u2019s hall is far, but you love to gallop!', end: 'In the Japanese legend, the Horse came seventh.' }));
  if (a.id === 'monkey') return clone(a, Object.assign(base, { legend: 'The Monkey and the Dog quarrelled all the way to the god\u2019s hall, so the Rooster walked between them to keep the peace. That is why the Monkey, the Rooster and the Dog come ninth, tenth and eleventh.', end: 'In the Japanese legend, the Monkey came ninth.' }));
  if (a.id === 'rooster') return clone(a, Object.assign(base, { legend: 'The Rooster walked between the quarrelling Monkey and Dog to keep them apart, and came tenth.', end: 'In the Japanese legend, the Rooster came tenth.' }));
  if (a.id === 'dog') return clone(a, Object.assign(base, { legend: 'The Dog quarrelled with the Monkey all the way, with the Rooster walking between them, and came eleventh.',
    fact: 'In Japanese, people who never get along are said to be "like the dog and the monkey" (ken\u2019en no naka).', end: 'In the Japanese legend, the Dog came eleventh.' }));
  if (a.id === 'tiger') return clone(a, Object.assign(base, { legend: 'In our story the Tiger padded quietly through the dark. It was third to greet the god.', other: 'In the Chinese telling the Tiger fights a strong river current.', intro: 'You are the strongest animal in the race. The god\u2019s hall is far away, so you set off before dawn.', end: 'In the Japanese legend, the Tiger came third.' }));
  if (a.id === 'rabbit') return clone(a, Object.assign(base, { legend: 'In our story the Rabbit hopped along through the night. It was fourth to greet the god.', other: 'In the Chinese telling the Rabbit crosses a river on stepping stones.', intro: 'You can hop higher than anyone. In our game there is a river on the way, with stones to hop on...', end: 'In the Japanese legend, the Rabbit came fourth.' }));
  if (a.id === 'dragon') return clone(a, Object.assign(base, { legend: 'In our story the Dragon flew over the mountains. It was fifth to greet the god.', other: 'In the Chinese telling the Dragon stops to make rain for the farmers.', intro: 'You can fly, and the god\u2019s hall is high in the clouds. But in our game the rice fields below are dry...', end: 'In the Japanese legend, the Dragon came fifth.' }));
  return clone(a, base);
});
const JP_REGIONS = [
  { id: 'jp-fuji', mech: 'terraces', bg: 'jpFuji', name: 'Tea fields below Mount Fuji', place: 'Shizuoka', len: 2600,
    fact: 'Mount Fuji, at 3,776 metres, is Japan\u2019s highest mountain. The tea fields of Shizuoka at its foot grow much of Japan\u2019s green tea.',
    about: 'Neat rows of rounded tea bushes cover the hills of Shizuoka, with the snowy cone of Mount Fuji rising behind them. Fuji is a sacred mountain and a UNESCO World Heritage Site.' },
  { id: 'jp-bamboo', mech: 'bamboo', bg: 'jpBamboo', name: 'Arashiyama bamboo grove', place: 'Kyoto', len: 2600,
    fact: 'The path through the Sagano bamboo grove in Arashiyama, on the western edge of Kyoto, is lined with towering stalks that creak and rustle in the wind.',
    about: 'Bamboo grows fast and tall in Kyoto\u2019s hills. Low fences woven from brushwood line the paths through the grove.' },
  { id: 'jp-river', mech: 'river', bg: 'jpRiver', name: 'The Katsura River', place: 'Arashiyama, Kyoto', len: 3600,
    fact: 'Togetsukyō, the "Moon Crossing Bridge", spans the Katsura River at Arashiyama. In autumn the hills around it turn red and gold with maple leaves.',
    about: 'Wooden boats drift on the Katsura River below forested hills. The long, low Togetsukyō bridge has been rebuilt many times over the centuries.' },
  { id: 'jp-alps', mech: 'peaks', bg: 'jpAlps', name: 'The Japanese Alps', place: 'Nagano', len: 2800,
    fact: 'The Northern Alps (the Hida Mountains) rise above 3,000 metres. Nearby, at Jigokudani, wild snow monkeys warm themselves in hot springs.',
    about: 'Jagged snowy peaks, larch forests and deep valleys make the Japanese Alps one of Japan\u2019s great hiking regions.' },
  { id: 'jp-shirakawa', mech: 'wall', bg: 'jpShirakawa', name: 'Shirakawa-gō in the snow', place: 'Gifu', len: 2600,
    fact: 'Shirakawa-gō\u2019s gasshō-zukuri farmhouses have steep thatched roofs, shaped like hands joined in prayer, to shed heavy snow. The village is a UNESCO World Heritage Site.',
    about: 'In a mountain valley that gets some of Japan\u2019s heaviest snow, families have lived for centuries in big thatched farmhouses, with rooms in the roof once used for raising silkworms.' },
  { id: 'jp-hall', mech: 'palace', bg: 'jpHall', name: 'The god\u2019s hall in the clouds', place: 'Through gates like those of Fushimi Inari, Kyoto', len: 2200,
    fact: 'Fushimi Inari Taisha in Kyoto is famous for its thousands of vermilion torii gates, each one given by a person or business.',
    about: 'Torii gates mark the entrance to Shinto shrines. In this telling, a path of vermilion torii leads up to the god\u2019s hall in the clouds.' }
];
const JP_STORY = {
  'jp-fuji': { all: 'On the last day of the year, a god wrote to all the animals: the first twelve to greet him on New Year\u2019s morning would each be king for a year. Before dawn, the animals set off, past the tea fields below Mount Fuji!',
    ox: 'You set out at midnight, while everyone else was asleep. Step by step, you pass the tea fields below Mount Fuji.',
    rat: 'You are riding quietly on the Ox\u2019s back. The Ox has no idea you are there. Shh!',
    boar: 'You charge straight ahead. Turning is for other animals!' },
  'jp-bamboo': { all: 'The path winds through the bamboo grove of Arashiyama. The tall stalks creak and rustle in the wind.' },
  'jp-river': { all: 'The Katsura River flows under the long Togetsukyō bridge, with its wooden railings. The fastest way is straight across the water!',
    tiger: 'You are strong, but the current is stronger. Swim with all your might!' },
  'jp-alps': { all: 'The path climbs into the snowy Japanese Alps. Somewhere below, snow monkeys are warming up in the hot springs. Mind the gaps!',
    monkey: 'The Dog keeps arguing with you! Luckily the Rooster walks between you.', dog: 'The Monkey keeps arguing with you! Luckily the Rooster walks between you.', rooster: 'The Monkey and the Dog will not stop quarrelling, so you walk between them to keep the peace.' },
  'jp-shirakawa': { all: 'Snow lies deep around the thatched farmhouses of Shirakawa-gō. The god\u2019s hall is close now!' },
  'jp-hall': { all: 'The sun is rising, and a path of vermilion torii gates leads up to the god\u2019s hall in the clouds. Who will greet the god first?',
    rat: 'The Ox is almost there. Jump down and dash ahead!' }
};
const JP_MOMENTS = {
  dragon: [{ r: 0, f: .45, dur: 3, say: 'Rain for the rice fields!' }], dog: [{ r: 3, f: .4, dur: 0, say: 'Grr, Monkey!' }], monkey: [{ r: 3, f: .42, dur: 0, say: 'Hmph, Dog!' }],
  rooster: [{ r: 3, f: .44, dur: 0, say: 'Now, now, you two!' }], boar: [{ r: 1, f: .5, dur: 0, say: 'Straight ahead!' }], tiger: [{ r: 2, f: .3, dur: 0, say: 'This current is strong!' }],
  rabbit: [{ r: 2, f: .2, dur: 0, say: 'Hop, hop, hop!' }], horse: [{ r: 3, f: .5, dur: 0, say: 'Nobody is faster!' }]
};
const JP_CHOICES = {
  rat: { r: 0, f: 0, q: 'Your friend the Cat did not read the god\u2019s letter. It asks you which day the New Year greeting is. What will you tell it?',
    a: [{ t: 'The truth: January 1', flag: 'toldTruth' }, { t: 'A fib: January 2', flag: 'toldFib' }] },
  dragon: { r: 0, f: .42, q: 'In our game, the rice fields below are dry. Will you stop to bring rain?', a: [{ t: 'Bring the rain', flag: 'rain', pause: 3 }, { t: 'Keep going', flag: 'noRain' }] }
};
Object.assign(ENDINGS, {
  toldTruth: 'You told the Cat the right day, and it came to the greeting too. In the legend the Rat fibbed, and that is why cats chase rats.',
  toldFib: 'You told the Cat the wrong day, just like the Rat in the legend. The Cat arrived a day too late.'
});

// ---------- Korean telling (Seollal) ----------
// The sources describe the Korean story as very close to the Chinese race, with the Sheep as the eighth animal.
// The Rat-and-Cat episode is not claimed for this telling.
const KO_NAMES = { rat: ['쥐', 'jwi'], ox: ['소', 'so'], tiger: ['호랑이', 'horangi'], rabbit: ['토끼', 'tokki'], dragon: ['용', 'yong'], snake: ['뱀', 'baem'],
  horse: ['말', 'mal'], goat: ['양', 'yang'], monkey: ['원숭이', 'wonsungi'], rooster: ['닭', 'dak'], dog: ['개', 'gae'], pig: ['돼지', 'dwaeji'] };
const KO_ANIMALS = CN.animals.map(a => {
  const [hg, rr] = KO_NAMES[a.id], base = { han: hg, py: rr, friends: a.friends.map(f => f === 'goat' ? 'sheep' : f) };
  if (a.id === 'rat') return clone(a, Object.assign(base, {
    intro: 'Okhwang Sangje, the Jade Emperor, has called a great race. You are small, but you are clever. The Ox is big, strong and kind. Stay close to it...',
    legend: 'The clever Rat rode across the river on the Ox\u2019s back, then jumped down at the finish and came first.' }));
  if (a.id === 'goat') return clone(a, Object.assign(base, { id: 'sheep', name: 'Sheep', get legend() { return 'The Sheep, the Monkey and the Rooster crossed the river together on a raft. The Sheep came eighth.'; },
    other: 'Korean uses one word, yang (양), for both the sheep and the goat, and the eighth animal is usually called the Sheep.',
    get fact() { return 'In Korean folklore the sheep is a sign of peace and gentleness, and stone sheep were placed at royal tombs to guard them.'; }, get end() { return 'In the legend, the Sheep came eighth after crossing the river on a raft with friends.'; } }));
  if (a.id === 'tiger') return clone(a, Object.assign(base, { fact: 'The tiger appears in countless Korean folk tales and paintings, often as a funny, kindly guardian, and Koreans once called their peninsula the land of tigers.' }));
  if (a.id === 'pig') return clone(a, Object.assign(base, { fact: 'In Korea, dreaming of a pig is said to bring good luck and wealth.' }));
  return clone(a, base);
});
const KO_REGIONS = [
  { id: 'ko-jeju', mech: 'terraces', bg: 'koJeju', name: 'The stone-walled fields of Jeju', place: 'Jeju Island', len: 2600,
    fact: 'Low walls of black volcanic stone wind for thousands of kilometres between Jeju\u2019s fields. Above them rises Hallasan, a volcano and South Korea\u2019s highest mountain at 1,947 metres.',
    about: 'Jeju Island, off Korea\u2019s south coast, was made by volcanoes. Farmers stacked the black basalt stones from their fields into walls that shelter crops like tangerines from the wind.' },
  { id: 'ko-bamboo', mech: 'bamboo', bg: 'koBamboo', name: 'The bamboo groves of Damyang', place: 'Damyang, South Jeolla', len: 2600,
    fact: 'Damyang is famous for its bamboo. Its Juknokwon bamboo garden has paths winding through tall, cool groves.',
    about: 'Bamboo has been grown around Damyang for centuries and woven into baskets, fans and mats. Small open pavilions called jeongja stand among the groves.' },
  { id: 'ko-han', mech: 'river', bg: 'koHan', name: 'The Han River', place: 'Seoul', len: 3600,
    fact: 'The Han River flows right through the middle of Seoul, and more than 30 bridges cross it.',
    about: 'The wide Han River has been at the heart of Korean history for 2,000 years. Pavilions once stood on the cliffs above it, where people came to enjoy the view.' },
  { id: 'ko-seorak', mech: 'peaks', bg: 'koSeorak', name: 'The peaks of Seoraksan', place: 'Gangwon', len: 2800,
    fact: 'Seoraksan\u2019s granite peaks blaze red and gold with maple leaves every autumn. The mountain area is a UNESCO Biosphere Reserve.',
    about: 'Seoraksan, near Korea\u2019s east coast, has jagged granite ridges, waterfalls and old Buddhist temples tucked into its valleys.' },
  { id: 'ko-hanok', mech: 'town', bg: 'koHanok', name: 'A hanok village', place: 'Bukchon, Seoul', len: 2600,
    fact: 'Hanok are traditional Korean houses with curved tiled roofs. Many had ondol, underfloor heating warmed by the kitchen fire.',
    about: 'In Bukchon, between two royal palaces, narrow lanes wind between hundreds of hanok. In their courtyards stand big earthenware onggi jars for kimchi and sauces.' },
  { id: 'ko-palace', mech: 'palace', bg: 'koPalace', name: 'Okhwang Sangje\u2019s palace', place: 'In the clouds above Gyeongbokgung, Seoul', len: 2200,
    fact: 'Gyeongbokgung, first built in 1395, was the main royal palace of the Joseon dynasty. Its buildings are painted in the bright dancheong patterns of green, red and blue.',
    about: 'In Korean, the Jade Emperor is Okhwang Sangje (옥황상제). In this telling his palace floats above Gyeongbokgung, with the granite peaks of Bugaksan behind it.' }
];
const KO_STORY = {
  'ko-jeju': { all: 'Okhwang Sangje, the Jade Emperor, announced a great race: the first twelve animals to reach his palace would each give their name to a year. Off they went, between the black stone walls of Jeju!',
    ox: 'You are slow, but you never give up. You set off before sunrise and keep on plodding, step after step.', dragon: 'You could fly straight to the palace. But down below, the farmers\u2019 fields are dry...',
    snake: 'You are not the fastest, but you are the sneakiest. You can hear the Horse galloping up behind you...' },
  'ko-bamboo': { all: 'The path winds through the cool bamboo groves of Damyang, past little wooden pavilions.',
    pig: 'Mmm, what is that smell? Someone has left a steaming basket of mandu dumplings by the path.' },
  'ko-han': { all: 'Now comes the hardest part: the wide Han River. Every animal must find its own way across.',
    rat: 'You cannot swim this river alone. The kind Ox is wading in. Maybe it will carry you?', ox: 'A tiny voice squeaks behind you. It is the Rat, asking for a ride.',
    tiger: 'You are strong, but the current is stronger. Swim with all your might!', rabbit: 'You cannot swim! Hop from stone to stone and log to log.',
    sheep: 'You do not like getting wet. Luckily, the Rooster has found a raft, and the Monkey is clearing the way!', dog: 'The water is cool and sparkling. Just a quick splash would not hurt...' },
  'ko-seorak': { all: 'Across the river, the trail climbs the granite peaks of Seoraksan, bright with autumn maples. Mind the gaps!',
    horse: 'You are galloping well ahead. But something is tickling your hoof...', snake: 'You are coiled tight around the Horse\u2019s hoof. It has no idea you are there. Shh!' },
  'ko-hanok': { all: 'The race rushes through a hanok village, past curved tiled roofs and courtyards full of onggi jars. The palace is close!',
    pig: 'You are so full of dumplings. Maybe just a little nap? No! Keep going!' },
  'ko-palace': { all: 'Okhwang Sangje\u2019s palace floats in the clouds above Gyeongbokgung. One last dash! Who will reach the gate first?',
    rat: 'The Ox is almost there. Jump down and dash ahead!', snake: 'The gate is right ahead. Uncoil and surprise the Horse!' }
};
const KO_MOMENTS = Object.fromEntries(Object.entries(CN.moments).map(([k, v]) => [k === 'goat' ? 'sheep' : k, v]));
const KO_CHOICES = { ox: CN.choices.ox, dragon: CN.choices.dragon, dog: CN.choices.dog,
  pig: { r: 1, f: .45, q: 'Someone has left a steaming basket of mandu dumplings by the path. Stop for a snack?', a: [{ t: 'Yum, mandu!', flag: 'feast', pause: 2, boost: 6 }, { t: 'Keep running', flag: 'noFeast' }] } };

// ---------- Kazakh telling: the mushel, and the race to see the sunrise ----------
// Sources: azh.kz "How Animals Met the Sun" and the mushel ages; e-history.kz on the mushel and the Ili River legend.
const KZ_NAMES = { rat: ['тышқан', 'tyshqan'], ox: ['сиыр', 'siyr'], tiger: ['барыс', 'barys'], rabbit: ['қоян', 'qoyan'], dragon: ['ұлу', 'ulu'], snake: ['жылан', 'zhylan'],
  horse: ['жылқы', 'zhylqy'], goat: ['қой', 'qoy'], monkey: ['мешін', 'meshin'], rooster: ['тауық', 'tauyq'], dog: ['ит', 'it'], pig: ['доңыз', 'doñyz'] };
const KZ_SWAP = { tiger: 'leopard', dragon: 'snail', goat: 'sheep', rooster: 'hen', pig: 'boar' };
const KZ_SEEN = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const KZ_ANIMALS = CN.animals.map((a, i) => {
  const [kk, lat] = KZ_NAMES[a.id], base = { han: kk, py: lat, friends: a.friends.map(f => KZ_SWAP[f] || f),
    intro: 'The animals have agreed: whoever sees the sunrise first will begin the count of years. In our game, they race east across Kazakhstan to the ridge where the sun comes up!' };
  const mk = o => { const nm = o.name || a.name, d = Object.assign({}, base);
    if (!Object.getOwnPropertyDescriptor(o, 'legend')) d.legend = 'The legend says only that the Mouse saw the sun first and the others saw it after. In the count of years, the ' + nm + ' is ' + KZ_SEEN[i] + '.';
    if (!Object.getOwnPropertyDescriptor(o, 'end')) d.end = 'In the Kazakh count of years, the ' + nm + ' is ' + KZ_SEEN[i] + '.';
    return clone(a, Object.assign(d, o)); };
  if (a.id === 'rat') return mk({ name: 'Mouse', abT: 'camel', abN: 'Climb aboard', abD: 'Press the power button when the Camel is close to climb up onto it.',
    legend: 'The animals agreed that whoever saw the sunrise first would begin the count of years. The clever Mouse climbed up the tall Camel and stood on its head, and saw the first rays of the sun before anyone else.',
    other: 'In the Chinese telling, the Rat rides across a river on the Ox\u2019s back and jumps off to win.',
    fact: 'Tyshqan, the Mouse, begins every mushel, the 12-year cycle.',
    intro: 'The animals are arguing about who should lead the years. The wise ones say: whoever sees the sunrise first will be first. You are tiny, and everyone is taller than you... but the Camel is the tallest of all.',
    end: 'In the Kazakh legend, the Mouse climbed onto the Camel\u2019s head and saw the sun first.' });
  if (a.id === 'ox') return mk({ name: 'Cow', other: 'In the Chinese telling the second animal is the Ox, which carries the Rat across the river.',
    fact: 'Kazakh herders speak of t\u00f6rt t\u00fclik, the four kinds of livestock: horses, camels, cattle and sheep.' });
  if (a.id === 'tiger') return mk({ id: 'leopard', name: 'Snow leopard', short: 'Leopard', traits: ['Brave', 'Graceful', 'Independent'], ab: 'leap', abN: 'Mountain leap', abD: 'Snow leopards are superb jumpers. Your power is a giant leap.',
    other: 'In the Chinese telling the third animal is the Tiger. Barys can mean a snow leopard or another big cat.',
    fact: 'Snow leopards live high in the Tian Shan and Altai mountains. A snow leopard appears on the coat of arms of Almaty.',
    intro: 'You are at home on high, rocky ground. The sun will rise beyond the mountains, and you can leap further than anyone!' });
  if (a.id === 'rabbit') return mk({ name: 'Hare', abN: 'Long leap', other: 'In the Chinese telling this is the Rabbit.', fact: 'Qoyan means hare. Wild hares are common on the Kazakh steppe.' });
  if (a.id === 'dragon') return mk({ id: 'snail', name: 'Snail', traits: ['Patient', 'Steady', 'Careful'], land: .92, water: .7, jump: .85, ab: 'shell', abN: 'Shell slide', abD: 'Tuck into your shell and slide along, rolling straight over anything in your way.',
    other: 'In the Chinese telling the fifth animal is the Dragon. Some scholars think the Snail came from the old Turkic name for the Dragon year, l\u016b, borrowed from the Chinese l\u00f3ng, which sounds like ulu.',
    fact: 'Ulu means snail in Kazakh. The Snail is one of the animals that makes the Kazakh cycle different from the Chinese zodiac.',
    intro: 'Everyone says you are too slow to see the sunrise. But you set off long before dawn, and you never stop.' });
  if (a.id === 'snake') return mk({ ab: 'swim', abN: 'Slither', abD: 'Slither through the water at top speed.', other: 'In the Chinese telling, the Snake hides on the Horse\u2019s hoof.', fact: 'Zhylan means snake.' });
  if (a.id === 'horse') return mk({ other: 'In the Chinese telling, a Snake hides on the Horse\u2019s hoof and gives it a fright.',
    fact: 'The horse is at the heart of Kazakh life. Some of the earliest signs of people keeping horses, about 5,500 years ago, come from the Botai culture of northern Kazakhstan, though today\u2019s horses descend from a different line.' });
  if (a.id === 'goat') return mk({ id: 'sheep', name: 'Sheep', ab: 'charge', abN: 'Steady trot', abD: 'Trot steadily ahead at extra speed.',
    get legend() { return 'The legend says only that the Mouse saw the sun first and the others saw it after. In the count of years, the Sheep is eighth.'; }, get end() { return 'In the Kazakh count of years, the Sheep is eighth.'; },
    other: 'In the Chinese telling the same character can mean a goat, sheep or ram. In Kazakhstan it is the Sheep (qoy).',
    get fact() { return 'The qoshqar m\u00fcyiz, or ram\u2019s horn, is one of the best-loved patterns on Kazakh felt rugs and carpets.'; } });
  if (a.id === 'monkey') return mk({ other: 'Monkeys do not live wild in Kazakhstan. The Monkey, meshin, is one of the animals the cycle shares with the Chinese zodiac.', fact: 'Meshin means monkey.' });
  if (a.id === 'rooster') return mk({ id: 'hen', name: 'Hen', ab: 'fly', abN: 'Flutter', abD: 'Flap your wings and flutter over trouble for a moment.', other: 'In the Chinese telling the tenth animal is the Rooster.', fact: 'Tauyq means hen.' });
  if (a.id === 'dog') return mk({ other: 'In the Chinese telling the Dog stops to splash in the river.', fact: 'The tazy, a swift sighthound, has been bred in Kazakhstan for centuries to hunt on the steppe.' });
  if (a.id === 'pig') return mk({ id: 'boar', name: 'Boar', short: 'Boar', ab: 'charge', abN: 'Boar charge', abD: 'Charge straight ahead at extra speed.', traits: ['Brave', 'Determined', 'Honest'],
    other: 'In the Chinese telling it is the Pig. In Japan, as here, it is the Wild Boar.', fact: 'Do\u00f1yz can mean a pig or a wild boar. Wild boar live in the reed beds along Kazakhstan\u2019s rivers.' });
  return mk({});
});
// The Camel: the proud thirteenth animal, left without a year.
const KZ_CAMEL = { id: 'camel', name: 'Camel', han: '\u0442\u04af\u0439\u0435', py: 't\u00fcye', el: '', yy: '', hours: '', friends: [], traits: ['Proud', 'Tall', 'Patient'],
  land: 1.1, water: .85, jump: .9, ab: 'charge', abN: 'Long stride', abD: '', outLabel: 'No year',
  legend: 'The proud Camel was sure it would see the sun first, because it was the tallest. It stood facing east and waited, but the Mouse was standing on its head and saw the sun first. The Camel was left without a year.',
  other: 'Another Kazakh tradition links the Camel to all twelve animals, giving one part of it to each, such as the ears to the Mouse and the mane to the Horse.',
  fact: 'Kazakhstan\u2019s camels are mostly Bactrian camels, with two humps, which can bear the steppe\u2019s freezing winters and hot summers.',
  intro: '', end: 'In the Kazakh legend, the Camel was too proud, and was left without a year.' };
const KZ_REGIONS = [
  { id: 'kz-steppe', mech: 'terraces', bg: 'kzSteppe', name: 'The golden steppe at dawn', place: 'Central Kazakhstan', len: 2600,
    fact: 'The Kazakh Steppe is one of the largest dry grasslands in the world. Wild tulips bloom across it in spring: tulips first grew wild in Central Asia.',
    about: 'Silvery feather grass ripples in the wind for hundreds of kilometres. Herders have moved their horses, sheep and camels across the steppe for thousands of years, and old burial mounds called kurgans dot the plain.' },
  { id: 'kz-charyn', mech: 'peaks', bg: 'kzCharyn', name: 'Charyn Canyon', place: 'Almaty Region', len: 2800,
    fact: 'Charyn Canyon is about 150 kilometres long and up to 300 metres deep. In one part, the Valley of Castles, the red rocks look like towers.',
    about: 'The Charyn River has cut a deep canyon into red sandstone. A rare grove of Sogdian ash trees, a relict of ancient forests, grows along the river.' },
  { id: 'kz-ili', mech: 'river', bg: 'kzIli', name: 'The Ili River', place: 'Almaty Region', len: 3600,
    fact: 'Another Kazakh legend says a khagan drove the animals into the Ili River, and only twelve came out safely, the Mouse first. They gave their names to the years.',
    about: 'The Ili flows from the Tian Shan mountains into Lake Balkhash. Near its banks in Altyn-Emel National Park stands the Singing Dune, a sand dune that hums in dry wind.' },
  { id: 'kz-tianshan', mech: 'wall', bg: 'kzTianshan', name: 'The Tian Shan mountains', place: 'Above Almaty', len: 2600,
    fact: 'Tall, narrow Tian Shan spruce trees grow on the slopes above Almaty. Their narrow shape helps heavy snow slide off.',
    about: 'The Tian Shan, the "Heavenly Mountains", run along Kazakhstan\u2019s border with Kyrgyzstan and China. Big Almaty Lake, bright turquoise, lies high among them.' },
  { id: 'kz-aul', mech: 'town', bg: 'kzAul', name: 'A yurt camp on the summer pasture', place: 'A jailau in the mountains', len: 2600,
    fact: 'The round crown at the top of a yurt, the shangyraq, is on the emblem of Kazakhstan. A family can put a yurt up in about an hour.',
    about: 'In summer, herders take their animals up to mountain pastures called jailau and live in felt yurts (kiyiz \u00fcy), decorated with bright patterned bands.' },
  { id: 'kz-ridge', mech: 'palace', bg: 'kzRidge', name: 'The sunrise ridge', place: 'The eastern edge of the steppe', len: 2200,
    fact: 'Nauryz, the Kazakh new year, falls at the spring equinox, when day and night are the same length. Families cook nauryz k\u00f6zhe, a soup made from seven ingredients.',
    about: 'In the legend, the animals gathered and faced east to wait for the first light of the sun. Whoever saw it first would begin the years.' }
];
const KZ_STORY = {
  'kz-steppe': { all: 'The animals have agreed: whoever sees the sunrise first will begin the count of years. In our game, off they go, east across the steppe, before dawn!',
    rat: 'Everyone is bigger than you. How will you ever see the sun first? Then the Camel strides past, tall as a tree...', snail: 'You are slow, so you set off in the dark, long before everyone else.' },
  'kz-charyn': { all: 'The way east crosses Charyn Canyon. Its red rocks look like the towers of a castle. Mind the gaps!', leopard: 'Rocks and cliffs are your home. Leap!' },
  'kz-ili': { all: 'Now comes the wide Ili River. Every animal must find its own way across.',
    rat: 'You cannot swim this river alone. The Camel is wading in, holding its head high. Maybe you can climb aboard?', dog: 'The water is cool and sparkling. Just a quick splash would not hurt...' },
  'kz-tianshan': { all: 'The trail climbs through the snowy spruce forests of the Tian Shan. Snow drifts lie across the path!' },
  'kz-aul': { all: 'The race rushes through a yurt camp on the summer pasture. Someone is frying baursak, little puffs of dough, for Nauryz. The ridge is close!' },
  'kz-ridge': { all: 'The sky turns pink and gold. One last dash to the ridge! Who will see the sun first?',
    rat: 'The Camel has stopped to stare at the sky. Climb up to its head and look east!' }
};
const KZ_MOMENTS = {};
const KZ_CHOICES = {};

// ---------- Thai telling: the race retold in Thailand, with the Naga ----------
// Thailand took its twelve animals from the Chinese cycle. Thai books tell the same race, held by Ngek Sian Hongte
// (the Jade Emperor), but the Thai cycle has its own year names and puts the Naga in the Dragon's place.
const TH_NAMES = { rat: ['ชวด', 'Chuat'], ox: ['ฉลู', 'Chalu'], tiger: ['ขาล', 'Khan'], rabbit: ['เถาะ', 'Tho'], dragon: ['มะโรง', 'Marong'], snake: ['มะเส็ง', 'Maseng'],
  horse: ['มะเมีย', 'Mamia'], goat: ['มะแม', 'Mamae'], monkey: ['วอก', 'Wok'], rooster: ['ระกา', 'Raka'], dog: ['จอ', 'Cho'], pig: ['กุน', 'Kun'] };
const TH_TXT = [[/^The Jade Emperor has called a Great Race\. The first twelve animals to reach his palace will each give their name to a year\. /, 'In our game the race ends at a golden hall in the clouds. '], [/the Jade Emperor, ruler of heaven/g, 'Ngek Sian Hongte, the Jade Emperor, ruler of heaven'], [/through the rice terraces of Yunnan/g, 'through the rice fields of the central plains'],
  [/In the misty bamboo forests of Sichuan/g, 'In the teak forests of the north'], [/Dumplings!/g, 'Sticky rice and mango!'], [/steaming dumplings/g, 'cooking sticky rice and mango'], [/Yum, dumplings!/g, 'Yum, sticky rice!'], [/dumplings/g, 'sticky rice'],
  [/Over the misty peaks of Huangshan/g, 'Over the misty peaks of Doi Inthanon'], [/Across the snowy Great Wall raced the animals/g, 'Through the old city of Sukhothai raced the animals'],
  [/The Dragon could have flown straight to the palace\./g, 'The Naga could have swum straight up the river to the palace.'], [/A kind puff of breath from the Dragon blew the log/g, 'A kind wave from the Naga pushed the log'],
  [/the Dragon flew in fifth/g, 'the Naga swept in fifth'], [/A puff of wind from the Dragon blew the log/g, 'A wave from the Naga pushed the log'], [/the great river/g, 'the Chao Phraya River'], [/The great river/g, 'The Chao Phraya River'],
  [/rice terraces/g, 'rice fields'], [/Dragon/g, 'Naga'], [/palace/g, 'golden hall'], [/\{N\}/g, 'Goat'], [/the Jade Emperor(?!, ruler)/g, 'Ngek Sian Hongte'], [/The Jade Emperor/g, 'Ngek Sian Hongte']];
const thx = t => TH_TXT.reduce((a, [x, y]) => a.replace(x, y), t);
const TH_FACT = {
  rat: 'The Thai year names, such as Chuat for the Rat, are not the everyday Thai words for the animals. Thailand took them from Khmer, and scholars think the Khmer names came from an older language of the region.',
  ox: 'Oxen and water buffalo ploughed Thailand\u2019s rice fields for hundreds of years. Thailand is still one of the world\u2019s biggest growers of rice.',
  tiger: 'Wild tigers still live in the forests of western Thailand, in the Thungyai and Huai Kha Khaeng wildlife sanctuaries, a UNESCO World Heritage Site.',
  rabbit: 'Thais, like people in China, Japan and India, see a rabbit in the Moon.',
  snake: 'In Thailand the sixth year, Maseng, is the year of the little snake (ngu lek), and the fifth is the year of the big snake (ngu yai), shown as a Naga.',
  horse: 'Mamia is the Thai name for the horse year.',
  goat: 'Mamae is the Thai name for the goat year. In Thailand the eighth animal is the Goat.',
  monkey: 'Hanuman, the white monkey warrior of the Ramakien, Thailand\u2019s national epic, is one of Thailand\u2019s best-loved heroes.',
  rooster: 'The red junglefowl, the wild ancestor of the farm chicken, still lives in Thailand\u2019s forests.',
  dog: 'The Thai Ridgeback is a native Thai dog with a ridge of hair growing backwards along its spine.',
  pig: 'Kun is the Thai name for the pig year.' };
const TH_ANIMALS = CN.animals.map(a => {
  const [th, rm] = TH_NAMES[a.id], base = { han: th, py: rm, friends: a.friends.map(f => f === 'dragon' ? 'naga' : f), fact: TH_FACT[a.id],
    legend: thx(a.legend), intro: thx(a.intro).replace(/ Your friend the Cat asked you to wake it up this morning\.\.\./, ' The Ox is big, strong and kind. Stay close to it...'), end: thx(a.end),
    other: 'In the Chinese telling: ' + a.other.replace(/^./, m => m.toLowerCase()) };
  if (a.id === 'rat') base.other = 'In the Chinese telling the Rat also tricks the Cat out of the race.';
  if (a.id === 'goat') return clone(a, Object.assign(base, { name: 'Goat', legend: 'The Goat, the Monkey and the Rooster found a raft and crossed the river together. The Goat came eighth.', end: 'In the legend, the Goat came eighth after crossing the river on a raft with friends.',
    other: 'In China the same character can mean a goat, a sheep or a ram. In Thailand the eighth animal is the Goat.', intro: 'The river is wide and you do not like getting wet. Luckily, you have friends, and the Rooster has found a raft...' }));
  if (a.id === 'dragon') return clone(a, Object.assign(base, { id: 'naga', name: 'Naga', traits: ['Generous', 'Powerful', 'Protective'], water: 1.2, ab: 'swim', abN: 'Serpent of the waters', abD: 'You are at home in water. Your power is a fast, powerful swim.',
    legend: 'Everyone expected the Naga, a great serpent of the waters, to win. But it stopped to bring rain to a village whose rice was dying, then pushed the Rabbit\u2019s log to shore with a wave. It came fifth.',
    other: 'In the Chinese telling the fifth animal is the Dragon. In Thailand the fifth year, Marong, is the year of the big snake, shown as a Naga.',
    fact: 'In Thai belief nagas live in rivers and bring the rain. Thai almanacs say how many nagas will "give water" each year, a traditional forecast of the rains, and naga stair rails guard the steps of many temples.',
    intro: 'You could win this race easily: no one swims like a Naga. But the farmers on the plains are looking up at a cloudless sky, and their rice is dry...', end: 'In the legend, the Naga came fifth because it stopped to help others.' }));
  return clone(a, base);
});
const TH_REGIONS = [
  { id: 'th-plains', mech: 'terraces', bg: 'thPlains', name: 'Rice fields of the central plains', place: 'Ayutthaya', len: 2600,
    fact: 'Ayutthaya was the capital of Siam for over 400 years. Its ruined temples and prangs are a UNESCO World Heritage Site.',
    about: 'Flat green rice fields stretch across Thailand\u2019s central plains, dotted with tall sugar palms whose sap is boiled into palm sugar.' },
  { id: 'th-teak', mech: 'bamboo', bg: 'thTeak', name: 'A teak forest', place: 'Lampang', len: 2600,
    fact: 'For centuries elephants hauled teak logs out of northern Thailand\u2019s forests. Today the Thai Elephant Conservation Center near Lampang cares for them.',
    about: 'Teak trees grow tall and straight in the northern hills, with huge leaves. Their hard, golden wood was used for temples, houses and boats.' },
  { id: 'th-river', mech: 'river', bg: 'thRiver', name: 'The Chao Phraya River', place: 'Bangkok', len: 3600,
    fact: 'Wat Arun, the Temple of Dawn, stands on the bank of the Chao Phraya in Bangkok. Its tall prang is covered in pieces of coloured porcelain.',
    about: 'The Chao Phraya is Thailand\u2019s great river. Long-tail boats, with their engines on long poles, zip along it past houses on stilts.' },
  { id: 'th-doi', mech: 'peaks', bg: 'thDoi', name: 'Doi Inthanon', place: 'Chiang Mai', len: 2800,
    fact: 'Doi Inthanon, at 2,565 metres, is the highest mountain in Thailand. Two royal chedis stand near its misty summit.',
    about: 'Cloud forest, mossy trees and waterfalls cover Doi Inthanon, high above the rice fields of the north.' },
  { id: 'th-sukhothai', mech: 'town', bg: 'thSukhothai', name: 'The old city of Sukhothai', place: 'Sukhothai', len: 2600,
    fact: 'Sukhothai was the capital of one of the first Thai kingdoms, in the 13th century. Its lotus-bud chedis and ponds are a UNESCO World Heritage Site.',
    about: 'Old brick chedis shaped like lotus buds rise beside ponds of lotus flowers in the ruins of Sukhothai.' },
  { id: 'th-hall', mech: 'palace', bg: 'thHall', name: 'The golden hall in the clouds', place: 'In the clouds above Bangkok', len: 2200,
    fact: 'Thai temple roofs rise in steep tiers, with golden chofa finials curling up from the peak like birds\u2019 heads.',
    about: 'In our game a golden hall with a Thai roof floats in the clouds at the end of the course.' }
];
const TH_STORY = {
  'th-plains': { all: 'In our game the race starts at dawn, and ends at a golden hall in the clouds. Off go the animals, across the rice fields!',
    rat: 'You are the smallest animal in the race, but also the cleverest. The Ox is big and strong. Stay close to it.', ox: 'You are slow, but you never give up. You set off before sunrise.',
    naga: 'You could swim straight up the river to the hall. But the farmers\u2019 rice fields are cracked and dry...' },
  'th-teak': { all: 'The path winds through a tall teak forest, where elephants are hauling logs.', pig: 'Mmm, what is that smell? Someone is cooking sticky rice and mango. Your tummy rumbles.' },
  'th-river': { all: 'Now comes the hardest part: the wide Chao Phraya River, busy with long-tail boats. Every animal must find its own way across.',
    rat: 'You cannot swim this river alone. The kind Ox is wading in. Maybe it will carry you?', ox: 'A tiny voice squeaks behind you. It is the Rat, asking for a ride.',
    tiger: 'You are strong, but the current is stronger. Swim with all your might!', rabbit: 'Rabbits cannot swim! Hop from stone to stone and log to log.',
    naga: 'This is your river! But the little Rabbit is clinging to a log. One wave from you could push it safely to shore.', goat: 'You do not like getting wet. Luckily, the Rooster has found a raft, and the Monkey is clearing the way!',
    dog: 'The water is cool and sparkling. Just a quick splash would not hurt...' },
  'th-doi': { all: 'Across the river, the trail climbs the misty slopes of Doi Inthanon, high above the clouds. Mind the gaps!',
    horse: 'You are galloping well ahead. But something is tickling your hoof...', snake: 'You are coiled tight around the Horse\u2019s hoof. It has no idea you are there. Shh!' },
  'th-sukhothai': { all: 'The race rushes through the old city of Sukhothai, past lotus-bud chedis and ponds full of lotus flowers. The golden hall is close!',
    pig: 'You are so full of sticky rice. Maybe just a little nap? No! Keep going!' },
  'th-hall': { all: 'The golden hall floats in the clouds. One last dash! Who will reach it first?',
    rat: 'The Ox is almost at the hall. Leap off and dash for the finish!', snake: 'The hall is right ahead. Uncoil and surprise the Horse!' }
};
const TH_MOMENTS = Object.fromEntries(Object.entries(CN.moments).map(([k, v]) => [k === 'dragon' ? 'naga' : k, k === 'dragon' ? [{ r: 0, f: .45, dur: 4, say: 'Rain for the farmers!' }, { r: 2, f: .7, dur: 0, say: 'A wave for Rabbit!' }] : v.map(m => Object.assign({}, m, { say: m.say === 'Dumplings!' ? 'Sticky rice!' : m.say }))]));
const TH_CHOICES = { ox: CN.choices.ox, dog: CN.choices.dog, naga: CN.choices.dragon && Object.assign({}, CN.choices.dragon, { q: thx(CN.choices.dragon.q) }),
  pig: { r: 1, f: .45, q: 'Someone is cooking sticky rice and mango by the path. Stop for a snack?', a: [{ t: 'Yum, sticky rice!', flag: 'feast', pause: 2, boost: 6 }, { t: 'Keep running', flag: 'noFeast' }] } };

// Birth-year relic temples (phra that pracham pi koet): a Lanna and Thai Buddhist belief that each year's animal
// has its own relic stupa to visit. Source: thailand.go.th "Temples of the year of birth"; Doi Tung for the Elephant year.
const TH_TEMPLES = { rat: 'Phra That Si Chom Thong, Chiang Mai', ox: 'Phra That Lampang Luang, Lampang', tiger: 'Phra That Cho Hae, Phrae', rabbit: 'Phra That Chae Haeng, Nan',
  naga: 'Wat Phra Sing, Chiang Mai', snake: 'the great stupa at Bodh Gaya, India (or its copy at Wat Analayo Thipphayaram, Phayao)', horse: 'the Shwedagon Pagoda, Myanmar (or its copy in Tak Province)',
  goat: 'Phra That Doi Suthep, Chiang Mai', monkey: 'Phra That Phanom, Nakhon Phanom', rooster: 'Phra That Hariphunchai, Lamphun',
  dog: 'Phra Ket Kaeo Chulamani in the Tavatimsa heaven (or Wat Ket Karam, Chiang Mai)', pig: 'Phra That Doi Tung, Chiang Rai', elephant: 'Phra That Doi Tung, Chiang Rai' };

// ---------- Lanna telling: northern Thailand, where the Elephant takes the Pig's place ----------
const LN_ANIMALS = TH_ANIMALS.map(a => {
  const ln = { ox: ['ฉลู · เป้า*', 'Chalu; in Lanna, Pao*'], tiger: ['ขาล · ยี**', 'Khan; in Lanna, Yi**'] }[a.id];
  if (a.id !== 'pig') return clone(a, Object.assign({ friends: a.friends.map(f => f === 'pig' ? 'elephant' : f) }, ln ? { han: ln[0], py: ln[1] } : {}));
  return clone(a, { id: 'elephant', name: 'Elephant', han: 'ช้าง', py: 'Chang', traits: ['Gentle', 'Wise', 'Strong'], land: .95, water: 1.0, jump: .85, ab: 'charge', abN: 'Elephant stride', abD: 'Stride ahead on your great strong legs at extra speed.',
    friends: ['rabbit', 'goat'],
    legend: 'In northern Thailand the twelfth year belongs to the Elephant. In our story the gentle Elephant stopped to bathe in the cool river, as elephants love to do, and came twelfth.',
    other: 'In the Chinese and Thai cycles the twelfth animal is the Pig. In the old Lanna kingdom of northern Thailand it is often the Elephant.',
    fact: 'The elephant is Thailand\u2019s national animal. Elephants worked for centuries in the northern forests, and Thailand celebrates National Elephant Day on March 13.',
    intro: 'You are the biggest animal in the race, and the gentlest. You do not need to rush: your long legs cover the ground. But that river does look cool...',
    end: 'In northern Thailand, the twelfth year belongs to the Elephant.' });
});
const LN_REGIONS = [
  { id: 'ln-fields', mech: 'terraces', bg: 'lnFields', name: 'Rice fields of the Chiang Mai valley', place: 'Chiang Mai', len: 2600,
    fact: 'Lanna farmers kept their rice in raised wooden barns, and the tops of old Lanna houses are crossed by carved V-shaped boards called kalae.',
    about: 'Green rice fields fill the wide valley of the Ping River around Chiang Mai, the old capital of the Lanna kingdom, with forested mountains all around.' },
  { id: 'ln-forest', mech: 'bamboo', bg: 'thTeak', name: 'A hill forest', place: 'Chiang Rai', len: 2600,
    fact: 'For centuries elephants worked in northern Thailand\u2019s forests, carrying teak logs down to the rivers.',
    about: 'Teak and bamboo cover the steep hills of the north, where mist hangs in the valleys every morning.' },
  { id: 'ln-mekong', mech: 'river', bg: 'lnMekong', name: 'The Mekong at the Golden Triangle', place: 'Chiang Saen, Chiang Rai', len: 3600,
    fact: 'At the Golden Triangle, the Ruak River meets the Mekong, where Thailand, Laos and Myanmar meet.',
    about: 'The wide brown Mekong flows past the old Lanna city of Chiang Saen on its long way from the Tibetan Plateau to the sea in Vietnam.' },
  { id: 'ln-suthep', mech: 'peaks', bg: 'lnSuthep', name: 'Doi Suthep', place: 'Chiang Mai', len: 2800,
    fact: 'Wat Phra That Doi Suthep\u2019s golden chedi shines on the mountain above Chiang Mai. A long stairway guarded by naga rails climbs up to it. It is the birth-year temple for the Goat.',
    about: 'Forested Doi Suthep rises right behind the city of Chiang Mai. On a clear day you can see the whole valley from its temple.' },
  { id: 'ln-city', mech: 'town', bg: 'lnCity', name: 'The old city of Chiang Mai', place: 'Chiang Mai', len: 2600,
    fact: 'Chiang Mai was founded in 1296 as the capital of Lanna. Its old city is still surrounded by a square moat. At Songkran, people build little sand chedis at temples and decorate them with paper flags called tung.',
    about: 'Lanna temples have low, sweeping roofs in layers, carved gables and gilded doors. Wat Phra Sing, in the old city, is the birth-year temple for the Naga.' },
  { id: 'ln-hall', mech: 'palace', bg: 'thHall', name: 'The golden hall in the clouds', place: 'Above Doi Tung, Chiang Rai', len: 2200,
    fact: 'Phra That Doi Tung, on a mountain in Chiang Rai, is the birth-year temple for the twelfth year: the Pig, or in Lanna, the Elephant.',
    about: 'In our game a golden hall floats in the clouds above the mountains of the far north.' }
];
const LN_STORY = {
  'ln-fields': { all: 'In our game the race starts at dawn, and ends at a golden hall in the clouds. Off go the animals, across the rice fields of the Chiang Mai valley!',
    rat: TH_STORY['th-plains'].rat, ox: TH_STORY['th-plains'].ox, naga: TH_STORY['th-plains'].naga, elephant: 'You are big and strong, and in no hurry. Your long legs carry you along.' },
  'ln-forest': { all: 'The path winds through the misty hill forests of Chiang Rai, where elephants once carried teak logs.' },
  'ln-mekong': { all: 'Now comes the hardest part: the wide Mekong River. Every animal must find its own way across.',
    rat: TH_STORY['th-river'].rat.replace('this river', 'the Mekong'), ox: TH_STORY['th-river'].ox, tiger: TH_STORY['th-river'].tiger, rabbit: TH_STORY['th-river'].rabbit, naga: TH_STORY['th-river'].naga,
    goat: TH_STORY['th-river'].goat, dog: TH_STORY['th-river'].dog, elephant: 'The water is cool, and you love a bath. Just a quick splash and a spray with your trunk...' },
  'ln-suthep': { all: 'The trail climbs Doi Suthep, past the golden chedi on the mountain. Mind the gaps!', horse: TH_STORY['th-doi'].horse, snake: TH_STORY['th-doi'].snake },
  'ln-city': { all: 'The race rushes through the old city of Chiang Mai, past Lanna temples and sand chedis decorated with paper flags. The golden hall is close!' },
  'ln-hall': { all: TH_STORY['th-hall'].all, rat: TH_STORY['th-hall'].rat, snake: TH_STORY['th-hall'].snake }
};
const LN_MOMENTS = Object.fromEntries(Object.entries(TH_MOMENTS).filter(([k]) => k !== 'pig').concat([['elephant', [{ r: 2, f: .5, dur: 4, say: 'Bath time!' }]]]));
const LN_CHOICES = { ox: TH_CHOICES.ox, dog: TH_CHOICES.dog, naga: TH_CHOICES.naga,
  elephant: { r: 2, f: .4, q: 'The river is cool and you love a bath. Stop for a quick splash?', a: [{ t: 'Splash!', flag: 'splash', pause: 2, boost: 6 }, { t: 'Keep going', flag: 'noSplash' }] } };

// ---------- Tibetan telling (Losar) ----------
// Losar by the Phugpa calendar, after S. Janson, "Tibetan Calendar Mathematics" (epoch E806). Checked against his table.
// The story follows "Why Cat Is Not in the Twelve-Year Cycle" (Bu bzhi, Qinghai Popular Literature 4, 1986; Tibetan and Himalayan Library).
const PHUGPA = (() => {
  const m1 = 167025 / 5656, m0 = 2015501 + 4783 / 5656, s1 = 65 / 804, s0 = 743 / 804, a1 = 253 / 3528, a0 = 475 / 3528, frac = x => x - Math.floor(x);
  const tab = (T, half) => x => { const P = 2 * half; x = ((x % P) + P) % P; let sg = 1; if (x >= half) { x -= half; sg = -1; } if (x > half / 2) x = half - x;
    const i = Math.floor(x), f = x - i; return sg * (T[i] + (i + 1 < T.length ? (T[i + 1] - T[i]) * f : 0)); };
  const moonTab = tab([0, 5, 10, 15, 19, 22, 24, 25], 14), sunTab = tab([0, 6, 10, 11], 6);
  const trueJD = (d, n) => n * m1 + d * m1 / 30 + m0 + moonTab(28 * frac(n * a1 + d / 28 + a0)) / 60 - sunTab(12 * frac(n * s1 + d * s1 / 30 + s0 - .25)) / 60;
  const jdToMD = J => { const a = J + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return md(m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1); };
  const cache = {};
  // Losar of the year that begins in Gregorian year Y: the day after day 30 of the regular 12th month of the year before.
  return { losar: Y => cache[Y] || (cache[Y] = jdToMD(Math.floor(trueJD(30, Math.floor((67 * (12 * (Y - 1 - 806) + 9) + 78) / 65))) + 1)) };
})();
const BO_NAMES = { rat: ['བྱི་བ་', 'jiwa'], ox: ['གླང་', 'lang'], tiger: ['སྟག་', 'tak'], rabbit: ['ཡོས་', 'yö'], dragon: ['འབྲུག་', 'druk'], snake: ['སྦྲུལ་', 'drul'],
  horse: ['རྟ་', 'ta'], goat: ['ལུག་', 'luk'], monkey: ['སྤྲེལ་', 'trel'], rooster: ['བྱ་', 'ja'], dog: ['ཁྱི་', 'khyi'], pig: ['ཕག་', 'pak'] };
const BO_SEEN = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const BO_FACT = {
  ox: 'On the high plateau, the yak, a shaggy cousin of the ox, gives Tibetan families milk, butter, wool and leather, and carries their loads.',
  tiger: 'Tigers live in the forests below the Himalaya, in Bhutan, Nepal and India. In Bhutan they have been seen high in the mountains.',
  rabbit: 'In a Buddhist story told across Asia, a kind hare offered itself as food to a hungry traveller, and its picture was placed in the Moon.',
  dragon: 'Bhutan\u2019s own name for itself, Druk Yul, means the Land of the Thunder Dragon, and a dragon is on its flag.',
  snake: 'Drul is the Tibetan word for snake.',
  horse: 'Lungta, "wind horse", prayer flags show a horse carrying a jewel. Their prayers are said to be carried away on the wind.',
  goat: 'Herders drive great flocks of sheep and goats across the high pastures, and spin their wool into thread for blankets and clothes.',
  monkey: 'An old Tibetan story says the Tibetan people are descended from a monkey and a rock ogress.',
  rooster: 'In the Tibetan cycle the tenth year is simply the Bird (ja), often shown as a rooster. In this game it is drawn as a Himalayan monal, a bright pheasant of the high mountains.',
  dog: 'Big, shaggy Tibetan mastiffs have guarded nomads\u2019 tents and herds for centuries.',
  pig: 'Pak is the Tibetan word for pig.' };
const BO_ANIMALS = CN.animals.map((a, i) => {
  const [bo, ph] = BO_NAMES[a.id], o = { han: bo, py: ph, friends: a.friends.map(f => ({ goat: 'sheep', rooster: 'bird' }[f] || f)), fact: BO_FACT[a.id] || a.fact,
    intro: 'On the last day of the year, a god has told all the animals: come and wish me a happy New Year on the morning of the first day. Whoever arrives first will be king of the animals for a year.' };
  const nm = { rat: 'Mouse', rabbit: 'Hare', goat: 'Sheep', rooster: 'Bird' }[a.id] || a.name;
  o.legend = 'The ' + nm + ' was ' + BO_SEEN[i] + ' to reach the god\u2019s palace on New Year\u2019s morning.'; o.end = 'In the Tibetan story, the ' + nm + ' came ' + BO_SEEN[i] + '.';
  o.other = { rat: 'In the Chinese telling the Rat rides across a river on the Ox\u2019s back.', ox: 'In the Chinese telling the Ox knowingly carries the Rat. In the Tibetan story it never notices the Mouse.' }[a.id] || 'The Tibetan story does not say how the ' + nm + ' made its way to the palace.';
  if (a.id === 'rat') Object.assign(o, { name: 'Mouse', legend: 'The Mouse told the Cat the wrong day. Then it hid on the slow Ox\u2019s back, and when the palace gate opened on New Year\u2019s morning it jumped down and bowed to the god first.',
    fact: 'Jiwa, the Mouse, begins every twelve-year cycle.', intro: o.intro + ' Your friend the Cat has forgotten which day it is, and is asking you...', end: 'In the Tibetan story, the Mouse hid on the Ox\u2019s back and jumped down to greet the god first.' });
  if (a.id === 'ox') Object.assign(o, { legend: 'The Ox walked slowly, so it set off before dawn. It never noticed the tiny Mouse riding on its back, and came second.', intro: o.intro + ' You walk slowly, so you set off before dawn. Something light has just landed on your back... probably a leaf.' });
  if (a.id === 'rabbit') o.name = 'Hare';
  if (a.id === 'snake') Object.assign(o, { ab: 'swim', abN: 'Slither', abD: 'Slither through the water at top speed.', intro: o.intro + ' You have no legs, but you are quick and quiet.', other: 'In the Chinese telling the Snake hides on the Horse\u2019s hoof.' });
  if (a.id === 'horse') Object.assign(o, { intro: o.intro + ' You are the fastest runner on land!', other: 'In the Chinese telling a Snake hides on the Horse\u2019s hoof.' });
  if (a.id === 'goat') return clone(a, Object.assign(o, { id: 'sheep', name: 'Sheep', get legend() { return 'The Sheep was eighth to reach the god\u2019s palace on New Year\u2019s morning.'; }, get end() { return 'In the Tibetan story, the Sheep came eighth.'; }, other: 'In China the same character can mean a goat, a sheep or a ram. In Tibet the eighth year is the Sheep (luk).', get fact() { return BO_FACT.goat; } }));
  if (a.id === 'rooster') return clone(a, Object.assign(o, { id: 'bird', name: 'Bird' }));
  return clone(a, o);
});
const BO_REGIONS = [
  { id: 'bo-barley', mech: 'terraces', bg: 'boBarley', name: 'Barley fields near Lhasa', place: 'Lhasa, Tibet', len: 2600,
    fact: 'Barley grows high on the Tibetan plateau, more than 3,500 metres above the sea. Roasted barley flour, tsampa, is a Tibetan staple.',
    about: 'Golden barley fields fill the valleys around Lhasa, below bare brown mountains. Strings of prayer flags flutter over the passes and rooftops.' },
  { id: 'bo-rhodo', mech: 'bamboo', bg: 'boRhodo', name: 'A rhododendron forest', place: 'Sikkim, India', len: 2600,
    fact: 'In spring, Himalayan rhododendron forests bloom red, pink and white. The rhododendron is Nepal\u2019s national flower and Sikkim\u2019s state tree.',
    about: 'On the southern slopes of the Himalaya, mossy rhododendron and bamboo forests cover the hills, with snowy peaks above.' },
  { id: 'bo-river', mech: 'river', bg: 'boRiver', name: 'The Yarlung Tsangpo', place: 'Southern Tibet', len: 3600,
    fact: 'The Yarlung Tsangpo flows east across Tibet and becomes the Brahmaputra in India. People once crossed it in round coracle boats made of yak hide.',
    about: 'The Yarlung Tsangpo is one of the highest big rivers in the world. Its wide valley is the old heart of Tibet.' },
  { id: 'bo-peaks', mech: 'peaks', bg: 'boPeaks', name: 'The high Himalaya', place: 'Chomolungma (Mount Everest)', len: 2800,
    fact: 'Chomolungma, Mount Everest, is the highest mountain on Earth at 8,849 metres. It stands on the border between Nepal and China, in the Himalaya.',
    about: 'The Himalaya, "the abode of snow", stretch 2,400 kilometres across Asia. Prayer flags and stone cairns mark the high passes.' },
  { id: 'bo-village', mech: 'town', bg: 'boVillage', name: 'A Ladakhi village', place: 'Ladakh, India', len: 2600,
    fact: 'Ladakhi houses are flat-roofed and whitewashed, with firewood and hay stacked on the roof for the long winter. White chortens (stupas) stand along the paths.',
    about: 'Ladakh, high in the far north of India, is home to many Tibetan Buddhists, with monasteries perched on rocky hills above green barley fields.' },
  { id: 'bo-palace', mech: 'palace', bg: 'boPalace', name: 'The god\u2019s palace in the clouds', place: 'Above the Himalaya', len: 2200,
    fact: 'Tibetan buildings have walls that slope inwards as they rise, painted white, with a band of dark red near the top and gold ornaments on the roof.',
    about: 'In the story the palace gate opens on New Year\u2019s morning. The god is never seen, only his palace and its gatekeeper.' }
];
const BO_STORY = {
  'bo-barley': { all: 'On the last day of the year, a god told the animals: whoever wishes me a happy New Year first, on the morning of the first day, will be king of the animals for a year. Before dawn, they set off across the barley fields!',
    ox: 'You walk slowly, so you set off before dawn, while the others are still asleep.', rat: 'You are riding quietly on the Ox\u2019s back. The Ox has no idea you are there. Shh!' },
  'bo-rhodo': { all: 'In our story the way to the palace crosses the Himalaya. First comes a forest of rhododendrons, bright with red flowers.' },
  'bo-river': { all: 'The great Yarlung Tsangpo river lies ahead. Every animal must find its own way across.', tiger: 'You are strong, but the current is stronger. Swim with all your might!', dog: 'The water is icy cold! Paddle fast!' },
  'bo-peaks': { all: 'The path climbs over the high passes of the Himalaya, past cairns and fluttering prayer flags. Mind the gaps!' },
  'bo-village': { all: 'The race hurries through a village of white houses with firewood stacked on their roofs. The god\u2019s palace is close now!' },
  'bo-palace': { all: 'New Year\u2019s morning! The palace gate is opening. Who will greet the god first?', rat: 'The Ox is almost there. Jump down and dash ahead!' }
};
const BO_MOMENTS = { tiger: [{ r: 2, f: .3, dur: 0, say: 'This current is strong!' }], rabbit: [{ r: 2, f: .2, dur: 0, say: 'Hop, hop, hop!' }], horse: [{ r: 3, f: .5, dur: 0, say: 'Nobody is faster!' }], dog: [{ r: 2, f: .45, dur: 0, say: 'Brrr, cold!' }] };
const BO_CHOICES = {
  rat: { r: 0, f: 0, q: 'Your friend the Cat has forgotten which day the New Year greeting is. It asks you. What will you tell it?',
    a: [{ t: 'The truth: the first day', flag: 'toldTruth' }, { t: 'A fib: the second day', flag: 'toldFib' }] } };

// ---------- Mongolian telling (Tsagaan Sar) ----------
// Tsagaan Sar by the Mongolian (New Genden) calendar: same method as Phugpa with the constants in Janson, Appendix A.3
// (epoch 1747, beta* = 10, leap months at ix 46/47). Checked against his Table 9, including the years it differs from Losar.
// The story: the Camel and the Mouse (h2g2 "Mongolian Legends"; Eternal Landscapes "The Camel Versus The Mouse"; Open Book Publishers, "Humans, Dogs, and Other Beings", ch. 5).
const NEWGENDEN = (() => {
  const m1 = 167025 / 5656, s1 = 65 / 804, a1 = 253 / 3528, frac = x => x - Math.floor(x);
  const m0 = 2359237 + 55 / 60 + 13 / 3600 + 3 / 21600 + 31 / 1447200 + 394 / 1023170400, s0 = 397 / 402, a0 = 1523 / 1764;
  const tab = (T, half) => x => { const P = 2 * half; x = ((x % P) + P) % P; let sg = 1; if (x >= half) { x -= half; sg = -1; } if (x > half / 2) x = half - x;
    const i = Math.floor(x), f = x - i; return sg * (T[i] + (i + 1 < T.length ? (T[i + 1] - T[i]) * f : 0)); };
  const moonTab = tab([0, 5, 10, 15, 19, 22, 24, 25], 14), sunTab = tab([0, 6, 10, 11], 6);
  const trueJD = (d, n) => n * m1 + d * m1 / 30 + m0 + moonTab(28 * frac(n * a1 + d / 28 + a0)) / 60 - sunTab(12 * frac(n * s1 + d * s1 / 30 + s0 - .25)) / 60;
  const jdToMD = J => { const a = J + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return md(m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1); };
  const cache = {};
  return { newYear: Y => cache[Y] || (cache[Y] = jdToMD(Math.floor(trueJD(30, Math.floor((67 * (12 * (Y - 1 - 1747) + 9) + 29) / 65))) + 1)) };
})();
const MN_NAMES = { rat: ['хулгана', 'khulgana'], ox: ['үхэр', 'ükher'], tiger: ['бар', 'bar'], rabbit: ['туулай', 'tuulai'], dragon: ['луу', 'luu'], snake: ['могой', 'mogoi'],
  horse: ['морь', 'mori'], goat: ['хонь', 'khoni'], monkey: ['бич', 'bich'], rooster: ['тахиа', 'takhia'], dog: ['нохой', 'nokhoi'], pig: ['гахай', 'gakhai'] };
const MN_FACT = {
  rat: 'Khulgana, the Mouse, begins every twelve-year cycle.',
  ox: 'Mongolian herders keep the "five snouts" (tavan khoshuu mal): horses, cattle and yaks, camels, sheep and goats.',
  tiger: 'Bar means tiger. Tigers do not live wild in Mongolia, but the tiger is still the third animal of the cycle.',
  rabbit: 'The tolai hare, which lives on the Mongolian steppe, takes its name from tuulai, the Mongolian word for hare.',
  dragon: 'Luu means dragon. In Mongolian belief, dragons in the sky bring thunder and rain.',
  snake: 'Mogoi means snake.',
  horse: 'Mongolia has more horses than people. Children learn to ride almost as soon as they can walk, and race horses at the Naadam festival.',
  goat: 'Sheep are the most numerous of all Mongolia\u2019s herd animals.',
  monkey: 'Bich means monkey. Monkeys do not live wild in Mongolia: the Monkey is one of the animals the cycle shares with its neighbours.',
  rooster: 'Takhia means chicken. In Mongolia the tenth animal is the Hen.',
  dog: 'Big, shaggy bankhar dogs guard Mongolian herders\u2019 flocks from wolves.',
  pig: 'Gakhai means pig.' };
const MN_ANIMALS = CN.animals.map((a, i) => {
  const [mn, lat] = MN_NAMES[a.id], nm = { rat: 'Mouse', ox: 'Cow', rabbit: 'Hare', goat: 'Sheep', rooster: 'Hen' }[a.id] || a.name;
  const o = { han: mn, py: lat, friends: a.friends.map(f => ({ goat: 'sheep', rooster: 'hen' }[f] || f)), fact: MN_FACT[a.id], name: nm,
    legend: 'The ' + nm + ' is the ' + KZ_SEEN[i] + ' animal of the Mongolian twelve-year cycle.',
    end: 'The ' + nm + ' is the ' + KZ_SEEN[i] + ' animal of the Mongolian cycle.',
    intro: 'In our game, all the animals race across Mongolia to the hill of first light, to watch the Mouse and the Camel\u2019s contest. Can you get there first?',
    other: 'The Mongolian tale is about the first year only, which the Mouse won from the Camel. It does not tell how the other animals got their places.' };
  if (a.id === 'rat') Object.assign(o, { abT: 'camel', abN: 'Climb aboard', abD: 'Press the power button when the Camel is close to climb up onto its hump.',
    legend: 'The Mouse and the Camel both wanted the first year. They agreed that whoever saw the first light of the morning would win. The Mouse climbed onto the Camel\u2019s hump and faced west, and saw the sunlight on the mountain tops first.',
    other: 'In the Kazakh telling the Mouse climbs onto the Camel\u2019s head. In the Chinese telling the Rat rides across a river on the Ox.',
    intro: 'You and the Camel both want the first year. Whoever sees the first light of morning wins. The Camel is huge... but maybe you can use that?',
    end: 'In the Mongolian tale, the clever Mouse faced west and saw the first light on the mountain tops.' });
  if (a.id === 'snake') Object.assign(o, { ab: 'swim', abN: 'Slither', abD: 'Slither through the water at top speed.' });
  if (a.id === 'goat') return clone(a, Object.assign(o, { id: 'sheep', ab: 'charge', abN: 'Steady trot', abD: 'Trot steadily ahead at extra speed.', get legend() { return o.legend.replace('{N}', 'Sheep'); }, get fact() { return MN_FACT.goat; }, get end() { return o.end; } }));
  if (a.id === 'rooster') return clone(a, Object.assign(o, { id: 'hen', ab: 'fly', abN: 'Flutter', abD: 'Flap your wings and flutter over trouble for a moment.' }));
  return clone(a, o);
});
const MN_CAMEL = Object.assign({}, KZ_CAMEL, { han: '\u0442\u044d\u043c\u044d\u044d', py: 'temee',
  legend: 'The proud Camel climbed a high hill and faced east to see the sunrise first, sure that it would win because it was so tall. But the Mouse, riding on its hump and facing west, saw the first light on the mountain tops. The Camel lost the first year.',
  other: 'Mongolian herders say that camels roll in the ashes thrown out of the ger to try to shake off that clever mouse.',
  fact: 'The Gobi Desert is home to the wild Bactrian camel, one of the rarest large animals in the world.',
  end: 'In the Mongolian tale, the Camel lost the first year to the Mouse.' });
const MN_REGIONS = [
  { id: 'mn-steppe', mech: 'terraces', bg: 'mnSteppe', name: 'The steppe at dawn', place: 'Central Mongolia', len: 2600,
    fact: 'Mongolia has some of the largest unspoilt grasslands in the world. Many herders still move their gers with the seasons.',
    about: 'Rolling green steppe stretches to the horizon, dotted with white gers and grazing horses. Stone cairns called ovoo stand on the hilltops, wrapped in blue silk scarves.' },
  { id: 'mn-gobi', mech: 'peaks', bg: 'mnGobi', name: 'The Flaming Cliffs', place: 'Bayanzag, Gobi Desert', len: 2800,
    fact: 'In 1923 explorers at the Flaming Cliffs (Bayanzag) in the Gobi found the first eggs that scientists recognised as dinosaur eggs.',
    about: 'Red sandstone cliffs glow orange in the evening sun. Further south, the great sand dunes of Khongoryn Els are said to sing in the wind.' },
  { id: 'mn-orkhon', mech: 'river', bg: 'mnOrkhon', name: 'The Orkhon River', place: 'Orkhon Valley', len: 3600,
    fact: 'The Orkhon Valley was the heart of great steppe empires, and the old Mongol capital Karakorum stood there. It is a UNESCO World Heritage Site.',
    about: 'The Orkhon River winds through a wide green valley, and further up it tumbles over the Orkhon Waterfall.' },
  { id: 'mn-altai', mech: 'wall', bg: 'mnAltai', name: 'The Altai mountains', place: 'Bayan-\u00d6lgii', len: 2600,
    fact: 'In the Altai mountains of western Mongolia, Kazakh eagle hunters train golden eagles to hunt foxes.',
    about: 'The snowy Altai mountains rise in Mongolia\u2019s far west, with larch forests and glaciers.' },
  { id: 'mn-camp', mech: 'town', bg: 'mnCamp', name: 'A ger camp', place: 'The summer pastures', len: 2600,
    fact: 'A ger\u2019s door traditionally faces south. Inside, the stove stands in the middle, under the round roof crown (toono).',
    about: 'Herding families set up their felt gers by a stream on the summer pasture, with painted orange doors and their horses tied up outside.' },
  { id: 'mn-hill', mech: 'palace', bg: 'mnHill', name: 'The hill of first light', place: 'The steppe, at sunrise', len: 2200,
    fact: 'Tsagaan Sar, the "White Month", begins the year. Families make piles of buuz dumplings and visit their elders, offering them a blue silk scarf (khadag).',
    about: 'In the tale the Camel climbed a high hill and faced east, waiting for the sun. The Mouse, on its hump, faced the other way.' }
];
const MN_STORY = {
  'mn-steppe': { all: 'In our game, every animal races across Mongolia to the hill of first light, where the Mouse and the Camel will hold their contest. Off they go across the steppe!',
    rat: 'The Camel is so tall. If you could ride on its hump... The Camel strides past. Stay close!' },
  'mn-gobi': { all: 'The way crosses the Gobi Desert, past the red Flaming Cliffs, where dinosaur eggs were found. Mind the gaps!' },
  'mn-orkhon': { all: 'Now the wide Orkhon River. Every animal must find its own way across.', rat: 'You cannot swim this river alone. The Camel is wading in. Climb aboard!' },
  'mn-altai': { all: 'The trail climbs into the snowy Altai mountains. Snow drifts lie across the path!' },
  'mn-camp': { all: 'The race hurries through a ger camp on the summer pasture. Someone is steaming buuz dumplings! The hill is close!' },
  'mn-hill': { all: 'The sky is turning pink. One last dash up the hill of first light!', rat: 'The Camel has stopped to stare at the east. Turn around, and look west at the mountain tops!' }
};

// ---------- Tamu (Gurung) telling: the lhokhor ----------
// Sources: Wikipedia "Tamu Lhosar"; Kathmandu Post (Lhosar 2019, 2024, 2025); eKantipur (2024); collegenp.com (2025).
// No widely told Tamu story of a race was found, so this telling teaches the lho cycle and Tamu Lhosar and says plainly
// that the race is the game's own idea. The Tamu names of the lho differ between sources, so they are not shown yet.
const TM_FACT = {
  rat: 'The Tamu year that began on Poush 15 in December 2019 was the year of the Mouse.',
  ox: 'Gurung farmers keep cattle, buffalo and sheep on the steep hillsides, and take their flocks up to high pastures in summer.',
  tiger: 'Bengal tigers live in Nepal\u2019s lowland national parks, Chitwan and Bardia.',
  rabbit: 'The Tamu cycle has the Cat where the Chinese zodiac has the Rabbit, like the Vietnamese zodiac. Leopard cats and jungle cats live wild in Nepal.',
  dragon: 'The Tamu lhokhor begins with the Eagle, also called the Garuda. It falls in the years the Chinese zodiac gives to the Dragon.',
  snake: 'The lho that began in December 2024 was the year of the Snake.',
  horse: 'The lho that began in December 2025 was the year of the Horse.',
  goat: 'The Sheep is the fourth lho of the Tamu cycle. Gurung herders once moved great flocks of sheep between the hills and high pastures, and wove their wool into blankets.',
  monkey: 'Rhesus macaques and grey langurs live in the forests of Nepal\u2019s hills.',
  rooster: 'Nepal\u2019s national bird is the Danphe, the Himalayan monal, which this game uses to draw the Bird lho.',
  dog: 'Herders\u2019 dogs guard Gurung flocks on the high pastures.',
  pig: 'In the Tamu cycle the twelfth animal of the Chinese order, the Pig, is the Deer. Small barking deer live in Nepal\u2019s hill forests.' };
const TM_NAMES = ['Ku-Lho*', 'Lho-Lho*', 'To-Lho*', 'Hyi-Lho*', 'Lwe-Lho*', 'Sapri-Lho*', 'Ta-Lho*', 'Lhu-Lho*', 'Pra-Lho*', 'Chy-Lho*', 'Khi-Lho*', 'Pho-Lho*']; // Chinese slot order
const TM_SWAP = { rabbit: 'tcat', dragon: 'garuda', rooster: 'bird', pig: 'deer', goat: 'sheep' };
const TM_ANIMALS = CN.animals.map((a, i) => {
  const nm = { rat: 'Mouse', ox: 'Cow', rabbit: 'Cat', dragon: 'Eagle', goat: 'Sheep', rooster: 'Bird', pig: 'Deer' }[a.id] || a.name;
  const o = { han: TM_NAMES[i], py: 'lho', name: nm, friends: a.friends.map(f => TM_SWAP[f] || f), fact: TM_FACT[a.id],
    legend: 'The ' + nm + ' is one of the twelve lho of the Tamu cycle. A new lho begins every year at Tamu Lhosar, on the 15th of Poush.',
    other: 'The Tamu tradition does not tell a race. In this game the twelve lho animals race to welcome the new year.',
    intro: 'In our game, the twelve lho animals race through the Gurung homeland below the Annapurna mountains, to welcome the new lho at Tamu Lhosar.',
    end: 'The ' + nm + ' is one of the twelve lho of the Tamu cycle.' };
  if (a.id === 'snake') Object.assign(o, { ab: 'swim', abN: 'Slither', abD: 'Slither through the water at top speed.' });
  if (a.id === 'rabbit') return clone(CN.cat, Object.assign(o, { id: 'tcat', traits: ['Independent', 'Curious', 'Quick'], el: a.el, yy: a.yy, hours: a.hours }));
  if (a.id === 'dragon') return clone(a, Object.assign(o, { id: 'garuda', traits: ['Noble', 'Strong', 'Far-sighted'], ab: 'fly', abN: 'Soar', abD: 'Spread your great wings and soar over everything in your way.', short: 'Eagle' }));
  if (a.id === 'goat') return clone(a, Object.assign(o, { id: 'sheep', ab: 'charge', abN: 'Steady trot', abD: 'Trot steadily ahead at extra speed.', get legend() { return 'The Sheep is one of the twelve lho of the Tamu cycle. A new lho begins every year at Tamu Lhosar, on the 15th of Poush.'; }, get fact() { return TM_FACT.goat; }, get end() { return 'The Sheep is one of the twelve lho of the Tamu cycle.'; } }));
  if (a.id === 'rooster') return clone(a, Object.assign(o, { id: 'bird', ab: 'fly', abN: 'Flutter', abD: 'Flap your wings and flutter over trouble for a moment.' }));
  if (a.id === 'pig') return clone(a, Object.assign(o, { id: 'deer', traits: ['Gentle', 'Alert', 'Swift'], land: 1.05, jump: 1.15, ab: 'leap', abN: 'Bound', abD: 'Bound high over trouble in one great leap.' }));
  return clone(a, o);
});
const TM_REGIONS = [
  { id: 'tm-terraces', mech: 'terraces', bg: 'tmTerraces', name: 'Terraced hills of Lamjung', place: 'Lamjung', len: 2600,
    fact: 'Many Gurung villages stand high on the terraced hillsides of Lamjung and Kaski, where farmers grow rice, millet and maize.',
    about: 'Hundreds of narrow terraces climb the steep green hills, with the snowy Himalaya rising above them.' },
  { id: 'tm-rhodo', mech: 'bamboo', bg: 'boRhodo', name: 'A rhododendron forest', place: 'Ghorepani, Myagdi', len: 2600,
    fact: 'The rhododendron, lali gurans, is Nepal\u2019s national flower. In spring whole hillsides of forest turn red.',
    about: 'Trails through mossy rhododendron forests link the Gurung villages of the Annapurna foothills.' },
  { id: 'tm-river', mech: 'river', bg: 'tmRiver', name: 'The Marsyangdi River', place: 'Lamjung', len: 3600,
    fact: 'The Marsyangdi River roars down from the mountains of Manang through deep gorges, crossed by long swinging suspension bridges.',
    about: 'Its name is said to mean "raging river". Footbridges hung with prayer flags cross the valley.' },
  { id: 'tm-peaks', mech: 'peaks', bg: 'tmPeaks', name: 'Below the Annapurna range', place: 'Kaski', len: 2800,
    fact: 'Annapurna I, at 8,091 metres, was the first mountain over 8,000 metres ever climbed, in 1950. Nearby Machhapuchhre, the "Fishtail", is sacred and closed to climbers.',
    about: 'The Annapurna range towers over the Gurung hills, with the pointed peak of Machhapuchhre in front.' },
  { id: 'tm-village', mech: 'town', bg: 'tmVillage', name: 'The stone village of Ghandruk', place: 'Kaski', len: 2600,
    fact: 'Ghandruk is a large Gurung village of stone houses with slate roofs, looking straight up at Annapurna South and Machhapuchhre.',
    about: 'Stone-paved paths wind between the houses, past prayer wheels and fields of millet.' },
  { id: 'tm-hall', mech: 'palace', bg: 'tmHall', name: 'The Lhosar celebration', place: 'A village square on the 15th of Poush', len: 2200,
    fact: 'At Tamu Lhosar, people wear their finest clothes, elders give blessings to the young, families share sel roti and other food, and everyone dances and sings Ghatu and Sorathi songs.',
    about: 'On the night before Lhosar, young people and priests stay up by the fire, singing and dancing, and at midnight they say goodbye to the old lho and welcome the new one.' }
];
const TM_STORY = {
  'tm-terraces': { all: 'In our game, the twelve lho animals race through the Gurung hills to welcome the new year at Tamu Lhosar. Off they go across the terraced hills of Lamjung!' },
  'tm-rhodo': { all: 'The trail winds through a forest of red rhododendrons, Nepal\u2019s national flower.' },
  'tm-river': { all: 'Now the roaring Marsyangdi River. Every animal must find its own way across.', rat: 'You cannot swim this river alone. The Cow is wading in. Maybe it will let you ride?' },
  'tm-peaks': { all: 'The path climbs below the snowy Annapurna range and the pointed peak of Machhapuchhre. Mind the gaps!' },
  'tm-village': { all: 'Through the stone village of Ghandruk! Somewhere, someone is frying sel roti for Lhosar.' },
  'tm-hall': { all: 'Midnight is coming, and the fire is lit. One last dash to welcome the new lho!' }
};

// ---------- The Buddha's gathering ----------
// A story frame told across Buddhist Asia (e.g. Columbia University's Asia for Educators; SCMP): before the Buddha left
// this world he called the animals to say goodbye; only twelve came, and he named a year after each in the order they
// arrived. Some tellings add a river to cross, or make it his birthday or a New Year feast. The Buddha is never drawn.
const BD_SEEN = KZ_SEEN;
const BD_ANIMALS = CN.animals.map((a, i) => {
  const nm = a.short || a.name, o = { legend: 'The ' + nm + ' was ' + BD_SEEN[i] + ' to arrive at the gathering, so the ' + BD_SEEN[i] + ' year was named after it.',
    end: 'In this telling, the ' + nm + ' was ' + BD_SEEN[i] + ' to come and say goodbye.',
    intro: 'The Buddha has sent a message to all the animals: come and say goodbye. Only a few have set out. In our game, the twelve hurry across India to the grove of sal trees at Kushinagar.',
    other: 'In the Chinese telling the Jade Emperor holds a race across a river. In our story the Buddha\u2019s gathering has a river to cross too.' };
  if (a.id === 'rat') Object.assign(o, { legend: 'In our story there is a river to cross, and the clever Rat rode on the kind Ox\u2019s back and jumped ashore first. So it was first to arrive, and it leads the twelve years.', intro: o.intro + ' You are small, but the kind Ox is going too...' });
  if (a.id === 'ox') Object.assign(o, { legend: 'The kind Ox carried the little Rat across the river and came second.' });
  if (a.id === 'goat') return clone(a, Object.assign(o, { get legend() { return 'The ' + YANG.name + ' was eighth to arrive at the gathering, so the eighth year was named after it.'; } }));
  return clone(a, o);
});
const BD_REGIONS = [
  { id: 'bd-lumbini', mech: 'terraces', bg: 'bdLumbini', name: 'Lumbini', place: 'Rupandehi, Nepal', len: 2600,
    fact: 'Lumbini, in southern Nepal, is where the Buddha was born, about 2,500 years ago. A stone pillar put up by the emperor Ashoka in 249 BCE marks the spot. It is a UNESCO World Heritage Site.',
    about: 'Today Lumbini has a white temple over the birthplace, a sacred pond, and monasteries built by Buddhists from many countries.' },
  { id: 'bd-sal', mech: 'bamboo', bg: 'bdSal', name: 'A sal forest', place: 'The Terai', len: 2600,
    fact: 'Sal trees are sacred to Buddhists. The Buddha is said to have been born, and to have passed away, beneath sal trees.',
    about: 'Tall sal forests cover the Terai, the low, warm plains along the foot of the Himalaya in Nepal and India.' },
  { id: 'bd-ganga', mech: 'river', bg: 'bdGanga', name: 'The Ganges', place: 'Near Varanasi', len: 3600,
    fact: 'At Sarnath, near Varanasi on the Ganges, the Buddha gave his first teaching.',
    about: 'The wide Ganges flows across northern India. Stone steps called ghats lead down to the water in its riverside cities.' },
  { id: 'bd-vulture', mech: 'peaks', bg: 'bdVulture', name: 'Vulture Peak', place: 'Rajgir, Bihar', len: 2800,
    fact: 'The Buddha often taught on Vulture Peak (Gridhrakuta), a rocky hill above Rajgir.',
    about: 'Rocky, forested hills ring the old city of Rajgir, once the capital of the kingdom of Magadha.' },
  { id: 'bd-bodhgaya', mech: 'town', bg: 'bdBodhgaya', name: 'Bodh Gaya', place: 'Bihar', len: 2600,
    fact: 'At Bodh Gaya, the Buddha became enlightened while meditating under a Bodhi tree. The Mahabodhi Temple there is a UNESCO World Heritage Site.',
    about: 'Pilgrims from all over the world come to Bodh Gaya, and monasteries from many countries stand around the temple.' },
  { id: 'bd-kushi', mech: 'palace', bg: 'bdKushi', name: 'The grove at Kushinagar', place: 'Kushinagar, Uttar Pradesh', len: 2200,
    fact: 'Kushinagar is where the Buddha passed away, in a grove between two sal trees. Buddhists call this his parinirvana.',
    about: 'In this telling, the twelve animals came here to say goodbye. The Buddha is never drawn: only the grove, the light and a lotus.' }
];
const BD_STORY = {
  'bd-lumbini': { all: 'The Buddha has asked all the animals to come and say goodbye. In our game, the twelve set off from Lumbini, where he was born.', rat: 'You are small, but the kind Ox is going too. Stay close to it.' },
  'bd-sal': { all: 'The path winds through a forest of tall sal trees, sacred to Buddhists.' },
  'bd-ganga': { all: 'In some tellings, a wide river lay in the way. Every animal must find its own way across the Ganges.', rat: 'You cannot swim this river alone. The kind Ox is wading in. Maybe it will carry you?', ox: 'A tiny voice squeaks behind you. It is the Rat, asking for a ride.', tiger: 'You are strong, but the current is stronger. Swim with all your might!' },
  'bd-vulture': { all: 'The path climbs over the rocky hills around Vulture Peak, where the Buddha often taught. Mind the gaps!' },
  'bd-bodhgaya': { all: 'On through Bodh Gaya, past the great Mahabodhi Temple and the Bodhi tree. The grove is close now!' },
  'bd-kushi': { all: 'The grove of sal trees at Kushinagar is just ahead, glowing with a soft golden light. Hurry to say goodbye!', rat: 'The Ox is almost there. Jump down and dash ahead!' }
};

// ---------- Dai telling (Xishuangbanna) ----------
// The animals come from an uncited table in Wikipedia's "Water-Sprinkling Festival" article (Elephant in the Pig years,
// Dragon kept); marked with * and footnoted. No Dai race legend was found, so the race is labelled as the game's own.
const DAI_ANIMALS = CN.animals.map((a, i) => {
  const nm = a.short || a.name, o = { han: '', py: '', friends: a.friends.map(f => f === 'pig' ? 'elephant' : f),
    legend: 'The ' + nm + ' is the ' + KZ_SEEN[i] + ' animal of the Dai twelve-year cycle.', end: 'The ' + nm + ' is the ' + KZ_SEEN[i] + ' animal of the Dai cycle.',
    intro: 'We have not found a Dai story of a race. In our game, the twelve animals race through Xishuangbanna to the Water-Splashing Festival.',
    other: 'In the Chinese telling the Jade Emperor holds a race. We have not found a Dai story of how the animals were chosen.' };
  if (a.id === 'dragon') o.legend = 'The Dragon* is the fifth animal of the Dai twelve-year cycle.';
  if (a.id === 'pig') return clone(LN_ANIMALS.find(x => x.id === 'elephant'), Object.assign(o, { han: '', py: '', name: 'Elephant', legend: 'The Elephant* is the twelfth animal of the Dai twelve-year cycle, where the Chinese zodiac has the Pig.',
    fact: 'Xishuangbanna is home to most of China\u2019s wild Asian elephants.', other: 'In the Chinese cycle the twelfth animal is the Pig. In northern Thailand (Lanna), too, it is often the Elephant.', end: 'The Elephant is the twelfth animal of the Dai cycle.' }));
  if (a.id === 'goat') return clone(a, Object.assign(o, { get legend() { return 'The ' + YANG.name + ' is the eighth animal of the Dai twelve-year cycle.'; } }));
  return clone(a, o);
});
const DAI_REGIONS = [
  { id: 'dai-fields', mech: 'terraces', bg: 'daiFields', name: 'Rice fields of Xishuangbanna', place: 'Xishuangbanna, Yunnan', len: 2600,
    fact: 'The name Xishuangbanna comes from the Dai words for "twelve rice-growing regions".', about: 'Green rice fields and palm trees surround Dai villages of bamboo and wooden houses built on stilts.' },
  { id: 'dai-forest', mech: 'bamboo', bg: 'daiForest', name: 'The rainforest', place: 'Xishuangbanna, Yunnan', len: 2600,
    fact: 'Xishuangbanna\u2019s tropical rainforest is home to most of China\u2019s wild Asian elephants.', about: 'Huge trees, vines and giant leaves fill the warm, wet rainforest of southern Yunnan.' },
  { id: 'dai-river', mech: 'river', bg: 'lnMekong', name: 'The Lancang (Mekong) River', place: 'Jinghong', len: 3600,
    fact: 'The Lancang River is the Chinese name for the upper Mekong. On the first day of the festival, Dai people race dragon boats on it.', about: 'The wide river flows past the city of Jinghong on its way south to Laos, Thailand, Cambodia and Vietnam.' },
  { id: 'dai-tea', mech: 'peaks', bg: 'daiTea', name: 'The tea mountains', place: 'Xishuangbanna, Yunnan', len: 2800,
    fact: 'The mountains of Xishuangbanna are famous for Pu\u2019er tea, and some of the tea trees there are hundreds of years old.', about: 'Misty slopes covered in tea bushes and old tea trees rise above the river valleys.' },
  { id: 'dai-village', mech: 'town', bg: 'daiVillage', name: 'A Dai village', place: 'Xishuangbanna, Yunnan', len: 2600,
    fact: 'Most Dai people are Theravada Buddhists, and many villages have a temple with tall, layered roofs.', about: 'Dai houses stand on stilts, with steep roofs, and families live upstairs above the cool space below.' },
  { id: 'dai-square', mech: 'palace', bg: 'daiVillage', name: 'The Water-Splashing Festival', place: 'Jinghong, mid-April', len: 2200,
    fact: 'At the Water-Splashing Festival (Sangkan Bimai, the Dai New Year), people splash water on each other to wash away the old year\u2019s bad luck and wish each other well.', about: 'The festival lasts about three days, from around April 13, with dragon-boat races, bamboo rockets and water splashing.' }
];
const DAI_STORY = {
  'dai-fields': { all: 'We have not found a Dai story of a race. In our game, the twelve animals race through Xishuangbanna to the Water-Splashing Festival! Off they go across the rice fields!' },
  'dai-forest': { all: 'The path winds through the rainforest, where wild elephants live.', elephant: 'This is your home. You know every path through the forest!' },
  'dai-river': { all: 'Now the wide Lancang River. Every animal must find its own way across.', rat: 'You cannot swim this river alone. The kind Ox is wading in. Maybe it will carry you?' },
  'dai-tea': { all: 'The trail climbs the misty tea mountains. Mind the gaps!' },
  'dai-village': { all: 'Through a Dai village of houses on stilts. The festival is close: you can hear the drums!' },
  'dai-square': { all: 'The Water-Splashing Festival! One last dash, and get ready to be splashed!' }
};

// ---------- Sources, footnotes and open questions for every telling ----------
// Shown on the Sources page, telling cards and animal pages. Readers can suggest corrections and sources.
const FEEDBACK = { email: 'hello@greatzodiacrace.com', issues: 'https://github.com/danielwestfall/TheGreatRace/issues/new' };
// ---------- New Year customs: the festival behind each telling, for learners beyond the story ----------
// Written in our own words from the sources listed with each one. Customs vary by family and region.
const NEWYEAR = {
  cn: { name: 'Spring Festival (Chūnjié 春节)', greet: ['新年快乐', 'Xīnnián kuàilè: Happy New Year'],
    when: 'On the first day of the Chinese lunisolar calendar, between late January and mid-February. The holiday runs to the Lantern Festival on the fifteenth day.',
    items: [
      ['Getting ready', 'Families clean the whole house before the new year, to sweep out the old year\u2019s bad luck, and decorate in red, the colour of good fortune, with paper lanterns and couplets of lucky words on the doors.'],
      ['The reunion dinner', 'On New Year\u2019s Eve, families travel home to eat together. Dishes vary by region: dumplings (jiaozi) in the north, fish for plenty, and sticky rice cake (niangao), whose name sounds like \u201chigher every year\u201d.'],
      ['Red envelopes', 'Elders give children money in red envelopes (hongbao), wishing them a safe and lucky year.'],
      ['Firecrackers and lion dances', 'Firecrackers, fireworks and lion and dragon dances bring noise and colour to the first days of the year.'],
      ['The Lantern Festival', 'On the fifteenth day, at the first full moon, people light lanterns, solve lantern riddles and eat sweet rice balls (tangyuan).'] ],
    src: [['Asia for Educators (Columbia): The Lunar New Year, rituals and legends', 'https://afe.easia.columbia.edu/special/china_general_lunar.htm'], ['Live Science: Chinese New Year', 'https://www.livescience.com/61773-chinese-new-year.html']] },
  vn: { name: 'Tết Nguyên Đán', greet: ['Chúc mừng năm mới', 'Happy New Year'],
    when: 'The first day of the Vietnamese lunar calendar, usually the same day as Chinese New Year. The first three days matter most.',
    items: [
      ['Three parts of Tết', 'Tết moves from Tất Niên, the end of the old year, through Giao Thừa, New Year\u2019s Eve, to Tân Niên, the new year.'],
      ['Bánh chưng and bánh tét', 'Families wrap sticky rice, mung beans and pork in leaves and boil them for hours. Square bánh chưng are made in the north and round bánh tét in the south.'],
      ['The ancestors', 'Families tidy their ancestors\u2019 graves and place food and flowers on the family altar to invite the ancestors home for Tết.'],
      ['Lucky money', 'Children wish their elders a happy new year and receive lì xì, lucky money in red envelopes.'],
      ['First-footing', 'Xông đất, or first-footing: the first visitor to step into a home after midnight is thought to bring luck for the whole year, so families choose that person with care.'],
      ['Blossoms', 'Homes are decorated with peach blossom in the north, yellow apricot blossom in the south, and kumquat trees.'] ],
    src: [['VietnamPlus: Inside Vietnam\u2019s Lunar New Year celebrations', 'https://en.vietnamplus.vn/inside-vietnams-lunar-new-year-celebrations-post308800.vnp'], ['Vietcetera: Lunar New Year celebration 101', 'https://vietcetera.com/en/vietnam-survival-guide-lunar-new-year-celebration-101']] },
  ko: { name: 'Seollal (설날)', greet: ['새해 복 많이 받으세요', 'Saehae bok mani badeuseyo: Receive many blessings in the new year'],
    when: 'The first day of the Korean lunar calendar, with a three-day public holiday. It is usually the same day as Chinese New Year.',
    items: [
      ['Charye', 'On the morning of Seollal, families hold charye, a ceremony that honours their ancestors with a table of food.'],
      ['Sebae', 'Children wear hanbok and make sebae, a deep New Year bow to their elders. The elders give them words of good wishes and gift money, sebaetdon.'],
      ['Tteokguk', 'Everyone eats tteokguk, a clear soup with slices of white rice cake. Its clear broth stands for starting the year with a clean mind and body, and people say that eating it makes you a year older.'],
      ['Games', 'Families play yunnori, a game of throwing four sticks, and children fly kites and spin tops.'] ],
    src: [['Korea.net: Seollal and tteokguk', 'https://www.korea.net/NewsFocus/Culture/view?articleId=132527'], ['VisitKorea: Seollal in Korea, a glimpse of local customs', 'https://english.visitkorea.or.kr/svc/contents/infoHtmlView.do?vcontsId=220321']] },
  jp: { name: 'Shōgatsu (正月)', greet: ['あけましておめでとう', 'Akemashite omedetō: Happy New Year'],
    when: 'January 1 and the days around it. Japan moved its New Year to the solar calendar in 1873, so it no longer follows the lunar new year.',
    items: [
      ['Getting ready', 'Homes are cleaned in December, and doors are decorated with kadomatsu (pine and bamboo) and shimekazari (a straw rope), to welcome the gods of the new year.'],
      ['Joya no kane', 'On New Year\u2019s Eve, Buddhist temples ring their great bells 108 times, and many families eat long toshikoshi soba noodles.'],
      ['Hatsumōde', 'In the first days of January, people make their first visit of the year to a shrine or temple to pray for good luck.'],
      ['Osechi', 'Families share osechi ry\u014dri, small dishes packed in stacked boxes, each with a meaning: black beans for good health, for example. They also eat ozōni, a soup with mochi rice cakes.'],
      ['Otoshidama', 'Children receive otoshidama, New Year money in small decorated envelopes.'] ],
    src: [['Nippon.com: Shōgatsu, the Japanese New Year', 'https://www.nippon.com/en/features/jg00070/shogatsu-japanese-new-year.html'], ['Government of Japan (Highlighting Japan): Shogatsu', 'https://www.gov-online.go.jp/hlj/en/january_2025/january_2025-00.html']] },
  bo: { name: 'Losar (ལོ་གསར་)', greet: ['ལོ་གསར་བཀྲ་ཤིས་བདེ་ལེགས།', 'Losar tashi delek: Happy New Year'],
    when: 'The first days of the first month of the Tibetan calendar, in February or early March. Customs differ between Amdo, Kham and Central Tibet, and in Bhutan, Ladakh and Nepal.',
    items: [
      ['Guthuk', 'Two days before Losar, houses are cleaned and families eat guthuk, a soup of nine ingredients. Some dumplings hide a surprise, such as a pebble or a chilli, that is said to tell something about the person who finds it.'],
      ['Driving out the old year', 'In the evening, people carry torches and call out to chase away the bad luck of the old year.'],
      ['Khapse', 'Families fry heaps of khapse, crisp Losar biscuits in twists and shapes, and set out a display table with a box of tsampa and grain for good luck.'],
      ['Prayer flags', 'New prayer flags are raised on roofs and hilltops, and families visit monasteries to make offerings.'] ],
    src: [['Smithsonian Folklife: New Year celebrations in a Tibetan village', 'https://folklife.si.edu/magazine/new-year-celebrations-losar-in-tibetan-village'], ['Central Tibetan Administration (tibet.net): Losar', 'https://tibet.net/?p=126858'], ['PBS Religion & Ethics: Preparing for Losar', 'https://www.pbs.org/wnet/religionandethics/2015/02/13/february-13-2015-preparing-losar/25250']] },
  mn: { name: 'Tsagaan Sar (Цагаан сар)', greet: ['Сар шинэдээ сайхан шинэлэж байна уу', 'Sar shinedee saikhan shinelj baina uu: Are you celebrating the new moon well?'],
    when: 'The first day of the Mongolian lunar calendar, usually in February. Customs differ from region to region.',
    items: [
      ['Bituun', 'The day before is Bituun, the night of the dark moon. Families finish cleaning, settle debts and quarrels, and eat well to close the old year.'],
      ['Zolgokh', 'On the first morning, younger people greet their elders with zolgokh: they hold out their arms and support the elder\u2019s elbows, often holding a blue silk khadag.'],
      ['Buuz', 'Families make hundreds or even thousands of buuz, steamed meat dumplings, for all the guests who visit over the holiday.'],
      ['The feast table', 'The table holds a tower of layered biscuits and a whole cooked sheep\u2019s back, with white foods made from milk, the colour of the \u201cwhite moon\u201d.'],
      ['Visiting', 'Over the next days, families visit their relatives in order of age, exchanging greetings and small gifts. Some people climb a hill to see the first sunrise of the year.'] ],
    src: [['Eternal Landscapes: Tsagaan Sar guide', 'https://eternal-landscapes.co.uk/tsagaan-sar-guide/'], ['Kazinform: How Mongolia celebrates Tsagaan Sar', 'https://qazinform.com/news/how-mongolia-celebrates-tsagaan-sar-lunar-new-year-198c24'], ['Wikipedia: Zolgokh', 'https://en.wikipedia.org/wiki/Zolgokh']] },
  kz: { name: 'Nauryz (Наурыз)', greet: ['Наурыз құтты болсын!', 'Nauryz qutty bolsyn: May Nauryz bring blessings!'],
    when: 'Around March 21-23, at the spring equinox. Kazakhstan did not mark it officially from 1926 to 1988; today it is a public holiday.',
    items: [
      ['Nauryz kozhe', 'The special dish is nauryz kozhe, a soup made with seven ingredients such as water, meat, salt, milk and grain. Each one stands for a good thing, such as health, wisdom or luck.'],
      ['The number seven', 'Seven is a lucky number at Nauryz. Families serve kozhe in seven bowls to the elders (aksakals), invite seven guests, and visit seven homes.'],
      ['Spring and renewal', 'People tidy their homes, make up quarrels and wear their best clothes to welcome spring.'],
      ['Games and music', 'Towns hold fairs with yurts, music, singing contests and horse games.'] ],
    src: [['e-history.kz: Nauryz kozhe, a spring dish', 'https://e-history.kz/en/news/show/339074'], ['The Astana Times: Nauryz celebrates cultural diversity', 'https://astanatimes.com/?p=82380']] },
  buddha: { none: 'The Buddha\u2019s gathering is told in Buddhist communities across Asia, and it has no new year of its own. Each community welcomes the new year in its own way: see the Chinese, Vietnamese, Korean, Japanese and Tibetan sections.' },
  th: { name: 'Songkran (สงกรานต์)', greet: ['สุขสันต์วันสงกรานต์', 'Suk san wan Songkran: Happy Songkran'],
    when: 'April 13-15, in the hottest time of the year. It is the traditional Thai New Year, and UNESCO lists it as intangible cultural heritage.',
    items: [
      ['Merit-making', 'People give food to monks in the morning and visit temples. Many build small chedis of sand in the temple grounds.'],
      ['Song Nam Phra', 'People gently pour scented water over statues of the Buddha.'],
      ['Rot Nam Dam Hua', 'Younger family members pour scented water over the hands of their parents and elders to show respect, and the elders give them their blessing.'],
      ['Water splashing', 'In the streets, people splash water on each other, which washes away the old year and cools the April heat. It is polite not to splash monks or elders.'] ],
    src: [['Tourism Authority of Thailand: Songkran is when family comes first', 'https://www.tatnews.org/2025/04/songkran-festival-is-when-family-comes-first/'], ['Smithsonian: Thailand splashes into spring with Songkran', 'https://www.smithsonianmag.com/smart-news/see-how-thailand-splashes-into-spring-with-songkran-a-new-years-water-festival-starting-april-13-180988536/']] },
};
Object.assign(NEWYEAR, {
  tai: { name: 'Pi Mai Mueang (ปี๋ใหม่เมือง)', greet: ['สุขสันต์ปี๋ใหม่', 'Suk san pi mai: Happy New Year'],
    when: 'Mid-April, at the same time as Songkran, when the sun moves into Aries. It is the New Year of the Lanna (Mueang) people of northern Thailand.',
    items: [
      ['Wan Sangkhan Long', 'On the first day, people clean their homes and wash themselves and their clothes, to send off the bad luck of the old year.'],
      ['Wan Nao', 'On the second day, people prepare food for the monks and carry sand to the temple, to give back the sand they carried away on their feet during the year.'],
      ['Sand chedis and tung', 'In the temple grounds, the sand is piled into chedis (small pagodas) and decorated with tung, colourful paper and cloth flags that carry wishes for the new year.'],
      ['Dam hua', 'Younger people pour scented water over the hands of their parents and elders, who bless them in return.'] ],
    src: [['Thailand Foundation: Pi Mai Mueang, the Lanna New Year', 'https://thailandfoundation.or.th/?p=518606'], ['Chang Puak Magazine: Sand chedis and tung', 'https://changpuakmagazine.com/en-article/SAND-CHEDIS-AND-TUNG/871804/']] },
  dai: { name: 'The Water-Splashing Festival (泼水节)', greet: ['', ''],
    when: 'In mid-April, around the same time as Songkran. It is the New Year of the Dai people of Xishuangbanna and Dehong in Yunnan.',
    items: [
      ['Bathing the Buddha', 'The festival begins at the temples, where people wash statues of the Buddha with fragrant water.'],
      ['Water splashing', 'Then everyone splashes each other with water. Being splashed is a blessing that washes away the old year\u2019s troubles.'],
      ['Dragon boats', 'Dragon boat races are held on the Lancang (Mekong) River.'],
      ['Rockets and lanterns', 'Villages launch home-made bamboo rockets and float lanterns in the night sky.'] ],
    src: [['Travel China: the Dai Water-Splashing Festival', 'https://www.travelchina.org.cn/en/article/boMbYtvDBC1m'], ['Wikipedia: Water-Sprinkling Festival', 'https://en.wikipedia.org/wiki/Water-Sprinkling_Festival']] },
  tamu: { name: 'Tamu Lhosar', greet: ['', ''],
    when: 'On Poush 15 of the Nepali calendar, around December 30. It is a public holiday in Nepal.',
    items: [
      ['The night before', 'On the night before Lhosar, people gather around a fire to sing and dance, and at midnight they say goodbye to the old lho and welcome the new one.'],
      ['Blessings from elders', 'Families visit their elders, who give their blessings to the younger ones.'],
      ['Food', 'Families share sel roti, a sweet ring-shaped rice bread, and other festival food.'],
      ['Dress and dance', 'Gurung people wear their traditional dress and gather for music, cultural programmes and dances such as Ghatu and Sorathi.'] ],
    src: [['Kathmandu Post: Tamu Lhosar celebrations (2025)', 'https://kathmandupost.com/visual-stories/2025/12/30/tamu-lhosar-celebrations-in-pictures-1767094594'], ['eKantipur: Tamu Lhosar covered by modernity (2024)', 'https://ekantipur.com/opinion/2024/12/27/en/tamu-lhosar-covered-by-modernity-20-26.html'], ['CollegeNP: Tamu Lhosar, history, traditions and Lhokhor', 'https://www.collegenp.com/event/tamu-lhosar-history-traditions-lhokhor']] },
});

const SOURCES = {
  cn: { src: [['Britannica: Chinese zodiac', 'https://www.britannica.com/topic/Chinese-zodiac'], ['South China Morning Post: How the 12 Chinese zodiac animals were chosen', 'https://www.scmp.com/lifestyle/chinese-zodiac/article/3295998/how-12-chinese-zodiac-animals-were-chosen-and-put-order-and-why-theres-no-cat']],
    gaps: ['There are many versions of the race. Details such as how the Cat lost its place, or why the Dragon was late, differ between tellings.'] },
  vn: { src: [['Wikipedia: Vietnamese zodiac', 'https://en.wikipedia.org/wiki/Vietnamese_zodiac'], ['Wikipedia: Cat (zodiac)', 'https://en.wikipedia.org/wiki/Cat_(zodiac)'], ['Wikipedia: Vietnamese calendar (Tết dates)', 'https://en.wikipedia.org/wiki/Vietnamese_calendar']],
    gaps: ['Apart from the Cat, the race follows the Chinese telling, and the game says so.', 'Stories of the Cat swimming the river and coming fourth come from oral tellings that are hard to trace to a written source. We would welcome a Vietnamese source.'] },
  ko: { src: [['Korea.net: the Sibijisin, the twelve animal guardians', 'https://www.korea.net/NewsFocus/HonoraryReporters/view?articleId=193531'], ['Encyclopedia of Korean Folk Culture (National Folk Museum of Korea)', 'https://folkency.nfm.go.kr']],
    gaps: ['Korea.net says only that the guardians raced to set their rank. The host (Okhwang Sangje) and the race details come from popular retellings, and some include a Rat-and-Cat episode that we have left out.', 'Seollal is a day after Chinese New Year in some years (Korean time); those years are corrected from published dates.'] },
  jp: { src: [['All About Japan: 十二支……なぜねずみが1番なの？ (why the Rat is first)', 'https://allabout.co.jp/gm/gc/220689/'], ['JW Web Magazine: Junishi, the 12 signs', 'https://jw-webmagazine.com/tips/junishi-12-signs-of-the-japanese-zodiac/']],
    gaps: ['Details such as the Monkey and the Dog quarrelling, with the Rooster between them, come from popular retellings and vary.'] },
  th: { src: [['Wikipedia: Thai lunar calendar (the Naga year)', 'https://en.wikipedia.org/wiki/Thai_lunar_calendar'], ['Silpa-mag: the origins of the 12 nakshat (in Thai)', 'https://www.silpa-mag.com/culture/article_36524'], ['Thailand.go.th: Temples of the year of birth', 'https://www.thailand.go.th/event-detail/001_02_019'], ['British Library: The year of the rooster from a Thai perspective', 'https://www.bl.uk/stories/blogs/posts/the-year-of-the-rooster-from-a-thai-perspective']],
    gaps: ['We found no separate Thai race legend: Thai books tell the Chinese race. The game says so.', 'Thailand took the year names from Khmer, and scholars think the Khmer names came from an older language of the region (Ferlus 2013).'] },
  tai: { src: [['Thailex: Lan Na zodiac (the Elephant year)', 'https://thailex.info/THAILEX/THAILEXENG/LEXICON/Lan%20Na%20zodiac.htm'], ['Thailand.go.th: Temples of the year of birth', 'https://www.thailand.go.th/event-detail/001_02_019']],
    notes: [['*', 'Pao for the Ox year: from a Lanna new-year booklet quoted on GotoKnow, "ปี๋ใหม่พื้นเมือง ๒๕๕๒", where it is part of the year name kat pao (ปีกัดเป้า).', 'https://www.gotoknow.org/posts/255496'], ['**', 'Yi for the Tiger year: from the Lanna calendar of Rajamangala University of Technology Lanna (2565).', 'https://sdgs.rmutl.ac.th/wp-content/uploads/2023/10/ปฏิทินล้านนา-2565.pdf']],
    gaps: ['We could only source two Lanna year names (Pao and Yi). The others are shown with their central Thai names until we find a full Lanna list.', 'The Elephant is described as often, not always, taking the Pig\u2019s place in the north.'] },
  dai: { src: [['Wikipedia: Water-Sprinkling Festival', 'https://en.wikipedia.org/wiki/Water-Sprinkling_Festival'], ['Travel China: the Dai Water-Splashing Festival', 'https://www.travelchina.org.cn/en/article/boMbYtvDBC1m']],
    notes: [['*', 'The Elephant and the Dragon: from the table of Dai New Year dates and animals in Wikipedia\u2019s "Water-Sprinkling Festival" article. The table cites no source of its own.', 'https://en.wikipedia.org/wiki/Water-Sprinkling_Festival']],
    gaps: ['The Dai animals come from a table without a cited source. A Dai or academic source is needed.', 'We found no Dai story of a race, so the game says the race is its own idea.', 'The Dai names of the years are not shown yet.', 'Sangkan Bimai (桑勘比迈 in Chinese) is our romanisation of the Dai New Year\u2019s name and needs a source.'] },
  bo: { src: [['"Why Cat Is Not in the Twelve-Year Cycle", Tibetan and Himalayan Library', 'https://texts.mandala.library.virginia.edu/node/50041'], ['S. Janson: Tibetan Calendar Mathematics (Losar dates)', 'https://www2.math.uu.se/~svantejs/papers/calendars/tibet.pdf'], ['Wikipedia: Tibetan calendar', 'https://en.wikipedia.org/wiki/Tibetan_calendar'], ['Tibetan Nuns Project: Losar 2022 (a published date check)', 'https://tnp.org/losar-or-tibetan-new-year-2022']],
    gaps: ['Losar is worked out by the Phugpa calendar. The Bhutanese and Tsurphu calendars can be a day different.', 'The journey across the Himalaya is the game\u2019s own addition.'] },
  mn: { src: [['h2g2: Mongolian Legends (Why the Camel Rolls in the Ashes)', 'https://www.h2g2.com/edited_entry/A587252'], ['Eternal Landscapes: The Camel Versus the Mouse', 'https://eternal-landscapes.co.uk/mongolian-folktales/'], ['Open Book Publishers: Humans, Dogs, and Other Beings, ch. 5 The Camel', 'https://books.openbookpublishers.com/10.11647/obp.0450/ch5.xhtml'], ['S. Janson: Tibetan Calendar Mathematics, Appendix A.3 (Tsagaan Sar dates)', 'https://www2.math.uu.se/~svantejs/papers/calendars/tibet.pdf'], ['AMNH: Dinosaur eggs (the Flaming Cliffs, 1923)', 'https://www.amnh.org/dinosaurs/dinosaur-eggs']],
    gaps: ['Some tellings say the Buddha was giving out the years; others do not name who did.', 'The race across Mongolia is the game\u2019s own addition.'] },
  kz: { src: [['azh.kz: How Animals Met the Sun, and the mushel', 'https://azh.kz/en/news/view/844'], ['e-history.kz: the mushel and the Ili River legend', 'https://e-history.kz/en/news/show/8501'], ['CNRS: Unsaddling an old theory on the origin of horses (Botai)', 'https://www.cnrs.fr/en/unsaddling-old-theory-origin-horses']],
    gaps: ['The link between the Snail and the old Turkic name for the Dragon year is a scholars\u2019 theory.', 'The Kazakh tale does not say how the other animals got their places, and the race across the country is the game\u2019s own addition.'] },
  tamu: { src: [['Tamu Pariwar New York: The Gurung Lho System', 'https://www.tamupariwarny.org/gurung-lho-system'], ['Wikipedia: Tamu Lhosar', 'https://en.wikipedia.org/wiki/Tamu_Lhosar'], ['Kathmandu Post: Tamu Lhosar celebrations (2019)', 'https://kathmandupost.com/34/2019/12/31/tamu-lhosar-celebrations-in-photos'], ['eKantipur: Tamu Lhosar covered by modernity (2024)', 'https://ekantipur.com/opinion/2024/12/27/en/tamu-lhosar-covered-by-modernity-20-26.html'], ['CollegeNP: Tamu Lhosar, history, traditions and Lhokhor', 'https://www.collegenp.com/event/tamu-lhosar-history-traditions-lhokhor'], ['Kathmandu Post: Tamu Lhosar celebrations (2025)', 'https://kathmandupost.com/visual-stories/2025/12/30/tamu-lhosar-celebrations-in-pictures-1767094594'], ['ShareSansar: public holiday for Tamu Lhosar on December 31, 2023', 'https://www.sharesansar.com/newsdetail/nepse-to-remain-closed-today-govt-declares-public-holiday-on-the-occasion-of-tamu-lhosar-2023-12-31'], ['NEFIN: Tamu Hyula Chhoj Dhin (Gurung National Council)', 'https://nefin.org.np/associateorganization-detail/15']],
    notes: [['*', 'Lho names from CollegeNP, "Tamu Lhosar: History, Traditions and Lhokhor" (2025), the only full list we found. Other sources spell or assign them differently: the Kathmandu Post calls the Mouse lho Chyu, and eKantipur calls the Garuda lho Mupri (vulture) and the Snake lho Sapri.', 'https://www.collegenp.com/event/tamu-lhosar-history-traditions-lhokhor']],
    gaps: ['The lho names differ between sources (see the footnote). A Tamu cultural organisation, such as Tamu Hyula Chhoj Dhin, could confirm them.', 'How the first lho should be pictured: here it is called the Eagle (Garuda) and drawn as a great golden eagle, not as the Hindu and Buddhist deity.', 'The Gregorian date of Poush 15 changes between December 30 and 31; only 2023 (December 31) is corrected so far. Check a Nepali calendar for birthdays on those days.', 'The fire and midnight farewell to the old lho come from eKantipur (2024), a single source.', 'We found no Tamu story of a race, so the game says the race is its own idea.'] },
  buddha: { src: [['Asia for Educators, Columbia University: The Chinese Zodiac Cycle', 'https://afe.easia.columbia.edu/special/china_general_zodiac.htm'], ['South China Morning Post: All creatures were invited to a gathering for Buddha\u2019s leaving', 'https://www.scmp.com/article/337548/all-creatures-were-invited-gathering-buddhas-leaving']],
    gaps: ['Versions differ: a farewell, a birthday, or a New Year feast. The river crossing is our story\u2019s addition.', 'The journey through the pilgrimage places is the game\u2019s own addition. The Buddha is never drawn.'] }
};

// Korea computes its lunar calendar for Korean time (UTC+9), so Seollal is sometimes a day after Chinese New Year.
const KO_SEOLLAL = { 1916: md(2, 4), 1944: md(1, 26), 1954: md(2, 4), 1958: md(2, 19), 1966: md(1, 22), 1988: md(2, 18), 1997: md(2, 8), 2027: md(2, 7), 2028: md(1, 27), 2061: md(1, 22), 2089: md(2, 11), 2092: md(2, 8) };

// ---------- the tellings ----------
const TELLINGS = [
  { id: 'cn', ready: true, name: 'Chinese telling', native: '中国', festival: 'Spring Festival', greet: ['新年快乐', 'Xīnnián kuàilè: Happy New Year'],
    frame: 'The Jade Emperor holds a great race across a river. The Rat rides the Ox and jumps ahead to win, and the Rat tricks the Cat out of the race.',
    where: 'China, Taiwan, Hong Kong and Macau, and Chinese communities around the world, including in Singapore and Malaysia.',
    starts: 'Lunar New Year (late January to mid-February). Some astrologers instead start the year at Lìchūn, the start of spring, around February 4.',
    elements: 'five', lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'],
    start: y => lnyMD(y), fest: y => { const s = lnyMD(y); return [new Date(y, s.m - 1, s.d - 1), new Date(y, s.m - 1, s.d + 14)]; }, // to the Lantern Festival
    data: CN, ratHost: 'ox', catBonus: true, deco: 'cn', country: 'China',
    lead: 'Long ago the Jade Emperor called every animal to a race. The first twelve to reach his palace would each give their name to a year. Play as any of them, race through real places in China, and find out how the zodiac came to be.',
    stagesP: 'The race runs from the rice terraces of Yunnan to the Jade Emperor\u2019s palace in the clouds above Beijing.',
    minute: ['The clever Rat rode across the great river on the Ox\u2019s back and leapt off to come first. The Tiger fought the current, the Rabbit hopped on stones, and the Dragon stopped to make rain for thirsty farmers. The Snake hid on the Horse\u2019s hoof, three friends shared a raft, the Dog stopped to play, and the Pig stopped to eat and nap.', 'And the Cat? It overslept, because the Rat never woke it up. Finish the Rat\u2019s chapter to play the Cat\u2019s story.'] },
  { id: 'vn', ready: true, name: 'Vietnamese telling', native: 'Việt Nam', festival: 'Tết Nguyên Đán', greet: ['Chúc mừng năm mới', 'Happy New Year'],
    frame: 'Ngọc Hoàng, the Jade Emperor, holds the race. The Water Buffalo carries the Rat, and the Cat swims the river and takes fourth place. There is no Rabbit. In our story, the rest of the race follows the Chinese telling.',
    where: 'Vietnam, and Vietnamese communities around the world.',
    starts: 'Tết, the lunar new year. It is usually the same day as Chinese New Year, but Vietnam calculates its calendar for its own time zone, so the date can differ: in 1985 Tết came a month earlier, and in 2007 and 2030 a day earlier.',
    elements: 'five', lineup: ['Rat', 'Water buffalo', 'Tiger', 'Cat', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
    names: ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'],
    sprites: ['rat', 'buffalo', 'tiger', 'vcat', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'],
    start: y => ({ 1968: md(1, 29), 1969: md(2, 16), 1985: md(1, 21), 2007: md(2, 17), 2030: md(2, 2), 2053: md(2, 18) })[y] || lnyMD(y), fest: y => { const s = TELLINGS[1].start(y); return [new Date(y, s.m - 1, s.d - 1), new Date(y, s.m - 1, s.d + 3)]; },
    data: { animals: VN_ANIMALS, regions: VN_REGIONS, story: VN_STORY, moments: VN_MOMENTS, choices: VN_CHOICES, cat: null }, ratHost: 'buffalo', catBonus: false, startLabel: 'Xuất phát · Start', deco: 'vn', latin: true, envName: 'Lì xì', country: 'Vietnam', gateLabel: 'Thi\u00ean Cung', hub: '12 con gi\u00e1p',
    lead: 'Long ago Ng\u1ecdc Ho\u00e0ng, the Jade Emperor, called every animal to a race. The first twelve to cross the river and reach his palace would each give their name to a year. Play as any of them, race through real places in Vietnam, and find out how the zodiac came to be.',
    stagesP: 'The race runs from the rice terraces of Sa Pa, across the river at Tam C\u1ed1c and through H\u1ed9i An, to the Jade Emperor\u2019s palace in the clouds above Hu\u1ebf.',
    minute: ['The clever Rat rode across the river on the Water Buffalo\u2019s back and leapt off to come first. The Tiger fought the current, the brave Cat swam the river and came fourth, and the Dragon stopped to bring rain. The Snake hid on the Horse\u2019s hoof, three friends shared a raft, the Dog stopped to play, and the Pig stopped for a snack.', 'In the Vietnamese telling there is no Rabbit: the Cat has a year of its own.'] },
  { id: 'ko', ready: true, name: 'Korean telling', native: '한국', festival: 'Seollal', greet: ['새해 복 많이 받으세요', 'Saehae bok mani badeuseyo: Receive many blessings in the New Year'],
    frame: 'Korean tellings say the twelve animal guardians, the Sibijisin, raced to decide their order. Many retellings name Okhwang Sangje, the Jade Emperor, as the one who called the race. In our story the race follows the Chinese telling, with the Sheep as the eighth animal.',
    where: 'South Korea and North Korea, and Korean communities around the world.',
    starts: 'Seollal, the lunar new year. It is usually the same day as Chinese New Year, but Korea calculates its calendar for Korean time, so it is sometimes a day later (as in 2027 and 2028).', elements: 'five',
    lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Rooster', 'Dog', 'Pig'], names: ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'],
    start: y => KO_SEOLLAL[y] || lnyMD(y), fest: y => { const s = TELLINGS.find(t => t.id === 'ko').start(y); return [new Date(y, s.m - 1, s.d - 1), new Date(y, s.m - 1, s.d + 1)]; }, deco: 'ko',
    data: { animals: KO_ANIMALS, regions: KO_REGIONS, story: KO_STORY, moments: KO_MOMENTS, choices: KO_CHOICES, cat: null }, ratHost: 'ox', catBonus: false,
    country: 'Korea', hub: '십이지', hubLatin: 1, envName: '세뱃돈', startLabel: '출발 · Start', gateLabel: '天宮', gateStyle: 'ko', hangul: true,
    lead: 'Long ago Okhwang Sangje, the Jade Emperor, called every animal to a race. The first twelve to reach his palace would each give their name to a year. Play as any of them, race through real places in Korea, and find out how the zodiac came to be.',
    stagesP: 'The race runs from the stone-walled fields of Jeju, across the Han River and over Seoraksan, to Okhwang Sangje\u2019s palace in the clouds above Gyeongbokgung.',
    minute: ['The clever Rat rode across the Han River on the Ox\u2019s back and leapt off to come first. The Tiger fought the current, the Rabbit hopped on stones, and the Dragon stopped to make rain. The Snake hid on the Horse\u2019s hoof, the Sheep, Monkey and Rooster shared a raft, the Dog stopped to play, and the Pig stopped for mandu dumplings.'],
    places: 'Planned stages: Jeju Island\u2019s stone walls, a bamboo grove in Damyang, the Han River, Seoraksan\u2019s granite peaks, a hanok village, and a palace above Gyeongbokgung.' },
  { id: 'jp', ready: true, name: 'Japanese telling', native: '日本', festival: 'Shōgatsu', greet: ['あけましておめでとうございます', 'Akemashite omedetō gozaimasu: Happy New Year'],
    frame: 'A god invites the animals to greet him on New Year\u2019s morning. The Ox sets out at midnight with the Rat secretly riding on its back, and the Rat tells the Cat the wrong day, so the Cat arrives a day late.',
    where: 'Japan.', starts: 'January 1. Japan has celebrated New Year on January 1 since it adopted the Gregorian calendar in 1873.', elements: 'five',
    lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Rooster', 'Dog', 'Wild boar'], names: ['子 ne', '丑 ushi', '寅 tora', '卯 u', '辰 tatsu', '巳 mi', '午 uma', '未 hitsuji', '申 saru', '酉 tori', '戌 inu', '亥 i'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'boar'],
    start: () => md(1, 1), fest: y => [new Date(y, 0, 1), new Date(y, 0, 3)], deco: 'jp', country: 'Japan', envName: 'お年玉', startLabel: 'スタート · Start', hub: '十二支', gate: 'shrine', ratHost: 'ox', catBonus: false, snakeHoof: false,
    data: { animals: JP_ANIMALS, regions: JP_REGIONS, story: JP_STORY, moments: JP_MOMENTS, choices: JP_CHOICES, cat: null },
    lead: 'Long ago, a god wrote to all the animals: the first twelve to greet him on New Year\u2019s morning would each be king of the animals for a year. Play as any of them, race through real places in Japan, and find out how the zodiac came to be.',
    stagesP: 'The race runs from the tea fields below Mount Fuji, through Kyoto and the snowy Alps, to the god\u2019s hall at the top of a path of torii gates.',
    minute: ['The Rat fibbed to the Cat about the day, then rode secretly on the Ox, which had set out at midnight, and jumped down at the gate to greet the god first. The Monkey and the Dog quarrelled all the way, with the Rooster walking between them, and the Wild Boar charged in last.', 'And the Cat? It arrived on January 2, a day too late, and has chased the Rat ever since.'],
    places: 'Planned stages: tea fields below Mount Fuji, the Arashiyama bamboo grove, a river crossing, the torii gates of Fushimi Inari, snowy Shirakawa-gō, and the god\u2019s hall in the clouds.' },
  { id: 'th', ready: false, nostory: true, name: 'Thai telling', native: 'ไทย', festival: 'Songkran', greet: ['สุขสันต์วันสงกรานต์', 'Suk san wan Songkran: Happy Songkran'],
    frame: 'Thailand took its twelve animals from the Chinese cycle. Thai books retell the Chinese race rather than a Thai story of their own. The Thai years have their own names, and the fifth animal is the Naga, a great serpent of the waters, in place of the Dragon.',
    where: 'Thailand. Cambodia and Laos follow closely related cycles and also change the animal at their April new year.',
    starts: 'Songkran, the traditional Thai New Year, on April 13. Traditional astrology uses the first day of the fifth lunar month, around late March or early April.', elements: 'none',
    lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Naga', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'], names: ['ชวด Chuat', 'ฉลู Chalu', 'ขาล Khan', 'เถาะ Tho', 'มะโรง Marong', 'มะเส็ง Maseng', 'มะเมีย Mamia', 'มะแม Mamae', 'วอก Wok', 'ระกา Raka', 'จอ Cho', 'กุน Kun'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'naga', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'], country: 'Thailand', hub: 'สิบสองนักษัตร', hubLatin: 1,
    start: () => md(4, 13), fest: y => [new Date(y, 3, 13), new Date(y, 3, 15)], deco: 'th',
    data: { animals: TH_ANIMALS, regions: TH_REGIONS, story: TH_STORY, moments: TH_MOMENTS, choices: TH_CHOICES, cat: null }, ratHost: 'ox', catBonus: false, temples: TH_TEMPLES,
    gateStyle: 'th', gateLabel: 'วิมาน', latin: true, envName: 'พวงมาลัย', startLabel: 'เริ่ม · Start', yang: false,
    lead: 'Long ago Ngek Sian Hongte, the Jade Emperor, called every animal to a race. The first twelve to reach his golden hall would each give their name to a year. Play as any of them, race through real places in Thailand, and find out how the zodiac came to be.',
    stagesP: 'The race runs from the rice fields of Ayutthaya, through a teak forest and across the Chao Phraya, over Doi Inthanon and through Sukhothai, to a golden hall in the clouds.',
    minute: ['The clever Rat rode across the river on the Ox’s back and leapt off to come first. The Tiger fought the current, the Rabbit hopped on stones, and the Naga, a great serpent of the waters, stopped to bring rain for the rice farmers. The Snake hid on the Horse’s hoof, the Goat, Monkey and Rooster shared a raft, the Dog stopped to play, and the Pig stopped for sticky rice.', 'Thailand took its animals from the Chinese cycle, but gave the years their own names: Chuat, Chalu, Khan, Tho, Marong, Maseng, Mamia, Mamae, Wok, Raka, Cho and Kun.'],
    places: 'Stages: rice fields of the central plains, a teak forest, the Chao Phraya River, Doi Inthanon, the old city of Sukhothai, and a golden hall in the clouds.' },

  { id: 'tai', ready: false, nostory: true, name: 'Lanna telling', native: 'ล้านนา', festival: 'Pi Mai Mueang', greet: ['สุขสันต์ปีใหม่เมือง', 'Pi Mai Mueang: Happy Lanna New Year'],
    frame: 'In the old Lanna kingdom of northern Thailand, the twelve years are the Thai animals, but the Elephant often takes the Pig’s place. Every year’s animal also has its own birth-year temple to visit. We have not found a Lanna story of how the animals were chosen.',
    where: 'Northern Thailand: the old Lanna kingdom around Chiang Mai, Chiang Rai, Lamphun and Lampang. The related Tai Lue and Dai peoples of Laos, Myanmar and Yunnan share many Lanna traditions.',
    starts: 'Pi Mai Mueang, the Lanna new year at Songkran. The new year day (wan thaloeng sok) falls around April 15 (some years 16).', elements: 'none', approx: true,
    check: 'Whether the Dai of Xishuangbanna also use the Elephant year needs confirming before adding a separate Dai telling.',
    lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Naga', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Elephant'], names: ['ชวด Chuat', 'ฉลู Chalu · เป้า Pao*', 'ขาล Khan · ยี Yi**', 'เถาะ Tho', 'มะโรง Marong', 'มะเส็ง Maseng', 'มะเมีย Mamia', 'มะแม Mamae', 'วอก Wok', 'ระกา Raka', 'จอ Cho', 'ช้าง Chang'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'naga', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'elephant'],
    start: () => md(4, 15), fest: y => [new Date(y, 3, 13), new Date(y, 3, 16)], deco: 'tai', country: 'northern Thailand', hub: 'สิบสองนักษัตร', hubLatin: 1,
    data: { animals: LN_ANIMALS, regions: LN_REGIONS, story: LN_STORY, moments: LN_MOMENTS, choices: LN_CHOICES, cat: null }, ratHost: 'ox', catBonus: false, temples: TH_TEMPLES,
    gateStyle: 'th', gateLabel: 'วิมาน', latin: true, envName: 'ตุง', startLabel: 'เริ่ม · Start', yang: false,
    lead: 'Long ago Ngek Sian Hongte, the Jade Emperor, called every animal to a race. The first twelve to reach his golden hall would each give their name to a year. Play as any of them, race through northern Thailand, and find your birth-year temple.',
    stagesP: 'The race runs from the rice fields of the Chiang Mai valley, through the hill forests and across the Mekong, up Doi Suthep and through old Chiang Mai, to a golden hall above Doi Tung.',
    minute: ['The race is told in northern Thailand much as in the rest of Thailand: the Rat rode the Ox and leapt off to come first, the Naga stopped to bring rain, and the Snake hid on the Horse’s hoof. But in Lanna the twelfth year often belongs to the gentle Elephant instead of the Pig.', 'Lanna people believe each year’s animal has its own birth-year temple, such as Phra That Doi Suthep for the Goat and Phra That Doi Tung for the Elephant, and many visit theirs at the new year.'],
    places: 'Stages: rice fields of the Chiang Mai valley, a hill forest, the Mekong, Doi Suthep, the old city of Chiang Mai, and a golden hall above Doi Tung.' },
  { id: 'dai', ready: false, nostory: true, name: 'Dai telling', native: 'Xishuangbanna', festival: 'The Water-Splashing Festival', greet: ['', 'Happy Sangkan Bimai: Happy Dai New Year'],
    frame: 'The Dai people of Xishuangbanna in southern Yunnan celebrate their New Year in mid-April with the Water-Splashing Festival. Their twelve-year cycle is said to have the Elephant* where the Chinese zodiac has the Pig. We have not found a Dai story of how the animals were chosen.',
    where: 'The Dai people of Yunnan, China: the Tai L\u00fc of Xishuangbanna and the Tai N\u00fca of Dehong. The Tai L\u00fc share many traditions with the Tai L\u00fc of Laos, Myanmar and northern Thailand.',
    starts: 'Sangkan Bimai, the Dai New Year, at the Water-Splashing Festival around April 13.', elements: 'none', approx: true,
    lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon*', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Elephant*'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'elephant'],
    start: () => md(4, 13), fest: y => [new Date(y, 3, 13), new Date(y, 3, 15)], deco: 'dai', country: 'Xishuangbanna', hub: '12', hubLatin: 1,
    data: { animals: DAI_ANIMALS, regions: DAI_REGIONS, story: DAI_STORY, moments: {}, choices: {}, cat: null }, ratHost: 'ox', catBonus: false,
    snakeHoof: false, gate: 'dai', gateLabel: 'Sangkan Bimai', latin: true, envName: 'water', startLabel: 'Start', yang: false,
    lead: 'The Dai people of Xishuangbanna welcome the New Year with the Water-Splashing Festival. Play as any of the twelve animals and race through the rice fields, rainforest and tea mountains of southern Yunnan to the festival.',
    stagesP: 'In our game the race runs from the rice fields of Xishuangbanna, through the rainforest and across the Lancang River, over the tea mountains and through a Dai village, to the Water-Splashing Festival.',
    minute: ['The Dai people of Xishuangbanna celebrate their New Year, Sangkan Bimai, in mid-April. At the Water-Splashing Festival people splash water on each other to wash away the old year\u2019s bad luck.', 'Their twelve-year cycle is said to have the Elephant* in place of the Pig. We have not found a Dai story of a race, so in this game the race is our own idea.'],
    places: 'Stages: rice fields of Xishuangbanna, the rainforest, the Lancang (Mekong) River, the tea mountains, a Dai village, and the Water-Splashing Festival.' },
  { id: 'bo', ready: true, name: 'Tibetan telling', native: 'བོད་', festival: 'Losar', greet: ['ལོ་གསར་བཀྲ་ཤིས་བདེ་ལེགས།', 'Losar Tashi Delek: Happy New Year'],
    frame: 'At the end of the year a god calls the animals to wish him a happy New Year. The Mouse tells the Cat the wrong day and rides to the palace hidden on the Ox\u2019s back. The Cat arrives a day late and is sent away to wash its face, and it has been washing its face ever since.',
    where: 'Tibet, Bhutan, Ladakh, Sikkim and the Himalayan communities of Nepal and India, and Tibetan Buddhists worldwide.',
    starts: 'Losar, the first day of the Tibetan year, worked out here by the Phugpa calendar used in Tibet and by most Tibetans. It falls in February or early March, often on the same day as Chinese New Year, sometimes a day later, and sometimes a month later. Bhutan and some traditions (such as Tsurphu) can differ by a day or so.',
    elements: 'tibetan',
    lineup: ['Mouse', 'Ox', 'Tiger', 'Hare', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Bird', 'Dog', 'Pig'], names: ['བྱི་བ་', 'གླང་', 'སྟག་', 'ཡོས་', 'འབྲུག་', 'སྦྲུལ་', 'རྟ་', 'ལུག་', 'སྤྲེལ་', 'བྱ་', 'ཁྱི་', 'ཕག་'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'bird', 'dog', 'pig'],
    start: y => PHUGPA.losar(y), fest: y => { const s = PHUGPA.losar(y); return [new Date(y, s.m - 1, s.d - 1), new Date(y, s.m - 1, s.d + 2)]; }, deco: 'bo', country: 'Tibet and the Himalaya', hub: 'ལོ་སྐོར་', hubLatin: 1,
    data: { animals: BO_ANIMALS, regions: BO_REGIONS, story: BO_STORY, moments: BO_MOMENTS, choices: BO_CHOICES, cat: null }, ratHost: 'ox', catBonus: false,
    gate: 'bo', envName: 'khapse', latin: true, snakeHoof: false, startLabel: 'Start', yang: false,
    lead: 'Long ago a god told the animals: the first to wish him a happy New Year would be king of the animals for a year. Play as any of them, race across the Himalaya, and find out how the twelve-year cycle came to be.',
    stagesP: 'In our story the race runs from the barley fields of Lhasa, through a rhododendron forest and across the Yarlung Tsangpo, over the high Himalaya and through a Ladakhi village, to the god\u2019s palace in the clouds.',
    minute: ['A god told the animals that whoever wished him a happy New Year first would be king of the animals for a year. The Mouse told the Cat the wrong day, then hid on the slow Ox\u2019s back and jumped down first at the palace gate. The others came in turn: Tiger, Hare, Dragon, Snake, Horse, Sheep, Monkey, Bird, Dog and Pig.', 'And the Cat? It came a day late, and the gatekeeper sent it away to wash its face. It still hopes to be made king one day, so it washes its face carefully, day and night.'],
    places: 'Stages: barley fields near Lhasa, a rhododendron forest, the Yarlung Tsangpo, the high Himalaya, a Ladakhi village, and the god\u2019s palace in the clouds.' },
  { id: 'mn', ready: true, name: 'Mongolian telling', native: 'Монгол', festival: 'Tsagaan Sar', greet: ['Сар шинэдээ сайхан шинэлээрэй', 'Sar shinedee saikhan shineleerei: Happy New Month'],
    frame: 'The Camel and the Mouse both want the first year, and agree that whoever sees the first light of morning will win. The Camel faces east from a high hill, but the Mouse rides on its hump facing west, and sees the sunlight on the mountain tops first.',
    where: 'Mongolia, and Mongolic peoples such as the Buryats and Kalmyks.',
    starts: 'Tsagaan Sar, the "White Month", worked out here by the Mongolian calendar. It is usually the same day as Losar, but sometimes a day or a month apart.', elements: 'tibetan',
    lineup: ['Mouse', 'Cow', 'Tiger', 'Hare', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Hen', 'Dog', 'Pig'], names: ['хулгана', 'үхэр', 'бар', 'туулай', 'луу', 'могой', 'морь', 'хонь', 'бич', 'тахиа', 'нохой', 'гахай'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'hen', 'dog', 'pig'],
    start: y => NEWGENDEN.newYear(y), fest: y => { const s = NEWGENDEN.newYear(y); return [new Date(y, s.m - 1, s.d - 1), new Date(y, s.m - 1, s.d + 2)]; }, deco: 'mn', country: 'Mongolia', hub: 'Арван хоёр жил', hubLatin: 1,
    data: { animals: MN_ANIMALS, regions: MN_REGIONS, story: MN_STORY, moments: {}, choices: {}, cat: null }, ratHost: 'camel', catBonus: false, extra: MN_CAMEL,
    snakeHoof: false, gate: 'sun', envName: 'khadag', latin: true, startLabel: 'Эхлэл · Start', yang: false, herd: true,
    lead: 'The Camel and the Mouse both want the first year of the cycle. Whoever sees the first light of morning will win. Play as any of the animals, race across Mongolia to the hill of first light, and see who wins.',
    stagesP: 'In our game the race runs from the steppe, past the Flaming Cliffs of the Gobi and across the Orkhon River, over the Altai and through a ger camp, to the hill of first light.',
    minute: ['The Camel and the Mouse both wanted the first year, so they agreed that whoever saw the first light of morning would win. The proud Camel climbed a high hill and faced east. The little Mouse climbed onto its hump and faced west, towards the mountains. When the sun rose, its first rays lit the mountain tops, and the Mouse saw them first!', 'Mongolian herders say that is why camels roll in the ashes thrown out of the ger: they are still trying to shake off that clever mouse.'],
    places: 'Stages: the steppe at dawn, the Flaming Cliffs of the Gobi, the Orkhon River, the Altai mountains, a ger camp, and the hill of first light.' },
  { id: 'kz', ready: true, name: 'Kazakh telling', native: 'Қазақ', festival: 'Nauryz', greet: ['Наурыз құтты болсын!', 'Nauryz qutty bolsyn: Blessed Nauryz!'],
    frame: 'The animals agree that whoever sees the sunrise first will begin the cycle. The proud Camel is sure it will win because it is so tall, but the clever Mouse climbs onto its head and sees the sun first. The Camel is left without a year.',
    where: 'Kazakhstan, where the 12-year cycle is called mushel, and related Turkic calendars across Central Asia.',
    starts: 'Nauryz, the spring equinox new year, on March 22.', elements: 'none',
    lineup: ['Mouse', 'Cow', 'Snow leopard', 'Hare', 'Snail', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Hen', 'Dog', 'Boar'], names: ['тышқан', 'сиыр', 'барыс', 'қоян', 'ұлу', 'жылан', 'жылқы', 'қой', 'мешін', 'тауық', 'ит', 'доңыз'],
    sprites: ['rat', 'ox', 'leopard', 'rabbit', 'snail', 'snake', 'horse', 'sheep', 'monkey', 'hen', 'dog', 'boar'],
    start: () => md(3, 22), fest: y => [new Date(y, 2, 21), new Date(y, 2, 23)], deco: 'kz', country: 'Kazakhstan', hub: 'Мүшел', hubLatin: 1,
    data: { animals: KZ_ANIMALS, regions: KZ_REGIONS, story: KZ_STORY, moments: KZ_MOMENTS, choices: KZ_CHOICES, cat: null }, ratHost: 'camel', catBonus: false, extra: KZ_CAMEL,
    snakeHoof: false, gate: 'sun', envName: 'бауырсақ', envSay: 'baursak', latin: true, startLabel: 'Бастау · Start',
    mushel: 'Ages 13, 25, 37, 49, 61 and 73, when your own animal year comes round, are called mushel jas. Tradition says to give a favourite piece of clothing to a friend or relative, wishing them safely through the year.',
    lead: 'Long ago the animals agreed that whoever saw the sunrise first would begin the count of years. Play as any of them, race east through real places in Kazakhstan, and find out how the mushel came to be.',
    stagesP: 'The race runs east from the golden steppe, through Charyn Canyon, across the Ili River and the Tian Shan, to the ridge where the sun comes up.',
    minute: ['The animals agreed that whoever saw the sunrise first would begin the count of years. The proud Camel was sure it would win, because it was the tallest. But the clever Mouse climbed up onto the Camel’s head and saw the sun first. The other animals saw it in turn, and the Camel was left without a year.', 'Another Kazakh legend tells of a khagan, a great ruler, who drove the animals into the Ili River: the first twelve to swim across gave their names to the years.'],
    places: 'Stages: the golden steppe at dawn, Charyn Canyon, the Ili River, the Tian Shan mountains, a yurt camp, and the sunrise ridge.' },

  { id: 'tamu', ready: false, nostory: true, name: 'Tamu (Gurung) telling', native: 'तमु', festival: 'Tamu Lhosar', greet: ['तमु ल्होसारको शुभकामना', 'Best wishes for Tamu Lhosar'],
    frame: 'The Tamu (Gurung) people count time in a twelve-year cycle, the lhokhor. Its lho include the Eagle, also called the Garuda, where the Chinese zodiac has the Dragon, the Deer where it has the Pig, and the Cat where it has the Rabbit. We have not found a Tamu story of how the lho were chosen.',
    where: 'The Tamu (Gurung) people of Nepal, and Tamu communities in India, Bhutan and around the world.',
    starts: 'Tamu Lhosar, on the 15th day of the Nepali month of Poush, which falls around December 30 (in some years, such as 2023, December 31). The new lho begins at midnight.', elements: 'none', approx: true,
    lineup: ['Mouse', 'Cow', 'Tiger', 'Cat', 'Eagle', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Bird', 'Dog', 'Deer'], names: TM_NAMES,
    sprites: ['rat', 'ox', 'tiger', 'tcat', 'garuda', 'snake', 'horse', 'sheep', 'monkey', 'bird', 'dog', 'deer'],
    start: y => ({ 2023: md(12, 31) })[y] || md(12, 30), prevYear: true, fest: y => [new Date(y, 11, 29), new Date(y, 11, 31)], deco: 'tamu', country: 'the Gurung hills of Nepal', hub: 'Lhokhor', hubLatin: 1,
    data: { animals: TM_ANIMALS, regions: TM_REGIONS, story: TM_STORY, moments: {}, choices: {}, cat: null }, ratHost: 'ox', catBonus: false,
    snakeHoof: false, gate: 'tamu', envName: 'sel roti', latin: true, startLabel: 'Start', yang: false,
    lead: 'The Tamu (Gurung) people of Nepal welcome a new lho, a year of the twelve-year cycle, at Tamu Lhosar. Play as any of the twelve lho animals and race through the Gurung hills to welcome the new year.',
    stagesP: 'In our game the race runs from the terraced hills of Lamjung, through a rhododendron forest and across the Marsyangdi, below the Annapurna range and through Ghandruk, to the Lhosar celebration.',
    minute: ['The Tamu count time in a lhokhor of twelve lho: the Eagle (Garuda), Snake, Horse, Sheep, Monkey, Bird, Dog, Deer, Mouse, Cow, Tiger and Cat. Each year at Tamu Lhosar, on the 15th of Poush, they say goodbye to the old lho at midnight and welcome the new one.', 'The tradition does not tell a race. In this game the twelve lho animals race through the Gurung homeland below the Annapurna mountains to welcome the new year.'],
    places: 'Stages: the terraced hills of Lamjung, a rhododendron forest, the Marsyangdi River, below the Annapurna range, the stone village of Ghandruk, and the Lhosar celebration.' },
  { id: 'buddha', ready: true, name: 'The Buddha\u2019s gathering', native: '', festival: '', greet: ['', ''],
    frame: 'Before the Buddha left this world, he called all the animals to come and say goodbye. Only twelve came, and he named a year after each, in the order they arrived. Some tellings add a river to cross, or make it his birthday or a New Year feast.',
    where: 'Told in several Buddhist traditions. It is a different story frame, not a separate calendar.',
    starts: 'Uses the calendar of the country where it is told.', elements: 'five',
    lineup: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
    sprites: ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'], start: y => lnyMD(y), calendar: false, fest: null, deco: 'cn', country: 'India and Nepal', hub: '12', hubLatin: 1,
    data: { animals: BD_ANIMALS, regions: BD_REGIONS, story: BD_STORY, moments: { tiger: [{ r: 2, f: .3, dur: 0, say: 'This current is strong!' }], rabbit: [{ r: 2, f: .2, dur: 0, say: 'Hop, hop, hop!' }] }, choices: {}, cat: null }, ratHost: 'ox', catBonus: false,
    snakeHoof: false, gate: 'lotus', envName: 'lotus', latin: true, startLabel: 'Start',
    lead: 'Before the Buddha left this world, he called all the animals to say goodbye, and named a year after each of the twelve who came. Play as any of them and travel through the Buddhist pilgrimage places of India and Nepal.',
    stagesP: 'In our game the journey runs from Lumbini, where the Buddha was born, through a sal forest and across the Ganges, past Vulture Peak and Bodh Gaya, to the grove at Kushinagar.',
    minute: ['Before the Buddha left this world, he called all the animals to come and say goodbye. Only twelve came: the Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog and Pig. To thank them, he named a year after each, in the order they arrived.', 'In some tellings there was a wide river to cross, and the clever Rat rode across on the kind Ox\u2019s back. Other tellings make it the Buddha\u2019s birthday, or a New Year feast.'],
    places: 'Stages: Lumbini, a sal forest, the Ganges, Vulture Peak, Bodh Gaya, and the grove at Kushinagar.' }
];

// ---------- choosing a telling ----------
const TELL = (() => {
  let cur = null, custom = null; // custom: a one-off telling built for a custom race
  try { const v = localStorage.getItem('gr-tell'); if (TELLINGS.some(t => t.id === v && t.ready)) cur = v; } catch (e) {}
  const subs = [];
  function apply(id) {
    const T = typeof id === 'object' ? id : TELLINGS.find(t => t.id === id) || TELLINGS[0], d = T.data;
    // Refill the shared lists in place (rather than replacing them), so every file keeps seeing the same objects.
    const fill = (arr, src) => arr.splice(0, arr.length, ...src);
    const refill = (obj, src) => { for (const k of Object.keys(obj)) delete obj[k]; Object.assign(obj, src); };
    fill(ANIMALS, d.animals); fill(REGIONS, d.regions); refill(STORY, d.story); refill(MOMENTS, d.moments); refill(CHOICES, d.choices);
    if (typeof document !== 'undefined') { document.documentElement.dataset.telling = T.id; }
  }
  apply(cur || 'cn');
  return {
    get id() { return cur; }, get T() { return custom || TELLINGS.find(t => t.id === (cur || 'cn')); }, get isCustom() { return !!custom; },
    setCustom(T) { custom = T; apply(T); },
    clearCustom() { if (!custom) return; custom = null; apply(cur || 'cn'); subs.forEach(f => f(cur)); }, get chosen() { return !!cur; },
    set(id) { if (!TELLINGS.some(t => t.id === id && t.ready)) return; cur = id; try { localStorage.setItem('gr-tell', id); } catch (e) {} apply(id); subs.forEach(f => f(id)); },
    on(f) { subs.push(f); },
    // The zodiac year a date falls in, for a telling, and its slot (0 = Rat/Mouse ... 11 = Pig).
    yearOf(T, date) {
      const y = date.getFullYear(), s = T.start(y), mmdd = (date.getMonth() + 1) * 100 + date.getDate(), b = s.m * 100 + s.d;
      if (T.prevYear) return mmdd >= b ? y + 1 : y; // the Tamu new lho begins around Dec 30 for the year that follows
      return mmdd >= b ? y : y - 1;
    },
    slotOf: zy => ((zy - 4) % 12 + 12) % 12,
    // Tellings whose festival is on today (or on the given date)
    festNow(date = new Date()) {
      return TELLINGS.filter(t => t.fest).filter(t => [date.getFullYear() - 1, date.getFullYear(), date.getFullYear() + 1].some(y => { const [a, b] = t.fest(y); const e = new Date(b); e.setHours(23, 59, 59); return date >= a && date <= e; }));
    }
  };
})();
