{
// Made-up fruit: class 0 are plums (blue), class 1 are oranges. Both numbers are measured from the average fruit.
const FRUIT = Learn.blobs([[-1.1, -0.8], [1.1, 0.7]], 20, 0.95, 5), KINDS = ['plum', 'orange'], VIEW = { r: 4.1, c: [0, 0], names: ['weight', 'sourness'], limit: 3 };
const kind = v => KINDS[+(v > 0.5)], missed = t => FRUIT.X.filter((x, i) => (x[0] >= t) !== (FRUIT.y[i] === 1)).length;
const voters = (p, k) => Learn.near(FRUIT.X, p, k), vote = (p, k) => Stat.mean(voters(p, k).map(i => FRUIT.y[i])), around = Stat.keep(k => field('bg', p => vote(p, k), { r: 4.1, n: 64 }));
const BAYES = Learn.bayes(FRUIT), total = p => Learn.clue(BAYES, p, 0) + Learn.clue(BAYES, p, 1), GUESS = field('bg', p => Learn.sigmoid(total(p)), { r: 4.1 });
const GAIN = [0, 1].map(f => span(-3, 3, 120).map(t => [t, Learn.split(FRUIT.X, FRUIT.y, f, t).gain])), TOP = Math.max(...[0, 1].flatMap(f => Learn.cuts(FRUIT.X, f).map(t => Learn.split(FRUIT.X, FRUIT.y, f, t).gain)));
// Steps 5 to 7: two half moons with noise, and 400 new points nobody has trained on.
const MOON = Learn.moons(40, 0.35, 4), NEW = Learn.moons(200, 0.35, 104), WOOD = Stat.keep(d => Learn.tree(MOON.X, MOON.y, d)), score = (D, f) => Learn.share(D.X, D.y, f);
const marks = Stat.keep(d => { const T = WOOD(d), f = x => Learn.ask(T, x); return [score(MOON, f), score(NEW, f), Learn.leaves(T)]; }), clip = v => Math.max(-6.5, Math.min(6.5, v));
let trees = null; const forest = n => (trees ||= Learn.forest(MOON, 60, 4)).slice(0, n), crowdSays = (n, x) => Stat.mean(forest(n).map(t => +(Learn.ask(t, x) > 0.5))), woods = Stat.keep(n => field('bg', x => crowdSays(n, x), { r: 4, n: 48 })), wise = Stat.keep(n => score(NEW, x => crowdSays(n, x)));
const lone = () => Stat.mean(forest(60).map(t => score(NEW, x => Learn.ask(t, x))));
const BOOST = Learn.boost(MOON, 40), team = n => BOOST.slice(0, n), joint = Stat.keep(n => field('bg', x => Learn.sigmoid(1.5 * Learn.vote(team(n), x)), { r: 4 })), right = Stat.keep(n => score(MOON, x => +(Learn.vote(team(n), x) > 0)));
// Steps 8 to 10: points without labels.
const LOOSE = Learn.blobs([[-2, 1.2], [1.9, 1.7], [0.3, -1.9]], 16, 0.62, 8).X, runs = Stat.keep((...c) => Learn.kmeans(LOOSE, [c.slice(0, 2), c.slice(2, 4), c.slice(4)])), walk = s => runs(...s.c1, ...s.c2, ...s.c3), LEAST = Math.min(...Array.from({ length: 12 }, (_, i) => Learn.kmeans(LOOSE, Learn.spread(LOOSE, 3, Stat.rng(i + 1))).at(-1).cost)), TONE = ['q', 'k', 'v', 'ink', 'soft', 'q', 'k'];
const FOUR = Learn.blobs([[-2, 1], [-0.7, -1], [0.9, 1.1], [2.2, -0.8]], 14, 0.4, 3).X, BYK = [1, 2, 3, 4, 5, 6, 7].map(k => { const all = Array.from({ length: 20 }, (_, i) => Learn.kmeans(FOUR, Learn.spread(FOUR, k, Stat.rng(i * 7 + k))).at(-1)), b = all.reduce((x, y) => (y.cost < x.cost ? y : x)); return { ...b, sil: Learn.silhouette(FOUR, b.g) }; });
const LONG = (() => { const r = Stat.rng(12), out = []; for (const k of [0, 1]) for (let i = 0; i < 34; i++) { const a = 1.5 * Stat.gauss(r), b = 0.33 * Stat.gauss(r); out.push([0.75 * a - 0.66 * b + (k ? 0.75 : -0.75), 0.66 * a + 0.75 * b + (k ? -0.85 : 0.85)].map(v => +v.toFixed(2))); } return out; })();
const BELLS = (() => { const all = [[-1.6, 1.4], [1.6, -1.4]].map(m => ({ w: 0.5, m, S: [[1, 0], [0, 1]] })), out = [all]; for (let i = 0; i < 30; i++) out.push(Learn.em(LONG, out[i])); return out; })(), fits = n => LONG.reduce((s, x) => s + Math.log(Learn.parts(BELLS[n], x).t), 0);
// Steps 11 to 13: the widest gap between two groups, and data that needs a detour.
const APART = Learn.blobs([[-1.5, 0.9], [1.4, -0.7]], 13, 0.62, 21), gap = deg => { const a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], at = APART.X.map(x => V.dot(x, u)), hi = Math.min(...at.filter((_, i) => APART.y[i])), lo = Math.max(...at.filter((_, i) => !APART.y[i])); return { u, hi, lo, w: hi - lo, on: APART.X.filter((_, i) => Math.abs(at[i] - hi) < 1e-9 || Math.abs(at[i] - lo) < 1e-9) }; }, WIDE = Math.max(...span(-180, 180, 360).map(d => gap(d).w));
const RING = Learn.rings(22, 0.16, 3, [0.8, 2.1]), lift = (p, t) => [p[0], p[1], 0.55 * t * (p[0] ** 2 + p[1] ** 2)], HIGH = [0, 1].map(k => RING.X.filter((_, i) => RING.y[i] === k).map(p => lift(p, 1)[2]));
const machine = Stat.keep((c, g) => { const m = Learn.svm(MOON, Learn.rbf(10 ** g), 10 ** c, 6000); return { m, bg: field('bg', x => Learn.sigmoid(2 * m.f(x)), { r: 4, n: 52 }), a: score(MOON, x => +(m.f(x) > 0)), b: score(NEW, x => +(m.f(x) > 0)) }; }, 60);

