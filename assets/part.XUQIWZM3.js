import{a as Y,b as f}from"./part.XQ3ELK5F.js";import{a as T,c as L,d as $,h as j}from"./part.ZMJPXL2Q.js";var V={top:262,low:644,far:1500,left:0,wind:1},se={day:{beach:1,map:["shore",0,200,2378,624],top:208,low:800,far:1420,left:40,wind:-1,ink:[[1,54,202],[10,74,216],[0,42,180],[48,110,238],[128,172,250],[253,240,216],[0,0,0]],way:[34,.34,.8]},blue:{...V,ink:[[12,60,137],[6,51,130],[1,40,114],[56,98,164],[226,220,212],[253,236,212],[0,0,0]],way:[30,.3,.72]},night:{...V,ink:[[4,12,46],[3,9,37],[1,4,25],[42,58,116],[120,140,200],[253,236,206],[22,134,122]],way:[34,.29,1]}},ie=140,ne={wide:1338,far:1262},ce="attribute vec2 q;varying highp vec2 p,m;uniform highp vec4 G,R;void main(){vec2 v=vec2(q.x*.5+.5,.5-q.y*.5);p=G.xy+v*G.zw;m=(p-R.xy)*R.zw;gl_Position=vec4(q,0.,1.);}",he=`precision highp float;varying vec2 p,m;uniform sampler2D M,N;uniform float T;
uniform vec4 Q,B,Z;      // horizon, nearness, middle, units in one dot | way of light: middle, width, growth, strength | one unit in the map, way of the wind
uniform vec3 C[7];
vec4 nz(vec2 u){vec2 i=floor(u),f=u-i;f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/64.);}
`,le=`void main(){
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
}`,me=`void main(){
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
}`,we=i=>{if($||!i)return null;let p=T(".water",i),D={},e=null,y=null,h=!1,u=!0,I=!1,U="",A=20+Math.random()*200,N=0,R=0,Q=0,K=()=>{if(e||h)return!h;try{if(e=p.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!0}),!Y(e))throw new Error("no graphics chip");e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let a=(s,o)=>{e.activeTexture(e.TEXTURE0+s),e.bindTexture(e.TEXTURE_2D,e.createTexture()),[[e.TEXTURE_WRAP_S,o],[e.TEXTURE_WRAP_T,o],[e.TEXTURE_MIN_FILTER,e.LINEAR]].forEach(([c,r])=>e.texParameteri(e.TEXTURE_2D,c,r))},t=7;return a(1,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,64,64,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(16384).map(()=>(t=t*16807%2147483647,t>>12))),a(0,e.CLAMP_TO_EDGE),p.addEventListener("webglcontextlost",s=>{s.preventDefault(),h=!0,f.drop(b),i.classList.remove("wet")}),!0}catch(a){return h=!0,e=null,window.__sea=String(a),!1}},k={},C=a=>{if(k[a]||h)return k[a];try{let t=e.createProgram(),s={p:t};if([[e.VERTEX_SHADER,ce],[e.FRAGMENT_SHADER,he+(a?me:le)]].forEach(([o,c])=>{let r=e.createShader(o);if(e.shaderSource(r,c),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(r));e.attachShader(t,r)}),e.bindAttribLocation(t,0,"q"),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw new Error("water");return["G","R","M","N","T","Q","B","Z","C"].forEach(o=>{s[o]=e.getUniformLocation(t,o)}),e.useProgram(t),e.uniform1i(s.M,0),e.uniform1i(s.N,1),y&&e.useProgram(y.p),k[a]=s}catch(t){return h=!0,window.__sea=String(t),null}},J=()=>{let a=L.dataset.tone||(L.dataset.theme==="dark"?"night":"day"),t=se[a],s=T(".scene."+a,i),o=T("img",s);if(!o.complete||!o.naturalWidth)return!1;let c=/-far\.\w+$/.test(o.currentSrc),[r,...w]=t.map||(c?["sea-ice-far",0,252,1500,392]:["sea-ice",0,252,2574,392]),z=D[r]||(D[r]=Object.assign(new Image,{src:`/assets/scene/${r}.webp`,onload:E}));if(!z.complete||!z.naturalWidth)return!1;let W=i.getBoundingClientRect(),g=s.getBoundingClientRect(),n=g.width,G=getComputedStyle(o).objectPosition.split(" ").map(d=>parseFloat(d)/100),te=new DOMMatrix(getComputedStyle(s).transform).a<0;if(!n||!g.height)return!1;let X=Math.max(n/o.naturalWidth,g.height/o.naturalHeight),O=o.naturalWidth*X,l=O/(c?t.far:o.naturalWidth),q=(n-O)*G[0],M=g.top-W.top+(g.height-o.naturalHeight*X)*G[1],ae=c?t.left:0,m=C(t.beach?1:0);if(!m)return!1;y=m,e.useProgram(m.p);let P=M+(t.top-(t.beach?8:3))*l,v=Math.min(W.height,M+(c&&!t.beach?590:t.low)*l+1)-P;if(v<4)return!1;let oe=f.tired?45e4:15e5,S=Math.min(devicePixelRatio||1,3),B=S*Math.min(1,Math.sqrt(oe/(n*v*S*S)));p.width=Math.round(n*B),p.height=Math.round(v*B),p.style.cssText=`top:${P}px;width:${n}px;height:${v}px`,e.viewport(0,0,p.width,p.height),U!==r&&(e.activeTexture(e.TEXTURE0),e.texImage2D(e.TEXTURE_2D,0,e.LUMINANCE,e.LUMINANCE,e.UNSIGNED_BYTE,z),U=r);let x=d=>((te?n-d:d)-q)/l+ae,H=T(".disc",i),Z=q+ne[c?"far":"wide"]*l,re=a==="night"?Z>n-(c?128:112)*l?n*.78:Z:H.offsetLeft+H.offsetWidth/2;return e.uniform4f(m.G,x(0),(P-M)/l,x(n)-x(0),v/l),e.uniform4f(m.R,w[0],w[1],1/w[2],1/w[3]),e.uniform4f(m.Z,1/w[2],1/w[3],t.wind,0),e.uniform4f(m.Q,t.top,ie,x(n/2),1/(l*B)),e.uniform4f(m.B,x(re),...t.way),e.uniform3fv(m.C,t.ink.flat().map(d=>d/255)),u=!1,R=f.tired,Q=l,!0},ee=()=>{e.uniform1f(y.T,A),e.drawArrays(e.TRIANGLE_STRIP,0,4),N++},_=()=>h||!e?!1:u&&!J()?(i.classList.remove("wet"),!1):(ee(),i.classList.add("wet"),!0),b=a=>{A+=a,R!==f.tired&&!(R&&f.tired)&&(u=!0),_()},F=()=>{e&&!h&&I?f.add(b):f.drop(b)};function E(){u=!0,_(),F()}return K()&&E(),setTimeout(()=>j(()=>{e&&!h&&(C(0),C(1))}),9e3),i.addEventListener("load",E,!0),new IntersectionObserver(a=>{I=a[a.length-1].isIntersecting,F()}).observe(i),new ResizeObserver(()=>{u=!0}).observe(i),addEventListener("themed",E),{at(a){return f.drop(b),A=a,_()},get drawn(){return N},get unit(){return Q}}};export{we as water};
