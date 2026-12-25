// Runs every step of chapter 6 and checks the machine learning behind it. Values marked SciPy or scikit-learn were worked out there.
const A = require('assert'), { V, M, Stat, Learn, lessons } = require('./lessons.js')('chapter-06');
const close = (a, b, m, e = 1e-6) => A(V.near(a, b, e), m || `${a} is not ${b}`), lesson = id => lessons.find(l => l.id === id), step = (id, name) => { const p = lesson(id).steps.find(p => p.name === name); A(p, `${id} has no step ${name}`); return p; };
const rows = (id, name, change) => Object.fromEntries(step(id, name).rows({ ...lesson(id).state, ...change })), draw = (id, name, change) => step(id, name).draw({ ...lesson(id).state, ...change }), ok = (id, name, change) => step(id, name).try.ok({ ...lesson(id).state, ...change });

// Classical models on the half moons of the lesson.
const MOON = Learn.moons(40, 0.35, 4), NEW = Learn.moons(200, 0.35, 104);
{ // The support vector machine: the conditions that make it the best one, with C = 5 and γ = 0.5.
  const C = 5, m = Learn.svm(MOON, Learn.rbf(0.5), C, 60000); let sum = 0;
  MOON.X.forEach((x, i) => { const t = MOON.y[i] ? 1 : -1, margin = t * m.f(x); sum += t * m.a[i]; if (m.a[i] < 1e-6) A(margin > 1 - 1e-3); else if (m.a[i] > C - 1e-6) A(margin < 1 + 1e-3); else close(margin, 1, 'a point on the edge of the street', 1e-3); }); close(sum, 0);
}
{ // A tree of any depth puts every example into exactly one box, and a deep one learns all of them.
  for (const d of [1, 3, 6]) { const T = Learn.tree(MOON.X, MOON.y, d), L = Learn.leaves(T); A.equal(L.reduce((s, l) => s + l.n, 0), 80); for (const x of NEW.X) A.equal(L.filter(l => x.every((v, j) => v >= l.box[0][j] && v < l.box[1][j])).length, 1); }
  A.equal(Learn.share(MOON.X, MOON.y, x => Learn.ask(Learn.tree(MOON.X, MOON.y, 20), x)), 1); close([Learn.gini([1, 0]), Learn.gini([0.5, 0.5]), Learn.gini([0.7, 0.2, 0.1])], [0, 0.5, 0.46]);
}
{ // The drawing of a tree: every node once, parents midway above their two branches, and a trail that ends where the tree answers.
  const T = Learn.tree(MOON.X, MOON.y, 5), S = Learn.spots(T), get = id => S.find(n => n.id === id); A.equal(S.filter(n => !n.T.l).length, Learn.leaves(T).length); for (const n of S.filter(n => n.T.l)) close((get(n.id + 'l').x + get(n.id + 'r').x) / 2, n.x);
  for (const x of NEW.X) A.equal(get(Learn.trail(T, x).at(-1)).T.p, Learn.ask(T, x));
  // The fruit tree: 17 plums leave after one question, then one group of 4 is mixed, then none.
  close([0, 1, 2, 3].map(grown => +rows('classical', 'Grow a tree', { grown })['Fruits in mixed groups']), [40, 23, 4, 0]); for (let grown = 0; grown < 4; grown++) { const f = draw('classical', 'Grow a tree', { grown }).filter(i => /^f/.test(i.id)).flatMap(i => i.pts); A.equal(new Set(f.map(p => p.map(v => v.toFixed(3)).join())).size, 40, 'every fruit has its own place'); }
  // The cards of the forest show the same votes as the forest itself.
  for (const n of [1, 7, 60]) for (const fp of [[0.5, 0], [-2, 1], [2, 0.5]]) A.equal(draw('classical', 'Random forest', { n, fp, pic: 'tree' }).filter(i => /^t\d+c$/.test(i.id) && i.col === 'k').length, rows('classical', 'Random forest', { n, fp })['Votes for orange']);
}
{ // Boosting: the weights always add up to 1, and every new tree is wrong on less than half of the weight.
  const B = Learn.boost(MOON, 20); for (const h of B) { close(h.w.reduce((a, b) => a + b, 0), 1); A(h.err < 0.5); close(h.a, Math.log((1 - h.err) / h.err) / 2); }
}
{ // k-means never gets worse, EM never fits worse, and the silhouette by hand for four points on a line.
  const X = Learn.blobs([[-2, 1.2], [1.9, 1.7], [0.3, -1.9]], 16, 0.62, 8).X, w = Learn.kmeans(X, [[-0.5, -1.5], [-0.5, -3], [0.5, 0]]); for (let i = 1; i < w.length; i++) A(w[i].cost <= w[i - 1].cost + 1e-9); close(w.at(-1).cost, 32.20245625, 'k-means, scikit-learn');
  let G = [[-1.6, 1.4], [1.6, -1.4]].map(m => ({ w: 0.5, m, S: [[1, 0], [0, 1]] })), was = -Infinity; for (let i = 0; i < 20; i++) { const l = X.reduce((s, x) => s + Math.log(Learn.parts(G, x).t), 0); A(l > was - 1e-3); was = l; G = Learn.em(X, G); }
  close(Learn.silhouette([[0, 0], [1, 0], [5, 0], [6, 0]], [0, 0, 1, 1]), (4.5 / 5.5 + 3.5 / 4.5) / 2);
}

