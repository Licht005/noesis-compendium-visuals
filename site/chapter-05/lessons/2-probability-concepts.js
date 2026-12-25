{
// Step 1: two dice. ev holds 1 for every result that belongs to the event. Cell i is first die i / 6, second die i % 6.
const PAIRS = Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, i % 6 + 1]), event = f => ({ ev: PAIRS.map(p => +f(p)) }), size = s => s.ev.filter(x => x > 0).length;
// Step 2: the share of heads after each of 2000 flips.
const flips = Stat.keep(seed => { const r = Stat.rng(seed + 60); let h = 0; return Array.from({ length: 2000 }, (_, i) => (h += r() < 0.5) / (i + 1)); });
// Steps 4 and 5: a deck of cards.
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], DECK = Array.from({ length: 52 }, (_, i) => ({ s: Math.floor(i / 13), r: i % 13 }));
const IS = { red: ['red', c => c.s === 1 || c.s === 2], heart: ['a heart', c => c.s === 1], king: ['a king', c => c.r === 12], face: ['a face card', c => c.r > 9], spade: ['a spade', c => c.s === 0], low: ['5 or lower', c => c.r < 5] };
const count = f => DECK.filter(f).length, has = (...k) => count(c => k.every(k => IS[k][1](c))), cards = (paint, ring) => ({ w: 13.7, h: 4.8, items: [...SUITS.map((t, i) => note('s' + i, 0, 0.8 + i, t, { w: 0.6 })), ...RANKS.map((t, i) => note('r' + i, 0.7 + i, 0, t, { w: 1, h: 0.7 })), ...DECK.map((c, i) => ({ id: 'c' + i, x: 0.7 + c.r, y: 0.8 + c.s, text: RANKS[c.r], ...paint(c) }))] });
const frac = (a, b) => `${a}/${b}`;
// Step 7: 1000 people in a grid. The sick come first, and within both groups those with a positive test.
const post = (p, t, f) => p * t / (p * t + (1 - p) * f), test = s => { const sick = Math.round(s.prev * 10), hit = Math.round(sick * s.sens / 100), wrong = Math.round((1000 - sick) * (100 - s.spec) / 100); return { sick, hit, wrong }; }, chair = i => [(i % 40 - 19.5) * 0.162, 4.9 - Math.floor(i / 40) * 0.2];
// Step 8: belief after some positive and some negative results. Each result multiplies the odds.
const belief = (pos, neg) => { const o = 0.01 / 0.99 * (0.95 / 0.1) ** pos * (0.05 / 0.9) ** neg; return o / (1 + o); };
// Step 9: how you travel, and the chance to be late with each.
const WAY = [['walk', 0.5, 'late1'], ['bus', 0.3, 'late2'], ['car', 0.2, 'late3']], late = s => WAY.reduce((t, [, p, k]) => t + p * s[k] / 100, 0);
// Step 10: a tiny language model. Chances of the next word, given all words so far.
const LM = { '': { the: 0.6, a: 0.4 }, the: { cat: 0.55, dog: 0.45 }, a: { cat: 0.1, dog: 0.9 }, 'the cat': { sleeps: 0.6, barks: 0.4 }, 'the dog': { sleeps: 0.5, barks: 0.5 }, 'a cat': { sleeps: 0.7, barks: 0.3 }, 'a dog': { sleeps: 0.2, barks: 0.8 } }, WORDS = [['the', 'a'], ['cat', 'dog'], ['sleeps', 'barks']];
const chain = w => w.map((x, i) => LM[w.slice(0, i).join(' ')][x]), said = s => [s.w1, s.w2, s.w3], ALL = WORDS[0].flatMap(a => WORDS[1].flatMap(b => WORDS[2].map(c => [a, b, c]))), odds = w => chain(w).reduce((a, b) => a * b, 1), TOP = Math.max(...ALL.map(odds));
// Step 11: two students. Their scores depend on the exam, not on each other.
const EXAMS = (() => { const r = Stat.rng(17); return Array.from({ length: 160 }, (_, i) => { const hard = i % 2 === 1, m = hard ? 45 : 75; return { hard, a: m + 7 * Stat.gauss(r), b: m + 7 * Stat.gauss(r) }; }); })(), seen = s => EXAMS.filter(e => s.exam === 'all' || e.hard === (s.exam === 'hard'));

