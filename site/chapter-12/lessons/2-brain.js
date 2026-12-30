{
// Step 1: a row of light, dark on the left and bright on the right, and what a cell with a bright middle and a dark ring says about it.
const LIGHT1 = Sig.make(41, i => (i < 20 ? 0.3 : 0.9)), RING1 = (sd => { const g = Sig.make(21, i => Math.exp(-(((i - 10) / sd) ** 2) / 2)), t = g.reduce((a, b) => a + b, 0); return g.map(v => v / t); }), MID1 = RING1(1), WIDE1 = RING1(3), eye1 = s => LIGHT1.map((_, i) => MID1.reduce((t, m, k) => t + (m - within(s.ring, 0, 1) * WIDE1[k]) * LIGHT1[Math.max(0, Math.min(40, i + k - 10))], 0));
// Step 2: a cell that likes an upright bar, and the bar at any tilt.
const likes2 = d => { let t = 0, n = 0; const a = d * Math.PI / 180, r = [Math.cos(a), Math.sin(a)]; for (let x = -1; x <= 1.001; x += 0.1) for (let y = -1; y <= 1.001; y += 0.1) { const g = Math.exp(-(x * x + y * y) / 0.3) * Math.cos(4.5 * x), bar = q => Math.exp(-((q / 0.15) ** 2)); t += g * bar(x * r[1] - y * r[0]); n += g * bar(x); } return Math.max(0, t / n); }, GABOR2 = Sig.make(676, i => { const x = (i % 26) / 12.5 - 1, y = Math.floor(i / 26) / 12.5 - 1; return Math.exp(-(x * x + y * y) / 0.3) * Math.cos(4.5 * x); });
// Step 3: two ways through the brain.
const SPOTS3 = { eye: [-3, 1.7], v1: [-1.75, 1.7], v2: [-0.5, 1.05], v4: [0.85, 0.75], it: [2.4, 0.75], mt: [-0.25, 2.75], pp: [1.7, 3.3] }, NAMES3 = { eye: 'eye', v1: 'V1', v2: 'V2', v4: 'V4', it: 'IT: what', mt: 'MT', pp: 'top: where' }, ROADS3 = [['eye', 'v1'], ['v1', 'v2'], ['v2', 'v4'], ['v4', 'it'], ['v1', 'mt'], ['mt', 'pp']], cut3 = s => ({ v4: s.broken === 'low' || s.broken === 'both', mt: s.broken === 'high' || s.broken === 'both' }), lives3 = s => { const c = cut3(s); return { what: !c.v4, where: !c.mt }; };
// Step 4: how much of the picture one cell sees after n layers. Every layer looks at 3 neighbours, and every second one halves the picture.
const FIELD4 = (() => { const out = [1]; let f = 1, jump = 1; for (let l = 1; l <= 8; l++) { f += 2 * jump; if (l % 2 === 0) jump *= 2; out.push(f); } return out; })(), LEVEL4 = ['a point', 'small edges', 'edges', 'corners', 'corners', 'an eye or a mouth', 'an eye or a mouth', 'most of a face', 'a whole face'];
// Step 5: the order in which a message passes the layers of the cortex.
const STOPS5 = [['L4', 'Input arrives in layer 4'], ['L2/3', 'Layers 2 and 3 compare it with the neighbours'], ['next area', 'The result goes on to the next area'], ['L5', 'Layer 5 sends orders to the rest of the body'], ['L6', 'Layer 6 turns the input up or down'], ['L1', 'Layer 1 brings hints from areas higher up']], ROW5 = { L1: 4.1, 'L2/3': 3.35, L4: 2.55, L5: 1.75, L6: 0.95 };
// Steps 7 and 8: a map of 60 by 60 places in a room that is 2 by 2 metres.
const room = (f, n = 56) => Sig.make(n * n, i => f([(i % n + 0.5) / n * 2 - 1, 1 - (Math.floor(i / n) + 0.5) / n * 2])), map7 = Stat.keep((gap, turn) => room(p => Neuro.grid(p, gap, [0.1, -0.05], turn)), 60), FLOOR = [-1.9, 1.9, 0.5, 4.3], onFloor = ([x, y]) => [x * 1.9, 2.4 + y * 1.9], heat7 = (id, vals, col = 'k', n = 56) => ({ id, type: 'pixels', heat: true, rows: n, cols: n, vals, col, to: 'k', pts: [[FLOOR[0], FLOOR[3]], [FLOOR[1], FLOOR[3]], [FLOOR[0], FLOOR[2]]] });
const NETS8 = [[0.45, 0], [0.64, 0.25], [0.92, 0.55], [1.3, 0.15]], sum8 = Stat.keep(n => { const v = room(p => { let t = 0; for (let k = 0; k < n; k++) t += Neuro.grid(p, NETS8[k][0], [0.2, -0.15], NETS8[k][1]); return t / n; }); return v.map(q => Math.max(0, (q - 0.6) / 0.4)); }), spread8 = Stat.keep(n => sum8(n).filter(v => v > 0.15).length / 3136);
// Step 9: a walk, and what the walker believes from its own steps alone.
const WALK9 = Sig.make(241, i => { const t = i / 240 * 6 * Math.PI; return [0.8 * Math.sin(0.6 * t) * Math.cos(0.25 * t), 0.8 * Math.sin(0.45 * t)]; }), BAD9 = [Sig.noise(240, 1, 12), Sig.noise(240, 1, 19)], guess9 = Stat.keep((noise, every) => { const out = [WALK9[0]]; for (let i = 1; i <= 240; i++) out.push(every && i % every === 0 ? WALK9[i] : [0, 1].map(k => out[i - 1][k] + WALK9[i][k] - WALK9[i - 1][k] + noise * BAD9[k][i - 1])); return out; }), wrong9 = s => Stat.mean(guess9(within(s.slip, 0, 0.08), Math.round(within(s.marks, 0, 120))).map((p, i) => V.len(V.sub(p, WALK9[i])))) * 100;
// Step 10: what speaks for and against two plans. Dopamine turns up the for and turns down the against.
const PLANS10 = [['Climb for the big apple', 0.8, 0.7], ['Pick up the small one', 0.3, 0.18]], value10 = (d, [, g, n]) => 2 * (d * g - (1 - d) * n), pick10 = s => { const d = within(s.dopa, 0, 1), v = PLANS10.map(p => value10(d, p)); return Math.max(...v) < 0.05 ? -1 : +(v[1] > v[0]); };

Kit.add({
  id: 'brain', tab: 'Maps', title: 'Maps inside the head',
  intro: 'Your brain is not one big lump that does everything. Different places do different jobs, and many of them hold a kind of map: of the picture in your eye, of the notes in a song, of the room you are in. This lesson walks through those maps.',
  state: { ring: 0.4, tilt: 40, broken: 'none', deep: 1, stop: 0, tone: 300, gap: 0.6, turn: 0.2, rat: [0, 0], nets: 1, slip: 0.03, marks: 0, dopa: 0.45, light: [1, 2, 1], part: [1, 0.5, -1], hope: [1, 2], gift: 0.5 },
  steps: [
    { name: 'Only the edges', title: 'Your eye does not send a photo', ...DESK,
      text: 'The light (grey) is dark on the left and bright on the right. A cell in the eye adds the light in its middle and <b>takes away</b> the light around it. Its answer is orange. Make the ring as strong as the middle. Then flat areas give <b>nothing</b>, and only the edge is reported.',
      draw: s => { const P = [-3.3, 3.3, 3, 1.4], Q = [-3.3, 3.3, 1.1, 1.6], y = eye1(s); return [area('l', [inPane(P, 0, 0), ...LIGHT1.map((v, i) => inPane(P, i / 40, v)), inPane(P, 1, 0)], 'soft', { alpha: 2, edge: false }), zero('z', Q), ...pins('e', y, Q, 'k', { size: 4, w: 5 }), tag('t1', -3.3, 4.6, 'light', { size: 14, align: 'left' }), tag('t2', -3.3, 2.5, 'what 41 cells in the eye say', { size: 14, align: 'left' })]; },
      rows: s => { const y = eye1(s); return [['In the bright area', y[36], { max: 0.9, col: 'k' }], ['Next to the edge', Math.max(...y), { max: 0.9, col: 'k' }]]; },
      more: 'This is a <b>difference of Gaussians</b>: a narrow bell minus a wide one. It works like one filter of a convolutional network from <a href="../chapter-08/">chapter 8</a>. It saves a lot of spikes, because most of a picture is flat. From the eye the message goes through a relay in the thalamus to the first visual area, V1, at the back of your head.',
      controls: [{ key: 'ring', label: 'Strength of the ring', min: 0, max: 1, step: 0.05 }], sweep: { key: 'ring', path: [0, 0.9], ms: 4000 },
      try: { say: 'make the flat areas silent.', show: { ring: 1 }, ok: s => Math.abs(eye1(s)[36]) < 0.01, won: 'Dark or bright no longer matters. Only the change does.' } },
    { name: 'Cells that like lines', title: 'One stripe, one favourite tilt', ...DESK,
      text: 'In V1 the eye cells are joined in <b>rows</b>. A cell there wants light in the orange stripe and none in the blue ones beside it. So it answers to an <b>upright bar</b>, and hardly to others. Turn the bar and watch the answer rise and fall.',
      draw: s => { const a = within(s.tilt, 0, 180) * Math.PI / 180, c = [-1.8, 2.7], h = 1.25, d = [Math.cos(a) * h, Math.sin(a) * h], P = [0.3, 3.3, 1.5, 2.4]; return [{ id: 'g', type: 'pixels', signed: true, rows: 26, cols: 26, vals: GABOR2, col: 'q', to: 'k', pts: [[c[0] - h, c[1] + h], [c[0] + h, c[1] + h], [c[0] - h, c[1] - h]] }, path('b', [V.sub(c, d), V.add(c, d)], 'ink', { w: 11, alpha: 0.75 }), zero('z', P), path('f', Sig.make(61, i => inPane(P, i / 60, likes2(i * 3))), 'soft', { w: 2.6 }), dots('d', [inPane(P, s.tilt / 180, likes2(within(s.tilt, 0, 180)))], 'k', { size: 8, grab: 'tilt' }), ...marks('m', P, 1.15, 0, 180, [0, 90, 180], x => `${x}°`), tag('t1', c[0], 4.25, 'what the cell wants, and the bar', { size: 13 }), tag('t2', 1.8, 4.25, 'how much it fires', { size: 13 })]; },
      rows: s => [['Answer', likes2(within(s.tilt, 0, 180)) * 100, { max: 100, col: 'k' }]],
      more: 'Such a cell is called a <b>simple cell</b>, and its pattern is a Gabor filter. A <b>complex cell</b> joins several simple ones with the same tilt at nearby places, so the bar may move a little. That is close to what pooling does in a network. Within about one square millimetre of V1, all tilts are there side by side.',
      controls: [{ key: 'tilt', label: 'Tilt of the bar', min: 0, max: 180, step: 1, show: x => `${n2(x, 0)}°`, drag: p => (p[0] - 0.3) / 3 * 180 }], sweep: { key: 'tilt', path: [0, 180], ms: 4500 },
      try: { say: 'turn the bar until the cell gives more than 95%.', show: { tilt: 90 }, ok: s => likes2(within(s.tilt, 0, 180)) > 0.95, won: 'Upright. Another cell next door likes another tilt.' } },
    { name: 'What and where', title: 'Two roads after V1', ...DESK,
      text: 'After V1 the message splits. The <b>lower</b> road (orange) finds out <b>what</b> you see. The <b>upper</b> road (blue) works out <b>where</b> it is and how to reach it. Damage one of them and look at the two answers on the right.',
      draw: s => { const c = cut3(s), dead = { v4: c.v4, it: c.v4, mt: c.mt, pp: c.mt }, low = ['v2', 'v4', 'it'], half = [0.52, 0.27]; return [...ROADS3.map(([a, b]) => link('r' + a + b, SPOTS3[a], SPOTS3[b], b === 'it' || b === 'pp' ? [0.77, 0.27] : half, b === 'mt' || b === 'pp' ? 'q' : low.includes(b) ? 'k' : 'soft', { from: half, w: dead[b] ? 1.4 : 4, alpha: dead[b] ? 0.4 : 0.9, dash: dead[b] ? [5, 6] : [] })), ...Object.entries(SPOTS3).flatMap(([k, p]) => chip(k, p[0], p[1], NAMES3[k], k === 'mt' || k === 'pp' ? 'q' : low.includes(k) ? 'k' : 'soft', { w: k === 'it' || k === 'pp' ? 1.5 : 1, alpha: dead[k] ? 0.4 : 1.4, size: 14 })), ...(c.v4 ? [word('x1', SPOTS3.v4[0], 0.2, 'damaged', 'k', { size: 14 })] : []), ...(c.mt ? [word('x2', SPOTS3.mt[0], 3.3, 'damaged', 'q', { size: 14 })] : [])]; },
      rows: s => { const l = lives3(s); return [['"What is this?"', l.what ? '<b>A cup.</b>' : 'I do not know.'], ['Reaching for it', l.where ? '<b>takes it</b>' : 'misses it']]; },
      more: 'Doctors have met people for both cases. One famous patient could not say how a slot was tilted, but could post a letter through it without trouble. The roads are called <b>ventral</b> (what) and <b>dorsal</b> (where and how). They also talk to each other, so real cases are less clean than this picture.',
      controls: [{ type: 'choice', key: 'broken', label: 'Damage', options: [['none', 'None'], ['low', 'Lower road'], ['high', 'Upper road'], ['both', 'Both']] }],
      try: { say: 'make a person who takes the cup but cannot say what it is.', show: { broken: 'low' }, ok: s => { const l = lives3(s); return l.where && !l.what; }, won: 'The hand knows something that the person cannot tell you.' } },
    { name: 'From dots to faces', title: 'Each area sees a little more', ...DESK,
      text: 'A cell in the first layer sees only a <b>tiny spot</b> of the picture. The next layer looks at several of those cells, so it sees more. After a few layers one cell covers a <b>whole face</b>. Go up the layers and watch the window grow. Brains and image networks both work this way.',
      draw: s => { const l = Math.round(within(s.deep, 0, 8)), f = Math.min(64, FIELD4[l]), k = 3.6 / 64, c = [-1.1, 2.4], h = f * k / 2, at = V.add(c, [-0.6, 0.45]), m = V.mix(at, c, Math.min(1, f / 50)); return [rim('p', [-2.9, 0.7, 0.6, 4.2]), circle('f', p => [c[0] + 1.35 * p[0], c[1] + 1.6 * p[1]], 'soft', { w: 3 }), dots('e', [[c[0] - 0.55, c[1] + 0.45], [c[0] + 0.55, c[1] + 0.45]], 'ink', { size: 9 }), path('n', [[c[0], c[1] + 0.2], [c[0] - 0.12, c[1] - 0.25], [c[0] + 0.1, c[1] - 0.25]], 'soft', { w: 3 }), path('mo', span(-0.5, 0.5, 12).map(x => [c[0] + x, c[1] - 0.95 + x * x * 0.9]), 'ink', { w: 4 }), slab('w', [m[0] - h, m[0] + h, m[1] - h, m[1] + h], 'v', { alpha: 1.6, edge: true }), ...Sig.make(9, i => area('b' + i, [[2.05, 0.6 + i * 0.4], [2.05 + 0.2 + i * 0.12, 0.6 + i * 0.4], [2.05 + 0.2 + i * 0.12, 0.92 + i * 0.4], [2.05, 0.92 + i * 0.4]], i === l ? 'v' : 'soft', { alpha: i === l ? 4 : 1.2, edge: false })), tag('lt', 2.4, 4.45, 'layers', { size: 13 })]; },
      rows: s => { const l = Math.round(within(s.deep, 0, 8)); return [['One cell sees', `${Math.min(64, FIELD4[l])} pixels across`], ['Enough for', `<b>${LEVEL4[l]}</b>`]]; },
      more: 'In the brain the areas are called V1, V2, V4 and IT. When researchers compared them with trained image networks (Yamins and colleagues, 2014), early layers matched V1 best and late layers matched IT, although nobody had asked for that. There are differences too: the brain sends signals <b>back</b>, and it looks around with quick eye movements.',
      controls: [{ key: 'deep', label: 'Layer', min: 0, max: 8, step: 1 }], sweep: { key: 'deep', path: [0, 6], ms: 5000, whole: true },
      try: { say: 'go to the first layer that can see the whole face.', show: { deep: 8 }, ok: s => Math.round(s.deep) === 8, won: 'The window is now nearly as wide as the picture.' } },
    { name: 'Six thin layers', title: 'One circuit, used everywhere', ...DESK,
      text: 'The outer sheet of your brain is only 2 to 4 mm thick, and it has <b>six layers</b>. The same wiring is found nearly everywhere, whether it sees, hears or moves. Follow one message through it, stop by stop.',
      draw: s => { const at = Math.round(within(s.stop, 0, 5)), here = STOPS5[at][0], y = ROW5, X = { L4: -0.6, 'L2/3': 0, L5: 0.3, L6: -0.6, L1: 0.3 }, P = [[-3.2, y.L4], [X.L4, y.L4], [X['L2/3'], y['L2/3']], [3.1, y['L2/3']], [X.L5, y.L5], [X.L6, y.L6], [X.L1, y.L1]], n = at === 2 ? 4 : at === 0 ? 2 : at === 1 ? 3 : at === 3 ? 5 : at === 4 ? 6 : 7; return [...Object.entries(y).map(([k, v]) => slab('s' + k, [-1.7, 1.7, v - 0.34, v + 0.34], k === here ? 'k' : 'q', { alpha: k === here ? 2.8 : 0.7 })), ...Object.entries(y).map(([k, v]) => tag('t' + k, -1.6, v + 0.16, k, { size: 13, align: 'left', col: 'ink' })), path('w', P.slice(0, n), 'ink', { w: 2.4 }), dots('d', [P[n - 1]], 'v', { size: 9 }), tag('in', -3.2, 2.85, 'from the eye', { size: 12, align: 'left' }), tag('out', 3.3, 3.65, 'next area', { size: 12, align: 'right' }), ...(at === 5 ? [arrow('td', [3.1, y.L1], [0.5, y.L1], 'v', '', { w: 3 }), tag('tdt', 3.3, 4.4, 'from higher up', { size: 12, align: 'right' })] : [])]; },
      rows: s => [[`Stop ${Math.round(within(s.stop, 0, 5)) + 1} of 6`, '']], worked: s => `${STOPS5[Math.round(within(s.stop, 0, 5))][1]}.`,
      more: 'Many more wires bring messages <b>down</b> from higher areas than up from the eye. So what you expect changes what you see. The layers were first drawn by hand more than a hundred years ago. That one design does so many jobs is a strong hint for AI: a general learner may go a long way.',
      controls: [{ key: 'stop', label: 'Stop', min: 0, max: 5, step: 1, show: x => String(Math.round(x) + 1) }], sweep: { key: 'stop', path: [0, 3], ms: 6000, whole: true },
      try: { say: 'find the layer that brings hints from higher areas.', show: { stop: 5 }, ok: s => Math.round(s.stop) === 5, won: 'Layer 1. Here your expectations meet what comes in.' } },
    { name: 'A piano in the ear', title: 'High notes at the door, low notes at the end', ...DESK,
      text: 'In your inner ear lies a thin band, rolled up like a snail. Here it is, unrolled. <b>High</b> notes shake it near the entrance, <b>low</b> notes deep inside. So the place of the hill tells the pitch. Change the tone and listen.',
      draw: s => { const u = within(Neuro.placeOf(s.tone), 0, 1), P = [3.2, -3.2, 2, 1.7], hill = v => Math.exp(-(((v - u) / (v < u ? 0.045 : 0.13)) ** 2)); return [area('b', [[3.2, 1.5], [3.2, 1.72], [-3.2, 1.86], [-3.2, 1.36]], 'soft', { alpha: 1.8, edge: false }), area('h', [inPane(P, 0, 0), ...span(0, 1, 160).map(v => inPane(P, v, hill(v))), inPane(P, 1, 0)], 'k', { alpha: 2.2, edge: false }), graphOf('c', hill, 0, 1, P, 'k'), ...[100, 400, 1000, 3000, 10000].map((f, i) => tag('f' + i, 3.2 - 6.4 * Neuro.placeOf(f), 1.1, f >= 1000 ? `${f / 1000} kHz` : `${f} Hz`, { size: 13 })), tag('e', -3.2, 0.55, 'entrance', { size: 13, align: 'left' }), tag('d', 3.2, 0.55, 'deep inside', { size: 13, align: 'right' })]; },
      rows: s => [['Tone', `${n2(s.tone, 0)} Hz`], ['Place, from the entrance', pct(1 - within(Neuro.placeOf(s.tone), 0, 1), 0)]],
      more: 'The map from place to pitch follows Greenwood’s formula, f = 165.4 · (10^(2.1x) − 0.88). Equal steps on the band multiply the pitch by about the same number, much like the mel scale in <a href="../chapter-10/">chapter 10</a>. The order of the notes is kept all the way up to the hearing area of the cortex. Hearing implants use it: they tickle the right place for each note.',
      controls: [{ key: 'tone', label: 'Tone', min: 100, max: 8000, step: 50, show: x => `${n2(x, 0)} Hz` }, listen(s => Sig.play(t => Math.sin(TAU * within(s.tone, 100, 8000) * t), { secs: 0.9 }))], sweep: { key: 'tone', path: [100, 6000], ms: 5000 },
      try: { say: 'shake the band right in its middle.', show: { tone: 1700 }, ok: s => Math.abs(Neuro.placeOf(s.tone) - 0.5) < 0.02, won: 'About 1700 Hz, far below half of the highest note you can hear.' } },
    { name: 'Triangles on the floor', title: 'A cell that measures the room', ...DESK,
      text: 'You look down on a room of 2 by 2 metres. This cell fires (orange) at many spots, and they form a perfect pattern of <b>triangles</b>, although there is nothing on the floor. It is called a <b>grid cell</b>. Walk the pink dot around and find the spots.',
      drag: (s, key, p) => (key === 'rat' ? { rat: [within(p[0] / 1.9, -1, 1), within((p[1] - 2.4) / 1.9, -1, 1)].map(v => +v.toFixed(2)) } : null),
      draw: s => { const r = s.rat.map(v => within(v, -1, 1)); return [heat7('h', map7(+within(s.gap, 0.3, 1.2).toFixed(2), +within(s.turn, 0, 1).toFixed(2))), dots('r', [onFloor(r)], 'v', { size: 9, grab: 'rat' })]; },
      rows: s => { const g = Neuro.grid(s.rat.map(v => within(v, -1, 1)), within(s.gap, 0.3, 1.2), [0.1, -0.05], within(s.turn, 0, 1)); return [['The cell fires', g * 100, { max: 100, col: 'k' }]]; },
      more: 'May-Britt and Edvard Moser found these cells in 2005 and shared the Nobel Prize in 2014 with John O’Keefe. The pattern can be written as three waves, turned by 60° each: g = max(0, cos(k₁ · r) + cos(k₂ · r) + cos(k₃ · r)). People seem to use the same trick for things that are not rooms at all, such as a map of bird shapes.',
      controls: [{ key: 'gap', label: 'Distance of the spots', min: 0.3, max: 1.2, step: 0.05, show: x => `${n2(x)} m` }, { key: 'turn', label: 'Turn', min: 0, max: 1, step: 0.05, show: x => `${n2(x * 180 / Math.PI, 0)}°` }], sweep: { key: 'gap', path: [0.35, 1], ms: 4500 },
      try: { say: 'walk to a place where the cell fires more than 95%.', show: { gap: 0.6, turn: 0.2, rat: [0.1, -0.05] }, ok: s => Neuro.grid(s.rat.map(v => within(v, -1, 1)), within(s.gap, 0.3, 1.2), [0.1, -0.05], within(s.turn, 0, 1)) > 0.95, won: 'There are many such places, so this cell alone does not know where you are.' } },
    { name: 'You are here', title: 'Several grids make one place', ...DESK,
      text: 'One grid fits <b>many</b> places, like a clock with only a minute hand. Now add a second grid with other distances, then a third. They agree at only <b>one</b> spot. A cell that listens to all of them fires only there. That is a <b>place cell</b>.',
      draw: s => [heat7('h', sum8(Math.round(within(s.nets, 1, 4))), 'v'), path('x', [onFloor([0.2, -0.15]), onFloor([0.2, -0.15])], 'ink'), tag('t', 0, 4.6, 'where the cell fires', { size: 13 })],
      rows: s => [['Grids', String(Math.round(within(s.nets, 1, 4)))], ['Fires in', pct(spread8(Math.round(within(s.nets, 1, 4)))) + ' of the room']],
      more: 'Place cells live in the hippocampus and were found by John O’Keefe in 1971. In another room, the same cells mark other places. Transformers face the same problem when they must know where a word stands in a sentence. The waves of different lengths in their <b>position codes</b> solve it in the same way.',
      controls: [{ key: 'nets', label: 'Grids that are added', min: 1, max: 4, step: 1 }], sweep: { key: 'nets', path: [1, 2], ms: 3000, whole: true },
      try: { say: 'add grids until less than 1% of the room is left.', show: { nets: 3 }, ok: s => spread8(Math.round(within(s.nets, 1, 4))) < 0.01, won: 'Three hands on the clock, and the time is clear.' } },
    { name: 'Walking blind', title: 'Counting steps goes wrong slowly', ...DESK,
      text: 'With closed eyes you can still guess where you are: you <b>add up</b> your steps. But every step is a little off, and the mistakes <b>pile up</b>. The black line is the real walk, the pink one is the guess. Let the walker open its eyes at a <b>landmark</b> now and then.',
      draw: s => { const k = Math.round(within(s.marks, 0, 120)), G = guess9(within(s.slip, 0, 0.08), k), go = p => [p[0] * 2.4, 2.4 + p[1] * 2.1]; return [path('t', WALK9.map(go), 'ink', { w: 2.6 }), path('g', G.map(go).map(p => [within(p[0], -3.5, 3.5), within(p[1], -0.4, 5)]), 'v', { w: 2.4 }), dots('m', k ? WALK9.filter((_, i) => i && i % k === 0).map(go) : [go(WALK9[0])], 'k', { size: 7 }), dots('s', [go(WALK9[0])], 'ink', { size: 6 })]; },
      rows: s => [['Average mistake', `<b>${n2(wrong9(s), 0)} cm</b>`]], worked: 'Orange dots are places where the walker looks up.',
      more: 'This is called <b>path integration</b>. Ants and rats do it too. The grid cells keep the count, and other cells that fire at walls and corners set it right again. Robots have the same problem and the same cure, as you will see in chapter 14.',
      controls: [{ key: 'slip', label: 'Mistake per step', min: 0, max: 0.08, step: 0.005, show: x => `${n2(x * 100, 1)} cm` }, { key: 'marks', label: 'Looks up every', min: 0, max: 120, step: 10, show: x => (x ? `${n2(x)} steps` : 'never') }], sweep: { key: 'slip', path: [0, 0.05], ms: 4000 },
      try: { say: 'keep a mistake of 3 cm or more per step, but stay below 10 cm on average.', show: { slip: 0.03, marks: 10 }, ok: s => s.slip >= 0.03 && wrong9(s) < 10, won: 'A short look now and then is worth more than perfect steps.' } },
    { name: 'Go or stop', title: 'How one chemical changes your mind', ...DESK,
      text: 'Deep in the brain, two groups of cells argue about every plan. <b>Go</b> (orange) counts what speaks for it, <b>Stop</b> (blue) what speaks against it. <b>Dopamine</b> makes Go louder and Stop quieter. Change it and see which plan wins, and when nothing happens at all.',
      draw: s => { const d = within(s.dopa, 0, 1), w = pick10(s); return PLANS10.flatMap((p, i) => { const y = 3.5 - i * 1.9, v = value10(d, p); return [word('n' + i, -3.2, y + 0.65, p[0], w === i ? 'ink' : 'soft', { align: 'left' }), slab('g' + i, [0, 1.6 * d * p[1] * 2, y - 0.02, y + 0.26], 'k', { alpha: 3 }), slab('s' + i, [-1.6 * (1 - d) * p[2] * 2, 0, y - 0.02, y + 0.26], 'q', { alpha: 3 }), segs('z' + i, [[0, y - 0.45], [0, y + 0.35]], 'ink', { w: 1.6 }), slab('v' + i, [Math.min(0, 1.6 * v), Math.max(0, 1.6 * v), y - 0.38, y - 0.14], w === i ? 'v' : 'soft', { alpha: w === i ? 4 : 2 })]; }).concat([tag('a', -3.2, 0.35, 'blue: against. Orange: for. Below: what is left.', { size: 13, align: 'left' })]); },
      rows: s => { const w = pick10(s); return [['The brain decides', `<b>${w < 0 ? 'to do nothing' : w ? 'to pick up the small one' : 'to climb'}</b>`]]; },
      more: 'These are the direct and indirect paths of the <b>basal ganglia</b>. In Parkinson’s disease the cells that make dopamine die, and it becomes hard to start any movement. Short bursts of dopamine also teach, because they report a <b>surprise</b>: δ = r + γV(next) − V(now). You can play with that in <a href="../chapter-11/#memory">chapter 11</a>.',
      controls: [{ key: 'dopa', label: 'Dopamine', min: 0, max: 1, step: 0.01, show: x => pct(x, 0) }], sweep: { key: 'dopa', path: [0.1, 0.5], ms: 4000 },
      try: { say: 'make the brain risky enough to climb for the big apple.', show: { dopa: 0.75 }, ok: s => pick10(s) === 0, won: 'Nothing about the tree has changed. The brain just listens less to the danger.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Walk home in the dark</h2><p>You start at home, in the middle. Then somebody leads you through the dark. You only feel <b>which way</b> you go and <b>how far</b>: one arrow after another. When the walk ends, the lamp goes on at <b>your place</b>, in the middle. Click where <b>home</b> must be.</p>
      <p><button id="go12" class="solid">Start the walk</button></p><div class="pick"><span>Number of legs</span><div id="legs12"><button data-k="2">2</button><button data-k="4">4</button><button data-k="7">7</button></div></div><p id="say12" aria-live="polite"></p><p id="sum12"></p></div>
      <div><canvas id="dark12" style="aspect-ratio:1;cursor:crosshair;max-width:520px;margin:auto" role="img" aria-label="A dark field. Arrows show each leg of the walk, then you click where home is"></canvas></div></div>`,
    mount() {
      const E = easel($('dark12')); let legs = 4, way = [], at = -1, t0 = 0, phase = 'wait', click = null, all = [], raf = 0; const M9 = 9;
      const total = () => way.reduce(V.add, [0, 0]);
      const deal = () => { do { way = Sig.make(legs, () => { const a = Math.random() * TAU, l = 1 + 2.2 * Math.random(); return [l * Math.cos(a), l * Math.sin(a)]; }); } while (V.len(total()) < 1.5 || V.len(total()) > 7); };
      function draw() {
        const [W, H] = E.begin(); if (!W) return; const S = W / (2 * M9), P = ([x, y]) => [W / 2 + x * S, H / 2 - y * S], ink = E.hue('ink'), soft = E.hue('soft'), v = E.hue('v'), k = E.hue('k');
        E.c.globalAlpha = 0.1; E.c.fillStyle = ink; E.c.fillRect(0, 0, W, H); E.c.globalAlpha = 1; for (let i = -8; i <= 8; i += 4) if (i) { E.c.globalAlpha = 0.25; E.line([P([i, -9]), P([i, 9])], soft, 1); E.line([P([-9, i]), P([9, i])], soft, 1); E.c.globalAlpha = 1; }
        if (phase === 'walk' && at >= 0 && at < legs) { const w = way[at], u = Math.min(1, (performance.now() - t0) / 700), q = P(V.scale(u, w)), a = Math.atan2(-w[1], w[0]); E.line([P([0, 0]), q], k, 6); E.line([[q[0] - 14 * Math.cos(a - 0.5), q[1] - 14 * Math.sin(a - 0.5)], q, [q[0] - 14 * Math.cos(a + 0.5), q[1] - 14 * Math.sin(a + 0.5)]], k, 6); }
        E.dot(P([0, 0]), 8, ink); E.text(phase === 'done' || phase === 'point' ? 'you are here' : 'you', W / 2 + 14, H / 2 + 16, ink);
        if (phase === 'done') { const home = V.scale(-1, total()); let p = home; const pts = [P(p)]; for (const w of way) { p = V.add(p, w); pts.push(P(p)); } E.line(pts, soft, 2, [5, 5]); E.dot(P(home), 10, v); E.text('home', P(home)[0] + 14, P(home)[1], v); E.line([P(click), P(home)], k, 2); E.dot(P(click), 8, k); E.text('your guess', P(click)[0] + 12, P(click)[1] + 16, k); }
      }
      const tell = t => { $('say12').textContent = t; for (const b of $('legs12').children) b.setAttribute('aria-pressed', +b.dataset.k === legs); const g = [2, 4, 7].map(n => [n, all.filter(a => a[0] === n)]).filter(a => a[1].length); $('sum12').textContent = g.length ? `Off on average: ${g.map(([n, L]) => `${n2(Stat.mean(L.map(a => a[1])), 1)} steps after ${n} legs`).join(', ')}.` : ''; $('go12').textContent = phase === 'wait' ? 'Start the walk' : 'Another walk'; };
      const tick = () => { if (!$('dark12') || phase !== 'walk') return; const t = performance.now() - t0; if (t > 1150) { at++; t0 = performance.now(); if (at >= legs) { phase = 'point'; tell('The lamp is on. Click where home is.'); return draw(); } tell(`Leg ${at + 1} of ${legs}.`); } draw(); raf = requestAnimationFrame(tick); };
      const go = () => { cancelAnimationFrame(raf); deal(); phase = 'walk'; at = 0; click = null; t0 = performance.now(); tell(`Leg 1 of ${legs}.`); tick(); };
      $('go12').onclick = go; $('legs12').onclick = e => { const b = e.target.closest('button'); if (!b) return; legs = +b.dataset.k; if (phase === 'wait') { tell('Press start, and keep track of where home is.'); return; } go(); };
      $('dark12').onclick = e => { if (phase !== 'point') return; const [x, y] = E.at(e); click = [(x - 0.5) * 2 * M9, (0.5 - y) * 2 * M9]; phase = 'done'; const d = V.len(V.add(click, total())); all.push([legs, d]); tell(`You are ${n2(d, 1)} steps off. The dashed line is the way you were led.`); draw(); };
      tell('Press start, and keep track of where home is.'); draw(); return () => { if ($('dark12')) draw(); };
    } },
  builder: {
    inputs: { x: { name: 'Light', cls: 'q', about: 'Light at three neighbouring places.', get: s => s.light }, m: { name: 'Middle', cls: 'k', about: 'A narrow bell that looks at the middle.', get: () => [0, 1, 0] }, w: { name: 'Ring', cls: 'v', about: 'A wide bell that looks at the surroundings.', get: () => [0.25, 0.5, 0.25] }, t: { name: 'Three waves', cls: 'q', about: 'How far each of three waves has turned at this place.', get: s => s.part },
      r: { name: 'Reward', cls: 'k', about: 'What you just got.', get: s => s.gift }, g: { name: 'Patience', about: 'How much later rewards count.', get: () => 0.9 }, n: { name: 'Hope next', cls: 'q', about: 'What you expect from now on.', get: s => s.hope[1] }, b: { name: 'Hope before', cls: 'v', about: 'What you expected a moment ago.', get: s => s.hope[0] } },
    vary: ['light', 'part', 'hope', 'gift'], blocks: ['dot', 'sub', 'cos', 'sum', 'relu', 'times', 'add'],
    tasks: [
      { name: 'Only the edges', say: 'Weigh the light with the middle and with the ring, then take the second away from the first.', goal: s => s.light[1] - (0.25 * s.light[0] + 0.5 * s.light[1] + 0.25 * s.light[2]), recipe: { a: ['dot', 'm', 'x'], b2: ['dot', 'w', 'x'], y: ['sub', 'a', 'b2'], o: ['out', 'y'] }, remove: ['y'], done: 'If all three places are equally bright, the answer is 0.' },
    ] },
  code: s => `import numpy as np

# a grid cell: three waves, 60 degrees apart
def grid(x, y, gap, turn, at=(0.2, -0.15)):
    k = 4 * np.pi / (np.sqrt(3) * gap)
    a = turn + np.arange(3) * np.pi / 3
    waves = np.cos(k * (np.cos(a) * (x[..., None] - at[0]) + np.sin(a) * (y[..., None] - at[1])))
    return np.maximum(0, waves.sum(-1)) / 3

x, y = np.meshgrid(np.linspace(-1, 1, 200), np.linspace(-1, 1, 200))
nets = [(0.45, 0.0), (0.64, 0.25), (0.92, 0.55), (1.30, 0.15)]
total = 0
for n, (gap, turn) in enumerate(nets, 1):
    total = total + grid(x, y, gap, turn)
    print("%d grids: fires in %.1f%% of the room" % (n, 100 * (total / n > 0.66).mean()))

# walking blind, with a look at a landmark now and then
rng = np.random.default_rng(12)
t = np.linspace(0, 6 * np.pi, 241)
true = np.stack([0.8 * np.sin(0.6 * t) * np.cos(0.25 * t), 0.8 * np.sin(0.45 * t)], 1)
def walk(slip, every):
    guess = true.copy()
    for i in range(1, len(true)):
        guess[i] = guess[i - 1] + true[i] - true[i - 1] + slip * rng.normal(size=2)
        if every and i % every == 0:
            guess[i] = true[i]
    return 100 * np.linalg.norm(guess - true, axis=1).mean()
for every in (0, 60, 10):
    off = np.mean([walk(${n2(within(s.slip, 0, 0.08), 3)}, every) for _ in range(50)])
    print("looks up every %d steps (0 is never): %.0f cm off" % (every, off))`,
  about: '<p>The topics follow the original: the six layers, the visual hierarchy with its two streams, the hearing pathway, grid and place cells, path integration, and the basal ganglia. The damaged roads, the growing window, the ear as a piano, the choice between two apples, the walk in the dark and the block builder are additions. The pictures are simple models, not recordings.</p>',
});
}
