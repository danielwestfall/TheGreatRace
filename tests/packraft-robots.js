// Robots play Pack the raft (js/packraft-sim.js): node tests/packraft-robots.js [runs] [help|own] [crossings 0-7]. toddler = any place that is allowed; kid = usually puts it on the higher side; careful = least lean now; planner = careful, and also looks at what follows.
const SIM = require('../js/packraft-sim.js'), N = +process.argv[2] || 300;
const any = a => a[Math.floor(Math.random() * a.length)];
function moves(S) { const m = []; for (const k of SIM.picks(S)) for (let c = 0; c < 7; c++) if (SIM.can(S, k, c)) m.push([k, c]); return m; }
const shifts = S => { const m = []; S.cols.forEach((q, i) => { const k = q[q.length - 1]; if (k) for (let c = 0; c < 7; c++) if (c !== i && SIM.can(S, k, c)) m.push([k, c]); }); return m; };
const room = S => { let r = 0; for (const k of S.bank) { let ok = 0; for (let c = 0; c < 7; c++) if (SIM.can(S, k, c)) ok++; r += ok ? 0 : 20; } return r; };
const B = {
  toddler: S => any(moves(S)),
  kid: S => { const m = moves(S), T = SIM.pull(S.cols), g = m.filter(([, c]) => Math.abs(T) < 2 || (c - 3) * T < 0); return Math.random() < .8 && g.length ? any(g) : any(m); },
  careful: S => { let b, v = 1e9; for (const m of moves(S)) { const q = Math.abs(SIM.lean(S, ...m)) + (SIM.foe(S, ...m) ? 50 : 0) + Math.random(); if (q < v) { v = q; b = m; } } return b; },
  planner: S => { let b, v = 1e9; for (const m of [...moves(S), ...shifts(S).filter(m => m[0] !== S.last)]) { const C = SIM.copy(S); SIM.place(C, ...m); let q = (S.bank.length === C.bank.length ? 25 : 0) + (C.wet - S.wet) * 40 + Math.abs(SIM.pull(C.cols)) + room(C) + Math.random(); if (C.bank.length && q < v + 30) { let f = 1e9; for (const n of moves(C)) { const D = SIM.copy(C); SIM.place(D, ...n); f = Math.min(f, (D.wet - C.wet) * 40 + Math.abs(SIM.pull(D.cols)) + room(D)); } q += f === 1e9 ? 60 : f; } if (q < v) { v = q; b = m; } } return b; }
};
for (const mode of process.argv[3] ? [process.argv[3]] : ['help', 'own']) for (const n of process.argv[4] ? process.argv[4].split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6, 7]) { let line = `${mode} ${n + 1}`.padEnd(8);
  for (const b in B) { const R = b === 'planner' ? Math.min(N, 40) : N, st = [0, 0, 0, 0]; let wet = 0, turns = 0, stuck = 0, level = 0; for (let i = 0; i < R; i++) { const S = SIM.start(n, mode, 1 + i * 7919); while (!S.over && S.turns < 120) { const m = B[b](S); S.last = m && m[0]; if (!m) { stuck++; const top = any(S.cols.filter(c => c.length)); SIM.back(S, top[top.length - 1]); continue; } SIM.place(S, ...m); } if (!S.over) st[0]++; else st[SIM.stars(S)]++; wet += S.wet; turns += S.turns; if (S.over && !SIM.pull(S.cols)) level++; }
    line += ` | ${b} 3*:${Math.round(st[3] / R * 100)}% 2*:${Math.round(st[2] / R * 100)}% never:${st[0]} wet ${(wet / R).toFixed(1)} turns ${(turns / R).toFixed(0)} stuck ${(stuck / R).toFixed(1)}`; } console.log(line); }
