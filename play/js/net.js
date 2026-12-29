// Playing together. No server: a public MQTT broker introduces the players (encrypted with the room code), then they talk directly.
// Whoever opened the room runs the bar; everyone else mirrors its people, and each player owns the things they last touched.
import * as THREE from 'three';
import * as A from './audio.js';
import { loadAvatar, LOOKS } from './avatar.js';
import { Weapon } from './weapons.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, r2 = (x) => Math.round(x * 100) / 100, r3 = (x) => Math.round(x * 1000) / 1000, va = (v) => [r3(v.x), r3(v.y), r3(v.z)], qa = (q) => [r3(q.x), r3(q.y), r3(q.z), r3(q.w)], av = (a) => new V3(a[0], a[1], a[2]);
export const MAX = 4, PROTO = 5;
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', te = new TextEncoder(), td = new TextDecoder();
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ABC[b % 32]).join('');
export const cleanCode = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

// ---- just enough MQTT 3.1.1: connect, subscribe, publish, ping
class Mqtt {
  constructor(url, topic, onMsg, onUp) {
    this.topic = te.encode(topic); this.up = false; this.buf = new Uint8Array(0); const w = this.w = new WebSocket(url, 'mqtt'); w.binaryType = 'arraybuffer'; const str = (b) => [b.length >> 8, b.length & 255, ...b];
    w.onopen = () => this.pkt(0x10, [...str(te.encode('MQTT')), 4, 2, 0, 60, ...str(te.encode('lr' + newCode() + newCode()))]);
    w.onmessage = (e) => {
      const n = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + n.length); b.set(this.buf); b.set(n, this.buf.length); let i = 0;
      while (i + 1 < b.length) { let len = 0, k = 1, j = i + 1, c; do { if (j >= b.length) { this.buf = b.slice(i); return; } c = b[j++]; len += (c & 127) * k; k *= 128; } while (c & 128); if (j + len > b.length) break; const t = b[i] >> 4, p = b.subarray(j, j + len); if (t === 2 && p[1] === 0) this.pkt(0x82, [0, 1, ...str(this.topic), 0]); if (t === 9) { this.up = true; onUp(); } if (t === 3) onMsg(p.slice(2 + (p[0] << 8 | p[1]) + (b[i] & 6 ? 2 : 0))); i = j + len; }
      this.buf = b.slice(i);
    };
    w.onclose = w.onerror = () => { this.up = false; }; this.ping = setInterval(() => this.up && this.pkt(0xC0, []), 25000);
  }
  pkt(h, body) { if (this.w.readyState !== 1) return; const L = []; let n = body.length; do { let c = n % 128; n = n / 128 | 0; if (n) c |= 128; L.push(c); } while (n); const o = new Uint8Array(1 + L.length + body.length); o[0] = h; o.set(L, 1); o.set(body, 1 + L.length); this.w.send(o); }
  send(bytes) { const t = this.topic, o = new Uint8Array(2 + t.length + bytes.length); o[0] = t.length >> 8; o[1] = t.length & 255; o.set(t, 2); o.set(bytes, 2 + t.length); this.pkt(0x30, o); }
  close() { clearInterval(this.ping); this.w.onclose = null; this.w.close(); }
}

