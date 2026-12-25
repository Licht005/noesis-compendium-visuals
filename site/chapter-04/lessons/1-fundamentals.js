{
// Step 1: 50 made-up exam scores.
const SCORES = [31, 38, 42, 44, 45, 49, 50, 51, 53, 54, 55, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 67, 68, 69, 70, 71, 72, 72, 73, 74, 75, 76, 77, 78, 78, 79, 80, 81, 82, 83, 84, 86, 87, 88, 89, 90, 92, 94, 97];
const bins = s => tally(SCORES, 20, 100, 80 / s.bin), binAt = s => Math.min(80 / s.bin - 1, Math.floor((s.look - 20) / s.bin)), atScore = v => (v - 60) / 12.5;
// Step 2: heights drawn from a bell curve that the learner has to find.
const HIDDEN = [173, 6], cm = v => (v - 170) / 7.5, TALL = 45, people = Stat.keep(n => { const r = Stat.rng(5); return Array.from({ length: n }, () => HIDDEN[0] + HIDDEN[1] * Stat.gauss(r)); });
// How much of the area under one curve is not under the other. 0 is a perfect fit.
const misfit = Stat.keep((m, s) => areaOf(v => Math.abs(Stat.pdf(v, m, s) - Stat.pdf(v, ...HIDDEN)), 120, 220, 400) / 2);
// Step 3: three coins and three ways to turn a result into a number.
const TOSSES = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'], heads = t => [...t].filter(c => c === 'H').length;
const RULES = { count: ['Number of heads', heads], gap: ['Heads minus tails', t => 2 * heads(t) - 3], first: ['1 if the first is heads', t => +(t[0] === 'H')] };
const chances = s => { const all = {}; for (const t of TOSSES) { const x = RULES[s.rule][1](t); all[x] = (all[x] || 0) + 1; } return Object.keys(all).map(Number).sort((a, b) => a - b).map(x => [x, all[x]]); };
// Step 4: the total of two dice. Steps 5 and 6: waiting for a bus that comes every 5 minutes on average.
const ways = t => 6 - Math.abs(t - 7), TOTALS = Array.from({ length: 11 }, (_, i) => i + 2), sumWays = s => TOTALS.filter(t => t >= s.lo && t <= s.hi).reduce((n, t) => n + ways(t), 0);
const wait = t => (t < 0 ? 0 : Math.exp(-t / 5) / 5), come = t => 1 - Math.exp(-t / 5), min = t => t / 2.5 - 3.1;
// Step 7: a die whose six comes up `six` times in 60. The other faces share the rest.
const load = s => [1, 2, 3, 4, 5, 6].map(f => (f === 6 ? s.six : (60 - s.six) / 5) / 60), FACES = [1, 2, 3, 4, 5, 6], expect = s => V.dot(FACES, load(s));
const LINES = [['Average', 'always 0'], ['Average of z²', 'always 1'], ['Skewness', ''], ['Kurtosis', '']], powers = ['', '', '²', '³', '⁴'];
const zs = a => { const m = Stat.mean(a), s = Stat.sd(a); return a.slice().sort((x, y) => x - y).map(x => (s < 1e-9 ? 0 : (x - m) / s)); };

Kit.add({
  id: 'fundamentals', tab: 'Fundamentals', title: 'Fundamentals of statistics',
  intro: 'Data is a pile of numbers. See its shape, turn counts into chances, and describe it with a few numbers.',
  names: { xs: 'Data' },
  state: { bin: '10', unit: 'count', look: 50, cen: 166, sp: 9, cnt: 300, rule: 'count', toss: 1, lo: 2, hi: 5, from: 0, win: 3, until: 1.5, six: 10, piv: 3.5, by: 1, plus: 0, xs: [2, 4, 4, 4, 5, 5, 7, 9], pw: 3 },
  steps: [
    { name: 'Histogram', title: 'Sort the numbers into bins', ...CHART,
      text: 'Here are the exam scores of 50 students. Sort them into <b>bins</b>, such as 70 to 79, and count how many land in each. The bars show the <b>distribution</b>: where the scores pile up and where they are rare.',
      draw: s => { const c = bins(s), top = Math.max(...c), w = +s.bin / 12.5, at = binAt(s), i = at * +s.bin + 20; return [...c.map((n, i) => box('b' + s.bin + i, atScore(20 + i * s.bin) + 0.02, w - 0.04, n / top * 4, i === at ? 'k' : 'q', { alpha: i === at ? 2.6 : 1.5 })), tag('n', atScore(i) + w / 2, c[at] / top * 4 + 0.22, s.unit === 'count' ? String(c[at]) : pct(c[at] / 50), { col: 'k', size: 16 }), ...ruler('x', atScore, [20, 40, 60, 80, 100], { name: 'score' })]; },
      rows: s => { const i = binAt(s), a = 20 + i * s.bin; return [['Bin', `${a} to ${a + +s.bin - 1}`], ['Students in it', `${bins(s)[i]} of 50`], ['Share', `${bins(s)[i]} ÷ 50 = ${pct(bins(s)[i] / 50)}`]]; },
      worked: 'A share is a count divided by the total. All shares together make 100%.',
      more: 'Wide bins hide detail. Narrow bins look jagged, because each holds only a few students. There is no single right width, so try a few.',
      controls: [{ key: 'look', label: 'Look at score', min: 20, max: 95, step: 5 }, { type: 'choice', key: 'bin', label: 'Bin width', options: [['5', '5'], ['10', '10'], ['20', '20']] }, { type: 'choice', key: 'unit', label: 'Label shows', options: [['count', 'Count'], ['share', 'Share']] }], sweep: { key: 'look', path: [20, 95], ms: 5000, whole: 5 },
      try: { say: 'find a bar that holds 24% of the students.', show: { bin: '10', look: 70 }, ok: s => bins(s)[binAt(s)] === 12, won: '12 of 50 students scored from 70 to 79, and 12 ÷ 50 is 0.24.' } },
    { name: 'Model curve', title: 'A smooth curve for the pattern behind it', ...CHART,
      text: 'The bars are <b>data</b>: heights that were measured. The curve is a <b>model</b>, a simple formula for the pattern behind them. This one is the bell curve, or <b>normal distribution</b>. It has two settings: where its centre is and how wide it spreads.',
      draw: s => { const c = tally(people(s.cnt), 146, 194, 24); return [...c.map((n, i) => box('h' + i, cm(146 + i * 2) + 0.01, 2 / 7.5 - 0.02, n / s.cnt / 2 * TALL, 'q', { alpha: 1.4 })), curve('m', x => Stat.pdf(x * 7.5 + 170, s.cen, s.sp) * TALL, 'k', { from: -3.2, to: 3.2, w: 4 }), ...ruler('x', cm, [150, 160, 170, 180, 190], { name: 'height in cm' })]; },
      rows: s => [['People measured', String(s.cnt)], ['Curve in the wrong place', misfit(s.cen, s.sp), { max: 1, col: 'k' }]], worked: s => (misfit(s.cen, s.sp) < 0.04 ? 'The curve describes these heights well.' : 'The bar shows which part of the curve does not match the heights. Aim for 0.'),
      more: 'With few people the bars jump about, although the pattern behind them is the same. Press Play to measure more and more. The heights are made up, drawn at random from a bell curve.',
      controls: [{ key: 'cen', label: 'Centre', min: 160, max: 180, step: 1 }, { key: 'sp', label: 'Spread', min: 4, max: 12, step: 0.5 }, { key: 'cnt', label: 'People', min: 20, max: 2000, step: 10 }], sweep: { key: 'cnt', path: [20, 2000], ms: 6000, whole: true },
      try: { say: 'move and widen the curve until it sits on the bars.', show: { cen: 173, sp: 6 }, ok: s => misfit(s.cen, s.sp) < 0.07, won: 'Two numbers now stand in for hundreds of heights.' } },
    { name: 'Random variable', title: 'Turn what happens into a number', bare: true, r: 3.4, c: [0, 1.9],
      text: 'Toss three coins. The result is something like HTH, heads, tails, heads, and you cannot calculate with that. A <b>random variable</b> is a rule that gives every result a number. Pick a rule and follow the lines.',
      draw: s => { const f = RULES[s.rule][1], y = i => 4.6 - i * 0.66, v = x => 2.1 + x * 0.75; return [...TOSSES.flatMap((t, i) => { const on = i === s.toss; return [path('l' + i, [[-1.75, y(i)], [1.75, v(f(t))]], on ? 'k' : 'soft', { w: on ? 4 : 1.3, alpha: on ? 1 : 0.55 }), tag('t' + i, -2.3, y(i), [...t].join(' '), { size: on ? 18 : 15, col: on ? 'k' : 'ink' })]; }), path('ax', [[1.9, v(-3.2)], [1.9, v(3.2)]], 'ink', { w: 2 }), ...[-3, -2, -1, 0, 1, 2, 3].flatMap(x => [dots('d' + x, [[1.9, v(x)]], f(TOSSES[s.toss]) === x ? 'k' : 'ink', { size: f(TOSSES[s.toss]) === x ? 9 : 3 }), tag('v' + x, 2.4, v(x), n2(x), { size: 15, col: 'ink' })])]; },
      rows: s => [['Result', TOSSES[s.toss]], ['Its number X', n2(RULES[s.rule][1](TOSSES[s.toss]))], ['Chances', chances(s).map(([x, n]) => `X = ${n2(x)}: ${n}/8`).join('<br>')]],
      worked: 'All 8 results are equally likely. Count how many lines arrive at a number to get its chance.',
      more: 'X takes separate values here, so it is a <b>discrete</b> random variable. Emails per hour is another one. Exact height or waiting time can take any value in between, and is called <b>continuous</b>.',
      controls: [{ type: 'choice', key: 'rule', label: 'Rule', options: Object.entries(RULES).map(([k, v]) => [k, v[0]]) }, { key: 'toss', label: 'Result', min: 0, max: 7, step: 1, show: i => TOSSES[i] }], sweep: { key: 'toss', path: [0, 7], ms: 7000, whole: true },
      try: { say: 'find a rule under which X can only be 0 or 1.', show: { rule: 'first' }, ok: s => s.rule === 'first', won: 'Yes or no as 1 or 0. You will meet this trick all over machine learning.' } },
    { name: 'Separate values', title: 'One bar for every value', ...CHART,
      text: 'Roll two dice and add them. The number on each bar says how many of the 36 rolls give that total. Such a list of chances is a <b>probability mass function</b>, or PMF. For the chance of a range, <b>add the bars</b>.',
      draw: s => [...TOTALS.map(t => { const on = t >= s.lo && t <= s.hi; return box('t' + t, (t - 7) * 0.58 - 0.26, 0.52, ways(t) * 0.68, on ? 'k' : 'q', { alpha: on ? 2.6 : 1.3 }); }), ...TOTALS.map(t => tag('w' + t, (t - 7) * 0.58, ways(t) * 0.68 + 0.2, String(ways(t)), { col: 'ink', size: 14 })), ...ruler('x', t => (t - 7) * 0.58, TOTALS, { name: 'total of two dice' })],
      rows: s => [['Range', s.lo > s.hi ? 'empty' : s.lo === s.hi ? `only ${s.lo}` : `${s.lo} to ${s.hi}`], ['Chance', sumWays(s) / 36, { max: 1, col: 'k' }]], worked: s => (s.lo > s.hi ? 'The range starts after it ends, so nothing is in it.' : `(${TOTALS.filter(t => t >= s.lo && t <= s.hi).map(ways).join(' + ')}) ÷ 36 = ${sumWays(s)} ÷ 36 = ${pct(sumWays(s) / 36)}`),
      more: 'All 11 bars add up to 36 ÷ 36 = 1. That holds for every PMF, because something always happens.',
      controls: [{ key: 'lo', label: 'From', min: 2, max: 12, step: 1 }, { key: 'hi', label: 'To', min: 2, max: 12, step: 1 }], sweep: { key: 'hi', path: [2, 12], ms: 5000, whole: true },
      try: { say: 'find a range with a chance of exactly one half.', show: { lo: 4, hi: 7 }, ok: s => sumWays(s) === 18, won: '18 of 36 rolls.' } },
    { name: 'Any value', title: 'Chance as an area', ...CHART,
      text: 'A bus comes every 5 minutes on average, at random times. Your wait can be any number, so there are no bars, only a curve. It is called a <b>probability density function</b>, or PDF. A chance is the <b>area</b> above a stretch of time.',
      draw: s => [under('a', t => wait((t + 3.1) * 2.5) * 20, min(s.from), min(s.from + s.win), 'k', { alpha: 2.4 }), curve('f', x => wait((x + 3.1) * 2.5) * 20, 'q', { from: -3.1, to: 3.3, w: 4 }), path('l', [[min(s.from), 0], [min(s.from), wait(s.from) * 20]], 'k', { w: 2 }), path('r', [[min(s.from + s.win), 0], [min(s.from + s.win), wait(s.from + s.win) * 20]], 'k', { w: 2 }), ...ruler('x', min, [0, 5, 10, 15], { name: 'minutes until the bus comes', from: -3.1 })],
      rows: s => [['You wait', `${n2(s.from)} to ${n2(s.from + s.win)} min`], ['Chance', come(s.from + s.win) - come(s.from), { max: 1, col: 'k' }]], worked: s => (s.win ? 'The whole area under the curve is 1. That is the same rule as for the bars.' : 'A stretch without width has no area.'),
      more: 'The height of the curve is not a chance. It can even be above 1 if the curve is narrow. The area is what counts, and you find it with an integral, as in <a href="../chapter-03/#integral-calculus">chapter 3</a>.',
      controls: [{ key: 'from', label: 'From minute', min: 0, max: 10, step: 0.5 }, { key: 'win', label: 'Length', min: 0, max: 6, step: 0.5 }], sweep: { key: 'from', path: [0, 10], ms: 5000 },
      try: { say: 'what is the chance of waiting exactly 3 minutes, not a moment more or less? Shrink the stretch to find out.', show: { from: 3, win: 0 }, ok: s => s.win === 0, won: 'It is 0, for any exact value. Only stretches have a chance.' } },
    { name: 'Running total', title: 'How likely is it by now?', ...CHART,
      text: 'Add up the area from the left and plot the total in pink. This is the <b>cumulative distribution function</b>, or CDF. It answers questions such as: how likely is it that the bus has come by minute 4? It starts at 0% and climbs towards 100%.',
      draw: s => [...[0.5, 1].flatMap(y => [path('g' + y, [[-3.1, y * 4], [3.3, y * 4]], 'soft', { w: 1, alpha: 0.5, dash: [3, 5] }), tag('p' + y, 3, y * 4 + 0.18, y * 100 + '%')]), under('a', x => wait((x + 3.1) * 2.5) * 20, -3.1, min(s.until), 'k', { alpha: 1.8 }), curve('f', x => wait((x + 3.1) * 2.5) * 20, 'q', { from: -3.1, to: 3.3, w: 3 }), curve('F', x => come((x + 3.1) * 2.5) * 4, 'v', { from: -3.1, to: 3.3, w: 4 }), path('d', [[min(s.until), 0], [min(s.until), come(s.until) * 4]], 'ink', { w: 1.6 }), dots('p', [[min(s.until), come(s.until) * 4]], 'v', { size: 7, grab: 'until' }), ...ruler('x', min, [0, 5, 10, 15], { name: 'minutes until the bus comes', from: -3.1 })],
      hint: 'Drag the circled point.', rows: s => [['By minute', n2(s.until)], ['Chance it has come', come(s.until), { max: 1, col: 'v' }]], worked: s => `Chance that you wait longer: ${pct(1 - come(s.until))}.`,
      controls: [{ key: 'until', label: 'Minute', min: 0, max: 15, step: 0.1, drag: p => (p[0] + 3.1) * 2.5 }], sweep: { key: 'until', path: [0, 15], ms: 6000 },
      try: { say: 'by which minute has the bus come in half of all cases?', show: { until: 3.5 }, ok: s => Math.abs(come(s.until) - 0.5) < 0.006, won: 'About 3.5 minutes. That is the <b>median</b> wait. It is below the average of 5, because a few waits are very long.' } },
    { name: 'Expected value', title: 'The balance point', bare: true, r: 3.4, c: [0, 1.6],
      text: 'What do you roll <b>on average</b>? Put the chance of each face on a beam as a weight. The place where the beam balances is the <b>expected value</b>, written E[X]. For a fair die it is 3.5, a number you can never roll.',
      draw: s => { const X = f => (f - 3.5) * 1.05, gap = expect(s) - s.piv, turn = Math.abs(gap) < 1e-6 ? 0 : -Math.sign(gap) * Math.min(0.22, 0.06 + Math.abs(gap) * 0.25), o = [X(s.piv), 1.1], spin = ([x, y]) => [o[0] + (x - o[0]) * Math.cos(turn) - y * Math.sin(turn), o[1] + (x - o[0]) * Math.sin(turn) + y * Math.cos(turn)]; return [area('base', [o, [o[0] - 0.35, 0.4], [o[0] + 0.35, 0.4]], 'ink', { alpha: 2.6 }), path('floor', [[-3.3, 0.4], [3.3, 0.4]], 'soft'), ...load(s).map((p, i) => area('w' + i, [[X(i + 1) - 0.3, 0], [X(i + 1) + 0.3, 0], [X(i + 1) + 0.3, p * 3.6], [X(i + 1) - 0.3, p * 3.6]].map(spin), i === 5 ? 'k' : 'q', { alpha: 2 })), path('beam', [spin([-3.1, 0]), spin([3.1, 0])], 'ink', { w: 4 }), ...FACES.map(f => { const [x, y] = spin([X(f), load(s)[f - 1] * 3.6 + 0.22]); return tag('f' + f, x, y, String(f), { col: 'ink', size: 16 }); })]; },
      rows: s => [['Chance of a six', pct(s.six / 60)], ['Chance of each other', pct((60 - s.six) / 300)], ['Beam', Math.abs(expect(s) - s.piv) < 1e-6 ? 'balanced' : expect(s) > s.piv ? 'too heavy on the right' : 'too heavy on the left']],
      worked: s => (Math.abs(expect(s) - s.piv) < 1e-6 ? `E[X] = ${load(s).map((p, i) => `${i + 1} × ${n2(p)}`).join(' + ')} = ${n2(expect(s))}` : 'Every value times its chance, all added up. Move the support to find it by hand.'),
      controls: [{ key: 'six', label: 'Load the six', min: 0, max: 60, step: 1, show: x => pct(x / 60, 0) }, { key: 'piv', label: 'Support at', min: 1, max: 6, step: 0.1 }], sweep: { key: 'six', path: [10, 45], ms: 5000, whole: true },
      try: { say: 'load the die so that a six comes up 30% of the time. Then move the support until the beam balances.', show: { six: 18, piv: 3.9 }, ok: s => s.six === 18 && Math.abs(s.piv - 3.9) < 1e-6, won: '(1 + 2 + 3 + 4 + 5) × 0.14 + 6 × 0.3 = 3.9.' } },
    { name: 'Stretch and shift', extra: true, title: 'The average follows along', ...CHART,
      text: 'A game pays you a × the roll, plus b. What does it pay on average? No need to start again: <b>E[aX + b] = a E[X] + b</b>. The average moves with everything else. This is why people say the expected value is <b>linear</b>.',
      draw: s => { const A = f => (f - 3.5) * 1.05, B = v => (v - 12) / 3.7, pay = f => s.by * f + s.plus; return [...ruler('x', A, FACES, { y: 3.9 }), tag('xn', 0, 4.5, 'roll'), ...FACES.map(f => path('l' + f, [[A(f), 3.45], [B(pay(f)), 0.35]], 'soft', { w: 1.4 })), dots('a', FACES.map(f => [A(f), 4]), 'q', { size: 6 }), dots('b', FACES.map(f => [B(pay(f)), 0.12]), 'q', { size: 6 }), path('m', [[0, 3.45], [B(pay(3.5)), 0.35]], 'k', { w: 4 }), dots('mm', [[0, 4], [B(pay(3.5)), 0.12]], 'k', { size: 9 }), ...ruler('y', B, [0, 6, 12, 18, 24], { name: 'payout' })]; },
      rows: s => [['Average roll', '3.5'], ['Average payout', `${n2(s.by)} × 3.5 + ${n2(s.plus)} = ${n2(s.by * 3.5 + s.plus)}`], ['Spread', `${n2(s.by)} × 1.71 = ${n2(s.by * Math.sqrt(35 / 12))}`]], worked: 'The orange dots are the averages.',
      more: 'The spread in the last row is the standard deviation, which the next step explains. Adding b shifts every payout by the same amount, so it does not change the spread.',
      controls: [{ key: 'by', label: 'a', min: 0, max: 3, step: 0.5 }, { key: 'plus', label: 'b', min: 0, max: 5, step: 0.5 }], sweep: { key: 'by', path: [1, 3, 0, 1], ms: 6000 },
      try: { say: 'find a and b so that the game pays 10 on average.', show: { by: 2, plus: 3 }, ok: s => Math.abs(s.by * 3.5 + s.plus - 10) < 1e-9, won: '2 × 3.5 + 3 = 10.' } },
    { name: 'Variance', title: 'How far from the average?', bare: true, r: 3.4, c: [0, 1.7], limit: 12,
      text: 'The average says nothing about <b>spread</b>. So draw a square from the average to every number. The average size of these squares is the <b>variance</b>. The side of that average square is the <b>standard deviation</b>, written σ (sigma).',
      draw: s => { const m = Stat.mean(s.xs), lo = Math.min(0, ...s.xs), hi = Math.max(10, ...s.xs), u = 6.4 / (hi - lo), X = v => (v - (lo + hi) / 2) * u, sd = Stat.sd(s.xs) * u, step = hi - lo > 14 ? 4 : 2; return [...s.xs.map((x, i) => { const a = X(m), b = X(x), h = Math.abs(b - a); return area('s' + i, [[a, 0], [b, 0], [b, h], [a, h]], x < m ? 'q' : 'k', { alpha: 0.9 }); }), area('avg', [[X(m), 0], [X(m) + sd, 0], [X(m) + sd, sd], [X(m), sd]], 'v', { alpha: 1.6 }), path('m', [[X(m), 0], [X(m), 4.2]], 'ink', { w: 2 }), tag('mt', X(m), 4.45, `average ${n2(m)}`, { col: 'ink', size: 14 }), dots('d', pile(s.xs, X, { size: 0.2 }), 'ink', { size: 5 }), ...ruler('x', X, span(Math.ceil(lo / step) * step, Math.floor(hi / step) * step, Math.max(1, Math.floor(hi / step) - Math.ceil(lo / step))), {})]; },
      rows: s => [['Average', n2(Stat.mean(s.xs), 3)], ['Variance σ²', n2(Stat.vari(s.xs), 3)], ['Std. deviation σ', n2(Stat.sd(s.xs), 3)]],
      worked: s => { const m = Stat.mean(s.xs), d = s.xs.map(x => (x - m) ** 2); return `Squares: ${d.map(x => n2(x, 1)).join(', ')}. Sum ${n2(d.reduce((a, b) => a + b, 0), 1)}, divided by ${d.length}. The pink square is the average one.`; },
      more: 'Why squares? Plain distances above and below the average cancel out and always add up to 0. Squares are never negative.', nums: ['xs'],
      try: { say: 'change one number so that the standard deviation rises above 2.5.', show: { xs: [2, 4, 4, 4, 5, 5, 7, 12] }, ok: s => Stat.sd(s.xs) > 2.5, won: 'One value far away is enough, because its distance is squared.' } },
    { name: 'Moments', title: 'Lopsided or heavy at the ends?', bare: true, r: 3.4, c: [0, 0.2], limit: 12,
      text: 'Measure each number in standard deviations from the average and call that z. Now average the powers of z. The cube keeps its sign, so z³ shows which side reaches farther: <b>skewness</b>. The fourth power, z⁴, reacts to values far out: <b>kurtosis</b>.',
      draw: s => { const z = zs(s.xs), p = z.map(v => v ** s.pw), top = Math.max(1, ...p.map(Math.abs)), X = i => (i - 3.5) * 0.8, val = s.xs.slice().sort((a, b) => a - b), avg = Stat.mean(p) / top * 2.6; return [...p.map((v, i) => area('p' + i, [[X(i) - 0.3, 0], [X(i) + 0.3, 0], [X(i) + 0.3, v / top * 2.6], [X(i) - 0.3, v / top * 2.6]], v < 0 ? 'q' : 'k', { alpha: 2 })), path('ax', [[-3.3, 0], [3.3, 0]], 'ink', { w: 1.6 }), path('av', [[-3.2, avg], [3.2, avg]], 'v', { w: 3, dash: [6, 6] }), ...p.map((v, i) => tag('t' + i, X(i), v / top * 2.6 + (v < 0 ? -0.2 : 0.2), Math.abs(v) < 0.05 ? '' : n2(v, 1), { col: 'ink' })), ...val.map((v, i) => tag('n' + i, X(i), -2.05, n2(v), { size: 15 }))]; },
      rows: s => LINES.map(([n, say], i) => [i + 1 === s.pw ? `<b>${n}</b>` : n, `${n2(Stat.moment(s.xs, i + 1), 3)}${say && Stat.sd(s.xs) > 1e-9 ? `, ${say}` : ''}`]), worked: s => `Each bar is z${powers[s.pw]} of the number below it. The pink line is their average. ${s.pw === 3 ? (Stat.moment(s.xs, 3) > 0.05 ? 'Above 0: the longer tail is on the right.' : Stat.moment(s.xs, 3) < -0.05 ? 'Below 0: the longer tail is on the left.' : 'Close to 0: about the same on both sides.') : ''}`,
      more: 'Averages of powers are called <b>moments</b>. The bell curve has a kurtosis of 3, so many programs subtract 3 and report “excess kurtosis”. For this data the first values are 0.656 and 2.781.',
      controls: [{ key: 'pw', label: 'Power', min: 1, max: 4, step: 1 }], nums: ['xs'], sweep: { key: 'pw', path: [1, 4], ms: 6000, whole: true },
      try: { say: 'change the data so that the skewness goes below −0.3.', show: { xs: [1, 3, 5, 5, 6, 6, 6, 8], pw: 3 }, ok: s => Stat.moment(s.xs, 3) < -0.3, won: 'Now the longer tail is on the left. This is the first data set in a mirror.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Roll a die until chance settles down</h2><p>Nobody can predict one roll. The average of many rolls is another matter. Load the die by dragging the bars, then roll it. Watch the orange counts close in on the blue chances, and the average close in on the expected value. This is the <b>law of large numbers</b>.</p>
      <div class="pick"><span>Die</span><div id="dice"><button data-d="fair">Fair</button><button data-d="six">Loaded six</button><button data-d="ends">Mostly 1 and 6</button></div></div>
      <div class="pick"><span>Roll</span><div id="roll2"><button data-n="1">Once</button><button data-n="10">10 times</button><button data-n="1000">1000 times</button><button data-n="0">Clear</button></div></div><p id="rolled" aria-live="polite"></p></div>
      <div><canvas id="faces" style="aspect-ratio:1.5" role="img" aria-label="Chance and count of every face. Drag a bar to load the die"></canvas><canvas id="settle" style="aspect-ratio:3.2;margin-top:12px;touch-action:auto" role="img" aria-label="The average after each roll, closing in on the expected value"></canvas></div></div>`,
    mount() {
      const DICE = { fair: [1, 1, 1, 1, 1, 1], six: [0.14, 0.14, 0.14, 0.14, 0.14, 0.3], ends: [4, 1, 1, 1, 1, 4] }, A = easel($('faces')), B = easel($('settle')), canvas = $('faces');
      let w = DICE.fair.slice(), kind = 'fair', c = [0, 0, 0, 0, 0, 0], sum = 0, n = 0, trail = [], grip = -1, last = 0;
      const chance = () => { const t = w.reduce((a, b) => a + b, 0); return w.map(x => x / t); }, clear = () => { c = [0, 0, 0, 0, 0, 0]; sum = n = last = 0; trail = []; };
      const roll = k => { const p = chance(); for (let i = 0; i < k; i++) { let u = Math.random(), f = 0; while (f < 5 && (u -= p[f]) > 0) f++; c[f]++; n++; sum += f + 1; last = f + 1; trail.push(sum / n); } };
      function draw() {
        const p = chance(), E = p.reduce((s, x, i) => s + x * (i + 1), 0), [W, H] = A.begin(); if (!W) return; const q = A.hue('q'), k = A.hue('k'), soft = A.hue('soft'), ink = A.hue('ink'), v = A.hue('v'), wide = W / 6, floor = H - 34, tall = floor - 26, Y = x => floor - Math.min(1, x / 0.6) * tall;
        p.forEach((x, i) => { const l = i * wide + wide * 0.16; A.c.globalAlpha = 0.3; A.c.fillStyle = q; A.c.fillRect(l, Y(x), wide * 0.68, floor - Y(x)); A.c.globalAlpha = 1; A.line([[l, Y(x)], [l + wide * 0.68, Y(x)]], q, 4); if (n) { A.c.fillStyle = k; A.c.fillRect(l + wide * 0.2, Y(c[i] / n), wide * 0.28, floor - Y(c[i] / n)); } A.text(pct(x, 0), l + wide * 0.34, Math.min(Y(x), n ? Y(c[i] / n) : floor) - 12, ink, 'center'); A.text(String(i + 1), l + wide * 0.34, floor + 17, last === i + 1 ? k : soft, 'center'); }); A.line([[0, floor], [W, floor]], soft, 1.5);
        const [w2, h2] = B.begin(), Z = x => h2 - 12 - (x - 1) / 5 * (h2 - 24); B.c.fillStyle = B.hue('bg'); B.c.fillRect(0, 0, w2, h2); B.line([[0, Z(E)], [w2, Z(E)]], q, 2, [6, 6]); const every = Math.max(1, Math.floor(trail.length / 600)), t = trail.filter((_, i) => i % every === 0 || i === trail.length - 1);
        if (t.length) B.line(t.map((x, i) => [t.length > 1 ? i / (t.length - 1) * w2 : w2, Z(x)]), v, 2.5); B.text('Average so far', 10, Z(E) > h2 / 2 ? 16 : h2 - 16, soft);
        $('rolled').innerHTML = n ? `${n === 1 ? `You rolled a <b>${last}</b>. ` : ''}Average after <b>${n}</b> ${n === 1 ? 'roll' : 'rolls'}: <b>${n2(sum / n, 3)}</b>. Expected value: ${n2(E, 3)}.` : `Expected value: ${n2(E, 3)}. Roll to see how close you get.`; $('dice').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === kind));
      }
      const pull = e => { const [x, y] = A.at(e); if (grip < 0) grip = Math.min(5, Math.floor(x * 6)); const h = canvas.clientHeight, want = Math.max(0.02, Math.min(0.6, (h - 34 - y * h) / (h - 60) * 0.6)), p = chance(), rest = 1 - p[grip]; w = p.map((x, i) => (i === grip ? want : x * (1 - want) / rest)); kind = ''; clear(); draw(); };
      canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); pull(e); }; canvas.onpointermove = e => { if (grip >= 0) pull(e); }; canvas.onpointerup = canvas.onpointercancel = () => { grip = -1; };
      $('dice').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.d; w = DICE[kind].slice(); clear(); draw(); } };
      $('roll2').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (+b.dataset.n) { if (n + +b.dataset.n > 50000) clear(); roll(+b.dataset.n); } else clear(); draw(); };
      roll(10); draw(); return draw;
    } },
  builder: {
    inputs: { x: { name: 'Faces', cls: 'q', about: 'The faces of the die, 1 to 6.', get: () => FACES }, p: { name: 'Chances', cls: 'k', about: 'The chance of each face, as loaded in step 7.', get: load }, xs: { name: 'Data', cls: 'v', about: 'The eight numbers from step 9.', get: s => s.xs } },
    vary: ['six', 'xs'], blocks: ['dot', 'square', 'sub', 'mean', 'centre', 'root'],
    tasks: [
      { name: 'Expected value', say: 'Compute the expected value of the die: every face times its chance, all added up.', goal: expect, recipe: { e: ['dot', 'x', 'p'], o: ['out', 'e'] }, remove: ['e'], done: 'A weighted average is a dot product.' },
      { name: 'Variance of data', say: 'Compute the variance of the data: subtract the average, square, and take the average again.', goal: s => Stat.vari(s.xs), recipe: { c: ['centre', 'xs'], q: ['square', 'c'], m: ['mean', 'q'], o: ['out', 'm'] }, remove: ['q'], done: 'Add a square root and you have the standard deviation.' },
      { name: 'Variance, the short way', say: 'Compute the variance of the die as E[X²] − E[X]².', goal: s => V.dot(FACES.map(x => x * x), load(s)) - expect(s) ** 2, recipe: { s: ['square', 'x'], e: ['dot', 'x', 'p'], m: ['square', 'e'], a: ['dot', 's', 'p'], d: ['sub', 'a', 'm'], o: ['out', 'd'] }, remove: ['m'], done: 'The average of the squares minus the square of the average. For a fair die it is 2.92.' },
    ] },
  code: s => `import numpy as np

# expected value of a loaded die
faces = np.arange(1, 7)
p = np.array([${60 - s.six}, ${60 - s.six}, ${60 - s.six}, ${60 - s.six}, ${60 - s.six}, ${5 * s.six}]) / 300
print("E[X]  ", faces @ p)
print("Var[X]", faces**2 @ p - (faces @ p)**2)

rng = np.random.default_rng(0)
rolls = rng.choice(faces, size=100_000, p=p)
print("average of 100,000 rolls", rolls.mean())

# two dice: chance of a total from ${s.lo} to ${s.hi}
total = faces[:, None] + faces[None, :]
print("P =", np.mean((total >= ${s.lo}) & (total <= ${s.hi})))

# waiting for the bus, 5 minutes on average
cdf = lambda t: 1 - np.exp(-t / 5)
print("wait ${n2(s.from)} to ${n2(s.from + s.win)} min:", cdf(${s.from + s.win}) - cdf(${s.from}))

# the four moments
x = np.array([${s.xs.join(', ')}], dtype=float)
sd = x.std()
print("mean", x.mean(), " variance", x.var(), " sd", sd)
if sd > 0:
    z = (x - x.mean()) / sd
    print("skewness", np.mean(z**3), " kurtosis", np.mean(z**4))`,
  about: '<p>Counts and shares, random variables, PMF and PDF, the loaded die and the four moments of 2, 4, 4, 4, 5, 5, 7, 9 follow the original. It names the CDF and shows it in code; the step with the running total is new. So are the curve fitting, the three coin rules, the bus, the beam, the squares, the rolling experiment and the block builder. All data is made up.</p>',
});
}
