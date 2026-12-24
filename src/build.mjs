// Writes the whole site from src/: node src/build.mjs
// No framework. Every page is complete HTML, so it reads without scripts and every link has its own title and picture.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SITE, EMAIL, LINKEDIN, GITHUB, PROJECTS, EXAMPLES, ROLES, EDUCATION, TOOLKIT, RESUME } from './content.mjs';
import { TRY, HEAD } from './demos.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const { build, transform } = await import(process.env.ESBUILD || 'esbuild').then((m) => m.default || m);
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const exists = (f) => fs.existsSync(path.join(root, f));

/* ---------- styles and scripts ---------- */
const css = (await transform(read(here, 'css/site.css') + read(here, 'css/demos.css'), { loader: 'css', minify: true, charset: 'utf8' })).code.trim();
// one small script for every page, and parts that a page asks for when it needs them
const parts = (await build({ entryPoints: { app: path.join(here, 'js/main.js') }, bundle: true, splitting: true, minify: true, format: 'esm', target: 'es2020', charset: 'utf8', legalComments: 'none', write: false, outdir: 'assets', entryNames: '[name].[hash]', chunkNames: 'part.[hash]' })).outputFiles.map((f) => [path.basename(f.path), f.text]);
const js = parts.map((p) => p[1]).join('\n');
const tag = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 8);
const app = '/assets/' + parts.find((p) => p[0].startsWith('app.'))[0];
// the scripts of the last release stay, for visitors whose browser still holds the last page
const script = /\b(?:app|part)\.[\w-]+\.js\b/g, last = new Map();
const keep = (f) => { if (last.has(f)) return; try { last.set(f, execFileSync('git', ['show', 'HEAD:assets/' + f], { cwd: root, encoding: 'utf8', maxBuffer: 1e8, stdio: 'pipe' })); } catch (e) { return; } (last.get(f).match(script) || []).forEach(keep); };
try { (execFileSync('git', ['show', 'HEAD:index.html'], { cwd: root, encoding: 'utf8', maxBuffer: 1e8, stdio: 'pipe' }).match(script) || []).forEach(keep); } catch (e) { /* not in a repository */ }
const now = new Map([...last, ...parts]);
fs.readdirSync(path.join(root, 'assets')).filter((f) => f.match(script) && !now.has(f)).forEach((f) => fs.unlinkSync(path.join(root, 'assets', f)));
now.forEach((text, f) => write('assets/' + f, text));

// Each page carries only the styles it can use: a rule stays when all its class names are in the page or in the scripts
const known = new Set(js.match(/[A-Za-z][\w-]*/g));
const only = (sheet, html) => {
  const words = new Set([...(html.match(/(?:class|id|data-[\w-]+)="[^"]*"/g) || []).join(' ').matchAll(/[A-Za-z][\w-]*/g)].map((m) => m[0]));
  const keep = (sel) => (sel.replace(/:(?:is|not|where)\([^)]*\)/g, '').match(/\.-?[A-Za-z][\w-]*/g) || []).every((c) => words.has(c.slice(1)) || known.has(c.slice(1)));
  let i = 0;
  const block = () => {
    let out = '';
    while (i < sheet.length && sheet[i] !== '}') {
      const from = i; let q = '';
      while (i < sheet.length && (q || (sheet[i] !== '{' && sheet[i] !== ';' && sheet[i] !== '}'))) { if (q) { if (sheet[i] === q) q = ''; } else if (sheet[i] === '"' || sheet[i] === "'") q = sheet[i]; i++; }
      const head = sheet.slice(from, i);
      if (sheet[i] !== '{') { out += head + (sheet[i] === ';' ? ';' : ''); if (sheet[i] === ';') i++; continue; }
      i++;
      if (/^@(media|supports)/.test(head)) { const inner = block(); i++; if (inner) out += head + '{' + inner + '}'; continue; }
      const start = i; let depth = 1; q = '';
      while (depth) { const c = sheet[i++]; if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '{') depth++; else if (c === '}') depth--; }
      const body = sheet.slice(start, i - 1);
      if (head[0] === '@') { out += head + '{' + body + '}'; continue; }
      const sels = head.split(/,(?![^(]*\))/).filter(keep);
      if (sels.length) out += sels.join(',') + '{' + body + '}';
    }
    return out;
  };
  let out = block();
  const used = out.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, '');
  out = out.replace(/@keyframes ([\w-]+)\{(?:[^{}]*\{[^{}]*\})*\}/g, (m, name) => (new RegExp('[:\\s,]' + name + '\\b').test(used) ? m : ''));
  return out;
};

/* ---------- small pieces ---------- */
let ART = 'none';
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="m6 9 6 6 6-6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  pin: '<path d="M12 21s-7-6.200-7-11.500A7 7 0 0 1 19 9.500C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pulse: '<path d="M4 12h3l3-7 4 14 3-7h3"/>', bag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.500-4 4.500-6 8-6s6.500 2 8 6"/>', share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>', mute: '<path d="M11 5 6.500 9H3v6h3.500L11 19z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>', loud: '<path d="M11 5 6.500 9H3v6h3.500L11 19z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.200a8.200 8.200 0 0 1 0 11.600"/>', turn: '<rect x="1.800" y="11.500" width="20.400" height="10.200" rx="2.200"/><path d="M6 8a7.200 7.200 0 0 1 11.200-1.800"/><path d="M17.800 2.200v4.200h-4.200"/>', expand: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>', print: '<path d="M7 8V3h10v5M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3"/><path d="M7 14h10v7H7z"/>'
};
const ln = (n) => `<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const solid = { github: '<path d="M12 2a10 10 0 0 0-3.200 19.500c.5.1.7-.2.7-.5v-1.700c-2.800.6-3.400-1.300-3.400-1.300-.4-1.200-1.100-1.500-1.100-1.500-.9-.6.1-.6.1-.6 1 .1 1.500 1 1.500 1 .9 1.500 2.400 1.100 2.900.8.1-.7.4-1.100.6-1.300-2.200-.3-4.600-1.100-4.600-5a3.900 3.900 0 0 1 1-2.700c-.1-.3-.4-1.300.1-2.700 0 0 .9-.3 2.800 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.700a3.900 3.900 0 0 1 1 2.700c0 3.900-2.400 4.700-4.600 5 .4.3.7.9.7 1.900V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>', linkedin: '<path d="M4.980 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM3 9h4v12H3zM9 9h3.800v1.700h.1c.5-1 1.800-2 3.800-2 4 0 4.800 2.600 4.800 6V21h-4v-5.600c0-1.300 0-3-1.900-3s-2.100 1.400-2.100 2.900V21H9z"/>', play: '<path d="M7 4.500v15L19.500 12z"/>' };
const fill = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${solid[n]}</svg>`;
const out = (u) => `href="${u}" target="_blank" rel="noopener"`;
const url = (p) => `/work/${p.id}/`;

