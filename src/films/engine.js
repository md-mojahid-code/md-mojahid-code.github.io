/*
 * The film stage. A film is a page with one clock: seek(t) draws any moment, so render.py can shoot it frame by frame.
 *
 * Everything sits on a beat. k.tempo(30) makes a beat 30 frames long (120 a minute) and b(4) is the time of the fourth beat. A film
 * is a row of shots, each a clean canvas of 960 x 600 units with its own place in the world. The camera cuts from one to the next on
 * the beat: the old shot speeds up a little before the cut, the new one lands softly, so a hard cut feels like one move.
 * Whatever can be heard (clicks, keys, things that land) is written down with its time, and sound.py makes the sound from that list.
 */
const FILM = (() => {
  'use strict';
  const D = { w: 960, h: 600, gap: 240 }, F = { w: 1440, h: 900 }, S0 = F.w / D.w, MAX = 2;
  const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const frame = document.getElementById('frame'), world = el('world'), cursor = el('cursor', '<i></i><svg viewBox="0 0 30 36"><path d="M4 2.500l21.500 16.300-9.400 1.700 5.300 10.700-5 2.500-5.300-10.900L4 29.500z"/></svg>');
  frame.append(world); world.append(cursor);
  const tl = gsap.timeline({ paused: true }), shots = {}, events = [], hear = (kind, at, o = {}) => events.push({ kind, at: +at.toFixed(4), ...o });

  /* ---------- easing ---------- */
  const bezier = (x1, y1, x2, y2) => (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = 1, u = x;
    const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
    for (let i = 0; i < 26; i++) { const v = at(x1, x2, u); if (Math.abs(v - x) < 1e-6) break; if (v < x) lo = u; else hi = u; u = (lo + hi) / 2; }
    return at(y1, y2, u);
  };
  const SNAP = bezier(0.6, 0, 0.08, 1), HAND = bezier(0.4, 0, 0.1, 1), LAND = bezier(0.08, 0.82, 0.17, 1);

  /* ---------- where things are, moving parts ignored ---------- */
  const find = (q) => { if (typeof q !== 'string') return q; const e = document.querySelector(q); if (!e) throw new Error('nothing found for ' + q); return e; };
  const box = (e) => {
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
  const moves = [], frames = [];
  let here = '', B = 0.5, cutNow = '';
  const inside = (c, s) => { const hw = D.w / 2 / (c.s / S0), hh = D.h / 2 / (c.s / S0); return { s: c.s, x: Math.min(s.x + D.w - hw, Math.max(s.x + hw, c.x)), y: Math.min(D.h - hh, Math.max(hh, c.y)) }; };
  const aim = (q, { z = 1.6, pad = 40, dx = 0, dy = 0 } = {}, s) => {
    if (typeof q === 'string' && shots[q]) return { x: shots[q].x + D.w / 2, y: D.h / 2, s: S0 };
    const r = rect(q); return inside({ x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy, s: S0 * Math.max(1, Math.min(z, MAX, D.w / (r.w + pad * 2), D.h / (r.h + pad * 2))) }, s);
  };
  const path = (m, t) => {
    const k = m.d ? SNAP(Math.min(1, Math.max(0, (t - m.at) / m.d))) : 1, a = m.from, b = m.to;
    if (k >= 1) return b;
    const s = a.s * (b.s / a.s) ** k; let c;
    if (Math.abs(b.s / a.s - 1) < 0.02) return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s };
    if (b.s > a.s) c = { x: b.x - ((b.x - a.x) * a.s * (1 - k)) / s, y: b.y - ((b.y - a.y) * a.s * (1 - k)) / s, s };
    else c = { x: a.x + ((b.x - a.x) * b.s * k) / s, y: a.y + ((b.y - a.y) * b.s * k) / s, s };
    return inside(c, m.shot);
  };
  const OUT = 0.34, IN = 0.62, PUSH = 0.045;
  const cam = (t) => {
    let i = -1; for (let j = 0; j < moves.length; j++) if (moves[j].at <= t + 1e-6) i = j; else break;
    if (i < 0) i = 0;
    const c = path(moves[i], t); let c0 = i; while (c0 > 0 && !moves[c0].cut) c0--;
    const next = moves.slice(i + 1).find((m) => m.cut), a = next ? next.at - t : 9, b = t - moves[c0].at;
    let m = 1; if (a < OUT) m += PUSH * (1 - a / OUT) ** 3; if (b < IN && c0 > 0) m -= PUSH * (1 - LAND(b / IN));
    return { x: c.x, y: c.y, s: c.s * m, seg: c0 };
  };

  /* ---------- the hand. It leans into its way and swings back a little when it stops ---------- */
  const hand = [], shown = [], clicks = [];
  const cur = (t) => {
    let m = null; for (const x of hand) if (x.at <= t) m = x; else break;
    if (!m) return hand.length ? hand[0].from : { x: 0, y: 0 };
    const k = m.d ? HAND(Math.min(1, (t - m.at) / m.d)) : 1, dx = m.to.x - m.from.x, dy = m.to.y - m.from.y, bow = Math.sin(k * Math.PI) * 0.07;
    return { x: m.from.x + dx * k - dy * bow, y: m.from.y + dy * k + dx * bow };
  };
  const jump = (a, b) => hand.some((h) => !h.d && h.at > a - 1e-6 && h.at <= b + 1e-6);
  const lean = (t) => {
    let r = 0; const h = 0.012;
    for (let i = 0; i < 34; i++) { const u = t - i * h; if (jump(u - h, u)) break; const a = cur(u - h), b = cur(u); r += ((b.x - a.x) * 0.9 - (b.y - a.y) * 0.45) * Math.exp((-i * h) / 0.085) * Math.cos((i * h * 2 * Math.PI) / 0.36); }
    return Math.max(-46, Math.min(46, r * 0.5));
  };

  const chapters = [], busy = [], mark = (a, b) => busy.push([a, b]);
  let dur = 0;
  const draw = (t) => {
    tl.time(t, false);
    const c = cam(t);
    world.style.transform = `translate(${F.w / 2 - c.x * c.s}px,${F.h / 2 - c.y * c.s}px) scale(${c.s})`;
    if (hand.length) {
      const p = cur(t); let on = 0; for (const [a, v] of shown) if (t >= a) on = v ? Math.min(1, (t - a) / 0.16) : 1 - Math.min(1, (t - a) / 0.12);
      let press = 0, ring = -1, q = p; const S = 1.5 / (c.s / S0) ** 0.55; for (const a of clicks) { const d = t - a; if (d > -0.07 && d < 0.24) press = Math.max(press, d < 0 ? 1 + d / 0.07 : 1 - d / 0.24); if (d >= 0 && d < 0.45) { ring = d / 0.45; q = cur(a); } }
      cursor.style.transform = `translate(${p.x}px,${p.y}px) scale(${1.5 / (c.s / S0) ** 0.55})`; cursor.style.opacity = on;
      cursor.lastChild.style.transform = `rotate(${lean(t).toFixed(2)}deg) scale(${(1 - press * 0.17).toFixed(3)})`;
      cursor.firstChild.style.cssText = ring < 0 ? 'opacity:0' : `opacity:${((1 - ring) * 0.55).toFixed(3)};transform:translate(${((q.x - p.x) / S).toFixed(2)}px,${((q.y - p.y) / S).toFixed(2)}px) scale(${(0.15 + ring * 0.95).toFixed(3)})`;
    }
  };

  /* ---------- what a film script can say ---------- */
  const words = (e) => e.querySelectorAll('.w');
  const k = {
    D, tl, el, find, rect, world, hear,
    tempo(framesPerBeat) { B = framesPerBeat / 60; k.beat = B; return (n) => +(n * B).toFixed(4); },
    // a canvas. bg: 'paper' (warm, the work by hand), 'cool' (bright, the work with the tool), 'ink' (full blue, for the result)
    shot(id, bg = 'cool') { const x = Object.keys(shots).length * (D.w + D.gap), e = el('shot ' + bg); e.id = 'shot_' + id; e.style.left = x - D.gap / 2 + 'px'; world.insertBefore(e, world.firstChild); shots[id] = { x, id, bg }; here = id; return e; },
    on(id) { here = id; },
    // things on a shot. Without x (or y) they stand in the middle
    add(html, { x, y, w, h, cls = '', id, shot = here } = {}) { const e = el(cls, html); if (id) e.id = id; Object.assign(e.style, { position: 'absolute', width: w ? w + 'px' : '', height: h ? h + 'px' : '' }); world.insertBefore(e, cursor); const s = shots[shot]; e.style.left = s.x + (x === undefined ? (D.w - e.offsetWidth) / 2 : x) + 'px'; e.style.top = (y === undefined ? (D.h - e.offsetHeight) / 2 : y) + 'px'; return e; },
    // a window. kinds: sheet, sap, mail, file, folder, app
    win(id, { x, y, w, h, title, kind = 'plain', html = '', shot = here }) { return k.add(`<div class="bar"><b class="gl"></b><span>${title}</span></div><div class="in">${html}</div>`, { x, y, w, h, id, shot, cls: 'win ' + kind }); },

    // hard cut, on the beat: to a shot (its name) or straight to one thing on it
    cut(q, at, o = {}) { const s = typeof q === 'string' && shots[q] ? q : o.shot || here, to = aim(q, o, shots[s]); here = s; moves.push({ at, d: 0, cut: true, from: to, to, shot: shots[s] }); frames.push({ at: at + 0.5, ...to }); if (at > 0) hear('cut', at, { soft: !!o.soft }); mark(at - OUT, at + IN); return to; },
    // a quick smooth move inside a shot: closer, back out (the shot's name), or over to something else
    push(q, at, o = {}) { const d = o.d || 0.55, to = aim(q, o, shots[here]), from = path(moves[moves.length - 1], at); moves.push({ at, d, from, to, shot: shots[here] }); frames.push({ at: at + d, ...to }); hear('move', at, { d, up: to.s >= from.s }); mark(at, at + d); return to; },

    // a title on an empty canvas: the words come one after the other. n is the number of the step, s the longer line for the page
    title(at, to, text, { n = '', s = '', t = '', bg = 'cool', size = 66, first = false } = {}) {
      const id = 'title' + chapters.length + (first ? 'x' : ''); k.shot(id, bg); const e = k.add((n ? `<b class="num">${n}</b>` : '') + `<div>${text.split('|').map((l) => `<span class="l">${l.trim().split(' ').map((w) => `<span class="w">${w}</span>`).join(' ')}</span>`).join('')}</div>`, { cls: 'title' + (n ? ' has' : '') }); e.style.fontSize = size + 'px';
      const s0 = shots[id]; e.style.left = s0.x + (D.w - e.offsetWidth) / 2 + 'px'; e.style.top = (D.h - e.offsetHeight) / 2 - 4 + 'px';
      if (at > 0 || first === 'enter') k.cut(id, at, { soft: true }); else { moves.push({ at: 0, d: 0, cut: true, from: aim(id), to: aim(id), shot: s0 }); }
      const all = [...e.querySelectorAll('.num,.w')]; if (!(at === 0)) { gsap.set(all, { autoAlpha: 0, y: 12 }); all.forEach((w, i) => { tl.to(w, { autoAlpha: 1, duration: 0.18, ease: 'power1.out' }, at + 0.04 + i * 0.045).to(w, { y: 0, duration: 0.42, ease: 'power3.out' }, at + 0.04 + i * 0.045); }); hear('title', at + 0.04, { n: all.length }); }
      if (first !== 'enter') chapters.push({ t: +at.toFixed(3), n: String(n), title: t || text.replace(/\|/g, ' '), text: s }); return e;
    },
    // a chapter without a title card
    say(at, { n = '', t, s = '' }) { chapters.push({ t: +at.toFixed(3), n: String(n), title: t, text: s }); },

    // the pointer
    hand(at, on = true) { shown.push([at, on ? 1 : 0]); mark(at, at + 0.17); },
    put(q, at, { dx = 0, dy = 0 } = {}) { const r = rect(q), p = { x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy }; hand.push({ at, d: 0, from: p, to: p }); },
    go(q, at, { d = 0.5, dx = 0, dy = 0 } = {}) { const r = rect(q), to = { x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy }; hand.push({ at: at - d, d, from: hand.length ? cur(at - d) : to, to }); mark(at - d, at + 0.4); },
    click(q, at, o = {}) { k.go(q, at - 0.03, o); clicks.push(at); hear('click', at); mark(at - 0.1, at + 0.5); return at; },

    // things come and go
    open(q, at, { y = 18, x = 0, s = 0.98, d = 0.55, stagger = 0.05, sound = 'pop' } = {}) { tl.fromTo(q, { autoAlpha: 0, y, x, scale: s }, { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: d, stagger, ease: 'expo.out' }, at); if (sound) hear(sound, at); },
    close(q, at, { y = -8, x = 0, s = 0.98, d = 0.18 } = {}) { tl.to(q, { autoAlpha: 0, y, x, scale: s, duration: d, ease: 'power2.in' }, at); },
    all: (q) => [...document.querySelectorAll(q)],
    rows(q, at, { stagger = 0.06, y = 12, d = 0.45, sound = 'row' } = {}) { const l = k.all(q); tl.fromTo(l, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: d, stagger, ease: 'power3.out' }, at); if (sound) l.forEach((_, i) => hear(sound, at + i * stagger, { i, of: l.length })); },
    // letters, with the sound of keys
    type(q, text, at, { cps = 40, quiet = false } = {}) { const e = find(q), was = e.textContent, o = { n: 0 }, d = text.length / cps; tl.to(o, { n: text.length, duration: d, ease: 'none', onUpdate() { const s = tl.time() < at - 1e-3 ? was : text.slice(0, Math.round(o.n)); if (e.textContent !== s) e.textContent = s; } }, at); if (!quiet) hear('keys', at, { n: text.length, d }); return at + d; },
    // text that streams in, word by word
    stream(q, at, { step = 0.04 } = {}) { const e = find(q); e.innerHTML = e.innerHTML.split(/(<[^>]+>|\s+)/).map((p) => (!p || /^<|^\s+$/.test(p) ? p : `<span class="sw">${p}</span>`)).join(''); const w = e.querySelectorAll('.sw'); tl.fromTo(w, { opacity: 0 }, { opacity: 1, duration: 0.22, stagger: step, ease: 'none' }, at); hear('stream', at, { n: w.length, step }); return at + w.length * step; },
    count(q, a, b, at, { d = 0.75, f = (v) => Math.round(v).toLocaleString('en-US'), ease = 'power2.inOut', quiet = false } = {}) { const e = find(q), o = { v: a }; e.textContent = f(a); tl.to(o, { v: b, duration: d, ease, onUpdate() { e.textContent = f(o.v); } }, at); if (!quiet) hear('count', at, { d }); },
    // a marker: cls '' yellow (look here), 'blue' (known), 'green' (right), 'red' (wrong)
    pen(q, at, { cls = '', d = 0.32, quiet = false } = {}) { const e = find(q), i = document.createElement('i'); i.className = 'pen ' + cls; if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.prepend(i); tl.fromTo(i, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'power3.out' }, at); if (!quiet) hear('pen', at, { cls }); return i; },
    swap(q, text, at, { d = 0.2 } = {}) { const e = find(q), o = { v: 0 }; tl.to(e, { autoAlpha: 0, y: -6, duration: d / 2, ease: 'power2.in' }, at).to(o, { v: 1, duration: 0.001, onUpdate() { if (o.v) e.textContent = text; } }, at + d / 2).fromTo(e, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: d, ease: 'power2.out', immediateRender: false }, at + d / 2 + 0.002); },
    set(q, text, at) { const e = find(q), o = { v: 0 }; tl.to(o, { v: 1, duration: 0.001, onUpdate() { if (o.v) e.textContent = text; } }, at); },
    cls(q, name, at) { const e = find(q), was = e.className; tl.set(e, { attr: { class: (was + ' ' + name).trim() } }, at); },
    // a value leaves its cell and lands in a field
    fly(from, to, text, at, { d = 0.3, keep = true } = {}) {
      const a = rect(from), b = rect(to), e = el('fly', text); Object.assign(e.style, { left: a.x + 2 + 'px', top: a.y + (a.h - 36) / 2 + 'px' }); world.insertBefore(e, cursor); const dx = b.x - a.x, dy = b.y + b.h / 2 - (a.y + a.h / 2);
      tl.fromTo(e, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.07 }, at - d).to(e, { x: dx, duration: d, ease: 'power2.inOut' }, at - d + 0.02).to(e, { y: dy, duration: d, ease: 'power3.inOut' }, at - d + 0.02).to(e, { autoAlpha: 0, scale: 0.96, duration: 0.09 }, at);
      if (keep) { const t = find(to), o = { v: 0 }; tl.to(o, { v: 1, duration: 0.001, onUpdate() { if (o.v) t.textContent = text; } }, at + 0.02); }
      hear('land', at);
    },
    glow(q, from, to) { const e = find(q), i = document.createElement('i'); i.className = 'hot'; e.append(i); tl.to(i, { opacity: 1, duration: 0.08 }, from).to(i, { opacity: 0, duration: 0.2 }, to); },
    press(q, at) { tl.to(q, { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1 }, at - 0.02); },
    tick(q, at, { bad = false, dx = 0, dy = 0 } = {}) { const r = rect(q), e = el('tickx', bad ? '<span class="no"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></span>' : '<span class="ok"><svg viewBox="0 0 24 24"><path d="m5 13 4.500 4.500L19 8"/></svg></span>'); Object.assign(e.style, { left: r.x + r.w - 7 + dx + 'px', top: r.y - 17 + dy + 'px' }); world.insertBefore(e, cursor); tl.fromTo(e, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.42, ease: 'back.out(2.2)' }, at); hear(bad ? 'wrong' : 'right', at); return e; },
    note(q, html, at, off, { dx = 0, dy = 14, side = 'below' } = {}) { const r = rect(q), e = el('note', html); world.insertBefore(e, cursor); const w = e.offsetWidth, h = e.offsetHeight; Object.assign(e.style, side === 'right' ? { left: r.x + r.w + 14 + dx + 'px', top: r.y + r.h / 2 - h / 2 + dy - 14 + 'px' } : side === 'above' ? { left: r.x + dx + 'px', top: r.y - h - dy + 'px' } : { left: r.x + dx + 'px', top: r.y + r.h + dy + 'px' }); k.open(e, at, { y: 10, s: 0.97, d: 0.4 }); if (off) k.close(e, off); return e; },
    // times drawn at true scale: list of [label, share of the full width, cls]
    bars(at, list, { x = 90, y = 300, w = 780, shot = here } = {}) {
      const e = k.add(list.map(([l, , c]) => `<div class="${c || ''}"><span>${l}</span><i></i></div>`).join(''), { x, y, w, shot, cls: 'bars' });
      list.forEach(([, share], i) => { const d = e.children[i], a = at + i * B * 2; d.lastChild.style.width = share * 100 + '%'; tl.fromTo(d.firstChild, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, a).fromTo(d.lastChild, { scaleX: 0 }, { scaleX: 1, duration: i ? 0.3 : B * 2, ease: 'power3.inOut' }, a + 0.04); hear(i ? 'right' : 'count', a + 0.04, { d: B * 2 }); });
      return e;
    },
    // a sound that belongs to nothing on the list above: k.hear('pop', time)
    css(text) { document.head.append(Object.assign(document.createElement('style'), { textContent: text })); },
    // the film starts again: the words of its first title come in once more, and the last frame is the first one
    loop(at, to, text, o = {}) { k.title(at, 0, text, { ...o, first: 'enter' }); k.hand(at - 0.02, false); dur = +to.toFixed(4); }
  };

  const spans = () => {                        // when anything on the stage is moving
    const list = busy.slice(); tl.getChildren(true, true, false).forEach((x) => { const a = x.startTime(), b = a + x.totalDuration(); list.push([a, b]); });
    list.sort((a, b) => a[0] - b[0]); const out = [];
    for (const [a, b] of list) { const l = out[out.length - 1]; if (l && a <= l[1] + 0.02) l[1] = Math.max(l[1], b); else out.push([a, b]); }
    return out;
  };
  const relative = (t, dt, n) => {             // the camera inside one frame, for motion blur; a cut is never blurred over
    const c = cam(t), out = []; let far = 0;
    for (let i = 0; i < n; i++) { let q = cam(t + dt * ((i + 0.5) / n - 0.5)); if (q.seg !== c.seg) q = c; const r = q.s / c.s, tx = (F.w / 2) * (1 - r) + (c.x - q.x) * q.s, ty = (F.h / 2) * (1 - r) + (c.y - q.y) * q.s; out.push([r, tx, ty]); far = Math.max(far, Math.abs(tx + (r - 1) * F.w), Math.abs(tx), Math.abs(ty), Math.abs(ty + (r - 1) * F.h)); }
    return far < 0.9 ? [] : out;
  };

  return {
    kit: k,
    async start(script) {
      // the fonts first: everything is measured with them
      await Promise.all(['800 66px Show', '600 20px Com', '500 20px Inter', '600 20px Inter', '700 20px Inter'].map((f) => document.fonts.load(f))); await document.fonts.ready; await script(k); await document.fonts.ready;
      let wide = 0, near = 1; const N = 500; for (let i = 0; i < N; i++) { const z = path(moves.filter((m) => m.at <= (dur * i) / N + 1e-6).pop() || moves[0], (dur * i) / N).s / S0; if (z < 1.03) wide++; near = Math.max(near, z); }
      const off = moves.filter((m) => m.cut && m.at > 0 && Math.abs(m.at / B - Math.round(m.at / B)) > 0.02).map((m) => +(m.at / B).toFixed(2));
      // the longest time in which nothing moves
      const sp = spans(); let still = 0, at = 0, e = 0; for (const [a, b] of sp) { if (a - e > still) { still = a - e; at = e; } e = Math.max(e, b); }
      draw(0); window.READY = { dur, w: F.w, h: F.h, beat: B, beats: +(dur / B).toFixed(2), chapters, events: events.sort((a, b) => a.at - b.at), spans: sp, wide: +(wide / N).toFixed(2), near: +near.toFixed(2), 'cuts off the beat': off, 'longest still': [+still.toFixed(2), 'at ' + at.toFixed(1)] };
    },
    seek(t) { draw(t); }, relative, draw,
    // things cut by the edge of the picture while the camera stands still. Asked for last: a film is only drawn forwards
    cuts() { const cuts = []; for (const f of frames.slice().sort((a, b) => a.at - b.at)) { if (f.at > dur) continue; draw(f.at); const v = { x: f.x - F.w / 2 / f.s, y: f.y - F.h / 2 / f.s, w: F.w / f.s, h: F.h / f.s }; for (const e of document.querySelectorAll('.win,.title,.card,.note')) { const s = getComputedStyle(e); if (+s.opacity < 0.5 || s.visibility === 'hidden') continue; const r = box(e), ix = Math.min(r.x + r.w, v.x + v.w) - Math.max(r.x, v.x), iy = Math.min(r.y + r.h, v.y + v.h) - Math.max(r.y, v.y); if (ix < 8 || iy < 8) continue; const part = (ix * iy) / (r.w * r.h); if (part < 0.985) cuts.push(`${f.at.toFixed(1)}s ${e.id || e.className} ${Math.round(part * 100)}% in view`); } } return cuts; }
  };
})();
