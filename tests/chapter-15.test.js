// Checks the chapter on graph neural networks: every step of its lessons, the tools behind them, and what the lessons claim.
const A = require('assert'), { V, M, Stat, Net, lessons } = require('./lessons.js')('chapter-15');
const near = (a, b, e = 1e-9, m = '') => A(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), r = Stat.rng(15), make = (n, f) => Array.from({ length: n }, (_, i) => f(i)), PI = Math.PI, spot = d => make(d, () => 4 * r() - 2);
const same = (a, b) => A.strictEqual(JSON.stringify(a), JSON.stringify(b));
const dice = (n, p) => make(n, i => i).flatMap(i => make(n - i - 1, k => [i, i + 1 + k])).filter(() => r() < p);

// Tables, and the waves of a net. A path of four has known ones, and every wave of a random net fits its equation.
{ const E = [[0, 1], [1, 2], [2, 3]], W = Net.eig(Net.laplace(Net.table(4, E))); W.forEach((w, k) => near(w.value, 2 - 2 * Math.cos(k * PI / 4))); same(Net.table(2, [[0, 1]], { one: true }), [[0, 1], [0, 0]]); }
for (let t = 0; t < 20; t++) { const n = 9, E = dice(n, 0.35), L = Net.laplace(Net.table(n, E)), W = Net.eig(L), x = spot(n); W.forEach((w, i) => { M.mul(L, w.vec).forEach((v, k) => near(v, w.value * w.vec[k], 1e-8)); W.forEach((u, j) => near(V.dot(w.vec, u.vec), +(i === j), 1e-9)); }); near(Net.rough(E, x), V.dot(x, M.mul(L, x)), 1e-9); A.strictEqual(W.filter(w => w.value < 1e-9).length, Math.max(...Net.pieces(n, E)) + 1); }
// Shortest ways, and how many of them lead through a dot, counted the slow way.
for (let t = 0; t < 20; t++) {
  const n = 8, E = dice(n, 0.35), D = make(n, i => Net.far(n, E, i)), F = make(n, i => make(n, j => (i === j ? 0 : E.some(([a, b]) => (a === i && b === j) || (a === j && b === i)) ? 1 : Infinity))); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) F[i][j] = Math.min(F[i][j], F[i][k] + F[k][j]); same(D, F);
  const ways = (i, j) => (i === j ? 1 : D[i][j] === Infinity ? 0 : Net.friends(n, E)[i].filter(k => D[k][j] === D[i][j] - 1).reduce((s, k) => s + ways(k, j), 0)), C = make(n, m => { let s = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (i !== m && j !== m && D[i][j] < Infinity && D[i][m] + D[m][j] === D[i][j]) s += ways(i, m) * ways(m, j) / ways(i, j); return s; }), B = Net.between(n, E), k = B.find(v => v > 1e-9) ? Math.max(...B) / Math.max(...C) : 1;
  B.forEach((v, i) => near(v, k * C[i], 1e-9)); A([1, 0.5, 2].some(q => Math.abs(k - q) < 1e-9)); const w = Net.way(n, E, 0, 7); if (D[0][7] < Infinity) { A.strictEqual(w.length, D[0][7] + 1); w.slice(1).forEach((b, i) => A.strictEqual(D[w[i]][b], 1)); } else A.strictEqual(w.length, 0);
}
{ const A1 = Net.table(5, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4]]), x = Net.fame(A1), y = M.mul(A1, x), k = V.len(y); x.forEach((v, i) => near(y[i], k * v, 1e-8)); A(x[2] === Math.max(...x)); }
// Groups: everybody in one group is worth nothing, two separate triangles are worth one half.
{ const T = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]]; near(Net.groups(6, T, make(6, () => 0)), 0); near(Net.groups(6, T, [0, 0, 0, 1, 1, 1]), 0.5); }

