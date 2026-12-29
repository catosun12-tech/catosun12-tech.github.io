// The room: baked lightmaps, image-based reflections, colliders, shelf bottles, path grid.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export const drunkU = { uD: { value: 0 }, uT: { value: 0 } };
const V3 = THREE.Vector3;
// The whole room breathes a little when you are drunk. Runs in the vertex shader, so it works in the headset too.
export function woozy(sh) {
  sh.uniforms.uD = drunkU.uD; sh.uniforms.uT = drunkU.uT;
  sh.vertexShader = 'uniform float uD;uniform float uT;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { float k = uD*uD*.045*smoothstep(.5,3.,length(mvPosition.xyz));
      mvPosition.xyz += k*vec3(sin(mvPosition.y*1.7+uT*1.1),sin(mvPosition.x*1.3+uT*.9),0.)*length(mvPosition.xyz)*.35; gl_Position = projectionMatrix*mvPosition; }`);
}
const noLights = (s) => s.replace(/NUM_(DIR|POINT|SPOT|RECT_AREA|HEMI)_LIGHTS/g, '0');
export function patchStatic(m, lm) {
  m.lightMap = lm; lm.channel = 1; m.lightMapIntensity = 1;
  m.onBeforeCompile = (sh) => {
    woozy(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <lights_fragment_begin>', noLights(THREE.ShaderChunk.lights_fragment_begin))
      .replace('#include <lights_fragment_maps>', `
        vec3 lmT = texture2D( lightMap, vLightMapUv ).rgb; vec3 lmE = lmT*lmT*LMR*3.14159;
        float bump = 1.;
        #ifdef USE_NORMALMAP
          float a0 = dot(getIBLIrradiance(normal),vec3(.33)), a1 = dot(getIBLIrradiance(nonPerturbedNormal),vec3(.33));
          bump = clamp(a0/max(a1,1e-4),.45,1.7);
        #endif
        irradiance += lmE*bump;
        float occ = mix(clamp(dot(lmE,vec3(.33))*1.6+${(lm.userData.occ || .12).toFixed(2)},0.,1.),1.,metalnessFactor);
        radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness )*occ;
      `).replace('void main() {', `#define LMR ${lm.userData.range.toFixed(3)}\nvoid main() {`);
  };
  m.customProgramCacheKey = () => 'static' + lm.userData.range;
}
export function glassMat(tint = 0xffffff, base = .04) {
  const m = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: .04, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true, envMapIntensity: .75 });
  const c = new THREE.Color(tint);
  m.onBeforeCompile = (sh) => {
    woozy(sh); sh.uniforms.tint = { value: c };
    sh.fragmentShader = 'uniform vec3 tint;\n' + sh.fragmentShader.replace('#include <premultiplied_alpha_fragment>', '')
      .replace('#include <opaque_fragment>', `float fr = pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5);
        gl_FragColor = vec4(outgoingLight*(1.+2.*fr)+tint*(.002+.022*fr), clamp(${base.toFixed(2)}+.38*fr,0.,.9));`);
  };
  m.customProgramCacheKey = () => 'glass' + base; return m;
}

