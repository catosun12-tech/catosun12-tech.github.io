// Nico's other table: things to hit and shoot people with. Bought, held, swung, fired, thrown.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as W from './world.js';
import * as A from './audio.js';
import { Stick, limbs, nearestPart, segDist } from './gibs.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, v = new V3();
// a, b: the two ends in the model's own space. Blades and bats run up +Y, barrels run along -Z.
export const ARMS = {
  bat: { name: 'nailed bat', weapon: true, price: 30, dmg: 42, a: [0, -.10, 0], b: [0, .72, 0], r: .03, reach: 1.45 },
  machete: { name: 'machete', weapon: true, price: 60, dmg: 60, a: [0, -.07, 0], b: [0, .53, 0], r: .022, reach: 1.35 },
  pistol: { name: 'pistol', weapon: true, gun: true, price: 120, dmg: 46, mag: 12, gap: .16, pellets: 1, spread: .004, load: 1.1, a: [0, .03, .03], b: [0, .06, -.15], r: .018, kick: .5 },
  shotgun: { name: 'sawn-off', weapon: true, gun: true, price: 200, dmg: 15, mag: 2, gap: .3, pellets: 9, spread: .055, load: 1.4, a: [0, 0, .07], b: [0, .05, -.42], r: .024, kick: 1 },
  // Hank's. like: which of the first four it wounds like
  knife: { name: 'combat knife', shop: 'hank', like: 'machete', flat: true, weapon: true, price: 25, dmg: 38, a: [0, -.07, 0], b: [0, .20, 0], r: .018, reach: 1.15 },
  crowbar: { name: 'crowbar', shop: 'hank', like: 'bat', flat: true, weapon: true, price: 40, dmg: 46, a: [0, -.10, 0], b: [0, .46, 0], r: .02, reach: 1.3 },
  axe: { name: 'fire axe', shop: 'hank', like: 'machete', flat: true, weapon: true, price: 90, dmg: 85, a: [0, -.10, 0], b: [0, .64, 0], r: .03, reach: 1.45 },
  katana: { name: 'katana', shop: 'hank', like: 'machete', flat: true, weapon: true, price: 250, dmg: 95, a: [0, -.15, 0], b: [0, .76, 0], r: .02, reach: 1.55 },
  revolver: { name: '.44 revolver', shop: 'hank', like: 'pistol', weapon: true, gun: true, price: 180, dmg: 85, mag: 6, gap: .38, pellets: 1, spread: .003, load: 1.7, a: [0, 0, .03], b: [0, .07, -.165], r: .02, kick: .85 },
  smg: { name: 'submachine gun', shop: 'hank', like: 'pistol', auto: true, weapon: true, gun: true, price: 350, dmg: 26, mag: 32, gap: .072, pellets: 1, spread: .016, load: 1.5, a: [0, .03, .2], b: [0, .068, -.245], r: .02, kick: .26 },
  pump: { name: 'pump shotgun', shop: 'hank', like: 'shotgun', weapon: true, gun: true, price: 400, dmg: 17, mag: 7, gap: .75, pellets: 9, spread: .034, load: 2.4, a: [0, 0, .3], b: [0, .062, -.60], r: .024, kick: 1.05 },
  rifle: { name: 'assault rifle', shop: 'hank', like: 'pistol', auto: true, weapon: true, gun: true, price: 650, dmg: 42, mag: 30, gap: .095, pellets: 1, spread: .007, load: 1.8, a: [0, .03, .26], b: [0, .066, -.53], r: .024, kick: .4 },
  hunter: { name: 'hunting rifle', shop: 'hank', like: 'shotgun', weapon: true, gun: true, price: 500, dmg: 160, mag: 5, gap: 1.05, pellets: 1, spread: .0006, load: 2.3, a: [0, 0, .33], b: [0, .062, -.66], r: .022, kick: 1.2 },
  grenade: { name: 'grenade', shop: 'hank', boom: true, weapon: true, price: 75, dmg: 5, a: [0, -.02, 0], b: [0, .035, 0], r: .03, reach: .9 },
};
for (const k in ARMS) Object.assign(ARMS[k], { h: 0, foam: 0, abv: 0, full: 0, a: new V3(...ARMS[k].a), b: new V3(...ARMS[k].b) });
let models = null;
export const armModel = (k) => models[k].clone();
export async function loadWeapons(file = 'data/weapons.glb') { models ||= {}; const g = await new GLTFLoader().loadAsync(file); g.scene.updateMatrixWorld(true); for (const k in ARMS) { const o = g.scene.getObjectByName(k); if (!o) continue; models[k] = o; o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.onBeforeCompile = W.woozy; m.material.envMapIntensity = 1.4; } }); } }

