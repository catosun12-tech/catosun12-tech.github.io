// Everything the screen version prints on the page, floating in front of you in the headset: money, wanted level, health, hints, messages, the blackout card.
import * as THREE from 'three';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, F = (s, w = 600) => `${w} ${s}px "Alegreya Sans", system-ui, sans-serif`;
export function makeHud(scene) {
  const W = 1280, H = 960, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.02), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 1001; m.visible = false; m.frustumCulled = false; scene.add(m);
  const pops = []; let last = '', acc = 0, first = true; const q = new Q4(), p = new V3(), f = new V3();
  const pill = (px, py, w, h, a = .78) => { x.fillStyle = `rgba(14,9,7,${a})`; x.beginPath(); x.roundRect(px, py, w, h, 20); x.fill(); };
  const wrap = (s, w) => { const L = ['']; for (const k of s.split(' ')) { const n = L.at(-1) ? L.at(-1) + ' ' + k : k; if (x.measureText(n).width > w) L.push(k); else L[L.length - 1] = n; } return L; };
  const star = (cx, cy, r, on) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.closePath(); x.fillStyle = on ? '#ffd23b' : 'rgba(255,255,255,.16)'; x.fill(); };
  m.pop = (n) => { if (n) pops.push({ n, t: 2.6 }); };
  m.state = () => last;
  m.tick = (dt, cam, s) => { // s: { cash, stars, hp, drunk, stage, hint, toast, ammo, card }
    for (const k of pops) k.t -= dt; while (pops.length && pops[0].t <= 0) pops.shift(); cam.getWorldPosition(p); cam.getWorldQuaternion(q); f.set(0, 0, -1).applyQuaternion(q);
    // it trails behind your head a little, so it never feels glued to your face
    const to = p.clone().addScaledVector(f, 1.25), k = first ? 1 : 1 - Math.exp(-9 * dt); if (m.position.distanceTo(to) > 1.2) m.position.copy(to); m.position.lerp(to, k); m.quaternion.slerp(q, k); first = false; acc += dt; if (acc < .08) return; acc = 0;
    const key = JSON.stringify([s, pops.map((k) => [k.n, Math.ceil(k.t * 8)])]); if (key === last) return; last = key; x.clearRect(0, 0, W, H); x.textBaseline = 'alphabetic';
    if (s.card) { pill(140, 330, 1000, 300, .9); x.textAlign = 'center'; x.fillStyle = '#e9b872'; x.font = F(64, 700); x.fillText(s.card[0], W / 2, 430, 940); x.fillStyle = '#fbf3e6'; x.font = F(38); wrap(s.card[1], 900).forEach((l, i) => x.fillText(l, W / 2, 500 + i * 48)); t.needsUpdate = true; return; }
    // money, top right, with every gain and loss dropping off it
    x.textAlign = 'right'; x.font = F(66, 700); const mw = x.measureText('$' + s.cash).width; pill(1140 - mw - 34, 150, mw + 68, 92); x.fillStyle = '#8fe388'; x.fillText('$' + s.cash, 1140, 218); pops.forEach((k, i) => { const a = Math.min(1, k.t * 1.6); x.globalAlpha = a; x.font = F(54, 700); const T = (k.n > 0 ? '+$' : '-$') + Math.abs(k.n), w = x.measureText(T).width, y = 262 + i * 76 + (2.6 - k.t) * 10; pill(1140 - w - 26, y, w + 52, 68); x.fillStyle = k.n > 0 ? '#8fe388' : '#ff8a70'; x.fillText(T, 1140, y + 51); x.globalAlpha = 1; });
    // health and how drunk you are, top left
    pill(140, 150, 330, 118); x.textAlign = 'left'; x.fillStyle = '#fbf3e6'; x.font = F(38, 700); x.fillText(s.stage, 164, 196, 200); x.textAlign = 'right'; x.font = F(32); x.fillText(s.bac, 446, 196); x.fillStyle = '#5a2018'; x.fillRect(164, 214, 282, 14); x.fillStyle = '#e2412b'; x.fillRect(164, 214, 282 * s.hp, 14); x.fillStyle = '#4a3a20'; x.fillRect(164, 238, 282, 10); x.fillStyle = '#e9b872'; x.fillRect(164, 238, 282 * s.drunk, 10);
    if (s.stars) { pill(W / 2 - 150, 150, 300, 72); for (let i = 0; i < 5; i++) star(W / 2 - 104 + i * 52, 186, 23, i < s.stars); }
    x.textAlign = 'center'; if (s.toast) { x.font = F(46); const L = wrap(s.toast, 800), w = Math.max(...L.map((l) => x.measureText(l).width)) + 72, h = L.length * 54 + 34; pill(W / 2 - w / 2, 300, w, h); x.fillStyle = '#fbf3e6'; L.forEach((l, i) => x.fillText(l, W / 2, 353 + i * 54)); }
    if (s.hint) { x.font = F(40); const L = wrap(s.hint, 780), w = Math.max(...L.map((l) => x.measureText(l).width)) + 64, h = L.length * 48 + 30; pill(W / 2 - w / 2, 730, w, h, .7); x.fillStyle = '#f3dcb8'; L.forEach((l, i) => x.fillText(l, W / 2, 774 + i * 48)); }
    if (s.week) { pill(140, 466, 430, 240, .74); x.textAlign = 'left'; x.fillStyle = '#e9b872'; x.font = F(36, 700); x.fillText(s.week.title, 162, 512, 386); s.week.goals.forEach(([a, b, d], i) => { x.font = F(32); x.textAlign = 'left'; x.fillStyle = d ? '#8fe388' : '#fbf3e6'; x.fillText(a, 162, 560 + i * 41, 262); x.textAlign = 'right'; x.fillText(b, 548, 560 + i * 41, 118); }); }
    if (s.job || s.bag) { const L = [s.job, s.bag].filter(Boolean); pill(140, 116 - L.length * 38, 330, 26 + L.length * 38, .7); x.textAlign = 'left'; x.fillStyle = '#ffcf7a'; x.font = F(27, 700); L.forEach((l, i) => x.fillText(l, 158, 158 - L.length * 38 + i * 38, 296)); }
    if (s.ammo) { x.textAlign = 'right'; x.font = F(52, 700); const w = x.measureText(s.ammo).width; pill(1140 - w - 28, 640, w + 56, 74); x.fillStyle = '#fbf3e6'; x.fillText(s.ammo, 1140, 695); }
    t.needsUpdate = true;
  }; return m;
}
