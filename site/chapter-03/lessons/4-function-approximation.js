{
const cubic = s => x => s.c0 + s.c1 * x + s.c2 * x * x + s.c3 * x ** 3;
const signed = (parts, d = 3) => parts.filter(([c]) => Math.abs(c) > 1e-9).map(([c, t], i) => `${c < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(c) === 1 && t ? '' : n2(Math.abs(c), d)}${t}`).join('') || '0';
const fact = n => (n < 2 ? 1 : n * fact(n - 1)), gapAt = d => Math.abs(Math.sin(d) - d);
// Step 3: each function with its derivatives at 0, over and over in the same order. `cap` is the largest any derivative gets between 0 and 1.
const FUNS = { sin: { name: 'sin x', f: Math.sin, at0: [0, 1, 0, -1], cap: 1 }, cos: { name: 'cos x', f: Math.cos, at0: [1, 0, -1, 0], cap: 1 }, exp: { name: 'eˣ', f: Math.exp, at0: [1, 1, 1, 1], cap: Math.E } };
const taylor = (F, N) => x => { let sum = 0, p = 1; for (let n = 0; n <= N; n++) { sum += F.at0[n % 4] * p; p *= x / (n + 1); } return sum; };
const written = (F, N) => { const all = Array.from({ length: N + 1 }, (_, n) => [F.at0[n % 4], n]).filter(([c]) => c); return all.length ? all.map(([c, n], i) => `${c < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${n === 0 ? '1' : `x${n > 1 ? up(n) : ''}${n > 1 ? `/${fact(n)}` : ''}`}`).join('') : '0'; };
// Step 4: ln(1 + x) as x − x²/2 + x³/3 and so on.
const lnSum = N => x => { let sum = 0, p = 1; for (let n = 1; n <= N; n++) { p *= x; sum += (n % 2 ? 1 : -1) * p / n; } return sum; };
// Step 5: a landscape and a sheet that copies its height, slope and, if wanted, its bend at one spot.
const on3 = (f, p) => [...p, far(f(p))];
const land = ([x, y]) => 1 + Math.cos(x) * Math.cos(y), LAND = surface('land', land, { alpha: 0.75, n: 25 });
const sheetAt = s => { const [a, b] = s.spot, z = land(s.spot), g = [-Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.sin(b)], d = -Math.cos(a) * Math.cos(b), t = Math.sin(a) * Math.sin(b); return { g, H: [[d, t], [t, d]], f: ([x, y]) => { const u = x - a, v = y - b; return z + g[0] * u + g[1] * v + (s.order === 'bend' ? (d * u * u + 2 * t * u * v + d * v * v) / 2 : 0); } }; };
// Step 6: one long polynomial through all the points, or short cubic pieces joined smoothly (a natural spline).
const hump = x => 3 / (1 + x * x), knots = n => span(-4, 4, n - 1);
const onePoly = X => x => X.reduce((sum, a, i) => sum + hump(a) * X.reduce((p, b, j) => (j === i ? p : p * (x - b) / (a - b)), 1), 0);
function spline(X) {
  const n = X.length, h = X[1] - X[0], Y = X.map(hump), c = Array(n).fill(0), d = Array(n).fill(0), B = Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { const m = 4 - c[i - 1]; c[i] = 1 / m; d[i] = (6 * (Y[i + 1] - 2 * Y[i] + Y[i - 1]) / (h * h) - d[i - 1]) / m; }
  for (let i = n - 2; i > 0; i--) B[i] = d[i] - c[i] * B[i + 1];
  return x => { const i = Math.max(0, Math.min(n - 2, Math.floor((x - X[0]) / h))), v = (x - X[i]) / h, u = 1 - v; return u * Y[i] + v * Y[i + 1] + ((u ** 3 - u) * B[i] + (v ** 3 - v) * B[i + 1]) * h * h / 6; };
}
const joined = s => (s.join === 'poly' ? onePoly : spline)(knots(s.pts));
const worst = (f, g, a = -4, b = 4) => Math.max(...span(a, b, 400).map(x => Math.abs(f(x) - g(x))));
// Step 7: a square wave out of sine waves. Step 8: a curve out of bends.
const square = x => (Math.sin(x) >= 0 ? 1 : -1), tone = k => x => 4 / Math.PI * Math.sin((2 * k - 1) * x) / (2 * k - 1), chord = n => x => { let sum = 0; for (let k = 1; k <= n; k++) sum += tone(k)(x); return sum; };
const goal = x => 1.5 * Math.sin(x) + 0.3 * x;
const net = n => { const X = span(-4, 4, n), m = X.slice(1).map((x, i) => (goal(x) - goal(X[i])) * n / 8), w = m.map((v, i) => v - (i ? m[i - 1] : 0)); return { X, w, f: x => w.reduce((sum, k, i) => sum + k * Math.max(0, x - X[i]), goal(-4)) }; };

Kit.add({
  id: 'function-approximation', tab: 'Approximation', title: 'Function approximation',
  intro: 'Swap a difficult function for a simple one that is close enough. Neural networks do the same, on a larger scale.',
  names: { spot: 'Spot (x, y)' },
  state: { c0: 0, c1: 1, c2: 0, c3: 0, la: 0, ld: 0.3, fn: 'sin', N: 1, px: 1.5, tn: 3, spot: [1, 0.5], order: 'flat', size: 0.7, pts: 5, join: 'poly', waves: 1, bends: 3 },
  steps: [
    { name: 'Building blocks', title: 'Shapes made of powers', r: 3.6, c: [0, 0.2],
      text: 'A <b>polynomial</b> is a sum of powers of x, each with a number in front. Each term has its own job. The plain number sets the height, x adds a slope, x² adds a bend, and x³ adds a twist. Together they can copy many shapes.',
      draw: s => [curve('goal', x => 1 - x * x / 2, 'v', { w: 5, alpha: 0.45, dash: [3, 9] }), ...[['c0', () => s.c0], ['c1', x => s.c1 * x], ['c2', x => s.c2 * x * x], ['c3', x => s.c3 * x ** 3]].filter(([k]) => s[k]).map(([k, f]) => curve(k, f, 'soft', { w: 1.5, dash: [5, 6], alpha: 0.8 })), curve('f', cubic(s), 'q', { w: 4 })],
      rows: s => [['Now', signed([[s.c0, ''], [s.c1, 'x'], [s.c2, 'x²'], [s.c3, 'x³']])]], worked: 'The thin dashed lines are the separate terms. The blue curve is their sum.',
      controls: [{ key: 'c0', label: 'Height', min: -2, max: 2, step: 0.5 }, { key: 'c1', label: 'Slope (x)', min: -2, max: 2, step: 0.5 }, { key: 'c2', label: 'Bend (x²)', min: -2, max: 2, step: 0.5 }, { key: 'c3', label: 'Twist (x³)', min: -1, max: 1, step: 0.1 }], sweep: { key: 'c2', path: [0, 1.5, -1.5, 0], ms: 5000 },
      try: { say: 'lay the blue curve on the pink dotted one.', show: { c0: 1, c1: 0, c2: -0.5, c3: 0 }, ok: s => V.near([s.c0, s.c1, s.c2, s.c3], [1, 0, -0.5, 0]), won: '1 − x²/2. You will meet it again in step 3: it is the start of cos x.' } },
    { name: 'Straight line', title: 'The simplest stand-in: a line', r: 2.4, c: [0.9, 0.3],
      text: 'Close to one point, a smooth curve looks almost straight. So use the tangent line in its place: start at the known height and follow the slope. This is called <b>linearisation</b>. It works well nearby and badly far away.',
      draw: s => { const a = s.la, x = a + s.ld, L = Math.sin(a) + Math.cos(a) * s.ld; return [curve('f', Math.sin, 'q', { w: 4 }), curve('l', x => Math.sin(a) + Math.cos(a) * (x - a), 'k', { w: 3, n: 2 }), path('gap', [[x, Math.sin(x)], [x, L]], 'v', { w: 6 }), dots('t', [[x, Math.sin(x)]], 'q', { size: 5 }), dots('g', [[x, L]], 'k', { size: 5 }), dots('a', [[a, Math.sin(a)]], 'ink', { size: 7, grab: 'la' })]; }, hint: 'Drag the circled point.',
      rows: s => { const L = Math.sin(s.la) + Math.cos(s.la) * s.ld, y = Math.sin(s.la + s.ld); return [['True value', n2(y, 4)], ['The line says', `${n2(Math.sin(s.la), 3)} + ${br(+Math.cos(s.la).toFixed(3))} × ${n2(s.ld)} = ${n2(L, 4)}`], ['Gap (pink)', n2(Math.abs(L - y), 4)]]; },
      worked: s => (s.la === 0 ? 'Around 0 the line is simply y = x. So for small x, sin x ≈ x.' : 'The curve is sin x, and its slope is cos x.'), more: 'As a formula: f(x) ≈ f(a) + f′(a)(x − a). Here a is the point you know, and x − a is how far you go from it.',
      controls: [{ key: 'la', label: 'Known point a', min: -1.5, max: 1.5, step: 0.1 }, { key: 'ld', label: 'How far you go', min: 0, max: 2, step: 0.1 }], sweep: { key: 'ld', path: [0, 2], ms: 4500 },
      try: { say: 'keep the point at 0. How far do you have to go until the gap is just above 0.1?', show: { la: 0, ld: 0.9 }, ok: s => s.la === 0 && gapAt(s.ld) > 0.1 && gapAt(s.ld - 0.1) <= 0.1, won: 'At 0.9 the line says 0.9, but sin 0.9 is about 0.78.' } },
    { name: 'Taylor series', title: 'Match the bends too', r: 3.4, c: [0.3, 0.6],
      text: 'A line matches the height and the slope. Add a term for the bend, one for how the bend changes, and so on. Each new term keeps the curves together for longer. This is the <b>Taylor series</b>. Press Play and watch it spread out from 0.',
      draw: s => { const F = FUNS[s.fn], p = taylor(F, s.N); return [curve('f', F.f, 'q', { w: 7, alpha: 0.35 }), curve('p', p, 'k', { w: 3.5, n: 240 }), dots('o', [[0, F.f(0)]], 'ink', { size: 5 }), path('gap', [[1, F.f(1)], [1, p(1)]], 'v', { w: 5 }), dots('at', [[1, p(1)]], 'k', { size: 6 })]; },
      rows: s => { const F = FUNS[s.fn]; return [['Sum at x = 1', n2(taylor(F, s.N)(1), 5)], ['True value', n2(F.f(1), 5)], ['Gap', tiny(Math.abs(taylor(F, s.N)(1) - F.f(1)))], ['Never more than', tiny(F.cap / fact(s.N + 1))]]; }, worked: s => `${FUNS[s.fn].name} ≈ ${written(FUNS[s.fn], s.N)}`,
      more: 'The term with xⁿ is the n-th derivative at 0, divided by n! (n factorial, which is 1 × 2 × 3 up to n), times xⁿ. The n! is there because taking the derivative of xⁿ n times gives n!. The last row is a promise you can work out without knowing the true value. It is called the Lagrange remainder. A series around 0 is also called a Maclaurin series.',
      controls: [{ type: 'choice', key: 'fn', label: 'Function', options: Object.entries(FUNS).map(([k, F]) => [k, F.name]) }, { key: 'N', label: 'Highest power', min: 0, max: 9, step: 1 }], sweep: { key: 'N', path: [0, 9], ms: 8000, whole: true },
      try: { say: 'for eˣ, get the gap at x = 1 below 0.01 with as few terms as you can.', show: { fn: 'exp', N: 4 }, ok: s => s.fn === 'exp' && s.N === 4, won: '1 + 1 + 1/2 + 1/6 + 1/24 = 2.7083, and e is 2.7183.' } },
    { name: 'Out of reach', extra: true, title: 'Some series only work nearby', r: 2.4, c: [0.6, 0.2],
      text: 'More terms do not always help. For ln(1 + x) the series fits well between −1 and 1. Beyond 1 it runs wild, and every extra term makes it worse. The distance up to which it works is the <b>radius of convergence</b>. Here it is 1.',
      draw: s => { const f = lnSum(s.tn), x = s.px, y = Math.log(1 + x); return [area('ok', [[-1, -9], [1, -9], [1, 9], [-1, 9]], 'k', { alpha: 0.5, edge: false }), curve('f', x => Math.log(1 + x), 'q', { w: 7, alpha: 0.35, from: -0.9999, to: 6 }), curve('p', f, 'k', { w: 3.5, from: -2, to: 4, n: 300 }), path('gap', [[x, y], [x, far(f(x))]], 'v', { w: 4 }), dots('t', [[x, y]], 'q', { size: 6 })]; },
      rows: s => [['ln(1 + x)', n2(Math.log(1 + s.px), 4)], [`Sum of ${s.tn} terms`, n2(lnSum(s.tn)(s.px), 4)], ['Gap', tiny(Math.abs(lnSum(s.tn)(s.px) - Math.log(1 + s.px)))]], worked: s => (Math.abs(s.px) < 1 ? 'Inside the radius: more terms, smaller gap.' : s.px === 1 ? 'Exactly on the edge. Here it still works, but very slowly.' : 'Outside the radius: more terms, larger gap.'),
      more: 'The series is x − x²/2 + x³/3 − x⁴/4 and so on. To find the radius, compare neighbouring numbers in front: 1/n and 1/(n + 1) become nearly equal, so their ratio goes to 1, and the radius is 1 ÷ 1. This is the ratio test. For sin x, cos x and eˣ the radius has no limit.',
      controls: [{ key: 'px', label: 'x', min: -0.9, max: 2, step: 0.1 }, { key: 'tn', label: 'Terms', min: 1, max: 20, step: 1 }], sweep: { key: 'tn', path: [1, 20], ms: 6000, whole: true },
      try: { say: 'get the gap below 0.001, with x at 0.3 or more.', show: { px: 0.5, tn: 10 }, ok: s => s.px >= 0.3 - 1e-9 && Math.abs(lnSum(s.tn)(s.px) - Math.log(1 + s.px)) < 0.001, won: 'Inside the radius you can get as close as you like.' } },
    { name: 'On a landscape', extra: true, title: 'A flat sheet, then a bent one', mode: '3d', r: 2.8, c: [0, 0, 0.8], limit: 2,
      text: 'The same idea works for two inputs. The gradient tilts a flat sheet so that it touches the landscape at one spot. The <b>Hessian</b> from the last lesson adds the bend, and the sheet hugs the ground for longer.',
      draw: s => { const k = s.size, [a, b] = s.spot, f = sheetAt(s).f, n = 9; return [LAND, { id: 'sheet', type: 'mesh', n, col: 'v', to: 'v', alpha: 0.85, pts: span(-k, k, n - 1).flatMap(u => span(-k, k, n - 1).map(v => on3(f, [a + u, b + v]))) }, dots('p', [on3(land, s.spot)], 'ink', { size: 7, grab: 'spot' })]; }, hint: 'Drag the circled point, or drag beside it to turn.',
      rows: s => { const S = sheetAt(s), q = V.add(s.spot, [s.size, s.size]); return [['Gradient', vec(S.g)], ...(s.order === 'bend' ? [['Hessian', mx(S.H)]] : []), ['Gap at a corner', n2(Math.abs(S.f(q) - land(q)), 3)]]; }, worked: s => (s.order === 'bend' ? 'Height + gradient + bend: a second-order Taylor approximation.' : 'Height + gradient: the flat, first-order version.'),
      more: 'With d as the arrow from the spot to your point, the sheet is f(spot) + ∇f · d + ½ d · (H d). Newton’s method in lesson 5 jumps to the lowest point of such a bent sheet.',
      controls: [{ type: 'choice', key: 'order', label: 'Sheet', options: [['flat', 'Flat'], ['bend', 'Bent']] }, { key: 'size', label: 'Size of the sheet', min: 0.2, max: 1.4, step: 0.1 }], nums: ['spot'], sweep: { key: 'size', path: [0.2, 1.4, 0.7], ms: 4500 },
      try: { say: 'find the spot where the sheet lies level at the start, neither up nor down.', show: { spot: [0, 0] }, ok: s => V.len(sheetAt(s).g) < 1e-9, won: 'At the hilltop the gradient is zero.' } },
    { name: 'Through points', title: 'One long curve or many short ones', r: 4.3, c: [0, 1.3],
      text: 'Suppose you only know some points. One polynomial can pass through all of them, but with many points it starts to swing wildly near the ends. A <b>spline</b> uses short pieces instead and joins them smoothly.',
      draw: s => [curve('f', hump, 'soft', { w: 2, dash: [5, 6] }), curve('p', joined(s), s.join === 'poly' ? 'k' : 'q', { w: 4, from: -4, to: 4, n: 240 }), dots('k', knots(s.pts).map(x => [x, hump(x)]), 'ink', { size: 5.5 })],
      rows: s => [['Points', String(s.pts)], ['Largest gap', n2(worst(joined(s), hump), 3)]], worked: 'The dashed curve is the true function the points were taken from.',
      more: 'The swinging is known as Runge’s phenomenon. The pieces of this spline are cubics. Where two meet, height, slope and bend all agree, so you cannot see the joint.',
      controls: [{ type: 'choice', key: 'join', label: 'Join with', options: [['poly', 'One polynomial'], ['spline', 'Spline']] }, { key: 'pts', label: 'Points', min: 3, max: 13, step: 1 }], sweep: { key: 'pts', path: [3, 13], ms: 6000, whole: true },
      try: { say: 'bring the largest gap below 0.1.', show: { join: 'spline', pts: 11 }, ok: s => worst(joined(s), hump) < 0.1, won: 'With the spline more points really do help.' } },
    { name: 'Waves', title: 'Any repeating shape from waves', r: 3.5, c: [3.2, 0],
      text: 'Powers are not the only building blocks. A <b>Fourier series</b> adds up sine waves, each one faster and smaller than the one before. Even a square shape can be built that way. Sound and image files use this idea.',
      draw: s => [curve('sq', square, 'soft', { w: 2, dash: [5, 6], from: -3, to: 10, n: 1300 }), ...Array.from({ length: s.waves }, (_, i) => curve('t' + i, tone(i + 1), 'q', { w: 1.2, alpha: 0.4, from: -3, to: 10, n: 300 })), curve('sum', chord(s.waves), 'k', { w: 4, from: -3, to: 10, n: 420 }), dots('m', [[Math.PI / 2, chord(s.waves)(Math.PI / 2)]], 'ink', { size: 6 })],
      rows: s => [['Waves', String(s.waves)], ['Gap at the dot', n2(Math.abs(chord(s.waves)(Math.PI / 2) - 1), 3)]], worked: 'Thin blue: the separate waves. Orange: their sum.',
      more: 'The waves are 4/π × sin x, then sin 3x ÷ 3, sin 5x ÷ 5 and so on. Right beside each jump a small overshoot always remains, however many waves you add. It is called the Gibbs phenomenon.',
      controls: [{ key: 'waves', label: 'Number of waves', min: 1, max: 12, step: 1 }], sweep: { key: 'waves', path: [1, 12], ms: 6000, whole: true },
      try: { say: 'bring the gap at the dot below 0.1 with as few waves as you can.', show: { waves: 4 }, ok: s => s.waves === 4, won: 'With 4 waves the gap is about 0.08.' } },
    { name: 'Neurons', title: 'Curves from many small bends', r: 4.4, c: [0, 0.2],
      text: 'A <b>neuron</b> with ReLU gives a flat line that turns upwards or downwards at one point. Add several with different turning points and you can follow any smooth curve, piece by piece. More neurons, shorter pieces, smaller gap.',
      draw: s => { const N = net(s.bends); return [curve('g', goal, 'soft', { w: 2, dash: [5, 6], from: -4, to: 4 }), ...N.w.map((w, i) => path('n' + i, [[-4, 0], [N.X[i], 0], [4, far(w * (4 - N.X[i]))]], 'q', { w: 1.3, alpha: 0.45 })), path('f', N.X.map(x => [x, N.f(x)]), 'k', { w: 4 }), dots('k', N.X.map(x => [x, N.f(x)]), 'k', { size: 4.5 })]; },
      rows: s => [['Neurons', String(s.bends)], ['Largest gap', n2(worst(net(s.bends).f, goal), 3)]], worked: 'Thin blue: what each neuron adds. Orange: their sum.',
      more: 'The <b>universal approximation theorem</b> says that a network with enough neurons can come as close as you like to any continuous function on a bounded range. It does not say how to find the weights. Here they are worked out directly from the curve. A real network has to learn them, which is the topic of lesson 5.',
      controls: [{ key: 'bends', label: 'Number of neurons', min: 1, max: 12, step: 1 }], sweep: { key: 'bends', path: [1, 12], ms: 6000, whole: true },
      try: { say: 'bring the largest gap below 0.25 with as few neurons as you can.', show: { bends: 7 }, ok: s => s.bends === 7, won: 'Seven bends are enough for this curve.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Your drawing, made of circles</h2><p>Draw any shape in one go. A Fourier series turns it into circles that ride on each other, and the last one holds the pen. With a few circles you get a rough outline. Add more and the details come back.</p>
      <div class="pick"><span>Or start from one of these</span><div id="kinds"><button data-k="heart">Heart</button><button data-k="star">Star</button><button data-k="fish">Fish</button></div></div>
      <label>Circles: <output id="rideo"></output><input id="ride" type="range" min="1" max="60" step="1" value="6"></label><p id="rides" aria-live="polite"></p></div>
      <canvas id="wheel" style="aspect-ratio:1.2;cursor:crosshair" role="img" aria-label="Circles riding on each other and drawing your shape"></canvas></div>`,
    mount() {
      const E = easel($('wheel')), N = 240, still = matchMedia('(prefers-reduced-motion: reduce)');
      const KINDS = { heart: t => [0.052 * 16 * Math.sin(t) ** 3, 0.052 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 0.1], star: t => { const k = t / (2 * Math.PI) * 10, i = Math.floor(k), P = j => { const r = j % 2 ? 0.36 : 0.88, a = Math.PI / 2 + j * Math.PI / 5; return [r * Math.cos(a), r * Math.sin(a)]; }; return V.mix(P(i), P(i + 1), k - i); }, fish: t => [0.95 * Math.cos(t) - 0.5 * Math.sin(t) ** 2 + 0.15, 0.95 * Math.cos(t) * Math.sin(t)] };
      let kind = 'heart', raw = null, shape, coef, held = false, from = 0;
      // Space the points evenly along the line, so that slow and fast hands give the same result.
      function even(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + V.len(V.sub(P[i], P[i - 1]))); const all = L.at(-1) || 1; let k = 0; return Array.from({ length: N }, (_, n) => { const want = all * n / N; while (k < P.length - 2 && L[k + 1] < want) k++; const d = L[k + 1] - L[k]; return V.mix(P[k], P[k + 1], d ? (want - L[k]) / d : 0); }); }
      function take(P) { shape = even([...P, P[0]]); coef = Array.from({ length: N }, (_, i) => { const k = i < N / 2 ? i : i - N; let a = 0, b = 0; shape.forEach(([x, y], n) => { const w = -2 * Math.PI * k * n / N, c = Math.cos(w), d = Math.sin(w); a += x * c - y * d; b += x * d + y * c; }); return { k, a: a / N, b: b / N, r: Math.hypot(a, b) / N }; }); const mid = coef.shift(); coef = [mid, ...coef.sort((x, y) => y.r - x.r)]; from = performance.now(); say(); }
      const tip = (t, n) => { let x = 0, y = 0; const way = []; for (let i = 0; i <= n; i++) { const { k, a, b } = coef[i], w = 2 * Math.PI * k * t, c = Math.cos(w), d = Math.sin(w); x += a * c - b * d; y += a * d + b * c; way.push([x, y]); } return way; };
      function say() { const n = +$('ride').value, off = shape.reduce((m, p, i) => Math.max(m, V.len(V.sub(p, tip(i / N, n).at(-1)))), 0); $('rideo').textContent = n; $('rides').innerHTML = `With <b>${n}</b> ${n === 1 ? 'circle' : 'circles'}, the pen is never more than <b>${n2(off * 50, 1)}%</b> of the picture’s height away from your line.`; $('kinds').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); }
      let hue = null; const colours = () => { hue = Object.fromEntries(['q', 'k', 'v', 'soft', 'bg', 'ink', 'line'].map(n => [n, E.hue(n)])); };
      function draw(now = performance.now()) {
        const [w, h] = E.begin(); if (!w) return; const at = ([x, y]) => [w / 2 + x * h / 2, h / 2 - y * h / 2], n = +$('ride').value; E.c.fillStyle = hue.bg; E.c.fillRect(0, 0, w, h);
        if (held) { E.line(raw.map(at), hue.k, 4); return; }
        const t = still.matches ? 0.999 : ((Math.max(0, now - from) / 9000) % 1.12), end = Math.min(1, t); E.line([...shape, shape[0]].map(at), hue.soft, 1.2, [4, 6]);
        E.line(span(0, end, Math.max(1, Math.ceil(end * 300))).map(u => at(tip(u, n).at(-1))), hue.k, 4);
        const way = tip(end, n); E.c.globalAlpha = 0.5; for (let i = 1; i <= n; i++) { const r = coef[i].r * h / 2; if (r < 1.5) continue; const [x, y] = at(way[i - 1]); E.c.beginPath(); E.c.arc(x, y, r, 0, 7); E.c.strokeStyle = hue.q; E.c.lineWidth = 1.2; E.c.stroke(); } E.c.globalAlpha = 1; E.line(way.map(at), hue.ink, 1.8); E.dot(at(way.at(-1)), 5, hue.k);
      }
      const put = e => { const [x, y] = E.at(e), k = $('wheel').clientWidth / $('wheel').clientHeight; raw.push([(x * 2 - 1) * k, 1 - y * 2]); draw(); };
      $('wheel').onpointerdown = e => { $('wheel').setPointerCapture(e.pointerId); held = true; raw = []; put(e); }; $('wheel').onpointermove = e => { if (held) put(e); };
      $('wheel').onpointerup = $('wheel').onpointercancel = () => { if (!held) return; held = false; if (raw.length > 5 && Math.max(...raw.map(p => V.len(V.sub(p, raw[0])))) > 0.1) { kind = ''; take(raw); } draw(); };
      const pick = k => { kind = k; take(Array.from({ length: 400 }, (_, i) => KINDS[k](i / 400 * 2 * Math.PI))); };
      $('kinds').onclick = e => { const b = e.target.closest('button'); if (b) { pick(b.dataset.k); draw(); } }; $('ride').oninput = () => { say(); draw(); };
      // The circles only turn while you can see them, and stop for good when another lesson opens.
      const canvas = $('wheel'); let seen = false, busy = false; const loop = t => { if (!canvas.isConnected || !seen || still.matches) { busy = false; return; } if (!held) draw(t); requestAnimationFrame(loop); };
      const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!canvas.isConnected) eye.disconnect(); else if (seen && !busy) { busy = true; requestAnimationFrame(loop); } }); eye.observe(canvas);
      colours(); pick('heart'); draw(); return () => { colours(); draw(); };
    } },
  builder: {
    inputs: { x: { name: 'x', cls: 'v', about: 'Where you want to know the function, from step 2.', get: s => s.la + s.ld }, a: { name: 'a', about: 'The point you know, from step 2.', get: s => s.la }, fa: { name: 'f(a)', cls: 'q', about: 'The height at a, for f = sin.', get: s => Math.sin(s.la) }, da: { name: 'f′(a)', cls: 'k', about: 'The slope at a, which is cos a.', get: s => Math.cos(s.la) },
      one: { name: '1', about: 'Just the number 1.', get: () => 1 }, two: { name: '2', about: 'Just the number 2.', get: () => 2 }, w: { name: 'Weight', cls: 'q', about: 'The slope from step 1, used as the weight of a neuron.', get: s => s.c1 }, b: { name: 'Bias', cls: 'k', about: 'The height from step 1, used as the bias of a neuron.', get: s => s.c0 } },
    vary: ['la', 'ld', 'c0', 'c1'], blocks: ['sub', 'times', 'add', 'square', 'divide', 'relu'],
    tasks: [
      { name: 'Follow the slope', say: 'Compute the tangent line at x: f(a) + f′(a) × (x − a).', goal: s => Math.sin(s.la) + Math.cos(s.la) * s.ld, recipe: { d: ['sub', 'x', 'a'], m: ['times', 'da', 'd'], r: ['add', 'fa', 'm'], o: ['out', 'r'] }, remove: ['m'], done: 'Known height plus slope times distance. That is linearisation.' },
      { name: 'Three terms of eˣ', say: 'Compute 1 + x + x²/2, the first three terms of the Taylor series of eˣ.', goal: s => { const x = s.la + s.ld; return 1 + x + x * x / 2; }, recipe: { q: ['square', 'x'], h: ['divide', 'q', 'two'], l: ['add', 'one', 'x'], r: ['add', 'l', 'h'], o: ['out', 'r'] }, remove: ['h', 'r'], done: 'For small x this is already close to eˣ.' },
      { name: 'One neuron', say: 'Build a neuron: weight times x, plus the bias, then ReLU.', goal: s => Math.max(0, s.c1 * (s.la + s.ld) + s.c0), recipe: { m: ['times', 'w', 'x'], z: ['add', 'm', 'b'], r: ['relu', 'z'], o: ['out', 'r'] }, remove: ['z', 'r'], done: 'Add up many of these with different weights and you can follow almost any curve.' },
    ] },
  code: s => `import numpy as np
from math import factorial

# straight line stand-in for sin near a
a, d = ${s.la}, ${s.ld}
print("line", np.sin(a) + np.cos(a) * d, " true", np.sin(a + d))

# Taylor series around 0, up to the power ${s.N}
at0 = {"sin": [0, 1, 0, -1], "cos": [1, 0, -1, 0], "exp": [1, 1, 1, 1]}["${s.fn}"]
def taylor(x, N):
    return sum(at0[n % 4] * x**n / factorial(n) for n in range(N + 1))
print("Taylor", taylor(1.0, ${s.N}), " true", np.${s.fn}(1.0))

# ln(1 + x): works only up to x = 1
x = ${s.px}
print("ln", sum((-1)**(n + 1) * x**n / n for n in range(1, ${s.tn + 1})), " true", np.log(1 + x))

# one polynomial through ${s.pts} points
f = lambda x: 3 / (1 + x**2)
knots = np.linspace(-4, 4, ${s.pts})
p = np.polyfit(knots, f(knots), len(knots) - 1)
grid = np.linspace(-4, 4, 401)
print("largest gap", np.abs(np.polyval(p, grid) - f(grid)).max())

# a square wave from ${s.waves} sine wave${s.waves === 1 ? '' : 's'}, at x = pi / 2
k = 2 * np.arange(1, ${s.waves + 1}) - 1
print("waves", np.sum(4 / np.pi * np.sin(k * np.pi / 2) / k))

# ${s.bends} ReLU neuron${s.bends === 1 ? '' : 's'}
g = lambda x: 1.5 * np.sin(x) + 0.3 * x
X = np.linspace(-4, 4, ${s.bends + 1})
slopes = np.diff(g(X)) / np.diff(X)
w = np.diff(slopes, prepend=0)
net = g(-4) + np.maximum(0, grid[:, None] - X[:-1]) @ w
print("largest gap", np.abs(net - g(grid)).max())`,
  about: '<p>Linearisation of sin x, the Taylor series of sin x, cos x and eˣ, the radius of convergence, the Lagrange remainder and the second-order formula follow the original. Splines, Fourier series and neural networks are only named there, so steps 6 to 8 show them. The circles that draw and the block builder are additions.</p>',
});
}
