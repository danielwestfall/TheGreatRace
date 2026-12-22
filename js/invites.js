// The page for making an invitation (#invite), and the greeting for a friend who opens one. The card itself is drawn in js/invite.js.
const INVITES = (() => {
  let H = null; const $ = s => document.querySelector(s); // H: helpers from js/site.js
  const inv = { animals: [] };
  function invOpts() { return { animals: inv.animals, to: $('#inv-to').value.trim(), from: $('#inv-from').value.trim(), msg: $('#inv-msg').value.trim() }; }
  function drawInvite() { const cv = $('#inv-card'); INVITE.draw(cv.getContext('2d'), invOpts()); }
  const renderInvite = () => A11Y.hold($('#inv-animals'), drawStickers);
  function drawStickers() {
    if (!inv.animals.length) { const d = CUSTOM.daily(); inv.animals = [d.player]; }
    $('#inv-animals').innerHTML = CUSTOM.list().map(e => '<button type="button" class="cz' + (inv.animals.includes(e.id) ? ' sel' : '') + '" data-inv="' + e.id + '" aria-pressed="' + inv.animals.includes(e.id) + '">' + H.pc(e.id) + '<b>' + H.esc(e.a.name) + (CUSTOM.list().filter(x => x.a.name === e.a.name).length > 1 ? ' <span class="small">(' + H.esc(e.from[0].tn) + ')</span>' : '') + '</b></button>').join('');
    $('#inv-count').textContent = '(' + inv.animals.length + ' of 3)';
    H.paint($('#inv-animals')); drawInvite();
  }
  const invBlob = () => INVITE.send.blob($('#inv-card')), note = t => { $('#inv-note').textContent = t; };
  function invText() { const o = invOpts(); return (o.to ? 'Dear ' + o.to + ', ' : '') + (o.msg || 'Come race with me in The Great Race!') + (o.from ? ' From ' + o.from + '.' : ''); }
  async function invShare() {
    drawInvite(); const text = invText(), url = INVITE.link(invOpts()); if (await INVITE.send.share(await invBlob(), 'great-race-invitation.png', text, url)) return;
    await invCopy(); note('This browser cannot share directly, so the link was copied. Paste it anywhere, and download the card to send with it.');
  }
  async function invDownload() { drawInvite(); INVITE.send.download(await invBlob(), 'great-race-invitation.png'); INVITE.send.sent(); }
  function invMail() { const o = invOpts(); location.href = 'mailto:?subject=' + encodeURIComponent((o.from ? o.from + ' invites you to ' : 'Come and play ') + 'The Great Race') + '&body=' + encodeURIComponent(invText() + '\n\nPlay here: ' + INVITE.link(o) + '\n\n(The invitation card is attached.)'); dispatchEvent(new Event('card:sent')); }
  const invCopy = () => INVITE.send.copy(invText(), INVITE.link(invOpts()), note);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-inv]'); if (b) { const id = b.dataset.inv; if (inv.animals.includes(id)) inv.animals = inv.animals.filter(x => x !== id); else { inv.animals.push(id); if (inv.animals.length > 3) inv.animals.shift(); } renderInvite(); }
    if (e.target.id === 'inv-share') invShare(); if (e.target.id === 'inv-dl') invDownload(); if (e.target.id === 'inv-mail') invMail(); if (e.target.id === 'inv-copy') invCopy();
  });
  document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.inv-form')) drawInvite(); });
  // A friend arriving from an invitation link is greeted on the home page.
  function greet(hp) { // hp: what stood after the ! in the address
    if (hp.get('t')) return; const qq = new URLSearchParams(location.search), q = hp.get('from') || hp.get('a') ? hp : qq, from = (q.get('from') || '').slice(0, 40), ids = (q.get('a') || '').split(',').filter(id => CUSTOM.pool()[id]).slice(0, 3);
    if (!from && !ids.length) return;
    document.querySelectorAll('.invited').forEach(x => x.remove()); const box = document.createElement('div'); box.className = 'invited wrap';
    box.innerHTML = '<p>' + ids.map(id => H.pc(id)).join('') + '<b>' + (from ? H.esc(from) + ' invited you to The Great Race!' : 'You\u2019re invited to The Great Race!') + '</b> ' + (ids.length ? 'Their animals: ' + ids.map(id => H.esc(CUSTOM.pool()[id].a.name)).join(', ') + '. ' : '') + '<a class="btn sm-btn" href="#play">Start racing</a> <a class="btn ghost sm-btn" href="#finder">Find your animal</a></p>';
    const home = $('#v-home'); home && home.prepend(box); H.paint(box);
  }
  return { init: h => { H = h; }, render: renderInvite, draw: drawInvite, greet };
})();
