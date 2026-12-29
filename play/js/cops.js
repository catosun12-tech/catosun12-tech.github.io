// Who walks the city: people going home, two shopkeepers, and the police, who keep count of what each player does.
import { shrink } from './slim.js';
import * as THREE from 'three';
import * as W from './world.js';
import * as A from './audio.js';
import { NPC, clamp } from './npc.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { SITES, siteAt } from './sites.js';
import { info } from './stores.js';
import { BX, BZ, B, inBox, CASINO, SHOP, FLAT, MART, STATION, cruisers, send, envAt, city } from './city.js';
const V3 = THREE.Vector3, v = new V3(), rnd = (a, b) => a + Math.random() * (b - a);

export const CITY_CAST = [
  { id: 'hank', file: 'Male_Adult_13', sex: 'm', name: 'Hank', home: { x: 32.5, z: 51, yaw: -Math.PI / 2 }, hp: 110, pow: 1.2, dry: true },
  { id: 'vic', file: 'Business_Male_01', sex: 'm', name: 'Vic', home: { x: 40.4, z: 7.25, yaw: 0 }, hp: 95, dry: true },
  { id: 'nick', voice: 'vic', file: 'Business_Male_01', sex: 'm', name: 'Nick, the other croupier', home: { x: 33.75, z: 7.3, yaw: 0 }, hp: 95, dry: true, tint: [.82, .86, 1] },
  { id: 'gus', file: 'Male_Adult_14', sex: 'm', name: 'Gus', home: { x: 4.3, z: -6.65, yaw: Math.PI }, hp: 95, pow: .95, dry: true },
  { id: 'kyle', file: 'Male_Adult_09', sex: 'm', name: 'Kyle', home: { x: 2.1, z: 13.5, yaw: Math.PI / 2 }, hp: 125, pow: 1.15, roomie: true },
  ...[['Male_Adult_02', 'm'], ['Female_Adult_01', 'f'], ['Male_Adult_16', 'm'], ['Female_Adult_09', 'f'], ['Male_Adult_20', 'm'], ['Male_Adult_02', 'm', [.6, .7, .8]], ['Female_Adult_09', 'f', [.75, .6, .6]], ['Male_Adult_16', 'm', [.85, .75, .6]]].map(([file, sex, tint], i) => ({ id: 'walk' + i, voice: sex === 'm' ? 'manx' : 'womx', file, sex, tint, name: 'Passer-by', home: { x: 21.2, z: -20 + i * 9, yaw: 0 }, hp: 75, pow: .8, dry: true, walker: true })),
  ...[['Security_Male_01', 'm'], ['Security_Female_01', 'f'], ['Security_Male_01', 'm'], ['Security_Female_01', 'f']].map(([file, sex], i) => ({ id: 'cop' + i, voice: sex === 'm' ? 'cop' : 'copf', file, sex, name: ['Officer Boyle', 'Officer Reyes', 'Officer Hart', 'Officer Lund'][i], home: { x: 21.5, z: -44 + i, yaw: -Math.PI / 2 }, hp: 120, pow: 1.3, dry: true, cop: true, beat: i < 2 })),
  // the shopkeepers
  ...SITES.map((s) => { const [file, sex, name, tint, voice] = s.who; return { id: 'k_' + s.id, shop: s.id, site: s, voice, file, sex, tint, name, home: { x: 0, z: 0, yaw: 0 }, hp: 95, pow: 1.1, dry: true, tough: ['pawn', 'liquor', 'hardware', 'iron', 'nine', 'sports'].includes(s.id) }; }),
];

