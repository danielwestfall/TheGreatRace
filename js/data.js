// All the words and facts the site and game use. Edit text here.
let ANIMALS = [
  { id:'rat', name:'Rat', han:'鼠', py:'shǔ', el:'Water', yy:'Yang', hours:'11 pm to 1 am', friends:['dragon','monkey'],
    traits:['Quick-witted','Resourceful','Adaptable'],
    land:1.0, water:.75, jump:1.0, ab:'ride', abT:'ox', abN:'Hitch a ride', abD:'Press the power button when the Ox is close to ride on its back.',
    legend:'The Rat was small and could not swim well, so it asked the kind Ox for a ride across the river. Just before the Ox reached the Jade Emperor, the Rat leapt off its head and landed first.',
    other:'Some tellings say the Rat also pushed its friend the Cat into the river, or simply forgot to wake it.',
    fact:'Being first is lucky: the Rat starts every 12-year cycle and stands for wealth and plenty.',
    intro:'The Jade Emperor has called a Great Race. The first twelve animals to reach his palace will each give their name to a year. You are small, but you are clever. Your friend the Cat asked you to wake it up this morning...',
    end:'In the legend, the Rat came first by riding the Ox and jumping off at the very end.' },
  { id:'ox', name:'Ox', han:'牛', py:'niú', el:'Earth', yy:'Yin', hours:'1 am to 3 am', friends:['snake','rooster'],
    traits:['Hard-working','Dependable','Patient'],
    land:.92, water:1.05, jump:.85, ab:'charge', abN:'Steady stride', abD:'Whirlpools never spin you around, and your power gives a long, strong push forward.',
    legend:'The Ox was strong and steady and woke up early. It kindly carried the little Rat across the river, but the Rat jumped ahead at the finish, so the Ox came second.',
    other:'In most tellings the Ox never knew the Rat was planning to jump.',
    fact:'Oxen pulled the ploughs on Chinese farms for thousands of years, so the Ox stands for hard work and a good harvest.',
    intro:'You woke before sunrise, as you always do. You are not the fastest, but nothing stops you. At the river, a tiny voice asks for a ride...',
    end:'In the legend, the Ox came second after carrying the Rat across the river.' },
  { id:'tiger', name:'Tiger', han:'虎', py:'hǔ', el:'Wood', yy:'Yang', hours:'3 am to 5 am', friends:['horse','dog'],
    traits:['Brave','Confident','Competitive'],
    land:1.1, water:.95, jump:1.0, ab:'swim', abN:'Mighty swim', abD:'A burst of power that is twice as fast in water.',
    legend:'The Tiger was powerful, but the river\u2019s current kept pushing it downstream. It fought the water all the way across and dragged itself ashore in third place.',
    other:'Some tellings say the Tiger was so proud it never asked for help.',
    fact:'The stripes on a tiger\u2019s forehead look like the character 王 (wáng), which means king.',
    intro:'You are the strongest animal in the race, and everyone knows it. But the great river does not care how strong you are...',
    end:'In the legend, the Tiger came third after fighting the river\u2019s current.' },
  { id:'rabbit', name:'Rabbit', han:'兔', py:'tù', el:'Wood', yy:'Yin', hours:'5 am to 7 am', friends:['goat','pig'],
    traits:['Gentle','Kind','Graceful'],
    land:1.05, water:.6, jump:1.15, ab:'leap', abN:'Moon leap', abD:'You can jump twice in the air, and your power is a giant leap forward.',
    legend:'The Rabbit could not swim, so it hopped across the river on stepping stones and then clung to a floating log. A puff of wind from the Dragon blew the log to shore, and the Rabbit came fourth.',
    other:'Some tellings say the Rabbit hopped across on the backs of the other animals.',
    fact:'In Chinese folklore the Jade Rabbit lives on the Moon. China named its Moon rover Yutu, meaning Jade Rabbit.',
    intro:'You cannot swim a single stroke. But you can hop higher than anyone, and there are stones in the river...',
    end:'In the legend, the Rabbit came fourth, helped across the river by the Dragon\u2019s breath.' },
  { id:'dragon', name:'Dragon', han:'龙', py:'lóng', el:'Earth', yy:'Yang', hours:'7 am to 9 am', friends:['rat','monkey'],
    traits:['Confident','Generous','Ambitious'],
    land:1.0, water:1.0, jump:1.0, ab:'fly', abN:'Take flight', abD:'Soar over everything for a few seconds.',
    legend:'Everyone expected the Dragon, who can fly, to win. But it stopped to make rain for a village whose crops were dying, then blew the Rabbit\u2019s log to shore. The Jade Emperor was so impressed by its kindness that it got fifth place with honour.',
    other:'Some tellings say the Dragon was busy putting out a fire instead of making rain.',
    fact:'Chinese dragons live in rivers and seas and bring the rain. Dragon years are a popular time to have babies.',
    intro:'You could win this race easily. You can fly. But down in the rice terraces, the farmers are looking up at a cloudless sky, and their fields are dry...',
    end:'In the legend, the Dragon came fifth because it stopped to help others.' },
  { id:'snake', name:'Snake', han:'蛇', py:'shé', el:'Fire', yy:'Yin', hours:'9 am to 11 am', friends:['ox','rooster'],
    traits:['Wise','Calm','Intuitive'],
    land:.9, water:.9, jump:.9, ab:'ride', abT:'horse', abN:'Secret stowaway', abD:'When the Horse is close, coil around its hoof and ride in secret.',
    legend:'The Snake had no legs to run with, so it quietly coiled around the Horse\u2019s hoof. At the finish it darted out, the Horse jumped back in fright, and the Snake slipped into sixth place.',
    other:'In some tellings the Snake simply slithered across the river all by itself.',
    fact:'In China the Snake is sometimes called the little dragon, 小龙 (xiǎo lóng).',
    intro:'You have no legs, and the others are already galloping away. But the Horse is running right past you, hooves thundering...',
    end:'In the legend, the Snake came sixth by riding on the Horse\u2019s hoof.' },
  { id:'horse', name:'Horse', han:'马', py:'mǎ', el:'Fire', yy:'Yang', hours:'11 am to 1 pm', friends:['tiger','dog'],
    traits:['Energetic','Free-spirited','Warm'],
    land:1.2, water:.8, jump:1.05, ab:'gallop', abN:'Gallop', abD:'The fastest burst of speed on land.',
    legend:'The Horse galloped hard the whole way. At the very end, the Snake shot out from its hoof, and the startled Horse reared back and came seventh.',
    other:'Some say the Horse never noticed the stowaway until that moment.',
    fact:'2026 is the Year of the Fire Horse, which only comes once every 60 years.',
    intro:'You are the fastest runner on land. The wind is in your mane and the finish is ahead. Did something just tickle your hoof?',
    end:'In the legend, the Horse came seventh after the Snake surprised it.' },
  { id:'goat', get name() { return YANG.name; }, han:'羊', py:'yáng', el:'Earth', yy:'Yin', hours:'1 pm to 3 pm', friends:['rabbit','pig'],
    traits:['Gentle','Creative','Kind-hearted'],
    land:1.0, water:.7, jump:1.05, ab:'raft', abN:'Build a raft', abD:'In water, ride a raft at full speed. On land, a quick dash.',
    get legend() { const N = YANG.name; return 'The ' + N + ', the Monkey and the Rooster found a raft and crossed the river together. The ' + N + ' reached the palace first of the three and came eighth.'; },
    other:'羊 can mean goat, sheep or ram, and tellings differ on which. Use the switch to see all three.',
    get fact() { return 'Because 羊 means goat, sheep and ram, you will see the Year of the Goat, Sheep and Ram. 2027 is a Fire ' + YANG.name + ' year.'; },
    intro:'The river is wide and you do not like getting wet. Luckily, you have friends, and the Rooster has found a raft...',
    get end() { return 'In the legend, the ' + YANG.name + ' came eighth after crossing the river on a raft with friends.'; } },
  { id:'monkey', name:'Monkey', han:'猴', py:'hóu', el:'Metal', yy:'Yang', hours:'3 pm to 5 pm', friends:['rat','dragon'],
    traits:['Clever','Curious','Playful'],
    land:1.0, water:.75, jump:1.1, ab:'raft', abN:'Build a raft', abD:'In water, ride a raft at full speed. On land, a quick dash.',
    get legend() { return 'The Monkey helped the ' + YANG.name + ' and Rooster cross on a raft, pulling away the weeds and branches that blocked their way. It came ninth.'; },
    other:'Some tellings say the Monkey swung through the trees for part of the race.',
    fact:'The Monkey King, Sun Wukong, from the 16th-century novel Journey to the West, is one of China\u2019s most famous characters.',
    intro:'You are the cleverest climber in the race. The river is choked with weeds and branches, but you have quick hands...',
    end:'In the legend, the Monkey came ninth, clearing the way for the raft.' },
  { id:'rooster', name:'Rooster', han:'鸡', py:'jī', el:'Metal', yy:'Yin', hours:'5 pm to 7 pm', friends:['ox','snake'],
    traits:['Hard-working','Observant','Honest'],
    land:.95, water:.7, jump:1.1, ab:'raft', abN:'Build a raft', abD:'In water, ride a raft at full speed. On land, a quick dash.',
    get legend() { return 'The Rooster found the raft, and with the ' + YANG.name + ' and Monkey it steered them all to the far bank. It came tenth.'; },
    other:'Some tellings say the Rooster crowed to wake the other animals for the race.',
    fact:'In Chinese, 鸡 (jī), chicken, sounds like 吉 (jí), which means lucky.',
    intro:'You crowed at dawn to wake the world, and now the race is on. You can flap, but you cannot fly far, and the river is wide...',
    end:'In the legend, the Rooster came tenth, steering the raft to shore.' },
  { id:'dog', name:'Dog', han:'狗', py:'gǒu', el:'Earth', yy:'Yang', hours:'7 pm to 9 pm', friends:['tiger','horse'],
    traits:['Loyal','Honest','Protective'],
    land:1.05, water:1.05, jump:1.0, ab:'swim', abN:'Doggy paddle', abD:'A fast burst of paddling, best in water.',
    legend:'The Dog was the best swimmer of all, but the cool river water was so much fun that it stopped to play and take a bath. It came eleventh.',
    other:'In some tellings the Dog also stopped to dry off in the sun.',
    fact:'An old Chinese saying, 狗来富, says a dog that comes to your house brings good fortune.',
    intro:'You are the best swimmer in the whole race. The river sparkles. It looks so cool, and so much fun...',
    end:'In the legend, the Dog came eleventh because it stopped to play in the river.' },
  { id:'pig', name:'Pig', han:'猪', py:'zhū', el:'Water', yy:'Yin', hours:'9 pm to 11 pm', friends:['rabbit','goat'],
    traits:['Generous','Easygoing','Warm-hearted'],
    land:.92, water:.82, jump:.92, ab:'feast', abN:'Snack power', abD:'Eat a snack for a long, happy boost.',
    legend:'The Pig got hungry along the way, stopped for a feast, and then had a little nap. It strolled in last, happy and full, and took twelfth place.',
    other:'Some tellings say the Pig was late because a wolf knocked down its house.',
    fact:'The character for home, 家 (jiā), is a roof with a pig underneath: a home with a pig had plenty.',
    intro:'The race is long and you are already a bit hungry. Somewhere ahead, someone is steaming dumplings...',
    end:'In the legend, the Pig came twelfth after a feast and a nap.' }
];

