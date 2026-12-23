import { $, $$ } from './util.js';

/*
 * The steps of a project are a strip of film. A tap plays one step right where it is, with its sound, and then the picture
 * is back. The film is only there while it plays, and only one at a time.
 */
export const steps = () => {
  const list = $$('.shot'), p = $('.prj'); if (!list.length || !p) return;
  const parts = JSON.parse(p.dataset.parts), end = +p.dataset.dur - 0.95, file = p.dataset.film + (matchMedia('(min-width:700px)').matches ? '' : '-s') + '.mp4';
  let v = null, on = null, raf = 0;
  const stop = () => {
    if (!v) return; const old = v, b = on; v = on = null; cancelAnimationFrame(raf); old.pause(); b.classList.remove('run', 'live');
    setTimeout(() => { old.removeAttribute('src'); old.load(); old.remove(); }, 60); dispatchEvent(new Event('uncovered'));
  };
  const play = (b) => {
    const n = +b.dataset.n, from = parts[n].t, to = (parts[n + 1] || { t: end }).t - 0.04; stop(); dispatchEvent(new Event('covered'));
    on = b; v = document.createElement('video'); const me = v; me.playsInline = true; me.preload = 'auto'; me.setAttribute('aria-hidden', 'true'); me.tabIndex = -1; b.append(me); b.classList.add('run');
    me.addEventListener('loadedmetadata', () => { me.currentTime = from + 0.02; });
    me.addEventListener('seeked', () => { if (me !== v || !me.paused) return; me.play().then(() => { if (me === v) b.classList.add('live'); }).catch(() => { me.muted = true; me.play().then(() => b.classList.add('live')).catch(stop); }); });
    me.addEventListener('error', () => { if (me === v) stop(); });
    const look = () => { if (me !== v) return; if (me.currentTime >= to) stop(); else raf = requestAnimationFrame(look); }; raf = requestAnimationFrame(look);
    me.src = file;
  };
  list.forEach((b) => b.addEventListener('click', () => (on === b ? stop() : play(b))));
  const see = new IntersectionObserver((es) => es.forEach((e) => { if (e.target === on && !e.isIntersecting) stop(); })); list.forEach((b) => see.observe(b));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
};
