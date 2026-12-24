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
- The water in the first picture is worked out anew for every picture (`src/js/water.js`): gusts of wind go over it, a slight current carries its strokes along, low waves run through them, sun and moon lie on it in broken lines. In the bay it has a real shore: waves roll in, get lighter as it gets shallow, run up the sand, leave foam and a wet strip, and go back. One draw call on the graphics chip. Small maps tell it where the beach is and keep it off the ice and the penguins.
- Everything that drifts runs on one clock (`src/js/beat.js`), some thirty pictures a second, and only while somebody can see it.
- The four films lie one under the other, as in a feed, each a laptop screen as wide as the phone, in a landscape of its own. The page scrolls freely past them: one film plays at a time, the next one is already on its way, and the rest are not in the page at all.
- The words above a film follow it, letter by letter (`src/js/follow.js`), and pages fly out of the picture and back into it (`src/js/papers.js`). A sheet is five strips that hang on each other, so it bends like paper, and it leaves the film at the very moment, place and speed at which the one in the film reaches the edge.
- Three themes: day, night, and one all in blue.
- The first screen is alive: by day a car drives along the bay in slow motion (`src/js/day.js`), by night the sky is the one over the southern ice (`src/js/night.js`), with stars that dim and glow in their own colours. Southern lights rise from behind the ice up to the bar (`src/js/sky.js`): curtains of light by night, engraved strokes in the blue print. Each column is worked out once on the graphics chip, so they cost next to nothing.
- The ice in front of the penguins is made of blocks of the drawing itself, cut out along their edges and set one before the other, with shade in strokes as an engraver would set it (`src/ice.py`). The words below stand on the same ground.
- What I think about a problem is written letter by letter, on two small canvases, so that a slow phone keeps up.
- By night the drawings lie in moonlight: `src/scenes.py` maps their tones from ink and cream to midnight and pale blue, and turns the wide ones into panoramas.
- The scroll itself moves things: the sun goes down, and 49 loose pages sort themselves (scroll-driven animations, with a simpler version for browsers without them). From the home page to the page of a project its film travels along (view transitions).
- On the page of a project every step is a picture from its film. A tap plays just that part, right there.
- The bar of the browser takes the colour of the landscape on screen.
- A first visit loads about 1.5 MB. One small script (9 KB) runs the page, and everything else is a part that comes when it is needed: the sky of a theme, the films, a demo. Of a film only the beginning is fetched ahead, the rest when somebody gets there.
- The page watches its own speed while you scroll and gets lighter on a slow phone. A computer without a graphics chip gets the drawings without the moving water and lights.
- Works offline after the first visit.

### The films

Every automation has one, about fifty seconds long: the problem, every step, the result. IC Invoice Desk is the real program with invented data, the others are drawn. None of them is a recording of a screen: each film is a web page with one clock, so a script can ask for any moment and shoot sixty even frames a second. Everything sits on a beat: cuts, clicks and landings fall on it. The pictures under "How it works" are parts of the same film.

A film also writes down what the page needs to know: the words of every part, and the second, the place and the kind of every sheet that leaves the picture.

The sound is made the same way. While a film is drawn, it writes down what can be heard, and `sound.py` synthesises a beat of its own for every film, with each click and key exactly where the picture has it. No samples, no borrowed music.

```bash
npm install && npm run build                                     # the pages
cd src/films
python3 render.py sap                                            # one film, about six minutes on two cores
python3 render.py sap --sheet 48                                 # or only a sheet of its pictures, to look at first
python3 export.py sap:sap-journal-poster                         # the words and the pages that go with it
./encode.sh sap:sap-journal-poster                               # its beat, its clicks, and the files for the site
python3 stills.py                                                # one picture of every step
```

All figures in the demos and films are invented. Illustrations by Yasir Noori, used with permission. Font: Commissioner by Kostas Bartsokas, under the SIL Open Font License.
