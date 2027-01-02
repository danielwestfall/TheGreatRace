// The questions people type into a search about New Year in each place, with short answers. Used by tools/build-pages.js for the New Year pages and for /new-year/questions/.
// Every answer was checked against the sources of its place (opened on 1 January 2027). The days off are for 2027: bring them up to date each December, like NEXT in tools/build-pages.js.
// Then add the Chinese in js/lang/zh-Hans.js and zh-Hant.js.   ask: [question, answer]   src: [name, address], added to the sources in tools/newyear-data.js
module.exports = {
  cn: { ask: [
    ["When is Chinese New Year 2027?", "Saturday, February 6, 2027. It starts the year of the Goat, which is also called the year of the Sheep or the Ram."],
    ["How long does Chinese New Year last?", "Fifteen days, from New Year’s Day to the Lantern Festival. In 2027 the public holiday in China is nine days long, from February 5 to 13."],
    ["Why is Chinese New Year on a different day each year?", "It follows the moon. New Year begins with a new moon, between late January and mid-February."],
    ["What do people eat at Chinese New Year?", "Dumplings in the north, a whole fish, and a sticky rice cake called niangao. Fish sounds like “more than enough”, and niangao sounds like “higher every year”."],
    ["What should you not do on Chinese New Year’s Day?", "Many people do not sweep or wash their hair that day, so that the new luck stays. They also avoid scissors, and unhappy words."],
    ["Why is Chinese New Year called the Spring Festival?","The name is only about a hundred years old. When January 1 became the official New Year, the old one needed a new name."]], src: [["China Briefing: Public holidays 2027", "https://www.china-briefing.com/news/china-public-holiday-schedule-2027-official-calendar-working-days/"], ["South China Morning Post: How long is Chinese New Year?", "https://www.scmp.com/lifestyle/arts-culture/article/3246943/frequently-asked-questions-how-long-chinese-new-year"], ["China Highlights: Chinese New Year taboos", "https://www.chinahighlights.com/travelguide/festivals/chinese-new-year-taboos.htm"]] },
  vn: { ask: [
    ["When is Tết 2027?", "Saturday, February 6, 2027. The official break in Vietnam is seven days, from February 4 to 10."],
    ["Is Tết the same as Chinese New Year?", "They are usually on the same day, because both follow the moon. But Tết has its own food, flowers and customs, and Vietnam has a Year of the Cat."],
    ["What do people eat at Tết?", "Sticky rice cakes with mung beans and pork, wrapped in leaves and boiled for hours. Bánh chưng is square and comes from the north. Bánh tét is round and comes from the south."],
    ["Who should be the first visitor at Tết?", "Someone kind and successful. The first person to step in after midnight is thought to bring luck for the whole year. This is called xông đất."],
    ["How do you say Happy New Year in Vietnamese?", "Chúc mừng năm mới. Children say it to their elders, and get lucky money in a red envelope called lì xì."],
    ["Why does Vietnam have a Year of the Cat?","Nobody knows for sure. The old name of the year, Mão, sounds like mèo, the Vietnamese word for cat. Cats also protect the rice from rats."]], src: [["Vietnam Tourism: Calendar 2027", "https://www.vietnamtourism.com/en/calendar"]] },
  ko: { ask: [
    ["When is Seollal 2027?", "Sunday, February 7, 2027. The public holiday in Korea runs from February 6 to 9."],
    ["Why is Korean New Year a day after Chinese New Year in 2027?", "Korea works out its calendar for Korean time, one hour ahead of China. In 2027 the new moon comes just before midnight in China, and just after midnight in Korea."],
    ["What do people eat at Seollal?", "Tteokguk, a clear soup with slices of white rice cake. People say that eating it makes you a year older."],
    ["What is sebae?", "A deep New Year bow. Children bow to their elders, and get good wishes and gift money called sebaetdon."],
    ["What games do Koreans play at New Year?", "Families play yunnori, a board game with four wooden sticks. Children fly kites and spin tops."],
    ["Why was Seollal not a holiday for so many years?","Japan banned it in 1907, when it was taking control of Korea. Later governments in South Korea preferred January 1. Seollal became a full holiday again in 1989."]], src: [["Office Holidays: South Korea 2027", "https://www.officeholidays.com/countries/south-korea/2027"]] },
  jp: { ask: [
    ["Does Japan celebrate Chinese New Year?", "Most people do not. New Year in Japan is on January 1. In parts of Okinawa and the Amami islands, some families still keep the old lunar date."],
    ["Why is Japanese New Year on January 1?", "Japan changed from the lunar calendar to the solar one in 1873, and New Year moved with it."],
    ["What do people eat at New Year in Japan?", "Long toshikoshi soba noodles on New Year’s Eve. Then osechi, small dishes in stacked boxes, and ozōni, a soup with rice cakes."],
    ["Why do temples in Japan ring a bell 108 times?", "It is called Joya no Kane. Buddhist temples ring their great bells on New Year’s Eve, to leave the worries of the old year behind."],
    ["What is hatsumōde?", "The first visit of the year to a shrine or temple. People go in the first days of January to pray for good luck."]], src: [["SBS: Why most of Japan no longer celebrates Lunar New Year", "https://www.sbs.com.au/language/japanese/en/article/why-most-of-japan-no-longer-celebrates-lunar-new-year/whiein854"]] },
  bo: { ask: [
    ["When is Losar 2027?", "Sunday, February 7, 2027. It starts the year of the Fire Sheep."],
    ["Is Losar the same as Chinese New Year?", "No. The Tibetan calendar has its own rules, so Losar can be on the same day or on a different one. In 2027 it is a day later."],
    ["Does Bhutan celebrate Losar?", "Yes. In 2027, February 7 and 8 are national holidays there. Families in Ladakh and Nepal celebrate it too."],
    ["What do people eat at Losar?", "Guthuk, a soup of nine ingredients with a surprise hidden in some dumplings, and khapse, crisp biscuits in twists and shapes."],
    ["How do you say Happy New Year in Tibetan?", "Losar tashi delek."]], src: [["Office Holidays: Losar in Bhutan", "https://www.officeholidays.com/holidays/bhutan/losar"], ["Wikipedia: Losar", "https://en.wikipedia.org/wiki/Losar"]] },
  mn: { ask: [
    ["When is Mongolian New Year in 2027?", "Tsagaan Sar begins on Sunday, February 7, 2027. The holiday goes on until February 9."],
    ["Is Mongolian New Year the same as Chinese New Year?", "No. Mongolia has its own calendar, so the two can be on different days. In 2027 Chinese New Year is a day earlier, on February 6."],
    ["What do people eat at Tsagaan Sar?", "Buuz, which are steamed meat dumplings, a tower of layered biscuits, and white foods made from milk. Some families make thousands of buuz for their guests."],
    ["How do people greet each other at Mongolian New Year?", "With zolgokh. The younger person holds out their arms and supports the elder’s elbows, often with a blue silk scarf."],
    ["What does Tsagaan Sar mean?", "It means “White Month” or “White Moon”. White stands for a pure and happy start."],
    ["Was Tsagaan Sar ever banned?","Yes. For much of the 20th century Mongolia’s government did not allow it as a national feast. It became a public holiday again at the end of the 1980s."]] },
  kz: { ask: [
    ["When is Nauryz 2027?", "Nauryz is around March 21 to 23. In 2027 the days off in Kazakhstan are expected to run from March 21 to 24."],
    ["Is Nauryz the same as New Year’s Day?", "No. Kazakhstan also celebrates January 1. Nauryz is the old new year of spring, when day and night are the same length."],
    ["What do people eat at Nauryz?", "Nauryz kozhe, a soup with seven ingredients. Each one stands for something good, such as health, wisdom or luck."],
    ["Why is seven important at Nauryz?", "Seven is a lucky number. Families fill seven bowls for the elders, invite seven guests and visit seven homes."],
    ["Why was Nauryz banned?","In 1926 the Soviet government stopped it, together with many old and religious customs. It came back in 1988."]], src: [["timeanddate.com: Kazakhstan 2027", "https://www.timeanddate.com/holidays/kazakhstan/2027"]] },
  th: { ask: [
    ["When is Songkran 2027?", "April 13 to 15, 2027, from Tuesday to Thursday. All three days are public holidays."],
    ["Why do people throw water at Songkran?", "Water washes away the old year, and it cools everyone down in the hottest time of the year."],
    ["Who should you not splash at Songkran?", "Monks and older people. It is polite to pour a little scented water over an elder’s hands instead."],
    ["Is Chinese New Year a public holiday in Thailand?", "Not in the whole country. In 2027 it is a holiday in four southern provinces: Narathiwat, Pattani, Satun and Yala."],
    ["How do you say Happy New Year in Thai?", "At Songkran people say “Suk san wan Songkran”. It means “Happy Songkran”."],
    ["Is Songkran the official New Year in Thailand?","Not any more. The official New Year has been January 1 since 1941. Songkran is the traditional one, and many families also keep Chinese New Year."]], src: [["Office Holidays: Thailand 2027", "https://www.officeholidays.com/countries/thailand/2027"]] },
  tai: { ask: [
    ["When is the Lanna New Year in 2027?", "In the middle of April, at the same time as Songkran. The public holiday in Thailand is April 13 to 15, 2027."],
    ["Why do people bring sand to the temple?", "To give back the sand that their feet carried away during the year. It is piled into small pagodas and decorated with paper flags."],
    ["What is dam hua?", "Younger people pour scented water over the hands of their parents and elders, who bless them in return."],
    ["What do people do on the first day of the Lanna New Year?", "They clean the house and wash themselves and their clothes, to send off the bad luck of the old year."]], src: [["Office Holidays: Thailand 2027", "https://www.officeholidays.com/countries/thailand/2027"]] },
  dai: { ask: [
    ["When is the Water-Splashing Festival in 2027?", "In the middle of April, around April 13. It is the New Year of the Dai people."],
    ["Why do people splash water at the Dai New Year?", "Being splashed is a blessing. The water washes away the troubles of the old year."],
    ["Is the Water-Splashing Festival the same as Songkran?", "They are close relatives. Both are in the middle of April and both use water, but the Dai also race dragon boats and launch bamboo rockets."],
    ["Where is the Water-Splashing Festival?", "In Xishuangbanna and Dehong, in the south-west of China. The dragon boats race on the Lancang River, which is also called the Mekong."]] },
  tamu: { ask: [
    ["Which lho is 2027?", "The Sheep, Lhu-Lho. It began at Tamu Lhosar on December 30, 2026, after the year of the Horse."],
    ["When is the next Tamu Lhosar?", "Around December 30, 2027, on the 15th of Poush in the Nepali calendar. Then the year of the Monkey begins."],
    ["What does lho mean?", "A lho is a year in the cycle of twelve animals. Your lho is the animal of the year when you were born. Many people also say barga."],
    ["How many Lhosars are there in Nepal?", "Three are well known. The Gurung celebrate Tamu Lhosar in December. Sonam Lhosar of the Tamang and Gyalpo Lhosar of the Sherpa come early in the year."],
    ["What do people eat at Tamu Lhosar?", "Sel roti, sweet rings of fried rice bread, and other festival food."],
    ["Why is Tamu Lhosar on December 30?","It is the 15th of Poush in the Nepali calendar, just after the shortest day of the year. From then on the days grow longer."]], src: [["Destinations Nepal: Types of Lhosar", "https://destinationsnepal.com/blog/types-of-lhosar-in-nepal"]] },
  sg: { ask: [
    ["When is Chinese New Year in Singapore in 2027?", "Saturday, February 6, 2027. February 6 and 7 are public holidays, and Monday, February 8 is a day off too."],
    ["What is lo hei?", "A salad of raw fish and vegetables that everyone tosses together with chopsticks. The higher the toss, people say, the better the year. It is also called yusheng."],
    ["Why do people bring two oranges in Singapore?", "Visitors bring two mandarin oranges as a wish for good luck, and are given two to take home."],
    ["Who gives red packets in Singapore?", "Older people and married couples. Each packet has a small amount of money inside."],
    ["What is Chingay?", "A big street parade, held every year since 1972, with people from all of Singapore’s communities."]], src: [["Ministry of Manpower, Singapore: Public holidays 2027", "https://mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027"], ["National Heritage Board, Singapore: Yusheng and lo hei", "https://www.roots.gov.sg/en/ich-landing/ich/yusheng-and-lo-hei"]] },
  my: { ask: [
    ["When is Chinese New Year in Malaysia in 2027?", "Saturday, February 6, 2027. February 6 and 7 are public holidays in the whole country."],
    ["What is yee sang?", "A salad of raw fish that friends and families toss together while they call out good wishes. It became popular in Malaysia and Singapore in the 1960s."],
    ["What happens on the ninth day of Chinese New Year in Malaysia?", "It is the Jade Emperor’s birthday. Hokkien families thank him with prayers and place sugar cane at the altar. Penang has a large street parade."],
    ["Why do people throw oranges into the sea in Penang?", "On the fifteenth night, single women throw mandarin oranges into the water and hope to find love."]], src: [["Office Holidays: Malaysia 2027", "https://www.officeholidays.com/countries/malaysia/2027"]] },
  hk: { ask: [
    ["Does Hong Kong celebrate Chinese New Year?", "Yes. It is one of the biggest festivals of the year there, with a night parade, flower markets and days off for everyone."],
    ["When is Chinese New Year in Hong Kong in 2027?", "Saturday, February 6, 2027. The public holidays are February 6, 8 and 9, because the second day is a Sunday."],
    ["Does Hong Kong celebrate January 1 too?", "Yes, January 1 is also a public holiday. The Chinese New Year holiday is the longer one."],
    ["What is lai see?", "The Hong Kong name for red envelopes. Elders, bosses and married people give them."],
    ["What do people eat at Chinese New Year in Hong Kong?", "Many families share poon choi, a big dish of many different foods. At the Lantern Festival they eat sweet rice balls called tong yuen."],
    ["What is poon choi, and why is it in one big bowl?","A feast in layers, with the best pieces on top. The story says that villagers once had to feed a boy emperor and his army, and had only wash basins big enough."]] },
  tp: { ask: [
    ["When is Lunar New Year in Taipei in 2027?", "Saturday, February 6, 2027. The season ends with the Lantern Festival on the fifteenth day."],
    ["What do people eat at Lunar New Year in Taipei?", "Often a hot pot at a round table on New Year’s Eve. Some of the fish is left on the plate, as a wish for more than enough every year."],
    ["Where can you see the sky lanterns?", "At Pingxi, in the hills near Taipei, at the Lantern Festival."],
    ["Where do people shop for New Year in Taipei?", "On Dihua Street. Before the holiday it becomes a New Year market with sweets and dried fruit to taste."]] },
  id: { ask: [
    ["When is Imlek 2027?", "Saturday, February 6, 2027. It is a national holiday in Indonesia, and Friday, February 5 is a shared day off."],
    ["What does Imlek mean?", "Imlek is the name for Chinese New Year in Indonesia."],
    ["Does Indonesia celebrate Chinese New Year?", "Yes. It is a national holiday, and many towns have their own way to celebrate, with lion dances, markets and parades."],
    ["What is Cap Go Meh?", "The fifteenth day of the New Year. In the city of Singkawang it is the biggest day, with lanterns and dragon dances."],
    ["Where is the New Year water fight in Indonesia?", "In Selatpanjang. People ride around in pedal cabs and splash each other for six days. It is called Cian Cui."],
    ["Was Chinese New Year banned in Indonesia?","From 1967 it could only be celebrated at home, out of sight. President Wahid ended that in 2000, and since 2003 it has been a national holiday."]], src: [["ANTARA: National holidays 2027", "https://www.antaranews.com/berita/5748023/daftar-libur-nasional-2027-dan-cuti-bersama-total-26-hari"]] },
  ph: { ask: [
    ["When is Chinese New Year in the Philippines in 2027?", "Saturday, February 6, 2027, the same day as in China."],
    ["Is Chinese New Year a holiday in the Philippines?", "Yes. February 6, 2027 is a special non-working day."],
    ["Where is Chinese New Year celebrated in Manila?", "In Binondo, known as the oldest Chinatown in the world. There are lion and dragon dances in the streets."],
    ["What food do people eat at Chinese New Year in the Philippines?", "Tikoy, a sticky rice cake that is said to keep the family together, and long noodles for a long life."]] },
  kh: { ask: [
    ["Does Cambodia celebrate Chinese New Year?", "Many families do, above all those with Chinese ancestors. It is not a public holiday, but some schools and companies close."],
    ["When is New Year in Cambodia in 2027?", "There are two. Lunar New Year is on February 6, 2027. The Khmer New Year holiday is expected from April 14 to 16."],
    ["Who are the seven angels of Khmer New Year?", "Seven sisters in an old story. Each year a different one comes down to earth, and families welcome her with fruit, flowers and candles."],
    ["What should you not do at Chinese New Year in Cambodia?", "Many families do not sweep or take out the rubbish for three days, so that they do not throw their luck away."]], src: [["Cambodianess: Customs for Chinese New Year", "https://cambodianess.com/index.php/article/customs-for-chinese-new-year-celebrations"]] }
};
