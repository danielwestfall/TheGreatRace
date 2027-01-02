// Extra words for the page of each game (/games/, made by tools/build-pages.js). Everything else on a page comes from the game itself: its name, what it is, where it
// comes from and its sources. A new game added with MINI.add gets a page by itself. Add it here for a title in the words people search for, the steps, and its places:
//   title  - what a search shows        how    - how to play, in short steps
//   places - ids from tools/newyear-data.js whose New Year pages link to the game, and the other way round
// Then add the Chinese for new sentences in js/lang/zh-Hans.js and zh-Hant.js, and run node tools/build-pages.js.
module.exports = {
  yut: { title: 'Yunnori (yut nori) online: the Korean New Year board game', places: ['ko'], how: [
    'Throw the four sticks and count the flat sides that face up. That is how many steps one piece may move.',
    'Stop exactly on a corner or on the centre, and your next move takes a shortcut.',
    'Land on the other side’s piece to send it back to the start, and throw again.',
    'Bring all four pieces home first to win.', 'Playing with the whole family? Choose Two teams, type your names, and pass the phone when your turn is over.'] },
  shagai: { title: 'Shagai game online: Mongolian ankle bone games and rules', places: ['mn'], how: [
    'Toss four shagai at a time. Each one lands on a horse, a camel, a sheep or a goat.',
    'In Horse Race, every horse you toss moves your horse one space. Go to the end of the track, turn round and get home first.',
    'In Four Shagai, score sets of animals. The first to 20 points wins.'] },
  riddles: { title: 'Lantern riddles: real Chinese riddles with answers, a new one every day', places: ['cn', 'tp', 'hk'], how: [
    'Start with today’s riddle. Everybody gets the same one, and there is a new one tomorrow.', 'Send a riddle to a friend, and see if they can solve it.', 'Open a lantern to read its riddle.', 'Choose one of three answers. If it is wrong, you can try again.', 'Light up all twelve lanterns to finish.'] },
  lohei: { title: 'Lo hei game: toss the Chinese New Year yusheng online, free', places: ['sg', 'my'], how: [
    'Read the wish and its clue, and choose the food that belongs to it.', 'Put all eight foods on the plate.', 'Press when the marker is on the red bar for a perfect toss. You have seven tosses.', 'Every good toss makes the next one higher. Can you reach the moon?'] },
  kitchen: { title: 'New Year kitchen: a cooking game with five New Year dishes', places: ['cn', 'vn', 'ko', 'mn', 'kz'], how: [
    'Choose a dish: jiaozi from China, bánh chưng from Vietnam, tteokguk from Korea, buuz from Mongolia or Nauryz kozhe from Kazakhstan.',
    'Put the steps in order, starting with the first.', 'Check your order, then read what each step means at New Year.'] },
  lion: { title: 'Lion dance drum game: play the drumming online, free', places: ['cn', 'hk', 'my', 'sg'], how: [
    'Beats slide toward a gold circle in three rows: cymbals, drum and gong.', 'Play each instrument when its beat is inside the circle.', 'When two beats are joined, press Both to play them together.', 'Play well, and the twelve zodiac animals come to dance around the lion.', 'Come back each day for a new drumming pattern. Days in a row bring new lions: golden, black, green and blue.', 'Win a dance to get a lion mask to print and wear.', 'From New Year’s Eve to the Lantern Festival, play the New Year show with fireworks and firecrackers.', 'Keep the lion’s energy high to the end, and it plucks the greens.'] },
  raft: { title: 'The raft: a Chinese zodiac story game', how: [
    'Weeds, driftwood and fog come toward the raft.', 'When something reaches the gold zone, press the friend who can help: the Monkey for weeds, the Goat for driftwood and the Rooster for fog.'] },
  river: { title: 'The river crossing: the Rat and Ox zodiac story game', how: [
    'Swim across as the Ox. Steady strokes are the fastest.', 'Hold on as the Rat when a wave hits.', 'Jump ashore when the bank is close.'] },
  stones: { title: 'Stepping stones: a memory game with the zodiac Rabbit', how: [
    'Watch which stones light up.', 'Hop across in the same order.', 'Cross all five rivers to finish.'] },
  rain: { title: 'Make the rain: a flying game with the zodiac Dragon', how: [
    'Fly the Dragon over the dry fields and hold the rain button.', 'Fly into a cloud to fill up with water again.', 'Water the fields before the sun is high. Mind the wind and the umbrellas.'] },
  swim: { title: 'The Cat’s swim: a Vietnamese zodiac game', places: ['vn'], how: [
    'Move up and down between the lanes.', 'Dodge the rocks and driftwood, and collect lotus flowers.', 'Blue arrows are currents. They push the Cat sideways.'] },
  postcard: { title: 'New Year card maker: make and download a free card', how: [
    'Choose a background and a greeting.', 'Add animals and New Year stickers. Move them, flip them and change their size.', 'Write your message, then download the picture.'] },
  jadegate: { title: 'The Jade Emperor’s gate: an ordering puzzle with the twelve animals', how: [
    'Read what each animal says about the race.', 'Tap an animal, then tap the step where it belongs. You can also drag it.', 'In some queues, somebody is fibbing. Stamp the one whose story can’t be true.', 'When every clue fits, open the gate.'] },
  spot: { title: 'Spot the difference: zodiac animals across Asia', how: [
    'Choose a telling to compare with the Chinese one.', 'Find every animal in the second row that is different from the one above it.'] },
  lanterns: { title: 'Lantern drop: a merge game with the twelve zodiac animals', how: [
    'Choose where a lantern should fall, and drop it into the box.', 'Two lanterns with the same animal join and make the next animal.', 'Firecrackers pop the small lanterns. The game ends when the box is full.'] },
  badluck: { title: 'Bad luck, be gone! A Chinese New Year action game', places: ['cn'], how: [
    'Choose an animal and run around with your finger or the arrow keys. It fights bad luck by itself.', 'Pick up coins to open red packets, and choose a new power each time.', 'Get through five nights, and face Sui on New Year’s Eve.'] },
  run: { title: 'The long run: a one-button running game with zodiac animals', how: [
    'Press to hop over things. The Rabbit jumps higher when you hold the button, and the Goat gets a second hop when you press again in the air.',
    'The Monkey holds on to tall things and vines until you press to leap off, and the Rooster flaps when you press in the air.',
    'The Dog barks big things down, and the Pig belly-flops to bounce up high.',
    'The Rat rides on the Ox and leaps off its head, and the Ox charges through things.',
    'The Tiger pounces from one big thing to the next, and the Dragon flies while you hold the button.',
    'The Snake dives and tunnels under things, and the Horse leaps when you press just as it lands.', 'If you trip, the Dragon blows you out of trouble.', 'Catch 30 coins to call the Dragon again.'] },
  packraft: { title: 'Pack the raft: a balancing puzzle with the twelve animals', how: [
    'Drag an animal onto the raft, or tap the animal and then the place.', 'The further from the middle an animal stands, the harder it pulls.', 'Keep the raft level until everyone is aboard.'] },
  lanternsky: { title: 'Lantern sky: a sky lantern game from the Lantern Festival', places: ['tp'], how: [
    'Choose a colour for your wish, and write your own words if you like.', 'Steer with your finger, the mouse or the arrow keys.', 'Your flame gets smaller as you climb. Catch sparks to keep it bright.', 'Float around rooftops and branches, and pick up friends on the way.', 'Send your lantern to a friend, with your wish on it.'] },
  niangate: { title: 'Nian at the gate: a tower defense game about the Nian story', places: ['cn'], how: [
    'Tap a place beside the road and choose an animal to stand there.', 'Tap the road to lay firecrackers.', 'Bang the gong to push every Nian back.', 'Keep the dumplings safe for eight nights.'] },
  crackers: { title: 'Firecracker chain: a Chinese fireworks puzzle game', places: ['cn'], how: [
    'Put your spare fireworks in the gaps on the street.', 'Tap the one you want to light. Yellow rings show what it will set off.', 'Light it and watch the chain. When the whole street goes off, Nian runs away.', 'Use one match and no hints to get three stars.'] },
  niantowers: { title: 'Nian’s towers: a slingshot game with New Year firecrackers', places: ['cn'], how: [
    'Pull back from the slingshot, then let go.', 'Press the yellow button while the firecracker flies. Each animal has its own trick.', 'Knock down the towers and scare every Nian home. The fewer firecrackers you use, the more stars you get.'] },
  decorate: { title: 'Ready for New Year: a Chinese New Year decorating game', places: ['cn'], how: [
    'Sell at the New Year market. Tap what each customer wants.', 'Spend your coins on lanterns, paper cuttings and door poems, and put them up at home.', 'The other animals hope to see something special. Make them happy, and they come to your party.'] },
  raise: { title: 'Raise a zodiac animal: a gentle daily pet game', how: [
    'Choose a baby animal and give it a name.', 'Feed it, play with it and read to it a little each day.', 'It grows up in twelve days, and every night it makes a good luck charm for another game.'] },
  papercut: { title: 'Paper-cut windows: a block puzzle for Chinese New Year', places: ['cn'], how: [
    'Drag a red paper shape into the window, or tap the shape and then the window.', 'Fill a whole line, across or down. The paper comes off, and part of an animal’s picture shines through.', 'If nothing fits, use the scissors to cut a shape down to one small piece.', 'Light up every pane to finish the window.'] },
  quiz: { title: 'Zodiac quiz: ten questions about the animals and New Year', how: [
    'Choose a telling.', 'Answer ten questions, or study with flip cards first.', 'Each answer explains itself and links to the page it comes from.'] }
};
