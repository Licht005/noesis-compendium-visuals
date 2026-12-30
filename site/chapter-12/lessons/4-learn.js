{
// Steps 1 and 2: a long cloud of points. The weight learns from one point after the other.
const cloud1 = Stat.keep(deg => { const r = Stat.rng(5), a = deg * Math.PI / 180; return Sig.make(120, () => { const u = 1.35 * Stat.gauss(r), v = 0.4 * Stat.gauss(r); return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]; }); }), grow1 = Stat.keep((rule, deg, n) => { const X = cloud1(deg); let w = [0.3, -0.75]; const way = [w]; for (let i = 0; i < n; i++) { w = Neuro[rule](w, X[i % 120], 0.03); if (V.len(w) > 60) w = V.scale(60 / V.len(w), w); way.push(w); } return way; }, 400), first1 = Stat.keep(deg => M.svd(Neuro.middle(cloud1(deg)))[0].v);
// Step 3: the bar moves with the average of what the cell did lately.
const bar3 = s => within(s.lately, 0.2, 2) ** 2, change3 = (y, t) => y * (y - t);
// Step 5: the trace that a synapse keeps, and how much of it is left when the reward comes.
const left5 = s => Math.exp(-within(s.late, 0, 8) / within(s.keep, 0.2, 5));
// Step 6: two rings, learned with honest and with random ways back.
const RINGS6 = (() => { const D = Learn.rings(50, 0.1, 6, [0.5, 1.4]); return { X: D.X.map(p => [...p, 1]), y: D.y, P: D }; })(), runs6 = {}, log6 = back => (runs6[back] ||= Neuro.learn(RINGS6.X, RINGS6.y, back, { hidden: 16, steps: 300, rate: 0.2, seed: 4 })), says6 = (L, p) => Learn.sigmoid(V.dot(L.v, L.W.map(w => Math.tanh(V.dot(w, [...p, 1])))));
// Step 7: three floors. The top wants 1, the bottom sees `sight`. The middle guess slides until the tension is lowest.
const slide7 = s => { const t = Math.round(within(s.ticks, 0, 40)), a = within(s.sight, 0, 1), b = 1; let x = 0.1; const E = []; for (let i = 0; i <= t; i++) { E.push(((x - a) ** 2 + (b - x) ** 2) / 2); if (i < t) x += 0.12 * ((a - x) + (b - x)); } return { x, a, b, E }; };
// Step 8: eight cells learn to be loud for points on a ring and quiet for all others.
const GOOD8 = (r => Sig.make(60, () => { const a = TAU * r(); return [1.2 * Math.cos(a) + 0.1 * Stat.gauss(r), 1.2 * Math.sin(a) + 0.1 * Stat.gauss(r)]; }))(Stat.rng(2)), FAKE8 = (r => { const L = []; while (L.length < 60) { const p = [r() * 5 - 2.5, r() * 5 - 2.5]; if (Math.abs(V.len(p) - 1.2) > 0.45) L.push(p); } return L; })(Stat.rng(3)), see8 = p => [Math.sin(2 * p[0]), Math.cos(2 * p[0]), Math.sin(2 * p[1]), Math.cos(2 * p[1]), p[0], p[1], 1], loud8 = (W, p) => { const x = see8(p); return W.reduce((s, w) => s + Math.max(0, V.dot(w, x)) ** 2, 0); };
const NET8 = (() => { let all = null; return n => { if (!all) { const r = Stat.rng(8); let W = Neuro.table(16, 7, r, 0.35); all = [W]; for (let t = 0; t < 40; t++) { W = W.map(w => w.slice()); for (let e = 0; e < 6; e++) { const G = W.map(w => w.map(() => 0)); for (const [L, sign] of [[GOOD8, 1], [FAKE8, -1]]) for (const p of L) { const x = see8(p), y = W.map(w => Math.max(0, V.dot(w, x))), g = y.reduce((s, v) => s + v * v, 0), k = sign * Learn.sigmoid(-sign * (g - 2)) / 60; y.forEach((v, i) => { if (v) x.forEach((q, j) => { G[i][j] += k * 2 * v * q; }); }); } W.forEach((w, i) => w.forEach((_, j) => { w[j] += 0.12 * G[i][j]; })); } all.push(W); } } return all[n]; }; })();
const fields8 = {}, right8 = n => { const W = NET8(n); return (GOOD8.filter(p => loud8(W, p) > 2).length + FAKE8.filter(p => loud8(W, p) <= 2).length) / 120; };
// Step 9: a thousand cells in one second, checked a thousand times.
const spikes9 = Stat.keep(rate => { const r = Stat.rng(17), out = []; for (let i = 0; i < 40; i++) for (let t = 0; t < 100; t++) if (r() < rate / 100) out.push([-3.2 + 6.4 * (t + 0.5) / 100, 4.3 - i * 0.075]); return out; });