export const colliders = []; // AABBs {a:Vector3 min, b:Vector3 max}
export const addCollider = (x0, x1, y0, y1, z0, z1, name = '') => { const c = { a: new V3(x0, y0, z0), b: new V3(x1, y1, z1), name }; colliders.push(c); return c; };
const C = addCollider;
export const ROOM = { x: 6, z: 4.5, h: 3.2 };
export const BAR = { top: 1.085, x0: -4.25, x1: 2.45, z0: -2.85, z1: -2.1 };
export const T1 = new V3(3.9, .75, -.9), T2 = new V3(-4.6, .75, .6), HT = new V3(.9, 1.08, 2.35), POOL = new V3(-2.7, .8, 2.75);
export const ALLEY = { x0: -5, x1: 8, z1: 8.4 }, DOOR = { x0: -.6, x1: .5, z: 4.585 };
export const outside = (p) => p.z > 4.6 || p.x > 6.3 || p.z < -5.2, inCity = (p) => p.x > 8 || p.z > 9 || p.z < -5.2 || (p.x > 6.3 && (p.z < 4.6 || p.z > 8.5));
export const gate = { open: false, a: 0, L: null, R: null, c: null }; let bounds = null;
export const movers = []; // boxes that drive around
// colliders by 4 m square, so a big city costs no more than a small room
const NS = 4, NX = 50, NZ = 48, NX0 = -12, NZ0 = -88, NONE = []; let cells = null;
export function rebuildNear() { cells = Array.from({ length: NX * NZ }, () => []); for (const c of colliders) { const i0 = Math.floor((c.a.x - 1.1 - NX0) / NS), i1 = Math.floor((c.b.x + 1.1 - NX0) / NS), j0 = Math.floor((c.a.z - 1.1 - NZ0) / NS), j1 = Math.floor((c.b.z + 1.1 - NZ0) / NS); for (let j = Math.max(0, j0); j <= Math.min(NZ - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(NX - 1, i1); i++) cells[j * NX + i].push(c); } }
export const near = (p) => { const i = Math.floor((p.x - NX0) / NS), j = Math.floor((p.z - NZ0) / NS); return i < 0 || j < 0 || i >= NX || j >= NZ ? NONE : cells[j * NX + i]; };
let doorC;
function buildColliders() {
  C(6, 8, 0, 9, 4.45, 4.72, 'wall'); C(-5.6, 8, 0, 9, 8.4, 9, 'back'); C(-5.6, -5, 0, 9, 4.6, 9, 'back'); gate.c = C(4.52, 4.68, 0, 2.6, 4.6, 8.5, 'gate'); C(4.6, 6.44, 0, 2.4, 4.72, 4.80, 'leaf'); C(4.6, 6.44, 0, 2.4, 8.32, 8.4, 'leaf');
  C(-6, DOOR.x0, 0, 5, 4.45, 4.72, 'wall'); C(DOOR.x1, 6, 0, 5, 4.45, 4.72, 'wall'); C(DOOR.x0, DOOR.x1, 2.25, 5, 4.45, 4.72, 'wall');
  C(DOOR.x0, DOOR.x1, 0, 2.25, 4.55, 4.62, 'door'); doorC = colliders.at(-1);
  C(-.98, -.26, 0, .842, 7.59, 8.13, 'crate'); C(-3.06, -2.44, 0, .42, 7.79, 8.31, 'crate'); C(-3.6, -3.06, 0, .32, 7.85, 8.3, 'box'); C(1.31, 3.29, 0, 1.24, 7.36, 8.34, 'dumpster'); C(-4.4, -2.6, 0, .785, 4.92, 5.42, 'table'); C(.5, 1.31, 0, .45, 7.7, 8.4, 'bags'); C(3.29, 3.9, 0, .45, 7.7, 8.4, 'bags'); C(-5, -3.8, 0, .45, 7.1, 8.4, 'bags');
  C(BAR.x0 - .05, BAR.x1 + .05, 0, 1.08, BAR.z0, BAR.z1, 'bar'); C(-4.25, 2.65, 0, .96, -4.5, -3.93, 'back');
  C(2.45, 3.02, 0, 1.06, -2.85, -2.23, 'flap'); C(2.9, 3.8, 0, 2.2, -4.5, -3.75, 'fridge'); C(-6, -5.4, 0, 1.6, -1.7, -.8, 'juke');
  C(POOL.x - 1.26, POOL.x + 1.26, 0, .795, POOL.z - .74, POOL.z + .74, 'pool'); C(4.85, 6, 0, .48, 1.85, 4.1, 'sofa'); C(5.6, 6, .48, .8, 1.85, 4.1, 'sofaback');
  for (const [t, r] of [[T1, .4], [T2, .4], [HT, .32], [new V3(4.15, .48, 2.95), .34]]) C(t.x - r, t.x + r, t.y - .04, t.y, t.z - r, t.z + r, 'table'), C(t.x - .12, t.x + .12, 0, t.y - .04, t.z - .12, t.z + .12, 'leg');
  for (const [x, y] of [[-3.7, 1.62], [-2.75, 1.62], [.55, 1.62], [1.5, 1.62]]) C(x - .17, x + .17, .7, .8, -y - .17, -y + .17, 'stool');
  for (const [t, an] of [[T1, [.2, 2.3, 4.4]], [T2, [.9, 3.3, 5.3]]]) for (const a of an) { const x = t.x + .68 * Math.cos(a), z = t.z - .68 * Math.sin(a); C(x - .2, x + .2, .3, .48, z - .2, z + .2, 'chair'); }
}
// Seats: position and yaw so that a person faces the table
export const seat = (t, a) => ({ x: t.x + .68 * Math.cos(a), z: t.z - .68 * Math.sin(a), yaw: Math.atan2(-Math.cos(a), Math.sin(a)) });

// ---- path finding on a coarse grid
const G = .25, GW = 56, GH = 54; let grid;
function buildGrid() {
  grid = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = -6 + (i + .5) * G, z = -4.5 + (j + .5) * G, r = .24;
    if (z < 4.5 ? Math.abs(x) > 5.65 || z < -4.15 : x < ALLEY.x0 + .35 || x > ALLEY.x1 - .35 || z > ALLEY.z1 - .35) { grid[j * GW + i] = 1; continue; }
    for (const c of colliders) if (c.name !== 'door' && c.name !== 'gate' && c.a.y < 1.5 && x > c.a.x - r && x < c.b.x + r && z > c.a.z - r && z < c.b.z + r) { grid[j * GW + i] = 1; break; }
  }
}
let cg = null, CGW = 0, CGH = 0, CX = 0, CZ = 0;
export function buildCityGrid(b, doors = []) { bounds = b; CX = -4; CZ = b.z0; CGW = Math.ceil(b.x1 - CX); CGH = Math.ceil(b.z1 - b.z0); cg = new Uint8Array(CGW * CGH); const p = new V3(); for (let j = 0; j < CGH; j++) for (let i = 0; i < CGW; i++) { p.set(CX + i + .5, 0, CZ + j + .5); for (const c of near(p)) if (c.a.y < 1.5 && p.x > c.a.x - .24 && p.x < c.b.x + .24 && p.z > c.a.z - .24 && p.z < c.b.z + .24) { cg[j * CGW + i] = 1; break; } } for (const [x, z] of doors) for (const [a, c] of [[0, 0], [.45, 0], [-.45, 0], [0, .45], [0, -.45]]) cg[Math.floor(z + c - CZ) * CGW + Math.floor(x + a - CX)] = 0; }
// nothing solid between two points on the floor (h: at this height)
export function clear(a, b, r = .26, h = 0) { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.ceil(L / .4), p = new V3(); for (let k = 0; k <= n; k++) { p.set(a.x + dx * k / (n || 1), h, a.z + dz * k / (n || 1)); for (const c of near(p)) if (c.name !== 'door' && c.a.y < Math.max(1.5, h) && c.b.y > h && p.x > c.a.x - r && p.x < c.b.x + r && p.z > c.a.z - r && p.z < c.b.z + r) return false; } return true; }
function cityPath(from, to) {
  if (clear(from, to)) return [to.clone()]; const at = (p) => [Math.min(CGW - 1, Math.max(0, Math.floor(p.x - CX))), Math.min(CGH - 1, Math.max(0, Math.floor(p.z - CZ)))], near1 = ([i, j]) => { for (let r = 0; r < 9; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, y = j + b; if (Math.max(Math.abs(a), Math.abs(b)) === r && x >= 0 && y >= 0 && x < CGW && y < CGH && !cg[y * CGW + x]) return y * CGW + x; } return j * CGW + i; };
  const s = near1(at(from)), g = near1(at(to)), prev = new Int32Array(CGW * CGH).fill(-1), q = [s]; prev[s] = s;
  for (let h = 0; h < q.length && prev[g] < 0; h++) { const c = q[h], i = c % CGW, j = c / CGW | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + a, y = j + b, n = y * CGW + x; if (x < 0 || y < 0 || x >= CGW || y >= CGH || cg[n] || prev[n] >= 0 || (a && b && (cg[j * CGW + x] || cg[y * CGW + i]))) continue; prev[n] = c; q.push(n); } }
  if (prev[g] < 0) return [to.clone()]; const p = [to.clone()]; for (let c = g; c !== s; c = prev[c]) p.push(new V3(CX + c % CGW + .5, 0, CZ + (c / CGW | 0) + .5)); p.reverse();
  const out = []; let a = from; for (let k = 0; k < p.length;) { let m = k; while (m + 1 < p.length && m - k < 40 && clear(a, p[m + 1])) m++; out.push(p[m]); a = p[m]; k = m + 1; } return out; // pull the string tight
}
const GATE = [new V3(7.4, 0, 6.56), new V3(8.8, 0, 6.56)];
export function findPath(from, to) { const a = inCity(from), b = inCity(to); if (!cg || (!a && !b)) return localPath(from, to); if (a && b) return cityPath(from, to); return a ? [...cityPath(from, GATE[1]), ...localPath(GATE[0], to)] : [...localPath(from, GATE[0]), ...cityPath(GATE[1], to)]; }
function localPath(from, to) {
  const cell = (p) => [Math.min(GW - 1, Math.max(0, Math.floor((p.x + 6) / G))), Math.min(GH - 1, Math.max(0, Math.floor((p.z + 4.5) / G)))];
  const near = ([i, j]) => { for (let r = 0; r < 8; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < GW && y < GH && !grid[y * GW + x]) return y * GW + x; } return j * GW + i; };
  const s = near(cell(from)), g = near(cell(to)), prev = new Int32Array(GW * GH).fill(-1), q = [s]; prev[s] = s;
  for (let h = 0; h < q.length && prev[g] < 0; h++) {
    const c = q[h], i = c % GW, j = c / GW | 0;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = i + a, y = j + b, n = y * GW + x; if (x < 0 || y < 0 || x >= GW || y >= GH || grid[n] || prev[n] >= 0) continue;
      if (a && b && (grid[j * GW + x] || grid[y * GW + i])) continue; prev[n] = c; q.push(n);
    }
  }
  if (prev[g] < 0) return [to.clone()];
  const p = []; for (let c = g; c !== s; c = prev[c]) p.push(new V3(-6 + (c % GW + .5) * G, 0, -4.5 + ((c / GW | 0) + .5) * G));
  p.reverse(); const out = []; for (let k = 0; k < p.length; k++) if (k % 3 === 2 || k === p.length - 1) out.push(p[k]);
  return out;
}
// where a ray stops: { t, n }
const rayBox = (o, d, c) => { let t0 = 0, t1 = 1e9, ax = null; for (const k of ['x', 'y', 'z']) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < c.a[k] || o[k] > c.b[k]) return null; continue; } let a = (c.a[k] - o[k]) / d[k], b = (c.b[k] - o[k]) / d[k]; if (a > b) [a, b] = [b, a]; if (a > t0) { t0 = a; ax = k; } if (b < t1) t1 = b; if (t0 > t1) return null; } return ax ? [t0, ax] : null; };
export function rayWorld(o, d, max = 150) {
  let t = max, n = null; const wall = (s, k) => { if (s > 0 && s < t) { t = s; n = new V3(); n[k] = -Math.sign(d[k]); } }; if (d.y < 0) wall(-o.y / d.y, 'y');
  if (!outside(o)) { if (d.x) wall(((d.x > 0 ? ROOM.x : -ROOM.x) - o.x) / d.x, 'x'); if (d.z < 0) wall((-ROOM.z - o.z) / d.z, 'z'); if (d.y > 0) wall((ROOM.h - o.y) / d.y, 'y'); }
  for (const L of [colliders, movers]) for (const c of L) { const r = rayBox(o, d, c); if (r && r[0] < t && c.name !== 'glass') { t = r[0]; n = new V3(); n[r[1]] = -Math.sign(d[r[1]]); if (/leg|stool|chair|bags|rope/.test(c.name)) n = null; } } return { t, n };
}
export function pushOut(p, r) { // keep a circle on the floor out of furniture and walls
  for (const L of [near(p), movers]) for (const c of L) {
    if (c.a.y > 1.5 || c.b.y < 0 || c.name === 'door' || c.name === 'stool' || c.name === 'chair') continue;
    const x = Math.max(c.a.x, Math.min(p.x, c.b.x)), z = Math.max(c.a.z, Math.min(p.z, c.b.z)), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz);
    if (!(d < r)) continue;
    if (d > 1e-4) { p.x = x + dx / d * r; p.z = z + dz / d * r; } else {
      const e = [[p.x - c.a.x, -1, 0], [c.b.x - p.x, 1, 0], [p.z - c.a.z, 0, -1], [c.b.z - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += e[1] * (e[0] + r); p.z += e[2] * (e[0] + r);
    }
  }
  keepIn(p, r + .05);
}
export function keepIn(p, r) { // outer walls of whichever side of the front door p is on
  if (inCity(p)) { if (bounds) { p.x = Math.min(bounds.x1 - r, p.x); p.z = Math.max(bounds.z0 + r, Math.min(bounds.z1 - r, p.z)); } return p; }
  if (outside(p)) { p.x = Math.max(ALLEY.x0 + r, p.x); if (!gate.open) p.x = Math.min(4.5 - r, p.x); p.z = Math.min(ALLEY.z1 - r, p.z); } else { p.x = Math.max(-ROOM.x + r, Math.min(ROOM.x - r, p.x)); p.z = Math.max(-ROOM.z + r, p.z); }
  return p;
}

export const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n);
const BOTTLES = [ // profile, liquid colour, glass tint
  [[[0, 0], [.038, 0], [.040, .008], [.040, .17], [.036, .195], [.016, .225], [.0145, .285], [.017, .288], [.017, .30], [.012, .30]], 0x8a3b08, 0xffe0b0],
  [[[0, 0], [.043, 0], [.045, .01], [.045, .15], [.040, .178], [.017, .20], [.015, .265], [.018, .268], [.018, .285], [.012, .285]], 0x5c2003, 0xffc890],
  [[[0, 0], [.036, 0], [.038, .01], [.038, .20], [.030, .225], [.015, .245], [.014, .31], [.017, .312], [.017, .325], [.012, .325]], 0x9fc4d8, 0xcfeaff],
  [[[0, 0], [.047, 0], [.049, .01], [.046, .13], [.028, .165], [.016, .19], [.015, .24], [.019, .243], [.019, .26], [.012, .26]], 0xb87514, 0xffeecc],
  [[[0, 0], [.035, 0], [.037, .01], [.037, .215], [.018, .25], [.015, .315], [.018, .318], [.018, .33], [.012, .33]], 0xb9c8cc, 0xe6f6ff],
  [[[0, 0], [.044, 0], [.046, .01], [.046, .16], [.034, .19], [.016, .205], [.015, .27], [.018, .272], [.018, .29], [.012, .29]], 0x2a0c02, 0x7a4a20]];