let CAT = { id:'cat', name:'Cat', han:'猫', py:'māo', el:'', yy:'', hours:'', friends:[],
  traits:['Independent','Curious','Sleepy'],
  land:1.08, water:.55, jump:1.15, ab:'leap', abN:'Pounce', abD:'You can jump twice, and your power is a giant pounce.',
  legend:'The Cat asked its friend the Rat to wake it up for the race. The Rat never did. By the time the Cat woke, the race was over and all twelve places were taken.',
  other:'In Vietnam\u2019s zodiac, the Cat takes the Rabbit\u2019s place.',
  fact:'This is why, the story says, cats have chased rats ever since.',
  intro:'Zzz... You were sure the Rat would wake you. You open one eye. The sun is high. Everyone has gone!',
  end:'In the legend, the Cat overslept and missed the race, so there is no Year of the Cat in China.' };

const ELEMENTS = {
  Metal:{ han:'金', py:'jīn', c:'#b8bcc4', d:'Strong-willed, determined and sharp.' },
  Water:{ han:'水', py:'shuǐ', c:'#2d6fb3', d:'Wise, flexible and good at understanding people.' },
  Wood: { han:'木', py:'mù', c:'#3f9a4c', d:'Kind, generous and full of growing ideas.' },
  Fire: { han:'火', py:'huǒ', c:'#e0452b', d:'Passionate, bold and full of energy.' },
  Earth:{ han:'土', py:'tǔ', c:'#8a6420', d:'Steady, patient and practical.' }
};
// The last digit of the zodiac year gives the element: 0-1 Metal, 2-3 Water, 4-5 Wood, 6-7 Fire, 8-9 Earth.
const EL_ORDER = ['Metal','Metal','Water','Water','Wood','Wood','Fire','Fire','Earth','Earth'];

