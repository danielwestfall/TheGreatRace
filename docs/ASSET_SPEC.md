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
    "tiger": { "base": "assets/sprites/tiger/", "w": 256, "h": 256, "scale": 0.4, "anchor": [128, 232],
      "anims": { "idle": { "file": "idle.png", "frames": 4, "fps": 6 }, "run": { "file": "run.png", "frames": 8, "fps": 12 },
                 "jump": { "file": "jump.png", "frames": 2, "fps": 4 }, "swim": { "file": "swim.png", "frames": 6, "fps": 8 },
                 "sleep": { "file": "sleep.png", "frames": 2, "fps": 2 } } }
  },
  "backgrounds": {
    "terraces": { "base": "assets/backgrounds/terraces/", "layers": [
      { "file": "sky.png", "pf": 0 }, { "file": "far.png", "pf": 0.05 }, { "file": "mid.png", "pf": 0.15 }, { "file": "near.png", "pf": 0.3 } ] }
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
| Format | PNG with transparency (or lossless WebP), sRGB |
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

The element look (glow, badge and drifting flames or leaves) is added by the code on top of the sprite, so do not draw it.

**Sprite ids**

Already in the game, drawn in code, to be replaced with art: `rat`, `ox`, `tiger`, `rabbit`, `dragon`, `snake`, `horse`, `goat`, `sheep`, `ram`, `monkey`, `rooster`, `dog`, `pig`, `cat`, `buffalo`.

Needed for the planned tellings: `boar` (Japanese Wild Boar, Kazakh Boar), `naga` (Thai and Lanna great serpent), `elephant` (Lanna and Dai), `leopard` (Kazakh Snow Leopard), `snail` (Kazakh), `hen` (Kazakh and Mongolian Hen), `bird` (Tibetan and Tamu Bird), `garuda` (Tamu), `deer` (Tamu), `camel` (Kazakh story only).

### Backgrounds

| Item | Spec |
|---|---|
| Format | PNG (sky may be JPEG); every layer except the sky has transparency |
| Size | **3840 × 1080 px** per layer |
| Tiling | Each layer must tile **seamlessly left to right** (the right edge continues into the left edge) |
| Layers | `sky.png` (pf 0, opaque: sky, sun, distant glow), `far.png` (pf 0.05: farthest mountains), `mid.png` (pf 0.15: hills, landmarks, buildings), `near.png` (pf 0.3: the closest scenery behind the path) |
| Safe area | The game's track covers everything below **y = 810 px**. Put nothing important below y = 780 px. Keep the band from y = 650 to 810 px soft, hazy and low in contrast, because the animals and obstacles run in front of it. |
| Style | Flat, layered vector illustration with atmospheric perspective: each layer flatter and lighter the farther away it is, a limited palette, soft gradients, a fine print-like grain, and no outlines. Daytime or golden hour, warm and festive, lanterns and glows where the place really has them. |
| Contrast | Backgrounds must be noticeably softer and lighter than the outlined characters, so gameplay is always readable |
| Accuracy | Architecture, plants, clothing and landscapes must be true to the real place. No made-up scripts, no wrong-country symbols, no real brand names or logos. |

**Backdrop ids** (one folder each)

Chinese telling: `terraces` (Yuanyang rice terraces, Yunnan), `bamboo` (Sichuan bamboo sea with pandas), `river` (Three Gorges of the Yangtze), `peaks` (Huangshan granite peaks and sea of clouds), `wall` (Great Wall at Mutianyu in snow), `palace` (golden palace roofs in the clouds above the Forbidden City).

Vietnamese telling: `vnTerraces` (Sa Pa rice terraces below Fansipan), `vnVillage` (Red River Delta village: bamboo hedges, a đình communal house, lotus ponds), `vnRiver` (Tam Cốc and Tràng An, Ninh Bình: river between limestone peaks, rowing boats), `vnHaGiang` (Đồng Văn karst plateau and the Mã Pí Lèng pass, buckwheat flowers), `vnHoiAn` (Hội An: yellow shophouses, silk lanterns, the Japanese Covered Bridge, the Thu Bồn River), `vnHue` (the Jade Emperor's palace in the clouds above Huế's Ngọ Môn gate and lotus ponds).

Planned tellings (see docs/TELLINGS_PLAN.md for each place): `ko…`, `jp…`, `th…`, `tai…`, `bo…`, `mn…`, `kz…`, `tamu…`.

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

- The full script is in **`docs/narration_script.csv`**, one row per line, with the exact file name in the first column. Regenerate it after text changes with `node tools/export-narration.js`.
- Deliver one file per row: `assets/narration/<file>.ogg` and `.mp3`, mono, 44.1 kHz, −16 LUFS, 150 ms of silence at the start and 300 ms at the end. Also keep 48 kHz 24-bit WAV masters in case of re-edits.
- Lines that contain `{N}` have been exported with "Goat". The Goat, Sheep or Ram choice in the game changes this word, so record those lines three times with the suffixes `-goat`, `-sheep` and `-ram` on the file name if possible.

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
"<folder>": { "base": "assets/sprites/<folder>/", "w": 256, "h": 256, "scale": 0.4, "anchor": [128, 232], "anims": { "run": { "file": "run.png", "frames": 8, "fps": 12 }, "idle": { "file": "idle.png", "frames": 4, "fps": 6 }, "jump": { "file": "jump.png", "frames": 2, "fps": 4 }, "swim": { "file": "swim.png", "frames": 6, "fps": 8 }, "sleep": { "file": "sleep.png", "frames": 2, "fps": 2 } } }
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
"<folder>": { "base": "assets/backgrounds/<folder>/", "layers": [ { "file": "sky.png", "pf": 0 }, { "file": "far.png", "pf": 0.05 }, { "file": "mid.png", "pf": 0.15 }, { "file": "near.png", "pf": 0.3 } ] }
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

SCRIPT: The attached docs/narration_script.csv has one line per row. Column 1 is the exact file name, column 4 the words, column 5 a short direction for the line. Read the words exactly as written. Where a line says "Goat", also record it with "Sheep" and with "Ram", adding -goat, -sheep or -ram to the file name.

TECHNICAL (must follow exactly):
- One file per row. Deliver .ogg AND .mp3, mono, 44.1 kHz, -16 LUFS, 150 ms of silence at the start and 300 ms at the end, no breaths or clicks between sentences.
- Also deliver 48 kHz 24-bit WAV masters.

DELIVER: a zip with assets/narration/<file>.ogg and .mp3, a manifest.json "narration" object mapping each file name to itself, the WAV masters in a separate folder, and a CREDITS.md naming the voice artist and the licence.
```
