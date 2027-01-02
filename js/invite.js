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
  // "Send it to a friend": a window with the apps people use, email, text message and Copy. Nothing is loaded from those apps: each button is a plain link.
  // o.page: the page for Facebook, which drops everything after # in a link. o.blob and o.name: a picture that goes along with "More apps".
  const LOGO = { whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z', facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z', x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z', telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z', line: 'M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314',
    email: 'M2 5h20v14H2zM2 5l10 8L22 5', sms: 'M3 4h18v12H11l-5 5v-5H3zM8 10h.01M12 10h.01M16 10h.01', more: 'M12 15V3M7 8l5-5 5 5M5 12v9h14v-9' };
  send.open = (text, url, o = {}) => {
    const e = encodeURIComponent, ua = navigator.userAgent, phone = /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), mac = /Macintosh/.test(ua), both = e(text + ' ' + url), was = document.activeElement;
    const list = [['sms', 'Text message', phone || mac ? 'sms:?&body=' + both : ''], ['email', 'Email', 'mailto:?subject=' + e('The Great Race') + '&body=' + e(text + '\n\n' + url)], ['whatsapp', 'WhatsApp', 'https://wa.me/?text=' + both], ['facebook', 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + e(o.page || url)], ['telegram', 'Telegram', 'https://t.me/share/url?url=' + e(url) + '&text=' + e(text)], ['line', 'LINE', 'https://line.me/R/share?text=' + both], ['x', 'X', 'https://twitter.com/intent/tweet?text=' + e(text) + '&url=' + e(url)]].filter(x => x[2]);
    if (!phone) list.push(list.shift()); // on a computer the apps that open in the browser come first
    const mark = k => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (k.length > 4 && k !== 'email' || k === 'line' || k === 'x' ? '' : ' class="ln"') + '><path d="' + LOGO[k] + '"/></svg>', d = document.createElement('dialog'); d.className = 'lp sd'; d.setAttribute('aria-labelledby', 'sd-t');
    d.innerHTML = '<h2 id="sd-t">Send it to a friend</h2><p class="sd-text" data-l10n="off"></p><div class="sd-apps">' + list.map(([k, n, h]) => '<a class="sd-' + k + '"' + (/^http/.test(h) ? ' target="_blank" rel="noopener noreferrer"' : '') + '><i>' + mark(k) + '</i><span>' + n + '</span></a>').join('') + (navigator.share ? '<button type="button" class="sd-more"><i>' + mark('more') + '</i><span>More apps</span></button>' : '') + '</div><div class="sd-copy"><input type="text" readonly aria-label="Link"><button class="btn" type="button" data-copy>Copy</button></div><p class="small" role="status"></p><p class="row"><button class="btn ghost" type="button" data-close>Close</button></p>';
    const $ = q => d.querySelector(q), out = t => { $('[role=status]').textContent = t; }, box = $('input'); $('.sd-text').textContent = text; box.value = url; box.onfocus = () => box.select();
    d.querySelectorAll('.sd-apps a').forEach((a, i) => { a.href = list[i][2]; a.onclick = () => sent(); });
    $('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(text + ' ' + url); out('Copied! Paste the message and link anywhere.'); sent(); } catch (x) { box.focus(); box.select(); out('The link is marked. Copy it with your keyboard or a long press.'); } };
    const more = $('.sd-more'); if (more) more.onclick = async () => { if (await send.share(o.blob || null, o.name || '', text, url)) return; out('That did not open. Try the Copy button.'); };
    $('[data-close]').onclick = () => d.close(); d.onclick = x => { if (x.target === d) d.close(); }; d.onkeydown = x => x.stopPropagation(); d.onclose = () => { d.remove(); if (was && was.isConnected) was.focus({ preventScroll: true }); };
    document.body.append(d); d.showModal(); return d;
  };
  return { draw, send, link, W, H, SITE_URL, DONATE };
})();
