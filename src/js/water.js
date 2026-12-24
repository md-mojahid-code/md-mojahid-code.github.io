import { $, root, reduce, onLoad, idle } from './util.js';
import { beat } from './beat.js';

/*
 * The water in the picture. The wind goes over it in gusts, a slight current carries its strokes along, low waves run through them,
 * the sun and the moon lie on it in broken lines, and at the beach small waves run up the sand and leave their foam. It is cut in
 * strokes, like everything else in this print, and worked out anew for every picture on the graphics chip, in one draw call: the
 * page only says what time it is. An outline keeps it off the sand, the ice and the penguins. It moves while somebody can see it.
 */
const bay = { sea: 'sea-bay', at: [0, 200, 2378, 544], top: 208, low: 737, far: 1420, left: 40, wind: -1, beach: 1 }, ice = { at: [0, 252, 2574, 392], top: 262, low: 644, far: 1500, left: 0, wind: 1, beach: 0 };
// the inks: far, near, deep, line, crest, light, and what the sky gives; then the way of light: width, growth, strength
const PRINT = {
  day: { ...bay, ink: [[1, 56, 205], [8, 68, 214], [0, 44, 182], [42, 102, 236], [118, 164, 248], [253, 240, 216], [0, 0, 0]], way: [34, 0.34, 0.8] },
  blue: { ...ice, ink: [[12, 60, 137], [6, 51, 130], [1, 40, 114], [56, 98, 164], [226, 220, 212], [253, 236, 212], [0, 0, 0]], way: [30, 0.3, 0.72] },
  night: { ...ice, ink: [[4, 12, 46], [3, 9, 37], [1, 4, 25], [42, 58, 116], [120, 140, 200], [253, 236, 206], [22, 134, 122]], way: [34, 0.29, 1] }
};
const NEAR = 140, MOON = { wide: 1338, far: 1262 };
const VS = 'attribute vec2 q;varying highp vec2 p,m;uniform highp vec4 G,R;void main(){vec2 v=vec2(q.x*.5+.5,.5-q.y*.5);p=G.xy+v*G.zw;m=(p-R.xy)*R.zw;gl_Position=vec4(q,0.,1.);}';
const FS = `precision highp float;varying vec2 p,m;uniform sampler2D M,N;uniform float T;
uniform vec4 Q,B,Z;      // horizon, nearness, middle, units in one dot | way of light: middle, width, growth, strength | one unit in the outline, way of the wind, beach
uniform vec3 C[7];
vec4 nz(vec2 u){vec2 i=floor(u),f=u-i;f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/64.);}
void main(){
  float a=texture2D(M,m).r;if(a<.01){gl_FragColor=vec4(0.);return;}
  // seen from the shore: strokes get finer and slower towards the horizon
  float d=max(p.y-Q.x,0.)+Q.y,e=clamp(40.*Q.w/d,.02,.6);vec2 w=vec2(Z.z*(p.x-Q.z)/d,log(d));
  // a gust: more strokes, deeper and brighter, for as long as it takes to go by
  vec4 lo=nz(vec2(w.x*1.3-T*.70,w.y*5.-T*.30));float g=smoothstep(.38,.76,lo.r*.7+lo.g*.3);
  // low waves: the strokes rise, sink and crowd together
  w.y+=(.003+.005*g)*sin(w.y*46.-T*1.8+w.x*1.6+lo.b*3.);
  float big=nz(vec2(w.x*2.4-T*.38,w.y*24.-T*.22)).g*.62+nz(vec2(w.x*3.9-T*.46+9.,w.y*39.+T*.14)).b*.38-.5;
  float f=nz(vec2(w.x*8.3-T*1.1+5.,w.y*163.-T*.6)).b-.5,l=nz(vec2(w.x*3.6-T*.72,w.y*70.-T*.50)).r*.56+nz(vec2(w.x*6.1-T*.80+17.,w.y*101.+T*.38)).g*.44+f*.12;
  vec3 c=mix(C[0],C[1],clamp((d-Q.y)/260.,0.,1.));
  c=mix(c,C[2],smoothstep(.5,.5+e,1.-l-big*.5)*(.45+.3*g));
  float s=smoothstep(.545-.02*g,.545-.02*g+e,l+big*.35);c=mix(c,C[3],s*(.42+.34*g));
  c=mix(c,C[6],s*smoothstep(.45,.85,nz(vec2(w.x*.55+T*.05,3.+T*.07)).g)*.55*step(.001,C[6].g));
  c=mix(c,C[4],smoothstep(.735,.735+e,l+big*.4+g*.13-.045+f*.16));
  // what stands above the water is seen in it, broken by the waves
  float up=1.-texture2D(M,m-vec2(0.,(5.+.07*d)*Z.y)).r;c=mix(c,C[4],up*smoothstep(.5,.5+e,l+f*.2)*(.5-.22*Z.w));
  // sunlight and moonlight: short strokes that come and go
  float x=(p.x-B.x)/(B.y+B.z*(d-Q.y)),way=exp(-x*x*1.5)*B.w;
  if(way>.02){float h=nz(vec2(w.x*7.6-T*.5,w.y*92.-T*1.3)).a*.54+nz(vec2(w.x*11.3+T*.4,w.y*126.+T*1.5)).r*.46,t=mix(.93,.47,way);c=mix(c,C[5],smoothstep(t,t+e*1.2,h));}
  // the beach: a wave runs up, leaves a line of foam and goes back
  if(Z.w>0.){float s=texture2D(M,m,3.5).r,b=smoothstep(.01,.07,s-texture2D(M,m+vec2(0.,9.*Z.y),3.5).r);
    if(b>0.){float n=nz(vec2(p.x*.018,2.)).r,t=T*.75+n*7.,r=.64+.13*sin(t),q=nz(vec2(p.x*.11+T*.2,p.y*.16)).g;
      c=mix(c,C[4],smoothstep(r+.03,r-.1,s)*.42*b);
      c=mix(c,C[5],(smoothstep(.052,.018,abs(s-r))*smoothstep(.22,.46,q)*(.55+.45*cos(t))+smoothstep(.03,.01,abs(s-r-.13))*smoothstep(.5,.7,q)*.5)*b);}}
  gl_FragColor=vec4(c*a,a);
}`;

