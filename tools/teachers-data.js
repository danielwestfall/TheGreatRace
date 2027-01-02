// The words of the teacher page (/teachers/) and of the sheets to print. Used by tools/build-pages.js and tools/build-sheets.js.
// GAMES: every game that a class link can show, with what children do in it. tests/watch.js checks that no game is missing:
// a new game goes here too, and it never appears by itself in a link that a teacher already made (js/classlink.js).
exports.GAMES = [
  ['Think and remember', [
    ['yut', 'Yunnori', 'A Korean board game for one or two players'], ['shagai', 'Shagai', 'Mongolian games with ankle bones'], ['riddles', 'Lantern riddles', 'Solve twelve riddles'],
    ['quiz', 'Quiz cards', 'Ten questions about the story'], ['spot', 'Spot the difference', 'Compare how two places tell it'], ['kitchen', 'New Year kitchen', 'Put the steps of a dish in order'],
    ['stones', 'Stepping stones', 'Remember which stones are safe'], ['packraft', 'Pack the raft', 'Balance twelve animals on a raft'], ['lanterns', 'Lantern drop', 'Join the animals in order'],
    ['jadegate', 'The Jade Emperor\u2019s gate', 'Work out who finished where'], ['papercut', 'Paper-cut windows', 'Fit red paper shapes into a window'], ['crackers', 'Firecracker chain', 'Plan a chain of firecrackers'] ]],
  ['Move and react', [
    ['race', 'The Great Race', 'Every kind of race, also for two players'], ['raft', 'The raft', 'Three friends cross the river together'], ['river', 'The river crossing', 'The Rat rides on the Ox'],
    ['rain', 'Make the rain', 'The Dragon helps the farmers'], ['swim', 'The Cat\u2019s swim', 'From the Vietnamese telling'], ['run', 'The long run', 'Hop with one button'],
    ['lion', 'Lion dance', 'Play the drum in time'], ['lohei', 'Lo hei', 'Match foods to wishes, then toss the salad'], ['lanternsky', 'Lantern sky', 'Guide a lantern up'], ['niangate', 'Nian at the gate', 'Scare the Nians away with animals and noise'], ['niantowers', 'Nian\u2019s towers', 'Launch firecrackers and scare the Nians home'], ['badluck', 'Bad luck, be gone!', 'Chase bad luck away, one night after another'] ]],
  ['Make and look after', [
    ['postcard', 'Postcard maker', 'Make a New Year card'], ['decorate', 'Ready for New Year', 'Run a market and decorate a home'], ['raise', 'Raise a zodiac animal', 'Look after a baby animal, a little each day'] ]]
];
exports.SHEETS = [
  { id: 'twelve-animals', name: 'The twelve animals', text: 'A poster in color, with the order, the Chinese names and birth years.' },
  { id: 'race-order', name: 'Put the race in order', text: 'Number the animals from 1 to 12, then write about a helper.' },
  { id: 'find-your-animal', name: 'Find your animal', text: 'Look up a birth year from 2012 to 2023. Birthdays in January and February are explained.' },
  { id: 'color-goat-sheep-ram', name: 'Color a goat, a sheep or a ram', text: 'Three pages for 2027. The Chinese word means all three, so each child can choose.' },
  { id: 'color-all-twelve', name: 'Color all twelve', text: 'Color the animals, or cut them out and put them in order.' },
  { id: 'answers', name: 'Answers for teachers', text: 'The order of the race, and who helped whom.' }
];
