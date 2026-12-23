// SAP journal poster. Every name and number is invented; the SAP screen is a stand-in with the fields of F-02.
export default (k) => {
  const { pick, tl } = k, W = pick(640, 900);
  k.scene({ sky: '#0636b7', ink: '#fbe9d2', num: '#ffb52e', src: '/src/art/outrider.webp', ratio: 3.4855, w: pick(1500, 1780), x: pick(-440, -120), bottom: pick(0, 70) });

  const f = (id, label, n, m = n) => `<div class="f" style="--n:${n};--m:${m}"><small>${label}</small><output id="${id}"></output></div>`;
  const sap = (p) => `<div class="tools"><b id="${p}hold">Hold</b><b id="${p}post">Post</b><b>Cancel</b></div>
    <div class="fg" id="${p}head">${f(p + 'date', 'Document date', 2)}${f(p + 'type', 'Type', 1)}${f(p + 'co', 'Company', 1)}${f(p + 'per', 'Period', 1)}${f(p + 'cur', 'Currency', 1)}${f(p + 'ref', 'Reference', 3, 2)}${f(p + 'txt', 'Header text', 3, 4)}</div>
    <div class="fg" id="${p}line">${f(p + 'key', 'Posting key', 1)}${f(p + 'acc', 'Account', 2)}${f(p + 'sgl', 'Sp. G/L', 1)}${f(p + 'amt', 'Amount', 2)}${f(p + 'lt', 'Line text', 6, 2)}</div>
    <div class="stat" id="${p}stat"><span id="${p}say">Enter the document header</span></div>`;

  /* ---------- by hand ---------- */
  k.win('sapA', { x: 0, y: 0, w: W, title: 'SAP, F-02: enter a journal', kind: 'sap', html: sap('a') });
  k.add('<small>Time spent today</small><b id="clock">0 min</b>', { x: pick(0, W + 40), y: pick(690, 150), w: pick(310, 330), cls: 'meter', id: 'm1' });
  k.add('<small>Journal</small><b id="docs">1 of 7</b>', { x: pick(330, W + 40), y: pick(690, 330), w: pick(310, 330), cls: 'meter', id: 'm2' });
  const all1 = ['#sapA', '#m1', '#m2'];
  k.card(null, 2.15, pick('Thirty|minutes a day,|typing journals|by hand.', 'Thirty minutes a day,|typing journals by hand.'), { chapter: 'The problem' });
  k.cut(all1, { at: 0, pad: pick(30, 34) }); tl.set('.lift', { y: 1200 }, 0); k.up(2.0);
  k.say(2.3, { n: 'Before', t: pick('typed field by field', 'Every field, typed by hand'), s: 'Key, account, amount and text, again for every line.', c: 'By hand' });
  k.hand(2.5);
  let t = 2.95;
  const put = (id, text, cps = 26, after = 0.05) => { k.click('#a' + id, { at: t, d: 0.24, dx: k.rect('#a' + id).w * 0.3 }); k.glow('#a' + id, t, t + 0.12 + text.length / cps); const e = k.type('#a' + id, text, { at: t + 0.09, cps }); t = Math.max(e + after, t + 0.26) + 0.2; };
  const near = (q, at) => k.look(q, { at, pad: pick(20, 80), d: 0.46, max: pick(2.5, 2.1) });
  near(pick(['#adate', '#atype'], '#ahead'), 2.72); put('date', '02.12.2026', 30); put('type', 'SA', 30);
  if (k.TALL) near(['#aco', '#acur', '#aref'], t - 0.32); put('co', 'NL10', 30); put('ref', 'CARD 02/12/26', 34);
  near(pick(['#akey', '#aacc'], ['#aline', '#astat']), t - 0.3); put('key', '29', 30); put('acc', '4100231', 30);
  if (k.TALL) near(['#aamt', '#alt'], t - 0.32); put('amt', '1,840.50', 32); put('lt', pick('Harbour Print', 'Harbour Print and Packaging'), 40);
  tl.to({ v: 0 }, { v: 1, duration: 0.001, onUpdate() { document.getElementById('aper').textContent = '12'; document.getElementById('acur').textContent = 'EUR'; } }, 3.6);
  k.look(all1, { at: t - 0.08, pad: pick(30, 34), d: 0.5 });
  // and again, and again
  const lines = [['50', '113210', '', '1,840.50', 'Harbour Print and Packaging'], ['40', '640110', '', '18.75', 'Bank charges, week 49'], ['50', '113210', '', '18.75', 'Bank charges, week 49'], ['29', '4100387', 'A', '96.05', 'Tilia Office Plants'], ['50', '113210', '', '96.05', 'Tilia Office Plants'], ['40', '612400', '', '2,310.00', 'Courier, November'], ['50', '113210', '', '2,310.00', 'Courier, November'], ['29', '4100452', 'A', '640.20', 'Mossgrove Office'], ['50', '113210', '', '640.20', 'Mossgrove Office'], ['40', '640110', '', '6.10', 'Card fee'], ['50', '113210', '', '6.10', 'Card fee'], ['29', '4100231', 'A', '415.00', 'Harbour Print and Packaging']];
  const run = { i: -1 }, ids = ['key', 'acc', 'sgl', 'amt', 'lt'], was = ['29', '4100231', 'A', '1,840.50', pick('Harbour Print', 'Harbour Print and Packaging')], t1 = t + 0.3, d1 = 1.7, short = (v) => pick(v.replace(/,.*| and .*/, ''), v); k.hand(t - 0.05, false);
  tl.to(run, { i: lines.length - 1, duration: d1, ease: 'power1.in', onUpdate() { const r = run.i < 0 ? was : lines[Math.round(run.i)]; ids.forEach((id, c) => { document.getElementById('a' + id).textContent = c === 4 ? short(r[c]) : r[c]; }); } }, t1);
  k.count('#clock', 4, 30, { at: t1, d: d1, f: (v) => Math.round(v) + ' min', ease: 'power1.in' }); k.count('#docs', 1, 7, { at: t1, d: d1, f: (v) => Math.floor(v + 0.02) + ' of 7', ease: 'power1.in' });
  t = t1 + d1 + 0.2;
  k.look(pick(['#akey', '#aacc', '#alt', '#astat'], ['#akey', '#aacc', '#astat']), { at: t, pad: pick(14, 90), d: 0.5 });
  tl.to({}, { duration: 0.01, onUpdate() {} }, t); k.type('#akey', '40', { at: t + 0.45, cps: 20 }); k.pen('#akey', t + 0.62, { cls: 'red' });
  k.swap('#asay', 'Wrong key: the document does not balance', t + 0.68); k.pen('#astat', t + 0.7, { cls: 'red' });
  t += 1.75; k.hush(t - 0.1); k.down(t - 0.05);

  /* ---------- the sheet ---------- */
  k.card(t + 0.3, t + 2.1, pick('So now|the sheet|does the typing.', 'So now the sheet|does the typing.'), { chapter: 'The idea' }); t += 2.05;
  const X = 0, Y = 6000, rows = [['29', '4100231', 'A', '1,840.50', '', '02/12/2026', 'CARD 02/12/26'], ['50', '113210', '', '', '1,840.50', '02/12/2026', 'CARD 02/12/26'], ['40', '640110', '', '18.75', '', '12/09/2026', 'CHARGES 49'], ['50', '113210', '', '', '18.75', '12/09/2026', 'CHARGES 49']];
  const cells = rows.map((r, i) => `<tr id="x${i}" class="iso">${pick('', `<td class="rn">${i + 2}</td>`)}${r.map((c, j) => (k.TALL && j === 2) ? '' : `<td id="x${i}-${j}"${j === 3 || j === 4 ? ' class="r"' : ''}><span>${c}</span></td>`).join('')}</tr>`).join('');
  k.win('xl', { x: X, y: Y, w: pick(724, 1010), title: 'Journals.xlsm', kind: 'sheet', html: `<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #e4e8f1"><span style="font:600 20px Inter;color:#5a6a8f">Period&nbsp; <b id="per" style="color:#17223f">12</b></span><span class="key" id="go">Post to SAP</span></div><table class="grid" id="xt"><thead><tr>${pick('', '<th class="rn"></th>')}<th>Key</th><th>Account</th>${pick('', '<th>Sp. G/L</th>')}<th class="r">Debit</th><th class="r">Credit</th><th>Date</th><th>Reference</th></tr></thead><tbody>${cells}</tbody></table>` });
  k.cut('#xl', { at: t - 0.3, pad: pick(24, 150) }); k.up(t); k.rows('#xt tbody tr', t + 0.5, { stagger: 0.13, y: 16, d: 0.4 });
  k.say(t + 0.15, { n: '1', t: pick('Fill in the sheet', 'Fill in the sheet'), s: pick('One row per line. Lines with the same reference are one document.', 'Lines with the same reference are one document.') });
  k.look(['#x0-5', '#x3-6'], { at: t + 1.45, pad: pick(24, 60), d: 0.6 });
  [0, 1].forEach((i) => k.pen(`#x${i}-6`, t + 1.95 + i * 0.09)); [2, 3].forEach((i) => k.pen(`#x${i}-6`, t + 2.35 + i * 0.09, { cls: 'blue' }));
  t += 3.7;

  /* ---------- the checks ---------- */
  k.say(t, { n: '2', t: pick('It checks first', 'It checks first'), s: pick('Every pair must balance and every date must fit the period.', 'Pairs must balance, dates must fit the period.') });
  k.hand(t); k.go('#x2-3', { at: t + 0.02, d: 0 }); k.look('#xl', { at: t + 0.05, pad: pick(24, 150), d: 0.6 }); const go = k.click('#go', { at: t + 0.75, d: 0.6 });
  tl.to('#go', { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1 }, go - 0.05);
  k.look(['#x0-3', '#x3-4'], { at: t + 1.0, pad: pick(40, 150), d: 0.55 });
  const tick = (id, at) => { const e = k.add('<span class="ok"><svg viewBox="0 0 24 24"><path d="m5 13 4.500 4.500L19 8"/></svg></span>', { x: k.rect(`#x${id}-4`).x + k.rect(`#x${id}-4`).w - 16, y: k.rect(`#x${id}-4`).y - 14, cls: 'tick' }); tl.fromTo(e, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(2.4)' }, at); };
  k.pen('#x0-3', t + 1.4, { cls: 'green' }); k.pen('#x1-4', t + 1.5, { cls: 'green' }); tick(1, t + 1.62);
  k.pen('#x2-3', t + 1.85, { cls: 'green' }); k.pen('#x3-4', t + 1.95, { cls: 'green' }); tick(3, t + 2.07);
  k.look(['#x0-5', '#x3-5'], { at: t + 2.5, pad: pick(60, 170), d: 0.55, dy: pick(64, 40) });
  const r2 = k.pen('#x2-5', t + 3.0, { cls: 'red' }), r3 = k.pen('#x3-5', t + 3.06, { cls: 'red' }), d2 = k.rect('#x3-5');
  const nt = k.add('Excel read <b>9 December</b><br>as 12 September', { x: d2.x - pick(120, 40), y: d2.y + d2.h + 16, cls: 'note' }); k.rise(nt, t + 3.12, { y: 16, s: 0.95, d: 0.4 });
  const fix = t + 4.35; k.swap('#x2-5 span', '09/12/2026', fix); k.swap('#x3-5 span', '09/12/2026', fix + 0.06); tl.to([r2, r3], { backgroundColor: '#b9e7c9', duration: 0.2 }, fix + 0.1); k.leave(nt, fix + 0.75, { y: 10 });
  t += 5.45;

  /* ---------- into SAP ---------- */
  const S = { x: pick(42, 1180), y: pick(Y + 420, Y - 130) };
  k.win('sapB', { ...S, w: W, title: 'SAP, F-02: enter a journal', kind: 'sap', html: sap('b') }); k.rise('#sapB', t, { y: pick(140, 0), x: pick(0, 160), s: 1, d: 0.8 });
  k.say(t, { n: '3', t: pick('It types into SAP', 'It types into SAP'), s: pick('The header, then line by line, into SAP’s own screen.', 'The header, then every line, into SAP’s own screen.') });
  k.hand(t, false); k.look(['#xl', '#sapB'], { at: t, pad: pick(10, 34), d: 0.75 });
  let u = t + 0.9;
  const send = (from, id, text, gap = 0.17) => { k.fly(from, '#b' + id, text, u, { d: 0.27 }); k.glow('#b' + id, u + 0.2, u + 0.42); u += gap; };
  k.look(pick('#bhead', '#bhead'), { at: u - 0.2, pad: pick(14, 90), d: 0.55, dy: pick(-40, 0) });
  send('#x0-5', 'date', '02.12.2026'); send('#per', 'type', 'SA'); send('#per', 'co', 'NL10'); send('#per', 'per', '12'); send('#per', 'cur', 'EUR'); send('#x0-6', 'ref', 'CARD 02/12/26'); send('#x0-6', 'txt', 'Card settlement', 0.42);
  k.look(['#bline', '#bstat'], { at: u - 0.05, pad: pick(14, 90), d: 0.5, dy: pick(-40, 0) }); u += 0.3;
  const line = (i, v) => { const c = [0, 1, 2, i % 2 ? 4 : 3, 6]; ids.forEach((id, j) => { if (v[j]) send(`#x${i}-${k.TALL && c[j] === 2 ? 1 : c[j]}`, id, v[j], 0.13); }); u += 0.3; };
  line(0, was); const clear = u; tl.to({ v: 0 }, { v: 1, duration: 0.001, onUpdate() { ids.forEach((id) => { document.getElementById('b' + id).textContent = ''; }); } }, clear); u += 0.08;
  line(1, ['50', '113210', '', '1,840.50', was[4]]);
  k.swap('#bsay', pick('Debit and credit match, difference 0.00', 'Debit 1,840.50, credit 1,840.50, difference 0.00'), u); t = u + 0.75;

  /* ---------- the person ---------- */
  k.say(t, { n: '4', t: pick('Then it stops', 'Then it stops'), s: pick('The macro cannot post. I read it, then hold it or post it myself.', 'The macro cannot post. I read it and decide.') });
  k.look('#sapB', { at: t, pad: pick(24, 60), d: 0.65 }); k.hand(t + 0.35); k.go('#bamt', { at: t + 0.4, d: 0 }); k.go('#bref', { at: t + 0.95, d: 0.4 }); k.go('#bamt', { at: t + 1.5, d: 0.42 });
  k.pen('#bstat', t + 1.65, { cls: 'green', d: 0.5 });
  k.click('#bhold', { at: t + 2.35, d: 0.5 }); tl.to('#bhold', { backgroundColor: '#ffcf6b', duration: 0.12 }, t + 2.38);
  k.swap('#bsay', 'Document held, ready for approval', t + 2.55); k.look(pick(['#bhold', '#bcur', '#btype'], ['#bhold', '#bstat', '#bline']), { at: t + 1.75, pad: pick(20, 60), d: 0.5 }); k.look('#sapB', { at: t + 2.62, pad: pick(24, 60), d: 0.5 });
  t += 3.75; k.hush(t - 0.1); k.down(t - 0.05); k.hand(t - 0.1, false);

  /* ---------- the result ---------- */
  k.card(t + 0.3, t + 3.7, pick('30 minutes|became 2.', '30 minutes became 2.'), { chapter: 'The result' });
  k.bars(t + 0.75, t + 3.75, [['By hand, 30 minutes a day', 1], ['Now, 2 minutes', 1 / 15, 'now']], pick({ x: 48, y: 330, w: 768 }, { x: 64, y: 230, w: 1472 }));
  k.card(t + 3.85, null, pick('Thirty|minutes a day,|typing journals|by hand.', 'Thirty minutes a day,|typing journals by hand.'));
  k.end(t + 4.85);
};
