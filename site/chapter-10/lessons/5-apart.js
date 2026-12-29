{
const hear = x => Sig.play(x), db = v => `${n2(v, 1)} dB`;
// Two people talking at the same time, both equally loud.
const evenly = x => V.scale(0.09 / Sig.rms(x), x), LOW = evenly(Aud.say([['a', 0.22], ['_', 0.06], ['m'], ['i', 0.26], ['_', 0.1]], { pitch: 110 })), HIGH = evenly(Aud.say([['_', 0.08], ['o', 0.24], ['s', 0.12], ['u', 0.29]], { pitch: 230, size: 1.15 })).slice(0, LOW.length), SIZE = Math.min(LOW.length, HIGH.length), ONE = LOW.slice(0, SIZE), TWO = HIGH.slice(0, SIZE), BOTH = V.add(ONE, TWO);
// Step 1: 40 ms of both voices and their sum.
const AT1 = 3300, LONG1 = 640, mixed1 = Stat.keep(v => ONE.map((a, i) => a + v * TWO[i])), PANES1 = [[-3.4, 3.4, 4.1, 0.55], [-3.4, 3.4, 2.6, 0.55], [-3.4, 3.4, 0.95, 0.75]];
// Step 2: which voice owns each field of the sound picture, and what is left after a mask.
const cut2 = Stat.keep(kind => { const [a, b, x] = [ONE, TWO, BOTH].map(Aud.split); return x.map((X, m) => { const p = Aud.sizes(a[m]).map(v => v * v), q = Aud.sizes(b[m]).map(v => v * v), k = p.map((v, i) => (kind === 'none' ? 1 : kind === 'hard' ? +(v > q[i]) : v / (v + q[i] + 1e-12))); return { k, re: X.re.map((v, i) => v * k[i]), im: X.im.map((v, i) => v * k[i]), own: p.map((v, i) => [v, q[i]]) }; }); }), kept2 = Stat.keep(kind => Aud.join(cut2(kind), SIZE)), film2 = Stat.keep(kind => { const C = cut2(kind), rows = 64, g = i => (rows - 1 - i) * 1.6 + 1, val = (i, f) => C.map(X => f(X.own[Math.round(g(i))], X.k[Math.round(g(i))])), top = Math.max(...C.flatMap(X => X.own.slice(0, 104).map(([p, q]) => p + q))), light = v => within(1 + Math.log10(v / top + 1e-12) / 4, 0, 1); return { a: Sig.make(rows, i => val(i, ([p, q], k) => (p > q ? light(p) * k : 0))), b: Sig.make(rows, i => val(i, ([p, q], k) => (q >= p ? light(q) * k : 0))) }; }), PAGE2 = [-3.4, 3.4, 0.6, 4.4];
// Step 3: two microphones with different mixtures, made round, and the turn that separates them.
const MICS3 = [ONE.map((v, i) => v + 0.6 * TWO[i]), ONE.map((v, i) => 0.5 * v + TWO[i])], ROUND3 = Aud.round2(MICS3), pair3 = Stat.keep(d => { const y = Aud.turned(ROUND3.z, d * Math.PI / 180), a = Aud.sdr(y[0], ONE), b = Aud.sdr(y[1], ONE); return { y, one: a > b ? 0 : 1, a: Math.max(a, b), b: a > b ? Aud.sdr(y[1], TWO) : Aud.sdr(y[0], TWO) }; }), odd3 = Stat.keep(d => Aud.unbell(ROUND3.z, d * Math.PI / 180)), ODD3 = Sig.make(91, odd3), TOP3 = Math.max(...ODD3), BEST3 = ODD3.indexOf(TOP3);
// Step 4: three instruments as spectra (columns of W) and when they play (rows of H).
const W4 = [[0, 0, 0.2], [0, 0.3, 0], [0, 0, 0.5], [0.3, 0, 0], [0, 0.6, 0], [0, 0, 0.3], [0.5, 0, 0], [0, 0.4, 0.8], [0, 1, 0], [1, 0, 0.2], [0.7, 0.2, 0], [0.4, 0, 0]], H4 = ['100010001000100010001000', '001111000000111100001111', '000000110011000011000011'].map(r => [...r].map(Number)), SOUND4 = M.mul(W4, H4), runs4 = Stat.keep(p => Aud.nmf(SOUND4, p, 60, 4)), FULL4 = Math.sqrt(SOUND4.flat().reduce((t, v) => t + v * v, 0)), now4 = s => runs4(+s.parts)[Math.round(within(s.rounds, 0, 60))], tidy4 = L => { const m = Math.max(1e-9, ...L); return L.map(v => v / m); };
// Step 5: the pattern of a row of microphones, six centimetres apart, seen from above. Straight ahead is up.
const polar = (id, f, col, more) => path(id, span(-90, 90, 180).map(d => [3.2 * f(d) * Math.sin(d * Math.PI / 180), 0.7 + 3.2 * f(d) * Math.cos(d * Math.PI / 180)]), col, { w: 3.4, ...more }), place = (d, r = 3.5) => [r * Math.sin(d * Math.PI / 180), 0.7 + r * Math.cos(d * Math.PI / 180)], yard = [path('half', span(-90, 90, 60).map(d => place(d, 3.2)), 'soft', { w: 1.2 }), path('base', [[-3.2, 0.7], [3.2, 0.7]], 'soft', { w: 1.2 })], beam5 = (s, d) => Aud.beam(Math.round(within(s.mics, 1, 8)), 0.06, s.tone, s.aim, d);
// Step 6: four microphones at 1500 Hz. The careful way finds weights that keep the friend and leave as little noise as possible.
const steer6 = d => Sig.make(4, i => { const p = TAU * 1500 * 0.06 * i * Math.sin(d * Math.PI / 180) / 343; return [Math.cos(p), Math.sin(p)]; }), inner = (a, b) => a.reduce(([x, y], [p, q], i) => [x + p * b[i][0] + q * b[i][1], y + p * b[i][1] - q * b[i][0]], [0, 0]), weights6 = Stat.keep((way, from) => { const f = steer6(20), n = steer6(from); if (way === 'plain') return f.map(v => V.scale(1 / 4, v)); const e = 0.02, h = inner(n, f), k = 1 / (e + 4), R = f.map((v, i) => [v[0] - k * (n[i][0] * h[0] - n[i][1] * h[1]), v[1] - k * (n[i][0] * h[1] + n[i][1] * h[0])]), g = inner(f, R)[0]; return R.map(v => V.scale(1 / g, v)); }), gain6 = (s, d) => V.len(inner(weights6(s.way, Math.round(s.noise)), steer6(d)));
// Step 7: how far each output of a network is from each true voice.
const FAR7 = [[8, 1, 9], [7, 9, 2], [1, 8, 6]], NAMES7 = ['Ann', 'Ben', 'Eve'], sum7 = o => [...o].reduce((t, c, i) => t + FAR7[i][+c], 0), full7 = o => new Set(o).size === 3 && !o.includes('-'), fill7 = o => (/^[-012]{3}$/.test(o) ? o : '---');
// Step 8: a true sound and a guess, each with just two samples, as arrows.
const REAL8 = [2, 0.4], split8 = s => { const k = V.dot(s.guess, REAL8) / V.dot(REAL8, REAL8), hit = V.scale(k, REAL8); return { hit, miss: V.sub(s.guess, hit), db: Aud.sdr(s.guess, REAL8) }; };

Kit.add({
  id: 'apart', tab: 'Pull sounds apart', title: 'Pull mixed sounds apart',
  intro: 'At a party you can follow one friend while everybody talks. For a machine this is one of the hardest jobs with sound, because a microphone only gets the sum. In this lesson you pull voices apart with masks, with several microphones and with silence made to order.',
  state: { second: 1, mask: 'none', turn: 0, parts: '1', rounds: 0, mics: 2, aim: 0, tone: 1000, noise: -5, way: 'plain', order: '', guess: [2.2, 1.6], freq: 1000, late: 100, freeze: 'no', learn: 0.2, sub: 0, floor: 0, chunk: 100, mix: [[2, 1], [1, 3]], heard: [5, 5], g: [2, 1], real: [2, 0], w: [1, -1], echo: [2, 1], miss: 3 },
  steps: [
    { name: 'Only the sum', title: 'What the microphone gets', ...DESK,
      text: 'Two people speak. Their waves <b>add up</b> in the air, and the microphone gets only the sum at the bottom. If I tell you that two numbers add up to 5, you cannot say which two. For sound it is the same, 16,000 times per second. So a program needs to <b>know</b> something about voices.',
      draw: s => { const cut = x => x.slice(AT1, AT1 + LONG1), m = 3.2 * 0.09, f = (x, k) => cut(x).map(v => within(v / m * k, -1.25, 1.25)); return [...PANES1.map((P, i) => zero('z' + i, P)), wave('a', f(ONE, 1), PANES1[0], 'q', { w: 2.4 }), wave('b', f(V.scale(s.second, TWO), 1), PANES1[1], 'k', { w: 2.4 }), wave('c', f(mixed1(s.second), 0.55), PANES1[2], 'v', { w: 2.6 }), tag('ta', -3.4, 4.85, 'first voice', { col: 'q', align: 'left' }), tag('tb', -3.4, 3.35, 'second voice', { col: 'k', align: 'left' }), tag('tc', -3.4, 1.85, 'what the microphone gets', { col: 'v', align: 'left' })]; },
      rows: s => [['First voice in the mix', db(Aud.sdr(mixed1(s.second), ONE))]], worked: '0 dB: as much wanted as unwanted sound. Every 10 dB more means ten times less of the unwanted.',
      more: 'As a formula: x(t) = s₁(t) + s₂(t) + noise. One equation and several unknowns. There are two ways out. Either you learn from many recordings what voices look like, or you use more than one microphone. This is called the <b>cocktail party problem</b>.',
      controls: [{ key: 'second', label: 'Second voice', min: 0, max: 2, step: 0.05, show: x => `${n2(x * 100, 0)}%` }, listen(() => hear(ONE), 'First'), listen(() => hear(TWO), 'Second'), listen(s => hear(mixed1(s.second)), 'Together')], sweep: { key: 'second', path: [2, 0.6], ms: 4000 },
      try: { say: 'make the second voice so quiet that the first one reaches at least 12 dB.', show: { second: 0.2 }, ok: s => Aud.sdr(mixed1(s.second), ONE) >= 12, won: 'Easy with a slider. The microphone has no slider for each person.' } },
    { name: 'Cover the other voice', title: 'Paint over what you do not want', ...DESK,
      text: 'In the sound picture the voices hardly <b>overlap</b>. Most fields belong clearly to one person: blue to the first, orange to the second. So we keep the blue fields, cover the others and turn the picture back into sound. A soft mask keeps a <b>share</b> of each field. Listen to all three.',
      draw: s => { const F = film2(s.mask); return [heat('a', F.a, PAGE2, 'q'), heat('b', F.b, PAGE2, 'k'), rim('r', PAGE2), tag('t', 0, 0.3, 'low notes at the bottom, up to about 3200 Hz', { size: 13 })]; },
      rows: s => [['First voice', db(Aud.sdr(kept2(s.mask), ONE))]], worked: 'This mask is cheating: it was made with the separate voices. Real programs have to guess it.',
      more: 'The hard mask is 1 where the first voice is stronger and 0 elsewhere. The soft one is S₁² ÷ (S₁² + S₂²). These <b>ideal masks</b> show how well a mask can work at best. A network such as Conv-TasNet guesses the mask from the mixture. It does not even use this picture, it learns its own.',
      controls: [{ type: 'choice', key: 'mask', label: 'Mask', options: [['none', 'None'], ['hard', 'Hard'], ['soft', 'Soft']] }, listen(s => hear(kept2(s.mask)))],
      try: { say: 'pick the mask with the best score.', show: { mask: kept2('soft') && Aud.sdr(kept2('soft'), ONE) >= Aud.sdr(kept2('hard'), ONE) ? 'soft' : 'hard' }, ok: s => s.mask !== 'none' && ['hard', 'soft'].every(k => Aud.sdr(kept2(s.mask), ONE) >= Aud.sdr(kept2(k), ONE)), won: 'From about 0 dB to a clear voice, just by covering fields.' } },
    { name: 'Two microphones', title: 'Turn the cloud', ...DESK, c: [0, 1.6],
      text: 'Now there are two microphones, and each hears another mixture. Each dot is one moment: right is the first microphone, up is the second, already stretched so that the cloud is round. One <b>voice</b> alone would lie on a line. Turn the two lines until they run along the <b>arms</b> of the cloud.',
      draw: s => { const a = s.turn * Math.PI / 180, z = ROUND3.z, C = [0, 2.6], P = [-3.4, 3.4, -0.75, 0.75], u = [Math.cos(a), Math.sin(a)], v = [-Math.sin(a), Math.cos(a)], line = d => [V.sub(C, V.scale(2, d)), V.add(C, V.scale(2, d))]; return [dots('d', Sig.make(420, i => { const k = Math.floor((i + 0.5) * SIZE / 420); return [C[0] + within(z[0][k], -3.6, 3.6) * 0.55, C[1] + within(z[1][k], -3.6, 3.6) * 0.55]; }), 'soft', { size: 2.6, alpha: 0.6 }), path('u', line(u), 'q', { w: 3.6 }), path('v', line(v), 'k', { w: 3.6 }), zero('zz', P), path('o', span(0, 90, 90).map((d, i) => inPane(P, d / 90, ODD3[i] / TOP3)), 'v', { w: 3 }), dots('p', [inPane(P, s.turn / 90, odd3(Math.round(s.turn)) / TOP3)], 'v', { size: 7 }), tag('t', -3.4, 0.25, 'how far from a bell curve', { size: 13, col: 'v', align: 'left' })]; },
      rows: s => { const p = pair3(Math.round(s.turn)); return [['First voice', db(p.a)], ['Second voice', db(p.b)]]; },
      more: 'This is <b>independent component analysis</b>. Mixtures look more like a bell curve than single voices do (<a href="../chapter-05/">chapter 5</a>). So we turn until both outputs look as <b>little</b> like a bell curve as possible. The pink curve measures that, and it knows nothing about the true voices. In a real room with echoes one turn is not enough.',
      controls: [{ key: 'turn', label: 'Turn', min: 0, max: 90, step: 1, show: x => `${x}°` }, listen(s => { const p = pair3(Math.round(s.turn)); hear(V.scale(0.09, p.y[p.one])); }, 'First output'), listen(s => { const p = pair3(Math.round(s.turn)); hear(V.scale(0.09, p.y[1 - p.one])); }, 'Second output')], sweep: { key: 'turn', path: [0, 90], ms: 7000, whole: true },
      try: { say: 'go to the top of the pink curve.', show: { turn: BEST3 }, ok: s => odd3(Math.round(s.turn)) > 0.995 * TOP3, won: 'Both voices are nearly clean, and nobody told the program what a voice is.' } },
    { name: 'A list of parts', title: 'Which sounds, and when?', ...DESK,
      text: 'A drum, a flute and a bell play together (blue). The program looks for a few <b>parts</b>: each part is a sound (left) and a list of when it plays (top). Nothing may be <b>negative</b>, because you cannot take away sound that was never there. Start with a random guess and improve it round by round.',
      draw: s => { const { W, H } = now4(s), p = W[0].length, G = [-1.7, 3.4, 0.4, 3], Q = M.mul(W, H), m = Math.max(...SOUND4.flat()); return [heat('g', Q.map(r => r.map(v => within(v / m, 0, 1))), G, 'q'), rim('r', G), ...Sig.make(3, i => { const on = i < p, col = ['k', 'v', 'ink'][i], w = on ? tidy4(W.map(r => r[i])) : W.map(() => 0), h = on ? tidy4(H[i]) : H[0].map(() => 0); return [heat('w' + i, w.map(v => [v]), [-3.4 + i * 0.55, -3.4 + i * 0.55 + 0.42, 0.4, 3], col), rim('rw' + i, [-3.4 + i * 0.55, -3.4 + i * 0.55 + 0.42, 0.4, 3], 'soft', { alpha: on ? 1 : 0.2 }), heat('h' + i, [h], [-1.7, 3.4, 3.2 + i * 0.5, 3.6 + i * 0.5], col), rim('rh' + i, [-1.7, 3.4, 3.2 + i * 0.5, 3.6 + i * 0.5], 'soft', { alpha: on ? 1 : 0.2 })]; }).flat(), tag('a', -2.65, 0.12, 'sounds', { size: 13 }), tag('b', 3.4, 4.85, 'when they play', { size: 13, align: 'right' }), tag('c', 0.85, 0.12, 'sounds times when, added up', { size: 13 })]; },
      rows: s => [['Still wrong', now4(s).err / FULL4 * 100, { max: 100, col: 'k' }]], worked: 'In percent, compared with the real recording.',
      more: 'This is <b>non-negative matrix factorisation</b>, V ≈ W · H, known from <a href="../chapter-02/">chapter 2</a>. The usual rule multiplies each number by a factor, so nothing can fall below zero, and the error never grows. To take a voice out of noise, one first learns the parts of each alone.',
      controls: [{ type: 'choice', key: 'parts', label: 'Parts', options: [['1', '1'], ['2', '2'], ['3', '3']] }, { key: 'rounds', label: 'Rounds', min: 0, max: 60, step: 1 }], sweep: { key: 'rounds', path: [0, 60], ms: 6000, whole: true },
      try: { say: 'bring the mistake below 5 percent.', show: { parts: '3', rounds: 60 }, ok: s => now4(s).err / FULL4 < 0.05, won: 'It found the three instruments, although nobody said what they sound like.' } },
    { name: 'Aim the microphones', title: 'Listen in one direction', ...DESK, c: [0, 2], r: 3.7, hint: 'Drag the pink dot to aim.',
      text: 'A row of microphones, seen from above. A sound from the side reaches one microphone <b>later</b> than the next. If we delay the recordings so that your <b>friend</b> (blue, at 30°) lines up and add them, your friend gets loud. Sounds from elsewhere arrive out of step and partly cancel. The curve shows how loud each direction is.',
      draw: s => { const m = Math.round(within(s.mics, 1, 8)); return [...yard, polar('b', d => beam5(s, d), 'v'), dots('f', [place(30)], 'q', { size: 9 }), dots('n', [place(-35)], 'k', { size: 9 }), tag('tf', ...place(30, 3.95), 'friend', { col: 'q', size: 15 }), tag('tn', ...place(-35, 3.95), 'noise', { col: 'k', size: 15 }), dots('m', Sig.make(m, i => [(i - (m - 1) / 2) * 0.24, 0.7]), 'ink', { size: 4.5 }), segs('l', [[0, 0.7], place(s.aim, 3.2)], 'v', { w: 1.4, dash: [5, 5] }), dots('a', [place(s.aim, 3.2)], 'v', { size: 7, grab: 'aim' })]; },
      rows: s => [['Friend', beam5(s, 30) * 100, { max: 100, col: 'q' }], ['Noise', beam5(s, -35) * 100, { max: 100, col: 'k' }]], worked: 'In percent of the loudness with one microphone.',
      more: 'This is <b>delay and sum</b>. For microphones d metres apart the delay is d · sin θ ÷ 343 seconds. Low tones have long waves, so a short row can hardly aim them. If the microphones are farther apart than half a wave, <b>false</b> beams appear in wrong directions. Raise the tone to see it.',
      controls: [{ key: 'aim', label: 'Aim', min: -90, max: 90, step: 1, show: x => `${x}°`, drag: p => Math.atan2(p[0], Math.max(0, p[1] - 0.7)) * 180 / Math.PI }, { key: 'mics', label: 'Microphones', min: 1, max: 8, step: 1 }, { key: 'tone', label: 'Tone', min: 200, max: 6000, step: 100, show: x => `${many(x)} Hz` }], sweep: { key: 'aim', path: [-90, 90], ms: 7000, whole: true },
      try: { say: 'hear your friend at 95% or more, and the noise below 20%.', show: { aim: 30, mics: 8, tone: 1500 }, ok: s => beam5(s, 30) >= 0.95 && beam5(s, -35) < 0.2, won: 'No microphone moved. Only the delays changed.' } },
    { name: 'A blind spot', extra: true, title: 'Point the silence, not the sound', ...DESK, c: [0, 2], r: 3.7, hint: 'Drag the orange noise.',
      text: 'With few microphones the beam is wide. But we can do something smarter than aiming at the friend. We can choose the weights so that the <b>noise</b> falls into a hole of the pattern. Drag the noise around and compare both ways. The careful way moves its <b>blind spot</b> along with it.',
      drag: (s, key, p) => (key === 'hum' ? { noise: Math.round(within(Math.atan2(p[0], Math.max(0, p[1] - 0.7)) * 180 / Math.PI, -85, 85)) } : null),
      draw: s => [...yard, polar('b', d => Math.min(1.25, gain6(s, d)), 'v'), dots('f', [place(20)], 'q', { size: 9 }), tag('tf', ...place(20, 3.95), 'friend', { col: 'q', size: 15 }), segs('l', [[0, 0.7], place(s.noise, 3.2)], 'k', { w: 1.4, dash: [5, 5] }), dots('n', [place(s.noise)], 'k', { size: 9, grab: 'hum' }), dots('m', Sig.make(4, i => [(i - 1.5) * 0.24, 0.7]), 'ink', { size: 4.5 })],
      rows: s => [['Friend', gain6(s, 20) * 100, { max: 100, col: 'q' }], ['Noise', gain6(s, s.noise) * 100, { max: 100, col: 'k' }]], worked: 'In percent.',
      more: 'The name is <b>MVDR</b>, minimum variance distortionless response: as little power as possible, while the friend stays at exactly 100%. The solution is w = Φ⁻¹d ÷ (dᴴΦ⁻¹d), where Φ describes the noise at the microphones and d the delays of the friend. If noise and friend stand close together, the price is high: other directions get loud.',
      controls: [{ type: 'choice', key: 'way', label: 'Weights', options: [['plain', 'Only aim'], ['smart', 'Careful']] }, { key: 'noise', label: 'Noise from', min: -85, max: 85, step: 1, show: x => `${x}°` }],
      try: { say: 'put the noise within 30° of your friend and still keep it below 5%.', show: { way: 'smart', noise: 45 }, ok: s => Math.abs(s.noise - 20) <= 30 && gain6(s, s.noise) < 0.05, won: 'The friend stays at 100%, and the noise sits in the hole.' } },
    { name: 'Names do not matter', title: 'Which output is which person?', mode: 'grid', hint: 'Tap one box in each row.',
      text: 'A network with three outputs separated three voices well. But it put them in <b>another order</b> than our answer sheet. Counting that as a mistake would be unfair. So we try every way to pair outputs with people and take the <b>smallest</b> total. The numbers say how far apart they are.',
      table: s => { const o = fill7(s.order); return { w: 8, h: 4.9, items: [...NAMES7.map((n, j) => note('n' + j, 2.3 + j * 1.9, 0, n, { w: 1.8, h: 0.8, tone: 'q' })), ...FAR7.flatMap((r, i) => [note('o' + i, 0, 0.95 + i * 1.3, `output ${i + 1}`, { w: 2.1, h: 1.15 }), ...r.map((v, j) => ({ id: `c${i}${j}`, i, j, x: 2.3 + j * 1.9, y: 0.95 + i * 1.3, w: 1.8, h: 1.15, text: String(v), tap: true, tone: o[i] === String(j) ? 'k' : '', ring: o[i] === String(j), say: `Output ${i + 1} is ${NAMES7[j]}, distance ${v}` }))])] }; },
      tap: (s, c) => (c.i === undefined ? null : { order: [...fill7(s.order)].map((v, i) => (i === c.i ? String(c.j) : v === String(c.j) ? '-' : v)).join('') }),
      rows: s => { const o = fill7(s.order); return [['Your total', full7(o) ? `<b>${sum7(o)}</b>` : 'choose three'], ['Same order as the sheet', String(sum7('012'))]]; }, worked: 'Each person can be used only once.',
      more: 'This is <b>permutation invariant training</b>. With 2 voices there are 2 ways, with 3 there are 6, with 10 already 3,628,800. For many voices a clever method finds the best pairs without trying all of them. The same idea is used for people who talk at the same time in lesson 4, and to match boxes with objects in <a href="../chapter-08/">chapter 8</a>.',
      controls: [{ type: 'button', label: 'Clear', run: () => ({ order: '---' }) }],
      try: { say: 'find the pairs with the smallest total.', show: { order: '120' }, ok: s => fill7(s.order) === '120', won: 'Only 4 in place of 23. The network did a good job after all.' } },
    { name: 'A fair score', title: 'How clean is it?', ...DESK, c: [0.6, 0.5], r: 2.6, limit: 3, hint: 'Drag the orange arrow.',
      text: 'How do we measure how good a separated voice is? Think of a sound as an arrow. Blue is the true sound, orange the guess. We split the guess into a part <b>along</b> the true sound and a part <b>across</b> it. Only the part across is a mistake. If the guess is just quieter, nothing is wrong.',
      draw: s => { const { hit } = split8(s), u = V.unit(REAL8); return [path('l', [V.scale(-4, u), V.scale(4, u)], 'soft', { w: 1.2, dash: [5, 5] }), arrow('t', [0, 0], REAL8, 'q', '', { w: 4 }), arrow('g', [0, 0], s.guess, 'k', '', { w: 4, grab: 'guess' }), path('m', [hit, s.guess], 'v', { w: 4 }), dots('h', [hit], 'v', { size: 5 }), dots('o', [[0, 0]], 'soft', { size: 5 })]; },
      rows: s => { const p = split8(s); return [['Along the true sound', n2(V.len(p.hit))], ['Across it', n2(V.len(p.miss))], ['Score', `<b>${db(p.db)}</b>`]]; }, worked: 'The score compares the two lengths, squared, in decibels.',
      more: 'The score is the <b>SI-SDR</b>: 10 · log₁₀(|along|² ÷ |across|²). "SI" stands for scale invariant, the loudness does not count. On a well-known test with two mixed speakers, good systems improve it by more than 20 dB. A high score does not always mean it sounds pleasant, so people still listen as well.',
      try: { say: 'reach 20 dB with an orange arrow shorter than 1.', show: { guess: [0.8, 0.15] }, ok: s => V.len(s.guess) < 1 && V.len(s.guess) > 0.05 && split8(s).db >= 20, won: 'Quiet but clean. The direction is what counts.' } },
  ],
  lab: { html: '', mount() {} },
  builder: {
    inputs: { A: { name: 'Mixing', cls: 'k', about: 'How loud each of two sounds arrives at each of two microphones. One row for each microphone.', get: s => s.mix.map((r, i) => r.map((v, j) => (i === j ? 2 + Math.abs(v) : v / 2))) }, x: { name: 'Microphones', cls: 'q', about: 'One sample from both microphones.', get: s => s.heard },
      g: { name: 'Guess', cls: 'k', about: 'The sound a program gives back.', get: s => s.g }, t: { name: 'True sound', cls: 'q', about: 'The sound we wanted.', get: s => s.real.map((v, i) => (i ? v : Math.abs(v) + 1)) },
      w: { name: 'Filter', cls: 'k', about: 'What the phone knows about the echo so far.', get: s => s.w }, u: { name: 'Last samples', cls: 'q', about: 'The last samples from the loudspeaker.', get: s => s.echo }, k: { name: 'Step', cls: 'v', about: 'Learning rate times the mistake just made.', get: s => 0.1 * s.miss } },
    vary: ['mix', 'heard', 'g', 'real', 'w', 'echo', 'miss'], blocks: ['inverse', 'matmul', 'dot', 'divide', 'scale', 'add'],
    tasks: [
      { name: 'Undo the mixing', say: 'If you know how two sounds were mixed, turn the table around and apply it to the microphones.', goal: s => { const A = s.mix.map((r, i) => r.map((v, j) => (i === j ? 2 + Math.abs(v) : v / 2))); return M.mul(M.inv(A), s.heard.map(v => [v])).map(r => r[0]); }, recipe: { t: ['inverse', 'A'], y: ['matmul', 't', 'x'], o: ['out', 'y'] }, remove: ['t'], done: 'Two microphones, two sounds, two equations. The hard part is to find the table.' },
      { name: 'The true part', say: 'Find the part of the guess that points along the true sound: dot product, divided by the energy of the true sound, times the true sound.', goal: s => { const t = s.real.map((v, i) => (i ? v : Math.abs(v) + 1)); return V.scale(V.dot(s.g, t) / V.dot(t, t), t); }, recipe: { p: ['dot', 'g', 't'], e: ['dot', 't', 't'], c: ['divide', 'p', 'e'], y: ['scale', 'c', 't'], o: ['out', 'y'] }, remove: ['c'], done: 'Everything else in the guess is a mistake. The score compares the two.' },
      { name: 'Learn the echo', say: 'Correct the filter: add the last samples, scaled with the step.', goal: s => V.add(s.w, V.scale(0.1 * s.miss, s.echo)), recipe: { v: ['scale', 'k', 'u'], y: ['add', 'w', 'v'], o: ['out', 'y'] }, remove: ['v'], done: 'One such step for every sample, thousands per second.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(1)

def score(guess, real):                      # in decibels, loudness does not count
    part = (guess @ real) / (real @ real) * real
    return 10 * np.log10((part @ part) / ((guess - part) @ (guess - part)))

# two sounds, two microphones
n = 5000
S = np.stack([np.sign(np.sin(np.arange(n) * 0.031)), rng.uniform(-1, 1, n)])
A = np.array([[1, 0.6], [0.5, 1]])
X = A @ S
print("microphone 1 against sound 1: %.1f dB" % score(X[0], S[0]))

# make the cloud round, then try all turns and keep the least bell-shaped one
X = X - X.mean(1, keepdims=True)
val, vec = np.linalg.eigh(X @ X.T / n)
Z = np.diag(val ** -0.5) @ vec.T @ X
def turned(a):
    return np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) @ Z
angles = np.radians(np.arange(90))
best = max(angles, key=lambda a: abs((turned(a) ** 4).mean(1) - 3).sum())
Y = turned(best)
print("best turn %d degrees" % round(np.degrees(best)))
for y in Y:
    print("output: %.1f dB" % max(score(y, S[0]), score(y, S[1])))

# a row of microphones, aimed by delays
m, gap, f, aim = ${Math.round(s.mics)}, 0.06, ${Math.round(s.tone)}, ${Math.round(s.aim)}
for source in [-60, -30, 0, 30, 60]:
    d = 2 * np.pi * f * gap * (np.sin(np.radians(source)) - np.sin(np.radians(aim))) / 343
    print("from %4d degrees: %.2f" % (source, abs(np.exp(1j * d * np.arange(m)).mean())))`,
  about: '<p>The order follows the original: the party problem, masks, independent component analysis, non-negative factorisation, beamforming, permutation invariant training, the SI-SDR score, active noise cancellation, echo cancellation and speech enhancement. The examples, the pictures, the room in the experiment and the block builder are additions. Where a real program needs a trained network, the page uses the true voices instead and says so.</p>',
});
}