let REGIONS = [
  { id:'terraces', name:'Rice terraces', place:'Yuanyang, Yunnan', len:2600,
    fact:'The Hani people have carved these rice terraces into the mountains for over 1,300 years. They are a UNESCO World Heritage Site.' , about:"High in the mountains of south-west China, the Hani people have shaped whole hillsides into thousands of rice terraces. Streams from the forests at the top of the mountains flow down through every terrace, so the water reaches each field. In winter and early spring the flooded terraces shine like mirrors at sunrise.", see:["Sunrise over the flooded terraces at Duoyishu", "Mushroom-shaped Hani houses with thatched roofs", "Ducks and fish raised right in the rice fields"], stage:"Run down the terraces at dawn, and jump the rocks and muddy puddles.", unesco:"UNESCO World Heritage Site since 2013"
  },
  { id:'bamboo', name:'Bamboo sea', place:'Sichuan', len:2600,
    fact:'Giant pandas live in the wild only in the mountains of central China, mostly in Sichuan. Bamboo is almost all they eat.' , about:"Sichuan is a misty, mountainous province in central China, famous for giant pandas, bamboo forests and spicy food. The Sichuan Giant Panda Sanctuaries protect a large share of the world's wild pandas. Bamboo grows so fast that some kinds shoot up almost a metre in a day.", see:["Giant pandas at the research base in Chengdu", "The Shunan Bamboo Sea, a forest of bamboo-covered hills", "Sichuan pepper, which makes your mouth tingle"], stage:"Run through the bamboo, jump the stumps and bounce off bent stalks. Look out for a friendly panda.", unesco:"Panda sanctuaries: UNESCO World Heritage Site since 2006"
  },
  { id:'river', name:'The great river', place:'Three Gorges, Yangtze River', len:3600,
    fact:'The Yangtze is the longest river in Asia, about 6,300 km long. It flows from the high Tibetan Plateau all the way to Shanghai.' , about:"The Three Gorges are three deep canyons on the Yangtze River: Qutang, Wu and Xiling. For centuries poets and painters celebrated their steep cliffs and fast water. Today the Three Gorges Dam, the largest hydropower station in the world, holds back the river nearby.", see:["Qutang Gorge, the shortest and most dramatic of the three", "Boats sailing between the towering cliffs", "The rare Yangtze finless porpoise, which lives only in this river system"], stage:"The legend's great river: hop the stepping stones, catch a log, jump the whirlpools, or swim for it.", unesco:""
  },
  { id:'peaks', name:'Mountains in the clouds', place:'Huangshan, Anhui', len:2800,
    fact:'Huangshan, the Yellow Mountain, is famous for its granite peaks, twisted pines and seas of cloud. It inspired centuries of Chinese ink painting.' , about:"Huangshan, the Yellow Mountain, in Anhui province is a range of granite peaks that rise above a sea of clouds. It is famous for four wonders: strangely shaped pines, odd rocks, the sea of clouds and hot springs. Its highest point, Lotus Peak, is 1,864 metres tall.", see:["The Welcoming Guest Pine, which seems to wave at visitors", "Sunrise over the sea of clouds", "Stone steps carved up the cliffs"], stage:"Leap from peak to peak over the clouds. Fall, and a gust of wind lifts you back.", unesco:"UNESCO World Heritage Site since 1990"
  },
  { id:'wall', name:'The Great Wall', place:'Mutianyu, near Beijing', len:2600,
    fact:'The Great Wall was built and rebuilt over 2,000 years. All its sections together stretch over 20,000 km.' , about:"The Great Wall is not one wall but many, built and rebuilt by different dynasties over about 2,000 years to protect China's northern borders. The Mutianyu section, about 70 km from Beijing, was rebuilt during the Ming dynasty and winds over green, and in winter snowy, mountains.", see:["Mutianyu's many watchtowers along the ridge", "The view of the wall snaking over the hills", "A toboggan slide back down the mountain"], stage:"Race along the top of the wall through the snow, past watchtowers and loose bricks.", unesco:"UNESCO World Heritage Site since 1987"
  },
  { id:'palace', name:'The Jade Palace', place:'Forbidden City, Beijing, and the clouds above', len:2200,
    fact:'The Forbidden City in Beijing was home to emperors for almost 500 years. Its roofs are yellow-gold, the colour of the emperor.' , about:"The Forbidden City in the heart of Beijing was the palace of 24 emperors of the Ming and Qing dynasties, from 1420 to 1912. Ordinary people were not allowed in, which is how it got its name. Today it is the Palace Museum. In the legend, the Jade Emperor rules from a palace in the heavens.", see:["Golden-yellow roofs, a colour only the emperor could use", "Red walls and gates covered in rows of golden studs", "Stone lions guarding the gates"], stage:"Dash through the red gates and up into the clouds to the Jade Emperor's Heavenly Palace.", unesco:"UNESCO World Heritage Site since 1987"
  }
];