export class Weapon extends THREE.Group {
  constructor(kn, game) {
    super(); this.kn = kn; const k = this.kind = ARMS[kn]; this.game = game; const m = models[kn].clone(); m.position.set(0, 0, 0); this.add(m); this.level = this.flow = 0; this.vel = new V3(); this.spin = new V3(); this.last = new V3(); this.wp = new V3(); this.held = null; this.asleep = true; this.age = 0; this.liq = { material: { dispose() {} } }; this.ammo = k.mag || 0; this.wait = 0; this.body = null; this.sale = false;
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(14,9,7,.8)'; x.beginPath(); x.roundRect(4, 4, 248, 88, 14); x.fill(); x.textAlign = 'center'; x.fillStyle = '#fbf3e6'; x.font = '700 38px "Alegreya Sans", system-ui, sans-serif'; x.fillText(k.name[0].toUpperCase() + k.name.slice(1), 128, 44, 236); x.fillStyle = '#e9b872'; x.font = '600 32px "Alegreya Sans", system-ui, sans-serif'; x.fillText('$' + k.price, 128, 80);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false })); this.tag.scale.set(.19, .071, 1); this.tag.visible = false; game.scene.add(this.tag);
  }
  end(k, o = new V3()) { return this.localToWorld(o.copy(this.kind[k])); }
  world() { return this.wp.copy(this.end('a')).lerp(this.end('b'), .5); }
  near(p) { return segDist(p, this.end('a'), this.end('b')); }
  hang(p, yaw) { this.quaternion.setFromAxisAngle(v.set(0, 1, 0), yaw); if (!this.kind.gun) this.quaternion.multiply(new Q4().setFromAxisAngle(new V3(1, 0, 0), -Math.PI / 2)); this.position.copy(p); this.asleep = true; this.body = null; this.updateMatrixWorld(true); }
  lay(p, yaw = 0) { // flat on a surface at p, pointing along yaw
    if (this.kind.boom) { this.quaternion.setFromAxisAngle(v.set(0, 1, 0), yaw); this.position.copy(p); this.position.y += .046; this.asleep = true; this.body = null; this.updateMatrixWorld(true); return; }
    this.quaternion.setFromAxisAngle(v.set(0, 1, 0), yaw - (this.kind.gun ? 0 : Math.PI / 2)).multiply(new Q4().setFromAxisAngle(new V3(0, 0, 1), Math.PI / 2)); if (!this.kind.gun) this.quaternion.multiply(new Q4().setFromAxisAngle(new V3(0, 1, 0), this.kn === 'machete' || this.kind.flat ? Math.PI / 2 : 0)); this.position.copy(p); this.position.y += this.kn === 'bat' ? .034 : this.kn === 'machete' || this.kind.flat ? .014 : this.kn === 'shotgun' ? .026 : this.kind.shop ? this.kind.r + .002 : .015; this.asleep = true; this.body = null; this.updateMatrixWorld(true);
  }
  tick(dt) { this.age += dt; this.tag.visible = this.sale && !this.held && this.world().distanceTo(this.game.head) < 1.9; if (this.tag.visible) { this.tag.position.copy(this.wp); this.tag.position.y += .10; } if (this.held) { this.body = null; this.wait = Math.max(0, this.wait - dt); if (this.loading && (this.loading -= dt) <= 0) { this.loading = 0; this.ammo = this.kind.mag; } } if (this.fuse > 0 && (this.fuse -= dt) <= 0) { const N = this.game.net; this.fuse = 0; if (!N.on || this.own === N.id) this.game.boom(this.world().clone()); this.game.remove(this); } }
  step(dt) {
    if (this.held || this.asleep) return; const k = this.kind; this.body ||= new Stick(this, k.a, k.b, k.r, this.vel, this.spin); const b = this.body, sp = b.speed || this.vel.length();
    if (sp > 3 && !this.spent) for (const n of this.game.all()) { if (n.exploded) continue; const p = nearestPart(n, b.b.x)[1] < nearestPart(n, b.a.x)[1] ? b.b.x : b.a.x, [part, d] = nearestPart(n, p); if (d > .04) continue; this.spent = true; const dir = b.a.v.clone().normalize(); n.hit(dir, (k.gun ? 14 : k.dmg) * .8, part === 'head' ? 'head' : 'body', p.clone(), true, k.gun || k.boom ? null : { kind: k.like || this.kn, part }); A.play((k.like || this.kn) === 'machete' ? 'chop' : A.PUNCH, p, .9); for (const e of [b.a, b.b]) e.v.multiplyScalar(-.15); break; }
    b.step(dt, (i) => A.play('set', this.position, Math.min(.8, i * .14), .8)); this.updateMatrixWorld(true); if (b.asleep) { this.asleep = true; this.spent = false; this.body = null; }
  }
  reload() { const k = this.kind; if (!k.gun || this.loading || this.ammo === k.mag) return; this.loading = k.load; A.play('reload', null, .7); }
}

