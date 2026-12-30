// Checks the NeuroAI chapter: every step of its lessons, the tools behind them, and what the lessons claim.
const A = require('assert'), { V, M, Stat, Sig, Learn, Neuro, lessons } = require('./lessons.js')('chapter-12');
const near = (a, b, e = 1e-9, m = '') => A(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), r = Stat.rng(5), make = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// The leaky cell: no spike below 1.5 nA, and the formula for the rate agrees with counting in tiny steps.
A.strictEqual(Neuro.fire(() => 1.5, 2000).spikes.length, 0); A.strictEqual(Neuro.rate(1.5), 0); A.strictEqual(Neuro.first(1.5), Infinity);
for (const I of [1.6, 2, 3, 4]) { const ms = 20000, { spikes } = Neuro.fire(() => I, ms, { dt: 0.02 }); near(spikes.length / ms * 1000, Neuro.rate(I), 0.02 * Neuro.rate(I), 'rate at ' + I); near(spikes[0], Neuro.first(I), 0.1, 'first spike at ' + I); }
// Cells that vote find the angle exactly without noise, and more of them do better with it.
for (let a = 0; a < 6.2; a += 0.3) { const [x, y] = Neuro.vote(Neuro.crowd(12, a, r)); near(Neuro.apart(Math.atan2(y, x), a), 0, 1e-9); }
{ const off = n => Stat.mean(make(400, () => { const a = 6.28 * r(), [x, y] = Neuro.vote(Neuro.crowd(n, a, r, 8)); return Neuro.apart(Math.atan2(y, x), a); })); A(off(64) < off(8) / 2); }
near(Neuro.apart(0.1, 2 * Math.PI - 0.1), 0.2);
// Few pieces: with pieces at right angles the answer is each amount, made smaller by the price.
Neuro.sparse([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [2, -0.3, 1], 0.5).a.forEach((v, i) => near(v, [1.5, 0, 0.5][i], 1e-3));

// A grid fires at its centre and one gap further on, in six directions. Pitch and place undo each other.
for (let k = 0; k < 6; k++) { const t = Math.PI / 6 + k * Math.PI / 3; near(Neuro.grid([0.6 * Math.cos(t), 0.6 * Math.sin(t)], 0.6), 1, 1e-9); }
for (const f of [100, 440, 5000]) near(Neuro.pitchAt(Neuro.placeOf(f)), f, 1e-6);

// Ridge: the slope of its own loss is zero there.
{ const X = Neuro.table(20, 4, r), Y = Neuro.table(20, 2, r), W = Neuro.ridge(X, Y, 3), E = M.mul(X, W).map((q, i) => V.sub(q, Y[i])), G = M.mul(M.T(X), E); G.forEach((g, i) => g.forEach((v, j) => near(v + 3 * W[i][j], 0, 1e-8))); }
// Measures of likeness: a turn and a new size change nothing, another cloud does. Only CCA forgives any stretch.
{ const X = Neuro.table(30, 3, r), Q = Neuro.onto(Neuro.table(9, 3, r), Neuro.table(9, 3, r)), Y = M.mul(X, Q).map(q => V.scale(2, q)), Z = X.map(q => [5 * q[0] + q[1], q[1], 0.2 * q[2]]), N = Neuro.table(30, 3, r);
  M.mul(M.T(Q), Q).forEach((q, i) => q.forEach((v, j) => near(v, +(i === j), 1e-8)));
  for (const f of ['rsa', 'cka', 'procrustes', 'cca']) { near(Neuro[f](X, Y), 1, 1e-6, f); A(Neuro[f](X, N) < 0.6, f); } near(Neuro.cca(X, Z), 1, 1e-6); A(Neuro.cka(X, Z) < 0.95 && Neuro.procrustes(X, Z) < 0.95);
  M.mul(X, Neuro.onto(X, Y)).forEach((q, i) => q.forEach((v, j) => near(2 * v, Y[i][j], 1e-6))); }

// Oja's rule ends at length 1 on the long direction, Hebb's grows without end.
{ let w = [0.3, -0.7], h = w.slice(); for (let i = 0; i < 4000; i++) { const a = 2 * Stat.gauss(r), b = 0.5 * Stat.gauss(r), x = [0.8 * a - 0.6 * b, 0.6 * a + 0.8 * b]; w = Neuro.oja(w, x, 0.01); if (i < 300) h = Neuro.hebb(h, x, 0.05); } near(V.len(w), 1, 0.05); A(Math.abs(V.dot(w, [0.8, 0.6])) > 0.99); A(V.len(h) > 1000); }
near(Neuro.timing(17), Math.exp(-1)); near(Neuro.timing(-17), -0.8 * Math.exp(-1)); near(Neuro.timing(0), 0);
{ const X = make(40, i => { const a = i * 0.157 * 2, q = i % 2 ? 0.7 : 1.8; return [q * Math.cos(a), q * Math.sin(a), 1]; }), y = make(40, i => i % 2); const f = Neuro.learn(X, y, 'fixed', { steps: 600 }); A(f.at(-1).loss < f[0].loss / 2 && f.at(-1).angle < f[0].angle); A(Neuro.learn(X, y, 'same', { steps: 600 }).at(-1).loss < 0.35); }
{ const q = Neuro.ask([[1, 0], [0, 1]], [1, 0], 1); near(q.p[0], Math.E / (Math.E + 1)); near(q.out[0] + q.out[1], 1); }
// The filter: with a hidden number that stands still it gives the plain average, and it beats the raw readings on a slow walk.
{ const y = make(50, () => 3 + Stat.gauss(r)), v = Neuro.follow(y, 0, 1).at(-1); near(v, y.reduce((a, b) => a + b, 0) / 51, 1e-9); let x = 0; const X = make(3000, () => (x += 0.1 * Stat.gauss(r))), Y = X.map(v => v + Stat.gauss(r)), F = Neuro.follow(Y, 0.1, 1), ms = L => Stat.mean(L.map((v, i) => (v - X[i]) ** 2)); A(ms(F) < 0.15 * ms(Y)); for (const j of [0.02, 0.5]) A(ms(F) < ms(Neuro.follow(Y, j, 1))); }
console.log('ok, tools of the brain');

// What the lessons claim, read from their own rows and tasks.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), step = (id, name) => { const p = L[id].steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return p; }, rows = (id, name, s) => Object.fromEntries(step(id, name).rows({ ...L[id].state, ...s }).map(q => [q[0], q[1]])), bare = t => String(t).replace(/<[^>]*>/g, ''), ok = (id, name, s) => step(id, name).try.ok({ ...L[id].state, ...s });
{ const n = I => rows('spikes', 'A leaky bucket', { cur: I })['Spikes in 200 ms']; A.strictEqual(+n(1.5), 0); A(+n(2.2) > 5); }
// The line for spikes: too near gives false alarms, too far misses spikes, and only a middle part does neither.
{ const q = k => rows('bci', 'Draw the line', { limit: k }); A(+q(1.5)['False alarms'] > 10); A(+bare(q(7)['Real spikes found']).split(' ')[0] < 5); const good = make(71, i => 1 + i / 10).filter(k => ok('bci', 'Draw the line', { limit: k })); A(good.length > 3 && good[0] > 2.5 && good.at(-1) < 5.5); }
{ const f = (above) => rows('bci', 'Through the wall', { above })['Dip between the hills']; A(f(-1.3) > 95 && f(0) > 50 && f(1.1) === 0); }
A(rows('bci', 'Who was that?', { groups: 3, hiss: 0.1 })['Belongs to the right cell'] > 95);
{ const f = jump => rows('bci', 'A calm hand', { jump })['Mistake, filtered'], raw = rows('bci', 'A calm hand', {})['Mistake, raw']; A(f(0.22) < 0.6 * raw); A(f(0.02) > f(0.22)); near(f(1), raw); }
A(rows('bci', 'The needles moved', { drift: 0, undo: 0 })['The old decoder works'] > 95); A(rows('bci', 'The needles moved', { drift: 40, undo: 0 })['The old decoder works'] < 5);
for (const drift of [10, 30, 50, 60]) { const s = { ...L.bci.state, drift }; A(rows('bci', 'The needles moved', { drift, ...step('bci', 'The needles moved').controls.find(c => c.type === 'button').run(s) })['The old decoder works'] > 97); }
for (let v = 1.5; v <= 5; v += 0.5) A.strictEqual(bare(rows('bci', 'Feel the cup', { touch: 'yes', speed: v })['The cup is']), 'held', 'speed ' + v); A.strictEqual(bare(rows('bci', 'Feel the cup', { touch: 'no', speed: 4 })['The cup is']), 'crushed');
A(!ok('bci', 'Help from language', { trust: 0 }) && ok('bci', 'Help from language', { trust: 0.25 }));
for (const lag of [150, 200]) A.strictEqual(bare(rows('ideas', 'Easy is hard', { gain: 40, lag })['After five seconds']), 'it fell'); A.strictEqual(bare(rows('ideas', 'Easy is hard', { gain: 40, lag: 40 })['After five seconds']), 'it stands'); A(bare(rows('ideas', 'Easy is hard', { gain: 15, lag: 200 })['After five seconds']) !== 'it fell');
{ const q = rows('ideas', 'A full head', { stored: 38 }); near(q['Old kind, recalled'], 0); near(q['New kind, recalled'], 100); }
console.log('ok, claims of the lessons');
