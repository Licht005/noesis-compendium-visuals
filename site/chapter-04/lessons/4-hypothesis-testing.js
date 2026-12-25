{
// Bolts that should be 10 cm long, with a spread of 0.9 cm.
const bolts = Stat.keep(n => { const r = Stat.rng(17); return Array.from({ length: n }, () => 10 + 0.15 * Stat.gauss(r)); }), bolt = v => (v - 10) * 5.3, asFar = s => bolts(s.worlds).filter(m => Math.abs(m - 10) >= Math.abs(s.xb - 10) - 1e-9).length;
const zOf = s => (s.xb - 10) / (s.sg / Math.sqrt(s.n)), both = z => 2 * Stat.above(Math.abs(z)), H = 9.5;
const bell = (id, col = 'q', more) => curve(id, z => Stat.pdf(z) * H, col, { from: -3.3, to: 3.3, w: 4, ...more }), tail = (id, a, b, col, more) => under(id, z => Stat.pdf(z) * H, a, b, col, { alpha: 2.6, ...more }), Z = [-3, -2, -1, 0, 1, 2, 3], unit = z => z, clip = z => Math.max(-3.3, Math.min(3.3, z));
// Step 4: which side counts as extreme.
const ASK = { both: ['Different?', z => both(z), a => [-Stat.zOf(1 - a / 2), Stat.zOf(1 - a / 2)]], up: ['Longer?', z => Stat.above(z), a => [-Infinity, Stat.zOf(1 - a)]], down: ['Shorter?', z => Stat.below(z), a => [Stat.zOf(a), Infinity]] }, LEVEL = { 5: 0.05, 1: 0.01 }, LEVELS = [['5', '5%'], ['1', '1%']];
// Step 5: what the test does if the true length is 10 + delta.
const power = s => { const e = 0.9 / Math.sqrt(s.pn), c = Stat.zOf(1 - LEVEL[s.al] / 2); return { e, c: c * e, power: Stat.above(c - s.delta / e) + Stat.below(-c - s.delta / e) }; };
// Step 6: 100 tests in a world where nothing is ever going on.
const luck = Stat.keep(seed => { const r = Stat.rng(seed + 300); return Array.from({ length: 100 }, () => both(Stat.gauss(r))); }), alarms = s => luck(s.seed).slice(0, s.m).filter(p => p < LEVEL[s.al]).length, any = s => 1 - (1 - LEVEL[s.al]) ** s.m;
// Step 7: Student's t.
const star = n => Stat.tStar(0.95, n - 1);
// Step 8: two models, tested on the same eight pieces of data.
const PIECES = [88, 90.5, 86.5, 93, 91, 95, 89.5, 92.5], NOISE = [0.3, -0.5, 0.6, -0.2, -0.6, 0.4, 0.5, -0.5], better = s => PIECES.map((x, i) => x + s.gain + NOISE[i]);
const paired = s => { const d = better(s).map((x, i) => x - PIECES[i]), e = Stat.sd(d, 1) / Math.sqrt(8), t = Stat.mean(d) / e; return { e, t, df: 7, p: Stat.tBoth(t, 7) }; }, apart = s => { const b = better(s), e = Math.sqrt((Stat.vari(b, 1) + Stat.vari(PIECES, 1)) / 8), t = (Stat.mean(b) - Stat.mean(PIECES)) / e; return { e, t, df: 14, p: Stat.tBoth(t, 14) }; };
// Step 9: three groups of eight. The dots inside a group always average 0 before they are moved.
const INSIDE = [1, 2, 3].map(g => { const r = Stat.rng(g + 60), a = Stat.centre(Array.from({ length: 8 }, () => Stat.gauss(r))), d = Stat.sd(a, 1); return a.map(x => x / d); }), LIFT = [-1, 0.2, 0.8], groups = s => INSIDE.map((g, i) => g.map(x => 2.4 + LIFT[i] * s.shift + x * s.mess));
const anova = s => { const G = groups(s), m = G.map(Stat.mean), between = 8 * Stat.vari(m, 1), inside = Stat.mean(G.map(g => Stat.vari(g, 1))); return { between, inside, F: between / inside, p: Stat.fAbove(between / inside, 2, 21) }; };
// Step 10: 100 cars against a claim about their colours.
const CLAIM = [50, 30, 20], PAINT = ['red', 'blue', 'green'], seen = s => [s.red, s.blue, 100 - s.red - s.blue], chi = s => seen(s).reduce((a, o, i) => a + (o - CLAIM[i]) ** 2 / CLAIM[i], 0);
// Step 11: every value of one group against every value of the other.
const LOW = [1, 2, 3, 4, 5], HIGH = s => [6, 7, 8, 9, s.wild], wins = s => HIGH(s).reduce((n, b) => n + LOW.filter(a => b > a).length, 0), tWild = s => { const b = HIGH(s), t = (Stat.mean(b) - 3) / Math.sqrt((Stat.vari(LOW, 1) + Stat.vari(b, 1)) / 5); return { t, p: Stat.tBoth(t, 8) }; };

Kit.add({
  id: 'hypothesis-testing', tab: 'Testing', title: 'Hypothesis testing',
  intro: 'Is it a real effect, or just luck? Imagine a world where nothing is going on, and check how well your data would fit in there.',
  state: { worlds: 100, xb: 10.3, n: 36, sg: 0.9, z: 1, ask: 'both', al: '5', zt: 1.8, pn: 36, delta: 0.3, m: 40, seed: 1, tn: 4, gain: 0, how: 'pairs', shift: 0.8, mess: 0.4, red: 45, blue: 35, wild: 10, scoreA: [88, 90, 86, 93], scoreB: [89, 92, 87, 95], err: 0.3 },
  steps: [
    { name: 'Just luck?', title: 'A world where nothing is wrong', ...CHART,
      text: 'A factory says its bolts are 10 cm long on average. You measure 36 and get 10.3 cm. Is the claim wrong, or was it luck? Assume the claim is true: that is the <b>null hypothesis</b>, H₀. The bars show the averages that 36 bolts would give in that world. How unusual is yours?',
      draw: s => { const N = 60, w = 1.2 / N, c = tally(bolts(s.worlds), 9.4, 10.6, N), top = Math.max(...c, 1), far = Math.abs(s.xb - 10); return [...c.map((n, i) => { const v = 9.4 + (i + 0.5) * w; return box('b' + i, bolt(9.4 + i * w), w * 5.3, n / top * 3.7, Math.abs(v - 10) >= far ? 'v' : 'q', { alpha: 2.4, edge: false }); }), path('you', [[bolt(s.xb), 0], [bolt(s.xb), 4.2]], 'k', { w: 4 }), dots('grip', [[bolt(s.xb), 4.2]], 'k', { size: 6, grab: 'xb' }), tag('yt', bolt(s.xb), 4.65, `you: ${n2(s.xb)} cm`, { col: 'k', size: 15 }), ...ruler('x', bolt, [9.4, 9.6, 9.8, 10, 10.2, 10.4, 10.6], { name: 'average of 36 bolts, in cm' })]; },
      hint: 'Drag the circled point.', rows: s => [['Trials with H₀ true', String(s.worlds)], ['As far off as you', s.worlds ? `${asFar(s)} of ${s.worlds}` : 'none yet'], ...(s.worlds ? [['Share', asFar(s) / s.worlds, { max: 1, col: 'v' }]] : [])], worked: 'Pink bars are at least as far from 10 as your result, on either side.',
      more: 'The opposite claim, “the average is not 10”, is the <b>alternative hypothesis</b>, H₁. A test never proves it. It only tells you how badly the data fits H₀.',
      controls: [{ key: 'worlds', label: 'Trials', min: 0, max: 2000, step: 20 }, { key: 'xb', label: 'Your average', min: 9.5, max: 10.5, step: 0.02, drag: p => 10 + p[0] / 5.3 }], sweep: { key: 'worlds', path: [0, 2000], ms: 6000, whole: 20 },
      try: { say: 'run 1000 trials or more. Then find an average that fewer than 1 in 100 of them reach.', show: { worlds: 2000, xb: 10.44 }, ok: s => s.worlds >= 1000 && asFar(s) / s.worlds < 0.01, won: 'If H₀ were true, you would hardly ever see such a result. So H₀ becomes hard to believe.' } },
    { name: 'Test statistic', title: 'How many standard errors off?', ...CHART,
      text: 'You do not need to simulate. The averages follow a bell curve whose width is the standard error, σ ÷ √n. So count how many standard errors your result is away from the claim: <b>z = (average − claim) ÷ SE</b>. This one number is the <b>test statistic</b>.',
      draw: s => { const e = s.sg / Math.sqrt(s.n) * 5.3, z = zOf(s); return [curve('b', x => Math.exp(-((x / e) ** 2) / 2) * 3.4, 'q', { from: -3.3, to: 3.3, n: 240, w: 4 }), ...[-3, -2, -1, 1, 2, 3].filter(k => Math.abs(k * e) < 3.3).flatMap(k => [path('s' + k, [[k * e, 0], [k * e, 3.7]], 'soft', { w: 1.3, dash: [4, 5] }), ...(Math.abs(k * e - bolt(s.xb)) > 0.2 ? [tag('st' + k, k * e, 3.9, n2(k))] : [])]), path('c', [[0, 0], [0, 3.7]], 'ink', { w: 2 }), path('you', [[bolt(s.xb), 0], [bolt(s.xb), 4.3]], 'k', { w: 4 }), tag('yt', bolt(s.xb), 4.6, `z = ${n2(z)}`, { col: 'k', size: 16 }), ...ruler('x', bolt, [9.4, 9.6, 9.8, 10, 10.2, 10.4, 10.6], { name: 'average length in cm' })]; },
      rows: s => [['Standard error', `${n2(s.sg)} ÷ √${s.n} = ${n2(s.sg / Math.sqrt(s.n), 3)}`], ['z', `${n2(s.xb - 10)} ÷ ${n2(s.sg / Math.sqrt(s.n), 3)} = ${n2(zOf(s))}`]], worked: 'The numbers at the dashed lines count standard errors. All bells are drawn equally tall, so that you can compare their width.',
      controls: [{ key: 'xb', label: 'Your average', min: 9.5, max: 10.5, step: 0.02 }, { key: 'n', label: 'Bolts measured', min: 4, max: 100, step: 1 }, { key: 'sg', label: 'Spread σ', min: 0.3, max: 1.5, step: 0.1 }], sweep: { key: 'n', path: [4, 100], ms: 6000, whole: true },
      try: { say: 'stay at 10.3 cm and σ = 0.9. How many bolts turn this result into z = 3?', show: { xb: 10.3, sg: 0.9, n: 81 }, ok: s => Math.abs(s.xb - 10.3) < 1e-6 && Math.abs(s.sg - 0.9) < 1e-6 && s.n === 81, won: 'The same 0.3 cm says more when it comes from more bolts.' } },
    { name: 'p-value', title: 'How surprising is that?', ...CHART,
      text: 'The <b>p-value</b> is the chance of a result at least as extreme as yours, <b>if H₀ is true</b>. It is the pink area. A small p means: in a world without an effect, you would rarely see this. Before looking at the data you choose a limit, the <b>significance level</b> α. If p is not above it, you <b>reject H₀</b>.',
      draw: s => [tail('l', -3.3, clip(-s.z), 'v'), tail('r', clip(s.z), 3.3, 'v'), bell('b'), path('a', [[clip(-s.z), 0], [clip(-s.z), 3.9]], 'v', { w: 1.6, dash: [4, 5] }), path('c', [[clip(s.z), 0], [clip(s.z), 3.9]], 'k', { w: 4 }), tag('t', clip(s.z) * 0.92, 4.2, `z = ${n2(s.z)}`, { col: 'k', size: 16 }), ...ruler('x', unit, Z, { name: 'standard errors from the claim' })],
      rows: s => [['p-value', both(s.z), { max: 1, col: 'v' }], ['Exactly', pval(both(s.z))], ['With α = 0.05', both(s.z) <= 0.05 ? '<b>reject H₀</b>' : 'do not reject H₀']], worked: 'For 36 bolts with an average of 10.3 cm, z is 2 and p is 0.046.',
      more: 'p is <b>not</b> the chance that H₀ is true. It is also not the size of the effect: with enough data, a tiny and useless difference gets a tiny p. And “not rejected” does not mean “proven true”. It means the data does not say enough against it.',
      controls: [{ key: 'z', label: 'z', min: 0, max: 3.3, step: 0.02 }], sweep: { key: 'z', path: [0, 3.3], ms: 5000 },
      try: { say: 'find the z that belongs to p = 0.05.', show: { z: 1.96 }, ok: s => Math.abs(s.z - 1.96) < 1e-6, won: 'Remember 1.96. It comes back in the next lesson.' } },
    { name: 'One or two sides', title: 'What exactly did you ask?', ...CHART,
      text: '“Are the bolts <b>different</b> from 10 cm?” looks at both ends, so α is split between them: a <b>two-tailed</b> test. “Are they <b>longer</b>?” looks at one end only and puts all of α there: a <b>one-tailed</b> test. The shaded parts are the results that lead to rejection.',
      draw: s => { const [a, b] = ASK[s.ask][2](LEVEL[s.al]); return [...(a > -9 ? [tail('l', -3.3, a, 'v'), path('la', [[a, 0], [a, 2.6]], 'v', { w: 2 }), tag('lt', a - 0.1, 2.5, n2(a), { col: 'v', size: 15, align: 'right' })] : []), ...(b < 9 ? [tail('r', b, 3.3, 'v'), path('ra', [[b, 0], [b, 2.6]], 'v', { w: 2 }), tag('rt', b + 0.1, 2.5, n2(b), { col: 'v', size: 15, align: 'left' })] : []), bell('b'), path('c', [[s.zt, 0], [s.zt, 3.9]], 'k', { w: 4 }), tag('t', s.zt, 4.2, `z = ${n2(s.zt)}`, { col: 'k', size: 16 }), ...ruler('x', unit, Z, { name: 'standard errors from the claim' })]; },
      rows: s => { const p = ASK[s.ask][1](s.zt); return [['p-value', pval(p)], ['α', n2(LEVEL[s.al])], ['Decision', p <= LEVEL[s.al] ? '<b>reject H₀</b>' : 'do not reject H₀']]; }, worked: 'The pink numbers are the <b>critical values</b>, the edges of the rejection region.',
      more: 'Choose the question <b>before</b> you see the data. Switching to one side afterwards, because it gives the answer you like, doubles your rate of false alarms. A one-tailed test is also blind to effects in the other direction.',
      controls: [{ type: 'choice', key: 'ask', label: 'Are the bolts', options: Object.entries(ASK).map(([k, v]) => [k, v[0]]) }, { type: 'choice', key: 'al', label: 'α', options: LEVELS }, { key: 'zt', label: 'z', min: -3, max: 3, step: 0.1 }], sweep: { key: 'zt', path: [-3, 1.8], ms: 5000 },
      try: { say: 'with z = 1.8 and α = 5%, “different” is not rejected. Which question would be?', show: { ask: 'up', al: '5', zt: 1.8 }, ok: s => s.ask === 'up' && s.al === '5' && Math.abs(s.zt - 1.8) < 1e-6, won: 'The same data, another question, another decision. That is why it has to be fixed first.' } },
    { name: 'Two mistakes', title: 'False alarms and missed effects', ...CHART,
      text: 'You can be wrong in two ways. <b>Type I</b>: H₀ is true but you reject it, a false alarm (pink). <b>Type II</b>: there is an effect but you miss it (orange). The left bell is a world with H₀ true. In the right one the bolts really are longer. <b>Power</b> is the chance to catch that (blue).',
      draw: s => { const { e, c } = power(s), X = v => (v - 0.25) * 3.8, f = (m, x) => Stat.pdf(x / 3.8 + 0.25, m, e) * 0.66, w = (m, id, col, more) => curve(id, x => f(m, x), col, { from: -3.3, to: 3.3, n: 240, w: 3.5, ...more }), a = Math.max(-3.3, X(-c)), b = Math.max(-3.3, Math.min(3.3, X(c))); return [under('be', x => f(s.delta, x), a, b, 'k', { alpha: 2 }), under('po', x => f(s.delta, x), b, 3.3, 'q', { alpha: 1.6 }), under('al', x => f(0, x), -3.3, a, 'v', { alpha: 3 }), under('ar', x => f(0, x), b, 3.3, 'v', { alpha: 3 }), w(0, 'h0', 'soft'), w(s.delta, 'h1', 'q'), path('cr', [[b, 0], [b, 4.7]], 'ink', { w: 2, dash: [6, 5] }), tag('ct', b, 4.95, 'reject from here on', { col: 'ink', size: 14 }), ...ruler('x', X, [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1], { show: v => n2(10 + v), name: 'average length in cm' })]; },
      rows: s => { const { power: p } = power(s); return [['False alarm α', LEVEL[s.al], { max: 1, col: 'v' }], ['Missed β', 1 - p, { max: 1, col: 'k' }], ['Power 1 − β', p, { max: 1, col: 'q' }]]; }, worked: 'Lower α and the line moves right: fewer false alarms, but more missed effects.',
      more: 'Think of a fire alarm. Make it more sensitive and it goes off when you toast bread. Make it less sensitive and it may sleep through a fire. Only more data improves both. A power of 80% is a common aim.',
      controls: [{ key: 'pn', label: 'Bolts measured', min: 10, max: 150, step: 1 }, { key: 'delta', label: 'True difference', min: 0.1, max: 0.6, step: 0.05, show: x => n2(x) + ' cm' }, { type: 'choice', key: 'al', label: 'α', options: LEVELS }], sweep: { key: 'delta', path: [0.1, 0.6], ms: 5000 },
      try: { say: 'keep the difference at 0.3 cm and α at 5%. Reach a power of 80% with as few bolts as you can, 75 at most.', show: { pn: 71, delta: 0.3, al: '5' }, ok: s => Math.abs(s.delta - 0.3) < 1e-6 && s.al === '5' && s.pn <= 75 && power(s).power >= 0.8, won: '71 bolts will do. With the 36 from before you would miss the effect about every second time.' } },
    { name: 'Many tests', extra: true, title: 'Ask often enough and you will find something', bare: true, r: 3.4, c: [0, 1.9],
      text: 'Here every dot is a test, and in <b>none</b> of them is anything going on. Still, with α = 5% about one in twenty raises a false alarm (pink). Run many tests and report only the pink ones, and you have “discovered” pure luck.',
      draw: s => { const at = i => [(i % 10 - 4.5) * 0.6, 4.75 - Math.floor(i / 10) * 0.6], p = luck(s.seed), on = i => i < s.m && p[i] < LEVEL[s.al], all = p.map((_, i) => i); return [dots('rest', all.filter(i => i >= s.m).map(at), 'soft', { size: 3, alpha: 0.3 }), dots('ok', all.filter(i => i < s.m && !on(i)).map(at), 'q', { size: 7, alpha: 0.6 }), dots('bad', all.filter(on).map(at), 'v', { size: 11 })]; },
      rows: s => [['False alarms', `${alarms(s)} of ${s.m}`], ['Expected', `${s.m} × ${n2(LEVEL[s.al])} = ${n2(s.m * LEVEL[s.al])}`], ['Chance of at least one', any(s), { max: 1, col: 'v' }]], worked: s => `1 − ${n2(1 - LEVEL[s.al])} to the power ${s.m} = ${pct(any(s))}`,
      more: 'One remedy is the <b>Bonferroni correction</b>: divide α by the number of tests. Another is to try things out on one part of the data and to check the winner on a part you have not touched. That is what a test set is for.',
      controls: [{ key: 'm', label: 'Tests', min: 1, max: 100, step: 1 }, { type: 'choice', key: 'al', label: 'α', options: LEVELS }, { type: 'button', label: 'New luck', run: s => ({ seed: s.seed % 900 + 1 }) }], sweep: { key: 'm', path: [1, 100], ms: 6000, whole: true },
      try: { say: 'with α = 5%, how many tests does it take until a false alarm is more likely than not? Find the smallest number.', show: { m: 14, al: '5' }, ok: s => s.al === '5' && s.m === 14, won: 'With only 14 tests the chance is already 51%.' } },
    { name: 't-test', title: 'When you do not know the spread', ...CHART,
      text: 'So far we knew σ. Usually you have to estimate it from the same few numbers, and that adds uncertainty. The <b>t-test</b> uses the sample’s own spread s and a curve with fatter tails, the <b>t-distribution</b>. The fewer values you have, the farther out the critical value moves.',
      draw: s => { const c = star(s.tn), f = x => Stat.tpdf(x, s.tn - 1) * H; return [...(c < 3.3 ? [under('l', f, -3.3, -c, 'v', { alpha: 2.6 }), under('r', f, c, 3.3, 'v', { alpha: 2.6 })] : []), bell('n', 'soft', { w: 2, dash: [6, 6] }), curve('t', f, 'q', { from: -3.3, to: 3.3, w: 4 }), ...(c < 3.3 ? [path('c', [[c, 0], [c, 2.8]], 'v', { w: 2 }), tag('ct', c, 3.05, n2(c, 3), { col: 'v', size: 15 })] : [tag('ct', 2.2, 3.05, `critical value ${n2(c, 1)}, off the chart`, { col: 'v', size: 14 })]), ...ruler('x', unit, Z, { name: 't' })]; },
      rows: s => [['Values', String(s.tn)], ['Degrees of freedom', `n − 1 = ${s.tn - 1}`], ['Critical value', n2(star(s.tn), 3)], ['Bell curve', '1.96']], worked: 'The dashed line is the bell curve. The formula hardly changes: <b>t = (average − claim) ÷ (s ÷ √n)</b>.',
      more: 'There are three kinds. <b>One sample</b>: is the average different from a fixed value? <b>Two samples</b>: do two separate groups differ? <b>Paired</b>: do two measurements of the same things differ? The next step compares the last two.',
      controls: [{ key: 'tn', label: 'Values, n', min: 2, max: 40, step: 1 }], sweep: { key: 'tn', path: [2, 40], ms: 7000, whole: true },
      try: { say: 'how many values bring the critical value just below 2.1?', show: { tn: 20 }, ok: s => s.tn === 20, won: 'From about 30 values on, the two curves are hard to tell apart.' } },
    { name: 'Pairs', title: 'Is the new model really better?', bare: true, r: 3.4, c: [0, 1.9],
      text: 'An old and a new model take the same 8 tests. Some tests are harder, so the scores vary a lot. Treat them as two separate <b>groups</b> and a small gain drowns in that. Compare them in <b>pairs</b>, test by test, and the difficulty cancels out.',
      draw: s => { const Y = v => (v - 84) * 0.3, b = better(s), on = s.how === 'pairs'; return [...PIECES.map((v, i) => path('l' + i, [[-1.6, Y(v)], [1.6, Y(b[i])]], b[i] > v ? 'q' : 'k', { w: 2.5, alpha: on ? 0.8 : 0 })), dots('a', PIECES.map(v => [-1.6, Y(v)]), 'ink', { size: 6 }), dots('b', b.map(v => [1.6, Y(v)]), 'v', { size: 6 }), path('ma', [[-2.2, Y(Stat.mean(PIECES))], [-1.8, Y(Stat.mean(PIECES))]], 'ink', { w: 5 }), path('mb', [[1.8, Y(Stat.mean(b))], [2.2, Y(Stat.mean(b))]], 'v', { w: 5 }), path('ax', [[-2.9, Y(84)], [-2.9, Y(100)]], 'soft', { w: 1.6 }), ...[84, 88, 92, 96, 100].map(v => tag('y' + v, -3.25, Y(v), v + '%')), tag('ta', -1.6, -0.4, 'old model', { col: 'ink', size: 15 }), tag('tb', 1.6, -0.4, 'new model', { col: 'v', size: 15 })]; },
      rows: s => { const r = s.how === 'pairs' ? paired(s) : apart(s); return [['Average gain', n2(Stat.mean(better(s)) - Stat.mean(PIECES)) + ' points'], ['Standard error', n2(r.e)], ['t', `${n2(r.t)} with ${r.df} degrees of freedom`], ['p-value', pval(r.p)]]; }, worked: s => { const p = (s.how === 'pairs' ? paired(s) : apart(s)).p; return p <= 0.05 ? 'Below 0.05: more than luck would explain easily.' : 'Above 0.05: this could well be luck.'; },
      more: 'The short thick lines mark the averages. A word of care: if the 8 scores come from cross-validation, the models share most of their training data. The scores then are not fully independent, and this test finds differences a little too easily.',
      controls: [{ type: 'choice', key: 'how', label: 'Compare as', options: [['pairs', 'Pairs'], ['groups', 'Two groups']] }, { key: 'gain', label: 'Gain of the new model', min: 0, max: 5, step: 0.1, show: x => n2(x) + ' points' }], sweep: { key: 'gain', path: [0, 5], ms: 6000 },
      try: { say: 'find a gain that the pairs call significant, p below 0.05, while the two groups do not.', show: { gain: 1 }, ok: s => paired(s).p < 0.05 && apart(s).p > 0.05, won: 'The same 16 numbers. Knowing which belong together is worth a lot.' } },
    { name: 'Several groups', title: 'Three groups in one test', bare: true, r: 3.4, c: [0, 1.9],
      text: 'With three groups you could test every pair, but that is many tests. <b>ANOVA</b> asks one question: do the averages differ more than the scatter inside the groups would explain? It divides the variance <b>between</b> groups by the variance <b>within</b> them. The result is called <b>F</b>.',
      draw: s => { const G = groups(s), X = i => (i - 1) * 2.1, cols = ['q', 'k', 'v'], all = Stat.mean(G.flat()); return [path('all', [[-3.2, all], [3.2, all]], 'soft', { w: 1.6, dash: [5, 6] }), ...G.flatMap((g, i) => { const m = Stat.mean(g), d = Stat.sd(g, 1); return [area('s' + i, [[X(i) - 0.8, m - d], [X(i) + 0.8, m - d], [X(i) + 0.8, m + d], [X(i) - 0.8, m + d]], cols[i], { alpha: 0.7, edge: false }), path('m' + i, [[X(i) - 0.8, m], [X(i) + 0.8, m]], cols[i], { w: 5 }), dots('d' + i, g.map((v, k) => [X(i) + (k - 3.5) * 0.17, v]), 'ink', { size: 4.5 }), tag('t' + i, X(i), -0.4, 'group ' + 'ABC'[i], { col: cols[i], size: 15 })]; })]; },
      rows: s => { const a = anova(s); return [['Between', n2(a.between)], ['Within', n2(a.inside)], ['F', n2(a.F)], ['p-value', pval(a.p)]]; }, worked: s => (anova(s).p <= 0.05 ? 'F is large: at least one group stands out.' : 'F is small: scatter alone could explain these averages.'),
      more: 'The number called “between” is the variance of the three averages times the group size of 8. If nothing is going on, it is about as large as “within”, so F is near 1. ANOVA says that some group differs, but not which one.',
      controls: [{ key: 'shift', label: 'Distance of the averages', min: 0, max: 1.5, step: 0.1 }, { key: 'mess', label: 'Scatter inside', min: 0.2, max: 1.6, step: 0.1 }], sweep: { key: 'shift', path: [0.8, 0, 1.5, 0.8], ms: 7000 },
      try: { say: 'leave the averages where they are (0.8 or more) and hide the difference behind scatter, so that p rises above 0.05.', show: { shift: 0.8, mess: 1.4 }, ok: s => s.shift >= 0.8 - 1e-9 && anova(s).p > 0.05, won: 'The averages have not moved. They just mean less now.' } },
    { name: 'Counts', title: 'Do the colours match the claim?', ...CHART,
      text: 'A maker claims that 50% of its cars are red, 30% blue and 20% green. You count 100 cars. The outlines show what the claim predicts, the bars what you saw. The <b>chi-square</b> test adds up <b>(seen − expected)² ÷ expected</b>, so a miss counts more where little was expected.',
      draw: s => { const X = i => (i - 1) * 2, cols = ['v', 'q', 'k'], y = v => v * 0.066; return [...seen(s).flatMap((o, i) => [box('o' + i, X(i) - 0.7, 1.4, y(o), cols[i], { alpha: 2.2 }), path('e' + i, [[X(i) - 0.85, 0], [X(i) - 0.85, y(CLAIM[i])], [X(i) + 0.85, y(CLAIM[i])], [X(i) + 0.85, 0]], 'ink', { w: 2.5, dash: [6, 5] }), tag('n' + i, X(i), y(Math.max(o, CLAIM[i])) + 0.25, `${o}, claim ${CLAIM[i]}`, { col: 'ink', size: 15 })]), ...ruler('x', X, [0, 1, 2], { show: i => PAINT[i], name: 'colour' })]; },
      rows: s => [...seen(s).map((o, i) => [PAINT[i][0].toUpperCase() + PAINT[i].slice(1), `(${o} − ${CLAIM[i]})² ÷ ${CLAIM[i]} = ${n2((o - CLAIM[i]) ** 2 / CLAIM[i])}`]), ['χ²', n2(chi(s))], ['p-value', pval(Stat.chiAbove(chi(s), 2))]], worked: s => (Stat.chiAbove(chi(s), 2) <= 0.05 ? 'The counts do not fit the claim.' : 'The counts are close enough. This does not prove the claim, but it does not contradict it either.'),
      more: 'Three colours give 2 degrees of freedom: once two counts are known, the third follows. For a level of 5%, χ² has to pass 5.99. Any claim about shares can be checked this way, which is called a <b>goodness-of-fit</b> test. A rule of thumb is to expect at least 5 in every group.',
      controls: [{ key: 'red', label: 'Red', min: 30, max: 60, step: 1 }, { key: 'blue', label: 'Blue', min: 15, max: 40, step: 1 }], sweep: { key: 'red', path: [45, 60, 30, 45], ms: 6000, whole: true },
      try: { say: 'find counts that make the claim hard to believe, with p below 0.05.', show: { red: 38, blue: 35 }, ok: s => Stat.chiAbove(chi(s), 2) < 0.05, won: 'Such counts would be rare if the claim were true.' } },
    { name: 'Rank tests', extra: true, title: 'When one odd value spoils the test', mode: 'grid',
      text: 'Every value of group B is higher than every value of A. A t-test sees that too, until one value goes wild and blows up the spread. The <b>Mann-Whitney test</b> only looks at the order. It compares all pairs and counts how often B is higher.',
      table: s => { const b = HIGH(s); return { w: 6.9, h: 6.7, items: [note('na', 1.7, 0, 'group B', { w: 5, h: 0.6, tone: 'v' }), note('nb', 0, 0.75, 'A', { w: 1.5, h: 0.8, tone: 'q' }), ...b.map((v, j) => ({ id: 'b' + j, x: 1.7 + j, y: 0.65, text: n2(v), tone: 'v' })), ...LOW.map((v, i) => ({ id: 'a' + i, x: 0.35, y: 1.7 + i, text: n2(v), tone: 'q' })), ...LOW.flatMap((a, i) => b.map((v, j) => ({ id: `c${i}${j}`, x: 1.7 + j, y: 1.7 + i, text: v > a ? '✓' : '·' })))] }; },
      hint: 'A tick means: B is higher.', rows: s => { const t = tWild(s); return [['Averages', `A ${n2(Stat.mean(LOW))}, B ${n2(Stat.mean(HIGH(s)))}`], ['t-test', `t = ${n2(t.t)}, p = ${pval(t.p)}`], ['B is higher in', `${wins(s)} of 25 pairs`], ['Mann-Whitney', 'p = 0.008']]; },
      worked: 'There are 252 ways to split ten different values into two groups of five. Only 2 of them are as clear cut as this one, and 2 ÷ 252 is 0.008.',
      more: 'Tests on ranks do not need bell shaped data. The <b>Wilcoxon signed-rank</b> test is the version for pairs, and <b>Kruskal-Wallis</b> the one for three or more groups. To check if data looks like a bell at all, people use the <b>Shapiro-Wilk</b> or the <b>Kolmogorov-Smirnov</b> test. When data really is bell shaped, the t-test is a little sharper.',
      controls: [{ key: 'wild', label: 'Highest value of B', min: 10, max: 60, step: 1 }], sweep: { key: 'wild', path: [10, 60, 10], ms: 6000, whole: true },
      try: { say: 'make the highest value so wild that the t-test gives up, with p above 0.05.', show: { wild: 40 }, ok: s => tWild(s).p > 0.05, won: 'The average difference has grown, and still the t-test is less sure. The ranks have not changed at all.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Do not stop when it looks good</h2><p>Two versions of a web page, A and B. Visitors arrive, some click, and you watch the p-value live. Tempting: stop as soon as it falls below 0.05. Run the experiment many times with <b>no difference</b> at all, and see how often that habit fools you.</p>
      <div class="pick"><span>True difference</span><div id="diff"><button data-d="0">None</button><button data-d="0.02">Small</button><button data-d="0.05">Large</button></div></div>
      <div class="pick"><span>Experiments with 5000 visitors per page</span><div id="runs"><button data-n="1">Run one</button><button data-n="50">Run 50</button><button data-n="0">Clear</button></div></div><p id="seenP" aria-live="polite"></p></div>
      <div><canvas id="live" style="aspect-ratio:1.35;touch-action:auto" role="img" aria-label="p-values of the experiments while visitors arrive"></canvas></div></div>`,
    mount() {
      const A = easel($('live')); let d = 0, all = [];
      // A page is clicked by 20% of its visitors. We look after every 100 visitors per page. The number of clicks in 100 visits is drawn one visit at a time.
      const run = () => { let a = 0, b = 0; const p = []; for (let k = 1; k <= 50; k++) { for (let i = 0; i < 100; i++) { a += Math.random() < 0.2; b += Math.random() < 0.2 + d; } const n = 100 * k, m = (a + b) / (2 * n), e = Math.sqrt(m * (1 - m) * 2 / n); p.push(both(e ? (b - a) / n / e : 0)); } return p; };
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const L = 44, X = k => L + (k + 1) / 50 * (w - L - 10), Y = p => 14 + Math.min(1, Math.log10(Math.max(p, 1e-4)) / -4) * (h - 48), soft = A.hue('soft'), v = A.hue('v'), q = A.hue('q'), ink = A.hue('ink');
        A.c.fillStyle = v; A.c.globalAlpha = 0.1; A.c.fillRect(L, Y(0.05), w - L - 10, Y(1e-4) - Y(0.05)); A.c.globalAlpha = 1; A.line([[L, Y(0.05)], [w - 10, Y(0.05)]], v, 2, [6, 5]); for (const p of [1, 0.05, 0.01, 0.001]) A.text(String(p), L - 6, Y(p), soft, 'right'); A.text('p', 6, 14, ink);
        for (const n of [1000, 3000, 5000]) A.text(String(n), X(n / 100 - 1) - (n === 5000 ? 14 : 0), h - 22, soft, 'center'); A.text('visitors per page', (w + L) / 2, h - 7, soft, 'center');
        const show = all.slice(-50); show.forEach((p, i) => { const now = i === show.length - 1, hit = p.findIndex(x => x < 0.05); A.c.globalAlpha = now ? 1 : 0.22; A.line(p.map((x, k) => [X(k), Y(x)]), hit >= 0 ? v : q, now ? 3 : 1.3); A.c.globalAlpha = 1; if (now && hit >= 0) A.dot([X(hit), Y(p[hit])], 6, ink); });
        const n = all.length, once = all.filter(p => p.some(x => x < 0.05)).length, end = all.filter(p => p.at(-1) < 0.05).length;
        $('seenP').innerHTML = n ? `After <b>${n}</b> ${n === 1 ? 'experiment' : 'experiments'}:<br>stopping at the first p below 0.05: <b>${once}</b> “${d ? 'finds' : 'false alarms'}” (${pct(once / n, 0)})<br>looking once, at the end: <b>${end}</b> (${pct(end / n, 0)})${d ? '' : n >= 50 ? '<br>One look keeps close to the promised 5%. Fifty looks do not.' : ''}` : 'Run some experiments.';
        $('diff').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === d));
      }
      $('diff').onclick = e => { const b = e.target.closest('button'); if (b) { d = +b.dataset.d; all = [run()]; draw(); } };
      $('runs').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n === undefined) return; if (+n) for (let i = 0; i < +n; i++) all.push(run()); else all = []; draw(); };
      all = [run()]; draw(); return draw;
    } },
  builder: {
    inputs: { x: { name: 'Your average', cls: 'q', about: 'Your average length from step 2, in cm.', get: s => s.xb }, c: { name: 'Claim', cls: 'k', about: 'The length the factory claims, 10 cm.', get: () => 10 }, s: { name: 'σ', cls: 'v', about: 'The spread of single bolts from step 2.', get: s => s.sg }, n: { name: 'n', about: 'How many bolts you measured.', get: s => s.n },
      a: { name: 'New scores', cls: 'q', about: 'Four scores of a new model.', get: s => s.scoreB }, b: { name: 'Old scores', cls: 'k', about: 'The old model on the same four tests.', get: s => s.scoreA }, e: { name: 'SE', cls: 'v', about: 'The standard error of the average difference.', get: s => s.err },
      o: { name: 'Seen', cls: 'q', about: 'Red, blue and green cars you counted in step 10.', get: seen }, w: { name: 'Expected', cls: 'k', about: 'What the claim predicts.', get: () => CLAIM }, i: { name: '1 ÷ expected', cls: 'v', about: 'One over each expected count.', get: () => CLAIM.map(x => 1 / x) } },
    vary: ['xb', 'scoreA', 'scoreB', 'err', 'red', 'blue'], blocks: ['sub', 'root', 'divide', 'mean', 'square', 'dot', 'sum'],
    tasks: [
      { name: 'z statistic', say: 'Compute z = (average − claim) ÷ (σ ÷ √n).', goal: zOf, recipe: { r: ['root', 'n'], d: ['sub', 'x', 'c'], q: ['divide', 's', 'r'], z: ['divide', 'd', 'q'], O: ['out', 'z'] }, remove: ['r'], done: 'Distance from the claim, counted in standard errors.' },
      { name: 'Paired t', say: 'Compute t for pairs: the average of the differences, new − old, divided by its standard error.', goal: s => (Stat.mean(s.scoreB) - Stat.mean(s.scoreA)) / s.err, recipe: { d: ['sub', 'a', 'b'], m: ['mean', 'd'], t: ['divide', 'm', 'e'], O: ['out', 't'] }, remove: ['d'], done: 'Subtract first, pair by pair. That is where the difficulty of the tests drops out.' },
      { name: 'Chi-square', say: 'Compute χ²: subtract, square, and weigh every square by 1 ÷ expected before adding up.', goal: chi, recipe: { d: ['sub', 'o', 'w'], q: ['square', 'd'], t: ['dot', 'q', 'i'], O: ['out', 't'] }, remove: ['q'], done: 'A dot product does the weighing and the adding in one go.' },
    ] },
  code: s => `import numpy as np
from math import erf, sqrt

below = lambda z: (1 + erf(z / sqrt(2))) / 2      # share of the bell curve below z

# z-test for the bolts
average, claim, sigma, n = ${s.xb}, 10, ${s.sg}, ${s.n}
z = (average - claim) / (sigma / sqrt(n))
print("z", z, " p", 2 * (1 - below(abs(z))))

# false alarms: H0 is true in all 10,000 experiments
rng = np.random.default_rng(0)
means = rng.normal(claim, sigma, (10_000, n)).mean(axis=1)
zs = (means - claim) / (sigma / sqrt(n))
print("false alarms", np.mean(np.abs(zs) > 1.96), " promised 0.05")

# power if the true difference is ${s.delta} cm and you measure ${s.pn} bolts
means = rng.normal(claim + ${s.delta}, 0.9, (10_000, ${s.pn})).mean(axis=1)
print("power", np.mean(np.abs(means - claim) / (0.9 / sqrt(${s.pn})) > ${n2(Stat.zOf(1 - LEVEL[s.al] / 2), 3)}))

# pairs and separate groups
old = np.array([${PIECES.join(', ')}])
new = old + ${s.gain} + np.array([${NOISE.join(', ')}])
d = new - old
print("paired t", d.mean() / (d.std(ddof=1) / sqrt(8)))
print("two-sample t", d.mean() / sqrt((old.var(ddof=1) + new.var(ddof=1)) / 8))

# chi-square for the car colours
seen, expected = np.array([${seen(s).join(', ')}]), np.array([50, 30, 20])
print("chi-square", np.sum((seen - expected)**2 / expected), " limit for 5%: 5.99")

# Mann-Whitney: how often is B higher than A?
a, b = np.array([1, 2, 3, 4, 5]), np.array([6, 7, 8, 9, ${s.wild}])
print("wins", np.sum(b[:, None] > a[None, :]), "of 25")`,
  about: '<p>The bolt factory, z and p-values, one and two tails, both kinds of error, power, the t-test, ANOVA, chi-square with car colours and the list of rank tests follow the original. The simulated trials, the 100 tests without effect, the two models compared in pairs, the table of wins, the experiment on stopping early and the block builder are additions. So is the note that cross-validation scores are not fully independent. All data is made up.</p>',
});
}
