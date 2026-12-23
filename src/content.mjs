// Everything the site says about the work. One place, so the home page, the project pages and the resume never disagree.

export const SITE = 'https://md-mojahid-code.github.io';
export const EMAIL = 'syedmojahid523@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/md-mojahid-code';
export const GITHUB = 'https://github.com/md-mojahid-code';

export const FIGURES = [
  ['30 → 2 min', 'a day, typing journals into SAP'],
  ['6–8 h → 30 min', 'period-end journal prep'],
  ['5 built', 'automations, with a sixth on the way'],
  ['49 pages', 'of process reference written']
];

export const PROJECTS = [
  {
    id: 'ic-invoice-desk', old: ['ic-tracker'], menu: 'IC Invoice Desk',
    title: 'IC Invoice Desk',
    lead: 'It chases missing intercompany invoices, so I only decide what a script should not.',
    short: 'Missing intercompany invoices were chased by email and checked by eye, in the busiest week of the close.',
    where: 'Genpact', status: 'In testing', tools: ['Google Apps Script', 'Google Sheets', 'Gmail', 'Drive'], tags: ['gas'],
    result: 'One paste a day, the rest runs itself',
    stats: [['1 paste', 'a day is what is left to do by hand'], ['8 steps', 'each with its own on and off switch'], ['0 emails', 'sent twice, even if a run is cut off']],
    repo: 'ic-invoice-desk', demo: '/demo/ic-invoice-desk/',
    shot: { name: 'ic-invoice-desk', alt: 'The overview of IC Invoice Desk: what needs a decision, where every invoice is, and four companies with their open invoices' },
    problem: [
      'Companies of one group invoice each other. Now and then an invoice is in the other company’s books but not in ours. Someone has to ask for the PDF, send it to accounts payable, follow the ticket, and notice when SAP finally shows it as booked.',
      'The daily SAP list mixes new invoices with the ones already chased, and the PDFs arrive named by a number. I matched them by eye, in the last week of the month, when there is no time for it.'
    ],
    steps: [
      ['Paste the SAP list', 'Once a day, as it comes. This is the only step left to do by hand.'],
      ['Tell new from old', 'Every invoice is compared with what the Desk knows: new, still open, or gone from SAP and closed.'],
      ['Ask for the PDF', 'One polite email per company, reminders after a few days, and never the same question twice.'],
      ['File and match', 'PDFs are saved to Drive and matched to their invoice by number. What does not match is asked about.'],
      ['Send to accounts payable', 'One email per invoice with its own reference, because each email becomes one ticket.'],
      ['Follow the ticket', 'Opened, on hold, booked, duplicate or rejected: the ticket emails are read, and a rejected invoice is asked for again.']
    ],
    rules: [
      ['SAP is the truth', 'An invoice is closed when SAP says so, never because a script assumed it.'],
      ['Never send twice', 'The Desk writes down what it is about to send. If the run is cut off, the next one checks the mailbox first.'],
      ['Ask when unsure', 'A PDF without a number, or a list that would suddenly close most of a company, waits for a person.'],
      ['Work by hand counts', 'Mail an invoice yourself and the next run sees it and carries on from there.']
    ],
    log: [
      ['The same invoices came back every day', 'The SAP list repeats everything that is still open.', 'Without a memory, each morning started from zero.', 'Every invoice has a row with its own history, so only new ones are asked for.'],
      ['Google stops a script after six minutes', 'On a busy day a run can end between two emails.', 'The next run could not know whether the last email had left.', 'The intention is saved before each email. The next run looks in the mailbox, then continues where it stopped. One of the tests cuts a run off on purpose.'],
      ['Fully automatic was too big a first step', 'Nobody wants a new script mailing other teams on day one.', 'The first version had one switch for everything.', 'Each step has its own switch. What is off becomes a draft, and work done by hand is recognised.'],
      ['Some files are not one invoice', 'Two invoices in one PDF, or a scan without a number.', 'Matching by number has nothing to hold on to.', 'These go to a list of their own, can be sent under their file name, and are followed like the rest.']
    ],
    code: 'About 10,000 lines of Apps Script, the app page and the live demo. All companies, people and numbers in it are invented.'
  },
  {
    id: 'sap-journal-poster', old: [], menu: 'SAP journal poster',
    title: 'SAP journal poster',
    lead: 'Journals go from an Excel sheet into SAP in one click, and stop on the screen for a person to approve.',
    short: 'Recurring journals were typed into SAP line by line, about seven a day.',
    where: 'Genpact', status: 'In use', tools: ['Excel VBA', 'SAP GUI scripting', 'SAP F-02'], tags: ['vba'],
    result: '30 minutes of typing became two',
    stats: [['30 → 2 min', 'of typing a day, by my own estimate'], ['1 click', 'for each document'], ['0 posted', 'without a person looking']],
    repo: 'sap-journal-poster',
    problem: [
      'Card settlements, bank fees and other recurring entries were posted by hand in SAP transaction F-02: open the screen, fill in the header, then type each line with its posting key, account and amount.',
      'It is dull work in which every field matters. One wrong posting key means a correction later, and a question from the approver.'
    ],
    steps: [
      ['Fill in the sheet', 'Key, account, amount, reference. Lines with the same date and reference become one document.'],
      ['Check first', 'Every pair must balance and every date must fit the period. If not, the macro names the row and SAP is not touched.'],
      ['Type it into SAP', 'Through SAP GUI scripting the macro opens F-02 and fills in the header and each line.'],
      ['Stop', 'The document stays on the SAP screen. I read it, then hold or post it myself, and run the next one.']
    ],
    rules: [
      ['The last look is a person’s', 'The macro presses Enter and nothing else. It cannot hold or post, and a test checks that.'],
      ['One document per run', 'Small steps are easy to compare with the sheet.'],
      ['Nothing half checked', 'The whole sheet is checked before the first field is filled in.']
    ],
    log: [
      ['4 December became 12 April', 'Some documents would have gone into the wrong period.', 'Excel can read 04/12 either way, depending on the computer.', 'Dates are compared with the period on the sheet. If only the swapped date fits, that one is used, and the macro says so.'],
      ['“Invalid argument”', 'The macro stopped on some suppliers and not on others.', 'SAP refuses a text that is longer than its field.', 'The macro asks each field how long it may be and cuts the text to size.'],
      ['Other keys, other fields', 'Lines with keys 29 and 50 worked. Lines with 40 and 50 did not.', 'SAP shows different fields for each posting key.', 'Fields are found by a pattern, and those a screen does not have are skipped.'],
      ['Guessing field names', 'When a field was missing I had to try names one by one.', 'The error did not say what the screen did have.', 'The macro now lists every field of the current SAP screen on a sheet.']
    ],
    code: 'The macro, a sample workbook, and tests that run it against a stand-in for the SAP screens.'
  },
  {
    id: 'bank-statement-standardiser', old: ['bank-standardiser'], menu: 'Statement standardiser',
    title: 'Bank statement standardiser',
    lead: 'Statements of every bank become one list, without repeats, and the balance has to be right.',
    short: 'Statements from several banks arrive in different shapes every morning.',
    where: 'Genpact', status: 'In progress', wip: true, tools: ['Google Sheets', 'Google Apps Script'], tags: ['gas'],
    result: 'Any bank in, one list out',
    stats: [['Any bank', 'described in one row of settings'], ['0 repeats', 'when a file overlaps the last one'], ['To the cent', 'or the bank waits']],
    repo: 'bank-statement-standardiser',
    problem: [
      'Every morning the statement of each bank is opened and copied into a shared cash file. One bank uses commas, another spaces. One starts with today, another with the first of the month.',
      'Several teams work in that shared file and it is cleared at month end, so a script writing straight into it is a risk.'
    ],
    steps: [
      ['Pick up the files', 'Only banks with a file in today’s folder are read. The others are left alone.'],
      ['Read each shape', 'Separator, date order and decimal sign come from the settings, so a new bank needs no code.'],
      ['Put it in order', 'A statement that starts with today is turned round.'],
      ['Leave out repeats', 'Lines are counted, not just compared, so two equal fees on one day stay two.'],
      ['Prove the balance', 'If the lines do not add up to the bank’s figure, nothing of that bank is added.']
    ],
    rules: [
      ['Clean before shared', 'Nothing reaches the shared file until it is complete.'],
      ['Show, never drop', 'A line it cannot read is shown with its line number.'],
      ['One bank waits, the rest go on', 'Trouble in one file does not hold up the others.']
    ],
    log: [
      ['Two equal fees are two fees', 'Skipping every line already on the list lost real transactions.', 'Two card fees of the same amount on one day look like a repeat.', 'The list has one and the file has two, so one is new. Counting solved it.'],
      ['Banks disagree about order', 'Copying rows as they come mixed up the sequence.', 'One bank starts with the newest line, the others with the oldest.', 'The order is found from the dates, and lines of one day keep their order.'],
      ['The answer disappears', 'I want to learn which team owns an open item from past reconciliations.', 'Once an item is posted, the team name is replaced by the SAP document number.', 'Still open. I am looking for patterns that survive the posting.']
    ],
    code: 'The reading engine, its Google Sheet and the tests. The try-it above runs the same engine.'
  },
  {
    id: 'close-suite', old: [], menu: 'Close suite',
    title: 'Three-part close suite',
    lead: 'Statements fill the cashbook, the cashbook feeds the reconciliations, and the journals write themselves.',
    short: 'Cashbooks, reconciliations and journals were rebuilt by hand every day.',
    where: 'TCS', status: 'Delivered', tools: ['Power Query', 'Excel'], tags: ['pq'],
    result: '6–8 hours became under 30 minutes',
    stats: [['1–2 h', 'saved per bank account, every day'], ['2–4 h', 'of daily rebuilding gone'], ['< 30 min', 'period-end journals, from 6–8 h']],
    problem: [
      'For 2 entities, 4 cashbooks and 4 bank accounts, statement lines were typed into the cashbook by hand every day. Each reconciliation was then rebuilt from a blank file, which took 2 to 4 hours.',
      'Journals were picked out, sorted and formatted for the ERP by hand too. On period-end clearing days the pile took 6 to 8 hours.'
    ],
    steps: [
      ['Statement in', 'Bank statements land in one intake sheet.'],
      ['Cashbook', 'Power Query takes every field of a transaction and writes the cashbook, which saves 1 to 2 hours per account per day.'],
      ['Reconciliation', 'Each reconciliation reads its cashbook and is refreshed instead of rebuilt.'],
      ['Open items', 'Open payables and receivables are listed for the team that owns them.'],
      ['Journals', 'Journal lines are picked out, sorted and formatted for the ERP in one refresh.']
    ],
    rules: [
      ['One source', 'Reconciliations read the cashbook, so the two cannot drift apart.'],
      ['Open items are visible', 'Payables and receivables see their own list without waiting for it.'],
      ['Same shape every time', 'Every journal file comes out alike, which cut rework.']
    ],
    log: [
      ['One tool was not enough', 'With the cashbook done, reconciliations and journals were still manual.', 'The three tasks use the same data, so fixing one only moved the queue.', 'A chain instead: intake, cashbook, reconciliation, journals.'],
      ['Rebuilding was the real cost', 'Most of the time went into making the same file again.', 'Each day started from a blank template.', 'Live connections, so a reconciliation is refreshed, not rebuilt.'],
      ['Clearing days', 'Normal days were fine, period end was not.', 'The effort grew with every entry.', 'The whole pile goes through in one refresh.']
    ],
    code: ''
  }
];

