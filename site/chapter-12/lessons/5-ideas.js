{
// Step 1: what you expect, what you feel, and a belief in between. Free energy is the squared pull of both.
const pull1 = (b, s) => (b - 1) ** 2 / 2 + (b - within(s.felt, 0, 5)) ** 2 / (2 * 0.6 ** 2), F1 = s => pull1(within(s.belief, 0, 5), s);
// Step 2: six memories as arrows of length 1, and a cue.
const MEM2 = [['cinnamon', 12, 'k'], ['old school', 62, 'q'], ['the sea', 118, 'v'], ['first car', 175, 'q'], ['a storm', 232, 'k'], ['pancakes', 305, 'v']], dir2 = d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)], ask2 = s => Neuro.ask(MEM2.map(m => dir2(m[1])), dir2(within(s.cue, 0, 360)), within(s.sharp, 0, 30));
// Step 3: how many of the stored patterns come back from a damaged copy, for the old and the new kind of memory. 60 cells.
const recall3 = Stat.keep((kind, m) => { const r = Stat.rng(50 + m), n = 60, P = Sig.make(m, () => Sig.make(n, () => (r() < 0.5 ? -1 : 1))), tries = Math.min(m, 12), W = kind === 'old' ? Mind.store(P) : null; let ok = 0; for (let k = 0; k < tries; k++) { const x = P[k].map(v => (r() < 0.1 ? -v : v)), y = W ? Mind.recall(W, x, 6) : Neuro.ask(P, x, 0.5).out.map(v => Math.sign(v) || 1); ok += +(y.filter((v, i) => v === P[k][i]).length >= 0.97 * n); } return ok / tries; });
// Step 4: a step, and the soft slope that is used in its place when learning.
const soft4 = (u, g) => 1 / (1 + g * Math.abs(u - 1)) ** 2;
// Step 5: eight inputs, one spiking cell. It should fire a lot for the second kind of pattern and hardly for the first.
const BEAT5 = (() => { const r = Stat.rng(21); return Sig.make(40, i => ({ y: +(i >= 20), x: Sig.make(25, () => Sig.make(8, c => +(r() < ((c < 4) === (i < 20) ? 0.35 : 0.08)))) })); })(), snn5 = (W, x) => { let u = 0, s = 0; const U = [], S = []; for (const row of x) { u = 0.85 * u + V.dot(W, row) - s; s = +(u >= 1); U.push(u); S.push(s); } return { U, S }; };
const train5 = (() => { const all = {}; return (way, n) => (all[way] ||= (() => { const r = Stat.rng(3); let W = Sig.make(8, () => 0.25 * Stat.gauss(r)); const log = []; for (let k = 0; k <= 80; k++) { const G = Array(8).fill(0); let right = 0; for (const { x, y } of BEAT5) { const { U, S } = snn5(W, x), rate = Stat.mean(S), want = y ? 0.45 : 0.05; right += +((rate > 0.25) === (y === 1)); if (way === 'none') continue; let e = Array(8).fill(0); x.forEach((row, t) => { e = e.map((v, i) => 0.85 * v + row[i]); const g = 2 * (rate - want) * soft4(U[t], 4) / 25; e.forEach((v, i) => { G[i] += g * v / 40; }); }); } log.push({ W: W.slice(), right: right / 40 }); W = W.map((v, i) => v - 1.2 * G[i]); } return log; })())[n]; })();
// Step 6: two valleys for two jobs, in the plane of two weights. The first is narrow in one direction and wide in the other.
const A6 = [-1, 0.6], B6 = [1.4, -1], FA = [0.12, 2], lossA = p => FA[0] * (p[0] - A6[0]) ** 2 + FA[1] * (p[1] - A6[1]) ** 2, lossB = p => 0.6 * (p[0] - B6[0]) ** 2 + 0.6 * (p[1] - B6[1]) ** 2 * 0.5, end6 = lam => [0, 1].map(i => { const b = i ? 0.3 : 0.6; return (b * B6[i] + lam * FA[i] * A6[i]) / (b + lam * FA[i]); });
// Step 7: go now, or look first?
const plan7 = s => { const p = within(s.sure, 0.5, 1), c = within(s.curious, 0, 2); const H = Chance.entropy([p, 1 - p]); return { H, go: 2 * p - 1, look: c * H }; };
// Step 8: a stick on a hand. The hand sees the angle a little late.
const stick8 = Stat.keep((gain, lag) => { const dt = 0.01, d = Math.round(lag / 10), A = []; let a = 0.1, v = 0; for (let i = 0; i < 500; i++) { A.push(a); const seen = A[Math.max(0, i - d)], was = A[Math.max(0, i - d - 1)], push = -gain * (seen + 0.25 * (seen - was) / dt); v += dt * (9.8 * Math.sin(a) + push); a += dt * v; if (Math.abs(a) > 1.5) { while (A.length < 500) A.push(1.5 * Math.sign(a)); break; } } return A; });

