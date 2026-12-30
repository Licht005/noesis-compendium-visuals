// Tools for the chapter on nets of dots and lines: tables and waves of a net, passing messages, attention between neighbours, and nets in space.
// A net is a number of dots n and a list of lines E, each line as [from, to].
const Net = {
  // The table of a net: 1 where two dots are joined. With one: true a line counts in its own direction only.
  table(n, E, { one = false } = {}) { const A = Vision.make(n, () => 0); for (const [i, j, w = 1] of E) { A[i][j] = w; if (!one) A[j][i] = w; } return A; },
  friends(n, E) { const F = Sig.make(n, () => []); for (const [i, j] of E) { F[i].push(j); F[j].push(i); } return F; },
  degrees: A => A.map(r => r.reduce((a, b) => a + b, 0)),
  laplace: A => A.map((r, i) => r.map((v, j) => (i === j ? r.reduce((a, b) => a + b, 0) - v : -v))),
  // How much the values x jump along the lines. The same number as xᵀLx.
  rough: (E, x) => E.reduce((s, [i, j]) => s + (x[i] - x[j]) ** 2, 0),
  // Eigenvalues (smallest first) and eigenvectors of a symmetric matrix, by Jacobi turns. The largest entry of every vector is positive.
  eig(A) {
    const n = A.length, B = A.map(r => r.slice()), W = M.id(n);
    for (let round = 0; round < 60; round++) {
      let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(B[p][q]) < 1e-14) continue; off += Math.abs(B[p][q]);
        const z = (B[q][q] - B[p][p]) / (2 * B[p][q]), t = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.hypot(1, z)), c = 1 / Math.hypot(1, t), s = c * t;
        for (let k = 0; k < n; k++) { const a = B[k][p], b = B[k][q]; B[k][p] = c * a - s * b; B[k][q] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = B[p][k], b = B[q][k]; B[p][k] = c * a - s * b; B[q][k] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = W[k][p], b = W[k][q]; W[k][p] = c * a - s * b; W[k][q] = s * a + c * b; }
      }
      if (off < 1e-12) break;
    }
    return Sig.make(n, i => { const v = M.col(W, i), top = v.reduce((a, b) => (Math.abs(b) > Math.abs(a) + 1e-9 ? b : a), 0); return { value: B[i][i], vec: V.scale(top < 0 ? -1 : 1, v) }; }).sort((a, b) => a.value - b.value);
  },
  // Steps from one dot to every other, Infinity if there is no way. And the pieces the net falls into.
  far(n, E, from) { const F = Net.friends(n, E), D = Array(n).fill(Infinity), line = [from]; D[from] = 0; for (const i of line) for (const j of F[i]) if (D[j] === Infinity) { D[j] = D[i] + 1; line.push(j); } return D; },
  pieces(n, E) { const P = Array(n).fill(-1); let k = 0; for (let i = 0; i < n; i++) if (P[i] < 0) { Net.far(n, E, i).forEach((d, j) => { if (d < Infinity) P[j] = k; }); k++; } return P; },
  // One shortest way from a to b as a list of dots.
  way(n, E, a, b) { const D = Net.far(n, E, b), F = Net.friends(n, E); if (D[a] === Infinity) return []; const out = [a]; while (out.at(-1) !== b) out.push(F[out.at(-1)].find(j => D[j] === D[out.at(-1)] - 1)); return out; },
  // Three ideas of importance. between: how many shortest ways lead through a dot (Brandes). fame: a dot counts as much as its friends count.
  between(n, E) { const F = Net.friends(n, E), C = Array(n).fill(0); for (let s = 0; s < n; s++) { const D = Net.far(n, E, s), ways = Array(n).fill(0), share = Array(n).fill(0), order = [...D.keys()].filter(i => D[i] < Infinity).sort((a, b) => D[a] - D[b]); ways[s] = 1; for (const i of order) for (const j of F[i]) if (D[j] === D[i] + 1) ways[j] += ways[i]; for (const i of order.reverse()) { for (const j of F[i]) if (D[j] === D[i] + 1) share[i] += ways[i] / ways[j] * (1 + share[j]); if (i !== s) C[i] += share[i] / 2; } } return C; },
  fame(A, rounds = 400) { let x = A.map(() => 1); for (let k = 0; k < rounds; k++) { const y = V.add(M.mul(A, x), x), l = V.len(y) || 1; x = V.scale(1 / l, y); } return x; },
  // How much better than chance the groups c fit the lines (modularity).
  groups(n, E, c) { const d = Net.degrees(Net.table(n, E)), m = E.length || 1; let q = 0; for (const [i, j] of E) if (c[i] === c[j]) q += 1 / m; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (c[i] === c[j]) q -= d[i] * d[j] / (4 * m * m); return q; },
};
if (typeof module !== 'undefined') module.exports = { Net };