// The worked example of each project
export const EXAMPLES = {
  'ic-invoice-desk': {
    cap: 'Four invoices on a Wednesday morning.',
    head: ['Invoice', 'Company', 'Amount', 'Asked', 'PDF', 'Where it is'], num: [2], code: [],
    rows: [
      ['60418326', 'NL10', 'EUR 4,820.00', '10 Dec', 'Received', 'With accounts payable'],
      ['RE-70245', 'DE20', 'EUR 9,300.00', '9 Dec', 'Received', 'On hold: goods receipt missing'],
      ['83001577', 'UK30', 'GBP 5,685.47', '10 Dec, 3 times', 'Not yet', 'Needs you'],
      ['NW-55217', 'Northwind', 'EUR 640.00', 'Today', 'Not yet', 'With the issuing team']
    ],
    res: 'Only one of the four needs me: three requests without an answer. The Desk suggests what to do next.'
  },
  'sap-journal-poster': {
    cap: 'What the macro reads. Key 29 is a down payment to a supplier, 40 is a cost, 50 is the bank.',
    head: ['Key', 'Account', 'Sp. G/L', 'Debit', 'Credit', 'Reference', 'Text', 'Cost centre'], num: [3, 4], code: [],
    rows: [
      ['29', '4100231', 'A', '1,840.50', '', 'CARD 02/12/26', 'Harbour Print and Packaging', ''],
      ['50', '113210', '', '', '1,840.50', 'CARD 02/12/26', 'Harbour Print and Packaging', ''],
      ['40', '640110', '', '18.75', '', 'CHARGES 09/12/26', 'Bank charges, week 49', 'CC-2040'],
      ['50', '113210', '', '', '18.75', 'CHARGES 09/12/26', 'Bank charges, week 49', '']
    ],
    res: 'Two references, so two documents. The first run types the card settlement, the second the bank charges.'
  },
  'bank-statement-standardiser': {
    cap: 'One line of each bank, before and after.',
    head: ['Bank', 'As it arrives', 'Date', 'Reference', 'Amount', 'Currency'], num: [4], code: [1],
    rows: [
      ['Harbour Bank', '2026-12-01,CARD/7731,Card terminal fee,-2.50,EUR', '1 Dec 2026', 'CARD/7731', '-2.50', 'EUR'],
      ['Tilia Bank', '02-12-2026;Larch Freight, order 118;2.750,50;;19.416,30', '2 Dec 2026', '', '-2,750.50', 'EUR'],
      ['Larkfield Bank', '02/12/2026  DD 77120  WATER AND POWER  318.40 DR', '2 Dec 2026', 'DD 77120', '-318.40', 'GBP']
    ],
    res: 'Same columns, same signs, oldest first. Only then is it allowed near the reconciliation file.'
  },
  'close-suite': {
    cap: 'Four bank lines and what the suite does with each.',
    head: ['Bank line', 'Cashbook', 'Reconciliation', 'Open item for'], num: [], code: [],
    rows: [
      ['03/11 NEFT-ACME TRADERS 52,400.00 CR', 'Receipt, Acme Traders, 52,400.00', 'Matched', 'Nobody'],
      ['03/11 CHG SMS ALERT 59.00 DR', 'Bank charge, 59.00', 'Matched', 'Nobody'],
      ['04/11 RTGS-SUNRISE LOG 118,000.00 DR', 'Payment, Sunrise Logistics, 118,000.00', 'Open', 'Payables'],
      ['04/11 IMPS-UNKNOWN 7,500.00 CR', 'Receipt, sender unknown, 7,500.00', 'Open', 'Receivables']
    ],
    res: 'Matched lines need no work. Open ones are on the right team’s list without anyone writing it.'
  }
};