// Mixing with friends. The average keeps a constant, and the fair way is symmetric.
{ const B = Net.table(7, dice(7, 0.4)), F = Net.mix(B), m = Net.mix(B, 'mean'); m.forEach(q => near(q.reduce((a, b) => a + b, 0), 1)); F.forEach((q, i) => q.forEach((v, j) => near(v, F[j][i]))); near(Math.max(...Net.eig(F).map(w => w.value)), 1, 1e-9); }
// Colours cannot tell a ring of six from two triangles, but the walk home can.
{ const S = make(6, i => [i, (i + 1) % 6]), T = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]], both = [...S, ...T.map(e => e.map(v => v + 6))]; A.strictEqual(new Set(Net.colours(12, both, 6)).size, 1); const h = E => Net.home(Net.table(6, E), 3)[0]; near(h(S)[2], 0); near(h(T)[2], 0.25); near(h(S)[1], 0.5); A.strictEqual(new Set(Net.colours(4, [[0, 1], [1, 2], [2, 3]], 3)).size, 2); }
// The slopes of the small network agree with tiny steps, and it learns two circles of friends from two names.
{ const n = 6, S = Net.mix(Net.table(n, dice(n, 0.5))), W = make(n, () => spot(3)), v = spot(3), marks = [[0, 1], [4, 0], [5, 1]], g = Net.slopes(S, W, v, marks), h = 1e-6, L = () => Net.slopes(S, W, v, marks).loss; for (const [row, slope] of [...W.map((q, i) => [q, g.gW[i]]), [v, g.gv]]) row.forEach((x, j) => { row[j] = x + h; const a = L(); row[j] = x - h; const b = L(); row[j] = x; near((a - b) / (2 * h), slope[j], 1e-6); }); }
{ const { n, E } = Net.CIRCLES, a = Net.learn(Net.table(n, E), [[0, 1], [15, 0]], { steps: 5 }); A(a.length === 6 && a.every(q => q.p.length === n && q.loss > 0)); }

// Attention: in the first version everybody has the same favourite, whatever the weights are. The repaired version can choose.
for (let t = 0; t < 200; t++) { const N = make(5, () => spot(2)), W = make(3, () => spot(4)), a = spot(3), top = h => { const s = Net.score(h, N, W, a, true); return s.indexOf(Math.max(...s)); }, first = top([0, 0]); for (let k = 0; k < 5; k++) A.strictEqual(top(spot(2)), first); }
for (const h of [1, 2, 3, 4]) { const s = Net.score([h], [[1], [2], [3], [4]], [[1, -1], [-1, 1]], [-1, -1], false); s.forEach((v, i) => near(v, -0.8 * Math.abs(h - i - 1))); }

// Space: turns keep lengths, atoms land where they should, and moving and turning may change places.
for (let t = 0; t < 60; t++) {
  const T = Net.turn3(spot(3), 6 * r()), I = M.mul(T, M.T(T)); I.forEach((q, i) => q.forEach((v, j) => near(v, +(i === j)))); near(M.det(T), 1);
  const [a, b, c] = make(3, () => spot(3)), l = 0.5 + r(), g = 20 + 140 * r(), w = 359 * r() - 179, d = Net.grow(a, b, c, l, g, w), deg = 180 / PI; near(Net.gap(c, d), l); near(Math.acos(V.dot(V.unit(V.sub(b, c)), V.unit(V.sub(d, c)))) * deg, g, 1e-6); near(Math.cos(Net.twist(a, b, c, d) - w / deg), 1, 1e-9);
  const by = P => P.map(p => V.add(M.mul(T, p), [1, -2, 3])), [e, f, u, v] = by([a, b, c, d]), mirror = p => [-p[0], p[1], p[2]]; near(Math.cos(Net.twist(e, f, u, v) - w / deg), 1, 1e-9); near(Math.cos(Net.twist(...[a, b, c, d].map(mirror)) + w / deg), 1, 1e-9);
  const P = make(6, () => spot(3)), E = dice(6, 0.5), F = q => 0.2 / (1 + q), one = Net.move(by(P), E, F), two = by(Net.move(P, E, F)); one.forEach((p, i) => near(Net.gap(p, two[i]), 0, 1e-9));
  const s = Net.springs(P, E, 1.2, 0.7), z = Net.springs(by(P), E, 1.2, 0.7), h = 1e-6; near(s.energy, z.energy, 1e-9); s.F.forEach((q, i) => near(Net.gap(M.mul(T, q), z.F[i]), 0, 1e-9)); const i = t % 6, k = t % 3, Q = o => P.map((p, m) => p.map((x, n) => (m === i && n === k ? x + o : x))); near((Net.springs(Q(-h), E, 1.2, 0.7).energy - Net.springs(Q(h), E, 1.2, 0.7).energy) / (2 * h), s.F[i][k], 1e-5);
  const cut = 1 + 2 * r(); A.strictEqual(Net.near(P, cut).length, make(36, m => m).filter(m => m % 6 > Math.floor(m / 6) && Net.gap(P[m % 6], P[Math.floor(m / 6)]) <= cut).length);
}
Net.rulers(3, [3, 4], 1).forEach((v, i) => near(v, [1, Math.exp(-0.5)][i]));
console.log('ok, tools for nets');

