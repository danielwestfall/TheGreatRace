// The longer stories behind the short answers on the New Year pages: the "but why?" of each place. Used by tools/build-pages.js.
// h: heading   from: the question in tools/questions-data.js that it answers, word for word   p: paragraphs   t: [year, what happened]   s: [heading, paragraphs]   src: sources, all opened on 1 and 2 January 2027
// Taipei and Hong Kong use the name of the city only. Every new line needs its Chinese in js/lang/zh-Hans.js and zh-Hant.js.
module.exports = {
  jp: [{
    h: "Why did Japan leave the lunar New Year behind?", from: "Why is Japanese New Year on January 1?",
    p: [
      "For more than a thousand years, Japan kept the same kind of calendar as its neighbors. Months followed the moon, and New Year came at the edge of spring. Then, in 1872, the government changed it with 23 days of warning.",
      "By the old calendar it was the second day of the twelfth month. The next morning was January 1, 1873. The rest of the month, about four weeks, simply never happened."],
    t: [["1872","The change is announced on December 9"],["1873","January 1 becomes New Year’s Day"],["1889","A survey finds that cities have changed, but many villages have not"],["Today","January 1 for almost everyone. A few southern islands still keep the old date too"]],
    s: [
      ["Why the hurry?",["The first reason was the wider world. Japan had opened to trade with Europe and America, and every treaty, ship and letter used their dates. Leaders wanted Japan to be seen as a modern country, and one shared calendar was part of that.","The second reason was money. The old calendar adds a leap month every few years to keep up with the sun, and 1873 was going to have thirteen months. Officials were paid by the month. Ōkuma Shigenobu, who looked after the treasury, later wrote that the new calendar saved a whole month of pay. The two days left in December were not paid either."]],
      ["What did people think?",["Many were confused. Next year’s almanacs were already printed, and overnight they were only good as scrap paper. The writer Fukuzawa Yukichi quickly wrote a small book to explain the new calendar, and it sold about 100,000 copies.","Offices, schools and banks changed at once. Farmers and fishers did not. Their work followed the seasons and the tides, and January felt too cold for a festival of spring. In many villages the two calendars lived side by side for years."]],
      ["Why did it last in Japan, and not in China or Korea?",["China and Korea also moved their official New Year to January 1, Korea in 1896 and China in 1912. Families there held on to the old one, and in the end it got its holiday back. In Japan the long holiday stayed in January, and little by little the food, the shrine visits and the family gatherings moved there too."]],
      ["What is left of the old New Year?",["More than you might think. New Year cards still say “welcome, spring” in the middle of winter, because New Year used to be the start of spring. The zodiac animal stayed as well, but in Japan it now changes on January 1.","Other festivals found their own way. Some kept their number and moved to a new season. Some moved one month later to stay near the right weather. That is why Sendai holds its star festival in August, and why Obon is in August in most of Japan.","In Okinawa and the Amami islands, fishing families never stopped watching the moon, because it moves the tides. In the port of Itoman, boats still raise bright flags at the lunar New Year. On Kudaka island, people put on their best clothes, share cups of sake in pairs and dance."]]],
    src: [["National Diet Library: The Japanese calendar","https://www.ndl.go.jp/koyomi/e/history/calendar.html"],["Brewminate: How Japan deleted a month in 1872","https://brewminate.com/japan-deleted-month-meiji-1872/"],["Néojaponisme: The calendar change of 1873","https://neojaponisme.com/?p=2888"],["SBS Japanese: Why most of Japan no longer celebrates Lunar New Year","https://www.sbs.com.au/language/japanese/en/article/why-most-of-japan-no-longer-celebrates-lunar-new-year/whiein854"],["Gendai: The sudden change of calendar (in Japanese)","https://gendai.media/articles/-/58607"],["Vietnam Travel & Living: Do the Japanese still celebrate Lunar New Year?","https://vntravellive.com/en/nguoi-nhat-co-con-an-tet-nguyen-dan-sau-150-nam-tu-bo-d38387.html"],["Nippon.com: Lunar New Year in the Okinawa islands","https://www.nippon.com/en/guide-to-japan/gu900081/lunar-new-year-ceremonies-live-on-in-the-okinawa-islands.html"],["Wikipedia: Japanese New Year","https://en.wikipedia.org/wiki/Japanese_New_Year"],["Wikipedia: Ryukyu New Year","https://en.wikipedia.org/wiki/Ryukyu_New_Year"]] }],
  cn: [{
    h: "Why does China have two New Years?", from: "Why is Chinese New Year called the Spring Festival?",
    p: [
      "In 1912 China became a republic, and its new leaders chose the calendar that most of the world used. January 1 took the name that had always belonged to the first day of the lunar year, Yuandan. But almost everybody went on celebrating the old day.",
      "So in 1914 the government made peace with it. The lunar New Year could stay, under a new name: the Spring Festival. It got one day off.",
      "Later leaders tried to end it for good. From the end of 1928, the old calendar was forbidden, and so were the holiday, the firecrackers, the red couplets and the New Year visits. People closed the door and celebrated quietly at home. In the countryside many did not even close the door. In 1934 the ban was dropped.",
      "Since 1949 both have been holidays: New Year’s Day on January 1, and the Spring Festival with the moon. The second one is by far the bigger."],
    t: [["1912","January 1 becomes the official New Year"],["1914","The old New Year is named the Spring Festival"],["1928","The lunar calendar and its New Year are banned"],["1934","The ban is dropped"],["1949","Both New Years are kept"]],
    src: [["The World of Chinese: How China ended up with two New Years","https://www.theworldofchinese.com/2023/01/how-did-china-end-up-celebrating-two-new-years"]] }, {
    h: "How does the moon choose the day?", from: "Why is Chinese New Year on a different day each year?",
    p: [
      "Each month of the old calendar starts at a new moon, when the sky is dark, and the moon is full in the middle of it. Twelve of these months make about 354 days. The sun needs about 365. So every year the moon’s calendar falls eleven days behind.",
      "If nobody did anything, New Year would slide through winter into autumn. To stop that, a whole extra month is added seven times in every nineteen years. It is called a leap month.",
      "The easy rule is this: New Year is almost always the second new moon after the shortest day of the year. That is why it jumps about eleven days earlier each year, and then leaps back after a leap month. In 2025 it was January 29, in 2026 February 17, and in 2027 it is February 6.",
      "Countries also look at the moon from their own time zone. A new moon just before midnight in one place comes just after midnight in another. In 1985 that made a whole month of difference: Vietnam celebrated on January 21, and China on February 20."],
    src: [["Rocky Mountain PBS: The science of the Lunar New Year","https://rmpbs.org/blogs/history/lunar-new-year-science"],["University of British Columbia: Why the date of Lunar New Year changes","https://news.ubc.ca/2023/01/why-does-the-date-of-lunar-new-year-change/"]] }],
  ko: [{
    h: "The New Year that Korea lost, and won back", from: "Why was Seollal not a holiday for so many years?",
    p: [
      "Koreans have welcomed the lunar New Year for well over a thousand years. Old Chinese books describe it in the kingdom of Silla. Then it almost disappeared.",
      "In 1896 the kingdom took up the solar calendar, and January 1 became the official New Year. In 1907, when Japan was taking over the country, celebrating Seollal was banned. People were told to celebrate on January 1, as in Japan. The new day was called sinjeong, and the old one gujeong, the “old New Year”.",
      "After Korea was free again in 1945, the old day still did not get its holiday back. The government of South Korea thought that two New Years were a waste, and gave days off only in January. In the 1960s it even put pressure on the mills that made rice cakes for the lunar feast. Families cooked the soup and made their bows anyway.",
      "In 1985 the day was given one day off, with the careful name “Folk Day”. In 1989 it got its real name and three days. For many Koreans that was more than a holiday. It meant that something taken from them had come home."],
    t: [["1896","January 1 becomes the official New Year"],["1907","Seollal is banned"],["1985","One day off, called Folk Day"],["1989","Seollal is back, with three days off"]],
    src: [["The Korea Herald: How Seollal was lost and came back","https://www.koreaherald.com/view.php?ud=20180213001017"],["Wikipedia: Korean New Year","https://en.wikipedia.org/wiki/Korean_New_Year"],["The Diplomat: South Korea’s two New Year celebrations","https://thediplomat.com/2019/01/south-koreas-2-new-year-celebrations"]] }],
  vn: [{
    h: "Why does Vietnam have a Cat and not a Rabbit?", from: "Why does Vietnam have a Year of the Cat?",
    p: [
      "Eleven of the twelve years are almost the same in Vietnam and China. The fourth one is not. Nobody wrote down why, so people have been guessing ever since. Here are the best guesses.",
      "It may be a matter of sound. Every year also has an old name that is not the name of an animal. The fourth is Mão. To a Vietnamese ear it is very close to mèo, which means cat.",
      "It may be a matter of rice. Vietnam lives from its rice fields, and rats love rice. A cat is a farmer’s best helper. A rabbit is not much help at all.",
      "It may be a matter of home. One teacher at the University of California says that people on the dry plains of China knew the wild rabbit well, while people in Vietnam’s wet lowlands knew the cat, a friend living in the house.",
      "Grandparents have their own answer. In some families the Cat is pushed into the river by the Rat and never gets a year. In others it swims across, climbs out wet and proud, and comes fourth. That second one is the story in our race."],
    src: [["NPR: Why Vietnam celebrates the Year of the Cat","https://www.npr.org/2023/01/21/1150216367/lunar-new-year-vietnam-year-of-cat"],["VnExpress: Why the Cat and not the Rabbit","https://e.vnexpress.net/news/arts/why-vietnam-is-celebrating-the-year-of-the-cat-not-the-rabbit-4562364.html"]] }],
  bo: [{
    h: "Why is Losar sometimes a whole month away from Chinese New Year?", from: "Is Losar the same as Chinese New Year?",
    p: [
      "The two calendars look like twins. Both have months that follow the moon, and both add a leap month every two or three years so that the seasons stay in place. But each has its own rule for when to add it. If one calendar has put in its extra month and the other has not, the two New Years are a month apart.",
      "A difference of one day has another reason. Tibetan days are counted by the moon as well, and the moon does not keep to our clocks. So a Tibetan almanac sometimes has the same date twice, and sometimes leaves one out.",
      "And there is not only one Losar. The best known is Gyalpo Losar, the “royal” one, kept by Tibetans and Sherpas. Farmers and mountain valleys have kept older ones, some of them close to the shortest day of the year, after the barley harvest.",
      "Ladakh tells a story about its own early date. About four hundred years ago King Jamyang Namgyal wanted to set off on a campaign, but he was advised to wait until after New Year. He did not want to wait. So he moved New Year two months forward, and Ladakh has celebrated in December ever since."],
    src: [["Study Buddhism: The Tibetan New Year and the seasons","https://studybuddhism.com/en/advanced-studies/history-culture/tibetan-astrology/details-of-tibetan-astrology-6-new-year-and-seasons"],["Rubin Museum: Losar across Himalayan cultures","https://rubinmuseum.org/losar-celebrations-across-himalayan-cultures/"],["Wikipedia: Tibetan calendar","https://en.wikipedia.org/wiki/Tibetan_calendar"]] }],
  mn: [{
    h: "How the White Month went quiet, and came back", from: "Was Tsagaan Sar ever banned?",
    p: [
      "In the 20th century Mongolia had a socialist government for almost seventy years. It called Tsagaan Sar a leftover of old times, and the national celebration was stopped.",
      "After the country’s leader Choibalsan died in 1952, New Year became a time of mourning. From about 1960 the feast was allowed again, but only for herders in the countryside and under a new name, Herders’ Day. In town it was a working day.",
      "Families went on gathering, and the young went on greeting their elders. So when the holiday came back at the end of the 1980s, nobody had to learn it again."],
    t: [["1952","New Year becomes a time of mourning"],["1960","Herders may celebrate, as Herders’ Day"],["1989","Tsagaan Sar is a public holiday again"]],
    s: [
      ["Why white?",["White is the color of milk, and for herders milk is life. It also stands for a pure heart. So the New Year meal begins and ends with something white, and when Marco Polo wrote about the Mongol court, he said that everyone wore white for luck.","Some say that the feast was once in autumn, when the animals are fat and there is plenty of milk. In that telling it moved to the end of winter in 1206, the year Temüjin became Chinggis Khaan."]]],
    src: [["Jargal DeFacto: The meaning of Tsagaan Sar","https://jargaldefacto.com/?p=13041"],["Country Studies: Mongolia, cultural unity","https://countrystudies.us/mongolia/46.htm"],["Wikipedia: Tsagaan Sar","https://en.wikipedia.org/wiki/Tsagaan_Sar"]] }],
  kz: [{
    h: "Sixty-two years without Nauryz", from: "Why was Nauryz banned?",
    p: [
      "Nauryz is one of the oldest feasts on the steppe, but a grandmother in Kazakhstan may not have had it as a child. In 1926 the Soviet government banned it, as part of a push against religion and old customs.",
      "For more than sixty years there was no feast in the squares. Some families still cooked the seven-part soup at home and wished each other well, without making a fuss about it.",
      "In the late 1980s it became easier to speak freely. The poet Mukhtar Shakhanov asked for Nauryz in public, and writers and historians explained that it was a feast of spring, not a danger to anyone. In 1988 it was allowed in a park in Almaty and in a few other places.",
      "A year later it was all over the country. Today it has several days off, and the United Nations keeps March 21 as the International Day of Nowruz, the same feast under its Persian name."],
    t: [["1926","Nauryz is banned"],["1988","The first feast again, in Almaty"],["1991","March 22 becomes Nauryz Day"],["2009","It becomes a three-day holiday"],["2010","The United Nations names an international day"]],
    src: [["The Astana Times: How Kazakhstan brought Nauryz back","https://astanatimes.com/2026/03/nauryz-reborn-kazakhstans-journey-to-restore-national-tradition/"]] }],
  th: [{
    h: "How did Thailand get three New Years, and a year of nine months?", from: "Is Songkran the official New Year in Thailand?",
    p: [
      "Long ago the Thai year began in the fifth month of the moon calendar, around Songkran. In 1889 the king gave the country a sun calendar and fixed New Year on April 1, close to the old feast and easier to count.",
      "In 1940 the government decided to begin the year on January 1, like most of the world. To get there, one year had to be cut short. The year 2483 of the Thai calendar began in April and ended in December. It had only nine months, and January, February and March of that year never came.",
      "The prime minister, Phibun, wanted Thailand to look modern to other countries. He had changed the country’s name from Siam the year before.",
      "Songkran lost its place as the first day of the year, but not its place in people’s hearts. January 1 is for calendars. In April people still go home to their parents."],
    t: [["1889","New Year is fixed on April 1"],["1940","A year of only nine months"],["1941","New Year moves to January 1"]],
    src: [["The Nation: The year that had nine months","https://nationthailand.com/life/art-culture/40050434"],["The Nation: When was Thailand’s New Year?","https://www.nationthailand.com/thailand/general/40034215"],["National Geographic: Songkran","https://www.nationalgeographic.com/culture/article/songkran-new-year-water-fight"]] }],
  tai: [{
    h: "Why build a temple out of sand?", from: "Why do people bring sand to the temple?",
    p: [
      "Every time you leave a temple, a little sand leaves with you, stuck to your feet. Nobody means to take it, but it belongs to the temple. Once a year, at New Year, people bring it back, and a good deal more.",
      "It is useful too. The temple keeps the sand and builds with it during the year. So the small pagodas are a gift, an apology and a pile of building material, all in one.",
      "On top go paper flags called tung. In the north they have marked holy places for hundreds of years. People say that a soul that has lost its way can hold on to the tail of a flag and be pulled up to a better place. Some flags show the twelve animals, so you can bring the one for your own year."],
    s: [
      ["Why is the second day so quiet?",["The sand is carried on the middle day, called Wan Nao. The old year has gone and the new one has not arrived, so nobody is quite in charge. Nao can also mean “rotten”, and people say that a quarrel on this day will spoil the whole year. So nobody swears, nobody argues, and everybody carries sand.","The New Year itself comes on the third day, Wan Phaya Wan. That is the day for the temple, and for asking parents and teachers to forgive whatever went wrong."]]],
    src: [["Changpuak Magazine: Sand chedis and tung","https://changpuakmagazine.com/en-article/SAND-CHEDIS-AND-TUNG/871804/"],["Thailand Foundation: The Lanna New Year","https://thailandfoundation.or.th/?p=518606"]] }],
  dai: [{
    h: "The seven sisters and the fire that would not go out", from: "Why do people splash water at the Dai New Year?",
    p: [
      "The Dai tell a story about the first splash. A demon king ruled the land. Nothing could hurt him, and he had forced seven young women to live in his palace.",
      "One evening the youngest poured him plenty of wine and asked how anyone so strong could ever lose. He laughed and told her his secret: only one of his own hairs, tied around his neck, could defeat him. When he fell asleep, that is just what she did.",
      "The demon was beaten, but his head turned to fire, and everything it rolled over began to burn. So one sister picked it up and held it tight, and the others threw water over her, again and again, to keep her cool. They took turns until the fire was out at last. One telling says it took 999 days.",
      "That is why the water is a kindness. When somebody soaks you at the Dai New Year, they are doing what the sisters did for each other."],
    s: [
      ["Why do so many places have a New Year in April?",["From Sri Lanka and Nepal to Myanmar, Laos, Thailand, Cambodia and Xishuangbanna, the year turns in the middle of April. These calendars came from India long ago, and they watch the sun and not the moon. New Year is the day when the sun enters the stars of Aries, the Ram.","In ancient times that was also the first day of spring, when day and night are equally long. But the Earth wobbles very slowly, like a spinning top, and the stars have drifted away from the seasons. So the feast is now more than three weeks later than the start of spring."]]],
    src: [["Keats School: The legend of the Water-Splashing Festival","https://keatschinese.com/china-culture-resources/the-legend-of-the-water-splashing-festival/"],["Wikipedia: Water-Sprinkling Festival","https://en.wikipedia.org/wiki/Water-Sprinkling_Festival"],["Wikipedia: South and Southeast Asian solar New Year","https://en.wikipedia.org/wiki/South_and_Southeast_Asian_solar_New_Year"]] }],
  tamu: [{
    h: "Why does the Gurung year begin at the end of December?", from: "Why is Tamu Lhosar on December 30?",
    p: [
      "Look at the sun. Around December 21 the day is at its shortest. About a week later you can see that the light is coming back. For people who lived from their fields and their sheep, high in cold hills, that was the real start of a new year.",
      "The feast is set by the Nepali calendar, which follows the sun. It is always the 15th of the month of Poush, so for us it always falls on December 30 or very close to it. It does not jump around like the moon’s New Years.",
      "The Gurung call themselves Tamu. They say that their ancestors came over the mountains from the Tibetan side, and that Lhosar is older than Buddhism there and belongs to the Bön faith. Before families had written calendars, the twelve animals were how people kept track of their age: you knew your animal, and you counted the rounds."],
    s: [
      ["Why are there three Lhosars?",["Each people kept its own way of counting. The Gurung follow the sun and go first, at the end of December. The Tamang and Hyolmo keep Sonam Lhosar with the second new moon after the shortest day, in January or February. The Sherpa and Tibetans keep Gyalpo Lhosar, in February or March."]]],
    src: [["CollegeNP: Tamu Lhosar, history and the lho cycle","https://www.collegenp.com/event/tamu-lhosar-history-traditions-lhokhor"],["The Himalayan Times: Tamu Lhosar across Nepal","https://thehimalayantimes.com/nepal/tamu-lhosar-celebrated-across-nepal-as-gurung-community-welcomes-new-year"],["ECS Nepal: Tamu Losar","https://ecs.com.np/festival/tamu-gurung-losar-festival"],["Rubin Museum: Losar across Himalayan cultures","https://rubinmuseum.org/losar-celebrations-across-himalayan-cultures/"]] }],
  sg: [{
    h: "Who invented the salad that everybody throws?", from: "What is lo hei?",
    p: [
      "People in the south of China have eaten raw fish at New Year for a very long time. Fishing families had it on the seventh day, which is called everybody’s birthday. When Cantonese and Teochew families moved to Singapore and Malaysia, the dish came with them. It was plain: fish, some radish and a simple dressing.",
      "The bright one came later. In Singapore people tell of four friends, all young chefs, who were known as the Four Heavenly Kings. For New Year in 1964 they served a salad in seven colors, with crisps on top and a wish for every part of it, and the whole table tossed it together.",
      "In Malaysia they tell it differently. There it was Loke Ching Fatt, a cook from Seremban, who made a mixed yee sang many years before. Friends on both sides still argue about it, mostly with their mouths full."],
    s: [
      ["What do you say while you toss it?",["Every part that goes in has its own wish. The fish is for more than enough every year, because the words sound the same. Carrot is for good luck on its way. Crushed peanuts are a house full of gold and silver, and the crisps are a floor covered in gold.","Then everyone stands up, lifts the salad with chopsticks and calls out “lo hei”. In Cantonese it means tossing up good fortune. That is why the toss should be high, and why the table is a mess at the end."]]],
    src: [["Roots, National Heritage Board: Yusheng and lo hei","https://www.roots.gov.sg/en/ich-landing/ich/yusheng-and-lo-hei"],["Roots: The story of lo hei","https://roots.gov.sg/stories-landing/stories/lohei"],["SAYS: Who created yee sang?","https://says.com/my/news/bbc-claims-yee-sang-was-created-by-4-singaporean-chefs"]] }],
  my: [{
    h: "Why is there sugar cane on the ninth night?", from: "What happens on the ninth day of Chinese New Year in Malaysia?",
    p: [
      "The Hokkien families of Penang and Klang have a story to go with it. Long ago, at New Year, raiders came to their ancestors’ village in Fujian. The people ran into a field of sugar cane and hid between the tall stalks. They prayed to the Jade Emperor to keep them safe.",
      "They stayed there for days, and nobody found them. On the ninth day it was quiet, and they came out. It was the Jade Emperor’s birthday. So they thanked him with the plant that had hidden them.",
      "The words fit too. In Hokkien, sugar cane is kam chia, and thank you is kam sia. And cane grows tall and straight, one joint above the other, like a life that keeps getting better.",
      "That is why many Hokkien families call the ninth day greater than the first. The altars are ready by eleven on the night of the eighth, with whole stalks of cane beside them, cakes, pineapples and tall incense sticks. The feast after the prayers can go on until three or four in the morning."],
    src: [["SAYS: Pai Ti Kong, the Hokkien New Year","https://says.com/my/lifestyle/pai-ti-kong-hokkien-facts"],["South China Morning Post: The ninth day and sugar cane","https://www.scmp.com/magazines/post-magazine/short-reads/article/3252021/why-some-chinese-9th-day-lunar-new-year-most-important-its-day-they-worship-jade-emperor-and-sugar"]] }],
  hk: [{
    h: "Why does a feast come in a wash basin?", from: "What is poon choi, and why is it in one big bowl?",
    p: [
      "About 750 years ago the last boy emperor of the Song dynasty was running from the Mongol army. He and his soldiers came to the villages of what is now the New Territories, tired and hungry.",
      "The villagers wanted to give him the best food they had. But they had no dishes for a whole army. So they took their wooden wash basins, and everything went in together, one layer on top of the other. That was the first poon choi, or so the story goes.",
      "A cook from Yuen Long does not believe it. You would never serve an emperor from a basin for washing feet, he says. He tells another one: fishermen fed the poet Wen Tianxiang, who was on the run as well, and they used basins because those float beside a boat."],
    s: [
      ["How do you eat it?",["From the top down. Prawns, duck and abalone lie on top. Pork and mushrooms are in the middle. At the bottom are radish, pig skin and bean curd, which drink up all the sauce from above. Many people think that the bottom is the best part.","Everybody at the table, usually eight people, eats from the same basin. Villages still do it for weddings and to honor their ancestors, and since the 1990s the whole city does it at New Year."]]],
    src: [["Michelin Guide: Poon choi of the walled villages","https://guide.michelin.com/hk/en/article/features/walled-village-poon-choi-disappearing-tradition-hong-kong"],["Wikipedia: Poon choi","https://en.wikipedia.org/wiki/Poon_choi"]] }],
  tp: [{
    h: "Before they were wishes, they were messages", from: "Where can you see the sky lanterns?",
    p: [
      "Pingxi lies in steep green hills, and in the 1800s it was a long way from help. In winter, bandits came to rob the villages. So the families climbed up into the mountains with what they could carry, and hid.",
      "A few people stayed near the village to keep watch. When the danger was over, they sent lanterns up into the night sky, and everybody on the mountain knew: it is safe, come home. That was around the fifteenth day of the new year.",
      "The bandits are long gone, but the lanterns stayed. Today people write a wish on the paper before they let it go, and the color has a meaning too, such as luck, love or money.",
      "An older legend says that a clever general, Zhuge Liang, sent the first ones as signals in a war. They look a little like his hat, and they are still called Kongming lanterns after him."],
    s: [
      ["Where do they come down?",["In the trees and the rivers, and that is a real problem for the hills. People in Pingxi go out to collect them, and a shop will swap old lanterns for things like soap or paper. One group is working on a lantern that burns up completely in the air. In our game Lantern sky, nothing is left behind."]]],
    src: [["Cathay Pacific: The story of the Pingxi Lantern Festival","https://www.cathaypacific.com/cx/en_GB/inspiration/travel/story-pingxi-lantern-festival.html"],["CNN Travel: The sky lanterns of Pingxi","https://amp.cnn.com/cnn/travel/article/taiwan-pingxi-lanterns"]] }],
  id: [{
    h: "The years when the lions stayed indoors", from: "Was Chinese New Year banned in Indonesia?",
    p: [
      "If you had walked through Jakarta at Imlek in 1980, you would have seen almost nothing. In 1967 President Suharto ordered that Chinese customs should be kept inside the family, out of sight. There were no lion dances in the street, no Chinese writing on the shops and no Chinese songs on the radio.",
      "The government said that it wanted everyone to become alike. For Indonesians with Chinese ancestors, it felt as if a part of them had to be hidden. They went on celebrating at home, with the door closed.",
      "In January 2000 President Abdurrahman Wahid, whom everybody called Gus Dur, took the old order away. A Muslim scholar himself, he believed that a country of many peoples should have room for the feasts of all of them. That year lions danced in public again.",
      "In 2003 his successor, Megawati Sukarnoputri, made Imlek a holiday for the whole country. Many people still think of Gus Dur every New Year."],
    t: [["1967","Chinese customs only at home"],["2000","The order is taken back"],["2003","Imlek is a national holiday"]],
    src: [["VOI: The years when Imlek was hidden","https://voi.id/en/memori/32721"],["Jakarta Globe: Gus Dur’s legacy at Lunar New Year","https://jakartaglobe.id/news/gus-durs-legacy-lives-on-each-lunar-new-year"]] }],
  ph: [{
    h: "Why is the oldest Chinatown in the world in Manila?", from: "Where is Chinese New Year celebrated in Manila?",
    p: [
      "In the 1590s Manila was ruled from Spain, and it could not do without its Chinese merchants. But the Spanish did not quite trust them. They themselves lived behind the thick walls of Intramuros, on one side of the Pasig River.",
      "So in 1594 the governor, Luis Pérez Dasmariñas, set up a town on the other side of the river. It was for Chinese people who had become Catholic, and it was near enough to keep an eye on. That town was Binondo.",
      "It was meant to keep people apart, and it did the opposite. Chinese and Filipino families married, traded and cooked together for more than four hundred years. Today you can eat hopia, a Chinese pastry, filled with ube, the purple yam that Filipinos love.",
      "For a long time New Year was a feast for the Chinese families only. Then the neighbors came to look at the dragons, and then they joined in. Since 2012 it has been a day off for the whole country."],
    t: [["1594","Binondo is founded"],["2012","Chinese New Year is a day off for everyone"],["2024","Binondo turns 430"]],
    src: [["Philippine Information Agency: Binondo turns 430","https://mirror.pia.gov.ph/features/2024/02/05/binondoworlds-oldest-chinatownturns-430"],["GMA News: Why Chinese New Year matters to Filipinos (in Filipino)","https://www.gmanetwork.com/news/balitambayan/trending/896913/chinese-new-year-ano-ang-kahalagahan-para-sa-mga-pilipino/story/"]] }],
  kh: [{
    h: "A riddle, two eagles and seven sisters", from: "Who are the seven angels of Khmer New Year?",
    p: [
      "Once there was a clever boy called Thomabal, who understood the language of birds. The god Kabel Moha Prom heard people praise him, and he grew jealous. He came down with a riddle. “If you cannot answer in seven days, I win your head. If you can, you win mine.”",
      "This was the riddle: where is happiness in the morning, at noon and in the evening?",
      "Thomabal thought for six days. Then, tired and sad, he lay down under a tall tree. Two eagles were talking in the branches, and one of them knew the answer. In the morning happiness is in the face, so people wash their faces. At noon it is in the chest, so they splash it with cool water. In the evening it is in the feet, so they wash them before bed.",
      "The god had lost, and a promise is a promise. But his head was so full of power that it was not safe on the earth, in the air or in the sea. So his seven daughters promised to look after it on holy Mount Meru, each of them for one year.",
      "That is why a new angel comes every New Year. Each sister belongs to one day of the week, and she comes on the weekday when the year begins. And the small hills of sand that people build at the temple? They are Mount Meru."],
    src: [["Cambodge Mag: The legend of Khmer New Year","https://cambodgemag.com/en/post/tradition-the-legend-of-khmer-new-year-chaul-chnam-thmey-ប-ណ-យច-លឆ-ន-ថ-ម"]] }],
};
