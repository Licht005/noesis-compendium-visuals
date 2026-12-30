{
const SIX = ['house', 'boat', 'tree', 'fish', 'cup', 'key'];
// Step 1: how wide a mouth is open and how loud it is. Two questions about both.
const CLIPS1 = (() => { const r = Stat.rng(6); return Sig.make(70, () => { let x, y; do { x = r() * 3.6 - 1.8; y = r() * 3.6 - 1.8; } while (Math.abs(x) < 0.25 || Math.abs(y) < 0.25 || Math.abs(x + y) < 0.3); return [x, y]; }); })(), truth1 = (q, [x, y]) => +(q === 'any' ? x + y > 0 : x * y > 0), guess1 = s => ([x, y]) => (s.ask === 'any' ? Learn.sigmoid(4 * (x + y)) : s.fuse === 'late' ? 0.5 : Learn.sigmoid(5 * x * y)), right1 = s => { const f = guess1(s), v = CLIPS1.map(p => f(p)); return s.ask === 'pair' && s.fuse === 'late' ? 0.5 : Stat.mean(CLIPS1.map((p, i) => +((v[i] > 0.5) === !!truth1(s.ask, p)))); };
// Step 2: words as directions, and a photo that can be turned.
const WORDS2 = { house: 20, boat: 78, fish: 112, tree: 178, cup: 246, key: 304 }, sims2 = a => Object.entries(WORDS2).map(([k, d]) => [k, Math.cos((d - a) * Math.PI / 180)]).sort((p, q) => q[1] - p[1]), dir2 = (d, r = 1) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)];
// Step 3: two small encoders that learn from six pairs.
const LOG3 = (() => { let c = null; return () => (c ||= Multi.train(6)); })(), right3 = S => S.filter((q, i) => Learn.best(q) === i).length;
// Step 4: how alike one photo is to six captions, and the shares that come out.
const ALIKE4 = [0.31, 0.27, 0.23, 0.12, 0.06, 0.02], share4 = s => Learn.softmax(ALIKE4.map(v => v / 10 ** within(s.heat, -2, 0)));
// Step 5: one right caption against more and more wrong ones.
const pick5 = Stat.keep((lead, others) => Multi.pick(lead, others), 600);
// Step 6: a photo that shows two things, and four captions.
const PHOTO6 = Vision.sea(30, { boats: [{ x: 0.4, y: 0.76, s: 0.6 }] }).rgb, SAYS6 = [['a boat', 5], ['the sun', 4.7], ['a cat', -3.5], ['a house', -4]], says6 = s => (s.exam === 'one' ? Learn.softmax(SAYS6.map(q => q[1])) : SAYS6.map(q => Learn.sigmoid(q[1])));
// Step 7: a photo, its caption and a wrong caption.
const YES7 = [-1.6, 2.6], NO7 = [1.7, 1.7], sad7 = s => Math.max(0, V.len(V.sub(s.me, YES7)) ** 2 - V.len(V.sub(s.me, NO7)) ** 2 + within(s.gap, 0, 6));
// Step 8: photos of building cranes and trucks as angles, and where different wordings of a label land.
const SHOTS8 = (() => { const r = Stat.rng(12); return Sig.make(60, i => [i % 2 ? 62 + 9 * Stat.gauss(r) : 22 + 7 * Stat.gauss(r), i % 2]); })(), SAY8 = { bare: ['crane', 118], photo: ['a photo of a crane', 100], full: ['a photo of a crane, a machine', 66] }, ok8 = s => { const c = SAY8[s.label][1]; return Stat.mean(SHOTS8.map(([a, k]) => +((Math.abs(a - c) < Math.abs(a - 20)) === !!k))); };
// Step 9: three hundred searches. Each has one right photo among 200. How far down the list is it?
const ranks9 = Stat.keep(noise => { const r = Stat.rng(77); return Sig.make(300, () => { const me = 1 + noise * Stat.gauss(r); let n = 1; for (let i = 0; i < 199; i++) if (0.28 * Stat.gauss(r) > me) n++; return n; }); }), rank9 = s => ranks9(+within(s.blur, 0, 1).toFixed(2)), within9 = (s, k) => Stat.mean(rank9(s).map(v => +(v <= k)));
// Step 10: eight things on a circle. Words and sounds were both placed next to the photo, never next to each other.
const EIGHT10 = (() => { const r = Stat.rng(183); return Sig.make(8, i => [i * 45 + 12, Stat.gauss(r), Stat.gauss(r)]); })(), hits10 = (s, a, b) => { const g = within(s.sloppy, 0, 40), at = (q, k) => q[0] + (k ? g * q[k] : 0), off = (p, q) => Math.abs(((p - q) % 360 + 540) % 360 - 180); return EIGHT10.filter((q, i) => Learn.best(EIGHT10.map(z => -off(at(q, a), at(z, b)))) === i).length; };
// Step 11: two sentences as counts of words, or of pairs of neighbours.
const LINES11 = ['a fish in a cup', 'a cup in a fish'], count11 = (t, how) => { const w = t.split(' '), L = how === 'bag' ? w : w.slice(1).map((x, i) => w[i] + ' ' + x).concat(w[1] + ' … ' + w[4]), C = {}; L.forEach(x => { C[x] = (C[x] || 0) + 1; }); return C; }, alike11 = (a, b, how) => { const A = count11(a, how), B = count11(b, how), d = C => Math.sqrt(Object.values(C).reduce((s, v) => s + v * v, 0)); return Object.keys(A).reduce((s, k) => s + A[k] * (B[k] || 0), 0) / (d(A) * d(B)); };

