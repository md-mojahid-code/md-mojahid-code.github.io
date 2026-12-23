// Writes the whole site from src/: node src/build.mjs
// No framework. Every page is complete HTML, so it reads without scripts and every link has its own title and picture.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SITE, EMAIL, LINKEDIN, GITHUB, FIGURES, PROJECTS, EXAMPLES, ROLES, EDUCATION, TOOLKIT, RESUME } from './content.mjs';
import { ART } from './art.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const { build, transform } = await import(process.env.ESBUILD || 'esbuild').then((m) => m.default || m);
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const exists = (f) => fs.existsSync(path.join(root, f));

/* ---------- styles and scripts ---------- */
const css = (await transform(read(here, 'css/site.css') + read(here, 'css/demos.css'), { loader: 'css', minify: true, charset: 'utf8' })).code.trim();
const js = (await build({ entryPoints: [path.join(here, 'js/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none', write: false })).outputFiles[0].text;
const tag = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 8);
const app = `/assets/app.${tag(js)}.js`;
// the script of the last release stays, for visitors whose browser still holds the last page
const olds = fs.readdirSync(path.join(root, 'assets')).filter((f) => /^app\..*\.js$/.test(f) && '/assets/' + f !== app).map((f) => [f, fs.statSync(path.join(root, 'assets', f)).mtimeMs]).sort((a, b) => b[1] - a[1]);
olds.slice(1).forEach(([f]) => fs.unlinkSync(path.join(root, 'assets', f)));
write(app.slice(1), js);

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
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>', back: '<path d="M15 5l-7 7 7 7"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', chev: '<path d="m6 9 6 6 6-6"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>', work: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14h4"/>', doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>', bag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  pin: '<path d="M12 21s-7-6.200-7-11.500A7 7 0 0 1 19 9.500C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pulse: '<path d="M4 12h3l3-7 4 14 3-7h3"/>', eye: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.500-4 4.500-6 8-6s6.500 2 8 6"/><path d="M19 3v6M16 6h6"/>', share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>', screen: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>', print: '<path d="M7 8V3h10v5M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3"/><path d="M7 14h10v7H7z"/>'
};
const ln = (n) => `<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const solid = { github: '<path d="M12 2a10 10 0 0 0-3.200 19.500c.5.1.7-.2.7-.5v-1.700c-2.800.6-3.400-1.300-3.400-1.300-.4-1.200-1.100-1.500-1.100-1.500-.9-.6.1-.6.1-.6 1 .1 1.500 1 1.500 1 .9 1.500 2.400 1.100 2.900.8.1-.7.4-1.100.6-1.300-2.200-.3-4.600-1.100-4.600-5a3.900 3.900 0 0 1 1-2.700c-.1-.3-.4-1.300.1-2.700 0 0 .9-.3 2.800 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.700a3.900 3.900 0 0 1 1 2.700c0 3.900-2.400 4.700-4.600 5 .4.3.7.9.7 1.900V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>', linkedin: '<path d="M4.980 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM3 9h4v12H3zM9 9h3.800v1.700h.1c.5-1 1.800-2 3.800-2 4 0 4.800 2.600 4.800 6V21h-4v-5.600c0-1.300 0-3-1.900-3s-2.100 1.400-2.100 2.900V21H9z"/>', play: '<path d="M8 5v14l11-7z"/>' };
const fill = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${solid[n]}</svg>`;
const out = (u) => `href="${u}" target="_blank" rel="noopener"`;
const plate = (name, alt, w, h, pos, { first = false, sizes = '(max-width:699px) 100vw, (max-width:1090px) 95vw, 78rem' } = {}) => {
  const set = (ext) => [800, 1200, 1800].map((x) => `/assets/${name}-${x}.${ext} ${x}w`).join(', ');
  return `<div class="plate${first ? ' first' : ''}"><picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="/assets/${name}.jpg" alt="${alt}" width="${w}" height="${h}" decoding="async" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} style="object-position:${pos}"></picture></div>`;
};
const chips = (list) => `<div class="chips">${list.map((c) => (Array.isArray(c) ? `<button type="button" data-tool="${c[1]}" title="Show the projects built with it">${c[0]}</button>` : `<span>${esc(c)}</span>`)).join('')}</div>`;
const status = (p) => `<span class="tag${p.wip ? ' o' : ''}">${p.status}</span>`;
const url = (p) => `/work/${p.id}/`;

