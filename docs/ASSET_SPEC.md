# The Great Race: asset spec and prompts for specialist agents

> **One prompt per asset:** [ASSET_PROMPTS.md](ASSET_PROMPTS.md) has a ready-to-paste prompt for every sprite, backdrop, music track and sound effect, plus the narrator's voice and pronunciation lists. It is generated from the game data with `node tools/export-prompts.js`. This file holds the technical rules those prompts follow.

The game draws everything in code today: plush-toy animals, layered backdrops, synthesised music and a browser voice. Any of these can be replaced, one file at a time, by work from a specialist agent or artist. The code picks up a file as soon as it is listed in `assets/manifest.json`. Anything not listed keeps using the built-in version, so partial deliveries are fine.

This document has two parts. **Part 1** is the technical spec that every delivery must follow. **Part 2** has a ready-to-paste prompt for each kind of agent.

---

## Part 1: technical spec

### How the game measures things

- The game world is **400 units tall**. The running path (the ground line) is at **y = 300**. Everything below y = 300 is the track and soil.
- Art is drawn at **2.5 px per unit**, so a full-height image is **1000 px tall**, and backgrounds are delivered at **1080 px** tall to give a little headroom. On a high-resolution phone or laptop, the canvas shows up to about 1080 real pixels tall, so this is sharp without being wasteful.
- Animals face **right**. The camera scrolls right.

### Delivery: how to hand files over

Send **one zip** with this folder layout, which is the layout of the repository's `assets/` folder:

```
assets/
  manifest.json            ← only the entries for what you are delivering
  sprites/<animal-id>/<animation>.png
  backgrounds/<backdrop-id>/<layer>.png
  music/<track-id>.ogg and <track-id>.mp3
  sfx/<sound-id>.ogg and <sound-id>.mp3
  narration/<line-id>.ogg and <line-id>.mp3
  CREDITS.md               ← who made what, tools used, and licence
```

Rules for every delivery:
- File and folder names are exactly the ids in the tables below: lower case, no spaces.
- Every audio file comes as **both** `.ogg` and `.mp3` with the same name. The game picks whichever the browser supports.
- Include the `manifest.json` entries for your files (examples below). I will merge them into the main manifest.
- Include `CREDITS.md` with the licence. The site is educational and free, and assets must be licensed for use on it, including modification.
- No text, logos, watermarks or signatures inside images or audio.

### Manifest format

```json
{
  "sprites": {
    "tiger": { "base": "assets/sprites/tiger/", "w": 256, "h": 256, "scale": 0.4, "anchor": [128, 232], "charm": [146, 178], "telling": "cn",
      "anims": { "idle": { "file": "idle.webp", "frames": 4, "fps": 6 }, "run": { "file": "run.webp", "frames": 8, "fps": 12 },
                 "jump": { "file": "jump.webp", "frames": 2, "fps": 4 }, "swim": { "file": "swim.webp", "frames": 6, "fps": 8 },
                 "sleep": { "file": "sleep.webp", "frames": 2, "fps": 2 } } }
  },
  "backgrounds": {
    "terraces": { "base": "assets/backgrounds/terraces/", "layers": [
      { "file": "sky.webp", "small": "sky.s.webp", "pf": 0 }, { "file": "far.webp", "small": "far.s.webp", "pf": 0.05 }, { "file": "mid.webp", "small": "mid.s.webp", "pf": 0.15 }, { "file": "near.webp", "small": "near.s.webp", "pf": 0.3 } ] }
  },
  "music": { "terraces": "terraces", "menu": "menu" },
  "sfx": { "jump": "jump", "coin": "coin" },
  "narration": { "rat-intro": "rat-intro", "vn-rat-intro": "vn-rat-intro" }
}
```

`pf` is the parallax factor: 0 does not move, 0.3 moves at 30% of the running speed. Music, sfx and narration values are file names without the extension.

### Sprites (player and rival animals)