// The eye next to the visit counter blinks: the upper lid comes down over the iris, once, then twice
const eye = (() => {
  const o = 'M2 10Q14-3 26 10', c = 'M2 10Q14 22 26 10', seq = [[0, o], [0.31, c], [0.41, c], [1, o]];
  const blink = (end) => `<animate attributeName="d" begin="indefinite" dur=".302s" keyTimes="${seq.map((x) => x[0]).join(';')}" values="${seq.map((x) => x[1] + end).join(';')}"/>`;
  return `<svg class="eye" viewBox="0 0 28 20" aria-hidden="true"><clipPath id="lids"><path d="${o}Q14 23 2 10z">${blink('Q14 23 2 10z')}</path></clipPath><g clip-path="url(#lids)"><circle cx="14" cy="9.800" r="4.600"/></g><path d="M2 10Q14 23 26 10"/><path d="${o}">${blink('')}</path></svg>`;
})();

/* ---------- pictures ---------- */
// bay: the sea road by day. ice: the penguins by night. field: the rider. All with a see-through sky, so the colour behind them is the page's own
const set = (n, w, ext) => w.map((x) => `/assets/${n}-${x}.${ext} ${x}w`).join(', ');
// phones see them from further away, with more ground in front (src/far.py)
const SCENE = { bay: { f: 'bay-clean', far: 'bay-far', r: [2378, 936], avif: 1, alt: 'Blue ink drawing of a sea road along a bay, with a palm tree and a car driving by' }, ice: { f: 'ice-night', far: 'night-far', avif: 2, r: [2574, 644], alt: 'Blue ink drawing of penguins on the ice in the moonlight' }, blue: { f: 'ice-blue', far: 'blue-far', avif: 2, r: [2574, 644], alt: 'Drawing of penguins on the ice, in cream and royal blue' } };
const scene = (n, cls) => { const s = SCENE[n], f = '/assets/scene/' + s.f, far = '/assets/scene/' + s.far; return `<picture class="scene ${cls}">${s.avif ? `<source media="(max-width:699px) and (min-height:521px)" type="image/avif" srcset="${far}.avif">` : ''}<source media="(max-width:699px) and (min-height:521px)" type="image/webp" srcset="${far}.webp">${s.avif === 1 ? `<source type="image/avif" srcset="${f}.avif">` : ''}<img src="${f}.webp" alt="${s.alt}" width="${s.r[0]}" height="${s.r[1]}" decoding="async" loading="lazy"></picture>`; };

