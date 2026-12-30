// Tools for the chapter on brains and AI: a simple neuron that fires, cells that vote, maps of space, learning rules that only use what a synapse can see, and reading a brain.
const Neuro = {
  // A leaky bucket (leaky integrate and fire). drive(i) is the input in nA at step i, times are in ms, voltages in mV.
  CELL: { dt: 0.5, tau: 15, R: 10, rest: -70, top: -55, reset: -75, pause: 2 },
  fire(drive, ms, more) {
    const c = { ...Neuro.CELL, ...more }, V = [], spikes = []; let v = c.rest, wait = 0;
    for (let i = 0; i < ms / c.dt; i++) { if (wait > 0) { wait -= c.dt; v = c.reset; } else { v += c.dt / c.tau * (c.rest - v + c.R * drive(i)); if (v >= c.top) { spikes.push(i * c.dt); v = c.reset; wait = c.pause; } } V.push(v); }
    return { V, spikes };
  },
  // The same without small steps: time to the first spike, and spikes per second, for a steady input. Below the threshold it never fires.
  first(I, c = Neuro.CELL) { const e = c.R * I, need = c.top - c.rest; return e > need ? c.tau * Math.log(e / (e - need)) : Infinity; },
  rate(I, c = Neuro.CELL) { const e = c.rest + c.R * I; return e > c.top ? 1000 / (c.pause + c.tau * Math.log((e - c.reset) / (e - c.top))) : 0; },

  // n cells with favourite directions all around the circle. Each answers base + gain · cos(difference), never below 0.
  crowd: (n, angle, r, noise = 0, base = 20, gain = 15) => Sig.make(n, i => Math.max(0, base + gain * Math.cos(angle - TAU * i / n) + (noise ? noise * Stat.gauss(r) : 0))),
  // Every cell pulls in its own direction, as hard as it fires above its resting rate.
  vote: (rates, base = 20) => rates.reduce(([x, y], v, i) => { const a = TAU * i / rates.length; return [x + (v - base) * Math.cos(a), y + (v - base) * Math.sin(a)]; }, [0, 0]),
  apart: (a, b) => { const d = ((a - b) % TAU + 1.5 * TAU) % TAU - TAU / 2; return Math.abs(d); },

  // Describe x with few pieces: columns of D are the pieces (given as a list), small is the price of using one (ISTA).
  sparse(D, x, price, rounds = 150) {
    let v = D.map(() => 1), L = 1; const up = a => x.map((_, i) => { let s = 0; for (let k = 0; k < D.length; k++) if (a[k]) s += D[k][i] * a[k]; return s; });
    for (let k = 0; k < 30; k++) { const y = up(v); v = D.map(d => V.dot(d, y)); L = V.len(v); v = v.map(q => q / L); }
    let a = D.map(() => 0); L *= 1.02; for (let k = 0; k < rounds; k++) { const e = V.sub(x, up(a)); a = a.map((c, i) => Sig.soft(c + V.dot(D[i], e) / L, price / L)); } return { a, y: up(a) };
  },

  // A grid cell fires on a pattern of triangles. gap is the distance between two spots, turn is in radians.
  grid(p, gap, [a, b] = [0, 0], turn = 0) { const k = 4 * Math.PI / (Math.sqrt(3) * gap); let s = 0; for (let j = 0; j < 3; j++) { const t = turn + j * Math.PI / 3; s += Math.cos(k * (Math.cos(t) * (p[0] - a) + Math.sin(t) * (p[1] - b))); } return Math.max(0, s) / 3; },
  // Pitch that shakes the inner ear most at a place x, from 0 (deep inside) to 1 (at the entrance), after Greenwood.
  pitchAt: x => 165.4 * (10 ** (2.1 * x) - 0.88),
  placeOf: f => Math.log10(f / 165.4 + 0.88) / 2.1,

  // Ridge regression for many outputs: W = (XᵀX + small · I)⁻¹ XᵀY.
  ridge(X, Y, small) { const t = M.T(X), Q = M.mul(t, X); for (let i = 0; i < Q.length; i++) Q[i][i] += small; return M.mul(M.inv(Q), M.mul(t, Y)); },
  // Average correlation between matching columns.
  match: (A, B) => { const a = M.T(A), b = M.T(B); return Stat.mean(a.map((c, i) => Stat.pearson(c, b[i]) || 0)); },
  table: (n, m, r, sd = 1) => Sig.make(n, () => Sig.make(m, () => sd * Stat.gauss(r))),
  middle: X => { const m = M.T(X).map(Stat.mean); return X.map(x => x.map((v, j) => v - m[j])); },

  // How alike are two clouds with the same points? Every measure forgives something else.
  far: X => X.flatMap((a, i) => X.slice(i + 1).map(b => V.len(V.sub(a, b)))),
  rsa: (X, Y) => Stat.pearson(Stat.ranks(Neuro.far(X)), Stat.ranks(Neuro.far(Y))) || 0,
  size: A => V.len(A.flat()),
  cka(X, Y) { const x = Neuro.middle(X), y = Neuro.middle(Y), d = Neuro.size(M.mul(M.T(x), x)) * Neuro.size(M.mul(M.T(y), y)); return d < 1e-12 ? 0 : Neuro.size(M.mul(M.T(y), x)) ** 2 / d; },
  // The turn (or mirror) Q that lays X on Y as well as possible: XQ ≈ Y.
  onto(X, Y) { const S = M.svd(M.mul(M.T(X), Y)); return S[0].u.map((_, i) => S[0].v.map((_, j) => S.reduce((s, c) => s + c.u[i] * c.v[j], 0))); },
  procrustes(X, Y) { const x = Neuro.middle(X), y = Neuro.middle(Y), d = Neuro.size(x) * Neuro.size(y); return d < 1e-12 ? 0 : M.svd(M.mul(M.T(x), y)).reduce((s, c) => s + c.s, 0) / d; },
  // Canonical correlation: any stretch is allowed. Average of the squared correlations that are left.
  cca(X, Y) { const q = A => M.T(M.basis(Neuro.middle(A))), a = M.basis(Neuro.middle(X)), b = M.basis(Neuro.middle(Y)); if (!a.length || !b.length) return 0; return Neuro.size(a.map(u => b.map(v => V.dot(u, v)))) ** 2 / Math.min(a.length, b.length); },

  // Learning rules that see only the input x, the output y and the weight itself.
  hebb: (w, x, rate) => { const y = V.dot(w, x); return V.add(w, V.scale(rate * y, x)); },
  oja: (w, x, rate) => { const y = V.dot(w, x); return w.map((v, i) => v + rate * y * (x[i] - y * v)); },
  // Change of a synapse if the second cell fires dt ms after the first one.
  timing: (dt, up = 1, down = 0.8, tau = 17) => (dt > 0 ? up * Math.exp(-dt / tau) : dt < 0 ? -down * Math.exp(dt / tau) : 0),
  // A network with one hidden layer learns yes or no. back: 'same' sends errors back through the same weights, 'fixed' through fixed random ones. Gives loss, angle and the network after every step.
  learn(X, y, back, { hidden = 16, steps = 200, rate = 0.5, seed = 4 } = {}) {
    const r = Stat.rng(seed), n = X.length, W = Neuro.table(hidden, X[0].length, r, 0.6), v = Sig.make(hidden, () => 0.6 * Stat.gauss(r)), B = Sig.make(hidden, () => 0.8 * Stat.gauss(r)), log = [];
    for (let t = 0; t <= steps; t++) {
      const H = X.map(x => W.map(w => Math.tanh(V.dot(w, x)))), p = H.map(h => Learn.sigmoid(V.dot(v, h))), e = p.map((q, i) => (q - y[i]) / n);
      log.push({ loss: -Stat.mean(p.map((q, i) => Math.log(Math.max(1e-9, y[i] ? q : 1 - q)))), right: Stat.mean(p.map((q, i) => +((q > 0.5) === (y[i] > 0.5)))), angle: V.angle(v, B), W: W.map(w => w.slice()), v: v.slice() });
      const S = back === 'same' ? v.slice() : B; for (let h = 0; h < hidden; h++) { let g = 0; const G = Array(X[0].length).fill(0); for (let i = 0; i < n; i++) { g += e[i] * H[i][h]; const d = e[i] * S[h] * (1 - H[i][h] ** 2); for (let j = 0; j < G.length; j++) G[j] += d * X[i][j]; } v[h] -= rate * g; for (let j = 0; j < G.length; j++) W[h][j] -= rate * G[j]; }
    }
    return log;
  },

  // Looking things up by likeness: shares of every stored memory, and the mix that comes out.
  ask(memories, cue, sharp) { const p = Learn.softmax(memories.map(m => sharp * V.dot(m, cue))); return { p, out: cue.map((_, i) => memories.reduce((s, m, k) => s + p[k] * m[i], 0)) }; },

  // Follow one hidden number from shaky readings of it (a Kalman filter with one state). jump is how much the wish may change per step, shake how bad the readings are.
  follow(reads, jump, shake) { let v = 0, P = 1; return reads.map(y => { P += jump * jump; const K = P / (P + shake * shake); v += K * (y - v); P *= 1 - K; return v; }); },
};
// The graph of f between lo and hi, drawn in a pane.
const graphOf = (id, f, lo, hi, P, col, more) => path(id, span(0, 1, 140).map(u => inPane(P, u, f(lo + (hi - lo) * u))), col, { w: 3.2, ...more });
// Text in several short lines.
const lines = (id, x, y, list, col = 'soft', more) => list.map((t, i) => tag(id + i, x, y - i * 0.3, t, { col, size: 14, ...more }));
if (typeof module !== 'undefined') module.exports = { Neuro };
