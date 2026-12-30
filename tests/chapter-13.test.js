// Checks the chapter on pictures, words and sound: every step of its lessons, the tools behind them, and what the lessons claim.
const A = require('assert'), { V, M, Stat, Sig, Learn, Multi, lessons } = require('./lessons.js')('chapter-13');
const near = (a, b, e = 1e-9, m = '') => A(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), r = Stat.rng(5), make = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// Pairs: with n equal scores the surprise is log n, and training brings the partners together.
near(Multi.pairLoss(make(5, () => make(5, () => 0.3)), 0.1), Math.log(5)); A(Multi.pairLoss([[1, -1], [-1, 1]], 0.1) < 1e-6);
{ const T = Multi.train(6), good = S => S.filter((q, i) => q.indexOf(Math.max(...q)) === i).length; A.strictEqual(good(T.at(-1)), 6); A(Multi.pairLoss(T.at(-1), 0.1) < Multi.pairLoss(T[0], 0.1) / 5); }
near(Multi.pick(0, 1), 0.5, 1e-3); near(Multi.pick(0, 9), 0.1, 1e-3); near(Multi.pick(1, 1), Stat.below(1 / Math.SQRT2), 1e-3);

// Tiles: cutting and gluing undo each other, the nearest tile is the nearest, and each level brings the mistake down.
{ const P = make(12, i => make(12, j => r())); A.deepStrictEqual(JSON.stringify(Multi.glue(Multi.cut(P, 4), 4, 3)), JSON.stringify(P)); }
{ const X = make(120, () => make(3, () => Stat.gauss(r))), B = Multi.book(X, 6), off = Y => Stat.mean(X.map((x, i) => V.len(V.sub(x, Y[i])) ** 2)); for (const x of X.slice(0, 20)) { const d = B.map(b => V.len(V.sub(x, b))); near(d[Multi.near(B, x)], Math.min(...d)); }
  const E = Multi.levels(X, 6, 5).map(off); E.slice(1).forEach((e, i) => A(e < E[i])); A(E[4] < E[0] / 5); }

// The distance of two bells: known answers for a shift, for another width, and for a turned bell.
{ const I = [[1, 0], [0, 1]]; near(Multi.apart({ m: [0, 0], S: I }, { m: [3, 4], S: I }), 25); near(Multi.apart({ m: [0, 0], S: I }, { m: [0, 0], S: [[9, 0], [0, 4]] }), 4 + 1); const R = [[2, 0.7], [0.7, 1]]; near(Multi.apart({ m: [1, 1], S: R }, { m: [1, 1], S: R }), 0, 1e-9); }
{ const B = Multi.bell([[0, 0], [2, 0], [0, 2], [2, 2]]); near(B.m[0], 1); near(B.S[0][0], 1); near(B.S[0][1], 0); }
// The secret mark is found with its own pattern only.
{ const W = Multi.secret(32, 1), P = make(32, () => make(32, () => 0.5 + 0.1 * Stat.gauss(r))), Q = P.map((q, i) => q.map((v, j) => v + 0.05 * W[i][j])); A(Multi.found(Q, W) > 8); A(Math.abs(Multi.found(P, W)) < 4); A(Math.abs(Multi.found(Q, Multi.secret(32, 2))) < 4); }

// Who may look at whom, votes, and the drawings.
{ const k = ['t', 'p', 'p', 't'], S = h => Multi.looks(k, h).map(q => q.join('')).join(); A.strictEqual(S('causal'), '1000,1100,1110,1111'); A.strictEqual(S('mixed'), '1000,1110,1110,1111'); A.strictEqual(S('all'), '1111,1111,1111,1111'); }
near(Multi.most(0.6, 3), 0.648); near(Multi.most(0.5, 21), 0.5, 1e-9); near(Multi.most(0.7, 1), 0.7);
for (const k in Multi.THINGS) { const T = Multi.thing(k, 32).flat(), s = Stat.mean(T); A(s > 0.1 && s < 0.6 && T.every(v => v >= 0 && v <= 1), k); }
console.log('ok, tools for pictures and words');

