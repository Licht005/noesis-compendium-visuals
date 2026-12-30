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

  // Who counts how much when a dot mixes itself with its friends. 'fair' divides by both degrees (GCN), 'mean' by its own, 'sum' by nothing.
  mix(A, how = 'fair') { const B = M.add(A, M.id(A.length)), d = Net.degrees(B); return B.map((r, i) => r.map((v, j) => (how === 'fair' ? v / Math.sqrt(d[i] * d[j]) : how === 'mean' ? v / d[i] : v))); },
  // Colours after k rounds of: my colour together with the colours around me (Weisfeiler and Lehman). Put two nets into one list to compare them.
  colours(n, E, k) { const F = Net.friends(n, E); let c = Array(n).fill(0); for (let t = 0; t < k; t++) { const key = c.map((v, i) => v + ':' + F[i].map(j => c[j]).sort((a, b) => a - b).join()), all = [...new Set(key)].sort(); c = key.map(q => all.indexOf(q)); } return c; },
  // Chance that somebody who walks at random is back home after 1, 2, ... k steps.
  home(A, k) { const d = Net.degrees(A), W = A.map((r, i) => r.map(v => (d[i] ? v / d[i] : 0))), out = A.map(() => []); let P = M.id(A.length); for (let t = 0; t < k; t++) { P = M.mul(P, W); P.forEach((r, i) => out[i].push(r[i])); } return out; },
  // A GCN with two layers learns yes or no from a few marked dots: marks is a list of [dot, 0 or 1]. Every dot starts with nothing but its own number. Gives the chances after every step.
  learn(A, marks, { hidden = 4, steps = 100, rate = 0.3, seed = 2, calm = 0.0005 } = {}) {
    const n = A.length, S = Net.mix(A), r = Stat.rng(seed), W = Vision.make(n, () => 0.4 * Stat.gauss(r), hidden), v = Sig.make(hidden, () => 0.6 * Stat.gauss(r)), log = [];
    const flat = [...W, v], m = flat.map(q => q.map(() => 0)), u = flat.map(q => q.map(() => 0));
    for (let t = 0; t <= steps; t++) {
      const { p, gW, gv, loss } = Net.slopes(S, W, v, marks); log.push({ p, loss });
      [...gW, gv].forEach((g, i) => g.forEach((x, j) => { const y = x + calm * flat[i][j]; m[i][j] = 0.9 * m[i][j] + 0.1 * y; u[i][j] = 0.999 * u[i][j] + 0.001 * y * y; flat[i][j] -= rate * 0.1 * (m[i][j] / (1 - 0.9 ** (t + 1))) / (Math.sqrt(u[i][j] / (1 - 0.999 ** (t + 1))) + 1e-8); }));
    }
    return log;
  },
  slopes(S, W, v, marks) {
    const H = M.map(M.mul(S, W), Math.tanh), p = M.mul(S, M.mul(H, v)).map(Learn.sigmoid), e = p.map(() => 0), k = marks.length || 1; let loss = 0;
    for (const [i, y] of marks) { e[i] = (p[i] - y) / k; loss -= Math.log(Math.max(1e-12, y ? p[i] : 1 - p[i])) / k; }
    const b = M.mul(S, e), gv = v.map((_, j) => b.reduce((s, x, i) => s + x * H[i][j], 0)), gW = M.mul(S, H.map((h, i) => h.map((x, j) => b[i] * v[j] * (1 - x * x))));
    return { p, gW, gv, loss };
  },

  // Scores of neighbours N for a dot h, before softmax. GAT bends the finished sum, GATv2 bends first and then adds up. W is a table for both arrows together.
  leaky: x => (x < 0 ? 0.2 * x : x),
  score: (h, N, W, a, late = true) => N.map(x => { const z = M.mul(W, [...h, ...x]); return late ? Net.leaky(V.dot(a, z)) : V.dot(a, z.map(Net.leaky)); }),

  // Places in space. turn3 is a turn by a around the axis u, twist the angle between the first and the last of three bonds seen along the middle one.
  turn3(u, a) { const [x, y, z] = V.unit(u), c = Math.cos(a), s = Math.sin(a), d = 1 - c; return [[c + x * x * d, x * y * d - z * s, x * z * d + y * s], [y * x * d + z * s, c + y * y * d, y * z * d - x * s], [z * x * d - y * s, z * y * d + x * s, c + z * z * d]]; },
  gap: (a, b) => V.len(V.sub(a, b)),
  twist(a, b, c, d) { const p = V.sub(b, a), q = V.sub(c, b), r = V.sub(d, c), m = V.cross(p, q), n = V.cross(q, r); return Math.atan2(V.dot(V.cross(m, n), V.unit(q)), V.dot(m, n)); },
  // The place of a new atom: l away from c, with the bend `ang` at c and the twist `tw` seen from a, b, c. Angles in degrees.
  grow(a, b, c, l, ang, tw) { const f = Math.PI / 180, u = V.unit(V.sub(c, b)), n = V.unit(V.cross(V.sub(b, a), u)), m = V.cross(n, u); return V.add(c, V.scale(l, V.add(V.scale(-Math.cos(ang * f), u), V.scale(Math.sin(ang * f), V.add(V.scale(Math.cos(tw * f), m), V.scale(Math.sin(tw * f), n)))))); },
  near: (P, cut) => P.flatMap((p, i) => P.slice(i + 1).flatMap((q, k) => (Net.gap(p, q) <= cut ? [[i, i + 1 + k]] : []))),
  // Soft rulers: how strongly a distance d wakes each of the marks.
  rulers: (d, marks, wide) => marks.map(m => Math.exp(-(((d - m) / wide) ** 2) / 2)),
  // Springs with the length `rest`: energy and the force on every dot.
  springs(P, E, rest = 1, k = 1) { const F = P.map(p => p.map(() => 0)); let energy = 0; for (const [i, j] of E) { const d = V.sub(P[j], P[i]), l = Math.max(1e-9, V.len(d)), f = V.scale(k * (l - rest) / l, d); energy += k * (l - rest) ** 2 / 2; F[i] = V.add(F[i], f); F[j] = V.sub(F[j], f); } return { energy, F }; },
  // Everybody moves along the lines to its neighbours, as much as the distance says (the place step of an EGNN).
  move: (P, E, f) => { const out = P.map(p => p.slice()); for (const [i, j] of E) { const d = V.sub(P[i], P[j]), w = f(V.dot(d, d)); out[i] = V.add(out[i], V.scale(w, d)); out[j] = V.sub(out[j], V.scale(w, d)); } return out; },
};
// A net as a picture. tone(i) or col gives the colour of a dot, names writes a letter on it, bold marks some lines.
const web = (id, P, E, { col = 'q', tone, size = 10, w = 2, line = 'soft', names, alpha = 1, bold, grab } = {}) => [
  segs(id + 'e', E.flatMap(([a, b]) => [P[a], P[b]]), line, { w, alpha: 0.75 * alpha }),
  ...(bold?.length ? [segs(id + 'b', bold.flatMap(([a, b]) => [P[a], P[b]]), 'k', { w: w + 3 })] : []),
  ...P.map((p, i) => dots(id + 'd' + i, [p], tone?.(i) || col, { size: typeof size === 'function' ? size(i) : size, alpha, ...(grab ? { grab: grab(i) } : {}) })),
  ...(names || []).slice(0, P.length).map((t, i) => tag(id + 't' + i, P[i][0], P[i][1], t, { col: 'card', size: 14 })),
];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const round = (n, r = 1.8, [x, y] = [0, 2.4], from = Math.PI / 2) => Sig.make(n, i => [x + r * Math.cos(from - TAU * i / n), y + r * Math.sin(from - TAU * i / n)]);
// Nets that several lessons share. A town of 22 dots in which near ones are joined, two circles of friends with some lines between them, and seven friends.
Net.TOWN = (() => { const r = Stat.rng(21), P = []; for (let k = 0; k < 4000 && P.length < 22; k++) { const p = [-2.9 + 5.8 * r(), 0.6 + 3.8 * r()]; if (P.every(q => Net.gap(p, q) > 0.82)) P.push(p); } P.sort((a, b) => a[0] - b[0]); const E = Net.near(P, 1.22), G = Net.pieces(P.length, E); for (let k = 1; k <= Math.max(...G); k++) { let best = [0, 0], low = Infinity; P.forEach((p, i) => P.forEach((q, j) => { if (G[i] === k && G[j] < k && Net.gap(p, q) < low) { low = Net.gap(p, q); best = [Math.min(i, j), Math.max(i, j)]; } })); E.push(best); } return { n: P.length, P, E }; })();
Net.CIRCLES = (() => { const r = Stat.rng(5), P = [...round(8, 1.12, [-1.75, 2.45]), ...round(8, 1.12, [1.75, 2.45])], E = [], cross = []; for (const o of [0, 8]) for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (j - i === 1 || j - i === 7 || r() < 0.3) E.push([o + i, o + j]); while (cross.length < 24) { const e = [Math.floor(8 * r()), 8 + Math.floor(8 * r())]; if (!cross.some(c => c[0] === e[0] && c[1] === e[1])) cross.push(e); } return { n: 16, P, E, cross, side: P.map((_, i) => +(i > 7)) }; })();
Net.SEVEN = { n: 7, P: [[-2.6, 3.8], [-2.7, 1.5], [-1.2, 2.6], [0.3, 2.6], [1.7, 3.8], [1.7, 1.4], [3, 1.4]], E: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6]] };
if (typeof module !== 'undefined') module.exports = { Net };
