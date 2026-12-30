{
const RAD = Math.PI / 180, CAM = { mode: '3d', bare: true, cam: { yaw: 0.35, pitch: 0.2 }, hint: 'Drag to look around.' }, at3 = v => `(${v.map(x => n2(x, 1)).join(', ')})`;
// Atoms and bonds in space. The dots get their colour from the kind of atom, the letters sit on them.
const HUE = { C: 'ink', H: 'soft', O: 'v', N: 'q' }, mol = (id, P, E, kind, { hue = i => HUE[kind[i]], letters = true, size = i => (kind[i] === 'H' ? 9 : 14) } = {}) => [segs(id + 'e', E.flatMap(([a, b]) => [P[a], P[b]]), 'soft', { w: 5, alpha: 0.6 }), ...P.map((p, i) => dots(id + i, [p], hue(i), { size: size(i) })), ...(letters ? P.map((p, i) => ({ id: id + 't' + i, type: 'text', pts: [p], text: kind[i], col: 'card', size: 13 })) : [])];
// Butane: four carbon atoms in a chain and ten hydrogen atoms. Bond lengths in angstrom, the twist in the middle in degrees.
const KIND = [...'CCCCHHHHHHHHHH'], BONDS = [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [2, 6], [2, 7], [0, 8], [0, 9], [0, 10], [3, 11], [3, 12], [3, 13]], BUTANE = Stat.keep(tw => { const b = [-0.77, 0, 0], c = [0.77, 0, 0], a = [-0.77 + 1.54 * Math.cos(112 * RAD), 0, 1.54 * Math.sin(112 * RAD)], d = Net.grow(a, b, c, 1.54, 112, tw), H = [Net.grow(d, c, b, 1.09, 109, tw + 121), Net.grow(d, c, b, 1.09, 109, tw - 121), Net.grow(a, b, c, 1.09, 109, tw + 121), Net.grow(a, b, c, 1.09, 109, tw - 121), ...[60, 180, 300].map(t => Net.grow(c, b, a, 1.09, 111, t)), ...[60, 180, 300].map(t => Net.grow(b, c, d, 1.09, 111, t))]; return [a, b, c, d, ...H]; });
// Step 1: the drawing on paper and the shape in space.
const PAPER = [[-2.1, 0, 0], [-0.7, 0, 0], [0.7, 0, 0], [2.1, 0, 0], [-0.7, 0, 1.1], [-0.7, 0, -1.1], [0.7, 0, 1.1], [0.7, 0, -1.1], [-2.1, 0, 1.1], [-3.1, 0, 0], [-2.1, 0, -1.1], [2.1, 0, 1.1], [3.1, 0, 0], [2.1, 0, -1.1]], open1 = s => { const t = within(s.open1, 0, 1), B = BUTANE(65); return { t, P: PAPER.map((p, i) => V.mix(p, B[i], t)) }; };
// Step 2: a water molecule that is turned and lifted.
const WATER = [[0, 0, 0], ...[-52.25, 52.25].map(a => [0.96 * Math.sin(a * RAD), 0, -0.96 * Math.cos(a * RAD)])], w2 = s => { const T = Net.turn3([0.25, 1, 0.3], within(s.spin2, 0, 360) * RAD); return WATER.map(p => V.add(M.mul(T, p), [0, 0, within(s.lift2, -1, 1)])); };
// Step 3: a cloud of 24 atoms. Everybody talks to all others that are close enough.
const CLOUD = (() => { const r = Stat.rng(8), P = []; for (let t = 0; P.length < 24 && t < 9000; t++) { const p = Sig.make(3, () => 4.6 * r() - 2.3); if (V.len(p) < 2.4 && P.every(q => Net.gap(p, q) > 1)) P.push(p); } return P; })(), c3 = Stat.keep(cut => { const E = Net.near(CLOUD, cut); return { E, parts: Math.max(...Net.pieces(24, E)) + 1 }; }), cut3 = s => c3(+within(s.cut3, 0.8, 4).toFixed(2));
// Step 4: eight soft rulers, one for each whole number.
const MARKS4 = [1, 2, 3, 4, 5, 6, 7, 8], awake4 = Stat.keep(w => { const N = span(1, 8, 280).map(d => Net.rulers(d, MARKS4, w).filter(v => v > 0.5).length); return [Math.min(...N), Math.max(...N)]; }), r4 = s => { const w = +within(s.wide4, 0.1, 2).toFixed(2), d = within(s.dist4, 1, 8); return { w, d, v: Net.rulers(d, MARKS4, w), range: awake4(w) }; };
// Step 5: three atoms, two equal bonds and the bend between them.
const b5 = s => { const g = within(s.bend5, 60, 180), C = [0, 3.1], one = f => [1.7 * f * Math.sin(g / 2 * RAD), -1.7 * Math.cos(g / 2 * RAD)], A = V.add(C, one(-1)), B = V.add(C, one(1)); return { g, C, A, B, ends: 2 * Math.sin(g / 2 * RAD), pull: 2 * Math.cos(g / 2 * RAD) }; };
// Step 6: the twist in the middle of butane.
const tw6 = s => { const g = within(s.twist6, 0, 360), P = BUTANE(g); return { g, P, ends: Net.gap(P[0], P[3]) }; };
// Step 7: three atoms on springs, the picture turned by some degrees around the middle.
const MID7 = [0, 2.5], TRI = [[0, 1], [0, 2], [1, 2]], REST7 = 1.8, t7 = s => { const T = M.turn(within(s.turn7, 0, 360)), P = s.spots7.slice(0, 3).map(p => [within(p[0], -2, 2), within(p[1], -1.7, 1.7)]), Q = P.map(p => M.mul(T, p)), { energy, F } = Net.springs(Q, TRI, REST7); return { Q: Q.map(p => V.add(p, MID7)), energy, F }; };

Kit.add({
  id: 'space', tab: 'In space', title: 'Nets with a place in space',
  intro: 'A molecule is a net too: atoms are dots, bonds are lines. But now every dot has a real place, and the shape decides whether something smells, heals or poisons. Here everything comes together: nets, messages, and the turning from lesson 1.',
  state: { open1: 0, spin2: 30, lift2: 0, cut3: 1, dist4: 3.3, wide4: 0.2, bend5: 90, twist6: 65, turn7: 0, spots7: [[-1.5, -0.5], [1.2, -0.9], [0.5, 1.4]], turn8: 0, steps8: 0, ell: 1, turn9: 0, tries10: 5, far10: 2, drug: [-1.9, 2.9], turn11: 0, xa: [1, 2, 0], xb: [2, 0, 2], we: 0.5, kk: 2, rr: 1 },
  steps: [
    { name: 'Paper is flat', title: 'A molecule is a net with places', ...CAM, r: 2.9, c: [0, 0, 0],
      text: 'This is <b>butane</b>, the gas in a lighter: 4 carbon and 10 hydrogen atoms. On paper it is flat. The lines are right, but the places are not. Pull it up into <b>space</b> and look at it from all sides. The net is the same before and after. The <b>shape</b> is new.',
      draw: s => mol('m', open1(s).P, BONDS, KIND),
      rows: () => [['Atoms', 14], ['Bonds', 13]],
      more: 'Such a net carries three things: a list of features for each atom (what is it?), the bonds, and a <b>place</b> with three numbers for each atom. For a crystal the net goes on for ever: what leaves on the right comes in again on the left.',
      controls: [{ key: 'open1', label: 'From paper into space', min: 0, max: 1, step: 0.05, show: x => pct(x, 0) }], sweep: { key: 'open1', path: [0, 0.9], ms: 4000 },
      try: { say: 'bring every atom to its true place in space.', show: { open1: 1 }, ok: s => s.open1 >= 0.999, won: 'Now turn it with your finger or mouse.' } },
    { name: 'Turn the water', title: 'Numbers change, distances stay', ...CAM, r: 1.9, c: [0, 0, 0],
      text: 'A water molecule. Turn it and lift it, and look at the table: all <b>places</b> change. But it is still the same water, and nothing about it is different. What stays are the <b>distances</b> between the atoms. So feed the network with distances, and it cannot be fooled by turning.',
      draw: s => mol('m', w2(s), [[0, 1], [0, 2]], ['O', 'H', 'H'], { hue: i => ['v', 'k', 'soft'][i], size: i => (i ? 15 : 23) }),
      rows: s => { const P = w2(s); return [['Orange H is at', at3(P[1])], ['Grey H is at', at3(P[2])], ['From O to H', Net.gap(P[0], P[1])], ['From H to H', Net.gap(P[1], P[2])]]; }, worked: 'In angstrom. One angstrom is a ten millionth of a millimetre.',
      more: 'The first well-known network of this kind is <b>SchNet</b> from 2017. Its messages depend only on what the neighbours are and how far away they are. So its answer, for example the energy, is the same for every turned copy, without any training for it.',
      controls: [{ key: 'spin2', label: 'Turn', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }, { key: 'lift2', label: 'Lift', min: -1, max: 1, step: 0.1 }], sweep: { key: 'spin2', path: [30, 350], ms: 6000 },
      try: { say: 'turn it so that both H are higher than the O.', show: { spin2: 180 }, ok: s => { const P = w2(s); return P[1][2] > P[0][2] + 0.05 && P[2][2] > P[0][2] + 0.05; }, won: 'Upside down, and both distances are as before.' } },
    { name: 'Who is near?', title: 'Draw the lines yourself', ...CAM, r: 2.7, c: [0, 0, 0],
      text: 'In space atoms also feel each other <b>without a bond</b>. So we join all that are nearer than a <b>cutoff</b>. If it is too short, the net falls into pieces and no message gets through. If it is too long, nearly everybody is joined to everybody, and the work explodes.',
      draw: s => { const q = cut3(s), G = Net.pieces(24, q.E); return [segs('e', q.E.flatMap(([a, b]) => [CLOUD[a], CLOUD[b]]), 'soft', { w: 1.6, alpha: 0.55 }), ...CLOUD.map((p, i) => dots('d' + i, [p], q.parts === 1 ? 'q' : ['q', 'k', 'v'][G[i] % 3], { size: 10 }))]; },
      rows: s => { const q = cut3(s); return [['Pieces', q.parts, { max: 24, col: 'v' }], ['Lines', q.E.length, { max: 276, col: 'q' }]]; },
      more: 'Typical cutoffs are 5 or 6 angstrom, about four bonds long. To stop an atom from appearing with a bang when it crosses the border, its message is faded out smoothly towards the cutoff. A sudden step in the energy would mean an endless force.',
      controls: [{ key: 'cut3', label: 'Cutoff', min: 0.8, max: 4, step: 0.05 }], sweep: { key: 'cut3', path: [0.8, 3.6], ms: 5000 },
      try: { say: 'join all into one piece with at most 60 lines.', show: { cut3: 1.6 }, ok: s => { const q = cut3(s); return q.parts === 1 && q.E.length <= 60; }, won: 'All are connected, and hardly any line is wasted.' } },
    { name: 'Soft rulers', title: 'How a network reads a distance', ...DESK,
      text: 'One number for a distance is hard to work with. So we ask eight <b>soft rulers</b>: each wakes up when the distance is close to <b>its own mark</b>. The pattern of bars tells the distance. Make them too narrow, and between two marks all of them sleep. Too wide, and all are always awake.',
      draw: s => { const q = r4(s), P = [-3, 3, 1.2, 2.8]; return [zero('z', P), ...bars('b', q.v, P, 'q', { fill: 0.55 }), ...MARKS4.map((m, i) => tag('t' + i, slot(P, i, 8)[0], 0.85, String(m), { size: 14 })), segs('d', [[-3 + 0.75 * (q.d - 0.5), 1.2], [-3 + 0.75 * (q.d - 0.5), 4.2]], 'k', { w: 2.5 }), path('c', span(0.5, 8.5, 160).map(x => [-3 + 0.75 * (x - 0.5), 1.2 + 2.8 * Net.rulers(x, [Math.round(q.d)], q.w)[0]]), 'v', { w: 1.8, alpha: 0.7 })]; },
      rows: s => { const q = r4(s); return [['Awake now', q.v.filter(v => v > 0.5).length], ['Awake at any distance', q.range[0] === q.range[1] ? `always ${q.range[0]}` : `${q.range[0]} to ${q.range[1]}`]]; }, worked: 'Awake means more than half of the full height. The pink curve is the nearest ruler.',
      more: 'These are <b>radial basis functions</b>. The network multiplies the eight numbers by learned weights, and so it can shape any smooth curve over the distance: strong at one, weak at three, whatever helps. You see such a curve grow in step 10.',
      controls: [{ key: 'dist4', label: 'Distance', min: 1, max: 8, step: 0.1 }, { key: 'wide4', label: 'Width of the rulers', min: 0.1, max: 2, step: 0.05 }], sweep: { key: 'dist4', path: [1, 8], ms: 5000 },
      try: { say: 'let one or two rulers be awake at every distance, never none and never three.', show: { wide4: 0.5 }, ok: s => { const [a, b] = r4(s).range; return a >= 1 && b <= 2; }, won: 'Each one takes over just when its neighbour falls asleep.' } },
    { name: 'The bend', title: 'Same bonds, another molecule', ...DESK,
      text: 'Both bonds keep their length. If the network sees only the <b>bonds</b>, it notices nothing while you bend. But a lot changes! In each bond the middle atom pulls electrons to itself. When bent, the two pulls <b>add up</b> (pink), and one side of the molecule is a little negative. That makes water drops stick together.',
      draw: s => { const q = b5(s), O = [0, 1.05]; return [segs('e', [q.C, q.A, q.C, q.B], 'soft', { w: 6, alpha: 0.6 }), dots('c', [q.C], 'v', { size: 20 }), dots('a', [q.A], 'q', { size: 14 }), dots('b', [q.B], 'q', { size: 14 }), path('g', span(-q.g / 2, q.g / 2, 30).map(a => V.add(q.C, [0.55 * Math.sin(a * RAD), -0.55 * Math.cos(a * RAD)])), 'k', { w: 3 }), tag('gt', 0, q.C[1] - 1, `${Math.round(q.g)}°`, { size: 17, col: 'k' }), ...(q.pull > 0.03 ? [arrow('p', [0, 3.5], [0, 3.5 + 0.65 * q.pull], 'v', '', { w: 5 })] : [])]; },
      rows: s => { const q = b5(s); return [['Bond, bond', '1 and 1'], ['End to end', q.ends, { max: 2, col: 'q' }], ['Pulls together', q.pull, { max: 2, col: 'v' }]]; },
      more: 'Water is bent by about 104.5 degrees. Carbon dioxide has the same pattern of three atoms, but is straight. <b>DimeNet</b> passes the angle between two lines along with the messages. The distance from end to end would give the angle away too, if the cutoff is long enough to see it.',
      controls: [{ key: 'bend5', label: 'Bend', min: 60, max: 180, step: 1, show: x => Math.round(x) + '°' }], sweep: { key: 'bend5', path: [60, 165], ms: 4500 },
      try: { say: 'make the two pulls cancel each other completely.', show: { bend5: 180 }, ok: s => b5(s).g >= 179.5, won: 'Straight, like carbon dioxide. No side is more negative.' } },
    { name: 'The twist', title: 'Four atoms can turn like a screw', ...CAM, r: 2.7, c: [0, 0, 0.3],
      text: 'Back to butane. Turn one half against the other around the <b>middle bond</b>. All bonds keep their length and all bends stay as they are. Still the shape changes from curled up to stretched out. This third number is the <b>twist</b>. Long proteins fold by such turns.',
      draw: s => mol('m', tw6(s).P, BONDS, KIND, { hue: i => (i === 0 || i === 3 ? 'k' : HUE[KIND[i]]) }),
      rows: s => { const q = tw6(s); return [['Bonds and bends', 'unchanged'], ['Orange ends', q.ends, { max: 4.5, col: 'k' }]]; }, worked: 'In angstrom.',
      more: 'Length, bend and twist: with these three you can build any molecule, atom by atom. <b>SphereNet</b> uses the twist too. Without its sign, a molecule and its <b>mirror image</b> look the same. For the body they are not: often only one of the two hands fits.',
      controls: [{ key: 'twist6', label: 'Twist', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }], sweep: { key: 'twist6', path: [0, 150], ms: 5000 },
      try: { say: 'bring the two orange atoms as far apart as they can get.', show: { twist6: 180 }, ok: s => Math.abs(tw6(s).g - 180) <= 2.5, won: 'Stretched out. That is the shape butane likes best.' } },
    { name: 'Arrows turn along', title: 'One answer stays, the other turns', ...DESK, hint: 'Drag the three atoms.',
      text: 'Three atoms on springs. The <b>energy</b> is one number: turn everything, and it stays. The <b>forces</b> are arrows: turn the atoms, and the arrows turn <b>along</b>. Both are right, and a good network must behave the same way. Drag the atoms until they are at rest.',
      draw: s => { const q = t7(s); return [segs('e', TRI.flatMap(([a, b]) => [q.Q[a], q.Q[b]]), 'soft', { w: 3 }), ...q.F.flatMap((f, i) => (V.len(f) > 0.03 ? [arrow('f' + i, q.Q[i], V.add(q.Q[i], V.scale(0.9, f)), 'v', '', { w: 4 })] : [])), ...q.Q.map((p, i) => dots('d' + i, [p], 'q', { size: 14, grab: 'spot' + i })), ...q.Q.map((p, i) => tag('t' + i, p[0], p[1], LETTERS[i], { col: 'card', size: 14 }))]; },
      drag: (s, key, p) => { const i = +key.slice(4), q = M.mul(M.turn(-within(s.turn7, 0, 360)), V.sub([p[0], p[1]], MID7)); return { spots7: s.spots7.map((o, k) => (k === i ? [+within(q[0], -2, 2).toFixed(2), +within(q[1], -1.7, 1.7).toFixed(2)] : o)) }; },
      rows: s => { const q = t7(s); return [['Energy', q.energy, { max: 3, col: 'k' }], ['Force on A', at3(q.F[0])]]; },
      more: 'You get the forces for free: a force is the <b>slope of the energy</b>, with a minus sign. If the energy does not care about turning, its slopes turn along by themselves. Networks for molecules use this. They learn one number, the energy, and get all arrows by backpropagation.',
      controls: [{ key: 'turn7', label: 'Turn everything', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }], sweep: { key: 'turn7', path: [0, 360], ms: 5000 },
      try: { say: 'bring the energy below 0.02.', show: { spots7: [[-0.9, -0.52], [0.9, -0.52], [0, 1.04]] }, ok: s => t7(s).energy < 0.02, won: 'All three springs have their favourite length.' } },
  ],
  about: '<p>The topics follow the original: nets with places, turning, distances with soft rulers, bends and twists, networks that move atoms, higher types, learned energies and docking. The shapes of water and butane use usual textbook values, the energy curve is a simple made-up one of the right kind. The shapes you can bend, the crumpled ring, the key in the pocket, the molecule table and the block builder are additions.</p>',
});
}
