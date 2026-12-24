import { $, $$, reduce, rolling } from './util.js';

/*
 * How I think, written letter by letter as it comes into view, the way the line "Building something" changes on the first
 * screen: every letter rises into its place. The text itself lies underneath all the time, so nothing jumps. The letters are
 * drawn on two small canvases, one for those that have arrived and one for the few in motion, which costs a slow phone almost
 * nothing, and nobody waits for it: whoever scrolls on finds the text finished.
 */
export const thought = () => {
  const box = $('#thought'), text = box && $('div', box); if (!box || reduce || !document.fonts || box.getBoundingClientRect().top < innerHeight * 0.8) return;      // whoever is there already reads on
  const LIFE = 460, ease = (x) => 1 - (1 - x) ** 3; let on = false, done = false, all = [], still, move, a, b, k = 1, n = 0, first = 0, last = 0, t = 0, dirty = null;
  text.style.opacity = 0;

  const finish = () => { if (done) return; done = true; text.style.opacity = ''; [still, move].forEach((c) => c && c.remove()); removeEventListener('resize', sized); all = []; };
  // only another width sets the lines anew: the bar of a phone's browser changes the height with every scroll
  let width = innerWidth; const sized = () => { if (Math.abs(innerWidth - width) > 1) finish(); };
  const measure = () => {
    const at = text.getBoundingClientRect(), r = document.createRange(); let due = 0;
    $$('p', text).forEach((p, l) => {
      const s = getComputedStyle(p), font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, size = parseFloat(s.fontSize), pace = l === 1 ? 44 : 25; a.font = font; const m = a.measureText('x'), up = m.fontBoundingBoxAscent, share = up / (up + m.fontBoundingBoxDescent);
      const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let node; if (l) due += 320;
      while ((node = walk.nextNode())) for (let i = 0; i < node.data.length; i++) { const c = node.data[i]; if (c === ' ') { due += pace; continue; } r.setStart(node, i); r.setEnd(node, i + 1); const q = r.getBoundingClientRect(); all.push({ c, font, color: s.color, size, x: q.left - at.left, y: q.top - at.top + q.height * share, due }); due += pace + (/[,:]/.test(c) ? 240 : 0); }
    });
  };
  const draw = (g, l, p) => { if (g.was !== l.font) { g.font = l.font; g.was = l.font; } if (g.ink !== l.color) { g.fillStyle = l.color; g.ink = l.color; } g.globalAlpha = p; g.fillText(l.c, l.x, l.y + (1 - p) * l.size * 0.34); };
  const step = (now) => {
    if (done) return;
    // while the page rolls, every second frame belongs to the scrolling alone
    if (last && now - last < (rolling(140) ? 29 : 12)) { requestAnimationFrame(step); return; }
    if (last) t += Math.min(50, now - last); last = now;
    while (n < all.length && all[n].due <= t) n++;
    if (dirty) { b.clearRect(...dirty); dirty = null; } let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let i = first; i < n; i++) {
      const l = all[i], p = (t - l.due) / LIFE; if (p >= 1) { if (i === first) { draw(a, l, 1); first++; } else draw(b, l, 1); } else draw(b, l, ease(p));
      if (i >= first) { x0 = Math.min(x0, l.x); y0 = Math.min(y0, l.y - l.size); x1 = Math.max(x1, l.x + l.size * 1.1); y1 = Math.max(y1, l.y + l.size * 0.7); }
    }
    if (x1) dirty = [x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12];
    if (first >= all.length) finish(); else requestAnimationFrame(step);
  };
  const start = async () => {
    await document.fonts.ready; if (done) return; const w = text.offsetWidth, h = text.offsetHeight; k = Math.min(devicePixelRatio || 1, 2.5);
    [still, move] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = Math.round((w + 20) * k); c.height = Math.round((h + 24) * k); c.setAttribute('aria-hidden', 'true'); c.style.cssText = `position:absolute;left:${text.offsetLeft - 10}px;top:${text.offsetTop - 4}px;width:${w + 20}px;height:${h + 24}px;pointer-events:none;z-index:1`; box.append(c); return c; });
    [a, b] = [still, move].map((c) => { const g = c.getContext('2d'); g.scale(k, k); g.translate(10, 4); g.textBaseline = 'alphabetic'; return g; });
    measure(); addEventListener('resize', sized); requestAnimationFrame(step);
  };
  new IntersectionObserver((es, o) => { const e = es[es.length - 1]; if (done) { o.disconnect(); return; } if (e.isIntersecting && e.intersectionRatio > 0.12) { if (!on) { on = true; start(); } } else if (e.boundingClientRect.bottom < 80) finish(); }, { threshold: [0, 0.12, 0.3, 0.6] }).observe(box);
};
