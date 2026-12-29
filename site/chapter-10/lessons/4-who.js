{
const hear = x => Sig.play(x), middle = L => L[0].map((_, i) => Stat.mean(L.map(v => v[i]))), bell = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) * 0.3989423 * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }; // the share of a normal distribution below z
// Step 1: a known voice as an arrow of length 1.5.
const KNOWN1 = [1.2, 0.9], alike1 = s => V.dot(KNOWN1, s.you) / (V.len(KNOWN1) * Math.max(1e-9, V.len(s.you)));
// Step 2: likeness of strangers and of the same person as two bell curves.
const STRANGER = [0.2, 0.15], FRIEND = [0.65, 0.12], letIn = l => 1 - bell((l - STRANGER[0]) / STRANGER[1]), sentAway = l => bell((l - FRIEND[0]) / FRIEND[1]);
// Step 3: arrows of single moments scatter around the true one.
const TRUE3 = [1.5, 1.2], cloud3 = Stat.keep(seed => { const r = Stat.rng(seed * 13 + 1); return Sig.make(60, () => TRUE3.map(v => v + 0.75 * Stat.gauss(r))); }), mean3 = s => middle(cloud3(s.seed).slice(0, Math.round(within(s.moments, 1, 60)))), gap3 = s => V.len(V.sub(mean3(s), TRUE3));
// Step 4: ten moments that each guess the pitch of the speaker. Three are disturbed by a car.
const GUESS4 = [152, 148, 155, 236, 251, 243, 149, 151, 146, 153], CLEAR4 = [0.9, 1, 0.8, 0.15, 0.1, 0.2, 0.85, 0.95, 0.9, 0.8], pooled4 = s => { const w = Learn.softmax(CLEAR4.map(c => c * s.trust)); return { w, v: V.dot(w, GUESS4) }; };
// Step 5: three people as directions on a circle, and one recording of the first.
const HOME5 = [90, 210, 330], rad = d => d * Math.PI / 180, sure5 = (angle, margin) => Learn.softmax(HOME5.map((h, i) => { const d = Math.acos(within(Math.cos(rad(angle - h)), -1, 1)); return 3 * Math.cos(i ? d : Math.min(Math.PI, d + rad(margin))); }))[0];
// Step 6: fourteen pieces of a talk between three people, each with a direction in degrees.
const TALK6 = (r => [0, 0, 1, 1, 0, 2, 2, 2, 1, 0, 0, 2, 1, 1].map(p => ({ p, d: [100, 25, 160][p] + 5.5 * Stat.gauss(r) })))(Stat.rng(21)), sorted6 = Stat.keep(far => Aud.groups(TALK6.map(t => [Math.cos(t.d * Math.PI / 180), Math.sin(t.d * Math.PI / 180)]), far)), COL6 = ['q', 'k', 'v', 'ink', 'soft'];
// Step 7: who really speaks at each of eight moments.
const CAST7 = ['Ann', 'Ben', 'Eve'], REAL7 = [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], [0, 0, 0], [1, 0, 1]], wrong7 = s => REAL7.flat().filter((v, i) => String(v) !== s.sheet[i]).length;
// Step 8: one second of "show me easy" with 128 bands, cut into squares.
const FILM8 = Aud.look(Aud.say([['S'], ['o', 0.17], ['u', 0.08], ['m'], ['i', 0.2], ['z'], ['i', 0.2]]), { ear: true, rows: 64, top: 7800 }), cut8 = s => { const p = +s.patch, step = s.overlap === 'yes' ? p * 5 / 8 : p, n = (len) => Math.floor((len - p) / step + 1e-9) + 1; return { p, step, n: n(128) * n(1024) }; };
// Step 9: the chance of a dog at each of ten moments.
const dog9 = s => Sig.make(10, i => (i >= 3 && i < 3 + Math.round(within(s.bark, 1, 7)) ? 0.92 : s.click === 'yes' && i === 1 ? 0.6 : 0.05)), pool9 = s => { const p = dog9(s); return s.pool === 'max' ? Math.max(...p) : s.pool === 'mean' ? Stat.mean(p) : V.dot(p, p) / p.reduce((a, b) => a + b, 0); };
// Step 10: a chord from the keys that are pressed, its twelve names, and the closest of the 24 major and minor chords.
const chord10 = Stat.keep((keys, octave) => { const on = [...keys].flatMap((k, i) => (k === '1' ? [i] : [])), x = Sig.make(12000, i => on.reduce((t, k) => t + [1, 0.5, 0.25].reduce((u, a, h) => u + a * Math.sin(TAU * Aud.note(12 * (Math.round(octave) + 1) + k) * (h + 1) * i / 16000), 0), 0) * Math.min(1, i / 200) * Math.exp(-i / 9000) * 0.2), c = on.length ? Aud.chroma(x.slice(0, 8192), 16000, 100, 3000) : Array(12).fill(0); let best = null; if (on.length > 2) for (let r = 0; r < 12; r++) for (const [name, T] of [['major', [0, 4, 7]], ['minor', [0, 3, 7]]]) { const v = T.reduce((t, k) => t + c[(r + k) % 12], 0) / (V.len(c) * Math.sqrt(3)); if (!best || v > best.v) best = { v, name: `${Aud.NOTES[r]} ${name}` }; } return { x, c, best }; });
// Step 11: six seconds of a drum pattern at 100 beats per minute. HIT holds [time in beats, strength].
const HIT11 = Sig.make(10, b => [[b, b % 2 ? 0.75 : 1], [b + 0.5, 0.35], ...(b % 4 === 3 ? [[b + 0.75, 0.45]] : [])]).flat(), SECS11 = 6, START11 = 0.2, ONSET11 = (r => Sig.make(300, i => { const t = i * SECS11 / 300; return Math.min(1, 0.05 * r() + HIT11.reduce((m, [b, a]) => m + a * Math.exp(-(((t - START11 - b * 0.6) / 0.022) ** 2)), 0)); }))(Stat.rng(2)), DRUM11 = (r => { const x = Array(SECS11 * 16000).fill(0); for (const [b, a] of HIT11) { const s = Math.round((START11 + b * 0.6) * 16000), low = a > 0.7; for (let i = 0; i < 2400 && s + i < x.length; i++) x[s + i] += a * 0.5 * (low ? Math.sin(TAU * (60 + 90 * Math.exp(-i / 500)) * i / 16000) * Math.exp(-i / 700) : (r() - 0.5) * Math.exp(-i / 300)); } return x; })(Stat.rng(3)), ticks11 = s => { const out = []; for (let t = START11 + s.start; t < SECS11; t += 60 / s.tempo) out.push(t); return out; }, fit11 = s => Stat.mean(ticks11(s).map(t => Math.max(...[-1, 0, 1].map(k => ONSET11[within(Math.round(t * 50) + k, 0, 299)]))));
// Step 12: the strongest spots of a song, and a noisy snippet that starts 21 units into it.
const SONG12 = (r => Sig.make(46, () => [Math.floor(r() * 60), Math.floor(r() * 24)]))(Stat.rng(17)), CLIP12 = (r => [...SONG12.filter(([t]) => t >= 21 && t < 39).filter(() => r() < 0.8).map(([t, f]) => [t - 21, f]), ...Sig.make(7, () => [Math.floor(r() * 18), Math.floor(r() * 24)])])(Stat.rng(4)), hits12 = Stat.keep(o => CLIP12.filter(([t, f]) => SONG12.some(([a, b]) => a === t + o && b === f)).length), COUNT12 = Sig.make(43, o => hits12(o));

