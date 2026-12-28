# Mini-games and other ways to play: plan

All games live on the **Games** page (`#games`). Each runs in the browser, saves its best results on the
device only (`gr-mini`, also packed into the save code), and follows the site's rules:
labels for anything we invented ("In our game"), a source list, no outside requests, keyboard and touch
controls, reduced motion respected, and the colour modes.

## Phase 1: real games and customs (done)

| # | Game | Where it comes from | What the player does | Sources |
|---|------|---------------------|----------------------|---------|
| 1 | **Yunnori** (윷놀이) | Korea, played at Seollal | Throw four yut sticks (do, gae, geol, yut, mo, back-do), move four pieces round the 29-station board, take the corner shortcuts, stack your own pieces and capture the other side's. You against the computer or two players on one device. | Wikipedia: Yunnori; The Soul of Seoul: how to play yut nori |
| 2 | **Shagai** (шагай) | Mongolia (ankle-bone games, also played across Central Asia) | Two games: the **Horse Race** (draw four shagai faces, every horse moves your horse one space, out and back) and **Four Shagai** (score sets of animals, first to 20). | Indiana University: Mongolian shagai games activity pack; UNESCO: Mongolian knuckle-bone shooting (replaced a gov.mn page that now carries gambling links); Wikipedia: Shagai |
| 3 | **Lantern riddles** (猜灯谜) | China, the Lantern Festival on the 15th day | Lanterns hang on a string; open one, solve its riddle, and it lights up. The riddles are written for this site in the style of lantern riddles, about the animals, the tellings and the New Year customs, and each answer links to the page that explains it. | Shanghai government: Lantern Festival customs; China Daily: Lantern Festival |
| 4 | **New Year kitchen** | China, Vietnam, Korea, Mongolia, Kazakhstan | Pick a dish (jiaozi, bánh chưng, tteokguk, buuz, nauryz kozhe), put the steps in order, then cook it. Each step says what it means. | Per dish, listed on its card |
| 5 | **Lion dance rhythm** (舞狮) | Southern China and Chinese communities worldwide | Play the drum, cymbals and gong in time while the lion dances, ending with "plucking the greens" (采青). | Roots.gov.sg (National Heritage Board): Lion dance; Wikipedia: Lion dance |

## Phase 2: games from the stories (done)

Each is labelled with what the story says and what we added.

6. **The raft** (Goat, Monkey and Rooster): gather logs, lash them, and steer across the river; a natural two-player game.
7. **River crossing** (Rat and Ox): ride the Ox through the current and leap for the bank at the right moment.
8. **Stepping stones** (Rabbit): a memory game: watch which stones are safe, then hop them in order.
9. **Make the rain** (Dragon): fly through the clouds and water every dry field before time runs out.
10. **The Cat's swim** (Vietnamese Cat): an endless swim through the river currents that gets faster.

## Phase 3: other ways to play (done)