// ---- wanted level: heat per player, 0..5, kept by whoever runs the world
export const heat = new Map(); const rec = (pid) => { if (!heat.has(pid)) heat.set(pid, { h: 0, cold: 0, call: 0, arrest: 0, at: new V3(), sent: 99 }); return heat.get(pid); };
export const stars = (pid) => Math.floor((heat.get(pid) || { h: 0 }).h + .001);
let G = null, cops = [], walkers = []; const players = () => [G.me, ...G.net.avatars()].filter((p) => p.me || p.net);
export function crime(who, k, floor = 0) { // k stars more, and at least floor
  if (!who || !city.ready || G.net.guest) return; const r = rec(who.pid), was = Math.floor(r.h); r.h = Math.min(5.9, Math.max(r.h + k, floor)); r.cold = 0; r.at.copy(who.head); if (was === 0 && Math.floor(r.h) > 0) { r.call = 3.5; r.sent = 99; }
}
export const coolBy = (who, k) => { const r = heat.get(who.pid); if (r) r.h = Math.max(0, r.h - k); };
export const clearHeat = (pid) => { heat.delete(pid); for (const c of cops) if (c.chase && c.chase.pid === pid) { c.chase = null; } };
export function hurtSomeone(n, who, power, wp, died) { // called on every hit that lands on a person
  if (!who || n.cfg.player || (n.cfg.roomie && inBox(n.pos, FLAT))) return; const out = W.inCity(n.pos), cop = n.cfg.cop; if (cop) { crime(who, died ? 1.2 : .5, died ? 4 : 3); return; }
  if (died && wp) crime(who, out ? 1.2 : .9, out ? 2 : 1); else if (wp) crime(who, out ? .5 : .2, out ? 1 : 0); else if (out) crime(who, .34); // nobody calls the police about a bar fight
  if (out) panic(n.pos, who, 13, n);
}
export function gunfire(from, who) { if (!city.ready || inBox(from, FLAT)) return; // thin walls, but nobody in that building ever calls
  if (W.inCity(from)) { crime(who, .25, 1); panic(from, who, 24); } }
function panic(at, who, r, not) { for (const n of walkers) if (n !== not && !n.gone && n.state === 'home' && n.pos.distanceTo(at) < r) scare(n, who); }
function scare(n, who) { n.state = 'flee'; n.fear = rnd(8, 14); n.path = null; n.from = who; if (Math.random() < .5) setTimeout(() => n.state === 'flee' && n.say('panic', 3), 150 + Math.random() * 1200); }

