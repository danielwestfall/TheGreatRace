// Writes docs/ASSET_PROMPTS.md: one ready-to-paste prompt for every piece of art, music and sound
// the game can use, built from the game's own data so it always matches the tellings.
// Run from the repo root:  node tools/export-prompts.js
const fs = require('fs'), vm = require('vm');
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, Math, JSON, Object, Array, Date, Set, Map, WeakMap,
  document: { createElement: () => ({ getContext: () => ({}), width: 0, height: 0 }), documentElement: { dataset: {} } }, devicePixelRatio: 1 };
vm.createContext(ctx);
for (const f of ['lny', 'yang', 'data', 'tellings', 'plush', 'scenes', 'story']) vm.runInContext(fs.readFileSync('js/' + f + '.js', 'utf8').replace(/^(const|let) (\w+) =/gm, 'var $2 ='), ctx, { filename: f });

const ALL_TELLS = ctx.TELLINGS; // all 12 tellings (all sprites and backdrops appear on the site and in Custom/Daily races)
const TELLS = ctx.TELLINGS.filter(t => t.ready); // tellings with a narrated story mode
const out = [];
const P = s => out.push(s);
const block = (title, body) => { P('#### ' + title + '\n\n```\n' + body.trim() + '\n```\n'); };

// ---------- shared style text ----------
const SPRITE_STYLE = `STYLE: a soft plush toy, like a hand-sewn stuffed animal: felt and velvet textures, visible stitched seams, rounded chunky shapes, a big head, big friendly eyes with a white highlight, a small blush on the cheeks. Lit softly from the upper left. Cute and gentle, never scary. Facing right, side view, feet on the ground.
TECHNICAL: one horizontal PNG strip per animation with transparency, sRGB. Each frame 256 x 256 px. Feet touch the ground at x = 128, y = 232 in every frame. Bake a 6 px dark outline in #2a1712 around the whole silhouette. Keep 8 px clear at the frame edges. Do not draw any glow, flames, leaves or badges (the game adds the element look).
ANIMATIONS: run (8 frames, 12 fps, a full loop; required), idle (4 frames, 6 fps, breathing and a blink), jump (2 frames: rising, falling), swim (6 frames, 8 fps; the lower 40% of the body is under water, so the head and back must read clearly), sleep (2 frames, curled up, eyes closed).
CHARM: a small charm on the chest, as described below. No text, letters or logos anywhere.
DELIVER: assets/sprites/<id>/run.png, idle.png, jump.png, swim.png, sleep.png, and a CREDITS.md naming the artist and the licence.`;

const BG_STYLE = `STYLE: flat, layered vector illustration with atmospheric perspective, like a modern travel poster or a picture book: each layer flatter and lighter the farther away it is, a limited warm palette, soft gradients, a fine print-like grain, no outlines. Daytime or golden hour, warm and festive. The backdrop must be noticeably softer and lighter than the outlined plush characters that run in front of it.
TECHNICAL: four PNG layers, each 3840 x 1080 px, each tiling seamlessly left to right: sky.png (opaque: sky, sun, distant glow), far.png (farthest mountains or skyline), mid.png (hills, landmarks, buildings), near.png (the closest scenery just behind the path). All layers but the sky have transparency. The game's track covers everything below y = 810 px: put nothing important below y = 780 px, and keep the band from y = 650 to 810 px soft, hazy and low in contrast.
ACCURACY: architecture, plants, clothing and landscape must be true to the real place. No made-up writing, no symbols from the wrong country, no people's faces in close-up, no brands or logos.
DELIVER: assets/backgrounds/<id>/sky.png, far.png, mid.png, near.png, and a CREDITS.md naming the artist and the licence.`;

const MUSIC_TECH = `TECHNICAL: instrumental (wordless voices are fine, no lyrics). A seamless loop of 60 to 120 seconds: the last bar flows straight back into the first with no gap or click. Deliver .ogg (Vorbis q5) and .mp3 (192 kbps), 44.1 kHz stereo, -16 LUFS integrated, true peak no higher than -1 dBTP, plus a 48 kHz 24-bit WAV master. Name the file <id>.ogg / <id>.mp3, and include a CREDITS.md naming the composer, performers and the licence.
RESPECT: use real instruments of the place, played in their own idiom. No pastiche "oriental" clichés, no gongs or pentatonic noodling as shorthand for "Asia", no religious chant used as background music.`;

