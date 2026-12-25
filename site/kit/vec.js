// Vector helpers shared by every lesson. A vector is a plain array of numbers.
const V = {
  add: (a, b) => a.map((x, i) => x + b[i]),
  sub: (a, b) => a.map((x, i) => x - b[i]),
  scale: (c, a) => a.map(x => c * x),
  dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
  len: a => Math.hypot(...a),
  unit: a => { const l = V.len(a); return l ? V.scale(1 / l, a) : a.slice(); },
  mix: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t),
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  // The Lp norm. Dividing by the largest entry first keeps large powers from overflowing.
  norm(a, p = 2) {
    const top = Math.max(...a.map(Math.abs));
    if (!top || p === Infinity) return top;
    return top * a.reduce((s, x) => s + (Math.abs(x) / top) ** p, 0) ** (1 / p);
  },
  cos: (a, b) => V.dot(a, b) / (V.len(a) * V.len(b)),
  angle: (a, b) => Math.acos(Math.max(-1, Math.min(1, V.cos(a, b)))) * 180 / Math.PI,
  proj: (a, b) => V.scale(V.dot(a, b) / V.dot(b, b), b),
  det2: (a, b) => a[0] * b[1] - a[1] * b[0],
  det3: (a, b, c) => V.dot(a, V.cross(b, c)),
  // The rows of the inverse of the matrix whose columns are a and b. These are the dual basis.
  dual(a, b) { const d = V.det2(a, b); return Math.abs(d) < 1e-9 ? null : [[b[1] / d, -b[0] / d], [-a[1] / d, a[0] / d]]; },
  // Works for numbers, vectors and matrices. Different shapes are never near.
  near: (a, b, e = 1e-6) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => V.near(x, b[i], e)) : !Array.isArray(b) && Math.abs(a - b) < e),
};
// Numbers as people write them: at most two decimals and a real minus sign.
const n2 = (x, d = 2) => { const s = String(+x.toFixed(d)); return (s === '-0' ? '0' : s).replace('-', '−'); };
const vec = a => `(${a.map(x => n2(x)).join(', ')})`;
const br = x => (x < 0 ? `(${n2(x)})` : n2(x));
if (typeof module !== 'undefined') module.exports = { V, n2, vec, br };
