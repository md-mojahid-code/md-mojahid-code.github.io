import { $, $$, root, reduce, fine, lite, esc } from './util.js';
import { fly, ink, inked, swish, FLIGHT } from './fly.js';

/*
 * One laptop shows the films of all projects. It stays where it is while the page moves on; the landscape behind it, the words
 * and the film change with the project. There is only ever one video in the page, and it starts when the page has come to rest,
 * so a phone never decodes two films, and never has to start one in the middle of a scroll.
 * Films start silently, because browsers want it so. The sound button turns the beat on, and it stays on for the next film.
 */
const calm = reduce || !!(navigator.connection && navigator.connection.saveData);
const EASE = 'cubic-bezier(.62,0,.1,1)', TURN = 640, REST = 150, TAIL = 0.95;     // in the last second of a film its first title is already back

export const stage = () => {
  const show = $('.show'); if (!show) return;
  const st = $('.stage', show), acts = $$('.prj', st), lands = $$('.wld', st), pics = $$('.scr img', st), scr = $('.scr', st), v = $('video', scr), lap = $('.lap', st), tilt = $('.tilt', st), lid = $('.lid', st), say = $('.cp', st), segs = $('.segs', st), snd = $('.sound', st), full = $('.big2', st), bar = $('.top');
  const P = acts.map((a) => ({ w: a.dataset.w, base: a.dataset.film, dur: +a.dataset.dur, parts: JSON.parse(a.dataset.parts) }));
  const marks = $$('.mk', show), wide = matchMedia('(min-width:700px)');
  let cur = -1, part = -1, fills = [], stopped = calm, near = false, covered = false, busy = false, moved = 0, loaded = '', raf = 0, wait = 0, loud = false, air = null, ear = null;

  /* ---------- the marks and the words under the laptop ---------- */
  const words = (i, n, soft) => {
    const x = P[i].parts[n]; say.innerHTML = `<b>${x.n ? `<i>${x.n}</i>` : ''}${esc(x.h)}</b><span>${esc(x.s)}</span>`;
    if (!soft && !reduce) [...say.children].forEach((e, k) => e.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: k * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  };
  const strip = (i) => {
    const p = P[i]; segs.innerHTML = p.parts.map((x, n) => `<button type="button" style="flex-grow:${(((p.parts[n + 1] || { t: p.dur }).t - x.t) || 1).toFixed(2)}" aria-label="${esc((x.n ? 'Step ' + x.n + ': ' : '') + x.h)}"><i></i></button>`).join('');
    fills = $$('i', segs); [...segs.children].forEach((b, n) => b.addEventListener('click', () => jump(p.parts[n].t + 0.02)));
  };
  const paint = (soft) => {
    const p = P[cur]; let t = loaded === p.base ? v.currentTime : 0, n = p.parts.length - 1; if (t > p.dur - TAIL) t = 0; while (n > 0 && t < p.parts[n].t - 0.02) n--;
    if (n !== part) { part = n; fills.forEach((x, k) => { x.style.transform = `scaleX(${k < n ? 1 : 0})`; }); [...segs.children].forEach((b, k) => { if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); words(cur, n, soft); }
    fills[n].style.transform = `scaleX(${Math.min(1, (t - p.parts[n].t) / ((p.parts[n + 1] || { t: p.dur - TAIL }).t - p.parts[n].t)).toFixed(4)})`;
  };
  /* ---------- once, when a film is over, its pointer leaves the screen and shows the button of the project ---------- */
  const told = new Set();
  const lead = () => {
    const b = $('.prj.on .btn', st); if (!b || told.has(cur) || busy || reduce || document.fullscreenElement) return; told.add(cur);
    const S = st.getBoundingClientRect(), a = scr.getBoundingClientRect(), t = b.getBoundingClientRect(), c = document.createElement('i'), ease = 'cubic-bezier(.5,0,.2,1)'; if (t.bottom > innerHeight || t.top < 0) return;
    const x0 = a.left + a.width * 0.58 - S.left, y0 = a.top + a.height * 0.74 - S.top, dx = t.left + t.width * 0.78 - S.left - x0, dy = t.top + t.height * 0.56 - S.top - y0;
    c.className = 'cur'; c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; c.innerHTML = '<i><i></i><svg viewBox="0 0 30 36"><path d="M4 2.500l21.500 16.300-9.400 1.700 5.300 10.700-5 2.500-5.300-10.900L4 29.500z"/></svg></i>'; st.append(c);
    const y = c.firstChild, [ring, arrow] = y.children;
    c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'both' });
    // sideways and down move at different speeds, so the way is a curve
    c.animate([{ transform: 'none' }, { transform: `translateX(${dx}px)` }], { duration: 900, delay: 120, easing: ease, fill: 'forwards' });
    y.animate([{ transform: 'none' }, { transform: `translateY(${dy}px)` }], { duration: 900, delay: 120, easing: 'cubic-bezier(.6,.05,.35,1)', fill: 'forwards' }).onfinish = () => {
      arrow.animate([{ transform: 'none' }, { transform: 'scale(.82)' }, { transform: 'none' }], { duration: 260, delay: 70, easing: 'ease-out' }); ring.animate([{ opacity: 0.6, transform: 'scale(.15)' }, { opacity: 0, transform: 'scale(1.1)' }], { duration: 460, delay: 120 });
      b.animate([{ transform: 'none' }, { transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 380, delay: 90, easing: 'ease-out' });
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1100, fill: 'forwards' }).onfinish = () => c.remove();
    };
  };
  const tick = () => { paint(); if (v.currentTime > P[cur].dur - 1.9) lead(); raf = v.paused || lite() ? 0 : requestAnimationFrame(tick); };

  /* ---------- the film ---------- */
  const live = () => { scr.classList.add('live'); };
  const load = () => { const p = P[cur]; if (loaded === p.base) return; scr.classList.remove('live'); loaded = p.base; v.preload = 'auto'; v.src = p.base + (wide.matches ? '' : '-s') + '.mp4'; };
  const wanted = () => near && !busy && !air && !stopped && !covered && !document.hidden;
  const start = () => {
    clearTimeout(wait); if (!wanted()) { if (!v.paused) v.pause(); return; }
    const rest = REST - (performance.now() - moved); if (rest > 0 && v.paused) { wait = setTimeout(start, rest + 10); return; }
    load(); if (!v.paused) return;
    const p = v.play(); if (p) p.catch((e) => { if (!e || e.name !== 'NotAllowedError') return; if (loud) { hear(false); start(); } else { stopped = true; st.classList.add('wait'); } });
  };
  let ask = null;             // a jump that waits for its film
  const jump = (t) => { stopped = false; st.classList.remove('wait'); load(); if (v.readyState < 1) { ask = { of: loaded, t }; return; } v.currentTime = t; moved = 0; start(); paint(); };
  v.addEventListener('loadedmetadata', () => { const a = ask; ask = null; if (a && a.of === loaded && P[cur].base === loaded) jump(a.t); });
  // no network: the play sign comes back, and a tap or the network itself tries again
  v.addEventListener('error', () => { if (!loaded) return; loaded = ''; scr.classList.remove('live'); stopped = true; st.classList.add('wait'); });
  addEventListener('online', () => { if (!loaded && stopped && !calm) { stopped = false; st.classList.remove('wait'); start(); } });
  const hear = (on) => { loud = on; if (on && !ear && P.length > 1) try { ear = new AudioContext(); } catch (e) { /* no sound for the paper */ } if (ear) ear[on ? 'resume' : 'suspend'](); v.muted = !on; snd.setAttribute('aria-pressed', on); $('.tx', snd).textContent = on ? 'Sound on' : 'Sound'; };
  v.addEventListener('playing', () => { st.classList.remove('wait'); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(live); else setTimeout(live, 90); if (!raf) raf = requestAnimationFrame(tick); });
  v.addEventListener('timeupdate', () => { if (!raf) paint(); }); v.addEventListener('seeked', () => paint());
  snd.addEventListener('click', () => { hear(!loud); if (loud && (stopped || v.paused)) { stopped = false; moved = 0; start(); } });
  $('.pp', st).addEventListener('click', () => { stopped = !v.paused; st.classList.toggle('wait', stopped); moved = 0; if (stopped) v.pause(); else start(); });
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      if (scr.requestFullscreen) { await scr.requestFullscreen({ navigationUI: 'hide' }); try { await screen.orientation.lock('landscape'); } catch (e) { /* not on this device */ } } else if (v.webkitEnterFullscreen) { load(); v.webkitEnterFullscreen(); }
      hear(true); stopped = false; moved = 0; start();
    } catch (e) { /* not allowed here */ }
  });

  /* ---------- from one project to the next ---------- */
  const dress = (i, d) => { const w = 'w' + P[i].w; st.className = st.className.replace(/\bw\d\b/, w); bar.classList.remove('w0', 'w1', 'w2', 'w3'); bar.classList.add(w); const had = acts.some((a, k) => k !== i && a.contains(document.activeElement)); acts.forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('fore', k === i && d > 0); a.classList.toggle('aft', k === i && d < 0); a.inert = k !== i; }); if (had) { const b = $('.of', acts[i]); if (b) b.focus({ preventScroll: true }); } part = -1; strip(i); paint(cur < 0); dispatchEvent(new Event('tone')); };
  /* ---------- the sheet that goes from one project to the next ---------- */
  const paper = (a, b, d) => {
    if (lite() || !inked()) return;                       // two sheets may be in the air at once: the newest one starts the film when it lands
    const S = st.getBoundingClientRect(), r = scr.getBoundingClientRect(), y = r.top + r.height / 2 - S.top, x = r.left + r.width / 2 - S.left, flat = lap.offsetWidth < S.width * 0.8;
    // upright: up into the sky above the laptop. Lying: a wide round over the landscape
    const w = Math.round(Math.min(flat ? r.width * 0.27 : r.width * 0.46, 236)), up = bar.offsetHeight + w * 0.74 - y;
    const f = fly(st, { a: P[a].w, b: P[b].w, d, w, from: [x, y], top: flat ? [S.width * 0.34 - x, up * 0.62] : [0, up], side: flat ? [0, r.height * -0.3] : [S.width * 0.2, 0] });
    air = f; if (loud && ear) try { swish(ear, ear.destination, ear.currentTime + 0.01, d); } catch (e) { ear = null; }
    f.done.then(() => { f.e.remove(); if (air !== f) return; air = null; start(); }).catch(() => {});
    lap.animate([{ translate: '0 0' }, { translate: '0 5px', offset: 0.3 }, { translate: '0 -1px', offset: 0.7 }, { translate: '0 0' }], { duration: 330, delay: FLIGHT - 50, easing: 'ease-out' });
  };
  const turn = (i, soft) => {
    if (i === cur || busy) return;
    const old = cur, d = i > old ? 1 : -1; clearTimeout(wait); v.pause(); cur = i;
    const swap = () => { scr.classList.remove('live'); pics.forEach((p, k) => p.classList.toggle('on', k === i)); };
    if (soft || old < 0 || reduce) { swap(); dress(i, 0); lands.forEach((l, k) => l.classList.toggle('on', k === i)); return; }
    busy = true; try { paper(old, i, d); } catch (e) { air = null; }     // it is only an extra: the page goes on without it
    const to = lands[i], from = lands[old], time = { duration: TURN, easing: EASE, fill: 'both' };
    // the next landscape is uncovered by an edge that moves over the old one: two transforms that cancel each other out
    to.classList.add('go'); const a = to.animate([{ transform: `translateY(${d * 100}%)` }, { transform: 'none' }], time), b = to.firstElementChild.animate([{ transform: `translateY(${d * -100}%)` }, { transform: 'none' }], time);
    lid.animate([{ transform: 'rotateX(0deg)', easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: 'rotateX(-52deg)', offset: 0.42, easing: 'cubic-bezier(.16,.9,.3,1)' }, { transform: 'rotateX(0deg)' }], { duration: TURN + 60 });
    // the old words go before the new ones come
    $$('header,.cta', acts[old]).forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], { duration: TURN * 0.42 + 70 }));
    setTimeout(() => { swap(); dress(i, d); }, TURN * 0.42);
    a.onfinish = () => { to.classList.add('on'); to.classList.remove('go'); from.classList.remove('on'); a.cancel(); b.cancel(); busy = false; const n = here(); if (n !== cur) turn(n); else start(); };
    if (navigator.vibrate && !fine) try { navigator.vibrate(5); } catch (e) { /* not allowed */ }
  };
  const here = () => { if (P.length < 2) return 0; const y = -show.getBoundingClientRect().top, one = marks[1].offsetTop || 1; return Math.max(0, Math.min(P.length - 1, Math.round(y / one))); };

  // "1 of 4" goes one project on, and from the last one to what comes after
  $$('.of', st).forEach((b) => b.addEventListener('click', () => { const n = +b.dataset.turn; scrollTo({ top: show.getBoundingClientRect().top + scrollY + (n < P.length ? marks[n].offsetTop : show.offsetHeight - bar.offsetHeight), behavior: reduce ? 'auto' : 'smooth' }); }));

  let frame = 0;
  const look = () => { frame = 0; const r = st.getBoundingClientRect(), h = bar.offsetHeight; const was = root.classList.contains('over'), on = r.top <= h * 0.5 && r.bottom > innerHeight * 0.8; if (was !== on) { root.classList.toggle('over', on); dispatchEvent(new Event('tone')); } root.classList.toggle('slid', on && r.top < -8); if (r.top < innerHeight && r.bottom > 0) turn(here()); };
  addEventListener('scroll', () => { moved = performance.now(); if (!frame) frame = requestAnimationFrame(look); if (near && v.paused) start(); }, { passive: true });
  // a phone that is turned, a window that is pulled: the page stays with the project it was on
  let w0 = innerWidth, keep = -1, till = 0;
  addEventListener('resize', () => {
    if (innerWidth !== w0) { w0 = innerWidth; keep = P.length > 1 && root.classList.contains('over') ? cur : -1; till = performance.now() + 900; }
    if (keep >= 0 && performance.now() < till) scrollTo({ top: show.getBoundingClientRect().top + scrollY + marks[keep].offsetTop, behavior: 'instant' });
    if (!frame) frame = requestAnimationFrame(look);
  });
  turn(here(), true); look();

  new IntersectionObserver((es) => { near = es[0].intersectionRatio > 0.72; if (near && P.length > 1 && !reduce) ink(); start(); }, { threshold: [0, 0.5, 0.72, 0.85, 1] }).observe(scr);
  document.addEventListener('visibilitychange', () => { if (ear && loud) ear[document.hidden ? 'suspend' : 'resume'](); start(); });
  addEventListener('covered', () => { covered = true; start(); }); addEventListener('uncovered', () => { covered = false; start(); });
  if (stopped) st.classList.add('wait');

  // the laptop leans a little towards the pointer
  if (fine && !reduce) {
    let x = 0, y = 0, X = 0, Y = 0, on = 0;
    const f = () => { x += (X - x) * 0.09; y += (Y - y) * 0.09; tilt.style.transform = `rotateY(${x.toFixed(3)}deg) rotateX(${y.toFixed(3)}deg)`; on = Math.abs(X - x) + Math.abs(Y - y) > 0.01 ? requestAnimationFrame(f) : 0; };
    st.addEventListener('pointermove', (e) => { const r = lap.getBoundingClientRect(); X = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)) * 4.2; Y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height)) * -2.6; if (!on) on = requestAnimationFrame(f); }, { passive: true });
    st.addEventListener('pointerleave', () => { X = Y = 0; if (!on) on = requestAnimationFrame(f); });
  }
  // browsers that cannot tie an animation to scrolling open the laptop once it is there
  if (P.length > 1 && !reduce && !CSS.supports('animation-timeline: scroll()')) {
    lid.style.transform = 'rotateX(-80deg)'; new IntersectionObserver((es, o) => { if (es[0].intersectionRatio > 0.4) { o.disconnect(); lid.animate([{ transform: 'rotateX(-80deg)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }); lid.style.transform = ''; } }, { threshold: [0, 0.4, 0.6] }).observe(lap);
  }
};

/* ---------- 49 pages that sort themselves ---------- */
export const pages = () => {
  const box = $('#pages'); if (!box || reduce) return;
  // where the browser can, they sort by the scroll itself (styles); elsewhere once they are in sight
  if (!CSS.supports('animation-timeline: scroll()')) box.classList.add('wild'), new IntersectionObserver((es) => { const r = es[0].intersectionRatio; if (r > 0.55) box.classList.remove('wild'); else if (r === 0) box.classList.add('wild'); }, { threshold: [0, 0.3, 0.55, 0.8] }).observe(box);
  // a tap throws them up once more
  box.addEventListener('click', () => $$('.pg', box).forEach((p, i) => p.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: `translate(${p.style.getPropertyValue('--x')},${p.style.getPropertyValue('--y')}) rotate(${p.style.getPropertyValue('--r')}) scale(1.12)`, offset: 0.36, easing: 'cubic-bezier(.5,0,.15,1)' }, { transform: 'none' }], { duration: 1050, delay: i * 6 })));
};