const SFX_TECH = `TECHNICAL: .ogg and .mp3, 44.1 kHz mono, trimmed with no silence at the start, normalised to a peak of -3 dBFS and matched in loudness to the other effects. Also deliver a 48 kHz 24-bit WAV master. Name the file <id>.ogg / <id>.mp3. Friendly and soft for young children: nothing harsh, shrill or frightening.`;

// ---------- per-telling flavour ----------
const FLAV = {
  cn: { charm: 'a small red Chinese knot (zhongguo jie) with a gold bead and a short tassel', inst: 'guzheng, erhu, dizi bamboo flute, pipa, light hand drums and small cymbals', music: 'Chinese folk' },
  vn: { charm: 'a small red and gold knot with a tassel', inst: 'đàn tranh zither, đàn bầu monochord, sáo trúc bamboo flute, đàn nguyệt moon lute and light trống drums', music: 'Vietnamese folk' },
  ko: { charm: 'a small norigae: a knotted silk tassel in red and gold with a jade bead', inst: 'gayageum zither, daegeum bamboo flute, haegeum fiddle and janggu hourglass drum', music: 'Korean folk (minyo and sanjo feel)' },
  jp: { charm: 'a small red and white mizuhiki cord knot', inst: 'koto, shakuhachi, shinobue flute, shamisen and light taiko', music: 'Japanese folk (min\'yō feel)' },
  bo: { charm: 'a small golden endless knot on a cord', inst: 'dranyen (Tibetan lute), lingbu flute, piwang fiddle and light frame drum', music: 'Tibetan folk song and dance (not monastery ritual music)' },
  mn: { charm: 'a small golden endless knot on a blue cord', inst: 'morin khuur horsehead fiddle, tovshuur lute, limbe flute and a light, galloping drum; a little wordless long-song melody is welcome', music: 'Mongolian folk' },
  kz: { charm: 'a small tumar, a triangular Kazakh amulet in silver and red felt', inst: 'dombra, kobyz fiddle, sybyzgy flute and dangyra frame drum, with the galloping dombra rhythm of a küy', music: 'Kazakh küy' },
  th: { charm: 'a small phuang malai jasmine-and-gold blossom charm on a red silk cord', inst: 'ranat ek xylophone, khim dulcimer, khlui bamboo flute, khong wong gongs and ching hand cymbals', music: 'Thai classical and folk' },
  tai: { charm: 'a small Lanna golden Bodhi-leaf and red-cord charm', inst: 'สะล้อ (salor fiddle), ซึง (sueng lute), ขลุ่ย (khlui flute) and gentle northern hand drums', music: 'Northern Thai (Lanna) folk' },
  dai: { charm: 'a small golden peacock-feather and lotus-drop charm on a red cord', inst: 'hulusi gourd flute, bawu reed flute, elephant-foot drum and light cymbals', music: 'Dai folk of Xishuangbanna' },
  tamu: { charm: 'a small golden endless knot on a woven red-and-gold cord', inst: 'madal hand drum, bansuri bamboo flute and sarangi fiddle (festive folk style, never Ghatu ritual chant)', music: 'Nepali Gurung hills folk' },
  buddha: { charm: 'a small lotus-flower charm in soft pink and gold', inst: 'bansuri flute, sarod or sitar, tanpura drone, tabla and gentle bells', music: 'North Indian and Nepali folk and light classical (no devotional chant)' },
};
const MOOD = { terraces: 'bright and hopeful, the race is just beginning', bamboo: 'playful and bouncy, hide-and-seek among the trees', river: 'flowing and splashy, with a rolling rhythm like water', peaks: 'airy and soaring, high up among the clouds', wall: 'steady and determined, a long climb', town: 'busy and cheerful, a festive town at New Year', palace: 'triumphant and joyful, the grand finish' };
const mechOf = r => r.mech || r.id;
const bgOf = r => r.bg || r.id;

