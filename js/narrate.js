// Storybook narration. Plays a recorded file from audio/narration/<key>.mp3 when one exists,
// otherwise reads aloud with the device's speech voices, preferring Singaporean English (en-SG).
// List the keys of recorded files here, e.g. ['rat-intro', 'rat-end'], once they are added.
const RECORDED = [];
const NARRATE = (() => {
  let on = true, voice = null, cur = null;
  try { on = localStorage.getItem('gr-narrate') !== '0'; } catch (e) {}
  const ss = window.speechSynthesis;
  function pickVoice() {
    if (!ss) return; const vs = ss.getVoices(); if (!vs.length) return;
    const by = f => vs.find(f);
    voice = by(v => /en[-_]SG/i.test(v.lang) && /natural|online/i.test(v.name)) || by(v => /en[-_]SG/i.test(v.lang)) || by(v => /singapore/i.test(v.name))
      || by(v => /en[-_](MY|IN|GB)/i.test(v.lang)) || by(v => /^en/i.test(v.lang)) || vs[0];
  }
  if (ss) { pickVoice(); ss.addEventListener?.('voiceschanged', pickVoice); }
  function stop() { if (cur) { cur.pause(); cur = null; } if (ss) ss.cancel(); }
  function tts(text, done) {
    if (!ss) { done && done(); return; } const u = new SpeechSynthesisUtterance(text);
    if (done) { u.onend = done; u.onerror = done; }
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-SG';
    u.rate = .92; u.pitch = 1.05; ss.speak(u);
  }
  // done (optional) is called when the line has finished being read, or straight away if nothing will be read.
  function say(key, text, done) {
    stop(); if (!on) { done && done(); return; }
    const rec = typeof ASSETS !== 'undefined' && ASSETS.narration(key);
    if (!rec && !RECORDED.includes(key)) { tts(text, done); return; }
    const a = new Audio(rec ? rec + (new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3') : 'audio/narration/' + key + '.mp3'); cur = a; if (done) a.onended = done;
    a.play().catch(() => { if (cur === a) { cur = null; tts(text, done); } });
  }
  function set(v) { on = v; try { localStorage.setItem('gr-narrate', v ? '1' : '0'); } catch (e) {} if (!v) stop(); }
  return { say, stop, set, get on() { return on; }, get voiceName() { return voice ? voice.name + ' (' + voice.lang + ')' : ''; }, get available() { return !!ss; } };
})();