// ---- walking around a block, on the pavement
const ring = (i, j) => { const o = 1.75, [x0, x1] = BX[i], [z0, z1] = BZ[j]; return [[x0 - o, z0 - o], [x1 + o, z0 - o], [x1 + o, z1 + o], [x0 - o, z1 + o]]; };
function route(n) { let b = 0, bd = 1e9; BX.forEach((x, i) => BZ.forEach((z, j) => { const d = Math.hypot(clamp(n.pos.x, ...x) - n.pos.x, clamp(n.pos.z, ...z) - n.pos.z); if (d < bd) { bd = d; b = [i, j]; } })); n.ring = ring(...b); n.dir ||= Math.random() < .5 ? 1 : -1; let k = 0, kd = 1e9; n.ring.forEach(([x, z], i) => { const d = Math.hypot(x - n.pos.x, z - n.pos.z); if (d < kd) { kd = d; k = i; } }); n.corner = (k + (n.dir > 0 ? 1 : 0)) % 4; if (kd < 6) n.corner = (k + n.dir + 4) % 4; }
const seen = (p, d = 60) => players().some((q) => { v.copy(p).sub(q.head).setY(0); const L = v.length(); if (L > d) return false; const f = q.me ? G.look : v3dir(q); return L < 9 || (v.x * f.x + v.z * f.z) / L > .35; });
const v3dir = (q) => new V3(-Math.sin(q.net ? q.net.y : 0), 0, -Math.cos(q.net ? q.net.y : 0)), dist = (p) => Math.min(...players().map((q) => Math.hypot(q.head.x - p.x, q.head.z - p.z)));
function place(n, near, a = 24, b = 48) { // somewhere on a pavement a little way off, out of sight
  for (let t = 0; t < 24; t++) { const i = Math.random() * 3 | 0, j = Math.random() * 3 | 0, R = ring(i, j), s = Math.random() * 4 | 0, k = Math.random(), p = R[s], q = R[(s + 1) % 4]; v.set(p[0] + (q[0] - p[0]) * k, 0, p[1] + (q[1] - p[1]) * k); const d = Math.hypot(v.x - near.x, v.z - near.z); if (d < a || d > b || dist(v) < a * .8 || seen(v, b) || walkers.some((o) => o !== n && !o.gone && o.pos.distanceTo(v) < 4)) continue; n.pos.copy(v).setY(0); n.path = null; n.dir = 0; route(n); const c = n.ring[n.corner]; n.yaw = Math.atan2(c[0] - n.pos.x, c[1] - n.pos.z); return true; } return false;
}
function stroll(n, dt, sp) {
  if (!n.ring) route(n); const c = n.ring[n.corner], dx = c[0] - n.pos.x, dz = c[1] - n.pos.z; if (Math.hypot(dx, dz) < .5) { n.corner = (n.corner + n.dir + 4) % 4; return; } let a = Math.atan2(dx, dz);
  const o = G.all().find((p) => p !== n && p.state !== 'ko' && !p.gone && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 1.1) || (Math.hypot(G.head.x - n.pos.x, G.head.z - n.pos.z) < 1.1 && !G.out ? { pos: G.head } : null); if (o) { const s = (o.pos.x - n.pos.x) * Math.cos(a) - (o.pos.z - n.pos.z) * Math.sin(a), f = (o.pos.x - n.pos.x) * Math.sin(a) + (o.pos.z - n.pos.z) * Math.cos(a); if (f > 0) a += s > 0 ? -.8 : .8; }
  n.turn(a, dt, 3); n.play(n.clip('walk_neutral_01'), .3, clamp(sp / 1.25, .7, 1.3)); n.pos.x += Math.sin(n.yaw) * sp * dt; n.pos.z += Math.cos(n.yaw) * sp * dt; W.pushOut(n.pos, .22); if (Math.random() < dt * .25) { const e = n.ring; if (Math.min(...e.map((q) => Math.hypot(q[0] - n.pos.x, q[1] - n.pos.z))) > 60) n.ring = null; }
}
function walkerBrain(n, dt, d, facing) {
  if (n.state === 'fight' || n.state === 'ko' || n.state === 'getup') return undefined;
  if (n.state === 'flee') { n.fear -= dt; const f = (n.from && n.from.head) || G.head; if (!n.goal2 || n.pos.distanceTo(n.goal2) < 1.5 || !n.path) { const a = Math.atan2(n.pos.x - f.x, n.pos.z - f.z) + rnd(-.7, .7); n.goal2 = new V3(clamp(n.pos.x + Math.sin(a) * 16, B.x0 + 2, B.x1 - 2), 0, clamp(n.pos.z + Math.cos(a) * 16, B.z0 + 2, B.z1 - 2)); W.pushOut(n.goal2, .4); n.path = null; } n.walk(dt, n.goal2, 3.1); if (n.fear < 0) { n.state = 'home'; n.ring = null; n.goal2 = null; } return 0; }
  if (n.state === 'return') { n.state = 'home'; n.hp = n.maxHp; n.ring = null; } if (n.up > 0) { n.up -= dt; n.turn(facing, dt, 5); n.play(n.clip('idle_neutral_01'), .3); if (n.up <= 0) { crime(n.robber, .8, 1); scare(n, n.robber); } return 1; }
  if (n.chat > 0) { n.chat -= dt; n.turn(facing, dt, 4); const talk = n.voice && !n.voice.done(); n.play(talk ? n.clip('gestic_talk_neutral_01') : n.clip('idle_neutral_01'), .4); if (d > 3.5) n.chat = 0; return 1; }
  if (n.scan === undefined || (n.scan -= dt) < 0) { n.scan = .7 + Math.random(); const near = players().sort((a, b) => a.head.distanceTo(n.pos) - b.head.distanceTo(n.pos))[0]; if (dist(n.pos) > 62) place(n, near.head); else if (n.state === 'home' && G.people.some((o) => o.state === 'fight' && o !== n && !o.gone && o.pos.distanceTo(n.pos) < 6)) scare(n, near); }
  stroll(n, dt, n.cfg.sex === 'f' ? 1.15 : 1.25); if (d < 1.9 && !n.met && !G.fighting) { n.met = true; if (Math.random() < .5) n.say('greet', 0); } if (d > 14) n.met = false; return d < 2.6 ? .8 : 0;
}

// ---- Kyle, who lives in your flat, pays nothing, and helps himself to your money
function kyleBrain(n, dt, d, facing) {
  const p = n.who, inside = inBox(p.head, FLAT); if (n.state === 'fight' && !n.foe && !inBox(n.pos, FLAT) && d > 9) { n.state = 'return'; n.path = null; n.say('win', 2); return 0; }
  if (n.state === 'fight') { n.sore = 40; n.lurk = false; return undefined; } if (n.state !== 'home') return undefined;
  n.sore = Math.max(0, (n.sore || 0) - dt); if (!inside) { n.lurk = false; n.wait = rnd(9, 16); n.nag = 0; if (d > 14) n.met = false; if (Math.hypot(n.pos.x - n.home.x, n.pos.z - n.home.z) > .5) { n.state = 'return'; n.path = null; } return undefined; }
  if (!n.met && d < 5.5 && !G.fighting) { n.met = true; n.gesture = 3; n.say('greet', 2); } n.nag = (n.nag || 0) + dt;
  if (n.lurk) { if (d > 1.15) { n.walk(dt, new V3(p.head.x, 0, p.head.z), 1.3); if ((n.lurk += dt) > 14) { n.lurk = false; n.state = 'return'; n.path = null; } return 1; } n.turn(facing, dt, 6); n.lurk = false; n.wait = rnd(28, 45); n.path = null; if (p.me) G.rob(n); else G.net.to(p, { k: 'rob', i: G.people.indexOf(n) }); n.say('steal', 3); n.state = 'return'; n.path = null; return 1; }
  if ((n.wait = (n.wait ?? 10) - dt) < 0 && !n.drinking && !n.sore && !G.fighting && !G.out) { n.lurk = .01; n.path = null; }
  if (n.nag > 75 && d < 3 && !n.sore && !G.fighting && !G.out) { n.nag = 0; n.provoke(); return 1; } return undefined;
}

