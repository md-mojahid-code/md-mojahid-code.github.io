import { root, reduce, lite, idle, onLoad } from './util.js';

/*
 * Water behind the introduction. A small wave simulation on the processor (a few thousand cells), drawn by the
 * graphics chip in two calls: one stretched picture for the light and shade, one batch for all ink marks.
 * It sleeps until somebody touches it, and again as soon as the surface is calm. At rest the marks are a CSS background.
 */
const S = 6, EDGE = 9;
const VS1 = 'attribute vec2 q;uniform vec4 B;varying vec2 v;void main(){v=q*.5+.5;vec2 p=B.xy+v*B.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
const FS1 = 'precision mediump float;varying vec2 v;uniform sampler2D T;void main(){gl_FragColor=texture2D(T,v);}';
const VS2 = 'attribute vec2 q;attribute vec4 a;uniform vec3 R;varying vec2 v;varying vec3 h;void main(){float m=a.w,w=(1.2+m*1.1)*.5,e=w+1./R.z;vec2 d=vec2(a.z*.5,3.+m*6.);float l=length(d);vec2 u=d/l,n=vec2(-u.y,u.x),o=vec2(q.x*e,q.y*(l*.5+e));vec2 p=vec2(a.x+a.z*.25,a.y)+u*o.y+n*o.x;v=o;h=vec3(l*.5,w,.1+m*.5);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}';
const FS2 = 'precision mediump float;varying vec2 v;varying vec3 h;uniform vec3 C;uniform float P;void main(){float d=length(vec2(v.x,max(abs(v.y)-h.x,0.)))-h.y;float a=clamp(.5-d*P,0.,1.)*h.z;gl_FragColor=vec4(C*a,a);}';

