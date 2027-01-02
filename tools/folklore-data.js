// "Living folklore" on the page of each telling (tools/build-pages.js): what people say and do with the animals, apart from the race.
// Each place lists the pages it was checked against, opened on 1 January 2027. The Chinese is in js/lang/.
//   cards: [heading, text]   good, hard: animals said to get along, or to need patience (ids of the pictures)   list: [heading, [id, text]...]   src: [name, address]
module.exports = {
  cn: {
    cards: [
      ["Your own animal year", "Your animal comes back every twelve years. It sounds lucky, but many people take extra care that year and wear something red, such as a belt or socks. It works best, they say, when it is a present from someone else."],
      ["The rats’ wedding night", "In old folk tales the rats hold a wedding after New Year, in some places on the 19th day. People go to bed early that night, so as not to disturb the party. Otherwise the rats may be a nuisance all year."],
      ["A dragon in the family", "Many parents hope for a Dragon child, who is said to have a lucky life. In 1976 and 1988, both Dragon years, more babies were born than usual."],
      ["Names and weddings", "Families have long looked at the animals before they chose a child’s name or a husband or wife."],
      ["Goat, Sheep or Ram?","The Chinese word yáng means all of them, so nobody is wrong. In the hot south, where people keep goats, it is usually drawn as a goat. In the cool north it is more often a sheep. Vietnam says Goat, and Japan, Korea and Mongolia say Sheep."]],
    good: [["rat", "dragon", "monkey"], ["ox", "snake", "rooster"], ["tiger", "horse", "dog"], ["rabbit", "goat", "pig"]],
    hard: [["rat", "horse"], ["ox", "goat"], ["tiger", "monkey"], ["rabbit", "rooster"], ["dragon", "dog"], ["snake", "pig"]],
    src: [["Language Log: The year of the yáng","https://languagelog.ldc.upenn.edu/nll/?p=17761"], ["China Highlights: Your own zodiac year", "https://www.chinahighlights.com/travelguide/ben-ming-nian.htm"], ["David K. Jordan: The Rats’ Wedding Day", "https://pages.ucsd.edu/~dkjordan/chin/chtales/story282.html"], ["National Geographic: What is the Chinese zodiac?", "https://www.nationalgeographic.com/history/article/what-is-the-chinese-zodiac"], ["Wikipedia: Chinese zodiac", "https://en.wikipedia.org/wiki/Chinese_zodiac"]] },
  vn: {
    cards: [
      ["“I am a Tiger”", "Ask someone’s age in Vietnam and you may hear an animal and not a number. Since each animal comes back every twelve years, people can work out the rest."],
      ["Checking the ages", "Before a wedding, a new business or a new house, some families do xem tuổi: they check whether the birth years go well together and pick a good day. Many couples smile about it and marry anyway."],
      ["The right first visitor", "Some families choose their first visitor at Tết by animal. So ask before you knock on a door early on New Year’s Day."],
      ["The rats’ wedding picture", "A famous Đông Hồ print shows a rat riding to his wedding on a horse, and a very large cat in the way. Families used to buy such prints to decorate the house for Tết."]],
    good: [["rat", "dragon", "monkey"], ["buffalo", "snake", "rooster"], ["tiger", "horse", "dog"], ["vcat", "goat", "pig"]],
    hard: [["rat", "horse"], ["buffalo", "goat"], ["tiger", "monkey"], ["vcat", "rooster"], ["dragon", "dog"], ["snake", "pig"]],
    src: [["Vietcetera: Why zodiac animals are more than symbols", "https://vietcetera.com/en/why-are-zodiac-animals-more-than-symbols-in-vietnam"], ["Vietnam Tourism: The Vietnamese zodiac", "https://www.vietnamtourism.com/en/the-vietnamese-zodiac-the-12-animals-the-year-of-the-cat"], ["VnExpress: The rat’s wedding", "https://e.vnexpress.net/news/life/what-the-rat-race-has-done-to-the-rat-s-wedding-3780319.html"]] },
  ko: {
    cards: [
      ["Gunghap, a good match", "Before a wedding some families compare the birth years of the couple. This is called gunghap. Long ago, families sent each other papers with the day and hour of birth."],
      ["Samjae, three careful years", "Some people believe that every animal has three unlucky years in a row. Three animals share them at the same time, such as the Pig, the Rabbit and the Sheep."],
      ["The three-headed hawk", "A paper charm against samjae often shows a hawk with three heads, one body and one leg. Charms are drawn in red, because evil spirits are said to fear red."],
      ["Tiger and magpie", "At New Year people liked to hang a picture of a tiger and a magpie. The tiger keeps bad spirits away, often with a big grin."]],
    good: [["tiger", "horse", "dog"], ["pig", "rabbit", "sheep"], ["monkey", "rat", "dragon"], ["snake", "rooster", "ox"]],
    hard: [["rat", "horse"], ["ox", "sheep"]],
    src: [["Hani Seoul: Gunghap guide", "https://www.haniseoul.com/travels/korea/korean-gunghap-saju-compatibility-guide"], ["The Korea Times: Samjae, three ill-fated years", "https://www.koreatimes.co.kr/lifestyle/others/20130131/222-samjae-three-ill-fated-years"], ["Korea JoongAng Daily: Lucky charms", "https://www.koreajoongangdaily.com/lifestyle/for-every-misfortune-theres-a-lucky-charm/11072803"], ["Google Arts & Culture: The Korean tiger", "https://artsandculture.google.com/story/yAUB_exZf_u-JA?hl=en"]] },
  jp: {
    cards: [
      ["Throwing beans in your year", "At Setsubun, in early February, people throw beans to drive out ogres. In the family, this is often a job for those whose animal year it is, the toshi-otoko and toshi-onna. Everyone eats as many beans as their age."],
      ["The animal on the card", "New Year cards, called nengajō, usually show the animal of the new year. Post them by late December and they all arrive on January 1."],
      ["New year, new charms", "Shrines change the animal on their wooden wish plaques, called ema, and on their charms every year."],
      ["The year of the Fire Horse", ["The Fire Horse comes once in sixty years. About 350 years ago, puppet plays and cheap storybooks spread the idea that girls born in such a year would have a fierce temper and bring their husbands bad luck. Nothing about it was true.","But people were afraid of what the neighbors would say. Women born in 1906 had a harder time finding a husband. In 1966, after two years of talk in newspapers and magazines, many couples chose to have their baby a year earlier or later. About half a million fewer children were born in Japan than in the years around it.","2026 was a Fire Horse year too. Before it began, a researcher expected no such drop, because young couples hardly think about it now."]],
      ["Why a Wild Boar and not a Pig?","Japan took over the twelve animals in the seventh century. Hardly anyone there kept pigs, and that stayed so for hundreds of years. But everybody knew the wild boar from the forest, so it took the twelfth place."]],
    src: [["Tofugu: Inoshishi, the wild boar","https://www.tofugu.com/japan/inoshishi/"], ["Nippon.com: Setsubun", "https://www.nippon.com/en/articles/-/19876"], ["CalcFYI: Japanese zodiac in modern culture", "https://calcfyi.com/guide/jp-cultural-guide/japanese-zodiac-culture/"], ["Nippon.com: The Fire Horse superstition", "https://www.nippon.com/en/articles/-/16454"]] },
  bo: {
    cards: [
      ["The four friends", "An elephant, a monkey, a hare and a partridge ask who is the oldest. Each remembers the fruit tree when it was smaller. The little bird wins: it dropped the seed! Now they share the fruit. The picture is on walls all over Tibet and Bhutan."],
      ["An animal for every birthday", "In Tibetan astrology each year of your life has an animal too. Boys begin with the Tiger and count forwards. Girls begin with the Monkey and count backwards."],
      ["Good days", "Each animal has a weekday that is good for starting something new, and one that is better for resting. Some people also pick a good day to hang prayer flags or cut their hair."],
      ["Help with hard years", "If the astrologer sees trouble ahead, families ask monks to pray. Saving the life of an animal is also said to make you stronger."]],
    src: [["Wikipedia: Four harmonious animals", "https://en.wikipedia.org/wiki/Four_harmonious_animals"], ["Study Buddhism: Animal signs and elements", "https://studybuddhism.com/en/advanced-studies/history-culture/tibetan-astrology/details-of-tibetan-astrology-3-animal-signs-and-elements"], ["Wikipedia: Tibetan astrology", "https://en.wikipedia.org/wiki/Tibetan_astrology"], ["A View on Buddhism: Tibetan astrology", "https://viewonbuddhism.org/astrology.html"]] },
  mn: {
    cards: [
      ["Ask the lama first", "Before a wedding, the boy’s family traditionally asked a lama whether the two birth years go well together. Two people of the same year were often told to look again. But two Pigs are said to be very lucky."],
      ["The right horse", "The astrologer could also say which way the groom should ride, and the colour of the horse that brings the bride home."],
      ["An hour for each animal", "The hours have animals too. The hour of the Horse was a good time for a bride to step into her new home."],
      ["The sun in the ger", "The door of a ger faces south. People who live in one can tell the time of day from the patch of sunlight that moves across the inside."]],
    good: [["rat", "dragon", "monkey"], ["ox", "snake", "hen"], ["tiger", "horse", "dog"], ["rabbit", "sheep", "pig"]],
    src: [["Rodica Pop: Astrology in the Mongolian wedding ritual (PDF)", "https://ayk.gov.tr/wp-content/uploads/2015/01/POP-Rodica-ASTROLOGY-IN-THE-MONGOLIAN-WEDDING-RITUAL.pdf"], ["Mongolian Store: The ger and the stars", "https://mongolianstore.com/?p=10499"]] },
  kz: {
    cards: [
      ["Thirteen, master of the hearth", "The first cycle ends at thirteen. A saying calls a child of thirteen the master of the hearth: old enough to help the grown-ups run the home."],
      ["A feast for a fresh start", "Some families mark the end of a cycle with a big meal. All the meat goes to the guests, and the hosts keep none for themselves."],
      ["Beware of the Hare", "Herders feared the year of the Hare most. Many of the worst winters, called jut, came in Hare years, when ice covered the grass and the animals could not eat."],
      ["Kind years and hard years", "The years of the Cow, the Snow leopard, the Snake and the Horse were said to be good for the herds. The Mouse, the Snail, the Hen and the Boar brought harder ones."]],
    src: [["e-history.kz: Mushel zhas", "https://e-history.kz/en/news/show/8501"], ["The Astana Times: Kazakh traditions from birth to adulthood", "https://astanatimes.com/2025/01/timeless-kazakh-traditions-from-birth-to-adulthood/"], ["e-history.kz: Jut in the Kazakh steppe", "https://e-history.kz/en/seo-materials/show/29470"], ["Ak Zhaik: The mushel calendar", "https://azh.kz/en/news/view/844"]] },
  th: {
    cards: [
      ["A plant for your spirit", "Old Thai zodiac books give every year a plant. The guardian spirit of everyone born that year is said to live in it."],
      ["Books for finding a match", "These painted books, called phrommachat, were used to tell fortunes and to see who would make a happy couple. People born in the year of the Rooster were told to look for an Ox, a Snake or a Naga."],
      ["A temple for your year", "Each birth year also has its own temple. Many people travel there to make merit and to ask for good luck."],
      ["Pi chong, the clashing year", "When the animal of the year does not get on with yours, it is a pi chong. Many people then visit a temple after Chinese New Year and carry a charm. The idea came with Chinese families about 200 years ago."]],
    list: ["The plant of each year", [
      ["rat", "Coconut palm or banana"],
      ["ox", "Sugar palm"],
      ["tiger", "Neem tree"],
      ["rabbit", "Coconut palm and silk-cotton tree"],
      ["naga", "Silk-cotton tree and bamboo"],
      ["snake", "Neem tree and bamboo"],
      ["horse", "Banana and hopea tree"],
      ["goat", "Bamboo"],
      ["monkey", "Jackfruit tree"],
      ["rooster", "Silk-cotton tree"],
      ["dog", "Royal lotus"],
      ["pig", "Lotus"]]],
    src: [["Brewminate: Divination and the Thai zodiac", "https://brewminate.com/whats-my-thai-horoscope-the-importance-of-divination-in-eastern-culture/"], ["British Library: The Year of the Rooster from a Thai perspective", "https://www.bl.uk/stories/blogs/posts/the-year-of-the-rooster-from-a-thai-perspective"], ["Thailand.go.th: Temples of the year of birth", "https://thailand.go.th/event-detail/001_02_019"], ["Thailand Foundation: The cursed year and how to fix it", "https://thailandfoundation.or.th/the-cursed-year-and-how-to-fix-it-from-chinese-belief-to-thai-practice/"]] },
  tai: {
    cards: [
      ["Where your soul is kept", "Each birth year has a temple with a holy relic. The soul of everyone born that year is said to be in its care."],
      ["A visit that gives you strength", "People hope to visit the temple of their year, often at New Year in April. They say it fills you with new life and washes old bad luck away."],
      ["When the temple is too far", "Some of the holy places are in other countries. So northern Thailand has temples that stand in for them, such as the one in Tak for the great golden Shwedagon in Myanmar."]],
    list: ["The temple of each year", [
      ["rat", "Phra That Si Chom Thong, Chiang Mai"],
      ["ox", "Phra That Lampang Luang, Lampang"],
      ["tiger", "Phra That Cho Hae, Phrae"],
      ["rabbit", "Phra That Chae Haeng, Nan"],
      ["naga", "Wat Phra Sing, Chiang Mai"],
      ["snake", "Chedi Chet Yod, Chiang Mai, or a copy of the great stupa of Bodh Gaya in Phayao"],
      ["horse", "The Shwedagon Pagoda in Myanmar, or its copy in Tak"],
      ["goat", "Phra That Doi Suthep, Chiang Mai"],
      ["monkey", "Phra That Phanom, Nakhon Phanom"],
      ["rooster", "Phra That Hariphunchai, Lamphun"],
      ["dog", "Wat Ket Karam, Chiang Mai, for a relic that is kept in heaven"],
      ["elephant", "Phra That Doi Tung, Chiang Rai. Most lists call this the year of the Pig."]]],
    src: [["Thairath: Relics of the birth year", "https://en.thairath.co.th/horoscope/belief/2925493"], ["Thailand.go.th: Temples of the year of birth", "https://thailand.go.th/event-detail/001_02_019"]] },
  dai: {
    cards: [
      ["Why the water flies", "A demon once stole seven girls. They found out that only one of his own hairs could beat him, and they beat him. But he burst into flames, and the sisters poured water again and again until the fire was out. That is one story of the Water-Splashing Festival."],
      ["The peacock dance", "The peacock stands for luck and happiness. Dancers show how it bathes, dries its wings, opens its tail and flies from the nest."],
      ["The elephant-foot drum", "Most dances go with a long drum shaped like an elephant’s foot. It is painted in bright colours, decorated with peacock feathers and played while you dance."],
      ["Singers who make it up", "Dai singers can make up poems as they sing. Two favourites are old tales: the story of a great flood, and the Peacock Princess."]],
    src: [["Keats School: The legend of the Water-Splashing Festival", "https://keatschinese.com/china-culture-resources/the-legend-of-the-water-splashing-festival/"], ["China Highlights: The Dai people", "https://www.chinahighlights.com/travelguide/nationality/dai.htm"], ["Countries and Their Cultures: Dai religion and expressive culture", "https://www.everyculture.com/Russia-Eurasia-China/Dai-Religion-and-Expressive-Culture.html"]] },
  tamu: {
    cards: [
      ["Passed on by the elders", "The Tamu do not hang the lho on one big race. Elders pass on old stories and what each lho means when families come together, above all at Lhosar."],
      ["Tell me your lho", "If you know someone’s lho, or barga, you can work out how old they are."],
      ["When two families talk about a wedding", "The lho of the couple is part of the talk. Some pairs are said to live in harmony. Others are told to bring a little more patience."],
      ["Songs of the rodhi", "In the old rodhi houses young people met to sing, dance and learn from each other. Elders still sing thado bhaka, slow songs that tell a story."],
      ["Dances that tell a story", "In Ghatu, girls dance very slowly to the tale of a king and a queen, while others sing and a madal drum keeps time. Sorathi tells an old legend of a king and his wives."],
      ["A new baby", "Families ask an astrologer when a child is born, and the name is given three days later."]],
    good: [["rat", "ox"], ["horse", "dog"]],
    hard: [["tiger", "monkey"]],
    src: [["Tamu Pariwar NY: The Gurung lho system", "https://www.tamupariwarny.org/gurung-lho-system"], ["Tamu Pariwar NY: Gurung Lhosar", "https://www.tamupariwarny.org/gurung-lhosar"], ["GoMyGo: Tamu Lhosar", "https://gomygo.com/blogs/amu-lhosar"], ["Wikipedia: Ghatu", "https://en.wikipedia.org/wiki/Ghatu_(dance)"], ["Tamu Samaj UK: About the Gurung", "https://tamusamajuk.com/about-gurung/"]] },
  buddha: {
    cards: [
      ["A protector for every animal", "In some Buddhist temples each birth year has its own protector, a Buddha or a bodhisattva. Manjushri looks after those born in the year of the Rabbit, and people pray to the one of their own year."],
      ["Twelve generals", "The Medicine Buddha, the Buddha of healing, has twelve heavenly generals who protect him. Each of them is linked with one of the twelve animals. The lists in China and Japan do not agree on which is which."],
      ["The bird was the Buddha", "In another Buddhist animal tale, an elephant, a monkey, a hare and a partridge learn to respect the oldest friend. At the end we hear that the partridge was the Buddha in an earlier life."]],
    src: [["Buddha Tooth Relic Temple, Singapore: Zodiac protectors", "https://www.buddhatoothrelictemple.org.sg/zodiac-protectors"], ["Wikipedia: Twelve Heavenly Generals", "https://en.wikipedia.org/wiki/Twelve_Heavenly_Generals"], ["Wikipedia: Four harmonious animals", "https://en.wikipedia.org/wiki/Four_harmonious_animals"]] },
};
