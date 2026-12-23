// Bank statement standardiser. Three invented banks; their lines follow the sample files of the project, and every sum in the film is right.
export default (k) => {
  const tp = k.tempo(29), hold = [17, 25, 39, 47, 55], b = (n) => tp(n + hold.filter((x) => n > x).length), { tl } = k, W = 680, s = (t, id = '', c = '') => `<span${id ? ` id="${id}"` : ''}${c ? ` class="${c}"` : ''}>${t}</span>`, ln = (h, c = '') => `<span class="ln ${c}">${h}</span>`;
  const MONO = 'ui-monospace,"DejaVu Sans Mono",Menlo,Consolas,monospace';
  k.css(`.bank-m{font-size:22px;line-height:38px}.bank-line{padding:0 25px}.bank-line .mono{font-size:21px;line-height:72px}.bank-line .mono .pen{inset:17px -5px;border-radius:9px}
    .bank-abs{position:absolute;left:0;right:0}.bank-line .bank-abs{left:25px}
    .bank-g td{height:52px;font-size:22px}.bank-g .tot td{height:56px;font-weight:600;border-top:2px solid #14214a}.bank-g .hot{inset:4px}.bank-g td>span{display:inline-block}
    .bank-f{font-size:22px;background:#fff}.bank-f em{font-style:normal;position:relative;isolation:isolate;display:inline-block}.bank-f .pen{inset:-4px}.bank-ok{margin-left:auto}
    .bank-h{position:absolute;top:0;line-height:42px;font-size:17px;font-weight:600;color:#7681a0}.bank-cap{font:800 38px/1 Show;letter-spacing:-.022em;color:#0b2064;white-space:nowrap}
    .bank-slot{position:absolute;border-radius:9px;background:#f1f4fb}.bank-who{position:absolute;right:24px;top:0;line-height:72px;font-size:18px;font-weight:600;color:#7681a0}
    .bank-pill{position:absolute;border-radius:9px;overflow:hidden;z-index:20;white-space:pre}.bank-pill span{position:absolute;top:0;bottom:0;left:5px;display:flex;align-items:center;font:600 22px Inter;font-variant-numeric:tabular-nums}.bank-pill .raw{font:500 21px ${MONO}}.bank-pill.r span{left:auto;right:5px}
    .bank-p0{background:#ffe09a!important}.bank-p1{background:#d9e4ff!important}.bank-p2{background:#c4edd2!important}.bank-p3{background:#0a3fd0!important;color:#fff}
    .bank-r{position:relative;display:flex;align-items:center;height:60px;padding:0 24px;font:500 23px Inter;background:#fff;isolation:isolate;white-space:nowrap}
    .bank-r b{width:96px;font-weight:600;font-variant-numeric:tabular-nums;position:relative;isolation:isolate}.bank-r b .pen{inset:-7px 13px -7px -10px}.bank-r u{margin-left:auto;text-decoration:none;font-variant-numeric:tabular-nums;font-weight:600}.bank-r>.pen{inset:6px 10px}
    .bank-4 .bank-r{font-size:25px}.bank-4 .bank-r b{width:104px}.bank-r.lift{position:absolute;left:8px;right:8px;height:52px;padding:0 16px;border-radius:11px}
    .bank-n{font:800 84px/1 Show;letter-spacing:-.03em;color:#0b2064;white-space:nowrap}.bank-n small{font:600 24px Inter;letter-spacing:0;color:#66718f;margin-left:12px}
    .bank-link{height:4px;border-radius:2px;background:#9db6f7;transform-origin:0 50%}
    .bank-odo{display:flex;font:800 112px/112px Show;color:#0b2064;white-space:nowrap}.bank-odo i{font-style:normal;display:block;width:.665em;height:112px;text-align:center}.bank-odo i.p{width:.3em}.bank-odo i.d{overflow:hidden;-webkit-mask-image:linear-gradient(transparent 2px,#000 13px,#000 99px,transparent 110px)}.bank-odo span{display:block}.bank-odo em{display:block;font-style:normal;height:112px;position:relative;top:-7px}
    .bank-lab{font:600 24px Inter;color:#66718f;white-space:nowrap}
    .bank-t{display:flex;justify-content:space-between;height:50px;align-items:center;font:600 28px Inter;font-variant-numeric:tabular-nums;color:#14214a;white-space:nowrap}
    .bank-v{position:absolute;left:0;right:0;top:8px;height:264px;overflow:hidden}.bank-c{position:absolute;display:flex;align-items:center;padding:0 12px;border-radius:9px;font:600 22px Inter;font-variant-numeric:tabular-nums;white-space:nowrap}.bank-c.bank-p3{justify-content:flex-end}
    .bank-big .ok{width:64px;height:64px}.bank-big .ok svg{width:38px;height:38px}`);

  /* ---------- the problem: the same window three times, only the way of writing changes ---------- */
  const T0 = 'Every bank writes|its statement differently.';
  k.title(0, b(4), T0, { bg: 'paper', t: 'The problem', s: 'Every morning the lines are copied into one sheet by hand.' });
  const files = [['fa', 'Harbour Bank', 'Year first', '.bd', [['2026-12-01', ',CARD/7731,Card fee,', '-2.50'], ['2026-12-01', ',CARD/7731,Card fee,', '-2.50'], ['2026-12-01', ',TRF/20417,Orchard,', '-1240.00'], ['2026-12-02', ',RCV/88102,Pebble Lane,', '3600.00'], ['2026-12-03', ',TRF/20433,Payroll,', '-18250.75']]],
    ['fb', 'Tilia Bank', 'Comma for cents', '.bn', ['Date;Details;Order;Amount', ['03-12-2026', ';Fee, foreign;;', '-12,00'], ['02-12-2026', ';Larch Freight;ORD 118;', '-2.750,50'], ['02-12-2026', ';Refund;;', '166,80'], ['01-12-2026', ';Interest;;', '3,20']]],
    ['fc', 'Larkfield Bank', 'DR for minus', '.bn', ['DATE        REF      DETAILS       AMOUNT', ['01/12/2026', '  CHQ 451  CHEQUE      2,500.00 ', 'CR'], ['02/12/2026', '  DD 7712  CITY WATER    318.40 ', 'DR'], ['03/12/2026', '  FT 9003  BRIGHTWATER 7,045.00 ', 'DR'], 'CLOSING BALANCE                 15,136.60 CR']]];
  files.forEach(([id, name, cap, mark, rows], n) => {
    k.shot('s' + id, 'paper'); k.add(cap, { y: 428, cls: 'bank-cap', id: id + 'c' }); k.win(id, { y: 134, w: 640, title: name, kind: 'file', html: `<div class="mono bank-m">${rows.map((r) => (typeof r === 'string' ? ln(r, 'q') : ln(s(r[0], '', 'bd') + r[1] + s(r[2], '', 'bn')))).join('')}</div>` });
    k.cut(['#' + id, `#${id}c`], b(4 + n * 2), { z: 1.27, shot: 's' + id }); k.all(`#${id} ${mark}`).filter((e) => e.textContent !== 'CR').forEach((e, i) => k.pen(e, b(4.5 + n * 2 + i * 0.125), { quiet: i > 0 }));
  });
  // one line goes into the shared sheet by hand, piece by piece
  k.shot('copy', 'paper'); k.add(`<div class="mono">${s('02-12-2026', 'c0')};${s('Larch Freight', 'c1')};ORD 118;${s('-2.750,50', 'c2')}</div>`, { y: 122, w: W, h: 72, cls: 'card bank-line', id: 'src' }).style.paddingLeft = '20px';
  const cash = [['1 Dec', 'Orchard', '-1,240.00'], ['2 Dec', 'Pebble Lane', '3,600.00'], ['', '', '']];
  k.win('cash', { y: 218, w: W, title: 'Shared cash file', kind: 'sheet', html: `<table class="grid bank-g">${cash.map((r, i) => `<tr class="iso">${r.map((c, j) => `<td${j === 2 ? ' class="r"' : j ? '' : ' style="width:150px"'} id="k${i}-${j}">${s(c)}</td>`).join('')}</tr>`).join('')}<tr class="iso tot"><td>Total</td><td></td><td class="r" id="sum">${s('2,360.00')}</td></tr></table>` });
  k.cut('copy', b(10)); k.put('#src', b(10), { dx: 60, dy: 74 }); k.hand(b(10) + 0.05);
  ['2 Dec', 'Larch Freight', '-2.750,50'].forEach((v, j) => {
    const at = 11 + j, cell = `#k2-${j}`; k.click('#c' + j, b(at), { d: 0.2, dy: 6 }); const p = k.pen('#c' + j, b(at), { cls: 'blue', d: 0.12, quiet: true }); if (j < 2) tl.to(p, { opacity: 0, duration: 0.12 }, b(at + 0.9));
    k.click(cell, b(at + 0.5), { d: 0.2, dy: 8, dx: j === 2 ? -40 : 0 }); k.glow(cell, b(at + 0.5), b(at + 0.8)); k.set(cell + ' span', v, b(at + 0.5) + 0.03);
  });
  k.hand(b(14) - 0.12, false); k.cut(['#src', '#cash'], b(14), { z: 1.27, pad: 24 }); k.pen('#k2-2', b(14) + 0.04, { cls: 'red', quiet: true }); k.set('#sum span', '#VALUE!', b(14.25)); k.pen('#sum', b(14.25), { cls: 'red', quiet: true }); k.hear('wrong', b(14.25));
  tl.to('#sum span', { keyframes: { x: [0, -7, 6, -4, 3, 0] }, duration: 0.36, ease: 'none' }, b(14.25));

  /* ---------- 1 the files of today ---------- */
  k.title(b(16), b(18), 'It picks up the files', { n: 1, s: 'It reads today’s files and leaves older ones alone.' });
  const dir = [['harbour_', '2026-12-03', '.csv'], ['tilia_', '2026-12-03', '.csv'], ['larkfield_', '2026-12-03', '.txt'], ['oakmere_', '2026-12-02', '.csv']];
  k.shot('dir'); k.win('fold', { w: 560, title: 'Statements', kind: 'folder', html: `<div class="sbar"><span>Today&nbsp; <b>3 December</b></span><span class="key" id="read">Read files</span></div>${dir.map(([a, d, x], i) => `<div class="fold bank-f" id="d${i}"><i class="pg"></i><span>${a}<em id="d${i}d">${d}</em>${x}</span>${i === 3 ? '<small id="old">yesterday</small>' : `<span class="ok bank-ok" id="ok${i}"><svg viewBox="0 0 24 24"><path d="m5 13 4.500 4.500L19 8"/></svg></span>`}</div>`).join('')}` });
  k.cut('dir', b(18)); k.rows('#fold .fold', b(18.25), { stagger: b(0.25) }); gsap.set('#old', { autoAlpha: 0 }); k.put('#d3', b(18), { dx: 60, dy: 74 }); k.hand(b(18) + 0.05); k.click('#read', b(19.5), { d: 0.5, dy: 6 }); k.press('#read', b(19.5)); k.hand(b(20) - 0.12, false);
  k.cut('#fold', b(20), { z: 1.36 }); [0, 1, 2].forEach((i) => { const t = b(20.5 + i * 0.5); k.pen(`#d${i}d`, t, { quiet: true }); tl.fromTo(`#d${i}d`, { margin: '0px 0px' }, { margin: '0px 5px', duration: 0.2, ease: 'power3.out' }, t).fromTo('#ok' + i, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.42, ease: 'back.out(2.2)' }, t + 0.05); k.hear('right', t); });
  tl.to('#old', { autoAlpha: 1, duration: 0.25 }, b(22)).to('#d3>span,#d3>i', { opacity: 0.4, duration: 0.25 }, b(22)); [0, 1, 2].forEach((i) => { tl.to(`#d${i}>*`, { x: 520, duration: 0.42, ease: 'power2.in' }, b(22.375 + i * 0.25)).to(`#d${i}>*`, { opacity: 0, duration: 0.16, ease: 'none' }, b(22.375 + i * 0.25) + 0.26); }); k.hear('move', b(22.5), { d: b(1.25) });

  /* ---------- 2 every shape, the same columns: the parts of a line drop into straight columns ---------- */
  k.title(b(24), b(26), 'It reads each shape', { n: 2, s: 'Date, reference, text and amount land in the same columns.' });
  const raw = [[['2026-12-01', 0], ',', ['CARD/7731', 1], ',', ['Card fee', 2], ',', ['-2.50', 3]], [['02-12-2026', 0], ';', ['Larch Freight', 2], ';', ['ORD 118', 1], ';', ['-2.750,50', 3]], [['02/12/2026', 0], '  ', ['DD 7712', 1], '  ', ['CITY WATER', 2], '  ', ['318.40 DR', 3]]];
  const clean = [['1 Dec', 'CARD/7731', 'Card fee', '-2.50'], ['2 Dec', 'ORD 118', 'Larch Freight', '-2,750.50'], ['2 Dec', 'DD 7712', 'City water', '-318.40']], cols = [[20, 151], [179, 148], [335, 189], [532, 138]], V = 690, pills = [];
  k.shot('read'); k.add(raw.map((l, i) => `<div class="mono bank-abs" id="l${i}">${l.map((p) => (Array.isArray(p) ? s(p[0], `l${i}-${p[1]}`) : s(p, '', 'q sep'))).join('')}</div><b class="bank-who" id="w${i}">${['Harbour', 'Tilia', 'Larkfield'][i]}</b>`).join(''), { y: 124, w: V, h: 72, cls: 'card bank-line', id: 'strip' });
  k.win('one', { y: 220, w: V, h: 256, title: 'One list', kind: 'sheet', html: ['Date', 'Reference', 'Text', 'Amount'].map((h, c) => `<span class="bank-h" style="${c === 3 ? 'right:32px' : `left:${cols[c][0] + 12}px`}">${h}</span>`).join('') + [0, 1, 2].map((r) => cols.map(([x, w]) => `<span class="bank-slot" style="left:${x}px;top:${42 + r * 52}px;width:${w}px;height:44px"></span>`).join('')).join('') });
  k.cut(['#strip', '#one'], b(26), { z: 1.25, pad: 20, shot: 'read' }); raw.forEach((_, i) => gsap.set([`#l${i}`, `#w${i}`], { autoAlpha: 0 }));
  const one = k.rect('#one'), drop = (i, c, n, j) => {
    const r = k.rect(`#l${i}-${c}`), x = one.x + cols[c][0], y = one.y + 88 + i * 52, e = k.add(s(k.find(`#l${i}-${c}`).textContent, '', 'raw') + s(clean[i][c]), { x: 0, y: 0, cls: `bank-pill bank-p${c}${c === 3 ? ' r' : ''}` }), side = c === 3 ? 'right' : 'left', at = b(n), d = 0.36 + i * 0.04, [w1, w2] = e.children; pills.push(e); e.style.zIndex = 25 + i * 5 - j;   // who leaves first stays on top
    gsap.set(e, { left: r.x - 5, top: r.y + r.h / 2 - 19, width: r.w + 10, height: 38, autoAlpha: 0, boxShadow: '0 14px 22px -12px rgba(16,34,96,.0)' }); gsap.set(w2, { autoAlpha: 0, [side]: 12 });
    tl.set(e, { autoAlpha: 1 }, at - d).set(`#l${i}-${c}`, { autoAlpha: 0 }, at - d).to(e, { left: x, width: cols[c][1], height: 44, duration: d, ease: 'power2.inOut' }, at - d).to(e, { top: y, duration: d, ease: 'power1.in' }, at - d).to(w1, { [side]: 12, duration: d, ease: 'power2.inOut' }, at - d)
      .to(e, { boxShadow: '0 14px 22px -10px rgba(16,34,96,.42)', duration: 0.16 }, at - d).to(e, { boxShadow: '0 2px 4px -2px rgba(16,34,96,0)', duration: 0.12 }, at - 0.04).fromTo(e, { scaleY: 0.84 }, { scaleY: 1, duration: 0.3, ease: 'back.out(2.4)', immediateRender: false }, at)
      .to(w1, { y: -18, autoAlpha: 0, duration: 0.14, ease: 'power1.in' }, at + b(0.25)).fromTo(w2, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.26, ease: 'power3.out', immediateRender: false }, at + b(0.25) + 0.08);
    k.hear('land', at);
  };
  [[26.5, 1.75], [29.75, 1.5], [32.5, 1.5]].forEach(([n, wait], i) => {          // when a line comes, and how long until its first part lands
    const line = raw[i], mark = n + wait - 1.25, parts = line.filter(Array.isArray).map((p) => p[1]);
    tl.set(`#l${i}`, { autoAlpha: 1 }, b(n)).fromTo(`#l${i}`, { clipPath: 'inset(-9px 100% -9px -9px)' }, { clipPath: 'inset(-9px -3% -9px -9px)', duration: 0.24, ease: 'power1.inOut' }, b(n)); k.hear('stream', b(n), { n: 6, step: 0.04 }); tl.to('#w' + i, { autoAlpha: 1, duration: 0.2 }, b(n)); if (i < 2) tl.to('#w' + i, { autoAlpha: 0, duration: 0.12 }, b(n + wait + 1.125));
    parts.forEach((c, j) => { k.pen(`#l${i}-${c}`, b(mark + j * 0.125), { cls: 'bank-p' + c, d: 0.16, quiet: true }); if (c === 3) tl.to(`#l${i}-3`, { color: '#fff', duration: 0.05 }, b(mark + j * 0.125)); drop(i, c, n + wait + j * 0.25, j); }); tl.to(`#l${i} .sep`, { autoAlpha: 0, y: 8, duration: 0.18, stagger: 0.03, ease: 'power2.in' }, b(n + wait + 0.75));
  });
  k.close('#strip', b(35.25), { y: -24 }); tl.to(['#one', ...pills], { y: -48, duration: 0.35, ease: 'power1.inOut' }, b(35.25));
  // four columns, four notes
  const wave = (q, c, t, y) => { tl.to(q, { y: y - 6, duration: 0.1, stagger: 0.03, ease: 'power2.out' }, t).to(q, { y, duration: 0.3, stagger: 0.03, ease: 'back.out(2)' }, t + 0.1); k.hear('row', t, { i: c }); };
  [0, 1, 2, 3].forEach((c) => { wave(pills.filter((e) => e.classList.contains('bank-p' + c)), c, b(36 + c * 0.25), -48); tl.to(k.all('#one .bank-h')[c], { color: '#0b2064', duration: 0.12 }, b(36 + c * 0.25)); });

  /* ---------- 3 the days in order: the last row goes up, again and again ---------- */
  k.title(b(38), b(40), 'It puts days in order', { n: 3, s: 'A statement that starts with the newest line is turned round.' });
  const days = [['3 Dec', 'Fee, foreign', '-12.00'], ['2 Dec', 'Larch Freight', '-2,750.50'], ['2 Dec', 'Refund', '166.80'], ['1 Dec', 'Interest', '3.20']], H = 58, line = (id, r, c = '', st = '') => `<div class="bank-r ${c}" id="${id}" style="${st}"><b>${r[0]}</b><span>${r[1]}</span><u>${r[2]}</u></div>`;
  k.shot('days'); k.win('ord', { w: 560, h: 46 + 4 * H + 10, title: 'Tilia Bank', kind: 'sheet', html: days.map((r, i) => line('t' + i, r, 'lift', `top:${8 + i * H}px`)).join('') });
  k.cut('#ord', b(40), { z: 1.36, shot: 'days' }); const chips = days.map((_, i) => { k.hear('row', b(40.25 + i * 0.25), { i: 3 - i }); return k.pen(`#t${i} b`, b(40.25 + i * 0.25), { d: 0.18, quiet: true }); }), at = [0, 1, 2, 3];
  [[3, 0], [2, 1], [1, 2]].forEach(([up, to], m) => {          // the row that goes up, and the place it takes
    const t = b(42 + m * 0.75), d = 0.33; tl.set('#t' + up, { zIndex: 5 + m }, t - d).to('#t' + up, { y: (to - up) * H, duration: d, ease: 'sine.inOut' }, t - d).to('#t' + up, { boxShadow: '0 16px 26px -12px rgba(16,34,96,.5)', scale: 1.025, duration: d / 2, yoyo: true, repeat: 1, ease: 'sine.out' }, t - d);
    at.forEach((p, i) => { if (i !== up && p >= to && p < 3) { at[i] = p + 1; tl.to('#t' + i, { y: (p + 1 - i) * H, duration: d - 0.04, ease: 'power1.inOut' }, t - d + 0.04); } }); at[up] = to; k.hear('land', t);
  });
  [3, 2, 1, 0].forEach((i, n) => { tl.to(chips[i], { backgroundColor: '#c4edd2', duration: 0.12 }, b(44 + n * 0.25)); k.hear('row', b(44 + n * 0.25), { i: n }); });

  /* ---------- 4 repeats are counted ---------- */
  k.title(b(46), b(48), 'It leaves out repeats', { n: 4, s: 'The list has one fee and the file has two, so one is new.' });
  const fee = ['1 Dec', 'Card fee', '-2.50']; k.shot('rep');
  k.win('fil', { x: 64, y: 146, w: 392, h: 46 + 128, title: 'In the file', kind: 'file', html: line('h0', fee) + line('h1', fee) }); Object.assign(k.find('#fil .in').style, { padding: '4px 0' }); k.win('has', { x: 504, y: 146, w: 392, h: 46 + 128, title: 'On the list', kind: 'sheet', html: line('g0', fee) + '<span class="bank-slot" style="left:10px;right:10px;top:70px;height:48px;border-radius:7px"></span>' }); k.find('#has .in').style.padding = '4px 0'; ['#fil', '#has'].forEach((q) => k.find(q).classList.add('bank-4'));
  k.add(`${s('1', 'n1')}<small>${s('fee', 'u1')}</small>`, { x: 72, y: 364, cls: 'bank-n', id: 'c1x' }); k.add(`${s('1', 'n2')}<small>${s('fee', 'u2')}</small>`, { x: 512, y: 364, cls: 'bank-n', id: 'c2x' });
  k.cut('rep', b(48)); k.rows('#h0', b(48.5)); k.rows('#h1', b(48.75)); k.rows('#g0', b(49.25)); [['#c1x', 48.5], ['#c2x', 49.25]].forEach(([q, n]) => tl.fromTo(q, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }, b(n))); k.set('#n1', '2', b(48.75)); k.set('#u1', 'fees', b(48.75));
  const g0 = k.rect('#g0'), h1 = k.rect('#h1'), li = k.add('', { x: 456, y: g0.y + 28, w: 48, cls: 'bank-link' }); k.pen('#h0', b(49.75), { cls: 'blue', d: 0.2, quiet: true }); tl.fromTo(li, { scaleX: 0 }, { scaleX: 1, duration: 0.12, ease: 'none' }, b(50) - 0.02); k.pen('#g0', b(50) + 0.08, { cls: 'blue', d: 0.26, quiet: true }); k.hear('land', b(50));
  k.pen('#h1', b(50.5)); k.swap('#h0 u', 'known', b(50.25)); tl.to('#h0', { opacity: 0.45, duration: 0.25 }, b(51)); const X = k.rect('#shot_rep').x + 120, mv = k.add('<b style="width:104px;font-weight:600">1 Dec</b><span style="font-weight:500">Card fee</span><u style="margin-left:auto;text-decoration:none">-2.50</u>', { x: h1.x - X + 10, y: h1.y + 6, w: h1.w - 20, h: 48, cls: 'rowx' }); Object.assign(mv.style, { fontVariantNumeric: 'tabular-nums', gap: 0, padding: '0 14px', fontSize: '25px', borderRadius: '7px' }); gsap.set(mv, { autoAlpha: 0 });
  tl.set(mv, { autoAlpha: 1 }, b(50.75)).to(mv, { x: 440, duration: b(1), ease: 'power2.inOut' }, b(50.75)).to(mv, { y: -12, boxShadow: '0 18px 28px -12px rgba(16,34,96,.45)', duration: b(0.5), yoyo: true, repeat: 1, ease: 'sine.out' }, b(50.75)); k.hear('land', b(51.75)); k.set('#n2', '2', b(51.75)); k.set('#u2', 'fees', b(51.75)); k.tick('#has', b(52.5), { dx: -37, dy: 25 });

  /* ---------- 5 the balance: every line moves it, then it has to meet the figure of the bank ---------- */
  k.title(b(54), b(56), 'It proves the balance', { n: 5, s: 'If one cent is missing, nothing of that bank is added.' });
  const N = 112, strip = Array.from({ length: 80 }, (_, i) => `<em>${i % 10}</em>`).join(''), odo = (v, roll) => `<div class="bank-odo">${[...v].map((c) => (/\d/.test(c) ? `<i class="d">${roll ? `<span>${strip}</span>` : `<em>${c}</em>`}</i>` : `<i class="p"><em>${c}</em></i>`)).join('')}</div>`, num = (v) => v.replace(/\D/g, '').split('').map(Number);
  const book = [['Card fee', '-2.50', '49,997.50'], ['Card fee', '-2.50', '49,995.00'], ['Orchard', '-1,240.00', '48,755.00'], ['Pebble Lane', '3,600.00', '52,355.00'], ['Payroll', '-18,250.75', '34,104.25']]; k.shot('bal'); const bx = 186;
  k.add('Opening balance', { x: bx + 8, y: 138, cls: 'bank-lab', id: 'lab' }); k.add(odo('50,000.00', true), { x: bx, y: 172, id: 'od' }); k.add('The bank says', { x: bx + 8, y: 326, cls: 'bank-lab', id: 'lab2' }); k.add(odo('34,104.25'), { x: bx, y: 360, id: 'bk' });
  const wheels = k.all('#od i.d'), pos = num('50,000.00').map((n) => 40 + n), turns = pos.map((p) => [{ t: 0, d: 0.01, a: p, b: p, e: (x) => x }]); gsap.set(['#lab2', '#bk'], { autoAlpha: 0 });
  // every wheel knows its whole way, so its speed is known at any moment, and what moves fast is blurred along its way
  k.world.append(k.el('', `<svg width="0" height="0" style="position:absolute">${wheels.map((_, c) => `<filter id="bank-blur${c}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>`).join('')}</svg>`));
  const where = (c, t) => { let v = turns[c][0].a; for (const g of turns[c]) { if (t < g.t) break; v = g.a + (g.b - g.a) * g.e(Math.min(1, (t - g.t) / g.d)); } return v; }, blurs = wheels.map((_, c) => k.find(`#bank-blur${c} feGaussianBlur`));
  const roll = (t) => wheels.forEach((e, c) => { const v = N * Math.abs(where(c, t + 1 / 120) - where(c, t - 1 / 120)) * 0.28; e.firstChild.style.transform = `translateY(${-N * where(c, t)}px)`; e.style.filter = v > 0.4 ? `url(#bank-blur${c})` : 'none'; if (v > 0.4) blurs[c].setAttribute('stdDeviation', `0 ${v.toFixed(2)}`); }); roll(0);
  k.cut('bal', b(56)); k.swap('#lab', 'Our closing balance', b(56.75));
  const slot = [1, 0.42, 0.16, 0, 0], enter = (i) => 57 + i * 0.5;
  book.forEach(([t, v, sum], i) => {
    const e = k.add(s(t) + s(v), { x: bx + 8, y: 304, w: 572, cls: 'bank-t' }), n = enter(i), up = v[0] !== '-'; gsap.set(e, { y: i * 50, opacity: slot[i] });
    for (let j = 0; j <= i; j++) tl.to(e, { y: (i - j - 1) * 50, opacity: i === j ? 0 : slot[i - j - 1], duration: i === j ? 0.14 : 0.22, ease: 'power3.out' }, b(enter(j)) - 0.03);
    num(sum).forEach((d, c) => { const was = ((pos[c] % 10) + 10) % 10, by = up ? (d - was + 10) % 10 : -((was - d + 10) % 10); pos[c] += by; if (by) turns[c].push({ t: b(n), d: i === 4 ? 0.62 : 0.23, a: pos[c] - by, b: pos[c], e: gsap.parseEase(i === 4 ? 'power3.out' : 'power2.out') }); }); k.hear('land', b(n)); if (i === 4) k.hear('count', b(n), { d: 0.5 });
  });
  tl.to({ v: 0 }, { v: 1, duration: b(4), ease: 'none', onUpdate() { roll(tl.time()); } }, b(56.9));
  tl.fromTo(['#lab2', '#bk'], { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, b(59.75)); k.hear('pop', b(59.75));
  tl.to(['#od .bank-odo', '#bk .bank-odo'], { color: '#1f9d5b', duration: 0.16 }, b(60.75)); k.tick('#bk', b(60.75), { dx: 23, dy: -53 }).classList.add('bank-big');

  /* ---------- the result ---------- */
  k.shot('end', 'ink'); k.say(b(62), { t: 'The result', s: 'Three banks stand in one list, in the same columns.' });
  const all = [['1 Dec', 'Harbour', 'Card fee', '-2.50'], ['1 Dec', 'Harbour', 'Card fee', '-2.50'], ['1 Dec', 'Harbour', 'Orchard', '-1,240.00'], ['1 Dec', 'Tilia', 'Interest', '3.20'], ['1 Dec', 'Larkfield', 'Cheque', '2,500.00'], ['2 Dec', 'Harbour', 'Pebble Lane', '3,600.00'], ['2 Dec', 'Tilia', 'Refund', '166.80'], ['2 Dec', 'Tilia', 'Larch Freight', '-2,750.50'], ['2 Dec', 'Larkfield', 'City water', '-318.40'], ['3 Dec', 'Harbour', 'Payroll', '-18,250.75'], ['3 Dec', 'Tilia', 'Fee, foreign', '-12.00'], ['3 Dec', 'Larkfield', 'Brightwater', '-7,045.00']];
  const wide = [[20, 118], [146, 148], [302, 204], [514, 156]], cells = (r, y) => wide.map(([x, w], i) => `<span class="${r ? `bank-c bank-p${i}` : 'bank-slot'}" style="left:${x}px;top:${y}px;width:${w}px;height:44px">${r ? r[i] : ''}</span>`).join(''), e = k.add(`<div>${'Three banks in, one list out.'.split(' ').map((x) => s(x, '', 'w')).join(' ')}</div>`, { x: 135, y: 78, cls: 'title inv' });
  e.style.fontSize = (66 * V) / e.offsetWidth + 'px';          // the words are exactly as wide as the list
  k.win('list', { x: 135, y: 180, w: V, h: 46 + 280, title: 'One list', kind: 'sheet', html: `${[0, 1, 2, 3, 4].map((i) => cells(null, 14 + i * 52)).join('')}<div class="bank-v"><div id="lt">${all.map((r, i) => `<div class="lr">${cells(r, 6 + i * 52)}</div>`).join('')}</div></div>` });
  k.cut('end', b(62)); tl.fromTo(e.querySelectorAll('.w'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.075, ease: 'power3.out' }, b(62) + 0.04); k.hear('title', b(62) + 0.04, { n: 6 }); k.open('#list', b(62.5), { y: 30, sound: '' });
  k.all('#lt .lr').forEach((r, i) => {          // five rows fall into place, then the list keeps going, one line every half beat
    const n = i < 5 ? b(63 + i * 0.25) : b(64.5 + (i - 5) * 0.5); k.hear('row', n, { i });
    if (i < 5) tl.fromTo(r.children, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.26, stagger: 0.025, ease: 'power3.out' }, n - 0.04); else tl.to('#lt', { y: -52 * (i - 4), duration: b(0.5) - 0.002, ease: 'sine.inOut' }, n - b(0.5) + 0.001);
  });
  k.tick('#list', b(68), { dx: -37, dy: 25 });
  k.loop(b(70), b(72), T0, { bg: 'paper' });
};
