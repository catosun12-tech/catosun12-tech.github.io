// What the shops look like: 24 rooms in one file, each with its own light map. Only the ones near you are drawn; the rest show a picture in the window.
import { release } from './slim.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as W from './world.js';
import { SITES, siteAt } from './sites.js';
import { takeModels } from './loot.js';
const V3 = THREE.Vector3; let shops = null, cards = [];
export const info = {}; // what each room holds: colliders, goods, things to press
export async function loadInfo() { Object.assign(info, await (await fetch('data/stores.json')).json()); }
export function storeColliders(C) {
  for (const s of SITES) {
    for (const [x0, x1, y0, y1, z0, z1, n] of info[s.id].col) { const b = s.box(x0, x1, z0, z1); C(b.x0, b.x1, y0, y1, b.z0, b.z1, n); }
    for (const [x0, x1, z0, z1] of [[-4, -3.96, -9, 0], [3.96, 4, -9, 0], [-4, 4, -9, -8.96]]) { const b = s.box(x0, x1, z0, z1); C(b.x0, b.x1, 0, 3.4, b.z0, b.z1, 'bld'); }
  }
}
export function fetchStores() { const gl = new GLTFLoader(), tl = new THREE.TextureLoader(); gl.setMeshoptDecoder(MeshoptDecoder); return Promise.all([gl.loadAsync('data/stores.glb'), Promise.all(SITES.map((s) => tl.loadAsync(`data/shops/${s.id}.jpg`)))]); }
export function loadStores([g, lms], scene, renderer, city, shotAt) {
  const an = Math.min(8, renderer.capabilities.getMaxAnisotropy()); shops = {};
  g.scene.updateMatrixWorld(true); const root = city.stores = new THREE.Group();
  SITES.forEach((s, i) => {
    const o = g.scene.getObjectByName('st_' + s.id), G = new THREE.Group(), lm = lms[i], mats = []; lm.flipY = false; lm.generateMipmaps = false; lm.minFilter = THREE.LinearFilter; lm.userData = { range: { arcade: 17, rose: 14, iron: 14, nine: 14, volt: 14, hardware: 13, books: 13, halo: 13, liquor: 13, party: 13, bail: 13, lowe: 13 }[s.id] || 11, occ: .3 };
    o.removeFromParent(); G.add(o); G.position.set(s.ox, 0, s.oz); G.rotation.y = s.rot; root.add(G);
    o.traverse((m) => { if (!m.isMesh) return; const n = m.material.name; if (n === 'v_glow') { m.material = GLOW; return; } if (n === 'gfxe') { m.material = GFX(m.material); return; } const c = m.material = m.material.clone(); for (const k of ['map', 'normalMap', 'roughnessMap']) if (c[k]) c[k].anisotropy = an; c.aoMap = null; c.name = n; W.patchStatic(c, lm); mats.push(c); });
    const gl = info[s.id].glass.map(([x0, x1, d0, d1, y, flat]) => (flat ? new THREE.PlaneGeometry(x1 - x0, d1 - d0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y + .004, -(d0 + d1) / 2) : new THREE.PlaneGeometry(x1 - x0, d1 - d0).translate((x0 + x1) / 2, (d0 + d1) / 2, y))); for (const q of gl) { const p = new THREE.Mesh(q, PANE()); p.renderOrder = 3; G.add(p); }
    G.updateMatrixWorld(true); G.traverse((m) => { m.matrixAutoUpdate = false; }); shops[s.id] = { G, lm, mats, s, seen: 0 };
  });
  scene.add(root);
  // four rooms stand in for all of them in reflections: warm, cold, marble, workshop
  const E = {}, near = { pawn: ['pawn', 'liquor', 'bakery', 'books', 'lowe', 'bail', 'thread'], volt: ['volt', 'chemist', 'wash', 'petal', 'toys', 'party', 'sports', 'bang', 'diner', 'pizza'], bank: ['bank', 'halo'], nine: ['nine', 'iron', 'hardware', 'arcade', 'rose'] };
  for (const k in near) { const s = SITES.find((q) => q.id === k), [x, z] = s.at(.8, -3.4); E[k] = shotAt(x, 1.6, z, [shops[k].G]); for (const id of near[k]) { shops[id].env = E[k]; for (const m of shops[id].mats) m.envMap = E[k]; } }
  city.envOf = (s) => shops[s.id].env; takeModels(g.scene, E.volt); pictures(renderer, root);
  for (const k in shops) { shops[k].G.visible = false; }
  for (const k in shops) release(shops[k].G); city.shops = shops;
}
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.2, 2.2, 2.2) }); GLOW.onBeforeCompile = W.woozy;
let gfxM = null, paneM = null; const GFX = (m) => { if (!gfxM) { gfxM = new THREE.MeshBasicMaterial({ map: m.emissiveMap || m.map, color: new THREE.Color(1.1, 1.1, 1.1) }); gfxM.onBeforeCompile = W.woozy; } return gfxM; }, PANE = () => (paneM ||= W.glassMat(0xcfe0ff, .05));
function pictures(renderer, root) { // photograph each front from across the street
  const cw = 256, ch = 132, rt = new THREE.WebGLRenderTarget(1024, 1024, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, type: THREE.HalfFloatType }), sc = new THREE.Scene(); sc.background = new THREE.Color(.01, .011, .016); const back = root.parent; sc.add(root); const auto = renderer.autoClear, tm = renderer.toneMapping, sh = renderer.shadowMap.autoUpdate; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.autoUpdate = false;
  const mat = new THREE.MeshBasicMaterial({ map: rt.texture }); mat.onBeforeCompile = W.woozy; const all = Object.values(shops);
  all.forEach((q) => { q.G.visible = false; }); all.forEach((q, i) => {
    const s = q.s, cam = new THREE.PerspectiveCamera(2 * Math.atan(2.06 / 13) * 57.2958, 8 / 4.12, 1, 40), [cx, cz] = s.at(0, 13), [tx, tz] = s.at(0, 0); cam.position.set(cx, 2.05, cz); cam.lookAt(tx, 2.05, tz); cam.updateMatrixWorld(true); const X = (i % 4) * cw, Y = (i / 4 | 0) * ch; rt.viewport.set(X, Y, cw, ch); rt.scissor.set(X, Y, cw, ch); rt.scissorTest = true; q.G.visible = true; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); q.G.visible = false;
    const g = new THREE.PlaneGeometry(8, 4.12).translate(0, 2.05, .02), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (X + 1 + uv.getX(k) * (cw - 2)) / 1024, (Y + 1 + uv.getY(k) * (ch - 2)) / 1024); const m = new THREE.Mesh(g, mat); m.position.set(s.ox, 0, s.oz); m.rotation.y = s.rot; m.updateMatrixWorld(true); m.matrixAutoUpdate = false; q.card = m; cards.push(m);
  });
  renderer.setRenderTarget(null); renderer.toneMapping = tm; renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sh; for (const m of cards) root.add(m); back.add(root);
}
export function tickStores(h, inC, max, far) { // max rooms at once, and how far away a room is still worth drawing
  if (!shops) return; const here = siteAt(h), L = []; for (const k in shops) { const q = shops[k], s = q.s, d = (h.x - s.ox) * s.nx + (h.z - s.oz) * s.nz, r = Math.hypot(h.x - s.ox, h.z - s.oz); q.r = s === here ? 0 : r; if (inC && (s === here || (d > -.3 && r < far * (here ? .8 : 1)))) L.push(q); else q.on = false; }
  L.sort((a, b) => a.r - b.r).forEach((q, i) => { q.on = i < max; });
  for (const k in shops) { const q = shops[k]; q.G.visible = !!q.on; if (q.card) q.card.visible = inC && !q.on; if (q.on) q.seen = 0; else if (q.seen++ === 900) q.lm.dispose(); } // light maps leave the graphics card again after a while
}
