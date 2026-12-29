// Bodies that come apart: pieces are cut out of the posed skin, then fly, bounce, bleed and settle.
import * as THREE from 'three';
import * as W from './world.js';
import * as A from './audio.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UP = new V3(0, 1, 0), v = new V3(), w = new V3(), q = new Q4(), M = new THREE.Matrix4(), S = new V3();
const rnd = (a, b) => a + Math.random() * (b - a);

// ---- a rigid stick: two verlet points carry any long object
export class Stick {
  constructor(obj, pa, pb, r, vel, spin) { // pa, pb: its two ends in the object's own space
    this.obj = obj; this.pa = pa.clone(); this.r = r; const at = (p) => p.clone().applyQuaternion(obj.quaternion).add(obj.position); this.a = { x: at(pa) }; this.b = { x: at(pb) }; this.len = this.a.x.distanceTo(this.b.x); this.dir = this.b.x.clone().sub(this.a.x).normalize(); this.still = 0; this.asleep = false; this.floor = false;
    const mid = this.a.x.clone().lerp(this.b.x, .5); for (const p of [this.a, this.b]) p.v = vel.clone().add(v.crossVectors(spin, w.copy(p.x).sub(mid)));
  }
  step(dt, onHit) {
    if (this.asleep) return; const n = 3, h = dt / n; let imp = 0, nrm = null;
    for (let s = 0; s < n; s++) {
      for (const p of [this.a, this.b]) { p.v.y -= 9.8 * h; p.o = p.x.clone(); p.x.addScaledVector(p.v, h); }
      for (let it = 0; it < 3; it++) {
        v.copy(this.b.x).sub(this.a.x); const L = v.length() || 1e-4; v.multiplyScalar((L - this.len) / L * .5); this.a.x.add(v); this.b.x.sub(v);
        for (const p of [this.a, this.b]) { const c = push(p.x, this.r); if (c) { p.n = c; } }
      }
      for (const p of [this.a, this.b]) { p.v.copy(p.x).sub(p.o).divideScalar(h).clampLength(0, 14); if (p.n) { const vn = p.v.dot(p.n); if (this.was) { /* resting contact */ } const pre = this.speed || 0; if (pre > imp) { imp = pre; nrm = p.n; } p.v.addScaledVector(p.n, -vn + (pre > 1.2 ? pre * .22 : 0)); p.v.multiplyScalar(p.n.y > .5 ? .90 : .97); this.floor = p.n.y > .5; p.n = null; } }
    }
    this.speed = Math.max(this.a.v.length(), this.b.v.length()); const d = v.copy(this.b.x).sub(this.a.x).normalize(), o = this.obj; o.quaternion.premultiply(q.setFromUnitVectors(this.dir, d)).normalize(); this.dir.copy(d); o.position.copy(this.a.x).sub(w.copy(this.pa).applyQuaternion(o.quaternion));
    if (nrm && imp > 1.0 && onHit) onHit(imp, nrm); this.still = this.speed < .22 && this.floor ? this.still + dt : 0; if (this.still > .5) this.asleep = true;
  }
}
// keep a small ball out of the floor, walls and furniture; returns the surface normal when it touched
function push(p, r) {
  let n = null; if (p.y < r) { p.y = r; n = UP; } const x = p.x, z = p.z; W.keepIn(p, r + .02); if (p.x !== x) n = new V3(Math.sign(p.x - x), 0, 0); if (p.z !== z) n = new V3(0, 0, Math.sign(p.z - z));
  for (const c of W.colliders) if (p.x > c.a.x - r && p.x < c.b.x + r && p.z > c.a.z - r && p.z < c.b.z + r && p.y < c.b.y + r && p.y > c.a.y - r) { const e = [[p.x - c.a.x + r, 'x', -1], [c.b.x + r - p.x, 'x', 1], [p.z - c.a.z + r, 'z', -1], [c.b.z + r - p.z, 'z', 1], [c.b.y + r - p.y, 'y', 1]].sort((a, b) => a[0] - b[0])[0]; p[e[1]] += e[2] * e[0]; n = new V3(); n[e[1]] = e[2]; }
  return n;
}

