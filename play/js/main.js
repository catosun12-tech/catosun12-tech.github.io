// Last Round: game loop, player, input (VR, mouse + keyboard, touch), getting drunk.
import * as THREE from 'three';
import * as W from './world.js';
import * as A from './audio.js';
import { loadAnims, loadPeople, clamp, damp, lerp } from './npc.js';
import { Drink, Vial, Food, Bits, stepProp, GOODS, FOOD, PRICE } from './props.js';
import { loadHands } from './hands.js';
import { Gore } from './gore.js';
import { Gibs, nearestPart } from './gibs.js';
import { Weapon, ARMS, loadWeapons, armModel, shoot } from './weapons.js';
import { makePost } from './post.js';
import { Net, newCode, cleanCode } from './net.js';
import { city, loadCity, tickCity, envAt, inBox, CASINO, SHOP, FLAT, MART, cars, carNet, carSee, cruisers } from './city.js';
import { makeWeek } from './week.js';
import { loadCrowd, tickCops, hurtSomeone, gunfire, stars, clearHeat, heat, bustMe, crime, coolBy, wheels } from './cops.js';
import { SITES, siteAt } from './sites.js';
import { LOOT, Loot } from './loot.js';
import { makeCrimes, minding } from './crimes.js';
import { makeDrive, loosen } from './drive.js';
import { makeCasino, tickCasino, buttons, press as pressButton, tables } from './casino.js';
import { quality, setQuality } from './looks.js';
import { makeHud } from './hud.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UP = new V3(0, 1, 0), $ = (i) => document.getElementById(i);
const params = new URLSearchParams(location.search), LOW = quality === 0;
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
const PR = Math.min(devicePixelRatio, LOW ? 1 : 1.75);
renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 2.5;
renderer.shadowMap.enabled = !LOW; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(.6);
const scene = new THREE.Scene(); scene.background = new THREE.Color(.0135, .0145, .0225); scene.fog = new THREE.FogExp2(scene.background.getHex(), .011);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 
  .04, 320), rig = new THREE.Group(); rig.add(camera); scene.add(rig); camera.add(A.listener);
const post = LOW ? null : makePost(renderer, scene, camera);

// ---------------------------------------------------------------- state
const EYE = 1.68;
const P = { pos: new V3(0, 0, 1.0), yaw: 0, pitch: 0, hp: 100, hurtT: 9, hurt: 0, stomach: 0, drunk: 0, cash: 60, hi: { velvet: 0, static: 0, moss: 0 }, crash: 0, lid: 0, shake: 0, bob: 0, stepD: 0, vel: new V3() };
const stats = { drinks: 0, broke: 0, ko: 0, punches: 0, t0: 0 };
const game = {
  scene, people: [], props: [], head: new V3(0, EYE, 1), look: new V3(0, 0, -1), fighting: 0, out: false, blobTex: null, labelMat: null,
  get drunk() { return P.drunk; },
  makeDrink(kind, npc) { const d = GOODS[kind] ? new Vial(kind, this) : FOOD[kind] ? new Food(kind, this) : LOOT[kind] ? new Loot(kind, this) : new Drink(kind, this); d.noSpill = !!npc; d.level = 1; return d; },
  me: { me: true, pid: 0, get head() { return game.head; }, get out() { return game.out || !running; }, get drunk() { return P.drunk; } }, hitBy: null, net: null, lastHurt: [0, 0, .2, 8, null],
  get cash() { return P.cash; }, pay(n) { P.cash += n; const d = $('cash'); if (d) d.textContent = '$' + P.cash; popCash(n); if (hudVR) hudVR.pop(n); },
  all() { const L = this.people.filter((n) => !n.gone && !n.doze); return this.net.on ? L.concat(this.net.avatars().filter((a) => a.net && !a.net.z)) : L; },
  nobodyNear(p) { const far = (h) => (h.x - p.x) ** 2 + (h.z - p.z) ** 2 > 900; return far(this.head) && this.net.avatars().every((a) => far(a.head)); },
  light(n) { const e = envAt(n.pos); if (e === n.env) return; n.env = e; for (const m of n.meshes) { m.material.envMap = e; m.material.envMapRotation.set(0, e === W.street.env ? Math.PI / 2 : 0, 0); } },
  harmed(n, who, power, wp, died) { hurtSomeone(n, who, power, wp, died); week.harmed(n, who, power, wp, died); }, calm() { clearHeat(game.net.id || 0); game.wanted = 0; }, get week() { return week; }, gunshot(from, who) { gunfire(from, who); }, armModel, speed: () => Math.hypot(P.vel.x, P.vel.z),
  crimeBy(who, k, f) { crime(who, k, f); }, coolBy, sellerOf: (d) => seller(d), grab: (h, d) => grab(h, d), swing: () => swing(), blink() { P.flash = 1; }, envOf: (s) => city.envOf && city.envOf(s), carEvent() {}, carSeen() {}, noise() {}, openVault() {}, tag() {}, rocket() {}, crime() {},
  cars: { net: carNet, stars() { const o = {}; for (const [id] of heat) o[id] = stars(id); return o; }, see(c, w) { carSee(c, P.car, loosen); game.wanted = (w && w[game.net.id]) || 0; } }, wanted: 0,
  shotFx(muz, dir, hole, snd) { A.play(snd, muz, 1); flash.position.copy(muz); flash.scale.setScalar(.35); flash.visible = true; flashT = .05; if (hole && hole[1]) { this.gore.decal('hole', hole[0], hole[1], .045); bits.add(hole[0], hole[1], .8, 3, 0x6b4a38, false); } else if (!hole) return; },
  busted(name, s) { passOut('bust', { cfg: { name } }, s); },
  boomFx(p) { A.play('boom', p, 2); flash.position.copy(p).y += .5; flash.scale.setScalar(5); flash.visible = true; flashT = .12; bits.add(p, new V3(0, 2.4, 0), 4.5, 60, 0x4a4038, false); this.gore.decal('hole', new V3(p.x, .009, p.z), UP, 1.3); this.shake(1.2 / (1 + p.distanceTo(this.head) * .25)); },
  boom(p) { // thrown grenades: only the thrower's game works out who was caught in it
    this.net.ev({ k: 'boom', p: p.toArray() }); this.boomFx(p); for (const n of this.all()) { if (n.exploded) continue; const c = n.state === 'ko' && n.rag ? n.rag.I.pel.x.clone() : n.chest(new V3()), d = c.distanceTo(p); if (d > 6.5 || !W.clear(p, c, .02, 1)) continue; n.hit(c.clone().sub(p).setY(.3).normalize(), 210 * (1 - d / 7), 'body', c.clone(), true, { kind: 'shotgun', part: 'torso', dist: d }); }
    const d = this.head.distanceTo(p); if (d < 6 && W.clear(p, this.head, .02, 1)) this.hurtPlayer(130 * (1 - d / 6), this.head.clone().sub(p).setY(0).normalize(), { cfg: { name: 'Your own grenade', player: true } }, this.head, { kind: 'shotgun', part: 'torso', dist: d }); for (const q of [...this.props]) if (!q.kind.weapon && !q.held && q.world().distanceTo(p) < 4) this.breakProp(q, q.world().clone().sub(p).normalize()); this.onShot(p);
  },
  tell(t) { toast(t); }, presenting: () => renderer.xr.isPresenting, step: (dt, t) => step(dt, t),
  mine() { const f = lookDir(new V3()); return { yaw: Math.atan2(-f.x, -f.z), pitch: Math.asin(clamp(f.y, -1, 1)), drunk: P.drunk, hp: P.hp, moss: Math.round(high('moss') * 100) / 100, D, car: P.car ? [cars.indexOf(P.car), ...[P.car.x, P.car.z, P.car.yaw, P.car.v, P.car.dmg || 0].map((x) => Math.round(x * 100) / 100)] : 0, idle: !running }; },
  spawnAs(kn, p) { return ARMS[kn] ? this.spawnArm(kn, p, 0) : this.spawn(kn, p); },
  fit(d) { d.quaternion.setFromAxisAngle(new V3(1, 0, 0), -Math.PI / 2); d.position.set(0, 0, d.kind.weapon ? 0 : d.kind.bottle ? .09 : d.kind.h * .5); },
  clearProps() { this.net.quiet = true; for (const d of [...this.props]) this.remove(d); this.net.quiet = false; },
  adopt() { for (const d of this.props) { d.own = this.net.id; d.noSpill = false; } for (const s of [...slots, ...stock, ...rack, ...shelf, ...grocery, ...beers]) { s.d = this.props.find((d) => d.kn === s.kind && (s.pos && !GOODS[s.kind] ? d.position.distanceTo(s.pos) < .3 : d.sale)) || null; s.empty = 0; } if (crimes) crimes.adopt(); },
  arrive(id) { const x = [0, .75, -.75, 0][id], z = [1, 1.2, .4, .2][id]; if (renderer.xr.isPresenting) return; P.pos.set(x, 0, z); W.pushOut(P.pos, .28); },
  hurtBy(m) { const v3 = (a) => new V3(...a), by = m.bn !== undefined ? this.people[m.bn] : this.net.players.get(m.by); this.hurtPlayer(m.w, v3(m.d), by, v3(m.a), m.wp || (m.g ? {} : null)); },
  farShot(m) { const p = new V3(...m.f); A.play(m.kn, p, 1); flash.position.copy(p); flash.scale.setScalar(.4); flash.visible = true; flashT = .05; for (const [a, n] of m.h) { this.gore.decal('hole', new V3(...a), new V3(...n), .045); bits.add(new V3(...a), new V3(...n), .8, 2, 0x6b4a38, false); } this.onShot(p, null); },
  spawn(kind, pos, level = 1) { const d = this.makeDrink(kind); d.position.copy(pos); d.last.copy(pos); d.level = level; scene.add(d); this.props.push(d); if (!this.net.quiet) this.net.spawned(d); return d; },
  spawnArm(kind, pos, yaw) { const d = new Weapon(kind, this); d.lay(pos, yaw); scene.add(d); d.updateMatrixWorld(true); this.props.push(d); if (!this.net.quiet) this.net.spawned(d); return d; },
  onShot(from, who = this.me) { if (this.net.guest) return; if (who) gunfire(from, who); for (const n of this.people) if (n.state === 'home' && Math.random() < .3 && n.pos.distanceTo(from) < 6) setTimeout(() => n.state === 'home' && n.say('watch', 1), 500 + Math.random() * 1200); },
  spawnFrom(g, vel) { const d = this.spawn(g.kn, g.getWorldPosition(new V3()), g.level); g.getWorldQuaternion(d.quaternion); d.vel.copy(vel); d.spin.randomDirection().multiplyScalar(5); d.asleep = false; return d; },
  breakProp(d, dir) {
    if (d.kind.weapon) return; if (d.kind.food) { const p = d.world().clone(); A.play('set', p, .8, .7); bits.add(p, new V3(0, .8, 0), 1.2, 14, d.kind.col, !!d.kind.drink); if (!this.net.quiet) this.net.ev({ k: 'brk', n: d.nid, d: 0 }); const q = this.net.quiet; this.net.quiet = true; this.remove(d); this.net.quiet = q; return; } const mute = this.net.quiet; if (!mute) this.net.ev({ k: 'brk', n: d.nid, d: dir ? dir.toArray() : 0 });
    const p = d.world().clone(); A.play(A.SMASH, p, .9); bits.add(p, (dir ? dir.clone().multiplyScalar(1.4) : new V3()).add(new V3(0, .9, 0)), 1.5, 26, d.kind.bottle ? 0x3a1a05 : 0xdfeeee, false);
    if (d.level > .05) bits.add(p, new V3(0, 1, 0), 1.7, 22, d.kind.col, true);
    this.net.quiet = true; this.remove(d); this.net.quiet = mute; if (mute) return; stats.broke++; const ray = this.people[0]; if (!W.outside(p) && Math.random() < .4) setTimeout(() => ray.say('broke', 1), 900);
  },
  remove(d) { if (!this.net.quiet) this.net.ev({ k: 'rm', n: d.nid }); if (d.tag && d.kind.weapon) d.tag.removeFromParent(); if (d.held && d.held.item === d) d.held.item = null; d.held = null; d.removeFromParent(); d.liq.material.dispose(); const i = this.props.indexOf(d); if (i >= 0) this.props.splice(i, 1); },
  onFight(n) { const r = this.people[0]; if (n !== r && !n.cfg.dealer && !W.outside(n.pos)) setTimeout(() => r.say('fight', 2), 2200); },
  onKO(n) { if (n.cfg.player || this.net.guest) return; const c = 15 + (Math.random() * 6 | 0) * 5; if (n.mad && !n.mad.me) this.net.to(n.mad, { k: 'loot', i: this.people.indexOf(n), c }); else this.loot(n, c); },
  rob(n) { const k = Math.min(P.cash, 5 + Math.floor(Math.random() * 11)); if (k <= 0) return; n.took = (n.took || 0) + k; this.pay(-k); toast(`${n.cfg.name} took $${k} from your pocket.`); },
  loot(n, c) { stats.ko++; if (n.took) { c += n.took; n.took = 0; } if (n.cfg.dealer && P.cash < 60 && !week.on) { this.pay(60 - P.cash); toast('You take your money back.'); } else { this.pay(c); toast(`${n.cfg.name} had $${c} on them.`); } },
  onPeace() { const t = 'Truce. You two are friends again.'; if (this.hitBy) this.net.to(this.hitBy, { k: 'tell', t }); else toast(t); },
  holdDown(n) { return n.t < 14 && [this.me, ...this.net.avatars()].some((p) => !p.out && p.head.distanceTo(n.rag.I.pel.x) < .9); },
  shake(k) { P.shake = Math.max(P.shake, k); },
  hurtPlayer(dmg, dir, npc, at, wp) {
    if (this.out || !running) return;
    if (!wp && blocking(at)) { A.play(A.PUNCH, at, .5, 1.3); this.shake(.12); buzz('L', .5, 60); buzz('R', .5, 60); return; }
    A.play(A.PUNCH, null, .9, .85); P.hp -= dmg * (1 - .4 * high('static')); this.lastHurt = [+dir.x.toFixed(2), +dir.y.toFixed(2), +dir.z.toFixed(2), Math.min(60, Math.round(dmg)), wp && wp.kind ? wp : null]; if (this.net.host && npc && !npc.cfg.player) this.net.ev({ k: 'ph', to: 0, by: -1, fx: 1, d: dir.toArray(), w: dmg, z: 'head', a: at.toArray(), g: false }); P.hurtT = 0; P.hurt = 1; this.gore.mine(this.head, dir, dmg); A.play('splat', null, .4); this.shake(.55); P.vel.addScaledVector(dir, .9); buzz('L', 1, 140); buzz('R', 1, 140); if (P.hp <= 0) passOut('ko', npc);
  },
  restockJob() { for (const s of slots) if (s.empty > 1.4) return s; return null; },
};
game.net = new Net(game, (s) => mpUi(s));
window.LR = { game, P, stats, W }; // handy in the console
let crimes = null, drive = null; const inCar = () => P.car;
let world, hands, bits, running = false, started = false, demoT = 0;

