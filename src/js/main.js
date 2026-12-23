import { $, $$, onLoad, reduce } from './util.js';
import { themes, themeWave } from './theme.js';
import { chrome, watchSpeed, home, go } from './chrome.js';
import { clocks, homePage } from './home.js';
import { sapDemo } from './sap.js';
import { bankDemo } from './bank.js';

// addresses of the old one-page version
const OLD = { 'ic-tracker': 'ic-invoice-desk', 'bank-standardiser': 'bank-statement-standardiser', 'sap-journal-poster': 'sap-journal-poster', 'close-suite': 'close-suite' }, h = location.hash.slice(1);
if (home && OLD[h]) location.replace('/work/' + OLD[h] + '/');

themes(); chrome(); clocks(); watchSpeed();
if (home) homePage();
// a wide screen has room for every role
if (home && innerWidth >= 1024) $$('.cols>div:first-child .xp').forEach((d) => { d.open = true; });

// project pages
$$('[data-demo=sap]').forEach(sapDemo);
$$('[data-demo=bank]').forEach(bankDemo);
$$('.vid').forEach((v) => $('button', v).addEventListener('click', (e) => {
  const f = document.createElement('video'), b = e.currentTarget;
  Object.assign(f, { src: b.dataset.film, controls: true, muted: true, playsInline: true, autoplay: true });
  v.append(f); v.classList.add('on');
  f.addEventListener('ended', () => { f.remove(); v.classList.remove('on'); });
}));

// the wave plays when somebody arrives or reloads, not on every step inside the site
const nav = performance.getEntriesByType('navigation')[0], inside = document.referrer && new URL(document.referrer).origin === location.origin;
if (!reduce && (!inside || (nav && nav.type === 'reload')) && !(nav && nav.type === 'back_forward')) onLoad(() => setTimeout(themeWave, 350));

if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) onLoad(() => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), 4000));
window.__go = go;
