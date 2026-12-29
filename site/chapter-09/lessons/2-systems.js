{
const BENCH = { bare: true, r: 3.4, c: [0, 1.9] }, TOP = [-3.4, 3.4, 3.35, 1.05], LOW = [-3.4, 3.4, 0.75, 1.05], sin = Math.sin, best = a => a.reduce((b, v, i) => (v > a[b] ? i : b), 0);
// Step 1: how a room answers a single clap, one value every 60 milliseconds.
const ROOMS = { field: ['Open field', [1]], bath: ['Bathroom', Sig.make(14, i => 0.62 ** i)], church: ['Cathedral', Sig.make(14, i => 0.88 ** i)], canyon: ['Canyon', Sig.make(14, i => (i % 6 ? 0 : 0.6 ** (i / 6)))] }, room = k => Sig.make(14, i => ROOMS[k][1][i] || 0);
const BURST = (() => { const n = Sig.noise(500, 1, 4); return n.map((v, i) => v * Math.exp(-i / 70)); })(), inRoom = (dry, h, gap) => { const out = Array(dry.length + h.length * gap).fill(0); h.forEach((a, k) => { if (a) dry.forEach((v, i) => { out[i + k * gap] += a * v; }); }); return out; };
// Steps 2 and 3: two systems that follow the rules and two that break them.
const pad = (x, n = 12) => Sig.make(n, i => x[i] || 0), echo = x => x.map((v, n) => v + 0.6 * (x[n - 2] || 0)), clip = x => echo(x).map(v => Math.max(-1, Math.min(1, v))), tire = x => echo(x).map((v, n) => v * (1 - n * 0.075)), late = (x, k) => x.map((_, n) => x[n - k] || 0);
const ONE = pad([1, 0.6, 0, -0.5]), TWO = pad([0, 0.4, 0.9, 0.5, -0.3]);
const sums = s => { const f = s.box === 'clip' ? clip : echo, x = Sig.add(V.scale(s.a, ONE), V.scale(s.b, TWO)), y = f(x), z = Sig.add(V.scale(s.a, f(ONE)), V.scale(s.b, f(TWO))); return { x, y, z, gap: Math.max(...V.sub(y, z).map(Math.abs)) }; };
const shifts = s => { const f = s.box2 === 'tire' ? tire : echo, y = f(late(ONE, s.wait)), z = late(f(ONE), s.wait); return { x: late(ONE, s.wait), y, z, gap: Math.max(...V.sub(y, z).map(Math.abs)) }; };
const rings = (id, list, P, col) => dots(id, list.map((v, i) => slot(P, i, list.length, v)), col, { size: 9, hollow: true });
// Steps 4 to 6.
const TAIL = [1, 0.6, 0.3], built = (x, k) => pad(Sig.conv(x.map((v, i) => (i < k ? v : 0)), TAIL), 9), dragIn = (s, key, p) => { const [k, i] = key.split('.'); return k === 'src' ? { src: s.src.map((v, j) => (j === +i ? Math.max(-1.4, Math.min(1.4, Math.round((p[1] - TOP[2]) / TOP[3] * 10) / 10)) : v)) } : null; };
const LINE = [0.4, 0.9, 1.3, 0.2, -0.7, -0.2, 0.8, 0.3], WEIGH = [0.8, 0.5, 0.2], SLID = Sig.conv(LINE, WEIGH), HX = { h: [3, 2, 1], x: [1, 0, 2, 1] }, TOEP = Array.from({ length: 6 }, (_, i) => [0, 1, 2, 3].map(j => HX.h[i - j] || 0)), HY = M.mul(TOEP, HX.x);
const EDGE = { full: [L => 1 - L, 'every overlap'], same: [L => -Math.floor(L / 2), 'as long as the input'], valid: [() => 0, 'only where it fits'] }, fits = s => (s.edge === 'full' ? 7 + s.long - 1 : s.edge === 'same' ? 7 : 7 - s.long + 1);
const FIRST = [1, 0, 0.7], SECOND = [0.4, 0.4, 0.4], CHAIN = pad([1, 0.2, -0.8, 0.6], 10), chain = s => (s.order === 'a' ? [pad(Sig.conv(CHAIN, FIRST), 10), 'after the echo'] : s.order === 'b' ? [pad(Sig.conv(CHAIN, SECOND), 10), 'after the smoother'] : [pad(Sig.conv(FIRST, SECOND), 10), 'the combined answer to one clap']);
const loop = r => { let y = 0; return Sig.make(40, () => (y = 1 + r * y)); };
// Step 10: a jump in noise.
const JUMP = Sig.make(48, i => (i < 14 ? -0.6 : i < 34 ? 0.7 : 0)), ROUGH = Sig.add(JUMP, Sig.noise(48, 0.24, 9)), smooth = Stat.keep((kind, w) => ROUGH.map((_, n) => { const a = kind === 'past' ? n - w + 1 : n - (w - 1) / 2, v = []; for (let k = a; k < a + w; k++) v.push(ROUGH[Math.max(0, Math.min(47, k))]); return Stat.mean(v); }));
// Steps 11 to 13.
const chirp = n => Sig.make(n, i => { const u = i / n; return sin(TAU * (2 * u + 4 * u * u) * n / 40) * sin(Math.PI * u) ** 0.5; }), PULSE = chirp(40), WAIT = 118, SKY = Sig.add(Sig.make(200, i => PULSE[i - WAIT] || 0), Sig.noise(200, 0.75, 21)), SCORE = Sig.corr(SKY, PULSE), HIT = best(SCORE);
const HISS = Sig.noise(240, 1, 33), radar = Stat.keep((len, sd) => { const p = chirp(len), x = HISS.map((v, i) => sd * v + (p[i - 90] || 0)), y = Sig.corr(x, p), E = Sig.energy(p); return { x, y, E, db: Sig.db(E / sd ** 2), at: best(y) }; });
const HUM = (() => { const n = Sig.noise(180, 0.35, 12); return Sig.make(180, i => 0.8 * (sin(TAU * i / 23) + 0.7 * sin(TAU * 2 * i / 23 + 1) + 0.5 * sin(TAU * 3 * i / 23 + 2)) + n[i]); })(), LIKE = Sig.make(71, k => { const a = HUM.slice(0, 180 - k), b = HUM.slice(k); return V.dot(a, b) / (V.len(a) * V.len(b)); });

Kit.add({
  id: 'systems', tab: 'Echoes', title: 'What a room does to a sound',
  intro: 'Sing in a bathroom and then in a field: same voice, different sound. Anything that turns one signal into another is a system. One single clap is enough to know what many of them do.',
  state: { place: 'bath', heard: 0, box: 'echo', a: 1, b: 1, box2: 'echo', wait: 2, src: [1, 0, 0.6, -0.8, 0.4], parts: 5, pos: 3, row: 1, edge: 'full', long: 3, order: 'a', back: 0.6, look: 'past', wide: 5, lag: 20, len: 20, hiss: 1.4, per: 8, now: [1.2, -0.4, 0.8], h: [1, 0.6, 0.3], z: [0.5, 1, -1], T: [[1, 0, 0], [0.6, 1, 0], [0.3, 0.6, 1]], xn: 1.5, yn: 2, rr: 0.6 },
  steps: [
    { name: 'One clap', title: 'Clap once and listen', ...BENCH,
      text: 'Clap your hands once. The room answers with echoes that slowly die away. This answer to one single clap is called the <b>impulse response</b>. It is the fingerprint of the room. Press Play, change the room, and listen.',
      draw: s => { const h = room(s.place); return [zero('z1', TOP), zero('z2', LOW), title('t1', TOP, 4.75, 'your clap', { col: 'q' }), ...pins('x', room('field'), TOP, 'q', { size: 6 }), title('t2', LOW, 2.1, 'what you hear', { col: 'k' }), ...pins('y', h.map((v, i) => (i <= s.heard ? v : 0)), LOW, 'k', { size: 6 }), segs('now', [slot(LOW, s.heard, 14, -0.15), slot(LOW, s.heard, 14, -0.35)], 'v', { w: 4 }), tag('t3', 0, 0.02, 'steps of 0.06 seconds')]; },
      rows: s => [['Now', room(s.place)[s.heard], { max: 1, col: 'k' }]], worked: s => (s.place === 'field' ? 'In an open field nothing comes back.' : ''),
      more: 'The clap stands for the <b>unit impulse</b>: a signal that is 1 at a single moment and 0 at all others. It is written δ[n], and the answer to it is h[n]. Sound engineers really do this. They pop a balloon in a cathedral and record the echo. The rooms here are simple made-up ones.',
      controls: [{ type: 'choice', key: 'place', label: 'Room', options: Object.entries(ROOMS).map(([k, r]) => [k, r[0]]) }, { key: 'heard', label: 'Steps after the clap', min: 0, max: 13, step: 1 }, listen(s => Sig.play(inRoom(BURST, room(s.place), 960)))], sweep: { key: 'heard', path: [0, 13], ms: 5000, whole: true },
      try: { say: 'find a room in which the echo is still above 0.3 six steps after the clap.', show: { place: 'church', heard: 6 }, ok: s => room(s.place)[6] > 0.3, won: 'Large stone rooms keep a sound alive. The canyon sends it back in one piece.' } },
    { name: 'Rule one: adding', title: 'Two sounds do not disturb each other', ...BENCH,
      text: 'Two waves on a pond cross each other and simply add up. A system that works like this is <b>linear</b>. Test it: send both sounds in together (orange dots), or one by one and add the results (blue rings). The dots should sit <b>inside the rings</b>.',
      draw: s => { const R = sums(s), A = [-3.4, -0.3, 3.55, 0.5], B = [0.3, 3.4, 3.55, 0.5], C = [-3.4, 3.4, 0.9, 0.5]; return [zero('z1', A), zero('z2', B), zero('z3', C), title('t1', A, 4.75, 'sound A'), ...pins('a', V.scale(s.a, ONE), A, 'q', { size: 4 }), title('t2', B, 4.75, 'sound B'), ...pins('b', V.scale(s.b, TWO), B, 'v', { size: 4 }), title('t3', C, 2.35, 'result: together and one by one'), ...pins('y', R.y, C, 'k', { size: 5.5 }), rings('r', R.z, C, 'q')]; },
      rows: s => [['Largest difference', sums(s).gap, { max: 2, col: 'v' }]], worked: s => (s.box === 'echo' ? 'The echo passes the test for every setting.' : sums(s).gap < 0.01 ? 'Quiet sounds pass. Now make them louder.' : 'The speaker cannot go above 1 or below −1, so it cuts the peaks off.'),
      more: 'Linear means two things. Twice the input gives twice the output, and the output of a sum is the sum of the outputs. In symbols: H{a·x + b·z} = a·H{x} + b·H{z}. You met the same rule for matrices in <a href="../chapter-02/#linear-transformations">chapter 2</a>. A speaker turned up too far breaks it, and that is the crackling you hear.',
      controls: [{ type: 'choice', key: 'box', label: 'System', options: [['echo', 'Echo'], ['clip', 'Echo with a weak speaker']] }, { key: 'a', label: 'Loudness of A', min: 0, max: 2, step: 0.1 }, { key: 'b', label: 'Loudness of B', min: 0, max: 2, step: 0.1 }], sweep: { key: 'a', path: [0, 2], ms: 4000 },
      try: { say: 'find a setting in which the two ways differ by more than 0.5.', show: { box: 'clip', a: 2, b: 2 }, ok: s => sums(s).gap > 0.5, won: 'The two sounds got in each other’s way. This system is not linear.' } },
    { name: 'Rule two: time', title: 'The same tomorrow as today', ...BENCH,
      text: 'Clap five seconds later and you expect the same echo, five seconds later. A system like this is <b>time-invariant</b>. Test it: delay the sound first (orange dots), or delay the result (blue rings). They should agree again.',
      draw: s => { const R = shifts(s); return [zero('z1', TOP), zero('z2', LOW), title('t1', TOP, 4.75, 'the sound, sent later'), ...pins('x', R.x, TOP, 'q', { size: 5 }), title('t2', LOW, 2.35, 'result: delay before and delay after'), ...pins('y', R.y, LOW, 'k', { size: 5.5 }), rings('r', R.z, LOW, 'q')]; },
      rows: s => [['Largest difference', shifts(s).gap, { max: 1, col: 'v' }]], worked: s => (s.box2 === 'echo' ? 'A room does not change, so it passes.' : 'This device gets weaker with every step, so the moment matters.'),
      more: 'A system that follows both rules is called <b>LTI</b>, for linear and time-invariant. Rooms, cables, lenses and most filters are close to it. For these systems the answer to one clap tells you everything, and the next step shows why.',
      controls: [{ type: 'choice', key: 'box2', label: 'System', options: [['echo', 'Echo'], ['tire', 'Echo with a dying battery']] }, { key: 'wait', label: 'Delay', min: 0, max: 6, step: 1, show: x => `${x} steps` }], sweep: { key: 'wait', path: [0, 6], ms: 4000, whole: true },
      try: { say: 'find a system and a delay for which the two ways clearly differ, by more than 0.25.', show: { box2: 'tire', wait: 5 }, ok: s => shifts(s).gap > 0.25, won: 'The later the sound comes, the weaker the battery. Delay before is no longer delay after.' } },
    { name: 'Many claps', title: 'Every sound is a row of claps', ...BENCH, hint: 'Drag the blue dots.', drag: dragIn,
      text: 'Look at each sample as its own small clap. Each one starts <b>its own echo</b>, larger or smaller. Add up all the echoes and you have the output. Pink is the echo that was added last. This adding of shifted echoes is called <b>convolution</b>.',
      draw: s => { const y = built(s.src, s.parts), k = s.parts - 1, e = k < 0 ? [] : pad(Sig.conv(late(pad(s.src.map((v, i) => (i === k ? v : 0)), 5), 0), TAIL), 9); return [zero('z1', TOP), zero('z2', LOW), title('t1', TOP, 4.85, 'sound going in'), ...pins('x', s.src, TOP, 'q', { n: 9, size: 3 }), ...s.src.map((v, i) => dots('x' + i, [slot(TOP, i, 9, v)], 'q', { size: 6, alpha: i < s.parts ? 1 : 0.4, grab: 'src.' + i })), title('t2', LOW, 2.15, 'sum of the echoes'), ...pins('y', y, [LOW[0], LOW[1], LOW[2], 0.6], 'k', { size: 7, w: 4 }), dots('e', e.map((v, i) => slot([LOW[0], LOW[1], LOW[2], 0.6], i, 9, v)), 'v', { size: e.map(v => (v ? 4.5 : 0.01)) })]; },
      rows: s => [['Highest output', Math.max(...built(s.src, s.parts)), { max: 3, col: 'k', both: true }]], worked: `The echo of one clap here is ${TAIL.map(v => n2(v)).join(', ')}.`,
      more: 'In symbols: y[n] = Σ x[k] · h[n − k]. Sample number k starts an echo of height x[k], and at time n that echo is n − k steps old. This only works because of the two rules: linear, so echoes add up, and time-invariant, so every echo has the same shape.',
      controls: [{ key: 'parts', label: 'Claps used', min: 0, max: 5, step: 1 }], sweep: { key: 'parts', path: [0, 5], ms: 5000, whole: true },
      try: { say: 'drag the samples until the highest output is above 2.', show: { src: [1.2, 1.2, 1.2, 0, 0], parts: 5 }, ok: s => Math.max(...built(s.src, s.parts)) > 2, won: 'No sample is above 1.4, but their echoes pile up.' } },
    { name: 'Slide and add', title: 'The same sum, seen from the output', ...BENCH,
      text: 'Now ask the other way round: what makes up <b>one</b> output value? The newest sample counts in full, older ones less. So turn the echo <b>around</b>, lay it over the signal, multiply what lies on top of each other, and add. Then slide on.',
      draw: s => { const A = [-3.4, 3.4, 3.7, 0.62], B = [-3.4, 3.4, 2.25, 0.62], C = [-3.4, 3.4, 0.4, 0.62], x0 = slot(A, s.pos, 12)[0] - 0.26, x1 = slot(A, s.pos + 2, 12)[0] + 0.26; return [area('win', [[x0, 2.05], [x1, 2.05], [x1, 4.65], [x0, 4.65]], 'v', { alpha: 0.8, edge: false }), zero('z1', A), zero('z2', B), zero('z3', C), title('t1', A, 4.75, 'signal'), ...pins('x', LINE, A, 'q', { n: 12, from: 2, size: 5 }), title('t2', B, 2.95, 'echo, turned around'), ...pins('h', WEIGH.slice().reverse(), B, 'v', { n: 12, from: s.pos, size: 5 }), title('t3', C, 1.55, 'output'), ...pins('y', SLID.map((v, i) => (i <= s.pos ? v : 0)), C, 'k', { n: 12, from: 2, size: 5 })]; },
      rows: s => [['Output now', SLID[s.pos], { max: 2, col: 'k', both: true }]], worked: s => WEIGH.map((h, k) => [h, LINE[s.pos - k]]).filter(p => p[1] !== undefined).reverse().map(([h, x]) => `${n2(h)} × ${br(x)}`).join(' + ') + ` = ${n2(SLID[s.pos])}`,
      more: 'This is the same sliding window as in a <b>convolutional network</b> from <a href="../chapter-08/#convnets">chapter 8</a>. Those networks skip the turning around, because they learn the weights anyway and would only learn them in the other order.',
      controls: [{ key: 'pos', label: 'Position', min: 0, max: 9, step: 1, show: x => String(x + 1) }], sweep: { key: 'pos', path: [0, 9], ms: 8000, whole: true },
      try: { say: 'stop where the output is the largest.', show: { pos: best(SLID) }, ok: s => s.pos === best(SLID), won: 'There, the heavy weights lie on the largest samples.' } },
    { name: 'As a matrix', title: 'The whole thing is one matrix', mode: 'grid',
      text: 'Write the turned echo into each row, moved one place to the right every time. Now convolution is an ordinary <b>matrix times vector</b>. Follow any diagonal: the number stays the same. That is the rule “same tomorrow as today”, written as a matrix.',
      table: s => ({ w: 8.6, h: 7, items: [...sheet('H', TOEP, 0.1, 0.9, { name: 'shifted echoes', look: (i, j, v) => ({ tone: i === s.row ? 'v' : '', dim: !v && i !== s.row }) }), ...sheet('x', HX.x.map(v => [v]), 5, 1.9, { name: 'signal', look: () => ({ tone: 'q' }) }), note('eq', 6, 3.4, '=', { w: 1.2, h: 1 }), ...sheet('y', HY.map(v => [v]), 7.4, 0.9, { name: 'output', look: i => ({ tone: i === s.row ? 'k' : '', ring: i === s.row, text: i <= s.row ? n2(HY[i]) : '' }) })] }),
      rows: s => [['Row', String(s.row + 1)], ['Output', `<b>${HY[s.row]}</b>`]], worked: s => TOEP[s.row].map((v, j) => `${v} × ${HX.x[j]}`).join(' + ') + ` = ${HY[s.row]}`,
      more: 'A matrix with equal numbers along each diagonal is called a <b>Toeplitz matrix</b>. An input of 4 samples and an echo of 3 give 4 + 3 − 1 = 6 outputs, because the last echo has to ring out.',
      controls: [{ key: 'row', label: 'Row', min: 0, max: 5, step: 1, show: x => String(x + 1) }], sweep: { key: 'row', path: [0, 5], ms: 7000, whole: true },
      try: { say: 'find the row in which the output is 4.', show: { row: 4 }, ok: s => HY[s.row] === 4, won: 'Here the echo already starts to leave the signal behind.' } },
    { name: 'At the edges', extra: true, title: 'What happens at the ends?', ...BENCH,
      text: 'At the start and the end, the window hangs over the signal. There are three ways to deal with that. Each pink bar is one place where the window may stand, and each gives <b>one</b> output value.',
      draw: s => { const n = fits(s), first = EDGE[s.edge][0](s.long), u = 0.5, X = i => (i - 3.5) * u; return [...Sig.make(7, i => area('s' + i, [[X(i) + 0.03, 4.1], [X(i + 1) - 0.03, 4.1], [X(i + 1) - 0.03, 4.55], [X(i) + 0.03, 4.55]], 'q', { alpha: 2 })), segs('ed', [[X(0), 4.7], [X(0), -0.1], [X(7), 4.7], [X(7), -0.1]], 'q', { w: 1.4, alpha: 0.6 }), ...Sig.make(n, k => { const a = first + k, y = 3.7 - k * 0.33; return area('w' + k, [[X(a), y - 0.12], [X(a + s.long), y - 0.12], [X(a + s.long), y + 0.12], [X(a), y + 0.12]], 'v', { alpha: 2.2 }); }), tag('t', 0, 4.8, 'signal with 7 samples')]; },
      rows: s => [['Input', '7 samples'], ['Window', `${s.long} long`], ['Output', `<b>${fits(s)} samples</b>`]], worked: s => ({ full: `7 + ${s.long} − 1 = ${fits(s)}`, same: 'Always as long as the input.', valid: `7 − ${s.long} + 1 = ${fits(s)}` }[s.edge]),
      more: 'NumPy calls these modes <b>full</b>, <b>same</b> and <b>valid</b>. Outside the signal, zeros are used. Full keeps every last echo. Same is handy when input and output should line up. Valid never uses made-up values.',
      controls: [{ type: 'choice', key: 'edge', label: 'Allow', options: [['full', 'Every overlap'], ['same', 'Same length'], ['valid', 'Only a full fit']] }, { key: 'long', label: 'Window', min: 1, max: 5, step: 2 }],
      try: { say: 'get an output of exactly 3 samples.', show: { edge: 'valid', long: 5 }, ok: s => fits(s) === 3, won: 'A window of 5 fits into 7 samples at only 3 places.' } },
    { name: 'Two in a row', extra: true, title: 'Two filters make one', ...BENCH,
      text: 'Send a sound through an echo and then through a smoother. Now swap them. The end result is <b>the same</b>. You can even mix both into one combined filter beforehand and use that alone.',
      draw: s => { const [mid, name] = chain(s), y = pad(Sig.conv(Sig.conv(CHAIN, FIRST), SECOND), 10), P = [3.95, 2.1, 0.25].map(h => [-3.4, 3.4, h, 0.55]); return [...P.map((q, i) => zero('z' + i, q)), title('t0', P[0], 4.85, 'sound'), ...pins('x', CHAIN, P[0], 'q'), title('t1', P[1], 3.05, name), ...pins('m', mid, P[1], s.order === 'c' ? 'v' : 'soft'), title('t2', P[2], 1.2, 'end result', { col: 'k' }), ...pins('y', y, P[2], 'k', { size: 6 })]; },
      rows: () => [['End result', 'the same every time']], worked: 'Echo: 1, 0, 0.7. Smoother: 0.4, 0.4, 0.4.',
      more: 'Convolution behaves like multiplying numbers: the order does not matter, and you may group as you like. In symbols: (x ∗ h₁) ∗ h₂ = x ∗ (h₁ ∗ h₂). A long chain of effects can be replaced by a single one.',
      controls: [{ type: 'choice', key: 'order', label: 'Order', options: [['a', 'Echo first'], ['b', 'Smoother first'], ['c', 'Both in one']] }],
      try: { say: 'replace the two filters by a single one.', show: { order: 'c' }, ok: s => s.order === 'c', won: 'The pink values are the echo sent through the smoother.' } },
    { name: 'Feedback', title: 'When a system listens to itself', ...BENCH,
      text: 'Hold a microphone near its own speaker. Part of the output goes in again. Here the input is a steady 1, and a share of the <b>last output</b> is added each time. With a small share it settles. With a share of 1 or more it grows without end.',
      draw: s => { const P = [-3.4, 3.4, 0.2, 0.42], y = loop(s.back), end = s.back < 0.99 ? 1 / (1 - s.back) : null; return [zero('z', P), ...[0, 2, 4, 6, 8, 10].map(v => tag('n' + v, -3.6, 0.2 + v * 0.42, String(v), { size: 12, align: 'right' })), wave('in', Sig.make(40, () => 1), P, 'q', { w: 2 }), path('goal', [inPane(P, 0, Math.min(10.5, end ?? 10.5)), inPane(P, 1, Math.min(10.5, end ?? 10.5))], 'v', { w: 2, dash: [6, 6], alpha: end && end < 10.4 ? 1 : 0.012 }), wave('y', y.map(v => Math.min(10.8, v)), P, 'k', { w: 3.6 }), dots('d', y.map((v, i) => inPane(P, i / 39, Math.min(10.8, v))), 'k', { size: y.map(v => (v > 10.8 ? 0.01 : 3.5)) }), title('t', P, -0.2, 'input: always 1', { col: 'q' })]; },
      rows: s => [['After 40 steps', n2(loop(s.back).at(-1), 1)], ['Settles at', s.back < 0.99 ? `<b>${n2(1 / (1 - s.back))}</b>` : '<b>never</b>']], worked: s => (s.back < 0.99 ? `1 ÷ (1 − ${n2(s.back)}) = ${n2(1 / (1 - s.back))}` : s.back > 1.01 ? 'It runs away faster and faster.' : 'It climbs by 1 at every step, for ever.'),
      more: 'The answer of this system to a single clap is 1, r, r², r³ and so on. If r is below 1, these numbers add up to 1 ÷ (1 − r). A system is <b>stable</b> if every input that stays within limits gives an output that stays within limits. For an LTI system this holds exactly when the sizes of its impulse response add up to a finite number.',
      controls: [{ key: 'back', label: 'Share fed back', min: 0.3, max: 1.1, step: 0.05 }], sweep: { key: 'back', path: [0.3, 1.1], ms: 6000 },
      try: { say: 'let the output settle at 4.', show: { back: 0.75 }, ok: s => Math.abs(s.back - 0.75) < 0.01, won: 'Three quarters go round again each time.' } },
    { name: 'No peeking', title: 'You cannot hear the future', ...BENCH,
      text: 'Smooth a noisy signal by averaging neighbours. A live device only has the <b>past</b>, so its answer comes late. With a finished recording you may also look <b>ahead</b>, and the delay is gone. The pink window shows what goes into one value.',
      draw: s => { const P = [-3.4, 3.4, 2.1, 1.5], n = 22, a = s.look === 'past' ? n - s.wide + 1 : n - (s.wide - 1) / 2, X = i => P[0] + (P[1] - P[0]) * i / 47; return [area('win', [[X(a - 0.4), 0.4], [X(a + s.wide - 0.6), 0.4], [X(a + s.wide - 0.6), 4], [X(a - 0.4), 4]], 'v', { alpha: 1 }), zero('z', P), wave('t', JUMP, P, 'soft', { w: 1.8, dash: [5, 5] }), dots('d', ROUGH.map((v, i) => inPane(P, i / 47, v)), 'q', { size: 3.5, alpha: 0.75 }), wave('y', smooth(s.look, s.wide), P, 'k', { w: 3.8 }), dots('m', [inPane(P, n / 47, smooth(s.look, s.wide)[n])], 'v', { size: 7 }), tag('tw', X(n), 4.25, 'now', { col: 'v' })]; },
      rows: s => [['Values averaged', String(s.wide)], ['Delay', `${s.look === 'past' ? (s.wide - 1) / 2 : 0} steps`], ['Error', Sig.rms(V.sub(smooth(s.look, s.wide), JUMP)), { max: 0.5, col: 'k' }]], worked: 'Blue dots: measured. Dashed: the truth.',
      more: 'A system that never uses future values is called <b>causal</b>. Its impulse response is zero before the clap. Hearing aids and autopilots have to be causal. A program that cleans up an old recording does not.',
      controls: [{ type: 'choice', key: 'look', label: 'Use', options: [['past', 'Only the past'], ['both', 'Past and future']] }, { key: 'wide', label: 'Values', min: 1, max: 13, step: 2 }], sweep: { key: 'wide', path: [1, 13], ms: 5000, whole: 2 },
      try: { say: 'average at least 5 values without any delay.', show: { look: 'both', wide: 5 }, ok: s => s.look === 'both' && s.wide >= 5, won: 'That is allowed for a recording, but not on a live phone call.' } },
    { name: 'Find the echo', title: 'Find a faint echo in noise', ...BENCH, hint: 'Drag the pulse along.',
      text: 'A radar sends out a known pulse and waits for its echo. In the noise you can hardly see it. So slide the <b>known pulse</b> along the recording, multiply and add. Where the two match, the score jumps up. This is <b>cross-correlation</b>.',
      draw: s => { const P = [-3.4, 3.4, 3.2, 0.42], Q = [-3.4, 3.4, 0.6, 0.075], X = i => P[0] + (P[1] - P[0]) * i / 199; return [title('t1', P, 4.75, 'recording, and the pulse you look for'), zero('z', P), wave('r', SKY, P, 'q', { w: 1.6, alpha: 0.7 }), path('p', PULSE.map((v, i) => [X(i + s.lag), 3.2 + 0.9 * v]), 'v', { w: 3.4 }), dots('g', [[X(s.lag + 20), 3.2]], 'v', { size: 7, grab: 'lag' }), title('t2', Q, 2.3, 'score', { col: 'k' }), zero('z2', Q), path('sc', span(0, s.lag, 200).map(u => { const i = Math.floor(u), f = u - i; return [X(u + 20), 0.6 + 0.075 * (SCORE[i] + ((SCORE[i + 1] ?? SCORE[i]) - SCORE[i]) * f)]; }), 'k', { w: 2.6 }), dots('sd', [[X(s.lag + 20), 0.6 + 0.075 * SCORE[s.lag]]], 'k', { size: 6 })]; },
      rows: s => [['Pulse starts at', String(s.lag)], ['Score', SCORE[s.lag], { max: 25, col: 'k', both: true }]],
      more: 'The score at each place is a <b>dot product</b> between the pulse and the piece of the recording below it. Divide by the lengths of both and you get the cosine similarity from <a href="../chapter-01/#products">chapter 1</a>, always between −1 and 1. Then a loud noise cannot win just by being loud. Unlike convolution, nothing is turned around here.',
      controls: [{ key: 'lag', label: 'Place of the pulse', min: 0, max: 160, step: 1, drag: p => (p[0] + 3.4) / 6.8 * 199 - 20 }], sweep: { key: 'lag', path: [0, 160], ms: 9000, whole: true },
      try: { say: 'press Play, then go back to the place with the highest score.', show: { lag: HIT }, ok: s => Math.abs(s.lag - HIT) <= 1, won: 'The echo was hidden there. The time it took tells the radar how far away the plane is.' } },
    { name: 'Longer pulses', title: 'Why long pulses win', ...BENCH,
      text: 'All values of a hidden pulse add up <b>in step</b>. The noise has random signs, so most of it cancels. The longer the pulse, the clearer it stands out. Turn up the noise until the radar gets it wrong, then help it with a longer pulse.',
      draw: s => { const R = radar(s.len, s.hiss), P = [-3.4, 3.4, 3.35, 0.9 / Math.max(...R.x.map(Math.abs))], Q = [-3.4, 3.4, 0.7, 1.15 / Math.max(...R.y.map(Math.abs))], X = i => P[0] + (P[1] - P[0]) * i / 239; return [area('w', [[X(90), 2.35], [X(90 + s.len), 2.35], [X(90 + s.len), 4.4], [X(90), 4.4]], 'v', { alpha: 0.9 }), zero('z', P), title('t1', P, 4.75, 'recording. The echo is in the pink part'), wave('x', R.x, P, 'q', { w: 1.5 }), title('t2', Q, 2.05, 'score at every place'), zero('z2', Q), path('y', R.y.map((v, i) => [X(i), Q[2] + v * Q[3]]), 'k', { w: 2.4 }), segs('at', [[X(90), -0.35], [X(90), -0.6]], 'v', { w: 3 }), dots('b', [[X(R.at), Q[2] + R.y[R.at] * Q[3]]], 'ink', { size: 7, hollow: true })]; },
      rows: s => { const R = radar(s.len, s.hiss); return [['Pulse over noise', R.db, { max: 25, col: 'k', both: true }], ['Found the echo', Math.abs(R.at - 90) <= 1 ? '<b>yes</b>' : '<b>no</b>']]; }, worked: s => { const R = radar(s.len, s.hiss); return `Energy ${n2(R.E, 1)} ÷ noise power ${n2(s.hiss ** 2)}, in decibels.`; },
      more: 'This is the <b>matched filter</b>. Sliding a known pulse over a signal is the same as a filter whose impulse response is the pulse <b>played backwards</b>. In even, random noise no other linear filter gives a better ratio of peak to noise. The ratio is the energy of the pulse divided by the noise power. Its shape does not matter. The same idea finds GPS satellites and gravitational waves.',
      controls: [{ key: 'len', label: 'Pulse length', min: 10, max: 120, step: 5 }, { key: 'hiss', label: 'Noise', min: 0.2, max: 2, step: 0.1 }], sweep: { key: 'hiss', path: [0.2, 2], ms: 5000 },
      try: { say: 'with noise of 1.5 or more, still find the echo in the right place.', show: { len: 110, hiss: 1.6 }, ok: s => s.hiss >= 1.5 && Math.abs(radar(s.len, s.hiss).at - 90) <= 1, won: 'More length means more energy, even if the pulse is no louder.' } },
    { name: 'Own rhythm', title: 'Compare a sound with itself', ...BENCH,
      text: 'How high is a voice? Shift a copy of the sound (pink) against the original (blue) and score how alike they are. After exactly <b>one period</b>, they match again. That shift is the length of one wave, and it gives you the pitch.',
      draw: s => { const P = [-3.4, 3.4, 3.4, 0.5], Q = [-3.4, 3.4, 0.7, 1.1], X = i => P[0] + (P[1] - P[0]) * i / 109; return [zero('z', P), wave('x', HUM.slice(0, 110), P, 'q', { w: 2.2 }), path('c', HUM.slice(s.per, s.per + 110).map((v, i) => [X(i), 3.4 + 0.5 * v]), 'v', { w: 2.2, alpha: 0.85 }), title('t', Q, 2.2, 'how alike'), zero('z2', Q), wave('l', LIKE, Q, 'soft', { w: 2 }), dots('d', [inPane(Q, s.per / 70, LIKE[s.per])], 'k', { size: 8, grab: 'per' }), ...marks('m', Q, -0.45, 0, 70, [0, 10, 20, 30, 40, 50, 60, 70])]; },
      hint: 'Drag the orange dot.', rows: s => [['Shift', `${s.per} samples`], ['How alike', LIKE[s.per], { max: 1, col: 'k', both: true }]],
      more: 'This is <b>autocorrelation</b>. At a shift of 0 it is always 1, because the sound is compared with itself. The first tall peak after that marks the period. It works even with a lot of noise, so it is used to find the pitch of a voice, the beat of a heart and the seasons in climate data. The voice here is made of three waves and some noise.',
      controls: [{ key: 'per', label: 'Shift', min: 0, max: 70, step: 1, drag: p => (p[0] + 3.4) / 6.8 * 70 }, listen(() => Sig.play(t => sin(TAU * 174 * t) + 0.7 * sin(TAU * 348 * t + 1) + 0.5 * sin(TAU * 522 * t + 2), { secs: 0.9 }))], sweep: { key: 'per', path: [0, 70], ms: 7000, whole: true },
      try: { say: 'find the period: the first shift above 5 at which the two match best.', show: { per: 23 }, ok: s => Math.abs(s.per - 23) <= 1, won: 'With 4,000 samples per second, 23 samples per wave are about 174 Hz.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Build a room and listen to it</h2><p>Each bar is one echo. Its place says how late it comes, its height how loud it is. Drag the bars up and down, or start from a ready room. Then play a sound in it.</p>
      <div class="pick"><span>Start from</span><div id="room9"><button data-k="field">Open field</button><button data-k="bath">Bathroom</button><button data-k="church">Cathedral</button><button data-k="canyon">Canyon</button></div></div>
      <div class="pick"><span>Sound</span><div id="src9"><button data-k="clap">Clap</button><button data-k="tune">Melody</button><button data-k="drum">Drum</button></div></div>
      <p id="say9" aria-live="polite"></p><p><button id="wet9" class="solid">Listen in the room</button> <button id="dry9">Without the room</button></p></div>
      <canvas id="bars9" style="aspect-ratio:1.45;cursor:ns-resize;touch-action:none" role="img" aria-label="Bars for the echoes of your room. Drag them up or down"></canvas></div>`,
    mount() {
      const N = 24, RATE = 12000, GAP = 480, E = easel($('bars9')), KIND = { field: () => 0, bath: i => 0.72 * 0.7 ** i, church: i => 0.62 * 0.92 ** i * (0.75 + 0.25 * Math.cos(i * 2.4)), canyon: i => (i % 8 === 7 ? 0.8 * 0.62 ** ((i - 7) / 8) : 0) };
      const SOUND = { clap: () => BURST.slice(), tune: () => Sig.make(RATE * 1.2, i => { const t = i / RATE, k = Math.floor(t / 0.3), u = t % 0.3; return sin(TAU * [392, 330, 392, 523][k] * u) * Math.exp(-9 * u) * Math.min(1, u * 200) * 0.8; }), drum: () => Sig.make(RATE * 0.9, i => { const u = (i / RATE) % 0.45; return sin(TAU * (60 * u + 6 * (1 - Math.exp(-u * 30)))) * Math.exp(-14 * u); }) };
      let kind = 'bath', what = 'clap', B = Sig.make(N, KIND.bath), held = false, hue = null;
      const colours = () => { hue = Object.fromEntries(['q', 'k', 'soft', 'bg', 'ink'].map(n => [n, E.hue(n)])); };
      function draw() {
        const [W, H] = E.begin(); if (!W) return; E.c.fillStyle = hue.bg; E.c.fillRect(0, 0, W, H); const w = W / (N + 1), top = 14, base = H - 30, h = base - top;
        E.c.fillStyle = hue.q; E.c.fillRect(w * 0.18, top, w * 0.64, h); E.c.fillStyle = hue.k; B.forEach((v, i) => E.c.fillRect((i + 1.18) * w, base - Math.max(2, v * h), w * 0.64, Math.max(2, v * h)));
        E.text('sound', 4, H - 12, hue.q); E.text('echoes, up to one second later', W - 6, H - 12, hue.soft, 'right');
        $('room9').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); $('src9').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === what));
        const last = B.reduce((m, v, i) => (v > 0.1 ? i + 1 : m), 0), all = B.reduce((a, b) => a + b, 0); $('say9').textContent = last ? `The last clear echo comes after ${n2(last * 0.04)} seconds. ${all > 6 ? 'So many loud echoes turn a melody into mush.' : ''}` : 'No echoes. This is what an open field sounds like.';
      }
      const put = e => { const [x, y] = E.at(e), H = E.c.canvas.clientHeight, i = Math.floor(x * (N + 1)) - 1; if (i < 0 || i >= N) return; B[i] = Math.max(0, Math.min(1, (H - 30 - y * H) / (H - 44))); if (B[i] < 0.02) B[i] = 0; kind = ''; draw(); }, pad = $('bars9');
      pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); held = true; put(e); }; pad.onpointermove = e => { if (held) put(e); }; pad.onpointerup = pad.onpointercancel = () => { held = false; };
      $('room9').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.k; B = Sig.make(N, KIND[kind]); draw(); } }; $('src9').onclick = e => { const b = e.target.closest('button'); if (b) { what = b.dataset.k; draw(); } };
      $('dry9').onclick = () => Sig.play(SOUND[what](), { rate: RATE }); $('wet9').onclick = () => Sig.play(inRoom(SOUND[what](), [1, ...B], GAP), { rate: RATE });
      colours(); draw(); return () => { colours(); draw(); };
    } },
  builder: {
    inputs: { x: { name: 'Input now', cls: 'q', about: 'The newest input value.', get: s => s.xn }, y: { name: 'Last output', cls: 'k', about: 'What the system gave one step ago.', get: s => s.yn }, r: { name: 'Share', cls: 'v', about: 'The share of the output that is fed back.', get: s => s.rr }, a: { name: 'Sound A', cls: 'q', about: 'Three samples of a sound.', get: s => s.now }, b: { name: 'Sound B', cls: 'v', about: 'Three samples of another sound.', get: s => s.z }, T: { name: 'Echo matrix', cls: 'k', about: 'The shifted echoes 1, 0.6, 0.3 as a matrix.', get: s => s.T } },
    vary: ['now', 'z', 'T', 'xn', 'yn', 'rr'], blocks: ['add', 'times', 'matmul', 'dot', 'length', 'divide'],
    tasks: [
      { name: 'Feedback', say: 'Compute the next output: input now + share × last output.', goal: s => s.xn + s.rr * s.yn, recipe: { m: ['times', 'r', 'y'], z: ['add', 'x', 'm'], o: ['out', 'z'] }, remove: ['m'], done: 'Send the result back in as the last output and you have the loop from step 9.' },
      { name: 'Adding up', say: 'Send both sounds through the echo one by one, then add the results.', goal: s => M.mul(s.T, V.add(s.now, s.z)), recipe: { p: ['matmul', 'T', 'a'], q: ['matmul', 'T', 'b'], z: ['add', 'p', 'q'], o: ['out', 'z'] }, remove: ['q'], unplug: ['p>z'], must: { ok: u => u.filter(t => t === 'matmul').length === 2, say: 'Right, but you added first. Now do it the other way: one matrix block for each sound, then add.' }, done: 'Adding first and sending the sum through once gives the same. That is what linear means.' },
      { name: 'How alike', say: 'Score two sounds from −1 to 1: their dot product divided by one length, then by the other.', goal: s => V.cos(s.now, s.z), recipe: { d: ['dot', 'a', 'b'], p: ['length', 'a'], m: ['divide', 'd', 'p'], q: ['length', 'b'], z: ['divide', 'm', 'q'], o: ['out', 'z'] }, remove: ['m'], done: 'Loudness is out of the game. Only the shape counts now.' },
    ] },
  code: s => `import numpy as np

# convolution: every sample starts its own echo
x, h = np.array(${py(s.src)}), np.array(${py(TAIL)})
y = np.zeros(len(x) + len(h) - 1)
for k, v in enumerate(x):
    y[k:k + len(h)] += v * h
print(y.round(3), np.allclose(y, np.convolve(x, h)))

# the same as a matrix with equal numbers on each diagonal
T = np.array([[h[i - j] if 0 <= i - j < len(h) else 0 for j in range(len(x))]
              for i in range(len(y))])
print("matrix gives the same:", np.allclose(T @ x, y))

# lengths at the edges
for mode in ("full", "same", "valid"):
    print(mode, len(np.convolve(np.ones(7), np.ones(${s.long}), mode)))

# feedback: y = 1 + share * last y
out = 0
for _ in range(200):
    out = 1 + ${n2(s.back)} * out
print("after 200 steps %.3f" % out)

# find a known pulse in noise
rng = np.random.default_rng(1)
u = np.arange(${s.len}) / ${s.len}
pulse = np.sin(2 * np.pi * (2 * u + 4 * u**2) * ${s.len} / 40) * np.sqrt(np.sin(np.pi * u))
sky = ${s.hiss} * rng.normal(size=240)
sky[90:90 + len(pulse)] += pulse
score = np.correlate(sky, pulse, "valid")
print("echo at 90, best score at", score.argmax(), "(they differ? try a longer pulse or less noise)")
print("pulse over noise %.1f dB" % (10 * np.log10(np.sum(pulse**2) / ${s.hiss}**2)))`,
  about: '<p>Linear and time-invariant systems, the impulse response, convolution seen from both sides, the Toeplitz matrix, the three edge modes, stability, causality, cross-correlation, the matched filter and autocorrelation follow the original. The rooms you can listen to, the two systems that break the rules, the room builder and the block builder are additions. The rooms, the radar pulse and the voice are made up.</p>',
});
}
