// Invitations: choose animal stickers and a message, then share a picture card and a link.
// The same card drawing makes the site's social-media preview image (assets/og.png).
const INVITE = (() => {
  // Where the public site lives (GitHub Pages). Invitation links and share previews point here.
  const SITE_URL = 'https://greatzodiacrace.com/';
  // Donations: a red packet button in the footer, and one quiet line under a card that has just been sent. Never a pop-up, never
  // in a race, a story or a game, and always plain that it is real money, optional, and unlocks nothing.
  // Empty the url and both disappear everywhere.
  const DONATE = { url: 'https://ko-fi.com/thegreatrace', where: 'Ko-fi' };
  DONATE.line = () => /^https:\/\//.test(DONATE.url) ? 'Grown-ups: if you enjoy this site, you can <a href="' + DONATE.url + '" target="_blank" rel="noopener noreferrer">donate a red envelope on ' + DONATE.where + '</a>. It is real money, always optional, and unlocks nothing.' : '';
  // The footer's button: a red packet lying on its side (.packet in css/style.css), under the words that say what it is.
  DONATE.packet = () => DONATE.line() && '<p class="small">Grown-ups: if you enjoy this site, you can donate a red envelope. It is real money, always optional, and unlocks nothing. Donations will go toward professional human narration in multiple languages, and human proofreading of our translations.</p>' +
    '<a class="packet" href="' + DONATE.url + '" target="_blank" rel="noopener noreferrer"><span class="packet-seal han" aria-hidden="true">\u798f</span><span class="packet-t"><b>Donate a red envelope</b> <span>on the ' + DONATE.where + ' website</span></span></a>';
  const W = 1200, H = 630;
  function wrapText(c, text, x, y, maxW, lh, maxLines) {
    const lines = L10N.wrap(c, String(text), maxW); // breaks Chinese as well as English
    if (lines.length > maxLines) { let r = lines[maxLines - 1]; while (c.measureText(r + '\u2026').width > maxW && r.length) r = r.slice(0, -1); lines.length = maxLines; lines[maxLines - 1] = r + '\u2026'; }
    lines.forEach((l, i) => c.fillText(l, x, y + i * lh));
  }
  // Draw the card. o: { animals: [ids], to, from, msg, title }
  const draw = (c, o) => L10N.plain(() => paint(c, o)); // the card keeps the sender's own words, and is in English for now
  function paint(c, o) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#c8122e'); g.addColorStop(.55, '#a40c24'); g.addColorStop(1, '#7a081a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // gold border and corner fretwork
    c.strokeStyle = '#f2c230'; c.lineWidth = 10; c.strokeRect(22, 22, W - 44, H - 44); c.lineWidth = 2; c.strokeRect(38, 38, W - 76, H - 76);
    for (const [cx, cy, sx, sy] of [[38, 38, 1, 1], [W - 38, 38, -1, 1], [38, H - 38, 1, -1], [W - 38, H - 38, -1, -1]]) {
      c.save(); c.translate(cx, cy); c.scale(sx, sy); c.strokeStyle = '#f2c230'; c.lineWidth = 2; c.strokeRect(0, 0, 18, 18); c.strokeRect(6, 6, 18, 18); c.restore();
    }
    c.fillStyle = 'rgba(255,224,138,.12)'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(80 + (i * 173) % (W - 120), 90 + (i * 97) % (H - 160), 18 + (i % 4) * 8, 0, 7); c.fill(); }
    // radiant golden halo, scalloped clouds and layered travel-poster hills
    const sg = c.createRadialGradient(W - 260, 250, 20, W - 260, 250, 240); sg.addColorStop(0, 'rgba(255,226,145,.45)'); sg.addColorStop(1, 'rgba(255,200,110,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(W - 260, 250, 240, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,214,120,.30)'; c.beginPath(); c.arc(W - 260, 250, 145, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,240,210,.16)'; c.beginPath(); c.moveTo(0, H - 150); c.quadraticCurveTo(300, H - 260, 640, H - 170); c.quadraticCurveTo(940, H - 90, W, H - 190); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = 'rgba(255,240,210,.12)'; c.beginPath(); c.moveTo(0, H - 108); c.quadraticCurveTo(420, H - 180, 820, H - 118); c.quadraticCurveTo(1040, H - 90, W, H - 142); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = 'rgba(255,240,210,.92)'; c.fillRect(40, H - 120, W - 80, 4);
    // the animals
    const ids = (o.animals && o.animals.length ? o.animals : ['rat', 'ox', 'tiger']).slice(0, 3), n = ids.length;
    ids.forEach((id, i) => { c.save(); const x = 800 + (i - (n - 1) / 2) * 225 - (ids[i] === 'dragon' ? 10 : 0), y = H - 124; c.translate(x, y); c.scale(2.3, 2.3); try { PLUSH.draw(c, id, 0, 0, 1.2 + i * .7, { run: false }); } catch (e) {} c.restore(); });
    // words
    c.fillStyle = '#ffe08a'; c.font = '600 30px Fredoka, sans-serif'; c.textAlign = 'left';
    c.fillText(o.to ? 'Dear ' + o.to + ',' : (o.kicker || 'You\u2019re invited!'), 80, 108);
    c.fillStyle = '#fffaf0'; c.font = '700 64px Fredoka, sans-serif'; c.fillText(o.title || 'Come race in The Great Race', 80, 182, W - 160);
    c.font = '500 30px Nunito, Fredoka, sans-serif'; c.fillStyle = '#fff4dc';
    if (o.lines) o.lines.forEach(([l, t, s], i) => { const y = 246 + i * 82; c.font = '600 30px Fredoka, sans-serif'; c.fillStyle = '#fff4dc'; c.fillText(l, 80, y, 420); c.font = '500 21px Nunito, Fredoka, sans-serif'; c.fillStyle = '#ffe0c0'; c.fillText(s, 80, y + 28); c.textAlign = 'right'; c.font = '700 40px Fredoka, sans-serif'; c.fillStyle = '#ffe08a'; c.fillText(t, 640, y + 8); c.textAlign = 'left'; });
    else wrapText(c, o.msg || 'Race the twelve zodiac animals of the New Year story, told across Asia. Free to play in your browser.', 80, 240, 520, 40, 5);
    if (o.from) { c.font = '600 28px Fredoka, sans-serif'; c.fillStyle = '#ffe08a'; c.fillText('From ' + o.from, 80, H - (o.lines ? 138 : 150)); }
    c.font = '600 22px Fredoka, sans-serif'; c.fillStyle = 'rgba(255,250,240,.85)'; c.fillText(SITE_URL.replace(/^https:\/\//, '').replace(/\/$/, ''), 80, H - 70);
    c.textAlign = 'right'; c.fillStyle = '#ffe08a'; c.font = '400 40px "Ma Shan Zheng", Fredoka, serif'; c.fillText(o.mark == null ? '\u5341\u4e8c\u751f\u8096' : o.mark, W - 80, H - 66); c.textAlign = 'left';
  }
  // The invitation link: the site with the sender's name and animals, so the site can greet the friend.
  function link(o) {
    const q = new URLSearchParams(); if (o.from) q.set('from', o.from.slice(0, 40)); if (o.animals && o.animals.length) q.set('a', o.animals.slice(0, 3).join(','));
    return SITE_URL + '#home' + (q.toString() ? '!' + q.toString() : ''); // after #, so it never reaches the web host
  }
  // Sending a picture card: the same few steps for invitations, challenges, postcards and save files.
  const sent = () => dispatchEvent(new Event('card:sent'));
  const send = {
    sent,
    blob: cv => new Promise(done => cv.toBlob(done, 'image/png')),
    download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); },
    async copy(text, url, say) { try { await navigator.clipboard.writeText(text + ' ' + url); say('Copied! Paste the message and link anywhere.'); sent(); } catch (e) { prompt('Copy this link:', url); } },
    // True when it was shared, or when the person closed the share sheet. False: this browser cannot share.
    async share(blob, name, text, url) {
      const file = blob && new File([blob], name, { type: 'image/png' }), title = 'The Great Race';
      try { if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title, text: text + ' ' + url }); sent(); return true; } if (navigator.share) { await navigator.share({ title, text, url }); sent(); return true; } }
      catch (e) { return !!e && e.name === 'AbortError'; } return false;
    }
  };
  return { draw, send, link, W, H, SITE_URL, DONATE };
})();
