// Bank statement standardiser. Three invented banks; the lines are the sample files of the project.
export default (k) => {
  const { pick, tl } = k;
  k.scene({ sky: '#ede6d0', ink: '#0b2064', num: '#0642d6', src: '/src/art/aboard.webp', ratio: 2.3814, w: pick(1180, 1640), x: pick(-250, -20), bottom: pick(70, 210) });
  k.sunAt({ width: 280, height: 280, x: pick(232, 704), y: pick(930, 760) });
  const A = [['01', 'TRF/20417', 'Orchard and Vane', '-1240.00'], ['01', 'CARD/7731', 'Card terminal fee', '-2.50'], ['01', 'CARD/7731', 'Card terminal fee', '-2.50'], ['02', 'RCV/88102', 'Pebble Lane Studio', '3600.00'], ['03', 'TRF/20433', 'Payroll, part 1', '-18250.75']];
  const B = [['03', 'Fee, foreign payment', '12,00', ''], ['02', 'Larch Freight', '2.750,50', ''], ['02', 'Refund Mossgrove', '', '166,80'], ['01', 'Interest', '', '3,20']];
  const C = [['01', 'CHQ 004512', 'CHEQUE DEPOSIT', '2,500.00 CR'], ['02', 'DD 77120', 'WATER AND POWER', '  318.40 DR'], ['03', 'FT 90031', 'BRIGHTWATER', '7,045.00 DR']];
  const s = (t, id = '', c = '') => `<span${id ? ` id="${id}"` : ''}${c ? ` class="${c}"` : ''}>${t}</span>`, ln = (h) => `<span class="ln">${h}</span>`;
  const fileA = ln(s('Booking date,Reference,Description,Amount', '', 'q')) + A.map((r, i) => ln(s(`2026-12-${r[0]}`, `a${i}d`) + s(',', i ? '' : 'asep') + s(r[1], `a${i}r`) + s(',') + s(r[2], `a${i}t`) + s(',') + s(r[3], `a${i}n`))).join('');
  const fileB = ln(s('Date;Details;Out;In', '', 'q')) + B.map((r, i) => ln(s(`${r[0]}-12-2026`, `b${i}d`) + s(';', i ? '' : 'bsep') + s(r[1], `b${i}t`) + s(';') + s(r[2] || '', `b${i}o`) + s(';') + s(r[3] || '', `b${i}i`))).join('');
  const fileC = ln(s('DATE        REFERENCE   DETAILS          AMOUNT', '', 'q')) + C.map((r, i) => ln(s(`${r[0]}/12/2026`, `c${i}d`) + s('  ') + s(r[1].padEnd(10), `c${i}r`) + s('  ') + s(r[2].padEnd(15), `c${i}t`) + s('  ') + s(r[3], `c${i}n`))).join('');

  /* ---------- by hand ---------- */
  const P = pick([[0, 0], [0, 400], [0, 750]], [[0, 0], [720, 170], [170, 440]]);
  k.win('fa', { x: P[0][0], y: P[0][1], w: 700, title: 'harbour_2026-12-03.csv', kind: 'file', html: `<div class="mono">${fileA}</div>` });
  k.win('fb', { x: P[1][0], y: P[1][1], w: pick(700, 620), title: 'tilia_2026-12-03.csv', kind: 'file', html: `<div class="mono">${fileB}</div>` });
  k.win('fc', { x: P[2][0], y: P[2][1], w: 760, title: 'larkfield_2026-12-03.txt', kind: 'file', html: `<div class="mono">${fileC}</div>` });
  const first = pick('Every bank|writes its|statement|differently.', 'Every bank writes|its statement differently.');
  k.card(null, 2.1, first, { chapter: 'The problem' }); k.cut(['#fa', '#fb', '#fc'], { at: 0, pad: pick(30, 40) }); tl.set('.lift', { autoAlpha: 0 }, 0);
  k.up(1.95); k.say(2.2, { n: 'Before', t: pick('three files, three shapes', 'Three files, three shapes'), s: pick('Opened, retyped and copied. Every morning.', 'Opened and copied into one file, every morning.'), c: 'By hand' });
  k.rise(['#fa', '#fb', '#fc'], 2.0, { stagger: 0.09, y: 60 });
  const tag = (text, q, at, off, dx = 0, dy = 14) => { const r = k.rect(q), e = k.add(text, { x: r.x + dx, y: r.y + r.h + dy, cls: 'tagx' }); k.rise(e, at, { y: 12, s: 0.94, d: 0.35 }); k.leave(e, off, { y: -8, d: 0.2 }); };
  let t = 3.15;
  const see = (q, pens, text, tagAt, hold = 1.5) => { k.look(q, { at: t, pad: pick(22, 90), d: 0.5, max: pick(2.1, 2.2), dy: pick(16, 20) }); pens.forEach(([p, c], i) => k.pen(p, t + 0.42 + i * 0.09, { cls: c || '' })); tag(text, tagAt, t + 0.55, t + hold + 0.12); t += hold; };
  see(pick(['#a0d', '#a1t'], ['#a0d', '#a4n']), [['#a0d'], ['#a1d'], ['#a2d'], ['#a3d'], ['#a4d']], 'Year first, commas, oldest on top', '#a4d');
  see(pick(['#b0d', '#b1o'], ['#b0d', '#b3i']), [['#b0d'], ['#b1d'], ['#b2d'], ['#b3d'], ['#b1o', 'red']], 'Day first, 2.750,50, newest on top', '#b3d');
  see(pick(['#c0t', '#c2n'], ['#c0d', '#c2n']), [['#c0n'], ['#c1n', 'red'], ['#c2n', 'red']], 'Spaces, and DR instead of a minus', '#c2t', 1.65);
  k.hush(t - 0.05); k.down(t);

  /* ---------- one reader ---------- */
  k.card(t + 0.35, t + 2.1, pick('So I taught|one script|to read|them all.', 'So I taught one script|to read them all.'), { chapter: 'The idea' }); t += 2.05;

  // 1 the folder
  const Y = 6000, files = [['harbour_2026-12-03.csv', 'Harbour Bank'], ['tilia_2026-12-03.csv', 'Tilia Bank'], ['larkfield_2026-12-03.txt', 'Larkfield Bank'], ['oakmere_2026-12-02.csv', 'yesterday']];
  k.win('dir', { x: 0, y: Y, w: pick(640, 760), title: 'Statements, 3 December', kind: 'folder', html: files.map(([f, n], i) => `<div class="fold" id="f${i}"><i class="pg"></i><span>${f}</span><small>${n}</small></div>`).join('') });
  k.cut('#dir', { at: t - 0.3, pad: pick(24, 70) }); k.up(t); k.rows('#dir .fold', t + 0.3, { stagger: 0.08, y: 20, d: 0.4 });
  k.say(t + 0.1, { n: '1', t: 'It picks up the files', s: pick('Only banks with a file from today are read. The rest is left alone.', 'Only banks with a file from today.') });
  [0, 1, 2].forEach((i) => k.pen(`#f${i}`, t + 1.05 + i * 0.16)); tl.to('#f3', { opacity: 0.35, duration: 0.3 }, t + 1.5);
  k.look(pick(['#f0 span', '#f2 span'], ['#f0', '#f2']), { at: t + 0.72, pad: pick(40, 60), d: 0.5 }); t += 2.35;

  // 2 every shape becomes the same five columns
  const L = { x: 0, y: Y + 1500 }, W = pick(720, 1080), col = pick([18, 110, 296, 520], [22, 170, 420, 780]), H = 52, top = 106;
  const out = [['1 Dec', 'CARD/7731', 'Card terminal fee', '-2.50', 'EUR'], ['2 Dec', '', 'Larch Freight', '-2,750.50', 'EUR'], ['2 Dec', 'DD 77120', 'Water and power', '-318.40', 'GBP']];
  const raw = [`2026-12-01,CARD/7731,Card terminal fee,-2.50`, `02-12-2026;Larch Freight;2.750,50;`, `02/12/2026  DD 77120   WATER AND POWER   318.40 DR`];
  const parts = [[['2026-12-01', 0], ['CARD/7731', 1], ['Card terminal fee', 2], ['-2.50', 3]], [['02-12-2026', 0], ['Larch Freight', 2], ['2.750,50', 3]], [['02/12/2026', 0], ['DD 77120', 1], ['WATER AND POWER', 2], ['318.40 DR', 3]]];
  k.win('one', { x: L.x, y: L.y, w: W, h: top + 3 * H + 14, title: 'One list', kind: 'sheet', html: ['Date', 'Reference', 'Text', 'Amount'].map((h, i) => `<span style="position:absolute;left:${col[i] + (i === 3 ? pick(60, 130) : 0)}px;top:14px;font:600 18px Inter;color:#66708e">${h}</span>`).join('') });
  k.win('raw', { x: L.x, y: L.y - 190, w: W, h: 142, title: 'A line, as it comes', kind: 'file', html: `<div class="mono" id="rl" style="position:absolute;left:22px;top:20px;font-size:${pick(21, 26)}px"></div>` });
  k.look('#raw', { at: t - 0.02, pad: pick(12, 24), d: 0.6, dy: pick(40, 90) }); k.look(['#raw', '#one'], { at: t + 0.98, pad: pick(12, 34), d: 0.5 });
  k.say(t, { n: '2', t: 'It reads each shape', s: pick('Separator, date order and decimal sign are settings, so a new bank needs no code.', 'A new bank is one row of settings, no code.') });
  t += 0.6; const mono = k.find('#rl'), cw = (() => { mono.textContent = 'x'.repeat(40); const r = document.createRange(); r.selectNodeContents(mono); const v = r.getBoundingClientRect().width / 40; mono.textContent = ''; return v; })();
  raw.forEach((line, i) => {
    const o = { n: 0 }; tl.to(o, { n: 1, duration: 0.16, ease: 'none', onUpdate() { mono.textContent = line.slice(0, Math.round(line.length * o.n)); } }, t);
    tl.to(mono, { opacity: 0.16, duration: 0.12 }, t + 0.38).set(mono, { opacity: 1 }, t + 1.1);
    parts[i].forEach(([text, c], j) => {
      const at = t + 0.36 + j * 0.09, from = line.indexOf(text), x0 = L.x + 22 + from * cw - 12, y0 = L.y - 190 + 52 + 18, target = out[i][c], e = k.add(text, { x: x0, y: y0, cls: 'tok ' + ['', 'b', 'c', 'd'][c] });
      const wide = (() => { e.textContent = target; const v = e.offsetWidth; e.textContent = text; return v; })(), x1 = L.x + (c === 3 ? W - wide - pick(18, 60) : col[c] - 12), y1 = L.y + top + i * H + 6 - 4;
      tl.set(e, { autoAlpha: 1 }, at).fromTo(e, { scale: 1.12 }, { scale: 1, duration: 0.16 }, at).to(e, { x: x1 - x0, duration: 0.42, ease: 'power2.inOut' }, at + 0.12).to(e, { y: y1 - y0, duration: 0.42, ease: 'power3.inOut' }, at + 0.12);
      const q = { v: 0 }; tl.to(q, { v: 1, duration: 0.001, onUpdate() { e.textContent = q.v ? target : text; } }, at + 0.36).to(e, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.3 }, at + 0.62);
    });
    tl.to({ v: 0 }, { v: 1, duration: 0.001, onUpdate() { mono.textContent = ''; } }, t + 0.36 + parts[i].length * 0.09 + 0.02);
    t += 1.12;
  });
  k.look('#one', { at: t - 0.45, pad: pick(12, 30), d: 0.5 }); t += 0.55;

  // 3 newest first becomes oldest first
  const M = { x: 0, y: Y + 3000 }, rows = [['3 Dec', 'Fee, foreign payment', '-12.00'], ['2 Dec', 'Larch Freight', '-2,750.50'], ['2 Dec', 'Refund Mossgrove', '166.80'], ['1 Dec', 'Interest', '3.20']];
  k.win('ord', { x: M.x, y: M.y, w: pick(620, 800), h: 52 + 4 * 58 + 8, title: 'Tilia Bank', kind: 'sheet', html: rows.map((r, i) => `<div class="fold" id="o${i}" style="position:absolute;left:0;right:0;top:${4 + i * 58}px;height:58px;border:0;background:#fff"><b style="width:86px;font-weight:600">${r[0]}</b><span>${r[1]}</span><small style="font-size:21px;color:#17223f">${r[2]}</small></div>`).join('') });
  k.look('#ord', { at: t - 0.02, pad: pick(18, 60), d: 0.62 }); k.say(t, { n: '3', t: 'It puts days in order', s: pick('A statement that starts with today is turned round.', 'A statement that starts with today is turned round.') });
  t += 0.85; rows.forEach((r, i) => { const e = k.find(`#o${i}`), to = (3 - i - i) * 58; tl.to(e, { y: to, duration: 0.7, ease: 'expo.inOut' }, t + Math.abs(1.5 - i) * 0.05).set(e, { zIndex: i < 2 ? 3 : 1, boxShadow: i < 2 ? '0 12px 26px -10px rgba(4,16,60,.45)' : 'none' }, t).set(e, { boxShadow: 'none' }, t + 0.72); });
  k.look([M.x, M.y + 52, pick(430, 520), 240], { at: t + 0.62, pad: pick(14, 40), d: 0.5 }); [3, 2, 1, 0].forEach((i, n) => k.pen(`#o${i} b`, t + 0.86 + n * 0.08)); t += 1.95;

  // 4 repeats
  const R = { x: 0, y: Y + 4500 }, half = pick(330, 520), gap = pick(20, 60), fee = (id) => `<div class="fold" id="${id}" style="height:62px;padding:0 ${pick(14, 22)}px"><span>${pick('Card fee', 'Card terminal fee')}</span><small style="font-size:21px;color:#17223f">-2.50</small></div>`;
  k.win('has', { x: R.x, y: R.y, w: half, h: 250, title: pick('On the list', 'Already on the list'), kind: 'sheet', html: fee('h0') });
  k.win('new', { x: R.x + half + gap, y: R.y, w: half, h: 250, title: pick('In the file', 'In today’s file'), kind: 'file', html: fee('n0') + fee('n1') }); k.find('#new .in').style.padding = '0';
  k.look('#new', { at: t - 0.02, pad: pick(30, 80), d: 0.62 }); k.look(['#has', '#new'], { at: t + 1.42, pad: pick(12, 50), d: 0.5 }); k.look('#has', { at: t + 2.75, pad: pick(30, 80), d: 0.5 }); k.say(t, { n: '4', t: 'It leaves out repeats', s: pick('Lines are counted, not just compared. Two equal fees stay two.', 'Lines are counted, so two equal fees stay two.') });
  t += 1.3; k.pen('#h0', t + 0.42, { cls: 'blue' }); k.pen('#n0', t + 0.3, { cls: 'blue' }); k.pen('#n1', t + 0.62);
  const n1 = k.rect('#n1'), h0 = k.rect('#h0'), g = k.add('new', { x: n1.x + n1.w * 0.36, y: n1.y + n1.h + 10, cls: 'tagx' }); k.rise(g, t + 0.7, { y: 10, s: 0.94, d: 0.3 }); k.leave(g, t + 1.02, { d: 0.12 });
  tl.set('#n1', { zIndex: 5 }, t + 1.0).to('#n1', { x: h0.x - n1.x, y: h0.y + h0.h - n1.y, duration: 0.55, ease: 'expo.inOut' }, t + 1.05); k.find('#new').style.overflow = 'visible'; tl.set('#new', { zIndex: 4 }, t + 1.0); t += 2.05;

  // 5 the balance
  const S = { x: 0, y: Y + 6000 };
  k.add(`<div><span>Yesterday</span><b id="s0">50,000.00</b></div><div><span>Today’s lines</span><b id="s1">0.00</b></div><div class="tot" id="sr"><span>Should be</span><b id="s2">50,000.00</b></div><div id="sb"><span>The bank says</span><b>34,104.25</b></div>`, { x: S.x, y: S.y, w: pick(560, 640), cls: 'sumup', id: 'bal' });
  k.look('#bal', { at: t - 0.02, pad: pick(40, 110), d: 0.62 }); k.say(t, { n: '5', t: 'It proves the balance', s: pick('If one cent is missing, nothing of that bank is added.', 'One cent off, and that bank waits.') });
  const m2 = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  t += 0.6; k.count('#s1', 0, -15895.75, { at: t, d: 0.9, f: m2 }); k.count('#s2', 50000, 34104.25, { at: t, d: 0.9, f: m2 }); k.pen('#sr', t + 1.05, { cls: 'green' }); k.pen('#sb', t + 1.13, { cls: 'green' });
  k.look(['#sr', '#sb'], { at: t + 0.75, pad: pick(40, 150), d: 0.5, max: pick(1.75, 2.1) }); t += 2.35;

  /* ---------- the result ---------- */
  k.hush(t - 0.1); k.down(t - 0.05);
  const E = { x: 0, y: Y + 8000 }, all = [['1 Dec', 'Orchard and Vane', '-1,240.00', 'EUR', 0], ['1 Dec', 'Card terminal fee', '-2.50', 'EUR', 0], ['1 Dec', 'Card terminal fee', '-2.50', 'EUR', 0], ['1 Dec', 'Interest', '3.20', 'EUR', 1], ['1 Dec', 'Cheque deposit', '2,500.00', 'GBP', 2], ['2 Dec', 'Pebble Lane Studio', '3,600.00', 'EUR', 0], ['2 Dec', 'Larch Freight', '-2,750.50', 'EUR', 1], ['2 Dec', 'Refund Mossgrove', '166.80', 'EUR', 1], ['2 Dec', 'Water and power', '-318.40', 'GBP', 2], ['3 Dec', 'Payroll, part 1', '-18,250.75', 'EUR', 0], ['3 Dec', 'Fee, foreign payment', '-12.00', 'EUR', 1], ['3 Dec', 'Brightwater', '-7,045.00', 'GBP', 2]], bank = ['Harbour', 'Tilia', 'Larkfield'];
  k.win('list', { x: E.x, y: E.y, w: pick(780, 900), title: 'One list, 3 December', kind: 'sheet', html: `<table class="grid"><thead><tr><th>Bank</th><th>Date</th><th>Text</th><th class="r">Amount</th><th>Cur.</th></tr></thead><tbody>${all.map((r) => `<tr class="iso"><td>${bank[r[4]]}</td><td>${r[0]}</td><td>${r[1]}</td><td class="r">${r[2]}</td><td class="m">${r[3]}</td></tr>`).join('')}</tbody></table>` });
  k.cut('#list', { at: t + 0.4, pad: pick(20, 26) }); k.look(['#list tbody tr:nth-child(1)', '#list tbody tr:nth-child(6)'], { at: t + 1.75, pad: pick(8, 30), d: 0.55 }); k.look('#list', { at: t + 3.0, pad: pick(20, 26), d: 0.55 }); k.up(t + 0.5); k.rows('#list tbody tr', t + 0.7, { stagger: 0.045, y: 14, d: 0.35 });
  k.say(t + 0.6, { n: 'After', t: pick('one list, to the cent', 'One list, to the cent'), s: 'Every line in the same five columns.', c: 'One list' });
  t += 4.1; k.hush(t - 0.1); k.down(t - 0.05);
  k.card(t + 0.3, t + 2.9, pick('Any bank in,|one list out.', 'Any bank in, one list out.'), { chapter: 'The result' });
  tl.to(k.sun, { y: pick(572, 361), duration: 1.5, ease: 'expo.out' }, t + 0.55).to(k.sun, { y: pick(930, 760), duration: 0.6, ease: 'power3.in' }, t + 2.6);
  k.card(t + 3.05, null, first); k.end(t + 4.05);
};
