import { $, $$, reduce } from './util.js';

/* ---------- 49 pages that sort themselves ---------- */
export const pages = () => {
  const box = $('#pages'); if (!box || reduce) return;
  // where the browser can, they sort by the scroll itself (styles); elsewhere once they are in sight
  if (!CSS.supports('animation-timeline: scroll()')) box.classList.add('wild'), new IntersectionObserver((es) => { const r = es[0].intersectionRatio; if (r > 0.55) box.classList.remove('wild'); else if (r === 0) box.classList.add('wild'); }, { threshold: [0, 0.3, 0.55, 0.8] }).observe(box);
  // a tap throws them up once more
  box.addEventListener('click', () => $$('.pg', box).forEach((p, i) => p.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: `translate(${p.style.getPropertyValue('--x')},${p.style.getPropertyValue('--y')}) rotate(${p.style.getPropertyValue('--r')}) scale(1.12)`, offset: 0.36, easing: 'cubic-bezier(.5,0,.15,1)' }, { transform: 'none' }], { duration: 1050, delay: i * 6 })));
};
