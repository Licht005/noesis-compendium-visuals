// Audio and speech helpers shared by the lessons. A sound is a plain list of samples, as in signal.js, and FS samples make one second.
const Aud = {
  FS: 16000,
  // The ruler of the ear. Up to about 1000 Hz it is nearly even, above that equal steps are equal ratios.
  mel: f => 2595 * Math.log10(1 + f / 700),
  hz: m => 700 * (10 ** (m / 2595) - 1),
  // Triangle number i of n, spread evenly over the ear's ruler from lo to hi. Gives its three corners in Hz.
  corners: (i, n, lo, hi) => { const a = Aud.mel(lo), d = (Aud.mel(hi) - a) / (n + 1); return [0, 1, 2].map(k => Aud.hz(a + d * (i + k))); },
  tent: ([a, b, c], f) => Math.max(0, Math.min((f - a) / (b - a), (c - f) / (c - b))),
  // One row of weights per triangle, for a spectrum with bars from 0 to half of `size`.
  bank: (n, size, fs, lo = 0, hi = fs / 2) => Sig.make(n, i => { const c = Aud.corners(i, n, lo, hi); return Sig.make(size / 2 + 1, k => Aud.tent(c, k * fs / size)); }),
  // y[n] = x[n] − a · x[n − 1]: lifts the high notes.
  lift: (x, a = 0.97) => x.map((v, i) => v - a * (x[i - 1] || 0)),
  // Power in every bar of every short piece. No padding: the first piece starts at the first sample.
  power(x, len = 400, hop = 160, size = 512) {
    const w = Sig.make(len, i => 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (len - 1))), re = new Float64Array(size), im = new Float64Array(size);
    return Sig.make(Aud.pieces(x.length, len, hop), m => { for (let i = 0; i < size; i++) { re[i] = i < len ? w[i] * x[m * hop + i] : 0; im[i] = 0; } Aud.fft(re, im); return Sig.make(size / 2 + 1, k => (re[k] ** 2 + im[k] ** 2) / size); });
  },
  // The fast Fourier transform on two lists of a power of two, in place. The same result as Sig.dft, but quick enough for long recordings.
  fft(re, im) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let s = 2; s <= n; s *= 2) for (let k = 0; k < s / 2; k++) { const c = Math.cos(TAU * k / s), d = -Math.sin(TAU * k / s); for (let i = k; i < n; i += s) { const j = i + s / 2, a = re[j] * c - im[j] * d, b = re[j] * d + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } }
  },
  pieces: (n, len, hop) => Math.max(0, Math.floor((n - len) / hop) + 1),
  logmel: (P, B) => P.map(p => B.map(w => Math.log(V.dot(w, p) + 1e-10))),
  // The cosine transform that keeps lengths, and the way back from the first few numbers.
  dct: (v, keep = v.length) => Sig.make(keep, k => { let s = 0; for (let j = 0; j < v.length; j++) s += v[j] * Math.cos(Math.PI * k * (j + 0.5) / v.length); return s * Math.sqrt((k ? 2 : 1) / v.length); }),
  undct: (c, n) => Sig.make(n, j => c.reduce((s, v, k) => s + v * Math.sqrt((k ? 2 : 1) / n) * Math.cos(Math.PI * k * (j + 0.5) / n), 0)),
  // How alike a sound is to itself k samples later, for k from 0 to most.
  self: (x, most) => Sig.make(most + 1, k => { let s = 0; for (let i = 0; i + k < x.length; i++) s += x[i] * x[i + k]; return s; }),
  crossings: x => { let n = 0; for (let i = 1; i < x.length; i++) if (x[i] >= 0 !== x[i - 1] >= 0) n++; return n / (x.length - 1); },
};