// ---- behind the counter: they watch you, they get on with things, and they hear what you knock over
function keeperBrain(n, dt, d, facing) {
  const s = n.cfg.site, p = n.who; n.sore = Math.max(0, (n.sore || 0) - dt); if (n.alarm > 0 && (n.alarm -= dt) <= 0 && n.state === 'home') { crime(n.robber, 1.5, 2); n.say('alarm', 5); }
  if (n.state === 'fight') { n.up = 0; if (!n.foe && Math.hypot(n.pos.x - n.home.x, n.pos.z - n.home.z) > 13) { n.state = 'return'; n.path = null; n.say('win', 3); return 0; } return undefined; } if (n.state !== 'home') { n.up = 0; return undefined; }
  if (n.up > 0) { n.up -= dt; n.turn(facing, dt, 5); n.play(n.clip('idle_neutral_01'), .3); return 1; }
  const inside = siteAt(p.head) === s && !p.out; if (!inside) { n.away = (n.away || 0) + dt; if (n.away > 25) n.hello = false; n.heard = null; n.ph = 0; n.play(n.clip('idle_neutral_01'), .5); n.turn(n.home.yaw, dt, 2); return 0; } n.away = 0;
  if (!n.hello) { n.hello = true; n.gesture = 3; n.say(n.sore > 0 ? 'sore' : 'g_' + s.id, 2); n.ph = rnd(4, 7); n.watch = true; }
  if (n.sore > 0 && !n.sus && d < 9) { n.sus = true; n.say('sus', 1); setTimeout(() => { n.sus = false; }, 20000); }
  if (n.heard) { n.heard.t -= dt; if (n.heard.t < 0) { n.heard = null; n.ph = 1.2; n.watch = false; } else { const a = Math.atan2(n.heard.x - n.pos.x, n.heard.z - n.pos.z); n.turn(a, dt, 6); n.play(n.clip('idle_neutral_01'), .3); return 0; } }
  n.ph -= dt; if (n.ph < 0) { n.watch = !n.watch; n.ph = n.watch ? rnd(4, 7) * (n.sore > 0 ? 1.8 : 1) : rnd(4.5, 7.5); n.side = rnd(-.6, .6); if (n.watch && Math.random() < .25) n.say('chat', 0); }
  const talk = n.voice && !n.voice.done(); if (n.watch || talk) { n.turn(facing, dt, 4); n.play(talk && n.gesture > 0 ? n.clip('gestic_talk_neutral_01') : n.clip('idle_neutral_01'), .5); if (!talk) n.gesture = 0; return 1; }
  n.turn(n.home.yaw + Math.PI + (n.side || 0), dt, 3.5); n.play('m_work_table', .5); return 0;
}

