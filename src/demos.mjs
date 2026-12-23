// The interactive part at the top of each project page
import fs from 'node:fs';
import path from 'node:path';

export const TRY = { 'sap-journal-poster': 'Try it', 'bank-statement-standardiser': 'Try it' };
const field = (label, name, wide = '') => `<div${wide ? ` class="${wide}"` : ''}><span>${label}</span><output data-in="${name}"></output></div>`;

export const MEDIA = {
  'ic-invoice-desk': ({ p, shot, fill }) => `<figure class="media"><div class="vid">${shot(p.shot.name, p.shot.alt, '(max-width:1090px) 95vw, 78rem', false)}<button type="button" data-film="/assets/work/ic-invoice-desk.mp4"><span>${fill('play')}Watch it work, 25 seconds</span></button></div><figcaption>The real app with invented companies and numbers. In the live demo you can press everything yourself.</figcaption></figure>`,

  'sap-journal-poster': ({ fill, ln }) => `<section class="media demo sap" id="try" data-demo="sap" aria-label="Try the macro">
  <div class="sheet2"><div class="dh"><b>The sheet</b><label>Period <select data-period>${Array.from({ length: 12 }, (_, i) => `<option${i === 11 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label></div>
    <table><thead><tr><th>Key</th><th>Account</th><th class="wd">Text</th><th class="n">Debit</th><th class="n">Credit</th><th>Date</th></tr></thead><tbody></tbody></table>
    <div class="dbar"><button type="button" class="btn dark" data-run>${fill('play')}<span>Run the macro</span></button><button type="button" class="btn" data-swap aria-pressed="false">Swap day and month</button><button type="button" class="btn" data-reset>Reset</button></div>
    <p class="say" role="status" aria-live="polite"></p></div>
  <div class="form" aria-hidden="true"><div class="dh"><b>The SAP screen</b><span>F-02</span></div>
    <div class="fg">${field('Document date', 'date')}${field('Type', 'type', 's')}${field('Company', 'company', 's')}${field('Period', 'per', 's')}${field('Currency', 'cur', 's')}${field('Reference', 'ref')}</div>
    <div class="fg two">${field('Posting key', 'key', 's')}${field('Account', 'acc')}${field('Amount', 'amt')}${field('Text', 'txt', 'w')}</div>
    <div class="stop">${ln('eye')}<span>Stopped for review</span></div></div>
</section>`,

  'bank-statement-standardiser': ({ here, read }) => {
    const dir = path.join(here, 'samples'), banks = JSON.parse(read(dir, 'banks.json')), files = fs.readdirSync(dir).filter((f) => /\.(csv|txt)$/.test(f));
    const list = banks.map((bank) => { const name = files.find((f) => f.includes(bank.file)); return { name, bank, text: read(dir, name) }; });
    list[2].before = 1513660 - (250000 - 31840 - 704500);       // yesterday's closing balance of the bank that only gives a total
    return `<section class="media demo bank" id="try" data-demo="bank" aria-label="Try the standardiser">
  <div class="raw"><div class="btabs" role="tablist" aria-label="Banks"></div><textarea spellcheck="false" wrap="off" aria-label="Statement as the bank sends it"></textarea>
    <p class="sum" role="status" aria-live="polite"></p><div class="dbar"><button type="button" class="btn" data-cut>Lose a line</button><button type="button" class="btn" data-reset>Reset</button></div></div>
  <div class="clean"><div class="dh"><b>One list</b><span class="tot"></span></div><div class="roll"><table><thead><tr><th>Bank</th><th>Date</th><th>Text</th><th class="n">Amount</th><th>Cur.</th></tr></thead><tbody></tbody></table></div><div class="dbar"><button type="button" class="btn" data-csv>Copy as CSV</button></div></div>
</section>
<script type="application/json" id="bank-files">${JSON.stringify(list).replace(/</g, '\\u003c')}</script>`;
  },

  'close-suite': () => `<figure class="media chain" aria-label="How the three parts connect"><ol>
    <li><b>Statement</b><span>4 bank accounts</span><i></i><i></i><i></i></li><li><b>Cashbook</b><span>filled by a query</span><i></i><i></i><i></i></li><li><b>Reconciliation</b><span>refreshed, not rebuilt</span><i></i><i></i><i></i></li><li><b>Journals</b><span>ready for the ERP</span><i></i><i></i><i></i></li>
  </ol><figcaption>Each part reads the one before it, so one refresh carries a day’s work from the bank to the ERP.</figcaption></figure>`
};
