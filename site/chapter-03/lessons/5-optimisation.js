{
// Step 2: two curves with flat spots, each with its first and second derivative.
const FLAT = { hills: ['x³ − 3x', x => x ** 3 - 3 * x, x => 3 * x * x - 3], pause: ['x³', x => x ** 3, x => 3 * x * x] }, bendAt = x => 6 * x;
// Step 3: a curve without traps and one with traps.
const FORMS = { bowl: ['Bowl', x => 0.3 * x * x - 1], waves: ['Waves', x => 0.12 * x * x + 0.9 * Math.sin(2 * x)] };
const rope = s => { const f = FORMS[s.form][1], [a, b] = [Math.min(s.ca, s.cb), Math.max(s.ca, s.cb)], at = x => (b === a ? f(a) : f(a) + (f(b) - f(a)) * (x - a) / (b - a)); return { f, a, b, at, dip: Math.max(...span(a, b, 120).map(x => f(x) - at(x))) }; };
// Step 4: gradient descent on x²/2, whose slope at x is x.
const half = x => x * x / 2, slide = s => Array.from({ length: s.k + 1 }, (_, i) => -3 * (1 - s.rate) ** i);
// Step 5: two valleys, one deeper than the other.
const valleys = ([x, y]) => 1.7 - 1.5 * Math.exp(-((x + 1) ** 2 + y * y) / 0.8) - 0.8 * Math.exp(-((x - 1) ** 2 + (y - 0.3) ** 2) / 0.6) + 0.08 * (x * x + y * y), VALLEYS = surface('land', valleys, { alpha: 0.8, n: 27 });
const roll = s => { const way = [s.st]; for (let i = 0; i < s.walk; i++) way.push(V.sub(way[i], V.scale(0.15, gradAt(valleys, way[i])))); return way; }, deep = s => V.len(V.sub(roll({ ...s, walk: 60 }).at(-1), [-1, 0])) < 0.3;
// Step 6: three optimisers in a long narrow valley, ten times steeper across than along.
const narrow = ([x, y]) => (0.3 * x * x + 3 * y * y) / 2, narrowUp = ([x, y]) => [0.3 * x, 3 * y], START = [-4, 1.6], NARROW = [0.05, 0.3, 0.8, 1.6, 2.8, 4.5].map((v, i) => level('n' + i, narrow, v, { r: Math.sqrt(2 * v / 0.3) * 1.04, n: 90, alpha: 0.7 }));
const RACERS = {
  plain: { name: 'Plain', col: 'q', go: (r, n) => { const w = [START]; for (let i = 0; i < n; i++) w.push(V.sub(w[i], V.scale(r, narrowUp(w[i])))); return w; } },
  heavy: { name: 'Momentum', col: 'k', go: (r, n) => { const w = [START]; let v = [0, 0]; for (let i = 0; i < n; i++) { v = V.add(V.scale(0.9, v), narrowUp(w[i])); w.push(V.sub(w[i], V.scale(r, v))); } return w; } },
  adam: { name: 'Adam', col: 'v', go: (r, n) => { const w = [START]; let m = [0, 0], v = [0, 0]; for (let i = 1; i <= n; i++) { const g = narrowUp(w[i - 1]); m = m.map((x, j) => 0.9 * x + 0.1 * g[j]); v = v.map((x, j) => 0.999 * x + 0.001 * g[j] ** 2); w.push(w[i - 1].map((x, j) => x - r * (m[j] / (1 - 0.9 ** i)) / (Math.sqrt(v[j] / (1 - 0.999 ** i)) + 1e-8))); } return w; } },
};
const big = x => (x < 1e6 ? n2(x, 3) : 'off the map');
// Step 7: Newton's method for the zero of x² − 5. Step 8: the same idea for a lowest point.
const five = x => x * x - 5, hunt = s => { const w = [s.nx]; for (let i = 0; i < s.nk && w[i]; i++) w.push(w[i] - five(w[i]) / (2 * w[i])); return w; };
const cup = x => x ** 4 / 12 + x * x / 4 - x / 2, cupSlope = x => x ** 3 / 3 + x / 2 - 0.5, cupBend = x => x * x + 0.5, jump = x => x - cupSlope(x) / cupBend(x);
const jumps = n => { const w = [-3]; for (let i = 0; i < n; i++) w.push(jump(w[i])); return w; };
// Step 9: x²y on a circle. Step 10: get as close as possible to a goal without leaving a fence.
const prize = ([x, y]) => x * x * y, PRIZE = [-0.8, -0.3849, -0.15, 0.15, 0.3849, 0.8].map((v, i) => level('p' + i, prize, v, { r: 3, n: 80, alpha: 0.6, w: 1.3, col: v > 0 ? 'k' : 'q' }));
const seat = deg => { const a = deg * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; }, prizeUp = ([x, y]) => [2 * x * y, x * x];
const nearest = c => (V.len(c) <= 2 ? c : V.scale(2, V.unit(c)));

Kit.add({
  id: 'optimisation', tab: 'Optimisation', title: 'Optimisation',
  intro: 'Find the lowest point of a landscape you cannot see. This is what happens when a model is trained.',
  names: { st: 'Start (x, y)', goal: 'Goal' },
  state: { p: 1, q: 2, kind: 'hills', x: -2, form: 'bowl', ca: -2, cb: 2, rate: 0.3, k: 4, st: [1.5, 1.5], walk: 0, rt: 0.1, laps: 20, nx: 3.5, nk: 1, jk: 0, th: 80, goal: [3, 1], mv: [1, -2] },
  steps: [
    { name: 'Zeros', title: 'Where a curve meets the axis', r: 3, c: [1.2, 0.6],
      text: 'A <b>zero</b> of a function is an x where the result is 0, so the curve meets the x axis. Write the function as a product, (x − p)(x − q), and you can read them off: the product is 0 when one of the factors is.',
      draw: s => [curve('f', x => (x - s.p) * (x - s.q), 'q', { w: 4 }), dots('z', [[s.p, 0], [s.q, 0]], 'k', { size: 8 })],
      rows: s => [['Zeros', s.p === s.q ? `${n2(s.p)}, twice` : `${n2(s.p)} and ${n2(s.q)}`], ['Lowest point', `(${n2((s.p + s.q) / 2)}, ${n2(-((s.p - s.q) ** 2) / 4, 3)})`]], worked: s => (s.p === s.q ? 'A double zero: the curve touches the axis and turns back.' : 'Between the two zeros the curve is below the axis. Outside them it is above.'),
      more: 'Why zeros matter here: the lowest and highest points of f are among the zeros of its slope f′. So finding the best value often means finding a zero.',
      controls: [{ key: 'p', label: 'p', min: -1, max: 3, step: 0.5 }, { key: 'q', label: 'q', min: -1, max: 3, step: 0.5 }], sweep: { key: 'q', path: [2, 3, -1, 2], ms: 5000 },
      try: { say: 'make the curve touch the axis without crossing it.', show: { p: 1, q: 1 }, ok: s => s.p === s.q, won: 'Both factors are 0 at the same place.' } },
    { name: 'Flat spots', title: 'Hilltop, valley or just a pause?', r: 3.5, c: [0, 0],
      text: 'At the top of a hill and at the bottom of a valley the slope is 0. Such places are <b>critical points</b>. To tell them apart, look at the bend, the <b>second derivative</b> f″. Bending up means valley. Bending down means hilltop.',
      draw: s => { const [, f, d] = FLAT[s.kind], x = s.x; return [curve('f', f, 'q', { w: 4 }), path('par', span(x - 0.9, x + 0.9, 30).map(t => [t, f(x) + d(x) * (t - x) + bendAt(x) / 2 * (t - x) ** 2]), 'v', { w: 3, dash: [3, 7] }), touch('t', [x, f(x)], d(x), 1.3, 'ink', { w: 3 }), dots('p', [[x, f(x)]], 'q', { size: 7, grab: 'x' })]; }, hint: 'Drag the circled point along the curve.',
      rows: s => [['Slope f′(x)', n2(FLAT[s.kind][2](s.x))], ['Bend f″(x)', `6x = ${n2(bendAt(s.x))}`]],
      worked: s => (Math.abs(FLAT[s.kind][2](s.x)) > 1e-9 ? 'Not flat here, so this is no critical point.' : bendAt(s.x) > 0 ? 'Flat, and bending up: a <b>local minimum</b>.' : bendAt(s.x) < 0 ? 'Flat, and bending down: a <b>local maximum</b>.' : 'Flat, but the bend is 0. The test cannot decide. Here the curve only pauses and climbs on.'),
      more: 'The pink dotted line shows the bend at your point. A point where the bend changes from down to up is an <b>inflection point</b>. For both of these curves it is at x = 0.',
      controls: [{ type: 'choice', key: 'kind', label: 'Curve', options: Object.entries(FLAT).map(([k, v]) => [k, v[0]]) }, { key: 'x', label: 'x', min: -2.2, max: 2.2, step: 0.1 }], sweep: { key: 'x', path: [-2.2, 2.2], ms: 6500 },
      try: { say: 'find the bottom of the valley of x³ − 3x.', show: { kind: 'hills', x: 1 }, ok: s => s.kind === 'hills' && Math.abs(s.x - 1) < 1e-9, won: 'Slope 0 and bend 6. The hilltop is at −1.' } },
    { name: 'Convex', title: 'A bowl has no traps', r: 3.6, c: [0, 0.9],
      text: 'Tie a rope between two points of a curve. If the rope is never below the curve, whichever points you pick, the curve is <b>convex</b>. Then there are no side valleys to get stuck in: any lowest point you find is the lowest of all.',
      draw: s => { const R = rope(s); return [curve('f', R.f, 'q', { w: 4 }), path('rope', [[R.a, R.f(R.a)], [R.b, R.f(R.b)]], R.dip > 1e-6 ? 'v' : 'k', { w: 4 }), dots('a', [[s.ca, R.f(s.ca)]], 'ink', { size: 6, grab: 'ca' }), dots('b', [[s.cb, R.f(s.cb)]], 'ink', { size: 6, grab: 'cb' })]; }, hint: 'Drag the circled ends of the rope.',
      rows: s => { const d = rope(s).dip; return [['Rope below the curve', d > 1e-6 ? `yes, by up to ${n2(d)}` : 'no']]; }, worked: s => (s.form === 'bowl' ? 'This curve bends up everywhere: f″ is never negative.' : 'This curve has several valleys. The nearest one need not be the deepest.'),
      more: 'The error of straight line fitting is convex. The error of a neural network is not. In practice training still works well, although nobody promises that it ends in the deepest valley.',
      controls: [{ type: 'choice', key: 'form', label: 'Curve', options: Object.entries(FORMS).map(([k, v]) => [k, v[0]]) }, { key: 'ca', label: 'One end', min: -3.5, max: 3.5, step: 0.1 }, { key: 'cb', label: 'Other end', min: -3.5, max: 3.5, step: 0.1 }], sweep: { key: 'cb', path: [2, 3.5, -1.5, 2], ms: 6000 },
      try: { say: 'find a curve and a rope where the rope passes below the curve.', show: { form: 'waves', ca: -1, cb: 2 }, ok: s => rope(s).dip > 0.05, won: 'One such rope is enough to show that the curve is not convex.' } },
    { name: 'Gradient descent', title: 'Step downhill, again and again', r: 3.3, c: [0, 1.9],
      text: 'Stand on the curve and feel the slope. Step the other way, and take a bigger step where it is steeper. Repeat. That is <b>gradient descent</b>. The <b>learning rate</b> sets how far you go: new x = x − rate × slope.',
      draw: s => { const w = slide(s).map(x => [far(x), far(half(far(x)))]); return [curve('f', half, 'q', { w: 4 }), ...w.slice(1).map((p, i) => arrow('a' + i, w[i], p, 'k', '', { w: 2.5 })), dots('w', w, 'k', { size: 4.5 }), dots('now', [w.at(-1)], 'v', { size: 8 })]; },
      rows: s => { const x = slide(s).at(-1); return [['Steps', String(s.k)], ['x', n2(x, 4)], ['Height', n2(half(x), 4)]]; }, worked: s => `The slope of x²/2 is x, so each step multiplies x by 1 − ${n2(s.rate)} = ${n2(1 - s.rate)}. ${s.rate > 2 ? 'That is beyond −1, so every step ends farther out.' : s.rate === 2 ? 'It jumps back and forth for ever.' : s.rate > 1 ? 'It overshoots, but still closes in.' : s.rate === 1 ? 'It lands exactly at the bottom.' : 'It closes in from one side.'}`,
      more: 'With real data the slope is usually worked out from a small random batch of examples at a time. That is <b>stochastic gradient descent</b>, or SGD. Each step is a little off, but it is much cheaper.',
      controls: [{ key: 'rate', label: 'Learning rate', min: 0.1, max: 2.2, step: 0.1 }, { key: 'k', label: 'Steps', min: 0, max: 12, step: 1 }], sweep: { key: 'k', path: [0, 12], ms: 6000, whole: true },
      try: { say: 'find the learning rate that reaches the bottom in a single step. Then try 2.1.', show: { rate: 1, k: 1 }, ok: s => Math.abs(s.rate - 1) < 1e-9 && s.k > 0, won: 'It depends on the bend of the curve, which is 1 here. On real problems nobody knows it beforehand.' } },
    { name: 'Two valleys', title: 'Where you start matters', mode: '3d', r: 2.8, c: [0, 0, 0.8], cam: { yaw: 0.35, pitch: 0.75 }, limit: 2,
      text: 'Now with two numbers to adjust. Each step follows −∇f, the steepest way down. It only sees the ground right under its feet, so it ends in the valley it happens to be in. Move the start and press Play again.',
      draw: s => { const w = roll(s).map(p => { const q = p.map(far); return [...q, far(valleys(q)) + 0.02]; }); return [VALLEYS, path('way', w.length > 1 ? w : [w[0], w[0]], 'ink', { w: 3 }), dots('steps', w, 'ink', { size: 3 }), dots('ball', [w.at(-1)], 'v', { size: 9 }), arrow('st', [...s.st, valleys(s.st) + 0.7], [...s.st, far(valleys(s.st)) + 0.02], 'k', 'start', { w: 4, grab: 'st' })]; }, hint: 'Drag the circled start, or drag beside it to turn.',
      rows: s => { const p = roll(s).at(-1); return [['Steps', String(s.walk)], ['Now at', vec(p)], ['Height', n2(valleys(p), 3)]]; }, worked: s => (s.walk < 20 ? 'Press Play to let it roll.' : deep(s) ? 'It is in the deeper valley, on the left.' : 'It has settled in the right valley, or on flat ground. The left valley is deeper.'),
      controls: [{ key: 'walk', label: 'Steps', min: 0, max: 60, step: 1 }], nums: ['st'], sweep: { key: 'walk', path: [0, 60], ms: 6000, whole: true },
      try: { say: 'choose a start that rolls into the deeper valley.', show: { st: [-1.5, 1], walk: 60 }, ok: s => s.walk >= 20 && deep(s), won: 'Same rule, other start, better ending.' } },
    { name: 'Optimisers', title: 'Three ways to walk a narrow valley', r: 3.3, c: [-1.6, 0],
      text: 'This valley is ten times steeper across than along. <b>Plain</b> descent is slow along it. <b>Momentum</b> keeps some of its speed, like a heavy ball. <b>Adam</b> gives every number its own step size. It is a common choice for training networks.',
      draw: s => [...NARROW, dots('end', [[0, 0]], 'ink', { size: 6 }), ...Object.entries(RACERS).flatMap(([k, r]) => { const w = r.go(s.rt, s.laps).map(p => p.map(far)); return [path('w' + k, w.length > 1 ? w : [w[0], w[0]], r.col, { w: 2.5 }), dots('d' + k, [w.at(-1)], r.col, { size: 7, label: r.name })]; })],
      rows: s => Object.values(RACERS).map(r => [`${r.name}: height`, big(narrow(r.go(s.rt, s.laps).at(-1)))]), worked: s => `Start: ${n2(narrow(START), 2)}. The goal is 0, at the black dot. All three use the learning rate ${n2(s.rt)}.`,
      more: 'There are many more. <b>Newton’s method</b> and its relatives BFGS and L-BFGS use the bend as well, so they need fewer steps, but each step costs much more. With millions of weights, methods that use only the slope are the practical choice. Which one wins depends on the problem and the learning rate. Try a few.',
      controls: [{ key: 'rt', label: 'Learning rate', min: 0.05, max: 0.8, step: 0.05 }, { key: 'laps', label: 'Steps', min: 0, max: 80, step: 1 }], sweep: { key: 'laps', path: [0, 80], ms: 8000, whole: true },
      try: { say: 'find a learning rate at which plain descent flies out of the valley.', show: { rt: 0.75, laps: 30 }, ok: s => narrow(RACERS.plain.go(s.rt, s.laps).at(-1)) > narrow(START), won: 'Above 2 ÷ 3 every step across the valley overshoots by more than the last. The steepest direction sets the limit.' } },
    { name: 'Newton', title: 'Follow the tangent to the zero', r: 5.2, c: [1.8, 3.4],
      text: '<b>Newton’s method</b> finds zeros quickly. Stand at a guess, draw the tangent line, and see where it meets the axis. That is your next guess. Here the curve is x² − 5, so the zero is √5, about 2.236068.',
      draw: s => { const w = hunt(s), out = [curve('f', five, 'q', { w: 4 })]; w.slice(1).forEach((x, i) => { out.push(path('t' + i, [[w[i], far(five(w[i]))], [x, 0]], 'k', { w: 3 }), path('v' + i, [[x, 0], [x, far(five(x))]], 'soft', { dash: [4, 5] })); }); return [...out, dots('w', w.map(x => [x, far(five(x))]), 'k', { size: 5 }), dots('g', [[w.at(-1), 0]], 'v', { size: 7 })]; },
      rows: s => hunt(s).slice(-4).map((x, i, all) => [`Guess ${hunt(s).length - all.length + i}`, n2(x, 7)]), worked: s => (s.nx === 0 ? 'At x = 0 the tangent is flat and never meets the axis. There is no next guess.' : s.nx < 0 ? 'From the left side you reach the other zero, −√5.' : 'New guess = x − f(x) ÷ f′(x). Close to the zero, the number of correct digits roughly doubles with each step.'),
      controls: [{ key: 'nk', label: 'Steps', min: 0, max: 5, step: 1 }, { key: 'nx', label: 'First guess', min: -4, max: 4, step: 0.5 }], sweep: { key: 'nk', path: [0, 5], ms: 6000, whole: true },
      try: { say: 'find a first guess where the method cannot even begin.', show: { nx: 0 }, ok: s => s.nx === 0, won: 'It would have to divide by the slope, and the slope is 0.' } },
    { name: 'Newton downhill', extra: true, title: 'Jump to the bottom of a copy', r: 4.2, c: [-0.6, 2.6],
      text: 'To find a lowest point, use the bend too. Lay a parabola (pink) on the curve that has the same height, slope and bend at your point. Jump to the bottom of the parabola. Repeat. Few steps are enough, because the step size comes from the curve itself.',
      draw: s => { const w = jumps(s.jk), x = w.at(-1), g = t => cup(x) + cupSlope(x) * (t - x) + cupBend(x) / 2 * (t - x) ** 2, y = jump(x); return [curve('f', cup, 'q', { w: 4 }), curve('g', g, 'v', { w: 3, dash: [7, 6] }), path('d', [[y, g(y)], [y, cup(y)]], 'soft', { dash: [3, 5] }), dots('was', w.map(t => [t, cup(t)]), 'k', { size: 4.5 }), dots('low', [[y, g(y)]], 'v', { size: 6, label: 'next' }), dots('now', [[x, cup(x)]], 'ink', { size: 8 })]; },
      rows: s => { const x = jumps(s.jk).at(-1); return [['x', n2(x, 5)], ['Slope', tiny(cupSlope(x))], ['Bend', n2(cupBend(x), 3)]]; }, worked: 'New x = x − f′(x) ÷ f″(x).',
      more: 'With many numbers, the bend is the Hessian matrix H and the step is −H⁻¹∇f. For n numbers, H has n × n entries, so for a large network it does not even fit into memory. Quasi-Newton methods such as BFGS build a rough copy of it from the slopes they have seen.',
      controls: [{ key: 'jk', label: 'Jumps', min: 0, max: 8, step: 1 }], sweep: { key: 'jk', path: [0, 8], ms: 7000, whole: true },
      try: { say: 'stop at the first jump where the slope is smaller than 0.01.', show: { jk: 6 }, ok: s => s.jk > 0 && Math.abs(cupSlope(jumps(s.jk).at(-1))) < 0.01 && Math.abs(cupSlope(jumps(s.jk - 1).at(-1))) >= 0.01, won: 'The last jumps gain the most digits.' } },
    { name: 'On a leash', extra: true, title: 'The best point on a path', r: 1.8, c: [0, 0.1],
      text: 'Sometimes not every point is allowed. Here you must stay on the circle and make x²y as large as possible. As long as the uphill arrow (orange) leans to one side of the circle, you can walk that way and gain. At the best point it is <b>parallel</b> to the arrow that leaves the circle straight (black).',
      draw: s => { const p = seat(s.th), g = V.scale(0.8, prizeUp(p)); return [...PRIZE, circle('c', p => p, 'ink', { w: 3 }), arrow('n', p, V.scale(1.55, p), 'ink', '', { w: 3 }), arrow('g', p, V.add(p, g), 'k', '', { w: 6 }), dots('p', [p], 'v', { size: 8, grab: 'th' })]; }, hint: 'Drag the circled point round the circle.',
      rows: s => { const p = seat(s.th), g = prizeUp(p); return [['x²y', n2(prize(p), 4)], ['Gain along the circle', n2(V.dot(g, [-p[1], p[0]]), 3)]]; }, worked: s => { const g = V.dot(prizeUp(seat(s.th)), [-seat(s.th)[1], seat(s.th)[0]]); return Math.abs(g) < 0.03 ? 'No gain to either side: the arrows line up, or the ground is flat here.' : `Walk ${g > 0 ? 'anticlockwise' : 'clockwise'} to gain.`; },
      more: 'This is the method of <b>Lagrange multipliers</b>: solve ∇f = λ∇g together with the rule g = 1, where g = x² + y². The number λ says how much longer one arrow is. For this example the exact answer is y = 1/√3 and x² = 2/3, with x²y about 0.385. The thin lines are level lines, orange above 0 and blue below.',
      controls: [{ key: 'th', label: 'Place on the circle', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°', drag: p => { const a = Math.atan2(p[1], p[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; } }], sweep: { key: 'th', path: [80, 360, 0, 80], ms: 9000 },
      try: { say: 'find the place where x²y is largest.', show: { th: 35 }, ok: s => s.th === 35 || s.th === 145, won: 'About 0.385. The mirror image on the other side is just as good.' } },
    { name: 'Fences', extra: true, title: 'When a limit does not matter', r: 3.5, c: [0.4, 0], limit: 4,
      text: 'Now you may be anywhere inside the fence, and want to get as close to the goal as possible. If the goal is outside, you end up at the fence, and the fence holds you back. If it is inside, the fence plays <b>no role at all</b>.',
      draw: s => { const b = nearest(s.goal); return [area('in', span(0, 360, 72).map(t => V.scale(2, seat(t))), 'q', { alpha: 0.7 }), circle('f', p => V.scale(2, p), 'q', { w: 3.5 }), ...[0.6, 1.2, 1.8, 2.4, 3].map((r, i) => circle('r' + i, p => V.add(s.goal, V.scale(r, p)), 'soft', { w: 1.2, alpha: 0.6 })), path('d', [b, s.goal], 'v', { w: 3, dash: [4, 6] }), dots('b', [b], 'v', { size: 8, label: 'best' }), dots('g', [s.goal], 'k', { size: 7, grab: 'goal' })]; }, hint: 'Drag the circled goal.',
      rows: s => [['Goal', vec(s.goal)], ['Best allowed point', vec(nearest(s.goal))], ['Push of the fence', n2(Math.max(0, (V.len(s.goal) - 2) / 2))]], worked: s => (V.len(s.goal) > 2 ? 'The fence is <b>active</b>. At the best point it behaves like the circle in the last step.' : 'The fence is <b>inactive</b>. Take it away and nothing changes.'),
      more: 'The rules for this are the <b>KKT conditions</b>, after Karush, Kuhn and Tucker. The push is the multiplier λ from the last step, worked out for squared distance. For every limit, either the push is 0 or you stand right at the limit.', nums: ['goal'],
      try: { say: 'place the goal so that the fence no longer pushes.', show: { goal: [1, 0.5] }, ok: s => V.len(s.goal) <= 2, won: 'Push 0: this limit costs you nothing.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Train your first model</h2><p>The model is a straight line, y = mx + b. It has two numbers to learn. The map on the right shows the error for every pair (m, b), and training walks downhill on it. Press Train, then move or add points on the left and watch the map change.</p>
      <label>Learning rate: <output id="spo"></output><input id="sp" type="range" min="0.05" max="1.6" step="0.05" value="0.3"></label>
      <div class="pick"><div id="gym"><button data-g="run">Train</button><button data-g="one">One step</button><button data-g="back">Start again</button><button data-g="new">New points</button></div></div><p id="fit" aria-live="polite"></p></div>
      <div class="pixels two"><div>Points and line<canvas id="data" style="cursor:crosshair;image-rendering:auto" role="img" aria-label="Data points and the line. Click to add a point, drag to move one"></canvas></div><div>Error for every m and b<canvas id="map" style="touch-action:auto;image-rendering:auto" role="img" aria-label="Map of the error with the path of the training"></canvas></div></div></div>`,
    mount() {
      const A = easel($('data')), B = easel($('map')), canvas = $('data'), START = [-1.4, 1.2]; let P, way, running = false, grip = -1, timer = 0;
      const fresh = () => { const m = Math.random() * 1.8 - 0.6, b = Math.random() * 0.6 - 0.3; P = Array.from({ length: 9 }, (_, i) => { const x = -0.85 + i * 0.21; return [x, Math.max(-0.95, Math.min(0.95, m * x + b + (Math.random() - 0.5) * 0.35))]; }); };
      const error = ([m, b]) => P.reduce((sum, [x, y]) => sum + (m * x + b - y) ** 2, 0) / P.length, up = ([m, b]) => P.reduce((g, [x, y]) => { const e = 2 * (m * x + b - y) / P.length; return [g[0] + e * x, g[1] + e]; }, [0, 0]);
      function step() { const w = way.at(-1), g = up(w); way.push(V.sub(w, V.scale(+$('sp').value, g))); if (way.length > 400) way.splice(1, 1); return V.len(g); }
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const X = x => w / 2 + x * w / 2, Y = y => h / 2 - y * h / 2, q = A.hue('q'), k = A.hue('k'), v = A.hue('v'), soft = A.hue('soft'), line = A.hue('line'), ink = A.hue('ink'), [m, b] = way.at(-1);
        A.line([[0, h / 2], [w, h / 2]], line, 1); A.line([[w / 2, 0], [w / 2, h]], line, 1); for (const [x, y] of P) A.line([[X(x), Y(y)], [X(x), Y(far(m * x + b))]], v, 1.5, [3, 4]); A.line([[X(-1), Y(far(b - m))], [X(1), Y(far(b + m))]], k, 3.5); for (const p of P) A.dot([X(p[0]), Y(p[1])], 6, q);
        const [mw, mh] = B.begin(), MX = x => mw / 2 + x * mw / 4, MY = y => mh / 2 - y * mh / 4; [0.03, 0.06, 0.12, 0.25, 0.5, 1, 2, 4].forEach(e => { const L = level('e', error, e, { r: 2, n: 44 }).pts; for (let i = 0; i < L.length; i += 2) B.line([[MX(L[i][0]), MY(L[i][1])], [MX(L[i + 1][0]), MY(L[i + 1][1])]], soft, 1); });
        B.line([[0, mh / 2], [mw, mh / 2]], line, 1); B.line([[mw / 2, 0], [mw / 2, mh]], line, 1); B.text('m', mw - 14, mh / 2 - 10, soft); B.text('b', mw / 2 + 8, 12, soft);
        const T = way.map(p => [MX(far(p[0])), MY(far(p[1]))]); if (T.length > 1) B.line(T, k, 2.5); T.slice(0, -1).forEach(p => B.dot(p, 2.5, k)); B.dot(T.at(-1), 7, ink);
        const e = error(way.at(-1)), lost = !(e < 1e4); $('spo').textContent = n2(+$('sp').value); $('gym').querySelector('[data-g=run]').textContent = running ? 'Pause' : 'Train';
        $('fit').innerHTML = lost ? 'The error has exploded: the learning rate is too high for these points. Lower it and start again.' : `After <b>${way.length - 1}</b> steps: y = ${n2(m)}x ${b < 0 ? '−' : '+'} ${n2(Math.abs(b))}. Average squared error: <b>${n2(e, 4)}</b>. ${way.length > 1 && V.len(up(way.at(-1))) < 0.002 ? 'The slope is almost 0, so training is done.' : 'The pink dashes are the misses.'}`; return lost;
      }
      function loop() { clearTimeout(timer); if (!running || !canvas.isConnected) return; const g = step(); if (draw() || g < 0.0005 || way.length >= 400) { running = false; draw(); return; } timer = setTimeout(loop, 90); }
      const restart = () => { way = [START]; }, spot = e => { const [x, y] = A.at(e); return [x * 2 - 1, 1 - y * 2]; };
      canvas.onpointerdown = e => { const p = spot(e); grip = P.findIndex(q => V.len(V.sub(p, q)) < 0.12); if (grip < 0) { if (P.length > 40) return; P.push(p); grip = P.length - 1; } canvas.setPointerCapture(e.pointerId); restart(); draw(); };
      canvas.onpointermove = e => { if (grip >= 0) { P[grip] = spot(e); draw(); } }; canvas.onpointerup = canvas.onpointercancel = () => { grip = -1; };
      $('gym').onclick = e => { const g = e.target.closest('button')?.dataset.g; if (!g) return; if (g === 'run') { if (!running && (!(error(way.at(-1)) < 1e4) || way.length >= 400 || V.len(up(way.at(-1))) < 0.0005)) restart(); running = !running; draw(); loop(); return; } running = false; if (g === 'one') { if (error(way.at(-1)) < 1e4) step(); } else { restart(); if (g === 'new') fresh(); } draw(); };
      $('sp').oninput = draw; fresh(); restart(); draw(); return draw;
    } },
  builder: {
    inputs: { x: { name: 'Position', cls: 'q', about: 'The start from step 5.', get: s => s.st }, g: { name: 'Gradient', cls: 'k', about: 'The gradient at that place.', get: s => gradAt(valleys, s.st) }, r: { name: 'Rate', about: 'The learning rate from step 6.', get: s => s.rt },
      v: { name: 'Speed', cls: 'v', about: 'The speed left over from earlier steps.', get: s => s.mv }, k: { name: '0.9', about: 'How much of the old speed momentum keeps.', get: () => 0.9 },
      n: { name: 'Guess x', cls: 'q', about: 'The first guess from step 7.', get: s => s.nx }, fx: { name: 'f(x)', cls: 'k', about: 'The height of the curve at the guess, x² − 5.', get: s => five(s.nx) }, two: { name: '2', about: 'Just the number 2.', get: () => 2 } },
    vary: ['st', 'rt', 'nx', 'mv'], blocks: ['scale', 'sub', 'add', 'times', 'divide'],
    tasks: [
      { name: 'One step down', say: 'Compute the next position: position − rate × gradient.', goal: s => V.sub(s.st, V.scale(s.rt, gradAt(valleys, s.st))), recipe: { m: ['scale', 'r', 'g'], n1: ['sub', 'x', 'm'], o: ['out', 'n1'] }, remove: ['m'], done: 'This one line, repeated many times, is how gradient descent trains a model.' },
      { name: 'Momentum', say: 'Compute the new speed: 0.9 × old speed + gradient.', goal: s => V.add(V.scale(0.9, s.mv), gradAt(valleys, s.st)), recipe: { m: ['scale', 'k', 'v'], n1: ['add', 'm', 'g'], o: ['out', 'n1'] }, remove: ['m'], done: 'Pushes in the same direction add up. Pushes that keep changing sides cancel.' },
      { name: 'Newton for √5', say: 'Compute the next guess: x − f(x) ÷ slope. The slope of x² − 5 is 2x.', goal: s => s.nx - five(s.nx) / (2 * s.nx), recipe: { d: ['times', 'two', 'n'], q: ['divide', 'fx', 'd'], n1: ['sub', 'n', 'q'], o: ['out', 'n1'] }, remove: ['q'], done: 'Only basic arithmetic, and a few rounds give √5 to many digits.' },
    ] },
  code: s => `import numpy as np

# gradient descent on x**2 / 2, whose slope is x
x = -3.0
for i in range(${s.k}):
    x = x - ${s.rate} * x
print("descent", x)

# three optimisers in a narrow valley
grad = lambda p: np.array([0.3 * p[0], 3 * p[1]])
loss = lambda p: (0.3 * p[0]**2 + 3 * p[1]**2) / 2
rate, steps = ${s.rt}, ${s.laps}
plain = heavy = adam = np.array([-4.0, 1.6])
speed = m = v = np.zeros(2)
for t in range(1, steps + 1):
    plain = plain - rate * grad(plain)
    speed = 0.9 * speed + grad(heavy)
    heavy = heavy - rate * speed
    g = grad(adam)
    m = 0.9 * m + 0.1 * g
    v = 0.999 * v + 0.001 * g**2
    adam = adam - rate * (m / (1 - 0.9**t)) / (np.sqrt(v / (1 - 0.999**t)) + 1e-8)
print("plain", loss(plain), " momentum", loss(heavy), " Adam", loss(adam))

# Newton's method for the square root of 5
x = ${s.nx.toFixed(1)}
for i in range(${s.nk}):
    if x == 0:
        print("flat tangent, no next guess")
        break
    x = x - (x**2 - 5) / (2 * x)
print("Newton", x, " true", np.sqrt(5))

# best point on a circle: try them all
a = np.linspace(0, 2 * np.pi, 100_001)
f = np.cos(a)**2 * np.sin(a)
print("largest x^2 y", f.max(), " exact", 2 / (3 * np.sqrt(3)))`,
  about: '<p>Zeros, the second derivative test on x³ − 3x, convexity, Newton’s method for √5, x²y on a circle and the list of optimisers follow the original. The two valleys, the race between three optimisers, the fence picture, the training experiment and the block builder are additions. The race shows one small example, so it does not say which optimiser is best in general.</p>',
});
}
