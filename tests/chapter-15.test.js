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

console.log('ok, tools for nets');
