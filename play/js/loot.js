// Everything on the shelves of the city's shops: what it is, what it costs, what it is good for once it is in your hand.
import * as THREE from 'three';
import * as W from './world.js';
import { KINDS, FOOD, MAKE } from './props.js';
const V3 = THREE.Vector3;
// name, price, extras. wear: goes on you. frag: breaks. hit: how hard it lands when you swing it. use: what a click does
const T = {
  teddy: ['teddy bear', 25], dino1: ['toy dinosaur', 15], dino2: ['toy raptor', 15], dino3: ['toy stegosaurus', 15], taxi: ['toy taxi', 10], firetruck: ['toy fire engine', 14], horse: ['toy horse', 12], lion: ['toy lion', 12], train: ['toy train', 24],
  loafer: ['pair of loafers', 60], sneaker: ['pair of sneakers', 70], boot: ['pair of boots', 80], hat: ['hat', 35, { wear: 'hat' }], sunhat: ['sun hat', 30, { wear: 'hat' }], cap: ['cap', 20, { wear: 'hat' }], shades: ['sunglasses', 40, { wear: 'hat' }],
  jacket1: ['jacket', 110, { wear: 'coat' }], jacket2: ['jacket', 130, { wear: 'coat' }], jacket3: ['coat', 150, { wear: 'coat' }], jacket4: ['coat', 160, { wear: 'coat' }],
  mask1: ['clown mask', 20, { wear: 'mask' }], mask2: ['hockey mask', 25, { wear: 'mask' }], mask3: ['cat mask', 20, { wear: 'mask' }],
  hammer: ['hammer', 12, { hit: 34, blunt: true }], torch: ['torch', 15, { hit: 20 }], tape: ['roll of tape', 4], drill: ['drill', 90, { hit: 24, blunt: true }], picks: ['set of lock picks', 40], spray1: ['spray can', 8, { use: 'spray' }], spray2: ['spray can', 8, { use: 'spray' }],
  clock: ['clock', 20, { frag: true }], toaster: ['toaster', 30, { hit: 22 }], mug: ['mug', 6, { frag: true }], pot1: ['pot plant', 12, { frag: true }], pot2: ['pot plant', 14, { frag: true }], vase: ['vase', 45, { frag: true }], pan: ['frying pan', 20, { hit: 34, blunt: true }], basket: ['basket', 10], painting: ['painting', 400], trophy: ['trophy', 30, { hit: 30 }],
  phone: ['phone', 400], laptop: ['laptop', 900], camera: ['camera', 350, { use: 'camera' }], headph: ['headphones', 120], radio: ['radio', 45], console: ['games console', 300],
  watch: ['watch', 280], ring: ['diamond ring', 900], necklace: ['necklace', 1400], goldbar: ['gold bar', 2000, { hit: 30 }], cash: ['stack of banknotes', 0, { money: 250 }], wallet: ['wallet', 0, { money: 45 }],
  guitar: ['guitar', 350, { hit: 38, use: 'guitar' }], record: ['record', 20, { frag: true }], book1: ['novel', 12, { use: 'read' }], book2: ['book of poems', 14, { use: 'read' }], book3: ['true crime book', 12, { use: 'read' }], bouquet: ['bouquet', 18],
  firstaid: ['first aid kit', 30, { use: 'heal', hp: 100 }], pills: ['painkillers', 12, { use: 'heal', hp: 35 }], perfume: ['perfume', 60, { frag: true }], firework: ['rocket', 15, { use: 'rocket' }], dumb: ['dumbbell', 25, { hit: 36, blunt: true }], ball: ['ball', 15],
};
const EAT = { // name, price, bites, health
  bagel: ['bagel', 3, 3, 16], donut1: ['doughnut', 3, 3, 12], donut2: ['chocolate doughnut', 3, 3, 12], croiss: ['croissant', 4, 3, 16], bread: ['loaf of bread', 5, 5, 24], pie: ['cherry pie', 9, 5, 36], pizza: ['pizza', 12, 6, 60], burger: ['burger', 8, 4, 45], hotdog: ['hot dog', 6, 3, 30],
};
export const LOOT = {}; for (const k in T) KINDS[k] = LOOT[k] = { loot: true, h: .1, r: .06, abv: 0, full: 0, foam: 0, col: 0x888888, name: T[k][0], price: T[k][1], ...T[k][2] };
for (const k in EAT) { const [name, price, bites, hp] = EAT[k]; KINDS[k] = FOOD[k] = { name, price, bites, hp, line: .4, h: .06, r: .05, grip: .6, food: true, abv: 0, full: 1, foam: 0, col: 0xc9a060 }; }

const models = {}, M4 = new THREE.Matrix4();
export const model = (k) => { const g = new THREE.Group(); if (models[k]) g.add(models[k].clone()); return g; };
export function takeModels(scene, env) { // pulls the goods out of the shops' file
  scene.updateMatrixWorld(true);
  for (const k of [...Object.keys(T), ...Object.keys(EAT)]) {
    const o = scene.getObjectByName(k); if (!o) continue; o.removeFromParent(); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), K = KINDS[k];
    K.h = Math.max(.02, b.max.y); K.r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2; models[k] = o;
    o.traverse((m) => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.material = liveMat(m.material, env); });
    if (EAT[k]) MAKE[k] = () => { const L = []; o.traverse((m) => { if (m.isMesh) { const g = m.geometry.clone(); for (const a of ['position', 'normal']) { const s = g.attributes[a], f = new Float32Array(s.count * 3), v = new V3(); for (let i = 0; i < s.count; i++) { v.fromBufferAttribute(s, i); f.set([v.x, v.y, v.z], i * 3); } g.setAttribute(a, new THREE.BufferAttribute(f, 3)); } g.applyMatrix4(M4.copy(m.matrixWorld)); L.push([g, m.material]); } }); return L; };
  }
}
const live = new Map(); // one lit material for each shared one
function liveMat(m, env) { if (!live.has(m.name)) { const n = m.name === 'v_glow' ? new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2, 2, 2) }) : m.clone(); n.onBeforeCompile = W.woozy; if (env && n.isMeshStandardMaterial) { n.envMap = env; n.envMapIntensity = .9; } live.set(m.name, n); } return live.get(m.name); }

export class Loot extends THREE.Group {
  constructor(kn, game) {
    super(); this.kn = kn; this.kind = KINDS[kn]; this.game = game; this.add(model(kn)); this.level = this.flow = 0; this.vel = new V3(); this.spin = new V3(); this.last = new V3(); this.wp = new V3(); this.held = null; this.asleep = true; this.age = 0; this.sale = false; this.liq = { material: { dispose() {} } }; this.left = this.kind.use === 'spray' ? 24 : 0;
  }
  world() { return this.getWorldPosition(this.wp); }
  lip(o) { return this.localToWorld(o.set(0, this.kind.h * .5, 0)); }
  tick(dt) { this.age += dt; this.world(); this.flow = 0; }
}
