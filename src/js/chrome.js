import { $, $$, root, reduce, fine, esc, copy, toast, store } from './util.js';
import { next } from './theme.js';

const DATA = JSON.parse($('#data').textContent);      // projects, email and links, written by the build
const home = !!$('#home');

/* ---------- panels and the Back button ---------- */
// An open panel is one step in the history, so Back closes it instead of leaving the site
let open = null, after = null;
const panels = {};
const show = (name) => { if (open === name) return; if (open) panels[open].hide(); else history.pushState({ panel: 1 }, ''); open = name; panels[name].show(); };
const hide = (then) => {
  if (!open) { if (then) then(); return; }
  panels[open].hide(); open = null; after = then || null;
  if (history.state && history.state.panel) history.back(); else if (after) { const f = after; after = null; f(); }
};
addEventListener('popstate', () => { if (open) { panels[open].hide(); open = null; } if (after) { const f = after; after = null; setTimeout(f, 0); } });
export const closeAll = hide;

const popover = (name, box, button) => {
  panels[name] = {
    show() { box.classList.add('open'); button.setAttribute('aria-expanded', 'true'); },
    hide() { if (box.contains(document.activeElement)) button.focus({ preventScroll: true }); box.classList.remove('open'); button.setAttribute('aria-expanded', 'false'); }
  };
  // opened with a key, the first entry has the focus; when the focus leaves, the panel closes
  button.addEventListener('click', (e) => { if (open === name) hide(); else { show(name); if (!e.detail) $('a,button', box).focus({ preventScroll: true }); } });
  box.addEventListener('focusout', (e) => { const to = e.relatedTarget; if (open === name && to && to !== button && !box.contains(to)) hide(); });
};
// while a window lies over the page, nothing behind it can be reached, and afterwards the focus is where it was
let back = null;
const cover = (on) => { if (on) back = document.activeElement; $('.page').inert = on; if (!on && back && back !== document.body) back.focus({ preventScroll: true }); };

