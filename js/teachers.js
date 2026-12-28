// The page for teachers (/teachers/, made by tools/build-pages.js): ticking games makes a class link. js/classlink.js reads it.
// Nothing is saved or sent: the ticks only change the link on the page.
document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s), form = $('#te-form'), boxes = [...form.querySelectorAll('[name=g]')], out = $('#te-link'), count = $('#te-count');
  const site = new URL(document.documentElement.dataset.home, location.href).href;
  function make() {
    const on = boxes.filter(b => b.checked), n = on.length; $('#te-ready').hidden = !n;
    count.textContent = !n ? 'Tick a game to make your link.' : n === 1 ? 'Your link shows 1 game.' : 'Your link shows ' + n + ' games.';
    if (n) $('#te-try').href = out.value = site + '?class=' + on.map(b => b.value).join('.') + '#games';
  }
  form.addEventListener('change', make); form.addEventListener('submit', e => e.preventDefault());
  form.querySelectorAll('[data-all]').forEach(b => { b.onclick = () => { boxes.forEach(x => { x.checked = b.dataset.all === '1'; }); make(); }; });
  $('#te-copy').onclick = () => { const yes = () => { count.textContent = 'Copied! Paste it where your students will find it.'; }, no = () => { out.focus(); out.select(); count.textContent = 'Press Ctrl+C, or Command+C on a Mac, to copy the link.'; };
    navigator.clipboard ? navigator.clipboard.writeText(out.value).then(yes, no) : no(); };
  form.hidden = false; make(); // a browser may bring back the ticks from before a reload
});
