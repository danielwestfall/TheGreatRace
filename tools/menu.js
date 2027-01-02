// The menu at the top of every page, used by tools/build-pages.js (which also writes it into index.html). css/style.css and js/menu.js do the rest.
// A new game goes in one of the three lists below; build-pages.js stops with a message when one is missing.
const NEWYEAR = [['yut', 'Yunnori'], ['shagai', 'Shagai'], ['riddles', 'Lantern riddles'], ['kitchen', 'New Year kitchen'], ['lion', 'Lion dance'], ['lohei', 'Lo hei']];
const STORIES = [['raft', 'The raft'], ['river', 'The river crossing'], ['stones', 'Stepping stones'], ['rain', 'Make the rain'], ['swim', 'The Cat’s swim'], ['run', 'The long run'], ['packraft', 'Pack the raft'], ['jadegate', 'The Jade Emperor’s gate'], ['crackers', 'Firecracker chain']];
const MORE = [['lanterns', 'Lantern drop'], ['badluck', 'Bad luck, be gone!'], ['lanternsky', 'Lantern sky'], ['niangate', 'Nian at the gate'], ['niantowers', 'Nian’s towers'], ['decorate', 'Ready for New Year'], ['raise', 'Raise a zodiac animal'], ['papercut', 'Paper-cut windows'], ['spot', 'Spot the difference'], ['postcard', 'Postcard maker'], ['quiz', 'Quiz cards']];
const games = list => list.map(([id, name]) => ['#g-' + id, name]);
const MENU = [
  ['Play', [['Races', [['#play', 'The Great Race'], ['#custom', 'Custom race'], ['#relay', 'Relay race'], ['#trials', 'Time trials'], ['#build', 'Build your own level']]], ['New Year games', games(NEWYEAR)], ['Games from the stories', games(STORIES)], ['More ways to play', games(MORE)]]],
  ['Story', [['', [['#watch', 'Watch the story'], ['#tellings', 'Choose a telling'], ['tellings/', 'The stories to read']]]]],
  ['New Year', [['', [['#newyear', 'New Year across Asia'], ['new-year/', 'New Year traditions'], ['new-year/questions/', 'New Year questions'], ['lucky/', 'Lucky things']]]]],
  ['Explore', [['', [['#animals', 'The animals'], ['#places', 'The places'], ['#finder', 'Find your zodiac animal'], ['#stickers', 'Sticker book']]]]],
  ['More', [['', [['#save', 'Your saved game'], ['#invite', 'Invite a friend'], ['#challenge', 'Challenge a friend'], ['teachers/', 'For teachers'], ['#sources', 'Sources']]]]]];
// up: the way to the top folder. dir: the page's own folder, such as 'new-year/china/' ('' for index.html). game: the id of the game the page is about.
exports.nav = (up, dir, game = '') => {
  const here = h => !!dir && (h === dir || (!!game && h === '#g-' + game) || (['tellings/', 'new-year/', 'lucky/'].includes(h) && dir.startsWith(h) && dir !== 'new-year/questions/'));
  const a = (h, name) => '<a href="' + up + (h === 'games' ? dir ? 'games/' : '#games' : h) + '"' + (here(h === 'games' ? 'games/' : h) ? ' class="on" aria-current="page"' : '') + '>' + name + '</a>';
  return '<nav class="menu" id="menu" aria-label="Menu"><a href="' + (up || '#') + '">Home</a>' + MENU.map(([name, lists]) => '<details class="tm-g' + (name === 'Play' ? ' wide' : '') + '"><summary>' + name + '</summary><div class="tm-p">' + (name === 'Play' ? '<p class="tm-all">' + a('games', 'All games') + '</p>' : '') +
    lists.map(([h, l]) => '<div class="tm-c">' + (h ? '<b>' + h + '</b>' : '') + l.map(x => a(...x)).join('') + '</div>').join('') + '</div></details>').join('') + '</nav>';
};
exports.ids = [...NEWYEAR, ...STORIES, ...MORE].map(x => x[0]);
