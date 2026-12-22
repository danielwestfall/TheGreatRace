# Languages and accessibility panel: plan

Asked for by Daniel on 21 December 2026. **Done:** fonts, the top bar, the Accessibility panel (`js/a11y.js`). **In place, waiting for a fluent reader:** Mandarin (Simplified) for the whole site, all eight tellings included, and the optional second written language. Drafts of Cantonese, Taiwanese and Hokkien are in place too, for the same check. **Next:** a fluent reader's corrections, then Malay and Tamil.

## Where they live

- The language selector and an accessibility button sit in the top bar, which stays in view on every page and on phones.
- Both settings stay on the device and are listed on the privacy page.

## Languages

- Hub: Singapore. Start with its four official languages (English, Mandarin, Malay, Tamil), then the story languages, then Cantonese and Hokkien.
- Order of work: buttons, menus and the race; then each story in its own language; then the reference pages. About 35,000 English words in all.
- Every page that no native speaker has read says so, with the feedback address.
- Native reader available for English, Mandarin, Cantonese, Hokkien and Taiwanese. Still needed before launch: Tamil, Kazakh, Mongolian, Tibetan, and a check of Malay, Thai, Vietnamese, Korean and Japanese.
- Hokkien and Taiwanese are separate choices: the words and the usual way of writing them differ.

## Spoken and written languages are separate settings

- **Voice:** which language is read aloud, or off.
- **Text:** which language is on screen.
- **Second text (optional):** a second written language under the first, for learners and bilingual families, for example Mandarin with English underneath. Pinyin, Jyutping or Pe̍h-ōe-jī can be another choice for this line.
- The three are independent, so someone can listen in Hokkien and read Mandarin and English. Each line of text has one id shared by every language and every recording, so they always match.
- Two lines of text need room: first in Story mode and stage cards, then menus. In the race itself only one language is shown, because there is no time to read two.
- Recording: see Narration in ASSET_SPEC.md.

## How translation works

- `js/i18n.js` swaps English for another language as words appear on the page or are drawn in the race and the story. The word lists are in `js/lang/`, keyed by the English text. English text in the code stays as it is.
- Text with no translation stays in English and is marked `lang="en"` for screen readers. To list it, open a page and type `L10N.missing` in the browser's console.
- If an English sentence is edited, its translation stops matching and the English shows until the key in `js/lang/` is changed too.
- **A draft language** (in `DRAFT` in `js/i18n.js`) is not in the menu. It opens from its link, https://greatzodiacrace.com/?lang=zh-Hans, and then stays available on that device. When a fluent reader has approved it, take it out of `DRAFT`.
- Mandarin covers every page and all eight tellings: menus, both panels, races, Story mode, animals, places, New Year customs, games, quiz cards, the classroom and privacy pages. Still English on purpose: the names of the sources we link to and each telling's own words (such as Tết or Losar). Still English for now: the picture on the invitation card.
- Cantonese (`yue-Hant`), Taiwanese (`nan-Hant-TW`) and Hokkien (`nan-Hant`): about 700 texts each. Every story, race line, animal introduction and ending in all eight tellings, the menus and both panels are in the spoken language. The information pages borrow written Chinese (`zh-Hant.js`), are marked `lang="zh-Hant"` for screen readers, and the yellow bar says so.
- How they were written: Cantonese and Taiwanese were each written from the English. Taiwanese uses the characters recommended by Taiwan's Ministry of Education. **Hokkien started from the Taiwanese list** with the everyday words of Singapore and Malaysia put in (甘榜, 伊儂, 安怎, 好彩), so it needs the closest check. `zh-Hant.js` is made from `zh-Hans.js` by a converter.
- To open one while it is being checked: `?lang=yue-Hant`, `?lang=nan-Hant-TW`, `?lang=nan-Hant`, `?lang=zh-Hans`. When one has been checked, take it out of `DRAFT` in `js/i18n.js` and everyone will see it in the Language panel.
- Voices: Cantonese uses a Hong Kong voice if the device has one. Devices rarely have a Hokkien or Taiwanese voice, and a Mandarin voice would read the words wrongly, so the narrator stays silent there until there are recordings.
- The narrator reads Mandarin with a voice stored on the device, if there is one. Hong Kong voices are skipped, because they speak Cantonese. Recordings go under `zh-Hans/`, for example `zh-Hans/rat-end`.
- The characters are Chiron GoRound, drawn for Traditional Chinese, so a few Simplified characters may look slightly different from mainland print. The commas and full stops come from Noto Sans SC.

## Fonts (done)

`tools/build-fonts.py` lends Fredoka, Nunito and Ma Shan Zheng the scripts they lack, under the same family names, so pages and canvases need no changes and only the scripts on screen are downloaded. Chinese, Japanese, Korean and Tibetan files hold only the letters the site uses: **run the script again after adding text in those languages**, or some letters will fall back to the device's own font.

## Accessibility panel (done)

Colours, text size up to 200%, spacing, easy-to-read letters, reduce motion; race speed, no obstacles, powers used automatically, automatic jumping; music, effects and narrator controls, captions for sounds, a note when it is time to jump, spoken places. None of it changes stars or unlocks. Not yet covered: the text size does not enlarge the words drawn inside the race and story pictures.

## Adding a language to the menu

Add it to `READY` in `js/a11y.js` (and take it out of `COMING`) only when all of its words are in place and a fluent reader has checked them.