// ---------- sprite descriptions ----------
const SPR = {
  rat: 'Rat: small and clever, grey with a pale belly, big round ears, pink nose and a long thin pink tail. Quick, bright-eyed and a little cheeky.',
  ox: 'Ox: big, strong and calm, warm brown with a cream muzzle, short curved horns, a sturdy body and a tufted tail. Steady and kind.',
  buffalo: 'Water buffalo: big, dark grey and gentle, with wide swept-back horns and a broad muzzle, as in Vietnamese rice fields. Calm and patient.',
  tiger: 'Tiger: orange with bold dark stripes, a white muzzle and chest, round ears and a long striped tail with separate dark bands and a dark tip. Brave and proud.',
  leopard: 'Snow leopard: pale smoky grey with dark rosettes, a very long, thick, soft tail and big paws, as in the Tian Shan. Shy and graceful.',
  rabbit: 'Rabbit: white with long upright ears with pink insides, a pink nose and a round cotton-puff tail. Gentle and quick.',
  cat: 'Cat: an orange tabby with soft darker stripes, a striped tail, pointed ears and whiskers. Sleepy and a little proud. (The bonus Cat of the Chinese telling.)',
  vcat: 'Cat (Vietnamese zodiac): a friendly tabby cat that takes the Rabbit\'s place in the Vietnamese telling; soft stripes, pointed ears, whiskers, alert and nimble.',
  dragon: 'Dragon: an East Asian long dragon, not a Western winged dragon: a long, serpentine scaly body that waves through the air, four short legs with claws, deer-like antlers, long whiskers, a flowing mane and a fin along the back. Friendly and wise, flying without wings. Its "run" animation is a flying wave.',
  snake: 'Snake: a smooth, round-bodied green snake with a paler belly and a few soft markings, a friendly face and a little forked tongue. Its "run" animation is a slither.',
  snail: 'Snail: a plush snail with a spiral shell in warm browns and a soft, friendly body with two eye stalks. In the Kazakh cycle it takes the Dragon\'s place. Its "run" is a smooth glide.',
  horse: 'Horse: chestnut brown with a dark flowing mane and tail and a long muzzle. Fast and spirited.',
  goat: 'Goat: cream-white with short curved horns, a little beard and a short tail. Gentle and sure-footed.',
  sheep: 'Sheep: a fluffy woolly white sheep with a soft face and small ears, no beard. Gentle and friendly.',
  ram: 'Ram: a woolly sheep with big curling horns. (One of the Goat/Sheep/Ram choices in the Chinese telling.)',
  monkey: 'Monkey: brown with a pale face, round ears and a long curling tail. Playful and clever.',
  rooster: 'Rooster: a proud rooster with a red comb and wattle, warm red-brown and gold feathers and a curved tail of dark green and gold feathers.',
  hen: 'Hen: a plump, friendly brown hen with a small red comb and a short tail. (Kazakh and Mongolian tellings.)',
  bird: 'Bird: a Himalayan monal (danphe), the national bird of Nepal: shimmering green, blue and purple feathers, a copper back, a crest on the head. (Tibetan telling.)',
  dog: 'Dog: a friendly tan-and-white dog with floppy ears and a waggy tail. Loyal and cheerful.',
  pig: 'Pig: round and pink, with a snout, small ears and a curly tail. Happy and easy-going.',
  boar: 'Wild boar: a sturdy brown-grey wild boar with a bristly ridge along the back, small tusks and a snout. Determined and brave, not fierce. (Japanese and Kazakh tellings.)',
  camel: 'Camel: a Bactrian (two-humped) camel, sandy brown with shaggy fur on the neck and humps, a long neck and a proud, slightly vain face. It is the rival who loses the first place to the Mouse and has no year. (Mongolian and Kazakh tellings.)',
  naga: 'Naga: a great crested serpent of Thai and Lanna temple art, emerald green with a golden belly and a tall golden flame-like kranok crest, no legs and no wings, friendly and noble. Its "run" animation is a graceful wave.',
  elephant: 'Asian elephant: a gentle grey elephant with a rounded domed head, smaller Asian ears, short ivory tusks, a swinging trunk and a festive red-and-gold Lanna saddle cloth. (Lanna and Dai tellings.)',
  garuda: 'Garuda: drawn respectfully as a great Himalayan golden eagle (not as the Hindu-Buddhist deity), warm bronze-brown wings edged in gold, pale cream head and hooked golden beak. Its "run" animation is a soaring wingbeat. (Tamu telling.)',
  deer: 'Barking deer (muntjac): a nimble warm chestnut-brown Himalayan deer with a cream belly, short branched antlers and a white puff tail. (Tamu telling.)',
  tcat: 'Cat (Tamu lhokhor): a nimble orange-and-cream tabby cat with soft stripes, pointed ears and whiskers, taking the Rabbit\'s place in the Tamu twelve-year cycle.',
};
const used = {};
for (const T of ALL_TELLS) {
  const ids = [...T.sprites, ...(T.extra ? [T.extra.id] : []), ...(T.catBonus ? ['cat'] : []), ...(T.id === 'cn' ? ['sheep', 'ram'] : [])];
  for (const id of ids) (used[id] = used[id] || new Set()).add(T.id);
}