| Item | Spec |
|---|---|
| Format | WebP with transparency (quality 90 or better, lossless alpha), sRGB |
| Frame size | **256 × 256 px**, frames side by side in one horizontal strip per animation |
| Anchor | Feet touch the ground at **x = 128, y = 232** in every frame (24 px of space below the feet for the shadow) |
| Scale | 0.4 units per px. A medium animal (Dog) should be about 150 px tall, small ones (Rat, Snail) about 90–110 px, large ones (Ox, Water Buffalo, Elephant, Camel) up to about 220 px wide and 200 px tall. Keep 8 px clear at the frame edges. |
| Facing | Right |
| Outline | Bake in a **6 px dark outline** in `#2a1712` around the whole silhouette (the code adds no outline to supplied art) |
| Look | Soft plush toys: stitched seams, felt and velvet textures, rounded shapes, big friendly eyes, a small red Chinese knot charm on the chest (for the Vietnamese telling, use a red and gold knot; for other tellings, a charm suited to that culture, listed in the prompt) |
| Lighting | Soft light from the upper left |

Animations (all optional except `run`):

| Animation | Frames | fps | Notes |
|---|---|---|---|
| `run` | 8 | 12 | A full stride loop. For the Snake, Naga and Snail, a slither loop; for the Dragon and Garuda, a flying loop |
| `idle` | 4 | 6 | Breathing, a small blink |
| `jump` | 2 | 4 | Frame 1 rising, frame 2 falling |
| `swim` | 6 | 8 | Paddling. The lower 40% of the body is hidden under water in the game, so the head and back must read clearly |
| `sleep` | 2 | 2 | Curled up, eyes closed, gentle breathing |

The element look (glow, badge and drifting flames or leaves) is added by the code on top of the sprite, so do not draw it. If `"charm": [cx, cy]` (in 256 × 256 frame coordinates) is included in the sprite's manifest entry, the game also overlays unlocked player charms (`coin`, `lantern`, `blossom`, `bell`) or per-telling cultural charms when the active telling differs from `"telling"`.

**Sprite ids (28 total across all 12 tellings)**

Core and shared zodiac animals (15): `rat`, `ox`, `tiger`, `rabbit`, `dragon`, `snake`, `horse`, `goat`, `sheep`, `ram`, `monkey`, `rooster`, `dog`, `pig`, `cat`.

Regional zodiac animals and story rivals (13): `buffalo` (Vietnamese Water Buffalo), `vcat` (Vietnamese Cat), `boar` (Japanese and Kazakh Wild Boar), `naga` (Thai and Lanna great serpent), `elephant` (Lanna and Dai Asian Elephant), `bird` (Tibetan and Tamu Himalayan monal), `hen` (Mongolian and Kazakh Hen), `camel` (Mongolian and Kazakh Bactrian Camel), `leopard` (Kazakh Snow Leopard), `snail` (Kazakh Snail), `garuda` (Tamu Garuda), `deer` (Tamu barking deer), `tcat` (Tamu Cat).

Non-runner story and finish-gate figure (1): `emperor` (`assets/sprites/emperor/idle.webp`, 4 frames at 5 fps, 256 × 256 px, anchor `[128, 232]`, front-facing seated Jade Emperor on a dragon-cloud throne in golden brocade robes, holding a celadon jade ceremonial tablet and wearing an imperial `miǎnguān` pearl-fringed crown, drawn respectfully for the Heavenly Gate in Chinese, Vietnamese, Korean, Thai and Lanna tellings).

### Backgrounds

| Item | Spec |
|---|---|
| Format | WebP, two sizes per layer: `<layer>.webp` at full size and `<layer>.s.webp` at half size (1920 × 540) for phones, stage cards and stickers. Every layer except the sky has transparency. PNG masters are welcome but stay out of the repository: the 268 PNGs were 117 MB, the WebP files are about 18 MB |
| Size | **3840 × 1080 px** per layer |
| Tiling | Each layer must tile **seamlessly left to right** (the right edge continues into the left edge) |
| Layers | `sky.webp` (pf 0, opaque: sky, sun, distant glow), `far.webp` (pf 0.05: farthest mountains), `mid.webp` (pf 0.15: hills, landmarks, buildings), `near.webp` (pf 0.3: the closest scenery behind the path) |
| Safe area | The game's track covers everything below **y = 810 px**. Put nothing important below y = 780 px. Keep the band from y = 650 to 810 px soft, hazy and low in contrast, because the animals and obstacles run in front of it. |
| Style | Flat, layered vector illustration with atmospheric perspective: each layer flatter and lighter the farther away it is, a limited palette, soft gradients, a fine print-like grain, and no outlines. Daytime or golden hour, warm and festive, lanterns and glows where the place really has them. |
| Contrast | Backgrounds must be noticeably softer and lighter than the outlined characters, so gameplay is always readable |
| Accuracy | Architecture, plants, clothing and landscapes must be true to the real place. No made-up scripts, no wrong-country symbols, no real brand names or logos. |

