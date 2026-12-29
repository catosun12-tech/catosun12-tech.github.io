// sleep in the flat's bed in VR, by pressing it
module.exports = async (pg, shot) => { const J = await require('./vr_pre.js')(pg);
  await J(async () => { LR.put(.9, 11.35, 0); await LR.xw(900); LR.P.hp = 30; LR.P.drunk = .7; const b = LR.buttons.find((q) => q.label() === 'sleep it off'), R = __xr.controllers.right; LR.rig.updateMatrixWorld(true); LR.at(R, b.pos.x, b.pos.y + .3, b.pos.z + .4); await LR.xw(700); const hint = JSON.parse(LR.hudVR().state())[0].hint; LR.at(R, b.pos.x, b.pos.y, b.pos.z); await LR.xw(900); const nap = LR.P.nap; await LR.xw(3500); return ['bed', hint, nap, LR.P.hp, LR.P.drunk]; });
};
