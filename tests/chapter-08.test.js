// Runs every step of chapter 8 and checks the picture methods behind it against answers worked out by hand or in another way.
const A = require('assert'), { V, M, Stat, Learn, Vision, lessons } = require('./lessons.js')('chapter-08');
const near = (a, b, e = 1e-9, m) => A(Math.abs(a - b) <= e, `${m || ''} ${a} is not ${b}`), nearAll = (a, b, e, m) => { A.strictEqual(a.flat(3).length, b.flat(3).length); a.flat(3).forEach((x, i) => near(x, b.flat(3)[i], e, m)); }, R = Stat.rng(5), noise = (n, w = n) => Vision.make(n, () => R(), w);

// Filters: a sum worked out by hand, sizes from the formula against real runs, and a blur that keeps the brightness of a flat picture.
nearAll(Vision.conv([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 0], [0, 1]]), [[6, 8], [12, 14]]);
for (const k of [1, 3, 5]) for (const stride of [1, 2, 3]) for (const pad of [0, 1, 2]) for (const dil of [1, 2]) { const out = Vision.conv(noise(11), noise(k), { stride, pad, dil }), n = Vision.size(11, k, stride, pad, dil); A.strictEqual(out.length, Math.max(0, n)); if (n > 0) A.strictEqual(out[0].length, n); }
near(Vision.bell(1.3).reduce((a, b) => a + b, 0), 1); nearAll(Vision.blur(Vision.make(9, () => 0.4), 1), Vision.make(9, () => 0.4), 1e-12);
nearAll(Vision.median([[1, 1, 1], [1, 9, 1], [1, 1, 1]], 3), [[1, 1, 1], [1, 1, 1], [1, 1, 1]]); nearAll(Vision.pool([[1, 2, 0, 0], [3, 4, 0, 8]], 2, 'max'), [[4, 8]]); nearAll(Vision.pool([[1, 2, 0, 0], [3, 4, 0, 8]], 2, 'mean'), [[2.5, 2]]);
{ const ramp = Vision.make(9, (i, j) => 0.1 * j), s = Vision.slopes(ramp); near(s.x[4][4], 0.8); near(s.y[4][4], 0); }
// Canny: weak pixels live only if a chain leads to a strong one.
nearAll(Vision.follow([[5, 2, 2, 0, 2]], 1, 4).out, [[1, 1, 1, 0, 0]]);
// Waves: back and forth changes nothing, and the energy is the same on both sides.
{ const P = noise(16), W = Vision.waves(P); nearAll(W.back(W.re, W.im), P, 1e-10); near(W.re.flat().reduce((t, x, i) => t + x * x + W.im.flat()[i] ** 2, 0) / 256, P.flat().reduce((t, x) => t + x * x, 0), 1e-8); }
// Otsu against the direct definition: variance between the groups.
{ const c = [4, 9, 2, 0, 1, 7, 5], all = 28, list = c.flatMap((n, i) => Array(n).fill(i)), mean = v => v.reduce((a, b) => a + b, 0) / v.length; for (let t = 1; t < 7; t++) { const a = list.filter(x => x < t), b = list.filter(x => x >= t); near(Vision.gap(c, t), a.length / all * (mean(a) - mean(list)) ** 2 + b.length / all * (mean(b) - mean(list)) ** 2, 1e-12); } }
// Colours survive the way there and back.
for (let i = 0; i < 200; i++) { const c = [R(), R(), R()]; nearAll(Vision.fromHsv(Vision.hsv(c)), c, 1e-12); nearAll(Vision.fromYcc(Vision.ycc(c)), c, 1e-12); } nearAll(Vision.hsv([1, 0.5, 0]), [30, 1, 1]);

