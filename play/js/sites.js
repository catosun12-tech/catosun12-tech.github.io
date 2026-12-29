// Where the shops are. Every shop is modelled in the same frame (x -4..4, street at z = 0, back wall at z = -9) and turned to face its street.
export const W2 = 4, DEEP = 9, HIGH = 3.4;
// id, name on the sign, facing, wall plane, centre along the wall, sign colour, keeper: [body, sex, name, tint, voice]
export const SITES = [
  ['pawn', 'Second Chance Pawn', 'z-', 40.5, 39.5, '#ffd23b', ['Male_Adult_08', 'm', 'Morty', null, 'shopm2']],
  ['liquor', 'Bottom Shelf', 'z-', 40.5, 48.5, '#ff2a4a', ['Male_Adult_04', 'm', 'Lenny', null, 'shopm1']],
  ['hardware', 'Grip & Sons', 'z+', -27.5, 30.5, '#ffa52a', ['Male_Adult_03', 'm', 'Mr. Grip', null, 'shopm2']],
  ['volt', 'Volt', 'z+', -27.5, 39.5, '#4a9cff', ['Male_Adult_20', 'm', 'Sunil', [.6, .75, 1], 'shopm1']],
  ['bakery', "Rosa's Bakery", 'x+', 60, -6.5, '#ff9ab0', ['Female_Adult_14', 'f', 'Rosa', null, 'shopf2']],
  ['diner', 'Moonlight Diner', 'x+', 60, 2.5, '#5affb0', ['Female_Adult_01', 'f', 'Peg', [.9, 1, .85], 'shopf1']],
  ['arcade', 'Pixel Palace', 'x+', 60, 11.5, '#c05aff', ['Male_Adult_16', 'm', 'Dex', [.7, .6, 1], 'shopm1']],
  ['halo', 'Halo Jewellers', 'x+', 60, 20.4, '#ffe08a', ['Business_Male_07', 'm', 'Mr. Vale', null, 'shopm2']],
  ['thread', 'Thread & Co', 'x+', 60, -42, '#f4ecd8', ['Female_Adult_05', 'f', 'Ines', null, 'shopf1']],
  ['iron', 'Iron House Gym', 'x+', 60, -51, '#ff5a2a', ['Male_Adult_02', 'm', 'Big Al', [1, .7, .6], 'shopm2']],
  ['wash', 'Spin City', 'x+', 60, 54.6, '#46d8ff', ['Female_Adult_09', 'f', 'Dot', [.7, .9, 1], 'shopf2']],
  ['nine', 'Nine Lives Garage', 'x+', 60, 63.6, '#ffb52e', ['Male_Adult_13', 'm', 'Stitch', [.6, .7, .9], 'shopm2']],
  ['bank', 'First City Bank', 'x-', 76, -33, '#ffe08a', ['Business_Male_01', 'm', 'Mr. Penny', [1, .95, .85], 'shopm1']],
  ['pizza', 'Slice of Night', 'x-', 76, -42, '#ff5a2a', ['Male_Adult_14', 'm', 'Sal', [1, .8, .75], 'shopm1']],
  ['chemist', 'Corner Chemist', 'x-', 76, -51, '#3dff8c', ['Female_Adult_14', 'f', 'Dr. Moss', [.8, 1, .95], 'shopf1']],
  ['rose', 'Iron Rose Tattoo', 'x-', 76, 45.6, '#ff3b6a', ['Female_Adult_05', 'f', 'Inka', [.6, .55, .6], 'shopf2']],
  ['lowe', 'Low E Music', 'x-', 76, 54.6, '#ff8a3a', ['Male_Adult_03', 'm', 'Otis', [.8, .7, .6], 'shopm2']],
  ['books', 'Dust Jacket Books', 'x-', 76, 63.6, '#ffd9a0', ['Female_Adult_09', 'f', 'Mrs. Page', [1, .9, .7], 'shopf2']],
  ['petal', 'Petal Pusher', 'z+', -27.5, 91, '#8aff7a', ['Female_Adult_01', 'f', 'Fern', [.75, 1, .7], 'shopf1']],
  ['toys', 'Tin Robot Toys', 'z+', -27.5, 100, '#ffd23b', ['Male_Adult_20', 'm', 'Pip', [1, .85, .6], 'shopm1']],
  ['sports', 'Home Run Sports', 'z-', 40.5, 91, '#6aff7a', ['Male_Adult_04', 'm', 'Coach', [.7, 1, .75], 'shopm2']],
  ['party', 'Party Town', 'z-', 40.5, 100, '#ff56c8', ['Male_Adult_08', 'm', 'Bobo', [1, .7, 1], 'shopm1']],
  ['bang', 'Big Bang Fireworks', 'x-', 128, 1.5, '#ffb52e', ['Male_Adult_16', 'm', 'Sparky', [1, .75, .5], 'shopm2']],
  ['bail', 'Bail & Appeal', 'x-', 128, 10.5, '#ffe08a', ['Business_Male_07', 'm', 'Saul Goodnight', [.85, .9, 1], 'shopm1']],
].map(([id, name, f, k, a, col, who]) => {
  const rot = { 'z+': 0, 'x+': Math.PI / 2, 'z-': Math.PI, 'x-': -Math.PI / 2 }[f], c = Math.round(Math.cos(rot)), s = Math.round(Math.sin(rot)), ox = f[0] === 'x' ? k : a, oz = f[0] === 'x' ? a : k;
  const at = (x, z) => [ox + x * c + z * s, oz - x * s + z * c], box = (x0, x1, z0, z1) => { const [ax, az] = at(x0, z0), [bx, bz] = at(x1, z1); return { x0: Math.min(ax, bx), x1: Math.max(ax, bx), z0: Math.min(az, bz), z1: Math.max(az, bz) }; };
  return { id, name, f, k, a, col, who, rot, ox, oz, at, box, in: box(-W2, W2, -DEEP, 0), door: at(2.65, .9), nx: s, nz: c };
});
export const site = (id) => SITES.find((s) => s.id === id);
export const siteAt = (p, m = 0) => SITES.find((s) => p.x > s.in.x0 - m && p.x < s.in.x1 + m && p.z > s.in.z0 - m && p.z < s.in.z1 + m) || null;
// the part of a wall [a0, a1] on plane k facing f that is not a shop front
export function gaps(f, k, a0, a1) { let L = [[a0, a1]]; for (const s of SITES) if (s.f === f && Math.abs(s.k - k) < .01) L = L.flatMap(([p, q]) => (s.a + W2 <= p || s.a - W2 >= q ? [[p, q]] : [[p, s.a - W2], [s.a + W2, q]].filter(([x, y]) => y - x > .02))); return L; }
// a solid block with rooms cut out of it: boxes [x0, x1, z0, z1]
export function solid(x0, x1, z0, z1, rooms) {
  const R = rooms.filter((r) => r.x0 < x1 && r.x1 > x0 && r.z0 < z1 && r.z1 > z0), zs = [...new Set([z0, z1, ...R.flatMap((r) => [r.z0, r.z1])])].filter((z) => z >= z0 && z <= z1).sort((a, b) => a - b), out = [];
  for (let i = 0; i + 1 < zs.length; i++) { const m = (zs[i] + zs[i + 1]) / 2; let x = x0; for (const r of R.filter((q) => q.z0 < m && q.z1 > m).sort((a, b) => a.x0 - b.x0)) { if (r.x0 > x + .01) out.push([x, r.x0, zs[i], zs[i + 1]]); x = Math.max(x, r.x1); } if (x1 > x + .01) out.push([x, x1, zs[i], zs[i + 1]]); }
  return out;
}
