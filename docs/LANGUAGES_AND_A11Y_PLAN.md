# Languages and accessibility panel: plan

Asked for by Daniel on 21 December 2026. **Done:** fonts, the top bar, the Accessibility panel (`js/a11y.js`). **In place, waiting for a fluent reader:** Mandarin (Simplified) for the menus, the race and the whole Chinese telling, and the optional second written language. **Next:** the other tellings' text in Mandarin.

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
- Mandarin so far: menus, home, both panels, choosing an animal, race messages, stage cards, results, Story mode, the 13 animal pages, the 6 places, the birthday finder and China's New Year customs. The New Year games and quiz cards are in Mandarin too. Still English: the other seven tellings, the classroom, privacy and sources pages, and the picture on the invitation card.
- The narrator reads Mandarin with a voice stored on the device, if there is one. Hong Kong voices are skipped, because they speak Cantonese. Recordings go under `zh-Hans/`, for example `zh-Hans/rat-end`.
- The characters are Chiron GoRound, drawn for Traditional Chinese, so a few Simplified characters may look slightly different from mainland print. The commas and full stops come from Noto Sans SC.

## Fonts (done)

`tools/build-fonts.py` lends Fredoka, Nunito and Ma Shan Zheng the scripts they lack, under the same family names, so pages and canvases need no changes and only the scripts on screen are downloaded. Chinese, Japanese, Korean and Tibetan files hold only the letters the site uses: **run the script again after adding text in those languages**, or some letters will fall back to the device's own font.

## Accessibility panel (done)

Colours, text size up to 200%, spacing, easy-to-read letters, reduce motion; race speed, no obstacles, powers used automatically, automatic jumping; music, effects and narrator controls, captions for sounds, a note when it is time to jump, spoken places. None of it changes stars or unlocks. Not yet covered: the text size does not enlarge the words drawn inside the race and story pictures.

## Adding a language to the menu

Add it to `READY` in `js/a11y.js` (and take it out of `COMING`) only when all of its words are in place and a fluent reader has checked them.
