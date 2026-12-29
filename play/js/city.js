// The city past the alley: nine blocks, wet streets, traffic, the casino and Hank's shop. Built after the bar has opened.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as W from './world.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new V3(1, 1, 1), v = new V3();
export const BX = [[24, 60], [76, 112], [128, 164]], BZ = [[-63.5, -27.5], [-11.5, 24.5], [40.5, 76.5]], B = { x0: 8, x1: 180, z0: -79.5, z1: 92.5 };
const RX = [16, 68, 120, 172], RZ = [-71.5, -19.5, 32.5, 84.5], C = W.addCollider;
export const CASINO = { x0: 24.4, x1: 46, z0: -4.5, z1: 17.5, h: 4.6 }, SHOP = { x0: 24.4, x1: 34, z0: 46, z1: 54, h: 3.2 }, STATION = { x: 24, z: -45 }, FLAT = { x0: -1, x1: 7.6, z0: 9.2, z1: 17.2, h: 2.8 }, MART = { x0: -3, x1: 7.6, z0: -16, z1: -6, h: 3 }; // either side of the bar
export const inBox = (p, b) => p.x > b.x0 - .4 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
let seed = 11; const rn = (a = 0, b = 1) => a + (seed = seed * 16807 % 2147483647) / 2147483647 * (b - a), pick = (a) => a[rn(0, a.length) | 0];

// ---- light that falls on the street, painted from above: one texel is 25 cm
const LN = 704, LS = .25, LX = 6, LZ = -82, LR = 3; const lightA = new Float32Array(LN * LN * 3), emitA = new Float32Array(LN * LN * 3);
function splat(A, x, z, r, c, k) { const R = Math.ceil(r / LS), cx = (x - LX) / LS, cz = (z - LZ) / LS; for (let j = Math.max(0, cz - R | 0); j <= Math.min(LN - 1, cz + R); j++) for (let i = Math.max(0, cx - R | 0); i <= Math.min(LN - 1, cx + R); i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cz) * LS / r; if (d >= 1) continue; const w = k * (1 - d * d) ** 2 / (1 + 6 * d * d), o = (j * LN + i) * 3; A[o] += c[0] * w; A[o + 1] += c[1] * w; A[o + 2] += c[2] * w; } }
function lightTex(A) { const d = new Uint8Array(LN * LN * 4); for (let i = 0; i < LN * LN; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, Math.sqrt(A[i * 3 + k] / LR) * 255); d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, LN, LN); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
const lamps = [], glows = []; // glows: [x, y, z, r, g, b, size]
const WARM = [1, .60, .28], glow = (x, y, z, c, s) => glows.push([x, y, z, ...c, s]);
const neon = (x, y, z, c, k = 1, r = 6) => { splat(lightA, x, z, r, c, .30 * k); splat(emitA, x, z, 1.5, c, .95 * k); };

// ---- shared shader pieces
const FOG = new THREE.Color(.0135, .0145, .0225), U = { lm: { value: null }, em: { value: null }, T: { value: 0 }, noise: { value: null }, wall: { value: null } };
const HEAD = `uniform sampler2D lm,em,noise,wall;uniform float T;varying vec3 vP;
  vec3 lit(vec2 p){vec3 c=texture2D(lm,(p-vec2(${LX}.,${LZ}.))/${LN * LS}.).rgb;return c*c*${LR}.;}
  vec3 emi(vec2 p,float b){vec2 u=(p-vec2(${LX}.,${LZ}.))/${LN * LS}.;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(0.);vec3 c=texture2D(em,u,b).rgb;return c*c*${LR}.;}
  float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  vec3 fogged(vec3 c){float d=length(vP-cameraPosition);return mix(vec3(${FOG.r},${FOG.g},${FOG.b}),c,exp(-d*d*.00012));}`;
const TAIL = 'gl_FragColor=vec4(fogged(c),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const wobble = 'vec4 mvPosition=viewMatrix*vec4(vP,1.);float k=uD*uD*.045*smoothstep(.5,3.,length(mvPosition.xyz));float L=min(length(mvPosition.xyz),12.);mvPosition.xyz+=k*vec3(sin(mvPosition.y*1.7+uT*1.1),sin(mvPosition.x*1.3+uT*.9),0.)*L*.35;gl_Position=projectionMatrix*mvPosition;';
const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, uD: W.drunkU.uD, uT: W.drunkU.uT }, vertexShader: vs, fragmentShader: fs, ...o });

const groundMat = () => mat(`uniform float uD,uT;varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;${wobble}}`, `${HEAD}
  float band(float x,float c,float w){float a=fwidth(x);return smoothstep(w+a,w-a,abs(x-c));}
  void main(){
    vec2 p=vP.xz;if((p.x>24.&&p.x<46.4&&p.y>-4.9&&p.y<17.9)||(p.x>24.&&p.x<34.3&&p.y>45.6&&p.y<54.3))discard;float rx=mod(p.x-16.+26.,52.)-26.,rz=mod(p.y-32.5+26.,52.)-26.;float ax=abs(rx),az=abs(rz);
    bool road=ax<4.5||az<4.5;bool walk=!road&&(ax<8.||az<8.);vec4 n=texture2D(noise,p*.21),m=texture2D(noise,p*.031);float dist=length(vP-cameraPosition);
    float wet=smoothstep(.40,.68,m.r+.22*n.g);vec3 a;float curb=0.;
    if(road){a=vec3(.030,.031,.034)*(.65+.7*n.b);float wear=band(rx,1.35,.35)+band(rx,-1.35,.35);a*=1.+.16*wear*step(az,99.)*step(4.5,az);
      float cross=step(4.5,az)*step(az,99.);float dash=step(.5,fract(p.y/3.));
      vec3 pt=vec3(.40,.36,.24)*(.5+.6*n.b);
      if(ax<4.5&&az>=8.6)a=mix(a,pt,band(rx,0.,.055)*dash*.8);if(az<4.5&&ax>=8.6)a=mix(a,pt,band(rz,0.,.055)*step(.5,fract(p.x/3.))*.8);
      vec3 zb=vec3(.42)*(.45+.7*n.b);if(ax<4.4&&az>5.2&&az<7.8)a=mix(a,zb,band(mod(p.x,1.1),.55,.27)*.85);if(az<4.4&&ax>5.2&&ax<7.8)a=mix(a,zb,band(mod(p.y,1.1),.55,.27)*.85);
      float g=min(ax<4.5?4.5-ax:9.,az<4.5?4.5-az:9.);if(ax<4.5&&az<4.5)g=9.;wet=max(wet,smoothstep(.75,.1,g));a*=1.-.35*smoothstep(.35,.05,g);
    }else if(walk){vec2 q=abs(fract(p/1.2)-.5);float j=smoothstep(.485,.497,max(q.x,q.y))*smoothstep(60.,20.,dist);a=vec3(.105,.100,.094)*(.72+.5*n.b)*(.9+.2*h1(floor(p/1.2)));a*=1.-.55*j;float e=min(abs(ax-4.5),abs(az-4.5));if(ax>4.5&&az>4.5){curb=smoothstep(.17,.15,e);a=mix(a,vec3(.17,.165,.155)*(.7+.5*n.b),curb);}wet*=.75;}
    else{bool park=p.x>76.&&p.x<112.&&p.y>-11.5&&p.y<24.5;vec2 k=abs(p-vec2(94.,6.5));bool path=min(k.x,k.y)<1.3||length(k)<6.;a=park&&!path?vec3(.020,.030,.010)*(.5+n.b+.5*n.g):vec3(.09,.08,.066)*(.7+.5*n.b);if(park&&!path)wet=0.;}
    vec3 L=lit(p)+.030*vec3(.55,.62,1.);vec3 c=a*(1.-.45*wet)*L*2.2;
    // lamps and signs mirrored in the wet: a light at height H shows up where the eye ray, bounced, reaches that height
    vec2 e=p-cameraPosition.xz;float ey=max(cameraPosition.y,.3);float d=length(e);vec2 dir=e/max(d,.01);vec2 bump=(n.rg-.5)*(road?.10:.05);dir=normalize(dir+bump*.9);float jt=h1(floor(p*70.))-.5;
    float F=.03+.97*pow(1.-ey/sqrt(d*d+ey*ey),5.);float gloss=mix(.10,1.,wet);vec3 r=vec3(0.);
    r+=emi(p+dir*d*(2.7+jt*0.54)/ey,2.2)*.55;r+=emi(p+dir*d*(3.4+jt*0.68)/ey,2.2)*.75;r+=emi(p+dir*d*(4.1+jt*0.82)/ey,2.1)*.9;r+=emi(p+dir*d*(4.9+jt*0.98)/ey,2.0);r+=emi(p+dir*d*(5.8+jt*1.16)/ey,2.4)*.8;r+=emi(p+dir*d*(7.2+jt*1.44)/ey,3.)*.6;r+=emi(p+dir*d*(9.4+jt*1.88)/ey,3.6)*.5;
    c+=r*min(F*3.2+.018,1.)*gloss*(road?1.25:.7);${TAIL}}`);

