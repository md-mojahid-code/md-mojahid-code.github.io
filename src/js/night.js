import { file, calm, run, end, el, pic, mix, step, table, RAD, lies } from './stage.js';

/* By night: the southern sky over the penguins. night(poster) */

/* the sky over South Georgia (54 S) at 1.5 h star time, a night in October: azimuth, height, magnitude, colour index B-V.
   Positions: HYG database (Hipparcos, Yale), CC BY-SA 4.0 */
const NAMED = {sirius:[91.12,20.01,-1.4,0.01],canopus:[119.46,48.14,-0.6,0.16],alphaCen:[189.31,25.67,-0.0,0.71],rigel:[66.21,26.08,0.2,-0.03],betelgeuse:[66.31,7.47,0.5,1.5],hadar:[184.58,24.57,0.6,-0.23],acrux:[171.97,27.75,0.8,-0.24],mimosa:[174.18,24.0,1.2,-0.24],gacrux:[171.46,21.76,1.6,1.6],gammaVel:[128.25,31.77,1.8,-0.14],avior:[140.51,39.01,1.9,1.2],atria:[200.33,38.26,1.9,1.45],deltaVel:[138.99,33.48,1.9,0.04],naos:[121.72,27.02,2.2,-0.27],suhail:[134.43,22.28,2.2,1.67],lCar:[152.26,34.52,3.7,1.01],etaCar:[157.78,28.38,6.2,1.0]};
const CODE = '#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~';
const STARS = '#C)Y-m?O1|/F,O+*/bWR8X0#/M-@/|0.-@/|?N0K0E8f0P0rh4#l1>2v/k12a/+X1NS^4z1P.n-81LeS-H1hjL+21hjC(f1hAf0K2)RQ392Cfp*_2]3p3i2b]l,k2^:X8u2^l3)T2xVb.,3)b=4d2xCo3S30Yg4A2x0]/238c|#l3;-V0R3<_*0;38oI)P384C5.3BhiCN3@Cu+x3?l}3L3=t82y3Ij.5)3T*VE73UW36&3WGc9?3b&h7g4%<X4s3n>6/u3ob^443n]>2d40<B8b4;rM244@lA),4.Sc3[4YCC7v4Ihl2~4M(j,k4O2T724YnC(x4HN#<.4LG(4o4YXzC<4v1=4J4eZ%744eCUBL4eXM3P4es{3;4eK?D&4oBO-<4r.X.O4~mx*f4~,Z),4~WU3j55fO(,4~l5-h5/qx)(4~S65*4~Le6E5>fO(L5>?H1I5Q?}3h5?TR1k5?Wb#95I2*>55Y4B1g5[hj*=5Xny&%5k/)0Z5Y6T4^5a_Z0x5jO=4<5XO#-H5_ru5&5YcY5a5hr16w5hF=2.5m^J425])7-:5tIE-*5t*;.C5t5*0s5yGc2X6%nE@F6%Nv1/6BL0?v6<6b3]6@61,/650,-c64T)9&6AM22,6=q.3+6FT7<l6@Y(1n6?%=@86;B4.[642S;{6@WP2K69g8(A64g.9;6DNuEC6AR}6:65Uj-t69bC6*646wA+6AD9=268>%5r6?Rl,567_m+J66,q5p6[:M9u6[n#3~6[j#:76YMB1Y6Pg3)U6Ns/#(6NlX,<6P=S0Z6cY|/A6Ndw&#6]_5,?6Nl<+G6O)d1]6NVA<*6ZY|1Q6]=Q(86ZC:/+6R:I0&6v@B:;6wTK676j2v=s6{Rg<)6tIb.&6u^5-N6jqu%f6lqv=L6l4Y,i6y[k8L6pUa7q6m*c1-6k@0026kk;%s6jq>.X6wq1:f6wHN*]6ybO/56j&f4A6oYk;z6pL30N6uiC%Z6li{,#6j(#)m78a64A7<_m2V7*k]#f7:s=1.7;lj*b7*k[0i7-ZxG37,9v,<7:TW4@7,,y)976IX4b7*%PE|76;m,x7+Kk0y7-^i9}7<][1g75kJ4@78XCFv7+/=&V7./|0X75i}@i7._:2{708F%q7F/n@k7O-1*t7EBV,+7M)@<57JJS5%7Erg(X7Djm9q7Qbj9B7Eg,GV7K%Z,77H.c1r7Da^&Q7H0nDn7i%u<87a?*C)7e%F+07cc,+p7_m6,%7aQX&47p1)2t7_WM0q7lYi#]7a0YA@7b^52n7ah6.z7cQu6R7aet;67o.n7g7r*>#s7vDP#S7k^r2J7ekV)Z7_b#+N7oiD*)7fs[7D7dO*?_7d;?1o7_Z3<%7nR~4E7rQl0T7dgF)x7hoL*47p(J+{7|H+:k7|Tc:A7{,)1T8#0@357{<c8,7z;S-z7{gw&{7z>96k8,?v/<7{VG*_7},c)<7z2W(07~Bd-g7{B[)}7zst:18&I9:-8+iN&E7z.O#?7z:8/X8-FO638/?{0(7zI81=8.#o7h82(B4O8*GZCt8-9<?58#@J-A8&Hk1382HG/f7~iO,H7z/v2q7{/%#:7zLv/38(Wa1h82_f:X7z,0-.8H]i,i8:rC-i8;*t.G8J>6548:2e%R8<K>5/8:XV9d8BZs*]8IK)Dh8K5G&E8Gkv1,8>1y;o8FG@6t8?G01}8:tgG,8;.I+,8;Gl>+8GQ*5>8:VH1V8;Mj+g8JUR4v8;dF0o8;dP2K8D2@,R8HD_1V8;;K1L8<n}&@8:7y;c8dnx+28TJ/Du8hiD)}8U0vBt8b0B.h8TR-.r8dXp2i8icf0D8Utj#)8T/ZAV8d-L,88TV+168hZN1}8[U:([8bnx(58VAX*:8W+E;i8U%w%88X0_/u8SIQ(z8hZU2~8bZr.y8Uav.y8UbX0,8TC*.u8hK.5Q8TM*,z8[_M&U8Un_1>8Y*j<B8U(X+98Wf),Q8boG+38Z#N*F8Y(G([8UM.>y8bCk3B8UBm0Y8aBE/G8UW52#8[p=-e8aO#-H8]2l#(8p<H/+8v@^0J9(W[9)8qa5+Q8}pk%e8|#m)b8s6:0Q8rP53O8qih9{9)Ad.18qIm4z8|X92@9(b00|8|3e5k8rXd%?8qM&F?8v&M)d9*G%@r8w.l-a9(Jd(;9(KT)=8{b~+48qfG2-8}-m-s8pG{<_8pA0&Q8{JE%T8~[@7W8r^w2C8qIv2B8tq<,.8t).G/8sQ&8?8vMI2>8sg_-S8{H.7791^W429Ap~%x90]gD19?0=+19@Dn.d94Kw%>91Ye4E91h6/u9:ox7:9>1B/J933r#A9@j3C;9?.j3r950Z/790Gj/h91M.&l97hx)v95ta9,94LW3[91Tz5v9;d,3|91-J1e90Yc4/91(q(=95P*A/9?8w:]9<Qi9>9090.%9A<:/:90>5*S9@S>+e9=_4,r91V|F{93D14t90?8.o9BGT.<9@ON4990bo+b92m4*I90+[%391Ez2W90Pw649<@=-r94TY0=91c7%@99ju2q9?H)+y9Ud23M9[sX,U9L(u5W9XFc6D9LDb%f9WHu*B9MMY%W9XQn#;9]Yy489K;b7v9J?k/09Jb&8}9K-T,p9J-A&59KVS0@9QYz(b9S^R3H9Kf&9~9N/H+v9Wco/}9Qr3)99Klt6n9R(I0T9Y1>6W9L&{&49S45+59]99(B9Vao0I9L4U/79K6Y129NH&879MMD-G9Wkh#i9L6DA69OK=7A9ZRT5d9JL+%E9Q]J279WG28H9^>K,w9LME129L[h8&9^/v,~9foy0:9r(?#59qIcDi9v=A8l9sYK5j9gq..M9pPwGR9i0N.{9n0P.|9g>}*E9wC]#R9v_85Z9v,H?f9f,>4z9i,y,>9g@h4>9v8U(o9fB+(J9sNh/|9je^-v9gmM,/9mq@*K9r)q%k9m>F8(9g6m/K9g:^,r9tWF&F9w]^2C9pP54b9n3^8i9sOL>K9xEg0W9mMs3R9uR11E9f]u3a9p^{.Z9x#A+C9jJ[#g9rU6-R9rl7&*9f.m5q9r9b4f9uCZ3F9f?>)h9kKi1|9fgl/89g6W=d9l3}/#9jLi>39u/x#d9lHe4^9pJD3D9wat869wd^719sdk,D9ik<1c9g@Y?P9wEl9?9rF4)G9o5>80:&5.6z:/Qy>s:&4G-):%5K+B:%@l-f:-SQ92:3SB.[:1f:9Z:&tq?n:8:S@a:%.6-v:2A;3f:%F[23:&^M;Y:&[M19:2#n)g:)%G&v:*Vi?.:/8K+Y::I?3O:%NW4w:+X52T:4bO/5:&ip25:(h4Db:55%)_:&J)7E:2Bt,,:3Gy/r:%Mm1U:%R<2N:&Qj.Z:&[{3g:&tG#]:3k7@[:5#R-*:)P.?R:&nY6,:&gxA9:1/Q@&:&-O08:-Cm3@:%ZV2i:*dO&3:4ko5Y:3-B0I:&H37[:5G536:3Nz/Q:8QO0S:&[O1;:,_3(*:*0N.{:(lz(i:2qQ->:&n~?P:-H{?r:2Eh84:-Hf8u:9Ka:/:(;c%O:,Is3z:5KL3W:&X51.:&Xh*):(]+1x:3rE&):)7v0J:ONI3):@Xp5m:DW&*[:B]921:B[X)5:FaF4,:DfF#Z:Bmm)4:HE.=4:L7t-w:O?])/:HR+8Q:Cj/2q:K(D2M:C@D*N:ONX1I:ER[5U:Fam7b:ObG,N:A(>*f:C(y&~:QX9@1:M:H7u:?R;<e:P=q+h:BHV/Q:@My4V:@O?4A:A[v3=:Gj-0~:NLOA?:R3d-Z:A4%)Q:NP;8P:TV^9k:BIi,V:KoD3U:N*c3c:SJ);~:MDr6&:DJ32n:@K1/o:BLq1W:DXV#=:Q19+9:B6{.+:N7{,&:QWV&<:L)[17:E1R##:D8s)K:SIV4q:@Gl1g:F[:3Y:A[K2(:Ago11:EjE-L:L?%3Z:AKS4-:@PC3*:AP3*B:EYt45:ApY(-:LL}Fw:H#z:I:A)_<F:CL?C[:L*t3}:Q0E.g:EDd40:BG#*n:BNR/7:Ac=(q:L1c2w:@@V6V:L>w4N:NF)/1:U.d)_:_R83h:hQ(1z:[XK5e:hX^13:^Z#,(:afH-1:[n4+j:oalBe:h5P-%:ZAp5b:[P~6::[Ti/u:aXz4V:qb.1x:_ii9{:lsO1<:civ?d:f#=2a:[HUB@:_&Z%L:^847::c,q%n:Z7d1x:oF=:F:b9v-[:]Wi;*:]Z(:,:]ZQ*|:[nV4K:br9B=:egAA=:h0p2S:[;,8v:]Ea=):a==0*:Z@J/o:hf]=n:k?rA/:hT%AK:h9y-n:^Df4y:^TS3]:_AM<.:hNB1i:aMb-^:j]h*N:lsr+V:as^:v:g(j/q:[.%+R:^BO-?:fEA*i:m]d#e:[dV2I:blr#E:]qY.J:]jkA4:[8yA;:i*2.E:n)-,5:j*<+5:aBo*V:^V^:a:[Ln3-:[Yy4>:[,m,s:b/7-b:ZMY@,:hUC8E:b^7;c:cR^*4:a_[4[:]]W+t:]bV/&:]&C+*:zBY1<;)O4-H;&rm-?:}/5-M:v2_.h:v5q-^;*7^#D;*AL1N:vE(0l:~I*3?:v?m#W;&XN29:zi42-:{ni(Y:w@1?T:|3:,R:wRp>>;(A7/{;-XO-8:zgo8=;,si*6:~#02,:},m9=:x&L,|:{J77~:wW981:|_L/c:w_r09;-eY/p:xiG+{:yj}-k:y&?+E:{..2~;%0W%T:yGp9_;+:@-g:wXt)%:yj5*S;&o&8*:xr%=(:z#E*~:{)|%H:wBP1I:vid78:wT7=N:w:p+2:xB[1N:vEC3E:wF32T:w@,5~;,Dq2::wDd(d:w]406;/t.)T:w*.*X:z6g,B;,MA1S:zap=5:{[e:.;&Ug&k:xkL1R:wn%.I:x&V4K;&B;>m:}9}8I;&/l#^:x6y(::z8=%n:{FB1-;*S&22:y]d/I:wc]2n:xo(*w;-rf+N:yisG,;)*#8=:wJ|D#;)%^+3:w<*:f;*ZZ>-:x=|0T:|Ja1;:wS(7[;(OH4O:wQz1[:w^H&<:wd@;n;(kd/1;)p@/~;/eV>6:{,~5l;C@[==;>-p+t;6Z]?N;78t3H;9?}0d;B<w,+;9[J;x;7Xp8o;CY]96;H_c:V;BZ1,);Daw(g;If1+~;FoD&F;7t#,2;;WOA?;G+v#D;;Kr/D;9X)24;=d2-,;7tG6u;>nY;,;8#hCt;E#(4_;70z30;A6j.C;8>o(h;=F<0r;6Mh2Q;6.g6<;>4P1K;A8s2~;8=6%t;FOM49;7KX();Ea30F;>m^A6;;n#FI;8#e=];A,D18;7+g,/;F*_%N;8@a9Q;8L{:j;7J>8+;=Sv*F;LZ1,e;BsX&A;7lp7=;DnV56;Aes>};EYVE+;7]oBt;<&A(>;E8y1R;6V.:*;8P;./;BYj4a;6[v(U;7ib*+;7,B>h;B*J)[;8*Q&5;8:|6v;<6E*y;7He29;6M:6#;EL[4^;IBJ%E;DPF%e;;tu:j;:M/Fx;>&f01;7S{B4;7.v70;84b4z;8+.%7;:A@&s;=_V;a;8f~#E;<gt-a;Ftv%X;=sp0+;8tLD;;<-%%P;B<J7G;H?~8o;I?D7W;CZT=M;ESM52;@Yp)y;8l341;:>Y9d;c>465;P43)f;b3C(S;]A~01;R^R6m;Rc+5v;_i#(y;[j-*V;cq22f;Q0Q9S;[;&:^;R6M02;^S&>J;cEF6J;XO@4?;QM4/B;QNO/K;QNl.N;dSQ1~;RVX5*;a]G/m;Sd{<-;TgV4>;V[CG^;dMk7k;^Qf%u;Rid#9;Qfy;r;Sn|1P;Rs..f;TBtA1;UG9:d;W@80:;_Cx)R;ZQ=.E;PVP0w;dQS%Q;b]N6O;Qt67J;[myEG;Q#+76;T-X<l;UJsBq;c@K6+;Q>@0h;P<~+A;]P(8P;XH#/?;_Q_5E;QJl*V;TS*,V;c^L2/;P^j2y;Tbo(*;^h96g;Zn/(x;QrE&);S/m2u;a0l1N;c+M&L;Q,T({;S-8%K;QIL<:;T62+M;UJ2:f;c>T,4;U:D%7;cEN1X;Q>8&P;bM.&l;X&b7=;c+J5s;P3.7};S;@3-;d[a>L;TE+09;dH%-I;cR_3J;TT1&U;Reb&@;ah[(B;[qD&(;QoF1_;S(C7/;^=@92;]460.;c3/*V;W?P6l;]>l4m;Q?*3P;QB&-P;PA^+k;]NP7j;aMR)t;]Q}.g;_kR+Y;Rrx/-;R#Z=w;e0v)O;]8{)1;aV^:_;QS<&;;Rbd#M;Se;11;W2f3|;R>M0Q;PGV6a;b?S,B;^BF.7;]Xl(|;dYw+y;e_o84;Vj&7D;Ru,+_;Qrx1c;T/o5D;V[_?[;XE/<D;T;~6];P;r.p;U@).*;Qd]56;RfZ;1;]fe;+;amF,=;Xkc1a;Wdb@F;w3N;T;|8a,*;n>F*E;mKk4E;mAr(q;lNg6e;pJ3#n;~XY5#;nTJ.:<#f_,s;m[,G_;{_3BH;q:]Eh;y]gA%;v&I.2;o*J#o;n0Z/7;l0X)#;x]H<^;xE**K;oLc1W<#W_,p;qk@%.;mtc#;;no{2<;nr9?f;t]tBB;w-k-v;mT7<l;rIi5};uNt4h;tKw&4;y^*2@;p-y-a;lKC<<;m?7/z;l?v,8;lIi61;n?y)K;rdV&{;}f&8*;zql5W;m3:Am;t(,55;y.3%W;w1e)r;o1o(C;t>H3f;y=K,2;qM)7#;lPu4@;sN3#J;qVE2^;mTv&,;rb&-9;oc9-K;mlX,<;ok>7@;z&{&4;t';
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
    let solid = () => false; try { const c = document.createElement('canvas'), w = c.width = 256, h = c.height = Math.round(256 / at.ratio), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(await createImageBitmap(img, { resizeWidth: w, resizeHeight: h }), 0, 0); if (me !== turn) return; const a = g.getImageData(0, 0, w, h).data;      // made small away from the page's own thread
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
