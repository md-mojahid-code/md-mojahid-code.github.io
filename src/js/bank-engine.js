/* The reading part of github.com/md-mojahid-code/bank-statement-standardiser, copied by the build */
/*
 * Bank statement standardiser: the part that reads.
 *
 * Takes the text of statement files from different banks and gives back one list with the same columns for all of them.
 * There is no Google service in this file, so it runs the same in Apps Script, in a browser and in the tests.
 *
 * What it knows about a bank is one row of settings:
 *   { name: 'Tilia Bank', file: 'tilia', separator: ';', dates: 'dmy', decimal: ',', currency: 'EUR',
 *     columns: { date: 'Date', text: 'Details', debit: 'Out', credit: 'In', balance: 'Balance' } }
 * A column is named by its heading, or by its place (1, 2, 3) when the file has no headings.
 */

// Money is counted in cents, so adding up a thousand lines never drifts
function toCents(text, decimal) {
  let s = String(text === undefined || text === null ? '' : text).trim();
  if (!s) return NaN;
  const side = (s.match(/\b(CR|DR)\b/i) || [])[1];
  const minus = /^\(.*\)$/.test(s) || /-\s*(CR|DR)?$/i.test(s) || /^-/.test(s);
  s = s.replace(/\b(CR|DR)\b/i, '').replace(/[()\s\u00a0'+-]/g, '');
  s = decimal === ',' ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
  const cents = Math.round(Number(s) * 100);
  return (side && side.toUpperCase() === 'DR') || minus ? -cents : cents;
}

// order: 'dmy', 'mdy' or 'ymd', the way this bank writes a date. Gives yyyy-mm-dd, or nothing if it is not a real day
function toDate(text, order) {
  const p = String(text || '').trim().match(/^(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4})$/);
  if (!p) return '';
  const at = { y: order.indexOf('y'), m: order.indexOf('m'), d: order.indexOf('d') };
  const n = [Number(p[1]), Number(p[2]), Number(p[3])];
  let y = n[at.y]; const m = n[at.m], d = n[at.d];
  if (y < 100) y += 2000;
  const day = new Date(Date.UTC(y, m - 1, d));
  if (day.getUTCFullYear() !== y || day.getUTCMonth() !== m - 1 || day.getUTCDate() !== d) return '';
  return day.toISOString().slice(0, 10);
}

// One line into cells. 'spaces' means two or more spaces in a row; anything else is a character, with "quoted, cells" kept whole
function toCells(line, separator) {
  if (separator === 'spaces') return line.trim().split(/\s{2,}|\t/);
  const cells = []; let cell = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) { if (c === '"' && line[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === separator) { cells.push(cell.trim()); cell = ''; }
    else cell += c;
  }
  cells.push(cell.trim());
  return cells;
}

/*
 * Reads one statement. Lines above the headings and totals below the list are left alone.
 * A line that starts with a date but cannot be read is never dropped: it comes back under problems.
 */
function readStatement(text, bank) {
  const lines = String(text).replace(/^\uFEFF/, '').split(/\r\n|\r|\n/), cols = bank.columns, rows = [], problems = [];
  const named = Object.keys(cols).filter((k) => typeof cols[k] === 'string');
  let where = named.length ? null : cols, closing = NaN;

  lines.forEach((line, i) => {
    if (!line.trim()) return;
    const cells = toCells(line, bank.separator);
    if (!where) {
      const heads = cells.map((c) => c.toLowerCase());
      if (named.every((k) => heads.indexOf(cols[k].toLowerCase()) !== -1)) {
        where = {}; Object.keys(cols).forEach((k) => { where[k] = typeof cols[k] === 'string' ? heads.indexOf(cols[k].toLowerCase()) + 1 : cols[k]; });
      }
      return;
    }
    const get = (k) => (where[k] ? cells[where[k] - 1] || '' : '');
    if (bank.closing && line.toLowerCase().indexOf(bank.closing.toLowerCase()) !== -1) { closing = toCents(cells[cells.length - 1], bank.decimal); return; }
    const date = toDate(get('date'), bank.dates);
    if (!date) { if (/^\s*\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}\b/.test(line)) problems.push({ line: i + 1, why: 'not a real date', text: line.trim() }); return; }
    let cents;
    if (where.amount) cents = toCents(get('amount'), bank.decimal);
    else {
      const out = toCents(get('debit'), bank.decimal), inn = toCents(get('credit'), bank.decimal);
      cents = isNaN(out) && isNaN(inn) ? NaN : (isNaN(inn) ? 0 : inn) - (isNaN(out) ? 0 : Math.abs(out));
    }
    if (isNaN(cents)) { problems.push({ line: i + 1, why: 'no amount', text: line.trim() }); return; }
    rows.push({ bank: bank.name, date, ref: get('ref'), text: get('text'), cents, currency: (get('currency') || bank.currency || '').toUpperCase(), balance: toCents(get('balance'), bank.decimal), line: i + 1 });
  });

  if (!where) problems.push({ line: 1, why: 'the headings of ' + bank.name + ' were not found', text: (lines[0] || '').trim() });
  const list = oldestFirst(rows);
  if (isNaN(closing) && list.length && !isNaN(list[list.length - 1].balance)) closing = list[list.length - 1].balance;
  return { rows: list, problems, closing };
}