// ---- police
const armed = (p) => ['L', 'R'].some((s) => { const i = p.me ? G.mine().D[s].item : p.D[s].item; return i && i.kind.weapon; });
function copBrain(n, dt, d0, facing0) {
  if (n.state === 'ko' || n.state === 'getup') return undefined; if (n.state === 'fight') { if (n.mad && !n.foe) { n.chase = n.mad; n.state = 'home'; } else if (n.foe) return undefined; else n.state = 'home'; } if (n.state === 'return') { n.state = 'home'; n.hp = n.maxHp; }
  const p = n.chase, r = p && heat.get(p.pid); if (!p || !r || r.h < 1 || p.out) { n.chase = null; n.draw = 0; n.aimK = 0;
    if (n.chat > 0) { n.chat -= dt; n.turn(facing0, dt, 4); n.play(n.clip('idle_neutral_01'), .4); return 1; } if ((n.scan = (n.scan || 0) - dt) < 0) { n.scan = 1; if (!n.cfg.beat ? dist(n.pos) > 30 && !seen(n.pos) : dist(n.pos) > 66) { if (n.cfg.beat && players().some((q) => W.inCity(q.head))) place(n, players()[0].head, 26, 56); else n.gone = !n.cfg.beat; } }
    if (W.inCity(n.pos) && !inBox(n.pos, CASINO) && !inBox(n.pos, SHOP) && !inBox(n.pos, FLAT) && !inBox(n.pos, MART) && !siteAt(n.pos)) stroll(n, dt, 1.1); else n.walk(dt, new V3(21.8, 0, 6.5), 1.6); return d0 < 3 ? 1 : 0; }
  n.who = p; const S = Math.floor(r.h), h = p.head, dx = h.x - n.pos.x, dz = h.z - n.pos.z, d = Math.hypot(dx, dz), facing = Math.atan2(dx, dz), los = d < 28 && W.outside(h) === W.outside(n.pos) && W.clear(n.pos, h, .02, 1.45); if (los) { r.cold = 0; r.at.copy(h); }
  const talk = n.voice && !n.voice.done(); n.cry = (n.cry || rnd(0, 2)) - dt; if (los && n.cry < 0 && !talk) { n.cry = rnd(4, 9); n.say(S >= 3 ? 'shoot' : d < 4 ? 'taunt' : 'halt', 3); } if (n.flinch > 0) n.flinch -= dt;
  const shoot = S >= 3; n.draw = shoot ? 1 : 0; if (n.pistol) n.pistol.visible = shoot;
  if (shoot && los && d < 17) { // stand off and fire, about one round in three finds you
    n.path = null; n.turn(facing, dt, 7); if (d < 5) { n.play(n.clip('walk_neutral_01'), .2, -.9); n.pos.x -= Math.sin(facing) * dt; n.pos.z -= Math.cos(facing) * dt; W.pushOut(n.pos, .22); } else n.play('m_idle_angry_01', .25); n.aimK = Math.min(1, (n.aimK || 0) + dt * 2.2); n.cool -= dt * .6;
    if (n.aimK >= 1 && n.cool < 0 && !(n.flinch > 0)) { n.cool = rnd(.55, 1.5) - S * .08; fire(n, p, d); } return 1; }
  n.aimK = Math.max(0, (n.aimK || 0) - dt * 2); const to = los || r.cold < 4 ? v.set(h.x, 0, h.z) : v.copy(r.at).setY(0);
  if (d < (wheels.inCar(p) ? 2.3 : 1.25) && los && Math.abs(wheels.speed(p)) < 3) { n.path = null; n.turn(facing, dt, 8); n.play('m_idle_angry_01', .2); if (shoot) return 1; r.arrest += dt; if (r.arrest > 1.5) { r.arrest = 0; n.say('busted', 6); bust(p, n); } else if (n.cry > 1 && r.arrest < dt * 2) { n.cry = 0; } return 1; }
  n.walk(dt, to.clone(), d > 3 ? 3.05 : 2.0); return los ? 1 : 0;
}
function fire(n, p, d) {
  const muz = n.muzzle(new V3()), aim = p.head.clone(); aim.y -= .25; const move = p.me ? G.speed() : p.legs || 0, hit = Math.random() < clamp(.62 - d * .022 - move * .07, .08, .6), dir = aim.clone().sub(muz); if (!hit) dir.add(new V3().randomDirection().multiplyScalar(.09 * d + .25)); dir.normalize(); n.kick = 1;
  const far = W.rayWorld(muz, dir, 60), end = muz.clone().addScaledVector(dir, hit ? d : far.t); G.shotFx(muz, dir, hit ? null : [end, far.n], 'pistol'); G.net.ev({ k: 'sh', kn: 'pistol', f: muz.toArray(), h: hit || !far.n ? [] : [[end.toArray(), far.n.toArray()]] });
  if (hit) { const w = rnd(9, 15); if (p.me) G.hurtPlayer(w, dir.clone().setY(0), n, aim, { kind: 'pistol', part: 'torso' }); else G.net.hurt(p, w, dir.clone().setY(0), aim, G.people.indexOf(n), 'pistol'); }
}
function bust(p, n) { const S = stars(p.pid); clearHeat(p.pid); if (p.me) G.busted(n.cfg.name, S); else G.net.to(p, { k: 'bust', who: n.cfg.name, s: S }); }

