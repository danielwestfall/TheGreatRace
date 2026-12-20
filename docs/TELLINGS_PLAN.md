# Plan: every telling of the legend

The site now opens with **Choose a telling**. Each telling has its own animals, its own story, its own six stages, its own year start, its own festival, and its own Story mode. Tellings are named after the people and places that tell them, not as "versions" of the Chinese one.

Status: **ready** = playable and watchable now. **planned** = shown on the site with its facts, marked "Coming soon".

| Telling | Status | What is different | When the year starts | Festival |
|---|---|---|---|---|
| Chinese | ready | The Jade Emperor's race; the Rat tricks the Cat | Lunar New Year (some use Lìchūn, around Feb 4) | Spring Festival, to the Lantern Festival |
| Vietnamese | ready | Water Buffalo for Ox, Cat for Rabbit; the Cat swims and comes 4th | Tết (usually the same day; 1985 and 2007 differ) | Tết Nguyên Đán |
| Korean | ready | Sheep; race of the twelve guardians (Sibijisin) | Seollal | Seollal |
| Japanese | ready | Sheep, Wild Boar; a god's New Year greeting; the Rat gives the Cat the wrong day | January 1 | Shōgatsu |
| Thai | ready | Naga for Dragon | Songkran, April 13 (traditionally the 1st day of the 5th lunar month) | Songkran |
| Lanna | ready | Elephant for Pig | April new year | Pi Mai Mueang / Water-Splashing Festival |
| Tibetan | ready | Hare, Bird; Iron for Metal; male and female years; the Cat must wash its face | Losar (needs a date table) | Losar |
| Mongolian | ready | Cow, Hen; the Camel and the Mouse | Tsagaan Sar (needs a date table) | Tsagaan Sar |
| Kazakh | ready | Snow Leopard, Snail, Hen, Boar; "who sees the sunrise first" | Nauryz, March 22 | Nauryz, March 21–23 |
| Tamu (Gurung) | ready | Garuda, Deer, Cat, Bird | Tamu Lhosar, 15 Poush (~Dec 30) | Tamu Lhosar |
| The Buddha's gathering | ready | A different frame: the Buddha's farewell, not a race | Calendar of the teller | — |

## What each telling needs before it can be ready

1. **Animals**: data for each animal (name in the local language, traits, legend line, game stats), and sprites for new animals.
2. **Six stages**: real places in that country, each with a backdrop, a fact and an "about" page. The game mechanics (terraces, forest, river, cliffs, town, palace) are reused with new obstacle skins where needed.
3. **Story lines**: a storybook card for each stage, for each animal where the legend says something about it.
4. **Story mode**: about 16 narrated pages.
5. **Festival look**: decorations and greeting for its festival days.
6. **Review**: a check of names, places and story by someone from that culture. Items marked `check:` in `js/tellings.js` are not yet confirmed.

## Telling by telling

### Japanese (ready)
- Animals: Rat 子 ne, Ox 丑 ushi, Tiger 寅 tora, Rabbit 卯 u, Dragon 辰 tatsu, Snake 巳 mi, Horse 午 uma, Sheep 未 hitsuji, Monkey 申 saru, Rooster 酉 tori, Dog 戌 inu, Wild boar 亥 i. New sprite: `boar`.
- Story: a god sends a letter: the first twelve to greet him on New Year's morning will each be king for a year. The Rat tells the Cat it is January 2. The Ox sets out at midnight with the Rat riding secretly, and the Rat jumps off at the gate. The Cat arrives a day late.
- Accuracy note: the god is shown as a shrine hall in the clouds, not as a figure.
- Stages: tea fields below Mount Fuji · Arashiyama bamboo grove · a river crossing · Fushimi Inari's torii gates · snowy Shirakawa-gō · the god's hall in the clouds.
- Festival: Shōgatsu, Jan 1–3 (kadomatsu, shimenawa, kagami mochi decorations).

### Korean (ready)
- The Rat-and-Cat episode is left out: the sources do not give it for Korea. Add it only if a Korean source confirms it.
- Same story and order as the Chinese telling, with the Sheep (양). Names in Hangul are in `js/tellings.js`.
- Stages: Jeju's stone walls · Damyang bamboo grove · the Han River · Seoraksan · a hanok village · a palace above Gyeongbokgung.
- Festival: Seollal (3 days).

### Thai, and Lanna and Dai
- Thai: Naga in place of the Dragon; the year name changes at Songkran (April 13). Thai year names are in `js/tellings.js`. New sprite: `naga`.
- Lanna and Dai: Elephant in place of the Pig. New sprite: `elephant`. To check: Lanna and Dai names, and whether the Dai fifth animal is a Dragon or a Naga.
- There is no single widely told Thai race story in our sources yet; research Thai and Lanna tellings before writing Story mode.