// A small computed voice: a buzz or a hiss is sent through a throat. F holds the three resonances of the throat in Hz, v is how much buzz, h how much hiss, at is the pitch of the hiss,
// d the usual length in seconds. The resonances are rounded typical values for a grown-up speaker. This is a sketch of a voice, not a natural one.
Aud.SOUNDS = {
  a: { F: [730, 1100, 2450], v: 1 }, e: { F: [530, 1850, 2500], v: 1 }, i: { F: [280, 2250, 2950], v: 1 }, o: { F: [480, 850, 2400], v: 1 }, u: { F: [310, 880, 2250], v: 1 },
  m: { F: [250, 1050, 2200], v: 0.35, d: 0.1 }, n: { F: [250, 1600, 2500], v: 0.35, d: 0.09 }, l: { F: [360, 1200, 2700], v: 0.6, d: 0.08 }, r: { F: [420, 1250, 1650], v: 0.6, d: 0.09 }, w: { F: [300, 650, 2200], v: 0.6, d: 0.08 }, y: { F: [270, 2250, 3000], v: 0.6, d: 0.07 },
  s: { F: [300, 1700, 2600], v: 0, h: 0.5, at: 6200, d: 0.12 }, S: { F: [300, 1800, 2500], v: 0, h: 0.7, at: 3000, d: 0.13 }, f: { F: [300, 1200, 2400], v: 0, h: 0.2, at: 5000, d: 0.1 }, h: { F: [500, 1500, 2500], v: 0, h: 0.2, at: 1500, d: 0.07 }, z: { F: [280, 1700, 2600], v: 0.3, h: 0.3, at: 6200, d: 0.1 }, v: { F: [280, 1100, 2300], v: 0.4, h: 0.1, at: 5000, d: 0.08 },
  b: { F: [250, 900, 2300], v: 0.12, d: 0.07, stop: 900 }, d: { F: [250, 1700, 2600], v: 0.12, d: 0.07, stop: 3500 }, g: { F: [250, 1900, 2300], v: 0.12, d: 0.07, stop: 2000 }, p: { F: [350, 900, 2300], v: 0, d: 0.09, stop: 900 }, t: { F: [350, 1700, 2600], v: 0, d: 0.09, stop: 3800 }, k: { F: [350, 1900, 2300], v: 0, d: 0.1, stop: 2000 },
  _: { F: [450, 1500, 2500], v: 0, d: 0.12 },
};
Aud.WIDE = [80, 100, 140, 220]; // how wide each resonance is, in Hz
// How much a throat with these resonances lets through at f Hz. The buzz itself gets weaker towards high notes, which is part of this curve.
Aud.throat = (F, f) => { const z = [Math.cos(TAU * f / Aud.FS), -Math.sin(TAU * f / Aud.FS)]; return [...F, 3600].reduce((g, c, i) => { const r = Math.exp(-Math.PI * Aud.WIDE[i] / Aud.FS), b = 2 * r * Math.cos(TAU * c / Aud.FS), e = -r * r; return g * (1 - b - e) / Math.hypot(1 - b * z[0] - e * (z[0] ** 2 - z[1] ** 2), b * z[1] + e * 2 * z[0] * z[1]); }, 1) / (1 + f / 400); };
// Speaks a list of [sound, seconds]. pitch is a number in Hz or a function of the time from 0 to 1. size > 1 is a shorter throat, as children have. F can be given in place of a sound's name.
Aud.say = (list, { pitch = 120, size = 1, seed = 3 } = {}) => {
  const FS = Aud.FS, r = Stat.rng(seed), parts = list.map(([p, d]) => ({ v: 1, h: 0, at: 3000, ...(typeof p === 'string' ? Aud.SOUNDS[p] : { F: p }), len: Math.max(1, Math.round((d ?? (typeof p === 'string' && Aud.SOUNDS[p].d) ?? 0.2) * FS)) })), n = parts.reduce((s, p) => s + p.len, 0), out = new Array(n), y = Array.from({ length: 5 }, () => [0, 0]), glide = 0.03 * FS, c = Array.from({ length: 5 }, () => [0, 0, 0]);
  const tune = (k, f, w) => { const q = Math.exp(-Math.PI * w / FS); c[k][1] = 2 * q * Math.cos(TAU * Math.min(7600, f) / FS); c[k][2] = -q * q; c[k][0] = 1 - c[k][1] - c[k][2]; }, pass = (k, x) => { const o = c[k][0] * x + c[k][1] * y[k][0] + c[k][2] * y[k][1]; y[k][1] = y[k][0]; y[k][0] = o; return o; };
  let k = 0, start = 0, turn = 0.999, low = 0, soft = 0, now = null;
  for (let i = 0; i < n; i++) {
    while (i >= start + parts[k].len) { start += parts[k].len; k++; }
    if (i % 32 === 0) { // slide from one sound to the next around their border
      const p = parts[k], into = i - start, left = p.len - into, half = Math.min(glide, p.len / 2), near = into < half ? parts[k - 1] : left < half ? parts[k + 1] : null, u = near ? 0.5 - 0.5 * Math.min(into, left) / half : 0, mix = (a, b) => a + (b - a) * u;
      now = { F: p.F.map((f, j) => mix(f, near ? near.F[j] : f) * size), v: mix(p.v, near ? near.v : p.v), h: mix(p.h || 0, near ? near.h || 0 : p.h || 0), at: p.h || !near?.h ? p.at : near.at };
      now.F.forEach((f, j) => tune(j, f, Aud.WIDE[j])); tune(3, 3600 * size, Aud.WIDE[3]); if (p.stop && left < 0.022 * FS) { now.h = 0.5; now.at = p.stop; } tune(4, now.at * size, 900); c[4][0] = (1 + c[4][2]) * Math.sin(TAU * Math.min(7600, now.at * size) / FS); // a hiss is as loud at every pitch
    }
    const f = typeof pitch === 'function' ? pitch(i / n) : pitch; turn += f / FS; let buzz = 0; if (turn >= 1) { turn -= 1; buzz = FS / f; }
    low += (buzz - 1 - low) * 0.145; soft += (low - soft) * 0.6; let x = soft * now.v * 0.12; for (let j = 0; j < 4; j++) x = pass(j, x);
    const hiss = pass(4, (r() - 0.5) * now.h); out[i] = 0.09 * x + 0.3 * hiss;
  }
  return out;
};
// Spelling to sounds, one letter at a time with a few pairs. Only good enough for simple made-up words.
Aud.spell = text => { const out = []; for (const w of text.toLowerCase().split(/[^a-z]+/).filter(Boolean)) { if (out.length) out.push('_'); let i = 0; while (i < w.length) { const two = { sh: ['S'], ch: ['t', 'S'], ee: ['i'], ea: ['i'], oo: ['u'], ou: ['a', 'u'], ow: ['o', 'u'], ai: ['e', 'i'], ay: ['e', 'i'], oy: ['o', 'i'], th: ['f'], ph: ['f'], ck: ['k'], qu: ['k', 'w'] }[w.slice(i, i + 2)]; if (two) { out.push(...two); i += 2; } else { if (w[i] !== w[i - 1]) out.push(...({ c: ['k'], q: ['k'], j: ['d', 'z'], x: ['k', 's'] }[w[i]] || [w[i]])); i++; } } } return out; };

