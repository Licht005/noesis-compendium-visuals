// Runs every step of chapter 9 and checks the signal methods behind it against answers worked out by hand or in another way.
const A = require('assert'), { V, Stat, Sig, lessons } = require('./lessons.js')('chapter-09');
const near = (a, b, e = 1e-9, m) => A(Math.abs(a - b) <= e, `${m || ''} ${a} is not ${b}`), nearAll = (a, b, e, m) => { A.strictEqual(a.length, b.length, m); a.forEach((x, i) => near(x, b[i], e, m)); }, R = Stat.rng(5), noise = n => Sig.make(n, () => 2 * R() - 1), TAU = 2 * Math.PI;

// The transform: the fast way against the direct sum, there and back, energy, and lengths that are no power of two.
for (const n of [1, 2, 8, 15, 32, 60]) { const x = noise(n), X = Sig.dft(x); for (let k = 0; k < n; k++) { let a = 0, b = 0; x.forEach((v, t) => { a += v * Math.cos(TAU * k * t / n); b -= v * Math.sin(TAU * k * t / n); }); near(X.re[k], a, 1e-9); near(X.im[k], b, 1e-9); } nearAll(Sig.back(X).re, x, 1e-12); near((Sig.energy(X.re) + Sig.energy(X.im)) / n, Sig.energy(x), 1e-9); }
{ const x = Sig.make(32, i => 0.7 * Math.sin(TAU * 5 * i / 32) + 0.2), h = Sig.heights(x); near(h[5], 0.7); near(h[0], 0.2); near(h[4], 0); nearAll(Sig.shape(x, k => +(k === 0)), Array(32).fill(0.2), 1e-12); }
// Convolution: by hand, through the spectrum, and as the answer of a filter.
nearAll(Sig.conv([1, 2, 3], [1, 1]), [1, 3, 5, 3], 0); { const x = noise(10), h = noise(4), p = v => Sig.make(16, i => v[i] || 0), X = Sig.dft(p(x)), H = Sig.dft(p(h)); nearAll(Sig.back({ re: X.re.map((v, k) => v * H.re[k] - X.im[k] * H.im[k]), im: X.re.map((v, k) => v * H.im[k] + X.im[k] * H.re[k]) }).re.slice(0, 13), Sig.conv(x, h), 1e-12); nearAll(Sig.run(h, [1], x), Sig.conv(x, h).slice(0, 10), 1e-12); }
nearAll(Sig.corr([0, 1, 2, 0], [1, 2]), [2, 5, 2], 0); near(Sig.db(100), 20); near(Sig.snr([1, 1], [1.1, 0.9]), 20);

// Filters: the formula for the response against a long run with a real sine wave.
{ const { b, a } = Sig.butter(0.1); near(Sig.gain(b, a, 0), 1); near(Sig.gain(b, a, 0.1), Math.SQRT1_2); near(Sig.gain(b, a, 0.5), 0, 1e-12); for (const f of [0.03, 0.1, 0.23]) { const y = Sig.run(b, a, Sig.make(900, i => Math.sin(TAU * f * i))); near(Math.max(...y.slice(500).map(Math.abs)), Sig.gain(b, a, f), 0.01); } }
near(Sig.gain(Sig.pair([Math.cos(1), Math.sin(1)]), [1], 1 / TAU), 0, 1e-12); near(Sig.sinc(21, 0.1).reduce((s, v) => s + v, 0), 1); { const h = Sig.sinc(31, 0.1); nearAll(h, h.slice().reverse(), 1e-15); }

