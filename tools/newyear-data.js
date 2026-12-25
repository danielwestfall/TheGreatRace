// What tools/build-pages.js needs for the pages in /new-year/: how each place welcomes the new year, what it shares with other places
// and what is special there. The customs of a telling come from NEWYEAR in js/tellings.js. Only the places below that have no telling
// of their own (more) carry their own customs, each checked against the sources listed with it.
//
//   where   how the place is named in "New Year in ..."
//   shared  { custom's number in the list: [themes] }     A theme is something several places do, each in its own way.
//   own     the numbers of the customs that stand out there; like: { number: [places that do something close to it] }
//   more    further customs, numbered on from the telling's own: [title, text]
const THEMES = {
  clean: ['A clean start', 'Homes are cleaned before the new year, to leave the old year’s bad luck behind.'],
  food: ['A special meal together', 'Families gather for food that is made for the new year. Every place has its own dishes.'],
  elders: ['Respect for elders', 'Younger people visit or greet their elders, who give them good wishes or a blessing.'],
  money: ['Lucky money', 'Children receive money for the new year, often in a small envelope.'],
  temple: ['Visiting a temple or shrine', 'People go to a temple, a monastery or a shrine to pray or to make an offering.'],
  door: ['Decorations that bring luck', 'Lucky words, flowers, pine or lanterns welcome the new year at home.'],
  farewell: ['Noise, fire and light', 'Firecrackers, fireworks, torches or bonfires see the old year out.'],
  dance: ['Lion and dragon dances', 'Dancers bring a lion or a dragon to life, with drums and gongs.'],
  lantern: ['Lanterns', 'People light lanterns, or send them up into the night sky.'],
  play: ['Games, music and races', 'The holiday is a time for games, songs, dancing or boat races.'],
  water: ['Water that washes away the old year', 'In the April heat, scented water is poured with care, and water is splashed for fun.'],
  ancestors: ['Remembering the ancestors', 'Families set out food for those who came before them.']
};
const PLACES = {
  cn: { slug: 'china', pics: ['cn-palace', 'cn-wall'], shared: { 0: ['clean', 'door'], 2: ['money', 'elders'], 3: ['farewell', 'dance'] }, own: [1, 4], themes: ['food', 'lantern'], like: { 4: ['hk', 'tp'] },
    lead: 'The Spring Festival lasts for fifteen days, from the first new moon of the year to the first full moon. Chinese families have carried many of its customs to other countries.' },
  vn: { slug: 'vietnam', pics: ['vn-vn-hoian', 'vn-vn-hue'], shared: { 2: ['ancestors'], 3: ['money', 'elders'], 6: ['clean'] }, own: [1, 4, 5], themes: ['food', 'door'],
    lead: 'Tết is usually on the same day as Chinese New Year, but it has its own dishes, its own flowers and its own way to choose the first visitor.',
    more: [['A fresh start', 'Before Tết, families clean their homes and pay back what they owe.']], src: [['Radio Free Asia: Lunar New Year across Asia', 'https://rfa.org/english/asia/2025/01/28/lunar-new-year-2025-china-korea-vietnam-tibet-laos-cambodia-myanmar/']] },
  ko: { slug: 'korea', pics: ['ko-ko-hanok', 'ko-ko-palace'], shared: { 0: ['ancestors', 'food'], 1: ['elders', 'money'] }, own: [2, 3], themes: ['play'],
    lead: 'Seollal is a family day: a table for the ancestors, a deep bow to the elders, a bowl of soup, and then a game with four sticks.' },
  jp: { slug: 'japan', pics: ['jp-jp-hall', 'jp-jp-shirakawa'], shared: { 0: ['clean', 'door'], 2: ['temple'], 4: ['money'] }, own: [1, 3], themes: ['food'],
    lead: 'Japan keeps the twelve animals but starts its year on January 1. Many of the customs are close to those of its neighbours, even though the date is not.' },
  bo: { slug: 'tibet-and-the-himalaya', pics: ['bo-bo-palace', 'bo-bo-village'], shared: { 1: ['farewell'], 3: ['temple'] }, own: [0, 2], themes: ['clean', 'food'],
    lead: 'Losar begins with a bowl of soup that tells you something about yourself, and with torches that chase the old year away.' },
  mn: { slug: 'mongolia', pics: ['mn-mn-camp', 'mn-mn-hill'], shared: { 0: ['clean', 'food'], 4: ['elders'] }, own: [1, 2, 3], themes: ['elders', 'food'],
    lead: 'Tsagaan Sar means “White Month”. It is a time of white foods, blue silk and visits to the oldest people in the family first.' },
  kz: { slug: 'kazakhstan', pics: ['kz-kz-aul', 'kz-kz-steppe'], shared: { 2: ['clean'], 3: ['play'] }, own: [0, 1], themes: ['food'],
    lead: 'Nauryz is a spring festival. It comes when day and night are the same length, and the number seven is everywhere.' },
  th: { slug: 'thailand', pics: ['th-th-sukhothai', 'th-th-hall'], shared: { 1: ['water', 'temple'], 2: ['water', 'elders'] }, own: [0, 3], themes: ['temple', 'water'], like: { 0: ['tai'], 3: ['dai'] },
    lead: 'Songkran comes in the hottest part of the year, so water is at the heart of it: poured gently in the temple, and thrown with joy in the street.' },
  tai: { slug: 'northern-thailand', pics: ['tai-ln-city', 'tai-ln-hall'], shared: { 0: ['clean'], 3: ['water', 'elders'] }, own: [1, 2], themes: ['temple'], like: { 2: ['th'] },
    lead: 'The Lanna people of the north keep Songkran in their own way, with a name for each day and bright paper flags on hills of sand.' },
  dai: { slug: 'xishuangbanna', pics: ['dai-dai-village', 'dai-dai-square'], shared: { 0: ['water', 'temple'], 1: ['water'] }, own: [2, 3], themes: ['play', 'lantern'],
    lead: 'The Dai people live in the south of China, but their new year is in April, like that of their neighbours in Thailand and Laos.' },
  tamu: { slug: 'tamu-gurung-nepal', pics: ['tamu-tm-village', 'tamu-tm-hall'], shared: { 0: ['farewell', 'play'], 1: ['elders'] }, own: [2, 3], themes: ['food', 'play'],
    lead: 'Tamu Lhosar comes at the end of December. It is one of several new years in Nepal, and it belongs to the Tamu, or Gurung, people.' },
  sg: { slug: 'singapore', where: 'Singapore', pics: ['city-sg-old', 'city-sg-new'], date: 'cn', name: 'Chinese New Year', shared: { 0: ['clean', 'door'], 1: ['food', 'elders'], 2: ['money'] }, own: [3, 4, 5], themes: ['food'], like: { 4: ['my'] },
    when: 'On the same day as in China, between late January and mid-February. The first two days are public holidays.', lead: 'Families in Singapore keep the old customs, and have added some of their own. People of every background join in the street parade.',
    more: [['Getting ready', 'Families clean the house to sweep away bad luck. They hang up couplets and red paper cuttings, and bring home pussy willow, which is believed to bring wealth.'],
      ['The reunion dinner', 'On New Year’s Eve the family eats together, usually at the home of its eldest member, and stays up past midnight. In the morning, children pay their respects to their elders.'],
      ['Red packets', 'Older people and married couples give red packets with a small amount of money inside.'],
      ['A pair of oranges', 'Visitors bring two mandarin oranges for the family they visit, and are given two in return.'],
      ['Tossing yusheng', 'Everyone stands around a big plate of raw fish and vegetables, calls out good wishes and tosses it with chopsticks. The higher the toss, people say, the better the year.'],
      ['Chingay', 'The Chingay street parade has been held every year since 1972, with stilt walkers, jugglers and people from all of Singapore’s communities.']],
    src: [['National Heritage Board, Singapore: Chinese New Year', 'https://www.roots.gov.sg/ich-landing/ich/Chinese-New-Year'], ['Wikipedia: Chinese New Year customs in Singapore', 'https://en.wikipedia.org/wiki/Chinese_New_Year_customs_in_Singapore'], ['Office Holidays: Chinese New Year', 'https://www.officeholidays.com/byday/chinese-new-year']] },
  my: { slug: 'malaysia', where: 'Malaysia', pics: ['city-my-penang', 'city-my-kl'], date: 'cn', name: 'Chinese New Year', shared: { 0: ['food'], 1: ['money', 'elders'], 2: ['dance'] }, own: [3, 4, 5], themes: ['food'], like: { 3: ['sg'] },
    when: 'On the same day as in China, between late January and mid-February. The first two days are public holidays.', lead: 'Families whose ancestors came from different parts of China each keep their own special days, so the festival changes from town to town.',
    more: [['The reunion dinner', 'Families travel home to eat together on New Year’s Eve, and some stay up late into the night.'],
      ['Ang pow', 'On the first day people visit their elders, and red envelopes called ang pow are given and received.'],
      ['Lion dances', 'The drums of the lion dance draw crowds from every background, in streets and in shopping centres.'],
      ['Tossing yee sang', 'Friends and families toss a salad of raw fish together and wish each other a good year. It became popular in Malaysia and Singapore in the 1960s.'],
      ['The Jade Emperor’s birthday', 'On the ninth day, Hokkien families thank the Jade Emperor with prayers, and place stalks of sugar cane at the family altar. Penang has a large street parade.'],
      ['Oranges in the sea', 'On the fifteenth night, in Penang and other places, single women throw mandarin oranges into the water and hope to find love.']],
    src: [['Malay Mail: Customs of the Cantonese, Hokkien and Hakka', 'https://www.malaymail.com/news/malaysia/2025/01/28/think-chinese-new-year-traditions-are-all-the-same-heres-a-beginners-guide-to-some-of-the-customs-of-the-cantonese-hokkien-and-hakka/161724'], ['Free Malaysia Today: Traditions shaped closer to home', 'https://www.freemalaysiatoday.com/category/leisure/2026/02/19/chinese-new-year-traditions-shaped-closer-to-home'], ['Kuala Lumpur City: The 15 days of Chinese New Year', 'https://kualalumpurcity.my/?p=8541'], ['Office Holidays: Chinese New Year', 'https://www.officeholidays.com/byday/chinese-new-year']] },
  hk: { slug: 'hong-kong', where: 'Hong Kong', pics: ['city-hong-kong'], date: 'cn', name: 'Chinese New Year', shared: { 0: ['clean', 'food'], 1: ['money', 'elders'], 2: ['dance', 'farewell'], 3: ['lantern', 'food'] }, own: [4, 5, 6], themes: ['door', 'temple'],
    when: 'Between late January and mid-February. The first three days are public holidays.', lead: 'The city fills with flowers in the last week of the old year. Then come a night parade, fireworks over the harbour and a wish thrown into a tree.',
    more: [['Cleaning and dinner', 'Homes are cleaned to make room for good fortune. On New Year’s Eve many families share poon choi, a big dish of many different foods.'],
      ['Lai see', 'Elders, bosses and married people give red envelopes, called lai see here.'],
      ['Parade and fireworks', 'A night parade opens the festival, with lion and dragon dances. Fireworks usually light up the harbour on the second day.'],
      ['The Lantern Festival', 'On the fifteenth day families look at lanterns, solve riddles and eat sweet rice balls called tong yuen.'],
      ['Flower markets', 'For about a week before New Year’s Day, people shop at flower markets for plants with lucky meanings. The largest is in Victoria Park.'],
      ['Pinwheels at Che Kung Temple', 'Visitors to Che Kung Temple turn a copper windmill for luck, and take a paper pinwheel home.'],
      ['The wishing trees', 'At Lam Tsuen, people tie a written wish to a mandarin orange and throw it into a tree. The higher it lands, the luckier it is said to be.']],
    src: [['Hong Kong Tourism Board: Chinese New Year traditions', 'https://www.discoverhongkong.com/us/explore/culture/chinese-new-year-traditions.html'], ['Office Holidays: Chinese New Year', 'https://www.officeholidays.com/byday/chinese-new-year']] },
  tp: { slug: 'taipei', where: 'Taipei', pics: ['city-taipei'], date: 'cn', name: 'Lunar New Year', shared: { 0: ['door', 'dance'], 1: ['money', 'elders'], 2: ['temple'] }, own: [3, 4, 5], themes: ['food', 'lantern'],
    when: 'Between late January and mid-February. The season ends with the Lantern Festival on the fifteenth day.', lead: 'The season starts in a busy old market street and ends with lanterns rising over the hills.',
    more: [['Red paper and lions', 'Red paper scrolls with lines of poetry go up around the door. Lion dancers visit, and people “feed” the lion a red envelope.'],
      ['Red envelopes', 'Elders give children lucky money, and grown-up children give red envelopes to their parents and grandparents.'],
      ['The first temple visit', 'Many people welcome the year at a temple around midnight, or go on the first morning to pray for good fortune.'],
      ['Around the hot pot', 'The New Year’s Eve dinner is often a hot pot at a round table. Fish means “more than enough every year”, so some of it is left on the plate.'],
      ['The market on Dihua Street', 'Before the holiday, Dihua Street becomes a New Year market with sweets, dried fruit and other good things to taste.'],
      ['Sky lanterns at Pingxi', 'At the Lantern Festival, paper sky lanterns float up over the hills of Pingxi, near the city.']],
    src: [['Taipei City Government: Dishes for New Year’s Eve', 'https://travel.taipei/en/pictorial/article/53996'], ['National Geographic (partner content): New Year traditions in Taipei', 'https://www.nationalgeographic.com/travel/slideshow/partner-content-exploring-chinese-new-year-traditions-in-taipei'], ['Taipei Tourism: Lunar New Year in Taipei', 'https://www.taipeitourism.org/lunar-new-year-taipei/']] }
};
// The four times of year when these new years begin.
const WHEN = [
  ['With the new moon', 'These places follow the moon, so the date moves from year to year, between late January and early March.', ['cn', 'vn', 'ko', 'mn', 'bo', 'sg', 'my', 'hk', 'tp']],
  ['When spring begins', 'Nauryz is at the spring equinox in March, when day and night are the same length.', ['kz']],
  ['In the April heat', 'In mid-April the sun moves into Aries. It is the hottest time of the year, just right for water.', ['th', 'tai', 'dai']],
  ['In the middle of winter', 'Two of the new years are close together, at the end of December and on January 1.', ['tamu', 'jp']]
];
module.exports = { THEMES, PLACES, WHEN };
