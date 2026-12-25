{
// Step 1: six wages and one that can be pulled away, in thousands a month.
const PAY = [2, 3, 3, 4, 5, 6], wages = s => [...PAY, s.boss], kilo = v => v * 0.265 - 3.2;
// Step 2: ten numbers and one stray value.
const CALM = [4, 8, 6, 5, 3, 7, 9, 5, 6, 7], stray = s => [...CALM, s.odd], upTo30 = v => v * 0.213 - 3.2;
// Steps 3 and 4: quartiles, and one value that may or may not be an outlier.
const SORTED = [2, 3, 3, 4, 5, 5, 5, 6, 6, 7, 12], twelve = v => (v - 6.5) * 0.55, TEN = SORTED.slice(0, 10), withLast = s => [...TEN, s.last], upTo50 = v => v * 0.125 - 3.1;
const fences = a => { const [l, h] = [0.25, 0.75].map(q => Stat.quant(a, q)); return [l - 1.5 * (h - l), h + 1.5 * (h - l)]; }, zLast = s => (s.last - Stat.mean(withLast(s))) / Stat.sd(withLast(s)), byBox = s => s.last > fences(withLast(s))[1], byZ = s => zLast(s) > 3;
const boxPlot = (a, X, y, h) => { const [q1, q2, q3] = [0.25, 0.5, 0.75].map(q => Stat.quant(a, q)), [lo, hi] = fences(a), fine = a.filter(v => v >= lo && v <= hi), ends = [Math.min(...fine), Math.max(...fine)]; return [area('iqr', [[X(q1), y], [X(q3), y], [X(q3), y + h], [X(q1), y + h]], 'k', { alpha: 2 }), path('med', [[X(q2), y], [X(q2), y + h]], 'v', { w: 5 }), path('wl', [[X(ends[0]), y + h / 2], [X(q1), y + h / 2]], 'ink', { w: 2 }), path('wr', [[X(q3), y + h / 2], [X(ends[1]), y + h / 2]], 'ink', { w: 2 }), segs('cap', ends.flatMap(e => [[X(e), y + h * 0.25], [X(e), y + h * 0.75]]), 'ink', { w: 2 }), dots('out', a.filter(v => v < lo || v > hi).map(v => [X(v), y + h / 2]), 'ink', { size: 5 })]; };
// Step 5: two exams on different scales. `std` slides both towards z-scores.
const EXAMS = { history: [70, 5, 'q'], maths: [75, 10, 'k'] }, raw = v => (v - 75) / 9.4, place = (s, e, v) => { const [m, d] = EXAMS[e]; return raw(v) + ((v - m) / d - raw(v)) * s.std; }, zMath = s => (s.mm - 75) / 10;
// Step 6: four shapes, all moved and scaled to average 0 and standard deviation 1.
const G = x => (x <= 0 ? 0 : x * x * Math.exp(-x) / 2), R3 = Math.sqrt(3), R5 = Math.sqrt(5 / 3);
const SHAPES = { left: ['Long left tail', z => R3 * G(3 - R3 * z), -2 / R3, 5, 'Age at retirement often looks like this: most people stop around the same age, some much earlier.'], bell: ['Bell', z => Stat.pdf(z), 0, 3, 'Heights of adults of one sex look roughly like this.'], right: ['Long right tail', z => R3 * G(3 + R3 * z), 2 / R3, 5, 'Income looks like this: a few people earn very much.'], heavy: ['Heavy tails', z => R5 * Stat.tpdf(z * R5, 5), 0, 9, 'Even on both sides, but values far out are more common than for a bell. Daily price changes of shares are an example.'] };
const MED = (2.674060314 - 3) / R3, middle = { left: -MED, bell: 0, right: MED, heavy: 0 };
// Step 7: five points to drag. Step 8: the same idea with three numbers each, seen as arrows.
const POINTS = ['p0', 'p1', 'p2', 'p3', 'p4'], xOf = s => POINTS.map(k => s[k][0]), yOf = s => POINTS.map(k => s[k][1]), say = r => (r === null ? 'not defined' : n2(r, 3));
// Step 9: a curve that always rises.
const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8], bent = s => EIGHT.map(x => (x / 8) ** s.bend);
// Step 10: growth over three years.
const rates = s => [s.g1, s.g2, s.g3].map(x => 1 + x / 100), grown = s => rates(s).reduce((a, x) => [...a, a.at(-1) * x], [100]), geo = s => rates(s).reduce((a, b) => a * b, 1) ** (1 / 3), plain = s => Stat.mean(rates(s)), money = x => n2(x, 1);
// Step 11: a noisy signal that jumps from 1 to 3.5.
const SIGNAL = (() => { const r = Stat.rng(12); return Array.from({ length: 48 }, (_, i) => (i < 20 ? 1 : 3.5) + 0.38 * Stat.gauss(r)); })(), smooth = a => SIGNAL.reduce((e, x) => [...e, e.length ? a * x + (1 - a) * e.at(-1) : x], []), jitter = a => Math.sqrt(a / (2 - a)), late = a => (a >= 0.9 - 1e-9 ? 1 : Math.ceil(Math.log(0.1) / Math.log(1 - a) - 1e-9));

