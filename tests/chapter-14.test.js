// Checks the chapter on machines that move: every step of its lessons, the tools behind them, and what the lessons claim.
const A = require('assert'), { V, M, Stat, Motion, lessons } = require('./lessons.js')('chapter-14');
const near = (a, b, e = 1e-9, m = '') => A(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), r = Stat.rng(5), make = (n, f) => Array.from({ length: n }, (_, i) => f(i)), PI = Math.PI;

// The arm: known places, both elbows lead back to the hand, and the Jacobian agrees with small steps.
{ const [e, h] = Motion.arm([PI / 2, -PI / 2]); near(e[0], 0); near(e[1], 1.6); near(h[0], 1.3); near(h[1], 1.6); }
for (let i = 0; i < 50; i++) { const a = 2 * PI * r(), d = 0.35 + 2.5 * r(), p = [d * Math.cos(a), d * Math.sin(a)]; for (const side of [1, -1]) { const h = Motion.arm(Motion.reach(p, side))[1]; near(h[0], p[0], 1e-9); near(h[1], p[1], 1e-9); } }
{ const q = [0.7, -1.1], J = Motion.slope(q), h = 1e-6; for (const k of [0, 1]) { const u = q.slice(); u[k] += h; const d = V.sub(Motion.arm(u)[1], Motion.arm(q)[1]); near(d[0] / h, J[0][k], 1e-5); near(d[1] / h, J[1][k], 1e-5); }
  const d = [0.02, -0.01], g = M.mul(J, Motion.nudge(q, d)); near(g[0], d[0], 1e-9); near(g[1], d[1], 1e-9); const s = [0.7, -0.05], w = Motion.nudge(s, [0.2, 0.17]), c = Motion.nudge(s, [0.2, 0.17], 0.3); A(V.len(c) < V.len(w) / 5); }
// Control: with push alone the weight hangs too low by load / push, and remembering takes that away.
{ const end = o => Motion.steer(o, { load: 3, secs: 40 }).at(-1); near(end({ P: 20, D: 5 }), 1 - 3 / 20, 1e-3); near(end({ P: 20, D: 5, I: 8 }), 1, 1e-3); }

// Two gauges, beams in a square room, and a map of beliefs.
{ const [m, s] = Motion.fuse([22, 3], [18, 3]); near(m, 20); near(s, 3 / Math.SQRT2); near(Motion.fuse([22, 1], [18, 1e6])[0], 22, 1e-6); }
{ const W = [[0, 0, 4, 0], [4, 0, 4, 4], [4, 4, 0, 4], [0, 4, 0, 0]]; near(Motion.beam([1, 1], 0, W), 3); near(Motion.beam([1, 1], PI / 4, W), 3 * Math.SQRT2); near(Motion.beam([1, 1], PI, W.slice(0, 3)), 99); const L = make(4, () => make(4, () => 0)); Motion.mark(L, [0.5, 0.5], 0, 2.6, true, { x0: 0, y0: 0, w: 1 }); near(L[0][0], -0.4); near(L[0][2], -0.4); near(L[0][3], 0.85); near(L[1][1], 0); }
// The cheapest way: a straight line in the open, round a wall otherwise, and never through a corner of it. A slow method agrees.
{ const C = make(5, () => make(7, () => 1)); near(Motion.way(C, [2, 0], [2, 6]).cost, 6); for (let i = 0; i < 4; i++) C[i][3] = Infinity; const q = Motion.way(C, [0, 0], [0, 6]); A(q.path.some(p => p[0] === 4 && p[1] === 3)); near(q.cost, 6 + 4 * Math.SQRT2, 1e-9); for (let i = 0; i < 5; i++) C[i][3] = Infinity; A.strictEqual(Motion.way(C, [0, 0], [0, 6]).path.length, 0); }
{ const C = make(6, () => make(6, () => 1 + 4 * r())), D = make(36, k => (k ? Infinity : 0)); for (let t = 0; t < 36; t++) for (let k = 0; k < 36; k++) for (let m = 0; m < 36; m++) { const a = [Math.floor(k / 6), k % 6], b = [Math.floor(m / 6), m % 6], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > 0 && l < 1.5) D[m] = Math.min(D[m], D[k] + l * (C[a[0]][a[1]] + C[b[0]][b[1]]) / 2); } Motion.way(C, [0, 0], [5, 5]).D.forEach((d, k) => near(d, D[k], 1e-9)); }