// ---------- write ----------
P('# The Great Race: one prompt per asset\n');
P('Generated by `node tools/export-prompts.js` from the game\'s own data. Re-run it after adding a telling or stage. Each block below is self-contained: paste it into an image, music or sound tool, or give it to an artist. The technical rules are in [ASSET_SPEC.md](ASSET_SPEC.md); files that are not supplied fall back to the art and music the game draws and plays itself.\n');
P('All 12 tellings and calendars have sprite and backdrop prompts (used on their pages and in Custom/Daily races); Story mode narration covers the tellings with a sourced race or gathering story.\n');
P('Contents: [Sprites](#sprites) · [Backdrops](#backdrops) · [Branding & icons](#branding--icons) · [Music](#music) · [Sound effects](#sound-effects) · [Narration](#narration)\n');

P('## Sprites\n');
P(Object.keys(used).length + ' animals. Each is used in the tellings listed; the charm should be the one of the first telling listed unless you make a separate sheet per telling (name it `<id>@<telling>`).\n');
for (const [id, tells] of Object.entries(used)) {
  const ts = [...tells], f = FLAV[ts[0]] || FLAV.cn;
  block(id + ' (' + ts.map(t => ctx.TELLINGS.find(x => x.id === t).name).join(', ') + ')',
    'Draw a game sprite of a ' + (SPR[id] || id) + '\n\n' + SPRITE_STYLE.replace('<id>', id) + '\nCHARM FOR THIS SHEET: ' + f.charm + '.');
}
block('emperor (Chinese telling, Vietnamese telling, Korean telling, Thai telling, Lanna telling — finish gate & Story mode)',
  'Draw a respectful, dignified front-facing game sprite of the Jade Emperor (Yuhuang Dadi / Ngọc Hoàng / Okhwang Sangje) seated on a carved crimson-and-gold dragon-cloud throne upon a white-jade dais.\n' +
  'STYLE: warm storybook illustration matching the outlined world (#2a1712 outline), never comic or caricatured. Golden imperial brocade robes (gunfu) with crimson crossed collar and wide draped sleeves, jade belt clasp, hands clasped holding a pale celadon ceremonial jade tablet (gui/hu), serene benevolent expression with a flowing three-strand silver-white beard, and an imperial mianguan crown with swaying pearl-and-jade bead strands (liu).\n' +
  'TECHNICAL: one horizontal 4-frame PNG strip (idle.png, 5 fps) with transparency, sRGB, each frame 256 x 256 px, dais base anchored at x = 128, y = 232.\n' +
  'DELIVER: assets/sprites/emperor/idle.png.');

P('## Backdrops\n');
let nb = 0;
const seenBg = new Set();
for (const T of ALL_TELLS) {
  const regs = T.data.regions;
  const fresh = regs.filter(r => !seenBg.has(bgOf(r)));
  if (!fresh.length) continue;
  P('### ' + T.name + '\n');
  regs.forEach((r, i) => {
    const id = bgOf(r);
    if (seenBg.has(id)) return;
    seenBg.add(id);
    nb++;
    const fact = (r.fact || '').replace(/\s+/g, ' ');
    block(id + ': ' + r.name,
      'Paint a side-scrolling game backdrop of ' + r.name.replace(/^The /, 'the ') + ', ' + r.place + ' (stage ' + (i + 1) + ' of ' + regs.length + ' in the ' + T.name + ' of the Great Race of the zodiac animals).\n' +
      'MOOD: ' + (MOOD[mechOf(r)] || 'cheerful') + '.\n' +
      (fact ? 'ABOUT THE PLACE (for accuracy): ' + fact + '\n' : '') +
      (mechOf(r) === 'river' ? 'WATER: the river or lake fills the lower part of the near layer, so animals can swim and hop across stepping stones in front of it.\n' : '') +
      (mechOf(r) === 'palace' ? 'FINISH: this is the last stage, where the race ends. Make it the grandest, most festive scene of the telling, but do not draw any god, ruler or holy figure; show the place, the light and the festival decorations only.\n' : '') +
      '\n' + BG_STYLE.replace('<id>', id));
  });
}