// Learning with gradients.
close(rows('gradient', 'A line', { w: 0.65, b: 0.3 }).Loss, 0.18375, 'the loss of a line', 0.002); close(Learn.fit([0, 1, 2], [1, 3, 5], 1), [1, 2]); A.equal(Learn.fit([1, 1, 1], [1, 2, 3], 1), null);
close([Learn.logLoss(0, 1), Learn.logLoss(2, 1), Learn.logLoss(2, 0), Learn.logLoss(-800, 1)], [Math.LN2, Math.log(1 + Math.exp(-2)), Math.log(1 + Math.exp(2)), 800]); close(Learn.softmax([1000, 1000]), [0.5, 0.5]);
{ // The first step of Adam has the size of the learning rate. Lion always takes steps of that size.
  for (const opt of ['adam', 'lion']) { const p = draw('gradient', 'Optimisers', { opt, rt: 0.1, lp: 1 }).find(i => i.id === 'b').pts; close(V.sub(p[0], p[1]), [-0.1, 0.1], opt, 1e-6); }
  const plain = draw('gradient', 'Optimisers', { rt: 0.1, lp: 10 }).find(i => i.id === 'a').pts.at(-1); close(plain, [-4 * 0.97 ** 10, 1.6 * 0.7 ** 10]);
}
{ // The closest affordable weights: nothing on the edge of the budget comes closer.
  for (const pen of ['l1', 'l2']) for (const ideal of [[2, 0.5], [-1, 2.5], [3, 3], [0.2, 0.1]]) { const b = draw('gradient', 'Penalties', { pen, ideal, bud: 1.2 }).find(i => i.id === 'b').pts[0], far = V.len(V.sub(b, ideal)); for (let a = 0; a < 360; a++) { const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], p = V.scale(1.2 / (pen === 'l1' ? Math.abs(u[0]) + Math.abs(u[1]) : 1), u); A(V.len(V.sub(p, ideal)) >= far - 1e-9); } }
}
{ // Precision and recall at a cut no mail can miss: everything goes to the bin.
  const r = rows('gradient', 'Where to cut', { cut: 0 }); close([r.Precision, r.Recall, r.F1], [1 / 3, 1, 0.5]);
}
for (let cvd = 1; cvd < 9; cvd++) { const seen = new Set(); for (let fo = 1; fo < 6; fo++) { const o = draw('gradient', 'Cross-validation', { cvd, fo }).find(i => i.id === 'out').pts; A.equal(o.length, 4); o.forEach(p => seen.add(p[0])); } A.equal(seen.size, 20, 'every point is a test point once'); }

