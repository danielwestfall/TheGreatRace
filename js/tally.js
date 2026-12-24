// Counts visits, so we know if anyone is playing. One small request to GoatCounter each time a page is opened, with nothing in it but
// the page's name and the name of the website that led here. No cookies, nothing kept on the device, and never the part of the address
// after # or ? (the save code, an invitation's name). The privacy page (index.html, #visits) says all this: change both together.
(() => {
  const CODE = 'greatzodiacrace', HOME = 'greatzodiacrace.com'; // CODE: our address at goatcounter.com
  const host = h => h.replace(/^www\./, '');
  if (host(location.hostname) !== HOME || navigator.webdriver) return; // not the real site, or a test
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return; // the browser asks not to be counted
  const r = location.hash.slice(1).split('!')[0], known = /^[a-z]{1,12}$/.test(r) && document.getElementById('v-' + r); // only the names of our own pages
  const page = document.documentElement.dataset.home === '/' ? '/404' : location.pathname.replace(/index\.html$/, '') + (known && r !== 'home' ? r : '');
  let from = ''; try { from = host(new URL(document.referrer).hostname); } catch (e) {} if (from === HOME) from = '';
  const send = () => { try { fetch('https://' + CODE + '.goatcounter.com/count?p=' + encodeURIComponent(page) + (from ? '&r=' + encodeURIComponent('https://' + from) : ''), { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {}); } catch (e) {} };
  if (document.visibilityState === 'visible') return send();
  const seen = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', seen); send(); } }; document.addEventListener('visibilitychange', seen);
})();
