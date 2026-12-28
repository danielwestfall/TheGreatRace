// The Jade Emperor's gate: every word the player reads (js/jadegate.js shows them). js/lang/ has the translations: sentences with a name or a number in them are patterns there.
const JADEWORDS = (() => {
  const nm = { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', get goat() { return YANG.name; }, monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig', cat: 'Cat' };
  const nth = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  // How each one crossed the river, in its own words (st) and in the Emperor's book (bk).
  const cross = {
    rat: ['I rode over on somebody\u2019s head.', 'Rat was too small to swim well, so it rode across the river on kind Ox.'],
    ox: ['I waded over with a passenger.', 'Strong Ox walked through the water, carrying Rat.'],
    tiger: ['I fought the current the whole way.', 'The river kept pushing Tiger downstream, but it swam on until it reached the shore.'],
    rabbit: ['I hopped on stones, then sat on a log.', 'Rabbit could not swim. It jumped from stone to stone, then held on to a floating log.'],
    dragon: ['I flew, but stopped to make it rain.', 'Dragon can fly, but it stopped on the way to bring rain to dry fields.'],
    snake: ['I hid around somebody\u2019s hoof.', 'Snake curled around Horse\u2019s hoof and came along in secret.'],
    horse: ['I galloped, until something popped out and scared me.', 'Horse galloped hard all the way, until Snake gave it a fright at the finish.'],
    goat: ['I helped push a raft.', 'Goat crossed on a raft with Monkey and Rooster, and helped push it to shore.'],
    monkey: ['I pulled weeds away from our raft.', 'Monkey crossed on a raft with Goat and Rooster, and cleared the weeds.'],
    rooster: ['I found a raft for three.', 'Rooster found a raft and shared it with Goat and Monkey.'],
    dog: ['I swam, then stayed in for a bath.', 'Dog is a fine swimmer, but the water was so lovely that it stopped for a bath.'],
    pig: ['I had a big lunch and a nap.', 'Pig got hungry, stopped to eat, and then fell asleep.']
  };
  // Excuses, from nearly believable to very silly.
  const excuses = {
    rat: ['Sorry I\u2019m late! I have very short legs.', 'I stopped to help an ant carry its shopping.', 'My tail got tied in a bow. It took ages to undo.', 'I was here all along. You just didn\u2019t look down.', 'A cheese rolled past. I had to follow it. It\u2019s the law.', 'I ran so fast that I arrived yesterday, so I went home again.'],
    ox: ['I walked. I always walk.', 'Someone small asked for a lift. Then someone smaller.', 'I waited politely for a puddle to go first.', 'I was thinking. It took from Tuesday until Friday.', 'A butterfly sat on my nose. I didn\u2019t want to wake it.', 'I pulled the whole hill along with me by mistake. I\u2019ve put it back.'],
    tiger: ['The river was stronger than it looked.', 'I had to stop and look brave for a while.', 'I counted my stripes. One was missing. Found it!', 'I roared, and the finish line ran away.', 'My shadow challenged me to a race. It cheated.', 'I had to give the moon its ball back.'],
    rabbit: ['My feet got cold.', 'I hopped so high that I missed a turning.', 'I was early, so I hid. Then I couldn\u2019t find me.', 'My left ear wanted to go one way and my right ear the other.', 'A carrot asked me the time, and we got talking.', 'I landed on a cloud. Very comfy. No stairs, though.'],
    dragon: ['I stopped to help some farmers.', 'I sneezed and had to put the fire out.', 'I\u2019m very long. My front got here ages before my back.', 'A bird built a nest on my head. We\u2019re waiting for the eggs.', 'I tied myself in a knot while waving hello.', 'I swallowed a rainbow. I\u2019ve had colourful hiccups ever since.'],
    snake: ['You try running with no legs.', 'I stopped to tie my shoes. Then I remembered.', 'I got a new skin on the way. Do you like it?', 'Someone thought I was a skipping rope.', 'I met a very handsome stick. We talked for hours.', 'I followed a snake all day. It was my own tail.'],
    horse: ['Something tickled my hoof.', 'I galloped the right way, but on the wrong road.', 'My hooves were on backwards.', 'I stopped for a haircut, and it was a long mane.', 'I was winning, but the wind asked me to slow down.', 'I raced a carousel horse. We went round and round.'],
    goat: ['Our raft had weeds in it.', 'I ate the map. It was a good map.', 'I ate the signpost too. Sorry, everyone.', 'I climbed a small rock. There was a bigger rock. You know how it is.', 'I had a staring contest with a statue. I nearly won.', 'I ate Tuesday. That\u2019s why it\u2019s already Wednesday.'],
    monkey: ['I took a short cut. It was a long one.', 'I was just holding this banana for a friend.', 'I swapped places with my reflection. I\u2019m the wet one.', 'I had to teach a fish to climb a tree.', 'I taught a coconut to juggle. It dropped me.', 'I pressed a button marked \u201cDo not press\u201d. Now it\u2019s Thursday.'],
    rooster: ['I had to wake everybody else up first.', 'My feathers needed combing. All of them.', 'I crowed too early, so the sun went back to bed.', 'An egg asked me who came first. We\u2019re still arguing.', 'I crossed the road. Please don\u2019t ask me why.', 'I tried to wake a mountain. It said five more minutes.'],
    dog: ['The water was lovely. I had a bath.', 'Somebody threw a stick. What was I supposed to do?', 'I found a smell. Then a better smell.', 'I buried the finish line, and forgot where.', 'I chased my tail, and it was in front the whole way.', 'I fetched the river. Where do you want it?'],
    pig: ['I stopped for a snack.', 'I stopped for another snack, to keep the first one company.', 'I lay down to check that the grass was soft. It was.', 'I dreamed that I had finished, so I stayed in bed.', 'My dumpling was too hot. I had to blow on it for a week.', 'I ate a cloud. It was mostly air, so I had seconds.']
  };
  // What a fibber says when it is caught.
  const caught = {
    rat: 'It wasn\u2019t a fib. It was a very small truth.', ox: 'I\u2019m sorry. I practised that fib all week.', tiger: 'I was first! In a different race. That nobody saw.', rabbit: 'My ears made me say it!', dragon: 'That wasn\u2019t me. That was my echo.', snake: 'Fine. I sssaid it. I\u2019m sssorry.', horse: 'I was only horsing around.', goat: 'I was going to tell the truth, but I ate it.', monkey: 'It was the banana\u2019s idea!', rooster: 'I got a bit cocky. Sorry!', dog: 'I\u2019m sorry! Do you still like me?', pig: 'I was still dreaming. In my dream, it was true.' };
  const pretend = ['All right, it\u2019s me, Cat. Can\u2019t a cat have a hobby?', 'Meow! I mean... no, I\u2019ve got nothing. It\u2019s me, Cat.', 'The whiskers gave me away, didn\u2019t they?', 'Nobody woke me up, so I came as somebody else.'];
  const races = ['The backwards race', 'The race to the noodle shop', 'The egg and spoon race', 'The race up the slippery hill', 'The pancake race', 'The wobbly bridge race', 'The three-legged race', 'The race around the lotus pond', 'The puddle-jumping race', 'The sleepy morning race', 'The hopping race', 'The race with buckets on'];
  const step = (S, i) => nth[i + S.from];
  const WORDS = {
    nm, nth, cross, excuses, caught, pretend, races,
    levels: ['First at the gate', 'A longer queue', 'Who\u2019s fibbing?', 'Burning incense', 'Seeing double', 'Friends who fib', 'The Great Race', 'Surprise'],
    modes: { help: ['Helping hand', 'Ticks show which clues fit'], own: ['On my own', 'No ticks until you open the gate'] },
    news: [null,
      ['Five in the queue', 'Everyone tells you something about the race, and it\u2019s all true. Use every clue to work out who finished where.', ['goat', 'dog', 'snake']],
      ['Somebody\u2019s fibbing!', 'One animal isn\u2019t telling the truth. Find the order where just one clue is wrong. Then press \u201cFib?\u201d next to it.', ['tiger', 'monkey']],
      ['Incense never fibs', 'A stick of incense burns down slowly, like a clock. Each picture shows how tall it was when that animal arrived. A taller stick means it got here earlier.', ['rooster', 'horse']],
      ['Seeing double', 'Two animals look just the same! One is Cat, dressed up. Read how each one crossed the river, then press \u201cLook in the book\u201d. Leave the pretender outside.', ['cat']],
      ['Friends who fib', 'Now two are fibbing, and they are friends. Friends stand together in the list. Stamp one of them, and you stamp both.', ['rat', 'dragon']],
      ['The Great Race', 'This is the big one. All twelve animals come to the gate, four at a time. One in each four is fibbing, and the incense will help you.', ['ox', 'rabbit', 'pig']]],
    surprise: S => S.twin ? 'Two of them look the same. One is Cat, dressed up!' : S.fib === 2 ? 'Two friends are fibbing.' : S.fib ? 'One of them is fibbing, but the incense isn\u2019t.' : 'Six in the queue, and they\u2019re all telling the truth.',
    clue(q, S) {
      if (q.story) return cross[q.story][0]; const n = S.ans.length, me = q.a === q.by, A = nm[q.a], B = nm[q.b], N = i => i === n - 1 ? 'last' + (S.n === 6 ? ' of us four' : '') : step(S, i);
      switch (q.t) {
        case 'at': return `I came ${N(q.n)}.`; case 'not': return `I didn\u2019t come ${N(q.n)}.`; case 'before': return me ? `I got here before ${B}.` : `${A} got here before ${B}.`; case 'after': return `I got here after ${B}.`;
        case 'next': return me ? `I came right behind ${B}.` : `${A} came right behind me.`; case 'gap': return `Just one animal came between me and ${B}.`; case 'end': return 'I was either first or last.'; } },
    // The same clue, told by the Emperor when it doesn't fit.
    broken: (q, S) => `${nm[q.by]} says: \u201c${WORDS.clue(q, S)}\u201d That doesn\u2019t fit yet.`,
    guide: ['Rat says it came first. Tap Rat, then tap step 1. You can also drag.', 'Ox came right behind Rat. Put Ox on step 2.', 'Tiger came last. Put Tiger on step 3.', 'Everyone\u2019s in place. Now open the gate!'],
    begin: S => S.twin ? 'Who came where? One of them has to stay outside.' : S.fib === 2 ? 'Two friends are fibbing. Which two?' : S.fib ? 'One of them is fibbing. Who came where?' : 'Who came where? Put them on the steps in order.',
    wait: 'There\u2019s still an empty step.', stamp: 'Someone\u2019s fibbing. Press \u201cFib?\u201d next to the clue that\u2019s wrong.',
    no: {
      many: (n, f) => f === 2 ? (n === 0 ? 'Every clue fits, but two friends are fibbing. Try another order.' : `With that order, ${n === 1 ? 'one clue is' : n + ' clues are'} wrong. It should be two, from two friends.`) : (n === 0 ? 'Every clue fits, but somebody is fibbing. Try another order.' : `With that order, ${n} clues are wrong. Only one should be.`),
      pair: 'Two clues are wrong, but those two aren\u2019t friends. Try another order.', stamp: 'The order is right! But the fib is somebody else\u2019s. Whose clue doesn\u2019t fit?', fake: k => `The order is right, but that isn\u2019t ${nm[k]}! Have another look in the book.`, inc: (a, b) => `Look at the incense. ${nm[a]}\u2019s stick is taller than ${nm[b]}\u2019s, so ${nm[a]} got here earlier.` },
    and: ks => ks.map(k => nm[k]).join(', ').replace(/, ([^,]*)$/, ' and $1'),
    hint: { cat: w => `The ${w} is Cat, dressed up! Leave that one out.`, fib: (w, n) => n > 1 ? `${w} are the friends who fib. Everyone else is telling the truth.` : `${w} is the one who fibs. Everyone else is telling the truth.`, step: (w, i) => `${w} came ${nth[i]}.`, done: 'Everything is right. Open the gate!', stuck: 'Stuck? Press the light bulb for a hint.', used: 'You had a hint. No hints and no mistakes earns three stars.' },
    end: ['', 'Sorted out at last!', 'Well checked!', 'What a gatekeeper!'], tries: t => t === 0 ? 'You got it right the first time.' : `You opened the gate too soon ${t === 1 ? 'once' : t === 2 ? 'twice' : t + ' times'}.`,
    cat: 'Good morning! Has the race started yet?', catWhy: 'Cat asked Rat to wake it up for the race, and Rat never did. That\u2019s why there is no Year of the Cat in China.',
    // Shown on the card after a queue, one each: a look-alike, plain ordering, incense, two friends.
    facts: [
      'In the story, the Jade Emperor rules over heaven. He held the Great Race to choose twelve animals, and gave each one a year, in the order they arrived.',
      'At New Year, many Chinese families paste pictures of two door gods on their front doors, one on each side, to keep trouble out. New pictures go up every year.',
      'People in China used incense to tell the time for hundreds of years. Some sticks had marks on them. Others dropped little weights onto a gong as they burned down.',
      'In Chinese tradition, the twelve animals make four groups of three who get on well: Rat, Dragon and Monkey; Ox, Snake and Rooster; Tiger, Horse and Dog; Rabbit, Goat and Pig.'],
    note: 'The gatekeeper, the fibs and the excuses are made up for this game, and so are all the races except the Great Race.',
    sources: [['The Great Race story (Topmarks)', 'https://www.topmarks.co.uk/chinesenewyear/ZodiacStory.aspx'], ['Door gods (Wikipedia)', 'https://en.wikipedia.org/wiki/Menshen'], ['Incense clocks (Wikipedia)', 'https://en.wikipedia.org/wiki/Incense_clock'], ['Zodiac friends (TravelChinaGuide)', 'https://www.travelchinaguide.com/intro/social_customs/zodiac/compatibility.htm']]
  };
  return WORDS;
})();
