// Blood: spray that lands and stays, wounds painted where a hit connects, pools under the fallen, red knuckles.
import * as THREE from 'three';
import * as W from './world.js';
import * as A from './audio.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UP = new V3(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a);
const M = new THREE.Matrix4(), S = new V3(), v = new V3(), q = new Q4(), q2 = new Q4();
const NOISE = `float gh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
const paint = (sh, head, mask) => {
  sh.vertexShader = 'varying vec3 gP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n gP = position;');
  sh.fragmentShader = 'varying vec3 gP;\n' + NOISE + head + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n float gB=0.,gR=0.; ${mask}
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.30,.42),gR*.75); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.004,.004)*(.55+.7*gn(gP*90.)),gB);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.16,gB);');
};

export const MAXW = 7;
// people: up to seven wounds in the model's rest space (xyz, radius); blood runs down from each one
export function woundShader(u) {
  return (sh) => { W.woozy(sh); sh.uniforms.gW = u.gW; sh.uniforms.gK = u.gK;
    paint(sh, `uniform vec4 gW[${MAXW}];uniform float gK;\n`, `for(int i=0;i<${MAXW};i++){ float r=gW[i].w; if(r<=0.)continue; vec3 d=gP-gW[i].xyz; float n=gn(gP*42.),run=gn(vec3(gP.xz*70.,float(i)));
      gR=max(gR,1.-smoothstep(r*.9,r*2.0+.02*n,length(d))); if(d.y<0.)d.y*=mix(.75,.20,smoothstep(.45,.75,run)); gB=max(gB,1.-smoothstep(r*.62,r*.80,length(d)+(n-.5)*r*.9)); } gB*=gK;gR*=gK;`); };
}
export function handShader(u) { return (sh) => { W.woozy(sh); sh.uniforms.gK = u; paint(sh, 'uniform float gK;\n', 'gB=smoothstep(1.02-gK*.62,1.10-gK*.62,gn(gP*38.)*.65+gn(gP*110.)*.35);'); }; }

function splat(kind) { // alpha masks drawn once
  const c = document.createElement('canvas'), n = c.width = c.height = 256, x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.fillStyle = '#fff'; x.translate(128, 128);
  const blob = (px, py, r, j) => { x.beginPath(); const k = 22, o = Array.from({ length: k }, () => r * (1 + rnd(-j, j))); for (let i = 0; i <= k; i++) { const a = i / k * 6.2832, b = (i + .5) / k * 6.2832, r0 = o[i % k], r1 = (o[i % k] + o[(i + 1) % k]) / 2; if (i) x.quadraticCurveTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0, px + Math.cos(b) * r1, py + Math.sin(b) * r1); else x.moveTo(px + Math.cos(b) * r1, py + Math.sin(b) * r1); } x.fill(); };
  if (kind === 'pool') { blob(0, 0, 88, .10); blob(34, 26, 60, .12); blob(-40, 18, 52, .12); }
  if (kind === 'drop') { blob(0, 0, 62, .12); for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28), r = rnd(70, 112); blob(Math.cos(a) * r, Math.sin(a) * r, rnd(3, 9), .2); } }
  if (kind === 'burst') { blob(0, 0, 34, .3); for (let i = 0; i < 46; i++) { const a = rnd(0, 6.28), r = 22 + 100 * Math.random() ** .7, w = rnd(2, 10) * (1.25 - r / 128); blob(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.5, w), .25); if (i % 3 === 0) { x.lineWidth = Math.max(1.5, w * .8); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.stroke(); } } }
  if (kind === 'run') { blob(0, -70, 30, .25); for (let i = 0; i < 6; i++) { const px = rnd(-34, 34), l = rnd(30, 180), w = rnd(3, 7); x.fillRect(px - w / 2, -72, w, l); blob(px, -72 + l, w * .95, .1); } for (let i = 0; i < 14; i++) blob(rnd(-90, 90), rnd(-118, 0), rnd(2, 7), .2); }
  return new THREE.CanvasTexture(c);
}

export class Gore {
  constructor(scene, bits) {
    this.bits = bits; this.kinds = {}; this.grow = [];
    for (const [k, n] of [['pool', 40], ['drop', 300], ['burst', 70], ['run', 60], ['hole', 60]]) {
      const m = new THREE.MeshStandardMaterial({ color: k === 'hole' ? 0x060403 : 0x6a0408, roughness: k === 'hole' ? .95 : .14, alphaMap: splat(k === 'hole' ? 'drop' : k), alphaTest: .02, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: .7 }); m.onBeforeCompile = W.woozy;
      const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, n); im.frustumCulled = false; im.receiveShadow = true; im.renderOrder = 1; for (let i = 0; i < n; i++) im.setMatrixAt(i, M.makeScale(0, 0, 0)); scene.add(im); this.kinds[k] = { im, n, i: 0 };
    }
    const N = this.N = 420; this.p = Array.from({ length: N }, () => ({ x: new V3(), v: new V3(), s: 0, on: false })); this.pi = 0;
    this.im = new THREE.InstancedMesh(new THREE.SphereGeometry(.0055, 7, 5), new THREE.MeshStandardMaterial({ color: 0x5a0406, roughness: .1 }), N); this.im.frustumCulled = false; this.im.material.onBeforeCompile = W.woozy; for (let i = 0; i < N; i++) this.im.setMatrixAt(i, M.makeScale(0, 0, 0)); scene.add(this.im);
    this.knuckles = { L: { value: 0 }, R: { value: 0 } }; this.lens = 0;
  }
  decal(kind, pos, nrm, size, spin = Math.random() * 6.28) { // returns a handle so pools can grow
    const K = this.kinds[kind], i = K.i = (K.i + 1) % K.n; q.setFromUnitVectors(v.set(0, 0, 1), nrm); if (Math.abs(nrm.y) > .5) q.premultiply(q2.setFromAxisAngle(UP, spin)); else if (kind !== 'run') q.multiply(q2.setFromAxisAngle(v.set(0, 0, 1), spin));
    const d = { K, i, pos: pos.clone().addScaledVector(nrm, .0015 + (i % 12) * .0002), q: q.clone(), size }; this.put(d); return d;
  }
  put(d) { d.K.im.setMatrixAt(d.i, M.compose(d.pos, d.q, S.setScalar(d.size))); d.K.im.instanceMatrix.needsUpdate = true; }
  spray(at, dir, n, speed, spread) { for (let k = 0; k < n; k++) { const p = this.p[this.pi = (this.pi + 1) % this.N]; p.x.copy(at); p.v.copy(dir).multiplyScalar(speed * rnd(.35, 1.1)).add(v.randomDirection().multiplyScalar(spread * Math.random())); p.v.y += rnd(.2, 1.3); p.s = rnd(.35, 1.5) ** 1.3; p.on = true; } }
  // point in the world -> the same spot on the unposed body, stored for the wound shader
  wound(n, bone, at, size) {
    const m = n.meshes[0], sk = m.skeleton, i = sk.bones.indexOf(n.b[bone]); if (i < 0) return; const p = n.b[bone].worldToLocal(at.clone()).applyMatrix4(M.copy(sk.boneInverses[i]).invert()), g = n.gore, W4 = g.gW.value;
    let k = W4.findIndex((w) => w.w > 0 && Math.hypot(w.x - p.x, w.y - p.y, w.z - p.z) < .045); if (k >= 0) { W4[k].w = Math.min(.085, W4[k].w + size * .35); } else { k = g.i = (g.i + 1) % MAXW; W4[k].set(p.x, p.y, p.z, size); } g.gK.value = 1; g.age = 0;
  }
  hit(n, dir, power, zone, at, glass) {
    const ko = n.state === 'ko', down = n.hp - power <= 0 && !ko && !n.cfg.bar, head = zone === 'head'; if (!head && !glass) return; // fists only draw blood from faces
    const c = head ? (ko ? n.rag.I.head.x.clone() : n.headPos(new V3())) : n.chest(new V3()), o = (at || c).clone().sub(c); if (o.lengthSq() < 1e-6) o.copy(dir).negate(); const p = c.clone().add(o.setLength(head ? .095 : .13)), k = glass ? 1.7 : 1;
    this.wound(n, head ? 'Head' : 'Spine2', p, (glass ? .040 : .026) + power * .0004);
    if (head) { const hd = n.hf.clone().applyQuaternion(n.b.Head.getWorldQuaternion(new Q4())), nose = n.b.Head.getWorldPosition(new V3()).add(hd.multiplyScalar(.11)).add(v.set(0, .035, 0)); this.wound(n, 'Head', nose, .020); }
    this.spray(p, dir, Math.round((14 + power * .7) * k * (down ? 2 : 1)), 2.6 + power * .035, 1.5); this.spray(p, dir.clone().negate(), Math.round(4 * k), 1.2, 1.0); A.play('splat', p, down || glass ? .8 : .45);
    if (head && (down || Math.random() < .22)) { this.bits.add(p, dir.clone().multiplyScalar(1.6).add(v.set(0, 1, 0)), .9, down ? 4 : 1, 0xf2e8d2, false); }
    if (down) A.play('crack', p, .8);
  }
  fall(n) { n.pool = null; } // a fresh knockout starts a fresh pool
  bleed(n, dt) { if (n.exploded) return; // called for people who are down
    const h = n.rag.I.head.x; if (h.y > .32 || n.rag.still > 1e9) return; if (!n.pool) { n.pool = this.decal('pool', v.set(h.x, .007, h.z).clone(), UP, .08); this.spray(h, UP, 14, .5, 1.4); }
    if (n.pool.size < .95) { n.pool.size += dt * .11 * (1.05 - n.pool.size); this.put(n.pool); }
  }
  tick(dt, people) {
    this.p.forEach((p, i) => {
      if (p.on) {
        const y0 = p.x.y; p.v.y -= 9.8 * dt; p.x.addScaledVector(p.v, dt); let hit = null; const inn = !W.outside(p.x), big = p.s > .75;
        if (p.x.y < .007) { p.x.y = .007; hit = UP; } else {
          const e = v.copy(p.x), r = inn && p.x.y < 1.07 ? .078 : .006; W.keepIn(e, r); if (Math.abs(e.x - p.x.x) > 1e-5) { hit = new V3(Math.sign(e.x - p.x.x), 0, 0); p.x.x = e.x; } else if (Math.abs(e.z - p.x.z) > 1e-5) { hit = new V3(0, 0, Math.sign(e.z - p.x.z)); p.x.z = e.z; if (inn && e.z < -4) p.on = false; }
          if (!hit) for (const c of W.near(p.x)) { if (p.x.x < c.a.x || p.x.x > c.b.x || p.x.z < c.a.z || p.x.z > c.b.z || p.x.y > c.b.y || p.x.y < c.a.y) continue; if (y0 >= c.b.y - .01) { hit = UP; p.x.y = c.b.y + (c.name === 'bar' ? .006 : .002); if (/leg|stool|chair|sofa|bags|juke/.test(c.name)) { hit = null; p.on = false; } } else if (c.name === 'wall') { const o = inn || p.v.z > 0; hit = new V3(0, 0, o ? -1 : 1); p.x.z = o ? 4.5 - (p.x.y < 1.07 ? .078 : .006) : 4.725; } else if (/^(bld|back|car|slot|counter|cage)$/.test(c.name)) { const e = [[p.x.x - c.a.x, 'x', -1, c.a.x], [c.b.x - p.x.x, 'x', 1, c.b.x], [p.x.z - c.a.z, 'z', -1, c.a.z], [c.b.z - p.x.z, 'z', 1, c.b.z]].sort((a, b) => a[0] - b[0])[0]; hit = new V3(); hit[e[1]] = e[2]; p.x[e[1]] = e[3] + e[2] * .012; } else p.on = false; break; }
        }
        if (hit) { if (p.on) { const wall = hit.y < .5; this.decal(wall && big && Math.random() < .5 ? 'run' : big && Math.random() < .22 ? 'burst' : 'drop', p.x, hit, wall && big ? rnd(.10, .22) : p.s * rnd(.028, .070) * (big ? 1.6 : 1)); } p.on = false; }
      }
      if (p.on) { const L = p.v.length(); q.setFromUnitVectors(UP, v.copy(p.v).divideScalar(L || 1)); this.im.setMatrixAt(i, M.compose(p.x, q, S.set(p.s, p.s * (1 + L * .45), p.s))); } else this.im.setMatrixAt(i, M.makeScale(0, 0, 0));
    });
    this.im.instanceMatrix.needsUpdate = true;
    for (const n of people) { const g = n.gore; if (n.state === 'ko' && n.rag) this.bleed(n, dt); else if (n.state === 'home' && g.gK.value > 0) { g.age += dt; if (g.age > 45) { g.gK.value = Math.max(0, g.gK.value - dt * .05); if (!g.gK.value) for (const w of g.gW.value) w.w = 0; } }
      if (n.state === 'fight' && g.gK.value && n.hp < n.maxHp * .5 && Math.random() < dt * 3) this.spray(n.headPos(new V3()).add(v.set(0, -.09, 0)), UP, 1, 0, .25); }
    for (const s of ['L', 'R']) this.knuckles[s].value = Math.max(0, this.knuckles[s].value - dt * .008); this.lens = Math.max(0, this.lens - dt * .16);
  }
  soak(side, k) { this.knuckles[side].value = Math.min(1, this.knuckles[side].value + k); }
  mine(head, dir, dmg) { this.lens = Math.min(1, this.lens + .25 + dmg * .025); this.spray(head.clone().add(new V3(dir.x * .1, -.16, dir.z * .1)), dir, 9, 1.4, 1.2); }
}
