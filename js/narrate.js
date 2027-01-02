// Storybook narration. Plays a recording when assets/manifest.json lists one for the line, otherwise reads the line
// aloud with a voice stored on the device, preferring Singaporean English (en-SG). Online voices are never used,
// because they send the words being read to the company that makes the voice.
const NARRATE = (() => {
  let on = true, voice = null, cur = null, turn = 0;
  try { on = localStorage.getItem('gr-narrate') !== '0'; } catch (e) {}
  const ss = window.speechSynthesis;
  let LANG = L10N.speak; // the narrator's language, read again for every page
  function pickVoice(lang = L10N.speak) {
    voice = null; if (!ss) return; const vs = ss.getVoices().filter(v => v.localService && !/online/i.test(v.name)), by = f => vs.find(f);
    if (lang === 'zh-Hans') { voice = by(v => /^zh[-_](Hans[-_])?SG/i.test(v.lang)) || by(v => /^(zh|cmn)[-_](Hans[-_])?CN/i.test(v.lang)) || by(v => /^(zh|cmn)[-_](Hant[-_])?TW/i.test(v.lang)) || by(v => /^(zh|cmn)$/i.test(v.lang)) || null; return; } // Hong Kong voices speak Cantonese, so they are left out
    if (lang === 'yue-Hant') { voice = by(v => /^yue|^zh[-_](Hant[-_])?HK/i.test(v.lang)) || null; return; }
    if (/^nan/.test(lang)) { voice = by(v => /^nan/i.test(v.lang)) || null; return; } // Hokkien and Taiwanese: a Mandarin voice would read them wrongly
    voice = by(v => /en[-_]SG/i.test(v.lang)) || by(v => /singapore/i.test(v.name)) || by(v => /en[-_](MY|IN|GB)/i.test(v.lang)) || by(v => /^en/i.test(v.lang)) || null;
  }
  if (ss) { pickVoice(); ss.addEventListener?.('voiceschanged', () => pickVoice()); }
  function stop() { turn++; if (cur) { cur.pause(); cur = null; } if (ss) ss.cancel(); }
  async function tts(text, done) {
    const mine = turn;
    for (let i = 0; ss && !voice && i < 8; i++) { await new Promise(r => setTimeout(r, 120)); if (mine !== turn) return; pickVoice(); } // some browsers list their voices late
    if (!ss || !voice) { done && done(); return; }
    const u = new SpeechSynthesisUtterance(text);
    if (done) { u.onend = done; u.onerror = done; }
    u.voice = voice; u.lang = voice.lang; u.rate = .92 * A11Y.get('nspeed') / 100; u.pitch = 1.05; ss.speak(u);
  }
  // Lines that name the Goat, Sheep or Ram are recorded once for each: rat-end-goat, rat-end-sheep, rat-end-ram.
  // Recordings in another language have its code in front: zh-Hans/rat-end.
  const file = key => LANG === 'en' ? ASSETS.narration(key + '-' + YANG.form) || ASSETS.narration(key) : ASSETS.narration(LANG + '/' + key);
  // parts: one or more { key, text }, read one after another. Recordings are used only when every part has one, so
  // the voice never changes halfway. done (optional) is called at the end, or straight away if nothing is read.
  function say(parts, done) {
    stop(); if (!on) { done && done(); return; } if (LANG !== L10N.speak) { LANG = L10N.speak; pickVoice(); }
    if (LANG !== 'en') { parts = parts.map(p => ({ key: p.key, text: L10N.into(LANG, p.text) })); if (parts.some(p => p.text == null)) { done && done(); return; } } // no words in this language yet: stay quiet, never read English with a Chinese voice
    const mine = turn, rec = parts.map(p => file(p.key));
    const speak = i => tts(parts.slice(i).map(p => p.text).join(LANG === 'en' ? ' ' : ''), done);
    if (rec.some(r => !r)) { speak(0); return; }
    const ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3';
    const next = i => {
      if (mine !== turn) return; if (i >= rec.length) { cur = null; done && done(); return; }
      const a = cur = new Audio(rec[i] + ext); a.playbackRate = A11Y.get('nspeed') / 100; a.onended = () => next(i + 1);
      a.play().catch(() => { if (mine === turn && cur === a) { cur = null; speak(i); } });
    };
    next(0);
  }
  // One short Chinese wish, called out in a game. Only with a voice stored on the device; quiet when there is none.
  function call(text) {
    if (!on || !ss) return; pickVoice(L10N.speak === 'yue-Hant' ? 'yue-Hant' : 'zh-Hans'); const v = voice; pickVoice(); if (!v) return;
    stop(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .95 * A11Y.get('nspeed') / 100; u.pitch = 1.15; ss.speak(u);
  }
  function set(v) { on = v; try { localStorage.setItem('gr-narrate', v ? '1' : '0'); } catch (e) {} if (!v) stop(); }
  return { say, call, stop, set, get on() { return on; }, get voiceName() { return voice ? voice.name + ' (' + voice.lang + ')' : ''; }, has(lang) { pickVoice(lang); const v = !!voice; pickVoice(); return v; }, get available() { return !!ss; } };
})();
