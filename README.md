# md-mojahid-code.github.io

My portfolio: record to report by day, and the automations I build to take the manual work out of it.

**Live at [md-mojahid-code.github.io](https://md-mojahid-code.github.io)**

| Project | Try it | Code |
|---|---|---|
| [IC Invoice Desk](https://md-mojahid-code.github.io/work/ic-invoice-desk/) | [Live demo](https://md-mojahid-code.github.io/demo/ic-invoice-desk/) | [ic-invoice-desk](https://github.com/md-mojahid-code/ic-invoice-desk) |
| [SAP journal poster](https://md-mojahid-code.github.io/work/sap-journal-poster/) | [Run the macro](https://md-mojahid-code.github.io/work/sap-journal-poster/#try) | [sap-journal-poster](https://github.com/md-mojahid-code/sap-journal-poster) |
| [Bank statement standardiser](https://md-mojahid-code.github.io/work/bank-statement-standardiser/) | [Read a statement](https://md-mojahid-code.github.io/work/bank-statement-standardiser/#try) | [bank-statement-standardiser](https://github.com/md-mojahid-code/bank-statement-standardiser) |
| [Three-part close suite](https://md-mojahid-code.github.io/work/close-suite/) | | |

## How it is made

Plain HTML, CSS and JavaScript. No framework, and every page is complete before a script runs.

- `src/content.mjs` holds every fact once, so the home page, the project pages and the resume never disagree.
- `src/build.mjs` writes the pages. Each one carries only the styles it uses.
- One layout for phones, tablets, laptops and large screens. On a phone, tables become cards.
- The water behind the introduction is a small wave simulation, drawn by the graphics chip. It sleeps until somebody touches it.
- The page watches its own speed while you scroll and gets lighter on a slow phone.
- Works offline after the first visit.

```bash
npm install
npm run build
```

All figures in the demos are invented. Illustrations by Yasir Noori, used with permission. Fonts: Inter, Newsreader and Doto, under the SIL Open Font License.
