// Sound: positional one-shots, looping music/crowd, NPC voices with lip data.
import * as THREE from 'three';
export const listener = new THREE.AudioListener();
const ctx = listener.context, buf = {}, voiceBuf = {};
let voices = null, blob = null, busFilter, music, crowd, rain, drag = 0, ready = false;
const SFX = ['clink0','clink1','clink2','smash0','smash1','punch0','punch1','punch2','punch3','whoosh','thud','gulp0','gulp1','gulp2','pour','set','step0','step1','step2','hic','burp','heart','door','splat','crack','pistol','shotgun','dry','reload','chop','gib'];
const MORE = ['revolver','smg','rifle','hunter','pump','boom','siren','reel','win','lose','card','chip','press','ball','engine'];
let hum = null;
export async function loadMore() { await Promise.all(MORE.concat('traffic').map(async (n) => { buf[n] = await ctx.decodeAudioData(await get(`audio/${n}.mp3`)); })); }
const get = (u) => fetch(u).then((r) => { if (!r.ok) throw Error(u); return r.arrayBuffer(); });

export async function loadAudio() {
  busFilter = ctx.createBiquadFilter(); busFilter.type = 'lowpass'; busFilter.frequency.value = 20000;
  listener.setFilter(busFilter);
  await Promise.all([
    ...SFX.map(async (n) => { buf[n] = await ctx.decodeAudioData(await get(`audio/${n}.mp3`)); }),
    fetch('audio/voices.json').then((r) => r.json()).then((j) => { voices = j; }),
    get('audio/voices.bin').then((b) => { blob = b; }),
    ...['music', 'crowd', 'rain'].map(async (n) => { buf[n] = await ctx.decodeAudioData(await get(`audio/${n}.mp3`)); }),
  ]);
  ready = true;
}
export function startAmbience(scene) {
  if (ctx.state === 'suspended') ctx.resume();
  if (!ready || music) return;
  music = new THREE.PositionalAudio(listener); music.setBuffer(buf.music); music.setLoop(true);
  music.setRefDistance(3.2); music.setRolloffFactor(.55); music.setVolume(.55); music.position.set(-5.5, 1, -1.25); scene.add(music); music.play();
  crowd = new THREE.Audio(listener); crowd.setBuffer(buf.crowd); crowd.setLoop(true); crowd.setVolume(.20); crowd.play();
  rain = new THREE.Audio(listener); rain.setBuffer(buf.rain); rain.setLoop(true); rain.setVolume(.02); rain.play();
}
// 0 = in the bar, 1 = out in the alley with the door shut
// city: how far out into the streets you are; indoors: 1 in the casino, .4 in the shop
export function setOutside(k, cityK = 0, hall = 0) {
  if (!music) return; music.setVolume(.55 * (1 - .8 * k) * (1 - cityK)); crowd.setVolume(.20 * (1 - .9 * k) + .16 * (hall === 1 ? 1 : 0)); rain.setVolume((.02 + .30 * k) * (hall ? .12 : 1));
  if (!hum && buf.traffic) { hum = new THREE.Audio(listener); hum.setBuffer(buf.traffic); hum.setLoop(true); hum.setVolume(0); hum.play(); } if (hum) hum.setVolume(.42 * cityK * (hall ? .1 : 1));
}
export function setDrag(k) { drag = k; }
// drunk 0..1.2 muffles the world and drags the jukebox down in pitch
export function setDrunkAudio(d, t) {
  if (!ready) return;
  busFilter.frequency.setTargetAtTime(20000 * Math.pow(.055, Math.min(1, Math.max(0, d - .25) * 1.1)), ctx.currentTime, .3);
  if (music) music.setPlaybackRate((1 - .07 * d * (.6 + .4 * Math.sin(t * .7))) * (1 - .22 * drag));
}
export function fadeAll(v, s = .8) { listener.gain.gain.setTargetAtTime(v, ctx.currentTime, s); }
const panners = [];
export function play(name, pos, vol = 1, rate = 1) {
  const n = Array.isArray(name) ? name[Math.random() * name.length | 0] : name;
  if (!ready || !buf[n] || ctx.state !== 'running') return;
  const s = ctx.createBufferSource(); s.buffer = buf[n]; s.playbackRate.value = rate * (.94 + Math.random() * .12);
  const g = ctx.createGain(); g.gain.value = vol; s.connect(g);
  if (pos) {
    const p = ctx.createPanner(); p.panningModel = 'HRTF'; p.refDistance = 1.2; p.rolloffFactor = 1.1;
    p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; g.connect(p); p.connect(listener.getInput());
  } else g.connect(listener.getInput());
  s.start(); return s;
}
// small synthesised sounds: piano keys, alarms, drills
export function tone(f, pos, kind = 'sine', len = .5, vol = .3) {
  if (ctx.state !== 'running') return; const t = ctx.currentTime, g = ctx.createGain(); let out = g; if (pos) { const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.refDistance = 2.5; p.rolloffFactor = 1; p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; g.connect(p); out = p; } out.connect(listener.getInput());
  const soft = kind === 'piano' || kind === 'pluck'; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); if (soft) g.gain.exponentialRampToValueAtTime(.0008, t + len); else { g.gain.setValueAtTime(vol, t + len * .8); g.gain.exponentialRampToValueAtTime(.0008, t + len); }
  for (const [m, a] of soft ? [[1, 1], [2.001, .45], [3.003, .2], [4.01, kind === 'pluck' ? .22 : .07]] : [[1, 1]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = soft ? (kind === 'pluck' ? 'triangle' : 'sine') : kind; o.frequency.value = f * m; q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + len + .02); }
}
export function loopAt(name, pos, vol = 1, rate = 1) { // returns the way to stop it
  if (!buf[name]) return () => {}; const a = pos ? new THREE.PositionalAudio(listener) : new THREE.Audio(listener), o = new THREE.Object3D(); a.setBuffer(buf[name]); a.setLoop(true); a.setVolume(vol); a.setPlaybackRate(rate); if (pos) { a.setRefDistance(2.4); a.setRolloffFactor(1.2); o.position.copy(pos); } o.add(a); o.updateMatrixWorld(true); a.play(); const f = () => { a.stop(); a.disconnect(); }; f.a = a; return f;
}
export const CLINK = ['clink0','clink1','clink2'], SMASH = ['smash0','smash1'], PUNCH = ['punch0','punch1','punch2','punch3'], GULP = ['gulp0','gulp1','gulp2'], STEP = ['step0','step1','step2'];

