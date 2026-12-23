import { $, $$, root, reduce, store, lite, toast } from './util.js';

const dark = matchMedia('(prefers-color-scheme: dark)');
let want = store.get('themePref') || 'light', wave = null, chosen = false;
const now = () => (want === 'dark' || (want === 'auto' && dark.matches) ? 'dark' : 'light');
const swap = () => { root.classList.add('notrans'); root.dataset.theme = now(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('notrans'))); };

const apply = (soft) => {
  if (now() !== root.dataset.theme) { if (soft && !reduce && !lite() && document.startViewTransition) document.startViewTransition(swap); else swap(); }
  $$('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.themeSet === want));
  const m = $('meta[name=theme-color]');
  if (m) m.content = now() === 'dark' ? '#081a55' : '#fbf1e1';
};
const set = (t) => { chosen = true; if (wave) wave(); want = t; store.set('themePref', t); apply(true); };
export const flip = () => set(now() === 'dark' ? 'light' : 'dark');

export const themes = () => {
  apply();
  dark.addEventListener('change', () => want === 'auto' && apply(true));
  $('#theme').addEventListener('click', flip);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-theme-set]'); if (b) { set(b.dataset.themeSet); toast(b.dataset.themeSet === 'auto' ? 'Theme follows your device' : b.textContent + ' theme'); } });
};

/*
 * A hint that there are two themes: on arrival the other one opens out of the theme button, about halfway across
 * the screen, and closes into it again. It is a round window that grows while the page inside it shrinks by the same
 * factor, so the page seems to stand still. Only two transforms run, on the graphics chip, so a slow phone that is
 * still busy loading does not make it stutter. Nothing is saved and the page itself is never touched.
 */
const curve = (x1, y1, x2, y2) => (x) => { let t = x; for (let i = 0; i < 6; i++) { const u = 1 - t, f = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t - x, d = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); if (Math.abs(d) < 1e-5) break; t -= f / d; } const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t; };

export const themeWave = () => {
  if (reduce || chosen || document.hidden || !root.animate) return;
  const page = $('.page'), main = $('main'), b = $('#theme').getBoundingClientRect(), w = innerWidth, h = innerHeight;
  const x = b.left + b.width / 2, y = b.top + b.height / 2, R = Math.round(Math.min(900, w < 700 ? Math.max(w * 0.72, 260) : w * 0.5)), s0 = (b.width * 0.42) / R;

  // the first screen once more, in the other theme
  const p = page.getBoundingClientRect(), copy = page.cloneNode(false), body = main.cloneNode(false), at = main.getBoundingClientRect().top;
  copy.style.cssText = `position:absolute;left:${p.left}px;top:0;width:${p.width}px;height:${h}px;min-height:0;margin:0`;
  body.style.cssText = `position:absolute;left:0;right:0;top:${at}px`;
  // the video stays one video: its twin is a picture of the frame it shows now
  const film = $('video.av');
  const frozen = (v) => {
    const c = document.createElement('canvas'); c.width = c.height = 264;
    try { if (!film || film.readyState < 2) throw 0; c.getContext('2d').drawImage(film, 0, 0, 264, 264); return c; } catch (e) { const i = new Image(); i.src = v.poster; return i; }
  };
  const twin = (n) => {
    if (n.nodeName === 'VIDEO') return frozen(n);
    const c = n.cloneNode(false);
    if (n.nodeType === 1) { c.removeAttribute('id'); if (n.nodeName !== 'CANVAS') for (const k of n.childNodes) c.append(twin(k)); }
    return c;
  };
  for (const el of main.children) { if (el.getBoundingClientRect().top > Math.min(h, y + R)) break; body.append(twin(el)); }
  copy.append(body, twin($('.top')));

  const round = document.createElement('div'), still = document.createElement('div');
  round.className = 'wv'; still.className = 'wv-in';
  round.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  round.setAttribute('aria-hidden', 'true'); round.inert = true;
  round.style.cssText = `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px`;
  still.style.cssText = `left:${R - x}px;top:${R - y}px;width:${w}px;height:${h}px;transform-origin:${x}px ${y}px`;
  still.append(copy); round.append(still); document.body.append(round);

  // the two scales must cancel out at every moment, so there are steps wherever the size changes by more than 4 percent
  const out = curve(0.22, 0.8, 0.24, 1), back = curve(0.55, 0, 0.75, 0.2), size = (t) => (t < 0.42 ? s0 + (1 - s0) * out(t / 0.42) : t < 0.6 ? 1 : 1 - (1 - s0) * back((t - 0.6) / 0.4));
  const big = [], small = []; let was = 0;
  for (let i = 0; i <= 520; i++) { const t = i / 520, s = Math.max(s0, size(t)); if (i === 0 || i === 520 || Math.abs(Math.log(s / was)) > 0.04 || (t >= 0.42 && t < 0.424) || (t >= 0.598 && t < 0.602)) { was = s; big.push({ offset: t, transform: `scale(${s.toFixed(5)})` }); small.push({ offset: t, transform: `scale(${(1 / s).toFixed(5)})` }); } }
  const time = { duration: 2300, fill: 'both' };
  const a = round.animate(big, time); still.animate(small, time);
  const end = () => { if (!wave) return; wave = null; removeEventListener('wheel', stop); removeEventListener('scroll', stop); round.remove(); };
  const stop = () => { if (!wave) return; const f = round.animate({ opacity: [1, 0] }, { duration: 120, fill: 'forwards' }); f.onfinish = end; };
  wave = end; a.onfinish = end; a.oncancel = end;
  addEventListener('wheel', stop, { passive: true }); addEventListener('scroll', stop, { passive: true });
};
