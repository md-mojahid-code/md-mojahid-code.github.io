import { file, calm, run, end, el, pic, mix, step, table, RAD, lies } from './stage.js';

/* By day a car drives along the beach. day(world) */

/* way of the car: x, y in pixels of the wide picture, direction of the nose, metres driven */
const WAY = [[660.3,234.0,157.1,0.0],[648.4,235.2,155.9,1.14],[636.5,236.5,154.7,2.28],[624.5,237.9,153.5,3.42],[612.6,239.4,152.2,4.55],[600.7,241.0,150.9,5.69],[588.8,242.6,149.6,6.83],[577.0,244.3,148.2,7.97],[565.1,246.1,146.8,9.11],[553.3,248.1,145.3,10.25],[541.4,250.1,143.7,11.4],[529.6,252.2,142.1,12.55],[517.8,254.5,140.3,13.71],[506.1,256.9,138.5,14.88],[494.4,259.5,136.6,16.06],[482.7,262.3,134.5,17.26],[471.0,265.2,132.4,18.47],[459.5,268.4,130.2,19.71],[448.0,271.8,128.0,20.97],[436.5,275.5,125.8,22.26],[425.2,279.5,123.5,23.59],[414.0,283.8,121.3,24.95],[402.9,288.4,119.0,26.35],[392.0,293.4,116.8,27.8],[381.2,298.8,114.6,29.29],[370.7,304.6,112.4,30.83],[360.5,311.0,110.1,32.43],[350.7,317.9,108.0,34.1],[341.4,325.4,105.9,35.83],[332.6,333.6,103.9,37.62],[324.5,342.4,102.0,39.47],[317.0,351.8,100.3,41.36],[310.3,361.8,98.7,43.28],[304.4,372.2,97.2,45.21],[299.4,383.1,95.8,47.14],[295.3,394.4,94.4,49.05],[292.2,406.0,93.1,50.93],[290.2,417.8,91.8,52.78],[289.2,429.8,90.6,54.57],[289.2,441.8,89.3,56.31],[290.3,453.7,88.1,57.98],[292.5,465.5,86.9,59.58],[295.6,477.1,85.6,61.1],[299.6,488.4,84.4,62.54],[304.5,499.4,83.1,63.9],[310.2,509.9,81.8,65.18],[316.7,520.0,80.4,66.38],[323.9,529.6,79.0,67.5],[331.7,538.8,77.5,68.54],[340.0,547.4,76.0,69.51],[348.8,555.6,74.5,70.42],[358.1,563.2,72.8,71.26],[367.7,570.4,71.2,72.05],[377.6,577.2,69.5,72.79],[387.8,583.5,67.8,73.47],[398.2,589.5,66.1,74.12],[408.9,595.0,64.4,74.72],[419.7,600.3,62.7,75.3],[430.6,605.2,61.0,75.84],[441.7,609.9,59.3,76.35],[452.8,614.3,57.7,76.84],[464.1,618.5,56.0,77.31],[475.4,622.4,54.2,77.76],[486.8,626.1,52.4,78.19],[498.3,629.6,50.5,78.6],[509.9,632.9,48.6,79.0],[521.5,636.0,46.7,79.38],[533.1,638.8,44.9,79.74],[544.8,641.6,43.3,80.09],[556.5,644.1,41.9,80.44],[568.3,646.6,40.7,80.77],[580.0,649.0,39.6,81.1],[591.8,651.2,38.8,81.43],[603.6,653.5,38.1,81.75],[615.4,655.7,37.6,82.06],[627.2,657.9,37.3,82.38],[639.0,660.0,37.0,82.69],[650.8,662.1,36.8,83.0],[662.6,664.3,36.7,83.31],[674.4,666.4,36.6,83.61],[686.3,668.5,36.4,83.92],[698.1,670.6,36.3,84.22],[709.9,672.7,36.1,84.52],[721.7,674.8,35.8,84.82],[733.5,676.9,35.5,85.12],[745.3,678.9,35.2,85.42],[757.2,680.9,34.9,85.71],[769.0,682.9,34.7,86.0],[780.9,684.9,34.4,86.29],[792.7,686.8,34.2,86.58],[804.5,688.7,34.1,86.87],[816.4,690.7,34.0,87.15],[828.2,692.6,33.9,87.44],[840.1,694.5,33.9,87.72],[851.9,696.4,33.9,88.0],[863.8,698.4,33.9,88.28],[875.6,700.3,33.9,88.56],[887.4,702.2,33.9,88.84],[899.3,704.1,33.9,89.12],[911.1,706.1,33.9,89.4],[923.0,708.0,33.9,89.68],[934.8,709.9,33.9,89.95],[946.7,711.8,33.8,90.23],[958.5,713.8,33.8,90.5],[970.4,715.7,33.8,90.78],[982.2,717.6,33.7,91.05],[994.1,719.5,33.7,91.32],[1005.9,721.4,33.7,91.59],[1017.8,723.3,33.6,91.86],[1029.6,725.2,33.6,92.13],[1041.4,727.1,33.6,92.4],[1053.3,729.0,33.5,92.66],[1065.1,730.9,33.5,92.93],[1077.0,732.8,33.5,93.19],[1088.8,734.7,33.5,93.46],[1100.7,736.6,33.5,93.72],[1112.5,738.5,33.4,93.98],[1120.4,739.8,33.4,94.16],[1156.0,745.4,33.4,94.94],[1191.5,751.1,33.4,95.71],[1227.1,756.8,33.3,96.48],[1262.6,762.4,33.3,97.24],[1298.2,768.1,33.3,98.0],[1333.8,773.7,33.2,98.74],[1369.3,779.3,33.2,99.48],[1404.9,785.0,33.2,100.22],[1440.4,790.6,33.1,100.94],[1476.0,796.2,33.1,101.67],[1511.6,801.8,33.1,102.38],[1547.1,807.4,33.1,103.09],[1582.7,813.0,33.0,103.8],[1618.2,818.6,33.0,104.49],[1653.8,824.2,33.0,105.19],[1689.4,829.8,33.0,105.87],[1724.9,835.3,33.0,106.56],[1760.5,840.9,32.9,107.23],[1796.1,846.5,32.9,107.91],[1831.6,852.1,32.9,108.57],[1867.2,857.6,32.9,109.23],[1902.8,863.2,32.8,109.89],[1938.3,868.7,32.8,110.54],[1973.9,874.3,32.8,111.19],[2009.5,879.8,32.8,111.83],[2045.0,885.4,32.7,112.47],[2080.6,890.9,32.7,113.1],[2116.2,896.4,32.7,113.73],[2151.8,901.9,32.7,114.35],[2187.3,907.5,32.7,114.97],[2222.9,913.0,32.7,115.58],[2258.5,918.5,32.6,116.19],[2294.1,924.0,32.6,116.8],[2329.6,929.5,32.6,117.4],[2365.2,935.0,32.6,118.0],[2400.2,940.4,32.6,118.58]];
/* views in the sheet: direction, left, top, pixels per metre, steering */
const VIEWS = [[156.0,1448,609,16,0.047],[153.4,1527,609,16,0.049],[150.8,1196,609,17,0.052],[148.2,1280,609,17,0.056],[145.6,1364,609,17,0.06],[143.0,1018,609,18,0.064],[140.4,1107,609,18,0.069],[137.8,736,609,19,0.073],[135.2,830,609,19,0.077],[132.6,924,609,19,0.079],[130.0,540,609,20,0.079],[127.4,638,609,20,0.078],[124.8,334,609,21,0.076],[122.2,437,609,21,0.074],[119.6,226,609,22,0.071],[117.0,0,609,23,0.068],[114.4,113,609,23,0.066],[111.8,2063,512,24,0.063],[109.8,1817,512,25,0.06],[107.8,1940,512,25,0.056],[105.8,1689,512,26,0.052],[103.8,1556,512,27,0.048],[101.8,1418,512,28,0.043],[99.8,1271,512,30,0.039],[97.8,1119,512,31,0.035],[95.8,957,512,33,0.033],[93.8,785,512,35,0.031],[91.8,603,512,37,0.031],[89.8,412,512,39,0.032],[87.8,211,512,41,0.034],[85.8,0,512,43,0.038],[83.8,2011,390,45,0.043],[81.8,1780,390,47,0.049],[80.2,1540,390,49,0.055],[78.6,1295,390,50,0.062],[77.0,1045,390,51,0.069],[75.4,790,390,52,0.077],[73.8,530,390,53,0.085],[72.2,0,390,54,0.093],[70.6,265,390,54,0.101],[69.0,1971,260,55,0.109],[67.4,1696,260,56,0.117],[65.8,1136,260,57,0.123],[64.2,1416,260,57,0.13],[62.6,0,0,58,0.136],[61.0,284,0,58,0.142],[59.4,568,0,58,0.149],[57.8,852,0,58,0.157],[56.2,1136,0,58,0.167],[54.6,1420,0,58,0.179],[53.0,1704,0,58,0.191],[51.4,1988,0,58,0.202],[49.8,0,130,58,0.21],[48.2,284,130,58,0.214],[46.6,568,130,58,0.214],[45.0,852,130,58,0.207],[43.4,1136,130,58,0.194],[41.8,1420,130,58,0.172],[40.2,1704,130,58,0.141],[38.6,1988,130,58,0.098],[37.0,0,260,58,0.032],[35.4,284,260,58,0.044],[33.8,568,260,58,0.005],[33.2,852,260,58,0.002]];
const PXM = 50.9, EL = 14 * RAD;            // pixels of the wide picture per metre at size 1; how steeply we look down
const SHEET = 58, CELL = [284, 130, 136, 91];   // pixels per metre in the sheet; cell: width, height, point on the ground
const PALM = [336, 304, 314, 502];
const size = (y) => (y - 100) / 600;        // perspective of the drawing: 1 where the car was drawn