export const wheels = { drive: null, inCar: () => false, speed: () => 0 }; // set once driving exists
export function tickCops(dt) { // host only
  if (!city.ready || !cops.length) return; const PL = players();
  for (const [pid, r] of heat) {
    const p = PL.find((q) => q.pid === pid); if (!p || p.out) { if (!p) heat.delete(pid); continue; } const S = Math.floor(r.h); r.cold += dt; r.arrest = Math.max(0, r.arrest - dt * .5);
    if (S < 1) { r.h = Math.max(0, r.h - dt * .02); if (r.h <= 0) heat.delete(pid); continue; } if (r.cold > 14) { r.h -= dt / 9; if (Math.floor(r.h) < S && r.h < 1) { r.h = .4; const c = cops.find((x) => x.chase === p); if (c) c.say('lostyou', 2); } }
    if (r.call > 0) { r.call -= dt; continue; } if (wheels.inCar(p)) { // on wheels after somebody on wheels
      const want = Math.min(cruisers().length, S); let on = cruisers().filter((c) => c.on && c.free && c.forP === p && c.drv == null).length; r.next = (r.next || 0) - dt; if (on < want && r.next < 0) { const c = cruisers().find((x) => !x.on && x.drv == null && !x.hot); r.next = on ? 5 : 1.5; if (c) { send(c, p.head); c.v = 9; wheels.drive.loosen(c); c.dmg = 0; c.dead = false; c.forP = p; c.crew = null; on++; if (!r.seenCar) { r.seenCar = 1; } } } } r.sent += dt; const on = cops.filter((c) => c.chase === p && c.state !== 'ko' && !c.gone).length, want = [0, 1, 2, 3, 4, 4][S];
    if (on < want) { const free = cops.filter((c) => !c.chase && c.state !== 'ko' && (c.gone || c.pos.distanceTo(p.head) < 70)); const near = free.filter((c) => !c.gone).sort((a, b) => a.pos.distanceTo(p.head) - b.pos.distanceTo(p.head))[0]; if (near && near.pos.distanceTo(p.head) < 34) { near.chase = p; near.path = null; near.chat = 0; near.cry = .3; } else if (r.sent > 7) { const c = cruisers().find((x) => (!x.on && !x.hot && x.drv == null) || (x.leave && !x.free)); if (c && free.length) { r.sent = 0; const t = p.head.clone(); if (!W.inCity(t)) t.set(10, 0, 6.5); send(c, t); c.crew = free.slice(0, 2); c.forP = p; for (const f of c.crew) f.chase = p, f.gone = true, f.ride = c; } } }
  }
  for (const c of cruisers()) { if (!c.on || !c.free || c.drv != null || c.dead) { if (c.free && c.drv == null && c.on && dist(v.set(c.x, 0, c.z)) > 60) { c.on = c.free = c.dead = c.hot = c.chasing = false; c.box.a.y = c.box.b.y = -9; } continue; } const p = c.forP, r = p && heat.get(p.pid); if (c.crewOut || !r || r.h < 1 || p.out) { c.chasing = false; c.siren = !!(r && r.h >= 1); if (!c.siren && dist(v.set(c.x, 0, c.z)) > 50) { c.on = c.free = c.crewOut = false; c.box.a.y = c.box.b.y = -9; } continue; } c.chasing = c.siren = true; const d = wheels.drive.chase(c, p, dt); if (d < 26) { v.set(c.x, 0, c.z); if (W.clear(v, p.head, .02, 1.45)) { r.cold = 0; r.at.copy(p.head); } }
    const slow = Math.abs(wheels.speed(p)) < 2; c.wait = d < 26 && slow && Math.abs(c.v) < 3 ? (c.wait || 0) + dt : 0; if ((d < 10 || c.wait > 2.5) && slow && Math.abs(c.v) < 2.5) { const crew = cops.filter((x) => x.gone && !x.ride && x.state !== 'ko').slice(0, 2); if (crew.length) { c.crewOut = true; crew.forEach((n, i) => { n.gone = false; const s = i ? 1 : -1; n.pos.set(c.x + s * 1.6 * Math.cos(c.yaw), 0, c.z - s * 1.6 * Math.sin(c.yaw)); W.pushOut(n.pos, .26); n.yaw = c.yaw; n.path = null; n.state = 'home'; n.hp = n.maxHp; n.cur = null; n.play(n.idle(), 0); n.prev = null; n.chase = p; n.cry = 1; if (!i) n.say('car', 6); }); } } }
  for (const c of cruisers()) if (!c.free && c.on && c.here && c.crew) { c.crew.forEach((n, i) => { n.ride = null; n.gone = false; const s = i ? 1 : -1; n.pos.set(c.x + s * 1.5 * Math.cos(c.yaw), 0, c.z - s * 1.5 * Math.sin(c.yaw)); W.pushOut(n.pos, .26); n.yaw = c.yaw + s * Math.PI / 2; n.path = null; n.state = 'home'; n.hp = n.maxHp; n.cur = null; n.play(n.idle(), 0); n.prev = null; n.cry = .4 + i; }); c.crew = null; } else if (c.on && c.here && !c.leave && ![...heat.values()].some((r) => r.h >= 1)) { c.leave = true; c.siren = false; }
}
export const bustMe = () => ({ x: 21.4, z: STATION.z, yaw: -Math.PI / 2 });