// Deep learning: slopes against tiny changes of every weight, for every bend.
for (const act of Object.keys(Learn.bends)) {
  const net = Learn.net([2, 4, 3, 1], 3), h = 1e-6;
  net.forEach((L, l) => { L.b = L.b.map((b, j) => b + 0.05 * (j + 1) * (l % 2 ? -1 : 1)); }); // with all b at 0 a dead layer sits exactly on the corner of ReLU, where no slope exists
  const { g } = Learn.slopes(net, MOON.X, MOON.y, act);
  net.forEach((L, l) => { for (const [list, own] of [...L.W.map((w, i) => [w, g[l].W[i]]), [L.b, g[l].b]]) list.forEach((w, j) => { list[j] = w + h; const a = Learn.slopes(net, MOON.X, MOON.y, act).loss; list[j] = w - h; const b = Learn.slopes(net, MOON.X, MOON.y, act).loss; list[j] = w; close((a - b) / (2 * h), own[j], `${act}, layer ${l}`, 1e-7); }); });
}
{ const r = rows('deep-learning', 'Backpropagation', { w1: 0.5, w2: 1, stage: 8 }); close([r['Slope for w₁'], r['Slope for w₂']], [-4, -2]); }
for (const pad of ['0', '1']) for (const stride of ['1', '2']) { const n = Math.floor((6 + 2 * pad - 3) / stride) + 1; A.equal(rows('deep-learning', 'Convolution', { pad, stride })['Size of the result'], `${n} × ${n}`); }
close(rows('deep-learning', 'Variational', { mu: 0, sig: 1 })['KL divergence'], 0); close(rows('deep-learning', 'Variational', { mu: 1, sig: 2 })['KL divergence'], (1 + 4 - 1 - Math.log(4)) / 2);
A(!ok('deep-learning', 'Vanishing slopes', { skip: 'no' }));

{ // The small pictures in the network differ from neuron to neuron, and none of them holds a hole.
  for (const units of [1, 3, 6]) { const f = draw('deep-learning', 'A network learns', { units, ep: 40, pic: 'model' }).filter(i => i.type === 'field'); A.equal(f.length, units + 1); A.equal(new Set(f.map(i => i.vals.slice(0, 200).map(v => v.toFixed(2)).join())).size, units + 1); for (const i of f) A(i.vals.every(v => v >= 0 && v <= 1)); }
}
// Reinforcement learning: the best values obey the Bellman equation, checked by walking the shortest way.
{ const start = k => rows('reinforcement-learning', 'Value iteration', { k, slip: 0 })['Value of the start'], byHand = -[0, 1, 2, 3, 4, 5].reduce((s, i) => s + 0.9 ** i, 0) + 10 * 0.9 ** 6; close(start(40), byHand); close(start(7), byHand); A(start(6) < start(7)); }
for (const eps of [0.1, 0.5]) A(rows('reinforcement-learning', 'Explore', { eps })['Average of 200 robots'] < 0.8);
{ const m = [1, 0, 0, 0, 0, 0, 0, 1], t = step('reinforcement-learning', 'Learn from the group').table({ ...lesson('reinforcement-learning').state, mark: m }).items; A.equal(t.find(i => i.id === 'b0').text, '1.7'); A.equal(t.find(i => i.id === 'b1').text, '−0.6'); }
close(rows('reinforcement-learning', 'Human feedback', { dw: 1, dl: -1 }).Loss, Math.log(1 + Math.exp(-2)));

// Many machines.
{ // After six steps of the ring every GPU holds the sum of each column.
  const at = turn5 => step('distributed', 'Ring').table({ ...lesson('distributed').state, turn5 }).items, cell = (t, i, j) => +t.find(c => c.id === `r${i}${j}`).text, a = at(0), b = at(6);
  for (let j = 0; j < 4; j++) { const sum = [0, 1, 2, 3].reduce((s, i) => s + cell(a, i, j), 0); for (let i = 0; i < 4; i++) A.equal(cell(b, i, j), sum); }
}
{ // Rounding to fewer bits: Math.fround is exactly FP32. The others are known values.
  const text = num => draw('distributed', 'Fewer bits', { num }).filter(i => i.type === 'text').map(i => i.text.split(': ')[1]); A.deepEqual(text(2), ['100', '100', '100', '96'], 'FP8 has only 96 and 104 around 100, and halfway the even one wins'); A.equal(text(3)[3], 'too large'); A.equal(text(5)[2], 'too large'); A.equal(text(-8)[2], '0, lost');
}
{ const s = { ...lesson('distributed').state, size: 7 }; close(step('distributed', 'Memory').rows(s).find(r => r[0] === 'Together')[1], 112, 'the example of the original'); }
for (const zero of ['0', '1', '2', '3']) close(rows('distributed', 'Share the memory', { zero, crew: 1 })['Per GPU'], 320);
for (let parts = 2; parts < 9; parts++) for (let micro = 1; micro < 17; micro++) { // no GPU does two things at once
  const d = draw('distributed', 'Assembly line', { parts, micro }), jobs = d.filter(i => /^[fb]\d+\./.test(i.id)); A.equal(jobs.length, 2 * parts * micro); A.equal(new Set(jobs.map(j => j.pts[0].map(v => v.toFixed(4)).join())).size, jobs.length);
}