**Backdrop ids (67 unique folders across all 12 tellings)**

- Chinese telling (`cn`): `terraces` (Yuanyang rice terraces, Yunnan), `bamboo` (Sichuan bamboo sea with pandas), `river` (Three Gorges of the Yangtze), `peaks` (Huangshan granite peaks and sea of clouds), `wall` (Great Wall at Mutianyu in snow), `palace` (golden palace roofs in the clouds above the Forbidden City).
- Vietnamese telling (`vn`): `vnTerraces` (Sa Pa rice terraces below Fansipan), `vnVillage` (Red River Delta village: bamboo hedges, a đình communal house, lotus ponds), `vnRiver` (Tam Cốc and Tràng An, Ninh Bình: river between limestone peaks, rowing boats), `vnHaGiang` (Đồng Văn karst plateau and the Mã Pí Lèng pass, buckwheat flowers), `vnHoiAn` (Hội An: yellow shophouses, silk lanterns, the Japanese Covered Bridge, the Thu Bồn River), `vnHue` (the Jade Emperor's palace in the clouds above Huế's Ngọ Môn gate and lotus ponds).
- Korean telling (`ko`): `koJeju` (Jeju stone walls and Hallasan), `koBamboo` (Damyang bamboo grove), `koHan` (Han River and Bukhansan), `koSeorak` (Seoraksan peaks and autumn maples), `koHanok` (Bukchon hanok village), `koPalace` (palace in the clouds above Gyeongbokgung).
- Japanese telling (`jp`): `jpFuji` (Shizuoka tea rows below Mount Fuji), `jpBamboo` (Arashiyama bamboo grove), `jpRiver` (Katsura River and Togetsukyō bridge), `jpAlps` (Japanese Alps in snow and larch), `jpShirakawa` (Shirakawa-gō gasshō-zukuri village in snow), `jpHall` (torii path and Shinto hall in the clouds).
- Thai telling (`th`): `thPlains` (Ayutthaya rice plains, prangs and sugar palms), `thTeak` (Lampang teak forest with elephants), `thRiver` (Chao Phraya River and Wat Arun), `thDoi` (Doi Inthanon twin royal chedis above the clouds), `thSukhothai` (Sukhothai lotus-bud chedis and moats), `thHall` (golden Thai hall with chofa roofs in the clouds).
- Lanna telling (`tai`): `lnFields` (Chiang Mai valley rice fields and stilt houses), `lnMekong` (Golden Triangle Mekong River and Chiang Saen chedis), `lnSuthep` (Doi Suthep golden chedi in the clouds), `lnCity` (Chiang Mai brick walls, moat, Lanna viharn and sand chedis with tung flags); shares `thTeak` and `thHall`.
- Dai telling (`dai`): `daiFields` (Xishuangbanna paddy fields, Dai stilt houses and palms), `daiForest` (tropical rainforest canopy and wild elephants), `daiTea` (ancient misty tea mountains), `daiVillage` (Dai village temple and palms for the Water-Splashing Festival); shares `lnMekong`.
- Tibetan telling (`bo`): `boBarley` (high plateau barley valley, yaks, prayer flags and hilltop gompa), `boRhodo` (Himalayan rhododendron forest), `boRiver` (Yarlung Tsangpo river and yak-hide coracles), `boPeaks` (Chomolungma and high passes with cairns and prayer flags), `boVillage` (whitewashed Tibetan village and chortens), `boPalace` (golden roof and snowy peaks in the clouds).
- Mongolian telling (`mn`): `mnSteppe` (eastern steppe at dawn, ovoo cairns, gers and horse herds), `mnGobi` (Khongoryn Els singing dunes and Flaming Cliffs), `mnOrkhon` (Orkhon Valley river and larches), `mnAltai` (snowy Altai peaks and golden larches), `mnCamp` (winter ger camp on the steppe), `mnHill` (sunrise hill of first light).
- Kazakh telling (`kz`): `kzSteppe` (steppe at dawn with feather grass, wild tulips and horses), `kzCharyn` (Charyn Canyon sandstone towers), `kzIli` (Ili River and Singing Dune of Altyn-Emel), `kzTianshan` (Tian Shan snow peaks, Big Almaty Lake and Schrenk spruces), `kzAul` (kiyiz üy yurt camp below the mountains), `kzRidge` (eastern sunrise ridge).
- Tamu (Gurung) telling (`tamu`): `tmTerraces` (Lamjung terraced hills below the Himalaya), `tmRiver` (Marsyangdi River gorge and suspension bridges), `tmPeaks` (Annapurna range and Machhapuchhre fishtail peak), `tmVillage` (Ghandruk slate-roofed stone village), `tmHall` (Tamu Lhosar starlit mountain night with festival fire); shares `boRhodo`.
- The Buddha's gathering (`buddha`): `bdLumbini` (Lumbini gardens, white Maya Devi Temple and lotus pond), `bdSal` (sunlit sal forest), `bdGanga` (Ganges river ghats at golden hour), `bdVulture` (Vulture Peak rocky crags at Rajgir), `bdBodhgaya` (Mahabodhi Temple and Bodhi tree), `bdKushi` (twin sal trees and lotus pond at Kushinagar in warm light).

