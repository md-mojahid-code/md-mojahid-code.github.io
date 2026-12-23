/*
 * The paper trail. When the laptop shuts between two projects, the sheet of the old one (an invoice) flies up from behind it, turns
 * in the air and comes back down as the sheet of the next one (a journal). It is made of five strips that hang on each other, so it bends like
 * paper, and every strip gets its own light. The whole flight is worked out once, before it starts, and then runs on the graphics
 * chip: the page may be busy with the next film in the meantime.
 */
const FOLDS = 5, N = 30, TAU = Math.PI * 2, { sin, cos, min, max, abs } = Math;
export const FLIGHT = 1120;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, rad = (d) => d * TAU / 360;
const LIGHT = [-0.34, -0.5, 0.8];

let print = '';
export const inked = () => print.startsWith('url');
export const ink = () => { if (print) return; print = 'none'; const p = document.createElement('picture'), im = new Image(); p.innerHTML = '<source type="image/avif" srcset="/assets/docs.avif">'; p.append(im); im.src = '/assets/docs.webp'; im.decode().then(() => { print = `url(${im.currentSrc})`; ink.kept = im; }).catch(() => { print = ''; }); };

/* from: the middle of the screen, top: how far away the sheet turns round, side: how far it swings out, w: its width when it is nearest */
export const fly = (box, { a, b, from, top, side, w, d }) => {
  let h = ''; for (let k = FOLDS; k--;) h = `<i style="--k:${k}"><b><s></s></b><b><s></s></b>${h}</i>`;
  const e = document.createElement('div'); e.className = 'fly'; e.style.cssText = `--a:${a};--b:${b};--h:${w * 1.3}px;--docs:${print};width:${w}px;height:${w * 1.3}px;margin:${w * -0.65}px 0 0 ${w * -0.5}px;left:${from[0]}px;top:${from[1]}px`; e.innerHTML = h;
  const way = [], bend = [...Array(FOLDS)].map(() => []), front = bend.map(() => []), back = bend.map(() => []);
  for (let n = 0; n <= N; n++) {
    // quickly up, slowly down
    const v = n / N, u = v + 0.35 * v * (1 - v), p = 4 * u * (1 - u), s = sin(TAU * u), env = Math.sqrt(sin(Math.PI * u) + 1e-9);
    const x = top[0] * p + side[0] * s * d, y = top[1] * p + side[1] * s * d;
    const Y = (d > 0 ? 180 : -180) * smooth(0.12, 0.8, u), Z = -d * 24 * sin(TAU * u + 0.5) * env, X = 34 * sin(TAU * 1.5 * u) * env;
    way.push(`perspective(${(w * 5).toFixed(0)}px) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotateZ(${Z.toFixed(2)}deg) rotateX(${X.toFixed(2)}deg) rotateY(${Y.toFixed(2)}deg) scale(${(0.5 + 0.5 * p ** 0.6).toFixed(4)})`);
    let sum = 0;
    for (let k = 0; k < FOLDS; k++) {
      const f = k ? 17 * sin(TAU * 1.6 * u - k * 0.85) * env : 0; sum += f; bend[k].push(`rotateX(${f.toFixed(2)}deg)`);
      // which way this strip faces, and how much light that leaves on its two sides
      const B = rad(sum), th = rad(Y), al = rad(X), ga = rad(Z), vx = cos(B) * sin(th), vz = cos(B) * cos(th), vy = -sin(B), wy = vy * cos(al) - vz * sin(al), wz = vy * sin(al) + vz * cos(al), nx = vx * cos(ga) - wy * sin(ga), ny = vx * sin(ga) + wy * cos(ga), l = nx * LIGHT[0] + ny * LIGHT[1] + wz * LIGHT[2];
      front[k].push(max(0, min(0.27, (0.84 - l) * 0.36)).toFixed(3)); back[k].push(max(0, min(0.27, (0.84 + l) * 0.36)).toFixed(3));
    }
  }
  box.append(e); const t = { duration: FLIGHT, fill: 'both' }, all = [e.animate({ transform: way }, t)];     // no opacity here: it would press the strips flat
  let i = e.firstChild; for (let k = 0; k < FOLDS; k++) { const [f, r] = i.children; if (k) all.push(i.animate({ transform: bend[k] }, t)); all.push(f.firstChild.animate({ opacity: front[k] }, t), r.firstChild.animate({ opacity: back[k] }, t)); i = i.children[2]; }
  return { e, done: all[0].finished };
};

/* the sound of it, for those who have turned the sound on: air on paper, then a soft landing */
let noise = null;
export const swish = (c, out, at = c.currentTime, d = 1) => {
  const T = FLIGHT / 1000, r = c.sampleRate;
  if (!noise || noise.sampleRate !== r) { noise = c.createBuffer(1, r * T | 0, r); const x = noise.getChannelData(0); let q = 0; for (let n = 0; n < x.length; n++) { const t = n / r; q = q * 0.4 + (Math.random() * 2 - 1) * 0.6; x[n] = q * (0.62 + 0.38 * sin(TAU * (15 * t + 5 * t * t))); } }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), pan = c.createStereoPanner(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.8;
  [[0, 700], [0.22, 3200], [0.55, 1300], [0.86, 2600], [1, 600]].forEach(([u, v], n) => (n ? f.frequency.exponentialRampToValueAtTime(v, at + u * T) : f.frequency.setValueAtTime(v, at)));
  [[0, 0.0001], [0.16, 0.85], [0.5, 0.2], [0.9, 0.66], [0.965, 0.2], [1, 0.0001]].forEach(([u, v], n) => (n ? g.gain.exponentialRampToValueAtTime(v, at + u * T) : g.gain.setValueAtTime(v, at)));
  [[0, 0], [0.25, 0.55 * d], [0.75, -0.55 * d], [1, 0]].forEach(([u, v], n) => (n ? pan.pan.linearRampToValueAtTime(v, at + u * T) : pan.pan.setValueAtTime(v, at)));
  s.connect(f).connect(g).connect(pan).connect(out); s.start(at);
  const o = c.createOscillator(), k = c.createGain(), e = at + T * 0.965; o.frequency.setValueAtTime(230, e); o.frequency.exponentialRampToValueAtTime(74, e + 0.09); k.gain.setValueAtTime(0.0001, e); k.gain.exponentialRampToValueAtTime(0.36, e + 0.006); k.gain.exponentialRampToValueAtTime(0.0001, e + 0.15); o.connect(k).connect(out); o.start(e); o.stop(e + 0.2);
  // a phone cannot play that low, so the paper itself is heard as well
  const s2 = c.createBufferSource(), f2 = c.createBiquadFilter(), g2 = c.createGain(); s2.buffer = noise; f2.type = 'bandpass'; f2.frequency.value = 1700; f2.Q.value = 0.7; g2.gain.setValueAtTime(0.0001, e); g2.gain.exponentialRampToValueAtTime(1.6, e + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, e + 0.06); s2.connect(f2).connect(g2).connect(out); s2.start(e, 0.3, 0.08);
};
