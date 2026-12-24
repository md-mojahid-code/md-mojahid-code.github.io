import { $, $$, reduce, lite, rolling } from './util.js';

/*
 * The upper sky. By night the southern lights rise from behind the ice up to the bar: three curtains of light that fold and
 * drift, drawn on the graphics chip on a small canvas and enlarged, because light has no hard edges. In the blue print they are
 * cut like everything else there: upright strokes, thick where the light is strong. Stars that glint, and now and then one falls.
 * It rests when nobody can see it.
 */
// Everything about a curtain but its height above the edge depends on the place along it, so it is worked out once per column, not per point
const COLS = 360;
const VS = `precision highp float;attribute vec2 q;varying vec2 v;varying vec3 B,L,F;uniform vec3 Z;uniform float T;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float f1(float x){return n1(x)*.6+n1(x*2.13+7.)*.28+n1(x*4.7+3.)*.12;}
// one curtain: its lower edge, how tall it is, how strong
vec3 veil(float p,float s,float t){
  float x=p*Z.x+s*7.3; x+=.34*sin(p*Z.x*1.1+t*.11+s*2.)+.12*sin(p*Z.x*3.3-t*.17+s);
  float b=Z.y+Z.z*s+.09*sin(x*.9+t*.07+s*1.7)+.055*sin(x*2.3-t*.12+s*4.)+.05*(f1(x*2.1+t*.05)-.5);
  float tall=.20+.46*f1(x*1.25-t*.035+s*11.), fold=.30+1.05*pow(f1(x*1.7+t*.045+s*5.),1.5), ray=.62+.38*n1(x*23.+t*.33)*(.6+.8*n1(x*61.-t*.5));
  return vec3(b,1./tall,fold*ray*(.74+.26*sin(t*.16+s*2.4)));
}
void main(){v=q;vec3 a=veil(q.x,0.,T),b=veil(q.x,1.,T*.83+40.),c=veil(q.x,2.05,T*.7+90.);B=vec3(a.x,b.x,c.x);L=vec3(a.y,b.y,c.y);F=vec3(a.z,b.z,c.z);gl_Position=vec4(q*2.-1.,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;varying vec3 B,L,F;uniform vec2 R;uniform float T,M;uniform vec4 Q;
void main(){
  vec3 d=vec3(v.y)-B,e=max(d,0.),up=smoothstep(vec3(-.014),vec3(.022),d)*(exp(-e*L*2.1)*.78+exp(-e*26.)*.42)*F,w=clamp(d*L*.6667,0.,1.);
  float quiet=1.-Q.w*smoothstep(Q.x+.10,Q.x-.04,v.x)*smoothstep(Q.y-.05,Q.y+.03,v.y)*smoothstep(Q.z+.05,Q.z-.02,v.y);      // where the words stand
  float side=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x)*.25+.75, roof=1.-.35*smoothstep(.86,1.,v.y);
  if(M<.5){
    vec3 lo=vec3(.15,.93,.68),mi=vec3(.16,.50,1.),hi=vec3(.56,.28,.98);
    vec3 col=mix(mix(lo,mi,smoothstep(0.,.42,w.x)),hi,smoothstep(.38,1.,w.x))*up.x*.92+mix(mix(lo*.8+mi*.2,mi,smoothstep(0.,.36,w.y)),hi,smoothstep(.3,.9,w.y))*up.y*.86+mix(mix(lo*.45+mi*.55,mi,smoothstep(0.,.2,w.z)),hi,smoothstep(.12,.7,w.z))*up.z*.86;
    col*=quiet*side*roof*1.16; float k=clamp(max(col.r,max(col.g,col.b)),0.,1.); gl_FragColor=vec4(col,k*.86);
  }else{
    float l=dot(up,vec3(1.45,1.4,1.4))*side*roof, x=v.x*R.x+1.6*sin(v.y*7.+T*.25+v.x*9.), g=abs(fract(x/5.2)-.5)*2., wide=clamp(l*.92-.05,0.,.80), aa=.365/M;
    float s=smoothstep(wide+aa,wide-aa,g)*smoothstep(.0,.10,wide), k=s*mix(.42,.80,smoothstep(.15,.8,l))*mix(1.,quiet,.9); gl_FragColor=vec4(mix(vec3(.23,.47,.93),vec3(.78,.87,1.),smoothstep(.22,.85,l))*k,k);
  }
}`;

