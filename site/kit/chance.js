// Probability helpers shared by the lessons: counting, the usual lists of chances, and information in bits.
const Chance = {
  // n! as a plain product. Between whole numbers it follows the gamma function.
  fact(n) { if (!Number.isInteger(n)) return Math.exp(Stat.lgamma(n + 1)); let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; },
  // Ordered picks and unordered groups of r out of n. Both are 0 if there are not enough to pick from.
  perm(n, r) { let p = 1; for (let i = 0; i < r; i++) p *= n - i; return p; },
  choose(n, r) { if (r < 0 || r > n) return 0; let c = 1; for (let i = 1; i <= Math.min(r, n - r); i++) c = c * (n - i + 1) / i; return Math.round(c); },
  // Every group of r out of the numbers 0 to n − 1, and every order of a list.
  groups(n, r) { const out = [], go = (from, now) => { if (now.length === r) { out.push(now); return; } for (let i = from; i < n; i++) go(i + 1, [...now, i]); }; go(0, []); return out; },
  orders: a => (a.length < 2 ? [a.slice()] : a.flatMap((x, i) => Chance.orders([...a.slice(0, i), ...a.slice(i + 1)]).map(o => [x, ...o]))),
  // Chances of k. Worked out with logarithms, so large n is no problem.
  binom(k, n, p) { if (k < 0 || k > n) return 0; if (p <= 0) return +(k === 0); if (p >= 1) return +(k === n); return Math.exp(Stat.lgamma(n + 1) - Stat.lgamma(k + 1) - Stat.lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p)); },
  poisson: (k, l) => (l <= 0 ? +(k === 0) : Math.exp(k * Math.log(l) - l - Stat.lgamma(k + 1))),
  // Curves for values above 0, and for values from 0 to 1.
  gamma: (x, a, b) => (x <= 0 ? 0 : Math.exp(a * Math.log(b) - Stat.lgamma(a) + (a - 1) * Math.log(x) - b * x)),
  beta: (x, a, b) => (x <= 0 || x >= 1 ? 0 : Math.exp(Stat.lgamma(a + b) - Stat.lgamma(a) - Stat.lgamma(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x))),
  // Any list of numbers as shares that add up to 1. Signs are ignored. If all are 0, every share is the same.
  shares(w) { const a = w.map(Math.abs), t = a.reduce((x, y) => x + y, 0); return a.map(x => (t ? x / t : 1 / a.length)); },
  // How surprising a chance is, the average surprise, and the average surprise of someone who expects q while p is true.
  bits: p => -Math.log2(p) + 0,
  entropy: p => p.reduce((h, x) => h + (x > 0 ? x * Chance.bits(x) : 0), 0),
  cross: (p, q) => p.reduce((h, x, i) => h + (x > 0 ? x * Chance.bits(q[i]) : 0), 0),
};
const many = x => (x < 1e15 ? Math.round(x).toLocaleString('en-US') : tiny10(x)), tiny10 = x => { const [m, e] = x.toExponential(1).split('e'); return `${m} × 10${up(+e)}`; };
if (typeof module !== 'undefined') module.exports = { Chance };
