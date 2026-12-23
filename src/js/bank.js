import { $, $$, esc, money, copy } from './util.js';
import { runStatements } from './bank-engine.js';

/* The engine from the repository, on three sample statements that can be edited */
const FILES = JSON.parse($('#bank-files') ? $('#bank-files').textContent : '[]');
const day = (d) => +d.slice(8) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+d.slice(5, 7) - 1];

export const bankDemo = (box) => {
  const banks = FILES.map((f) => f.bank), area = $('textarea', box), out = $('tbody', box), sum = $('.sum', box), tabs = $('.btabs', box);
  let text, at = 0, last = null; const cut = $('[data-cut]', box);
  tabs.innerHTML = FILES.map((f, i) => `<button type="button" role="tab" data-b="${i}"><i></i>${esc(f.bank.name.replace(' Bank', ''))}</button>`).join('');
  tabs.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); show((at + d + FILES.length) % FILES.length); tabs.children[at].focus(); });
  const table = (rows) => rows.map((r) => `<tr><td class="b">${esc(r.bank.replace(' Bank', ''))}<small class="d2">${day(r.date)}</small></td><td class="dt">${day(r.date)}</td><td><span>${esc(r.text)}</span>${r.ref ? `<small>${esc(r.ref)}</small>` : ''}</td><td class="n${r.cents < 0 ? '' : ' in'}">${money(r.cents / 100)}</td><td>${esc(r.currency)}</td></tr>`).join('');
  const read = () => {
    last = runStatements(FILES.map((f, i) => ({ name: f.name, text: text[i] })), banks, [], Object.fromEntries(FILES.map((f) => [f.bank.name, f.before])));
    out.innerHTML = table(last.fresh.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))) || '<tr><td colspan="5" class="mute">No bank adds up, so the list stays empty.</td></tr>';
    [...tabs.children].forEach((b, i) => { b.setAttribute('aria-selected', i === at); b.tabIndex = i === at ? 0 : -1; b.firstChild.className = last.report[i].ok ? 'ok' : 'no'; });
    cut.disabled = text[at].trimEnd().split('\n').length <= 4;
    const r = last.report[at], p = r.problems.map((x) => ` Line ${x.line}, ${x.why}: ${x.text}`).join(''), nice = r.text.replace(/\d{4,}\.\d\d\b/g, (m) => money(+m));
    sum.className = 'sum ' + (r.ok ? 'good' : 'bad'); sum.textContent = (r.ok ? r.added + (r.added === 1 ? ' line. ' : ' lines. ') : 'This bank waits. ') + nice + p;
    $('.tot', box).textContent = last.fresh.length + ' lines from ' + last.report.filter((x) => x.ok).length + ' of 3 banks';
  };
  const show = (i) => { at = i; area.value = text[i]; read(); };
  const reset = () => { text = FILES.map((f) => f.text); show(at); };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b) show(+b.dataset.b); });
  area.addEventListener('input', () => { text[at] = area.value; read(); });
  cut.addEventListener('click', () => { const l = text[at].trimEnd().split('\n'), i = l.length - (FILES[at].bank.closing ? 2 : 2); if (l.length > 4) { l.splice(i, 1); text[at] = l.join('\n') + '\n'; show(at); } });
  $('[data-reset]', box).addEventListener('click', reset);
  $('[data-csv]', box).addEventListener('click', () => copy(['Bank,Date,Reference,Text,Amount,Currency', ...last.fresh.map((r) => [r.bank, r.date, r.ref, r.text, (r.cents / 100).toFixed(2), r.currency].map((v) => (/[",\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v)).join(','))].join('\n'), 'Copied ' + last.fresh.length + ' lines as CSV'));
  reset();
};
