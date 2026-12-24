// The page on a stepped clock: timers, frames, CSS and script animations, the SVG eye and videos all move only when told
(() => {
  const real = { raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), now: performance.now.bind(performance) };
  let now = 1, id = 1; const rafs = new Map(), timers = new Map(), seen = new WeakSet();
  performance.now = () => now; window.__honest = (on) => { const r = real.now(); performance.now = on ? () => now + real.now() - r : () => now; }; const d0 = Date.now(); Date.now = () => d0 + now;
  window.requestAnimationFrame = (f) => { const i = id++; rafs.set(i, f); return i; }; window.cancelAnimationFrame = (i) => rafs.delete(i);
  window.setTimeout = (f, ms = 0, ...a) => { const i = id++; timers.set(i, { t: now + Math.max(0, +ms || 0), f: () => f(...a) }); return i; };
  window.setInterval = (f, ms = 16, ...a) => { const i = id++; timers.set(i, { t: now + ms, every: Math.max(1, ms), f: () => f(...a) }); return i; };
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  window.requestIdleCallback = (f) => window.setTimeout(() => f({ timeRemaining: () => 12, didTimeout: false }), 1);
  const M = HTMLMediaElement.prototype;
  Object.defineProperty(M, 'paused', { configurable: true, get() { return !this.__on; } });
  M.play = function () { if (!this.__on) { this.__on = true; const go = () => { if (this.__on) { this.dispatchEvent(new Event('play')); this.dispatchEvent(new Event('playing')); } }; if (this.readyState >= 2) Promise.resolve().then(go); else this.addEventListener('loadeddata', go, { once: true }); } return Promise.resolve(); };
  M.pause = function () { if (this.__on) { this.__on = false; this.dispatchEvent(new Event('pause')); } };
  const film = (v, dt) => {
    if (!v.__on || v.readyState < 2) return null;
    if (v.__t === undefined || Math.abs(v.currentTime - v.__t) > 0.05) v.__t = v.currentTime;
    let t = v.__t + dt / 1000;
    if (t >= v.duration - 0.005) { if (v.loop) t = 0.001; else { v.__on = false; v.dispatchEvent(new Event('ended')); return null; } }
    v.__t = t; return new Promise((ok) => { const d = () => { v.removeEventListener('seeked', d); ok(); }; v.addEventListener('seeked', d); v.currentTime = t; real.st(d, 700); });
  };
  window.__tick = async (dt) => {
    now += dt;
    for (const [i, t] of [...timers].sort((a, b) => a[1].t - b[1].t)) if (t.t <= now && timers.has(i)) { if (t.every) t.t += t.every; else timers.delete(i); try { t.f(); } catch (e) { console.error(e); } }
    const r = [...rafs.values()]; rafs.clear(); r.forEach((f) => { try { f(now); } catch (e) { console.error(e); } });
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue;
      if (!seen.has(a)) { seen.add(a); try { a.pause(); if (a.currentTime === null || a.currentTime > 60) a.currentTime = 0; } catch (e) { continue; } }
      const end = a.effect ? a.effect.getComputedTiming().endTime : 0, t = (a.currentTime || 0) + dt;
      try { if (t >= end) a.finish(); else a.currentTime = t; } catch (e) { /* it is gone */ }
    }
    document.querySelectorAll('svg.eye').forEach((e) => { e.pauseAnimations(); e.setCurrentTime(now / 1000); });
    await Promise.all([...document.querySelectorAll('video')].map((v) => film(v, dt)));
    
  };
})();
