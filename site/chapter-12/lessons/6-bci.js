{
// Step 1: two groups of cells, and what a sensor sees that sits h millimetres above them.
const reach1 = s => 10 ** within(s.above, -1.3, 1.3), field1 = h => x => (h / Math.hypot(x + 2, h)) ** 3 + (h / Math.hypot(x - 2, h)) ** 3, dip1 = s => { const f = field1(reach1(s)); return 1 - f(0) / Math.max(f(-2), f(0)); }, PLACES1 = [[-1.3, 'needles in the brain'], [0, 'a sheet on the brain'], [1.1, 'on the scalp']];
// Step 2: a quarter of a second from one electrode: slow waves, a few spikes, noise. Drawn with 1250 samples.
const RAW2 = (() => { const r = Stat.rng(10), n = 1250, slow = Sig.make(n, i => 1.1 * Math.sin(TAU * 8 * i / 5000) + 0.5 * Math.sin(TAU * 21 * i / 5000 + 1)), at = [90, 250, 380, 470, 640, 780, 905, 1010, 1160], sp = Array(n).fill(0); at.forEach((c, k) => { const h = k % 3 === 1 ? 1.1 : 1.8; for (let j = -8; j < 14; j++) sp[c + j] += h * (-Math.exp(-((j / 2.2) ** 2)) + 0.4 * Math.exp(-(((j - 6) / 3) ** 2))); }); const hiss = Sig.make(n, () => 0.16 * Stat.gauss(r)); return { slow, sp, at, raw: Sig.make(n, i => slow[i] + sp[i] + hiss[i]) }; })();
const low2 = Stat.keep(f => { const { b, a } = Sig.butter(f / 5000), once = x => Sig.run(b, a, x), back = x => once(once(x).reverse()).reverse(); return back(RAW2.raw); }), view2 = s => (s.band === 'raw' ? RAW2.raw : s.band === 'low' ? low2(200) : V.sub(RAW2.raw, low2(200)));
// Step 3: how many real spikes are found and how many false alarms come at a limit of k times the noise.
const HIGH3 = (() => { const r = Stat.rng(33), n = 1250, x = Sig.noise(n, 1, 71), at = Sig.make(14, i => 50 + i * 85 + Math.floor(20 * r())); at.forEach(c => { const h = 4 + 3.5 * r(); for (let j = -4; j < 8; j++) x[c + j] -= h * (Math.exp(-((j / 1.4) ** 2)) - 0.35 * Math.exp(-(((j - 4) / 2) ** 2))); }); return { x, at }; })(), found3 = Stat.keep(k => { const { x, at } = HIGH3, hits = []; for (let i = 0; i < x.length; i++) if (x[i] < -k) { hits.push(i); i += 12; } const real = at.filter(c => hits.some(h => Math.abs(h - c) < 8)).length; return { hits, real, wrong: hits.filter(h => !at.some(c => Math.abs(h - c) < 8)).length }; });
// Step 4: spikes of three cells near one needle, as shapes and as points.
const SHAPES4 = [[1.5, 2.2, 0.5, 6, 3], [1, 3.4, 0.7, 9, 4], [0.75, 1.6, 0.05, 6, 3]], cut4 = Stat.keep(noise => { const r = Stat.rng(4), W = [], who = []; for (let i = 0; i < 90; i++) { const [h, a, g, c, b] = SHAPES4[i % 3], k = 1 + 0.07 * Stat.gauss(r); who.push(i % 3); W.push(Sig.make(24, j => k * h * (-Math.exp(-(((j - 7) / a) ** 2)) + g * Math.exp(-(((j - 7 - c) / b) ** 2))) + noise * Stat.gauss(r))); } const X = Neuro.middle(W), S = M.svd(X), P = X.map(x => [V.dot(x, S[0].v), V.dot(x, S[1].v)]); return { W, who, P }; }), sort4 = s => { const n = Math.round(within(s.groups, 1, 4)), { P, who, W } = cut4(+within(s.hiss, 0, 0.8).toFixed(2)), start = Learn.spread(P, n, Stat.rng(7)), { g, C } = Learn.kmeans(P, start, 20).at(-1); return { P, who, W, g, C }; };
const clean4 = s => { const { g, who } = sort4(s), n = Math.max(...g) + 1; let ok = 0; for (let k = 0; k < n; k++) { const c = [0, 0, 0]; g.forEach((v, i) => { if (v === k) c[who[i]]++; }); ok += Math.max(...c); } return ok / g.length; };
// Step 5: the place where the hand wants to be, the shaky reading, and a filter that expects smooth movements.
const WISH5 = Sig.make(200, i => { const t = i * 0.05; return [2.6 * Math.sin(0.9 * t), 1.35 * Math.sin(1.8 * t + 0.6)]; }), SHAKE5 = [Sig.noise(200, 1, 5), Sig.noise(200, 1, 6)], paths5 = Stat.keep((noise, jump) => { const read = [0, 1].map(k => WISH5.map((v, i) => v[k] + noise * SHAKE5[k][i])), out = read.map(L => (jump > 0.98 ? L : Neuro.follow(L, jump, Math.max(0.02, noise)))), pair = L => L[0].map((v, i) => [v, L[1][i]]); return { raw: pair(read), out: pair(out), miss: Math.sqrt(Stat.mean(WISH5.map((v, i) => (out[0][i] - v[0]) ** 2 + (out[1][i] - v[1]) ** 2))), rawmiss: Math.sqrt(Stat.mean(WISH5.map((v, i) => (read[0][i] - v[0]) ** 2 + (read[1][i] - v[1]) ** 2))) }; }, 300);
const read5 = s => paths5(+within(s.noise, 0, 1.2).toFixed(2), +within(s.jump, 0.01, 1).toFixed(2));
// Step 6: what the brain signal says and what the language says, as log chances.
const SAY6 = [['wreck a nice beach', -1.0, -8.2], ['recognise speech', -1.9, -3.1], ['reckon ice peach', -1.6, -10.4]], best6 = s => { const w = within(s.trust, 0, 1), L = SAY6.map(([t, a, b]) => [t, a + w * b]).sort((a, b) => b[1] - a[1]); return L; };
// Step 7: the same movement on two days. The sheet has turned, because the needles have moved.
const LOOP7 = Sig.make(48, i => { const t = TAU * i / 48; return [1.15 * Math.cos(t) + 0.25 * Math.cos(2 * t), 0.75 * Math.sin(t) + 0.3 * Math.sin(2 * t)]; }), HISS7 = [Sig.noise(48, 1, 3), Sig.noise(48, 1, 4)], turn7 = (p, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c * p[0] - s * p[1], s * p[0] + c * p[1]]; }, later7 = s => LOOP7.map((p, i) => turn7([p[0] + 0.06 * HISS7[0][i], p[1] + 0.06 * HISS7[1][i]], 2.1 * within(s.drift, 0, 60))), fixed7 = s => later7(s).map(p => turn7(p, within(s.undo, -180, 180))), fit7 = s => { const Y = fixed7(s); return 1 - Y.reduce((t, p, i) => t + V.len(V.sub(p, LOOP7[i])) ** 2, 0) / LOOP7.reduce((t, p) => t + V.dot(p, p), 0); };
// Step 8: a hand closes on a paper cup. It holds from 2 newtons on and breaks above 3.5.
const grip8 = Stat.keep((touch, speed) => { let f = 0; const L = []; for (let i = 0; i <= 100; i++) { L.push(f); if (touch === 'yes') f += 0.02 * speed * (2.6 - (L[Math.max(0, i - 5)] || 0)); else f += 0.02 * speed * 1.4; } return L; }), cup8 = L => (Math.max(...L) > 3.5 ? 'crushed' : L.at(-1) < 2 ? 'dropped' : 'held');
Kit.add({
  id: 'bci', tab: 'Brain to computer', title: 'Thoughts that move a cursor',
  intro: 'Some people cannot move or speak, although their brain still plans every movement. A brain-computer interface listens to these plans and turns them into a cursor, a robot arm or a voice. This lesson follows the signal all the way: from the needle to the word on the screen.',
  state: { above: 1.1, band: 'raw', limit: 2, hiss: 0.15, groups: 1, noise: 0.5, jump: 1, trust: 0, drift: 40, undo: 0, touch: 'no', speed: 2.5, alarm: 0, send: 'raw', y3: [1, 2, -1.5], x2: [1, -0.5], C: [[1, 0], [0, 1], [1, 1]], g: [[0.4, 0, 0.2], [0, 0.3, 0.1]], z7: [1, 0.5], rot: 0.6, dec: [[1, 0.5], [-0.5, 1]] },
  steps: [
    { name: 'Through the wall', title: 'The closer, the clearer', ...DESK,
      text: 'Two groups of cells are active (orange), 4 mm apart. A sensor measures along the blue line. From <b>outside the skull</b> both melt into one broad hill, like a concert heard through a wall. Go closer, down to a sheet on the brain or needles inside it, and two hills appear.',
      draw: s => { const h = reach1(s), f = field1(h), P = [-3.2, 3.2, 1.9, 2.1], m = Math.max(f(-2), f(0)), y = 1.2 + 0.0 * h; return [slab('b', [-3.2, 3.2, 0.5, 1.15], 'v', { alpha: 0.9 }), tag('bt', -3.1, 0.3, 'brain', { size: 13, align: 'left' }), dots('c', [[-3.2 * 2 / 8, 0.85], [3.2 * 2 / 8, 0.85]], 'k', { size: 10 }), zero('z', P), graphOf('g', x => f(x) / m, -8, 8, P, 'q', { w: 4 }), path('l', [[-3.2, 1.22], [3.2, 1.22]], 'q', { w: 1.8, dash: [5, 5] }), tag('t', 0, 4.45, 'measured', { size: 13 })]; },
      rows: s => [['Sensor sits', PLACES1.reduce((a, b) => (Math.abs(b[0] - s.above) < Math.abs(a[0] - s.above) ? b : a))[1]], ['Dip between the hills', within(dip1(s), 0, 1) * 100, { max: 100, col: 'q' }]],
      more: '<b>EEG</b> needs no operation, but it hears only the sum of huge crowds. <b>ECoG</b> is a thin sheet on the surface of the brain. A <b>Stentrode</b> is pushed through a blood vessel, so nobody opens the skull. A <b>Utah array</b> has about a hundred needles that hear single cells. Over the months, scar tissue grows around needles, and the signal fades.',
      controls: [{ key: 'above', label: 'Distance to the cells', min: -1.3, max: 1.3, step: 0.05, show: x => `${n2(10 ** x, x < 0 ? 2 : 0)} mm` }, { type: 'choice', label: 'Go to', options: PLACES1.map(([v, t]) => [String(v), t]), run: (s, v) => ({ above: +v }), now: s => String(s.above) }], sweep: { key: 'above', path: [1.3, 0.45], ms: 4000 },
      try: { say: 'get a dip of 50% or more between the hills.', show: { above: 0 }, ok: s => dip1(s) >= 0.5, won: 'About one or two millimetres is enough here. The skull and skin alone are thicker than that.' } },
    { name: 'Slow and fast', title: 'Two messages in one wire', ...DESK,
      text: 'This is a quarter of a second from one needle. It holds two things at once. The <b>slow waves</b> come from many cells together. The tiny <b>spikes</b> come from one cell nearby. Split them with a filter: below 300 changes per second and above it.',
      draw: s => { const y = view2(s), P = [-3.3, 3.3, 2.6, s.band === 'high' ? 0.95 : 0.75]; return [zero('z', P), path('w', y.map((v, i) => inPane(P, i / 1249, v)), s.band === 'low' ? 'v' : s.band === 'high' ? 'k' : 'q', { w: 2 }), ...(s.band === 'high' ? [dots('d', RAW2.at.map(i => inPane(P, i / 1249, -2)), 'k', { size: 4 })] : []), ...marks('m', P, 0.45, 0, 250, [0, 50, 100, 150, 200, 250], x => `${x} ms`)]; },
      rows: s => [['You see', { raw: 'everything mixed', low: '<b>waves of the crowd</b>', high: '<b>nine spikes</b>' }[s.band]]],
      more: 'The slow part is the <b>local field potential</b>. Its waves have names: theta (4 to 8 per second) for memory, beta (13 to 30) when you hold still. Very quick ripples, called high gamma (70 to 200), follow how busy the nearby cells are, and speech decoders use them a lot. Mains hum at 50 or 60 per second has to be filtered out as well.',
      controls: [{ type: 'choice', key: 'band', label: 'Show', options: [['raw', 'Everything'], ['low', 'Slow part'], ['high', 'Fast part']] }],
      try: { say: 'make the spikes stand on a flat line.', show: { band: 'high' }, ok: s => s.band === 'high', won: 'Now a simple line is enough to count them. That is the next step.' } },
    { name: 'Draw the line', title: 'Spike or just noise?', ...DESK,
      text: 'A spike is a sharp <b>dip</b>. So draw a line, and whatever falls below it counts. If the line is too close to the noise, you get <b>false alarms</b> (pink). If it is too far away, you <b>miss</b> real spikes (grey). Drag the line to a good place.',
      draw: s => { const P = [-3.3, 3.3, 3.5, 0.33], k = within(s.limit, 1, 8), { x, at } = HIGH3, f = found3(+k.toFixed(1)), real = at.filter(c => f.hits.some(h => Math.abs(h - c) < 8)), lost = at.filter(c => !real.includes(c)), bad = f.hits.filter(h => !at.some(c => Math.abs(h - c) < 8)), U = i => i / 1249; return [path('w', x.map((v, i) => inPane(P, U(i), v)), 'soft', { w: 1.6 }), path('l', [inPane(P, 0, -k), inPane(P, 1, -k)], 'k', { w: 2.4, dash: [7, 6] }), dots('h', [inPane(P, 1, -k)], 'k', { size: 7, grab: 'limit' }), dots('r', real.map(c => [inPane(P, U(c), 0)[0], 4.6]), 'k', { size: 6 }), dots('m', lost.map(c => [inPane(P, U(c), 0)[0], 4.6]), 'soft', { size: 6, hollow: true }), dots('b', bad.map(c => [inPane(P, U(c), 0)[0], 4.3]), 'v', { size: 4 })]; },
      rows: s => { const f = found3(+within(s.limit, 1, 8).toFixed(1)); return [['Real spikes found', `<b>${f.real}</b> of ${HIGH3.at.length}`], ['False alarms', String(f.wrong)]]; }, worked: 'The line is measured in units of the noise.',
      more: 'Lines at about 4 or 4.5 times the noise are common. The noise itself is measured with the <b>median</b> (median of |x| ÷ 0.6745), because the spikes would spoil an ordinary spread. Many modern systems do not care which cell a spike came from. They simply count how often the line is crossed in every 20 ms.',
      controls: [{ key: 'limit', label: 'Line at', min: 1, max: 8, step: 0.1, show: x => `${n2(x, 1)} × noise`, drag: p => (3.5 - p[1]) / 0.33 }], sweep: { key: 'limit', path: [1, 2.6], ms: 4000 },
      try: { say: 'find at least 13 spikes with no false alarm.', show: { limit: 3.6 }, ok: s => { const f = found3(+within(s.limit, 1, 8).toFixed(1)); return f.real >= 13 && f.wrong === 0; }, won: 'There is only a small window for that, and it closes when the noise grows.' } },
    { name: 'Who was that?', title: 'Three cells, one needle', ...DESK,
      text: 'One needle often hears <b>several</b> cells. Each has its own typical shape (left), because each lies at another distance. Describe every spike with just <b>two numbers</b>, and it becomes a point (right). Points of the same cell lie together. How many groups do you see? Let the program sort them.',
      draw: s => { const { P, W, g } = sort4(s), col = ['q', 'k', 'v', 'soft'], at = p => [1.75 + p[0] * 0.62, 2.7 + p[1] * 0.75]; return [...col.map((c, k) => segs('w' + k, W.flatMap((w, i) => (g[i] === k && i < 60 ? w.slice(1).flatMap((v, j) => [[-3.3 + j * 0.115, 3.1 + w[j] * 0.95], [-3.3 + (j + 1) * 0.115, 3.1 + v * 0.95]]) : [])), c, { w: 1, alpha: 0.55 })), ...col.map((c, k) => dots('p' + k, P.filter((_, i) => g[i] === k).map(at), c, { size: 4.5 })), tag('t1', -2, 0.7, 'the spikes', { size: 13 }), tag('t2', 1.75, 0.7, 'two numbers for each', { size: 13 })]; },
      rows: s => [['Belongs to the right cell', clean4(s) * 100, { max: 100, col: 'q' }]],
      more: 'The two numbers are the first two <b>principal components</b> of the shapes, and the sorting is <b>k-means</b> from <a href="../chapter-06/">chapter 6</a>. This is called spike sorting. With thousands of channels nobody can check it by hand, so many decoders skip it and use all spikes of a needle together.',
      controls: [{ key: 'groups', label: 'Groups', min: 1, max: 4, step: 1 }, { key: 'hiss', label: 'Noise', min: 0, max: 0.8, step: 0.05 }], sweep: { key: 'hiss', path: [0, 0.4], ms: 3500 },
      try: { say: 'sort more than 95% to the right cell.', show: { groups: 3, hiss: 0.1 }, ok: s => clean4(s) > 0.95 && Math.round(s.groups) === 3, won: 'Three clouds, three cells.' } },
    { name: 'A calm hand', title: 'Trust the plan, not every twitch', ...DESK,
      text: 'Now read the <b>wish</b>. The person wants to draw the grey line. The cells tell the place, but with much noise, so the raw cursor (blue) twitches. A <b>Kalman filter</b> (orange) knows that hands do not jump. It moves only part of the way to each new reading. How big should that part be?',
      draw: s => { const q = read5(s), put = p => [p[0] * 1.05, 2.3 + p[1] * 1.15]; return [path('r', q.raw.map(put), 'q', { w: 1.2, alpha: 0.55 }), path('t', WISH5.map(put), 'soft', { w: 6, alpha: 0.6 }), path('o', q.out.map(put), 'k', { w: 3 })]; },
      rows: s => { const q = read5(s); return [['Mistake, raw', q.rawmiss, { max: 1.7, col: 'q' }], ['Mistake, filtered', q.miss, { max: 1.7, col: 'k' }]]; },
      more: 'At each step the filter <b>predicts</b> the next state, compares it with the reading, and corrects by the gain K = P ÷ (P + R). If the reading is shaky, K is small. You met it in <a href="../chapter-09/">chapter 9</a>. Older systems used a plain weighted sum of the last few moments, a Wiener filter. Newer ones use recurrent networks or transformers.',
      controls: [{ key: 'jump', label: 'How far the wish may jump', min: 0.01, max: 1, step: 0.01, show: x => (x > 0.98 ? 'no filter' : n2(x)) }, { key: 'noise', label: 'Noise of the cells', min: 0, max: 1.2, step: 0.05 }], sweep: { key: 'jump', path: [1, 0.5], ms: 4500 },
      try: { say: 'keep a noise of 0.5 or more and bring the mistake below 0.42.', show: { noise: 0.5, jump: 0.22 }, ok: s => s.noise >= 0.5 && read5(s).miss < 0.42, won: 'Go further down and it gets worse again: then the cursor lags behind the wish.' } },
    { name: 'Help from language', title: 'Did I really want to wreck a beach?', ...DESK,
      text: 'A person tries to <b>speak</b>, and the decoder offers three sentences. The brain signal alone (blue) likes the first one best. But nobody says that. A <b>language model</b> knows how likely each sentence is (orange). Add its opinion and watch the order change.',
      draw: s => { const w = within(s.trust, 0, 1), top = best6(s)[0][0], k = 0.42; return SAY6.flatMap(([t, a, b], i) => { const y = 4.1 - i * 1.35; return [word('t' + i, -3.2, y, t, t === top ? 'ink' : 'soft', { align: 'left', size: t === top ? 18 : 16 }), slab('a' + i, [3.2 + a * k, 3.2, y - 0.6, y - 0.3], 'q', { alpha: 3.2 }), slab('b' + i, [3.2 + (a + w * b) * k, 3.2 + a * k, y - 0.6, y - 0.3], 'k', { alpha: 3.2 })]; }).concat([tag('n', 3.2, 0.35, 'a shorter bar is more likely', { size: 13, align: 'right' })]); },
      rows: s => { const L = best6(s); return [['On the screen', `<b>${L[0][0]}</b>`]]; }, worked: 'The numbers are made up to show the idea.',
      more: 'In 2021 a person wrote about 90 letters a minute just by <b>imagining</b> handwriting (Willett and colleagues). Speech decoders have reached 60 to 80 words a minute. Nobody knows exactly when each sound was meant, so they are trained with <b>CTC</b>, as in <a href="../chapter-10/">chapter 10</a>. But a strong language model can also put words in your mouth.',
      controls: [{ key: 'trust', label: 'Weight of the language model', min: 0, max: 1, step: 0.01 }], sweep: { key: 'trust', path: [0, 0.15], ms: 3000 },
      try: { say: 'give language just enough weight to get the sensible sentence.', show: { trust: 0.25 }, ok: s => best6(s)[0][0] === 'recognise speech' && s.trust <= 0.4, won: 'Just enough. With too much weight, it would write what people usually say, not what this person means.' } },
    { name: 'The needles moved', title: 'Same dance, seen from another side', ...DESK,
      text: 'After some weeks the cursor goes wrong. The needles have shifted a little and now hear <b>other cells</b>. But the pattern of the whole crowd, the sheet from lesson 1, is <b>still the same shape</b>. It is only turned. Turn the new points (orange) until they lie on the old ones (blue).',
      draw: s => { const at = p => [p[0] * 1.9, 2.4 + p[1] * 1.6], Y = fixed7(s); return [path('a', [...LOOP7, LOOP7[0]].map(at), 'q', { w: 2 }), dots('ad', LOOP7.map(at), 'q', { size: 5 }), path('b', [...Y, Y[0]].map(at), 'k', { w: 1.4, alpha: 0.6 }), dots('bd', Y.map(at), 'k', { size: 5 }), segs('l', [0, 12, 24, 36].flatMap(i => [at(LOOP7[i]), at(Y[i])]), 'v', { w: 2 })]; },
      rows: s => [['The old decoder works', within(fit7(s), 0, 1) * 100, { max: 100, col: 'q' }]], worked: 'Pink lines join the same moment on both days.',
      more: 'Finding the best turn is the <b>Procrustes problem</b>. Its answer comes straight from the singular value decomposition: with ZᵀZ₀ = UΣVᵀ, the turn is R = UVᵀ. In real recordings the days do not come with matching moments for free. So one lets the person repeat known movements, or compares the whole clouds.',
      controls: [{ key: 'undo', label: 'Turn back', min: -180, max: 180, step: 1, show: x => `${n2(x, 0)}°` }, { key: 'drift', label: 'Days since the start', min: 0, max: 60, step: 1 }, { type: 'button', label: 'Let the formula do it', run: s => { const R = Neuro.onto(later7(s), LOOP7); return { undo: Math.round(Math.atan2(R[0][1], R[0][0]) * 180 / Math.PI) }; } }], sweep: { key: 'drift', path: [0, 50], ms: 4000, whole: true },
      try: { say: 'after 30 days or more, bring the old decoder back above 95%.', show: { drift: 40, undo: -84 }, ok: s => s.drift >= 30 && fit7(s) > 0.95, won: 'Nobody had to train again. You only changed the point of view.' } },
    { name: 'Feel the cup', title: 'Writing into the brain', ...DESK,
      text: 'A robot hand takes a <b>paper cup</b>. It must press harder than the lower line, or the cup slips. Above the upper line it is crushed. Without feeling, the person can only guess when to stop. Now give <b>touch</b> back: small currents tell the brain how hard the fingers press.',
      draw: s => { const L = grip8(s.touch, +within(s.speed, 0.5, 5).toFixed(1)), P = [-3.2, 1.2, 0.8, 0.72], c = cup8(L), sq = c === 'crushed' ? 0.45 : 1, X = 2.4, dy = c === 'dropped' ? -0.9 : 0; return [zero('z', P), slab('g', [P[0], P[1], 0.8 + 0.72 * 2, 0.8 + 0.72 * 3.5], 'q', { alpha: 1 }), path('f', L.map((v, i) => inPane(P, i / 100, Math.min(5.4, v))), 'k', { w: 4 }), tag('l1', P[0] + 0.1, 0.8 + 0.72 * 3.5 + 0.2, 'crushed above this', { size: 12, align: 'left' }), tag('l2', P[0] + 0.1, 0.8 + 0.72 * 2 - 0.2, 'slips below this', { size: 12, align: 'left' }), area('c', [[X - 0.32 * sq, 1.7 + dy], [X + 0.32 * sq, 1.7 + dy], [X + 0.5 * sq, 3 + dy], [X - 0.5 * sq, 3 + dy]], 'v', { alpha: 2.6 }), path('h1', [[X - 1, 3.4], [X - 0.95 * sq + 0.3 * (1 - sq), 2.9], [X - 0.5 * sq, 2.4]], 'ink', { w: 6 }), path('h2', [[X + 1, 3.4], [X + 0.95 * sq - 0.3 * (1 - sq), 2.9], [X + 0.5 * sq, 2.4]], 'ink', { w: 6 }), tag('x', -1, 0.4, 'time', { size: 13 })]; },
      rows: s => { const L = grip8(s.touch, +within(s.speed, 0.5, 5).toFixed(1)); return [['Force at the end', `${n2(L.at(-1), 1)} N`], ['The cup is', `<b>${cup8(L)}</b>`]]; },
      more: 'The method is called <b>intracortical microstimulation</b>. Tiny pulses into the touch area of the cortex feel like a touch on a certain finger. In one study with a robot arm, grasping took about half as long with it. The brain changes too: it learns to use the device, while the device learns the person.',
      controls: [{ type: 'choice', key: 'touch', label: 'Touch', options: [['no', 'Without'], ['yes', 'With']] }, { key: 'speed', label: 'How fast it closes', min: 0.5, max: 5, step: 0.1 }], sweep: { key: 'speed', path: [0.5, 5], ms: 4000 },
      try: { say: 'hold the cup safely while closing fast, at speed 4 or more.', show: { touch: 'yes', speed: 4 }, ok: s => s.speed >= 4 && cup8(grip8(s.touch, +within(s.speed, 0.5, 5).toFixed(1))) === 'held', won: 'Feeling lets you be quick and gentle at the same time.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Steer with a drifting brain</h2><p>Your pointer is the <b>wish</b>: the black cursor tries to fly towards it. But it is steered by 48 noisy cells, and their directions slowly <b>drift</b>. Catch as many dots as you can in <b>45 seconds</b>. When the cursor starts to fly in circles, press Recalibrate. That takes two seconds.</p>
      <p><button id="fly12" class="solid">Start</button> <button id="cal12" class="quiet">Recalibrate</button></p><div class="pick"><span>Smoothing</span><div id="smooth12"><button data-k="0">None</button><button data-k="0.7">Some</button><button data-k="0.94">A lot</button></div></div><div id="state12" style="margin-top:14px"></div><p id="tell12" aria-live="polite"></p></div>
      <div><canvas id="sky12" style="aspect-ratio:1.3;cursor:crosshair" role="img" aria-label="A field with a cursor that you steer and a dot to catch"></canvas></div></div>`,
    mount() {
      const E = easel($('sky12')); let on = false, t0 = 0, last = 0, aim = [0.5, 0.5], pos = [0.5, 0.5], v = [0, 0], goal = [0.8, 0.3], off = 0, side = 1, calm = 0, got = 0, smooth = 0.7, timer = 0, best = 0, cal = 0, note = 'Press start and lead the cursor to the pink dot.';
      const place = () => { do goal = [0.1 + 0.8 * Math.random(), 0.1 + 0.8 * Math.random()]; while (V.len(V.sub(goal, pos)) < 0.3); };
      function draw() { const [W, H] = E.begin(); if (!W) return; const P = p => [p[0] * W, p[1] * H]; E.c.globalAlpha = 0.08; E.c.fillStyle = E.hue('ink'); E.c.fillRect(0, 0, W, H); E.c.globalAlpha = 1; E.dot(P(goal), 15, E.hue('v')); if (on) E.line([P(pos), P(aim)], E.hue('soft'), 1, [4, 6]); E.dot(P(pos), 10, E.hue(cal > performance.now() ? 'soft' : 'ink')); if (cal > performance.now()) E.text('listening …', P(pos)[0] + 16, P(pos)[1], E.hue('soft')); E.text(on ? `${Math.max(0, Math.ceil(45 - (performance.now() - t0) / 1000))} s` : '', W - 14, 18, E.hue('ink'), 'right'); E.text(`${got} caught`, 14, 18, E.hue('ink')); }
      const tell = () => { for (const b of $('smooth12').children) b.setAttribute('aria-pressed', +b.dataset.k === smooth); $('fly12').textContent = on ? 'Stop' : 'Start'; $('cal12').disabled = !on; $('state12').innerHTML = `<div class="row"><span>Cells turned away</span><span class="bar"><b style="left:0;width:${Math.min(100, Math.abs(off) / 1.8)}%;background:var(--k)"></b></span><span>${n2(Math.abs(off), 0)}°</span></div>`; $('tell12').textContent = note; };
      function tick() {
        if (!$('sky12')) return clearInterval(timer); if (!on) return; const now = performance.now(), dt = Math.min(0.08, (now - last) / 1000); last = now;
        if (now - t0 > 45000) { on = false; clearInterval(timer); best = Math.max(best, got); note = `Time is up: ${got} caught. Your best so far: ${best}.`; tell(); return draw(); }
        if (cal > now) { v = [0, 0]; } else { if (calm) { off = 0; calm = 0; side = Math.random() < 0.5 ? -1 : 1; note = 'Fresh again.'; } off = within(off + side * 9 * dt, -180, 180); const d = V.sub(aim, pos), l = V.len(d), sp = Math.min(0.55, l * 3), a = Math.atan2(d[1], d[0]) + off * Math.PI / 180, rates = Neuro.crowd(48, a, Math.random, 7, 20, 15 * (l > 0.01 ? 1 : 0)), q = V.scale(1 / 360, Neuro.vote(rates)); v = v.map((x, i) => smooth * x + (1 - smooth) * sp * q[i]); pos = pos.map((x, i) => within(x + v[i] * dt, 0.02, 0.98)); }
        if (V.len(V.sub(pos, goal)) < 0.05) { got++; place(); } tell(); draw();
      }
      $('fly12').onclick = () => { on = !on; clearInterval(timer); if (on) { t0 = last = performance.now(); got = 0; off = 0; calm = 0; cal = 0; side = Math.random() < 0.5 ? -1 : 1; pos = [0.5, 0.5]; v = [0, 0]; place(); note = 'Go!'; clearInterval(window.sky12t); timer = window.sky12t = setInterval(tick, 33); } else note = 'Stopped.'; tell(); draw(); };
      $('cal12').onclick = () => { if (!on || cal > performance.now()) return; cal = performance.now() + 2000; calm = 1; note = 'The decoder listens to a few known movements …'; tell(); };
      $('smooth12').onclick = e => { const b = e.target.closest('button'); if (b) { smooth = +b.dataset.k; tell(); } }; const move = e => { aim = E.at(e); }; $('sky12').onpointermove = move; $('sky12').onpointerdown = move; tell(); draw(); return () => { if ($('sky12')) draw(); };
    } },
  builder: {
    inputs: { y: { name: 'Three needles', cls: 'q', about: 'How much three needles hear right now.', get: s => s.y3 }, C: { name: 'Who likes what', cls: 'k', about: 'How each needle reacts to a movement in x and in y.', get: s => s.C }, x: { name: 'Prediction', cls: 'v', about: 'The movement that was expected.', get: s => s.x2 }, K: { name: 'Gain', about: 'How much each needle may correct the movement.', get: s => s.g },
      z: { name: 'Today', cls: 'q', about: 'A point on the sheet, as it looks today.', get: s => s.z7 }, R: { name: 'Turn back', cls: 'v', about: 'The turn that lays today on the first day.', get: s => [[Math.cos(s.rot), -Math.sin(s.rot)], [Math.sin(s.rot), Math.cos(s.rot)]] }, D: { name: 'Old decoder', cls: 'k', about: 'Made on the first day: from the sheet to a movement.', get: s => s.dec } },
    vary: ['y3', 'x2', 'C', 'g', 'z7', 'rot', 'dec'], blocks: ['centre', 'matmul', 'sub', 'add'],
    tasks: [
      { name: 'Hum in every wire', say: 'All three needles pick up the same hum. Take their average away, then weigh them with the gain.', goal: s => M.mul(s.g, Stat.centre(s.y3)), recipe: { c: ['centre', 'y'], v: ['matmul', 'K', 'c'], o: ['out', 'v'] }, remove: ['c'], done: 'This is called common average referencing. What all share is gone.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(21)

# a wish, forty noisy cells, and two ways to read them
steps, dt = 200, 0.05
t = np.arange(steps) * dt
wish = np.stack([2.6 * np.sin(0.9 * t), 1.35 * np.sin(1.8 * t + 0.6)], 1)      # a place in x and y
fav = rng.uniform(0, 2 * np.pi, 40)
C = np.stack([np.cos(fav), np.sin(fav)], 1)
noise = ${n2(Math.max(0.1, 4.5 * within(s.noise, 0, 1.2)), 2)}                                                     # of a single cell
Y = wish @ C.T + noise * rng.normal(size=(steps, 40))
raw = Y @ np.linalg.pinv(C).T

def kalman(Y, jump):
    x, P, out = np.zeros(2), np.eye(2), []
    R = noise ** 2 * np.eye(40)
    for y in Y:
        P = P + jump ** 2 * np.eye(2)                         # predict
        K = P @ C.T @ np.linalg.inv(C @ P @ C.T + R)          # how much to trust the cells
        x = x + K @ (y - C @ x)                               # correct
        P = P - K @ C @ P
        out.append(x)
    return np.array(out)

off = lambda A: np.sqrt(((A - wish) ** 2).sum(1).mean())
print("raw: %.2f" % off(raw))
for jump in sorted({0.01, ${n2(within(s.jump, 0.01, 1))}, 0.22, 1.0}):
    print("filter, jump %.2f: %.2f" % (jump, off(kalman(Y, jump))))

# the needles moved: turn the new sheet back onto the old one
a = 2 * np.pi * np.arange(48) / 48
day0 = np.stack([1.15 * np.cos(a), 0.75 * np.sin(a)], 1)
d = np.radians(${n2(2.1 * within(s.drift, 0, 60), 0)})
turn = np.array([[np.cos(d), np.sin(d)], [-np.sin(d), np.cos(d)]])
later = day0 @ turn + 0.05 * rng.normal(size=(48, 2))
U, _, Vt = np.linalg.svd(later.T @ day0)
fit = lambda A: 1 - ((A - day0) ** 2).sum() / (day0 ** 2).sum()
print("old decoder: %.2f before, %.2f after the turn" % (fit(later), fit(later @ U @ Vt)))`,
  about: '<p>The topics follow the original: recording from outside, on and inside the brain, filtering and spike sorting, Wiener and Kalman decoders, language models as helpers, drift and Procrustes alignment, stimulation, and ethics. The paper cup, the pacemaker with a limit, the sentences to choose from, the privacy picture, the game with the drifting cursor and the block builder are additions. This page explains ideas. It is not medical advice.</p>',
});
}
