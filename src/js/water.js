import { $, root, reduce, idle } from './util.js';
import { beat, chip } from './beat.js';

/*
 * The water in the picture. The wind goes over it in gusts, a slight current carries its strokes along, low waves run through them,
 * and the sun and the moon lie on it in broken lines. In the bay it also has a shore: waves roll in, get lighter as it gets shallow,
 * run up the sand, leave foam and a wet strip, and go back. It is cut in strokes, like everything else in this print, and worked out
 * anew for every picture on the graphics chip, in one draw call: the page only says what time it is. Small maps keep it off the ice
 * and the penguins and tell it where the beach is. It moves while somebody can see it.
 */
const ice = { top: 262, low: 644, far: 1500, left: 0, wind: 1 };
// the inks: far, near, deep, line, crest, light, and what the sky gives; then the way of light: width, growth, strength
const PRINT = {
  day: { beach: 1, map: ['shore', 0, 200, 2378, 624], top: 208, low: 800, far: 1420, left: 40, wind: -1, ink: [[1, 54, 202], [10, 74, 216], [0, 42, 180], [48, 110, 238], [128, 172, 250], [253, 240, 216], [0, 0, 0]], way: [34, 0.34, 0.8] },
  blue: { ...ice, ink: [[12, 60, 137], [6, 51, 130], [1, 40, 114], [56, 98, 164], [226, 220, 212], [253, 236, 212], [0, 0, 0]], way: [30, 0.3, 0.72] },
  night: { ...ice, ink: [[4, 12, 46], [3, 9, 37], [1, 4, 25], [42, 58, 116], [120, 140, 200], [253, 236, 206], [22, 134, 122]], way: [34, 0.29, 1] }
};
const NEAR = 140, MOON = { wide: 1338, far: 1262 };
const VS = 'attribute vec2 q;varying highp vec2 p,m;uniform highp vec4 G,R;void main(){vec2 v=vec2(q.x*.5+.5,.5-q.y*.5);p=G.xy+v*G.zw;m=(p-R.xy)*R.zw;gl_Position=vec4(q,0.,1.);}';
const HEAD = `precision highp float;varying vec2 p,m;uniform sampler2D M,N;uniform float T;
uniform vec4 Q,B,Z;      // horizon, nearness, middle, units in one dot | way of light: middle, width, growth, strength | one unit in the map, way of the wind
uniform vec3 C[7];
vec4 nz(vec2 u){vec2 i=floor(u),f=u-i;f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/64.);}
`;
const ICE = `void main(){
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
  float up=1.-texture2D(M,m-vec2(0.,(5.+.07*d)*Z.y)).r;c=mix(c,C[4],up*smoothstep(.5,.5+e,l+f*.2)*.5);
  // sunlight and moonlight: short strokes that come and go
  float x=(p.x-B.x)/(B.y+B.z*(d-Q.y)),way=exp(-x*x*1.5)*B.w;
  if(way>.02){float h=nz(vec2(w.x*7.6-T*.5,w.y*92.-T*1.3)).a*.54+nz(vec2(w.x*11.3+T*.4,w.y*126.+T*1.5)).r*.46,t=mix(.93,.47,way);c=mix(c,C[5],smoothstep(t,t+e*1.2,h));}
  gl_FragColor=vec4(c*a,a);
}`;
// the bay: open water, and a beach. How far the edge of the water is comes from a small map (`shore.webp`): + in the water, - on the sand
const BAY = `void main(){
  // how far the water's edge is, in waves: they are large in front and small at the far end of the bay
  float s=texture2D(M,m).r*300.-100.,k=clamp((p.y-100.)/600.,.14,1.2),L=95.*k,o=s/L,aa=2.*Q.w/L,A=max(smoothstep(290.,360.,p.y),smoothstep(1250.,800.,p.x));
  if(o<-1.1*A-.12){gl_FragColor=vec4(0.);return;}
  // open water
  float d=max(p.y-Q.x,0.)+Q.y,e=clamp(44.*Q.w/d,.03,.6);vec2 w=vec2(Z.z*(p.x-Q.z)/d,log(d));
  vec4 lo=nz(vec2(w.x*1.3-T*.70,w.y*5.-T*.30));float g=smoothstep(.38,.76,lo.r*.7+lo.g*.3);
  w.y+=(.003+.005*g)*sin(w.y*46.-T*1.8+w.x*1.6+lo.b*3.);
  float f=nz(vec2(w.x*14.-T*1.7+5.,w.y*171.-T*.6)).b-.5,l=nz(vec2(w.x*5.8-T*1.15,w.y*76.-T*.5)).r*.54+nz(vec2(w.x*9.6-T*1.25+17.,w.y*112.+T*.38)).g*.46+f*.16;
  vec3 c=mix(C[0],C[1],clamp((d-Q.y)/420.,0.,1.));
  c=mix(c,C[2],smoothstep(.5,.5+e,1.-l)*(.42+.25*g));
  c=mix(c,C[3],smoothstep(.56-.02*g,.56-.02*g+e,l)*(.36+.32*g));
  c=mix(c,C[4],smoothstep(.735,.735+e,l+g*.07+f*.22)*.85);
  float x=(p.x-B.x)/(B.y+B.z*(d-Q.y)),way=exp(-x*x*1.5)*B.w;
  if(way>.02){float h=nz(vec2(w.x*7.6-T*.5,w.y*92.-T*1.3)).a*.54+nz(vec2(w.x*11.3+T*.4,w.y*126.+T*1.5)).r*.46,t=mix(.93,.47,way);c=mix(c,C[5],smoothstep(t,t+e*1.2,h));}
  float a=smoothstep(-aa,aa,o);vec4 sea=vec4(c*a,a);
  // the beach
  if(o<3.6&&A>.01){
    float kk=max(k,.24);vec4 n=nz(p*vec2(.0046,.0100)/kk);float n2=nz(p*vec2(.0145,.030)/kk+7.).g;
    float ph=T/5.6+n.r*1.5,cyc=fract(ph),r=cyc<.30?1.-pow(1.-cyc/.30,2.):1.-smoothstep(.30,1.,cyc),reach=mix(mix(.62,1.,n2),.62+.12*n2,smoothstep(.46,.26,k))*A,E=.24*A-r*reach,h=o-E;      // up fast, back slowly
    // sand: wet where a wave has just been
    float wet=smoothstep(-.12,.06,o-.24*A+reach)*(r*.75+.25*smoothstep(1.,.5,cyc)*smoothstep(0.,.2,cyc)),sa=max(smoothstep(-.12,.0,o),wet*.8);
    vec3 sand=mix(vec3(.957,.906,.855),vec3(.757,.784,.886),wet*.9);
    // water over it: a thin film first, then deeper and bluer
    vec3 v=mix(vec3(.80,.87,.98),vec3(.44,.62,.96),smoothstep(0.,.50,h));v=mix(v,vec3(.17,.42,.93),smoothstep(.35,1.35,h));v=mix(v,c,smoothstep(.8,3.,h));
    float va=smoothstep(-aa,aa,h)*mix(.62,1.,smoothstep(0.,.55,h));
    // waves on their way in: a darker trough, a light crest behind it
    float z=o/.92+ph,cc=fract(z),W=smoothstep(3.3,.9,o)*smoothstep(.05,.35,h),br=smoothstep(.28,.58,nz(p*vec2(.0095,.016)/kk+floor(z)*vec2(3.7,1.3)).b);
    v=mix(v,C[2],smoothstep(.70,.98,cc)*W*.36);v=mix(v,vec3(.93,.96,1.),smoothstep(0.,aa*1.4,cc)*smoothstep(.10+aa*2.6,.015+aa*1.2,cc)*W*br*.92);
    // foam: a line in front, a net behind it that the water takes back
    float bub=nz(p*vec2(.10,.20)/sqrt(kk)+vec2(0.,T*.25)).g,rush=smoothstep(.40,.05,cyc)*smoothstep(0.,.05,cyc);
    float front=smoothstep(-aa*.6,aa*.8,h)*smoothstep(mix(.06,.19,rush)+aa*1.6,mix(.01,.09,rush)+aa*.4,h+(bub-.5)*.10);
    float gap=smoothstep(.40,.58,nz(p*vec2(.019,.034)/kk+vec2(T*.05,3.)).a),net=(smoothstep(aa*1.5+.012,aa*.5,abs(h-.30-.12*(n2-.5)))*.80+smoothstep(aa*1.4+.010,aa*.4,abs(h-.56-.20*(n2-.5)))*.55)*gap*(.25+.75*r);
    vec3 col=mix(sand*sa,v,va);float al=va+sa*(1.-va),rim=smoothstep(-aa*2.8,-aa*1.2,h)*(1.-smoothstep(-aa*1.2,0.,h))*.30,foam=max(front,net);
    col=mix(col,vec3(.40,.55,.90),rim);al=mix(al,1.,rim);col=mix(col,vec3(1.,.992,.965),foam);al=mix(al,1.,foam);
    sea=mix(sea,vec4(col,al),smoothstep(0.,.35,A));
  }
  gl_FragColor=sea;
}`;

