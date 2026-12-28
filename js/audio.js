// Music and sound, played live in the browser with synthesised Chinese instruments
// (guzheng, dizi flute, erhu, pipa, drums, gong and cymbals) on a pentatonic scale.
const AUDIO = (() => {
  let ctx = null, master, music, sfx, noiseBuf, timer = null, muted = false;
  try { muted = localStorage.getItem('gr-muted') === '1'; } catch (e) {}
  // D major pentatonic: D E F# A B, from D3 upwards.
  const SCALE = []; for (let o = 0; o < 4; o++) for (const s of [0, 2, 4, 7, 9]) SCALE.push(146.83 * Math.pow(2, (o * 12 + s) / 12));
  const f = i => SCALE[i + 5]; // 0 = D4
  const THEMES = {
    A: [[5,1],[6,1],[7,2],[6,1],[5,1],[3,2],[4,1],[5,1],[3,1],[2,1],[1,4],[3,1],[5,1],[6,2],[7,1],[6,1],[5,1],[6,1],[5,1],[3,1],[2,1],[3,1],[1,4]],
    B: [[3,.5],[5,.5],[6,1],[5,.5],[3,.5],[2,1],[3,.5],[5,.5],[6,.5],[8,.5],[7,2],[6,.5],[5,.5],[3,1],[2,.5],[1,.5],[2,1],[3,.5],[2,.5],[1,1],[0,2]]
  };
  const ARR = {
    menu:     { th:'A', bpm:80,  lead:'zheng', acc:'arp',   perc:'block' },
    terraces: { th:'A', bpm:88,  lead:'zheng', acc:'arp',   perc:'block' },
    bamboo:   { th:'A', bpm:96,  lead:'dizi',  acc:'arp',   perc:'block' },
    river:    { th:'B', bpm:116, lead:'erhu',  acc:'bass',  perc:'drum' },
    peaks:    { th:'A', bpm:76,  lead:'pipa',  acc:'drone', perc:'gong' },
    wall:     { th:'B', bpm:108, lead:'dizi',  acc:'bass',  perc:'drum' },
    palace:   { th:'B', bpm:132, lead:'erhu',  acc:'bass',  perc:'festival' },
    mountain: { th:'A', bpm:98,  lead:'dizi',  acc:'arp',   perc:'drum' },
    city:     { th:'B', bpm:120, lead:'dizi',  acc:'bass',  perc:'festival' },
    ice:      { th:'A', bpm:92,  lead:'pipa',  acc:'arp',   perc:'block' },
    hills:    { th:'B', bpm:112, lead:'zheng', acc:'bass',  perc:'drum' },
    dunes:    { th:'B', bpm:92,  lead:'dizi',  acc:'drone', perc:'drum' }
  };
  let cur = 'menu', step = 0, next = 0, mi = 0, left = 0;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : .8; master.connect(ctx.destination);
    music = ctx.createGain(); music.gain.value = .38 * A11Y.get('music') / 100; music.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = .6 * A11Y.get('fx') / 100; sfx.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function osc(type, fr, t, end, out, g) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(fr, t); o.connect(g); g.connect(out); o.start(t); o.stop(end); return o; }
  function noise(t, dur, type, freq, vol, out) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = freq;
    const g = ctx.createGain(); env(g, t, .005, vol, dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .05);
  }
  const I = {
    zheng(fr, t, dur, v = .25, out = music) { // plucked zither with a little bend
      for (const [m, a, d] of [[1, v, 1.4], [2, v * .35, .6], [3, v * .12, .3]]) { const g = ctx.createGain(); env(g, t, .004, a, d); const o = osc(m === 1 ? 'triangle' : 'sine', fr * m * 1.012, t, t + d + .1, out, g); o.frequency.exponentialRampToValueAtTime(fr * m, t + .06); }
    },
    pipa(fr, t, dur, v = .16) { const n = Math.max(2, Math.round(dur * 10)); for (let i = 0; i < n; i++) I.zheng(fr, t + i * dur / n, .2, v * (i ? .6 : 1)); },
    dizi(fr, t, dur, v = .16, out = music) {
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .06); g.gain.setValueAtTime(v * .85, t + Math.max(.07, dur - .08)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .05);
      const o = osc('sine', fr * 2, t, t + dur + .1, out, g); const o2 = osc('triangle', fr * 2, t, t + dur + .1, out, g);
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = fr * .02; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); l.start(t); l.stop(t + dur + .1);
      noise(t, .08, 'bandpass', fr * 4, v * .25, out);
    },
    erhu(fr, t, dur, v = .12, out = music) {
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2200; fl.Q.value = 2; fl.connect(out);
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .08); g.gain.setValueAtTime(v, t + Math.max(.09, dur - .06)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .08);
      const o = osc('sawtooth', fr * .97, t, t + dur + .1, fl, g); o.frequency.exponentialRampToValueAtTime(fr, t + .09);
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.value = fr * .012; l.connect(lg); lg.connect(o.frequency); l.start(t + .1); l.stop(t + dur + .1);
    },
    drum(t, v = .5, out = music) { const g = ctx.createGain(); env(g, t, .003, v, .35); const o = osc('sine', 130, t, t + .45, out, g); o.frequency.exponentialRampToValueAtTime(48, t + .3); noise(t, .06, 'lowpass', 900, v * .3, out); },
    block(t, v = .14, out = music) { const g = ctx.createGain(); env(g, t, .002, v, .06); osc('sine', 980, t, t + .1, out, g); },
    gong(t, v = .22, out = music) { for (const [fr, a] of [[180, 1], [263, .6], [377, .45], [491, .3], [620, .2]]) { const g = ctx.createGain(); env(g, t, .01, v * a, 3); const o = osc('sine', fr, t, t + 3.2, out, g); o.frequency.exponentialRampToValueAtTime(fr * .97, t + 3); } noise(t, .4, 'bandpass', 1500, v * .2, out); },
    cymbal(t, v = .12, out = music) { noise(t, .3, 'highpass', 6000, v, out); }
  };
  function tick() {
    if (!ctx) return;
    const a = ARR[cur], th = THEMES[a.th], spb = 60 / a.bpm, e = spb / 2;
    while (next < ctx.currentTime + .25) {
      const t = next, s = step % 8;
      if (left <= 0.001) { const [n, b] = th[mi % th.length]; mi++; left = b; I[a.lead](f(n), t, b * spb * .95); }
      left -= .5;
      if (a.acc === 'arp' && s % 2 === 0) I.zheng(f([-5, -3, 0, -2][(s / 2) | 0]), t, .4, .09);
      if (a.acc === 'bass' && (s === 0 || s === 4)) I.zheng(f(s ? -3 : -5), t, .5, .16);
      if (a.acc === 'drone' && s === 0 && step % 16 === 0) I.erhu(f(-5), t, spb * 7.5, .05);
      if (a.perc === 'block' && s % 2 === 0) I.block(t, s === 0 ? .14 : .07);
      if (a.perc === 'drum') { if (s === 0 || s === 4) I.drum(t, .45); if (s === 6 || s === 7) I.drum(t, .18); }
      if (a.perc === 'gong' && s === 0 && step % 32 === 0) I.gong(t, .16);
      if (a.perc === 'festival') { if (s % 2 === 0) I.drum(t, s === 0 ? .5 : .25); if (s === 2 || s === 6) I.cymbal(t, .08); if (s === 0 && step % 32 === 0) I.gong(t, .18); }
      step++; next += e;
    }
  }
  let file = null, heardId = '';
  function playFile(src) { if (file && file.dataset.src === src) return; stopFile(); file = new Audio(src + (new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3')); file.dataset.src = src; file.loop = true; file.volume = muted ? 0 : .5 * A11Y.get('music') / 100; file.play().catch(() => {}); }
  function stopFile() { if (file) { file.pause(); file = null; } }
  function play(id) {
    if (id !== heardId) { heardId = id; A11Y.heard('music:' + id); }
    const ext = typeof ASSETS !== 'undefined' && ASSETS.music(id);
    if (ext) { stop(); playFile(ext); return; } stopFile();
    init(); if (!ctx) return;
    if (id !== cur || !timer) { cur = ARR[id] ? id : 'menu'; mi = 0; left = 0; step = 0; next = ctx.currentTime + .08; }
    if (!timer) timer = setInterval(tick, 40);
  }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function fx(kind, n = 1) {
    A11Y.heard(kind);
    const ext = typeof ASSETS !== 'undefined' && ASSETS.sfx(kind);
    if (ext) { if (!muted) { const a = ext.cloneNode(); a.volume = .7 * A11Y.get('fx') / 100; a.play().catch(() => {}); } return; }
    if (!ctx || muted) return; const t = ctx.currentTime + .01;
    if (kind === 'jump') { I.zheng(f(5), t, .2, .14, sfx); I.zheng(f(7), t + .05, .2, .1, sfx); }
    if (kind === 'coin') { I.zheng(f(8), t, .2, .18, sfx); I.zheng(f(10), t + .07, .2, .14, sfx); }
    if (kind === 'card') { [5, 7, 8, 10, 12].forEach((n, i) => I.zheng(f(n), t + i * .07, .3, .14, sfx)); }
    if (kind === 'splash') noise(t, .35, 'lowpass', 1400, .35, sfx);
    if (kind === 'rumble') { noise(t, .9, 'lowpass', 220, .5, sfx); I.drum(t, .35, sfx); I.drum(t + .22, .3, sfx); }
    if (kind === 'wind') noise(t, 1.5, 'bandpass', 700, .22, sfx);
    if (kind === 'bump') { I.drum(t, .5, sfx); }
    if (kind === 'power') { I.gong(t, .16, sfx); noise(t, .5, 'bandpass', 900, .15, sfx); }
    if (kind === 'sprint') { noise(t, .45, 'bandpass', 1800, .22, sfx); [7, 9, 12].forEach((n, i) => I.zheng(f(n), t + i * .05, .15, .1, sfx)); }
    if (kind === 'cheer') { for (let i = 0; i < 10; i++) noise(t + i * .03 + Math.random() * .05, .12, 'bandpass', 1200 + Math.random() * 900, .18, sfx); [5, 8, 10, 12].forEach((n, i) => I.zheng(f(n), t + .1 + i * .06, .2, .12, sfx)); }
    if (kind === 'go') { I.gong(t, .35, sfx); }
    if (kind === 'cue') { for (const d of [0, .09]) { const g = ctx.createGain(); env(g, t + d, .004, .5, .07); osc('square', 1760, t + d, t + d + .1, sfx, g); } }
    if (kind === 'beep') { I.block(t, .3, sfx); }
    // for Nian's towers (js/niantowers.js)
    if (kind === 'bang') { noise(t, .09, 'highpass', 1500, .6, sfx); noise(t, .45, 'lowpass', 420, .7, sfx); I.drum(t, .55, sfx); }
    if (kind === 'crack') noise(t, .07, 'bandpass', 1900, .4, sfx);
    if (kind === 'whoosh') noise(t, .38, 'bandpass', 1100, .2, sfx);
    // for Raise a zodiac animal (js/raise-play.js). n is the pitch of the voice.
    if (kind === 'drum') I.drum(t, .9, sfx);
    if (kind === 'gong') I.gong(t, .5, sfx);
    if (kind === 'cymbal') { I.cymbal(t, .5, sfx); I.cymbal(t + .05, .3, sfx); }
    if (kind === 'munch') { noise(t, .07, 'bandpass', 1500, .5, sfx); noise(t + .09, .06, 'bandpass', 1000, .35, sfx); }
    if (kind === 'kick') { I.block(t, .35, sfx); I.zheng(f(6 + n), t, .2, .18, sfx); }
    if (kind === 'rub') noise(t, .1, 'bandpass', 2600 + Math.random() * 900, .12, sfx);
    if (kind === 'pop') { const g = ctx.createGain(); env(g, t, .004, .35, .09); const o = osc('sine', 420, t, t + .12, sfx, g); o.frequency.exponentialRampToValueAtTime(1100, t + .08); }
    if (kind === 'voice' || kind === 'aww') { const g = ctx.createGain(), up = kind === 'voice'; env(g, t, .02, .22, up ? .2 : .4); const o = osc('triangle', 420 * n, t, t + .5, sfx, g); o.frequency.exponentialRampToValueAtTime(420 * n * (up ? 1.6 : .7), t + (up ? .14 : .35)); }
    if (kind === 'sleep') [7, 5, 3, 0].forEach((n, i) => I.zheng(f(n), t + i * .28, .5, .13, sfx));
    if (kind === 'finish') { I.gong(t, .4, sfx); for (let i = 0; i < 18; i++) noise(t + .3 + i * .06 + Math.random() * .04, .05, 'highpass', 2500, .25, sfx); }
  }
  function setMuted(m) { muted = m; try { localStorage.setItem('gr-muted', m ? '1' : '0'); } catch (e) {} if (master) master.gain.value = m ? 0 : .8; if (file) file.volume = m ? 0 : .5 * A11Y.get('music') / 100; }
  A11Y.on(s => { if (music) music.gain.value = .38 * s.music / 100; if (sfx) sfx.gain.value = .6 * s.fx / 100; if (file && !muted) file.volume = .5 * s.music / 100; });
  return { play, stop, fx, init, setMuted, get muted() { return muted; } };
})();
