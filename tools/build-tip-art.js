// Draws the pictures for the donation pages (Ko-fi, Stripe), using the same plush animals as the game.
// Run from the repo root: node tools/build-tip-art.js [output folder]   Needs Playwright and Chrome.
const path = require('path'), { run, ROOT } = require('./page-art.js');
function paint({ make, animal, ground, cloud, blossom, coin, envelope }) {
  const out = {};
  { // square, no words: page picture and Stripe product picture
    const S = 1200, [cv, c] = make(S, S); ground(c, S, S, 600, 520, 620); cloud(c, 40, 300, 300, .2); cloud(c, 880, 230, 280, .2); cloud(c, 820, 640, 330, .14); cloud(c, 60, 690, 300, .14);
    c.fillStyle = 'rgba(90,4,18,.55)'; c.beginPath(); c.moveTo(0, 985); c.quadraticCurveTo(600, 900, 1200, 985); c.lineTo(1200, 1200); c.lineTo(0, 1200); c.fill();
    envelope(c, 600, 500, 520, -.05); blossom(c, 250, 250, 62, .3); blossom(c, 345, 165, 40, 1); blossom(c, 965, 330, 54, .8); blossom(c, 905, 205, 34, 0);
    animal(c, 'rat', 330, 1062, 520, 'idle', 0); animal(c, 'goat', 872, 1062, 560, 'idle', 0, true); coin(c, 545, 1052, 50, -.2); coin(c, 640, 1075, 44, .3); coin(c, 598, 990, 42, .1); out['tip-square.png'] = cv; }
  { // wide cover, with words. The words stay clear of the edges, which some pages crop.
    const W = 2400, H = 800, [cv, c] = make(W, H); ground(c, W, H, 1740, 360, 760); cloud(c, 80, 170, 330, .13); cloud(c, 1120, 210, 330, .16); cloud(c, 2060, 200, 310, .18); cloud(c, 960, 520, 300, .1);
    c.fillStyle = 'rgba(90,4,18,.5)'; c.beginPath(); c.moveTo(0, 730); c.quadraticCurveTo(1200, 610, 2400, 690); c.lineTo(2400, 800); c.lineTo(0, 800); c.fill();
    envelope(c, 1740, 345, 330, -.06); blossom(c, 1475, 160, 48, .4); blossom(c, 1545, 95, 30, 1); blossom(c, 2010, 150, 44, .2); blossom(c, 2085, 215, 28, .9);
    animal(c, 'rat', 1440, 726, 370, 'idle', 0); animal(c, 'goat', 2030, 726, 400, 'idle', 0, true); animal(c, 'pig', 1740, 748, 330, 'idle', 0); coin(c, 1585, 712, 32, .2); coin(c, 1892, 722, 32, -.3);
    c.textAlign = 'left'; c.fillStyle = '#ffe08a'; c.font = '600 50px Fredoka'; c.fillText('The Great Race', 210, 215); c.fillStyle = '#fffaf0'; c.font = '700 116px Fredoka'; c.fillText('Leave a little', 206, 345); c.fillText('red envelope', 206, 465); c.fillStyle = '#fff4dc'; c.font = '600 42px Nunito'; c.fillText('Always optional. It unlocks nothing,', 210, 548); c.fillText('because the game is free for everyone.', 210, 602); out['tip-cover.png'] = cv; }
  { // just the envelope, see-through background
    const S = 800, [cv, c] = make(S, S); envelope(c, 400, 400, 500, 0); out['red-envelope.png'] = cv; }
  return out;
}
run(paint, path.resolve(process.argv[2] || path.join(ROOT, 'docs', 'tip-art'))).catch(e => { console.error(e); process.exit(1); });