// four drinks always wait on the bar; Ray refills whichever one you take
const slots = [['lager', -2.95], ['stout', -2.2], ['rye', -.35], ['tequila', .15]].map(([kind, x]) => ({
  kind, x, pos: new V3(x, W.BAR.top, -2.34), empty: 0, d: null,
  fill() { this.d = game.spawn(kind, this.pos); this.empty = 0; },
  tick(dt) { if (this.d && !this.d.held && this.d.parent && this.d.position.distanceTo(this.pos) < .22 && this.d.level > .1) this.empty = 0; else this.empty += dt; },
}));

// Nico keeps three vials on his crate
const stock = [['velvet', -.82], ['static', -.62], ['moss', -.42]].map(([kind, x]) => ({
  kind, pos: new V3(x, .843, 7.74), empty: 99, d: null,
  tick(dt) { if (this.d && this.d.sale && this.d.parent && this.d.position.distanceTo(this.pos) < .2) { this.empty = 0; return; } this.empty += dt; if (this.empty > 9 && nico().state === 'home') { this.d = game.spawn(kind, this.pos); this.d.sale = true; this.empty = 0; if (running) A.play('set', this.pos, .4); } },
}));
// and four weapons on the table by the window
const rack = [['bat', -4.24, 5.03, -Math.PI / 2], ['machete', -3.3, 5.04, -Math.PI / 2], ['shotgun', -4.1, 5.27, -Math.PI / 2], ['pistol', -3.1, 5.27, -Math.PI / 2]].map(([kind, x, z, yaw]) => ({
  kind, d: null, empty: 99, tick(dt) { if (this.d && this.d.sale && this.d.parent) { this.empty = 0; return; } this.empty += dt; if (this.empty > 20 && nico().state === 'home') { this.d = game.spawnArm(kind, new V3(x, .785, z), yaw); this.d.sale = true; this.empty = 0; } },
}));
const nico = () => game.people.find((n) => n.cfg.dealer);
// Hank's wall and bench: [kind, x, y, z, yaw, hung on pegs]
const shelf = [['pump', 25.75, 1.93, 53.9, 1], ['rifle', 25.8, 1.49, 53.9, 1], ['smg', 25.95, 1.05, 53.9, 1], ['hunter', 28.6, 1.93, 53.9, 1], ['axe', 28.6, 1.52, 53.9, 1], ['revolver', 28.85, 1.08, 53.9, 1], ['katana', 25.75, .866, 46.24, 0], ['crowbar', 26.95, .866, 46.24, 0], ['knife', 25.75, .866, 46.52, 0], ['grenade', 27.0, .866, 46.5, 0], ['grenade', 27.2, .866, 46.52, 0], ['grenade', 27.4, .866, 46.5, 0], ['pistol', 28.2, .866, 46.3, 0], ['shotgun', 28.6, .866, 46.5, 0]].map(([kind, x, y, z, up]) => ({
  kind, pos: new V3(x, y, z), d: null, empty: 99, hank: true, tick(dt) { if (this.d && this.d.sale && this.d.parent) { this.empty = 0; return; } this.empty += dt; if (this.empty > 25) { this.d = game.spawnArm(kind, this.pos, -Math.PI / 2); if (up) this.d.hang(this.pos, -Math.PI / 2); this.d.sale = this.d.hank = true; this.empty = 0; } },
}));
// Gus's stock on the two shelf ends by the door: [kind, how high, how deep into the shop, how far from the shelf]
const grocery = [['sandwich', .86, -10.2], ['sandwich', .86, -10.45], ['sandwich', .86, -10.7], ['apple', 1.24, -10.15], ['apple', 1.24, -10.27], ['apple', 1.24, -10.39], ['crisps', 1.24, -10.58], ['crisps', 1.24, -10.75], ['water', .86, -12.65], ['water', .86, -12.77], ['water', .86, -12.89], ['bottle', .86, -13.08], ['bottle', .86, -13.2], ['coffee', 1.24, -12.67], ['coffee', 1.24, -12.81], ['energy', 1.24, -13.0], ['energy', 1.24, -13.1], ['energy', 1.24, -13.2]].map(([kind, y, z]) => ({
  kind, pos: new V3(4.7, y + .002, z), d: null, empty: 99, tick(dt) { if (this.d && this.d.sale && this.d.parent) { this.empty = 0; return; } this.empty += dt; if (this.empty > 15 && gus() && gus().state === 'home') { this.d = game.spawn(kind, this.pos); this.d.rotation.y = Math.PI / 2; this.d.sale = true; this.empty = 0; } },
}));
const gus = () => game.people.find((q) => q.id === 'gus'), seller = (d) => (siteAt(d.position) ? game.people.find((q) => q.id === 'k_' + siteAt(d.position).id) : d.hank || d.position.x > 20 ? game.people.find((q) => q.id === 'hank') : d.kind.food || d.position.z < -5 ? gus() : nico());
// one bite, or one mouthful
function bite(h) {
  const d = h.item, k = d.kind; h.chew = performance.now(); d.left = Math.round(d.level * k.bites) - 1; d.level = d.left / k.bites; A.play(k.drink ? A.GULP : 'chop', null, k.drink ? .8 : .25, k.drink ? 1 : 1.7); buzz(h.side, .3, 50); const n = 1 / k.bites;
  P.hp = Math.min(100, P.hp + (k.hp || 0) * n); if (k.sober) { P.drunk = Math.max(0, P.drunk - k.sober * n); P.stomach *= 1 - .5 * n; } if (k.line) P.stomach *= 1 - k.line * n; if (k.zip) P.zip = Math.min(90, (P.zip || 0) + k.zip * n);
  if (d.left <= 0) { d.level = 0; toast(k.zip ? 'You can feel your teeth. Run!' : k.sober ? 'Your head clears a little.' : ['That hit the spot.', 'Better.', 'You needed that.'][Math.random() * 3 | 0]); if (!k.drink) setTimeout(() => d.parent && game.remove(d), 60); }
}
function buy(d) { // true if you may pick it up
  if (!d.sale) return true; const n = seller(d); if (n && n.state === 'home' && week.barred(n)) { n.say('sore', 2); toast(`${n.cfg.name} won't serve you. Say sorry another night.`); return false; } const cost = d.kind.price || PRICE; if (minding(n)) { if (n.sore > 0) { n.say('sore', 2); toast(`${n.cfg.name} won't sell you anything. They know your face.`); return false; } if (P.cash < cost) { n.say('skint', 2); toast(`The ${d.kind.name} is $${cost}. You have $${P.cash}.`); return false; } game.pay(-cost); n.say(d.kind.weapon && n.cfg.dealer ? 'arms' : 'sold', 2); toast(`One ${d.kind.name}. You have $${P.cash} left.`); } d.sale = false; game.net.ev({ k: 'sold', n: d.nid }); return true;
}
// how strongly something is working right now, 0..1: comes up over 4 s, fades over the last 8
const high = (k) => clamp((GOODS[k].secs - P.hi[k]) / 4) * clamp(P.hi[k] / 8);
const TAKEN = { velvet: 'Velvet. The colours are breathing.', static: 'Static. Everything is very sharp and very now.', moss: 'Moss. Nobody is in a hurry.' };
function swallow(h) {
  const d = h.item, k = d.kn; d.level = 0; A.play(A.GULP, null, .8); buzz(h.side, .4, 60); const mixed = Object.keys(P.hi).some((q) => q !== k && P.hi[q] > 0) || P.drunk > .8; week.used(); P.hi[k] = Math.min(GOODS[k].secs, Math.max(P.hi[k], .01) + GOODS[k].secs); toast(TAKEN[k]);
  if (mixed) setTimeout(() => { if (!game.out && P.hi[k] > 0) toast('That was one too many.'); }, 3500), setTimeout(() => { if (P.hi[k] > 0) passOut('mix'); }, 7000);
}

// ---------------------------------------------------------------- small UI
let hudVR = null, toastMsg = '', cardMsg = null, hintMsg = ''; const popCash = (n) => { if (!n) return; const e = document.createElement('b'); e.textContent = (n > 0 ? '+$' : '-$') + Math.abs(n); e.className = n > 0 ? 'up' : 'dn'; $('pops').append(e); setTimeout(() => e.remove(), 2400); };
let toastT = 0; const toast = (t) => { toastMsg = t; $('toast').textContent = t; $('toast').classList.add('on'); toastT = 3.2; };
const STAGE = ['Sober', 'Warm', 'Buzzed', 'Tipsy', 'Drunk', 'Hammered', 'Seeing double', 'Going, going'];
const stage = () => STAGE[Math.min(7, Math.floor(P.drunk * 7.2))];
function hud() {
  $('bac').textContent = (P.drunk * .26).toFixed(2) + '%'; $('stage').textContent = stage(); $('bacbar').style.width = clamp(P.drunk / 1.05) * 100 + '%'; $('hpbar').style.width = clamp(P.hp / 100) * 100 + '%'; $('cash').textContent = '$' + P.cash; const s = game.wanted; $('stars').textContent = s ? '\u2605'.repeat(s) + '\u2606'.repeat(5 - s) : ''; $('stars').setAttribute('aria-label', s ? `Wanted level ${s} of 5` : '');
}
const wrist = (() => { // the same readout, worn on the left wrist in VR
  const c = document.createElement('canvas'); c.width = 384; c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.11, .055), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); let acc = 1; m.visible = false;
  m.tick = (dt) => { acc += dt; if (acc < .3) return; acc = 0; const x = c.getContext('2d'); x.clearRect(0, 0, 384, 192); x.fillStyle = 'rgba(14,9,7,.86)'; x.beginPath(); x.roundRect(0, 0, 384, 192, 24); x.fill(); x.fillStyle = '#fbf3e6'; x.font = '700 46px "Alegreya Sans", sans-serif'; x.fillText(stage(), 24, 58); x.font = '600 34px "Alegreya Sans", sans-serif'; x.fillText((P.drunk * .26).toFixed(2) + '% BAC   $' + P.cash, 24, 102); x.fillStyle = '#5a2018'; x.fillRect(24, 134, 336, 22); x.fillStyle = '#e2412b'; x.fillRect(24, 134, 336 * clamp(P.hp / 100), 22); t.needsUpdate = true; };
  return m;
})();