export const water = (zone) => {
  if (reduce || !zone) return null;
  const cv = $('.water', zone), maps = {};
  let gl = null, on = null, dead = false, stale = true, seen = false, laid = '', clock = 20 + Math.random() * 200, drawn = 0, worn = 0, u0 = 0;

  const boot = () => {
    if (gl || dead) return !dead;
    try {
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!chip(gl)) throw new Error('no graphics chip');      // then the water stays as it is drawn
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const tex = (unit, edge) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, edge], [gl.TEXTURE_WRAP_T, edge], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); };
      // chance, but the same every time: 64 x 64 dots that all the strokes are made of
      let s = 7; tex(1, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(16384).map(() => { s = (s * 16807) % 2147483647; return s >> 12; })); tex(0, gl.CLAMP_TO_EDGE);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; beat.drop(job); zone.classList.remove('wet'); });
      return true;
    } catch (e) { dead = true; gl = null; window.__sea = String(e); return false; }
  };
  // two waters, the bay and the ice; each is prepared when it is wanted, the other one later, in a quiet moment
  const made = {}, make = (beach) => {
    if (made[beach] || dead) return made[beach];
    try {
      const p = gl.createProgram(), U = { p };
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, HEAD + (beach ? BAY : ICE)]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('water');
      ['G', 'R', 'M', 'N', 'T', 'Q', 'B', 'Z', 'C'].forEach((n) => { U[n] = gl.getUniformLocation(p, n); }); gl.useProgram(p); gl.uniform1i(U.M, 0); gl.uniform1i(U.N, 1); if (on) gl.useProgram(on.p);
      return (made[beach] = U);
    } catch (e) { dead = true; window.__sea = String(e); return null; }
  };

  // lay the water exactly over the water of the picture, however the picture is cut, moved or turned on this screen
  const lay = () => {
    const tone = root.dataset.tone || (root.dataset.theme === 'dark' ? 'night' : 'day'), P = PRINT[tone], frame = $('.scene.' + tone, zone), img = $('img', frame); if (!img.complete || !img.naturalWidth) return false;
    const far = /-far\.\w+$/.test(img.currentSrc), [name, ...at] = P.map || (far ? ['sea-ice-far', 0, 252, 1500, 392] : ['sea-ice', 0, 252, 2574, 392]), map = maps[name] || (maps[name] = Object.assign(new Image(), { src: `/assets/scene/${name}.webp`, onload: again })); if (!map.complete || !map.naturalWidth) return false;
    const z = zone.getBoundingClientRect(), b = frame.getBoundingClientRect(), W = b.width, st = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100), flip = new DOMMatrix(getComputedStyle(frame).transform).a < 0; if (!W || !b.height) return false;
    const k = Math.max(W / img.naturalWidth, b.height / img.naturalHeight), w = img.naturalWidth * k, u = w / (far ? P.far : img.naturalWidth), x0 = (W - w) * st[0], y0 = b.top - z.top + (b.height - img.naturalHeight * k) * st[1], off = far ? P.left : 0;      // u: one unit of the drawing on this screen
    const U = make(P.beach ? 1 : 0); if (!U) return false; on = U; gl.useProgram(U.p);
    const top = y0 + (P.top - (P.beach ? 8 : 3)) * u, H = Math.min(z.height, y0 + (far && !P.beach ? 590 : P.low) * u + 1) - top; if (H < 4) return false;
    const most = beat.tired ? 4.5e5 : 1.5e6, one = Math.min(devicePixelRatio || 1, 3), dots = one * Math.min(1, Math.sqrt(most / (W * H * one * one)));
    cv.width = Math.round(W * dots); cv.height = Math.round(H * dots); cv.style.cssText = `top:${top}px;width:${W}px;height:${H}px`; gl.viewport(0, 0, cv.width, cv.height);
    if (laid !== name) { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, map); laid = name; }
    // where the light comes from: the disc in the sky, or the moon over its light
    const X = (v) => ((flip ? W - v : v) - x0) / u + off, disc = $('.disc', zone), moon = x0 + MOON[far ? 'far' : 'wide'] * u, lamp = tone === 'night' ? (moon > W - (far ? 128 : 112) * u ? W * 0.78 : moon) : disc.offsetLeft + disc.offsetWidth / 2;
    gl.uniform4f(U.G, X(0), (top - y0) / u, X(W) - X(0), H / u); gl.uniform4f(U.R, at[0], at[1], 1 / at[2], 1 / at[3]); gl.uniform4f(U.Z, 1 / at[2], 1 / at[3], P.wind, 0);
    gl.uniform4f(U.Q, P.top, NEAR, X(W / 2), 1 / (u * dots)); gl.uniform4f(U.B, X(lamp), ...P.way); gl.uniform3fv(U.C, P.ink.flat().map((v) => v / 255));
    stale = false; worn = beat.tired; u0 = u; return true;
  };
  const draw = () => { gl.uniform1f(on.T, clock); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); drawn++; };
  const show = () => { if (dead || !gl) return false; if (stale && !lay()) { zone.classList.remove('wet'); return false; } draw(); zone.classList.add('wet'); return true; };
  // a phone that is short of breath gets the same water with fewer dots
  const job = (s) => { clock += s; if (worn !== beat.tired && !(worn && beat.tired)) stale = true; show(); };
  const go = () => { if (gl && !dead && seen) beat.add(job); else beat.drop(job); };
  function again() { stale = true; show(); go(); }

  if (boot()) again();
  setTimeout(() => idle(() => { if (gl && !dead) { make(0); make(1); } }), 9000);
  zone.addEventListener('load', again, true);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }).observe(zone);
  new ResizeObserver(() => { stale = true; }).observe(zone);
  addEventListener('themed', again);
  return { at(t) { beat.drop(job); clock = t; return show(); }, get drawn() { return drawn; }, get unit() { return u0; } };
};
