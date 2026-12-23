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
- One layout for phones, tablets, laptops and large screens, from 320 to 3440 pixels wide. On a phone, tables become cards.
- The sea in the first picture is a small wave simulation. It bends the picture on the graphics chip and draws every crest as a fine line. It sleeps until somebody touches it.
- The page watches its own speed while you scroll and gets lighter on a slow phone.
- Works offline after the first visit.

### The films

Every automation has a short film: the problem, each step, the result. They are not recordings of a screen. Each film is a web page with one clock (`src/films`), so a script can ask for any moment and shoot sixty even frames a second, with motion blur when the camera moves. There is a tall cut for phones and a wide one for everything else.

```bash
npm install && npm run build                                   # the pages
python3 src/films/render.py desk wide --out desk-wide.mp4      # one film, about four minutes
src/films/encode.sh . desk wide ic-invoice-desk                # and its small file for the site
```

All figures in the demos and films are invented. Illustrations by Yasir Noori, used with permission. Font: Commissioner by Kostas Bartsokas, under the SIL Open Font License.
