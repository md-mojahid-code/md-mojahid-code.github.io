import { $, $$, root, reduce, fine, esc, onLoad, idle, toast } from './util.js';
import { water } from './water.js';

/* ---------- the avatar ---------- */
// One light player. A short greeting without words on arrival, then a calm loop. He moves as long as somebody is
// watching, and rests when he is off screen, the tab is hidden, or nothing was touched for half a minute
const avatar = () => {
  const box = $('.ava'), av = $('.av'), LOOP = '/assets/av-loop.mp4?v=2';
  if (!av) return;
  if (reduce) { av.preload = 'none'; av.poster = '/assets/av-loop-first.webp'; av.removeAttribute('src'); av.load(); return; }
  let intro = true, near = true, resting = false, blocked = false, saved = '', used = Date.now(), covered = false;
  let ready = false;
  onLoad(() => { ready = true; });
  const play = () => { if (!ready || !near || resting || covered || document.hidden) return; const p = av.play(); if (p) p.then(() => { blocked = false; }, (e) => { if (e && e.name === 'NotAllowedError') blocked = true; }); };
  const loop = () => { if (!intro) return; intro = false; av.poster = '/assets/av-loop-first.webp'; av.loop = true; av.src = saved || LOOP; play(); };
  av.addEventListener('ended', loop);
  av.addEventListener('playing', () => setTimeout(() => fetch(LOOP).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b && intro) saved = URL.createObjectURL(b); }).catch(() => {}), 2500), { once: true });
  const poke = (e) => { used = Date.now(); if (blocked && /pointerdown|touchstart|keydown/.test(e.type)) { blocked = false; play(); } if (resting) { resting = false; play(); } };
  ['scroll', 'wheel', 'pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, poke, { passive: true }));
  setInterval(() => { if (!intro && !resting && !av.paused && Date.now() - used > 30000 && av.currentTime < 9.5) { resting = true; av.pause(); } }, 1000);
  // if the greeting stalls on a bad line, one nudge, then straight to the loop
  let at = -1, still = 0;
  const dog = setInterval(() => { if (!intro) { clearInterval(dog); return; } if (!ready || document.hidden || !near || blocked) return; const t = av.currentTime; if (t === at) { still++; if (still === 2) play(); if (still >= 5) { clearInterval(dog); loop(); } } else still = 0; at = t; }, 1000);
  document.addEventListener('visibilitychange', () => (document.hidden ? av.pause() : play()));
  addEventListener('covered', () => { covered = true; av.pause(); });
  addEventListener('uncovered', () => { covered = false; play(); });
  new IntersectionObserver((es) => { near = es[0].isIntersecting; if (near) play(); else av.pause(); }, { rootMargin: '60px' }).observe(box);
  onLoad(play);        // the pictures and the text go first
};

/* ---------- small living things ---------- */
const clock = () => {
  const f = (o, l = 'en-IN') => new Intl.DateTimeFormat(l, { ...o, timeZone: 'Asia/Kolkata' }).format(new Date());
  const t = f({ hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase(), h = +f({ hour: 'numeric', hour12: false }, 'en-GB');
  if ($('#clock')) $('#clock').textContent = 'Kolkata · ' + t + ' IST';
  $('#pctime').textContent = t + ' in Kolkata right now';
  $('#greet').textContent = h < 5 ? 'Up late in Kolkata, or early' : h < 12 ? 'Good morning from Kolkata' : h < 17 ? 'Good afternoon from Kolkata' : h < 21 ? 'Good evening from Kolkata' : 'Good night from Kolkata';
};
export const clocks = () => { try { clock(); setInterval(() => document.hidden || clock(), 30000); } catch (e) { /* no time zones here */ } };

const status = () => {
  const SAY = ['Building something', 'Trying to do better', 'On it', 'Learning something new', 'Thinking it through'], el = $('#rot');
  let i = 0;
  const paint = (t, c) => { el.innerHTML = [...t].map((x, k) => `<span style="--i:${k}">${x === ' ' ? ' ' : esc(x)}</span>`).join(''); el.className = 'rot ' + c; };
  setInterval(() => {
    if (document.hidden || root.classList.contains('away')) return;
    if (reduce) { i = (i + 1) % SAY.length; el.textContent = SAY[i]; return; }
    const n = SAY[i].length; paint(SAY[i], 'out');
    setTimeout(() => { i = (i + 1) % SAY.length; paint(SAY[i], 'in'); }, 300 + n * 18);
  }, 3600);
  new IntersectionObserver((es) => root.classList.toggle('away', !es[0].isIntersecting)).observe($('.prof'));
};

// counted once per visit, with the free Abacus counter
const views = async () => {
  let old = false;
  try { old = !!sessionStorage.getItem('mmCounted'); } catch (e) { /* private window */ }
  try {
    const r = await fetch(`https://abacus.jasoncameron.dev/${old ? 'get' : 'hit'}/md-mojahid-code/site-views`, { cache: 'no-store' }), v = +(await r.json()).value;
    if (!r.ok || !isFinite(v)) return;
    try { sessionStorage.setItem('mmCounted', '1'); } catch (e) { /* private window */ }
    const out = $('#vcount'), t0 = performance.now();
    $('#views').hidden = false;
    const f = (t) => { const k = Math.min(1, (t - t0) / 900); out.textContent = Math.round(v * (1 - (1 - k) ** 3)).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(f); };
    if (reduce) out.textContent = v.toLocaleString('en-US'); else requestAnimationFrame(f);
  } catch (e) { /* the counter is asleep: nothing is shown */ }
};

/* ---------- the list of automations ---------- */
const filters = () => {
  const bar = $('#filters'), all = $$('[data-tags]');
  const set = (k) => {
    let n = 0;
    all.forEach((x) => { const on = k === 'all' || x.dataset.tags.split(' ').includes(k); x.hidden = !on; n += on; });
    $$('button', bar).forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === k));
    $('.items').classList.toggle('few', k !== 'all');
    return n;
  };
  bar.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) set(b.dataset.f); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (b) { const n = set(b.dataset.tool); $('#work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); toast(n + (n === 1 ? ' project' : ' projects') + ' built with ' + b.textContent); } });
};

export const homePage = () => {
  avatar(); status(); filters();
  window.__water = water($('.hero'));
  onLoad(() => idle(views));
  // the avatar leans a little toward the mouse
  if (fine && !reduce) {
    const box = $('.ava'); let busy = false;
    addEventListener('pointermove', (e) => { if (busy || e.pointerType !== 'mouse' || scrollY > 700) return; busy = true; requestAnimationFrame(() => { busy = false; const r = box.getBoundingClientRect(), f = (v) => Math.max(-1, Math.min(1, v / 420)); box.style.transform = `perspective(600px) rotateX(${(-f(e.clientY - r.top - r.height / 2) * 9).toFixed(2)}deg) rotateY(${(f(e.clientX - r.left - r.width / 2) * 9).toFixed(2)}deg)`; }); }, { passive: true });
  }
};
