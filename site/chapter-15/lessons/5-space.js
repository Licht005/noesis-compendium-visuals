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
// Step 8: six atoms of a ring move themselves into place, by distances alone.
const RING8 = Sig.make(6, i => [i, (i + 1) % 6]), FAR8 = Sig.make(6, i => i).flatMap(i => Sig.make(5 - i, k => [i, i + 1 + k])).filter(([a, b]) => !RING8.some(([c, d]) => (a === c && b === d) || (a === d && b === c))), START8 = [[-0.5, 0.4], [0.3, 0.7], [0.1, 0.1], [0.7, -0.4], [-0.2, -0.6], [-0.9, -0.1]], settle = (P, k) => { let X = P; for (let t = 0; t < k; t++) { const Y = Net.move(X, RING8, q => 0.13 * (1.25 / Math.sqrt(Math.max(1e-6, q)) - 1)); X = Net.move(Y, FAR8, q => 0.06 * Math.max(0, 2.17 / Math.sqrt(Math.max(1e-6, q)) - 1)); } return X; }, r8 = s => { const T = M.turn(within(s.turn8, 0, 360)), k = Math.round(within(s.steps8, 0, 40)), by = P => P.map(p => M.mul(T, p)), last = by(settle(START8, k)), first = settle(by(START8), k); return { k, from: by(START8), P: last, diff: Math.max(...last.map((p, i) => Net.gap(p, first[i]))), off: Stat.mean(RING8.map(([a, b]) => Math.abs(Net.gap(last[a], last[b]) / 1.25 - 1))) }; };
// Step 9: shapes that look the same again after a part of a full turn.
const s9 = s => { const l = Math.round(within(s.ell, 0, 4)), a = Math.round(within(s.turn9, 0, 360)), curve = t => Sig.make(121, i => { const f = i * 3, r = 1.25 * (1 + (l ? 0.45 * Math.cos((f - t) * l * RAD) : 0)); return [r * Math.cos(f * RAD), 2.5 + r * Math.sin(f * RAD)]; }); return { l, a, now: curve(a), old: curve(0), same: l === 0 || (a * l) % 360 === 0, tip: V.add([0, 2.5], V.scale(1.81, [Math.cos(a * RAD), Math.sin(a * RAD)])) }; };
// Step 10: the energy of two atoms at every distance. A few dear calculations teach a cheap curve.
const TRUE10 = d => (1 - Math.exp(-2 * (d - 1))) ** 2 - 1, RUL10 = span(0.5, 4, 14), e10 = Stat.keep((n, far) => { const X = Sig.make(n, i => 0.75 + (far - 0.75) * i / (n - 1)), w = Neuro.ridge(X.map(x => Net.rulers(x, RUL10, 0.4)), X.map(TRUE10), 1e-5), f = d => V.dot(w, Net.rulers(d, RUL10, 0.4)), D = span(0.75, 4, 130), worst = L => Math.max(...L.map(d => Math.abs(f(d) - TRUE10(d)))); return { X, D, f, inside: worst(D.filter(d => d <= far + 1e-9)), all: worst(D) }; }), q10 = s => e10(Math.round(within(s.tries10, 3, 12)), +within(s.far10, 1.5, 4).toFixed(2));
// Step 11: a small molecule with three ends, and a pocket with three places that fit.
const DRUG = [[-0.75, -0.3], [0.7, -0.35], [0.05, 0.65]], TONE11 = ['q', 'k', 'v'], HOLE = [1.25, 2.35], SPOTS11 = DRUG.map(p => V.add(HOLE, M.mul(M.turn(130), p))), WALL = Sig.make(15, i => { const a = (-138 + 276 * i / 14) * RAD; return [HOLE[0] + 1.6 * Math.cos(a), HOLE[1] + 1.6 * Math.sin(a)]; }), d11 = s => { const c = [within(s.drug[0], -3, 3), within(s.drug[1], 0.6, 4.4)], P = DRUG.map(p => V.add(c, M.mul(M.turn(within(s.turn11, 0, 360)), p))); return { c, P, fit: Stat.mean(P.map((p, i) => Math.exp(-((Net.gap(p, SPOTS11[i]) / 0.6) ** 2)))), bumps: P.filter(p => WALL.some(w => Net.gap(p, w) < 0.4)).length }; };

