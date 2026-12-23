import { $, $$, esc, money, reduce } from './util.js';

/*
 * The SAP macro, told on one screen: a sheet on the left, the entry screen on the right. The checks are the ones of
 * the real macro (pairs balance, one side each, the date fits the period, a swapped day and month is put right).
 */
const START = { period: 12, rows: [
  { k: '29', a: '4100231', d: 1840.5, c: 0, t: 'Harbour Print', dt: '02/12/2026', cc: '' },
  { k: '50', a: '113210', d: 0, c: 1840.5, t: 'Harbour Print', dt: '02/12/2026', cc: '' },
  { k: '29', a: '4100387', d: 96.05, c: 0, t: 'Tilia Office Plants', dt: '02/12/2026', cc: '' },
  { k: '50', a: '113210', d: 0, c: 96.05, t: 'Tilia Office Plants', dt: '02/12/2026', cc: '' }
] };
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));

export const sapDemo = (box) => {
  const body = $('tbody', box), say = $('.say', box), form = $('.form', box), runB = $('[data-run]', box), period = $('[data-period]', box), swapB = $('[data-swap]', box);
  let rows, run = 0;
  const num = (v) => { const s = String(v).trim(); return !s ? 0 : /^(\d{1,3}(,\d{3})+|\d{1,12})(\.\d{1,2})?$/.test(s) ? parseFloat(s.replace(/,/g, '')) : NaN; };      // like the macro: 1,840.50 or 1840.5, anything else is no amount
  const field = (n) => $(`[data-in="${n}"]`, form);
  const clear = () => { $$('output', form).forEach((o) => { o.textContent = ''; o.classList.remove('typing'); }); form.classList.remove('on', 'done'); $$('tr', body).forEach((r) => r.classList.remove('at', 'ok', 'no')); };
  const tell = (t, kind = '') => { say.textContent = t; say.className = 'say ' + kind; };
  const paint = () => { body.innerHTML = rows.map((r, i) => `<tr><td>${r.k}</td><td>${r.a}</td><td class="wd">${r.t}</td><td class="n">${r.d || r.k !== '50' ? `<input inputmode="decimal" aria-label="Debit, row ${i + 1}" data-i="${i}" data-f="d" value="${money(r.d)}">` : ''}</td><td class="n">${r.k === '50' ? `<input inputmode="decimal" aria-label="Credit, row ${i + 1}" data-i="${i}" data-f="c" value="${money(r.c)}">` : ''}</td><td class="dt">${r.dt.slice(0, 5)}<span class="yr">${r.dt.slice(5)}</span></td></tr>`).join(''); };
  const reset = () => { run++; rows = START.rows.map((r) => ({ ...r })); period.value = START.period; swapB.setAttribute('aria-pressed', 'false'); paint(); clear(); tell('Change an amount or the period, then run it.'); runB.disabled = false; };

  // the date the macro would use, or what is wrong with it
  const dated = (text) => {
    const [d, m, y] = text.split('/').map(Number), p = +period.value;
    if (m === p) return { date: text.replace(/\//g, '.') };
    if (d === p && m <= 31) return { date: `${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}.${y}`, fixed: true };
    return { bad: m };
  };
  const type = async (n, v, me) => { const o = field(n); o.textContent = ''; o.classList.add('typing'); for (const c of v) { if (me !== run) return; o.textContent += c; await wait(v.length > 12 ? 9 : 17); } o.classList.remove('typing'); await wait(35); };

  const play = async () => {
    const me = ++run, tr = $$('tr', body);
    clear(); runB.disabled = true;
    const stop = (i, t) => { tr[i].classList.add('no'); tr[i + 1].classList.add('no'); tell(t + ' Nothing was sent to SAP.', 'bad'); runB.disabled = false; };
    let use = null;
    for (let i = 0; i < rows.length; i += 2) {
      const a = rows[i], b = rows[i + 1], d = dated(a.dt);
      tell('Checking rows ' + (i + 1) + ' and ' + (i + 2)); tr[i].classList.add('at'); tr[i + 1].classList.add('at'); await wait(420); if (me !== run) return;
      tr[i].classList.remove('at'); tr[i + 1].classList.remove('at');
      const odd = isNaN(a.d) ? [i, a.raw] : isNaN(b.c) ? [i + 1, b.raw] : null; if (odd) { stop(i, `Row ${odd[0] + 1}: “${odd[1]}” is not an amount.`); return; }
      if (!a.d || Math.round(a.d * 100) !== Math.round(b.c * 100)) { stop(i, `Rows ${i + 1} and ${i + 2} do not balance: ${money(a.d)} against ${money(b.c)}.`); return; }
      if (d.bad) { stop(i, `Row ${i + 1} is in period ${d.bad}, and the sheet says ${period.value}.`); return; }
      use = d; tr[i].classList.add('ok'); tr[i + 1].classList.add('ok');
    }
    form.classList.add('on');
    tell(use.fixed ? 'A date had its day and month the wrong way round. The one that fits the period is used.' : 'Every check passed. Opening F-02.', 'good'); await wait(use.fixed ? 1500 : 500); if (me !== run) return;
    if (innerWidth < 1024) form.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    for (const [n, v] of [['date', use.date], ['post', use.date], ['type', 'SA'], ['company', 'NL10'], ['per', String(period.value)], ['cur', 'EUR'], ['ref', 'CARD ' + use.date.slice(0, 6) + use.date.slice(8)]]) { await type(n, v, me); if (me !== run) return; }
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]; tr[i].classList.add('at'); tell(`Typing line ${i + 1} of ${rows.length}`);
      ['key', 'acc', 'sgl', 'amt', 'txt'].forEach((n) => { field(n).textContent = ''; });
      for (const [n, v] of [['key', r.k], ['acc', r.a], ['sgl', r.k === '29' ? 'A' : ''], ['amt', money(r.d || r.c)], ['txt', r.t]]) { await type(n, v, me); if (me !== run) return; }
      await wait(170); tr[i].classList.remove('at');
    }
    form.classList.add('done'); tell('All lines are on the SAP screen. Nothing is held or posted: that is for a person.', 'good'); runB.disabled = false; $('span', runB).textContent = 'Run it again';
  };

  body.addEventListener('change', (e) => { const t = e.target; if (!t.dataset.i) return; run++; const v = num(t.value); Object.assign(rows[+t.dataset.i], { [t.dataset.f]: v, raw: t.value.trim().slice(0, 24) }); if (!isNaN(v)) t.value = money(v); clear(); runB.disabled = false; tell('Changed. Run it and see what the macro says.'); });
  period.addEventListener('change', () => { run++; clear(); runB.disabled = false; tell('Changed. Run it and see what the macro says.'); });
  swapB.addEventListener('click', () => { const on = swapB.getAttribute('aria-pressed') !== 'true'; run++; swapB.setAttribute('aria-pressed', on); rows.forEach((r) => { r.dt = on ? '12/02/2026' : '02/12/2026'; }); paint(); clear(); runB.disabled = false; tell(on ? 'Excel now reads 2 December as 12 February. Run it.' : 'The dates are right again.'); });
  runB.addEventListener('click', play);
  $('[data-reset]', box).addEventListener('click', () => { reset(); $('span', runB).textContent = 'Run the macro'; });
  reset();
  return { play, esc };
};
