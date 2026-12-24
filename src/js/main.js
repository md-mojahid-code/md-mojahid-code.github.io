import { $$, onLoad, reduce, idle } from './util.js';
import { themes, themeWave, otherPicture } from './theme.js';
import { chrome, watchSpeed, home, go } from './chrome.js';
import { clocks, homePage } from './home.js';
import { front } from './front.js';
import { pages } from './pages.js';
import { feed } from './feed.js';
import { thought } from './thought.js';
import { steps } from './steps.js';
import { sapDemo } from './sap.js';
import { bankDemo } from './bank.js';
import { spotDemo } from './spot.js';

// addresses of the old one-page version
const OLD = { 'ic-tracker': 'ic-invoice-desk', 'bank-standardiser': 'bank-statement-standardiser', 'sap-journal-poster': 'sap-journal-poster', 'close-suite': 'close-suite' }, h = location.hash.slice(1);
if (home && OLD[h]) location.replace('/work/' + OLD[h] + '/');

themes(); chrome(); clocks(); watchSpeed(); front(); feed(); pages(); steps();
if (home) { homePage(); thought(); }
$$('[data-demo=sap]').forEach(sapDemo);
$$('[data-demo=bank]').forEach(bankDemo);
$$('[data-demo=spot]').forEach(spotDemo);

// the wave plays when somebody arrives or reloads, not on every step inside the site
const nav = performance.getEntriesByType('navigation')[0], inside = document.referrer && new URL(document.referrer).origin === location.origin;
if (!reduce && (!inside || (nav && nav.type === 'reload')) && !(nav && nav.type === 'back_forward')) { const pic = otherPicture(); onLoad(() => pic.then(() => setTimeout(themeWave, 90))); } else onLoad(() => idle(otherPicture));

if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) onLoad(() => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), 4000));
window.__go = go;
