import { $, $$, reduce, fine, idle, settled } from './util.js';
import { follow } from './follow.js';

/*
 * The films, one under the other, as in a feed, or the one at the top of a project page. The page scrolls freely past them:
 * nothing is pinned and nothing waits.
 * The film that is most in view plays at once, without sound; the others rest on their picture. Of the next one the beginning is
 * already here, so it starts without a wait, and nobody loads a film he never gets to.
 * A tap shows a film on the whole screen, with sound. The button in its corner turns the sound on right here.
 */
export const feed = () => {
  const cards = $$('.film'); if (!cards.length) return;
  const save = !!(navigator.connection && navigator.connection.saveData), rest = reduce || save, film = cards.map(() => null), part = cards.map(() => 0), along = cards.map(follow);
  let cur = -1, next = -1, wait = 0, still = 0, loud = false, full = null, veiled = false;

  const make = (i, only) => {
    if (i < 0 || i >= cards.length) return null; if (film[i]) { if (!only) film[i].preload = 'auto'; return film[i]; }
    const c = cards[i], v = document.createElement('video'); film[i] = v;
    Object.assign(v, { muted: !loud, defaultMuted: true, playsInline: true, loop: true, preload: only ? 'metadata' : 'auto', disablePictureInPicture: true, disableRemotePlayback: true }); v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
    const shown = () => c.classList.add('live');
    v.addEventListener('playing', () => { along[i].play(v); c.classList.remove('rest'); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(shown); else setTimeout(shown, 40); setTimeout(() => { if (film[i] === v && i === cur) make(i + 1, true); }, 700); });
    v.addEventListener('webkitendfullscreen', leave); v.src = c.dataset.film + '.mp4'; c.prepend(v); c.prepend($('img', c)); return v;
  };
  const drop = (i) => { const v = film[i]; if (!v) return; film[i] = null; along[i].leave(); cards[i].classList.remove('live'); v.pause(); v.removeAttribute('src'); v.load(); v.remove(); };
  const start = (i) => {
    const v = make(i); if (!v) return; v.muted = !loud && v !== full; const p = v.play(); if (!p) return;
    // a phone that saves its battery, or one that wants a finger before it lets sound out
    p.catch((e) => { if (e.name === 'AbortError' || film[i] !== v) return; if (!v.muted) { v.muted = true; v.play().catch(() => cards[i].classList.add('rest')); } else cards[i].classList.add('rest'); });
  };
  const run = () => { film.forEach((v, k) => { if (v && k !== cur && v !== full) v.pause(); }); if (cur < 0 || full) return; if (document.hidden || veiled || rest) { if (film[cur]) film[cur].pause(); return; } start(cur); };
  const turn = (i) => { if (i === cur) return; cur = i; run(); film.forEach((v, k) => { if (v && cur >= 0 && Math.abs(k - cur) > 1) drop(k); }); };

  // which one is in view: the one that shows most of itself, and of two whole ones the one nearer to the middle
  const pick = () => {
    if (full) return; let best = -1, most = 0.5, near = 1e9;
    part.forEach((p, i) => { if (p < 0.5) return; const r = cards[i].getBoundingClientRect(), off = Math.abs(r.top + r.height / 2 - innerHeight * 0.46), whole = Math.min(p, 0.98); if (whole > most + 0.04 || (whole > most - 0.04 && off < near)) { best = i; most = whole; near = off; } });
    if (best === next) return; next = best; clearTimeout(wait); wait = setTimeout(() => turn(next), best < 0 ? 0 : 110);
  };
  const eye = new IntersectionObserver((es) => { es.forEach((e) => { part[cards.indexOf(e.target)] = e.isIntersecting ? e.intersectionRatio : 0; }); pick(); }, { threshold: [0, 0.3, 0.5, 0.7, 0.9, 1] }); cards.forEach((c) => eye.observe(c));
  addEventListener('scroll', () => { clearTimeout(still); still = setTimeout(pick, 120); }, { passive: true });
  // the beginning of the first film comes when everything on the first screen is here, the rest of it when somebody is on the way there
  if (!rest) { settled.then(() => idle(() => { if (cur < 0) make(0, true); })); const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); if (cur < 0) make(0); } }, { rootMargin: '45% 0px' }); o.observe(cards[0]); }

  // sound, here and on the whole screen
  const say = () => $$('.snd').forEach((b) => b.setAttribute('aria-pressed', loud));
  const lay = () => { if (full) full.closest('.film').classList.toggle('lying', !fine && !!document.fullscreenElement && innerHeight > innerWidth * 1.05); };
  addEventListener('resize', () => { if (full) setTimeout(lay, 60); });
  function leave() { if (!full) return; const v = full; full = null; v.controls = false; cards.forEach((c) => c.classList.remove('whole', 'lying')); v.muted = !loud; next = -2; say(); if (rest) v.pause(); setTimeout(pick, 60); }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leave(); });
  cards.forEach((c, i) => {
    $('.snd', c).onclick = () => { if (full) { full.muted = !full.muted; $('.snd', c).setAttribute('aria-pressed', !full.muted); return; } loud = !loud; say(); film.forEach((v) => { if (v) v.muted = !loud; }); if (loud && cur !== i) { next = i; turn(i); } else if (loud) start(i); };
    const open = async () => {
      const v = make(i); cur = next = i; film.forEach((x) => { if (x && x !== v) x.pause(); }); full = v; start(i); $('.snd', c).setAttribute('aria-pressed', true);
      try {
        if (c.requestFullscreen) {
          await c.requestFullscreen({ navigationUI: 'hide' }); c.classList.add('whole'); let turned = false;
          try { await screen.orientation.lock('landscape'); turned = true; } catch (e) { /* this browser does not turn the screen */ }
          // still upright after that? Then the picture lies down on its own
          setTimeout(lay, turned ? 700 : 200);
        } else if (v.webkitEnterFullscreen) { v.controls = true; v.webkitEnterFullscreen(); } else leave();
      } catch (e) { leave(); }
    };
    $('.wide1', c).onclick = () => { if (!full) open(); else if (full.paused) full.play(); else full.pause(); };
    $('.lsc', c).onclick = () => { if (full && document.fullscreenElement) document.exitFullscreen(); else open(); };
    if (rest) c.classList.add('rest');
  });
  // on the way to its page a film takes its place at the top there (view transitions)
  $$('.post a[href^="/work/"]').forEach((l) => l.addEventListener('click', () => { const me = l.closest('.post'); $$('.post').forEach((x) => { $('.film', x).style.viewTransitionName = x === me ? 'lap' : ''; $('h3', x).style.viewTransitionName = x === me ? 'ttl' : ''; }); }));
  // the phone is turned: the film one was looking at stays in view
  let flat = innerWidth > innerHeight; addEventListener('resize', () => { const f = innerWidth > innerHeight; if (f === flat) return; flat = f; const i = cur; if (i >= 0 && !full) setTimeout(() => cards[i].scrollIntoView({ block: 'center', behavior: 'instant' }), 120); });
  document.addEventListener('visibilitychange', run); addEventListener('covered', () => { veiled = true; run(); }); addEventListener('uncovered', () => { veiled = false; run(); });
};