// Text from chances. '-' stands for "nothing new" (the blank). P is one row per moment, each with one chance per letter of abc.
Aud.tidy = way => [...way].filter((c, i, all) => c !== '-' && c !== all[i - 1]).join('');
// The rule of the forward table. Its rows are the word with a blank before, between and after the letters. Each entry adds up all ways that got there. best: true keeps only the best way instead.
Aud.ways = (P, abc, word, best = false) => {
  const L = ['-', ...[...word].flatMap(c => [c, '-'])], row = L.map(c => abc.indexOf(c)), join = best ? Math.max : (...a) => a.reduce((x, y) => x + y, 0), A = [];
  P.forEach((p, t) => A.push(L.map((c, s) => (t ? join(A[t - 1][s], s > 0 ? A[t - 1][s - 1] : 0, s > 1 && c !== '-' && c !== L[s - 2] ? A[t - 1][s - 2] : 0) : +(s < 2)) * p[row[s]])));
  const end = A.at(-1) || []; return { L, A, total: L.length > 1 ? join(end.at(-1), end.at(-2)) : end[0] };
};
// How many rows of `moments` letters and blanks turn into the word.
Aud.count = (word, moments) => { const abc = ['-', ...new Set(word)].join(''); return Aud.ways(Sig.make(moments, () => Array(abc.length).fill(1)), abc, word).total; };
Aud.greedy = (P, abc) => P.map(p => abc[p.indexOf(Math.max(...p))]).join('');
// Cut a recording into the letters of a word, in order. S[t][j] is how well moment t fits letter j, larger is better. Gives where each letter starts and the score.
Aud.cut = S => { const n = S[0].length, D = [S[0].map((v, j) => (j ? -Infinity : v))], from = [[]]; for (let t = 1; t < S.length; t++) { D.push([]); from.push([]); for (let j = 0; j < n; j++) { const stay = D[t - 1][j], move = j ? D[t - 1][j - 1] : -Infinity; from[t][j] = move > stay ? 1 : 0; D[t][j] = Math.max(stay, move) + S[t][j]; } } const starts = []; let j = n - 1; for (let t = S.length - 1; t > 0; t--) if (from[t][j]) { starts.unshift(t); j--; } return { starts: [0, ...starts], score: D.at(-1)[n - 1] }; };

