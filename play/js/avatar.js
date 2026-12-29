// Other players, wearing a full body that follows their head and hands.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as W from './world.js';
import { NPC, clamp, damp } from './npc.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UP = new V3(0, 1, 0);
export const LOOKS = [{ file: 'Male_Adult_08', sex: 'm' }, { file: 'Female_Adult_05', sex: 'f' }, { file: 'Male_Adult_04', sex: 'm' }, { file: 'Female_Adult_14', sex: 'f' }];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function label(name) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 72; const x = c.getContext('2d'); x.font = '700 38px "Alegreya Sans", system-ui, sans-serif'; x.textAlign = 'center'; const w = Math.min(376, x.measureText(name).width + 40); x.fillStyle = 'rgba(14,9,7,.7)'; x.beginPath(); x.roundRect(192 - w / 2, 6, w, 60, 14); x.fill(); x.fillStyle = '#fbf3e6'; x.fillText(name, 192, 49, 350);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); s.scale.set(.5, .094, 1); return s;
}
export class Avatar extends NPC {
  constructor(id, name, look, gltf, game) {
    super({ id: 'player' + id, player: true, name, sex: LOOKS[look].sex, home: { x: 0, z: 1 + id * .6, yaw: Math.PI }, hp: 100 }, gltf, game); this.pid = id; this.look_ = look; this.net = null; this.head = new V3(0, 1.68, 1); this.out = false; this.tag = label(name); game.scene.add(this.tag); this.drunk = 0; this.legs = 0;
    this.D = {}; for (const s of ['L', 'R']) { const holder = new THREE.Group(); game.scene.add(holder); this.D[s] = { side: s, remote: true, item: null, holder, pos: new V3(0, 1, 1), quat: new Q4(), w: 0, curl: 0 }; }
  }
  get look() { return this.look_; } set look(v) { /* the base class keeps a gaze weight under this name */ }
  get glass() { const d = this.D && (this.D.R.item || this.D.L.item); return d && !d.kind.weapon && !d.kind.goods ? d : null; } set glass(v) { /* held things come from the network */ }
  // what I do to them happens on their machine
  hit(dir, power, zone, at, glass, wp) { const G = this.game; if (this.exploded || this.state === 'ko') return; G.gore.hit(this, dir, power, zone, at, glass); this.jolt(dir, power, zone); G.net.ev({ k: 'ph', to: this.pid, by: G.net.id, d: dir.toArray(), w: power, z: zone, a: at.toArray(), g: !!glass, wp }); if (G.net.host) return; }
  talkTo() { /* they can speak for themselves */ }
  hire() { /* no */ }
  say() { return false; }
  cheers() { this.cheerT = 5; this.game.tell(`You and ${this.cfg.name} drink to that.`); }
  dispose() { for (const s of ['L', 'R']) this.D[s].holder.removeFromParent(); for (const o of [this.root, this.blob, this.bub, this.tag]) o.removeFromParent(); this.game.gibs.restore(this); }
  update(dt) {
    const s = this.net, G = this.game; this.t += dt; this.cheerT = Math.max(0, (this.cheerT || 0) - dt); if (!s || s.z) { this.out = true; this.root.visible = this.tag.visible = this.blob.visible = false; return; }
    if (!this.exploded) this.root.visible = this.blob.visible = true; this.drunk = s.d; this.hp = Math.max(1, s.hp); const far = Math.hypot(s.h[0] - this.head.x, s.h[2] - this.head.z) > 2.5, k = far ? 1 : 1 - Math.exp(-14 * dt);
    this.head.lerp(new V3(...s.h), k); const px = this.pos.x, pz = this.pos.z; this.pos.set(this.head.x, 0, this.head.z); const vx = (this.pos.x - px) / dt, vz = (this.pos.z - pz) / dt, sp = far ? 0 : Math.hypot(vx, vz); this.legs = damp(this.legs, sp, 8, dt);
    if (s.o && this.state !== 'ko') { const [dx, dy, dz, pw, wp] = s.o; this.state = 'home'; this.knockout(new V3(dx, dy, dz), pw); if (wp) G.gibs.kill(this, new V3(dx, dy, dz), wp, this.chest(new V3())); }
    if (!s.o && this.state === 'ko') { G.gibs.restore(this); this.rag = null; this.state = 'home'; this.gore.gK.value = 0; for (const w of this.gore.gW.value) w.w = 0; this.cur = null; this.play(this.clip('idle_neutral_01'), 0); this.prev = null; } this.out = !!s.o;
    if (this.state === 'ko') { if (!this.exploded) this.ragStep(dt); this.tag.visible = false; const c = this.rag.I.pel.x; this.blob.position.set(c.x, .006, c.z); this.face(dt); return; }
    const want = s.y + Math.PI, off = wrap(want - this.yaw); if (this.legs > .25 || Math.abs(off) > .6) this.yaw += off * (1 - Math.exp(-8 * dt)); // the hips catch up with the eyes
    const back = this.legs > .3 && vx * Math.sin(this.yaw) + vz * Math.cos(this.yaw) < -.2; if (this.legs > .25) this.play(this.legs > 2.1 ? 'm_run_neutral_01' : this.clip('walk_neutral_01'), .2, clamp(this.legs / (this.legs > 2.1 ? 2.7 : 1.25), .5, 1.6) * (back ? -1 : 1)); else this.play(this.clip('idle_neutral_01'), .3);
    if (this.time < 0) this.time += 1; this.root.position.copy(this.pos); this.root.rotation.y = this.yaw; this.sample(dt); this.applyPose(); this.root.updateMatrixWorld(true); const J = this.jerk; for (const [x, v, q] of [[J.h, J.hv, 120], [J.s, J.sv, 90]]) { v.addScaledVector(x, -q * dt).multiplyScalar(Math.exp(-9 * dt)); x.addScaledVector(v, dt); x.clampLength(0, 1); } const lean = (o, d, m) => { const L = d.length(); if (L > .004) this.rotW(o, new Q4().setFromAxisAngle(new V3().crossVectors(UP, d).normalize(), L * m)); }; lean(this.b.Spine1, J.s, .8); lean(this.b.Head, J.h, 1);
    const drop = clamp((1.62 - this.head.y) * .9, 0, .9), rt = new V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); if (drop > .05) { this.rotW(this.b.Spine, new Q4().setFromAxisAngle(rt, drop)); } // ducking bends the back
    for (const n of ['Neck', 'Head']) { this.rotW(this.b[n], new Q4().setFromAxisAngle(UP, wrap(want - this.yaw) * .5)); this.rotW(this.b[n], new Q4().setFromAxisAngle(new V3(Math.cos(want), 0, -Math.sin(want)), clamp(-s.t, -.9, .9) * .5 - drop * .4)); }
    for (const S of ['L', 'R']) {
      const h = this.D[S], a = s.H[S], sg = S === 'R' ? 1 : -1, kk = far ? 1 : 1 - Math.exp(-22 * dt); h.pos.lerp(new V3(a[0], a[1], a[2]), kk); h.quat.slerp(new Q4(a[3], a[4], a[5], a[6]).normalize(), kk); h.w = damp(h.w, a[8], 10, dt); h.curl = a[7]; if (h.w < .02) continue;
      const ff = new V3(0, -1, 0).applyQuaternion(h.quat), uu = new V3(0, 0, -1).applyQuaternion(h.quat), bk = new V3(sg, 0, 0).applyQuaternion(h.quat), wr = h.pos.clone().addScaledVector(ff, -.088).addScaledVector(bk, .036); const right = rt.clone().multiplyScalar(-sg);
      this.ik(S, wr, right.multiplyScalar(.6).add(new V3(0, -1, 0)), h.w); this.fist(S, h.curl * h.w); if (h.w > .5) this.handDir(S, ff, uu); h.holder.position.copy(h.pos).add(this.b[`${S}_Hand`].getWorldPosition(new V3()).sub(wr)); h.holder.quaternion.copy(h.quat); h.holder.updateMatrixWorld(true);
    }
    this.mood.smile = this.cheerT > 2 ? .7 : .1; this.face(dt); this.blob.position.set(this.pos.x, .006, this.pos.z); this.blob.scale.setScalar(.95); this.headPos(this.tag.position).y += .27; const d = this.tag.position.distanceTo(G.head), z = clamp(d / 2.6, .7, 2.2); this.tag.scale.set(.5 * z, .094 * z, 1); this.tag.visible = d > .5;
    const o = W.outside(this.pos); if (o !== this.wasOut) { this.wasOut = o; for (const m of this.meshes) if (o) W.useStreetEnv(m.material); else m.material.envMap = null; }
  }
}
export async function loadAvatar(game, id, name, look) { const g = await new GLTFLoader().loadAsync(`data/${LOOKS[look].file}.glb`); return new Avatar(id, name, look, g, game); }