// The experiment: names for the molecules you may build. The key is the number of C, N, O and H.
const HANDS = { C: 4, N: 3, O: 2, H: 1 }, NAMES = { '0,0,1,2': 'water', '1,0,2,0': 'carbon dioxide', '0,1,0,3': 'ammonia', '1,0,0,4': 'methane', '0,0,0,2': 'hydrogen', '0,0,2,0': 'oxygen', '0,2,0,0': 'nitrogen', '1,0,1,2': 'formaldehyde', '1,0,1,4': 'methanol', '1,1,0,1': 'hydrogen cyanide', '0,0,2,2': 'hydrogen peroxide', '2,0,0,6': 'ethane', '2,0,0,4': 'ethene', '2,0,0,2': 'ethyne', '3,0,0,8': 'propane', '2,0,1,6': '' };
const nameOf = (kind, E) => { const key = ['C', 'N', 'O', 'H'].map(k => kind.filter(x => x === k).length).join(), F = Net.friends(kind.length, E); if (key === '2,0,1,6') return F[kind.indexOf('O')].every(j => kind[j] === 'C') ? 'dimethyl ether' : 'ethanol'; if (key === '1,0,2,0' && F[kind.indexOf('C')].length !== 2) return undefined; if (key === '1,0,2,0' && E.length !== 2) return undefined; return NAMES[key]; };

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
    { name: 'The dots move', title: 'Atoms that find their own place', ...DESK,
      text: 'Now the network may <b>move</b> the dots. In each round every dot steps towards some neighbours and away from others. How far depends only on the <b>distance</b>, the direction is the line between them. So it does not matter whether you turn first or last. Watch a crumpled ring unfold.',
      draw: s => { const q = r8(s), up = P => P.map(p => V.add(V.scale(1.25, p), [0, 2.5])); return [...web('o', up(q.from), RING8, { col: 'soft', size: 5, w: 1.5, alpha: 0.5 }), ...web('n', up(q.P), RING8, { size: 13, w: 3.5, tone: i => (i ? 'q' : 'k') })]; },
      rows: s => { const q = r8(s); return [['Line lengths off by', pct(q.off)], ['Turned first or last', q.diff < 1e-9 ? '<b>same places</b>' : q.diff]]; }, worked: 'Small and grey: the start.',
      more: 'This is the heart of <b>EGNN</b>: new place = old place + sum of (me − you) times a learned number. It needs no complicated mathematics. The same step can tidy up noise, and then it makes new molecules, like the picture makers of <a href="../chapter-08/">chapter 8</a>.',
      controls: [{ key: 'steps8', label: 'Rounds', min: 0, max: 40, step: 1 }, { key: 'turn8', label: 'Turn', min: 0, max: 360, step: 15, show: x => Math.round(x) + '°' }], sweep: { key: 'steps8', path: [0, 6], ms: 4000, whole: true },
      try: { say: 'let the ring unfold until its lines are off by less than 2%.', show: { steps8: 36 }, ok: s => r8(s).off < 0.02, won: 'A regular ring, and nobody ever told a dot where to go.' } },
    { name: 'More than arrows', title: 'Things that turn faster', extra: true, ...DESK,
      text: 'A number does not notice a turn. An <b>arrow</b> is back after a full turn. But there are things that look the same after <b>half</b> a turn, such as a stretched cloud of electrons, or after a third. The best networks carry several of these <b>types</b> along. The type is called ℓ. Try them all.',
      draw: s => { const q = s9(s); return [area('o', q.old, 'soft', { alpha: 0.5 }), area('n', q.now, 'k', { alpha: 1.4 }), dots('m', [q.tip], 'v', { size: 8 })]; },
      rows: s => { const q = s9(s); return [['Looks the same again after', q.l ? `${360 / q.l}°` : 'any turn'], ['Covers the start now', q.same ? '<b>yes</b>' : 'no']]; }, worked: 'Grey: the start. The pink dot only helps you to follow the turn.',
      more: 'In space these shapes are the <b>spherical harmonics</b>. A thing of type ℓ is a list of 2ℓ + 1 numbers: one for a number, three for an arrow, five for the next. Turning mixes the numbers inside a list, but never between lists. <b>MACE</b> and <b>Equiformer</b> multiply such lists in a way that respects the turning.',
      controls: [{ key: 'ell', label: 'Type ℓ', min: 0, max: 4, step: 1 }, { key: 'turn9', label: 'Turn', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }], sweep: { key: 'turn9', path: [0, 340], ms: 5000 },
      try: { say: 'take type 3 and turn it until it covers its start again, but not by a full turn.', show: { ell: 3, turn9: 120 }, ok: s => { const q = s9(s); return q.l === 3 && q.same && q.a > 0 && q.a < 360; }, won: 'A third of a turn is enough.' } },
    { name: 'A cheap copy of nature', title: 'Learn the energy from a few examples', ...DESK,
      text: 'The true energy of two atoms (pink) can be computed with quantum physics, but that is <b>very slow</b>. So we do it only a few times (dots) and let soft rulers learn the <b>curve</b> (orange). Between the dots it is good. Beyond the last dot it <b>invents</b> something. Watch the right side.',
      draw: s => { const q = q10(s), P = [-3, 3, 0.7, 3.6], at = (d, e) => inPane(P, (d - 0.5) / 3.5, within((e + 1.25) / 2, 0, 1)); return [segs('z', [at(0.5, 0), at(4, 0)], 'soft', { w: 1, alpha: 0.5 }), slab('s', [P[0], at(within(s.far10, 1.5, 4), 0)[0], P[2], P[2] + P[3]], 'q', { alpha: 0.35 }), path('t', q.D.map(d => at(d, TRUE10(d))), 'v', { w: 2, dash: [6, 6] }), path('f', q.D.map(d => at(d, q.f(d))), 'k', { w: 3.6 }), dots('d', q.X.map(d => at(d, TRUE10(d))), 'ink', { size: 6 }), tag('x', 0, 0.42, 'distance', { size: 14 })]; },
      rows: s => { const q = q10(s); return [['Miss inside', q.inside, { max: 1, col: 'q' }], ['Miss overall', q.all, { max: 1, col: 'v' }]]; }, worked: 'The largest miss counts. Blue: the part that was measured.',
      more: 'This is why learned forces changed chemistry: networks trained on many slow calculations let you follow thousands of atoms for a long time. But they can only be trusted near what they have seen. A simulation that wanders off into unknown shapes may <b>blow up</b>.',
      controls: [{ key: 'tries10', label: 'Slow calculations', min: 3, max: 12, step: 1 }, { key: 'far10', label: 'Measured up to', min: 1.5, max: 4, step: 0.1 }], sweep: { key: 'tries10', path: [3, 12], ms: 4500, whole: true },
      try: { say: 'bring the overall miss below 0.1.', show: { tries10: 11, far10: 4 }, ok: s => q10(s).all < 0.1, won: 'You need enough dots, and you need them everywhere.' } },
    { name: 'Key and lock', title: 'Find the right pocket', ...DESK, hint: 'Drag the ringed dot.',
      text: 'A medicine works when it fits into a <b>pocket</b> of a protein, like a key. Here is a small molecule with three different ends, and a pocket with a place for each. Drag it in and turn it, until each colour sits on its <b>own ring</b>. A network does this for thousands of molecules at a time.',
      draw: s => { const q = d11(s); return [segs('we', WALL.slice(1).flatMap((w, i) => [WALL[i], w]), 'soft', { w: 9, alpha: 0.45 }), ...SPOTS11.map((p, i) => dots('s' + i, [p], TONE11[i], { size: 17, hollow: true })), segs('e', q.P.flatMap(p => [q.c, p]), 'ink', { w: 5, alpha: 0.6 }), ...q.P.map((p, i) => dots('d' + i, [p], TONE11[i], { size: 11 })), dots('c', [q.c], 'ink', { size: 6, grab: 'drug' })]; },
      drag: (s, key, p) => ({ drug: [+within(p[0], -3, 3).toFixed(2), +within(p[1], 0.6, 4.4).toFixed(2)] }),
      rows: s => { const q = d11(s); return [['Fit', q.fit * 100, { max: 100, col: 'k' }], ['Ends that hit the wall', q.bumps]]; }, worked: 'Fit in percent.',
      more: '<b>DiffDock</b> starts with many random places and turns and improves them step by step, as in <a href="../chapter-08/">chapter 8</a> where a picture appears out of noise. The same ideas help to foretell how <b>proteins</b> fold, and to search for new materials. In the end a real test in the laboratory still has to decide.',
      controls: [{ key: 'turn11', label: 'Turn the molecule', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }], sweep: { key: 'turn11', path: [0, 360], ms: 5000 },
      try: { say: 'reach a fit of 95% or more.', show: { drug: [1.25, 2.35], turn11: 130 }, ok: s => { const q = d11(s); return q.fit >= 0.95 && !q.bumps; }, won: 'It clicks. This one would be worth a test.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Build a molecule</h2><p>Atoms have <b>hands</b>: carbon 4, nitrogen 3, oxygen 2, hydrogen 1. Pick an atom and tap on the <b>empty table</b> to put it down. Then tap <b>two atoms</b>, one after the other, to let them hold hands. Tap them again for a double or triple bond. A molecule is done when no hand is free.</p><div id="kinds15" style="margin:14px 0" role="group" aria-label="Kind of atom"><button data-k="C" class="quiet">C</button> <button data-k="N" class="quiet">N</button> <button data-k="O" class="quiet">O</button> <button data-k="H" class="quiet">H</button></div><p><button id="fill15" class="solid">Fill up with H</button> <button id="wipe15" class="quiet">Clear the table</button></p><div class="row pair"><span>Free hands</span><span class="n" id="free15"></span></div><div class="row pair"><span>Found</span><span class="n" id="found15"></span></div><p id="tell15" aria-live="polite"></p></div>
      <canvas id="table15" style="aspect-ratio:1.05" role="img" aria-label="Table with atoms and bonds"></canvas></div>`,
    mount() {
      const T = easel($('table15')), C = $('table15'), found = new Set(); let kind = 'O', A = [], E = [], from = -1, note = 'Start with water: put down one O, then press "Fill up with H".';
      const free = () => A.map((a, i) => HANDS[a.k] - E.reduce((s, e) => s + (e[0] === i || e[1] === i ? e[2] : 0), 0));
      const draw = () => { const [w, h] = T.begin(); if (!w) return; const at = a => [a.p[0] * w, a.p[1] * h], F = free(), hue = Object.fromEntries(['ink', 'soft', 'v', 'q', 'k', 'card'].map(c => [c, T.hue(c)])); for (const [a, b, m] of E) { const p = at(A[a]), q = at(A[b]), u = V.unit(V.sub(q, p)), n = [-u[1], u[0]]; for (let i = 0; i < m; i++) { const o = V.scale((i - (m - 1) / 2) * 7, n); T.line([V.add(p, o), V.add(q, o)], hue.soft, 3); } } A.forEach((a, i) => { const p = at(a), r = a.k === 'H' ? 13 : 18; T.dot(p, r, hue[HUE[a.k]]); T.c.fillStyle = hue.card; T.c.font = '600 15px "Hanken Grotesk",sans-serif'; T.c.textAlign = 'center'; T.c.textBaseline = 'middle'; T.c.fillText(a.k, p[0], p[1] + 1); for (let k = 0; k < F[i]; k++) T.dot([p[0] + (r + 7) * Math.cos(-1.2 + k * 0.5), p[1] + (r + 7) * Math.sin(-1.2 + k * 0.5)], 3, hue.k); if (i === from) { T.c.beginPath(); T.c.arc(...p, r + 6, 0, 7); T.c.strokeStyle = hue.k; T.c.lineWidth = 3; T.c.stroke(); } }); };
      const show = () => { const F = free().reduce((a, b) => a + b, 0); $('free15').textContent = F; $('found15').textContent = found.size ? [...found].join(', ') : 'nothing yet'; $('tell15').textContent = note; document.querySelectorAll('#kinds15 button').forEach(b => { b.className = b.dataset.k === kind ? 'solid' : 'quiet'; b.setAttribute('aria-pressed', b.dataset.k === kind); }); draw(); };
      const check = () => { if (A.length < 2 || free().some(v => v)) return false; if (Net.pieces(A.length, E).some(p => p)) { note = 'No hand is free, but there are several pieces on the table.'; return true; } const name = nameOf(A.map(a => a.k), E); if (name) { const fresh = !found.has(name); found.add(name); note = `This is ${name}! ${fresh ? (found.size >= 5 ? 'Five or more found. You are a chemist.' : 'Clear the table and find another one.') : 'You had that one before.'}`; } else note = 'All hands are taken. The rules allow it, but I do not know a name for it.'; return true; };
      C.onclick = e => { const p = T.at(e); let hit = -1, low = 24; A.forEach((a, i) => { const d = Math.hypot((p[0] - a.p[0]) * C.clientWidth, (p[1] - a.p[1]) * C.clientHeight); if (d < low) { low = d; hit = i; } });
        if (hit < 0) { from = -1; if (A.length >= 24) note = 'The table is full.'; else { A.push({ k: kind, p: p.map(v => within(v, 0.07, 0.93)) }); note = 'Orange dots are free hands. Tap two atoms to join them.'; } return show(); }
        if (from < 0) { from = hit; note = 'And now the second atom.'; return show(); }
        if (from === hit) { from = -1; note = 'Let go again.'; return show(); }
        const F = free(), k = E.findIndex(b => (b[0] === from && b[1] === hit) || (b[1] === from && b[0] === hit)), can = F[from] > 0 && F[hit] > 0; if (can && k < 0) { E.push([from, hit, 1]); note = 'Joined.'; } else if (can && E[k][2] < 3) { E[k][2]++; note = E[k][2] === 2 ? 'A double bond.' : 'A triple bond.'; } else if (k >= 0) { E.splice(k, 1); note = 'The bond is gone.'; } else note = 'One of them has no free hand.'; from = -1; check(); show(); };
      document.querySelectorAll('#kinds15 button').forEach(b => { b.onclick = () => { kind = b.dataset.k; note = `Now tap on the empty table to put down ${{ C: 'carbon', N: 'nitrogen', O: 'oxygen', H: 'hydrogen' }[kind]}.`; show(); }; });
      $('fill15').onclick = () => { if (!A.length) { note = 'Put down an atom first.'; return show(); } from = -1; let full = false; const n = A.length; for (let i = 0; i < n; i++) for (let k = free()[i]; k > 0; k--) { if (A.length >= 24) { full = true; break; } const w = C.clientWidth || 400, h = C.clientHeight || 380; let best = null, top = -Infinity; for (let t = 0; t < 24; t++) { const a = TAU * t / 24, p = [A[i].p[0] + 50 * Math.cos(a) / w, A[i].p[1] + 50 * Math.sin(a) / h]; if (p[0] < 0.05 || p[0] > 0.95 || p[1] < 0.05 || p[1] > 0.95) continue; const u = [Math.cos(a), Math.sin(a)], turn = Math.max(-1, ...E.filter(e => e[0] === i || e[1] === i).map(e => A[e[0] === i ? e[1] : e[0]]).map(b => V.dot(V.unit([(b.p[0] - A[i].p[0]) * w, (b.p[1] - A[i].p[1]) * h]), u))), d = Math.min(...A.filter((_, j) => j !== i).map(b => Math.hypot((b.p[0] - p[0]) * w, (b.p[1] - p[1]) * h)), 60) - 45 * turn; if (d > top) { top = d; best = p; } } A.push({ k: 'H', p: best || A[i].p.map(v => 1 - v) }); E.push([i, A.length - 1, 1]); } if (full) note = 'The table is full.'; else if (!check()) note = 'Every free hand was filled already.'; show(); };
      $('wipe15').onclick = () => { A = []; E = []; from = -1; note = 'An empty table. Can you build carbon dioxide?'; show(); };
      show(); return () => { if ($('table15')) draw(); };
    } },
  builder: {
    inputs: { x: { name: 'My place', cls: 'q', about: 'Where I am, three numbers.', get: s => s.xa }, y: { name: 'Your place', cls: 'v', about: 'Where my neighbour is.', get: s => s.xb }, w: { name: 'Weight', cls: 'k', about: 'What the network says about our distance.', get: s => s.we }, e: { name: 'From you to me', cls: 'v', about: 'My place minus the place of my neighbour.', get: s => V.sub(s.xa, s.xb) }, r: { name: 'Rest length', cls: 'k', about: 'How long the spring wants to be.', get: s => s.rr }, k: { name: 'Half stiffness', cls: 'k', about: 'Half of how stiff the spring is.', get: s => s.kk } },
    vary: ['xa', 'xb', 'we', 'kk', 'rr'], blocks: ['sub', 'length', 'scale', 'add', 'square', 'dot', 'times', 'divide', 'cross'],
    tasks: [
      { name: 'Safe from turning', say: 'Take your place from mine, and measure how long the result is.', goal: s => V.len(V.sub(s.xa, s.xb)), recipe: { d: ['sub', 'x', 'y'], l: ['length', 'd'], o: ['out', 'l'] }, remove: ['l'], done: 'Turn or shift both atoms, and this number stays.' },
      { name: 'One step in space', say: 'Scale the arrow from you to me by the weight, and add it to my place.', goal: s => V.add(s.xa, V.scale(s.we, V.sub(s.xa, s.xb))), recipe: { g: ['scale', 'w', 'e'], z: ['add', 'g', 'x'], o: ['out', 'z'] }, remove: ['g'], done: 'That is how EGNN moves an atom. A positive weight pushes away, a negative one pulls near.' },
      { name: 'Energy of a spring', say: 'Measure the distance, take off the rest length, square it, and multiply by half the stiffness.', goal: s => s.kk * (V.len(V.sub(s.xa, s.xb)) - s.rr) ** 2, recipe: { d: ['sub', 'x', 'y'], l: ['length', 'd'], u: ['sub', 'l', 'r'], q: ['square', 'u'], z: ['times', 'k', 'q'], o: ['out', 'z'] }, remove: ['l', 'q'], done: 'Too long or too short, both cost energy.' },
    ] },
  code: s => `import numpy as np

# 1. turn a water molecule: places change, distances stay
water = np.array(${py(WATER.map(p => p.map(v => +v.toFixed(4))))})
def turn(axis, degrees):
    x, y, z = np.array(axis) / np.linalg.norm(axis)
    K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    a = np.radians(degrees)
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
R = turn([0.25, 1, 0.3], ${py(Math.round(within(s.spin2, 0, 360)))})
turned = water @ R.T + [0, 0, ${py(+within(s.lift2, -1, 1).toFixed(2))}]
dist = lambda P: np.linalg.norm(P[:, None] - P[None], axis=-1)
print("orange H is at", turned[1].round(2))
print("O to H, H to H:", dist(turned)[0, 1].round(3), dist(turned)[1, 2].round(3))
print("distances unchanged:", np.allclose(dist(turned), dist(water)))

# 2. soft rulers
marks = np.arange(1, 9)
print("rulers:", np.exp(-0.5 * ((${py(+r4(s).d.toFixed(2))} - marks) / ${py(r4(s).w)}) ** 2).round(2))

# 3. energy stays, forces turn along
def springs(P, rest=1.8):
    d = P[None] - P[:, None]
    l = np.linalg.norm(d, axis=-1) + np.eye(len(P))
    pull = (l - rest) * (1 - np.eye(len(P)))
    return (pull ** 2).sum() / 4, ((pull / l)[..., None] * d).sum(1)
P = np.array(${py(s.spots7.slice(0, 3).map(p => [within(p[0], -2, 2), within(p[1], -1.7, 1.7)]))})
a = np.radians(${py(Math.round(within(s.turn7, 0, 360)))})
T = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
e, F = springs(P)
e2, F2 = springs(P @ T.T)
print("energy:", e.round(3), e2.round(3), " forces turn along:", np.allclose(F @ T.T, F2))

# 4. learn an energy curve from ${q10(s).X.length} calculations
true = lambda d: (1 - np.exp(-2 * (d - 1))) ** 2 - 1
marks = np.linspace(0.5, 4, 15)
wake = lambda d: np.exp(-0.5 * ((np.asarray(d)[:, None] - marks) / 0.4) ** 2)
d = np.linspace(0.75, ${py(+within(s.far10, 1.5, 4).toFixed(2))}, ${q10(s).X.length})
A = wake(d)
w = np.linalg.solve(A.T @ A + 1e-5 * np.eye(15), A.T @ true(d))
test = np.linspace(0.75, 4, 131)
print("worst miss anywhere:", np.abs(wake(test) @ w - true(test)).max().round(3))`,
  about: '<p>The topics follow the original: nets with places, turning, distances with soft rulers, bends and twists, networks that move atoms, higher types, learned energies and docking. The shapes of water and butane use usual textbook values, the energy curve is a simple made-up one of the right kind. The shapes you can bend, the crumpled ring, the key in the pocket, the molecule table and the block builder are additions.</p>',
});
}
