{
// Step 1: kinds of things that a system can take in and give out.
const KINDS1 = ['words', 'photos', 'speech', 'film', 'music', 'depth'], many1 = s => Math.round(within(s.kinds, 2, 6)), spot1 = (i, n) => { const a = Math.PI / 2 - TAU * i / n; return [2 * Math.cos(a), 2.4 + 1.75 * Math.sin(a)]; };
// Step 2: the same word, said in two ways, as the melody of the voice.
const TUNE2 = { glad: x => 0.45 + 0.42 * Math.sin(Math.PI * (x * 1.15 - 0.05)) * (1 - 0.25 * x), bored: x => 0.34 - 0.2 * x };
// Step 3: everything becomes tokens in one long sentence. A picture costs `fine`, a film one picture per second, speech 25 tokens per second.
const load3 = s => { const f = +s.fine, p = Math.round(within(s.pics, 0, 20)), v = Math.round(within(s.secs, 0, 60)), m = Math.round(within(s.talk, 0, 5)); return { parts: [60, p * f, v * f, m * 1500], all: 60 + (p + v) * f + m * 1500 }; }, ROOM3 = 8192;
// Step 4: a sentence with one picture of four patches in the middle.
const LINE4 = ['t', 't', 'p', 'p', 'p', 'p', 't', 't'], NAME4 = ['see', 'this', 'patch 1', 'patch 2', 'patch 3', 'patch 4', 'nice', 'boat'];
// Step 5: words and pictures both pull at the same numbers. The picture loss is about eight times as loud.
const WORDS5 = [-2.2, 1.2], PICS5 = [2.2, 3.7], mid5 = s => { const w = 8 * 10 ** within(s.quiet, -2, 0.5); return { t: w / (1 + w), p: V.mix(WORDS5, PICS5, w / (1 + w)), w }; };
// Step 7: a job of many clicks. With a check after each click, four out of five mistakes are noticed and repeated.
const click7 = s => { const p = within(s.sure7, 0.8, 1); return s.check7 === 'yes' ? p / (1 - 0.8 * (1 - p)) : p; }, jobs7 = s => Math.round(within(s.long7, 1, 40));
// Step 8: leaves flicker without any order, while a ball rolls steadily to the right.
const leaves8 = seed => { const r = Stat.rng(seed); return Vision.make(12, () => r(), 24); }, NOW8 = leaves8(4), NEXT8 = leaves8(9), scene8 = (L, x) => Vision.make(24, (i, j) => (i < 12 ? L[i][j] : 0.92 - 0.82 * within(2.7 - Math.hypot(i - 18, j - x * 23), 0, 1))), GUESS8 = Vision.make(12, () => 0.5, 24), TRUE8 = 0.62, NEXTS8 = scene8(NEXT8, TRUE8), miss8 = Stat.keep(x => { const A = scene8(GUESS8, x), D = A.map((r, i) => r.map((v, j) => Math.abs(v - NEXTS8[i][j]))); return { A, D, leaves: Stat.mean(D.slice(0, 12).flat()) / 2, ball: Stat.mean(D.slice(12).flat()) / 2 }; }, 120);
Kit.add({
  id: 'one', tab: 'One model', title: 'One model for everything',
  intro: 'So far, one model matched, another looked and a third one painted. Now they become one: a model that can read, see, hear, draw and speak, and that may even act. This lesson shows how that fits into a single network, what can go wrong, and how you find out whether it really works.',
  state: { kinds: 4, join: 'wires', tone: 'glad', chain: 'three', fine: '576', pics: 3, secs: 10, talk: 1, eyes4: 'causal', row4: 2, quiet: 0, p6: 0.7, n6: 0, sure7: 0.95, check7: 'no', long7: 5, ball8: 0.35, far9: 7, skill: 0.55, seen10: 0, la: 1, lw: 2.1, lb: 0.1, lp: 16, G: [[1, -0.5], [0.2, 1.2], [-1, 0.3]], gx: [1.4, 0.6], Az: [[0.9, 0.3], [-0.3, 0.9]], zz: [1, 0.5], Ba: [[0.5, 0], [0.2, 1]], aa: [0.4, -1] },
  steps: [
    { name: 'A common language', title: 'Many wires or one hub?', ...DESK,
      text: 'You want to turn each kind of thing into every other: speech into words, words into photos, and so on. With a machine for <b>every pair</b>, their number explodes. Or everything passes through <b>one model in the middle</b>. Then each kind needs just one way in and one way out. Add more kinds.',
      draw: s => { const n = many1(s), P = Sig.make(n, i => spot1(i, n)), hub = s.join === 'hub', W = []; if (hub) P.forEach(p => W.push([0, 2.4], p)); else P.forEach((p, i) => P.forEach((q, j) => { if (j > i) W.push(p, q); })); return [segs('w', W, hub ? 'k' : 'v', { w: 3, alpha: 0.8 }), dots('p', P, 'q', { size: 10 }), ...(hub ? [dots('h', [[0, 2.4]], 'k', { size: 22 })] : []), ...P.map((p, i) => tag('t' + i, p[0] * 1.42, 2.4 + (p[1] - 2.4) * 1.26, KINDS1[i], { size: 15, col: 'ink' }))]; },
      rows: s => { const n = many1(s); return [['A machine for each pair', `${n} × ${n - 1} = <b>${n * (n - 1)}</b>`], ['With one in the middle', `${n} in + ${n} out = <b>${2 * n}</b>`]]; }, worked: 'Every line stands for both directions.',
      more: 'There is a second gain. What the middle learns from photos can help it with film, and a pair that never appeared in training may work anyway, as the bark that found the word "dog" in the first lesson did. Models that take in many kinds and also give out many kinds are often called <b>any to any</b> or <b>omni</b> models.',
      controls: [{ key: 'kinds', label: 'Kinds of things', min: 2, max: 6, step: 1 }, { type: 'choice', key: 'join', label: 'Join them with', options: [['wires', 'A machine per pair'], ['hub', 'One in the middle']] }], sweep: { key: 'kinds', path: [2, 6], ms: 4000 },
      try: { say: 'connect all six kinds with 12 parts.', show: { kinds: 6, join: 'hub' }, ok: s => many1(s) === 6 && s.join === 'hub', won: '12 in place of 30. With twenty kinds it would be 40 in place of 380.' } },
    { name: 'Passing notes', title: 'What the text leaves out', ...DESK,
      text: 'You say "Oh, great." It can be meant well, or not at all: the <b>melody</b> tells. In the older way, one machine writes down your words, a second one thinks, and a third one speaks. The second gets only the <b>note</b>. Change the tone and see what reaches it.',
      draw: s => { const A = [-3.2, -0.9, 2, 1.6], B = [0.9, 3.2, 2, 1.6], f = TUNE2[s.tone] || TUNE2.glad, one = s.chain === 'one'; return [slab('sa', [-3.3, -0.8, 1.8, 4], 'q', { alpha: 0.5 }), slab('sb', [0.8, 3.3, 1.8, 4], 'k', { alpha: 0.5 }), path('a', span(0, 1, 60).map(x => inPane(A, x, f(x) + 0.1)), 'q', { w: 4 }), ...(one ? [path('b', span(0, 1, 60).map(x => inPane(B, x, f(x) + 0.1)), 'k', { w: 4 })] : [tag('note', 2.05, 2.9, '"Oh, great."', { size: 18, col: 'ink' })]), arrow('go', [-0.6, 2.9], [0.6, 2.9], 'soft', '', { w: 3 }), tag('ta', -2.05, 4.25, 'your voice', { size: 14 }), tag('tb', 2.05, 4.25, 'what the model gets', { size: 14 }), tag('r', 0, 1.1, `It answers: "${one && s.tone === 'bored' ? 'Oh no, what went wrong?' : 'I am happy to hear that!'}"`, { size: 17, col: 'k' })]; },
      rows: s => [['Machines in a row', s.chain === 'one' ? '1' : '3'], ['Melody arrives', s.chain === 'one' ? '<b>yes</b>' : 'no']],
      more: 'The row of three has another cost: <b>waiting</b>, because each machine starts when the one before has finished. People begin their answer after about a fifth of a second. A single model that hears and speaks can come close to that, and it can laugh, whisper or sing. The row also has its strengths: each part can be replaced, and you can read what was understood.',
      controls: [{ type: 'choice', key: 'tone', label: 'You sound', options: [['glad', 'Delighted'], ['bored', 'Annoyed']] }, { type: 'choice', key: 'chain', label: 'Inside', options: [['three', 'Three machines'], ['one', 'One model']] }],
      try: { say: 'let the model notice that you are annoyed.', show: { tone: 'bored', chain: 'one' }, ok: s => s.tone === 'bored' && s.chain === 'one', won: 'The same two words, but this time it heard how you said them.' } },
    { name: 'One long sentence', title: 'Everything has to fit in', ...DESK,
      text: 'For a single model, all of it becomes <b>tokens</b> in one long row: a few words, then a photo, a piece of film, some speech. But the row has a limited <b>length</b>. Film is the greedy one. Choose what goes in, and how finely pictures are cut.',
      draw: s => { const L = load3(s), n = Math.max(ROOM3, L.all) * 1.02, C = ['soft', 'q', 'k', 'v'], at = v => -3.2 + 6.4 * v / n; let a = 0; const out = []; L.parts.forEach((v, i) => { if (v) out.push(slab('p' + i, [at(a), at(a + v), 2.3, 3.3], C[i], { alpha: 3 })); a += v; }); return [rim('r', [at(0), at(ROOM3), 2.2, 3.4], 'ink', { w: 2.4 }), ...out, tag('m', at(ROOM3 / 2), 3.75, `room for ${ROOM3.toLocaleString('en-US')} tokens`, { size: 14 }), ...['words', 'photos', 'film', 'speech'].map((t, i) => tag('t' + i, -2.4 + 1.6 * i, 1.75, t, { size: 15, col: C[i] })), ...(L.all > ROOM3 ? [tag('over', 0, 1.1, 'too long, something will be forgotten', { size: 15, col: 'v' })] : [])]; },
      rows: s => { const L = load3(s); return [['Tokens', `<b>${L.all.toLocaleString('en-US')}</b>`], ['Of the room', L.all / ROOM3 * 100, { max: 200, col: L.all > ROOM3 ? 'v' : 'q' }]]; }, worked: 'One picture per second of film, 25 tokens per second of speech.',
      more: 'Marks such as <b>&lt;image&gt;</b> and <b>&lt;/image&gt;</b> tell the model where a picture begins and ends. Models that also <b>write</b> pictures use the picture tiles from the third lesson: they are added to the list of words, and the model simply goes on writing. Newer models have room for a hundred thousand tokens or more, but longer rows cost more and get searched less carefully.',
      controls: [{ key: 'pics', label: 'Photos', min: 0, max: 20, step: 1 }, { key: 'secs', label: 'Seconds of film', min: 0, max: 60, step: 1 }, { key: 'talk', label: 'Minutes of speech', min: 0, max: 5, step: 1 }, { type: 'choice', key: 'fine', label: 'Tokens per picture', options: [['576', '576'], ['256', '256'], ['64', '64']] }],
      try: { say: 'fit in 10 photos, a full minute of film and one minute of speech.', show: { pics: 10, secs: 60, talk: 1, fine: '64' }, ok: s => { const L = load3(s); return s.pics >= 10 && s.secs >= 60 && s.talk >= 1 && L.all <= ROOM3; }, won: 'Coarse eyes, long memory. For small print you would choose the other way round.' } },
    { name: 'Who may look at whom', title: 'Words in order, pictures all at once', ...DESK,
      text: 'In a sentence, a word may look only <b>back</b>, because the next one is not written yet. But the patches of a photo have no first and last. They should all see <b>each other</b>. The grid shows it: row = who looks, column = at whom. Choose the rule that respects both.',
      draw: s => { const A = Multi.looks(LINE4, s.eyes4), r = Math.round(within(s.row4, 1, 8)) - 1, B = [-1.5, 2.1, 0.5, 4.1], w = 0.45; return [heat('h', A.map((q, i) => q.map(v => v * (i === r ? 1 : 0.4))), B, 'q'), segs('g', Sig.make(9, i => [[B[0] + i * w, B[2]], [B[0] + i * w, B[3]], [B[0], B[2] + i * w], [B[1], B[2] + i * w]]).flat(), 'white', { w: 1, alpha: 0.7 }), rim('pp', [B[0] + 2 * w, B[0] + 6 * w, B[3] - 6 * w, B[3] - 2 * w], 'k', { w: 3 }), rim('sel', [B[0], B[1], B[3] - (r + 1) * w, B[3] - r * w], 'ink', { w: 2.4 }), ...NAME4.flatMap((t, i) => { const q = i > 1 && i < 6 ? 'k' : 'ink'; return [tag('r' + i, B[0] - 0.12, B[3] - (i + 0.5) * w, t, { size: 13, col: q, align: 'right' })]; }), tag('ph', B[0] + 4 * w, 4.35, 'the photo', { size: 13, col: 'k' })]; },
      rows: s => { const A = Multi.looks(LINE4, s.eyes4), r = Math.round(within(s.row4, 1, 8)) - 1; return [[`"${NAME4[r]}" looks at`, `<b>${A[r].reduce((a, b) => a + b, 0)}</b> of 8`], ['Words peek ahead', A[1][6] ? 'yes, that is cheating' : 'no'], ['Patches see their whole photo', A[2][5] ? 'yes' : 'no']]; }, worked: 'Orange frame: one photo in four patches.',
      more: 'Such a mixed rule lets one network do two jobs. It <b>writes</b> words one after another, and it <b>cleans</b> all patches of a picture together, step by step from noise, as a diffusion model does. The picture then need not be turned into tiles at all. Models of this kind are known under names like Transfusion.',
      controls: [{ type: 'choice', key: 'eyes4', label: 'Rule', options: [['causal', 'Only back'], ['all', 'Everything'], ['mixed', 'Back, but photos as a whole']] }, { key: 'row4', label: 'Who looks', min: 1, max: 8, step: 1 }], sweep: { key: 'row4', path: [1, 8], ms: 4000, whole: true },
      try: { say: 'let the patches see their whole photo, without any word peeking ahead.', show: { eyes4: 'mixed', row4: 3 }, ok: s => s.eyes4 === 'mixed', won: 'Look at the orange square: it is filled completely now, and the rest is a staircase.' } },
    { name: 'The loud neighbour', title: 'When one task drowns the other', ...DESK,
      text: 'Words and pictures share the same network, and both <b>pull</b> at its numbers. A picture has thousands of pixels, so its mistake is counted in larger numbers: it pulls about <b>eight times</b> as hard. The words get worse. Turn the pictures down until both have a fair share.',
      draw: s => { const m = mid5(s), f = Math.min(1, m.w), g = Math.min(1, 1 / m.w); return [segs('a', [m.p, WORDS5], 'q', { w: 2 + 8 * g }), segs('b', [m.p, PICS5], 'k', { w: 2 + 8 * f }), dots('w', [WORDS5], 'q', { size: 12 }), dots('i', [PICS5], 'k', { size: 12 }), dots('m', [m.p], 'ink', { size: 11 }), tag('tw', WORDS5[0], WORDS5[1] - 0.45, 'best for words', { size: 14, col: 'q' }), tag('ti', PICS5[0], PICS5[1] + 0.42, 'best for pictures', { size: 14, col: 'k' })]; },
      rows: s => { const m = mid5(s); return [['Mistake with words', m.t ** 2, { max: 1, col: 'q' }], ['Mistake with pictures', (1 - m.t) ** 2, { max: 1, col: 'k' }]]; }, worked: 'The black point is the network after training.',
      more: 'The weight is written λ: <i>loss = loss of words + λ · loss of pictures</i>. Finding it by hand is tedious, so some methods measure how hard each task pulls and balance that during training. Another remedy gives each kind some layers of its own. It also helps to start with one kind and to add the others later.',
      controls: [{ key: 'quiet', label: 'Volume of the pictures, λ', min: -2, max: 0.5, step: 0.05, show: x => n2(10 ** x, 2) }], sweep: { key: 'quiet', path: [0.5, -0.5], ms: 3500 },
      try: { say: 'keep both mistakes below 0.3.', show: { quiet: -0.9 }, ok: s => { const m = mid5(s); return m.t ** 2 < 0.3 && (1 - m.t) ** 2 < 0.3; }, won: 'λ is near one eighth now, which cancels the eightfold pull.' } },
    { name: 'Ask it again', title: 'Think several times, then vote', ...DESK,
      text: 'A question about a chart needs several thoughts in a row, and one slip spoils the answer. So let the model think it through <b>several times</b>, a little differently each time, and take the answer that comes up <b>most often</b>. The curve shows how often the vote is right. When does it help?',
      draw: s => { const p = within(s.p6, 0.3, 0.95), n = 2 * Math.round(within(s.n6, 0, 10)) + 1, P = [-3, 3.1, 0.7, 3.5], c = k => inPane(P, (k - 1) / 20, Multi.most(p, k)); return [zero('z', P), path('one', [inPane(P, 0, p), inPane(P, 1, p)], 'soft', { w: 2, dash: [5, 6] }), path('half', [inPane(P, 0, 0.5), inPane(P, 1, 0.5)], 'soft', { w: 1, alpha: 0.5 }), path('c', Sig.make(11, i => c(2 * i + 1)), 'q', { w: 3.4 }), dots('d', [c(n)], 'k', { size: 10 }), ...marks('m', P, 0.4, 1, 21, [1, 5, 11, 15, 21], String), tag('x', 0, 0.05, 'number of tries', { size: 13 }), tag('h', 3.1, 2.63, 'half', { size: 12, align: 'right' })]; },
      rows: s => { const p = within(s.p6, 0.3, 0.95), n = 2 * Math.round(within(s.n6, 0, 10)) + 1; return [['One try', p * 100, { max: 100, col: 'soft' }], [`Vote of ${n}`, Multi.most(p, n) * 100, { max: 100, col: 'k' }]]; }, worked: 'For questions with two possible answers and tries that do not copy each other.',
      more: 'Writing the thoughts down is called <b>chain of thought</b>, and voting over several of them <b>self-consistency</b>. With pictures, a thought can also be an action: draw a line, cut out a corner and look closer. If the model always makes the <b>same</b> mistake, for example because it misreads one digit, no number of votes will help.',
      controls: [{ key: 'n6', label: 'Tries', min: 0, max: 10, step: 1, show: x => String(2 * x + 1) }, { key: 'p6', label: 'One try is right', min: 0.3, max: 0.95, step: 0.01, show: x => pct(x, 0) }], sweep: { key: 'n6', path: [0, 3], ms: 3000 },
      try: { say: 'find a case where 21 tries are worse than a single one.', show: { p6: 0.4, n6: 10 }, ok: s => { const p = within(s.p6, 0.3, 0.95); return Math.round(within(s.n6, 0, 10)) === 10 && Multi.most(p, 21) < p - 0.05; }, won: 'If most tries are wrong, the vote is wrong almost surely. A crowd only sharpens what is already there.' } },
    { name: 'Look, think, do', title: 'Twenty clicks without a slip', ...DESK,
      text: 'A model can use a computer: it <b>looks</b> at the screen, <b>thinks</b>, and <b>clicks</b>. Then it looks again. 95% right clicks sounds great. But a job has many clicks, and every one has to work. Make the job longer. Then let it <b>check</b> after each click whether the right thing happened.',
      draw: s => { const p = click7(s), n = jobs7(s), P = [-3, 3.1, 0.7, 3.5]; return [zero('z', P), path('c', span(0, 40, 80).map(k => inPane(P, k / 40, p ** k)), 'q', { w: 3.4 }), path('l', [inPane(P, 0, 0.8), inPane(P, 1, 0.8)], 'soft', { w: 1.6, dash: [5, 6] }), dots('t', Sig.make(n, i => inPane(P, (i + 1) / 40, p ** (i + 1))), 'q', { size: 3.5 }), dots('d', [inPane(P, n / 40, p ** n)], 'k', { size: 10 }), ...marks('m', P, 0.4, 0, 40, [0, 10, 20, 30, 40], String), tag('x', 0, 0.05, 'clicks in the job', { size: 13 }), tag('h', 3.1, 3.7, '80%', { size: 12, align: 'right' })]; },
      rows: s => [['One click works', pct(click7(s))], ['Clicks', String(jobs7(s))], ['The whole job works', click7(s) ** jobs7(s) * 100, { max: 100, col: 'k' }]], worked: 'With the check, four out of five slips are noticed and tried again.',
      more: 'To the model, the screen is just another picture, and "click at (340, 120)" is just another sentence, with places written as numbers as in the second lesson. Text on a web page can also try to <b>trick</b> such a helper into doing something you did not ask for. So let it ask before steps that cannot be undone, such as paying or deleting.',
      controls: [{ key: 'long7', label: 'Clicks', min: 1, max: 40, step: 1 }, { key: 'sure7', label: 'One click works', min: 0.8, max: 1, step: 0.01, show: x => pct(x, 0) }, { type: 'choice', key: 'check7', label: 'Check each click', options: [['no', 'No'], ['yes', 'Yes']] }], sweep: { key: 'long7', path: [1, 40], ms: 4500 },
      try: { say: 'finish 20 clicks or more in 80% of cases, with clicks that work at most 95% of the time.', show: { long7: 20, sure7: 0.95, check7: 'yes' }, ok: s => jobs7(s) >= 20 && s.sure7 <= 0.9501 && click7(s) ** jobs7(s) >= 0.8, won: 'Without the check it would be 36%. Looking twice is worth more than being a bit cleverer.' } },
    { name: 'What happens next', title: 'Guess the idea, not every leaf', ...DESK, hint: 'Drag the circled point.',
      text: 'A child knows that the ball will roll on. A machine can learn such things by <b>guessing the next moment</b> of a film. But look: the leaves above flicker without any order, and nobody can guess them. If you count wrong <b>pixels</b>, the leaves drown the ball. Drag your guess for the ball and compare the two measures.',
      draw: s => { const x = within(s.ball8, 0.12, 0.88), q = miss8(+x.toFixed(2)), S = 2.75; return [photo('n', -1.65, 3.05, S, NEXTS8), photo('g', 1.65, 3.05, S, q.A), tag('tn', -1.65, 4.65, 'what really came', { size: 14 }), tag('tg', 1.65, 4.65, 'your guess', { size: 14 }), dots('b', [onPhoto(1.65, 3.05, S)([(x * 23 + 0.5) / 24, 18.5 / 24])], 'k', { size: 9, grab: 'ball8' }), ...[['in pixels', q.leaves + q.ball, 0.25, 1], ['as an idea', Math.abs(x - TRUE8), 0.5, 0.5]].flatMap(([t, v, m, y], i) => [tag('l' + i, -3.1, y, t, { size: 14, align: 'left' }), slab('s' + i, [-1.6, -1.6 + 4.6 * Math.min(1, v / m) + 0.02, y - 0.13, y + 0.13], i ? 'k' : 'q', { alpha: 3 })])]; },
      drag: (s, k, p) => ({ ball8: +within(((p[0] - 1.65) / 2.75 + 0.5), 0.12, 0.88).toFixed(2) }),
      rows: s => { const q = miss8(+within(s.ball8, 0.12, 0.88).toFixed(2)); return [['Pixel mistake from the leaves', `<b>${pct(q.leaves / (q.leaves + q.ball), 0)}</b>`], ['Ball is off by', Math.abs(within(s.ball8, 0.12, 0.88) - TRUE8), { max: 0.5, col: 'k' }]]; }, worked: 'For the leaves the guess is plain grey, which is the best anyone can do.',
      more: 'A model that has learned what comes next is called a <b>world model</b>. One family paints the next pictures in full. Another, with names like <b>JEPA</b>, guesses only the <b>vector</b> of the next moment, so what cannot be known is allowed to drop out. It needs a trick to stop it from making all vectors equal, which would be easy to guess and useless.',
      try: { say: 'put the ball where it really came, at most 0.02 off.', show: { ball8: 0.62 }, ok: s => Math.abs(within(s.ball8, 0.12, 0.88) - TRUE8) <= 0.021, won: 'The orange bar is gone, but the blue one is still long. In pixels, your perfect guess still looks bad.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Click what I say</h2><p>Models that use a computer must find the thing a sentence talks about. <b>Read the sentence and tap the right picture.</b> The computer tries too, but its eyes are weak: it sees every shape as only a few blurred squares. Then give it better eyes.</p><p id="order13" style="font-size:21px;font-weight:600"></p><div class="pick"><span>Its eyes</span><div id="eyes13"><button data-k="3">3 × 3</button><button data-k="5">5 × 5</button><button data-k="8">8 × 8</button></div></div><p><button id="next13" class="quiet">Other pictures</button> <button id="fast13" class="quiet">Let it play 100 rounds</button></p><div class="row"><span>You</span><span></span><span id="you13"></span></div><div class="row"><span>Computer</span><span></span><span id="it13"></span></div><p id="talk13" aria-live="polite"></p></div>
      <canvas id="screen13" style="aspect-ratio:1.25;cursor:pointer" role="img" aria-label="Twelve small pictures in three colours. Tap the one the sentence asks for"></canvas></div>`,
    mount() {
      const E = easel($('screen13')), T = Object.keys(Multi.THINGS), COL = [['blue', 'q'], ['orange', 'k'], ['pink', 'v']], R = Math.random, pickOne = a => a[Math.floor(R() * a.length)]; let eye = 5, set = [], goal = 0, picked = -1, its = -1, me = [0, 0], it = [0, 0], note = '';
      const small = Stat.keep((k, n) => { const A = Multi.thing(k, 40); return Vision.make(n, (i, j) => { let t = 0, c = 0; for (let a = Math.floor(i * 40 / n); a < (i + 1) * 40 / n; a++) for (let b = Math.floor(j * 40 / n); b < (j + 1) * 40 / n; b++) { t += A[a]?.[b] || 0; c++; } return t / c; }).flat(); });
      const deal = () => { const all = Stat.shuffle(T.flatMap(t => COL.map((c, i) => ({ t, c: i }))), R); set = all.slice(0, 12); goal = Math.floor(R() * 12); picked = its = -1; };
      // The computer sees the colours well but the shapes only as a few squares with noise on them.
      const guess = () => { const g = set[goal], want = small(g.t, eye); let best = -1, d = Infinity; set.forEach((q, i) => { const e = Math.sqrt(small(q.t, eye).reduce((s, v, k) => { const u = v + 0.42 * Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(TAU * R()); return s + (u - want[k]) ** 2; }, 0)) + (q.c === g.c ? 0 : 9); if (e < d) { d = e; best = i; } }); return best; };
      const cellAt = (i, w, h) => [(i % 4) * w / 4, Math.floor(i / 4) * h / 3, w / 4, h / 3];
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const inks = COL.map(c => E.hue(c[1])), line = E.hue('line'), ink = E.hue('ink'); set.forEach((q, i) => { const [x, y, a, b] = cellAt(i, w, h), s = Math.min(a, b) * 0.62, u = s / 20, A = Multi.thing(q.t, 20); E.c.fillStyle = inks[q.c]; A.forEach((r, k) => r.forEach((v, j) => { if (v > 0.4) E.c.fillRect(x + (a - s) / 2 + j * u, y + (b - s) / 2 + k * u, u + 0.5, u + 0.5); })); E.c.lineWidth = 1; E.c.strokeStyle = line; E.c.strokeRect(x + 3, y + 3, a - 6, b - 6); if (picked >= 0 && (i === goal || i === its)) { E.c.lineWidth = 4; if (i === goal) { E.c.strokeStyle = ink; E.c.strokeRect(x + 5, y + 5, a - 10, b - 10); } if (i === its) { E.c.setLineDash([7, 6]); E.c.strokeStyle = inks[2]; E.c.strokeRect(x + 11, y + 11, a - 22, b - 22); E.c.setLineDash([]); } } }); };
      const tell = () => { const g = set[goal]; $('order13').textContent = `Click the ${COL[g.c][0]} ${g.t}.`; $('you13').textContent = me[1] ? `${me[0]} of ${me[1]}` : 'not yet'; $('it13').textContent = it[1] ? `${it[0]} of ${it[1]}` : 'not yet'; $('talk13').textContent = note; [...$('eyes13').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === eye)); draw(); };
      $('screen13').onpointerdown = e => { if (picked >= 0) { deal(); note = 'Read the new sentence.'; return tell(); } const [x, y] = E.at(e); picked = within(Math.floor(y * 3), 0, 2) * 4 + within(Math.floor(x * 4), 0, 3); its = guess(); const a = picked === goal, b = its === goal; me[0] += +a; me[1]++; it[0] += +b; it[1]++; note = `${a ? 'Right' : 'Not quite'}. ${b ? 'The computer found it too.' : `The computer clicked the ${COL[set[its].c][0]} ${set[its].t} (dashed).`} Tap again for the next round.`; tell(); };
      $('next13').onclick = () => { deal(); note = 'New pictures, new sentence.'; tell(); };
      $('eyes13').onclick = e => { const b = e.target.closest('button'); if (b) { eye = +b.dataset.k; it = [0, 0]; note = `It now sees each picture as ${eye} × ${eye} squares. Its count starts again.`; tell(); } };
      $('fast13').onclick = () => { const keep = [set, goal, picked, its]; let n = 0; for (let k = 0; k < 100; k++) { deal(); n += +(guess() === goal); } [set, goal, picked, its] = keep; it = [it[0] + n, it[1] + 100]; note = `With ${eye} × ${eye} squares it found ${n} of 100.`; tell(); };
      deal(); note = 'Tap the picture the sentence asks for.'; tell(); return () => { if ($('screen13')) draw(); };
    } },
  builder: {
    inputs: { a: { name: 'λ words', cls: 'q', about: 'The weight of the words, a number.', get: s => s.la }, L: { name: 'Loss words', cls: 'q', about: 'The mistake with words, a number.', get: s => s.lw }, b: { name: 'λ pictures', cls: 'k', about: 'The weight of the pictures, a number.', get: s => s.lb }, K: { name: 'Loss pictures', cls: 'k', about: 'The mistake with pictures, a number.', get: s => s.lp }, G: { name: 'Doorman', cls: 'k', about: 'A table with one row for each of three helpers.', get: s => s.G }, x: { name: 'Token', cls: 'q', about: 'One token, a word or a patch.', get: s => s.gx },
      A: { name: 'World', cls: 'q', about: 'How the state changes on its own.', get: s => s.Az }, z: { name: 'State', cls: 'q', about: 'The present moment as a vector.', get: s => s.zz }, B: { name: 'Effect', cls: 'k', about: 'What an action does to the state.', get: s => s.Ba }, u: { name: 'Action', cls: 'k', about: 'What you do, as a vector.', get: s => s.aa } },
    vary: ['la', 'lw', 'lb', 'lp', 'G', 'gx', 'Az', 'zz', 'Ba', 'aa'], blocks: ['times', 'add', 'sub', 'matmul', 'softmax', 'scale'],
    tasks: [
      { name: 'A fair total', say: 'Weigh each loss with its own λ, and add the two.', goal: s => s.la * s.lw + s.lb * s.lp, recipe: { p: ['times', 'a', 'L'], q: ['times', 'b', 'K'], y: ['add', 'p', 'q'], o: ['out', 'y'] }, remove: ['q'], done: 'One number for the whole training, and both tasks are heard.' },
    ] },
  code: s => `import numpy as np
from math import comb

# 1. who may look at whom? t = word, p = patch
kinds = "ttpppptt"
n = len(kinds)
mask = np.tril(np.ones((n, n), int))
block = np.cumsum([i == 0 or kinds[i] != "p" or kinds[i - 1] != "p" for i in range(n)])
same = block[:, None] == block[None, :]
mask[same] = 1                                                # patches of one photo see each other
for k, row in zip(kinds, mask):
    print(k, *("x" if v else "." for v in row))

# 2. tokens in one long sentence
per_picture, photos, film, speech = ${+s.fine || 256}, ${Math.round(within(s.pics, 0, 20))}, ${Math.round(within(s.secs, 0, 60))}, ${Math.round(within(s.talk, 0, 5))}
total = 60 + (photos + film) * per_picture + speech * 60 * 25
print("tokens:", total, "fits" if total <= 8192 else "too long")

# 3. vote over several tries
def vote(p, n):
    return sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
for p in sorted({0.4, 0.6, ${n2(within(s.p6, 0.3, 0.95))}}):
    print("one try %.2f, vote of 5: %.2f, of 21: %.2f" % (p, vote(p, 5), vote(p, 21)))

# 4. many clicks in a row, without and with a check
p, caught = ${n2(within(s.sure7, 0.8, 1))}, 0.8
checked = p / (1 - caught * (1 - p))
for clicks in (5, 20, 40):
    print("%2d clicks: %.0f%% without, %.0f%% with a check" % (clicks, 100 * p ** clicks, 100 * checked ** clicks))

# 5. learn a small world model from what was seen, then plan in it
rng = np.random.default_rng(0)
A, B = np.array([[0.9, 0.3], [-0.3, 0.9]]), np.array([[0.5, 0.0], [0.2, 1.0]])
Z, U = rng.normal(size=(200, 2)), rng.normal(size=(200, 2))
Znext = Z @ A.T + U @ B.T + 0.02 * rng.normal(size=(200, 2))
W = np.linalg.lstsq(np.hstack([Z, U]), Znext, rcond=None)[0].T
goal, z = np.array([1.0, -1.0]), np.array([-2.0, 1.0])
plans = rng.normal(size=(4000, 3, 2))                         # try 4000 plans of three actions in the dream
dream = np.repeat(z[None], len(plans), 0)
for t in range(3):
    dream = np.hstack([dream, plans[:, t]]) @ W.T
best = plans[np.linalg.norm(dream - goal, axis=1).argmin()]
for u in best:
    z = A @ z + B @ u
print("goal", goal, " reached", z.round(2))`,
  about: '<p>The topics follow the original: any to any models, one row of tokens for all kinds, mixing words with diffusion, balancing losses, experts, speech without a detour through text, reasoning with several tries, agents that use a screen, world models that guess pixels or ideas, planning, and exams for such models. The tug of war, the boat with its dream, the leaves, the game of clicking and the block builder are additions.</p>',
});
}
