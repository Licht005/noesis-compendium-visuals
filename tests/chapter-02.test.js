// Runs every step of chapter 2 and checks the maths behind it.
const A = require('assert'), { V, M, lessons, near } = require('./lessons.js')('chapter-02');

near(M.mul([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[19, 22], [43, 50]]); near(M.mul([[1, 2], [3, 4]], [5, 6]), [17, 39]); near(M.T([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]]);
A.strictEqual(M.det([[2, 1], [0, 3]]), 6); near(M.det([[2, 1, 1], [4, 3, 3], [6, 5, 9]]), 8); A.strictEqual(M.trace([[1, 2], [3, 4]]), 5);
A.strictEqual(M.inv([[1, 2], [2, 4]]), null); A.strictEqual(M.rank([[1, 2], [2, 4]]), 1); A.strictEqual(M.rank([[1, 2, 3], [4, 5, 6]]), 2); A.strictEqual(M.rank([[0, 0], [0, 0]]), 0);
near(M.eig2([[3, 1], [0, 2]]).l, [3, 2]); A.strictEqual(M.eig2([[0, -1], [1, 0]]), null);

// Random matrices: inverses undo, eigenvectors keep their line, and the SVD rebuilds what it took apart.
let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 8 - 4, make = (m, n) => Array.from({ length: m }, () => Array.from({ length: n }, rnd)), close = (a, b, m) => A(V.near(a, b, 1e-7), m);
for (let i = 0; i < 200; i++) {
  const n = 2 + (i % 3), S = make(n, n), B = make(5, n), T = M.svd(B); if (Math.abs(M.det(S)) > 0.05) close(M.mul(M.inv(S), S), M.id(n), 'inverse');
  close(T.reduce((R, { s, u, v }) => M.add(R, M.scale(s, M.outer(u, v))), M.map(B, () => 0)), B, 'svd'); A(T.every((t, k) => !k || T[k - 1].s >= t.s), 'order of singular values');
  const E = make(2, 2), e = M.eig2(E); if (e) e.l.forEach((l, k) => close(M.mul(E, e.v[k]), V.scale(l, e.v[k]), 'eigenvector'));
}

// Tasks that have a known answer.
const step = (id, i) => lessons.find(l => l.id === id).steps[i], start = id => lessons.find(l => l.id === id).state, solved = (id, i, change) => A(step(id, i).try.ok({ ...start(id), step: i, ...change }), `${id} step ${i + 1}: the answer is not accepted`);
solved('matrix-properties', 0, { pick: [2, 1] }); solved('matrix-properties', 2, { D: [[2, 1], [4, 2]] }); solved('matrix-properties', 3, { R: [[2, 0.5, 0.5], [0, 2, 0.5], [0, 0, 0]] }); solved('matrix-properties', 4, { nx: [-1, 2] }); solved('matrix-properties', 5, { B: [[1, -1], [-1, 2]] }); solved('matrix-properties', 7, { C: [[0, -1], [1, 0]] }); solved('matrix-properties', 8, { qb: 3 });
solved('matrix-types', 0, { d1: 1, d2: 1 }); solved('matrix-types', 1, { p: 1, q: 1 }); solved('matrix-types', 2, { tri: 'hess' }); solved('matrix-types', 3, { wrap: 'circ', row: 5 }); solved('matrix-types', 4, { side: 'mirror' }); solved('matrix-types', 5, { order: [3, 2, 1, 0] }); solved('matrix-types', 6, { again: 'nil', k: 2 }); solved('matrix-types', 7, { p1: [-2, -2], p2: [0, 0], p3: [3, 3] });
solved('operations', 0, { c: 2 }); solved('operations', 1, { w1: 2, w2: 1 }); solved('operations', 2, { mb: [[2, 1], [1, -0.5], [0, 2]] }); solved('operations', 3, { m2: 'grow' }); solved('operations', 4, { gate: [1, 0, 0, 0, 1, 0, 0, 0, 1] }); solved('operations', 6, { sp: [[5, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, -1]] }); solved('operations', 7, { x1: 1, x2: 3 });
solved('linear-transformations', 0, { law: 'bend' }); solved('linear-transformations', 1, { E: [[0, 1], [1, 0]] }); solved('linear-transformations', 2, { th: -90 }); solved('linear-transformations', 4, { sx: 1, sy: -1 }); solved('linear-transformations', 5, { lean: 0.5 }); solved('linear-transformations', 6, { tx: 2, ty: 1 }); solved('linear-transformations', 7, { bend: 'yes' });
solved('decompositions', 0, { r21: 2, r31: 3, r32: 2 }); solved('decompositions', 2, { cb: 5 }); solved('decompositions', 3, { look: 135 }); solved('decompositions', 4, { p0: [1, -1] }); solved('decompositions', 6, { G: [[3, -1], [1, 3]] }); solved('decompositions', 7, { SA: [[2, 1], [4, 2]] }); solved('decompositions', 9, { mixB: 0 });

// The last move of the SVD and of the diagonalisation has to land exactly on A.
for (let i = 0; i < 100; i++) {
  const SA = make(2, 2), P = make(2, 2), lam = [rnd(), rnd()]; close(M.T(step('decompositions', 7).lattice({ ...start('decompositions'), SA, ride: 3 })), SA, 'svd slide');
  if (Math.abs(M.det(P)) > 0.05) close(M.T(step('decompositions', 5).lattice({ ...start('decompositions'), P, lam, tour: 3 })), M.mul(M.mul(P, M.diag(lam)), M.inv(P)), 'diagonal slide');
}
