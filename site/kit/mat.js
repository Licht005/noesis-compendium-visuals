// Matrix helpers shared by the lessons. A matrix is a list of rows, so A[1][2] is row 2, column 3.
const M = {
  id: n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j))),
  T: A => A[0].map((_, j) => A.map(r => r[j])),
  col: (A, j) => A.map(r => r[j]),
  cols: (...c) => M.T(c),
  // B can be a matrix or a vector.
  mul: (A, B) => (Array.isArray(B[0]) ? A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0))) : A.map(r => V.dot(r, B))),
  map: (A, f) => A.map((r, i) => r.map((x, j) => f(x, i, j))),
  add: (A, B) => M.map(A, (x, i, j) => x + B[i][j]),
  scale: (c, A) => M.map(A, x => c * x),
  mix: (A, B, t) => M.map(A, (x, i, j) => x + (B[i][j] - x) * t),
  diag: d => d.map((x, i) => d.map((_, j) => (i === j ? x : 0))),
  outer: (a, b) => a.map(x => b.map(y => x * y)),
  power: (A, k) => { let P = M.id(A.length); for (let i = 0; i < k; i++) P = M.mul(P, A); return P; },
  trace: A => A.reduce((s, r, i) => s + r[i], 0),
  minor: (A, i, j) => A.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j)),
  det: A => (A.length === 1 ? A[0][0] : A.length === 2 ? A[0][0] * A[1][1] - A[0][1] * A[1][0] : A[0].reduce((s, x, j) => s + (j % 2 ? -x : x) * M.det(M.minor(A, 0, j)), 0)),
  // Gauss-Jordan with row swaps. Gives null if there is no inverse.
  inv(A) {
    const n = A.length, top = Math.max(...A.flat().map(Math.abs)), R = A.map((r, i) => [...r, ...M.id(n)[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(R[r][c]) > Math.abs(R[p][c])) p = r;
      if (Math.abs(R[p][c]) <= top * 1e-10) return null;
      [R[c], R[p]] = [R[p], R[c]]; R[c] = V.scale(1 / R[c][c], R[c]);
      for (let r = 0; r < n; r++) if (r !== c) R[r] = V.sub(R[r], V.scale(R[r][c], R[c]));
    }
    return R.map(r => r.slice(n));
  },
  // Arrows of length 1 at right angles that span the columns (Gram-Schmidt). How many there are is the rank.
  basis(A) {
    const out = [];
    for (const c of M.T(A)) { const size = V.len(c); let r = c; for (let k = 0; k < 2; k++) for (const q of out) r = V.sub(r, V.scale(V.dot(r, q), q)); if (V.len(r) > 1e-9 * Math.max(1, size)) out.push(V.unit(r)); }
    return out;
  },
  rank: A => M.basis(A).length,
  // Eigenvalues (largest first) and eigenvectors of a 2 by 2 matrix, or null if none are real.
  eig2(A) {
    const h = M.trace(A) / 2, d = h * h - M.det(A); if (d < -1e-12) return null;
    const w = Math.sqrt(Math.max(0, d)), l = [h + w, h - w];
    const v = l.map((x, i) => { const r = [[A[0][0] - x, A[0][1]], [A[1][0], A[1][1] - x]].sort((a, b) => V.len(b) - V.len(a))[0]; if (V.len(r) < 1e-9) return i ? [0, 1] : [1, 0]; const u = V.unit([-r[1], r[0]]); return u[0] < -1e-9 || (Math.abs(u[0]) < 1e-9 && u[1] < 0) ? V.scale(-1, u) : u; });
    return { l, v };
  },
  // Singular value decomposition by one-sided Jacobi turns: a list of { s, u, v }, largest s first.
  svd(A) {
    const C = M.T(A), W = M.id(C.length);
    for (let round = 0, off = 1; round < 40 && off > 1e-11; round++) {
      off = 0;
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        const a = V.dot(C[i], C[i]), b = V.dot(C[j], C[j]), c = V.dot(C[i], C[j]); if (Math.abs(c) <= 1e-13 * Math.sqrt(a * b) || !c) continue;
        off = Math.max(off, Math.abs(c) / Math.sqrt(a * b)); const z = (b - a) / (2 * c), t = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.hypot(1, z)), k = 1 / Math.hypot(1, t), s = k * t;
        for (const S of [C, W]) [S[i], S[j]] = [S[i].map((x, n) => k * x - s * S[j][n]), S[i].map((x, n) => s * x + k * S[j][n])];
      }
    }
    return C.map((c, i) => ({ s: V.len(c), u: V.unit(c), v: W[i] })).sort((a, b) => b.s - a.s);
  },
  turn: deg => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[c, -s], [s, c]].map(r => r.map(x => +x.toFixed(12) + 0)); },
};
// A matrix inside a line of text, and as Python.
const mx = A => `<span class="mx" style="grid-template-columns:repeat(${A[0].length},auto)">${A.flat().map(x => `<span>${n2(x)}</span>`).join('')}</span>`;
const py = A => JSON.stringify(A).replace(/,/g, ', ');
const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

// Shapes that show what a matrix does. The letter F looks different when it is turned, leaned or mirrored.
const LETTER = [[0, 0], [0, 2], [1.3, 2], [1.3, 1.6], [0.45, 1.6], [0.45, 1.2], [1, 1.2], [1, 0.8], [0.45, 0.8], [0.45, 0]];
const by = A => p => M.mul(A, p);
const letter = (id, f, col, more) => area(id, LETTER.map(f), col, more);
const outline = (id, f, col = 'soft', more) => path(id, [...LETTER, LETTER[0]].map(f), col, { dash: [5, 5], ...more });
const circle = (id, f, col, more) => path(id, Array.from({ length: 73 }, (_, i) => f([Math.cos(i * Math.PI / 36), Math.sin(i * Math.PI / 36)])), col, more);
if (typeof module !== 'undefined') module.exports = { M };
