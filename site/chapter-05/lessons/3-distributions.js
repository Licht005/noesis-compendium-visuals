{
const { choose: C, binom, poisson } = Chance, unit = p => (p >= 0 && p <= 1 ? p : Math.abs(p) / (1 + Math.abs(p)));
// Bars for a list of [value, chance]. The value `look` is orange. H turns a chance into a height.
const bars = (id, list, X, H, look, w = 0.4) => list.map(([k, p]) => box(id + k, X(k) - w, 2 * w, p * H, k === look ? 'k' : 'q', { alpha: k === look ? 2.8 : 1.5 }));
const fitH = (list, top = 4.2) => Math.min(9, top / Math.max(...list.map(x => x[1]), 1e-9)), upTo = (n, f, from = 0) => Array.from({ length: n - from + 1 }, (_, i) => [i + from, f(i + from)]);
const best = list => list.reduce((a, b) => (b[1] > a[1] + 1e-12 ? b : a))[0], X20 = k => k * 0.3 - 3;
// Step 4: how much of the two lists of chances does not overlap.
const apart = Stat.keep(n => { let d = 0; for (let k = 0; k <= Math.max(n, 40); k++) d += Math.abs(binom(k, n, 3 / n) - poisson(k, 3)); return d / 2; });
const geo = (k, p) => (k < 1 ? 0 : p * (1 - p) ** (k - 1)), nth = (k, r, p) => (k < r ? 0 : C(k - 1, r - 1) * p ** r * (1 - p) ** (k - r));
// Step 7: from flat random numbers to other shapes. Each shape has its running total and the way back.
const SHAPES = {
  wait: ['Waiting time', x => (x < 0 ? 0 : 1 - Math.exp(-x)), u => -Math.log(1 - u), x => x * 1.2 - 2.9, [0, 1, 2, 3, 4, 5], 'minutes, 1 on average'],
  bell: ['Bell curve', x => Stat.below(x), u => Stat.zOf(u), x => x * 0.98 + 0.15, [-3, -2, -1, 0, 1, 2, 3], 'z'],
  die: ['Die', x => Math.max(0, Math.min(6, Math.floor(x + 1e-9))) / 6, u => Math.ceil(u * 6), x => (x - 3.5) * 0.95 + 0.15, [1, 2, 3, 4, 5, 6], 'face'],
}, FLAT = (() => { const r = Stat.rng(12); return Array.from({ length: 80 }, () => 0.004 + r() * 0.992); })();
// Step 11: sums of squares and t values, drawn from bell shaped numbers.
const drawn = Stat.growing(r => Stat.gauss(r), 4000, 5), FAMILY = {
  chi: ['Chi-squared', df => Array.from(drawn(df)[1]), (x, df) => Chance.gamma(x, df / 2, 0.5), df => [0, Math.ceil((df + 4 * Math.sqrt(2 * df) + 2) / 5) * 5]],
  t: ['Student’s t', df => { const n = df + 1, [a, b] = drawn(n); return Array.from(a, (x, i) => { const m = x / n, v = (b[i] - n * m * m) / df; return m / Math.sqrt(v / n); }); }, (x, df) => Stat.tpdf(x, df), () => [-5, 5]],
}, betaCurve = s => span(0.004, 0.996, 160).map(x => [x, Chance.beta(x, s.ba, s.bb)]);

Kit.add({
  id: 'distributions', tab: 'Distributions', title: 'Probability distributions',
  intro: 'The same few shapes come back everywhere, from coin flips to waiting times. Learn which situation makes which shape.',
  state: { bp: 0.7, n: 8, p: 0.7, k: 2, lam: 5, big: 10, gp: 0.4, gone: 0, nr: 2, np: 0.5, shape: 'wait', u: 0.3, got: 20, mu: 0, sg: 1, zk: 1, al: 1, be: 1, ba: 2, bb: 2, fam: 'chi', df: 3, nx: 14, nm: 10, ns: 2 },
  steps: [
    { name: 'Bernoulli', title: 'One try, two outcomes', ...CHART,
      text: 'A coin lands heads or tails. A mail is spam or not. Write 1 for “yes” and 0 for “no”, and let p be the chance of a 1. This simplest of all distributions is the <b>Bernoulli distribution</b>. Its mean is <b>p</b>, and its variance is <b>p × (1 − p)</b>.',
      draw: s => [box('n', -1.9, 1.2, (1 - s.bp) * 4.2, 'q', { alpha: 1.8 }), box('y', 0.7, 1.2, s.bp * 4.2, 'k', { alpha: 2.4 }), tag('nt', -1.3, (1 - s.bp) * 4.2 + 0.22, n2(1 - s.bp), { col: 'q', size: 18 }), tag('yt', 1.3, s.bp * 4.2 + 0.22, n2(s.bp), { col: 'k', size: 18 }), ...ruler('x', x => (x ? 1.3 : -1.3), [0, 1], { show: x => (x ? '1, yes' : '0, no') })],
      rows: s => [['Mean', s.bp, { max: 1, col: 'k' }], ['Variance', s.bp * (1 - s.bp), { max: 1, col: 'v' }]], worked: s => `${n2(s.bp)} × ${n2(1 - s.bp)} = ${n2(s.bp * (1 - s.bp), 4)}`,
      more: 'A model that answers yes or no usually ends in a <b>sigmoid</b>, a function that turns any number into one between 0 and 1. That output is exactly the p of a Bernoulli distribution.',
      controls: [{ key: 'bp', label: 'Chance of yes, p', min: 0, max: 1, step: 0.05 }], sweep: { key: 'bp', path: [0, 1, 0.7], ms: 5000 },
      try: { say: 'for which p is the outcome hardest to predict? There the variance is largest.', show: { bp: 0.5 }, ok: s => Math.abs(s.bp - 0.5) < 1e-6, won: 'At one half. At 0 or 1 there is nothing left to guess, and the variance is 0.' } },
    { name: 'Binomial', title: 'How many heads in n flips?', ...CHART,
      text: 'Repeat a yes or no try n times and count the yes answers. The counts follow the <b>binomial distribution</b>. One way to get k heads has the chance pᵏ × (1 − p)ⁿ⁻ᵏ, and there are “n choose k” such ways. Multiply the two.',
      draw: s => { const l = upTo(s.n, k => binom(k, s.n, s.p)), g = Math.min(0.72, 6.2 / (s.n + 1)), X = k => (k - s.n / 2) * g, H = fitH(l), k = Math.min(s.k, s.n); return [...bars('b', l, X, H, k, g * 0.42), tag('v', X(k), binom(k, s.n, s.p) * H + 0.22, pct(binom(k, s.n, s.p)), { col: 'k', size: 16 }), ...ruler('x', X, l.map(x => x[0]).filter(k => s.n <= 12 || k % 5 === 0), { name: 'number of heads' })]; },
      rows: s => { const k = Math.min(s.k, s.n); return [['Chance of k', `${C(s.n, k)} × ${n2(s.p)}${up(k)} × ${n2(1 - s.p)}${up(s.n - k)} = <b>${n2(binom(k, s.n, s.p), 3)}</b>`], ['Mean n × p', n2(s.n * s.p)], ['Variance n × p × (1 − p)', n2(s.n * s.p * (1 - s.p))]]; }, worked: s => (s.p < 0.45 ? 'The longer tail is on the right.' : s.p > 0.55 ? 'The longer tail is on the left.' : 'Both sides look the same.'),
      controls: [{ key: 'k', label: 'Look at k', min: 0, max: 20, step: 1 }, { key: 'n', label: 'Flips, n', min: 1, max: 20, step: 1 }, { key: 'p', label: 'Chance of heads, p', min: 0.05, max: 0.95, step: 0.05 }], sweep: { key: 'p', path: [0.05, 0.95, 0.7], ms: 6000 },
      try: { say: 'a loaded coin shows heads 70% of the time. You flip it 8 times. Which number of heads is the most likely?', show: { n: 8, p: 0.7, k: 6 }, ok: s => s.n === 8 && Math.abs(s.p - 0.7) < 1e-6 && s.k === 6, won: '6 heads, with a chance of 0.296.' } },
    { name: 'Poisson', title: 'How many in one hour?', ...CHART,
      text: 'You get 5 emails per hour on average. How many come in the next hour? If they arrive independently and at a steady rate, the count follows the <b>Poisson distribution</b>. It needs a single number, the average λ (lambda). There is no upper limit, but large counts become very rare.',
      draw: s => { const l = upTo(20, k => poisson(k, s.lam)), H = fitH(l), k = Math.min(20, s.k); return [...bars('b', l, X20, H, k, 0.125), tag('v', X20(k), poisson(k, s.lam) * H + 0.22, pct(poisson(k, s.lam)), { col: 'k', size: 16 }), ...ruler('x', X20, [0, 5, 10, 15, 20], { name: 'emails in one hour' })]; },
      rows: s => [[`Chance of ${s.k}`, poisson(s.k, s.lam), { max: 0.6, col: 'k' }], ['Mean', n2(s.lam)], ['Variance', `${n2(s.lam)}, the same number`]], worked: s => `λᵏ ÷ k! × e^(−λ), with λ = ${n2(s.lam)} and k = ${s.k}`,
      more: 'That mean and variance are equal is the signature of this distribution. If your counts spread much wider than that, they are not Poisson, and the step after next has an alternative. Typos per page and requests per second are other examples.',
      controls: [{ key: 'lam', label: 'Average λ', min: 0.1, max: 12, step: 0.1 }, { key: 'k', label: 'Look at k', min: 0, max: 20, step: 1 }], sweep: { key: 'lam', path: [0.5, 12, 5], ms: 6000 },
      try: { say: 'how low must the average be so that one hour in ten brings no email at all?', show: { lam: 2.3, k: 0 }, ok: s => Math.abs(poisson(0, s.lam) - 0.1) < 0.004, won: 'About 2.3 per hour. For 5 per hour, an empty one comes only once in 150.' } },
    { name: 'Many small chances', title: 'Where the Poisson comes from', ...CHART,
      text: 'Cut the hour into n short slices. In each slice an email comes with a small chance, so the count is <b>binomial</b> (bars). Now make the slices finer, but keep the average at 3. The bars move onto the <b>Poisson</b> values (pink dots).',
      draw: s => { const l = upTo(12, k => binom(k, s.big, 3 / s.big)), X = k => k * 0.5 - 3; return [...bars('b', l, X, 14, -1, 0.2), dots('d', upTo(12, k => poisson(k, 3)).map(([k, p]) => [X(k), p * 14]), 'v', { size: 6 }), ...ruler('x', X, [0, 2, 4, 6, 8, 10, 12], { name: 'number of events' })]; },
      rows: s => [['Binomial', `n = ${s.big}, p = 3/${s.big} = ${n2(3 / s.big, 3)}`], ['Do not overlap', pct(apart(s.big))]], worked: 'So for rare events among many chances, you can forget n and p. Their product is all you need.',
      controls: [{ key: 'big', label: 'Slices, n', min: 3, max: 300, step: 1 }], sweep: { key: 'big', path: [3, 60], ms: 7000, whole: true },
      try: { say: 'cut so finely that less than 0.5% does not overlap.', show: { big: 200 }, ok: s => apart(s.big) < 0.005, won: 'A server that sees millions of visitors is the same case, with even smaller chances.' } },
    { name: 'Geometric', title: 'How long until the first success?', ...CHART,
      text: 'Try until it works for the first time. The number of tries follows the <b>geometric distribution</b>. Each bar is a fixed share smaller than the one before. Now suppose you have failed a few times already. The orange bars show the chances from here on. <b>They look the same as at the start.</b>',
      draw: s => { const H = 4.2 / s.gp, X = k => k * 0.42 - 3.3, w = 0.17; return [...upTo(15, k => geo(k, s.gp), 1).map(([k, p]) => box('a' + k, X(k) - w, 2 * w, p * H, 'q', { alpha: s.gone ? 0.5 : 1.6 })), ...(s.gone ? upTo(15, k => geo(k - s.gone, s.gp), s.gone + 1).map(([k, p]) => box('b' + k, X(k) - w, 2 * w, p * H, 'k', { alpha: 2 })) : []), ...(s.gone ? [path('now', [[X(s.gone) + 0.21, 0], [X(s.gone) + 0.21, 4.5]], 'ink', { w: 2, dash: [5, 5] }), tag('nt', X(s.gone) + 0.21, 4.72, 'you are here', { col: 'ink', size: 14 })] : []), ...ruler('x', X, [1, 5, 10, 15], { name: 'number of tries' })]; },
      rows: s => [['Next try works', s.gp, { max: 1, col: 'k' }], ['Expected tries', `1 ÷ ${n2(s.gp)} = ${n2(1 / s.gp)}${s.gone ? ', still' : ''}`]], worked: s => (s.gone ? `After ${s.gone} ${s.gone === 1 ? 'failure' : 'failures'} you still have to expect ${n2(1 / s.gp)} more tries.` : 'The variance is (1 − p) ÷ p².'),
      more: 'This is called <b>memoryless</b>. A coin does not know that it owes you heads. Believing that it does is the <b>gambler’s fallacy</b>. Among distributions that count tries, only the geometric one has this property.',
      controls: [{ key: 'gp', label: 'Chance per try, p', min: 0.1, max: 0.9, step: 0.05 }, { key: 'gone', label: 'Failures so far', min: 0, max: 8, step: 1 }], sweep: { key: 'gone', path: [0, 8], ms: 6000, whole: true },
      try: { say: 'choose p so that you need 4 tries on average.', show: { gp: 0.25 }, ok: s => Math.abs(s.gp - 0.25) < 1e-6, won: '1 ÷ 0.25 = 4. Yet the single most likely number of tries is always 1.' } },
    { name: 'Until the r-th', extra: true, title: 'Waiting for several successes', ...CHART,
      text: 'You collect until you have r successes, not just one. The number of tries now follows the <b>negative binomial distribution</b>. With r = 1 it is the geometric one. With a larger r the peak moves to the right, because several waits are added up.',
      draw: s => { const l = upTo(30, k => nth(k, s.nr, s.np), 1), H = fitH(l), X = k => k * 0.208 - 3.25; return [...bars('b', l, X, H, best(l), 0.085), path('m', [[X(Math.min(30.5, s.nr / s.np)), 0], [X(Math.min(30.5, s.nr / s.np)), 4.5]], 'v', { w: 2.5, dash: [6, 5] }), tag('mt', X(Math.min(27, s.nr / s.np)), 4.72, `mean ${n2(s.nr / s.np)}`, { col: 'v', size: 15 }), ...ruler('x', X, [1, 5, 10, 15, 20, 25, 30], { name: 'number of tries' })]; },
      rows: s => [['Mean r ÷ p', n2(s.nr / s.np)], ['Variance', `${s.nr} × ${n2(1 - s.np)} ÷ ${n2(s.np)}² = ${n2(s.nr * (1 - s.np) / s.np ** 2)}`]], worked: 'The last try is a success. The other r − 1 successes can sit anywhere before it, and that is the “(k − 1) choose (r − 1)” in the formula.',
      more: 'People also use this shape for counts that spread wider than a Poisson allows, such as visits to a doctor, where some people go often and most hardly ever. That is called <b>overdispersion</b>.',
      controls: [{ key: 'nr', label: 'Successes wanted, r', min: 1, max: 6, step: 1 }, { key: 'np', label: 'Chance per try, p', min: 0.2, max: 0.9, step: 0.05 }], sweep: { key: 'nr', path: [1, 6], ms: 6000, whole: true },
      try: { say: 'each packet holds the sticker you like with a chance of 25%. You want 3 of them. Set this up and read how many packets you need on average.', show: { nr: 3, np: 0.25 }, ok: s => s.nr === 3 && Math.abs(s.np - 0.25) < 1e-6, won: '3 ÷ 0.25 = 12 packets.' } },
    { name: 'Uniform', title: 'One flat random number makes all others', ...CHART,
      text: 'In a <b>uniform distribution</b> every value in a range is equally likely. Computers start with such a number between 0 and 1. Send it across to the curve and down to the axis, and it lands on another distribution. The curve is that distribution’s <b>running total</b>, the CDF.',
      draw: s => { const [, F, back, X, ticks, name] = SHAPES[s.shape], Y = u => u * 4.4, x = back(s.u), lim = v => Math.max(-3.05, Math.min(3.3, v)), xs = FLAT.slice(0, s.got).map(back).filter(v => X(v) < 3.35), g = s.shape === 'die' ? 1 : 0.2; return [curve('f', v => { const at = SHAPES[s.shape]; const val = s.shape === 'die' ? (v - 0.15) / 0.95 + 3.5 : s.shape === 'bell' ? (v - 0.15) / 0.98 : (v + 2.9) / 1.2; return Y(at[1](val)); }, 'q', { from: -3, to: 3.3, n: 320, w: 3.5 }), dots('u', FLAT.slice(0, s.got).map(u => [-3.15, Y(u)]), 'q', { size: 3.5, alpha: 0.7 }), dots('d', pile(xs.map(v => Math.round(v / g) * g), X, { size: 0.17 }), 'v', { size: s.shape === 'die' ? 5 : 4 }), path('go', [[-3.15, Y(s.u)], [lim(X(x)), Y(s.u)], [lim(X(x)), 0]], 'k', { w: 3, dash: [7, 5] }), dots('gp', [[-3.15, Y(s.u)], [lim(X(x)), 0]], 'k', { size: 7 }), tag('g0', -3.3, 0.02, '0', { align: 'right' }), tag('g1', -3.3, 4.4, '1', { align: 'right' }), ...ruler('x', X, ticks, { name, from: -3.05 })]; },
      rows: s => [['Flat number', n2(s.u)], ['Becomes', n2(SHAPES[s.shape][2](s.u))]], worked: 'Where the curve is steep, many flat numbers land close together. So the pink dots pile up there.',
      more: 'This is <b>inverse transform sampling</b>. For a uniform distribution from a to b the density is 1 ÷ (b − a), the mean is (a + b) ÷ 2 and the variance is (b − a)² ÷ 12.',
      controls: [{ key: 'u', label: 'Flat number', min: 0.01, max: 0.99, step: 0.01 }, { type: 'choice', key: 'shape', label: 'Turn it into', options: Object.entries(SHAPES).map(([k, v]) => [k, v[0]]) }, { key: 'got', label: 'More dots', min: 0, max: 80, step: 1 }], sweep: { key: 'u', path: [0.01, 0.99, 0.3], ms: 6000 },
      try: { say: 'which flat number becomes a waiting time of 1 minute, the average?', show: { shape: 'wait', u: 0.63 }, ok: s => s.shape === 'wait' && Math.abs(-Math.log(1 - s.u) - 1) < 0.02, won: '0.63. So 63% of all waits are shorter than the average.' } },
    { name: 'Normal', title: 'The bell and its three numbers', ...CHART,
      text: 'The <b>normal distribution</b> has a centre μ and a spread σ. Whatever they are, the share within k spreads of the centre is always the same: about <b>68%</b> for one σ, <b>95%</b> for two and <b>99.7%</b> for three. So you can turn any normal value into a standard one: <b>z = (x − μ) ÷ σ</b>.',
      draw: s => { const f = x => Stat.pdf(x, s.mu, s.sg) * 7, a = s.mu - s.zk * s.sg, b = s.mu + s.zk * s.sg, cl = v => Math.max(-3.35, Math.min(3.35, v)); return [under('a', f, cl(a), cl(b), 'k', { alpha: 1.8 }), curve('f', f, 'q', { from: -3.35, to: 3.35, w: 4 }), path('m', [[s.mu, 0], [s.mu, f(s.mu)]], 'ink', { w: 1.6, dash: [5, 5] }), tag('t', s.mu, Math.min(4.9, f(s.mu) + 0.25), pct(1 - 2 * Stat.above(s.zk)), { col: 'k', size: 20 }), ...ruler('x', x => x, [-3, -2, -1, 0, 1, 2, 3], { name: 'x' })]; },
      rows: s => [['From', n2(s.mu - s.zk * s.sg)], ['To', n2(s.mu + s.zk * s.sg)], ['Share inside', 1 - 2 * Stat.above(s.zk), { max: 1, col: 'k' }]], worked: s => `That is ${n2(s.mu)} ± ${n2(s.zk)} × ${n2(s.sg)}.`,
      more: 'It turns up whenever many small, independent effects add up, as the <b>central limit theorem</b> in <a href="../chapter-04/#sampling">chapter 4</a> shows. In machine learning it is used for starting weights and for noise, and measuring errors by their squares amounts to assuming that they are normal.',
      controls: [{ key: 'zk', label: 'Spreads around the centre, k', min: 0, max: 3, step: 0.05 }, { key: 'mu', label: 'Centre μ', min: -1.5, max: 1.5, step: 0.1 }, { key: 'sg', label: 'Spread σ', min: 0.6, max: 2, step: 0.1 }], sweep: { key: 'zk', path: [0, 3], ms: 5000 },
      try: { say: 'find the k that holds 95% as exactly as you can.', show: { zk: 1.95 }, ok: s => Math.abs(1 - 2 * Stat.above(s.zk) - 0.95) < 0.0015, won: 'A little less than 2. The exact value is 1.96, which you know from confidence intervals.' } },
    { name: 'Exponential and gamma', title: 'Waiting on a clock', ...CHART,
      text: 'Buses come at random, β per hour on average. The time until the next one follows the <b>exponential distribution</b>: short waits are common, long ones rare. The time until the α-th bus follows the <b>gamma distribution</b>. With α = 1 the two are the same.',
      draw: s => { const X = t => t * 0.8 - 3.1, f = t => Chance.gamma(t, s.al, s.be), top = s.al === 1 ? s.be : f((s.al - 1) / s.be), H = Math.min(9, 4.2 / top), g = x => { const t = (x + 3.1) / 0.8; return s.al === 1 && t < 0.01 ? s.be * H : f(t) * H; }, m = Math.min(8, s.al / s.be); return [under('a', g, -3.1, 3.3, 'q', { alpha: 1 }), curve('f', g, 'q', { from: -3.1, to: 3.3, n: 240, w: 4 }), path('m', [[X(m), 0], [X(m), 4.5]], 'v', { w: 2.5, dash: [6, 5] }), tag('mt', Math.min(2.5, X(m) + 0.12), 4.65, `mean ${n2(s.al / s.be)}`, { col: 'v', size: 15, align: 'left' }), ...ruler('x', X, [0, 2, 4, 6, 8], { name: 'hours', from: -3.1 })]; },
      rows: s => [['Mean α ÷ β', n2(s.al / s.be) + ' h'], ['Variance α ÷ β²', n2(s.al / s.be ** 2)]], worked: s => (s.al === 1 ? 'Like the geometric distribution, this one is memoryless: having waited does not bring the bus closer.' : `${s.al} waits in a row, added up.`),
      more: 'It fits together with the Poisson distribution. If the number per hour is Poisson with average λ, the gaps between events are exponential with the rate λ. The formula of the gamma distribution uses Γ, a function that continues the factorial between whole numbers: Γ(n) = (n − 1)!. The height of the picture is scaled to fit.',
      controls: [{ key: 'al', label: 'Which bus, α', min: 1, max: 8, step: 1 }, { key: 'be', label: 'Buses per hour, β', min: 0.5, max: 4, step: 0.1 }], sweep: { key: 'al', path: [1, 8], ms: 6000, whole: true },
      try: { say: 'two buses come per hour. Which bus do you take if you leave after 3 hours on average?', show: { al: 6, be: 2 }, ok: s => Math.abs(s.be - 2) < 1e-6 && s.al === 6, won: 'The sixth: 6 ÷ 2 = 3 hours.' } },
    { name: 'Beta', title: 'A distribution for a chance', ...CHART,
      text: 'What if the unknown thing is itself a probability, such as the chance that a coin lands heads? You need a curve from 0 to 1. The <b>beta distribution</b> has two settings. Think of α as heads and β as tails that you have seen: more of them make the curve narrower.',
      draw: s => { const X = v => v * 6.2 - 3.1, P = betaCurve(s), inner = P.filter(([x]) => x > 0.03 && x < 0.97), H = Math.min(3, 4.1 / Math.max(...(s.ba >= 1 && s.bb >= 1 ? P : inner).map(p => p[1]))), pts = P.map(([x, y]) => [X(x), Math.min(4.8, y * H)]), m = s.ba / (s.ba + s.bb); return [area('a', [[X(0.004), 0], ...pts, [X(0.996), 0]], 'q', { edge: false, alpha: 1.2 }), path('f', pts, 'q', { w: 4 }), path('m', [[X(m), 0], [X(m), 4.5]], 'v', { w: 2.5, dash: [6, 5] }), tag('mt', X(m), 5, `mean ${n2(m)}`, { col: 'v', size: 15 }), ...ruler('x', X, [0, 0.25, 0.5, 0.75, 1], { name: 'the unknown chance' })]; },
      rows: s => { const t = s.ba + s.bb; return [['Mean', `${n2(s.ba)} ÷ ${n2(t)} = ${n2(s.ba / t)}`], ['Std. deviation', n2(Math.sqrt(s.ba * s.bb / (t * t * (t + 1))), 3)]]; }, worked: s => (s.ba === 1 && s.bb === 1 ? 'Completely flat: every chance seems equally plausible.' : s.ba < 1 && s.bb < 1 ? 'A U shape: the chance is probably close to 0 or close to 1.' : s.ba > s.bb ? 'It leans to high chances.' : s.ba < s.bb ? 'It leans to low chances.' : 'It is centred at one half.'),
      more: 'The next lesson uses this curve all the time. If you start with a beta curve and see some coin flips, the updated curve is a beta curve again. People call that a <b>conjugate prior</b>.',
      controls: [{ key: 'ba', label: 'α', min: 0.5, max: 20, step: 0.5 }, { key: 'bb', label: 'β', min: 0.5, max: 20, step: 0.5 }], sweep: { key: 'ba', path: [0.5, 20, 2], ms: 6000 },
      try: { say: 'describe a player who scores about 80% of the time, with a standard deviation below 0.1.', show: { ba: 16, bb: 4 }, ok: s => { const t = s.ba + s.bb, m = s.ba / t; return Math.abs(m - 0.8) < 0.011 && Math.sqrt(m * (1 - m) / (t + 1)) < 0.1; }, won: '4 and 1 have the same mean but are much less certain.' } },
    { name: 'Relatives of the bell', extra: true, title: 'What happens to bell shaped numbers', ...CHART,
      text: 'Take k numbers from a standard bell curve, square them and add them up. The result follows the <b>chi-squared distribution</b>. Or divide an average by its <b>estimated</b> error, and you get <b>Student’s t</b>, a bell with heavier ends. The bars are 4000 simulated results, the line is the formula.',
      draw: s => { const [, sim, f, range] = FAMILY[s.fam], [a, b] = range(s.df), N = 40, w = 6.4 / N, u = 6.4 / (b - a), X = v => (v - a) * u - 3.2, c = tally(sim(s.df), a, b, N).map(n => n / 4000 / ((b - a) / N)), top = Math.max(...span(a, b, 100).slice(3).map(x => f(x, s.df))), H = 4.1 / top; return [...c.map((h, i) => box('b' + i, -3.2 + i * w, w, Math.min(4.8, h * H), 'q', { alpha: 1.5 })), ...(s.fam === 't' ? [curve('n', x => Stat.pdf((x + 3.2) / u + a) * H, 'ink', { from: -3.2, to: 3.2, w: 2, dash: [6, 5] })] : []), path('f', span(-3.17, 3.2, 200).map(x => [x, Math.min(4.8, f((x + 3.2) / u + a, s.df) * H)]), 'v', { w: 4 }), ...ruler('x', X, s.fam === 't' ? [-4, -2, 0, 2, 4] : span(a, b, 5), { name: s.fam === 't' ? 't, dashed: the bell curve' : 'sum of squares' })]; },
      rows: s => (s.fam === 'chi' ? [['Mean k', String(s.df)], ['Variance 2k', String(2 * s.df)]] : [['Beyond ±3', pct(Stat.tBoth(3, s.df))], ['Bell curve', pct(2 * Stat.above(3))]]), worked: s => (s.fam === 'chi' ? 'The chi-squared distribution is a gamma distribution with α = k ÷ 2 and β = 1/2.' : 'With few degrees of freedom, values far out are much more common.'),
      more: 'The number k, or ν for the t-distribution, is called the <b>degrees of freedom</b>. Both appear in the tests of <a href="../chapter-04/#hypothesis-testing">chapter 4</a>. The variance of t is ν ÷ (ν − 2), and it exists only for ν above 2.',
      controls: [{ type: 'choice', key: 'fam', label: 'Distribution', options: Object.entries(FAMILY).map(([k, v]) => [k, v[0]]) }, { key: 'df', label: 'Degrees of freedom', min: 1, max: 30, step: 1 }], sweep: { key: 'df', path: [1, 30], ms: 7000, whole: true },
      try: { say: 'take Student’s t and find the point where less than 1% lies beyond ±3.', show: { fam: 't', df: 16 }, ok: s => s.fam === 't' && Stat.tBoth(3, s.df) < 0.01 && s.df <= 18, won: 'From 14 degrees of freedom on. The bell curve itself has 0.27% there.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Which distribution is it?</h2><p>Read the story and look at 2000 simulated results. Then pick the distribution behind them. Ask yourself: is it a count or a measurement? Is there an upper limit? Do I count successes or wait for one?</p>
      <p id="story" class="story"></p><div class="pick"><div id="guess"></div></div><p id="judge" aria-live="polite"></p><button id="nextStory" class="solid">Next story</button></div>
      <div><canvas id="stories" style="aspect-ratio:1.4;touch-action:auto" role="img" aria-label="Histogram of 2000 simulated results"></canvas></div></div>`,
    mount() {
      const A = easel($('stories')), r = Math.random, expo = b => -Math.log(1 - r()) / b, trials = (n, p) => { let c = 0; for (let i = 0; i < n; i++) c += r() < p; return c; }, arrive = l => { let k = 0, t = expo(l); while (t < 1) { k++; t += expo(l); } return k; }, first = p => { let k = 1; while (r() >= p) k++; return k; };
      const KINDS = { bin: 'Binomial', poi: 'Poisson', geo: 'Geometric', uni: 'Uniform', nor: 'Normal', exp: 'Exponential', bet: 'Beta' };
      const TALES = [
        ['A nurse calls 12 patients. Each one picks up with a chance of 60%, independently. How many pick up?', 'bin', () => trials(12, 0.6), [-0.5, 12.5, 13], 'A fixed number of tries, each yes or no, and you count the yes answers.'],
        ['A website gets 4 orders per minute on average, at random times. How many come in the next minute?', 'poi', () => arrive(4), [-0.5, 14.5, 15], 'A count per stretch of time, with an average but no fixed upper limit.'],
        ['You throw a die until you get a six. How many throws do you need?', 'geo', () => first(1 / 6), [0.5, 30.5, 30], 'You wait for the first success and count the tries.'],
        ['A bus leaves every 10 minutes, exactly on time. You arrive without looking at the clock. How long do you wait?', 'uni', () => r() * 10, [0, 12, 24], 'No moment is special, so every wait from 0 to 10 minutes is equally likely.'],
        ['A machine fills bags of flour. Many small, independent effects push the weight up or down a little. How heavy is a bag, in grams?', 'nor', () => 1000 + 6 * Stat.gauss(r), [975, 1025, 25], 'Many small independent effects add up. That gives a bell.'],
        ['Lightning strikes at random during a long storm, twice per minute on average. How many minutes pass until the next one?', 'exp', () => expo(2), [0, 4, 32], 'The time until the next random event. Short gaps are the most common.'],
        ['A new video has 18 likes and 4 dislikes. Which values are plausible for its true share of likes?', 'bet', () => { const x = Array.from({ length: 19 }, () => expo(1)).reduce((a, b) => a + b), y = Array.from({ length: 5 }, () => expo(1)).reduce((a, b) => a + b); return x / (x + y); }, [0, 1, 40], 'An unknown share between 0 and 1, seen through some yes and no answers.'],
        ['One in 50 parts is faulty. You check 200 parts that were made independently. How many are faulty?', 'bin', () => trials(200, 0.02), [-0.5, 14.5, 15], 'Binomial with n = 200. As the chance is small, a Poisson with λ = 4 is almost the same, so that answer is fine too.', 'poi'],
        ['A salesperson closes a deal with one customer in four. How many customers must they see until the first deal?', 'geo', () => first(0.25), [0.5, 20.5, 20], 'Tries until the first success. The first try is always the most likely one.'],
      ];
      let i = 0, picked = '', right = 0, done = 0, data = [];
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const [a, b, n] = TALES[i][3], c = tally(data, a, b, n), top = Math.max(...c), floor = h - 34, g = (w - 16) / n, soft = A.hue('soft');
        A.c.fillStyle = A.hue(picked ? 'k' : 'q'); A.c.globalAlpha = 0.75; c.forEach((v, j) => { const y = v / top * (floor - 14); A.c.fillRect(8 + j * g + 1, floor - y, Math.max(1, g - 2), y); }); A.c.globalAlpha = 1; A.line([[4, floor], [w - 4, floor]], soft, 1.5);
        const whole = b - a === n && n < 40 && a % 1 !== 0, ticks = whole ? Array.from({ length: n }, (_, j) => a + 0.5 + j).filter((_, j) => j % Math.ceil(n / 8) === 0) : span(a, b, 4); for (const t of ticks) A.text(n2(t), 8 + (t - a) / (b - a) * (w - 16), floor + 17, soft, t === a ? 'left' : t === b ? 'right' : 'center');
        $('story').textContent = TALES[i][0]; $('guess').querySelectorAll('button').forEach(e => { e.setAttribute('aria-pressed', e.dataset.k === picked); });
        const good = picked && (picked === TALES[i][1] || picked === TALES[i][5]); $('judge').innerHTML = `${picked ? `<b>${good ? 'Yes.' : `It is the ${KINDS[TALES[i][1]].toLowerCase()} distribution.`}</b> ${TALES[i][4]}<br>` : ''}Right so far: ${right} of ${done}`;
      }
      const load = () => { picked = ''; data = Array.from({ length: 2000 }, TALES[i][2]); };
      $('guess').innerHTML = Object.entries(KINDS).map(([k, v]) => `<button data-k="${k}">${v}</button>`).join('');
      $('guess').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k || picked) return; picked = k; done++; right += k === TALES[i][1] || k === TALES[i][5]; draw(); };
      $('nextStory').onclick = () => { i = (i + 1) % TALES.length; load(); draw(); };
      load(); draw(); return draw;
    } },
  builder: {
    inputs: { c: { name: 'n choose k', cls: 'v', about: 'In how many ways the heads can be spread over the flips, from step 2.', get: s => C(s.n, Math.min(s.k, s.n)) }, a: { name: 'pᵏ', cls: 'k', about: 'The chance that k flips are all heads.', get: s => unit(s.p) ** Math.min(s.k, s.n) }, b: { name: '(1 − p)ⁿ⁻ᵏ', cls: 'q', about: 'The chance that all other flips are tails.', get: s => (1 - unit(s.p)) ** (s.n - Math.min(s.k, s.n)) },
      n: { name: 'n', about: 'The number of flips.', get: s => s.n }, p: { name: 'p', cls: 'k', about: 'The chance of heads.', get: s => unit(s.p) }, q: { name: '1 − p', cls: 'q', about: 'The chance of tails.', get: s => 1 - unit(s.p) },
      x: { name: 'x', cls: 'k', about: 'A value, here 14.', get: s => s.nx }, m: { name: 'μ', cls: 'q', about: 'The centre of a normal distribution, here 10.', get: s => s.nm }, s: { name: 'σ', cls: 'v', about: 'Its spread, here 2.', get: s => s.ns } },
    vary: ['p', 'nx', 'nm', 'ns'], blocks: ['times', 'divide', 'sub', 'root'],
    tasks: [
      { name: 'Standard value', say: 'Turn x into a z: subtract μ, then divide by σ.', goal: s => (s.nx - s.nm) / s.ns, recipe: { d: ['sub', 'x', 'm'], z: ['divide', 'd', 's'], o: ['out', 'z'] }, remove: ['d'], done: '14 lies two spreads above the centre.' },
      { name: 'Binomial chance', say: 'Compute the chance of exactly k heads: ways × pᵏ × (1 − p)ⁿ⁻ᵏ.', goal: s => { const k = Math.min(s.k, s.n), p = unit(s.p); return C(s.n, k) * p ** k * (1 - p) ** (s.n - k); }, recipe: { t: ['times', 'c', 'a'], r: ['times', 't', 'b'], o: ['out', 'r'] }, remove: ['r'], done: 'Change n, k and p in step 2 and the circuit follows.' },
      { name: 'Spread of heads', say: 'Compute the standard deviation of the number of heads: the root of n × p × (1 − p).', goal: s => Math.sqrt(s.n * unit(s.p) * (1 - unit(s.p))), recipe: { a: ['times', 'n', 'p'], b: ['times', 'a', 'q'], r: ['root', 'b'], o: ['out', 'r'] }, remove: ['b'], done: 'Four times as many flips double the spread.' },
    ] },
  code: s => { const k = Math.min(s.k, s.n); return `import numpy as np
from math import comb, exp, factorial

rng = np.random.default_rng(0)
N = 200_000

# binomial: ${k} heads in ${s.n} flips
n, k, p = ${s.n}, ${k}, ${n2(s.p)}
print("binomial ", comb(n, k) * p**k * (1 - p)**(n - k), " simulated", np.mean(rng.binomial(n, p, N) == k))

# Poisson: ${s.k} events if the average is ${n2(s.lam)}
lam = ${n2(s.lam)}
print("Poisson  ", lam**${s.k} * exp(-lam) / factorial(${s.k}), " simulated", np.mean(rng.poisson(lam, N) == ${s.k}))

# geometric: tries until the first success. The past does not matter
tries = rng.geometric(${n2(s.gp)}, N)
print("geometric", tries.mean(), " after 2 failures", (tries[tries > 2] - 2).mean(), " exact", 1 / ${n2(s.gp)})

# from flat numbers to waiting times
u = rng.random(N)
print("waiting  ", (-np.log(1 - u)).mean(), " should be 1")

# normal: share within ${n2(s.zk)} spreads
x = rng.normal(${s.mu}, ${s.sg}, N)
print("normal   ", np.mean(np.abs(x - (${s.mu})) <= ${s.zk} * ${s.sg}))

# gamma: ${s.al} exponential waits in a row, ${n2(s.be)} per hour
waits = rng.exponential(1 / ${s.be}, (N, ${s.al})).sum(axis=1)
print("gamma    ", waits.mean(), waits.var(), " exact", ${s.al} / ${s.be}, ${s.al} / ${s.be}**2)

# beta
b = rng.beta(${s.ba}, ${s.bb}, N)
print("beta     ", b.mean(), b.std(), " exact mean", ${s.ba} / (${s.ba} + ${s.bb}))

# chi-squared: sum of ${s.df} squares
chi = (rng.normal(0, 1, (50_000, ${s.df}))**2).sum(axis=1)
print("chi2     ", chi.mean(), chi.var(), " exact", ${s.df}, ${2 * s.df})`; },
  about: '<p>All distributions here, their formulas, means and variances follow the original, and so do the loaded coin with 8 flips, the emails, the memoryless property and the empirical rule. The way from flat numbers to other shapes is only mentioned there. The simulations, the stories and the block builder are additions. The comments in two of the original code examples mix up the names of the skew: a binomial with a small p and a beta with α = 2, β = 5 have their longer tail on the <b>right</b>.</p>',
});
}
