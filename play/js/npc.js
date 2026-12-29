// People: clip playback, arm layering, IK punches, hit reactions, ragdoll, brains.
import { shrink } from './slim.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as W from './world.js';
import * as A from './audio.js';
import { woundShader, MAXW } from './gore.js';
import { limbs } from './gibs.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UP = new V3(0, 1, 0);
const v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4();
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const san = (s) => s.replace(/ /g, '_');

let AN = null;
export async function loadAnims() {
  const [j, b] = await Promise.all([fetch('data/anims.json').then((r) => r.json()), fetch('data/anims.bin').then((r) => r.arrayBuffer())]);
  const w = j.bones.length * 4 + 3; AN = { bones: j.bones.map(san), fps: j.fps, w, clips: {} };
  for (const k in j.clips) { const c = j.clips[k]; AN.clips[k] = { n: c.n, v: c.v, d: new Int16Array(b, c.o, c.n * w), dur: (c.n - 1) / j.fps }; }
  AN.ix = Object.fromEntries(AN.bones.map((n, i) => [n, i]));
}
const RARM = /_R_(Clavicle|UpperArm|Forearm|Hand|Finger)/;

export const CAST = [
  { id: 'ray', file: 'Business_Male_06', sex: 'm', name: 'Ray', home: { x: -1.9, z: -3.42, yaw: 0 }, bar: true },
  { id: 'dale', file: 'Male_Adult_05', sex: 'm', name: 'Dale', home: { x: -2.2, z: -1.5, yaw: .5 }, hp: 130, pow: 1.15 },
  { id: 'vince', file: 'Male_Adult_11', sex: 'm', name: 'Vince', home: { x: -.95, z: 1.75, yaw: 2.2 }, hp: 110, pow: 1.25 },
  { id: 'marcus', file: 'Male_Adult_12', sex: 'm', name: 'Marcus', home: { x: 1.45, z: 2.72, yaw: -2.4 }, hp: 100, pow: 1 },
  { id: 'walt', file: 'Male_Adult_03', sex: 'm', name: 'Walt', seat: [W.T1, 2.3], hp: 70, pow: .8 },
  { id: 'renee', file: 'Female_Adult_07', sex: 'f', name: 'Renee', home: { x: .45, z: 2.75, yaw: 2.3 }, hp: 95, pow: 1.05 },
  { id: 'jess', file: 'Female_Adult_17', sex: 'f', name: 'Jess', home: { x: 2.05, z: -1.35, yaw: -1.0 }, hp: 85, pow: .9 },
  { id: 'nico', file: 'Male_Adult_10', sex: 'm', name: 'Nico', home: { x: -1.55, z: 7.5, yaw: 2.67 }, hp: 90, pow: 1.1, dealer: true },
  { id: 'roxy', file: 'Female_Adult_11', sex: 'f', name: 'Roxy', home: { x: 2.45, z: 5.3, yaw: -1.1 }, hp: 90, pow: 1.1, hire: true },
  { id: 'gary', file: 'Business_Male_07', sex: 'm', name: 'Gary', seat: [W.T2, .9], hp: 80, pow: .8 },
];

function bubble() { // subtitle card above the head
  const c = document.createElement('canvas'); c.width = 768; c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.scale.set(1.12, .28, 1); s.renderOrder = 50; s.visible = false;
  s.say = (name, txt) => {
    const x = c.getContext('2d'); x.clearRect(0, 0, 768, 192); x.font = '600 38px "Alegreya Sans", system-ui, sans-serif'; const L = ['']; for (const w of txt.split(' ')) { const l = L.at(-1), n = l ? l + ' ' + w : w; if (x.measureText(n).width > 700) L.push(w); else L[L.length - 1] = n; }
    const h = 50 + L.length * 44, y0 = 192 - h, w = Math.min(760, Math.max(...L.map((l) => x.measureText(l).width), 120) + 48), x0 = 384 - w / 2;
    x.fillStyle = 'rgba(14,9,7,.78)'; x.beginPath(); x.roundRect(x0, y0, w, h, 16); x.fill(); x.textAlign = 'center'; x.fillStyle = '#e9b872'; x.font = '700 26px "Alegreya Sans", system-ui, sans-serif'; x.fillText(name, 384, y0 + 32);
    x.fillStyle = '#fbf3e6'; x.font = '600 38px "Alegreya Sans", system-ui, sans-serif'; L.forEach((l, i) => x.fillText(l, 384, y0 + 70 + i * 44)); t.needsUpdate = true; s.visible = true;
  }; return s;
}