### Tibetan and Mongolian
- Tibetan: Mouse, Ox, Tiger, Hare, Dragon, Snake, Horse, Sheep, Monkey, Bird, Dog, Pig, with elements Wood, Fire, Earth, Iron, Water, each male then female. A Tibetan tale tells that the Cat came a day late, was told to wash its face, and has washed its face ever since. New sprite: `bird`.
- Mongolian: Cow and Hen. Mongolian and Kazakh tales share the Camel and Mouse story.
- Needs: Losar and Tsagaan Sar date tables (they can be a month after Chinese New Year), and the birthday finder shows a caution until then.

### Kazakh (ready)
- Mouse, Cow, Snow leopard (barys), Hare, Snail (ulu), Snake, Horse, Sheep, Monkey, Hen, Dog, Boar. The cycle is called mushel. Mushel ages (13, 25, 37, 49...) are shown on the animal pages and in the birthday finder.
- Story ("How Animals Met the Sun"): whoever sees the sunrise first begins the count of years. The proud Camel trusts its height; the Mouse climbs onto the Camel's head (not its hump, per azh.kz) and sees the sun first; the others see it in turn; the Camel is left without a year. The Ili River stage mentions the second legend (a khan drives the animals into the Ili and the first twelve across name the years).
- In the game the Camel races as a 13th animal, carries the Mouse, stops on the ridge to stare at the sky, and is never placed ("No year"). The race east across the country is the game's own addition, and story mode says so ("In our story...").
- No five elements: the finder and intro say so, and the five powers are offered as "bonus powers".
- Sprites: `leopard`, `snail`, `hen`, `camel` (Bactrian), with a triangular tumar amulet in place of the Chinese knot. Stages: the steppe at dawn · Charyn Canyon · the Ili River · the Tian Shan · a yurt camp (aul) · the sunrise ridge. Collectibles are baursak.
- Year starts at Nauryz, March 22.

### Tamu (Gurung)
- Twelve lho: Garuda, Snake, Horse, Sheep, Monkey, Bird, Dog, Deer, Mouse, Cow, Tiger, Cat. In the game they line up with the same years as the Chinese animals: Garuda with the Dragon year, Deer with Pig, Cat with Rabbit, Bird with Rooster.
- The new lho begins at Tamu Lhosar, 15 Poush (around December 30), at midnight.
- To check with a Tamu cultural organisation (such as Tamu Hyula Chhonja Dhi): the Tamu names of each lho, the story told about the cycle, and how Garuda should be shown.
- New sprites: `garuda`, `deer`, `bird`. Stages: Lamjung's terraced hills · a rhododendron forest · the Marsyangdi River · the Annapurna range · Ghandruk village · a hall in the clouds.

### The Buddha's gathering
- A story frame told in many Buddhist countries: the Buddha calls the animals before leaving the world and only twelve come; or a birthday or New Year feast. It uses the Chinese animals.
- Accuracy and respect: the Jade Emperor appears only as a robed figure seen from a distance at the palace gate, never as a comic character, and only in the Chinese-style tellings (China, Vietnam, Korea). The Buddha is never drawn as a cartoon character. Story mode shows his presence as soft light and a lotus at the gathering place in the Himalayas.

## Build order

