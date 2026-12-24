import { $, $$, root, reduce, esc, onLoad, idle, rolling } from './util.js';
import { water } from './water.js';
import { flip } from './theme.js';
import { day, night } from './scene.js';

/* ---------- the avatar ---------- */
// He stands free in the picture: clips with a see-through background. A short hello with the sunglasses on arrival, then
// a calm loop. The loop waits underneath and shows its first frame before the hello leaves, so he never blinks out.
// He moves as long as somebody is watching, and rests when he is off screen, the tab is hidden, or nothing was touched
// for half a minute. A browser that cannot do see-through video shows a moving picture instead
const avatar = () => {
  const box = $('.av'), still = $('.av img');
  if (!box || reduce) return;
  let cur = null, next = null, near = true, resting = false, blocked = false, covered = false, sure = false, dead = false, used = Date.now();
  const clip = (name, loop) => { const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'auto', loop, disablePictureInPicture: true, disableRemotePlayback: true }); v.setAttribute('aria-hidden', 'true'); v.addEventListener('error', other); v.addEventListener('playing', () => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(() => shown(v)) : setTimeout(() => shown(v), 80))); v.src = '/assets/' + name + '.webm'; box.append(v); return v; };
  const play = () => { if (dead || !cur || !near || resting || covered || document.hidden) return; const p = cur.play(); if (p) p.then(() => { blocked = false; }, (e) => { if (e && e.name === 'NotAllowedError') blocked = true; }); };
  const other = () => { if (dead) return; dead = true; $$('video', box).forEach((v) => v.remove()); box.classList.remove('live'); const i = new Image(); i.onload = () => { still.src = i.src; }; i.src = '/assets/av-loop.avif'; };
  // is the corner of the first frame really empty?
  const clear = (v) => { try { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.drawImage(v, 0, 0, 12, 12, 0, 0, 4, 4); return x.getImageData(1, 1, 1, 1).data[3] < 40; } catch (e) { return false; } };
  const shown = (v) => {
    if (dead) return;
    if (!sure) { if (!clear(v)) { other(); return; } sure = true; }
    v.classList.add('in'); box.classList.add('live');
    if (next && v === next) { const old = $$('video', box).filter((x) => x !== v); next = null; requestAnimationFrame(() => requestAnimationFrame(() => old.forEach((x) => { x.remove(); x.removeAttribute('src'); x.load(); }))); }
  };
  const poke = (e) => { used = Date.now(); if (blocked && /pointerdown|touchstart|keydown/.test(e.type)) { blocked = false; play(); } if (resting) { resting = false; play(); } };
  ['scroll', 'wheel', 'pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, poke, { passive: true }));
  setInterval(() => { if (cur && cur.loop && !resting && !cur.paused && Date.now() - used > 30000 && cur.currentTime < 9) { resting = true; cur.pause(); } }, 1000);
  const stop = () => { if (cur) cur.pause(); };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  addEventListener('covered', () => { covered = true; stop(); });
  addEventListener('uncovered', () => { covered = false; play(); });
  new IntersectionObserver((es) => { near = es[0].isIntersecting; if (near) play(); else stop(); }).observe(box);
  // the pictures and the text go first
  onLoad(() => {
    if (!document.createElement('video').canPlayType('video/webm; codecs="vp9"')) { other(); return; }
    cur = clip('av-hello', false); play();
    cur.addEventListener('playing', () => setTimeout(() => { if (!dead) next = clip('av-loop', true); }, 1500), { once: true });
    cur.addEventListener('ended', () => { if (dead) return; cur = next || (next = clip('av-loop', true)); play(); });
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
  const eye = $('.eye');
  if (reduce && eye.pauseAnimations) eye.pauseAnimations();
  // the eye rests while the page rolls, and when the words are out of sight
  let gone = false, roll = 0; const look = () => { roll = 0; if (!gone) eye.unpauseAnimations(); };
  if (!reduce && eye.pauseAnimations) addEventListener('scroll', () => { if (roll) clearTimeout(roll); else eye.pauseAnimations(); roll = setTimeout(look, 160); }, { passive: true });
  new IntersectionObserver((es) => { gone = !es[0].isIntersecting; root.classList.toggle('away', gone); if (!reduce && eye.pauseAnimations) { if (gone) eye.pauseAnimations(); else if (!roll) eye.unpauseAnimations(); } }).observe($('.words'));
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
  window.__water = water($('.world'));
  // the road and the sky of the theme one looks at; the other one is built when it is wanted
  const live = () => (root.dataset.theme === 'dark' ? night($('.poster')) : day($('.world'))); onLoad(live); addEventListener('themed', live);
  onLoad(() => idle(views));
  // touch the sun and it goes down, touch the moon and it is day
  const sky = $('.disc'); sky.style.cursor = 'pointer'; sky.addEventListener('click', flip);
  $('.world').addEventListener('click', (e) => { const m = root.dataset.theme === 'dark' && $('.sc-moon'); if (!m) return; const r = m.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2) flip(); });
};
