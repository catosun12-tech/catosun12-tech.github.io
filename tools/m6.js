// a guest shops at the grocery, and the host sees it
module.exports = async (mk) => {
  const H = await mk('host'); await H.click('#mp summary'); await H.fill('#mpName', 'Alex'); await H.click('#mpHost'); await H.waitForFunction(() => /open/.test(document.getElementById('mpS').textContent)); const link = await H.inputValue('#mpUrl');
  const G = await mk('guest', '?room=' + link.split('room=')[1]); await G.fill('#mpName', 'Sam'); await G.click('#mpJoin'); await G.waitForFunction(() => LR.game.net.on && LR.game.net.avatars().length, null, { timeout: 30000 }); await H.click('#play'); await G.click('#play');
  for (const q of [H, G]) await q.waitForFunction('LR.city && LR.city.open', null, { timeout: 60000, polling: 300 });
  await H.evaluate(() => LR.go(6.4, -8.8)); await G.waitForFunction(() => LR.game.props.some((d) => d.kn === 'apple' && d.sale), null, { timeout: 30000 });
  await G.J('buys an apple', async () => { LR.P.hp = 40; const d = LR.game.props.find((q) => q.kn === 'apple' && q.sale); LR.go(5.7, d.position.z); LR.at(d.world().clone()); await LR.wait(700); LR.useKey(); await LR.wait(700); const it = LR.D.R.item; window.nid = it && it.nid; return [it && it.kn, LR.P.cash]; }); const nid = await G.evaluate('window.nid');
  await H.J('host sees', (n) => { const d = LR.game.props.find((q) => q.nid === n); return [!!d, d && d.kn, d && !!d.held, d && d.sale]; }, nid);
  await G.J('eats it', async () => { LR.press(); for (let i = 0; i < 60 && LR.D.R.item; i++) await LR.wait(200); LR.release(); return [!!LR.D.R.item, Math.round(LR.P.hp), document.querySelector('#toast').textContent]; }); await G.waitForTimeout(700); await H.J('gone for host', (n) => !LR.game.props.some((q) => q.nid === n), nid);
};