export const water = (zone) => {
  if (reduce) return null;
  const cv = zone.querySelector('.water');
  let gl = null, ext, dead = false, W = 0, H = 0, dpr = 1, gw = 0, gh = 0, A, B, D, px, inst, base, cell, count = 0, stale = true;
  let shade, marks, uB, uR, uC, uP, corner, each, raf = 0, acc = 0, last = 0, touched = 0, seen = true, late = 0, level = lite() ? 1 : 0;

  const program = (v, f) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'q'); gl.bindAttribLocation(p, 1, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader');
    return p;
  };
  const boot = () => {
    if (gl || dead) return;
    try {
      // solid, with the paper painted in: some phones show a see-through canvas as black
      gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      ext = gl.getExtension('ANGLE_instanced_arrays');
      if (!ext) throw new Error('old graphics');
      shade = program(VS1, FS1); marks = program(VS2, FS2);
      uB = gl.getUniformLocation(shade, 'B'); uR = gl.getUniformLocation(marks, 'R'); uC = gl.getUniformLocation(marks, 'C'); uP = gl.getUniformLocation(marks, 'P');
      corner = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corner); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      each = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, each); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); raf = 0; zone.classList.remove('wet'); });
      size();
    } catch (e) { dead = true; gl = null; }
  };

  const size = () => {
    stale = false;
    W = zone.clientWidth; H = zone.clientHeight;
    dpr = level ? 1 : Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    gw = Math.ceil(W / S) + 3; gh = Math.ceil(H / S) + 3;
    A = new Float32Array(gw * gh); B = new Float32Array(gw * gh); D = new Float32Array(gw * gh); px = new Uint8Array(gw * gh * 4);
    // the edges soak up the waves instead of throwing them back
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const d = Math.min(x, y, gw - 1 - x, gh - 1 - y); D[y * gw + x] = 0.972 * (d >= EDGE ? 1 : 0.8 + 0.2 * Math.sin((Math.PI / 2) * (d / EDGE))); }
    const gap = innerWidth < 700 ? 15 : 18, at = [], ix = [];
    for (let j = 0; j * gap < H + gap; j++) for (let q = 0; q * gap < W + gap; q++) {
      const x = q * gap + (j % 2 ? gap / 2 : 0), y = j * gap + gap / 2;
      at.push(x, y); ix.push(Math.min(gh - 2, Math.max(1, Math.round(y / S + 1.5))) * gw + Math.min(gw - 2, Math.max(1, Math.round(x / S + 1.5))));
    }
    base = new Float32Array(at); cell = new Int32Array(ix); count = ix.length; inst = new Float32Array(count * 4);
    gl.bindBuffer(gl.ARRAY_BUFFER, each); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  };

  const step = () => {
    let e = 0;
    for (let y = 1; y < gh - 1; y++) { let i = y * gw + 1; for (const end = i + gw - 2; i < end; i++) { const v = ((A[i - 1] + A[i + 1] + A[i - gw] + A[i + gw]) * 0.5 - B[i]) * D[i]; B[i] = v; e += v < 0 ? -v : v; } }
    const t = A; A = B; B = t;
    return e / (gw * gh);
  };

  const draw = () => {
    const night = root.dataset.theme === 'dark', r = night ? 159 : 29, g = night ? 179 : 63, b = night ? 255 : 199, top = night ? 120 : 150, white = night ? 90 : 230, k2 = night ? 16 : 34;
    for (let y = 1; y < gh - 1; y++) {
      let i = y * gw + 1, k = i * 4;
      for (const end = i + gw - 2; i < end; i++, k += 4) {
        const s = A[i + 1] - A[i - 1] + A[i + gw] - A[i - gw];
        if (s > 0) { const q = Math.min(top, s * 26), f = q / 255; px[k] = r * f; px[k + 1] = g * f; px[k + 2] = b * f; px[k + 3] = q; } else px[k] = px[k + 1] = px[k + 2] = px[k + 3] = Math.min(white, -s * k2);
      }
    }
    for (let n = 0, j = 0, k = 0; n < count; n++, j += 2, k += 4) {
      const i = cell[n], a = A[i], sx = A[i + 1] - A[i - 1], sy = A[i + gw] - A[i - gw];
      inst[k] = base[j] + sx * 2.4; inst[k + 1] = base[j + 1] + sy * 2.4; inst[k + 2] = sx; inst[k + 3] = Math.min(1, Math.abs(a) * 0.09 + Math.sqrt(sx * sx + sy * sy) * 0.07);
    }
    // the same paper as the page behind it (--paper in site.css)
    if (night) gl.clearColor(8 / 255, 26 / 255, 85 / 255, 1); else gl.clearColor(251 / 255, 241 / 255, 225 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(shade); gl.disableVertexAttribArray(1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.uniform4f(uB, (-S * 1.5) / W, (-S * 1.5) / H, (gw * S) / W, (gh * S) / H);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(marks); gl.enableVertexAttribArray(1);
    gl.bindBuffer(gl.ARRAY_BUFFER, each); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst);
    ext.vertexAttribDivisorANGLE(1, 1);
    gl.uniform3f(uR, W, H, dpr); gl.uniform1f(uP, dpr); gl.uniform3f(uC, r / 255, g / 255, b / 255);
    ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 4, count);
    ext.vertexAttribDivisorANGLE(1, 0);
  };

  const rest = () => { A.fill(0); B.fill(0); raf = 0; last = 0; acc = 0; zone.classList.remove('wet'); };
  // the water moves in steps of a sixtieth of a second, so a 120 Hz phone does not work twice as hard as a 60 Hz one
  const loop = (t) => {
    if (!seen || dead) { rest(); return; }
    const gone = last ? t - last : 16.7;
    acc += Math.min(50, gone); last = t;
    // too slow for this phone: draw it at a lower resolution from now on
    late += gone > 26 ? 1 : -0.5; if (late < 0) late = 0;
    let e = 1, n = 0;
    if (late > 10 && !level) { level = 1; late = 0; const a = A, b = B; size(); A = a; B = b; n = 1; }
    while (acc >= 16.6 && n < 3) { e = step(); acc -= 16.6; n++; }
    if (n) draw();
    if (e > 0.004 || performance.now() - touched < 250) raf = requestAnimationFrame(loop); else rest();
  };
  const drop = (x, y, force, wide) => {
    const cx = x / S + 1.5, cy = y / S + 1.5, R = Math.ceil(wide);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > wide) continue; const gx = Math.round(cx + i), gy = Math.round(cy + j); if (gx < 1 || gy < 1 || gx >= gw - 1 || gy >= gh - 1) continue; A[gy * gw + gx] += force * (0.5 + 0.5 * Math.cos((Math.PI * d) / wide)); }
    touched = performance.now();
    if (!raf) { draw(); zone.classList.add('wet'); last = 0; acc = 16.6; raf = requestAnimationFrame(loop); }
  };
  const ready = () => { boot(); if (dead) return false; if (stale) { size(); draw(); } return seen; };

  let from = null, box = null;
  const at = (e) => { box = box || zone.getBoundingClientRect(); return [e.clientX - box.left, e.clientY - box.top]; };
  addEventListener('scroll', () => { box = null; }, { passive: true });
  zone.addEventListener('pointerdown', (e) => {
    const [x, y] = at(e);
    if (ready()) drop(x, y, 14, 3.4);
    else { const r = document.createElement('i'); r.className = 'ring'; r.style.left = x + 'px'; r.style.top = y + 'px'; zone.prepend(r); setTimeout(() => r.remove(), 950); }
    from = [x, y];
  });
  zone.addEventListener('pointermove', (e) => {
    if (dead || !ready()) return;
    const [x, y] = at(e), force = e.pointerType === 'mouse' ? 2.2 : 3.2;
    if (from) { const d = Math.hypot(x - from[0], y - from[1]), n = Math.min(6, Math.floor(d / 10)); for (let k = 1; k <= n; k++) drop(from[0] + ((x - from[0]) * k) / n, from[1] + ((y - from[1]) * k) / n, force, 2.2); if (n) from = [x, y]; } else { drop(x, y, force, 2.2); from = [x, y]; }
  });
  zone.addEventListener('pointerleave', () => { from = null; });
  zone.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') from = null; });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; }).observe(zone);
  new ResizeObserver(() => { box = null; if (gl) stale = true; }).observe(zone);
  onLoad(() => setTimeout(() => idle(boot), 2600));
  return { drop: (x, y) => ready() && drop(x, y, 14, 3.4), get level() { return level; } };
};
