{
const hear = x => Sig.play(x), HALF = [-3.4, 3.4, 0.5, 4.4];
// How far each 20 ms piece of a recording is from a list of steady sounds, on 12 of the 13 shape numbers.
const shape = x => Aud.shapes(x).map(c => c.slice(1)), typical = Stat.keep((k, pitch) => { const C = shape(Aud.say([[k, 0.3]], { pitch })).slice(5, -4); return C[0].map((_, i) => Stat.mean(C.map(c => c[i]))); }), farOff = (a, b) => a.reduce((t, v, i) => t + (v - b[i]) ** 2, 0);
// Step 1: which letters stand for which sounds.
const SPELT = { mama: { say: ['m', 'a', 'm', 'a'], parts: [['m', ['m']], ['a', ['ah']], ['m', ['m']], ['a', ['ah']]] }, show: { say: ['S', ['o', 0.2], ['u', 0.12]], parts: [['sh', ['sh']], ['ow', ['oh']]] }, easy: { say: [['i', 0.2], 'z', ['i', 0.22]], parts: [['ea', ['ee']], ['s', ['z']], ['y', ['ee']]] }, box: { say: ['b', ['a', 0.18], 'k', 's'], parts: [['b', ['b']], ['o', ['ah']], ['x', ['k', 's']]] } };
// Step 2: "money" in 20 ms pieces and how well each piece fits each of its four sounds.
const MONEY = Aud.say([['m', 0.13], ['a', 0.2], ['n', 0.14], ['i', 0.29]]), FIT2 = shape(MONEY).map(c => ['m', 'a', 'n', 'i'].map(k => -farOff(c, typical(k, 120)))), N2 = FIT2.length, BEST2 = Aud.cut(FIT2).starts, FILM2 = Aud.look(MONEY, { ear: true, rows: 36 }), borders = s => [s.b1, s.b2, s.b3].map(v => within(v, 3, 97)).sort((a, b) => a - b), partOf = (t, C) => C.filter(c => t >= c).length, agree = s => { const C = borders(s).map(v => Math.round(v / 100 * N2)); return Stat.mean(FIT2.map((_, t) => +(partOf(t, C) === partOf(t, BEST2.slice(1))))) * 100; };
const LETTERS3 = '-helo';
const table4 = Stat.keep((word, T) => { const abc = ['-', ...new Set(word)].join(''); return Aud.ways(Sig.make(T, () => Array(abc.length).fill(1)), abc, word); });
// Step 5: two moments, each with chance p for "a" and 1 − p for nothing.
const both5 = s => { const p = within(s.pa, 0, 1); return { p, a: 1 - (1 - p) ** 2, none: (1 - p) ** 2, greedy: p > 0.5 ? 'a' : '', best: 1 - (1 - p) ** 2 > 0.5 ? 'a' : '' }; };
// Step 6: made-up logarithms. How well the sentence fits the sound, and how likely it is as English.
const SAID6 = [['wreck a nice beach', -4.6, -14], ['recognise speech', -5, -6], ['recognise peach', -5.3, -11], ['thank you', -13, -2]], total6 = s => SAID6.map(([, a, l]) => a + s.lam * l), top6 = s => { const T = total6(s); return T.indexOf(Math.max(...T)); };
// Step 7: "yo-yo", with each piece compared to a typical sound.
const YOYO = Aud.say([['y', 0.12], ['o', 0.24], ['y', 0.12], ['o', 0.28]]), SHAPE7 = shape(YOYO), FILM7 = Aud.look(YOYO, { ear: true, rows: 30 }), MID7 = SHAPE7.length * 0.47, look7 = Stat.keep((k, sharp, place) => { const want = typical(k, 120); return Learn.softmax(SHAPE7.map((c, t) => -sharp * farOff(c, want) - (place === 'yes' && t < MID7 ? 12 : 0))); }), late7 = s => look7(s.look, s.sharp, s.place).reduce((t, v, i) => t + (i >= MID7 ? v : 0), 0);
// Step 8: a walk of listening (one or four moments) and writing.
const go8 = walk => { let t = 0, w = 0; const pts = [[0, 0]]; for (const c of walk) { if (c === 'w') w++; else t += +c; pts.push([t, w]); } return { t, w, pts, n: walk.length }; }, move8 = c => s => { const { t, w } = go8(s.walk); return (c === 'w' ? w < 3 : t + +c <= 8) ? { walk: s.walk + c } : null; };
// Step 9: "easy" with a hole, and four pieces of the same size that could fill it.
const EASY9 = Aud.say([['i', 0.24], ['z', 0.16], ['i', 0.26]]), FILM9 = Aud.look(EASY9, { ear: true, rows: 36, top: 7600 }), HOLE = [24, 38], fromWord = l => Aud.look(Aud.say(l), { ear: true, rows: 36, top: 7600 }).map(r => r.slice(10, 24)), PIECES9 = { A: fromWord([['a', 0.4]]), B: fromWord([['S', 0.4]]), C: FILM9.map(r => r.slice(...HOLE)), D: fromWord([['u', 0.4]]) };
// Step 10: which of 16 moments each moment may look at. One moment is 40 milliseconds.
const sees10 = (i, j, s) => { const c = Math.max(1, Math.round(s.chunk)), block = Math.floor(i / c) * c; return j < block + c && j >= block - Math.round(s.past); }, seen10 = s => { let n = 0; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) n += sees10(i, j, s); return n; };
// Step 11: strips that hide parts of a picture. Two in time and two in pitch, at places drawn from the seed.
const SHOW11 = Aud.say([['S', 0.16], ['o', 0.2], ['u', 0.1], ['_', 0.05], ['m', 0.09], ['i', 0.26]]), FILM11 = Aud.look(SHOW11, { ear: true, rows: 40, top: 7600 }), strips = Stat.keep((seed, wide, tall) => { const r = Stat.rng(seed * 7 + 3), T = FILM11[0].length, at = (n, w) => Math.floor(r() * (n - w)), a = [at(T / 2, wide), Math.floor(T / 2) + at(T / 2, wide)], b = [at(20, tall), 20 + at(20, tall)]; return FILM11.map((_, i) => Sig.make(T, t => a.some(x => t >= x && t < x + wide) || b.some(y => i >= y && i < y + tall))); }), hidden11 = s => Stat.mean(strips(s.seed, s.wide, s.tall).flat().map(Number)) * 100;
// Step 12: what was said and four attempts to write it down. pairs lines them up with the fewest changes.
const SAID12 = 'turn on the light', HEARD12 = ['turn on the light', 'turn on the right light', 'turn the light', 'turnip on delight', 'to earn on the lie to night'], pairs = Stat.keep(i => { const A = SAID12.split(' '), B = HEARD12[i].split(' '); return Lang.editWay(A, B).map(([a, b, k]) => [k === 'add' ? '' : A[a - 1], k === 'drop' ? '' : B[b - 1], { keep: '', swap: 'wrong', drop: 'missing', add: 'extra' }[k]]); }), slips12 = s => pairs(+s.guess).filter(p => p[2]).length;