/* ---------- the films and their landscapes ---------- */
// what goes with the big film: how long it is, the words above it, and the papers that fly out of it (src/films/export.py)
const PLAY = Object.fromEntries(PROJECTS.map((p) => [p.id, JSON.parse(read(root, `assets/films/v5/${p.id}.json`))]));
// which parts of its film show the steps of a project: one, or from one to another
const STEP = { 'ic-invoice-desk': [1, 2, 3, 4, 5, 6], 'sap-journal-poster': [1, [2, 3], [4, 5], 6], 'bank-statement-standardiser': [2, 3, 4, 5, [6, 7]], 'close-suite': [1, 2, 3, 4, [5, 6]] };
const step = (p, k) => { const s = [STEP[p.id][k]].flat(), { say } = PLAY[p.id]; return ` data-a="${say[s[0]].t}" data-z="${say[s.at(-1) + 1].t}"`; };
// the first picture ends in a crest of its own ground, and on that ground the next words stand
const RIDGE = `<svg class="ridge" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path class="land" d="M0 46.8Q40 44.4 60 42.6Q80 40.9 100 38.7Q120 36.5 140 34.4Q160 32.2 180 30.8Q200 29.4 220 29.3Q240 29.2 260 30.4Q280 31.6 300 33.6Q320 35.6 340 37.7Q360 39.7 380 41.4Q400 43.0 420 44.1Q440 45.1 460 46.0Q480 46.8 500 47.8Q520 48.8 540 50.0Q560 51.3 580 52.7Q600 54.2 620 55.3Q640 56.4 660 56.8Q680 57.3 700 57.0Q720 56.8 740 56.2Q760 55.6 780 55.2Q800 54.8 820 54.9Q840 55.0 860 55.5Q880 56.0 900 56.6Q920 57.2 940 57.5Q960 57.9 980 57.8Q1000 57.7 1020 57.5Q1040 57.3 1060 57.4Q1080 57.5 1100 58.2Q1120 58.8 1140 60.0Q1160 61.2 1180 62.4L1200 63.7V101H0Z"/><g><path d="M0 46.8Q40 44.4 60 42.6Q80 40.9 100 38.7Q120 36.5 140 34.4Q160 32.2 180 30.8Q200 29.4 220 29.3Q240 29.2 260 30.4Q280 31.6 300 33.6Q320 35.6 340 37.7Q360 39.7 380 41.4Q400 43.0 420 44.1Q440 45.1 460 46.0Q480 46.8 500 47.8Q520 48.8 540 50.0Q560 51.3 580 52.7Q600 54.2 620 55.3Q640 56.4 660 56.8Q680 57.3 700 57.0Q720 56.8 740 56.2Q760 55.6 780 55.2Q800 54.8 820 54.9Q840 55.0 860 55.5Q880 56.0 900 56.6Q920 57.2 940 57.5Q960 57.9 980 57.8Q1000 57.7 1020 57.5Q1040 57.3 1060 57.4Q1080 57.5 1100 58.2Q1120 58.8 1140 60.0Q1160 61.2 1180 62.4L1200 63.7" class="edge"/><path d="M0 54.5Q60 49.1 90 45.4Q120 41.6 150 38.7Q180 35.8 210 35.9Q240 36.1 270 39.0Q300 41.9 330 45.2Q360 48.4 390 50.2Q420 51.9 450 52.5Q480 53.2 510 54.4Q540 55.6 570 58.0Q600 60.3 630 62.4Q660 64.5 690 64.8Q720 65.2 750 64.2Q780 63.2 810 62.5Q840 61.7 870 62.0Q900 62.2 930 62.9Q960 63.6 990 64.1Q1020 64.5 1050 65.0Q1080 65.5 1110 66.6Q1140 67.8 1170 69.1L1200 70.5" stroke-dasharray="101 27 125 75 63 25 41 16" stroke-dashoffset="120" opacity="0.52"/><path d="M0 59.8Q60 55.2 90 52.4Q120 49.7 150 47.8Q180 45.9 210 46.1Q240 46.4 270 48.4Q300 50.5 330 52.9Q360 55.2 390 56.9Q420 58.6 450 60.2Q480 61.8 510 64.1Q540 66.5 570 68.9Q600 71.3 630 72.3Q660 73.2 690 72.3Q720 71.4 750 70.1Q780 68.9 810 69.1Q840 69.2 870 70.7Q900 72.1 930 73.2Q960 74.3 990 74.1Q1020 73.9 1050 73.4Q1080 72.8 1110 73.5Q1140 74.1 1170 75.8L1200 77.5" stroke-dasharray="164 51 39 42 157 82 116 49" stroke-dashoffset="162" opacity="0.43"/><path d="M0 69.9Q60 66.1 90 62.8Q120 59.6 150 56.9Q180 54.1 210 54.0Q240 53.9 270 56.5Q300 59.1 330 62.4Q360 65.7 390 68.2Q420 70.6 450 72.1Q480 73.7 510 75.1Q540 76.6 570 77.9Q600 79.3 630 79.9Q660 80.5 690 80.2Q720 80.0 750 79.9Q780 79.8 810 80.5Q840 81.2 870 82.0Q900 82.8 930 82.6Q960 82.4 990 81.6Q1020 80.8 1050 80.9Q1080 81.1 1110 83.0Q1140 84.9 1170 87.3L1200 89.7" stroke-dasharray="51 47 78 17 188 47 93 38" stroke-dashoffset="104" opacity="0.34"/><path d="M0 81.1Q60 74.6 90 70.7Q120 66.8 150 64.9Q180 63.0 210 64.4Q240 65.9 270 69.4Q300 73.0 330 75.9Q360 78.9 390 80.1Q420 81.3 450 82.0Q480 82.6 510 84.1Q540 85.7 570 87.9Q600 90.2 630 91.6Q660 93.0 690 92.8Q720 92.6 750 91.8Q780 91.0 810 90.7Q840 90.5 870 90.8Q900 91.2 930 91.6Q960 91.9 990 92.2Q1020 92.5 1050 93.4Q1080 94.3 1110 96.0Q1140 97.6 1170 98.8L1200 100.0" stroke-dasharray="103 51 184 61 46 57 123 78" stroke-dashoffset="102" opacity="0.26"/><path d="M0 89.8Q60 84.1 90 81.4Q120 78.8 150 77.9Q180 77.1 210 78.6Q240 80.1 270 82.6Q300 85.2 330 87.1Q360 89.1 390 90.3Q420 91.5 450 93.3Q480 95.0 510 97.6Q540 100.2 570 102.4Q600 104.6 630 104.8Q660 105.1 690 103.7Q720 102.4 750 101.4Q780 100.4 810 101.1Q840 101.7 870 103.2Q900 104.7 930 105.4Q960 106.1 990 105.8Q1020 105.5 1050 105.5Q1080 105.4 1110 106.5Q1140 107.6 1170 109.0L1200 110.5" stroke-dasharray="69 45 145 49 46 84 100 14" stroke-dashoffset="123" opacity="0.17"/><path d="M0 103.4Q60 98.5 90 95.4Q120 92.4 150 90.8Q180 89.3 210 90.4Q240 91.5 270 94.4Q300 97.3 330 100.2Q360 103.0 390 105.1Q420 107.1 450 108.8Q480 110.5 510 112.2Q540 113.9 570 114.9Q600 116.0 630 115.8Q660 115.7 690 115.2Q720 114.6 750 114.9Q780 115.2 810 116.3Q840 117.4 870 118.1Q900 118.8 930 118.2Q960 117.6 990 116.9Q1020 116.1 1050 116.8Q1080 117.5 1110 119.8Q1140 122.1 1170 124.1L1200 126.1" stroke-dasharray="170 53 154 38 129 68 177 50" stroke-dashoffset="134" opacity="0.10"/></g></svg>`;
const WIDE = '(min-width:1024px),(min-width:560px) and (max-height:520px)';
const land = (p) => `<div class="wi" aria-hidden="true">${['', 'n'].map((n) => { const f = `/assets/w-${p.id}`; return `<picture class="${n ? 'nt' : 'dy'}"><source media="${WIDE}" type="image/avif" srcset="${f}-w${n}.avif"><source media="${WIDE}" srcset="${f}-w${n}.webp"><source type="image/avif" srcset="${f}-p${n}.avif"><img src="${f}-p${n}.webp" alt="" loading="lazy" decoding="async"></picture>`; }).join('')}</div>`;
const strip = (id) => `<span class="rl" aria-hidden="true">${['', 'n'].map((n) => `<picture class="${n ? 'nt' : 'dy'}"><source type="image/avif" srcset="/assets/r-${id}${n}.avif"><img src="/assets/r-${id}${n}.webp" alt="" width="940" height="200" loading="lazy" decoding="async"></picture>`).join('')}</span>`;
const goTo = (p) => `<div class="cta">${p.demo ? `<a class="btn" href="${p.demo}">Live demo</a>` : TRY[p.id] ? `<a class="btn" href="${url(p)}#try">${TRY[p.id]}</a>` : ''}<a class="${p.demo || TRY[p.id] ? 'lnk' : 'btn'}" href="${url(p)}">Full story</a><a class="lnk" data-repo="${p.repo || ''}" hidden ${out(GITHUB + '/' + (p.repo || ''))}>Code</a></div>`.replace(/<a class="lnk" data-repo=""[^>]*>Code<\/a>/, '');
// a film is a laptop screen, as wide as the phone: a tap shows it on the whole screen, the button in its corner turns the sound on
const film = (p, first) => `<div class="film" data-film="/assets/films/v5/${p.id}" data-play="${esc(JSON.stringify(PLAY[p.id]))}"><img src="/assets/films/v5/${p.id}.webp" alt="Film about ${esc(p.title)}. ${esc(PLAY[p.id].say.map((x) => x.h + ': ' + x.s).join(' '))}" width="1280" height="720" decoding="async"${first ? '' : ' loading="lazy"'}><button type="button" class="wide1" aria-label="Show the film about ${esc(p.title)} on the whole screen, with sound"><span aria-hidden="true">${fill('play')}</span></button><button type="button" class="lsc" aria-label="Watch the film about ${esc(p.title)} in landscape">${ln('turn')}</button><button type="button" class="snd" aria-pressed="false" aria-label="Sound of the film about ${esc(p.title)}">${ln('mute')}${ln('loud')}</button></div>`;
const marks = (p, first) => { const f = PLAY[p.id]; return `<div class="marks" role="group" aria-label="Parts of the film">${f.say.map((x, i) => `<button type="button"${first ? '' : ' tabindex="-1"'} style="flex-grow:${((f.say[i + 1] || { t: f.dur }).t - x.t).toFixed(1)}" aria-label="${esc((x.n ? 'Step ' + x.n + ': ' : '') + x.h)}"><i></i></button>`).join('')}</div>`; };
// a project in its landscape: its words in the sky, its film on the ground, and room in between for the papers
const panel = (p, { head, id = '', data = '', cta, first }) => `class="front w${PROJECTS.indexOf(p)}${id ? ' post' : ''}"${id}>
  <div class="prj"${data}>
    <header>${head}<div class="tell"><p>${esc(p.lead)}</p></div></header>
    <div class="fw">${land(p)}${film(p, first)}${marks(p, first)}</div>
    <div class="pac"><p class="made">${esc(p.made)}</p>${cta}</div>
  </div>`;