// Some banks start with today, others with the first day. Lines of the same day stay in the order in which they happened
function oldestFirst(rows) {
  const turned = rows.length > 1 && rows[0].date > rows[rows.length - 1].date ? rows.slice().reverse() : rows.slice();
  return turned.map((r, i) => [r, i]).sort((a, b) => (a[0].date < b[0].date ? -1 : a[0].date > b[0].date ? 1 : a[1] - b[1])).map((x) => x[0]);
}

const sameLine = (r) => [r.bank, r.date, r.ref, r.text, r.cents, r.currency].join('|').toLowerCase();

/*
 * What of this statement is new? Statements overlap: a new file often repeats a few days of the last one.
 * Lines are counted, not just compared. If the list already holds one card fee of 2.50 on Tuesday and the file has two,
 * then one of them is new. Taking every equal line for a repeat would lose it.
 */
function newLines(rows, list) {
  const have = {}, seen = {};
  list.forEach((r) => { const k = sameLine(r); have[k] = (have[k] || 0) + 1; });
  const fresh = [], repeated = [];
  rows.forEach((r) => { const k = sameLine(r); seen[k] = (seen[k] || 0) + 1; (seen[k] > (have[k] || 0) ? fresh : repeated).push(r); });
  return { fresh, repeated };
}

/*
 * Do the lines add up to what the bank says? With a balance on every line the first gap is named, and the first new line
 * has to go on from the last known balance, so a lost first line is noticed too.
 * With only a closing balance, the last known balance plus the new lines must give it.
 */
function proveBalance(rows, closing, before, first) {
  const money = (c) => (c / 100).toFixed(2), known = !(before === undefined || before === null || isNaN(before));
  for (let i = 1; i < rows.length; i++) {
    if (isNaN(rows[i].balance) || isNaN(rows[i - 1].balance)) continue;
    const off = rows[i].balance - rows[i - 1].balance - rows[i].cents;
    if (off) return { ok: false, text: 'Off by ' + money(off) + ' before line ' + rows[i].line + ' (' + rows[i].date + '). A line may be missing.' };
  }
  if (known && first && !isNaN(first.balance)) {
    const start = first.balance - first.cents;
    if (start !== before) return { ok: false, text: 'Off by ' + money(start - before) + ' before line ' + first.line + ' (' + first.date + '): the list ends at ' + money(before) + ', this line goes on from ' + money(start) + '. A line may be missing.' };
  }
  if (isNaN(closing)) return { ok: null, text: 'This file has no balance to check against.' };
  if (rows.length && !isNaN(rows[rows.length - 1].balance)) return { ok: closing === rows[rows.length - 1].balance, text: 'The lines agree with the closing balance, ' + money(closing) + '.' };
  if (!known) return { ok: null, text: 'First statement of this bank: its closing balance ' + money(closing) + ' is kept as the starting point.' };
  const off = closing - before - rows.reduce((a, r) => a + r.cents, 0);
  return off ? { ok: false, text: 'Off by ' + money(off) + ': ' + money(before) + ' plus the new lines is not ' + money(closing) + '.' } : { ok: true, text: money(before) + ' plus the new lines is ' + money(closing) + '.' };
}

/*
 * A whole run. files: [{ name, text }], banks: the settings, list: every line known so far, balances: last closing balance per bank.
 * Nothing is changed in what was given; the new lines, the new balances and a report come back.
 * A bank whose lines do not add up is reported, and its lines wait: they are not added.
 */
function runStatements(files, banks, list, balances) {
  const fresh = [], report = [], after = Object.assign({}, balances || {});
  files.forEach((f) => {
    const bank = banks.filter((b) => f.name.toLowerCase().indexOf(b.file.toLowerCase()) !== -1)[0];
    if (!bank) { report.push({ file: f.name, bank: '', added: 0, repeated: 0, ok: false, text: 'No bank in the settings has a file name like this.', problems: [] }); return; }
    const st = readStatement(f.text, bank), news = newLines(st.rows, list.concat(fresh));
    const proof = proveBalance(st.rows.some((r) => !isNaN(r.balance)) ? st.rows : news.fresh, st.closing, after[bank.name], news.fresh[0]);
    const good = proof.ok !== false && !st.problems.length;
    report.push({ file: f.name, bank: bank.name, added: good ? news.fresh.length : 0, repeated: news.repeated.length, ok: good, text: st.problems.length ? st.problems.length + (st.problems.length === 1 ? ' line' : ' lines') + ' could not be read, so nothing was added.' : proof.text, problems: st.problems });
    if (!good) return;
    news.fresh.forEach((r) => fresh.push(r));
    if (!isNaN(st.closing)) after[bank.name] = st.closing;
  });
  return { fresh, report, balances: after };
}

export { runStatements, readStatement };