11. **Relay race** (Play page, `#relay`): a team of three animals; at each new stage the next runner takes over where the last stopped. Best place per telling is saved.
12. **Time trials** (Play page, `#trials`): one stage, no rivals, against the clock and your own ghost; best times per stage and animal are saved.
13. **Postcard maker** (`#g-postcard`): five backgrounds, greetings in nine languages, animals and New Year stickers to drag, resize and flip; downloads a picture.
14. **Spot the difference** (`#g-spot`): the Chinese lineup beside each other telling; find what changed, then read whether it is a different animal or a close cousin.
15. **Lantern drop** (`#g-lanterns`, js/lanterns.js): drop round lanterns into a box; two of the same animal join and make the next one in the telling's order. Going over the line for three seconds ends the game; a firecracker pops the three smallest kinds.
16. **Bad luck, be gone!** (`#g-badluck`, js/badluck-sim.js for the rules, js/badluck.js for the screen): Tiger, Rabbit, Rooster, Goat (shown as Goat, Sheep or Ram, js/yang.js), Monkey, Dog, Pig or Rat chases bad luck away through five nights of under a minute. Coins open red packets (stacking powers), each night ends with one good luck charm, and the last night is Sui, from the story behind red packets. The first run teaches walking and the yellow button by itself. `node tests/badluck-robots.js` plays whole runs to check the balance of each animal and level.
17. **The long run** (`#g-run`, js/run.js, rules and course in js/runcourse.js): an endless run with one button, tap for a hop. Rabbit holds for a big jump; the Goat (Goat, Sheep or Ram, as js/yang.js says) presses again in the air and the Rooster lifts it for a second hop. A new animal needs a line in RUNNERS (js/run.js), its rule in js/runcourse.js and its id in js/keep.js. Six places, each with one new thing; the run stops the first time each comes up and waits for the right press. 30 coins buy one rescue by the Dragon. `node tests/run-robots.js` plays it with robots of different skill.
18. **Pack the raft** (`#g-packraft`, js/packraft-sim.js for the rules, js/packraft.js for the words, pictures and screen; the older `raft` is another game): put the twelve animals on seven places of a raft without tipping it. Each has a weight from 1 to 9, and pulls harder further from the middle; small ones ride on bigger ones. Seven crossings, each with one new thing (a line, stacking, a hopping Rabbit, old rivals, wind), and a surprise with animals drawn at random. Nobody loses: splashes cost stars, and every four of them add a log that steadies the raft. Six moments from the story are found by how you pack. A new crossing needs a line in LEVELS (js/packraft-sim.js), a name and a card in WORDS (js/packraft.js), and room in the pattern in js/keep.js. `node tests/packraft-robots.js` plays every crossing with robots of different skill.
19. **Lantern sky** (`#g-lanternsky`, js/lanternsky-sim.js for the rules and the endless sky, js/lanternsky.js for the words, pictures and screen; `lanterns` is Lantern drop): steer a sky lantern up with a finger, the mouse or the arrow keys. The flame is the only thing to look after: sparks feed it, bumps and rain shrink it, and a friend met on the way relights it once. Six places of 100 m, each with one new thing (rooftops, wind, geese, rain, fireworks, falling stars and the Dragon's breath), then the Jade Emperor's palace gate at 600 m, and on with everything mixed. The sky waits and explains the first time each thing comes up. The best from each starting place is saved. Something new needs a piece in `P` and `SETS` and its rule in `step()` (js/lanternsky-sim.js), its picture in `thing()` and its `lessons` and `why` lines (js/lanternsky.js), and its help id in js/keep.js. `node tests/lanternsky-robots.js` plays it with robots of different skill. Its frame and cards use the styles of The long run (`.rr`).
20. **Nian at the gate** (`#g-niangate`, js/niangate-sim.js for the rules, js/niangate.js for the words, pictures and screen; js/nian.js is the Nian in the race): a tower defense. Put animals beside the road, lay firecrackers on it and bang the gong, so that the Nians run home before they eat ten dumplings. Five nights of five or six waves, each with one new Nian, and nights 2 to 4 bring the animal that beats it: Tiger for stubborn ones, Rabbit for fast ones, Dog for shadows; the last night is the Great Nian. The Goat (from night 2) butts Nians back down the road and the Pig (from night 3) digs up coins. At most five animals come along (PICK), so from night 3 the player can change the team on the card before the night; the first five in `team` come by default, and `need` has to come. Stars are kept for each night on each level. The first night teaches by itself, from what is on the field, so no order of taps can jam it, and the first gong stops the game until it is pressed. A new animal needs lines in TEAM, step() and NIGHTS (js/niangate-sim.js) and in WORDS (js/niangate.js); a new night also needs a place in PLACE and room in the pattern in js/keep.js. `node tests/niangate-robots.js` plays every night with robots of different skill.
21. **Ready for New Year** (`#g-decorate`, js/decorate-rules.js for the lists, js/decorate-art.js for the drawings, js/decorate.js for the game): sell at a New Year market for five days, each with one new thing (two wishes, riddles, gifts to wrap, Cat the thief), and decorate a courtyard home in the evenings. Eleven animals each hope for something; make it happen and they come to the party on New Year’s Eve. Six real customs are found by trying things out. After the party, invitations with a good-luck wish bring in everyone who is missing, and Cat. Nobody loses. The whole home is kept in its own box, `gr-home` (js/keep.js), and goes into the save link; of two copies the later one is kept whole. A new decoration needs a line in ITEMS and TABS, a drawing and its size in js/decorate-art.js, and its words in js/lang/. The red paper cuttings of the animals are in assets/cuts/.
22. **Raise a zodiac animal** (`#g-raise`): js/raise-words.js (every word and the charms), js/raise-art.js (pictures), js/raise-yard.js (the courtyard), js/raise-play.js (breakfast, three games, care), js/raise.js (the page, the days and the cards). One animal grows up over twelve real days: breakfast, one short game, some care and a bedtime page from the animal's own story, then a charm at night. A missed day loses nothing. Breakfast and game are each Strong, Quick or Lucky, and the pair decides which of six charms it makes; three hearts make it golden. js/luck.js lends the charms to other games: Lion dance, the race (one player, not a custom race or an event), Bad luck, be gone!, The long run, Pack the raft and Lantern drop. A charm is only used up when it helps. The animal is kept under `pet` in the saved games (js/keep.js); a typed name never goes into a save link or a file. Its animals are always drawn, never painted, because babies have no painted art. A new charm needs a line in CHARMS (js/raise-words.js), a picture and a scene (js/raise-art.js), its id in PET.CHARMS (js/keep.js), and the few lines in the game that call `LUCK.bring`.
23. **Paper-cut windows** (`#g-papercut`, js/papercut-sim.js for the rules, js/papercut.js for the words, pictures and screen): a block puzzle. Fit red paper shapes into a window; a full row or column comes off and lets an animal's picture shine through there, and a window is done when every pane is lit. Twelve windows, all open from the start, with a new thing every second one: last year's paper, folded shapes that open as a mirror image, a round window, wind that moves the loose paper. Cat's window never ends and changes its rule with each picture. Two pairs of scissors a window cut a shape down to one pane, and each one kept is a star. Nobody loses an animal's window: a full one can be shaken off for one star. A crowded window gets kinder shapes. Unfinished windows wait in `gr-papercut` on this device only; stars go into the save link. A new window needs a line in LEVELS (js/papercut-sim.js), a fact in WORDS (js/papercut.js) and room in the pattern in js/keep.js. The pictures in assets/windows/ are drawn by tools/build-windows.py from assets/cuts/. `node tests/papercut-robots.js` plays every window with robots of different skill.

## Still open from earlier lists

- Quiz cards after each stage, rival personalities, an accessibility mode, a classroom mode,
  an interactive story mode.
- Story choices that change the course (set aside for now).

## Guided practice (done)

Every game has a **How to play** button that opens a step-by-step guide beside the game. Each step
explains one rule and, where it can, sets up a practice position (fixed throws in Yunnori, fixed tosses
in Shagai, slow single-instrument beats in the lion dance, one-job-at-a-time obstacles in the raft) and
waits for the player to try it. The guide opens by itself the first time a game is visited.

## Checks for every game

- Plays to the end with keyboard only and with touch only.
- Works in all four colour modes with readable contrast.
- No outside requests; best results restore from a save code.
- Facts on its card match the sources it lists.
