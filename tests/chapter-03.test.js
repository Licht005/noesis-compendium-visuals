// Runs every step of chapter 3 and checks the maths behind it.
const A = require('assert'), { V, M, lessons, near } = require('./lessons.js')('chapter-03'), { slopeAt, gradAt, areaOf } = require('../site/kit/calc.js');
const close = (a, b, m, e = 1e-6) => A(V.near(a, b, e), m || `${a} is not ${b}`), lesson = id => lessons.find(l => l.id === id), step = (id, name) => lesson(id).steps.find(p => p.name === name);
const item = (id, name, change, key) => step(id, name).draw({ ...lesson(id).state, ...change }).find(i => i.id === key), rows = (id, name, change) => step(id, name).rows({ ...lesson(id).state, ...change });

// Known values.
close(slopeAt(x => x ** 3, 2), 12, 'slope'); close(gradAt(([x, y]) => x * x * y + 3 * x - 2 * y, [1, 2]), [7, -1], 'gradient'); close(areaOf(x => x * x, 1, 3), 26 / 3, 'area'); close(areaOf(Math.sin, 0, Math.PI), 2, 'area of a wave');

// Every curve that is drawn as a derivative has to be the slope of the curve beside it.
const pairs = [['differential-calculus', 'Slope curve', {}, 'l', 'rest', 1.3], ['differential-calculus', 'The number e', { base: 3 }, 'l', 'd', 1], ...[0, 1, 2, 3, 4].map(pow => ['differential-calculus', 'Power rule', { pow, lead: 2 }, 'l', 'd', 1.1]), ...[0, 1, 2, 3, 4].map(pow => ['integral-calculus', 'Power rule', { pow, lead: 2 }, 'F', 'f', 1.1]), ['integral-calculus', 'Running total', { t: 6 }, 'rest', 'f', 2]];
const read = (pts, x) => { const i = Math.max(1, pts.findIndex(p => p[0] >= x)), [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
for (const [id, name, change, whole, slope, x] of pairs) { const f = item(id, name, change, whole).pts, d = item(id, name, change, slope).pts; close((read(f, x + 0.1) - read(f, x - 0.1)) / 0.2, read(d, x), `${id}, ${name}: the slope curve is wrong`, 0.15); }

// Areas: sliding the strips must not change them.
const polygon = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
for (const slide of [0, 0.3, 0.7, 1]) { const s = { ...lesson('integral-calculus').state, slide, ub: 1.2 }; close(step('integral-calculus', 'Substitution').draw(s).filter(i => i.type === 'poly').reduce((sum, i) => sum + polygon(i.pts), 0), Math.sin(1.44), 'the strips changed their area', 2e-3); }
{ const s = { ...lesson('integral-calculus').state, pb: 1 }, d = step('integral-calculus', 'By parts').draw(s); close(polygon(d.find(i => i.id === 'high').pts), 1, 'by parts', 1e-3); close(polygon(d.find(i => i.id === 'low').pts), Math.E - 1, 'by parts', 1e-3); }

// Many variables: the arrows and matrices on screen against slopes taken from numbers.
for (const p of [[1, 1], [2, -1], [-1.5, 0.5]]) { const g = item('multivariate-calculus', 'Gradient', { p }, 'g').pts; close(V.sub(g[1], g[0]), gradAt(([x, y]) => (x * x + 2 * y * y) / 4, p), 'gradient arrow'); }
for (const [x, y] of [[3, 2], [2, 1], [-1.5, 4]]) { const f = ([x, y]) => x * x * y + x, r = rows('multivariate-calculus', 'Backprop', { ad: [x, y], back: 4 }), last = t => +t.split('= ')[1].replace('−', '-'); close([last(r[1][1]), last(r[2][1])], gradAt(f, [x, y]), 'backpropagation', 0.01); }
{ const f = ([x, y]) => 1 + 0.5 * x + 0.5 * x * y, z = t => f([1.5 * Math.cos(t), 1.5 * Math.sin(t)]); for (const turn of [0, 35, 100, 250]) close(rows('multivariate-calculus', 'Two paths', { turn })[2][1], slopeAt(z, turn * Math.PI / 180), 'two paths'); }
{ const F = ([x, y]) => [x + x * y / 2, y - x * x / 4], task = lesson('multivariate-calculus').builder.inputs.J.get({ qx: 1.5, qy: -1 }); close(task, [0, 1].map(i => gradAt(p => F(p)[i], [1.5, -1])), 'Jacobian'); }

// Approximation: the fitted curves go through their points, and the sums close in on the real functions.
for (const join of ['poly', 'spline']) { const d = step('function-approximation', 'Through points').draw({ ...lesson('function-approximation').state, join, pts: 9 }), p = d.find(i => i.id === 'p').pts; for (const [x, y] of d.find(i => i.id === 'k').pts) close(read(p, x - 1e-9), y, `${join} misses a point`, 0.02); }
for (const [fn, f] of [['sin', Math.sin], ['cos', Math.cos], ['exp', Math.exp]]) for (let N = 0; N < 10; N++) { const r = step('function-approximation', 'Taylor series').draw({ ...lesson('function-approximation').state, fn, N }).find(i => i.id === 'at').pts[0]; let k = 1; for (let i = 2; i <= N + 1; i++) k *= i; A(Math.abs(r[1] - f(1)) <= (fn === 'exp' ? Math.E : 1) / k + 1e-12, `${fn}: the promised gap does not hold`); }

// Optimisation: every method ends where it should.
const o = lesson('optimisation').state; close(item('optimisation', 'Newton', { nk: 5 }, 'g').pts[0][0], Math.sqrt(5), 'Newton'); close(slopeAt(x => x ** 4 / 12 + x * x / 4 - x / 2, item('optimisation', 'Newton downhill', { jk: 8 }, 'now').pts[0][0]), 0, 'Newton downhill');
for (const k of ['plain', 'heavy', 'adam']) A(V.len(item('optimisation', 'Optimisers', { laps: 400 }, 'd' + k).pts[0]) < 0.05, `${k} does not reach the bottom`);
for (const goal of [[3, 1], [-4, 2], [1, 1]]) { const b = item('optimisation', 'Fences', { goal }, 'b').pts[0], far = p => V.len(V.sub(p, goal)); A(V.len(b) < 2 + 1e-9); for (let i = 0; i < 360; i++) for (const r of [0, 1, 2]) A(far(b) <= far([r * Math.cos(i), r * Math.sin(i)]) + 1e-9, 'a closer allowed point exists'); }
