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
  const NAMES = { en: 'English', 'zh-Hans': '简体中文' }, DRAFT = ['zh-Hans']; // DRAFT: no fluent reader has checked it yet
  const VER = ((document.currentScript && document.currentScript.src.match(/\?.*$/)) || [''])[0], root = document.documentElement;
  let set = {}; try { set = JSON.parse(localStorage.getItem('gr-lang')) || {}; } catch (e) {}
  const asked = new URLSearchParams(location.search).get('lang'); // ?lang=zh-Hans opens a language that is still being checked
  if (NAMES[asked]) { set = Object.assign({}, set, { text: asked, draft: set.draft || DRAFT.includes(asked) }); try { localStorage.setItem('gr-lang', JSON.stringify(set)); } catch (e) {} }
  const ok = l => Object.prototype.hasOwnProperty.call(NAMES, l) && (!DRAFT.includes(l) || set.draft === true);
  const text = ok(set.text) ? set.text : 'en', second = ok(set.second) && set.second !== text ? set.second : '', voice = ok(set.voice) ? set.voice : '';
  let rawInk = false; // true while drawing words that must stay as they are (the second language)
  const D = {}, P = {}, memo = {}, missing = new Map();

  const flat = s => s.replace(/\s+/g, ' ').trim(), latin = s => /[A-Za-z]{2}/.test(s), CJK = /[\u3000-\u303F\u3400-\u9FFF\uFF00-\uFFEF]/;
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
  // Words drawn in pictures, and anything else that wants a plain string.
  const T = s => { if (text === 'en' || rawInk || !s || !latin(s)) return s; const r = find(text, s); if (r == null) { miss(s); return s; } return r; };
  const sub = s => { if (!second) return ''; if (second === 'en') return find(text, s) == null ? '' : s; return find(second, s) || ''; };
  function miss(s, el) { const k = yang(flat(s)); if (latin(k) && !CJK.test(k) && !missing.has(k)) missing.set(k, el ? (el.closest('section,dialog,.ov,header,footer') || {}).id || '' : 'picture'); }

  // Breaks a text into lines that fit. Chinese has no spaces, so it may break after any character except before 。，！ and so on.
  function wrap(c, s, w) {
    const parts = s.match(/[\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF\u2014\u2026][\u3001\u3002\uFF0C\uFF01\uFF1F\uFF1A\uFF1B\u201d\u2019\uFF09\u300D\u300B\u2026\u2014]*|[^\s\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF]+|\s+/g) || [], lines = []; let line = '';
    for (const p of parts) { if (/^\s+$/.test(p)) { if (line) line += ' '; continue; } if (line && c.measureText(line + p).width > w) { lines.push(line.trimEnd()); line = p; } else line += p; }
    if (line.trim()) lines.push(line.trimEnd()); return lines;
  }
  // How long a text takes to read, in English words.
  const words = s => (s.match(/[\u3400-\u9FFF]/g) || []).length * .62 + (s.replace(/[\u3000-\uFFEF]/g, ' ').match(/\S+/g) || []).length;

  // ---- the page
  const on = text !== 'en' || !!second, SKIP = 'script,style,textarea,code,[data-l10n=off],[data-l10n=off] *', ATTR = ['aria-label', 'title', 'placeholder', 'alt'];
  const BLOCK = /^(P|H1|H2|H3|LI|LEGEND|BLOCKQUOTE)$/, made = new WeakMap(), before = new WeakMap(); // before: a sentence's English, read before its links are translated
  const sig = el => el.innerHTML.length + '|' + el.textContent;
  function key(el) { let i = 0; const kids = []; const k = [...el.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeType === 1 && !n.classList.contains('l2') ? (kids.push(n), '{' + i++ + '}') : '').join(''); return [flat(k), kids]; }
  function rebuild(el, s, kids) { // the same child elements, moved to where the new sentence wants them
    const seen = new Set(), nodes = s.split(/(\{\d+\})/).map(x => { const m = x.match(/^\{(\d+)\}$/); if (m && kids[+m[1]]) { seen.add(+m[1]); return kids[+m[1]]; } return document.createTextNode(x); });
    kids.forEach((n, i) => { if (!seen.has(i)) nodes.push(n); }); el.replaceChildren(...nodes);
  }
  function one(el) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && latin(n.data)) || el.matches(SKIP) || made.get(el) === sig(el)) return;
    const [k, kids] = key(el), plain = before.get(el) || flat(el.textContent), small = !el.closest('nav,.bar,.tchip,.wheel,.pad,table') && BLOCK.test(el.tagName);
    let r = text === 'en' ? null : find(text, k); const two = small && second && !el.querySelector('.l2') ? (second === 'en' ? plain : kids.length ? null : find(second, k)) : null;
    if (r != null) { rebuild(el, r, kids); if (el.lang === 'en' && el.dataset.l10n === 'en') { el.removeAttribute('lang'); delete el.dataset.l10n; } }
    else if (text !== 'en') { // no whole sentence: try each piece of text, then give up and say it is English
      let any = false; for (const n of [...el.childNodes]) if (n.nodeType === 3 && latin(n.data)) { const t = find(text, n.data); if (t != null) { n.data = n.data.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => (a && ' ') + t + (b && ' ')); any = true; } else miss(kids.length ? k : n.data, el); }
      if (!any && !el.lang && !el.closest('[lang]:not(html)')) { el.lang = 'en'; el.dataset.l10n = 'en'; }
    }
    if (two && (r != null || text === 'en')) { const b = document.createElement('span'); b.className = 'l2'; b.lang = second; b.textContent = two; el.append(b); }
    before.delete(el); made.set(el, sig(el));
  }
  function attrs(el) { if (text === 'en') return; for (const a of ATTR) { const v = el.getAttribute(a); if (v && latin(v) && !(el.matches('.l2') || el.matches(SKIP))) { const r = find(text, v); if (r != null) { if (r !== v) el.setAttribute(a, r); } else miss(v, el); } } }
  function walk(el) { if (el.nodeType !== 1 || el.classList.contains('l2') || el.closest('.l2')) return; // children first, so a sentence moves finished links
    if (second && BLOCK.test(el.tagName) && el.children.length && !el.querySelector('.l2')) before.set(el, flat(el.textContent));
    for (const n of [...el.children]) walk(n); one(el); attrs(el); }
  const opt = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR };
  const eye = new MutationObserver(list => { const els = new Set(); for (const m of list) { if (m.type === 'attributes') { els.add(m.target); continue; } const t = m.target.nodeType === 3 ? m.target.parentElement : m.target; if (t && t.isConnected) els.add(t); m.addedNodes.forEach(n => n.nodeType === 1 && n.isConnected && els.add(n)); }
    for (const m of list) { const t = m.target; if (m.type === 'childList' && t.dataset && t.dataset.l10n === 'en') { t.removeAttribute('lang'); delete t.dataset.l10n; } }
    for (const e of els) if (![...els].some(o => o !== e && o.contains(e) && list.length < 60 && [...list].some(m => [...m.addedNodes].includes(o)))) walkSoft(e, list); eye.takeRecords(); });
  // An element whose own text changed is redone alone; new elements are walked in full.
  function walkSoft(e, list) { const fresh = list.some(m => m.type === 'childList' && [...m.addedNodes].some(n => n === e)); if (fresh) walk(e); else if (!e.closest('.l2')) { one(e); attrs(e); } }
  function title() { const t = document.querySelector('title'); if (!t || text === 'en') return; const f = () => { const r = find(text, t.textContent); if (r != null && r !== t.textContent) t.textContent = r; }; f(); new MutationObserver(f).observe(t, { childList: true }); }
  function start() { // after the page's own code has drawn itself
    root.lang = text; if (on) { walk(document.body); eye.observe(document.body, opt); title(); }
    delete root.dataset.lwait;
  }
  if (text !== 'en') { // words drawn on a canvas
    const C = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C[f]; C[f] = function (s, ...a) { return o.call(this, T(String(s)), ...a); }; }
    for (const f of ['confirm', 'alert', 'prompt']) { const o = window[f].bind(window); window[f] = (s, ...a) => o(T(String(s)), ...a); }
  }
  for (const id of new Set([text, second, voice])) if (id && id !== 'en') document.write('<script src="js/lang/' + id + '.js' + VER + '"><\/script>');
  function put(o) { set = Object.assign({}, set, o); try { localStorage.setItem('gr-lang', JSON.stringify(set)); } catch (e) {} location.reload(); }
  // The words of an element without the second language, for page titles and so on.
  const read = el => { const c = el.cloneNode(true); c.querySelectorAll('.l2').forEach(n => n.remove()); return c.textContent.trim(); };
  return { add, T, sub, wrap, words, start, put, read, text, second, voice, on, NAMES, DRAFT, into: (id, s) => id === 'en' ? s : find(id, s), plain: f => { rawInk = true; try { f(); } finally { rawInk = false; } }, names: () => Object.keys(NAMES).filter(ok), draft: DRAFT.includes(text), get speak() { return voice || text; }, get missing() { return [...missing]; } };
})();
