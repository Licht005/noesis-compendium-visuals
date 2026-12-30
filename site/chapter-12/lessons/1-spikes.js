{
const COLD = -80, volt = v => 0.8 + 3.2 * (v - COLD) / 45; // height of a voltage in the picture
const TIME = 200, X1 = (t, ms = TIME) => -3.3 + 6.6 * t / ms, clock = (id, ms, list, y = 0.45) => list.map((t, i) => tag(id + i, X1(t, ms), y, `${t} ms`, { size: 12 }));
const trace = (id, V, ms, col = 'q') => path(id, V.map((v, i) => [X1(i * 0.5, ms), volt(v)]), col, { w: 3 }), sticks = (id, T, ms, y0, y1, col, more) => segs(id, T.flatMap(t => [[X1(t, ms), y0], [X1(t, ms), y1]]), col, { w: 3, ...more });
const run1 = Stat.keep(I => Neuro.fire(() => I, TIME)), amp = s => within(s.cur, 0, 4);
// Step 3: two clicks, each lifts the cell by 10 mV. 15 are needed.
const peak3 = s => 10 * Math.exp(-within(s.gap, 0, 40) / within(s.leak, 5, 30)) + 10;
// Step 4: eighty cells that push and twenty that hold back.
const HUM4 = Sig.noise(1000, 1, 8), run4 = Stat.keep(g => Neuro.fire(i => (0.45 * (80 - 20 * g) + 42 * HUM4[i]) / 10, 500));
// Step 5: every strength that would give the same number of spikes in this window.
const count5 = (I, ms) => { const f = Neuro.first(I); return ms < f ? 0 : 1 + Math.floor((ms - f) / (1000 / Neuro.rate(I)) + 1e-9); }, range5 = s => { const n = count5(s.push, s.view), L = span(1.5, 4, 250).filter(I => count5(I, s.view) === n); return [n, Math.min(...L, s.push), Math.max(...L, s.push)]; };
const DIRS = [['right', 0, 'q'], ['up', 90, 'k'], ['left', 180, 'v'], ['down', 270, 'soft']], bell6 = (d, c) => 20 + 15 * Math.cos((d - c) * Math.PI / 180);
// Step 7: the average mistake over many looks.
const miss7 = Stat.keep((n, noise) => { const r = Stat.rng(31); let t = 0; for (let k = 0; k < 250; k++) { const a = TAU * r(), v = Neuro.vote(Neuro.crowd(n, a, r, noise)); t += Neuro.apart(Math.atan2(v[1], v[0]), a); } return t / 250 * 180 / Math.PI; });
// Step 8: three cells follow a turning movement. Two numbers would be enough to say it all.
const three8 = Stat.keep(noise => { const r = Stat.rng(9); return Sig.make(150, i => { const t = TAU * i / 50, a = Math.cos(t) * (1 - i / 260), b = Math.sin(t) * (1 - i / 260); return [1.5 * a + 0.5 * b, 0.2 * a + 1.4 * b, 1.0 * a - 0.9 * b].map(v => v * 1.1 + noise * Stat.gauss(r)); }); }), parts8 = Stat.keep(noise => { const S = M.svd(Neuro.middle(three8(noise))).map(c => c.s ** 2), t = S.reduce((a, b) => a + b, 0); return S.map(v => v / t); });
// Step 9: small stripes in many directions, and a patch made of three of them.
const PIECES = [0.4, -0.4].flatMap(cy => [-0.4, 0.4].flatMap(cx => Sig.make(12, k => k * Math.PI / 12).flatMap(a => [0, Math.PI / 2].map(ph => V.unit(Sig.make(64, i => { const x = (i % 8) / 3.5 - 1 - cx, y = 1 - Math.floor(i / 8) / 3.5 - cy; return Math.exp(-(x * x + y * y) / 0.18) * Math.cos(5.5 * (x * Math.cos(a) + y * Math.sin(a)) + ph); })))))), PATCH = (r => Sig.make(64, i => 1.2 * PIECES[5][i] - 0.9 * PIECES[34][i] + PIECES[71][i] + 0.05 * Stat.gauss(r)))(Stat.rng(3));
const code9 = Stat.keep(p => { const { a, y } = Neuro.sparse(PIECES, PATCH, p); return { a, y, on: a.filter(v => Math.abs(v) > 1e-3).length, miss: V.len(V.sub(y, PATCH)) / V.len(PATCH) }; }), patch9 = (id, x, v, y = 3.2, w = 1.7) => ({ id, type: 'pixels', rows: 8, cols: 8, signed: true, vals: v.map(q => q * 1.7), col: 'q', to: 'k', pts: [[x - w / 2, y + w / 2], [x + w / 2, y + w / 2], [x - w / 2, y - w / 2]] });

Kit.add({
  id: 'spikes', tab: 'Neurons', title: 'How a neuron talks',
  intro: 'A cell in your brain has only one word: a short electric click, called a spike. No loud ones, no quiet ones. In this lesson you make a cell fire, find out how clicks can still say a lot, and see what happens when many cells speak at once.',
  state: { cur: 1, wait: 2, gap: 40, leak: 15, hold: 2, push: 2.5, view: 120, look: 60, cells: 8, noise: 8, wobble: 0.1, price: 0.05, bump: [1, 2], out: [2, -1, 0.5, 1], zs: [2, -1, 0.5] },
  steps: [
    { name: 'A leaky bucket', title: 'Fill it, and it clicks', ...DESK,
      text: 'Think of a cell as a <b>bucket with a hole</b>. Current pours in, and the voltage (blue) rises. At the same time it leaks out. If it reaches the dashed line, the cell sends a <b>spike</b> (orange), empties itself, and starts again. Turn up the current and see when it begins to click.',
      draw: s => { const { V: v, spikes } = run1(amp(s)); return [path('top', [[-3.3, volt(-55)], [3.3, volt(-55)]], 'ink', { w: 1.8, dash: [6, 6] }), path('rest', [[-3.3, volt(-70)], [3.3, volt(-70)]], 'soft', { w: 1.2 }), trace('v', v, TIME), sticks('s', spikes, TIME, volt(-55), 4.2, 'k'), tag('t1', -3.3, 4.45, 'dashed: the limit, −55 mV', { size: 12, align: 'left' }), tag('t2', 3.3, 4.45, 'grey: at rest, −70 mV', { size: 12, align: 'right' }), ...clock('c', TIME, [0, 50, 100, 150, 200])]; },
      rows: s => [['Spikes in 200 ms', String(run1(amp(s)).spikes.length)]],
      more: 'This model is called <b>leaky integrate and fire</b>: τ · dV/dt = −(V − rest) + R · I. Here τ is 15 ms and R is 10 megaohms. In a real cell, a spike is made by channels that let in sodium and then let out potassium. Hodgkin and Huxley worked that out in 1952 on a giant nerve of the squid.',
      controls: [{ key: 'cur', label: 'Current', min: 0, max: 4, step: 0.1, show: x => `${n2(x, 1)} nA` }], sweep: { key: 'cur', path: [0, 1.4], ms: 4000 },
      try: { say: 'make the cell fire at least five times.', show: { cur: 2.2 }, ok: s => run1(amp(s)).spikes.length >= 5, won: 'Below 1.5 nA nothing ever comes out, however long you wait. The leak wins.' } },
    { name: 'Speed limit', title: 'Louder means faster, up to a point', ...DESK,
      text: 'Every spike is the same size. So a cell says "strong" by firing <b>more often</b>. The curve shows how often, for every current. It is flat at 0, then climbs, much like a <b>ReLU</b>. After each spike the cell must <b>rest</b> for a moment. A longer rest puts a ceiling on the curve.',
      draw: s => { const P = [-3.1, 3.1, 0.7, 3.6 / 200], c = { ...Neuro.CELL, pause: within(s.wait, 0.5, 10) }; return [zero('z', P), graphOf('f', I => Neuro.rate(I, c), 0, 6, P, 'q'), path('lid', [inPane(P, 0, Math.min(230, 1000 / c.pause)), inPane(P, 1, Math.min(230, 1000 / c.pause))], 'soft', { w: 1.6, dash: [6, 6], alpha: 1000 / c.pause > 225 ? 0 : 1 }), dots('d', [inPane(P, amp(s) / 6, Neuro.rate(amp(s), c))], 'k', { size: 8, grab: 'cur' }), ...marks('m', P, 0.35, 0, 6, [0, 1.5, 3, 4.5, 6], x => `${n2(x)} nA`), tag('y', -3.1, 4.5, 'spikes per second', { size: 13, align: 'left' }), ...[100, 200].map(v => tag('y' + v, -3.2, 0.7 + v * 3.6 / 200, String(v), { size: 12, align: 'right' }))]; },
      rows: s => { const c = { ...Neuro.CELL, pause: within(s.wait, 0.5, 10) }; return [['Spikes per second', Neuro.rate(amp(s), c), { max: 200, col: 'k' }], ['Ceiling', `${n2(1000 / c.pause, 0)} per second`]]; },
      more: 'The rest is called the <b>refractory period</b>. In real cells it is about 1 or 2 ms. Seen from outside, an artificial neuron max(0, w · x + b) is a rough copy of this curve: it gives a firing rate and forgets the single spikes.',
      controls: [{ key: 'cur', label: 'Current', min: 0, max: 4, step: 0.1, show: x => `${n2(x, 1)} nA`, drag: p => (p[0] + 3.1) / 6.2 * 6 }, { key: 'wait', label: 'Rest after a spike', min: 0.5, max: 10, step: 0.5, show: x => `${n2(x)} ms` }], sweep: { key: 'cur', path: [0, 4], ms: 4000 },
      try: { say: 'use the full current of 4 nA, but keep the cell below 80 spikes per second.', show: { cur: 4, wait: 9 }, ok: s => amp(s) > 3.95 && Neuro.rate(4, { ...Neuro.CELL, pause: within(s.wait, 0.5, 10) }) < 80, won: 'The rest alone slows it down.' } },
    { name: 'Two knocks', title: 'Together they are heard', ...DESK,
      text: 'A cell gets clicks from thousands of others. One click lifts it by only 10 mV, and it needs <b>15</b>. Two clicks close <b>together</b> can do it. If the second one comes too late, the first has already leaked away. Move the second knock nearer.',
      draw: s => { const g = within(s.gap, 0, 40), l = within(s.leak, 5, 30), v = t => (t < 10 ? 0 : 10 * Math.exp(-(t - 10) / l)) + (t < 10 + g ? 0 : 10 * Math.exp(-(t - 10 - g) / l)), P = [-3.3, 3.3, 1, 0.15], fires = peak3(s) >= 15 - 1e-9, X = t => -3.3 + 6.6 * t / 80; return [zero('z', P), path('top', [[-3.3, 3.25], [3.3, 3.25]], 'ink', { w: 1.8, dash: [6, 6] }), path('v', span(0, 80, 320).map(t => [X(t), 1 + 0.15 * v(t)]), 'q', { w: 3.4 }), ...(fires ? [segs('s', [[X(10 + g), 3.25], [X(10 + g), 4.5]], 'k', { w: 5 }), word('st', X(10 + g) + 0.15, 4.35, 'spike!', 'k', { align: 'left' })] : []), arrow('a', [X(10), 0.25], [X(10), 0.9], 'soft', '', { w: 3 }), arrow('b', [X(10 + g), 0.25], [X(10 + g), 0.9], 'v', '', { w: 3 }), dots('bd', [[X(10 + g), 0.25]], 'v', { size: 6, grab: 'gap' }), tag('n', 3.3, 3.47, 'limit', { size: 12, align: 'right' })]; },
      rows: s => [['Highest point', peak3(s), { max: 20, col: 'q' }], ['Needed', 15, { max: 20, col: 'soft' }]],
      more: 'A cell like this is a <b>coincidence detector</b>. Owls use one to find a mouse in the dark: their cells compare when a sound reaches the left and the right ear. Real branches of a cell can do even more on their own. In 2021 Beniaguev and colleagues needed a network of 5 to 8 layers to copy one single cortical cell well.',
      controls: [{ key: 'gap', label: 'Time between knocks', min: 0, max: 40, step: 1, show: x => `${n2(x)} ms`, drag: p => (p[0] + 3.3) / 6.6 * 80 - 10 }, { key: 'leak', label: 'Leaks away within', min: 5, max: 30, step: 1, show: x => `${n2(x)} ms` }], sweep: { key: 'gap', path: [40, 14], ms: 4000 },
      try: { say: 'let two knocks that are 15 ms or more apart still make a spike.', show: { gap: 15, leak: 26 }, ok: s => s.gap >= 15 && peak3(s) >= 15, won: 'A bucket with a smaller hole remembers longer.' } },
    { name: 'Push and hold back', title: 'Eighty that push, twenty that brake', ...DESK,
      text: 'A cell either <b>pushes</b> all its neighbours or <b>holds back</b> all of them. It cannot do both. About 80% of the cells in the cortex push. Yet the brain does not run wild, because the 20% that brake are <b>stronger</b>. Turn up the brakes until the cell fires only now and then.',
      draw: s => { const g = within(s.hold, 0, 6), { V: v, spikes } = run4(+g.toFixed(1)), y = x => 1.9 + (volt(x) - volt(-70)) * 0.5; return [slab('e', [0, 80 / 40, 4.1, 4.4], 'k', { alpha: 3.4 }), slab('i', [-20 * g / 40, 0, 4.1, 4.4], 'q', { alpha: 3.4 }), segs('m', [[0, 4], [0, 4.5]], 'ink', { w: 2 }), word('et', 0.1, 4.72, 'push', 'k', { align: 'left', size: 14 }), word('it', -0.1, 4.72, 'hold back', 'q', { align: 'right', size: 14 }), path('top', [[-3.3, y(-55)], [3.3, y(-55)]], 'ink', { w: 1.6, dash: [6, 6] }), path('v', v.map((x, i) => [X1(i * 0.5, 500), Math.max(0.6, y(x))]), 'soft', { w: 1.8 }), sticks('s', spikes, 500, y(-55), y(-55) + 0.8, 'v'), ...clock('c', 500, [0, 250, 500], 0.3)]; },
      rows: s => { const g = within(s.hold, 0, 6); return [['Push, 80 cells', 80, { max: 120, col: 'k' }], ['Brake, 20 cells', 20 * g, { max: 120, col: 'q' }], ['Spikes in half a second', String(run4(+g.toFixed(1)).spikes.length)]]; },
      more: 'That a cell uses the same messenger at all its ends is called <b>Dale’s law</b>. Pushing cells use glutamate, braking cells mostly GABA. In a table of weights it means: all the outgoing weights of one cell have the <b>same sign</b>. Artificial networks ignore this. When the balance fails in a real brain, a seizure can follow.',
      controls: [{ key: 'hold', label: 'Strength of a brake', min: 0, max: 6, step: 0.1, show: x => `${n2(x, 1)} times` }], sweep: { key: 'hold', path: [0, 6], ms: 5000 },
      try: { say: 'find brakes that leave between 1 and 8 spikes.', show: { hold: 3.4 }, ok: s => { const n = run4(+within(s.hold, 0, 6).toFixed(1)).spikes.length; return n >= 1 && n <= 8; }, won: 'Push and brake nearly cancel, and small wobbles decide when it fires. That is how real cortex cells look.' } },
    { name: 'Count or clock', title: 'The first click says a lot', ...DESK,
      text: 'How strong is the light? You could <b>count</b> the clicks for a while. That takes time. But a strong light also makes the <b>first</b> click come sooner. So one click and a clock are enough. Shorten the time you look (pink) and compare the two ways.',
      draw: s => { const I = within(s.push, 1.6, 4), ms = within(s.view, 5, 200), { spikes } = run1(+I.toFixed(1)), f = Neuro.first(I); return [slab('w', [X1(0), X1(ms), 1.4, 3.6], 'v', { alpha: 0.9 }), path('z', [[-3.3, 1.7], [3.3, 1.7]], 'soft', { w: 1.6 }), sticks('s', spikes, 200, 1.7, 3, 'q'), segs('f', [[X1(f), 1.7], [X1(f), 3.3]], 'k', { w: 5 }), word('ft', X1(f), 3.85, 'first click', 'k', { align: 'left', size: 14 }), dots('h', [[X1(ms), 2.5]], 'v', { size: 7, grab: 'view' }), tag('wt', -3.3, 1.1, 'what you have seen so far', { size: 13, align: 'left' }), ...clock('c', 200, [0, 50, 100, 150, 200], 0.6)]; },
      rows: s => { const I = within(s.push, 1.6, 4), ms = within(s.view, 5, 200), [n, lo, hi] = range5({ push: I, view: ms }); return [['Counting says', n ? `${n2(lo, 1)} to ${n2(hi, 1)} nA` : 'nothing yet'], ['The first click says', Neuro.first(I) <= ms ? `<b>${n2(I, 1)} nA</b>` : 'nothing yet']]; }, worked: 'The cell here has no noise. In a real one, the first click is only a good hint.',
      more: 'You recognise a face in about a tenth of a second. Many cells have sent only one or two spikes by then, so counting alone would be too slow. Codes that use <b>when</b> a spike comes are called temporal codes. In the hippocampus, cells even use <b>where in a slow wave</b> their spike falls to tell where the animal is.',
      controls: [{ key: 'push', label: 'Strength of the light', min: 1.6, max: 4, step: 0.1, show: x => `${n2(x, 1)} nA` }, { key: 'view', label: 'Time you look', min: 5, max: 200, step: 1, show: x => `${n2(x)} ms`, drag: p => (p[0] + 3.3) / 6.6 * 200 }], sweep: { key: 'view', path: [5, 200], ms: 5000 },
      try: { say: 'look for 25 ms or less, but still catch the first click.', show: { push: 2.5, view: 20 }, ok: s => s.view <= 25 && Neuro.first(within(s.push, 1.6, 4)) <= s.view, won: 'After this short time, counting leaves a wide range open. The clock does not.' } },
    { name: 'A favourite direction', title: 'What one cell cannot tell you', ...DESK,
      text: 'Many cells have a <b>favourite</b>. These four fire most for a movement to the right, up, left or down. For other directions they fire less. Look only at the <b>orange</b> cell: it now fires 33 times a second. But that could mean two different directions. Move the line to the other one.',
      draw: s => { const P = [-3.2, 3.2, 0.7, 3.4 / 40], d = within(s.look, 0, 360); return [zero('z', P), ...DIRS.map(([n, c, col]) => graphOf('g' + n, a => bell6(a, c), 0, 360, P, col, { w: n === 'up' ? 4 : 2.4, alpha: n === 'up' ? 1 : 0.7 })), path('l', [inPane(P, d / 360, 0), inPane(P, d / 360, 41)], 'ink', { w: 1.8, dash: [6, 6] }), ...DIRS.map(([n, c, col]) => dots('d' + n, [inPane(P, d / 360, bell6(d, c))], col, { size: 7 })), dots('h', [inPane(P, d / 360, 0)], 'ink', { size: 6, grab: 'look' }), ...DIRS.map(([n, c, col]) => word('n' + n, c ? inPane(P, c / 360, 0)[0] : -2.85, 4.4, n, col, { size: 14 })), ...marks('m', P, 0.3, 0, 360, [0, 90, 180, 270, 360], x => `${x}°`)]; },
      rows: s => DIRS.map(([n, c, col]) => [`Cell for ${n}`, bell6(within(s.look, 0, 360), c), { max: 40, col }]),
      more: 'Hubel and Wiesel found in 1959 that cells in the visual cortex have a favourite <b>tilt</b> of a line. Apostolos Georgopoulos found the same for the direction of an arm movement in the motor cortex: rate = base + gain · cos(direction − favourite). That is the curve used here.',
      controls: [{ key: 'look', label: 'Direction', min: 0, max: 360, step: 1, show: x => `${n2(x, 0)}°`, drag: p => (p[0] + 3.2) / 6.4 * 360 }], sweep: { key: 'look', path: [0, 330], ms: 5000, whole: true },
      try: { say: 'find the other direction at which the orange cell fires as it did at 60°.', show: { look: 120 }, ok: s => Math.abs(s.look - 120) <= 1, won: 'The orange cell cannot tell 60° from 120°. The blue one can: together they know.' } },
    { name: 'They take a vote', title: 'Many poor cells, one good answer', ...DESK,
      text: 'Single cells are noisy. So let them <b>vote</b>: each pulls towards its favourite direction, as hard as it fires. Add all the pulls, and the sum (pink) points almost where the movement really goes (dashed). With more cells, the mistakes cancel out.',
      draw: s => { const n = Math.round(within(s.cells, 4, 200) / 4) * 4, noise = within(s.noise, 0, 12), a = 1.1, r = Stat.rng(40 + n), R = Neuro.crowd(n, a, r, noise), v = Neuro.vote(R), u = V.unit(v), c = [0, 2.3], at = (t, l) => [c[0] + l * Math.cos(t), c[1] + l * Math.sin(t)]; return [circle('o', p => [c[0] + 0.55 * p[0], c[1] + 0.55 * p[1]], 'soft', { w: 1.2 }), segs('r', R.flatMap((x, i) => [at(TAU * i / n, 0.55), at(TAU * i / n, 0.55 + x / 24)]), 'q', { w: Math.max(1.5, 7 - n / 25) }), path('t', [at(a, 0), at(a, 2.45)], 'ink', { w: 2.4, dash: [7, 6] }), arrow('v', c, V.add(c, V.scale(2.1, u)), 'v', '', { w: 6 })]; },
      rows: s => { const n = Math.round(within(s.cells, 4, 200) / 4) * 4; return [['Average mistake', miss7(n, within(s.noise, 0, 12)), { max: 20, col: 'v' }]]; }, worked: 'In degrees, measured over 250 tries.',
      more: 'The sum is called a <b>population vector</b>. It is how the first experiments read arm movements out of a brain. Four times as many cells cut the mistake in <b>half</b> (it shrinks like 1/√N), as long as every cell makes its own mistakes. If they all err together, more cells do not help.',
      controls: [{ key: 'cells', label: 'Cells', min: 4, max: 200, step: 4 }, { key: 'noise', label: 'Noise of one cell', min: 0, max: 12, step: 1 }], sweep: { key: 'cells', path: [4, 20], ms: 4000, whole: 4 },
      try: { say: 'keep a noise of 8 or more, and get the average mistake below 4 degrees.', show: { cells: 120, noise: 8 }, ok: s => s.noise >= 8 && miss7(Math.round(within(s.cells, 4, 200) / 4) * 4, within(s.noise, 0, 12)) < 4, won: 'No single cell got better. There are just more of them.' } },
    { name: 'Many cells, few ideas', title: 'A flat sheet inside a big space', mode: '3d', r: 3, names: ['cell 1', 'cell 2', 'cell 3'], cam: { yaw: 0.7, pitch: 0.35 },
      text: 'Give every cell its own axis. Then each moment is <b>one point</b>. Three cells could fill the whole room, but they do not: while an arm circles, the points stay on a <b>flat sheet</b>. Drag to turn it until it becomes a line. Two numbers would be enough to say what all three do.',
      draw: s => { const X = three8(within(s.wobble, 0, 1)); return [path('p', X.slice(0, 150), 'soft', { w: 1.2, alpha: 0.5 }), dots('d', X, 'q', { size: 4.5, to: 'k', mix: X.map((_, i) => i / 149) })]; },
      rows: s => parts8(within(s.wobble, 0, 1)).map((v, i) => [`Direction ${i + 1}`, v * 100, { max: 100, col: ['q', 'k', 'v'][i] }]), worked: 'How much of the movement, in percent, lies along each main direction.',
      more: 'With a thousand cells it is the same story: their activity often lies near a sheet with only 3 to 15 directions, a <b>neural manifold</b>. You find it with the singular value decomposition from <a href="../chapter-02/">chapter 2</a>. Cells that know which way the head points even lie on a simple <b>ring</b>. The last lesson of this chapter uses the sheet to repair a brain implant.',
      controls: [{ key: 'wobble', label: 'Noise', min: 0, max: 1, step: 0.05 }], sweep: { key: 'wobble', path: [0, 0.4], ms: 3500 },
      try: { say: 'add noise until the third direction holds more than 15%.', show: { wobble: 1 }, ok: s => parts8(within(s.wobble, 0, 1))[2] > 0.15, won: 'Noise leaves the sheet and fills the room in every direction.' } },
    { name: 'Say it with few', title: 'A few strokes instead of 64 numbers', ...DESK,
      text: 'The left patch has 64 pixels. The brain could send them all. It would rather say: "<b>this</b> stripe and <b>that</b> stripe". Below are 96 stripes, one bar for each that is used. Raise the <b>price</b> of a stripe, and only the important ones stay. But if it gets too high, the picture suffers.',
      draw: s => { const { a, y } = code9(+within(s.price, 0.01, 1).toFixed(2)), P = [-3.3, 3.3, 1.15, 0.95]; return [patch9('p', -1.5, PATCH), patch9('y', 1.5, y), arrow('ar', [-0.4, 3.2], [0.4, 3.2], 'soft', '', { w: 3 }), tag('pt', -1.5, 4.3, 'what you see', { size: 14 }), tag('yt', 1.5, 4.3, 'rebuilt from stripes', { size: 14 }), zero('z', P), ...pins('a', a, P, 'v', { size: a.map(v => (Math.abs(v) > 1e-3 ? 4 : 0.6)), w: 3 }), tag('t', 0, -0.15, 'the 96 stripes', { size: 13 })]; },
      rows: s => { const c = code9(+within(s.price, 0.01, 1).toFixed(2)); return [['Stripes used', `<b>${c.on}</b> of 96`], ['Lost', c.miss * 100, { max: 100, col: 'v' }]]; },
      more: 'This is <b>sparse coding</b>: make ½‖x − Φa‖² + λ · Σ|a| as small as possible. In 1996 Olshausen and Field let such a system choose its own pieces from photos of nature. What came out were small stripes in all directions, just like the favourites of real cells in the visual cortex. Spikes cost energy, so saying it with few makes sense.',
      controls: [{ key: 'price', label: 'Price of a stripe', min: 0.01, max: 1, step: 0.01 }], sweep: { key: 'price', path: [0.01, 0.09], ms: 4000 },
      try: { say: 'use at most nine stripes and lose less than 40%.', show: { price: 0.2 }, ok: s => { const c = code9(+within(s.price, 0.01, 1).toFixed(2)); return c.on <= 9 && c.miss < 0.4; }, won: 'The patch was made of three stripes. Neighbours that look nearly the same share the work.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>What does this cell like?</h2><p>You are listening to one cell in the visual cortex. Move the bar over the screen and turn it. The cell fires when the bar lies at the <b>right place</b> with the <b>right tilt</b>. When you think you have found its favourite, press the button.</p>
      <label>Tilt of the bar <output id="tiltout"></output><input id="tilt12" type="range" min="0" max="175" step="5" value="0" style="width:100%"></label>
      <p><button id="here12" class="solid">This is it</button> <button id="next12" class="quiet">Another cell</button></p><p id="note12" aria-live="polite"></p></div>
      <div><canvas id="screen12" style="aspect-ratio:1.35;cursor:crosshair" role="img" aria-label="A screen with a bar that you can move"></canvas><canvas id="spikes12" style="aspect-ratio:7;margin-top:10px" role="img" aria-label="Spikes of the cell over the last five seconds"></canvas></div></div>`,
    mount() {
      const A = easel($('screen12')), B = easel($('spikes12')); let at = [0.3, 0.4], cell, told = false, note = '', log = [], timer = 0, hue = {};
      const deal = () => { const r = Math.random; cell = { x: 0.2 + 0.6 * r(), y: 0.2 + 0.6 * r(), t: Math.round(r() * 35) * 5 }; told = false; log = []; note = 'Watch the clicks below while you move the bar.'; };
      const tilt = () => +$('tilt12').value, off = () => { const d = Math.abs(tilt() - cell.t) % 180; return Math.min(d, 180 - d); }, rate = () => 2 + 70 * Math.exp(-(((at[0] - cell.x) * 1.35) ** 2 + (at[1] - cell.y) ** 2) / (2 * 0.13 ** 2)) * (0.12 + 0.88 * Math.exp(-(off() ** 2) / (2 * 20 ** 2)));
      const colours = () => { hue = Object.fromEntries(['q', 'k', 'v', 'soft', 'ink'].map(n => [n, A.hue(n)])); };
      const bar = (W, H, x, y, t, col, w) => { const a = t * Math.PI / 180, l = H * 0.13; A.line([[x * W - l * Math.cos(a), y * H + l * Math.sin(a)], [x * W + l * Math.cos(a), y * H - l * Math.sin(a)]], col, w); };
      function draw() {
        const [W, H] = A.begin(); if (!W) return; A.c.globalAlpha = 0.12; A.c.fillStyle = hue.soft; A.c.fillRect(0, 0, W, H); A.c.globalAlpha = 1; if (told) { A.c.globalAlpha = 0.35; A.dot([cell.x * W, cell.y * H], H * 0.17, hue.v); A.c.globalAlpha = 1; bar(W, H, cell.x, cell.y, cell.t, hue.v, 4); } bar(W, H, at[0], at[1], tilt(), hue.ink, 9);
        const [w, h] = B.begin(), now = performance.now(); if (!w) return; B.line([[0, h - 3], [w, h - 3]], hue.soft, 1); for (const t of log) { const x = w - (now - t) / 5000 * w; B.line([[x, h - 3], [x, 8]], hue.k, 2.5); }
      }
      const tell = () => { $('note12').textContent = note; $('tiltout').textContent = `${tilt()}°`; };
      const tick = () => { if (!$('screen12')) return clearInterval(timer); const now = performance.now(); if (Math.random() < rate() * 0.03) log.push(now); log = log.filter(t => now - t < 5000); draw(); };
      const move = e => { at = A.at(e); draw(); }; $('screen12').onpointerdown = e => { $('screen12').setPointerCapture(e.pointerId); move(e); }; $('screen12').onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) move(e); };
      $('tilt12').oninput = () => { tell(); draw(); };
      $('here12').onclick = () => { const d = Math.hypot((at[0] - cell.x) * 1.35, at[1] - cell.y); told = true; note = `${d < 0.1 ? 'The place is right' : `The place is off by ${Math.round(d * 100)}% of the screen height`}, and the tilt is ${off() <= 10 ? 'right' : `off by ${off()} degrees`}. The favourite is shown in pink.${d < 0.1 && off() <= 10 ? ' Well heard!' : ''}`; tell(); draw(); };
      $('next12').onclick = () => { deal(); tell(); draw(); }; colours(); deal(); tell(); draw(); clearInterval(window.cell12); timer = window.cell12 = setInterval(tick, 30); return () => { colours(); draw(); };
    } },
  builder: {
    inputs: { v: { name: 'Voltage', cls: 'q', about: 'How full two buckets are, above their resting level.', get: s => s.bump }, l: { name: 'Leak', about: 'The share that is kept in one step.', get: () => 0.9 }, i: { name: 'Current', cls: 'k', about: 'What flows into each of them.', get: s => s.zs.slice(0, 2) }, r: { name: 'Rates', cls: 'q', about: 'How often four cells fire above their base rate.', get: s => s.out }, U: { name: 'Favourites', cls: 'k', about: 'The favourite directions of the four cells: right, up, left and down, one in each column.', get: () => [[1, 0, -1, 0], [0, 1, 0, -1]] },
      z: { name: 'Guess', cls: 'v', about: 'How much of three stripes seems to be in a picture.', get: s => s.zs }, p: { name: 'Price', about: 'What using a stripe costs.', get: () => [0.8, 0.8, 0.8] } },
    vary: ['bump', 'out', 'zs'], blocks: ['scale', 'add', 'matmul', 'abs', 'sub', 'relu', 'length'],
    tasks: [
      { name: 'One step of the bucket', say: 'Keep 90% of the voltage and pour in the current.', goal: s => s.bump.map((v, k) => 0.9 * v + s.zs[k]), recipe: { k: ['scale', 'l', 'v'], y: ['add', 'k', 'i'], o: ['out', 'y'] }, remove: ['k'], done: 'Repeat this and check for the limit after every step, and you have a spiking neuron.' },
      { name: 'Take a vote', say: 'Let each rate pull in its favourite direction, then measure how clear the vote is: the length of the sum.', goal: s => Math.hypot(s.out[0] - s.out[2], s.out[1] - s.out[3]), recipe: { y: ['matmul', 'U', 'r'], n: ['length', 'y'], o: ['out', 'n'] }, remove: ['y'], done: 'A long arrow means the cells agree. If all fire the same, it is 0.' },
      { name: 'Drop what is not worth it', say: 'Drop the signs of the guess, take off the price, and turn everything below zero into 0.', goal: s => s.zs.map(v => Math.max(0, Math.abs(v) - 0.8)), recipe: { a: ['abs', 'z'], d: ['sub', 'a', 'p'], y: ['relu', 'd'], o: ['out', 'y'] }, remove: ['d'], done: 'Put the signs back on and this is the shrinking step of sparse coding.' },
    ] },
  code: s => `import numpy as np

# a leaky bucket that fires
def fire(current, ms=200, dt=0.5, tau=15.0, R=10.0, rest=-70.0, limit=-55.0, reset=-75.0, pause=2.0):
    v, wait, spikes = rest, 0.0, []
    for i in range(int(ms / dt)):
        if wait > 0:
            wait -= dt
            continue
        v += dt / tau * (rest - v + R * current)
        if v >= limit:
            spikes.append(i * dt)
            v, wait = reset, pause
    return spikes

for current in sorted({1.4, ${n2(amp(s), 1)}, 3.0, 4.0}):
    print("%.1f nA: %d spikes in 200 ms" % (current, len(fire(current))))

# noisy cells vote on a direction
rng = np.random.default_rng(3)
def mistake(n, noise, tries=2000):
    fav = 2 * np.pi * np.arange(n) / n
    true = rng.uniform(0, 2 * np.pi, (tries, 1))
    rate = np.maximum(0, 20 + 15 * np.cos(true - fav) + noise * rng.normal(size=(tries, n)))
    x, y = (rate - 20) @ np.cos(fav), (rate - 20) @ np.sin(fav)
    off = np.angle(np.exp(1j * (np.arctan2(y, x) - true[:, 0])))
    return np.degrees(np.abs(off).mean())

for n in (8, 32, 128):
    print("%3d cells: off by %.1f degrees" % (n, mistake(n, ${n2(within(s.noise, 4, 12))})))`,
  about: '<p>The topics follow the original: the leaky integrate and fire model, the rate curve, Dale’s law and balance, rate and timing codes, tuning curves and population vectors, neural manifolds and sparse coding. The two knocks, the comparison of counting and clocking, the hunt for a cell’s favourite and the block builder are additions. The cells here are models with typical textbook values, not recordings.</p>',
});
}
