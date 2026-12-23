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
- The four projects share one laptop. It stays in place while the page moves on, and the landscape behind it, the words and the film change. There is only one video in the page, and it starts when the page has come to rest, so a small phone never decodes two at once.
- Between two projects a sheet of paper flies out of the laptop as an invoice and comes back as a journal: `src/js/fly.js` works the flight out once and leaves the rest to the graphics chip, `src/docs.py` prints the sheets.
- By night the drawings lie in moonlight: `src/scenes.py` maps their tones from ink and cream to midnight and pale blue, and turns the wide ones into panoramas.
- The scroll itself moves things: the laptop opens when it comes up and folds shut when the work is done, and 49 loose pages sort themselves (scroll-driven animations, with a simpler version for browsers without them). From page to page the laptop travels along (view transitions).
- When a film is over, its pointer leaves the screen once and presses the button on the page.
- On the page of a project every step is a picture from its film. A tap plays just that step, right there.
- The bar of the browser takes the colour of the landscape on screen.
- The page watches its own speed while you scroll and gets lighter on a slow phone.
- Works offline after the first visit.

### The films

Every automation has a short film: the problem, each step, the result. They are not recordings of a screen. Each film is a web page with one clock (`src/films`), so a script can ask for any moment and shoot sixty even frames a second, with the motion blur of a real camera. Everything sits on a beat: cuts, clicks and landings fall on it.

The sound is made the same way. While a film is drawn, it writes down what can be heard, and `sound.py` synthesises a beat of its own for every film, with each click and key exactly where the picture has it. No samples, no borrowed music.

```bash
npm install && npm run build                                                   # the pages
python3 src/films/render.py sap --out sap.mp4                                  # one film, about a minute
python3 src/films/sound.py sap.json sap sap.wav                                # its beat and its clicks
src/films/encode.sh . sap sap-journal-poster                                   # and the files for the site
python3 src/films/stills.py .                                                  # and one picture of every step
```

All figures in the demos and films are invented. Illustrations by Yasir Noori, used with permission. Font: Commissioner by Kostas Bartsokas, under the SIL Open Font License.