const clampN = (x, m) => Math.max(0, Math.min(m, +x || 0));
export class Net {
  constructor(game, ui) { this.game = game; this.ui = ui; this.on = this.host = this.guest = false; this.id = 0; this.peers = new Map(); this.players = new Map(); this.uid = newCode() + newCode(); this.acc = 0; this.evq = []; this.seen = new Set(); this.nid = 1; }
  async open(code, host, me) {
    this.code = code; this.me = me; this.wantHost = host;
    const base = await crypto.subtle.importKey('raw', te.encode('last-round:' + code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('lr-room-v1'), iterations: 200000 }, base, 384));
    this.key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); const topic = 'lr1/' + [...bits.slice(32)].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (host) { this.on = this.host = true; this.game.props.forEach((d) => this.tag(d)); this.background(); }
    this.lines = (window.LR_BROKERS || BROKERS).map((u) => new Mqtt(u, topic, (b) => this.heard(b), () => { this.ui(host ? 'open' : 'looking'); if (!host) this.knock(); }));
    clearTimeout(this.lost); this.lost = setTimeout(() => { if (!this.lines.some((l) => l.up)) this.ui('offline'); else if (!host && !this.on) this.ui('nobody'); }, 20000);
    if (!host) this.kn = setInterval(() => (this.on ? clearInterval(this.kn) : !this.busy && this.knock()), 4000);
  }
  knock() { this.say({ k: 'knock', v: PROTO }); }
  async say(m) { const iv = crypto.getRandomValues(new Uint8Array(12)), id = newCode() + newCode(), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, te.encode(JSON.stringify({ ...m, f: this.uid, id })))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); for (const l of this.lines) if (l.up) l.send(o); }
  async heard(b) {
    let m; try { m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, this.key, b.slice(12)))); } catch (e) { return; } if (m.f === this.uid || this.seen.has(m.id)) return; this.seen.add(m.id); if (m.t && m.t !== this.uid) return;
    if (m.k === 'knock' && this.host) { if (m.v !== PROTO) return this.say({ k: 'no', t: m.f, why: 'version' }); if (this.peers.has(m.f)) return; if (this.peers.size >= MAX - 1) return this.say({ k: 'no', t: m.f, why: 'full' }); this.call(m.f); }
    if (m.k === 'no' && !this.on) this.ui(m.why);
    if (m.k === 'offer' && !this.host && !this.on && !this.busy) { this.busy = true; const p = this.link(m.f); p.pc.ondatachannel = (e) => this.chan(p, e.channel); try { await p.pc.setRemoteDescription(m.sdp); await p.pc.setLocalDescription(await p.pc.createAnswer()); await this.gathered(p.pc); this.say({ k: 'answer', t: m.f, sdp: p.pc.localDescription }); } catch (e) { this.gone(p); } }
    if (m.k === 'answer' && this.host) { const p = this.peers.get(m.f); if (p && p.pc.signalingState === 'have-local-offer') p.pc.setRemoteDescription(m.sdp).catch(() => this.gone(p)); }
  }
  link(uid) { const p = { uid, pc: new RTCPeerConnection({ iceServers: window.LR_BROKERS ? [] : ICE }), id: 0 }; this.peers.set(uid, p); p.pc.onconnectionstatechange = () => { if (/failed|closed/.test(p.pc.connectionState)) this.gone(p); }; p.timer = setTimeout(() => !p.ok && this.gone(p), 25000); return p; }
  gathered(pc) { return new Promise((r) => { if (pc.iceGatheringState === 'complete') return r(); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r()); setTimeout(r, 2500); }); }
  async call(uid) { const p = this.link(uid); this.chan(p, p.pc.createDataChannel('ev')); this.chan(p, p.pc.createDataChannel('st', { ordered: false, maxRetransmits: 0 })); await p.pc.setLocalDescription(await p.pc.createOffer()); await this.gathered(p.pc); this.say({ k: 'offer', t: uid, sdp: p.pc.localDescription }); }
  chan(p, c) { p[c.label] = c; c.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } try { this.got(p, m); } catch (x) { console.warn('net', m.k, x); } }; c.onclose = () => this.gone(p); c.onopen = () => { if (!this.host && p.ev && p.ev.readyState === 'open' && p.st && p.st.readyState === 'open') this.tx(p, { k: 'hi', name: this.me.name, look: this.me.look }); }; }
  tx(p, m, fast) { const c = fast ? p.st : p.ev; if (c && c.readyState === 'open' && !(fast && c.bufferedAmount > 60000)) c.send(JSON.stringify(m)); }
  all(m, not, fast) { for (const p of this.peers.values()) if (p.ok && p.id !== not) this.tx(p, m, fast); }
  // an event everybody should see; guests send it to the host, who passes it on
  ev(m) { if (!this.on) return; if (this.host) this.all(m); else for (const p of this.peers.values()) this.tx(p, m); }
  to(who, m) { for (const p of this.peers.values()) if (p.ok && p.id === who.pid) this.tx(p, m); }
  hurt(who, w, dir, at, bn, gun) { const m = { k: 'ph', to: who.pid, by: -1, bn, d: dir.toArray(), w, z: gun ? 'body' : 'head', a: at.toArray(), g: !!gun, wp: gun ? { kind: gun, part: 'torso' } : undefined }; this.to(who, m); this.all({ ...m, fx: 1 }, who.pid); this.fx(m); }
  gone(p) {
    if (p.dead) return; p.dead = true; clearTimeout(p.timer); this.peers.delete(p.uid); try { p.pc.close(); } catch (e) { /* closed */ }
    if (this.host) { if (p.ok) { this.leave(p.id); this.all({ k: 'bye', id: p.id }); } return; } this.busy = false;
    if (!this.on) { this.ui('blocked'); return; } // the host is gone: carry on alone from where things stand
    for (const id of [...this.players.keys()]) this.leave(id); this.on = this.guest = false; clearInterval(this.kn); this.game.tell('The host left. The bar is yours now.'); this.ui('ended'); for (const l of this.lines) l.close(); for (const n of this.game.people) n.unpuppet(); this.game.adopt();
  }
  leave(id) { const a = this.players.get(id); if (!a) return; for (const d of this.game.props) if (d.own === id) { this.let(d); d.own = this.id; d.asleep = false; d.vel.set(0, 0, 0); } this.game.tell(`${a.cfg.name} left.`); this.players.delete(id); a.dispose(); this.ui('count'); }
  async join(id, name, look, quiet) { if (id === this.id || this.players.has(id)) return; this.players.set(id, null); const a = await loadAvatar(this.game, id, name, look); if (!this.on || this.players.get(id) !== null) { a.dispose(); return; } this.players.set(id, a); if (!quiet) this.game.tell(`${name} walked in.`); this.ui('count'); }
  avatars() { const o = []; for (const a of this.players.values()) if (a) o.push(a); return o; }
  who(id) { return id === this.id ? this.game.me : this.players.get(id) || null; }
  names() { return [this.me.name, ...this.avatars().map((a) => a.cfg.name)]; }

  // ---- things
  tag(d) { if (d.nid) return; d.nid = this.id * 1e6 + this.nid++; d.own = this.id; }
  full(d) { return { k: 'sp', n: d.nid, kn: d.kn, p: va(d.held && d.held !== true ? d.getWorldPosition(new V3()) : d.position), q: qa(d.quaternion), l: r2(d.level), s: d.sale ? 1 : 0, a: d.ammo || 0, o: d.own, v: d.asleep ? 0 : va(d.vel) }; }
  spawned(d) { if (this.on) { this.tag(d); queueMicrotask(() => d.nid && this.game.props.includes(d) && this.ev(this.full(d))); } } // after the caller has set price, speed and so on
  prop(n) { return this.game.props.find((d) => d.nid === n); }
  let(d) { if (d.held && d.held.item === d) d.held.item = null; if (d.held) { this.game.scene.attach(d); d.held = null; } }
  put(m, relay) { let d = this.prop(m.n); if (!d) { this.quiet = true; d = this.game.spawnAs(m.kn, av(m.p)); this.quiet = false; d.nid = m.n; } d.own = m.o; d.position.copy(av(m.p)); d.quaternion.set(...m.q); d.level = m.l; d.sale = !!m.s; if (m.a) d.ammo = m.a; d.asleep = true; d.updateMatrixWorld(true); if (d.last) d.last.copy(d.position); d.to = null; }

  // ---- sending
  hands(D) { const o = {}; for (const s of ['L', 'R']) { const h = D[s]; o[s] = [...va(h.pos), ...qa(h.quat), r2(h.curl === undefined ? h.cur : h.curl), r2(h.show_), h.item ? h.item.nid : 0, h.item ? r2(h.item.level) : 0]; } return o; }
  mine() { const g = this.game, m = g.mine(); return { i: this.id, h: va(g.head), y: r3(m.yaw), t: r3(m.pitch), d: r2(m.drunk), z: m.idle ? 1 : 0, hp: Math.round(m.hp), o: g.out ? g.lastHurt : 0, w: m.moss, H: this.hands(m.D), c: m.car || 0, P: g.props.filter((d) => d.own === this.id && !d.held && !d.asleep).slice(0, 12).map((d) => [d.nid, ...va(d.position), ...qa(d.quaternion), r2(d.level)]) }; }
  person(n) {
    if (n.gone) return { s: 'off' }; if (n.doze && n.cfg.shop) return 0;
    const e = n.foe ? 'n' + this.game.people.indexOf(n.foe) : n.who && !n.who.me ? 'p' + n.who.pid : 'p' + this.id, o = { s: n.state, x: r3(n.pos.x), z: r3(n.pos.z), y: r3(n.yaw), c: n.cur, v: r2(n.speed || 1), h: Math.round(n.hp), e, d: r2(n.drunk), g: n.glass ? (n.glass.visible ? r2(n.glass.level) : -1) : -2, a: n.arm, k: n.armKeep ? 1 : 0, dr: n.drinking ? 1 : 0, ch: r2(n.cheerT || 0) }; if (n.draw) o.dw = 1; if (n.up > 0) o.up = 1; if (n.sore > 0) o.so = 1;
    if (n.punch) o.p = [n.punch.s, n.punch.hook ? 1 : 0, n.punch.n]; if (n.rag) { o.r = n.rag.p.flatMap((p) => va(p.x).map(r2)); o.kd = n.koDir; } if (n.dead) o.D = [n.exploded ? 1 : 0, ...Object.entries(n.cut).map(([k, x]) => k + (x === 2 ? '!' : ''))]; return o;
  }
  tick(dt) {
    if (!this.on) return; this.acc += dt; const late = this.host ? 1 / 15 : 1 / 20; if (this.acc < late) return; this.acc = Math.min(this.acc - late, late); const me = this.mine();
    for (const d of this.game.props) if (d.own === this.id && !d.held) { if (d.asleep && d.moving) this.ev({ ...this.full(d), k: 'pr' }); d.moving = !d.asleep; } else if (d.own === this.id) d.moving = true;
    if (!this.host) { for (const p of this.peers.values()) this.tx(p, { k: 'me', me }, true); return; }
    const m = { k: 'w', p: [me, ...this.avatars().map((a) => a.net).filter(Boolean)], n: this.game.people.map((n) => this.person(n)), C: this.game.cars.net(), W: this.game.cars.stars() }; this.all(m, null, true);
  }
  background() { // a hidden tab stops drawing, and this one runs the bar for everybody
    const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)']))); let last = performance.now(); w.onmessage = () => { const t = performance.now(), dt = Math.min(.1, (t - last) / 1000); last = t; if (document.hidden && this.peers.size && !this.game.presenting()) this.game.step(dt, t / 1000); };
  }

  // ---- receiving
  got(p, m) {
    const g = this.game;
    if (this.host && !p.ok) { if (m.k !== 'hi') return; const used = new Set([0, ...this.players.keys()]); let id = 1; while (used.has(id)) id++; p.id = id; p.ok = true; clearTimeout(p.timer); const name = String(m.name || 'Somebody').slice(0, 16), look = LOOKS[m.look] ? m.look : 0; this.tx(p, { k: 'wel', id, ps: [{ id: 0, ...this.me }, ...this.avatars().map((a) => ({ id: a.pid, name: a.cfg.name, look: a.look }))], cash: 60 }); for (const d of g.props) this.tx(p, this.full(d)); this.all({ k: 'new', id, name, look }, id); this.join(id, name, look); return; }
    if (!this.host && m.k === 'wel') { p.ok = true; clearTimeout(p.timer); clearTimeout(this.lost); clearInterval(this.kn); this.on = this.guest = true; this.id = m.id; g.clearProps(); for (const n of g.people) n.puppet(); for (const q of m.ps) this.join(q.id, q.name, q.look, true); g.arrive(m.id); for (const l of this.lines) l.close(); this.ui('joined'); return; }
    if (!this.host && !this.on) return;
    if (m.k === 'w') { for (const s of m.p) this.see(s); m.n.forEach((s, i) => g.people[i] && s && (g.people[i].net = s)); if (m.C) g.cars.see(m.C, m.W); return; }
    if (m.k === 'me') { m.me.i = p.id; this.see(m.me); return; }
    if (m.k === 'new') { this.join(m.id, m.name, m.look); return; } if (m.k === 'bye') { this.leave(m.id); return; }
    if (this.host) { const from = this.players.get(p.id); if (!from) return;
      if (m.k === 'hit') { const n = g.people[m.i]; if (!n) return; g.hitBy = from; n.hit(av(m.d), m.w, m.z, av(m.a), m.g, m.wp || undefined, true); g.hitBy = null; this.all({ k: 'gh', i: m.i, d: m.d, w: m.w, z: m.z, a: m.a, g: m.g }, p.id); return; }
      if (m.k === 'act') { const n = g.people[m.i]; if (!n || !['cheers', 'talkTo', 'hire', 'say', 'caught', 'surrender', 'bribe', 'carjacked'].includes(m.a)) return; g.hitBy = from; if (m.a === 'say') n.say(String(m.c), m.p || 0); else n[m.a](); g.hitBy = null; return; }
      if (m.k === 'ph' && m.to !== 0) { const q = [...this.peers.values()].find((x) => x.id === m.to); if (q) this.tx(q, m); this.all({ ...m, fx: 1 }, p.id); this.fx(m); return; }
      if (['sp', 'pr', 'brk', 'rm', 'sold', 'sh', 'ph', 'boom', 'vault', 'gr', 'fw', 'car'].includes(m.k)) this.all(m, p.id); if (m.k === 'sh' && m.f) g.gunshot(av(m.f), from); if (m.k === 'cr') g.crimeBy(from, clampN(m.c, 3), clampN(m.fl, 5)); if (m.k === 'cool') g.coolBy(from, clampN(m.c, 9));
    }
    if (m.k === 'sp' || m.k === 'pr') { const d = this.prop(m.n); if (m.k === 'pr' && (!d || (d.held && !d.held.remote))) return; if (d && d.held) this.let(d); this.put(m); }
    if (m.k === 'brk') { const d = this.prop(m.n); if (d) { this.let(d); this.quiet = true; g.breakProp(d, m.d ? av(m.d) : null); this.quiet = false; } }
    if (m.k === 'rm') { const d = this.prop(m.n); if (d) { this.quiet = true; g.remove(d); this.quiet = false; } }
    if (m.k === 'sold') { const d = this.prop(m.n); if (d) d.sale = false; }
    if (m.k === 'sh') g.farShot(m); if (m.k === 'boom') g.boomFx(av(m.p)); if (m.k === 'vault') g.openVault(true); if (m.k === 'gr') g.tag(av(m.p), av(m.n), m.i | 0); if (m.k === 'fw') g.rocket(av(m.p), av(m.d)); if (m.k === 'car') g.carEvent(m); if (m.k === 'bust') g.busted(String(m.who), m.s);
    if (m.k === 'gh' && g.people[m.i]) { const n = g.people[m.i]; g.gore.hit(n, av(m.d), m.w, m.z, av(m.a), m.g); n.jolt(av(m.d), m.w, m.z); A.play(A.PUNCH, av(m.a), .8); }
    if (m.k === 'ph') { if (m.to === this.id && !m.fx) g.hurtBy(m); else this.fx(m); }
    if (m.k === 'line') { const n = g.people[m.i]; if (n) n.speak(m.c); }
    if (m.k === 'loot') g.loot(g.people[m.i], m.c); if (m.k === 'tell') g.tell(m.t); if (m.k === 'rob' && g.people[m.i]) g.rob(g.people[m.i]);
  }
  fx(m) { const a = this.players.get(m.to); if (!a || m.by === this.id) return; const at = av(m.a); this.game.gore.hit(a, av(m.d), m.w, m.z, at, m.g); a.jolt(av(m.d), m.w, m.z); A.play(A.PUNCH, at, .7); }
  see(s) { // another player's latest state
    if (s.i === this.id) return; const a = this.players.get(s.i); if (!a) return; a.net = s; const g = this.game; if (s.c) g.carSeen(s.c, s.i);
    for (const S of ['L', 'R']) { const h = a.D[S], n = s.H[S][9]; if (h.item && h.item.nid !== n) { const d = h.item; this.let(d); d.own = s.i; d.asleep = true; } if (n && !h.item) { const d = this.prop(n); if (d) { if (d.held && !d.held.remote && this.id < s.i) continue; if (d.held) this.let(d); d.held = h; d.own = s.i; d.sale = false; d.to = null; h.item = d; h.holder.add(d); g.fit(d); } } if (h.item) h.item.level = s.H[S][10]; }
    for (const [n, x, y, z, a0, b, c, w, l] of s.P) { const d = this.prop(n); if (!d || d.held) continue; d.own = s.i; d.asleep = true; d.level = l; d.to = { p: new V3(x, y, z), q: new Q4(a0, b, c, w) }; }
  }
}
