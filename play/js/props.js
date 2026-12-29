// Drinks and bottles you can hold, spill, drink, throw and break.
import * as THREE from 'three';
import * as W from './world.js';
import * as A from './audio.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UP = new V3(0, 1, 0), v = new V3(), w = new V3(), q = new Q4();
const PINT = [[0, 0], [.029, 0], [.0305, .004], [.036, .10], [.0405, .125], [.0405, .135], [.0425, .152], [.0415, .152], [.0385, .135], [.0385, .125], [.034, .10], [.0285, .014], [0, .012]];
const PIN = [[0, .013], [.0282, .015], [.0335, .10], [.038, .125], [.038, .135], [.041, .15], [0, .15]];
export const KINDS = {
  lager: { name: 'lager', pts: PINT, h: .152, r: .0415, in: PIN, col: 0xe07a06, deep: 0x7a2f02, foam: .016, abv: .17, full: .9 },
  stout: { name: 'stout', pts: PINT, h: .152, r: .0415, in: PIN, col: 0x1a0803, deep: 0x050201, foam: .02, abv: .20, full: .92 },
  rye: { name: 'rye', short: true, pts: [[0, 0], [.036, 0], [.038, .004], [.041, .088], [.039, .088], [.0355, .016], [0, .014]], h: .088, r: .040, in: [[0, .015], [.035, .017], [.0385, .086], [0, .086]], col: 0xb8560a, deep: 0x5a1e02, foam: 0, abv: .22, full: .45 },
  tequila: { name: 'tequila', short: true, pts: [[0, 0], [.020, 0], [.0215, .003], [.0255, .062], [.0238, .062], [.0195, .014], [0, .012]], h: .062, r: .0246, in: [[0, .013], [.019, .015], [.0234, .06], [0, .06]], col: 0xe0b45a, deep: 0xa0702a, foam: 0, abv: .19, full: .9 },
  bottle: { name: 'bottle of beer', bottle: true, pts: [[0, 0], [.029, 0], [.031, .006], [.031, .125], [.026, .15], [.0145, .175], [.0125, .215], [.0145, .217], [.0145, .228], [.0105, .228]], h: .228, r: .0125, in: [[0, .006], [.028, .008], [.028, .124], [.023, .149], [.012, .174], [.010, .21], [0, .21]], col: 0xb36a10, deep: 0x4a2204, foam: 0, abv: .13, full: .8, tint: 0x8a3c08, op: .5 },
};
// Nico's stock. All made up: each one bends the game a different way for a while.
export const GOODS = { velvet: { secs: 60 }, static: { secs: 40 }, moss: { secs: 50 } }, PRICE = 20;
Object.assign(KINDS, {
  velvet: { name: 'Velvet', goods: true, short: true, h: .066, r: .016, abv: 0, full: 1, foam: 0, col: 0x8a35ff, geo: () => new THREE.SphereGeometry(.0068, 14, 10).scale(1, .55, 1) },
  static: { name: 'Static', goods: true, short: true, h: .066, r: .016, abv: 0, full: 1, foam: 0, col: 0x35c8ff, geo: () => new THREE.CapsuleGeometry(.0036, .008, 4, 10) },
  moss: { name: 'Moss', goods: true, short: true, h: .066, r: .016, abv: 0, full: 1, foam: 0, col: 0x4fae2a, geo: () => new THREE.BoxGeometry(.0105, .0095, .0105, 2, 2, 2) },
});
const geo = {}, mats = {};
function liquidMat(k) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { P: { value: new V3() }, N: { value: new V3(0, 1, 0) }, c1: { value: new THREE.Color(k.col) }, c2: { value: new THREE.Color(k.deep) }, foam: { value: k.foam }, H: { value: k.h }, uD: W.drunkU.uD, uT: W.drunkU.uT },
    vertexShader: `uniform float uD,uT;varying vec3 vW,vN,vV;varying float vY;
      void main(){vY=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;vec4 mvPosition=viewMatrix*w;
      float k=uD*uD*.045*smoothstep(.5,3.,length(mvPosition.xyz));
      mvPosition.xyz+=k*vec3(sin(mvPosition.y*1.7+uT*1.1),sin(mvPosition.x*1.3+uT*.9),0.)*length(mvPosition.xyz)*.35;gl_Position=projectionMatrix*mvPosition;}`,
    fragmentShader: `uniform vec3 P,N,c1,c2;uniform float foam,H;varying vec3 vW,vN,vV;varying float vY;
      float h(vec3 p){return fract(sin(dot(floor(p*520.),vec3(12.98,78.2,37.7)))*43758.5);}
      void main(){float d=dot(vW-P,N);if(d>0.)discard;vec3 V=normalize(vV),n=normalize(vN);float f=pow(1.-abs(dot(n,V)),2.);vec3 c;
      if(!gl_FrontFacing){c=foam>0.?vec3(.95,.78,.52)*(.32+.07*h(vW)):mix(c2,c1,.75)*.55;}
      else if(d>-foam){c=vec3(.95,.78,.52)*(.29+.07*h(vW))*(1.-.25*f);}
      else{float g=clamp(vY/H,0.,1.);c=mix(c1,c2,clamp(f*.9+.25*(1.-g),0.,1.))*(.12+.26*g);if(foam>0.)c+=step(.985,h(vW*.6))*.10*c1;}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
}
const lim1 = (x) => Math.max(-1.2, Math.min(1.2, x || 0));

export class Drink extends THREE.Group {
  constructor(kindName, game) {
    super();
    const k = this.kind = KINDS[kindName]; this.kn = kindName; this.game = game;
    geo[kindName] ||= [W.lathe(k.pts, 32), W.lathe(k.in, 28)]; mats[kindName] ||= W.glassMat(k.tint || 0xfff4e0, k.op || .02);
    this.liq = new THREE.Mesh(geo[kindName][1], liquidMat(k)); this.glassMesh = new THREE.Mesh(geo[kindName][0], mats[kindName]);
    this.glassMesh.renderOrder = 3; this.liq.renderOrder = 2; this.liq.castShadow = true; this.add(this.liq, this.glassMesh);
    if (k.bottle) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.0315, .0315, .06, 20, 1, true), game.labelMat); p.position.y = .075; this.add(p); }
    this.level = 1; this.vel = new V3(); this.spin = new V3(); this.held = null; this.asleep = true; this.slosh = new V3(); this.sloshV = new V3(); this.last = new V3(); this.lv = new V3(); this.wp = new V3(); this.age = 0; this.flow = 0;
  }
  // height of the liquid line along the axis
  get fill() { const k = this.kind; return .014 + (k.h * .985 - .014) * this.level * k.full; }
  world() { return this.getWorldPosition(this.wp); }
  // lowest point of the rim, world space
  lip(o) {
    this.getWorldQuaternion(q); const up = w.copy(UP).applyQuaternion(q); o.copy(up).multiplyScalar(this.kind.h).add(this.world());
    v.set(0, -1, 0).addScaledVector(up, up.y); if (v.lengthSq() > 1e-5) o.addScaledVector(v.normalize(), this.kind.r); return o;
  }
  tick(dt) {
    this.age += dt; this.getWorldQuaternion(q);
    const up = w.copy(UP).applyQuaternion(q), k = this.kind, u = this.liq.material.uniforms, p = this.world();
    const vel = v.copy(p).sub(this.last).divideScalar(Math.max(dt, .004)).clampLength(0, 6); this.last.copy(p);
    const ax = vel.x - this.lv.x, az = vel.z - this.lv.z; this.lv.copy(vel);
    this.sloshV.x += lim1(ax * .10) - this.slosh.x * 90 * dt; this.sloshV.z += lim1(az * .10) - this.slosh.z * 90 * dt;
    this.sloshV.multiplyScalar(Math.exp(-3.2 * dt)); this.slosh.addScaledVector(this.sloshV, dt).clampLength(0, .35);
    u.N.value.set(this.slosh.x, 1, this.slosh.z).normalize(); u.P.value.copy(p).addScaledVector(up, this.fill); this.liq.visible = this.level > .015; this.flow = 0;
    if (this.level <= .015 || this.noSpill) return;
    const tilt = Math.acos(THREE.MathUtils.clamp(up.y, -1, 1)), lim = tilt > 1.52 ? -1 : k.h - k.r * Math.tan(tilt), over = this.fill - lim;
    if (over > 0) { this.flow = Math.min(this.level, Math.min(1, .28 + over * 9) * dt * (k.short ? 1.5 : .55)); this.level -= this.flow; if (this.level < .02) this.level = 0; }
  }
}

// a corked glass vial of something; behaves like a very small drink
export class Vial extends Drink {
  constructor(kindName, game) {
    super('tequila', game); const k = this.kind = KINDS[kindName]; this.kn = kindName; this.clear(); this.liq.material.dispose();
    mats.vial ||= W.glassMat(0xffffff, .06); geo.vial ||= W.lathe([[0, 0], [.014, 0], [.016, .003], [.016, .048], [.0115, .054], [.0115, .060], [.013, .061], [.010, .061], [.0095, .053], [.0142, .047], [.0142, .004], [0, .003]], 24); geo.cork ||= W.lathe([[0, .052], [.0095, .052], [.0112, .066], [0, .066]], 16); geo[kindName] ||= k.geo();
    mats.cork ||= Object.assign(new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: .9 }), { onBeforeCompile: W.woozy });
    const m = new THREE.MeshStandardMaterial({ color: k.col, emissive: k.col, emissiveIntensity: .12, roughness: .35 }); m.onBeforeCompile = W.woozy; const n = 11, M = new THREE.Matrix4(); this.liq = new THREE.InstancedMesh(geo[kindName], m, n);
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = i % 4 === 3 ? 0 : .0072; this.liq.setMatrixAt(i, M.compose(new V3(Math.cos(a) * r, .008 + (i / 3 | 0) * .0098, Math.sin(a) * r), new Q4().random(), new V3(1, 1, 1))); }
    this.cork = new THREE.Mesh(geo.cork, mats.cork); const g = new THREE.Mesh(geo.vial, mats.vial); g.renderOrder = 3; this.liq.castShadow = true; this.add(this.liq, this.cork, g);
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(14,9,7,.8)'; x.beginPath(); x.roundRect(4, 4, 248, 88, 14); x.fill(); x.textAlign = 'center'; x.fillStyle = '#fbf3e6'; x.font = '700 40px "Alegreya Sans", system-ui, sans-serif'; x.fillText(k.name, 128, 44); x.fillStyle = '#e9b872'; x.font = '600 32px "Alegreya Sans", system-ui, sans-serif'; x.fillText('$' + PRICE, 128, 80);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false })); this.tag.scale.set(.16, .06, 1); this.tag.position.y = .125; this.tag.visible = false; this.add(this.tag); this.sale = false;
  }
  tick(dt) { this.age += dt; const p = this.world(); this.flow = 0; this.liq.visible = this.cork.visible = this.level > .02; this.tag.visible = this.sale && !this.held && p.distanceTo(this.game.head) < 1.9; }
}

// glass shards and droplets
export class Bits {
  constructor(scene, n = 260) {
    this.n = n; this.i = 0; this.M = new THREE.Matrix4(); this.S = new V3();
    this.m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.011, 0), new THREE.MeshStandardMaterial({ roughness: .08, metalness: .1, transparent: true, opacity: .8 }), n);
    this.m.frustumCulled = false; this.m.material.onBeforeCompile = W.woozy;
    this.p = Array.from({ length: n }, () => ({ x: new V3(0, -9, 0), v: new V3(), s: 0, life: 0, wet: false, q: new Q4(), r: new V3(0, 1, 0) }));
    const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) this.m.setColorAt(i, c); scene.add(this.m);
  }
  add(x, vel, spread, count, color, wet) {
    const c = new THREE.Color(color);
    for (let k = 0; k < count; k++) {
      const i = this.i = (this.i + 1) % this.n, p = this.p[i];
      p.x.copy(x).add(v.randomDirection().multiplyScalar(.02)); p.v.copy(vel).add(v.randomDirection().multiplyScalar(spread * (.3 + Math.random())));
      p.life = wet ? .9 : 14; p.wet = wet; p.s = wet ? .25 + Math.random() * .35 : .4 + Math.random() * 1.7; p.q.random(); p.r.randomDirection(); this.m.setColorAt(i, c);
    }
    this.m.instanceColor.needsUpdate = true;
  }
  tick(dt) {
    const b = W.colliders.find((c) => c.name === 'bar');
    this.p.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt; if (p.life <= 0) p.s = 0;
        else if (p.x.y > .008 || p.v.y > 0) {
          p.v.y -= 9.8 * dt; p.x.addScaledVector(p.v, dt); p.q.premultiply(q.setFromAxisAngle(p.r, 14 * dt));
          const top = p.x.x > b.a.x && p.x.x < b.b.x && p.x.z > b.a.z && p.x.z < b.b.z && p.x.y > .9 ? 1.088 : .006;
          if (p.x.y < top) { p.x.y = top; if (p.wet) { p.life = 0; p.s = 0; } else if (p.v.y < -.6) { p.v.y *= -.3; p.v.x *= .6; p.v.z *= .6; } else p.v.set(0, 0, 0); }
        }
      }
      this.S.setScalar(p.s); if (p.wet) this.S.y *= 1.8; this.m.setMatrixAt(i, this.M.compose(p.x, p.q, this.S));
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// free flight, bounce, settle, break
export function stepProp(d, dt, game) {
  if (d.kind.weapon) { d.step(dt); return; }
  if (d.held || d.asleep) return;
  const n = 2, h = dt / n, r = .035, c0 = new V3(), up = new V3();
  for (let s = 0; s < n; s++) {
    d.vel.y -= 9.8 * h; d.position.addScaledVector(d.vel, h);
    const sp = d.spin.length(); if (sp > .01) d.quaternion.premultiply(q.setFromAxisAngle(v.copy(d.spin).divideScalar(sp), sp * h));
    up.copy(UP).applyQuaternion(d.quaternion); c0.copy(up).multiplyScalar(d.kind.h / 2).add(d.position);
    const half = Math.abs(up.y) * d.kind.h / 2 + r * Math.sqrt(Math.max(0, 1 - up.y * up.y)); // vertical half extent
    let nrm = null, sup = 0;
    if (c0.y - half < 0) nrm = UP;
    const in_ = W.keepIn(v.copy(c0), .07), ex = in_.x - c0.x, ez = in_.z - c0.z; if (ex) { nrm = new V3(Math.sign(ex), 0, 0); d.position.x += ex; } if (ez) { nrm = new V3(0, 0, Math.sign(ez)); d.position.z += ez; }
    if (!nrm) for (const c of W.near(c0)) {
      if (!(c0.x > c.a.x - r && c0.x < c.b.x + r && c0.z > c.a.z - r && c0.z < c.b.z + r && c0.y - half < c.b.y && c0.y + half > c.a.y)) continue;
      const pen = c.b.y - (c0.y - half);
      if (pen < .09 + Math.max(0, -d.vel.y) * h * 2) { nrm = UP; sup = c.b.y; }
      else { const e = [[c0.x - c.a.x, -1, 0], [c.b.x - c0.x, 1, 0], [c0.z - c.a.z, 0, -1], [c.b.z - c0.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; nrm = new V3(e[1], 0, e[2]); d.position.addScaledVector(nrm, e[0] + r); }
      break;
    }
    const spd = d.vel.length();
    if (spd > 2) for (const p of game.all()) {
      if (d.thrower === p || p.exploded) continue;
      const H = p.state === 'ko' ? p.rag.I.head.x : p.headPos(new V3()), C = p.chest(new V3()), zh = H.distanceTo(c0) < .17;
      if (zh || C.distanceTo(c0) < .24) { const dir = d.vel.clone().normalize(); p.hit(dir, Math.min(46, spd * (d.kind.bottle ? 5.5 : 4.2) * (zh ? 1.3 : .8)), zh ? 'head' : 'body', c0.clone(), !d.kind.goods); A.play(A.PUNCH, c0, .8); game.breakProp(d, dir); return; }
    }
    if (!nrm) continue;
    const vn = d.vel.dot(nrm); if (vn > 0) continue; if (-vn > 3.1) { game.breakProp(d); return; }
    if (nrm === UP) d.position.y += sup - (c0.y - half) + .0005;
    d.vel.addScaledVector(nrm, -vn * 1.25); d.vel.multiplyScalar(nrm === UP ? .72 : .9); d.spin.multiplyScalar(.6);
    if (-vn > .5) A.play(d.kind.bottle || -vn > 1.4 ? A.CLINK : 'set', c0, Math.min(.7, -vn * .25));
    if (nrm === UP && d.vel.length() < .35) { // settle upright or on its side
      const yes = up.y > .72, to = yes ? UP : new V3(up.x, 0, up.z).normalize();
      d.quaternion.premultiply(new Q4().setFromUnitVectors(up, to)); d.position.y = sup + (yes ? .001 : r); d.vel.set(0, 0, 0); d.spin.set(0, 0, 0); d.asleep = true; return;
    }
  }
}