// Legend moments for the computer-controlled animals. at = region index, f = how far through it (0 to 1).
let MOMENTS = {
  dragon:[{r:0,f:.45,dur:4,say:'Rain for the farmers!'},{r:2,f:.7,dur:0,say:'A puff of wind for Rabbit!'}],
  pig:[{r:1,f:.5,dur:3,say:'Dumplings!'},{r:5,f:.3,dur:4,say:'Zzz...'}],
  dog:[{r:2,f:.45,dur:4,say:'Splash! So fun!'}],
  tiger:[{r:2,f:.3,dur:0,say:'This current is strong!'}],
  rabbit:[{r:2,f:.2,dur:0,say:'Hop, hop, hop!'}],
  monkey:[{r:2,f:.4,dur:0,say:'Clearing the weeds!'}],
  rooster:[{r:2,f:.85,dur:0,say:'Land ahoy!'}],
  goat:[{r:2,f:.15,dur:0,say:'All aboard the raft!'}],
  horse:[{r:3,f:.5,dur:0,say:'Nobody is faster!'}],
  ox:[{r:2,f:.05,dur:0,say:'Hop on, little Rat.'}]
};

// Choices the player makes in some chapters.
let CHOICES = {
  rat:{ r:0, f:0, q:'Your friend the Cat is still asleep. Will you wake it up?',
    a:[{t:'Wake the Cat', flag:'wokeCat'},{t:'Let it sleep', flag:'catSleeps'}] },
  ox:{ r:2, f:0, q:'A tiny Rat asks to ride on your back across the river. Will you carry it?',
    a:[{t:'Hop on, little friend', flag:'carry'},{t:'Sorry, not today', flag:'noCarry'}] },
  dragon:{ r:0, f:.42, q:'The farmers\u2019 fields are dry and their rice is dying. Will you stop to bring rain?',
    a:[{t:'Bring the rain', flag:'rain', pause:4},{t:'Keep racing', flag:'noRain'}] },
  dog:{ r:2, f:.4, q:'The river is cool and sparkling. Stop for a splash?',
    a:[{t:'Splash time!', flag:'splash', pause:3},{t:'Keep swimming', flag:'noSplash'}] },
  pig:{ r:1, f:.45, q:'Someone has left a steaming basket of dumplings by the path. Stop for a snack?',
    a:[{t:'Yum, dumplings!', flag:'feast', pause:2, boost:6},{t:'Keep running', flag:'noFeast'}] }
};