### Branding and social preview images

| File | Size & format | Content |
|---|---|---|
| `assets/og.jpg` | **1200 × 630 px**, JPEG (sRGB) | Festive crimson-and-gold travel-poster social share card showing the Rat, Ox and Tiger racing toward golden clouds, with title, summary, `greatzodiacrace.com` and `十二生肖` |
| `assets/icons/icon-512.png` | **512 × 512 px**, PNG | Circular red-and-gold medallion app icon featuring the plush Rat |
| `assets/icons/apple-touch-icon.png` | **180 × 180 px**, PNG | Home-screen icon matching `icon-512.png` |
| `assets/icons/favicon-32.png` | **32 × 32 px**, PNG | Crisp 32 px browser tab icon matching `icon-512.png` |

### Music

| Item | Spec |
|---|---|
| Format | `.ogg` (Vorbis, quality 5) **and** `.mp3` (192 kbps), 44.1 kHz stereo |
| Length | A seamless loop of 60 to 120 seconds. The last bar must flow straight back into the first with no gap or click |
| Loudness | −16 LUFS integrated, true peak no higher than −1 dBTP |
| Content | Instrumental. Wordless vocals are fine; no lyrics |
| Feel | Bright, playful and adventurous for racing stages; gentle and warm for `menu` and story |

Track ids: `menu`, and one per backdrop id above (`terraces`, `bamboo`, … `vnHue`). Optional: `story-cn`, `story-vn`. If a backdrop has no track, the game uses its synthesised music.

### Sound effects

| Item | Spec |
|---|---|
| Format | `.ogg` and `.mp3`, 44.1 kHz **mono** |
| Length | Under 1.5 seconds (`finish` up to 3 seconds), trimmed with no silence at the start |
| Level | Normalised to a peak of −3 dBFS, matched in loudness to each other |

| Sound id | When it plays |
|---|---|
| `jump` | The player jumps |
| `coin` | Collecting a New Year gift (red envelope, khapse, baursak, khadag and so on) |
| `card` | Finding a treasure card (a short bright fanfare) |
| `splash` | Landing in water, or the wind gust lifting you |
| `bump` | Hitting a rock, stump or basket |
| `power` | Using the animal's special power |
| `sprint` | Using the element power (whoosh) |
| `cheer` | Collecting a cheer token (a wordless crowd cheer, since it plays in every telling) |
| `beep` | Each step of the 3-2-1 countdown |
| `go` | The start of a race or stage (a gong) |
| `finish` | Crossing the finish line |

### Narration

