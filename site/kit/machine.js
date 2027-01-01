// Tools for the chapter on computing: bits, gates, a tiny processor, caches, pages, schedules, threads and a small compiler.
// Bits are lists of 0 and 1 with the largest place first.
const Chip = {
  bit: v => +(v > 0.5),
  bits: (n, w) => Array.from({ length: w }, (_, i) => Math.floor(n / 2 ** (w - 1 - i)) % 2),
  value: B => B.reduce((s, b) => 2 * s + b, 0),
  // The same bits read as a number that can be negative: the first place counts as minus.
  signed: B => Chip.value(B) - (B[0] ? 2 ** B.length : 0),
  // Adding as at school. carry[i] is what arrives at place i from the right, carry[0] of a longer list falls out at the left.
  add(a, b) { const n = a.length, sum = Array(n).fill(0), carry = Array(n + 1).fill(0); for (let i = n - 1; i >= 0; i--) { const t = a[i] + b[i] + carry[i + 1]; sum[i] = t % 2; carry[i] = +(t > 1); } return { sum, carry }; },
  // The nearest number with m places after the binary point, halves go to the even neighbour. All positive numbers of a small format with e places for the exponent.
  fit(x, m) { if (!x) return 0; const q = 2 ** (Math.floor(Math.log2(Math.abs(x))) - m), t = x / q, f = Math.floor(t), d = t - f; return q * (d > 0.5 || (d === 0.5 && f % 2) ? f + 1 : f); },
  floats(e, m) { const bias = 2 ** (e - 1) - 1, out = []; for (let k = 0; k < 2 ** e - 1; k++) for (let i = 0; i < 2 ** m; i++) out.push(k ? (1 + i / 2 ** m) * 2 ** (k - bias) : i / 2 ** m * 2 ** (1 - bias)); return out; },
  // Gates made of nothing but NAND. Every entry says where its two wires come from: an input or an earlier gate.
  NANDS: { not: [['a', 'a']], and: [['a', 'b'], [0, 0]], or: [['a', 'a'], ['b', 'b'], [0, 1]], xor: [['a', 'b'], ['a', 0], ['b', 0], [1, 2]] },
  nands(list, a, b) { const out = [], at = w => (w === 'a' ? a : w === 'b' ? b : out[w]); for (const [x, y] of list) out.push(+!(at(x) && at(y))); return out; },

  // The shortest round trip through up to eleven places (Held and Karp).
  tour(P) {
    const n = P.length, d = P.map(p => P.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))); if (n < 3) return { way: P.map((_, i) => i), long: n === 2 ? 2 * d[0][1] : 0 };
    const full = 2 ** (n - 1), T = Array.from({ length: full }, () => Array(n).fill(Infinity)), from = T.map(() => Array(n).fill(0)); for (let j = 1; j < n; j++) T[1 << (j - 1)][j] = d[0][j];
    for (let m = 1; m < full; m++) for (let j = 1; j < n; j++) if (m >> (j - 1) & 1 && T[m][j] < Infinity) for (let k = 1; k < n; k++) if (!(m >> (k - 1) & 1)) { const q = m | 1 << (k - 1), c = T[m][j] + d[j][k]; if (c < T[q][k]) { T[q][k] = c; from[q][k] = j; } }
    let m = full - 1, j = 1; for (let k = 2; k < n; k++) if (T[m][k] + d[k][0] < T[m][j] + d[j][0]) j = k; const long = T[m][j] + d[j][0], way = []; while (j) { way.push(j); const p = from[m][j]; m ^= 1 << (j - 1); j = p; } return { way: [0, ...way.reverse()], long };
  },
  around: (P, way) => way.reduce((s, a, i) => { const b = way[(i + 1) % way.length]; return s + Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); }, 0),
};
// A box in a picture made of boxes, and a whole number from a slider.
const cell = (id, x, y, text, more) => ({ id, x, y, text: String(text), ...more });
const whole = (x, a, b) => Math.round(Math.max(a, Math.min(b, x)));
if (typeof module !== 'undefined') module.exports = { Chip };