// Driving: metres to stop, the smooth path keeps its ends, the vote, and the bars of a share.
near(Motion.stop(20, 1.5, 8), 55); near(Motion.two(0.5), 0.5); near(Motion.two(0.01), 0.000298, 1e-12);
{ const S = [[0, 0.1, 0.5]], X = make(21, i => [-2 + 0.2 * i, 0]), Y = Motion.bend(X, S, { rounds: 800 }); A.deepStrictEqual([Y[0], Y[20]], [X[0], X[20]]); A(Motion.gap(X, S) < 0 && Motion.gap(Y, S) > 0.1); near(Motion.rough(X), 0, 1e-20); }
{ const [a, b] = Motion.trust(16, 20); near(a, 0.584, 1e-3); near(b, 0.919, 1e-3); A(Motion.trust(0, 10)[0] === 0 && Motion.trust(10, 10)[1] === 1); }

// Groups: in a joined ring everybody meets in the middle, a flock turns the same way, and legs find their gait.
{ let X = make(8, () => [r(), r()]); const F = make(8, i => [(i + 1) % 8, (i + 7) % 8]), c = X.reduce((a, b) => V.add(a, b)).map(v => v / 8); for (let i = 0; i < 300; i++) X = Motion.meet(X, F); X.forEach(p => near(V.len(V.sub(p, c)), 0, 1e-9)); Motion.friends(make(9, () => [r(), r()]), 2).forEach((f, i, G) => f.forEach(j => A(G[j].includes(i) && j !== i))); }
{ let X = make(12, () => [2 * r(), 2 * r()]), W = make(12, () => [Math.cos(6 * r()), Math.sin(6 * r())]); for (let i = 0; i < 200; i++) [X, W] = Motion.flock(X, W); const u = W.map(w => V.scale(1 / V.len(w), w)).reduce((a, b) => V.add(a, b)); A(V.len(u) / 12 > 0.9); }
{ const w = [0, PI, PI, 0], f = Motion.gait([0.3, 1.1, 5.2, 3], w).at(-1); f.forEach((v, i) => near(Math.cos(v - f[0] - w[i]), 1, 1e-6)); }
console.log('ok, tools for machines that move');

// What the lessons claim, read from their own rows and tasks.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), step = (id, name) => { const p = L[id].steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return p; }, rows = (id, name, s) => Object.fromEntries(step(id, name).rows({ ...L[id].state, ...s }).map(q => [q[0], q[1]])), ok = (id, name, s) => step(id, name).try.ok({ ...L[id].state, ...s });
// 510 Hz for each metre per second, as the radar step says.
{ const v = rows('sense', 'Hear the speed', {}), hz = +v['Pitch changes by'].replace(/[^\d]/g, ''), n = +v['Coming closer with'].replace(/[^\d.]/g, ''); near(hz / n, 513, 6); }
// The student gets lost more often with larger slips, and one round with the teacher helps at once.
{ const q = (h, k) => rows('move', 'Copy me', { help: h, shake: k })['Trips that leave the road']; A(q(0, 0.02) < 10 && q(0, 0.06) > 60 && q(1, 0.06) < 10); }
// Between 20 and 40 moves per thought work, and nothing far outside.
{ const g = make(100, i => i + 1).filter(k => ok('words', 'Plan a few moves at once', { chunk: k })); A.deepStrictEqual([g[0], g.at(-1), g.length], [20, 40, 21]); }
// Nine pairs that are spread out teach all 25.
A.strictEqual(rows('words', 'Never shown, still done', { pick7: 'spread', shown: 9 })['Can do'], 25); A.strictEqual(rows('words', 'Never shown, still done', { pick7: 'rows', shown: 9 })['Can do'], 10);
// The pupil with the better mark is the worse driver.
{ const q = (p, t) => rows('drive', 'Good marks, bad driver', { pupil: p, test7: t }), m = 'Move differs from teacher by', f = 'Furthest from the middle'; A(q('habit', 'open')[m] < q('look', 'open')[m] / 2); A(q('habit', 'closed')[f] > 5 && q('look', 'closed')[f] < 0.4); }
// The two-second rule holds up to 100 km/h.
for (let v = 30; v <= 100; v += 5) A(!/crash/.test(rows('drive', 'Keep your distance', { kmh6: v, gap6: 2 })['In the end']), `${v}`);
// Sharing out the edges is never slower.
for (let n = 1; n <= 5; n++) { const q = t => +rows('far', 'Search together', { crew: n, team7: t })['Everything searched after'].replace(/[^\d]/g, ''); A(q('yes') <= q('no')); }
// Too few friends fall into groups, four friends meet.
A(!ok('far', 'Agree without a boss', { pals: 1, rounds8: 40 }) && ok('far', 'Agree without a boss', { pals: 4, rounds8: 40 }));
console.log('ok, claims of the lessons');
