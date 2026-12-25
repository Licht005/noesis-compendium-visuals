{
const { bits, entropy, cross, shares } = Chance, H2 = p => entropy([p, 1 - p]), bit = (x, d = 2) => `${n2(x, d)} ${Math.abs(x - 1) < 1e-9 ? 'bit' : 'bits'}`;
// Steps 3 and 6: bars that the learner drags. A sliver always stays, so that no chance is ever exactly 0.
const weights = w => w.map(x => Math.max(0.05, Math.min(4.5, x))), SIGNS = ['A', 'B', 'C', 'D'], P = [0.5, 0.25, 0.125, 0.125], X4 = i => (i - 1.5) * 1.55;
// Step 5: two ways to write four signs with 0 and 1.
const CODES = { same: ['00', '01', '10', '11'], short: ['0', '10', '110', '111'] }, SOURCES = { skew: ['1/2, 1/4, 1/8, 1/8', P], even: ['All the same', [0.25, 0.25, 0.25, 0.25]], one: ['Mostly A', [0.85, 0.05, 0.05, 0.05]] }, average = s => SOURCES[s.src][1].reduce((t, p, i) => t + p * CODES[s.code][i].length, 0);
const LETTER = Object.fromEntries(Object.entries(SOURCES).map(([k, [, p]]) => [k, p.flatMap((x, i) => Array(Math.round(x * 24) || 1).fill(i)).slice(0, 24)])), MAIL = Object.fromEntries(Object.entries(LETTER).map(([k, l]) => [k, Stat.shuffle(l, Stat.rng(6))]));
// Step 7: p has two humps, q is one bell. Everything in bits. Logarithms are added up directly, so far tails do not become 0.
const logN = (x, m, s) => (-((x - m) ** 2) / (2 * s * s) - Math.log(s * Math.sqrt(2 * Math.PI))) / Math.LN2, logP = x => { const a = logN(x, -1.5, 0.45), b = logN(x, 1.5, 0.45), t = Math.max(a, b); return t + Math.log2(2 ** (a - t) + 2 ** (b - t)) - 1; };
const gaps = Stat.keep((m, s) => [areaOf(x => 2 ** logP(x) * (logP(x) - logN(x, m, s)), -7, 7, 400), areaOf(x => 2 ** logN(x, m, s) * (logN(x, m, s) - logP(x)), m - 7 * s, m + 7 * s, 400)]);
// Step 8: three classes. Gradient descent on the scores, with cross-entropy as the loss. The right class is the third.
const softmax = z => { const m = Math.max(...z), e = z.map(x => Math.exp(x - m)), t = e.reduce((a, b) => a + b, 0); return e.map(x => x / t); }, RUN = (() => { let z = [1.6, 0.8, -0.4]; return Array.from({ length: 61 }, () => { const p = softmax(z); z = z.map((x, i) => x - 0.25 * (p[i] - (i === 2))); return p; }); })(), PETS = ['dog', 'fox', 'cat'];
// Step 9: rain and umbrella, both on half of all days. link says how closely they go together.
const same = s => 0.5 + s.link / 2;
// Step 10: three curves with the same spread, and their differential entropy.
const FORMS = { bell: ['Bell curve', (x, s) => Stat.pdf(x, 0, s), s => Math.log2(s * Math.sqrt(2 * Math.PI * Math.E)), 'q'], flat: ['Flat', (x, s) => (Math.abs(x) <= s * Math.sqrt(3) ? 1 / (s * Math.sqrt(12)) : 0), s => Math.log2(s * Math.sqrt(12)), 'k'], peak: ['Pointed', (x, s) => Math.exp(-Math.abs(x) * Math.SQRT2 / s) / (s * Math.SQRT2), s => Math.log2(s * Math.SQRT2 * Math.E), 'v'] };

Kit.add({
  id: 'information-theory', tab: 'Information', title: 'Information theory',
  intro: 'How much do you learn from a message? Measure surprise in bits, and you get the numbers that train most AI models.',
  names: { w: 'Weights', qw: 'Your model' },
  state: { p: 0.5, ask: 2, w: [4, 2, 1, 1], coin: 0.7, src: 'skew', code: 'same', qw: [1, 3, 2, 2], qm: 0.4, qs: 0.8, step: 0, tr: 0, link: 0.6, form: 'bell', wide: 1, one: 0 },
  steps: [
    { name: 'Surprisal', title: 'Rare news says more', ...CHART,
      text: '“It is sunny” tells you little in a desert. “It is snowing” tells you a lot. The <b>surprisal</b> of an event is <b>−log₂ p</b>, where p is its probability. The unit is the <b>bit</b>. A fair coin flip is worth exactly 1 bit. Something certain is worth 0.',
      draw: s => { const X = p => p * 6.2 - 3, Y = b => b * 0.66; return [...[1, 2, 3, 4, 5, 6].flatMap(b => [path('g' + b, [[-3, Y(b)], [3.2, Y(b)]], 'soft', { w: 1, alpha: 0.4 }), tag('b' + b, -3.08, Y(b), String(b), { align: 'right' })]), tag('bn', -2.75, 4.65, 'bits', { align: 'left' }), path('f', span(0.0102, 1, 240).map(p => [X(p), Y(bits(p))]), 'q', { w: 4 }), path('d', [[X(s.p), 0], [X(s.p), Y(bits(s.p))], [-3, Y(bits(s.p))]], 'k', { w: 2, dash: [6, 5] }), dots('p', [[X(s.p), Y(bits(s.p))]], 'k', { size: 8, grab: 'p' }), ...ruler('x', X, [0, 0.25, 0.5, 0.75, 1], { name: 'probability of the event', from: -3 })]; },
      hint: 'Drag the circled point.', rows: s => [['Probability', n2(s.p, 3)], ['Surprisal', `−log₂ ${n2(s.p, 3)} = <b>${bit(bits(s.p))}</b>`]], worked: s => (s.p === 1 ? 'It was certain to happen, so you learn nothing.' : `About as surprising as ${n2(bits(s.p), 1)} coin ${n2(bits(s.p), 1) === '1' ? 'flip that lands' : 'flips that all land'} heads.`),
      controls: [{ key: 'p', label: 'Probability', min: 0.015, max: 1, step: 0.005, drag: p => (p[0] + 3) / 6.2, show: x => n2(x, 3) }], sweep: { key: 'p', path: [1, 0.015, 0.5], ms: 6000 },
      try: { say: 'which probability is worth exactly 3 bits?', show: { p: 0.125 }, ok: s => Math.abs(s.p - 0.125) < 1e-6, won: '1/8, because 2 × 2 × 2 = 8.' } },
    { name: 'Bits as questions', title: 'Why a logarithm?', ...CHART,
      text: 'One of 64 boxes holds a prize. A clever yes or no question, such as “is it in the left half?”, rules out half of what is left. Every answer is worth <b>one bit</b>. Finding one box in 64 takes 6 questions, and log₂ 64 = 6. Probabilities multiply, but <b>bits add up</b>.',
      draw: s => { let a = [0, 8, 0, 8]; for (let i = 0; i < s.ask; i++) { const [x0, x1, y0, y1] = a, right = 45 & (1 << (5 - i)); a = i % 2 ? (right ? [x0, x1, y0, (y0 + y1) / 2] : [x0, x1, (y0 + y1) / 2, y1]) : right ? [(x0 + x1) / 2, x1, y0, y1] : [x0, (x0 + x1) / 2, y0, y1]; } const g = 0.6, at = (x, y) => [(x - 3.5) * g, 4.15 - y * g], all = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)]), left = ([x, y]) => x >= a[0] && x < a[1] && y >= a[2] && y < a[3], sq = f => all.filter(f).map(p => at(...p)); return [dots('no', sq(p => !left(p)), 'soft', { size: 5, alpha: 0.35 }), dots('in', sq(left), s.ask === 6 ? 'v' : 'k', { size: s.ask === 6 ? 15 : 11 }), area('box', [[a[0] - 0.5, a[2] - 0.5], [a[1] - 0.5, a[2] - 0.5], [a[1] - 0.5, a[3] - 0.5], [a[0] - 0.5, a[3] - 0.5]].map(([x, y]) => at(x, y)), 'k', { alpha: 0.7 })]; },
      rows: s => [['Boxes left', `64 ÷ 2${up(s.ask)} = ${64 / 2 ** s.ask}`], ['Bits learned', s.ask, { max: 6, col: 'k' }], ['Still missing', 6 - s.ask, { max: 6, col: 'q' }]], worked: s => (s.ask ? `Chance to be among them by luck: ${Array(s.ask).fill('½').join(' × ')} = 1/${2 ** s.ask}.` : 'Nothing is known yet. All 64 boxes are equally likely.'),
      more: 'The logarithm is the only smooth measure with three natural properties. A certain event gives 0. A rarer event gives more. And two independent events give the sum of their bits, because log(a × b) = log a + log b.',
      controls: [{ key: 'ask', label: 'Questions asked', min: 0, max: 6, step: 1 }], sweep: { key: 'ask', path: [0, 5], ms: 6000, whole: true },
      try: { say: 'ask until a single box is left.', show: { ask: 6 }, ok: s => s.ask === 6, won: '6 bits. For a million boxes it would take only 20 questions.' } },
    { name: 'Entropy', title: 'Surprise on average', bare: true, r: 3.4, c: [0, 1.9], limit: 4.5,
      text: 'Four messages, each with its own chance. How surprised will you be <b>on average</b>? Take the surprisal of each, times its chance, and add it all up. That is the <b>entropy</b>, written H. Drag the bars to change the chances.',
      draw: s => { const w = weights(s.w), p = shares(w); return [...w.flatMap((h, i) => [box('b' + i, X4(i) - 0.48, 0.96, h, 'q', { alpha: 1.8 }), dots('t' + i, [[X4(i), h]], 'q', { size: 6, grab: 'w.' + i }), tag('p' + i, X4(i), h + 0.45, pct(p[i], 0), { col: 'ink', size: 17 })]), ...ruler('x', X4, [0, 1, 2, 3], { show: i => SIGNS[i] }), ...p.map((x, i) => tag('s' + i, X4(i), -0.72, bit(bits(x), 1), { col: 'v', size: 14 }))]; },
      rows: s => { const p = shares(weights(s.w)); return [['Entropy', entropy(p), { max: 2, col: 'v' }], ['Possible at most', 'log₂ 4 = 2 bits']]; }, worked: s => { const p = shares(weights(s.w)); return `${p.map(x => `${n2(x, 3)} × ${n2(bits(x), 1)}`).join(' + ')} = <b>${bit(entropy(p))}</b>`; },
      more: 'Entropy is highest when all messages are equally likely, because then you can predict the least. For n equally likely ones it is log₂ n. A fair die has log₂ 6 = 2.585 bits.', nums: ['w'],
      try: { say: 'reach the highest possible entropy.', show: { w: [2, 2, 2, 2] }, ok: s => entropy(shares(weights(s.w))) > 1.9999, won: 'All the same. Any favourite makes the source easier to predict.' } },
    { name: 'One coin', title: 'The entropy of yes or no', ...CHART,
      text: 'With only two outcomes, the entropy depends on a single number, the chance p. A fair coin has 1 bit, the most possible. The more loaded the coin, the less you learn from a flip. At 0 or 1 you know the answer beforehand, and the entropy is 0.',
      draw: s => { const X = p => p * 6.2 - 3.1, Y = h => h * 4.2; return [curve('f', x => Y(H2(Math.max(0, Math.min(1, (x + 3.1) / 6.2)))), 'q', { from: -3.1, to: 3.1, n: 240, w: 4 }), path('d', [[X(s.coin), 0], [X(s.coin), Y(H2(s.coin))]], 'k', { w: 2, dash: [6, 5] }), dots('p', [[X(s.coin), Y(H2(s.coin))]], 'k', { size: 8, grab: 'coin' }), tag('t', Math.max(-2.7, Math.min(2.7, X(s.coin))), Y(H2(s.coin)) + 0.6, bit(H2(s.coin), 3), { col: 'k', size: 16 }), ...ruler('x', X, [0, 0.25, 0.5, 0.75, 1], { name: 'chance of heads' })]; },
      hint: 'Drag the circled point.', rows: s => [['Heads', `${n2(s.coin)}, worth ${s.coin ? bit(bits(s.coin)) : 'nothing, it never comes'}`], ['Tails', `${n2(1 - s.coin)}, worth ${s.coin < 1 ? bit(bits(1 - s.coin)) : 'nothing, it never comes'}`], ['Entropy', H2(s.coin), { max: 1, col: 'k' }]], worked: 'A rare result is worth many bits, but it is rare. So it adds little to the average.',
      controls: [{ key: 'coin', label: 'Chance of heads', min: 0, max: 1, step: 0.01, drag: p => (p[0] + 3.1) / 6.2 }], sweep: { key: 'coin', path: [0, 1, 0.7], ms: 6000 },
      try: { say: 'load the coin so that one flip carries a bit less than half a bit: 0.469.', show: { coin: 0.9 }, ok: s => Math.abs(H2(s.coin) - 0.469) < 0.001, won: '90% heads, or 90% tails. Both are equally easy to guess.' } },
    { name: 'Compression', title: 'Short codes for common things', ...CHART,
      text: 'Four signs have to be written with 0 and 1. The simple code spends 2 bits on each. The clever code gives the common A a single bit and the rare ones three. Below, the same 24 signs are written with both codes. On average <b>no code can do better than the entropy</b>.',
      draw: s => { const p = SOURCES[s.src][1], g = 6.4 / 72 * 1.05, strip = (id, code, y, on) => { let x = -3.25; return MAIL[s.src].map((k, i) => { const w = CODES[code][k].length * g, b = area(`${id}${i}`, [[x + 0.01, y], [x + w - 0.01, y], [x + w - 0.01, y + 0.42], [x + 0.01, y + 0.42]], ['q', 'k', 'v', 'ink'][k], { alpha: on ? 4 : 1.5, edge: false }); x += w; return b; }); }; return [...SIGNS.flatMap((t, i) => { const y = 4.7 - i * 0.62; return [tag('n' + i, -3, y, t, { col: ['q', 'k', 'v', 'ink'][i], size: 19 }), area('p' + i, [[-2.6, y - 0.2], [-2.6 + p[i] * 3, y - 0.2], [-2.6 + p[i] * 3, y + 0.2], [-2.6, y + 0.2]], ['q', 'k', 'v', 'ink'][i], { alpha: 2 }), tag('v' + i, -2.5 + p[i] * 3, y, pct(p[i]), { align: 'left', size: 14 }), tag('c' + i, 2.4, y, CODES[s.code][i].split('').join(' '), { col: 'ink', size: 19 })]; }), ...strip('a', 'same', 1.15, s.code === 'same'), tag('ta', -3.25, 1.8, `simple: ${MAIL[s.src].length * 2} bits`, { align: 'left', size: 14 }), ...strip('b', 'short', 0, s.code === 'short'), tag('tb', -3.25, 0.65, `clever: ${MAIL[s.src].reduce((t, k) => t + CODES.short[k].length, 0)} bits`, { align: 'left', size: 14 })]; },
      rows: s => [['Bits per sign', average(s), { max: 3, col: 'k' }], ['Entropy', entropy(SOURCES[s.src][1]), { max: 3, col: 'v' }]], worked: 'No code of the clever kind is the beginning of another one. So you can write them without gaps and still read them.',
      more: 'This is <b>Shannon’s source coding theorem</b>. A grey pixel with 256 values needs at most 8 bits. In real pictures neighbours are alike, so the entropy is much lower, and formats such as JPEG use that. A picture of pure noise cannot be compressed. How to find the best code of this kind for any list of chances was worked out by Huffman.',
      controls: [{ type: 'choice', key: 'code', label: 'Code', options: [['same', 'Simple'], ['short', 'Clever']] }, { type: 'choice', key: 'src', label: 'Chances', options: Object.entries(SOURCES).map(([k, v]) => [k, v[0]]) }],
      try: { say: 'find a source where the clever code is worse than the simple one.', show: { src: 'even', code: 'short' }, ok: s => s.src === 'even' && s.code === 'short', won: '2.25 bits instead of 2. Without favourites there is nothing to save. With 1/2, 1/4, 1/8, 1/8 the clever code hits the entropy exactly: 1.75.' } },
    { name: 'Cross-entropy', title: 'The price of a wrong model', bare: true, r: 3.4, c: [0, 1.9], limit: 4.5,
      text: 'The grey frames are the <b>true</b> chances p. The orange bars are what your <b>model</b> q believes, and you can drag them. If you choose your codes by q while p is true, you pay the <b>cross-entropy</b>: <b>H(p, q) = −Σ p × log₂ q</b>. The part above the entropy is the <b>KL divergence</b>, the price of being wrong.',
      draw: s => { const w = weights(s.qw), t = w.reduce((a, b) => a + b, 0), q = shares(w); return [...w.flatMap((h, i) => [box('b' + i, X4(i) - 0.38, 0.76, h, 'k', { alpha: 2 }), dots('t' + i, [[X4(i), h]], 'k', { size: 6, grab: 'qw.' + i }), tag('p' + i, X4(i), -0.75, pct(q[i], 0), { col: 'k', size: 15 })]), ...P.map((p, i) => path('f' + i, [[X4(i) - 0.52, 0], [X4(i) - 0.52, Math.min(5.8, p * t)], [X4(i) + 0.52, Math.min(5.8, p * t)], [X4(i) + 0.52, 0]], 'ink', { w: 3, alpha: 0.75 })), ...ruler('x', X4, [0, 1, 2, 3], { show: i => SIGNS[i] })]; },
      rows: s => { const q = shares(weights(s.qw)); return [['Entropy H(p)', entropy(P), { max: 4, col: 'q' }], ['Cross-entropy', cross(P, q), { max: 4, col: 'k' }], ['KL divergence', Math.max(0, cross(P, q) - entropy(P)), { max: 4, col: 'v' }]]; }, worked: 'Below each bar is your model’s chance. The truth is 50%, 25%, 12.5% and 12.5%. Only the proportions have to match.',
      more: 'KL stands for Kullback and Leibler. It is never negative, and it is 0 only if both are the same. The entropy of the truth is out of your control, so lowering the cross-entropy and lowering the KL divergence are the same goal. If the model says 0% and it happens anyway, the price is infinite. So we always leave a sliver here.', nums: ['qw'],
      try: { say: 'shape the model until the KL divergence is below 0.01.', show: { qw: [4, 2, 1, 1] }, ok: s => cross(P, shares(weights(s.qw))) - entropy(P) < 0.01, won: 'You have just trained a tiny model by hand.' } },
    { name: 'Two directions', title: 'KL is not a distance', ...CHART,
      text: 'The truth p (blue) has two humps. Your model q (orange) is a single bell. <b>KL(p‖q)</b> punishes q for missing places where p is likely, so q spreads over both humps. <b>KL(q‖p)</b> punishes q for going where p is unlikely, so q hides in one hump. The two numbers differ.',
      draw: s => [under('a', x => 2 ** logP(x) * 6.5, -3.3, 3.3, 'q', { alpha: 1 }), curve('p', x => 2 ** logP(x) * 6.5, 'q', { from: -3.3, to: 3.3, w: 4 }), curve('q', x => 2 ** logN(x, s.qm, s.qs) * 6.5 * Math.min(1, s.qs / 0.62), 'k', { from: -3.3, to: 3.3, w: 4 }), ...ruler('x', x => x, [-3, -2, -1, 0, 1, 2, 3])],
      rows: s => { const [a, b] = gaps(s.qm, s.qs); return [['KL(p‖q)', a, { max: 6, col: 'q' }], ['KL(q‖p)', b, { max: 6, col: 'k' }]]; }, worked: s => { const [a, b] = gaps(s.qm, s.qs); return a < 0.95 ? 'q covers both humps. It also claims that the gap between them is likely.' : b < 1.05 ? 'q sits in one hump and ignores the other.' : 'Not a good fit in either sense. Move the bell.'; },
      more: 'Fitting a model to data by maximum likelihood uses the first direction. The second one is common when a simple curve has to stand in for a complicated posterior, as in <b>variational inference</b>. A <b>variational autoencoder</b> adds such a term to its loss, to keep its inner codes close to a bell curve. If q is narrower than 0.62, it is drawn less tall here to fit the picture.',
      controls: [{ key: 'qm', label: 'Centre of q', min: -2.5, max: 2.5, step: 0.1 }, { key: 'qs', label: 'Spread of q', min: 0.3, max: 2.5, step: 0.05 }], sweep: { key: 'qm', path: [-2.5, 2.5, 0.4], ms: 7000 },
      try: { say: 'bring KL(p‖q) below 0.85 bits, which is close to the best a single bell can do.', show: { qm: 0, qs: 1.55 }, ok: s => gaps(s.qm, s.qs)[0] < 0.85, won: 'The best bell has the mean and the spread of p. For the other direction, try centre 1.5 and spread 0.45. That gives 1 bit.' } },
    { name: 'As a loss', title: 'How a classifier learns', ...CHART,
      text: 'A model looks at a photo of a cat and gives chances to three animals. The truth is 100% cat, so the cross-entropy shrinks to a single term: <b>loss = −log(chance of the right answer)</b>. That is just the surprisal of the truth. Each training step nudges the model to be less surprised.',
      draw: s => { const p = RUN[s.tr], X = i => i * 0.052 + 0.05, Y = l => l * 1.2; return [...PETS.flatMap((t, i) => [box('b' + i, -3.2 + i * 0.95, 0.75, p[i] * 4.2, i === 2 ? 'k' : 'q', { alpha: 2.2 }), tag('p' + i, -2.825 + i * 0.95, p[i] * 4.2 + 0.2, pct(p[i], 0), { col: 'ink', size: 15 }), tag('n' + i, -2.825 + i * 0.95, -0.3, t, { col: i === 2 ? 'k' : 'q', size: 16 })]), path('l', RUN.slice(0, s.tr + 1).map((p, i) => [X(i), Y(bits(p[2]))]), 'v', { w: 4 }), dots('d', [[X(s.tr), Y(bits(p[2]))]], 'v', { size: 7 }), path('ax', [[0, 4.6], [0, 0], [3.25, 0]], 'soft', { w: 1.6 }), tag('lt', 0.15, 4.75, 'loss in bits', { align: 'left', col: 'v', size: 15 }), tag('xt', 1.65, -0.3, 'training steps')]; },
      rows: s => [['Chance for “cat”', RUN[s.tr][2], { max: 1, col: 'k' }], ['Loss', bits(RUN[s.tr][2]), { max: 4, col: 'v' }]], worked: s => `−log₂ ${n2(RUN[s.tr][2], 3)} = ${bit(bits(RUN[s.tr][2]))}`,
      more: 'Most programs use the natural logarithm instead of log₂. The number is then smaller by the factor 0.693 and its unit is called <b>nat</b>. Nothing else changes. For language models people often quote the <b>perplexity</b>, 2 to the power of the loss in bits: between how many equally likely words the model seems to hesitate.',
      controls: [{ key: 'tr', label: 'Training steps', min: 0, max: 60, step: 1 }], sweep: { key: 'tr', path: [0, 9], ms: 5000, whole: true },
      try: { say: 'train until the loss is below half a bit.', show: { tr: 40 }, ok: s => bits(RUN[s.tr][2]) < 0.5, won: 'The model now gives “cat” more than 70%. From here on progress is slower, because the surprise is small.' } },
    { name: 'Mutual information', title: 'What one thing tells about another', ...CHART,
      text: 'You see whether someone carries an umbrella. How much does that tell you about the rain? Before, your uncertainty was 1 bit. After you look, some of it is left. The part that went away is the <b>mutual information</b>: <b>I(X; Y) = H(X) − H(X | Y)</b>.',
      draw: s => { const c = same(s), g = 1.65, cell = (id, i, j, p) => [area(id, [[-1.3 + j * g, 4.3 - i * g], [-1.3 + (j + 1) * g, 4.3 - i * g], [-1.3 + (j + 1) * g, 4.3 - (i + 1) * g], [-1.3 + j * g, 4.3 - (i + 1) * g]], i === j ? 'k' : 'q', { alpha: 0.4 + p * 7 }), tag(id + 't', -1.3 + (j + 0.5) * g, 4.3 - (i + 0.5) * g, pct(p, 0), { col: 'ink', size: 20 })], h = H2(c), w = x => -3.1 + x * 6.2; return [...cell('a', 0, 0, c / 2), ...cell('b', 0, 1, (1 - c) / 2), ...cell('c', 1, 0, (1 - c) / 2), ...cell('d', 1, 1, c / 2), tag('r0', -1.45, 4.3 - g / 2, 'rain', { align: 'right', size: 16 }), tag('r1', -1.45, 4.3 - g * 1.5, 'dry', { align: 'right', size: 16 }), tag('c0', -1.3 + g / 2, 4.55, 'umbrella', { size: 15 }), tag('c1', -1.3 + g * 1.5, 4.55, 'none', { size: 15 }), area('I', [[w(0), -0.4], [w(1 - h), -0.4], [w(1 - h), 0.1], [w(0), 0.1]], 'v', { alpha: 3 }), area('H', [[w(1 - h), -0.4], [w(1), -0.4], [w(1), 0.1], [w(1 - h), 0.1]], 'soft', { alpha: 1.5 }), tag('It', w(0), 0.36, 'shared', { col: 'v', align: 'left', size: 14 }), tag('Ht', w(1), 0.36, 'still open', { align: 'right', size: 14 }), tag('tot', 0, -0.72, 'the 1 bit of not knowing the weather')]; },
      rows: s => [['H(rain)', '1 bit'], ['Left after looking', H2(same(s)), { max: 1, col: 'soft' }], ['Mutual information', 1 - H2(same(s)), { max: 1, col: 'v' }]], worked: s => (Math.abs(s.link) < 1e-9 ? 'All four cases are equally likely: independent, so there is nothing to learn.' : `If you guess the weather from the umbrella, you are right in ${pct(Math.max(same(s), 1 - same(s)), 0)} of cases.`),
      more: 'It works in both directions: the rain tells just as much about the umbrella. Unlike correlation, mutual information notices any kind of link and not only straight lines. In machine learning it helps to pick useful inputs: keep those that tell the most about the answer.',
      controls: [{ key: 'link', label: 'Link between rain and umbrella', min: -1, max: 1, step: 0.05 }], sweep: { key: 'link', path: [0, 1, 0.6], ms: 6000 },
      try: { say: 'find an umbrella that is always wrong, and still tells you everything.', show: { link: -1 }, ok: s => Math.abs(s.link + 1) < 1e-6, won: 'If it is always wrong, just believe the opposite. That is worth a full bit.' } },
    { name: 'Any value', extra: true, title: 'The most open-minded curve', ...CHART,
      text: 'For values without steps, such as a height, the sum becomes an integral, and you get the <b>differential entropy</b>. Here are three curves with the <b>same spread σ</b>. The bell curve always has the highest entropy of all. So if you know only the mean and the spread, the bell claims the least beyond that.',
      draw: s => { const tops = Object.values(FORMS).map(f => f[1](0, s.wide)), H = Math.min(8, 4.3 / Math.max(...tops)), pts = f => (f === 'flat' ? (() => { const e = Math.min(3.35, s.wide * Math.sqrt(3)), h = FORMS.flat[1](0, s.wide) * H; return [[-3.35, 0], [-e, 0], [-e, h], [e, h], [e, 0], [3.35, 0]]; })() : span(-3.35, 3.35, 400).map(x => [x, FORMS[f][1](x, s.wide) * H])); return [...Object.keys(FORMS).map(k => path('l' + k, pts(k), FORMS[k][3], { w: k === s.form ? 5 : 2, alpha: k === s.form ? 1 : 0.55 })), ...ruler('x', x => x, [-3, -2, -1, 0, 1, 2, 3])]; },
      rows: s => Object.entries(FORMS).map(([k, [name, , h]]) => [k === s.form ? `<b>${name}</b>` : name, bit(h(s.wide), 3)]), worked: s => (FORMS[s.form][2](s.wide) < 0 ? 'Below 0! This entropy is measured against a stretch of width 1, so a narrow curve can go negative.' : 'For the bell curve it is ½ × log₂(2π × e × σ²).'),
      more: 'You can compare differential entropies with each other, but do not read one as a number of yes or no questions. To write down an exact real number, you would need infinitely many bits.',
      controls: [{ key: 'wide', label: 'Spread σ', min: 0.1, max: 2, step: 0.01 }, { type: 'choice', key: 'form', label: 'Highlight', options: Object.entries(FORMS).map(([k, v]) => [k, v[0]]) }], sweep: { key: 'wide', path: [0.3, 2, 1], ms: 6000 },
      try: { say: 'find a spread at which the entropy of the bell curve is negative.', show: { wide: 0.2 }, ok: s => s.wide < 0.2419, won: 'Below about 0.24. All other shapes with this spread are negative too.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>How much information is in your text?</h2><p>Type or paste something. The bars show how often each sign appears, and the entropy says how many bits a sign carries. If you also know the sign before it, you can predict better, and even less is left. That is why texts compress so well.</p>
      <label for="prose">Your text</label><textarea id="prose" rows="5" maxlength="4000"></textarea>
      <div class="pick"><div id="proses"><button data-k="talk">Plain English</button><button data-k="dice">Random letters</button><button data-k="echo">Over and over</button></div></div></div>
      <div><canvas id="letters" style="aspect-ratio:1.6;touch-action:auto" role="img" aria-label="How often each sign appears in the text"></canvas><canvas id="sizes" style="aspect-ratio:3.4;margin-top:12px;touch-action:auto" role="img" aria-label="Bits per sign: as stored, by frequency, and knowing the sign before"></canvas><p id="weigh" aria-live="polite"></p></div></div>`,
    mount() {
      const TEXTS = { talk: () => 'A message is worth more when you could not have guessed it. In English some letters come up all the time and others hardly ever. After a q you expect a u, and after th you expect an e. Every such habit makes the next letter easier to guess, so it carries less information. A program that packs files looks for these habits and gives short codes to whatever comes up often. A language model does something similar. It learns to guess the next word, and its loss tells how surprised it still is.', dice: () => Array.from({ length: 400 }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join(''), echo: () => 'la '.repeat(60).trim() };
      const A = easel($('letters')), B = easel($('sizes'));
      function draw() {
        const t = [...$('prose').value.toLowerCase().replace(/\s+/g, ' ')], N = t.length, count = {}, pairs = {}, before = {}; t.forEach((c, i) => { count[c] = (count[c] || 0) + 1; if (i) { const p = t[i - 1]; pairs[p + '\n' + c] = (pairs[p + '\n' + c] || 0) + 1; before[p] = (before[p] || 0) + 1; } });
        const list = Object.entries(count).sort((a, b) => b[1] - a[1]), H = N ? entropy(list.map(x => x[1] / N)) : 0, H1 = N > 1 ? Object.entries(pairs).reduce((h, [k, n]) => h - n / (N - 1) * Math.log2(n / before[k.split('\n')[0]]), 0) : 0;
        const [w, h] = A.begin(); if (!w) return; const show = list.slice(0, 28), g = w / Math.max(12, show.length), floor = h - 26, top = show.length ? show[0][1] : 1, soft = A.hue('soft'), q = A.hue('q');
        show.forEach(([c, n], i) => { const y = n / top * (floor - 26); A.c.fillStyle = q; A.c.fillRect(i * g + 1.5, floor - y, g - 3, y); A.text(c === ' ' ? '␣' : c, (i + 0.5) * g, floor + 14, A.hue('ink'), 'center'); if (i < 3) A.text(pct(n / N, 0), (i + 0.5) * g, floor - y - 11, soft, 'center'); }); A.line([[0, floor], [w, floor]], soft, 1.5);
        const [W, h2] = B.begin(), left = 128, rows = [['Stored as 8 bits', 8, 'soft'], ['By frequency', H, 'q'], ['Knowing the last', H1, 'k']]; rows.forEach(([name, v, col], i) => { const y = h2 * (i + 0.5) / 3, r = Math.min(20, h2 / 4); B.text(name, 0, y, B.hue('ink')); B.c.fillStyle = B.hue(col); B.c.fillRect(left, y - r / 2, Math.max(1.5, (W - left - 44) * v / 8), r); B.text(n2(v), left + (W - left - 44) * v / 8 + 8, y, B.hue('ink')); });
        $('weigh').innerHTML = N ? `<b>${N}</b> signs, ${list.length} different. At ${n2(H)} bits per sign, ${many(H * N / 8)} bytes would do instead of ${many(N)}.${N < 1500 ? ' The orange bar looks too good on short texts, because most pairs appear only once or twice.' : ''}` : 'Type something first.';
      }
      $('prose').oninput = draw; $('proses').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { $('prose').value = TEXTS[k](); draw(); } };
      $('prose').value = TEXTS.talk(); draw(); return draw;
    } },
  builder: {
    inputs: { p: { name: 'p', cls: 'q', about: 'The true chances: 1/2, 1/4, 1/8 and 1/8.', get: () => P }, q: { name: 'q', cls: 'k', about: 'Your model from step 6, as chances.', get: s => shares(weights(s.qw)) }, w: { name: 'Chances', cls: 'v', about: 'The four chances from step 3.', get: s => shares(weights(s.w)) } },
    vary: ['w', 'qw'], blocks: ['bits', 'dot', 'sub', 'add'],
    tasks: [
      { name: 'Entropy', say: 'Compute the entropy of the four chances: the surprisal of each, times its chance, all added up.', goal: s => entropy(shares(weights(s.w))), recipe: { b: ['bits', 'w'], h: ['dot', 'w', 'b'], o: ['out', 'h'] }, remove: ['b'], done: 'Change the bars in step 3 and watch the number.' },
      { name: 'Cross-entropy', say: 'Compute the cross-entropy H(p, q). The surprise comes from the model q, how often it happens comes from the truth p.', goal: s => cross(P, shares(weights(s.qw))), recipe: { b: ['bits', 'q'], h: ['dot', 'p', 'b'], o: ['out', 'h'] }, remove: ['h'], done: 'This is the loss that trains most classifiers and language models.' },
      { name: 'KL divergence', say: 'Compute KL(p‖q): how much more surprised are you with q than with p? Subtract the two surprisals and average with p.', goal: s => cross(P, shares(weights(s.qw))) - entropy(P), recipe: { a: ['bits', 'q'], b: ['bits', 'p'], s: ['sub', 'a', 'b'], d: ['dot', 'p', 's'], o: ['out', 'd'] }, remove: ['s'], done: 'The price of believing q while p is true. It is never below 0.' },
    ] },
  code: s => { const w = shares(weights(s.w)), q = shares(weights(s.qw)); return `import numpy as np

def bits(p):
    return -np.log2(p)

def entropy(p):
    p = np.asarray(p, dtype=float)
    p = p[p > 0]                    # 0 times its surprisal counts as 0
    return float(p @ bits(p)) + 0.0

print("surprisal of ${n2(s.p, 3)}:", bits(${s.p}))
print("entropy of your four chances", entropy([${w.map(x => n2(x, 6)).join(', ')}]))
print("coin with ${n2(s.coin)} heads", entropy([${s.coin}, ${n2(1 - s.coin)}]))
print("fair die", entropy(np.full(6, 1 / 6)), "=", np.log2(6))

# cross-entropy and KL divergence, in both directions
p = np.array([0.5, 0.25, 0.125, 0.125])
q = np.array([${q.map(x => n2(x, 6)).join(', ')}])
print("H(p)    ", entropy(p))
print("H(p, q) ", p @ bits(q))
print("KL(p||q)", p @ np.log2(p / q), " KL(q||p)", q @ np.log2(q / p))

# training: gradient descent on the scores of three classes, the third is right
z = np.array([1.6, 0.8, -0.4])
y = np.array([0, 0, 1])
for step in range(${s.tr + 1}):
    chance = np.exp(z) / np.exp(z).sum()
    loss = bits(chance[2])
    z -= 0.25 * (chance - y)
print("loss after ${s.tr} steps", loss, " chance for cat", chance[2])

# mutual information of rain (rows) and umbrella (columns)
same = ${n2(same(s), 3)}
joint = np.array([[same, 1 - same], [1 - same, same]]) / 2
print("I(X; Y)", entropy(joint.sum(axis=0)) + entropy(joint.sum(axis=1)) - entropy(joint.ravel()))

# differential entropy of the bell curve with spread ${n2(s.wide)}, by formula and from samples
rng = np.random.default_rng(0)
x = rng.normal(0, ${s.wide}, 200_000)
density = np.exp(-x**2 / (2 * ${s.wide}**2)) / (${s.wide} * np.sqrt(2 * np.pi))
print("h", 0.5 * np.log2(2 * np.pi * np.e * ${s.wide}**2), bits(density).mean())`; },
  about: '<p>Surprisal, entropy, the coins, compression, cross-entropy as a loss, KL divergence with its two directions, mutual information and differential entropy follow the original. The 64 boxes, the two codes, the training run, the umbrella table, the text experiment and the block builder are additions. The probabilities are made up, and the training run follows the real gradient of the loss for a model with three scores.</p>',
});
}
