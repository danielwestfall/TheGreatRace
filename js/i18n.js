// Languages. The site is written in English; each other language is a word list in js/lang/ that is keyed by the English
// text. This file swaps the words on the page, in the pictures and in the race as they appear, so the rest of the code
// stays in one language. Anything that has no translation yet stays in English and is marked lang="en".
//
//   text   = the language on screen            second = an optional second language, written smaller underneath
//   voice  = the narrator's language, '' for the same as the text.     All kept on this device only (localStorage, key gr-lang)
//
// A word list calls L10N.add(id, { english: translation }, [[/pattern/, (match, T) => translation]]).
//   {N} stands for Goat, Sheep or Ram (羊 is all three).   {0}, {1}... stand for links, buttons or bold words inside a
//   sentence: move them to wherever the other language needs them.
const L10N = (() => {
  const NAMES = { en: 'English', 'zh-Hans': '简体中文', 'yue-Hant': '廣東話', 'nan-Hant': '福建話', 'nan-Hant-TW': '臺語' }, DRAFT = ['zh-Hans', 'yue-Hant', 'nan-Hant', 'nan-Hant-TW']; // DRAFT: no fluent reader has checked it yet
  // A language whose own list does not have a text borrows it from its BASE, and the page marks it with the base's code.
  const BASE = { 'yue-Hant': 'zh-Hant', 'nan-Hant': 'zh-Hant', 'nan-Hant-TW': 'zh-Hant' };
  const HERE = ((document.currentScript && document.currentScript.src) || 'js/').replace(/[^/]*$/, ''); // this folder, also from the pages in /tellings/
  const VER = ((document.currentScript && document.currentScript.src.match(/\?.*$/)) || [''])[0], root = document.documentElement;
  let set = {}; try { set = JSON.parse(localStorage.getItem('gr-lang')) || {}; } catch (e) {}
  const asked = new URLSearchParams(location.search).get('lang'); // ?lang=zh-Hans opens a language that is still being checked
  if (Object.prototype.hasOwnProperty.call(NAMES, asked)) { set = Object.assign({}, set, { text: asked, draft: set.draft || DRAFT.includes(asked) }); try { localStorage.setItem('gr-lang', JSON.stringify(set)); } catch (e) {} }
  const ok = l => Object.prototype.hasOwnProperty.call(NAMES, l) && (!DRAFT.includes(l) || set.draft === true);
  let text = ok(set.text) ? set.text : 'en', second = ok(set.second) && set.second !== text ? set.second : '', voice = ok(set.voice) ? set.voice : '';
  let rawInk = false; // true while drawing words that must stay as they are (the second language)
  const D = {}, P = {}, memo = {}, missing = new Map();

  const flat = s => s.replace(/\s+/g, ' ').trim(), latin = s => /[A-Za-z]{2}|\{N\}/.test(s), CJK = /[\u3000-\u303F\u3400-\u9FFF\uFF00-\uFFEF\u{20000}-\u{2FFFF}]/u;
  const yang = s => s.replace(/\b(Goat|Sheep|Ram)\b/g, '{N}');
  function add(id, words, patterns) { D[id] = D[id] || new Map(); for (const k of Object.keys(words)) D[id].set(yang(flat(k)), words[k]); P[id] = (P[id] || []).concat(patterns || []); memo[id] = new Map(); }
  // The translation of s, or null. Tries the whole text, the patterns, then sentence by sentence and list by list.
  function find(id, s, deep) {
    if (!D[id]) return null; const k = yang(flat(s)); if (!k) return null; const M = memo[id]; if (M.has(k)) return M.get(k);
    let r = D[id].has(k) ? D[id].get(k) : null; const T = x => { const v = find(id, x, (deep || 0) + 1); return v == null ? x : v; };
    if (r == null) for (const [re, f] of P[id]) { const m = k.match(re); if (m) { r = f(m, T); if (r != null) break; } }
    if (r == null && (deep || 0) < 3) {
      const part = k.split(/(?<=[.!?\u2026:][\u201d\u2019")]?)\s+/), got = []; // the longest runs of sentences that have a translation
      if (part.length > 1) { let i = 0; while (i < part.length) { let j = part.length - (i ? 0 : 1), v = null; for (; j > i; j--) { const x = part.slice(i, j).join(' '); v = latin(x) ? find(id, x, 3) : x; if (v != null) break; } if (v == null) break; got.push(v); i = j; } if (i === part.length) r = got.join(''); }
      if (r == null) for (const [cut, join] of [[/\s+\u00b7\s+/, ' \u00b7 '], [/\s+\u2192\s+/, ' \u2192 '], [/, | and /, '\u3001']]) {
        const a = k.split(cut); if (a.length < 2) continue; const b = a.map(x => latin(x) ? find(id, x, (deep || 0) + 1) : x); if (b.every(x => x != null)) { r = b.join(join); break; } } }
    if (M.size > 4000) M.clear(); if (r != null || !deep) M.set(k, r); return r; // a deep search gives up early, so its misses are not remembered
  }
  // The words, and the language they are really in.
  const say = (id, s) => { let r = find(id, s); if (r != null || !BASE[id]) return [r, id]; r = find(BASE[id], s); return [r, BASE[id]]; }, get = (id, s) => say(id, s)[0];
  // Words drawn in pictures, and anything else that wants a plain string.
  const T = s => { if (text === 'en' || rawInk || !s || !latin(s)) return s; const r = get(text, s); if (r == null) { miss(s); return s; } return r; };
  const sub = s => { if (!second) return ''; if (second === 'en') return get(text, s) == null ? '' : s; return get(second, s) || ''; };
  function miss(s, el) { const k = yang(flat(s)); if (latin(k) && !CJK.test(k) && !missing.has(k)) missing.set(k, el ? (el.closest('section,dialog,.ov,header,footer') || {}).id || '' : 'picture'); }

  // Breaks a text into lines that fit. Chinese has no spaces, so it may break after any character except before 。，！ and so on.
  function wrap(c, s, w) {
    const parts = s.match(/[\u{20000}-\u{2FFFF}\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF\u2014\u2026][\u3001\u3002\uFF0C\uFF01\uFF1F\uFF1A\uFF1B\u201d\u2019\uFF09\u300D\u300B\u2026\u2014]*|[^\s\u{20000}-\u{2FFFF}\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF]+|\s+/gu) || [], lines = []; let line = '';
    for (const p of parts) { if (/^\s+$/.test(p)) { if (line) line += ' '; continue; } if (line && c.measureText(line + p).width > w) { lines.push(line.trimEnd()); line = p; } else line += p; }
    if (line.trim()) lines.push(line.trimEnd()); return lines;
  }
  // How long a text takes to read, in English words.
  const words = s => (s.match(/[\u{20000}-\u{2FFFF}\u3400-\u9FFF]/gu) || []).length * .62 + (s.replace(/[\u3000-\uFFEF]/g, ' ').match(/\S+/g) || []).length;

  // ---- the page
  const SKIP = 'script,style,textarea,code,[data-l10n=off],[data-l10n=off] *', ATTR = ['aria-label', 'title', 'placeholder', 'alt'];
  const BLOCK = /^(P|H1|H2|H3|LI|LEGEND|BLOCKQUOTE)$/, was = new WeakMap(), wasA = new WeakMap(), before = new WeakMap(); // before: a sentence's English, read before its links are translated
  // was: how each changed element looked in English, so that a language can be taken off again without loading the page
  const nl = n => n.nodeType === 1 && n.classList.contains('nl'); // a name in its own script (js/a11y.js marks it): part of the sentence, not a child of its own
  const l2 = el => [...el.children].find(n => n.classList.contains('l2')), sig = (el, k) => k + (l2(el) ? '|2' : '');
  function key(el) { let i = 0; const kids = []; const k = [...el.childNodes].map(n => n.nodeType === 3 ? n.data : nl(n) ? n.textContent : n.nodeType === 1 && !n.classList.contains('l2') ? (kids.push(n), '{' + i++ + '}') : '').join(''); return [flat(k), kids]; }
  function rebuild(el, s, kids) { // the same child elements, moved to where the new sentence wants them
    const seen = new Set(), nodes = s.split(/(\{\d+\})/).map(x => { const m = x.match(/^\{(\d+)\}$/); if (m && kids[+m[1]]) { seen.add(+m[1]); return kids[+m[1]]; } return document.createTextNode(x); });
    kids.forEach((n, i) => { if (!seen.has(i)) nodes.push(n); }); el.replaceChildren(...nodes);
  }
  // An element in another language than the page says so, for screen readers.
  const mark = (el, l) => { el.lang = l; el.dataset.l10n = l; }, unmark = el => { if (el.dataset.l10n && el.dataset.l10n !== 'off') { el.removeAttribute('lang'); delete el.dataset.l10n; } };
  function one(el) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && latin(n.data)) || el.matches(SKIP)) return;
    const [k, kids] = key(el), had = was.get(el); if (had && had.out === sig(el, k)) return; // already done
    const nodes = [...el.childNodes].filter(n => n.nodeType !== 1 || !n.classList.contains('l2')).map(n => n.nodeType === 3 ? n.data : nl(n) ? n.textContent : n), plain = before.get(el) || flat(el.textContent), small = !el.closest('nav,.bar,.tchip,.wheel,.pad,table') && BLOCK.test(el.tagName);
    const [r, from] = text === 'en' ? [null, 'en'] : say(text, k); const two = small && second && !el.querySelector('.l2') ? (second === 'en' ? plain : kids.length ? null : get(second, k)) : null;
    if (r != null) { rebuild(el, r, kids); unmark(el); if (from !== text && !el.lang) mark(el, from); }
    else if (text !== 'en') { // no whole sentence: try each piece of text, then give up and say it is English
      let any = false; for (const n of [...el.childNodes]) if (n.nodeType === 3 && latin(n.data)) { const t = get(text, n.data); if (t != null) { n.data = n.data.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => (a && ' ') + t + (b && ' ')); any = true; } else miss(kids.length ? k : n.data, el); }
      if (!any && !el.lang && !el.closest('[lang]:not(html)')) mark(el, A11Y.mostly(el.textContent, el) || 'en');
    }
    if (two && (r != null || text === 'en')) { const b = document.createElement('span'); b.className = 'l2'; b.lang = second === 'en' ? 'en' : say(second, k)[1]; b.textContent = two; el.append(b); }
    before.delete(el); was.set(el, { nodes, out: sig(el, key(el)[0]) });
  }
  function attrs(el) { if (text === 'en') return; for (const a of ATTR) { const v = el.getAttribute(a); if (v && latin(v) && !(el.matches('.l2') || el.matches(SKIP))) { const r = get(text, v); if (r != null) { if (r !== v) { const o = wasA.get(el) || {}; o[a] = [v, r]; wasA.set(el, o); el.setAttribute(a, r); } } else miss(v, el); } } }
  function walk(el) { if (el.nodeType !== 1 || el.classList.contains('l2') || el.closest('.l2')) return; // children first, so a sentence moves finished links
    if (second && BLOCK.test(el.tagName) && el.children.length && !el.querySelector('.l2')) before.set(el, flat(el.textContent));
    for (const n of [...el.children]) walk(n); one(el); attrs(el); }
  const opt = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR };
  const eye = new MutationObserver(list => { const els = new Set(); for (const m of list) { if (m.type === 'attributes') { els.add(m.target); continue; } const t = m.target.nodeType === 3 ? m.target.parentElement : m.target; if (t && t.isConnected) els.add(t); m.addedNodes.forEach(n => n.nodeType === 1 && n.isConnected && els.add(n)); }
    for (const m of list) { const t = m.target; if (m.type === 'childList' && t.dataset && ![...m.addedNodes].some(nl)) unmark(t); }
    for (const e of els) if (![...els].some(o => o !== e && o.contains(e) && list.length < 60 && [...list].some(m => [...m.addedNodes].includes(o)))) walkSoft(e, list); eye.takeRecords(); });
  // An element whose own text changed is redone alone; new elements are walked in full.
  function walkSoft(e, list) { const fresh = list.some(m => m.type === 'childList' && [...m.addedNodes].some(n => n === e)); if (fresh) walk(e); else if (!e.closest('.l2')) { one(e); attrs(e); } }
  let name = null; // the page's title: [English, as shown]
  // Most titles are a page's heading and the name of the site. The heading is on the page, already translated, names and all.
  function heading(en) { if (root.dataset.title) return null; const m = en.match(/^(.+) \u00b7 (The Great Race)$/), h = m && document.querySelector('main > section:not([hidden]) h1'), s = h && was.get(h) ? read(h) : ''; return s && s !== m[1] ? s + ' \u00b7 ' + (get(text, m[2]) || m[2]) : null; }
  function title() { const t = document.querySelector('title'); if (!t || (name && t.textContent === name[1])) return; const en = t.textContent, r = text === 'en' ? null : heading(en) || get(text, en); name = [en, r == null ? en : r]; if (r != null) t.textContent = r; }
  // Someone who chose a language here wants that language, so the browser's own translator is asked to leave the page alone.
  // In English it may still translate the page, for readers of languages we do not have.
  function hands(offPage) {
    let m = document.querySelector('meta[name=google]');
    if (offPage) { root.setAttribute('translate', 'no'); root.classList.add('notranslate'); if (!m) { m = document.createElement('meta'); m.name = 'google'; m.content = 'notranslate'; document.head.append(m); } }
    else { root.removeAttribute('translate'); root.classList.remove('notranslate'); if (m) m.remove(); }
  }
  hands(text !== 'en'); // early, before a browser decides
  function on() { root.lang = text; hands(text !== 'en'); if (text !== 'en' || second) { walk(document.body); eye.observe(document.body, opt); } title(); }
  function off() { // everything back to English
    eye.disconnect(); eye.takeRecords();
    for (const el of [document.body, ...document.body.querySelectorAll('*')]) {
      const w = was.get(el), a = wasA.get(el);
      if (w && w.out === sig(el, key(el)[0])) { const x = l2(el), now = [...el.childNodes].filter(n => n !== x); if (now.length !== w.nodes.length || now.some((n, i) => n.nodeType === 3 ? n.data !== w.nodes[i] : n !== w.nodes[i])) el.replaceChildren(...w.nodes.filter(n => typeof n === 'string' || n.parentNode === el)); else if (x) x.remove(); }
      if (a) for (const k of Object.keys(a)) if (el.getAttribute(k) === a[k][1]) el.setAttribute(k, a[k][0]);
      if (el.dataset) unmark(el);
      was.delete(el); wasA.delete(el);
    }
    const t = document.querySelector('title'); if (t && name && t.textContent === name[1]) t.textContent = name[0]; name = null;
  }
  function start() { // after the page's own code has drawn itself
    on(); const t = document.querySelector('title'); if (t) new MutationObserver(title).observe(t, { childList: true });
    delete root.dataset.lwait;
  }
  const src = id => HERE + 'lang/' + id + '.js' + VER;
  const load = id => D[id] || id === 'en' || !id ? Promise.resolve(true) : new Promise(done => { const s = document.createElement('script'); s.src = src(id); s.onload = () => done(!!D[id]); s.onerror = () => { s.remove(); done(false); }; document.head.append(s); });
  const need = ids => [...new Set(ids.flatMap(id => [id, BASE[id]]))].filter(id => id && id !== 'en');
  // Changes the language of the open page straight away, without saving it. False if the words could not be fetched.
  let turn = 0;
  async function use(o) {
    const mine = ++turn, n = { text, second, voice, ...o }; if (n.second === n.text) n.second = '';
    const got = await Promise.all(need([n.text, n.second, n.voice]).map(load)); if (mine !== turn) return true; if (got.includes(false)) return false;
    off(); ({ text, second, voice } = n); on(); return true;
  }
  function keep() { set = Object.assign({}, set, { text, second, voice }); try { localStorage.setItem('gr-lang', JSON.stringify(set)); } catch (e) {} }
  { // words drawn on a canvas, and the browser's own questions (T leaves them alone in English)
    const C = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C[f]; C[f] = function (s, ...a) { return o.call(this, T(String(s)), ...a); }; }
    for (const f of ['confirm', 'alert', 'prompt']) { const o = window[f].bind(window); window[f] = (s, ...a) => o(T(String(s)), ...a); }
  }
  for (const id of need([text, second, voice])) document.write('<script src="' + src(id) + '"><\/script>');
  // The words of an element without the second language, for page titles and so on.
  const read = el => { const c = el.cloneNode(true); c.querySelectorAll('.l2').forEach(n => n.remove()); return c.textContent.trim(); };
  return { add, T, sub, wrap, words, start, use, keep, read, get text() { return text; }, get second() { return second; }, get voice() { return voice; }, NAMES, DRAFT, BASE, into: (id, s) => id === 'en' ? s : get(id, s), own: find, plain: f => { rawInk = true; try { f(); } finally { rawInk = false; } }, names: () => Object.keys(NAMES).filter(ok), get draft() { return DRAFT.includes(text); }, get speak() { return voice || text; }, get missing() { return [...missing]; } };
})();