// ---------------------------------------------------------------- input
const keys = {}, mouse = { l: false, r: false, lx: 0 }; let locked = false, touch = false; const joy = { x: 0, y: 0 };
addEventListener('keydown', (e) => { if (!running || renderer.xr.isPresenting) return; if (!e.repeat) { keys[e.code] = true; if (e.code === 'KeyE') useKey(); if (e.code === 'KeyQ' && crimes && !P.car) crimes.steal(findFocus(true)); if (e.code === 'KeyC' && !P.car) P.duck = !P.duck; if (P.car) { if (e.code === 'KeyV') drive.view(); if (e.code === 'KeyH') drive.horn(); if (e.code === 'KeyT') drive.radio(); } if (e.code === 'KeyF') throwHeld(D.R); if (e.code === 'KeyR' && D.R.item && D.R.item.reload) D.R.item.reload(); } if (/Space|Arrow/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.l = mouse.r = false; });
const view = $('view');
view.addEventListener('contextmenu', (e) => e.preventDefault());
view.addEventListener('mousedown', (e) => { if (!running || touch) return; if (!locked) { tryLock(); drag = { x: e.clientX, y: e.clientY }; } if (e.button === 0) press(); if (e.button === 2) { if (D.R.item) throwHeld(D.R); else mouse.r = true; } });
addEventListener('mouseup', (e) => { if (e.button === 0) release(); if (e.button === 2) mouse.r = false; drag = null; });
let drag = null;
addEventListener('mousemove', (e) => { if (!running) return; if (locked) turnView(e.movementX, e.movementY); else if (drag) { turnView((e.clientX - drag.x) * 1.6, (e.clientY - drag.y) * 1.6); drag.x = e.clientX; drag.y = e.clientY; } });
const turnView = (dx, dy) => { if (P.car) drive.turned(); P.yaw -= dx * .0022; P.pitch = clamp(P.pitch - dy * .0022, -1.35, 1.35); };
function tryLock() { try { const p = view.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* dragging still works */ } }
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === view; $('cross').classList.toggle('on', running); });
const press = () => { mouse.l = true; if (D.R.item && D.R.item.kind.gun) { trigger(D.R); return; } if (D.R.item && D.R.item.kind.boom) { throwHeld(D.R); return; } if (P.car) { drive.horn(); return; } if (crimes && D.R.item && D.R.item.kind.loot && crimes.use(D.R)) return; if (!D.R.item || D.R.item.level < .02) swing(); }, release = () => { mouse.l = false; };
// touch: left half walks, right half looks, buttons do the rest
const tp = {};
view.addEventListener('touchstart', (e) => { touch = true; document.body.classList.add('touch'); for (const t of e.changedTouches) tp[t.identifier] = { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, left: t.clientX < innerWidth / 2 }; e.preventDefault(); }, { passive: false });
view.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { const p = tp[t.identifier]; if (!p) continue; if (p.left) { joy.x = clamp((t.clientX - p.sx) / 55, -1, 1); joy.y = clamp((t.clientY - p.sy) / 55, -1, 1); } else turnView((t.clientX - p.x) * 2.2, (t.clientY - p.y) * 2.2); p.x = t.clientX; p.y = t.clientY; } e.preventDefault(); }, { passive: false });
for (const n of ['touchend', 'touchcancel']) view.addEventListener(n, (e) => { for (const t of e.changedTouches) { const p = tp[t.identifier]; if (p && p.left) joy.x = joy.y = 0; delete tp[t.identifier]; } });
const hold = (id, dn, up) => { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (running) dn(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => up && up()); };
hold('bSteal', () => (P.car ? drive.view() : crimes && crimes.steal(findFocus(true)))); hold('bDuck', () => (P.car ? (keys.Space = true) : (P.duck = !P.duck)), () => { keys.Space = false; }); hold('bUse', () => useKey()); hold('bHit', press, release); hold('bThrow', () => (D.R.item ? throwHeld(D.R) : (mouse.r = true)), () => { mouse.r = false; });

// ---------------------------------------------------------------- hands, grabbing, punching (shared by desktop and VR)
const D = { L: null, R: null }; let swingT = 9, swingS = 'R', swingHit = false, cheerT = 9, cheerN = null, mouthK = 0, gulpT = 0;
function grab(h, d) { if (!buy(d)) return; if (d.held && d.held.item === d) d.held.item = null; d.held = h; d.own = game.net.id; d.noSpill = false; d.to = null; d.asleep = false; d.vel.set(0, 0, 0); h.item = d; h.holder.add(d); if (d.kind.weapon) { d.quaternion.setFromAxisAngle(new V3(1, 0, 0), -Math.PI / 2); d.position.set(0, 0, 0); A.play(d.kind.gun ? 'dry' : 'set', h.pos, .4); buzz(h.side, .5, 50); return; } d.quaternion.setFromAxisAngle(new V3(1, 0, 0), -Math.PI / 2); d.position.set(0, 0, d.kind.bottle ? .09 : d.kind.h * .5); A.play('set', h.pos, .3); buzz(h.side, .4, 40); }
function drop(h, vel, spin) { const d = h.item; if (!d) return; scene.attach(d); d.held = null; h.item = null; d.vel.copy(vel); d.spin.copy(spin || new V3()); d.asleep = false; d.thrower = null; if (d.kind.weapon) { d.body = null; d.spent = false; } if (d.kind.boom && !d.fuse && d.vel.length() > 1.6) { d.fuse = 2.4; A.play('dry', d.position, .8); } }
function throwHeld(h) { if (!h || !h.item) return; const f = lookDir(new V3()); drop(h, f.multiplyScalar(8.5).add(new V3(0, 1.1, 0)), new V3().crossVectors(UP, f).multiplyScalar(.6)); A.play('whoosh', h.pos, .7); }
const lookDir = (o) => camera.getWorldDirection(o);
const buzz = (s, k, ms) => { const src = xr[s]; const g = src && src.gamepad; if (g && g.hapticActuators && g.hapticActuators[0]) g.hapticActuators[0].pulse(k, ms); };
function blocking(at) { if (!renderer.xr.isPresenting) return mouse.r && !D.R.item; const c = game.head; for (const s of ['L', 'R']) if (D[s].pos.distanceTo(c) < .36 && D[s].pos.y > c.y - .24 && D[s].pos.distanceTo(at) < .34) return true; return false; }

function trigger(h) { // desktop aims with the eyes, the headset aims with the barrel
  const g = h.item, vr = renderer.xr.isPresenting; if (game.out) return; g.updateWorldMatrix(true, false); const muz = g.end('b'), dir = vr ? muz.clone().sub(g.localToWorld(new V3(0, g.kind.b.y, 0))).normalize() : lookDir(new V3());
  const holes = shoot(g, vr ? muz : game.head.clone(), dir, P.drunk * P.drunk * .06, game, bits); if (!holes) return; game.net.ev({ k: 'sh', kn: g.kn, f: muz.toArray(), h: holes }); h.kick = g.kind.kick; if (!vr) P.pitch = Math.min(1.35, P.pitch + g.kind.kick * .035); game.shake(.18 * g.kind.kick); buzz(h.side, 1, 60 + 90 * g.kind.kick); flash.position.copy(muz).addScaledVector(dir, .05); flash.scale.setScalar(.22 + .3 * g.kind.kick); flash.material.rotation = Math.random() * 6; flash.visible = true; flashT = .05;
}
const flash = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffb45a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); flash.visible = false; scene.add(flash); let flashT = 0;
// drinks around the flat, and a bed to sleep it off in
const beers = [['lager', 3.9, .405, 15.82], ['lager', -.62, .925, 12.9], ['stout', -.58, .925, 14.6], ['rye', -.75, .505, 11.45]].map(([kind, x, y, z]) => ({ kind, pos: new V3(x, y, z), d: null, empty: 99, tick(dt) { if (this.d && this.d.parent && !this.d.held && this.d.level > .05 && this.d.position.distanceTo(this.pos) < .6) { this.empty = 0; return; } this.empty += dt; if (this.empty > 60 && (this.empty > 98 || Math.hypot(game.head.x - x, game.head.z - z) > 6)) { this.d = game.spawn(kind, this.pos); this.empty = 0; } } }));
function sleep() { if (week.on) { week.sleep(); return; } if (game.out || P.nap) return; if (game.fighting || game.wanted) { toast(game.wanted ? 'Not while the police are after you.' : 'Not in the middle of a fight.'); return; } P.nap = true; const t0 = performance.now(), f = () => { const k = (performance.now() - t0) / 1300; P.lid = Math.max(P.lid, Math.min(1, k)); if (k < 1.5) { setTimeout(f, 16); return; } P.hp = 100; P.drunk = P.stomach = P.crash = 0; for (const q in P.hi) P.hi[q] = 0; P.nap = false; P.wake = 1; toast('You slept it off.'); }; f(); }
// the seven-night mode, and what it may touch out here
let wantWeek = false; const week = makeWeek({ game, P,
  hands: () => [D.R, D.L].filter(Boolean),
  place(x, z, yaw) { P.pos.set(x, 0, z); W.pushOut(P.pos, .28); P.yaw = yaw; P.pitch = 0; if (renderer.xr.isPresenting) { rig.position.set(x, 0, z); rig.rotation.y = 0; } },
  empty() { for (const s of ['L', 'R']) if (D[s] && D[s].item) game.remove(D[s].item); },
  tidy() { this.empty(); for (const d of [...game.props]) if (!d.sale && W.inCity(d.position)) game.remove(d); },
  setCard(title, text, end) { if (title) { toastT = 0; $('toast').classList.remove('on'); } document.body.classList.toggle('carded', !!title); cardMsg = title ? [title, text] : null; if (title) { $('cardT').textContent = title; $('cardB').textContent = text; } $('card').classList.toggle('on', !!title); $('cardX').hidden = !end; $('card').classList.toggle('end', !!end); if (end && renderer.xr.isPresenting) cardMsg = [title, text + ' Pull the trigger to leave.']; },
  over() { if (document.pointerLockElement) document.exitPointerLock(); $('cardX').focus(); },
});
const leave = () => { const s = renderer.xr.getSession && renderer.xr.getSession(); (s ? s.end().catch(() => {}) : Promise.resolve()).then(() => location.reload()); };
$('cardX').addEventListener('click', leave);
function hire(n) { if (n.state !== 'home') return; if (P.cash < HIRE) { n.say('skint', 2); toast(`Roxy's night is $${HIRE}. You have $${P.cash}.`); return; } game.pay(-HIRE); n.hire(); toast(`Roxy is with you for a while. You have $${P.cash} left.`); }
const HIRE = 40;

