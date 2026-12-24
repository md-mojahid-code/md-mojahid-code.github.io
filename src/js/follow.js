import { $, $$, reduce, esc, lite, rolling } from './util.js';
import { ink, flight, early } from './papers.js';

/*
 * What goes with a film but does not stand in it: the words above it say what happens right now, letter by letter; the marks below
 * show how far it is, and a tap on one jumps there; and paper flies out of the picture and into it. Nothing here runs per frame:
 * between two events of the film there is only a timer.
 */
export const follow = (card) => {
  const box = card.closest('.front'), say = box && $('.tell', box); if (!say || !card.dataset.play) return { play() {}, leave() {} };
  const { dur, say: S, papers: P } = JSON.parse(card.dataset.play), marks = $$('.marks button', box), lead = say.innerHTML;
  let v = null, part = -1, timer = 0, was = 0, sent = new Set(), air = [], fill = null;

  const letters = (t, from) => t.split(' ').map((w) => `<span class="lw">${[...w].map((c) => `<span class="lt" style="--i:${from++}">${esc(c)}</span>`).join('')}</span>`).join(' ');
  // on screen the letters come one by one. A screen reader gets the sentence as a whole
  const words = (n) => {
    const x = S[n], no = x.n ? `<i class="lt" style="--i:0">${x.n}</i>` : '';
    say.innerHTML = `<p class="vh">${x.n ? `Step ${x.n}. ` : ''}${esc(x.h)}. ${esc(x.s)}</p><div aria-hidden="true"><b>${no}${letters(x.h, 1)}</b><span class="sn" style="--d:${Math.min(0.62, 0.12 + x.h.length * 0.02).toFixed(2)}s">${x.s.split(' ').map((w, i) => `<span class="sw" style="--i:${i}">${esc(w)}</span>`).join(' ')}</span></div>`;
  };
  // the last moment of a film is its first picture again, so by then the words are the first ones too
  const again = dur - 0.7, end = (n) => (S[n + 1] || { t: again }).t;
  const progress = () => {
    if (fill) fill.cancel(); fill = null; const m = marks[part] && marks[part].firstChild, t = v.currentTime; if (!m || t >= again) return; const a = S[part].t, z = end(part), k = Math.min(1, Math.max(0, (t - a) / (z - a)));
    fill = m.animate([{ transform: `scaleX(${k})` }, { transform: 'scaleX(1)' }], { duration: Math.max(1, (z - t) * 1000), fill: 'both' }); if (v.paused) fill.pause();
  };
  const show = (n) => { if (n === part) return; part = n; words(n); marks.forEach((m, k) => { m.classList.toggle('full', k < n); if (k === n) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); }); progress(); };
  const send = (p, wait) => {
    air = air.filter((a) => !a.over); const slow = lite();
    if (reduce || !ink.url || document.fullscreenElement || air.length >= (slow ? 2 : 4) || (slow && rolling(160))) return;
    const B = box.getBoundingClientRect(), F = card.getBoundingClientRect(), wide = F.width < B.width * 0.8, w = F.width * 0.2, speed = F.height * 0.9, free = F.top - (wide ? Math.max(B.top, 60) : say.getBoundingClientRect().bottom) - 6;
    const big = Math.min(1.24, Math.max(0.6, (free * 0.8) / (w * 1.3))), x = F.left - B.left + F.width * p.x, side = p.x < 0.5 ? -1 : 1;
    air.push(flight(box, { folds: slow ? 3 : 5, doc: p.d, x, y: F.top - B.top, w, speed, up: Math.max(24, free - w * 0.8 * big), big, side, far: (side < 0 ? x : B.width - x) + w * 1.1, turn: p.r, into: !!p.i, delay: wait }));
  };
  // looks where the film is, does what is due, and sleeps until the next thing. A film is a loop, so what is due soon can lie at its beginning
  const look = () => {
    clearTimeout(timer); if (!v) return; const t = v.currentTime, over = t < was - 1; was = t; if (over) sent.clear();
    let n = S.length - 1; while (n > 0 && S[n].t > t + 0.03) n--; if (t >= again) n = 0; if (over && n === part) progress(); show(n); if (v.paused) return;
    const F = card.offsetWidth, speed = F * 0.5625 * 0.9; let next = (t >= again ? dur : end(n)) - t;
    P.forEach((p, i) => {
      if (sent.has(i)) return; const L = early(p.i, F * 0.2, speed); let left = p.t - t; if (left < -dur / 2) left += dur;
      if (left < L - 0.05) sent.add(i);                        // too late for this one
      else if (left < L + 0.3) { sent.add(i); send(p, left); } else next = Math.min(next, left - L - 0.12);
    });
    timer = setTimeout(look, Math.max(30, Math.min(1500, next * 1000)));
  };
  const hold = () => { clearTimeout(timer); air.forEach((a) => a.hold()); if (fill) fill.pause(); };
  const on = () => { air.forEach((a) => a.go()); look(); progress(); };
  const clear = () => { air.forEach((a) => a.end()); air = []; sent.clear(); was = 0; };
  // somebody jumped, or the film just began again by itself, which the browser reports the same way
  const jump = () => { if (was > dur - 1 && v.currentTime < 0.8) { look(); return; } const old = part; clear(); look(); if (part === old) progress(); };
  marks.forEach((m, n) => m.addEventListener('click', () => { if (!v) return; v.currentTime = S[n].t + 0.02; jump(); if (v.paused) v.play().catch(() => {}); }));
  const HEAR = { playing: on, pause: hold, waiting: hold, seeked: jump, timeupdate: () => { if (v && v.currentTime < was - 1) look(); } };
  return {
    play(film) { if (v === film) return; ink(); v = film; Object.entries(HEAR).forEach(([k, f]) => v.addEventListener(k, f)); if (!v.paused) on(); },
    // the film is gone: the words of the project come back
    leave() { if (!v) return; Object.entries(HEAR).forEach(([k, f]) => v.removeEventListener(k, f)); hold(); clear(); v = null; part = -1; if (fill) fill.cancel(); fill = null; marks.forEach((m) => { m.classList.remove('full'); m.removeAttribute('aria-current'); }); say.innerHTML = lead; }
  };
};