const buildMat = () => mat(`uniform float uD,uT;attribute vec3 col;attribute vec4 st;varying vec3 vP,vN,vC;varying vec2 vU;varying vec4 vS;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normal;vC=col;vU=uv;vS=st;${wobble}}`, `${HEAD}varying vec3 vN,vC;varying vec2 vU;varying vec4 vS;
  // st: kind (0 windows, 1 plain, 2 shopfront), seed, cell width, share of lit windows
  vec3 room(vec2 f,vec3 rd,vec2 id,float sd,vec2 cell){ // a box behind the glass, traced per pixel
    vec3 o=vec3(f*cell,0.),sz=vec3(cell,3.6);vec3 iv=1./rd;vec3 t=max(-o*iv,(sz-o)*iv);float k=min(min(t.x,t.y),t.z);vec3 h=o+rd*k;float r1=h1(id+sd),r2=h1(id*1.7+sd+3.),r3=h1(id*2.3+sd+7.);
    vec3 wl=mix(vec3(.55,.42,.28),mix(vec3(.38,.45,.52),vec3(.5,.25,.2),r3),step(.6,r2));vec3 c=k==t.z?wl:k==t.x?wl*.7:rd.y<0.?vec3(.16,.10,.06):vec3(.7);
    if(k==t.z){float s=step(.35,r3);c*=1.-.6*s*step(abs(h.x-cell.x*(.3+.4*r1)),.34)*step(h.y,cell.y*.62);}
    vec3 lp=vec3(cell.x*.5,cell.y*.86,1.8);float dl=length(h-lp);return c*(.35+1.6/(1.+dl*dl))*mix(vec3(1.,.70,.40),vec3(.75,.86,1.),step(.8,r2))*(.45+.8*r1);}
  void main(){
    float sd=floor(vS.y*8.+.5)/8.;vec3 N=normalize(vN),V=normalize(vP-cameraPosition);vec4 n=texture2D(noise,vec2(vU.x,vU.y)*.11);vec3 c;float y=vP.y;
    vec3 L=lit(vP.xz+N.xz*1.6)*exp(-max(y-3.2,0.)*.17)*(.55+.45*smoothstep(-.5,2.5,y))+vec3(.0065,.0070,.0115);
    vec3 tx=texture2D(wall,vU*.62).rgb;tx*=tx;vec3 a=vC*mix(vec3(.9),tx*3.2,.75)*(.75+.5*n.b);a*=1.-.25*smoothstep(.45,.8,texture2D(noise,vec2(vU.x*.35,vU.y*.03)).r);
    if(vS.x<.5||vS.x>1.5){
      bool shop=vS.x>1.5;vec2 cell=vec2(vS.z,shop?3.9:3.3);vec2 q=vU/cell,id=floor(q),f=q-id,w=fwidth(q);vec2 lo=shop?vec2(.05,.13):vec2(.20,.26),hi=shop?vec2(.95,.76):vec2(.80,.84);
      vec2 e=smoothstep(lo-w,lo+w,f)*smoothstep(hi+w,hi-w,f);float win=e.x*e.y;vec2 fr=smoothstep(lo-.03-w,lo-.03+w,f)*smoothstep(hi+.03+w,hi+.03-w,f);float frame=fr.x*fr.y-win;
      float mull=shop?0.:smoothstep(.014+w.x,.014,abs(f.x-.5));win*=1.-mull;float on=step(h1(id*vec2(1.,3.1)+sd),vS.w);vec3 t=vec3(N.z,0.,-N.x);vec3 rd=vec3(dot(V,t),V.y,-dot(V,N));rd.z=max(rd.z,.03);
      vec3 g=vec3(.004,.005,.008);float fres=pow(1.-clamp(-dot(V,N),0.,1.),4.);vec3 R=reflect(V,N);g+=fres*(lit(vP.xz+R.xz*7.)*.12+vec3(.010,.011,.018));
      if(on>.5){float far=smoothstep(.35,.9,max(w.x,w.y));vec3 rm=room(f,rd,id,sd,cell);rm=mix(rm,vec3(.34,.23,.13),far);float bl=h1(id+sd*2.+5.);if(!shop&&bl<.45)rm=mix(rm,vec3(.42,.30,.17)*(.62+.3*sin(f.y*120.)*smoothstep(.022,.006,w.y)),step(1.-bl*1.2,f.y));g+=rm*(shop?.34:.26);}
      if(shop&&on<.5){float sl=.7+.3*sin(vU.y*42.)*smoothstep(.06,.015,fwidth(vU.y));g=vec3(.10,.10,.11)*sl*L*1.6;if(n.r>.6)g*=vec3(.9,.5,.55);}
      a=mix(a,vec3(.035,.032,.030),clamp(frame,0.,1.));if(!shop){float sill=smoothstep(.035+w.y,.035,abs(f.y-.235))*step(.17,f.x)*step(f.x,.83);a=mix(a,vec3(.16,.15,.14),sill*.8);}else if(f.y>.80)a=vC*.35;
      c=mix(a*L*1.7,g,win);
    }else c=a*L*1.7;
    ${TAIL}}`);
const propMat = () => mat(`uniform float uD,uT;attribute vec3 color;varying vec3 vP,vN,vC;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normal;vC=color;${wobble}}`, `${HEAD}varying vec3 vN,vC;void main(){vec3 N=normalize(vN),V=normalize(vP-cameraPosition);vec3 L=lit(vP.xz+N.xz*.7)*(.35+.4*max(N.y,0.)+.25*(1.-abs(N.y)))*exp(-max(vP.y-4.,0.)*.25)+.008;vec3 c=vC*L*2.4+pow(1.-abs(dot(N,V)),4.)*L*.10;${TAIL}}`, { side: THREE.DoubleSide });

// ---- geometry collectors
class Geo { constructor(...x) { this.a = Object.fromEntries(x.map((k) => [k, []])); this.i = []; } get n() { return this.a.position.length / 3; }
  mesh(m, sz) { const g = new THREE.BufferGeometry(); for (const k in this.a) g.setAttribute(k, new THREE.Float32BufferAttribute(this.a[k], sz[k] || 3)); g.setIndex(this.i); const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; return o; } }
const bld = new Geo('position', 'normal', 'uv', 'col', 'st'), prp = new Geo('position', 'normal', 'color'), sgn = new Geo('position', 'normal', 'uv', 'color');
// a vertical panel facing dir ('x-','x+','z-','z+') at plane k, from a0 to a1 along the wall and y0 to y1
function panel(f, k, a0, a1, y0, y1, col, st) {
  const n = { 'x-': [-1, 0, 0], 'x+': [1, 0, 0], 'z-': [0, 0, -1], 'z+': [0, 0, 1] }[f], g = bld, b = g.n, P = f[0] === 'x' ? (a, y) => [k, y, a] : (a, y) => [a, y, k], s = f === 'z+' || f === 'x-' ? 1 : -1; // uv.x follows (N.z, 0, -N.x)
  for (const [a, y] of [[a0, y0], [a1, y0], [a1, y1], [a0, y1]]) { g.a.position.push(...P(a, y)); g.a.normal.push(...n); g.a.uv.push(s > 0 ? a - a0 : a1 - a, y - (st[4] || 0)); g.a.col.push(...col); g.a.st.push(...st.slice(0, 4)); }
  if (s > 0) g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); else g.i.push(b, b + 2, b + 1, b, b + 3, b + 2);
}
const WALLS = [[.30, .16, .11], [.24, .20, .17], [.17, .15, .15], [.33, .27, .20], [.20, .12, .10], [.22, .24, .26]];
function tower(x0, x1, z0, z1, h, y0 = 0, o = {}) {
  const col = o.col || pick(WALLS), sd = rn(0, 99), cw = pick([1.8, 2.1, 2.6]), on = o.lit ?? rn(.14, .4), nw = (a) => (a) / Math.max(1, Math.round(a / cw));
  const sides = [['x-', x0, z0, z1], ['x+', x1, z0, z1], ['z-', z0, x0, x1], ['z+', z1, x0, x1]]; h = y0 + Math.round((h - y0) / 3.3) * 3.3 + 1.1 + (y0 ? 0 : .8);
  for (const [f, k, a, b] of sides) {
    if (o.skip && o.skip.includes(f)) continue; const g0 = y0 || 4.1; if (!y0) panel(f, k, a, b, 0, 4.1, col, [2, sd, nw(b - a) * Math.max(1, Math.round(nw(3.6) ? 2 : 2)), .5, 0]);
    panel(f, k, a, b, g0, h - 1.1, col, [0, sd + 1, nw(b - a), on, g0]); panel(f, k, a, b, h - 1.1, h, col.map((c) => c * 1.25), [1, 0, 1, 0, 0]);
  }
  const b = bld.n, g = bld; for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { g.a.position.push(x, h - .5, z); g.a.normal.push(0, 1, 0); g.a.uv.push(x, z); g.a.col.push(.05, .05, .055); g.a.st.push(1, 0, 1, 0); } g.i.push(b, b + 2, b + 1, b, b + 3, b + 2);
  return h;
}
function part(geo, col, x, y, z, ry = 0, rx = 0, s = 1) { const g = geo.index ? geo.toNonIndexed() : geo, b = prp.n; g.rotateX(rx); g.rotateY(ry); g.scale(s, s, s); g.translate(x, y, z); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { prp.a.position.push(p.getX(i), p.getY(i), p.getZ(i)); prp.a.normal.push(n.getX(i), n.getY(i), n.getZ(i)); prp.a.color.push(...col); prp.i.push(b + i); } }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
const IRON = [.045, .05, .055], STEEL = [.16, .165, .17];