// What the lessons claim, read from their own rows and tasks.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), step = (id, name) => { const p = L[id].steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return p; }, rows = (id, name, s) => Object.fromEntries(step(id, name).rows({ ...L[id].state, ...s }).map(q => [q[0], q[1]])), ok = (id, name, s) => step(id, name).try.ok({ ...L[id].state, ...s });
// The repaired version hears all four, the first version never more than one, whatever the taste.
for (let t = -10; t <= 10; t++) A(!ok('listen', "Everybody's darling", { net4: 'v1', taste4: t / 10 }));
A(ok('listen', "Everybody's darling", { net4: 'v2' }));
// Along the lines the news fades away, all to all it does not.
{ const q = (n, how5) => rows('listen', 'A long chain', { long5: n, how5 }); A.strictEqual(q(30, 'all').Lines, 435); A.strictEqual(q(30, 'lines')['Rounds needed'], 29); A(!ok('listen', 'A long chain', { long5: 30, how5: 'lines' })); }
// 1 + 50 + 2,500 + 125,000 dots for one.
A(/^<b>12[78]/.test(rows('listen', 'Too big for the desk', { deep9: 3, fans9: 50 })['With all friends']));
// The alarm works with a middling memory only.
A(ok('listen', 'News gets old', { half10: 8 }) && !ok('listen', 'News gets old', { half10: 0.5 }) && !ok('listen', 'News gets old', { half10: 60 }));
// Similar words need more than twice as many facts as following the lines.
{ const first = way11 => make(10, i => i).find(k => /Oslo/.test(rows('listen', 'Ask a net of facts', { way11, read11: k }).Answer)); A(first('net') === 3 && first('words') >= 6); }
// Water keeps its shape, butane is longest when stretched out, and energy does not care about turning.
for (let a = 0; a <= 360; a += 40) { const q = rows('space', 'Turn the water', { spin2: a, lift2: 0.4 }); near(q['From O to H'], 0.96, 1e-9); near(q['From H to H'], 1.518, 1e-3); near(rows('space', 'Arrows turn along', { turn7: a }).Energy, rows('space', 'Arrows turn along', {}).Energy, 1e-9); A(rows('space', 'The twist', { twist6: a })['Orange ends'] <= rows('space', 'The twist', { twist6: 180 })['Orange ends'] + 1e-9); }
// Moving by distances gives the same places, turned first or last.
for (const turn8 of [15, 90, 200]) A(/same places/.test(rows('space', 'The dots move', { steps8: 40, turn8 })['Turned first or last']));
// More calculations help inside, but not outside.
{ const q = (tries10, far10) => rows('space', 'A cheap copy of nature', { tries10, far10 }); A(q(12, 2)['Miss inside'] < 0.05 && q(12, 2)['Miss overall'] > 0.4 && q(12, 4)['Miss overall'] < 0.1); }
console.log('ok, claims of the lessons');
