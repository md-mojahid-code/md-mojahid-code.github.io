export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement;
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const onLoad = (f) => (document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true }));
export const idle = (f) => (window.requestIdleCallback || ((g) => setTimeout(g, 400)))(f, { timeout: 2500 });
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } }
};
export const lite = () => root.classList.contains('lite');

let hide = 0;
export const toast = (t) => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => el.classList.remove('on'), 2200); };
export const copy = async (text, said) => {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
    const a = document.createElement('textarea');
    a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
    try { ok = document.execCommand('copy'); } catch (_) { /* not allowed here */ }
    a.remove();
  }
  toast(ok ? said : text);
};
export const money = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// does the page roll right now, or did it within the last moments? Then everything that only decorates waits
let rolled = -1e9; addEventListener('scroll', () => { rolled = performance.now(); }, { passive: true });
export const rolling = (ms) => performance.now() - rolled < ms;