// What the lessons claim, read from their own rows and tasks.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), step = (id, name) => { const p = L[id].steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return p; }, rows = (id, name, s) => Object.fromEntries(step(id, name).rows({ ...L[id].state, ...s }).map(q => [q[0], q[1]])), ok = (id, name, s) => step(id, name).try.ok({ ...L[id].state, ...s });
// More colours never hurt, and more levels never hurt.
{ const c = make(6, i => rows('tiles', 'A few pots of paint', { pots: i + 1 })['Average mistake']); c.slice(1).forEach((v, i) => A(v < c[i])); const d = make(6, i => rows('tiles', 'Correct the correction', { deep: i + 1 })['Average mistake']); d.slice(1).forEach((v, i) => A(v < d[i])); }
// Asked to wait, the point keeps its tile nearer but moves more slowly.
{ const q = b => rows('tiles', 'Wait for me', { beta: b, time4: 100 }); A(q(1)['Gap between them'] < q(0)['Gap between them'] / 1.8); A(q(1)['How far the point got'] < q(0)['How far the point got']); }
// The critic makes grass crisp and the mistake per pixel larger.
{ const q = c => rows('tiles', 'Afraid to be wrong', { critic: c }); A(q(1)['Mistake per pixel'] > q(0)['Mistake per pixel']); A(q(1)['Contrast, real is 100'] > 90); }
// Louder words fit better with less variety, all the way up.
{ const q = make(17, i => rows('make', 'Turn it up', { guide: i / 2 })); q.slice(1).forEach((v, i) => { A(v['Fits the words'] > q[i]['Fits the words']); A(v.Variety < q[i].Variety); }); }
// Every word gives its picture from any noise.
for (let k = 1; k <= 40; k++) for (const w of ['boat', 'key']) A(String(rows('make', 'A word in the noise', { word1: w, go1: 1, seed1: k })['Most likely']).startsWith(w + ', <b>100'));
// The sketch: a middle amount works, little and much do not.
{ const good = make(51, i => i / 10).filter(x => ok('make', 'Keep my sketch', { stir: x })); A(good.length >= 2 && good[0] > 0.7 && good.at(-1) < 2, String(good)); }
// All three clouds get a perfect score, and only the honest copy is near everywhere.
{ const q = k => rows('make', 'Fooled', { shape9: k }); for (const k of ['bell', 'ring', 'lumps']) A(q(k)['Score (0 is perfect)'].includes('>0<')); A(q('lumps')['Nearest copy'] > 2 * q('bell')['Nearest copy'] && q('ring')['Nearest copy'] > 2 * q('bell')['Nearest copy']); }
// The blur wipes out the fine mark whatever the ink, but not the coarse one.
for (const ink10 of [0.02, 0.05, 0.1]) { A(rows('make', 'A mark nobody sees', { ink10, hit10: 'blur', grain: 'fine' })['Signal of our secret'] < 4); A(rows('make', 'A mark nobody sees', { ink10, hit10: 'blur', grain: 'big' })['Signal of our secret'] > 4); }
A(rows('make', 'A mark nobody sees', { ink10: 0, grain: 'big' })['Signal of our secret'] < 4);
// 36% without the check, over 80% with it. Looking up more often never makes the boat miss by more.
near(rows('one', 'Look, think, do', { long7: 20 })['The whole job works'], 35.8, 0.1); { const d = make(8, i => rows('one', 'Dream, then act', { far9: i })['Misses the flag by']); d.slice(1).forEach((v, i) => A(v > d[i])); }
{ const q = b => rows('one', 'What happens next', { ball8: b }); near(q(0.62)['Ball is off by'], 0); A(q(0.62)['Pixel mistake from the leaves'].includes('100%')); }
console.log('ok, claims of the lessons');
