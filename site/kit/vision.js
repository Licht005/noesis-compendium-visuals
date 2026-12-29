// Computer vision helpers shared by the lessons. A grey picture is a matrix of numbers from 0 (black) to 1 (white), first row on top.
// A colour picture is a list of three such matrices: red, green and blue. Everything here returns something new.
const Vision = {
  make: (n, f, w = n) => Array.from({ length: n }, (_, i) => Array.from({ length: w }, (_, j) => f(i, j))),
  clip: x => Math.max(0, Math.min(1, x)),
  // The value at a place that may lie outside: 'copy' repeats the border, 'zero' gives 0.
  at: (A, i, j, edge = 'copy') => { const h = A.length, w = A[0].length; if (i >= 0 && j >= 0 && i < h && j < w) return A[i][j]; return edge === 'zero' ? 0 : A[i < 0 ? 0 : i < h ? i : h - 1][j < 0 ? 0 : j < w ? j : w - 1]; },
  grey: ([R, G, B]) => M.map(R, (r, i, j) => 0.299 * r + 0.587 * G[i][j] + 0.114 * B[i][j]),
  // The value between the pixels, mixed from the four nearest ones.
  between(A, y, x) { const i = Math.floor(y), j = Math.floor(x), a = y - i, b = x - j, g = (p, q) => Vision.at(A, p, q); return (1 - a) * ((1 - b) * g(i, j) + b * g(i, j + 1)) + a * ((1 - b) * g(i + 1, j) + b * g(i + 1, j + 1)); },

  // A sea with boats. x, y and size go from 0 to 1 and y is the waterline of a boat. Each pixel is the average of nine points, so edges look soft.
  // Gives the colours and, for every pixel, what it shows: 0 sky, 1 sea, 2 and up the boats, −1 the sun.
  sea(n, { boats = [{ x: 0.42, y: 0.74, s: 0.62 }], sun = [0.8, 0.2, 0.1], line = 0.62 } = {}) {
    const HULL = [0.3, 0.16, 0.12], hit = (p, b) => {
      const x = (p[0] - b.x) / b.s, y = (b.y - p[1]) / b.s;
      if (y >= 0.15 && y <= 0.9 && x >= 0 && x <= 0.5 * (0.9 - y) / 0.75) return b.col || [0.93, 0.36, 0.13];
      if (y >= 0.15 && y <= 0.75 && x <= -0.05 && x >= -0.05 - 0.36 * (0.75 - y) / 0.6) return [0.97, 0.94, 0.86];
      return y <= 0.1 && y >= -0.12 && x >= -0.5 + (0.1 - y) * 0.7 && x <= 0.55 - (0.1 - y) * 0.7 ? HULL : null;
    };
    const one = p => { for (let k = boats.length - 1; k >= 0; k--) { const c = hit(p, boats[k]); if (c) return [c, k + 2]; } if (sun && Math.hypot(p[0] - sun[0], p[1] - sun[1]) < sun[2]) return [[1, 0.86, 0.3], -1]; const d = (p[1] - line) / (1 - line); return d < 0 ? [[0.62 + 0.2 * p[1], 0.8 + 0.1 * p[1], 0.95], 0] : [[0.1, 0.36 - 0.12 * d, 0.6 - 0.14 * d], 1]; };
    const rgb = [0, 1, 2].map(() => Vision.make(n, () => 0)), what = Vision.make(n, () => 0);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { for (const a of [1, 3, 5]) for (const b of [1, 3, 5]) { const [c] = one([(j + b / 6) / n, (i + a / 6) / n]); for (let k = 0; k < 3; k++) rgb[k][i][j] += c[k] / 9; } what[i][j] = one([(j + 0.5) / n, (i + 0.5) / n])[1]; }
    return { rgb, what };
  },
  // The box around a boat, as [left, top, right, bottom].
  hull: b => [b.x - 0.5 * b.s, b.y - 0.9 * b.s, b.x + 0.55 * b.s, b.y + 0.12 * b.s],
  // Salt and pepper: a share p of the pixels becomes black or white. And soft noise on every pixel.
  salt: (A, p, seed) => { const r = Stat.rng(seed); return M.map(A, x => { const u = r(), v = r(); return u < p ? +(v < 0.5) : x; }); },
  grain: (A, sd, seed) => { const r = Stat.rng(seed); return M.map(A, x => x + sd * Stat.gauss(r)); },

  // Slide a small table of weights over a picture. This does not flip the weights, as in neural networks.
  conv(A, K, { stride = 1, pad = 0, dil = 1, edge = 'zero' } = {}) {
    const k = K.length, kw = K[0].length, H = Vision.size(A.length, k, stride, pad, dil), W = Vision.size(A[0].length, kw, stride, pad, dil); if (H < 1 || W < 1) return [];
    return Vision.make(H, (i, j) => { let s = 0; for (let a = 0; a < k; a++) for (let b = 0; b < kw; b++) if (K[a][b]) s += K[a][b] * Vision.at(A, i * stride - pad + a * dil, j * stride - pad + b * dil, edge); return s; }, W);
  },
  size: (n, k, stride = 1, pad = 0, dil = 1) => Math.floor((n + 2 * pad - dil * (k - 1) - 1) / stride) + 1,
  same: (A, K) => Vision.conv(A, K, { pad: (K.length - 1) / 2, edge: 'copy' }),
  bell(sd) { const r = Math.max(1, Math.ceil(3 * sd)), g = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sd * sd))), t = g.reduce((a, b) => a + b, 0); return g.map(x => x / t); },
  blur(A, sd) { if (sd < 0.05) return A; const g = Vision.bell(sd), r = (g.length - 1) / 2, go = X => M.map(X, (_, i, j) => g.reduce((s, w, k) => s + w * Vision.at(X, i, j + k - r), 0)); return M.T(go(M.T(go(A)))); },
  median: (A, k) => { const r = (k - 1) / 2; return M.map(A, (_, i, j) => { const v = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) v.push(Vision.at(A, i + a, j + b)); return v.sort((x, y) => x - y)[(v.length - 1) / 2]; }); },
  SOBEL: [[[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]],
  slopes: A => { const [x, y] = Vision.SOBEL.map(K => Vision.same(A, K)); return { x, y, size: M.map(x, (v, i, j) => Math.hypot(v, y[i][j])) }; },
  // Canny: keep the ridge of every edge, then strong pixels and the weak ones that touch them.
  ridge({ x, y, size }) { return M.map(size, (m, i, j) => { if (m < 1e-9) return 0; const a = Math.round(Math.atan2(y[i][j], x[i][j]) / (Math.PI / 4)), d = [[0, 1], [1, 1], [1, 0], [1, -1]][((a % 4) + 4) % 4], g = k => Vision.at(size, i + k * d[0], j + k * d[1], 'zero'); return m > g(1) - 1e-9 && m > g(-1) + 1e-9 ? m : 0; }); },
  follow(R, lo, hi) { const on = M.map(R, m => (m >= hi ? 2 : m >= lo && m > 0 ? 1 : 0)), out = M.map(R, () => 0), todo = []; on.forEach((r, i) => r.forEach((v, j) => { if (v === 2) { out[i][j] = 1; todo.push([i, j]); } })); while (todo.length) { const [i, j] = todo.pop(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (on[i + a]?.[j + b] && !out[i + a][j + b]) { out[i + a][j + b] = 1; todo.push([i + a, j + b]); } } return { on, out }; },

  // All waves of a square picture. The slowest is moved to the middle. back() turns waves into a picture again.
  waves(A) { const n = A.length, h = n / 2, dir = (re, im, sign) => { const R = Vision.make(n, () => 0), I = Vision.make(n, () => 0), c = [], s = []; for (let k = 0; k < n; k++) { c.push(Math.cos(2 * Math.PI * k / n)); s.push(sign * Math.sin(2 * Math.PI * k / n)); } for (let i = 0; i < n; i++) for (let u = 0; u < n; u++) { let a = 0, b = 0; for (let j = 0; j < n; j++) { const q = (u * j) % n; a += re[i][j] * c[q] - im[i][j] * s[q]; b += re[i][j] * s[q] + im[i][j] * c[q]; } R[u][i] = a; I[u][i] = b; } return [R, I]; };
    const [a, b] = dir(A, M.map(A, () => 0), -1), [re, im] = dir(a, b, -1), move = X => M.map(X, (_, i, j) => X[(i + h) % n][(j + h) % n]);
    return { re: move(re), im: move(im), back(re, im) { const [p, q] = dir(move(re), move(im), 1), [x] = dir(p, q, 1); return M.scale(1 / (n * n), x); } }; },

  counts: (A, bins) => { const c = Array(bins).fill(0); for (const x of A.flat()) c[Math.max(0, Math.min(bins - 1, Math.floor(x * bins)))]++; return c; },
  equalise: (A, bins = 64) => { const c = Vision.counts(A, bins), all = A.length * A[0].length; let t = 0; const up = c.map(n => (t += n) / all), low = up.find(u => u > 0); return M.map(A, x => (low === 1 ? x : (up[Math.max(0, Math.min(bins - 1, Math.floor(x * bins)))] - low) / (1 - low))); },
  // How well a threshold separates two groups: the spread between them. Otsu takes the best one.
  gap: (c, t) => { const all = c.reduce((a, b) => a + b, 0), part = (a, b) => { let n = 0, s = 0; for (let i = a; i < b; i++) { n += c[i]; s += c[i] * i; } return [n, n ? s / n : 0]; }, [n0, m0] = part(0, t), [n1, m1] = part(t, c.length); return n0 * n1 / all ** 2 * (m1 - m0) ** 2; },

  hsv: ([r, g, b]) => { const m = Math.max(r, g, b), d = m - Math.min(r, g, b), h = d < 1e-9 ? 0 : m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, m < 1e-9 ? 0 : d / m, m]; },
  fromHsv: ([h, s, v]) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }),
  ycc: ([r, g, b]) => { const y = 0.299 * r + 0.587 * g + 0.114 * b; return [y, (b - y) / 1.772, (r - y) / 1.402]; },
  fromYcc: ([y, cb, cr]) => { const r = y + 1.402 * cr, b = y + 1.772 * cb; return [r, (y - 0.299 * r - 0.114 * b) / 0.587, b]; },
  // Use f on the three colours of every pixel.
  each: (P, f) => { const out = P.map(A => M.map(A, () => 0)); P[0].forEach((r, i) => r.forEach((_, j) => f([P[0][i][j], P[1][i][j], P[2][i][j]], i, j).forEach((v, k) => { out[k][i][j] = v; }))); return out; },
  // Every block of k by k pixels gets its average, and the size stays the same. pool() makes the picture smaller.
  coarse: (A, k) => { const P = Vision.pool(A, k, 'mean'); return M.map(A, (_, i, j) => P[Math.min(P.length - 1, Math.floor(i / k))][Math.min(P[0].length - 1, Math.floor(j / k))]); },
  pool: (A, k, how = 'max') => Vision.make(Math.max(1, Math.floor(A.length / k)), (i, j) => { const v = []; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) v.push(Vision.at(A, i * k + a, j * k + b)); return how === 'max' ? Math.max(...v) : Stat.mean(v); }, Math.max(1, Math.floor(A[0].length / k))),

  // Boxes are [left, top, right, bottom].
  space: b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]),
  shared: (a, b) => Vision.space([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]),
  iou: (a, b) => { const i = Vision.shared(a, b), u = Vision.space(a) + Vision.space(b) - i; return u > 1e-12 ? i / u : 0; },
  // Keep the surest box, drop those that overlap it too much, and go on with the next. Gives [box, kept or not, which box dropped it].
  nms(boxes, scores, most) { const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]), kept = []; return order.map(i => { const by = kept.find(k => Vision.iou(boxes[k], boxes[i]) > most); if (by === undefined) kept.push(i); return [i, by === undefined, by]; }); },
  // Match boxes to true boxes, the surest first. Every true box counts only once. The list says true or false for each box in that order.
  match(boxes, scores, truth, need) { const used = new Set(), order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]); return order.map(i => { let best = -1, v = need - 1e-9; truth.forEach((t, k) => { const o = Vision.iou(boxes[i], t); if (!used.has(k) && o >= v) { v = o; best = k; } }); if (best >= 0) used.add(best); return { i, ok: best >= 0, truth: best }; }); },
  // Precision and recall after each box of that list, and the area under the smoothed curve.
  curve(hits, total) { let tp = 0; const P = hits.map((h, i) => { tp += +h; return [tp / total, tp / (i + 1)]; }), S = P.map(([r], i) => [r, Math.max(...P.slice(i).map(p => p[1]))]); let was = 0, ap = 0; for (const [r, p] of S) { ap += (r - was) * p; was = r; } return { raw: P, smooth: S, ap }; },
  // The cheapest way to give every row its own column, by trying all of them. For small tables only.
  assign(C) { const n = C.length, m = C[0].length; let best = null; const go = (i, used, sum, way) => { if (best && sum >= best.sum) return; if (i === n) { best = { sum, way }; return; } for (let j = 0; j < m; j++) if (!used.includes(j)) go(i + 1, [...used, j], sum + C[i][j], [...way, j]); }; go(0, [], 0, []); return best; },
  // Drawings of a circle, a cross and a triangle on 16 by 16 pixels, never twice the same.
  shape(kind, r) {
    const c = [8 + (r() - 0.5) * 2, 8 + (r() - 0.5) * 2], R = 4 + r() * 1.8, t = (r() - 0.5) * 0.5, w = 0.75 + r() * 0.5, go = (a, d = 1) => [c[0] + R * d * Math.cos(a + t), c[1] + R * d * Math.sin(a + t)], q = Math.PI / 4;
    const lines = kind === 0 ? null : kind === 1 ? [[go(q), go(5 * q)], [go(3 * q), go(7 * q)]] : [0, 1, 2].map(k => [go(-Math.PI / 2 + k * 2 * Math.PI / 3, 1.1), go(-Math.PI / 2 + (k + 1) * 2 * Math.PI / 3, 1.1)]), sx = 0.85 + r() * 0.3;
    const far = p => (lines ? Math.min(...lines.map(([a, b]) => { const d = V.sub(b, a), u = Math.max(0, Math.min(1, V.dot(V.sub(p, a), d) / V.dot(d, d))); return V.len(V.sub(p, V.add(a, V.scale(u, d)))); })) : Math.abs(Math.hypot((p[0] - c[0]) / sx, (p[1] - c[1]) * sx) - R));
    return Vision.make(16, (i, j) => Vision.clip(1.3 + w - 1.3 * far([j + 0.5, i + 0.5])));
  },
  // A small convolutional network for 16 by 16 pictures: `maps` filters of 5 by 5, ReLU, 2 by 2 max pooling and one layer of weights for the classes.
  cnn(maps, classes, seed) {
    const r = Stat.rng(seed), N = 16, k = 5, H = 12, P = 6, F = maps * P * P, rand = (n, s) => Float64Array.from({ length: n }, () => s * Stat.gauss(r)), W = { f: rand(maps * k * k, 0.2), b: new Float64Array(maps), w: rand(classes * F, 0.05), c: new Float64Array(classes) }, move = Object.fromEntries(Object.entries(W).map(([n, a]) => [n, new Float64Array(a.length)]));
    const run = x => {
      const h = new Float64Array(maps * H * H), p = new Float64Array(F), from = new Int32Array(F);
      for (let m = 0; m < maps; m++) { for (let i = 0; i < H; i++) for (let j = 0; j < H; j++) { let s = W.b[m]; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s += W.f[(m * k + a) * k + b] * x[(i + a) * N + j + b]; h[(m * H + i) * H + j] = Math.max(0, s); }
        for (let i = 0; i < P; i++) for (let j = 0; j < P; j++) { let best = -1, at = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const q = (m * H + 2 * i + a) * H + 2 * j + b; if (h[q] > best) { best = h[q]; at = q; } } const o = (m * P + i) * P + j; p[o] = best; from[o] = at; } }
      const z = Array.from({ length: classes }, (_, c) => { let s = W.c[c]; for (let i = 0; i < F; i++) s += W.w[c * F + i] * p[i]; return s; }); return { h, p, from, z, out: Learn.softmax(z) };
    };
    // Slopes of the average loss over a list of pictures.
    const slopes = (X, y) => {
      const g = Object.fromEntries(Object.entries(W).map(([n, a]) => [n, new Float64Array(a.length)])); let loss = 0;
      X.forEach((x, n) => { const o = run(x), e = o.out.map((v, c) => (v - +(c === y[n])) / X.length); loss -= Math.log(Math.max(1e-12, o.out[y[n]])) / X.length;
        e.forEach((d, c) => { g.c[c] += d; for (let i = 0; i < F; i++) g.w[c * F + i] += d * o.p[i]; });
        for (let i = 0; i < F; i++) { const q = o.from[i]; if (!(o.h[q] > 0)) continue; let d = 0; for (let c = 0; c < classes; c++) d += e[c] * W.w[c * F + i]; const m = Math.floor(q / (H * H)), a0 = Math.floor(q / H) % H, b0 = q % H; g.b[m] += d; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) g.f[(m * k + a) * k + b] += d * x[(a0 + a) * N + b0 + b]; } });
      return { g, loss };
    };
    return { W, run, slopes, maps, step(X, y, rate = 0.05) { const { g, loss } = slopes(X, y); for (const n in W) for (let i = 0; i < W[n].length; i++) { move[n][i] = 0.9 * move[n][i] - rate * g[n][i]; W[n][i] += move[n][i]; } return loss; },
      // Grad-CAM on the maps before pooling: which places spoke for class c?
      why(x, c) { const o = run(x), D = new Float64Array(maps * H * H); for (let i = 0; i < F; i++) D[o.from[i]] += W.w[c * F + i]; const al = Array.from({ length: maps }, (_, m) => { let s = 0; for (let q = 0; q < H * H; q++) s += D[m * H * H + q]; return s / (H * H); }); return Vision.make(H, (i, j) => Math.max(0, al.reduce((s, a, m) => s + a * o.h[(m * H + i) * H + j], 0))); } };
  },
};

