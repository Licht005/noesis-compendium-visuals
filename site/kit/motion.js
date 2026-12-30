// Tools for the chapter on machines that move: a robot arm, control, maps from laser beams, paths round obstacles, and robots in groups.
const Motion = {
  // An arm with two parts in the plane. Angles in radians, the second one is measured from the first part.
  arm: ([a, b], [l, m] = [1.6, 1.3]) => [[l * Math.cos(a), l * Math.sin(a)], [l * Math.cos(a) + m * Math.cos(a + b), l * Math.sin(a) + m * Math.sin(a + b)]],
  // Both ways to put the hand at p, elbow up (1) or down (−1). Outside its reach the arm stretches towards p, or folds as far as it can.
  reach(p, side = 1, [l, m] = [1.6, 1.3]) { const c = Math.max(-1, Math.min(1, (p[0] ** 2 + p[1] ** 2 - l * l - m * m) / (2 * l * m))), b = -side * Math.acos(c); return [Math.atan2(p[1], p[0]) - Math.atan2(m * Math.sin(b), l + m * Math.cos(b)), b]; },
  // How the hand moves when the joints turn a little (the Jacobian).
  slope([a, b], [l, m] = [1.6, 1.3]) { const s = m * Math.sin(a + b), c = m * Math.cos(a + b); return [[-l * Math.sin(a) - s, -s], [l * Math.cos(a) + c, c]]; },
  // The joint step for a hand step d. calm keeps it small where the arm is nearly straight (damped least squares).
  nudge(q, d, calm = 0, L) { const J = Motion.slope(q, L), A = M.mul(J, M.T(J)), k = calm * calm + 1e-12, a = A[0][0] + k, b = A[0][1], c = A[1][1] + k, D = a * c - b * b; return M.mul(M.T(J), [(c * d[0] - b * d[1]) / D, (a * d[1] - b * d[0]) / D]); },

  // A joint with weight on it follows a goal: push = P · error + I · sum of errors − D · speed. Gives its place every 0.02 s.
  steer({ P, I = 0, D = 0 }, { goal = 1, load = 0, secs = 6, rub = 0.5, late = 0 } = {}) { const dt = 0.005, x = [0], out = [0]; let v = 0, s = 0; for (let i = 0; i < secs / dt; i++) { const y = x[Math.max(0, i - Math.round(late / dt))], e = goal - y; s += e * dt; v += (P * e + I * s - D * v - rub * v - load) * dt; v = Math.max(-1e4, Math.min(1e4, v)); x.push(Math.max(-1e3, Math.min(1e3, x[i] + v * dt))); if (i % 4 === 3) out.push(x[i + 1]); } return out; },

  // Two shaky measurements of the same thing, each as [middle, spread]. The surer one counts more.
  fuse([a, s], [b, t]) { const u = 1 / (s * s), w = 1 / (t * t); return [(a * u + b * w) / (u + w), Math.sqrt(1 / (u + w))]; },
  // How far a beam gets from p in direction a until it meets a wall, a list of [x1, y1, x2, y2].
  beam(p, a, walls, far = 99) { const d = [Math.cos(a), Math.sin(a)]; let best = far; for (const [x, y, u, v] of walls) { const e = [u - x, v - y], D = d[0] * e[1] - d[1] * e[0]; if (Math.abs(D) < 1e-12) continue; const f = [x - p[0], y - p[1]], t = (f[0] * e[1] - f[1] * e[0]) / D, k = (f[0] * d[1] - f[1] * d[0]) / D; if (t > 1e-9 && k >= -1e-9 && k <= 1 + 1e-9 && t < best) best = t; } return best; },
  // Write one beam into a map of beliefs (log-odds). The map covers [x0, y0] and up, with cells of size w, row 0 at the bottom.
  mark(L, p, a, r, hit, { x0, y0, w, yes = 0.85, no = 0.4 }) { const seen = new Set(), at = d => [Math.floor((p[1] + d * Math.sin(a) - y0) / w), Math.floor((p[0] + d * Math.cos(a) - x0) / w)], end = at(r + w * 0.02).join(); for (let d = 0; d < r; d += w / 5) { const [i, j] = at(d), k = i + ',' + j; if (k === end || seen.has(k) || !(L[i]?.[j] > -99)) continue; seen.add(k); L[i][j] = Math.max(-6, L[i][j] - no); } const [i, j] = at(r + w * 0.02); if (hit && L[i]?.[j] > -99) L[i][j] = Math.min(6, L[i][j] + yes); return L; },

  // Shortest way over a map of costs from cell a to cell b. Going to a neighbour costs its length times the mean cost of the two cells. A cost of Infinity is a wall, and nobody cuts its corners.
  way(C, a, b) {
    const h = C.length, w = C[0].length, D = new Float64Array(h * w).fill(Infinity), from = new Int32Array(h * w).fill(-1), done = new Uint8Array(h * w), heap = [[0, a[0] * w + a[1]]]; D[a[0] * w + a[1]] = 0;
    const push = x => { let i = heap.push(x) - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const p = (i - 1) >> 1; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    while (heap.length) { const [d, k] = pop(); if (done[k]) continue; done[k] = 1; const i = Math.floor(k / w), j = k % w; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const y = i + p, x = j + q; if ((!p && !q) || y < 0 || x < 0 || y >= h || x >= w || (p && q && (C[i][x] === Infinity || C[y][j] === Infinity))) continue; const e = d + Math.hypot(p, q) * (C[i][j] + C[y][x]) / 2, m = y * w + x; if (e < D[m]) { D[m] = e; from[m] = k; push([e, m]); } } }
    const path = []; let k = b[0] * w + b[1]; if (D[k] < Infinity) while (k >= 0) { path.push([Math.floor(k / w), k % w]); k = from[k]; } return { path: path.reverse(), cost: D[b[0] * w + b[1]], D };
  },

  // A path as a rubber band: it wants to be smooth and to stay out of round obstacles [x, y, radius]. Both ends are fixed.
  bend(path, stones, { rounds = 300, smooth = 10, keep = 100, rate = 0.004, room = 0.3 } = {}) {
    let X = path.map(p => p.slice()); const n = X.length;
    for (let t = 0; t < rounds; t++) { const G = X.map(() => [0, 0]); for (let i = 1; i < n - 1; i++) for (const k of [0, 1]) { const c = X[i - 1][k] - 2 * X[i][k] + X[i + 1][k]; G[i - 1][k] += 2 * smooth * c; G[i][k] -= 4 * smooth * c; G[i + 1][k] += 2 * smooth * c; } for (const [x, y, r] of stones) X.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y) || 1e-6, m = r + room - d; if (m > 0) { G[i][0] -= 2 * keep * m * (p[0] - x) / d; G[i][1] -= 2 * keep * m * (p[1] - y) / d; } }); X = X.map((p, i) => (i && i < n - 1 ? [p[0] - rate * G[i][0], p[1] - rate * G[i][1]] : p)); }
    return X;
  },
  rough: X => X.slice(2).reduce((s, p, i) => s + (p[0] - 2 * X[i + 1][0] + X[i][0]) ** 2 + (p[1] - 2 * X[i + 1][1] + X[i][1]) ** 2, 0),
  gap: (X, stones) => Math.min(...X.flatMap(p => stones.map(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) - r))),

  // Metres until a car stands: it rolls on while the driver reacts, and then it brakes. Speed in m/s.
  stop: (v, react, brake) => v * react + v * v / (2 * brake),
  // Success counted in a few trials: between which shares may the truth lie (95%, after Wilson)?
  trust(k, n, z = 1.96) { const p = k / n, d = 1 + z * z / n, m = (p + z * z / (2 * n)) / d, h = z / d * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, m - h), Math.min(1, m + h)]; },
  // Chance that at least two of three parts fail when each fails with chance p.
  two: p => 3 * p * p * (1 - p) + p ** 3,

  // Everyone moves to the average of itself and its k nearest friends. The friends are chosen once, at the start, and friendship goes both ways.
  friends(X, k) { const F = X.map((p, i) => new Set(X.map((q, j) => [V.len(V.sub(p, q)), j]).filter(e => e[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, k).map(e => e[1]))); F.forEach((f, i) => f.forEach(j => F[j].add(i))); return F.map(f => [...f]); },
  meet: (X, F) => X.map((p, i) => V.scale(1 / (F[i].length + 1), F[i].reduce((s, j) => V.add(s, X[j]), p))),
  // One step of a flock: keep apart, fly the same way, stay together.
  flock(X, W, { apart = 1.5, same = 0.5, close = 0.3, dt = 0.1, top = 2, near = 1, see = 3 } = {}) {
    const N = X.map((p, i) => { let a = [0, 0], w = [0, 0], m = [0, 0], n = 0; X.forEach((q, j) => { if (j === i) return; const d = V.len(V.sub(p, q)); if (d < see) { n++; w = V.add(w, W[j]); m = V.add(m, q); } if (d < near) a = V.add(a, V.scale(1 / Math.max(0.05, d) - 1 / near, V.sub(p, q))); }); let v = V.add(W[i], V.scale(apart, a)); if (n) v = V.add(v, V.add(V.scale(same, V.sub(V.scale(1 / n, w), W[i])), V.scale(close, V.sub(V.scale(1 / n, m), p)))); const l = V.len(v); return l > top ? V.scale(top / l, v) : v; });
    return [X.map((p, i) => V.add(p, V.scale(dt, N[i]))), N];
  },
  // Legs that listen to each other: every leg has a phase and pulls the others towards the wanted differences.
  gait(start, want, { pull = 1, pace = TAU, secs = 6, dt = 0.02 } = {}) { let f = start.slice(); const out = [f]; for (let t = 0; t < secs / dt; t++) { f = f.map((a, i) => a + dt * (pace + pull * f.reduce((s, b, j) => s + Math.sin(b - a - (want[j] - want[i])), 0))); out.push(f); } return out; },
};
// A car seen from above, in the middle of p, looking in direction a.
const carTop = (id, p, a, col, size = 1) => { const at = (x, y) => [p[0] + size * (x * Math.cos(a) - y * Math.sin(a)), p[1] + size * (x * Math.sin(a) + y * Math.cos(a))]; return [area(id + 'b', [[-0.42, -0.2], [0.34, -0.2], [0.42, -0.12], [0.42, 0.12], [0.34, 0.2], [-0.42, 0.2]].map(q => at(...q)), col, { alpha: 5 }), area(id + 'w', [[0.02, -0.15], [0.17, -0.12], [0.17, 0.12], [0.02, 0.15]].map(q => at(...q)), col === 'ink' ? 'soft' : 'white', { alpha: 5, edge: false })]; };
// A round shape.
const disc = (id, [x, y], r, col, more) => area(id, span(0, TAU, 36).slice(0, -1).map(a => [x + r * Math.cos(a), y + r * Math.sin(a)]), col, more);
if (typeof module !== 'undefined') module.exports = { Motion };
