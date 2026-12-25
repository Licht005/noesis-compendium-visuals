{
const sq = x => x * x, wave = x => x ** 3 - 3 * x, waveSlope = x => 3 * x * x - 3;
// Step 2: the shapes a formula can make.
const SHAPES = { square: ['x²', sq, 'A <b>parabola</b>: it falls, turns once, and rises.'], sin: ['sin x', Math.sin, 'A <b>wave</b>: it repeats for ever and stays between two heights.'], exp: ['eˣ', Math.exp, 'An <b>exponential</b>: the higher it is, the faster it climbs.'] };
const shaped = s => x => s.amp * SHAPES[s.shape][1](s.freq * x);
// Step 6: three curves that behave differently at x = 0.
const EDGES = {
  corner: ['Corner', x => Math.abs(x), 'From the left the slope is −1, from the right it is 1. There is no single slope, so the derivative does not exist at 0.'],
  jump: ['Jump', x => (x < 0 ? 0.4 * x - 0.6 : 0.4 * x + 0.6), 'The curve jumps, so the line across the gap gets steeper without end as h shrinks. There is no derivative at 0.'],
  smooth: ['Smooth', x => x * x / 2 + x / 2, 'Both sides close in on the same slope, 0.5. That is the derivative at 0.'],
};
const sides = s => { const f = EDGES[s.edge][1]; return { l: (f(0) - f(-s.gap)) / s.gap, r: (f(s.gap) - f(0)) / s.gap }; };
const power = s => x => s.lead * x ** s.pow, powerSlope = s => x => (s.pow ? s.lead * s.pow * x ** (s.pow - 1) : 0);
const term = (c, n) => (!c ? '0' : n === 0 ? n2(c) : `${c === 1 ? '' : c === -1 ? '−' : n2(c)}x${n === 1 ? '' : up(n)}`);
// Step 8: a rectangle whose sides both grow with time.
const wide = t => 1 + t, tall = t => 1 + t * t / 4, wideSlope = () => 1, tallSlope = t => t / 2;
const box = (id, x, y, w, h, col, more) => area(id, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col, more);
// Step 9: three number lines, one for every link of the chain.
const NUDGE = 0.2, links = x => ({ in: 2 * x, out: Math.cos(x * x), all: 2 * x * Math.cos(x * x) });
const ruler = (id, y, from, to, shift, label) => [path(id, [[from + shift, y], [to + shift, y]], 'soft', { w: 2 }), segs(id + 't', span(from, to, to - from).flatMap(x => [[x + shift, y - 0.1], [x + shift, y + 0.1]]), 'soft'), ...span(from, to, to - from).map((x, i) => path(id + i, [[x + shift, y], [x + shift, y - 0.12]], 'soft', { w: 1, label: n2(x) })), path(id + 'n', [[-0.55, y - 0.01], [-0.55, y]], 'ink', { alpha: 0.02, label })];
// Step 11: fractions that become 0 ÷ 0 at x = 0.
const PAIRS = {
  sin: { name: 'sin x ÷ x', f: Math.sin, g: x => x, lim: 1, say: 'Slopes at 0: cos 0 = 1 on top and 1 below. The limit is 1 ÷ 1 = 1.' },
  cos: { name: '(1 − cos x) ÷ x²', f: x => 1 - Math.cos(x), g: x => x * x, lim: 0.5, say: 'Both slopes at 0 are 0 as well, so use the rule again: sin x ÷ 2x, then cos x ÷ 2. The limit is ½.' },
  exp: { name: '(e²ˣ − 1) ÷ x', f: x => Math.exp(2 * x) - 1, g: x => x, lim: 2, say: 'Slopes at 0: 2e⁰ = 2 on top and 1 below. The limit is 2.' },
};
const ratio = p => x => (Math.abs(x) < 1e-7 ? p.lim : p.f(x) / p.g(x));

Kit.add({
  id: 'differential-calculus', tab: 'Derivatives', title: 'Differential calculus',
  intro: 'How fast is something changing right now? Zoom in on a curve until it looks straight, and read the slope.',
  state: { m: 1, b: 1, shape: 'square', amp: 1, freq: 1, lx: 0.3, sa: 1, sh: 2, px: -2, edge: 'corner', gap: 1.5, pow: 3, lead: 1, t: 1, dt: 0.5, cx: 0.5, base: 2, pair: 'sin', near: 2 },
  steps: [
    { name: 'Slope', title: 'Slope: how much up for one step right', r: 4.4, c: [0.5, 1],
      text: 'A straight line is y = mx + b. The number b says where it crosses the y axis. The number m is the <b>slope</b>: go 1 to the right, and y changes by m.',
      draw: s => { const f = x => s.m * x + s.b; return [curve('l', f, 'q', { w: 4, n: 2 }), arrow('run', [0, s.b], [1, s.b], 'soft', '1 right', { w: 4 }), arrow('rise', [1, s.b], [1, f(1)], 'k', `${n2(s.m)} up`, { w: 5 }), dots('goal', [[0, -1], [2, 3]], 'v', { size: 8 }), dots('b', [[0, s.b]], 'q', { size: 6 })]; },
      rows: s => [['Slope m', n2(s.m)], ['At x = 0', `y = ${n2(s.b)}`], ['At x = 2', `y = ${br(s.m)} × 2 + ${br(s.b)} = ${n2(2 * s.m + s.b)}`]],
      worked: s => (s.m > 0 ? 'A positive slope climbs.' : s.m < 0 ? 'A negative slope falls.' : 'Slope 0 is flat: y never changes.'),
      controls: [{ key: 'm', label: 'Slope m', min: -3, max: 3, step: 0.5 }, { key: 'b', label: 'Start b', min: -3, max: 3, step: 0.5 }], sweep: { key: 'm', path: [1, 3, -2, 1], ms: 5000 },
      try: { say: 'run the line through both pink dots.', show: { m: 2, b: -1 }, ok: s => V.near([s.m, s.b], [2, -1]), won: 'From (0, −1) to (2, 3) is 4 up for 2 right, so m = 4 ÷ 2 = 2.' } },
    { name: 'Shapes', title: 'Every formula has a shape', r: 4.6, c: [0, 0.8],
      text: s => `A <b>function</b> is a rule: put a number x in, get one number out. Plot every pair and you see its shape. ${SHAPES[s.shape][2]}`,
      draw: s => [curve('plain', SHAPES[s.shape][1], 'soft', { w: 2, dash: [5, 6] }), curve('l', shaped(s), 'q', { w: 4 })],
      rows: s => [-1, 0, 1, 2].map(x => [`x = ${n2(x)}`, `y = ${n2(shaped(s)(x))}`]), worked: 'The dashed line is the plain shape, for comparison. Here e is a fixed number, about 2.718.',
      controls: [{ type: 'choice', key: 'shape', label: 'Shape', options: Object.entries(SHAPES).map(([k, v]) => [k, v[0]]) }, { key: 'amp', label: 'Multiply the result by', min: -2, max: 2, step: 0.5 }, { key: 'freq', label: 'Multiply x by', min: 0.5, max: 3, step: 0.5 }], sweep: { key: 'freq', path: [1, 3, 0.5, 1], ms: 5000 },
      try: { say: 'draw a wave that is twice as tall and upside down.', show: { shape: 'sin', amp: -2 }, ok: s => s.shape === 'sin' && s.amp === -2, won: 'That is y = −2 sin x.' } },
    { name: 'Limits', title: 'Getting close without arriving', r: 3, c: [0.8, 1.6],
      text: 'Put x = 1 into (x² − 1) ÷ (x − 1) and you get 0 ÷ 0, which means nothing. So the curve has a hole there. Still, move x towards 1 and the result heads for 2. That value is the <b>limit</b>.',
      draw: s => { const x = s.lx, y = x + 1, there = Math.abs(x - 1) < 1e-9; return [curve('l', x => x + 1, 'q', { w: 4, n: 2 }), path('up', [[x, 0], [x, y]], 'k', { w: 2, dash: [4, 5] }), path('side', [[x, y], [0, y]], 'k', { w: 2, dash: [4, 5] }), dots('hole', [[1, 2]], 'q', { size: 9 }), dots('hole2', [[1, 2]], 'card', { size: 6 }), ...(there ? [] : [dots('p', [[x, y]], 'k', { size: 7, grab: 'lx', label: `f(x) = ${n2(y, 3)}` })])]; },
      hint: 'Drag the circled point, or use the slider.',
      rows: s => [['x', n2(s.lx, 3)], ['f(x)', Math.abs(s.lx - 1) < 1e-9 ? '0 ÷ 0, no value' : n2(s.lx + 1, 3)], ['Distance to 2', Math.abs(s.lx - 1) < 1e-9 ? 'none to measure' : n2(Math.abs(s.lx - 1), 3)]],
      worked: s => (Math.abs(s.lx - 1) < 1e-9 ? 'You are standing in the hole. The limit is about the neighbours, not about this spot.' : 'Written: lim f(x) = 2 as x → 1.'),
      more: 'Why 2? The top is (x − 1)(x + 1). Cancel x − 1 above and below and x + 1 is left, for every x except 1. A limit only asks where the values are heading. The function does not have to reach it.',
      controls: [{ key: 'lx', label: 'x', min: 0, max: 2, step: 0.01 }], sweep: { key: 'lx', path: [0, 0.99], ms: 4500 },
      try: { say: 'come from the right instead: put x above 1, but no more than 0.1 away.', show: { lx: 1.03 }, ok: s => s.lx > 1 + 1e-9 && s.lx <= 1.1 + 1e-9, won: 'From both sides the values head for 2, so the limit is 2.' } },
    { name: 'Derivative', title: 'The slope at a single point', r: 4.2, c: [0.9, 2.6],
      text: 'A curve has no single slope. So take two points on it, a distance <b>h</b> apart, and join them (orange). Now shrink h. The line settles into the one that just touches the curve, and its slope is the <b>derivative</b>, written f′(a).',
      draw: s => { const { sa: a, sh: h } = s, f = sq, m = (f(a + h) - f(a)) / h; return [curve('l', f, 'q', { w: 4 }), touch('tan', [a, f(a)], 2 * a, 9, 'soft', { w: 2, dash: [5, 6] }), touch('sec', [a, f(a)], m, 12, 'k', { w: 3 }), arrow('run', [a, f(a)], [a + h, f(a)], 'soft', h > 0.4 ? 'h' : '', { w: 3, at: 'mid' }), arrow('rise', [a + h, f(a)], [a + h, f(a + h)], 'v', '', { w: 3 }), dots('two', [[a + h, f(a + h)]], 'k', { size: 6 }), dots('one', [[a, f(a)]], 'q', { size: 7, grab: 'sa' })]; },
      hint: 'Drag the circled point along the curve.',
      rows: s => { const { sa: a, sh: h } = s; return [['Up', `f(a + h) − f(a) = ${n2(sq(a + h) - sq(a), 3)}`], ['Right', `h = ${n2(h, 3)}`], ['Slope now', n2((sq(a + h) - sq(a)) / h, 3)], ['Derivative', `2a = ${n2(2 * a, 3)}`]]; },
      worked: 'This curve is f(x) = x². The slope between the points is exactly 2a + h, so only 2a is left when h vanishes.',
      more: 'At a = 3 that is ((3 + h)² − 9) ÷ h = 6 + h, which goes to 6. In general: f′(a) is the limit of (f(a + h) − f(a)) ÷ h as h goes to 0. A speedometer shows a derivative: how fast distance changes at this moment.',
      controls: [{ key: 'sh', label: 'Distance h', min: 0.01, max: 2, step: 0.01, show: x => n2(x, 2) }, { key: 'sa', label: 'Point a', min: -2, max: 2, step: 0.1 }], sweep: { key: 'sh', path: [2, 0.01], ms: 5000 },
      try: { say: 'make h smaller than 0.2, then find the point where the derivative is −1.', show: { sh: 0.01, sa: -0.5 }, ok: s => s.sh < 0.2 && V.near(s.sa, -0.5), won: '2a = −1, so a = −0.5. The curve is falling there.' } },
    { name: 'Slope curve', title: 'All the slopes make a new curve', r: 4.3, c: [0, 0.4],
      text: 'Walk along the blue curve and write down the slope at every point. Those numbers draw a second curve: the <b>derivative</b> f′(x), in orange. Where blue climbs, orange is above zero. Where blue falls, it is below.',
      draw: s => { const x = s.px; return [curve('l', wave, 'q', { w: 4 }), curve('d', waveSlope, 'k', { from: -2.4, to: x, w: 4 }), curve('rest', waveSlope, 'k', { from: -2.4, to: 2.4, w: 1.5, alpha: 0.35, dash: [4, 6] }), touch('tan', [x, wave(x)], waveSlope(x), 1.3, 'ink', { w: 3 }), path('drop', [[x, wave(x)], [x, waveSlope(x)]], 'soft', { dash: [3, 5] }), dots('dp', [[x, waveSlope(x)]], 'k', { size: 6 }), dots('p', [[x, wave(x)]], 'q', { size: 7, grab: 'px' })]; },
      hint: 'Drag the circled point along the curve.',
      rows: s => [['f(x) = x³ − 3x', n2(wave(s.px))], ['f′(x) = 3x² − 3', n2(waveSlope(s.px))]], worked: s => (Math.abs(waveSlope(s.px)) < 1e-6 ? 'Slope 0: the curve is flat here, at the top of a hill or the bottom of a valley.' : waveSlope(s.px) > 0 ? 'Climbing, so the slope is positive.' : 'Falling, so the slope is negative.'),
      controls: [{ key: 'px', label: 'x', min: -2.2, max: 2.2, step: 0.1 }], sweep: { key: 'px', path: [-2.2, 2.2], ms: 7000 },
      try: { say: 'stop exactly on a flat spot.', show: { px: 1 }, ok: s => Math.abs(waveSlope(s.px)) < 1e-6, won: 'Hills and valleys sit where f′(x) = 0. Training a model is a search for such a valley.' } },
    { name: 'Where it fails', extra: true, title: 'Not every point has a slope', r: 2.6, c: [0, 0.4],
      text: 'A curve is <b>differentiable</b> at a point if the slopes from the left and from the right agree. That needs a curve you can draw without lifting the pen, and without a sharp corner.',
      draw: s => { const f = EDGES[s.edge][1], { l, r } = sides(s), h = s.gap, half = s.edge === 'jump' ? [curve('l', f, 'q', { from: -6, to: -1e-9, w: 4 }), curve('l2', f, 'q', { from: 0, to: 6, w: 4 })] : [curve('l', f, 'q', { from: -6, to: 6, w: 4 })]; return [...half, touch('L', [0, f(0)], l, 1.6, 'k', { w: 3, dash: [7, 6] }), touch('R', [0, f(0)], r, 1.6, 'v', { w: 3, dash: [7, 6] }), dots('lp', [[-h, f(-h)]], 'k', { size: 6 }), dots('rp', [[h, f(h)]], 'v', { size: 6 }), dots('o', [[0, f(0)]], 'ink', { size: 6 })]; },
      rows: s => { const { l, r } = sides(s); return [['Slope from the left', n2(l)], ['Slope from the right', n2(r)]]; }, worked: s => EDGES[s.edge][2],
      more: 'Neural networks use such a corner on purpose. ReLU is 0 for negative numbers and x for the rest, so it has a corner at 0. Software simply picks one value there, usually 0, and training works fine.',
      controls: [{ type: 'choice', key: 'edge', label: 'Curve', options: Object.entries(EDGES).map(([k, v]) => [k, v[0]]) }, { key: 'gap', label: 'Distance h', min: 0.05, max: 1.5, step: 0.05 }], sweep: { key: 'gap', path: [1.5, 0.05], ms: 4000 },
      try: { say: 'find the curve that does have a slope at 0, and shrink h to see the two sides agree.', show: { edge: 'smooth', gap: 0.05 }, ok: s => s.edge === 'smooth' && s.gap <= 0.3, won: 'Two sides, one slope.' } },
    { name: 'Power rule', title: 'A shortcut for powers', r: 4.2, c: [0, 1],
      text: 'Nobody shrinks h every time. For powers there is a rule: <b>bring the exponent down in front, then lower it by one</b>. So x³ becomes 3x². A number in front just comes along.',
      draw: s => [curve('l', power(s), 'q', { w: 4, label: '' }), curve('d', powerSlope(s), 'k', { w: 3, dash: [8, 6] })],
      rows: s => [['f(x)', term(s.lead, s.pow)], ['f′(x)', term(s.lead * s.pow, s.pow - 1)], ['Slope at x = 1', n2(powerSlope(s)(1))]],
      worked: s => (s.pow === 0 ? 'A plain number never changes, so its derivative is 0.' : s.pow === 1 ? 'A straight line has the same slope everywhere.' : `${s.pow} comes down in front, and ${s.pow} becomes ${s.pow - 1}.`),
      more: 'It works for other exponents too: 1 ÷ x is x⁻¹, so its derivative is −x⁻². The square root is x to the power ½, so its derivative is 1 ÷ (2√x). For a sum, take the derivative of each part and add: x³ − 3x gives 3x² − 3.',
      controls: [{ key: 'pow', label: 'Exponent', min: 0, max: 4, step: 1 }, { key: 'lead', label: 'Number in front', min: -3, max: 3, step: 1 }], sweep: { key: 'pow', path: [0, 4], ms: 5000, whole: true },
      try: { say: 'find a function whose derivative is 6x.', show: { pow: 2, lead: 3 }, ok: s => s.pow === 2 && s.lead === 3, won: '3x² gives 2 × 3x = 6x.' } },
    { name: 'Product rule', extra: true, title: 'Two things growing at once', r: 2.5, c: [1.75, 1.35],
      text: 'A rectangle is f wide and g tall, so its area is f × g. Let a little time <b>dt</b> pass. Width adds the orange strip, height adds the blue one. The pink corner is so small that it vanishes as dt shrinks. So the area grows at the rate f′g + fg′.',
      draw: s => { const w = wide(s.t), h = tall(s.t), dw = wide(s.t + s.dt) - w, dh = tall(s.t + s.dt) - h; return [box('r', 0, 0, w, h, 'soft', { alpha: 0.9 }), box('w', w, 0, dw, h, 'k', { alpha: 1.6 }), box('h', 0, h, w, dh, 'q', { alpha: 1.6 }), box('c', w, h, dw, dh, 'v', { alpha: 2.2 }), path('fl', [[0, 0], [w, 0]], 'ink', { w: 2, at: 'mid', label: `f = ${n2(w)}` }), path('gl', [[0, 0], [0, h]], 'ink', { w: 2, at: 'mid', label: `g = ${n2(h)}` })]; },
      rows: s => { const w = wide(s.t), h = tall(s.t), dw = wide(s.t + s.dt) - w, dh = tall(s.t + s.dt) - h; return [['Growth ÷ dt', n2(((w + dw) * (h + dh) - w * h) / s.dt, 3)], ['f′g + fg′', `${n2(wideSlope())} × ${n2(h)} + ${n2(w)} × ${n2(tallSlope(s.t))} = ${n2(h + w * tallSlope(s.t), 3)}`], ['Pink corner', n2(dw * dh, 4)]]; },
      worked: 'Here f = 1 + t and g = 1 + t²/4, so f′ = 1 and g′ = t/2.',
      more: 'For a fraction there is the <b>quotient rule</b>: (f ÷ g)′ = (f′g − fg′) ÷ g². An example of the product rule: the derivative of x² sin x is 2x sin x + x² cos x.',
      controls: [{ key: 'dt', label: 'Time step dt', min: 0.05, max: 1, step: 0.05 }, { key: 't', label: 'Time t', min: 0, max: 2, step: 0.5 }], sweep: { key: 'dt', path: [1, 0.05], ms: 4500 },
      try: { say: 'find the time t at which f′g + fg′ is exactly 5.', show: { t: 2 }, ok: s => s.t === 2, won: '1 × 2 + 3 × 1 = 5.' } },
    { name: 'Chain rule', title: 'Chains: multiply the slopes', bare: true, r: 2.75, c: [1.75, -0.1],
      text: 'To get y = sin(x²), first square x, then take the sine. Push x a little (blue) and the push travels down. Each link stretches it by its own slope. The <b>chain rule</b>: multiply the slopes of all links.',
      draw: s => { const x = s.cx, a = [x, x + NUDGE], u = a.map(sq), y = u.map(u => Math.sin(u) + 2); return [...ruler('x', 2, 0, 2, 0, 'x'), ...ruler('u', 0, 0, 4, 0, 'x²'), ...ruler('y', -2, -1, 1, 2, 'sin'), path('p0', [[a[0], 2], [u[0], 0]], 'soft', { dash: [3, 5] }), path('p1', [[a[1], 2], [u[1], 0]], 'soft', { dash: [3, 5] }), path('q0', [[u[0], 0], [y[0], -2]], 'soft', { dash: [3, 5] }), path('q1', [[u[1], 0], [y[1], -2]], 'soft', { dash: [3, 5] }), arrow('dx', [a[0], 2], [a[1], 2], 'q', '', { w: 7 }), arrow('du', [u[0], 0], [u[1], 0], 'k', '', { w: 7 }), arrow('dy', [y[0], -2], [y[1], -2], 'v', '', { w: 7 })]; },
      rows: s => { const l = links(s.cx); return [['Slope of x²', `2x = ${n2(l.in)}`], ['Slope of sin', `cos(x²) = ${n2(l.out)}`], ['Multiplied', `${br(l.in)} × ${br(l.out)} = ${n2(l.all)}`], ['Measured', `${n2((Math.sin(sq(s.cx + 1e-4)) - Math.sin(sq(s.cx))) / 1e-4)} with a tiny push`]]; },
      worked: 'The arrows show a push of 0.2, big enough to see. The slopes are exact only for tiny pushes.',
      more: 'Another example: (3x + 1)⁵ has the derivative 5(3x + 1)⁴ × 3. A neural network is a very long chain. <b>Backpropagation</b> multiplies the slopes of its links, from the end back to the start. Lesson 3 shows it.',
      controls: [{ key: 'cx', label: 'x', min: 0, max: 1.8, step: 0.05 }], sweep: { key: 'cx', path: [0, 1.8], ms: 6500 },
      try: { say: 'find an x above 0.5 where the push almost dies out before it reaches the last line.', show: { cx: 1.25 }, ok: s => s.cx > 0.5 && Math.abs(links(s.cx).all) < 0.1, won: 'One link with slope near 0 is enough to stop the whole chain. In deep networks this is called a vanishing gradient.' } },
    { name: 'The number e', title: 'The curve that is its own slope', r: 3.6, c: [0.2, 2],
      text: 'Take a number and raise it to the power x. The slope curve (orange, dashed) has the same shape, only taller or flatter. For one special number the two fit exactly. That number is <b>e</b>, and eˣ is its own derivative.',
      draw: s => [curve('l', x => s.base ** x, 'q', { w: 5 }), curve('d', x => s.base ** x * Math.log(s.base), 'k', { w: 3, dash: [8, 7] }), dots('p', [[0, 1]], 'q', { size: 6 }), dots('p2', [[0, Math.log(s.base)]], 'k', { size: 6 })],
      rows: s => [['Height at x = 0', '1'], ['Slope at x = 0', n2(Math.log(s.base), 3)]], worked: s => `The derivative of ${n2(s.base)}ˣ is ${n2(Math.log(s.base), 3)} × ${n2(s.base)}ˣ. The factor in front is ln ${n2(s.base)}, the natural logarithm.`,
      more: 'Derivatives worth knowing: eˣ stays eˣ. ln x gives 1 ÷ x. sin x gives cos x. cos x gives −sin x. tan x gives 1 ÷ cos² x. The number in front in aˣ is ln a, and it is 1 only for e.',
      controls: [{ key: 'base', label: 'The number', min: 1.5, max: 4, step: 0.01 }], sweep: { key: 'base', path: [2, 4, 2], ms: 5000 },
      try: { say: 'move the number until the two curves lie on top of each other.', show: { base: 2.72 }, ok: s => Math.abs(s.base - Math.E) < 0.025, won: 'You found e, which starts 2.71828.' } },
    { name: '0 ÷ 0', extra: true, title: 'When a fraction turns into 0 ÷ 0', r: 2.7, c: [0.7, 1],
      text: 'Close to a point, a smooth curve looks like its tangent line. So if top (blue) and bottom (orange) both reach 0, what matters is how fast. <b>L’Hôpital’s rule</b>: take the slope of the top and the slope of the bottom, and divide those.',
      draw: s => { const p = PAIRS[s.pair], x = s.near; return [curve('f', p.f, 'q', { w: 3 }), curve('g', p.g, 'k', { w: 3 }), curve('r', ratio(p), 'v', { w: 4, dash: [9, 6] }), path('x', [[x, 0], [x, ratio(p)(x)]], 'soft', { dash: [3, 5] }), dots('hole', [[0, p.lim]], 'v', { size: 8 }), dots('hole2', [[0, p.lim]], 'card', { size: 5 }), dots('p', [[x, ratio(p)(x)]], 'v', { size: 7, label: `top ÷ bottom = ${n2(ratio(p)(x), 3)}` })]; },
      rows: s => { const p = PAIRS[s.pair], x = s.near; return [['Top', n2(p.f(x), 4)], ['Bottom', n2(p.g(x), 4)], ['Top ÷ bottom', n2(ratio(p)(x), 4)]]; }, worked: s => PAIRS[s.pair].say,
      more: 'The rule is only for fractions that give 0 ÷ 0 or ∞ ÷ ∞. Used anywhere else it gives wrong answers.',
      controls: [{ type: 'choice', key: 'pair', label: 'Fraction', options: Object.entries(PAIRS).map(([k, p]) => [k, p.name]) }, { key: 'near', label: 'x', min: 0.05, max: 2, step: 0.05 }], sweep: { key: 'near', path: [2, 0.05], ms: 4500 },
      try: { say: 'find the fraction whose limit is 2, and move x below 0.3 to see it.', show: { pair: 'exp', near: 0.05 }, ok: s => s.pair === 'exp' && s.near < 0.3, won: 'The top grows twice as fast as the bottom near 0.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Draw a trip, read the speed</h2><p>The top half shows how far you are from home. Draw your own line on it, from left to right. The bottom half shows the slope of your line at each moment, which is your speed.</p>
      <div class="pick"><span>Or start from one of these</span><div id="trips"><button data-t="steady">Steady</button><button data-t="stops">Stop and go</button><button data-t="back">There and back</button><button data-t="late">Getting faster</button></div></div><p id="trip" aria-live="polite"></p></div>
      <canvas id="road" style="aspect-ratio:1/.95" role="img" aria-label="Distance from home over ten minutes on top, and the speed below it"></canvas></div>`,
    mount() {
      const N = 121, E = easel($('road')), smooth = x => x * x * (3 - 2 * x), clamp = x => Math.max(0, Math.min(1, x));
      const TRIPS = { steady: x => 0.8 * x + 0.05, stops: x => 0.05 + 0.28 * (smooth(clamp(x / 0.22)) + smooth(clamp((x - 0.38) / 0.22)) + smooth(clamp((x - 0.76) / 0.22))), back: x => 0.05 + 0.8 * Math.sin(Math.PI * x) ** 2, late: x => 0.05 + 0.85 * x * x };
      let d = span(0, 1, N - 1).map(TRIPS.stops), last = null, chosen = 'stops';
      // Hands shake, so every speed is measured over a few neighbouring points. One full height is 10 km and one width is 10 minutes.
      const speed = i => { const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3); return (d[b] - d[a]) / ((b - a) / (N - 1)) * 60; };
      function draw() {
        const [w, h] = E.begin(); if (!w) return; const top = h * 0.5, left = 8, right = w - 8, X = i => left + (right - left) * i / (N - 1), Y = y => top - 14 - y * (top - 44), mid = h * 0.76, all = d.map((_, i) => speed(i)), size = Math.max(120, ...all.map(Math.abs)), Z = v => mid - v / size * h * 0.16, soft = E.hue('soft'), line = E.hue('line'), q = E.hue('q'), k = E.hue('k');
        E.c.fillStyle = E.hue('bg'); E.c.fillRect(0, 0, w, h); for (let m = 0; m <= 10; m += 2) E.line([[X(m * 12), 30], [X(m * 12), h - 34]], line, 1);
        E.line([[left, Y(0)], [right, Y(0)]], soft, 1.5); E.line([[left, mid], [right, mid]], soft, 1.5);
        E.c.beginPath(); E.c.moveTo(X(0), mid); all.forEach((v, i) => E.c.lineTo(X(i), Z(v))); E.c.lineTo(X(N - 1), mid); E.c.globalAlpha = 0.22; E.c.fillStyle = k; E.c.fill(); E.c.globalAlpha = 1;
        E.line(all.map((v, i) => [X(i), Z(v)]), k, 3); E.line(d.map((y, i) => [X(i), Y(y)]), q, 4);
        E.text('Distance from home', left + 4, 16, q); E.text('Speed (above the line: away from home)', left + 4, top + 16, k); E.text('0 min', left + 4, h - 16, soft); E.text('10 min', right - 4, h - 16, soft, 'right');
        const best = all.reduce((a, v, i) => (Math.abs(v) > Math.abs(all[a]) ? i : a), 0), still = all.filter(v => Math.abs(v) < 6).length / N * 10;
        $('trip').innerHTML = `Fastest: <b>${n2(Math.abs(all[best]), 0)} km/h</b>, after ${n2(best / 12, 1)} minutes${all[best] < 0 ? ', on the way back' : ''}. Standing still for about ${n2(still, 1)} of 10 minutes. ${all.some(v => v < -6) ? 'Where the top line falls, the speed is negative: you are heading home.' : 'The steeper the top line, the higher the speed.'}`;
        $('trips').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === chosen));
      }
      const mark = e => { const [x, y] = E.at(e), i = Math.round(x * (N - 1)), h = $('road').clientHeight, v = clamp((h * 0.5 - 14 - y * h) / (h * 0.5 - 44)), from = last || [i, v]; for (let k = Math.min(from[0], i); k <= Math.max(from[0], i); k++) d[k] = from[0] === i ? v : from[1] + (v - from[1]) * (k - from[0]) / (i - from[0]); last = [i, v]; chosen = ''; draw(); };
      $('road').onpointerdown = e => { last = null; $('road').setPointerCapture(e.pointerId); mark(e); }; $('road').onpointermove = e => { if (last) mark(e); }; $('road').onpointerup = $('road').onpointercancel = () => { last = null; }; $('road').style.cursor = 'crosshair';
      $('trips').onclick = e => { const b = e.target.closest('button'); if (b) { chosen = b.dataset.t; d = span(0, 1, N - 1).map(TRIPS[chosen]); draw(); } }; draw(); return draw;
    } },
  builder: {
    inputs: { p: { name: 'f(a)', cls: 'q', about: 'The height of the curve x² at a, from step 4.', get: s => sq(s.sa) }, n: { name: 'f(a + h)', cls: 'k', about: 'The height a distance h further on.', get: s => sq(s.sa + s.sh) }, h: { name: 'h', about: 'The distance between the two points in step 4.', get: s => s.sh },
      f: { name: 'f', cls: 'q', about: 'The width of the rectangle in step 8.', get: s => wide(s.t) }, g: { name: 'g', cls: 'k', about: 'The height of the rectangle in step 8.', get: s => tall(s.t) }, df: { name: 'f′', cls: 'q', about: 'How fast the width grows.', get: () => wideSlope() }, dg: { name: 'g′', cls: 'k', about: 'How fast the height grows.', get: s => tallSlope(s.t) },
      x: { name: 'x', cls: 'v', about: 'The x from step 9.', get: s => s.cx }, two: { name: '2', about: 'Just the number 2.', get: () => 2 } },
    vary: ['sa', 'sh', 't', 'cx'], blocks: ['sub', 'add', 'times', 'divide', 'square', 'sin', 'cos'],
    tasks: [
      { name: 'Slope between points', say: 'Compute the slope between two points: the change in height divided by h.', goal: s => (sq(s.sa + s.sh) - sq(s.sa)) / s.sh, recipe: { d: ['sub', 'n', 'p'], r: ['divide', 'd', 'h'], o: ['out', 'r'] }, remove: ['d'], done: 'Shrink h in step 4 and watch this number close in on the derivative.' },
      { name: 'Product rule', say: 'Compute f′g + fg′, the rate at which f × g grows.', goal: s => wideSlope() * tall(s.t) + wide(s.t) * tallSlope(s.t), recipe: { a: ['times', 'df', 'g'], b: ['times', 'f', 'dg'], r: ['add', 'a', 'b'], o: ['out', 'r'] }, remove: ['b'], done: 'Each part grows while the other stands still. Add the two effects.' },
      { name: 'Chain rule', say: 'Compute the derivative of sin(x²), which is cos(x²) × 2x.', goal: s => links(s.cx).all, recipe: { s: ['square', 'x'], c: ['cos', 's'], d: ['times', 'two', 'x'], r: ['times', 'c', 'd'], o: ['out', 'r'] }, remove: ['c', 'r'], done: 'Outer slope times inner slope. Backpropagation does this for every link of a network.' },
    ] },
  code: s => `import numpy as np

# slope between two points on x**2, with h getting smaller
f = lambda x: x ** 2
a = ${s.sa}
for h in [${n2(s.sh).replace('−', '-')}, 0.1, 0.001, 0.00001]:
    print("h =", h, " slope =", (f(a + h) - f(a)) / h)
print("derivative 2a =", 2 * a)

# a derivative from numbers alone: one small step to each side
def slope(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)

x = ${s.px}
print("x^3 - 3x     ", slope(lambda x: x**3 - 3*x, x), 3 * x**2 - 3)
x = ${s.cx}
print("chain rule   ", slope(lambda x: np.sin(x**2), x), np.cos(x**2) * 2 * x)
t = ${s.t}
print("product rule ", slope(lambda t: (1 + t) * (1 + t**2 / 4), t), (1 + t**2 / 4) + (1 + t) * t / 2)
print("${n2(s.base)}^x at 0    ", slope(lambda x: ${s.base} ** x, 0), np.log(${s.base}))

# limits that look like 0 / 0
for x in [0.1, 0.001]:
    print((x**2 + 2*x) / x, np.sin(x) / x, (1 - np.cos(x)) / x**2)`,
  about: '<p>The line, the limit with a hole, x² and x³ − 3x, sin(x²), the table of derivatives and L’Hôpital’s rule follow the original. The growing rectangle, the chain drawn on number lines, the base slider that finds e, the trip experiment and the block builder are additions.</p>',
});
}