// ---- bodies for all of them
class Citizen extends NPC {
  constructor(cfg, g, game) {
    super(cfg, g, game); this.drunk = .1; this.gone = !!cfg.cop && !cfg.beat; if (cfg.tint) for (const m of this.meshes) if (!/head|opacity/.test(m.material.name)) m.material.color.setRGB(...cfg.tint);
    if (cfg.cop) { this.pistol = new THREE.Group(); const p = game.armModel('pistol'); p.quaternion.setFromAxisAngle(new V3(1, 0, 0), 0); this.pistol.add(p); this.pistol.visible = false; game.scene.add(this.pistol); }
    this.env = undefined;
  }
  muzzle(o) { return this.pistol.localToWorld(o.set(0, .06, -.17)); }
  hit(dir, power, zone, at, glass, wp, far) { const was = this.state; super.hit(dir, power, zone, at, glass, wp, far); if (this.cfg.walker && was !== 'ko' && this.state === 'fight' && (wp || Math.random() < .65)) scare(this, this.mad); }
  talkTo() { if (this.game.net.guest) return this.ask('talkTo'); if (this.cfg.walker || this.cfg.cop) { if (this.state !== 'home' || this.chase) return; this.chat = 4; this.say(this.met2 ? 'chat' : 'greet', 1); this.met2 = !this.met2; return; } super.talkTo(); }
  caught() { if (this.game.net.guest) return this.ask('caught'); const w = this.game.hitBy || this.game.me; if (this.cfg.cop) { crime(w, 1, 1); this.chase = w; const r = heat.get(w.pid); if (r) r.call = 0; return; } if (this.cfg.shop) { this.sore = 260; this.watch = true; this.ph = 9; this.heard = null; this.say('thief', 5); crime(w, 1, 1); if (this.cfg.tough) setTimeout(() => { if (this.state === 'home' && !(this.up > 0) && stars(w.pid)) { this.mad = w; this.provoke(); } }, 1300); return; } if (this.cfg.walker) { this.say('pick', 5); crime(w, .6, 1); scare(this, w); return; } this.mad = w; if (this.id === 'gus' || this.id === 'hank') crime(w, 1, 1); this.provoke(); }
  surrender() { if (this.game.net.guest) return this.ask('surrender'); const w = this.game.hitBy || this.game.me; this.robber = w; if (!this.cfg.walker && !this.cfg.shop) { this.mad = w; if (this.id === 'gus' || this.id === 'hank') crime(w, 1, 1); this.provoke(); return; } if (this.state !== 'home') return; this.path = null; this.chat = 0; this.up = this.cfg.shop ? 16 : 4; if (this.cfg.shop) { this.alarm = 7; this.sore = 400; } this.say(this.cfg.shop ? 'robbed' : 'mugged', 6); }
  bribe() { if (this.game.net.guest) return this.ask('bribe'); const w = this.game.hitBy || this.game.me; if (Math.random() < .7) { this.say('bribe', 6); clearHeat(w.pid); } else { this.say('nobribe', 6); crime(w, 1); } }
  carjacked(x, z, w = this.game.hitBy || this.game.me) { this.gone = false; this.pos.set(x, 0, z); W.pushOut(this.pos, .3); this.path = null; this.state = 'home'; this.say('carjack', 6); scare(this, w); }
  revive() { super.revive(); if (this.cfg.walker || this.cfg.cop) { this.chase = null; this.state = 'home'; if (this.cfg.cop && !this.cfg.beat) this.gone = true; else if (!place(this, players()[0].head, 26, 60)) { this.pos.set(this.home.x, 0, this.home.z); this.ring = null; } } }
  update(dt) {
    const N = this.game.net; if (N.guest && this.net) { this.gone = this.net.s === 'off'; this.draw = this.net.dw || 0; this.up = this.net.up || 0; this.sore = this.net.so || 0; } if (this.cfg.cop && this.pistol) this.pistol.visible = false;
    if (this.cfg.shop && this.state === 'home' && !(this.up > 0) && this.game.nobodyNear(this.pos)) { this.root.visible = this.blob.visible = this.bub.visible = false; this.doze = true; return; }
    if (this.gone) { this.root.visible = this.blob.visible = this.bub.visible = false; this.dozing = true; return; } if (this.dozing) { this.dozing = false; if (!this.exploded) this.root.visible = this.blob.visible = true; }
    const d = this.game.head.distanceTo(this.pos); if (d > 75 && this.state !== 'ko') { this.root.visible = false; if (!N.guest) this.think(dt); this.cur ||= this.idle(); return; } if (!this.exploded) this.root.visible = true; super.update(dt);
  }
  fightArms(dt) { // officers hold a pistol out in both hands
    if (this.up > 0 && this.state !== 'ko') { this.upK = Math.min(1, (this.upK || 0) + dt * 4); } else this.upK = Math.max(0, (this.upK || 0) - dt * 3); if (this.upK > .01 && this.state !== 'ko') { const k = this.upK, n = this.b.Neck.getWorldPosition(new V3()), r = new V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), f = new V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)), u = new V3(0, 1, 0); for (const [s, q] of [['L', 1], ['R', -1]]) { const t = n.clone().addScaledVector(r, .30 * q).addScaledVector(f, .10); t.y += .20 + .012 * Math.sin(this.t * 9 + q); this.ik(s, t, r.clone().multiplyScalar(q).add(new V3(0, -.8, 0)), k); this.handDir(s, u, f.clone().negate()); } return; }
    if (!this.draw || this.state === 'ko') return super.fightArms(dt); this.aimW = Math.min(1, (this.aimW || 0) + dt * 3); this.kick = Math.max(0, (this.kick || 0) - dt * 6); const h = (this.who || this.game.me).head, nk = this.b.Neck.getWorldPosition(new V3()), f = h.clone().sub(nk).setY((h.y - .25 - nk.y) * .9).normalize(), r = new V3(-f.z, 0, f.x).normalize(), at = nk.clone().addScaledVector(f, .50 - .05 * this.kick).addScaledVector(r, .05); at.y += -.05 + .05 * this.kick; const up = new V3(0, 1, 0);
    this.ik('R', at, r.clone().multiplyScalar(.5).add(new V3(0, -1, 0)), this.aimW); this.ik('L', at.clone().addScaledVector(r, -.055).addScaledVector(f, -.01), r.clone().multiplyScalar(-.6).add(new V3(0, -1, 0)), this.aimW); this.fist('R', .95); this.fist('L', .8); this.handDir('R', f, up); this.handDir('L', f.clone().addScaledVector(r, .5).normalize(), up);
    const p = this.pistol; p.visible = true; this.b.R_Finger2.getWorldPosition(p.position).addScaledVector(up, -.005).addScaledVector(f, -.03); v.copy(f).multiplyScalar(-1).add(new V3(0, -.35 * this.kick, 0)); p.lookAt(p.position.clone().add(v)); p.updateMatrixWorld(true);
  }
  dispose() {}
}
export async function loadCrowd(game) {
  G = game; const l = new GLTFLoader(), files = [...new Set(CITY_CAST.map((c) => c.file))], got = {}; await Promise.all(files.map(async (f) => { got[f] = await l.loadAsync(`data/${f}.glb`); await shrink(got[f].scene); })); const used = new Set(), out = [];
  for (const c of CITY_CAST) { if (c.site && info[c.shop]) { const [x, z, yaw] = info[c.shop].keep, [wx, wz] = c.site.at(x, z); c.home = { x: wx, z: wz, yaw: yaw + c.site.rot }; } let s = got[c.file].scene; const again = used.has(c.file); used.add(c.file); if (again) s = clone(got[c.file].__raw); else { got[c.file].__raw = clone(s); } const cfg = { ...c, brain: c.roomie ? kyleBrain : c.walker ? walkerBrain : c.shop ? keeperBrain : c.cop ? copBrain : null }; s.traverse((o) => { if (o.isSkinnedMesh) o.material = o.material.clone(); }); const n = new Citizen(cfg, { scene: s }, game); out.push(n); await new Promise((r) => setTimeout(r, 0)); }
  walkers = out.filter((n) => n.cfg.walker); cops = out.filter((n) => n.cfg.cop); return out;
}
