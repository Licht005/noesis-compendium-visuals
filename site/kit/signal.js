// Signal processing helpers shared by the lessons. A signal is a plain list of numbers. A spectrum is { re, im }, two lists of the same length.
const TAU = 2 * Math.PI;
const Sig = {
  make: (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  add: (a, b) => a.map((x, i) => x + (b[i] || 0)),
  energy: x => x.reduce((s, v) => s + v * v, 0),
  rms: x => Math.sqrt(Sig.energy(x) / x.length),
  db: (ratio, floor = -120) => (ratio > 0 ? Math.max(floor, 10 * Math.log10(ratio)) : floor), // of a power ratio
  noise: (n, sd, seed) => { const r = Stat.rng(seed); return Sig.make(n, () => sd * Stat.gauss(r)); },
  // How far the signal stands out from what is left after taking the clean one away, in decibels.
  snr: (clean, x) => Sig.db(Sig.energy(clean) / Math.max(1e-30, Sig.energy(V.sub(x, clean)))),

  // Discrete Fourier transform. Lengths that are a power of two take the fast way by halves, others the direct sum. sign = 1 goes back, without the division by n.
  dft(re, im = re.map(() => 0), sign = -1) {
    const n = re.length; if (n === 1) return { re: [re[0]], im: [im[0]] };
    if (n & (n - 1)) { const R = [], I = []; for (let k = 0; k < n; k++) { let a = 0, b = 0; for (let t = 0; t < n; t++) { const w = sign * TAU * ((k * t) % n) / n, c = Math.cos(w), s = Math.sin(w); a += re[t] * c - im[t] * s; b += re[t] * s + im[t] * c; } R.push(a); I.push(b); } return { re: R, im: I }; }
    const half = o => Sig.dft(Sig.make(n / 2, i => re[2 * i + o]), Sig.make(n / 2, i => im[2 * i + o]), sign), E = half(0), D = half(1), R = Array(n), I = Array(n);
    for (let k = 0; k < n / 2; k++) { const w = sign * TAU * k / n, c = Math.cos(w), s = Math.sin(w), a = D.re[k] * c - D.im[k] * s, b = D.re[k] * s + D.im[k] * c; R[k] = E.re[k] + a; I[k] = E.im[k] + b; R[k + n / 2] = E.re[k] - a; I[k + n / 2] = E.im[k] - b; }
    return { re: R, im: I };
  },
  back({ re, im }) { const n = re.length, x = Sig.dft(re, im, 1); return { re: x.re.map(v => v / n), im: x.im.map(v => v / n) }; },
  size: X => X.re.map((v, k) => Math.hypot(v, X.im[k])),
  // Height of every wave in a real signal: a sine of height 1 that fits gives 1.
  heights(x) { const n = x.length, S = Sig.size(Sig.dft(x)); return Sig.make(Math.floor(n / 2) + 1, k => S[k] * (k && 2 * k !== n ? 2 : 1) / n); },
  // Multiply every wave by gain(k), where k counts from 0 to n/2, and go back to a signal.
  shape(x, gain) { const n = x.length, X = Sig.dft(x), g = Sig.make(n, k => gain(Math.min(k, n - k))); return Sig.back({ re: V.scale(1, X.re).map((v, k) => v * g[k]), im: X.im.map((v, k) => v * g[k]) }).re; },
  power2: n => 2 ** Math.ceil(Math.log2(n)),

  // Convolution with all echoes: length n + m − 1. corr slides s over x without flipping it, only where it fits.
  conv(x, h) { const y = Array(x.length + h.length - 1).fill(0); x.forEach((a, i) => { if (a) h.forEach((b, j) => { y[i + j] += a * b; }); }); return y; },
  corr: (x, s) => Sig.make(x.length - s.length + 1, m => { let t = 0; for (let i = 0; i < s.length; i++) t += x[m + i] * s[i]; return t; }),
  // The recipe y = b · recent inputs − a · recent outputs. a starts with 1.
  run(b, a, x) { const y = []; for (let n = 0; n < x.length; n++) { let t = 0; for (let k = 0; k < b.length && k <= n; k++) t += b[k] * x[n - k]; for (let k = 1; k < a.length && k <= n; k++) t -= a[k] * y[n - k]; y.push(t); } return y; },
  // What such a recipe does to a wave with f cycles per sample: a complex number, as [re, im].
  reply(b, a, f) { const at = c => c.reduce(([p, q], v, k) => [p + v * Math.cos(TAU * f * k), q - v * Math.sin(TAU * f * k)], [0, 0]), [p, q] = at(b), [r, s] = at(a), d = r * r + s * s || 1e-30; return [(p * r + q * s) / d, (q * r - p * s) / d]; },
  gain: (b, a, f) => Math.hypot(...Sig.reply(b, a, f)),
  // The recipe of a pair of points at z and its mirror image: 1 − 2 Re z, |z|².
  pair: ([x, y]) => [1, -2 * x, x * x + y * y],
  // Second-order Butterworth low-pass, fc in cycles per sample.
  butter(fc) { const K = Math.tan(Math.PI * fc), d = 1 / (1 + Math.SQRT2 * K + K * K); return { b: [K * K * d, 2 * K * K * d, K * K * d], a: [1, 2 * (K * K - 1) * d, (1 - Math.SQRT2 * K + K * K) * d] }; },

  // Windows of length n that repeat (the end would connect to the start), as an FFT likes them.
  window: (kind, n) => Sig.make(n, i => { const c = Math.cos(TAU * i / n); return kind === 'hann' ? 0.5 - 0.5 * c : kind === 'hamming' ? 0.54 - 0.46 * c : kind === 'blackman' ? 0.42 - 0.5 * c + 0.08 * Math.cos(2 * TAU * i / n) : 1; }),
  // Low-pass from a cut-off sinc with an odd number of taps. The taps add up to 1.
  sinc(taps, fc, soft = true) { const m = (taps - 1) / 2, h = Sig.make(taps, i => { const t = i - m; return (t ? Math.sin(TAU * fc * t) / (Math.PI * t) : 2 * fc) * (soft && m ? 0.54 + 0.46 * Math.cos(Math.PI * t / m) : 1); }), s = h.reduce((a, b) => a + b, 0); return h.map(v => v / s); },

  // Short pieces of n samples, one every hop, each softened and transformed. The signal gets n/2 zeros on both sides, so piece m is centred on sample m · hop.
  stft(x, n, hop, kind = 'hann') { const w = Sig.window(kind, n), P = [...Array(n / 2).fill(0), ...x, ...Array(n / 2).fill(0)]; return Sig.make(Math.floor((P.length - n) / hop) + 1, m => Sig.dft(w.map((v, i) => v * P[m * hop + i]))); },
  istft(F, n, hop, len, kind = 'hann') { const w = Sig.window(kind, n), top = Array((F.length - 1) * hop + n).fill(0), low = top.slice(); F.forEach((X, m) => { const y = Sig.back(X).re; for (let i = 0; i < n; i++) { top[m * hop + i] += y[i] * w[i]; low[m * hop + i] += w[i] ** 2; } }); return Sig.make(len, i => (low[i + n / 2] > 1e-9 ? top[i + n / 2] / low[i + n / 2] : 0)); },

  // Haar wavelets: one step makes averages and differences of neighbours, levels repeat it on the averages.
  haar(x, levels = 1) { const D = []; let a = x; for (let l = 0; l < levels && a.length > 1; l++) { const c = a; D.push(Sig.make(c.length / 2, i => (c[2 * i] - c[2 * i + 1]) * Math.SQRT1_2)); a = Sig.make(c.length / 2, i => (c[2 * i] + c[2 * i + 1]) * Math.SQRT1_2); } return { a, D }; },
  unhaar: ({ a, D }) => D.reduceRight((c, d) => c.flatMap((v, i) => [(v + d[i]) * Math.SQRT1_2, (v - d[i]) * Math.SQRT1_2]), a),
  soft: (d, t) => Math.sign(d) * Math.max(0, Math.abs(d) - t),
  // How well a little wave fits at every place. f is in cycles per sample and the bell around it holds about `cycles` of them.
  morlet(x, f, cycles = 6) { const sd = cycles / (TAU * f), r = Math.ceil(3.5 * sd), W = Sig.make(2 * r + 1, i => { const t = i - r, g = Math.exp(-t * t / (2 * sd * sd)); return [g * Math.cos(TAU * f * t), g * Math.sin(TAU * f * t), g]; }), s = W.reduce((a, w) => a + w[2], 0) / 2; return x.map((_, n) => { let a = 0, b = 0; for (let i = Math.max(0, r - n); i < W.length && n + i - r < x.length; i++) { const v = x[n + i - r]; a += v * W[i][0]; b += v * W[i][1]; } return Math.hypot(a, b) / s; }); },
  // The partner of a signal, a quarter turn later: keep the positive frequencies twice and drop the negative ones.
  partner(x) { const n = x.length, X = Sig.dft(x), g = Sig.make(n, k => (k === 0 || 2 * k === n ? 1 : 2 * k < n ? 2 : 0)); return Sig.back({ re: X.re.map((v, k) => v * g[k]), im: X.im.map((v, k) => v * g[k]) }).im; },

  // An adaptive filter that learns to predict d from the last `taps` values of x. Gives what is left over and the weights after every sample.
  lms(x, d, taps, rate, normal = true) { let w = Array(taps).fill(0); const e = [], W = []; d.forEach((v, n) => { const u = Sig.make(taps, k => x[n - k] || 0), r = v - V.dot(w, u), k = rate * r / (normal ? V.dot(u, u) + 1e-6 : 1); w = w.map((c, i) => c + k * u[i]); e.push(r); W.push(w); }); return { e, W }; },

  // Rounding to 2 ** bits levels between −1 and 1, and the curve that gives quiet sounds more levels.
  round: (x, bits) => { const d = 2 / 2 ** bits; return Math.max(-1 + d / 2, Math.min(1 - d / 2, (Math.floor(x / d) + 0.5) * d)); },
  squash: (x, mu = 255) => Math.sign(x) * Math.log(1 + mu * Math.abs(x)) / Math.log(1 + mu),
  stretch: (y, mu = 255) => Math.sign(y) * ((1 + mu) ** Math.abs(y) - 1) / mu,

  // Plays a list of samples, or a function of time in seconds. A new sound stops the old one. Sounds are made quiet and fade in and out, so nothing clicks or jumps at you.
  // With raw: true loudness is kept, for comparing two sounds. Does nothing where there is no sound, for example in the tests.
  play(what, { rate = 16000, secs = 1.4, raw = false } = {}) {
    const Ctx = typeof window === 'undefined' ? null : window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    try {
      const c = (Sig.ctx ||= new Ctx()); c.resume?.(); Sig.hush();
      const n = Math.max(1, Math.floor(c.sampleRate * (typeof what === 'function' ? secs : what.length / rate))), buffer = c.createBuffer(1, n, c.sampleRate), out = buffer.getChannelData(0); let top = 1e-9;
      for (let i = 0; i < n; i++) { let v; if (typeof what === 'function') v = what(i / c.sampleRate); else { const p = i / c.sampleRate * rate, k = Math.floor(p), a = what[k] || 0; v = a + ((what[k + 1] ?? a) - a) * (p - k); } out[i] = v; top = Math.max(top, Math.abs(v)); }
      const k = raw ? 0.22 : 0.22 / top, edge = Math.min(n / 2, c.sampleRate * 0.012); for (let i = 0; i < n; i++) out[i] = Math.max(-0.5, Math.min(0.5, out[i] * k)) * Math.min(1, i / edge, (n - 1 - i) / edge);
      const s = c.createBufferSource(); s.buffer = buffer; s.connect(c.destination); s.onended = () => { if (Sig.now === s) Sig.now = null; }; s.start(); Sig.now = s;
    } catch { /* no sound on this device: the pictures still work */ }
  },
  hush() { try { Sig.now?.stop(); } catch { /* it had ended already */ } Sig.now = null; },
};

// Things to draw. A pane is a place for a graph: [left, right, height of the zero line, height of the value 1]. u runs from 0 at the left to 1 at the right.
const inPane = ([a, b, y, h], u, v) => [a + (b - a) * u, y + h * v];
const wave = (id, list, P, col, more) => path(id, list.map((v, i) => inPane(P, i / (list.length - 1), v)), col, { w: 2.8, ...more });
const zero = (id, P, more) => path(id, [inPane(P, 0, 0), inPane(P, 1, 0)], 'soft', { w: 1.3, alpha: 0.8, ...more });
// Samples as pins on the zero line, in the middle of n equal places. slot gives the place of one of them.
const slot = (P, i, n, v = 0) => inPane(P, (i + 0.5) / n, v);
const pins = (id, list, P, col, { size = 4.5, n = list.length, from = 0, alpha = 1, w = 2.4 } = {}) => [segs(id + 's', list.flatMap((v, i) => [slot(P, i + from, n), slot(P, i + from, n, v)]), col, { w, alpha: alpha * 0.8 }), dots(id + 'd', list.map((v, i) => slot(P, i + from, n, v)), col, { size, alpha })];
// Bars on the zero line. tone(i) can give each its colour.
const bars = (id, list, P, col, { fill = 0.72, alpha = 2.6, tone, n = list.length } = {}) => list.map((v, i) => { const c = (i + 0.5) / n, w = fill / n / 2; return area(id + i, [inPane(P, c - w, 0), inPane(P, c + w, 0), inPane(P, c + w, v), inPane(P, c - w, v)], tone?.(i) || col, { alpha, edge: false }); });
const title = (id, P, y, text, more) => tag(id, P[0], y, text, { align: 'left', size: 14, ...more });
// Marks along the bottom of a pane, for values between lo and hi.
const marks = (id, P, y, lo, hi, list, show = n2) => list.map((v, i) => tag(id + i, P[0] + (P[1] - P[0]) * (v - lo) / (hi - lo), y, show(v), { size: 12 }));
// A picture of sound: A[row][column] from 0 to 1 with the lowest pitch in the last row.
const heat = (id, A, [x0, x1, y0, y1], col = 'k', more) => ({ id, type: 'pixels', heat: true, rows: A.length, cols: A[0].length, vals: A.flat(), col, to: 'k', pts: [[x0, y1], [x1, y1], [x0, y0]], ...more });
const listen = (f, label = 'Listen') => ({ type: 'button', label, run: s => { f(s); return null; } });
if (typeof module !== 'undefined') module.exports = { Sig };