/* ---------- the frame of every page ---------- */
const NAV = [['home', 'Home', 'Profile', 'home'], ['work', 'Automations', PROJECTS.length + ' projects', 'work'], ['process', 'Process', '49 pages', 'doc'], ['experience', 'Experience', ROLES.length + ' roles', 'bag'], ['contact', 'Contact', 'Say hello', 'mail']];
const data = JSON.stringify({ site: SITE, email: EMAIL, linkedin: LINKEDIN, github: GITHUB, projects: PROJECTS.map((p) => ({ id: p.id, title: p.title, short: p.short, repo: p.repo || '', words: [...p.tools, p.where, p.status, p.lead, ...p.steps.map((s) => s[0]), ...p.log.map((l) => l[0])].join(' ') })) }).replace(/</g, '\\u003c');
const early = "try{var t=localStorage.getItem('themePref')||'light',r=document.documentElement;if(t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches))r.dataset.theme='dark';var c=navigator.connection;if((navigator.deviceMemory||8)<=2||+localStorage.getItem('lite')>Date.now()-6048e5||(c&&c.saveData))r.classList.add('lite')}catch(e){}";

const sizes = {};
const page = ({ file, title, desc, image, main, kind = 'website', extra = '', preload = '', robots = '', at = '' }) => {
  const link = SITE + '/' + file.replace(/index\.html$/, ''), sec = (id) => (at === 'home' ? ` data-sec="${id}"` : '');
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${robots ? `<meta name="robots" content="${robots}">\n` : `<link rel="canonical" href="${link}">\n`}<meta name="theme-color" content="#fbf1e1">
<meta property="og:type" content="${kind}"><meta property="og:site_name" content="Md Mojahid"><meta property="og:url" content="${link}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon-192.png"><link rel="apple-touch-icon" href="/assets/icon-192.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>${preload}
<script>${early}</script>
<style>/*css*/</style>
<script src="${app}" defer></script>
<script type="speculationrules">{"prefetch":[{"where":{"or":[{"href_matches":"/work/*"},{"href_matches":"/resume/"},{"href_matches":"/"}]},"eagerness":"moderate"}]}</script>${extra}
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<div class="page">
<i id="start" aria-hidden="true" style="position:absolute;top:0;width:1px;height:1px"></i>
<header class="top">
  <button class="me" id="mm" aria-label="About Md Mojahid" aria-haspopup="dialog" aria-expanded="false" aria-controls="pcard"><img src="/assets/av-loop-first.webp" alt="" width="36" height="36"><i aria-hidden="true"></i></button>
  <a class="brand" href="/">Md Mojahid</a>
  <nav class="nav" aria-label="Main">${NAV.slice(1).map(([id, t]) => `<a href="/#${id}"${sec(id)}${at === 'work' && id === 'work' ? ' class="act"' : ''}>${t}</a>`).join('')}</nav>
  <button class="sbtn" id="sopen" aria-label="Search the site">${ln('search')}<span>Search</span><kbd>Ctrl K</kbd></button>
  <button class="ib theme" id="theme" aria-label="Switch between light and dark"><svg class="ln moon" viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/></svg><svg class="ln sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/></svg></button>
  <button class="ib burger" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
  <span class="prog" aria-hidden="true"></span>
</header>
<nav class="pop menu" id="menu" aria-label="Sections">
  <div class="mhead">Go to</div>
  ${NAV.map(([id, t, s, i]) => `<a class="mi" href="/#${id}"${sec(id)}><span class="mic">${ln(i)}</span><span>${t}</span><small>${s}</small></a>`).join('\n  ')}
  <div class="mfoot"><span class="mlab">Theme</span><div class="seg" role="group" aria-label="Theme"><button data-theme-set="auto">Auto</button><button data-theme-set="light">Light</button><button data-theme-set="dark">Dark</button></div><button class="mwide" data-act="copy">Copy email</button></div>
</nav>
<div class="pop pcard" id="pcard" role="dialog" aria-label="About Md Mojahid">
  <div class="pc-top"><img src="/assets/av-loop-first.webp" alt="" width="60" height="60" loading="lazy"><div><b>Md Mojahid</b><span>Senior Associate, Record to Report</span></div></div>
  <p class="pc-greet" id="greet">Hello from Kolkata</p>
  <ul class="pc-meta"><li>${ln('pin')}<span>Kolkata, India</span></li><li>${ln('time')}<span id="pctime">Local time</span></li><li>${ln('pulse')}<span>Building something</span></li><li>${ln('bag')}<span>Open to roles in finance and automation</span></li></ul>
  <div class="pc-links"><a ${out(LINKEDIN)} aria-label="LinkedIn">${fill('linkedin')}</a><a ${out(GITHUB)} aria-label="GitHub">${fill('github')}</a><button data-act="copy" aria-label="Copy email">${ln('mail')}</button></div>
  <div class="pc-act"><button class="btn" data-act="vcard">Save contact</button><a class="btn dark" href="/#contact">Say hello</a></div>
</div>
${main}
<footer class="foot"><span>© 2026 Md Mojahid · Updated Dec 2026</span><span>Illustrations by Yasir Noori</span></footer>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<button class="totop" id="totop" aria-label="Back to the top">${ln('up')}</button>
<div class="pal" id="keys" hidden><div class="pbox" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" tabindex="-1"><ul class="keys"><li><span>Search</span><span><kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd></span></li><li><span>Switch theme</span><kbd>T</kbd></li><li><span>Next or previous project</span><span><kbd>→</kbd> <kbd>←</kbd></span></li><li><span>This list</span><kbd>?</kbd></li><li><span>Close</span><kbd>Esc</kbd></li></ul></div></div>
<div class="pal" id="pal" hidden><div class="pbox" role="dialog" aria-modal="true" aria-label="Search" tabindex="-1"><div class="psearch">${ln('search')}<input id="pq" type="text" placeholder="Search the site" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="pres" aria-label="Search"><button type="button" class="pclose" id="pclose">Close</button></div><div class="pchips" id="pchips" role="group" aria-label="Narrow the results"></div><ul class="pres" id="pres" role="listbox" aria-label="Results"></ul><div class="pfoot"><span id="pcount"></span><span><span class="kk"><kbd>↑</kbd> <kbd>↓</kbd> move, <kbd>Enter</kbd> open</span><span class="tt">Tap a result to open it</span></span></div></div></div>
<script type="application/json" id="data">${data}</script>
</body>
</html>
`;
  const mine = only(css, html);
  write(file, html.replace('/*css*/', () => mine));
  sizes[file] = mine.length;
};

/* ---------- home ---------- */
const [first, ...rest] = PROJECTS;
const FILTERS = [['all', 'All'], ['use', 'In use'], ['gas', 'Apps Script'], ['vba', 'Excel VBA'], ['pq', 'Power Query']];
const tags = (p) => [...p.tags, p.status === 'In use' ? 'use' : ''].filter(Boolean).join(' ');
const shot = (name, alt, sizes, lazy = true) => `<picture><source type="image/avif" srcset="/assets/work/${name}-900.avif 900w, /assets/work/${name}-1600.avif 1600w" sizes="${sizes}"><img src="/assets/work/${name}-1600.webp" srcset="/assets/work/${name}-900.webp 900w, /assets/work/${name}-1600.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" width="1600" height="956" decoding="async"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></picture>`;
const role = (r) => `<details class="xp"${r.open ? ' open' : ''}><summary><span class="ic">${ln('bag')}</span><span><h3>${r.title}</h3><div class="sub">${r.at} · ${r.when}</div></span><svg class="ln chev" viewBox="0 0 24 24" aria-hidden="true">${I.chev}</svg></summary><div class="body">${r.parts.map(([h, li]) => `${h ? `<h4>${h}</h4>` : ''}<ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}${chips(r.chips)}</div></details>`;
const school = (e) => `<details class="xp"><summary><span class="ic">${ln('cap')}</span><span><h3>${e.title}</h3><div class="sub">${e.at} · ${e.when} · ${e.grade}</div></span><svg class="ln chev" viewBox="0 0 24 24" aria-hidden="true">${I.chev}</svg></summary><div class="body"><ul><li>${e.college}</li></ul></div></details>`;

page({
  file: 'index.html', at: 'home', image: '/assets/og/home.jpg',
  title: 'Md Mojahid · Finance automation',
  desc: 'I close the books, then automate the close. Record to Report at Genpact, with automations in SAP, Excel VBA, Power Query and Google Apps Script.',
  preload: '<link rel="preload" as="image" type="image/avif" href="/assets/parley-800.avif" imagesrcset="/assets/parley-800.avif 800w, /assets/parley-1200.avif 1200w, /assets/parley-1800.avif 1800w" imagesizes="(max-width:699px) 100vw, (max-width:1090px) 95vw, 78rem" fetchpriority="high">',
  extra: `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Md Mojahid', jobTitle: 'Senior Associate, Record to Report', worksFor: { '@type': 'Organization', name: 'Genpact' }, address: { '@type': 'PostalAddress', addressLocality: 'Kolkata', addressCountry: 'IN' }, email: 'mailto:' + EMAIL, url: SITE, sameAs: [LINKEDIN, GITHUB] })}</script>`,
  main: `<main id="main">
<section class="intro" id="home" aria-label="Introduction">
  ${plate('parley', 'Engraved blue illustration of penguins on ice above a cold sea', 1800, 556, '22% 70%', { first: true })}
  <div class="side">
    <div class="prof">
      <div class="ava"><video class="av" muted playsinline preload="none" disablepictureinpicture disableremoteplayback role="img" aria-label="Avatar of Md Mojahid" width="264" height="264" poster="/assets/av-intro-first.webp" src="/assets/av-intro.mp4?v=3"></video><i aria-hidden="true"></i></div>
      <div class="who">
        <div class="nameRow"><h1 class="serif">Md Mojahid</h1><span class="views" id="views" hidden title="Site views">${ln('eye')}<b id="vcount">0</b></span></div>
        <p class="t">Finance automation · <span class="nw">Record to Report</span></p>
        <span class="now"><i></i><span>Now · <span class="rot" id="rot">Building something</span></span></span>
        <span class="clock" id="clock">Kolkata, India</span>
      </div>
    </div>
    <div class="connect"><h2 class="label">Connect</h2><div class="links"><a class="btn" ${out(GITHUB)}>${fill('github')}GitHub</a><a class="btn" ${out(LINKEDIN)}>${fill('linkedin')}LinkedIn</a><a class="btn" href="mailto:${EMAIL}">${ln('mail')}Mail</a><a class="btn" href="/resume/">${ln('doc')}Resume</a></div></div>
  </div>
  <div class="hero"><i class="still" aria-hidden="true"></i><canvas class="water" aria-hidden="true"></canvas>
    <div class="in">
      <h2 class="serif">I close the books, then automate the close.</h2>
      <p><b>Senior Associate in Record to Report at Genpact.</b> Somewhere between curiosity and frustration, I usually find a question worth following: why does this work the way it does, and what would it look like if it were different?</p>
      <p>I follow that question until the idea becomes something I can actually build.</p>
      <div class="cta"><a class="btn dark" href="mailto:${EMAIL}">Say hello</a><button class="btn" data-act="copy">Copy email</button></div>
    </div>
  </div>
  <dl class="figs">${FIGURES.map(([b, s]) => `<div><dt>${b}</dt><dd>${s}</dd></div>`).join('')}</dl>
</section>
<div class="hatch"></div>
<section id="work" aria-labelledby="h-work">
  <h2 class="label" id="h-work">Automations</h2>
  ${plate('caravan', 'Engraved illustration of a camel caravan crossing a desert', 1800, 397, '50% 60%')}
  <div class="bar2"><p class="lede">Each one started as something I did by hand. Five are built and a sixth is on the way.</p><div class="filters" id="filters" role="group" aria-label="Filter the automations">${FILTERS.map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === 'all'}">${t}</button>`).join('')}</div></div>
  <article class="feat" data-tags="${tags(first)}">
    <div class="feat-t"><p class="m">${status(first)}${first.where} · ${first.tools[0]}</p><h3><a href="${url(first)}">${first.title}</a></h3><p>${first.short}</p><p class="r">${first.result}</p><div class="cta"><a class="btn dark" href="${first.demo}">${ln('screen')}Live demo</a><a class="btn" href="${url(first)}">Case study</a></div></div>
    <a class="feat-p" href="${url(first)}" tabindex="-1" aria-hidden="true">${shot(first.shot.name, '', '(max-width:699px) 92vw, (max-width:1023px) 50vw, 46rem')}</a>
  </article>
  <div class="items">${rest.map((p) => `
    <article class="item" data-tags="${tags(p)}">${ART[p.id]}<div><p class="m">${status(p)}${p.where} · ${p.tools[0]}</p><h3><a href="${url(p)}">${p.title}</a></h3><p>${p.short}</p><p class="r">${p.result}</p></div><span class="arr" aria-hidden="true">${ln('arrow')}</span></article>`).join('')}
  </div>
</section>
<div class="hatch"></div>
<section id="process" aria-labelledby="h-process">
  <h2 class="label" id="h-process">Process</h2>
  <div class="proc">
    ${plate('corniche', 'Engraved illustration of a coastal road curving along a bay', 1800, 700, '40% 55%')}
    <div class="pad">
      <p class="mute" style="margin:0 0 14px">Before I automate a process I learn how it really works, and I write it down so others can follow it too. For the record-to-report transition of a global life sciences client I wrote the team’s operational reference.</p>
      <div class="big">49 pages</div>
      <p style="margin:8px 0 0">An interactive guide to the close and the reconciliations, with a clickable contents page and linked sections.</p>
      <div class="duo"><div><b>For a team of 25</b><span>Written during a live transition that covered North America and Europe.</span></div><div><b>SOP owner</b><span>I reviewed and standardised the procedures of the FA and GA streams before go-live.</span></div></div>
      ${chips(['Glossary', 'Systems', 'Close cycle', 'Open items', 'Controls', 'Workload', 'Q&A'])}
      <p class="mute small" style="margin:12px 0 0">It belongs to the client, so only the outline is shown.</p>
    </div>
  </div>
</section>
<div class="hatch"></div>
<section id="experience" aria-label="Experience, education and toolkit">
  <div class="cols">
    <div><h2 class="label">Experience</h2>${ROLES.map(role).join('')}</div>
    <div><h2 class="label s">Education</h2>${EDUCATION.map(school).join('')}<h2 class="label s">Toolkit</h2><div class="kit">${TOOLKIT.map(([h, l]) => `<div><h3>${h}</h3>${chips(l)}</div>`).join('')}<p class="mute small" style="margin:0">Tap a dashed one to see what I built with it.</p></div></div>
  </div>
</section>
<section class="contact" id="contact" aria-labelledby="h-contact">
  <div class="pad"><h2 class="serif" id="h-contact">Have a close that still runs on copy and paste?</h2><p>Open to roles in finance and automation. Based in Kolkata, open to relocation and remote work.</p><a class="em" href="mailto:${EMAIL}">${EMAIL}</a><div class="cta"><button class="btn" data-act="vcard">${ln('person')}Save contact</button><button class="btn" data-act="share">${ln('share')}Share this site</button></div></div>
  <picture><source type="image/avif" srcset="/assets/herald-800.avif 800w, /assets/herald-1200.avif 1200w, /assets/herald-1800.avif 1800w" sizes="(max-width:1023px) 100vw, 1400px"><source type="image/webp" srcset="/assets/herald-800.webp 800w, /assets/herald-1200.webp 1200w, /assets/herald-1800.webp 1800w" sizes="(max-width:1023px) 100vw, 1400px"><img src="/assets/herald.jpg" alt="Painted illustration of a rider crossing a wheat field by the sea" width="1800" height="607" decoding="async" loading="lazy"></picture>
</section>
</main>`
});

/* ---------- project pages ---------- */
const example = (id) => {
  const e = EXAMPLES[id], cls = (i) => [e.num.includes(i) ? 'n' : '', e.code.includes(i) ? 'k' : ''].filter(Boolean).join(' ');
  return `<p>${esc(e.cap)}</p><div class="ex cards"><table><thead><tr>${e.head.map((h, i) => `<th${e.num.includes(i) ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${e.rows.map((r) => `<tr>${r.map((c, i) => `<td data-h="${esc(e.head[i])}"${cls(i) ? ` class="${cls(i)}"` : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="exres">${esc(e.res)}</p>`;
};
const demos = fs.existsSync(path.join(here, 'demos.mjs')) ? await import('./demos.mjs') : { MEDIA: {} };
PROJECTS.forEach((p, i) => {
  const prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
  const media = demos.MEDIA[p.id] ? demos.MEDIA[p.id]({ p, shot, ln, fill, read, here, exists }) : '';
  const secs = [
    ['problem', 'Problem', p.problem.map((t) => `<p>${esc(t)}</p>`).join('')],
    ['how', 'How it works', `<ol class="steps">${p.steps.map(([b, s]) => `<li><b>${esc(b)}</b><span>${esc(s)}</span></li>`).join('')}</ol>`],
    ['example', 'Example', example(p.id)],
    ['rules', 'Rules', `<div class="rules r${p.rules.length}">${p.rules.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>`],
    ['log', 'What broke', `<div class="log">${p.log.map(([t, a, b, c], k) => `<details${k === 0 ? ' open' : ''}><summary><h3>${esc(t)}</h3><svg class="ln chev" viewBox="0 0 24 24" aria-hidden="true">${I.chev}</svg></summary><dl><div><dt>What happened</dt><dd>${esc(a)}</dd></div><div><dt>Why</dt><dd>${esc(b)}</dd></div><div><dt>What I did</dt><dd>${esc(c)}</dd></div></dl></details>`).join('')}</div>`],
    ['code', 'Code', p.repo ? `<div class="codebox"><p>${esc(p.code)}</p><div class="cta"><a class="btn dark" data-repo="${p.repo}" hidden ${out(GITHUB + '/' + p.repo)}>${fill('github')}View on GitHub</a><span class="mute small" data-soon>Opening on GitHub soon</span></div></div>` : '<p class="mute">I built this one in my previous role, so its code is not public. The example above shows what it did.</p>']
  ];
  page({
    file: `work/${p.id}/index.html`, at: 'work', kind: 'article', image: `/assets/og/${p.id}.jpg`,
    title: `${p.title} · Md Mojahid`, desc: p.lead + ' ' + p.short,
    main: `<main id="main">
<nav class="crumb" aria-label="Where you are"><a href="/#work">${ln('back')}Automations</a><span>${i + 1} of ${PROJECTS.length}</span></nav>
<header class="c-head"><div><p class="m">${status(p)}${p.where} · ${p.tools.join(', ')}</p><h1 class="serif">${p.title}</h1><p class="one">${esc(p.lead)}</p></div>
<div class="cta">${p.demo ? `<a class="btn dark" href="${p.demo}">${ln('screen')}Live demo</a>` : ''}${p.repo ? `<a class="btn${p.demo ? '' : ' dark'}" data-repo="${p.repo}" hidden ${out(GITHUB + '/' + p.repo)}>${fill('github')}Code</a>` : ''}<button class="btn lk" data-act="link" aria-label="Copy the link to this page">${ln('link')}<span>Copy link</span></button></div></header>
${media}
<div class="st">${p.stats.map(([b, s]) => `<div><b>${b}</b><span>${esc(s)}</span></div>`).join('')}</div>
<div class="c-body"><aside class="toc"><nav aria-label="On this page">${demos.TRY && demos.TRY[p.id] ? `<a href="#try" data-sec="try">${demos.TRY[p.id]}</a>` : ''}${secs.map(([id, t]) => `<a href="#${id}" data-sec="${id}">${t}</a>`).join('')}</nav></aside>
<div class="c-main">${secs.map(([id, t, h]) => `<section class="sec" id="${id}" aria-labelledby="h-${id}"><h2 id="h-${id}">${t}</h2>${h}</section>`).join('\n')}</div></div>
<nav class="nextp" aria-label="Other projects"><a href="${url(prev)}" data-prev><small>Previous</small>${prev.title}</a><a href="${url(next)}" data-next><small>Next</small>${next.title}</a></nav>
</main>`
  });
});

/* ---------- resume ---------- */
const li = (list) => `<ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>`;
page({
  file: 'resume/index.html', image: '/assets/og/home.jpg', title: 'Resume · Md Mojahid', at: 'resume',
  desc: 'Md Mojahid, Senior Associate in Record to Report. Close, reconciliations and finance automation. Ready to print or save as PDF.',
  main: `<main id="main">
<div class="cvbar"><p class="mute small">One page, ready to print.</p><button class="btn dark" data-act="print">${ln('print')}Print or save as PDF</button></div>
<article class="sheet">
  <header><h1 class="serif">Md Mojahid</h1><p>Record to Report and finance automation</p><p class="who2"><a href="mailto:${EMAIL}">${EMAIL}</a><a href="${LINKEDIN}">linkedin.com/in/md-mojahid-code</a><a href="${GITHUB}">github.com/md-mojahid-code</a><a href="${SITE}">md-mojahid-code.github.io</a><span>Kolkata, India</span></p></header>
  <section><h2>Summary</h2><p>${esc(RESUME.summary)}</p></section>
  <section><h2>Experience</h2>${RESUME.jobs.map(([t, at, when, parts]) => `<div class="job"><h3>${t}, ${at}</h3><span>${when}</span>${parts.map(([h, l]) => `${h ? `<h4>${h}</h4>` : ''}${li(l.map(esc))}`).join('')}</div>`).join('')}</section>
  <section><h2>Automations</h2>${li(RESUME.built.map(([t, w, d]) => `<b>${t}</b> (${w}). ${esc(d)}`))}</section>
  <section class="two"><div><h2>Education</h2>${EDUCATION.map((e) => `<p><b>${e.title}</b><br>${e.at}, ${e.when}, ${e.grade}</p>`).join('')}</div><div><h2>Skills</h2>${TOOLKIT.map(([h, l]) => `<p><b>${h}:</b> ${l.map((c) => (Array.isArray(c) ? c[0] : c)).join(', ')}</p>`).join('')}</div></section>
</article>
</main>`
});

/* ---------- not found, map, app files ---------- */
page({ file: '404.html', robots: 'noindex', image: '/assets/og/home.jpg', title: 'Page not found · Md Mojahid', desc: 'This page does not exist.', main: `<main id="main">${plate('caravan', 'Engraved illustration of a camel caravan crossing a desert', 1800, 397, '50% 60%', { first: true })}<div class="pad"><h1 class="big">404</h1><p style="font-size:18px">The caravan has moved on. This page does not exist, or it has a new address.</p><div class="cta"><a class="btn dark" href="/">Go to the home page</a><a class="btn" href="/#work">See the automations</a></div></div></main>` });
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...PROJECTS.map(url), '/resume/', '/demo/ic-invoice-desk/'].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('manifest.webmanifest', JSON.stringify({ name: 'Md Mojahid · Finance automation', short_name: 'Md Mojahid', start_url: '/', scope: '/', display: 'standalone', background_color: '#fbf1e1', theme_color: '#0b2b93', icons: [{ src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, null, 2) + '\n');
write('sw.js', read(here, 'sw.js').replace('__APP__', app).replace('__V__', tag(js + css)));

const kb = (f) => (fs.statSync(path.join(root, f)).size / 1024).toFixed(1) + ' KB';
['index.html', ...PROJECTS.map((p) => `work/${p.id}/index.html`), 'resume/index.html', app.slice(1)].forEach((f) => console.log(f.padEnd(52), kb(f).padStart(9), sizes[f] ? 'css ' + (sizes[f] / 1024).toFixed(1) + ' of ' + (css.length / 1024).toFixed(1) + ' KB' : ''));