let focus = null; // what E would act on
function findFocus(any) { // any: also things you could bag while your hand is full
  const o = game.head, f = lookDir(new V3()), t = new V3(); let best = null, score = 1e9;
  const test = (p, reach, ang, item) => { t.copy(p).sub(o); const d = t.length(); if (d > reach) return; const a = Math.acos(clamp(t.dot(f) / d, -1, 1)); if (a < ang && a + d * .08 < score) { score = a + d * .08; best = item; } };
  if (!D.R.item || any) for (const d of game.props) if (!d.held && (!D.R.item || d.kind.loot)) test(d.world().clone().add(new V3(0, d.kind.h / 2, 0)), 1.75, .24, { d });
  for (const n of game.all()) if (n.state !== 'ko' && n.state !== 'getup') { const far = D.R.item && D.R.item.kind.gun ? 5 : n.cfg.shop ? 3.7 : 2.3; test(n.headPos(new V3()), far, far > 2.3 ? .16 : .22, { n }); test(n.chest(new V3()), far, far > 2.3 ? .2 : .3, { n }); }
  if (drive) { const c = drive.near(); if (c && !(best && score < .3)) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); score = .42; best = { c }; } }
  for (const b of buttons) { t.copy(b.pos).sub(o); const d = t.length(); if (d > 1.9 || (b.off && b.off())) continue; const a = Math.acos(clamp(t.dot(f) / d, -1, 1)); if (a < Math.max(.07, b.r / d) && a * .6 + d * .04 < score) { score = a * .6 + d * .04; best = { b }; } }
  return best;
}
function useKey() {
  if (game.out) return; if (P.car) { drive.exit(); return; } if (cheerT < 1.4) return; const f = findFocus();
  if (f && f.c) { drive.enter(f.c); return; }
  if (f && f.b) { pressButton(f.b); return; }
  if (f && f.d) { grab(D.R, f.d); return; }
  if (f && f.n) { const it = D.R.item; if (crimes && it) { if (it.kind.goods && it.level > .5 && !it.sale && f.n.cfg.walker) { crimes.deal(f.n, D.R); return; } if (it.kn === 'bouquet' && f.n.state === 'home') { crimes.give(f.n, D.R); return; } } if (crimes && f.n.cfg.cop && game.wanted) { crimes.bribe(f.n); return; } if (f.n.cfg.hire && f.n.state === 'home') { hire(f.n); return; } if (D.R.item && D.R.item.level > .05 && !D.R.item.kind.goods && !D.R.item.kind.food && !f.n.cfg.bar && !f.n.cfg.shop) { cheerT = 0; cheerN = f.n; } else f.n.talkTo(); return; }
  if (D.R.item) { // put it down on whatever is in front of you
    const o = game.head, r = lookDir(new V3()), h = D.R; let y = 0, k = 1.1;
    for (const c of W.near(o)) { const s = (c.b.y - o.y) / r.y; if (r.y < 0 && s > .2 && s < 1.7) { const x = o.x + r.x * s, z = o.z + r.z * s; if (x > c.a.x + .03 && x < c.b.x - .03 && z > c.a.z + .03 && z < c.b.z - .03 && c.b.y > y) { y = c.b.y; k = s; } } }
    if (y > 0) { const d = h.item; drop(h, new V3()); d.position.set(o.x + r.x * k, y + .004, o.z + r.z * k); if (d.kind.weapon) d.lay(d.position.clone(), P.yaw); else d.quaternion.identity(); d.asleep = true; A.play('set', d.position, .6); } else drop(h, r.multiplyScalar(1.2));
  }
}
function swing() { if (swingT < .34 || game.out) return; swingT = 0; swingHit = false; if (!D.R.item) swingS = swingS === 'R' ? 'L' : 'R'; else swingS = 'R'; A.play('whoosh', null, .35); }
const lastHit = {}; let clock = 1;
// does this fist (or the bottle in it) connect with anybody?
function strike(h, tip, dir, speed, dt) {
  for (const n of game.all()) {
    if (n.exploded || (lastHit[n.id + h.side] || 0) > clock - .33) continue; const arm = h.item && h.item.kind.weapon && h.item;
    if (arm) {
      const [part, d] = nearestPart(n, tip); if (d > .13) continue; lastHit[n.id + h.side] = clock; const zone = part === 'head' ? 'head' : 'body', gun = arm.kind.gun, at = tip.clone(); n.hit(dir.clone().setY(dir.y * .4).normalize(), (gun ? 16 : arm.kind.dmg) * (zone === 'head' ? 1.35 : 1) * (1 + .5 * high('static')) * clamp(speed / 3.4, .5, 1.2), zone, at, true, gun ? null : { kind: arm.kind.like || arm.kn, part });
      const as = arm.kind.like || arm.kn; A.play(as === 'machete' ? 'chop' : A.PUNCH, at, 1, .8); if (as === 'bat') A.play('crack', at, .6); game.gore.soak(h.side, .12); buzz(h.side, 1, 110); game.shake(.16); stats.punches++; return true;
    }
    const ko = n.state === 'ko', H = ko ? n.rag.I.head.x : n.headPos(new V3()), C = ko ? n.rag.I.neck.x : n.chest(new V3()), dh = H.distanceTo(tip), dc = C.distanceTo(tip); if (dh > .2 && dc > .27) continue;
    lastHit[n.id + h.side] = clock; const zone = dh <= .2 ? 'head' : 'body', it = h.item; let pw = clamp(speed * 5.2, 6, 26) * (zone === 'head' ? 1.25 : .8);
    pw *= 1 + .5 * high('static'); if (!it) pw *= 1 + (P.str || 0); if (it && it.kind.loot) { pw = (it.kind.hit || 13) * (zone === 'head' ? 1.2 : .85) * (1 + (P.str || 0)); if (it.kind.frag) game.breakProp(it, dir); } const glass = !!it && !it.kind.goods && !it.kind.food && !it.kind.loot; if (!it && zone === 'head') game.gore.soak(h.side, .3); if (glass) { pw = zone === 'head' ? 44 : 24; if (zone === 'head' || it.kind.bottle) game.breakProp(it, dir); }
    n.hit(dir.clone().setY(dir.y * .4).normalize(), pw, zone, tip.clone(), glass); A.play(A.PUNCH, tip, 1, zone === 'head' ? 1.05 : .85); buzz(h.side, 1, 90); game.shake(.12); stats.punches++; return true;
  }
  return false;
}
function drinkFrom(h, dt) { // rim near the mouth and tilted past the liquid line
  const d = h.item; if (d && d.kind.food) { if (d.level > .02 && performance.now() - (h.chew || 0) > 750 && (renderer.xr.isPresenting || mouthK > .93) && Math.min(d.lip(new V3()).distanceTo(mouth(new V3())), d.world().distanceTo(mouth(new V3()))) < .14) bite(h); return; } if (d && d.kind.goods) { if (d.level > .02 && (renderer.xr.isPresenting || mouthK > .93) && d.lip(new V3()).distanceTo(mouth(new V3())) < .12) swallow(h); return; } if (!d || !d.flow) return; const m = mouth(new V3()), l = d.lip(new V3());
  if (l.distanceTo(m) < .14) {
    P.stomach += d.flow * d.kind.abv; stats.drinks += d.flow; gulpT -= dt; if (gulpT < 0) { gulpT = .42; A.play(A.GULP, null, .8); buzz(h.side, .3, 50); }
    if (d.level < .02) { if (d.kind.short) A.play('burp', null, .25, 1.3); else if (Math.random() < .6) setTimeout(() => A.play('burp', null, .55), 500); toast(['Empty.', 'Down in one.', 'That went quickly.', 'Another?'][Math.random() * 4 | 0]); }
  } else if (Math.random() < dt * 60) bits.add(l, new V3(0, -.3, 0), .12, 1, d.kind.col, true);
}
const mouth = (o) => o.set(0, -.075, -.095).applyQuaternion(camera.getWorldQuaternion(new Q4())).add(game.head);