P('## Branding & icons\n');
block('og.jpg: social share preview card (1200 x 630)',
  'Design a 1200 x 630 px JPEG social preview card (sRGB) for "The Great Race" (greatzodiacrace.com).\n' +
  'COMPOSITION: festive crimson-and-gold layered travel-poster backdrop with golden-hour clouds, warm lanterns, and subtlemountain silhouettes on the right where the cute plush Rat, Ox and Tiger race rightwards along a clean cream ground line; clean typography on the left ("A free game and storybook", "The Great Race", subtitle naming the Asian New Year stories, greatzodiacrace.com at bottom left, 十二生肖 at bottom right) framed by a double gold border.\n' +
  'DELIVER: assets/og.jpg.');
block('icons: app and browser icons (512, 180, 32 px)',
  'Design a circular crimson-and-gold medallion icon featuring the cute simple-shaped plush Rat facing right with its red-and-gold Chinese knot charm and #2a1712 outline.\n' +
  'DELIVER: assets/icons/icon-512.png (512 x 512 PNG), assets/icons/apple-touch-icon.png (180 x 180 PNG), and assets/icons/favicon-32.png (32 x 32 PNG).');

P('## Music\n');
block('menu: the home page and menus', 'Compose a warm, gentle, welcoming loop for the menus of a children\'s game about the zodiac animals and the New Year across Asia. Light and curious, like opening a picture book. Use a small mixed ensemble of plucked zither, bamboo flute and soft hand percussion, without leaning on any single country.\nTEMPO: about 90 BPM.\n\n' + MUSIC_TECH);
for (const T of TELLS) {
  const f = FLAV[T.id];
  P('### ' + T.name + '\n');
  for (const r of T.data.regions) block(bgOf(r) + ': ' + r.name,
    'Compose a racing-stage loop for ' + r.name.replace(/^The /, 'the ') + ' (' + r.place + ') in a children\'s game. Style: ' + f.music + '. Instruments: ' + f.inst + '.\nMOOD: ' + (MOOD[mechOf(r)] || 'cheerful') + '.\nTEMPO: ' + (mechOf(r) === 'palace' ? 'about 132 BPM' : mechOf(r) === 'river' ? 'about 112 BPM, rolling' : 'about 120 BPM') + '.\n\n' + MUSIC_TECH);
  block('story-' + T.id + ': Story mode for the ' + T.name,
    'Compose a calm storytelling loop to play under narration of the ' + T.name + ' of the twelve animals. Style: ' + f.music + '. Instruments: ' + f.inst + ', played softly and sparsely so a spoken voice sits clearly on top. Gentle, warm and wondering.\nTEMPO: about 76 BPM.\n\n' + MUSIC_TECH);
}

P('## Sound effects\n');
const SFX = [
  ['jump', 'The player jumps: a soft, springy "boing" with a light plucked note rising in pitch. Under 0.4 s.'],
  ['coin', 'Collecting a New Year gift (a red envelope, khapse biscuit, baursak, khadag scarf and so on): a bright, happy two-note pluck with a tiny sparkle. Under 0.5 s.'],
  ['card', 'Finding a treasure card: a short, bright, rising five-note fanfare on a plucked zither with a sparkle at the end. Under 1.2 s.'],
  ['splash', 'Landing in water, or being lifted by a gust of wind: a soft splash with a gentle whoosh. Under 0.8 s.'],
  ['bump', 'Bumping into a rock, log or basket: a soft, padded thud, like a plush toy bouncing off a cushion. Funny, never painful. Under 0.5 s.'],
  ['power', 'Using the animal\'s special power: a warm magical shimmer with a soft low bell. Under 1 s.'],
  ['sprint', 'Using the element power to dash: a quick airy whoosh with three rising plucked notes. Under 0.8 s.'],
  ['cheer', 'Collecting a cheer token: a small, friendly crowd cheering and clapping, with no words, so it fits every telling. Under 1.5 s.'],
  ['beep', 'Each step of the 3-2-1 countdown: a short, soft wooden tok, like a woodblock. Under 0.2 s.'],
  ['go', 'The start of a race or stage: a bright, short bell or chime with a festive ring (avoid a big Chinese gong, because it plays in every telling). Under 1.2 s.'],
  ['finish', 'Crossing the finish line: a joyful little flourish of plucked strings and bells, ending on a happy chord. Up to 3 s.'],
];
for (const [id, d] of SFX) block(id, 'Design a sound effect for a children\'s game. ' + d + '\n\n' + SFX_TECH.replace(/<id>/g, id));

