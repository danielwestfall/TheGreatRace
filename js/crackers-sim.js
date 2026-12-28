// Firecracker chain (js/crackers.js): the rules, the puzzle maker and the 24 streets. No drawing here. Robots check it in tests/crackers-robots.js.
// A street is a grid. Letters: s string, w damp string (needs two sparks), k double bang, m ground mouse,
// ^ > v < rockets, 1 2 3 4 bamboo bends, # something in the way, . empty.
const CRACKERS = (() => {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], ROCK = '^>v<', BEND = '1234', DIAG = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  const boom = c => 'swkm^>v<'.includes(c), kind = c => ROCK.includes(c) ? 'r' : BEND.includes(c) ? 'b' : c, turns = c => ROCK.includes(c) || BEND.includes(c);
  const turn = c => { const q = ROCK.includes(c) ? ROCK : BEND; return q[(q.indexOf(c) + 1) % 4]; };
  const forms = k => k === 'r' ? [...ROCK] : k === 'b' ? [...BEND] : [k];
  // where a rocket goes: the squares it passes, and the firework it hits (-1 if none)
  function flight(S, i, d) {
    let x = i % S.w, y = (i / S.w) | 0; const path = [];
    for (let n = 0; n < 60; n++) {
      x += DX[d]; y += DY[d]; if (x < 0 || y < 0 || x >= S.w || y >= S.h) return { to: -1, path, out: d, x, y };
      const j = y * S.w + x, c = S.g[j]; path.push(j); if (c === '#') return { to: -1, path };
      const b = BEND.indexOf(c); if (b >= 0 && c !== '') { const side = (d + 2) % 4; if (side === b) d = (b + 1) % 4; else if (side === (b + 1) % 4) d = b; else return { to: -1, path }; } else if (c !== '.') return { to: j, path };
    }
    return { to: -1, path };
  }
  // every spark a firework throws
  function sparks(S, i) {
    const c = S.g[i], x = i % S.w, y = (i / S.w) | 0, at = (a, b) => a < 0 || b < 0 || a >= S.w || b >= S.h ? -1 : b * S.w + a;
    if (ROCK.includes(c)) return [flight(S, i, ROCK.indexOf(c))];
    const D = c === 'm' ? DIAG : DX.map((q, n) => c === 'k' ? [q * 2, DY[n] * 2] : [q, DY[n]]);
    return D.map(([a, b]) => at(x + a, y + b)).filter(j => j >= 0).map(j => ({ to: boom(S.g[j]) ? j : -1, path: [j] }));
  }
  const WAIT = { s: .24, w: .24, k: .46, m: .4 }, delay = (c, f) => WAIT[c] || .16 + f.path.length * .085;
  // light one and follow the sparks: who goes off, and when
  function light(S, start) {
    const got = {}, at = {}, ev = [], q = [[0, start]]; if (!boom(S.g[start]) || S.g[start] === 'w') return { ev, n: 0, got };
    while (q.length) { let b = 0; for (let k = 1; k < q.length; k++) if (q[k][0] < q[b][0]) b = k; const [t, i] = q.splice(b, 1)[0]; got[i] = (got[i] || 0) + 1; if (at[i] !== undefined || (S.g[i] === 'w' && got[i] < 2)) { if (at[i] === undefined) ev.push({ t, i, damp: 1 }); continue; } at[i] = t; const out = sparks(S, i); ev.push({ t, i, out, n: ev.filter(e => !e.damp).length + 1 }); for (const f of out) if (f.to >= 0) q.push([t + delay(S.g[i], f), f.to]); }
    return { ev, n: Object.keys(at).length, got, at };
  }
  const total = S => { let n = 0; for (const c of S.g) if (boom(c)) n++; return n; };
  // quick yes or no: does lighting this one set off everything?
  function all(S, start, need, sp) { const seen = new Uint8Array(S.g.length), st = [start]; let n = 0; while (st.length) { const i = st.pop(); if (seen[i] === 9) continue; if (S.g[i] === 'w' && ++seen[i] < 2) continue; seen[i] = 9; n++; for (const f of (sp[i] || (sp[i] = sparks(S, i)))) if (f.to >= 0 && seen[f.to] !== 9) st.push(f.to); } return n === need; }
  function starts(S, one) { const need = total(S), sp = [], r = []; for (let i = 0; i < S.g.length; i++) if (boom(S.g[i]) && S.g[i] !== 'w' && all(S, i, need, sp)) { r.push(i); if (one) break; } return r; }
  // try every way to put these spares down
  function solve(S, bag, max = 1) { const out = []; (function go(k, from) { if (out.length >= max) return; if (k === bag.length) { if (starts(S, 1).length) out.push(S.g.slice()); return; } const same = k && bag[k] === bag[k - 1]; for (let i = same ? from : 0; i < S.g.length; i++) if (S.g[i] === '.') { for (const c of forms(bag[k])) { S.g[i] = c; go(k + 1, i + 1); } S.g[i] = '.'; } })(0, 0); return out; }
  const read = s => { const r = s.split('/'); return { w: r[0].length, h: r.length, g: [...r.join('')] }; }, write = S => { let s = ''; S.g.forEach((c, i) => { s += (i && i % S.w === 0 ? '/' : '') + c; }); return s; };

  // Make a new street: grow it from one firework, so it always has an answer, then take some pieces out as spares.
  // o: { w, h, n fireworks, mix like 'ssrk', spare how many, walls, damp how many, bends how many }
  function make(o, seed) {
    let q = (seed % 2147483646) + 1; const R = n => { q = q * 16807 % 2147483647; return q % n; }, pick = a => a[R(a.length)];
    for (let tries = 0; tries < 400; tries++) {
      const S = { w: o.w, h: o.h, g: Array(o.w * o.h).fill('.') }; for (let i = 0; i < o.walls; i++) S.g[R(S.g.length)] = '#';
      const one = k => pick(forms(k)), first = pick(S.g.map((c, i) => i).filter(i => S.g[i] === '.')); S.g[first] = one(pick([...o.mix])); let bends = o.bends || 0;
      for (let k = 0; k < o.n * 14 && total(S) < o.n; k++) {
        const from = pick(S.g.map((c, i) => i).filter(i => boom(S.g[i]))), f = pick(sparks(S, from)); if (!f || f.to >= 0) continue; const free = f.path.filter(j => S.g[j] === '.'); if (!free.length) continue; const j = pick(free), old = S.g.slice();
        if (bends && kind(S.g[from]) === 'r') { S.g[j] = one('b'); const g = sparks(S, from)[0], more = g.path.slice(g.path.indexOf(j) + 1).filter(z => S.g[z] === '.'); if (g.to >= 0 || !more.length) { S.g = old; continue; } S.g[pick(more)] = one(pick([...o.mix])); if (light(S, first).n < total(S)) S.g = old; else bends--; continue; }
        S.g[j] = one(pick([...o.mix])); if (light(S, first).n < total(S)) S.g = old;
      }
      if (total(S) < o.n || bends) continue;
      let damp = o.damp || 0; for (const i of S.g.map((c, i) => i).filter(i => S.g[i] === 's').sort(() => R(3) - 1)) { if (!damp || i === first) continue; S.g[i] = 'w'; if (light(S, first).n < total(S)) S.g[i] = 's'; else damp--; } if (damp) continue;
      const sol = S.g.slice(), can = S.g.map((c, i) => i).filter(i => S.g[i] !== '.' && S.g[i] !== '#' && S.g[i] !== 'w'), out = []; while (out.length < o.spare && can.length) out.push(can.splice(R(can.length), 1)[0]); for (const i of out) S.g[i] = '.';
      const bag = out.map(i => kind(sol[i])).sort(); if (o.vary && new Set(bag).size < Math.min(o.vary, bag.length)) continue; if (o.must && !bag.some(b => o.must.includes(b)) && bag.length) continue;
      // every spare must be needed
      if (o.spare && starts(S, 1).length) continue; if (o.spare > 1 && [...new Set(bag)].some(b => solve(S, [b]).length)) continue;
      if (o.spare > 2 && o.deep && bag.some((b, k) => solve(S, bag.filter((z, m) => m !== k)).length)) continue;
      const T = { ...S, g: sol }, ok = starts(T); if (ok.length > o.starts) continue;
      if (S.g.filter((c, i) => c !== '.' && BEND.includes(c) && !(() => { const g = sol.slice(); g[i] = '.'; return !starts({ ...S, g }, 1).length; })()).length) continue; // no bend for nothing
      return { map: write(S), bag: bag.join(''), sol: write(T), start: first };
    }
    return null;
  }
  const RANDOM = [{ mix: 'ssr', walls: 3 }, { mix: 'sskr', walls: 3 }, { mix: 'smkr', walls: 3 }, { mix: 'ssmr', walls: 2, damp: 2 }, { mix: 'srrm', walls: 2, bends: 1 }, { mix: 'smkr', walls: 2, damp: 1, bends: 1 }];
  function surprise(seed) { const o = RANDOM[seed % RANDOM.length]; for (let k = 0; ; k++) { const L = make({ w: 6, h: 6, n: 13, spare: 2, starts: 8, ...o }, seed + k * 7919); if (L) return L; } }
  // Six streets of four, found with make() and chosen by hand: the street, the spares, one answer, and where to light it.
  const STREETS = [
    [['#.ss./....s/#..ss/....s', 's', '#.sss/....s/#..ss/....s', 3],
     ['#...s/...#./...ss/...#s/sssss', 's', '#...s/...#s/...ss/...#s/sssss', 24],
     ['...#s./....ss/s...s#/...#s#/ss.sss', 'ss', '...#s./....ss/s...s#/s..#s#/ssssss', 22],
     ['.....#/....../...s.s/s..#ss/s#s.ss/.sss#.', 'sss', '.....#/....../...sss/s..#ss/s#ssss/ssss#.', 32]],
    [['s#.../v..../...v./>sss.', '', 's#.../v..../...v./>sss.', 0],
     ['.#..^/...#s/...>s/....</sss..', 'r', '.#..^/...#s/...>s/..v.</sss..', 13],
     ['#.v.../..^.../#ss.../<..s<./.^#ss.', 'rs', '#.v.../..^.../#ss.../<s>s<./.^#ss.', 14],
     ['#...>^/..#.^./..v.../v<.s.</....>#/.^s...', 'rss', '#...>^/..#>^./..vs../v<.ss</....>#/.^s...', 23]],
    [['..s../.#s../..k../k.sk./..s..', '', '..s../.#s../..k../k.sk./..s..', 15],
     ['#...s/.k.#./.k#s./.ss../ss..k', 'k', '#...s/.k.#./.k#sk/.ss../ss..k', 6],
     ['#.#<^./sk..ss/...^.k/..k.../....../.^...#', 'ks', '#.#<^./skksss/...^.k/..k.../....../.^...#', 31],
     ['.^.vk#/<<.ks^/.....k/...k../...>../.##...', 'krs', '.^svk#/<<.ks^/...k>k/...k../...>../.##...', 10]],
    [['m..../.m.s./^<m../.m.#./s....', '', 'm..../.m.s./^<m../.m.#./s....', 11],
     ['...ss/m...m/s..ss/.m##./m....', 'm', '...ss/m...m/s.mss/.m##./m....', 4],
     ['ms..s./sm...#/ssm.../m..m../#...../..s..#', 'km', 'msk.s./sm...#/ssm.../m..m../#m..../..s..#', 1],
     ['....sm/kv.#m./.#m.k>/m.m.../m...#./.m....', 'kms', '...msm/kvk#m./.#m.k>/m.m.../ms..#./.m....', 16]],
    [['.v.../ws..</ss>../.v..#/.>...', '', '.v.../ws..</ss>../.v..#/.>...', 9],
     ['..#<./...w</^.wss/..^s./.#...', 's', '..#<./...w</^swss/..^s./.#...', 14],
     ['...#v./k.k.ws/.....s/#.swk./.s..../..#.k.', 'ks', '...#v./k.k.ws/.....s/#kswk./.ss.../..#.k.', 8],
     ['.#.^ws/...>m./..vw../#mw.../.m.k../....>m', 'kms', '.#.^ws/...>mm/..vwk./#mw.../.m.ks./....>m', 9]],
    [['..#>3/....v/....s/..>ss/....^', '', '..#>3/....v/....s/..>ss/....^', 3],
     ['#>.s^./.s>.../...ss</....../>4#...', 'b', '#>.s^./.s>.3./...ss</....../>4#...', 24],
     ['..#^.s/...#^s/<.ks.k/...k^./....../>....4', 'bs', '..#^3s/...#^s/<.ks.k/...k^s/....../>....4', 30],
     ['mw^..#/sw<.<./...>s./....>#/...m.v/1<....', 'bkk', 'mw^..#/sw<.<./.k.>s./....>#/.k.m.v/1<...4', 29]]
  ];
  return { STREETS, read, write, boom, kind, turns, turn, forms, sparks, light, total, starts, solve, make, surprise, delay, DX, DY, ROCK, BEND };
})();
if (typeof module !== 'undefined') module.exports = CRACKERS;