const ENDINGS = {
  wokeCat:'You woke the Cat, and it raced too. In the legend the Rat did not, and that is why cats and rats are not friends.',
  catSleeps:'You let the Cat sleep, just like the Rat in the legend. You have unlocked the Cat\u2019s chapter.',
  carry:'You carried the Rat, just like the kind Ox in the legend.',
  noCarry:'You did not carry the Rat. In the legend the Ox did, and the Rat sneaked first place.',
  rain:'You saved the farmers\u2019 crops. The Jade Emperor praises your kind heart.',
  noRain:'You raced on. In the legend the Dragon stopped to help, and the Emperor honoured it for its kindness.',
  // for tellings without the Jade Emperor, and custom races
  rainOwn:'You brought rain to the dry fields. In our story, everyone there thanks you.',
  noRainOwn:'You raced on, and the fields are still waiting for rain.',
  carryVn:'You carried the Rat, just like the kind Water Buffalo in the legend.',
  noCarryVn:'You did not carry the Rat. In the legend the Water Buffalo did, and the Rat sneaked first place.',
  splash:'You had the best bath of your life. Some things are worth being late for.',
  noSplash:'You resisted the river! In the legend the Dog could not.',
  feast:'Full and happy, you got a big burst of energy.',
  noFeast:'You skipped the snack. In the legend the Pig never could.'
};

