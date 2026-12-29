// Checks the audio and speech chapter: every step of its lessons, the sound tools behind them, and what the lessons claim.
const A = require('assert'), { V, M, Stat, Sig, Aud, Lang, lessons } = require('./lessons.js')('chapter-10');
const near = (a, b, e = 1e-9, m = '') => A(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), nearAll = (a, b, e, m) => { A.strictEqual(a.length, b.length); a.forEach((v, i) => near(v, b[i], e, m)); }, TAU = 2 * Math.PI, r = Stat.rng(5), noise = n => Array.from({ length: n }, () => Stat.gauss(r));

// The ruler of the ear, the buckets, the cosine transform and the fast spectra.
for (const f of [0, 60, 440, 1000, 7999]) near(Aud.hz(Aud.mel(f)), f, 1e-8); near(Aud.mel(1000), 1000, 0.05);
{ const n = 20, B = Aud.bank(n, 512, 16000, 0, 8000), lo = Aud.corners(0, n, 0, 8000)[1], hi = Aud.corners(n - 1, n, 0, 8000)[1]; for (let k = 0; k <= 256; k++) { const f = k * 31.25, t = B.reduce((s, w) => s + w[k], 0); if (f >= lo && f <= hi) near(t, 1, 1e-9, 'buckets at ' + f); } }
{ const x = noise(40), c = Aud.dct(x); nearAll(Aud.undct(c, 40), x, 1e-9); near(V.dot(c, c), V.dot(x, x), 1e-9); near(Aud.dct(Array(40).fill(3)).slice(1).reduce((s, v) => s + Math.abs(v), 0), 0, 1e-9); }
{ const x = noise(256), a = x.slice(), b = Array(256).fill(0), X = Sig.dft(x); Aud.fft(a, b); nearAll(a, X.re, 1e-9); nearAll(b, X.im, 1e-9); }
{ const x = noise(3000); nearAll(Aud.join(Aud.split(x), 3000), x, 1e-9); } nearAll(Aud.lift([1, 1, 2], 0.5).slice(1), [0.5, 1.5], 1e-12); A.strictEqual(Aud.pieces(16000, 400, 160), 98);
{ const x = noise(300), R = Aud.self(x, 20); for (const k of [0, 7, 20]) near(R[k], x.slice(k).reduce((s, v, i) => s + v * x[i], 0), 1e-9); }

// The computed voice has the pitch that was asked for, stays in range, and its spectrum follows the throat.
for (const pitch of [100, 160, 240]) { const x = Aud.say([['e', 0.3]], { pitch }); near(Aud.pitchOf(x.slice(1600, 3200)), pitch, 0.02 * pitch, 'pitch'); A(Math.max(...x.map(Math.abs)) < 1); }
for (const k of Object.keys(Aud.SOUNDS)) for (const pitch of [80, 300]) A(Aud.say([['a', 0.1], [k], ['i', 0.1]], { pitch, size: 1.35 }).every(v => Number.isFinite(v) && Math.abs(v) < 1.2), 'sound ' + k);
for (const t of ['', '!?', 'xylophone queen', 'aaaa', '<b>']) A(Aud.spell(t).every(k => k === '_' || Aud.SOUNDS[k]), t); A.strictEqual(Aud.spell('sheep').join(' '), 'S i p');
near(Aud.crossings(Sig.make(16000, i => Math.sin(TAU * 400 * (i + 0.3) / 16000))) * 16000, 800, 2);