export function bottleParts(k) {
  const [p, liq, tint] = BOTTLES[k], glass = lathe(p, 22), inner = p.filter((q) => q[1] < .2).map((q) => [Math.max(0, q[0] - .003), q[1] + .004]); inner.push([0, inner.at(-1)[1]]);
  const cap = lathe([[0, 0], [.0175, 0], [.0175, .03], [0, .03]], 16); cap.translate(0, p.at(-1)[1] - .008, 0);
  const r = p[3][0] + .0007, label = new THREE.CylinderGeometry(r, r, .095, 16, 1, true, -1.25, 2.5); label.translate(0, .085, 0);
  const uv = label.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (k + uv.getX(i)) / 6);
  return { glass, liquid: lathe(inner, 18), cap, label, liq, tint, h: p.at(-1)[1] };
}
function shelves(scene, labels) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new V3(1, 1, 1), Y = new V3(0, 1, 0), slots = BOTTLES.map(() => []); let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  [1.348, 1.748, 2.148].forEach((y, row) => { let x = -4.08, k = row * 2; while (x < 2.45) { const run = 2 + rnd() * 4 | 0; for (let i = 0; i < run && x < 2.45; i++) { if (Math.abs(x + 1.95) > .1 && Math.abs(x - .35) > .1) slots[k].push([x, y, -4.335 - rnd() * .03, (rnd() - .5) * .5]); x += .104 + rnd() * .012; } k = (k + 1 + (rnd() * 4 | 0)) % 6; if (rnd() > .7) x += .09; } });
  const capM = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: .35, metalness: .7 }), labM = new THREE.MeshStandardMaterial({ map: labels, roughness: .7 }); [capM, labM].forEach((m) => { m.onBeforeCompile = woozy; });
  slots.forEach((L, k) => {
    const p = bottleParts(k), lm = new THREE.MeshStandardMaterial({ color: p.liq, roughness: .12, emissive: p.liq, emissiveIntensity: k === 2 || k === 4 ? .10 : .55, envMapIntensity: 1.3 }); lm.onBeforeCompile = woozy;
    [[p.liquid, lm], [p.cap, capM], [p.label, labM], [p.glass, glassMat(p.tint, .10)]].forEach(([g, m]) => {
      const im = new THREE.InstancedMesh(g, m, L.length); L.forEach((s, i) => { Q.setFromAxisAngle(Y, s[3]); im.setMatrixAt(i, M.compose(new V3(s[0], s[1], s[2]), Q, S)); }); im.computeBoundingSphere(); scene.add(im);
    });
  });
}
function glow(scene, tex) { // cheap halos around bulbs, bigger when drunk; stands in for bloom in the headset
  const pts = [[-3.4, 1.99, -2.45], [-1.75, 1.99, -2.45], [-.1, 1.99, -2.45], [1.55, 1.99, -2.45], [3.9, 1.96, -.9], [-4.6, 1.96, .6], [.9, 2.01, 2.35], [-3.12, 1.73, 2.75], [-2.7, 1.73, 2.75], [-2.28, 1.73, 2.75], [-5.76, 2.13, 2.1], [-5.76, 2.13, -.25], [5.76, 2.23, -.1], [5.76, 2.13, -2.3]];
  const out = [];
  for (const p of pts) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffa050, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .35 })); s.position.set(...p); s.scale.setScalar(.5); scene.add(s); out.push(s); }
  const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xff1808, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .3 })); n.position.set(5.85, 2.35, 3); n.scale.set(2.6, 1.3, 1); scene.add(n);
  return out;
}
export function softDot(inner = 'rgba(255,255,255,1)', mid = .25) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) { const r = i / 10; g.addColorStop(r, inner.replace(/[\d.]+\)$/, (Math.exp(-r * r / (mid * mid)) * (1 - r)).toFixed(4) + ')')); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