export const water = (zone) => {
  if (reduce || !zone) return null;
  const cv = $('.water', zone), maps = {}, U = {};
  let gl = null, dead = false, stale = true, seen = false, laid = '', clock = 20 + Math.random() * 200, drawn = 0, worn = 0, u0 = 0;

  const boot = () => {
    if (gl || dead) return !dead;
    try {
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('water'); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
      ['G', 'R', 'M', 'N', 'T', 'Q', 'B', 'Z', 'C'].forEach((n) => { U[n] = gl.getUniformLocation(p, n); });
      const tex = (unit, edge, small) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, edge], [gl.TEXTURE_WRAP_T, edge], [gl.TEXTURE_MIN_FILTER, small]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); };
      // chance, but the same every time: 64 x 64 dots that all the strokes are made of
      let s = 7; tex(1, gl.REPEAT, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(16384).map(() => { s = (s * 16807) % 2147483647; return s >> 12; }));
      tex(0, gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_LINEAR); gl.uniform1i(U.M, 0); gl.uniform1i(U.N, 1);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; beat.drop(job); zone.classList.remove('wet'); });
      return true;
    } catch (e) { dead = true; gl = null; window.__sea = String(e); return false; }
  };

  // lay the water exactly over the water of the picture, however the picture is cut, moved or turned on this screen
  const lay = () => {
    const tone = root.dataset.tone || (root.dataset.theme === 'dark' ? 'night' : 'day'), P = PRINT[tone], frame = $('.scene.' + tone, zone), img = $('img', frame); if (!img.complete || !img.naturalWidth) return false;
    const far = /-far\.\w+$/.test(img.currentSrc), name = P.sea || (far ? 'sea-ice-far' : 'sea-ice'), at = P.sea || !far ? P.at : [0, 252, 1500, 392], map = maps[name] || (maps[name] = Object.assign(new Image(), { src: `/assets/scene/${name}.webp`, onload: again })); if (!map.complete || !map.naturalWidth) return false;
    const z = zone.getBoundingClientRect(), b = frame.getBoundingClientRect(), W = b.width, st = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100), flip = new DOMMatrix(getComputedStyle(frame).transform).a < 0; if (!W || !b.height) return false;
    const k = Math.max(W / img.naturalWidth, b.height / img.naturalHeight), w = img.naturalWidth * k, u = w / (far ? P.far : img.naturalWidth), x0 = (W - w) * st[0], y0 = b.top - z.top + (b.height - img.naturalHeight * k) * st[1], off = far ? P.left : 0;      // u: one unit of the drawing on this screen
    const top = y0 + (P.top - 3) * u, H = Math.min(z.height, y0 + (far && !P.beach ? 590 : P.low) * u + 1) - top; if (H < 4) return false;
    const most = beat.tired ? 4.5e5 : 1.5e6, one = Math.min(devicePixelRatio || 1, 3), dots = one * Math.min(1, Math.sqrt(most / (W * H * one * one)));
    cv.width = Math.round(W * dots); cv.height = Math.round(H * dots); cv.style.cssText = `top:${top}px;width:${W}px;height:${H}px`; gl.viewport(0, 0, cv.width, cv.height);
    if (laid !== name) { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, map); gl.generateMipmap(gl.TEXTURE_2D); laid = name; }
    // where the light comes from: the disc in the sky, or the moon over its light
    const X = (v) => ((flip ? W - v : v) - x0) / u + off, disc = $('.disc', zone), moon = x0 + MOON[far ? 'far' : 'wide'] * u, lamp = tone === 'night' ? (moon > W - (far ? 128 : 112) * u ? W * 0.78 : moon) : disc.offsetLeft + disc.offsetWidth / 2;
    gl.uniform4f(U.G, X(0), (top - y0) / u, X(W) - X(0), H / u); gl.uniform4f(U.R, at[0], at[1], 1 / at[2], 1 / at[3]); gl.uniform4f(U.Z, 1 / at[2], 1 / at[3], P.wind, P.beach);
    gl.uniform4f(U.Q, P.top, NEAR, X(W / 2), 1 / (u * dots)); gl.uniform4f(U.B, X(lamp), ...P.way); gl.uniform3fv(U.C, P.ink.flat().map((v) => v / 255));
    stale = false; worn = beat.tired; u0 = u; return true;
  };
  const draw = () => { gl.uniform1f(U.T, clock); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); drawn++; };
  const show = () => { if (dead || !gl) return false; if (stale && !lay()) { zone.classList.remove('wet'); return false; } draw(); zone.classList.add('wet'); return true; };
  // a phone that is short of breath gets the same water with fewer dots
  const job = (s) => { clock += s; if (worn !== beat.tired && !(worn && beat.tired)) stale = true; show(); };
  const go = () => { if (gl && !dead && seen) beat.add(job); else beat.drop(job); };
  function again() { stale = true; show(); go(); }

  onLoad(() => setTimeout(() => idle(() => { if (boot()) again(); }), 500));
  zone.addEventListener('load', again, true);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }).observe(zone);
  new ResizeObserver(() => { stale = true; }).observe(zone);
  addEventListener('themed', again);
  return { at(t) { beat.drop(job); clock = t; return show(); }, get drawn() { return drawn; }, get unit() { return u0; } };
};
