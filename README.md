# The Great Race

A browser game and guide to the Chinese zodiac legend of the Great Race. Play as any of the twelve plush-toy animals racing through six regions of China to the Jade Emperor's palace, read about each animal and place, and enter a birthday to find a zodiac animal and element.

## Modes

- **Race**: pick an animal and an element. Easy, Normal or Legendary difficulty. Each stage opens with a storybook screen.
- **Story**: watch the whole legend as a narrated, animated storybook; it waits for Play (`js/story.js`).

## Run it

It's a static site with no build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server
```

## Tests

`node tests/serve.js` (or double-click `tests/Watch the tests.bat` on Windows) opens a page that plays the whole site in a visible frame, with a speed control and a place to write notes. Results are written to `tests/last-run.json`. It runs only on your own computer.

## Layout

- `index.html` — page structure
- `css/style.css` — styles
- `js/yang.js` — the Goat / Sheep / Ram switch (羊 can mean any of the three)
- `js/data.js` — animals, places, stage stories, the five elements and animal-element pairings
- `js/game.js` — race game (difficulties, fate system, element powers)
- `js/story.js` — Story mode scenes and player
- `js/scenes.js`, `js/plush.js` — scene and character drawing
- `js/audio.js`, `js/narrate.js` — music and narration
- `js/keep.js` — everything kept in the browser: checks saved data, save links and progress files, and keeps two open tabs in step
- `js/challenge.js` — challenge cards (#challenge): send your best times as a picture and a link, and race against a friend's
- `tellings/`, `404.html`, `sitemap.xml` — a plain page for each telling, for search engines and people without JavaScript. Do not edit them: run `node tools/build-pages.js` after changing `js/tellings.js`, `js/data.js`, the top bar or the `?v=` stamp (and `tools/build-page-art.js` after changing the art)
- `new-year/` — a page of New Year traditions for each place, linked from the Places page. Made by the same tool from `tools/newyear-data.js` and the New Year facts in `js/tellings.js`
- `js/saved.js` — the "Your saved game" page (#save): what is in the save, what to unlock next, and how to update a bookmark. It only reads progress
- `js/festival.js` — which New Year is on today, next or just past, and the scene shown while one is on (backdrop, two things from its customs, the animal of the year). To see one early, open the site with `?fest=` and its id: `cn`, `vn`, `ko`, `jp`, `bo`, `mn`, `kz`, `th`, `tai`, `dai`, `tamu`
- `assets/games/`, `assets/fests/` — the pictures on the game cards and the celebration cards. Do not edit them: change the drawing in `tools/build-game-art.js` or `js/festival.js`, then run `node tools/build-game-art.js` or `node tools/build-fest-art.js`
- `assets/backgrounds/` — the backdrops. Places that share a sky or a hill share one file; after `tools/build-art.js`, run `node tools/share-backdrops.js`
- `js/site.js`, `js/lny.js` — page navigation, birthday finder, Lunar New Year dates

## Tellings

Eight tellings can be played, each with its own animals, stages, story mode and new-year date: Chinese, Vietnamese, Korean, Japanese, Tibetan (Losar by the Phugpa calendar), Mongolian (Tsagaan Sar by the Mongolian calendar), Kazakh and the Buddha's gathering. Four more traditions, where we found the twelve animals but no story of a race, have an information page and can be picked in a custom race: Thai, Lanna, Dai and Tamu (Gurung). See docs/TELLINGS_PLAN.md for sources and what still needs checking.


## Art, music, sound and narration

`docs/ASSET_PROMPTS.md` has one ready-to-paste prompt per asset (regenerate with `node tools/export-prompts.js`); `docs/ASSET_SPEC.md` has the technical rules; `docs/narration_script.csv` has every narrated line with a direction (regenerate with `node tools/export-narration.js`).

## Copyright

© 2026 The Great Race. All rights reserved. Please do not copy or reuse the words, pictures, sounds or code: see [LICENSE.md](LICENSE.md). The fonts keep their own open licence.
