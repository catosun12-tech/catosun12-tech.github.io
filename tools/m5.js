// Kyle robs a guest, and the guest gets it back
module.exports = async (mk) => {
  const H = await mk('host'); await H.click('#mp summary'); await H.fill('#mpName', 'Alex'); await H.click('#mpHost'); await H.waitForFunction(() => /open/.test(document.getElementById('mpS').textContent)); const link = await H.inputValue('#mpUrl');
  const G = await mk('guest', '?room=' + link.split('room=')[1]); await G.fill('#mpName', 'Sam'); await G.click('#mpJoin'); await G.waitForFunction(() => LR.game.net.on && LR.game.net.avatars().length, null, { timeout: 30000 });
  await H.click('#play'); await G.click('#play');
  for (const q of [H, G]) await q.waitForFunction('LR.city && LR.city.open', null, { timeout: 60000, polling: 300 });
  await H.evaluate(() => LR.go(20, 34)); await G.evaluate(() => LR.go(5.4, 13.2, 1.5)); await G.waitForTimeout(2500); await G.J('at', () => [LR.P.pos.x, LR.P.pos.z, LR.game.head.x, LR.game.head.z, LR.on, document.body.className]); await H.evaluate(() => { const k = LR.game.people.find((n) => n.id === 'kyle'); k.drink = () => {}; k.wait = .5; });
  const st = () => { const k = LR.game.people.find((n) => n.id === 'kyle'); return [LR.P.cash, k.state, k.took, 'wait', k.wait, 'lurk', k.lurk, 'drink', k.drinking, 'sore', k.sore, 'fight', LR.game.fighting, 'who', k.who && k.who.head.x.toFixed(1), k.who && k.who.head.z.toFixed(1), k.pos.x.toFixed(1), document.querySelector('#toast').textContent]; };
  await G.waitForFunction(() => LR.P.cash < 60, null, { timeout: 40000, polling: 300 }).catch(() => console.log('not robbed')); await H.J('host', st); await G.J('guest', st);
  await H.evaluate(() => { const k = LR.game.people.find((n) => n.id === 'kyle'); k.hp = 5; }); await G.evaluate(() => { const k = LR.game.people.find((n) => n.id === 'kyle'), V = k.pos.constructor; k.hit(new V(-1, 0, 0), 20, 'head', k.headPos(new V())); }); await G.waitForTimeout(3000); await H.J('host after', st); await G.J('guest after', st);
};
