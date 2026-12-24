/*
 * Paper that leaves a film. In the film a sheet rises to the upper edge of the picture and is gone; at that very moment this one
 * comes up from behind the edge, at the same place, at the same speed, and flies on over the landscape. Others sail in and dive
 * into the film. A sheet is made of five strips that hang on each other, or three on a slow phone, so it bends like paper, and
 * every strip gets its own light. A flight is worked out once, before it starts, and then runs on the graphics chip.
 */
const N = 42, TAU = Math.PI * 2, { sin, cos, min, max, exp } = Math, LIGHT = [-0.34, -0.5, 0.8];
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, rad = (d) => d * TAU / 360;
export const AIR = 2.5;                                     // seconds in the open air

let print = null;
export const ink = () => print || (print = new Promise((ok) => { const p = document.createElement('picture'), im = new Image(); p.innerHTML = '<source type="image/avif" srcset="/assets/docs.avif">'; p.append(im); im.src = '/assets/docs.webp'; im.decode().then(() => { ink.url = `url(${im.currentSrc})`; ink.kept = im; ok(true); }).catch(() => ok(false)); }));

/* x, y: where on the edge it crosses. w: its width there. speed: in pixels a second. up: how high its middle rises. big: its size up there. side: -1 or 1, where it goes, and how far */
export const flight = (box, { doc, back = doc, x, y, w, speed, up, big, side, far, turn, into, delay, folds: FOLDS = 5 }) => {
  const h = w * 1.3, T0 = h / 2 / speed + 0.06, y1 = speed * 0.12, k = speed / max(8, up - y1);
  let html = ''; for (let n = FOLDS; n--;) html = `<i style="--k:${n}"><b><s></s></b><b><s></s></b>${html}</i>`;
  const e = document.createElement('div'); e.className = 'fly'; e.style.cssText = `--n:${FOLDS};--a:${doc};--b:${back};--h:${h}px;--docs:${ink.url};width:${w}px;height:${h}px;left:${x - w / 2}px;top:${y - h / 2}px`; e.innerHTML = html;
  const way = [], bend = [...Array(FOLDS)].map(() => []), front = bend.map(() => []), rear = bend.map(() => []);
  for (let n = 0; n <= N; n++) {
    const u = n / N, t = (into ? 1 - u : u) * (T0 + AIR) - T0, a = smooth(0.05, 0.6, t), go = min(1, max(0, (t - 1.25) / (AIR - 1.25)));
    const X = 9 * sin(2.1 * t) * a * side + side * far * go ** 2.1, Y = (t < 0.12 ? speed * t : y1 + (up - y1) * (1 - exp(-k * (t - 0.12)))) + 26 * go * go - 10 * sin(Math.PI * go);
    const rz = turn + 9 * sin(2.5 * (t - 0.1)) * a + side * 24 * go * go, ry = side * 180 * smooth(0.3, 1.8, t), rx = 24 * sin(2.3 * t) * a;
    way.push(`perspective(${(w * 5).toFixed(0)}px) translate3d(${X.toFixed(1)}px,${(-Y).toFixed(1)}px,0) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(1 + (big - 1) * smooth(-0.05, 0.95, t)).toFixed(4)})`);
    let sum = 0;
    for (let q = 0; q < FOLDS; q++) {
      const f = q ? 15 * sin(TAU * 0.85 * t - q * 0.85) * a : 0; sum += f; bend[q].push(`rotateX(${f.toFixed(2)}deg)`);
      const B = rad(sum), th = rad(ry), al = rad(rx), ga = rad(rz), vx = cos(B) * sin(th), vz = cos(B) * cos(th), vy = -sin(B), wy = vy * cos(al) - vz * sin(al), wz = vy * sin(al) + vz * cos(al), nx = vx * cos(ga) - wy * sin(ga), ny = vx * sin(ga) + wy * cos(ga), l = nx * LIGHT[0] + ny * LIGHT[1] + wz * LIGHT[2];
      front[q].push((a * max(0, min(0.27, (0.84 - l) * 0.36))).toFixed(3)); rear[q].push(max(0, min(0.27, (0.84 + l) * 0.36)).toFixed(3));
    }
  }
  box.append(e); const o = { duration: (T0 + AIR) * 1000, delay: (delay - (into ? AIR : T0)) * 1000, fill: 'both' }, all = [e.animate({ transform: way }, o)];     // no opacity on the sheet: it would press the strips flat
  let i = e.firstChild; for (let q = 0; q < FOLDS; q++) { const [f, r] = i.children; if (q) all.push(i.animate({ transform: bend[q] }, o)); all.push(f.firstChild.animate({ opacity: front[q] }, o), r.firstChild.animate({ opacity: rear[q] }, o)); i = i.children[2]; }
  all[0].finished.then(() => e.remove()).catch(() => {});
  return { hold: () => all.forEach((a) => a.playState === 'running' && a.pause()), go: () => all.forEach((a) => a.playState === 'paused' && a.play()), end: () => { all.forEach((a) => a.cancel()); e.remove(); }, get over() { return !e.isConnected; } };
};
// how long before it crosses the edge a sheet has to start
export const early = (into, w, speed) => (into ? AIR : w * 0.65 / speed + 0.06);