const front = (p) => `<section aria-label="${esc(p.title)}" ${panel(p, { first: true, head: `<a class="up" href="/#job-${p.id}">${ln('back')}All automations</a><h1>${p.title}</h1>`, cta: `<div class="cta">${p.demo ? `<a class="btn" href="${p.demo}">Open the live demo</a>` : TRY[p.id] ? `<a class="btn" href="#try">${TRY[p.id]}</a>` : '<a class="btn" href="#how">How it works</a>'}${p.demo && TRY[p.id] ? `<a class="lnk" href="#try">${TRY[p.id]}</a>` : '<button class="lnk" data-act="link">Copy the link</button>'}${p.repo ? `<a class="lnk" data-repo="${p.repo}" hidden ${out(GITHUB + '/' + p.repo)}>Code</a>` : ''}</div>` })}
</section>`;
const bars = (t) => `<figure class="scale"><dl>${t.rows.map(([who, what, share, sure], i) => `<div${i ? ' class="now2"' : ''}><dt>${who}</dt><dd>${what}</dd><i style="--w:${(share * 100).toFixed(2)}%${sure ? `;--s:${sure * 100}%` : ''}"></i></div>`).join('')}</dl><figcaption>${esc(t.note)}</figcaption></figure>`;

/* ---------- the frame of every page ---------- */
const NAV = [['home', 'Home'], ['work', 'Automations'], ['process', 'Process'], ['experience', 'Experience'], ['contact', 'Contact']];
const data = JSON.stringify({ site: SITE, email: EMAIL, linkedin: LINKEDIN, github: GITHUB, projects: PROJECTS.map((p) => ({ id: p.id, title: p.title, short: p.short, repo: p.repo || '', words: [...p.tools, p.where, p.status, p.lead, ...p.steps.map((s) => s[0]), ...p.log.map((l) => l[0])].join(' ') })) }).replace(/</g, '\\u003c');
// before the first paint: the saved theme, the light mode of slow phones, and the right picture on its way. All three pictures are lazy, so the two that nobody sees are not loaded
const early = (home) => `try{var d=document,r=d.documentElement;r.classList.add('js');var t=localStorage.getItem('themePref')||'light';if(t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches))r.dataset.theme='dark';if(t==='blue'){r.dataset.theme='dark';r.dataset.tone='blue'}var c=navigator.connection;if((navigator.deviceMemory||8)<=2||+localStorage.getItem('lite')>Date.now()-6048e5||(c&&c.saveData))r.classList.add('lite')}catch(e){}${home ? `!function(){var d=document.documentElement.dataset,n=d.theme==='dark',b=d.tone==='blue',f=innerWidth<700&&innerHeight>520,w=n&&!f?'webp':'avif',l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/'+w;l.setAttribute('fetchpriority','high');l.href='/assets/scene/'+(f?(b?'blue':n?'night':'bay')+'-far':b?'ice-blue':n?'ice-night':'bay-clean')+'.'+w;document.head.append(l)}()` : ''}`;
const links = `<ul class="links"><li><a ${out(GITHUB)}>${fill('github')}GitHub</a></li><li><a ${out(LINKEDIN)}>${fill('linkedin')}LinkedIn</a></li><li><a href="mailto:${EMAIL}">${ln('mail')}Email</a></li><li><a href="/resume/">${ln('doc')}Resume</a></li></ul>`;

const sizes = {};
const page = ({ file, title, desc, image, main, kind = 'website', extra = '', robots = '', at = '' }) => {
  const link = SITE + '/' + file.replace(/index\.html$/, ''), sec = (id) => (at === 'home' ? ` data-sec="${id}"` : '');
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${robots ? `<meta name="robots" content="${robots}">\n` : `<link rel="canonical" href="${link}">\n`}<meta name="theme-color" content="${at === 'home' ? '#fae7cf' : '#ffffff'}">
<meta property="og:type" content="${kind}"><meta property="og:site_name" content="Md Mojahid"><meta property="og:url" content="${link}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon-192.png"><link rel="apple-touch-icon" href="/assets/icon-192.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/commissioner-display.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/commissioner.woff2" as="font" type="font/woff2" crossorigin>
<script>${early(at === 'home')}</script>
<style>/*css*/</style>
<script type="module" src="${app}"></script>
<script type="speculationrules">{"prefetch":[{"where":{"or":[{"href_matches":"/work/*"},{"href_matches":"/resume/"},{"href_matches":"/"}]},"eagerness":"moderate"}]}</script>${extra}
</head>
<body${at === 'home' ? ' class="at-home"' : ''}>
<a class="skip" href="#main">Skip to the content</a>
<div class="page">
<i id="start" aria-hidden="true"></i>
<header class="top">
  <button class="me" id="mm" aria-label="About Md Mojahid" aria-haspopup="dialog" aria-expanded="false" aria-controls="pcard"><img src="/assets/face.webp" alt="" width="37" height="37"><svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.250"/><circle class="far" cx="24" cy="24" r="22.250" pathLength="100"/></svg><i aria-hidden="true"></i></button>
  <a class="brand" href="/">Md Mojahid</a>
  <nav class="nav" aria-label="Main">${NAV.slice(1).map(([id, t]) => `<a href="/#${id}"${sec(id)}${at === 'work' && id === 'work' ? ' class="act"' : ''}>${t}</a>`).join('')}<a href="/resume/"${at === 'resume' ? ' class="act"' : ''}>Resume</a></nav>
  <button class="ib sbtn" id="sopen" aria-label="Search the site">${ln('search')}<span>Search</span></button>
  <button class="ib theme" id="theme" aria-label="Next theme: day, night or blue"><svg class="ln moon" viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/></svg><svg class="ln inkd" viewBox="0 0 24 24"><path d="M12 3.200c3.900 4.700 6.300 7.900 6.300 11.300a6.300 6.300 0 0 1-12.600 0C5.700 11.100 8.100 7.900 12 3.200z"/><path d="M9 14.800a3.100 3.100 0 0 0 2.700 2.900"/></svg><svg class="ln sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/></svg></button>
  <button class="ib burger" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
</header>
<nav class="pop menu" id="menu" aria-label="Sections">
  ${NAV.map(([id, t]) => `<a class="mi" href="/#${id}"${sec(id)}>${t}</a>`).join('\n  ')}
  <a class="mi" href="/resume/">Resume</a>
  <div class="mfoot"><div class="seg" role="group" aria-label="Theme"><button data-theme-set="auto">Auto</button><button data-theme-set="light">Day</button><button data-theme-set="dark">Night</button><button data-theme-set="blue">Blue</button></div><button class="mwide" data-act="copy">Copy email</button></div>
</nav>
<div class="pop pcard" id="pcard" role="dialog" aria-label="About Md Mojahid">
  <div class="pc-top"><img src="/assets/face.webp" alt="" width="72" height="72" loading="lazy"><div><b>Md Mojahid</b><span>Senior Associate, <i class="nb">Record to Report</i></span></div></div>
  <p class="pc-greet" id="greet">Hello from Kolkata</p>
  <ul class="pc-meta"><li>${ln('pin')}<span>Kolkata, India</span></li><li>${ln('time')}<span id="pctime">Local time</span></li><li>${ln('pulse')}<span>Building something</span></li><li>${ln('bag')}<span>Open to roles in finance and automation</span></li></ul>
  <div class="pc-links"><a ${out(LINKEDIN)} aria-label="LinkedIn">${fill('linkedin')}</a><a ${out(GITHUB)} aria-label="GitHub">${fill('github')}</a><button data-act="copy" aria-label="Copy email">${ln('mail')}</button></div>
  <div class="pc-act"><button class="btn o" data-act="vcard">Save contact</button><a class="btn" href="/#contact">Say hello</a></div>
</div>
${main}
<footer class="foot"><span>© 2026 Md Mojahid. Updated December 2026.</span><span>Illustrations by Yasir Noori</span></footer>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="pal" id="keys" hidden><div class="pbox" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" tabindex="-1"><ul class="keys"><li><span>Search</span><span><kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd></span></li><li><span>Day, night or blue</span><kbd>T</kbd></li><li><span>Next or previous project</span><span><kbd>Right</kbd> <kbd>Left</kbd></span></li><li><span>This list</span><kbd>?</kbd></li><li><span>Close</span><kbd>Esc</kbd></li></ul></div></div>
<div class="pal" id="pal" hidden><div class="pbox" role="dialog" aria-modal="true" aria-label="Search" tabindex="-1"><div class="psearch">${ln('search')}<input id="pq" type="text" placeholder="Search the site" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="pres" aria-label="Search"><button type="button" class="pclose" id="pclose">Close</button></div><div class="pchips" id="pchips" role="group" aria-label="Narrow the results"></div><ul class="pres" id="pres" role="listbox" aria-label="Results"></ul><div class="pfoot"><span id="pcount"></span><span><span class="kk"><kbd>Up</kbd> <kbd>Down</kbd> to move, <kbd>Enter</kbd> to open</span></span></div></div></div>
<script type="application/json" id="data">${data}</script>
</body>
</html>
`;
  const mine = only(css, html).replace('var(--art)', () => ART);
  write(file, html.replace('/*css*/', () => mine));
  sizes[file] = mine.length;
};

/* ---------- the films, one under the other, as in a feed ---------- */
const feed = (list) => `<div class="feed">${list.map((p) => `
  <article ${panel(p, { id: ` id="job-${p.id}"`, head: `<h3><a href="${url(p)}">${p.title}</a></h3>`, cta: goTo(p) })}
  </article>`).join('')}
</div>`;
const rosette = (() => { const R = 480, out = []; for (let k = 0; k < 13; k++) { const p = []; for (let i = 0; i <= 360; i += 2) { const t = (i * Math.PI) / 180, q = R * (0.3 + 0.7 * (k / 12)) * (1 + 0.17 * Math.cos(11 * t + k * 0.36)) * 0.85; p.push((500 + q * Math.cos(t)).toFixed(0) + ' ' + (500 + q * Math.sin(t)).toFixed(0)); } out.push('M' + p.join('L') + 'z'); } return `<svg class="rose" viewBox="0 0 1000 1000" aria-hidden="true"><path d="${out.join('')}"/></svg>`; })();

/* ---------- home ---------- */
// 49 little pages, seven by seven. Their layouts are invented: the real ones belong to the client
const pages49 = (() => {
  const b = (x, y, w, h = 3, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
  const kinds = [
    b(7, 14, 40, 6) + b(7, 24, 28, 6) + b(7, 40, 20, 2.5, 0.5),                                                                        // a cover
    b(6, 6, 24, 3.5) + [0, 1, 2, 3, 4].map((i) => b(6, 14 + i * 6, 5, 3) + b(14, 14 + i * 6, 16 + ((i * 5) % 9), 3, 0.55) + b(42, 14 + i * 6, 5, 3) + b(50, 14 + i * 6, 14 + ((i * 7) % 9), 3, 0.55)).join(''),   // contents
    b(6, 6, 30, 3.5) + [0, 1, 2, 3].map((i) => b(6, 14 + i * 8, 16, 6) + b(26, 14.5 + i * 8, 44, 2, 0.55) + b(26, 18 + i * 8, 30 + ((i * 9) % 13), 2, 0.55)).join(''),        // terms
    b(6, 6, 22, 3.5) + [0, 1].map((i) => [0, 1].map((j) => b(6 + i * 35, 14 + j * 16, 31, 4) + b(6 + i * 35, 20 + j * 16, 28, 2, 0.5) + b(6 + i * 35, 24 + j * 16, 22, 2, 0.5)).join('')).join(''),       // four boxes
    b(6, 6, 26, 3.5) + b(6, 13, 66, 4) + [0, 1, 2, 3, 4].map((i) => b(6, 20 + i * 5, 14, 2, 0.55) + b(26, 20 + i * 5, 18, 2, 0.55) + b(52, 20 + i * 5, 12, 2, 0.55)).join(''),            // a table
    b(6, 6, 20, 3.5) + [0, 1, 2, 3].map((i) => b(6 + i * 17.500, 20, 13, 9) + (i < 3 ? b(19 + i * 17.500, 24, 4.500, 1.5, 0.6) : '')).join('') + b(6, 34, 40, 2, 0.5) + b(6, 38, 52, 2, 0.5),            // a flow
    b(6, 6, 28, 3.5) + b(6, 14, 38, 2, 0.55) + b(6, 18, 42, 2, 0.55) + b(6, 22, 34, 2, 0.55) + b(6, 26, 40, 2, 0.55) + b(54, 14, 18, 24, 0.8)                                       // text and a note
  ];
const order = [0, 1, 2, 2, 2, 7, 5, 6, 3, 7, 4, 3, 6, 7, 5, 5, 4, 6, 7, 3, 4, 4, 6, 7, 2, 5, 3, 7, 4, 6, 6, 7, 5, 3, 4, 7, 2, 4, 6, 7, 3, 5, 4, 7, 6, 2, 2, 4, 3];
  kinds.push(b(20, 19, 42, 5).replace('/>', ' fill="#fbe9d2"/>') + b(30, 28, 22, 2.5).replace('/>', ' fill="#fbe9d2" opacity=".6"/>'));
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 656 46" preserveAspectRatio="none" fill="#0a36b8">${kinds.map((k, i) => `<g transform="translate(${i * 82})">${k}</g>`).join('')}</svg>`, r = (i, n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  // their picture stands in the style sheet once, not in every one of the forty-nine
  ART = `url("data:image/svg+xml,${encodeURIComponent(art).replace(/'/g, '%27')}")`;
  // where each one lies before it is sorted: anywhere, at any angle, but always the same
  return `<div class="pages" id="pages" role="img" aria-label="Forty-nine small pages in seven rows">${order.map((k, i) => `<i class="pg${k === 7 ? ' b' : ''}" style="--i:${i};--k2:${k};--x:${Math.round((r(i, 1) - 0.5) * 300 - (i % 7 - 3) * 22)}px;--y:${Math.max(-34 * Math.floor(i / 7) - 6, Math.round((r(i, 2) - 0.5) * 190 - (Math.floor(i / 7) - 3) * 14))}px;--r:${Math.round((r(i, 3) - 0.5) * 110)}deg"></i>`).join('')}</div>`;
})();
const plus = '<i class="plus" aria-hidden="true"></i>';
const row = (title, when, more, land) => `<details class="row"><summary>${strip(land)}<h3>${title}</h3><span class="when">${when}</span>${plus}</summary><div class="more">${strip(land)}${more}</div></details>`;
const role = (r, i) => row(r.title, `${r.at}, ${r.when}`, r.parts.map(([h, li]) => `${h ? `<h4>${h}</h4>` : ''}<ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join(''), ['ic-invoice-desk', 'close-suite'][i]);

page({
  file: 'index.html', at: 'home', image: '/assets/og/home.jpg',
  title: 'Md Mojahid, finance automation',
  desc: 'I close the books, then automate the close. Record to Report at Genpact, with automations in SAP, Excel VBA, Power Query and Google Apps Script.',
  extra: `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Md Mojahid', jobTitle: 'Senior Associate, Record to Report', worksFor: { '@type': 'Organization', name: 'Genpact' }, address: { '@type': 'PostalAddress', addressLocality: 'Kolkata', addressCountry: 'IN' }, email: 'mailto:' + EMAIL, url: SITE, sameAs: [LINKEDIN, GITHUB] })}</script>`,
  main: `<main id="main">
<section class="poster" id="home" aria-label="Introduction">
  <div class="words">
    <h1 class="vh">Md Mojahid</h1>
    <h2>I close the books, <br>then automate the close.</h2>
    <p class="who">Finance automation, Record to Report</p>
    <p class="now"><i></i><span class="vh">Building something</span><span class="rot" id="rot" aria-hidden="true">Building something</span><span class="views" id="views" hidden title="Site views">${eye}<b id="vcount">0</b></span></p>
    <div class="cta"><a class="btn" href="mailto:${EMAIL}">Say hello</a><button class="btn o" data-act="copy">Copy email</button></div>
  </div>
  <div class="world">
    <i class="disc" aria-hidden="true"></i><i class="stars" aria-hidden="true"></i>
    <i class="gull" aria-hidden="true"><i><svg viewBox="0 0 28 10"><path d="M2 7Q8 0 14 6Q20 0 26 7"/></svg></i></i><i class="gull" aria-hidden="true"><i><svg viewBox="0 0 28 10"><path d="M2 7Q8 0 14 6Q20 0 26 7"/></svg></i></i><i class="gull" aria-hidden="true"><i><svg viewBox="0 0 28 10"><path d="M2 7Q8 0 14 6Q20 0 26 7"/></svg></i></i>
    ${scene('bay', 'day')}
    ${scene('ice', 'night')}
    ${scene('blue', 'blue')}
    <canvas class="water" aria-hidden="true"></canvas>
    <div class="av" role="img" aria-label="Avatar of Md Mojahid"><img src="/assets/av-man.webp" alt="" width="512" height="552" fetchpriority="high" decoding="async"></div>
  </div>
  ${RIDGE}
</section>
<section class="thought" id="thought" aria-label="How I think">
  ${rosette}
  <div><p class="th1">Somewhere between curiosity and frustration, I usually find a question worth following:</p>
  <p class="th2">why does this work the way it does, and what would it look like if it were different?</p>
  <p class="th3">I follow that question until the idea becomes something I can actually build.</p></div>
</section>
<section class="about" aria-label="About">
  <div><p><b>Senior Associate in Record to Report at Genpact.</b> <span id="clock">Based in Kolkata.</span></p>${links}</div>
</section>
<section class="work" id="work" aria-labelledby="h-work">
  <div class="lead"><h2 id="h-work">Each one started as something I did by hand</h2><p>One is in use, one is delivered, one is in testing and one is in progress.</p></div>
${feed(PROJECTS)}
</section>
<section class="ref" id="process" aria-labelledby="h-process">
  <div><h2 id="h-process">49 pages, so nobody has to guess</h2><p>Before I automate a process I learn how it really works, and I write it down. For a global life sciences client I wrote the reference for the close and the reconciliations, for a team of 25 in the middle of a transition.</p><p class="small">The document belongs to the client, so only an outline is drawn here.</p></div>
  ${pages49}
</section>
<section class="life" id="experience" aria-labelledby="h-life">
  <h2 id="h-life">Experience</h2>
  <div>${ROLES.map(role).join('')}
  ${row('Education', 'M.Com and B.Com (Honours), both Grade A', EDUCATION.map((e) => `<p><b>${e.title}</b><br>${e.college}, ${e.at}<br>${e.when}, ${e.grade}</p>`).join(''), 'bank-statement-standardiser')}
  ${row('Toolkit', 'SAP, BlackLine, VBA, Power Query, Apps Script', TOOLKIT.map(([h, l]) => `<p><b>${h}</b><br>${l.map((c) => (Array.isArray(c) ? `<a href="/work/${c[1]}/">${c[0]}</a>` : esc(c))).join(', ')}</p>`).join(''), 'sap-journal-poster')}</div>
</section>
<section class="contact" id="contact" aria-labelledby="h-contact">
  <div class="say2"><h2 id="h-contact">Have a close that still runs on copy and paste?</h2><p>Open to roles in finance and automation. Based in Kolkata, open to relocation and remote work.</p><a class="em" href="mailto:${EMAIL}">${EMAIL}</a><div class="cta"><button class="btn o" data-act="vcard">Save contact</button><button class="lnk" data-act="share">Share this site</button></div></div>
  ${['field', 'field-n'].map((n) => `<picture class="${n === 'field' ? 'dy' : 'nt'}"><source type="image/avif" srcset="${set(n, [900, 1400, 2046], 'avif')}" sizes="(max-width:699px) 190vw, 100vw"><img src="/assets/${n}-1400.webp" srcset="${set(n, [900, 1400, 2046], 'webp')}" sizes="(max-width:699px) 190vw, 100vw" alt="Blue ink illustration of a rider crossing a wheat field by the sea" width="2046" height="701" decoding="async" loading="lazy"></picture>`).join('')}
</section>
</main>`
});

/* ---------- project pages ---------- */
const example = (id) => {
  const e = EXAMPLES[id], cls = (i, c) => [e.num.includes(i) ? 'n' : '', e.code.includes(i) ? 'k' : '', (e.head[i] + c).length > 20 ? 'lg' : ''].filter(Boolean).join(' ');
  return `<p>${esc(e.cap)}</p><div class="ex"><table><thead><tr>${e.head.map((h, i) => `<th${e.num.includes(i) ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${e.rows.map((r) => `<tr>${r.map((c, i) => `<td data-h="${esc(e.head[i])}"${cls(i, c) ? ` class="${cls(i, c)}"` : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>${esc(e.res)}</p>`;
};
const { DEMO } = await import('./demos.mjs');
PROJECTS.forEach((p, i) => {
  const next = PROJECTS[(i + 1) % PROJECTS.length], prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length];
  const secs = [
    ['problem', 'The problem', p.problem.map((t) => `<p>${esc(t)}</p>`).join('') + (p.time ? bars(p.time) : '')],
    ['how', 'How it works', `<ol class="steps"${p.steps.length > 4 ? ' style="--c:3"' : ''}>${p.steps.map(([b, s], k) => `<li><button type="button" class="shot"${step(p, k)} aria-label="Play step ${k + 1}, ${esc(b)}"><picture><source type="image/avif" srcset="/assets/films/v5/${p.id}-${k + 1}.avif"><img src="/assets/films/v5/${p.id}-${k + 1}.webp" alt="" width="720" height="405" loading="lazy" decoding="async"></picture><span>${fill('play')}</span></button><h3><i>${k + 1}</i>${esc(b)}</h3><p>${esc(s)}</p></li>`).join('')}</ol>`],
    ...(DEMO[p.id] ? [['try', HEAD[p.id], DEMO[p.id]({ fill, read, here })]] : []),
    ['example', 'An example', example(p.id)],
    ['rules', 'The rules it keeps', `<div class="rules">${p.rules.map(([b, s]) => `<div><h3>${esc(b)}</h3><p>${esc(s)}</p></div>`).join('')}</div>`],
    ['log', 'What broke on the way', `<div class="log">${p.log.map(([t, a, b, c], k) => `<details><summary><h3>${esc(t)}</h3>${plus}</summary><div><p>${esc(a)} ${esc(b)}</p><p><b>What I did:</b> ${esc(c)}</p></div></details>`).join('')}</div>`],
    ['code', 'The code', p.repo ? `<p>${esc(p.code)}</p><div class="cta"><a class="btn" data-repo="${p.repo}" hidden ${out(GITHUB + '/' + p.repo)}>${fill('github')}Read it on GitHub</a></div>` : '<p>I built this one in my previous role, so its code is not public. The film and the example show what it did.</p>']
  ];
  page({
    file: `work/${p.id}/index.html`, at: 'work', kind: 'article', image: `/assets/og/${p.id}.jpg`,
    title: `${p.title}, by Md Mojahid`, desc: p.lead + ' ' + p.short,
    main: `<main id="main" class="case">
${front(p)}
<div class="c-body"><nav class="toc" aria-label="On this page">${secs.map(([id, t]) => `<a href="#${id}" data-sec="${id}"${id === 'code' && p.repo ? ' data-soon hidden' : ''}>${t}</a>`).join('')}</nav>
<div class="c-main">${secs.map(([id, t, h]) => `<section class="sec" id="${id}"${id === 'code' && p.repo ? ' data-soon hidden' : ''} aria-labelledby="h-${id}"><h2 id="h-${id}">${t}</h2>${h}</section>`).join('\n')}</div></div>
<nav class="nextp" aria-label="Other automations"><a class="lnk" href="${url(prev)}" data-prev>Previous: ${prev.title}</a><a class="nx w${PROJECTS.indexOf(next)}" href="${url(next)}" data-next><span>Next</span><b>${next.title}</b><em>${esc(next.lead)}</em>${['', 'n'].map((n) => `<picture class="${n ? 'nt' : 'dy'}"><source type="image/avif" srcset="/assets/w-${next.id}-p${n}.avif"><img src="/assets/w-${next.id}-p${n}.webp" alt="" loading="lazy" decoding="async"></picture>`).join('')}</a></nav>
</main>`
  });
});

/* ---------- resume ---------- */
const li = (list) => `<ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>`;
page({
  file: 'resume/index.html', image: '/assets/og/home.jpg', title: 'Resume of Md Mojahid', at: 'resume',
  desc: 'Md Mojahid, Senior Associate in Record to Report. Close, reconciliations and finance automation. Ready to print or save as PDF.',
  main: `<main id="main">
<div class="cvbar"><p>One page, ready to print.</p><button class="btn" data-act="print">${ln('print')}Print or save as PDF</button></div>
<article class="sheet">
  <header><h1>Md Mojahid</h1><p>Record to Report and finance automation</p><p class="who2"><a href="mailto:${EMAIL}">${EMAIL}</a><a href="${LINKEDIN}">linkedin.com/in/md-mojahid-code</a><a href="${GITHUB}">github.com/md-mojahid-code</a><a href="${SITE}">md-mojahid-code.github.io</a><span>Kolkata, India</span></p></header>
  <section><h2>Summary</h2><p>${esc(RESUME.summary)}</p></section>
  <section><h2>Experience</h2>${RESUME.jobs.map(([t, at, when, parts]) => `<div class="job1"><h3>${t}, ${at}</h3><span>${when}</span>${parts.map(([h, l]) => `${h ? `<h4>${h}</h4>` : ''}${li(l.map(esc))}`).join('')}</div>`).join('')}</section>
  <section><h2>Automations</h2>${li(RESUME.built.map(([t, w, d]) => `<b>${t}</b> (${w}). ${esc(d)}`))}</section>
  <section class="two"><div><h2>Education</h2>${EDUCATION.map((e) => `<p><b>${e.title}</b><br>${e.at}, ${e.when}, ${e.grade}</p>`).join('')}</div><div><h2>Skills</h2>${TOOLKIT.map(([h, l]) => `<p><b>${h}:</b> ${l.map((c) => (Array.isArray(c) ? c[0] : c)).join(', ')}</p>`).join('')}</div></section>
</article>
</main>`
});

/* ---------- not found, map, app files ---------- */
page({ file: '404.html', robots: 'noindex', image: '/assets/og/home.jpg', title: 'Page not found, Md Mojahid', desc: 'This page does not exist.', main: `<main id="main" class="lost"><h1>This page went out with the tide</h1><p class="big">It does not exist, or it has a new address.</p><div class="cta"><a class="btn" href="/">Go to the home page</a><a class="lnk" href="/#work">See the automations</a></div></main>` });
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...PROJECTS.map(url), '/resume/', '/demo/ic-invoice-desk/'].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('manifest.webmanifest', JSON.stringify({ name: 'Md Mojahid, finance automation', short_name: 'Md Mojahid', start_url: '/', scope: '/', display: 'standalone', background_color: '#fae7cf', theme_color: '#fae7cf', icons: [{ src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, null, 2) + '\n');
write('sw.js', read(here, 'sw.js').replace("'__APP__'", parts.map((p) => `'/assets/${p[0]}'`).join(', ')).replace('__V__', tag(js + css)));

const kb = (f) => (fs.statSync(path.join(root, f)).size / 1024).toFixed(1) + ' KB';
['index.html', ...PROJECTS.map((p) => `work/${p.id}/index.html`), 'resume/index.html', app.slice(1)].forEach((f) => console.log(f.padEnd(52), kb(f).padStart(9), sizes[f] ? 'css ' + (sizes[f] / 1024).toFixed(1) + ' of ' + (css.length / 1024).toFixed(1) + ' KB' : ''));