- The script to read from is **`docs/narration_script.html`** (open it in a browser, or print it). `docs/narration_script.csv` is the same script as a table: take, line number, file name, telling, kind, words to read, direction, word count, and how many places in the game use it. After any text change, run `node tools/export-narration.js` before booking a session.
- **Nine recordings, not 339.** The script is grouped into takes: one for lines that several tellings share, then one for each telling. The narrator reads a take in one go, with two full seconds of silence between lines, and saves it as `take-1.wav` and so on.
- **From the studio:** mono WAV, 48 kHz, 24-bit. Dry (no music, reverb or effects), noise floor at or below −60 dBFS, peaks no higher than −3 dBFS. The same voice, microphone and distance throughout.
- **In the game:** `python3 tools/split-narration.py 2 take-2.wav` finds the silences, checks the pieces against the script, writes each line as `.mp3` and `.ogg` (mono, 44.1 kHz, about −16 LUFS) and adds them to `assets/manifest.json`. If the numbers do not match it writes nothing and says which pieces to listen to; `--drop 14,37` leaves out false starts.
- `docs/narration_map.json` says which recording each part of the game plays.
- Lines that name the Goat are recorded only with the Goat. If a player has chosen the Sheep or the Ram, the device's own voice reads those lines.
- **Other languages:** the same file names in one folder per language, named as in `js/lang/`: `zh-Hans/` (made with `--lang zh-Hans`), `yue-Hant/`, `nan-Hant-TW/` (Taiwanese), `ms/`, `ta/` and so on. The script gets one text column per language, on the same row, so spoken and written lines always match, and two written languages can be shown together. Record a language only after a native reader has approved its text.
- **For learners:** a `.vtt` or TextGrid with the start time of each sentence, for story pages, lets the words light up as they are read. It can also be made later from the recordings.
- **Rights, in writing:** use in the game and its videos, on every platform, worldwide, without an end date; the right to edit; whether the voice may be used to train or clone a synthetic voice (say no by default); and how the actor is credited.

---

## Part 2: prompts for specialist agents

Copy a whole block into the agent. Each one is self-contained.

### A. Sprite artist (player and rival animals)

```
You are making character sprite sheets for "The Great Race", a free educational browser game about the legend of the Chinese zodiac and the other Asian tellings of it. Players are children and families.

STYLE: Every animal is a soft plush toy: stitched seams, felt and velvet textures, rounded chubby shapes, big friendly eyes with a white highlight, rosy cheeks, and a small red-and-gold Chinese knot charm hanging on the chest. Soft light from the upper left. A 6 px dark outline in #2a1712 around the whole silhouette. Bright but natural colours that are true to the animal. No clothing unless asked.

TECHNICAL (must follow exactly):
- PNG with transparency, sRGB.
- Each animation is ONE horizontal strip of 256x256 px frames, side by side, no gaps.
- The animal faces RIGHT. Its feet touch the ground at x=128, y=232 in every frame. Keep 8 px clear at the edges.
- Size in the frame: medium animals about 150 px tall; small (rat, snail) 90-110 px; large (ox, water buffalo, elephant, camel) up to 220 px wide.
- Animations: run (8 frames, a looping stride; slither for snake/naga/snail; flying loop for dragon/garuda), idle (4 frames, breathing and a blink), jump (2 frames: rising, falling), swim (6 frames, paddling; only the head and back show above water), sleep (2 frames, curled up, eyes closed).
- Do not draw glows, badges, shadows on the ground, text or backgrounds.

ANIMALS TO MAKE (folder name in brackets): [LIST, e.g. rat (rat), water buffalo (buffalo), wild boar (boar), naga (naga), elephant (elephant), snow leopard (leopard), snail (snail), hen (hen), bird (bird), garuda (garuda), deer (deer), camel (camel)]

ACCURACY: Make each animal true to the culture of its telling: the water buffalo has wide crescent horns that sweep back and dark grey skin; the naga is a crested serpent of Thai temple art, in green and gold; the garuda is the great mythical bird of Himalayan art, drawn kindly and with respect; the snow leopard is pale grey with dark rosettes and a long thick tail. Avoid caricature of people or religions.

DELIVER: a zip containing assets/sprites/<folder>/<animation>.png for each animal, a manifest.json with an entry per animal in this form:
"<folder>": { "base": "assets/sprites/<folder>/", "w": 256, "h": 256, "scale": 0.4, "anchor": [128, 232], "anims": { "run": { "file": "run.webp", "frames": 8, "fps": 12 }, "idle": { "file": "idle.webp", "frames": 4, "fps": 6 }, "jump": { "file": "jump.webp", "frames": 2, "fps": 4 }, "swim": { "file": "swim.webp", "frames": 6, "fps": 8 }, "sleep": { "file": "sleep.webp", "frames": 2, "fps": 2 } } }
and a CREDITS.md stating the licence (it must allow use and modification on a free educational website).
```

