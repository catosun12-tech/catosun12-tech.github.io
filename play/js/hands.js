// First-person arms. Driven in WebXR grip space: -Z is the thumb side, -Y runs along the hand, +/-X is its back.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { handShader } from './gore.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const FINGERS = ['Finger1', 'Finger11', 'Finger12', 'Finger2', 'Finger21', 'Finger22', 'Finger3', 'Finger31', 'Finger32', 'Finger4', 'Finger41', 'Finger42', 'Finger0', 'Finger01', 'Finger02'];
const basis = (f, u) => { const z = f.clone().normalize(), x = new V3().crossVectors(u, z).normalize(); return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new V3().crossVectors(z, x), z)); };

export async function loadHands(scene, knuckles) {
  const g = await new GLTFLoader().loadAsync('data/hands.glb'), b = {}, M = { L: [], R: [] };
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => {
    if (o.isBone) b[o.name.replace(/^Bip01_/, '')] = o;
    if (!o.isSkinnedMesh) return;
    M[/handL/.test(o.name) || /handL/.test(o.parent.name) ? 'L' : 'R'].push(o);
    const m = o.material; o.frustumCulled = false; o.receiveShadow = true; m.transparent = false; m.metalness = 0; m.envMapIntensity = 1.2; m.side = THREE.DoubleSide; m.onBeforeCompile = handShader(knuckles[/handL/.test(o.name) || /handL/.test(o.parent.name) ? 'L' : 'R']);
  });
  const make = (s) => {
    const p = (n) => b[`${s}_${n}`].getWorldPosition(new V3()), H = b[`${s}_Hand`], F = b[`${s}_Forearm`], sg = s === 'R' ? 1 : -1;
    const f = p('Finger2').sub(p('Hand')).normalize(), u = p('Finger1').sub(p('Finger4')).normalize();
    const palm = new V3().crossVectors(f, u).multiplyScalar(-sg).normalize(), ax = new V3().crossVectors(f, palm).normalize();
    const hq = H.getWorldQuaternion(new Q4()), hqi = hq.clone().invert(), loc = basis(f, u).invert().multiply(hq), rel = hqi.clone().multiply(F.getWorldQuaternion(new Q4()));
    const len = p('Hand').distanceTo(p('Forearm')), back = p('Forearm').sub(p('Hand')).normalize().applyQuaternion(hqi);
    const curl = FINGERS.map((n) => {
      const o = b[`${s}_${n}`], th = n.startsWith('Finger0'), a = th ? new V3().crossVectors(u, palm).addScaledVector(ax, .35).normalize() : ax.clone();
      return [o, o.quaternion.clone(), a.applyQuaternion(o.getWorldQuaternion(new Q4()).invert()), th ? (n === 'Finger02' ? .6 : .8) : n.length === 7 ? 1.2 : 1.45];
    });
    const h = {
      side: s, H, F, meshes: M[s], pos: new V3(), quat: new Q4(), vel: new V3(), cur: 0, item: null, holder: new THREE.Group(),
      show(v) { for (const m of this.meshes) m.visible = v; },
      // gp/gq: grip pose in world space, k: curl 0..1, elbow: rough elbow position
      pose(gp, gq, k, elbow) {
        const ff = new V3(0, -1, 0).applyQuaternion(gq), uu = new V3(0, 0, -1).applyQuaternion(gq), bk = new V3(sg, 0, 0).applyQuaternion(gq), qh = basis(ff, uu).multiply(loc);
        const hp = gp.clone().addScaledVector(ff, -.088).addScaledVector(bk, .036).addScaledVector(uu, -.004);
        H.position.copy(hp); H.quaternion.copy(qh);
        const d0 = back.clone().applyQuaternion(qh), d1 = elbow.clone().sub(hp).normalize(); if (d0.dot(d1) < .25) d1.lerp(d0, .6).normalize();
        F.position.copy(hp).addScaledVector(d1, len); F.quaternion.copy(qh).multiply(rel).premultiply(new Q4().setFromUnitVectors(d0, d1));
        for (const [o, r, a, m] of curl) o.quaternion.copy(r).multiply(new Q4().setFromAxisAngle(a, m * k));
        H.updateMatrixWorld(true); F.updateMatrixWorld(true); this.holder.position.copy(gp); this.holder.quaternion.copy(gq); this.holder.updateMatrixWorld(true);
      },
    };
    return h;
  };
  const L = make('L'), R = make('R');
  for (const h of [L, R]) { scene.attach(h.F); scene.attach(h.H); scene.add(h.holder); }
  scene.add(g.scene); return { L, R, env(e) { for (const s of ['L', 'R']) for (const m of M[s]) { m.material.envMap = e; m.material.envMapRotation.set(0, 0, 0); } } };
}
