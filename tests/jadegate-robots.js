// Robots play The Jade Emperor's gate (js/jadegate-sim.js): node tests/jadegate-robots.js [puzzles]. Every puzzle must have exactly one answer, the right moves must open the gate, and the hint must always lead there.
const SIM = require('../js/jadegate-sim.js'), runs = +process.argv[2] || 200, die = s => { throw new Error(s); };
for (let n = 0; n < SIM.LEVELS.length; n++) {
  let slow = 0, sum = 0, guesses = 0, hints = 0;
  for (let i = 0; i < runs; i++) { const act = i % (SIM.LEVELS[n].acts || 1), seed = i * 7919 + 1, new1 = () => SIM.start(n, 'help', seed, act), t = performance.now(), S = new1(), ms = performance.now() - t; slow = Math.max(slow, ms); sum += ms;
    const all = SIM.solve(S, 99); if (all.length !== 1) die(`queue ${n + 1}, seed ${seed}: ${all.length} answers`); if (S.ans.some((k, j) => all[0].pos[k] !== j) || all[0].bad.slice().sort().join() !== S.fibs.slice().sort().join()) die(`queue ${n + 1}, seed ${seed}: the wrong answer`);
    S.ans.forEach((k, j) => SIM.put(S, k, j)); if (S.fib) SIM.stamp(S, S.fibs[0]); if (SIM.ready(S) || !SIM.open(S).ok || SIM.stars(S) !== 3) die(`queue ${n + 1}, seed ${seed}: the right answer was refused`);
    // someone who puts them anywhere: how often must the gate be tried?
    const G = new1(); for (let z = 0; z < 999; z++) { guesses++; G.ans.slice().sort(() => Math.random() - .5).forEach((k, j) => SIM.put(G, k, j)); G.stamp = []; if (G.fib) SIM.stamp(G, G.who[Math.floor(Math.random() * G.who.length)]); if (G.twin && Math.random() < .5) SIM.put(G, G.twin.fake, SIM.at(G, G.twin.k)); if (SIM.open(G).ok) break; }
    // someone who starts badly and then only presses the light bulb
    const H = new1(); H.who.forEach((k, j) => { if (j < H.ans.length) SIM.put(H, k, j); }); let q = 0; while (SIM.hint(H).k !== 'done') if (++q > 20) die(`queue ${n + 1}, seed ${seed}: the hints never end`); hints += q; if (!SIM.open(H).ok || SIM.stars(H) !== 2) die(`queue ${n + 1}, seed ${seed}: the hints were wrong`);
  }
  console.log(`queue ${n + 1}: ${runs} puzzles, one answer each, made in ${(sum / runs).toFixed(1)} ms (slowest ${slow.toFixed(0)}). Guessing takes ${(guesses / runs).toFixed(0)} tries, hints alone ${(hints / runs).toFixed(1)}`);
}
