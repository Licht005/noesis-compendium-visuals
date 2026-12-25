// Machine learning helpers shared by the lessons: small data sets that can be repeated, and small versions of the usual models.
// A data set is { X: [[x, y], ...], y: [0 or 1, ...] }. Models are plain objects, and every function returns something new.
const Learn = {
  sigmoid: z => 1 / (1 + Math.exp(-z)),
  softmax(a) { const m = Math.max(...a), e = a.map(x => Math.exp(x - m)), t = e.reduce((x, y) => x + y, 0); return e.map(x => x / t); },
  best: a => a.indexOf(Math.max(...a)),
  // −y log p − (1 − y) log(1 − p), worked out from the score z so that it never overflows.
  logLoss: (z, y) => Math.max(z, 0) - z * y + Math.log(1 + Math.exp(-Math.abs(z))),
  share: (X, y, f) => X.reduce((s, x, i) => s + (f(x) > 0.5 === y[i] > 0.5), 0) / X.length,

  // Data sets. Class 0 comes first.
  blobs(centres, each, sd, seed) { const r = Stat.rng(seed), X = [], y = []; centres.forEach((c, k) => { for (let i = 0; i < each; i++) { X.push(c.map((m, j) => +(m + (Array.isArray(sd) ? sd[k][j] : sd) * Stat.gauss(r)).toFixed(2))); y.push(k); } }); return { X, y }; },
  moons(each, noise, seed, size = 1.7) { const r = Stat.rng(seed), X = [], y = []; for (const k of [0, 1]) for (let i = 0; i < each; i++) { const t = Math.PI * (i + 0.5) / each, p = k ? [1 - Math.cos(t), 0.5 - Math.sin(t)] : [Math.cos(t), Math.sin(t)]; X.push(p.map((v, j) => +((v - [0.5, 0.25][j] + noise * Stat.gauss(r)) * size).toFixed(2))); y.push(k); } return { X, y }; },
  rings(each, noise, seed, radii = [0.9, 2.3]) { const r = Stat.rng(seed), X = [], y = []; radii.forEach((R, k) => { for (let i = 0; i < each; i++) { const t = 2 * Math.PI * (i + r() * 0.8) / each, d = R + noise * Stat.gauss(r); X.push([+(d * Math.cos(t)).toFixed(2), +(d * Math.sin(t)).toFixed(2)]); y.push(k); } }); return { X, y }; },

  // The k nearest points, and their vote for class 1.
  near(X, p, k) { return X.map((x, i) => [V.len(V.sub(x, p)), i]).sort((a, b) => a[0] - b[0]).slice(0, k).map(a => a[1]); },
  // Gaussian naive Bayes: an average and a spread for every feature in every class.
  bayes({ X, y }) { return [0, 1].map(k => { const own = X.filter((_, i) => y[i] === k); return { n: own.length, m: [0, 1].map(j => Stat.mean(own.map(x => x[j]))), s: [0, 1].map(j => Math.max(0.05, Stat.sd(own.map(x => x[j])))) }; }); },
  // How strongly feature j speaks for class 1, as the logarithm of a ratio.
  clue: (B, p, j) => { const f = B.map(c => -Math.log(c.s[j]) - ((p[j] - c.m[j]) / c.s[j]) ** 2 / 2); return f[1] - f[0]; },

  gini: p => 1 - p.reduce((s, x) => s + x * x, 0),
  // A split "feature f below t": how much the mix gets purer. w holds a weight for every point.
  split(X, y, f, t, w) {
    const c = [[0, 0], [0, 0]]; X.forEach((x, i) => { c[x[f] < t ? 0 : 1][y[i]] += w ? w[i] : 1; });
    const size = c.map(a => a[0] + a[1]), all = size[0] + size[1], g = c.map((a, i) => (size[i] ? Learn.gini(a.map(v => v / size[i])) : 0)), before = Learn.gini([0, 1].map(k => (c[0][k] + c[1][k]) / all));
    return { c, g, before, gain: before - (size[0] * g[0] + size[1] * g[1]) / all };
  },
  // All places between two neighbouring values.
  cuts: (X, f) => { const v = [...new Set(X.map(x => x[f]))].sort((a, b) => a - b); return v.slice(1).map((b, i) => (v[i] + b) / 2); },
  // A tree. If pick is given, every split only looks at one feature, chosen by pick().
  tree(X, y, depth, pick) {
    const ones = y.reduce((a, b) => a + b, 0), leaf = { p: ones / y.length, n: y.length }; if (!depth || !ones || ones === y.length) return leaf;
    let best = null; for (const f of pick ? [pick()] : [0, 1]) for (const t of Learn.cuts(X, f)) { const g = Learn.split(X, y, f, t).gain; if (!best || g > best.g + 1e-12) best = { f, t, g }; } if (!best) return leaf;
    const at = X.map(x => x[best.f] < best.t), part = side => Learn.tree(X.filter((_, i) => at[i] === side), y.filter((_, i) => at[i] === side), depth - 1, pick);
    return { ...leaf, f: best.f, t: best.t, l: part(true), r: part(false) };
  },
  ask: (T, x) => { while (T.l) T = x[T.f] < T.t ? T.l : T.r; return T.p; },
  // Every end of a tree as a rectangle.
  leaves: (T, box = [[-9, -9], [9, 9]], id = 'r') => (T.l ? [...Learn.leaves(T.l, [box[0], box[1].map((v, j) => (j === T.f ? T.t : v))], id + 'l'), ...Learn.leaves(T.r, [box[0].map((v, j) => (j === T.f ? T.t : v)), box[1]], id + 'r')] : [{ id, box, p: T.p, n: T.n }]),
  // Where to draw every node: x from 0 to 1, with the ends side by side, and depth counted from the top. In breadth order.
  spots(T) {
    const all = [], ends = Learn.leaves(T).length; let n = 0;
    const put = (T, id, depth, up) => { const me = { id, T, depth, up }; all.push(me); if (T.l) me.x = (put(T.l, id + 'l', depth + 1, me).x + put(T.r, id + 'r', depth + 1, me).x) / 2; else me.x = (n++ + 0.5) / ends; return me; };
    put(T, 'r', 0, null); return all.sort((a, b) => a.depth - b.depth || a.x - b.x);
  },
  // The ids of the nodes that x passes on its way down.
  trail(T, x) { const out = ['r']; while (T.l) { const left = x[T.f] < T.t; T = left ? T.l : T.r; out.push(out.at(-1) + (left ? 'l' : 'r')); } return out; },
  // Trees on samples drawn with replacement.
  forest({ X, y }, count, seed, depth = 12) { const r = Stat.rng(seed); return Array.from({ length: count }, () => { const at = X.map(() => Math.floor(r() * X.length)); return Learn.tree(at.map(i => X[i]), at.map(i => y[i]), depth, () => +(r() < 0.5)); }); },
  // AdaBoost with trees of one question. Each round keeps the weights it started with.
  boost({ X, y }, rounds) {
    let w = X.map(() => 1 / X.length); const out = [], sign = y.map(v => (v ? 1 : -1)), all = [0, 1].flatMap(f => Learn.cuts(X, f).map(t => [f, t]));
    for (let k = 0; k < rounds; k++) {
      let b = null; for (const [f, t] of all) { let e = 0; X.forEach((x, i) => { if ((x[f] < t ? -1 : 1) !== sign[i]) e += w[i]; }); for (const [up, err] of [[1, e], [-1, 1 - e]]) if (!b || err < b.err - 1e-12) b = { f, t, up, err }; }
      const err = Math.max(1e-9, b.err), a = Math.log((1 - err) / err) / 2; out.push({ ...b, a, w }); const v = w.map((x, i) => x * Math.exp(-a * sign[i] * (X[i][b.f] < b.t ? -b.up : b.up))), sum = v.reduce((p, q) => p + q, 0); w = v.map(x => x / sum);
    }
    out.w = w; return out;
  },
  vote: (stumps, x) => stumps.reduce((s, h) => s + h.a * (x[h.f] < h.t ? -h.up : h.up), 0),

  // k-means. Every round gives the centres, the group of each point and the sum of squared distances.
  closest: (C, x) => { let b = 0, d = Infinity; C.forEach((c, i) => { const e = V.sub(x, c), q = V.dot(e, e); if (q < d) { d = q; b = i; } }); return b; },
  kmeans(X, start, rounds = 30) {
    let C = start.map(c => c.slice()); const out = [];
    for (let i = 0; i <= rounds; i++) { const g = X.map(x => Learn.closest(C, x)), cost = X.reduce((s, x, n) => s + V.len(V.sub(x, C[g[n]])) ** 2, 0); out.push({ C, g, cost }); const next = C.map((c, k) => { const own = X.filter((_, n) => g[n] === k); return own.length ? [0, 1].map(j => Stat.mean(own.map(x => x[j]))) : c; }); if (V.near(next, C, 1e-12)) break; C = next; }
    return out;
  },
  // Spread out starting points: a far point is more likely to be picked.
  spread(X, k, r) { const C = [X[Math.floor(r() * X.length)]]; while (C.length < k) { const d = X.map(x => Math.min(...C.map(c => V.len(V.sub(x, c)) ** 2))); let u = r() * d.reduce((a, b) => a + b, 0), i = 0; while (i < d.length - 1 && (u -= d[i]) > 0) i++; C.push(X[i]); } return C; },
  silhouette(X, g) { const K = Math.max(...g) + 1; if (K < 2) return 0; return Stat.mean(X.map((x, i) => { const d = Array.from({ length: K }, () => []); X.forEach((z, j) => { if (j !== i) d[g[j]].push(V.len(V.sub(x, z))); }); if (!d[g[i]].length) return 0; const a = Stat.mean(d[g[i]]), b = Math.min(...d.filter((l, k) => k !== g[i] && l.length).map(Stat.mean)); return (b - a) / Math.max(a, b); })); },
  // Two or more bells in the plane: density, shares and one round of EM.
  bell: (x, { m, S }) => { const d = V.sub(x, m), q = M.det(S); return Math.exp(-(S[1][1] * d[0] ** 2 - 2 * S[0][1] * d[0] * d[1] + S[0][0] * d[1] ** 2) / (2 * q)) / (2 * Math.PI * Math.sqrt(q)); },
  parts: (G, x) => { const p = G.map(g => g.w * Learn.bell(x, g)), t = p.reduce((a, b) => a + b, 0); return { p: p.map(v => (t ? v / t : 1 / G.length)), t }; },
  em(X, G) { const R = X.map(x => Learn.parts(G, x).p); return G.map((_, k) => { const n = R.reduce((s, r) => s + r[k], 0), m = [0, 1].map(j => X.reduce((s, x, i) => s + R[i][k] * x[j], 0) / n), c = (a, b) => X.reduce((s, x, i) => s + R[i][k] * (x[a] - m[a]) * (x[b] - m[b]), 0) / n + (a === b ? 1e-4 : 0); return { w: n / X.length, m, S: [[c(0, 0), c(0, 1)], [c(0, 1), c(1, 1)]] }; }); },

  // A support vector machine for any kernel K(a, b). It always improves the two points that break the rules most.
  svm({ X, y }, K, C, rounds = 20000) {
    const n = X.length, t = y.map(v => (v ? 1 : -1)), Q = X.map(a => X.map(b => K(a, b))), a = Array(n).fill(0), G = Array(n).fill(-1); let hi = 0, lo = 0;
    for (let k = 0; k < rounds; k++) {
      let i = -1, j = -1; hi = -Infinity; lo = Infinity;
      for (let q = 0; q < n; q++) { const g = -t[q] * G[q]; if ((t[q] > 0 ? a[q] < C : a[q] > 0) && g > hi) { hi = g; i = q; } if ((t[q] > 0 ? a[q] > 0 : a[q] < C) && g < lo) { lo = g; j = q; } }
      if (i < 0 || j < 0 || hi - lo < 1e-6) break;
      let d = (hi - lo) / Math.max(1e-9, Q[i][i] + Q[j][j] - 2 * Q[i][j]); d = Math.min(d, t[i] > 0 ? C - a[i] : a[i], t[j] > 0 ? a[j] : C - a[j]);
      a[i] += t[i] * d; a[j] -= t[j] * d; for (let q = 0; q < n; q++) G[q] += d * t[q] * (Q[q][i] - Q[q][j]);
    }
    const on = a.map((v, i) => [v, i]).filter(v => v[0] > 1e-7), b = (hi + lo) / 2; return { a, b, on: on.map(v => v[1]), f: p => on.reduce((s, [v, i]) => s + v * t[i] * K(X[i], p), b) };
  },
  rbf: g => (a, b) => Math.exp(-g * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)),

  // Weighted least squares through the powers of x, for lines and curves. small is a penalty on every weight except the first.
  powers: (x, d) => Array.from({ length: d + 1 }, (_, i) => x ** i),
  fit(xs, ys, d, small = 0) { const A = xs.map(x => Learn.powers(x, d)), t = M.T(A), Q = M.mul(t, A); for (let i = 1; i <= d; i++) Q[i][i] += small; const I = M.inv(Q); return I && M.mul(I, M.mul(t, ys)); },
  poly: (w, x) => w.reduceRight((s, c) => s * x + c, 0),

  // Bends for neurons, each with its slope.
  bends: {
    relu: ['ReLU', x => Math.max(0, x), x => +(x > 0)], sigmoid: ['Sigmoid', x => 1 / (1 + Math.exp(-x)), x => { const s = 1 / (1 + Math.exp(-x)); return s * (1 - s); }], tanh: ['Tanh', Math.tanh, x => 1 - Math.tanh(x) ** 2],
    gelu: ['GELU', x => x * Stat.below(x), x => Stat.below(x) + x * Stat.pdf(x)], swish: ['Swish', x => x / (1 + Math.exp(-x)), x => { const s = 1 / (1 + Math.exp(-x)); return s + x * s * (1 - s); }], none: ['None', x => x, () => 1],
  },
  // A small network. sizes is [2, 8, 1]. The last layer has no bend of its own.
  net(sizes, seed) { const r = Stat.rng(seed); return sizes.slice(1).map((n, l) => ({ W: Array.from({ length: n }, () => Array.from({ length: sizes[l] }, () => Stat.gauss(r) * Math.sqrt(2 / (sizes[l] + n)) * 1.3)), b: Array(n).fill(0) })); },
  // The numbers of every layer for one input: z before the bend, h after it.
  run(net, x, act) { const f = Learn.bends[act][1], out = [{ h: x }]; net.forEach((L, l) => { const p = out[l].h, z = L.W.map((w, i) => { let s = L.b[i]; for (let j = 0; j < w.length; j++) s += w[j] * p[j]; return s; }); out.push({ z, h: l === net.length - 1 ? z : z.map(f) }); }); return out; },
  // Slopes of the average loss. Labels are 0 or 1 for a yes or no answer. With flat: true the targets are lists of numbers and the loss is half the squared error.
  slopes(net, X, Y, act, flat) {
    const g = net.map(L => ({ W: L.W.map(w => w.map(() => 0)), b: L.b.map(() => 0) })), d = Learn.bends[act][2], n = X.length; let loss = 0;
    X.forEach((x, i) => {
      const a = Learn.run(net, x, act), o = a.at(-1).h; let e = flat ? o.map((v, k) => v - Y[i][k]) : [Learn.sigmoid(o[0]) - Y[i]]; loss += flat ? V.dot(e, e) / 2 : Learn.logLoss(o[0], Y[i]);
      for (let l = net.length - 1; l >= 0; l--) { const p = a[l].h, W = net[l].W, G = g[l]; for (let k = 0; k < e.length; k++) { const c = e[k] / n; G.b[k] += c; for (let j = 0; j < p.length; j++) G.W[k][j] += c * p[j]; } if (l) e = p.map((_, j) => { let s = 0; for (let k = 0; k < e.length; k++) s += e[k] * W[k][j]; return s * d(a[l].z[j]); }); }
    });
    return { g, loss: loss / n };
  },
  // Adam for a whole network. Calling step() changes the network in place and gives the loss before the step.
  trainer(net, X, Y, act, rate, flat) {
    const zero = () => net.map(L => ({ W: L.W.map(w => w.map(() => 0)), b: L.b.map(() => 0) })), m = zero(), v = zero(); let t = 0;
    return { net, step() { const { g, loss } = Learn.slopes(net, X, Y, act, flat); t++; const c = 1 - 0.9 ** t, e = 1 - 0.999 ** t; net.forEach((L, l) => { const go = (w, gw, mw, vw) => { for (let i = 0; i < w.length; i++) { mw[i] = 0.9 * mw[i] + 0.1 * gw[i]; vw[i] = 0.999 * vw[i] + 0.001 * gw[i] ** 2; w[i] -= rate * (mw[i] / c) / (Math.sqrt(vw[i] / e) + 1e-8); } }; L.W.forEach((w, k) => go(w, g[l].W[k], m[l].W[k], v[l].W[k])); go(L.b, g[l].b, m[l].b, v[l].b); }); return loss; } };
  },
};
// Colours a flat picture by the answer of f at every place: near 0 in blue, near 1 in orange, pale where it is unsure.
// With cols, f gives the number of a group instead.
const field = (id, f, { r = 3.4, c = [0, 0], n = 56, ...more } = {}) => { const vals = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) vals.push(f([c[0] + r * 1.7 * ((j + 0.5) / n * 2 - 1), c[1] - r * 1.25 * ((i + 0.5) / n * 2 - 1)])); return { id, type: 'field', n, vals, pts: [[c[0] - r * 1.7, c[1] + r * 1.25], [c[0] + r * 1.7, c[1] - r * 1.25]], col: 'q', to: 'k', ...more }; };
// Both classes of a data set as dots.
const crowd = ({ X, y }, more) => ['q', 'k'].map((col, k) => dots('class' + k, X.filter((_, i) => y[i] === k), col, more));
// A small drawing of a tree inside a rectangle. The way of the point x, if there is one, is drawn thick.
const sketch = (id, T, [x0, x1, y0, y1], { x, size = 4, w = 1.4 } = {}) => {
  const S = Learn.spots(T), deep = Math.max(1, ...S.map(n => n.depth)), at = n => [x0 + (x1 - x0) * n.x, y1 - (y1 - y0) * n.depth / deep], way = x ? Learn.trail(T, x) : [], on = S.filter(n => way.includes(n.id)), ends = S.filter(n => !n.T.l);
  return [segs(id + 'e', S.filter(n => n.up).flatMap(n => [at(n.up), at(n)]), 'soft', { w, alpha: 0.7 }), ...(on.length > 1 ? [path(id + 'w', on.map(at), 'ink', { w: w * 2.4 })] : []), dots(id + 'n', S.filter(n => n.T.l).map(at), 'soft', { size: size * 0.6 }), ...[0, 1].map(k => { const own = ends.filter(n => +(n.T.p > 0.5) === k); return dots(id + 'l' + k, own.map(at), k ? 'k' : 'q', { size: own.map(n => size * (way.at(-1) === n.id ? 1.7 : 1)) }); })];
};
// n equal places in rows, for many small drawings side by side. Each is [left, right, bottom, top].
const tiles = (n, [x0, x1, y0, y1], gap = 0.14) => { const cols = Math.max(2, Math.ceil(Math.sqrt(n * 1.15))), rows = Math.ceil(n / cols), w = (x1 - x0) / cols, h = Math.min((y1 - y0) / rows, w * 1.1); return Array.from({ length: n }, (_, i) => { const x = x0 + (i % cols) * w, y = y1 - Math.floor(i / cols) * h; return [x + w * gap / 2, x + w * (1 - gap / 2), y - h * (1 - gap / 2), y - h * gap / 2]; }); };
// A straight line where w · x + b = 0.
const edge = (id, w, b, col = 'ink', more) => { const l = V.len(w) || 1, u = V.scale(1 / l, w), p = V.scale(-b / l, u), d = [-u[1] * 12, u[0] * 12]; return path(id, [V.add(p, d), V.sub(p, d)], col, { w: 3, ...more }); };
// An ellipse that holds the points within k spreads of a bell.
const oval = (id, { m, S }, k, col, more) => { const a = Math.sqrt(S[0][0]), c = S[0][1] / a, d = Math.sqrt(Math.max(1e-9, S[1][1] - c * c)); return path(id, span(0, 2 * Math.PI, 60).map(t => [m[0] + k * a * Math.cos(t), m[1] + k * (c * Math.cos(t) + d * Math.sin(t))]), col, { w: 2.5, ...more }); };
// Large numbers as people say them: 7 billion, 1.4 trillion.
const human = x => { for (const [n, w] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) if (x >= n * 0.9995 && x < 1e15) return `${+(x / n).toPrecision(3)} ${w}`; return x < 1000 ? n2(x, 1) : tiny10(x); };
if (typeof module !== 'undefined') module.exports = { Learn };