// ---- bullets
function raySeg(o, d, a, b, r) { // along the ray, first point within r of the segment
  let best = null; const L = a.distanceTo(b), n = Math.max(1, Math.ceil(L / (r * .7))); for (let i = 0; i <= n; i++) { v.copy(a).lerp(b, i / n).sub(o); const t = v.dot(d), h = v.lengthSq() - t * t; if (t > 0 && h < r * r) { const s = t - Math.sqrt(r * r - h); if (best === null || s < best) best = s; } } return best;
}
export function shoot(gun, from, dir, wobble, game, bits) { // returns true if the trigger did something
  const k = gun.kind; if (gun.wait > 0 || gun.loading) return false; if (!gun.ammo) { A.play('dry', null, .6); gun.reload(); return false; } gun.ammo--; gun.wait = k.gap; A.play(gun.kn, null, 1); const holes = [], hurt = new Map(), body = game.all().filter((n) => !n.exploded).map((n) => [n, limbs(n)]);
  for (let i = 0; i < k.pellets; i++) {
    const d = dir.clone().add(v.randomDirection().multiplyScalar((k.spread + wobble) * Math.sqrt(Math.random()))).normalize(); let hit = null; const ray = W.rayWorld(from, d); let t = ray.t; const nr = ray.n;
    for (const p of game.props) if (!p.kind.weapon && !p.held) { const c = p.world().clone(); c.y += p.kind.h / 2; const s = raySeg(from, d, c, c.clone().setY(c.y + .01), .05); if (s !== null && s < t) { t = s; hit = p; } }
    for (const [n, L] of body) for (const [part, a, b, r] of L) { const s = raySeg(from, d, a, b, r); if (s !== null && s < t) { t = s; hit = [n, part]; } }
    const at = from.clone().addScaledVector(d, t); if (Array.isArray(hit)) { const h = hurt.get(hit[0]) || { n: 0, parts: {}, at, dist: t }; h.n += hit[1] === 'head' ? 2.6 : /arm|leg|fore|shin/.test(hit[1]) ? .7 : 1; h.parts[hit[1]] = (h.parts[hit[1]] || 0) + 1; hurt.set(hit[0], h); } else if (hit) game.breakProp(hit, d); else if (nr && t < 140) { game.gore.decal('hole', at, nr, .035 + Math.random() * .02); holes.push([at.toArray(), nr.toArray()]); bits.add(at, nr.clone().multiplyScalar(1.1), .8, k.pellets > 1 ? 2 : 6, 0x6b4a38, false); if (i === 0) A.play('set', at, .7, .6); }
  }
  for (const [n, h] of hurt) { const part = Object.keys(h.parts).sort((a, b) => h.parts[b] - h.parts[a])[0]; n.hit(dir.clone().setY(dir.y * .4).normalize(), h.n * k.dmg, part === 'head' ? 'head' : 'body', h.at, true, { kind: k.like || gun.kn, part, dist: gun.kn === 'hunter' ? 9 : h.dist }); }
  game.onShot(from); return holes;
}
