import { $, root, reduce, lite, idle, onLoad, rolling } from './util.js';

/*
 * The sea in the picture is water. Touch it and the ink itself ripples: a small wave simulation on the processor (a few
 * thousand cells) bends the picture on the graphics chip, in one draw call. Waves stop at the beach and at the ice.
 * It sleeps until somebody touches it, and again as soon as the surface is calm; asleep it is just the picture.
 */
const small = innerWidth < 700, S = small ? 4 : 6, EDGE = 8, TAP = small ? 7 : 10, MOVE = small ? 1.5 : 1.9;
// the shore, as [height, left end, right end] in shares of the whole picture, from the horizon down
const SEA = {
  day: { top: 0.2205, low: 0.795, cut: [0.0168, 0.614], far: 936 / 1540, shore: [[0.2205, 0.56, 1], [0.235, 0.4, 1], [0.25, 0.345, 1], [0.27, 0.297, 1], [0.3, 0.252, 1], [0.34, 0.243, 1], [0.4, 0.262, 1], [0.45, 0.274, 1], [0.48, 0.302, 1], [0.55, 0.398, 1], [0.6, 0.48, 1], [0.65, 0.588, 1], [0.7, 0.722, 1], [0.75, 0.862, 1], [0.795, 1, 1]] },
  // between the penguins and round the floes the shore is too winding for a table: one bit for every ten units of the drawing, wide and seen from far
  night: { top: 262 / 644, far: 644 / 1430, wide: [257, 38, 2574, 0, '/gA8AA//gAf/////////////////////////////////AB4ABh/AA/////////////////////////////7///+ABwAGA+AB////////////////////////w///hj//4cADgAMD8AB//8/8dw/////////////////////////wIAHAAAH4ADABgcAB+P//////////////////////+AAAAOABAPgAAAAAP//////////////////////////+AAAAcAAAfAAP/4AP////////////////////////v//+AAA4AIA+AAP/wA////////////////////////AAf/8AABgAQB8AAf+AH//gAD////////////////////B//4AAAAAAD4AA/4AP//wAH///////////////////////wAAAAAADwAB4AAf////////////////////////////gAAAAAAHgADAAA///////////f8AP//////////////AAAAAAAGAAGAAB/////////+AAAAB/////////////+AAAAAAAAAAAAAD/////////wAAAAD/////////////8AAAAAAAAAAAAAP//////////AAAAH//////8AB////4AAAAAAAAAAAAAD////////////8AP/////yAAB////wAAAAAAAAAAAAAB/z////////w/4A/+D3+eAAAB////gAAAAAAAAAAAAAAAB+AD///////w/8AAAAAAAAB////AAAAAAAAAAAAAAAAAAAB/////////4AAAAAAAAA///+AAAAAAAAAAAAAAAAAAAB/////////gAAAAAAAAB///8AAAAAAAAAAAAAAAAAAAD/////////AAAAAAPgAD///4AAAAAAAAAAAAAAAAAAAD/////////QhwAAB8AAH///wAAAAAAAAAAAAAAAAAAAD//////////nAN/uQAAf/IHgAAAAAAAAAAAAAAAAAAAH///////////w//8wA8/8AHAAAAAAAAAAAAAAAAAAAAP////////////////+AP/7+AAAAAAAAAAAAAAAAAAAAf//////////+P///+AAf//8AAAAAAAAAAAAAAAAAAAB////////////////4AP///4AAAAAAAAAAAAAAAAAAAD////////////////wAf///wAAAAAAAAAAAAAAAAAAAPvgAH//////////////////gAAAAAAAAAAAAAAAAAAAAAAAD//////////////////AAAAAAAAAAAAAAAAAAAAAAAAD/////////////////+AAAAAAAAAAAAAAAAAAAAAAAAH///////////4f////8AAAAAAAAAAAAAAAAAAAAAAAAH///////////g/////4AAAAAAAAAAAAAAAAAAAAAAAAAAA///////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAf//////////////gAAAAAAAAAAAAAAAAAAAAAAAAAAA///////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAf/////////////+AAAAAAAAAAAAAAAAAAAAAAAAAAAAH/////////////8'], near: [150, 38, 1500, 0, '4APAAP/4AH///////////////4APAAMP4AH///////////////4AHAAYD4AH///////////////4AHAAYH4AD//5/47h////////IAHAAAH4ADABgcAB+P///////AAHAAgHwAAAAAH///////////AAHAAAHwAD/+AD///////////AAHABAHwAB/+AH///////////AAGABAHwAB/4Af/+AAP//////AAAAAAHwAB/wAf//gAP//////AAAAAADwAB4AAf///////////AAAAAADwABgAAf//////////vAAAAAABgABgAAf/////////gAAAAAAAAAAAAAAf////////+AAAAAAAAAAAAAAA//////////8AAAAAAAAAAAAAAH///////////AAAAAAAAAAAAAB/z////////wAAAAAAAAAAAAAAAA/AB//////AAAAAAAAAAAAAAAAAAAf/////AAAAAAAAAAAAAAAAAAAP/////AAAAAAAAAAAAAAAAAAAP/////AAAAAAAAAAAAAAAAAAAH/////AAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAAAAAAAAAAAH/////AAAAAAAAAAAAAAAAAAAH/////AAAAAAAAAAAAAAAAAAAPvgAH/AAAAAAAAAAAAAAAAAAAAAAAB/AAAAAAAAAAAAAAAAAAAAAAAA3AAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='] }
};
const VS = 'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}';
// the slopes bend the picture and shade it a little, the crests are drawn as fine lines, like everything else in this print
const FS = 'precision mediump float;varying vec2 v;uniform sampler2D P,H;uniform vec4 G;uniform vec2 K;uniform vec3 L;void main(){vec4 h=texture2D(H,v*G.xy+G.zw);vec2 g=(h.xy-.50196)*2.;float z=(h.z-.50196)*2.;vec3 c=texture2D(P,v+g*K).rgb;float l=dot(g,vec2(-.5,-.86));c=mix(c,L,smoothstep(.05,.7,l)*.34);c*=1.-smoothstep(.05,.7,-l)*.42;float r=(1.-smoothstep(.2,.46,length(g)/max(z,.004)))*smoothstep(.1,.24,(h.w-.50196)*2./max(z,.004));c=mix(c,L,r*smoothstep(.03,.13,z)*.92);gl_FragColor=vec4(c,1.);}';