// Storybook lines shown (and read aloud) as you enter each stage. `all` is used unless the animal has its own line.
// Use {N} for the Goat / Sheep / Ram name, which follows the switch in yang.js.
let STORY = {
  terraces: {
    all:'At dawn the Jade Emperor\u2019s messengers called out: the first twelve animals to reach his palace will each give their name to a year. The race begins in the rice terraces of Yunnan!',
    rat:'You are the smallest animal in the race, but you are also the cleverest. The Ox is big and strong. Stay close to it.',
    ox:'You are slow, but you never give up. You set off before sunrise and keep on plodding, step after step.',
    dragon:'You could fly straight to the palace. But down below, the farmers\u2019 fields are dry...',
    snake:'You are not the fastest, but you are the sneakiest. You can hear the Horse galloping up behind you...',
    cat:'Zzz... The Cat is still fast asleep. The Rat promised to wake it. Did the Rat forget?'
  },
  bamboo: {
    all:'The path climbs into the misty bamboo forests of Sichuan. Pandas munch on bamboo and watch the racers hurry by.',
    pig:'Mmm, what is that smell? Somewhere in this forest, someone is steaming dumplings. Your tummy rumbles.',
    horse:'You are the fastest runner on land, and you know it. Nobody will catch you here!'
  },
  river: {
    all:'Now comes the hardest part: the great river. It is wide, fast and cold, and every animal must find its own way across.',
    rat:'You cannot swim this river alone. The kind Ox is wading in. Maybe it will carry you?',
    ox:'A tiny voice squeaks behind you. It is the Rat, asking for a ride.',
    tiger:'You are strong, but the current is stronger. Swim with all your might!',
    rabbit:'You cannot swim! Hop from stone to stone and log to log.',
    dragon:'From the sky you see the little Rabbit clinging to a log. A puff of your breath could blow it safely to shore.',
    goat:'You do not like getting wet. Luckily, the Rooster has found a raft, and the Monkey is clearing the way!',
    monkey:'Your friends have a raft, but the river is choked with weeds and branches. You have quick hands. Clear the way!',
    rooster:'You spotted a raft by the bank. With the {N} and the Monkey, you push off into the current.',
    dog:'The water is cool and sparkling. Just a quick splash would not hurt...',
    pig:'The river looks very wet. And very far. You start to paddle, slowly.',
    cat:'Cats hate getting wet! The stones in the river are your only way across.'
  },
  peaks: {
    all:'On the far bank, the trail climbs the granite peaks of Huangshan, high above a sea of clouds. Mind the gaps between the cliffs!',
    tiger:'That river cost you precious time. Now you are on land again, and land is where a tiger is fastest. Sprint and catch up!',
    horse:'You are galloping well ahead. But something is tickling your hoof...',
    snake:'You are coiled tight around the Horse\u2019s hoof. It has no idea you are there. Shh!'
  },
  wall: {
    all:'Snow is falling on the Great Wall. The palace is close now. Can you hear the drums?',
    dog:'You are soaking wet from all that splashing, and the snow is cold. Better run to warm up!',
    pig:'You are so full, and the snow is so soft. Maybe just a little nap? No! Keep going!'
  },
  palace: {
    all:'The Jade Emperor\u2019s palace floats in the clouds ahead. One last dash! Who will reach the gate first?',
    rat:'The Ox is almost there. Jump down and dash ahead!',
    snake:'The gate is right ahead. Uncoil and surprise the Horse!',
    horse:'So close! Nobody is faster than you... are they?',
    cat:'The palace gate! But have the twelve places already been taken?'
  }
};