P('## Narration\n');
P('The words of every line, with its file name and a short direction, are in [narration_script.csv](narration_script.csv) (made by `node tools/export-narration.js`). Use one narrator for the whole game, with the voice prompt below, and the pronunciation list for each telling.\n');
block('Voice: the narrator (all lines)', `You are the narrator of "The Great Race", a free educational game and animated storybook for children and families about the twelve zodiac animals and the New Year across Asia.

VOICE: a warm, friendly storyteller with a natural Singaporean English accent, like a favourite primary-school teacher in Singapore reading a story aloud: clear, gentle and smiling, unhurried (about 140 to 150 words a minute), with light, playful character in the animals' lines. Use standard English grammar and vocabulary (not Singlish), so children everywhere can follow it, but keep the natural Singaporean rhythm, vowels and intonation.

CASTING: please cast a native speaker of Singaporean English, or a voice model trained with the consent of such a speaker. Do not imitate or exaggerate an accent: it should sound like a real person from Singapore telling a story they love.

NAMES: say every place name, festival and word from another language the way people there say it (see the pronunciation list for each telling), and ask a native speaker to check them.

DIRECTION BY LINE TYPE (column "direction" in the script):
- intro: inviting and excited, as if leaning in to start a story.
- stage: lively and descriptive, like a sports commentator who is also a kind teacher.
- choice: curious, a real question to the listener.
- ending: celebratory and warm.
- story page: calm storybook voice, with small pauses for the pictures.

TECHNICAL: one file per row, named exactly as in column 1. Deliver .ogg and .mp3, mono, 44.1 kHz, -16 LUFS, 150 ms of silence at the start and 300 ms at the end, no breaths or clicks between sentences, plus 48 kHz 24-bit WAV masters. Lines that say "Goat" in the Chinese telling: also record them with "Sheep" and "Ram", adding -goat, -sheep or -ram to the file name.
DELIVER: assets/narration/<file>.ogg and .mp3, a manifest.json "narration" object mapping each file name to itself, and a CREDITS.md naming the voice artist and the licence.`);
const PRON = {
  cn: 'Jade Emperor; Chūnjié; Xīnnián kuàilè; hóngbāo; Yuanyang; Huangshan; Mutianyu; Jiāyóu; the animal names in Mandarin (shǔ, niú, hǔ, tù, lóng, shé, mǎ, yáng, hóu, jī, gǒu, zhū).',
  vn: 'Ngọc Hoàng; Tết Nguyên Đán; lì xì; bánh chưng; Sa Pa; Fansipan; Tam Cốc; Tràng An; Ninh Bình; Hà Giang; Mã Pí Lèng; Hội An; Huế; Trâu (buffalo); Mèo (cat).',
  ko: 'Okhwang Sangje; Seollal; sebae; tteokguk; Sibijisin; Jeju; Damyang; Han River (Hangang); Seoraksan; Gyeongbokgung; hanok.',
  jp: 'Shōgatsu; hatsumōde; otoshidama; Fuji; Shirakawa-gō; the junishi names (ne, ushi, tora, u, tatsu, mi, uma, hitsuji, saru, tori, inu, i).',
  bo: 'Losar; Losar tashi delek; khapse; guthuk; Lhasa; the Yarlung Tsangpo; Potala.',
  mn: 'Tsagaan Sar; Bituun; zolgokh; buuz; khadag; ger; ovoo; Orkhon; Gobi; Altai; Bayanzag.',
  kz: 'Nauryz; nauryz kozhe; baursak; aul; Ili; Charyn; Tian Shan; mushel; tumar.',
  buddha: 'Lumbini; Sarnath; Bodh Gaya; Kushinagar; Rajgir (Vulture Peak, Gridhrakuta); sal trees; the Ganges (Ganga).',
};
for (const T of TELLS) block('Pronunciation: ' + T.name, 'Names and words to say as people there say them, for the ' + T.name + ' lines (files that start with "' + (T.id === 'cn' ? '' : T.id + '-') + '" and "story-' + T.id + '-"):\n' + (PRON[T.id] || '') + '\nAnimal names in this telling: ' + T.lineup.map((n, i) => n + (T.names ? ' (' + T.names[i] + ')' : '')).join(', ') + '.');

fs.writeFileSync('docs/ASSET_PROMPTS.md', out.join('\n'));
console.log('docs/ASSET_PROMPTS.md: ' + Object.keys(used).length + ' sprites, ' + nb + ' backdrops, ' + (1 + TELLS.length * 7) + ' music tracks, ' + SFX.length + ' sound effects, ' + (1 + TELLS.length) + ' narration prompts');
