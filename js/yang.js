// 羊 (yáng) can mean goat, sheep or ram. This holds which one the site shows,
// saved per browser. The id stays 'goat' everywhere; only the look and English name change.
const YANG = (() => {
  const FORMS = ['goat', 'sheep', 'ram'], NAMES = { goat: 'Goat', sheep: 'Sheep', ram: 'Ram' };
  let form = 'goat';
  try { const v = localStorage.getItem('gr-yang'); if (FORMS.includes(v)) form = v; } catch (e) {}
  const subs = [];
  return {
    FORMS, NAMES,
    get form() { return form; },
    get name() { return NAMES[form]; },
    set(f) {
      if (!FORMS.includes(f) || f === form) return;
      form = f;
      try { localStorage.setItem('gr-yang', f); } catch (e) {}
      subs.forEach(fn => fn(f));
    },
    visit(f) { if (FORMS.includes(f) && f !== form) { form = f; subs.forEach(fn => fn(f)); } }, // for this visit only: a link that names the sheep (js/site.js)
    on(fn) { subs.push(fn); }
  };
})();