const last = {};
export function pickLine(who, cat) {
  if (!voices) return null;
  const ks = Object.keys(voices).filter((k) => k.startsWith(`${who}_${cat}_`)); if (!ks.length) return null;
  let k; do k = ks[Math.random() * ks.length | 0]; while (ks.length > 1 && k === last[who + cat]);
  last[who + cat] = k; return k;
}
// Returns a handle with text and lip(t) -> [open, round, hiss]
export function speak(key, holder, slur = 0) {
  const v = voices && voices[key]; if (!v) return null;
  const rate = 1 - .13 * slur, h = { text: v.t, dur: v.l.length / 3 * .04 / rate, t0: ctx.currentTime, node: null, on: true };
  h.lip = () => { const i = Math.floor((ctx.currentTime - h.t0) * rate / .04) * 3; return i >= 0 && i < v.l.length ? [v.l[i] / 9, v.l[i + 1] / 9, v.l[i + 2] / 9] : null; };
  h.done = () => ctx.currentTime - h.t0 > h.dur + .1;
  h.stop = () => { try { h.node && h.node.stop(); } catch (e) { /* already ended */ } h.on = false; h.t0 = -1e9; };
  (async () => {
    voiceBuf[key] ||= await ctx.decodeAudioData(blob.slice(v.o, v.o + v.n));
    if (!h.on || ctx.state !== 'running') return;
    const s = ctx.createBufferSource(); s.buffer = voiceBuf[key]; s.playbackRate.value = rate;
    if (slur > .3) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 1.7; g.gain.value = .035 * slur; o.connect(g); g.connect(s.playbackRate); o.start(); s.onended = () => o.stop(); }
    const p = ctx.createPanner(); p.panningModel = 'HRTF'; p.refDistance = 1.5; p.rolloffFactor = .9; p.positionX.value = holder.x; p.positionY.value = holder.y; p.positionZ.value = holder.z;
    const g = ctx.createGain(); g.gain.value = 1.35; s.connect(g); g.connect(p); p.connect(listener.getInput()); h.t0 = ctx.currentTime; h.node = s; s.start();
  })();
  return h;
}