const MAPS = new Map(), bits = (m) => {
  if (!MAPS.has(m)) { const [w, h, wide, , code] = m, b = Uint8Array.from(atob(code), (c) => c.charCodeAt(0)), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (b[(y * w + x) >> 3] >> (7 - ((y * w + x) & 7))) & 1; let deep = h - 1; while (deep && !Array.from({ length: w }, (_, x) => at(x, deep)).some(Boolean)) deep--; MAPS.set(m, { wide, at, deep }); }
  return MAPS.get(m);
};

export const water = (zone) => {
  if (reduce || !zone) return null;
  const cv = $('.water', zone), pic = document.createElement('canvas');
  let gl = null, dead = false, W = 0, H = 0, top = 0, gw = 0, gh = 0, A, B, D, px, stale = true, tP, tH, uG, uK, uL, mood = 'day';
  let raf = 0, acc = 0, last = 0, touched = 0, seen = true, late = 0, level = lite() ? 1 : 0;

  const boot = () => {
    if (gl || dead) return;
    try {
      gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader'); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
      const tex = (unit, name) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.uniform1i(gl.getUniformLocation(p, name), unit); return t; };
      tP = tex(0, 'P'); tH = tex(1, 'H'); uG = gl.getUniformLocation(p, 'G'); uK = gl.getUniformLocation(p, 'K'); uL = gl.getUniformLocation(p, 'L');
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); raf = 0; zone.classList.remove('wet'); });
      size();
    } catch (e) { dead = true; gl = null; }
  };

  // lay the canvas over the picture from the horizon down, with the very same pixels in it
  const size = () => {
    mood = root.dataset.theme === 'dark' ? 'night' : 'day';
    const frame = $('.scene.' + (root.dataset.tone || mood), zone), img = $('img', frame), sea = SEA[mood];
    if (!img.complete || !img.naturalWidth) return false;
    const z = zone.getBoundingClientRect(), b = frame.getBoundingClientRect(), [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100), flip = new DOMMatrix(getComputedStyle(frame).transform).a < 0;
    const k = Math.max(b.width / img.naturalWidth, b.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, x0 = (b.width - w) * ox, y0 = b.top - z.top + (b.height - h) * oy, far = /-far\.\w+$/.test(img.currentSrc), part = far && sea.cut ? sea.cut : [0, 1], full = far ? h * sea.far : h;      // the height the wide picture would have
    top = Math.max(0, y0 + full * sea.top); W = b.width; const map = sea.wide && bits(far ? sea.near : sea.wide), low = map ? (262 + 10 * (map.deep + 1)) / 644 : sea.low; H = Math.min(z.height, y0 + full * low + 7) - top;
    const dpr = level ? 1 : Math.min(devicePixelRatio || 1, 2);
    cv.width = pic.width = Math.round(W * dpr); cv.height = pic.height = Math.round(H * dpr); cv.style.cssText = `top:${top}px;width:${W}px;height:${H}px`;
    const c = pic.getContext('2d'); c.imageSmoothingQuality = 'high'; c.setTransform(flip ? -dpr : dpr, 0, 0, dpr, flip ? pic.width : 0, 0); c.drawImage(img, x0, y0 - top, w, h);
    gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
    gw = Math.ceil(W / S) + 3; gh = Math.ceil(H / S) + 3;
    A = new Float32Array(gw * gh); B = new Float32Array(gw * gh); D = new Float32Array(gw * gh); px = new Uint8Array(gw * gh * 4).fill(128);
    const line = (v) => { const s = sea.shore; if (v < s[0][0] || v > s[s.length - 1][0]) return null; let i = 1; while (s[i][0] < v) i++; const p = (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return [s[i - 1][1] + (s[i][1] - s[i - 1][1]) * p, 1]; };
    for (let y = 1; y < gh - 1; y++) {
      const v = ((y - 1) * S + top - y0) / full, r = map ? [0, 1] : line(v), row = map ? Math.floor((v * 644 - 262) / 10) : 0; if (!r || row < 0) continue;
      for (let x = 1; x < gw - 1; x++) {
        let X = (x - 1) * S; if (flip) X = W - X; const u = part[0] + ((X - x0) / w) * (part[1] - part[0]); if (u < r[0] || u > r[1] || (map && !map.at(Math.floor((u * map.wide) / 10), row))) continue;
        const d = Math.min(x, gw - 1 - x, gh - 1 - y); D[y * gw + x] = 0.974 * (d >= EDGE ? 1 : 0.8 + 0.2 * Math.sin((Math.PI / 2) * (d / EDGE)));      // open sides soak the waves up
      }
    }
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.uniform4f(uG, W / (gw * S), H / (gh * S), 1.5 / gw, 1.5 / gh); gl.uniform2f(uK, (small ? 15 : 24) / W, (small ? 15 : 24) / H); gl.uniform3f(uL, 0.984, 0.914, 0.824);
    stale = false; return true;
  };

  const step = () => {
    let e = 0;
    for (let y = 1; y < gh - 1; y++) { let i = y * gw + 1; for (const end = i + gw - 2; i < end; i++) { const v = ((A[i - 1] + A[i + 1] + A[i - gw] + A[i + gw]) * 0.5 - B[i]) * D[i]; B[i] = v; e += v < 0 ? -v : v; } }
    const t = A; A = B; B = t;
    return e / (gw * gh);
  };
  const draw = () => {
    for (let y = 1; y < gh - 1; y++) {
      let i = y * gw + 1, k = i * 4;
      for (const end = i + gw - 2; i < end; i++, k += 4) { if (!D[i]) continue; const a = (A[i + 1] - A[i - 1]) * 15, b = (A[i + gw] - A[i - gw]) * 15, c = A[i] * 24; px[k] = a > 127 ? 255 : a < -128 ? 0 : 128 + a; px[k + 1] = b > 127 ? 255 : b < -128 ? 0 : 128 + b; px[k + 2] = c > 127 ? 255 : c < -128 ? 0 : 128 + c; const d = 48 * A[i] - 12 * (A[i - 1] + A[i + 1] + A[i - gw] + A[i + gw]); px[k + 3] = d > 127 ? 255 : d < -128 ? 0 : 128 + d; }
    }
    gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const rest = () => { if (A) { A.fill(0); B.fill(0); } raf = 0; last = 0; acc = 0; zone.classList.remove('wet'); };
  // the water moves in steps of a sixtieth of a second, so a 120 Hz phone does not work twice as hard as a 60 Hz one
  const loop = (t) => {
    if (!seen || dead || stale) { rest(); return; }
    const gone = last ? t - last : 16.7; acc += Math.min(50, gone); last = t;
    // too slow for this phone: a coarser picture from now on. What happens while the page rolls says nothing about that
    if (!rolling(200)) late = Math.max(0, late + (gone > 26 ? 1 : -0.5));
    let e = 1, n = 0;
    if (late > 10 && !level) { level = 1; late = 0; const a = A, b = B; size(); A = a; B = b; n = 1; }
    while (acc >= 16.6 && n < 3) { e = step(); acc -= 16.6; n++; }
    if (n) draw();
    if (e > 0.004 || performance.now() - touched < 250) raf = requestAnimationFrame(loop); else rest();
  };
  // a touch on the beach or on the ice sends a wave out from the nearest shore
  const shore = (cx, cy) => { let best = 1e9, at = null; for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { if (!D[y * gw + x]) continue; const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < best) { best = d; at = [x, y]; } } return at; };
  const drop = (x, y, force, wide, far) => {
    const cx = x / S + 1, cy = (y - top) / S + 1, R = Math.ceil(wide); let hit = false;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > wide) continue; const gx = Math.round(cx + i), gy = Math.round(cy + j), n = gy * gw + gx; if (gx < 1 || gy < 1 || gx >= gw - 1 || gy >= gh - 1 || !D[n]) continue; A[n] += force * (0.5 + 0.5 * Math.cos((Math.PI * d) / wide)); hit = true; }
    if (!hit) { if (!far) return false; const c = shore(cx, cy); return c ? drop((c[0] - 1) * S, (c[1] - 1) * S + top, force * 0.8, wide, false) : false; }
    touched = performance.now();
    if (!raf) { draw(); zone.classList.add('wet'); last = 0; acc = 16.6; raf = requestAnimationFrame(loop); }
    return true;
  };
  const ready = () => { boot(); if (dead || !gl) return false; if (stale && !size()) return false; return seen; };

  let from = null, at0 = null;
  const at = (e) => { at0 = at0 || zone.getBoundingClientRect(); return [e.clientX - at0.left, e.clientY - at0.top]; };
  addEventListener('scroll', () => { at0 = null; }, { passive: true });
  zone.addEventListener('pointerdown', (e) => {
    const [x, y] = at(e);
    if (ready()) drop(x, y, TAP, 3.2, true);
    else if (dead) { const r = document.createElement('i'); r.className = 'drop'; r.style.left = x + 'px'; r.style.top = y + 'px'; zone.append(r); setTimeout(() => r.remove(), 950); }
    from = [x, y];
  });
  zone.addEventListener('pointermove', (e) => {
    if (dead || !ready()) return;
    const [x, y] = at(e), force = MOVE;
    if (from) { const d = Math.hypot(x - from[0], y - from[1]), n = Math.min(6, Math.floor(d / 10)); for (let k = 1; k <= n; k++) drop(from[0] + ((x - from[0]) * k) / n, from[1] + ((y - from[1]) * k) / n, force, 2.2); if (n) from = [x, y]; } else { drop(x, y, force, 2.2); from = [x, y]; }
  });
  zone.addEventListener('pointerleave', () => { from = null; });
  zone.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') from = null; });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; }).observe(zone);
  new ResizeObserver(() => { at0 = null; stale = true; }).observe(zone);
  addEventListener('themed', () => { at0 = null; stale = true; });
  onLoad(() => setTimeout(() => idle(boot), 2800));
  return { drop: (x, y) => ready() && drop(x, y, TAP, 3.2, true), get level() { return level; } };
};