/* ---------- going places ---------- */
export const go = (url) => hide(() => {
  // DATA.away: a one-page copy hosted elsewhere, where the other pages are opened on the real site
  const u = new URL(DATA.away ? url.replace(/^\/(?=#)/, '') : url, location.href), here = u.pathname === location.pathname, el = here && u.hash && document.getElementById(u.hash.slice(1));
  if (el) { history.replaceState(history.state, '', u.hash === '#home' ? u.pathname : u.hash); if (u.hash === '#home') scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } else if (DATA.away) window.open(DATA.site + u.pathname + u.hash, '_blank', 'noopener'); else location.href = u.href;
});

const vcard = () => {
  const v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Mojahid;Md;;;', 'FN:Md Mojahid', 'TITLE:Senior Associate, Record to Report', 'ORG:Genpact', 'EMAIL;TYPE=INTERNET:' + DATA.email, 'URL:' + DATA.site, 'URL:' + DATA.linkedin, 'ADR;TYPE=WORK:;;;Kolkata;;;India', 'END:VCARD'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'Md-Mojahid.vcf'; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Contact card saved');
};
const share = async () => {
  const d = { title: document.title, url: location.origin + location.pathname };
  try { if (navigator.share) await navigator.share(d); else copy(d.url, 'Link copied'); } catch (e) { if (e.name !== 'AbortError') copy(d.url, 'Link copied'); }
};
const act = { copy: () => copy(DATA.email, 'Email copied'), vcard, share, link: () => copy(location.origin + location.pathname, 'Link copied'), print: () => print() };

/* ---------- code on GitHub ---------- */
// A link to a repository shows only when everybody can open it. The answer is kept once it is yes
const seen = new Set(DATA.projects.map((p) => p.repo).filter((r) => r && store.get('repo:' + r)));
export const isOpen = async (repo) => {
  if (seen.has(repo)) return true;
  try {
    const r = await fetch('https://api.github.com/repos/' + DATA.github.split('/').pop() + '/' + repo, { method: 'HEAD' });
    if (r.ok) { seen.add(repo); store.set('repo:' + repo, '1'); }
    return r.ok || r.status === 403 || r.status === 429;       // asked too often: then the link is given the benefit of the doubt
  } catch (e) { return false; }
};
const codeLinks = () => $$('[data-repo]').forEach(async (a) => { if (await isOpen(a.dataset.repo)) { a.hidden = false; $$('[data-soon]').forEach((x) => { x.hidden = false; }); } });

/* ---------- search ---------- */
const out = (u) => () => window.open(u, '_blank', 'noopener');
const ITEMS = [
  ...DATA.projects.map((p) => ({ t: p.title, d: p.short, g: 'Projects', k: 'Project', s: p.words, run: () => go('/work/' + p.id + '/') })),
  { t: 'Click through IC Invoice Desk', d: 'The real tool with invented data, best on a laptop', g: 'Try it', k: 'Demo', s: 'live demo intercompany', run: () => go('/demo/ic-invoice-desk/') },
  { t: 'Beat the script', d: 'Find the new invoice by eye, against the clock', g: 'Try it', k: 'Game', s: 'game new missing invoice spot', run: () => go('/work/ic-invoice-desk/#try') },
  { t: 'Run the SAP macro', d: 'Watch a journal being checked and typed in', g: 'Try it', k: 'Demo', s: 'debit credit balance journal', run: () => go('/work/sap-journal-poster/#try') },
  { t: 'Read a bank statement', d: 'Three banks in, one list out', g: 'Try it', k: 'Demo', s: 'csv parse standard bank', run: () => go('/work/bank-statement-standardiser/#try') },
  ...[['#home', 'Home', 'Introduction and profile'], ['#work', 'Automations', 'What I have built and what it does'], ['#process', 'Process', 'How I document a close'], ['#experience', 'Experience', 'Roles, education and toolkit'], ['#contact', 'Contact', 'Email, LinkedIn, GitHub, contact card']].map(([h, t, d]) => ({ t, d, g: 'Pages', k: 'Section', run: () => go('/' + h) })),
  { t: 'Resume', d: 'One page, ready to print or save as PDF', g: 'Pages', k: 'Page', s: 'cv', run: () => go('/resume/') },
  ...DATA.projects.filter((p) => p.repo).map((p) => ({ t: 'Code: ' + p.title, d: 'github.com/md-mojahid-code/' + p.repo, g: 'Code', k: 'GitHub', repo: p.repo, run: out(DATA.github + '/' + p.repo) })),
  { t: 'Copy email address', d: DATA.email, g: 'Actions', k: 'Action', run: () => hide(act.copy) },
  { t: 'Save contact card', d: 'Adds me to your phone contacts', g: 'Actions', k: 'Action', run: () => hide(vcard) },
  { t: 'Share this page', d: 'Send the link to someone', g: 'Actions', k: 'Action', run: () => hide(share) },
  { t: 'Next theme: day, night or blue', d: 'Also on the T key', g: 'Actions', k: 'Action', run: () => hide(next) },
  { t: 'Open LinkedIn', d: 'linkedin.com/in/md-mojahid-code', g: 'Links', k: 'Link', run: out(DATA.linkedin) },
  { t: 'Open GitHub', d: 'github.com/md-mojahid-code', g: 'Links', k: 'Link', run: out(DATA.github) }
];
const GROUPS = ['All', 'Projects', 'Try it', 'Pages', 'Code', 'Actions', 'Links'];
const pal = $('#pal'), q = $('#pq'), list = $('#pres');
let found = [], sel = 0, group = 'All', was = null;
const mark = (t, words) => (words.length ? t.split(new RegExp('(' + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig')).map((p, i) => (i % 2 ? '<mark>' + esc(p) + '</mark>' : esc(p))).join('') : esc(t));
const point = (i, scroll) => { const o = $('.sel', list), n = $('#po' + i); if (o) { o.classList.remove('sel'); o.setAttribute('aria-selected', 'false'); } sel = i; if (n) { n.classList.add('sel'); n.setAttribute('aria-selected', 'true'); q.setAttribute('aria-activedescendant', n.id); if (scroll) n.scrollIntoView({ block: 'nearest' }); } };
const look = () => {
  const text = q.value.trim(), words = text.toLowerCase().split(/\s+/).filter(Boolean), key = group + '|' + text;
  if (key === was) return;
  was = key;
  const all = ITEMS.filter((x) => !x.repo || seen.has(x.repo)), pool = group === 'All' ? all : all.filter((x) => x.g === group);
  const score = (x) => { const t = x.t.toLowerCase(), all = x.all || (x.all = (x.t + ' ' + x.k + ' ' + x.g + ' ' + x.d + ' ' + (x.s || '')).toLowerCase()); let n = 0; for (const w of words) { if (!all.includes(w)) return -1; n += t.startsWith(w) ? 4 : t.includes(w) ? 3 : 1; } return n; };
  found = words.length ? pool.map((x) => [x, score(x)]).filter((x) => x[1] >= 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]) : pool;
  let h = '', g = '';
  found.forEach((x, i) => {
    if (!words.length && x.g !== g) { g = x.g; h += `<li class="ph" role="presentation">${g}</li>`; }
    h += `<li role="option" id="po${i}" data-i="${i}" aria-selected="false"><span class="pt"><b>${mark(x.t, words)}</b><small>${mark(x.d, words)}</small></span><span class="pk">${x.k}</span></li>`;
  });
  list.innerHTML = h || `<li class="none" role="presentation"><b>Nothing matches “${esc(text)}”</b><small>Try one of these instead</small>${['SAP', 'bank', 'invoice', 'Power Query'].map((x) => `<button type="button" data-q="${x}">${x}</button>`).join('')}</li>`;
  list.scrollTop = 0; $('#pcount').textContent = words.length ? found.length + (found.length === 1 ? ' result' : ' results') : 'Everything on this site'; point(0);
};
const chips = () => { $('#pchips').innerHTML = GROUPS.filter((g) => g !== 'Code' || seen.size).map((g) => `<button type="button" data-g="${g}" aria-pressed="${g === group}">${g}</button>`).join(''); };
let asked = false;
const askAll = () => { if (asked) return; asked = true; Promise.all(DATA.projects.filter((p) => p.repo && !seen.has(p.repo)).map((p) => isOpen(p.repo))).then((a) => { if (a.some(Boolean) && open === 'search') { was = null; chips(); look(); } }); };
panels.search = {
  show() { cover(true); pal.hidden = false; q.value = ''; group = 'All'; was = null; chips(); look(); askAll(); dispatchEvent(new Event('covered')); setTimeout(() => (fine ? q : $('.pbox', pal)).focus({ preventScroll: true }), 20); },
  hide() { pal.hidden = true; q.blur(); dispatchEvent(new Event('uncovered')); cover(false); }
};
panels.keys = { show() { cover(true); $('#keys').hidden = false; $('#keys .pbox').focus(); }, hide() { $('#keys').hidden = true; cover(false); } };

/* ---------- wiring ---------- */
export const chrome = () => {
  codeLinks();
  popover('menu', $('#menu'), $('#mbtn'));
  popover('card', $('#pcard'), $('#mm'));
  $('#sopen').addEventListener('click', () => show('search'));
  $('#pclose').addEventListener('click', () => hide());
  q.addEventListener('input', look);
  $('#pchips').addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) { group = b.dataset.g; chips(); look(); if (fine) q.focus(); } });
  list.addEventListener('click', (e) => { const s = e.target.closest('[data-q]'), li = e.target.closest('[data-i]'); if (s) { q.value = s.dataset.q; look(); } else if (li) found[+li.dataset.i].run(); });
  list.addEventListener('pointermove', (e) => { const li = e.pointerType === 'mouse' && e.target.closest('[data-i]'); if (li && +li.dataset.i !== sel) point(+li.dataset.i); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'), b = e.target.closest('[data-act]');
    if (b) { const f = act[b.dataset.act]; if (open) hide(f); else f(); return; }
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.target !== '_blank' && a.origin === location.origin && (open || (a.pathname === location.pathname && a.hash))) { e.preventDefault(); go(a.href); return; }
    if (e.target.classList.contains('pal') || (open && /menu|card/.test(open) && !e.target.closest('.pop,#mbtn,#mm'))) hide();
  });
  addEventListener('keydown', (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !open)) { e.preventDefault(); if (open === 'search') hide(); else show('search'); return; }
    if (e.key === 'Escape' && open) { hide(); return; }
    if (open === 'search') {
      if (e.key === 'ArrowDown') { e.preventDefault(); point(Math.min(found.length - 1, sel + 1), true); } else if (e.key === 'ArrowUp') { e.preventDefault(); point(Math.max(0, sel - 1), true); } else if (e.key === 'Enter' && found[sel]) { e.preventDefault(); found[sel].run(); }
      return;
    }
    if (typing || open || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '?') show('keys');
    else if (e.key === 't' || e.key === 'T') next();
    else { const n = e.key === 'ArrowRight' ? $('[data-next]') : e.key === 'ArrowLeft' ? $('[data-prev]') : null; if (n && !e.target.closest('video')) location.href = n.href; }
  });

  // a drop of ink where a button is pressed, and a light tick on phones that have one
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn,.ib,.mi,.pc-links>*,.pres li');
    if (!b || reduce) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
    s.className = 'ink'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.append(s); setTimeout(() => s.remove(), 650);
    if (e.pointerType === 'touch' && navigator.vibrate) try { navigator.vibrate(6); } catch (_) { /* not allowed */ }
  }, { passive: true });

  // which part of the page is on screen
  const marks = $$('[data-sec]');
  if (marks.length) {
    const see = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) marks.forEach((m) => m.classList.toggle('act', m.dataset.sec === x.target.id)); }), { rootMargin: '-35% 0px -60% 0px' });
    [...new Set(marks.map((m) => m.dataset.sec))].forEach((id) => { const el = document.getElementById(id); if (el) see.observe(el); });
  }
  // clear over the picture, glass once the page moves
  new IntersectionObserver((es) => { root.classList.toggle('stuck', !es[0].isIntersecting); dispatchEvent(new Event('tone')); }).observe($('#start'));

  // browsers without scroll timelines get the ring round the face from here
  if (!CSS.supports('animation-timeline: scroll()')) {
    const ring = $('.far'); let busy = false;
    addEventListener('scroll', () => { if (busy) return; busy = true; requestAnimationFrame(() => { busy = false; const m = root.scrollHeight - innerHeight; ring.style.strokeDashoffset = 100 - (m > 0 ? scrollY / m : 0) * 100; }); }, { passive: true });
  }

  // printing opens everything that is folded
  addEventListener('beforeprint', () => $$('details').forEach((d) => { d.dataset.was = d.open ? '1' : ''; d.open = true; }));
  addEventListener('afterprint', () => $$('details').forEach((d) => { d.open = !!d.dataset.was; }));
};

/*
 * Slow phones get a lighter page. While somebody scrolls, the time between frames is measured; if most of them come late,
 * glass turns solid and the water gets coarser. The answer is kept for a week, so the next visit starts light.
 */
export const watchSpeed = () => {
  if (root.classList.contains('lite')) return;
  let t0 = 0, n = 0, late = 0, on = false, end = 0;
  const tick = (t) => {
    if (t0) { const d = t - t0; if (d < 200) { n++; if (d > 25) late++; } }
    t0 = t;
    if (n >= 90) { if (late / n > 0.4) { root.classList.add('lite'); store.set('lite', Date.now()); removeEventListener('scroll', go2); } n = late = 0; }
    if (t < end && !root.classList.contains('lite')) requestAnimationFrame(tick); else { on = false; t0 = 0; }
  };
  const go2 = () => { end = performance.now() + 120; if (!on) { on = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', go2, { passive: true });
};
export { DATA, home };
