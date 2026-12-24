import { $, $$, settle, settled, root, reduce, esc, onLoad, idle, rolling } from './util.js';
import { flip } from './theme.js';

/* ---------- the avatar ---------- */
// He stands free in the picture: one clip with a see-through background that begins with the sunglasses and runs round and round.
// There is one of him, never two: either the still picture is to be seen or the clip, and the style sheet makes sure of it.
// He never stops while he can be seen, and rests when he is off screen or the tab is hidden. A browser that cannot do see-through video shows a moving picture instead
const avatar = () => {
  const box = $('.av'), still = $('.av img');
  if (!box || reduce) return;
  let v = null, near = true, blocked = false, covered = false, dead = false;
  const play = () => { if (dead || !v || !near || covered || document.hidden) return; const p = v.play(); if (p) p.then(() => { blocked = false; }, (e) => { if (e && e.name === 'NotAllowedError') blocked = true; }); };
  const stop = () => { if (v) v.pause(); };
  const other = () => { if (dead) return; dead = true; box.classList.remove('live'); if (v) v.remove(); const i = new Image(); i.onload = () => { still.src = i.src; }; i.src = '/assets/av-man.avif'; };
  // is the corner of the first frame really empty?
  const clear = () => { try { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.drawImage(v, 0, 0, 12, 12, 0, 0, 4, 4); return x.getImageData(1, 1, 1, 1).data[3] < 40; } catch (e) { return false; } };
  const shown = () => { if (dead || box.classList.contains('live')) return; if (clear()) box.classList.add('live'); else other(); };
  ['pointerdown', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, () => { if (blocked) { blocked = false; play(); } }, { passive: true }));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  addEventListener('covered', () => { covered = true; stop(); });
  addEventListener('uncovered', () => { covered = false; play(); });
  new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; if (near) play(); else stop(); }).observe(box);
  // the pictures and the text go first
  onLoad(() => {
    v = document.createElement('video');
    if (!v.canPlayType('video/webm; codecs="vp9"')) { v = null; other(); return; }
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto', loop: true, disablePictureInPicture: true, disableRemotePlayback: true }); v.setAttribute('aria-hidden', 'true');
    v.addEventListener('canplaythrough', settle, { once: true }); v.addEventListener('error', () => { settle(); other(); }); v.addEventListener('playing', () => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(shown) : setTimeout(shown, 80)), { once: true });
    v.addEventListener('timeupdate', () => { if (v.currentTime > 0.05 && v.readyState > 1) shown(); });      // for a browser that says nothing about single pictures
    v.src = '/assets/av-man.webm'; box.append(v); play();
  });
};