Kit.add({
  id: 'classical', tab: 'Classical', title: 'Classical machine learning',
  intro: 'Nobody writes the rules here. You give the computer examples, and it finds a rule by itself. See six ways to do that.',
  names: { p: 'Fruit', nb: 'Fruit', soft: 'Ringed dot', c1: 'Blue centre', c2: 'Orange centre', c3: 'Pink centre' },
  state: { cut: 2, p: [1.5, 1], k: 9, nb: [2, 2], feat: '1', at: -2, dep: 4, n: 1, rounds: 1, c1: [-0.5, -1.5], c2: [-0.5, -3], c3: [0.5, 0], half: 0, groups: 2, em: 0, soft: [2, 2], turn: 20, up: 0, plane: 0.2, cc: 0, gg: 0, mix: [0.7, 0.2, 0.1], fa: [2, 1], fb: [0.5, -0.5], gam: 0.5, big: 1 },
  steps: [
    { name: 'Learn a rule', title: 'Let the examples decide', ...VIEW,
      text: 'Here are 40 fruits: blue <b>plums</b> and orange <b>oranges</b>. You could guess a rule such as “heavy means orange”. But where exactly is heavy? Move the line. The computer does the same: it tries every place and keeps the one with the fewest mistakes. That is <b>learning from data</b>.',
      draw: s => [area('left', [[-9, -9], [s.cut, -9], [s.cut, 9], [-9, 9]], 'q', { alpha: 0.6, edge: false }), area('right', [[s.cut, -9], [9, -9], [9, 9], [s.cut, 9]], 'k', { alpha: 0.6, edge: false }), ...crowd(FRUIT), dots('bad', FRUIT.X.filter((x, i) => (x[0] >= s.cut) !== (FRUIT.y[i] === 1)), 'ink', { hollow: true, size: 10 }), path('cut', [[s.cut, -9], [s.cut, 9]], 'ink', { w: 3 }), dots('g', [[s.cut, 0]], 'ink', { size: 6, grab: 'cut' })],
      hint: 'Drag the circled point.', rows: s => [['Right', 40 - missed(s.cut), { max: 40, col: 'k' }], ['Mistakes', String(missed(s.cut))]], worked: s => `The rule: if the weight is at least ${n2(s.cut)}, say orange. Ringed fruits are mistakes.`,
      more: 'This is <b>supervised learning</b>: every example comes with the right answer. Predicting a kind is <b>classification</b>, predicting a number is <b>regression</b>. In <b>unsupervised learning</b> there are no answers, only structure to find (from step 8). In <b>reinforcement learning</b> the computer learns from rewards (lesson 4). The fruits are made up.',
      controls: [{ key: 'cut', label: 'Line at weight', min: -3, max: 3, step: 0.05 }], sweep: { key: 'cut', path: [-3, 3, 1.2], ms: 6000 },
      try: { say: 'find a line with only 3 mistakes. No line does better.', show: { cut: -0.3 }, ok: s => missed(s.cut) === 3, won: 'One number was learned from 40 examples. Large models learn billions of numbers, but the idea is the same.' } },
    { name: 'Neighbours', title: 'Ask the most similar examples', ...VIEW,
      text: 'A new fruit arrives, the ringed dot. Look for the <b>k</b> known fruits that are closest to it and let them vote. This is <b>k nearest neighbours</b>. The background shows the answer for every place. With k = 1 each odd fruit gets its own island. A larger k smooths them away.',
      draw: s => [around(s.k), ...crowd(FRUIT), ...voters(s.p, s.k).map((i, n) => path('v' + n, [s.p, FRUIT.X[i]], FRUIT.y[i] ? 'k' : 'q', { w: 2 })), dots('p', [s.p], 'ink', { size: 7, grab: 'p' })], hint: 'Drag the ringed dot.',
      rows: s => { const o = voters(s.p, s.k).filter(i => FRUIT.y[i]).length; return [['Say orange', o, { max: s.k, col: 'k' }], ['Say plum', s.k - o, { max: s.k, col: 'q' }]]; }, worked: s => `${s.k === 1 ? 'The nearest fruit' : `The majority of ${s.k}`} says: <b>${kind(vote(s.p, s.k))}</b>.`,
      more: 'There is no training at all. The method keeps every example and does the work when you ask, so it gets slow with many examples. It also needs a sensible idea of distance: if one number is measured in grams and another in tonnes, scale them first. See <a href="../chapter-01/#norms-and-metrics">norms and metrics</a>.',
      controls: [{ key: 'k', label: 'Neighbours k', min: 1, max: 15, step: 2 }], nums: ['p'], sweep: { key: 'k', path: [1, 15], ms: 7000 },
      try: { say: 'place the dot where a single neighbour says plum but nine neighbours say orange.', show: { p: [-0.5, 1], k: 9 }, ok: s => vote(s.p, 1) < 0.5 && vote(s.p, 9) > 0.5, won: 'One odd neighbour can mislead you. Nine rarely do.' } },
    { name: 'Naive Bayes', title: 'Add up the evidence', ...VIEW,
      text: 'Now describe each kind of fruit by a bell: its average and its spread. For a new fruit, ask how well its weight fits each kind, then how well its sourness fits. <b>Naive Bayes</b> simply adds up these clues. It is naive because it pretends that the clues have nothing to do with each other.',
      draw: s => [GUESS, ...crowd(FRUIT, { alpha: 0.55 }), ...BAYES.flatMap((b, k) => [1, 2].map(n => oval(`o${k}${n}`, { m: b.m, S: [[b.s[0] ** 2, 0], [0, b.s[1] ** 2]] }, n, k ? 'k' : 'q', { w: 4 - n }))), dots('p', [s.nb], 'ink', { size: 7, grab: 'nb' })], hint: 'Drag the ringed dot.',
      rows: s => [['Weight says', Learn.clue(BAYES, s.nb, 0), { max: 8, both: true, col: Learn.clue(BAYES, s.nb, 0) > 0 ? 'k' : 'q' }], ['Sourness says', Learn.clue(BAYES, s.nb, 1), { max: 8, both: true, col: Learn.clue(BAYES, s.nb, 1) > 0 ? 'k' : 'q' }], ['Together', total(s.nb), { max: 8, both: true, col: total(s.nb) > 0 ? 'k' : 'q' }]], worked: s => `Bars to the right speak for orange, bars to the left for plum. The chance of an orange is <b>${pct(Learn.sigmoid(total(s.nb)))}</b>.`,
      more: 'Each clue is the logarithm of how much better the value fits one kind than the other. Adding logarithms means multiplying chances, so this is Bayes’ theorem from <a href="../chapter-05/#probability-concepts">chapter 5</a>. Both kinds are equally common here, so the prior adds 0. With words instead of measurements you get the <a href="../chapter-05/#bayesian">spam filter</a>. There a count of 1 is added everywhere, so that a word never seen before does not force the chance to 0. This is <b>Laplace smoothing</b>. A model that describes how each kind looks is called <b>generative</b>. One that only draws the border is <b>discriminative</b>.', nums: ['nb'],
      try: { say: 'find a fruit whose weight says plum while both clues together say orange.', show: { nb: [-0.5, 1.5] }, ok: s => Learn.clue(BAYES, s.nb, 0) < -0.05 && total(s.nb) > 0.05, won: 'The stronger clue wins, not the first one.' } },
    { name: 'Best question', title: 'Which question sorts best?', ...VIEW,
      text: 'A <b>decision tree</b> plays Twenty Questions. Each question cuts the fruits in two, such as “is the weight below 1?”. A good question leaves two groups that are nearly <b>pure</b>. The <b>Gini impurity</b> measures the mix: 0 for one kind only, 0.5 for half and half. The pink curve shows the gain of every possible cut.',
      draw: s => { const f = +s.feat, t = s.at; return [...crowd(FRUIT), path('cut', f ? [[-9, t], [9, t]] : [[t, -9], [t, 9]], 'ink', { w: 3 }), path('gain', GAIN[f].map(([v, g]) => (f ? [-4 + g * 6, v] : [v, -4.1 + g * 6])), 'v', { w: 3 }), dots('now', [f ? [-4 + Learn.split(FRUIT.X, FRUIT.y, 1, t).gain * 6, t] : [t, -4.1 + Learn.split(FRUIT.X, FRUIT.y, 0, t).gain * 6]], 'v', { size: 7 })]; },
      rows: s => { const r = Learn.split(FRUIT.X, FRUIT.y, +s.feat, s.at), w = c => `${c[0]} plums, ${c[1]} oranges`; return [['Below the cut', w(r.c[0])], ['Impurity', r.g[0], { max: 0.5, col: 'q' }], ['Above the cut', w(r.c[1])], ['Impurity', r.g[1], { max: 0.5, col: 'k' }], ['Gain', r.gain, { max: 0.5, col: 'v' }]]; },
      worked: s => { const r = Learn.split(FRUIT.X, FRUIT.y, +s.feat, s.at), n = r.c.map(c => c[0] + c[1]); return `0.5 before − (${n[0]} × ${n2(r.g[0], 3)} + ${n[1]} × ${n2(r.g[1], 3)}) ÷ 40 = ${n2(r.gain, 3)}`; },
      more: 'Gini = 1 − (share of plums)² − (share of oranges)². It is the chance of being wrong if you label a fruit at random with the shares of its group. Many trees use <b>entropy</b> from <a href="../chapter-05/#information-theory">chapter 5</a> instead, and then the gain is called <b>information gain</b>. Both usually pick similar questions.',
      controls: [{ type: 'choice', key: 'feat', label: 'Ask about', options: [['0', 'Weight'], ['1', 'Sourness']] }, { key: 'at', label: 'Cut at', min: -3, max: 3, step: 0.05 }], sweep: { key: 'at', path: [-3, 3], ms: 6000 },
      try: { say: 'find the best question of all, the one with the highest gain.', show: { feat: '0', at: 0 }, ok: s => Learn.split(FRUIT.X, FRUIT.y, +s.feat, s.at).gain > TOP - 1e-9, won: 'Asking about the weight sorts better than asking about the sourness. The tree finds this by trying every cut.' } },
    { name: 'Decision tree', title: 'Ask again in every group', r: 4, c: [0, 0],
      text: 'This shape is harder, so one question is not enough. Ask the best question, then the best one inside each half, and so on. More levels fit the 80 examples better and better. But watch the second bar: it counts how often the tree is right on 400 <b>new</b> points.',
      draw: s => [...marks(s.dep)[2].map(l => area(l.id, [[clip(l.box[0][0]), clip(l.box[0][1])], [clip(l.box[1][0]), clip(l.box[0][1])], [clip(l.box[1][0]), clip(l.box[1][1])], [clip(l.box[0][0]), clip(l.box[1][1])]], l.p > 0.5 ? 'k' : 'q', { alpha: 0.9 })), ...crowd(MOON)],
      rows: s => { const m = marks(s.dep); return [['Its own examples', m[0] * 100, { max: 100, col: 'soft' }], ['New points', m[1] * 100, { max: 100, col: 'k' }], ['Boxes', String(m[2].length)]]; }, worked: s => (s.dep < 2 ? 'Too simple to follow the shape. This is <b>underfitting</b>.' : s.dep > 3 ? 'Thin boxes chase single points. The tree learns the noise by heart. This is <b>overfitting</b>.' : 'A good balance. Both bars are in percent.'),
      more: 'Choosing the best question at each moment is a <b>greedy</b> strategy. It does not promise the best tree overall. Stopping early, or cutting weak branches off afterwards, is called <b>pruning</b>. A tree that predicts numbers gives the average of each box and picks cuts that shrink the variance.',
      controls: [{ key: 'dep', label: 'Levels of questions', min: 1, max: 9, step: 1 }], sweep: { key: 'dep', path: [1, 9], ms: 8000, whole: true },
      try: { say: 'choose the depth that does best on new points.', show: { dep: 2 }, ok: s => marks(s.dep)[1] > Math.max(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => marks(d)[1])) - 1e-9, won: 'A small tree beats the one that gets every example right.' } },
    { name: 'Random forest', title: 'Many trees, one vote', r: 4, c: [0, 0],
      text: 'One deep tree is jumpy: change a few points and it looks different. So grow many. Each tree gets its own random draw of the examples, and at every cut it may look at only one feature, picked at random. Then all trees vote. Their odd ideas cancel out. This is a <b>random forest</b>.',
      draw: s => [woods(s.n), ...crowd(MOON)], rows: s => [['Right on new points', wise(s.n) * 100, { max: 100, col: 'k' }], ['One tree, on average', lone() * 100, { max: 100, col: 'soft' }]], worked: s => `${s.n === 1 ? 'One tree' : s.n + ' trees'}. Pale places are where the trees disagree.`,
      more: 'Drawing 80 out of 80 with replacement leaves out about 37% of the examples and takes others twice. This is the bootstrap from <a href="../chapter-04/#sampling">chapter 4</a>. Training on such draws and voting is called <b>bagging</b>. It lowers the <b>variance</b> of the answer. It works because the trees make different mistakes. Copies of one tree would gain nothing.',
      controls: [{ key: 'n', label: 'Trees', min: 1, max: 60, step: 1 }], sweep: { key: 'n', path: [1, 60], ms: 8000, whole: true },
      try: { say: 'how many trees does this forest need to reach 87% on new points for the first time?', show: { n: 7 }, ok: s => wise(s.n) >= 0.87 && !Array.from({ length: s.n - 1 }, (_, i) => i + 1).some(i => wise(i) >= 0.87), won: 'After that, more trees help only a little, but they do no harm either.' } },
    { name: 'Boosting', extra: true, title: 'Learn from the last mistakes', r: 4, c: [0, 0],
      text: 'Here the trees work one after another. Each one asks just a single question, the dashed line. Points it gets wrong become <b>heavier</b>, so the next tree looks at them first. In the end all of them vote, and the better ones have more say. This method is <b>AdaBoost</b>.',
      draw: s => { const b = BOOST[s.rounds] || BOOST.at(-1), w = b.w, big = i => 2.5 + 3 * Math.sqrt(w[i] * 80); return [joint(s.rounds), ...[0, 1].map(k => dots('c' + k, MOON.X.filter((_, i) => MOON.y[i] === k), k ? 'k' : 'q', { size: MOON.X.map((_, i) => i).filter(i => MOON.y[i] === k).map(big) })), ...(s.rounds ? [(({ f, t }) => path('h', f ? [[-9, t], [9, t]] : [[t, -9], [t, 9]], 'ink', { w: 2.5, dash: [8, 6] }))(BOOST[s.rounds - 1])] : [])]; },
      rows: s => { const h = BOOST[Math.max(0, s.rounds - 1)]; return [['Right on examples', right(s.rounds) * 100, { max: 100, col: 'soft' }], ['Error of the last tree', s.rounds ? pct(h.err) : 'none yet'], ['Its say in the vote', s.rounds ? n2(h.a) : 'none yet']]; }, worked: s => (s.rounds ? (({ err, a }) => `Its say: ½ × ln((1 − ${n2(err, 3)}) ÷ ${n2(err, 3)}) = ${n2(a, 3)}. The error counts heavy points more.`)(BOOST[s.rounds - 1]) : 'At the start all points weigh the same.'),
      more: '<b>Gradient boosting</b> is the best known relative: each new tree predicts what is still missing between the answer so far and the truth. It is a strong choice for tables of data. Bagging calms models that overfit, so it lowers <b>variance</b>. Boosting improves models that are too simple, so it lowers <b>bias</b>.',
      controls: [{ key: 'rounds', label: 'Trees so far', min: 0, max: 39, step: 1 }], sweep: { key: 'rounds', path: [0, 39], ms: 9000, whole: true },
      try: { say: 'stop at the first moment when at least 90% of the examples are right.', show: { rounds: 3 }, ok: s => right(s.rounds) >= 0.9 && !Array.from({ length: s.rounds }, (_, i) => i).some(i => right(i) >= 0.9), won: 'A handful of trees with one question each, and together they draw a bent border.' } },
    { name: 'k-means', title: 'Find groups without any answers', r: 4, c: [0, 0], limit: 3.5,
      text: 'From here on nobody tells you which point belongs where. <b>k-means</b> finds groups by itself. Put down three centres. Then repeat two moves: every point <b>joins</b> its nearest centre, and every centre <b>moves</b> to the middle of its points. Press Play.',
      draw: s => { const w = walk(s), i = Math.min(w.length - 1, Math.floor(s.half / 2)), { g } = w[i], C = s.half % 2 && w[i + 1] ? w[i + 1].C : w[i].C, on = s.half > 0; return [...[0, 1, 2].flatMap(k => [segs('l' + k, on ? LOOSE.filter((_, n) => g[n] === k).flatMap(x => [x, C[k]]) : [], TONE[k], { w: 1, alpha: 0.6 }), dots('g' + k, LOOSE.filter((_, n) => on && g[n] === k), TONE[k])]), dots('all', on ? [] : LOOSE, 'soft'), ...[0, 1, 2].map(k => dots('c' + k, [C[k]], TONE[k], { size: 10, label: 'centre', ...(s.half ? {} : { grab: 'c' + (k + 1) }) }))]; },
      rows: s => { const w = walk(s), i = Math.min(w.length - 1, Math.floor(s.half / 2)); return [['Sum of squared distances', w[i].cost, { max: 420, col: 'v' }], ['Rounds until it settles', String(w.length - 1)]]; }, worked: s => (!s.half ? 'Drag the three centres to choose the start.' : s.half >= 2 * walk(s).length - 2 ? 'Settled: no point changes its group any more.' : s.half % 2 ? 'The centres moved to the middle of their points.' : 'Every point joined its nearest centre.'),
      more: 'The sum of squared distances is also called <b>inertia</b>. Neither move can make it larger, so k-means always comes to rest. But it can rest in a bad place. <b>k-means++</b> avoids most bad starts: it picks the first centre at random and prefers points far away from it for the next ones.',
      controls: [{ key: 'half', label: 'Moves', min: 0, max: 20, step: 1 }], nums: ['c1', 'c2', 'c3'], sweep: { key: 'half', path: [0, 16], ms: 9000, whole: true },
      try: { say: 'find a start where it gets stuck: two centres share one group and the third has to serve two.', show: { c1: [-2, 2], c2: [0.5, 0.5], c3: [-3, 2], half: 16 }, ok: s => s.half >= 2 * walk(s).length - 2 && walk(s).at(-1).cost > 1.5 * LEAST, won: 'It has settled, but the result is poor. That is why people run it several times and keep the best.' } },
    { name: 'How many groups', extra: true, title: 'Choosing k', ...CHART, r: 3.6, c: [0, 2.2],
      text: 'You have to tell k-means how many groups to look for. More groups always bring the points closer to a centre, so the blue curve keeps falling. Look for the <b>elbow</b>, where it stops falling fast. The orange curve is the <b>silhouette</b>: how much closer a point is to its own group than to the next one.',
      draw: s => { const X = k => (k - 4) * 0.92, r = BYK[s.groups - 1], at = x => [x[0] * 0.75 + 0.95, x[1] * 0.75 + 3.95]; return [path('e', BYK.map((b, i) => [X(i + 1), b.cost / BYK[0].cost * 2.6]), 'q', { w: 3.5 }), path('s', BYK.slice(1).map((b, i) => [X(i + 2), b.sil * 2.6]), 'k', { w: 3.5 }), path('n', [[X(s.groups), 0], [X(s.groups), 2.6]], 'ink', { w: 1.6, dash: [5, 5] }), dots('pe', [[X(s.groups), r.cost / BYK[0].cost * 2.6]], 'q', { size: 7 }), ...(s.groups > 1 ? [dots('ps', [[X(s.groups), r.sil * 2.6]], 'k', { size: 7 })] : []), segs('l', FOUR.flatMap((x, i) => [at(x), at(r.C[r.g[i]])]), 'soft', { w: 1 }), ...[...'qkvi'].map((_, k) => dots('m' + k, FOUR.filter((_, i) => r.g[i] % 4 === k).map(at), TONE[k], { size: 4 })), ...ruler('x', X, [1, 2, 3, 4, 5, 6, 7], { name: 'number of groups k', from: -3.2, to: 3.2 })]; },
      rows: s => [['Squared distances', BYK[s.groups - 1].cost, { max: BYK[0].cost, col: 'q' }], ['Silhouette', s.groups > 1 ? BYK[s.groups - 1].sil : 0, { max: 1, col: 'k' }]], worked: s => (s.groups === 1 ? 'With one group there is no next group, so there is no silhouette.' : 'Silhouette: close to 1 means well separated, about 0 means between two groups, below 0 means probably in the wrong one.'),
      more: 'The silhouette of a point is (b − a) ÷ the larger of the two. Here a is its average distance to its own group and b the average distance to the nearest other group. Real data often has no clear answer. Then the best k is the one that is useful to you.',
      controls: [{ key: 'groups', label: 'Groups k', min: 1, max: 7, step: 1 }], sweep: { key: 'groups', path: [1, 7], ms: 7000, whole: true },
      try: { say: 'choose the k with the highest silhouette.', show: { groups: 4 }, ok: s => s.groups > 1 && BYK[s.groups - 1].sil === Math.max(...BYK.slice(1).map(b => b.sil)), won: 'Four groups, and the elbow agrees.' } },
    { name: 'Soft groups', title: 'A bit of this, a bit of that', r: 3.8, c: [0, 0], limit: 3.5,
      text: 'k-means likes round groups and gives every point to exactly one of them. Here the groups are long. A <b>Gaussian mixture</b> gives each group a bell that may stretch and tilt, and every point gets <b>shares</b>: 70% this group, 30% that one. Bells and shares improve each other in turn.',
      draw: s => { const G = BELLS[s.em]; return [dots('x', LONG, 'q', { to: 'k', mix: LONG.map(x => Learn.parts(G, x).p[1]), size: 5 }), ...G.flatMap((g, k) => [oval('a' + k, g, 1, k ? 'k' : 'q', { w: 3 }), oval('b' + k, g, 2, k ? 'k' : 'q', { w: 1.8 })]), dots('p', [s.soft], 'ink', { size: 7, grab: 'soft' })]; }, hint: 'Drag the ringed dot.',
      rows: s => { const p = Learn.parts(BELLS[s.em], s.soft).p; return [['Ringed dot, blue', p[0], { max: 1, col: 'q' }], ['Ringed dot, orange', p[1], { max: 1, col: 'k' }], ['How well all fits', n2(fits(s.em), 1)]]; }, worked: s => (s.em < 1 ? 'The start: two round bells, simply put down.' : `After ${s.em} ${s.em === 1 ? 'round' : 'rounds'} of EM. The last number is the log-likelihood. It never goes down.`),
      more: 'This is <b>EM</b>, as with the two coins in <a href="../chapter-05/#bayesian">chapter 5</a>. The E-step works out the shares, the M-step moves, stretches and weighs the bells. k-means is the special case with equal round bells and shares of only 0 or 1.',
      controls: [{ key: 'em', label: 'Rounds', min: 0, max: 15, step: 1 }], nums: ['soft'], sweep: { key: 'em', path: [0, 12], ms: 7000, whole: true },
      try: { say: 'finish at least 5 rounds, then place the ringed dot where neither group has more than 70%.', show: { em: 12, soft: [-1, -1] }, ok: s => s.em >= 5 && Math.max(...Learn.parts(BELLS[s.em], s.soft).p) <= 0.7, won: 'Here an honest answer is “I am not sure”. k-means would never say that.' } },
    { name: 'Widest gap', title: 'Draw the border with the most room', r: 3.6, c: [0, 0],
      text: 'Many lines separate these two groups. Which one is best? Take the one with the <b>widest empty street</b> on both sides, because new points will not land exactly on old ones. This is a <b>support vector machine</b>, SVM. Turn the street. It always grows until it touches a point.',
      draw: s => { const { u, hi, lo, w, on } = gap(s.turn), n = [-u[1] * 12, u[0] * 12], side = d => [V.add(V.scale(d, u), n), V.sub(V.scale(d, u), n)], [a, b] = side(lo), [c, d] = side(hi); return w > 0 ? [area('st', [a, b, d, c], 'v', { alpha: 0.8, edge: false }), path('lo', [a, b], 'q', { w: 2 }), path('hi', [c, d], 'k', { w: 2 }), path('m', side((lo + hi) / 2), 'ink', { w: 3 }), ...crowd(APART, { size: 6 }), dots('on', on, 'ink', { hollow: true, size: 12 })] : [path('m', side((lo + hi) / 2), 'ink', { w: 3, dash: [6, 6] }), ...crowd(APART, { size: 6 })]; },
      rows: s => [['Width of the street', Math.max(0, gap(s.turn).w), { max: 3, col: 'v' }]], worked: s => (gap(s.turn).w > 0 ? 'Ringed points touch the street. They are the <b>support vectors</b>. All others could vanish without any change.' : 'In this direction no straight line separates the groups.'),
      more: 'As a formula, make |w|² as small as possible while every point satisfies y(w · x + b) ≥ 1. The width of the street is then 2 ÷ |w|. This problem has a single lowest point, so there is nothing to get stuck in.',
      controls: [{ key: 'turn', label: 'Direction', min: -90, max: 90, step: 1, show: x => Math.round(x) + '°' }], sweep: { key: 'turn', path: [-90, 90], ms: 8000 },
      try: { say: `turn the street until it is as wide as it can be. It can reach about ${n2(WIDE)}.`, show: { turn: -41 }, ok: s => gap(s.turn).w > WIDE - 0.02, won: 'Only the few ringed points decide where the border runs.' } },
    { name: 'Kernel trick', title: 'Lift the points, then cut straight', mode: '3d', r: 3.3, c: [0, 0, 1.1], cam: { yaw: 0.5, pitch: 0.4 },
      text: 'No straight line separates the inner ring from the outer one. So add a third number to every point: its squared distance from the middle. The outer points rise higher than the inner ones, and now a <b>flat sheet</b> can cut between them. Seen from above, the cut is a circle.',
      draw: s => { const B = 2.6, h = s.plane; return [...[0, 1].map(k => dots('r' + k, RING.X.filter((_, i) => RING.y[i] === k).map(p => lift(p, s.up)), k ? 'k' : 'q', { size: 6 })), area('sheet', [[-B, -B, h], [B, -B, h], [B, B, h], [-B, B, h]], 'v', { alpha: 0.9 }), ...(s.up > 0.05 ? [path('ring', span(0, 2 * Math.PI, 60).map(t => { const r = Math.min(B, Math.sqrt(Math.max(0, h) / (0.55 * s.up))); return [r * Math.cos(t), r * Math.sin(t), 0]; }), 'v', { w: 2.5, dash: [6, 5] })] : [])]; },
      rows: s => { const z = [0, 1].map(k => RING.X.filter((p, i) => RING.y[i] === k && (lift(p, s.up)[2] > s.plane) === (k === 1)).length); return [['Inner points below', z[0], { max: 22, col: 'q' }], ['Outer points above', z[1], { max: 22, col: 'k' }]]; }, worked: s => (s.up < 0.95 ? 'Raise the lift to 1 to see the third number in full.' : `The sheet stands at ${n2(s.plane)}. Below it means blue, above it means orange.`),
      more: 'An SVM only ever needs dot products between points. A <b>kernel</b> K(a, b) gives the dot product after the lift without doing the lift. For example (a · b + 1)² equals a dot product of vectors with 6 numbers. The most used one, the <b>RBF kernel</b> exp(−γ|a − b|²), stands for a space with infinitely many dimensions, and is still a single short formula.',
      controls: [{ key: 'up', label: 'Lift', min: 0, max: 1, step: 0.05 }, { key: 'plane', label: 'Height of the sheet', min: 0, max: 3, step: 0.05 }], sweep: { key: 'up', path: [0, 1], ms: 4000 },
      try: { say: 'lift the points and move the sheet between the two rings.', show: { up: 1, plane: 1 }, ok: s => s.up > 0 && RING.X.every((p, i) => (lift(p, s.up)[2] > s.plane) === (RING.y[i] === 1)), won: 'A straight cut in three dimensions is a round border in two.' } },
    { name: 'Tune it', extra: true, title: 'Two dials for one machine', r: 4, c: [0, 0],
      text: 'Real groups overlap, so an SVM may let some points stand on the wrong side for a price <b>C</b>. A high C hates mistakes. <b>γ</b> says how near a point must be to matter. A high γ means that every point only speaks for its own corner. Together they decide between too stiff and too nervous.',
      draw: s => { const r = machine(s.cc, s.gg); return [r.bg, ...crowd(MOON), dots('on', r.m.on.map(i => MOON.X[i]), 'ink', { hollow: true, size: 9 })]; },
      rows: s => { const r = machine(s.cc, s.gg); return [['Its own examples', r.a * 100, { max: 100, col: 'soft' }], ['New points', r.b * 100, { max: 100, col: 'k' }], ['Support vectors', `${r.m.on.length} of 80`]]; }, worked: s => (s.gg > 0.6 ? 'Little islands around single points: overfitting.' : s.gg < -1.2 && s.cc < 1.5 ? 'Almost a straight border: too stiff for this shape.' : 'The ringed points are the support vectors.'),
      more: 'C is the price in the <b>soft margin</b> SVM: ½|w|² + C × (how far points intrude into the street). In practice you try a grid of values for C and γ and keep the pair that does best on data the machine has not seen. See “Cross-validation” in the next lesson.',
      controls: [{ key: 'cc', label: 'Price C', min: -1, max: 3, step: 0.5, show: x => n2(10 ** x, 1) }, { key: 'gg', label: 'γ', min: -2, max: 2, step: 0.25, show: x => n2(10 ** x, 2) }], sweep: { key: 'gg', path: [-2, 2, -0.5], ms: 9000 },
      try: { say: 'make it perfect on its own examples and see what that does to the new points.', show: { cc: 3, gg: 1.5 }, ok: s => machine(s.cc, s.gg).a === 1, won: 'All 80 examples right, and worse on new points than a calmer setting. Perfect marks at home prove little.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Paint your own data</h2><p>Click in the picture to add points, then switch between the methods of this lesson. Each one is trained again at once, in your browser. Try to find data that suits one method and defeats another.</p>
      <div class="pick"><span>You paint</span><div id="paint"><button data-p="0">Blue</button><button data-p="1">Orange</button><button data-p="x">Eraser</button></div></div>
      <div class="pick"><span>Method</span><div id="method"><button data-m="line">Straight line</button><button data-m="knn">5 neighbours</button><button data-m="bayes">Naive Bayes</button><button data-m="tree">Tree</button><button data-m="forest">Forest</button><button data-m="svm">SVM, RBF</button></div></div>
      <div class="pick"><span>Start from</span><div id="start"><button data-s="blobs">Two clouds</button><button data-s="moons">Moons</button><button data-s="rings">Ring</button><button data-s="cross">Crossed</button><button data-s="none">Empty</button></div></div></div>
      <div><canvas id="sheet" style="aspect-ratio:1.15;border:1px solid var(--line);cursor:crosshair" role="img" aria-label="Your points on the areas that the method assigns to each colour. Click to add a point"></canvas><p id="report" aria-live="polite"></p></div></div>`,
    mount() {
      const E = easel($('sheet')), canvas = $('sheet'), SETS = { blobs: () => Learn.blobs([[-1.2, -0.8], [1.2, 0.8]], 18, 0.8, 41), moons: () => Learn.moons(22, 0.12, 5, 1.5), rings: () => Learn.rings(20, 0.15, 6, [0.8, 2.2]), cross: () => { const a = Learn.blobs([[-1.4, 1.3], [1.4, 1.3]], 11, 0.5, 9), b = Learn.blobs([[1.4, -1.3], [-1.4, -1.3]], 11, 0.5, 10); return { X: [...a.X, ...b.X], y: [...a.y, ...b.y] }; }, none: () => ({ X: [], y: [] }) };
      const TELL = { line: 'It can only draw one straight border.', knn: 'It follows any shape, but listens to odd points too.', bayes: 'One bell per colour, without any tilt. Good for clouds, lost with moons.', tree: 'Only cuts straight up or straight across, so slanted borders become stairs.', forest: 'Sixty trees on random draws. Softer steps than a single tree.', svm: 'Bends smoothly around the points.' };
      let D = SETS.moons(), pen = '1', how = 'tree', set = 'moons', f = null;
      // Every method becomes a function from a place to a number between 0 (blue) and 1 (orange).
      function train() {
        const n1 = D.y.reduce((a, b) => a + b, 0); if (!n1 || n1 === D.y.length) return null;
        if (how === 'knn') { const k = Math.min(5, D.X.length); return p => Stat.mean(Learn.near(D.X, p, k).map(i => D.y[i])); }
        if (how === 'bayes') { const B = Learn.bayes(D), pr = Math.log(B[1].n / B[0].n); return p => Learn.sigmoid(Learn.clue(B, p, 0) + Learn.clue(B, p, 1) + pr); }
        if (how === 'tree') { const T = Learn.tree(D.X, D.y, 6); return p => Learn.ask(T, p); }
        if (how === 'forest') { const F = Learn.forest(D, 60, 3, 8); return p => Stat.mean(F.map(T => Learn.ask(T, p))); }
        if (how === 'svm') { const m = Learn.svm(D, Learn.rbf(0.8), 5, 4000); return p => Learn.sigmoid(2 * m.f(p)); }
        // Logistic regression, the first model of the next lesson.
        let w = [0, 0, 0]; for (let i = 0; i < 500; i++) { const g = [0.002 * w[0], 0.002 * w[1], 0]; D.X.forEach((x, j) => { const e = (Learn.sigmoid(w[0] * x[0] + w[1] * x[1] + w[2]) - D.y[j]) / D.X.length; g[0] += e * x[0]; g[1] += e * x[1]; g[2] += e; }); w = V.sub(w, V.scale(0.8, g)); } return p => Learn.sigmoid(w[0] * p[0] + w[1] * p[1] + w[2]);
      }
      const at = p => [p[0] * 6.9 - 3.45, 3 - p[1] * 6];
      function draw() {
        const [w, h] = E.begin(); if (!w) return; const q = E.hue('q'), k = E.hue('k'), N = 58, X = x => (x + 3.45) / 6.9 * w, Y = y => (3 - y) / 6 * h;
        if (f) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = f(at([(j + 0.5) / N, (i + 0.5) / N])); E.c.globalAlpha = 0.06 + 0.32 * Math.min(1, Math.abs(2 * v - 1)); E.c.fillStyle = v > 0.5 ? k : q; const x0 = Math.floor(j * w / N), y0 = Math.floor(i * h / N); E.c.fillRect(x0, y0, Math.floor((j + 1) * w / N) - x0, Math.floor((i + 1) * h / N) - y0); }
        E.c.globalAlpha = 1; D.X.forEach((p, i) => { E.dot([X(p[0]), Y(p[1])], 6.5, E.hue('card')); E.dot([X(p[0]), Y(p[1])], 5, D.y[i] ? k : q); });
        for (const [id, key, now] of [['paint', 'p', pen], ['method', 'm', how], ['start', 's', set]]) $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === now));
        const good = f && D.X.filter((x, i) => f(x) > 0.5 === D.y[i] > 0.5).length; $('report').innerHTML = f ? `<b>${good} of ${D.X.length}</b> of your points get the right colour. ${TELL[how]}` : 'Add at least one point of each colour.';
      }
      const again = () => { f = train(); draw(); };
      canvas.onpointerdown = e => { const p = at(E.at(e)); set = ''; if (pen === 'x') { const i = D.X.length ? Learn.near(D.X, p, 1)[0] : -1; if (i >= 0 && V.len(V.sub(D.X[i], p)) < 0.6) { D.X.splice(i, 1); D.y.splice(i, 1); } } else if (D.X.length < 120) { D.X.push(p); D.y.push(+pen); } again(); };
      $('paint').onclick = e => { const b = e.target.closest('button'); if (b) { pen = b.dataset.p; draw(); } }; $('method').onclick = e => { const b = e.target.closest('button'); if (b) { how = b.dataset.m; again(); } }; $('start').onclick = e => { const b = e.target.closest('button'); if (b) { set = b.dataset.s; D = SETS[set](); again(); } };
      again(); return draw;
    } },
  builder: {
    inputs: { p: { name: 'Shares p', cls: 'q', about: 'The shares of three kinds of fruit in one group. They add up to 1.', get: s => s.mix }, n1: { name: '1', about: 'Just the number 1.', get: () => 1 },
      a: { name: 'Point a', cls: 'q', about: 'One point.', get: s => s.fa }, b: { name: 'Point b', cls: 'k', about: 'Another point.', get: s => s.fb }, g: { name: '−γ', about: 'Minus gamma. It says how fast closeness fades.', get: s => -s.gam } },
    vary: ['mix', 'fa', 'fb', 'gam'], blocks: ['square', 'sum', 'sub', 'times', 'exp', 'dot', 'root'],
    tasks: [
      { name: 'Gini impurity', say: 'Compute 1 minus the sum of the squared shares.', goal: s => 1 - s.mix.reduce((t, x) => t + x * x, 0), recipe: { q: ['square', 'p'], t: ['sum', 'q'], r: ['sub', 'n1', 't'], o: ['out', 'r'] }, remove: ['t'], done: 'A decision tree does this for every cut it considers.' },
      { name: 'Squared distance', say: 'Compute the squared distance between a and b, as k-means does for every point and centre.', goal: s => V.dot(V.sub(s.fa, s.fb), V.sub(s.fa, s.fb)), recipe: { d: ['sub', 'a', 'b'], q: ['square', 'd'], t: ['sum', 'q'], o: ['out', 't'] }, remove: ['d'], done: 'The centre with the smallest value gets the point.' },
      { name: 'RBF kernel', say: 'Compute e to the power of −γ times the squared distance.', goal: s => Math.exp(-s.gam * V.dot(V.sub(s.fa, s.fb), V.sub(s.fa, s.fb))), recipe: { d: ['sub', 'a', 'b'], q: ['square', 'd'], t: ['sum', 'q'], m: ['times', 'g', 't'], e: ['exp', 'm'], o: ['out', 'e'] }, remove: ['m'], done: 'Two equal points give 1. Far apart it falls towards 0.' },
    ] },
  code: s => `import numpy as np

# 40 fruits: weight, sourness. 0 = plum, 1 = orange
X = np.array(${JSON.stringify(FRUIT.X).replace(/\],\[/g, '], [')})
y = np.repeat([0, 1], 20)

# ${s.k} nearest neighbours vote on a new fruit
p = np.array([${s.p}])
near = np.argsort(np.linalg.norm(X - p, axis=1))[:${s.k}]
print("share of orange votes", y[near].mean())

# Gaussian naive Bayes
p = np.array([${s.nb}])
clue = 0
for k in (0, 1):
    m, sd = X[y == k].mean(axis=0), X[y == k].std(axis=0)
    fit = -np.log(sd) - ((p - m) / sd)**2 / 2
    clue = clue + (1 if k else -1) * fit
print("clues", clue, " chance of orange", 1 / (1 + np.exp(-clue.sum())))

# the best first question of a tree
def gini(labels):
    share = np.bincount(labels, minlength=2) / max(1, len(labels))
    return 1 - (share**2).sum()

best = (0, None, None)
for f in (0, 1):
    v = np.unique(X[:, f])
    for t in (v[1:] + v[:-1]) / 2:
        left = X[:, f] < t
        gain = gini(y) - left.mean() * gini(y[left]) - (~left).mean() * gini(y[~left])
        best = max(best, (gain, f, t))
print("gain %.3f, feature %d, cut at %.3f" % best)

# k-means with three centres
Z = np.array(${JSON.stringify(LOOSE).replace(/\],\[/g, '], [')})
C = np.array([[${s.c1}], [${s.c2}], [${s.c3}]], dtype=float)
for _ in range(30):
    group = ((Z[:, None] - C)**2).sum(axis=2).argmin(axis=1)
    C = np.array([Z[group == k].mean(axis=0) if (group == k).any() else C[k] for k in range(3)])
group = ((Z[:, None] - C)**2).sum(axis=2).argmin(axis=1)
print("sum of squared distances", ((Z - C[group])**2).sum())`,
  about: '<p>Naive Bayes, Gini and entropy, trees, forests, AdaBoost, k-means with the elbow and the silhouette, Gaussian mixtures, the SVM and the kernel trick follow the original. It names k nearest neighbours in its introduction without explaining it, so that step is new. The rule from step 1, the fruits, the painting experiment and the block builder are additions as well. PCA, also named there, has its own step in <a href="../chapter-02/#decompositions">chapter 2</a>. All data is made up, and the models are small versions written for this page.</p>',
});
}
