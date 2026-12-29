// Tools for the chapter on minds: how strong things feel, noticing, mixing clues, memory, concepts, choices and guessing what others think.
const Mind = {
  // How strong something feels. steps counts just noticeable steps of size k from `from` up to x. power is the feeling as a power of the strength.
  steps: (x, k, from = 1) => Math.log(x / from) / Math.log(1 + k),
  power: (x, b) => x ** b,

  // Skill and caution of someone who says yes or no, from the share of hits H and of false alarms F.
  place: p => Stat.zOf(Math.max(0.0005, Math.min(0.9995, +p.toFixed(6)))),
  skill(H, F) { const h = Mind.place(H), f = Mind.place(F); return { d: h - f, c: -(h + f) / 2 }; },

  // Several uncertain clues [[mean, spread], ...] make one belief. Each counts as much as it is reliable, 1 ÷ spread².
  fuse(clues) { const t = clues.map(c => 1 / c[1] ** 2), sum = t.reduce((a, b) => a + b, 0); return { w: t.map(v => v / sum), m: clues.reduce((s, c, i) => s + t[i] * c[0], 0) / sum, sd: Math.sqrt(1 / sum) }; },

  // A network of on and off cells that stores patterns of −1 and 1 in the wires between them (Hopfield). cut is the share of wires that are gone.
  store(P, cut = 0, seed = 1) { const n = P[0].length, r = Stat.rng(seed), W = Array.from({ length: n }, () => new Float64Array(n)); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const gone = r() < cut; W[i][j] = W[j][i] = gone ? 0 : P.reduce((s, p) => s + p[i] * p[j], 0) / n; } return W; },
  recall(W, x, rounds = 8) { let a = x.slice(); for (let k = 0; k < rounds; k++) a = a.map((v, i) => { let t = 0; for (let j = 0; j < a.length; j++) t += W[i][j] * a[j]; return Math.abs(t) < 1e-9 ? v : Math.sign(t); }); return a; },

  // A memory that fades: e to the minus time ÷ strength. Every review brings it back to 1 and makes it stronger, and more so if it was nearly gone.
  fade: (t, S) => Math.exp(-t / S),
  reviews(days, { first = 1.5, gain = 2.8 } = {}) { const parts = [{ from: 0, S: first }]; for (const d of days.slice().sort((a, b) => a - b)) { const p = parts.at(-1), R = Mind.fade(d - p.from, p.S); parts.push({ from: d, S: p.S * (1 + gain * (1 - R)) }); } return { parts, at: t => { const p = parts.findLast(p => p.from <= t) || parts[0]; return Mind.fade(Math.max(0, t - p.from), p.S); } }; },
  // How easily a fact comes to mind (ACT-R): every use counts, old uses count less.
  ease: (ages, d = 0.5) => Math.log(ages.reduce((s, t) => s + Math.max(0.01, t) ** -d, 0)),
  // Chance to remember each of n words. A desk holds `size` words, a new word pushes out a random one, and every step on the desk stores a word with chance r. later: true empties the desk first.
  list(n, size, r, later) { return Array.from({ length: n }, (_, i) => { let on = 1 - r, lost = 0; for (let j = i + 1; j < n; j++) { const out = j >= size ? 1 / size : 0; lost += on * out; on *= (1 - out) * (1 - r); } return 1 - lost - (later ? on : 0); }); },
  // One round of learning from surprise (Rescorla and Wagner). V holds what each cue predicts, on says which cues are there.
  learn(V, on, outcome, rate) { const miss = outcome - V.reduce((s, v, i) => s + (on[i] ? v : 0), 0); return V.map((v, i) => v + (on[i] ? rate * miss : 0)); },
  // Learning inside a trial. The cue comes at step `cue`, juice at step `juice`. Gives the surprise at every step after `trials` rounds. V[t] is what is expected just after step t.
  surprise(trials, { steps = 10, cue = 2, juice = 7, gamma = 0.95, rate = 0.25, missing = false } = {}) { const V = Array(steps).fill(0), go = (gift, learn) => Array.from({ length: steps }, (_, t) => { const before = t ? V[t - 1] : 0, d = (t === juice ? gift : 0) + gamma * V[t] - before; if (learn && t - 1 >= cue && t <= juice) V[t - 1] += rate * d; return d; }); for (let k = 0; k < trials; k++) go(1, true); return { d: go(missing ? 0 : 1, false), V: V.slice() }; },

  // Similarity to every stored example, with weights w for the two directions, and the share that speaks for class 1.
  like: (a, b, c, w = [0.5, 0.5]) => Math.exp(-c * 2 * Math.hypot(w[0] * (a[0] - b[0]), w[1] * (a[1] - b[1]))),
  recalled({ X, y }, p, c, w) { let one = 0, all = 0; X.forEach((x, i) => { const s = Mind.like(x, p, c, w); all += s; if (y[i]) one += s; }); return all > 1e-300 ? one / all : 0.5; },
  // Rules about the numbers 1 to 100. Shorter rules start with a better chance, and a rule with few numbers gains more from every example that fits.
  RULES: [['even', x => x % 2 === 0, 1], ['odd', x => x % 2 === 1, 1], ['multiples of 3', x => x % 3 === 0, 1.5], ['multiples of 4', x => x % 4 === 0, 1.5], ['multiples of 5', x => x % 5 === 0, 1.5], ['multiples of 10', x => x % 10 === 0, 1.5], ['powers of 2', x => [2, 4, 8, 16, 32, 64].includes(x), 2], ['squares', x => Number.isInteger(Math.sqrt(x)), 2], ...Array.from({ length: 91 }, (_, i) => [`${i + 1} to ${i + 10}`, x => x > i && x <= i + 10, 5.5]), ['all numbers', () => true, 2]].map(([name, has, long]) => ({ name, long, set: Array.from({ length: 100 }, (_, i) => i + 1).filter(has) })),
  rules(seen) { const p = Mind.RULES.map(h => (seen.every(x => h.set.includes(x)) ? Math.exp(-h.long) / h.set.length ** seen.length : 0)), t = p.reduce((a, b) => a + b, 0), P = p.map(v => (t ? v / t : 0)); return { P, next: Array.from({ length: 100 }, (_, i) => P.reduce((s, v, k) => s + (Mind.RULES[k].set.includes(i + 1) ? v : 0), 0)) }; },

  // What a gain or a loss feels like, and what a chance feels like (prospect theory).
  feel: (x, loss = 2.25, a = 0.88) => (x >= 0 ? x ** a : -loss * (-x) ** a),
  weigh: (p, g = 0.65) => (p <= 0 ? 0 : p >= 1 ? 1 : p ** g / (p ** g + (1 - p) ** g) ** (1 / g)),
  // Evidence that drifts with speed v and wobbles until it meets a limit at a or −a. walk gives one run, share and wait the exact chance to end at a and the average time.
  walk(v, a, seed, { z = 0, dt = 0.01, most = 1000 } = {}) { const r = Stat.rng(seed), out = [z]; while (Math.abs(out.at(-1)) < a && out.length < most) out.push(out.at(-1) + v * dt + Math.sqrt(dt) * Stat.gauss(r)); return out; },
  share: (v, a, z = 0) => (Math.abs(v) < 1e-9 ? (z + a) / (2 * a) : (1 - Math.exp(-2 * v * (z + a))) / (1 - Math.exp(-4 * v * a))),
  wait: (v, a) => (Math.abs(v) < 1e-9 ? a * a : a / v * Math.tanh(v * a)),

  // A town of rooms on a grid. walls is a list of [room, room] that are closed. steps gives the chance to go from room to room on a random walk.
  town(w, h, walls = []) { const shut = new Set(walls.flatMap(([a, b]) => [`${a},${b}`, `${b},${a}`])); return Array.from({ length: w * h }, (_, i) => { const x = i % w, y = Math.floor(i / w), near = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h).map(([a, b]) => b * w + a).filter(j => !shut.has(`${i},${j}`)); return Array.from({ length: w * h }, (_, j) => (near.includes(j) ? 1 / near.length : 0)); }); },
  // How often you expect to be in each room from now on, later visits counting less: the inverse of I − g · T.
  visits: (T, g) => M.inv(T.map((r, i) => r.map((v, j) => +(i === j) - g * v))),

  // How likely each goal is for someone who came from `start` and is now at `now`, if detours are unlikely.
  goals(start, now, places, care) { const d = (a, b) => V.len(V.sub(a, b)); return Learn.softmax(places.map(g => -care * (d(start, now) + d(now, g) - d(start, g)))); },
  // Words and worlds (rational speech acts). truth[u][w] is 1 if word u is true in world w. Every row of the answers adds up to 1.
  speech(truth, care = 1) { const share = r => { const t = r.reduce((a, b) => a + b, 0); return r.map(v => (t ? v / t : 0)); }, L0 = truth.map(share), S1 = truth[0].map((_, w) => share(L0.map(r => (r[w] ? r[w] ** care : 0)))), L1 = truth.map((_, u) => share(S1.map(r => r[u]))); return { L0, S1, L1 }; },
};
// Words inside the picture, larger than the marks of an axis.
const word = (id, x, y, text, col = 'ink', more) => tag(id, x, y, text, { col, size: 16, ...more });
if (typeof module !== 'undefined') module.exports = { Mind };
