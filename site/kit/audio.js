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
if (typeof module !== 'undefined') module.exports = { Aud };