/* ---------- small living things ---------- */
const clock = () => {
  const f = (o, l = 'en-IN') => new Intl.DateTimeFormat(l, { ...o, timeZone: 'Asia/Kolkata' }).format(new Date());
  const t = f({ hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase(), h = +f({ hour: 'numeric', hour12: false }, 'en-GB');
  if ($('#clock')) $('#clock').textContent = 'Based in Kolkata, where it is ' + t + '.';
  $('#pctime').textContent = t + ' in Kolkata right now';
  $('#greet').textContent = h < 5 ? 'Up late in Kolkata, or early' : h < 12 ? 'Good morning from Kolkata' : h < 17 ? 'Good afternoon from Kolkata' : h < 21 ? 'Good evening from Kolkata' : 'Good night from Kolkata';
};
export const clocks = () => { try { clock(); setInterval(() => document.hidden || clock(), 30000); } catch (e) { /* no time zones here */ } };

const status = () => {
  const SAY = ['Building something', 'Trying to do better', 'On it', 'Learning something new', 'Thinking it through'], el = $('#rot');
  let i = 0;
  const paint = (t, c) => { el.innerHTML = [...t].map((x, k) => `<span style="--i:${k}">${x === ' ' ? ' ' : esc(x)}</span>`).join(''); el.className = 'rot ' + c; };
  setInterval(() => {
    if (document.hidden || root.classList.contains('away') || rolling(500)) return;
    if (reduce) { i = (i + 1) % SAY.length; el.textContent = SAY[i]; return; }
    const n = SAY[i].length; paint(SAY[i], 'out');
    setTimeout(() => { i = (i + 1) % SAY.length; paint(SAY[i], 'in'); }, 300 + n * 18);
  }, 3600);
  // the eye closes and opens again: once, then twice in a row. In between nothing is worked out at all
  const lids = $$('.eye animate'); let gone = false, k = 0;
  const blink = () => { if (!gone && !document.hidden && !rolling(200)) lids.forEach((a) => a.beginElement()); k = (k + 1) % 3; setTimeout(blink, [2800, 2080, 320][k]); };
  if (!reduce && lids.length && lids[0].beginElement) setTimeout(blink, 2060);
  new IntersectionObserver((es) => { gone = !es[es.length - 1].isIntersecting; root.classList.toggle('away', gone); }).observe($('.words'));
};

// counted once per visit, with the free Abacus counter
const views = async () => {
  let old = false;
  try { old = !!sessionStorage.getItem('mmCounted'); } catch (e) { /* private window */ }
  try {
    const r = await fetch(`https://abacus.jasoncameron.dev/${old ? 'get' : 'hit'}/md-mojahid-code/site-views`, { cache: 'no-store' }), v = +(await r.json()).value;
    if (!r.ok || !isFinite(v)) return;
    try { sessionStorage.setItem('mmCounted', '1'); } catch (e) { /* private window */ }
    const out = $('#vcount'), say = (n) => Math.round(n).toLocaleString('en-US'), v0 = Math.min(v, 10 ** (String(v).length - 1)), t0 = performance.now();
    out.textContent = out.dataset.all = say(v);
    // the theme wave's copy of the page shows the whole number at once
    for (const box of [$('#views'), $('.wv .views')]) if (box) { box.hidden = false; box.lastElementChild.textContent = say(v); }
    if (reduce) return;
    // counted from the first number with as many digits, in a box as wide as the last one, so the eye beside it stays still
    out.style.width = `${out.getBoundingClientRect().width}px`;
    const f = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 900)); out.textContent = say(v - (v - v0) * (1 - k) ** 3); if (k < 1) requestAnimationFrame(f); else out.style.width = ''; };
    f(t0);
  } catch (e) { /* the counter is asleep: nothing is shown */ }
};

export const homePage = () => {
  avatar(); status();
  // What lives in the picture comes once the page stands: the car or the sky of the theme one looks at, then the water.
  // The other theme's part follows later, in a quiet moment, so that it is there when somebody changes
  const poster = $('.poster'), world = $('.world'), tone = () => root.dataset.tone || (root.dataset.theme === 'dark' ? 'dark' : '');
  let above = null;
  const sky = async () => { above = above || (await import('./sky.js')).lights(poster); window.__sk = above; return above; };
  const live = async () => {
    const t = tone(); if (t === 'dark') (await import('./night.js')).night(poster); else if (!t) (await import('./day.js')).day(world);
    if (t || above) (await sky()).set(tone());
  };
  onLoad(live); addEventListener('themed', live);
  if (!reduce) onLoad(() => setTimeout(() => idle(async () => { window.__water = (await import('./water.js')).water(world); }), 450));
  settled.then(() => setTimeout(() => idle(() => { import('./day.js'); import('./night.js'); import('./sky.js'); }), 5000));
  onLoad(() => idle(views));
  // touch the sun and it goes down, touch the moon and it is day
  const sun = $('.disc'); sun.style.cursor = 'pointer'; sun.addEventListener('click', flip);
  world.addEventListener('click', (e) => { const m = root.dataset.theme === 'dark' && $('.sc-moon'); if (!m) return; const r = m.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2) flip(); });
};
