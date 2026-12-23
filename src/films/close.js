// Three-part close suite: Power Query workbooks that fill the cashbook, refresh the reconciliation and write the journals.
// Every name and number is invented. The red thread is a chain of four files: one press on refresh runs through all of them,
// and the window of every step grows out of its own file.
export default (k) => {
  const t = k.tempo(30), hold = [17, 25, 35, 43, 51, 57.5], b = (n) => t(n + hold.filter((x) => n > x).length), { tl } = k, W0 = 640;
  k.css(`
.close-ln{font:500 24.3px/1 ui-monospace,"DejaVu Sans Mono",Menlo,Consolas,monospace;white-space:pre;color:#1c2950}
.close-ln span{position:relative;isolation:isolate;display:inline-block;white-space:pre}
.close-ln .pen{inset:-8px -4px}
.close-r{display:flex;align-items:center;height:48px;padding:0 20px;border-bottom:1.2px solid #edf0f8}
.close-r:last-child{border:0}
.close-g{table-layout:fixed;font-size:21px}
.close-g td{height:48px}
.close-g .hot{inset:5px 4px}
.close-g td:first-child .hot{left:9px}
.close-g td:last-child .hot{right:9px}
.close-v{opacity:0}
.close-tip{position:absolute;left:15px;top:22px;padding:6px 9px;border-radius:7px;background:#ffb52e;color:#0b2064;font:600 14px/1.1 Inter;white-space:nowrap;opacity:0;transform-origin:0 0;box-shadow:0 6px 12px -5px rgba(16,34,96,.45)}
.close-t{border-radius:14px;background:#fff;box-shadow:0 0 0 1.2px rgba(16,34,96,.1),0 14px 28px -14px rgba(16,34,96,.24)}
.close-t svg{display:block;width:100%;height:100%}
.close-t rect{fill:#dbe2f0}
.close-h{text-align:center}
.close-h small{font-size:22px}
.close-h b{font-size:76px}
.close-c{position:absolute;top:0;width:160px;text-align:center}
.close-c .close-t{height:108px;position:relative}
.close-c>b{display:block;margin-top:17px;font:600 21px/1.2 Inter;color:#7681a0}
.close-c u{position:absolute;inset:0;border-radius:14px;box-shadow:0 0 0 3.5px #ffb52e;opacity:0}
.close-c .ok{position:absolute;right:-11px;top:-13px}
.close-k{position:absolute;top:50.5px;width:46px;height:7px;border-radius:4px;background:#dbe2f0}
.close-k i{display:block;height:100%;border-radius:4px;background:#ffb52e;transform-origin:0 50%}
.close-k u{position:absolute;left:-9px;top:-5.5px;width:18px;height:18px;border-radius:50%;background:#ffb52e;opacity:0}
.close-p{position:absolute;left:0;top:-3px;width:100%;height:4px;background:#ffb52e;transform-origin:0 50%;z-index:3}
.close-s{padding:15px 20px 21px}
.close-in .sbar{padding:12px 20px}
.close-s small{display:block;font:600 18px/1.2 Inter;color:#7681a0;margin-bottom:14px}
.close-s small b{color:#14214a}
.close-s div{position:relative;height:24px}
.close-s .close-ln{position:absolute;left:0;top:0}
.close-w{position:absolute;display:flex;align-items:center;height:62px;padding:0 20px;border-radius:12px;background:#ffe09a;font:600 23px Inter;color:#14214a;white-space:nowrap;z-index:20}
.close-w em{position:absolute;left:290px;font-style:normal;font-weight:500;opacity:.8}
.close-w b{margin-left:auto;font-weight:600;font-variant-numeric:tabular-nums}
.close-tm{padding:22px 24px 24px}
.close-tm b{font-size:27px;letter-spacing:-.01em}
.close-tm small{font-size:20px;margin-top:3px}
.close-tm div{height:58px;margin-top:18px;border-radius:12px}
.close-tm svg{position:absolute;top:24px;width:44px;height:44px}
.close-q{font-size:20px}
.close-q td:last-child .pen,.close-j td:last-child .pen{right:13px}
.close-j td{height:36px}
.close-j .n td{border-bottom:0}
.close-j .tot td{height:46px;font-weight:700;border-top:2px solid #14214a}
`);

  /* ---------- four lines of a bank, and what each of them becomes ---------- */
  const L = [
    { in: ['03/11', 'NEFT', '-', 'ACME TRADERS', '52,400.00', 'CR'], out: ['3 Nov', 'Receipt', 'Acme Traders', '52,400.00'], key: 's' },
    { in: ['03/11', 'CHG', ' ', 'SMS ALERT', '59.00', 'DR'], out: ['3 Nov', 'Bank charge', 'SMS alert', '59.00'], key: 'k' },
    { in: ['04/11', 'RTGS', '-', 'SUNRISE LOG', '118,000.00', 'DR'], out: ['4 Nov', 'Payment', 'Sunrise Logistics', '118,000.00'], key: 's' },
    { in: ['04/11', 'IMPS', '-', 'UNKNOWN', '7,500.00', 'CR'], out: ['4 Nov', 'Receipt', 'Unknown', '7,500.00'], key: 's' }];
  const line = (p, i) => { const [d, t, x, n, a, s] = L[i].in; return `<div class="close-ln"><span id="${p}${i}d">${d}</span> <span id="${p}${i}k">${t}</span>${x}<span id="${p}${i}n">${n}</span>${' '.repeat(31 - t.length - n.length - a.length)}<span id="${p}${i}a">${a}</span> <span id="${p}${i}s">${s}</span></div>`; };
  const table = (p, n) => `<table class="grid close-g"><thead><tr><th style="width:100px">Date</th><th style="width:160px">Entry</th><th>Name</th><th class="r" style="width:160px">Amount</th></tr></thead><tbody>${L.slice(0, n).map((l, i) => `<tr class="iso">${l.out.map((v, c) => `<td id="${p}${i}${c}"${c === 3 ? ' class="r"' : ''}><span class="close-v" id="${p}${i}${c}t">${v}</span></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const token = (p, i, c) => `#${p}${i}${['d', L[i].key, 'n', 'a'][c]}`, raw = (i, c) => k.find(token('s', i, c)).textContent, show = (q, at) => tl.set(q, { opacity: 1 }, at);
  // a file, drawn small: lines of a statement, a table, two sides that are compared, debit and credit
  const Y = [19, 39, 59, 79], DRAW = { lines: Y.map((y, i) => [[20, y, [108, 84, 118, 70][i]]]), table: Y.map((y, i) => [[20, y, 22], [54, y, [46, 36, 50, 40][i]], [116, y, 24]]), pair: Y.map((y) => [[20, y, 40], [72, y, 40], [128, y, 12]]), book: Y.map((y, i) => [[20, y, [44, 34, 48, 38][i]], [i % 2 ? 112 : 78, y, 28]]) };
  const mini = (kind) => `<svg viewBox="0 0 160 108">${DRAW[kind].flat().map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="4"${w === 12 ? ' class="d"' : ''}/>`).join('')}</svg>`;
  const put = (q, text, at) => { const e = k.find(q), o = { v: 0 }; tl.to(o, { v: 1, duration: 0.001, onUpdate() { if (o.v) e.textContent = text; } }, at - 0.002); };
  const snap = (x) => { const u = x ** 0.64; return u < 0.5 ? 8 * u ** 4 : 1 - (2 - 2 * u) ** 4 / 2; };

  /* ---------- the problem ---------- */
  const T0 = 'Six to eight hours|of copy and paste.';
  k.title(0, b(4), T0, { bg: 'paper', t: 'The problem', s: 'Four accounts with three files each, all filled by hand.' });

  // one line of the bank, carried over value by value
  k.shot('hand', 'paper'); k.win('st', { y: 79, w: W0, title: 'Bank statement', html: [0, 1, 2].map((i) => `<div class="close-r">${line('s', i)}</div>`).join('') }); k.win('cb', { y: 293, w: W0, title: 'Cashbook', kind: 'sheet', html: table('c', 3) });
  const cur = document.querySelector('.cursor'), tip = k.el('close-tip'); cur.insertBefore(tip, cur.lastChild);
  k.cut('hand', b(4)); k.put('#cb', b(4), { dx: 170, dy: 60 }); k.hand(b(4) + 0.05);
  [[5, 6], [6.5, 7], [7.5, 8], [8.5, 9]].forEach(([pick, drop], c) => {
    const from = token('s', 0, c), to = `#c0${c}t`, r = k.rect(to), o = { v: 0 };
    k.click(from, b(pick), { d: c ? 0.21 : 0.42, dy: 6 }); k.pen(from, b(pick), { cls: 'blue', d: 0.14, quiet: true });
    tl.to(o, { v: 1, duration: 0.001, onUpdate() { if (o.v) tip.textContent = raw(0, c); } }, b(pick)).fromTo(tip, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'power2.out', immediateRender: false }, b(pick) + 0.01).set(tip, { opacity: 0 }, b(drop));
    k.go([r.x - 36, r.y + r.h / 2 - 53, 0, 0], b(drop), { d: b(drop - pick) - 0.05 }); show(to, b(drop)); k.glow(`#c0${c}`, b(drop) - 0.03, b(drop) + 0.16); k.hear('land', b(drop));
  });
  k.click(token('s', 1, 0), b(9.5), { d: 0.21, dy: 6 }); k.pen(token('s', 1, 0), b(9.5), { cls: 'blue', d: 0.14, quiet: true }); k.hand(b(10) - 0.02, false);

  // twelve files stand like the hours of a clock and light up one after the other
  k.shot('day', 'paper'); const R = 210, TW = 82, TH = 55.4, beats = [10.5, 11, 11.5, 12, 12.25, 12.5, 12.75, 13, 13.25, 13.5, 13.75, 14];
  const dial = beats.map((_, i) => { const a = ((i + 1) * Math.PI) / 6; return k.add(mini(['lines', 'table', 'pair'][i % 3]), { x: 480 + R * Math.sin(a) - TW / 2, y: 300 - R * Math.cos(a) - TH / 2, w: TW, h: TH, cls: 'close-t' }); });
  k.add('<small>Twelve files by hand</small><b id="hrs">0 h</b>', { w: 320, cls: 'meter close-h' });
  k.cut('day', b(10)); beats.forEach((n, i) => {
    const e = dial[i], at = b(n); tl.to(e, { backgroundColor: '#ffb52e', duration: 0.09 }, at).to(e.querySelectorAll('rect'), { fill: '#fff', duration: 0.09 }, at).fromTo(e, { scale: 1.22 }, { scale: 1, duration: 0.42, ease: 'power3.out', immediateRender: false }, at);
    put('#hrs', i === 11 ? '6 to 8 h' : Math.round(((i + 1) * 8) / 12) + ' h', at); k.hear('row', at, { i, of: 12 });
  });
  tl.fromTo('#hrs', { scale: 1.09 }, { scale: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, b(14)); k.hear('wrong', b(14));

  /* ---------- the chain ---------- */
  const NAMES = ['Intake', 'Cashbook', 'Reconciliation', 'Journals'], KIND = ['lines', 'table', 'pair', 'book'];
  k.shot('chain'); k.add(NAMES.map((n, i) => (i ? `<div class="close-k" style="left:${i * 220 - 53}px"><i id="l${i}"></i><u id="p${i}"></u></div>` : '') + `<div class="close-c" style="left:${i * 220}px"><div class="close-t" id="t${i}">${mini(KIND[i])}<u></u><span class="ok" id="ok${i}"><svg viewBox="0 0 24 24"><path d="m5 13 4.500 4.500L19 8"/></svg></span></div><b id="n${i}">${n}</b></div>`).join(''), { w: 820, h: 150, id: 'chain' });
  gsap.set('#chain', { autoAlpha: 0, transformOrigin: '0 0' }); gsap.set(k.all('#chain .ok'), { scale: 0 }); gsap.set(k.all('#chain .close-k i'), { scaleX: 0 });
  // the refresh runs along link i and reaches file i, a finished file gets its tick
  const run = (i, at, d = b(0.5)) => tl.fromTo('#l' + i, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'power1.inOut', immediateRender: false }, at).fromTo('#p' + i, { x: 0, opacity: 1 }, { x: 46, duration: d, ease: 'power1.inOut', immediateRender: false }, at).set('#p' + i, { opacity: 0 }, at + d + 0.01);
  const light = (i, at, sound = 'pop') => { tl.to(`#t${i} u`, { opacity: 1, duration: 0.1 }, at).to(k.all(`#t${i} rect:not(.d)`), { fill: '#0a3fd0', duration: 0.14, stagger: 0.012 }, at).to('#n' + i, { color: '#0b2064', duration: 0.12 }, at).fromTo('#t' + i, { scale: 1.1 }, { scale: 1, duration: 0.42, ease: 'power3.out', immediateRender: false }, at); if (sound) k.hear(sound, at); };
  const done = (i, at, sound = 'right') => { tl.to(`#t${i} u`, { opacity: 0, duration: 0.15 }, at).to('#ok' + i, { scale: 1, duration: 0.42, ease: 'back.out(2.2)' }, at); if (sound) k.hear(sound, at); };
  // the window of step i grows out of its file, or folds back into it, while the chain opens up around it
  const dive = (ids, i, at, { d = 0.55, up = false } = {}) => {
    const t = k.rect('#t' + i), A = k.rect(ids), C = k.rect('#chain'), s = t.w / A.w, ease = snap, cy = t.y + t.h / 2, ay = A.y + A.h / 2, near = { x: A.x - C.x - (t.x - C.x) / s, y: ay - C.y - (cy - C.y) / s, scale: 1 / s }, far = { x: 0, y: 0, scale: 1 };
    [].concat(ids).forEach((q) => {
      const r = k.rect(q), small = { x: t.x + (r.x - A.x) * s - r.x, y: cy + (r.y - ay) * s - r.y, scale: s, transformOrigin: '0 0' };
      if (up) tl.to(q, { ...small, duration: d, ease }, at).to(q, { autoAlpha: 0, duration: 0.14 }, at + d - 0.16);
      else tl.fromTo(q, small, { x: 0, y: 0, scale: 1, duration: d, ease }, at).fromTo(q, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: 'none' }, at + 0.06);
    });
    if (!up) tl.to(`#t${i} svg`, { autoAlpha: 0, duration: 0.1 }, at).set(`#t${i} svg`, { autoAlpha: 1 }, at + d + 0.1); if (up) tl.set('#chain', near, at - 0.01).to('#chain', { ...far, duration: d, ease }, at).to('#chain', { autoAlpha: 1, duration: d * 0.6 }, at + d * 0.25); else tl.to('#chain', { ...near, duration: d, ease }, at).to('#chain', { autoAlpha: 0, duration: d * 0.42, ease: 'none' }, at + 0.02);
  };
  const dots = (at, on = true) => k.all('#t2 .d').forEach((e, i) => tl.set(e, { fill: on ? (i < 2 ? '#1f9d5b' : '#ffb52e') : '#dbe2f0' }, at));
  const back = (at, ids) => { tl.set(ids, { autoAlpha: 0 }, at).set('#chain', { x: 0, y: 0, scale: 1, autoAlpha: 1 }, at); };

  /* ---------- 1 the statement ---------- */
  k.title(b(16), b(18), 'The statement goes in', { n: 1, s: 'Paste the bank’s lines and press refresh once.' }); k.on('chain');
  k.win('in', { w: W0, title: 'Close.xlsx, intake', kind: 'sheet', html: `<i class="close-p" id="pr"></i><div class="sbar"><span>Bank lines&nbsp; <b id="nl">0</b></span><span class="key" id="ref">Refresh all</span></div>${L.map((_, i) => `<div class="close-r" id="i${i}">${line('i', i)}</div>`).join('')}` });
  k.find('#in').classList.add('close-in'); k.cut('#in', b(18), { z: 1.3 }); k.rows('#in .close-ln', b(18.5), { stagger: b(0.5), y: -16 }); [1, 2, 3, 4].forEach((n) => put('#nl', String(n), b(18 + n / 2)));
  k.put('#in', b(20), { dx: 170, dy: 205 }); k.hand(b(20) + 0.04); k.click('#ref', b(21), { d: 0.42, dx: 12, dy: 8 }); k.press('#ref', b(21)); tl.fromTo('#pr', { scaleX: 0 }, { scaleX: 1, duration: b(0.75), ease: 'power1.inOut' }, b(21.25)); k.hear('count', b(21.25), { d: b(0.75) }); k.hand(b(21.8), false);
  dive('#in', 0, b(22), { up: true }); k.push('chain', b(22)); light(0, b(23)); done(0, b(23.5)); run(1, b(23.5));

  /* ---------- 2 the cashbook ---------- */
  k.title(b(24), b(26), 'It fills the cashbook', { n: 2, s: 'Each line becomes a date, a kind of entry, a name and an amount.' }); k.on('chain');
  k.add(`<small>Bank line <b id="bl">1</b> of 4</small><div>${L.map((_, i) => line('b', i)).join('')}</div>`, { y: 106, w: W0, cls: 'card close-s', id: 'sl' }); k.win('cq', { y: 218, w: W0, title: 'Cashbook', kind: 'sheet', html: table('q', 4) });
  k.cut('chain', b(26)); light(1, b(26.5)); dive(['#sl', '#cq'], 1, b(27)); k.push(['#sl', '#cq'], b(27), { z: 1.3, pad: 34 });
  const lines = k.all('#sl .close-ln'), read = [[28.5, 0.5], [30.75, 0.25], [31.75, 0.25], [32.75, 0.25]]; gsap.set(lines.slice(1), { opacity: 0 });
  read.forEach(([n, step], i) => {
    if (i) { const at = b(n - 0.55); tl.to(lines[i - 1], { opacity: 0, x: -26, duration: 0.09 }, at - 0.04).fromTo(lines[i], { opacity: 0, x: 26 }, { opacity: 1, x: 0, duration: 0.13, ease: 'power2.out', immediateRender: false }, at); put('#bl', String(i + 1), at); }
    [0, 1, 2, 3].forEach((c) => { const at = b(n + c * step), d = i ? 0.21 : 0.34, to = `#q${i}${c}t`, r = k.rect(to), a = k.rect(token('b', i, c)), w = r.w + 26, x = Math.min(a.x + a.w / 2 - w / 2, k.rect('#sl').x + W0 - w - 10); k.pen(token('b', i, c), at - d - 0.02, { d: 0.12, quiet: true }); k.fly([x - 2, a.y, w, a.h], [r.x - 15, r.y, r.w, r.h], L[i].out[c], at, { d, keep: false }); show(to, at + 0.01); });
  });

  /* ---------- 3 the reconciliation ---------- */
  k.title(b(34), b(36), 'It reconciles itself', { n: 3, s: 'Against the ledger, two lines match and two stay open.' }); k.on('chain'); back(b(35), ['#sl', '#cq']);
  const STATE = ['Matched', 'Matched', 'Open, no invoice', 'Open, no name'];
  k.win('rc', { w: 690, title: 'Reconciliation', kind: 'sheet', html: `<table class="grid close-g close-q"><thead><tr><th>Name</th><th class="r" style="width:142px">Bank</th><th class="r" style="width:142px">Ledger</th><th style="width:200px">State</th></tr></thead><tbody>${L.map((l, i) => `<tr class="iso" id="r${i}"><td>${l.out[2]}</td><td class="r" id="r${i}b">${l.out[3]}</td><td class="r" id="r${i}c"><span id="r${i}v">${i < 2 ? l.out[3] : ''}</span></td><td id="r${i}s"><span id="r${i}t" class="close-v">${STATE[i]}</span></td></tr>`).join('')}</tbody></table>` });
  k.cut('chain', b(36)); done(1, b(36.25), ''); run(2, b(36.25)); light(2, b(36.75)); dive('#rc', 2, b(37)); k.push('#rc', b(37), { z: 1.3 });
  tl.fromTo(L.map((_, i) => `#r${i}v`), { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.06, ease: 'power3.out' }, b(37.75));
  [38.75, 39.5, 40.25, 40.75].forEach((n, i) => { if (i < 2) ['b', 'c'].forEach((c, j) => k.pen(`#r${i}${c}`, b(n - 0.25) + j * 0.05, { cls: 'green', d: 0.2, quiet: true })); show(`#r${i}t`, b(n) + 0.03); k.pen(`#r${i}s`, b(n), { cls: i < 2 ? 'green' : '', quiet: true }); k.hear(i < 2 ? 'right' : 'land', b(n)); }); tl.to(['#r0', '#r1'], { opacity: 0.36, duration: 0.3 }, b(41.25));

  /* ---------- 4 the open items ---------- */
  k.title(b(42), b(44), 'Open items find an owner', { n: 4, s: 'Each team gets its own list, and nobody has to write it.' }); k.shot('own');
  const face = (x, c) => `<svg viewBox="0 0 44 44" style="right:${x}px"><circle cx="22" cy="22" r="22" fill="#fff"/><circle cx="22" cy="22" r="19.500" fill="${c}"/><circle cx="22" cy="17.500" r="6.500" fill="#fff"/><path d="M10.500 34.500a11.500 10 0 0 1 23 0z" fill="#fff"/></svg>`;
  [['pay', 'Payables', 'Finds the missing invoice', 60, '#0b2064', '#0a3fd0'], ['rec', 'Receivables', 'Finds out who paid', 500, '#0a3fd0', '#8b97b5']].forEach(([id, name, job, x, c, d]) => k.add(`<b>${name}</b><small>${job}</small><div id="${id}s"></div>${face(52, d)}${face(22, c)}`, { x, y: 299, w: 400, cls: 'card team close-tm', id }));
  const open = [[2, 'no invoice', 'pay'], [3, 'no name', 'rec']].map(([i, why, id], j) => ({ id, e: k.add(`<span>${L[i].out[2]}</span><em>${why}</em><b>${L[i].out[3]}</b>`, { y: 119 + j * 78, w: 600, cls: 'close-w' }) }));
  k.cut('own', b(44)); tl.fromTo(open.map((o) => o.e), { y: 111 }, { y: 0, duration: 0.55, ease: snap }, b(44.75)); k.open(['#pay', '#rec'], b(45), { y: 60, s: 1, d: 0.6, stagger: b(0.25) });
  open.forEach(({ e, id }, j) => {                                              // the second row and the cards meet half way, so the picture ends in the middle
    const at = b(47 + j), d = 0.5, r = k.rect(e), to = k.rect(`#${id}s`), lift = '0 18px 30px -12px rgba(16,34,96,.45)', flat = '0 0 0 0 rgba(16,34,96,0)'; e.style.zIndex = 24 - j;
    tl.to(e, { x: to.x - r.x, duration: d, ease: 'power2.inOut' }, at - d).to(e, { y: to.y - r.y - 90 * j, width: to.w, height: to.h, fontSize: 21, duration: d, ease: 'power3.inOut' }, at - d).to(e.children[1], { opacity: 0, duration: 0.16 }, at - d + 0.02).fromTo(e, { boxShadow: flat }, { boxShadow: lift, duration: 0.16 }, at - d).to(e, { boxShadow: flat, duration: 0.16 }, at - 0.14);
    k.hear('land', at); tl.set(`#${id}s`, { boxShadow: 'none' }, at); const t = k.tick('#' + id, at + b(0.75), { dx: -10, dy: 5 }), up = { y: '-=90', duration: d + 0.04, ease: 'power3.inOut' }; tl.fromTo(k.all(`#${id} svg`), { y: 0 }, { y: -8, duration: 0.12, stagger: 0.05, yoyo: true, repeat: 1, ease: 'power2.out' }, at + 0.02).to('#' + id, up, b(47)); if (j) gsap.set(t, { y: -90 }); else tl.to([e, t], up, b(47));
  });

  /* ---------- 5 the journals ---------- */
  k.title(b(50), b(52), 'It writes the journals', { n: 5, s: 'The entries are ready to upload, and both sides are equal.' }); k.on('chain'); back(b(51), '#rc'); dots(b(51));
  const J = [['Bank', '52,400.00', ''], ['Acme Traders', '', '52,400.00'], ['Bank charges', '59.00', ''], ['Bank', '', '59.00'], ['Sunrise Logistics', '118,000.00', ''], ['Bank', '', '118,000.00'], ['Bank', '7,500.00', ''], ['Suspense', '', '7,500.00']], money = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  k.win('jv', { w: 600, title: 'Journals', kind: 'sheet', html: `<table class="grid close-g close-j"><thead><tr><th>Account</th><th class="r" style="width:170px">Debit</th><th class="r" style="width:176px">Credit</th></tr></thead><tbody>${J.map((r, i) => `<tr class="iso${i % 2 ? '' : ' n'}" id="j${i}"><td>${r[0]}</td><td class="r">${r[1]}</td><td class="r">${r[2]}</td></tr>`).join('')}<tr class="iso tot" id="jt"><td>Total</td><td class="r" id="jd"><span id="jdt">0.00</span></td><td class="r" id="jc"><span id="jct">0.00</span></td></tr></tbody></table>` });
  k.cut('chain', b(52)); done(2, b(52.25), ''); run(3, b(52.25)); light(3, b(52.75)); dive('#jv', 3, b(53)); k.push('#jv', b(53), { z: 1.3, pad: 24 });
  J.forEach((_, i) => { tl.fromTo('#j' + i, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, b(54 + Math.floor(i / 2) * 0.5) + (i % 2) * 0.06); if (!(i % 2)) k.hear('row', b(54 + i * 0.25), { i, of: 8 }); });
  k.count('#jdt', 0, 177959, b(55.75), { d: b(1.25), f: money }); k.count('#jct', 0, 177959, b(55.75), { d: b(1.25), f: money, quiet: true }); k.pen('#jd', b(57), { cls: 'green', quiet: true }); k.pen('#jc', b(57), { cls: 'green', quiet: true }); const eq = k.tick('#jc', b(57), { dx: 2, dy: 2 });
  // the whole chain once more, in one sweep: four files, one refresh
  const C = b(58) - 0.004; back(C, ['#jv', eq]); dots(C, false); tl.set(k.all('#chain rect:not(.d)'), { fill: '#dbe2f0' }, C).set(k.all('#chain .ok'), { scale: 0 }, C).set(k.all('#chain .close-k i'), { scaleX: 0 }, C).set(k.all('#chain .close-c>b'), { color: '#7681a0' }, C).set(k.all('#chain .close-t u'), { opacity: 0 }, C);
  k.cut('chain', b(58)); [0, 1, 2, 3].forEach((i) => { const at = b(58.25 + i * 0.25); light(i, at, ''); done(i, at + 0.05, ''); if (i === 2) dots(at + 0.1); if (i < 3) run(i + 1, at, b(0.25)); k.hear(i < 3 ? 'row' : 'right', at, { i: i + 1, of: 4 }); });

  /* ---------- the result ---------- */
  k.shot('end', 'ink'); k.say(b(60), { t: 'The result', s: 'Six to eight hours became less than thirty minutes.' }); k.cut('end', b(60));
  const e = k.add(`<div>${['6 to 8 hours,', 'now under 30 minutes.'].map((l) => `<span class="l">${l.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ')}</span>`).join('')}</div>`, { x: 90, y: 66, cls: 'title inv has' }); e.style.fontSize = '64px';
  tl.fromTo(e.querySelectorAll('.w'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.075, ease: 'power3.out' }, b(60) + 0.04); k.hear('title', b(60) + 0.04, { n: 7 });
  k.bars(b(61), [['By hand, 6 to 8 hours', 1, 'range'], ['Now, under 30 minutes', 1 / 16, 'now']], { y: 292 });
  k.loop(b(66), b(68), T0, { bg: 'paper' });
};
