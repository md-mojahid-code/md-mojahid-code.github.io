import { lite } from './util.js';

/* A computer without a graphics chip, or one that is watched from afar, would work these pictures out on its processor, and the whole page would limp */
export const chip = (gl) => { const d = gl.getExtension('WEBGL_debug_renderer_info'); return !/swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); };

/*
 * One clock for everything that drifts. The water and the lights of the sky are drawn in the same moment, some thirty times a
 * second, and between two pictures nothing runs at all. Nobody there, or the search in front of it: the clock stands.
 * It also notices when a phone cannot keep up. Then "tired" goes up a step, and each picture gives away something it can do without.
 */
const jobs = new Set(), EACH = 32;
let raf = 0, nap = 0, was = 0, slow = 0, held = false, tired = 0;

const next = () => { if (jobs.size && !held && !document.hidden) nap = setTimeout(() => { nap = 0; raf = requestAnimationFrame(loop); }, EACH - 11); };
const loop = (t) => {
  raf = 0; const gone = t - was; was = t;
  for (const job of jobs) job(Math.min(0.1, gone / 1000));
  slow = Math.max(0, slow + (gone > EACH + 34 ? 1 : -0.5)); if (slow > 16 && tired < 3) { slow = 0; tired++; }
  next();
};
const start = () => { if (raf || nap || !jobs.size || held || document.hidden) return; was = performance.now(); slow = 0; raf = requestAnimationFrame(loop); };
const stop = () => { clearTimeout(nap); cancelAnimationFrame(raf); raf = nap = 0; };
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
addEventListener('covered', () => { held = true; stop(); });
addEventListener('uncovered', () => { held = false; start(); });

export const beat = {
  add(job) { jobs.add(job); start(); },
  drop(job) { jobs.delete(job); if (!jobs.size) stop(); },
  get tired() { return Math.max(tired, lite() ? 1 : 0); }
};