// ---- The five elements (五行 wǔxíng) in more depth, and their powers in the race.
// feeds / checks follow the two classic cycles: 相生 xiāngshēng (generating) and 相克 xiāngkè (overcoming).
Object.assign(ELEMENTS.Wood,  { season:'Spring', direction:'East', colour:'Green', virtue:'Kindness', traits:['Generous','Growing','Idealistic'],
  more:'Wood is the energy of spring and new growth. Wood people tend to be warm, cooperative and always planning something new. They can take on too much at once.',
  feeds:'Fire', checks:'Earth', why:'Wood burns to feed Fire, and roots break up Earth.',
  power:{ n:'Spring leap', d:'Bounce into a long, high leap forward, like a sapling springing up. Great for clearing gaps and obstacles.' } });
Object.assign(ELEMENTS.Fire,  { season:'Summer', direction:'South', colour:'Red', virtue:'Courtesy', traits:['Passionate','Bold','Lively'],
  more:'Fire is the energy of summer, warmth and light. Fire people tend to be enthusiastic leaders who light up a room. They can burn out if they never rest.',
  feeds:'Earth', checks:'Metal', why:'Fire leaves ash that becomes Earth, and Fire melts Metal.',
  power:{ n:'Blaze', d:'Burst forward in a trail of flames. The fastest dash of all the elements, but it is short.' } });
Object.assign(ELEMENTS.Earth, { season:'Late summer, between the seasons', direction:'Centre', colour:'Yellow', virtue:'Trust', traits:['Steady','Patient','Reliable'],
  more:'Earth is the steady centre that holds the other elements together. Earth people tend to be dependable, practical and caring. They can be slow to change their minds.',
  feeds:'Metal', checks:'Water', why:'Metal ores form inside the Earth, and Earth banks hold back Water.',
  power:{ n:'Steady earth', d:'Stones rise under your feet. Puddles, whirlpools and snow drifts cannot slow you, and you can run straight over gaps.' } });
Object.assign(ELEMENTS.Metal, { season:'Autumn', direction:'West', colour:'White', virtue:'Righteousness', traits:['Determined','Disciplined','Sharp'],
  more:'Metal is the energy of autumn, harvest and clear edges. Metal people tend to be focused, organised and true to their word. They can be stubborn.',
  feeds:'Water', checks:'Wood', why:'Cool Metal gathers drops of Water, and a Metal axe cuts Wood.',
  power:{ n:'Iron charge', d:'Turn tough as iron and smash straight through rocks, stumps, bricks and drums without stumbling.' } });
Object.assign(ELEMENTS.Water, { season:'Winter', direction:'North', colour:'Black and dark blue', virtue:'Wisdom', traits:['Wise','Flexible','Calm'],
  more:'Water is the energy of winter, rest and deep thought. Water people tend to be thoughtful, adaptable and good listeners. They can worry and keep feelings hidden.',
  feeds:'Wood', checks:'Fire', why:'Water nourishes Wood, and Water puts out Fire.',
  power:{ n:'Flowing water', d:'Glide like a river. Very fast while swimming, and puddles, whirlpools and snow drifts cannot slow you.' } });
const EL_LIST = ['Wood', 'Fire', 'Earth', 'Metal', 'Water']; // in generating order