// ---------------------------------------------------------------- desktop arms
const gripQ = (fw, up) => { const y = fw.clone().normalize().negate(), z = up.clone().normalize().negate(); const x = new V3().crossVectors(y, z).normalize(); z.crossVectors(x, y).normalize(); return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
function desktopHands(dt) {
  if (P.car) { for (const s of ['L', 'R']) { D[s].pos.copy(game.head); D[s].show(false); if (D[s].item) D[s].item.visible = false; } return; } for (const s of ['L', 'R']) if (D[s].item) D[s].item.visible = true;
  const cq = camera.getWorldQuaternion(new Q4()), cp = game.head, d = P.drunk; swingT += dt; cheerT += dt; const it = D.R.item, T = performance.now() / 1000;
  const wantMouth = it && mouse.l && it.level > .02 && cheerT > 1.4 ? 1 : 0; mouthK = damp(mouthK, wantMouth, wantMouth ? 6 : 8, dt); D.R.tilt = damp(D.R.tilt || 0, wantMouth && mouthK > .85 ? clamp(1.05 + (1 - it.level) * .85, 0, 1.95) : 0, wantMouth ? 3 : 7, dt);
  for (const s of ['L', 'R']) {
    const h = D[s], sg = s === 'R' ? 1 : -1; h.kick = damp(h.kick || 0, 0, 9, dt); const bx = Math.sin(P.bob) * .010, by = Math.abs(Math.cos(P.bob)) * .010; let p, q, curl;
    const wob = new V3(Math.sin(T * 1.7 + sg) * .02, Math.cos(T * 1.3) * .015, 0).multiplyScalar(d);
    if (h.item && h.item.kind.weapon) {
      const g = h.item.kind.gun, k = h.kick, l = h.item.loading ? Math.sin(clamp(h.item.loading / h.item.kind.load) * Math.PI) : 0; h.r = 0; curl = .95;
      if (g) { p = new V3(.15 + bx * .5, -.17 - by * .5 - .10 * l + .03 * k, -.47 + .09 * k); q = gripQ(new V3(-.045, .02 + .55 * k - .9 * l, -1), new V3(.25 * l, 1, .02 + .5 * k)); } else { p = new V3(.27 + bx, -.27 - by, -.44); q = gripQ(new V3(-.45, .1, -1), new V3(.12, 1, -.25)); }
    } else if (h.item) {
      const off = h.item.kind.short ? .02 : 0; p = new V3(.23 + bx, -.235 - by + off, -.46); q = gripQ(new V3(-.35, .1, -1), new V3(.05, 1, .12)); curl = h.item.kind.grip || (h.item.kind.goods ? .92 : h.item.kind.bottle ? .82 : h.item.kind.short ? .72 : .66);
      if (cheerT < 1.4 && s === 'R' && cheerN) { const k = Math.sin(clamp(cheerT / 1.1) * Math.PI), t = cheerN.glass && cheerN.glass.visible ? cheerN.glass.getWorldPosition(new V3()).add(new V3(0, .08, 0)) : cheerN.chest(new V3()); t.sub(cp).applyQuaternion(cq.clone().invert()); if (t.length() > .62) t.setLength(.62); t.y -= .02; p.lerp(t, clamp(k * 1.05)); if (cheerT > .5 && !h.clinked) { h.clinked = true; A.play(A.CLINK, h.pos, .9); cheerN.cheers(); } } else h.clinked = false;
      // bring the rim to the lips, then tip it
      if (mouthK > .001) { const tl = D.R.tilt, up = new V3(0, Math.cos(tl), Math.sin(tl)), rim = new V3(0, -.080, -.098), k = h.item.kind, back = up.clone().multiplyScalar(-(k.bottle ? k.h - .09 : k.h * .5)).add(new V3(0, 0, -k.r).applyAxisAngle(new V3(1, 0, 0), tl)); const mp = rim.add(back); p.lerp(mp, mouthK); q.slerp(gripQ(new V3(-1, .05, -.45), up), mouthK); }
    } else {
      const guard = mouse.r ? 1 : 0; h.g = damp(h.g || 0, guard, 12, dt); const near = game.fighting || swingT < 1.2 ? 1 : 0; h.r = damp(h.r || 0, near, 6, dt); p = new V3(sg * .27 + bx, lerp(-.62, -.27, h.r) - by, -.42).lerp(new V3(sg * .115, -.10, -.30), h.g); q = gripQ(new V3(-sg * .25, .35 + h.g * .8, -1), new V3(-sg * .55, 1, 0)); curl = 1;
    }
    if (swingT < .42 && swingS === s) {
      const t = swingT, k = t < .09 ? -t / .09 * .25 : t < .19 ? (t - .09) / .10 : Math.max(0, 1 - (t - .19) / .22), bot = !!h.item, tgt = new V3(sg * .01, bot ? -.01 : -.055, -.80); p.lerp(k < 0 ? new V3(sg * .30, -.20, -.22) : tgt, Math.abs(k)); if (k > 0) q.slerp(bot ? gripQ(new V3(-.2, .1, -1), new V3(0, .15, -1)) : gripQ(new V3(0, .06, -1), new V3(-sg * .9, .45, 0)), k);
      if (t > .13 && t < .24 && !swingHit) { const dir = lookDir(new V3()), base = cp.clone(); for (let r = .55; r <= (h.item && h.item.kind.reach || 1.12) && !swingHit; r += .14) swingHit = strike(h, base.copy(cp).addScaledVector(dir, r), dir, 3.6 + Math.random(), dt); }
    }
    p.add(wob); const wp = p.applyQuaternion(cq).add(cp), wq = cq.clone().multiply(q); h.vel.copy(wp).sub(h.pos).divideScalar(Math.max(dt, .004)); h.pos.copy(wp); h.quat.copy(wq);
    h.curl = curl; h.show_ = h.item ? 1 : Math.max(h.r || 0, h.g || 0); const el = new V3(sg * .30, -.52, .02).applyQuaternion(cq).add(cp); h.pose(wp, wq, curl, el); h.show(started && !game.out);
  }
}

// ---------------------------------------------------------------- VR
const xr = { L: null, R: null }, grips = [0, 1].map((i) => { const g = renderer.xr.getControllerGrip(i); rig.add(g); const ray = renderer.xr.getController(i); rig.add(ray); g.addEventListener('connected', (e) => { const s = e.data.handedness === 'left' ? 'L' : 'R'; g.userData.s = s; xr[s] = e.data; xr['g' + s] = g; xr['r' + s] = ray; }); g.addEventListener('disconnected', () => { const s = g.userData.s; if (s) xr[s] = xr['g' + s] = null; }); return g; });
let snap = false, dash = false, stickWas = false;
function poke(h, s, b, tr) { // press things with a fingertip, or point at them and pull the trigger
  h.aimAt = null; if (P.car) return; if (!buttons.length || !W.inCity(game.head)) return; const ray = xr['r' + s], o = ray && ray.getWorldPosition(new V3()), d = ray && new V3(0, 0, -1).applyQuaternion(ray.getWorldQuaternion(new Q4())), tip = h.pos.clone().addScaledVector(new V3(0, -1, 0).applyQuaternion(h.quat), .06), t = new V3(); let best = null, bd = .1;
  for (const q of buttons) { if (Math.abs(q.pos.x - tip.x) > 3 || Math.abs(q.pos.z - tip.z) > 3 || (q.off && q.off())) continue; const dx = Math.hypot(tip.x - q.pos.x, tip.z - q.pos.z), dy = Math.abs(tip.y - q.pos.y); if (q.wall ? tip.distanceTo(q.pos) < .14 : dx < q.r * .8 && dy < .035) { if (h.poked !== q) { h.poked = q; pressButton(q); buzz(s, .7, 40); } return; } if (!h.item && o) { t.copy(q.pos).sub(o); const k = t.dot(d); if (k > .05 && k < 2.6) { const off = t.addScaledVector(d, -k).length() / Math.max(q.r, .05); if (off < 1 && off * .1 < bd) { bd = off * .1; best = q; } } } }
  if (h.poked && Math.hypot(tip.x - h.poked.pos.x, tip.z - h.poked.pos.z) + Math.abs(tip.y - h.poked.pos.y) > .10) h.poked = null; h.aimAt = best || buttons.find((q) => q.pos.distanceTo(tip) < .13 + q.r * .5) || null; if (best && tr > .6 && !h.pt) { h.pt = true; pressButton(best); buzz(s, .7, 40); } if (tr < .3) h.pt = false;
}
function vrInput(dt) {
  const L = xr.L && xr.L.gamepad, R = xr.R && xr.R.gamepad, ax = (g, i) => (g && g.axes.length > i ? g.axes[i] : 0), dz = (x) => (Math.abs(x) < .15 ? 0 : x); joy.x = dz(ax(L, 2)); joy.y = dz(ax(L, 3));
  const lx = !!(L && L.buttons[4] && L.buttons[4].pressed); if (lx && !D.L.xWas && !game.out) { if (P.car) drive.horn(); else if (crimes) { let near = null, bd = .22; for (const it of game.props) if (!it.held) for (const s of ['L', 'R']) { const q = it.kind.weapon ? it.near(D[s].pos) : it.world().clone().add(new V3(0, it.kind.h * .5, 0)).distanceTo(D[s].pos); if (q < bd) { bd = q; near = { d: it }; } } crimes.steal(near || findFocus(true)); } } D.L.xWas = lx;
  const tx = ax(R, 2); if (P.car) { snap = true; } else if (Math.abs(tx) > .7 && !snap) { snap = true; const a = -Math.sign(tx) * Math.PI / 6, h = game.head.clone(); rig.rotation.y += a; rig.updateMatrixWorld(true); const h2 = camera.getWorldPosition(new V3()); rig.position.x += h.x - h2.x; rig.position.z += h.z - h2.z; } if (Math.abs(tx) < .3) snap = false;
  const st = !!(L && L.buttons[3] && L.buttons[3].pressed); if (st && !stickWas) dash = !dash; stickWas = st; if (!joy.x && !joy.y) dash = false;
  if (week.over && [L, R].some((q) => q && q.buttons[0] && q.buttons[0].pressed)) { if (!week.left && performance.now() - (week.overAt ||= performance.now()) > 1500) { week.left = true; leave(); } } else if (week.over) week.overAt ||= performance.now();
  const ok = !!(R && R.buttons[4] && R.buttons[4].pressed); if (ok && !D.R.okWas && P.car) drive.exit(); else if (ok && !D.R.okWas) { const f = findFocus(); if (f && f.c) { drive.enter(f.c); } else if (crimes && f && f.n && f.n.cfg.cop && game.wanted) crimes.bribe(f.n); else if (crimes && f && f.n && f.n.cfg.walker && ['R', 'L'].some((s) => D[s].item && D[s].item.kind.goods && D[s].item.level > .5)) crimes.deal(f.n, D.R.item && D.R.item.kind.goods ? D.R : D.L); else if (crimes && f && f.n && ['R', 'L'].some((s) => D[s].item && D[s].item.kn === 'bouquet')) crimes.give(f.n, D.R.item && D.R.item.kn === 'bouquet' ? D.R : D.L); else if (f && f.b) pressButton(f.b); else if (f && f.n && !game.out) { if (f.n.cfg.hire && f.n.state === 'home') hire(f.n); else f.n.talkTo(); } } D.R.okWas = ok; const rl = !!(R && R.buttons[5] && R.buttons[5].pressed); if (rl) for (const s of ['L', 'R']) if (D[s].item && D[s].item.reload) D[s].item.reload();
  const T = performance.now() / 1000;
  for (const s of ['L', 'R']) {
    const h = D[s], src = xr[s], g = xr['g' + s]; h.show(!!src && !game.out); if (!src || !g) continue; g.updateWorldMatrix(true, false); const wp = g.getWorldPosition(new V3()), wq = g.getWorldQuaternion(new Q4()), d = P.drunk;
    // drunk hands arrive late and never quite where you sent them
    wp.x += Math.sin(T * 1.3 + (s === 'L' ? 2 : 0)) * .022 * d * d; wp.y += Math.cos(T * 1.1) * .016 * d * d; const k = d < .3 ? 1 : 1 - Math.exp(-lerp(60, 9, clamp((d - .3) / .8)) * dt), old = h.pos.clone(); h.pos.lerp(wp, k); h.quat.slerp(wq, k); const nv = h.pos.clone().sub(old).divideScalar(Math.max(dt, .004)); h.vel.lerp(nv, .5);
    const b = src.gamepad.buttons, sq = Math.max(b[1] ? b[1].value : 0, 0), tr = b[0] ? b[0].value : 0, gr = Math.max(sq, tr); h.cur = damp(h.cur, h.item ? (h.item.kind.weapon ? .95 : h.item.kind.grip ? h.item.kind.grip : h.item.kind.goods ? .92 : h.item.kind.bottle ? .82 : .67) : .18 + .82 * gr, 18, dt);
    poke(h, s, b, tr); if (gr > .55 && !h.was && !(h.aimAt && sq < .5)) { h.was = true; let best = null, bd = .16; for (const it of game.props) { const dd = it.kind.weapon ? it.near(h.pos) : it.world().clone().add(new V3(0, it.kind.h * .5, 0)).distanceTo(h.pos); if (dd < bd && !(it.held && it.held !== D.L && it.held !== D.R)) { bd = dd; best = it; } } if (best) grab(h, best); else for (const n of game.people) if (n.cfg.hire && n.state === 'home' && n.chest(new V3()).distanceTo(h.pos) < .38) hire(n); }
    if (h.item && h.item.kind.loot && crimes && !P.car) { const u = h.item.kind, face = h.item.world().distanceTo(game.head) < .24; if ((u.wear || u.use === 'heal') ? face : u.use && (h === D.R ? tr : tr) > .6 && sq > .4 && !h.used) { h.used = true; crimes.use(h); } if (tr < .3) h.used = false; }
    if (h.item && h.item.kind.gun && !P.car) { if (tr > .6 && (!h.trig || h.item.kind.auto)) { if (!(h.trig && !h.item.ammo)) trigger(h); h.trig = true; } if (tr < .3) h.trig = false; }
    if ((h.item && h.item.kind.gun ? sq : gr) < .3 && h.was) { h.was = false; if (h.item) { const vv = h.vel.clone().multiplyScalar(h.vel.length() > 1.4 ? 1.35 : 1); drop(h, vv, new V3().crossVectors(UP, vv).multiplyScalar(1.4)); } }
    h.curl = h.cur; h.show_ = 1; const el = new V3(s === 'R' ? .24 : -.24, -.48, .06).applyAxisAngle(UP, headYaw()).add(game.head); h.pose(h.pos, h.quat, h.cur, el);
    if (h.item && h.item.kind.gun && xr['r' + s]) { h.item.quaternion.copy(h.quat).invert().multiply(xr['r' + s].getWorldQuaternion(new Q4())); h.item.updateMatrixWorld(true); } // the barrel follows the controller's own aim, whatever the headset
    const sp = h.vel.length(); if (sp > 1.7 && h.item && h.item.kind.weapon) { const dir = h.vel.clone().normalize(), a = h.item.end('a'), b = h.item.end('b'); if (!h.whoosh && sp > 2.2) { h.whoosh = true; A.play('whoosh', h.pos, .45); } for (const f of [1, .8, .6, .4]) if (strike(h, a.clone().lerp(b, f), dir, sp * 1.4, dt)) break; } else if (sp > 1.7) { const dir = h.vel.clone().normalize(), tip = h.item ? h.item.world().clone().addScaledVector(new V3(0, 0, -1).applyQuaternion(h.quat), h.item.kind.h * .5) : h.pos.clone().addScaledVector(new V3(0, -1, 0).applyQuaternion(h.quat), .03); if (!h.whoosh && sp > 2.6) { h.whoosh = true; A.play('whoosh', h.pos, .35); } strike(h, tip, dir, sp, dt); } else if (sp < 1) h.whoosh = false;
    // a gentle bump of glasses is a toast
    if (h.item && h.item.level > .04 && !h.item.kind.goods && !h.item.kind.food) for (const n of game.all()) { const o = n.glass; if (!o || !o.visible || n.cheerT > 0) continue; const a = h.item.world().clone().addScaledVector(UP, .07), c = o.getWorldPosition(new V3()).addScaledVector(UP, .07); if (a.distanceTo(c) < .125) { A.play(A.CLINK, a, 1); buzz(s, .6, 60); n.cheers(); } else if (n.state === 'fight' && a.distanceTo(n.chest(new V3())) < .42 && sp < .6 && (n.offer = (n.offer || 0) + dt) > 1.2) { n.offer = 0; n.cheers(); } }
  }
}
const headYaw = () => { const f = lookDir(new V3()); return Math.atan2(-f.x, -f.z); };
const shade = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { D: { value: 0 }, T: { value: 0 }, hurt: { value: 0 }, lid: { value: 0 }, H: { value: new V3() } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float D,T,hurt,lid;uniform vec3 H;varying vec3 p;void main(){float e=length(p.xy)+.03*sin(atan(p.y,p.x)*3.+T);float v=smoothstep(.50,.98,e)*clamp(D*.95,0.,.96);float r=smoothstep(.25,.9,e)*hurt*.7;float l=step(.001,lid)*smoothstep(1.-lid-.12,1.-lid+.08,abs(p.y)*1.5);if(lid>.98)l=1.;float q=max(H.x,max(H.y,H.z))*(1.-l),w=q*(.05+.22*smoothstep(.2,.9,e));vec3 tc=H.x*(.5+.5*cos(T*.6+e*5.+atan(p.y,p.x)+vec3(0.,2.1,4.2)))+H.y*vec3(.55,.85,1.)+H.z*vec3(.45,.7,.1);float al=max(max(v,r),l);gl_FragColor=vec4(mix(vec3(r*.45*(1.-l),0.,0.),tc*.8,w/max(w+al,.001)),max(al,w));}' })); shade.renderOrder = 999; shade.visible = false; camera.add(shade);
async function enterVR() {
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['bounded-floor', 'layers'] }); begin(); renderer.xr.setFramebufferScaleFactor(1); await renderer.xr.setSession(s); shade.visible = true; wrist.visible = true; hudVR.visible = true;
    world.key.shadow.mapSize.set(1024, 1024); if (world.key.shadow.map) { world.key.shadow.map.dispose(); world.key.shadow.map = null; } camera.rotation.set(0, 0, 0); rig.rotation.y = P.yaw; rig.position.copy(P.pos);
    s.addEventListener('end', () => { shade.visible = false; wrist.visible = false; hudVR.visible = false; P.pos.set(game.head.x, 0, game.head.z); rig.rotation.set(0, 0, 0); });
  } catch (e) { toast('The headset refused the session: ' + e.message); }
}