Kit.add({
  id: 'measures', tab: 'Measures', title: 'Statistical measures',
  intro: 'Which few numbers sum up a pile of data? Measure its middle, its spread, its odd ones out, and how two things move together.',
  names: { p0: 'Point 1', p1: 'Point 2', p2: 'Point 3', p3: 'Point 4', p4: 'Point 5', cu: 'x', cv: 'y' },
  state: { boss: 7, odd: 8, pc: 50, last: 8, std: 0, mm: 85, form: 'right', p0: [-2.5, -1.5], p1: [-1.5, 0.5], p2: [0, -0.5], p3: [1, 1.5], p4: [2.5, 1], cu: [1, 2, 4], cv: [3, 1, 2], rk: 0, bend: 3, g1: 50, g2: -30, g3: 20, al: 0.1, old: 2, now: 4 },
  steps: [
    { name: 'Middle', title: 'Average or middle value?', ...CHART,
      text: 'Seven people and their pay. The <b>mean</b> is the average: add up and divide. The <b>median</b> is the person in the middle when all stand in line. Now give one person a big raise. The mean runs after it. The median stays.',
      draw: s => { const a = wages(s), d = pile(a, kilo, { size: 0.265, y: 0.15 }), m = Stat.mean(a), md = Stat.quant(a, 0.5); return [path('ml', [[kilo(m), 0], [kilo(m), 3.4]], 'k', { w: 3 }), path('dl', [[kilo(md), 0], [kilo(md), 2.3]], 'v', { w: 3 }), tag('mt', kilo(m), 3.65, `mean ${n2(m)}`, { col: 'k', size: 15, align: 'left' }), tag('dt', kilo(md) - 0.12, 2.15, `median ${n2(md)}`, { col: 'v', size: 15, align: 'right' }), dots('d', d.slice(0, -1), 'q', { size: 6.5 }), dots('b', [d.at(-1)], 'ink', { size: 7.5, grab: 'boss' }), ...ruler('x', kilo, [0, 6, 12, 18, 24], { name: 'pay per month, in thousands' })]; },
      hint: 'Drag the circled person.', rows: s => [['Mean', n2(Stat.mean(wages(s)))], ['Median', n2(Stat.quant(wages(s), 0.5))]], worked: s => `(2 + 3 + 3 + 4 + 5 + 6 + ${s.boss}) ÷ 7 = ${n2(Stat.mean(wages(s)))}. In line, the fourth of seven earns ${n2(Stat.quant(wages(s), 0.5))}.`,
      more: 'A third measure is the <b>mode</b>, the most common value. Here it is 3. It also works for things you cannot add, such as favourite colours.',
      controls: [{ key: 'boss', label: 'Pay of the seventh', min: 4, max: 24, step: 1, drag: p => (p[0] + 3.2) / 0.265 }], sweep: { key: 'boss', path: [7, 24, 7], ms: 6000, whole: true },
      try: { say: 'raise the pay until the mean is higher than what six of the seven people earn.', show: { boss: 20 }, ok: s => Stat.mean(wages(s)) > 6, won: 'Six of seven are now “below average”. For lopsided data, look at the median too.' } },
    { name: 'Spread', title: 'Two ways to measure spread', ...CHART,
      text: 'How far are the numbers from the mean? The <b>mean absolute deviation</b> (MAD, orange) simply averages the distances. The <b>standard deviation</b> (SD, blue) squares them first, averages, and takes the root. So a value far out counts for much more.',
      draw: s => { const a = stray(s), m = Stat.mean(a), sd = Stat.sd(a), mad = Stat.mad(a), d = pile(a, upTo30, { size: 0.213, y: 0.15 }), band = (id, y, w, col, t) => [path(id, [[upTo30(m - w), y], [upTo30(m + w), y]], col, { w: 10, alpha: 0.75 }), tag(id + 't', upTo30(m + w) + 0.15, y, t, { col, size: 15, align: 'left' })]; return [path('m', [[upTo30(m), 0], [upTo30(m), 4.1]], 'soft', { dash: [4, 5] }), ...band('sd', 3.5, sd, 'q', `SD ${n2(sd)}`), ...band('mad', 2.6, mad, 'k', `MAD ${n2(mad)}`), dots('d', d.slice(0, -1), 'ink', { size: 5 }), dots('o', [d.at(-1)], 'v', { size: 7, grab: 'odd' }), ...ruler('x', upTo30, [0, 5, 10, 15, 20, 25, 30])]; },
      hint: 'Drag the circled value.', rows: s => [['Variance', n2(Stat.vari(stray(s)))], ['SD', n2(Stat.sd(stray(s)))], ['MAD', n2(Stat.mad(stray(s)))], ['SD ÷ MAD', n2(Stat.sd(stray(s)) / Stat.mad(stray(s)))]], worked: 'The bars reach one SD and one MAD to each side of the mean.',
      more: 'The SD has the same unit as the data: for heights in cm it is in cm, while the variance is in cm². The MAD is steadier when there are odd values. The variance is easier to calculate with, which is why most formulas use it.',
      controls: [{ key: 'odd', label: 'The stray value', min: 0, max: 30, step: 1, drag: p => (p[0] + 3.2) / 0.213 }], sweep: { key: 'odd', path: [8, 30, 8], ms: 6000, whole: true },
      try: { say: 'move the stray value until the SD is more than 1.5 times the MAD.', show: { odd: 22 }, ok: s => Stat.sd(stray(s)) > 1.5 * Stat.mad(stray(s)), won: 'One far value pulls the SD up faster than the MAD.' } },
    { name: 'Quartiles', title: 'Cut the line into four', ...CHART,
      text: 'Put the data in order. The <b>percentile</b> 30 is the value with about 30% of the data below it. The percentiles 25, 50 and 75 are the <b>quartiles</b> Q1, Q2 and Q3. The orange <b>box</b> runs from Q1 to Q3, so it holds the middle half.',
      draw: s => { const v = Stat.quant(SORTED, s.pc / 100), d = pile(SORTED, twelve, { size: 0.275, y: 0.16 }); return [...boxPlot(SORTED, twelve, 2.3, 1), dots('d', d, 'soft', { size: 6.5 }), dots('on', d.filter((_, i) => SORTED[i] <= v + 1e-9), 'q', { size: 6.5 }), path('p', [[twelve(v), 0], [twelve(v), 3.9]], 'q', { w: 2.5 }), tag('pt', twelve(v), 4.15, `${s.pc}%: ${n2(v)}`, { col: 'q', size: 16 }), ...ruler('x', twelve, [2, 4, 6, 8, 10, 12])]; },
      rows: s => [[`Percentile ${s.pc}`, n2(Stat.quant(SORTED, s.pc / 100))], ['Q1, median, Q3', [0.25, 0.5, 0.75].map(q => n2(Stat.quant(SORTED, q))).join(', ')], ['Width of the box', '6 − 3.5 = 2.5']], worked: 'The width of the box is the <b>interquartile range</b>, or IQR. The thin lines reach the last value that is not an outlier. A dot beyond them is one.',
      more: 'This picture is called a <b>box plot</b>. If a percentile falls between two values, there are several ways to choose. This page takes a straight line between them, as NumPy does.',
      controls: [{ key: 'pc', label: 'Percentile', min: 0, max: 100, step: 5, show: x => x + '%' }], sweep: { key: 'pc', path: [0, 100], ms: 6000, whole: true },
      try: { say: 'find the percentile where the blue line stands on the right edge of the box.', show: { pc: 75 }, ok: s => s.pc === 75, won: 'That is Q3. Three quarters of the data lie at or below it.' } },
    { name: 'Outliers', title: 'Is this value too far out?', ...CHART,
      text: 'Two common rules. The <b>box rule</b> flags a value more than 1.5 box widths beyond the box (orange line). The <b>z rule</b> flags a value more than 3 standard deviations from the mean (blue line). Move the last value and watch the blue line run away from it.',
      draw: s => { const a = withLast(s), hi = fences(a)[1], z3 = Stat.mean(a) + 3 * Stat.sd(a), d = pile(a, upTo50, { size: 0.125, y: 0.1 }); return [...boxPlot(a, upTo50, 1.6, 0.8), path('fb', [[upTo50(hi), 0], [upTo50(hi), 3.4]], 'k', { w: 3 }), tag('ft', upTo50(hi) + (z3 < hi ? 0.12 : -0.12), 3.3, 'box rule', { col: 'k', size: 15, align: z3 < hi ? 'left' : 'right' }), path('fz', [[upTo50(z3), 0], [upTo50(z3), 4.2]], 'q', { w: 3 }), tag('zt', upTo50(z3), 4.45, 'z rule', { col: 'q', size: 15 }), dots('d', d.slice(0, -1), 'ink', { size: 3.6 }), dots('l', [d.at(-1)], 'v', { size: 7, grab: 'last' }), ...ruler('x', upTo50, [0, 10, 20, 30, 40, 50])]; },
      hint: 'Drag the circled value.', rows: s => [['Box rule', `limit ${n2(fences(withLast(s))[1])}: ${byBox(s) ? '<b>outlier</b>' : 'fine'}`], ['z rule', `z = ${n2(zLast(s))}: ${byZ(s) ? '<b>outlier</b>' : 'fine'}`]],
      worked: 'An extreme value also raises the mean and the standard deviation, so it can hide itself from the z rule.', more: 'Both rules flag low values too. The z rule works well for large amounts of roughly bell shaped data. The box rule asks for less. An outlier is not automatically wrong: find out why it is there before you remove it.',
      controls: [{ key: 'last', label: 'Last value', min: 7, max: 50, step: 1, drag: p => (p[0] + 3.1) / 0.125 }], sweep: { key: 'last', path: [8, 50, 8], ms: 7000, whole: true },
      try: { say: 'find a value that the box rule flags and the z rule misses.', show: { last: 14 }, ok: s => byBox(s) && !byZ(s), won: 'The value drags the SD up with it. With 10 numbers or fewer, the z rule can never react at all.' } },
    { name: 'z-score', title: 'Compare marks from two exams', ...CHART,
      text: 'You got 80 in history and 85 in maths. Which is better? In history the average was 70 and the SD 5. In maths it was 75 and the SD 10. The <b>z-score</b> says how many SDs you are above the average: <b>z = (x − mean) ÷ SD</b>. Slide to put both on that scale.',
      draw: s => { const t = s.std, one = (e, v) => { const [m, d, col] = EXAMS[e], c = place(s, e, m), right = (e === 'maths') === (place(s, 'maths', s.mm) >= place(s, 'history', 80)) ? 1 : -1, w = 1 / (d / 9.4 + (1 - d / 9.4) * t), H = 4.4; const x = place(s, e, v), y = Stat.pdf(x, c, 1 / w) * H; return [curve('c' + e, u => Stat.pdf(u, c, 1 / w) * H, col, { from: -3.4, to: 3.4, w: 3.5 }), path('l' + e, [[x, 0], [x, 4.6]], col, { w: 2.5 }), dots('y' + e, [[x, y]], col, { size: 7 }), tag('t' + e, x + right * 0.12, 4.45, e, { col, size: 15, align: right > 0 ? 'left' : 'right' })]; };
        return [...one('history', 80), ...one('maths', s.mm), ...(t < 0.5 ? ruler('x', raw, [50, 60, 70, 80, 90, 100], { name: 'marks' }) : ruler('z', z => z, [-3, -2, -1, 0, 1, 2, 3], { name: 'SDs above the average' }))]; },
      rows: s => [['History', '(80 − 70) ÷ 5 = 2'], ['Maths', `(${s.mm} − 75) ÷ 10 = ${n2(zMath(s))}`]], worked: s => (Math.abs(zMath(s) - 2) < 1e-9 ? 'Both marks are equally strong.' : zMath(s) < 2 ? 'The history mark is the stronger one.' : 'The maths mark is the stronger one.'),
      more: 'Doing this to a whole column of data is called <b>standardisation</b>. Afterwards the mean is 0 and the SD is 1. The shape stays as it was. Many machine learning methods work better when their inputs are on the same scale.',
      controls: [{ key: 'std', label: 'From marks to z', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }, { key: 'mm', label: 'Maths mark', min: 50, max: 100, step: 1 }], sweep: { key: 'std', path: [0, 1], ms: 4000 },
      try: { say: 'which maths mark would be just as good as the 80 in history?', show: { mm: 95, std: 1 }, ok: s => s.mm === 95, won: '95 is 2 SDs above the average of 75.' } },
    { name: 'Shape', title: 'Tails to the left, to the right, or fat', ...CHART,
      text: 'All four curves here have the same mean and the same spread. What differs is the shape. <b>Skewness</b> is above 0 when the long tail is on the right and below 0 when it is on the left. <b>Kurtosis</b> grows when values far out are common.',
      draw: s => { const f = SHAPES[s.form][1], H = 8; return [curve('n', z => Stat.pdf(z) * H, 'soft', { from: -3.3, to: 3.3, w: 2, dash: [5, 6] }), under('a', z => f(z) * H, -3.3, 3.3, 'q', { alpha: 0.9 }), curve('f', z => f(z) * H, 'q', { from: -3.3, to: 3.3, w: 4 }), path('m', [[0, 0], [0, 4.6]], 'k', { w: 3 }), path('md', [[middle[s.form], 0], [middle[s.form], 4.6]], 'v', { w: 3 }), ...(middle[s.form] ? [tag('mt', middle[s.form] < 0 ? 0.1 : -0.1, 4.85, 'mean', { col: 'k', size: 15, align: middle[s.form] < 0 ? 'left' : 'right' }), tag('dt', middle[s.form] + (middle[s.form] < 0 ? -0.1 : 0.1), 4.85, 'median', { col: 'v', size: 15, align: middle[s.form] < 0 ? 'right' : 'left' })] : [tag('mt', 0, 4.85, 'mean and median', { col: 'k', size: 15 })]), ...ruler('x', z => z, [-3, -2, -1, 0, 1, 2, 3], { name: 'SDs from the mean' })]; },
      rows: s => [['Skewness', SHAPES[s.form][2], { max: 1.5, both: true, col: 'v' }], ['Kurtosis', SHAPES[s.form][3], { max: 10, col: 'k' }], ['More than 3 SDs out', pct(1 - areaOf(SHAPES[s.form][1], -3, 3, 600), 2)]], worked: s => `${SHAPES[s.form][4]} The dashed line is the bell curve.`,
      controls: [{ type: 'choice', key: 'form', label: 'Shape', options: Object.entries(SHAPES).map(([k, v]) => [k, v[0]]) }],
      try: { say: 'find the shape whose median is higher than its mean.', show: { form: 'left' }, ok: s => s.form === 'left', won: 'A few very low values pull the mean down. The median hardly notices.' } },
    { name: 'Correlation', title: 'Do they rise together?', r: 3.6, c: [0, -0.2], limit: 3,
      text: 'Each point has an x and a y. From the average point, draw a box to every point. Where x and y are both high or both low, the box is blue and counts as plus. Otherwise it is orange and counts as minus. <b>Pearson’s r</b> adds the boxes up and scales the result to lie between −1 and 1.',
      draw: s => { const m = [Stat.mean(xOf(s)), Stat.mean(yOf(s))]; return [...POINTS.map((k, i) => { const p = s[k], plus = (p[0] - m[0]) * (p[1] - m[1]) >= 0; return area('r' + i, [m, [p[0], m[1]], p, [m[0], p[1]]], plus ? 'q' : 'k', { alpha: 0.9 }); }), dots('m', [m], 'v', { size: 5 }), ...POINTS.map(k => dots(k, [s[k]], 'ink', { size: 6, grab: k }))]; },
      hint: 'Drag the circled points.', rows: s => { const r = Stat.pearson(xOf(s), yOf(s)); return [['Pearson’s r', ...(r === null ? ['not defined'] : [r, { max: 1, both: true, col: r < 0 ? 'k' : 'q' }])]]; },
      worked: s => { const r = Stat.pearson(xOf(s), yOf(s)); return r === null ? 'All x or all y are the same, so there is nothing to compare.' : r > 0.9 ? 'Nearly on a rising line.' : r < -0.9 ? 'Nearly on a falling line.' : Math.abs(r) < 0.2 ? 'No clear straight line.' : r > 0 ? 'When x goes up, y tends to go up.' : 'When x goes up, y tends to go down.'; },
      more: 'r only sees straight lines. Points on a circle or on a U shape can give 0 although x and y are clearly linked. And two things that rise together need not cause each other.', nums: POINTS,
      try: { say: 'drag the points until r is below −0.9.', show: { p0: [-2.5, 2], p1: [-1.5, 1], p2: [0, 0], p3: [1, -1], p4: [2.5, -2] }, ok: s => { const r = Stat.pearson(xOf(s), yOf(s)); return r !== null && r < -0.9; }, won: 'High x now goes with low y.' } },
    { name: 'As an angle', extra: true, title: 'Correlation is a cosine', mode: '3d', r: 4, c: [0.4, 0.4, 0.3], cam: { yaw: 1.9, pitch: 0.5 }, limit: 4,
      text: 'Three people, two measurements x and y. Each measurement is a list of three numbers, so it is an arrow in 3D. Subtract the mean from each list (thick arrows). Now <b>r is the cosine of the angle</b> between the two arrows, just as in <a href="../chapter-01/#products">chapter 1</a>.',
      draw: s => { const a = Stat.centre(s.cu), b = Stat.centre(s.cv), e = [V.scale(3.4, V.unit([1, -1, 0])), V.scale(3.4, V.unit([1, 1, -2]))]; return [area('pl', [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => V.add(V.scale(i * 0.72, e[0]), V.scale(j * 0.72, e[1]))), 'soft', { alpha: 0.6 }), arrow('u0', O, s.cu, 'q', '', { w: 2, alpha: 0.4 }), arrow('v0', O, s.cv, 'k', '', { w: 2, alpha: 0.4 }), arrow('u', O, a, 'q', 'x − mean', { w: 6 }), arrow('v', O, b, 'k', 'y − mean', { w: 6 })]; },
      rows: s => { const r = Stat.pearson(s.cu, s.cv); return [['x − mean', vec(Stat.centre(s.cu))], ['y − mean', vec(Stat.centre(s.cv))], ['Angle', r === null ? 'not defined' : n2(Math.acos(r) * 180 / Math.PI, 0) + '°'], ['r', say(r)]]; }, worked: 'Lists without their mean always lie in the grey plane, because their numbers add up to 0.',
      nums: ['cu', 'cv'], try: { say: 'choose numbers for y so that r is exactly 1, but y is not the same as x.', show: { cu: [1, 2, 4], cv: [0, 1, 3] }, ok: s => { const r = Stat.pearson(s.cu, s.cv); return r !== null && r > 0.99999 && !V.near(s.cu, s.cv); }, won: 'Shifting or stretching a list does not change its correlation. Both arrows point the same way.' } },
    { name: 'Ranks', title: 'When the line is bent', ...CHART,
      text: 'Here y always rises with x, but not along a straight line, so Pearson’s r stays below 1. <b>Spearman’s correlation</b> first replaces every value by its place in the order: lowest is 1, next is 2, and so on. Slide to do that, and the curve turns straight.',
      draw: s => { const y = bent(s), p = EIGHT.map((x, i) => [(x - 4.5) * 0.8, (y[i] + (x / 8 - y[i]) * s.rk) * 4.3]); return [path('l', p, 'soft', { w: 2 }), dots('d', p, 'q', { size: 7 }), ...p.map((q, i) => tag('n' + i, q[0], q[1] + 0.28, s.rk > 0.5 ? String(i + 1) : n2(y[i]), { col: 'ink' })), ...ruler('x', x => (x - 4.5) * 0.8, EIGHT, { name: 'x' })]; },
      rows: s => [['Pearson’s r', n2(Stat.pearson(EIGHT, bent(s)), 3)], ['Spearman’s ρ', n2(Stat.pearson(EIGHT, Stat.ranks(bent(s))), 3)]], worked: s => (s.rk > 0.5 ? 'The labels are now ranks. Spearman is simply Pearson’s r of the ranks.' : 'The labels are the values of y.'),
      more: 'Ranks also tame outliers: the highest value is rank 8, whether it is a little or a lot higher than the rest. ρ is the Greek letter rho.',
      controls: [{ key: 'rk', label: 'From values to ranks', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }, { key: 'bend', label: 'Bend', min: 1, max: 8, step: 0.5 }], sweep: { key: 'rk', path: [0, 1], ms: 3500 },
      try: { say: 'bend the curve until Pearson’s r falls below 0.85. What does Spearman say?', show: { bend: 5 }, ok: s => Stat.pearson(EIGHT, bent(s)) < 0.85, won: 'Spearman stays at 1, because the order never changes.' } },
    { name: 'Average growth', title: 'Averages for things that multiply', ...CHART,
      text: 'Money grows by a different rate each year. The ordinary average of the rates promises too much (orange line). Growth multiplies, so use the <b>geometric mean</b>: multiply the three factors and take the third root. The pink line grows by that rate every year and ends exactly where you do.',
      draw: s => { const y = grown(s), a = [0, 1, 2, 3].map(i => 100 * plain(s) ** i), g = [0, 1, 2, 3].map(i => 100 * geo(s) ** i), top = Math.max(...y, ...a, 160), X = i => (i - 1.5) * 1.7, Y = v => v / top * 4.3; return [...y.map((v, i) => box('b' + i, X(i) - 0.45, 0.9, Y(v), 'q', { alpha: 1.6 })), path('a', a.map((v, i) => [X(i), Y(v)]), 'k', { w: 3, dash: [7, 6] }), path('g', g.map((v, i) => [X(i), Y(v)]), 'v', { w: 4 }), dots('gd', g.map((v, i) => [X(i), Y(v)]), 'v', { size: 5 }), ...y.map((v, i) => tag('t' + i, X(i), 0.22, money(v), { col: 'ink', size: 15 })), ...ruler('x', X, [0, 1, 2, 3], { show: i => (i ? 'year ' + i : 'start') })]; },
      rows: s => [['Factors', rates(s).map(x => n2(x)).join(' × ')], ['Ordinary average', pct(plain(s) - 1) + ' a year'], ['Geometric mean', pct(geo(s) - 1) + ' a year'], ['You end with', money(grown(s)[3])]], worked: s => `The third root of ${n2(geo(s) ** 3, 3)} is ${n2(geo(s), 4)}. Subtract 1 for the rate.`,
      more: 'With steady growth the two averages are close: for 10%, 20% and 30% they are 20% and 19.7%. The more the rates jump around, the farther apart they get.',
      controls: [1, 2, 3].map(i => ({ key: 'g' + i, label: `Year ${i}`, min: -60, max: 100, step: 5, show: x => (x > 0 ? '+' : '') + n2(x) + '%' })), sweep: { key: 'g3', path: [20, -50, 20], ms: 5000, whole: true },
      try: { say: 'find three growth rates, not all 0, that bring you back to exactly 100.', show: { g1: 100, g2: -50, g3: 0 }, ok: s => Math.abs(grown(s)[3] - 100) < 1e-6 && [s.g1, s.g2, s.g3].some(x => x), won: 'Double, then halve. The ordinary average claims you gained every year.' } },
    { name: 'Moving average', title: 'Smooth out the noise', ...CHART,
      text: 'New readings arrive one by one, and they are noisy. An <b>exponential moving average</b> (EMA) keeps one running value and pulls it a little towards each new reading: <b>new = α × reading + (1 − α) × old</b>. The letter α (alpha) sets how strongly it pulls.',
      draw: s => { const X = i => (i - 23.5) * 0.137, e = smooth(s.al); return [path('t', [[X(0), 1], [X(19.5), 1], [X(19.5), 3.5], [X(47), 3.5]], 'soft', { w: 2, dash: [5, 5] }), dots('r', SIGNAL.map((v, i) => [X(i), v]), 'q', { size: 3.6 }), path('e', e.map((v, i) => [X(i), v]), 'v', { w: 4 }), ...ruler('x', X, [0, 10, 20, 30, 40], { name: 'reading number' })]; },
      rows: s => [['Noise that is left', jitter(s.al), { max: 1, col: 'k' }], ['Readings to follow a jump', String(late(s.al))]], worked: s => `A reading from 5 steps ago still counts ${pct(s.al * (1 - s.al) ** 5)}. The newest counts ${pct(s.al, 0)}.`,
      more: 'The first bar is the share of the noise that gets through in the long run. The second row counts the readings until 90% of a jump is covered. Training methods such as Adam use this average to smooth their steps, and batch normalisation uses it to keep track of means.',
      controls: [{ key: 'al', label: 'α', min: 0.05, max: 1, step: 0.05 }], sweep: { key: 'al', path: [0.05, 1], ms: 6000 },
      try: { say: 'let less than half of the noise through, but follow a jump within 8 readings.', show: { al: 0.3 }, ok: s => jitter(s.al) < 0.5 && late(s.al) <= 8, won: 'Calm or quick: you can only trade one for the other.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Guess the correlation</h2><p>Researchers look at clouds of points all day. How good is your eye? Set the slider to your guess and check. Your average miss is shown below. Below 0.1 is very good.</p>
      <label>Your guess: <output id="gro"></output><input id="gr" type="range" min="-1" max="1" step="0.05" value="0"></label>
      <div class="pick"><div id="game"><button data-g="check">Check</button><button data-g="next">New points</button></div></div><p id="told" aria-live="polite"></p></div>
      <div><canvas id="cloud" style="aspect-ratio:1.15;touch-action:auto" role="img" aria-label="A cloud of 60 points"></canvas></div></div>`,
    mount() {
      const A = easel($('cloud')); let P, r, open = false, misses = [];
      const fresh = () => { const want = Math.random() * 2 - 1, up = Math.random; P = Array.from({ length: 60 }, () => { const x = Stat.gauss(up); return [x, want * x + Math.sqrt(1 - want * want) * Stat.gauss(up)]; }); r = Stat.pearson(P.map(p => p[0]), P.map(p => p[1])); open = false; };
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const X = x => w / 2 + x * w / 7, Y = y => h / 2 - y * h / 7, soft = A.hue('soft'); A.line([[0, h / 2], [w, h / 2]], soft, 1); A.line([[w / 2, 0], [w / 2, h]], soft, 1);
        if (open) { const sx = Stat.sd(P.map(p => p[0])), sy = Stat.sd(P.map(p => p[1])), mx = Stat.mean(P.map(p => p[0])), my = Stat.mean(P.map(p => p[1])), f = x => my + r * sy / sx * (x - mx); A.line([[X(-3.3), Y(f(-3.3))], [X(3.3), Y(f(3.3))]], A.hue('v'), 3); } for (const p of P) A.dot([X(p[0]), Y(p[1])], 5, A.hue('q'));
        const g = +$('gr').value, miss = Math.abs(g - r); $('gro').textContent = n2(g); $('game').querySelector('[data-g=check]').disabled = open;
        $('told').innerHTML = (open ? `r is <b>${n2(r)}</b>, so you missed by <b>${n2(miss)}</b>. ${miss < 0.1 ? 'Very good.' : miss < 0.25 ? 'Not bad.' : 'Look at how thin the cloud is, not at how steep it is.'}` : 'A thin rising cloud means close to 1. A round cloud means close to 0.') + (misses.length ? ` Average miss after ${misses.length} ${misses.length === 1 ? 'round' : 'rounds'}: ${n2(Stat.mean(misses))}.` : '');
      }
      $('gr').oninput = () => { if (!open) draw(); else $('gro').textContent = n2(+$('gr').value); }; $('game').onclick = e => { const g = e.target.closest('button')?.dataset.g; if (!g) return; if (g === 'check') { if (!open) { open = true; misses.push(Math.abs(+$('gr').value - r)); } } else { fresh(); $('gr').value = 0; } draw(); };
      fresh(); draw(); return draw;
    } },
  builder: {
    inputs: { m: { name: 'Mark', cls: 'q', about: 'The maths mark from step 5.', get: s => s.mm }, u: { name: 'Mean', cls: 'k', about: 'The class average in maths.', get: () => 75 }, d: { name: 'SD', cls: 'v', about: 'The standard deviation in maths.', get: () => 10 },
      a: { name: 'x', cls: 'q', about: 'The first list from step 8.', get: s => s.cu }, b: { name: 'y', cls: 'k', about: 'The second list from step 8.', get: s => s.cv },
      al: { name: 'α', about: 'How strongly the average is pulled, from step 11.', get: s => s.al }, be: { name: '1 − α', about: 'What is left for the old value.', get: s => 1 - s.al }, now: { name: 'Reading', cls: 'q', about: 'The newest reading.', get: s => s.now }, old: { name: 'Old average', cls: 'v', about: 'The running value so far.', get: s => s.old } },
    vary: ['mm', 'cu', 'cv', 'al', 'now', 'old'], blocks: ['sub', 'divide', 'times', 'add', 'centre', 'dot', 'length'],
    tasks: [
      { name: 'z-score', say: 'Compute the z-score of the maths mark: (mark − mean) ÷ SD.', goal: zMath, recipe: { e: ['sub', 'm', 'u'], z: ['divide', 'e', 'd'], o: ['out', 'z'] }, remove: ['e'], done: 'Two blocks make any two scales comparable.' },
      { name: 'Moving average', say: 'Compute the new running value: α × reading + (1 − α) × old.', goal: s => s.al * s.now + (1 - s.al) * s.old, recipe: { p: ['times', 'al', 'now'], q: ['times', 'be', 'old'], n: ['add', 'p', 'q'], o: ['out', 'n'] }, remove: ['q'], done: 'One such step per reading, and you never need to store the old ones.' },
      { name: 'Correlation', say: 'Compute r: subtract the average from x and y, take their dot product, and divide by both lengths.', goal: s => Stat.pearson(s.cu, s.cv) ?? 0, recipe: { A: ['centre', 'a'], B: ['centre', 'b'], la: ['length', 'A'], t: ['dot', 'A', 'B'], lb: ['length', 'B'], ll: ['times', 'la', 'lb'], r: ['divide', 't', 'll'], o: ['out', 'r'] }, remove: ['t'], done: 'The cosine of the angle between the two lists, once their averages are gone.' },
    ] },
  code: s => `import numpy as np

# spread, with and without a stray value
data = np.array([${stray(s).join(', ')}], dtype=float)
mean = data.mean()
print("variance", data.var(), " SD", data.std(), " MAD", np.abs(data - mean).mean())

# quartiles and two outlier rules
x = np.array([${withLast(s).join(', ')}], dtype=float)
q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
z = (x - x.mean()) / x.std()
print("box rule:", x[(x < q1 - 1.5 * iqr) | (x > q3 + 1.5 * iqr)])
print("z rule:  ", x[np.abs(z) > 3])

# correlation of values and of ranks
def pearson(a, b):
    a, b = a - a.mean(), b - b.mean()
    size = np.linalg.norm(a) * np.linalg.norm(b)
    return a @ b / size if size > 0 else float("nan")

a = np.array([${xOf(s).join(', ')}], dtype=float)
b = np.array([${yOf(s).join(', ')}], dtype=float)
print("Pearson", pearson(a, b))
t = np.arange(1, 9)
y = (t / 8) ** ${s.bend}
rank = lambda v: np.argsort(np.argsort(v))      # fine as long as no two values are equal
print("bent curve: Pearson", pearson(t, y), " Spearman", pearson(rank(t), rank(y)))

# average growth
factors = 1 + np.array([${s.g1}, ${s.g2}, ${s.g3}]) / 100
print("geometric mean", factors.prod() ** (1 / 3) - 1, " ordinary", factors.mean() - 1)

# exponential moving average
rng = np.random.default_rng(0)
signal = np.repeat([1.0, 3.5], 20) + rng.normal(0, 0.4, 40)
ema = signal[0]
for reading in signal[1:]:
    ema = ${s.al} * reading + (1 - ${s.al}) * ema
print("EMA at the end", ema)`,
  about: '<p>Variance and MAD, quartiles, both outlier rules, z-scores, skewness and kurtosis, Pearson and Spearman, the 10%, 20%, 30% growth example and the moving average follow the original. The comparison of mean and median, the two exams, the signed boxes, the 3D view of correlation, the guessing game and the block builder are additions. Dividing by N − 1 comes in the next lesson. All data is made up.</p>',
});
}