// What each element brings out in each animal.
const ELEMENT_PAIRS = {
  rat:{ Wood:'A Wood Rat is a friendly planner who grows big ideas from small beginnings.', Fire:'A Fire Rat is quick, daring and full of energy, always first to try something new.', Earth:'An Earth Rat is a careful saver: sensible, steady and good with money.', Metal:'A Metal Rat is clever and determined, with a sharp eye for opportunity.', Water:'A Water Rat is wise and persuasive, and can talk its way out of anything.' },
  ox:{ Wood:'A Wood Ox is a hard worker with a big heart who builds things that last.', Fire:'A Fire Ox is a strong, confident leader who is not afraid of hard jobs.', Earth:'An Earth Ox is the steadiest of all: patient, honest and completely reliable.', Metal:'A Metal Ox is tough and tireless, and never gives up once it has decided.', Water:'A Water Ox is calm and thoughtful, and works quietly towards its goals.' },
  tiger:{ Wood:'A Wood Tiger is a brave team player who loves helping others grow.', Fire:'A Fire Tiger is bold and unstoppable, a born adventurer.', Earth:'An Earth Tiger is brave but sensible, and thinks before it pounces.', Metal:'A Metal Tiger is fiercely determined and full of confidence.', Water:'A Water Tiger is a wise, calm leader who reads people well.' },
  rabbit:{ Wood:'A Wood Rabbit is gentle, kind and generous to everyone.', Fire:'A Fire Rabbit is warm and lively, with a playful spark.', Earth:'An Earth Rabbit is quietly dependable and loves a cosy home.', Metal:'A Metal Rabbit is graceful but strong-willed, with high standards.', Water:'A Water Rabbit is dreamy and sensitive, with a rich imagination.' },
  dragon:{ Wood:'A Wood Dragon is creative and inventive, always dreaming up something new.', Fire:'A Fire Dragon is powerful and passionate, a fearless star.', Earth:'An Earth Dragon is a fair, steady leader that others trust.', Metal:'A Metal Dragon is mighty and strong-willed, the toughest dragon of all.', Water:'A Water Dragon is wise and calm, and knows when to wait.' },
  snake:{ Wood:'A Wood Snake is wise and artistic, with a love of beautiful things.', Fire:'A Fire Snake is charming and sharp-minded, a natural performer.', Earth:'An Earth Snake is calm and practical, and never rushes a decision.', Metal:'A Metal Snake is clever and independent, and sets its own path.', Water:'A Water Snake is deep-thinking and intuitive, and notices everything.' },
  horse:{ Wood:'A Wood Horse is friendly and hard-working, and loves good company.', Fire:'A Fire Horse is the most spirited of all: free, bold and dazzling.', Earth:'An Earth Horse is a fast runner with a sensible head on its shoulders.', Metal:'A Metal Horse is strong and independent, and loves a challenge.', Water:'A Water Horse is adaptable and cheerful, and goes with the flow.' },
  goat:{ Wood:'A Wood {N} is kind and generous, and always ready to help a friend.', Fire:'A Fire {N} is creative and brave, and follows its heart.', Earth:'An Earth {N} is gentle and dependable, and cares for its family.', Metal:'A Metal {N} is artistic and determined, with a strong sense of right.', Water:'A Water {N} is peaceful and understanding, and gets along with everyone.' },
  monkey:{ Wood:'A Wood Monkey is curious and inventive, always learning something new.', Fire:'A Fire Monkey is playful and full of energy, the life of the party.', Earth:'An Earth Monkey is clever but calm, and gives good advice.', Metal:'A Metal Monkey is smart and confident, and loves to win.', Water:'A Water Monkey is witty and wise, and solves puzzles others cannot.' },
  rooster:{ Wood:'A Wood Rooster is honest and fair, and works well in a team.', Fire:'A Fire Rooster is proud and dynamic, and loves to be seen.', Earth:'An Earth Rooster is organised and hard-working, and gets things done.', Metal:'A Metal Rooster is sharp, precise and very determined.', Water:'A Water Rooster is clever and calm, and explains things clearly.' },
  dog:{ Wood:'A Wood Dog is warm and loyal, and loves helping others.', Fire:'A Fire Dog is brave and adventurous, a true hero.', Earth:'An Earth Dog is fair, patient and a rock for its friends.', Metal:'A Metal Dog is fiercely loyal and stands up for what is right.', Water:'A Water Dog is kind and easy-going, and always listens.' },
  pig:{ Wood:'A Wood Pig is generous and cheerful, and brings people together.', Fire:'A Fire Pig is warm-hearted and brave, and loves life to the full.', Earth:'An Earth Pig is patient and kind, and enjoys the simple things.', Metal:'A Metal Pig is honest and strong, and keeps its promises.', Water:'A Water Pig is gentle and understanding, and sees the best in everyone.' },
  cat:{ Wood:'A Wood Cat is gentle and curious, and loves a sunny nap spot.', Fire:'A Fire Cat is bold and playful, and pounces on every chance.', Earth:'An Earth Cat is calm and cosy, and knows exactly what it wants.', Metal:'A Metal Cat is sharp-eyed and independent, a true hunter.', Water:'A Water Cat is quiet and clever, and watches everything.' }
};
