// IC Invoice Desk. The app screens are the real ones, with invented companies, people and numbers.
export default async (k) => {
  const { pick, tl } = k;
  k.scene({ sky: '#01379b', ink: '#fbe9d2', num: '#ffb52e', src: '/src/art/caravan.webp', ratio: 4.3307, w: pick(1560, 2000), x: pick(-300, -190), bottom: pick(0, 60) });
  k.sunAt({ width: 230, height: 230, x: pick(346, 671), y: pick(960, 700) });
  const INV = 'RE-70281', AMT = '14,408.81';

  /* ---------- the problem ---------- */
  const led = [['RE-70272', '4,753.17'], ['RE-70275', '29,420.02'], ['RE-70278', '1,963.86'], [INV, AMT], ['RE-70284', '8,443.36']], lw = pick(400, 560), gx = pick(28, 90);
  const ledger = (p, gap) => `<table class="grid"><thead><tr><th>Invoice</th><th class="r">EUR</th></tr></thead><tbody>${led.map((r, i) => `<tr class="iso"><td id="${p}${i}">${gap && i === 3 ? '' : r[0]}</td><td class="r" id="${p}${i}n">${gap && i === 3 ? '' : r[1]}</td></tr>`).join('')}</tbody></table>`;
  k.win('ta', { x: 0, y: 0, w: lw, title: 'DE20, their books', kind: 'sheet ledger', html: ledger('a') }); k.win('tb', { x: lw + gx, y: 0, w: lw, title: 'Our books', kind: 'sheet ledger', html: ledger('b', true) });
  const first = pick('At month end,|invoices go|missing.', 'At month end,|invoices go missing.');
  k.card(null, 2.0, first, { chapter: 'The problem' }); k.cut(['#ta', '#tb'], { at: 0, pad: pick(18, 90) }); tl.set('.lift', { autoAlpha: 0 }, 0); k.up(1.85);
  k.say(2.1, { n: 'Before', t: pick('asked for one by one', 'Asked for one by one'), s: pick('They sent an invoice. We never got it.', 'They sent an invoice. We never got it.'), c: 'By hand' });
  let t = 2.75; [0, 1, 2].forEach((i) => { ['a', 'b'].forEach((p, j) => { k.pen(`#${p}${i}`, t + i * 0.13 + j * 0.05, { cls: 'blue', d: 0.2 }); k.pen(`#${p}${i}n`, t + i * 0.13 + j * 0.05, { cls: 'blue', d: 0.2 }); }); });
  k.pen('#a3', t + 0.42); k.pen('#a3n', t + 0.42); const g = k.rect(['#b3', '#b3n']), gap = k.add('Missing', { x: g.x + 7, y: g.y + 5, w: g.w - 14, h: g.h - 11, cls: 'gapx' }); tl.fromTo(gap, { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, t + 0.6);
  k.look(['#a3', '#b3n'], { at: t + 0.55, pad: pick(6, 40), d: 0.5, max: pick(1.6, 2) }); t += 1.95;
  // someone asks, waits, asks again
  const MY = 5000, cw = 330, ch = 92, C = pick(4, 6), R = pick(8, 5), nums = [], th = (d, s, i, mini) => `<small><span>To ${['NL10', 'DE20', 'UK30', 'Northwind'][i % 4]}</span><span>${d}</span></small><b>${s}</b>`;
  for (let i = 0; i < C * R; i++) nums.push(['60418', 'RE-70', '83001', 'NW-55'][i % 4] + String(200 + ((i * 37) % 97) * 3).slice(0, 3));
  const at0 = { x: pick(1, 2), y: pick(3, 2) }, wall = []; for (let i = 0; i < C * R; i++) { const cx = i % C, cy = Math.floor(i / C); if ((cx === at0.x || cx === at0.x + 1) && cy >= at0.y && cy <= at0.y + (k.TALL ? 1 : 0)) continue; if (wall.length < 28) wall.push(k.add(th(['9 Dec', '10 Dec', '14 Dec', '16 Dec'][i % 4], (i % 3 ? 'Reminder: ' : 'Missing ') + nums[i], i, 1), { x: cx * (cw + 18), y: MY + cy * (ch + 18), w: cw, h: ch, cls: 'thread mini' })); }
  const mx = at0.x * (cw + 18) - pick(0, 0), my = MY + at0.y * (ch + 18), mw = cw * 2 + 18;
  [['14 Dec', 'Missing invoice ' + INV], ['17 Dec', 'Reminder: missing invoice ' + INV], ['21 Dec', 'Second reminder: ' + INV]].forEach(([d, s], i) => { const e = k.add(th(d, s, 1), { x: mx + i * pick(8, 10), y: my - pick(16, 46) + i * pick(66, 62), w: mw - 20, h: 100, cls: 'thread m' + i }); e.style.zIndex = 5 + i; k.rise(e, t - 0.12 + i * 0.3, { y: 50, s: 0.9, d: 0.45 }); });
  t -= 0.2; k.cut([mx, my - 20, mw, 250], { at: t, pad: pick(20, 60) }); tl.fromTo('.world', { opacity: 1 }, { opacity: 1, duration: 0.01 }, t);
  k.look([0, MY, C * (cw + 18) - 18, R * (ch + 18) - 18], { at: t + 1.5, pad: pick(14, 30), d: 0.75 }); tl.fromTo(wall, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.35, stagger: { each: 0.018, from: 'center' }, ease: 'back.out(1.5)' }, t + 1.6);
  k.say(t + 1.6, { n: 'Before', t: pick('one of 29, every month', 'One of 29, in the last week of the month'), s: pick('In the last week of the month, all at once.', ''), c: '29 at a time' });
  t += 3.55; k.hush(t - 0.1); k.down(t - 0.05);

  k.card(t + 0.3, t + 2.0, pick('So I built|a desk that|chases them.', 'So I built a desk|that chases them for me.'), { chapter: 'The idea' }); t += 1.95;

  /* ---------- 1 the list ---------- */
  const Y = 10000, sap = [['NL10', '60418256', '8,081.52', '23.11.2026'], ['DE20', 'RE-70260', '8,134.45', '25.11.2026'], ['UK30', '83001621', '34,098.49', '23.11.2026'], ['Northwind', 'NW-55217', '2,124.80', '22.11.2026'], ['NL10', '60418277', '15,103.07', '01.12.2026'], ['DE20', 'RE-70272', '4,753.17', '29.11.2026'], ['UK30', '83001654', '6,781.49', '02.12.2026'], ['NL10', '60418298', '47,398.76', '01.12.2026'], ['DE20', 'RE-70278', '1,963.86', '05.12.2026'], ['UK30', '83001665', '2,754.83', '01.12.2026'], ['NL10', '60418305', '6,805.91', '11.12.2026'], ['DE20', INV, AMT, '13.12.2026']];
  k.win('sp', { x: 0, y: Y, w: pick(660, 860), title: 'SAP_Today', kind: 'sheet', html: `<table class="grid"><thead><tr><th>Company</th><th>Invoice</th><th class="r">Amount</th><th>Date</th></tr></thead><tbody>${sap.map((r, i) => `<tr class="iso" id="s${i}">${r.map((c, j) => `<td${j === 2 ? ' class="r"' : ''} id="s${i}-${j}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` });
  k.cut('#sp', { at: t - 0.3, pad: pick(16, 26) }); k.up(t); k.say(t + 0.1, { n: '1', t: 'Paste the SAP list', s: pick('Once a day, as it comes. The only step left to do by hand.', 'Once a day. The only step left to do by hand.') });
  k.hand(t + 0.5); k.go('#s3-2', { at: t + 0.52, d: 0 }); const p1 = k.click('#s0-0', { at: t + 0.95, d: 0.4 }); k.hand(p1 + 0.35, false); k.rows('#sp tbody tr', p1 + 0.08, { stagger: 0.028, y: 8, d: 0.2 });
  k.look(['#s8', '#s11'], { at: p1 + 0.75, pad: pick(8, 40), d: 0.5, max: 1.7 }); [0, 1, 2, 3].forEach((j) => k.pen(`#s11-${j}`, p1 + 1.2 + j * 0.05)); t = p1 + 2.35;

  /* ---------- 2 the desk ---------- */
  const X = 2200, app = await k.page('app', 'screens/desk-invoices.html', { x: X, y: Y, w: 1360, h: 852, title: 'IC Invoice Desk' }), A = (s) => 'app::' + s, d = k.find('#app').contentDocument;
  d.querySelector('.dmid').style.isolation = 'isolate'; const list = d.querySelector('tr.trow.pk').closest('.scr'); list.scrollTop = d.querySelector('tr.trow.pk').offsetTop - 260;
  const st = [...d.querySelectorAll('.panel.dp .st2')]; st.forEach((e, i) => { e.className = 'st2 fut'; e.querySelector('span').textContent = ''; e.id = 'g' + i; }); const chip = d.querySelector('.panel.dp .dh .sp'), rowChip = d.querySelector('tr.trow.pk .sp'), facts = d.querySelectorAll('.panel.dp .facts b'), state = d.querySelectorAll('.panel.dp .state b, .panel.dp .state span'); chip.id = 'chip'; rowChip.id = 'rchip'; facts[0].id = 'tick'; state[0].id = 'st0'; state[1].id = 'st1';
  const attr = (e, cls, at) => tl.set(e, { attr: { class: cls } }, at), put = (e, text, at) => { const was = e.textContent, o = { v: 0 }; tl.to(o, { v: 1, duration: 0.001, onUpdate() { e.textContent = text; } }, at); return was; };
  // one more step of this invoice is done
  const done = (i, date, at) => { attr(st[i], 'st2 done', at); put(st[i].querySelector('span'), date, at); if (st[i + 1]) attr(st[i + 1], 'st2 cur next', at + 0.12); const b = st[i].querySelector('b'); b.style.position = 'relative'; const pen = d.createElement('i'); pen.className = 'pen'; pen.style.inset = '-2px -7px -3px'; b.prepend(pen); tl.fromTo(pen, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out' }, at).to(pen, { opacity: 0, duration: 0.4 }, at + 0.95); };
  const say = (a, b, at) => { put(state[0], a, at); put(state[1], b, at); }, to = (name, text, at) => { attr(chip, 'sp ' + name, at); attr(rowChip, 'sp ' + name, at); put(chip, text, at); put(rowChip, text, at); };
  say('New today', 'OTC is asked for the PDF', 0); put(d.querySelector('tr.trow.pk .days b'), '0d', 0);
  const panel = A('.panel.dp'), steps = [A('#g0'), A('#g6')], back = (at, o = {}) => k.look(steps, { at, pad: pick(28, 44), d: 0.5, max: pick(2.5, 2.6), dx: pick(-4, 0), dy: pick(6, 0), ...o });
  k.look('#appW', { at: t - 0.02, pad: pick(10, 14), d: 0.72 }); k.say(t, { n: '2', t: 'It spots the new one', s: pick('28 are known already. One is new, so it gets a file of its own.', '28 are known. One is new and gets its own file.') });
  const row = d.querySelector('tr.trow.pk'), cells = [...row.children]; cells.forEach((c) => { c.style.transformOrigin = '0 50%'; }); tl.fromTo(cells, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.03 }, t + 0.7).fromTo(cells, { backgroundColor: '#ffcf6b' }, { backgroundColor: '#dde6ee', duration: 0.6 }, t + 1.75); tl.fromTo(d.querySelector('.panel.dp'), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, t + 1.0);
  const at2 = k.rect(A('tr.trow.pk')); k.look([at2.x, at2.y - 60, pick(390, 720), 170], { at: t + 0.62, pad: pick(8, 30), d: 0.5, max: 2.2 }); back(t + 1.95); done(0, '22 Dec', t + 2.35); t += 3.35;

  /* ---------- 3 the request ---------- */
  const EX = X + 1360 + 80, EY = Y + 120, ew = pick(620, 700);
  k.win('ask', { x: EX, y: EY, w: ew, title: 'New email', kind: 'mail', html: `<div class="mailx"><div class="row"><span>To</span><b id="e0"></b></div><div class="row"><span>Subject</span><b id="e1"></b></div><div class="body" id="e2"></div><div style="padding-top:18px"><span class="key" id="send">Send</span></div></div>` });
  const body = `Hello,\n\nthis invoice is open in SAP but we have no copy:\n${INV}, EUR ${AMT}\n\nPlease reply with the PDF. Thank you.`; k.find('#e2').textContent = body; const eh = k.rect('#ask').h; k.find('#ask').style.height = eh + 'px'; k.find('#e2').style.height = k.find('#e2').offsetHeight + 'px';
  k.rise('#ask', t - 0.05, { y: 0, x: 120, s: 0.97, d: 0.6 }); k.look('#ask', { at: t - 0.02, pad: pick(14, 60), d: 0.6 }); k.say(t, { n: '3', t: 'It asks for the PDF', s: pick('One polite email per company, and never the same question twice.', 'One polite email, and never the same question twice.') });
  let u = k.type('#e0', 'rechnung@de20.example', { at: t + 0.42, cps: 90 }); u = k.type('#e1', '[ICDESK-DE20] Missing invoice', { at: u + 0.05, cps: 100 }); u = k.type('#e2', body, { at: u + 0.05, cps: 170 });
  tl.to('#send', { backgroundColor: '#16804a', scale: 0.95, duration: 0.08, yoyo: true, repeat: 1 }, u + 0.22); tl.to('#ask', { x: 260, y: -420, scale: 0.35, rotation: 7, autoAlpha: 0, duration: 0.55, ease: 'power3.in' }, u + 0.42);
  back(u + 0.62); done(1, '22 Dec', u + 1.05); say('With OTC for 1 day', 'OTC sends the PDF', u + 1.05); t = u + 2.0;

  /* ---------- 4 the answer ---------- */
  k.win('rep', { x: EX, y: EY, w: ew, title: 'Re: [ICDESK-DE20] Missing invoice', kind: 'mail', html: `<div class="mailx"><div class="row"><span>From</span><b>rechnung@de20.example</b></div><div class="body">Hello, attached.</div><div style="padding-top:16px"><span class="att" id="att"><i></i>${INV}.pdf</span></div></div>` });
  const px = EX + pick(130, 190), py = EY + 300, pd = k.add(`<h4>Invoice</h4><span class="no1" id="pn">${INV}</span><p><span>From</span><b>DE20</b></p><p><span>Date</span><b>13 Dec 2026</b></p><hr><hr style="width:82%"><hr style="width:90%"><p style="font-size:22px"><span>Total</span><b>EUR ${AMT}</b></p>`, { x: px, y: py, w: 360, cls: 'pdf', id: 'pdf' });
  const fo = k.add(`<b>2026-12</b><small>DE20, <span id="fc">14</span> files</small>`, { x: EX + pick(330, 420), y: EY + 760, w: 270, cls: 'dirx', id: 'dir' });
  k.rise('#rep', t, { y: 0, x: 140, s: 0.97, d: 0.55 }); k.look('#rep', { at: t - 0.02, pad: pick(14, 60), d: 0.6 }); k.say(t, { n: '4', t: 'It files the answer', s: pick('The PDF is matched by its number and saved in the folder of the month.', 'The PDF is matched by number and filed by month.') });
  k.pen('#att', t + 0.6); const a4 = k.rect('#att'); tl.fromTo('#pdf', { autoAlpha: 0, scale: 0.12, x: a4.x - px - 150, y: a4.y - py - 190 }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.6, ease: 'expo.out' }, t + 0.95); k.look('#pdf', { at: t + 0.98, pad: pick(26, 60), d: 0.5, max: pick(1.9, 1.9) });
  k.pen('#pn', t + 1.5); back(t + 1.95, { d: 0.45 }); const h2 = d.querySelector('.panel.dp .dh h2'); h2.style.position = 'relative'; h2.style.zIndex = 0; k.look([A('.panel.dp .dh'), A('.panel.dp .state')], { at: t + 1.85, pad: pick(18, 60), d: 0.45, max: 2.6 }); k.pen(A('.panel.dp .dh h2'), t + 2.2);
  k.rise('#dir', t + 2.2, { y: 60, s: 0.95, d: 0.4 }); k.look(['#pdf', '#dir'], { at: t + 2.75, pad: pick(20, 50), d: 0.45 }); const df = k.rect('#dir'); tl.to('#pdf', { x: df.x - px - 60, y: df.y - py - 130, scale: 0.16, duration: 0.5, ease: 'power3.in' }, t + 3.1).to('#pdf', { autoAlpha: 0, duration: 0.05 }, t + 3.56); k.swap('#fc', '15', t + 3.6, { d: 0.12 }); tl.to('#dir', { scale: 1.06, duration: 0.09, yoyo: true, repeat: 1 }, t + 3.58);
  back(t + 3.95); done(2, '23 Dec', t + 4.35); k.leave('#rep', t + 3.9, { d: 0.2 }); k.leave('#dir', t + 4.2, { d: 0.2 }); t += 5.25;

  /* ---------- 5 on to accounts payable ---------- */
  k.win('fwd', { x: EX, y: EY, w: ew, title: 'New email', kind: 'mail', html: `<div class="mailx"><div class="row"><span>To</span><b>invoices@ap-desk.example</b></div><div class="row"><span>Subject</span><b>${INV}, DE20, ICD-00051</b></div><div style="padding-top:18px"><span class="att"><i></i>${INV}.pdf</span></div></div>` });
  const tk = k.add(`<h4><small>Accounts payable, ticket</small>TKT0042011</h4><ul><li id="k0"><span>Opened</span><span>23 Dec, 08:14</span></li><li id="k1"><span>On hold, goods receipt missing</span><span>${pick('', '23 Dec')}</span></li><li id="k2"><span>Booked, document 5100012433</span><span>${pick('', '24 Dec')}</span></li></ul>`, { x: EX + pick(20, 40), y: EY + 330, w: pick(580, 620), cls: 'tkt', id: 'tkt' });
  tl.set(['#k1', '#k2'], { autoAlpha: 0 }, 0); k.rise('#fwd', t, { y: 0, x: 140, s: 0.97, d: 0.55 }); k.look('#fwd', { at: t - 0.02, pad: pick(14, 60), d: 0.6 }); k.say(t, { n: '5', t: 'It sends it on', s: pick('One email per invoice, because each email becomes one ticket.', 'One email per invoice, so one ticket per invoice.') });
  tl.fromTo('#tkt', { autoAlpha: 0, y: -120, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.5)' }, t + 1.0); k.look(['#fwd', '#tkt'], { at: t + 0.85, pad: pick(12, 30), d: 0.5 }); k.pen('#k0', t + 1.4, { cls: 'blue' });
  back(t + 2.0); done(3, '23 Dec', t + 2.35); done(4, '23 Dec', t + 2.6); to('ptp', 'With PTP', t + 2.4); put(facts[0], 'TKT0042011', t + 2.6); say('With PTP since today', 'PTP books it', t + 2.4); k.leave('#fwd', t + 2.3, { d: 0.2 }); t += 3.5;

  /* ---------- 6 until SAP agrees ---------- */
  k.look('#tkt', { at: t - 0.02, pad: pick(16, 70), d: 0.55 }); k.say(t, { n: '6', t: 'It follows the ticket', s: pick('On hold, booked or rejected: it reads every ticket email.', 'On hold, booked or rejected, it reads every update.') });
  k.rise('#k1', t + 0.55, { y: 10, s: 1, d: 0.3 }); k.pen('#k1', t + 0.65); k.rise('#k2', t + 1.35, { y: 10, s: 1, d: 0.3 }); k.pen('#k2', t + 1.45, { cls: 'green' });
  back(t + 2.05); done(5, '24 Dec', t + 2.4); done(6, '24 Dec', t + 2.85); to('booked', 'Booked', t + 2.4); to('cleared', 'Cleared', t + 2.85); say('Closed', 'Booked, and gone from the SAP list', t + 2.85); t += 3.85;
  k.look(panel, { at: t - 0.1, pad: pick(12, 24), d: 0.5 }); t += 1.0;

  /* ---------- after ---------- */
  const X2 = X + 6000; await k.page('ov', 'screens/desk-overview.html', { x: X2, y: Y, w: 1360, h: 852, title: 'IC Invoice Desk' });
  const o = k.find('#ov').contentDocument, big = [...o.querySelectorAll('.stages .stg b')], bar = [...o.querySelectorAll('.pbar i')], focus = o.querySelector('.panel.focus'), where = o.querySelector('.panel.where'); focus.id = 'fo'; where.id = 'wh'; const start = [27, 1, 0, 0, 0, 1], fin = [19, 0, 7, 2, 1, 40], flex = [27, 0, 0, 0, 1], ff = [19, 7, 2, 1, 40];
  k.look('#ovW', { at: t - 0.02, pad: pick(10, 14), d: 0.75 }); k.say(t, { n: 'After', t: pick('the month at a glance', 'The whole month at a glance'), s: pick('Where every invoice is, without asking anyone.', 'Where every invoice is, without asking.'), c: 'Every invoice at a glance' });
  const run = { v: 0 }; tl.to(run, { v: 1, duration: 1.3, ease: 'power2.inOut', onUpdate() { big.forEach((e, i) => { e.textContent = Math.round(start[i] + (fin[i] - start[i]) * run.v); }); bar.forEach((e, i) => { e.style.flexGrow = flex[i] + (ff[i] - flex[i]) * run.v; }); } }, t + 0.75); big.forEach((e, i) => { e.textContent = start[i]; }); bar.forEach((e, i) => { e.style.flexGrow = flex[i]; });
  k.look('ov::#wh', { at: t + 0.62, pad: pick(12, 40), d: 0.55 }); t += 2.7;
  k.look('ov::#fo', { at: t - 0.02, pad: pick(30, 80), d: 0.55 }); k.say(t, { n: 'After', t: pick('it asks when unsure', 'And it asks when it is not sure'), s: pick('What a script should not guess waits for me.', 'What a script should not guess waits for me.'), c: 'What is left for me' }); const bn = o.querySelector('#fo .big'); Object.assign(bn.style, { position: 'relative', zIndex: 0, width: 'max-content', paddingRight: '10px' }); k.pen('ov::#fo .big', t + 0.6); t += 2.3;
  k.hush(t - 0.1); k.down(t - 0.05);
  k.card(t + 0.3, t + 3.0, pick('One paste|a day. The rest|runs itself.', 'One paste a day.|The rest runs itself.'), { chapter: 'The result' });
  tl.to(k.sun, { y: pick(652, 446), duration: 1.5, ease: 'expo.out' }, t + 0.55).to(k.sun, { y: pick(960, 700), duration: 0.6, ease: 'power3.in' }, t + 2.7);
  k.card(t + 3.15, null, first); k.end(t + 4.15);
};