Kit.add({
  id: 'who', tab: 'Who and what', title: 'Who is speaking, and what is playing',
  intro: 'You know a friend after one "hello", and a song after two seconds. A program can do both. It turns sound into a short list of numbers and compares lists. In this lesson you set the limits, sort a conversation by speaker, and look for chords, beats and songs.',
  state: { you: [-0.4, 1.3], strict: 0.7, limit: 0.3, moments: 1, seed: 1, trust: 0, angle: 60, margin: 0, far: 0.005, sheet: '000000000000000000000000', patch: '32', overlap: 'no', bark: 6, pool: 'mean', click: 'no', keys: '100000000000', octave: 4, tempo: 150, start: 0, shift: 0, a: [1, 2], b: [2, 1], scores: [1, 3, 0], says: [2, 5, 1], pitches: [3, 5, 4, 8] },
  steps: [
    { name: 'A voice as an arrow', title: 'Is this the same person?', ...DESK, c: [0, 0.3], limit: 3, hint: 'Drag the orange arrow.',
      text: 'A network turns each recording into an <b>arrow</b>. It has learned to make arrows of the same person point in the same <b>direction</b>. Blue is the voice you know, orange a new call. If the angle between them is small enough, we say it is the same person. The length does not matter.',
      draw: s => { const c = Math.acos(within(s.strict, -1, 1)), a = Math.atan2(KNOWN1[1], KNOWN1[0]), L = 3.1; return [area('w', [[0, 0], ...span(a - c, a + c, 40).map(t => [L * Math.cos(t), L * Math.sin(t)])], 'q', { alpha: 0.6, edge: false }), arrow('k', [0, 0], KNOWN1, 'q', '', { w: 4 }), arrow('y', [0, 0], s.you, 'k', '', { w: 4, grab: 'you' }), dots('o', [[0, 0]], 'soft', { size: 5 })]; },
      rows: s => [['Likeness', alike1(s), { max: 1, both: true, col: 'k' }], ['Decision', alike1(s) >= s.strict ? '<b>same person</b>' : 'someone else']],
      more: 'The likeness is the <b>cosine</b> of the angle, from <a href="../chapter-01/">chapter 1</a>. Real arrows have about 200 numbers. Well-known networks for this are the x-vector and ECAPA-TDNN. The person does not need to say a fixed sentence, and does not have to be among the people the network was trained on.',
      controls: [{ key: 'strict', label: 'Needed likeness', min: 0.2, max: 0.98, step: 0.02 }],
      try: { say: 'make the orange arrow longer than 2.4 and still accepted.', show: { you: [2, 1.6], strict: 0.7 }, ok: s => V.len(s.you) > 2.4 && alike1(s) >= s.strict, won: 'Only the direction counts.' } },
    { name: 'Two kinds of mistakes', title: 'Where do you draw the line?', ...DESK, hint: 'Drag the pink line.',
      text: 'The likeness is never perfect. <b>Strangers</b> (orange) are sometimes similar by chance, and the <b>right</b> person (blue) can sound different with a cold. So any limit makes mistakes. Too low lets strangers in, too high sends the right person away. Move the line and watch both.',
      draw: s => { const P = [-3.4, 3.4, 0.8, 3.4], X = v => (v + 0.3) / 1.4, f = ([m, d], v) => Math.exp(-(((v - m) / d) ** 2) / 2) * 0.12 / d, go = B => span(-0.3, 1.1, 120).map(v => inPane(P, X(v), f(B, v))), l = within(s.limit, 0, 0.95), tail = (B, a, b) => [inPane(P, X(a), 0), ...span(a, b, 60).map(v => inPane(P, X(v), f(B, v))), inPane(P, X(b), 0)]; return [zero('z', P), area('fa', tail(STRANGER, l, 1.1), 'k', { alpha: 2, edge: false }), area('fr', tail(FRIEND, -0.3, l), 'q', { alpha: 2, edge: false }), path('a', go(STRANGER), 'k', { w: 3 }), path('b', go(FRIEND), 'q', { w: 3 }), segs('l', [inPane(P, X(l), 0), inPane(P, X(l), 1.08)], 'v', { w: 3 }), dots('d', [inPane(P, X(l), 0)], 'v', { size: 8, grab: 'limit' }), ...marks('m', P, 0.45, -0.3, 1.1, [0, 0.25, 0.5, 0.75, 1]), tag('x', 0, 0.05, 'likeness', { size: 13 })]; },
      rows: s => [['Strangers let in', letIn(s.limit) * 100, { max: 100, col: 'k' }], ['Right person sent away', sentAway(s.limit) * 100, { max: 100, col: 'q' }]], worked: 'In percent. The filled areas are the mistakes.',
      more: 'The two numbers are the <b>false acceptance</b> and <b>false rejection</b> rate. The point where they are equal is the <b>equal error rate</b>, a common way to compare systems. It is rarely the best limit in practice. A bank fears strangers more, a phone that wakes up to your voice fears annoying you.',
      controls: [{ key: 'limit', label: 'Limit', min: 0, max: 0.95, step: 0.01, drag: p => (p[0] + 3.4) / 6.8 * 1.4 - 0.3 }], sweep: { key: 'limit', path: [0.05, 0.4], ms: 4000 },
      try: { say: 'find the limit where both mistakes are equally likely.', show: { limit: 0.45 }, ok: s => Math.abs(letIn(s.limit) - sentAway(s.limit)) < 0.012, won: 'About 5% each. That is the equal error rate of this example.' } },
    { name: 'Listen longer', title: 'One moment is not enough', ...DESK, c: [0.8, 0.9], r: 3,
      text: 'A single moment says little about a person: it may be an "ah" or an "s". Each grey dot is the end of an arrow from <b>one</b> moment. Blue is the true voice. The orange arrow is the <b>average</b> of all moments so far. Add more moments and it calms down near the true one.',
      draw: s => { const n = Math.round(within(s.moments, 1, 60)); return [dots('c', cloud3(s.seed).map((p, i) => (i < n ? p : mean3(s))), 'soft', { size: 4, alpha: 0.6 }), arrow('t', [0, 0], TRUE3, 'q', '', { w: 4 }), arrow('m', [0, 0], mean3(s), 'k', '', { w: 4 }), dots('o', [[0, 0]], 'soft', { size: 5 })]; },
      rows: s => [['Moments used', String(Math.round(within(s.moments, 1, 60)))], ['Distance to the true voice', gap3(s), { max: 1.6, col: 'k' }]],
      more: 'With n independent moments the scatter of the average shrinks like 1 ÷ √n. Four times as long is twice as good. Networks add the <b>spread</b> of the moments to the average, because a lively voice and a calm one can have the same average. This is <b>statistics pooling</b>.',
      controls: [{ key: 'moments', label: 'Moments', min: 1, max: 60, step: 1 }, { type: 'button', label: 'Another recording', run: s => ({ seed: s.seed % 30 + 1 }) }], sweep: { key: 'moments', path: [1, 40], ms: 7000, whole: true },
      try: { say: 'use at least 45 moments and compare two recordings.', show: { moments: 60, seed: 2 }, ok: s => s.moments >= 45 && s.seed !== 1, won: 'With this many moments, both recordings end close to the same arrow.' } },
    { name: 'Trust the clear moments', title: 'Not all moments count the same', ...DESK,
      text: 'Ten moments of a call, and each one guesses how high the voice is. In the middle a <b>car</b> drives by, and three guesses are far off. A plain average falls for them. Let the program also judge how <b>clear</b> each moment is, and give the clear ones more weight.',
      draw: s => { const P = [-3.4, 3.4, 0.7, 3.6], { w, v } = pooled4(s), y = x => (x - 100) / 170, m = Math.max(...w); return [zero('z', P), ...GUESS4.map((g, i) => { const c = (i + 0.5) / 10; return area('b' + i, [inPane(P, c - 0.036, 0), inPane(P, c + 0.036, 0), inPane(P, c + 0.036, y(g)), inPane(P, c - 0.036, y(g))], CLEAR4[i] < 0.5 ? 'k' : 'q', { alpha: 0.25 + 2.6 * w[i] / m, edge: false }); }), path('t', [inPane(P, 0, y(150)), inPane(P, 1, y(150))], 'ink', { w: 1.6, dash: [6, 5] }), path('v', [inPane(P, 0, y(v)), inPane(P, 1, y(v))], 'v', { w: 3.4 }), tag('n', 0, 0.4, 'ten moments, the car passes in the middle', { size: 13 }), tag('h', 3.4, 4.75, 'pink: the answer, dashed: the truth', { size: 13, align: 'right' })]; },
      rows: s => { const { w, v } = pooled4(s); return [['Answer', `<b>${n2(v, 0)} Hz</b>`], ['Weight of the three bad ones', (w[3] + w[4] + w[5]) * 100, { max: 100, col: 'k' }]]; }, worked: 'The true pitch is 150 Hz.',
      more: 'This is <b>attentive pooling</b>. In a network nobody writes down how clear a moment is. A small part of the network learns to give the scores, because better scores make fewer mistakes in training. The formula is the usual one: softmax of the scores, then a weighted average.',
      controls: [{ key: 'trust', label: 'How much clearness counts', min: 0, max: 10, step: 0.5 }], sweep: { key: 'trust', path: [0, 4], ms: 4000 },
      try: { say: 'bring the answer within 1 Hz of the truth.', show: { trust: 8 }, ok: s => Math.abs(pooled4(s).v - 150) < 1, won: 'The car is still there, but nobody listens to it.' } },
    { name: 'Leave a gap', title: 'Make training harder than the test', ...DESK, c: [0, 0], r: 2.4, hint: 'Drag the pink dot around the circle.',
      text: 'Three people, three directions. The pink dot is a recording of <b>Ann</b>. In training the network is already happy when it is a bit closer to her than to the others. We want more. So we <b>pretend</b> the angle to Ann is larger than it is. Now it is only happy when the recordings lie close to her.',
      drag: (s, key, p) => (key === 'spot5' ? { angle: Math.round(within(90 + ((Math.atan2(p[1], p[0]) * 180 / Math.PI - 90 + 540) % 360 - 180), 0, 180)) } : null),
      draw: s => { const at = d => [2 * Math.cos(rad(d)), 2 * Math.sin(rad(d))], a = within(s.angle, 0, 180), off = a < 90 ? a - s.margin : a + s.margin; return [path('c', span(0, 360, 72).map(at), 'soft', { w: 1.3 }), ...HOME5.map((h, i) => arrow('h' + i, [0, 0], at(h), i ? 'q' : 'k', '', { w: 4 })), tag('n0', 0, 2.3, 'Ann', { col: 'k', size: 17 }), tag('n1', -2.05, -1.25, 'Ben', { col: 'q', size: 17 }), tag('n2', 2.05, -1.25, 'Eve', { col: 'q', size: 17 }), path('m', span(a, off, 20).map(at), 'v', { w: 6, alpha: 0.4 }), dots('p', [at(a)], 'v', { size: 9, grab: 'spot5' }), dots('g', [at(off)], 'v', { size: 5, alpha: s.margin ? 0.5 : 0.011 })]; },
      rows: s => [['Sure it is Ann', sure5(within(s.angle, 0, 180), 0) * 100, { max: 100, col: 'k' }], ['As training sees it', sure5(within(s.angle, 0, 180), s.margin) * 100, { max: 100, col: 'v' }]], worked: 'In percent.',
      more: 'This is the <b>additive angular margin</b>: cos(θ + m) in place of cos(θ), only for the right person and only in training. The scores are also multiplied by a fixed number, here 3. Real networks use about 30. The result is tight groups with wide gaps, which is what the limit in step 2 needs.',
      controls: [{ key: 'angle', label: 'Direction of the recording', min: 0, max: 180, step: 1, show: x => `${Math.round(Math.abs(x - 90))}° from Ann` }, { key: 'margin', label: 'Extra angle', min: 0, max: 40, step: 1, show: x => `${x}°` }], sweep: { key: 'margin', path: [0, 20], ms: 3500, whole: true },
      try: { say: 'use an extra angle of 30° and move the dot until training is 95% sure as well.', show: { margin: 30, angle: 85 }, ok: s => s.margin >= 30 && sure5(s.angle, s.margin) >= 0.95, won: 'It has to come much closer to Ann than before.' } },
    { name: 'Who spoke when?', title: 'Sort a conversation', ...DESK,
      text: 'A meeting was recorded. Nobody told the program <b>who</b> was there, not even how many. It cuts the recording into pieces and gives each one an arrow (the dots above). Then it joins the two closest groups, again and again, until the next two are too <b>far apart</b>. You decide what is too far.',
      draw: s => { const G = sorted6(s.far), n = TALK6.length; return [path('c', span(0, 180, 60).map(d => [2.6 * Math.cos(d * Math.PI / 180), 1.9 + 2.6 * Math.sin(d * Math.PI / 180)]), 'soft', { w: 1.2 }), ...TALK6.map((t, i) => dots('d' + i, [[2.6 * Math.cos(t.d * Math.PI / 180), 1.9 + 2.6 * Math.sin(t.d * Math.PI / 180)]], COL6[Math.min(4, G[i])], { size: 7 })), ...TALK6.map((t, i) => { const x = -3.4 + 6.8 * i / n; return area('b' + i, [[x + 0.02, 0.7], [x + 6.8 / n - 0.02, 0.7], [x + 6.8 / n - 0.02, 1.4], [x + 0.02, 1.4]], COL6[Math.min(4, G[i])], { alpha: 2.4, edge: false }); }), tag('t', 0, 0.4, 'the conversation, from start to end', { size: 13 })]; },
      rows: s => { const n = new Set(sorted6(s.far)).size; return [['People found', `<b>${n}</b>`], ['Pieces', String(TALK6.length)]]; }, worked: 'Equal colours mean the same person.',
      more: 'This task is called <b>diarisation</b>. It answers "who spoke when", without names. The joining method is <b>agglomerative clustering</b>. How good it is, is measured by the share of time that is missed, wrongly added, or given to the wrong person. The number of groups is the hard part, just as here.',
      controls: [{ key: 'far', label: 'Too far apart', min: 0.001, max: 1, step: 0.001, show: x => n2(x) }], sweep: { key: 'far', path: [0.001, 0.02], ms: 4000 },
      try: { say: 'find the setting that gives three people.', show: { far: 0.15 }, ok: s => new Set(sorted6(s.far)).size === 3, won: 'A wide range of settings gives three. That is a good sign.' } },
    { name: 'Both at once', title: 'People talk at the same time', mode: 'grid', hint: 'Tap the boxes.',
      text: 'Sorting pieces has a weakness: each piece gets just <b>one</b> name. But people interrupt each other. The cure is a simple question for <b>every</b> person at every moment: speaking, yes or no? The top row tells you who can be heard. Fill in the table.',
      table: s => ({ w: 9.6, h: 5.4, items: [note('h', 0, 0.15, 'heard', { w: 1.4, h: 0.9 }), ...REAL7.map((r, t) => note('t' + t, 1.55 + t, 0.15, r.map((v, i) => (v ? CAST7[i][0] : '')).join('+').replace(/^\++|\++$/g, '').replace(/\++/g, '+') || 'none', { w: 0.94, h: 0.9 })), ...CAST7.flatMap((n, i) => [note('n' + i, 0, 1.3 + i * 1.3, n, { w: 1.4, h: 1.1, tone: 'q' }), ...REAL7.map((_, t) => { const on = s.sheet[t * 3 + i] === '1'; return { id: `c${i}${t}`, at: t * 3 + i, x: 1.55 + t, y: 1.3 + i * 1.3, w: 0.94, h: 1.1, text: on ? 'yes' : '·', tone: on ? 'k' : '', tap: true, say: `${n}, moment ${t + 1}: ${on ? 'speaking' : 'quiet'}` }; })])] }),
      tap: (s, c) => (c.at === undefined ? null : { sheet: [...s.sheet].map((v, i) => (i === c.at ? (v === '1' ? '0' : '1') : v)).join('') }),
      rows: s => [['Wrong boxes', wrong7(s), { max: 24, col: 'k' }]], worked: 'With one name per moment, at least three boxes stay wrong.',
      more: 'A network that fills such a table directly is called <b>end-to-end diarisation</b>. It uses a sigmoid for each person in place of one softmax over all. A new problem appears: which column is Ann? The order is free, so training has to try all orders and take the best. Lesson 5 comes back to this.',
      try: { say: 'fill in the table without a mistake.', show: { sheet: REAL7.flat().join('') }, ok: s => wrong7(s) === 0, won: 'Three moments have two people at once, and one has nobody.' } },
    { name: 'Sound as tiles', title: 'Let a picture network listen', ...DESK,
      text: 'A dog, a siren, rain: how can a program name <b>any</b> sound? The sound picture is a picture. So cut it into square <b>tiles</b> and give them to the same kind of network that looks at photos. Small tiles show more detail. Overlapping tiles do not miss what lies on a border. Both cost more work.',
      draw: s => { const B = [-3.4, 3.4, 0.9, 4.3], { p, step } = cut8(s), W = FILM8[0].length, X = t => B[0] + 6.8 * t / W, Y = b => B[2] + 3.4 * b / 128, g = []; for (let t = 0; t <= W + 1e-9; t += step) g.push([X(t), B[2]], [X(t), B[3]]); for (let b = 0; b <= 128; b += step) g.push([B[0], Y(b)], [B[1], Y(b)]); return [heat('h', FILM8, B, 'q'), segs('g' + s.patch + s.overlap, g, 'soft', { w: 1, alpha: 0.6 }), rim('r', B), rim('o', [X(step), X(step + p), Y(128 - p), Y(128)], 'k', { w: 4 }), tag('t', 0, 0.55, 'orange: one tile', { size: 13, col: 'k' })]; },
      rows: s => { const { n } = cut8(s); return [['Tiles for 10 seconds', `<b>${many(n)}</b>`], ['Pairs to compare', many(n * n)]]; }, worked: '10 seconds are 1,024 pieces with 128 bands. The tiles look wide only because the picture is stretched.',
      more: 'This is the <b>Audio Spectrogram Transformer</b>. It uses tiles of 16 × 16 that overlap by 6, which gives 12 · 101 = 1,212 tiles for ten seconds. It even starts from a network that was trained on photos. That helps, although a photo and a sound picture have little in common.',
      controls: [{ type: 'choice', key: 'patch', label: 'Tile size', options: [['8', '8'], ['16', '16'], ['32', '32']] }, { type: 'choice', key: 'overlap', label: 'Overlap', options: [['no', 'No'], ['yes', 'Yes']] }],
      try: { say: 'choose the setting of the Audio Spectrogram Transformer. You find it under "More about this".', show: { patch: '16', overlap: 'yes' }, ok: s => s.patch === '16' && s.overlap === 'yes', won: 'Almost 1.5 million pairs. Ten seconds are already a lot.' } },
    { name: 'When did it bark?', title: 'Learn from a lazy label', ...DESK,
      text: 'Most sound collections say only "there is a <b>dog</b> in this clip", not when. So the network gives a chance for each moment, and we squeeze them into <b>one</b> number for the clip. The average overlooks a short bark. The largest value notices it, but it also believes a single slip.',
      draw: s => { const P = [-3.4, 3.4, 0.8, 3.5], v = pool9(s); return [zero('z', P), ...bars('b', dog9(s), P, 'q', { tone: i => (i === 1 ? 'k' : 'q') }), path('h', [inPane(P, 0, 0.5), inPane(P, 1, 0.5)], 'soft', { w: 1.4, dash: [5, 5] }), path('v', [inPane(P, 0, v), inPane(P, 1, v)], 'v', { w: 3.4 }), tag('t', 0, 0.45, 'chance of a dog at ten moments', { size: 13 }), tag('p', 3.4, 4.7, 'pink: the whole clip', { size: 13, col: 'v', align: 'right' })]; },
      rows: s => [['Whole clip', pool9(s) * 100, { max: 100, col: 'v' }], ['Label', pool9(s) > 0.5 ? '<b>dog</b>' : 'no dog']],
      more: 'The third way weighs each moment with its own chance: Σ p² ÷ Σ p. It lies between the other two. Labels for the whole clip are called <b>weak labels</b>. A nice side effect: after training, the chances of the single moments show <b>when</b> the dog barked, although nobody ever said so.',
      controls: [{ type: 'choice', key: 'pool', label: 'Squeeze with', options: [['mean', 'Average'], ['max', 'Largest'], ['self', 'Weighted']] }, { key: 'bark', label: 'Moments with barking', min: 1, max: 7, step: 1 }, { type: 'choice', key: 'click', label: 'A slip', options: [['no', 'No'], ['yes', 'Yes']] }],
      try: { say: 'shorten the bark to one moment. Which way still finds the dog?', show: { bark: 1, pool: 'max' }, ok: s => Math.round(s.bark) === 1 && pool9(s) > 0.5, won: 'Now make a slip and see what each way does with it.' } },
    { name: 'Twelve note names', title: 'Which chord is this?', mode: 'grid', hint: 'Tap the keys.',
      text: 'A C is a C, high or low. So for harmony we throw all octaves together, and only <b>twelve names</b> are left. Tap keys and look at the numbers above them: they show how strong each name is in the sound. Change the <b>octave</b>. The numbers hardly move, although every note is different.',
      table: s => { const { c } = chord10(s.keys, s.octave); return { w: 9.7, h: 4.2, items: Aud.NOTES.flatMap((n, i) => [{ id: 'v' + i, x: i * 0.8 + 0.05, y: 0.3, w: 0.76, h: 0.8, text: n2(c[i], 1), tone: c[i] > 0.5 ? 'k' : '', dim: c[i] < 0.05 }, { id: 'k' + i, i, x: i * 0.8 + 0.05, y: 1.35, w: 0.76, h: n.includes('♯') ? 1.7 : 2.6, text: n, tone: s.keys[i] === '1' ? 'q' : '', ring: s.keys[i] === '1', tap: true, say: `Key ${n}` }]) }; },
      tap: (s, c) => (c.i === undefined ? null : { keys: [...s.keys].map((v, i) => (i === c.i ? (v === '1' ? '0' : '1') : v)).join('') }),
      rows: s => { const { best } = chord10(s.keys, s.octave); return [['Closest chord', best ? `<b>${best.name}</b>` : 'needs three keys'], ['How close', best ? best.v : 0, { max: 1, col: 'k' }]]; },
      more: 'The twelve numbers are called <b>chroma</b>. Each bar of the spectrum belongs to the nearest note, and notes an octave apart share a name. A string also rings at three times its pitch, which is <b>another</b> name. That is why a single C also shows a little G. Chords are found by comparing with 24 patterns, major and minor on each of the twelve notes.',
      controls: [{ key: 'octave', label: 'Octave', min: 3, max: 5, step: 1 }, listen(s => hear(chord10(s.keys, s.octave).x)), { type: 'button', label: 'Clear', run: () => ({ keys: '000000000000' }) }],
      try: { say: 'find a minor chord. Start with A, C and E.', show: { keys: '100010000100' }, ok: s => /minor/.test(chord10(s.keys, s.octave).best?.name || ''), won: 'Change only the C to a C♯ and it turns into A major.' } },
    { name: 'Find the beat', title: 'Where would you clap?', ...DESK,
      text: 'The blue spikes show where something <b>new</b> starts: a drum, a click. The pink lines are your claps. Change the <b>tempo</b> until each clap meets a strong hit. Press Listen to hear the drums together with your claps. If you clap twice as fast, many claps fit too, but only the weak hits are added.',
      draw: s => { const P = [-3.4, 3.4, 1, 3], T = ticks11(s); return [zero('z', P), path('o', ONSET11.map((v, i) => inPane(P, i / 299, v)), 'q', { w: 2.4 }), ...Sig.make(22, i => { const u = i < T.length ? T[i] / SECS11 : 0; return path('t' + i, [inPane(P, u, -0.08), inPane(P, u, 1.12)], 'v', { w: 2.6, alpha: i < T.length ? 0.75 : 0.011 }); }), ...marks('m', P, 0.4, 0, 6, [0, 1, 2, 3, 4, 5, 6]), tag('x', 0, 0.05, 'seconds', { size: 13 })]; },
      rows: s => [['Claps meet a hit', fit11(s) * 100, { max: 100, col: 'v' }], ['Between two claps', `${n2(60 / s.tempo)} s`]],
      more: 'The spikes are the <b>onset strength</b>: how much louder each band gets from one piece to the next, added up. A program tests many tempos by sliding the curve over itself, just like the pitch search in lesson 1. Half and double tempo are the classic mistakes, and people do not always agree either.',
      controls: [{ key: 'tempo', label: 'Tempo', min: 60, max: 210, step: 1, show: x => `${x} per minute` }, { key: 'start', label: 'First clap later by', min: 0, max: 0.6, step: 0.02, show: x => `${n2(x)} s` }, listen(s => { const x = DRUM11.slice(); for (const t of ticks11(s)) { const a = Math.round(t * 16000); for (let i = 0; i < 500 && a + i < x.length; i++) x[a + i] += 0.35 * Math.sin(TAU * 1500 * i / 16000) * Math.exp(-i / 120); } Sig.play(x, { secs: 6 }); })],
      try: { say: 'find a tempo where the claps meet the hits at 80% or more.', show: { tempo: 100, start: 0 }, ok: s => fit11(s) >= 0.8, won: '100 beats per minute.' } },
    { name: 'Name that song', title: 'Find two seconds in millions of songs', ...DESK, hint: 'Drag the orange dot to move the snippet.',
      text: 'You hold your phone up in a loud bar. The program keeps only the <b>strongest spots</b> of the sound, like stars in the sky. Noise adds some stars and hides others, but many stay. Slide the orange snippet along the blue song. At the <b>right</b> place, many stars fall together at once.',
      draw: s => { const X = t => -3.4 + 6.8 * (t + 0.5) / 60, Y = f => 1.9 + 2.7 * (f + 0.5) / 24, o = Math.round(within(s.shift, 0, 42)), P = [X(-0.5), X(42.5), 0.65, 0.85]; return [rim('r', [-3.4, 3.4, 1.9, 4.6]), dots('s', SONG12.map(([t, f]) => [X(t), Y(f)]), 'q', { size: 5 }), area('w', [[X(o - 0.5), 1.9], [X(o + 17.5), 1.9], [X(o + 17.5), 4.6], [X(o - 0.5), 4.6]], 'k', { alpha: 0.4 }), dots('c', CLIP12.map(([t, f]) => [X(t + o), Y(f)]), 'k', { size: 3 }), zero('z', P), ...bars('b', COUNT12.map(v => Math.max(0.01, v / Math.max(...COUNT12))), P, 'soft', { fill: 0.8, tone: i => (i === o ? 'k' : 'soft') }), dots('g', [[X(o), 0.65]], 'k', { size: 8, grab: 'shift' }), tag('t', -3.4, 0.28, 'stars that fit, for each place', { size: 13, align: 'left' })]; },
      rows: s => [['Stars that fit', hits12(Math.round(within(s.shift, 0, 42))), { max: CLIP12.length, col: 'k' }], ['Stars in the snippet', String(CLIP12.length)]],
      more: 'This is how <b>audio fingerprints</b> work, the idea behind Shazam. Stars are stored in pairs: two pitches and the time between them make a key, and a table says at once which songs have that key and where. If many keys agree on the same song and the <b>same shift</b>, it is found. It works for the same recording only, not for someone who sings the song.',
      controls: [{ key: 'shift', label: 'Place in the song', min: 0, max: 42, step: 1, drag: p => (p[0] + 3.4) / 6.8 * 60 - 0.5 }], sweep: { key: 'shift', path: [0, 18], ms: 6000, whole: true },
      try: { say: 'find the place where the snippet comes from.', show: { shift: 21 }, ok: s => Math.round(s.shift) === 21, won: 'One tall bar among small ones. Chance alone would hardly ever do that.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>You against the computer</h2><p>Four people work here. One of them calls and says a word you have <b>not</b> heard from them before. Listen to the call, listen to the four, and decide who it is. Then see what the computer thinks. It compares voice prints of 13 numbers.</p>
      <p><button id="call10" class="solid">Listen to the call</button> <button id="fresh10" class="quiet">Next call</button></p>
      <div class="pick"><span>Listen to</span><div id="team10"></div></div>
      <div class="pick"><span>It was</span><div id="vote10"></div></div>
      <label>Noise on the line: <output id="lineo"></output><input id="line10" type="range" min="0" max="10" step="1"></label>
      <p id="score10" aria-live="polite"></p></div>
      <div><p>How far the call is from each voice, for the computer</p><div id="dist10"></div><p id="says10" aria-live="polite"></p></div></div>`,
    mount() {
      const TEAM = [['Ada', 115, 0.97], ['Bo', 150, 1.08], ['Cleo', 215, 1.1], ['Dan', 125, 1.14]], HELLO = [['h'], ['e', 0.14], ['l'], ['o', 0.24]], WORDS = [[['n'], ['o', 0.3]], [['m'], ['a', 0.16], ['m'], ['a', 0.2]], [['y'], ['e', 0.18], ['s']], [['w'], ['a', 0.26], ['u', 0.1]], [['m'], ['u', 0.2], ['n']], [['i', 0.18], ['z'], ['i', 0.22]]];
      let at = 1, noise = 0, vote = -1, you = 0, box = 0, all = 0;
      const say = (list, who, n, seed) => { const [, pitch, size] = TEAM[who], r = Stat.rng(seed), x = Aud.say(list, { pitch: u => pitch * (1.06 - 0.12 * u), size, seed }); return x.map(v => v + 0.004 * n * Stat.gauss(r)); };
      const known = Stat.keep(who => middle([HELLO, WORDS[0], WORDS[3]].map((w, i) => Aud.print(say(w, who, 0.05, 3 + i))))), call = Stat.keep((at, n) => { const r = Stat.rng(at * 31), who = Math.floor(r() * 4), word = [1, 2, 4, 5][Math.floor(r() * 4)], x = say(WORDS[word], who, n + 0.05, at + 90), p = Aud.print(x), d = TEAM.map((_, i) => V.len(V.sub(p, known(i)))); return { who, x, d, best: d.indexOf(Math.min(...d)) }; });
      for (const id of ['team10', 'vote10']) $(id).innerHTML = TEAM.map(([n], i) => `<button data-k="${i}">${n}</button>`).join('');
      $('dist10').innerHTML = TEAM.map(([n], i) => `<div class="row"><span>${n}</span><span class="bar"><b id="d10${i}" style="left:0;background:var(--q)"></b></span><span class="n" id="n10${i}"></span></div>`).join('');
      function draw() {
        const c = call(at, noise), open = vote >= 0; $('lineo').textContent = noise ? `${noise * 10}%` : 'none'; $('line10').value = noise; for (const b of $('vote10').children) { b.setAttribute('aria-pressed', +b.dataset.k === vote); b.disabled = open; }
        TEAM.forEach((_, i) => { $('d10' + i).style.width = open ? `${Math.min(100, c.d[i] / 8 * 100)}%` : '0'; $('n10' + i).textContent = open ? n2(c.d[i]) : '?'; }); $('says10').textContent = open ? `The computer says ${TEAM[c.best][0]}. It was ${TEAM[c.who][0]}.` : 'Decide first, then you see the numbers. Smaller is closer.'; $('score10').textContent = all ? `After ${all} ${all === 1 ? 'call' : 'calls'}: you ${you}, computer ${box}.` : 'No calls answered yet.'; $('line10').disabled = open;
      }
      $('call10').onclick = () => hear(call(at, noise).x); $('team10').onclick = e => { const b = e.target.closest('button'); if (b) hear(say(HELLO, +b.dataset.k, 0, 3)); }; $('fresh10').onclick = () => { at++; vote = -1; draw(); }; $('line10').oninput = e => { noise = +e.target.value; draw(); };
      $('vote10').onclick = e => { const b = e.target.closest('button'); if (!b || vote >= 0) return; vote = +b.dataset.k; const c = call(at, noise); all++; you += +(vote === c.who); box += +(c.best === c.who); draw(); };
      draw(); return draw;
    } },
  builder: {
    inputs: { a: { name: 'First voice', cls: 'q', about: 'A voice as an arrow.', get: s => s.a }, b: { name: 'Second voice', cls: 'k', about: 'Another voice as an arrow.', get: s => s.b },
      e: { name: 'How clear', cls: 'v', about: 'How clear three moments of the recording are.', get: s => s.scores }, h: { name: 'What they say', cls: 'q', about: 'One number about the voice from each moment.', get: s => s.says },
      x: { name: 'Moments', cls: 'q', about: 'One number about the voice, measured at four moments.', get: s => s.pitches } },
    vary: ['a', 'b', 'scores', 'says', 'pitches'], blocks: ['dot', 'length', 'divide', 'softmax', 'centre', 'square', 'mean', 'root'],
    tasks: [
      { name: 'Same person?', say: 'Take the dot product of the two arrows and divide it by the length of the first, then by the length of the second.', goal: s => V.dot(s.a, s.b) / (V.len(s.a) * V.len(s.b)), recipe: { t: ['dot', 'a', 'b'], m: ['length', 'a'], n: ['length', 'b'], p: ['divide', 't', 'm'], y: ['divide', 'p', 'n'], o: ['out', 'y'] }, remove: ['t'], done: 'This is the cosine. How loud or long the recording is does not matter.' },
      { name: 'Trust the clear ones', say: 'Turn clearness into shares and mix the three numbers with them.', goal: s => V.dot(Learn.softmax(s.scores), s.says), recipe: { t: ['softmax', 'e'], y: ['dot', 't', 'h'], o: ['out', 'y'] }, remove: ['t'], done: 'The clearest moment has the most to say.' },
      { name: 'How lively', say: 'Measure how much the number moves: take away its average, square, average again, and take the root.', goal: s => { const m = Stat.mean(s.pitches); return Math.sqrt(Stat.mean(s.pitches.map(v => (v - m) ** 2))); }, recipe: { t: ['centre', 'x'], u: ['square', 't'], w: ['mean', 'u'], y: ['root', 'w'], o: ['out', 'y'] }, remove: ['u'], done: 'A calm and a lively voice can have the same average. This number tells them apart.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(3)

# voices as arrows: 20 people, 10 recordings each
people = rng.normal(size=(20, 16))
X = np.repeat(people, 10, axis=0) + 0.9 * rng.normal(size=(200, 16))
X /= np.linalg.norm(X, axis=1, keepdims=True)
who = np.repeat(np.arange(20), 10)
i, j = np.triu_indices(200, 1)
score, same = (X[i] * X[j]).sum(1), who[i] == who[j]

limit = ${n2(s.limit)}
print("strangers let in  %.3f" % (score[~same] >= limit).mean())
print("friends sent away %.3f" % (score[same] < limit).mean())
grid = np.linspace(-1, 1, 2001)
A = np.array([(score[~same] >= g).mean() for g in grid])
R = np.array([(score[same] < g).mean() for g in grid])
k = abs(A - R).argmin()
print("equal error rate  %.3f at limit %.2f" % ((A[k] + R[k]) / 2, grid[k]))

# the twelve note names in a chord
fs, t = 8000, np.arange(8192) / 8000
names = "C C# D D# E F F# G G# A A# B".split()
keys = [k for k, on in enumerate("${s.keys}") if on == "1"]
x = sum((np.sin(2 * np.pi * 440 * 2 ** ((12 * (${s.octave} + 1) + k - 69) / 12) * t) for k in keys), np.zeros_like(t))
P = abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
f = np.fft.rfftfreq(len(x), 1 / fs)
use = (f > 60) & (f < 2000)
note = np.round(69 + 12 * np.log2(f[use] / 440)).astype(int) % 12
c = np.bincount(note, P[use], 12)
print("strong notes:", [names[k] for k in range(12) if c[k] > 0.2 * c.max() and c.max() > 0])`,
  about: '<p>The topics follow the original: speaker embeddings and how to compare them, error rates, pooling over time, angular margins, sorting a conversation by speaker, sound classification with patches and weak labels, chroma, beats and audio fingerprints. The examples, the pictures, the guessing game in the experiment and the block builder are additions. The recordings of voices, chords and drums are calculated on this page.</p>',
});
}
