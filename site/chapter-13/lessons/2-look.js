{
// A photo with two boats, used by several steps.
const SEA = Vision.sea(48, { boats: [{ x: 0.36, y: 0.76, s: 0.62 }, { x: 0.82, y: 0.68, s: 0.2, col: [0.85, 0.2, 0.45] }], sun: [0.78, 0.2, 0.09] }).rgb;
// Step 1: how many tokens a square photo gives.
const PATCH1 = 14, side1 = s => Math.round(within(s.size, 8, 48)), lines1 = (put, n) => Sig.make(n + 1, i => [put([i / n, 0]), put([i / n, 1]), put([0, i / n]), put([1, i / n])]).flat();
// Step 2: a hundred questions about fruit. Most bananas are yellow, so a lazy model answers without looking.
const ask2 = s => { const y = s.test === 'web' ? 0.9 : 0.5; return s.eyes === 'shut' ? y : 0.94; };
// Step 3: while it writes a word, the model looks at one part of the photo.
const WORDS3 = [['a', 0.5, 0.5, 0.6], ['boat', 0.39, 0.6, 0.17], ['with', 0.5, 0.55, 0.45], ['an', 0.47, 0.42, 0.25], ['orange', 0.47, 0.42, 0.12], ['sail', 0.45, 0.45, 0.13], ['on', 0.4, 0.8, 0.25], ['the', 0.5, 0.88, 0.35], ['sea', 0.55, 0.9, 0.2], ['under', 0.7, 0.45, 0.3], ['the', 0.75, 0.25, 0.22], ['sun', 0.78, 0.2, 0.09]], look3 = i => { const [, x, y, d] = WORDS3[i]; return Vision.make(16, (a, b) => Math.exp(-(((b + 0.5) / 16 - x) ** 2 + ((a + 0.5) / 16 - y) ** 2) / (2 * d * d))); };
// Step 4: the photo, squeezed into k by k cells and drawn again.
const squeeze4 = Stat.keep(k => SEA.map(A => Vision.make(48, (i, j) => { const a = Math.floor(i * k / 48), b = Math.floor(j * k / 48); let t = 0, n = 0; for (let p = Math.floor(a * 48 / k); p < (a + 1) * 48 / k; p++) for (let q = Math.floor(b * 48 / k); q < (b + 1) * 48 / k; q++) { t += A[Math.min(47, p)][Math.min(47, q)]; n++; } return t / n; }))), kept4 = k => { const B = squeeze4(k); let e = 0, v = 0; SEA.forEach((A, c) => { const m = Stat.mean(A.flat()); A.forEach((r, i) => r.forEach((x, j) => { e += (x - B[c][i][j]) ** 2; v += (x - m) ** 2; })); }); return Math.max(0, 1 - e / v); };
// Step 5: next word after "On the sea there is a", with and without the photo. The gate mixes the news in.
const NEXT5 = ['storm', 'ship', 'boat', 'bird'], OLD5 = [2.2, 1.6, 1, 0.4], NEWS5 = { trained: [-2.2, 0.5, 4, -1.5], fresh: [-3, -2.5, -1.5, 5.5] }, next5 = s => Learn.softmax(OLD5.map((v, i) => v + Math.tanh(within(s.gate, 0, 3)) * NEWS5[s.link][i]));
// Step 6: the parts of a model like LLaVA, in millions of numbers.
const PARTS6 = [['eye', 303, 'q'], ['bridge', 4.2, 'k'], ['language', 6700, 'v']], lose6 = s => s.free.split('').map(Number), pays6 = s => PARTS6.reduce((t, [, n], i) => t + (lose6(s)[i] ? n : 0), 0);
// Step 7: a receipt, twice as tall as wide, 600 by 1200 points, with letters 16 points high. A tile has 336 points.
const TILE7 = 336, cut7 = s => { const [c, r] = s.cut.split('x').map(Number), k = Math.min(c * TILE7 / 600, r * TILE7 / 1200); return { c, r, sharp: 16 * k, tokens: 576 * (c * r + (c * r > 1 ? 1 : 0)) }; };
// Step 8: the big boat's box, written with a limited number of steps along each side.
const BOX8 = Vision.hull({ x: 0.36, y: 0.76, s: 0.62 }).map(v => within(v, 0, 1)), snap8 = n => BOX8.map(v => Math.round(v * (n - 1)) / (n - 1));
// Step 9: a sheet with sixteen tiny signs. One of them is an arrow that points up.
const SIGNS9 = (() => { const r = Stat.rng(31), k = 'udlr'; return Sig.make(16, i => (i === 9 ? 'u' : 'dlr'[Math.floor(r() * 3)])); })(), SHEET9 = Vision.make(64, (i, j) => { const c = Math.floor(i / 16) * 4 + Math.floor(j / 16), y = i % 16 - 7.5, x = j % 16 - 7.5, [u, v] = { u: [x, -y], d: [x, y], l: [y, -x], r: [y, x] }[SIGNS9[c]]; return (Math.abs(u) < 1.2 && v > -5 && v < 2) || (v >= 1 && v < 5.5 && Math.abs(u) < (5.5 - v) * 0.85) ? 0 : 1; }), blur9 = Stat.keep((x, y, w, n) => Vision.make(n, (i, j) => { let t = 0, m = 0; const a0 = y + i * w / n, a1 = y + (i + 1) * w / n, b0 = x + j * w / n, b1 = x + (j + 1) * w / n; for (let p = Math.floor(a0); p < a1; p++) for (let q = Math.floor(b0); q < b1; q++) { const k = Math.max(0, Math.min(p + 1, a1) - Math.max(p, a0)) * Math.max(0, Math.min(q + 1, b1) - Math.max(q, b0)); t += k * SHEET9[Math.min(63, Math.max(0, p))][Math.min(63, Math.max(0, q))]; m += k; } return t / Math.max(1e-9, m); }));
const spot9 = s => [within(s.eye[0], 0, 1), within(s.eye[1], 0, 1)], has9 = s => { const [x, y] = spot9(s); return Math.floor(within(y * 4, 0, 3.99)) * 4 + Math.floor(within(x * 4, 0, 3.99)); };
// Step 10: three exams that a model with eyes can take.
const EXAMS10 = { match: ['Does it fit?', 'Compares whole arrows. Quick, good for search.', [0.95, 0.45, 0.05]], check: ['Look closely: true or false?', 'Reads word and picture together. Sees small lies.', [0.55, 0.92, 0.1]], write: ['Write the next word', 'Learns to talk about the picture.', [0.35, 0.7, 0.95]] }, SKILLS10 = ['find photos quickly', 'notice a wrong detail', 'answer in sentences'], skill10 = s => SKILLS10.map((_, i) => Math.max(0.03, ...Object.keys(EXAMS10).filter((k, j) => s.exams[j] === '1').map(k => EXAMS10[k][2][i])));

Kit.add({
  id: 'look', tab: 'Look and answer', title: 'A model that looks and answers',
  intro: 'A language model has read almost everything, but it has never seen anything. Now it gets eyes. The trick is surprisingly simple: turn the picture into something that looks like words, and slip it into the sentence. This lesson follows a photo on its way to the answer.',
  state: { size: 8, eyes: 'shut', test: 'web', now: 0, cells: 24, gate: 0, link: 'trained', free: '111', cut: '1x1', bins: 5, eye: [0.2, 0.2], zoom: 'no', exams: '100', X: [[1, 0.5], [0, 1], [-1, 0.5]], W: [[1, -0.5], [0.5, 1]], a0: 0.5, h: [1, 2], w3: [0.5, -1], b4: [0.12, 0.46, 0.33, 0.22], sc: 10 },
  steps: [
    { name: 'Cut it up', title: 'A picture is worth 576 words', ...DESK,
      text: 'The photo is cut into square <b>patches</b>. Each patch becomes a list of numbers, stands in line like a <b>word</b>, and the language model reads them all. More patches show finer details. But their number grows with the <b>square</b> of the side. Find the size that many models use.',
      draw: s => { const n = side1(s), put = onPhoto(0, 2.35, 4); return [photo('p', 0, 2.35, 4, SEA), segs('g', lines1(put, n), 'white', { w: n > 30 ? 0.7 : 1.2, alpha: 0.75 }), frame('f', [Math.floor(n * 0.4) / n, Math.floor(n * 0.45) / n, (Math.floor(n * 0.4) + 1) / n, (Math.floor(n * 0.45) + 1) / n], put, 'v', { w: 3.5 }), tag('t', 0, 0, 'pink: one patch, one token', { size: 13 })]; },
      rows: s => { const n = side1(s); return [['Photo', `${n * PATCH1} × ${n * PATCH1} pixels`], ['Patches', `${n} × ${n} = <b>${n * n}</b>`], ['As much as a text of', `about ${n2(n * n * 0.75, 0)} words`]]; }, worked: 'One patch is 14 × 14 pixels. Three words of English take about four tokens.',
      more: 'You know patches from <a href="../chapter-08/">chapter 8</a>. A photo of 336 × 336 pixels gives 24 × 24 = 576 of them. They go through a network for pictures and then through a small <b>projection</b>, which gives them the same size as word vectors. In the text there is a placeholder, and the patches take its place.',
      controls: [{ key: 'size', label: 'Patches along one side', min: 8, max: 48, step: 1 }], sweep: { key: 'size', path: [8, 20], ms: 4000 },
      try: { say: 'choose the size with exactly 576 patches.', show: { size: 24 }, ok: s => side1(s) === 24, won: 'One photo now takes as much room as a page of text.' } },
    { name: 'The lazy student', title: 'Yellow is always a good guess', ...DESK,
      text: '"What colour is the banana?" On photos from the web, it is yellow <b>nine times out of ten</b>. A model that never looks still gets a fine grade. So the makers of a famous test paired every photo with a similar one that has <b>another answer</b>. Compare open and shut eyes on both tests.',
      draw: s => { const y = s.test === 'web' ? 0.9 : 0.5, p = ask2(s), P = [0.6, 3.2, 0.8, 3.2]; return [...Sig.make(20, i => { const x = -3 + (i % 5) * 0.62, z = 3.9 - Math.floor(i / 5) * 0.85, yes = s.test === 'web' ? i % 10 !== 4 : i % 2 === 0; return path('b' + i, span(-1.1, 1.1, 10).map(t => [x + 0.27 * Math.sin(t), z + 0.3 - 0.27 * Math.cos(t) - 0.15]), yes ? 'k' : 'q', { w: 8 }); }), tag('t1', -1.75, 0.75, 'orange: yellow, blue: green', { size: 13 }), zero('z', P), ...bars('g', [p], P, 'v', { fill: 0.5 }), path('h', [inPane(P, 0, 0.5), inPane(P, 1, 0.5)], 'soft', { w: 1.6, dash: [5, 5] }), tag('v', 1.9, 0.8 + 3.2 * p + 0.25, pct(p, 0), { size: 15, col: 'v' }), tag('t2', 1.9, 0.4, 'right answers', { size: 13 })]; },
      rows: s => [['Gain from looking', pct(ask2({ ...s, eyes: 'open' }) - ask2({ ...s, eyes: 'shut' }), 0)]], worked: 'A made-up example. The model with open eyes is right 94% of the time.',
      more: 'The task is called <b>visual question answering</b>. The first big test had 614,000 questions. The second version, VQA v2, balanced the pairs in this way. The trap is an old one: a model learns whatever is enough for the grade. So always ask how well a model does that does not get to see the picture at all.',
      controls: [{ type: 'choice', key: 'test', label: 'Test', options: [['web', 'From the web'], ['fair', 'Balanced pairs']] }, { type: 'choice', key: 'eyes', label: 'Eyes', options: [['shut', 'Shut'], ['open', 'Open']] }],
      try: { say: 'choose the test on which guessing does not help, and pass it.', show: { test: 'fair', eyes: 'open' }, ok: s => s.test === 'fair' && s.eyes === 'open', won: 'Now a good grade really means that somebody looked.' } },
    { name: 'Word by word', title: 'It looks where it speaks', ...DESK,
      text: 'The model writes a sentence about the photo. Before <b>every word</b> it looks at the photo again and decides which patches matter now. The bright part is where it looks. Go through the sentence. Small words such as "the" have no place of their own.',
      draw: s => { const n = Math.round(within(s.now, 0, 11)), L = look3(n), k = [0, 6].flatMap(a => places(WORDS3.slice(a, a + 6).map(w => w[0]), 4.4, 1.6)); return [photo('p', 0, 2.75, 3.5, SEA), { ...heat('d', L.map(r => r.map(v => 0.72 * (1 - v))), [-1.75, 1.75, 1, 4.5], 'black') }, ...WORDS3.map(([t], i) => tag('w' + i, k[i].x, i < 6 ? 0.62 : 0.2, i <= n ? t : '…', { size: i === n ? 17 : 14, col: i === n ? 'k' : i < n ? 'ink' : 'soft' }))]; },
      rows: s => { const n = Math.round(within(s.now, 0, 11)); return [['Writes', `<b>${WORDS3[n][0]}</b>`]]; }, worked: 'Drawn by hand to show the idea.',
      more: 'Early models pressed the whole photo into <b>one</b> vector and then never looked again. In 2015, "Show, Attend and Tell" let the writer look back at a grid of 14 × 14 places. This is the attention you know from <a href="../attention/">transformers</a>: the word asks, the patches answer. The maps also help people to see why a model said something, although they are not a proof.',
      controls: [{ key: 'now', label: 'Word', min: 0, max: 11, step: 1, show: x => String(x + 1) }], sweep: { key: 'now', path: [0, 8], ms: 6500 },
      try: { say: 'find the word for which it looks up at the sun.', show: { now: 11 }, ok: s => Math.round(s.now) === 11, won: 'The last word. The eyes moved up just in time.' } },
    { name: 'Pack light', title: 'How few numbers will do?', ...DESK,
      text: 'All 576 patches in every question are <b>expensive</b>. So a small helper looks at the photo and writes a short <b>summary</b>: 256 tokens, or 64, or even 32. Make the summary shorter. What gets lost first?',
      draw: s => { const k = Math.round(within(s.cells, 3, 24)), P = [1, 3.2, 0.9, 3]; return [photo('p', -1.3, 2.4, 3.8, squeeze4(k)), zero('z', P), ...bars('b', [k * k / 576, (k * k / 576) ** 2], P, 'q', { tone: i => (i ? 'k' : 'q') }), tag('t1', 1.55, 0.6, 'tokens', { size: 13, col: 'q' }), tag('t2', 2.65, 0.6, 'work', { size: 13, col: 'k' })]; },
      rows: s => { const k = Math.round(within(s.cells, 3, 24)); return [['Tokens', `<b>${k * k}</b>`], ['Of the photo is left', kept4(k) * 100, { max: 100, col: 'q' }], ['Work among the patches', `${pct((k * k / 576) ** 2, 1)}`]]; }, worked: 'Here the summary is a coarser grid. Real helpers learn what to keep.',
      more: 'If every token looks at every other one, the work grows with the square: from 576 to 64 tokens there are 9 times fewer tokens, but 81 times fewer looks. <b>Flamingo</b> uses 64 learned questions that ask the photo for what matters (a Perceiver resampler). BLIP-2 uses 32, Qwen-VL 256. For reading small print, all of them can be too few.',
      controls: [{ key: 'cells', label: 'Cells along one side', min: 3, max: 24, step: 1 }], sweep: { key: 'cells', path: [24, 11], ms: 4500 },
      try: { say: 'use at most 64 tokens and keep more than 80% of the photo.', show: { cells: 8 }, ok: s => { const k = Math.round(within(s.cells, 3, 24)); return k * k <= 64 && kept4(k) > 0.8; }, won: 'The big shapes are still there. The little boat has nearly gone.' } },
    { name: 'A quiet start', title: 'Let the news in slowly', ...DESK,
      text: 'The language model can already talk. New wires from the eye could <b>ruin</b> that, because at first they carry only noise. So every new wire gets a <b>gate</b> that starts at 0. Nothing changes. As the wires learn, the gate opens. Try both kinds of wires.',
      draw: s => { const p = next5(s), P = [-3, 3, 0.9, 2.9], g = Math.tanh(within(s.gate, 0, 3)); return [tag('q', 0, 4.4, '"On the sea there is a …"', { size: 16, col: 'ink' }), zero('z', P), ...bars('b', p, P, 'q', { tone: i => (i === 2 ? 'k' : 'q') }), ...NEXT5.flatMap((w, i) => [word('w' + i, slot(P, i, 4)[0], 0.55, w, i === 2 ? 'k' : 'soft'), tag('v' + i, slot(P, i, 4)[0], 0.9 + 2.9 * p[i] + 0.22, pct(p[i], 0), { size: 13 })]), tag('g', 0, 0.05, `the gate is ${pct(g, 0)} open`, { size: 13 })]; },
      rows: s => [['"boat"', next5(s)[2] * 100, { max: 100, col: 'k' }]], worked: 'The photo shows a boat.',
      more: 'The gate is tanh(α), with α = 0 at the start. This comes from <b>Flamingo</b>, which kept a finished language model frozen and only trained the new wires. The same idea, start with zero effect, returns in LoRA and in ControlNet. After a few pictures with answers as examples, such a model can do a new task without any training.',
      controls: [{ key: 'gate', label: 'Gate α', min: 0, max: 3, step: 0.05 }, { type: 'choice', key: 'link', label: 'New wires', options: [['fresh', 'Still untrained'], ['trained', 'Trained']] }], sweep: { key: 'gate', path: [0, 0.4], ms: 4000 },
      try: { say: 'make the model say "boat" with more than 80%.', show: { gate: 2, link: 'trained' }, ok: s => next5(s)[2] > 0.8, won: 'With untrained wires the same gate would have made it talk nonsense.' } },
    { name: 'A thin bridge', title: 'Train the small part, keep the big ones', ...DESK, hint: '',
      text: 'An eye that can see and a language model that can talk already exist. What is missing is a <b>bridge</b>: one small table that turns picture vectors into word vectors. Choose which parts may <b>change</b>. Every number that changes costs memory and needs examples.',
      draw: s => { const on = lose6(s), X = [-2.2, 0, 2.2]; return [...PARTS6.flatMap(([t, n, c], i) => { const h = [0.8, 0.42, 1.35][i], w = [0.75, 0.38, 0.95][i]; return [area('b' + i, [[X[i] - w, 2.5 - h], [X[i] + w, 2.5 - h], [X[i] + w, 2.5 + h], [X[i] - w, 2.5 + h]], on[i] ? c : 'soft', { alpha: on[i] ? 2.6 : 0.7 }), word('t' + i, X[i], i === 1 ? 3.15 : 2.5, t, on[i] ? 'ink' : 'soft', { size: 15 }), tag('n' + i, X[i], 0.75, n < 1000 ? `${n} million` : `${n2(n / 1000, 1)} billion`, { size: 13 }), tag('f' + i, X[i], 0.35, on[i] ? 'learns' : 'frozen', { size: 13, col: on[i] ? c : 'soft' })]; }), arrow('a1', [-1.4, 2.5], [-0.45, 2.5], 'ink', '', { w: 3 }), arrow('a2', [0.42, 2.5], [1.2, 2.5], 'ink', '', { w: 3 })]; },
      rows: s => [['Numbers that change', `<b>${pays6(s) ? human(pays6(s) * 1e6) : 'none'}</b>`], ['Of the whole model', pct(pays6(s) / 7007.2, 2)]],
      more: 'This is <b>LLaVA</b>. First only the bridge is trained, on 595,000 pictures with captions. Then bridge and language model learn together from 158,000 examples of questions and answers. These were written by another language model that got only the captions and the positions of the things, not the pictures. The eye stays frozen the whole time.',
      controls: PARTS6.map(([t], i) => ({ type: 'choice', label: t[0].toUpperCase() + t.slice(1), options: [['0', 'Frozen'], ['1', 'Learns']], run: (s, v) => ({ free: s.free.split('').map((c, j) => (j === i ? v : c)).join('') }), now: s => s.free[i] })),
      try: { say: 'set it up for the first stage: only the bridge learns.', show: { free: '010' }, ok: s => s.free === '010', won: 'Less than one thousandth of the model has to learn, and it can see.' } },
    { name: 'Small print', title: 'Do not shrink the receipt', ...DESK,
      text: 'The eye takes squares of 336 × 336 pixels. A tall <b>receipt</b> pressed into one square becomes unreadable: letters need about <b>10 pixels</b> in height. So cut it into <b>tiles</b> and give each its own look, plus one small view of the whole. But tiles cost tokens, and the shape has to fit.',
      draw: s => { const { c, r, sharp } = cut7(s), H = 4, W = 2, x0 = -1.8, y0 = 2.4, k = Math.min(c / 1, r / 2), tw = W / k, w = tw * c, h = tw * r, cx = x0, cy = y0, L = Sig.make(13, i => i); return [slab('p', [cx - W / 2, cx + W / 2, cy - H / 2, cy + H / 2], 'soft', { alpha: 0.5 }), ...L.map(i => segs('l' + i, [[cx - 0.8, cy + 1.75 - i * 0.29], [cx - 0.8 + [0.9, 1.2, 0.7, 1][i % 4], cy + 1.75 - i * 0.29], [cx + 0.55, cy + 1.75 - i * 0.29], [cx + 0.8, cy + 1.75 - i * 0.29]], 'ink', { w: 3, alpha: sharp >= 10 ? 0.9 : 0.3 })), ...Sig.make(c * r, i => rim('t' + i, [cx - w / 2 + (i % c) * tw, cx - w / 2 + (i % c + 1) * tw, cy + h / 2 - (Math.floor(i / c) + 1) * tw, cy + h / 2 - Math.floor(i / c) * tw], 'k', { w: 2.6 })), tag('e', 1.9, 3.4, 'letter "e", as the eye gets it', { size: 13 }), photo('z', 1.9, 2, 2.1, (() => { const n = Math.max(2, Math.round(sharp)), big = Vision.make(48, (i, j) => { const y = i / 24 - 1, x = j / 24 - 1, q = Math.hypot(x, y); return (q < 0.85 && q > 0.5 && !(x > 0 && y > 0.1 && y < 0.42)) || (Math.abs(y) < 0.14 && Math.abs(x) < 0.7) ? 0.08 : 1; }); return Vision.make(n, (i, j) => { let t = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) t += big[Math.min(47, Math.floor((i + (a + 0.5) / 6) * 48 / n))][Math.min(47, Math.floor((j + (b + 0.5) / 6) * 48 / n))] / 36; return t; }); })())]; },
      rows: s => { const q = cut7(s); return [['Height of a letter', `${n2(q.sharp, 1)} pixels`], ['Readable', q.sharp >= 10 ? '<b>yes</b>' : 'no'], ['Tokens', String(q.tokens)]]; }, worked: 'The receipt has 600 × 1200 pixels. A letter on it is 16 pixels high.',
      more: 'This trick is known as <b>AnyRes</b>. Newer models such as Qwen2-VL and Pixtral take pictures in their own size and shape, without tiles, and give every patch a place in time, height and width. Models trained this way read invoices, forms and web pages directly, without a separate program for reading text.',
      controls: [{ type: 'choice', key: 'cut', label: 'Tiles, across × down', options: [['1x1', '1 × 1'], ['2x1', '2 × 1'], ['1x2', '1 × 2'], ['2x2', '2 × 2'], ['2x4', '2 × 4'], ['3x6', '3 × 6']] }],
      try: { say: 'make it readable with as few tokens as possible.', show: { cut: '2x4' }, ok: s => { const q = cut7(s); return q.sharp >= 10 && q.tokens < 6000; }, won: 'The tiles have the same shape as the paper, so nothing is wasted.' } },
    { name: 'Point at it', title: 'A box made of four words', ...DESK,
      text: '"Where is the boat?" The model can only write words. So the picture gets a ruler, and the answer is four <b>numbers on that ruler</b>: left, top, right, bottom. The true box is blue, the written one orange. How many marks does the ruler need?',
      draw: s => { const n = Math.round(within(s.bins, 4, 60)), put = onPhoto(0, 2.45, 4.2), b = snap8(n); return [photo('p', 0, 2.45, 4.2, SEA), ...(n <= 30 ? [segs('g', Sig.make(n, i => [put([i / (n - 1), 0]), put([i / (n - 1), 1]), put([0, i / (n - 1)]), put([1, i / (n - 1)])]).flat(), 'white', { w: 0.8, alpha: 0.55 })] : []), frame('t', BOX8, put, 'q', { w: 3.4 }), frame('b', b, put, 'k', { w: 3.4 })]; },
      rows: s => { const n = Math.round(within(s.bins, 4, 60)), b = snap8(n); return [['It writes', b.map(v => `⟨${Math.round(v * (n - 1))}⟩`).join(' ')], ['Overlap with the true box', Vision.iou(b, BOX8) * 100, { max: 100, col: 'k' }]]; },
      more: 'Real models use about 1000 marks along each side. Then the error is at most one two-thousandth of the picture, less than a pixel on most screens. Tests such as <b>RefCOCO</b> give a sentence, "the man in the red shirt", and ask for the box. Connecting words with places like this is called <b>grounding</b>. It also lets a model press buttons on a screen.',
      controls: [{ key: 'bins', label: 'Marks on the ruler', min: 4, max: 60, step: 1 }], sweep: { key: 'bins', path: [4, 14], ms: 4500 },
      try: { say: 'reach an overlap of at least 96%.', show: { bins: 60 }, ok: s => Vision.iou(snap8(Math.round(within(s.bins, 4, 60))), BOX8) >= 0.96, won: 'Four numbers in a sentence, and it can point.' } },
    { name: 'Look again', title: 'Lean in where it matters', ...DESK, hint: 'Drag the circled point.',
      text: 'One of these sixteen tiny arrows points <b>up</b>. At first glance they are all smudges. Instead of paying for a sharp view of everything, <b>zoom in</b> on one spot and look again. Move the window and find the arrow.',
      draw: s => { const [x, y] = spot9(s), put = onPhoto(-1.55, 2.4, 3.4), w = 16, c = has9(s), a = (c % 4) * 16, b = Math.floor(c / 4) * 16; return [photo('p', -1.55, 2.4, 3.4, blur9(0, 0, 64, 16)), rim('pr', [-3.25, 0.15, 0.7, 4.1]), frame('f', [a / 64, b / 64, (a + w) / 64, (b + w) / 64], put, 'k', { w: 3.5 }), dots('d', [put([x, y])], 'k', { size: 6, grab: 'eye' }), ...(s.zoom === 'yes' ? [photo('z', 2.05, 2.4, 2.2, blur9(a, b, 16, 16)), rim('zr', [0.95, 3.15, 1.3, 3.5], 'k', { w: 2.6 })] : [rim('zr', [0.95, 3.15, 1.3, 3.5]), tag('zt', 2.05, 2.4, 'no second look', { size: 14 })])]; },
      drag: (s, k, p) => ({ eye: [+within((p[0] + 3.25) / 3.4, 0, 0.99).toFixed(2), +within((4.1 - p[1]) / 3.4, 0, 0.99).toFixed(2)] }),
      rows: s => [['Pixels used', s.zoom === 'yes' ? '256 + 256 = <b>512</b>' : '256'], ['A sharp view of all', '4096'], ['In the window', s.zoom === 'yes' ? { u: '<b>up</b>', d: 'down', l: 'left', r: 'right' }[SIGNS9[has9(s)]] : 'a smudge']],
      more: 'Classic models look <b>once</b> and then only talk. Newer ones can cut out a part, enlarge it, turn it, and feed it back as new tokens while they think. You do the same with a timetable: first find the line, then lean in, then check once more.',
      controls: [{ type: 'choice', key: 'zoom', label: 'Second look', options: [['no', 'No'], ['yes', 'Yes']] }],
      try: { say: 'find the arrow that points up.', show: { zoom: 'yes', eye: [0.37, 0.62] }, ok: s => s.zoom === 'yes' && has9(s) === 9, won: 'Two looks of 256 pixels each. A sharp view of everything would have cost eight times as much.' } },
    { name: 'Three exams', title: 'You get what you test', ...DESK,
      text: 'How a model is <b>trained</b> decides what it can do. One exam asks whether a photo and a sentence roughly fit. A second one asks for small lies. A third one lets the model write. Switch exams on and see which skills grow.',
      draw: s => { const v = skill10(s); return SKILLS10.flatMap((t, i) => { const y = 3.9 - i * 1.25; return [tag('t' + i, -3.1, y, t, { size: 16, align: 'left', col: 'ink' }), slab('b' + i, [-3.1, -3.1 + 5.6 * v[i], y - 0.55, y - 0.27], ['q', 'k', 'v'][i], { alpha: 3 }), rim('r' + i, [-3.1, 2.5, y - 0.55, y - 0.27])]; }); },
      rows: s => [['Exams per training step', String(s.exams.split('').filter(c => c === '1').length)]], worked: 'Rough picture of the strengths, not measured values.',
      more: 'The three are called <b>contrastive loss</b>, <b>matching loss</b> and <b>language modelling loss</b>. BLIP uses all three, CoCa the first and the last. Comparing finished arrows is the quickest, because millions of photos can be worked out in advance. Reading both together is more exact but has to be done anew for each pair.',
      controls: Object.values(EXAMS10).map(([t], i) => ({ type: 'choice', label: t, options: [['0', 'Off'], ['1', 'On']], run: (s, v) => ({ exams: s.exams.split('').map((c, j) => (j === i ? v : c)).join('') }), now: s => s.exams[i] })),
      try: { say: 'bring all three skills above 90%.', show: { exams: '111' }, ok: s => skill10(s).every(v => v > 0.9), won: 'It costs three times the work. That is why such models are trained in stages.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>How few looks do you need?</h2><p>A picture hides behind 64 tiles. <b>Tap a tile</b> to pay one token and see it. When you think you know the picture, choose its name. How few tokens do you need, and which tiles tell you the most?</p><div class="pick"><span>It is a</span><div id="names13"></div></div><p><button id="new13" class="solid">New picture</button> <button id="hint13" class="quiet">Where would you look?</button></p><div id="state13" style="margin-top:14px"></div><p id="told13" aria-live="polite"></p></div>
      <div><canvas id="tiles13" style="aspect-ratio:1;max-width:460px;margin:auto;cursor:pointer" role="img" aria-label="A picture behind 8 by 8 tiles. Tap a tile to uncover it"></canvas></div></div>`,
    mount() {
      const E = easel($('tiles13')), all = Object.keys(Multi.THINGS), N = 24; let me = all[Math.floor(Math.random() * all.length)], open = new Set(), done = false, tip = -1, games = 0, paid = 0, note = 'Tap a tile to begin.';
      const cell = (k, t) => { const A = Multi.thing(k, N); return Sig.make(9, i => A[Math.floor(t / 8) * 3 + Math.floor(i / 3)][(t % 8) * 3 + i % 3] > 0.4 ? 1 : 0); }, still = () => all.filter(k => [...open].every(t => cell(k, t).join() === cell(me, t).join()));
      function draw() { const [W, H] = E.begin(); if (!W) return; const c = E.c, w = W / 8; for (let t = 0; t < 64; t++) { const x = (t % 8) * w, y = Math.floor(t / 8) * w; if (open.has(t) || done) { cell(me, t).forEach((v, i) => { c.globalAlpha = open.has(t) ? 1 : 0.35; c.fillStyle = v ? E.hue('ink') : E.hue('soft'); if (!v) c.globalAlpha *= 0.12; c.fillRect(x + (i % 3) * w / 3, y + Math.floor(i / 3) * w / 3, w / 3 + 0.5, w / 3 + 0.5); }); c.globalAlpha = 1; } else { c.fillStyle = E.hue(t === tip ? 'k' : 'q'); c.globalAlpha = t === tip ? 0.8 : 0.28; c.fillRect(x + 1.5, y + 1.5, w - 3, w - 3); c.globalAlpha = 1; } } }
      const tell = () => { $('names13').innerHTML = all.map(k => `<button data-k="${k}">${k}</button>`).join(''); $('state13').innerHTML = `<div class="row"><span>Tokens used</span><span class="bar"><b style="left:0;width:${open.size / 64 * 100}%;background:var(--k)"></b></span><span>${open.size} of 64</span></div>`; $('told13').textContent = note; draw(); };
      $('tiles13').onpointerdown = e => { if (done) return; const [x, y] = E.at(e), t = within(Math.floor(y * 8), 0, 7) * 8 + within(Math.floor(x * 8), 0, 7); open.add(t); tip = -1; const n = still().length; note = n === 1 ? 'You have seen enough. Only one name still fits.' : `${n} of the ${all.length} names still fit what you have seen.`; tell(); };
      $('names13').onclick = e => { const b = e.target.closest('button'); if (!b || done) return; if (b.dataset.k === me) { done = true; games++; paid += open.size; note = `Yes, a ${me}, with ${open.size} ${open.size === 1 ? 'token' : 'tokens'}. Your average over ${games} ${games === 1 ? 'picture' : 'pictures'}: ${n2(paid / games, 1)}. Seeing everything costs 64.`; } else { open.add([...Array(64).keys()].filter(t => !open.has(t))[Math.floor(Math.random() * (64 - open.size))] ?? 0); note = `No, it is not a ${b.dataset.k}. One more tile was opened for you.`; } tell(); };
      $('new13').onclick = () => { me = all[Math.floor(Math.random() * all.length)]; open = new Set(); done = false; tip = -1; note = 'A new picture. Tap a tile.'; tell(); };
      $('hint13').onclick = () => { if (done) return; const L = still(); if (L.length < 2) { note = 'No more looks needed. Only one name fits.'; return tell(); } let best = -1; for (let t = 0; t < 64; t++) if (!open.has(t)) { const c = {}; L.forEach(k => { const q = cell(k, t).join(); c[q] = (c[q] || 0) + 1; }); const h = -Object.values(c).reduce((a, v) => a + v / L.length * Math.log2(v / L.length), 0); if (h > best) { best = h; tip = t; } } note = `The orange tile splits the ${L.length} names that are left best. It is worth ${n2(best, 1)} bits.`; tell(); };
      tell(); return () => { if ($('tiles13')) draw(); };
    } },
  builder: {
    inputs: { X: { name: 'Patches', cls: 'q', about: 'Three patches, each described by two numbers.', get: s => s.X }, W: { name: 'Bridge', cls: 'k', about: 'The small table that turns picture vectors into word vectors.', get: s => s.W }, h: { name: 'Old thought', cls: 'v', about: 'What the language model thinks without the photo.', get: s => s.h }, p: { name: 'Seen', cls: 'q', about: 'What the new wires bring from the photo.', get: s => s.w3 }, g: { name: 'Gate', cls: 'k', about: 'How far the gate is open, a number.', get: s => s.a0 }, b: { name: 'Box', cls: 'q', about: 'Left, top, right and bottom, between 0 and 1.', get: s => s.b4 }, n: { name: 'Marks', about: 'How many marks the ruler has, minus one.', get: s => s.sc } },
    vary: ['X', 'W', 'h', 'w3', 'a0', 'b4', 'sc'], blocks: ['matmul', 'scale', 'add', 'round', 'transpose', 'over'],
    tasks: [
      { name: 'Over the bridge', say: 'Send all three patches over the bridge.', goal: s => M.mul(s.X, s.W), recipe: { m: ['matmul', 'X', 'W'], o: ['out', 'm'] }, remove: ['m'], done: 'Three patches went in and three "words" came out. That is all that LLaVA adds between eye and language.' },
      { name: 'A gate that starts closed', say: 'Scale what was seen with the gate, and add it to the old thought.', goal: s => V.add(s.h, V.scale(s.a0, s.w3)), recipe: { m: ['scale', 'g', 'p'], a: ['add', 'h', 'm'], o: ['out', 'a'] }, remove: ['m'], done: 'With the gate at 0 the language model is exactly what it was before.' },
      { name: 'A box in words', say: 'Stretch the box to the ruler, round to the nearest marks, and shrink it back.', goal: s => s.b4.map(v => Math.round(v * s.sc) / s.sc), recipe: { a: ['scale', 'n', 'b'], r: ['round', 'a'], i: ['over', 'n'], z: ['scale', 'i', 'r'], o: ['out', 'z'] }, remove: ['r'], done: 'The rounded numbers can be written as tokens. This is how a language model points at things.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)

# 1. a photo becomes a row of tokens
side, patch = ${side1(s)} * 14, 14
image = rng.random((side, side, 3))
n = side // patch
patches = image.reshape(n, patch, n, patch, 3).swapaxes(1, 2).reshape(n * n, -1)
print("patches:", patches.shape)

# 2. a bridge gives them the size of word vectors, and they take their place in the sentence
d = 32
bridge = 0.02 * rng.normal(size=(patches.shape[1], d))
words = rng.normal(size=(6, d))                              # "what is in the picture ?"
sentence = np.vstack([words[:2], patches @ bridge, words[2:]])
print("tokens in the sentence:", len(sentence))

# 3. a few learned questions summarise all patches
def attend(q, kv):
    z = q @ kv.T / np.sqrt(q.shape[1])
    w = np.exp(z - z.max(1, keepdims=True))
    return w / w.sum(1, keepdims=True) @ kv
summary = attend(rng.normal(size=(64, d)), patches @ bridge)
print("after the summary:", summary.shape, " looks saved: %.0f times" % (len(patches) ** 2 / 64 ** 2))

# 4. a gate that starts closed changes nothing
old = rng.normal(size=d)
for alpha in sorted({0.0, ${n2(within(s.gate, 0, 3))}}):
    new = old + np.tanh(alpha) * summary.mean(0)
    print("alpha %.2f: changed by %.3f" % (alpha, np.linalg.norm(new - old)))

# 5. a box, written with few or many marks
box = np.array([${BOX8.map(v => n2(v, 4)).join(', ')}])
for marks in sorted({5, ${Math.round(within(s.bins, 4, 60))}, 100, 1000}):
    back = np.round(box * (marks - 1)) / (marks - 1)
    print("%4d marks: at most %.4f off" % (marks, np.abs(back - box).max()))`,
  about: '<p>The topics follow the original: visual question answering, captions with attention, tokens from patches, the Flamingo gate and its summary, LLaVA and its two stages, tiles for large pictures, boxes made of tokens, reading without a separate text reader, the three training losses, and thinking with pictures. The banana, the receipt, the sixteen arrows, the game with the tiles and the block builder are additions.</p>',
});
}
