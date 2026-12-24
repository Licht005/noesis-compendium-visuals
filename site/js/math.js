// Small matrix helpers. A matrix is an array of rows. Used by every part of the page.
const M = {
  shape: A => [A.length, A[0].length],
  T: A => A[0].map((_, j) => A.map(r => r[j])),
  mul: (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0))),
  add: (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j])),
  map: (A, f) => A.map((r, i) => r.map((v, j) => f(v, i, j))),
  dot: (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  len: a => Math.hypot(...a),
  // Subtracting the largest score first keeps exp() from overflowing.
  softmaxRow(r) {
    const top = Math.max(...r), e = r.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0);
    return e.map(v => v / sum);
  },
  softmax: A => A.map(r => M.softmaxRow(r)),
  // Row i may only look at columns 0..i.
  causal: A => M.map(A, (v, i, j) => (j > i ? -Infinity : v)),
  // Sinusoidal position encoding, as given in chapter 06 of the compendium.
  position: (n, d) => Array.from({ length: n }, (_, p) => Array.from({ length: d }, (_, c) => {
    const angle = p / 10000 ** ((2 * Math.floor(c / 2)) / d);
    return c % 2 ? Math.cos(angle) : Math.sin(angle);
  })),
  attention(Q, K, V, { mask = false, divisor = Math.sqrt(K[0].length) } = {}) {
    const raw = M.mul(Q, M.T(K)), scaled = M.map(raw, v => v / divisor);
    const seen = mask ? M.causal(scaled) : scaled, W = M.softmax(seen);
    return { raw, scaled, seen, W, Z: M.mul(W, V) };
  },
  near: (A, B, e = 1e-6) => A.length === B.length && A[0].length === B[0].length &&
    A.every((r, i) => r.every((v, j) => Math.abs(v - B[i][j]) < e)),
};
if (typeof module !== 'undefined') module.exports = M;
