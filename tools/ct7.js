// the flat and Kyle: greeting, stealing, picking a fight, being knocked out, killed, and the bed
module.exports = async (pg, shot) => {
  await require('./city_pre.js')(pg);
  const r = await pg.evaluate(() => {
    const G = LR.game, o = {}, k = G.people.find((n) => n.id === 'kyle'), said = [], say = k.say.bind(k); k.say = (c, p) => { said.push(c); return say(c, p); }; const tells = [];
    k.drink = () => {}; LR.begin(); LR.go(12, 13.2, 1.57, 0); LR.run(1); o.outside = [k.state, said.length]; LR.go(5.5, 13.2, 1.57, 0); LR.run(2); o.greet = said.slice();
    const c0 = G.cash; let t = 0; while (G.cash === c0 && t < 40) { LR.run(.5); t += .5; } o.stole = [c0, G.cash, t, k.took, document.querySelector('#toast').textContent, said.slice(-1)]; LR.run(6); o.backHome = [k.state, +k.pos.x.toFixed(1), +k.pos.z.toFixed(1)];
    return o;
  }); console.log(JSON.stringify(r)); await shot('w0');
  console.log(JSON.stringify(await pg.evaluate(() => { const G = LR.game, k = G.people.find((n) => n.id === 'kyle'), o = {}, V = k.pos.constructor, d = new V(-1, 0, 0); k.provoke(); const hp0 = LR.P.hp; LR.run(3); o.fight = [k.state, 'hp', hp0, LR.P.hp, 'fighting', !!G.fighting]; return o; }))); await shot('w1');
  console.log(JSON.stringify(await pg.evaluate(() => { const G = LR.game, k = G.people.find((n) => n.id === 'kyle'), o = {}, V = k.pos.constructor, d = new V(-1, 0, 0); LR.P.hp = 100; const c = G.cash, took = k.took; let n = 0; while (k.state !== 'ko' && n < 40) { LR.P.hp = 100; k.hit(d, 14, 'head', k.headPos(new V())); n++; LR.run(.5); } o.ko = [k.state, n, 'cash', c, G.cash, 'took', took, k.took, 'wanted', G.wanted]; LR.run(26); o.up = [k.state, k.hp]; LR.run(12); o.later = [k.state, +k.pos.x.toFixed(1), +k.pos.z.toFixed(1), k.sore]; return o; })));
  console.log(JSON.stringify(await pg.evaluate(() => { const G = LR.game, k = G.people.find((n) => n.id === 'kyle'), o = {}, V = k.pos.constructor, d = new V(-1, 0, 0); k.hit(d, 900, 'head', k.headPos(new V()), false, { kind: 'pistol', part: 'head', dist: 2 }); LR.run(1); o.dead = [k.state, k.dead, 'wanted', G.wanted]; return o; })));
  console.log(JSON.stringify(await pg.evaluate(async () => { const G = LR.game, o = {}, k = G.people.find((n) => n.id === 'kyle'); LR.go(20, 40, 0, 0); LR.run(52); o.revived = [k.state, k.dead]; LR.go(1, 11.4, .5, -.6); LR.P.hp = 20; LR.P.drunk = .8; LR.run(.3); o.hint = document.querySelector('#hint') && document.querySelector('#hint').textContent; const b = LR.buttons ? LR.buttons.find((q) => q.label() === 'sleep it off') : null; o.bed = !!b; if (b) { b.act(); await new Promise((r) => setTimeout(r, 2600)); o.slept = [LR.P.hp, LR.P.drunk, LR.P.nap]; } return o; }))); await shot('w2');
  console.log(JSON.stringify(await pg.evaluate(() => { const V = LR.game.head.constructor, W = LR.W || null; if (!W) return 'no W'; const p = W.findPath(new V(12, 0, 30), new V(2, 0, 12)); return p.map((q) => [+q.x.toFixed(1), +q.z.toFixed(1)]); })));
};