// Comparing voices. A voice print is the average shape of the spectrum over all loud pieces, with the overall loudness left out, plus its pitch.
Aud.BANK = Stat.keep(n => Aud.bank(n, 512, 16000, 60, 7600));
Aud.shapes = (x, bands = 26, keep = 13) => { const L = Aud.logmel(Aud.power(Aud.lift(x), 400, 320), Aud.BANK(bands)); return L.map(v => Aud.dct(v, keep)); };
// The first high peak wins, not the highest one. Otherwise two or three buzzes would count as one and the pitch comes out too low.
Aud.pitchOf = x => { const R = Aud.self(x, 231).map((v, k) => v / (x.length - k)), top = Math.max(...R.slice(40, 231)); let k = 40; while (k < 230 && !(R[k] >= 0.88 * top && R[k] >= R[k - 1] && R[k] >= R[k + 1])) k++; return 16000 / k; };
Aud.print = x => { const C = Aud.shapes(x), top = Math.max(...C.map(c => c[0])), on = C.filter(c => c[0] > top - 12), mid = Math.floor(x.length / 2); return [...Sig.make(12, k => Stat.mean(on.map(c => c[k + 1])) / 4), 5 * Math.log2(Aud.pitchOf(x.slice(Math.max(0, mid - 800), mid + 800)) / 140)]; };
// Joins the two closest groups again and again, until the closest two are farther apart than `far`. X holds arrows, the distance is 1 − cosine between group averages.
Aud.groups = (X, far) => { let G = X.map((x, i) => [i]); const mid = g => V.unit(g.reduce((s, i) => V.add(s, V.unit(X[i])), X[0].map(() => 0))); while (G.length > 1) { let b = null; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const d = 1 - V.dot(mid(G[i]), mid(G[j])); if (!b || d < b.d) b = { i, j, d }; } if (b.d > far) break; G[b.i] = [...G[b.i], ...G[b.j]]; G.splice(b.j, 1); } G = G.map(g => g.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]); return X.map((_, i) => G.findIndex(g => g.includes(i))); };
// Every note belongs to one of twelve names, whatever its octave. midi 69 is the A with 440 Hz.
Aud.NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
Aud.note = midi => 440 * 2 ** ((midi - 69) / 12);
Aud.midi = f => 69 + 12 * Math.log2(f / 440);
Aud.chroma = (x, fs, lo = 100, hi = 2000) => { const n = Sig.power2(x.length) / (Number.isInteger(Math.log2(x.length)) ? 1 : 2), w = Sig.window('hann', n), X = Sig.dft(w.map((v, i) => v * x[i])), c = Array(12).fill(0); for (let k = Math.ceil(lo * n / fs); k <= hi * n / fs; k++) c[((Math.round(Aud.midi(k * fs / n)) % 12) + 12) % 12] += X.re[k] ** 2 + X.im[k] ** 2; const m = Math.max(...c) || 1; return c.map(v => v / m); };