// ---- the alley: swinging front door, rain, and only drawn when it can be seen
export const street = { env: null, group: null, door: null, rain: null, a: 0, dir: 1, k: 0 };
export const useStreetEnv = (m) => { m.envMap = street.env; m.envMapRotation.set(0, Math.PI / 2, 0); };
function makeStreet(scene, root) {
  const g = street.group = new THREE.Group(), door = root.getObjectByName('door'); scene.add(g); scene.add(door); g.add(root); street.door = door; door.matrixAutoUpdate = true;
  const N = 900, p = new Float32Array(N * 6), e = new Float32Array(N * 2); // rain streaks; the awning keeps Nico dry
  for (let i = 0; i < N; i++) { let x, z; do { x = ALLEY.x0 + Math.random() * 13; z = 4.85 + Math.random() * 3.5; } while (x > -2.5 && x < .1 && z > 7); const y = Math.random() * 5.5; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('e', new THREE.BufferAttribute(e, 1));
  street.rain = new THREE.LineSegments(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'attribute float e;uniform float t;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*7.5,5.5)+e*.26;a=1.-e;vec4 v=modelViewMatrix*vec4(p,1.);a*=smoothstep(.3,1.2,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.62,.66,.75,a*.13);}' }));
  street.rain.frustumCulled = false; g.add(street.rain);
}
export function tickStreet(dt, game) {
  const s = street, near = (p) => Math.hypot(p.x + .05, p.z - DOOR.z) < 1.15; let who = near(game.head) ? game.head : null; for (const n of game.all()) if (!who && n.state !== 'ko' && near(n.pos)) who = n.pos;
  if (who && s.a < .02) { s.dir = outside(who) ? 1 : -1; } // swings away from whoever pushes it
  const to = who ? 1 : 0, was = s.a; s.a += (to - s.a) * (1 - Math.exp(-(to ? 5 : 3) * dt)); if (Math.abs(to - s.a) < .004) s.a = to; s.door.rotation.y = s.dir * 1.6 * s.a;
  const shut = s.a < .06; doorC.a.y = shut ? 0 : 50; doorC.b.y = shut ? 2.25 : 51;
  const out = outside(game.head); s.group.visible = (out || s.a > 0) && game.head.x < 40; if (bar) bar.visible = !inCity(game.head); if (gate.L) { gate.a += ((gate.open ? 1 : 0) - gate.a) * (1 - Math.exp(-1.6 * dt)); gate.L.rotation.y = gate.a * Math.PI / 2; gate.R.rotation.y = -gate.a * Math.PI / 2; } if (gate.c) { gate.c.a.y = gate.open ? 50 : 0; gate.c.b.y = gate.open ? 51 : 2.6; } s.rain.material.uniforms.t.value += dt; s.k += ((out ? 1 : s.a * .35) - s.k) * (1 - Math.exp(-4 * dt)); return was === 0 && s.a > 0;
}

