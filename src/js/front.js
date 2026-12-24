import { $, root } from './util.js';

/*
 * The top of a project page: while the bar lies over the landscape it wears its colours, and turns to glass once the page moves
 */
export const front = () => {
  const box = $('.case .front'); if (!box) return;
  const bar = $('.top'); bar.classList.add(box.className.match(/\bw\d\b/)[0]); let frame = 0;
  const look = () => { frame = 0; const r = box.getBoundingClientRect(), on = r.bottom > bar.offsetHeight * 0.7; if (root.classList.contains('over') !== on) { root.classList.toggle('over', on); dispatchEvent(new Event('tone')); } root.classList.toggle('slid', on && r.top < -8); };
  const soon = () => { if (!frame) frame = requestAnimationFrame(look); };
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); look();
};
