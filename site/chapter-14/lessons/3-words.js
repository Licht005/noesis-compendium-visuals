{
// Step 1: four things on a table. Each word of the order that fits a thing gives it 3 points.
const THINGS1 = [['blue', 'cup', -2, 3.5], ['orange', 'cup', 1.7, 3.7], ['blue', 'ball', 2.1, 1.7], ['orange', 'ball', -1.6, 1.6]], sure1 = s => Learn.softmax(THINGS1.map(t => 3 * (t[0] === s.colour) + 3 * (t[1] === s.shape)));
// Step 2: a hand draws a circle in 60 small steps. Every step is rounded to one of n values between −5 and 5 cm.
const draw2 = Stat.keep(n => { const w = 10 / n, r = v => -5 + w * (Math.floor(within((v + 5) / w, 0, n - 1e-9)) + 0.5), X = [[0, 0]], T = [[0, 0]]; let miss = 0; for (let i = 0; i < 60; i++) { const a = TAU * (i + 0.5) / 60, d = [-2.1 * Math.sin(a), 2.1 * Math.cos(a)], q = d.map(r); miss = Math.max(miss, ...d.map((v, k) => Math.abs(v - q[k]))); X.push(V.add(X[i], q)); T.push(V.add(T[i], d)); } return { X, T, w, miss }; }), bins2 = s => 2 ** Math.round(within(s.bits, 2, 8));
// Step 3: wiping a table takes 200 small moves of 0.02 s. A look and a thought take 0.2 s, and the arm waits meanwhile.
const chunk3 = s => { const k = Math.round(within(s.chunk, 1, 100)), n = Math.ceil(200 / k); return { k, n, total: 4 + 0.2 * n, late: 0.2 + 0.02 * k }; };
// Step 4: teachers go round a vase on the left or on the right. The flow turns random starts into one of the two, never into something between.
const START4 = [-1.9, -1.3, -0.8, -0.35, 0.3, 0.7, 1.05, 1.5, 2.1], flow4 = (z, T) => { let x = z; const n = 60; for (let i = 0; i < Math.round(T * n); i++) { const t = i / n, v = (1 - t) ** 2 + (0.1 * t) ** 2, w = Learn.softmax([-1, 1].map(m => -((x - t * m) ** 2) / (2 * v))); x += (1 / n) * [-1, 1].reduce((s, m, j) => s + w[j] * (m + (0.01 * t - (1 - t)) / v * (x - t * m)), 0); } return x; }, side4 = s => { const T = within(s.done4, 0, 1); return START4.map(z => (s.way4 === 'mean' ? z * (1 - T) : flow4(z, T))); }, road4 = a => span(0, 1, 40).map(t => [1.5 * a * Math.sin(Math.PI * t), 0.6 + 4 * t]), hits4 = a => Math.abs(1.5 * a) < 0.55;
// Step 5: a hand keeps a tray level while somebody shakes the table. Between two answers it holds still.
const tray5 = s => { const hz = s.duo === 'yes' ? within(s.hz, 2, 200) : Math.min(8, within(s.hz, 2, 200)), f = t => Math.sin(TAU * 1.5 * t), T = span(0, 1.5, 450), H = T.map(t => f(Math.floor(t * hz + 1e-9) / hz)); return { hz, T, f, H, off: Stat.mean(T.map((t, i) => Math.abs(f(t) - H[i]))) }; };
// Step 6: two valleys of good settings, one for what the web taught, one for the robot. Training starts at the bottom of the web valley.
const WEB6 = [0.28, 0.96], ROB6 = [0.9, -0.436], AT6 = [0.7, 2.5], FROM6 = [-2.4, 2.5 + 3.1 * 0.28 / 0.96], loss6 = (n, w) => V.dot(n, V.sub(w, AT6)) ** 2, mix6 = Stat.keep(p => { const W = [FROM6]; for (let i = 0; i < 400; i++) { const w = W[i], d = V.sub(w, AT6), g = V.add(V.scale(p * V.dot(WEB6, d), WEB6), V.scale((1 - p) * V.dot(ROB6, d), ROB6)); W.push(V.sub(w, V.scale(0.1, g))); } return { W, web: loss6(WEB6, W[400]), rob: loss6(ROB6, W[400]) }; }), m6 = s => mix6(+within(s.webpart, 0, 1).toFixed(2));
Kit.add({
  id: 'words', tab: 'Follow words', title: 'Do what I say',
  intro: 'In the last chapter one model learned to read and to see. Now it gets hands. You say "put the cup away", it looks at the table, and out comes movement. Such models are called vision-language-action models. The surprise: they are mostly the language models you know, with movements as one more kind of word.',
  state: { colour: 'any', shape: 'cup', bits: 3, chunk: 1, way4: 'mean', done4: 1, duo: 'no', hz: 50, webpart: 0, pick7: 'rows', shown: 9, slots: 14, tries: 20, how10: 'one', ahead: 10, bin: 200, wid: 0.04, low: -5, xf: [0.6, -0.2], vf: [1, -1.5], dt: 0.1, noise: [0.5, -1], act: [1, 0.4], pred: [0.2, 1.1] },
  steps: [
    { name: 'From a sentence to a hand', title: 'Which one do you mean?', ...DESK,
      text: 'Tell the robot what to fetch. Each word of your order is compared with each thing it <b>sees</b>. The better the fit, the larger the circle. If you only say "cup", there are two that fit. The hand then goes to a place it is <b>half sure</b> about. Be clearer.',
      draw: s => { const p = sure1(s), best = p.indexOf(Math.max(...p)), H = [0, 0.9], t = THINGS1[best], sharp = p[best] > 0.6; return [slab('table', [-3, 3, 0.4, 4.6], 'soft', { alpha: 0.5 }), ...THINGS1.flatMap((q, i) => { const c = q[0] === 'blue' ? 'q' : 'k', [x, y] = [q[2], q[3]]; return [path('r' + i, span(0, TAU, 40).map(a => [x + (0.38 + 0.35 * p[i]) * Math.cos(a), y + (0.38 + 0.35 * p[i]) * Math.sin(a)]), 'ink', { w: 1 + 5 * p[i], alpha: 0.25 + 0.75 * p[i] }), ...(q[1] === 'ball' ? [disc('b' + i, [x, y], 0.25, c, { alpha: 5 })] : [area('b' + i, [[x - 0.2, y - 0.24], [x + 0.2, y - 0.24], [x + 0.26, y + 0.24], [x - 0.26, y + 0.24]], c, { alpha: 5 }), path('h' + i, span(-1.3, 1.3, 12).map(a => [x + 0.22 + 0.17 * Math.cos(a), y + 0.02 + 0.14 * Math.sin(a)]), c, { w: 4 })]), tag('p' + i, x, y - 0.98, pct(p[i], 0), { size: 14, col: 'ink' })]; }), segs('arm', [H, V.mix(H, [t[2], t[3]], sharp ? 0.72 : 0.35)], 'v', { w: 6 }), dots('hand', [V.mix(H, [t[2], t[3]], sharp ? 0.72 : 0.35)], 'v', { size: 11 })]; },
      rows: s => { const p = sure1(s); return [['Your order', `"Bring me the ${[s.colour === 'any' ? '' : s.colour, s.shape === 'any' ? 'thing' : s.shape].join(' ').trim()}."`], ['Surest guess', Math.max(...p) * 100, { max: 100, col: 'v' }]]; },
      more: 'In a real model nobody writes down the points. Picture patches and words are tokens in one transformer, and <b>attention</b> finds what belongs together, as in <a href="../chapter-13/">chapter 13</a>. A well-trained robot can also ask back: "The blue or the orange one?" That is often cheaper than a wrong cup.',
      controls: [{ type: 'choice', key: 'colour', label: 'Colour', options: [['any', 'Not said'], ['blue', 'Blue'], ['orange', 'Orange']] }, { type: 'choice', key: 'shape', label: 'Thing', options: [['any', 'Not said'], ['cup', 'Cup'], ['ball', 'Ball']] }],
      try: { say: 'make the robot at least 80% sure.', show: { colour: 'orange', shape: 'ball' }, ok: s => Math.max(...sure1(s)) >= 0.8, won: 'One more word, and the hand knows where to go.' } },
    { name: 'Movements as words', title: 'Spell a movement', ...DESK,
      text: 'A language model can only choose from a list. So make a list for movements: cut "from 5 cm back to 5 cm forward" into <b>equal bins</b>, and give each bin a number. Now "move the hand" is a short sentence of numbers. With few bins the hand draws a poor circle (orange). Take more.',
      draw: s => { const q = draw2(bins2(s)), c = p => [0.055 * p[0] + 1.1, 0.055 * p[1] + 2.4]; const n = bins2(s), show = Math.min(n, 64); return [path('t', q.T.map(c), 'q', { w: 7, alpha: 0.3 }), path('x', q.X.map(c).filter(p => Math.abs(p[0]) < 3.4 && p[1] > -0.2 && p[1] < 5), 'k', { w: 3 }), rim('r', [-3.1, 3.1, 0.1, 0.35]), segs('b', span(0, 1, show).slice(1, -1).flatMap(t => [[-3.1 + 6.2 * t, 0.1], [-3.1 + 6.2 * t, 0.35]]), 'soft', { w: 1 })]; },
      rows: s => { const q = draw2(bins2(s)); return [['Bins', String(bins2(s))], ['A step is off by up to', `<b>${n2(q.miss * 10, 1)} mm</b>`], ['One movement of an arm', '7 numbers']]; }, worked: 'Three for the place, three for the turn, one for the gripper.',
      more: 'The model RT-2 used <b>256 bins</b> for each number. Then a movement is a sentence of seven "words", and a model that learned from the web can be trained to say it. The rounding is small: half a bin of 0.4 mm. Newer models leave the bins out and produce smooth numbers directly, as you will see in a moment.',
      controls: [{ key: 'bits', label: 'Bins', min: 2, max: 8, step: 1, show: x => String(2 ** x) }], sweep: { key: 'bits', path: [2, 6], ms: 3500, whole: true },
      try: { say: 'keep every step within half a millimetre.', show: { bits: 8 }, ok: s => draw2(bins2(s)).miss < 0.05, won: 'With 256 words the hand writes like a hand.' } },
    { name: 'Plan a few moves at once', title: 'Look, think, and then do how much?', ...DESK,
      text: 'A large model needs time to look and think (pink), and meanwhile the arm <b>waits</b>. With only one small move (blue) per thought, it stutters. So let it plan <b>several moves at once</b>. But while it carries them out, it is <b>blind</b>. If someone takes the cup away, it notices late.',
      draw: s => { const q = chunk3(s), out = [], T = [], M2 = [], R = 6, per = 2; let t = 0, k = 200; const put = (L, a, b) => { while (b - a > 1e-9 && a < R * per - 1e-9) { const r = Math.floor(a / per + 1e-9), e = Math.min(b, (r + 1) * per), X = v => -3.1 + 6.2 * (v - r * per) / per, y = 4.2 - r * 0.68; L.push([X(a), X(e), y]); a = e; } }; while (k > 0 && t < R * per) { put(T, t, t + 0.2); t += 0.2; const m = Math.min(q.k, k); put(M2, t, t + 0.02 * m); t += 0.02 * m; k -= m; } T.forEach(([a, b, y], i) => out.push(slab('t' + i, [a, b, y - 0.17, y + 0.17], 'v', { alpha: 2.6, edge: false }))); M2.forEach(([a, b, y], i) => out.push(slab('m' + i, [a, b, y - 0.17, y + 0.17], 'q', { alpha: 4, edge: false }))); return [...out, tag('n', 0, 0.3, 'one row is 2 seconds', { size: 13 })]; },
      rows: s => { const q = chunk3(s); return [['Moves per thought', String(q.k)], ['Table is clean after', q.total, { max: 44, col: 'q' }], ['Notices a surprise after', q.late, { max: 2.2, col: 'v' }]]; }, worked: 'In seconds. 200 moves of 0.02 s each, and 0.2 s for a thought.',
      more: 'This is <b>action chunking</b>. It also helps against the drifting student of the last lesson: fewer decisions mean fewer chances to slip. Good systems start to think about the next chunk while the arm still moves, and blend the overlapping plans, so that nobody sees the seams.',
      controls: [{ key: 'chunk', label: 'Moves per thought', min: 1, max: 100, step: 1 }], sweep: { key: 'chunk', path: [1, 100], ms: 5000 },
      try: { say: 'finish within 6 seconds, but notice a surprise within 1 second.', show: { chunk: 30 }, ok: s => { const q = chunk3(s); return q.total <= 6 && q.late <= 1; }, won: 'Between 20 and 40 moves both work.' } },
    { name: 'Left or right', title: 'Never take the average', ...DESK,
      text: 'Half of the teachers went round the vase on the <b>left</b>, half on the <b>right</b>. A model that learns the <b>average</b> of them goes straight through the middle. Crash! A <b>flow</b> does better: it begins with a random path and bends it, step by step, until it is a real left or a real right.',
      draw: s => { const A = side4(s), any = A.some(hits4); return [...[-1, 1].map((m, i) => path('t' + i, road4(m), 'q', { w: 12, alpha: 0.18 })), disc('vase', [0, 2.6], 0.42, any && s.done4 > 0.95 ? 'v' : 'ink', { alpha: any && s.done4 > 0.95 ? 5 : 3 }), ...A.map((a, i) => path('p' + i, road4(within(a, -2.1, 2.1)), hits4(a) ? 'v' : 'k', { w: 2.4 })), dots('s', [[0, 0.6]], 'ink', { size: 9 }), dots('e', [[0, 4.6]], 'ink', { size: 9 }), tag('ts', 0, 0.2, 'start', { size: 13 }), tag('te', 0.5, 4.65, 'cup', { size: 13, align: 'left' })]; },
      rows: s => { const n = side4(s).filter(hits4).length; return [['Paths through the vase', `<b>${n} of 9</b>`]]; }, worked: 'Blue: what the teachers did.',
      more: 'The model learns a <b>direction</b> for every point between noise and movement, and follows it in about ten small steps. It is the same method that made pictures in <a href="../chapter-13/">chapter 13</a>. The picture above uses the exact flow for two groups of teachers. <b>Diffusion policies</b> work in a similar way.',
      controls: [{ type: 'choice', key: 'way4', label: 'It learns', options: [['mean', 'The average'], ['flow', 'A flow']] }, { key: 'done4', label: 'From noise to plan', min: 0, max: 1, step: 0.02, show: x => pct(x, 0) }], sweep: { key: 'done4', path: [0, 0.6], ms: 4500 },
      try: { say: 'finish the plan (100%) with no path through the vase.', show: { way4: 'flow', done4: 1 }, ok: s => s.done4 > 0.99 && !side4(s).some(hits4), won: 'Some went left, some went right, and none could not decide.' } },
    { name: 'A slow and a fast mind', title: 'Think eight times, move two hundred times', ...DESK,
      text: 'You carry a tray while the floor shakes. Your hands correct it <b>all the time</b>, without words. A large model manages only about <b>8 answers a second</b>, and its hand (orange) lags behind the shaking (blue). So split the work: a large one decides <b>what</b>, a small quick one does <b>how</b>.',
      draw: s => { const q = tray5(s), P = [-3.1, 3.1, 2.5, 1.7]; return [path('f', q.T.map(t => inPane(P, t / 1.5, q.f(t))), 'q', { w: 6, alpha: 0.4 }), path('h', q.T.map((t, i) => inPane(P, t / 1.5, q.H[i])), 'k', { w: 2.8 }), tag('a', -3.1, 0.35, '0 s', { size: 13, align: 'left' }), tag('b', 3.1, 0.35, '1.5 s', { size: 13, align: 'right' })]; },
      rows: s => { const q = tray5(s); return [['Corrections per second', `<b>${n2(q.hz, 0)}</b>`], ['Tray is off by', q.off * 100, { max: 100, col: 'v' }]]; }, worked: 'In percent of the shaking.',
      more: 'A published system for a humanoid robot runs its large part 7 to 9 times and its small part 200 times per second. The large part hands over a list of numbers, a kind of wish, and the small part uses the latest one, even if it is a little old. Psychologists speak of <b>System 1</b> and <b>System 2</b>: quick habit and slow thought.',
      controls: [{ type: 'choice', key: 'duo', label: 'Who moves the hand', options: [['no', 'The large model'], ['yes', 'A small fast one']] }, { key: 'hz', label: 'Corrections wanted per second', min: 2, max: 200, step: 2 }], sweep: { key: 'hz', path: [2, 40], ms: 4500 },
      try: { say: 'keep the tray within 3%.', show: { duo: 'yes', hz: 200 }, ok: s => tray5(s).off < 0.03, won: 'The slow mind is still in charge. It just does not hold the tray.' } },
    { name: 'Do not forget the web', title: 'Learn to grip, but still know what a cup is', ...DESK,
      text: 'A model that has read the web now trains on <b>robot data only</b>. It learns to grip, but it forgets what it knew. Look at the two valleys: along the blue one it still knows the web, along the orange one it can grip. Training rolls downhill. <b>Mix in</b> some web data, and see where it ends.',
      draw: s => { const q = m6(s), line = (id, n, col) => { const d = [-n[1], n[0]], a = V.add(AT6, V.scale(-9, d)), b = V.add(AT6, V.scale(9, d)), L = span(0, 1, 400).map(t => V.mix(a, b, t)).filter(p => Math.abs(p[0]) < 3.2 && p[1] > 0.3 && p[1] < 4.7); return [path(id + 'w', L, col, { w: 22, alpha: 0.2 }), path(id, L, col, { w: 2 })]; }; return [...line('a', WEB6, 'q'), ...line('b', ROB6, 'k'), path('w', q.W, 'ink', { w: 3.4 }), dots('s', [FROM6], 'ink', { size: 7, hollow: true }), dots('e', [q.W.at(-1)], 'v', { size: 10 }), tag('ta', 3.05, 1.3, 'knows the web', { size: 13, align: 'right', col: 'q' }), tag('tb', 1.95, 4.3, 'can grip', { size: 13, align: 'left', col: 'k' })]; },
      rows: s => { const q = m6(s); return [['Forgotten', q.web, { max: 0.5, col: 'q' }], ['Cannot grip yet', q.rob, { max: 11, col: 'k' }]]; }, worked: 'Distance from the bottom of each valley, squared. A picture with two settings instead of billions.',
      more: 'Training on both kinds of data at once is called <b>co-training</b>. RT-2 did this, and could then follow orders with things that never appeared in the robot data. The robot data show how to move, the web shows what the world is like. Another way is to freeze most of the old weights and to train only small additions (LoRA).',
      controls: [{ key: 'webpart', label: 'Share of web data', min: 0, max: 1, step: 0.05, show: x => pct(x, 0) }], sweep: { key: 'webpart', path: [0, 1], ms: 4500 },
      try: { say: 'bring both numbers below 0.02.', show: { webpart: 0.5 }, ok: s => { const q = m6(s); return q.web < 0.02 && q.rob < 0.02; }, won: 'Where the valleys cross, it can do both.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Be the teacher</h2><p>The robot sees the table through a bent lens, so it does not know where things really are. <b>Drag the grey gripper to the star</b> to show it. After each showing the star moves. Then test it with 40 new places. Where does it fail, and what would you show it next?</p><div class="pick"><span>For a new place it</span><div id="mind14"><button data-k="copy">copies the nearest</button><button data-k="blend">fills in between</button></div></div><p><button id="exam14" class="solid">Test 40 places</button> <button id="auto14" class="quiet">Show 5 for me</button> <button id="zero14" class="quiet">Forget all</button></p><div class="row"><span>Shown</span><span></span><span id="shown14"></span></div><div class="row"><span>Test passed</span><span class="bar"><b id="passbar14" style="left:0;width:0;background:var(--q)"></b></span><span id="pass14"></span></div><p id="note14" aria-live="polite"></p></div>
      <canvas id="desk14" style="aspect-ratio:1.3;cursor:grab;touch-action:none" role="img" aria-label="A table with a gripper and a star. Drag the gripper to the star"></canvas></div>`,
    mount() {
      const E = easel($('desk14')), W = 6.5, H = 5, R = Math.random, HOME = [3.25, 0.45]; let demos = [], star = [2, 3.4], grip = HOME, drag = null, mind = 'copy', test = null, note = '';
      // What the camera reports for a true place: bent, turned and squeezed.
      const eye = ([x, y]) => { const u = (x - 3.2) / 3, v = (y - 2.6) / 2.4, r = 1 - 0.22 * (u * u + v * v); return [0.8 * u * r - 0.5 * v * r, 0.6 * u * r + 0.7 * v * r]; };
      const place = () => [0.5 + R() * (W - 1), 1.1 + R() * (H - 1.6)];
      const guess = f => { if (!demos.length) return null; const D = demos.map(d => V.len(V.sub(d.f, f))), near = D.indexOf(Math.min(...D)); if (mind === 'copy' || demos.length < 4) return demos[near].p; const w = D.map(d => Math.exp(-d * d / 0.32) + 1e-4), A = [[1e-4, 0, 0], [0, 1e-4, 0], [0, 0, 1e-6]], B = [[0, 0], [0, 0], [0, 0]]; demos.forEach((d, i) => { const z = [d.f[0] - f[0], d.f[1] - f[1], 1]; z.forEach((a, r) => { z.forEach((b, c) => { A[r][c] += w[i] * a * b; }); d.p.forEach((v, c) => { B[r][c] += w[i] * a * v; }); }); }); const S = M.mul(M.inv(A), B); return S[2]; };
      const size = () => { const r = $('desk14').getBoundingClientRect(); return Math.min(r.width / W, r.height / H); };
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const k = Math.min(w / W, h / H), at = p => [p[0] * k, h - p[1] * k], q = E.hue('q'), or = E.hue('k'), pi = E.hue('v'), ink = E.hue('ink'); E.c.lineWidth = 1; E.c.strokeStyle = E.hue('line'); E.c.strokeRect(1, 1, W * k - 2, h - 2); demos.forEach(d => { E.c.globalAlpha = 0.45; E.dot(at(d.p), 5, ink); E.c.globalAlpha = 1; }); if (test) test.forEach(t => { if (!t.ok) E.line([at(t.p), at(t.g)], pi, 1.4); E.dot(at(t.p), 5, t.ok ? q : pi); }); const [sx, sy] = at(star); E.c.fillStyle = or; E.c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16; E.c.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); } E.c.fill(); const [gx, gy] = at(grip); E.c.strokeStyle = E.hue('soft'); E.c.lineWidth = 6; E.c.beginPath(); E.c.arc(gx, gy, 17, -Math.PI * 0.25, Math.PI * 1.25); E.c.stroke(); };
      const tell = () => { $('shown14').textContent = demos.length === 1 ? 'once' : `${demos.length} times`; const n = test ? test.filter(t => t.ok).length : 0; $('pass14').textContent = test ? `${n} of 40` : 'not yet'; $('passbar14').style.width = (test ? n / 40 * 100 : 0) + '%'; $('note14').textContent = note; [...$('mind14').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === mind)); draw(); };
      const exam = () => { if (!demos.length) { note = 'It has seen nothing yet. Show it one place first.'; test = null; return tell(); } test = Sig.make(40, () => { const p = place(), g = guess(eye(p)); return { p, g, ok: V.len(V.sub(p, g)) < 0.45 }; }); const n = test.filter(t => t.ok).length; note = n > 35 ? 'A good pupil!' : mind === 'blend' && demos.length < 4 ? 'To fill in between, it needs at least 4 showings.' : 'Blue: it would grip the thing. Pink: it misses, and the line ends where it would go.'; tell(); };
      const spot = e => { const r = $('desk14').getBoundingClientRect(), k = size(); return [within((e.clientX - r.left) / k, 0.1, W - 0.1), within((r.height - (e.clientY - r.top)) / k, 0.1, H - 0.1)]; };
      $('desk14').onpointerdown = e => { const p = spot(e); if (V.len(V.sub(p, grip)) > 0.8) { note = 'Take the grey gripper and drag it.'; return tell(); } drag = V.sub(grip, p); $('desk14').setPointerCapture?.(e.pointerId); test = null; };
      $('desk14').onpointermove = e => { if (!drag) return; grip = V.add(spot(e), drag); draw(); };
      $('desk14').onpointerup = $('desk14').onpointercancel = () => { if (!drag) return; drag = null; if (V.len(V.sub(grip, star)) < 0.5) { demos.push({ f: eye(star), p: grip.slice() }); star = place(); note = 'Thank you. Show another one, or test it.'; } else note = 'That was not the star. Try again.'; grip = HOME; tell(); };
      $('mind14').onclick = e => { const b = e.target.closest('button'); if (b) { mind = b.dataset.k; if (demos.length) exam(); else { note = 'First show it a few places.'; tell(); } } };
      $('exam14').onclick = exam;
      $('auto14').onclick = () => { for (let i = 0; i < 5; i++) { const p = i ? place() : star; demos.push({ f: eye(p), p: p.map(v => v + 0.08 * (R() - 0.5)) }); } demos = demos.slice(-80); star = place(); test = null; note = 'Five more places. Test it now.'; tell(); };
      $('zero14').onclick = () => { demos = []; test = null; note = 'It knows nothing again.'; tell(); };
      note = 'Drag the gripper to the star.'; tell(); return () => { if ($('desk14')) draw(); };
    } },
  builder: {
    inputs: { b: { name: 'Bin', cls: 'k', about: 'The "word" the model said, a number from 0 to 255.', get: s => s.bin }, w: { name: 'Width', cls: 'q', about: 'The width of one bin, in centimetres.', get: s => s.wid }, l: { name: 'Lowest', cls: 'q', about: 'Where the first bin starts.', get: s => s.low }, x: { name: 'Plan so far', cls: 'q', about: 'Something between noise and a movement.', get: s => s.xf }, v: { name: 'Direction', cls: 'k', about: 'Where the model wants to push the plan.', get: s => s.vf }, h: { name: 'Step', cls: 'k', about: 'A tenth of the way.', get: s => s.dt },
      z: { name: 'Noise', cls: 'q', about: 'The random start.', get: s => s.noise }, a: { name: 'Teacher', cls: 'k', about: 'The movement the teacher made.', get: s => s.act }, p: { name: 'Model says', cls: 'v', about: 'The direction the model gave.', get: s => s.pred } },
    vary: ['bin', 'wid', 'low', 'xf', 'vf', 'dt', 'noise', 'act', 'pred'], blocks: ['times', 'add', 'sub', 'scale', 'square', 'mean', 'dot'],
    tasks: [
      { name: 'From a word to a movement', say: 'Multiply the bin by the width and add the lowest value.', goal: s => s.bin * s.wid + s.low, recipe: { m: ['times', 'b', 'w'], y: ['add', 'm', 'l'], o: ['out', 'y'] }, remove: ['m'], done: 'Bin 200 means three centimetres forward. The model said a word, and the hand moves.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)

# 1. a movement as words: 7 numbers, each in one of n bins
n, lo, hi = ${bins2(s)}, -5.0, 5.0
act = rng.uniform(-3, 3, 7)
words = np.clip(((act - lo) / (hi - lo) * n).astype(int), 0, n - 1)
back = lo + (words + 0.5) * (hi - lo) / n
print("words:", words)
print("largest rounding error: %.2f mm" % (10 * np.abs(back - act).max()))

# 2. moves per thought: total time and reaction time
for k in (1, 10, ${Math.round(within(s.chunk, 1, 100))}, 100):
    print("%3d per thought: done after %5.1f s, blind for up to %.1f s" % (k, 4 + 0.2 * np.ceil(200 / k), 0.2 + 0.02 * k))

# 3. left or right: a flow with the exact direction for two groups of teachers
def direction(x, t, sd=0.1):
    var = (1 - t) ** 2 + (sd * t) ** 2
    m = np.array([-1.0, 1.0])
    w = np.exp(-(x[:, None] - t * m) ** 2 / (2 * var)); w /= w.sum(1, keepdims=True)
    return (w * (m + (sd ** 2 * t - (1 - t)) / var * (x[:, None] - t * m))).sum(1)
x = rng.normal(size=1000)
for i in range(60):
    x = x + direction(x, i / 60) / 60
print("average of the teachers: 0.0 (into the vase)")
print("flow: left %d, right %d, in the middle %d" % ((x < -0.5).sum(), (x > 0.5).sum(), (abs(x) <= 0.5).sum()))

# 4. did it really work?
def trust(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z / d * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return mid - half, mid + half
tries = ${Math.round(within(s.tries, 5, 400))}
for name, share in (("A", 0.8), ("B", 0.65)):
    k = round(share * tries)
    print("robot %s: %d of %d, true share between %.0f%% and %.0f%%" % (name, k, tries, *(100 * v for v in trust(k, tries))))`,
  about: '<p>The topics follow the original: movements as tokens, action chunks, diffusion and flow policies, RT-2, π0 and systems with a slow and a fast part, co-training, generalisation, many robot bodies, tests with honest numbers. The table with four things, the two valleys, the grid of verbs, the pupil with the bent lens and the block builder are additions.</p>',
});
}
