// Statistics helpers shared by the lessons: random samples that can be repeated, averages and spreads, and the usual distributions.
const Stat = {
  // Random numbers from 0 to 1. The same seed always gives the same numbers, so a picture does not change while a slider moves.
  rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  gauss: r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()),
  shuffle(list, r) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  // Remembers the answers of a slow function, because a scene is drawn again on every small move.
  keep(f, max = 200) { const seen = new Map(); return (...a) => { const k = a.join(); if (!seen.has(k)) { if (seen.size >= max) seen.delete(seen.keys().next().value); seen.set(k, f(...a)); } return seen.get(k); }; },

  mean: a => a.reduce((s, x) => s + x, 0) / a.length,
  // off = 0 divides by N, off = 1 divides by N − 1.
  vari(a, off = 0) { const m = Stat.mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - off); },
  sd: (a, off = 0) => Math.sqrt(Stat.vari(a, off)),
  mad(a) { const m = Stat.mean(a); return Stat.mean(a.map(x => Math.abs(x - m))); },
  centre(a) { const m = Stat.mean(a); return a.map(x => x - m); },
  // Average of z to the power k. Gives 0 if all numbers are the same.
  moment(a, k) { const m = Stat.mean(a), s = Stat.sd(a); return s < 1e-9 ? 0 : Stat.mean(a.map(x => ((x - m) / s) ** k)); },
  // The value below which a share q of the data lies, with a straight line between neighbours, as NumPy does it.
  quant(a, q) { const b = a.slice().sort((x, y) => x - y), i = q * (b.length - 1), l = Math.floor(i); return b[l] + (b[Math.min(l + 1, b.length - 1)] - b[l]) * (i - l); },
  // Ranks from 1. Equal numbers share the average of their ranks.
  ranks: a => a.map(x => a.filter(y => y < x).length + (a.filter(y => y === x).length + 1) / 2),
  pearson(a, b) { const x = Stat.centre(a), y = Stat.centre(b), d = V.len(x) * V.len(y); return d < 1e-9 ? null : Math.max(-1, Math.min(1, V.dot(x, y) / d)); },

  lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, s = 1.000000000190015; const t = x + 5.5; for (const k of c) s += k / ++y; return -t + (x + 0.5) * Math.log(t) + Math.log(2.5066282746310005 * s / x); },
  // Share of a gamma distribution above x. A series for small x, a continued fraction for large x.
  gammaAbove(a, x) {
    if (x <= 0) return 1; const front = Math.exp(-x + a * Math.log(x) - Stat.lgamma(a));
    if (x < a + 1) { let sum = 1 / a, d = sum; for (let n = 1; n < 500; n++) { d *= x / (a + n); sum += d; if (d < sum * 1e-15) break; } return 1 - sum * front; }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const k = -i * (i - a); b += 2; d = 1 / (k * d + b); c = b + k / c; h *= d * c; if (Math.abs(d * c - 1) < 1e-15) break; } return h * front;
  },
  // Share of a beta distribution below x.
  beta(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - Stat.beta(b, a, 1 - x);
    const front = Math.exp(Stat.lgamma(a + b) - Stat.lgamma(a) - Stat.lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); let c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d;
    for (let m = 1; m < 500; m++) for (const k of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) { d = 1 / (1 + k * d); c = 1 + k / c; h *= d * c; if (k < 0 && Math.abs(d * c - 1) < 1e-15) return front * h / a; }
    return front * h / a;
  },

  // The bell curve, the share above z and the share below z.
  pdf: (x, m = 0, s = 1) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI)),
  above: z => (z >= 0 ? Stat.gammaAbove(0.5, z * z / 2) / 2 : 1 - Stat.above(-z)),
  below: z => Stat.above(-z),
  // Student's t, chi-square and F. The last three give p-values: the share at least as extreme.
  tpdf: (x, df) => Math.exp(Stat.lgamma((df + 1) / 2) - Stat.lgamma(df / 2) - (df + 1) / 2 * Math.log(1 + x * x / df)) / Math.sqrt(df * Math.PI),
  tBoth: (t, df) => Stat.beta(df / 2, 0.5, df / (df + t * t)),
  chiAbove: (x, df) => Stat.gammaAbove(df / 2, x / 2),
  fAbove: (f, a, b) => Stat.beta(b / 2, a / 2, b / (b + a * f)),
  // Finds x with f(x) = y for a rising f by halving the range again and again.
  solve(f, y, lo, hi) { for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; },
  // Draws `trials` samples that grow by one value at a time, so going from n to n + 1 is quick. Gives the sum and the sum of squares of each sample.
  growing(draw, trials, seed) { const r = Stat.rng(seed), all = [[new Float64Array(trials), new Float64Array(trials)]]; return n => { while (all.length <= n) { const [a, b] = all.at(-1).map(x => x.slice()); for (let i = 0; i < trials; i++) { const x = draw(r); a[i] += x; b[i] += x * x; } all.push([a, b]); } return all[n]; }; },
};
// The z with a share p of the bell curve below it, and the t that leaves `level` between −t and t. Looked up often, so they are remembered.
Stat.zOf = Stat.keep(p => Stat.solve(Stat.below, p, -9, 9)); Stat.tStar = Stat.keep((level, df) => Stat.solve(t => 1 - Stat.tBoth(t, df), level, 0, 700));
const pct = (x, d = 1) => (x > 0 && x < 0.5 * 10 ** (-d - 2) ? `under ${n2(10 ** -d, d)}%` : n2(x * 100, d) + '%');
// p-values the way people quote them.
const pval = p => (p < 0.0005 ? 'under 0.001' : n2(p, 3));

// Things to draw. X turns a value into a place in the picture, so any units fit.
const tag = (id, x, y, text, more) => ({ id, type: 'text', pts: [[x, y]], text, col: 'soft', ...more });
const box = (id, x, w, h, col, more) => area(id, [[x, 0], [x + w, 0], [x + w, h], [x, h]], col, more);
// A number line with ticks at the values in `at` and a name below it.
const ruler = (id, X, at, { y = 0, show = n2, name, from = -3.3, to = 3.3 } = {}) => [path(id, [[from, y], [to, y]], 'soft', { w: 1.6 }), segs(id + 't', at.flatMap(v => [[X(v), y], [X(v), y - 0.1]]), 'soft', { w: 1.6 }), ...at.map((v, i) => tag(id + i, X(v), y - 0.3, show(v))), ...(name ? [tag(id + 'n', (from + to) / 2, y - 0.68, name)] : [])];
// How many values fall between `from` and `to` in each of n equal bins.
const tally = (values, from, to, n) => { const c = Array(n).fill(0); for (const v of values) { const i = Math.floor((v - from) / (to - from) * n + 1e-9); if (i >= 0 && i < n) c[i]++; } return c; };
// Dots that pile up over their value. A dot keeps its place when more are added.
const pile = (values, X, { size = 0.2, y = 0.13, up = size } = {}) => { const full = {}; return values.map(v => { const c = X(v).toFixed(2); full[c] = (full[c] || 0) + 1; return [X(v), y + (full[c] - 1) * up]; }); };
// The usual view for a chart that stands on a ruler at y = 0.
const CHART = { bare: true, r: 3.4, c: [0, 1.9] };
if (typeof module !== 'undefined') module.exports = { Stat };