// Pulling sounds apart. sdr is the usual score in decibels: how much of the guess points along the true sound. Its loudness does not count.
Aud.sdr = (guess, real) => { const k = V.dot(guess, real) / Math.max(1e-30, V.dot(real, real)); let hit = 0, miss = 0; real.forEach((v, i) => { hit += (k * v) ** 2; miss += (guess[i] - k * v) ** 2; }); return Math.max(-60, Math.min(60, 10 * Math.log10((hit + 1e-30) / (miss + 1e-30)))); };
// V ≈ W · H with nothing below zero. Gives the state after every round and never gets worse.
Aud.nmf = (T, parts, rounds, seed = 1) => { const r = Stat.rng(seed), F = T.length, N = T[0].length; let W = Sig.make(F, () => Sig.make(parts, () => 0.2 + r())), H = Sig.make(parts, () => Sig.make(N, () => 0.2 + r())); const err = () => { const Q = M.mul(W, H); return Math.sqrt(T.reduce((s, t, i) => s + t.reduce((a, v, j) => a + (v - Q[i][j]) ** 2, 0), 0)); }, out = [{ W, H, err: err() }], near = (A, up, low) => A.map((a, i) => a.map((v, j) => v * up[i][j] / (low[i][j] + 1e-9))); for (let k = 0; k < rounds; k++) { const t = M.T(W); H = near(H, M.mul(t, T), M.mul(M.mul(t, W), H)); const h = M.T(H); W = near(W, M.mul(T, h), M.mul(W, M.mul(H, h))); out.push({ W, H, err: err() }); } return out; };
// Two recordings of two sounds: first make the cloud round, then look for the turn that makes both outputs least bell-shaped.
Aud.round2 = ([a, b]) => { const x = Stat.centre(a), y = Stat.centre(b), n = x.length, p = V.dot(x, x) / n, q = V.dot(x, y) / n, r = V.dot(y, y) / n, turn = Math.atan2(2 * q, p - r) / 2, c = Math.cos(turn), s = Math.sin(turn), l = c * c * p + 2 * c * s * q + s * s * r, m = s * s * p - 2 * c * s * q + c * c * r, W = [[c / Math.sqrt(l), s / Math.sqrt(l)], [-s / Math.sqrt(m), c / Math.sqrt(m)]]; return { W, z: W.map(w => x.map((v, i) => w[0] * v + w[1] * y[i])) }; };
Aud.turned = ([a, b], t) => { const c = Math.cos(t), s = Math.sin(t); return [a.map((v, i) => c * v + s * b[i]), a.map((v, i) => c * b[i] - s * v)]; };
Aud.unbell = (z, t) => Aud.turned(z, t).reduce((s, y) => s + Math.abs(Stat.moment(y, 4) - 3), 0);
// A row of m microphones, gap metres apart, that listens towards `aim`. How loud is a wave of f Hz from the direction `from`? Angles in degrees, 0 is straight ahead. Sound travels 343 m in a second.
Aud.beam = (m, gap, f, aim, from) => { const d = TAU * f * gap * (Math.sin(from * Math.PI / 180) - Math.sin(aim * Math.PI / 180)) / 343; let a = 0, b = 0; for (let i = 0; i < m; i++) { a += Math.cos(i * d); b += Math.sin(i * d); } return Math.hypot(a, b) / m; };

