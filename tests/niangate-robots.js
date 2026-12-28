// Robots play Nian at the gate (js/niangate-sim.js): node tests/niangate-robots.js [runs] [robots] [first night, from 0]; robots: [kid,good,good:monkey+goat+pig,one:tiger]. kid = buys at random and forgets the gong; good = picks well; good:<animals> = picks well from that team; one:<animal> = only one kind; none = does nothing.
const SIM = require('../js/niangate-sim.js'), runs = +process.argv[2] || 30, WANT = { cub: ['monkey', 'rooster'], stubborn: ['tiger'], runner: ['rabbit', 'rooster'], shadow: ['dog'], great: ['tiger', 'tiger'] };
function play(night, mode, who, seed) {
  const mine = who.startsWith('good:') && who.slice(5).split('+'); if (mine) who = 'good'; const all = SIM.NIGHTS[night].team, only1 = who.startsWith('one:') && who.slice(4), S = SIM.start(night, mode, seed, mine || (only1 ? [only1] : who === 'kid' ? all.slice().sort((a, b) => (seed * a.length * 7 + a.charCodeAt(1)) % 11 - (seed * b.length * 7 + b.charCodeAt(1)) % 11).slice(0, 5) : null)), R = S.rnd, team = S.pick, only = who.startsWith('one:') && who.slice(4), free = () => S.M.pads.map((p, i) => i).filter(i => !S.team.some(a => a.pad === i));
  const pickOf = l => l[Math.floor(R() * l.length)];
  function shop(mid) {
    if (who === 'none') return;
    for (let g = 0; g < 30; g++) {
      const f = free();
      if (who === 'kid') { if (R() < .12) break; const k = pickOf(team); if (k === 'cracker') SIM.lay(Math.floor(R() * S.M.spots.length)); else if (R() < .3 && S.team.length) SIM.up(pickOf(S.team)); else if (f.length) SIM.place(k, pickOf(f)); continue; }
      const ks = only ? [only] : null;
      if (only === 'cracker') { if (!SIM.lay(Math.floor(R() * S.M.spots.length)) && (S.coins < 20 || S.bangs.length >= 6)) break; continue; }
      const n = k => S.team.filter(a => a.kind === k).length; let k = only;
      if (!only) { // a sensible player: reads what is coming, picks to match, sometimes levels up instead
        const w = new Set(SIM.NIGHTS[night].waves.slice(S.wave, S.wave + 2).flat().map(x => x[0])), T = { monkey: 2 / (1 + n('monkey') / 2), rooster: 2 / (1 + n('rooster') / 2) }; if (w.has('stubborn') || w.has('great')) T.tiger = 5 / (1 + n('tiger')); if (w.has('runner')) T.rabbit = n('rabbit') < 2 ? 2 : 0; if (w.has('shadow') && n('dog') < 2) T.dog = n('dog') ? 3 : 99; if (n('goat') < 3) T.goat = 1.5 / (1 + n('goat')); if (S.of - S.wave > 2 && n('pig') < 2 && S.team.length) T.pig = 3 / (1 + n('pig')); if ((w.has('stubborn') || w.has('great')) && n('ox') < 2) T.ox = 3 / (1 + n('ox') * 2); if (w.has('carrier') || w.has('stubborn')) T.horse = 3 / (1 + n('horse')); if (w.has('singer')) T.snake = n('snake') < 2 && S.team.length > 1 ? 4 / (1 + n('snake') * 2) : 0; if (w.has('kite') || w.has('great')) T.dragon = 5 / (1 + n('dragon')); if (S.team.length > 3 && !n('rat')) T.rat = S.team.length; if (S.team.length > 2) T.up = S.team.length * .7;
        const l = Object.keys(T).filter(x => x === 'up' || team.includes(x)); let q = R() * l.reduce((m, x) => m + T[x], 0); k = l.find(x => (q -= T[x]) <= 0); if (k === 'up') k = null; else if (S.coins < SIM.price(k)) { if (mid || k === 'dog') break; k = null; } }
      if (k && f.length && S.coins >= SIM.price(k)) { const by = i => S.team.filter(a => Math.hypot(a.x - S.M.pads[i].x, a.y - S.M.pads[i].y) < 145).length; f.sort((a, b) => k === 'rat' ? by(b) - by(a) : S.M.pads[b].cover - S.M.pads[a].cover); SIM.place(k, f[Math.floor(R() * Math.min(3, f.length))]); continue; }
      const u = S.team.filter(a => SIM.upPrice(a) && SIM.upPrice(a) <= S.coins); if (u.length) { SIM.up(only ? pickOf(u) : u.sort((a, b) => S.M.pads[b.pad].cover - S.M.pads[a.pad].cover)[0]); continue; } break;
    }
    if (who === 'good' && S.coins > 60) for (let i = S.M.spots.length - 1; i > S.M.spots.length - 4; i--) if (S.coins > 60) SIM.lay(i);
  }
  let t = 0; while (S.state !== 'won' && S.state !== 'lost' && t < 2000) { if (S.state === 'calm') { shop(); SIM.go(); } SIM.step(1 / 30); t += 1 / 30; if (Math.floor(t * 30) % 60 === 0) shop(1); if (S.gong >= 100 && (who === 'kid' ? R() < .004 : S.foes.length > 5 || S.foes.some(f => f.kind === 'great'))) SIM.gong(); }
  return { won: S.state === 'won', plates: S.plates, wave: S.wave, t, coins: S.coins };
}
if (require.main === module) for (const mode of ['easy', 'normal', 'hard']) for (const who of (process.argv[3] || 'kid,good,one:monkey,one:rooster,one:tiger,one:cracker').split(',')) console.log(mode.padEnd(7), who.padEnd(12), SIM.NIGHTS.map((_, n) => { if (n < +(process.argv[4] || 0)) return ''; const r = []; for (let i = 1; i <= runs; i++) r.push(play(n, mode, who, i * 97)); const w = r.filter(x => x.won); return `${String(Math.round(w.length / runs * 100)).padStart(3)}% p${w.length ? (w.reduce((a, x) => a + x.plates, 0) / w.length).toFixed(1) : '-'} w${(r.reduce((a, x) => a + x.wave, 0) / runs).toFixed(1)} ${Math.round(r.reduce((a, x) => a + x.t, 0) / runs)}s`; }).join(' | '));
