// A teacher's class link: ?class=yut.quiz.race shows only those games (the list is made on /teachers/).
// It is a guide and not a lock: the site's normal address, opened in a new tab, still has every game, and the teacher page says so.
// The choice stays in the address and in this tab, so it holds on every page of the site, and it is gone when the tab is closed.
// New games are never added to an old link, because a link names the games it shows.
const CLASSLINK = (() => {
  const KEY = 'gr-class', root = document.documentElement, home = new URL(root.dataset.home || './', location.href).href; let code = null;
  const clean = s => [...new Set(String(s).toLowerCase().split('.').filter(x => /^[a-z]{2,16}$/.test(x)))].slice(0, 60).join('.');
  const asked = new URLSearchParams(location.search).get('class');
  if (root.dataset.page !== 'teachers') { // the teacher page itself is always whole, and opening it ends the class link in this tab
    if (asked != null) code = clean(asked); else try { code = sessionStorage.getItem(KEY); } catch (e) {}
    if (code != null) try { sessionStorage.setItem(KEY, code); } catch (e) {}
  } else try { sessionStorage.removeItem(KEY); } catch (e) {}
  const on = code != null, ids = new Set((code || '').split('.').filter(Boolean)), has = id => !on || ids.has(id), races = has('race');
  // The pages of the game (#...). Stories, animals, places and customs are for reading, so they stay. Every kind of race goes with "race".
  const RACES = ['play', 'relay', 'trials', 'custom', 'build', 'challenge', 'stickers'], NEVER = ['home', 'save', 'invite', 'classroom'];
  const ok = h => !on || (h === 'games' ? true : h.startsWith('g-') ? ids.has(h.slice(2)) : RACES.includes(h) ? races : !!h && !NEVER.includes(h));
  const tag = u => { u.searchParams.set('class', code); return u.href; };

  // Links and buttons that lead to something else are taken away as pages draw them. In the middle of a sentence only the link goes, not the words.
  const BLOCK = '.btn,.mini,.mg-card,nav a,li>a:only-child,.more,.linkish,.mg-back a', RACE_BUTTONS = '[data-tell-go],[data-tell-pick],[data-daily],[data-q],[data-sv-go]';
  const gone = a => { a.hidden = true; const dot = a.previousSibling; if (a.closest('footer') && dot && dot.nodeType === 3 && dot.data.trim() === '\u00b7') dot.data = ' '; }; // and the dot in front of it
  function link(a) {
    const raw = a.getAttribute('href'); if (raw == null || a.dataset.cl === raw) return;
    let u; try { u = new URL(raw, location.href); } catch (e) { return; }
    if (!u.href.startsWith(home)) return; const path = u.href.slice(home.length).split(/[?#]/)[0];
    if (path === '' || path === 'index.html') { // to the game
      const h = u.hash.slice(1).split('!')[0], logo = a.classList.contains('logo');
      if (!h && logo) { a.setAttribute('href', raw.startsWith('#') ? '#games' : tag(u) + '#games'); a.dataset.cl = a.getAttribute('href'); return; }
      if (!ok(h)) { if (a.matches(BLOCK) || a.closest('footer')) gone(a); else a.removeAttribute('href'); return; }
      if (!raw.startsWith('#')) a.setAttribute('href', tag(u));
    } else if (path.startsWith('teachers/')) { if (a.closest('footer,nav')) gone(a); else a.removeAttribute('href'); return; }
    else if (path === 'games/' || path === 'games/index.html') a.setAttribute('href', home + '?class=' + code + '#games'); // the list of every game: to the games of this class instead
    else if (path.startsWith('games/') && !(a.dataset.game && has(a.dataset.game))) { gone(a); return; } // the page of a game (data-game comes from tools/build-pages.js)
    else if (/\/$|\.html$/.test(path)) a.setAttribute('href', tag(u));
    a.dataset.cl = a.getAttribute('href');
  }
  function tidy(el) {
    if (el.nodeType !== 1) return; const all = s => (el.matches(s) ? [el] : []).concat([...el.querySelectorAll(s)]);
    all('a[href]').forEach(link); all('.minis.six').forEach(m => { if (m.querySelector('[data-game]') && !m.querySelector('[data-game]:not([hidden])')) m.closest('.band').hidden = true; }); // no heading above an empty row
    if (!races) all(RACE_BUTTONS).forEach(b => { b.hidden = true; });
  }
  if (on) {
    root.dataset.class = 'on';
    if (root.dataset.page === 'games' || (root.dataset.game && !has(root.dataset.game))) location.replace(home + '?class=' + code + '#games'); // the page of a game that this class does not have
    document.addEventListener('DOMContentLoaded', () => { tidy(document.body); new MutationObserver(list => { for (const m of list) if (m.type === 'attributes') { if (m.target.isConnected) link(m.target); } else m.addedNodes.forEach(n => n.isConnected && tidy(n)); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] }); });
  }
  return { on, has, ok, races, get query() { return on ? '?class=' + code : ''; } };
})();
