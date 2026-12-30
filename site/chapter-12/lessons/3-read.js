{
// Step 1: how fine each tool sees in space (metres) and in time (seconds), and whether it needs surgery.
const TOOLS1 = [['fMRI', 1.5e-3, 3e-2, 1.5, 8, 'no', 'q'], ['EEG', 1e-2, 1e-1, 1e-3, 1, 'no', 'k'], ['microscope', 1e-6, 1e-3, 5e-2, 5, 'yes', 'v'], ['needle probe', 1e-5, 1e-2, 1e-4, 1, 'yes', 'soft']], SX = m => -3 + 6 * (Math.log10(m) + 6) / 5, SY = t => 0.8 + 3.4 * (Math.log10(t) + 4) / 5, sees1 = s => TOOLS1.filter(t => 10 ** s.fine >= t[1] && 10 ** s.quick >= t[3]).map(t => t[0]);
// Step 2: blood answers slowly to a short burst of activity.
const blood = t => (t <= 0 ? 0 : (t ** 5 * Math.exp(-t) / 120 - t ** 15 * Math.exp(-t) / (6 * Chance.fact(15))) / 0.1755), both2 = s => t => blood(t - 2) + blood(t - 2 - within(s.apart, 0, 20)), bumps2 = s => { const f = both2(s), L = span(0, 40, 400).map(f); let n = 0; for (let i = 1; i < 400; i++) if (L[i] > L[i - 1] && L[i] >= L[i + 1] && L[i] > 0.3) n++; return n; };
// Steps 3 and 5: made-up recordings. Eighty features of a picture, forty places in the brain that all listen to only five mixtures.
const DATA3 = (() => { const r = Stat.rng(42), p = 40, m = 24, k = 5, X = Neuro.table(260, p, r), W = M.mul(Neuro.table(p, k, r, 1 / Math.sqrt(p)), Neuro.table(k, m, r, 1)), Y = M.mul(X, W).map(q => q.map(v => v + 2.2 * Stat.gauss(r))); return { X, Y, k }; })();
const fit3 = Stat.keep(e => { const { X, Y } = DATA3, x = X.slice(0, 60), y = Y.slice(0, 60), W = Neuro.ridge(x, y, 10 ** e); return { W, train: Neuro.match(M.mul(x, W), y), test: Neuro.match(M.mul(X.slice(60), W), Y.slice(60)) }; }, 60);
const RANK5 = (() => { let c = null; return () => (c ||= (() => { const { X, Y } = DATA3, W = Neuro.ridge(X.slice(0, 130), Y.slice(0, 130), 10), P = M.mul(X.slice(0, 130), W), S = M.svd(P), T = X.slice(130); return Sig.make(24, i => { const v = S.slice(0, i + 1).map(q => q.v), w = M.mul(M.mul(W, M.T(v)), v); return Neuro.match(M.mul(T, w), Y.slice(130)); }); })()); })();
// Step 4: how well can anything predict a noisy brain? The average of n looks, each with the same noise.
const top4 = s => { const n = Math.round(within(s.looks, 1, 20)), e = within(s.rough, 0, 3); return Math.sqrt(n / (n + e * e)); }, raw4 = s => within(s.good, 0, 1) * top4(s);
// Step 6: a map of things, by how alive and how large they are.
const THINGS6 = [['mouse', 2.4, -1.3], ['cat', 2.5, -0.3], ['horse', 2.3, 1.2], ['tree', 0.7, 1.5], ['flower', 0.4, -0.9], ['key', -2.3, -1.5], ['chair', -2.2, 0.1], ['house', -2.5, 1.6], ['car', -1, 1]], near6 = (p, L = THINGS6) => L.map(t => [t[0], V.len(V.sub(p, [t[1], t[2]]))]).sort((a, b) => a[1] - b[1]);
Kit.add({
  id: 'read', tab: 'Reading', title: 'Reading a brain',
  intro: 'Can you tell what somebody sees by looking at their brain? A little, yes. It takes a good tool, a careful model, and honesty about noise. In this lesson you predict a brain, guess pictures from it, and learn how easily one can fool oneself.',
  state: { fine: -2.5, quick: 0.5, apart: 15, small: -2, good: 0.9, looks: 1, rough: 1.5, waist: 24, seen: [0.3, 0.4], signal: 0.5, person: 3, spin: 0, grow: 1, mix: 0.9, pull: 0, clue: 'back', tie: 0.9, feat: [[1, 2], [0, 1], [2, -1]], down: [[1, 0.5]], up: [[1, -1, 0.5]], sq: [[1, 0.5], [0.5, 1]], xy: [1, 2], got: 0.5 },
  steps: [
    { name: 'Four ways to listen', title: 'Sharp, fast, or without a knife', ...DESK, hint: 'Drag the black cross.',
      text: 'Each box is a tool. The further <b>left</b> it reaches, the smaller the things it can tell apart. The further <b>down</b>, the faster the changes. The cross marks what you want to see. A tool works if its box starts to the left of the cross and below it. No tool does it all.',
      draw: s => { const f = within(s.fine, -6, -1), q = within(s.quick, -4, 1), on = sees1({ fine: f, quick: q }); return [...TOOLS1.flatMap(([n, a, b, c, d, cut, col]) => [slab('s' + n, [SX(a), SX(b), SY(c), SY(d)], col, { alpha: on.includes(n) ? 2 : 0.7, edge: true }), tag('t' + n, (SX(a) + SX(b)) / 2, SY(d) - 0.2, n, { size: 13, col: on.includes(n) ? 'ink' : 'soft' })]), path('x', [[-3, 0.8], [3, 0.8]], 'soft', { w: 1.4 }), path('y', [[-3, 0.8], [-3, 4.2]], 'soft', { w: 1.4 }), ...[[1e-6, '1 µm'], [1e-4, '0.1 mm'], [1e-2, '1 cm']].map(([v, t], i) => tag('mx' + i, SX(v), 0.5, t, { size: 12 })), ...[[1e-3, '1 ms'], [1e-1, '0.1 s'], [1, '1 s']].map(([v, t], i) => tag('my' + i, -3.1, SY(v), t, { size: 12, align: 'right' })), segs('c', [[SX(10 ** f) - 0.16, SY(10 ** q)], [SX(10 ** f) + 0.16, SY(10 ** q)], [SX(10 ** f), SY(10 ** q) - 0.16], [SX(10 ** f), SY(10 ** q) + 0.16]], 'ink', { w: 3 }), dots('d', [[SX(10 ** f), SY(10 ** q)]], 'ink', { size: 3, grab: 'aim' })]; },
      drag: (s, key, p) => (key === 'aim' ? { fine: +within((p[0] + 3) / 6 * 5 - 6, -6, -1).toFixed(1), quick: +within((p[1] - 0.8) / 3.4 * 5 - 4, -4, 1).toFixed(1) } : null),
      rows: s => { const on = sees1(s); return [['Works', on.length ? `<b>${on.join(', ')}</b>` : 'none of them'], ['Without surgery', on.filter(n => n === 'fMRI' || n === 'EEG').join(', ') || 'none']]; },
      more: '<b>fMRI</b> follows blood, <b>EEG</b> picks up electric waves through the skull. The <b>microscope</b> watches cells light up, and <b>needle probes</b> hear single spikes. The last two need an opening in the skull, so they are used mostly with animals. The boxes show typical sizes.',
      controls: [{ key: 'fine', label: 'Size of what you look for', min: -6, max: -1, step: 0.1, show: x => (x < -3 ? `${n2(10 ** (x + 6), x < -5 ? 1 : 0)} µm` : `${n2(10 ** (x + 3), 1)} mm`) }, { key: 'quick', label: 'How long it lasts', min: -4, max: 1, step: 0.1, show: x => (x < 0 ? `${n2(10 ** (x + 3), 1)} ms` : `${n2(10 ** x, 1)} s`) }],
      try: { say: 'look for something so quick and small that only the needle probe can see it.', show: { fine: -4.5, quick: -3 }, ok: s => { const on = sees1(s); return on.length === 1 && on[0] === 'needle probe'; }, won: 'Single spikes. Nothing from outside the skull can follow them.' } },
    { name: 'Blood is slow', title: 'One thought, seen five seconds later', ...DESK,
      text: 'fMRI does not see cells. It sees <b>blood</b> that is sent to them, and that takes its time: the signal peaks about five seconds <b>after</b> the cells fired. Two short bursts (orange) make two bumps (blue). Bring the bursts closer. When can you no longer tell them apart?',
      draw: s => { const P = [-3.3, 3.3, 1.5, 1.35], X = t => t / 40, f = both2(s), a = within(s.apart, 0, 20); return [zero('z', P), graphOf('c', f, 0, 40, P, 'q'), ...[2, 2 + a].map((t, i) => segs('b' + i, [inPane(P, X(t), 0), inPane(P, X(t), 1.9)], 'k', { w: 3 })), dots('h', [inPane(P, X(2 + a), 1.9)], 'k', { size: 7, grab: 'apart' }), ...marks('m', P, 0.75, 0, 40, [0, 10, 20, 30, 40], x => `${x} s`)]; },
      rows: s => [['Bumps you can see', `<b>${bumps2(s)}</b>`]],
      more: 'The bump is called the <b>haemodynamic response</b>. In the end it dips a little below zero. To find out what the cells did, researchers fit the known shape of the bump to the data. Many trials with different gaps help too, so single events a few seconds apart can still be told apart by calculation.',
      controls: [{ key: 'apart', label: 'Time between bursts', min: 0, max: 20, step: 0.5, show: x => `${n2(x)} s`, drag: p => (p[0] + 3.3) / 6.6 * 40 - 2 }], sweep: { key: 'apart', path: [20, 6], ms: 4500 },
      try: { say: 'bring the bursts so close that only one bump is left.', show: { apart: 3 }, ok: s => bumps2(s) === 1, won: 'For the scanner this is now one event, only a little taller.' } },
    { name: 'Predict the brain', title: 'Good at home, bad outside', ...DESK,
      text: 'Now build a model that <b>predicts</b> the brain from a picture. It has 40 knobs per place, but only 60 pictures to learn from. So it learns the noise by heart: great on known pictures (blue), poor on <b>new</b> ones (orange). Hold the knobs back and find the best point for new pictures.',
      draw: s => { const P = [-3.1, 3.1, 0.8, 3.4], E = span(-2, 4, 24).map(v => +v.toFixed(2)), at = +(Math.round(within(s.small, -2, 4) * 4) / 4).toFixed(2), f = fit3(at), u = v => (v + 2) / 6; return [zero('z', P), path('a', E.map(e => inPane(P, u(e), fit3(e).train)), 'q', { w: 3.4 }), path('b', E.map(e => inPane(P, u(e), fit3(e).test)), 'k', { w: 3.4 }), segs('l', [inPane(P, u(at), 0), inPane(P, u(at), 1.05)], 'soft', { w: 1.6 }), dots('d1', [inPane(P, u(at), f.train)], 'q', { size: 7 }), dots('d2', [inPane(P, u(at), f.test)], 'k', { size: 8, grab: 'small' }), word('t1', -3, 4.55, 'pictures it has seen', 'q', { align: 'left', size: 14 }), word('t2', -3, 0.8 + 3.4 * fit3(-2).test + 0.28, 'new pictures', 'k', { align: 'left', size: 14 }), tag('t3', 0, 0.4, 'held back more and more', { size: 13 })]; },
      rows: s => { const f = fit3(+(Math.round(within(s.small, -2, 4) * 4) / 4).toFixed(2)); return [['Known pictures', f.train, { max: 1, col: 'q' }], ['New pictures', f.test, { max: 1, col: 'k' }]]; }, worked: 'How well prediction and recording go together: 1 is perfect. The recordings are made up, with a lot of noise.',
      more: 'This is an <b>encoding model</b>, and the knobs are held back by ridge regression: W = (XᵀX + λI)⁻¹XᵀY. The features X often come from a layer of an image network. The step from features to brain is kept <b>simple</b> on purpose. If it were a deep network of its own, it could make any features look brain-like.',
      controls: [{ key: 'small', label: 'Hold back (λ)', min: -2, max: 4, step: 0.25, show: x => `${tiny(+(10 ** x).toPrecision(2))}`, drag: p => (p[0] + 3.1) / 6.2 * 6 - 2 }], sweep: { key: 'small', path: [-2, 0.5], ms: 4000 },
      try: { say: 'find the setting that is best for new pictures.', show: { small: 1.75 }, ok: s => { const b = Math.max(...span(-2, 4, 24).map(e => fit3(+e.toFixed(2)).test)); return fit3(+(Math.round(within(s.small, -2, 4) * 4) / 4).toFixed(2)).test > b - 0.004; }, won: 'It got worse on known pictures and better on new ones. That is a good trade.' } },
    { name: 'How good can it get?', title: 'Nobody can predict noise', ...DESK,
      text: 'Show the same picture twice, and the brain answers <b>differently</b>. So no model can score 1. The grey bar is the <b>ceiling</b>: the best that anybody could reach. The orange bar is your model. Do not touch the model. Show each picture more often instead, and take the average.',
      draw: s => { const P = [-2.6, 2.6, 0.8, 3.2], t = top4(s), r = raw4(s), bar = (id, c, v, col, a) => area(id, [inPane(P, c - 0.14, 0), inPane(P, c + 0.14, 0), inPane(P, c + 0.14, v), inPane(P, c - 0.14, v)], col, { alpha: a, edge: false }); return [zero('z', P), bar('c', 0.25, t, 'soft', 2), bar('m', 0.75, r, 'k', 3.4), path('l', [inPane(P, 0.05, t), inPane(P, 0.95, t)], 'ink', { w: 1.6, dash: [6, 6] }), path('o', [inPane(P, 0, 1), inPane(P, 1, 1)], 'soft', { w: 1, alpha: 0.6 }), tag('ot', 2.7, 4, 'perfect', { size: 12, align: 'left' }), word('ct', inPane(P, 0.25, 0)[0], 0.45, 'ceiling', 'soft'), word('mt', inPane(P, 0.75, 0)[0], 0.45, 'your model', 'k')]; },
      rows: s => [['Raw score', raw4(s), { max: 1, col: 'k' }], ['Ceiling', top4(s), { max: 1, col: 'soft' }], ['Score ÷ ceiling', `<b>${pct(raw4(s) / top4(s), 0)}</b>`]],
      more: 'With n looks and noise σ, the ceiling is √(n ÷ (n + σ²)). In practice you measure it: split the looks into two halves and see how well they agree. An example: a score of 0.55 with a ceiling of 0.60 explains (0.55 ÷ 0.60)² = 84% of what can be explained. Without the ceiling, it would look poor.',
      controls: [{ key: 'looks', label: 'Looks per picture', min: 1, max: 20, step: 1 }, { key: 'rough', label: 'Noise', min: 0, max: 3, step: 0.1 }], sweep: { key: 'looks', path: [1, 5], ms: 3500, whole: true },
      try: { say: 'keep the noise at 1.5 or more and lift the raw score above 0.8.', show: { rough: 1.5, looks: 14 }, ok: s => s.rough >= 1.5 && raw4(s) > 0.8, won: 'The model is exactly as good as before. Only the measurement got better.' } },
    { name: 'A narrow waist', title: 'How many ideas are in there?', ...DESK,
      text: 'The 24 places in this brain do not all say something different. So send everything through a <b>narrow waist</b>, and make it narrower. As long as the score on new pictures stays, you threw away nothing but noise. How many channels does it really need?',
      draw: s => { const k = Math.round(within(s.waist, 1, 24)), R = RANK5(), P = [-3.1, 3.1, 0.55, 2.4], Y = i => 4.55 - i * 0.075, left = Sig.make(16, i => [-2.2, 4.6 - i * 0.1]), mid = Sig.make(k, i => [0, 3.85 + (k - 1) * 0.03 - i * 0.06]), right = Sig.make(12, i => [2.2, 4.5 - i * 0.12]); return [segs('a', left.flatMap((p, i) => [p, mid[Math.floor(i * k / 16)] || mid[0]]), 'q', { w: 1, alpha: 0.6 }), segs('b', right.flatMap((p, i) => [mid[Math.floor(i * k / 12)] || mid[0], p]), 'k', { w: 1, alpha: 0.6 }), dots('l', left, 'q', { size: 3.4 }), dots('m', mid, 'v', { size: 4 }), dots('r', right, 'k', { size: 3.4 }), zero('z', P), path('c', R.map((v, i) => inPane(P, (i + 0.5) / 24, v)), 'v', { w: 3 }), dots('d', [inPane(P, (k - 0.5) / 24, R[k - 1])], 'v', { size: 8, grab: 'waist' }), ...marks('n', P, 0.2, 0.5, 24.5, [1, 5, 10, 15, 20, 24]), tag('t', -3.1, 2.75, 'score on new pictures', { size: 13, align: 'left' })]; },
      rows: s => { const k = Math.round(within(s.waist, 1, 24)); return [['Channels', String(k)], ['Score on new pictures', RANK5()[k - 1], { max: 1, col: 'v' }]]; },
      more: 'In formulas, Y = X · U · Vᵀ, where U and V have only k columns. This is called <b>reduced rank regression</b>. The place where the curve stops rising tells how many separate things this part of the brain cares about. The channels can also be looked at one by one. Often they mean something, such as "alive or not".',
      controls: [{ key: 'waist', label: 'Channels', min: 1, max: 24, step: 1, drag: p => (p[0] + 3.1) / 6.2 * 24 + 0.5 }], sweep: { key: 'waist', path: [24, 9], ms: 4000, whole: true },
      try: { say: 'find the smallest waist that still scores within 0.01 of the best.', show: { waist: 5 }, ok: s => { const R = RANK5(), b = Math.max(...R), first = R.findIndex(v => v > b - 0.01) + 1; return Math.round(s.waist) === first; }, won: 'Five. That is how these made-up recordings were built.' } },
    { name: 'Guess what they see', title: 'From brain to picture', ...DESK, hint: 'Drag the pink point.',
      text: 'Now go the other way. A simple model turns the brain’s activity into a <b>place on a map</b> of things: living to the right, large at the top. The pink point is what it read. The guess is simply the <b>nearest</b> thing. That works even for things it was never trained on.',
      drag: (s, key, p) => (key === 'seen' ? { seen: [within(p[0], -3.2, 3.2), within(p[1] - 2.4, -2, 2)].map(v => +v.toFixed(2)) } : null),
      draw: s => { const p = [within(s.seen[0], -3.2, 3.2), within(s.seen[1], -2, 2)], b = near6(p)[0][0], at = ([x, y]) => [x, y + 2.4], t = THINGS6.find(q => q[0] === b); return [segs('l', [at(p), at([t[1], t[2]])], 'v', { w: 2.4 }), ...THINGS6.flatMap(([n, x, y]) => [dots('d' + n, [at([x, y])], n === b ? 'k' : 'q', { size: n === b ? 9 : 6 }), word('t' + n, x, y + 2.75, n, n === b ? 'k' : 'ink', { size: 14 })]), dots('p', [at(p)], 'v', { size: 9, grab: 'seen' }), tag('ax', 3.4, 0.05, 'alive →', { size: 13, align: 'right' }), tag('ay', -3.4, 4.75, '↑ large', { size: 13, align: 'left' })]; },
      rows: s => { const L = near6([within(s.seen[0], -3.2, 3.2), within(s.seen[1], -2, 2)]); return [['First guess', `<b>${L[0][0]}</b>`], ['Second guess', L[1][0]]]; },
      more: 'Real systems use a map with hundreds of directions, for example that of CLIP, which you will meet in chapter 13. Reading a brain well also needs hours of training data from <b>that one person</b> in a scanner. A model for one person hardly works for another without new training.',
      try: { say: 'move the point so that the first guess is a tree and the second a car.', show: { seen: [-0.05, 1.3] }, ok: s => { const L = near6(s.seen); return L[0][0] === 'tree' && L[1][0] === 'car'; }, won: 'On such a map, a wrong guess is often at least a near one.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Face or house?</h2><p>These 36 squares are places in somebody’s brain. Orange means active, blue means calm. The person looks at a <b>face</b> or at a <b>house</b>. Can you tell which? You get the answer each time, so you can learn. A small program learns from the very same examples.</p>
      <p><button id="face12" class="solid">Face</button> <button id="house12" class="solid">House</button></p>
      <div class="pick"><span>Noise</span><div id="noise12"><button data-k="1">Little</button><button data-k="2">Some</button><button data-k="3.2">A lot</button></div></div><p id="told12" aria-live="polite"></p><div id="score12"></div></div>
      <div><canvas id="vox12" style="aspect-ratio:1;max-width:440px;margin:auto" role="img" aria-label="Activity of 36 places in a brain"></canvas></div></div>`,
    mount() {
      const E = easel($('vox12')); let noise = 2, mean, x, y, seen, you, it, told, last = null;
      const g = () => Stat.gauss(Math.random), start = () => { mean = Sig.make(36, () => (Math.random() < 0.45 ? 0.8 * g() : 0)); seen = [[], []]; you = []; it = []; told = 'Just guess the first few times.'; last = null; next(); };
      const next = () => { y = +(Math.random() < 0.5); x = mean.map(m => (y ? m : -m) + noise * g()); }, program = () => { if (!seen[0].length || !seen[1].length) return +(Math.random() < 0.5); const c = seen.map(L => Sig.make(36, i => Stat.mean(L.map(v => v[i])))), w = V.sub(c[1], c[0]), mid = V.scale(0.5, V.add(c[0], c[1])); return +(V.dot(w, V.sub(x, mid)) > 0); };
      function draw() { const [W, H] = E.begin(); if (!W) return; const a = E.hue('k'), b = E.hue('q'), u = W / 6; x.forEach((v, i) => { E.c.globalAlpha = within(Math.abs(v) / 5, 0.04, 1); E.c.fillStyle = v > 0 ? a : b; E.c.fillRect((i % 6) * u + 2, Math.floor(i / 6) * u + 2, u - 4, u - 4); }); E.c.globalAlpha = 1; }
      const tell = () => { $('told12').textContent = told; for (const b of $('noise12').children) b.setAttribute('aria-pressed', +b.dataset.k === noise); const late = L => L.slice(-20), row = (t, L, col) => `<div class="row"><span>${t}</span><span class="bar"><b style="left:0;width:${L.length ? Stat.mean(L) * 100 : 0}%;background:var(--${col})"></b></span><span>${L.length ? pct(Stat.mean(L), 0) : ''}</span></div>`; $('score12').innerHTML = you.length ? `${row('You', late(you), 'v')}${row('Program', late(it), 'q')}<p><small>${you.length} pictures so far. The bars count the last 20.</small></p>` : ''; };
      const say = k => { const p = program(); you.push(+(k === y)); it.push(+(p === y)); seen[y].push(x); told = `It was a ${y ? 'face' : 'house'}. ${k === y ? 'You are right' : 'You missed it'}, the program ${p === y ? 'is right' : 'missed it'}${p === y && k !== y ? '.' : (p === y) === (k === y) ? ' too.' : '.'} Here is the next one.`; next(); tell(); draw(); };
      $('face12').onclick = () => say(1); $('house12').onclick = () => say(0); $('noise12').onclick = e => { const b = e.target.closest('button'); if (!b) return; noise = +b.dataset.k; start(); tell(); draw(); };
      start(); tell(); draw(); return draw;
    } },
  builder: {
    inputs: { X: { name: 'Features', cls: 'q', about: 'Two features of three pictures.', get: s => s.feat }, U: { name: 'Into the waist', cls: 'v', about: 'Squeezes two features into one channel.', get: s => M.T(s.down) }, W: { name: 'Out again', cls: 'k', about: 'Spreads the channel over three places in the brain.', get: s => s.up }, r: { name: 'Raw score', cls: 'q', about: 'How well the model predicts the recordings.', get: s => Learn.sigmoid(s.got) * 0.6 }, c: { name: 'Ceiling', cls: 'k', about: 'The best score anybody could reach.', get: () => 0.6 },
      G: { name: 'Features squared', cls: 'q', about: 'XᵀX: how the features go together.', get: s => { const A = M.mul(M.T(s.sq), s.sq); return A; } }, L: { name: 'Hold back', about: 'A little on the diagonal, λ · I.', get: () => [[0.5, 0], [0, 0.5]] }, b: { name: 'Features and brain', cls: 'k', about: 'XᵀY: how each feature goes together with the recording.', get: s => s.xy } },
    vary: ['feat', 'down', 'up', 'sq', 'xy', 'got'], blocks: ['matmul', 'divide', 'square', 'add', 'inverse'],
    tasks: [
      { name: 'A narrow waist', say: 'Send the features into the waist and out again.', goal: s => M.mul(M.mul(s.feat, M.T(s.down)), s.up), recipe: { z: ['matmul', 'X', 'U'], y: ['matmul', 'z', 'W'], o: ['out', 'y'] }, remove: ['z'], done: 'Three pictures, three places, but only one number per picture in between.' },
    ] },
  code: s => `import numpy as np

# made-up recordings: 40 features, 24 places in the brain, 5 real channels
rng = np.random.default_rng(42)
n, p, m, k = 400, 40, 24, 5
X = rng.normal(size=(n, p))
true = rng.normal(size=(p, k)) / np.sqrt(p) @ rng.normal(size=(k, m))
Y = X @ true + 2.2 * rng.normal(size=(n, m))
def score(A, B):
    return np.mean([np.corrcoef(a, b)[0, 1] for a, b in zip(A.T, B.T)])

# ridge regression: learn from 60 pictures, test on the rest
for lam in sorted({0.01, ${n2(10 ** within(s.small, -2, 4))}, 100, 10000}):
    W = np.linalg.solve(X[:60].T @ X[:60] + lam * np.eye(p), X[:60].T @ Y[:60])
    print("lambda %8.2f: known %.2f, new %.2f" % (lam, score(X[:60] @ W, Y[:60]), score(X[60:] @ W, Y[60:])))

# a narrow waist
W = np.linalg.solve(X[:200].T @ X[:200] + 10 * np.eye(p), X[:200].T @ Y[:200])
V = np.linalg.svd(X[:200] @ W, full_matrices=False)[2]
for waist in (1, 2, 3, 5, 8, 24):
    print("waist %2d: %.3f" % (waist, score(X[200:] @ W @ V[:waist].T @ V[:waist], Y[200:])))

# two maps with the same distances
def cka(A, B):
    A, B = A - A.mean(0), B - B.mean(0)
    return np.linalg.norm(B.T @ A) ** 2 / (np.linalg.norm(A.T @ A) * np.linalg.norm(B.T @ B))
A = rng.normal(size=(50, 8))
turn = np.linalg.qr(rng.normal(size=(8, 8)))[0]
print("turned and grown: CKA %.3f" % cka(A, 3.5 * A @ turn))
print("unrelated:        CKA %.3f" % cka(A, rng.normal(size=(50, 8))))`,
  about: '<p>The topics follow the original: recording tools, encoding models with ridge regression, the noise ceiling, bottleneck models, decoding, RSA, CKA, Procrustes and canonical correlation, and transport to a new context. The slow blood, the map of things, the painter who always paints, the cow on the grass, the face or house game and the block builder are additions. All recordings on this page are made up by the page itself.</p>',
});
}