export const ROLES = [
  {
    title: 'Senior Associate, Record to Report', at: 'Genpact', when: 'Mar 2026 – now', open: true,
    parts: [
      ['Since September 2026, for a multinational client', [
        'Daily reconciliation of 16 bank accounts in several currencies, intercompany reconciliation, recurring journals and VAT reports in SAP.',
        'Built the SAP journal poster and IC Invoice Desk from this work. The bank statement standardiser is next.'
      ]],
      ['Before that, for a global life sciences client', [
        'Month-end close for US general accounting in SAP and BlackLine: balance sheet reconciliations, accruals, prepaids and journals.',
        'Prepaid accounting from start to end: set-up, amortisation, reclassification and renewal accruals.',
        'Took on day-to-day coordination of US general accounting within a month of joining.'
      ]]
    ],
    chips: ['SAP FI', 'BlackLine', 'Bank recs', 'Intercompany', 'Excel VBA', 'Apps Script']
  },
  {
    title: 'Process Associate', at: 'Tata Consultancy Services', when: 'Jun 2024 – Mar 2026',
    parts: [['', [
      'General ledger for 2 entities, 4 cashbooks and 4 bank accounts: daily bank reconciliations, accruals, month-end and year-end close.',
      'Quarterly balance sheet flux analysis, and manual journals with payables and receivables.',
      'Built the three-part Power Query close suite.'
    ]]],
    chips: ['Power Query', 'Oracle', 'Flux analysis', 'Bank recs']
  }
];