Kit.add({
  id: 'probability-concepts', tab: 'Rules', title: 'Probability concepts',
  intro: 'A probability is a number from 0 to 1. See where it comes from, and how new information should change it.',
  state: { ev: PAIRS.map(([a, b]) => +(a + b === 7)), fl: 40, seed: 1, toss: 3, A: 'red', B: 'king', pb: 0.4, a1: 0.7, a0: 0.3, prev: 1, sens: 95, spec: 90, pos: 1, neg: 0, late1: 10, late2: 30, late3: 40, w1: 'the', w2: 'dog', w3: 'sleeps', exam: 'all', bay: [0.01, 0.95, 0.1] },
  steps: [
    { name: 'Events', title: 'Count the good ones, divide by all', mode: 'grid', hint: 'Click cells to build your own event.',
      text: 'Roll two dice. All 36 results together are the <b>sample space</b>. An <b>event</b> is any part of it, here the coloured cells. If all results are equally likely, the probability is a simple share: <b>P = cells in the event ÷ all cells</b>.',
      table: s => ({ w: 7.1, h: 7.1, items: [...Array.from({ length: 6 }, (_, i) => [note('r' + i, 0, 1.1 + i, String(i + 1), { w: 1, tone: 'q' }), note('c' + i, 1.1 + i, 0, String(i + 1), { w: 1, tone: 'k' })]).flat(), ...PAIRS.map(([a, b], i) => ({ id: 'p' + i, i, x: b + 0.1, y: a + 0.1, text: String(a + b), tone: s.ev[i] > 0 ? 'v' : '', tap: true, say: `first die ${a}, second die ${b}, total ${a + b}${s.ev[i] > 0 ? ', in the event' : ''}` }))] }),
      tap: (s, c) => ({ ev: s.ev.map((x, i) => (i === c.i ? +!(x > 0) : x)) }), rows: s => [['In the event', `${size(s)} of 36`], ['Probability', size(s) / 36, { max: 1, col: 'v' }]], worked: 'Each cell shows the total of the two dice. 0 means impossible and 1 means certain.',
      controls: [{ type: 'button', label: 'Total is 7', run: () => event(([a, b]) => a + b === 7) }, { type: 'button', label: 'Doubles', run: () => event(([a, b]) => a === b) }, { type: 'button', label: 'At least one six', run: () => event(([a, b]) => a === 6 || b === 6) }, { type: 'button', label: 'Clear', run: () => event(() => false) }],
      try: { say: 'build an event with a probability of exactly 1/4. Any cells will do.', show: event(([a, b]) => a % 2 === 0 && b % 2 === 0), ok: s => size(s) === 9, won: '9 of 36 cells. One example is “both dice are even”.' } },
    { name: 'Two views', title: 'What does “50%” mean?', ...CHART,
      text: 'Flip a fair coin again and again and plot the share of heads so far. At first it jumps about, then it settles near one half. The <b>frequentist</b> view says that this long-run share <b>is</b> the probability.',
      draw: s => { const f = flips(s.seed), X = n => Math.log10(n) / Math.log10(2000) * 6.2 - 3, Y = p => p * 4.4, at = [...new Set(span(0, Math.log10(s.fl), 160).map(e => Math.round(10 ** e)))]; return [path('h', [[-3, Y(0.5)], [3.2, Y(0.5)]], 'k', { w: 2.5, dash: [7, 6] }), ...[0, 0.5, 1].map(p => tag('y' + p, -3.08, Y(p), pct(p), { align: 'right', size: 12 })), path('f' + at.length, at.map(n => [X(n), Y(f[n - 1])]), 'q', { w: 3.5 }), dots('e', [[X(s.fl), Y(f[s.fl - 1])]], 'q', { size: 7 }), ...ruler('x', X, [1, 10, 100, 1000], { name: 'flips', from: -3 })]; },
      rows: s => [['Heads', `${Math.round(flips(s.seed)[s.fl - 1] * s.fl)} of ${s.fl}`], ['Share', flips(s.seed)[s.fl - 1], { max: 1, col: 'q' }]], worked: 'The scale is stretched on the left, so you can see the first flips too.',
      more: 'And “70% chance of rain tomorrow”? Tomorrow happens only once, so there is no long run. The <b>Bayesian</b> view reads a probability as a <b>degree of belief</b> that you update when you learn more. Both views use the same rules of calculation.',
      controls: [{ key: 'fl', label: 'Flips', min: 1, max: 2000, step: 1 }, { type: 'button', label: 'Flip a new series', run: s => ({ seed: s.seed % 900 + 1 }) }], sweep: { key: 'fl', path: [1, 1000], ms: 7000, whole: true },
      try: { say: 'flip more than 1500 times. Does the share stay within 5 points of one half?', show: { fl: 2000 }, ok: s => s.fl > 1500, won: 'It nearly always does. A run of heads is not paid back by tails later. It just gets drowned in the many flips after it.' } },
    { name: 'Complement', title: 'Count what you do not want', ...CHART,
      text: 'What is the chance of <b>at least one head</b>? You could count one head, two heads and so on. It is much easier to look at the opposite, the <b>complement</b>: no head at all. That is a single result out of all of them, the pink dot. So <b>P(A) = 1 − P(not A)</b>.',
      draw: s => { const N = 2 ** s.toss, cols = 2 ** Math.ceil(s.toss / 2), rows = N / cols, g = Math.min(6.2 / cols, 4.6 / rows, 1.1), at = i => [(i % cols - (cols - 1) / 2) * g, 1.95 + ((rows - 1) / 2 - Math.floor(i / cols)) * g], r = [0, 26, 26, 20, 17, 14, 10, 8, 6][s.toss]; return [dots('y' + N, Array.from({ length: N - 1 }, (_, i) => at(i)), 'q', { size: r }), dots('n', [at(N - 1)], 'v', { size: r }), ...(s.toss < 5 ? Array.from({ length: N }, (_, i) => tag(`t${N}.${i}`, ...at(i), i.toString(2).padStart(s.toss, '0').replace(/0/g, 'H').replace(/1/g, 'T'), { col: 'card', size: s.toss < 4 ? 14 : 11 })) : [])]; },
      rows: s => [['No head', `(1/2)${up(s.toss)} = 1/${2 ** s.toss}`], ['At least one head', 1 - 0.5 ** s.toss, { max: 1, col: 'q' }]], worked: s => `1 − 1/${2 ** s.toss} = ${pct(1 - 0.5 ** s.toss, 2)}`,
      controls: [{ key: 'toss', label: 'Flips', min: 1, max: 8, step: 1 }], sweep: { key: 'toss', path: [1, 6], ms: 6000, whole: true },
      try: { say: 'what is the smallest number of flips that gives you at least one head in more than 99% of all cases?', show: { toss: 7 }, ok: s => s.toss === 7, won: '1 − 1/128 = 99.2%. For 5 flips it is 96.9%.' } },
    { name: 'A or B', title: 'Add, but not twice', mode: 'grid',
      text: 'Draw one card. How likely is it that A happens <b>or</b> B? The rule from counting returns: <b>P(A or B) = P(A) + P(B) − P(both)</b>. Cards that belong to both are pink. If there are none, A and B are <b>mutually exclusive</b> and you just add.',
      table: s => cards(c => { const a = IS[s.A][1](c), b = IS[s.B][1](c); return { tone: a && b ? 'v' : a ? 'q' : b ? 'k' : '', dim: !a && !b }; }),
      hint: 'Blue: only A. Orange: only B. Pink: both.', rows: s => [['Card is ' + IS[s.A][0], frac(has(s.A), 52)], ['Card is ' + IS[s.B][0], frac(has(s.B), 52)], ['Both', frac(has(s.A, s.B), 52)], ['A or B', count(c => IS[s.A][1](c) || IS[s.B][1](c)) / 52, { max: 1, col: 'ink' }]],
      worked: s => (s.A === s.B ? 'A and B are the same here, so everything is counted twice and taken away once.' : `${has(s.A)} + ${has(s.B)} − ${has(s.A, s.B)} = ${has(s.A) + has(s.B) - has(s.A, s.B)} cards of 52.`),
      more: 'P(both) is called the <b>joint probability</b>, and P(A) on its own is the <b>marginal probability</b>. In a table of joint probabilities you get the marginal by adding up a whole row or column. The ace counts as 1 here.',
      controls: [{ type: 'choice', key: 'A', label: 'A', options: ['red', 'heart', 'king', 'face'].map(k => [k, IS[k][0]]) }, { type: 'choice', key: 'B', label: 'B', options: ['king', 'face', 'spade', 'low'].map(k => [k, IS[k][0]]) }],
      try: { say: 'find two events that can never happen together.', show: { A: 'heart', B: 'spade' }, ok: s => has(s.A, s.B) === 0, won: 'Mutually exclusive: the probabilities simply add up.' } },
    { name: 'Given that', title: 'New information shrinks the world', mode: 'grid',
      text: 'Someone looks at your card and tells you: “B is true.” Now all cards outside B are out of the game. Among those that remain, what share also belongs to A? This is the <b>conditional probability</b>, written <b>P(A | B)</b> and read “A given B”.',
      table: s => cards(c => { const a = IS[s.A][1](c), b = IS[s.B][1](c); return { tone: b ? (a ? 'v' : 'k') : '', dim: !b }; }),
      hint: 'Faded cards are ruled out. Pink: A and B.', rows: s => [['Before: P(A)', has(s.A) / 52, { max: 1, col: 'q' }], ['Now: P(A | B)', has(s.A, s.B) / has(s.B), { max: 1, col: 'v' }]], worked: s => `B is “${IS[s.B][0]}”, which leaves ${has(s.B)} cards. ${has(s.A, s.B)} of them ${has(s.A, s.B) === 1 ? 'is' : 'are'} also ${IS[s.A][0]}: ${has(s.A, s.B)} ÷ ${has(s.B)}.`,
      more: 'As a formula: P(A | B) = P(A and B) ÷ P(B). Turned round, it gives the <b>multiplication rule</b>: P(A and B) = P(A | B) × P(B). Take care with the order. P(red | heart) is 1, but P(heart | red) is only one half.',
      controls: [{ type: 'choice', key: 'A', label: 'How likely is it that the card is', options: ['red', 'heart', 'king', 'face'].map(k => [k, IS[k][0]]) }, { type: 'choice', key: 'B', label: 'if you know it is', options: ['king', 'face', 'spade', 'heart', 'red'].map(k => [k, IS[k][0]]) }],
      try: { say: 'find something you can know that makes A certain. A and B must differ.', show: { A: 'red', B: 'heart' }, ok: s => s.A !== s.B && has(s.A, s.B) === has(s.B), won: 'All of B lies inside A, so P(A | B) = 1.' } },
    { name: 'Independence', title: 'When knowing B tells you nothing', ...CHART,
      text: 'The square is everything that can happen, with area 1. The left part, as wide as P(B), is where B is true. The coloured part is A. Compare the two heights. If they are equal, B tells you nothing about A: the two are <b>independent</b>. Then <b>P(A and B) = P(A) × P(B)</b>.',
      draw: s => { const L = -2.2, W = 4.4, H = 4.4, x = L + s.pb * W, part = (id, a, b, h, col, al) => area(id, [[a, 0], [b, 0], [b, h * H], [a, h * H]], col, { alpha: al }), pa = s.pb * s.a1 + (1 - s.pb) * s.a0; return [area('sq', [[L, 0], [L + W, 0], [L + W, H], [L, H]], 'soft', { alpha: 0.4 }), part('ab', L, x, s.a1, 'v', 2.6), part('a', x, L + W, s.a0, 'q', 1.8), path('m', [[L - 0.25, pa * H], [L + W + 0.25, pa * H]], 'ink', { w: 2, dash: [6, 6] }), tag('mt', L + W + 0.32, pa * H, 'P(A)', { align: 'left', col: 'ink', size: 14 }), path('c', [[x, 0], [x, H]], 'ink', { w: 2.5 }), dots('g', [[x, H]], 'ink', { size: 6, grab: 'pb' }), tag('b', (L + x) / 2, -0.3, s.pb > 0.12 ? 'B' : '', { col: 'k', size: 17 }), tag('nb', (x + L + W) / 2, -0.3, s.pb < 0.8 ? 'not B' : '', { col: 'k', size: 17 })]; },
      hint: 'Drag the circled point.', rows: s => { const pa = s.pb * s.a1 + (1 - s.pb) * s.a0; return [['P(A and B)', s.pb * s.a1, { max: 1, col: 'v' }], ['P(A) × P(B)', pa * s.pb, { max: 1, col: 'ink' }]]; }, worked: s => (Math.abs(s.a1 - s.a0) < 1e-9 ? 'Equal heights: independent.' : `If B is true, A is ${s.a1 > s.a0 ? 'more' : 'less'} likely. The two are dependent.`),
      more: 'Two separate coins are independent. Two cards drawn one after the other are not, because the first one is missing from the deck. Independence makes calculations much easier, and many simple AI models assume it even where it is not quite true. The spam filter in the lesson on Bayesian methods is one.',
      controls: [{ key: 'pb', label: 'P(B)', min: 0.05, max: 0.95, step: 0.05, drag: p => (p[0] + 2.2) / 4.4 }, { key: 'a1', label: 'P(A | B)', min: 0, max: 1, step: 0.05 }, { key: 'a0', label: 'P(A | not B)', min: 0, max: 1, step: 0.05 }], sweep: { key: 'pb', path: [0.05, 0.95, 0.4], ms: 5000 },
      try: { say: 'make A and B independent, with P(A) at one half or more.', show: { a1: 0.6, a0: 0.6 }, ok: s => Math.abs(s.a1 - s.a0) < 1e-9 && s.a1 > 0.499, won: 'Now you can slide P(B) as you like and P(A) does not move.' } },
    { name: 'A positive test', title: 'How bad is a positive result?', ...CHART,
      text: 'A disease affects 1% of people. The test finds 95% of the sick and clears 90% of the healthy. You test positive. How likely is it that you are ill? Count among 1000 people: orange are sick and positive, pink are healthy but positive <b>by mistake</b>.',
      draw: s => { const { sick, hit, wrong } = test(s), some = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => chair(a + i)); return [dots('h', some(sick + wrong, 1000), 'soft', { size: 2.6, alpha: 0.45 }), dots('w', some(sick, sick + wrong), 'v', { size: 4 }), dots('m', some(hit, sick), 'ink', { size: 4 }), dots('t', some(0, hit), 'k', { size: 5 }), tag('l1', -3.2, -0.25, 'sick, test positive', { col: 'k', align: 'left', size: 15 }), tag('l2', -3.2, -0.6, 'healthy, test positive', { col: 'v', align: 'left', size: 15 }), tag('l3', -3.2, -0.95, 'sick, but missed', { col: 'ink', align: 'left', size: 15 })]; },
      rows: s => { const t = test(s); return [['Positive tests', `${t.hit} + ${t.wrong} = ${t.hit + t.wrong}`], ['Really sick', post(s.prev / 100, s.sens / 100, 1 - s.spec / 100), { max: 1, col: 'k' }]]; }, worked: s => `Exactly: ${n2(s.prev / 100, 3)} × ${n2(s.sens / 100)} ÷ (${n2(s.prev / 100, 3)} × ${n2(s.sens / 100)} + ${n2(1 - s.prev / 100, 3)} × ${n2(1 - s.spec / 100)}) = <b>${pct(post(s.prev / 100, s.sens / 100, 1 - s.spec / 100))}</b>`,
      more: 'This is <b>Bayes’ theorem</b> at work. Healthy people are so many that even a small rate of mistakes gives more false alarms than there are sick people. The same trap waits in machine learning when one class is rare: a detector can look accurate and still be wrong with most of its alarms. The numbers are a textbook example, not those of a real test.',
      controls: [{ key: 'prev', label: 'Sick people', min: 0.5, max: 40, step: 0.5, show: x => n2(x) + '%' }, { key: 'sens', label: 'Finds the sick (sensitivity)', min: 50, max: 100, step: 1, show: x => x + '%' }, { key: 'spec', label: 'Clears the healthy (specificity)', min: 50, max: 99, step: 1, show: x => x + '%' }], sweep: { key: 'prev', path: [1, 40, 1], ms: 7000 },
      try: { say: 'keep the test as it is (95% and 90%). How common must the disease be before a positive result means “more likely sick than not”?', show: { prev: 10, sens: 95, spec: 90 }, ok: s => s.sens === 95 && s.spec === 90 && s.prev > 9.4 && s.prev <= 12, won: 'About 1 in 10. The same test means different things in different groups.' } },
    { name: 'Bayes, again', title: 'Every result moves your belief', ...CHART,
      text: 'The belief you start with is the <b>prior</b>. How well each case explains the result is the <b>likelihood</b>. The updated belief is the <b>posterior</b>. After another test, the posterior becomes the new prior, and you go on. Watch a doubt turn into near certainty.',
      draw: s => { const n = s.pos + s.neg, X = i => -2.9 + i * Math.min(1.1, 5.8 / Math.max(1, n)), P = Array.from({ length: n + 1 }, (_, i) => belief(Math.min(i, s.pos), Math.max(0, i - s.pos))), w = Math.min(0.34, 2.4 / Math.max(1, n)); return [...[0.5, 1].map(p => path('line' + p, [[-3.3, p * 4.2], [3.3, p * 4.2]], 'soft', { w: 1, dash: [4, 5], alpha: 0.7 })), tag('g5', 3.25, 2.27, '50%', { align: 'right' }), tag('g1', 3.25, 4.37, '100%', { align: 'right' }), ...P.flatMap((p, i) => [area('b' + i, [[X(i) - w, 0], [X(i) + w, 0], [X(i) + w, p * 4.2], [X(i) - w, p * 4.2]], i ? (i <= s.pos ? 'k' : 'q') : 'ink', { alpha: 2.4 }), tag('v' + i, X(i), p * 4.2 + 0.2, pct(p, p < 0.0995 || p > 0.99 ? 1 : 0), { col: 'ink', size: n > 5 ? 11 : 14 }), tag('n' + i, X(i), -0.3, i ? (i <= s.pos ? '+' : '−') : 'prior', { size: i ? 20 : 14, col: i ? (i <= s.pos ? 'k' : 'q') : 'ink' })]), path('f', [[-3.3, 0], [3.3, 0]], 'soft', { w: 1.6 })]; },
      rows: s => [['Prior', '1%'], ['Posterior', belief(s.pos, s.neg), { max: 1, col: 'k' }]], worked: 'A positive result multiplies the odds by 0.95 ÷ 0.10 = 9.5. A negative one multiplies them by 0.05 ÷ 0.90, about 1/18.',
      more: 'In full: <b>P(A | B) = P(B | A) × P(A) ÷ P(B)</b>. P(B) is called the <b>evidence</b>. The odds are the chance for, divided by the chance against. We assume that each test makes its mistakes independently. If the same person always gets the same wrong result, a second test teaches you nothing.',
      controls: [{ key: 'pos', label: 'Positive results', min: 0, max: 5, step: 1 }, { key: 'neg', label: 'Then negative results', min: 0, max: 4, step: 1 }], sweep: { key: 'pos', path: [0, 3], ms: 5000, whole: true },
      try: { say: 'how many positive results in a row do you need to be more than 95% sure?', show: { pos: 4, neg: 0 }, ok: s => s.neg === 0 && s.pos === 4, won: 'Four. The first takes you from 1% to 8.8%, and the fourth to 98.8%.' } },
    { name: 'Total chance', title: 'Add up all the cases', ...CHART,
      text: 'You walk to work half of the time, take the bus on 30% of days and the car on 20%. Each has its own chance to be late. What is the overall chance? Width times height is the area of one case. <b>Add the areas</b>. This is the <b>law of total probability</b>.',
      draw: s => { let x = -3; const COL = ['q', 'k', 'v'], t = late(s) * 6; return [...WAY.flatMap(([name, p, k], i) => { const a = x, b = x += p * 6, h = s[k] / 100 * 6; return [area('b' + i, [[a, 0], [b, 0], [b, h], [a, h]], COL[i], { alpha: 2.2 }), tag('n' + i, (a + b) / 2, -0.3, name, { col: COL[i], size: 16 }), tag('w' + i, (a + b) / 2, -0.68, pct(p, 0), {}), tag('h' + i, (a + b) / 2, h + 0.2, pct(s[k] / 100, 0), { col: COL[i], size: 15 })]; }), path('f', [[-3.2, 0], [3.2, 0]], 'soft', { w: 1.6 }), path('t', [[-3.2, t], [3.2, t]], 'ink', { w: 2.5, dash: [7, 6] }), tag('tt', 0, 4.9, `dashed: overall ${pct(late(s))}`, { col: 'ink', size: 15 })]; },
      rows: s => [['Late overall', late(s), { max: 1, col: 'ink' }]], worked: s => `${WAY.map(([, p, k]) => `${n2(p)} × ${n2(s[k] / 100)}`).join(' + ')} = ${n2(late(s), 3)}`,
      more: 'The cases must cover everything and must not overlap. In the example with the test, the cases were “sick” and “healthy”, and the sum was the chance of a positive result.',
      controls: WAY.map(([name, , key]) => ({ key, label: `Late if you ${name === 'walk' ? 'walk' : 'take the ' + name}`, min: 0, max: 70, step: 5, show: x => x + '%' })), sweep: { key: 'late1', path: [10, 70, 10], ms: 5000, whole: 5 },
      try: { say: 'you can only improve one thing. Bring the overall chance down from 22% to 13% by changing the bus alone.', show: { late1: 10, late2: 0, late3: 40 }, ok: s => s.late1 === 10 && s.late3 === 40 && s.late2 === 0, won: 'The bus was behind 9 of the 22 points, the largest share of all. The wide or tall areas are where work pays off.' } },
    { name: 'Chain rule', title: 'How a language model scores a sentence', ...CHART,
      text: 'How likely is a whole sentence? Take the chance of the first word, times the chance of the second <b>given the first</b>, times the third <b>given the first two</b>. This is the <b>chain rule of probability</b>. Language models work this way, with many more words to choose from.',
      draw: s => { const w = said(s), X = [-3.1, -1.7, 0.4, 2.65], y = i => [[0], [1.35, -1.35], [2, 0.7, -0.7, -2], [2.35, 1.65, 1.05, 0.35, -0.35, -1.05, -1.65, -2.35]][i], out = []; let k = 0; const go = (at, from, idx) => { if (at.length === 3) return; WORDS[at.length].forEach((t, i) => { const now = [...at, t], j = idx * 2 + i, to = [X[now.length], 1.95 + y(now.length)[j]], on = now.every((x, m) => x === w[m]), p = LM[at.join(' ')][t]; out.push(path('l' + k, [from, [to[0] - (now.length === 3 ? 0.62 : 0.42), to[1]]], on ? 'k' : 'soft', { w: on ? 1.5 + p * 7 : 0.8 + p * 3, alpha: on ? 1 : 0.5 }), tag('t' + k, ...to, t, { col: on ? 'ink' : 'soft', size: on ? 18 : 14 })); if (on || now.length < 3) out.push(tag('p' + k, from[0] + (to[0] - (now.length === 3 ? 0.62 : 0.42) - from[0]) * 0.55, from[1] + (to[1] - from[1]) * 0.55 + Math.sign(to[1] - from[1]) * (0.14 + 0.2 * Math.abs((to[1] - from[1]) / (to[0] - (now.length === 3 ? 0.62 : 0.42) - from[0]))), n2(p), { col: on ? 'k' : 'soft', size: 13 })); k++; go(now, [to[0] + 0.42, to[1]], j); }); }; go([], [X[0], 1.95], 0); return [dots('r', [[X[0], 1.95]], 'ink', { size: 6 }), ...out]; },
      rows: s => [['Sentence', said(s).join(' ')], ['Chance', odds(said(s)), { max: 0.4, col: 'k' }]], worked: s => `${chain(said(s)).map(x => n2(x)).join(' × ')} = ${n2(odds(said(s)), 3)}`,
      more: 'Picking the likeliest word at each step is called <b>greedy</b> decoding. As you will see here, it can miss the likeliest sentence. <b>Beam search</b> keeps several beginnings alive at once. The chances in this tree are made up.',
      controls: WORDS.map((o, i) => ({ type: 'choice', key: 'w' + (i + 1), label: `Word ${i + 1}`, options: o.map(t => [t, t]) })),
      try: { say: 'find the most likely sentence of all eight.', show: { w1: 'a', w2: 'dog', w3: 'barks' }, ok: s => odds(said(s)) > TOP - 1e-9, won: 'It begins with “a”, although “the” is the likelier first word.' } },
    { name: 'Hidden cause', extra: true, title: 'Linked, until you know the reason', ...CHART,
      text: 'Each dot is an exam taken by two students who have never met. Their scores go up and down together! The reason is the <b>exam</b>: some are easy, some are hard. Look at the hard exams only, and the link is gone. The scores are <b>conditionally independent</b> given the difficulty.',
      draw: s => { const X = v => (v - 60) * 0.066, Y = v => (v - 25) * 0.066, on = seen(s), off = EXAMS.filter(e => !on.includes(e)), at = l => l.map(e => [X(e.a), Y(e.b)]); return [dots('o', at(off), 'soft', { size: 3, alpha: 0.35 }), dots('h', at(on.filter(e => e.hard)), 'v', { size: 5 }), dots('e', at(on.filter(e => !e.hard)), 'q', { size: 5 }), path('ay', [[-3.3, 0], [-3.3, 4.9]], 'soft', { w: 1.6 }), tag('yn', -3.15, 4.85, 'Ben’s score', { align: 'left' }), tag('l1', 3.2, 0.75, 'easy exams', { col: 'q', align: 'right', size: 15 }), tag('l2', 3.2, 0.4, 'hard exams', { col: 'v', align: 'right', size: 15 }), ...ruler('x', X, [20, 40, 60, 80, 100], { name: 'Ann’s score' })]; },
      rows: s => { const r = Stat.pearson(seen(s).map(e => e.a), seen(s).map(e => e.b)); return [['Exams shown', String(seen(s).length)], ['Correlation', r, { max: 1, both: true, col: 'k' }]]; }, worked: s => (s.exam === 'all' ? 'If Ann did badly, the exam was probably hard, so Ben probably did badly too.' : 'Once you know the exam, Ann’s score tells you nothing new about Ben’s.'),
      more: 'As a formula: P(A and B | C) = P(A | C) × P(B | C). <b>Bayesian networks</b> are built on this idea. They split a large table of chances into small ones that a computer can handle. The scores are made up.',
      controls: [{ type: 'choice', key: 'exam', label: 'Show', options: [['all', 'All exams'], ['easy', 'Easy ones'], ['hard', 'Hard ones']] }],
      try: { say: 'choose what you have to know so that the link between the two goes away.', show: { exam: 'hard' }, ok: s => s.exam !== 'all', won: 'What is left is close to 0. A small rest is just luck.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Three doors, one prize</h2><p>Pick a door. The host knows where the prize is and opens every other door but one, always without a prize. Now you may stay or switch. Does it matter? Play a few rounds, then let the computer play a thousand.</p>
      <label>Number of doors: <output id="doorso"></output><input id="doors" type="range" min="3" max="10" step="1" value="3"></label>
      <div class="pick"><div id="host"><button data-n="1000">Play 1000 rounds each way</button><button data-n="0">Clear</button></div></div><p id="told" aria-live="polite"></p></div>
      <div><div id="row" class="doors" role="group" aria-label="Doors"></div><canvas id="score" style="aspect-ratio:2.6;margin-top:16px;touch-action:auto" role="img" aria-label="How often staying and switching have won"></canvas></div></div>`,
    mount() {
      const A = easel($('score')); let n = 3, prize = 0, mine = -1, other = -1, final = -1, wins = { stay: [0, 0], swap: [0, 0] };
      const any = k => Math.floor(Math.random() * k), deal = () => { prize = any(n); mine = other = final = -1; }, zero = () => { wins = { stay: [0, 0], swap: [0, 0] }; };
      // The door that stays shut besides yours: the prize, or any wrong one if you already have the prize.
      const leave = (mine, prize) => { if (mine !== prize) return prize; const d = any(n - 1); return d >= mine ? d + 1 : d; };
      function draw() {
        const over = final >= 0, had = document.activeElement?.dataset?.d; $('doorso').textContent = n; $('row').style.gridTemplateColumns = `repeat(${n > 5 ? 5 : n},1fr)`;
        $('row').innerHTML = Array.from({ length: n }, (_, i) => { const shut = mine < 0 || i === mine || i === other, open = !shut || over; return `<button data-d="${i}" class="${open ? 'open' : ''} ${i === (over ? final : mine) ? 'mine' : ''} ${open && i === prize ? 'won' : ''}" ${open && !over ? 'disabled' : ''} aria-label="Door ${i + 1}${open ? (i === prize ? ', the prize' : ', empty') : ''}${i === mine ? ', your first pick' : ''}">${open ? (i === prize ? '★' : '·') : i + 1}</button>`; }).join(''); if (had) $('row').querySelector(`[data-d="${had}"]:not(:disabled)`)?.focus();
        $('told').innerHTML = over ? `${final === prize ? '<b>You won.</b>' : 'No prize this time.'} You ${final === mine ? 'stayed' : 'switched'}. Click any door for a new round.` : mine < 0 ? 'Pick a door.' : `You picked door ${mine + 1}. Click it again to <b>stay</b>, or click door ${other + 1} to <b>switch</b>.`;
        const [w, h] = A.begin(); if (!w) return; const soft = A.hue('soft'), left = 74, right = w - 74, bar = (k, name, y, col, truth) => { const [a, b] = wins[k], s = b ? a / b : 0; A.text(name, 0, y, A.hue('ink')); A.c.fillStyle = A.hue('line'); A.c.fillRect(left, y - 13, right - left, 26); A.c.fillStyle = col; A.c.fillRect(left, y - 13, (right - left) * s, 26); const t = left + (right - left) * truth; A.line([[t, y - 19], [t, y + 19]], A.hue('ink'), 2.5); A.text(b ? pct(s) : 'no games', right + 8, y, A.hue('ink')); A.text(b ? `${a} of ${b}` : '', left, y + 25, soft); };
        bar('stay', 'Stay', h * 0.2, A.hue('q'), 1 / n); bar('swap', 'Switch', h * 0.62, A.hue('k'), 1 - 1 / n); A.text('Black lines: what the rules of probability predict', left, h - 8, soft);
      }
      $('row').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d; if (final >= 0) deal(); else if (mine < 0) { mine = d; other = leave(mine, prize); } else if (d === mine || d === other) { final = d; const k = wins[d === mine ? 'stay' : 'swap']; k[1]++; k[0] += d === prize; } draw(); };
      $('doors').oninput = () => { n = +$('doors').value; zero(); deal(); draw(); };
      $('host').onclick = e => { const k = e.target.closest('button')?.dataset.n; if (k === undefined) return; if (!+k) { zero(); deal(); } else for (let i = 0; i < +k; i++) { for (const way of ['stay', 'swap']) { const p = any(n), m = any(n), o = leave(m, p); wins[way][1]++; wins[way][0] += (way === 'stay' ? m : o) === p; } } draw(); };
      deal(); draw(); return draw;
    } },
  builder: {
    inputs: { p: { name: 'P(sick)', cls: 'q', about: 'The prior: 1% of people are sick.', get: s => s.bay[0] }, h: { name: 'P(+ | sick)', cls: 'k', about: 'The test finds 95% of the sick.', get: s => s.bay[1] }, f: { name: 'P(+ | healthy)', cls: 'v', about: 'It is wrong for 10% of the healthy.', get: s => s.bay[2] }, g: { name: 'P(healthy)', about: 'The rest, 99%.', get: s => 1 - s.bay[0] },
      w: { name: 'Shares', cls: 'q', about: 'How often you walk, take the bus and take the car.', get: () => WAY.map(w => w[1]) }, l: { name: 'Late', cls: 'k', about: 'The chance to be late with each, from step 9.', get: s => [s.late1, s.late2, s.late3].map(x => x / 100) } },
    vary: ['bay', 'late1', 'late2', 'late3'], blocks: ['times', 'add', 'divide', 'dot'],
    tasks: [
      { name: 'All cases', say: 'Compute the overall chance to be late: each share times its chance, all added up.', goal: s => V.dot(WAY.map(w => w[1]), [s.late1, s.late2, s.late3].map(x => x / 100)), recipe: { d: ['dot', 'w', 'l'], o: ['out', 'd'] }, remove: ['d'], done: 'The law of total probability is a dot product.' },
      { name: 'Positive tests', say: 'What share of all people tests positive? Add the sick who are found and the healthy who get a false alarm.', goal: s => s.bay[0] * s.bay[1] + (1 - s.bay[0]) * s.bay[2], recipe: { a: ['times', 'p', 'h'], b: ['times', 'g', 'f'], e: ['add', 'a', 'b'], o: ['out', 'e'] }, remove: ['b'], done: '0.0095 + 0.099 = 0.1085. This is the evidence in Bayes’ theorem.' },
      { name: 'Bayes’ theorem', say: 'You test positive. How likely are you sick? Divide the sick with a positive test by everyone with a positive test.', goal: s => s.bay[0] * s.bay[1] / (s.bay[0] * s.bay[1] + (1 - s.bay[0]) * s.bay[2]), recipe: { b: ['times', 'g', 'f'], a: ['times', 'p', 'h'], e: ['add', 'b', 'a'], d: ['divide', 'a', 'e'], o: ['out', 'd'] }, remove: ['d'], done: 'About 8.8%. Four blocks, and one of the most useful ideas in this chapter.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(0)

# two dice: every result, then the share that belongs to an event
a, b = np.meshgrid(np.arange(1, 7), np.arange(1, 7), indexing="ij")
print("P(total is 7)", np.mean(a + b == 7), " P(at least one six)", np.mean((a == 6) | (b == 6)))

# at least one head in ${s.toss} flips
flips = rng.random((100_000, ${s.toss})) < 0.5
print("at least one head", flips.any(axis=1).mean(), " exact", 1 - 0.5**${s.toss})

# the test: 200,000 people, ${n2(s.prev)}% sick
n = 200_000
sick = rng.random(n) < ${s.prev / 100}
positive = np.where(sick, rng.random(n) < ${s.sens / 100}, rng.random(n) < ${n2(1 - s.spec / 100)})
print("sick among the positive", sick[positive].mean())

prior = np.array([${s.prev / 100}, 1 - ${s.prev / 100}])
like = np.array([${s.sens / 100}, ${n2(1 - s.spec / 100)}])
print("Bayes' theorem         ", (prior * like / (prior @ like))[0])

# total probability
share, late = np.array([0.5, 0.3, 0.2]), np.array([${[s.late1, s.late2, s.late3].map(x => x / 100).join(', ')}])
print("late overall", share @ late)

# chain rule: "${said(s).join(' ')}"
print("sentence", np.prod([${chain(said(s)).join(', ')}]))

# three doors: switching wins if the first pick was wrong
prize, pick = rng.integers(0, 3, n), rng.integers(0, 3, n)
print("stay", np.mean(prize == pick), " switch", np.mean(prize != pick))`,
  about: '<p>The two views, sample space and events, complements, the addition rule, the cards, conditional probability, independence, the medical test, total probability, the chain rule and the two students follow the original. The pair of dice, the square with two heights, repeated tests, the way to work, the tiny language model, the three doors and the block builder are additions. The disease and the test are a textbook example. The text calls such a test “95% accurate”, but that is only its sensitivity, so this page names both numbers.</p>',
});
}