// part: root bone, far end, ball radius for physics, stump radius
export const PARTS = { head: ['Head', null, .085, .052], torso: ['Pelvis', 'Neck', .12, .10] };
for (const s of ['L', 'R']) Object.assign(PARTS, { ['arm' + s]: [s + '_UpperArm', s + '_Forearm', .045, .046], ['fore' + s]: [s + '_Forearm', s + '_Hand', .038, .037], ['leg' + s]: [s + '_Thigh', s + '_Calf', .07, .076], ['shin' + s]: [s + '_Calf', s + '_Foot', .05, .052] });
const RAG = { head: ['head'], armL: ['el', 'hl'], armR: ['er', 'hr'], foreL: ['hl'], foreR: ['hr'], legL: ['kl', 'fl'], legR: ['kr', 'fr'], shinL: ['fl'], shinR: ['fr'] };
const INSIDE = { armL: ['foreL'], armR: ['foreR'], legL: ['shinL'], legR: ['shinR'] };

// where each part of somebody is right now: [name, from, to, radius]
export function limbs(n) {
  const g = (b) => n.b[b].getWorldPosition(new V3()), out = [];
  for (const k in PARTS) { if (n.cut[k] || n.exploded) continue; const [a, b, r] = PARTS[k], p = g(a); const e = b ? g(b) : p.clone().add(v.copy(UP).multiplyScalar(.15).applyQuaternion(headTurn(n))); out.push([k, p, e, k === 'torso' ? .17 : k === 'head' ? .115 : r + .02]); } return out;
}
const headTurn = (n) => { const f = n.b.Head.getWorldPosition(new V3()).sub(n.b.Neck.getWorldPosition(new V3())).normalize(); return new Q4().setFromUnitVectors(UP, f); };
export function nearestPart(n, at) { let best = 'torso', bd = 9; for (const [k, a, b, r] of limbs(n)) { const d = segDist(at, a, b) - r; if (d < bd) { bd = d; best = k; } } return [best, bd]; }
export function segDist(p, a, b) { const d = b.clone().sub(a), t = Math.max(0, Math.min(1, w.copy(p).sub(a).dot(d) / (d.lengthSq() || 1))); return d.multiplyScalar(t).add(a).distanceTo(p); }

function meatGeo(detail) { // lumpy wet flesh with bits of fat and gristle
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, c = new Float32Array(p.count * 3), C = new THREE.Color(), n3 = (x, y, z) => Math.sin(x * 5.1 + y * 3.3) * Math.sin(y * 6.7 - z * 4.1) * Math.sin(z * 5.9 + x * 2.7);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = n3(v.x, v.y, v.z), m = n3(v.x * 2.3 + 1, v.y * 2.3, v.z * 2.3 + 4); p.setXYZ(i, ...v.multiplyScalar(1 + .22 * n + .12 * m).toArray()); C.setRGB(.30 + .16 * m, .012 + .02 * n, .014); if (m > .36) C.setRGB(.52, .30, .16); c.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}

