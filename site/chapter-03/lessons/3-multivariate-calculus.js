{
const R2 = 2;
// Step 1: three landscapes. Each takes a point on the floor and gives a height.
const LAND = {
  hills: { name: 'Two hills', f: ([x, y]) => 0.2 + 1.9 * Math.exp(-((x + 0.8) ** 2 + (y + 0.3) ** 2) / 0.7) + 1.4 * Math.exp(-((x - 1) ** 2 + (y - 0.5) ** 2) / 0.5) },
  bowl: { name: 'Bowl', f: ([x, y]) => (x * x + y * y) / 4 },
  pass: { name: 'Mountain pass', f: ([x, y]) => (x * x - y * y) / 4 + 1 },
};
const hills = LAND.hills.f, bowl = LAND.bowl.f, on = (f, p) => [...p, far(f(p))];
const HILLS = surface('land', hills, { alpha: 0.8, n: 27 });
// Steps 4 and 5: a dish that is steeper in the y direction, seen from above.
const dish = ([x, y]) => (x * x + 2 * y * y) / 4, dishUp = ([x, y]) => [x / 2, y], RINGS = [0.1, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9, 6.4, 8.1].map((v, i) => level('ring' + i, dish, v, { r: 2.1 * Math.sqrt(v), n: 48, alpha: 0.7 }));
const SPOT = [2, 1], aim = s => { const a = s.dir * Math.PI / 180; return [Math.cos(a), Math.sin(a)].map(x => +x.toFixed(12)); }, along = s => V.dot(dishUp(SPOT), aim(s));
// Step 6: a round walk over a slope.
const field = ([x, y]) => 1 + 0.5 * x + 0.5 * x * y, stroll = deg => { const a = deg * Math.PI / 180; return [1.5 * Math.cos(a), 1.5 * Math.sin(a)]; };
const pace = deg => { const [x, y] = stroll(deg), v = [-y, x], g = [0.5 + 0.5 * y, 0.5 * x]; return { x, y, v, g, parts: [g[0] * v[0], g[1] * v[1]], all: V.dot(g, v) }; };
const FIELD = surface('land', field, { alpha: 0.8 });
// Step 7: f = x · x · y + x as a chain of small sums, and what flows back through it.
const back = ([x, y]) => ({ a: x * x, b: x * x * y, f: x * x * y + x, da: y, dy: x * x, dx: 2 * x * y + 1 });
const SPOTS = { x: [-2.9, 1.1], y: [-2.9, -1.5], a: [-0.9, 0.5], b: [1.1, -0.5], f: [2.9, 0.6] };
const tag = (id, at, text, col, dy) => path(id, [[at[0], at[1] + dy + (dy > 0 ? -0.01 : 0.01)], [at[0], at[1] + dy]], col, { alpha: 0.02, label: text });
const wire = (id, a, b, lit) => { const d = V.unit(V.sub(b, a)); return arrow(id, V.add(a, V.scale(0.22, d)), V.sub(b, V.scale(0.24, d)), lit ? 'v' : 'soft', '', { w: lit ? 5 : 3 }); };
const OVER = span(0, 1, 40).map(t => { const u = 1 - t; return [[-2.75, 1.3], [-1.4, 2.5], [1.6, 2.4], [2.75, 0.85]].reduce((s, p, i) => V.add(s, V.scale([u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3][i], p)), [0, 0]); });
const STAGES = ['Forwards: put in x and y and work out every step.', 'Backwards: start at the end. If f grows by 1, f grows by 1, so its slope is 1.', 'f = b + x. A sum passes the slope on unchanged, so b gets 1, and x gets 1 along the upper wire.', 'b = a · y. Each factor gets the slope times the other factor: a gets y, and y gets a.', 'a = x · x. x is used twice here, so it gets 2x times the slope of a. Add the 1 from the upper wire.'];
// Step 8: a map that bends the plane, and its slopes.
const F = ([x, y]) => [x + x * y / 2, y - x * x / 4], jac = ([x, y]) => [[1 + y / 2, x / 2], [-x / 2, 1]];
const bent = s => p => V.mix(p, F(p), s.bend), jacNow = s => M.mix(M.id(2), jac([s.qx, s.qy]), s.bend);
// Step 9: every shape a point with slope 0 can have.
const quad = s => ([x, y]) => (s.ha * x * x + s.hb * y * y) / 2 + s.hc * x * y, hess = s => [[s.ha, s.hc], [s.hc, s.hb]];
const verdict = s => { const { l } = M.eig2(hess(s)), [a, b] = l.map(x => (Math.abs(x) < 1e-9 ? 0 : x)); return a > 0 && b > 0 ? ['a valley', 'It bends upwards in every direction, so the middle is a <b>minimum</b>.'] : a < 0 && b < 0 ? ['a hilltop', 'It bends downwards in every direction, so the middle is a <b>maximum</b>.'] : a > 0 && b < 0 ? ['a saddle', 'Up one way and down another. This is a <b>saddle point</b>, like a mountain pass.'] : ['flat in one direction', 'One bend is 0, so these numbers alone do not settle it.']; };
// Step 10: the real mistakes this computer makes, for h = 0.1 down to 0.00000000000001.
const missed = k => { const h = 10 ** -k; return Math.max(1e-16, Math.abs((Math.sin(1 + h) - Math.sin(1 - h)) / (2 * h) - Math.cos(1))); }, dot10 = k => [-k, Math.log10(missed(k))];

Kit.add({
  id: 'multivariate-calculus', tab: 'Many variables', title: 'Multivariate calculus',
  intro: 'Models have many numbers to adjust, not one. Learn to read slopes on a landscape, and how networks work out millions of them.',
  names: { ad: 'x and y', p: 'Spot (x, y)' },
  state: { p: [1, 1], land: 'hills', cx: 1, cy: 1, way: 'x', lvl: 0.6, dir: 0, turn: 0, ad: [3, 2], back: 0, qx: 1, qy: -1, bend: 1, ha: 0.5, hb: 0.5, hc: 0, k: 1, dv: [3, 4] },
  steps: [
    { name: 'Surface', title: 'Two inputs make a landscape', mode: '3d', r: 2.9, c: [0, 0, 0.7], limit: 2,
      text: 'A function of two numbers, f(x, y), takes a spot on the floor and gives back a <b>height</b>. Do that for every spot and you get a landscape. For a model, the floor is its settings and the height is its error.',
      draw: s => { const f = LAND[s.land].f; return [s.land === 'hills' ? HILLS : surface('land', f, { alpha: 0.8, n: 27 }), dots('foot', [s.p], 'ink', { size: 5 }), arrow('h', [...s.p, 0], on(f, s.p), 'v', `height ${n2(f(s.p))}`, { w: 5, grab: 'p' })]; },
      rows: s => [['Spot (x, y)', vec(s.p)], ['Height f(x, y)', n2(LAND[s.land].f(s.p))]], worked: 'Orange is high and blue is low.',
      controls: [{ type: 'choice', key: 'land', label: 'Landscape', options: Object.entries(LAND).map(([k, l]) => [k, l.name]) }], nums: ['p'],
      try: { say: 'pick the bowl and put the arrow at its lowest spot.', show: { land: 'bowl', p: [0, 0] }, ok: s => s.land === 'bowl' && bowl(s.p) < 1e-9, won: 'Height 0, at (0, 0). Training a model means looking for the lowest spot like this.' } },
    { name: 'Slices', title: 'Hold one still, move the other', mode: '3d', r: 2.9, c: [0, 0, 0.8],
      text: 'On a landscape, “the slope” depends on which way you walk. So hold y still and walk along x only. The cut is an ordinary curve, and its slope is the <b>partial derivative</b> ∂f/∂x. Then hold x still, and you get ∂f/∂y.',
      draw: s => { const { cx: x, cy: y } = s, side = s.way === 'x', z = bowl([x, y]), m = side ? x / 2 : y / 2, d = 0.8 / Math.hypot(1, m), to = t => (side ? [x + t, y, z + m * t] : [x, y + t, z + m * t]), wall = side ? [[-2, y, 0], [2, y, 0], [2, y, 2.3], [-2, y, 2.3]] : [[x, -2, 0], [x, 2, 0], [x, 2, 2.3], [x, -2, 2.3]];
        return [surface('land', bowl, { alpha: 0.6 }), area('wall', wall, 'v', { alpha: 0.7 }), path('cut', span(-2, 2, 40).map(t => (side ? on(bowl, [t, y]) : on(bowl, [x, t]))), 'v', { w: 4 }), path('tan', [to(-d), to(d)], 'ink', { w: 4 }), dots('p', [[x, y, z]], 'ink', { size: 7 })]; },
      rows: s => [['∂f/∂x', `x ÷ 2 = ${n2(s.cx / 2)}`], ['∂f/∂y', `y ÷ 2 = ${n2(s.cy / 2)}`]], worked: 'This bowl is f = (x² + y²) ÷ 4. For ∂f/∂x, y² is just a number that never changes, so it drops out.',
      more: 'The curly ∂ is read “partial”. Another example: f = x²y + 3x − 2y. Treat y as a fixed number to get ∂f/∂x = 2xy + 3. Treat x as fixed to get ∂f/∂y = x² − 2.',
      controls: [{ type: 'choice', key: 'way', label: 'Walk along', options: [['x', 'x'], ['y', 'y']] }, { key: 'cx', label: 'x', min: -2, max: 2, step: 0.1 }, { key: 'cy', label: 'y', min: -2, max: 2, step: 0.1 }], sweep: { key: 'cx', path: [-2, 2, 1], ms: 5000 },
      try: { say: 'find the spot where the slope along x is 0 and the slope along y is 1.', show: { cx: 0, cy: 2, way: 'y' }, ok: s => V.near([s.cx, s.cy], [0, 2]), won: 'At (0, 2) it is flat one way and climbs the other way.' } },
    { name: 'Level lines', title: 'Lines of equal height', mode: '3d', r: 2.9, c: [0, 0, 0.9], cam: { yaw: 0.5, pitch: 0.75 },
      text: 'Cut the landscape at one height, like water in a valley. The shoreline joins all points of that height. It is a <b>level line</b>, also called a contour line. Hiking maps are drawn with them: lines close together mean steep ground.',
      draw: s => [HILLS, area('water', [[-2, -2, s.lvl], [2, -2, s.lvl], [2, 2, s.lvl], [-2, 2, s.lvl]], 'q', { alpha: 1.5 }), level('line', hills, s.lvl, { z: s.lvl, col: 'ink', w: 4 })],
      rows: s => [['Height of the cut', n2(s.lvl)], ['Hilltops', `${n2(hills([-0.8, -0.3]))} and ${n2(hills([1, 0.5]))}`]], worked: 'Two level lines of different height never cross, because one spot cannot have two heights.',
      controls: [{ key: 'lvl', label: 'Height', min: 0.5, max: 2, step: 0.1 }], sweep: { key: 'lvl', path: [0.5, 2, 0.6], ms: 6000 },
      try: { say: 'find a height where the line splits into two separate loops.', show: { lvl: 1.2 }, ok: s => s.lvl > 0.95 && s.lvl < 1.55, won: 'One loop around each hill. Lower down they join, and higher up only the taller hill is left.' } },
    { name: 'Gradient', title: 'An arrow that points uphill', r: 3.5, c: [0, 0], limit: 3,
      text: 'Now look from above. Put the two partial derivatives into one arrow: that is the <b>gradient</b>, written ∇f. It points where the ground climbs fastest, and it gets longer where the ground is steeper. It always crosses the level lines at a right angle.',
      draw: s => { const g = dishUp(s.p); return [...RINGS, arrow('g', s.p, V.add(s.p, g), 'k', '∇f, uphill', { w: 6 }), arrow('d', s.p, V.sub(s.p, V.scale(0.5, g)), 'q', V.len(g) > 0.5 ? 'downhill' : '', { w: 4, alpha: 0.7 }), dots('p', [s.p], 'ink', { size: 7, grab: 'p' })]; }, hint: 'Drag the circled point.',
      rows: s => { const g = dishUp(s.p); return [['∂f/∂x', n2(g[0])], ['∂f/∂y', n2(g[1])], ['Gradient', vec(g)], ['Steepness', n2(V.len(g))]]; }, worked: s => (V.len(dishUp(s.p)) ? 'The dish is f = (x² + 2y²) ÷ 4, lowest in the middle.' : 'At the lowest point the gradient is zero. There is no uphill direction to point in.'),
      more: 'The opposite arrow, −∇f, points down the steepest way. Taking small steps along it is called gradient descent. Lesson 5 is about that.', nums: ['p'],
      try: { say: 'find the spot where the gradient is (1, −1).', show: { p: [2, -1] }, ok: s => V.near(dishUp(s.p), [1, -1]), won: 'x ÷ 2 = 1 gives x = 2, and y = −1.' } },
    { name: 'Any direction', extra: true, title: 'How steep is it that way?', r: 2.6, c: [1.7, 0.9],
      text: 'What if you walk neither along x nor along y? Take an arrow <b>u</b> of length 1 in your direction and form the dot product with the gradient. That gives the slope that way, the <b>directional derivative</b>. The pink arrow shows its size.',
      draw: s => { const u = aim(s), d = along(s); return [...RINGS, arrow('g', SPOT, V.add(SPOT, dishUp(SPOT)), 'k', '∇f', { w: 5 }), arrow('u', SPOT, V.add(SPOT, u), 'ink', 'u', { w: 4, grab: 'dir' }), arrow('s', SPOT, V.add(SPOT, V.scale(d, u)), 'v', '', { w: 9, alpha: 0.6 })]; },
      rows: s => [['Slope that way', along(s), { max: 1.5, both: true, col: 'v' }], ['∇f · u', `${vec(dishUp(SPOT))} · ${vec(aim(s))}`]], worked: s => (Math.abs(along(s)) < 1e-9 ? 'You are walking along the level line, so the height does not change.' : along(s) < 0 ? 'Downhill, so the slope is negative.' : Math.abs(s.dir - 45) < 1 ? 'Straight along the gradient. No direction is steeper.' : 'Uphill, but there are steeper ways.'),
      more: 'For f = x² + y² at (1, 2), the gradient is (2, 4). In the direction (3, 4), first make its length 1: (0.6, 0.8). Then the slope is 2 × 0.6 + 4 × 0.8 = 4.4.',
      controls: [{ key: 'dir', label: 'Direction', min: 0, max: 355, step: 5, show: x => Math.round(x) + '°', drag: p => { const a = Math.atan2(p[1] - SPOT[1], p[0] - SPOT[0]) * 180 / Math.PI; return a < -2.5 ? a + 360 : Math.max(0, a); } }], sweep: { key: 'dir', path: [0, 355], ms: 7000 },
      try: { say: 'find a direction in which the height does not change at all.', show: { dir: 135 }, ok: s => Math.abs(along(s)) < 1e-9, won: 'At a right angle to the gradient you follow the level line.' } },
    { name: 'Two paths', extra: true, title: 'The chain rule with two paths', mode: '3d', r: 2.8, c: [0, 0, 0.9],
      text: 'You walk in a circle on a hillside. Your height changes for two reasons: x changes, and y changes. Work out each effect as slope times speed, and <b>add them</b>. This is the chain rule for several variables.',
      draw: s => { const p = pace(s.turn), z = field([p.x, p.y]), v = V.scale(0.6, p.v); return [FIELD, path('way', span(0, 360, 72).map(t => on(field, stroll(t))), 'ink', { w: 3 }), path('drop', [[p.x, p.y, 0], [p.x, p.y, z]], 'soft', { dash: [3, 5] }), arrow('go', [p.x, p.y, z], [p.x + v[0], p.y + v[1], z + 0.6 * p.all], 'v', 'you', { w: 6 })]; },
      rows: s => { const p = pace(s.turn); return [['Through x', `${br(p.g[0])} × ${br(p.v[0])} = ${n2(p.parts[0])}`], ['Through y', `${br(p.g[1])} × ${br(p.v[1])} = ${n2(p.parts[1])}`], ['Together', p.all, { max: 2, both: true, col: 'v' }]]; },
      worked: s => (Math.abs(pace(s.turn).all) < 0.06 ? 'The two effects cancel, so for a moment you walk level.' : pace(s.turn).all > 0 ? 'You are climbing.' : 'You are going down.'),
      more: 'In symbols: dz/dt = ∂f/∂x · dx/dt + ∂f/∂y · dy/dt. Here f = 1 + x/2 + xy/2, x = 1.5 cos t and y = 1.5 sin t. The speeds are per radian, which is about 57 degrees.',
      controls: [{ key: 'turn', label: 'Way round', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }], sweep: { key: 'turn', path: [0, 360], ms: 8000 },
      try: { say: 'stop at the highest point of the walk.', show: { turn: 35 }, ok: s => Math.abs(s.turn - 35) < 3, won: 'There the effect through x and the effect through y cancel.' } },
    { name: 'Backprop', title: 'How networks find every slope', bare: true, r: 3.15, c: [0, -0.1],
      text: 'Split a formula into small steps and work it out from left to right. Then go back from right to left, and multiply by the slope of each step. One trip back gives the slope for <b>every</b> input. This is <b>backpropagation</b>.',
      draw: s => { const v = back(s.ad), [x, y] = s.ad, P = SPOTS, b = s.back; return [
        path('over', OVER, b === 2 || b === 4 ? 'v' : 'soft', { w: b === 2 || b === 4 ? 4 : 2.5 }), wire('xa', P.x, P.a, b === 4), wire('ab', P.a, P.b, b === 3), wire('yb', P.y, P.b, b === 3), wire('bf', P.b, P.f, b === 2),
        dots('in', [P.x, P.y], 'q', { size: 12 }), dots('mid', [P.a, P.b], 'ink', { size: 12 }), dots('end', [P.f], 'k', { size: 12 }),
        tag('tx', [-2.9, 1.1], `x = ${n2(x)}`, 'q', 0.32), tag('ty', P.y, `y = ${n2(y)}`, 'q', 0.12), tag('ta', P.a, `a = x · x = ${n2(v.a)}`, 'ink', 0.12), tag('tb', P.b, `b = a · y = ${n2(v.b)}`, 'ink', -0.6), tag('tf', P.f, `f = b + x = ${n2(v.f)}`, 'k', 0.12),
        ...(b >= 1 ? [tag('sf', P.f, 'slope 1', 'v', -0.12)] : []), ...(b >= 2 ? [tag('sb', P.b, 'slope 1', 'v', -0.12)] : []), ...(b >= 3 ? [tag('sa', P.a, `slope ${n2(v.da)}`, 'v', -0.12), tag('sy', P.y, `slope ${n2(v.dy)}`, 'v', -0.12)] : []), ...(b >= 4 ? [tag('sx', P.x, `slope ${n2(v.dx)}`, 'v', -0.12)] : [])]; },
      rows: s => { const v = back(s.ad); return [['f = x · x · y + x', n2(v.f)], ['Slope for x', s.back < 4 ? 'not there yet' : `${n2(2 * s.ad[0])} × ${br(v.da)} + 1 = ${n2(v.dx)}`], ['Slope for y', s.back < 3 ? 'not there yet' : `1 × ${br(v.dy)} = ${n2(v.dy)}`]]; }, worked: s => STAGES[s.back],
      more: 'PyTorch, JAX and TensorFlow do this for you. It is called <b>automatic differentiation</b>. A network with millions of weights still needs only one trip forward and one trip back to get a slope for each weight.',
      controls: [{ key: 'back', label: 'Steps back', min: 0, max: 4, step: 1 }], nums: ['ad'], sweep: { key: 'back', path: [0, 4], ms: 9000, whole: true },
      try: { say: 'go all the way back, and choose x and y so that x gets slope 5 and y gets slope 4.', show: { ad: [2, 1], back: 4 }, ok: s => s.back === 4 && V.near([back(s.ad).dx, back(s.ad).dy], [5, 4]), won: 'x² = 4 and 2xy + 1 = 5.' } },
    { name: 'Jacobian', extra: true, title: 'Slopes of a map: the Jacobian', r: 3.6, c: [0.2, -0.3],
      text: 'Some functions take a point and give back a point, so they bend the whole plane. Zoom in on a small patch and the bend looks like a plain matrix. That matrix of slopes is the <b>Jacobian</b>. Its columns are the two arrows.',
      draw: s => { const f = bent(s), q = [s.qx, s.qy], at = f(q), J = jacNow(s), a = V.scale(0.8, M.col(J, 0)), b = V.scale(0.8, M.col(J, 1)); return [...[-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].flatMap((k, i) => [path('h' + i, span(-2, 2, 30).map(t => f([t, k])), 'soft', { w: 1.2, alpha: 0.7 }), path('w' + i, span(-2, 2, 30).map(t => f([k, t])), 'soft', { w: 1.2, alpha: 0.7 })]), area('patch', [at, V.add(at, a), V.add(V.add(at, a), b), V.add(at, b)], 'v', { alpha: 1.5 }), arrow('a', at, V.add(at, a), 'q', '', { w: 5 }), arrow('b', at, V.add(at, b), 'k', '', { w: 5 }), dots('q', [at], 'ink', { size: 6 })]; },
      rows: s => [['Jacobian', mx(jacNow(s))], ['Determinant', n2(M.det(jacNow(s)))]], worked: s => { const d = M.det(jacNow(s)); return Math.abs(d) < 1e-9 ? 'Determinant 0: here the plane is folded, and the patch is squashed flat.' : `A small patch here gets ${n2(Math.abs(d))} times its area${d < 0 ? ', and it is mirrored' : ''}.`; },
      more: 'Each row holds the slopes of one output, and each column belongs to one input. The map here is (x + xy/2, y − x²/4). For two maps in a row, multiply their Jacobians. That is the chain rule again, now with matrices.',
      controls: [{ key: 'bend', label: 'Bend the plane', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }, { key: 'qx', label: 'Patch x', min: -2, max: 2, step: 0.5 }, { key: 'qy', label: 'Patch y', min: -2, max: 2, step: 0.5 }], sweep: { key: 'bend', path: [0, 1], ms: 4000 },
      try: { say: 'find a spot where a small patch gets exactly twice its area.', show: { bend: 1, qx: 2, qy: 0 }, ok: s => s.bend === 1 && V.near(M.det(jacNow(s)), 2), won: 'The determinant of the Jacobian is 2 there.' } },
    { name: 'Hessian', title: 'Valley, hilltop or saddle?', mode: '3d', r: 2.7, c: [0, 0, 0.2],
      text: 'In the middle of each of these shapes the slope is 0. Is it a low point or not? Look at how the slope itself changes. Those second derivatives go into a matrix, the <b>Hessian</b>. It tells you how the ground bends.',
      draw: s => [surface('land', quad(s), { r: 1.6, alpha: 0.85 }), path('x', span(-1.6, 1.6, 30).map(t => on(quad(s), [t, 0])), 'ink', { w: 2.5 }), path('y', span(-1.6, 1.6, 30).map(t => on(quad(s), [0, t])), 'ink', { w: 2.5 }), dots('o', [[0, 0, 0]], 'v', { size: 7 })],
      rows: s => [['Hessian', mx(hess(s))], ['Its eigenvalues', M.eig2(hess(s)).l.map(x => n2(x)).join(' and ')], ['Shape', verdict(s)[0]]], worked: s => verdict(s)[1],
      more: 'Eigenvalues come from chapter 2. Here they are the bends along the two main directions. Both positive: a valley. Both negative: a hilltop. One of each: a saddle. The two numbers off the diagonal are always equal for smooth functions, so the matrix is symmetric (Clairaut’s theorem).',
      controls: [{ key: 'ha', label: 'Bend along x', min: -1, max: 1, step: 0.1 }, { key: 'hb', label: 'Bend along y', min: -1, max: 1, step: 0.1 }, { key: 'hc', label: 'Twist', min: -1, max: 1, step: 0.1 }], sweep: { key: 'hc', path: [0, 1, -1, 0], ms: 7000 },
      try: { say: 'make a saddle while both bends stay above 0.', show: { ha: 0.5, hb: 0.5, hc: 1 }, ok: s => s.ha > 0 && s.hb > 0 && M.det(hess(s)) < -1e-9, won: 'Along x and along y it looks like a valley, yet diagonally it falls away. That is why you need the whole matrix.' } },
    { name: 'Tiny steps', extra: true, title: 'Why not just measure the slope?', r: 7.6, c: [-7, -6.6], names: ['h = 10 to this power', ''],
      text: 'You could skip the rules: take a tiny step h, see how much f changes, and divide. This chart shows the real mistake your computer makes. A smaller h helps at first. Then <b>rounding</b> takes over, and the result gets worse.',
      draw: s => { const all = Array.from({ length: 14 }, (_, i) => dot10(i + 1)); return [path('l', all, 'q', { w: 3 }), dots('d', all, 'q', { size: 4 }), dots('p', [dot10(s.k)], 'v', { size: 9, label: `mistake ${tiny(missed(s.k))}` })]; },
      rows: s => [['Step h', tiny(10 ** -s.k)], ['Mistake', tiny(missed(s.k))]], worked: 'f is sin x at x = 1. Both axes count powers of 10, so −6 means 0.000001.',
      more: 'This is called numerical differentiation. It is handy for checking, but slow: one or two runs for every single input. Writing out the formula, called symbolic differentiation, is exact but can get very long. Backpropagation is as exact as the computer’s numbers allow, and quick.',
      controls: [{ key: 'k', label: 'Step size h', min: 1, max: 14, step: 1, show: x => tiny(10 ** -x) }], sweep: { key: 'k', path: [1, 14], ms: 7000, whole: true },
      try: { say: 'find a step size with a mistake below 10⁻¹⁰.', show: { k: 5 }, ok: s => missed(s.k) < 1e-10, won: 'Around 0.00001 the two kinds of mistake balance.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Find the edges in a picture</h2><p>A grey picture is a function of two numbers: a spot (x, y) goes in, a brightness comes out. So it has a gradient. Where the brightness jumps, the gradient is long. That is an <b>edge</b>. Draw on the first picture and watch.</p>
      <div class="pick"><span>Picture</span><div id="shots"><button data-p="hills">Landscape</button><button data-p="shapes">Shapes</button><button data-p="fade">Slow fade</button><button data-p="blank">Empty</button></div></div><p id="shot" aria-live="polite"></p></div>
      <div class="pixels"><div>Brightness<canvas id="e0" width="80" height="80" style="image-rendering:pixelated;cursor:crosshair" role="img" aria-label="The picture. Draw on it with a mouse or a finger"></canvas></div><div>Change along x<canvas id="e1" width="80" height="80" style="image-rendering:pixelated;cursor:default;touch-action:auto" role="img" aria-label="Partial derivative along x"></canvas></div><div>Length of the gradient<canvas id="e2" width="80" height="80" style="image-rendering:pixelated;cursor:default;touch-action:auto" role="img" aria-label="Edges found by the gradient"></canvas></div></div></div>`,
    mount() {
      const N = 80, make = f => Float32Array.from({ length: N * N }, (_, n) => f((n % N) / N, Math.floor(n / N) / N));
      const SHOTS = {
        hills: ['Edges run along the hills and around the sun.', (x, y) => { const sun = Math.hypot(x - 0.68, y - 0.26); return y > 0.8 + 0.07 * Math.sin(x * 5 + 2) ? 0.18 : y > 0.6 + 0.1 * Math.sin(x * 7) ? 0.42 : sun < 0.13 ? 1 : 0.72 - 0.15 * y; }],
        shapes: ['In the middle picture, edges that run from left to right disappear: along x nothing changes there. The gradient uses both directions and finds them all.', (x, y) => (Math.hypot(x - 0.3, y - 0.32) < 0.19 ? 0.95 : Math.abs(x - 0.72) < 0.16 && Math.abs(y - 0.34) < 0.16 ? 0.55 : Math.abs(y - 0.76) < 0.07 && Math.abs(x - 0.5) < 0.38 ? 0.8 : 0.12)],
        fade: ['The brightness changes everywhere, but so slowly that there is no edge.', x => 0.1 + 0.8 * x], blank: ['Now draw something on the first picture.', () => 0.15] };
      let kind = 'shapes', px = make(SHOTS.shapes[1]), last = null;
      const at = (x, y) => px[Math.max(0, Math.min(N - 1, y)) * N + Math.max(0, Math.min(N - 1, x))];
      const paint = (id, f) => { const c = $(id).getContext('2d'), im = c.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 255 * Math.max(0, Math.min(1, f(x, y))), n = (y * N + x) * 4; im.data[n] = im.data[n + 1] = im.data[n + 2] = v; im.data[n + 3] = 255; } c.putImageData(im, 0, 0); };
      const dx = (x, y) => (at(x + 1, y) - at(x - 1, y)) / 2, dy = (x, y) => (at(x, y + 1) - at(x, y - 1)) / 2;
      const draw = () => { paint('e0', at); paint('e1', (x, y) => 0.5 + 1.2 * dx(x, y)); paint('e2', (x, y) => 2.4 * Math.hypot(dx(x, y), dy(x, y))); $('shot').textContent = SHOTS[kind][0] + ' In the middle, white means brighter to the right and black means darker.'; $('shots').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === kind)); };
      const E = easel($('e0')), brush = e => { const p = E.at(e).map(v => v * N), from = last || p, n = Math.ceil(V.len(V.sub(p, from))) + 1; for (let i = 0; i <= n; i++) { const [a, b] = V.mix(from, p, i / n); for (let y = Math.floor(b - 3); y <= b + 3; y++) for (let x = Math.floor(a - 3); x <= a + 3; x++) if (x >= 0 && y >= 0 && x < N && y < N && Math.hypot(x + 0.5 - a, y + 0.5 - b) < 2.6) px[y * N + x] = 1; } last = p; draw(); };
      $('e0').onpointerdown = e => { last = null; $('e0').setPointerCapture(e.pointerId); brush(e); }; $('e0').onpointermove = e => { if (last) brush(e); }; $('e0').onpointerup = $('e0').onpointercancel = () => { last = null; };
      $('shots').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.p; px = make(SHOTS[kind][1]); draw(); } }; draw();
    } },
  builder: {
    inputs: { g: { name: '∇f', cls: 'k', about: 'The gradient at the point from step 4.', get: s => dishUp(s.p) }, v: { name: 'Direction', cls: 'q', about: 'The direction (3, 4). Its length is 5, not 1.', get: s => s.dv },
      x: { name: 'x', cls: 'q', about: 'The x from step 7.', get: s => s.ad[0] }, y: { name: 'y', cls: 'k', about: 'The y from step 7.', get: s => s.ad[1] }, one: { name: '1', about: 'Just the number 1.', get: () => 1 }, two: { name: '2', about: 'Just the number 2.', get: () => 2 },
      J: { name: 'First map', cls: 'v', about: 'The Jacobian from step 8, fully bent.', get: s => jac([s.qx, s.qy]) }, K: { name: 'Second map', cls: 'k', about: 'A map that makes everything twice as wide. Its Jacobian is the same everywhere.', get: () => [[2, 0], [0, 1]] } },
    vary: ['p', 'dv', 'ad', 'qx', 'qy'], blocks: ['dot', 'length', 'divide', 'times', 'add', 'matmul'],
    tasks: [
      { name: 'Slope in a direction', say: 'Compute the slope in the given direction. Its arrow is too long, so divide by its length.', goal: s => V.dot(dishUp(s.p), s.dv) / V.len(s.dv), recipe: { d: ['dot', 'g', 'v'], l: ['length', 'v'], r: ['divide', 'd', 'l'], o: ['out', 'r'] }, remove: ['l'], done: 'Dividing at the end is the same as first making the arrow 1 long.' },
      { name: 'Trip back', say: 'Compute the slope of x · x · y + x for x, which is 2xy + 1.', goal: s => back(s.ad).dx, recipe: { m: ['times', 'x', 'y'], d: ['times', 'two', 'm'], r: ['add', 'd', 'one'], o: ['out', 'r'] }, remove: ['d'], done: 'The same number that arrives at x in step 7.' },
      { name: 'Two maps in a row', say: 'Find the Jacobian of doing the first map, then the second.', goal: s => M.mul([[2, 0], [0, 1]], jac([s.qx, s.qy])), recipe: { m: ['matmul', 'K', 'J'], o: ['out', 'm'] }, remove: ['m'], done: 'The map that acts first stands on the right, as with all matrices.' },
    ] },
  code: s => `import numpy as np

# slopes of any function, one input at a time
def gradient(f, p, h=1e-5):
    p = np.array(p, dtype=float)
    out = np.zeros_like(p)
    for i in range(len(p)):
        step = np.zeros_like(p)
        step[i] = h
        out[i] = (f(p + step) - f(p - step)) / (2 * h)
    return out

dish = lambda p: (p[0]**2 + 2 * p[1]**2) / 4
p = np.array(${py(s.p)}, dtype=float)
g = gradient(dish, p)
print("gradient", g, " by rule", [p[0] / 2, p[1]])

# slope in the direction (3, 4)
u = np.array([3, 4]) / 5
print("that way", g @ u)

# backpropagation for f = x*x*y + x
x, y = ${s.ad[0]}, ${s.ad[1]}
a = x * x            # forwards
b = a * y
f = b + x
df = 1.0             # backwards
db = df
da = db * y
dy = db * a
dx = da * 2 * x + df
print("f", f, " slopes", dx, dy)

# Jacobian of a map, and how much it scales area
F = lambda p: np.array([p[0] + p[0] * p[1] / 2, p[1] - p[0]**2 / 4])
q = np.array([${s.qx}, ${s.qy}], dtype=float)
J = np.array([gradient(lambda p: F(p)[i], q) for i in range(2)])
print(J.round(4), "det", round(np.linalg.det(J), 4))

# Hessian: signs of the eigenvalues give the shape
H = np.array(${py(hess(s))})
print("eigenvalues", np.linalg.eigvalsh(H))`,
  about: '<p>Partial derivatives, the gradient, directional derivatives, level lines, the Jacobian, the Hessian and x · x · y + x for backpropagation follow the original. The landscapes, the round walk, the measured rounding mistakes, the edge finder and the block builder are additions. The pictures in the experiment are drawn by formulas.</p>',
});
}