// the iron gate at the end of the alley is part of the baked mesh: cut it out and hang it on two hinges
function hangGate(root) {
  root.traverse((o) => { if (o.isMesh && o.material.name === 'street') o.visible = false; });
  let iron = null; root.traverse((o) => { if (o.isMesh && o.material.name === 'iron') iron = o; }); if (!iron) return; const g = iron.geometry, p = g.attributes.position, ix = g.index.array, keep = [], cut = { L: [], R: [] }, c = new V3(), q = new V3();
  for (let t = 0; t < ix.length; t += 3) { c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(q.fromBufferAttribute(p, ix[t + k]).applyMatrix4(iron.matrixWorld)); c.multiplyScalar(1 / 3); if (c.x > 4.5 && c.x < 4.75 && c.y < 3.2 && c.z > 4.6 && c.z < 8.5) { const z = [0, 1, 2].map((k) => q.fromBufferAttribute(p, ix[t + k]).applyMatrix4(iron.matrixWorld).z), long = Math.max(...z) - Math.min(...z) > 1; for (const s of long ? ['L', 'R'] : [c.z < 6.56 ? 'L' : 'R']) cut[s].push(ix[t], ix[t + 1], ix[t + 2]); } else keep.push(ix[t], ix[t + 1], ix[t + 2]); }
  for (const s of ['L', 'R']) { const h = new THREE.Group(), z = s === 'L' ? 4.78 : 8.34, gg = g.clone(); gg.setIndex(cut[s]); gg.applyMatrix4(iron.matrixWorld); { const gp = gg.attributes.position = gg.attributes.position.clone(); for (const i of cut[s]) { const zz = gp.getZ(i); gp.setZ(i, s === 'L' ? Math.min(zz, 6.55) : Math.max(zz, 6.57)); } } gg.translate(-4.6, 0, -z); h.position.set(4.6, 0, z); const m = new THREE.Mesh(gg, iron.material); m.frustumCulled = false; h.add(m); street.group.add(h); gate[s] = h; } const kg = g.clone(); kg.setIndex(keep); iron.geometry = kg;
}
let bar = null; export let lights = [], shadowPlane = null;
export async function loadWorld(scene, renderer, onBytes) {
  const gl = new GLTFLoader(), tl = new THREE.TextureLoader();
  const load = (u) => new Promise((ok, no) => gl.load(u, ok, (e) => onBytes(u, e.loaded), no));
  const tex = (u) => tl.loadAsync(u);
  const [room, hdr, lmS, lmF, meta, labels, alley, hdrA, lmA] = await Promise.all([load('data/bar.glb'), new RGBELoader().loadAsync('data/env.hdr', (e) => onBytes('env', e.loaded)), tex('data/lm_shell.webp'), tex('data/lm_furn.webp'), fetch('data/lm.json').then((r) => r.json()), tex('data/labels.jpg'),
    load('data/alley.glb'), new RGBELoader().loadAsync('data/env_alley.hdr'), tex('data/lm_alley.webp')]);
  hdr.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(hdr).texture; hdrA.mapping = THREE.EquirectangularReflectionMapping; street.env = pm.fromEquirectangular(hdrA).texture; pm.dispose(); hdr.dispose(); hdrA.dispose();
  // the panorama was shot down the bar (-Z in the game); three.js expects +X at the centre of the image
  scene.environmentRotation.set(0, Math.PI / 2, 0);
  labels.colorSpace = THREE.SRGBColorSpace;
  for (const [t, n] of [[lmS, 'shell'], [lmF, 'furn'], [lmA, 'alley']]) { t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.userData = { range: meta[n], occ: n === 'alley' ? .5 : .12 }; }
  const done = new Map(), an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const dress = (root) => { root.updateMatrixWorld(true); root.traverse((o) => {
    if (!o.isMesh) return; let p = o; while (p && !/^(shell|furn|alley|door)/.test(p.name)) p = p.parent; const part = p ? p.name : 'shell', lm = part.startsWith('furn') ? lmF : part.startsWith('alley') ? lmA : lmS;
    if (part.startsWith('door')) { o.material = o.material.clone(); o.material.onBeforeCompile = woozy; return; }
    const key = o.material.uuid + lm.uuid; let m = done.get(key);
    if (!m) {
      const n = o.material.name; m = o.material.isMeshPhysicalMaterial ? new THREE.MeshStandardMaterial().copy(o.material) : o.material.clone(); m.name = n;
      if (/Glass/.test(n) && n !== 'ChampagneGlass') m = glassMat(n === 'FridgeGlass' ? 0xcfe6ff : 0xffc890, .05);
      else {
        for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (m[k]) m[k].anisotropy = an;
        if (n.startsWith('Lamp Filament')) { m.emissive.set(1, .6, .25); m.emissiveIntensity = 9; }
        if (n === 'window') { m.emissiveIntensity = 1.6; } if (n === 'mirror') m.roughness = .05;
        m.transparent = m.alphaTest > 0 ? false : m.transparent && m.opacity < 1; m.aoMap = null; patchStatic(m, lm); if (lm === lmA) useStreetEnv(m);
      }
      done.set(key, m);
    }
    o.material = m; o.matrixAutoUpdate = false;
  }); };
  const scn = scene; bar = new THREE.Group(); scn.add(bar); dress(room.scene); dress(alley.scene); bar.add(room.scene); makeStreet(scn, alley.scene); hangGate(alley.scene); buildColliders(); rebuildNear(); buildGrid(); shelves(bar, labels);
  const dot = softDot(), halos = glow(bar, dot);
  // lights below only touch people, glasses and bottles; the room itself is baked
  const pl = (x, y, z, c, i, d) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); scene.add(l); lights.push(l); l.userData = { p: l.position.clone(), c: l.color.clone(), i, d }; return l; };
  pl(-2.6, 1.95, -2.45, 0xffa968, 3.4, 6); pl(.8, 1.95, -2.45, 0xffa968, 3.4, 6); pl(3.9, 1.93, -.9, 0xffa968, 2.6, 4); pl(-4.4, 1.93, .9, 0xffa968, 2.6, 4.5); pl(5.2, 2.2, 2.9, 0xff2010, 1.6, 5);
  pl(-1.0, 2.05, 7.75, 0xffa968, 4.2, 5); pl(2.2, 2.5, 6.2, 0xff9a5c, 2.6, 5);
  const key = new THREE.SpotLight(0xffb27a, 26, 9, .98, .7, 2); key.position.set(.2, 3.1, -.7); key.target.position.set(0, 0, .5); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.camera.near = .5; key.shadow.camera.far = 6; key.shadow.radius = 5;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(11.9, 8.9), new THREE.ShadowMaterial({ opacity: .5, depthWrite: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = .004; fl.receiveShadow = true; fl.material.onBeforeCompile = woozy; scene.add(fl); shadowPlane = fl;
  // pool balls
  const cols = [0xf4ecd8, 0xe8b10a, 0x12309c, 0xc0170f, 0x3c1470, 0xe05a0a, 0x0b5c2a, 0x6e1010, 0x0a0a0a, 0xe8b10a, 0x12309c, 0xc0170f], bm = new THREE.MeshStandardMaterial({ roughness: .08 }); bm.onBeforeCompile = woozy;
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(.0286, 24, 16), bm, cols.length), MM = new THREE.Matrix4(); let s = 9; const rn = () => (s = s * 16807 % 2147483647) / 2147483647;
  cols.forEach((c, i) => { balls.setMatrixAt(i, MM.setPosition(POOL.x - .9 + rn() * 1.8, .8236, POOL.z - .42 + rn() * .84)); balls.setColorAt(i, new THREE.Color(c)); }); bar.add(balls);
  return { halos, dot, key, labels };
}
