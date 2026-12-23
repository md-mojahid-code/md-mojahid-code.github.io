import { $, reduce } from './util.js';

/* The invoice that was not on the list yesterday: by eye against by script. The script's time is measured, not claimed. */
const N = 10, MANY = 2000;
const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const some = (n) => { const s = new Set(); while (s.size < n) s.add('RE-7' + String(Math.floor(Math.random() * 1e4)).padStart(4, '0')); return [...s]; };
// numbers that look alike, as they do in real life
const alike = (n) => { const base = 200 + Math.floor(Math.random() * 600), s = new Set(); while (s.size < n) s.add('RE-70' + String(base + Math.floor(Math.random() * 46)).padStart(3, '0')); return [...s]; };
const script = () => { const a = some(MANY).map((x, i) => x + '-' + i), b = mix(a.slice(1)), t = performance.now(); let hit = ''; const rounds = 20; for (let r = 0; r < rounds; r++) { const known = new Set(b); hit = a.find((x) => !known.has(x)); } return hit ? (performance.now() - t) / rounds : 0; };

export const spotDemo = (box) => {
  const A = $('[data-a]', box), B = $('[data-b]', box), go = $('[data-go]', box), clk = $('.clk', box), say = $('.say', box);
  let odd = '', t0 = 0, raf = 0, wrong = 0, best = 0;
  const show = (el, list, tap) => { el.innerHTML = list.map((x) => (tap ? `<li><button type="button">${x}</button></li>` : `<li><span>${x}</span></li>`)).join(''); };
  const rest = () => { const l = Array(N).fill('RE-70000'); show(A, l); show(B, l.slice(1)); box.classList.add('idle'); };
  const tick = () => { clk.textContent = ((performance.now() - t0) / 1000 + wrong * 2).toFixed(1) + ' s'; raf = requestAnimationFrame(tick); };
  go.addEventListener('click', () => {
    const all = alike(N); odd = all[Math.floor(Math.random() * N)]; show(A, mix(all.slice()), true); show(B, mix(all.filter((x) => x !== odd))); box.classList.remove('idle', 'done'); wrong = 0; t0 = performance.now(); cancelAnimationFrame(raf); tick();
    go.textContent = 'New lists'; say.className = 'say'; say.textContent = 'Which one was not there yesterday?';
  });
  A.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || box.classList.contains('done')) return;
    if (b.textContent !== odd) { wrong++; b.classList.add('no'); if (!reduce) b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 220); say.className = 'say bad'; say.textContent = b.textContent + ' is on both lists. Two seconds more.'; return; }
    cancelAnimationFrame(raf); const s = (performance.now() - t0) / 1000 + wrong * 2; clk.textContent = s.toFixed(1) + ' s'; b.classList.add('yes'); box.classList.add('done'); best = best ? Math.min(best, s) : s;
    const ms = script(), took = ms < 1 ? ms.toFixed(2) + ' ms' : ms.toFixed(1) + ' ms'; say.className = 'say good'; say.textContent = `You: ${s.toFixed(1)} seconds for ${N}. The script, on this device just now: ${took} for ${MANY.toLocaleString('en-US')}.` + (best < s ? ` Your best is ${best.toFixed(1)}.` : '');
  });
  rest();
};
