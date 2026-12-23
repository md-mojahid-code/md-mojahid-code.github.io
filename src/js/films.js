import { $, $$, reduce, lite } from './util.js';

/*
 * The films play by themselves, without sound, while they are on screen: one at a time, and nothing is downloaded before
 * somebody comes near. Phones get the tall cut, wider screens the wide one. A tap stops and starts; the marks under a
 * film (and the list next to it on a laptop) jump to a part.
 */
const wide = matchMedia('(min-width:700px)'), calm = reduce || !!(navigator.connection && navigator.connection.saveData);
const all = [];
let covered = false, kind = '';
// AV1 is half as heavy, and is used where the device has a decoder chip for it
const chip = async () => { try { const i = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.09M.08"', width: 1600, height: 900, bitrate: 9e5, framerate: 60 } }); if (i.supported && i.smooth && i.powerEfficient) kind = '.av1'; } catch (e) { /* H.264 then */ } };

const make = (fig) => {
  const v = $('video', fig), root = fig.closest('.job'), segs = $$('.segs button', fig), fills = segs.map((b) => b.firstChild), list = root ? $$('.parts button', root) : [];
  let times = [], dur = 1, on = -1, base = '', light = false, stopped = calm, share = 0, raf = 0;
  const cut = () => {
    const k = wide.matches ? 'wide' : 'tall'; times = fig.dataset[k].split(',').map(Number); dur = times.pop(); base = `${fig.dataset.film}-${k}`; light = fig.dataset.light.includes(k);
    segs.forEach((b, i) => { b.style.flexGrow = ((times[i + 1] || dur) - times[i]).toFixed(2); });
    if (v.src) { v.removeAttribute('src'); fig.classList.remove('on'); on = -1; load(); f.sort(); }
  };
  const load = () => { if (!v.getAttribute('src')) { v.src = base + (light ? kind : '') + '.mp4'; v.loop = true; v.preload = 'auto'; } };
  v.addEventListener('error', () => { if (kind && light && v.getAttribute('src')) { kind = ''; v.src = base + '.mp4'; f.sort(); } });
  const paint = () => {
    const t = v.currentTime; let i = times.length - 1; while (i > 0 && t < times[i] - 0.02) i--;
    if (i !== on) { on = i; fills.forEach((x, n) => { x.style.transform = `scaleX(${n < i ? 1 : 0})`; }); list.forEach((b, n) => { b.classList.toggle('on', n === i); if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
    fills[i].style.transform = `scaleX(${Math.min(1, (t - times[i]) / ((times[i + 1] || dur) - times[i])).toFixed(4)})`;
  };
  const tick = () => { paint(); raf = v.paused ? 0 : requestAnimationFrame(tick); };
  const f = {
    fig, get share() { return stopped || covered || document.hidden ? 0 : share; }, set share(s) { share = s; }, load,
    play() { load(); if (!v.paused) return; const p = v.play(); if (p) p.catch((e) => { if (e && e.name === 'NotAllowedError') { stopped = true; fig.classList.add('wait'); } }); },
    pause() { if (!v.paused) v.pause(); },
    sort: () => {}
  };
  v.addEventListener('playing', () => { fig.classList.add('on'); fig.classList.remove('wait'); if (lite()) return; if (!raf) raf = requestAnimationFrame(tick); });
  v.addEventListener('timeupdate', () => { if (!raf) paint(); });
  v.addEventListener('seeked', paint);
  const toggle = (go) => { stopped = !go; fig.classList.toggle('wait', stopped); if (go) { all.forEach((x) => x !== f && x.pause()); f.play(); } else f.pause(); };
  $('.pp', fig).addEventListener('click', () => toggle(v.paused));
  [segs, list].forEach((set) => set.forEach((b, i) => b.addEventListener('click', () => { load(); const go = () => { v.currentTime = times[i] + 0.02; toggle(true); }; if (v.readyState >= 1) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.load(); } })));
  if (stopped) fig.classList.add('wait');
  cut(); wide.addEventListener('change', cut);
  return f;
};

export const films = () => {
  $$('.film').forEach((x) => all.push(make(x)));
  if (!all.length) return;
  // the film that shows most of itself plays, the others rest
  const pick = () => { const best = all.reduce((a, b) => (b.share > a.share ? b : a)); all.forEach((f) => { if (f === best && f.share > 0.5) f.play(); else f.pause(); }); };
  all.forEach((f) => { f.sort = pick; });
  const by = (el) => all.find((f) => f.fig === el);
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !calm) { by(e.target).load(); near.unobserve(e.target); } }), { rootMargin: '70% 0px' });
  const see = new IntersectionObserver((es) => { es.forEach((e) => { by(e.target).share = e.isIntersecting ? Math.max(e.intersectionRatio, e.intersectionRect.height / innerHeight) : 0; }); pick(); }, { threshold: [0, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1] });
  chip().then(() => all.forEach((f) => { near.observe(f.fig); see.observe(f.fig); }));
  document.addEventListener('visibilitychange', pick);
  addEventListener('covered', () => { covered = true; pick(); }); addEventListener('uncovered', () => { covered = false; pick(); });
};