Kit.add({
  id: 'match', tab: 'One map', title: 'One map for words and pictures',
  intro: 'You see a cup, you hear the word "cup", and you think of the same thing. How can a computer do that? It draws one big map and puts pictures and words that belong together at the same place. Then a word can find a photo, even one that nobody has ever labelled.',
  state: { ask: 'any', fuse: 'late', turn: 50, steps: 0, heat: 0, lead: 2, crowd: 1, exam: 'one', me: [0.5, 1], gap: 1, label: 'bare', blur: 0.8, top: 1, sloppy: 6, sees: 'bag', T: [[1, 0.5], [-0.5, 1], [0.2, -1]], i2: [1, 0.4], cold: 3, p2: [0.5, 1], n2: [1.5, -1], m: 1, l1: [1, 0.5], l2: [0.5, 1.5] },
  steps: [
    { name: 'Eyes and ears', title: 'When should they talk to each other?', mode: '2d', r: 2.3, c: [0, 0.1], bare: true,
      text: 'Each dot is a short film. To the right the <b>mouth</b> is open wide, at the top the <b>sound</b> is loud. "Is somebody talking?" is easy: eyes and ears can answer on their own, and you take the average at the end. Now ask: "Does this voice <b>belong</b> to these lips?" For that they must be compared <b>early</b>.',
      draw: s => { const f = guess1(s); return [field('f', p => f(p), { r: 2.3, c: [0, 0.1] }), ...['q', 'k'].map((c, k) => dots('d' + k, CLIPS1.filter(p => truth1(s.ask, p) === k), c, { size: 5 })), path('x', [[-2, 0], [2, 0]], 'soft', { w: 1.2 }), path('y', [[0, -2], [0, 2]], 'soft', { w: 1.2 }), tag('tx', 2.05, -0.2, 'mouth open', { size: 13, align: 'right' }), tag('ty', 0.1, 2.1, 'loud', { size: 13, align: 'left' })]; },
      rows: s => [['Films judged right', right1(s) * 100, { max: 100, col: 'k' }]], worked: s => (s.ask === 'any' ? 'Orange dots: somebody talks.' : 'Orange dots: voice and lips belong together.'),
      more: 'Joining the raw signals is called <b>early fusion</b>, joining the finished answers <b>late fusion</b>. Late fusion is cheap, and you can use two models that exist already. But an open mouth alone says nothing about whose voice it is, and neither does a loud sound. Most models today meet in the <b>middle</b>: each sense has its own network first, and then they look at each other through attention.',
      controls: [{ type: 'choice', key: 'ask', label: 'Question', options: [['any', 'Is somebody talking?'], ['pair', 'Is it this voice?']] }, { type: 'choice', key: 'fuse', label: 'Join them', options: [['late', 'At the end'], ['early', 'Early']] }],
      try: { say: 'answer the harder question, "Is it this voice?", for all films.', show: { ask: 'pair', fuse: 'early' }, ok: s => s.ask === 'pair' && right1(s) > 0.99, won: 'Joined at the end, you could only toss a coin.' } },
    { name: 'The same place', title: 'A photo looks for its word', mode: '2d', r: 1.75, bare: true,
      text: 'Every word is an <b>arrow</b> (orange). A second network turns a <b>photo</b> into an arrow as well (blue). If both networks did their job, the photo points where its word points. The smaller the angle, the more alike they are. Turn the photo and see which word it finds.',
      draw: s => { const L = sims2(s.turn), best = L[0][0]; return [path('o', span(0, TAU, 72).map(t => [Math.cos(t), Math.sin(t)]), 'soft', { w: 1.2 }), ...Object.entries(WORDS2).flatMap(([k, d]) => [arrow('a' + k, [0, 0], dir2(d), 'k', '', { alpha: k === best ? 1 : 0.35, w: k === best ? 5 : 3 }), tag('t' + k, ...dir2(d, 1.26), k, { size: 15, col: k === best ? 'k' : 'soft' })]), arrow('me', [0, 0], dir2(s.turn), 'q', '', { w: 5, grab: 'turn' })]; },
      drag: (s, k, p) => ({ turn: (Math.round(Math.atan2(p[1], p[0]) * 180 / Math.PI) + 360) % 360 }),
      rows: s => { const L = sims2(s.turn); return [['Nearest word', `<b>${L[0][0]}</b>`], ['How alike', L[0][1], { max: 1, col: 'q' }], ['Second: ' + L[1][0], Math.max(0, L[1][1]), { max: 1, col: 'k' }]]; },
      more: 'The measure is the <b>cosine</b> of the angle, from <a href="../chapter-01/">chapter 1</a>. In a real model the arrows have 512 or 768 numbers and not two. The two networks can be built quite differently, one for pixels and one for words. Only the last layer must have the same size.',
      controls: [{ key: 'turn', label: 'Turn the photo', min: 0, max: 360, step: 1, show: x => `${n2(x, 0)}°` }], sweep: { key: 'turn', path: [50, 200], ms: 4500 },
      try: { say: 'make the photo find "cup" with a likeness above 0.99.', show: { turn: 246 }, ok: s => { const L = sims2(s.turn); return L[0][0] === 'cup' && L[0][1] > 0.99; }, won: 'You just searched photos with a word.' } },
    { name: 'Find the pairs', title: 'Six photos, six captions', ...DESK,
      text: 'Nobody tells the networks where to put things. They get a pile of <b>pairs</b> and one game: which caption belongs to which photo? Every square compares one photo (row) with one word (column). The <b>diagonal</b> should become dark and the rest pale. Press Play to train.',
      draw: s => { const S = LOG3()[Math.round(within(s.steps, 0, 120))], B = [-1.5, 2.7, 0.2, 4.1]; return [heat('h', S.map(q => q.map(v => Math.max(0, v))), B, 'k'), rim('r', B), ...SIX.flatMap((k, i) => [icon('i' + k, -2, 3.75 - i * 0.65, 0.52, k), tag('t' + k, -1.15 + i * 0.7, 4.3 + 0.28 * (i % 2), k, { size: 13 })]), segs('n', S.flatMap((q, i) => { const j = Learn.best(q), x = -1.5 + j * 0.7, y = 4.1 - i * 0.65; return [[x + 0.04, y - 0.62], [x + 0.66, y - 0.62]]; }), 'q', { w: 4 })]; },
      rows: s => { const S = LOG3()[Math.round(within(s.steps, 0, 120))]; return [['Photos matched', `<b>${right3(S)}</b> of 6`], ['Mistake (loss)', Multi.pairLoss(S, 0.1), { max: 4, col: 'v' }]]; }, worked: 'Blue lines mark the word that each photo would choose.',
      more: 'This is <b>contrastive learning</b>. The most famous model of this kind, <b>CLIP</b>, saw 400 million pairs from the web. The loss is a softmax over each row and each column: the right caption should win, and so should the right photo. All other pairs in the pile serve as wrong answers, for free. Here two tiny networks learn from made-up features of six things.',
      controls: [{ key: 'steps', label: 'Training steps', min: 0, max: 120, step: 1 }], sweep: { key: 'steps', path: [0, 8], ms: 4000 },
      try: { say: 'train until all six match and the mistake is below 0.2.', show: { steps: 120 }, ok: s => { const S = LOG3()[Math.round(within(s.steps, 0, 120))]; return right3(S) === 6 && Multi.pairLoss(S, 0.1) < 0.2; }, won: 'Nobody ever explained what a fish is. The pairs were enough.' } },
    { name: 'Strict or relaxed', title: 'A small number with a big effect', ...DESK,
      text: 'The likeness of real pairs is often low: 0.31 for the right caption and 0.27 for a wrong one. That is a tiny lead. So divide by a <b>temperature</b> before the softmax. A <b>low</b> one makes small leads count, a <b>high</b> one treats all captions alike. Turn it down.',
      draw: s => { const P = [-3, 3, 0.9, 3.5], p = share4(s); return [zero('z', P), ...bars('b', p, P, 'q', { tone: i => (i ? 'q' : 'k') }), ...ALIKE4.flatMap((v, i) => [tag('l' + i, slot(P, i, 6)[0], 0.55, n2(v), { size: 13 }), tag('p' + i, slot(P, i, 6)[0], 0.9 + 3.5 * p[i] + 0.25, `${n2(p[i] * 100, 0)}%`, { size: 13, col: i ? 'soft' : 'k' })]), tag('t', 0, 0.1, 'likeness of six captions, the right one first', { size: 13 })]; },
      rows: s => [['Temperature', n2(10 ** within(s.heat, -2, 0), 3)], ['Share of the right one', share4(s)[0] * 100, { max: 100, col: 'k' }]],
      more: 'CLIP starts at 0.07 and <b>learns</b> the temperature together with everything else. It ends at 0.01, the lowest value allowed. If it is too low, the training only looks at the one hardest wrong caption, and a caption that is in truth fine gets pushed away too.',
      controls: [{ key: 'heat', label: 'Temperature', min: -2, max: 0, step: 0.05, show: x => n2(10 ** x, 3) }], sweep: { key: 'heat', path: [0, -1.5], ms: 4000 },
      try: { say: 'give the right caption more than 90%.', show: { heat: -2 }, ok: s => share4(s)[0] > 0.9, won: 'A lead of 0.04 has become near certainty.' } },
    { name: 'A bigger crowd', title: 'Why the pile should be large', ...DESK,
      text: 'With one wrong caption the game is easy. With <b>thousands</b>, one of them will look right by chance. So a larger pile is a harder exam, and only good arrows pass it. The curve shows how often the right caption wins. Drag the point, and then make the model better.',
      draw: s => { const P = [-3.2, 3.2, 0.8, 3.3], d = within(s.lead, 0, 6), x = within(s.crowd, 0, 4); return [zero('z', P), path('c', span(0, 4, 32).map(q => inPane(P, q / 4, pick5(+d.toFixed(1), Math.round(10 ** q)))), 'q', { w: 4 }), path('g', span(0, 4, 40).map(q => inPane(P, q / 4, 1 / (1 + 10 ** q))), 'soft', { w: 2, dash: [5, 5] }), dots('d', [inPane(P, x / 4, pick5(+d.toFixed(1), Math.round(10 ** x)))], 'k', { size: 9, grab: 'crowd' }), ...marks('m', P, 0.45, 0, 4, [0, 1, 2, 3, 4], v => ['1', '10', '100', '1000', '10,000'][v]), tag('t', 0, 0, 'wrong captions in the pile', { size: 13 }), tag('u', -3.2, 4.4, 'right caption wins', { size: 13, align: 'left' })]; },
      drag: (s, k, p) => ({ crowd: +within((p[0] + 3.2) / 6.4 * 4, 0, 4).toFixed(1) }),
      rows: s => { const n = Math.round(10 ** within(s.crowd, 0, 4)); return [['Wrong captions', String(n)], ['Wins', pick5(+within(s.lead, 0, 6).toFixed(1), n) * 100, { max: 100, col: 'k' }], ['By pure luck', pct(1 / (1 + n), 2)]]; }, worked: 'The dashed line is pure luck.',
      more: 'CLIP used piles of 32,768 pairs. There is also a reason in terms of information: with N pairs, this kind of loss can prove at most log N of shared information between picture and text (<a href="../chapter-05/">chapter 5</a>). But a large pile needs many graphics cards that constantly exchange their arrows.',
      controls: [{ key: 'crowd', label: 'Wrong captions', min: 0, max: 4, step: 0.1, show: x => String(Math.round(10 ** x)) }, { key: 'lead', label: 'How good the model is', min: 0, max: 6, step: 0.1 }], sweep: { key: 'crowd', path: [0, 4], ms: 4500 },
      try: { say: 'win more than 90% against at least 1000 wrong captions.', show: { crowd: 3, lead: 5.2 }, ok: s => s.crowd >= 3 && pick5(+within(s.lead, 0, 6).toFixed(1), Math.round(10 ** within(s.crowd, 0, 4))) > 0.9, won: 'Such a model has to know much finer differences.' } },
    { name: 'Two right answers', title: 'Choose one, or say yes twice', ...DESK,
      text: 'This photo shows a <b>boat</b> and the <b>sun</b>. If the captions must <b>share</b> 100%, two right ones get about half each, as if both were doubtful. Another exam asks <b>yes or no</b> for every caption alone. Then both can be right.',
      draw: s => { const p = says6(s); return [photo('p', -1.9, 2.4, 2.6, PHOTO6), ...SAYS6.flatMap(([t], i) => { const y = 3.9 - i * 0.95; return [tag('t' + i, -0.2, y + 0.3, t, { align: 'left', size: 15, col: 'ink' }), slab('b' + i, [-0.2, -0.2 + 2.6 * p[i], y - 0.2, y + 0.08], i < 2 ? 'k' : 'q', { alpha: 3 }), tag('v' + i, 3.3, y - 0.05, pct(p[i], 0), { size: 13, align: 'right' })]; })]; },
      rows: s => [['Shares add up to', pct(says6(s).reduce((a, b) => a + b, 0), 0)]],
      more: 'The first exam is the softmax of CLIP, the second a sigmoid, used by <b>SigLIP</b>. There is also a practical gain. A softmax needs the whole pile at once. With yes or no, every pair can be worked out alone, so the computers have to talk less, and smaller piles work well too.',
      controls: [{ type: 'choice', key: 'exam', label: 'Exam', options: [['one', 'Pick one'], ['each', 'Yes or no for each']] }],
      try: { say: 'give both right captions more than 90%.', show: { exam: 'each' }, ok: s => { const p = says6(s); return p[0] > 0.9 && p[1] > 0.9; }, won: 'On the web, captions are messy, and several often fit.' } },
    { name: 'Push and pull', title: 'Nearer to this one than to that one', ...DESK, hint: 'Drag the black point.',
      text: 'An older game uses only <b>three</b> things: a photo (black), its caption (blue) and a wrong one (orange). The photo should be nearer to the right caption, and not just a little: by a <b>margin</b>. The dashed line shows where that is reached. There the pull stops. Drag the photo across it.',
      draw: s => { const l = sad7(s), m = within(s.gap, 0, 6), d = V.sub(NO7, YES7), L = V.len(d), u = V.scale(1 / L, d), t = (V.dot(NO7, NO7) - V.dot(YES7, YES7) - m) / (2 * L), p = V.scale(t, u), w = [-u[1], u[0]], a = V.dot([0, 2.2], w), me = [within(s.me[0], -3.2, 3.2), within(s.me[1], 0.2, 4.4)], g = V.sub(V.scale(2, V.sub(me, YES7)), V.scale(2, V.sub(me, NO7))), stop = V.sub(me, V.scale(0.9 / Math.max(1e-9, V.len(g)), g)); return [path('e', [V.add(p, V.scale(a - 2.1, w)), V.add(p, V.scale(a + 2.1, w))], 'soft', { w: 2, dash: [6, 6] }), segs('y', [me, YES7], 'q', { w: 2 }), segs('n', [me, NO7], 'k', { w: 2 }), dots('dy', [YES7], 'q', { size: 11 }), dots('dn', [NO7], 'k', { size: 11 }), ...(l > 0 ? [arrow('g', me, stop, 'v', '', { w: 5 })] : []), dots('me', [me], 'ink', { size: 10, grab: 'me' }), tag('ty', YES7[0], YES7[1] + 0.4, '"a fish"', { size: 14, col: 'q' }), tag('tn', NO7[0], NO7[1] - 0.4, '"a cup"', { size: 14, col: 'k' })]; },
      rows: s => [['Mistake (loss)', sad7(s), { max: 14, col: 'v' }]], worked: 'loss = distance² to the right one − distance² to the wrong one + margin, but never below 0',
      more: 'This is the <b>triplet loss</b>. It needs well chosen wrong examples: if they are too easy, the loss is zero and nothing is learned. The big pile of the last steps finds the hard ones by itself. Triplets are still used to compare faces.',
      controls: [{ key: 'gap', label: 'Margin', min: 0, max: 6, step: 0.5 }],
      try: { say: 'bring the mistake to 0 with a margin of 3 or more.', show: { gap: 3, me: [-1.5, 2.5] }, ok: s => s.gap >= 3 && sad7(s) === 0, won: 'Satisfied. From here the photo is left in peace.' } },
    { name: 'Say it clearly', title: 'One word can mean two things', ...DESK,
      text: 'Now sort photos of <b>building cranes</b> (orange) and <b>trucks</b> (blue) without any training. You just write two labels, and each photo takes the nearer one. But a "crane" is also a <b>bird</b>, so this label lands far off to the left. Describe it better and watch the border (dashed) move.',
      draw: s => { const X = a => 3.2 - a / 140 * 6.4, c = SAY8[s.label][1], b = (c + 20) / 2; return [path('z', [[-3.2, 1.6], [3.2, 1.6]], 'soft', { w: 1.4 }), ...[0, 1].map(k => dots('d' + k, SHOTS8.filter(q => q[1] === k).map(([a], i) => [X(a), 1.85 + (i * 7 % 10) * 0.12]), k ? 'k' : 'q', { size: 5 })), path('b', [[X(b), 1.4], [X(b), 3.6]], 'ink', { w: 2, dash: [6, 5] }), arrow('l0', [X(20), 0.75], [X(20), 1.5], 'q', ''), arrow('l1', [X(c), 0.75], [X(c), 1.5], 'k', ''), tag('t0', X(20), 0.45, 'truck', { size: 15, col: 'q' }), tag('t1', within(X(c), -2.4, 0.3), 0.1, `"${SAY8[s.label][0]}"`, { size: 15, col: 'k' }), tag('bird', X(134), 2.2, 'birds', { size: 14 })]; },
      rows: s => [['Sorted right', ok8(s) * 100, { max: 100, col: 'k' }]], worked: 'A made-up example with angles in place of 512 numbers.',
      more: 'Sorting into classes that were never trained is called <b>zero-shot</b>. The wording really matters. For CLIP on the ImageNet test, "a photo of a …" gave more than one per cent over the bare word, and averaging 80 different sentences gave several per cent more. The labels are sentences, so everybody can build a new classifier in a minute.',
      controls: [{ type: 'choice', key: 'label', label: 'Label', options: Object.entries(SAY8).map(([k, v]) => [k, v[0]]) }],
      try: { say: 'sort more than 95% of the photos right.', show: { label: 'full' }, ok: s => ok8(s) > 0.95, won: 'Not one weight was changed. You only asked better.' } },
    { name: 'On the first page', title: 'How good is a search?', ...DESK,
      text: 'You type a sentence and want one certain photo out of 200. Nobody expects it to be first every time. The usual test is: is it among the first <b>K</b>? The curve shows this share for every K. Drag the point. Then make the arrows less <b>blurred</b>.',
      draw: s => { const P = [-3.2, 3.2, 0.7, 3.5], k = Math.round(within(s.top, 1, 50)); return [zero('z', P), path('f', [inPane(P, 0, 1), inPane(P, 1, 1)], 'soft', { w: 1, dash: [4, 5] }), path('c', Sig.make(50, i => inPane(P, i / 49, within9(s, i + 1))), 'q', { w: 4 }), dots('d', [inPane(P, (k - 1) / 49, within9(s, k))], 'k', { size: 9, grab: 'top' }), ...marks('m', P, 0.35, 1, 50, [1, 10, 20, 30, 40, 50]), tag('t', 0, -0.1, 'K, how far down you look', { size: 13 })]; },
      drag: (s, k, p) => ({ top: Math.round(within((p[0] + 3.2) / 6.4 * 49 + 1, 1, 50)) }),
      rows: s => [[`Among the first ${Math.round(within(s.top, 1, 50))}`, within9(s, Math.round(within(s.top, 1, 50))) * 100, { max: 100, col: 'k' }], ['Usual place on the list', String(Stat.quant(rank9(s), 0.5))]],
      more: 'The share is called <b>Recall@K</b>, and the usual place is the <b>median rank</b>. Common tests are Flickr30K with 31,000 photos and COCO with 123,000, each with five captions. To search millions of photos quickly, all their arrows are worked out once and stored. Only your sentence is new.',
      controls: [{ key: 'top', label: 'K', min: 1, max: 50, step: 1 }, { key: 'blur', label: 'Blur of the arrows', min: 0, max: 1, step: 0.05 }], sweep: { key: 'top', path: [1, 25], ms: 4000 },
      try: { say: 'get at least 95% with K of 5 or less.', show: { top: 5, blur: 0.2 }, ok: s => s.top <= 5 && within9(s, Math.round(within(s.top, 1, 50))) >= 0.95, won: 'Better arrows beat scrolling.' } },
    { name: 'A friend in common', title: 'The bark finds the word "dog"', mode: '2d', r: 2, bare: true,
      text: 'Eight things on the map. <b>Words</b> (orange) were trained to lie next to their photo (blue). <b>Sounds</b> (pink) were too. But no sound was ever shown together with a word! Still, a sound can find its word, because both live at the same photo. Make the training sloppy: when does this break?',
      draw: s => { const g = within(s.sloppy, 0, 40); return [path('o', span(0, TAU, 72).map(t => [1.3 * Math.cos(t), 1.3 * Math.sin(t)]), 'soft', { w: 1 }), segs('l', EIGHT10.flatMap(([a, w, b]) => [dir2(a, 1.3), dir2(a + g * w, 1.62), dir2(a, 1.3), dir2(a + g * b, 0.95)]), 'soft', { w: 1.6 }), dots('p', EIGHT10.map(([a]) => dir2(a, 1.3)), 'q', { size: 9 }), dots('w', EIGHT10.map(([a, w]) => dir2(a + g * w, 1.62)), 'k', { size: 8 }), dots('s', EIGHT10.map(([a, , b]) => dir2(a + g * b, 0.95)), 'v', { size: 8 })]; },
      rows: s => [['Word finds its photo', `${hits10(s, 1, 0)} of 8`], ['Sound finds its photo', `${hits10(s, 2, 0)} of 8`], ['Sound finds its word', `<b>${hits10(s, 2, 1)}</b> of 8`]], worked: 'Only the direction counts. The three rings just keep the dots apart.',
      more: '<b>ImageBind</b> did this with six senses: pictures, text, sound, depth, heat and movement. Pictures are the friend that all others know. You do not need recordings for every combination, which would be hard to find. Films help too: picture and sound of the same second belong together, and nobody has to write that down.',
      controls: [{ key: 'sloppy', label: 'Sloppy training', min: 0, max: 40, step: 1 }], sweep: { key: 'sloppy', path: [0, 10], ms: 4000 },
      try: { say: 'let at least one sound find the wrong word, while words and sounds all still find their photo.', show: { sloppy: 18 }, ok: s => hits10(s, 1, 0) === 8 && hits10(s, 2, 0) === 8 && hits10(s, 2, 1) < 8, won: 'Two small mistakes add up. The way over a friend is never quite as good as the direct one.' } },
    { name: 'A fish in a cup', title: 'The same words, another world', ...DESK,
      text: 'These two sentences use exactly the same words. A model that only checks <b>which words</b> fit the picture cannot tell them apart. That is a real weakness of models like CLIP. Let the comparison look at the <b>order</b> as well.',
      draw: s => { const L = LINES11.map(t => alike11(LINES11[0], t, s.sees)); return [icon('c', -1.9, 2.5, 2.6, 'cup', 'soft', { alpha: 0.55 }), icon('f', -2.1, 2.5, 0.95, 'fish', 'k'), ...LINES11.flatMap((t, i) => { const y = 3.4 - i * 1.5; return [tag('t' + i, 0, y + 0.35, t, { size: 16, align: 'left', col: 'ink' }), slab('b' + i, [0, 2.7 * L[i], y - 0.2, y + 0.08], i ? 'q' : 'k', { alpha: 3 }), tag('v' + i, 3.35, y - 0.05, n2(L[i]), { size: 13, align: 'right' })]; })]; },
      rows: s => [['Lead of the right sentence', 1 - alike11(LINES11[0], LINES11[1], s.sees), { max: 1, col: 'k' }]], worked: 'Compared with a description of the picture: "a fish in a cup".',
      more: 'A test called <b>Winoground</b> is made of such pairs, for example "a mug in some grass" and "some grass in a mug". Models that did well on everything else were close to guessing here. One reason is the training: in a random pile, the right words are nearly always enough to win, so nothing rewards looking at the order.',
      controls: [{ type: 'choice', key: 'sees', label: 'Compare', options: [['bag', 'Only the words'], ['order', 'Words and order']] }],
      try: { say: 'make the right sentence win clearly.', show: { sees: 'order' }, ok: s => alike11(LINES11[0], LINES11[1], s.sees) < 0.8, won: 'Now it matters who is in whom.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Be the training</h2><p>Five pictures and five words lie on a round map. <b>Drag</b> them so that each picture lies on its word, with the pairs as far from each other as possible. The mistake is the same one that CLIP uses. How low can you get?</p><p><button id="nudge13" class="solid">Let the computer go on</button> <button id="mix13" class="quiet">Shuffle</button></p><div id="score13" style="margin-top:14px"></div><p id="tell13" aria-live="polite"></p></div>
      <div><canvas id="ring13" style="aspect-ratio:1;max-width:520px;margin:auto;cursor:grab" role="img" aria-label="A ring with five pictures and five words that you can drag"></canvas></div></div>`,
    mount() {
      const E = easel($('ring13')), names = SIX.slice(0, 5), start = [20, 300, 160, 95, 230, 200, 60, 330, 130, 270].map(d => d * Math.PI / 180); let at = start.slice(), held = -1, timer = 0, W = 0, H = 0;
      const pt = i => { const r = i < 5 ? 0.4 : 0.27; return [0.5 + r * Math.cos(at[i]), 0.5 - r * Math.sin(at[i])]; }, arrows = k => names.map((_, i) => [Math.cos(at[k + i]), Math.sin(at[k + i])]), loss = () => Multi.pairLoss(Multi.table(arrows(0), arrows(5)), 0.2);
      function draw() { [W, H] = E.begin(); if (!W) return; const R = r => { E.c.beginPath(); E.c.arc(W / 2, H / 2, r * W, 0, 7); E.c.strokeStyle = E.hue('soft'); E.c.globalAlpha = 0.4; E.c.lineWidth = 1; E.c.stroke(); E.c.globalAlpha = 1; }; R(0.4); R(0.27);
        names.forEach((k, i) => { const a = pt(i), b = pt(i + 5); E.line([[a[0] * W, a[1] * H], [b[0] * W, b[1] * H]], E.hue('v'), 1.5, [4, 5]); });
        names.forEach((k, i) => { const [x, y] = pt(i), A = Multi.thing(k), s = W * 0.1 / A.length; E.c.fillStyle = E.hue(held === i ? 'k' : 'ink'); A.forEach((r, p) => r.forEach((v, q) => { if (v > 0.4) E.c.fillRect(x * W - W * 0.05 + q * s, y * H - W * 0.05 + p * s, s + 0.4, s + 0.4); })); const [u, w] = pt(i + 5); E.text(k, u * W, w * H, E.hue(held === i + 5 ? 'k' : 'q'), 'center'); }); }
      const tell = note => { const l = loss(), S = Multi.table(arrows(0), arrows(5)), n = S.filter((q, i) => Learn.best(q) === i).length; $('score13').innerHTML = `<div class="row"><span>Mistake</span><span class="bar"><b style="left:0;width:${Math.min(100, l / 6 * 100)}%;background:var(--v)"></b></span><span>${n2(l)}</span></div><div class="row"><span>Pictures matched</span><span></span><span>${n} of 5</span></div>`; $('tell13').textContent = note || (l < 0.1 ? 'Excellent. Every pair together, and all of them spread evenly.' : l < 0.35 ? 'Very good. Spread the pairs a little more evenly.' : n === 5 ? 'All matched. Now move the pairs further apart.' : 'Bring a picture and its word to the same direction.'); };
      const all = note => { draw(); tell(note); }, stop = () => { clearInterval(timer); timer = 0; };
      const go = () => { if (!$('ring13')) return stop(); const G = at.map((a, i) => { const h = 1e-4; at[i] = a + h; const u = loss(); at[i] = a - h; const d = loss(); at[i] = a; return (u - d) / (2 * h); }); const l = V.len(G); if (l < 0.004) { stop(); return all(); } at = at.map((a, i) => a - Math.min(0.06, 0.12 * l) / Math.max(l, 1e-9) * G[i]); all('Every point feels a pull from its partner and a push from the others.'); };
      $('nudge13').onclick = () => { stop(); window.clearInterval(window.ring13t); let n = 0; timer = window.ring13t = setInterval(() => { if (++n > 260) { stop(); return all(); } go(); }, 30); };
      $('mix13').onclick = () => { stop(); at = at.map(() => Math.random() * TAU); all(); };
      const cv = $('ring13'); cv.onpointerdown = e => { stop(); const p = E.at(e); let d = 0.11; held = -1; at.forEach((_, i) => { const q = V.len(V.sub(pt(i), p)); if (q < d) { d = q; held = i; } }); if (held >= 0) cv.setPointerCapture(e.pointerId); all(); }; cv.onpointermove = e => { if (held < 0) return; const [x, y] = E.at(e); at[held] = Math.atan2(0.5 - y, x - 0.5); all(); }; cv.onpointerup = cv.onpointercancel = () => { held = -1; draw(); };
      all(); return () => { if ($('ring13')) draw(); };
    } },
  builder: {
    inputs: { T: { name: 'Captions', cls: 'k', about: 'Three captions as arrows, one in each row.', get: s => s.T }, i: { name: 'Photo', cls: 'q', about: 'One photo as an arrow.', get: s => s.i2 }, c: { name: 'Sharpness', about: 'One divided by the temperature.', get: s => s.cold }, p: { name: 'To the right one', cls: 'q', about: 'The way from the photo to its own caption.', get: s => s.p2 }, n: { name: 'To the wrong one', cls: 'k', about: 'The way from the photo to a wrong caption.', get: s => s.n2 }, m: { name: 'Margin', cls: 'v', about: 'By how much the right one has to be nearer.', get: s => s.m },
      a: { name: 'Label one', cls: 'k', about: '"a photo of a crane" as an arrow.', get: s => s.l1 }, b: { name: 'Label two', cls: 'v', about: '"a drawing of a crane" as an arrow.', get: s => s.l2 }, h: { name: 'One half', about: 'The number 0.5.', get: () => 0.5 } },
    vary: ['T', 'i2', 'cold', 'p2', 'n2', 'm', 'l1', 'l2'], blocks: ['matmul', 'scale', 'softmax', 'dot', 'sub', 'add', 'relu'],
    tasks: [
      { name: 'Which caption fits?', say: 'Compare the photo with all captions, sharpen the result, and turn it into shares.', goal: s => Learn.softmax(M.mul(s.T, s.i2).map(v => s.cold * v)), recipe: { d: ['matmul', 'T', 'i'], z: ['scale', 'c', 'd'], p: ['softmax', 'z'], o: ['out', 'p'] }, remove: ['z'], done: 'One row of the big table. CLIP does this for every photo and every caption of the pile.' },
      { name: 'Push and pull', say: 'Square the length of both ways, take the wrong one from the right one, add the margin, and cut off everything below 0.', goal: s => Math.max(0, V.dot(s.p2, s.p2) - V.dot(s.n2, s.n2) + s.m), recipe: { P: ['dot', 'p', 'p'], N: ['dot', 'n', 'n'], d: ['sub', 'P', 'N'], e: ['add', 'd', 'm'], r: ['relu', 'e'], o: ['out', 'r'] }, remove: ['r'], done: 'The triplet loss. It sleeps as soon as the photo is near enough.' },
      { name: 'Two wordings', say: 'Take the average of two labels and compare the photo with it.', goal: s => 0.5 * V.dot(V.add(s.l1, s.l2), s.i2), recipe: { s: ['add', 'a', 'b'], h2: ['scale', 'h', 's'], d: ['dot', 'h2', 'i'], o: ['out', 'd'] }, remove: ['s'], done: 'CLIP did this with 80 sentences per class. The odd corners of single wordings cancel out.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(3)

# six things, seen by a "camera" (10 numbers) and by a "writer" (7 numbers)
n, heat, rate = 6, 0.1, 0.12
things = rng.normal(size=(n, 4)); things /= np.linalg.norm(things, axis=1, keepdims=True)
P, Q = rng.normal(size=(4, 10)), rng.normal(size=(4, 7))
look = lambda R: things @ R + 0.35 * rng.normal(size=(n, R.shape[1]))
unit = lambda v: v / np.linalg.norm(v, axis=1, keepdims=True)

def softmax(z):
    e = np.exp(z - z.max(1, keepdims=True))
    return e / e.sum(1, keepdims=True)

def loss(S):
    row, col = softmax(S / heat), softmax(S.T / heat)
    return -(np.log(np.diag(row)).mean() + np.log(np.diag(col)).mean()) / 2

A, B = 0.15 * rng.normal(size=(10, 4)), 0.15 * rng.normal(size=(7, 4))
test_x, test_y = look(P), look(Q)
for step in range(${Math.max(40, Math.round(within(s.steps, 0, 120)))} + 1):
    if step % 20 == 0:
        S = unit(test_x @ A) @ unit(test_y @ B).T
        print("step %3d: loss %.2f, %d of 6 photos matched" % (step, loss(S), (S.argmax(1) == np.arange(n)).sum()))
    x, y = look(P), look(Q)
    a, b = x @ A, y @ B
    u, v = unit(a), unit(b)
    S = u @ v.T
    G = (softmax(S / heat) + softmax(S.T / heat).T - 2 * np.eye(n)) / (2 * n * heat)
    gu, gv = G @ v, G.T @ u                                    # slopes for the unit arrows
    ga = (gu - (gu * u).sum(1, keepdims=True) * u) / np.linalg.norm(a, axis=1, keepdims=True)
    gb = (gv - (gv * v).sum(1, keepdims=True) * v) / np.linalg.norm(b, axis=1, keepdims=True)
    A -= rate * x.T @ ga
    B -= rate * y.T @ gb

# the temperature decides how much a small lead counts
alike = np.array([[0.31, 0.27, 0.23, 0.12, 0.06, 0.02]])
for heat_ in sorted({1.0, 0.07, ${n2(10 ** within(s.heat, -2, 0), 3)}}):
    print("temperature %.3f: the right caption gets %.0f%%" % (heat_, 100 * softmax(alike / heat_)[0, 0]))`,
  about: '<p>The topics follow the original: early, late and middle fusion, one shared map, contrastive learning with CLIP and SigLIP, the temperature, the triplet loss, zero-shot sorting, search with Recall@K, sound and picture, and word order. The lips and the voice, the crane, the fish in the cup, the ring you can arrange and the block builder are additions.</p>',
});
}
