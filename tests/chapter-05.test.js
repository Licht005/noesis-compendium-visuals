// Runs every step of chapter 5 and checks the probability behind it.
const A = require('assert'), { V, Stat, Chance, lessons } = require('./lessons.js')('chapter-05');
const close = (a, b, m, e = 1e-6) => A(V.near(a, b, e), m || `${a} is not ${b}`), lesson = id => lessons.find(l => l.id === id), step = (id, name) => { const p = lesson(id).steps.find(p => p.name === name); A(p, `${id} has no step ${name}`); return p; };
const rows = (id, name, change) => Object.fromEntries(step(id, name).rows({ ...lesson(id).state, ...change })), draw = (id, name, change) => step(id, name).draw({ ...lesson(id).state, ...change });
const plain = t => String(t).replace(/<[^>]+>/g, '').replace(/,(?=\d{3})/g, '').replace(/−/g, '-'), num = t => +plain(t).match(/-?[\d.]+(?!.*\d)/)[0], ok = (id, name, change) => step(id, name).try.ok({ ...lesson(id).state, ...change });

// Counting: the formulas against lists that hold every case.
for (let n = 1; n <= 7; n++) for (let r = 0; r <= n; r++) { const g = Chance.groups(n, r); A.equal(g.length, Chance.choose(n, r)); A.equal(new Set(g.map(String)).size, g.length); A.equal(Chance.perm(n, r), Chance.choose(n, r) * Chance.fact(r)); }
A.equal(new Set(Chance.orders([1, 2, 3, 4, 5]).map(String)).size, 120); A.equal(Chance.fact(20), 2432902008176640000); close(Chance.fact(4.5), 52.3427777847, 'factorial between whole numbers', 1e-6);
close([num(rows('counting', 'Permutation', { club: 10, roles: 3 }).Ways), num(rows('counting', 'A committee', { men: 3, women: 2 }).Committees), num(rows('counting', 'Stars and bars', { scoops: 3 })['All mixes'])], [720, 840, 20], 'examples from the original text');
for (let kn = 2; kn <= 6; kn++) for (const ord of ['yes', 'no']) for (const rep of ['yes', 'no']) { const s = { kn, ord, rep }; A.equal(step('counting', 'Four kinds').table({ ...lesson('counting').state, ...s }).items.filter(i => i.kind !== 'note' && !i.dim).length, num(rows('counting', 'Four kinds', s)['Pairs that count'])); }
for (let a = 0; a <= 8; a++) if (a !== 3 && 5 - a >= 0 && 5 - a <= 6) A(Chance.choose(8, a) * Chance.choose(6, 5 - a) < 840);
// Every stars and bars mix holds the right number of scoops, and all mixes differ.
for (let scoops = 1; scoops <= 5; scoops++) { const all = Array.from({ length: Chance.choose(scoops + 3, 3) }, (_, mix) => rows('counting', 'Stars and bars', { scoops, mix })['This mix']); A.equal(new Set(all).size, all.length); for (const m of all) A.equal(m.match(/\d+/g).reduce((a, x) => a + +x, 0), scoops); }
// The dots in the two circles match the numbers beside them.
for (let inA = 0; inA <= 12; inA++) for (let inB = 0; inB <= 12; inB++) for (const both of [0, 4, 12]) { const d = draw('counting', 'Overlap', { inA, inB, both }), n = Object.fromEntries(['a', 'b', 'ab', 'n'].map(k => [k, d.find(i => i.id === k).pts.length])); A.deepEqual([n.a + n.ab, n.b + n.ab, n.a + n.b + n.ab + n.n], [inA, inB, 24], `circles with ${inA}, ${inB} and ${both}`); }

// Rules: Bayes' theorem by formula, by odds and from the original text.
close(num(step('probability-concepts', 'A positive test').worked(lesson('probability-concepts').state)), 8.8, 'the medical test'); close([1, 2, 3, 4].map(pos => rows('probability-concepts', 'Bayes, again', { pos, neg: 0 }).Posterior), [0.0875576037, 0.4768824306, 0.8964841197, 0.9879913574], 'repeated tests');
A(!ok('probability-concepts', 'Bayes, again', { pos: 3 })); close(rows('probability-concepts', 'Total chance', {})['Late overall'], 0.22);
{ const words = ['the a', 'cat dog', 'sleeps barks'].map(w => w.split(' ')); let sum = 0, best = 0; for (const w1 of words[0]) for (const w2 of words[1]) for (const w3 of words[2]) { const p = rows('probability-concepts', 'Chain rule', { w1, w2, w3 }).Chance; sum += p; best = Math.max(best, p); } close([sum, best], [1, 0.288], 'all sentences together'); }
{ const r = exam => rows('probability-concepts', 'Hidden cause', { exam }).Correlation; A(r('all') > 0.7 && Math.abs(r('easy')) < 0.2 && Math.abs(r('hard')) < 0.2, `link: ${r('all')}, ${r('easy')}, ${r('hard')}`); }