export class Gibs {
  constructor(scene, game) {
    this.scene = scene; this.game = game; this.pieces = [];
    this.meat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, envMapIntensity: 1.1 }); this.meat.onBeforeCompile = W.woozy; this.bone = new THREE.MeshStandardMaterial({ color: 0xd8c8a4, roughness: .45 }); this.bone.onBeforeCompile = W.woozy;
    this.blob = meatGeo(3); this.nub = new THREE.CylinderGeometry(.30, .36, 1, 10); const n = this.n = 130;
    this.im = new THREE.InstancedMesh(meatGeo(1), this.meat, n); this.im.frustumCulled = false; this.im.castShadow = true; for (let i = 0; i < n; i++) this.im.setMatrixAt(i, M.makeScale(0, 0, 0)); scene.add(this.im); this.c = Array.from({ length: n }, () => ({ x: new V3(), v: new V3(), s: new V3(), q: new Q4(), r: new V3(1, 0, 0), on: false, hits: 0 })); this.ci = 0;
  }
  chunks(at, dir, n, speed, size = 1) { for (let k = 0; k < n; k++) { const c = this.c[this.ci = (this.ci + 1) % this.n]; c.x.copy(at).add(v.randomDirection().multiplyScalar(.05)); c.v.copy(dir).multiplyScalar(speed * rnd(.2, 1)).add(v.randomDirection().multiplyScalar(speed * .55 * Math.random())); c.v.y += rnd(.6, 2.6); const s = rnd(.010, .034) * size; c.s.set(s * rnd(.7, 1.5), s * rnd(.5, 1), s); c.q.random(); c.r.randomDirection(); c.on = true; c.hits = 0; } }
  stump(r, dir) { const g = new THREE.Group(), m = new THREE.Mesh(this.blob, this.meat), b = new THREE.Mesh(this.nub, this.bone); m.scale.set(r, r * .55, r); m.rotation.y = Math.random() * 6; b.scale.set(r * .75, r * 1.1, r * .75); b.position.y = r * .55; g.add(m, b); g.quaternion.setFromUnitVectors(UP, dir); return g; }

  // cut the skin under each root bone out of the current pose
  extract(n, roots) {
    const sk = n.meshes[0].skeleton, own = sk.bones.map((b) => { for (let o = b; o && o.isBone; o = o.parent) { for (const k in n.cut) if (n.cut[k] && n.b[PARTS[k][0]] === o) return null; for (const r of roots) if (n.b[r] === o) return r; } return null; }), out = {};
    for (const r of roots) out[r] = { o: n.b[r].getWorldPosition(new V3()), g: new THREE.Group() }; n.gibMats ||= new Map();
    for (const m of n.meshes) {
      const G = m.geometry, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, N = si.count, dom = new Int16Array(N), ix = G.index, uv = G.attributes.uv, nr = G.attributes.normal; m.updateMatrixWorld(true);
      const names = m.skeleton === sk ? own : m.skeleton.bones.map((b) => own[sk.bones.indexOf(b)]);
      for (let i = 0; i < N; i++) { let b = 0, bw = -1; for (let k = 0; k < 4; k++) { const x = sw.getComponent(i, k); if (x > bw) { bw = x; b = si.getComponent(i, k); } } dom[i] = b; }
      const buf = {}; for (let t = 0, T = ix ? ix.count : N; t < T; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2, ra = names[dom[a]], rb = names[dom[b]], rc = names[dom[c]], r = ra && (ra === rb || ra === rc) ? ra : rb && rb === rc ? rb : null; if (r) (buf[r] ||= []).push(a, b, c); }
      const rot = new Map(), nq = (b) => { if (!rot.has(b)) { M.multiplyMatrices(m.skeleton.bones[b].matrixWorld, m.skeleton.boneInverses[b]); rot.set(b, new THREE.Matrix3().setFromMatrix4(M)); } return rot.get(b); };
      for (const r in buf) {
        const L = buf[r], map = new Map(), P = [], NN = [], U = [], C = [], I = []; const o = out[r].o, R = Object.values(PARTS).find((p) => p[0] === r), near = (R ? R[3] : .1) * 1.5;
        for (const i of L) { let j = map.get(i); if (j === undefined) { j = P.length / 3; map.set(i, j); m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).sub(o); P.push(v.x, v.y, v.z); const k = Math.min(1, Math.max(0, (v.length() - near) / .05)); C.push(.35 + .65 * k, .03 + .97 * k, .03 + .97 * k); w.fromBufferAttribute(nr, i).applyMatrix3(nq(dom[i])).normalize(); NN.push(w.x, w.y, w.z); U.push(uv.getX(i), uv.getY(i)); } I.push(j); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
        let mt = n.gibMats.get(m.material); if (!mt) { mt = m.material.clone(); mt.vertexColors = true; mt.onBeforeCompile = W.woozy; mt.side = THREE.DoubleSide; n.gibMats.set(m.material, mt); }
        const me = new THREE.Mesh(g, mt); me.castShadow = me.receiveShadow = true; out[r].g.add(me);
      }
    }
    return out;
  }
  launch(n, root, pc, vel, spin) {
    const k = Object.keys(PARTS).find((p) => PARTS[p][0] === root), def = PARTS[k], g = pc.g; g.position.copy(pc.o); this.scene.add(g);
    const end = root === 'Head' ? v.copy(UP).multiplyScalar(.15).applyQuaternion(headTurn(n)).add(pc.o).clone() : root === 'Spine1' ? n.b.Neck.getWorldPosition(new V3()) : root === 'Pelvis' ? n.b.Spine1.getWorldPosition(new V3()) : n.b[def[1]].getWorldPosition(new V3()), pb = end.sub(pc.o); if (pb.length() < .08) pb.setLength(.08); const r = root === 'Spine1' ? .12 : def[2], back = pb.clone().normalize().negate(), st = this.stump(root === 'Spine1' ? .10 : def[3], back); g.add(st);
    const p = { n, g, body: new Stick(g, new V3(), pb, r, vel, spin), t: 0, drip: 3 }; this.pieces.push(p); while (this.pieces.length > 44) this.drop(this.pieces[0]); return p;
  }
  drop(p) { p.g.removeFromParent(); p.g.traverse((o) => { if (o.isMesh && o.geometry !== this.blob && o.geometry !== this.nub) o.geometry.dispose(); }); this.pieces.splice(this.pieces.indexOf(p), 1); }

  sever(n, k, dir, speed, keep = true) { // keep=false: nothing left of it but chunks
    if (n.cut[k] || n.exploded || !RAG[k]) return false; const root = PARTS[k][0], o = n.b[root], r = PARTS[k][3]; n.root.updateMatrixWorld(true); const at = o.getWorldPosition(new V3()), far = PARTS[k][1] ? n.b[PARTS[k][1]].getWorldPosition(new V3()) : at.clone().add(v.set(0, .15, 0)), out = far.clone().sub(at).normalize();
    if (keep) this.launch(n, root, this.extract(n, [root])[root], dir.clone().multiplyScalar(speed).add(v.set(rnd(-.6, .6), rnd(1.2, 2.6), rnd(-.6, .6))), v.randomDirection().multiplyScalar(rnd(5, 12)).clone()); else this.chunks(at.clone().addScaledVector(out, .08), dir, 16, 4.2, 1.1);
    n.cut[k] = keep ? 1 : 2; n.lastCut = k; for (const i of INSIDE[k] || []) n.cut[i] = true; o.scale.setScalar(.001); const st = this.stump(r, out.clone().applyQuaternion(o.parent.getWorldQuaternion(new Q4()).invert())); st.position.copy(o.position); o.parent.add(st); n.stumps.push(st);
    if (n.rag) for (const i of RAG[k]) n.rag.I[i].off = true; const G = this.game.gore; G.spray(at, dir, 34, 3.6, 2.2); G.spray(at, out, 26, 2.8, 1.0); this.chunks(at, dir, 5, 2.6, .7); n.squirt = { k, t: 3.5 }; A.play('gib', at, .7); return true;
  }
  explode(n, dir, speed) {
    if (n.exploded) return; n.root.updateMatrixWorld(true); const roots = ['Head', 'Spine1', 'Pelvis', ...['L', 'R'].flatMap((s) => [s + '_UpperArm', s + '_Forearm', s + '_Thigh', s + '_Calf'])].filter((r) => { const k = Object.keys(PARTS).find((p) => PARTS[p][0] === r); return !(k && n.cut[k]); });
    const out = this.extract(n, roots), c = n.b.Spine1.getWorldPosition(new V3()), G = this.game.gore; for (const r of roots) { const d = out[r].o.clone().sub(c).normalize(); this.launch(n, r, out[r], dir.clone().multiplyScalar(speed * rnd(.5, 1)).addScaledVector(d, rnd(1.2, 3)).add(v.set(0, rnd(1, 3), 0)), new V3().randomDirection().multiplyScalar(rnd(3, 13))); }
    n.exploded = true; n.root.visible = false; n.blob.visible = false; this.chunks(c, dir, 46, 5, 1.35); G.spray(c, dir, 90, 5, 3.4); G.spray(c, UP, 60, 2.5, 3.6); G.decal('burst', v.set(c.x, .008, c.z).clone(), UP, 1.5); A.play('gib', c, 1); this.game.shake(.35 / (1 + c.distanceTo(this.game.head))); if (c.distanceTo(this.game.head) < 1.9) G.lens = Math.min(1, G.lens + .6);
  }
  // a weapon finished somebody off, or kept going on what was left
  kill(n, dir, wp, at) {
    const first = !n.dead; n.dead = true; if (first) { n.deadT = 0; n.meat = 45; if (n.voice) n.voice.stop(); n.bub.visible = false; } let k = wp.part || nearestPart(n, at)[0]; const cuts = Object.keys(n.cut).filter((i) => n.cut[i]).length;
    if (wp.kind === 'shotgun' && (wp.dist < 2.6 || !first)) return this.explode(n, dir, 4.5); if (!first && cuts > 5) return this.explode(n, dir, 2);
    if (wp.kind === 'pistol' || wp.kind === 'bat') { if (k === 'head') this.sever(n, 'head', dir, 3, false); else if (!first && k !== 'torso') this.sever(n, k, dir, 2); else this.chunks(at, dir, 4, 2.4, .6); return; }
    if (k === 'torso') { let bd = 9; for (const [i, a] of limbs(n)) if (i !== 'torso' && !/shin|fore/.test(i)) { const d = a.distanceTo(at); if (d < bd) { bd = d; k = i; } } } this.sever(n, k, dir, wp.kind === 'shotgun' ? 4 : 1.8);
  }
  restore(n) { for (const p of this.pieces.filter((p) => p.n === n)) this.drop(p); for (const s of n.stumps) s.removeFromParent(); n.stumps.length = 0; for (const k in n.cut) n.b[PARTS[k][0]].scale.setScalar(1); n.cut = {}; n.exploded = n.dead = false; n.squirt = null; n.root.visible = n.blob.visible = true; }

  tick(dt) {
    const G = this.game.gore;
    for (const p of this.pieces) {
      p.t += dt; if (p.body.asleep) { if (!p.pool) p.pool = G.decal('pool', v.set(p.body.a.x.x, Math.max(.007, p.body.a.x.y - p.body.r + .003), p.body.a.x.z).clone(), UP, .16 + p.body.r); continue; }
      p.body.step(dt, (sp, nr) => { if (p.t - (p.hitT || -1) < .12) return; p.hitT = p.t; A.play('splat', p.g.position, Math.min(.7, sp * .15)); const c = nr.y > .5 ? v.copy(p.body.a.x).setY(p.body.a.x.y - p.body.r) : v.copy(p.body.a.x).addScaledVector(nr, -p.body.r); G.decal(nr.y > .5 ? 'burst' : 'run', c.clone(), nr, rnd(.18, .32)); }); if (p.t < p.drip && Math.random() < dt * 30) G.spray(p.body.a.x, w.copy(p.body.dir).negate(), 1, 1.4, .5);
    }
    this.c.forEach((c, i) => {
      if (!c.on) return; c.v.y -= 9.8 * dt; c.x.addScaledVector(c.v, dt); c.q.premultiply(q.setFromAxisAngle(c.r, c.v.length() * 3 * dt)); const nr = push(c.x, c.s.y * .8);
      if (nr) { const vn = c.v.dot(nr); if (vn < 0) { if (c.hits++ < 3 && vn < -.8) G.decal(nr.y > .5 ? 'drop' : 'run', v.copy(c.x).addScaledVector(nr, -c.s.y * .8).clone(), nr, nr.y > .5 ? rnd(.05, .13) : rnd(.08, .16)); c.v.addScaledVector(nr, -vn * 1.25).multiplyScalar(.62); } if (nr.y > .5 && c.v.length() < .3) c.on = false; }
      this.im.setMatrixAt(i, M.compose(c.x, c.q, S.copy(c.s))); this.dirty = true;
    }); if (this.dirty) { this.im.instanceMatrix.needsUpdate = true; this.dirty = false; }
    for (const n of this.game.all()) if (n.squirt && !n.exploded) { const s = n.squirt; s.t -= dt; if (s.t <= 0) { n.squirt = null; continue; } if (Math.random() < dt * 50 * (.4 + .6 * Math.max(0, Math.sin(s.t * 9)))) { const st = n.stumps.at(-1); st.getWorldPosition(v); G.spray(v.clone(), w.copy(UP).applyQuaternion(st.getWorldQuaternion(q)).clone(), 2, 2.4 * s.t / 3.5 + .5, .35); } }
  }
}