// Pieces of sound: there and back for several windows and steps. Haar: there and back, and the energy stays. The partner of a cosine is a sine.
{ const x = noise(256); for (const [n, hop, w] of [[32, 8, 'hann'], [32, 16, 'hann'], [64, 16, 'hamming'], [16, 16, 'box']]) nearAll(Sig.istft(Sig.stft(x, n, hop, w), n, hop, 240, w), x.slice(0, 240), 1e-9, `${w} ${hop}`); for (const l of [1, 3, 8]) { const h = Sig.haar(x, l); nearAll(Sig.unhaar(h), x, 1e-12); near(Sig.energy(h.a) + h.D.reduce((s, d) => s + Sig.energy(d), 0), Sig.energy(x), 1e-9); } }
nearAll(Sig.partner(Sig.make(32, i => Math.cos(TAU * 3 * i / 32))), Sig.make(32, i => Math.sin(TAU * 3 * i / 32)), 1e-12); near(Sig.morlet(Sig.make(400, i => 0.8 * Math.cos(TAU * i / 20)), 1 / 20, 8)[200], 0.8, 0.01);
// The adaptive filter finds an unknown echo, and rounding follows the 6 dB per bit rule.
{ const x = noise(3000), h = [0.5, -0.3, 0.2], d = Sig.conv(x, h).slice(0, 3000), { W } = Sig.lms(x, d, 4, 0.5); nearAll(W.at(-1), [...h, 0], 1e-4); }
for (const bits of [4, 8, 10]) { const x = Sig.make(5000, i => 0.999 * Math.sin(i * 0.7371)); near(Sig.snr(x, x.map(v => Sig.round(v, bits))), 6.02 * bits + 1.76, 0.7, 'rounding'); } for (const x of [-1, -0.2, 0, 0.01, 0.7]) near(Sig.stretch(Sig.squash(x)), x, 1e-12);

// What the lessons claim, read from their own rows.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), rows = (id, name, s) => { const l = L[id], p = l.steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return Object.fromEntries(p.rows({ ...l.state, ...s }).map(r => [r[0], r[1]])); };
near(rows('fourier', 'Same note out', { f: 8 })['Height left'], 0, 1e-12); near(rows('fourier', 'Wind it up', { probe: 3 }).Pull, 0.3, 1e-6); near(rows('fourier', 'Wind it up', { probe: 5 }).Pull, 0.2, 1e-6);
near(rows('fourier', 'Shortcut', { room: '32' })['Largest difference'], 0, 1e-12); A(rows('fourier', 'Shortcut', { room: '20' })['Largest difference'] > 0.1);
A.deepStrictEqual([0, 1, 2, 3, 4, 5, 6].filter(j => /yes/.test(rows('fourier', 'Noisy spectra', { cutj: j })['Both stand out?'])), [2]);
near(rows('time', 'Lost order', { tune: 'down' })['Difference to "Up"'], 0, 1e-9); for (const wide of [0.5, 1, 2.2]) A.strictEqual(rows('time', 'The limit', { form: 'bell', wide }).Multiplied, '<b>0.0796</b>');
near(rows('time', 'Dust off', { way: 'haar', force: 0 })['Error now'], rows('time', 'Dust off', {})['Error before'], 1e-12); { const lowest = way => Math.min(...Sig.make(21, i => rows('time', 'Dust off', { way, force: i / 20 })['Error now'])); A(lowest('haar') < 0.1 && lowest('avg') > 0.14); }
// The eraser takes the beep away and leaves the tune.
{ const r = rows('time', 'Rub it out', { rub: [0.52, 1300] }); A(r['Beep left'] < 0.01 && r['Music lost'] < 0.01); }
near(rows('filters', 'In step', { who: 'fir' })['Delay near the edge'].replace(/ .*/, ''), 15, 1e-9); A(rows('filters', 'It learns', { speed: 'mid' })['Noise left at the end'] < 0.1); for (const speed of ['slow', 'fast']) A(rows('filters', 'It learns', { speed })['Noise left at the end'] > 0.6);
for (const hiss of [0.4, 1, 3]) { const step = L.filters.steps.find(p => p.name === 'The best gain'), g = step.controls[1].run({ hiss }).g, best = rows('filters', 'The best gain', { hiss, g }); near(best['Error now'], best['Lowest possible'], 1e-4); for (let i = 0; i < 8; i++) for (const d of [-0.05, 0.05]) A(rows('filters', 'The best gain', { hiss, g: g.map((v, j) => v + (j === i ? d : 0)) })['Error now'] > best['Lowest possible']); }
console.log('ok, signal methods');