// ---------------------------------------------------------------- getting drunk
let hicT = 12, heartT = 0;
function body(dt, t) {
  const take = Math.min(P.stomach, dt * (.010 + P.stomach * .085)); P.stomach -= take; P.drunk = Math.max(0, P.drunk + take - dt * .0011); P.hurtT += dt; P.zip = Math.max(0, (P.zip || 0) - dt); if (P.hurtT > 7) P.hp = Math.min(100, P.hp + dt * 4); P.hurt = damp(P.hurt, clamp((45 - P.hp) / 60), 3, dt); P.shake = damp(P.shake, 0, 6, dt);
  for (const k in P.hi) if (P.hi[k] > 0 && (P.hi[k] -= dt) <= 0) { P.hi[k] = 0; if (k === 'static') { P.crash = 12; toast('The Static wears off. You feel eighty.'); } else toast(`The ${k === 'moss' ? 'Moss' : 'Velvet'} wears off.`); }
  P.crash = Math.max(0, P.crash - dt); const hv = high('velvet'), hs = high('static'), hm = high('moss'); A.setDrag(hm);
  if (hs > .3 && P.hp >= 40) { heartT -= dt; if (heartT < 0) { heartT = .5; A.play('heart', null, .45, 1.25); } }
  hicT -= dt * (P.drunk > .45 ? 1 : 0); if (hicT < 0) { hicT = 7 + Math.random() * 16; A.play('hic', null, .55); game.shake(.10); }
  if (P.hp < 40) { heartT -= dt; if (heartT < 0) { heartT = 1.15; A.play('heart', null, .8); } }
  W.drunkU.uD.value = clamp(Math.max(P.drunk, hv * 1.0, hm * .6), 0, 1.15); W.drunkU.uT.value = t; A.setDrunkAudio(P.drunk, t);
  if (!game.out) { const nod = P.drunk > .82 ? Math.max(0, Math.sin(t * .37)) ** 14 * (P.drunk - .7) * 1.9 : 0; P.lid = damp(P.lid, clamp(nod, 0, .85), 6, dt); if (P.drunk > 1.05) passOut('drink'); }
  world.halos.forEach((s, i) => { const k = 1 + P.drunk * P.drunk * 2.4 * (1 + .15 * Math.sin(t * 1.3 + i)); s.scale.setScalar(.5 * k); s.material.opacity = .32 + .2 * P.drunk + .25 * hv; s.material.color.setHSL(hv > .01 ? (.07 + hv * .5 * (1 + Math.sin(t * .8 + i))) % 1 : .076, 1, .66); });
}
const WAKE = [{ p: [4.3, 0, 1.6], y: 1.2, t: 'on the sofa side of the room' }, { p: [-.8, 0, 3.6], y: 0, t: 'under the pool table' }, { p: [-3.3, 0, -1.3], y: 2.8, t: 'beside the bar rail' }];
const WAKE_CITY = [{ p: [21.3, 0, -2], y: -Math.PI / 2, t: 'on the pavement by the casino' }, { p: [11, 0, 24], y: Math.PI / 2, t: 'against a parked car' }];
function passOut(why, npc) {
  if (game.out) return; if (npc && npc.cfg && npc.cfg.cop) why = 'bust'; if (P.car) drive.exit(true); const lost = why === 'bust' && crimes ? crimes.bust() : 0; P.duck = false; if (why !== 'ko') game.lastHurt = [0, 0, .2, 8, null]; const street = W.outside(P.pos), town = W.inCity(P.pos), had = P.cash; game.out = true; if (!game.net.guest) clearHeat(game.net.id || 0); const guns = why === 'bust' ? game.props.filter((d) => d.kind.weapon && !d.sale && d.held && d.held.side) : []; for (const s of ['L', 'R']) if (D[s].item) drop(D[s], new V3(0, .4, 0), new V3(2, 0, 3)); A.play('thud', null, 1); for (const d of guns) game.remove(d); A.fadeAll(.06, 1.2); const t0 = performance.now(), fall = () => { const k = clamp((performance.now() - t0) / 1500); P.lid = Math.max(P.lid, k); P.fall = k * k; if (k < 1) setTimeout(fall, 16); }; fall();
  setTimeout(() => {
    const bm = bustMe(), w = why === 'bust' ? { p: [bm.x, 0, bm.z], y: bm.yaw, t: 'on the steps of the police station, without your weapons' } : town ? WAKE_CITY[Math.random() * 2 | 0] : street ? { p: [.35, 0, 6.6], y: 2.6, t: 'next to the dumpster' } : WAKE[Math.random() * WAKE.length | 0]; const title = why === 'bust' ? `${npc.cfg.name} arrested you` : why === 'ko' ? `${npc ? npc.cfg.name : 'Somebody'} knocked you out` : why === 'mix' ? 'You mixed your poisons' : 'You blacked out';
    const n = Math.round(stats.drinks * 10) / 10, b = [`${n} ${n === 1 ? 'drink' : 'drinks'}`, `${stats.ko} ${stats.ko === 1 ? 'knockout' : 'knockouts'}`, `${stats.broke} broken ${stats.broke === 1 ? 'glass' : 'glasses'}`]; if (stats.stolen) b.push(`$${stats.stolen} stolen`); if (stats.taken) b.push(`${stats.taken} ${stats.taken === 1 ? 'car' : 'cars'} taken`); if (lost) b.push(`${lost} ${lost === 1 ? 'thing' : 'things'} seized from your bag`); const keep = why === 'bust' ? Math.max(week.on ? 0 : 20, Math.round(had * .5)) : week.on ? Math.round(had * .75) : Math.max(60, Math.round(had * .75)), gone = had - keep; $('cardT').textContent = title; $('cardB').textContent = b.join(', ') + `. You come round ${w.t}` + (gone > 0 ? why === 'bust' ? `. The fine was $${gone}.` : `. Somebody took $${gone} from your pocket.` : '.'); cardMsg = [title, $('cardB').textContent]; P.keep = keep; $('card').classList.add('on');
    if (!game.net.guest) for (const q of game.people) if ((q.state === 'follow' || q.foe) && (!q.boss || q.boss.me)) q.sendHome(); else if (q.state === 'fight' && q.who.me && !q.foe) { q.say('win', 3); q.state = 'return'; q.path = null; }
    setTimeout(() => {
      P.pos.set(...w.p); W.pushOut(P.pos, .28); if (renderer.xr.isPresenting) rig.position.set(P.pos.x, 0, P.pos.z); else { P.yaw = w.y; P.pitch = 0; } P.stomach = 0; if (P.keep !== P.cash) game.pay(P.keep - P.cash); cardMsg = null; P.crash = 0; for (const k in P.hi) P.hi[k] = 0; P.drunk = why === 'ko' ? Math.min(P.drunk, .5) : .3; P.hp = 70; P.fall = 0; P.wake = 1; stats.drinks = stats.ko = stats.broke = stats.stolen = stats.taken = 0; A.fadeAll(1, 1.5); $('card').classList.remove('on'); game.out = false; P.lid = 1; game.people[0].say('close', 5); toast('Your head is pounding.'); week.passed(why);
    }, 4200);
  }, 1700);
}