Kit.add({
  id: 'ideas', tab: 'Ideas', title: 'What AI borrowed from the brain',
  intro: 'Some of the best known ideas in AI have a cousin in the brain. The attention in a language model works like a memory. Forgetting can be stopped like in a synapse. And a robot learns best with a body. This lesson looks at eight of these pairs.',
  state: { belief: 1, felt: 3.5, cue: 40, sharp: 2, stored: 4, volt: 0.4, soft: 4, days: 0, way: 'soft', hold: 0, sure: 0.6, curious: 0, gain: 40, lag: 200, keys: [[1, 0], [0, 1], [1, 1]], q: [1, 0.5], old: [0.5, 1], drip: [1, -0.5], shot: [1, 0], th: [1, 2], thA: [0.5, 1], imp: [1, 0.2] },
  steps: [
    { name: 'Avoid surprises', title: 'Change your mind, or change the world', ...DESK,
      text: 'You expect a warm room (grey, 1), but you <b>feel</b> cold (blue). That is a surprise, and your brain wants it small. It has two ways out. It can move its <b>belief</b> (orange) to a point in between. Or it can <b>act</b>: switch on the heating, so that the feeling itself moves. Try both.',
      draw: s => { const P = [-3.2, 3.2, 1, 0.42], X = v => v / 5, b = within(s.belief, 0, 5), f = within(s.felt, 0, 5); return [zero('z', P), graphOf('c', v => Math.min(9, pull1(v, s)), 0, 5, P, 'soft', { w: 2.6 }), dots('e', [inPane(P, X(1), 0)], 'soft', { size: 9 }), dots('f', [inPane(P, X(f), 0)], 'q', { size: 9, grab: 'felt' }), dots('b', [inPane(P, X(b), Math.min(9, F1(s)))], 'k', { size: 9, grab: 'belief' }), tag('t1', inPane(P, X(1), 0)[0], 0.6, 'expected', { size: 13 }), ...(Math.abs(f - 1) > 0.7 ? [tag('t2', inPane(P, X(f), 0)[0], 0.6, 'felt', { size: 13, col: 'q' })] : []), tag('t3', 0, 4.85, 'height: free energy', { size: 13 })]; },
      rows: s => [['Free energy', F1(s), { max: 9, col: 'k' }]], worked: 'The curve shows the free energy for every belief you could hold.',
      more: 'Karl Friston’s <b>free energy principle</b> says that brains keep this number small. It is F = how far the belief is from what you expected + how badly it explains what you feel. Turn the sign around, and you have the <b>ELBO</b> that trains a variational autoencoder. When actions are chosen in the same way, it is called active inference.',
      controls: [{ key: 'belief', label: 'Your belief', min: 0, max: 5, step: 0.05, drag: p => (p[0] + 3.2) / 6.4 * 5 }, { key: 'felt', label: 'What you feel', min: 0, max: 5, step: 0.05, drag: p => (p[0] + 3.2) / 6.4 * 5 }], sweep: { key: 'belief', path: [1, 2.8], ms: 3500 },
      try: { say: 'bring the free energy below 0.1.', show: { felt: 1.1, belief: 1.05 }, ok: s => F1(s) < 0.1, won: 'Thinking alone was not enough. You had to change the room.' } },
    { name: 'Memory is attention', title: 'A smell brings back a kitchen', mode: '2d', r: 1.75, bare: true,
      text: 'Each arrow is a stored <b>memory</b>. The black cue is what you smell right now. It is compared with all memories, and the most similar ones answer. The pink point is the <b>mix</b> that comes out. With a low sharpness you get a blur of everything. Sharpen it and one memory wins.',
      draw: s => { const { p, out } = ask2(s), c = dir2(within(s.cue, 0, 360)); return [circle('o', q => q, 'soft', { w: 1, alpha: 0.5 }), ...MEM2.flatMap(([n, d, col], i) => [path('m' + i, [[0, 0], dir2(d)], 'q', { w: 2 + 12 * p[i], alpha: 0.25 + 0.75 * p[i] }), word('n' + i, ...V.scale(1.22, dir2(d)), n, 'ink', { size: 14 })]), path('c', [[0, 0], c], 'ink', { w: 3, dash: [7, 6] }), dots('ch', [c], 'ink', { size: 7, grab: 'cue' }), dots('r', [out], 'v', { size: 10 })]; },
      rows: s => { const { p } = ask2(s), i = p.indexOf(Math.max(...p)); return [['Strongest memory', `<b>${MEM2[i][0]}</b>`], ['Its share', p[i] * 100, { max: 100, col: 'v' }]]; },
      more: 'This is a <b>modern Hopfield network</b> (Ramsauer and colleagues, 2020): new = X · softmax(β · Xᵀ · cue). Compare it with the attention of a transformer: V · softmax(Kᵀq ÷ √d). It is the <b>same formula</b>. The keys are the addresses of the memories, the query is the smell, and 1/√d plays the part of the sharpness β.',
      controls: [{ key: 'cue', label: 'Cue', min: 0, max: 360, step: 1, show: x => `${n2(x, 0)}°`, drag: p => (Math.atan2(p[1], p[0]) * 180 / Math.PI + 360) % 360 }, { key: 'sharp', label: 'Sharpness β', min: 0, max: 30, step: 0.5 }], sweep: { key: 'sharp', path: [0, 8], ms: 4000 },
      try: { say: 'bring back "pancakes" with a share above 95%.', show: { cue: 305, sharp: 20 }, ok: s => { const { p } = ask2(s); return p[5] > 0.95; }, won: 'A cue that is only roughly right would do as well. The sharpness does the rest.' } },
    { name: 'A full head', title: 'How many memories fit?', ...DESK,
      text: 'Both memories here have only <b>60 cells</b>. The <b>old</b> kind (blue) keeps everything in the wires between them. The <b>new</b> kind (orange) keeps every pattern and compares. Store more and more, then ask with a damaged copy. When does the old one break down?',
      draw: s => { const m = Math.round(within(s.stored, 1, 40)), P = [-3.2, 3.2, 0.9, 3.3], L = Sig.make(m, i => i + 1); return [zero('z', P), path('full', [inPane(P, 0.138 * 60 / 40, 0), inPane(P, 0.138 * 60 / 40, 1.1)], 'soft', { w: 1.8, dash: [6, 6] }), tag('ft', inPane(P, 0.138 * 60 / 40, 0)[0] + 0.1, 4.7, 'limit of the old kind', { size: 12, align: 'left' }), path('a', L.length > 1 ? L.map(k => inPane(P, k / 40, recall3('old', k))) : [inPane(P, 1 / 40, 1), inPane(P, 1 / 40, 1)], 'q', { w: 3.6 }), path('b', L.length > 1 ? L.map(k => inPane(P, k / 40, recall3('new', k))) : [inPane(P, 1 / 40, 1), inPane(P, 1 / 40, 1)], 'k', { w: 3.6 }), dots('d', [inPane(P, m / 40, recall3('old', m))], 'q', { size: 8 }), dots('e', [inPane(P, m / 40, recall3('new', m))], 'k', { size: 8 }), ...marks('m', P, 0.55, 0, 40, [0, 10, 20, 30, 40]), tag('x', 0, 0.15, 'stored patterns', { size: 13 })]; },
      rows: s => { const m = Math.round(within(s.stored, 1, 40)); return [['Old kind, recalled', recall3('old', m) * 100, { max: 100, col: 'q' }], ['New kind, recalled', recall3('new', m) * 100, { max: 100, col: 'k' }]]; },
      more: 'John Hopfield’s network of 1982 holds about <b>0.138 patterns per cell</b>, so roughly 8 here. In 2024 he shared the Nobel Prize in Physics for it. In the new kind, the number of patterns can grow <b>exponentially</b> with the number of cells. The price: it needs room for every single pattern.',
      controls: [{ key: 'stored', label: 'Stored patterns', min: 1, max: 40, step: 1 }], sweep: { key: 'stored', path: [1, 30], ms: 5000, whole: true },
      try: { say: 'store 35 patterns or more and compare the two.', show: { stored: 38 }, ok: s => s.stored >= 35 && recall3('new', Math.round(s.stored)) > recall3('old', Math.round(s.stored)), won: 'The old one has mixed everything up. The new one still knows them all.' } },
    { name: 'A step has no slope', title: 'Pretend, just for learning', ...DESK,
      text: 'A spiking cell gives 0 or 1 (blue). To learn, a network must know: if I push a little more, what changes? On a step the answer is nearly always "<b>nothing</b>", so it never learns. The trick: keep the step when it fires, but use a <b>soft hill</b> (orange) as the slope when it learns.',
      draw: s => { const P = [-3.2, 3.2, 1, 2.8], u = within(s.volt, 0, 2), g = within(s.soft, 0.5, 20); return [area('h', [inPane(P, 0, 0), ...span(0, 2, 120).map(v => inPane(P, v / 2, soft4(v, g))), inPane(P, 1, 0)], 'k', { alpha: 1.3, edge: false }), zero('z', P), graphOf('g', v => soft4(v, g), 0, 2, P, 'k'), path('s', [inPane(P, 0, 0), inPane(P, 0.5, 0), inPane(P, 0.5, 1), inPane(P, 1, 1)], 'q', { w: 4 }), dots('d', [inPane(P, u / 2, +(u >= 1))], 'q', { size: 9, grab: 'volt' }), dots('e', [inPane(P, u / 2, soft4(u, g))], 'k', { size: 7 }), tag('t', 0, 0.6, 'limit', { size: 13 }), tag('x', 3.2, 0.6, 'voltage →', { size: 13, align: 'right' })]; },
      rows: s => { const u = within(s.volt, 0, 2); return [['Spike?', u >= 1 ? '<b>1</b>' : '0'], ['True slope', '0'], ['Slope used for learning', soft4(u, within(s.soft, 0.5, 20)), { max: 1, col: 'k' }]]; },
      more: 'It is called a <b>surrogate gradient</b>. A common choice is 1 ÷ (1 + γ · |u − limit|)². The nearer the voltage is to the limit, the more it matters. If the hill is too narrow, most cells learn nothing. If it is too wide, the slope has little to do with the truth.',
      controls: [{ key: 'volt', label: 'Voltage', min: 0, max: 2, step: 0.02, drag: p => (p[0] + 3.2) / 3.2 }, { key: 'soft', label: 'Sharpness γ', min: 0.5, max: 20, step: 0.5 }], sweep: { key: 'volt', path: [0, 2], ms: 4000 },
      try: { say: 'keep the voltage at 0.4 or less, but get a slope above 0.4.', show: { volt: 0.4, soft: 0.9 }, ok: s => s.volt <= 0.4 && soft4(within(s.volt, 0, 2), within(s.soft, 0.5, 20)) > 0.4, won: 'A wide hill reaches even cells that are far from firing.' } },
    { name: 'Teach a spiking cell', title: 'The trick at work', ...DESK,
      text: 'Now use it. One cell with eight inputs should fire <b>often</b> for one kind of pattern and <b>hardly ever</b> for the other. At the top you see its spikes for ten patterns of each kind. Press Play to train. Then switch the soft slope off and try again.',
      draw: s => { const n = Math.round(within(s.days, 0, 80)), { W } = train5(s.way, n), show = [...BEAT5.slice(0, 10), ...BEAT5.slice(20, 30)], P = [-2.4, 2.4, 0.75, 0.55]; return [...show.flatMap((b, i) => { const { S } = snn5(W, b.x), y = 4.7 - i * 0.135 - (i > 9 ? 0.15 : 0); return [segs('s' + i, S.flatMap((v, t) => (v ? [[-1.9 + t * 0.2, y], [-1.9 + t * 0.2, y + 0.1]] : [])), b.y ? 'k' : 'q', { w: 3 })]; }), segs('sb', show.flatMap((b, i) => { const y = 4.7 - i * 0.135 - (i > 9 ? 0.15 : 0); return [[-1.95, y], [3.0, y]]; }), 'soft', { w: 0.8, alpha: 0.35 }), tag('ta', -2.1, 4.1, 'be quiet', { size: 13, align: 'right', col: 'q' }), tag('tb', -2.1, 2.6, 'fire', { size: 13, align: 'right', col: 'k' }), zero('z', P), ...W.map((v, i) => { const [x, y] = inPane(P, (i + 0.5) / 8, 0), h = within(v, -1.2, 1.2) * 0.55; return area('w' + i, [[x - 0.2, y], [x + 0.2, y], [x + 0.2, y + h], [x - 0.2, y + h]], i < 4 ? 'q' : 'k', { alpha: 3, edge: false }); }), tag('tw', 2.6, 0.75, 'weights', { size: 13, align: 'left' })]; },
      rows: s => [['Sorted right', train5(s.way, Math.round(within(s.days, 0, 80))).right * 100, { max: 100, col: 'v' }]],
      more: 'Such networks are called <b>spiking neural networks</b>. While a cell is silent, the ones after it have nothing to add up. On special chips that saves a lot of energy: a spike needs only an addition, no multiplication. That fits well with cameras that also send only changes. Chapter 26 comes back to it.',
      controls: [{ key: 'days', label: 'Training steps', min: 0, max: 80, step: 1 }, { type: 'choice', key: 'way', label: 'Slope', options: [['soft', 'Soft hill'], ['none', 'True slope']] }], sweep: { key: 'days', path: [0, 6], ms: 4500, whole: true },
      try: { say: 'train until at least 95% are sorted right.', show: { days: 80, way: 'soft' }, ok: s => train5(s.way, Math.round(within(s.days, 0, 80))).right >= 0.95, won: 'It learned to listen to one half of its inputs and to be held back by the other.' } },
    { name: 'Hold on to what matters', title: 'Learn Spanish, keep your French', mode: '2d', r: 3, bare: true,
      text: 'The two axes are two weights. In the blue valley you speak <b>French</b>. Now you learn <b>Spanish</b> (orange). Without care, the weights walk straight there and French is gone. So tie the weights to the old place with <b>springs</b>: a strong one where French is picky, a weak one where it is not.',
      draw: s => { const lam = within(s.hold, 0, 20), e = end6(lam); return [...levels('a', lossA, [0.08, 0.3, 0.8], { r: 3.4, n: 40, col: 'q', w: 2, alpha: 0.8 }), ...levels('b', lossB, [0.12, 0.45, 1.1], { r: 3.4, n: 40, col: 'k', w: 2, alpha: 0.8 }), dots('ca', [A6], 'q', { size: 6 }), dots('cb', [B6], 'k', { size: 6 }), path('way', span(0, 1, 30).map(u => end6(u < 1e-9 ? 400 : (1 / u - 1) * 6)), 'soft', { w: 1.6, dash: [5, 6] }), arrow('m', A6, e, 'v', 'weights now', { w: 5 }), word('ta', -2, 1.55, 'French', 'q'), word('tb', 2.5, -2.4, 'Spanish', 'k')]; },
      rows: s => { const e = end6(within(s.hold, 0, 20)); return [['French, mistakes', lossA(e), { max: 6, col: 'q' }], ['Spanish, mistakes', lossB(e), { max: 6, col: 'k' }]]; },
      more: 'This is <b>elastic weight consolidation</b> (Kirkpatrick and colleagues, 2017): loss = Spanish + λ/2 · Σ F · (w − w_French)². F, the Fisher information, says how picky the old task is about each weight. In the brain, synapses that hold a skill get thicker and stay. The other way, <b>replaying</b> old memories during sleep, is in <a href="../chapter-11/#memory">chapter 11</a>.',
      controls: [{ key: 'hold', label: 'Strength of the springs', min: 0, max: 20, step: 0.1 }], sweep: { key: 'hold', path: [0, 0.4], ms: 4000 },
      try: { say: 'bring the mistakes in both languages below 0.8.', show: { hold: 1 }, ok: s => { const e = end6(within(s.hold, 0, 20)); return lossA(e) < 0.8 && lossB(e) < 0.8; }, won: 'The weights moved a lot sideways, where French does not care, and little up or down.' } },
    { name: 'Look first', title: 'When is curiosity worth it?', ...DESK,
      text: 'There is cheese behind one of two doors. You can <b>go</b> at once to the likelier one. Or you can <b>look</b> at a note that tells you where it is. Looking brings no cheese, only knowledge. Give curiosity a value, and the plan changes: the less you know, the more a look is worth.',
      draw: s => { const { go, look } = plan7(s), p = within(s.sure, 0.5, 1), P = [-0.4, 3.3, 1, 2.7], bar = (id, c, v, col, on) => area(id, [inPane(P, c - 0.15, 0), inPane(P, c + 0.15, 0), inPane(P, c + 0.15, v), inPane(P, c - 0.15, v)], col, { alpha: on ? 3.6 : 1.4, edge: false }); return [...[[-2.7, p], [-1.4, 1 - p]].flatMap(([x, q], i) => [rim('d' + i, [x - 0.45, x + 0.45, 2.2, 4.1], 'ink', { w: 2.4 }), slab('f' + i, [x - 0.45, x + 0.45, 2.2, 2.2 + 1.9 * q], 'k', { alpha: 2 }), tag('p' + i, x, 1.9, pct(q, 0), { size: 14 })]), tag('n', -2.05, 1.4, 'chance of cheese', { size: 13 }), zero('z', P), bar('g', 0.28, go, 'k', go >= look), bar('l', 0.76, look / 1, 'q', look > go), word('gt', inPane(P, 0.28, 0)[0], 0.6, 'go', 'k'), word('lt', inPane(P, 0.76, 0)[0], 0.6, 'look', 'q')]; },
      rows: s => { const { go, look, H } = plan7(s); return [['You do not know yet', `${n2(H)} bits`], ['Better plan', `<b>${look > go ? 'look first' : 'go now'}</b>`]]; },
      more: 'In active inference both sit in one sum: the value of a plan = what it brings + what it <b>teaches</b>. What it teaches is counted in bits, as in <a href="../chapter-05/">chapter 5</a>. Reinforcement learning often adds such a <b>curiosity bonus</b> by hand, because without it, robots stay with the first thing that works.',
      controls: [{ key: 'sure', label: 'Chance of the left door', min: 0.5, max: 1, step: 0.01, show: x => pct(x, 0) }, { key: 'curious', label: 'Value of one bit', min: 0, max: 2, step: 0.05 }], sweep: { key: 'sure', path: [0.5, 0.95], ms: 4000 },
      try: { say: 'be at least 80% sure, but still curious enough to look first.', show: { sure: 0.8, curious: 1.2 }, ok: s => { const { go, look } = plan7(s); return s.sure >= 0.8 && look > go; }, won: 'At 100% there is nothing left to learn. No curiosity can make you look then.' } },
    { name: 'Easy is hard', title: 'Balance a stick', ...DESK,
      text: 'Computers beat us at chess, but moving a hand well is still <b>hard</b> for them. Try a stick on a hand. It keeps falling, and the hand must move in time. The line shows how far it leans over five seconds. But the eyes report <b>late</b>, and a strong hand then pushes at the wrong moment. Shorten the delay, or be gentler.',
      draw: s => { const A = stick8(+within(s.gain, 0, 60).toFixed(0), Math.round(within(s.lag, 0, 200) / 10) * 10), P = [-1.2, 3.3, 2.4, 1.25], a = A.at(-1), base = [-2.4, 1.2]; return [slab('h', [base[0] - 0.45, base[0] + 0.45, base[1] - 0.16, base[1]], 'soft', { alpha: 3.5 }), path('s', [base, [base[0] + 2.5 * Math.sin(a), base[1] + 2.5 * Math.cos(a)]], 'k', { w: 7 }), zero('z', P), path('l', A.filter((_, i) => i % 4 === 0).map((v, i) => inPane(P, i / 124, v)), 'q', { w: 3 }), tag('t', 1.05, 0.2, 'five seconds', { size: 13 }), tag('u', -1.2, 4.6, 'lean', { size: 13, align: 'left' })]; },
      rows: s => { const A = stick8(+within(s.gain, 0, 60).toFixed(0), Math.round(within(s.lag, 0, 200) / 10) * 10); return [['After five seconds', Math.abs(A.at(-1)) > 1.4 ? 'it fell' : Math.max(...A.slice(-100).map(Math.abs)) < 0.05 ? '<b>it stands</b>' : 'it wobbles']]; },
      more: 'Hans Moravec wrote about this in 1988: what feels hard to us, such as chess, is young. What feels easy, such as walking, took evolution hundreds of millions of years. A learner with a <b>body</b> gets an answer from the world for every move, at once and for free. That is a good reason to go on to robots, in chapter 14.',
      controls: [{ key: 'gain', label: 'Strength of the hand', min: 0, max: 60, step: 1 }, { key: 'lag', label: 'Eyes report after', min: 0, max: 200, step: 10, show: x => `${n2(x, 0)} ms` }], sweep: { key: 'lag', path: [200, 140], ms: 4000 },
      try: { say: 'keep a strength of 30 or more and make the stick stand still.', show: { gain: 40, lag: 40 }, ok: s => s.gain >= 30 && Math.max(...stick8(+within(s.gain, 0, 60).toFixed(0), Math.round(within(s.lag, 0, 200) / 10) * 10).slice(-100).map(Math.abs)) < 0.05, won: 'A strong hand needs quick eyes. If they are late, every correction is a new push.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>A memory you can draw on</h2><p>This memory has stored six pictures. Draw a <b>part</b> of one on the left, or something close to it. On the right you see what the memory makes of it. The bars show how much each picture had to say.</p>
      <div class="pick"><span>Start from</span><div id="part12"><button data-k="half">Half a picture</button><button data-k="noise">A noisy one</button><button data-k="clear">Empty</button></div></div>
      <label>Sharpness <output id="keenout"></output><input id="keen12" type="range" min="0" max="16" step="0.5" value="8" style="width:100%"></label><div id="votes12" style="margin-top:14px"></div></div>
      <div class="pixels two"><div>Your drawing<canvas id="cue12" style="cursor:crosshair" role="img" aria-label="Grid of 12 by 12 squares. Click or drag to draw"></canvas></div><div>What it remembers<canvas id="got12" role="img" aria-label="The picture that the memory gives back"></canvas></div></div></div>`,
    mount() {
      const N = 12, f = g => Sig.make(N * N, i => (g((i % N + 0.5) / N * 2 - 1, 1 - (Math.floor(i / N) + 0.5) / N * 2) ? 1 : 0));
      const SET = [['House', f((x, y) => (Math.abs(x) < 0.6 && y < 0 && y > -0.85) || (y >= 0 && y < 0.8 && Math.abs(x) < 0.85 - y))], ['Heart', f((x, y) => (x * x + (y * 1.1 - 0.75 * Math.sqrt(Math.abs(x)) + 0.1) ** 2) < 0.62)], ['Arrow', f((x, y) => (Math.abs(y) < 0.2 && x < 0.3 && x > -0.9) || (x >= 0.1 && x < 0.95 && Math.abs(y) < 0.95 - x))], ['Ring', f((x, y) => Math.abs(Math.hypot(x, y) - 0.68) < 0.2)], ['Cross', f((x, y) => Math.abs(Math.abs(x) - Math.abs(y)) < 0.22 && Math.max(Math.abs(x), Math.abs(y)) < 0.9)], ['Stairs', f((x, y) => y < -0.85 + Math.ceil((x + 1) * 2) * 0.42 && y > -0.9)]];
      const unit = SET.map(p => V.unit(Stat.centre(p[1]))), A = easel($('cue12')), B = easel($('got12')); let cue, last = 0, pen = 1, down = false;
      const paint = (E, v) => { const [W] = E.begin(); if (!W) return; const u = W / N; E.c.fillStyle = E.hue('ink'); v.forEach((q, i) => { E.c.globalAlpha = within(q, 0, 1); E.c.fillRect((i % N) * u, Math.floor(i / N) * u, u + 0.5, u + 0.5); }); E.c.globalAlpha = 1; };
      const ask = () => { const c = Stat.centre(cue), l = V.len(c), b = +$('keen12').value, p = Learn.softmax(unit.map(m => b * (l ? V.dot(m, c) / l : 0))); return { p, out: cue.map((_, i) => SET.reduce((s, q, k) => s + p[k] * q[1][i], 0)) }; };
      const draw = () => { const { p, out } = ask(); paint(A, cue); paint(B, out); $('keenout').textContent = n2(+$('keen12').value, 1); $('votes12').innerHTML = SET.map(([n], i) => `<div class="row"><span>${n}</span><span class="bar"><b style="left:0;width:${p[i] * 100}%;background:var(--k)"></b></span><span>${pct(p[i], 0)}</span></div>`).join(''); };
      const start = k => { last = (last + 1) % 6; const P = SET[last][1]; cue = k === 'half' ? P.map((v, i) => (i % N < N / 2 ? v : 0)) : k === 'noise' ? P.map(v => (Math.random() < 0.2 ? 1 - v : v)) : P.map(() => 0); draw(); };
      const put = e => { const [x, y] = A.at(e), i = Math.min(N - 1, Math.floor(y * N)) * N + Math.min(N - 1, Math.floor(x * N)); if (e.type === 'pointerdown') pen = cue[i] > 0.5 ? 0 : 1; cue[i] = pen; draw(); };
      $('cue12').onpointerdown = e => { down = true; $('cue12').setPointerCapture(e.pointerId); put(e); }; $('cue12').onpointermove = e => { if (down) put(e); }; $('cue12').onpointerup = $('cue12').onpointercancel = () => { down = false; };
      $('part12').onclick = e => { const b = e.target.closest('button'); if (b) start(b.dataset.k); }; $('keen12').oninput = draw; start('half'); return draw;
    } },
  builder: {
    inputs: { K: { name: 'Memories', cls: 'q', about: 'Three stored patterns, one in each row.', get: s => s.keys }, V: { name: 'As columns', cls: 'q', about: 'The same three patterns, one in each column.', get: s => M.T(s.keys) }, q: { name: 'Cue', cls: 'k', about: 'What you notice right now.', get: s => s.q }, u: { name: 'Voltage', cls: 'q', about: 'The voltage of two cells one tick ago.', get: s => s.old }, l: { name: 'Keep', about: 'How much stays from tick to tick.', get: () => 0.85 }, i: { name: 'Input', cls: 'k', about: 'What arrives now.', get: s => s.drip }, z: { name: 'Fired', cls: 'v', about: 'What is taken away after a spike.', get: s => s.shot },
      w: { name: 'Weights now', cls: 'k', about: 'Two weights while learning Spanish.', get: s => s.th }, a: { name: 'Weights then', cls: 'q', about: 'The same weights when French was learned.', get: s => s.thA }, F: { name: 'How picky', cls: 'v', about: 'How much French depends on each weight.', get: s => s.imp } },
    vary: ['keys', 'q', 'old', 'drip', 'shot', 'th', 'thA', 'imp'], blocks: ['matmul', 'softmax', 'scale', 'add', 'sub', 'square', 'dot'],
    tasks: [
      { name: 'Remember', say: 'Compare the cue with all memories, turn that into shares, and mix the memories with these shares.', goal: s => M.mul(M.T(s.keys), Learn.softmax(M.mul(s.keys, s.q))), recipe: { c: ['matmul', 'K', 'q'], p: ['softmax', 'c'], y: ['matmul', 'V', 'p'], o: ['out', 'y'] }, remove: ['p'], done: 'This circuit is a Hopfield memory and an attention head at the same time.' },
      { name: 'One tick', say: 'Keep 85% of the voltage, add the input, and take away what was fired.', goal: s => s.old.map((v, i) => 0.85 * v + s.drip[i] - s.shot[i]), recipe: { k: ['scale', 'l', 'u'], a2: ['add', 'k', 'i'], y: ['sub', 'a2', 'z'], o: ['out', 'y'] }, remove: ['a2'], done: 'Repeat it for every tick and you have a spiking network.' },
      { name: 'The springs', say: 'How far did each weight move? Square that and weigh it with how picky French is.', goal: s => V.dot(s.imp, s.th.map((v, i) => (v - s.thA[i]) ** 2)), recipe: { d: ['sub', 'w', 'a'], q2: ['square', 'd'], y: ['dot', 'q2', 'F'], o: ['out', 'y'] }, remove: ['q2'], done: 'Added to the loss, this pulls the important weights back.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(1)

# a modern Hopfield memory is an attention step
X = rng.normal(size=(30, 16))
X /= np.linalg.norm(X, axis=1, keepdims=True)        # 30 memories
cue = X[0] + 0.15 * rng.normal(size=16)              # a damaged copy of the first
def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()
for beta in sorted({1, ${n2(within(s.sharp, 0, 30), 1)}, 16}):
    p = softmax(beta * X @ cue)
    out = p @ X
    print("sharpness %4.1f: share %.2f, match %.2f" % (beta, p[0], out @ X[0] / np.linalg.norm(out)))

# springs that protect what the first task needs
A, B = np.array([-1.0, 0.6]), np.array([1.4, -1.0])
FA, FB = np.array([0.12, 2.0]), np.array([0.6, 0.3])
for hold in sorted({0, ${n2(within(s.hold, 0, 20), 1)}, 3, 20}):
    w = (FB * B + hold * FA * A) / (FB + hold * FA)
    print("springs %4.1f: old task %.2f, new task %.2f" % (hold, (FA * (w - A) ** 2).sum(), (FB * (w - B) ** 2).sum()))

# a stick on a hand that sees late
def stick(gain, lag_ms, dt=0.01):
    a, v, seen = 0.1, 0.0, []
    d = lag_ms // 10
    for i in range(500):
        seen.append(a)
        now, was = seen[max(0, i - d)], seen[max(0, i - d - 1)]
        v += dt * (9.8 * np.sin(a) - gain * (now + 0.25 * (now - was) / dt))
        a += dt * v
        if abs(a) > 1.5:
            return "falls after %.1f s" % (i * dt)
    return "leans %.3f in the end" % abs(a)
for lag in (0, 40, 200):
    print("strong hand, %3d ms late: %s" % (lag, stick(40, lag)))
print("gentle hand, 200 ms late:", stick(15, 200))`,
  about: '<p>The topics follow the original: the free energy principle, classical and modern Hopfield networks and their link to attention, spiking networks with surrogate gradients, elastic weight consolidation, active inference, and embodiment. The heating, the two valleys, the note about the cheese, the stick on a hand, the memory you can draw on and the block builder are additions.</p>',
});
}