// Distributions against values from SciPy.
close([Chance.binom(6, 8, 0.7), Chance.poisson(3, 5), Chance.poisson(0, 2.3), Chance.gamma(2.5, 3, 1.2), Chance.beta(0.3, 2, 5), Chance.beta(0.9, 0.5, 0.5)], [0.29647548, 0.1403738958, 0.1002588437, 0.2688501692, 2.1609, 1.0610329539], 'points on the curves');
for (const [n, p] of [[1, 0.3], [8, 0.7], [20, 0.05], [300, 0.01]]) { const l = Array.from({ length: n + 1 }, (_, k) => Chance.binom(k, n, p)), m = l.reduce((a, x, k) => a + k * x, 0); close([l.reduce((a, x) => a + x, 0), m, l.reduce((a, x, k) => a + (k - m) ** 2 * x, 0)], [1, n * p, n * p * (1 - p)], 'binomial'); }
A(ok('distributions', 'Bernoulli', { bp: 0.5 }) && !ok('distributions', 'Bernoulli', { bp: 0.55 })); for (const zk of [1.9, 2]) A(!ok('distributions', 'Normal', { zk })); A(!ok('distributions', 'Relatives of the bell', { fam: 't', df: 13 }) && ok('distributions', 'Relatives of the bell', { fam: 't', df: 14 }));
{ const g = big => num(rows('distributions', 'Many small chances', { big })['Do not overlap']); A(g(10) > g(50) && g(50) > g(200), 'the binomial closes in on the Poisson'); }

// Bayesian methods: the examples of the original, and brute force where the lesson is clever.
const by = lesson('bayesian').state, MOVE = [[0.7, 0.3], [0.4, 0.6]], SHOW = [[0.9, 0.1], [0.2, 0.8]], story = (z, o) => z.reduce((p, x, t) => p * (t ? MOVE[z[t - 1]][x] : 0.5) * SHOW[x][o[t] ? 0 : 1], 1), every = n => Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => (m >> i) & 1));
close(num(rows('bayesian', 'Add a prior', { pa: 2, hd: 7 }).MAP), 0.667, 'MAP', 1e-9); close(rows('bayesian', 'Markov chain', { sky: '0', day: 1 }).Rainy, 0.3); close(['Rainy', 'Sunny', 'Cloudy'].map(k => rows('bayesian', 'Markov chain', { sky: '0', day: 10 })[k]), [0.2888888889, 0.4111111111, 0.3], 'where the weather settles', 1e-6);
for (const obs of every(3)) { const all = every(3).map(z => [story(z, obs), z.map(x => (x ? 'sun' : 'rain')).join(', ')]).sort((a, b) => b[0] - a[0]), r = rows('bayesian', 'Viterbi', { obs, vt: 3 }); A.equal(r['Best weather'], all[0][1]); close(+r['Its number'], all[0][0], 'Viterbi', 6e-6); }
A.equal(rows('bayesian', 'Viterbi', { obs: [1, 1, 0] })['Best weather'], 'rain, rain, sun');
for (const long of every(5)) for (let at = 1; at <= 5; at++) { const p = n => { const z = every(n).map(z => [z, story(z, long)]), t = z.reduce((a, x) => a + x[1], 0); return z.filter(x => !x[0][at - 1]).reduce((a, x) => a + x[1], 0) / t; }, r = Object.values(rows('bayesian', 'Hindsight', { long, at })); close(r, [p(at), p(5)], 'hindsight'); }
{ let last = -Infinity; const H = [3, 8, 4, 9, 2, 7, 8, 3]; for (let em = 0; em <= 11; em++) { const r = rows('bayesian', 'EM', { em }), [a, b] = [+r['Coin A'], +r['Coin B']], l = H.reduce((s, h) => s + Math.log(a ** h * (1 - a) ** (10 - h) + b ** h * (1 - b) ** (10 - h)), 0); A(l > last - 1e-3, 'EM got worse'); last = l; } }
close([0.2, 0.5, 0.85].map(x => Stat.beta(8, 4, x)), [2.352128e-4, 0.11328125, 0.930555143], 'share of a beta curve, from SciPy');

// Information: known values, and the divergences by a plain sum.
close([Chance.entropy([0.5, 0.5]), Chance.entropy([0.9, 0.1]), Chance.entropy(Array(6).fill(1 / 6)), Chance.entropy([1, 0])], [1, 0.4689955936, 2.5849625007, 0], 'entropy');
{ const f = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)), p = x => (f(x, -1.5, 0.45) + f(x, 1.5, 0.45)) / 2; for (const [qm, qs] of [[0, 1.55], [1.5, 0.45], [0.4, 0.8]]) { let a = 0, b = 0; for (let x = -8; x < 8; x += 0.002) { const u = p(x), v = f(x, qm, qs); if (u > 1e-250 && v > 1e-250) { a += u * Math.log2(u / v) * 0.002; b += v * Math.log2(v / u) * 0.002; } } close(Object.values(rows('information-theory', 'Two directions', { qm, qs })), [a, b], `KL with ${qm}, ${qs}`, 1e-3); } }
close(rows('information-theory', 'Mutual information', { link: 0 })['Mutual information'], 0); close(rows('information-theory', 'Mutual information', { link: -1 })['Mutual information'], 1); for (const src of ['skew', 'even', 'one']) for (const code of ['same', 'short']) { const r = rows('information-theory', 'Compression', { src, code }); A(r['Bits per sign'] >= r.Entropy - 1e-9, 'a code below the entropy'); }
A(ok('information-theory', 'As a loss', { tr: 15 }) && !ok('information-theory', 'As a loss', { tr: 14 }));