// Things to draw. A picture is an item of type 'pixels' that hangs between three corners: top left, top right, bottom left.
// vals holds one entry per pixel: a grey value, [r, g, b] or null for nothing. With signed, blue stands for minus and orange for plus. With heat, larger numbers cover more.
const flatten = P => (Array.isArray(P[0][0]) ? P[0].flatMap((r, i) => r.map((_, j) => [P[0][i][j], P[1][i][j], P[2][i][j]])) : P.flat());
const photo = (id, x, y, size, P, more) => { const colour = Array.isArray(P[0][0]), A = colour ? P[0] : P, h = size * A.length / A[0].length; return { id, type: 'pixels', rows: A.length, cols: A[0].length, vals: flatten(P), col: 'q', to: 'k', pts: [[x - size / 2, y + h / 2], [x + size / 2, y + h / 2], [x - size / 2, y - h / 2]], ...more }; };
// Divide by the largest size, so that a map of slopes fits between −1 and 1.
const norm1 = A => { const m = Math.max(1e-9, ...A.flat().map(Math.abs)); return M.scale(1 / m, A); };
// The outline of a box given in picture coordinates (0 to 1, y down) on a photo at x, y.
const onPhoto = (x, y, size) => ([u, v]) => [x + (u - 0.5) * size, y + (0.5 - v) * size];
const frame = (id, [a, b, c, d], put, col, more) => path(id, [[a, b], [c, b], [c, d], [a, d], [a, b]].map(put), col, { w: 3, ...more });
// A box in space from its corner and its three sides, for layers of a network. Only the edges and three faces are drawn.
const brick = (id, [x, y, z], [w, d, h], col, more) => { const p = (a, b, c) => [x + a * w, y + b * d, z + c * h]; return [area(id + 'f', [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], col, more), area(id + 't', [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], col, more), area(id + 's', [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], col, more)]; };
if (typeof module !== 'undefined') module.exports = { Vision };
