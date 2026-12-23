// SAP journal poster. Every name and number is invented; the SAP screen is a stand-in with the fields of F-02.
export default (k) => {
  const b = k.tempo(29), { tl } = k, f = (id, label, n) => `<div class="f" style="--n:${n}"><small>${label}</small><output id="${id}"></output></div>`;
  const sap = (p) => `<div class="tools"><b id="${p}hold">Hold</b><b id="${p}post">Post</b><b>Cancel</b></div>
    <div class="fg">${f(p + 'date', 'Document date', 2)}${f(p + 'type', 'Type', 1)}${f(p + 'co', 'Company', 1)}${f(p + 'per', 'Period', 1)}${f(p + 'cur', 'Currency', 1)}${f(p + 'key', 'Key', 1)}${f(p + 'acc', 'Account', 2)}${f(p + 'ref', 'Reference', 1.0)}${f(p + 'amt', 'Amount', 2)}${f(p + 'lt', 'Text', 6)}</div>
    <div class="stat" id="${p}stat"><span id="${p}say">Enter the document</span></div>`;
  const ids = ['key', 'acc', 'ref', 'amt', 'lt'], text = (id, v) => { k.find(id).textContent = v; }, head = { date: '02.12.2026', type: 'SA', co: 'NL10', per: '12', cur: 'EUR' };

  /* ---------- the problem ---------- */
  const T0 = 'Seven journals a day,|typed by hand.';
  k.title(0, b(4), T0, { bg: 'paper', t: 'The problem', s: 'Thirty minutes a day, typing journals into SAP field by field.' });
  k.shot('hand', 'paper'); k.win('sapA', { x: 80, w: 560, title: 'SAP, enter a journal', kind: 'sap', html: sap('a') });
  k.add('<small>Spent on typing</small><b id="clk">4 min</b>', { x: 690, y: 176, w: 240, cls: 'meter' }); k.add('<small>Journal</small><b id="docs">1 of 7</b>', { x: 690, y: 316, w: 240, cls: 'meter b2' });
  Object.entries(head).forEach(([a, v]) => text('#a' + a, v)); text('#akey', '29'); text('#aref', 'C48');
  k.cut('hand', b(4)); k.put('#asay', b(4)); k.hand(b(4) + 0.05);
  const put = (id, v, at, cps) => { k.click('#a' + id, at, { d: 0.36, dx: k.rect('#a' + id).w * 0.24, dy: 4 }); k.glow('#a' + id, at, at + 0.1 + v.length / cps); k.type('#a' + id, v, at + 0.06, { cps }); };
  put('acc', '4100231', b(5), 24); put('amt', '1,840.50', b(6), 26); put('lt', 'Harbour Print and Packaging', b(7), 44); k.hand(b(8.4), false);
  // and again, and again
  const was = ['29', '4100231', 'C48', '1,840.50', 'Harbour Print and Packaging'], lines = [was, ['50', '113210', 'C48', '1,840.50', 'Harbour Print and Packaging'], ['40', '640110', 'F49', '18.75', 'Bank charges, week 49'], ['50', '113210', 'F49', '18.75', 'Bank charges, week 49'], ['29', '4100387', 'C49', '96.05', 'Tilia Office Plants'], ['50', '113210', 'C49', '96.05', 'Tilia Office Plants'], ['40', '612400', 'K11', '2,310.00', 'Courier, November'], ['50', '113210', 'K11', '2,310.00', 'Courier, November'], ['29', '4100452', 'C50', '640.20', 'Mossgrove Office'], ['50', '113210', 'C50', '640.20', 'Mossgrove Office'], ['40', '640110', 'F50', '6.10', 'Card fee'], ['50', '113210', 'F50', '6.10', 'Card fee'], ['29', '4100231', 'C51', '415.00', 'Harbour Print and Packaging']];
  const run = { i: 0 }, t1 = b(8.5), d1 = b(4); tl.to(run, { i: lines.length - 1, duration: d1, ease: 'power1.in', onUpdate() { if (tl.time() >= t1) lines[Math.round(run.i)].forEach((v, c) => text('#a' + ids[c], v)); } }, t1); k.hear('keys', t1, { n: 64, d: d1, rush: true });
  k.count('#clk', 4, 30, t1, { d: d1, ease: 'power1.in', f: (v) => Math.round(v) + ' min', quiet: true }); k.count('#docs', 1, 7, t1, { d: d1, ease: 'power1.in', f: (v) => Math.floor(v + 0.02) + ' of 7', quiet: true });
  k.set('#akey', '40', b(13) - 0.02); k.swap('#asay', 'Wrong key: it does not balance', b(13) - 0.1); k.pen('#akey', b(13), { cls: 'red', quiet: true }); k.pen('#astat', b(13), { cls: 'red', quiet: true }); k.hear('wrong', b(13));

  /* ---------- 1 the sheet ---------- */
  k.title(b(16), b(18), 'Fill in the sheet', { n: 1, s: 'Rows with the same reference become one document.' });
  const rows = [['29', '4100231', '1,840.50', '', '02/12', 'CARD 48'], ['50', '113210', '', '1,840.50', '02/12', 'CARD 48'], ['40', '640110', '18.75', '', '12/09', 'FEES 49'], ['50', '113210', '', '18.75', '12/09', 'FEES 49']];
  k.shot('sheet'); k.win('xl', { w: 640, title: 'Journals.xlsm', kind: 'sheet', html: `<div class="sbar"><span>Period&nbsp; <b id="per">12</b></span><span class="key" id="go">Post to SAP</span></div><table class="grid" id="xt"><thead><tr><th>Key</th><th>Account</th><th class="r">Debit</th><th class="r">Credit</th><th>Date</th><th>Reference</th></tr></thead><tbody>${rows.map((r, i) => `<tr id="x${i}" class="iso">${r.map((c, j) => `<td id="x${i}-${j}"${j === 2 || j === 3 ? ' class="r"' : ''}><span>${c}</span></td>`).join('')}</tr>`).join('')}</tbody></table>` });
  k.cut('sheet', b(18)); k.rows('#xt tbody tr', b(18.5), { stagger: b(0.5) }); k.push('#xl', b(20.4), { z: 1.35 });
  [0, 1].forEach((i) => k.pen(`#x${i}-5`, b(21) + i * 0.08, { quiet: i > 0 })); [2, 3].forEach((i) => k.pen(`#x${i}-5`, b(22) + (i - 2) * 0.08, { cls: 'blue', quiet: i > 2 }));

  /* ---------- 2 the checks ---------- */
  k.title(b(24), b(26), 'It checks first', { n: 2, s: 'Every document must balance and every date must fit the period.' });
  k.cut('sheet', b(26)); k.put('#x3-1', b(26), { dy: 70 }); k.hand(b(26) + 0.05); k.click('#go', b(27.5), { d: 0.62, dy: 6 }); k.press('#go', b(27.5)); k.hand(b(28.6), false);
  const r2 = k.pen('#x2-4', b(31), { cls: 'red', quiet: true }), r3 = k.pen('#x3-4', b(31) + 0.06, { cls: 'red', quiet: true }); k.hear('wrong', b(31)); k.note('#x3-3', 'Excel read <b>9 December</b> as 12 September', b(31.5), b(34.6), { dx: -150 }).id = 'nt';
  k.cut(['#xl', '#nt'], b(28), { z: 1.4, pad: 26 }); k.pen('#x0-2', b(28.5), { cls: 'green', quiet: true }); k.pen('#x1-3', b(28.5) + 0.07, { cls: 'green', quiet: true }); k.tick('#x1-3', b(29)); k.pen('#x2-2', b(29.5), { cls: 'green', quiet: true }); k.pen('#x3-3', b(29.5) + 0.07, { cls: 'green', quiet: true }); k.tick('#x3-3', b(30));
  k.swap('#x2-4 span', '09/12', b(33.5)); k.swap('#x3-4 span', '09/12', b(33.5) + 0.05); tl.to([r2, r3], { backgroundColor: '#c4edd2', duration: 0.2 }, b(33.5) + 0.1); k.hear('right', b(33.5) + 0.05);

  /* ---------- 3 into SAP ---------- */
  k.title(b(36), b(38), 'It types into SAP', { n: 3, s: 'The header, then every line, into SAP’s own screen.' });
  const S = k.shot('sap'); k.win('sapB', { w: 600, title: 'SAP, enter a journal', kind: 'sap', html: sap('b') }); k.cut('sap', b(38));
  const x0 = k.rect('#sapB').x, y0 = (id) => k.rect('#b' + id).y, land = (id, v, n) => { const r = k.rect('#b' + id); k.fly([x0 - 320, y0(id) - 30, 10, r.h], '#b' + id, v, b(n), { d: 0.34 }); k.glow('#b' + id, b(n) - 0.05, b(n) + 0.2); };
  Object.entries(head).forEach(([id, v], i) => land(id, v, 39 + i * 0.25)); [was, lines[1]].forEach((l, n) => { ids.forEach((id, i) => land(id, l[i], 41 + n * 2.25 + i * 0.25)); });
  tl.to({ v: 0 }, { v: 1, duration: 0.001, onUpdate() { if (tl.time() > b(42.9) && tl.time() < b(43.1)) ids.forEach((id) => text('#b' + id, '')); } }, b(43)); k.push('#sapB', b(40.5), { z: 1.3 });
  k.swap('#bsay', 'Debit and credit match', b(44.6)); k.pen('#bstat', b(44.75), { cls: 'green', quiet: true }); k.hear('right', b(44.75));

  /* ---------- 4 the person ---------- */
  k.title(b(46), b(48), 'Then it stops', { n: 4, s: 'The macro cannot post. I read it, then hold or post it myself.' });
  k.cut('sap', b(48)); k.put('#blt', b(48), { dx: 150, dy: 60 }); k.hand(b(48) + 0.05); k.go('#bamt', b(49.2), { d: 0.42 }); k.go('#bacc', b(50.4), { d: 0.42 });
  k.cut('#sapB', b(51), { z: 1.4 }); k.click('#bhold', b(52), { d: 0.42, dy: 4 }); tl.to('#bhold', { backgroundColor: '#ffb52e', duration: 0.1 }, b(52)); k.swap('#bsay', 'Held, ready for approval', b(52) + 0.08); k.hear('right', b(52.5)); k.hand(b(53.4), false);

  /* ---------- the result ---------- */
  k.shot('end', 'ink'); k.say(b(54), { t: 'The result', s: 'Thirty minutes of typing became two.' }); k.cut('end', b(54));
  const e = k.add('<div><span class="w">30</span> <span class="w">minutes</span> <span class="w">became</span> <span class="w">2.</span></div>', { x: 90, y: 104, cls: 'title inv' }); e.style.fontSize = '76px';
  tl.fromTo(e.querySelectorAll('.w'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.075, ease: 'power3.out' }, b(54) + 0.04); k.hear('title', b(54) + 0.04, { n: 4 });
  k.bars(b(55), [['By hand, 30 minutes a day', 1], ['Now, 2 minutes', 1 / 15, 'now']]);
  k.loop(b(62), b(64), T0, { bg: 'paper' });
};