// ---- signs: one canvas, one mesh
const SG = {}; let sgCan, sgX, sgY = 0, sgXx = 0, sgH = 0;
function sign(key, txt, w, h, col, o = {}) { // draws once into the atlas
  if (!SG[key]) {
    if (sgXx + w > 2048) { sgXx = 0; sgY += sgH + 4; sgH = 0; } const x = sgX, X = sgXx, Y = sgY; sgXx += w + 4; sgH = Math.max(sgH, h); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = o.bg || '#050506'; x.fillRect(X, Y, w, h); if (o.border) { x.strokeStyle = o.border; x.lineWidth = 6; x.shadowColor = o.border; x.shadowBlur = 16; x.strokeRect(X + 14, Y + 14, w - 28, h - 28); }
    const L = txt.split('\n'); x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((t, i) => { let s = o.size || h * .62 / L.length; x.font = `${o.font || 'italic 700'} ${s}px ${o.face || 'Georgia, "Times New Roman", serif'}`; while (x.measureText(t).width > w * .88) x.font = `${o.font || 'italic 700'} ${s *= .95}px ${o.face || 'Georgia, "Times New Roman", serif'}`; const cx = X + w / 2, cy = Y + h * ((i + .5) / L.length * .84 + .08); x.shadowColor = col; for (const b of [40, 18]) { x.shadowBlur = o.flat ? 0 : b; x.fillStyle = col; x.fillText(t, cx, cy); } x.shadowBlur = 0; if (!o.flat) { x.globalAlpha = .75; x.fillStyle = '#fff'; x.fillText(t, cx, cy); x.globalAlpha = 1; } }); x.restore(); SG[key] = [X / 2048, 1 - (Y + h) / 2048, (X + w) / 2048, 1 - Y / 2048];
  } return key;
}
function hang(key, f, k, a, y, w, h, bright = 1) { // centre a along the wall, centre height y
  const [u0, v0, u1, v1] = SG[key], n = { 'x-': [-1, 0, 0], 'x+': [1, 0, 0], 'z-': [0, 0, -1], 'z+': [0, 0, 1] }[f], g = sgn, b = g.n, r = f === 'x-' || f === 'z+' ? 1 : -1, P = f[0] === 'x' ? (t, q) => [k, q, t] : (t, q) => [t, q, k];
  for (const [i, j, u, q] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) { g.a.position.push(...P(a + r * i * w / 2, y + j * h / 2)); g.a.normal.push(...n); g.a.uv.push(u, q); g.a.color.push(bright, bright, bright); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
}
const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

// ---- everything static
function layout() {
  const c2 = sgCan = document.createElement('canvas'); c2.width = c2.height = 2048; sgX = c2.getContext('2d'); sgX.fillStyle = '#000'; sgX.fillRect(0, 0, 2048, 2048);
  // the block with the casino: hotel on top, plain neighbours around it
  const gold = [.30, .20, .08];
  tower(24, 46.4, -4.9, 17.9, 52, 5.2, { col: gold, lit: .5 }); panel('x-', 24, -4.9, 4.9, 0, 5.2, gold, [1, 0, 1, 0, 0]); panel('x-', 24, 8.1, 17.9, 0, 5.2, gold, [1, 0, 1, 0, 0]); panel('x-', 24, 4.9, 8.1, 3.1, 5.2, gold, [1, 0, 1, 0, 0]);
  tower(24, 41, -11.5, -4.9, 19); tower(24, 38, 17.9, 24.5, 24); tower(41, 60, -11.5, -4.9, 31); tower(46.4, 60, -4.9, 8, 23, 0); tower(46.4, 60, 8, 17.9, 36); tower(38, 60, 17.9, 24.5, 16);
  // Hank's block
  const br = [.26, .14, .10]; tower(24, 34.3, 43.6, 54.3, 14, 3.6, { col: br }); panel('x-', 24, 43.6, 47.2, 0, 3.6, br, [1, 0, 1, 0, 0]); panel('x-', 24, 48.4, 49.2, 0, 3.6, br, [1, 0, 1, 0, 0]); panel('x-', 24, 53.4, 54.3, 0, 3.6, br, [1, 0, 1, 0, 0]); panel('x-', 24, 47.2, 48.4, 2.3, 3.6, br, [1, 0, 1, 0, 0]); panel('x-', 24, 49.2, 53.4, 2.6, 3.6, br, [1, 0, 1, 0, 0]); panel('x-', 24, 49.2, 53.4, 0, .62, br, [1, 0, 1, 0, 0]);
  tower(24, 40, 40.5, 43.6, 14); tower(24, 38, 54.3, 66, 20); tower(24, 42, 66, 76.5, 28); tower(34.3, 60, 43.6, 54.3, 33, 0); tower(40, 60, 40.5, 43.6, 17); tower(38, 60, 54.3, 66, 25); tower(42, 60, 66, 76.5, 40);
  // the police station
  const GR = [.16, .22, .19], PL = [.24, .20, .15], blue = [.20, .22, .26]; tower(24, 42, -52, -38, 14, 0, { col: blue, lit: .6 }); tower(24, 40, -63.5, -52, 22); tower(24, 44, -38, -27.5, 27); tower(40, 60, -63.5, -52, 34); tower(42, 60, -52, -38, 18); tower(44, 60, -38, -27.5, 30);
  BX.forEach(([x0, x1], i) => BZ.forEach(([z0, z1], j) => { if (i === 0 || (i === 1 && j === 1)) return; const xm = x0 + rn(13, 23), zs = [z0, z0 + rn(10, 14), z0 + rn(22, 26), z1]; for (let k = 0; k < 3; k++) { const m = k === 1 ? xm + rn(-4, 4) : xm; tower(x0, m, zs[k], zs[k + 1], rn(15, 46)); tower(m, x1, zs[k], zs[k + 1], rn(15, 46)); } }));
  // rows around the outside
  const row = (f, k, a0, a1, deep) => { let a = a0; while (a < a1 - 1) { const w = Math.min(a1 - a, rn(9, 17)), e = a1 - (a + w) < 6 ? a1 : a + w, h = rn(13, 38); if (f === 'x-') tower(k, k + deep, a, e, h, 0, { skip: ['x+'] }); else if (f === 'x+') tower(k - deep, k, a, e, h, 0, { skip: ['x-'] }); else if (f === 'z-') tower(a, e, k, k + deep, h, 0, { skip: ['z+'] }); else tower(a, e, k - deep, k, h, 0, { skip: ['z-'] }); a = e; } };
  row('x+', B.x0, B.z0 - 8, -16.4, 1.4); row('x+', B.x0, -5.6, 4.72, 1.4); tower(6.6, 8, -16.4, -5.6, 17, 3.8, { skip: ['x-'], col: GR }); for (const [a, b, y0, y1] of [[-16.4, -15.3, 0, 3.8], [-15.3, -10.5, 0, .5], [-15.3, -10.5, 2.6, 3.8], [-10.5, -9.6, 0, 3.8], [-9.6, -8.2, 2.4, 3.8], [-8.2, -5.6, 0, 3.8]]) panel('x+', 8, a, b, y0, y1, GR, [1, 0, 1, 0, 0]); row('x+', B.x0, 17.6, B.z1 + 8, 1.4); tower(6.6, 8, 8.4, 17.6, 21, 3.4, { skip: ['x-'], col: PL }); for (const [a, b, y0, y1] of [[8.4, 10, 0, 3.4], [10, 12, 0, .9], [10, 12, 2.2, 3.4], [12, 12.6, 0, 3.4], [12.6, 13.8, 2.2, 3.4], [13.8, 17.6, 0, 3.4]]) panel('x+', 8, a, b, y0, y1, PL, [1, 0, 1, 0, 0]); row('x-', B.x1, B.z0 - 8, B.z1 + 8, 6); row('z+', B.z0, B.x0, B.x1, 6); row('z-', B.z1, B.x0, B.x1, 6);
  panel('x+', 8, 4.72, 8.4, 5.5, 16, [.2, .14, .11], [1, 0, 1, 0, 0]); // over the mouth of the alley
  C(6.5, 8, 0, 40, B.z0, -16, 'bld'); C(6.5, 8, 0, 40, -6, 4.72, 'bld'); C(7.6, 8, 0, 40, -16, -15.3, 'bld'); C(7.6, 8, 0, .5, -15.3, -10.5, 'bld'); C(7.6, 8, 2.6, 40, -15.3, -10.5, 'bld'); C(7.75, 7.85, .5, 2.6, -15.3, -10.5, 'glass'); C(7.6, 8, 0, 40, -10.5, -9.6, 'bld'); C(7.6, 8, 2.4, 40, -9.6, -8.2, 'bld'); C(7.6, 8, 0, 40, -8.2, -6, 'bld'); C(-3.6, 7.6, 0, 40, -16.4, -16, 'bld'); C(-3.6, 7.6, 0, 40, -6, -5.6, 'bld'); C(-3.6, -3, 0, 40, -16.4, -5.6, 'bld'); C(-3, 7.6, 3, 40, -16, -6, 'bld'); C(6.5, 8, 0, 40, 17.2, B.z1, 'bld'); C(7.6, 8, 0, 40, 8.4, 10, 'bld'); C(7.6, 8, 0, .9, 10, 12, 'bld'); C(7.6, 8, 2.2, 40, 10, 12, 'bld'); C(7.75, 7.85, .9, 2.2, 10, 12, 'glass'); C(7.6, 8, 0, 40, 12, 12.6, 'bld'); C(7.6, 8, 2.2, 40, 12.6, 13.8, 'bld'); C(7.6, 8, 0, 40, 13.8, 17.2, 'bld'); C(-1.6, 7.6, 0, 40, 9, 9.2, 'bld'); C(-1.6, 7.6, 0, 40, 17.2, 17.6, 'bld'); C(-1.6, -1, 0, 40, 9, 17.6, 'bld'); C(-1, 7.6, 2.8, 40, 9.2, 17.2, 'bld'); C(6.5, 8, 5.5, 40, 4.72, 8.4, 'bld'); C(B.x1, B.x1 + 3, 0, 40, B.z0, B.z1, 'bld'); C(B.x0, B.x1, 0, 40, B.z0 - 3, B.z0, 'bld'); C(B.x0, B.x1, 0, 40, B.z1, B.z1 + 3, 'bld');
  BX.forEach(([x0, x1], i) => BZ.forEach(([z0, z1], j) => {
    if (i === 1 && j === 1) return; if (i === 0 && j === 1) { C(24, 60, 0, 60, -11.5, -4.5, 'bld'); C(24, 60, 0, 60, 17.5, 24.5, 'bld'); C(46, 60, 0, 60, -4.5, 17.5, 'bld'); C(24, 24.4, 0, 60, -4.5, 4.9, 'bld'); C(24, 24.4, 0, 60, 8.1, 17.5, 'bld'); C(24, 46, 4.6, 60, -4.5, 17.5, 'bld'); C(24, 24.4, 3.1, 5, 4.9, 8.1, 'bld'); return; }
    if (i === 0 && j === 2) { C(24, 60, 0, 40, 40.5, 46, 'bld'); C(24, 60, 0, 40, 54, 76.5, 'bld'); C(34, 60, 0, 40, 46, 54, 'bld'); C(24, 24.4, 0, 40, 46, 47.2, 'bld'); C(24, 24.4, 0, 40, 48.4, 49.2, 'bld'); C(24, 24.4, 0, 40, 53.4, 54, 'bld'); C(24, 24.4, 0, .62, 49.2, 53.4, 'bld'); C(24, 24.4, 2.6, 40, 49.2, 53.4, 'bld'); C(24, 24.4, 2.3, 40, 47.2, 48.4, 'bld'); C(24, 34, 3.2, 40, 46, 54, 'bld'); C(24.15, 24.25, .62, 2.6, 49.2, 53.4, 'glass'); return; }
    C(x0, x1, 0, 60, z0, z1, 'bld');
  }));
  // street lamps
  const lamp = (x, z, dx, dz) => { part(cyl(.05, .075, 5.2, 8), IRON, x, 2.6, z); part(cyl(.11, .13, .5, 8), IRON, x, .25, z); part(box(dx ? 1.3 : .07, .07, dx ? .07 : 1.3), IRON, x + dx * .6, 5.15, z + dz * .6); part(box(dx ? .55 : .24, .09, dx ? .24 : .55), [.2, .2, .2], x + dx * 1.1, 5.1, z + dz * 1.1); const lx = x + dx * 1.1, lz = z + dz * 1.1; lamps.push(new V3(lx, 4.9, lz)); glow(lx, 5.02, lz, [1, .62, .30], 1.5); splat(lightA, lx, lz, 11, WARM, .62); splat(emitA, lx, lz, .8, WARM, 1.9); C(x - .08, x + .08, 0, 5, z - .08, z + .08, 'post'); };
  for (const [x0, x1] of BX) for (const [z0, z1] of BZ) for (const t of [5, 18, 31]) { lamp(x0 - 3.1, z0 + t, -1, 0); lamp(x1 + 3.1, z0 + t, 1, 0); lamp(x0 + t, z0 - 3.1, 0, -1); lamp(x0 + t, z1 + 3.1, 0, 1); }
  for (const x of [16, 68, 120, 172]) for (const z of [-71.5, -19.5, 32.5, 84.5]) { lamp(x - 4.95, z - 4.95, 1, 0); lamp(x + 4.95, z + 4.95, -1, 0); }
  for (const [z0] of BZ) for (const t of [11, 25]) { lamp(11.1, z0 + t, 1, 0); lamp(176.9, z0 + t, -1, 0); } for (const [x0] of BX) for (const t of [11, 25]) { lamp(x0 + t, -76.4, 0, 1); lamp(x0 + t, 89.4, 0, -1); }
  // street furniture
  const hyd = (x, z) => { part(cyl(.10, .12, .5, 10), [.42, .03, .02], x, .25, z); part(new THREE.SphereGeometry(.11, 10, 6), [.42, .03, .02], x, .52, z); part(cyl(.05, .05, .34, 8), [.38, .03, .02], x, .36, z, 0, Math.PI / 2); C(x - .13, x + .13, 0, .6, z - .15, z + .15, 'post'); };
  const bin = (x, z) => { part(cyl(.28, .24, .85, 12), [.05, .075, .06], x, .43, z); part(cyl(.30, .30, .05, 12), STEEL, x, .87, z); C(x - .27, x + .27, 0, .9, z - .27, z + .27, 'bin'); };
  const bench = (x, z, a) => { const w = Math.abs(Math.sin(a)) > .5; for (const k of [-.14, 0, .14]) part(box(1.6, .04, .11), [.17, .09, .045], x + Math.sin(a) * k, .45, z + Math.cos(a) * k, a); part(box(1.6, .1, .04), [.17, .09, .045], x - Math.sin(a) * .24, .75, z - Math.cos(a) * .24, a); for (const k of [-.65, .65]) part(box(.05, .75, .42), IRON, x + Math.cos(a) * k, .37, z - Math.sin(a) * k, a); const hx = w ? .25 : .8, hz = w ? .8 : .25; C(x - hx, x + hx, 0, .47, z - hz, z + hz, 'bench'); };
  const meter = (x, z) => { part(cyl(.03, .03, 1.1, 6), IRON, x, .55, z); part(box(.14, .26, .12), STEEL, x, 1.2, z); };
  hyd(20.9, -14); hyd(20.9, 37); hyd(63.1, 2); hyd(72.9, 44); bin(20.9, 1.6); bin(20.9, 21); bin(20.9, 57.2); bin(20.9, -36); bin(11.2, 11.5); bin(79, -14.4); bench(21.4, 13.2, -Math.PI / 2); bench(21.4, -33, -Math.PI / 2); bench(11, -2, Math.PI / 2);
  for (const z of [-60, -56, -30, 43, 58, 62, 70]) meter(20.7, z); for (const z of [-40, -36, 20, 24, 48, 52]) meter(11.3, z);
  // the park: bare trees, a fountain, benches
  const twig = (p, d, l, r, n) => { const e = p.clone().addScaledVector(d, l), g = cyl(r * .66, r, l, n > 2 ? 7 : 4); g.translate(0, l / 2, 0); g.applyQuaternion(Q.setFromUnitVectors(UP, d)); part(g, [.05, .036, .026], p.x, p.y, p.z); if (n <= 0) return; for (let i = 0, k = n > 3 ? 4 : 3; i < k; i++) { const a = i / k * 6.28 + rn(0, 1.6); twig(e, d.clone().add(new V3(Math.cos(a) * rn(.45, .9), rn(.1, .45), Math.sin(a) * rn(.45, .9))).normalize(), l * rn(.58, .76), r * .62, n - 1); } };
  for (const [x, z] of [[80, -7.5], [87, -3], [101, -6], [108, -8], [81, 12], [86, 20], [102, 13], [108, 20], [79, 3], [109, 5]]) { twig(new V3(x, 0, z), new V3(rn(-.06, .06), 1, rn(-.06, .06)).normalize(), rn(1.6, 2.1), .13, 4); C(x - .16, x + .16, 0, 3, z - .16, z + .16, 'post'); }
  part(cyl(2.2, 2.3, .5, 28), [.17, .16, .15], 94, .25, 6.5); part(cyl(2.0, 2.0, .02, 28), [.01, .02, .03], 94, .505, 6.5); part(cyl(.18, .35, 1.3, 12), [.17, .16, .15], 94, .8, 6.5); part(cyl(.85, .25, .22, 18), [.17, .16, .15], 94, 1.5, 6.5); C(91.8, 96.2, 0, .5, 4.3, 8.7, 'fountain'); for (const [x, z, a] of [[89, 9.4, 0], [99, 9.4, 0], [89, 3.6, Math.PI], [99, 3.6, Math.PI]]) bench(x, z, a); for (const [x, z] of [[89, 1], [99, 12]]) lamp(x, z, 1, 0);
  // signs
  sign('ace', 'Golden Ace', 1024, 220, '#ffb52e', { border: '#ff3b1e', bg: '#170604' }); sign('casino', 'C\nA\nS\nI\nN\nO', 190, 900, '#ff2a1a', { border: '#ffb52e', font: '700', face: 'Arial, sans-serif', size: 118 }); sign('hank', "Hank's Guns & Ammo", 900, 160, '#ff4a22', { border: '#ffcf5a' }); sign('mart', 'Night Owl Grocery', 900, 160, '#5affb0', { border: '#ffe08a' }); sign('open24', 'Open all night', 460, 120, '#ffe08a'); sign('home', '14B  Your flat', 560, 120, '#ffd9a0', { flat: true, bg: '#1b120c', font: '700', face: 'Arial, sans-serif' }); sign('police', 'POLICE', 620, 130, '#8fb8ff', { font: '700', face: 'Arial, sans-serif', bg: '#081434' }); sign('last', 'Last Round', 560, 170, '#ff2414', {}); sign('arrow', '\u2190', 170, 120, '#ff2414', { face: 'Arial, sans-serif', font: '700' });
  sign('way', 'Casino \u2191   Guns \u2192   Police \u2190', 760, 90, '#f4ecd8', { flat: true, bg: '#0b3a22', font: '700', face: 'Arial, sans-serif' });
  const gen = [['Noodles', '#ff3b6a'], ['Pawn', '#ffd23b'], ['Laundry', '#46d8ff'], ['Hotel', '#ff5a2a'], ['Diner', '#5affb0'], ['Liquor', '#ff2a4a'], ['Tattoo', '#c05aff'], ['Bail Bonds', '#ffe08a'], ['Open 24h', '#6affe0'], ['Karaoke', '#ff56c8']]; gen.forEach(([t, c], i) => sign('g' + i, t, 440, 130, c, i % 3 === 0 ? { border: c } : {}));
  const N = (key, f, k, a, y, w, h, col, power = 1, b = 1.7) => { hang(key, f, k, a, y, w, h, b); const o = { 'x-': [-1, 0], 'x+': [1, 0], 'z-': [0, -1], 'z+': [0, 1] }[f], x = f[0] === 'x' ? k + o[0] * 1.1 : a, z = f[0] === 'z' ? k + o[1] * 1.1 : a; neon(x, y, z, rgb(col), power, 6 + w * .4); };
  // the casino marquee
  part(box(3.2, .9, 9.6), [.24, .15, .05], 22.4, 4.15, 6.5); N('ace', 'x-', 20.78, 6.5, 4.15, 8.6, 1.5, '#ffb52e', 1.6); hang('ace', 'z-', 1.68, 22.4, 4.15, 3, .62, 1.6); hang('ace', 'z+', 11.32, 22.4, 4.15, 3, .62, 1.6); for (const f of ['z-', 'z+']) hang('casino', f, f === 'z-' ? 13.86 : 14.14, 22.5, 10.4, 1.9, 9, 1.8); part(box(1.94, 9.1, .26), [.12, .02, .015], 22.5, 10.4, 14); neon(21.5, 9, 14, [1, .13, .08], 1.5, 11);
  for (let i = 0; i < 22; i++) { glow(20.8, 3.66, 1.9 + i * .438, [1, .72, .34], .24); if (i < 7) for (const z of [1.7, 11.3]) glow(20.95 + i * .46, 3.66, z, [1, .72, .34], .24); } for (const z of [3.2, 5.4, 7.6, 9.8]) for (const x of [21.6, 23.2]) { part(cyl(.09, .09, .02, 10), [1, .8, .5], x, 3.69, z); splat(lightA, x, z, 5, [1, .70, .36], .40); splat(emitA, x, z, 1.4, [1, .7, .36], .5); }
  for (const z of [4.55, 8.45]) { part(cyl(.28, .24, .55, 14), [.30, .19, .06], 23.4, .28, z); part(new THREE.IcosahedronGeometry(.36, 1), [.03, .075, .02], 23.4, .85, z); C(23.12, 23.68, 0, 1.1, z - .28, z + .28, 'pot'); }
  hang('ace', 'x-', 23.96, 6.5, 26, 15, 3.2, 1.6); glow(23.5, 26, 6.5, [1, .55, .15], 11);
  // Hank's, the station, the way back to the bar
  N('mart', 'x+', 8.08, -11.4, 3.2, 5.2, .92, '#5affb0', .9); hang('open24', 'x+', 8.05, -8.9, 2.62, 1.3, .34, 1.3); splat(lightA, 9.6, -12.4, 5.5, [.8, 1, .9], 1); N('home', 'x+', 8.08, 13.2, 2.62, 1.7, .36, '#ffc070', .5); glow(8.4, 2.95, 13.2, [1, .7, .36], .5); splat(lightA, 9.2, 13.2, 4.5, [1, .74, .42], .8); N('hank', 'x-', 23.9, 49.6, 3.14, 5.0, .88, '#ff4a22', .9); splat(lightA, 22.6, 51.3, 5, [.8, .9, 1], .9); N('police', 'x-', 23.9, -45, 3.5, 4.2, .88, '#6f9cff', 1.1); for (const z of [-46.6, -43.4]) { part(cyl(.05, .05, .4, 8), IRON, 23.85, 2.5, z); part(new THREE.SphereGeometry(.17, 12, 10), [.25, .45, 1.6], 23.75, 2.8, z); glow(23.7, 2.8, z, [.25, .42, 1], 1.0); neon(22.6, 2.8, z, [.2, .35, 1], .8, 5); }
  part(box(.12, 2.4, 2.0), [.05, .06, .09], 23.97, 1.2, -45); N('last', 'x+', 8.06, 3.3, 3.5, 3.0, .92, '#ff2414', 1.2); N('arrow', 'x+', 8.07, 6.56, 6.3, 1.5, 1.0, '#ff2414', .6); hang('way', 'x-', 20.7, 1.4, 2.6, 2.7, .34, .45); part(cyl(.03, .03, 2.8, 6), IRON, 20.75, 1.4, 1.4);
  let gi = 0; for (const [f, k, a, y] of [['x-', 24, -58, 4.2], ['x-', 24, -33, 4.2], ['x-', 24, 21, 4.2], ['x-', 24, -8.2, 4.2], ['x-', 24, 60, 4.2], ['x-', 24, 71, 4.2], ['x+', 8, -22, 4.3], ['x+', 8, -48, 4.3], ['x+', 8, 24, 4.3], ['x+', 8, 41, 4.3], ['x+', 8, 62, 4.3], ['z+', 24.5, 31, 4.2], ['z+', 24.5, 52, 4.2], ['z-', 40.5, 32, 4.2], ['z-', 40.5, 50, 4.2], ['z-', -11.5, 33, 4.2], ['z-', -11.5, 51, 4.2], ['z+', -27.5, 34, 4.2], ['z+', -27.5, 52, 4.2], ['x+', 60, 3, 4.2], ['x+', 60, 14, 4.2], ['x+', 60, 50, 4.2], ['x+', 60, -45, 4.2], ['x-', 76, -45, 4.2], ['x-', 76, 50, 4.2], ['x-', 76, 66, 4.2], ['z+', -27.5, 88, 4.2], ['z+', -27.5, 104, 4.2], ['z-', 40.5, 86, 4.2], ['z-', 40.5, 103, 4.2], ['x+', 112, -50, 4.2], ['x+', 112, 60, 4.2], ['x-', 128, 0, 4.2], ['x-', 128, 16, 4.2], ['x-', 128, 50, 4.2], ['x-', 180, 0, 4.2], ['x-', 180, 40, 4.2], ['z-', 92.5, 40, 4.2], ['z-', 92.5, 96, 4.2], ['z+', -79.5, 42, 4.2], ['z+', -79.5, 95, 4.2]]) { const i = gi++ * 7 % gen.length, d = f.endsWith('-') ? -.09 : .09, w = rn(2.6, 3.8); N('g' + i, f, k + d, a, y + .1, w, w * .295, gen[i][1], .8); }
}

// ---- cars: one model, drawn as instances for whatever is close
export const cars = []; let carParts = [], barMesh = null, carGlow = null; const LANE = 6.65, RAD = 5;
const TINT = [[.32, .018, .015], [.012, .013, .016], [.30, .31, .33], [.02, .045, .16], [.5, .50, .47], [.55, .34, .02], [.03, .10, .06], [.10, .10, .11]];
function loop([x0, x1], [z0, z1]) { // clockwise around a block with the block on the right
  const a = x0 - LANE, b = x1 + LANE, c = z0 - LANE, d = z1 + LANE, r = RAD, H = d - c - 2 * r, Wd = b - a - 2 * r, q = Math.PI / 2 * r, len = 2 * (H + Wd) + 4 * q;
  return { len, at(s, o) { s = ((s % len) + len) % len; const arc = (cx, cz, a0, t) => { const h = a0 + t / r; o.x = cx + r * Math.cos(h); o.z = cz + r * Math.sin(h); o.yaw = Math.atan2(-Math.sin(h), Math.cos(h)); };
    if (s < H) { o.x = a; o.z = d - r - s; o.yaw = Math.PI; return o; } s -= H; if (s < q) { arc(a + r, c + r, Math.PI, s); return o; } s -= q; if (s < Wd) { o.x = a + r + s; o.z = c; o.yaw = Math.PI / 2; return o; } s -= Wd; if (s < q) { arc(b - r, c + r, -Math.PI / 2, s); return o; } s -= q;
    if (s < H) { o.x = b; o.z = c + r + s; o.yaw = 0; return o; } s -= H; if (s < q) { arc(b - r, d - r, 0, s); return o; } s -= q; if (s < Wd) { o.x = b - r - s; o.z = d; o.yaw = -Math.PI / 2; return o; } s -= Wd; arc(a + r, d - r, Math.PI / 2, s); return o; },
  near(p) { let bs = 0, bd = 1e9; const o = {}; for (let s = 0; s < len; s += 1.5) { this.at(s, o); const e = Math.hypot(o.x - p.x, o.z - p.z); if (e < bd) { bd = e; bs = s; } } return [bs, bd]; } };
}
export const loops = BZ.flatMap((z) => BX.map((x) => loop(x, z)));
const mover = () => ({ a: new V3(0, -9, 0), b: new V3(0, -9, 0), name: 'car' });
function addCar(o) { const c = { x: 0, z: 0, yaw: 0, v: 0, on: true, box: mover(), tint: [1, 1, 1], ...o }; cars.push(c); if (!c.park) W.movers.push(c.box); return c; }
function fit(c) { const s = Math.abs(Math.sin(c.yaw)), k = Math.abs(Math.cos(c.yaw)), hx = 1.0 * k + 2.0 * s, hz = 1.0 * s + 2.0 * k; if (!c.on) { c.box.a.y = c.box.b.y = -9; return; } c.box.a.set(c.x - hx, 0, c.z - hz); c.box.b.set(c.x + hx, 1.15, c.z + hz); }
function makeCars() {
  let i = 0; for (const [x, z, yaw] of [[12.55, -30, 0], [12.55, 14.5, 0], [12.55, 34, 0], [12.55, 56, 0], [19.45, -54, Math.PI], [19.45, 20, Math.PI], [19.45, 60, Math.PI], [30, 21.0 + 7.95, -Math.PI / 2], [44, 28.95, -Math.PI / 2], [38, 35.95, Math.PI / 2], [36, -15.95, -Math.PI / 2], [52, -23.05, Math.PI / 2], [64.45, 8, 0], [71.55, -4, Math.PI], [71.55, 50, Math.PI], [64.45, -50, 0], [88, 28.95, -Math.PI / 2], [100, -15.95, -Math.PI / 2]]) { const c = addCar({ x, z, yaw, park: true, tint: TINT[i++ * 3 % 8] }); fit(c); C(c.box.a.x, c.box.b.x, 0, 1.15, c.box.a.z, c.box.b.z, 'car'); }
  [[0, 40], [3, 20], [3, 118], [6, 70], [1, 100], [4, 30], [4, 130], [7, 10], [5, 60]].forEach(([l, s], k) => addCar({ loop: l, s, tint: TINT[(k * 5 + 1) % 8], cruise: 7 + k % 3 }));
  for (let k = 0; k < 2; k++) addCar({ cop: true, on: false, loop: 3, s: 0, tint: [.5, .5, .52] });
}
export const cruisers = () => cars.filter((c) => c.cop);
export function send(c, p) { // a cruiser comes round the corner and pulls up next to p
  let best = 0, bs = 0, bd = 1e9; loops.forEach((l, i) => { const [s, d] = l.near(p); if (d < bd) { bd = d; best = i; bs = s; } }); c.loop = best; const L = loops[best]; const busy = cars.some((o) => o.cop && o !== c && o.on && o.loop === best); c.stop = bs - (busy ? 5.5 : 0); c.s = c.stop - 62; L.at(c.s, c); c.on = true; c.v = 13; c.here = false; c.leave = false; c.siren = true;
}
const obstacle = (c, x, z, ahead) => { const dx = x - c.x, dz = z - c.z, f = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw), r = Math.abs(-dx * Math.cos(c.yaw) + dz * Math.sin(c.yaw)); return f > 0 && f < ahead && r < 1.45 ? f : 99; };
function drive(dt, game) { // host only; guests are told where the cars are
  const heads = [game.me, ...game.net.avatars()].filter((p) => !p.out);
  for (const c of cars) {
    if (c.park || !c.on) continue; const L = loops[c.loop]; let want = c.cop ? (c.here ? 0 : c.leave ? 9 : 14) : c.cruise; const near = heads.some((p) => Math.hypot(p.head.x - c.x, p.head.z - c.z) < 90);
    if (near) { const see = 4 + c.v * 1.1; let gap = 99; for (const p of heads) if (p.head.y < 3) gap = Math.min(gap, obstacle(c, p.head.x, p.head.z, see) - .4); for (const n of game.people) if (!n.gone && n.pos.x > 8) { const at = n.state === 'ko' && n.rag ? n.rag.I.pel.x : n.pos; if (!n.exploded) gap = Math.min(gap, obstacle(c, at.x, at.z, see) - .4); } for (const o of cars) if (o !== c && o.on && !o.park) gap = Math.min(gap, obstacle(c, o.x, o.z, see + 3) - 2.4); if (gap < 90) { want = Math.min(want, Math.max(0, (gap - 2.6) * 1.1)); } }
    if (c.cop && !c.here && !c.leave) { const left = c.stop - c.s; want = Math.min(want, Math.max(.4, left * 1.1)); c.stuck = c.v < .4 ? (c.stuck || 0) + dt : 0; if (left < .3 || c.stuck > 2.5) { c.here = true; c.v = c.stuck = 0; } }
    c.v += Math.max(-11 * dt, Math.min((c.cop ? 6 : 2.5) * dt, want - c.v)); if (c.v < .02) c.v = 0; c.s += c.v * dt; L.at(c.s, c); if (c.leave && !heads.some((p) => Math.hypot(p.head.x - c.x, p.head.z - c.z) < 58)) c.on = false; fit(c);
  }
}
export const carNet = () => cars.filter((c) => !c.park).map((c) => (c.on ? [c.loop, Math.round(c.s * 100) / 100, Math.round(c.v * 10) / 10, c.siren ? 1 : 0] : 0));
// guests mark every car as leaving, so if the host quits whoever takes over sends the cruisers home
export function carSee(L) { if (!L) return; let i = 0; for (const c of cars) { if (c.park) continue; const m = L[i++]; if (!m) { c.on = false; fit(c); continue; } const [l, s, vel, si] = m; if (!c.on || c.loop !== l || Math.abs(c.s - s) > 6) { c.loop = l; c.s = s; } c.on = c.leave = true; c.here = false; c.crew = null; c.goal = s; c.v = vel; c.siren = !!si; } }
function mirrorCars(dt) { for (const c of cars) if (!c.park && c.on) { c.goal = (c.goal ?? c.s) + c.v * dt; c.s += (c.goal - c.s) * (1 - Math.exp(-10 * dt)); loops[c.loop].at(c.s, c); fit(c); } }

