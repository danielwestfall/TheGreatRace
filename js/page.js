// For the plain pages in /tellings/ (made by tools/build-pages.js): the language and accessibility menus, without the game.
// js/narrate.js and js/a11y.js expect these two. No sound is played and no recording is looked for on a plain page.
const ASSETS = { narration: () => false }, AUDIO = { fx() {} };
document.addEventListener('DOMContentLoaded', () => {
  const sel = document.querySelector('#theme'), root = document.documentElement; sel.value = root.dataset.theme || '';
  sel.addEventListener('change', () => { const v = sel.value; if (v) root.dataset.theme = v; else delete root.dataset.theme; try { v ? localStorage.setItem('gr-theme', v) : localStorage.removeItem('gr-theme'); } catch (e) {} });
  A11Y.start();
  document.querySelectorAll('dialog a[href^="#"]').forEach(a => { a.href = root.dataset.home + a.getAttribute('href'); }); // the menus link to pages of the game
  L10N.start();
});
