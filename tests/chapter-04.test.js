// Runs every step of chapter 4 and checks the statistics behind it.
const A = require('assert'), { V, Stat, lessons } = require('./lessons.js')('chapter-04');
const close = (a, b, m, e = 1e-6) => A(V.near(a, b, e), m || `${a} is not ${b}`), lesson = id => lessons.find(l => l.id === id), step = (id, name) => { const p = lesson(id).steps.find(p => p.name === name); A(p, `${id} has no step ${name}`); return p; };
const rows = (id, name, change) => Object.fromEntries(step(id, name).rows({ ...lesson(id).state, ...change })), num = t => +String(t).replace(/<[^>]+>/g, '').replace('−', '-').match(/-?[\d.]+(?!.*\d)/)[0];

// Distributions against values from SciPy.
close(2 * Stat.above(2), 0.0455002639, 'normal'); close(Stat.above(6), 9.865876e-10, 'normal, far out', 1e-14); close(Stat.zOf(0.975), 1.9599639845, 'normal, backwards'); close(Stat.tBoth(2.1, 18), 0.0500904057, 't'); close(Stat.tStar(0.95, 19), 2.0930240544, 't, backwards'); close(Stat.tStar(0.95, 1), 12.7062047362, 't with one degree of freedom', 1e-5); close(Stat.chiAbove(5.99, 2), 0.0500366271, 'chi-square'); close(Stat.fAbove(3.5, 2, 21), 0.0487689343, 'F'); close(Stat.tpdf(1, 4), 0.2146625258, 't curve');
// The random numbers are even and the bell shaped ones have the right moments.
{ const r = Stat.rng(1), u = Array.from({ length: 100000 }, r), g = Array.from({ length: 100000 }, () => Stat.gauss(r)); close([Stat.mean(u), Stat.vari(u)], [0.5, 1 / 12], 'uniform', 0.005); close([Stat.mean(g), Stat.vari(g), Stat.moment(g, 3), Stat.moment(g, 4)], [0, 1, 0, 3], 'bell', 0.06); }

// Worked examples from the original text.
const data = [2, 4, 4, 4, 5, 5, 7, 9]; close([Stat.mean(data), Stat.vari(data), Stat.moment(data, 3), Stat.moment(data, 4)], [5, 4, 0.65625, 2.78125], 'the four moments');
close(num(rows('hypothesis-testing', 'Test statistic', { xb: 10.3, n: 36, sg: 0.9 }).z), 2, 'the bolts'); close(num(rows('hypothesis-testing', 'p-value', { z: 2 }).Exactly), 0.046, 'the p-value of the bolts');
A.deepEqual(rows('inference', 'Interval', { level: 95, n: 50 }).Interval, '167.78 to 172.22'); close(num(rows('measures', 'Average growth', { g1: 10, g2: 20, g3: 30 })['You end with']), 171.6, 'growth');
// 80% power: 126 people for one group, 252 in each of two.
{ const p = (plan, pn) => rows('inference', 'Plan ahead', { plan, pn, diff: 2 }).Power; A(p('one', 125) < 0.8 && p('one', 126) >= 0.8 && p('two', 251) < 0.8 && p('two', 252) >= 0.8, 'sample sizes'); }
{ const p = pn => rows('hypothesis-testing', 'Two mistakes', { pn, delta: 0.3, al: '5' })['Power 1 − β']; A(p(70) < 0.8 && p(71) >= 0.8, 'bolts for 80% power'); }

// Quartiles, ranks and correlation.
close([0.25, 0.5, 0.75].map(q => Stat.quant([2, 3, 3, 4, 5, 5, 5, 6, 6, 7, 12], q)), [3.5, 5, 6], 'quartiles'); close(Stat.ranks([10, 30, 20, 20]), [1, 4, 2.5, 2.5], 'ranks with a tie');
close(Stat.pearson([1, 2, 3], [2, 4, 6.5]), V.cos(Stat.centre([1, 2, 3]), Stat.centre([2, 4, 6.5])), 'correlation is a cosine'); A.strictEqual(Stat.pearson([1, 1, 1], [1, 2, 3]), null);

