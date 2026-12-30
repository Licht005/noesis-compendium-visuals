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
  ],
  about: '<p>The topics follow the original: nets with places, turning, distances with soft rulers, bends and twists, networks that move atoms, higher types, learned energies and docking. The shapes of water and butane use usual textbook values, the energy curve is a simple made-up one of the right kind. The shapes you can bend, the crumpled ring, the key in the pocket, the molecule table and the block builder are additions.</p>',
});
}
