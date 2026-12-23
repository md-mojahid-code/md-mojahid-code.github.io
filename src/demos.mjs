// The parts of the project pages a visitor can play with. The scripts for them are js/sap.js and js/bank.js
import fs from 'node:fs';
import path from 'node:path';

export const TRY = { 'ic-invoice-desk': 'Beat the script', 'sap-journal-poster': 'Try the macro', 'bank-statement-standardiser': 'Try it yourself' };
export const HEAD = { 'ic-invoice-desk': 'Are you faster than the script?', 'sap-journal-poster': 'Try the macro', 'bank-statement-standardiser': 'Try it with three banks' };
const field = (label, name, wide = '') => `<div${wide ? ` class="${wide}"` : ''}><span>${label}</span><output data-in="${name}"></output></div>`;

export const DEMO = {
  // SAP lists every open invoice again each day. Which one is new? That is what I did by eye at every month end
  'ic-invoice-desk': () => `<p>SAP lists every open invoice again each day. One in today’s list is new: find it and tap it.</p><div class="demo spot" data-demo="spot">
  <div class="dh"><b class="clk" role="timer" aria-live="off">0.0 s</b><button type="button" class="btn" data-go>Start</button></div>
  <div class="two2"><div><h3>Today’s list</h3><ol data-a></ol></div><div><h3>Yesterday’s list</h3><ol data-b></ol></div></div>
  <p class="say" role="status" aria-live="polite">Ready when you are.</p>
</div>`,

  'sap-journal-poster': ({ fill }) => `<p>Change an amount or the period, or swap day and month, then run it. The SAP screen is a stand-in, the checks are the real ones.</p><div class="demo sap" data-demo="sap">
  <div class="sheet2"><div class="dh"><b>The sheet</b><label>Period <select data-period>${Array.from({ length: 12 }, (_, i) => `<option${i === 11 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label></div>
    <table><thead><tr><th>Key</th><th>Account</th><th class="wd">Text</th><th class="n">Debit</th><th class="n">Credit</th><th>Date</th></tr></thead><tbody></tbody></table>
    <div class="dbar"><button type="button" class="btn" data-run>${fill('play')}<span>Run the macro</span></button><button type="button" class="btn o" data-swap aria-pressed="false">Swap day and month</button><button type="button" class="lnk" data-reset>Reset</button></div>
    <p class="say" role="status" aria-live="polite"></p></div>
  <div class="form" aria-hidden="true"><div class="dh"><b>The SAP screen</b><span>F-02</span></div>
    <div class="fg">${field('Document date', 'date')}${field('Posting date', 'post')}${field('Type', 'type', 's')}${field('Company', 'company', 's')}${field('Period', 'per', 's')}${field('Currency', 'cur', 's')}${field('Reference', 'ref', 'w')}</div>
    <div class="fg two">${field('Key', 'key', 's')}${field('Account', 'acc')}${field('Sp. G/L', 'sgl', 's')}${field('Amount', 'amt')}${field('Text', 'txt', 'w')}</div>
    <p class="stop">Stopped for review</p></div>
</div>`,

  'bank-statement-standardiser': ({ here, read }) => {
    const dir = path.join(here, 'samples'), banks = JSON.parse(read(dir, 'banks.json')), files = fs.readdirSync(dir).filter((f) => /\.(csv|txt)$/.test(f));
    const list = banks.map((bank) => { const name = files.find((f) => f.includes(bank.file)); return { name, bank, text: read(dir, name) }; });
    [5000000, 2199680, 1513660 - (250000 - 31840 - 704500)].forEach((x, i) => { list[i].before = x; });       // where each bank ended yesterday
    return `<p>Edit a statement or lose a line, and watch the list. This is the same engine as in the project.</p><div class="demo bank" data-demo="bank">
  <div class="raw"><div class="btabs" role="tablist" aria-label="Banks"></div><textarea spellcheck="false" wrap="off" aria-label="Statement as the bank sends it"></textarea>
    <p class="sum" role="status" aria-live="polite"></p><div class="dbar"><button type="button" class="btn o" data-cut>Lose a line</button><button type="button" class="lnk" data-reset>Reset</button></div></div>
  <div class="clean"><div class="dh"><b>One list</b><span class="tot"></span></div><div class="roll"><table><thead><tr><th>Bank</th><th>Date</th><th>Text</th><th class="n">Amount</th><th>Cur.</th></tr></thead><tbody></tbody></table></div><div class="dbar"><button type="button" class="btn o" data-csv>Copy as CSV</button></div></div>
</div>
<script type="application/json" id="bank-files">${JSON.stringify(list).replace(/</g, '\\u003c')}</script>`;
  }
};