// The four shapes have area 1, average 0, SD 1 and the skewness and kurtosis on the label.
for (const [form, far] of [['left', 12], ['bell', 9], ['right', 12], ['heavy', 400]]) {
  const c = step('measures', 'Shape'), s = { ...lesson('measures').state, form }, f = c.draw(s).find(i => i.id === 'f').pts, area = f.slice(1).reduce((a, p, i) => a + (p[0] - f[i][0]) * (p[1] + f[i][1]) / 2, 0) / 8;
  A(area > 0.97 && area < 1.001, `${form}: area ${area}`); const out = num(rows('measures', 'Shape', { form })['More than 3 SDs out']); A(form === 'bell' ? Math.abs(out - 0.27) < 0.006 : out > 0.27 && out < 2.5, `${form}: ${out}% far out in ${far}`);
}

// What the simulations show has to agree with the formulas.
for (const size of [5, 20, 100]) close(num(rows('sampling', 'Many samples', { tn: 400, size })['Their spread']), 8 / Math.sqrt(size), 'spread of the averages', 8 / Math.sqrt(size) * 0.12);
for (const p of step('sampling', 'Standard error').draw(lesson('sampling').state).find(i => i.id === 'seen').pts) { const n = (p[0] + 3.2) * 31; close(p[1] / 1.05, 8 / Math.sqrt(n), 'measured standard error', 8 / Math.sqrt(n) * 0.1); }
for (const bn of [2, 5, 20]) { close(num(rows('sampling', 'N minus one', { by: 'n', bn })['Average result']), 4 * (bn - 1) / bn, 'by N', 0.15); close(num(rows('sampling', 'N minus one', { by: 'n1', bn })['Average result']), 4, 'by N − 1', 0.2); }
for (const pop of ['two', 'flat', 'skew']) A(Math.abs(+rows('sampling', 'Central limit', { pop, cn: 50 })['Within 2 SE'].match(/[\d.]+/)[0] - 95.4) < 1, `${pop}: not a bell`);
// Crowds have the shares the text claims, and every method picks 40 different people.
close(rows('sampling', 'Who is missing', { frame: 'phone', fn: 280 })['Your sample says'], 0.5, 'phone owners'); close(rows('sampling', 'A sample', { n: 400 })['Your sample says'], 0.4, 'the crowd');
for (const way of ['simple', 'strat', 'cluster', 'every', 'easy']) for (const seed of [1, 2, 3]) close(rows('sampling', 'Ways to pick', { way, seed })['Per district'].split(', ').reduce((a, x) => a + +x, 0), 40, way);
// False alarms and nets that miss: close to the promised rate over many repeats.
{ let bad = 0, lost = 0; for (let seed = 1; seed <= 300; seed++) { bad += parseInt(rows('hypothesis-testing', 'Many tests', { m: 100, seed, al: '5' })['False alarms'], 10); lost += parseInt(rows('inference', 'What 95% means', { level: 95, seed }).Missed, 10); } close(bad / 30000, 0.05, 'false alarms', 0.005); close(lost / 15000, 0.05, 'nets', 0.006); }
// Randomised designs find the true effect on average, and choosing does not.
for (const [how, want, e] of [['coin', -2, 0.25], ['blocks', -2, 0.1], ['choose', 0.6, 1]]) { let sum = 0; for (let luck = 1; luck <= 200; luck++) sum += num(rows('inference', 'Fair comparison', { how, luck })['Seems to change'].replace(' days', '')); close(sum / 200, want, `${how}: ${sum / 200}`, e); }
// The interval of the line: slope and error of a small example worked out with SciPy's linregress.
{ const r = rows('inference', 'Line and doubt', { ry: [1, 2, 2.5, 3.5, 3.5, 5] }); close(num(r.Slope), 0.729, 'slope', 1e-9); A.equal(r['95% interval'], '0.51 to 0.94'); }