const wheelT = { value: 0 };
async function loadCars(group, load) {
  const g = await load('data/car.glb'), n = 14; g.scene.traverse((o) => { if (!o.isMesh) return; const m = o.material.clone(), k = o.name.replace('car_', ''); if (k === 'paint' || k === 'door') { m.color.set(0xffffff); m.metalness = .35; m.roughness = .28; } m.onBeforeCompile = W.woozy; m.envMapIntensity = k === 'glass' ? 1.1 : 1; if (k === 'head' || k === 'tail') m.emissiveIntensity *= .35; const im = new THREE.InstancedMesh(o.geometry, m, n); im.frustumCulled = false; im.count = 0; im.userData.k = k; if (k === 'paint' || k === 'door') { im.setColorAt(0, new THREE.Color(1, 1, 1)); } im.userData.far = !/rim|dark/.test(k); group.add(im); carParts.push(im); });
  const bg = new THREE.BoxGeometry(.5, .11, .26), bm = new THREE.MeshBasicMaterial({ toneMapped: false }); barMesh = new THREE.InstancedMesh(bg, bm, 4); barMesh.setColorAt(0, new THREE.Color(1, 1, 1)); barMesh.count = 0; barMesh.frustumCulled = false; group.add(barMesh);
  const dc = document.createElement('canvas'); dc.width = 256; dc.height = 64; const x = dc.getContext('2d'); x.fillStyle = '#0a1230'; x.font = '700 50px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('POLICE', 128, 50); const t = new THREE.CanvasTexture(dc); t.colorSpace = THREE.SRGBColorSpace; const dg = new THREE.PlaneGeometry(1.0, .25); decal = new THREE.InstancedMesh(dg, new THREE.MeshStandardMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, roughness: .4 }), 4); decal.count = 0; decal.frustumCulled = false; decal.material.onBeforeCompile = W.woozy; group.add(decal);
}
let decal = null; const cT = new THREE.Color(), O = new V3(), SC = new V3(.88, 1.04, .92);
function drawCars(game, t) {
  const eye = game.head, look = game.look, vis = []; for (const c of cars) { if (!c.on) continue; const dx = c.x - eye.x, dz = c.z - eye.z, d = Math.hypot(dx, dz); if (d > 95 || (d > 6 && (dx * look.x + dz * look.z) / d < .1)) continue; vis.push([d, c]); } vis.sort((a, b) => a[0] - b[0]); vis.length = Math.min(vis.length, 14);
  for (const im of carParts) { let n = 0; for (const [d, c] of vis) { if (d > 32 && !im.userData.far) continue; im.setMatrixAt(n, M4.compose(O.set(c.x, 0, c.z), Q.setFromAxisAngle(UP, c.yaw), SC)); if (im.instanceColor || /paint|door/.test(im.userData.k)) im.setColorAt(n, c.cop && im.userData.k === 'paint' ? cT.setRGB(.010, .014, .035) : cT.setRGB(...c.tint)); n++; } im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  let n = 0, k = 0, g = 0; const gp = carGlow.geometry.attributes; const pt = (c, lx, ly, lz, r, gg, b, s) => { if (g >= gp.position.count) return; const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); gp.position.setXYZ(g, c.x + lx * cs + lz * sn, ly, c.z - lx * sn + lz * cs); gp.color.setXYZ(g, r, gg, b); gp.size.setX(g++, s); };
  for (const [d, c] of vis) { if (!c.park) { for (const s of [-1, 1]) { pt(c, s * .6, .67, 2.12, 1, .9, .75, 1.0); pt(c, s * .6, 1.0, -1.42, 1, .05, .03, c.v < 1 ? .6 : .35); } }
    if (c.cop && n < 3) { const f = Math.sin(t * 11) > 0, on = c.siren; for (const s of [-1, 1]) { barMesh.setMatrixAt(n, M4.compose(O.set(c.x + s * .27 * Math.cos(c.yaw) - .2 * Math.sin(c.yaw), 1.235, c.z - s * .27 * Math.sin(c.yaw) - .2 * Math.cos(c.yaw)), Q.setFromAxisAngle(UP, c.yaw), S1)); const hot = on && f === (s > 0); barMesh.setColorAt(n++, s > 0 ? cT.setRGB(.05, .1, hot ? 1 : .2) : cT.setRGB(hot ? 1 : .2, .03, .02)); if (hot) pt(c, s * .27, 1.26, -.2, s > 0 ? .1 : 1, .12, s > 0 ? 1 : .05, 3.4); decal.setMatrixAt(k++, M4.compose(O.set(c.x + s * .985 * Math.cos(c.yaw) - .1 * Math.sin(c.yaw), .60, c.z - s * .985 * Math.sin(c.yaw) - .1 * Math.cos(c.yaw)), Q.setFromAxisAngle(UP, c.yaw + s * Math.PI / 2), S1)); } } }
  barMesh.count = n; decal.count = k; barMesh.instanceMatrix.needsUpdate = decal.instanceMatrix.needsUpdate = true; barMesh.instanceColor.needsUpdate = true; carGlow.geometry.setDrawRange(0, g); for (const a of ['position', 'color', 'size']) gp[a].needsUpdate = true;
}
const glowMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { H: { value: 600 } }, vertexShader: 'attribute float size;attribute vec3 color;uniform float H;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;c=color*exp(-d*d*.00009)*smoothstep(.3,1.5,d);gl_Position=projectionMatrix*v;gl_Position.z-=.12*projectionMatrix[2][2]*0.;gl_PointSize=min(H*size/max(d,.1),340.);}', fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(c*(exp(-r*r*14.)*.55+exp(-r*r*4.)*.13)*(1.-r),1.);}' });
const points = (n) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1)); return g; };

