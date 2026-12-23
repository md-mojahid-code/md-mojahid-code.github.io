// The three-part close suite, built with Power Query. The bank lines are invented.
export default (k) => {
  const { pick, tl } = k;
  k.scene({ sky: '#fcf4e7', ink: '#0b2064', num: '#0642d6', src: '/src/art/wren.webp', ratio: 2.5761, w: pick(1340, 1700), x: pick(-244, -50), bottom: pick(70, 250) });
  k.sunAt({ width: pick(250, 250), height: pick(250, 250), x: pick(306, 684), y: pick(860, 760) });
  const L = [['03/11', 'NEFT-ACME TRADERS', '52,400.00', 'CR', '3 Nov', 'Receipt', 'Acme Traders'], ['03/11', 'CHG SMS ALERT', '59.00', 'DR', '3 Nov', 'Bank charge', 'SMS alert'], ['04/11', 'RTGS-SUNRISE LOG', '118,000.00', 'DR', '4 Nov', 'Payment', 'Sunrise Logistics'], ['04/11', 'IMPS-UNKNOWN', '7,500.00', 'CR', '4 Nov', 'Receipt', 'Sender unknown']];
  const stmt = (p) => `<div class="mono">${L.map((r, i) => `<span class="ln" id="${p}${i}" style="display:block"><span>${r[0]}  ${r[1].padEnd(18)}${r[2].padStart(11)} ${r[3]}</span></span>`).join('')}</div>`;
  const book = (p, full) => `<table class="grid"><thead><tr><th>Date</th><th>Entry</th><th>Name</th><th class="r">Amount</th></tr></thead><tbody>${L.map((r, i) => `<tr class="iso" id="${p}${i}">${[4, 5, 6, 2].map((c, j) => `<td id="${p}${i}-${j}"${j === 3 ? ' class="r"' : ''} style="width:${[90, 160, 220, 150][j]}px"><span>${full ? r[c] : ''}</span></td>`).join('')}</tr>`).join('')}</tbody></table>`;

  /* ---------- by hand ---------- */
  k.win('st', { x: 0, y: 0, w: pick(640, 700), title: 'Bank statement 1 of 4', kind: 'file', html: stmt('l') });
  k.win('cb', { x: pick(0, 760), y: pick(290, 60), w: pick(700, 760), title: 'Cashbook 1 of 4', kind: 'sheet', html: book('c') });
  const first = pick('Period end|meant 6 to 8|hours of copy|and paste.', 'Period end meant six to|eight hours of copy and paste.');
  k.card(null, 2.1, first, { cls: pick('', 's'), chapter: 'The problem' }); k.cut(['#st', '#cb'], { at: 0, pad: pick(20, 40) }); tl.set('.lift', { autoAlpha: 0 }, 0); k.up(1.95);
  k.say(2.2, { n: 'Before', t: pick('copied line by line', 'Copied line by line'), s: pick('Bank to cashbook, cashbook to reconciliation.', 'Bank to cashbook, cashbook to reconciliation.'), c: 'By hand' }); k.hand(2.4);
  let t = 2.95;
  const copy = (i, fast) => {
    k.look(`#l${i}`, { at: t - 0.12, pad: pick(20, 90), d: 0.42, max: pick(1.5, 2) }); k.click(`#l${i}`, { at: t + 0.3, d: 0.34, dx: -140 }); k.pen(`#l${i}`, t + 0.34, { cls: 'blue', d: 0.2 }); t += 0.62;
    k.look(`#c${i}`, { at: t - 0.05, pad: pick(12, 60), d: 0.42, max: pick(1.5, 1.9) }); [4, 5, 6, 2].forEach((c, j) => { k.go(`#c${i}-${j}`, { at: t + 0.32, d: j ? 0.13 : 0.4, dx: 20 }); t = k.type(`#c${i}-${j} span`, L[i][c], { at: t + 0.32, cps: fast ? 60 : 44 }) - 0.26; }); t += 0.5;
  };
  copy(0); copy(1, true); k.hand(t - 0.1, false);
  // the whole pile
  const Y0 = 6000, cw = 330, ch = 236, cols = pick(3, 4), names = [];
  ['Statement', 'Cashbook', 'Reconciliation'].forEach((n) => [1, 2, 3, 4].forEach((i) => names.push(n + ' ' + i))); if (k.TALL) names.sort((a, b) => a.slice(-1) - b.slice(-1));
  const pile = names.map((n, i) => k.add(`<b>${n}</b>${[72, 88, 61, 80, 54].map((w, j) => `<i style="width:${w - ((i * 7 + j * 5) % 23)}%"></i>`).join('')}`, { x: (i % cols) * (cw + 24), y: Y0 + Math.floor(i / cols) * (ch + 24), w: cw, h: ch, cls: 'skel' + (n[0] === 'S' ? ' s' : '') }));
  const PW = cols * (cw + 24) - 24, PH = Math.ceil(12 / cols) * (ch + 24) - 24;
  k.add('<small>Clearing day</small><b id="hrs">0 h</b>', { x: PW / 2 - 170, y: Y0 + PH / 2 - 74, w: 340, cls: 'meter', id: 'mh' }); k.find('#mh').style.zIndex = 30;
  k.cut([pile[0], pile[1]], { at: t, pad: pick(10, 30) }); k.look([0, Y0, PW, PH], { at: t + 0.1, pad: pick(18, 30), d: 1.0 }); tl.fromTo('#mh', { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }, t + 0.55);
  k.count('#hrs', 0, 8, { at: t + 0.7, d: 1.25, f: (v) => (v > 7.4 ? '6 to 8 h' : Math.floor(v) + ' h'), ease: 'power1.in' });
  pile.forEach((e, i) => tl.to(e.querySelectorAll('i'), { backgroundColor: '#ffcf6b', duration: 0.1, stagger: 0.03 }, t + 0.45 + i * 0.09).to(e.querySelectorAll('i'), { backgroundColor: '#dfe4ef', duration: 0.25, stagger: 0.03 }, t + 0.62 + i * 0.09));
  t += 2.75; k.hush(t - 0.1); k.down(t - 0.05);

  /* ---------- the chain ---------- */
  k.card(t + 0.3, t + 2.0, pick('So I joined|the files into|one chain.', 'So I joined the files|into one chain.'), { chapter: 'The idea' }); t += 1.95;
  const Y = 12000, X = (n) => n * 2600;
  // 1 statement in
  k.win('in', { x: X(0), y: Y, w: pick(680, 820), title: 'Close.xlsx, intake', kind: 'sheet', html: `<div style="display:flex;justify-content:flex-end;padding:14px 18px;border-bottom:1px solid #e4e8f1"><span class="key" id="ref">Refresh all</span></div><div style="padding:12px 22px 18px">${stmt('i')}</div>` });
  k.cut('#in', { at: t - 0.3, pad: pick(20, 80) }); k.up(t); tl.fromTo(k.all('#in .ln'), { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.09, ease: 'power3.out' }, t + 0.5);
  k.say(t + 0.1, { n: '1', t: 'The statement goes in', s: pick('Paste the bank’s lines into one sheet and press refresh.', 'Paste the bank’s lines and press refresh.') });
  k.hand(t + 0.6); k.go('#i2', { at: t + 0.62, d: 0 }); k.look('#ref', { at: t + 1.15, pad: pick(150, 260), d: 0.5, dx: pick(-90, -160), dy: 40, max: 2 }); const c1 = k.click('#ref', { at: t + 1.6, d: 0.5 }); tl.to('#ref', { scale: 0.94, duration: 0.07, yoyo: true, repeat: 1 }, c1 - 0.05); k.hand(t + 1.95, false); t += 2.1;

  // 2 the cashbook
  k.win('cq', { x: X(1), y: Y, w: pick(700, 860), title: 'Cashbook', kind: 'sheet', html: book('q', true) }); k.win('sl', { x: X(1), y: Y - 170, w: pick(700, 860), h: 126, title: 'Bank line', kind: 'file', html: '<div class="mono" id="sx"></div>' });
  k.look(['#sl', '#cq'], { at: t - 0.02, pad: pick(12, 60), d: 0.6 }); k.say(t, { n: '2', t: 'The cashbook fills itself', s: pick('A query finds the date, the kind of entry, the name and the amount.', 'A query finds date, entry, name and amount.') });
  t += 0.5; const sx = k.find('#sx'); L.forEach((r, i) => { const text = `${r[0]}  ${r[1].padEnd(18)}${r[2].padStart(11)} ${r[3]}`; tl.to({ v: 0 }, { v: 1, duration: 0.001, onUpdate() { sx.textContent = text; } }, t); tl.fromTo(sx, { x: 30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.16, immediateRender: false }, t); [0, 1, 2, 3].forEach((j) => { tl.fromTo(`#q${i}-${j} span`, { autoAlpha: 0, y: -34 }, { autoAlpha: 1, y: 0, duration: 0.26, ease: 'power3.out' }, t + 0.16 + j * 0.05); }); tl.fromTo(k.add('', { cls: 'x' }), { opacity: 0 }, { opacity: 0, duration: 0.01 }, t); t += i ? 0.42 : 0.62; });
  k.look(['#q0-1', '#q3-2'], { at: t - 0.1, pad: pick(20, 60), d: 0.5 }); [0, 3].forEach((i, n) => k.pen(`#q${i}-1`, t + 0.3 + n * 0.08, { cls: 'green' })); [1, 2].forEach((i, n) => k.pen(`#q${i}-1`, t + 0.46 + n * 0.08, { cls: 'blue' })); t += 1.45;

  // 3 the reconciliation
  const RW = pick(690, 860);
  k.win('rc', { x: X(2), y: Y, w: RW, title: 'Reconciliation, 4 November', kind: 'sheet', html: `<table class="grid"><thead><tr><th>Name</th><th class="r">Cashbook</th><th class="r">Bank</th><th>State</th></tr></thead><tbody>${L.map((r, i) => `<tr class="iso" id="r${i}"><td>${r[6]}</td><td class="r"><span id="r${i}a">${r[2]}</span></td><td class="r"><span id="r${i}b">${r[2]}</span></td><td id="r${i}s"><span>${i < 2 ? 'Matched' : 'Open'}</span></td></tr>`).join('')}</tbody></table>` });
  k.look('#rc', { at: t - 0.02, pad: pick(12, 60), d: 0.6 }); k.say(t, { n: '3', t: pick('Reconciliation refreshes', 'The reconciliation refreshes'), s: pick('It reads the cashbook, so nothing is built again.', 'It reads the cashbook, nothing is built again.') });
  t += 0.55; L.forEach((r, i) => { tl.fromTo([`#r${i}a`], { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: 'power3.out' }, t + i * 0.09).fromTo([`#r${i}b`], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: 'power3.out' }, t + 0.06 + i * 0.09).fromTo(`#r${i}s span`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, t + 0.5 + i * 0.09); k.pen(`#r${i}s`, t + 0.52 + i * 0.09, { cls: i < 2 ? 'green' : '' }); });
  k.look(['#r0b', '#r3s'], { at: t + 0.72, pad: pick(40, 90), d: 0.5 }); t += 2.05;

  // 4 open items
  const T1 = { x: X(2) + pick(0, RW + 70), y: Y + pick(330, -30) }, tw = pick(335, 430), T2 = { x: T1.x + pick(355, 0), y: T1.y + pick(0, 200) };
  k.add('<b>Payables</b><small>Payments to clear</small><div id="p0"></div>', { ...T1, w: tw, cls: 'team', id: 'pay' }); k.add('<b>Receivables</b><small>Receipts to trace</small><div id="p1"></div>', { ...T2, w: tw, cls: 'team', id: 'rec' }); k.rise(['#pay', '#rec'], t, { y: pick(70, 0), x: pick(0, 80), s: 0.96, stagger: 0.08 });
  k.look(['#rc', '#pay', '#rec'], { at: t - 0.02, pad: pick(10, 40), d: 0.62 }); k.say(t, { n: '4', t: 'Open items find an owner', s: pick('Each team sees its own list, without anyone writing it.', 'Each team sees its own list.') });
  t += 0.6; [[2, 'p0', 'Sunrise Logistics', '118,000'], [3, 'p1', 'Sender unknown', '7,500']].forEach(([i, id, n, a], j) => { const f = k.rect(`#r${i}`), to = k.rect('#' + id), e = k.add(`<span>${pick(n.split(' ')[0] === 'Sender' ? 'Unknown' : 'Sunrise', n)}</span><span>${a}</span>`, { x: f.x + 6, y: f.y - 4, w: to.w, cls: 'rowx' }), at = t + j * 0.32; tl.fromTo(e, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.12 }, at).to(e, { x: to.x - f.x - 6, duration: 0.6, ease: 'power2.inOut' }, at + 0.14).to(e, { y: to.y - f.y + 4, duration: 0.6, ease: 'expo.inOut' }, at + 0.14); });
  k.look(['#pay', '#rec'], { at: t + 0.75, pad: pick(14, 70), d: 0.55 }); t += 2.1;

  // 5 journals
  const J = [['Bank', '52,400.00', ''], ['Acme Traders', '', '52,400.00'], ['Bank charges', '59.00', ''], ['Bank', '', '59.00'], ['Sunrise Logistics', '118,000.00', ''], ['Bank', '', '118,000.00']];
  k.win('jv', { x: X(4), y: Y, w: pick(680, 820), title: 'Journals, ready for the ERP', kind: 'sheet', html: `<table class="grid"><thead><tr><th>Account</th><th class="r">Debit</th><th class="r">Credit</th></tr></thead><tbody>${J.map((r, i) => `<tr class="iso" id="j${i}"><td>${r[0]}</td><td class="r">${r[1]}</td><td class="r">${r[2]}</td></tr>`).join('')}<tr class="iso" id="jt" style="font-weight:600"><td style="font-weight:600">Total</td><td class="r" id="jd" style="font-weight:600">0.00</td><td class="r" id="jc" style="font-weight:600">0.00</td></tr></tbody></table>` });
  k.look('#jv', { at: t - 0.02, pad: pick(12, 40), d: 0.65 }); k.say(t, { n: '5', t: pick('Journals write themselves', 'The journals write themselves'), s: pick('Picked out, sorted and formatted for the ERP in the same refresh.', 'Picked out, sorted and formatted in one refresh.') });
  t += 0.5; k.rows('#jv tbody tr', t, { stagger: 0.08, y: 18, d: 0.3 }); const m2 = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); k.count('#jd', 0, 170459, { at: t + 0.45, d: 0.7, f: m2 }); k.count('#jc', 0, 170459, { at: t + 0.45, d: 0.7, f: m2 });
  k.look(['#j4', '#jt'], { at: t + 0.85, pad: pick(14, 70), d: 0.5 }); k.pen('#jd', t + 1.35, { cls: 'green' }); k.pen('#jc', t + 1.42, { cls: 'green' }); t += 2.35;

  /* ---------- the result ---------- */
  k.hush(t - 0.1); k.down(t - 0.05);
  k.card(t + 0.3, t + 3.9, pick('6 to 8 hours|became 30|minutes.', '6 to 8 hours became 30 minutes.'), { cls: pick('', 's'), chapter: 'The result' });
  k.bars(t + 0.75, t + 3.95, [['By hand, 6 to 8 hours', 1, 'range'], ['Now, under 30 minutes', 1 / 16, 'now']], pick({ x: 48, y: 420, w: 768 }, { x: 64, y: 212, w: 1472 }));
  tl.fromTo(k.sun, { y: pick(860, 760) }, { y: pick(612, 372), duration: 1.6, ease: 'expo.out' }, t + 0.9).to(k.sun, { y: pick(860, 760), duration: 0.7, ease: 'power3.in' }, t + 3.6);
  k.card(t + 4.05, null, first, { cls: pick('', 's') }); k.end(t + 5.05);
};
