{
// Step 1 and 2: heights with a known spread of 8 cm.
const zStar = s => Stat.zOf(0.5 + s.level / 200), me = s => zStar(s) * 8 / Math.sqrt(s.n), tall = v => (v - 170) * 0.62;
const nets = Stat.keep(seed => { const r = Stat.rng(seed + 500); return Array.from({ length: 50 }, () => Stat.gauss(r)); }), missed = s => nets(s.seed).filter(m => Math.abs(m) > zStar(s)).length;
// Step 3: the chance to find a difference of d cm.
const LIMIT = Stat.zOf(0.975), noise = (s, n) => 8 * Math.sqrt((s.plan === 'two' ? 2 : 1) / n), chance = (s, n) => { const k = s.diff / noise(s, n); return Stat.above(LIMIT - k) + Stat.below(-LIMIT - k); };
const need = s => { let n = 2; while (chance(s, n) < 0.8) n++; return n; };
// Step 4: seven measurements and a bell curve that should explain them.
const SEVEN = [3, 4, 4, 5, 5, 6, 8], logLike = (m, d) => SEVEN.reduce((a, x) => a + Math.log(Stat.pdf(x, m, d)), 0), BEST = logLike(5, Stat.sd(SEVEN));
// Step 5: a straight line through six points, with a 95% band.
const SIX = [1, 2, 3, 4, 5, 6], line = y => { const mx = 3.5, my = Stat.mean(y), sxx = 17.5, m = V.dot(SIX.map(x => x - mx), y) / sxx, b = my - m * mx, left = y.reduce((a, v, i) => a + (v - m * SIX[i] - b) ** 2, 0), e = Math.sqrt(left / 4), t = Stat.tStar(0.95, 4); return { m, b, e, se: e / Math.sqrt(sxx), t, wide: x => t * e * Math.sqrt(1 / 6 + (x - mx) ** 2 / sxx) }; };
// Step 6: random points in a square around a circle.
const DUST = (() => { const r = Stat.rng(44); return Array.from({ length: 4000 }, () => [r() * 2 - 1, r() * 2 - 1]); })(), inside = p => p[0] ** 2 + p[1] ** 2 <= 1, guess = n => DUST.slice(0, n).filter(inside).length / n * 4, miss = n => 4 * Math.sqrt(Math.PI / 4 * (1 - Math.PI / 4) / n);
// Step 7: six survey questions that depend on two hidden traits. The first three belong together, and so do the last three.
const ASKED = ['parties', 'talking', 'meeting people', 'lists', 'planning', 'being on time'], LOADS = [[0.9, 0], [0.8, 0.1], [0.8, -0.1], [0, 0.9], [0.1, 0.8], [-0.1, 0.8]], MIXED = [0, 3, 1, 4, 5, 2], link = (i, j) => (i === j ? 1 : V.dot(LOADS[i], LOADS[j]));
// Step 8: 40 patients. The drug takes 2 days off, every year of age adds 0.12.
const patients = Stat.keep((how, seed) => {
  const r = Stat.rng(seed + 900), P = Array.from({ length: 40 }, (_, i) => ({ age: 21 + i * 1.5, luck: Stat.gauss(r) * 0.8 }));
  if (how === 'choose') P.forEach(p => { p.drug = r() < Math.max(0.04, Math.min(0.96, (p.age - 27) / 46)); });
  else if (how === 'coin') Stat.shuffle(P, r).forEach((p, i) => { p.drug = i % 2 === 0; });
  else for (let i = 0; i < 40; i += 2) { const a = r() < 0.5; P[i].drug = a; P[i + 1].drug = !a; }
  return P.map(p => ({ ...p, days: 3 + 0.12 * p.age + p.luck - (p.drug ? 2 : 0) }));
});
const avg = (P, drug, key) => { const a = P.filter(p => p.drug === drug); return a.length ? Stat.mean(a.map(p => p[key])) : 0; }, effect = P => avg(P, true, 'days') - avg(P, false, 'days');
const HOW = { choose: ['Patients choose', 'Older patients like to be on the safe side, so more of them take the drug. But they also take longer to recover.'], coin: ['Shuffle everyone', 'Chance spreads age, and everything you did not think of, over both groups.'], blocks: ['Shuffle within pairs', 'Patients of nearly the same age form a pair. A coin decides who of the two gets the drug.'] };
// Step 9: two changes to a model, alone and together.
const CELL = s => [[70, 70 + s.big], [70 + s.data, 70 + s.data + s.big + s.both]];

Kit.add({
  id: 'inference', tab: 'Inference', title: 'Statistical inference',
  intro: 'From a small sample to a statement about the world, with an honest note on how sure you are.',
  names: { ry: 'Heights y of the six points', pick: 'pair' },
  state: { level: 95, n: 50, seed: 1, plan: 'one', diff: 2, pn: 60, mu: 3.5, sd: 2.2, ry: [1, 2, 2.5, 3.5, 3.5, 5], dn: 100, sort: 0, pick: [0, 3], how: 'choose', luck: 1, data: 4, big: 3, both: 0, mean: 170, za: 1.96, zb: 0.84 },
  steps: [
    { name: 'Interval', title: 'A guess with a margin', ...CHART,
      text: 'You measure n people and their average height is 170 cm. That single number is a <b>point estimate</b>. How far off may it be? A <b>confidence interval</b> adds a <b>margin of error</b> on both sides: <b>z* × σ ÷ √n</b>. A higher confidence level or a smaller sample makes it wider.',
      draw: s => { const e = 8 / Math.sqrt(s.n) * 0.62, m = Math.min(3.3, tall(170 + me(s))), f = x => Math.exp(-((x / e) ** 2) / 2) * 3; return [under('a', f, -m, m, 'q', { alpha: 1.6 }), curve('b', f, 'q', { from: -3.3, to: 3.3, w: 3.5 }), path('ci', [[-m, 3.7], [m, 3.7]], 'v', { w: 8 }), segs('cap', [[-m, 3.45], [-m, 3.95], [m, 3.45], [m, 3.95]], 'v', { w: 3 }), dots('p', [[0, 3.7]], 'ink', { size: 7 }), tag('l', 0, 4.35, `170 ± ${n2(me(s))} cm`, { col: 'v', size: 17 }), ...ruler('x', tall, [166, 168, 170, 172, 174], { name: 'height in cm' })]; },
      rows: s => [['z*', n2(zStar(s), 3)], ['Margin of error', `${n2(zStar(s), 3)} × 8 ÷ √${s.n} = ${n2(me(s))}`], ['Interval', `${n2(170 - me(s))} to ${n2(170 + me(s))}`]], worked: s => `The spread σ of single people is 8 cm. The shaded part holds ${n2(s.level)}% of the area.`,
      more: 'z* is the critical value from the last lesson: 1.96 for 95% and 2.576 for 99%. If you do not know σ, use the spread s of your sample and the critical value of the t-distribution instead. The interval gets a little wider.',
      controls: [{ key: 'level', label: 'Confidence', min: 50, max: 99, step: 1, show: x => x + '%' }, { key: 'n', label: 'People measured', min: 10, max: 400, step: 5 }], sweep: { key: 'level', path: [50, 99], ms: 5000, whole: true },
      try: { say: 'keep 95% and get the margin down to 1.5 cm or less, with 120 people at most.', show: { level: 95, n: 110 }, ok: s => s.level === 95 && me(s) <= 1.5 && s.n <= 120, won: 'To halve that margin again you would need four times as many.' } },
    { name: 'What 95% means', title: 'Fifty tries to catch the truth', bare: true, r: 3.4, c: [0, 1.9],
      text: 'Think of an interval as a net. Fifty teams measure their own sample, and each throws a net. The true height is the black line. With 95% confidence, about 19 of 20 nets catch it. The pink ones miss. <b>No team can tell whether its own net is one of those.</b>',
      draw: s => { const y = i => 4.95 - i * 0.118, h = Math.min(3.3, zStar(s) * 0.85), P = nets(s.seed), hit = m => Math.abs(m) <= zStar(s), seg = f => P.flatMap((m, i) => (f(m) ? [[m * 0.85 - h, y(i)], [m * 0.85 + h, y(i)]] : [])), c = f => P.flatMap((m, i) => (f(m) ? [[m * 0.85, y(i)]] : [])); return [segs('ok', seg(hit), 'q', { w: 2, alpha: 0.75 }), segs('no', seg(m => !hit(m)), 'v', { w: 4 }), dots('okd', c(hit), 'q', { size: 2.6 }), dots('nod', c(m => !hit(m)), 'v', { size: 4 }), path('t', [[0, 5.15], [0, -1]], 'ink', { w: 3 })]; },
      rows: s => [['Caught the truth', `${50 - missed(s)} of 50`], ['Missed', `${missed(s)} of 50`], ['Expected to miss', n2(50 * (1 - s.level / 100), 1)]], worked: 'The truth stays put. It is the nets that move from sample to sample.',
      more: 'So “95% confidence” describes the method, not one interval. Saying “the truth is in my interval with a chance of 95%” is common but not quite right: your net has either caught it or not.',
      controls: [{ key: 'level', label: 'Confidence', min: 50, max: 99, step: 1, show: x => x + '%' }, { type: 'button', label: 'Fifty new samples', run: s => ({ seed: s.seed % 900 + 1 }) }], sweep: { key: 'level', path: [50, 99], ms: 5000, whole: true },
      try: { say: 'set the confidence so that about half of all nets should miss.', show: { level: 50 }, ok: s => s.level === 50, won: 'Those nets are very precise and wrong half of the time.' } },
    { name: 'Plan ahead', title: 'How many people will you need?', ...CHART,
      text: 'Before you start, ask how large a sample you need to see an effect of a certain size. That is <b>power analysis</b>. The curve shows the <b>power</b>, the chance to detect the difference, for every sample size. People often aim for 80%.',
      draw: s => { const X = n => n / 62 - 3.2, y = p => p * 4.4; return [...[0.5, 0.8, 1].flatMap(p => [path('g' + p, [[-3.2, y(p)], [3.3, y(p)]], p === 0.8 ? 'k' : 'soft', { w: p === 0.8 ? 2.5 : 1, dash: [5, 5], alpha: p === 0.8 ? 1 : 0.5 }), tag('t' + p, 2.95, y(p) + 0.18, p * 100 + '%', { col: p === 0.8 ? 'k' : 'soft' })]), curve('f', x => y(chance(s, Math.max(1, (x + 3.2) * 62))), 'q', { from: -3.18, to: 3.3, w: 4 }), path('d', [[X(s.pn), 0], [X(s.pn), y(chance(s, s.pn))]], 'v', { w: 2, dash: [4, 5] }), dots('p', [[X(s.pn), y(chance(s, s.pn))]], 'v', { size: 8, grab: 'pn' }), ...ruler('x', X, [0, 100, 200, 300, 400], { name: s.plan === 'two' ? 'people in each group' : 'people' })]; },
      hint: 'Drag the circled point.', rows: s => [['People', `${s.pn}${s.plan === 'two' ? ' in each group' : ''}`], ['Power', chance(s, s.pn), { max: 1, col: 'q' }]], worked: s => (s.plan === 'two' ? 'Now both averages wobble, so you need twice as many people in <b>each</b> group.' : `One group against a fixed value: n = ((1.96 + 0.84) × 8 ÷ ${n2(s.diff)})² = ${n2((2.8 * 8 / s.diff) ** 2, 1)}. Round up, so ${Math.ceil((2.8 * 8 / s.diff) ** 2)} people.`),
      more: '1.96 belongs to α = 5%, and 0.84 is the z with 80% of the bell below it. A study that is too small will probably miss a real effect. One that is far too large wastes time and money.',
      controls: [{ key: 'pn', label: 'People', min: 5, max: 400, step: 1, drag: p => (p[0] + 3.2) * 62 }, { key: 'diff', label: 'Difference to detect', min: 1, max: 5, step: 0.5, show: x => n2(x) + ' cm' }, { type: 'choice', key: 'plan', label: 'Compare', options: [['one', 'One group with a fixed value'], ['two', 'Two groups']] }], sweep: { key: 'diff', path: [1, 5, 2], ms: 6000 },
      try: { say: 'you want to compare two groups and detect a difference of 2 cm with 80% power. Use as few people as you can, 260 per group at most.', show: { plan: 'two', diff: 2, pn: 252 }, ok: s => s.plan === 'two' && s.diff === 2 && s.pn <= 260 && chance(s, s.pn) >= 0.8, won: '252 in each group. One group against a fixed value needs only 126.' } },
    { name: 'Best explanation', title: 'Which curve makes this data most likely?', ...CHART,
      text: 'Seven measurements, and you believe a bell curve is behind them. Which one? The pink lines show how likely each value is under your curve. Multiply them all and you get the <b>likelihood</b>. The best curve is the one that makes it as large as possible: <b>maximum likelihood</b>.',
      draw: s => { const X = v => (v - 5.5) * 0.6, f = v => Stat.pdf(v, s.mu, s.sd) * 10.5, p = pile(SEVEN, X, { size: 0.3, y: 0.14, up: 0.3 }); return [curve('f', x => f(x / 0.6 + 5.5), 'q', { from: -3.3, to: 3.3, w: 4 }), segs('l', SEVEN.flatMap(v => [[X(v), 0], [X(v), f(v)]]), 'v', { w: 3 }), dots('h', SEVEN.map(v => [X(v), f(v)]), 'v', { size: 4.5 }), dots('d', p, 'ink', { size: 6 }), ...ruler('x', X, [1, 3, 5, 7, 9], { name: 'measured value' })]; },
      rows: s => [['Log-likelihood', n2(logLike(s.mu, s.sd), 3)], ['Best possible', n2(BEST, 3)], ['Still to gain', BEST - logLike(s.mu, s.sd), { max: 8, col: 'k' }]], worked: 'Multiplying many small numbers gives a tiny one. So people add their logarithms instead, and the best curve stays the same.',
      more: 'For a bell curve you can work it out: the best centre is the average and the best spread is the standard deviation with division by N. An older idea, the <b>method of moments</b>, simply picks the curve with the same mean and variance as the data, which leads to the same answer here. Training a language model is maximum likelihood too: change the weights until the real next words become likely.',
      controls: [{ key: 'mu', label: 'Centre', min: 2, max: 9, step: 0.1 }, { key: 'sd', label: 'Spread', min: 0.6, max: 4, step: 0.1 }], sweep: { key: 'mu', path: [2, 9, 3.5], ms: 6000 },
      try: { say: 'find the curve with nothing left to gain (below 0.01).', show: { mu: 5, sd: 1.5 }, ok: s => BEST - logLike(s.mu, s.sd) < 0.01, won: 'The centre is the average, 5, and the spread is 1.5, the standard deviation of the data.' } },
    { name: 'Line and doubt', title: 'How sure is this trend?', r: 3.9, c: [3.3, 2.3], limit: 6,
      text: 'The line through these points is an estimate too. With other data it would come out a little different. The shaded band shows where the true line may well run, with 95% confidence at each x. It is narrow in the middle and opens towards the ends, where a small change of slope shows most.',
      draw: s => { const L = line(s.ry), xs = span(0, 7, 40); return [area('band', [...xs.map(x => [x, far(L.m * x + L.b + L.wide(x))]), ...xs.slice().reverse().map(x => [x, far(L.m * x + L.b - L.wide(x))])], 'q', { alpha: 0.9, edge: false }), segs('r', SIX.flatMap((x, i) => [[x, s.ry[i]], [x, L.m * x + L.b]]), 'v', { w: 2 }), curve('l', x => L.m * x + L.b, 'k', { from: 0, to: 7, w: 4 }), ...s.ry.map((y, i) => dots('p' + i, [[SIX[i], y]], 'ink', { size: 6, grab: 'ry.' + i }))]; },
      hint: 'Drag the circled points up or down.', rows: s => { const L = line(s.ry); return [['Slope', n2(L.m, 3)], ['95% interval', `${n2(L.m - L.t * L.se)} to ${n2(L.m + L.t * L.se)}`], ['Is 0 inside?', Math.abs(L.m) <= L.t * L.se + 1e-12 ? '<b>yes</b>, maybe no trend' : 'no, there is a trend']]; }, worked: 'This is <b>linear regression</b>. The line is the one with the smallest sum of squared misses (pink).',
      more: 'The formulas assume that the points scatter around a straight line, evenly and like a bell curve. If they do, the least squares line is also the most likely one, as in the last step. The band says nothing about x values far outside the data.', nums: ['ry'],
      try: { say: 'move points until you can no longer be sure that there is a trend at all.', show: { ry: [3, 1, 4, 1.5, 4, 2.5] }, ok: s => { const L = line(s.ry); return L.e > 0 && Math.abs(L.m) <= L.t * L.se; }, won: 'The interval for the slope now holds 0, so a flat line fits as well.' } },
    { name: 'Monte Carlo', title: 'Let chance do the calculation', bare: true, r: 3.85, c: [0, 1.4],
      text: 'Some quantities are hard to calculate but easy to <b>simulate</b>. Throw random points into a square of side 2. The circle inside has area π and the square has area 4, so the share of points in the circle is about π ÷ 4. How good is the answer? The standard error tells you.',
      draw: s => { const at = p => [p[0] * 3, 1.95 + p[1] * 3], P = DUST.slice(0, s.dn), size = s.dn > 1200 ? 1.8 : s.dn > 300 ? 2.6 : 4; return [area('sq', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(at), 'soft', { alpha: 0.5 }), dots('in', P.filter(inside).map(at), 'k', { size }), dots('out', P.filter(p => !inside(p)).map(at), 'q', { size }), circle('c', at, 'ink', { w: 3 })]; },
      rows: s => [['Inside', `${DUST.slice(0, s.dn).filter(inside).length} of ${s.dn}`], ['4 × share', n2(guess(s.dn), 4)], ['True π', '3.1416'], ['Usually off by', n2(miss(s.dn), 3)]], worked: 'The last row is one standard error. To get one more digit right, you need 100 times as many points.',
      more: 'You can throw the darts yourself in <a href="../chapter-03/#integral-calculus">chapter 3</a>. In machine learning, <b>Monte Carlo dropout</b> runs a network many times with random parts switched off to see how sure it is, and <b>Markov chain Monte Carlo</b> draws samples from distributions that nobody can write down simply. The method is named after the casino.',
      controls: [{ key: 'dn', label: 'Points', min: 10, max: 4000, step: 10 }], sweep: { key: 'dn', path: [10, 4000], ms: 7000, whole: 10 },
      try: { say: 'how many points do you need before it is usually off by less than 0.05? Stay below 1300.', show: { dn: 1100 }, ok: s => miss(s.dn) < 0.05 && s.dn < 1300, won: 'About 1080. The root of n is at work again.' } },
    { name: 'Hidden traits', extra: true, title: 'A few causes behind many answers', mode: 'grid', hint: 'Click a number, then sort.',
      text: 'People answer six questions, and the table shows how strongly each pair of answers is correlated. It looks like a jumble. <b>Factor analysis</b> looks for a few hidden traits that explain it. Sort the questions, and two blocks appear: one for being outgoing, one for being organised.',
      table: s => { const pos = i => MIXED.indexOf(i) + (i - MIXED.indexOf(i)) * s.sort, L = 2.9; return { w: L + 6.05, h: 7.1, items: [...ASKED.map((t, i) => note('q' + i, 0, 1 + pos(i), `${t} ${MIXED.indexOf(i) + 1}`, { w: L - 0.15, tone: s.sort > 0.99 ? (i < 3 ? 'k' : 'v') : '' })), ...ASKED.map((t, i) => note('h' + i, L + pos(i), 0.2, String(MIXED.indexOf(i) + 1), { h: 0.8 })), ...ASKED.flatMap((_, i) => ASKED.map((_, j) => ({ id: `c${i}${j}`, i, j, x: L + pos(j), y: 1 + pos(i), text: n2(link(i, j), 1), tone: link(i, j) > 0.4 ? (i < 3 ? 'k' : 'v') : '', ring: s.pick[0] === i && s.pick[1] === j, tap: true, say: `${ASKED[i]} and ${ASKED[j]}: ${n2(link(i, j))}` })))] }; },
      tap: (s, c) => ({ pick: [c.i, c.j] }), rows: ({ pick: [i, j] }) => [[ASKED[i], `outgoing ${n2(LOADS[i][0])}, organised ${n2(LOADS[i][1])}`], [ASKED[j], `outgoing ${n2(LOADS[j][0])}, organised ${n2(LOADS[j][1])}`], ['Correlation', i === j ? 'the same question: 1' : `${br(LOADS[i][0])} × ${br(LOADS[j][0])} + ${br(LOADS[i][1])} × ${br(LOADS[j][1])} = ${n2(link(i, j))}`]],
      worked: 'The numbers per trait are called <b>factor loadings</b>. Two answers go together if they depend on the same trait.', more: 'In a real study you only have the correlations and have to work back to the loadings. That is close to the eigenvectors and the SVD of <a href="../chapter-02/#decompositions">chapter 2</a>. The traits have no names in the data. People choose the names, and that takes care. This survey is made up.',
      controls: [{ key: 'sort', label: 'Sort the questions', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], sweep: { key: 'sort', path: [0, 1], ms: 3000 },
      try: { say: 'click a pair of two different questions with a correlation of 0.7 or more.', show: { pick: [0, 1], sort: 1 }, ok: s => s.pick[0] !== s.pick[1] && link(...s.pick) > 0.695, won: 'Both depend on the same hidden trait.' } },
    { name: 'Fair comparison', title: 'Does the drug really help?', ...CHART,
      text: 'In truth this drug saves 2 days. But look what happens if patients <b>choose</b> for themselves: the older ones take it, and older people recover more slowly. Age is a <b>confounder</b>, and the drug looks useless. <b>Random assignment</b> removes that link.',
      draw: s => { const P = patients(s.how, s.luck), X = a => (a - 50) * 0.103, y = d => (d - 2) * 0.42, at = f => P.filter(f).map(p => [X(p.age), y(p.days)]), m = [true, false].map(d => [X(avg(P, d, 'age')), y(avg(P, d, 'days'))]); return [dots('a', at(p => !p.drug), 'q', { size: 5 }), dots('b', at(p => p.drug), 'k', { size: 5 }), path('lq', [[-3.3, m[1][1]], [3.3, m[1][1]]], 'q', { w: 2.5, dash: [7, 6] }), path('lk', [[-3.3, m[0][1]], [3.3, m[0][1]]], 'k', { w: 2.5, dash: [7, 6] }), tag('tq', -3.2, 4.9, 'without drug', { col: 'q', size: 15, align: 'left' }), tag('tk', -3.2, 4.55, 'with drug', { col: 'k', size: 15, align: 'left' }), tag('ty', 3.2, 4.9, 'up = more days to recover', { align: 'right' }), ...ruler('x', X, [20, 30, 40, 50, 60, 70, 80], { name: 'age' })]; },
      rows: s => { const P = patients(s.how, s.luck), e = effect(P); return [['Average age', `${n2(avg(P, true, 'age'), 1)} with, ${n2(avg(P, false, 'age'), 1)} without`], ['Seems to change', `${e > 0 ? '+' : ''}${n2(e, 1)} days`], ['True effect', '−2 days']]; }, worked: s => HOW[s.how][1] + ' The dashed lines are the two averages.',
      more: 'What you change on purpose, here the drug, is the <b>independent variable</b>. What you measure, the days, is the <b>dependent variable</b>. The patients without the drug are the <b>control group</b>. Pairs or blocks of similar people are a <b>randomised block design</b>. In a <b>crossover design</b> everyone gets both treatments, one after the other, and is compared with themselves.',
      controls: [{ type: 'choice', key: 'how', label: 'Who gets the drug?', options: Object.entries(HOW).map(([k, v]) => [k, v[0]]) }, { type: 'button', label: 'Run it again', run: s => ({ luck: s.luck % 900 + 1 }) }],
      try: { say: 'find the way that gives nearly the same average age in both groups, every single time.', show: { how: 'blocks' }, ok: s => s.how === 'blocks', won: 'Age can no longer tip the scales, so the result lands close to −2.' } },
    { name: 'Two at once', title: 'When two changes work together', ...CHART,
      text: 'You could test more data and a bigger model one after the other. Test all four combinations instead, a <b>2 × 2 factorial design</b>, and you also see whether they help each other. If the two lines are parallel, the effects simply add up. If not, there is an <b>interaction</b>.',
      draw: s => { const C = CELL(s), v = C.flat(), lo = Math.min(...v), hi = Math.max(...v, lo + 12), Y = x => 0.5 + (x - lo) / (hi - lo) * 3.7, X = [-1.7, 1.7], solo = C[1][0] + C[0][1] - C[0][0]; return [path('p', [[X[0], Y(C[1][0])], [X[1], Y(Math.max(lo, Math.min(hi, solo)))]], 'soft', { w: 2, dash: [5, 6] }), ...['q', 'k'].flatMap((c, i) => [path('l' + i, X.map((x, j) => [x, Y(C[i][j])]), c, { w: 4 }), dots('d' + i, X.map((x, j) => [x, Y(C[i][j])]), c, { size: 7 }), ...X.map((x, j) => tag(`t${i}${j}`, x + (j ? 0.25 : -0.25), Y(C[i][j]) + (i === +(C[1][j] >= C[0][j]) ? 0.12 : -0.12), n2(C[i][j]) + '%', { col: c, size: 15, align: j ? 'left' : 'right' }))]), tag('nk', 0, 4.85, 'more data', { col: 'k', size: 15 }), tag('nq', 0, 4.5, 'same data', { col: 'q', size: 15 }), ...ruler('x', i => X[i], [0, 1], { show: i => (i ? 'bigger model' : 'small model'), name: '' })]; },
      rows: s => { const C = CELL(s); return [['Bigger model helps', `${n2(C[0][1] - C[0][0])} with the same data`], ['', `${n2(C[1][1] - C[1][0])} with more data`], ['Interaction', s.both, { max: 10, both: true, col: 'v' }]]; }, worked: s => (s.both ? `Together they give ${n2(Math.abs(s.both))} points ${s.both > 0 ? 'more' : 'less'} than the two effects added up. The dashed line shows the plain sum.` : 'The lines are parallel: no interaction.'),
      more: 'With 2 levels of one thing and 3 of another you get a 2 × 3 design with 6 combinations. An <b>ablation study</b> in machine learning is related: switch parts of a system off, one by one, to see what each contributes. When you compare models, keep everything else the same, such as the data split and the random seed, or repeat over several seeds.',
      controls: [{ key: 'data', label: 'Effect of more data', min: 0, max: 10, step: 1 }, { key: 'big', label: 'Effect of a bigger model', min: 0, max: 10, step: 1 }, { key: 'both', label: 'Extra when together', min: -10, max: 10, step: 1 }], sweep: { key: 'both', path: [0, 8, -8, 0], ms: 7000, whole: true },
      try: { say: 'make a case where the bigger model helps only if there is also more data.', show: { data: 4, big: 0, both: 5 }, ok: s => s.big === 0 && s.both > 0, won: 'Testing the bigger model alone would have told you it is useless.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>A party trick, solved by simulation</h2><p>How likely is it that two people in a room share a birthday? Most people guess far too low. You need no formula: fill rooms with random birthdays and count. The pink bar is your 95% confidence interval. Watch it shrink.</p>
      <label>People in the room: <output id="folkso"></output><input id="folks" type="range" min="2" max="70" step="1" value="23"></label>
      <div class="pick"><div id="fill"><button data-n="1">Fill one room</button><button data-n="100">100 rooms</button><button data-n="5000">5000 rooms</button></div></div><p id="shared" aria-live="polite"></p>
      <label><input type="checkbox" id="peek"> Show the exact answer</label></div>
      <div><canvas id="year" style="aspect-ratio:1.5;touch-action:auto" role="img" aria-label="The days of a year with the birthdays of the last room"></canvas><canvas id="net" style="aspect-ratio:5;margin-top:12px;touch-action:auto" role="img" aria-label="The estimate with its confidence interval on a scale from 0 to 100 percent"></canvas></div></div>`,
    mount() {
      const A = easel($('year')), B = easel($('net')); let k = 23, room = [], rooms = 0, hits = 0;
      const exact = () => 1 - Array.from({ length: k }, (_, i) => 1 - i / 365).reduce((a, b) => a * b, 1), one = () => { room = Array.from({ length: k }, () => Math.floor(Math.random() * 365)); rooms++; hits += new Set(room).size < k; }, clear = () => { rooms = hits = 0; };
      // Wilson's interval. Unlike the plain one it still makes sense for 0 or all hits.
      const net = () => { const p = hits / rooms, z = 1.96, d = 1 + z * z / rooms, c = (p + z * z / (2 * rooms)) / d, m = z / d * Math.sqrt(p * (1 - p) / rooms + z * z / (4 * rooms * rooms)); return [Math.max(0, c - m), Math.min(1, c + m)]; };
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const cols = 27, rows = 14, g = Math.min(w / cols, h / rows), x0 = (w - g * cols) / 2, seen = {}; for (const d of room) seen[d] = (seen[d] || 0) + 1; const bg = A.hue('line'), q = A.hue('q'), v = A.hue('v');
        for (let d = 0; d < 365; d++) { const x = x0 + (d % cols) * g, y = Math.floor(d / cols) * g; A.c.fillStyle = seen[d] > 1 ? v : seen[d] ? q : bg; A.c.fillRect(x + 1, y + 1, g - 2, g - 2); if (seen[d] > 1) A.text(String(seen[d]), x + g / 2, y + g / 2 + 1, A.hue('card'), 'center'); }
        const [W, H] = B.begin(), X = p => 18 + p * (W - 36), soft = B.hue('soft'), mid = H * 0.42; B.line([[X(0), mid], [X(1), mid]], soft, 1.5); for (const p of [0, 0.25, 0.5, 0.75, 1]) { B.line([[X(p), mid - 4], [X(p), mid + 4]], soft, 1.5); B.text(p * 100 + '%', X(p), H - 12, soft, 'center'); }
        if ($('peek').checked) B.line([[X(exact()), 4], [X(exact()), mid + 18]], B.hue('ink'), 3); if (rooms) { const [a, b] = net(); B.line([[X(a), mid], [X(b), mid]], v, 9); B.dot([X(hits / rooms), mid], 5, B.hue('ink')); }
        $('folkso').textContent = k; const twins = Object.values(seen).filter(c => c > 1).length;
        $('shared').innerHTML = `The last room: ${twins ? `<b>${twins}</b> ${twins === 1 ? 'day is' : 'days are'} shared` : 'no shared birthday'}.<br>So far <b>${hits}</b> of ${rooms} ${rooms === 1 ? 'room' : 'rooms'} had one: <b>${pct(hits / rooms)}</b>.<br>95% interval: ${net().map(x => pct(x)).join(' to ')}.${$('peek').checked ? ` Exact: ${pct(exact())}.` : ''}`;
      }
      $('folks').oninput = () => { k = +$('folks').value; clear(); one(); draw(); }; $('peek').onchange = draw;
      $('fill').onclick = e => { const n = +e.target.closest('button')?.dataset.n; if (!n) return; if (rooms + n > 200000) clear(); for (let i = 0; i < n; i++) one(); draw(); };
      one(); draw(); return draw;
    } },
  builder: {
    inputs: { z: { name: 'z*', cls: 'v', about: 'The critical value for your confidence level from step 1.', get: zStar }, s: { name: 'σ', cls: 'k', about: 'The spread of single people, 8 cm.', get: () => 8 }, r: { name: '√n', about: 'The square root of the number of people from step 1.', get: s => Math.sqrt(s.n) }, m: { name: 'Average', cls: 'q', about: 'The average height you measured.', get: s => s.mean },
      za: { name: 'zα', cls: 'q', about: '1.96, for a false alarm rate of 5%.', get: s => s.za }, zb: { name: 'zβ', cls: 'v', about: '0.84, for a power of 80%.', get: s => s.zb }, d: { name: 'Difference', about: 'The difference you want to detect, from step 3.', get: s => s.diff },
      x: { name: 'x', cls: 'q', about: 'Where the six points of step 5 stand.', get: () => SIX }, y: { name: 'y', cls: 'k', about: 'How high they are.', get: s => s.ry } },
    vary: ['mean', 'za', 'zb', 'diff', 'ry'], blocks: ['divide', 'times', 'sub', 'add', 'square', 'centre', 'dot'],
    tasks: [
      { name: 'Lower end', say: 'Compute the lower end of the confidence interval: average − z* × (σ ÷ √n).', goal: s => s.mean - me(s), recipe: { e: ['divide', 's', 'r'], t: ['times', 'z', 'e'], l: ['sub', 'm', 't'], o: ['out', 'l'] }, remove: ['t'], done: 'Swap Subtract for Add and you have the upper end.' },
      { name: 'People needed', say: 'Compute the sample size for one group: ((zα + zβ) × σ ÷ difference)².', goal: s => ((s.za + s.zb) * 8 / s.diff) ** 2, recipe: { a: ['add', 'za', 'zb'], t: ['times', 'a', 's'], q: ['divide', 't', 'd'], n: ['square', 'q'], o: ['out', 'n'] }, remove: ['a'], done: 'Half the difference needs four times the people.' },
      { name: 'Slope of the line', say: 'Compute the best slope: take the averages out of x and y, then divide their dot product by the dot product of x with itself.', goal: s => line(s.ry).m, recipe: { X: ['centre', 'x'], Y: ['centre', 'y'], a: ['dot', 'X', 'Y'], b: ['dot', 'X', 'X'], q: ['divide', 'a', 'b'], o: ['out', 'q'] }, remove: ['a'], done: 'Three kinds of blocks, and you have fitted a line to data.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(0)

# ${s.level}% confidence interval for an average height
z, sigma, n = ${n2(zStar(s), 4)}, 8, ${s.n}
margin = z * sigma / np.sqrt(n)
print("interval", 170 - margin, "to", 170 + margin)

# how often does such an interval catch the truth?
means = rng.normal(170, sigma, (10_000, n)).mean(axis=1)
print("caught", np.mean(np.abs(means - 170) <= margin))

# power by simulation, ${s.plan === 'two' ? 'two groups' : 'one group against a fixed value'}
d, people = ${s.diff}, ${s.pn}
a = rng.normal(d, sigma, (5000, people)).mean(axis=1)
b = ${s.plan === 'two' ? 'rng.normal(0, sigma, (5000, people)).mean(axis=1)' : '0'}
se = sigma * np.sqrt(${s.plan === 'two' ? 2 : 1} / people)
print("power", np.mean(np.abs(a - b) / se > 1.96))

# maximum likelihood for a bell curve: try many and keep the best
x = np.array([${SEVEN.join(', ')}])
mu, sd = np.meshgrid(np.linspace(2, 9, 141), np.linspace(0.6, 4, 171))
loglike = sum(-np.log(sd) - (v - mu)**2 / (2 * sd**2) for v in x)
best = np.unravel_index(loglike.argmax(), loglike.shape)
print("best centre", mu[best], " spread", sd[best], " data:", x.mean(), x.std())

# line through six points
x, y = np.arange(1, 7), np.array([${s.ry.join(', ')}])
dx = x - x.mean()
slope = dx @ (y - y.mean()) / (dx @ dx)
print("slope", slope)

# Monte Carlo estimate of pi
p = rng.uniform(-1, 1, (${s.dn}, 2))
print("pi is about", 4 * np.mean((p**2).sum(axis=1) <= 1))`,
  about: '<p>Confidence intervals and the height example, power analysis, π from random points, factor analysis and the experimental designs follow the original. It gives 126 people <b>per group</b> for a difference of 2 cm. That number is right for one group compared with a fixed value. Two groups need 252 each, and step 3 shows both. Its introduction also names maximum likelihood, the method of moments and regression, so there are steps on them here. The fifty nets, the drug example, the two changes to a model, the birthday experiment and the block builder are additions. All data is made up.</p>',
});
}