export const EDUCATION = [
  { title: 'Master of Commerce', at: 'BBMKU, Dhanbad', when: '2024 – 2026', grade: 'Grade A', college: 'Raja Shiv Prasad College, Jharia' },
  { title: 'Bachelor of Commerce (Honours)', at: 'BBMKU, Dhanbad', when: '2020 – 2023', grade: 'Grade A', college: 'P.K. Roy Memorial College, Dhanbad' }
];

export const TOOLKIT = [
  ['Finance', ['Record to Report', 'Month-end close', 'Bank recs', 'Intercompany', 'Accruals', 'Prepaids', 'Flux analysis', 'SOX controls']],
  ['Systems', ['SAP FI', 'BlackLine', 'Oracle', 'ServiceNow', 'Smartsheet']],
  ['Automation', [['Excel VBA', 'vba'], 'SAP GUI scripting', ['Power Query', 'pq'], ['Google Apps Script', 'gas'], 'Google Sheets']]
];

// The resume says the same in fewer words, so it stays on one page at a readable size
export const RESUME = {
  summary: 'Record to report professional who automates the work: I run reconciliations, journals and the close in SAP, and build the tools that take the manual steps out of them. Open to roles in finance and automation, to relocation and to remote work.',
  jobs: [
    ['Senior Associate, Record to Report', 'Genpact', 'Mar 2026 – now', [
      ['Since September 2026, for a multinational client', ['Reconcile 16 bank accounts a day in several currencies, and handle intercompany, recurring journals and VAT reports in SAP.', 'Built the SAP journal poster and IC Invoice Desk from this work.']],
      ['Before that, for a global life sciences client', ['Closed US general accounting in SAP and BlackLine: reconciliations, accruals, prepaids and journals.', 'Took on its day-to-day coordination within a month of joining.', 'Wrote the team’s 49-page process reference and standardised its SOPs before go-live.']]
    ]],
    ['Process Associate', 'Tata Consultancy Services', 'Jun 2024 – Mar 2026', [
      ['', ['General ledger for 2 entities and 4 bank accounts: daily reconciliations, accruals, month-end and year-end close.', 'Quarterly balance sheet flux analysis, and manual journals with payables and receivables.']]
    ]]
  ],
  built: [
    ['SAP journal poster', 'Excel VBA, in use', 'Checks journals and types them into SAP for review. About 30 minutes a day became 2.'],
    ['Close suite', 'Power Query, delivered at TCS', 'Cashbook, reconciliations and journals in one chain. Period-end prep went from 6–8 hours to under 30 minutes.'],
    ['IC Invoice Desk', 'Apps Script, in testing', 'Asks for missing intercompany invoices, sends them to accounts payable and follows each ticket until it is booked.'],
    ['Bank statement standardiser', 'Apps Script, in progress', 'Turns the statements of any bank into one list that has to match the balance.']
  ]
};
