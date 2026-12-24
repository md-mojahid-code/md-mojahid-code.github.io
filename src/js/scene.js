/*  Two living pictures for the first screen.
    day(world)     a car drives along the beach
    night(poster)  the southern sky over the penguins
    Only transform and opacity move, on the compositor. Nothing runs per frame in script.
    Everything stands still while <html> has the class "away", while the page is hidden, and with prefers-reduced-motion. */

const file = (name) => '/assets/scene/' + name;
const HTML = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- one switch for everything that moves ---------- */
const live = new Set();
const still = () => HTML.classList.contains('away') || document.hidden;
const sync = () => { const s = still(); for (const a of live) { if (s) a.pause(); else if (a.playState === 'paused') a.play(); } };
new MutationObserver(sync).observe(HTML, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', sync);
const run = (el, frames, opt) => { const a = el.animate(frames, opt); live.add(a); if (still()) a.pause(); return a; };
const end = (a) => { if (a) { live.delete(a); a.cancel(); } };

const el = (cls, parent, tag = 'div') => { const e = document.createElement(tag); e.className = cls; if (parent) parent.append(e); return e; };
const pic = (cls, src, w, h, parent) => { const i = el(cls, parent, 'img'); i.alt = ''; i.width = w; i.height = h; i.decoding = 'async'; i.draggable = false; i.src = src; return i; };
const mix = (a, b, f) => a + (b - a) * f;
const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const table = (xs, ys, x) => { let i = 0; while (i < xs.length - 2 && x > xs[i + 1]) i++; return mix(ys[i], ys[i + 1], Math.min(1, Math.max(0, (x - xs[i]) / (xs[i + 1] - xs[i])))); };
const RAD = Math.PI / 180;

/* where a picture with object-fit: cover really lies inside its frame */
function lies(img, frame) {
  const a = img.getBoundingClientRect(), b = frame.getBoundingClientRect(), nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
  const k = Math.max(a.width / nw, a.height / nh), pos = getComputedStyle(img).objectPosition.split(' ');
  const at = (p, room) => p.endsWith('%') ? room * parseFloat(p) / 100 : parseFloat(p) || 0;
  const turned = new DOMMatrix(getComputedStyle(img.closest('picture') || img).transform).a < 0;
  return { turned, x: (turned ? b.right - a.right : a.left - b.left) + at(pos[0], a.width - nw * k), y: a.top - b.top + at(pos[1] || '50%', a.height - nh * k), w: nw * k, h: nh * k, ratio: nw / nh, W: b.width, H: b.height };
}

/* way of the car: x, y in pixels of the wide picture, direction of the nose, metres driven */
const WAY = [[660.3,234.0,157.1,0.0],[648.4,235.2,155.9,1.14],[636.5,236.5,154.7,2.28],[624.5,237.9,153.5,3.42],[612.6,239.4,152.2,4.55],[600.7,241.0,150.9,5.69],[588.8,242.6,149.6,6.83],[577.0,244.3,148.2,7.97],[565.1,246.1,146.8,9.11],[553.3,248.1,145.3,10.25],[541.4,250.1,143.7,11.4],[529.6,252.2,142.1,12.55],[517.8,254.5,140.3,13.71],[506.1,256.9,138.5,14.88],[494.4,259.5,136.6,16.06],[482.7,262.3,134.5,17.26],[471.0,265.2,132.4,18.47],[459.5,268.4,130.2,19.71],[448.0,271.8,128.0,20.97],[436.5,275.5,125.8,22.26],[425.2,279.5,123.5,23.59],[414.0,283.8,121.3,24.95],[402.9,288.4,119.0,26.35],[392.0,293.4,116.8,27.8],[381.2,298.8,114.6,29.29],[370.7,304.6,112.4,30.83],[360.5,311.0,110.1,32.43],[350.7,317.9,108.0,34.1],[341.4,325.4,105.9,35.83],[332.6,333.6,103.9,37.62],[324.5,342.4,102.0,39.47],[317.0,351.8,100.3,41.36],[310.3,361.8,98.7,43.28],[304.4,372.2,97.2,45.21],[299.4,383.1,95.8,47.14],[295.3,394.4,94.4,49.05],[292.2,406.0,93.1,50.93],[290.2,417.8,91.8,52.78],[289.2,429.8,90.6,54.57],[289.2,441.8,89.3,56.31],[290.3,453.7,88.1,57.98],[292.5,465.5,86.9,59.58],[295.6,477.1,85.6,61.1],[299.6,488.4,84.4,62.54],[304.5,499.4,83.1,63.9],[310.2,509.9,81.8,65.18],[316.7,520.0,80.4,66.38],[323.9,529.6,79.0,67.5],[331.7,538.8,77.5,68.54],[340.0,547.4,76.0,69.51],[348.8,555.6,74.5,70.42],[358.1,563.2,72.8,71.26],[367.7,570.4,71.2,72.05],[377.6,577.2,69.5,72.79],[387.8,583.5,67.8,73.47],[398.2,589.5,66.1,74.12],[408.9,595.0,64.4,74.72],[419.7,600.3,62.7,75.3],[430.6,605.2,61.0,75.84],[441.7,609.9,59.3,76.35],[452.8,614.3,57.7,76.84],[464.1,618.5,56.0,77.31],[475.4,622.4,54.2,77.76],[486.8,626.1,52.4,78.19],[498.3,629.6,50.5,78.6],[509.9,632.9,48.6,79.0],[521.5,636.0,46.7,79.38],[533.1,638.8,44.9,79.74],[544.8,641.6,43.3,80.09],[556.5,644.1,41.9,80.44],[568.3,646.6,40.7,80.77],[580.0,649.0,39.6,81.1],[591.8,651.2,38.8,81.43],[603.6,653.5,38.1,81.75],[615.4,655.7,37.6,82.06],[627.2,657.9,37.3,82.38],[639.0,660.0,37.0,82.69],[650.8,662.1,36.8,83.0],[662.6,664.3,36.7,83.31],[674.4,666.4,36.6,83.61],[686.3,668.5,36.4,83.92],[698.1,670.6,36.3,84.22],[709.9,672.7,36.1,84.52],[721.7,674.8,35.8,84.82],[733.5,676.9,35.5,85.12],[745.3,678.9,35.2,85.42],[757.2,680.9,34.9,85.71],[769.0,682.9,34.7,86.0],[780.9,684.9,34.4,86.29],[792.7,686.8,34.2,86.58],[804.5,688.7,34.1,86.87],[816.4,690.7,34.0,87.15],[828.2,692.6,33.9,87.44],[840.1,694.5,33.9,87.72],[851.9,696.4,33.9,88.0],[863.8,698.4,33.9,88.28],[875.6,700.3,33.9,88.56],[887.4,702.2,33.9,88.84],[899.3,704.1,33.9,89.12],[911.1,706.1,33.9,89.4],[923.0,708.0,33.9,89.68],[934.8,709.9,33.9,89.95],[946.7,711.8,33.8,90.23],[958.5,713.8,33.8,90.5],[970.4,715.7,33.8,90.78],[982.2,717.6,33.7,91.05],[994.1,719.5,33.7,91.32],[1005.9,721.4,33.7,91.59],[1017.8,723.3,33.6,91.86],[1029.6,725.2,33.6,92.13],[1041.4,727.1,33.6,92.4],[1053.3,729.0,33.5,92.66],[1065.1,730.9,33.5,92.93],[1077.0,732.8,33.5,93.19],[1088.8,734.7,33.5,93.46],[1100.7,736.6,33.5,93.72],[1112.5,738.5,33.4,93.98],[1120.4,739.8,33.4,94.16],[1156.0,745.4,33.4,94.94],[1191.5,751.1,33.4,95.71],[1227.1,756.8,33.3,96.48],[1262.6,762.4,33.3,97.24],[1298.2,768.1,33.3,98.0],[1333.8,773.7,33.2,98.74],[1369.3,779.3,33.2,99.48],[1404.9,785.0,33.2,100.22],[1440.4,790.6,33.1,100.94],[1476.0,796.2,33.1,101.67],[1511.6,801.8,33.1,102.38],[1547.1,807.4,33.1,103.09],[1582.7,813.0,33.0,103.8],[1618.2,818.6,33.0,104.49],[1653.8,824.2,33.0,105.19],[1689.4,829.8,33.0,105.87],[1724.9,835.3,33.0,106.56],[1760.5,840.9,32.9,107.23],[1796.1,846.5,32.9,107.91],[1831.6,852.1,32.9,108.57],[1867.2,857.6,32.9,109.23],[1902.8,863.2,32.8,109.89],[1938.3,868.7,32.8,110.54],[1973.9,874.3,32.8,111.19],[2009.5,879.8,32.8,111.83],[2045.0,885.4,32.7,112.47],[2080.6,890.9,32.7,113.1],[2116.2,896.4,32.7,113.73],[2151.8,901.9,32.7,114.35],[2187.3,907.5,32.7,114.97],[2222.9,913.0,32.7,115.58],[2258.5,918.5,32.6,116.19],[2294.1,924.0,32.6,116.8],[2329.6,929.5,32.6,117.4],[2365.2,935.0,32.6,118.0],[2400.2,940.4,32.6,118.58]];
/* views in the sheet: direction, left, top, pixels per metre, steering */
const VIEWS = [[156.0,1448,609,16,0.047],[153.4,1527,609,16,0.049],[150.8,1196,609,17,0.052],[148.2,1280,609,17,0.056],[145.6,1364,609,17,0.06],[143.0,1018,609,18,0.064],[140.4,1107,609,18,0.069],[137.8,736,609,19,0.073],[135.2,830,609,19,0.077],[132.6,924,609,19,0.079],[130.0,540,609,20,0.079],[127.4,638,609,20,0.078],[124.8,334,609,21,0.076],[122.2,437,609,21,0.074],[119.6,226,609,22,0.071],[117.0,0,609,23,0.068],[114.4,113,609,23,0.066],[111.8,2063,512,24,0.063],[109.8,1817,512,25,0.06],[107.8,1940,512,25,0.056],[105.8,1689,512,26,0.052],[103.8,1556,512,27,0.048],[101.8,1418,512,28,0.043],[99.8,1271,512,30,0.039],[97.8,1119,512,31,0.035],[95.8,957,512,33,0.033],[93.8,785,512,35,0.031],[91.8,603,512,37,0.031],[89.8,412,512,39,0.032],[87.8,211,512,41,0.034],[85.8,0,512,43,0.038],[83.8,2011,390,45,0.043],[81.8,1780,390,47,0.049],[80.2,1540,390,49,0.055],[78.6,1295,390,50,0.062],[77.0,1045,390,51,0.069],[75.4,790,390,52,0.077],[73.8,530,390,53,0.085],[72.2,0,390,54,0.093],[70.6,265,390,54,0.101],[69.0,1971,260,55,0.109],[67.4,1696,260,56,0.117],[65.8,1136,260,57,0.123],[64.2,1416,260,57,0.13],[62.6,0,0,58,0.136],[61.0,284,0,58,0.142],[59.4,568,0,58,0.149],[57.8,852,0,58,0.157],[56.2,1136,0,58,0.167],[54.6,1420,0,58,0.179],[53.0,1704,0,58,0.191],[51.4,1988,0,58,0.202],[49.8,0,130,58,0.21],[48.2,284,130,58,0.214],[46.6,568,130,58,0.214],[45.0,852,130,58,0.207],[43.4,1136,130,58,0.194],[41.8,1420,130,58,0.172],[40.2,1704,130,58,0.141],[38.6,1988,130,58,0.098],[37.0,0,260,58,0.032],[35.4,284,260,58,0.044],[33.8,568,260,58,0.005],[33.2,852,260,58,0.002]];
/* ====================================================================== day */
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

/* the sky over South Georgia (54 S) at 1.5 h star time, a night in October: azimuth, height, magnitude, colour index B-V.
   Positions: HYG database (Hipparcos, Yale), CC BY-SA 4.0 */
const NAMED = {sirius:[91.12,20.01,-1.4,0.01],canopus:[119.46,48.14,-0.6,0.16],alphaCen:[189.31,25.67,-0.0,0.71],rigel:[66.21,26.08,0.2,-0.03],betelgeuse:[66.31,7.47,0.5,1.5],hadar:[184.58,24.57,0.6,-0.23],acrux:[171.97,27.75,0.8,-0.24],mimosa:[174.18,24.0,1.2,-0.24],gacrux:[171.46,21.76,1.6,1.6],gammaVel:[128.25,31.77,1.8,-0.14],avior:[140.51,39.01,1.9,1.2],atria:[200.33,38.26,1.9,1.45],deltaVel:[138.99,33.48,1.9,0.04],naos:[121.72,27.02,2.2,-0.27],suhail:[134.43,22.28,2.2,1.67],lCar:[152.26,34.52,3.7,1.01],etaCar:[157.78,28.38,6.2,1.0]};
const CODE = '#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~';
const STARS = '#C)Y-m?O1|/F,O+*/bWR8X0#/M-@/|0.-@/|?N0K0E8f0P0rh4#l1>2v/k12a/+X1NS^4z1P.n-81LeS-H1hjL+21hjC(f1hAf0K2)RQ392Cfp*_2]3p3i2b]l,k2^:X8u2^l3)T2xVb.,3)b=4d2xCo3S30Yg4A2x0]/238c|#l3;-V0R3<_*0;38oI)P384C5.3BhiCN3@Cu+x3?l}3L3=t82y3Ij.5)3T*VE73UW36&3WGc9?3b&h7g4%<X4s3n>6/u3ob^443n]>2d40<B8b4;rM244@lA),4.Sc3[4YCC7v4Ihl2~4M(j,k4O2T724YnC(x4HN#<.4LG(4o4YXzC<4v1=4J4eZ%744eCUBL4eXM3P4es{3;4eK?D&4oBO-<4r.X.O4~mx*f4~,Z),4~WU3j55fO(,4~l5-h5/qx)(4~S65*4~Le6E5>fO(L5>?H1I5Q?}3h5?TR1k5?Wb#95I2*>55Y4B1g5[hj*=5Xny&%5k/)0Z5Y6T4^5a_Z0x5jO=4<5XO#-H5_ru5&5YcY5a5hr16w5hF=2.5m^J425])7-:5tIE-*5t*;.C5t5*0s5yGc2X6%nE@F6%Nv1/6BL0?v6<6b3]6@61,/650,-c64T)9&6AM22,6=q.3+6FT7<l6@Y(1n6?%=@86;B4.[642S;{6@WP2K69g8(A64g.9;6DNuEC6AR}6:65Uj-t69bC6*646wA+6AD9=268>%5r6?Rl,567_m+J66,q5p6[:M9u6[n#3~6[j#:76YMB1Y6Pg3)U6Ns/#(6NlX,<6P=S0Z6cY|/A6Ndw&#6]_5,?6Nl<+G6O)d1]6NVA<*6ZY|1Q6]=Q(86ZC:/+6R:I0&6v@B:;6wTK676j2v=s6{Rg<)6tIb.&6u^5-N6jqu%f6lqv=L6l4Y,i6y[k8L6pUa7q6m*c1-6k@0026kk;%s6jq>.X6wq1:f6wHN*]6ybO/56j&f4A6oYk;z6pL30N6uiC%Z6li{,#6j(#)m78a64A7<_m2V7*k]#f7:s=1.7;lj*b7*k[0i7-ZxG37,9v,<7:TW4@7,,y)976IX4b7*%PE|76;m,x7+Kk0y7-^i9}7<][1g75kJ4@78XCFv7+/=&V7./|0X75i}@i7._:2{708F%q7F/n@k7O-1*t7EBV,+7M)@<57JJS5%7Erg(X7Djm9q7Qbj9B7Eg,GV7K%Z,77H.c1r7Da^&Q7H0nDn7i%u<87a?*C)7e%F+07cc,+p7_m6,%7aQX&47p1)2t7_WM0q7lYi#]7a0YA@7b^52n7ah6.z7cQu6R7aet;67o.n7g7r*>#s7vDP#S7k^r2J7ekV)Z7_b#+N7oiD*)7fs[7D7dO*?_7d;?1o7_Z3<%7nR~4E7rQl0T7dgF)x7hoL*47p(J+{7|H+:k7|Tc:A7{,)1T8#0@357{<c8,7z;S-z7{gw&{7z>96k8,?v/<7{VG*_7},c)<7z2W(07~Bd-g7{B[)}7zst:18&I9:-8+iN&E7z.O#?7z:8/X8-FO638/?{0(7zI81=8.#o7h82(B4O8*GZCt8-9<?58#@J-A8&Hk1382HG/f7~iO,H7z/v2q7{/%#:7zLv/38(Wa1h82_f:X7z,0-.8H]i,i8:rC-i8;*t.G8J>6548:2e%R8<K>5/8:XV9d8BZs*]8IK)Dh8K5G&E8Gkv1,8>1y;o8FG@6t8?G01}8:tgG,8;.I+,8;Gl>+8GQ*5>8:VH1V8;Mj+g8JUR4v8;dF0o8;dP2K8D2@,R8HD_1V8;;K1L8<n}&@8:7y;c8dnx+28TJ/Du8hiD)}8U0vBt8b0B.h8TR-.r8dXp2i8icf0D8Utj#)8T/ZAV8d-L,88TV+168hZN1}8[U:([8bnx(58VAX*:8W+E;i8U%w%88X0_/u8SIQ(z8hZU2~8bZr.y8Uav.y8UbX0,8TC*.u8hK.5Q8TM*,z8[_M&U8Un_1>8Y*j<B8U(X+98Wf),Q8boG+38Z#N*F8Y(G([8UM.>y8bCk3B8UBm0Y8aBE/G8UW52#8[p=-e8aO#-H8]2l#(8p<H/+8v@^0J9(W[9)8qa5+Q8}pk%e8|#m)b8s6:0Q8rP53O8qih9{9)Ad.18qIm4z8|X92@9(b00|8|3e5k8rXd%?8qM&F?8v&M)d9*G%@r8w.l-a9(Jd(;9(KT)=8{b~+48qfG2-8}-m-s8pG{<_8pA0&Q8{JE%T8~[@7W8r^w2C8qIv2B8tq<,.8t).G/8sQ&8?8vMI2>8sg_-S8{H.7791^W429Ap~%x90]gD19?0=+19@Dn.d94Kw%>91Ye4E91h6/u9:ox7:9>1B/J933r#A9@j3C;9?.j3r950Z/790Gj/h91M.&l97hx)v95ta9,94LW3[91Tz5v9;d,3|91-J1e90Yc4/91(q(=95P*A/9?8w:]9<Qi9>9090.%9A<:/:90>5*S9@S>+e9=_4,r91V|F{93D14t90?8.o9BGT.<9@ON4990bo+b92m4*I90+[%391Ez2W90Pw649<@=-r94TY0=91c7%@99ju2q9?H)+y9Ud23M9[sX,U9L(u5W9XFc6D9LDb%f9WHu*B9MMY%W9XQn#;9]Yy489K;b7v9J?k/09Jb&8}9K-T,p9J-A&59KVS0@9QYz(b9S^R3H9Kf&9~9N/H+v9Wco/}9Qr3)99Klt6n9R(I0T9Y1>6W9L&{&49S45+59]99(B9Vao0I9L4U/79K6Y129NH&879MMD-G9Wkh#i9L6DA69OK=7A9ZRT5d9JL+%E9Q]J279WG28H9^>K,w9LME129L[h8&9^/v,~9foy0:9r(?#59qIcDi9v=A8l9sYK5j9gq..M9pPwGR9i0N.{9n0P.|9g>}*E9wC]#R9v_85Z9v,H?f9f,>4z9i,y,>9g@h4>9v8U(o9fB+(J9sNh/|9je^-v9gmM,/9mq@*K9r)q%k9m>F8(9g6m/K9g:^,r9tWF&F9w]^2C9pP54b9n3^8i9sOL>K9xEg0W9mMs3R9uR11E9f]u3a9p^{.Z9x#A+C9jJ[#g9rU6-R9rl7&*9f.m5q9r9b4f9uCZ3F9f?>)h9kKi1|9fgl/89g6W=d9l3}/#9jLi>39u/x#d9lHe4^9pJD3D9wat869wd^719sdk,D9ik<1c9g@Y?P9wEl9?9rF4)G9o5>80:&5.6z:/Qy>s:&4G-):%5K+B:%@l-f:-SQ92:3SB.[:1f:9Z:&tq?n:8:S@a:%.6-v:2A;3f:%F[23:&^M;Y:&[M19:2#n)g:)%G&v:*Vi?.:/8K+Y::I?3O:%NW4w:+X52T:4bO/5:&ip25:(h4Db:55%)_:&J)7E:2Bt,,:3Gy/r:%Mm1U:%R<2N:&Qj.Z:&[{3g:&tG#]:3k7@[:5#R-*:)P.?R:&nY6,:&gxA9:1/Q@&:&-O08:-Cm3@:%ZV2i:*dO&3:4ko5Y:3-B0I:&H37[:5G536:3Nz/Q:8QO0S:&[O1;:,_3(*:*0N.{:(lz(i:2qQ->:&n~?P:-H{?r:2Eh84:-Hf8u:9Ka:/:(;c%O:,Is3z:5KL3W:&X51.:&Xh*):(]+1x:3rE&):)7v0J:ONI3):@Xp5m:DW&*[:B]921:B[X)5:FaF4,:DfF#Z:Bmm)4:HE.=4:L7t-w:O?])/:HR+8Q:Cj/2q:K(D2M:C@D*N:ONX1I:ER[5U:Fam7b:ObG,N:A(>*f:C(y&~:QX9@1:M:H7u:?R;<e:P=q+h:BHV/Q:@My4V:@O?4A:A[v3=:Gj-0~:NLOA?:R3d-Z:A4%)Q:NP;8P:TV^9k:BIi,V:KoD3U:N*c3c:SJ);~:MDr6&:DJ32n:@K1/o:BLq1W:DXV#=:Q19+9:B6{.+:N7{,&:QWV&<:L)[17:E1R##:D8s)K:SIV4q:@Gl1g:F[:3Y:A[K2(:Ago11:EjE-L:L?%3Z:AKS4-:@PC3*:AP3*B:EYt45:ApY(-:LL}Fw:H#z:I:A)_<F:CL?C[:L*t3}:Q0E.g:EDd40:BG#*n:BNR/7:Ac=(q:L1c2w:@@V6V:L>w4N:NF)/1:U.d)_:_R83h:hQ(1z:[XK5e:hX^13:^Z#,(:afH-1:[n4+j:oalBe:h5P-%:ZAp5b:[P~6::[Ti/u:aXz4V:qb.1x:_ii9{:lsO1<:civ?d:f#=2a:[HUB@:_&Z%L:^847::c,q%n:Z7d1x:oF=:F:b9v-[:]Wi;*:]Z(:,:]ZQ*|:[nV4K:br9B=:egAA=:h0p2S:[;,8v:]Ea=):a==0*:Z@J/o:hf]=n:k?rA/:hT%AK:h9y-n:^Df4y:^TS3]:_AM<.:hNB1i:aMb-^:j]h*N:lsr+V:as^:v:g(j/q:[.%+R:^BO-?:fEA*i:m]d#e:[dV2I:blr#E:]qY.J:]jkA4:[8yA;:i*2.E:n)-,5:j*<+5:aBo*V:^V^:a:[Ln3-:[Yy4>:[,m,s:b/7-b:ZMY@,:hUC8E:b^7;c:cR^*4:a_[4[:]]W+t:]bV/&:]&C+*:zBY1<;)O4-H;&rm-?:}/5-M:v2_.h:v5q-^;*7^#D;*AL1N:vE(0l:~I*3?:v?m#W;&XN29:zi42-:{ni(Y:w@1?T:|3:,R:wRp>>;(A7/{;-XO-8:zgo8=;,si*6:~#02,:},m9=:x&L,|:{J77~:wW981:|_L/c:w_r09;-eY/p:xiG+{:yj}-k:y&?+E:{..2~;%0W%T:yGp9_;+:@-g:wXt)%:yj5*S;&o&8*:xr%=(:z#E*~:{)|%H:wBP1I:vid78:wT7=N:w:p+2:xB[1N:vEC3E:wF32T:w@,5~;,Dq2::wDd(d:w]406;/t.)T:w*.*X:z6g,B;,MA1S:zap=5:{[e:.;&Ug&k:xkL1R:wn%.I:x&V4K;&B;>m:}9}8I;&/l#^:x6y(::z8=%n:{FB1-;*S&22:y]d/I:wc]2n:xo(*w;-rf+N:yisG,;)*#8=:wJ|D#;)%^+3:w<*:f;*ZZ>-:x=|0T:|Ja1;:wS(7[;(OH4O:wQz1[:w^H&<:wd@;n;(kd/1;)p@/~;/eV>6:{,~5l;C@[==;>-p+t;6Z]?N;78t3H;9?}0d;B<w,+;9[J;x;7Xp8o;CY]96;H_c:V;BZ1,);Daw(g;If1+~;FoD&F;7t#,2;;WOA?;G+v#D;;Kr/D;9X)24;=d2-,;7tG6u;>nY;,;8#hCt;E#(4_;70z30;A6j.C;8>o(h;=F<0r;6Mh2Q;6.g6<;>4P1K;A8s2~;8=6%t;FOM49;7KX();Ea30F;>m^A6;;n#FI;8#e=];A,D18;7+g,/;F*_%N;8@a9Q;8L{:j;7J>8+;=Sv*F;LZ1,e;BsX&A;7lp7=;DnV56;Aes>};EYVE+;7]oBt;<&A(>;E8y1R;6V.:*;8P;./;BYj4a;6[v(U;7ib*+;7,B>h;B*J)[;8*Q&5;8:|6v;<6E*y;7He29;6M:6#;EL[4^;IBJ%E;DPF%e;;tu:j;:M/Fx;>&f01;7S{B4;7.v70;84b4z;8+.%7;:A@&s;=_V;a;8f~#E;<gt-a;Ftv%X;=sp0+;8tLD;;<-%%P;B<J7G;H?~8o;I?D7W;CZT=M;ESM52;@Yp)y;8l341;:>Y9d;c>465;P43)f;b3C(S;]A~01;R^R6m;Rc+5v;_i#(y;[j-*V;cq22f;Q0Q9S;[;&:^;R6M02;^S&>J;cEF6J;XO@4?;QM4/B;QNO/K;QNl.N;dSQ1~;RVX5*;a]G/m;Sd{<-;TgV4>;V[CG^;dMk7k;^Qf%u;Rid#9;Qfy;r;Sn|1P;Rs..f;TBtA1;UG9:d;W@80:;_Cx)R;ZQ=.E;PVP0w;dQS%Q;b]N6O;Qt67J;[myEG;Q#+76;T-X<l;UJsBq;c@K6+;Q>@0h;P<~+A;]P(8P;XH#/?;_Q_5E;QJl*V;TS*,V;c^L2/;P^j2y;Tbo(*;^h96g;Zn/(x;QrE&);S/m2u;a0l1N;c+M&L;Q,T({;S-8%K;QIL<:;T62+M;UJ2:f;c>T,4;U:D%7;cEN1X;Q>8&P;bM.&l;X&b7=;c+J5s;P3.7};S;@3-;d[a>L;TE+09;dH%-I;cR_3J;TT1&U;Reb&@;ah[(B;[qD&(;QoF1_;S(C7/;^=@92;]460.;c3/*V;W?P6l;]>l4m;Q?*3P;QB&-P;PA^+k;]NP7j;aMR)t;]Q}.g;_kR+Y;Rrx/-;R#Z=w;e0v)O;]8{)1;aV^:_;QS<&;;Rbd#M;Se;11;W2f3|;R>M0Q;PGV6a;b?S,B;^BF.7;]Xl(|;dYw+y;e_o84;Vj&7D;Ru,+_;Qrx1c;T/o5D;V[_?[;XE/<D;T;~6];P;r.p;U@).*;Qd]56;RfZ;1;]fe;+;amF,=;Xkc1a;Wdb@F;w3N;T;|8a,*;n>F*E;mKk4E;mAr(q;lNg6e;pJ3#n;~XY5#;nTJ.:<#f_,s;m[,G_;{_3BH;q:]Eh;y]gA%;v&I.2;o*J#o;n0Z/7;l0X)#;x]H<^;xE**K;oLc1W<#W_,p;qk@%.;mtc#;;no{2<;nr9?f;t]tBB;w-k-v;mT7<l;rIi5};uNt4h;tKw&4;y^*2@;p-y-a;lKC<<;m?7/z;l?v,8;lIi61;n?y)K;rdV&{;}f&8*;zql5W;m3:Am;t(,55;y.3%W;w1e)r;o1o(C;t>H3f;y=K,2;qM)7#;lPu4@;sN3#J;qVE2^;mTv&,;rb&-9;oc9-K;mlX,<;ok>7@;z&{&4;t';
/* ==================================================================== night */
/* true colours of the stars from their colour index: blue-white, white, yellow, orange, red */
const HUES = [[-.35, 150, 180, 255], [-.15, 172, 198, 255], [.05, 208, 222, 255], [.35, 242, 244, 255], [.65, 255, 240, 214], [.95, 255, 218, 168], [1.25, 255, 192, 122], [1.55, 255, 146, 84], [1.9, 255, 112, 66]];
const hue = (c) => [1, 2, 3].map(j => Math.round(table(HUES.map(h => h[0]), HUES.map(h => h[j]), c)));
const rgba = (c, a) => `rgba(${c},${a})`;
/* a star as a lens draws it: white heart, coloured body, wide soft light */
const glow = (c, heart, body = .55) => `radial-gradient(closest-side,#fff 0,#fff ${heart * .55}%,${rgba(c, .95)} ${heart}%,${rgba(c, body)} ${heart * 1.7}%,${rgba(c, body * .34)} ${heart * 3}%,${rgba(c, .07)} 62%,transparent)`;
const heart = (m) => m > 3.4 ? Math.max(.34, .80 - .17 * (m - 3.4)) : .80 + .335 * Math.pow(3.4 - m, .92);      // radius of the bright middle in points
const wide = (m) => 4.2 + 3.1 * Math.pow(Math.max(0, 3.6 - m), 1.05);                                             // radius of the light around it

export const night = (poster) => {
  if (!poster || poster.querySelector(':scope > .sc-night')) return;
  const box = document.createElement('div'); box.className = 'sc-night'; box.setAttribute('aria-hidden', 'true'); poster.prepend(box);
  const sky = el('sc-sky', box, 'canvas'), lights = el('sc-lights', box), halo = el('sc-halo', box), moon = pic('sc-moon', file('moon.webp'), 420, 420, box);
  const milky = new Image(); milky.src = file('milky.webp');
  let moves = [], fall = null, last = '', turn = 0;

  const picture = () => [...poster.querySelectorAll('img')].find(i => !box.contains(i) && i.naturalWidth && i.offsetWidth && /ice-night|night-far/.test(i.currentSrc || i.src));

  /* The sky is drawn in small bites, on a sheet of its own: whatever else moves on the page meanwhile keeps its rhythm */
  async function build() {
    const img = picture(), W = poster.clientWidth, H = poster.clientHeight; if (!img || !W) return;
    const at = lies(img, poster), big = at.ratio > 2.5, k = at.h / (big ? 644 : 1430);
    const mr = (big ? 112 : 128) * k, seen0 = at.x + (big ? 1338 : 1262) * k, off = seen0 > W - mr, mx = off ? W * .78 : seen0, my = at.y + (off ? 66 : big ? 120 : 22) * k;      // over its light on the water, or in the open sky where that part of the picture is out of view
    moon.style.cssText = `left:${mx - mr}px;top:${my - mr}px;width:${2 * mr}px;height:${2 * mr}px`;
    halo.style.cssText = `left:${mx - 4 * mr}px;top:${my - 4 * mr}px;width:${8 * mr}px;height:${8 * mr}px`;
    const key = [W, Math.round(H / 60), big].join(); if (key === last) return; last = key;
    const me = ++turn; let t0 = performance.now(); const late = () => performance.now() - t0 > 8, pause = async () => { await new Promise(ok => setTimeout(ok)); t0 = performance.now(); return me === turn; };
    moves.forEach(end); moves = []; end(fall); lights.textContent = '';
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, between = (a, b) => a + (b - a) * rnd();

    /* the camera: level with the sea, looking south-south-east; on a wide screen Orion and Sirius come in on the left */
    const horizon = at.y + 255 * k, scale = big ? W * .305 : W * .54, az0 = (big ? 128 : 152) * RAD, cx = W * .5;
    const place = (az, alt) => { const d = az * RAD - az0, h = alt * RAD, q = 2 / (1 + Math.cos(h) * Math.cos(d)); return [cx + scale * q * Math.cos(h) * Math.sin(d), horizon - scale * q * Math.sin(h)]; };
    const back = (x, y) => { const X = (x - cx) / scale, Y = (horizon - y) / scale, r = Math.hypot(X, Y) || 1e-6, c = 2 * Math.atan(r / 2), h = Math.asin(Y * Math.sin(c) / r); return [(az0 + Math.atan2(X * Math.sin(c), r * Math.cos(c))) / RAD, h / RAD]; };

    /* where words stand, where ice or the man stands */
    const pb = poster.getBoundingClientRect(), words = [...poster.querySelectorAll('h1,h2,h3,p,a,button,[data-quiet]')].filter(e => e.offsetWidth && !e.contains(img)).flatMap(e => { const t = document.createRange(); t.selectNodeContents(e); return /^(A|BUTTON)$/.test(e.tagName) || e.dataset.quiet !== undefined ? [e.getBoundingClientRect()] : [...t.getClientRects()]; })
      .filter(r => r.width > 3).map(r => [r.left - pb.left - 8, r.top - pb.top - 6, r.right - pb.left + 8, r.bottom - pb.top + 6]);
    const behind = (x, y) => words.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]), foot = Math.max(H * .28, ...words.map(r => r[3]).filter(v => v < H * .62)), side = Math.max(0, ...words.map(r => r[2])) + 24;
    const calmer = (x, y) => step(foot + 4, foot - 22, y) * step(side + 40, side - 10, x);          // 1 where the words are, 0 in the open sky
    let solid = () => false; try { const c = document.createElement('canvas'), w = c.width = 256, h = c.height = Math.round(256 / at.ratio), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); const a = g.getImageData(0, 0, w, h).data;
      solid = (x, y) => { const u = Math.floor((x - at.x) / at.w * w), v = Math.floor((y - at.y) / at.h * h); return u >= 0 && v >= 0 && u < w && v < h && a[(v * w + u) * 4 + 3] > 90; }; } catch (e) {}
    const man = [...poster.querySelectorAll('img')].find(i => i !== img && !box.contains(i) && i.offsetWidth && /av-|avatar/.test((i.currentSrc || i.src) + i.className)), mb = man && man.getBoundingClientRect();
    const hidden = (x, y) => x < -4 || x > W + 4 || y < -4 || solid(x, y) || Math.hypot(x - mx, y - my) < mr + 2 || mb && Math.hypot((x - (mb.left + mb.width * .53 - pb.left)) / (mb.width * .36), (y - (mb.top + mb.height * .42 - pb.top)) / (mb.height * .44)) < 1;
    /* how loud a star may be: quiet behind words and in the upper part, drowned near the moon */
    const loud = (x, y) => (behind(x, y) ? .5 : 1 - .06 * calmer(x, y)) * (1 - .75 * step(mr * 2.5, mr * 1.1, Math.hypot(x - mx, y - my)));

    /* ---- everything that stands still, drawn once */
    const dpr = Math.min(devicePixelRatio || 1, 2.625, Math.sqrt(4.2e6 / (W * H))), sheet = document.createElement('canvas'), g = sheet.getContext('2d', { alpha: false }); sheet.width = Math.round(W * dpr); sheet.height = Math.round(H * dpr); g.scale(dpr, dpr);
    const top = 0, paper = g.createLinearGradient(0, top, 0, horizon); for (let i = 0; i <= 12; i++) { const q = .10 + .90 * Math.pow(i / 12, 3.2); paper.addColorStop(i / 12, `rgb(${5 * q},${19 * q},${58 * q})`); }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = paper; g.fillRect(0, top, W, H - top);
    const lum = new Float32Array(1), S = 3, mw = Math.ceil(W / S), mh = Math.ceil(Math.min(H, horizon + 6) / S); let bright = lum;
    if (milky.naturalWidth) {
      const c = document.createElement('canvas'); c.width = milky.naturalWidth; c.height = milky.naturalHeight; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(milky, 0, 0); const src = q.getImageData(0, 0, c.width, c.height).data, ppd = c.width / 172;
      const o = document.createElement('canvas'); o.width = mw; o.height = mh; const p = o.getContext('2d'), out = p.createImageData(mw, mh); bright = new Float32Array(mw * mh);
      for (let j = 0, n = 0; j < mh; j++) { if (late() && !(await pause())) return; for (let i = 0; i < mw; i++, n++) {
        const x = (i + .5) * S, y = (j + .5) * S, [az, alt] = back(x, y), u = (az - 44) * ppd - .5, v = (76 - alt) * ppd - .5; if (u < 0 || v < 0 || u >= c.width - 1 || v >= c.height - 1) continue;
        const u0 = u | 0, v0 = v | 0, a = u - u0, b = v - v0, z = (v0 * c.width + u0) * 4, zz = z + c.width * 4, low = .30 + .70 * step(0, 14, alt), l = (1 - .42 * calmer(x, y)) * low * (1 - .8 * step(mr * 3.2, mr, Math.hypot(x - mx, y - my)));
        let s = 0; for (let ch = 0; ch < 3; ch++) { const val = ((src[z + ch] * (1 - a) + src[z + 4 + ch] * a) * (1 - b) + (src[zz + ch] * (1 - a) + src[zz + 4 + ch] * a) * b) * l; s += val; out.data[n * 4 + ch] = 255 * Math.min(1, val / 210); }
        bright[n] = s / 765; const m = Math.max(out.data[n * 4], out.data[n * 4 + 1], out.data[n * 4 + 2]) || 1; for (let ch = 0; ch < 3; ch++) out.data[n * 4 + ch] = out.data[n * 4 + ch] / m * 255; out.data[n * 4 + 3] = m < 3 ? 0 : Math.min(255, m * .31 + rnd() * 1.5);
      } }
      p.putImageData(out, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(o, 0, 0, mw * S, mh * S);
      /* the band dissolves into dust: thousands of suns too faint to name */
      for (let i = 0, n = W * H / 26; i < n; i++) { if (i % 60 === 0 && late() && !(await pause())) return; const x = rnd() * W, y = rnd() * horizon, b = bright[(y / S | 0) * mw + (x / S | 0)] || 0; if (rnd() > .05 + b * 2.4 || hidden(x, y)) continue; const a = between(.10, .34) * (.6 + b * 1.6) * loud(x, y), r = between(.22, .46); g.fillStyle = rgba(hue(between(-.1, 1.1)), a.toFixed(3)); g.fillRect(x - r * .9, y - r * .9, r * 1.8, r * 1.8); }
    }
    { const c = document.createElement('canvas'), n = c.width = c.height = 256, p = c.getContext('2d'), d = p.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = 90; d.data[i + 1] = 120; d.data[i + 2] = 190; d.data[i + 3] = rnd() * 5.5; }
      p.putImageData(d, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, (top + (horizon - top) * .30) * dpr, sheet.width, (horizon - top) * dpr); g.restore(); }   // fine grain, so that the dark shows no steps

    const dot = (x, y, m, c, f) => { const h = hue(c), r = heart(m) * (f < .5 ? .85 : 1), R = wide(m), a = f * Math.min(1, m > 3.4 ? 1.02 - .235 * (m - 3.4) : 1); 
      if (m < 4.4) { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, rgba(h, .42 * a)); q.addColorStop(.3, rgba(h, .13 * a)); q.addColorStop(1, rgba(h, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
      const w = h.map(v => Math.round(mix(v, 255, m < 2.5 ? .55 : .12))); g.fillStyle = rgba(w, a.toFixed(3)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

    /* ---- the stars that live on their own */
    const lamp = (x, y, R, css, parent = lights) => { const e = el('sc-star', parent); e.style.cssText = `left:${(x - R).toFixed(1)}px;top:${(y - R).toFixed(1)}px;width:${(2 * R).toFixed(1)}px;height:${(2 * R).toFixed(1)}px;background:${css}`; return e; };
    const beat = (e, frames, seconds, more) => { if (calm.matches) { const f = frames[frames.length >> 1]; e.style.opacity = f.opacity ?? 1; if (f.transform) e.style.transform = f.transform; return; } moves.push(run(e, frames, { duration: seconds * 1000, iterations: Infinity, delay: -rnd() * seconds * 1000, easing: 'linear', ...more })); };
    const soft = (list, ease = 'ease-in-out') => list.map(q => { const [o, s, t] = [].concat(q); return { opacity: o, transform: `scale(${s ?? 1})`, easing: ease, ...(t === undefined ? {} : { offset: t }) }; });
    const spot = (n) => { const s = NAMED[n], [x, y] = place(s[0], s[1]); return { n, x, y, m: s[2], c: s[3], free: !hidden(x, y) && !behind(x, y) && y > 60 }; };
    const taken = new Set(), first = (...names) => { const s = names.map(spot).find(q => q.free && !taken.has(q.n)); if (s) taken.add(s.n); return s; };
    if (!(await pause())) return; const field = each(); if (!(await pause())) return; let s;
    if (s = first('gacrux', 'betelgeuse', 'suhail')) { dot(s.x, s.y, s.m + .6, s.c, .8);                                                  // red giant: swells like a slow breath
      beat(lamp(s.x, s.y, 27, `radial-gradient(closest-side,rgba(255,92,54,.62),rgba(255,70,44,.26) 34%,rgba(255,60,40,.07) 68%,transparent)`), soft([[.34, .55], [1, 1.12], [.34, .55]]), 9.4);
      beat(lamp(s.x, s.y, 11, glow([255, 138, 88], 17, .7)), soft([[.72, .9], [1, 1.12], [.72, .9]]), 9.4); }
    if (s = first('betelgeuse', 'suhail', 'atria')) { dot(s.x, s.y, s.m + .8, s.c, .7); beat(lamp(s.x, s.y, 15, glow([255, 122, 66], 11, .55)), soft([[.25, .8], [.95, 1.05, .22], [.5, .92, .36], [1, 1.12, .52], [.25, .8]]), 7.6); }   // an ember: two breaths, then rest
    if (s = first('acrux', 'rigel', 'hadar', 'mimosa')) { dot(s.x, s.y, s.m + 1, s.c, .6);                                              // hot blue-white star: quick, nervous sparkle
      beat(lamp(s.x, s.y, 14, glow([150, 186, 255], 12, .62)), soft(Array.from({ length: 23 }, (_, i, a) => [i % 2 ? between(.72, 1) : between(.18, .55), i % 2 ? between(1, 1.12) : between(.78, .92)]).map((q, i, a) => i === 22 ? a[0] : q), 'linear'), 3.7); }
    if (late() && !(await pause())) return;
    if (s = first('sirius') || lowest()) low(s);
    function lowest() { return field.filter(q => q.m < 2.8 && q.free && !taken.has(q.n) && !solid(q.x, q.y + 11) && q.x > 14 && q.x < W - 14 && Math.hypot(q.x - mx, q.y - my) > mr * 2).sort((a, b) => b.y - a.y)[0]; }
    function low(q) { taken.add(q.n); q.out = true; dot(q.x, q.y, q.m + .8, .1, .5); const R = big ? 15 : 13;                       // low over the ice the air splits its light: red, blue, green
      [[255, 74, 58], [72, 255, 150], [84, 134, 255]].forEach((c, i) => { const F = Array.from({ length: 19 }, (_, j) => (j + i) % 3 === 0 ? [between(.75, 1), between(1, 1.15)] : [between(0, .16), .8]); F.push(F[0]); beat(lamp(q.x, q.y, R, glow(c, 11, .66)), soft(F, 'linear'), 4.3 + i * .2); }); }
    if (s = first('alphaCen')) { const a = [255, 236, 196], b = [255, 178, 104], d = 3.1;                                                // the double star next door: its two suns take turns
      beat(lamp(s.x - d, s.y - .8, 15, glow(a, 12, .6)), soft([[1, 1.06], [1, 1.06, .34], [.16, .72, .5], [.16, .72, .84], [1, 1.06]]), 6.2, { delay: 0 });
      beat(lamp(s.x + d, s.y + .8, 13, glow(b, 12, .66)), soft([[.16, .72], [.16, .72, .34], [1, 1.1, .5], [1, 1.1, .84], [.16, .72]]), 6.2, { delay: 0 }); }
    if (s = first('canopus')) { dot(s.x, s.y, s.m + .8, s.c, .7);                                                                           // the lighthouse of the south: long, calm, with fine rays
      beat(lamp(s.x, s.y, 21, glow([236, 240, 255], 9, .5)), soft([[.5, .84], [1, 1.04, .3], [.72, .92, .6], [1, 1, .78], [.5, .84]]), 6.8);
      beat(lamp(s.x, s.y, 24, 'linear-gradient(90deg,transparent,rgba(226,234,255,.75) 50%,transparent) 50% 50%/100% .8px no-repeat,linear-gradient(transparent,rgba(226,234,255,.75) 50%,transparent) 50% 50%/.8px 100% no-repeat'), soft([[0, .3], [.85, 1, .3], [.12, .5, .6], [.55, .8, .78], [0, .3]]), 6.8); }
    if (late() && !(await pause())) return;
    if (s = first('etaCar')) beat(lamp(s.x, s.y, big ? 24 : 22, 'radial-gradient(closest-side,rgba(255,128,150,.50),rgba(250,92,130,.27) 20%,rgba(236,80,124,.13) 44%,rgba(214,70,124,.045) 70%,transparent)'), soft([[.35, .86], [1, 1.12], [.35, .86]]), 12.5);      // the great nebula of the southern sky
    if (s = first('lCar')) { dot(s.x, s.y, s.m, s.c, .5); beat(lamp(s.x, s.y, 10, glow([255, 216, 148], 13, .6)), soft([[.12, .75], [1, 1.12, .14], [.62, 1, .42], [.3, .86, .75], [.12, .75]]), 7.3); }                    // a true Cepheid: up fast, down slowly
    if (s = first('deltaVel')) { dot(s.x, s.y, s.m + 1, s.c, .5); beat(lamp(s.x, s.y, 12, glow([214, 226, 255], 13, .55)), soft([[1, 1], [1, 1, .62], [.10, .8, .70], [.10, .8, .75], [1, 1, .83], [1, 1]]), 8.1); }              // eclipsed by its companion: steady, then a dip
    if (s = first('gammaVel')) { dot(s.x, s.y, s.m + .8, s.c, .6); beat(lamp(s.x, s.y, 13, glow([138, 170, 255], 12, .62)), soft([[.3, .85], [.42, .9, .46], [1, 1.2, .52], [.5, .92, .66], [.3, .85]]), 5.9); }                // a Wolf-Rayet star: flares up

    /* ---- the field: faint ones stay, bright ones dim and brighten each in its own rhythm */
    for (const q of field) if (taken.has(q.n)) q.out = true;
    const free = field.filter(q => !q.out && !hidden(q.x, q.y) && !behind(q.x, q.y)).sort((a, b) => a.m - b.m), up = free.filter(q => q.y < foot).slice(0, big ? 22 : 17), lively = [...up, ...free.filter(q => q.y >= foot)].slice(0, (big ? 66 : 54) - lights.childElementCount);      // the brightest, and enough of them high up, around the words
    const busy = new Set(lively);
    for (const q of field) { if (late() && !(await pause())) return; if (q.out || hidden(q.x, q.y)) continue; const f = loud(q.x, q.y); dot(q.x, q.y, q.m, q.c, busy.has(q) ? f * .42 : f); }
    // the sky stands: it comes into view, and the lively stars join it one by one
    sky.width = sheet.width; sky.height = sheet.height; sky.getContext('2d', { alpha: false }).drawImage(sheet, 0, 0); box.classList.add('on');
    for (const q of lively) { if (late() && !(await pause())) return; const f = loud(q.x, q.y), R = Math.max(5, heart(q.m) * 7.2), e = lamp(q.x, q.y, R, glow(hue(q.c), 14.5, q.c > 1.1 ? .68 : .56)), lo = between(.04, .30) * f, n = 5 + (rnd() * 3 | 0);
      const F = Array.from({ length: n }, (_, i) => i % 2 ? [between(.82, 1) * f, 1.06] : [lo * between(.7, 1.6), .84]); if (n % 2 === 0) F.push([lo, .84]); F[F.length - 1] = F[0]; beat(e, soft(F), between(5.2, 11.5)); }


    /* ---- now and then a shooting star, thin and quick */
    if (!calm.matches) { const m = el('sc-fall', lights), shoot = () => { end(fall); const left = Math.random() < .5 ? 1 : -1, a = (18 + Math.random() * 26) * RAD, x = W * (left > 0 ? .10 + Math.random() * .35 : .55 + Math.random() * .38), y = mix(58, Math.max(foot + 30, at.y + (big ? 20 : 30) * k), Math.random()), L = (big ? 230 : 130) * (.7 + Math.random() * .6), turn = left > 0 ? a : Math.PI - a, t = (d, s) => `translate(${x + Math.cos(turn) * d}px,${y + Math.sin(turn) * d}px) rotate(${turn}rad) scaleX(${s})`;
        fall = run(m, [{ opacity: 0, transform: t(0, .1) }, { opacity: 1, transform: t(L * .35, 1), offset: .3 }, { opacity: .9, transform: t(L * .75, 1), offset: .65 }, { opacity: 0, transform: t(L, .55) }], { duration: 620 + Math.random() * 320, delay: 3200 + Math.random() * 4800, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' }); fall.onfinish = shoot; }; shoot(); }

    function each() { const o = []; for (let i = 0; i < STARS.length; i += 6) { const v = (j) => CODE.indexOf(STARS[i + j]) * CODE.length + CODE.indexOf(STARS[i + j + 1]), mc = v(4), [x, y] = place(v(0) / 40 + 44, v(2) / 40 - 1); o.push({ n: i, x, y, m: Math.floor(mc / 26) / 10 - 2, c: (mc % 26 - 5) / 10, free: !hidden(x, y) && !behind(x, y) }); }
      for (const n in NAMED) if (n !== 'etaCar') { const p = spot(n); o.push(p); } return o; }
  }

  const ready = () => { if (picture() && milky.complete) build(); };
  poster.addEventListener('load', ready, true); milky.onload = milky.onerror = () => { last = ''; ready(); };
  const watch = new ResizeObserver(ready); watch.observe(poster); poster.querySelectorAll('img').forEach(i => watch.observe(i));
  calm.addEventListener?.('change', () => { last = ''; ready(); }); ready();
};