// ---------------------------------------------------------------- frame
function move(dt, t) {
  if (P.car) { drive.step(dt, t); return; } const vr = renderer.xr.isPresenting; let x = joy.x, z = joy.y; if (!vr) { x += (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); z += (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); }
  const L = Math.hypot(x, z); if (L > 1) { x /= L; z /= L; } if (game.out) x = z = 0; const d = P.drunk, yaw = vr ? headYaw() : P.yaw, st = d * d * .7 * Math.sin(t * .83) * (L > .1 ? 1 : .0), a = yaw + st, run = vr ? dash : keys.ShiftLeft || (touch && L > 1.25), sp = (run ? (W.inCity(game.head) ? 4.4 : 2.7) : W.inCity(game.head) ? 1.9 : 1.55) * (1 - .3 * clamp(d - .4)) * (1 + .4 * high('static')) * (P.zip > 0 ? 1.25 : 1) * (P.crash > 0 ? .65 : 1) * (P.duck && !vr ? .55 : 1);
  const vx = (x * Math.cos(a) + z * Math.sin(a)) * sp, vz = (-x * Math.sin(a) + z * Math.cos(a)) * sp; P.vel.x = damp(P.vel.x, vx, lerp(12, 3.2, clamp(d)), dt); P.vel.z = damp(P.vel.z, vz, lerp(12, 3.2, clamp(d)), dt);
  const here = vr ? new V3(game.head.x, 0, game.head.z) : P.pos, to = here.clone(); to.x += P.vel.x * dt; to.z += P.vel.z * dt; const free = to.clone();
  for (const n of game.all()) if (n.state !== 'ko') { const ex = to.x - n.pos.x, ez = to.z - n.pos.z, e = Math.hypot(ex, ez); if (e < .42 && e > .001) { to.x = n.pos.x + ex / e * .42; to.z = n.pos.z + ez / e * .42; } }
  if (!vr || P.vel.lengthSq() > .01) W.pushOut(to, vr ? .16 : .26); else to.copy(free); const moved = Math.hypot(to.x - here.x, to.z - here.z); if (vr) { rig.position.x += to.x - here.x; rig.position.z += to.z - here.z; } P.pos.copy(vr ? new V3(to.x, 0, to.z) : to); P.stepD += moved; P.bob += moved * 4.4; if (P.stepD > .74) { P.stepD = 0; A.play(A.STEP, new V3(P.pos.x, .1, P.pos.z), P.duck ? .08 : .30); }
}
function look(dt, t) {
  if (renderer.xr.isPresenting) return; const d = P.drunk, k = d * d, sh = P.shake, n = (f, p) => Math.sin(t * f + p); P.wake = Math.max(0, (P.wake || 0) - dt * .35); const dn = Math.max(P.fall || 0, P.wake > 0 ? THREE.MathUtils.smoothstep(P.wake, 0, 1) : 0); if (P.wake > 0) P.lid = Math.max(0, P.wake * 1.4 - .4 + .2 * Math.abs(n(6, 0)) * P.wake); if (P.car && !P.fall) { drive.place(dt, sh, n); return; } P.low = damp(P.low || 0, P.duck ? 1 : 0, 9, dt);
  camera.position.set(0, 0, 0); camera.quaternion.identity(); rig.rotation.set(0, 0, 0); rig.position.set(P.pos.x, lerp(P.sit ? .92 : EYE - .66 * P.low, .22, dn) + Math.abs(Math.sin(P.bob)) * .018 + .012 * n(1.1, 0) * k, P.pos.z);
  rig.position.x += Math.cos(P.yaw) * .05 * k * n(.7, 1); rig.position.z -= Math.sin(P.yaw) * .05 * k * n(.7, 1);
  camera.rotation.set(P.pitch + k * .05 * n(.61, 2) + sh * .09 * n(43, 0), P.yaw + k * .07 * n(.47, 0) + sh * .07 * n(37, 2), k * .11 * n(.53, 1) + sh * .10 * n(31, 1) + dn * 1.25, 'YXZ');
  const fov = 70 + k * 5 * n(.71, 0); if (Math.abs(fov - camera.fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
}
let prevT = 0, hudT = 0, slowT = 0, slowN = 0, noMirror = false; const mirrorOff = [];
function mirror() { const L = city.ready && city.looks; if (!L) return; if (noMirror || !running && !city.group.visible) L.want = false; if (!mirrorOff.length) mirrorOff.push(city.ground, city.rain, L.spl, L.stm, L.cone); mirrorOff[5] = city.inside; L.mirror(scene, camera, mirrorOff); }
function slow(dt) { if (noMirror || !running || document.hidden || quality < 2) return; slowT += dt; slowN++; if (slowT > 5) { if (slowN / slowT < 27 && params.get('gfx') !== '2') { noMirror = true; } slowT = slowN = 0; } } // too slow for reflections: do without

function frame(now) {
  const t = now / 1000, dt = clamp(t - prevT, .001, .05); prevT = t; step(dt, t);
  if (post && !renderer.xr.isPresenting) { const u = post.u; u.D.value = P.drunk; u.T.value = t; u.hurt.value = P.hurt; u.lid.value = P.lid; u.velvet.value = high('velvet'); u.stat.value = high('static'); u.moss.value = high('moss'); u.lens.value = game.gore.lens; post.bloom.strength = .10 + .35 * high('velvet'); mirror(); post.composer.render(dt); slow(dt); } else { shade.material.uniforms.D.value = P.drunk; shade.material.uniforms.T.value = t; shade.material.uniforms.hurt.value = P.hurt; shade.material.uniforms.lid.value = P.lid; shade.material.uniforms.H.value.set(high('velvet'), high('static'), high('moss')); renderer.render(scene, camera); }
}
function step(dt, t) {
  if (!world) return; clock += dt; const vr = renderer.xr.isPresenting;
  if (!running && !vr) { demoT += dt; camera.position.set(0, 0, 0); rig.position.set(1.1 + Math.sin(demoT * .07) * .35, 1.55, .55); camera.rotation.set(-.06, .52 + Math.sin(demoT * .09) * .10, 0, 'YXZ'); } else { move(dt, t); look(dt, t); }
  rig.updateMatrixWorld(true); camera.updateMatrixWorld(true); game.head.setFromMatrixPosition(camera.matrixWorld); lookDir(game.look); if (P.car) drive.head(game.head); game.fighting = game.people.filter((n) => n.state === 'fight' && !n.foe).length; if (flashT > 0 && (flashT -= dt) <= 0) flash.visible = false;
  if (running || vr) { body(dt, t); if (vr) vrInput(dt); else desktopHands(dt); }
  if (W.tickStreet(dt, game) && running) A.play('door', new V3(-.05, 1.2, 4.6), .5); runCity(dt, t); if (drive) { drive.tick(dt); crimes.tick(dt, t); } if (wantWeek && city.open && running && !game.out) { wantWeek = false; week.start(week.saved()); } week.tick(dt); if (vr && P.sit) rig.position.y = -.7; const net = game.net, raw = dt; if (!net.guest) { for (const s of stock) s.tick(dt); for (const s of rack) s.tick(dt); if (city.open) { for (const s of shelf) s.tick(dt); for (const s of beers) s.tick(dt); for (const s of grocery) s.tick(dt); tickCops(dt); game.wanted = stars(net.id || 0); } dt *= 1 - .45 * Math.max(high('moss'), ...net.avatars().map((a) => (a.net ? a.net.w : 0))); } // Moss slows everyone but you
  for (const n of game.people) n.update(dt); for (const a of net.avatars()) { a.update(raw); if (a.net && a.net.c) { a.root.visible = false; for (const s of ['L', 'R']) if (a.D[s].show) a.D[s].show(false); } } for (const n of game.people) if (n.glass && n.glass.visible) n.glass.tick(dt);
  if (!net.guest) for (const s of slots) s.tick(dt); for (const d of [...game.props]) {
    if (net.on && d.own !== net.id) { d.noSpill = true; if (d.to && !d.held) { const k = 1 - Math.exp(-18 * raw); d.position.lerp(d.to.p, k); d.quaternion.slerp(d.to.q, k); d.updateMatrixWorld(true); } d.tick(raw); continue; } if (net.on) d.noSpill = false;
    stepProp(d, dt, game); if (d.parent) d.tick(dt); if (d.held && d.held.side) drinkFrom(d.held, dt); }
  if (!vr && mouse.l && D.R.item && D.R.item.kind.auto && D.R.item.ammo && !game.out) trigger(D.R);
  if (game.props.length > 28 && !net.guest) { const o = game.props.filter((d) => !d.kind.weapon && !d.kind.loot && !d.sale && !d.held && d.asleep && d.level < .05 && d.position.distanceTo(game.head) > 1.5).sort((a, b) => b.age - a.age)[0]; if (o) game.remove(o); }
  bits.tick(dt); game.gibs.tick(dt); game.gore.tick(dt, game.all()); net.tick(raw); if (vr) { wrist.position.copy(D.L.pos).addScaledVector(new V3(-1, 0, 0).applyQuaternion(D.L.quat), .055).addScaledVector(new V3(0, 1, 0).applyQuaternion(D.L.quat), .12); wrist.lookAt(game.head); wrist.tick(dt); if (hudVR) { hintT += dt; if (hintT > .15) { hintT = 0; const pt = D.R.aimAt || D.L.aimAt; hintMsg = game.out ? '' : hintText(pt ? { b: pt } : findFocus(), D.R.item || D.L.item, true); } const g = [D.R.item, D.L.item].find((i) => i && i.kind.gun); hudVR.tick(raw, camera, { cash: P.cash, stars: game.wanted, hp: Math.round(clamp(P.hp / 100) * 100) / 100, drunk: Math.round(clamp(P.drunk / 1.05) * 50) / 50, stage: stage(), bac: (P.drunk * .26).toFixed(2) + '%', hint: hintMsg, toast: toastT > 0 ? toastMsg : '', ammo: g ? (g.loading ? 'Reloading' : `${g.ammo} / ${g.kind.mag}`) : '', card: cardMsg, week: week.hud(), job: crimes ? crimes.jobText() : '', bag: crimes ? crimes.bagText() : '' }); } }
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on'); hudT += dt;
  if (hudT > .12 && running && !vr) { hudT = 0; hud(); if (crimes) { $('job').textContent = crimes.jobText(); $('speed').textContent = P.car ? Math.round(Math.abs(P.car.v) * 3.6) + ' km/h' : ''; } focus = !game.out && !P.car && findFocus(); $('hint').textContent = hintText(focus, D.R.item, false); }
}
let hintT = 0;
function hintText(f, h, vr) { if (P.car) return P.car.dmg > 100 ? 'It is on fire. Get out!' : game.wanted && Math.abs(P.car.v) < 3 ? 'Drive!' : ''; const a = hintMain(f, h, vr), b = crimes ? crimes.hint(h ? findFocus(true) : f, h, vr) : ''; return crimes && crimes.task ? b : a && b ? a + (touch || vr ? '. ' : '  ·  ') + b : a || b; }
function hintMain(f, h, vr) { // what the thing in front of you does, worded for how you are playing
  const key = vr ? 'A' : touch ? 'Use' : 'E', grab = vr ? 'Grip' : key; if (f && f.c) return `${key}: ${drive.label(f.c)}`; if (f && f.b) return `${vr ? 'Press it, or trigger' : key}: ${f.b.label()}${f.b.act === sleep || f.b.week || f.b.quiet ? '' : ` (you have $${P.cash})`}`;
  if (f && f.d) { if (!f.d.sale) return vr ? '' : `${key}: pick up the ${f.d.kind.name}`; const n = seller(f.d); return minding(n) ? `${grab}: buy the ${f.d.kind.name}, $${f.d.kind.price || PRICE} (you have $${P.cash})` : `${grab}: help yourself to the ${f.d.kind.name}`; }
  if (f && f.n && f.n.up > 0) return ''; if (f && f.n && crimes && h) { if (h.kind.goods && h.level > .5 && !h.sale && f.n.cfg.walker) return `${key}: offer them the ${h.kind.name}`; if (h.kn === 'bouquet' && f.n.state === 'home') return `${key}: give ${f.n.cfg.name === 'Passer-by' ? 'them' : f.n.cfg.name} the flowers`; } if (f && f.n && f.n.cfg.cop && game.wanted && game.wanted < 3) return `${key}: offer $${100 * game.wanted} to look away`;
  if (f && f.n) { const n = f.n, wh = week.hint(n, key); if (wh) return wh; if (n.cfg.hire && n.state === 'home') return `${key}: hire Roxy for the night, $${HIRE} (you have $${P.cash})`; if (n.state === 'fight') return h && h.level > .05 && !h.kind.goods && !h.kind.food ? (vr ? `Hold your glass out to ${n.cfg.name} for a truce` : `${key}: offer ${n.cfg.name} a truce`) : `${n.cfg.name} wants a fight`; if (n.cfg.cop && n.chase) return `${n.cfg.name} is after you`; if (n.cfg.player) return ''; if (h && h.level > .05 && !h.kind.goods && !h.kind.food && !n.cfg.bar && !n.cfg.dry) return vr ? `Tap glasses with ${n.cfg.name}` : `${key}: toast with ${n.cfg.name}`; return `${key}: talk to ${n.cfg.name}`; }
  if (h && h.kind.loot) { const u = h.kind, ck = touch ? 'Hit' : 'Click'; if (vr) return u.wear ? 'Bring it to your face to wear it' : u.use === 'heal' ? 'Bring it to your face to use it' : u.use ? 'Trigger uses it' : ''; return u.wear ? `${ck} to put it on` : u.use === 'heal' ? `${ck} to patch yourself up` : u.use === 'spray' ? `${ck} to spray a wall (${h.left} left)` : u.use === 'rocket' ? `${ck} to light it` : u.use ? `${ck} to use it` : u.hit ? `${ck} swings it` : touch ? 'Throw throws it' : 'F to throw it, Q for the bag'; }
  if (!h || vr) return ''; if (h.kind.boom) return touch ? 'Hit throws it' : 'Click throws it. Then run.'; if (h.kind.weapon) return h.kind.gun ? (h.loading ? 'Reloading' : `${h.ammo} / ${h.kind.mag}. ` + (touch ? 'Hit fires' : `${h.kind.auto ? 'Hold click to fire' : 'Click fires'}, R reloads, F throws`)) : touch ? 'Hit swings it' : 'Click swings it, F throws it';
  if (h.kind.food && h.level > .02) return (touch ? 'Hold Hit to ' : 'Hold left click to ') + (h.kind.drink ? 'drink' : 'eat') + (touch ? '' : ', F to throw');
  return h.level > .02 ? h.kind.goods ? (touch ? 'Hold Hit to take it' : 'Hold left click to take it, F to throw') : (touch ? 'Hold Hit to drink' : 'Hold left click to drink, F to throw') : 'Empty. Click to swing it, F to throw it';
}
// ---------------------------------------------------------------- the city: lights that follow you, sirens, being run over
const HALL = [[35.4, 3.0, 3.2, 0xffb070, 16, 11], [33.6, 2.1, 8.5, 0xffb070, 5, 5], [40.4, 2.1, 8.3, 0xffb070, 5, 5], [32, 2.6, -3, 0xff6048, 5, 6], [38.6, 1.95, 14.2, 0xffb070, 5, 5], [27, 2.5, 6.5, 0xffb070, 7, 7], [42.6, 3.8, 1.2, 0xffe0c0, 9, 8]], STORE = [[26.8, 2.9, 48.5, 0xe0ecff, 9, 8], [29.2, 2.9, 51.5, 0xe0ecff, 9, 8], [31.8, 2.9, 50, 0xe0ecff, 9, 8]], NIGHT = [[5.6, 2.8, -9, 0xe4fff0, 6, 8], [1.5, 2.8, -11.7, 0xe4fff0, 6, 8], [4.6, 2.8, -7.2, 0xe4fff0, 5, 6], [-1.8, 2.8, -9, 0xe4fff0, 5, 7]], ROOMS = [[4, 2.1, 12.5, 0xffc890, 3.6, 7], [.7, 2.1, 14.5, 0xffc890, 3.6, 7], [4.4, 1, 16.4, 0x5a90ff, 3, 4], [-.6, 1.1, 11.3, 0xffc890, 2, 3]];
let lit = '', cityK = 0, sirenT = 0, runOver = 0, place = 'bar';
function runCity(dt, t) {
  const h = game.head, inC = W.inCity(h), hall = inC ? (inBox(h, CASINO) ? 1 : inBox(h, SHOP) ? .4 : inBox(h, FLAT) ? .3 : inBox(h, MART) ? .35 : siteAt(h) ? .33 : 0) : 0, shop = inC ? siteAt(h) : null; cityK = damp(cityK, inC ? 1 : W.outside(h) ? clamp((h.x - 1) / 9) * .8 : 0, 2.5, dt); A.setOutside(W.street.k, cityK, hall); tickCity(dt, t, game, renderer); if (!city.open) return; if (inC) tickCasino(dt);
  const now = !inC ? 'bar' : hall === 1 ? 'hall' : hall === .4 ? 'store' : hall === .35 ? 'mart' : shop ? 'shop ' + shop.id : hall ? 'flat' : 'street', key = world.key; if (now !== place) { place = now; if (hands) hands.env(envAt(h)); if (now === 'bar') { W.lights.forEach((l) => { const u = l.userData; l.position.copy(u.p); l.color.copy(u.c); l.intensity = u.i; l.distance = u.d; }); key.position.set(.2, 3.1, -.7); key.target.position.set(0, 0, .5); key.intensity = 26; key.color.set(0xffb27a); W.shadowPlane.position.set(0, .004, 0); } if (now === 'hall' || now === 'store' || now === 'flat' || now === 'mart') W.lights.forEach((l, i) => { const q = (now === 'hall' ? HALL : now === 'flat' ? ROOMS : now === 'mart' ? NIGHT : STORE)[i]; if (!q) { l.intensity = 0; return; } l.position.set(q[0], q[1], q[2]); l.color.set(q[3]); l.intensity = q[4]; l.distance = q[5]; }); }
  if (shop && lit !== shop.id) { lit = shop.id; const cold = /volt|chemist|wash|bank|petal|toys|sports|party|bang/.test(shop.id), dim = /rose|arcade|books/.test(shop.id) ? .55 : 1; W.lights.forEach((l, i) => { const q = [[-2, -2.2], [1.6, -4.4], [-.8, -7.2]][i]; if (!q) { l.intensity = 0; return; } const [x, z] = shop.at(...q); l.position.set(x, 2.9, z); l.color.set(cold ? 0xe6efff : 0xffd0a0); l.intensity = 8 * dim; l.distance = 8; }); } if (!shop) lit = '';
  if (now === 'street') { const c = cruisers().find((q) => q.on && q.siren && Math.hypot(q.x - h.x, q.z - h.z) < 30), L = city.lamps.map((p) => [(p.x - h.x) ** 2 + (p.z - h.z) ** 2, p]).sort((a, b) => a[0] - b[0]); W.lights.forEach((l, i) => { if (i === 6 && c) { l.position.set(c.x, 1.9, c.z); l.color.set(Math.sin(t * 11) > 0 ? 0x2040ff : 0xff1808); l.intensity = 14; l.distance = 13; return; } const p = L[i]; l.position.copy(p[1]); l.color.set(0xffa860); l.intensity = 20; l.distance = 13; }); }
  if (now !== 'bar') { const st = now === 'street', y = st ? 5.3 : now === 'hall' ? 4.2 : 2.7; key.position.set(h.x + 1.1, y, h.z + .9); key.target.position.set(h.x + .2 * game.look.x, 0, h.z + .2 * game.look.z); key.intensity = st ? 26 : now === 'hall' ? 42 : 24; key.color.set(st ? 0xffb27a : now === 'hall' ? 0xffc890 : 0xe6f0ff); W.shadowPlane.position.set(h.x, .012, h.z); }
  sirenT -= dt; const s = cruisers().find((q) => q.on && q.siren); if (s && sirenT < 0) { sirenT = 3.7; A.play('siren', new V3(s.x, 1.2, s.z), 3.2); }
  runOver -= dt; if (inC && running && !P.car && !game.out && runOver < 0) for (const c of cars) if (c.on && !c.park && Math.abs(c.v) > 2.2 && h.x > c.box.a.x - .2 && h.x < c.box.b.x + .2 && h.z > c.box.a.z - .2 && h.z < c.box.b.z + .2) { runOver = 1.2; const d = new V3(Math.sin(c.yaw), 0, Math.cos(c.yaw)).multiplyScalar(Math.sign(c.v)); P.vel.addScaledVector(d, Math.abs(c.v) * .8); game.hurtPlayer(Math.abs(c.v) * 6, d, { cfg: { name: c.cop ? 'A police car' : 'A speeding car', player: true } }, h, {}); break; }
}
async function openCity() { // the rest of the world loads while you are already drinking
  try { await Promise.all([loadCity(scene, renderer), loadWeapons('data/weapons2.glb'), A.loadMore().catch((e) => console.warn('city sound is off:', e))]); makeCasino(game); buttons.push({ pos: new V3(.3, .62, 10.15), r: .5, t: 0, label: () => (week.on ? `go to bed and end night ${week.state().night}` : 'sleep it off'), act: sleep }); const crowd = await loadCrowd(game); game.people.push(...crowd); crimes = makeCrimes({ game, P, D, stats, bits, tell: toast, look: lookDir, drive: { cars: () => cars, near: () => drive.near(), scrap: (c) => drive.scrap(c), paint: (c) => drive.paint(c), last: () => drive.last(), colour: (c) => drive.colour(c) }, week, scene, takeMouse: () => touch }); drive = makeDrive({ game, P, D, stats, tell: toast, rig, camera, scene, crimes, bits, vr: () => renderer.xr.isPresenting, input: { touch: () => touch, buzz: (k) => { buzz('L', k, 80); buzz('R', k, 80); }, get() { const L = xr.L && xr.L.gamepad, R = xr.R && xr.R.gamepad; if (renderer.xr.isPresenting) return { gas: (R && R.buttons[0] ? R.buttons[0].value : 0) - (L && L.buttons[0] ? L.buttons[0].value : 0), steer: -joy.x, hand: !!(R && R.buttons[1] && R.buttons[1].value > .7) }; const k = (a, b) => (keys[a] || keys[b] ? 1 : 0); return { gas: clamp(k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') - joy.y * 1.2, -1, 1), steer: clamp(k('KeyA', 'ArrowLeft') - k('KeyD', 'ArrowRight') - joy.x, -1, 1), hand: !!keys.Space }; } } }); wheels.drive = { loosen, chase: drive.chase }; wheels.inCar = (p) => (p.me ? !!P.car : !!(p.net && p.net.c)); wheels.speed = (p) => (p.me ? (P.car ? P.car.v : 0) : p.net && p.net.c ? p.net.c[4] : 0); game.jack = drive.jacked; window.LR.crimes = crimes; window.LR.drive = drive; window.LR.sites = SITES; if (game.net.guest) for (const n of crowd) n.puppet(); for (const n of crowd) { game.light(n); if (Math.hypot(n.pos.x - game.head.x, n.pos.z - game.head.z) > 30) n.root.visible = n.blob.visible = false; } city.open = W.gate.open = true; window.LR.city = city; window.LR.tables = tables; window.LR.shelf = shelf; if (running && !wantWeek) toast('The gate at the end of the alley is open.'); } catch (e) { console.error('the city stayed shut:', e); }
}
// ---------------------------------------------------------------- playing together
const room = cleanCode(params.get('room')); 
const me = () => { const name = $('mpName').value.trim().slice(0, 16) || 'Stranger', look = +(document.querySelector('[name=look]:checked') || { value: 0 }).value; try { localStorage.lrName = name; localStorage.lrLook = look; } catch (e) { /* private mode */ } return { name, look }; };
function mpUi(s) {
  const n = game.net, t = { open: 'Your room is open. Send the link, then start playing.', looking: 'Looking for the room...', joined: 'You\'re in. Start playing when you like.', offline: 'Can\'t reach the matchmaking service from here. Rooms need the game\'s own website, not a preview.', nobody: 'Nobody answered. Check the code, and that the host still has the game open.', full: 'That room is full.', version: 'The host has a different version of the game. Reload both pages.', blocked: 'Found the room but could not connect directly. One of your networks blocks it. Try the same Wi-Fi, or a phone hotspot.', ended: 'The host left. You are playing alone now.' }[s];
  if (t) { $('mpS').textContent = t; if (running && s !== 'joined' && s !== 'ended') toast(t); } if (n.on) $('mpWho').textContent = 'In the bar: ' + n.names().join(', '); if (/offline|nobody|full|version|blocked|ended/.test(s)) { $('mpHost').disabled = $('mpJoin').disabled = false; } if (s === 'open') { $('mpLink').hidden = false; }
}
function mpStart(host, code) { if (game.net.lines) for (const l of game.net.lines) l.close(); if (game.net.kn) clearInterval(game.net.kn); $('mpHost').disabled = $('mpJoin').disabled = true; $('mpS').textContent = 'Connecting...'; $('mpCode').value = code; $('mpUrl').value = location.origin + location.pathname + '?room=' + code + (LOW ? '&low' : ''); game.net.open(code, host, me()).catch((e) => { $('mpS').textContent = 'Rooms need a secure (https) page. ' + e.message; }); }
$('mpHost').addEventListener('click', () => mpStart(true, newCode())); $('mpJoin').addEventListener('click', () => { const c = cleanCode($('mpCode').value); if (c.length === 6) mpStart(false, c); else $('mpS').textContent = 'A room code has six letters and numbers.'; });
$('mpCopy').addEventListener('click', () => { const u = $('mpUrl'); u.select(); (navigator.clipboard ? navigator.clipboard.writeText(u.value) : Promise.reject()).catch(() => document.execCommand('copy')).then(() => { $('mpCopy').textContent = 'Copied'; }); });
try { if (localStorage.lrName) $('mpName').value = localStorage.lrName; const l = document.querySelector(`[name=look][value="${+localStorage.lrLook || 0}"]`); if (l) l.checked = true; } catch (e) { /* private mode */ }
if (room) { $('mp').open = true; $('mpCode').value = room; $('mpS').textContent = 'You have an invite. Pick a name and press Join.'; }

const weekMode = () => { const r = document.querySelector('[name=mode]:checked'); return !!r && r.value === 'week' && !game.net.on; };
function begin() { if (weekMode() && !week.on && !wantWeek) { wantWeek = true; $('mpHost').disabled = $('mpJoin').disabled = true; if (!city.open) toast('The week starts when the city has loaded.'); } if (!started) { started = true; stats.t0 = performance.now(); setTimeout(() => game.people[0].say('greet', 1), 1800); } running = true; document.body.classList.add('playing'); $('cross').classList.add('on'); A.startAmbience(scene); }
$('play').addEventListener('click', () => { begin(); if (!matchMedia('(pointer:coarse)').matches) tryLock(); else { touch = true; document.body.classList.add('touch'); } });
{ const s = week.saved(); if (s) $('weekGo').textContent = `Seven nights: carry on from night ${s.S.night}`; }
$('vr').addEventListener('click', () => { A.startAmbience(scene); enterVR(); });
$('gfx').value = quality; $('gfx').addEventListener('change', (e) => setQuality(+e.target.value));
addEventListener('resize', () => { if (renderer.xr.isPresenting) return; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); if (post) post.size(innerWidth, innerHeight, PR); });

// ---------------------------------------------------------------- load
(async () => {
  // some embeds block fetch() of blob: URLs, which the glTF loader's fast path needs; fall back to <img>
  try { const u = URL.createObjectURL(new Blob(['x'])); await fetch(u); URL.revokeObjectURL(u); } catch (e) { window.createImageBitmap = undefined; }
  const got = {}, total = 36e6, bar = (u, n) => { got[u] = n; const s = Object.values(got).reduce((a, b) => a + b, 0); $('load').style.width = Math.min(99, s / total * 100) + '%'; $('loadT').textContent = `Opening the bar, ${(s / 1e6).toFixed(0)} MB`; };
  try {
    const xrOK = navigator.xr && await navigator.xr.isSessionSupported('immersive-vr').catch(() => false); $('vr').hidden = !xrOK; $('novr').hidden = !!xrOK;
    const [w] = await Promise.all([W.loadWorld(scene, renderer, bar), loadAnims(), A.loadAudio().catch((e) => { console.warn('sound is off:', e); })]); world = w; game.blobTex = W.softDot('rgba(0,0,0,1)', .35);
    const lt = w.labels.clone(); lt.wrapS = THREE.RepeatWrapping; lt.repeat.set(2 / 6, 1); lt.offset.set(5 / 6, 0); lt.needsUpdate = true; game.labelMat = new THREE.MeshStandardMaterial({ map: lt, roughness: .7 }); game.labelMat.onBeforeCompile = W.woozy;
    bits = new Bits(scene); game.gore = new Gore(scene, bits); game.gibs = new Gibs(scene, game); await loadWeapons(); flash.material.map = w.dot; hands = await loadHands(scene, game.gore.knuckles); D.L = hands.L; D.R = hands.R; D.L.show(false); D.R.show(false); scene.add(wrist); hudVR = makeHud(scene);
    game.people = await loadPeople(game, bar); for (const s of slots) s.fill();
    for (const [k, x, y, z, l] of [['bottle', 1.05, W.HT.y + .003, 2.22, .6], ['bottle', 4.05, W.T1.y + .003, -.72, .9], ['bottle', -4.75, W.T2.y + .003, .75, .4], ['lager', 4.1, .483, 2.85, .15], ['bottle', 1.95, W.BAR.top, -2.4, .7], ['rye', -3.75, W.BAR.top, -2.5, .1]]) game.spawn(k, new V3(x, y, z), l);
    $('load').style.width = '100%'; $('loadT').textContent = ''; document.body.classList.add('ready'); $('play').disabled = $('vr').disabled = $('mpHost').disabled = $('mpJoin').disabled = false; renderer.setAnimationLoop(frame); window.LR.ready = true; if (!params.has('nocity')) openCity();
  } catch (e) { console.error(e); $('loadT').textContent = 'The bar would not open: ' + e.message; }
})();
window.LR.cars = cars; window.LR.week = week; window.LR.heat = heat; window.LR.buttons = buttons; window.LR.hudVR = () => hudVR; window.LR.passOut = passOut; window.LR.frame = frame; window.LR.step = step; window.LR.D = D; window.LR.renderer = renderer; window.LR.press = press; window.LR.release = release; window.LR.useKey = useKey; window.LR.focus = findFocus; window.LR.keys = keys; window.LR.hint = (vr) => hintText(P.car ? null : findFocus(), D.R.item, vr); window.LR.begin = begin; window.LR.camera = camera;