// ---- interiors: what you can bump into or put a glass on (Blender y is -z here)
function rooms() {
  for (let i = 0; i < 8; i++) { const x = 27.6 + i * 1.28; C(x - .37, x + .37, 0, 1.98, -4.5, -3.76, 'slot'); if (i % 2) C(x - .2, x + .2, .44, .53, -3.48, -3.08, 'stool'); }
  C(32.55, 35.45, 0, .955, 7.78, 9.22, 'roulette'); C(39.25, 41.55, 0, .955, 7.7, 9.1, 'blackjack'); C(37.35, 39.85, 0, .81, 13.5, 14.9, 'poker'); C(28.1, 33.5, 0, 1.1, 16.68, 17.5, 'cage'); C(28.2, 33.4, 1.1, 4.6, 16.9, 17.5, 'cage'); for (const [x, z] of [[42.6, 1.2]]) C(x - 2.45, x + 2.45, 0, .18, z - 2.45, z + 2.45, 'plinth');
  for (const x of [24.95, 26.9]) for (const z of [8.45, 4.55]) C(x - .1, x + .1, 0, 1, z - .1, z + .1, 'post'); for (const z of [8.45, 4.55]) C(24.95, 26.9, .5, .9, z - .03, z + .03, 'rope');
  for (const z of [-10.45, -12.95]) { C(-1.5, 4.42, 0, 1.62, z - .42, z + .42, 'shelves'); C(4.42, 4.86, 0, .12, z - .42, z + .42, 'shelf'); for (const y of [.42, .86, 1.24]) C(4.42, 4.86, y - .025, y, z - .42, z + .42, 'shelf'); } C(-2.45, 5.45, 0, 2.38, -16, -15.2, 'fridge'); C(-3, -2.13, 0, .8, -14.15, -7.3, 'crates'); C(3.15, 6.05, 0, .94, -8, -7.35, 'counter'); C(6.1, 7.2, 0, .4, -15.7, -14.5, 'boxes'); C(-.9, .35, 0, .4, -6.75, -6.2, 'boxes');
  { const F = (x0, x1, y0, y1, z0, z1, n) => C(32 - x1, 32 - x0, y0, y1, -19.8 - z1, -19.8 - z0, n);  F(32.34, 33, 0, .92, -35.5, -32.46, 'counter'); F(32.28, 33, 0, 1.82, -36.35, -35.6, 'fridge'); F(26.38, 28.72, 0, .5, -34.8, -33.86, 'sofa'); F(26.38, 28.72, .5, .86, -34.12, -33.86, 'sofa'); F(26.8, 28.3, 0, .40, -35.95, -35.35, 'table'); F(26.8, 28.35, 0, 1.34, -36.95, -36.5, 'telly'); F(30.85, 33, 0, .58, -30.76, -29.1, 'bed'); F(32.5, 33, 0, .5, -31.35, -30.9, 'stand'); F(30.8, 32, 0, .4, -37, -35.8, 'bags'); } // the flat was modelled facing the other way
  C(30.72, 31.48, 0, 1.02, 48.28, 53.62, 'counter'); C(33.55, 34, 0, 2.6, 48.4, 53.6, 'shelf'); C(25.4, 30.2, 0, .864, 46.03, 46.72, 'bench'); for (const [x, z] of [[32.9, 46.4], [33.4, 46.5]]) C(x - .18, x + .18, 0, .54, z - .18, z + .18, 'barrel');
}

