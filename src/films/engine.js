/*
 * The film stage. A film is a page with one clock: seek(t) draws any moment, so render.py can shoot it frame by frame.
 *
 *   the words stand in the sky, the windows stand in the world, and a camera moves over the world.
 *
 * Every film is made twice: tall (864 x 1080) for phones and wide (1600 x 900) for laptops. The camera looks at things,
 * not at coordinates, so one script gives both.
 */
const FILM = (() => {
  'use strict';
  const TALL = new URLSearchParams(location.search).get('f') !== 'wide';
  const F = TALL ? { w: 864, h: 1080, cap: 238 } : { w: 1600, h: 900, cap: 134 };
  document.documentElement.classList.add(TALL ? 'tall' : 'wide');
  const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const frame = document.getElementById('frame');
  const sun = el('sun'), art = el('art', '', 'img'), zone = el('zone'), lift = el('lift'), world = el('world'), cursor = el('cursor', '<svg viewBox="0 0 28 34"><path d="M3 2l21.500 15.500-10.200 1.500 5.700 11.200-4.800 2.300-5.600-11.300L3 28.500z"/></svg><i></i>'), caps = el('caps'), cards = el('cards');
  frame.append(sun, art, zone, caps, cards); zone.append(lift); lift.append(world); world.append(cursor);
  Object.assign(frame.style, { width: F.w + 'px', height: F.h + 'px' });
  Object.assign(zone.style, { top: F.cap + 'px', width: F.w + 'px', height: F.h - F.cap + 'px' });
  const Z = { w: F.w, h: F.h - F.cap };
  const tl = gsap.timeline({ paused: true });

  /* ---------- easing: leaves at once, lands softly ---------- */
  const bezier = (x1, y1, x2, y2) => (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = 1, u = x;
    const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
    for (let i = 0; i < 26; i++) { const v = at(x1, x2, u); if (Math.abs(v - x) < 1e-6) break; if (v < x) lo = u; else hi = u; u = (lo + hi) / 2; }
    return at(y1, y2, u);
  };
  const SNAP = bezier(0.66, 0, 0.09, 1), HAND = bezier(0.45, 0, 0.12, 1);

  /* ---------- where things are, moving parts ignored ---------- */
  const find = (q) => {
    if (typeof q !== 'string') return q;
    const [f, s] = q.split('::'), e = s === undefined ? document.querySelector(q) : document.getElementById(f).contentDocument.querySelector(s);
    if (!e) throw new Error('nothing found for ' + q);
    return e;
  };
  const box = (e) => {
    if (e.ownerDocument !== document) { const r = e.getBoundingClientRect(), b = box(e.ownerDocument.defaultView.frameElement); return { x: b.x + r.left, y: b.y + r.top, w: r.width, h: r.height }; }
    let x = 0, y = 0, p = e;
    while (p && p !== world) { x += p.offsetLeft + (p === e ? 0 : p.clientLeft); y += p.offsetTop + (p === e ? 0 : p.clientTop); p = p.offsetParent; if (p && p !== world) { x -= p.scrollLeft; y -= p.scrollTop; } }
    return { x, y, w: e.offsetWidth, h: e.offsetHeight };
  };
  const rect = (q) => {
    if (Array.isArray(q) && typeof q[0] === 'number') return { x: q[0], y: q[1], w: q[2], h: q[3] };
    const all = (Array.isArray(q) ? q : [q]).map((s) => box(find(s))), x = Math.min(...all.map((r) => r.x)), y = Math.min(...all.map((r) => r.y));
    return { x, y, w: Math.max(...all.map((r) => r.x + r.w)) - x, h: Math.max(...all.map((r) => r.y + r.h)) - y };
  };

  /* ---------- the camera ---------- */
  const moves = [];
  let first = { x: 0, y: 0, s: 1 };
  const step = (m, t) => {
    const k = m.d ? m.e(Math.min(1, Math.max(0, (t - m.at) / m.d))) : 1, a = m.from, b = m.to;
    if (k >= 1) return b;
    const s = a.s * (b.s / a.s) ** k;
    if (Math.abs(b.s / a.s - 1) < 0.02) return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s };
    // the thing we go to (or come from) travels in a straight line over the picture
    if (b.s > a.s) return { x: b.x - ((b.x - a.x) * a.s * (1 - k)) / s, y: b.y - ((b.y - a.y) * a.s * (1 - k)) / s, s };
    return { x: a.x + ((b.x - a.x) * b.s * k) / s, y: a.y + ((b.y - a.y) * b.s * k) / s, s };
  };
  const cam = (t) => { let m = null; for (const x of moves) if (x.at <= t) m = x; else break; return m ? step(m, t) : first; };

  /* ---------- the hand ---------- */
  const hand = [], shown = [], clicks = [];
  const cur = (t) => {
    let m = null; for (const x of hand) if (x.at <= t) m = x; else break;
    if (!m) return hand.length ? hand[0].from : { x: 0, y: 0 };
    const k = m.d ? HAND(Math.min(1, (t - m.at) / m.d)) : 1, dx = m.to.x - m.from.x, dy = m.to.y - m.from.y, bow = Math.sin(k * Math.PI) * 0.06;
    return { x: m.from.x + dx * k - dy * bow, y: m.from.y + dy * k + dx * bow };
  };

  const chapters = [], busy = [];
  const mark = (a, b) => busy.push([a, b]);
  let dur = 0, look0 = null, artAt = { x: 0, y: 0 }, hasSun = false;

  const draw = (t) => {
    tl.time(t, false);
    const c = cam(t), tx = Z.w / 2 - c.x * c.s, ty = Z.h / 2 - c.y * c.s;
    world.style.transform = `translate(${tx}px,${ty}px) scale(${c.s})`;
    if (hand.length) {
      const p = cur(t); let on = 0; for (const [a, v] of shown) if (t >= a) on = v ? Math.min(1, (t - a) / 0.14) : 1 - Math.min(1, (t - a) / 0.14);
      let press = 0, ring = -1; for (const a of clicks) { const d = t - a; if (d > -0.09 && d < 0.2) press = Math.max(press, d < 0 ? 1 + d / 0.09 : 1 - d / 0.2); if (d >= 0 && d < 0.5) ring = d / 0.5; }
      const size = (TALL ? 1.5 : 1.35) / c.s ** 0.72;
      cursor.style.transform = `translate(${p.x}px,${p.y}px) scale(${size * (1 - press * 0.16)})`; cursor.style.opacity = on;
      cursor.lastChild.style.cssText = ring < 0 ? 'opacity:0' : `opacity:${(1 - ring) * 0.9};transform:scale(${0.2 + ring * 1.1})`;
    }
  };

  /* ---------- what a film script can say ---------- */
  const k = {
    F, TALL, tl, el, find, rect, world, sun, art,
    pick: (tall, wide) => (TALL ? tall : wide),
    add(html, { x = 0, y = 0, w, h, cls = '', id } = {}) { const e = el(cls, html); if (id) e.id = id; Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w ? w + 'px' : '', height: h ? h + 'px' : '' }); world.insertBefore(e, cursor); return e; },
    win(id, { x, y, w, h, title, kind = 'plain', html = '' }) { return k.add(`<div class="bar"><b class="gl"></b><span>${title}</span></div><div class="in">${html}</div>`, { x, y, w, h, id, cls: 'win ' + kind }); },
    // a real screen of a real app, standing still until the film moves it
    async page(id, url, { x, y, w, h, title }) {
      const e = k.win(id + 'W', { x, y, w, h: h + 52, title, kind: 'app' }), f = document.createElement('iframe'); f.id = id; Object.assign(f.style, { display: 'block', border: 0, width: w + 'px', height: h + 'px' }); e.lastChild.append(f);
      const html = await (await fetch(url)).text(), calm = '<style>@font-face{font-family:Inter;src:url(/nm/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2) format("woff2");font-weight:100 900}*,*::before,*::after{transition:none!important;animation:none!important}html{text-rendering:geometricPrecision}.pen{position:absolute;inset:3px 2px;background:#ffcf6b;border-radius:5px;transform-origin:0 50%;z-index:-1}.pen.green{background:#b9e7c9}</style></head>';
      await new Promise((ok) => { f.onload = ok; f.srcdoc = html.replace('</head>', calm); }); await f.contentDocument.fonts.ready; return e;
    },
    // the camera goes to one thing, or to several at once
    look(q, { at, d = 0.72, pad = TALL ? 26 : 40, max = 3.4, min = 0.1, dx = 0, dy = 0, e = SNAP } = {}) {
      const r = rect(q), s = Math.max(min, Math.min(max, Z.w / (r.w + pad * 2), Z.h / (r.h + pad * 2))), to = { x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy, s };
      if (!look0) { look0 = first = to; if (at === undefined) return to; }
      moves.push({ at, d, e, from: cam(at), to }); mark(at, at + d); return to;
    },
    cut(q, o) { return k.look(q, { ...o, d: 0 }); },
    // the pointer
    hand(at, on = true) { shown.push([at, on ? 1 : 0]); mark(at, at + 0.15); },
    go(q, { at, d = 0.55, dx = 0, dy = 0 } = {}) { const r = rect(q), to = { x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy }; hand.push({ at: at - d, d, from: hand.length ? cur(at - d) : to, to }); mark(at - d, at); },
    click(q, o) { k.go(q, o); clicks.push(o.at + 0.04); mark(o.at - 0.1, o.at + 0.6); return o.at + 0.08; },
    // the words in the sky
    say(at, { n = '', t, s = '', c = '' }) {
      const e = el('cap' + (n && isNaN(n) ? ' word' : ''), `${n ? `<div class="n"><span>${n}</span></div>` : ''}<div class="tt"><h2>${t.split('|').map((l) => `<span><b>${l}</b></span>`).join('')}</h2>${s ? `<p>${s}</p>` : ''}</div>`); caps.append(e);
      if (k.last) tl.to(k.last.querySelectorAll('h2 b,.n span'), { yPercent: -112, duration: 0.26, ease: 'power3.in' }, at - 0.2).to(k.last.querySelector('p'), { autoAlpha: 0, duration: 0.18 }, at - 0.2).set(k.last, { autoAlpha: 0 }, at + 0.08);
      gsap.set(e, { autoAlpha: 0 }); tl.set(e, { autoAlpha: 1 }, at);
      tl.fromTo(e.querySelectorAll('.n span,h2 b'), { yPercent: 112 }, { yPercent: 0, duration: 0.62, stagger: 0.05, ease: 'expo.out' }, at);
      if (s) tl.fromTo(e.querySelector('p'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, at + 0.14);
      k.last = e; chapters.push({ t: +at.toFixed(2), n, title: c || t.replace(/\|/g, ' '), text: s });
    },
    hush(at) { if (k.last) tl.to(k.last.querySelectorAll('h2 b,.n span'), { yPercent: -112, duration: 0.26, ease: 'power3.in' }, at).to(k.last.querySelector('p'), { autoAlpha: 0, duration: 0.18 }, at).set(k.last, { autoAlpha: 0 }, at + 0.3); k.last = null; },
    // a sentence over the whole picture
    card(from, to, text, { cls = '', chapter = '' } = {}) {
      const e = el('card ' + cls, text.split('|').map((l) => `<span class="l">${l.trim().split(' ').map((w) => `<span class="w"><b>${w}</b></span>`).join(' ')}</span>`).join('')); cards.append(e); const w = e.querySelectorAll('b');
      if (from === null) gsap.set(w, { yPercent: 0 }); else { gsap.set(e, { autoAlpha: 0 }); tl.set(e, { autoAlpha: 1 }, from); } if (from !== null) tl.fromTo(w, { yPercent: 115 }, { yPercent: 0, duration: 0.7, stagger: 0.028, ease: 'expo.out' }, from);
      if (to !== null) tl.to(w, { yPercent: -115, duration: 0.3, stagger: 0.012, ease: 'power3.in' }, to - 0.3).set(e, { autoAlpha: 0 }, to + 0.25);
      if (chapter) chapters.push({ t: +(from || 0).toFixed(2), n: '', title: chapter, text: '' });
      return e;
    },
    // the windows leave the picture and come back
    down(at) { tl.to(lift, { y: Z.h * 1.25, duration: 0.42, ease: 'power3.in' }, at).set(lift, { autoAlpha: 0 }, at + 0.43); },
    up(at) { tl.set(lift, { autoAlpha: 1 }, at).fromTo(lift, { y: Z.h * 1.05 }, { y: 0, duration: 0.85, ease: 'expo.out', immediateRender: false }, at + 0.001); },
    rise(q, at, { y = 90, x = 0, s = 0.94, r = 0, d = 0.7, stagger = 0 } = {}) { tl.fromTo(typeof q === 'string' && !q.includes('::') ? q : Array.isArray(q) ? q.map(find) : find(q), { autoAlpha: 0, y, x, scale: s, rotation: r }, { autoAlpha: 1, y: 0, x: 0, scale: 1, rotation: 0, duration: d, stagger, ease: 'expo.out' }, at); },
    leave(q, at, { y = -30, x = 0, s = 0.96, d = 0.3 } = {}) { tl.to(typeof q === 'string' && !q.includes('::') ? q : find(q), { autoAlpha: 0, y, x, scale: s, duration: d, ease: 'power2.in' }, at); },
    all: (q) => { const [f, s] = q.split('::'); return s === undefined ? [...document.querySelectorAll(q)] : [...document.getElementById(f).contentDocument.querySelectorAll(s)]; },
    // letters appear one by one
    type(q, text, { at, cps = 60 } = {}) { const e = find(q), o = { n: 0 }, d = text.length / cps; e.textContent = ''; tl.to(o, { n: text.length, duration: d, ease: 'none', onUpdate() { const s = text.slice(0, Math.round(o.n)); if (e.textContent !== s) e.textContent = s; } }, at); return at + d; },
    count(q, a, b, { at, d = 0.7, f = (v) => Math.round(v).toLocaleString('en-US'), ease = 'power2.inOut' } = {}) { const e = find(q), o = { v: a }; e.textContent = f(a); tl.to(o, { v: b, duration: d, ease, onUpdate() { e.textContent = f(o.v); } }, at); },
    // a marker pen
    pen(q, at, { cls = '', d = 0.34 } = {}) { const e = find(q), i = e.ownerDocument.createElement('i'); i.className = 'pen ' + cls; if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.prepend(i); tl.fromTo(i, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'power3.out' }, at); return i; },
    swap(q, text, at, { d = 0.2 } = {}) { const e = find(q), was = e.textContent, o = { v: 0 }; tl.to(e, { autoAlpha: 0, y: -6, duration: d / 2, ease: 'power2.in' }, at).to(o, { v: 1, duration: 0.001, onUpdate() { e.textContent = o.v ? text : was; }, onReverseComplete() { e.textContent = was; } }, at + d / 2).fromTo(e, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: d, ease: 'power2.out', immediateRender: false }, at + d / 2 + 0.002); },
    cls(q, name, at) { const e = find(q), was = e.className; tl.set(e, { attr: { class: (was + ' ' + name).trim() } }, at); },
    rows(q, at, { stagger = 0.03, y = 10, d = 0.3 } = {}) { tl.fromTo(k.all(q), { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: d, stagger, ease: 'power3.out' }, at); },
    // a value leaves its cell and lands in a field
    fly(from, to, text, at, { d = 0.3, keep = true } = {}) {
      const a = rect(from), b = rect(to), e = k.add(text, { x: a.x + 4, y: a.y + (a.h - 40) / 2, cls: 'fly' }), dx = b.x - a.x, dy = b.y + b.h / 2 - (a.y + a.h / 2);
      tl.fromTo(e, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.07 }, at).to(e, { x: dx, duration: d, ease: 'power2.inOut' }, at + 0.03).to(e, { y: dy, duration: d, ease: 'power3.inOut' }, at + 0.03).to(e, { autoAlpha: 0, scale: 0.96, duration: 0.09 }, at + d);
      if (keep) { const t = find(to), o = { v: 0 }; tl.to(o, { v: 1, duration: 0.001, onUpdate() { t.textContent = o.v ? text : ''; } }, at + d + 0.03); }
      return at + d;
    },
    glow(q, from, to) { const e = find(q), i = document.createElement('i'); i.className = 'hot'; e.append(i); tl.to(i, { opacity: 1, duration: 0.08 }, from).to(i, { opacity: 0, duration: 0.16 }, to); },
    // times drawn at true scale: list of [label, share of the full width, cls]
    bars(at, to, list, { x, y, w }) {
      const e = el('bars', list.map(([l, , c]) => `<div class="${c || ''}"><span>${l}</span><i></i></div>`).join('')); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px' }); cards.append(e);
      list.forEach(([, share], i) => { const d = e.children[i]; d.lastChild.style.width = share * 100 + '%'; tl.fromTo(d.firstChild, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, at + i * 0.5).fromTo(d.lastChild, { scaleX: 0 }, { scaleX: 1, duration: i ? 0.35 : 0.9, ease: 'power3.inOut' }, at + 0.05 + i * 0.75); });
      tl.to(e, { autoAlpha: 0, y: -24, duration: 0.3, ease: 'power2.in' }, to - 0.3);
    },
    sunAt(o) { gsap.set(sun, { autoAlpha: 1, ...o }); hasSun = true; },
    // the picture behind it all
    scene({ sky, ink, num, src, w, x = 0, bottom = 0, ratio }) {
      Object.entries({ '--sky': sky, '--ink': ink, '--num': num || ink }).forEach(([a, b]) => frame.style.setProperty(a, b));
      art.src = src; const h = w / ratio; Object.assign(art.style, { width: w + 'px', height: h + 'px', left: 0, top: 0 }); artAt = { x, y: F.h - h + bottom }; art.style.transform = `translate(${artAt.x}px,${artAt.y}px)`;
    },
    end(t) { dur = t; }
  };

  const spans = () => {                        // when anything on the stage is moving
    const list = busy.slice(); tl.getChildren(true, true, false).forEach((x) => { const a = x.startTime(), b = a + x.totalDuration(); list.push([a, b]); });
    list.sort((a, b) => a[0] - b[0]); const out = [];
    for (const [a, b] of list) { const l = out[out.length - 1]; if (l && a <= l[1] + 0.02) l[1] = Math.max(l[1], b); else out.push([a, b]); }
    return out;
  };
  const relative = (t, dt, n) => {             // the camera inside one frame, for motion blur
    const c = cam(t), out = []; let far = 0;
    for (let i = 0; i < n; i++) { const q = cam(t + dt * ((i + 0.5) / n - 0.5)), r = q.s / c.s, tx = (Z.w / 2) * (1 - r) + (c.x - q.x) * q.s, ty = (Z.h / 2) * (1 - r) + (c.y - q.y) * q.s; out.push([r, tx, ty]); far = Math.max(far, Math.abs(tx + (r - 1) * Z.w), Math.abs(tx), Math.abs(ty), Math.abs(ty + (r - 1) * Z.h)); }
    return far < 0.8 ? [] : out;
  };

  return {
    kit: k,
    async start(script) {
      await document.fonts.ready; await script(k); await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : i.decode().catch(() => 0))));
      if (!look0) look0 = first; tl.time(0.02, false); draw(0); window.READY = { dur, w: F.w, h: F.h, cap: F.cap, chapters, spans: spans(), sunny: hasSun ? tl.getTweensOf(sun).filter((x) => x.duration() > 0).map((x) => [x.startTime(), x.startTime() + x.duration()]) : [] };
    },
    seek(t) { draw(t); }, relative, draw,
    // the scenery and what stands in front of it are shot apart, so only the windows blur when the camera moves
    layer(name) { frame.classList.toggle('front', name === 'front'); frame.classList.toggle('behind', name === 'behind'); }
  };
})();