/* a point of the car (x forward, y to its left, z up, metres) on the picture plane, seen from direction a */
function seen(a, x, y, z) {
  const c = Math.cos(a), s = Math.sin(a), X = x * c + y * s, Z = y * c - x * s, ce = Math.cos(EL), se = Math.sin(EL), q = 26 / (26 + Z * ce - z * se);
  return [X * q, -(z * ce + Z * se) * q];
}
/* the slotted hub of a wheel on the near side: place and the two half axes of the ellipse */
function hub(a, front, steer) {
  const xh = front ? 1.29 : -1.29, t = front ? steer : 0, c = Math.cos(t), s = Math.sin(t), h = -.705, d = -.045, z = .292, r = .16;
  const p = (u, w) => seen(a, xh + u * c - d * s, h + u * s + d * c, z + w), o = p(0, 0), e = p(r, 0), f = p(0, r);
  return `translate(${(o[0] * SHEET).toFixed(2)}px,${(o[1] * SHEET).toFixed(2)}px) matrix(${[(e[0] - o[0]) / r, (e[1] - o[1]) / r, (o[0] - f[0]) / r, (o[1] - f[1]) / r].map(v => v.toFixed(4)).join()},0,0)`;
}

export const day = (world) => {
  if (!world || world.querySelector(':scope > .sc-day')) return;
  const box = el('sc-day', world), stage = el('sc-stage', box);
  box.setAttribute('aria-hidden', 'true');
  const dust = [0, 1, 2].map(() => el('sc-dust', stage));
  const car = el('sc-car', stage), body = el('sc-body', car), clip = el('sc-clip', body);
  const sheet = pic('sc-sheet', file('car.webp'), 2272, 661, clip), hubs = [el('sc-hub', body), el('sc-hub', body)];
  const palm = pic('sc-palm', file('palm.webp'), PALM[2], PALM[3], stage);
  let moves = [], last = '', shown = 0;

  const picture = () => [...world.querySelectorAll('img')].find(i => !box.contains(i) && i.naturalWidth && i.offsetWidth && /bay/.test(i.currentSrc || i.src));

  function build() {
    const img = picture(); if (!img) return;
    const at = lies(img, world), far = at.ratio < 1.5, k = at.h / (far ? 1540 : 936), ox = far ? 40 : 0;      // phones see the wide picture from x = 40 on, and more ground below it
    stage.style.transform = `translate(${(at.x - ox * k).toFixed(2)}px,${at.y.toFixed(2)}px) scale(${k.toFixed(5)})`;
    box.style.transform = at.turned ? 'scaleX(-1)' : '';
    const key = [ox, at.turned, Math.round(at.W), Math.round(at.H / 40)].join(); if (key === last) return; last = key;
    moves.forEach(end); moves = [];

    /* what of the picture can be seen, and what the man covers */
    const X = (p) => (p - at.x) / k + ox, right = X(at.W), foot = (at.H - at.y) / k;
    const man = [...world.querySelectorAll('img')].find(i => !box.contains(i) && i.offsetWidth && /av-|avatar/.test((i.currentSrc || i.src) + i.className));
    let hide = right + 400, hide2 = hide;
    if (man) { const m = man.getBoundingClientRect(), w = world.getBoundingClientRect(), from = at.turned ? w.right - m.right : m.left - w.left; hide = X(from + m.width * .24); hide2 = X(from + m.width * .84); }

    const small = ox > 0, P = at.turned ? WAY.filter(p => p[1] > 400 && p[0] > hide2 - 2.6 * size(p[1]) * PXM) : WAY.filter(p => p[0] <= (small ? 588 : 655) || p[1] > 300);
    /* the way ends where the car is hidden: behind the man, or outside the picture */
    let n = P.findIndex(p => { const s = size(p[1]) * PXM; return p[1] > 400 && (!at.turned && p[0] - 2.35 * s > hide && p[0] + 2.6 * s < hide2 && s < 58 || p[0] - 2.4 * s > right || p[1] - 1.5 * s > foot); });
    n = n < 0 ? P.length - 1 : n;

    /* speed on the picture: grows gently while the car comes nearer */
    const v = small ? (s) => table([.23, .36, .55, .8, .97], [50, 54, 60, 66, 72], s) : (s) => table([.23, .36, .55, .8, 1, 1.4], [62, 68, 84, 108, 134, 170], s);
    const T = [0]; for (let i = 1; i <= n; i++) T[i] = T[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / v(size((P[i][1] + P[i - 1][1]) / 2));
    const way = Math.min(22, Math.max(at.turned ? 9 : 16, T[n])), all = way + 2.4, f = way / T[n]; for (let i = 0; i <= n; i++) T[i] *= f;
    const now = (t) => { let i = 0; while (i < n - 1 && t > T[i + 1]) i++; const g = Math.min(1, Math.max(0, (t - T[i]) / (T[i + 1] - T[i]))); return [0, 1, 2, 3].map(j => mix(P[i][j], P[i + 1][j], g)); };

    /* which view of the sheet when: change half way between two directions */
    const cut = []; { let i = 0; const aim = (t) => now(t)[2]; let j = VIEWS.findIndex((w, q) => q === VIEWS.length - 1 || aim(0) > (w[0] + VIEWS[q + 1][0]) / 2); cut.push([0, j]);
      while (j < VIEWS.length - 1) { const h = (VIEWS[j][0] + VIEWS[j + 1][0]) / 2; while (i < n && P[i + 1][2] > h) i++; if (i >= n) break; cut.push([mix(T[i], T[i + 1], (P[i][2] - h) / (P[i][2] - P[i + 1][2] || 1)), ++j]); } }
    const wide = (a) => 4.2 * Math.abs(Math.cos(a * RAD)) + 1.62 * Math.sin(a * RAD);
    const put = (t, j) => { const [x, y, a] = now(t), s = size(y) * PXM / SHEET, c = 1 + step(78, 68, a) * (wide(a) / wide(VIEWS[j][0]) - 1);
      return `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${(s * c).toFixed(4)},${s.toFixed(4)})`; };
    const cell = (j) => { const w = VIEWS[j], r = SHEET / w[3]; return `scale(${r.toFixed(4)}) translate(${-w[1]}px,${-w[2]}px)`; };
    const HUB = 66;                          // from this direction on the near wheels are in full view and turn on their own
    const turn = (j, front, t) => hub(VIEWS[j][0] * RAD, front, VIEWS[j][4]) + ` rotate(${(now(t)[3] / .292 / RAD).toFixed(1)}deg)`;

    if (calm.matches) {                      // parked where it can be seen best
      const t = T[P.findIndex(p => p[1] > 400 && p[0] >= (small ? 614 : 1117))] || way * .8, j = cut.filter(c => c[0] <= t).pop()[1];
      car.style.cssText = `opacity:1;transform:${put(t, j)}`; sheet.style.transform = cell(j);
      hubs.forEach((h, i) => { h.style.transform = turn(j, !i, t); h.style.opacity = VIEWS[j][0] < HUB ? 1 : 0; }); return;
    }

    const o = (t) => Math.min(1, t / all), opt = { duration: all * 1000, iterations: Infinity, delay: -(at.turned ? 900 : 8200) };
    const K = []; let c = 0;
    const stops = [...T.map((t) => [t, 0]), ...cut.slice(1).map(q => [q[0], 1])].sort((a, b) => a[0] - b[0]);
    for (const [t, sw] of stops) { if (sw) { K.push({ offset: o(t), transform: put(t, cut[c][1]) }); c++; } K.push({ offset: o(t), transform: put(t, cut[c][1]) }); }
    K.push({ offset: 1, transform: put(way, cut[c][1]) });
    const show = [{ offset: 0, opacity: 0 }, { offset: o(.9), opacity: 1 }, { offset: o(way), opacity: 1, easing: 'step-start' }, { offset: 1, opacity: 0 }];
    moves.push(run(car, K, opt), run(car, show, opt));
    moves.push(run(sheet, [...cut.map(q => ({ offset: o(q[0]), transform: cell(q[1]), easing: 'step-end' })), { offset: 1, transform: cell(cut[c][1]) }], opt));
    moves.push(run(body, [1, .986, .998, .984, .996, .988, 1].map(y => ({ transform: `scale(1,${y})`, easing: 'ease-in-out' })), { duration: 5200, iterations: Infinity }));
    const on = cut.findIndex(q => VIEWS[q[1]][0] < HUB);
    if (on > 0) hubs.forEach((h, i) => {
      const F = [{ offset: 0, opacity: 0, transform: turn(cut[on][1], !i, cut[on][0]) }]; let t0 = cut[on][0];
      F.push({ offset: o(t0), opacity: 0, transform: turn(cut[on][1], !i, t0) });
      for (let q = on; q < cut.length; q++) { const a = cut[q][0], b = q + 1 < cut.length ? cut[q + 1][0] : way, parts = Math.max(1, Math.ceil((b - a) / .5));
        for (let r = 0; r <= parts; r++) { const t = mix(a, b, r / parts); F.push({ offset: o(t), opacity: 1, transform: turn(cut[q][1], !i, t) }); } }
      F.push({ offset: 1, opacity: 1, transform: turn(cut[cut.length - 1][1], !i, way) });
      moves.push(run(h, F, opt)); });

    /* sand behind the back wheels: rises, drifts back, is gone */
    dust.forEach((d, i) => {
      const F = [], life = 2.1; let flip = i;
      for (let t = .5 + i * life / 3; t + life < all; t += life) { flip++;
        const [x, y, a] = now(Math.min(t, way)), s = size(y) * PXM, side = flip % 2 ? -.66 : .66, r = seen(a * RAD, -1.42, side, .05), b = seen(a * RAD, -2.5, side * 1.05, .22);
        const on = t < way - .3 && a < 104 ? step(.30, .62, size(y)) * .95 : 0, q = (p, z) => `translate(${(x + p[0] * s).toFixed(1)}px,${(y + p[1] * s).toFixed(1)}px) scale(${(s * z / 46 * (flip % 3 ? 1 : -1)).toFixed(3)},${(s * z / 46).toFixed(3)})`;
        F.push({ offset: o(t), opacity: 0, transform: q(r, .30), easing: 'ease-out' }, { offset: o(t + life * .22), opacity: on, transform: q([mix(r[0], b[0], .42), mix(r[1], b[1], .42)], .62), easing: 'linear' }, { offset: o(t + life - .001), opacity: 0, transform: q(b, 1.05) }); }
      if (F.length) { F.unshift({ offset: 0, opacity: 0, transform: F[0].transform }); F.push({ offset: 1, opacity: 0, transform: F[F.length - 1].transform }); moves.push(run(d, F, opt)); } });
  }

  const ready = () => { const img = picture(); if (img && sheet.complete && sheet.naturalWidth) { build(); if (!shown) { shown = 1; box.classList.add('on'); } } };
  world.addEventListener('load', ready, true); sheet.addEventListener('load', ready);
  new ResizeObserver(ready).observe(world); calm.addEventListener?.('change', () => { last = ''; ready(); });
  (sheet.decode ? sheet.decode() : Promise.resolve()).then(ready, () => box.remove());
};
