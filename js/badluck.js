// Bad luck, be gone!: a short roguelike. Your animal chases bad luck out of five courtyards, opens red packets for powers and picks a good luck
// charm after each night. The rules are in js/badluck-sim.js. The game fills the screen in a <dialog>; the page holds the choices.
(() => {
  // Every word the player reads that belongs to a thing: animals, nights, packets and charms.
  // Goat, Sheep or Ram: whichever the site shows (js/yang.js). Some tellings only know the Goat.
  const yangOn = () => TELL.T.yang !== false, yang = () => yangOn() ? YANG.name : 'Goat';
  const WORDS = {
    animals: {
      tiger: { about: '<b>Strong and close.</b> Swipes at anything near. Press <b>Pounce</b> to leap into the thick of it.', auto: 'Tiger swipes by itself. Just walk up close!', tip: 'Tiger leaps on the biggest crowd and lands with a crash.', own: ['Mighty swipe', 'Your swipe reaches further and hits harder.'] },
      rabbit: { about: '<b>Quick on its feet.</b> Leaves moon medicine behind it. Press <b>Moonbeam</b> to send bad luck to sleep.', auto: 'Rabbit drops moon medicine as it runs. Let bad luck chase you into it!', tip: 'Everything near you falls asleep, and is twice as easy to chase away.', own: ['Stronger medicine', 'Your moon medicine bursts bigger and hits harder.'] },
      rooster: { about: '<b>Good from far away.</b> Throws feathers. Press <b>Crow</b> to call the sun and push bad luck back.', auto: 'Rooster throws feathers by itself. Keep your distance!', tip: 'The sun comes up for a moment and pushes all bad luck away.', own: ['More feathers', 'More feathers at a time, and they hit harder.'] },
      get goat() { const n = yang(); return { about: '<b>Stubborn and strong.</b> Butts bad luck so hard that it flies into the rest. Press <b>Charge</b> to call two friends.', auto: n + ' butts by itself. Knock one bad luck into another!', tip: 'Goat, Sheep and Ram charge side by side!', own: ['Harder head', 'Bad luck flies further and crashes harder.'] }; },
      monkey: { about: '<b>Full of tricks.</b> Throws peaches that bounce from one bad luck to the next. Press <b>Copycat</b> to fool them all.', auto: 'Monkey throws peaches by itself. They bounce, so let bad luck bunch up!', tip: 'Three copies of Monkey appear. Bad luck runs after them, and not after you!', own: ['Bouncier peaches', 'Your peaches hit harder and bounce more often.'] },
      dog: { about: '<b>Brave and loyal.</b> Barks so loudly that bad luck turns and runs. Press <b>Fetch</b> to race round for the coins.', auto: 'Dog barks by itself. Bad luck runs away from it!', tip: 'Dog races from coin to coin and knocks bad luck over. Nothing can touch it!', own: ['Louder bark', 'Your bark reaches further and hits harder.'] },
      pig: { about: '<b>Always hungry.</b> Bumps bad luck with its belly, and coins make the belly bigger. Press <b>Gobble</b> to breathe it all in.', auto: 'Pig bumps by itself. Pick up coins and its belly grows!', tip: 'Pig takes a huge breath, and bad luck flies into its mouth. Then comes the burp!', own: ['Bigger belly', 'Your belly bump reaches further and hits harder.'] },
      rat: { about: '<b>Small and clever.</b> Its little ones run out and nibble bad luck. Press <b>Ox ride</b> to call an old friend.', auto: 'The little rats nibble by themselves. Stay out of reach and let them work!', tip: 'Rat jumps on the Ox\u2019s back. Steer the Ox right through the bad luck!', own: ['More little rats', 'One more little rat, and they all bite harder.'] },
      ox: { about: '<b>Strong and steady.</b> Walks right into bad luck and tosses it with its horns. Press <b>Plough</b> to make a muddy trap.', auto: 'Walk right into bad luck, horns first! It can only hurt Ox from behind.', tip: 'Steer the Ox! Bad luck gets stuck in the mud behind it.', own: ['Longer horns', 'Your horns reach further and hit harder.'] },
      dragon: { about: '<b>Bringer of rain.</b> Throws a pearl that always flies back. Press <b>Storm</b> to call the rain.', auto: 'Dragon throws its pearl by itself. It hits again on the way back to you!', tip: 'Rain slows all bad luck down, and lightning chases it away!', own: ['Brighter pearl', 'Your pearl is bigger, flies further and hits harder.'] },
      snake: { about: '<b>Long and clever.</b> Its body hurts all bad luck that bumps into it. Circle round to squeeze! Press <b>Hide</b> to disappear.', auto: 'Bad luck gets hurt on your long body. Run a circle round it to squeeze!', tip: 'Bad luck can\u2019t find you now. Creep up close, and Snake springs out!', own: ['Longer body', 'Your body is longer, and it hits and squeezes harder.'] },
      horse: { about: '<b>Born to run.</b> Runs faster and faster, and gallops right over bad luck. Press <b>Herd</b> to call eight horses.', auto: 'Keep running the same way! At a gallop, nothing can hurt Horse.', tip: 'Eight horses gallop across the courtyard side by side!', own: ['Iron horseshoes', 'Your hooves hit harder and reach further.'] }
    },
    nights: [
      { foe: 'puff', title: 'Gloom puffs', text: 'They float after you. Don\u2019t let them touch you, and pick up the coins they drop.', why: 'Fill the luck bar with coins to open a red packet.' },
      { foe: 'bowl', title: 'Broken bowls', text: 'They break into three fast pieces, so be ready to step back.', why: 'Breaking a bowl at New Year is bad luck, so people say \u201csui sui ping an\u201d. It means \u201csafe and sound, year after year\u201d.' },
      { foe: 'broom', title: 'Sneaky brooms', text: 'They sweep up your coins! Chase one away and it gives them all back.', why: 'Sweeping on New Year\u2019s Day is said to sweep your good fortune out of the house.' },
      { foe: 'four', title: 'The unlucky fours', text: 'They march round you in a ring that gets smaller. Chase one away and the other three lose heart.', why: 'In Chinese, the word for four sounds like a very sad word, so many people avoid it.' },
      { foe: 'sui', title: 'Sui', text: 'He hides in the dark. Grab a shining red packet: the gold light dazzles him, and then you can chase him away!', why: 'In the story, Sui comes on New Year\u2019s Eve, until light shining off a coin hits him in the eye and he runs. That is why children are given coins in red packets.' }
    ],
    packs: {
      cracker: ['Firecrackers', ['Throws a firecracker at bad luck. Bang!', 'A bigger, louder bang.', 'Two at a time.', 'Two huge bangs at a time.']],
      lantern: ['Lanterns', ['Two lanterns circle round you and bump bad luck away.', 'Three lanterns.', 'Four lanterns.', 'Five lanterns.']],
      gong: ['Gong', ['A gong rings every few seconds and pushes bad luck back.', 'It rings further and harder.', 'It rings further and harder still.', 'The biggest gong in town.']],
      cake: ['New Year cake', 'Everything you do hits harder.'], drum: ['Drum beat', 'Everything you do happens faster.'], shoes: ['New shoes', 'You run faster.'],
      noodles: ['Long noodles', 'One more heart, and two hearts are filled.'], orange: ['Lucky oranges', 'Coins come to you from further away.']
    },
    charms: {
      fu: ['Upside-down fu', 'Every coin fills the luck bar half as much again.', 'Fu means good luck. \u201cUpside down\u201d sounds like \u201carrived\u201d, so it says: good luck is here!'],
      fish: ['Lucky fish', 'One heart now, and one extra heart after every night.', 'The word for fish sounds like \u201cmore than enough\u201d.'],
      bats: ['Red bats', 'Every fifth attack is a giant one.', 'The word for bat sounds like the word for good luck.'],
      knot: ['Red knot', 'If you run out of hearts, you get up again. It works once.', 'It is tied from one cord, with no beginning and no end.'],
      eight: ['Lucky eight', 'Every eighth bad luck you chase away bursts into eight sparks.', 'The word for eight sounds close to the word for getting rich.'],
      coins: ['Coins on a red string', 'When bad luck touches you, a golden ring pushes it all back.', 'In the story, light shining off a coin is what frightened Sui away.'],
      lion: ['Lion mask', 'Every bad luck you chase away gets your yellow button ready sooner.', 'Lions are guardians that keep a house safe.'],
      peach: ['Peach branch', 'Bad luck close to you slows right down.', 'Peach sounds like \u201crun away\u201d, and peach wood was used to keep evil out.']
    }
  };

  // All the pictures that are not the animals: bad luck, packets, charms, the five courtyards. Drawn once, then stamped.
  const ART = (() => {
    const INK = '#2a1410', TAU = Math.PI * 2;
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const C = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, E = (c, x, y, a, b, q = 0) => { c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); };
    const fs = (c, f, w = 3) => { if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
    const path = (c, d, f, w = 3, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = s; c.stroke(p); } };
    const eyes = (c, x, y, g, mad = 1, r = 4) => { for (const s of [-1, 1]) { C(c, x + s * g, y, r); c.fillStyle = '#fff'; c.fill(); C(c, x + s * g * .85, y + r * .25, r * .55); c.fillStyle = INK; c.fill(); if (mad) { c.beginPath(); c.moveTo(x + s * (g + r * 1.2), y - r * 1.9); c.lineTo(x + s * (g - r * 1.1), y - r * .9); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); } } };

    // Bad luck. Each is drawn round 0,0 in its own box.
    const FOE = {
      puff: [68, c => { c.fillStyle = '#6a5a9a'; const b = [[0, 4, 15], [-12, 6, 9], [12, 6, 9], [-8, -7, 10], [8, -8, 10]]; for (const [x, y, r] of b) { C(c, x, y, r + 2.5); c.fillStyle = INK; c.fill(); } for (const [x, y, r] of b) { C(c, x, y, r); c.fillStyle = '#6f5fa6'; c.fill(); } C(c, -7, -9, 5); c.fillStyle = '#9385c6'; c.fill(); path(c, 'M4 -17 q8 -9 2 -13 q-6 -1 -5 4', null, 3.4); eyes(c, 0, 0, 6.5); path(c, 'M-5 10 q5 -5 10 0', null, 2.6); }],
      bowl: [64, c => { path(c, 'M-22 -8 L22 -8 Q20 14 8 18 L-8 18 Q-20 14 -22 -8Z', '#f4f8ff'); path(c, 'M-20 0 Q-14 6 -8 0 T4 0 T16 0 L20 0', null, 2.6, '#2f62c0'); E(c, 0, -8, 22, 7); fs(c, '#c8d6ee'); path(c, 'M9 -14 L4 -6 L11 1 L5 9', null, 2.4); eyes(c, -1, 7, 6.5, 1, 3.8); path(c, 'M-7 18 L7 18 L8 23 L-8 23Z', '#dfe8f8'); }],
      shard: [36, c => { path(c, 'M-10 7 L-3 -11 L11 -2 L5 9Z', '#f4f8ff', 2.8); path(c, 'M-5 1 q5 3 11 -1', null, 2, '#2f62c0'); eyes(c, 0, 0, 3.6, 0, 2.6); }],
      broom: [84, c => { path(c, 'M-3 -36 L3 -36 L3 -4 L-3 -4Z', '#c08a4a'); path(c, 'M-11 -6 L11 -6 L18 28 L9 24 L4 30 L-2 25 L-8 30 L-11 24 L-18 27Z', '#e8bc5a'); path(c, 'M-10 -1 L11 -1 M-12 5 L13 5', null, 3, '#c8302a'); path(c, 'M-5 18 L-6 25 M5 18 L6 25', null, 2, '#a8742a'); eyes(c, 0, 12, 6, 1, 3.8); }],
      four: [60, c => { c.beginPath(); c.roundRect(-17, -21, 34, 42, 6); fs(c, '#4a5568', 3.2); c.beginPath(); c.roundRect(-13, -17, 26, 34, 4); fs(c, '#f1ead8', 0); c.fillStyle = INK; c.font = '700 25px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('4', 0, 9 - 1); eyes(c, 0, -10, 5.5, 1, 3.2); }],
      big: [140, c => { c.scale(2.05, 2.05); FOE.puff[1](c); path(c, 'M-13 -14 l-5 -9 l9 4Z M-3 -17 l1 -10 l6 8Z', '#e0a030', 2.4); }],
      sui: [170, c => { // horns, claws, scales and huge green eyes, as the story says
        path(c, 'M-26 -34 Q-46 -46 -42 -68 Q-28 -56 -12 -44Z', '#e6d9b8', 4); path(c, 'M26 -34 Q46 -46 42 -68 Q28 -56 12 -44Z', '#e6d9b8', 4); path(c, 'M-40 10 Q-62 16 -58 36 l6 -7 l3 10 l6 -9 l5 7 Q-34 28 -30 20Z', '#35506a', 4); path(c, 'M40 10 Q62 16 58 36 l-6 -7 l-3 10 l-6 -9 l-5 7 Q34 28 30 20Z', '#35506a', 4);
        path(c, 'M0 -48 C32 -48 46 -20 44 10 C42 38 22 48 0 48 C-22 48 -42 38 -44 10 C-46 -20 -32 -48 0 -48Z', '#3d5f7c', 4.4); c.save(); c.beginPath(); c.ellipse(0, 24, 27, 22, 0, 0, TAU); c.fillStyle = '#7fa3b4'; c.fill(); c.clip(); for (let y = 8; y < 46; y += 9) for (let x = -30; x < 32; x += 12) { c.beginPath(); c.arc(x + (y / 9 & 1) * 6, y, 6.4, 0, Math.PI); c.lineWidth = 1.8; c.strokeStyle = '#4d7488'; c.stroke(); } c.restore();
        for (const s of [-1, 1]) { C(c, s * 17, -12, 15); fs(c, '#5ee07a', 3.6); C(c, s * 15, -10, 6.5); c.fillStyle = INK; c.fill(); C(c, s * 15 + 2.5, -13, 2.4); c.fillStyle = '#fff'; c.fill(); } path(c, 'M-12 14 Q0 6 12 14 L8 19 L4 13 L0 18 L-4 13 L-8 19Z', '#fff', 2.6); }]
    };
    // Red packets and charms, in a 64 x 64 box with 0,0 in the middle.
    const ICON = {
      tiger: c => { for (const x of [-13, 0, 13]) path(c, `M${x - 5} -22 Q${x + 7} 0 ${x - 3} 24 Q${x - 13} 0 ${x - 5} -22Z`, '#ff9a2e', 3); },
      rabbit: c => { C(c, 0, 0, 21); fs(c, '#fff3b8'); C(c, -7, -5, 5); fs(c, '#f0d880', 0); C(c, 8, 6, 6.5); fs(c, '#f0d880', 0); path(c, 'M-4 12 l0 -9 q-5 -10 0 -13 q3 4 3 9 q1 -5 5 -8 q3 6 -1 12 l0 9Z', '#fff', 2.4); },
      goat: c => { path(c, 'M-20 20 C-27 -8 -12 -26 7 -24 C25 -22 29 2 15 12 C5 18 -7 11 -3 1 C0 -5 8 -4 8 2 C15 -1 13 -12 4 -12 C-9 -12 -15 4 -4 24 Z', '#e8bd74', 3); path(c, 'M-22 -1 l9 3 M-15 -15 l7 6 M1 -24 l1 9 M17 -17 l-5 7 M23 -2 l-9 -1', null, 2.4, '#a06a2c'); },
      monkey: c => { path(c, 'M0 24 C-26 16 -28 -12 -10 -17 C-4 -18 0 -15 1 -11 C5 -18 16 -18 21 -8 C27 6 14 21 0 24Z', '#ffab8a', 3); path(c, 'M1 -11 C-4 0 -4 10 0 20', null, 2.4, '#d8604a'); path(c, 'M1 -12 C2 -24 14 -28 23 -23 C20 -14 10 -10 1 -12Z', '#5fae4a', 2.6); },
      dog: c => { c.save(); c.rotate(-.5); path(c, 'M-15 -6 C-20 -18 -34 -10 -27 -1 C-34 8 -20 16 -15 6 L15 6 C20 16 34 8 27 -1 C34 -10 20 -18 15 -6Z', '#fff6e0', 3); c.restore(); },
      pig: c => { c.translate(0, 5); c.scale(1.08, 1.3); path(c, 'M-26 8 C-26 -10 -14 -20 0 -20 C14 -20 26 -10 26 8 C22 17 -22 17 -26 8Z', '#fbe6b4', 3); path(c, 'M-22 1 q3 -5 6 -1 q2 -8 7 -4 q3 -7 9 -3 q6 -4 9 3 q5 -4 7 4 q3 -4 6 1', null, 2.4, '#b98a3e'); path(c, 'M-14 10 Q0 14 14 10', null, 2.2, '#d9b46a'); },
      rat: c => { for (const s of [-1, 1]) { C(c, s * 15, -12, 11); fs(c, '#9aa3b5'); C(c, s * 15, -12, 5.5); fs(c, '#f5b6bd', 0); } path(c, 'M-18 0 C-18 -16 18 -16 18 0 C18 12 7 22 0 22 C-7 22 -18 12 -18 0Z', '#b4bccb', 3); for (const s of [-1, 1]) { C(c, s * 7, 1, 3); fs(c, INK, 0); } path(c, 'M-9 13 l-15 -2 M-9 16 l-14 4 M9 13 l15 -2 M9 16 l14 4', null, 1.8); C(c, 0, 14, 4); fs(c, '#f08a98', 2); },
      ox: c => { path(c, 'M-15 4 C-30 2 -31 -14 -22 -25 C-21 -13 -14 -10 0 -9 C14 -10 21 -13 22 -25 C31 -14 30 2 15 4Z', '#fff0cf', 3); path(c, 'M-15 -6 C-15 -14 15 -14 15 -6 C16 8 10 23 0 23 C-10 23 -16 8 -15 -6Z', '#9a6440', 3); for (const s of [-1, 1]) { C(c, s * 7, 1, 2.8); fs(c, INK, 0); } E(c, 0, 15, 9, 6.5); fs(c, '#eec39c', 2.4); for (const s of [-1, 1]) { C(c, s * 3.6, 14.5, 1.5); fs(c, INK, 0); } },
      dragon: c => { path(c, 'M-4 -25 Q8 -31 7 -21 Q18 -28 17 -15 Q28 -13 22 -3 Q29 7 19 11 Q18 24 6 20 Q-4 29 -10 20 Q-23 21 -20 9 Q-29 1 -21 -7 Q-23 -20 -10 -17 Q-10 -25 -4 -25Z', '#ff8a2a', 3); C(c, 0, 1, 14); fs(c, '#f4f8ff', 2.8); path(c, 'M-8 5 a9 9 0 0 0 13 4', null, 2.4, '#a9c4ee'); C(c, -5, -4, 3.6); fs(c, '#fff', 0); },
      snake: c => { for (const [w, s] of [[13, INK], [7.5, '#6cc04a']]) path(c, 'M-19 17 C-4 27 22 22 18 9 C14 -2 -16 6 -15 -7 C-14 -17 -2 -17 6 -15', null, w, s); E(c, 11, -15, 12, 9.5); fs(c, '#6cc04a', 3); C(c, 12, -18, 2.6); fs(c, INK, 0); path(c, 'M22 -13 l7 1 M29 -12 l4 -3 M29 -12 l3 4', null, 2.2, '#e0262e'); },
      horse: c => { path(c, 'M-14 24 C-29 8 -26 -23 0 -24 C26 -23 29 8 14 24 L6 21 C15 6 14 -11 0 -12 C-14 -11 -15 6 -6 21Z', '#c9d2dd', 3); for (const s of [-1, 1]) for (const [x, y] of [[17.5, 7], [17, -6], [9, -16]]) { C(c, s * x, y, 1.9); fs(c, INK, 0); } },
      rooster: c => { path(c, 'M-18 22 Q-24 -10 16 -24 Q24 8 -10 16 Z', '#2f8f6a', 3); path(c, 'M-20 26 Q-6 4 13 -18', null, 3); path(c, 'M-6 8 l12 -1 M0 -1 l11 -3', null, 2.2, '#bfe8c8'); },
      cracker: c => { path(c, 'M0 -26 L0 22', null, 3); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { c.save(); c.translate(s * 9, -13 + i * 15); c.rotate(-s * .45); c.beginPath(); c.roundRect(-5.5, -9, 11, 18, 3); fs(c, '#e0262e', 2.6); c.fillStyle = '#ffd23a'; c.fillRect(-4.2, -6.5, 8.4, 3.4); c.restore(); } c.strokeStyle = '#ff9a1a'; c.lineWidth = 3; for (let a = 0; a < 5; a++) { c.beginPath(); c.moveTo(Math.cos(a * 1.25) * 4, -26 + Math.sin(a * 1.25) * 4); c.lineTo(Math.cos(a * 1.25) * 9, -26 + Math.sin(a * 1.25) * 9); c.stroke(); } },
      lantern: c => { path(c, 'M0 -28 L0 -19 M0 17 L0 29', null, 3); E(c, 0, -1, 21, 17); fs(c, '#e8323a'); path(c, 'M-9 -16 Q-15 -1 -9 14 M9 -16 Q15 -1 9 14', null, 2.2, '#a0101c'); E(c, 0, -1, 7, 15); c.fillStyle = 'rgba(255,214,90,.75)'; c.fill(); c.beginPath(); c.roundRect(-9, -21, 18, 6, 2); fs(c, '#ffc93a', 2.6); c.beginPath(); c.roundRect(-9, 13, 18, 6, 2); fs(c, '#ffc93a', 2.6); },
      gong: c => { path(c, 'M-24 26 L-24 -22 L24 -22 L24 26', null, 6); path(c, 'M-24 26 L-24 -22 L24 -22 L24 26', null, 3, '#c8302a'); C(c, 0, 3, 18); fs(c, '#e8a92a'); C(c, 0, 3, 10); fs(c, '#ffd968', 2.4); path(c, 'M-9 -22 L-8 -12 M9 -22 L8 -12', null, 2.6); },
      cake: c => { path(c, 'M-22 0 L-22 12 Q0 28 22 12 L22 0Z', '#c98a3c'); E(c, 0, 0, 22, 11); fs(c, '#f0bd6a'); path(c, 'M-15 -8 L-15 2 Q0 12 15 2 L15 -8Z', '#c98a3c'); E(c, 0, -8, 15, 8); fs(c, '#f7d08a'); C(c, 0, -10, 4); fs(c, '#d8262e', 2.2); },
      drum: c => { path(c, 'M-22 -9 Q-27 6 -20 17 Q0 28 20 17 Q27 6 22 -9Z', '#d8262e'); E(c, 0, -9, 22, 10); fs(c, '#fff0d0'); for (const x of [-16, 0, 16]) { C(c, x, 9 - Math.abs(x) * .15, 2.6); c.fillStyle = '#ffd23a'; c.fill(); } path(c, 'M-20 -28 L-4 -11 M20 -28 L6 -12', null, 4); },
      shoes: c => { for (const [x, y] of [[-3, -9], [3, 9]]) path(c, `M${x - 21} ${y - 6} Q${x - 14} ${y - 13} ${x - 6} ${y - 3} Q${x + 6} ${y + 1} ${x + 18} ${y} Q${x + 22} ${y + 9} ${x + 12} ${y + 9} L${x - 19} ${y + 9}Z`, '#d8262e'); path(c, 'M8 -10 l5 2 M13 8 l6 2', null, 3, '#ffd23a'); },
      noodles: c => { path(c, 'M-20 2 q0 -20 6 -18 q6 2 3 16 q-1 -22 7 -20 q6 2 3 20 q2 -20 9 -17 q6 3 2 19', '#ffe6a0', 3); path(c, 'M12 -28 L4 2 M20 -26 L9 2', null, 3.4); path(c, 'M-25 0 L25 0 Q22 22 9 25 L-9 25 Q-22 22 -25 0Z', '#d8262e'); path(c, 'M-17 9 q5 5 9 0 t9 0 t9 0 t7 0', null, 2.4, '#ffd23a'); },
      orange: c => { C(c, -9, 6, 15); fs(c, '#ff9420'); C(c, 10, 9, 13); fs(c, '#ffa63a'); path(c, 'M-9 -9 Q-7 -22 6 -23 Q6 -10 -9 -9Z', '#3fa04e', 2.6); C(c, -14, 1, 3.4); c.fillStyle = '#ffd08a'; c.fill(); },
      heart: c => path(c, 'M0 20 C-30 0 -20 -22 -8 -18 Q-2 -16 0 -9 Q2 -16 8 -18 C20 -22 30 0 0 20Z', '#ef3b4c'),
      // charms
      fu: c => { c.save(); c.rotate(Math.PI / 4); c.beginPath(); c.roundRect(-19, -19, 38, 38, 3); fs(c, '#d8262e'); c.lineWidth = 1.8; c.strokeStyle = '#ffd23a'; c.strokeRect(-15, -15, 30, 30); c.restore(); c.save(); c.rotate(Math.PI); c.scale(1, 1); path(c, 'M-8 -12 l3 3 M-13 -6 L-4 -6 L-12 4 M-8 -1 L-8 12 M-7 1 l4 4 M1 -11 L12 -11 M3 -7 L11 -7 L11 -2 L3 -2Z M1 2 L13 2 L13 12 L1 12Z M7 2 L7 12 M1 7 L13 7', null, 2.3, '#ffd84a'); c.restore(); },
      fish: c => { path(c, 'M12 0 L27 -13 Q23 0 27 13Z', '#ff8a2a'); path(c, 'M-25 1 Q-8 -20 15 0 Q-8 20 -25 1Z', '#ff5a36'); path(c, 'M-4 -10 Q3 0 -4 10 M4 -7 Q10 0 4 7', null, 2.2, '#ffd23a'); C(c, -15, -2, 3); fs(c, '#fff', 1.8); path(c, 'M-6 -11 Q2 -24 10 -8Z', '#ff8a2a', 2.6); },
      bats: c => { for (const [x, y, k] of [[0, 2, 1], [-17, -15, .5], [17, -15, .5], [-17, 18, .5], [17, 18, .5]]) { c.save(); c.translate(x, y); c.scale(k, k); path(c, 'M0 -7 L-4 -13 L-6 -5 Q-16 -14 -25 -4 Q-18 -4 -17 3 Q-11 0 -7 6 L0 14 L7 6 Q11 0 17 3 Q18 -4 25 -4 Q16 -14 6 -5 L4 -13Z', '#d8262e', 3 / k * .8); c.restore(); } },
      knot: c => { c.lineCap = 'round'; for (const [w, s] of [[8, INK], [4, '#e8323a']]) { path(c, 'M0 -28 L0 -19 M0 -19 L16 -3 L0 13 L-16 -3Z M-8 -11 L8 5 M8 -11 L-8 5 M-16 -3 q-9 -8 -1 -11 q6 -1 6 6 M16 -3 q9 -8 1 -11 q-6 -1 -6 6 M-4 13 L-6 28 M4 13 L6 28', null, w, s); } },
      eight: c => { C(c, 0, 0, 24); fs(c, '#d8262e'); C(c, 0, -8, 7); c.lineWidth = 5.6; c.strokeStyle = '#ffd84a'; c.stroke(); C(c, 0, 8.4, 9); c.stroke(); },
      coins: c => { for (const [w, s] of [[7, INK], [3.4, '#e8323a']]) path(c, 'M-24 -16 Q0 -30 24 -16 Q22 18 0 24 Q-22 18 -24 -16', null, w, s); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .3; coin(c, Math.cos(a) * 20, Math.sin(a) * 19, .62); } },
      lion: c => { C(c, 0, 1, 23); fs(c, '#ffc93a'); C(c, 0, 3, 17); fs(c, '#e8323a', 2.4); path(c, 'M0 -14 L-5 -26 L5 -26Z', '#fff', 2.4); eyes(c, 0, -2, 8.5, 0, 6); path(c, 'M-11 10 Q0 6 11 10 Q8 19 0 19 Q-8 19 -11 10Z', '#fff', 2.6); path(c, 'M-10 12.5 L10 12.5', null, 2); },
      peach: c => { path(c, 'M-22 24 Q-4 8 4 -8 Q10 -18 22 -24', null, 7); path(c, 'M-22 24 Q-4 8 4 -8 Q10 -18 22 -24', null, 3.6, '#a86a3a'); for (const [x, y] of [[-9, 4], [12, -4], [5, -20]]) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; C(c, x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, 4.6); fs(c, '#ffb3c8', 1.8); } C(c, x, y, 2.8); fs(c, '#ffd23a', 0); } }
    };
    function coin(c, x, y, k = 1) { c.save(); c.translate(x, y); c.scale(k, k); C(c, 0, 0, 10); fs(c, '#ffc93a', 2.8); C(c, 0, 0, 6.8); c.lineWidth = 1.6; c.strokeStyle = '#c98a10'; c.stroke(); c.beginPath(); c.rect(-3, -3, 6, 6); fs(c, '#7a4a10', 0); c.restore(); }
    function packet(c, k = 1) { c.save(); c.scale(k, k); c.beginPath(); c.roundRect(-15, -21, 30, 42, 4); fs(c, '#e0262e'); path(c, 'M-15 -17 Q0 0 15 -17', '#c01620', 2.4); C(c, 0, -5, 6.5); fs(c, '#ffd23a', 2.2); path(c, 'M-8 11 L8 11', null, 2.4, '#ffd23a'); c.restore(); }

    const cache = {}, D = 2; // stamps are drawn at double size, so they stay sharp on phones
    function stamp(key, size, fn) { if (cache[key]) return cache[key]; const s = canvas(size * D, size * D), c = s.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.scale(D, D); c.translate(size / 2, size / 2); fn(c); s.box = size; return cache[key] = s; }
    function foe(kind, look) { // look: '' | 'hit' (white) | 'sleep' (blue) | 'dark' (Sui hiding)
      return stamp('foe-' + kind + look, FOE[kind][0], c => { FOE[kind][1](c); c.setTransform(1, 0, 0, 1, 0, 0); if (look) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = look === 'hit' ? 'rgba(255,255,255,.8)' : look === 'sleep' ? 'rgba(120,170,255,.55)' : 'rgba(22,12,44,.93)'; c.fillRect(0, 0, 999, 999); if (look === 'dark') { c.globalCompositeOperation = 'source-over'; c.scale(D, D); c.translate(85, 85); for (const s of [-1, 1]) { C(c, s * 17, -12, 14); c.fillStyle = '#5ee07a'; c.fill(); C(c, s * 15, -10, 6); c.fillStyle = INK; c.fill(); } } } });
    }
    const icon = k => stamp('i-' + k, 64, c => ICON[k](c)), url = {}, src = k => url[k] = url[k] || icon(k).toDataURL();
    const foeSrc = k => url['f' + k] = url['f' + k] || foe(k, '').toDataURL(), redSrc = () => url.red = url.red || pk().toDataURL();
    const co = () => stamp('coin', 26, c => coin(c, 0, 0)), pk = () => stamp('packet', 52, c => packet(c));
    const glow = (key, r, col) => stamp('glow-' + key, r * 2, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); });

    // ---- the five places, seen from above
    const PLACE = [
      { a: '#5d7fa3', b: '#6a8cb0', line: '#4c6b8d', wall: '#b8343a', top: '#3a4a66' }, // the lane
      { a: '#b06f4c', b: '#bd7c57', line: '#935636', wall: '#e4d3b4', top: '#5a4436' }, // the kitchen yard
      { a: '#b9cfe6', b: '#c8dbee', line: '#a3bbd6', wall: '#8a5a48', top: '#eef6ff' }, // the garden in snow
      { a: '#7a6a94', b: '#8676a2', line: '#665682', wall: '#a83248', top: '#403456' }, // the lantern street
      { a: '#8f6a5e', b: '#9b766a', line: '#77544a', wall: '#a01e2c', top: '#e0a030' } // the great gate
    ];
    let ground = null, gn = -1; const drop = () => { ground = null; gn = -1; }; // about 9 MB, given back when the game is closed
    function place(n) {
      if (gn === n) return ground; gn = n; const W = BADLUCK.W, H = BADLUCK.H, K = 1.4, P = PLACE[n], s = ground = ground || canvas(W * K, H * K), c = s.getContext('2d'); c.setTransform(K, 0, 0, K, 0, 0); c.lineJoin = c.lineCap = 'round'; c.fillStyle = P.a; c.fillRect(0, 0, W, H);
      let q = 77 + n * 13; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
      if (n === 1) { c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 4); for (let x = -20; x < 20; x++) for (let y = -20; y < 20; y++) { c.fillStyle = (x + y) & 1 ? P.b : P.a; c.fillRect(x * 58, y * 58, 58, 58); c.strokeStyle = P.line; c.lineWidth = 2; c.strokeRect(x * 58, y * 58, 58, 58); } c.restore(); }
      else if (n === 2) { for (let i = 0; i < 46; i++) { E(c, R() * W, R() * H, 40 + R() * 90, 16 + R() * 30); c.fillStyle = i & 1 ? P.b : '#aec6e0'; c.fill(); } for (let i = 0; i < 17; i++) { const x = 90 + i * 64, y = H / 2 + Math.sin(i * .7) * 120; E(c, x, y + 4, 27, 18); c.fillStyle = '#7f98b6'; c.fill(); E(c, x, y, 27, 18); c.fillStyle = '#94a9c2'; c.fill(); E(c, x - 5, y - 5, 16, 8); c.fillStyle = '#e9f3ff'; c.fill(); } E(c, 900, 230, 130, 72); c.fillStyle = '#8fb4d8'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#e4f0fc'; c.stroke(); path(c, 'M830 220 l60 18 M900 250 l50 -20', null, 3, '#b8d4ee'); }
      else { const w = n === 3 ? 44 : 84, h = n === 3 ? 30 : 54; for (let y = 0, r = 0; y < H; y += h, r++) for (let x = -w; x < W; x += w) { c.beginPath(); c.roundRect(x + (r & 1) * w / 2 + 2, y + 2, w - 4, h - 4, n === 3 ? 12 : 5); c.fillStyle = R() < .4 ? P.b : P.a; c.fill(); c.lineWidth = 2; c.strokeStyle = P.line; c.stroke(); } }
      if (n === 4) { C(c, W / 2, H / 2, 300); c.fillStyle = '#b3303a'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#e2ae4a'; c.stroke(); C(c, W / 2, H / 2, 268); c.lineWidth = 3; c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.translate(W / 2, H / 2); c.rotate(i * TAU / 12); path(c, 'M-34 -214 q0 -20 18 -20 q16 0 16 14 q0 -14 16 -14 q18 0 18 20 q-10 -9 -18 0 q-8 -9 -16 0 q-8 -9 -16 0 q-10 -9 -18 0Z', '#d9813f', 0); c.restore(); } C(c, W / 2, H / 2, 120); c.lineWidth = 4; c.stroke(); }
      // firecracker paper, or snow, on the floor
      for (let i = 0; i < (n === 2 ? 40 : 90); i++) { c.save(); c.translate(R() * W, 90 + R() * (H - 150)); c.rotate(R() * 6); c.fillStyle = n === 2 ? '#fff' : ['#d8404a', '#e87a4a', '#e8b84a'][i % 3]; c.globalAlpha = .55; c.fillRect(-4, -2, 8, 4); c.restore(); }
      // walls: a tiled one at the back, low ones at the sides
      c.fillStyle = 'rgba(20,10,30,.28)'; c.fillRect(0, 44, W, 14); c.fillRect(0, 0, 40, H); c.fillRect(W - 40, 0, 40, H); c.fillStyle = P.wall; c.fillRect(0, 0, W, 46); c.fillRect(0, 0, 30, H); c.fillRect(W - 30, 0, 30, H); c.fillRect(0, H - 34, W, 34); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(30, 46, W - 60, H - 80);
      c.fillStyle = P.top; c.fillRect(0, 0, W, 18); for (let x = 0; x < W; x += 24) { c.beginPath(); c.arc(x + 12, 18, 12, 0, Math.PI); fs(c, P.top, 2.6); }
      for (let x = 90, i = 0; x < W; x += 146, i++) { c.save(); c.translate(x, 60); c.drawImage(glow('floor', 90, 'rgba(255,200,90,.42)'), -90, -70, 180, 180); c.scale(.8, .8); ICON[i % 3 === 2 && n !== 2 ? 'cracker' : 'lantern'](c); c.restore(); }
      for (const [x, y] of [[62, 130], [W - 62, 130], [62, H - 74], [W - 62, H - 74], [62, H / 2], [W - 62, H / 2]]) tub(c, x, y, n);
      return s;
    }
    function tub(c, x, y, n) { // a kumquat tree in a pot, or plum blossom in the snow
      E(c, x, y + 22, 25, 9); c.fillStyle = 'rgba(20,10,30,.3)'; c.fill(); path(c, `M${x - 17} ${y + 2} L${x + 17} ${y + 2} L${x + 12} ${y + 24} L${x - 12} ${y + 24}Z`, '#3f6fc0'); C(c, x, y - 20, 25); fs(c, n === 2 ? '#f6dfe8' : '#3f8f4e'); for (let i = 0; i < 9; i++) { C(c, x + Math.cos(i * 2.4) * (6 + i * 1.8), y - 20 + Math.sin(i * 2.4) * (6 + i * 1.7), 4.2); fs(c, n === 2 ? '#e8507a' : '#ff9a2a', 1.6); }
    }
    return { INK, TAU, D, canvas, foe, icon, src, foeSrc, redSrc, coin: co, packet: pk, glow, place, drop };
  })();

  const M = MINI, data = M.store, TAU = Math.PI * 2, calm = () => A11Y.calm(), NAME = k => k === 'goat' ? yang() : BADLUCK.ANIMALS[k].name, MODE = { easy: 'Easy', normal: 'Normal', hard: 'Hard' }, MODES = Object.keys(MODE);
  // What is kept (js/keep.js knows the names): how far you got on each level (6 = won), c_ charms you have had, s_ help you have seen.
  const rec = () => data.badluck || {}, mark = (k, v = 1) => { const d = data.badluck = data.badluck || {}; if (!(d[k] >= v)) { d[k] = v; M.keep(); } };
  let pick = 'tiger', mode = 'easy';
  const TWELVE = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig']; // in the order they came in

  function badluck(root) {
  if (BADLUCK.ANIMALS[M.as]) pick = M.as;
  const stop = new AbortController(), listen = (t, e, f) => t.addEventListener(e, f, { signal: stop.signal });
  root.innerHTML = '<div class="bk-m"><canvas class="bk-stage" width="720" height="360" aria-hidden="true"></canvas><div class="bk-panel"><div class="bk-pick bk-animals" role="radiogroup" aria-label="Your animal"></div><p class="bk-about"></p>' +
    '<div class="bk-pick bk-modes" role="radiogroup" aria-label="How hard"></div><button class="btn bk-play" type="button" data-start>Play</button><p class="bk-best"></p></div>' +
    '<details class="bk-charms"><summary></summary><ul></ul></details></div>' +
    '<dialog class="bk" aria-label="Bad luck, be gone!"><canvas class="bk-c" tabindex="-1" role="img" aria-label="The courtyard, seen from above"></canvas>' +
    '<div class="bk-hud"><div class="bk-top"><div class="bk-hearts" role="img"></div><div class="bk-when"><b class="bk-night"></b><span class="bk-sky" aria-hidden="true"><i class="bk-sun"></i></span></div><button class="bk-pause" type="button" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button></div><div class="bk-luck" role="img"><i></i><span></span></div><div class="bk-have" aria-hidden="true"></div></div>' +
    '<div class="bk-toast" role="status" hidden></div><button class="bk-special" type="button"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="bk-ring" cx="50" cy="50" r="44" pathLength="100"/></svg><img alt="" class="bk-sp-i"><b class="bk-sp-n"></b></button>' +
    '<div class="bk-tip" role="alert" hidden><b class="bk-tip-t"></b><p class="bk-tip-p"></p></div><div class="bk-veil" hidden><div class="bk-card" role="dialog" aria-labelledby="bk-card-t" tabindex="-1"></div></div></dialog>';
  const R = s => root.querySelector(s), D = R('.bk'), $ = s => D.querySelector(s), cv = $('.bk-c'), c = cv.getContext('2d', { alpha: false });
  let S = null, playing = false, paused = false, frozen = false, now = 0, bank = 0;

  // ---- the size of things
  let W = 0, H = 0, Z = 1, dpr = 1, vig = null;
  function size() { if (!D.open) return; W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; Z = Math.max(.72, Math.min(1.9, Math.sqrt(W * H) / 640)); vig = null; }
  listen(window, 'resize', size);

  // ---- thumb and keys
  const keys = {}, stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 }; let walked = 0;
  cv.addEventListener('pointerdown', e => { if (!playing || stick.id !== null || e.button) return; stick.id = e.pointerId; stick.x0 = stick.x = e.clientX; stick.y0 = stick.y = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (q) {} e.preventDefault(); });
  listen(window, 'pointermove', e => { if (e.pointerId !== stick.id) return; stick.x = e.clientX; stick.y = e.clientY; const dx = stick.x - stick.x0, dy = stick.y - stick.y0, d = Math.hypot(dx, dy); if (d > 54) { stick.x0 += dx * (1 - 54 / d); stick.y0 += dy * (1 - 54 / d); } });
  const lift = e => { if (!e || e.pointerId === stick.id) stick.id = null; }; listen(window, 'pointerup', lift); listen(window, 'pointercancel', lift);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const MOVE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  listen(window, 'keydown', e => {
    if (!D.open || A11Y.quiet(e) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog.win')) return; const f = document.activeElement;
    if (!$('.bk-veil').hidden) { // a card is open: 1, 2, 3 or the arrows choose, Tab stays on the card
      const o = [...D.querySelectorAll('.bk-opt:not([disabled])')], n = '123'.indexOf(e.key), all = [...D.querySelectorAll('.bk-card button:not([disabled])')];
      if (n >= 0 && e.key.length === 1 && o[n]) return o[n].click();
      if (/^Arrow/.test(e.key) && o.length) { const on = /Right|Down/.test(e.key), i = o.indexOf(f); o[i < 0 ? (on ? 0 : o.length - 1) : (i + (on ? 1 : -1) + o.length) % o.length].focus(); e.preventDefault(); }
      if (e.key === 'Tab') { const i = all.indexOf(f), l = all.length - 1; if (l < 0) e.preventDefault(); else if (e.shiftKey ? i <= 0 : i === l) { all[e.shiftKey ? l : 0].focus(); e.preventDefault(); } }
      if (e.key === 'Escape') { e.preventDefault(); if (esc) esc(); } return;
    }
    if (e.key === 'Escape') e.preventDefault(); if (!playing) return; if (MOVE[e.code]) { keys[MOVE[e.code]] = 1; e.preventDefault(); }
    if ((e.code === 'Space' || e.code === 'KeyE') && !e.repeat && f !== $('.bk-pause')) { press(); e.preventDefault(); }
    if ((e.key === 'Escape' || e.code === 'KeyP') && !frozen) pause();
  });
  listen(window, 'keyup', e => { if (MOVE[e.code]) keys[MOVE[e.code]] = 0; });
  function letGo() { stick.id = null; for (const k in keys) keys[k] = 0; }
  listen(window, 'blur', letGo);
  function input() { let x = (keys.r || 0) - (keys.l || 0), y = (keys.d || 0) - (keys.u || 0); if (stick.id !== null) { const dx = stick.x - stick.x0, dy = stick.y - stick.y0, d = Math.hypot(dx, dy); if (d > 7) { const k = Math.min(1, d / 34) / d; x = dx * k; y = dy * k; } } return { x, y }; }
  $('.bk-special').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(); }); $('.bk-special').addEventListener('click', e => { if (e.detail === 0) press(); });
  function press() { if (!playing || paused || S.state !== 'play') return; if (frozen) { if (S.p.rest > 0) return; frozen = false; $('.bk-tip').hidden = true; $('.bk-special').classList.remove('glow'); mark('s_' + S.animal); } if (!BADLUCK.special() && S.p.rest > 0) AUDIO.fx('beep'); }

  // ---- little bits that fly about
  let fx = [], shake = 0, sun = 0, warm = 0;
  const bit = (x, y, n, cols, v = 130, life = .6, r = 4) => { if (calm()) n = Math.ceil(n / 3); if (fx.length > 260) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .8); fx.push({ k: 'bit', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 30, t: 0, life: life * (.7 + Math.random() * .6), r: r * (.6 + Math.random() * .8), col: cols[i % cols.length] }); } };
  const ring = (x, y, r, col, life = .35, w = 7) => fx.push({ k: 'ring', x, y, r, col, t: 0, life, w }), say = (x, y, text, col = '#fff') => fx.push({ k: 'say', x, y, text, col, t: 0, life: 1 });
  const GOLD = ['#ffd84a', '#fff3b0', '#ff9a2a'], RED = ['#e0262e', '#ffcc3a', '#ff7a3a']; const last = {}; const snd = (k, gap = .07) => { if (now - (last[k] || -9) > gap) { last[k] = now; AUDIO.fx(k); } };
  const LOOK = { slam: ['#ffb03a', RED, 12], cracker: ['#ff6a2a', RED, 12], gong: ['#ffd84a', [], 0], gold: ['#ffe27a', GOLD, 22], drop: ['#cfe4ff', ['#fff', '#cfe4ff', '#fff3b8'], 7], pop: ['#ffe27a', [], 0], burp: ['#ffc6d0', ['#ffc6d0', '#fff', '#ffe27a'], 26], boo: ['#c9f59a', ['#6cc04a', '#fff', '#ffe27a'], 24], bolt: ['#ffe98a', ['#fff', '#cfe4ff'], 5], bigdrop: ['#fff3b8', ['#fff', '#fff3b8'], 16] };
  const EV = {
    hit() {},
    away(e) { bit(e.x, e.y, e.kind === 'big' || e.kind === 'sui' ? 34 : 9, ['#8f80c4', '#cbbff0', '#ffd84a'], e.kind === 'big' ? 230 : 140); snd('jump', .09); if (e.kind === 'bowl' && !S.sui1) { S.sui1 = 1; toast('Crash! \u201cSui sui ping an\u201d: safe and sound, year after year!', 3); } if (e.kind === 'broom' && e.bag) say(e.x, e.y - 24, 'Coins back!', '#ffe27a'); },
    burst({ x, y, r, look }) { const L = LOOK[look]; ring(x, y, r, L[0], look === 'gong' ? .5 : .32); if (L[2]) bit(x, y, L[2], L[1], r * 2.4); if (look === 'slam') { jolt(9); snd('bump'); snd('rumble', .3); } if (look === 'cracker') { snd('bump', .1); fx.push({ k: 'boom', x, y, r, t: 0, life: .22 }); } if (look === 'gong') snd('power', .5); if (look === 'gold') snd('cheer'); if (look === 'boo') { say(x, y - 56, 'Boo!', '#c9f59a'); jolt(8); snd('bump'); snd('cheer'); } if (look === 'burp') { say(x, y - 64, 'BURP!', '#ffc6d0'); jolt(8); snd('bump'); snd('rumble', .3); } },
    peach() { snd('beep', .14); }, copycat() { for (const m of S.copies) { ring(m.x, m.y, 44, '#ffe27a', .4, 7); bit(m.x, m.y, 8, GOLD, 110); } snd('power'); snd('cheer'); }, pop(m) { ring(m.x, m.y, 74, '#ffe27a', .3, 8); bit(m.x, m.y, 10, ['#fff', '#ffe27a', '#c98a4a'], 130); snd('jump', .1); },
    belly({ reach, big }) { ring(S.p.x, S.p.y, reach, big ? '#ffd84a' : '#ffc6d0', .24, 9); snd('jump', .12); }, gobble() { say(S.p.x, S.p.y - 64, 'Yum!', '#ffe27a'); snd('wind', .4); snd('cheer'); }, gulp(e) { bit(e.x, e.y, 4, ['#8f80c4', '#cbbff0'], 70, .3); snd('beep', .06); },
    nibble({ x, y, big }) { bit(x, y, big ? 9 : 2, big ? GOLD : ['#fff', '#cbbff0'], 90, .3, 3); snd('beep', .16); }, ride() { say(S.p.x, S.p.y - 84, 'Giddy up!', '#ffe27a'); snd('sprint'); snd('cheer'); snd('rumble', .3); jolt(5); }, trample(e) { fx.push({ k: 'boom', x: e.x, y: e.y, r: 34, t: 0, life: .2 }); snd('bump', .09); }, hop() { snd('jump'); },
    toss({ x, y, big }) { fx.push({ k: 'boom', x, y, r: big ? 50 : 26, t: 0, life: .18 }); snd('bump', .1); }, plough() { say(S.p.x, S.p.y - 70, 'Moo!', '#ffe27a'); snd('sprint'); snd('rumble', .3); jolt(4); },
    pearl() { snd('beep', .14); }, ping(e) { bit(e.x, e.y, 3, ['#fff', '#cfe4ff', '#ffb03a'], 110, .3); }, storm() { say(S.p.x, S.p.y - 74, 'Let it rain!', '#cfe4ff'); snd('wind', .4); snd('rumble', .3); snd('cheer'); }, bolt(e) { fx.push({ k: 'bolt', x: e.x, y: e.y, q: e.id, t: 0, life: .34 }); snd('bump', .16); },
    bite({ x, y, big }) { bit(x, y, big ? 10 : 4, big ? GOLD : ['#fff', '#cbbff0'], 110, .3); snd('beep', .14); }, rub(m) { bit(m.x, m.y, 2, ['#b6e88a', '#fff'], 80, .3, 3); snd('beep', .2); }, squeeze(ring) { fx.push({ k: 'squeeze', ring, t: 0, life: .5 }); say(S.p.x, S.p.y - 50, 'Squeeze!', '#c9f59a'); snd('power', .3); },
    hide() { ring(S.p.x, S.p.y, 60, '#c9f59a', .4, 8); bit(S.p.x, S.p.y, 14, ['#6cc04a', '#b6e88a', '#fff'], 150); say(S.p.x, S.p.y - 54, 'Shh!', '#c9f59a'); snd('wind', .4); },
    kick({ reach, big }) { ring(S.p.x, S.p.y, reach, big ? '#ffd84a' : '#fff', .22, 7); snd('jump', .12); }, herd() { say(S.p.x, S.p.y - 74, 'Here they come!', '#ffe27a'); snd('sprint'); snd('cheer'); snd('rumble', .3); jolt(9); },
    bark(d) { fx.push({ k: 'bark', x: S.p.x, y: S.p.y - 8, ...d, t: 0, life: .3 }); snd('bump', .12); }, fetch() { say(S.p.x, S.p.y - 60, 'Woof woof!', '#ffe27a'); snd('sprint'); snd('cheer'); },
    butt({ a, reach, big }) { const x = S.p.x + Math.cos(a) * (big ? 0 : 44), y = S.p.y + Math.sin(a) * (big ? 0 : 44); ring(x, y, big ? reach + 30 : 34, '#fff', .22, 7); snd('jump', .1); }, crash(e) { fx.push({ k: 'boom', x: e.x, y: e.y, r: 34, t: 0, life: .2 }); snd('bump', .09); }, charge() { snd('sprint'); snd('cheer'); snd('rumble', .3); jolt(6); },
    swipe(d) { fx.push({ k: 'swipe', ...d, t: 0, life: .2 }); snd('beep', .12); }, drop() {}, feather() { snd('beep', .12); },
    leap() { snd('sprint'); }, moon({ r }) { ring(S.p.x, S.p.y, r, '#cfe4ff', .7, 12); bit(S.p.x, S.p.y, 24, ['#fff', '#cfe4ff', '#fff3b8'], 260, 1); snd('card'); }, crow() { sun = 1; ring(S.p.x, S.p.y, 430, '#ffcf4a', .6, 18); snd('power'); snd('cheer'); jolt(5); say(S.p.x, S.p.y - 74, 'COCK-A-DOODLE-DOO!', '#ffe27a'); },
    ouch(e) { jolt(8); bit(S.p.x, S.p.y - 10, 12, ['#ef3b4c', '#ff9aa4'], 170); snd('rumble'); say(S.p.x, S.p.y - 60, S.hearts === 1 ? 'Last heart!' : 'Ouch!', '#ffb0b8'); },
    knot() { toast('The red knot saved you! Up you get.', 2.6); snd('cheer'); }, again() { if (knot) knot.use(); toast('Your lucky red knot saved you! Up you get.', 2.6); snd('cheer'); }, coin() { snd('coin', .05); }, red() { snd('card'); bit(S.p.x, S.p.y, 20, GOLD, 220); },
    swept(e) { say(e.x, e.y - 40, 'Swish!', '#ffd0a0'); snd('wind', .4); }, fours() { toast('Here come the fours! Chase one away to break the ring.', 2.6); snd('gong', 1); }, broken(e) { say(e.x, e.y - 30, 'The ring is broken!', '#ffe27a'); },
    big() { toast('A big gloom! It is guarding a red packet.', 2.6); snd('rumble'); }, eight(e) { if (now - (last.say8 || -9) > 5) { last.say8 = now; say(e.x, e.y - 30, 'Lucky eight!', '#ffe27a'); } bit(e.x, e.y, 8, GOLD, 160); snd('cheer', .3); }, boss() { snd('rumble'); },
    lamps() { toast(S.dazed ? 'Another red packet!' : 'Quick! Grab a shining red packet to dazzle Sui!', 2.6); snd('cue', .5); }, dazzle(b) { S.dazed = 1; warm = 1; ring(S.p.x, S.p.y, 360, '#ffe27a', .6, 20); toast('Sui can\u2019t see! Chase him now!', 2.2); snd('go'); }, hides() { toast('Sui hides in the dark again. Find another red packet!', 2.4); }, ready() { snd('cue', .5); },
    dawn() { warm = 1; toast('The sun is coming up! You made it through the night.', 2.4); snd('finish'); }, choose(ch) { setTimeout(() => choice(ch), ch.kind === 'charm' ? 0 : 120); }, night() {}, lost() { setTimeout(() => end(false), 900); }, won() { warm = 1; jolt(10); snd('finish'); setTimeout(() => end(true), 1700); }
  };
  BADLUCK.on((k, d) => EV[k] && EV[k](d)); const jolt = n => { if (!calm()) shake = Math.max(shake, n); };

  let toastT = 0; function toast(t, s = 2) { const e = $('.bk-toast'); e.textContent = t; e.hidden = false; toastT = s; }

  // ---- cards
  let esc = null, cardN = 0;
  function card(html, cls = '', out = null, wait = 450) { letGo(); const d = $('.bk-card'); d.className = 'bk-card' + (cls ? ' bk-' + cls : ''); d.innerHTML = html; d.scrollTop = 0; $('.bk-veil').hidden = false; esc = null; $('.bk-toast').hidden = true; const b = d.querySelectorAll('button'); b.forEach(x => x.disabled = true); const id = ++cardN; setTimeout(() => { if (id !== cardN) return; b.forEach(x => x.disabled = false); esc = out; }, wait); d.focus({ preventScroll: true }); /* a last tap in the game must not press a button here */ return d; }
  const shut = () => { cardN++; $('.bk-veil').hidden = true; esc = null; $('.bk-c').focus({ preventScroll: true }); };
  const on = (s, f) => { const e = $('.bk-card ' + s); if (e) e.onclick = f; };
  function intro() {
    const n = S.night, N = WORDS.nights[n]; hud(); music(); if (n === 4) S.p.y = BADLUCK.H / 2 + 170;
    card('<div class="bk-intro"><img class="bk-pic" alt="" src="' + ART.foeSrc(N.foe) + '"><p style="margin:0"><b>' + (n === 4 ? 'New Year\u2019s Eve' : 'Night ' + (n + 1) + ' of 5') + '</b></p><h2>' + N.title + '</h2><p>' + N.text + '</p><p class="bk-why">' + N.why + '</p><div class="row"><button class="btn" data-go>Let\u2019s go!</button></div></div>'); const go = () => { shut(); BADLUCK.begin(); AUDIO.fx('go'); if (!n && !rec().s_walk) toast(M.TOUCH() ? 'Put your thumb anywhere and slide to walk.' : 'Walk with the arrow keys, or hold the mouse and slide.', 99); }; on('[data-go]', go); setTimeout(() => { if (S && S.state === 'intro') { const b = $('.bk-card [data-go]'); if (b) b.focus({ preventScroll: true }); } }, 480);
  }
  function choice(ch) {
    if (!playing || S.choice !== ch) return; const P = ch.kind === 'packet', first = P && S.opened === 1;
    const opts = ch.list.map(k => { if (!P) { const [n, t, w] = WORDS.charms[k]; return '<button class="bk-opt bk-charm"><span class="bk-im"><img alt="" src="' + ART.src(k) + '"></span><b>' + n + '</b><span><span>' + t + '</span><i>' + w + '</i></span></button>'; } const l = S.packs[k] || 0, [n, t] = k === 'own' ? WORDS.animals[S.animal].own : WORDS.packs[k]; return '<button class="bk-opt"><span class="bk-im"><img alt="" src="' + ART.src(k === 'own' ? S.animal : k) + '"></span><b><span>' + n + '</span><span class="bk-pips" role="img" aria-label="' + (l ? 'you have ' + l + ' of 4' : 'New!') + '">' + (l ? '\u25cf'.repeat(l) + '\u25cb'.repeat(4 - l) : 'New!') + '</span></b><span>' + (Array.isArray(t) ? t[l] : t) + '</span></button>'; }).join('');
    AUDIO.fx('card'); const d = card('<h2 id="bk-card-t">' + (P ? (first ? 'Your first red packet!' : 'You opened a red packet!') : 'Pick a good luck charm') + '</h2><p>' + (P ? (first ? 'Your luck bar is full. Pick one power to keep.' : 'Pick one.') : 'You made it through the night, and got a heart back. A charm lasts until the end.') + '</p><div class="bk-opts">' + opts + '</div>', 'wide');
    d.querySelectorAll('.bk-opt').forEach((b, i) => b.onclick = () => { if (S.choice !== ch) return; const k = ch.list[i]; if (!P) { mark('c_' + k); } shut(); BADLUCK.choose(i); AUDIO.fx('coin'); hud(true); if (S.state === 'intro') intro(); });
  }
  function pause() {
    if (!playing || paused || !$('.bk-veil').hidden || ['lost', 'won', 'choose'].includes(S.state)) return; paused = true; /* choose: a card is on its way, and the game waits for that already */ AUDIO.stop(); const back = () => { shut(); paused = false; music(); };
    const it = [...S.charms.map(k => [k, WORDS.charms[k][0], WORDS.charms[k][1]]), ...Object.keys(S.packs).map(k => [k === 'own' ? S.animal : k, (k === 'own' ? WORDS.animals[S.animal].own[0] : WORDS.packs[k][0]) + ' \u00d7' + S.packs[k], ''])];
    card('<h2 id="bk-card-t">Paused</h2>' + (it.length ? '<div class="bk-book"><ul>' + it.map(([k, n, t]) => '<li><img alt="" src="' + ART.src(k) + '"><span><b>' + n + '</b>' + (t ? '<br><span>' + t + '</span>' : '') + '</span></li>').join('') + '</ul></div>' : '<p>You have no powers yet. Pick up coins to open red packets.</p>') + '<div class="row"><button class="btn" data-b>Carry on</button><button class="btn ghost" data-s>' + (AUDIO.muted ? 'Sound on' : 'Sound off') + '</button><button class="btn ghost" data-q>Stop this run</button></div>', '', back, 200);
    on('[data-b]', back); on('[data-q]', leave); on('[data-s]', () => { const m = document.getElementById('mute'); if (m) m.click(); else AUDIO.setMuted(!AUDIO.muted); $('.bk-card [data-s]').textContent = AUDIO.muted ? 'Sound on' : 'Sound off'; });
  }
  $('.bk-pause').onclick = pause; listen(document, 'visibilitychange', () => { if (document.hidden) { if (playing && $('.bk-veil').hidden && !frozen) pause(); else AUDIO.stop(); } else if (playing && !paused) music(); });
  function end(won) {
    if (!playing) return; playing = false; S.over = true; const n = won ? 6 : S.night + 1; mark(S.mode, n); AUDIO.stop(); $('.bk-toast').hidden = true; AUDIO.fx(won ? 'cheer' : 'bump');
    const where = S.night === 4 ? 'You got as far as New Year\u2019s Eve.' : 'You got as far as night ' + (S.night + 1) + ' of 5.', got = 'You chased away ' + S.away + ' and opened ' + S.opened + ' red packets.';
    M.winner({ title: won ? NAME(S.animal) + ' won!' : 'Good try!', happy: won, animal: S.animal, look: 'Pick another animal', after: 200, again: () => run(), back: () => { leave(); return '.bk-play'; },
      text: won ? 'Sui has run away, and there is nothing but good luck left. Happy New Year! ' + got : where + ' ' + got + ' Every run brings different red packets, so try again!' });
  }
  let knot = null; // the charm brought from Raise a zodiac animal
  function run(seed) {
    S = BADLUCK.start(pick, mode, seed); knot = LUCK.bring('knot'); S.again = knot ? knot.times : 0; S.gentle = A11Y.get('gentle'); if (!D.open) { D.showModal(); const cap = document.getElementById('captions'); if (cap) D.append(cap); } size(); playing = true; paused = frozen = false; fx = []; shake = sun = warm = walked = bank = 0; letGo(); $('.bk-tip').hidden = true; $('.bk-special').classList.remove('glow');
    $('.bk-sp-n').textContent = S.A.special; $('.bk-sp-i').src = ART.src(pick); $('.bk-special').setAttribute('aria-label', S.A.special); ASSETS.warmSprites(pick === 'goat' ? YANG.FORMS : pick === 'rat' ? ['rat', 'ox'] : [pick]); hud(true); AUDIO.init(); cam.x = S.p.x; cam.y = S.p.y; intro();
  }
  // Back to the page. The big picture of the courtyard is given back too.
  function leave() { playing = paused = frozen = false; letGo(); cardN++; esc = null; $('.bk-veil').hidden = $('.bk-toast').hidden = $('.bk-tip').hidden = true; AUDIO.stop(); const cap = document.getElementById('captions'); if (cap && D.contains(cap)) document.body.append(cap); if (D.open) D.close(); ART.drop(); cv.width = cv.height = 1; menu(); const p = R('.bk-play'); if (p) p.focus({ preventScroll: true }); }
  const music = () => AUDIO.play(['terraces', 'bamboo', 'ice', 'city', 'palace'][S ? S.night : 0]);
  R('.bk-play').onclick = () => run(); D.addEventListener('cancel', e => e.preventDefault()); D.addEventListener('close', () => { if (playing) leave(); });

  let hk = '';
  function hud(force) {
    const p = S.p, k = S.hearts + '/' + S.max; if (force || k !== hk) { hk = k; $('.bk-hearts').innerHTML = Array.from({ length: S.max }, (_, i) => '<img alt="" src="' + ART.src('heart') + '"' + (i < S.hearts ? '' : ' class="bk-off"') + '>').join(''); $('.bk-hearts').setAttribute('aria-label', S.hearts + ' of ' + S.max + ' hearts'); }
    if (force) $('.bk-have').innerHTML = S.charms.map(k => '<span class="bk-ch"><img alt="" src="' + ART.src(k) + '"></span>').join('') + Object.keys(S.packs).map(k => '<span><img alt="" src="' + ART.src(k === 'own' ? S.animal : k) + '"><em>' + S.packs[k] + '</em></span>').join('');
    const b = S.boss, n = BADLUCK.need(S.opened); $('.bk-night').textContent = b || S.night === 4 ? 'New Year\u2019s Eve' : 'Night ' + (S.night + 1) + ' of 5'; $('.bk-sun').style.width = Math.min(100, S.night === 4 ? 100 : S.nt / BADLUCK.LEN[S.night] * 100) + '%'; $('.bk-sky').style.visibility = S.night === 4 ? 'hidden' : '';
    $('.bk-luck i').style.width = Math.min(100, b ? b.hp / b.of * 100 : S.luck / n * 100) + '%'; $('.bk-luck i').style.background = b ? (b.daze > 0 ? '#ff8a2a' : '#5a7f9c') : ''; const t = b ? (b.daze > 0 ? 'Sui is dazzled!' : 'Sui is hiding') : 'Luck'; if ($('.bk-luck span').textContent !== t) { $('.bk-luck span').textContent = t; $('.bk-luck').setAttribute('aria-label', t); }
    $('.bk-ring').style.strokeDasharray = (100 - Math.max(0, p.rest) / S.A.rest * 100) + ' 100'; $('.bk-special').classList.toggle('ready', p.rest <= 0);
  }

  // ---- painting
  const cam = { x: 600, y: 450 };
  const st = (s, x, y, k = 1, ky = k, q = 0) => { const b = s.box; if (q || k < 0) { c.save(); c.translate(x, y); if (q) c.rotate(q); c.scale(k, ky); c.drawImage(s, -b / 2, -b / 2, b, b); c.restore(); } else c.drawImage(s, x - b / 2 * k, y - b / 2 * ky, b * k, b * ky); };
  const shade = (x, y, r) => { c.beginPath(); c.ellipse(x, y, r, r * .36, 0, 0, TAU); c.fillStyle = 'rgba(20,8,40,.3)'; c.fill(); };
  function foe(e) {
    const w = calm() ? 0 : Math.sin(now * 6 + e.ph), g = e.grow > 0 ? e.grow : 0;
    if (g > 0) { const k = 1 - Math.min(1, g / .8); c.beginPath(); c.ellipse(e.x, e.y + e.r * .7, e.r * (1.2 + k * .3), e.r * .5, 0, 0, TAU); c.fillStyle = 'rgba(38,18,66,.75)'; c.fill(); if (k > .35) { c.save(); c.beginPath(); c.rect(e.x - 90, e.y - 180, 180, 180 + e.r * .8); c.clip(); st(ART.foe(e.kind, ''), e.x, e.y + (1 - k) * e.r * 2.2, 1); c.restore(); } return; }
    const fl = e.kind === 'puff' || e.kind === 'big' ? w * 3 - 4 : 0; shade(e.x, e.y + e.r * .95, e.r * .95); let q = e.kind === 'broom' ? w * .22 : e.kind === 'shard' ? w * .3 : e.kind === 'four' ? w * .07 : 0; if (e.held > 0 && !calm()) q = now * 9 + e.ph; if (e.fly && !calm()) q = now * 14 * (Math.cos(e.fly.a) < 0 ? -1 : 1); let look = e.flash > 0 ? 'hit' : e.sleep > 0 ? 'sleep' : '', x = e.x, y = e.y + fl;
    if (e.kind === 'sui') { const dz = e.daze > 0; if (!dz) { st(ART.glow('dark', 110, 'rgba(18,8,44,.85)'), x, y, 1); look = 'dark'; } else { look = e.flash > 0 ? 'hit' : ''; q = w * .12; } if (e.lunge && e.lunge.t < .95) { const l = e.lunge; if (!calm()) x += Math.sin(now * 60) * 3; c.save(); c.translate(e.x, e.y); c.rotate(l.a); c.globalAlpha = .55; c.fillStyle = '#ff5a4a'; for (let i = 0; i < 5; i++) { const o = 60 + i * 46; c.beginPath(); c.moveTo(o, -16); c.lineTo(o + 24, 0); c.lineTo(o, 16); c.lineTo(o + 8, 0); c.fill(); } c.restore(); } if (!dz) q = 0; }
    st(ART.foe(e.kind, look), x, y, (e.dir === -1 && e.kind !== 'four' ? -1 : 1) * (1 + w * .03), 1 - w * .03, q);
    if (S.p.hide && e.kind !== 'sui') { c.font = '700 20px Fredoka, sans-serif'; c.fillStyle = '#c9f59a'; c.strokeStyle = ART.INK; c.lineWidth = 4; c.strokeText('?', e.x, e.y - e.r - 6); c.fillText('?', e.x, e.y - e.r - 6); }
    if (e.sleep > 0) { c.font = '700 17px Fredoka, sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = ART.INK; c.lineWidth = 4; const z = 'z'.repeat(1 + (now * 2 + e.ph | 0) % 3); c.strokeText(z, e.x + 10, e.y - e.r - 6); c.fillText(z, e.x + 10, e.y - e.r - 6); }
    if (e.kind === 'sui' && e.daze > 0) for (let i = 0; i < 5; i++) { const a = now * 3 + i * TAU / 5; star(e.x + Math.cos(a) * 46, e.y - 62 + Math.sin(a) * 12, 7); }
    if (e.kind === 'big' && e.hp < e.of) { c.fillStyle = ART.INK; c.fillRect(e.x - 28, e.y - 56, 56, 9); c.fillStyle = '#ff7a5a'; c.fillRect(e.x - 26, e.y - 54, 52 * e.hp / e.of, 5); }
    if (e.bag) for (let i = 0; i < Math.min(5, e.bag); i++) st(ART.coin(), e.x - 14 + i * 7, e.y - 44, .55);
  }
  function star(x, y, r, col = '#ffe27a') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i & 1 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = ART.INK; c.stroke(); }
  function snake(p) { // the long body, tail first, and then the head
    const T = S.trail, hid = p.hide, a = hid ? .32 : p.safe > 0 && S.touched && (now * 9 | 0) % 2 && !calm() ? .55 : 1; c.globalAlpha = a; c.lineCap = c.lineJoin = 'round';
    if (T.length > 1) for (const [w, col, dy] of [[24, 'rgba(20,8,40,.3)', 9], [21, ART.INK, 0], [15, '#6cc04a', 0], [5, '#f4e58c', 3]]) for (let i = T.length - 1; i > 0; i--) { const k = Math.min(1, (T.length - i) / 9); c.beginPath(); c.moveTo(T[i].x, T[i].y + dy); c.lineTo(T[i - 1].x, T[i - 1].y + dy); c.lineWidth = Math.max(1, col === ART.INK ? (w - 6) * (.35 + .65 * k) + 6 : w * (.35 + .65 * k)); c.strokeStyle = col; c.stroke(); }
    const q = p.toss > 0 ? Math.sin(p.toss / .16 * Math.PI) * 20 : 0, l = T[0] || p; if (!p.moving && T.length > 1) for (const [w, col] of [[21, ART.INK], [15, '#6cc04a']]) { c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(p.x, p.y - 8); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    c.save(); c.translate(p.x + (q && Math.cos(p.ang2) * q), p.y - 10 + (q && Math.sin(p.ang2) * q)); c.scale(p.dir, 1); c.strokeStyle = c.fillStyle = ART.INK; c.lineWidth = 3.4;
    if (calm() || now * 1.4 % 1 < .3) { c.beginPath(); c.moveTo(20, 5); c.lineTo(31, 6); c.moveTo(31, 6); c.lineTo(36, 2); c.moveTo(31, 6); c.lineTo(35, 10); c.strokeStyle = '#e0262e'; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = ART.INK; c.lineWidth = 3.4; }
    c.beginPath(); c.ellipse(2, 0, 21, 17, 0, 0, TAU); c.fillStyle = '#6cc04a'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(12, 6, 10, 7, 0, 0, TAU); c.fillStyle = '#f4e58c'; c.fill(); c.beginPath(); c.arc(3, 7, 3.6, 0, TAU); c.fillStyle = 'rgba(255,130,120,.75)'; c.fill(); c.beginPath(); c.arc(9, -5, 4.2, 0, TAU); c.fillStyle = ART.INK; c.fill(); c.beginPath(); c.arc(10.4, -6.4, 1.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.ellipse(-5, -9, 6, 3.4, -.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.restore(); c.globalAlpha = 1;
  }
  function hero(p) {
    if (S.animal === 'snake') return snake(p);
    if (S.gallop > .55 && !calm()) { c.lineCap = 'round'; const ux = Math.cos(p.ang), uy = Math.sin(p.ang); for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 11, d = 34 + (now * 400 + i * 37) % 50; c.globalAlpha = .7 * (1 - (d - 34) / 50); c.beginPath(); c.moveTo(p.x - ux * d - uy * o, p.y - uy * d + ux * o); c.lineTo(p.x - ux * (d + 26) - uy * o, p.y - uy * (d + 26) + ux * o); c.lineWidth = 4; c.strokeStyle = i % 2 ? '#ffe27a' : '#fff'; c.stroke(); } c.globalAlpha = 1; if (Math.random() < .4) bit(p.x - ux * 20, p.y + 16, 1, ['#fff3d6'], 60, .4, 5); }
    if (S.gallop > .55) st(ART.glow('gallop', 74, 'rgba(255,200,70,.6)'), p.x, p.y, 1);
    if (p.charge) { // the two friends, one on each side: 羊 is all three
      const l = p.charge, a = l.a, k = Math.min(1, l.t * 7), me = yangOn() ? YANG.form : 'goat', two = YANG.FORMS.filter(f => f !== me); c.globalAlpha = Math.min(k, (.8 - l.t) * 8 + .1);
      two.forEach((form, i) => { const s = (i ? 1 : -1) * 66, x = p.x - Math.sin(a) * s - Math.cos(a) * 22, y = p.y + Math.cos(a) * s - Math.sin(a) * 22; shade(x, y + 17, 24); c.save(); c.translate(x, y + 17); c.scale(.86, .86); PLUSH.draw(c, 'goat', 0, 0, now, { form, run: true, flip: p.dir < 0, key: 'badluck' + i }); c.restore(); if (!calm() && Math.random() < .4) bit(x, y + 14, 1, ['#fff3d6'], 50, .4, 5); }); c.globalAlpha = 1;
    }
    if (p.gobble && !calm()) for (let i = 0; i < 14; i++) { const t = (now * 1.5 + i / 14 * 3) % 1, a = i * 2.4 + t * 1.6, q = 300 * (1 - t) + 24; c.globalAlpha = Math.min(t * 3, .75); c.beginPath(); c.arc(p.x, p.y, q, a, a + .28); c.lineWidth = 2 + t * 5; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
    if (p.ride) { // the Rat sits on the Ox's back
      const hop = calm() ? 0 : Math.abs(Math.sin(now * 11)) * 5; shade(p.x, p.y + 20, 44); c.save(); c.translate(p.x, p.y + 20 - hop); c.scale(1.45, 1.45); PLUSH.draw(c, 'ox', 0, 0, now, { run: true, flip: p.dir < 0, key: 'badluck-ox' }); c.restore();
      c.save(); c.translate(p.x - p.dir * 6, p.y - 46 - hop * 1.4); c.scale(1.1, 1.1); PLUSH.draw(c, 'rat', 0, 0, calm() ? 0 : now, { flip: p.dir < 0, key: 'badluck' }); c.restore(); if (!calm() && Math.random() < .5) bit(p.x - p.dir * 34, p.y + 18, 1, ['#fff3d6'], 50, .4, 6); return;
    }
    const fat = S.animal === 'pig' ? 1 + S.full * .04 + (p.bump > 0 ? Math.sin(p.bump / .2 * Math.PI) * .22 : 0) + (p.gobble ? .1 + p.gobble.n * .03 : 0) : S.animal === 'rat' ? 1.28 : S.animal === 'dragon' ? 1.35 : 1;
    const y = p.y + 17, up = p.leap ? Math.sin(Math.min(1, p.leap.t) * Math.PI) * 90 : 0; shade(p.x, y, 26 * fat - up * .1);
    c.globalAlpha = p.safe > 0 && !p.leap && S.touched && (now * 9 | 0) % 2 && !calm() ? .55 : 1; c.save(); const nod = p.butt > 0 ? Math.sin(p.butt / .18 * Math.PI) * 16 : p.toss > 0 ? Math.sin(p.toss / .16 * Math.PI) * 12 : 0; if (p.toss > 0) p.buttAng = p.ang; c.translate(p.x + (nod && Math.cos(p.buttAng) * nod), y - up + (nod && Math.sin(p.buttAng) * nod)); c.scale(.9 * fat, .9 * (1 + (fat - 1) * .7)); PLUSH.draw(c, S.animal, 0, 0, calm() && !p.moving ? 0 : now, { run: !!p.charge || !!p.fetch || !!p.plough || (p.moving && !p.leap), air: !!p.leap, vy: p.leap && p.leap.t > .5 ? 200 : 0, flip: p.dir < 0, key: 'badluck' }); c.restore(); c.globalAlpha = 1;
  }
  function paint(dt) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const p = S.p, vw = W / Z, vh = H / Z, k = 1 - Math.pow(.0009, dt); cam.x += (p.x - cam.x) * k; cam.y += (p.y - cam.y) * k; const cl = (v, s, m) => s >= m ? m / 2 : Math.max(s / 2, Math.min(m - s / 2, v)), padT = Math.min(120, vh * .13), sx = shake ? (Math.random() - .5) * shake : 0, sy = shake ? (Math.random() - .5) * shake : 0; cam.x = cl(cam.x, vw, BADLUCK.W); const cy = Math.max(vh / 2 - padT, Math.min(BADLUCK.H - vh / 2 + 60, cam.y));
    c.fillStyle = '#241a3a'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2 + sx, H / 2 + sy); c.scale(Z, Z); c.translate(-cam.x, -cy); c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center';
    c.drawImage(ART.place(S.night), 0, 0, BADLUCK.W, BADLUCK.H);
    st(ART.glow('me', 170, 'rgba(255,226,150,.30)'), p.x, p.y, 1);
    for (const m of S.mud) { const a = Math.min(1, (6 - m.t) * 1.5); c.globalAlpha = a; c.beginPath(); c.ellipse(m.x, m.y, 27, 18, 0, 0, TAU); c.fillStyle = '#6b4224'; c.fill(); c.globalAlpha = 1; } // the furrow, and the green shoots that come up in it
    for (const [i, m] of S.mud.entries()) { const a = Math.min(1, (6 - m.t) * 1.5), g = calm() ? 1 : Math.min(1, Math.max(0, m.t - .4) * 1.6); c.globalAlpha = a; c.strokeStyle = '#4a2b14'; c.lineWidth = 3; c.beginPath(); c.moveTo(m.x - 15, m.y - 5); c.lineTo(m.x + 13, m.y - 5); c.moveTo(m.x - 12, m.y + 6); c.lineTo(m.x + 16, m.y + 6); c.stroke(); if (i % 2 && g > 0) { c.strokeStyle = '#7fd05a'; c.lineWidth = 4; c.beginPath(); c.moveTo(m.x, m.y + 3); c.lineTo(m.x, m.y - 7 * g); c.moveTo(m.x, m.y - 3 * g); c.quadraticCurveTo(m.x - 7 * g, m.y - 6 * g, m.x - 8 * g, m.y - 13 * g); c.moveTo(m.x, m.y - 3 * g); c.quadraticCurveTo(m.x + 7 * g, m.y - 6 * g, m.x + 8 * g, m.y - 13 * g); c.stroke(); } c.globalAlpha = 1; }
    if (S.animal === 'ox' && !p.plough) { c.lineCap = 'round'; c.globalAlpha = .55; c.strokeStyle = '#ffe27a'; c.lineWidth = 6; c.beginPath(); c.arc(p.x, p.y, 50 + 5 * (S.packs.own || 0), p.ang - 1.05, p.ang + 1.05); c.stroke(); c.globalAlpha = 1; } // the safe side
    for (const d of S.drops) { const q = d.big ? 1.6 : 1, a = Math.min(1, (d.life - d.t) * 2); c.globalAlpha = a; st(ART.glow('moon', 26, 'rgba(255,250,200,.9)'), d.x, d.y, q); c.beginPath(); c.arc(d.x, d.y, 8 * q, 0, TAU); c.fillStyle = '#fffbe0'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#5a70b0'; c.stroke(); c.globalAlpha = 1; }
    for (const [i, m] of S.copies.entries()) { const hop = calm() ? 0 : Math.abs(Math.sin(now * 7 + i)) * 7; shade(m.x, m.y + 17, 22); c.save(); c.globalAlpha = Math.min(.62, m.t * 6, (4.8 - m.t) * 3); c.translate(m.x, m.y + 17 - hop); c.scale(.86, .86); PLUSH.draw(c, 'monkey', 0, 0, calm() ? 0 : now + i, { air: hop > 2, flip: m.dir < 0, key: 'badluck' + i }); c.restore(); }
    for (const [i, m] of S.mice.entries()) { const hop = m.run && !calm() ? Math.abs(Math.sin(now * 13 + i)) * 5 : 0, n = m.bite > 0 ? Math.sin(m.bite / .16 * Math.PI) * 7 * m.dir : 0; shade(m.x, m.y + 9, 11); c.save(); c.translate(m.x + n, m.y + 9 - hop); c.scale(.44, .44); PLUSH.draw(c, 'rat', 0, 0, calm() ? 0 : now + i, { run: m.run, flip: m.dir < 0, key: 'badluck' + i }); c.restore(); }
    for (const q of S.coins) { const b = calm() ? 0 : Math.sin(now * 5 + q.x) * 2.5; if (q.red) { st(ART.glow('red', 64, 'rgba(255,220,90,.95)'), q.x, q.y, 1 + (calm() ? 0 : Math.sin(now * 6) * .15)); st(ART.packet(), q.x, q.y + b, 1.05); } else { shade(q.x, q.y + 11, 8); st(ART.coin(), q.x, q.y + b, 1); } }
    const all = S.foes.filter(e => !e.gone).concat(p).sort((a, b) => a.y - b.y); for (const e of all) e === p ? hero(p) : foe(e);
    for (const l of S.lights) { st(ART.glow('lamp', 40, 'rgba(255,190,80,.6)'), l.x, l.y, 1); st(ART.icon('lantern'), l.x, l.y, .62); }
    if (S.herd) for (let i = 0; i < 8; i++) { const h = S.herd, x = h.x - h.dir * ((i * 5) % 3) * 16, y = 92 + i * 106; shade(x, y + 18, 28); c.save(); c.translate(x, y + 18); PLUSH.draw(c, 'horse', 0, 0, now + i * .13, { run: true, flip: h.dir < 0, key: 'badluck-h' + i }); c.restore(); if (!calm() && Math.random() < .3) bit(x - h.dir * 26, y + 16, 1, ['#fff3d6'], 60, .4, 6); }
    for (const b of S.bombs) { const t = b.t; st(ART.icon('cracker'), b.x0 + (b.x - b.x0) * t, b.y0 + (b.y - b.y0) * t - Math.sin(t * Math.PI) * 70, .55, .55, t * 9); }
    if (S.animal === 'dragon') { const q = S.pearl, x = q ? q.x : p.x + p.dir * 32, y = q ? q.y : p.y - 26 + (calm() ? 0 : Math.sin(now * 4) * 3), z = q ? q.r / 15 : .8; st(ART.glow('pearl', 44, 'rgba(255,190,90,.8)'), x, y, z); st(ART.icon('dragon'), x, y, .62 * z, undefined, calm() ? 0 : now * (q ? 7 : 1.2)); }
    for (const s of S.shots) { if (s.look === 'spark') star(s.x, s.y, 9); else if (/peach/.test(s.look)) st(ART.icon('monkey'), s.x, s.y, s.look === 'bigpeach' ? 1.05 : .55, undefined, calm() ? 0 : now * 9); else st(ART.icon('rooster'), s.x, s.y, s.look === 'bigfeather' ? 1.05 : .5, undefined, Math.atan2(s.vy, s.vx) + Math.PI / 4 + .1); }
    for (const f of fx) { f.t += dt; const t = f.t / f.life; if (t >= 1) continue;
      if (f.k === 'bit') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; c.globalAlpha = 1 - t; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - t * .5), 0, TAU); c.fill(); }
      else if (f.k === 'ring') { c.globalAlpha = 1 - t; c.strokeStyle = f.col; c.lineWidth = f.w * (1 - t) + 1; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - (1 - t) ** 3), 0, TAU); c.stroke(); }
      else if (f.k === 'boom') { c.globalAlpha = 1 - t; star(f.x, f.y, f.r * (.6 + t * .5), '#ffcf3a'); star(f.x, f.y, f.r * (.35 + t * .3), '#ff6a2a'); }
      else if (f.k === 'squeeze') { c.globalAlpha = (1 - t) * .7; c.beginPath(); for (const q of f.ring) c.lineTo(q.x, q.y); c.closePath(); c.fillStyle = '#c9f59a'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); }
      else if (f.k === 'bolt') { c.globalAlpha = 1 - t; for (const [w, col] of [[9, ART.INK], [5, '#ffe98a']]) { c.beginPath(); c.moveTo(f.x + 26, f.y - 210); for (let i = 1; i < 6; i++) c.lineTo(f.x + 26 - i * 5 + Math.sin(f.q * 7 + i * 2.4) * 17, f.y - 210 + i * 36); c.lineTo(f.x, f.y); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
      else if (f.k === 'bark') { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = f.reach * (.3 + i * .24 + t * .25), w = Math.min(f.half, 2.9) * .8; c.globalAlpha = (1 - t) * .9; c.beginPath(); c.arc(f.x, f.y, r, f.a - w, f.a + w); c.lineWidth = 9 - i * 1.5; c.strokeStyle = ART.INK; c.globalAlpha *= .35; c.stroke(); c.globalAlpha = 1 - t; c.lineWidth = 5 - i; c.strokeStyle = f.big ? '#ffd84a' : '#fff'; c.stroke(); } }
      else if (f.k === 'swipe') { c.globalAlpha = 1 - t; c.save(); c.translate(p.x, p.y); c.rotate(f.a - f.half + f.half * 2 * Math.min(1, t * 1.6)); const w = Math.min(1.7, f.half); for (const q of [.66, .82, .98]) { const r = f.reach * q; c.beginPath(); c.arc(0, 0, r, -w, 0); c.arc(-r * .07, 0, r * .93, 0, -w * .96, true); c.closePath(); c.fillStyle = f.big ? '#ffd84a' : '#fff'; c.fill(); } c.restore(); }
      else if (f.k === 'say') { c.globalAlpha = Math.min(1, (1 - t) * 2.5); c.font = '700 20px Fredoka, sans-serif'; c.lineWidth = 6; c.strokeStyle = ART.INK; c.strokeText(f.text, f.x, f.y - t * 34); c.fillStyle = f.col; c.fillText(f.text, f.x, f.y - t * 34); } c.globalAlpha = 1; }
    fx = fx.filter(f => f.t < f.life); c.restore();
    if (S.rain) { const a = Math.min(1, S.rain.t * 3, (3 - S.rain.t) * 2); c.fillStyle = 'rgba(30,50,100,' + (a * .26).toFixed(3) + ')'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(200,225,255,' + (a * .6).toFixed(3) + ')'; c.lineWidth = 2; c.beginPath(); const T = calm() ? 0 : now; for (let i = 0; i < 70; i++) { const y = (i * 97 + T * 900) % (H + 60) - 30, x = (i * 151 + i * i * 7 - T * 160 % W + W * 9) % W; c.moveTo(x, y); c.lineTo(x - 4, y + 22); } c.stroke(); }
    // arrows to red packets that are off the screen
    for (const q of S.coins) if (q.red) { const x = (q.x - cam.x) * Z + W / 2, y = (q.y - cy) * Z + H / 2; if (x < 10 || x > W - 10 || y < 90 || y > H - 10) { const ax = Math.max(34, Math.min(W - 34, x)), ay = Math.max(150, Math.min(H - 40, y)), a = Math.atan2(y - ay, x - ax); st(ART.packet(), ax, ay, .8); c.save(); c.translate(ax, ay); c.rotate(a); c.beginPath(); c.moveTo(30, 0); c.lineTo(17, -9); c.lineTo(17, 9); c.closePath(); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = ART.INK; c.stroke(); c.restore(); } }
    if (!vig) { vig = c.createRadialGradient(W / 2, H * .52, Math.min(W, H) * .42, W / 2, H * .52, Math.hypot(W, H) * .58); vig.addColorStop(0, 'rgba(24,10,60,0)'); vig.addColorStop(1, 'rgba(24,10,60,.62)'); } c.fillStyle = vig; c.globalAlpha = S.boss ? 1 : 1 - .6 * Math.min(1, S.nt / (BADLUCK.LEN[S.night] || 1)); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    const lit = Math.max(sun * .38, warm * .26); if (lit > .01) { c.fillStyle = 'rgba(255,196,90,' + lit.toFixed(3) + ')'; c.fillRect(0, 0, W, H); } sun = Math.max(0, sun - dt * 1.3); warm = Math.max(0, warm - dt * .8); shake = Math.max(0, shake - dt * 30);
    if (stick.id !== null && $('.bk-veil').hidden) { c.globalAlpha = .5; c.beginPath(); c.arc(stick.x0, stick.y0, 48, 0, TAU); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = .8; c.beginPath(); const dx = stick.x - stick.x0, dy = stick.y - stick.y0, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 48); c.arc(stick.x0 + dx / d * m, stick.y0 + dy / d * m, 20, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; }
  }

  // ---- first-time help: it waits until the button is really useful, then stops the game until it is pressed
  function teach(dt) {
    if (S.p.moving) walked += dt; if (S.night === 0 && !rec().s_walk && walked > .8) { mark('s_walk'); toast(WORDS.animals[S.animal].auto, 4); S.told = 1; } else if (S.night === 0 && !rec()['s_' + S.animal] && rec().s_walk && !S.told && S.nt > 1.5) { S.told = 1; toast(WORDS.animals[S.animal].auto, 4); }
    if (!rec()['s_' + S.animal] && S.p.rest <= 0 && S.state === 'play') { const n = S.foes.filter(e => e.grow <= 0 && Math.hypot(e.x - S.p.x, e.y - S.p.y) < ({ rooster: 280, goat: 230, monkey: 230, dog: 260, pig: 290, rat: 250, ox: 230, dragon: 300, snake: 240, horse: 380 }[S.animal] || 180)).length; if ((n >= 3 && (S.animal !== 'dog' || S.coins.length > 1)) || (n && S.nt > 12)) { frozen = true; letGo(); $('.bk-toast').hidden = true; $('.bk-tip-t').textContent = 'Press ' + S.A.special + '!'; $('.bk-tip-p').textContent = WORDS.animals[S.animal].tip + (M.TOUCH() ? '' : ' Click the button, or press the space bar.'); $('.bk-tip').hidden = false; $('.bk-special').classList.add('glow'); AUDIO.fx('cue'); } }
  }

  // ---- the page: pick an animal and a level
  function radios(el, list, cur, label, set) {
    el.innerHTML = list.map(k => '<button type="button" role="radio" data-k="' + k + '" aria-checked="' + (k === cur) + '" tabindex="' + (k === cur ? 0 : -1) + '">' + label(k) + '</button>').join(''); const bs = [...el.children];
    bs.forEach((b, i) => { b.onclick = () => { bs.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); set(b.dataset.k); }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click(); e.preventDefault(); } }; });
  }
  function about() { const n = rec()[mode]; R('.bk-about').innerHTML = WORDS.animals[pick].about; R('.bk-best').textContent = !n ? '' : n === 6 ? 'You have won on this level!' : n === 5 ? 'Best on this level: New Year\u2019s Eve' : 'Best on this level: night ' + n + ' of 5'; }
  function menu() {
    R('.bk-animals').style.setProperty('--n', 4); radios(R('.bk-animals'), TWELVE, pick, NAME, k => { pick = k; about(); stage(); }); radios(R('.bk-modes'), MODES, mode, k => MODE[k], k => { mode = k; about(); }); about(); stage(); LUCK.put(R('.bk-panel'), 'knot');
    const has = BADLUCK.CHARMS.filter(k => rec()['c_' + k]); R('.bk-charms summary').textContent = 'Good luck charms you have found: ' + has.length + ' of 8';
    R('.bk-charms ul').innerHTML = BADLUCK.CHARMS.map(k => { const [a, , w] = WORDS.charms[k], f = has.includes(k); return '<li class="' + (f ? '' : 'bk-off') + '"><img alt="" src="' + ART.src(k) + '"><span><b>' + (f ? a : 'Not found yet') + '</b><span>' + (f ? w : 'Get through a night to pick a charm.') + '</span></span></li>'; }).join('');
  }
  function stage() {
    const g = R('.bk-stage').getContext('2d'); g.clearRect(0, 0, 720, 360); const bad = (k, x, y, z, d = 1) => { const s = ART.foe(k, ''), b = s.box * z; g.save(); g.translate(x, y); g.scale(d, 1); g.drawImage(s, -b / 2, -b / 2, b, b); g.restore(); };
    bad('puff', 92, 205, 1.7); bad('bowl', 172, 296, 1.5); bad('broom', 640, 225, 1.6, -1); bad('four', 556, 302, 1.35); bad('puff', 560, 116, 1.25, -1); for (const [x, y, q] of [[215, 90, -.25], [500, 60, .2]]) { g.save(); g.translate(x, y); g.rotate(q); g.drawImage(ART.packet(), -44, -44, 88, 88); g.restore(); }
    g.beginPath(); g.ellipse(362, 336, 120, 17, 0, 0, TAU); g.fillStyle = 'rgba(90,30,20,.25)'; g.fill(); g.save(); g.translate(362, 340); g.scale(3.5, 3.5); PLUSH.draw(g, pick, 0, 0, 0, { static: true }); g.restore();
  }

  // ---- the clock
  let last_t = 0, raf = 0; const STEP = 1 / 60;
  function frame(ms) {
    const t = ms / 1000, dt = (last_t ? Math.min(.1, t - last_t) : 0) * A11Y.speed(); last_t = t; now += dt;
    if (S && D.open) {
      const live = playing && !paused && !frozen && $('.bk-veil').hidden;
      if (live) { bank = Math.min(.1, bank + dt); while (bank >= STEP) { bank -= STEP; if (S.state === 'play' || S.state === 'dawn') { BADLUCK.step(STEP, input()); if (S.state === 'play') teach(STEP); if (frozen) break; } } if (toastT > 0 && (toastT -= dt) <= 0) $('.bk-toast').hidden = true; }
      paint(live ? dt : 0); hud();
    }
    raf = requestAnimationFrame(frame);
  }
  listen(window, 'assets:ready', stage); menu(); raf = requestAnimationFrame(frame); setTimeout(() => R('.bk-m') && M.show(R('.bk-stage'), R('.bk-panel')), 120);
  return { root, run, input, get S() { return S; }, get frozen() { return frozen; }, tick(n, inp) { for (let i = 0; i < n; i++) if (S.state === 'play' || S.state === 'dawn') BADLUCK.step(STEP, inp || input()); }, // tick: for the tests
    stop() { cancelAnimationFrame(raf); leave(); stop.abort(); BADLUCK.on(() => {}); } };
  }

  M.add({ id: 'badluck', group: 'more', name: 'Bad luck, be gone!', han: '霉运走开', from: 'Red packets and good luck charms', pic: 'tiger',
    blurb: 'Chase bad luck away before New Year. Open red packets for powers, pick good luck charms, and face Sui on New Year\u2019s Eve. Every run is different.',
    about: ['Sui is a demon from a Chinese story. He comes on New Year\u2019s Eve to trouble sleeping children, until light shining off a coin hits him in the eye and he runs away. The money given in red packets is called \u201cmoney for keeping Sui down\u201d.', 'Much of the bad luck here comes from New Year customs: sweeping the floor on New Year\u2019s Day, breaking a bowl, and the number four, which sounds like the word for death. The charms are signs of good luck, and many of them work because one word sounds like another.', 'The animals have old links with good luck too. Tigers and roosters were believed to scare evil spirits away, and the Jade Rabbit makes medicine on the moon.', 'Goat, Sheep and Ram charge together because the Chinese word y\u00e1ng means all three. Three of them side by side are an old picture of spring, new beginnings and good fortune.', 'In the old novel Journey to the West, the Monkey King can turn his own hairs into copies of himself, and he eats the peaches that let you live for ever. And a dog says \u201cwang wang\u201d in Chinese, which sounds like a word for doing well.', 'In China a plump pig is a sign of plenty and good fortune, and New Year dumplings are shaped like the old gold and silver money. The Rat rides on the Ox\u2019s back because that is how it won the Great Race: it jumped off at the very end and came first.', 'Oxen pulled the ploughs on Chinese farms for thousands of years, and one village in Zhejiang still welcomes spring with a ploughing ceremony. Chinese dragons are water creatures: they fly into the clouds to bring rain, and in pictures they often chase a flaming pearl.', 'In the race, the Snake hid on the Horse\u2019s hoof and sprang out at the very end. A snake that sheds its old skin is a sign of a fresh start. The eight horses belonged to King Mu: in an old story, he set them free in a beautiful valley when their travels were over.'],
    ours: 'The five nights, the powers and the fights are our own. In the story it is one coin that dazzles Sui; here it is a shining red packet. Gloom puffs are made up.',
    src: [['David K. Jordan, UC San Diego: The Story of Demon Su\u00ec', 'https://pages.ucsd.edu/~dkjordan/chin/chtales/story281.html'], ['China Highlights: Chinese New Year taboos', 'https://www.chinahighlights.com/travelguide/festivals/chinese-new-year-taboos.htm'], ['Primaltrek: The hidden meanings of Chinese charms', 'https://www.primaltrek.com/impliedmeaning.html'], ['Wikipedia: Fu, the good luck character', 'https://en.wikipedia.org/wiki/Fu_(character)'], ['Worcester Art Museum: Three Rams Resting Under a Pine Tree Near a Stream', 'https://worcester.emuseum.com/objects/24952/three-rams-resting-under-a-pine-tree-near-a-stream'], ['Wikipedia: Sun Wukong, the Monkey King', 'https://en.wikipedia.org/wiki/Sun_Wukong'], ['China Simplified: Lucky dogs', 'https://www.chinasimplified.com/2018/01/20/chinese-new-year-2018-lucky-dogs/'], ['Smithsonian Asian Pacific American Center: Eating silver and gold', 'https://apa.si.edu/picklesandtea/eating-silver-and-gold'], ['Xinhua: Ritual marks beginning of spring in Chinese village', 'https://www.xinhuanet.com/english/2018-02/05/c_136950930.htm'], ['Smithsonian National Museum of Asian Art: Eleven Dragons', 'https://asia-archive.si.edu/learn/for-educators/teaching-china-with-the-smithsonian/explore-by-object/eleven-dragons'], ['China Daily: Chinese people embrace snakes as new zodiac symbol', 'https://www.chinadaily.com.cn/a/202501/31/WS679c9176a310a2ab06ea9cdd_3.html'], ['The Met: Boulder with the eight horses of King Mu', 'https://www.metmuseum.org/art/collection/search/42007'], ['Localiiz: The Jade Rabbit', 'https://www.localiiz.com/post/chinese-mythology-101-jade-rabbit']] }, badluck);
})();
