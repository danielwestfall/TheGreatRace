// The Language and Accessibility buttons in the top bar, and every setting behind them.
// Settings stay in this browser (localStorage, key gr-a11y). The first line of index.html applies them before the page draws.
const A11Y = (() => {
  const DEF = { size: 100, space: false, font: false, motion: null, speed: 100, gentle: false, autoPower: false, autoJump: false, cue: false, places: false, noKeys: false, captions: false, music: 100, fx: 100, nspeed: 100, pad: 0 };
  const PADS = ['auto', 'split', 'left', 'right', 'above', 'below']; // where the race buttons are: set.pad is a place in this list
  const root = document.documentElement, subs = [], device = matchMedia('(prefers-reduced-motion: reduce)');
  const NUM = { size: [100, 200], speed: [50, 100], music: [0, 100], fx: [0, 100], nspeed: [60, 100], pad: [0, 5] };
  const clean = v => { const o = Object.assign({}, DEF); if (v && typeof v === 'object') for (const k of Object.keys(DEF)) { if (NUM[k]) { if (Number.isFinite(v[k])) o[k] = Math.min(NUM[k][1], Math.max(NUM[k][0], v[k])); } else if (typeof v[k] === 'boolean') o[k] = v[k]; } return o; };
  let set = clean(); try { set = clean(JSON.parse(localStorage.getItem('gr-a11y') || '{}')); } catch (e) {}
  const slim = () => innerWidth <= (set.size > 100 ? 9 * set.size : 760) || innerHeight <= 500; // only one row stays in view on small screens
  const calm = () => set.motion == null ? device.matches : set.motion;
  function apply() {
    root.style.setProperty('--ts', set.size / 100); root.dataset.motion = calm() ? 'less' : 'full';
    set.space ? root.dataset.space = 'wide' : delete root.dataset.space; set.font ? root.dataset.font = 'easy' : delete root.dataset.font;
    root.dataset.bar = slim() ? 'slim' : 'full'; root.dataset.pad = PADS[set.pad] || 'auto';
    subs.forEach(f => f(set));
  }
  function put(k, v) { set = clean(Object.assign({}, set, { [k]: v })); try { localStorage.setItem('gr-a11y', JSON.stringify(set)); } catch (e) {} apply(); }
  device.addEventListener?.('change', apply); addEventListener('resize', () => { const b = slim() ? 'slim' : 'full'; if (root.dataset.bar !== b) root.dataset.bar = b; });

  // Time for races and timed games: slower when asked, and stopped while a panel is open.
  let open = null, vt = 0, vl = performance.now();
  const speed = () => open ? 0 : set.speed / 100;
  const clock = () => { const n = performance.now(); vt += Math.min(250, n - vl) * speed(); vl = n; return vt; }; // milliseconds

  // Captions for sounds
  const SAYS = { wind: 'Wind blowing', rumble: 'Rumbling behind you', splash: 'Splash', coin: 'Chime', card: 'Rising chimes', bump: 'Thump', power: 'Gong and wind', sprint: 'Whoosh', cheer: 'The crowd cheers', beep: 'Tick', go: 'Big gong', finish: 'Gong and firecrackers', cue: 'High note: jump!',
    chime: 'Chime', low: 'Low note', tick: 'Tick', drum: 'Drum', cym: 'Cymbals', gong: 'Gong', click: 'Click', sticks: 'Sticks clatter', bang: 'Bang!', crack: 'Crack', whoosh: 'Whoosh', match: 'A match is struck', fizz: 'Fizz', 'music:river': '\u266a Fast drums and fiddle', 'music:palace': '\u266a Festival drums', 'music:peaks': '\u266a Slow lute and gongs', 'music:wall': '\u266a Flute and drums', 'music:bamboo': '\u266a Flute and zither', 'music:terraces': '\u266a Gentle zither', 'music:ice': '\u266a Bright lute and zither', 'music:hills': '\u266a Zither and drums', 'music:dunes': '\u266a Slow flute and drums' };
  let capT = 0;
  function heard(kind) { if (!set.captions || !SAYS[kind]) return; const el = document.getElementById('captions'); if (!el) return; el.textContent = kind.startsWith('music:') ? SAYS[kind] : '[' + SAYS[kind] + ']'; el.hidden = false; clearTimeout(capT); capT = setTimeout(() => { el.hidden = true; }, 1600); }

  // Which language is this name in? Screen readers use it to pick the right voice.
  function langOf(t, telling) {
    if (/[\u0E00-\u0E7F]/.test(t)) return telling === 'tai' ? 'nod' : 'th'; if (/[\u0F00-\u0FFF]/.test(t)) return 'bo'; if (/[\u0900-\u097F]/.test(t)) return 'ne'; if (/[\u0B80-\u0BFF]/.test(t)) return 'ta'; if (/[\uAC00-\uD7AF]/.test(t)) return 'ko'; if (/[\u3041-\u30FF]/.test(t)) return 'ja';
    if (/[\u0400-\u052F]/.test(t)) return /[қңғәіұһ]/i.test(t) || telling === 'kz' ? 'kk' : 'mn';
    if (/[\u3400-\u9FFF]/.test(t)) return telling === 'jp' ? 'ja' : 'zh'; if (telling === 'vn' && /^[\p{Script=Latin}\s,.!'’-]+$/u.test(t)) return 'vi'; return '';
  }
  // data-tl on a block says which telling its words come from; without it, the telling in use counts. (正月 is Japanese in one block and Chinese in another.)
  const tellAt = el => { const b = el.closest('[data-tl]'); return b ? b.dataset.tl : root.dataset.telling || ''; };
  const stamp = el => { if (!el.lang) { const l = langOf(el.textContent, tellAt(el)); if (l) el.lang = l; } };
  // Names in another script inside a sentence, such as Seollal (설날), are wrapped in <bdi class="nl" lang="ko">. js/i18n.js reads straight through these.
  const RUN = '\u0400-\u052F\u0900-\u097F\u0B80-\u0BFF\u0E00-\u0E7F\u0F00-\u0FFF\u3041-\u30FF\uAC00-\uD7AF', HANZI = '\u3005\u3400-\u9FFF';
  const runs = s => new RegExp('[' + s + '](?:[' + s + '\\s\u3001\u3002\uFF0C\uFF01\uFF1F\u300C\u300D\u30FB]*[' + s + '])?', 'g'), ALLRUN = runs(RUN + HANZI), NOHAN = runs(RUN), some = new RegExp('[' + RUN + HANZI + ']');
  function wrapNames(box) {
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) if (some.test(w.currentNode.data)) list.push(w.currentNode);
    for (const n of list) { const p = n.parentElement; if (!p || p.closest('svg,option,textarea,script,style,title,.nl')) continue;
      const around = (p.closest('[lang]') || root).lang.split('-')[0], zh = /^(zh|yue|nan)$/.test(around), out = []; let at = 0; // on a Chinese page, Chinese characters are not a foreign name
      for (const m of n.data.matchAll(zh ? NOHAN : ALLRUN)) { const l = langOf(m[0], tellAt(p)); if (!l || l === around) continue; const b = document.createElement('bdi'); b.className = 'nl'; b.lang = l; b.textContent = m[0]; out.push(n.data.slice(at, m.index), b); at = m.index + m[0].length; }
      if (out.length) n.replaceWith(...out, n.data.slice(at)); }
  }
  // The language of a text that is mostly in another script, or ''. For whole texts that cannot be split, such as a choice in a menu.
  const mostly = (t, el) => (t.match(/[A-Za-z]/g) || []).length < (t.match(new RegExp('[' + RUN + HANZI + ']', 'g')) || []).length ? langOf(t, el ? tellAt(el) : '') : '';

  // ---- the keyboard's place. A control that is drawn again is a new element, so the focus would fall back to the top of the page.
  const here = e => !!e && e !== document.body && e.isConnected && !e.disabled && e.offsetParent !== null;
  // How to find the same control again: by its id, its data- names or where it links to.
  const address = e => !e || e === document.body ? '' : e.id ? '#' + CSS.escape(e.id) : (a => a.length ? e.tagName.toLowerCase() + a.map(x => '[' + x.name + '="' + CSS.escape(x.value) + '"]').join('') : '')([...e.attributes].filter(x => (x.name.startsWith('data-') && x.name !== 'data-l10n') || x.name === 'href'));
  // If the focus is nowhere, puts it on the first of these (elements or selectors) that is on the page.
  function land(...to) {
    if (here(document.activeElement)) return;
    for (const t of to) { const e = typeof t === 'string' ? t && [...document.querySelectorAll(t)].find(here) : t; if (!here(e)) continue;
      if (!e.matches('a[href],button,input,select,textarea,summary,[tabindex]')) e.tabIndex = -1; e.focus({ preventScroll: e.matches('canvas,h1,h2,h3') }); return; }
  }
  // Draws a part of the page again. If the focus was in it, it goes back to the same control, or to the first of `next`.
  function hold(box, draw, ...next) { const a = document.activeElement, was = box && a !== document.body && box.contains(a), at = was ? address(a) : ''; draw(); if (was) land(at, ...next); }

  // Languages. A language is offered only when all of its words are in place; the rest are listed as on the way.
  // A language that is still being checked (DRAFT in js/i18n.js) opens only from its link, for example ?lang=zh-Hans.
  const READY = L10N.names().map(id => [id, L10N.NAMES[id]]), COMING = [['zh-Hans', '简体中文'], ['yue-Hant', '廣東話'], ['nan-Hant', '福建話'], ['nan-Hant-TW', '臺語'], ['ms', 'Bahasa Melayu'], ['ta', 'தமிழ்'], ['th', 'ไทย'], ['vi', 'Tiếng Việt'], ['ko', '한국어'], ['ja', '日本語'], ['kk', 'Қазақша'], ['mn', 'Монгол'], ['bo', 'བོད་སྐད།']].filter(([id]) => !READY.some(r => r[0] === id));

  const $ = s => document.querySelector(s);
  const check = (k, label, note) => '<label class="a-check"><input type="checkbox" data-k="' + k + '"><span><b>' + label + '</b>' + (note ? '<span class="small">' + note + '</span>' : '') + '</span></label>';
  const pick = (k, label, opts) => '<label class="a-row"><b>' + label + '</b><select data-k="' + k + '">' + opts.map(([v, n]) => '<option value="' + v + '">' + n + '</option>').join('') + '</select></label>';
  const slide = (k, label) => '<label class="a-row"><b>' + label + '</b><input type="range" min="0" max="100" step="10" data-k="' + k + '"></label>';
  const PANEL = '<h2 id="a-h" tabindex="-1">Accessibility</h2><p class="small">Changes apply straight away and are kept on this device only. None of them affects your stars, stickers or scores.</p>' +
    '<fieldset><legend>Looks</legend><div id="a-theme"></div>' + pick('size', 'Text size', [[100, 'Normal'], [125, 'Large'], [150, 'Larger'], [200, 'Largest']]) + check('space', 'More space between letters and lines') + check('font', 'Easy-to-read letters', 'Uses Atkinson Hyperlegible, made so that similar letters are hard to mix up.') + check('motion', 'Reduce motion', 'Starts with your device\u2019s own setting.') + '</fieldset>' +
    '<fieldset><legend>Race help</legend>' + pick('speed', 'Speed of races and timed games', [[100, 'Normal'], [85, 'A little slower'], [70, 'Slower'], [50, 'Half speed']]) + pick('pad', 'Where the race buttons are', [[0, 'Automatic'], [1, 'On both sides'], [2, 'On the left'], [3, 'On the right'], [4, 'Above the race'], [5, 'Below the race']]) + check('gentle', 'Nothing slows me down', 'Rocks, puddles and whirlpools have no effect, and the wind carries you over every gap.') + check('autoPower', 'Use my powers for me', 'Then you only need one button: jump.') + check('autoJump', 'Jump for me', 'With both of these on, the race plays with no buttons at all.') + check('noKeys', 'Turn off the letter keys in races', 'Space, Enter, Shift and the arrow keys still work. With two players, Player 1 sprints with Enter.') + '</fieldset>' +
    '<fieldset><legend>Sound and speech</legend>' + slide('music', 'Music') + slide('fx', 'Sound effects') + '<label class="a-check"><input type="checkbox" id="a-nar"><span><b>Narrator reads the story aloud</b></span></label>' + pick('nspeed', 'Narrator speed', [[100, 'Normal'], [80, 'Slower'], [60, 'Slowest']]) + check('captions', 'Captions for sounds') + check('cue', 'High note when it is time to jump', 'Plays just before each rock, puddle, whirlpool and gap.') + check('places', 'Tell me my place during the race', 'For screen readers: says when your place changes.') + '</fieldset>' +
    '<p class="row a-end"><button class="btn" type="button" data-close>Done</button> <button class="btn ghost" type="button" id="a-reset">Reset these settings</button></p><p class="sr" role="status" id="a-said"></p>';
  const LANGP = '<h2 id="l-h" tabindex="-1">Language</h2><fieldset><legend>Read the site in</legend>' + READY.map(([id, n], i) => '<label class="a-check"><input type="radio" name="lang" value="' + id + '"' + (id === L10N.text ? ' checked' : '') + '><span lang="' + id + '"><b>' + n + '</b>' + (L10N.DRAFT.includes(id) ? '<span class="small">' + (id === 'zh-Hans' ? '试' : '試') + '用版</span>' : '') + '</span></label>').join('') + '</fieldset>' +
    (READY.length > 1 ? '<fieldset><legend>Two languages at once</legend><label class="a-row"><b>Second language, written underneath</b><select id="l-second"><option value="">None</option>' + READY.map(([id, n]) => '<option value="' + id + '" lang="' + id + '">' + n + '</option>').join('') + '</select></label><p class="small">In stories, stage cards and page text. The race itself shows one language, as there is no time to read two.</p>' +
    '<label class="a-row"><b>Narrator speaks</b><select id="l-voice"><option value="">Same as the page</option>' + READY.map(([id, n]) => '<option value="' + id + '" lang="' + id + '">' + n + '</option>').join('') + '</select></label><p class="small" id="l-novoice" role="status"></p></fieldset>' : '') +
    (READY.length > 1 ? '<p class="small">The page changes as soon as you choose. Press Done to keep it. If you close this menu any other way, it goes back to how it was.</p>' : '') +
    '<h3>On the way</h3><p class="langs">' + COMING.map(([id, n]) => '<span lang="' + id + '">' + n + '</span>').join('') + '</p><p>We translate with AI first. Each language opens here once a fluent reader has checked it. If you read one of these, <a href="#translations" id="l-try">try the first drafts and tell us what to correct</a>.</p><p class="row a-end"><button class="btn" type="button" data-close id="l-done"><span aria-hidden="true">\u2713</span> Done</button></p><p class="sr" role="status" id="l-said"></p>';
  // Choosing a language changes the whole page at once, this menu too. Done keeps it; any other way of closing puts back
  // what was there when the menu opened. So nobody has to find a button in a language they cannot read.
  function langPanel() {
    const dl = $('#dlg-lang'), s = $('#l-second'), v = $('#l-voice'), radio = id => dl.querySelector('input[name=lang][value="' + id + '"]'), pick = () => dl.querySelector('input[name=lang]:checked').value;
    const now = () => ({ text: L10N.text, second: L10N.second, voice: L10N.voice }); let saved = now(), done = false, bar = null;
    const look = () => { // the button in the top bar, the yellow bar and the menu follow the language in use
      const n = $('#lang-btn'), nm = L10N.NAMES[L10N.text]; n.querySelector('span').textContent = nm; n.setAttribute('aria-label', 'Language: ' + nm);
      if (bar) { bar.remove(); bar = null; } if (L10N.draft) { bar = document.createElement('p'); bar.className = 'draft'; bar.innerHTML = 'This translation was made with AI and is still being checked, and some pages are in English. Spotted a wrong word? <a href="mailto:hello@greatzodiacrace.com?subject=' + encodeURIComponent('The Great Race: \u7ffb\u8bd1') + '">Tell us</a>.'; $('main').before(bar); }
      radio(L10N.text).checked = true; if (!s) return; s.value = L10N.second; v.value = L10N.voice; s.querySelectorAll('option').forEach(o => { o.disabled = o.value === L10N.text; });
      $('#l-novoice').textContent = NARRATE.available && !NARRATE.has(L10N.speak) ? 'This device has no voice for that language, so the narrator will be silent. The words are still on the screen.' : '';
    };
    const swap = async o => { const ok = await L10N.use(o); look(); $('#l-said').textContent = ok ? L10N.NAMES[L10N.text] : 'That language could not be fetched. Check your connection and try again.'; };
    dl.addEventListener('change', () => swap({ text: pick(), second: s ? s.value : '', voice: v ? v.value : '' }));
    $('#l-try').addEventListener('click', () => dl.close());
    $('#l-done').addEventListener('click', () => { done = true; });
    dl.addEventListener('close', () => { if (done) { L10N.keep(); saved = now(); } else if (JSON.stringify(saved) !== JSON.stringify(now())) L10N.use(saved).then(look); done = false; });
    look();
  }

  function fill() {
    document.querySelectorAll('#dlg-a11y [data-k]').forEach(e => { const v = e.dataset.k === 'motion' ? calm() : set[e.dataset.k]; if (e.type === 'checkbox') e.checked = v; else e.value = v; });
    $('#a-nar').checked = NARRATE.on;
  }
  function show(id, btn) {
    const d = $('#' + id); if (d.open) return; if (id === 'dlg-a11y') fill(); clock(); open = d; NARRATE.stop();
    dispatchEvent(new Event('a11y:open')); d.showModal(); d.scrollTop = 0; d.querySelector('h2').focus();
    d.addEventListener('close', () => { clock(); open = null; dispatchEvent(new Event('a11y:close')); btn && btn.focus({ preventScroll: true }); }, { once: true });
  }
  function start() {
    for (const [id, h, html] of [['dlg-a11y', 'a-h', PANEL], ['dlg-lang', 'l-h', LANGP]]) {
      const d = document.createElement('dialog'); d.id = id; d.className = 'panel'; d.setAttribute('aria-labelledby', h); d.innerHTML = '<button class="x" type="button" data-close aria-label="Close">\u00d7</button>' + html; document.body.append(d);
      d.addEventListener('keydown', e => e.stopPropagation()); // keys typed here never steer the race behind
      d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    }
    const th = $('#themepick'); if (th) $('#a-theme').append(th); // the Colours menu lives here now; the footer opens this panel
    document.addEventListener('click', e => { const b = e.target.closest('[data-panel]'); if (b) show(b.dataset.panel, b); });
    $('#dlg-a11y').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; put(k, e.target.type === 'checkbox' ? e.target.checked : +e.target.value); });
    $('#dlg-a11y').addEventListener('change', e => { if (e.target.dataset.k === 'fx') AUDIO.fx('coin'); if (e.target.id === 'a-nar') { NARRATE.set(e.target.checked); dispatchEvent(new Event('a11y:narrator')); } });
    $('#a-reset').addEventListener('click', () => { set = clean(); try { localStorage.removeItem('gr-a11y'); } catch (e) {} const t = $('#theme'); t.value = ''; t.dispatchEvent(new Event('change')); apply(); fill(); $('#a-said').textContent = 'Settings are back to normal.'; });
    // The menu is one row that scrolls sideways on small screens: the link with the focus is always brought into view.
    { const nav = $('header.top nav'); if (nav) nav.addEventListener('focusin', e => e.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })); }
    const hd = $('header.top'), bar = $('.bar'), size = () => { const r = (root.dataset.bar === 'slim' ? bar : hd).getBoundingClientRect(); root.style.setProperty('--bar', Math.round(r.height) + 'px'); }; new ResizeObserver(size).observe(hd); new ResizeObserver(size).observe(bar); subs.push(size);
    new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches('.han,.nat')) stamp(n); n.querySelectorAll('.han,.nat').forEach(stamp); wrapNames(n); } else if (n.nodeType === 3 && some.test(n.data) && n.parentElement) wrapNames(n.parentElement); }).observe(document.body, { childList: true, subtree: true }); document.querySelectorAll('.han,.nat').forEach(stamp); wrapNames(document.body);
    langPanel(); apply();
  }
  apply();
  // True for a letter or number key that the person has turned off, because speech input can type it by accident.
  const quiet = e => set.noKeys && /^(Key[A-Z]|Digit\d|Numpad\d)$/.test(e.code);
  return { get: k => set[k], put, quiet, on: f => { subs.push(f); f(set); }, calm, speed, clock, heard, start, langOf, mostly, here, address, land, hold, get open() { return !!open; } };
})();