### B. Background artist

```
You are painting parallax backgrounds for "The Great Race", a free educational browser game. Children run as plush-toy zodiac animals through real places in Asia. Accuracy about each place matters as much as beauty.

STYLE: Flat, layered vector illustration in the spirit of a festive Lunar New Year poster, but in daytime or golden hour: overlapping silhouettes, each layer flatter and lighter the farther away it is, a limited palette, soft gradients, a fine print-like grain, warm glows and lanterns only where the real place has them. No outlines. Lower contrast than the characters, so the outlined plush animals and obstacles always stand out.

TECHNICAL (must follow exactly):
- Four layers per place, each 3840 x 1080 px: sky.png (opaque: sky, sun, distant glow), far.png (farthest mountains), mid.png (hills, landmarks, buildings), near.png (the scenery just behind the running path). All layers except sky have transparency.
- Every layer tiles seamlessly left to right.
- The game's running track covers everything below y = 810 px. Put nothing important below y = 780. Keep y = 650 to 810 soft and hazy.
- No text, signs with writing, logos or watermarks. No people in the foreground; small distant villagers in accurate local dress are fine.

PLACES TO PAINT (folder name in brackets): [LIST, e.g.
- Sa Pa rice terraces, below Fansipan, late summer gold (vnTerraces)
- A Red River Delta village: bamboo hedges, a đình communal house with its long curved roof, banana trees, lotus ponds (vnVillage)
- Tam Cốc / Tràng An, Ninh Bình: a river winding between limestone peaks, rice fields, small rowing boats with rowers in nón lá hats (vnRiver)
- The Đồng Văn karst plateau and Mã Pí Lèng pass in Hà Giang, with pink and white buckwheat flowers (vnHaGiang)
- Hội An Ancient Town: yellow shophouses with dark tiled roofs, many-coloured silk lanterns, the Japanese Covered Bridge, the Thu Bồn River (vnHoiAn)
- The Jade Emperor's palace in golden clouds, above Huế's Ngọ Môn gate and lotus ponds (vnHue)]

ACCURACY: Use reference photos of the real places. Roof shapes, building materials, plants and landforms must match the real location; do not mix in another country's architecture.

DELIVER: a zip with assets/backgrounds/<folder>/sky.png, far.png, mid.png, near.png, a manifest.json entry per place:
"<folder>": { "base": "assets/backgrounds/<folder>/", "layers": [ { "file": "sky.webp", "small": "sky.s.webp", "pf": 0 }, { "file": "far.webp", "small": "far.s.webp", "pf": 0.05 }, { "file": "mid.webp", "small": "mid.s.webp", "pf": 0.15 }, { "file": "near.webp", "small": "near.s.webp", "pf": 0.3 } ] }
and a CREDITS.md with the licence (free educational website, modification allowed).
```

### C. Composer (background music)