// Reading text from chances: the forward sum against trying all ways, and the best cut against trying all cuts.
{ const abc = '-ab', all = n => (n ? all(n - 1).flatMap(w => [...abc].map(c => w + c)) : ['']); for (const T of [2, 4, 5]) { const P = Sig.make(T, () => { const v = [r(), r(), r()], t = v.reduce((a, b) => a + b); return v.map(x => x / t); }), chance = w => [...w].reduce((p, c, t) => p * P[t][abc.indexOf(c)], 1); for (const word of ['a', 'ab', 'aa', 'aba']) { const W = all(T).filter(w => Aud.tidy(w) === word); near(Aud.ways(P, abc, word).total, W.reduce((s, w) => s + chance(w), 0), 1e-12); near(Aud.ways(P, abc, word, true).total, Math.max(0, ...W.map(chance)), 1e-12); A.strictEqual(Aud.count(word, T), W.length); } } }
{ const S = Sig.make(9, () => noise(3)); let best = -Infinity; for (let a = 1; a < 8; a++) for (let b = a + 1; b < 9; b++) best = Math.max(best, S.reduce((s, q, t) => s + q[t < a ? 0 : t < b ? 1 : 2], 0)); const { starts, score } = Aud.cut(S); near(score, best, 1e-9); near(S.reduce((s, q, t) => s + q[t < starts[1] ? 0 : t < starts[2] ? 1 : 2], 0), best, 1e-9); }
A.strictEqual(Aud.tidy('hhel-loo'), 'hello'); A.strictEqual(Aud.tidy('----'), '');

// Notes, speakers, and pulling sounds apart.
near(Aud.note(69), 440); near(Aud.note(60), 261.6256, 1e-4); near(Aud.midi(880), 81); { const c = Aud.chroma(Sig.make(8192, i => Math.sin(TAU * 440 * i / 16000)), 16000); A.strictEqual(c.indexOf(1), 9); A(c.filter(v => v > 0.1).length === 1); }
{ const at = d => [Math.cos(d), Math.sin(d)], X = [0, 1.5, 0.05, 3, 1.55, 3.05].map(at); A.deepStrictEqual([...Aud.groups(X, 0.1)], [0, 1, 0, 2, 1, 2]); A.strictEqual(new Set(Aud.groups(X, 2)).size, 1); A.strictEqual(new Set(Aud.groups(X, 0)).size, 6); }
{ const s = noise(500), e = noise(500), o = V.sub(e, V.scale(V.dot(e, s) / V.dot(s, s), s)), k = V.len(s) / V.len(o) / 10; near(Aud.sdr(V.add(s, V.scale(k, o)), s), 20, 1e-6); near(Aud.sdr(V.scale(0.2, V.add(s, V.scale(k, o))), s), 20, 1e-6); }
{ const T = M.mul(Sig.make(8, () => [r(), r()]), Sig.make(2, () => Sig.make(12, () => r()))), N = Aud.nmf(T, 2, 80, 2); N.forEach((n, i) => { if (i) A(n.err <= N[i - 1].err + 1e-9, 'round ' + i); A([...n.W, ...n.H].flat().every(v => v >= 0)); }); A(N.at(-1).err < 0.05 * N[0].err); }
{ const a = Sig.make(4000, () => r() * 2 - 1), b = Sig.make(4000, i => Math.sign(Math.sin(i * 0.031))), { z } = Aud.round2([a.map((v, i) => v + 0.6 * b[i]), a.map((v, i) => 0.4 * v + b[i])]); near(Stat.mean(z[0].map((v, i) => v * z[1][i])), 0, 1e-9); near(Stat.mean(z[0].map(v => v * v)), 1, 1e-6); const t = Sig.make(90, d => d * Math.PI / 180).sort((p, q) => Aud.unbell(z, q) - Aud.unbell(z, p))[0], y = Aud.turned(z, t); for (const s of [a, b]) A(Math.max(...y.map(v => Aud.sdr(v, s))) > 25); }
for (const m of [1, 2, 5]) for (const aim of [-40, 0, 25]) { near(Aud.beam(m, 0.06, 1500, aim, aim), 1, 1e-9); for (const d of [-80, 10, 60]) A(Aud.beam(m, 0.06, 1500, aim, d) <= 1 + 1e-9); } near(Aud.beam(2, 0.1, 1715, 0, 90), 0, 1e-9);
console.log('ok, sound tools');
