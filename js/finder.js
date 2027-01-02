// "What year were you born?", at the top of the birth-year chart on the page of each telling (made by tools/build-pages.js).
// It shows the animal at once, and both animals when the new year falls inside that year. "Play as" then opens the games for that animal (js/playas.js).
// data-t: n the names, s their pictures, d the first day of each year from 1936 ([month, day], or one pair when it never moves), y0 the first year of that list, prev: the year opens the December before.
const FINDER = (() => {
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], slot = y => ((y - 4) % 12 + 12) % 12;
  const first = (t, zy) => { const [m, d] = typeof t.d[0] === 'number' ? t.d : t.d[zy - t.y0]; return new Date(t.prev ? zy - 1 : zy, m - 1, d); };
  const say = d => MON[d.getMonth()] + ' ' + d.getDate(), before = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  // The animals of one year of birth: [[year of the cycle, when]]. ne: a Nepali year, which is 57 ahead until the 15th of Poush and 56 ahead after it.
  function of(t, y, ne) {
    if (ne) return [[y - 57, 'Born before 15 Poush'], [y - 56, 'Born on 15 Poush or later']];
    const zy = t.prev ? y + 1 : y, s = first(t, zy); if (!s.getMonth() && s.getDate() === 1) return [[y, 'Born on any day of ' + y]];
    return [[zy - 1, 'Born January 1 to ' + say(before(s))], [zy, 'Born ' + say(s) + ' to December 31']];
  }
  // The animal of today, and its last day.
  function today(t, now) { let zy = now.getFullYear() + (t.prev ? 1 : 0); if (now < first(t, zy)) zy--; const end = before(first(t, zy + 1)); return { zy, end: say(end) + ', ' + end.getFullYear() }; }
  function start(box) {
    const t = JSON.parse(box.dataset.t), img = (i, n) => '<img src="../img/' + t.s[i] + '.webp" width="192" height="192" alt="">', year = box.querySelector('input'), cal = box.querySelector('select'), out = box.querySelector('.yf-out'), now = box.querySelector('.yf-now');
    try { const n = today(t, new Date()), i = slot(n.zy); now.innerHTML = img(i) + '<span>It is the year of the ' + t.n[i] + ' now, until ' + n.end + '.</span>'; now.hidden = false; } catch (e) {} // no list for that year: the line stays away
    function show() {
      const ne = !!cal && cal.value === 'ne', y = +year.value, lo = ne ? t.y0 + 57 : t.y0 + (t.prev ? 0 : 1), hi = ne ? t.y1 + 56 : t.y1 - (t.prev ? 1 : 0);
      if (!/^\d{4}$/.test(year.value) || y < lo || y > hi) { out.innerHTML = '<p>Type a year from ' + lo + ' to ' + hi + '.</p>'; return; }
      out.innerHTML = '<ul class="yf-two">' + of(t, y, ne).map(([zy, when]) => { const i = slot(zy); return '<li>' + img(i) + '<div><h3>' + t.n[i] + '</h3>' + (t.x[i] ? '<p class="nat" lang="' + (t.l || '') + '">' + t.x[i] + '</p>' : '') + '<p>' + when + '</p><button class="btn" type="button" data-k="' + t.s[i] + '">Play as the ' + t.n[i] + '</button></div></li>'; }).join('') + '</ul>';
    }
    box.addEventListener('submit', e => { e.preventDefault(); show(); }); year.addEventListener('input', () => { if (year.value.length === 4) show(); else out.innerHTML = ''; }); if (cal) cal.addEventListener('change', () => { if (year.value) show(); });
    out.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const r = document.querySelector('#play-as [data-k="' + b.dataset.k + '"]'); r.click(); document.querySelector('.pa-games').scrollIntoView({ block: 'start', behavior: A11Y.calm() ? 'auto' : 'smooth' }); const g = document.querySelector('.pa-games a'); if (g) g.focus({ preventScroll: true }); });
    box.hidden = false;
  }
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { const box = document.querySelector('#year-finder'); if (box) start(box); });
  return { of, today, slot };
})();
