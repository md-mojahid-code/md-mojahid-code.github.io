/*  What the living pictures of the first screen share.
    Only transform and opacity move, on the compositor. Nothing runs per frame in script.
    Everything stands still while <html> has the class "away", while the page is hidden, and with prefers-reduced-motion. */

export const file = (name) => '/assets/scene/' + name;
const HTML = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- one switch for everything that moves ---------- */
const live = new Set();
const still = () => HTML.classList.contains('away') || document.hidden;
const sync = () => { const s = still(); for (const a of live) { if (s) a.pause(); else if (a.playState === 'paused') a.play(); } };
new MutationObserver(sync).observe(HTML, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', sync);
export const run = (el, frames, opt) => { const a = el.animate(frames, opt); live.add(a); if (still()) a.pause(); return a; };
export const end = (a) => { if (a) { live.delete(a); a.cancel(); } };

export const el = (cls, parent, tag = 'div') => { const e = document.createElement(tag); e.className = cls; if (parent) parent.append(e); return e; };
export const pic = (cls, src, w, h, parent) => { const i = el(cls, parent, 'img'); i.alt = ''; i.width = w; i.height = h; i.decoding = 'async'; i.draggable = false; i.src = src; return i; };
export const mix = (a, b, f) => a + (b - a) * f;
export const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const table = (xs, ys, x) => { let i = 0; while (i < xs.length - 2 && x > xs[i + 1]) i++; return mix(ys[i], ys[i + 1], Math.min(1, Math.max(0, (x - xs[i]) / (xs[i + 1] - xs[i])))); };
export const RAD = Math.PI / 180;

/* where a picture with object-fit: cover really lies inside its frame */
export function lies(img, frame) {
  const a = img.getBoundingClientRect(), b = frame.getBoundingClientRect(), nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
  const k = Math.max(a.width / nw, a.height / nh), pos = getComputedStyle(img).objectPosition.split(' ');
  const at = (p, room) => p.endsWith('%') ? room * parseFloat(p) / 100 : parseFloat(p) || 0;
  const turned = new DOMMatrix(getComputedStyle(img.closest('picture') || img).transform).a < 0;
  return { turned, x: (turned ? b.right - a.right : a.left - b.left) + at(pos[0], a.width - nw * k), y: a.top - b.top + at(pos[1] || '50%', a.height - nh * k), w: nw * k, h: nh * k, ratio: nw / nh, W: b.width, H: b.height };
}
