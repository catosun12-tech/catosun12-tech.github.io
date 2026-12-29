// Seven nights: get your life together before the week runs out. People remember what you do, until the week is over.
import * as THREE from 'three';
import * as W from './world.js';
import * as A from './audio.js';
import { buttons } from './casino.js';
const V3 = THREE.Vector3, $ = (i) => document.getElementById(i), KEY = 'lastround.week';
const RENT = 300, SOBER = 4, SHIFTS = 3, AMENDS = ['dale', 'renee', 'walt'], NIGHT = 360, HOURS = 10; // a night is six minutes, 6 pm to 4 am
const HOME = { x: 2.6, z: 11.6, yaw: 1.2 }, BOXES = new V3(6.55, .55, -15.0), STREET = { x: 8.75, z: 19.4, yaw: -Math.PI / 2 };
const SHELVES = [[-.6, -9.9], [2.9, -9.9], [1.2, -11.0], [3.6, -12.4], [-.8, -12.4], [1.4, -13.5], [3.4, -13.5]];
const std = (color, roughness = .8, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness, ...o }); m.onBeforeCompile = W.woozy; return m; };

// creased cloth and plastic; soggy cardboard
function rumple(g, a) { const p = g.attributes.position, v = new V3(), o = Math.random() * 9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length(), n = Math.sin(v.x * 7.4 / l + o) * Math.sin(v.y * 8.9 / l + o * 2) + .6 * Math.sin((v.x + v.z) * 17 / l + o) * Math.sin((v.y - v.z) * 14 / l); v.multiplyScalar(1 + n * a / l); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
function board(base) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) { x.fillStyle = `rgba(0,0,0,${.05 + Math.random() * .10})`; x.fillRect(i, 0, 1.5, 256); }
  for (let i = 0; i < 26; i++) { const X = Math.random() * 256, Y = Math.random() * 256, R = 14 + Math.random() * 46, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(14,10,8,.30)'); g.addColorStop(1, 'rgba(14,10,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 118); x.lineTo(256, 122); x.moveTo(92, 0); x.lineTo(88, 256); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function makeWeek(K) { // K: { game, P, stats, high, setCard, lights }
  const { game, P } = K, k = { on: false, busy: false, ended: null };
  let S = null, box = null, mark = null, note = null, noteKey = '', carry = 0, slot = null, mine = [], dressed = null;
  const fresh = () => ({ night: 1, t: 0, rent: 0, sober: 0, shifts: 0, worked: 0, used: 0, late: 0, amends: {}, renee: 0, mem: {} });
  k.state = () => S; k.saved = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.S && s.S.night >= 1 && s.S.night <= 7 ? s : null; } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ S, cash: P.cash })); } catch (e) { /* private window: the week just isn't kept */ } }, forget = () => { try { localStorage.removeItem(KEY); } catch (e) { /* same */ } };
  const made = () => AMENDS.filter((a) => S.amends[a]).length, done = () => S.rent >= RENT && S.sober >= SOBER && S.shifts >= SHIFTS && made() === AMENDS.length;
  const mem = (n) => S.mem[n.id] || (S.mem[n.id] = { bad: 0, good: 0, dead: false }), person = (id) => game.people.find((n) => n.id === id);
  k.clock = () => { const m = Math.min(HOURS * 60 - 1, Math.floor(S.t / NIGHT * HOURS * 60 / 10) * 10), h = 18 + Math.floor(m / 60), a = h % 24; return `${a % 12 || 12}:${String(m % 60).padStart(2, '0')} ${a >= 12 ? 'pm' : 'am'}`; };
  k.title = () => `Night ${S.night} of 7, ${k.clock()}`;
  k.goals = () => [['Rent', `$${S.rent}/$${RENT}`, S.rent >= RENT], ['Sober nights', `${S.sober}/${SOBER}`, S.sober >= SOBER], ['Shifts at the grocery', `${S.shifts}/${SHIFTS}`, S.shifts >= SHIFTS], ['People made up with', `${made()}/${AMENDS.length}`, made() === AMENDS.length]];
  k.hud = () => k.on && !k.ended && !k.busy ? { title: k.title(), goals: k.goals() } : null;
  let shown = ''; const show = () => { const h = k.hud(), key = JSON.stringify(h); if (key === shown) return; shown = key; $('week').hidden = !h; if (!h) return; $('weekT').textContent = h.title; $('weekG').replaceChildren(...h.goals.map(([a, b, d]) => { const l = document.createElement('li'), v = document.createElement('b'); l.textContent = a + ' '; v.textContent = b; if (d) l.className = 'done'; l.append(v); return l; })); };

  // ---- what people remember
  k.harmed = (n, who, power, wp, died) => { if (!k.on || k.ended || !who || !who.me || n.cfg.walker || n.cfg.cop) return; const m = mem(n); if (!(n.id === 'kyle' && n.state === 'fight' && !m.bad && !wp)) m.bad = S.night; if (died) m.dead = true; const ray = person('ray'); if (ray && !W.outside(n.pos) && n !== ray) mem(ray).bad = S.night; };
  k.kind = (n) => { if (k.on && !k.ended && !n.cfg.walker && !n.cfg.cop) mem(n).good = S.night; };
  k.barred = (n) => !!(k.on && n && (n.id === 'gus' || n.id === 'hank') && S.mem[n.id] && S.mem[n.id].bad);
  k.tone = (n, cat) => { if (!k.on || k.ended || (cat !== 'greet' && cat !== 'chat')) return cat; const m = S.mem[n.id], has = (c) => A.pickLine(n.cfg.voice || n.id, c); if (m && m.bad && has('sore')) return 'sore'; if (AMENDS.includes(n.id) && !S.amends[n.id] && has('owe')) return n.id === 'renee' && S.renee === S.night ? 'half' : 'owe'; if (n.id === 'gus' && !S.worked && has('job')) return 'job'; if (n.id === 'kyle' && S.rent < RENT && cat === 'chat' && Math.random() < .4) return 'rent'; if (m && m.good && m.good < S.night && cat === 'greet' && has('fond')) return 'fond'; return cat; };
  const item = () => K.hands().map((h) => h.item).find((d) => d && d.kn === 'coffee' && d.level > .5), sorry = (n) => { const m = S.mem[n.id]; return m && m.bad; };
  const square = (n) => { S.amends[n.id] = S.night; mem(n).good = S.night; n.say('square', 4); n.gesture = 3; game.tell(`You made up with ${n.cfg.name}.`); save(); };
  k.talk = (n) => { // true: the week had something to do with this conversation
    if (!k.on || k.ended || n.state !== 'home' && !n.cfg.bar) return false; const m = S.mem[n.id]; n.met = true;
    if (sorry(n)) { n.gesture = 3; if (m.dead) { n.say('sore', 3); game.tell(`${n.cfg.name} will never forgive that.`); } else if (m.bad === S.night) { n.say('sore', 3); game.tell('Too soon. Try saying sorry tomorrow night.'); } else if (P.drunk > .2) { n.say(A.pickLine(n.id, 'reek') ? 'reek' : 'sore', 3); game.tell('Nobody believes a drunk apology.'); } else { m.bad = 0; if (!n.say('forgive', 4)) n.say('chat', 3); game.tell(`${n.cfg.name} accepts your apology.`); save(); } return true; }
    if (S.amends[n.id] || !AMENDS.includes(n.id)) return false; n.gesture = 3;
    if (n.id === 'dale') { if (P.cash >= 40) { game.pay(-40); square(n); } else { n.say('owe', 3); game.tell(`Dale wants his $40 back. You have $${P.cash}.`); } return true; }
    if (n.id === 'walt') { const c = item(); if (c) { game.remove(c); A.play('set', n.headPos(new V3()), .6); square(n); } else { n.say('owe', 3); game.tell('Bring Walt a coffee from the grocery.'); } return true; }
    if (P.drunk > .12) { n.say('reek', 3); game.tell('Renee only wants to see you sober.'); } else if (!S.renee) { S.renee = S.night; n.say('half', 3); game.tell('Come back sober on another night.'); save(); } else if (S.renee === S.night) { n.say('half', 3); game.tell('Not tonight. Come back sober tomorrow.'); } else square(n); return true;
  };
  k.hint = (n, key) => { if (!k.on || k.ended || n.state !== 'home' && !n.cfg.bar) return ''; const m = S.mem[n.id]; if (m && m.bad) return m.dead ? `${n.cfg.name} wants nothing to do with you` : m.bad === S.night ? `${n.cfg.name} is angry with you` : `${key}: tell ${n.cfg.name} you're sorry`; if (S.amends[n.id]) return ''; if (n.id === 'dale') return P.cash >= 40 ? `${key}: pay Dale back his $40 (you have $${P.cash})` : ''; if (n.id === 'walt' && item()) return `${key}: give Walt the coffee`; if (n.id === 'renee' && S.renee !== S.night) return `${key}: talk things over with Renee`; return ''; };

  // ---- the job: seven shelves, five boxes, sixty dollars
  const add = (b) => { b.t = 0; b.week = true; buttons.push(b); mine.push(b); return b; }, cut = (b) => { for (const l of [buttons, mine]) { const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } };
  let left = 0, pile = null, spots = [];
  function lift() {
    const g = person('gus'); if (k.busy || game.out || carry) return; if (k.barred(g)) { g.say('sore', 3); game.tell('Gus has barred you. Say sorry another night.'); return; }
    if (S.worked === S.night) { game.tell('That was tonight\'s work. Come back tomorrow.'); return; } if (g.state !== 'home') { game.tell('Nobody is here to pay you.'); return; }
    if (P.drunk > .3) { g.say('reek', 3); game.tell('Gus won\'t let you work drunk.'); return; }
    if (!left) { left = 5; spots = [...SHELVES].sort(() => Math.random() - .5); } carry = 1; const [x, z] = spots[left - 1]; slot = add({ pos: new V3(x, 1.02, z), r: .42, label: () => 'stack the box here', act: stack }); mark.position.set(x, 1.02, z); mark.visible = true; A.play('set', BOXES, .7, .7); game.tell('Take it to the glowing shelf.');
  }
  function stack() {
    if (!carry) return; carry = 0; cut(slot); slot = null; mark.visible = false; A.play('set', game.head, .8, .8); left--; if (left > 0) { game.tell(`${left} more to go.`); return; }
    S.worked = S.night; S.shifts++; game.pay(60); const g = person('gus'); g.say('paid', 4); k.kind(g); game.tell('Shift done. Gus pays you $60.'); save();
  }
  function rent() { if (S.rent >= RENT) { game.tell('The rent is paid.'); return; } const n = Math.min(50, P.cash, RENT - S.rent); if (n <= 0) { game.tell('You have nothing to pay with.'); return; } game.pay(-n); S.rent += n; A.play('chip', new V3(-.2, 1.3, 16.2), .8); game.tell(S.rent >= RENT ? 'That\'s the rent, all of it.' : `$${RENT - S.rent} still to pay.`); save(); }
  function props() {
    box = new THREE.Mesh(new THREE.BoxGeometry(.42, .30, .32), std(0x8a6038, .9)); const tape = new THREE.Mesh(new THREE.BoxGeometry(.06, .302, .322), std(0xc8a468, .5)); box.add(tape); box.visible = false; box.castShadow = true;
    mark = new THREE.Mesh(new THREE.BoxGeometry(.5, .34, .4), new THREE.MeshBasicMaterial({ color: 0x5affa0, transparent: true, opacity: .3, depthWrite: false })); mark.material.onBeforeCompile = W.woozy; mark.visible = false;
    const c = document.createElement('canvas'); c.width = 512; c.height = 704; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; note = new THREE.Mesh(new THREE.PlaneGeometry(.40, .55), std(0xffffff, .9, { map: t })); note.rotation.y = Math.PI / 2; note.position.set(-.236, 1.42, 16.17); note.userData = { c, t }; game.scene.add(box, mark, note);
  }
  function calendar() { // on the fridge: seven squares and the final notice
    const key = [S.night, S.rent].join(); if (key === noteKey) return; noteKey = key; const { c, t } = note.userData, x = c.getContext('2d'), F = (s, w = 800) => `${w} ${s}px "Alegreya Sans", system-ui, sans-serif`; x.fillStyle = '#efe6d0'; x.fillRect(0, 0, 512, 704); x.fillStyle = '#a81c14'; x.fillRect(0, 0, 512, 104); x.textAlign = 'center'; x.fillStyle = '#fff4e0'; x.font = F(62); x.fillText('FINAL NOTICE', 256, 74); x.fillStyle = '#2a201a'; x.font = F(54); x.fillText(`Rent: $${RENT}`, 256, 176); x.font = F(38, 600); x.fillText(S.rent >= RENT ? 'Paid. Thank you.' : `Paid so far: $${S.rent}`, 256, 228); x.fillText('Seven nights, or you are out.', 256, 282, 440);
    for (let i = 0; i < 7; i++) { const X = 40 + (i % 4) * 110, Y = 326 + (i / 4 | 0) * 170; x.strokeStyle = '#2a201a'; x.lineWidth = 5; x.strokeRect(X, Y, 100, 150); x.font = F(60); x.fillStyle = '#2a201a'; x.fillText(i + 1, X + 50, Y + 94); if (i + 1 < S.night) { x.strokeStyle = '#c0241a'; x.lineWidth = 11; x.beginPath(); x.moveTo(X + 14, Y + 16); x.lineTo(X + 86, Y + 134); x.moveTo(X + 86, Y + 16); x.lineTo(X + 14, Y + 134); x.stroke(); } } t.needsUpdate = true;
  }

  // ---- nights
  const place = (p) => K.place(p.x, p.z, p.yaw), wait = (ms) => new Promise((r) => setTimeout(r, ms)), lid = async (to, ms) => { const a = P.lid, t0 = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - t0) / ms); k.lid = a + (to - a) * q; P.lid = k.lid; if (q >= 1) break; await wait(16); } };
  function calm() { K.empty(); for (const n of game.people) { if (n.cfg.player) continue; if (n.state === 'fight' || n.state === 'follow') { n.foe = null; n.punch = null; n.hired = 0; n.state = 'return'; n.path = null; } n.met = false; n.lurk = false; } game.calm(); }
  function drop() { carry = 0; left = 0; if (slot) cut(slot); slot = null; if (mark) mark.visible = false; if (box) box.visible = false; }
  k.start = async (from) => {
    if (k.on || k.busy) return; k.busy = true; k.on = true; k.ended = null; if (!note) props(); S = from ? from.S : fresh(); P.cash = from ? from.cash : 20; game.out = true; P.drunk = P.stomach = 0; P.hp = 100; calm(); drop();
    add({ pos: note.position.clone(), r: .3, wall: true, label: () => S.rent >= RENT ? 'the rent is paid' : P.cash > 0 ? `pay $${Math.min(50, P.cash, RENT - S.rent)} of the rent, $${RENT - S.rent} left (you have $${P.cash})` : `$${RENT - S.rent} of the rent left, and you have nothing`, act: rent }); pile = add({ pos: BOXES, r: .5, label: () => S.worked === S.night ? 'tonight\'s boxes are done' : left ? 'pick up the next box' : 'start a shift, $60 for five boxes', act: lift });
    note.visible = true; await dawn(from ? 'The week goes on.' : 'You wake up behind on the rent, with $20, three people you owe, and Kyle on your couch. Get your life together in seven nights.', from ? 4200 : 7500);
  };
  async function dawn(text, ms) { calendar(); P.lid = k.lid = 1; place(HOME); K.setCard(`Night ${S.night} of 7`, text); save(); await wait(ms); K.setCard(null); P.fall = 0; k.lid = null; P.wake = 1; game.out = false; k.busy = false; shown = ''; show(); if (S.night === 1) game.tell('The rent notice is on the fridge.'); }
  k.sleep = () => { if (k.busy || game.out || k.ended) return; if (game.fighting || game.wanted) { game.tell(game.wanted ? 'Not while the police are after you.' : 'Not in the middle of a fight.'); return; } night('bed'); };
  async function night(how) {
    k.busy = true; game.out = true; show(); drop(); const sober = how === 'bed' && P.drunk + P.stomach < .15 && !S.used; if (how !== 'jail') await lid(1, 1200); const said = [];
    if (how === 'late') said.push('You were out until it got light, and slept where you dropped. That doesn\'t count as a sober night.'); else if (how === 'jail') said.push('You spent the night in a cell.'); else said.push(sober ? 'You went to bed sober.' : S.used ? 'You went to bed with Nico\'s stuff still in your blood.' : 'You went to bed drunk.');
    if (sober) S.sober++; const fine = done(), last = S.night >= 7; P.hp = 100; P.drunk = how === 'late' ? .12 : 0; P.stomach = P.crash = P.zip = 0; for (const q in P.hi) P.hi[q] = 0; calm(); if (fine || last) { await finish(fine); return; }
    S.night++; S.t = 0; S.used = 0; const g = k.goals().filter((q) => !q[2]); said.push(`Still to do: ${g.map((q) => `${q[0].toLowerCase()} ${q[1]}`).join(', ')}.`); await dawn(said.join(' '), 5200);
  }
  k.passed = (why) => { // after a blackout or an arrest: time is gone
    if (!k.on || k.ended || k.busy) return; if (why === 'bust') { night('jail'); return; } S.t += NIGHT * (why === 'ko' ? 1.5 : 2.5) / HOURS; };
  k.used = () => { if (k.on && S) S.used = S.night; };
  k.tick = (dt) => {
    if (!k.on || k.ended) { if (k.ended) { if (!k.over && k.lid == null) P.lid = Math.max(0, P.lid - dt * .7); after(dt); } return; } if (k.lid != null) P.lid = Math.max(P.lid, k.lid); show(); calendar(); if (k.busy || game.out) { box.visible = false; if (game.out && carry) { carry = 0; cut(slot); slot = null; mark.visible = false; } return; } S.t += dt;
    if (S.t > NIGHT - 36 && !k.warned) { k.warned = S.night; game.tell('It\'s nearly light. Get to bed.'); } if (k.warned && k.warned !== S.night) k.warned = 0; if (S.t >= NIGHT) { if (!game.fighting && !game.wanted) night('late'); else S.t = NIGHT; return; }
    box.visible = !!carry; if (carry) { const f = new V3(game.look.x, 0, game.look.z); if (f.lengthSq() < .01) f.set(0, 0, -1); f.normalize(); box.position.set(game.head.x + f.x * .46, game.head.y - .52, game.head.z + f.z * .46); box.rotation.y = Math.atan2(f.x, f.z); mark.material.opacity = .22 + .12 * Math.sin(performance.now() / 260); }
  };

  // ---- how it ends
  async function finish(good) {
    k.ended = good ? 'good' : 'bad'; forget(); show(); $('week').hidden = true; for (const b of [...mine]) cut(b); drop(); note.visible = false; S.end = 0; k.lid = null; P.lid = 1; for (const s of ['stars']) $(s).textContent = '';
    if (good) { const c = person('kyle'); if (c) { c.pos.set(60, 0, -70); c.gone = true; c.root.visible = c.blob.visible = c.bub.visible = false; } K.tidy(); place({ x: 6.2, z: 13.2, yaw: 1.45 }); K.setCard('The next morning', 'The rent is paid. Kyle\'s key is on the counter, and the couch is empty.'); }
    else { street(); K.tidy(); P.cash = 0; place(STREET); P.sit = 1; K.setCard('The next morning', 'The locks were changed before you woke up. Everything you owned was already on the kerb.'); }
    await wait(5200); K.setCard(null); P.fall = 0; P.wake = 1; k.said = 0;
  }
  const GOOD = ['It\'s quiet in here. It\'s yours.', 'Dale, Renee and Walt all said they\'d call.', 'Gus put you on the rota for next week.', 'You can go now.'], BAD = ['It\'s been weeks. You stopped counting nights.', 'The people going past have learned not to look.', 'Someone at the bar asked where you went. Nobody knew.', 'You had seven nights.'];
  function after(dt) { if (k.said === undefined || k.said > 9) return; S.end += dt; const L = k.ended === 'good' ? GOOD : BAD, i = Math.floor((S.end - 2) / 5.5); if (i >= k.said && i < L.length) { game.tell(L[i]); k.said = i + 1; } if (S.end > 2 + 5.5 * L.length) { k.said = 10; last(); } }
  function last() { P.lid = k.lid = 1; S = { ...S, mem: {}, amends: {} }; // nobody remembers any of it now
    const good = k.ended === 'good'; K.setCard(good ? 'You moved on' : 'You lost everything', good ? 'You got your life together, and you left the Last Round behind. The end.' : 'The week is over, and so is the game. If any of this is close to home, you can talk to someone. In the US, call or text 988, any time.', true); k.over = true; K.over(); }
  function street() { // your corner of the pavement
    if (dressed) return; dressed = new THREE.Group(); const g = dressed, at = (m, x, y, z, ry = 0, rx = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ'); m.receiveShadow = true; g.add(m); return m; }, r = (a, b) => a + Math.random() * (b - a), bx = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), card = std(0xffffff, .95, { map: board('#4d4137') }), card2 = std(0xffffff, .95, { map: board('#5a4c40') }), cloth = std(0x2c3440, .98), cloth2 = std(0x4a3a30, .98);
    at(bx(1.25, .012, 2.0, card), 8.85, .012, 19.4, .04); at(bx(.9, .01, 1.0, card2), 9.05, .022, 20.3, -.3); at(bx(.03, .8, 1.5, card2), 8.12, .4, 19.4, 0, 0, -.12);
    for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(rumple(new THREE.SphereGeometry(.24, 36, 24), .02), i % 3 ? cloth : cloth2); s.scale.set(r(1.0, 1.35), r(.28, .42), r(.8, 1.1)); at(s, 8.62 + r(-.1, .18), .08, 18.6 + i * .2, r(-.4, .4)); }
    const glass = [W.glassMat(0x8a3c08, .55), W.glassMat(0x2a5a20, .55)], bot = W.lathe([[0, 0], [.029, 0], [.031, .006], [.031, .125], [.026, .15], [.0145, .175], [.0125, .215], [.0145, .217], [.0145, .228], [.0105, .228]], 16), lab = new THREE.CylinderGeometry(.0318, .0318, .06, 16, 1, true).translate(0, .075, 0), labM = std(0xd8c89a, .8);
    for (let i = 0; i < 46; i++) { const b = new THREE.Group(); b.add(new THREE.Mesh(bot, glass[i % 5 ? 0 : 1]), new THREE.Mesh(lab, labM)); const up = Math.random() < .35, x = r(9.2, 10.5), z = r(18.0, 21.0); b.position.set(x, up ? .012 : .044, z); b.rotation.set(up ? 0 : Math.PI / 2, 0, up ? 0 : r(0, 6.28)); g.add(b); }
    const can = W.lathe([[0, .004], [.022, .003], [.026, 0], [.033, .010], [.033, .108], [.027, .120], [.025, .117], [0, .116]], 18).translate(0, -.06, 0), cm = [std(0xb01c14, .35, { metalness: .6 }), std(0xb8bcc0, .3, { metalness: .9 }), std(0x1a4a8a, .35, { metalness: .6 })]; for (let i = 0; i < 10; i++) at(new THREE.Mesh(can, cm[i % 3]), r(9.1, 10.6), .046, r(18.1, 20.9), 0, Math.PI / 2, r(0, 6.28));
    // used needles: a clear barrel, a plunger and a thin steel point
    const barrel = new THREE.CylinderGeometry(.0052, .0052, .062, 10), clear = W.glassMat(0xdfeaf0, .28), rod = new THREE.CylinderGeometry(.0028, .0028, .05, 6).translate(0, .05, 0), cap = new THREE.CylinderGeometry(.0085, .0085, .002, 10), white = std(0xe8e8e4, .5), hub = new THREE.CylinderGeometry(.002, .0045, .011, 8).translate(0, -.036, 0), orange = std(0xe86a1a, .5), pin = new THREE.CylinderGeometry(.0006, .0006, .03, 5).translate(0, -.055, 0), steel = std(0xc8ccd0, .25, { metalness: 1 });
    for (let i = 0; i < 17; i++) { const n = new THREE.Group(); const c1 = new THREE.Mesh(cap, white), c2 = new THREE.Mesh(cap, white); c1.position.y = .031; c2.position.y = .075; n.add(new THREE.Mesh(barrel, clear), new THREE.Mesh(rod, white), c1, c2, new THREE.Mesh(hub, orange), new THREE.Mesh(pin, steel)); n.position.set(r(9.0, 9.75), .029, r(18.7, 20.2)); n.rotation.set(Math.PI / 2, 0, r(0, 6.28)); n.scale.setScalar(1.35); g.add(n); }
    const bag = std(0x0b0b0d, .62); for (const [x, z, s] of [[8.4, 17.9, .3], [8.5, 21.2, .26], [8.85, 21.5, .2]]) { const b = new THREE.Mesh(rumple(new THREE.SphereGeometry(s, 36, 24), s * .09), bag); b.scale.y = .9; at(b, x, s * .8, z); }
    const cup = new THREE.Mesh(W.lathe([[0, .004], [.028, 0], [.038, .095], [.036, .095], [.027, .006], [0, .008]], 18), std(0xd8d0c0, .8)); at(cup, 9.95, .012, 19.45); const coin = new THREE.CylinderGeometry(.011, .011, .002, 12), cop = std(0xa86a34, .35, { metalness: .9 }); for (let i = 0; i < 3; i++) at(new THREE.Mesh(coin, cop), 9.9 + r(-.12, .12), .014, 19.55 + r(-.12, .14));
    game.scene.add(g);
  }
  return k;
}
