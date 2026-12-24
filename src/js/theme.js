import { $, $$, root, reduce, store, lite, toast } from './util.js';

// day, the black night, and the blue one
const PLAIN = { light: '#ffffff', dark: '#05070f', blue: '#050f38' }, BAR = document.getElementById('home') ? { light: '#fae7cf', dark: '#000000', blue: '#013491' } : PLAIN;
const NEXT = { light: 'dark', dark: 'blue', blue: 'light' };

const dark = matchMedia('(prefers-color-scheme: dark)');
let want = store.get('themePref') || 'light', wave = null, chosen = false;
const now = () => (want === 'auto' ? (dark.matches ? 'dark' : 'light') : PLAIN[want] ? want : 'light');
const wear = (e, t) => { e.dataset.theme = t === 'light' ? 'light' : 'dark'; if (t === 'blue') e.dataset.tone = 'blue'; else delete e.dataset.tone; }, worn = () => root.dataset.tone || root.dataset.theme || 'light';
const swap = () => { root.classList.add('notrans'); wear(root, now()); dispatchEvent(new Event('themed')); tone(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('notrans'))); };

const apply = (soft) => {
  if (now() !== worn()) { if (soft && !reduce && !lite() && document.startViewTransition) document.startViewTransition(swap); else swap(); }
  $$('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.themeSet === want));
  tone();
};
// the bar of the browser takes the colour of what is under the header: the first sky, the sky of a project, or the page
const tone = () => {
  const m = $('meta[name=theme-color]'), st = $('.case .front'), c = root.classList; if (!m) return;
  m.content = c.contains('over') && st ? getComputedStyle(st).getPropertyValue('--ws').trim() : c.contains('stuck') ? PLAIN[now()] : BAR[now()];
};
addEventListener('tone', tone);
const set = (t) => { chosen = true; if (wave) wave(); want = t; store.set('themePref', t); apply(true); };
export const next = () => set(NEXT[now()]);
// touch the sun and it goes down, touch a moon and it is day
export const flip = () => set(now() === 'light' ? 'dark' : 'light');

export const themes = () => {
  apply();
  dark.addEventListener('change', () => want === 'auto' && apply(true));
  $('#theme').addEventListener('click', next);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-theme-set]'); if (b) { set(b.dataset.themeSet); toast({ auto: 'Follows your device', light: 'Day', dark: 'Night', blue: 'Blue' }[b.dataset.themeSet]); } });
};

/*
 * A hint that there are other themes: on arrival the next one opens out of the theme button, about halfway across
 * the screen, and closes into it again. It is a round window that grows while the page inside it shrinks by the same
 * factor, so the page seems to stand still. Only two transforms run, on the graphics chip, so a slow phone that is
 * still busy loading does not make it stutter. Nothing is saved and the page itself is never touched.
 */
const curve = (x1, y1, x2, y2) => (x) => { let t = x; for (let i = 0; i < 6; i++) { const u = 1 - t, f = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t - x, d = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); if (Math.abs(d) < 1e-5) break; t -= f / d; } const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t; };

// the picture of the other theme is fetched quietly, so the wave can show it
export const otherPicture = () => { const n = NEXT[worn()], i = $({ light: '.scene.day img', dark: '.scene.night img', blue: '.scene.blue img' }[n]) || $(n === 'light' ? '.wi .dy img' : '.wi .nt img'); if (!i) return Promise.resolve(); i.loading = 'eager'; return Promise.race([i.decode(), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {}); };

export const themeWave = () => {
  if (reduce || chosen || document.hidden || !root.animate || scrollY > innerHeight * 0.4) return;
  const page = $('.page'), main = $('main'), b = $('#theme').getBoundingClientRect(), w = innerWidth, h = innerHeight;
  const x = b.left + b.width / 2, y = b.top + b.height / 2, R = Math.round(Math.min(900, w < 700 ? Math.max(w * 0.88, 300) : w * 0.5)), s0 = (b.width * 0.42) / R;

  // the first screen once more, in the other theme
  const p = page.getBoundingClientRect(), copy = page.cloneNode(false), body = main.cloneNode(false), one = main.children[0], at = one.getBoundingClientRect().top - parseFloat(getComputedStyle(one).marginTop);
  copy.style.cssText = `position:absolute;left:${p.left}px;top:0;width:${p.width}px;height:${h}px;min-height:0;margin:0`;
  body.style.cssText = `position:absolute;left:0;right:0;top:${at}px`;
  // there is one avatar, inside the wave as well: there he is drawn after the clip, frame by frame, wherever the wave gets as far as him
  const man = $('.av'), twinMan = document.createElement('canvas'), ink = twinMan.getContext('2d'); twinMan.width = 405; twinMan.height = 436;
  const trace = () => { const v = $('.av.live video') || $('.av img'); try { ink.clearRect(0, 0, 405, 436); ink.drawImage(v, 0, 0, 405, 436); } catch (e) { /* not there yet */ } if (wave && near) (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(trace) : requestAnimationFrame(trace)); };
  const m = man && man.getBoundingClientRect(), near = m && Math.hypot(Math.max(0, m.left - x, x - m.right), Math.max(0, m.top - y, y - m.bottom)) < R;
  // of the picture only the one of the other theme is wanted, and nothing of what lives in this one
  const far = { light: 'day', dark: 'night', blue: 'blue' }[NEXT[worn()]], skip = (e) => (e.classList.contains('scene') ? !e.classList.contains(far) : /^(sc-|sk$|gl$|fl$)/.test(e.classList[0] || '') || e.classList.contains('water'));
  const twin = (n) => {
    if (n.nodeType === 1 && n !== man && skip(n)) return '';
    const c = n.cloneNode(false);
    if (n === man) { c.classList.remove('live'); c.append(twinMan); return c; }
    if (n.nodeName === 'IMG') { c.loading = 'eager'; c.decoding = 'sync'; }
    if (n.nodeType === 1) { if (!/^(clipPath|g)$/i.test(n.nodeName)) c.removeAttribute('id'); if (n.nodeName !== 'CANVAS') for (const k of n.childNodes) c.append(twin(k)); }
    return c;
  };
  for (const el of main.children) { if (el.getBoundingClientRect().top > Math.min(h, y + R)) break; body.append(twin(el)); }
  copy.append(twin($('.top')), body);
  const seen = $('#vcount'); if (seen && seen.dataset.all) copy.querySelector('.views b').textContent = seen.dataset.all;

  const round = document.createElement('div'), still = document.createElement('div');
  round.className = 'wv'; still.className = 'wv-in';
  wear(round, NEXT[worn()]);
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
  const end = () => { if (!wave) return; wave = null; ['wheel', 'scroll', 'resize'].forEach((t) => removeEventListener(t, stop)); round.remove(); };
  const stop = () => { if (!wave) return; const f = round.animate({ opacity: [1, 0] }, { duration: 120, fill: 'forwards' }); f.onfinish = end; };
  wave = end; a.onfinish = end; a.oncancel = end; trace();
  ['wheel', 'scroll', 'resize'].forEach((t) => addEventListener(t, stop, { passive: true }));
};