export const lights = (poster) => {
  if (!poster) return { set() {} };
  const cv = document.createElement('canvas'); cv.className = 'sk'; cv.setAttribute('aria-hidden', 'true');
  let gl = null, dead = false, U = {}, on = false, mode = '', raf = 0, was = 0, clock = 40 + Math.random() * 200, seen = true, glints = [], fall = null, W = 0, H = 0;

  const boot = () => {
    if (gl || dead) return !dead;
    try {
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('sky'); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: COLS + 1 }, (_, i) => [i / COLS, 0, i / COLS, 1]).flat()), gl.STATIC_DRAW);
      const q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0); ['R', 'Z', 'T', 'M', 'Q'].forEach((n) => { U[n] = gl.getUniformLocation(p, n); });
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; stop(); cv.remove(); }); return true;
    } catch (e) { dead = true; gl = null; window.__sky = String(e); return false; }
  };
  // from the top of the page down to the horizon
  const size = () => {
    const b = poster.getBoundingClientRect(), pic = $(mode === 'blue' ? '.scene.blue' : '.scene.night', poster), s = pic && pic.getBoundingClientRect(); if (!s || !b.width) return false;
    const wide = b.width >= 700, foot = wide ? s.top - b.top + s.height * 0.36 : s.top - b.top + s.width * 0.16; W = b.width; H = Math.min(b.height, foot); cv.style.height = `${H}px`;
    const k = mode === 'blue' ? (lite() ? 1 : Math.min(1.75, devicePixelRatio || 1)) : wide ? 0.3 : 0.62; cv.width = Math.round(W * k); cv.height = Math.round(H * k); gl.viewport(0, 0, cv.width, cv.height);
    const t = $$('.words h2,.words p,.words .cta', poster).map((e) => e.getBoundingClientRect()).filter((r) => r.width), right = wide ? Math.max(...t.map((r) => r.left + Math.min(r.width, W * 0.46))) - b.left : W, top = Math.min(...t.map((r) => r.top)) - b.top, low = Math.max(...t.map((r) => r.bottom)) - b.top;
    gl.uniform2f(U.R, W, H); gl.uniform3f(U.Z, wide ? 4.2 : 1.9, wide ? 0.16 : 0.1, wide ? 0.24 : 0.27); gl.uniform1f(U.M, mode === 'blue' ? Math.max(1, k) : 0); gl.uniform4f(U.Q, right / W, 1 - low / H, 1 - top / H, wide ? 0.42 : 0.36); return true;
  };
  const draw = () => { gl.uniform1f(U.T, clock); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * (COLS + 1)); };
  // some thirty pictures a second are plenty for something that drifts, and twenty while the page rolls. Between two of them nothing runs.
  // A phone that comes too late again and again gets half of them, and if that is still too much, the lights stand still
  let nap = 0, slow = 0, level = lite() ? 1 : 0;
  const loop = (t) => {
    raf = 0; const d = t - was, want = Math.max(level ? 60 : 30, rolling(120) ? 46 : 0); was = t; clock += Math.min(0.1, d / 1000) * 1.5; draw();
    slow = Math.max(0, slow + (d > want + 34 ? 1 : -0.5)); if (slow > 16) { slow = 0; if (++level > 1 + lite()) { on = 'still'; return; } }
    nap = setTimeout(() => { raf = requestAnimationFrame(loop); }, want - 10);
  };
  const stop = () => { clearTimeout(nap); cancelAnimationFrame(raf); raf = nap = 0; }, go = () => { if (on === true && gl && !dead && seen && !document.hidden && !reduce && !raf && !nap) { was = performance.now(); slow = 0; raf = requestAnimationFrame(loop); } };

  /* in the blue print: stars that glint, and one that falls */
  const spark = () => {
    glints.forEach((e) => e.remove()); glints = []; if (fall) fall.cancel(); fall = null; if (mode !== 'blue') return; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, wide = W >= 700, n = wide ? 30 : 20, taken = $$('.words h2,.words p,.words .cta', poster).map((e) => { const q = document.createRange(); q.selectNodeContents(e); const a = q.getBoundingClientRect(), b = poster.getBoundingClientRect(); return [a.left - b.left - 12, a.top - b.top - 10, a.right - b.left + 12, a.bottom - b.top + 10]; });
    for (let i = 0, t = 0; i < n && t < 900; t++) { const x = 8 + r() * (W - 16), y = 62 + r() * (H - 96); if (taken.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3]) || glints.some((g) => Math.hypot(g.x - x, g.y - y) < (wide ? 70 : 38))) continue; const e = document.createElement('i'), z = 5 + 9 * r() ** 2.2; e.className = 'gl'; e.x = x; e.y = y; e.style.cssText = `left:${(x - z).toFixed(1)}px;top:${(y - z).toFixed(1)}px;width:${(2 * z).toFixed(1)}px;height:${(2 * z).toFixed(1)}px;animation-duration:${(3.2 + 5 * r()).toFixed(2)}s;animation-delay:${(-8 * r()).toFixed(2)}s`; poster.insertBefore(e, cv.nextSibling); glints.push(e); i++; }
    if (reduce) return; const m = document.createElement('i'); m.className = 'fl'; poster.insertBefore(m, cv.nextSibling); glints.push(m);
    const shoot = () => { if (mode !== 'blue') return; const left = Math.random() < 0.5 ? 1 : -1, a = ((16 + Math.random() * 24) * Math.PI) / 180, x = W * (left > 0 ? 0.05 + Math.random() * 0.4 : 0.55 + Math.random() * 0.4), y = 60 + Math.random() * H * 0.5, L = (wide ? 260 : 150) * (0.8 + Math.random() * 0.5), u = left > 0 ? a : Math.PI - a, at = (d, k) => `translate(${x + Math.cos(u) * d}px,${y + Math.sin(u) * d}px) rotate(${u}rad) scaleX(${k})`;
      fall = m.animate([{ opacity: 0, transform: at(0, 0.1) }, { opacity: 1, transform: at(L * 0.35, 1), offset: 0.3 }, { opacity: 0.9, transform: at(L * 0.75, 1), offset: 0.65 }, { opacity: 0, transform: at(L, 0.5) }], { duration: 760, delay: 2600 + Math.random() * 5200, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' }); fall.onfinish = shoot; }; shoot();
  };
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; poster.classList.toggle('off', !seen); if (seen) go(); else stop(); }).observe(poster);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : go()));
  let w0 = 0; new ResizeObserver(() => { const w = poster.clientWidth; if (on && gl && Math.abs(w - w0) > 1) { w0 = w; if (size()) { draw(); spark(); } } }).observe(poster);

  return {
    // which sky: 'dark', 'blue', or none by day
    set(m) {
      if (m === mode) return; mode = m; on = !!m; stop(); cv.classList.remove('in'); if (!on) { spark(); return; }
      if (!boot()) { if (m === 'blue') { const b = poster.getBoundingClientRect(); W = b.width; H = b.height * 0.55; poster.prepend(cv); spark(); } return; }
      const box = m === 'dark' && $('.sc-sky', poster); if (box) box.after(cv); else poster.prepend(cv);
      const pic = $(m === 'blue' ? '.scene.blue img' : '.scene.night img', poster), start = () => { if (mode !== m || !size()) return; w0 = poster.clientWidth; draw(); spark(); cv.classList.add('in'); go(); };
      if (pic && !(pic.complete && pic.naturalWidth)) { pic.loading = 'eager'; pic.addEventListener('load', start, { once: true }); } else start();
    },
    at(t) { if (!gl || !on) return; clock = t; stop(); draw(); }
  };
};