Kit.add({
  id: 'learn', tab: 'Learning', title: 'Learning without a teacher in the room',
  intro: 'Artificial networks learn with backpropagation: one big calculation sends every mistake back through all the layers. A brain can hardly do that, because a synapse only knows its two neighbours. So how does it learn? Here are the rules that people have found or invented.',
  state: { rounds: 0, rule: 'hebb', slant: 35, turnsO: 0, burst: 1.2, lately: 0.9, delta: -20, late: 3, keep: 1, steps: 0, back: 'fixed', ticks: 0, sight: 0.2, lessons: 0, beat: 100, w2: [0.5, 1], x2: [1, -1], rate2: 0.5, err: [1, -0.5], mix2: [[1, 0.5], [-0.5, 1], [0.2, -1]], bend: [0.5, 1, -0.3] },
  steps: [
    { name: 'Fire together, wire together', title: 'The simplest rule of all', mode: '2d', r: 3.2, bare: true,
      text: 'A synapse sees two things: what comes <b>in</b> and what the cell gives <b>out</b>. If both are strong at the same time, it grows. That is all. Press Play and watch the weights (orange arrow) learn from the cloud. It finds the long direction by itself. But look what happens to its <b>length</b>.',
      draw: s => { const X = cloud1(35), way = grow1('hebb', 35, Math.round(within(s.rounds, 0, 240))), w = way.at(-1), l = V.len(w), show = l > 3 ? V.scale(3 / l, w) : w; return [dots('x', X, 'q', { size: 3.6, alpha: 0.6 }), arrow('w', O.slice(0, 2), show, 'k', l > 3 ? 'far outside the picture' : 'weights', { w: 6 })]; },
      rows: s => { const w = grow1('hebb', 35, Math.round(within(s.rounds, 0, 240))).at(-1); return [['Length of the weights', V.len(w) >= 59.9 ? 'over 60' : n2(V.len(w), 1)]]; },
      more: 'Donald Hebb described it in 1949, and the short form is: <b>cells that fire together, wire together</b>. As a formula: Δw = η · x · y. The larger the weights, the larger y, and so they grow even faster. A real synapse cannot do that forever, so something has to hold it back.',
      controls: [{ key: 'rounds', label: 'Points seen', min: 0, max: 240, step: 1 }], sweep: { key: 'rounds', path: [0, 60], ms: 5000, whole: true },
      try: { say: 'go on until the weights are longer than 20.', show: { rounds: 160 }, ok: s => V.len(grow1('hebb', 35, Math.round(within(s.rounds, 0, 240))).at(-1)) > 20, won: 'It never stops. The rule needs a brake.' } },
    { name: 'A brake', title: 'Grow, but forget a little', mode: '2d', r: 3.2, bare: true,
      text: 'Erkki Oja added a small word to the rule: when the cell is active, its weights also <b>shrink</b> a little. Now the arrow grows only to length <b>1</b> (the circle) and stays there. And it points along the <b>longest</b> direction of the cloud (dashed). Turn the cloud and train again.',
      draw: s => { const d = within(s.slant, 0, 180), X = cloud1(Math.round(d)), w = grow1('oja', Math.round(d), Math.round(within(s.turnsO, 0, 240))).at(-1), u = first1(Math.round(d)); return [dots('x', X, 'q', { size: 3.6, alpha: 0.6 }), path('u', [V.scale(-3, u), V.scale(3, u)], 'soft', { w: 2, dash: [7, 6] }), circle('c', p => p, 'soft', { w: 1.4 }), arrow('w', [0, 0], w, 'k', 'weights', { w: 6 })]; },
      rows: s => { const d = Math.round(within(s.slant, 0, 180)), w = grow1('oja', d, Math.round(within(s.turnsO, 0, 240))).at(-1), a = V.angle(w, first1(d)); return [['Length', V.len(w)], ['Off the long direction', `${n2(Math.min(a, 180 - a), 0)}°`]]; },
      more: '<b>Oja’s rule</b> (1982): Δw = η · y · (x − y · w). The long direction is the first <b>principal component</b> from <a href="../chapter-02/">chapter 2</a>. There you needed the whole table of data. Here a single cell finds it, looking at one point at a time and remembering nothing but its weights.',
      controls: [{ key: 'turnsO', label: 'Points seen', min: 0, max: 240, step: 1 }, { key: 'slant', label: 'Turn the cloud', min: 0, max: 180, step: 5, show: x => `${n2(x, 0)}°` }], sweep: { key: 'turnsO', path: [0, 30], ms: 4000, whole: true },
      try: { say: 'turn the cloud to 90° or more and train until the arrow is less than 5° off.', show: { slant: 120, turnsO: 240 }, ok: s => { const d = Math.round(s.slant), w = grow1('oja', d, Math.round(within(s.turnsO, 0, 240))).at(-1), a = V.angle(w, first1(d)); return d >= 90 && Math.min(a, 180 - a) < 5; }, won: 'No teacher, no label. The cell found what varies most.' } },
    { name: 'A bar that moves', title: 'What was good yesterday is normal today', ...DESK,
      text: 'In the next rule there is a <b>bar</b> (dashed). If a cell fires above it, its active synapses get <b>stronger</b>. If it fires a little, but below the bar, they get <b>weaker</b>. And the bar moves: after a busy time it goes up. Move the cell’s firing (orange) and see on which side you land.',
      draw: s => { const t = bar3(s), y = within(s.burst, 0, 2.5), P = [-3, 3.2, 1.9, 0.75], f = v => within(change3(v, t), -1.9, 3.4), d = change3(y, t); return [zero('z', P), graphOf('c', f, 0, 2.5, P, 'q'), path('b', [inPane(P, t / 2.5, -1.8), inPane(P, t / 2.5, 3.3)], 'ink', { w: 1.8, dash: [6, 6], alpha: t > 2.5 ? 0 : 1 }), dots('d', [inPane(P, y / 2.5, f(y))], 'k', { size: 9, grab: 'burst' }), word('u', 3.2, 4.65, 'stronger', d > 0 ? 'k' : 'soft', { align: 'right', size: 14 }), word('w', 3.2, 0.5, 'weaker', d < 0 ? 'k' : 'soft', { align: 'right', size: 14 }), tag('x', 0, 0.12, 'how strongly the cell fires', { size: 13 })]; },
      rows: s => { const d = change3(within(s.burst, 0, 2.5), bar3(s)); return [['The synapses get', `<b>${d > 0.01 ? 'stronger' : d < -0.01 ? 'weaker' : 'no change'}</b>`], ['The bar', bar3(s), { max: 4, col: 'soft' }]]; },
      more: 'This is the <b>BCM rule</b> of Bienenstock, Cooper and Munro (1982): Δw = η · y · (y − θ) · x, with θ the average of y². The moving bar keeps cells from getting stuck at full or at nothing. It also makes cells <b>choosy</b>: with many patterns, each one ends up with a favourite, like the stripes in the visual cortex.',
      controls: [{ key: 'burst', label: 'Firing now', min: 0, max: 2.5, step: 0.05, drag: p => (p[0] + 3) / 6.2 * 2.5 }, { key: 'lately', label: 'Firing lately', min: 0.2, max: 2, step: 0.05 }], sweep: { key: 'lately', path: [0.4, 1], ms: 4000 },
      try: { say: 'keep the firing at 1.2 or more, but make the synapses weaker.', show: { burst: 1.2, lately: 1.5 }, ok: s => s.burst >= 1.2 && change3(s.burst, bar3(s)) < -0.01, won: 'The same firing was praise before and is too little now.' } },
    { name: 'Before or after', title: 'A few milliseconds decide', ...DESK,
      text: 'Think of a child on a swing. A push at the right moment helps, a push too early or too late does not. Synapses are just as picky. If the first cell fires <b>just before</b> the second, it may have <b>caused</b> it: stronger. If it fires <b>just after</b>, it cannot be the cause: weaker. Drag the second click.',
      draw: s => { const d = within(s.delta, -60, 60), P = [-3.3, 3.3, 2, 1.7], X = t => 0.5 + t / 120, v = Neuro.timing(d); return [zero('z', P), path('m', [inPane(P, 0.5, -0.9), inPane(P, 0.5, 1.2)], 'soft', { w: 1.2 }), path('l', span(-60, -0.5, 60).map(t => inPane(P, X(t), Neuro.timing(t))), 'q', { w: 3.4 }), path('r', span(0.5, 60, 60).map(t => inPane(P, X(t), Neuro.timing(t))), 'k', { w: 3.4 }), dots('d', [inPane(P, X(d), v)], v > 0 ? 'k' : 'q', { size: 9 }), segs('a', [inPane(P, 0.5, 1.45), inPane(P, 0.5, 1.7)], 'ink', { w: 5 }), segs('b', [inPane(P, X(d), 1.45), inPane(P, X(d), 1.7)], 'v', { w: 5 }), dots('h', [inPane(P, X(d), 1.45)], 'v', { size: 6, grab: 'delta' }), ...marks('n', P, 0.2, -60, 60, [-60, -30, 0, 30, 60], x => `${x} ms`), tag('t', 0, -0.25, 'black: first cell. Pink: second cell.', { size: 13 })]; },
      rows: s => { const v = Neuro.timing(within(s.delta, -60, 60)); return [['Change', v * 100, { max: 100, both: true, col: v > 0 ? 'k' : 'q' }]]; },
      more: 'This is <b>spike timing dependent plasticity</b>. Bi and Poo measured the curve in 1998. For a gap Δt > 0 the change is A · e^(−Δt/τ), for Δt < 0 it is −B · e^(Δt/τ), with τ around 10 to 20 ms. So a synapse learns something like <b>cause and effect</b>, and not only "at the same time".',
      controls: [{ key: 'delta', label: 'Second cell comes', min: -60, max: 60, step: 1, show: x => (x > 0 ? `${n2(x)} ms after` : x < 0 ? `${n2(-x)} ms before` : 'at once'), drag: p => p[0] / 6.6 * 120 }], sweep: { key: 'delta', path: [-60, 40], ms: 5000, whole: true },
      try: { say: 'find a gap that makes the synapse at least 70% stronger.', show: { delta: 5 }, ok: s => Neuro.timing(s.delta) >= 0.7, won: 'Right after the first click. A little later, and the effect is nearly gone.' } },
    { name: 'The late reward', title: 'Who earned the praise?', ...DESK,
      text: 'A footballer passes the ball. Three seconds later there is a <b>goal</b>. How does the brain know that the pass was good? The synapse keeps a small <b>note</b> of what it did (blue), and the note fades. When the reward comes (orange), whatever is <b>left</b> of the note is made permanent.',
      draw: s => { const P = [-3.3, 3.3, 1, 2.8], a = 1, t = a + within(s.late, 0, 8), k = within(s.keep, 0.2, 5), X = v => v / 10, note = v => (v < a ? 0 : Math.exp(-(v - a) / k)); return [area('f', [inPane(P, X(a), 0), ...span(a, 10, 120).map(v => inPane(P, X(v), note(v))), inPane(P, 1, 0)], 'q', { alpha: 1.4, edge: false }), zero('z', P), path('n', span(a, 10, 120).map(v => inPane(P, X(v), note(v))), 'q', { w: 3.2 }), segs('g', [inPane(P, X(t), 0), inPane(P, X(t), 1.12)], 'k', { w: 4 }), dots('h', [inPane(P, X(t), 1.12)], 'k', { size: 7, grab: 'late' }), segs('l', [inPane(P, X(t) + 0.012, 0), inPane(P, X(t) + 0.012, note(t))], 'v', { w: 9 }), word('pt', inPane(P, X(a), 0)[0], 0.6, 'the pass', 'q', { size: 14 }), word('gt', within(inPane(P, X(t), 0)[0], -2, 3), 4.6, 'goal!', 'k', { size: 14 })]; },
      rows: s => [['Learned from it', left5(s) * 100, { max: 100, col: 'v' }]],
      more: 'The note is an <b>eligibility trace</b>. The rule has <b>three factors</b>: cell before, cell after, and a chemical that tells the whole area "that was good". Dopamine is one of them. It is not sent to single synapses but to all, and only those with a fresh note react. In reinforcement learning, REINFORCE works in nearly the same way.',
      controls: [{ key: 'late', label: 'Goal comes after', min: 0, max: 8, step: 0.1, show: x => `${n2(x, 1)} s`, drag: p => (p[0] + 3.3) / 0.66 - 1 }, { key: 'keep', label: 'Note lasts', min: 0.2, max: 5, step: 0.1, show: x => `${n2(x, 1)} s` }], sweep: { key: 'late', path: [0, 6], ms: 4000 },
      try: { say: 'let the goal come 3 seconds late or more, and still learn at least half.', show: { late: 3, keep: 4.5 }, ok: s => s.late >= 3 && left5(s) >= 0.5, won: 'But careful: a note that lasts long also praises things that had nothing to do with the goal.' } },
    { name: 'One-way streets', title: 'Learning with the wrong way back', mode: '2d', r: 2.3, bare: true,
      text: 'Backpropagation sends the mistake back through the <b>same</b> weights. But synapses are one-way. So use fixed <b>random</b> ways back instead. It sounds absurd, and it works: while learning, the forward weights slowly <b>turn towards</b> the random ones. Press Play and watch the angle.',
      draw: s => { const n = Math.round(within(s.steps, 0, 300)), k = s.back + n; return [field('f' + 0, (() => { const L = log6(s.back)[n]; return p => says6(L, p); })(), { r: 2.3, n: 44 }), ...crowd(RINGS6.P, { size: 4.5 })]; },
      rows: s => { const n = Math.round(within(s.steps, 0, 300)), L = log6(s.back)[n]; return [['Sorted right', L.right * 100, { max: 100, col: 'v' }], ['Angle between the two ways', s.back === 'same' ? '0°' : `${n2(L.angle, 0)}°`]]; }, worked: 'Below 90° the random way back points at least roughly in the right direction.',
      more: 'It is called <b>feedback alignment</b> (Lillicrap and colleagues, 2016). In a further version, the mistake at the end goes directly to every layer, so all can learn at once. Both work well in small networks. In large image networks they fall behind, unless at least the signs of the weights agree.',
      controls: [{ type: 'choice', key: 'back', label: 'The way back', options: [['fixed', 'Fixed and random'], ['same', 'Same weights']] }, { key: 'steps', label: 'Training steps', min: 0, max: 300, step: 5 }], sweep: { key: 'steps', path: [0, 60], ms: 5000, whole: 5 },
      try: { say: 'with random ways back, get more than 97% right.', show: { back: 'fixed', steps: 300 }, ok: s => s.back === 'fixed' && log6('fixed')[Math.round(within(s.steps, 0, 300))].right > 0.97, won: 'The network has learned how to use a teacher who speaks in riddles.' } },
    { name: 'Only report surprises', title: 'Every floor guesses the one below', ...DESK,
      text: 'In this idea each floor of the brain <b>guesses</b> what the floor below will say, and only the <b>mistake</b> is sent up. The bottom sees something (blue), the top expects something (orange). The guess in the middle is pulled by both, like by two springs, and slides until the pull is <b>equal</b>.',
      draw: s => { const { x, a, b, E } = slide7(s), X = v => -1.75 + 2.4 * v, sp = (id, p, q, y0, y1, col) => path(id, Sig.make(41, i => { const u = i / 40, w = i > 3 && i < 37 ? 0.11 * (i % 2 ? 1 : -1) : 0; return [p + (q - p) * u + w, y0 + (y1 - y0) * u]; }), col, { w: 2 }), P = [1.1, 3.3, 1.2, 3]; return [...[[1, 'q', 'seen'], [2.5, 'v', 'guess'], [4, 'k', 'expected']].flatMap(([y, c, t], i) => [path('r' + i, [[X(0), y], [X(1), y]], 'soft', { w: 1.4 }), tag('t' + i, X(0) - 0.15, y, t, { size: 13, align: 'right' })]), sp('s1', X(a), X(x), 1, 2.5, 'soft'), sp('s2', X(x), X(b), 2.5, 4, 'soft'), dots('a', [[X(a), 1]], 'q', { size: 9, grab: 'sight' }), dots('m', [[X(x), 2.5]], 'v', { size: 9 }), dots('b', [[X(b), 4]], 'k', { size: 9 }), zero('z', P), path('e', E.length > 1 ? E.map((v, i) => inPane(P, i / 40, v / Math.max(0.5, E[0]))) : [inPane(P, 0, E[0] / Math.max(0.5, E[0])), inPane(P, 0.01, E[0] / Math.max(0.5, E[0]))], 'ink', { w: 3 }), tag('et', 2.2, 0.85, 'tension over time', { size: 13 })]; },
      rows: s => { const q = slide7(s); return [['Guess', q.x, { max: 1, col: 'v' }], ['Tension left', q.E.at(-1), { max: 0.5, col: 'soft' }]]; },
      more: 'This is <b>predictive coding</b> (Rao and Ballard, 1999). First the guesses settle, then each weight learns a little from the mistake <b>right next to it</b>. In 2017 Whittington and Bogacz showed that if the top is only nudged gently, the changes become nearly the same as those of backpropagation. A related method, equilibrium propagation, compares a free and a nudged state.',
      controls: [{ key: 'ticks', label: 'Time to settle', min: 0, max: 40, step: 1 }, { key: 'sight', label: 'What is seen', min: 0, max: 1, step: 0.05, drag: p => (p[0] + 2.6) / 3 }], sweep: { key: 'ticks', path: [0, 25], ms: 4500, whole: true },
      try: { say: 'make the tension vanish almost completely, below 0.01.', show: { ticks: 40, sight: 1 }, ok: s => slide7(s).E.at(-1) < 0.01, won: 'If you see just what you expected, there is nothing to report and nothing to learn.' } },
    { name: 'Real or fake', title: 'Loud for real things, quiet for false ones', mode: '2d', r: 2.6, bare: true,
      text: 'Another idea needs no way back at all. Show the cells something <b>real</b> (orange points) and tell them: be loud. Show them something <b>made up</b> (blue points) and say: be quiet. Every layer can do that on its own. The background shows where they are loud after some training.',
      draw: s => { const n = Math.round(within(s.lessons, 0, 40)); fields8[n] ||= field('f', p => within(loud8(NET8(n), p) / 4, 0, 1), { r: 2.6, n: 44 }); return [fields8[n], dots('g', GOOD8, 'k', { size: 4.5 }), dots('b', FAKE8, 'q', { size: 4.5 })]; },
      rows: s => [['Told apart', right8(Math.round(within(s.lessons, 0, 40))) * 100, { max: 100, col: 'v' }]],
      more: 'Geoffrey Hinton proposed this <b>forward-forward</b> method in 2022. The loudness of a layer is the sum of its squared activities, and it should be above a threshold for real data. Between two layers the loudness is divided out, so that the next layer has to find something new. The question remains where good fakes come from.',
      controls: [{ key: 'lessons', label: 'Rounds of training', min: 0, max: 40, step: 1 }], sweep: { key: 'lessons', path: [0, 8], ms: 4500, whole: true },
      try: { say: 'train until more than 95% are told apart.', show: { lessons: 40 }, ok: s => right8(Math.round(within(s.lessons, 0, 40))) > 0.95, won: 'Two passes forward, none back.' } },
    { name: 'Twenty watts', title: 'Say nothing if there is nothing to say', ...DESK,
      text: 'Your brain runs on about <b>20 watts</b>, as much as a dim lamp. One secret: its cells are <b>mostly silent</b>. Each row is one cell, each dot a message during one second. A usual network lets every unit send a number at <b>every tick</b>. Turn the rate down to what the cortex does.',
      draw: s => [dots('d', spikes9(Math.round(within(s.beat, 1, 100))), 'k', { size: 2.6 }), path('z', [[-3.2, 1.2], [3.2, 1.2]], 'soft', { w: 1.3 }), tag('t0', -3.2, 0.9, '0 s', { size: 12 }), tag('t1', 3.2, 0.9, '1 s', { size: 12 }), tag('n', 0, 4.65, '40 cells', { size: 13 })],
      rows: s => { const r = Math.round(within(s.beat, 1, 100)); return [['Messages', String(spikes9(r).length)], ['If all spoke at every tick', '4000'], ['Traffic saved', pct(1 - spikes9(r).length / 4000)]]; }, worked: 'Here one second has 100 ticks.',
      more: 'Cells in the cortex send only about 1 to 5 spikes per second on average. Two more secrets: the weights are stored <b>where they are used</b>, so nothing has to be carried back and forth, and each synapse is <b>coarse</b>, about 3 to 5 bits. In a computer, moving numbers from memory often costs more energy than calculating with them. Chapter 26 will build chips on these ideas.',
      controls: [{ key: 'beat', label: 'Spikes per second', min: 1, max: 100, step: 1 }], sweep: { key: 'beat', path: [100, 15], ms: 4500, whole: true },
      try: { say: 'go down to a rate that is normal for the cortex.', show: { beat: 3 }, ok: s => s.beat <= 5, won: 'More than 95% of the traffic is gone.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Teach it a trick</h2><p>This little creature does one of four things at random, about once a second. You have only one tool: <b>praise</b>. Every praise makes stronger whatever it did <b>just now</b>, and a little of what came before. Choose a trick and teach it. Be quick, or you praise the wrong thing.</p>
      <div class="pick"><span>Trick to teach</span><div id="trick12"></div></div><p><button id="good12" class="solid" style="min-width:9em">Good!</button> <button id="again12" class="quiet">Start again</button></p>
      <label>How long it remembers <output id="rememberout"></output><input id="remember12" type="range" min="0.2" max="3" step="0.1" value="0.8" style="width:100%"></label><p id="mood12" aria-live="polite"></p></div>
      <div><canvas id="pet12" style="aspect-ratio:1.7" role="img" aria-label="A small round creature that jumps, turns and moves sideways"></canvas><div id="habits12" style="margin-top:14px"></div></div></div>`,
    mount() {
      const E = easel($('pet12')), ACTS = [['jump', 'Jump'], ['spin', 'Turn'], ['left', 'Go left'], ['right', 'Go right']]; let goal = 0, w, trace, act = 0, t0 = 0, last = 0, praises = 0, timer = 0, glow = 0, note = '';
      const still = matchMedia('(prefers-reduced-motion: reduce)'), chance = () => Learn.softmax(w), stay = () => +$('remember12').value;
      const start = () => { w = [0, 0, 0, 0]; trace = [0, 0, 0, 0]; praises = 0; note = 'Wait for the trick, then press the button at once.'; pick(); };
      const pick = () => { const p = chance(); let u = Math.random(), k = 0; while (k < 3 && (u -= p[k]) > 0) k++; act = k; t0 = performance.now(); trace[k] += 1; };
      function draw() {
        const [W, H] = E.begin(); if (!W) return; const t = still.matches ? 0.5 : Math.min(1, (performance.now() - t0) / 800), u = Math.sin(Math.PI * t), R = H * 0.16, x = W / 2 + (act === 2 ? -1 : act === 3 ? 1 : 0) * u * W * 0.22, y = H * 0.68 - (act === 0 ? u * H * 0.34 : 0), a = act === 1 ? TAU * t : 0, c = E.c;
        E.line([[W * 0.1, H * 0.68 + R], [W * 0.9, H * 0.68 + R]], E.hue('soft'), 1.5); E.dot([x, y], R, E.hue(glow > performance.now() ? 'k' : 'q')); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = E.hue('card'); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * R * 0.35, -R * 0.2, R * 0.17, 0, 7); c.fill(); } c.strokeStyle = c.fillStyle; c.lineWidth = 3; c.beginPath(); c.arc(0, R * 0.1, R * 0.42, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
        E.text(ACTS[act][1], W / 2, H * 0.12, E.hue('ink'), 'center');
      }
      const tell = () => { const p = chance(); $('habits12').innerHTML = ACTS.map(([, n], i) => `<div class="row"><span>${n}</span><span class="bar"><b style="left:0;width:${p[i] * 100}%;background:var(--${i === goal ? 'k' : 'q'})"></b></span><span>${pct(p[i], 0)}</span></div>`).join(''); $('mood12').textContent = p[goal] > 0.9 ? `Learned, after ${praises} praises!` : note; $('rememberout').textContent = `${n2(stay(), 1)} s`; for (const b of $('trick12').children) b.setAttribute('aria-pressed', +b.dataset.k === goal); };
      const tick = () => { if (!$('pet12')) return clearInterval(timer); const now = performance.now(), dt = Math.min(0.2, (now - last) / 1000); last = now; trace = trace.map(v => v * Math.exp(-dt / stay())); if (now - t0 > 1100) pick(); draw(); };
      $('trick12').innerHTML = ACTS.map(([, n], i) => `<button data-k="${i}">${n}</button>`).join(''); $('trick12').onclick = e => { const b = e.target.closest('button'); if (b) { goal = +b.dataset.k; start(); tell(); } };
      $('good12').onclick = () => { praises++; glow = performance.now() + 250; const m = Stat.mean(trace); w = w.map((v, i) => within(v + 0.8 * (trace[i] - m), -6, 6)); const k = trace.indexOf(Math.max(...trace)); note = `You praised mostly: ${ACTS[k][1].toLowerCase()}. ${praises} ${praises === 1 ? 'praise' : 'praises'} so far.`; trace = trace.map(v => v * 0.4); tell(); };
      $('again12').onclick = () => { start(); tell(); }; $('remember12').oninput = tell; start(); tell(); draw(); last = performance.now(); clearInterval(window.pet12t); timer = window.pet12t = setInterval(tick, 33); return () => { if ($('pet12')) draw(); };
    } },
  builder: {
    inputs: { x: { name: 'Input', cls: 'q', about: 'What comes in through two synapses.', get: s => s.x2 }, w: { name: 'Weights', cls: 'k', about: 'How strong the two synapses are.', get: s => s.w2 }, y: { name: 'Answer', about: 'How strongly the cell fires: input dot weights.', get: s => V.dot(s.w2, s.x2) }, h: { name: 'Bar', cls: 'v', about: 'The moving bar, the average of the squared firing.', get: s => s.rate2 ** 2 + 0.2 }, e: { name: 'Mistake', cls: 'k', about: 'What went wrong at the two outputs.', get: s => s.err }, B: { name: 'Random way back', about: 'A fixed table that has nothing to do with the forward weights.', get: s => s.mix2 }, f: { name: 'Slopes', cls: 'q', about: 'How strongly each hidden cell reacts to a small change.', get: s => s.bend } },
    vary: ['x2', 'w2', 'rate2', 'err', 'mix2', 'bend'], blocks: ['dot', 'scale', 'sub', 'times', 'matmul', 'entries'],
    tasks: [
      { name: 'Oja’s brake', say: 'Scale the weights with the answer of the cell and take them from the input.', goal: s => { const y = V.dot(s.w2, s.x2); return s.x2.map((v, i) => v - y * s.w2[i]); }, recipe: { a: ['scale', 'y', 'w'], d: ['sub', 'x', 'a'], o: ['out', 'd'] }, remove: ['a'], done: 'Multiply this by the answer once more, and you have the change of the weights. The part that you took away is the brake.' },
      { name: 'The moving bar', say: 'Scale the input with the answer. Then scale that with how far the answer is above the bar.', goal: s => { const y = V.dot(s.w2, s.x2); return V.scale(y * (y - s.rate2 ** 2 - 0.2), s.x2); }, recipe: { z: ['scale', 'y', 'x'], d: ['sub', 'y', 'h'], p: ['scale', 'd', 'z'], o: ['out', 'p'] }, remove: ['d'], done: 'Above the bar the synapses grow, below it they shrink.' },
      { name: 'Feedback alignment', say: 'Send the mistake through the random table, then multiply entry by entry with the slopes.', goal: s => s.mix2.map((r, i) => V.dot(r, s.err) * s.bend[i]), recipe: { b: ['matmul', 'B', 'e'], z: ['entries', 'b', 'f'], o: ['out', 'z'] }, remove: ['b'], done: 'Backpropagation would use the turned forward weights here. Nothing else differs.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(5)

# Hebb and Oja on a long cloud
a = np.radians(${n2(within(s.slant, 0, 180), 0)})
turn = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
X = rng.normal(size=(240, 2)) * [1.35, 0.4] @ turn.T
hebb = oja = np.array([0.3, -0.75])
for x in X:
    hebb = hebb + 0.03 * (hebb @ x) * x
    y = oja @ x
    oja = oja + 0.03 * y * (x - y * oja)
long = np.linalg.eigh(X.T @ X)[1][:, -1]
print("Hebb: length %.0f" % np.linalg.norm(hebb))
print("Oja:  length %.2f, match with the long direction %.3f" % (np.linalg.norm(oja), abs(oja @ long) / np.linalg.norm(oja)))

# feedback alignment on two rings
ring = np.repeat([0.5, 1.4], 100) + 0.1 * rng.normal(size=200)
t = rng.uniform(0, 2 * np.pi, 200)
P = np.stack([ring * np.cos(t), ring * np.sin(t), np.ones(200)], 1)
label = np.repeat([0.0, 1.0], 100)
W, v, B = 0.6 * rng.normal(size=(3, 24)), 0.6 * rng.normal(size=24), 0.8 * rng.normal(size=24)
for step in range(401):
    H = np.tanh(P @ W)
    p = 1 / (1 + np.exp(-H @ v))
    e = (p - label) / 200
    if step % 100 == 0:
        angle = np.degrees(np.arccos(v @ B / np.linalg.norm(v) / np.linalg.norm(B)))
        print("step %3d: %.0f%% right, angle %.0f" % (step, 100 * ((p > 0.5) == label).mean(), angle))
    back = np.outer(e, B) * (1 - H ** 2)     # B instead of v
    v -= 0.8 * H.T @ e
    W -= 0.8 * P.T @ back

# timing
for dt in sorted({-20, ${n2(within(s.delta, -60, 60), 0).replace('−', '-')}, 5, 20}):
    change = np.exp(-dt / 17) if dt > 0 else -0.8 * np.exp(dt / 17)
    print("second cell %3d ms later: %+.2f" % (dt, change))`,
  about: '<p>The topics follow the original: Hebb, Oja, BCM and spike timing, eligibility traces and three-factor rules, feedback alignment, predictive coding, equilibrium propagation, the forward-forward method, and the lesson of the twenty-watt brain. The springs, the footballer, the creature you can teach and the block builder are additions. Which of these rules real brains use is still an open question.</p>',
});
}