// Boxes. IoU by hand and by counting small squares, then clean-up, matching and average precision on examples worked out on paper.
near(Vision.iou([0, 0, 2, 2], [1, 1, 3, 3]), 1 / 7); near(Vision.iou([0, 0, 1, 1], [2, 2, 3, 3]), 0); near(Vision.iou([0, 0, 0, 0], [0, 0, 0, 0]), 0);
for (let t = 0; t < 20; t++) { const box = () => { const v = Array.from({ length: 4 }, () => Math.floor(R() * 20)); return [Math.min(v[0], v[2]), Math.min(v[1], v[3]), Math.max(v[0], v[2]) + 1, Math.max(v[1], v[3]) + 1]; }, a = box(), b = box(), on = (q, x, y) => x >= q[0] && x < q[2] && y >= q[1] && y < q[3]; let i = 0, u = 0; for (let x = 0; x < 22; x++) for (let y = 0; y < 22; y++) { i += on(a, x, y) && on(b, x, y); u += on(a, x, y) || on(b, x, y); } near(Vision.iou(a, b), i / u, 1e-12); }
A.strictEqual(JSON.stringify(Vision.nms([[50, 60, 150, 160], [55, 65, 155, 165], [52, 58, 148, 158], [200, 100, 300, 200], [205, 105, 305, 205]], [0.95, 0.8, 0.7, 0.9, 0.6], 0.5).filter(r => r[1]).map(r => r[0])), '[0,3]');
A.strictEqual(Vision.match([[0, 0, 2, 2], [0, 0, 2, 2.2]], [0.5, 0.9], [[0, 0, 2, 2]], 0.5).map(m => m.ok).join(), 'true,false', 'an object counts only once');
near(Vision.curve([1, 0, 1], 2).ap, 0.5 + 0.5 * 2 / 3); near(Vision.curve([1, 1, 0, 1, 1, 0, 0, 1, 0, 1], 6).ap, (1 + 1 + 0.8 + 0.8 + 0.625 + 0.6) / 6);
for (let t = 0; t < 10; t++) { const C = noise(3, 4); let best = Infinity; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (a !== b && b !== c && a !== c) best = Math.min(best, C[0][a] + C[1][b] + C[2][c]); near(Vision.assign(C).sum, best, 1e-12); }

// The small network: slopes against finite differences, and it learns three shapes that it has not seen.
// The bias is moved away from 0 first, because empty pixels would sit exactly on the bend of the ReLU, where the slope is not defined.
{ const N = Vision.cnn(4, 3, 2); N.W.b.fill(0.03); const r = Stat.rng(3), X = [0, 1, 2, 0].map(k => Vision.shape(k, r).flat()), y = [0, 1, 2, 0], { g } = N.slopes(X, y); for (const n in N.W) for (const i of [0, Math.floor(N.W[n].length / 2), N.W[n].length - 1]) { const w = N.W[n][i], h = 1e-5; N.W[n][i] = w + h; const a = N.slopes(X, y).loss; N.W[n][i] = w - h; const b = N.slopes(X, y).loss; N.W[n][i] = w; near(g[n][i], (a - b) / 2 / h, 1e-7, 'slope of ' + n); }
  for (let k = 0; k < 120; k++) { const q = Array.from({ length: 12 }, (_, i) => i % 3); N.step(q.map(c => Vision.shape(c, r).flat()), q, 0.02); } let ok = 0; for (let i = 0; i < 150; i++) ok += Learn.best(N.run(Vision.shape(i % 3, r).flat()).z) === i % 3; A(ok > 140, `the network gets ${ok} of 150`); }

// What the lessons claim, read from their own rows and pictures.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), rows = (id, name, s) => { const l = L[id], p = l.steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return Object.fromEntries(p.rows({ ...l.state, ...s }).map(r => [r[0], r[1]])); };
near(rows('detection', 'Average precision', { det: 'b', seen: 10 })['Average precision'], 0.6); near(rows('detection', 'Hard cases first', { gamma: 0 })['All the water'], 1000 * -Math.log(0.95));
A.strictEqual(rows('detection', 'Too many boxes', { checks: 8, most: 0.1 }).Kept, '<b>2</b>', 'a low limit loses a real boat');
near(rows('transformers', 'Places', { mix: 9, where: 'no' })['Answer changes by'], 0, 1e-12); near(rows('transformers', 'Forger', { place: 1.3, wide: 0.45, both: 'yes' })['Detective is right'], 0.5, 1e-9);
near(rows('transformers', 'Add noise', { t: 1000 }).Picture ** 2 + rows('transformers', 'Add noise', { t: 1000 }).Noise ** 2, 1, 1e-12);
for (const want of ['boat', 'sun']) { A(rows('transformers', 'Guidance', { want, pull: 1 })[`Lands on the ${want}`] > 0.97); A(rows('transformers', 'Guidance', { want, pull: 8 })['Outline covered'] < rows('transformers', 'Guidance', { want, pull: 1 })['Outline covered'] - 0.3); }
A(rows('transformers', 'Small space', { code: 32 }).Error < rows('transformers', 'Small space', { code: 4 }).Error);
for (const [angle, thick] of [[-9, 4], [2, 0], [10, 6], [0, 1]]) near(Object.values(rows('space', 'Rays', { angle, thick })).reduce((a, b) => a + b, 0), 1, 1e-9, 'shares of a ray');
for (const [plot, how, bad] of [['pass', 'near', 1], ['pass', 'ahead', 0], ['pass', 'looks', 0], ['turn', 'near', 0], ['turn', 'ahead', 1], ['turn', 'looks', 0]]) A.strictEqual(rows('space', 'Who is who', { plot, how, clock: 12 }).Names, bad ? '<b>swapped</b>' : '<b>right</b>', `${plot}, ${how}`);
console.log('ok, picture methods');