// To overlapping spectra and back, with the fast transform. 512 samples each, a new one every 128, faded with a Hann window.
Aud.split = x => { const n = 512, w = Aud.FADE ||= Sig.window('hann', n), P = [...Array(n / 2).fill(0), ...x, ...Array(n / 2).fill(0)]; return Sig.make(Math.floor((P.length - n) / 128) + 1, m => { const re = w.map((v, i) => v * P[m * 128 + i]), im = Array(n).fill(0); Aud.fft(re, im); return { re, im }; }); };
Aud.join = (F, len) => { const n = 512, w = Aud.FADE ||= Sig.window('hann', n), y = Array(len + 2 * n).fill(0), z = y.slice(); F.forEach((X, m) => { const re = X.re.slice(), im = X.im.map(v => -v); Aud.fft(re, im); for (let i = 0; i < n; i++) { y[m * 128 + i] += w[i] * re[i] / n; z[m * 128 + i] += w[i] ** 2; } }); return Sig.make(len, i => y[i + n / 2] / Math.max(1e-9, z[i + n / 2])); };
Aud.sizes = X => X.re.map((v, k) => Math.hypot(v, X.im[k]));

// Things to draw that all lessons of the chapter share. A frame B is [left, right, bottom, top].
const DESK = { bare: true, r: 3.4, c: [0, 1.9] };
const rim = (id, [a, b, c, d], col = 'soft', more) => path(id, [[a, c], [b, c], [b, d], [a, d], [a, c]], col, { w: 1.3, ...more });
const slab = (id, [a, b, c, d], col, more) => area(id, [[a, c], [b, c], [b, d], [a, d]], col, { edge: false, alpha: 1.6, ...more });
const within = (x, a, b) => Math.max(a, Math.min(b, x));
// Names along the left edge of a frame, for values from lo to hi.
const aside = (id, B, lo, hi, list, show = String) => list.map((v, i) => tag(id + i, B[0] - 0.1, B[2] + (B[3] - B[2]) * (v - lo) / (hi - lo), show(v), { size: 12, align: 'right' }));
// The outline of a long recording as one shape around the zero line of a pane.
const hull = (id, x, P, col = 'q', n = 160) => { const m = Math.max(1e-9, ...x.map(Math.abs)), e = Sig.make(n, i => { let t = 0; for (let k = Math.floor(i * x.length / n); k < (i + 1) * x.length / n; k++) t = Math.max(t, Math.abs(x[k] || 0)); return t / m; }); return area(id, [...e.map((v, i) => inPane(P, i / (n - 1), v)), ...e.map((v, i) => inPane(P, i / (n - 1), -v)).reverse()], col, { alpha: 3, edge: false }); };
// Numbers in decibels or logarithms as shades from 0 to 1. `depth` is how far below the loudest a place turns white.
const shades = (rows, depth) => { const m = Math.max(...rows.map(r => Math.max(...r))); return rows.map(r => r.map(v => Math.max(0, 1 - (m - v) / depth))); };
// The picture of a recording with `rows` bands, the highest first. ear: true spreads them over the ruler of the ear.
Aud.look = (x, { rows = 48, top = 6000, ear = false, depth = 7, hop = 160 } = {}) => { const P = Aud.power(Aud.lift(x), 400, hop), B = ear ? Aud.bank(rows, 512, Aud.FS, 60, top) : Sig.make(rows, i => Sig.make(257, k => Aud.tent([(i - 0.5) * top / rows, (i + 0.5) * top / rows, (i + 1.5) * top / rows], k * Aud.FS / 512))), L = Aud.logmel(P, B); return shades(Sig.make(rows, i => L.map(v => v[rows - 1 - i])), depth); };
if (typeof module !== 'undefined') module.exports = { Aud };