export class NPC {
  constructor(cfg, gltf, game) {
    this.cfg = cfg; this.game = game; this.id = cfg.id; this.root = new THREE.Group(); this.root.add(gltf.scene); game.scene.add(this.root);
    this.b = {}; this.meshes = []; this.gore = { gW: { value: Array.from({ length: MAXW }, () => new THREE.Vector4(0, 0, 0, 0)) }, gK: { value: 0 }, i: -1, age: 0 }; this.cut = {}; this.stumps = []; this.dead = this.exploded = false; this.foe = null; this.hired = 0;
    gltf.scene.traverse((o) => {
      if (o.isBone) this.b[o.name.replace(/^Bip01_/, '')] = o;
      if (o.isSkinnedMesh) {
        this.meshes.push(o); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; const m = o.material;
        if (m.name.startsWith('opacity')) { m.transparent = false; m.alphaTest = .35; m.alphaToCoverage = true; m.side = THREE.DoubleSide; m.depthWrite = true; m.roughness = .6; }
        else { m.transparent = false; m.alphaTest = 0; } m.metalness = 0; m.envMapIntensity = 1.15;
        for (const k of ['map', 'normalMap']) if (m[k]) m[k].anisotropy = 4;
        m.onBeforeCompile = m.name.startsWith('opacity') ? W.woozy : woundShader(this.gore); 
      }
    });
    const h = cfg.seat ? W.seat(...cfg.seat) : cfg.home; this.home = h; this.pos = new V3(h.x, 0, h.z); this.yaw = h.yaw; this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;
    this.order = AN.bones.map((n) => this.b[n.replace(/^Bip01_/, '')]); this.armIx = AN.bones.map((n) => RARM.test(n));
    this.hp = this.maxHp = cfg.hp || 100; this.drunk = .15 + Math.random() * .25; this.pelvis = this.b.Pelvis;
    this.root.updateMatrixWorld(true); this.restFoot = this.b.L_Foot.getWorldPosition(v1).y;
    this.cur = null; this.prev = null; this.fade = 1; this.arm = null; this.armW = 0; this.yOff = 0;
    this.rq = this.order.map((o) => o.quaternion.clone()); this.rp = this.pelvis.position.clone(); this.pose = this.rq.map((q) => q.clone()); this.pp = this.rp.clone();
    this.setupFists(); this.jerk = { h: new V3(), hv: new V3(), s: new V3(), sv: new V3() };
    this.look = 0; this.lookYaw = 0; this.lookPitch = 0; this.blink = Math.random() * 4; { const hq = this.b.Head.getWorldQuaternion(new Q4()).invert(), cq = this.b.Spine2.getWorldQuaternion(new Q4()).invert(), f = new V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); this.hf = f.clone().applyQuaternion(hq); this.cf = f.applyQuaternion(cq); }
    this.mood = { angry: 0, smile: .1, frown: 0, jaw: 0, aa: 0, oh: 0, ss: 0, blink: 0 };
    this.state = 'home'; this.t = 0; this.next = 2 + Math.random() * 8; this.guard = 0; this.punch = null; this.cool = 1; this.anger = 0; this.koCount = 0;
    this.bub = bubble(); game.scene.add(this.bub); this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: game.blobTex, transparent: true, depthWrite: false, opacity: .55 })); this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = .006; game.scene.add(this.blob);
    this.play(this.idle(), 0); this.time = Math.random() * 5; this.sample(0); this.applyPose();
    this.root.updateMatrixWorld(true); const f = Math.min(this.b.L_Foot.getWorldPosition(v1).y, this.b.R_Foot.getWorldPosition(v2).y); if (!cfg.seat) this.yOff = this.restFoot - f;
    this.net = null; this.who = this.mad = this.boss = null; this.punches = 0; if (!cfg.bar && !cfg.dealer && !cfg.player && !cfg.dry) this.makeGlass(); if (cfg.dry) this.drunk = .1; if (cfg.hire) { this.glass.visible = false; this.play(this.idle(), 0); }
  }
  clip(n) { const s = this.cfg.sex; return AN.clips[`${s}_${n}`] ? `${s}_${n}` : `m_${n}`; }
  idle() {
    if (this.cfg.bar) return this.clip('idle_neutral_02'); if (this.cfg.seat && this.atHome()) return 'm_sit_chair_idle_neutral_01';
    if (this.glass && this.glass.visible) return this.clip('drink_idle'); if (this.drunk > .75) return 'm_idle_drunk_01'; return this.clip('idle_neutral_01');
  }
  atHome() { return Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) < .3; }
  get seated() { return !!this.cfg.seat && this.state !== 'fight' && this.state !== 'ko' && this.cur === 'm_sit_chair_idle_neutral_01'; }
  play(n, f = .35, speed = 1) { if (this.cur === n) { this.speed = speed; return; } this.prev = this.pose.map((q) => q.clone()); this.prevP = this.pp.clone(); this.cur = n; this.time = 0; this.fade = f ? 0 : 1; this.fadeT = f || 1; this.speed = speed; }
  // glass sits where the fingers are in the holding pose, upright in the world
  makeGlass() {
    const c = AN.clips[this.clip('drink_idle')], save = this.pose.map((q) => q.clone()), sp = this.pp.clone(); this.readClip(c, 1.0, this.pose, this.pp); this.applyPose(); this.root.updateMatrixWorld(true);
    const hand = this.b.R_Hand, g = this.game.makeDrink(this.cfg.id === 'walt' ? 'rye' : this.cfg.id === 'gary' || this.cfg.id === 'vince' ? 'stout' : 'lager', true);
    const p = this.b.R_Finger21.getWorldPosition(new V3()).lerp(this.b.R_Finger02.getWorldPosition(v1), .5); hand.updateMatrixWorld(true); const s = this.b.R_Finger1.getWorldPosition(v2).sub(this.b.R_Finger4.getWorldPosition(v3)).normalize();
    q1.setFromUnitVectors(UP, s.lerp(UP, .6).normalize()); g.quaternion.copy(hand.getWorldQuaternion(q2).invert().multiply(q1)); hand.worldToLocal(p); g.position.copy(p);
    const off = new V3(0, g.kind.short ? -.05 : -.08, 0).applyQuaternion(g.quaternion); g.position.add(off); hand.add(g); this.glass = g; g.held = this;
    this.pose.forEach((q, i) => q.copy(save[i])); this.pp.copy(sp); this.play(this.idle(), 0); this.armW = this.cfg.seat ? 1 : 0; this.arm = this.clip('drink_idle'); this.armT = 0;
  }
  readClip(c, t, out, pp, mask) {
    const f = clamp(t * AN.fps, 0, c.n - 1), i = Math.min(c.n - 2, f | 0), k = f - i, a = i * AN.w, b = a + AN.w, d = c.d;
    for (let j = 0; j < out.length; j++) { if (mask && !mask[j]) continue; const o = j * 4; q1.set(d[a + o], d[a + o + 1], d[a + o + 2], d[a + o + 3]).normalize(); q2.set(d[b + o], d[b + o + 1], d[b + o + 2], d[b + o + 3]).normalize(); if (mask) out[j].slerp(q1.slerp(q2, k), this.armW); else out[j].copy(q1.slerp(q2, k)); }
    if (pp) { const o = AN.w - 3; pp.set(lerp(d[a + o], d[b + o], k), lerp(d[a + o + 1], d[b + o + 1], k), lerp(d[a + o + 2], d[b + o + 2], k)).multiplyScalar(1 / 8000); }
  }
  sample(dt) {
    const c = AN.clips[this.cur]; this.time += dt * this.speed; let t = this.time; if (t < 0) t = this.time = c.dur - .55;
    if (this.once) { if (t > c.dur) { t = c.dur; const cb = this.once; this.once = null; cb(); } } else { const xf = c.v ? 0 : .5, L = c.dur - xf; if (t > L) { this.time = t = t % L; if (!c.v) { this.prev = this.pose.map((q) => q.clone()); this.prevP = this.pp.clone(); this.fade = 0; this.fadeT = .5; } } }
    this.readClip(AN.clips[this.cur], t, this.pose, this.pp);
    if (this.arm && this.armW > .01) { const ac = AN.clips[this.arm]; this.armT += dt; if (this.armOnce && this.armT > ac.dur) { const cb = this.armOnce; this.armOnce = null; cb(); } this.readClip(AN.clips[this.arm], this.armT % AN.clips[this.arm].dur, this.pose, null, this.armIx); }
    if (this.fade < 1 && this.prev) { this.fade = Math.min(1, this.fade + dt / this.fadeT); const k = this.fade * this.fade * (3 - 2 * this.fade); this.pose.forEach((q, i) => { q1.copy(q); q.copy(this.prev[i]).slerp(q1, k); }); this.pp.lerpVectors(this.prevP, v1.copy(this.pp), k); }
  }
  applyPose() { this.order.forEach((o, i) => o.quaternion.copy(this.pose[i])); this.pelvis.position.copy(this.pp); this.pelvis.position.y += this.cur && this.cur.includes('sit_') ? -.015 : this.yOff; }

  // ---- fists: curl axes measured from the rest pose
  setupFists() {
    this.curl = { L: [], R: [] };
    for (const s of ['L', 'R']) {
      const g = (n) => this.b[`${s}_${n}`].getWorldPosition(new V3()), f = g('Finger2').sub(g('Hand')).normalize(), u = g('Finger1').sub(g('Finger4')).normalize(), pn = new V3().crossVectors(f, u).multiplyScalar(s === 'R' ? -1 : 1).normalize(), ax = new V3().crossVectors(f, pn).normalize();
      for (const n of ['Finger1', 'Finger11', 'Finger12', 'Finger2', 'Finger21', 'Finger22', 'Finger3', 'Finger31', 'Finger32', 'Finger4', 'Finger41', 'Finger42', 'Finger0', 'Finger01', 'Finger02']) {
        const o = this.b[`${s}_${n}`], w = o.getWorldQuaternion(new Q4()), th = n.startsWith('Finger0'), a = th ? new V3().crossVectors(u, pn).addScaledVector(ax, .35).normalize() : ax;
        this.curl[s].push([o, o.quaternion.clone(), a.clone().applyQuaternion(w.invert()), th ? (n === 'Finger02' ? .6 : .8) : n.length === 7 ? 1.25 : 1.5]);
      }
      const h = this.b[`${s}_Hand`]; this['ax' + s] = { f: f.clone().applyQuaternion(h.getWorldQuaternion(q1).invert()), u: u.clone().applyQuaternion(q1) };
    }
  }
  fist(s, k) { for (const [o, r, a, m] of this.curl[s]) { q1.copy(r).multiply(q2.setFromAxisAngle(a, m)); o.quaternion.slerp(q1, k); } }
  ik(s, target, pole, w) { // two-bone arm IK in world space
    const U = this.b[`${s}_UpperArm`], F = this.b[`${s}_Forearm`], H = this.b[`${s}_Hand`], a = U.getWorldPosition(new V3()), b = F.getWorldPosition(new V3()), c = H.getWorldPosition(new V3()), l1 = a.distanceTo(b), l2 = b.distanceTo(c);
    const t = new V3().lerpVectors(c, target, w), d = t.clone().sub(a), D = clamp(d.length(), .12, l1 + l2 - .004); d.normalize(); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const e = a.clone().addScaledVector(d, x).addScaledVector(n, h), hw = a.clone().addScaledVector(d, D); this.aim(U, a, b, e); F.getWorldPosition(b); H.getWorldPosition(c); this.aim(F, b, c, hw);
  }
  aim(o, from, cur, to) { q1.setFromUnitVectors(v1.copy(cur).sub(from).normalize(), v2.copy(to).sub(from).normalize()); this.rotW(o, q1); }
  rotW(o, dq) { o.parent.getWorldQuaternion(q2); o.getWorldQuaternion(q3).premultiply(dq); o.quaternion.copy(q2.invert().multiply(q3)); o.updateMatrixWorld(true); }
  handDir(s, f, u) { // point knuckles along f, thumb side along u
    const H = this.b[`${s}_Hand`], X = this['ax' + s], m = (ff, uu) => { const z = ff.clone().normalize(), x = new V3().crossVectors(uu, z).normalize(); return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new V3().crossVectors(z, x), z)); };
    const loc = m(X.f, X.u); q3.copy(m(f, u)).multiply(loc.invert()); H.parent.getWorldQuaternion(q2); H.quaternion.copy(q2.invert().multiply(q3)); H.updateMatrixWorld(true);
  }

  // ---- speech
  speak(k) { if (this.voice) this.voice.stop(); this.voice = A.speak(k, this.headPos(new V3()), clamp(this.drunk * 1.2 - .3)); if (this.voice) { this.bub.say(this.cfg.name, this.voice.text); this.sayEnd = performance.now() + this.voice.dur * 1000 + 700; } }
  ask(a, c, p) { this.game.net.ev({ k: 'act', i: this.game.people.indexOf(this), a, c, p }); return false; } // the host decides what people do
  say(cat, prio = 0) {
    if (this.game.week) cat = this.game.week.tone(this, cat);
    if (this.game.net.guest) return this.net ? this.ask('say', cat, prio) : false;
    if (this.dead || (this.state === 'ko' && cat !== 'hurt')) return false; if (this.voice && !this.voice.done() && prio <= (this.prio || 0)) return false; if (this.voice) this.voice.stop();
    const k = A.pickLine(this.cfg.voice || this.id, cat); if (!k) return false; this.prio = prio; this.speak(k); this.game.net.ev({ k: 'line', i: this.game.people.indexOf(this), c: k }); return true;
  }
  headPos(o) { return this.b.Head.getWorldPosition(o).add(v4.set(0, .07, 0)); }
  chest(o) { return this.b.Spine2.getWorldPosition(o); }

  // ---- damage
  jolt(dir, power, zone) { const J = this.jerk, k = clamp(power / 20, .4, 2.2); (zone === 'head' ? J.hv : J.sv).addScaledVector(dir, k * (zone === 'head' ? 9 : 5)); J.sv.addScaledVector(dir, k * 2); if (this.state !== 'ko') this.flinch = .32; }
  hit(dir, power, zone, at, glass, wp, far) { // wp: { kind, part, dist } when a weapon did it
    if (this.exploded) return; if (this.dead && zone === 'head' && this.cut.head) zone = 'body';
    const N = this.game.net; this.game.gore.hit(this, dir, power, zone, at, glass); if (N.on && !far) { const m = { i: this.game.people.indexOf(this), d: dir.toArray(), w: power, z: zone, a: at.toArray(), g: !!glass }; if (N.guest) { this.jolt(dir, power, zone); N.ev({ k: 'hit', ...m, wp }); return; } N.ev({ k: 'gh', ...m }); }
    this.mad = this.game.hitBy || this.game.me; { const live = this.state !== 'ko' && !this.cfg.bar; if (live) this.game.harmed(this, this.mad, power, wp, this.hp <= power); }
    if (this.state === 'ko') { if (this.rag) for (const p of this.rag.p) p.o.addScaledVector(dir, -Math.min(power, 40) * (wp ? .0009 : .0006)); if (wp && ((this.meat = (this.meat || 30) - power) <= 0 || !this.dead)) { this.game.gibs.kill(this, dir, wp, at); this.meat = 45; } return; }
    const J = this.jerk, k = clamp(power / 20, .4, 2.2); (zone === 'head' ? J.hv : J.sv).addScaledVector(dir, k * (zone === 'head' ? 9 : 5)); J.sv.addScaledVector(dir, k * 2);
    this.hp -= power; this.flinch = .32; this.pos.addScaledVector(v1.set(dir.x, 0, dir.z), .05 * k); if (this.punch && this.punch.t < .16) this.punch = null; this.cool = Math.max(this.cool, .4);
    if (this.voice && this.prio < 3) this.voice.stop();
    this.foe = null; this.hired = 0;
    if (this.cfg.bar && !(wp && this.hp <= 0)) { this.say('fight', 2); if (this.hp < 10) this.hp = 60; return; }
    if (this.hp <= 0) { this.say('hurt', 5); this.knockout(dir, Math.min(power, 60)); if (wp) this.game.gibs.kill(this, dir, wp, at); return; }
    if (this.state !== 'fight') { this.dropGlass(dir); this.state = 'fight'; this.path = null; this.cool = 1.1; this.anger = 1; this.say('mad', 3); this.game.onFight(this); } else if (Math.random() < .45) this.say(Math.random() < .6 ? 'hurt' : 'taunt', 2);
  }
  dropGlass(dir) { const g = this.glass; if (!g || !g.visible) return; g.visible = false; this.game.spawnFrom(g, new V3(dir ? dir.x : 0, .8, dir ? dir.z : 0).multiplyScalar(1.1)); }
  provoke() { if (this.state !== 'home' || this.cfg.bar) return; this.dropGlass(); this.state = 'fight'; this.cool = 1.6; this.say('mad', 3); this.game.onFight(this); }

  // ---- ragdoll (verlet points, bones follow)
  knockout(dir, power) {
    this.state = 'ko'; this.t = 0; this.koCount++; this.koDir = [dir.x, dir.y, dir.z, power].map((x) => +x.toFixed(2)); this.game.gore.fall(this); this.punch = null; this.root.updateMatrixWorld(true); const g = (n) => this.b[n].getWorldPosition(new V3());
    const N = { head: g('Head').add(new V3(0, .12, 0)), neck: g('Neck'), pel: g('Pelvis'), sl: g('L_UpperArm'), sr: g('R_UpperArm'), el: g('L_Forearm'), er: g('R_Forearm'), hl: g('L_Hand'), hr: g('R_Hand'), tl: g('L_Thigh'), tr: g('R_Thigh'), kl: g('L_Calf'), kr: g('R_Calf'), fl: g('L_Foot'), fr: g('R_Foot') };
    const K = Object.keys(N), rad = { head: .11, neck: .09, pel: .13, sl: .09, sr: .09, tl: .11, tr: .11 }, p = K.map((k) => ({ k, x: N[k], o: N[k].clone(), r: rad[k] || .055 })), I = Object.fromEntries(p.map((q) => [q.k, q]));
    const hi = power / 26; for (const q of p) { const h = q.x.y / 1.7; q.o.addScaledVector(dir, -.020 * hi * h * h * (q.k === 'head' ? 1.8 : 1)); q.o.y -= .004 * hi * h; }
    const c = []; const L = (a, b, k = 1, mn = 0) => c.push([I[a], I[b], I[a].x.distanceTo(I[b].x) * (mn || 1), k, mn]);
    [['head', 'neck'], ['neck', 'sl'], ['neck', 'sr'], ['sl', 'sr'], ['neck', 'pel'], ['sl', 'pel'], ['sr', 'pel'], ['pel', 'tl'], ['pel', 'tr'], ['tl', 'tr'], ['sl', 'tl'], ['sr', 'tr'], ['sl', 'tr'], ['sr', 'tl'], ['sl', 'el'], ['el', 'hl'], ['sr', 'er'], ['er', 'hr'], ['tl', 'kl'], ['kl', 'fl'], ['tr', 'kr'], ['kr', 'fr']].forEach((e) => L(...e));
    L('head', 'sl', .5, .92); L('head', 'sr', .5, .92); L('head', 'pel', .4, .9); L('tl', 'fl', .5, .62); L('tr', 'fr', .5, .62); L('kl', 'kr', .5, .8); L('kl', 'neck', .4, .62); L('kr', 'neck', .4, .62);
    const snap = {}; for (const n in this.b) snap[n] = this.b[n].getWorldQuaternion(new Q4());
    this.rag = { p, I, c, snap, x0: Object.fromEntries(K.map((k) => [k, N[k].clone()])), y0: this.pelvis.getWorldPosition(new V3()), hitFloor: 0, still: 0 }; this.game.onKO(this);
  }
  ragStep(dt) {
    const R = this.rag, n = 3, h = Math.min(dt, .033) / n;
    for (let s = 0; s < n; s++) {
      for (const q of R.p) { v1.copy(q.x).sub(q.o).multiplyScalar(q.floor ? .93 : .998); q.o.copy(q.x); q.x.add(v1); q.x.y -= 9.8 * h * h; }
      for (let it = 0; it < 7; it++) {
        for (const [a, b, l, k, mn] of R.c) { v1.copy(b.x).sub(a.x); const d = v1.length() || 1e-4; if (mn && d >= l) continue; const wa = a.off === b.off ? .5 : a.off ? 1 : 0; v1.multiplyScalar((d - l) / d * k); a.x.addScaledVector(v1, wa); b.x.addScaledVector(v1, wa - 1); }
        for (const q of R.p) {
          if (q.off) continue; q.floor = false; if (q.x.y < q.r) { q.x.y = q.r; q.floor = true; }
          W.keepIn(q.x, q.r + .1);
          for (const c of W.near(q.x)) if (q.x.x > c.a.x - q.r && q.x.x < c.b.x + q.r && q.x.z > c.a.z - q.r && q.x.z < c.b.z + q.r && q.x.y < c.b.y + q.r && q.x.y > c.a.y - q.r) {
            const e = [[q.x.x - c.a.x + q.r, 'x', -1], [c.b.x + q.r - q.x.x, 'x', 1], [q.x.z - c.a.z + q.r, 'z', -1], [c.b.z + q.r - q.x.z, 'z', 1], [c.b.y + q.r - q.x.y, 'y', 1]].sort((a, b) => a[0] - b[0])[0]; q.x[e[1]] += e[2] * e[0]; q.floor = e[1] === 'y';
          }
        }
      }
    }
    if (!R.hitFloor && R.I.head.x.y < .5) { R.hitFloor = 1; A.play('thud', R.I.pel.x, 1); this.game.shake(.25 / (1 + R.I.pel.x.distanceTo(this.game.head))); }
    const fr = (a, b, c, o) => { const y = v1.copy(a).sub(b).normalize().clone(), x = v2.copy(c).normalize().clone(), z = new V3().crossVectors(x, y).normalize(); x.crossVectors(y, z); return o.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const X = (k) => R.I[k].x, O = (k) => R.x0[k], delta = (up, dn, l, r) => fr(X(up), X(dn), v3.copy(X(r)).sub(X(l)), new Q4()).multiply(fr(O(up), O(dn), v3.copy(O(r)).sub(O(l)), new Q4()).invert());
    const dP = delta('neck', 'pel', 'tl', 'tr'), dC = delta('neck', 'pel', 'sl', 'sr'), dM = dP.clone().slerp(dC, .5);
    const set = (n, d) => { const o = this.b[n]; o.parent.getWorldQuaternion(q2); o.quaternion.copy(q2.invert().multiply(q3.copy(d).multiply(R.snap[n]))); o.updateMatrixWorld(true); };
    this.root.position.set(0, 0, 0); this.root.rotation.y = 0; this.root.updateMatrixWorld(true); this.pelvis.position.copy(R.y0).sub(O('pel')).applyQuaternion(dP).add(X('pel')); set('Pelvis', dP); set('Spine', dP); set('Spine1', dM); set('Spine2', dC);
    const limb = (n, a, b, par) => { const d0 = v1.copy(O(b)).sub(O(a)).normalize().applyQuaternion(par).clone(), d1 = v2.copy(X(b)).sub(X(a)).normalize(); const d = new Q4().setFromUnitVectors(d0, d1).multiply(par); set(n, d); return d; };
    set('Neck', dC); limb('Head', 'neck', 'head', dC); for (const s of ['l', 'r']) { const S = s.toUpperCase(); const u = limb(`${S}_UpperArm`, 's' + s, 'e' + s, dC); limb(`${S}_Forearm`, 'e' + s, 'h' + s, u); const t = limb(`${S}_Thigh`, 't' + s, 'k' + s, dP); limb(`${S}_Calf`, 'k' + s, 'f' + s, t); }
  }
  revive() { // whoever was left in pieces is back on shift a minute later, as if nothing happened
    const H = this.game.head, s = this.cfg.dry ? [this.home.x, this.home.z] : [[-4.4, 6.4], [4.9, .7], [-5.2, 3.8]].sort((a, b) => Math.hypot(b[0] - H.x, b[1] - H.z) - Math.hypot(a[0] - H.x, a[1] - H.z))[0]; this.game.gibs.restore(this); this.rag = null; this.koCount = 0; this.hp = this.maxHp; this.gore.gK.value = 0; for (const w of this.gore.gW.value) w.w = 0;
    this.pos.set(s[0], 0, s[1]); W.pushOut(this.pos, .28); this.state = 'return'; this.path = null; this.t = 0; for (const k in this.jerk) this.jerk[k].set(0, 0, 0); this.once = null; this.cur = null; this.play(this.idle(), 0); this.prev = null;
  }
  getUp() { // fold the ragdoll pose into a kneel, then stand
    const p = this.rag.I.pel.x, hd = this.rag.I.head.x, yaw = Math.atan2(hd.x - p.x, hd.z - p.z); this.pos.set(p.x, 0, p.z); W.pushOut(this.pos, .28); this.yaw = yaw; this.root.position.copy(this.pos); this.root.rotation.y = yaw; const wq = new Q4(), rq = this.root.getWorldQuaternion(new Q4()).invert();
    this.pelvis.updateMatrixWorld(true); this.pelvis.getWorldQuaternion(wq); // still in world space from ragdoll
    this.order.forEach((o, i) => this.pose[i].copy(o.quaternion)); this.root.position.set(0, 0, 0); this.pose[0].copy(rq.multiply(this.pelvis.quaternion)); this.pp.copy(this.pelvis.position).sub(this.pos).applyAxisAngle(UP, -yaw); this.pp.y -= this.yOff; this.root.position.copy(this.pos);
    this.rag = null; this.state = 'getup'; this.t = 0; this.play(this.clip('crouch_idle'), 1.7); this.hp = this.maxHp * .8; this.jerk.h.set(0, 0, 0); this.jerk.s.set(0, 0, 0);
  }

  // ---- brain
  walk(dt, target, speed = 1) {
    if (!this.path || !this.goal || this.goal.distanceTo(target) > .5) { this.goal = target.clone(); this.path = W.findPath(this.pos, target); }
    const p = this.path[0]; if (!p) return true; v1.copy(p).sub(this.pos).setY(0); const d = v1.length(); if (d < .22) { this.path.shift(); return !this.path.length; }
    const want = Math.atan2(v1.x, v1.z); this.turn(want, dt, 5); const n = this.drunk > .7 ? 'm_walk_drunk' : this.koCount && this.state !== 'fight' ? 'm_walk_bruised' : speed > 1.8 ? 'm_run_neutral_01' : this.clip('walk_neutral_01'), c = AN.clips[n]; this.play(n, .25, clamp(speed / c.v, .6, 1.5));
    this.pos.x += Math.sin(this.yaw) * speed * dt; this.pos.z += Math.cos(this.yaw) * speed * dt; W.pushOut(this.pos, .22); return false;
  }
  turn(want, dt, k = 4) { let d = want - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += clamp(d, -k * dt, k * dt); return Math.abs(d); }
  puppet() { this.path = null; this.punch = null; this.foe = null; this.once = null; this.drinking = false; this.net = null; }
  unpuppet() { this.net = null; this.path = null; this.mad = this.boss = null; this.who = this.game.me; this.punch = null; this.drinking = false; if (this.state === 'follow') this.sendHome(); }
  pick() { // which player this person cares about right now
    const G = this.game, ok = (p) => p && !p.out && (p.me || G.net.players.get(p.pid) === p); if (!G.net.on) return G.me; if (this.state === 'fight' && !this.foe && ok(this.mad)) return this.mad; if (this.state === 'follow') return this.boss || G.me;
    let best = G.me, bd = 1e9; for (const p of [G.me, ...G.net.avatars()]) { const d = p.out ? 99 : Math.hypot(p.head.x - this.pos.x, p.head.z - this.pos.z); if (d < bd) { bd = d; best = p; } } return best;
  }
  follow(dt) { // mirror what the host says about this person
    const s = this.net, G = this.game; if (!s) return 0; this.t += dt; const D = s.D, d = s.kd || [0, 0, .2, 10], dir = new V3(d[0], d[1], d[2]);
    if (!D && this.dead) { G.gibs.restore(this); this.rag = null; this.gore.gK.value = 0; for (const w of this.gore.gW.value) w.w = 0; this.pos.set(s.x, 0, s.z); this.cur = null; this.play(s.c, 0); this.prev = null; this.state = s.s; }
    if (s.s === 'ko') {
      if (!this.rag) { this.pos.set(s.x, 0, s.z); this.knockout(dir, d[3]); this.bub.visible = false; } if (D) { this.dead = true; if (D[0] && !this.exploded) G.gibs.explode(this, dir, 4.5); for (const c of D.slice(1)) { const k = c.replace('!', ''); if (!this.cut[k]) G.gibs.sever(this, k, dir, 3, !c.endsWith('!')); } }
      if (!this.exploded) { if (s.r) this.rag.p.forEach((q, i) => { v1.set(s.r[i * 3], s.r[i * 3 + 1], s.r[i * 3 + 2]).sub(q.x).multiplyScalar(1 - Math.exp(-9 * dt)); q.x.add(v1); q.o.add(v1); }); this.ragStep(dt); } return 0;
    }
    if (this.rag) this.getUp(); this.state = s.s; this.hp = s.h; this.drunk = s.d; this.cheerT = s.ch; const k = 1 - Math.exp(-11 * dt), dx = s.x - this.pos.x, dz = s.z - this.pos.z; if (Math.hypot(dx, dz) > 2) this.pos.set(s.x, 0, s.z); else { this.pos.x += dx * k; this.pos.z += dz * k; } const dy = s.y - this.yaw; this.yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * k;
    if (s.c && s.c !== this.cur) { this.once = null; this.play(s.c, .3, s.v); if (/crouch_out/.test(s.c)) this.once = () => {}; } else this.speed = s.v; if (s.a && s.a !== this.arm) { this.arm = s.a; this.armT = 0; } this.armOnce = null; this.armKeep = !!s.k; this.drinking = !!s.dr; if (this.glass) { this.glass.visible = s.g >= 0; if (s.g >= 0) this.glass.level = s.g; }
    if (this.flinch > 0) this.flinch -= dt; if (s.p && s.p[2] !== this.pn) { this.pn = s.p[2]; this.punch = { s: s.p[0], hook: !!s.p[1], t: .05, done: true }; } this.foe = s.e[0] === 'n' ? G.people[+s.e.slice(1)] : null; this.who = (s.e[0] === 'p' && G.net.who(+s.e.slice(1))) || G.me; const h = this.who.head; return this.state === 'fight' || this.state === 'follow' || Math.hypot(h.x - this.pos.x, h.z - this.pos.z) < 3.2 ? 1 : 0;
  }
  cheers() { // the player's glass touched theirs
    if (this.game.net.guest) return this.ask('cheers');
    if (this.state === 'fight' && !this.foe) { this.state = 'return'; this.path = null; this.anger = 0; this.say('peace', 4); this.game.onPeace(this); return; }
    if ((this.state !== 'home' && this.state !== 'follow') || this.cheerT > 0) return; this.cheerT = 7; if (this.game.week && this.who.me) this.game.week.kind(this); this.say(this.drunk > .6 && Math.random() < .4 ? 'drunk' : 'cheers', 2); this.mood.smileT = 5; setTimeout(() => this.drink(), 1300);
  }
  drink() {
    if ((this.state !== 'home' && this.state !== 'follow') || !this.glass || !this.glass.visible || this.drinking) return; this.drinking = true; const n = this.clip('drink_drinking'), g = this.glass, end = () => { this.drinking = false; this.drunk = Math.min(1.1, this.drunk + .09); g.level = Math.max(0, g.level - .34); if (g.level < .1) setTimeout(() => { if (this.glass === g) g.level = 1; }, 9000); this.arm = this.clip('drink_idle'); this.armT = 0; if (!this.seated) this.play(this.idle(), .5); };
    if (this.seated || this.cfg.seat) { this.arm = n; this.armT = 0; this.armOnce = end; setTimeout(() => end !== this.armOnce || (this.armOnce = null, end()), 9000); } else { this.play(n, .4); this.once = null; setTimeout(() => { if (this.drinking) end(); }, 8500); }
    setTimeout(() => A.play(A.GULP, this.headPos(new V3()), .5), 2300);
  }
  hire() { if (this.game.net.guest) return this.ask('hire'); this.boss = this.game.hitBy || this.game.me; this.state = 'follow'; this.hired = 240; this.path = null; this.met = true; this.say('hired', 3); }
  sendHome(line) { this.foe = null; this.hired = 0; this.state = 'return'; this.path = null; if (this.glass) this.glass.visible = false; this.armKeep = false; if (line) this.say(line, 3); }
  talkTo() { if (this.game.net.guest) return this.ask('talkTo'); if (this.game.week && this.game.week.talk(this)) return; if (this.state === 'follow') { this.gesture = 3; this.say('chat', 1); return; } if (this.state !== 'home') return; this.say(this.cfg.bar ? ((this.game.hitBy || this.game.me).drunk > .7 ? 'cutoff' : 'greet') : this.drunk > .6 ? 'drunk' : !this.met ? 'greet' : 'chat', 1); this.met = true; this.gesture = 3; }
  think(dt) {
    const G = this.game; if (G.net.guest) return this.follow(dt); this.who = this.pick(); if (this.foe && this.foe.state !== 'fight') { const won = this.foe.state === 'ko'; this.foe = null; if (this.state === 'fight') { this.state = this.hired > 0 ? 'follow' : 'return'; this.path = null; this.punch = null; if (won) this.say('win', 2); } } const P = this.foe ? this.foe.headPos(new V3()) : this.who.head, dx = P.x - this.pos.x, dz = P.z - this.pos.z, dist = Math.hypot(dx, dz), facing = Math.atan2(dx, dz); this.t += dt; this.cheerT = Math.max(0, (this.cheerT || 0) - dt); this.drunk = Math.max(.1, this.drunk - dt * .0012); this.cool -= dt; let lookW = 0;
    if (this.cfg.brain) { const r = this.cfg.brain(this, dt, dist, facing); if (r !== undefined) return r; }
    if (this.hired > 0) this.hired -= dt;
    if (this.state === 'follow') {
      const enemy = G.people.find((n) => n.state === 'fight' && !n.foe && n !== this); if (this.boss && (this.boss.out || (!this.boss.me && G.net.players.get(this.boss.pid) !== this.boss))) { this.sendHome(); return 0; } if (enemy) { this.dropGlass(); this.drinking = false; this.foe = enemy; this.state = 'fight'; this.cool = .5; this.path = null; this.say('backup', 3); return 1; }
      if (this.hired <= 0) { this.sendHome('bye'); return 0; }
      if (!W.outside(this.pos) && !this.glass.visible && dist < 2.2 && this.pos.z < 3.4) { this.glass.visible = true; this.glass.level = 1; A.play('set', this.headPos(new V3()), .5); } this.armKeep = this.glass.visible;
      if (dist > (this.near ? 1.7 : 1.15) && !this.drinking) { this.near = false; this.walk(dt, v3.set(P.x, 0, P.z).clone(), dist > 3 ? 2.4 : 1.35); } else { this.near = true; this.path = null; this.turn(facing, dt, 3); const talk = this.voice && !this.voice.done(); if (talk && this.gesture > 0 && !this.drinking) { this.gesture = 0; this.play(this.clip('gestic_talk_neutral_01'), .5); } else if (!talk && !this.drinking && this.cur !== this.idle()) this.play(this.idle(), .5); this.next -= dt; if (this.next < 0) { this.next = 9 + Math.random() * 10; if (this.glass.visible && Math.random() < .5) this.drink(); else { this.gesture = 2; this.say('chat', 0); } } }
      return 1;
    }
    if (this.state === 'home') {
      if (this.cfg.bar) this.barkeep(dt, dist, facing);
      else {
        if (!this.seated) { const f = dist < 2 && !this.drinking ? facing : this.home.yaw; this.turn(f, dt, 1.6); }
        const talking = this.voice && !this.voice.done(); if (talking && !this.drinking && !this.seated && dist < 3 && this.gesture > 0) { this.gesture = 0; this.play(this.drunk > .7 && this.cfg.sex === 'm' ? 'm_drunk_gestic_01' : this.clip(this.cfg.sex === 'm' && Math.random() < .5 ? 'gestic_talk_excited_01' : 'gestic_talk_neutral_01'), .5); this.arm = this.clip('drink_idle'); this.armKeep = true; } else if (!talking && !this.drinking && !this.once && this.cur !== this.idle()) { this.armKeep = false; this.play(this.idle(), .6); }
        this.next -= dt; if (this.next < 0) { this.next = 7 + Math.random() * 12; const r = Math.random(); if (dist < 2.3 && r < .5 && !G.fighting) { this.gesture = 2; this.say(this.drunk > .6 ? 'drunk' : this.met ? 'chat' : 'greet', 0); this.met = true; } else if (r < .85) this.drink(); else if ((this.cfg.dealer || this.cfg.hire) && dist > 4) this.met = false; }
        if ((this.cfg.dealer || (this.cfg.hire && dist < 2.8)) && !this.met && dist < 3.6 && !G.fighting) this.talkTo();
        if (G.fighting && dist < 7 && W.outside(P) === W.outside(this.pos) && !this.watched && Math.random() < dt * .25) { this.watched = true; this.say('watch', 1); if (!this.seated && !this.drinking) { this.play(this.clip(Math.random() < .5 ? 'cheer_01' : 'gestic_laugh_loud'), .4); } } if (!G.fighting) this.watched = false;
        if (this.id === 'vince' && this.who.drunk > .5 && dist < 2.6 && !G.fighting && (this.pick = (this.pick || 0) + dt) > 25) { this.pick = -90; this.provoke(); }
      }
      lookW = dist < 3.2 || G.fighting ? 1 : 0;
    } else if (this.state === 'fight') {
      lookW = 1; const reach = .86, talking = this.voice && !this.voice.done(); if (!talking && Math.random() < dt * .12) this.say('taunt', 1);
      if (this.who.out && !this.foe) { this.say('win', 3); this.state = 'return'; this.path = null; return lookW; }
      if (this.flinch > 0) { this.flinch -= dt; this.play('m_idle_angry_01', .15); }
      else if (dist > reach + .16 || (dist > reach + .04 && this.cur !== 'm_idle_angry_01')) { const to = v3.set(P.x, 0, P.z).clone(); if (dist > 1.7) this.walk(dt, to, this.drunk > .7 ? .95 : dist > 3 ? 2.6 : 1.25); else { this.turn(facing, dt, 6); this.play(this.clip('walk_neutral_01'), .2, .95); this.pos.x += Math.sin(facing) * 1.0 * dt; this.pos.z += Math.cos(facing) * 1.0 * dt; W.pushOut(this.pos, .22); this.path = null; } }
      else { this.turn(facing, dt, 5); this.play('m_idle_angry_01', .25); if (this.punch && !this.punch.done && dist > .78) { const st = Math.min(1.5 * dt, dist - .78); this.pos.x += Math.sin(facing) * st; this.pos.z += Math.cos(facing) * st; W.pushOut(this.pos, .22); } // step into the punch
        if (dist < reach - .3) { this.pos.x -= Math.sin(facing) * .8 * dt; this.pos.z -= Math.cos(facing) * .8 * dt; W.pushOut(this.pos, .22); }
        if (!this.punch && this.cool < 0) { this.punch = { n: ++this.punches, s: Math.random() < .55 ? 'R' : 'L', t: 0, hook: Math.random() < .4, done: false }; this.cool = .75 + Math.random() * 1.2 + this.drunk * .7; } }
    } else if (this.state === 'ko') { if (this.dead) { this.deadT += dt; if (!this.exploded) this.ragStep(dt); const c = this.rag.I.pel.x, seen = c.clone().sub(G.head).normalize().dot(G.look) > .3 && c.distanceTo(G.head) < 7 && W.outside(c) === W.outside(G.head); if (this.deadT > (seen ? 100 : 45)) this.revive(); return 0; } this.ragStep(dt); if (this.t > 11 + this.koCount * 3 && !G.fighting && !G.holdDown(this)) this.getUp(); return 0; }
    else if (this.state === 'getup') { if (this.t > 2 && this.cur === this.clip('crouch_idle')) { this.play(this.clip('crouch_out'), .5); this.once = () => { this.state = 'return'; this.path = null; this.say('peace', 2); }; } }
    else if (this.state === 'return') {
      if (this.walk(dt, v3.set(this.home.x, 0, this.home.z).clone(), .95) || this.atHome()) { this.pos.set(this.home.x, 0, this.home.z); if (this.turn(this.home.yaw, dt, 4) < .1 || this.cfg.seat) { this.yaw = this.home.yaw; this.state = 'home'; this.hp = this.maxHp; this.path = null; if (this.glass) { this.glass.visible = !this.cfg.hire; this.glass.level = 1; } this.arm = this.clip('drink_idle'); this.play(this.idle(), .8); } }
    }
    return lookW;
  }
  barkeep(dt, dist, facing) {
    const job = this.game.restockJob(); const G = this.game;
    if (job && !this.pour) { const tx = clamp(job.x, -4, 2.2); if (Math.abs(tx - this.pos.x) > .08) { const s = Math.sign(tx - this.pos.x); this.turn(s * Math.PI / 2, dt, 6); this.play('m_walk_neutral_01', .25, .95); this.pos.x += s * .98 * dt; } else { this.pour = { t: 0, job }; this.play('m_work_table', .4); A.play('pour', job.pos, .55); } }
    else if (this.pour) { this.turn(0, dt, 5); this.pour.t += dt; if (this.pour.t > 2.7) { this.pour.job.fill(); A.play('set', this.pour.job.pos, .6); this.pour = null; this.say(this.who.drunk > .72 ? 'cutoff' : job && job.kind === 'rye' ? 'shot' : 'serve', 1); } }
    else { this.play('m_idle_neutral_02', .5); this.turn(dist < 2.6 ? clamp(facing, -1, 1) : 0, dt, 2); this.next -= dt; if (dist < 2 && !this.met) this.talkTo(); }
  }
  update(dt) {
    if (this.state === 'home' && (!this.cfg.brain || this.cfg.shop) && !this.cfg.player && this.game.nobodyNear(this.pos)) { this.root.visible = this.blob.visible = this.bub.visible = false; this.doze = true; return; } if (this.doze) { this.doze = false; this.root.visible = this.blob.visible = true; }
    if (this.state !== 'ko') { const G = this.game, dx = this.pos.x - G.head.x, dz = this.pos.z - G.head.z, d = Math.hypot(dx, dz), see = d < 3 || (dx * G.look.x + dz * G.look.z) / d > -.05 * Math.min(1, d / 8) - .02; if (!this.exploded && !(this.cfg.player && this.out)) this.root.visible = see && d < 48; if ((d < 7) !== this.casts) { this.casts = d < 7; for (const m of this.meshes) m.castShadow = this.casts; } } else if (!this.exploded) this.root.visible = true;
    const G = this.game, lookW = this.think(dt) || 0, eye = this.foe ? this.foe.headPos(new V3()) : (this.who || G.me).head; G.light(this); if (this.state !== 'ko') {
      this.root.position.copy(this.pos); this.root.rotation.y = this.yaw; const wantArm = this.glass && this.glass.visible && (this.cfg.seat ? this.seated || this.drinking : this.armKeep) ? 1 : 0; this.armW = damp(this.armW, wantArm, 5, dt);
      this.sample(dt); this.applyPose(); this.root.updateMatrixWorld(true);
      // jerk springs
      const J = this.jerk; for (const [x, v, k] of [[J.h, J.hv, 120], [J.s, J.sv, 90]]) { v.addScaledVector(x, -k * dt).multiplyScalar(Math.exp(-9 * dt)); x.addScaledVector(v, dt); x.clampLength(0, 1); }
      const lean = (o, d, m) => { const L = d.length(); if (L > .004) this.rotW(o, new Q4().setFromAxisAngle(new V3().crossVectors(UP, d).normalize(), L * m)); }; lean(this.b.Spine1, J.s, .8); lean(this.b.Neck, J.h, .5); lean(this.b.Head, J.h, .8);
      // drunk sway
      const sw = clamp(this.drunk - .35) * .16; if (sw > 0 && !this.seated) lean(this.b.Spine, v1.set(Math.sin(this.t * .9), 0, Math.cos(this.t * .7)).clone(), sw);
      // square up: the angry clip turns the chest away, so twist it back while fighting
      if (this.guard > .02) { const c = this.cf.clone().applyQuaternion(this.b.Spine2.getWorldQuaternion(new Q4())), y = this.yaw - Math.atan2(c.x, c.z); this.rotW(this.b.Spine, new Q4().setFromAxisAngle(UP, clamp(Math.atan2(Math.sin(y), Math.cos(y)), -1.3, 1.3) * this.guard)); }
      // look at the player
      this.look = damp(this.look, this.drinking || this.state === 'getup' ? 0 : lookW, 3, dt);
      if (this.look > .01) { const h = this.headPos(new V3()), d = eye.clone().sub(h); const hd = this.hf.clone().applyQuaternion(this.b.Head.getWorldQuaternion(new Q4())), ty = Math.atan2(d.x, d.z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); const y = wrap(ty - Math.atan2(hd.x, hd.z)), vis = Math.abs(wrap(ty - this.yaw)) < 1.7 ? 1 : 0; this.lookYaw = damp(this.lookYaw, clamp(y, -1.2, 1.2) * vis, 6, dt); this.lookPitch = damp(this.lookPitch, clamp(Math.asin(clamp(hd.y, -1, 1)) - Math.atan2(d.y, Math.hypot(d.x, d.z)), -.6, .7) * vis, 6, dt); const right = new V3(Math.cos(ty), 0, -Math.sin(ty)); for (const n of ['Neck', 'Head']) { this.rotW(this.b[n], new Q4().setFromAxisAngle(UP, this.lookYaw * .47 * this.look)); this.rotW(this.b[n], new Q4().setFromAxisAngle(right, this.lookPitch * .42 * this.look)); } }
      this.fightArms(dt);
    }
    this.face(dt); const c = this.state === 'ko' ? this.rag.I.pel.x : this.pos; this.blob.position.x = c.x; this.blob.position.z = c.z; this.blob.scale.setScalar(this.state === 'ko' ? 1.3 : .95); this.blob.position.y = .006;
    if (this.bub.visible) { const z = clamp(this.headPos(this.bub.position).distanceTo(G.head) / 1.7, .75, 2.4); this.bub.position.y += .24 + .13 * z; this.bub.scale.set(1.12 * z, .28 * z, 1); if (performance.now() > this.sayEnd) this.bub.visible = false; }
  }
  fightArms(dt) {
    this.guard = damp(this.guard, this.state === 'fight' ? 1 : 0, 7, dt); if (this.guard < .02) return; const G = this.game, fw = new V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)), rt = new V3(-fw.z, 0, fw.x), nk = this.b.Neck.getWorldPosition(new V3()); // rt = person's right
    for (const s of ['R', 'L']) {
      const sg = s === 'R' ? 1 : -1, bob = Math.sin(this.t * 5 + sg) * .012; let land = null; const tg = nk.clone().addScaledVector(fw, s === 'L' ? .34 : .26).addScaledVector(rt, sg * .13); tg.y += -.02 + bob; let kf = fw.clone().multiplyScalar(.45).addScaledVector(rt, -sg * .22).add(v1.set(0, 1, 0)), ku = fw.clone().negate().add(v1.set(0, .45, 0)).addScaledVector(rt, -sg * .25); const p = this.punch;
      if (p && p.s === s) {
        p.t += dt; const wind = .24, hitT = .37, back = .75, aim = this.foe ? this.foe.headPos(new V3()) : (this.who || G.me).head.clone(); aim.y -= .06; const load = nk.clone().addScaledVector(rt, sg * .27).addScaledVector(fw, .02); load.y -= .02; if (p.hook) { load.addScaledVector(rt, sg * .16); }
        if (p.t < wind) tg.lerp(load, THREE.MathUtils.smoothstep(p.t / wind, 0, 1)); else if (p.t < hitT) { const k = (p.t - wind) / (hitT - wind); tg.copy(load).lerp(aim, k * k); if (p.hook) tg.addScaledVector(rt, sg * .22 * Math.sin(k * Math.PI)); kf = aim.clone().sub(nk).normalize(); ku = v1.set(0, 1, 0).addScaledVector(rt, -sg * .7).clone(); if (!p.w) { p.w = true; A.play('whoosh', tg, .5); } this.rotW(this.b.Spine1, new Q4().setFromAxisAngle(UP, sg * .35 * k)); } else { const k = (p.t - hitT) / (back - hitT); tg.lerp(aim, Math.max(0, 1 - k * 1.6)); kf = aim.clone().sub(nk).normalize().lerp(kf, k); }
        if (!p.done && p.t >= hitT) { p.done = true; land = aim; }
        if (p.t > back) this.punch = null;
      }
      this.ik(s, tg, rt.clone().multiplyScalar(sg * .55).add(v1.set(0, -1, 0)).addScaledVector(fw, -.15), this.guard); this.fist(s, this.guard); this.handDir(s, kf, ku);
      if (land) { const h = this.b[`${s}_Hand`].getWorldPosition(new V3()); if (h.distanceTo(land) < .42) if (this.foe) { G.hitBy = this.foe.mad; this.foe.hit(fw.clone(), 11 + Math.random() * 6, 'head', h); G.hitBy = null; A.play(A.PUNCH, h, .8); } else { const pw = (9 + Math.random() * 7) * (this.cfg.pow || 1); if (this.who.me) G.hurtPlayer(pw, fw.clone(), this, h); else G.net.hurt(this.who, pw, fw, h, G.people.indexOf(this)); } } // measured after the arm has moved
    }
  }
  face(dt) {
    const m = this.mood; const L = this.voice && this.voice.lip && this.voice.lip(), ko = this.state === 'ko', T = { aa: 0, oh: 0, ss: 0, angry: 0, smile: .12, frown: 0, jaw: 0, blink: 0 };
    if (L) { T.aa = L[0] * .8; T.oh = L[1] * .7; T.ss = L[2] * .8; T.jaw = L[0] * .18; }
    if (this.state === 'fight') { T.angry = 1; T.smile = 0; T.frown = .6; if (this.punch) T.jaw = .25; } if (this.flinch > 0) { T.jaw = .45; T.blink = .8; } if (ko) { T.blink = 1; T.smile = 0; T.jaw = .28; T.aa = T.oh = 0; }
    if (this.cheerT > 2) T.smile = .75; if (this.drunk > .6 && !ko) T.blink = Math.max(T.blink, .28); this.blink -= dt; if (this.blink < 0) { T.blink = 1; if (this.blink < -.12) this.blink = 1.5 + Math.random() * 4; }
    for (const k in T) m[k] = damp(m[k] || 0, T[k], k === 'aa' || k === 'oh' || k === 'ss' || k === 'blink' ? 26 : 9, dt); for (const o of this.meshes) { const d = o.morphTargetDictionary; if (d) for (const k in T) if (d[k] !== undefined) o.morphTargetInfluences[d[k]] = m[k]; }
  }
}
export async function loadPeople(game, onBytes) {
  const l = new GLTFLoader(), g = await Promise.all(CAST.map((c) => new Promise((ok, no) => l.load(`data/${c.file}.glb`, ok, (e) => onBytes(c.file, e.loaded), no)))); await shrink(...g.map((q) => q.scene));
  return CAST.map((c, i) => new NPC(c, g[i], game));
}