export const city = { group: null, inside: null, ready: false, env: null, envC: null, envS: null, wheel: null, rain: null, k: 0, lamps };
export async function loadCity(scene, renderer, onBytes = () => {}) {
  const gl = new GLTFLoader(), tl = new THREE.TextureLoader(), load = (u) => new Promise((ok, no) => gl.load(u, ok, (e) => onBytes(u, e.loaded), no)), g = city.group = new THREE.Group(), ins = city.inside = new THREE.Group();
  const [mart, goods, lmM, inter, flat, lmF, lmC, lmS, meta, wall] = await Promise.all([load('data/mart.glb'), load('data/goods.glb'), tl.loadAsync('data/lm_mart.webp'), load('data/inter.glb'), load('data/flat.glb'), tl.loadAsync('data/lm_flat.webp'), tl.loadAsync('data/lm_casino.webp'), tl.loadAsync('data/lm_shop.webp'), fetch('data/lm.json').then((r) => r.json()), tl.loadAsync('data/wall.webp')]);
  layout(); const ns = new Uint8Array(256 * 256 * 4), oct = (s) => { const a = new Float32Array(65536); for (let f = 4, w = 1; f <= 64; f *= 2, w *= .55) { const r = Array.from({ length: f * f }, () => rn()); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const x = i / 256 * f, y = j / 256 * f, a0 = x | 0, b0 = y | 0, u = x - a0, q = y - b0, su = u * u * (3 - 2 * u), sq = q * q * (3 - 2 * q), R = (p, o) => r[(o % f) * f + p % f]; a[j * 256 + i] += w * ((R(a0, b0) * (1 - su) + R(a0 + 1, b0) * su) * (1 - sq) + (R(a0, b0 + 1) * (1 - su) + R(a0 + 1, b0 + 1) * su) * sq); } } let lo = 9, hi = 0; for (const x of a) { lo = Math.min(lo, x); hi = Math.max(hi, x); } return a.map((x) => (x - lo) / (hi - lo)); };
  const A1 = oct(), A2 = oct(); for (let i = 0; i < 65536; i++) ns.set([A1[i] * 255, A2[i] * 255, rn() * 255, 255], i * 4); const nt = new THREE.DataTexture(ns, 256, 256); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true; U.noise.value = nt; wall.wrapS = wall.wrapT = THREE.RepeatWrapping; wall.anisotropy = 4; U.wall.value = wall;
  U.lm.value = lightTex(lightA); U.em.value = lightTex(emitA);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0, B.z1 - B.z0, 24, 24).rotateX(-Math.PI / 2).translate((B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2), groundMat()); gr.matrixAutoUpdate = false; g.add(gr, bld.mesh(buildMat(), { uv: 2, st: 4 }), prp.mesh(propMat(), {}));
  const st = new THREE.CanvasTexture(sgCan); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 4; const sm = sgn.mesh(new THREE.MeshBasicMaterial({ map: st, vertexColors: true, side: THREE.DoubleSide }), { uv: 2 }); sm.material.onBeforeCompile = W.woozy; g.add(sm);
  const pg = points(glows.length); glows.forEach((q, i) => { pg.attributes.position.setXYZ(i, q[0], q[1], q[2]); pg.attributes.color.setXYZ(i, q[3], q[4], q[5]); pg.attributes.size.setX(i, q[6]); }); const gm = city.glowMat = glowMat(), pts = new THREE.Points(pg, gm); pts.frustumCulled = false; pts.renderOrder = 4; g.add(pts); carGlow = new THREE.Points(points(80), gm); carGlow.frustumCulled = false; carGlow.renderOrder = 4; g.add(carGlow);
  // rain: a box of streaks that travels with you, and stops at every roof
  const N = 1300, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = Math.random() * 18, y = Math.random() * 9, z = Math.random() * 18; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(p, 3)); rg.setAttribute('e', new THREE.BufferAttribute(e, 1));
  city.rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new V3() } }, vertexShader: `attribute float e;uniform float t;uniform vec3 c;varying float a;void main(){vec3 o=c-vec3(9.,0.,9.),p=position;p.xz=o.xz+mod(p.xz-o.xz,18.);p.y=mod(p.y-t*8.,9.);a=1.-e;if(p.x<8.05||(p.x>20.8&&p.z>1.7&&p.z<11.3&&p.x<24.)||(p.x>24.&&p.x<60.&&!(p.z>24.5&&p.z<40.5)&&!(p.z>-27.5&&p.z<-11.5)))a=0.;p.y+=e*.28;p.x+=e*.02;vec4 v=modelViewMatrix*vec4(p,1.);a*=smoothstep(.4,1.4,-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.62,.66,.75,a*.12);}' })); city.rain.frustumCulled = false; g.add(city.rain);
  makeCars(); rooms(); await loadCars(g, load);
  for (const [t, n] of [[lmC, 'casino'], [lmS, 'shop'], [lmF, 'flat'], [lmM, 'mart']]) { t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.userData = { range: meta[n], occ: .3 }; }
  const an = Math.min(8, renderer.capabilities.getMaxAnisotropy()), mats = { c: [], s: [], f: [], m: [] }; mart.scene.updateMatrixWorld(true); mart.scene.traverse((o) => { if (!o.isMesh) return; const m = o.material = o.material.clone(); if (m.map) m.map.anisotropy = an; m.aoMap = null; W.patchStatic(m, lmM); mats.m.push(m); o.matrixAutoUpdate = false; }); goods.scene.updateMatrixWorld(true); goods.scene.traverse((o) => { if (!o.isMesh) return; const t = o.material.map; t.anisotropy = an; o.material = new THREE.MeshBasicMaterial({ map: t, vertexColors: true, color: new THREE.Color(2, 2, 2) }); o.material.onBeforeCompile = W.woozy; o.matrixAutoUpdate = false; }); ins.add(mart.scene, goods.scene); { const a = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.1), W.glassMat(0xcfe8ff, .05)); a.rotation.y = Math.PI / 2; a.position.set(7.8, 1.55, -12.9); const b = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.96), W.glassMat(0xcfe8ff, .05)); b.position.set(1.5, 1.12, -15.25); ins.add(a, b); } flat.scene.updateMatrixWorld(true); flat.scene.traverse((o) => { if (!o.isMesh) return; const m = o.material = o.material.clone(); if (m.map) m.map.anisotropy = an; m.aoMap = null; W.patchStatic(m, lmF); mats.f.push(m); o.matrixAutoUpdate = false; }); flat.scene.position.set(32, 0, -19.8); flat.scene.rotation.y = Math.PI; flat.scene.updateMatrixWorld(true); ins.add(flat.scene); const g2 = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.28), W.glassMat(0xcfe0ff, .06)); g2.rotation.y = Math.PI / 2; g2.position.set(7.8, 1.56, 11); ins.add(g2); inter.scene.updateMatrixWorld(true); inter.scene.traverse((o) => { if (!o.isMesh) return; let q = o; while (q && !/^(casino|shop|rwheel)/.test(q.name)) q = q.parent; const shop = q.name.startsWith('shop'), m = o.material.clone(); for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = an; m.aoMap = null; if (q.name.startsWith('rwheel')) { m.onBeforeCompile = W.woozy; m.envMapIntensity = 1.2; } else W.patchStatic(m, shop ? lmS : lmC); mats[shop ? 's' : 'c'].push(m); o.material = m; if (!q.name.startsWith('rwheel')) o.matrixAutoUpdate = false; }); city.wheel = inter.scene.getObjectByName('rwheel'); ins.add(inter.scene);
  const gls = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.98), W.glassMat(0xcfe0ff, .06)); gls.rotation.y = -Math.PI / 2; gls.position.set(24.2, 1.61, 51.3); ins.add(gls);
  scene.add(g, ins);
  // what shiny things reflect, photographed from inside each place
  const pm = new THREE.PMREMGenerator(renderer), shotAt = (x, y, z, show) => { const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(.1, 260, rt), t = new THREE.Scene(); t.background = FOG; t.environment = scene.environment; t.environmentRotation.copy(scene.environmentRotation); cc.position.set(x, y, z); cc.updateMatrixWorld(true); const ps = show.map((o) => [o, o.parent]); t.add(...show); cc.update(renderer, t); ps.forEach(([o, pr]) => pr.add(o)); const env = pm.fromCubemap(rt.texture).texture; rt.dispose(); return env; };
  city.env = shotAt(16.5, 1.7, 9, [g]); g.visible = true; city.envC = shotAt(36, 1.7, 5, [ins]); city.envS = shotAt(28, 1.7, 50, [ins]); city.envF = shotAt(2.5, 1.6, 12.8, [ins]); for (const m of mats.f) m.envMap = city.envF; city.envM = shotAt(5.6, 1.7, -9.2, [ins]); for (const m of mats.m) m.envMap = city.envM; pm.dispose(); for (const m of mats.c) m.envMap = city.envC; for (const m of mats.s) m.envMap = city.envS; for (const im of carParts) im.material.envMap = city.env; decal.material.envMap = city.env;
  W.rebuildNear(); W.buildCityGrid(B); g.visible = ins.visible = false; city.ready = true;
}
export function envAt(p) { return !W.outside(p) ? null : !W.inCity(p) ? W.street.env : inBox(p, CASINO) ? city.envC : inBox(p, SHOP) ? city.envS : inBox(p, FLAT) ? city.envF : inBox(p, MART) ? city.envM : city.env; }
export function tickCity(dt, t, game, renderer) {
  if (!city.ready) return; const h = game.head, inC = W.inCity(h), near = Math.hypot(h.x - 8, h.z - 6.5) < 14 && W.outside(h); city.group.visible = inC || near; city.inside.visible = city.group.visible && h.x < 62; U.T.value = t; game.net.guest ? mirrorCars(dt) : drive(dt, game); if (city.group.visible) { city.rain.material.uniforms.t.value += dt; city.rain.material.uniforms.c.value.copy(h); city.rain.visible = inC && !inBox(h, CASINO) && !inBox(h, SHOP) && !inBox(h, FLAT) && !inBox(h, MART); const cam = renderer.xr.isPresenting ? renderer.xr.getCamera().cameras[0] : null; city.glowMat.uniforms.H.value = cam ? (cam.viewport.w || 1800) * cam.projectionMatrix.elements[5] * .5 : renderer.domElement.height * .72; drawCars(game, t); }
}
