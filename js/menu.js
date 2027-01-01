// The menu at the top: groups that open one at a time, and one Menu button on small screens. Without this file it is a plain list that wraps.
(() => {
  const root = document.documentElement; // the small script in the head has set data-menu, so the menu never shows open first
  addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('menu'), btn = document.getElementById('menu-btn'), all = [...menu.querySelectorAll('.tm-g')], slim = () => root.dataset.bar === 'slim';
    const shut = not => all.forEach(d => { if (d !== not) d.open = false; });
    const set = on => { root.dataset.menu = on ? 'open' : 'shut'; btn.setAttribute('aria-expanded', on); if (!on) shut(); };
    btn.addEventListener('click', () => set(root.dataset.menu !== 'open'));
    all.forEach(d => d.addEventListener('toggle', () => { if (!d.open) return; shut(d); const p = d.querySelector('.tm-p'); p.style.removeProperty('--dx');
      if (!slim()) { const r = p.getBoundingClientRect(), dx = Math.max(12 - r.left, Math.min(0, innerWidth - 12 - r.right)); if (dx) p.style.setProperty('--dx', dx + 'px'); } })); // stay on the screen
    menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !btn.contains(e.target)) set(false); });
    menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) set(false); });
    document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const d = all.find(d => d.open); if (d) { d.open = false; d.firstElementChild.focus(); } else if (root.dataset.menu === 'open') { set(false); btn.focus(); } });
    addEventListener('hashchange', () => set(false)); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; set(false); } });
  });
})();
