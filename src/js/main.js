import { $, $$, onLoad, reduce, idle, settle } from './util.js';
import { themes, themeWave, otherPicture } from './theme.js';
import { chrome, watchSpeed, home, go } from './chrome.js';
import { clocks, homePage } from './home.js';
import { front } from './front.js';
import { pages } from './pages.js';

// addresses of the old one-page version
const OLD = { 'ic-tracker': 'ic-invoice-desk', 'bank-standardiser': 'bank-statement-standardiser', 'sap-journal-poster': 'sap-journal-poster', 'close-suite': 'close-suite' }, h = location.hash.slice(1);
if (home && OLD[h]) location.replace('/work/' + OLD[h] + '/');

themes(); chrome(); clocks(); watchSpeed(); front(); pages();
if (home) homePage(); else onLoad(settle);

// Everything else is a part of its own that a page asks for when it has something for it to do: at home once the page stands,
// on the page of a project at once, because its film is the first thing there
const rest = () => {
  if ($('.film')) import('./feed.js').then((m) => m.feed());
  if (home) import('./thought.js').then((m) => m.thought());
  if ($('.shot')) import('./steps.js').then((m) => m.steps());
  const demo = (kind, get) => { const all = $$(`[data-demo=${kind}]`); if (all.length) get().then((m) => all.forEach(m[kind + 'Demo'])); };
  demo('sap', () => import('./sap.js')); demo('bank', () => import('./bank.js')); demo('spot', () => import('./spot.js'));
};
if (home) onLoad(() => idle(rest)); else rest();

// the wave plays when somebody arrives or reloads, not on every step inside the site
const nav = performance.getEntriesByType('navigation')[0], inside = document.referrer && new URL(document.referrer).origin === location.origin;
if (!reduce && (!inside || (nav && nav.type === 'reload')) && !(nav && nav.type === 'back_forward')) { const pic = otherPicture(); onLoad(() => pic.then(() => setTimeout(themeWave, 90))); } else onLoad(() => idle(otherPicture));

if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) onLoad(() => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), 4000));
window.__go = go;
