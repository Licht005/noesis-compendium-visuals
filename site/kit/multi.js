// Tools for the chapter on pictures, words and sound together: small pictures of things, matching pairs, tiles for pictures, and steering what is drawn.
const Multi = {
  unit: v => V.scale(1 / Math.max(1e-12, V.len(v)), v),
  // Simple black and white pictures, as rules for a place x (left to right) and y (bottom to top), both from −1 to 1.
  THINGS: {
    house: (x, y) => (Math.abs(x) < 0.62 && y < 0.15 && y > -0.85 && !(Math.abs(x) < 0.2 && y < -0.3)) || (y >= 0.15 && y - 0.15 < 0.8 * (1 - Math.abs(x) / 0.95)),
    boat: (x, y) => (y < -0.35 && y > -0.8 && Math.abs(x) < 0.9 + (y + 0.35) * 0.7) || (Math.abs(x + 0.08) < 0.08 && y >= -0.35 && y < 0.9) || (x > 0.08 && y > -0.2 && x < 0.8 * (0.9 - y) / 1.1),
    tree: (x, y) => Math.hypot(x, y - 0.3) < 0.6 || (Math.abs(x) < 0.14 && y < -0.2 && y > -0.9),
    fish: (x, y) => ((x + 0.2) / 0.65) ** 2 + (y / 0.45) ** 2 < 1 && Math.hypot(x + 0.5, y - 0.1) > 0.1 || (x > 0.35 && x < 0.95 && Math.abs(y) < (x - 0.3) * 0.85),
    cup: (x, y) => (Math.abs(x + 0.15) < 0.5 && Math.abs(y) < 0.6) || (x > 0.35 && Math.abs(Math.hypot(x - 0.4, y - 0.05) - 0.33) < 0.1),
    key: (x, y) => (Math.hypot(x + 0.5, y) < 0.4 && Math.hypot(x + 0.5, y) > 0.17) || (Math.abs(y) < 0.11 && x > -0.15 && x < 0.9) || (y < 0 && y > -0.4 && (Math.abs(x - 0.5) < 0.09 || Math.abs(x - 0.8) < 0.09)),
    sun: (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x) / (Math.PI / 4); return r < 0.45 || (r > 0.6 && r < 0.95 && Math.abs(a - Math.round(a)) < 0.22); },
    moon: (x, y) => Math.hypot(x, y) < 0.8 && Math.hypot(x - 0.4, y - 0.15) > 0.68,
  },
  thing: Stat.keep((name, n = 16) => Vision.make(n, (i, j) => { let s = 0; for (const a of [0.25, 0.75]) for (const b of [0.25, 0.75]) s += Multi.THINGS[name]((j + b) / n * 2 - 1, 1 - (i + a) / n * 2) ? 0.25 : 0; return s; })),

  // Every photo against every caption, as cosines between −1 and 1.
  table: (I, T) => I.map(a => T.map(b => V.dot(Multi.unit(a), Multi.unit(b)))),
  // The average surprise at the right caption for each photo, and at the right photo for each caption. heat is the temperature.
  pairLoss(S, heat) { const one = Q => Stat.mean(Q.map((q, i) => -Math.log(Math.max(1e-300, Learn.softmax(q.map(v => v / heat))[i])))); return (one(S) + one(M.T(S))) / 2; },
  // Two small encoders (one table each) learn to put a photo and its caption at the same place. Gives the similarities on fresh examples after every step.
  train(n, { steps = 120, heat = 0.1, rate = 0.12, seed = 3, noise = 0.35, k = 4 } = {}) {
    const r = Stat.rng(seed), make = (a, b, sd) => Sig.make(a, () => Sig.make(b, () => sd * Stat.gauss(r))), things = make(n, 4, 1).map(Multi.unit), P = make(10, 4, 1), Q = make(7, 4, 1), see = (R, z) => R.map(q => V.dot(q, z) + noise * Stat.gauss(r)), A = make(k, 10, 0.15), B = make(k, 7, 0.15), X = things.map(z => see(P, z)), Y = things.map(z => see(Q, z)), log = [];
    for (let t = 0; t <= steps; t++) {
      log.push(Multi.table(X.map(x => M.mul(A, x)), Y.map(y => M.mul(B, y))));
      const x = things.map(z => see(P, z)), y = things.map(z => see(Q, z)), a = x.map(v => M.mul(A, v)), b = y.map(v => M.mul(B, v)), S = Multi.table(a, b), row = S.map(q => Learn.softmax(q.map(v => v / heat))), col = M.T(M.T(S).map(q => Learn.softmax(q.map(v => v / heat))));
      const G = S.map((q, i) => q.map((_, j) => (row[i][j] + col[i][j] - 2 * (i === j)) / (2 * n * heat))), push = (W, own, other, input, g) => own.forEach((v, i) => { const u = Multi.unit(v), l = V.len(v), d = u.map((_, c) => other.reduce((s, o, j) => s + g(i, j) * Multi.unit(o)[c], 0)), e = V.dot(d, u); d.forEach((q, c) => input[i].forEach((p, m) => { W[c][m] -= rate * (q - e * u[c]) / l * p; })); });
      push(A, a, b, x, (i, j) => G[i][j]); push(B, b, a, y, (j, i) => G[i][j]);
    }
    return log;
  },
  // Chance to pick the right one out of 1 + others, if its score is ahead by `lead` spreads on average.
  pick(lead, others) { let s = 0; const h = 0.02; for (let x = -7; x < 7 + lead; x += h) s += Stat.pdf(x, lead) * Stat.below(x) ** others * h; return Math.min(1, s); },

  // Tiles: the nearest entry of a book, and a book made by k-means for points of any size.
  near(book, x) { let b = 0, d = Infinity; for (let k = 0; k < book.length; k++) { let q = 0; for (let j = 0; j < x.length; j++) q += (x[j] - book[k][j]) ** 2; if (q < d) { d = q; b = k; } } return b; },
  book(X, k, seed = 1, rounds = 12) {
    const r = Stat.rng(seed), C = [X[Math.floor(r() * X.length)].slice()], far = X.map(() => Infinity);
    while (C.length < k) { X.forEach((x, i) => { far[i] = Math.min(far[i], x.reduce((s, v, j) => s + (v - C.at(-1)[j]) ** 2, 0)); }); let u = r() * far.reduce((a, b) => a + b, 0), i = 0; while (i < X.length - 1 && (u -= far[i]) > 0) i++; C.push(X[i].slice()); }
    for (let t = 0; t < rounds; t++) { const S = C.map(c => c.map(() => 0)), n = C.map(() => 0); for (const x of X) { const g = Multi.near(C, x); n[g]++; for (let j = 0; j < x.length; j++) S[g][j] += x[j]; } C.forEach((c, i) => { if (n[i]) c.forEach((_, j) => { c[j] = S[i][j] / n[i]; }); }); }
    return C;
  },
  // Residual tiles: every book describes what the books before it have missed. Gives the picture after each level.
  levels(X, k, depth, seed = 1) { const out = []; let rest = X.map(x => x.slice()), sum = X.map(x => x.map(() => 0)); for (let l = 0; l < depth; l++) { const C = Multi.book(rest, k, seed + l), g = rest.map(x => Multi.near(C, x)); sum = sum.map((s, i) => V.add(s, C[g[i]])); rest = X.map((x, i) => V.sub(x, sum[i])); out.push(sum); } return out; },
  // Cut a grey picture into blocks of b by b pixels and put it together again.
  cut: (A, b) => Sig.make((A.length / b) * (A[0].length / b), q => { const w = A[0].length / b, r = Math.floor(q / w), c = q % w; return Sig.make(b * b, i => A[r * b + Math.floor(i / b)][c * b + i % b]); }),
  glue: (X, b, w) => Vision.make(X.length / w * b, (i, j) => X[Math.floor(i / b) * w + Math.floor(j / b)][(i % b) * b + j % b], w * b),

  // A line of numbers x follows a mix of bells. The slope of its log density, for a list of [share, middle, spread].
  dense: (B, x) => B.reduce((s, [p, m, d]) => s + p * Stat.pdf(x, m, d), 0),
  // How far apart are two clouds, seen only through their middle and their spread (Fréchet distance)? m is a point, S a 2 by 2 table.
  apart(a, b) { const Q = M.mul(a.S, b.S), t = Math.sqrt(Math.max(0, M.trace(Q) + 2 * Math.sqrt(Math.max(0, M.det(Q))))); return V.len(V.sub(a.m, b.m)) ** 2 + M.trace(a.S) + M.trace(b.S) - 2 * t; },
  // Middle and spread of points in the plane.
  bell(X) { const m = [0, 1].map(j => Stat.mean(X.map(x => x[j]))), c = (i, j) => Stat.mean(X.map(x => (x[i] - m[i]) * (x[j] - m[j]))); return { m, S: [[c(0, 0), c(0, 1)], [c(0, 1), c(1, 1)]] }; },
  // A secret pattern of small ups and downs, and how clearly it is found again (in spreads of pure chance).
  secret: Stat.keep((n, seed) => { const r = Stat.rng(seed); return Vision.make(n, () => (r() < 0.5 ? -1 : 1)); }),
  found(A, W) { const a = A.flat(), w = W.flat(), n = a.length, d = a.map((v, i) => v - (a[i - 1] ?? v)), e = w.map((v, i) => v - (w[i - 1] ?? v)); return V.dot(d, e) / Math.sqrt(Math.max(1e-9, V.dot(d, d) * V.dot(e, e))) * Math.sqrt(n); },
  // Which token may look at which? kinds is a list such as ['t', 't', 'p', 'p', 't']. Neighbouring p tokens belong to one picture.
  looks(kinds, how) { const block = []; kinds.forEach((k, i) => block.push(i && k === 'p' && kinds[i - 1] === 'p' ? block[i - 1] : i)); return kinds.map((k, i) => kinds.map((_, j) => +(j <= i || how === 'all' || (how === 'mixed' && k === 'p' && block[j] === block[i])))); },
  // Chance that the majority of n answers is right if each one is right with chance p. n is odd.
  most(p, n) { let s = 0; for (let k = (n + 1) / 2; k <= n; k++) s += Math.exp(Stat.lgamma(n + 1) - Stat.lgamma(k + 1) - Stat.lgamma(n - k + 1) + k * Math.log(Math.max(1e-300, p)) + (n - k) * Math.log(Math.max(1e-300, 1 - p))); return Math.min(1, s); },
};
// A thing drawn in one colour, in the middle of x, y.
const icon = (id, x, y, size, name, col = 'ink', more) => heat(id, Multi.thing(name), [x - size / 2, x + size / 2, y - size / 2, y + size / 2], col, more);
if (typeof module !== 'undefined') module.exports = { Multi };