```
You are composing looping background music for "The Great Race", a free educational browser game for children and families about the legend of the zodiac animals as told across Asia.

FEEL: Bright, playful and adventurous for the race stages; gentle and warm for the menu and the story. Every track must sound like the culture of its telling, using its traditional instruments respectfully, without sacred or ritual pieces and without clichés.

INSTRUMENTS BY TELLING:
- Chinese: guzheng, erhu, dizi, pipa, small gongs and drums.
- Vietnamese: đàn tranh, đàn bầu, sáo trúc (bamboo flute), đàn nguyệt, light drums. For the Tết-style tracks, bright and celebratory.
- (Planned) Korean: gayageum, haegeum, daegeum, janggu. Japanese: koto, shakuhachi, shamisen, light taiko. Thai: ranat ek, khim, pi, khong wong. Kazakh: dombra, kobyz, sybyzgy. Mongolian: morin khuur, tovshuur, limbe. Tibetan: dramyin, lingbu flute (no ritual horns or bowls). Tamu (Gurung): madal drum, bansuri-style flute (do not imitate Ghatu ritual songs).

TECHNICAL (must follow exactly):
- One seamless loop per track, 60 to 120 seconds. The end must flow straight into the start with no gap, click or reverb tail cut.
- Instrumental only (wordless vocals allowed, no lyrics).
- Deliver each track as .ogg (Vorbis q5) AND .mp3 (192 kbps), 44.1 kHz stereo, -16 LUFS integrated, true peak no higher than -1 dBTP.

TRACKS (file name in brackets): [LIST, e.g. menu (menu); one per stage: Sa Pa rice terraces (vnTerraces), bamboo village (vnVillage), river at Tam Cốc (vnRiver), Hà Giang mountain pass (vnHaGiang), Hội An lantern town (vnHoiAn), Jade Emperor's palace (vnHue)]. Each stage track should be clearly different in mood: open and rising for terraces, light and pastoral for the village, flowing for the river, tense and climbing for the mountain pass, lively and bustling for the lantern town, triumphant for the palace.

DELIVER: a zip with assets/music/<name>.ogg and .mp3, a manifest.json "music" object mapping each name to itself, and a CREDITS.md with the licence (free educational website).
```

### D. Sound designer (effects)

```
You are making sound effects for "The Great Race", a cheerful educational browser game where plush-toy zodiac animals race through Asia. Sounds should be soft, friendly and toy-like, never harsh, and can use touches of traditional Asian instruments (a guzheng pluck, a small gong, a wood block).

TECHNICAL (must follow exactly):
- One file per sound, .ogg AND .mp3, 44.1 kHz mono.
- Under 1.5 seconds each (finish may be up to 3 s). No silence at the start; short natural tail.
- Normalised to -3 dBFS peak and matched in perceived loudness across the set.

SOUNDS (file name in brackets):
- jump: a light, springy hop (jump)
- coin: collecting a red envelope, a bright two-note pluck (coin)
- card: finding a treasure card, a short rising sparkle of five notes (card)
- splash: landing in water, and a whoosh of wind lifting the player (splash)
- bump: a soft plush thud against a rock or basket (bump)
- power: the animal's special power, a small gong with a swish (power)
- sprint: the element power, a fast rising whoosh with a pluck (sprint)
- cheer: a small friendly crowd cheering "jiāyóu!" with a few claps (cheer)
- beep: a countdown tick, a wood block (beep)
- go: the race starting, a warm gong (go)
- finish: crossing the finish line, a gong and a burst of small firecracker pops (finish)

DELIVER: a zip with assets/sfx/<name>.ogg and .mp3, a manifest.json "sfx" object mapping each name to itself, and a CREDITS.md with the licence.
```

### E. Narrator (voice)

```
You are recording the narration for "The Great Race", a free educational browser game and animated storybook for children and families about the legend of the zodiac animals as told in China, Vietnam and other places in Asia.

VOICE: a warm, friendly storyteller with a natural Singaporean English accent, like a favourite primary-school teacher in Singapore reading aloud: clear, gentle and smiling, unhurried (about 140 to 150 words a minute), with light character for animal lines. Standard English grammar (not Singlish), with the natural Singaporean rhythm and intonation. Please cast a native speaker of Singaporean English, or a voice model made with such a speaker's consent; do not imitate or exaggerate an accent. Say every place, festival and foreign word the way people there say it (pronunciation lists are in ASSET_PROMPTS.md) and have a native speaker check them.

SCRIPT: The attached docs/narration_script.csv has one line per row. Column 1 is the exact file name, column 4 the words, column 5 a short direction for the line. Read the words exactly as written.

TECHNICAL (must follow exactly): one mono WAV per row, 48 kHz, 24-bit, dry, peaks no higher than -3 dBFS, noise floor at or below -60 dBFS, 150 ms of silence at the start and 300 ms at the end, no clicks.

DELIVER: a zip of the WAV files named as in column 1, and a CREDITS.md naming the voice artist and the licence.
```
