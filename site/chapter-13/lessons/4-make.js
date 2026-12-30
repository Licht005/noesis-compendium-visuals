{
// Step 1: eight simple pictures are everything this painter knows. Its best guess behind the noise can be worked out exactly.
const KNOWN1 = Object.keys(Multi.THINGS), FLAT1 = KNOWN1.map(k => Multi.thing(k).flat().map(v => 2 * v - 1)), NOISE1 = [12, 9, 7, 5.5, 4.3, 3.4, 2.7, 2.1, 1.6, 1.2, 0.9, 0.6, 0.4, 0.2, 0.05, 0], walk1 = Stat.keep((word, seed) => { const r = Stat.rng(seed), out = []; let x = Sig.make(256, () => 12 * Stat.gauss(r)); NOISE1.forEach((sd, t) => { const z = FLAT1.map((f, k) => (word !== 'none' && KNOWN1[k] !== word ? -1e9 : -f.reduce((s, v, i) => s + (x[i] - v) ** 2, 0) / 2 / Math.max(1e-4, sd * sd))), w = Learn.softmax(z), g = Sig.make(256, i => w.reduce((s, v, k) => s + v * FLAT1[k][i], 0)); out.push({ x, w, g, sd }); const next = NOISE1[t + 1] ?? 0; if (sd > 0) x = x.map((v, i) => g[i] + next / sd * (v - g[i])); }); return out; }, 40), at1 = s => walk1(s.word1, Math.round(within(s.seed1, 1, 40)))[Math.round(within(s.go1, 0, 1) * 15)], square1 = v => Vision.make(16, (i, j) => v[i * 16 + j]);
// Step 2: three things stand side by side. The maps say which place listens to which word.
const plan2 = s => (s.new2 === 'boat' || s.maps2 === 'yes' ? [[-1.35, 2.75, 1.7], [0.25, 2.6, 1.5], [1.6, 3, 1.1]] : [[1.45, 2.65, 1.3], [-1.2, 2.9, 1.9], [0.35, 2.5, 1]]);
// Step 3: pictures as places on a line. Some of them fit the words. Guidance s sharpens the density: p(x | words) to the power s, times p(x) to the power 1 − s.
const GRID3 = span(-3.2, 3.2, 200), ALL3 = [[0.35, -1.6, 0.75], [0.3, 0.3, 0.6], [0.35, 1.7, 0.7]], FIT3 = [[0.35, 0.5, 0.5], [0.65, 1.6, 0.55]], guide3 = Stat.keep(g => { const a = GRID3.map(x => Multi.dense(ALL3, x)), c = GRID3.map(x => Multi.dense(FIT3, x)), l = GRID3.map((_, i) => g * Math.log(c[i]) + (1 - g) * Math.log(a[i])), m = Math.max(...l), q = l.map(v => Math.exp(v - m)), t = q.reduce((x, y) => x + y, 0) * 0.032, p = q.map(v => v / t), top = Math.max(...c.map((v, i) => v / a[i])), mean = GRID3.reduce((s, x, i) => s + x * p[i] * 0.032, 0); return { p, fit: p.reduce((s, v, i) => s + v * 0.032 * c[i] / a[i] / top, 0), wide: Math.sqrt(GRID3.reduce((s, x, i) => s + (x - mean) ** 2 * p[i] * 0.032, 0)) }; }, 120), g3 = s => guide3(+within(s.guide, 0, 8).toFixed(1));
// Step 4: rough drawings are rare, photos are common. Add noise to one drawing, then go back to what it may have been.
const HOME4 = [{ w: 0.004, m: [-1.7, 0.75], sd: 0.16 }, { w: 0.498, m: [-1.55, 3.1], sd: 0.42 }, { w: 0.498, m: [1.8, 3.1], sd: 0.42 }], START4 = [-1.7, 0.75], back4 = Stat.keep(sd => { const r = Stat.rng(6); return Sig.make(80, () => { const x = START4.map(v => v + sd * Stat.gauss(r)), l = HOME4.map(h => { const v = h.sd ** 2 + sd * sd; return h.w * Math.exp(-(V.len(V.sub(x, h.m)) ** 2) / 2 / v) / v; }), t = l[0] + l[1] + l[2]; let u = r() * t, g = 0; while (g < 2 && (u -= l[g]) > 0) g++; const h = HOME4[g], k = h.sd ** 2 / (h.sd ** 2 + sd * sd); return { g, x, y: h.m.map((v, i) => v + k * (x[i] - v) + Math.sqrt(k) * sd * Stat.gauss(r)) }; }); }, 90), run4 = s => back4(+within(s.stir, 0, 5).toFixed(1)), photos4 = L => L.filter(q => q.g).length / 80, boats4 = L => L.filter(q => q.g < 2).length / 80;
// Step 5: five painted people. Each has its own idea for the arm, and the drawing pulls on it.
const IDEA5 = [-1.1, 0.5, -0.5, 1.25, -1.45], want5 = s => { const x = within(s.hand[0], -3.3, -1), y = within(s.hand[1], 0.6, 4.5), a = Math.atan2(y - 2.9, Math.max(0.05, x + 2.4)); return within(a, -1.5, 1.5); }, arms5 = s => { const c = within(s.hold5, 0, 6), k = c * c / (1 + c * c); return IDEA5.map(a => a + k * (want5(s) - a)); };
const person5 = (id, x, y, size, a, col) => [dots(id + 'h', [[x, y + 0.62 * size]], col, { size: 9 * size + 2 }), segs(id + 'b', [[x, y + 0.4 * size], [x, y - 0.5 * size], [x, y - 0.5 * size], [x - 0.3 * size, y - 1.2 * size], [x, y - 0.5 * size], [x + 0.3 * size, y - 1.2 * size], [x, y + 0.2 * size], [x - 0.5 * size, y - 0.3 * size], [x, y + 0.2 * size], [x + 0.72 * size * Math.cos(a), y + 0.2 * size + 0.72 * size * Math.sin(a)]], col, { w: 1.5 + 2.5 * size })];
// Step 6: every frame is painted with its own small mistake. tie says how much of the last mistake is kept.
const shake6 = Stat.keep(tie => { const r = Stat.rng(12), e = [Stat.gauss(r)]; for (let t = 1; t < 25; t++) e.push(tie * e[t - 1] + Math.sqrt(1 - tie * tie) * Stat.gauss(r)); return e; }, 60), place6 = (s, t) => 0.3 + 0.4 * t / 24 + 0.07 * within(shake6(+within(s.tie6, 0, 0.99).toFixed(2))[t], -2.2, 2.2), jump6 = s => Stat.mean(Sig.make(24, t => Math.abs(place6(s, t + 1) - place6(s, t) - 0.4 / 24)));
// Step 7: a ball falls and bounces. The hits come from the physics, the clicks from the sound.
const FALL7 = (() => { const g = 9.8, L = []; let v = Math.sqrt(2 * g * 1), t = v / g; while (L.length < 5) { L.push([t, v]); v *= 0.78; t += 2 * v / g; } return L; })(), high7 = t => { if (t < FALL7[0][0]) return 1 - 4.9 * t * t; let i = 0; while (i < 4 && t >= FALL7[i + 1][0]) i++; const u = t - FALL7[i][0], v = FALL7[i][1] * 0.78; return Math.max(0, v * u - 4.9 * u * u); }, loud7 = (s, i) => (s.vol7 === 'seen' ? (FALL7[i][1] / FALL7[0][1]) ** 2 : 1), knock7 = s => { const off = within(s.late, -300, 300) / 1000 + 0.3, how = s.vol7; return t => FALL7.reduce((a, [h], i) => { const u = t - h - off; return a + (u > 0 && u < 0.2 ? loud7({ vol7: how }, i) * Math.exp(-u * 45) * (Math.sin(TAU * 190 * u) + 0.5 * Math.sin(TAU * 430 * u)) : 0); }, 0); };
// Steps 8 and 9: clouds of pictures, each picture as a point. All base clouds have middle 0 and spread 1 in every direction.
const plain8 = (n, f) => { const X = Sig.make(n, f), { m, S } = Multi.bell(X), a = Math.sqrt(S[0][0]), b = S[0][1] / a, d = Math.sqrt(S[1][1] - b * b); return X.map(([x, y]) => { const u = (x - m[0]) / a; return [u, (y - m[1] - b * u) / d]; }); }, REAL9 = (() => { const r = Stat.rng(2); return plain8(160, () => [Stat.gauss(r), Stat.gauss(r)]); })(), MADE9 = (() => { const r = Stat.rng(5); return { bell: plain8(160, () => [Stat.gauss(r), Stat.gauss(r)]), ring: plain8(160, i => { const a = TAU * i / 160, q = 1.4 + 0.08 * Stat.gauss(r); return [q * Math.cos(a), q * Math.sin(a)]; }), lumps: plain8(160, i => [[1, 1], [1, -1], [-1, 1], [-1, -1]][i % 4].map(v => v + 0.13 * Stat.gauss(r))) }; })(), REAL8 = REAL9.map(([x, y]) => [-0.9 + 0.55 * x, 3 + 0.45 * y]), made8 = s => MADE9.bell.map(([x, y]) => [within(s.mid8[0], -2.6, 2.6) + within(s.wide8, 0.1, 1.5) * x, within(s.mid8[1], 0.4, 4.4) + within(s.wide8, 0.1, 1.5) * 0.82 * y]), far8 = (A, B) => Multi.apart(Multi.bell(A), Multi.bell(B)), made9 = s => MADE9[s.shape9] || MADE9.bell, put9 = (X, x) => X.map(([a, b]) => [x + a * 0.62, 2.5 + b * 0.62]), near9 = Stat.keep(k => Stat.mean(REAL9.map(p => Math.min(...MADE9[k].map(q => V.len(V.sub(p, q)))))));
Kit.add({
  id: 'make', tab: 'Make things', title: 'Make one thing from another',
  intro: 'You type a sentence and get a picture. You draw a line and get a photo. You hand over a silent film and get its sound. This lesson looks at how one kind of thing steers the making of another, how to keep control, and how to tell whether the result is any good.',
  state: { word1: 'none', seed1: 12, go1: 0, new2: 'boat', maps2: 'no', guide: 1, stir: 0, hand: [-1.75, 2.4], hold5: 0, tie6: 0, film6: 0, late: 180, vol7: 'same', t7: 0.6, mid8: [1.4, 1.5], wide8: 1, shape9: 'bell', ink10: 0, hit10: 'none', grain: 'fine', e0: [0.2, -0.5, 0.4], e1: [0.6, -0.1, 0.1], gs: 3, sk: [0.9, -0.4, 0.3], nz: [-0.6, 1.1, 0.2], ka: 0.8, kb: 0.6, im: [0.6, 0.8, 0], tx: [0.8, 0.5, 0.33] },
  steps: [
    { name: 'A word in the noise', title: 'The word decides what appears', ...DESK,
      text: 'The painter starts with pure <b>noise</b> and removes a bit of it again and again. On the right is its current <b>guess</b> of what hides behind it. Without a word, the noise alone decides what comes out. With a <b>word</b>, the same noise becomes something else. Press Play, then give it a word.',
      draw: s => { const q = at1(s), k = 1 / Math.sqrt(1 + q.sd * q.sd); return [photo('x', -1.65, 2.6, 3, square1(q.x.map(v => within(0.5 - 0.42 * v * k, 0, 1)))), photo('g', 1.65, 2.6, 3, square1(q.g.map(v => within(0.5 - 0.42 * v, 0, 1)))), rim('r1', [-3.15, -0.15, 1.1, 4.1]), rim('r2', [0.15, 3.15, 1.1, 4.1]), tag('a', -1.65, 0.75, 'on the canvas', { size: 14 }), tag('b', 1.65, 0.75, 'the current guess', { size: 14 })]; },
      rows: s => { const q = at1(s), k = q.w.indexOf(Math.max(...q.w)); return [['Noise left', q.sd, { max: 12, col: 'v' }], ['Most likely', `${KNOWN1[k]}, <b>${pct(q.w[k], 0)}</b>`]]; }, worked: 'This painter knows only eight pictures, so its best guess can be calculated.',
      more: 'This is <b>diffusion</b> from <a href="../chapter-08/">chapter 8</a>. A real painter has seen millions of pictures with their captions, and a network has learned to make the guess. The word reaches it as vectors from a text encoder. Models that separate a longer sentence well use a large language model for this part.',
      controls: [{ type: 'choice', key: 'word1', label: 'Word', options: [['none', 'No word'], ['boat', 'boat'], ['key', 'key']] }, { key: 'go1', label: 'Progress', min: 0, max: 1, step: 0.05, show: x => pct(x, 0) }, { type: 'button', label: 'Other noise', run: s => ({ seed1: Math.round(within(s.seed1, 1, 40)) % 40 + 1 }) }], sweep: { key: 'go1', path: [0, 1], ms: 4500 },
      try: { say: 'let a finished key come out of the noise.', show: { word1: 'key', go1: 1 }, ok: s => s.go1 > 0.98 && s.word1 === 'key', won: 'The word threw out all other pictures, so only a key could hide in there.' } },
    { name: 'Swap one word', title: 'Change the boat, keep the rest', ...DESK,
      text: 'While painting, every place asks: which word is <b>for me</b>? The small maps below show the answers. Change "boat" to "fish", and you get a new sentence and a whole <b>new picture</b>. But if you <b>keep the maps</b> of the first picture, everything stays where it was, and only the boat turns into a fish.',
      draw: s => { const P = plan2(s), N = ['house', s.new2 === 'boat' ? 'boat' : 'fish', 'tree'], C = ['q', 'k', 'v']; return [slab('sky', [-2.4, 2.4, 1.65, 4.3], 'q', { alpha: 0.4 }), rim('r', [-2.4, 2.4, 1.65, 4.3]), ...N.map((n, i) => icon('i' + i, P[i][0], P[i][1], P[i][2], n, C[i], { edge: false })), ...N.flatMap((n, i) => { const x = -1.6 + 1.6 * i, B = [x - 0.6, x + 0.6, 0.45, 1.11]; return [heat('m' + i, Vision.make(10, (a, b) => Math.exp(-((((b + 0.5) / 18 * 4.8 - 2.4 - P[i][0]) ** 2 + (4.3 - (a + 0.5) / 10 * 2.65 - P[i][1]) ** 2) / (P[i][2] * 0.42) ** 2)), 18), B, C[i]), rim('mr' + i, B), tag('t' + i, x, 0.2, n, { size: 14, col: C[i] })]; })]; },
      rows: s => [['Sentence', `a house, a <b>${s.new2 === 'boat' ? 'boat' : 'fish'}</b> and a tree`], ['House and tree', s.new2 === 'boat' || s.maps2 === 'yes' ? 'as before' : 'moved']], worked: 'Drawn by hand to show the idea.',
      more: 'The mechanism is <b>cross-attention</b>: places in the picture ask, words answer. Early in the painting the maps settle where things go, later only details change. So it is often enough to keep the maps for the first part of the way. The same maps explain typical mistakes, for example when the red of one thing leaks into its neighbour.',
      controls: [{ type: 'choice', key: 'new2', label: 'Second word', options: [['boat', 'boat'], ['fish', 'fish']] }, { type: 'choice', key: 'maps2', label: 'Maps', options: [['no', 'Make new ones'], ['yes', 'Keep the old ones']] }],
      try: { say: 'turn the boat into a fish without moving the house.', show: { new2: 'fish', maps2: 'yes' }, ok: s => s.new2 === 'fish' && s.maps2 === 'yes', won: 'One word, one change. That is what you want from an editor.' } },
    { name: 'Turn it up', title: 'Louder words, fewer surprises', ...DESK,
      text: 'Imagine all pictures on a line. Grey: all pictures. Blue: those that <b>fit the words</b>. A model alone follows blue (strength 1). But you can push further <b>away from grey</b> than blue goes. The orange result fits better and better, but all pictures become alike. Find a good strength.',
      draw: s => { const P = [-3.2, 3.2, 0.8, 2.7], c = (i, f) => inPane(P, i / 200, f), { p } = g3(s); return [zero('z', P), path('a', GRID3.map((x, i) => c(i, Multi.dense(ALL3, x))), 'soft', { w: 2.2 }), path('b', GRID3.map((x, i) => c(i, Multi.dense(FIT3, x))), 'q', { w: 2.6 }), area('o', [c(0, 0), ...p.map((v, i) => c(i, Math.min(v, 1.4))), c(200, 0)], 'k', { alpha: 1.6 }), tag('t', 0, 0.45, 'all possible pictures', { size: 13 })]; },
      rows: s => { const q = g3(s); return [['Fits the words', q.fit * 100, { max: 100, col: 'k' }], ['Variety', q.wide, { max: 1.6, col: 'q' }]]; },
      more: 'This is <b>classifier-free guidance</b>. In every step the network guesses twice, once with the words and once without, and goes further in the direction of the difference: <i>guess = without + s · (with − without)</i>. With s = 0 the words are ignored, and s = 1 is the plain answer to them. Many picture models use values around 3 to 8. If s is too high, colours burn out and the pictures look alike.',
      controls: [{ key: 'guide', label: 'Strength s', min: 0, max: 8, step: 0.1 }], sweep: { key: 'guide', path: [0, 8], ms: 5000 },
      try: { say: 'fit the words with at least 85, and keep a variety of at least 0.45.', show: { guide: 3 }, ok: s => { const q = g3(s); return q.fit >= 0.85 && q.wide >= 0.45; }, won: 'A little louder than natural. Most tools sit somewhere here.' } },
    { name: 'Keep my sketch', title: 'How much may be painted over?', ...DESK,
      text: 'You have a <b>rough drawing</b> of a boat (pink) and want a photo of it. Trick: add some noise to it and let the painter clean it up. With <b>too little</b> noise it stays a rough drawing. With <b>too much</b>, the boat is forgotten and may become a house. Each orange dot is one result.',
      draw: s => { const L = run4(s); return [...HOME4.map((h, i) => ({ ...path('c' + i, span(0, TAU, 40).map(a => [h.m[0] + 2.7 * h.sd * Math.cos(a), h.m[1] + 2.7 * h.sd * Math.sin(a)]), 'soft', { w: 1.4 }) })), dots('n', L.map(q => q.x).filter(q => Math.abs(q[0]) < 3.3 && q[1] > 0 && q[1] < 4.8), 'soft', { size: 2.5, alpha: 0.5 }), dots('y', L.map(q => q.y), 'k', { size: 4.5 }), dots('s', [START4], 'v', { size: 8 }), tag('a', -0.85, 0.75, 'rough drawings', { size: 13, align: 'left' }), tag('b', -1.55, 4.5, 'photos of boats', { size: 13 }), tag('c', 1.8, 4.5, 'photos of houses', { size: 13 })]; },
      rows: s => { const L = run4(s); return [['Looks like a photo', photos4(L) * 100, { max: 100, col: 'q' }], ['Still a boat', boats4(L) * 100, { max: 100, col: 'k' }]]; }, worked: 'Grey dots: the drawing with noise added, 80 tries.',
      more: 'This is how <b>picture to picture</b> tools work, often under the name SDEdit. The slider called "strength" sets where on the way from noise to picture you start. Noise wipes out fine details first and the large shapes last. That is why a medium amount keeps the layout and replaces the brush strokes.',
      controls: [{ key: 'stir', label: 'Noise added', min: 0, max: 5, step: 0.1 }], sweep: { key: 'stir', path: [0, 5], ms: 5500 },
      try: { say: 'get at least 85% photos, with at least 85% still boats.', show: { stir: 1.2 }, ok: s => { const L = run4(s); return photos4(L) >= 0.85 && boats4(L) >= 0.85; }, won: 'Enough to forget the pencil, not enough to forget the boat.' } },
    { name: 'Follow my lines', title: 'Show it, do not describe it', ...DESK, hint: 'Drag the pink hand.',
      text: 'Try to explain a <b>pose</b> in words! It is easier to draw it. The pink figure is your drawing, and the five others are painted from the sentence "a person waving". Each has its own idea for the arm. Turn up how strongly they follow your <b>lines</b>, and drag the hand.',
      draw: s => { const a = want5(s), A = arms5(s); return [...person5('w', -2.4, 2.75, 1.1, a, 'v'), dots('hand', [[-2.4 + 0.8 * Math.cos(a), 2.97 + 0.8 * Math.sin(a)]], 'v', { size: 8, grab: 'hand' }), tag('tw', -2.4, 1, 'your drawing', { size: 13 }), ...A.flatMap((v, i) => person5('p' + i, [-0.2, 1.35, 2.9, 0.5, 2.1][i], i < 3 ? 3.6 : 1.4, 0.72, v, 'q'))]; },
      drag: (s, k, p) => ({ hand: [within(p[0], -3.3, -1), within(p[1], 0.6, 4.5)] }),
      rows: s => { const w = want5(s), d = Math.max(...arms5(s).map(a => Math.abs(a - w))) * 180 / Math.PI; return [['Your arm', `${n2(w * 180 / Math.PI, 0)}°`], ['Largest difference', d, { max: 160, col: 'v' }]]; },
      more: 'This is the idea of <b>ControlNet</b>. A copy of half the painter reads the drawing, and its wires into the original start at zero, so that nothing breaks at first. The same works with edges, depth or a map of areas. Several drawings can be used together. Another small addition lets a <b>photo</b> steer the style in place of lines.',
      controls: [{ key: 'hold5', label: 'Follow the lines', min: 0, max: 6, step: 0.1 }],
      try: { say: 'make all five raise the arm above 45°, within 10° of your drawing.', show: { hand: [-1.9, 4], hold5: 6 }, ok: s => { const w = want5(s); return w > Math.PI / 4 && arms5(s).every(a => Math.abs(a - w) * 180 / Math.PI <= 10); }, won: 'Everybody waves the way you drew it. The sentence still decides who they are.' } },
    { name: 'Frames that agree', title: 'A good photo is not a good film', ...DESK,
      text: 'Now a film: a boat sails to the right. Every frame is a fine picture. But if each is painted <b>on its own</b>, each has its own small mistake, and the boat <b>jumps</b>. Press Play and look. Then let every frame look at the one before, so that the mistakes stay alike.',
      draw: s => { const t = Math.round(within(s.film6, 0, 24)), P = [-2.9, 2.9, 0.35, 1.1], c = i => inPane(P, i / 24, place6(s, i)); return [photo('p', 0, 3.2, 2.7, Vision.sea(36, { boats: [{ x: place6(s, t), y: 0.76, s: 0.5 }] }).rgb), rim('r', [-1.35, 1.35, 1.85, 4.55]), zero('z', P), path('w', Sig.make(25, c), 'k', { w: 2.8 }), dots('d', [c(t)], 'k', { size: 7 }), tag('t', -2.9, 1.45, 'place of the boat', { size: 13, align: 'left' })]; },
      rows: s => [['Jump per frame', jump6(s), { max: 0.1, col: 'v' }], ['Each frame alone', 'looks fine']],
      more: 'Video models get this from <b>attention over time</b>: a patch looks at the same place in other frames, not only at its own. Newer ones cut the film into small blocks of space and time and treat them all together. The hard part is long films, because the memory for earlier frames runs out, and people slowly change their face or clothes.',
      controls: [{ key: 'tie6', label: 'Look at the frame before', min: 0, max: 0.99, step: 0.01 }, { key: 'film6', label: 'Frame', min: 0, max: 24, step: 1 }], sweep: { key: 'film6', path: [0, 24], ms: 4500, whole: true },
      try: { say: 'bring the jump per frame below 0.02, and play it again.', show: { tie6: 0.97 }, ok: s => jump6(s) < 0.02, won: 'The boat may still be a little off, but it is off in the same way all the time. That looks calm.' } },
    { name: 'Sound for a film', title: 'When should it go "tock"?', ...DESK,
      text: 'A silent film shows a bouncing ball. A model adds the <b>sound</b>. Two things must fit: the knocks (blue) have to come exactly <b>when</b> the ball lands, and a hard landing should be <b>louder</b> than a soft one. Press Listen, then repair it.',
      draw: s => { const T = 3, A = [-3.2, 3.2, 2.2, 2.2], B = [-3.2, 3.2, 0.7, 0.95], t = within(s.t7, 0, T), off = within(s.late, -300, 300) / 1000; return [zero('za', A), zero('zb', B), path('h', span(0, T, 260).map(x => inPane(A, x / T, high7(x))), 'k', { w: 2.4, alpha: 0.5 }), segs('g', FALL7.flatMap(([x]) => [inPane(B, x / T, 0), inPane(A, x / T, 0)]), 'soft', { w: 1.2, alpha: 0.6 }), dots('b', [V.add(inPane(A, t / T, high7(t)), [0, 0.12])], 'k', { size: 10 }), segs('k', FALL7.flatMap(([x], i) => [inPane(B, (x + off) / T, 0), inPane(B, (x + off) / T, loud7(s, i))]), 'q', { w: 7 }), tag('ta', 3.2, 4.4, 'the film', { size: 13, align: 'right' }), tag('tb', -3.2, 1.45, 'the sound', { size: 13, align: 'left' }), tag('x', 0, 0.35, 'time, 3 seconds', { size: 13 })]; },
      rows: s => [['Sound is late by', `${n2(within(s.late, -300, 300), 0)} ms`], ['Loudness', s.vol7 === 'seen' ? 'follows the landing' : 'always the same']],
      more: 'Models that add sound to film learn from millions of clips which pictures go with which noises, and pay special attention to sudden changes in the picture. We forgive a sound that is a little late more easily than one that is early. That makes sense: in nature, thunder comes after lightning and never before it.',
      controls: [{ key: 'late', label: 'Shift the sound, ms', min: -300, max: 300, step: 10 }, { type: 'choice', key: 'vol7', label: 'Loudness', options: [['same', 'All alike'], ['seen', 'From the picture']] }, { key: 't7', label: 'Moment', min: 0, max: 3, step: 0.02 }, listen(s => Sig.play(knock7(s), { secs: 3.4 }))], sweep: { key: 't7', path: [0, 3], ms: 3000, whole: true },
      try: { say: 'let every knock sit on its landing, with the right loudness.', show: { late: 0, vol7: 'seen' }, ok: s => Math.abs(within(s.late, -300, 300)) <= 20 && s.vol7 === 'seen', won: 'Listen once more. Now you would believe that it was recorded.' } },
    { name: 'Two clouds', title: 'How good are 160 pictures?', ...DESK, hint: 'Drag the circled point.',
      text: 'One picture you can judge by eye. For thousands, turn each into a <b>point</b> with the help of a trained network. Real photos make the blue cloud, painted ones the orange cloud. The score asks how far apart the clouds are: their <b>middles</b> and their <b>spread</b>. Lower is better. Drag the orange cloud.',
      draw: s => { const A = made8(s), m = [within(s.mid8[0], -2.6, 2.6), within(s.mid8[1], 0.4, 4.4)], b = Multi.bell(REAL8); return [dots('r', REAL8, 'q', { size: 3.4, alpha: 0.7 }), dots('g', A, 'k', { size: 3.4, alpha: 0.7 }), segs('l', [b.m, m], 'v', { w: 3 }), dots('rm', [b.m], 'q', { size: 8 }), dots('gm', [m], 'k', { size: 9, grab: 'mid8' })]; },
      rows: s => { const A = Multi.bell(made8(s)), b = Multi.bell(REAL8), all = Multi.apart(A, b), d = V.len(V.sub(A.m, b.m)) ** 2; return [['Score', all, { max: 8, col: 'v' }], ['From the middles', n2(d)], ['From the spread', n2(Math.max(0, all - d))]]; },
      more: 'The score is the <b>Fréchet distance</b>, FID for short. In practice every picture becomes 2048 numbers, and one takes at least 10,000 pictures, because small samples give a score that is too high. For films there is the same thing with a network that looks at movement, and for sound one with a network that has learned to listen.',
      controls: [{ key: 'wide8', label: 'Spread of the painted ones', min: 0.1, max: 1.5, step: 0.05 }],
      try: { say: 'bring the score below 0.05.', show: { mid8: [-0.9, 3], wide8: 0.55 }, ok: s => far8(made8(s), REAL8) < 0.05, won: 'Same middle, same spread. Whether every single picture is good is another question.' } },
    { name: 'Fooled', title: 'A perfect score for a wrong cloud', ...DESK,
      text: 'The score sees only the <b>middle</b> and the <b>spread</b>. So look at these painted clouds. Do they look like the real one? A model could leave out every ordinary picture and still get a <b>perfect</b> score. That is why people use several measures, and also just look at the pictures.',
      draw: s => [dots('r', put9(REAL9, -1.7), 'q', { size: 3.6 }), dots('g', put9(made9(s), 1.7), 'k', { size: 3.6 }), tag('a', -1.7, 0.4, 'real photos', { size: 14, col: 'q' }), tag('b', 1.7, 0.4, 'painted', { size: 14, col: 'k' })],
      rows: s => [['Score (0 is perfect)', `<b>${n2(Math.abs(far8(made9(s), REAL9)), 3)}</b>`], ['Nearest copy', near9(MADE9[s.shape9] ? s.shape9 : 'bell'), { max: 0.8, col: 'v' }]], worked: 'The second line is the average way from a real point to the nearest painted one. It notices.',
      more: 'A second kind of score asks how well the picture <b>fits its sentence</b>: turn both into arrows with CLIP and take the cosine. It has its own blind spot. As in the first lesson, it hardly notices who does what to whom. And when you turn up the guidance, this score rises while the variety falls. No single number can be trusted alone.',
      controls: [{ type: 'choice', key: 'shape9', label: 'Painted pictures', options: [['bell', 'Honest copy'], ['ring', 'Only unusual ones'], ['lumps', 'Four pictures, repeated']] }],
      try: { say: 'find the model that just repeats a few pictures.', show: { shape9: 'lumps' }, ok: s => s.shape9 === 'lumps', won: 'Its score is 0, as good as it gets. And it would bore you after four pictures.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Paint a sound</h2><p>A sound can be a <b>picture</b>: time runs to the right, high tones are at the top. So a machine that paints pictures can also paint sounds. Be that machine: <b>draw</b> on the canvas and press Play. What does a fish sound like?</p><div class="pick"><span>Or start from</span><div id="pics13"></div></div><p><button id="hear13" class="solid">Play</button> <button id="clean13" class="quiet">Empty canvas</button></p><p id="tell13" aria-live="polite"></p></div>
      <div><canvas id="paint13" style="aspect-ratio:1.5;cursor:crosshair" role="img" aria-label="A canvas for a picture of a sound. Time runs to the right and pitch upwards"></canvas></div></div>`,
    mount() {
      const E = easel($('paint13')), W = 40, H = 30, hz = i => 220 * 2 ** ((H - 1 - i) / H * 3); let A = Vision.make(H, (i, j) => (Math.abs(22 - j * 0.45 - i) < 0.9 ? 1 : 0), W), on = false, pen = 1, head = -1, timer = 0, note = 'This line goes up. Press Play and hear it rise.';
      const PICS = { rise: ['A rising line', () => Vision.make(H, (i, j) => (Math.abs(26 - j * 0.6 - i) < 0.9 ? 1 : 0), W)], wave: ['A wave', () => Vision.make(H, (i, j) => (Math.abs(15 + 8 * Math.sin(j / 3.2) - i) < 1.1 ? 1 : 0), W)], beat: ['Beats', () => Vision.make(H, (i, j) => (j % 10 < 2 && i > 14 && i % 3 === 0 ? 1 : 0), W)], fish: ['A fish', () => { const T = Multi.thing('fish', H); return Vision.make(H, (i, j) => (i % 2 === 0 && T[i][j - 5] > 0.5 ? 1 : 0), W); }] };
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const a = w / W, b = h / H, line = E.hue('line'); for (let i = 0; i <= 3; i++) E.line([[0, within(h * i / 3, 1, h - 1)], [w, within(h * i / 3, 1, h - 1)]], line, 1); E.c.fillStyle = E.hue('k'); A.forEach((r, i) => r.forEach((v, j) => { if (v) E.c.fillRect(j * a + 0.5, i * b + 0.5, a - 1, b - 1); })); if (head >= 0) { E.c.globalAlpha = 0.25; E.c.fillRect(head * w - 3, 0, 6, h); E.c.globalAlpha = 1; } };
      const tell = () => { $('tell13').textContent = note; draw(); }, stop = () => { cancelAnimationFrame(timer); head = -1; };
      const put = e => { const [x, y] = E.at(e), j = within(Math.floor(x * W), 0, W - 1), i = within(Math.floor(y * H), 0, H - 1); return [i, j]; };
      let last = null; const stroke = e => { const [i, j] = put(e), [a, b] = last || [i, j], n = Math.max(1, Math.abs(i - a), Math.abs(j - b)); for (let k = 0; k <= n; k++) A[Math.round(a + (i - a) * k / n)][Math.round(b + (j - b) * k / n)] = pen; last = [i, j]; draw(); };
      $('paint13').onpointerdown = e => { on = true; last = null; const [i, j] = put(e); pen = A[i][j] ? 0 : 1; try { $('paint13').setPointerCapture(e.pointerId); } catch { /* fine without */ } stroke(e); };
      $('paint13').onpointermove = e => { if (on) stroke(e); }; $('paint13').onpointerup = $('paint13').onpointercancel = () => { if (!on) return; on = false; const n = A.flat().filter(v => v).length; note = n ? 'Press Play to hear it. Drawing over a filled square rubs it out.' : 'The canvas is empty, so it would be silent.'; tell(); };
      $('pics13').innerHTML = Object.entries(PICS).map(([k, [t]]) => `<button data-k="${k}">${t}</button>`).join('');
      $('pics13').onclick = e => { const b = e.target.closest('button'); if (!b) return; stop(); A = PICS[b.dataset.k][1](); note = b.dataset.k === 'fish' ? 'It looks like a fish. Does it also sound like one?' : 'Now press Play.'; tell(); };
      $('clean13').onclick = () => { stop(); Sig.hush(); A = Vision.make(H, () => 0, W); note = 'Draw something. A dot is a short beep, a flat line a long tone.'; tell(); };
      $('hear13').onclick = () => {
        const rate = 16000, secs = 2.4, n = rate * secs, y = new Float64Array(n), full = A.flat().some(v => v); if (!full) { note = 'The canvas is empty, so there is nothing to hear yet.'; return tell(); }
        A.forEach((r, i) => { if (!r.some(v => v)) return; const f = hz(i); let g = 0; for (let t = 0; t < n; t++) { g += ((r[Math.floor(t / n * W)] ? 1 : 0) - g) * 0.004; if (g > 1e-4) y[t] += g * Math.sin(TAU * f * t / rate); } });
        Sig.play(Array.from(y), { rate }); note = 'Every row is one tone. The computer adds up the tones of each column.'; tell(); stop(); const t0 = performance.now(), tick = t => { if (!$('paint13')) return; head = (t - t0) / 1000 / secs; if (head >= 1) { head = -1; return draw(); } draw(); timer = requestAnimationFrame(tick); }; timer = requestAnimationFrame(tick);
      };
      tell(); return () => { if ($('paint13')) draw(); };
    } },
  builder: {
    inputs: { u: { name: 'Without', cls: 'q', about: 'The guess of the network when it does not see the words.', get: s => s.e0 }, c: { name: 'With words', cls: 'k', about: 'The guess of the network when it sees the words.', get: s => s.e1 }, s: { name: 'Strength', about: 'How far to go, a number.', get: s => s.gs }, x: { name: 'Sketch', cls: 'v', about: 'Your drawing as a vector.', get: s => s.sk }, n: { name: 'Noise', about: 'Random numbers.', get: s => s.nz }, a: { name: 'Keep', cls: 'q', about: 'How much of the sketch to keep, a number.', get: s => s.ka }, b: { name: 'Stir', cls: 'k', about: 'How much noise to add, a number.', get: s => s.kb },
      p: { name: 'Picture', cls: 'q', about: 'The arrow of the picture, with length 1.', get: s => s.im }, t: { name: 'Sentence', cls: 'k', about: 'The arrow of the sentence, with length 1.', get: s => s.tx }, h: { name: '100', about: 'Just the number 100.', get: () => 100 } },
    vary: ['e0', 'e1', 'gs', 'sk', 'nz', 'ka', 'kb', 'im', 'tx'], blocks: ['sub', 'add', 'scale', 'dot', 'relu', 'times'],
    tasks: [
      { name: 'Turn up the words', say: 'Find the way from the guess without words to the guess with words. Go along it with the strength.', goal: s => V.add(s.e0, V.scale(s.gs, V.sub(s.e1, s.e0))), recipe: { d: ['sub', 'c', 'u'], m: ['scale', 's', 'd'], y: ['add', 'm', 'u'], o: ['out', 'y'] }, remove: ['m'], done: 'Classifier-free guidance. With strength 1 you get exactly the guess with words.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)

# 1. a painter that knows only four "pictures" of 8 numbers, so its best guess is exact
known = np.sign(rng.normal(size=(4, 8)))
names = ["boat", "key", "fish", "cup"]
def guess(x, sd, word=None):
    z = -((x - known) ** 2).sum(1) / 2 / sd ** 2
    if word is not None:
        z[np.array(names) != word] = -1e9
    w = np.exp(z - z.max())
    return w / w.sum() @ known
start = 9 * rng.normal(size=8)
for word in (None, "key", "fish"):
    x, sds = start.copy(), np.geomspace(9, 0.02, 40)
    for a, b in zip(sds[:-1], sds[1:]):
        g = guess(x, a, word)
        x = g + b / a * (x - g)                               # a little less noise
    print("word %-5s -> %s" % (word, names[((x - known) ** 2).sum(1).argmin()]))

# 2. louder words: p(x | words) ** s * p(x) ** (1 - s), on a line
x = np.linspace(-3.2, 3.2, 801); dx = x[1] - x[0]
bell = lambda m, sd: np.exp(-((x - m) / sd) ** 2 / 2) / sd / np.sqrt(2 * np.pi)
everything = 0.35 * bell(-1.6, 0.75) + 0.3 * bell(0.3, 0.6) + 0.35 * bell(1.7, 0.7)
fitting = 0.35 * bell(0.5, 0.5) + 0.65 * bell(1.6, 0.55)
for s in sorted({0.0, 1.0, ${n2(within(s.guide, 0, 8), 1)}, 8.0}):
    p = np.exp(s * np.log(fitting) + (1 - s) * np.log(everything))
    p /= p.sum() * dx
    mean = (x * p).sum() * dx
    print("strength %.1f: middle %.2f, variety %.2f" % (s, mean, np.sqrt(((x - mean) ** 2 * p).sum() * dx)))

# 3. how far apart are two clouds? (Frechet distance)
def frechet(A, B):
    ma, mb, Sa, Sb = A.mean(0), B.mean(0), np.cov(A.T), np.cov(B.T)
    ev = np.linalg.eigvals(Sa @ Sb).real                      # not symmetric, so not eigh
    return ((ma - mb) ** 2).sum() + np.trace(Sa + Sb) - 2 * np.sqrt(np.maximum(ev, 0)).sum()
real = rng.normal(size=(5000, 2))
a = rng.uniform(0, 2 * np.pi, 5000)
ring = np.sqrt(2) * np.stack([np.cos(a), np.sin(a)], 1)
print("honest copy %.3f, moved %.3f, a ring %.3f" % (frechet(real, rng.normal(size=(5000, 2))), frechet(real, real + [1, 0]), frechet(real, ring)))

# 4. a secret mark
picture = np.cumsum(rng.normal(size=(64, 64)), axis=1) / 40
secret = rng.choice([-1.0, 1.0], size=(64, 64))
def found(P, W):
    d, w = np.diff(P, axis=1).ravel(), np.diff(W, axis=1).ravel()
    return d @ w / np.sqrt((d @ d) * (w @ w)) * np.sqrt(d.size)
ink = ${n2(Math.max(0.01, within(s.ink10, 0, 0.1)), 3)}
print("ink %.3f: our secret %.1f, another one %.1f" % (ink, found(picture + ink * secret, secret), found(picture + ink * secret, rng.choice([-1.0, 1.0], size=(64, 64)))))`,
  about: '<p>The topics follow the original: diffusion led by text, cross-attention, classifier-free guidance, picture to picture, editing, ControlNet, video with attention over time, sound for pictures, the measures FID and CLIP score, and marks and care with fakes. The painter with eight pictures, the waving people, the bouncing ball, the clouds that fool the score, the canvas for sounds and the block builder are additions.</p>',
});
}
