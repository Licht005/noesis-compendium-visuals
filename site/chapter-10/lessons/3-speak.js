{
const hear = x => Sig.play(x);
// Step 1: how to read three spots of a sentence. The first entry of each is the wrong one here.
const READ1 = [['Dr.', ['', 'drive', 'doctor'], '2'], ['24', ['', 'two four', 'twenty-four'], '2'], ['Dr.', ['', 'doctor', 'drive'], '2']], word1 = (s, i) => READ1[i][1][+s['r' + i]] || READ1[i][1][1], right1 = s => READ1.filter((r, i) => word1(s, i) === r[1][+r[2]]).length;
// Step 2: eight words with "ough" and how it sounds in each.
const OUGH = [['though', 'oh'], ['dough', 'oh'], ['through', 'oo'], ['cough', 'off'], ['trough', 'off'], ['rough', 'uff'], ['tough', 'uff'], ['enough', 'uff']], RULES2 = [['oh', 'oh'], ['oo', 'oo'], ['off', 'off'], ['uff', 'uff'], ['book', 'Look it up']], good2 = s => OUGH.filter(([, r]) => s.rule === 'book' || r === s.rule).length;
// Step 3: the four sounds of "hello" and how many milliseconds each one lasts.
const HELLO = ['h', 'e', 'l', 'o'], NAMED3 = ['h', 'eh', 'l', 'oh'], long3 = s => [0, 1, 2, 3].map(i => within(s['d' + i], 30, 400)), all3 = s => long3(s).reduce((a, b) => a + b, 0);
// Step 4: the melody of "okay", four heights with straight lines in between.
const tune4 = s => [s.p0, s.p1, s.p2, s.p3].map(v => within(v, 70, 260)), along4 = (P, u) => { const i = Math.min(2, Math.floor(u * 3)), f = u * 3 - i; return P[i] + (P[i + 1] - P[i]) * f; }, OKAY = [['o', 0.2], ['k', 0.09], ['e', 0.2], ['i', 0.16]];
// Step 5: which of six words the voice reads at each of 24 moments, in four readings.
const LINE5 = ['one', 'two', 'three', 'four', 'five', 'six'], READING5 = { A: [0, 1, 2, 3, 4, 5], B: [0, 1, 1, 2, 3, 4, 5], C: [0, 1, 3, 4, 5], D: [0, 1, 2, 3, 3, 3, 3] }, map5 = Stat.keep(k => { const W = READING5[k], n = 24; return LINE5.map((_, i) => Sig.make(n, t => { const at = t / n * W.length, a = W[Math.floor(at)], f = at % 1, b = W[Math.min(W.length - 1, Math.floor(at) + 1)], soft = f > 0.7 ? (f - 0.7) / 0.6 : 0; return (i === a ? 1 - soft : 0) + (i === b ? soft : 0); })); });
// Step 6: a short "ah-ee", its picture, and the wave after each round of guessing the phase.
const TALK6 = Aud.say([['a', 0.14], ['i', 0.16]], { pitch: 130 }), N6 = 512, HOP6 = 128, WIN6 = Sig.window('hann', N6), turn6 = (re, im) => { Aud.fft(re, im); return { re, im }; };
// To the picture and back. The phase is kept, both ways use the fast transform of the kit.
const there6 = x => { const P = [...Array(N6 / 2).fill(0), ...x, ...Array(N6 / 2).fill(0)]; return Sig.make(Math.floor((P.length - N6) / HOP6) + 1, m => turn6(WIN6.map((w, i) => w * P[m * HOP6 + i]), Array(N6).fill(0))); }, again6 = (F, len) => { const y = Array(len + N6).fill(0), z = y.slice(); F.forEach((X, m) => { const r = turn6(X.re.slice(), X.im.map(v => -v)).re; for (let i = 0; i < N6; i++) { y[m * HOP6 + i] += WIN6[i] * r[i] / N6; z[m * HOP6 + i] += WIN6[i] ** 2; } }); return Sig.make(len, i => y[i + N6 / 2] / Math.max(1e-9, z[i + N6 / 2])); };
// One round after the other, and only as many as somebody has asked for.
const turns6 = (() => { let out = [], F, A, size; const start = () => { const S = there6(TALK6), r = Stat.rng(5); A = S.map(X => X.re.map((v, k) => Math.hypot(v, X.im[k]))); size = Math.sqrt(A.flat().reduce((t, v) => t + v * v, 0)); F = A.map(a => { const p = Array(N6).fill(0); for (let k = 1; k < N6 / 2; k++) { p[k] = TAU * r(); p[N6 - k] = -p[k]; } return { re: a.map((v, k) => v * Math.cos(p[k])), im: a.map((v, k) => v * Math.sin(p[k])) }; }); }; return n => { if (!F) start(); while (out.length <= n) { const x = again6(F, TALK6.length), G = there6(x); out.push({ x, gap: Math.sqrt(G.reduce((t, X, m) => t + X.re.reduce((u, v, k) => u + (Math.hypot(v, X.im[k]) - A[m][k]) ** 2, 0), 0)) / size }); F = G.map((X, m) => { const g = X.re.map((v, k) => A[m][k] / Math.max(1e-12, Math.hypot(v, X.im[k]))); return { re: X.re.map((v, k) => v * g[k]), im: X.im.map((v, k) => v * g[k]) }; }); } return out[n]; }; })(), round6 = s => turns6(Math.round(within(s.rounds, 0, 30)));
// Step 7: how many samples back each layer can look.
const reach7 = (n, grow) => (grow === 'double' ? 2 ** n : n + 1);
// Step 8: five books of eight codes. Each holds "nothing" and seven arrows, half as long as in the book before.
const BOOKS8 = Sig.make(5, l => [[0, 0], ...Sig.make(7, i => { const a = TAU * (i / 7 + 0.05 * l); return V.scale(1.6 * 0.5 ** l, [Math.cos(a), Math.sin(a)]); })]), code8 = s => { let rest = s.aim, at = [0, 0]; const pts = [at], codes = []; for (let l = 0; l < Math.round(within(s.books, 0, 5)); l++) { const d = BOOKS8[l].map(b => V.len(V.sub(rest, b))), i = d.indexOf(Math.min(...d)); codes.push(i); at = V.add(at, BOOKS8[l][i]); rest = V.sub(rest, BOOKS8[l][i]); pts.push(at); } return { pts, codes, left: V.len(rest) }; };
// Step 9: the picture of "hello" mixed with noise. This is the straight path that a network learns to follow.
const FILM9 = Aud.look(Aud.say([['_', 0.04], ['h'], ['e', 0.14], ['l'], ['o', 0.24], ['_', 0.04]]), { ear: true, rows: 36 }), FOG9 = (r => FILM9.map(l => l.map(() => 0.45 + 0.28 * Stat.gauss(r))))(Stat.rng(8)), HALF9 = [-3.4, 3.4, 0.6, 4.5];
// Step 10: a hidden voice to imitate. Its pitch is 210 Hz, its throat 1.15 times shorter.
const LINE10 = [['a', 0.16], ['l'], ['o', 0.2]], print10 = Stat.keep((pitch, size) => Aud.print(Aud.say(LINE10, { pitch, size }))), away10 = s => V.len(V.sub(print10(Math.round(within(s.pitch, 90, 300)), +within(s.size, 0.9, 1.35).toFixed(2)), print10(210, 1.15)));
// Step 11: two short words in a noisy room. Loudness of each 20 ms, then a switch with two thresholds.
const ROOM11 = (r => { const pause = d => ['_', d], x = Aud.say([pause(0.35), ['m', 0.08], ['a', 0.16], ['m', 0.09], ['a', 0.18], pause(0.45), ['n', 0.1], ['o', 0.22], pause(0.4)]); return x.map((v, i) => v + 0.004 * Stat.gauss(r) * (1 + (i > 16600 && i < 17900 ? 7 : 0))); })(Stat.rng(12)), LOUD11 = Sig.make(Math.floor(ROOM11.length / 320), i => Sig.rms(ROOM11.slice(i * 320, i * 320 + 320))), TOP11 = 1.03 * Math.max(...LOUD11), switch11 = s => { const lo = Math.min(s.on, s.off); let on = false, quiet = 0; const S = LOUD11.map(v => { if (!on && v > s.on) { on = true; quiet = 0; } else if (on) { quiet = v < lo ? quiet + 1 : 0; if (quiet > s.wait) on = false; } return on; }), runs = []; S.forEach((v, i) => { if (v && !S[i - 1]) runs.push([i, i]); if (v) runs.at(-1)[1] = i + 1; }); return { S, runs }; };

Kit.add({
  id: 'speak', tab: 'Text to voice', title: 'From text to a voice',
  intro: 'Reading aloud looks easy until you try to explain it. Which sound belongs to "ough"? How long is each one, and where does the voice go up? In this lesson you make these decisions yourself, and then you turn a picture of a sound back into sound.',
  state: { r0: '1', r1: '1', r2: '1', rule: 'oh', d0: 80, d1: 100, d2: 80, d3: 120, p0: 120, p1: 125, p2: 115, p3: 95, reading: 'A', rounds: 0, layers: 3, grow: 'same', aim: [1.7, 1.1], books: 0, clean: 0, pitch: 120, size: 1, on: 0.02, off: 0.02, wait: 0, goal: [2, 1], one: [1.5, 0.5], two: [0.3, 0.4], noise: [1, -2, 1], film: [2, 0, 3], lens: [8, 12, 9, 15] },
  steps: [
    { name: 'Write it out', title: 'First, how do you read this?', mode: 'grid', hint: 'Tap an orange box to read it another way.',
      text: 'Before a program can speak, it has to know the <b>words</b>. Text is full of short forms. The same "Dr." is a person in one place and a street in another. Only the words <b>around</b> it tell you which. Tap the orange boxes until the sentence makes sense.',
      table: s => { const W = [['Dr.', 0], ['Lee'], ['lives'], ['at'], ['24', 1], ['Lake'], ['Dr.', 2]], x = i => (i % 4) * 2.2 + (i > 3 ? 1.1 : 0) + 0.05, y = i => (i > 3 ? 2.5 : 0); return { w: 8.8, h: 4.6, items: W.flatMap(([w, k], i) => [note('t' + i, x(i), y(i), w, { w: 2.1, h: 0.75, tone: k === undefined ? '' : 'k' }), { id: 'w' + i, k, x: x(i), y: y(i) + 0.8, w: 2.1, h: 0.95, text: k === undefined ? w : word1(s, k), tone: k === undefined ? '' : 'k', tap: k !== undefined, say: `${w} read as ${k === undefined ? w : word1(s, k)}` }]) }; },
      tap: (s, c) => (c.k === undefined ? null : { ['r' + c.k]: s['r' + c.k] === '1' ? '2' : '1' }),
      rows: s => [['Sentence', `${word1(s, 0)} Lee lives at ${word1(s, 1)} Lake ${word1(s, 2)}`], ['Read correctly', `${right1(s)} of 3`]],
      more: 'This is <b>text normalisation</b>. Dates, prices, phone numbers and units all need their own rules. Small mistakes here are embarrassing, because the voice says the wrong thing in a perfectly clear way. Many systems still use written rules for this part and a network only for the unclear cases.',
      try: { say: 'read the whole address the way a person would.', show: { r0: '2', r1: '2', r2: '2' }, ok: s => right1(s) === 3, won: 'Doctor Lee lives at twenty-four Lake Drive.' } },
    { name: 'Letters to sounds', title: 'English has no simple rule', mode: 'grid',
      text: 'Now letters become sounds. For many words a rule works. But look at "ough". Choose one rule for it and see how many of these words come out <b>right</b>. No single rule does well. So programs keep a <b>dictionary</b> and guess only the words that are not in it.',
      table: s => ({ w: 9, h: 4.4, items: OUGH.map(([w, r], i) => { const ok = s.rule === 'book' || r === s.rule, x = (i % 4) * 2.25 + 0.05, y = Math.floor(i / 4) * 2.25; return [note('w' + i, x, y, w, { w: 2.15, h: 0.8 }), { id: 's' + i, x, y: y + 0.85, w: 2.15, h: 1, text: (s.rule === 'book' ? r : s.rule), tone: ok ? 'q' : 'k', say: `${w}: ${ok ? 'right' : 'wrong'}` }]; }).flat() }),
      rows: s => [['Right', good2(s), { max: 8, col: 'q' }]], worked: 'Blue is right, orange is wrong.',
      more: 'The step is called <b>grapheme to phoneme</b>. For new names and words a small network learns the guess from the dictionary. Some words even need the sentence: "I read it now" and "I read it yesterday". Spanish or Finnish are much more regular, so their dictionaries can be short.',
      controls: [{ type: 'choice', key: 'rule', label: '"ough" is spoken as', options: RULES2 }],
      try: { say: 'find the single rule that gets the most words right.', show: { rule: 'uff' }, ok: s => s.rule === 'uff', won: 'Three of eight. The best rule is still wrong most of the time.' } },
    { name: 'How long', title: 'Give every sound its time', ...DESK,
      text: 'A list of sounds has no <b>rhythm</b> yet. Every sound needs a length. The program copies each sound as many times as it has to last, one copy for every 10 milliseconds. Move the sliders and listen. A long "oh" sounds friendly, a short one sounds busy.',
      draw: s => { const D = long3(s), all = all3(s), k = 6.8 / Math.max(700, all), X = i => -3.4 + D.slice(0, i).reduce((a, b) => a + b, 0) * k, col = ['v', 'q', 'v', 'k']; return [...NAMED3.flatMap((t, i) => [...chip('c' + i, -2.1 + i * 1.4, 3.9, t, col[i], { w: 1, h: 0.8, size: 20 }), segs('l' + i, [[-2.1 + i * 1.4 - 0.5, 3.45], [X(i), 2.2], [-2.1 + i * 1.4 + 0.5, 3.45], [X(i + 1), 2.2]], 'soft', { w: 1.3 }), area('b' + i, [[X(i), 1.2], [X(i + 1), 1.2], [X(i + 1), 2.2], [X(i), 2.2]], col[i], { alpha: 1.6 }), segs('s' + i, Sig.make(40, j => { const x = X(i) + Math.min(j * 10, D[i]) * k; return [[x, 1.2], [x, 2.2]]; }).flat(), col[i], { w: 1, alpha: 0.5 }), tag('t' + i, (X(i) + X(i + 1)) / 2, 0.9, String(D[i]), { size: 13 })]), tag('ms', 0, 0.45, 'milliseconds', { size: 12 })]; },
      rows: s => [['Whole word', `${many(all3(s))} ms`], ['Pieces of 10 ms', many(all3(s) / 10)]],
      more: 'A small network guesses the lengths. It learns them from recordings in which each sound was marked, often with the cutting method from lesson 2. This step is called the <b>length regulator</b>. Because the lengths are known, all pieces can be calculated <b>at the same time</b>, as in FastSpeech. That is quick, and no word gets lost.',
      controls: [...NAMED3.map((t, i) => ({ key: 'd' + i, label: `"${t}"`, min: 30, max: 400, step: 10, show: x => `${x} ms` })), listen(s => hear(Aud.say(HELLO.map((k, i) => [k, long3(s)[i] / 1000]))))],
      try: { say: 'say it slowly: at least 700 ms, and more than half of that for the "oh".', show: { d0: 80, d1: 120, d2: 100, d3: 400 }, ok: s => all3(s) >= 700 && long3(s)[3] > all3(s) / 2, won: 'Hellooo. Mostly vowels get longer when we speak slowly.' } },
    { name: 'Melody', title: 'A question goes up', ...DESK, hint: 'Drag the orange dots up and down, then listen.',
      text: 'Say "okay." and then "okay?" The sounds are the same, only the <b>melody</b> is different. Drag the dots to draw how high the voice is over time. When the end goes <b>up</b>, English listeners usually hear a question. When it falls, they hear that you are done.',
      draw: s => { const P = tune4(s), Y = v => 0.7 + (v - 70) / 190 * 3.7, X = i => -3 + i * 2; return [...[100, 150, 200, 250].map((v, i) => [path('g' + i, [[-3.4, Y(v)], [3.4, Y(v)]], 'soft', { w: 1, alpha: 0.35 }), tag('n' + i, -3.5, Y(v), String(v), { size: 12, align: 'right' })]).flat(), path('l', P.map((v, i) => [X(i), Y(v)]), 'k', { w: 4 }), ...P.map((v, i) => dots('d' + i, [[X(i), Y(v)]], 'k', { size: 8, grab: 'p' + i })), ...['o', 'k', 'a', 'y'].map((t, i) => tag('t' + i, X(i), 0.25, t, { size: 18, col: 'q' })), tag('hz', -3.5, 4.75, 'Hz', { size: 12, align: 'right' })]; },
      rows: s => { const P = tune4(s), up = P[3] - P[2]; return [['The end goes', up, { max: 190, both: true, col: 'k' }], ['Sounds like', up > 25 ? 'a question' : up < -10 ? 'a statement' : 'neither, a bit flat']]; }, worked: 'The first row is in Hz, up to the right, down to the left.',
      more: 'Pitch, length and loudness together are called <b>prosody</b>. One sentence can be read in many good ways, so there is no single right answer to learn. A model that takes the <b>average</b> of all of them sounds flat. That is a reason why newer systems make a random choice from what they have learned.',
      controls: [0, 1, 2, 3].map(i => ({ key: 'p' + i, label: ['Start', 'Second', 'Third', 'End'][i], min: 70, max: 260, step: 5, show: x => `${x} Hz`, drag: p => 70 + (p[1] - 0.7) / 3.7 * 190 })).concat(listen(s => { const P = tune4(s); hear(Aud.say(OKAY, { pitch: u => along4(P, u) })); })),
      try: { say: 'turn it into a question.', show: { p2: 120, p3: 215 }, ok: s => tune4(s)[3] - tune4(s)[2] > 25, won: 'Press Listen. Okay?' } },
    { name: 'Keep your place', title: 'When a voice loses the line', ...DESK,
      text: 'Some systems have no fixed lengths. They <b>look</b> at the text while they speak, and move on by themselves. The picture shows which word they look at, from left to right in time. A good reading is a clean <b>staircase</b>. Look for a word that is missing, one that comes twice, and a place where it hangs.',
      draw: s => { const B = [-2.4, 3.4, 0.6, 4.5]; return [heat('h' + s.reading, map5(s.reading), B, 'q'), rim('r', B), ...LINE5.map((w, i) => tag('w' + i, -2.55, 4.5 - (i + 0.5) * 3.9 / 6, w, { size: 16, align: 'right', col: 'k' })), tag('t', 0.5, 0.3, 'time', { size: 13 })]; },
      rows: s => { const seen = new Set(READING5[s.reading]); return [['Words it reaches', `${seen.size} of 6`], ['Steps', String(READING5[s.reading].length)]]; },
      more: 'Tacotron 2 works like this. It makes the sound picture piece by piece, and a sign tells it when to <b>stop</b>. If the attention slips, it stammers or leaves words out. The cure is to allow only small moves forward, or to use known lengths as in the step before.',
      controls: [{ type: 'choice', key: 'reading', label: 'Reading', options: ['A', 'B', 'C', 'D'].map(k => [k, k]) }],
      try: { say: 'find the reading that leaves out a word but reaches the end.', show: { reading: 'C' }, ok: s => s.reading === 'C', won: 'It jumps from "two" to "four". The staircase shows it at once.' } },
    { name: 'Picture to sound', title: 'The picture forgets something', ...DESK,
      text: 'We now have a picture of the sound. But you cannot <b>play</b> a picture. It says how strong each note is, not where each wave <b>starts</b>. Guess the starts at random and it sounds hollow. Then repair the guess in rounds: make a wave, look at its picture, correct it, and again.',
      draw: s => { const P = [-3.4, 3.4, 3.65, 0.8], Q = [-3.4, 3.4, 1.3, 0.8], m = Math.max(...TALK6.map(Math.abs)), a = 1500, x = round6(s).x; return [title('t', P, 4.75, 'the true wave'), zero('z', P), path('a', Sig.make(420, i => inPane(P, i / 419, TALK6[a + i] / m)), 'q', { w: 2.6 }), title('u', Q, 2.4, 'made from the picture alone'), zero('y', Q), path('b', Sig.make(420, i => inPane(Q, i / 419, within(x[a + i] / m, -1.3, 1.3))), 'k', { w: 2.6 })]; },
      rows: s => [['Gap to the picture', round6(s).gap * 100, { max: 100, col: 'k' }]], worked: 'In percent. Zero would mean that the new wave has exactly the same picture.',
      more: 'This is the method of <b>Griffin and Lim</b>. The gap never grows from one round to the next, but it stops before zero. The wave may look different from the true one and still sound nearly the same. Today a neural <b>vocoder</b> such as HiFi-GAN does the job in one go and sounds much cleaner.',
      controls: [{ key: 'rounds', label: 'Rounds', min: 0, max: 30, step: 1 }, listen(() => hear(TALK6), 'Listen to the true one'), listen(s => hear(round6(s).x), 'Listen to the new one')], sweep: { key: 'rounds', path: [0, 10], ms: 5000, whole: true },
      try: { say: 'do enough rounds to bring the gap below 21 percent.', show: { rounds: 30 }, ok: s => round6(s).gap < 0.21, won: 'Listen to round 0 and round 30, one after the other.' } },
    { name: 'Sample by sample', title: 'How far back can it look?', ...DESK,
      text: 'Another way to make a wave: guess the <b>next sample</b> from the ones before, 16,000 times per second. To hear a pitch, the network must look back over at least one buzz, over 100 samples. If each layer reaches one sample further, that takes far too many layers. Let each layer reach <b>twice</b> as far.',
      draw: s => { const n = Math.round(within(s.layers, 1, 10)), top = reach7(n, s.grow), h = 3.7 / 10; return [...Sig.make(10, i => { const on = i < n, w = on ? 6.4 * reach7(i + 1, s.grow) / 1024 : 0.001, y = 0.75 + i * h; return [area('b' + i, [[3.1 - Math.max(0.02, w), y], [3.1, y], [3.1, y + h * 0.75], [3.1 - Math.max(0.02, w), y + h * 0.75]], 'q', { alpha: on ? 2.6 : 0.03, edge: false }), tag('n' + i, 3.25, y + h * 0.37, String(i + 1), { size: 12, align: 'left', alpha: on ? 1 : 0.3 })]; }).flat(), tag('t', 3.1, 4.75, 'layer', { size: 12 }), path('p', [[3.1 - 640 / 100, 0.6], [3.1, 0.6]], 'soft', { w: 1.5 }), segs('m', [[3.1 - 6.4 * 133 / 1024, 0.5], [3.1 - 6.4 * 133 / 1024, 4.5]], 'v', { w: 2 }), tag('mt', 3.0 - 6.4 * 133 / 1024, 4.75, 'one buzz of a low voice', { size: 13, col: 'v', align: 'right' }), tag('x', -3.3, 0.3, '1024 samples ago', { size: 12, align: 'left' }), tag('now', 3.1, 0.3, 'now', { size: 12 }), tag('sum', -3.2, 3.6, `${many(top)} samples`, { size: 20, col: 'q', align: 'left' })]; },
      rows: s => { const r = reach7(Math.round(within(s.layers, 1, 10)), s.grow); return [['Looks back over', `<b>${many(r)}</b> samples`], ['That is', `${n2(r / 16)} ms`]]; },
      more: 'This is <b>WaveNet</b>. A layer that skips samples is called <b>dilated</b>. With gaps of 1, 2, 4 and so on, k layers cover 2 to the power of k samples. It sounded better than anything before, but it was slow, because each sample has to wait for the one before. Later vocoders make all samples at once.',
      controls: [{ type: 'choice', key: 'grow', label: 'Each layer reaches', options: [['same', 'One further'], ['double', 'Twice as far']] }, { key: 'layers', label: 'Layers', min: 1, max: 10, step: 1 }], sweep: { key: 'layers', path: [1, 7], ms: 5000, whole: true },
      try: { say: 'cover at least one buzz, 133 samples, with 10 layers or fewer.', show: { grow: 'double', layers: 8 }, ok: s => reach7(Math.round(within(s.layers, 1, 10)), s.grow) >= 133, won: 'Eight doubling layers reach 256 samples. Without doubling you would need 132 layers.' } },
    { name: 'Codes in layers', title: 'Store a sound with a few small numbers', ...DESK, c: [0, 0], limit: 2.2, hint: 'Drag the blue dot.',
      text: 'Language models work with <b>codes</b>, not with waves. So sound is turned into codes too. The first book has eight arrows, and we take the one that ends closest to the blue dot. A second book then stores what is <b>left over</b>, with smaller arrows. Every book makes the rest smaller.',
      draw: s => { const c = code8(s), n = c.codes.length; return [...(n < 5 ? [dots('opt', BOOKS8[n].map(b => V.add(c.pts.at(-1), b)), 'soft', { size: 4 })] : []), ...c.pts.slice(1).map((p, i) => arrow('a' + i, c.pts[i], p, ['k', 'v', 'k', 'v', 'k'][i], '', { w: 3.6 - i * 0.3 })), dots('o', [[0, 0]], 'soft', { size: 5 }), dots('x', [s.aim], 'q', { size: 9, grab: 'aim' })]; },
      rows: s => { const c = code8(s); return [['Left over', c.left, { max: 3, col: 'k' }], ['Codes', c.codes.length ? c.codes.join(', ') : 'none yet'], ['Bits', String(3 * c.codes.length)]]; }, worked: 'The grey dots are what the next book offers.',
      more: 'This is <b>residual vector quantisation</b>, used in codecs such as SoundStream and EnCodec. There the arrows have over a hundred numbers instead of two, and the books are learned. One book with the same precision as five books of eight would need 8⁵ = 32,768 entries. In layers, 40 are enough.',
      controls: [{ key: 'books', label: 'Books', min: 0, max: 5, step: 1 }], sweep: { key: 'books', path: [0, 2], ms: 3000, whole: true },
      try: { say: 'bring the rest below 0.15.', show: { books: 5, aim: [1.7, 1.1] }, ok: s => code8(s).left < 0.15, won: 'A few small numbers, and the arrows end almost exactly on the dot.' } },
    { name: 'Out of the noise', title: 'Start with noise, end with a word', ...DESK,
      text: 'How do you paint a sound picture that is not an average of all good readings? Start from <b>noise</b> and move towards one picture. The slider goes along this way. A network has to learn only one thing: seen from here, in which <b>direction</b> is the picture?',
      draw: s => { const t = within(s.clean, 0, 1); return [heat('h', FILM9.map((r, i) => r.map((v, j) => within(t * v + (1 - t) * FOG9[i][j], 0, 1))), HALF9, 'q'), rim('r', HALF9), tag('x', 0, 0.3, t > 0.95 ? '"hello"' : 'pitch upwards, time to the right', { size: 13 })]; },
      rows: s => [['Picture', within(s.clean, 0, 1) * 100, { max: 100, col: 'q' }], ['Noise', 100 - within(s.clean, 0, 1) * 100, { max: 100, col: 'k' }]], worked: 'This picture knows its goal. A real network has to find it from the text.',
      more: 'The mixture is x = (1 − t) · noise + t · picture, and the direction is picture − noise. This is <b>flow matching</b>. Because the path is nearly straight, a few large steps are enough. Diffusion models follow a more curved path and need more steps. Both are shown with dots you can move in <a href="../chapter-08/">chapter 8</a>.',
      controls: [{ key: 'clean', label: 'Along the way', min: 0, max: 1, step: 0.02, show: x => `${n2(x * 100, 0)}%` }], sweep: { key: 'clean', path: [0, 0.85], ms: 6000 },
      try: { say: 'go so far that less than 10% noise is left.', show: { clean: 1 }, ok: s => s.clean > 0.9, won: 'You could see the word long before the end.' } },
    { name: 'Copy a voice', title: 'What makes a voice yours?', ...DESK,
      text: 'Someone says "aloe". Try to sound like them. Two things matter most: how <b>fast</b> the vocal cords buzz, and how <b>long</b> the throat is. A child has a shorter throat, so all peaks move up. The bars compare a <b>voice print</b> of 13 numbers for both voices. Listen and turn the sliders.',
      draw: s => { const P = [-3.4, 3.4, 2.4, 1.9], a = print10(210, 1.15), b = print10(Math.round(within(s.pitch, 90, 300)), +within(s.size, 0.9, 1.35).toFixed(2)), h = v => within(v / 3.5, -1, 1); return [zero('z', P), ...a.flatMap((v, i) => { const x = i / 13, w = 1 / 13; return [area('a' + i, [inPane(P, x + w * 0.1, 0), inPane(P, x + w * 0.48, 0), inPane(P, x + w * 0.48, h(v)), inPane(P, x + w * 0.1, h(v))], 'q', { alpha: 2.6, edge: false }), area('b' + i, [inPane(P, x + w * 0.52, 0), inPane(P, x + w * 0.9, 0), inPane(P, x + w * 0.9, h(b[i])), inPane(P, x + w * 0.52, h(b[i]))], 'k', { alpha: 2.6, edge: false })]; }), tag('t1', -3.4, 4.7, 'the other voice', { col: 'q', align: 'left' }), tag('t2', 3.4, 4.7, 'your voice', { col: 'k', align: 'right' }), tag('t3', 0, 0.2, '12 numbers for the throat, the last one for the pitch', { size: 13 })]; },
      rows: s => [['Distance', away10(s), { max: 8, col: 'k' }]],
      more: 'Modern systems turn a few seconds of someone’s speech into such a list and speak any text with it. That is <b>voice cloning</b>. It gives a voice back to people who lost theirs. It is also used for <b>fraud</b>. Only copy a voice if the person agrees, and do not trust a voice on the phone just because you know it.',
      controls: [{ key: 'pitch', label: 'Pitch', min: 90, max: 300, step: 5, show: x => `${x} Hz` }, { key: 'size', label: 'Throat', min: 0.9, max: 1.35, step: 0.01, show: x => (x < 0.98 ? 'long' : x > 1.08 ? 'short' : 'medium') + ` (${n2(x)})` }, listen(() => hear(Aud.say(LINE10, { pitch: 210, size: 1.15 })), 'Listen to them'), listen(s => hear(Aud.say(LINE10, { pitch: s.pitch, size: s.size })), 'Listen to yours')],
      try: { say: 'get closer than 0.8.', show: { pitch: 210, size: 1.15 }, ok: s => away10(s) < 0.8, won: 'To the computer these two are now nearly the same person.' } },
    { name: 'Is anyone speaking?', title: 'Know when to listen', ...DESK, hint: 'Drag the orange or the pink line.',
      text: 'A voice assistant must notice when you <b>start</b> and when you are <b>done</b>. Here somebody says two words in a noisy room. The curve is the loudness. Speech begins above the <b>orange</b> line and ends below the <b>pink</b> one. With one line for both, it flickers. With two, it stays calm.',
      drag: (s, key, p) => { const v = +within((p[1] - 1.5) / 3 * TOP11, 0.002, 0.09).toFixed(3); return key === 'on' ? { on: v, off: Math.min(v, s.off) } : key === 'off' ? { off: Math.min(v, s.on) } : null; },
      draw: s => { const P = [-3.4, 3.4, 1.5, 3], n = LOUD11.length, y = v => v / TOP11, R = switch11(s).runs, lo = Math.min(s.on, s.off); return [zero('z', P), path('l', LOUD11.map((v, i) => inPane(P, (i + 0.5) / n, y(v))), 'q', { w: 3 }), path('on', [inPane(P, 0, y(s.on)), inPane(P, 1, y(s.on))], 'k', { w: 2.4 }), path('off', [inPane(P, 0, y(lo)), inPane(P, 1, y(lo))], 'v', { w: 2.4 }), dots('d1', [inPane(P, 1, y(s.on))], 'k', { size: 8, grab: 'on' }), dots('d2', [inPane(P, 0, y(lo))], 'v', { size: 8, grab: 'off' }), ...Sig.make(24, i => { const r = R[i] || [0, 0]; return area('r' + i, [[-3.4 + 6.8 * r[0] / n, 0.8], [-3.4 + 6.8 * r[1] / n, 0.8], [-3.4 + 6.8 * r[1] / n, 1.15], [-3.4 + 6.8 * r[0] / n, 1.15]], 'k', { alpha: R[i] ? 2.6 : 0.011, edge: false }); }), tag('t', -3.4, 0.5, 'someone is speaking', { align: 'left', size: 13 })]; },
      rows: s => { const { S, runs } = switch11(s); return [['Pieces of speech', `<b>${runs.length}</b>`], ['Share of the time', Stat.mean(S.map(Number)) * 100, { max: 100, col: 'k' }]]; }, worked: 'There are two words. The noise in between is a door.',
      more: 'This is <b>voice activity detection</b>. The two lines are a <b>hysteresis</b>, as in a thermostat. The waiting time bridges short gaps inside a word. Wait too little and it cuts you off, too long and the answer comes late. Better systems feed the sound picture to a small network, because loud is not the same as speech.',
      controls: [{ key: 'on', label: 'Starts above', min: 0.002, max: 0.09, step: 0.001, show: x => n2(x * 1000, 0) }, { key: 'off', label: 'Ends below', min: 0.002, max: 0.09, step: 0.001, show: x => n2(x * 1000, 0) }, { key: 'wait', label: 'Wait before ending', min: 0, max: 15, step: 1, show: x => `${x * 20} ms` }, listen(() => hear(ROOM11))],
      try: { say: 'find both words, each in one piece, and ignore the door.', show: { on: 0.05, off: 0.015, wait: 2 }, ok: s => { const R = switch11(s).runs, n = LOUD11.length; return R.length === 2 && R[0][0] > 14 && R[0][1] - R[0][0] > 18 && R[1][0] > n * 0.55 && R[1][1] - R[1][0] > 10; }, won: 'Now a program knows when to listen, and when it is its turn.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Make it talk</h2><p>Write a few words and change how they are spoken. The program goes through the steps of this lesson: letters to sounds, a length for each, a melody, and then the wave. Words that are spelled as they sound work best.</p>
      <label>Your text<input id="words10" type="text" maxlength="36" value="hello moon" autocomplete="off" spellcheck="false"></label>
      <div class="pick"><span>Melody</span><div id="tune10"><button data-k="say">Statement</button><button data-k="ask">Question</button><button data-k="robot">Robot</button><button data-k="sing">Song</button></div></div>
      <label>Pitch: <output id="higho"></output><input id="high10" type="range" min="80" max="300" step="5"></label>
      <label>Speed: <output id="fasto"></output><input id="fast10" type="range" min="50" max="200" step="10"></label>
      <label>Throat: <output id="throato"></output><input id="throat10" type="range" min="90" max="135" step="1"></label>
      <p><button id="speak10" class="solid">Listen</button></p></div>
      <div><canvas id="spoken10" style="aspect-ratio:1.15" role="img" aria-label="Picture of the spoken text with its sounds and its melody"></canvas><p id="sounds10" aria-live="polite"></p></div></div>`,
    mount() {
      const E = easel($('spoken10')), SHOWN = { a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo', S: 'sh', _: '·' }, LONG = { a: 0.15, e: 0.12, i: 0.13, o: 0.15, u: 0.14, _: 0.09 };
      let text = 'hello moon', tune = 'say', high = 130, fast = 100, throat = 100, head = -1, timer = 0;
      const SCALE = [0, 4, 7, 12, 7, 4], melody = { say: u => 1.14 - 0.32 * u, ask: u => (u < 0.7 ? 1.05 - 0.1 * u : 0.98 + (u - 0.7) * 2), robot: () => 1, sing: (u, n) => 2 ** (SCALE[Math.floor(u * n) % 6] / 12) };
      const made = Stat.keep((text, tune, high, fast, throat) => { const S = Aud.spell(text); if (!S.length) return null; const list = [['_', 0.05], ...S.map((k, i) => [k, (LONG[k] ?? Aud.SOUNDS[k]?.d ?? 0.08) * (S[i + 1] === undefined || S[i + 1] === '_' ? 1.5 : 1) * 100 / fast]), ['_', 0.05]].filter(([k]) => Aud.SOUNDS[k]), notes = Math.max(2, S.filter(k => 'aeiou'.includes(k)).length), pitch = u => high * melody[tune](Math.min(0.9999, u), notes), x = Aud.say(list, { pitch, size: throat / 100 }); return { list, pitch, x, film: Aud.look(x, { ear: true, rows: 44, top: 7600, hop: Math.max(160, Math.ceil(x.length / 160)) }), secs: x.length / Aud.FS }; });
      function draw() {
        const [W, H] = E.begin(), M10 = made(text, tune, high, fast, throat); $('higho').textContent = `${high} Hz`; $('fasto').textContent = `${fast}%`; $('throato').textContent = throat < 98 ? 'long' : throat > 108 ? 'short' : 'medium'; $('high10').value = high; $('fast10').value = fast; $('throat10').value = throat; for (const b of $('tune10').children) b.setAttribute('aria-pressed', b.dataset.k === tune); $('speak10').disabled = !M10;
        if (!W) return; const q = E.hue('q'), k = E.hue('k'), v = E.hue('v'), soft = E.hue('soft'); if (!M10) { E.text('Write a word with letters from a to z.', W / 2, H / 2, soft, 'center'); $('sounds10').textContent = ''; return; }
        const { film, list, pitch, secs } = M10, n = film[0].length, top = H * 0.62, w = W / n, h = top / film.length; E.c.fillStyle = q; film.forEach((r, i) => r.forEach((z, t) => { if (z > 0.02) { E.c.globalAlpha = Math.min(1, z); E.c.fillRect(t * w, i * h, w + 0.6, h + 0.6); } })); E.c.globalAlpha = 1;
        const y0 = top + 34, room = H - y0 - 14, Y = f => y0 + room * (1 - (Math.log2(f / high) + 0.6) / 1.8); E.text('melody', 4, H - 8, soft); E.line(Sig.make(161, i => [W * i / 160, Y(pitch(i / 160))]), k, 3.5);
        const all = list.reduce((t, p) => t + p[1], 0); let at = 0; for (const [p, d] of list) { const x = W * (at + d / 2) / all; if (p !== '_' && W * d / all > 9) E.text(SHOWN[p] || p, x, top + 14, v, 'center'); at += d; } if (head >= 0) E.line([[W * head, 0], [W * head, H]], v, 2);
        $('sounds10').textContent = `Sounds: ${list.slice(1, -1).map(([p]) => SHOWN[p] || p).join(' ')}. Length: ${n2(secs)} seconds.`;
      }
      const stop = () => { clearInterval(timer); head = -1; }; $('words10').oninput = e => { text = e.target.value; stop(); draw(); }; $('tune10').onclick = e => { const b = e.target.closest('button'); if (b) { tune = b.dataset.k; stop(); draw(); } };
      $('high10').oninput = e => { high = +e.target.value; stop(); draw(); }; $('fast10').oninput = e => { fast = +e.target.value; stop(); draw(); }; $('throat10').oninput = e => { throat = +e.target.value; stop(); draw(); };
      $('speak10').onclick = () => { const m = made(text, tune, high, fast, throat); if (!m) return; hear(m.x); stop(); const t0 = performance.now(), here = $('spoken10'); timer = setInterval(() => { head = (performance.now() - t0) / 1000 / m.secs; if (head >= 1 || !here.isConnected) stop(); if (here.isConnected) draw(); }, 50); };
      draw(); return draw;
    } },
  builder: {
    inputs: { x: { name: 'Target', cls: 'q', about: 'The numbers we want to store.', get: s => s.goal }, a: { name: 'First code', cls: 'k', about: 'The closest entry of the first book.', get: s => s.one }, b: { name: 'Second code', cls: 'v', about: 'The closest entry of the second book.', get: s => s.two },
      n: { name: 'Noise', cls: 'v', about: 'Pure chance.', get: s => s.noise }, f: { name: 'Picture', cls: 'q', about: 'Three fields of the finished picture.', get: s => s.film }, t: { name: 'Time', cls: '', about: 'How far along we are, from 0 to 1.', get: () => 0.75 }, r: { name: 'Time left', cls: '', about: 'One minus the time.', get: () => 0.25 },
      d: { name: 'Lengths', cls: 'k', about: 'How many pieces each sound lasts.', get: s => s.lens.map(v => Math.abs(Math.round(v))) }, h: { name: 'One piece', cls: '', about: 'The length of one piece in seconds.', get: () => 0.01 } },
    vary: ['goal', 'one', 'two', 'noise', 'film', 'lens'], blocks: ['sub', 'add', 'length', 'scale', 'sum', 'times'],
    tasks: [
      { name: 'What is left', say: 'Take both codes away from the target and measure how long the rest is.', goal: s => V.len(V.sub(V.sub(s.goal, s.one), s.two)), recipe: { t: ['sub', 'x', 'a'], u: ['sub', 't', 'b'], y: ['length', 'u'], o: ['out', 'y'] }, remove: ['u'], done: 'A third book would now store this rest.' },
      { name: 'Between noise and picture', say: 'Mix a quarter of the noise with three quarters of the picture.', goal: s => V.add(V.scale(0.25, s.noise), V.scale(0.75, s.film)), recipe: { u: ['scale', 'r', 'n'], w: ['scale', 't', 'f'], y: ['add', 'u', 'w'], o: ['out', 'y'] }, remove: ['w'], done: 'From mixtures like this a network learns which way the picture lies.' },
      { name: 'How long it takes', say: 'Add up the lengths of all sounds and turn pieces into seconds.', goal: s => s.lens.reduce((t, v) => t + Math.abs(Math.round(v)), 0) * 0.01, recipe: { t: ['sum', 'd'], y: ['times', 't', 'h'], o: ['out', 'y'] }, remove: ['t'], done: 'Multiply all lengths by 0.5 and the voice talks twice as fast.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(1)
n, hop = 512, 128
w = np.hanning(n + 1)[:-1]

def stft(x):
    x = np.pad(x, n // 2)
    return np.array([np.fft.rfft(w * x[a: a + n]) for a in range(0, len(x) - n + 1, hop)])

def back(F, size):
    y, z = np.zeros(size + n), np.zeros(size + n)
    for m, X in enumerate(F):
        y[m * hop: m * hop + n] += w * np.fft.irfft(X, n)
        z[m * hop: m * hop + n] += w ** 2
    return (y / np.maximum(z, 1e-9))[n // 2: n // 2 + size]

# a tone that rises, then only its picture (no phase)
t = np.arange(4096) / 16000
x = np.sin(2 * np.pi * (300 * t + 900 * t ** 2)) * np.hanning(4096)
A = abs(stft(x))
F = A * np.exp(2j * np.pi * rng.random(A.shape))
for r in range(${Math.max(1, s.rounds)}):                       # Griffin and Lim
    F = A * np.exp(1j * np.angle(stft(back(F, len(x)))))
B = abs(stft(back(F, len(x))))
print("gap after ${Math.max(1, s.rounds)} rounds: %.3f" % (np.linalg.norm(B - A) / np.linalg.norm(A)))

# codes in layers: every book stores what the ones before left over
goal = rest = np.array(${py(s.aim)})
for layer in range(${s.books}):
    a = 2 * np.pi * (np.arange(7) / 7 + 0.05 * layer)
    book = np.vstack([[0, 0], 1.6 * 0.5 ** layer * np.c_[np.cos(a), np.sin(a)]])
    code = np.argmin(((book - rest) ** 2).sum(1))
    rest = rest - book[code]
    print("book", layer + 1, "code", code, "left over %.3f" % np.linalg.norm(rest))

# how far back a stack of layers can look
for name, steps in [("same", [1] * ${s.layers}), ("doubling", [2 ** i for i in range(${s.layers})])]:
    print(name, 1 + sum(steps), "samples")`,
  about: '<p>The path follows the original: preparing the text, turning letters into sounds, acoustic models with lengths and melody, attention, vocoders, neural codecs, flow matching, copying a voice, and finding out whether anyone speaks. The word lists, the numbers, the pictures, the experiment and the block builder are additions. The voice on this page follows simple rules from the time before neural networks. That makes every decision visible, but a modern system sounds far more natural.</p>',
});
}