Kit.add({
  id: 'text', tab: 'Sound to text', title: 'From sound to text',
  intro: 'A recording has about a hundred little pieces per second, and nobody marks where one letter ends and the next begins. In this lesson you see how a program still finds the words, why it needs a sign for "nothing new", and how to count its mistakes.',
  state: { word: 'mama', b1: 25, b2: 50, b3: 75, way: 'hheelloo', target: 'cat', moments: 6, pa: 0.2, lam: 0, look: 'y', sharp: 0.02, place: 'no', walk: '', pick: '', chunk: 16, past: 0, tall: 4, wide: 4, seed: 1, guess: '0', slips: [2, 1, 1], sound: [3, 2, 1], lang: [1, 3, 2], q: [1, 2], keys: [[2, 1], [0, 2], [1, -1]], vals: [1, 4, 2] },
  steps: [
    { name: 'Letters are not sounds', title: 'What do we want to find?', ...DESK,
      text: 'Above you see the <b>letters</b> of a word, below the <b>sounds</b> you really make. They do not match one to one. Two letters can be one sound, as in "show". A program can look for sounds and use a dictionary, or learn the letters <b>directly</b>. Newer ones mostly do the second.',
      draw: s => { const W = SPELT[s.word], n = W.parts.length, m = W.parts.reduce((t, p) => t + p[1].length, 0), X = (i, k) => (i - (k - 1) / 2) * 1.35; let j = 0; return [tag('a', -3.3, 4.55, 'letters', { align: 'left' }), tag('b', -3.3, 0.35, 'sounds', { align: 'left' }), ...W.parts.flatMap(([l, S], i) => [...chip('l' + i, X(i, n), 3.6, l, 'q', { w: 1, h: 0.85, size: 22 }), ...S.flatMap(p => { const k = j++; return [path('w' + k, [[X(i, n), 3.12], [X(k, m), 1.75]], 'soft', { w: 2 }), ...chip('s' + k, X(k, m), 1.3, p, 'k', { w: 1, h: 0.85, size: 20 })]; })])]; },
      rows: s => { const P = SPELT[s.word].parts; return [['Letters', P.reduce((t, p) => t + p[0].length, 0), { max: 5, col: 'q' }], ['Sounds', P.reduce((t, p) => t + p[1].length, 0), { max: 5, col: 'k' }]]; },
      more: 'A sound that can change the meaning of a word is a <b>phoneme</b>. English has about 44 of them, but only 26 letters. The "ow" of "show" is one phoneme, although the mouth moves while you say it. Modern systems often write <b>word pieces</b>, as language models do.',
      controls: [{ type: 'choice', key: 'word', label: 'Word', options: Object.keys(SPELT).map(k => [k, k]) }, listen(s => hear(Aud.say(SPELT[s.word].say.map(p => (Array.isArray(p) ? p : [p])))))],
      try: { say: 'find the word with more sounds than letters.', show: { word: 'box' }, ok: s => s.word === 'box', won: 'The x stands for two sounds, "k" and "s".' } },
    { name: 'Cut the word', title: 'Where does each sound begin?', ...DESK, hint: 'Drag the pink dots.',
      text: 'This is the word "money", four sounds. Where are the borders? Drag them. Each part should look <b>the same inside</b>. Older programs did exactly this. They compared every piece with a typical "m", "ah", "n" and "ee". Then they took the cut that fits best, always <b>in order</b>.',
      drag: (s, key, p) => { const i = ['c0', 'c1', 'c2'].indexOf(key); if (i < 0) return null; const B = borders(s); B[i] = within(Math.round((p[0] + 3.4) / 6.8 * 100), i ? B[i - 1] + 2 : 3, i < 2 ? B[i + 1] - 2 : 97); return { b1: B[0], b2: B[1], b3: B[2] }; },
      draw: s => { const B = borders(s), X = v => -3.4 + 6.8 * v / 100, E = [0, ...B, 100]; return [heat('h', FILM2, [-3.4, 3.4, 1, 4.4], 'q'), rim('r', [-3.4, 3.4, 1, 4.4]), segs('l', B.flatMap(v => [[X(v), 0.75], [X(v), 4.4]]), 'v', { w: 3 }), ...B.map((v, i) => dots('d' + i, [[X(v), 0.75]], 'v', { size: 8, grab: 'c' + i })), ...['m', 'ah', 'n', 'ee'].map((t, i) => tag('t' + i, (X(E[i]) + X(E[i + 1])) / 2, 4.7, t, { size: 17, col: 'k' }))]; },
      rows: s => [['Same as the program', agree(s), { max: 100, col: 'v' }]], worked: 'In percent of all pieces.',
      more: 'The model behind this is the <b>hidden Markov model</b> from <a href="../chapter-05/">chapter 5</a>: stay in a sound or move on to the next. The best cut is found with the <b>Viterbi</b> algorithm. It never tries all cuts one by one. For every piece and every sound it only remembers the best way to get there.',
      controls: [{ key: 'b1', label: 'First border', min: 3, max: 97, step: 1, show: x => `${x}%` }, { key: 'b2', label: 'Second', min: 3, max: 97, step: 1, show: x => `${x}%` }, { key: 'b3', label: 'Third', min: 3, max: 97, step: 1, show: x => `${x}%` }, listen(() => hear(MONEY))],
      try: { say: 'find a cut that agrees with the program for 92 percent or more.', show: { b1: Math.round(BEST2[1] / N2 * 100), b2: Math.round(BEST2[2] / N2 * 100), b3: Math.round(BEST2[3] / N2 * 100) }, ok: s => agree(s) >= 92, won: 'You did by eye what the program does with numbers.' } },
    { name: 'A sign for nothing new', title: 'Write a letter at every moment', mode: 'grid', hint: 'Tap a box to change its letter.',
      text: 'Cutting by hand is too much work for millions of recordings. Here is a clever way around it. The program writes one sign for <b>every moment</b>. Then two rules tidy up: <b>repeated</b> signs become one, and after that the <b>dashes</b> are removed. A dash means "nothing new here".',
      table: s => ({ w: 8.6, h: 4.7, items: [note('n1', 0.2, 0, 'one sign for each moment', { w: 8.2, h: 0.7 }), ...[...s.way].map((c, i) => ({ id: 'c' + i, i, x: 0.3 + i, y: 0.8, w: 0.94, h: 0.94, text: c, tap: true, tone: c === '-' ? '' : 'q', dim: i > 0 && c === s.way[i - 1], say: `Moment ${i + 1}: ${c === '-' ? 'nothing new' : c}` })), note('n2', 0.2, 2.35, 'after tidying up', { w: 8.2, h: 0.7 }), { id: 'out', x: 1.8, y: 3.15, w: 5, h: 1.15, text: Aud.tidy(s.way) || ' ', tone: 'k' }] }),
      tap: (s, c) => ({ way: [...s.way].map((x, i) => (i === c.i ? LETTERS3[(LETTERS3.indexOf(x) + 1) % 5] : x)).join('') }),
      rows: s => [['Moments', String(s.way.length)], ['Letters left', String(Aud.tidy(s.way).length)]], worked: 'Pale boxes repeat the sign before them, so they do not count.',
      more: 'This is <b>CTC</b>, connectionist temporal classification. The dash is called the <b>blank</b>. It has two jobs: it fills pauses, and it keeps double letters apart. Without it, "hello" could never be written with two l.',
      controls: [{ type: 'button', label: 'All dashes', run: () => ({ way: '--------' }) }],
      try: { say: 'make the result "hello", with two l.', show: { way: 'hhel-loo' }, ok: s => Aud.tidy(s.way) === 'hello', won: 'The dash between the two l keeps them apart.' } },
    { name: 'Count all the ways', title: 'Many ways lead to the same word', mode: 'grid',
      text: 'Which row of signs should the program learn for "cat"? <b>Any</b> that tidies up to "cat". There are many. Each box counts the ways to be at that sign at that moment. It adds up only the boxes from <b>one moment earlier</b>. So the whole table is quick to fill, and the last two orange boxes give the answer.',
      table: s => { const T = Math.round(within(s.moments, 3, 8)), { L, A } = table4(s.target, T), n = L.length; return { w: Math.max(6, T) + 1.2, h: n * 0.8 + 0.8, items: [...Sig.make(T, t => note('m' + t, 1.1 + t, 0, String(t + 1), { w: 0.94, h: 0.7 })), ...L.flatMap((c, i) => [note('l' + i, 0.1, 0.75 + i * 0.8, c, { w: 0.9, h: 0.74, tone: c === '-' ? '' : 'q' }), ...Sig.make(T, t => ({ id: `c${i}_${t}`, x: 1.1 + t, y: 0.75 + i * 0.8, w: 0.94, h: 0.74, text: String(A[t][i]), dim: !A[t][i], tone: t === T - 1 && i >= n - 2 ? 'k' : '' }))])] }; },
      rows: s => { const T = Math.round(within(s.moments, 3, 8)), k = new Set(s.target).size + 1; return [['Ways to write it', `<b>${many(table4(s.target, T).total)}</b>`], ['All possible rows', many(k ** T)]]; }, worked: 'From left to right are the moments, from top to bottom the signs in order.',
      more: 'In training the boxes hold <b>chances</b> instead of ones. The sum is then the chance of the word over all ways, and the program learns to make it larger. This is the <b>forward algorithm</b>. The same letter twice needs a dash in between, so "see" allows fewer ways than "cat".',
      controls: [{ type: 'choice', key: 'target', label: 'Word', options: [['go', 'go'], ['cat', 'cat'], ['see', 'see']] }, { key: 'moments', label: 'Moments', min: 3, max: 8, step: 1 }], sweep: { key: 'moments', path: [3, 8], ms: 5000, whole: true },
      try: { say: 'find the shortest recording in which "see" still fits, in just one way.', show: { target: 'see', moments: 4 }, ok: s => s.target === 'see' && Math.round(s.moments) === 4, won: 'Four moments: s, e, dash, e. In three moments there is no room for the dash.' } },
    { name: 'Greedy or careful', title: 'The best signs can give the wrong word', ...DESK,
      text: 'Two moments. At each one the program is unsure: "a" or nothing. The <b>quick</b> way is to take the more likely sign each time. But three different ways lead to the word "a": first, second, or both. Their chances <b>add up</b>. The orange area is all of them together.',
      draw: s => { const { p } = both5(s), x0 = -1.9, y0 = 0.6, L = 3.8, x = x0 + L * p, y = y0 + L * p, cell = (id, a, b, c, d, col, t) => [area(id, [[a, c], [b, c], [b, d], [a, d]], col, { alpha: 1.6 }), tag(id + 't', (a + b) / 2, (c + d) / 2, t, { col: 'ink', size: 15, alpha: Math.min(b - a, d - c) > 0.5 ? 1 : 0.011 })]; return [...cell('aa', x0, x, y0, y, 'k', 'a a'), ...cell('an', x0, x, y, y0 + L, 'k', 'a −'), ...cell('na', x, x0 + L, y0, y, 'k', '− a'), ...cell('nn', x, x0 + L, y, y0 + L, 'q', '− −'), tag('b1', 0, 0.28, 'first moment', { size: 13 }), tag('b2', -2.05, 2.5, 'second moment', { size: 13, align: 'right' })]; },
      rows: s => { const b = both5(s); return [['Chance of "a"', b.a, { max: 1, col: 'k' }], ['Chance of nothing', b.none, { max: 1, col: 'q' }], ['Quick way writes', b.greedy ? '<b>a</b>' : 'nothing'], ['Better answer', b.best ? '<b>a</b>' : 'nothing']]; },
      more: 'With a chance of 0.4 for "a", the quick way takes nothing twice: 0.6 · 0.6 = 0.36. But "a" has 1 − 0.36 = 0.64. Real programs keep a handful of beginnings and add up the ways that lead to the same text. That is <b>beam search</b>. The quick way is right most of the time, and much faster.',
      controls: [{ key: 'pa', label: 'Chance of "a" at each moment', min: 0.02, max: 0.98, step: 0.02 }], sweep: { key: 'pa', path: [0.02, 0.28], ms: 3000 },
      try: { say: 'find a chance where the quick way gives the wrong answer.', show: { pa: 0.4 }, ok: s => both5(s).greedy !== both5(s).best, won: 'Each single choice is right, but the word is wrong.' } },
    { name: 'Ask for the meaning', title: 'Some words sound the same', ...DESK,
      text: 'Say "recognise speech" quickly. Now say "wreck a nice beach". They sound nearly the same, but only one is something people <b>say</b>. So a language model joins in and adds its opinion. Turn up its weight. With too <b>much</b> weight it stops listening and writes what it likes best.',
      draw: s => { const Q = Learn.softmax(total6(s)), t = top6(s); return SAID6.flatMap(([w], i) => { const y = 4 - i * 1.05; return [tag('w' + i, -3.3, y + 0.32, w, { align: 'left', size: 17, col: i === t ? 'k' : 'ink' }), area('b' + i, [[-3.3, y - 0.22], [-3.3 + 0.02 + 6.4 * Q[i], y - 0.22], [-3.3 + 0.02 + 6.4 * Q[i], y + 0.06], [-3.3, y + 0.06]], i === t ? 'k' : 'q', { alpha: 2.6, edge: false })]; }); },
      rows: s => [['The program writes', `<b>${SAID6[top6(s)][0]}</b>`], ['How sure it is', Math.max(...Learn.softmax(total6(s))), { max: 1, col: 'k' }]], worked: 'The scores behind the bars are made up for this example.',
      more: 'The rule is: score = log P(sound fits text) + λ · log P(text). Adding the scores while searching is called <b>shallow fusion</b>. The weight λ is found by trying it out on recordings with known text. Often a small bonus for each word is added too, because a language model prefers short sentences.',
      controls: [{ key: 'lam', label: 'Weight of the language', min: 0, max: 2.5, step: 0.05 }], sweep: { key: 'lam', path: [2.5, 1.7], ms: 3000 },
      try: { say: 'make the program at least 95% sure of "recognise speech".', show: { lam: 1 }, ok: s => top6(s) === 1 && Learn.softmax(total6(s))[1] >= 0.95, won: 'Sound and language together find what neither would find alone.' } },
    { name: 'Where to listen', title: 'Look back at the sound for each letter', ...DESK,
      text: 'Another way: the program writes letter by letter. For each letter it <b>looks over the whole recording</b> and picks the place that fits. The orange bars show where it listens. The word is "yo-yo", so an "oh" is found in <b>two</b> places. It helps to remember what has been read already.',
      draw: s => { const w = look7(s.look, s.sharp, s.place), m = Math.max(...w), P = [-3.4, 3.4, 0.5, 1.2]; return [heat('h', FILM7, [-3.4, 3.4, 2.2, 4.5], 'q'), rim('r', [-3.4, 3.4, 2.2, 4.5]), tag('t', -3.4, 4.75, 'the word "yo-yo"', { align: 'left' }), zero('z', P), ...bars('w', w.map(v => Math.max(0.004, v / m)), P, 'k', { fill: 0.86 }), tag('u', -3.4, 0.25, 'where it listens', { align: 'left' })]; },
      rows: s => { const w = look7(s.look, s.sharp, s.place); return [['On the second "yo"', late7(s), { max: 1, col: 'k' }], ['Largest share of one piece', n2(Math.max(...w))]]; },
      more: 'This is <b>attention</b>, as in <a href="../attention/">the lesson on attention</a>. The question comes from the text written so far, the keys come from the sound. Speech is different from translation: the reading place only moves <b>forward</b>. Adding knowledge about the last place is called location-aware attention. Whisper writes its text with attention to the sound.',
      controls: [{ type: 'choice', key: 'look', label: 'It looks for', options: [['y', 'y'], ['o', 'oh']] }, { key: 'sharp', label: 'Sharpness', min: 0.002, max: 0.3, step: 0.002, show: x => n2(x * 100) }, { type: 'choice', key: 'place', label: 'Remember the place', options: [['no', 'No'], ['yes', 'Yes']] }, listen(() => hear(YOYO))],
      try: { say: 'let it listen to the second "oh", with 95% or more of its attention.', show: { look: 'o', place: 'yes', sharp: 0.1 }, ok: s => s.look === 'o' && late7(s) > 0.95, won: 'It has read the first "yo" already, so it moves on.' } },
    { name: 'Listen or write', title: 'Decide again at every step', ...DESK, hint: 'Use the buttons below.',
      text: 'A phone that writes while you speak cannot wait for the end. So it asks itself again and again: <b>listen on</b>, or <b>write</b> the next letter? To the right means listening, up means writing. It has to reach the top right corner. If nothing happens for a while, it can also <b>jump</b>.',
      draw: s => { const X = t => -2.7 + t * 0.74, Y = w => 0.8 + w * 1.15, g = go8(s.walk); return [...Sig.make(9, t => path('v' + t, [[X(t), Y(0)], [X(t), Y(3)]], 'soft', { w: 1, alpha: 0.4 })), ...Sig.make(4, w => path('h' + w, [[X(0), Y(w)], [X(8), Y(w)]], 'soft', { w: 1, alpha: 0.4 })), ...['', 'c', 'ca', 'cat'].map((t, i) => tag('t' + i, -3, Y(i), t, { size: 18, col: i <= g.w ? 'k' : 'soft', align: 'right' })), tag('x', 0.3, 0.35, '8 moments of sound', { size: 13 }), dots('goal', [[X(8), Y(3)]], 'q', { size: 9 }), path('p', g.pts.length > 1 ? g.pts.map(([t, w]) => [X(t), Y(w)]) : [[X(0), Y(0)], [X(0), Y(0)]], 'k', { w: 4.5 }), dots('d', [[X(g.t), Y(g.w)]], 'v', { size: 8 })]; },
      rows: s => { const g = go8(s.walk); return [['Written', g.w ? `<b>${'cat'.slice(0, g.w)}</b>` : 'nothing yet'], ['Heard', `${g.t} of 8 moments`], ['Decisions', g.n, { max: 11, col: 'v' }]]; },
      more: 'This is a <b>transducer</b> (RNN-T). Unlike CTC it knows what it has already written, and it can write several letters in one moment. Training adds up all walks to the corner, with the same trick as before. The jumping kind is the token-and-duration transducer. It saves many decisions, because most moments bring nothing new.',
      controls: [{ type: 'button', label: 'Listen on', run: move8('1') }, { type: 'button', label: 'Jump 4', run: move8('4') }, { type: 'button', label: 'Write a letter', run: move8('w') }, { type: 'button', label: 'One back', run: s => (s.walk ? { walk: s.walk.slice(0, -1) } : null) }],
      try: { say: 'reach the blue corner with 7 decisions or fewer.', show: { walk: 'w4w4w' }, ok: s => { const g = go8(s.walk); return g.t === 8 && g.w === 3 && g.n <= 7; }, won: 'Walking moment by moment takes 11 decisions.' } },
    { name: 'Guess the hidden piece', title: 'Learn without any text', ...DESK,
      text: 'Writing down recordings by hand is expensive. But a program can first learn from sound <b>alone</b>. We hide a part, and it has to say which of several pieces belongs there. To get this right it must know how speech <b>goes on</b>. Can you do it?',
      draw: s => { const X = t => -3.4 + 6.8 * t / FILM9[0].length, Y = [2.3, 4.6], hole = [X(HOLE[0]), X(HOLE[1]), ...Y], P = PIECES9[s.pick]; return [heat('h', FILM9.map(r => r.map((v, t) => (t >= HOLE[0] && t < HOLE[1] ? 0 : v))), [-3.4, 3.4, ...Y], 'q'), heat('f' + s.pick, P || PIECES9.C.map(r => r.map(() => 0)), hole, 'q'), rim('r', [-3.4, 3.4, ...Y]), rim('o', hole, 'v', { w: 3 }), tag('q', (hole[0] + hole[1]) / 2, 3.45, P ? '' : '?', { size: 34, col: 'v' }), ...Object.entries(PIECES9).flatMap(([k, H], i) => { const x = -2.75 + i * 1.75, B = [x - 0.55, x + 0.55, 0.6, 1.75]; return [heat('p' + k, H, B, 'q'), rim('b' + k, B, k === s.pick ? 'v' : 'soft', { w: k === s.pick ? 3 : 1.3 }), tag('n' + k, x, 0.32, k, { size: 15, col: k === s.pick ? 'v' : 'soft' })]; })]; },
      rows: s => [['Your choice', s.pick ? `<b>${s.pick}</b>` : 'none yet'], ['Does it belong there?', s.pick ? (s.pick === 'C' ? 'yes' : 'no') : '?']],
      more: 'This is the idea of <b>wav2vec 2.0</b>. It hides stretches inside the network and lets it pick the true one among wrong ones, a <b>contrastive</b> loss. HuBERT instead sorts all pieces into groups first and guesses the group. After that, a small amount of written text is enough to teach it the letters.',
      controls: [{ type: 'choice', key: 'pick', label: 'Fill the hole with', options: ['A', 'B', 'C', 'D'].map(k => [k, k]) }, listen(s => { const x = EASY9.slice(), a = HOLE[0] * 160, b = HOLE[1] * 160; if (s.pick !== 'C') for (let i = a; i < b; i++) x[i] = 0; hear(x); })],
      try: { say: 'find the piece that belongs in the hole.', show: { pick: 'C' }, ok: s => s.pick === 'C', won: 'It is the "z" of "easy": a buzz at the bottom and a hiss on top.' } },
    { name: 'Writing live', title: 'How long may it wait?', ...DESK,
      text: 'Subtitles must appear while you talk. Each row here is one moment, and the blue fields are what it may <b>hear</b> when it decides. A large block lets it hear what comes <b>next</b>, which helps, but you wait for it. The <b>past</b> costs no waiting, only some work.',
      draw: s => { const B = [-2.1, 2.1, 0.5, 4.5]; return [heat('h', Sig.make(16, i => Sig.make(16, j => (sees10(i, j, s) ? (j > i ? 0.9 : 0.45) : 0.03))), B, 'q'), rim('r', B), path('d', [[B[0], B[3]], [B[1], B[2]]], 'k', { w: 2 }), tag('x', 0, 0.22, 'what it can hear, from early to late', { size: 13 }), tag('y', -2.25, 4.35, 'first moment', { size: 13, align: 'right' }), tag('z', -2.25, 0.65, 'last moment', { size: 13, align: 'right' }), tag('n', 2.2, 1.0, 'now', { size: 13, col: 'k', align: 'left' })]; },
      rows: s => [['Longest wait', `<b>${many(Math.round(s.chunk) * 40)} ms</b>`], ['Fields used', seen10(s), { max: 256, col: 'q' }]], worked: 'Dark blue lies in the future of that moment.',
      more: 'Each moment is 40 milliseconds here, a common value after the first layers of a recogniser have shortened the sound. The block is called a <b>chunk</b>. With a limited past, the work per second stays the same however long you talk. Without a limit it grows and grows.',
      controls: [{ key: 'chunk', label: 'Block', min: 1, max: 16, step: 1, show: x => `${x} moments` }, { key: 'past', label: 'Past before the block', min: 0, max: 15, step: 1, show: x => `${x} moments` }], sweep: { key: 'chunk', path: [16, 5], ms: 5000, whole: true },
      try: { say: 'wait at most 160 ms, but let it hear 8 moments of the past.', show: { chunk: 4, past: 8 }, ok: s => Math.round(s.chunk) <= 4 && s.past >= 8, won: 'A short wait, and it still knows what was said before.' } },
    { name: 'Make it harder', title: 'Cover parts of the picture', ...DESK,
      text: 'A program that learns from the same recordings again and again starts to know them <b>by heart</b>. So in training we cover some strips, each time <b>others</b>. Then it must not depend on one single clue. You do the same when a car drives by and you still understand the sentence.',
      draw: s => { const K = strips(s.seed, s.wide, s.tall); return [heat('h', FILM11.map((r, i) => r.map((v, t) => (K[i][t] ? 0 : v))), HALF, 'q'), heat('m', K.map(r => r.map(v => (v ? 0.55 : 0))), HALF, 'k'), rim('r', HALF), tag('t', 0, 0.25, '"show me", with parts covered', { size: 13 })]; },
      rows: s => [['Covered', hidden11(s), { max: 100, col: 'k' }]], worked: 'In percent of the picture.',
      more: 'This is <b>SpecAugment</b>. It needs no new recordings, takes almost no time and helps a lot. The covered parts are set to zero or to the average. Other tricks change the speed a little, or mix in noise and echo. When the program is finished and used, nothing is covered.',
      controls: [{ key: 'wide', label: 'Strips in time', min: 0, max: 16, step: 1 }, { key: 'tall', label: 'Strips in pitch', min: 0, max: 12, step: 1 }, { type: 'button', label: 'Other places', run: s => ({ seed: s.seed % 40 + 1 }) }], sweep: { key: 'wide', path: [0, 6], ms: 4000, whole: true },
      try: { say: 'cover about half of the picture, between 45 and 55 percent.', show: { wide: 11, tall: 6 }, ok: s => hidden11(s) >= 45 && hidden11(s) <= 55, won: 'Could you still read the word? Real training covers less than this.' } },
    { name: 'Count the mistakes', title: 'How good is it?', mode: 'grid',
      text: 'We put what was <b>said</b> above what was <b>written</b>, so that as much as possible fits. Then we count three kinds of slips: a <b>wrong</b> word, a <b>missing</b> word and an <b>extra</b> word. Divide by the number of words that were said, and you have the usual score. Lower is better.',
      table: s => { const P = pairs(+s.guess), W = 9 / Math.max(6, P.length); return { w: P.length * W + 0.1, h: 3.9, items: P.flatMap(([a, b, k], i) => [{ id: 'a' + i, x: i * W + 0.05, y: 0.4, w: W - 0.1, h: 0.95, text: a || ' ', tone: a ? 'q' : '', dim: !a }, { id: 'b' + i, x: i * W + 0.05, y: 1.5, w: W - 0.1, h: 0.95, text: b || ' ', tone: k && b ? 'k' : '', dim: !b }, note('k' + i, i * W + 0.05, 2.6, k || ' ', { w: W - 0.1, h: 0.7, tone: 'k' })]) }; },
      rows: s => { const P = pairs(+s.guess), c = k => P.filter(p => p[2] === k).length; return [['Wrong, missing, extra', `${c('wrong')} + ${c('missing')} + ${c('extra')}`], ['Word error rate', slips12(s) / 4 * 100, { max: 150, col: 'k' }]]; }, worked: 'In percent of the four words that were said.',
      more: 'WER = (wrong + missing + extra) ÷ words said. It does not know what matters: "light" for "lights" counts as much as leaving out a "not". For languages without spaces between words, people count <b>characters</b> instead. Numbers and capital letters are made equal first, so that "5" and "five" do not count as a slip.',
      controls: [{ type: 'choice', key: 'guess', label: 'What was written', options: [['0', 'All right'], ['1', 'A word more'], ['2', 'A word less'], ['3', 'Turnip'], ['4', 'Bad line']] }],
      try: { say: 'find a text with an error rate above 100%.', show: { guess: '4' }, ok: s => slips12(s) > 4, won: 'More slips than words. Extra words count too, so there is no upper limit.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>A recogniser you can fool</h2><p>Tap sounds to make a word. The voice speaks it, and a small program writes down what it hears. It only compares each moment with sounds it has <b>learned</b>. Add a little noise and it writes nonsense. Then let it learn from noisy recordings and try again.</p>
      <div class="pick"><span>Your word</span><div id="keys10"></div></div>
      <div class="pick"><span>Speaker</span><div id="who10"><button data-k="low">Low</button><button data-k="mid">Middle</button><button data-k="kid">Child</button></div></div>
      <div class="pick"><span>It learned from</span><div id="taught10"><button data-k="one">The low voice</button><button data-k="all">All three</button><button data-k="noisy">All three, with noise</button></div></div>
      <label>Noise: <output id="noisy10"></output><input id="noise10" type="range" min="0" max="10" step="1"></label>
      <p><button id="listen10" class="solid">Listen</button> <button id="wipe10" class="quiet">New word</button></p></div>
      <div><canvas id="heard10" style="aspect-ratio:1.1" role="img" aria-label="Picture of the sound and, below it, the letters the program finds"></canvas><p id="result10" aria-live="polite"></p></div></div>`,
    mount() {
      const E = easel($('heard10')), KEYS = ['a', 'e', 'i', 'o', 'u', 'm', 's', 'S', 'z'], SHOWN = { a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo', m: 'm', s: 's', S: 'sh', z: 'z', _: '·' }, WHO = { low: [115, 1], mid: [175, 1.12], kid: [270, 1.3] }, LIST = [...KEYS, '_'];
      let word = ['S', 'o', 'm', 'i'], who = 'low', taught = 'one', noise = 0; $('keys10').innerHTML = KEYS.map(k => `<button data-k="${k}">${SHOWN[k]}</button>`).join('');
      const speak = (list, w, n, seed) => { const [pitch, size] = WHO[w], x = Aud.say(list, { pitch: u => pitch * (1.05 - 0.12 * u), size, seed }), r = Stat.rng(seed + 50); return x.map(v => v + (Stat.gauss(r)) * 0.0035 * n); };
      // What it learned: the average shape of every sound, for every voice and noise it was given. The first number is the loudness, which only helps to find pauses.
      const mould = c => c.map((v, i) => (i ? v : v * 0.3)), learned = Stat.keep(kind => (kind === 'one' ? ['low'] : ['low', 'mid', 'kid']).flatMap(w => (kind === 'noisy' ? [0, 2, 4, 7, 10] : [0]).flatMap(n => LIST.map((k, i) => { const C = Aud.shapes(speak([[k, 0.26]], w, n + 0.05, 9 + i)).map(mould).slice(4, -3); return { k, c: C[0].map((_, j) => Stat.mean(C.map(c => c[j]))) }; }))));
      const hearWord = Stat.keep((text, w, n) => { const x = speak([['_', 0.1], ...[...text].map(k => [k, 0.2]), ['_', 0.1]], w, n + 0.05, 5); return { x, film: Aud.look(x, { ear: true, rows: 40, top: 7600, hop: 320 }), C: Aud.shapes(x).map(mould) }; });
      const decide = Stat.keep((text, w, n, kind) => { const { C } = hearWord(text, w, n), T = learned(kind), raw = C.map(c => { const d = LIST.map(k => Math.min(...T.filter(t => t.k === k).map(t => farOff(c, t.c)))); return LIST[d.indexOf(Math.min(...d))]; }), calm = raw.map((_, i) => { const near = raw.slice(Math.max(0, i - 2), i + 3), count = k => near.filter(v => v === k).length; return near.reduce((b, k) => (count(k) > count(b) ? k : b), raw[i]); }), runs = []; for (const k of calm) { if (runs.at(-1)?.k === k) runs.at(-1).n++; else runs.push({ k, n: 1 }); } return { calm, text: runs.filter(r => r.k !== '_' && r.n >= 4).map(r => r.k).filter((k, i, all) => k !== all[i - 1]).join('') }; });
      function draw() {
        const [W, H] = E.begin(); if (!W) return; const q = E.hue('q'), k = E.hue('k'), soft = E.hue('soft'), text = word.join('');
        for (const b of $('keys10').children) b.disabled = word.length >= 6 || b.dataset.k === word.at(-1); for (const [id, v] of [['who10', who], ['taught10', taught]]) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.k === v); $('noise10').value = noise; $('noisy10').textContent = noise ? `${noise * 10}%` : 'none'; $('listen10').disabled = !word.length;
        if (!word.length) { E.text('Tap a few sounds.', W / 2, H / 2, soft, 'center'); $('result10').textContent = ''; return; }
        const { film } = hearWord(text, who, noise), out = decide(text, who, noise, taught), n = film[0].length, top = H * 0.62, w = W / n, h = top / film.length;
        E.c.fillStyle = q; film.forEach((r, i) => r.forEach((v, t) => { if (v > 0.02) { E.c.globalAlpha = Math.min(1, v); E.c.fillRect(t * w, i * h, w + 0.6, h + 0.6); } })); E.c.globalAlpha = 1;
        const y0 = top + 26, step = (H - y0 - 8) / LIST.length; E.text('what it hears at each moment', 4, top + 12, soft); let from = 0;
        out.calm.forEach((c, t) => { E.c.fillStyle = c === '_' ? soft : k; E.c.globalAlpha = c === '_' ? 0.35 : 1; E.c.fillRect(t * w, y0 + LIST.indexOf(c) * step, w + 0.5, Math.max(3, step * 0.7)); E.c.globalAlpha = 1; if (c !== out.calm[t + 1]) { if (c !== '_' && t - from >= 2) E.text(SHOWN[c], Math.min(W - 24, (t + 1) * w + 3), y0 + (LIST.indexOf(c) + 0.38) * step, k); from = t + 1; } });
        const say = t => [...t].map(c => SHOWN[c]).join(' ') || 'nothing', slips = Lang.edit(text, out.text).at(-1).at(-1); $('result10').innerHTML = `You made: <b>${say(text)}</b><br>It wrote: <b>${say(out.text)}</b><br>${slips ? `${slips} ${slips === 1 ? 'slip' : 'slips'} in ${word.length} ${word.length === 1 ? 'sound' : 'sounds'}.` : 'No slips.'}`;
      }
      const pick = (id, f) => { $(id).onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { f(b.dataset.k); draw(); } }; };
      pick('keys10', k => { if (word.length < 6 && word.at(-1) !== k) word.push(k); }); pick('who10', k => { who = k; }); pick('taught10', k => { taught = k; }); $('noise10').oninput = e => { noise = +e.target.value; draw(); }; $('wipe10').onclick = () => { word = []; draw(); }; $('listen10').onclick = () => { if (word.length) hear(hearWord(word.join(''), who, noise).x); };
      draw(); return draw;
    } },
  builder: {
    inputs: { e: { name: 'Slips', cls: 'k', about: 'Wrong, missing and extra words.', get: s => s.slips.map(v => Math.abs(v)) }, n: { name: 'Words', cls: 'v', about: 'How many words were really said.', get: () => 8 },
      a: { name: 'Sound scores', cls: 'q', about: 'How well three sentences fit the recording, as logarithms.', get: s => s.sound }, l: { name: 'Text scores', cls: 'k', about: 'How likely the three sentences are as text, as logarithms.', get: s => s.lang }, w: { name: 'Weight', cls: 'v', about: 'How much the text score counts.', get: () => 0.5 },
      q: { name: 'Question', cls: 'q', about: 'What the writer is looking for.', get: s => s.q }, K: { name: 'Labels', cls: 'k', about: 'One row for each moment of the sound. It says what can be found there.', get: s => s.keys }, v: { name: 'Contents', cls: 'v', about: 'One number for each moment.', get: s => s.vals } },
    vary: ['slips', 'sound', 'lang', 'q', 'keys', 'vals'], blocks: ['sum', 'divide', 'scale', 'add', 'softmax', 'matmul', 'dot'],
    tasks: [
      { name: 'Word error rate', say: 'Add up all the slips and divide by the number of words that were said.', goal: s => s.slips.reduce((t, v) => t + Math.abs(v), 0) / 8, recipe: { t: ['sum', 'e'], y: ['divide', 't', 'n'], o: ['out', 'y'] }, remove: ['t'], done: 'With many extra words this can be more than 1.' },
      { name: 'Sound and language', say: 'Add half of the text score to the sound score, then turn the sums into chances.', goal: s => Learn.softmax(s.sound.map((v, i) => v + 0.5 * s.lang[i])), recipe: { t: ['scale', 'w', 'l'], u: ['add', 'a', 't'], y: ['softmax', 'u'], o: ['out', 'y'] }, remove: ['t'], done: 'The weight decides who has more say.' },
      { name: 'Where to listen', say: 'Compare the question with every label, turn the scores into shares, and mix the contents with these shares.', goal: s => V.dot(Learn.softmax(s.keys.map(k => V.dot(k, s.q))), s.vals), recipe: { t: ['matmul', 'K', 'q'], w2: ['softmax', 't'], y: ['dot', 'w2', 'v'], o: ['out', 'y'] }, remove: ['w2'], done: 'This is attention. For every letter it looks at the sound again.' },
    ] },
  code: s => `import numpy as np

abc = "-" + "".join(sorted(set("${s.target}")))        # "-" is the blank
T = ${s.moments}
rng = np.random.default_rng(0)
P = rng.dirichlet(np.ones(len(abc)), T)        # chances for each moment

def collapse(way):
    return "".join(c for i, c in enumerate(way) if c != "-" and (i == 0 or c != way[i - 1]))

def total(P, word):                            # the forward sum
    L = "-" + "".join(c + "-" for c in word)
    A = np.zeros((len(P), len(L)))
    A[0, :2] = [P[0, abc.index(L[0])], P[0, abc.index(L[1])]]
    for t in range(1, len(P)):
        for i, c in enumerate(L):
            a = A[t - 1, i] + (A[t - 1, i - 1] if i else 0)
            if i > 1 and c != "-" and c != L[i - 2]:
                a += A[t - 1, i - 2]
            A[t, i] = a * P[t, abc.index(c)]
    return A[-1, -1] + A[-1, -2]

# the same by trying every way
from itertools import product
slow = sum(np.prod([P[t, abc.index(c)] for t, c in enumerate(w)]) for w in product(abc, repeat=T) if collapse(w) == "${s.target}")
print("forward sum %.6f, all ways one by one %.6f" % (total(P, "${s.target}"), slow))
print("loss %.3f" % -np.log(max(total(P, "${s.target}"), 1e-30)))

# word error rate
def errors(said, heard):
    D = np.add.outer(np.arange(len(said) + 1), np.arange(len(heard) + 1))
    for i in range(1, len(said) + 1):
        for j in range(1, len(heard) + 1):
            D[i, j] = min(D[i - 1, j] + 1, D[i, j - 1] + 1, D[i - 1, j - 1] + (said[i - 1] != heard[j - 1]))
    return D[-1, -1]

said, heard = "turn on the light".split(), "turn the lights on".split()
print("word error rate %.2f" % (errors(said, heard) / len(said)))`,
  about: '<p>The path through the topic follows the original: sounds and letters, older models that cut a word into parts, connectionist temporal classification (CTC), attention, transducers, learning from sound without text, streaming, masking for training and the word error rate. The made-up examples, the pictures, the small recogniser in the experiment and the block builder are additions. The recogniser really runs on this page. It knows ten sounds of our computed voice and nothing else.</p>',
});
}