1. ~~Japanese~~ done.
2. ~~Korean~~ done.
3. ~~Kazakh~~ done.
4. ~~Thai~~ done: Thailand took its animals from the Chinese cycle, and Thai books tell the same race, held by Ngek Sian Hongte (the Jade Emperor). The game says so plainly, uses the Thai year names (Chuat ... Kun, probably from old Khmer), puts the Naga (the big snake of Marong year, giver of rain) in the Dragon's place, and keeps the Goat. Stages: Ayutthaya's rice plains · a teak forest near Lampang · the Chao Phraya · Doi Inthanon · Sukhothai · a golden hall with a Thai roof. Collectibles are jasmine garlands (phuang malai). Rat-and-Cat pages are left out.
5. ~~Lanna~~ done (northern Thailand): the Elephant takes the Pig's place (thailex.info; Doi Tung is the Elephant/Pig year temple). Each animal page in the Thai and Lanna tellings shows its birth-year relic temple (thailand.go.th list). The Dai telling is not made yet: the Water-Splashing Festival is confirmed as the Dai new year, but I could not confirm that the Dai use the Elephant year, so the Lanna telling only says the Dai share many Lanna traditions. Lanna year names (e.g. yi for the Tiger) are not used yet, as I could not confirm a full list.
6. ~~Tibetan~~ done. Story from "Why Cat Is Not in the Twelve-Year Cycle" (Bu bzhi, Qinghai Popular Literature 4, 1986, Tibetan and Himalayan Library): a god, New Year greetings, the Mouse's fib, the Mouse hidden on the Ox, the gatekeeper and the Cat washing its face. Losar is computed with the Phugpa formulas from S. Janson, "Tibetan Calendar Mathematics", and matches his Table 1. Elements are wood, fire, earth, iron and water, male or female. New Bird sprite (a Himalayan monal). The journey across the Himalaya is the game's own addition and is labelled "in our story". The Japanese and Tibetan Snakes no longer ride the Horse's hoof, which is from the Chinese telling.
7. ~~Mongolian~~ done. The Camel and the Mouse (h2g2; Eternal Landscapes; Open Book Publishers ch. 5): whoever sees the first light wins the first year; the Camel faces east from a hill, the Mouse rides on its hump facing west and sees the light on the mountain tops; herders say camels roll in the ashes to shake off the mouse. Tsagaan Sar is computed with the Mongolian (New Genden) constants from Janson (Appendix A.3), which reproduce his Table 9 exactly, including 2025 (1 March, a day after Losar). The race across Mongolia is labelled as the game's own addition.
8. ~~Tamu (Gurung)~~ done, as a festival telling. Sources (Wikipedia; Kathmandu Post 2019/2024/2025; eKantipur 2024; collegenp 2025) agree on the twelve lho and their order, on Tamu Lhosar at 15 Poush with the new lho at midnight, and on the customs (fire and dancing the night before, elders' blessings, sel roti, Ghatu and Sorathi). None of them tells a race or a story of how the animals were chosen, so the game says plainly that the race is its own idea. The Tamu names of the lho conflict between sources (e.g. Chyu is the Mouse in one and the Bird in another), so they are not shown. Still to check with a Tamu cultural organisation: the lho names, and how the Garuda should be drawn (here, a great golden eagle, not the deity). New sprites: `garuda`, `deer`, `tcat`.
9. ~~The Buddha's gathering~~ done. Frame from Columbia University's Asia for Educators and SCMP: before the Buddha left this world he called the animals to say goodbye; only twelve came; he named the years in the order they arrived; the river crossing is our story's addition, labelled "In our story" or make it a birthday or New Year feast. The Buddha is never drawn: the finish and story show the twin sal trees at Kushinagar, soft light and a lotus. Stages follow the pilgrimage places: Lumbini, a sal forest, the Ganges near Sarnath, Vulture Peak, Bodh Gaya and Kushinagar. It uses the calendar of the country where it is told, so it has no dates of its own.

All planned tellings are now playable, plus a Dai telling.

## Footnotes, sources and feedback

- Every telling's sources, footnotes and open questions live in `SOURCES` in js/tellings.js and are shown on the Sources page (#sources), the telling cards, the home page and the animal pages.
- Names or animals we could only check against one source carry * (or **) and a footnote with a link: the Tamu lho names (CollegeNP), the Lanna names Pao and Yi (GotoKnow; RMUTL calendar), and the Dai Elephant and Dragon (Wikipedia's Water-Sprinkling Festival table).
- Feedback: every Sources block and animal page has "Suggest a correction or source", which opens a prefilled GitHub issue. Set `FEEDBACK.email` in js/tellings.js to add an email link as well.

(Earlier note:) Still open: a separate Dai telling (needs confirmation of the Dai animals), the Lanna year names, and the Tamu lho names and Garuda depiction (to confirm with a Tamu cultural organisation).
4. Thai, then Lanna and Dai.
5. Tamu, after cultural review.
6. Tibetan and Mongolian, after date tables are added.
7. The Buddha's gathering.

## Sources

- Vietnamese zodiac (Water Buffalo, Cat): https://en.wikipedia.org/wiki/Vietnamese_zodiac and https://en.wikipedia.org/wiki/Cat_(zodiac)
- Tết dates in 1985 and 2007: https://en.wikipedia.org/wiki/Vietnamese_calendar and https://en.wikipedia.com/wiki/T%C3%AAt
- Japanese telling (wrong day, Ox at midnight): https://lrc.dllc.udel.edu/lrc-video/the-story-of-the-zodiac/ and https://jw-webmagazine.com/tips/junishi-12-signs-of-the-japanese-zodiac/
- Korean Sibijisin: https://www.korea.net/NewsFocus/HonoraryReporters/view?articleId=193531
- Thai year at Songkran, Naga, Lanna Elephant: https://www.wikipedia.org/wiki/Thai_lunar_calendar and https://thailex.info/THAILEX/THAILEXENG/LEXICON/Lan%20Na%20zodiac.htm
- Dai Elephant, Gurung Deer, Malay Tortoise: https://Www.Wikipedia.org/wiki/Fire_Pig
- Tibetan cycle and elements: https://en.wikipedia.org/wiki/Tibetan_calendar and https://studybuddhism.com/en/advanced-studies/history-culture/tibetan-astrology/details-of-tibetan-astrology-3-animal-signs-and-elements
- Tibetan tale of the Cat: https://texts.mandala.library.virginia.edu/node/50041
- Kazakh mushel and the Camel: https://azh.kz/en/news/view/844 and https://e-history.kz/en/news/show/8501
- Nauryz date: https://www.gov.kz/memleket/entities/abay-ayagos/press/events/details/35728?lang=en
- Tamu Lhosar and the twelve lho: https://en.wikipedia.org/wiki/Tamu_Lhosar and https://english.onlinekhabar.com/tamu-lhosar-being-marked-today.html
- The Buddha's gathering: https://www.scmp.com/article/337518/12-animals-picked-chinese-zodiac


## Fact-check, December 2026

A content red-team checked every telling. Fixed: Korean Seollal and Vietnamese Tết dates that differ from Chinese New Year (time-zone years), the Tamu Poush 15 date for 2023, the Tamu first lho now called the Eagle (Garuda) and listed first, the Japanese idiom 猪突猛進, the Kazakh Ili legend and Botai wording, Mongolian dinosaur eggs and tigers, river sources (Tibetan Plateau), the Everest border, the Tibetan native name, Lanna new year day, the Dai subgroups, and "In our story" / "In our game" labels on game inventions (Dragon rain choice, Elephant's bath, Kazakh sunrise race, Buddha river). Chinese-only items (加油 cheer, 宝 card, red palace drums) are now localised in other tellings, and the Tibetan collectible is khapse (Losar biscuits) instead of a khata, which is offered, not collected. New sources: Britannica (China), All About Japan, British Library (Thai), the National Folk Museum of Korea, CNRS (Botai), AMNH (Flaming Cliffs), the Tibetan Nuns Project, Kathmandu Post and NEFIN (Tamu).


## Only tellings with a told story (December 2026)

A telling is playable only if we found a story of how the animals were chosen: Chinese, Vietnamese, Korean, Japanese, Tibetan ("Why Cat Is Not in the Twelve-Year Cycle", Tibetan and Himalayan Library), Mongolian and Kazakh (the Camel and the Mouse), and the Buddha's gathering. The Thai, Lanna, Dai and Tamu calendars have different animals, names or new years but no story we could find, so they appear in a "We have no story for these" section on the Tellings page and on the New Year page, with no race or story mode (`ready: false, nostory: true`). Their old game data is kept in the code in case a source turns up.

None of the stories says where the race took place, so every stage list, stage card and the Places page say that the stages are real places in the region where the telling is told.

The New Year page (`#newyear`, data in `NEWYEAR` in js/tellings.js) introduces each festival beyond the story: when it falls, the greeting, and four to six customs, each with sources.


## Custom race, balance and first light (December 2026)

- **Custom race** (`#custom`, js/custom.js): any of the 27 animals from any version, the Thai, Lanna, Dai and Tamu animals included, on any telling's course. Each animal lists the versions it appears in and its place there. In Legendary each animal takes its place from one of its versions at random; animals with the same place tie (competition ranking: 1, 1, 3 ...). The Tamu cycle starts with the Eagle, so Tamu places are shifted by four (Eagle 1st ... Cat 12th). The Chinese Cat, which missed the race, and the Camel, which has no year, have no place and come last.
- **Balance:** Easy regroups the pack around you (half ahead, half behind) instead of behind you, and rivals are a little faster (pace 1.1). In Legendary, rivals defending a place have short random lapses (more often the more you defy fate), a pass made during a lapse sticks, and passes made while you are falling or stunned do not change fate. An idle player now finishes mid-pack on Easy, near last on Normal, and at about the legend place in Legendary; a skilled player climbs in all of them. Players who hardly press a key are told how to race faster instead of "Exactly like the legend!".
- **First light** (Kazakh and Mongolian tellings, and custom races on their courses): on the last stage the sun rises on a timer a little before the fastest animal could reach the top. When the first ray lands, everyone still racing is placed by how far up the ridge they are and how high they are, so jumping at the right moment, or riding on a taller animal's back as the Mouse rides the Camel, wins.
