{
// Steps 1 and 2: 400 people, 160 of whom say yes. 280 of them have a phone, and those say yes more often.
const CROWD = (() => { const kinds = [[140, true, true], [140, false, true], [20, true, false], [100, false, false]].flatMap(([n, yes, phone]) => Array.from({ length: n }, () => ({ yes, phone }))); return Stat.shuffle(kinds, Stat.rng(4)); })(), TRUE = 0.4;
const seat = i => [(i % 20 - 9.5) * 0.33, 5.05 - Math.floor(i / 20) * 0.33], ALL = CROWD.map((_, i) => i), share = (crowd, picked) => picked.filter(i => crowd[i].yes).length / picked.length;
const ask = Stat.keep((frame, n, seed) => Stat.shuffle(frame === 'phone' ? ALL.filter(i => CROWD[i].phone) : ALL, Stat.rng(seed)).slice(0, n));
const people = (crowd, picked, hidden = () => false) => { const on = new Set(picked), some = f => ALL.filter(f).map(seat); return [dots('no', some(i => !crowd[i].yes && !on.has(i)), 'soft', { size: 3, alpha: 0.4 }), dots('yes', some(i => crowd[i].yes && !on.has(i)), 'v', { size: 3, alpha: 0.4 }), segs('hid', some(hidden).flatMap(([x, y]) => [[x - 0.09, y - 0.09], [x + 0.09, y + 0.09]]), 'ink', { w: 1.4, alpha: 0.5 }), dots('NO', some(i => !crowd[i].yes && on.has(i)), 'ink', { size: 6 }), dots('YES', some(i => crowd[i].yes && on.has(i)), 'v', { size: 6 })]; };
const again = (label = 'Ask other people') => ({ type: 'button', label, run: s => ({ seed: s.seed % 900 + 1 }) });
const UNLUCKY = (() => { let i = 1; while (Math.abs(share(CROWD, ask('all', 10, i)) - TRUE) < 0.199) i++; return i; })();
const answer = (s, frame, n) => { const p = share(CROWD, ask(frame, n, s.seed)); return [['Your sample says', p, { max: 1, col: 'v' }], ['Truth', TRUE, { max: 1, col: 'ink' }], ['Off by', `${n2(Math.abs(p - TRUE) * 100, 1)} points`]]; };
// Step 3: the same number of people, but the four districts think differently: 10, 30, 50 and 70% yes.
const district = i => (i % 20 < 10 ? 0 : 1) + (i < 200 ? 0 : 2), TOWN = (() => { const r = Stat.rng(9), out = Array(400); [10, 30, 50, 70].forEach((n, d) => Stat.shuffle(ALL.filter(i => district(i) === d), r).forEach((i, k) => { out[i] = { yes: k < n }; })); return out; })();
const street = i => Math.floor(i / 40) * 2 + (i % 20 < 10 ? 0 : 1), near = ALL.slice().sort((a, b) => V.len(V.sub(seat(a), [-3.2, -1.3])) - V.len(V.sub(seat(b), [-3.2, -1.3]))).slice(0, 40);
const WAYS = {
  simple: ['Simple random', r => Stat.shuffle(ALL, r).slice(0, 40), 'Everyone has the same chance, like names drawn from a hat.'],
  strat: ['Stratified', r => [0, 1, 2, 3].flatMap(d => Stat.shuffle(ALL.filter(i => district(i) === d), r).slice(0, 10)), 'Split the town into groups first, called strata. Then draw at random inside each one.'],
  cluster: ['Cluster', r => { const on = Stat.shuffle(Array.from({ length: 20 }, (_, i) => i), r).slice(0, 2); return ALL.filter(i => on.includes(street(i))); }, 'Pick two small blocks at random and ask everyone who lives there. Little walking, but neighbours often think alike.'],
  every: ['Every 10th', r => { const a = Math.floor(r() * 10); return ALL.filter(i => i % 10 === a); }, 'Random start, then every 10th on the list. Careful: here that always hits the same two columns. If the list has a pattern like that, the sample can be off.'],
  easy: ['Whoever is near', () => near, 'Easy, but not random. It is always the same corner, and asking again does not help.'],
};
const usual = Stat.keep(way => Math.sqrt(Stat.mean(Array.from({ length: 300 }, (_, i) => (share(TOWN, WAYS[way][1](Stat.rng(i + 1))) - TRUE) ** 2))));
// Step 4: two groups with averages 15 ± gap/2, 20 people in the sample.
// The luck of each sample stays the same while the gap changes: `one` holds how far a simple sample leans to the upper group.
const DUEL = (() => { const r = Stat.rng(21); return Array.from({ length: 2000 }, () => { let a = 0, b = 0, lean = 0; for (let i = 0; i < 20; i++) { a += Stat.gauss(r); b += Stat.gauss(r); lean += r() < 0.5 ? -1 : 1; } return [a / 20, b / 20, lean / 20]; }); })(), duel = gap => [DUEL.map(d => d[0] + d[2] * gap / 2), DUEL.map(d => d[1])];
// Step 5: heights with average 170 and SD 8. Many samples of `size` people each.
const tall = v => (v - 170) / 6.4, samples = Stat.keep(size => { const r = Stat.rng(size + 40); return Array.from({ length: 400 }, () => Array.from({ length: size }, () => 170 + 8 * Stat.gauss(r))); }), within = n => 1 - 2 * Stat.above(2 * Math.sqrt(n) / 8);
// Step 6: the standard error for one sample size, measured from 2000 samples.
const se = n => 8 / Math.sqrt(n), SIZES = [4, 9, 16, 36, 64, 100, 144, 196], SEEN = SIZES.map(n => { const r = Stat.rng(n), m = Array.from({ length: 600 }, () => { let a = 0; for (let i = 0; i < n; i++) a += 8 * Stat.gauss(r); return a / n; }); return Stat.sd(m); });
// Step 7: three populations with average 0 and SD 1.
const POPS = { two: ['Two humps', r => (r() < 0.5 ? -1 : 1) * Math.sqrt(1 - 0.09) + 0.3 * Stat.gauss(r), 0], flat: ['Flat', r => (r() - 0.5) * Math.sqrt(12), 0], skew: ['Long tail', r => -Math.log(1 - r()) - 1, 2] };
const drawn = Object.fromEntries(Object.entries(POPS).map(([k, p]) => [k, Stat.growing(p[1], 4000, 33)])), means = (pop, n) => Array.from(drawn[pop](n)[0], x => x / Math.sqrt(n));
// Step 8: the variance of small samples, from a population whose variance is 4.
const small = Stat.growing(r => 2 * Stat.gauss(r), 5000, 77), guesses = n => { const [a, b] = small(n); return Array.from(a, (x, i) => b[i] / n - (x / n) ** 2); }, off = s => (s.by === 'n' ? 1 : s.bn / (s.bn - 1));
// Step 9: one small sample, drawn from again and again.
const WAITS = [2, 3, 3, 4, 5, 6, 7, 9, 12, 19], STATS = { mean: ['Mean', Stat.mean], median: ['Median', a => Stat.quant(a, 0.5)] }, boots = Stat.keep(k => { const r = Stat.rng(8); return Array.from({ length: 2000 }, () => STATS[k][1](WAITS.map(() => WAITS[Math.floor(r() * 10)]))); });

Kit.add({
  id: 'sampling', tab: 'Sampling', title: 'Sampling',
  intro: 'You cannot ask everyone. See how a small, well chosen sample can speak for a whole crowd, and how far off it can be.',
  state: { n: 40, seed: 1, frame: 'phone', fn: 60, way: 'simple', gap: 6, tn: 60, size: 20, sn: 25, pop: 'two', cn: 1, by: 'n', bn: 3, stat: 'mean', bk: 200, groups: [10, 20], weights: [0.5, 0.5], sigma: 8, target: 2 },
  steps: [
    { name: 'A sample', title: 'Ask a few to learn about all', bare: true, r: 3.85, c: [0, 1.4],
      text: 'These 400 people are the <b>population</b>. The pink ones would say yes. You want to know their share but cannot ask everyone, so you ask a <b>sample</b>, the large dots. The true share is a <b>parameter</b>. The share in your sample is a <b>statistic</b>, your best guess at it.',
      draw: s => people(CROWD, ask('all', s.n, s.seed)), rows: s => answer(s, 'all', s.n), worked: 'The gap between the two is the <b>sampling error</b>. Nobody made a mistake. It is the luck of the draw.',
      controls: [{ key: 'n', label: 'People asked', min: 5, max: 400, step: 5 }, again()], sweep: { key: 'n', path: [5, 400], ms: 7000, whole: 5 },
      try: { say: 'ask only 10 people, again and again, until the sample is off by 20 points or more.', show: { n: 10, seed: UNLUCKY }, ok: s => s.n === 10 && Math.abs(share(CROWD, ask('all', 10, s.seed)) - TRUE) > 0.199, won: 'With 10 people that happens often. Try the same with 200.' } },
    { name: 'Who is missing', title: 'A big sample of the wrong people', bare: true, r: 3.85, c: [0, 1.4],
      text: 'Now you ask by phone. The crossed out people have no phone, so they can never be picked. They say yes less often. Ask more people and watch: the result settles, but on the <b>wrong value</b>. This is <b>coverage error</b>, and more data does not cure it.',
      draw: s => people(CROWD, ask(s.frame, s.fn, s.seed), i => s.frame === 'phone' && !CROWD[i].phone), rows: s => answer(s, s.frame, s.fn), worked: s => (s.frame === 'phone' ? 'Among people with a phone, 50% say yes. In the whole crowd it is 40%.' : 'Now everyone can be picked, so more people means a better result.'),
      more: 'The list you draw from is called the <b>sampling frame</b>. The same happens with training data for AI: a model trained on photos from one country may work badly elsewhere, however many photos there are.',
      controls: [{ type: 'choice', key: 'frame', label: 'List to draw from', options: [['phone', 'People with a phone'], ['all', 'Everyone']] }, { key: 'fn', label: 'People asked', min: 10, max: 280, step: 10 }, again()], sweep: { key: 'fn', path: [10, 280], ms: 6000, whole: 10 },
      try: { say: 'get a result you can trust: fix the list, and ask at least 150 people.', show: { frame: 'all', fn: 200 }, ok: s => s.frame === 'all' && s.fn >= 150, won: 'First the right list, then the size.' } },
    { name: 'Ways to pick', title: 'Five ways to pick 40 people', bare: true, r: 3.85, c: [0, 1.4],
      text: 'This town has four districts, and they do not think alike: 10%, 30%, 50% and 70% say yes. Every method below picks 40 people. Press the button a few times and see how the picks jump about.',
      draw: s => [...people(TOWN, WAYS[s.way][1](Stat.rng(s.seed))), path('v', [[0, 5.3], [0, -1.45]], 'ink', { w: 1.6, alpha: 0.6 }), path('h', [[-3.35, 1.915], [3.35, 1.915]], 'ink', { w: 1.6, alpha: 0.6 })],
      rows: s => { const p = WAYS[s.way][1](Stat.rng(s.seed)); return [['Your sample says', share(TOWN, p), { max: 1, col: 'v' }], ['Truth', TRUE, { max: 1, col: 'ink' }], ['Per district', [0, 1, 2, 3].map(d => p.filter(i => district(i) === d).length).join(', ')], ['Usually off by', `${n2(usual(s.way) * 100, 1)} points`]]; }, worked: s => WAYS[s.way][2],
      more: 'The first four are <b>probability sampling</b>: everyone has a known chance of being picked, so you can work out how far off you may be. The last is <b>convenience sampling</b>. Two more of that kind: <b>quota sampling</b> fills fixed numbers per group with whoever is easy to find, and <b>snowball sampling</b> lets people bring in others they know. “Usually off by” comes from 300 repeats.',
      controls: [{ type: 'choice', key: 'way', label: 'Method', options: Object.entries(WAYS).map(([k, v]) => [k, v[0]]) }, again('Pick again')],
      try: { say: 'find the method that always takes the same number from every district.', show: { way: 'strat' }, ok: s => s.way === 'strat', won: 'Every group is heard. That also makes the result steadier, as the next step shows.' } },
    { name: 'Using groups', title: 'Why stratified samples are steadier', ...CHART,
      text: 'Two groups, half of the population each, and you want the overall average. We drew 2000 samples of 20 people both ways and plotted the results. A <b>simple</b> sample (blue) may catch 13 from one group and 7 from the other. A <b>stratified</b> one (pink) always takes 10 and 10.',
      draw: s => { const [a, b] = duel(s.gap), N = 44, w = 6.6 / N, H = 2.4, bars = (id, v, col) => tally(v, -3.3, 3.3, N).map((n, i) => box(id + i, -3.3 + i * w, w, n / 2000 / w * H, col, { alpha: 1.7, edge: false })); return [...bars('a', a, 'q'), ...bars('b', b, 'v'), path('m', [[0, 0], [0, 4.6]], 'ink', { w: 1.6, dash: [5, 5] }), tag('mt', 0, 4.8, 'truth', { col: 'ink', size: 14 }), ...ruler('x', v => v - 15, [12, 13, 14, 15, 16, 17, 18], { name: 'average of one sample' })]; },
      rows: s => { const [a, b] = duel(s.gap).map(v => Stat.sd(v)); return [['Simple: spread', a, { max: 1.4, col: 'q' }], ['Stratified: spread', b, { max: 1.4, col: 'v' }]]; }, worked: s => (s.gap ? `The groups average ${n2(15 - s.gap / 2)} and ${n2(15 + s.gap / 2)}. The farther apart they are, the more it pays to fix the mix.` : 'Both groups are alike, so it does not matter whom you pick.'),
      more: 'In machine learning, a <b>stratified split</b> does the same for training and test data. If only 5% of the examples are of a rare kind, it makes sure that both parts get their 5%.',
      controls: [{ key: 'gap', label: 'Distance between the groups', min: 0, max: 10, step: 1 }], sweep: { key: 'gap', path: [6, 0, 10], ms: 6000, whole: true },
      try: { say: 'find the case where stratifying brings nothing.', show: { gap: 0 }, ok: s => s.gap === 0, won: 'Strata only help if the groups differ.' } },
    { name: 'Many samples', title: 'What if you had drawn another sample?', ...CHART,
      text: 'The blue curve is the height of everyone. Draw a sample (orange dots) and mark its average. Draw another one, and another. The averages pile up as pink bars. This pile is the <b>sampling distribution</b>. It is much narrower than the blue curve, because tall and short people even out.',
      draw: s => { const all = samples(s.size).slice(0, s.tn), m = all.map(Stat.mean), N = 100, w = 40 / N, c = tally(m, 150, 190, N), top = Math.max(...c, 1); return [under('pop', x => Stat.pdf(x * 6.4 + 170, 170, 8) * 34, -3.3, 3.3, 'q', { alpha: 0.7 }), curve('popl', x => Stat.pdf(x * 6.4 + 170, 170, 8) * 34, 'q', { from: -3.3, to: 3.3, w: 3 }), ...c.map((n, i) => box('m' + i, tall(150 + i * w), w / 6.4, n / top * 3.6, 'v', { alpha: 3, edge: false })), dots('one', all.at(-1).map(v => [tall(v), 4.4]), 'k', { size: 4, alpha: 0.75 }), path('now', [[tall(m.at(-1)), 4.2], [tall(m.at(-1)), 4.6]], 'ink', { w: 4 }), tag('nt', tall(m.at(-1)), 4.85, `this sample: ${n2(m.at(-1), 1)}`, { col: 'ink', size: 14 }), ...ruler('x', tall, [150, 160, 170, 180, 190], { name: 'height in cm' })]; },
      rows: s => { const m = samples(s.size).slice(0, s.tn).map(Stat.mean); return [['Average of averages', n2(Stat.mean(m)) + ' cm'], ['Their spread', n2(Stat.sd(m)) + ' cm'], ['Within 2 cm of 170', within(s.size), { max: 1, col: 'v' }]]; }, worked: 'The last row is the exact chance for one sample of this size.',
      controls: [{ key: 'tn', label: 'Samples drawn', min: 1, max: 400, step: 1 }, { key: 'size', label: 'People per sample', min: 5, max: 100, step: 1 }], sweep: { key: 'tn', path: [1, 400], ms: 9000, whole: true },
      try: { say: 'find the smallest samples that land within 2 cm of the truth 95% of the time.', show: { size: 62 }, ok: s => s.size === 62 || s.size === 61, won: 'About 62 people are enough, whether the country has one million people or a hundred.' } },
    { name: 'Standard error', title: 'Four times the work, half the error', ...CHART,
      text: 'The spread of the averages has its own name, the <b>standard error</b>: <b>SE = σ ÷ √n</b>. Here σ is the spread of single people, 8 cm. The curve drops fast at first and then hardly at all. The dots were measured from 600 samples each. They follow the formula.',
      draw: s => { const X = n => n / 31 - 3.2, y = v => v * 1.05; return [curve('f', x => y(se(Math.max(0.5, (x + 3.2) * 31))), 'q', { from: -3.17, to: 3.3, n: 300, w: 4 }), dots('seen', SIZES.map((n, i) => [X(n), y(SEEN[i])]), 'k', { size: 5 }), path('d', [[X(s.sn), 0], [X(s.sn), y(se(s.sn))], [-3.2, y(se(s.sn))]], 'v', { w: 2, dash: [5, 5] }), dots('p', [[X(s.sn), y(se(s.sn))]], 'v', { size: 8, grab: 'sn' }), path('ay', [[-3.2, 0], [-3.2, 5]], 'soft', { w: 1.6 }), ...[1, 2, 3, 4].map(v => tag('y' + v, -3.28, y(v), v + ' cm', { align: 'right' })), ...ruler('x', X, [0, 50, 100, 150, 200], { name: 'people in the sample' })]; },
      hint: 'Drag the circled point.', rows: s => [['n', String(s.sn)], ['Standard error', `8 ÷ √${s.sn} = ${n2(se(s.sn))} cm`]], worked: s => `Four times as many people, ${4 * s.sn}, would give ${n2(se(4 * s.sn))} cm.`,
      controls: [{ key: 'sn', label: 'People in the sample', min: 4, max: 200, step: 1, drag: p => (p[0] + 3.2) * 31 }], sweep: { key: 'sn', path: [4, 200], ms: 6000, whole: true },
      try: { say: 'with 25 people the standard error is 1.6 cm. How many do you need for half of that?', show: { sn: 100 }, ok: s => s.sn === 100, won: 'Not 50 but 100, because of the square root.' } },
    { name: 'Central limit', title: 'Almost any crowd ends in a bell', ...CHART,
      text: 'Pick a population with any odd shape. With n = 1 you see that shape. Now average n values at a time, 4000 times over. As n grows, the averages settle into the <b>bell curve</b>, whatever you started with. This is the <b>central limit theorem</b>.',
      draw: s => { const N = 40, c = tally(means(s.pop, s.cn), -3.25, 3.25, N), w = 6.5 / N, d = c.map(n => n / 4000 / w), H = Math.min(9.5, 4.6 / Math.max(...d)); return [...d.map((v, i) => box('b' + i, -3.25 + i * w, w, v * H, 'q', { alpha: 1.6 })), curve('n', z => Stat.pdf(z) * H, 'v', { from: -3.3, to: 3.3, w: 4 }), ...ruler('x', z => z, [-3, -2, -1, 0, 1, 2, 3], { name: 'standard errors from the true average' })]; },
      rows: s => [['Values averaged', String(s.cn)], ['Skewness left', n2(POPS[s.pop][2] / Math.sqrt(s.cn))], ['Within 2 SE', pct(Stat.mean(means(s.pop, s.cn).map(z => +(Math.abs(z) < 2)))) + ', bell: 95.4%']], worked: 'The width is always measured in standard errors, so you can compare the shape. In centimetres the pile would get narrower and narrower.',
      more: 'It needs three things: the values do not influence each other, they all come from the same population, and that population has a finite variance. A common rule of thumb is n = 30. Even shapes need less, very lopsided ones need more.',
      controls: [{ type: 'choice', key: 'pop', label: 'Population', options: Object.entries(POPS).map(([k, v]) => [k, v[0]]) }, { key: 'cn', label: 'Values averaged, n', min: 1, max: 50, step: 1 }], sweep: { key: 'cn', path: [1, 50], ms: 8000, whole: true },
      try: { say: 'take the population with the long tail and find an n that brings its skewness below 0.4.', show: { pop: 'skew', cn: 30 }, ok: s => s.pop === 'skew' && 2 / Math.sqrt(s.cn) < 0.4, won: 'It takes about 26 values. The two even shapes look like a bell much sooner.' } },
    { name: 'N minus one', extra: true, title: 'Small samples look too calm', ...CHART,
      text: 'How spread out is the population? Its true variance is 4. We took 5000 small samples and worked out the variance of each. Dividing by N gives too little on average, because each sample is measured from its <b>own</b> average, which always sits in its middle. Dividing by <b>N − 1</b> repairs that.',
      draw: s => { const v = guesses(s.bn).map(x => x * off(s)), X = x => x * 0.54 - 3.2, N = 40, c = tally(v, 0, 12, N), w = 12 * 0.54 / N, top = Math.max(...c), m = Stat.mean(v); return [...c.map((n, i) => box('b' + i, -3.2 + i * w, w, n / top * 3.6, 'q', { alpha: 1.5 })), path('t', [[X(4), 0], [X(4), 4.2]], 'ink', { w: 2.5, dash: [6, 5] }), tag('tt', X(4) + 0.1, 4.4, 'truth: 4', { col: 'ink', size: 15, align: 'left' }), path('m', [[X(m), 0], [X(m), 3.8]], 'k', { w: 4 }), tag('mt', X(m) - 0.1, 4, `average ${n2(m)}`, { col: 'k', size: 15, align: 'right' }), ...ruler('x', X, [0, 2, 4, 6, 8, 10, 12], { name: 'variance of one small sample' })]; },
      rows: s => [['Average result', n2(Stat.mean(guesses(s.bn)) * off(s))], ['In theory', s.by === 'n' ? `4 × ${s.bn - 1} ÷ ${s.bn} = ${n2(4 * (s.bn - 1) / s.bn)}` : '4']], worked: 'For large samples the difference hardly matters.',
      more: 'This is called <b>Bessel’s correction</b>. NumPy divides by N unless you write ddof=1. Pandas and PyTorch divide by N − 1 by default. So two programs can give two answers for the same data.',
      controls: [{ type: 'choice', key: 'by', label: 'Divide by', options: [['n', 'N'], ['n1', 'N − 1']] }, { key: 'bn', label: 'Sample size N', min: 2, max: 20, step: 1 }], sweep: { key: 'bn', path: [2, 20], ms: 6000, whole: true },
      try: { say: 'keep dividing by N. What is the smallest sample for which the average is no more than 10% too low?', show: { by: 'n', bn: 10 }, ok: s => s.by === 'n' && s.bn === 10, won: '9 ÷ 10 is 0.9, so 10% are missing.' } },
    { name: 'Bootstrap', extra: true, title: 'Learn from the one sample you have', ...CHART,
      text: 'In real life you get one sample, not thousands. Here are ten waiting times. The <b>bootstrap</b> pretends they are the population: draw ten from them, <b>putting each back</b>, and note the result. Repeat many times. The spread shows how far you may be off, for any statistic you like.',
      draw: s => { const v = boots(s.stat).slice(0, s.bk), X = x => x * 0.49 - 3.2, N = 26, c = tally(v, -0.25, 12.75, N), w = 13 * 0.49 / N, top = Math.max(...c, 1), [a, b] = [0.025, 0.975].map(q => Stat.quant(v, q)); return [...c.map((n, i) => box('b' + i, X(-0.25) + i * w, w, n / top * 3.2, 'q', { alpha: 1.6 })), path('ci', [[X(a), 3.75], [X(b), 3.75]], 'v', { w: 7 }), tag('ct', X((a + b) / 2), 4.1, 'middle 95%', { col: 'v', size: 15 }), dots('o', pile(WAITS.filter(x => x < 13), X, { size: 0.245, y: 4.65 }), 'k', { size: 5 }), tag('ot', X(12.3), 5.15, '19 is off the chart', { align: 'right' }), ...ruler('x', X, [0, 2, 4, 6, 8, 10, 12], { name: 'minutes' })]; },
      rows: s => { const v = boots(s.stat).slice(0, s.bk); return [[`${STATS[s.stat][0]} of your sample`, n2(STATS[s.stat][1](WAITS))], ['Spread of the redraws', n2(Stat.sd(v))], ['Middle 95%', `${n2(Stat.quant(v, 0.025))} to ${n2(Stat.quant(v, 0.975))}`]]; }, worked: `The ten times (orange): ${WAITS.join(', ')} minutes.`,
      more: 'With only ten values the answer is rough. The bootstrap cannot invent what the sample does not contain. Random forests, a popular machine learning method, train each of their trees on such a redraw.',
      controls: [{ type: 'choice', key: 'stat', label: 'Statistic', options: Object.entries(STATS).map(([k, v]) => [k, v[0]]) }, { key: 'bk', label: 'Redraws', min: 10, max: 2000, step: 10 }], sweep: { key: 'bk', path: [10, 2000], ms: 6000, whole: 10 },
      try: { say: 'compare the two statistics after 1000 redraws or more. Leave on the one that jumps about less for this sample.', show: { stat: 'median', bk: 2000 }, ok: s => s.stat === 'median' && s.bk >= 1000, won: 'The one long wait of 19 minutes shakes the mean. The median is steadier here.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>The bell from falling balls</h2><p>At every pin a ball bounces left or right at random. Nobody can say where one ball ends up. But its place is the sum of many small random steps, so the pile takes the shape of a bell. The line shows what chance predicts.</p>
      <label>Rows of pins: <output id="pinso"></output><input id="pins" type="range" min="2" max="16" step="1" value="12"></label><label>Chance to go right: <output id="leano"></output><input id="lean" type="range" min="10" max="90" step="5" value="50"></label>
      <div class="pick"><div id="drop"><button data-n="1">Drop one</button><button data-n="100">Drop 100</button><button data-n="0">Clear</button></div></div><p id="fell" aria-live="polite"></p></div>
      <div><canvas id="board" style="aspect-ratio:0.95;touch-action:auto" role="img" aria-label="A board with pins. Balls fall and pile up below"></canvas></div></div>`,
    mount() {
      const A = easel($('board')), canvas = $('board'); let rows = 12, p = 0.5, count = [], balls = [], wait = 0, frame = 0, last = 0;
      const clear = () => { count = Array(rows + 1).fill(0); balls = []; wait = 0; }, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
      const odds = k => { let c = 1; for (let i = 0; i < k; i++) c = c * (rows - i) / (i + 1); return c * p ** k * (1 - p) ** (rows - k); };
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const gap = w / (rows + 2), top = 18, split = h * 0.56, step = (split - top) / rows, floor = h - 24, X = (r, k) => w / 2 + (k - r / 2) * gap, total = count.reduce((a, b) => a + b, 0), best = Math.max(...Array.from({ length: rows + 1 }, (_, k) => odds(k))), tall = floor - split - 26;
        const scale = Math.max(best, ...count.map(c => c / Math.max(20, total))), soft = A.hue('soft'), q = A.hue('q');
        for (let r = 0; r < rows; r++) for (let k = 0; k <= r; k++) A.dot([X(r, k), top + r * step + step * 0.5], Math.min(3.5, gap * 0.14), soft);
        count.forEach((c, k) => { const b = c / Math.max(20, total) / scale * tall; A.c.fillStyle = q; A.c.globalAlpha = 0.55; A.c.fillRect(X(rows, k) - gap * 0.44, floor - b, gap * 0.88, b); A.c.globalAlpha = 1; if (gap > 22 && c) A.text(String(c), X(rows, k), floor + 13, soft, 'center'); });
        A.line(count.map((_, k) => [X(rows, k), floor - odds(k) / scale * tall]), A.hue('v'), 3); A.line([[0, floor], [w, floor]], soft, 1.5);
        for (const b of balls) { const r = Math.min(rows, Math.floor(b.t)), u = b.t - r, k = b.way.slice(0, r).reduce((a, x) => a + x, 0), nx = r < rows ? k + b.way[r] : k; A.dot([X(r, k) + (X(Math.min(rows, r + 1), nx) - X(r, k)) * u, top + (r + u) * step + Math.abs(Math.sin(u * Math.PI)) * -step * 0.25], Math.min(6, gap * 0.26), A.hue('k')); }
        $('pinso').textContent = rows; $('leano').textContent = pct(p, 0); const n = total;
        $('fell').innerHTML = n ? `<b>${n}</b> ${n === 1 ? 'ball' : 'balls'}. They went right ${n2(count.reduce((a, c, k) => a + c * k, 0) / n)} times on average. Expected: ${rows} × ${n2(p)} = ${n2(rows * p)}.` : 'Drop some balls.';
      }
      function tick(t) { frame = 0; if (!canvas.isConnected) return; const d = Math.min(50, t - last); last = t; if (wait) { const n = Math.min(wait, 2); for (let i = 0; i < n; i++) add(Math.random() * 0.6); wait -= n; } for (const b of balls) b.t += d / 90; balls = balls.filter(b => { if (b.t < rows) return true; count[b.way.reduce((a, x) => a + x, 0)]++; return false; }); draw(); if (balls.length || wait) go(); }
      const add = t => balls.push({ t: -t, way: Array.from({ length: rows }, () => +(Math.random() < p)) }), go = () => { if (!frame) { frame = requestAnimationFrame(tick); } };
      $('drop').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n === undefined) return; if (!+n) clear(); else if (still()) for (let i = 0; i < +n; i++) count[Array.from({ length: rows }, () => +(Math.random() < p)).reduce((a, x) => a + x, 0)]++; else { wait = Math.min(1000, wait + +n); last = performance.now(); go(); } draw(); };
      $('pins').oninput = () => { rows = +$('pins').value; clear(); draw(); }; $('lean').oninput = () => { p = +$('lean').value / 100; clear(); draw(); };
      clear(); for (let i = 0; i < 60; i++) count[Array.from({ length: rows }, () => +(Math.random() < p)).reduce((a, x) => a + x, 0)]++; draw(); return draw;
    } },
  builder: {
    inputs: { g: { name: 'Group results', cls: 'q', about: 'The average found in each of two groups.', get: s => s.groups }, w: { name: 'Group shares', cls: 'k', about: 'How large each group is in the population.', get: s => s.weights },
      s: { name: 'σ', cls: 'v', about: 'The spread of single people, 8 cm in step 6.', get: s => s.sigma }, n: { name: 'n', cls: 'q', about: 'People in the sample, from step 6.', get: s => s.sn }, t: { name: 'Wanted SE', cls: 'k', about: 'The standard error you would like to reach, in cm.', get: s => s.target } },
    vary: ['groups', 'weights', 'sigma', 'target'], blocks: ['dot', 'root', 'divide', 'square', 'times'],
    tasks: [
      { name: 'Standard error', say: 'Compute the standard error: σ ÷ √n.', goal: s => s.sigma / Math.sqrt(s.sn), recipe: { r: ['root', 'n'], e: ['divide', 's', 'r'], o: ['out', 'e'] }, remove: ['r'], done: 'Three numbers you know tell you how far off you may be.' },
      { name: 'Combine two groups', say: 'Compute the overall average from a stratified sample: each group’s result times its share.', goal: s => V.dot(s.groups, s.weights), recipe: { d: ['dot', 'g', 'w'], o: ['out', 'd'] }, remove: ['d'], done: 'If one group makes up 80% of the population, its result has to count for 80%.' },
      { name: 'How many people?', say: 'Turn the formula round: how large must n be for the wanted standard error? It is (σ ÷ SE)².', goal: s => (s.sigma / s.target) ** 2, recipe: { q: ['divide', 's', 't'], n1: ['square', 'q'], o: ['out', 'n1'] }, remove: ['q'], done: 'For an SE of 2 cm you need 16 people. For 1 cm it is 64.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(0)

# a crowd of 400 in which 40% say yes
crowd = np.array([1] * 160 + [0] * 240)
sample = rng.choice(crowd, size=${s.n}, replace=False)
print("sample says", sample.mean(), " truth", crowd.mean())

# simple against stratified, two groups ${s.gap} apart
a = rng.normal(${n2(15 - s.gap / 2)}, 1, 500)
b = rng.normal(${n2(15 + s.gap / 2)}, 1, 500)
both = np.concatenate([a, b])
simple = [rng.choice(both, 20, replace=False).mean() for _ in range(2000)]
strat = [(rng.choice(a, 10, replace=False).mean() + rng.choice(b, 10, replace=False).mean()) / 2 for _ in range(2000)]
print("spread: simple", np.std(simple), " stratified", np.std(strat))

# standard error, formula and simulation
n = ${s.sn}
means = rng.normal(170, 8, (5000, n)).mean(axis=1)
print("SE formula", 8 / np.sqrt(n), " simulated", means.std())

# central limit theorem with a lopsided population
z = (rng.exponential(1, (5000, ${s.cn})).mean(axis=1) - 1) * np.sqrt(${s.cn})
print("within 2 SE:", np.mean(np.abs(z) < 2), " bell curve: 0.954")

# dividing by N and by N - 1, true variance 4
small = rng.normal(0, 2, (100_000, ${s.bn}))
print("by N", small.var(axis=1).mean(), " by N - 1", small.var(axis=1, ddof=1).mean())

# bootstrap
waits = np.array([${WAITS.join(', ')}])
redraws = np.${s.stat}(rng.choice(waits, (${s.bk}, 10)), axis=1)
print("${s.stat}", np.${s.stat}(waits), " middle 95%", np.percentile(redraws, [2.5, 97.5]))`,
  about: '<p>Population and sample, coverage error, the sampling methods, the sampling distribution, the standard error and the central limit theorem follow the original. It names the bootstrap at the start; the step on it is new. The crowd, the comparison in steps 3 and 4, the N − 1 simulation, the falling balls and the block builder are additions. All people and answers are made up. The samples use fixed random numbers, so pictures stay the same while you move a slider.</p>',
});
}
