/*
 * The film studio, fourth version: the real program fills the whole picture, a camera moves over it, a big pointer works in it.
 * One clock: seek(t) draws the moment t. Films are drawn forwards only, because a real program cannot be wound back.
 * Shots are cut hard, on the beat. Between the scenes a short title stands on a plain ground, in the two colours of the site.
 */
const STUDIO = (() => {
  'use strict';
  const q0 = new URLSearchParams(location.search), F = q0.get('tall') ? { w: 1080, h: 1350 } : { w: 1920, h: 1080 }, D = q0.get('tall') ? { w: 760, h: 950 } : { w: 1280, h: 720 }, K = F.w / D.w, TALL = F.h > F.w;
  const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; }, $ = (s) => document.querySelector(s);
  const view = $('#view'), lens = $('#lens'), world = $('#world'), veil = $('#veil'), words = $('#words'), cursor = $('#cursor'), rose = $('#rose'), sheets = $('#sheets'), papers = [];
  Object.assign(view.style, { width: F.w + 'px', height: F.h + 'px' }); Object.assign(world.style, { width: D.w + 'px', height: D.h + 'px' });
  document.body.classList.toggle('tall', TALL); const tl = gsap.timeline({ paused: true }), events = [], hear = (kind, at, o = {}) => events.push({ kind, at: +Math.max(0, at).toFixed(4), ...o });
  const bezier = (x1, y1, x2, y2) => (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, u = x; const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3; for (let i = 0; i < 26; i++) { const v = at(x1, x2, u); if (Math.abs(v - x) < 1e-6) break; if (v < x) lo = u; else hi = u; u = (lo + hi) / 2; } return at(y1, y2, u); };
  const GLIDE = bezier(0.62, 0, 0.12, 1), HAND = bezier(0.45, 0, 0.12, 1), SOFT = bezier(0.3, 0, 0.2, 1);

  /* ---------- where things are ---------- */
  let appDoc = null;
  const find = (q) => { if (typeof q === 'function') return q(); if (typeof q !== 'string') return q; const e = world.querySelector(q) || (appDoc && appDoc().querySelector(q)); if (!e) throw new Error('nothing found for ' + q); return e; };
  const box = (e) => { if (e.ownerDocument !== document) { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; } let x = 0, y = 0, p = e; while (p && p !== world) { x += p.offsetLeft + (p === e ? 0 : p.clientLeft); y += p.offsetTop + (p === e ? 0 : p.clientTop); p = p.offsetParent; if (p && p !== world) { x -= p.scrollLeft; y -= p.scrollTop; } } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  const rect = (q) => { if (q === 'wide') return { x: 0, y: 0, w: D.w, h: D.h }; if (Array.isArray(q) && typeof q[0] === 'number') return { x: q[0], y: q[1], w: q[2], h: q[3] }; const all = (Array.isArray(q) ? q : [q]).map((s) => box(find(s))), x = Math.min(...all.map((r) => r.x)), y = Math.min(...all.map((r) => r.y)); return { x, y, w: Math.max(...all.map((r) => r.x + r.w)) - x, h: Math.max(...all.map((r) => r.y + r.h)) - y }; };

  /* ---------- the camera ---------- */
  const moves = [{ at: 0, d: 0, from: { x: D.w / 2, y: D.h / 2, s: K }, to: { x: D.w / 2, y: D.h / 2, s: K } }];
  const inside = (c) => { const hw = F.w / 2 / c.s, hh = F.h / 2 / c.s; return { s: c.s, x: Math.min(D.w - hw, Math.max(hw, c.x)), y: Math.min(D.h - hh, Math.max(hh, c.y)) }; };
  const aim = (q, { z = 2, pad = 18, dx = 0, dy = 0 } = {}) => { if (q === 'wide') return { x: D.w / 2, y: D.h / 2, s: K }; const r = rect(q); return inside({ x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy, s: K * Math.max(1, Math.min(z, D.w / (r.w + pad * 2), D.h / (r.h + pad * 2))) }); };
  const path = (m, t) => { const k = m.d ? GLIDE((t - m.at) / m.d) : 1, a = m.from, b = m.to; if (k >= 1) return b; const s = a.s * (b.s / a.s) ** k; if (Math.abs(b.s / a.s - 1) < 0.02) return inside({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s }); return inside(b.s > a.s ? { x: b.x - ((b.x - a.x) * a.s * (1 - k)) / s, y: b.y - ((b.y - a.y) * a.s * (1 - k)) / s, s } : { x: a.x + ((b.x - a.x) * b.s * k) / s, y: a.y + ((b.y - a.y) * b.s * k) / s, s }); };
  const cam = (t) => { let i = 0; for (let j = 0; j < moves.length; j++) if (moves[j].at <= t + 1e-6) i = j; else break; return path(moves[i], t); };

  /* ---------- out of focus and back ---------- */
  const titles = [], FIN = 0.2, FOUT = 0.2;
  const blur = (t) => { let a = 0; for (const x of titles) a = Math.max(a, Math.min(x.first || (x.loop && t >= x.at) ? 1 : SOFT((t - x.at) / FIN), 1 - SOFT((t - x.off) / FOUT))); return Math.max(0, a); };

  /* ---------- the hand. It leans into its way and swings back a little ---------- */
  const hand = [], shown = [], clicks = [];
  const cur = (t) => { let m = null; for (const x of hand) if (x.at <= t) m = x; else break; if (!m) return hand.length ? hand[0].from : { x: D.w / 2, y: D.h / 2 }; const k = m.d ? HAND((t - m.at) / m.d) : 1, dx = m.to.x - m.from.x, dy = m.to.y - m.from.y, bow = Math.sin(Math.min(1, k) * Math.PI) * (m.bow === undefined ? 0.09 : m.bow); return { x: m.from.x + dx * k - dy * bow, y: m.from.y + dy * k + dx * bow }; };
  const lean = (t) => { let r = 0; const h = 0.012; for (let i = 0; i < 34; i++) { const u = t - i * h, a = cur(u - h), b = cur(u); if (Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > 60) break; r += ((b.x - a.x) * 1.2 - (b.y - a.y) * 0.5) * Math.exp((-i * h) / 0.09) * Math.cos((i * h * 2 * Math.PI) / 0.4); } return Math.max(-52, Math.min(52, r * 0.62)); };

  const later = []; let dur = 0, last = -1;
  const place = (t) => { const c = cam(t); return { c, X: (p) => F.w / 2 + (p.x - c.x) * c.s, Y: (p) => F.h / 2 + (p.y - c.y) * c.s }; };
  const seek = (t) => {
    // what a script asked for at this moment
    for (let i = 0; i < later.length; i++) if (later[i].at <= t + 1e-6 && !later[i].done) { const l = later[i], was = [moves.length, hand.length, clicks.length, events.length]; try { l.fn(l.at); l.done = true; } catch (e) { moves.length = was[0]; hand.length = was[1]; clicks.length = was[2]; events.length = was[3]; return { wait: String(e.message || e) }; } }
    tl.time(t, false);
    const { c, X, Y } = place(t), a = blur(t); world.style.transform = `translate(${F.w / 2 - c.x * c.s}px,${F.h / 2 - c.y * c.s}px) scale(${c.s})`;
    veil.style.opacity = a.toFixed(3); if (a > 0) rose.style.transform = `rotate(${((t / (dur || 50)) * 65.4545).toFixed(3)}deg)`;     // two of its eleven leaves: the loop has no seam
    const out = { press: [], move: null };
    if (hand.length) {
      const p = cur(t); let on = 0; for (const [at, v] of shown) if (t >= at) on = v ? Math.min(1, (t - at) / 0.18) : 1 - Math.min(1, (t - at) / 0.14);
      let press = 0, ring = -1; for (const [x, soft] of clicks) { const d = t - x; if (d > -0.08 && d < 0.26) press = Math.max(press, d < 0 ? 1 + d / 0.08 : 1 - d / 0.26); if (d >= 0 && d < 0.5) ring = d / 0.5; if (!soft && x <= t + 1e-6 && x > last + 1e-6) out.press.push('down'); if (!soft && x + 0.09 <= t + 1e-6 && x + 0.09 > last + 1e-6) out.press.push('up'); }
      const S = (TALL ? 2.1 : 2.5) * (c.s / K) ** 0.5; cursor.style.transform = `translate(${X(p)}px,${Y(p)}px) scale(${S})`; cursor.style.opacity = on * (1 - a);
      cursor.lastElementChild.style.transform = `rotate(${lean(t).toFixed(2)}deg) scale(${(1 - press * 0.16).toFixed(3)})`; cursor.firstElementChild.style.cssText = ring < 0 ? 'opacity:0' : `opacity:${((1 - ring) * 0.5).toFixed(3)};transform:scale(${(0.15 + ring * 0.95).toFixed(3)})`;
      out.move = on > 0.05 && a < 0.5 ? [X(p), Y(p)] : [F.w - 3, F.h - 3];
    }
    last = t; return out;
  };

  const chapters = [];
  const k = {
    F, D, K, TALL, tl, el, find, rect, hear, world, cam,
    tempo(bpm) { k.beat = 60 / bpm; return (n) => +(n * k.beat).toFixed(4); },
    at(t, fn) { later.push({ at: t, fn }); later.sort((a, b) => a.at - b.at); },
    // the real program: a page that runs in the picture
    program(url, doc) { const f = document.createElement('iframe'); f.src = url; f.id = 'program'; Object.assign(f.style, { width: D.w + 'px', height: D.h + 'px' }); world.append(f); appDoc = () => doc(f); return f; },
    app: () => appDoc(),
    // an element of the program by its text
    by: (text, sel = 'button,a,[role=button],[onclick]') => () => { const l = [...appDoc().querySelectorAll(sel)].filter((e) => (e.innerText || '').trim().startsWith(text) && e.getBoundingClientRect().width > 0); if (!l.length) throw new Error('no ' + text); return l.sort((a, b) => a.innerText.length - b.innerText.length)[0]; },
    add(html, { x = 0, y = 0, w, h, cls = '', id } = {}) { const e = el(cls, html); if (id) e.id = id; Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w ? w + 'px' : '', height: h ? h + 'px' : '' }); world.append(e); return e; },
    look(q, at, o = {}) { const d = o.d || 0.85, from = cam(at), to = aim(q, o); moves.push({ at, d, from, to }); moves.sort((a, b) => a.at - b.at); hear('move', at, { d, up: to.s >= from.s }); return to; },
    // a hard cut to another picture, always on a whole frame
    cut(q, at, o = {}) { at = Math.round(at * 60) / 60; const to = aim(q, o); moves.push({ at, d: 0, from: to, to }); moves.sort((a, b) => a.at - b.at); return to; },
    // a slow drift while something is being read
    drift(at, d, { z = 1.05, dx = 0, dy = 0 } = {}) { const from = cam(at), to = inside({ x: from.x + dx, y: from.y + dy, s: from.s * z }); moves.push({ at, d, from, to, slow: true }); moves.sort((a, b) => a.at - b.at); },
    title(at, off, text, { n = '', s = '', t = '', first = false, loop = false, late = 0 } = {}) {
      const e = el('title', text.split('|').map((l) => `<span class="l">${l.trim().split(' ').map((w) => `<span class="w">${[...w].map((c) => `<span class="c">${c}</span>`).join('')}</span>`).join(' ')}</span>`).join('')); words.append(e);
      const m = Math.max(...[...e.children].map((l) => l.offsetWidth)); e.style.fontSize = Math.min(TALL ? 118 : 158, (100 * F.w * (TALL ? 0.86 : 0.84)) / m) + 'px'; titles.push({ at: loop ? at - 0.02 : at, off, first, loop });
      const all = [...e.querySelectorAll('.c')], nw = e.querySelectorAll('.w').length; if (!first) gsap.set(all, { autoAlpha: 0, y: 44 });
      if (!first) all.forEach((w, i) => { const a = at + 0.1 + late + i * Math.min(0.026, 0.62 / all.length); tl.to(w, { autoAlpha: 1, duration: 0.18, ease: 'power1.out' }, a).to(w, { y: 0, duration: 0.46, ease: 'power3.out' }, a); });
      tl.to(e, { autoAlpha: 0, duration: 0.14, ease: 'none' }, off - 0.04); hear('title', at + 0.12, { n: nw }); hear('blur', at, { d: off - at }); if (!loop) chapters.push({ t: +at.toFixed(3), n: String(n), title: t || text.replace(/\|/g, ' '), text: s });
    },
    // words that go with the film but do not stand in it: the page shows them above the picture
    say(at, n, t, s) { chapters.push({ t: +at.toFixed(3), n: String(n), title: t, text: s }); chapters.sort((a, b) => a.t - b.t); },
    // a sheet of paper that leaves the picture over its top edge, or comes in there. `at` is the moment when its middle crosses the edge, x where (0 to 1).
    // p is where in the picture it starts or ends. The page goes on with the flight outside of the film. doc: invoice, journal, statement, reconciliation
    sheet(doc, at, { dir = 'out', x = 0.5, p = [0.5, 0.62], small = 0.26, turn = 5, pic } = {}) {
      const W = F.w * 0.2, H = W * 1.3, V = F.h * 0.9, e = el('sheet'), n = ['invoice', 'journal', 'statement', 'reconciliation'].indexOf(doc); if (n < 0) throw new Error('no paper called ' + doc);
      e.style.cssText = `width:${W}px;height:${H}px;left:${-W / 2}px;top:${-H / 2}px;background-position:${n * 33.33333}% 0`; if (pic) e.style.background = pic; sheets.append(e);
      const A = 0.85, B = 0.34, S = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); }, o = { u: -A };
      const draw = () => { const u = o.u, y0 = p[1] * F.h, y1 = V * 0.25, h = Math.min(1, Math.max(0, (u + A) / (A - 0.25))), y = u >= -0.25 ? -V * u : (2 * h ** 3 - 3 * h * h + 1) * y0 + (3 * h * h - 2 * h ** 3) * y1 + (h ** 3 - h * h) * -V * (A - 0.25);
        const X = p[0] * F.w + (x - p[0]) * F.w * S(-A, -0.12, u), on = u > -A + 1e-4 && u < B - 1e-4; gsap.set(e, { x: X, y, scale: small + (1 - small) * S(-A, -0.22, u), rotation: -turn * 1.4 + turn * 2.4 * S(-A, 0, u), opacity: Math.min(1, (u + A) / 0.12), visibility: on ? 'visible' : 'hidden' }); };
      if (dir === 'out') tl.fromTo(o, { u: -A }, { u: B, duration: A + B, ease: 'none', onUpdate: draw, immediateRender: false }, at - A); else tl.fromTo(o, { u: B }, { u: -A, duration: A + B, ease: 'none', onUpdate: draw, immediateRender: false }, at - B);
      hear('paper', at, { dir, x }); if (dir === 'in') hear('land', at + A - 0.06, {}); papers.push({ t: +at.toFixed(3), doc, dir, x, turn });
    },
    // from here on the tool works, and the music opens up. Before that the work is done by hand, and it sounds muffled
    tool(at) { hear('tool', at); },
    hand(at, on = true) { shown.push([at, on ? 1 : 0]); },
    put(q, at, { dx = 0, dy = 0 } = {}) { const r = rect(q), p = { x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy }; hand.push({ at, d: 0, from: p, to: p }); },
    go(q, at, { d = 0.7, dx = 0, dy = 0, bow } = {}) { const r = rect(q), to = { x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy }; hand.push({ at: at - d, d, from: hand.length ? cur(at - d) : to, to, bow }); hand.sort((a, b) => a.at - b.at); },
    click(q, at, o = {}) { k.go(q, at - 0.06, o); clicks.push([at, !!o.soft]); hear('click', at); },
    scroll(q, to, at, { d = 1.2, ease = 'power2.inOut' } = {}) { const e = find(q), o = { v: e.scrollTop }; tl.to(o, { v: to, duration: d, ease, onUpdate() { e.scrollTop = o.v; } }, at); hear('scroll', at, { d }); },
    open(q, at, { y = 22, x = 0, s = 0.965, d = 0.6, stagger = 0.05, sound = 'pop', o = '50% 50%' } = {}) { tl.fromTo(q, { autoAlpha: 0, y, x, scale: s, transformOrigin: o }, { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: d, stagger, ease: 'expo.out' }, at); if (sound) hear(sound, at); },
    close(q, at, { y = -10, s = 0.97, d = 0.22 } = {}) { tl.to(q, { autoAlpha: 0, y, scale: s, duration: d, ease: 'power2.in' }, at); },
    all: (q) => [...world.querySelectorAll(q)],
    rows(q, at, { stagger = 0.045, y = 9, d = 0.4, sound = 'row', every = 1 } = {}) { const l = typeof q === 'string' ? k.all(q) : q; tl.fromTo(l, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: d, stagger, ease: 'power3.out' }, at); if (sound) l.forEach((_, i) => { if (i % every === 0) hear(sound, at + i * stagger, { i: i / every, of: l.length }); }); return at + l.length * stagger; },
    type(q, text, at, { cps = 40, quiet = false } = {}) { const e = find(q), was = e.textContent, o = { n: 0 }, d = Math.max(0.03, text.length / cps); tl.to(o, { n: text.length, duration: d, ease: 'none', onUpdate() { const s = tl.time() < at - 1e-3 ? was : text.slice(0, Math.round(o.n)); if (e.textContent !== s) e.textContent = s; } }, at); if (!quiet) hear('keys', at, { n: text.length, d }); return at + d; },
    set(q, text, at) { const e = find(q); tl.call(() => { e.textContent = text; }, null, at); },
    count(q, a, b, at, { d = 0.8, f = (v) => Math.round(v).toLocaleString('en-US'), ease = 'power2.inOut', quiet = false } = {}) { const e = find(q), o = { v: a }; e.textContent = f(a); tl.to(o, { v: b, duration: d, ease, onUpdate() { e.textContent = f(o.v); } }, at); if (!quiet) hear('count', at, { d }); },
    cls(q, name, at, on = true) { const l = typeof q === 'string' ? k.all(q) : [q]; tl.call(() => l.forEach((e) => e.classList.toggle(name, on)), null, at); },
    // a frame of light round the thing one should look at
    ring(q, at, off, { pad = 5 } = {}) { const r = rect(q), e = k.add('', { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2, cls: 'ring' }); tl.fromTo(e, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' }, at).to(e, { autoAlpha: 0, duration: 0.25 }, off); hear('pen', at, {}); return e; },
    press(q, at) { tl.to(q, { scale: 0.96, duration: 0.07, yoyo: true, repeat: 1 }, at - 0.02); },
    css(text) { document.head.append(Object.assign(document.createElement('style'), { textContent: text })); },
    tone(c) { veil.style.background = c; view.style.background = c; },
    end(t) { dur = +t.toFixed(4); }
  };
  // the camera inside one frame, for the blur of a real camera
  const relative = (t, dt, n) => { if (titles.some((x) => t > x.at && t < x.off + 0.2) || moves.some((m) => !m.d && Math.abs(m.at - t) < 0.03)) return []; const c = cam(t), out = []; let far = 0; for (let i = 0; i < n; i++) { const q = cam(t + dt * ((i + 0.5) / n - 0.5)), r = q.s / c.s, tx = (F.w / 2) * (1 - r) + (c.x - q.x) * q.s, ty = (F.h / 2) * (1 - r) + (c.y - q.y) * q.s; out.push([r, tx, ty]); far = Math.max(far, Math.abs(tx), Math.abs(ty), Math.abs(tx + (r - 1) * F.w), Math.abs(ty + (r - 1) * F.h)); } return far < 0.9 ? [] : out; };
  return { k, seek, relative, async start(script) { await Promise.all(['800 66px Show', '600 20px Com', '500 20px Inter', '700 20px Inter'].map((f) => document.fonts.load(f))); await document.fonts.ready; await script(k); await document.fonts.ready; window.READY = { dur, w: F.w, h: F.h, beat: k.beat, beats: +(dur / k.beat).toFixed(2), app: !!appDoc }; }, report: () => ({ dur, beat: k.beat, chapters, papers: papers.sort((a, b) => a.t - b.t), events: events.slice().sort((a, b) => a.at - b.at) }) };
})();
