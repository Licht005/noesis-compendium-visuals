{
const unit = p => p;
// Steps 1 and 2 share one system. Its last column is the right-hand side.
const SYS = [[2, 1, 1, 7], [4, 3, 3, 19], [6, 5, 9, 43]], A3 = SYS.map(r => r.slice(0, 3)), L3 = [[1, 0, 0], [2, 1, 0], [3, 2, 1]], U3 = [[2, 1, 1], [0, 1, 1], [0, 0, 4]];
const reduce = s => { const [a, b, c] = SYS, r2 = V.sub(b, V.scale(s.r21, a)); return [a, r2, V.sub(V.sub(c, V.scale(s.r31, a)), V.scale(s.r32, r2))]; };
const stairs = s => { const R = reduce(s); return Math.max(Math.abs(R[1][0]), Math.abs(R[2][0]), Math.abs(R[2][1])) < 1e-9; };
const down = b => { const y = []; for (let i = 0; i < 3; i++) y[i] = b[i] - y.reduce((t, v, j) => t + L3[i][j] * v, 0); return y; };
const up = y => { const x = [0, 0, 0]; for (let i = 2; i >= 0; i--) x[i] = (y[i] - V.dot(U3[i], x)) / U3[i][i]; return x; };
const symm = s => [[s.ca, s.cb], [s.cb, s.cc]], rest = s => s.cc - s.cb * s.cb / s.ca;
const dir = s => { const a = s.look * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; }, steady = s => { const x = dir(s), y = M.mul(s.EA, x), l = V.len(y); return l < 1e-9 || Math.abs(V.det2(x, y)) / l < 0.02; };
const POW = [[2, 1], [1, 2]], walk = (s, k) => { let x = V.unit(s.p0); for (let i = 0; i < k; i++) x = V.unit(M.mul(POW, x)); return x; };
const eigA = s => { const back = M.inv(s.P); return back && M.mul(M.mul(s.P, M.diag(s.lam)), back); };
const three = s => { const back = M.inv(s.P); if (!back) return M.id(2); const a = back, b = M.mul(M.diag(s.lam), back), c = M.mul(s.P, b), t = s.tour; return t <= 1 ? M.mix(M.id(2), a, t) : t <= 2 ? M.mix(a, b, t - 1) : M.mix(b, c, t - 2); };
// Gram-Schmidt on two columns, drawn in three moves.
const gram = s => { const [a, b] = M.T(s.G), la = V.len(a); if (la < 1e-9) return null; const q1 = V.scale(1 / la, a), r12 = V.dot(q1, b), left = V.sub(b, V.scale(r12, q1)), r22 = V.len(left); return r22 < 1e-9 ? null : { a, b, q1, q2: V.scale(1 / r22, left), left, R: [[la, r12], [0, r22]] }; };
// SVD of a 2 by 2 matrix with V as a pure turn. If the matrix mirrors, the mirror goes into the last turn.
const svd2 = A => { const [f, g] = M.svd(A); let v1 = f.v; if (v1[0] < -1e-12 || (Math.abs(v1[0]) < 1e-12 && v1[1] < 0)) v1 = V.scale(-1, v1); const v2 = [-v1[1], v1[0]], y1 = M.mul(A, v1), y2 = M.mul(A, v2), u1 = f.s > 1e-9 ? V.unit(y1) : [1, 0], u2 = g.s > 1e-9 ? V.unit(y2) : [-u1[1], u1[0]]; return { s: [f.s, g.s > 1e-9 ? g.s : 0], U: M.cols(u1, u2), V: M.cols(v1, v2) }; };
const degrees = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
const ride = s => { const d = svd2(s.SA), t = s.ride, back = -degrees(M.col(d.V, 0)), on = degrees(M.col(d.U, 0)), flip = M.det(d.U) < 0 ? -1 : 1, one = M.turn(back * Math.min(1, t)), mid = M.diag(d.s.map(x => 1 + (x - 1) * Math.max(0, Math.min(1, t - 1)))), z = Math.max(0, t - 2); return M.mul(M.turn(on * z), M.mul([[1, 0], [0, 1 + (flip - 1) * z]], M.mul(mid, one))); };
// Made-up measurements for the PCA step, already centred.
const CLOUD = (() => { let seed = 23; const u = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), P = Array.from({ length: 60 }, () => { const a = g(); return [2.1 * a, 0.45 * a + 0.35 * g()]; }), m = V.scale(1 / 60, P.reduce(V.add)); return P.map(p => V.sub(p, m)); })();
const cov = P => [0, 1].map(i => [0, 1].map(j => P.reduce((t, p) => t + p[i] * p[j], 0) / P.length)), SD = cov(CLOUD).map((r, i) => Math.sqrt(r[i]));
const cloud = s => (s.unit === 'raw' ? CLOUD : CLOUD.map(p => p.map((x, i) => 1.5 * x / SD[i])));
const WORDS = ['goal', 'team', 'vote', 'law'], TOPICS = [[3, 2, 0, 0], [0, 1, 3, 2]], docs = s => [[2, 0], [0, 2], [s.mixA, s.mixB]];

Kit.add({
  id: 'decompositions', tab: 'Decompositions', title: 'Matrix decompositions',
  intro: '12 is easier to handle as 3 × 4, and a matrix is easier to handle as a product of simple ones. These are the most useful ways to split it.',
  state: { r21: 0, r31: 0, r32: 0, rhs: [2, 2, 2], sub: 0, ca: 4, cb: 2, cc: 5, EA: [[3, 1], [0, 2]], look: 60, p0: [1, -0.5], k: 0, P: [[2, -1], [1, 1]], lam: [2, 0.5], tour: 0, n: 3, G: [[3, 1], [1, 3]], build: 0, SA: [[2, 1], [0, 1.5]], ride: 0, unit: 'raw', press: 0, mixA: 1, mixB: 1, word: [0, 0] },
  names: { rhs: 'b', EA: 'A', p0: 'Start', P: 'P (eigenvectors)', lam: 'Eigenvalues', G: 'A', SA: 'A' },
  steps: [
    { name: 'Elimination', title: 'Clear out the corner', mode: 'grid',
      text: 'Three equations with three unknowns are hard to read. <b>Gaussian elimination</b> subtracts multiples of one row from the rows below until the lower corner is all zeros. That staircase is called <b>row echelon form</b>. Find the right multiples yourself.',
      table: s => { const R = reduce(s); return { w: 4.7, h: 3.75, items: [{ id: 'l', kind: 'bracket', x: 0.02, y: 0.75, w: 4.66, h: 3 }, ...['x', 'y', 'z', 'total'].map((t, j) => note('h' + t, j + (j === 3 ? 0.6 : 0.1), 0, t, { h: 0.7 })), ...R.flatMap((r, i) => r.map((v, j) => { const low = j < i, zero = Math.abs(v) < 1e-9; return { id: `r${i}${j}`, x: j + (j === 3 ? 0.6 : 0.1), y: 0.75 + i, text: n2(v), tone: low ? (zero ? 'v' : '') : j === 3 ? 'k' : 'q', ring: low && !zero, dim: low && zero }; }))] }; },
      rows: s => (stairs(s) ? [['Row 3', '4z = 12, so z = 3'], ['Row 2', 'y + 3 = 5, so y = 2'], ['Row 1', '2x + 2 + 3 = 7, so x = 1']] : [['Still to clear', `${[[1, 0], [2, 0], [2, 1]].filter(([i, j]) => Math.abs(reduce(s)[i][j]) > 1e-9).length} of 3`]]),
      worked: s => (stairs(s) ? 'Now read it from the bottom up. This is called <b>back substitution</b>.' : 'Start with the first column: how many times does row 1 have to be taken from row 2 to turn its first number into 0?'),
      more: 'Clearing the upper corner as well, and making the diagonal 1, gives the <b>reduced</b> row echelon form, RREF for short.',
      controls: [{ key: 'r21', label: 'Row 2 minus row 1 ×', min: 0, max: 4, step: 0.5 }, { key: 'r31', label: 'Row 3 minus row 1 ×', min: 0, max: 4, step: 0.5 }, { key: 'r32', label: 'Then row 3 minus new row 2 ×', min: 0, max: 4, step: 0.5 }],
      try: { say: 'turn the three outlined numbers into 0.', show: { r21: 2, r31: 3, r32: 2 }, ok: stairs, won: 'You used 2, 3 and 2. Keep them in mind for the next step.' } },
    { name: 'LU', title: 'Write the work down once', mode: 'grid',
      text: 'The multiples 2, 3 and 2 go into a <b>lower</b> triangular matrix L, and the staircase is the <b>upper</b> one, U. Then A = LU. To solve Ax = b, first go down through L for y, then up through U for x.',
      table: s => { const y = down(s.rhs), x = up(y), k = s.sub, seen = [k > 0, k > 1, k > 2], seenX = [k > 5, k > 4, k > 3]; const lookM = (on, tone) => (i, j) => ({ tone: tone(i, j), ring: on === i }), vecs = (id, v, X, Y, name, tone, show) => sheet(id, v.map(t => [t]), X, Y, { name, look: i => ({ tone: show[i] ? tone : '', text: show[i] ? n2(v[i]) : '?' }) }); return { w: 6.6, h: 7.7, items: [...sheet('L', L3, 0.1, 0.75, { name: 'L', look: (i, j) => ({ tone: j < i ? 'v' : '', dim: j > i, ring: j < i && k - 1 === i }) }), ...vecs('y', y, 3.5, 0.75, 'y', 'k', seen), note('e1', 4.5, 1.75, '='), ...sheet('b', s.rhs.map(t => [t]), 5.5, 0.75, { name: 'b' }), ...sheet('U', U3, 0.1, 4.7, { name: 'U', look: (i, j) => ({ tone: j >= i ? 'q' : '', dim: j < i, ring: j >= i && k > 3 && 6 - k === i }) }), ...vecs('x', x, 3.5, 4.7, 'x', 'v', seenX), note('e2', 4.5, 5.7, '='), ...vecs('z', y, 5.5, 4.7, 'y', 'k', seen)] }; },
      rows: s => { const y = down(s.rhs), x = up(y), k = s.sub; return k === 0 ? [['Next', 'solve the top row of L for y₁']] : k < 4 ? [[`y${sub(k)}`, `${n2(s.rhs[k - 1])}${L3[k - 1].slice(0, k - 1).map((l, j) => ` − ${l} × ${br(y[j])}`).join('')} = ${n2(y[k - 1])}`]] : [[`x${sub(7 - k)}`, `(${n2(y[6 - k])}${U3[6 - k].slice(7 - k).map((u, j) => ` − ${u} × ${br(x[7 - k + j])}`).join('')}) ÷ ${U3[6 - k][6 - k]} = ${n2(x[6 - k])}`]]; },
      worked: s => (s.sub === 6 ? `Check: A x = ${vec(M.mul(A3, up(down(s.rhs))))}, which is b. ` : '') + 'If b changes, only these six small sums are needed again. L and U stay the same.',
      more: 'That is why this split is popular: solving for a thousand different b costs very little. If rows have to be swapped first, a permutation matrix joins in and it becomes PLU.',
      controls: [{ key: 'sub', label: 'Numbers found:', min: 0, max: 6, step: 1, show: x => `${Math.round(x)} of 6` }], nums: ['rhs'], sweep: { key: 'sub', path: [0, 6], ms: 9000, whole: true } },
    { name: 'Cholesky', extra: true, title: 'The square root of a matrix', mode: 'grid',
      text: 'If a matrix is symmetric and positive definite (the bowl from the first lesson), one triangle is enough: <b>A = LLᵀ</b>. It takes about half the work of LU. It is also a test. If a square root of a negative number turns up, the matrix was not positive definite.',
      table: s => { const d = rest(s), a = Math.sqrt(s.ca), b = s.cb / a, ok = d >= -1e-12, c = ok ? Math.sqrt(Math.max(0, d)) : '?'; return { w: 8.2, h: 2.8, items: [...sheet('a', symm(s), 0.1, 0.75, { name: 'A', look: () => ({ tone: 'q' }) }), note('e', 2.1, 1.25, '='), ...sheet('l', [[a, 0], [b, c]], 3.1, 0.75, { name: 'L', look: (i, j) => ({ tone: j > i ? '' : 'k', dim: j > i, ring: i + j === 2 && !ok }) }), note('x', 5.1, 1.25, '×'), ...sheet('t', [[a, b], [0, c]], 6.1, 0.75, { name: 'Lᵀ', look: (i, j) => ({ tone: j < i ? '' : 'v', dim: j < i, ring: i + j === 2 && !ok }) })] }; },
      rows: s => [['L₁₁', `√${n2(s.ca)} = ${n2(Math.sqrt(s.ca))}`], ['L₂₁', `${n2(s.cb)} ÷ ${n2(Math.sqrt(s.ca))} = ${n2(s.cb / Math.sqrt(s.ca))}`], ['L₂₂', `√(${n2(s.cc)} − ${n2(s.cb * s.cb / s.ca)}) = ${rest(s) < -1e-12 ? 'not possible' : n2(Math.sqrt(Math.max(0, rest(s))))}`]],
      worked: s => (rest(s) < -1e-12 ? `There is no real square root of ${n2(rest(s))}. This matrix is not positive definite.` : rest(s) < 1e-12 ? 'Exactly 0: this one is only positive semi-definite, right on the edge.' : 'Every square root worked, so A is positive definite.'),
      controls: [{ key: 'ca', label: 'A₁₁', min: 1, max: 6, step: 0.5 }, { key: 'cb', label: 'A₁₂ and A₂₁', min: -5, max: 5, step: 0.5 }, { key: 'cc', label: 'A₂₂', min: 1, max: 6, step: 0.5 }],
      try: { say: 'make the factorisation fail.', show: { ca: 4, cb: 5, cc: 5 }, ok: s => rest(s) < -1e-12, won: 'Large numbers off the diagonal turn the bowl into a saddle.' } },
    { name: 'Eigenvectors', title: 'Arrows that do not turn', r: 3.7,
      text: 'Most arrows change direction when a matrix acts on them. A few only get longer, shorter or flipped. Those are the <b>eigenvectors</b>, and the stretch factor λ is the <b>eigenvalue</b>. Turn x until A x lines up with it.',
      draw: s => { const x = dir(s), hit = steady(s); return [circle('one', unit, 'soft', { w: 1.6, dash: [5, 5] }), circle('all', by(s.EA), 'v', { w: 1.8, alpha: 0.6 }), path('ln', [V.scale(-9, x), V.scale(9, x)], 'soft', { w: 1.4, dash: [3, 6], alpha: hit ? 0 : 1 }), path('hit', [V.scale(-9, x), V.scale(9, x)], 'v', { w: 7, alpha: hit ? 0.3 : 0 }), arrow('y', O, M.mul(s.EA, x), 'v', hit ? 'A x, same line' : 'A x', { w: 6 }), arrow('x', O, x, 'q', 'x', { w: 5 })]; },
      rows: s => { const x = dir(s), y = M.mul(s.EA, x), zero = V.len(y) < 1e-9, t = zero ? 0 : V.angle(x, y); return [['x', vec(x)], ['A x', vec(y)], ['Turned by', zero ? 'nothing left' : `${n2(t, 1)}°`], ...(steady(s) ? [['λ', n2(V.dot(x, y))]] : [])]; },
      worked: s => { const e = M.eig2(s.EA); return e ? 'Every point of the circle lands on the pink curve. Watch for the moment when both arrows share one line.' : 'This matrix turns every arrow, so there is nothing to find here. Try other numbers in A.'; },
      more: s => { const e = M.eig2(s.EA), t = M.trace(s.EA), d = M.det(s.EA); return `To calculate eigenvalues, solve det(A − λI) = 0. Here that is λ² − ${br(t)}λ + ${br(d)} = 0. ${e ? `The solutions are ${n2(e.l[0])} and ${n2(e.l[1])}. They add up to the trace and multiply to the determinant.` : 'It has no real solution.'}`; },
      controls: [{ key: 'look', label: 'Direction of x', min: 0, max: 360, step: 1, show: x => Math.round(x) + '°' }], nums: ['EA'], sweep: { key: 'look', path: [60, 240, 60], ms: 9000 },
      try: { say: 'find a direction that A does not turn.', show: { EA: [[3, 1], [0, 2]], look: 135 }, ok: steady, won: 'There is usually a second one. Keep looking.' } },
    { name: 'Iteration', extra: true, title: 'Let the matrix find it for you', r: 3.4,
      text: `Turning x by hand is slow. <b>Power iteration</b> multiplies any arrow by A again and again, and resets its length each time. The arrow swings towards the eigenvector with the largest eigenvalue. Here A is ${mx(POW)}.`,
      draw: s => [path('goal', [[-9, -9], [9, 9]], 'v', { w: 7, alpha: 0.28 }), circle('one', p => V.scale(2.6, p), 'soft', { w: 1.4, dash: [5, 5] }), ...Array.from({ length: 9 }, (_, i) => arrow('t' + i, O, V.scale(2.6, walk(s, Math.min(i, s.k))), 'q', '', { w: 2.6, alpha: i < s.k ? 0.28 : 0 })), arrow('x', O, V.scale(2.6, walk(s, s.k)), 'q', s.k ? `after ${s.k}` : 'start', { w: 6 })],
      rows: s => { const x = walk(s, s.k), y = M.mul(POW, x), none = V.len(x) < 1e-9; return none ? [['Start', 'needs some length']] : [['Direction', vec(x)], ['Stretch now', V.dot(x, y), { max: 3, col: 'v' }], ['Still off by', `${n2(Math.min(V.angle(x, [1, 1]), 180 - V.angle(x, [1, 1])), 1)}°`]]; },
      worked: 'It finds only one eigenvector, but it works for enormous matrices.',
      more: 'The <b>QR algorithm</b> finds all eigenvalues by splitting and recombining until the matrix is triangular, which leads to the <b>Schur decomposition</b>. Inverse iteration, Arnoldi and Lanczos are relatives for special cases.',
      controls: [{ key: 'k', label: 'Rounds', min: 0, max: 8, step: 1 }], nums: ['p0'], sweep: { key: 'k', path: [0, 8], ms: 6000, whole: true },
      try: { say: 'find a start, not zero, that never gets there.', show: { p0: [1, -1], k: 6 }, ok: s => V.len(s.p0) > 1e-9 && Math.abs(s.p0[0] + s.p0[1]) < 1e-9, won: 'That is the other eigenvector, so it never turns. In practice you start with random numbers.' } },
    { name: 'Diagonalise', title: 'Look along the eigenvectors', r: 4.4, c: [0.5, 1], lattice: s => M.T(three(s)),
      text: 'With enough eigenvectors, <b>A = PDP⁻¹</b>. Three moves: P⁻¹ turns the eigenvectors into the axes, D stretches each axis by its eigenvalue, and P turns back. Slide through them.',
      draw: s => { const A = three(s), f = by(A), [p, q] = M.T(s.P); return [letter('f', f, 'v', { alpha: 1 }), arrow('p', O, f(p), 'q', 'eigenvector 1', { w: 5.5 }), arrow('q', O, f(q), 'k', 'eigenvector 2', { w: 5.5 })]; },
      rows: s => { const A = eigA(s), n = Math.round(s.n); return A ? [['A = PDP⁻¹', mx(A)], [`D to the power ${n}`, s.lam.map(l => n2(l ** n)).join(' and ')], [`A to the power ${n}`, mx(M.mul(M.mul(s.P, M.diag(s.lam.map(l => l ** n))), M.inv(s.P)))]] : [['P', 'has no inverse']]; },
      worked: s => (eigA(s) ? 'High powers of A become easy: only the two eigenvalues are raised to the power.' : 'Both eigenvectors lie on one line, so they are not a basis and this does not work.'),
      more: 'A symmetric matrix can always be split this way, and P is then orthogonal. That is the <b>spectral theorem</b>.',
      controls: [{ key: 'tour', label: 'Move', min: 0, max: 3, step: 0.01, show: x => (x === 0 ? 'start' : x <= 1 ? 'P⁻¹' : x <= 2 ? 'then D' : 'then P') }, { key: 'n', label: 'Power', min: 1, max: 6, step: 1 }], nums: ['P', 'lam'], sweep: { key: 'tour', path: [0, 1, 1, 2, 2, 3], ms: 9000 } },
    { name: 'QR', extra: true, title: 'Straighten the columns', r: 4, c: [1, 1.2],
      text: 'Any two independent columns can be turned into a clean pair at right angles with length 1. <b>Gram-Schmidt</b> shortens the first, takes away the part of the second that points along it, then shortens what is left. The clean arrows are <b>Q</b>, and the recipe back to A is <b>R</b>.',
      draw: s => { const g = gram(s), [a, b] = M.T(s.G), t = s.build, z = k => Math.max(0, Math.min(1, t - k)); const old = [arrow('a', O, a, 'q', 'column 1', { grab: 'G.0', w: 3, alpha: 0.45 }), arrow('b', O, b, 'k', 'column 2', { grab: 'G.1', w: 3, alpha: 0.45 })]; if (!g) return old; const q1 = V.mix(g.a, g.q1, z(0)), mid = V.mix(g.b, g.left, z(1)), q2 = t > 2 ? V.mix(g.left, g.q2, z(2)) : mid; return [...old, path('drop', [g.b, g.left], 'soft', { w: 2, dash: [5, 5], alpha: t > 1 ? 1 : 0 }), circle('one', unit, 'soft', { w: 1.4, dash: [5, 5] }), arrow('q1', O, q1, 'q', t >= 1 ? 'q₁' : '', { w: 6 }), arrow('q2', O, q2, 'k', t >= 3 ? 'q₂' : '', { w: 6 })]; },
      rows: s => { const g = gram(s); return g ? [['Q', mx(M.cols(g.q1, g.q2))], ['R', mx(g.R)], ['Q R', mx(M.mul(M.cols(g.q1, g.q2), g.R))]] : [['Q', 'needs two independent columns']]; },
      worked: s => { const g = gram(s); return g ? `R is triangular: column 1 is ${n2(g.R[0][0])}q₁, and column 2 is ${n2(g.R[0][1])}q₁ + ${n2(g.R[1][1])}q₂. QR is a steady way to find best fits, like the line in the Operations experiment.` : ''; },
      controls: [{ key: 'build', label: 'Move', min: 0, max: 3, step: 0.01, show: x => (x === 0 ? 'start' : x <= 1 ? 'shorten the first' : x <= 2 ? 'take away the overlap' : 'shorten the second') }], nums: ['G'], sweep: { key: 'build', path: [0, 1, 1, 2, 2, 3], ms: 8000 },
      try: { say: 'choose columns that already meet at a right angle, so there is no overlap to remove.', show: { G: [[3, -1], [1, 3]], build: 3 }, ok: s => { const g = gram(s); return !!g && Math.abs(g.R[0][1]) < 1e-9; }, won: 'R is now diagonal: only lengths had to change.' } },
    { name: 'SVD', title: 'Turn, stretch, turn', r: 3.4, lattice: s => M.T(ride(s)),
      text: 'Every matrix of any shape can be split as <b>A = UΣVᵀ</b>. First Vᵀ turns, then Σ stretches along the axes, then U turns again. The stretch factors σ are the <b>singular values</b>. A circle always becomes an ellipse.',
      draw: s => { const f = by(ride(s)), d = svd2(s.SA); return [circle('one', f, 'v', { w: 3 }), letter('f', p => f(V.scale(0.5, p)), 'v', { alpha: 1 }), arrow('a', O, f(M.col(d.V, 0)), 'q', s.ride >= 2 ? `σ₁ = ${n2(d.s[0])}` : 'v₁', { w: 5.5 }), arrow('b', O, f(M.col(d.V, 1)), 'k', s.ride >= 2 ? `σ₂ = ${n2(d.s[1])}` : 'v₂', { w: 5.5 })]; },
      rows: s => { const d = svd2(s.SA); return [['Vᵀ', mx(M.T(d.V))], ['Σ', mx(M.diag(d.s))], ['U', mx(d.U)], ['Rank', `${d.s.filter(x => x > 0).length}, the number of σ above 0`]]; },
      worked: s => (M.det(s.SA) < -1e-9 ? 'This matrix mirrors, so the last turn includes a flip.' : 'Large σ mark the directions that matter most.'),
      more: 'SVD also gives the <b>pseudo-inverse</b>, the closest thing to an inverse for any matrix: run the three moves backwards, and stretch by 1/σ wherever σ is not 0.',
      controls: [{ key: 'ride', label: 'Move', min: 0, max: 3, step: 0.01, show: x => (x === 0 ? 'start' : x <= 1 ? 'Vᵀ, turn' : x <= 2 ? 'Σ, stretch' : 'U, turn') }], nums: ['SA'], sweep: { key: 'ride', path: [0, 1, 1, 2, 2, 3], ms: 9000 },
      try: { say: 'change A so that one singular value is 0 and the ellipse is flat.', show: { SA: [[2, 1], [2, 1]], ride: 3 }, ok: s => { const d = svd2(s.SA); return d.s[0] > 0 && d.s[1] === 0; }, won: 'Rank 1: the whole plane ends up on one line.' } },
    { name: 'PCA', title: 'Keep what varies most', r: 5.2,
      text: 'Each dot is one thing with two measurements. <b>PCA</b> finds the direction in which the dots spread most (PC1) and the one at a right angle to it (PC2). Slide to keep only PC1: two numbers per dot become one.',
      draw: s => { const P = cloud(s), { l, v } = M.eig2(cov(P)); return [dots('p', P.map(p => V.mix(p, V.proj(p, v[0]), s.press)), 'ink', { size: 4 }), arrow('b', O, V.scale(1.6 * Math.sqrt(l[1]), v[1]), 'k', 'PC2', { w: 5 }), arrow('a', O, V.scale(1.6 * Math.sqrt(l[0]), v[0]), 'q', 'PC1', { w: 5 })]; },
      rows: s => { const { l } = M.eig2(cov(cloud(s))), t = l[0] + l[1]; return [['PC1 share', 100 * l[0] / t, { max: 100, col: 'q' }], ['PC2 share', 100 * l[1] / t, { max: 100, col: 'k' }], ['Covariance', mx(cov(cloud(s)))]]; },
      worked: s => (s.unit === 'raw' ? 'Raw numbers: the first measurement has the bigger spread, so it decides almost everything. Change its units and the answer changes.' : 'Standardised: each measurement has the same spread and gets an equal say. With only two of them the first direction is then always a diagonal. (Drawn 1.5 times larger.)'),
      more: 'The <b>covariance</b> table above says how the measurements vary together. Its eigenvectors are the PCA directions, and its eigenvalues say how much spread each one holds. <b>Kernel PCA</b> extends the idea to curved patterns.',
      controls: [{ type: 'choice', key: 'unit', label: 'Data', options: [['raw', 'As measured'], ['std', 'Standardised']] }, { key: 'press', label: 'Drop PC2', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], sweep: { key: 'press', path: [0, 1, 1, 0], ms: 7000 } },
    { name: 'NMF', extra: true, title: 'Parts that only add up', mode: 'grid', hint: 'Click a word count.',
      text: '<b>Non-negative matrix factorisation</b> splits a table into two with no negative numbers: X ≈ WH. Here the rows of X are documents and the columns are words. W says how much of each topic a document holds, and H says which words a topic uses.',
      table: s => { const X = M.mul(docs(s), TOPICS), [r, c] = s.word; return { w: 12.1, h: 4.6, items: [...sheet('w', docs(s), 0.1, 0.75, { name: 'W', look: i => ({ tone: i === r ? 'q' : '', ring: i === r }) }), note('t', 2.1, 1.75, '×', { w: 0.9 }), ...sheet('h', TOPICS, 3.1, 1.25, { name: 'H', look: (_, j) => ({ tone: j === c ? 'k' : '', ring: j === c }) }), note('e', 7.1, 1.75, '='), ...sheet('x', X, 8, 0.75, { name: 'X', tap: true, look: (i, j) => ({ tone: 'v', ring: i === r && j === c, say: `Document ${i + 1}, ${WORDS[j]}: ${n2(X[i][j])}` }) }), ...WORDS.flatMap((w, j) => [note('h' + w, 3.1 + j, 3.3, w, { h: 0.6 }), note('x' + w, 8 + j, 3.8, w, { h: 0.6 })])] }; },
      tap: (s, c) => ({ word: [c.i, c.j] }),
      rows: s => { const [r, c] = s.word, W = docs(s)[r]; return [[`Document ${r + 1}, “${WORDS[c]}”`, `${n2(W[0])} × ${TOPICS[0][c]} + ${n2(W[1])} × ${TOPICS[1][c]} = ${n2(V.dot(W, M.col(TOPICS, c)))}`]]; },
      worked: 'Topic 1 uses “goal” and “team”, topic 2 mostly “vote” and “law”. Nothing is ever subtracted, so each part is easy to read. Real data is only matched approximately, and these counts are made up.',
      controls: [{ key: 'mixA', label: 'Document 3, topic 1', min: 0, max: 3, step: 0.5 }, { key: 'mixB', label: 'Document 3, topic 2', min: 0, max: 3, step: 0.5 }],
      try: { say: 'make document 3 purely about sport.', show: { mixA: 2, mixB: 0 }, ok: s => s.mixA > 0 && s.mixB === 0, won: 'Its counts are now a multiple of the first topic.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Squeeze a picture</h2><p>A grey picture is a matrix of brightness values. SVD writes it as a sum of simple layers, most important first. Keep only the first few and see how much of the picture is already there. No other picture of the same rank comes closer.</p>
      <label>Layers kept: <output id="kko"></output><input id="kk" type="range" min="1" max="64" step="1" value="4"></label><div class="cols" id="sigmas" aria-hidden="true"></div><p id="squeeze" aria-live="polite"></p></div>
      <div class="pixels two"><div>Original<canvas id="i0" width="64" height="64"></canvas></div><div>Rebuilt<canvas id="i1" width="64" height="64"></canvas></div></div></div>`,
    mount() {
      const N = 64, A = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => { const x = c / N, y = r / N; if (Math.hypot(x - 0.76, y - 0.2) < 0.1) return 250; if (y > 0.82) return 70 + 20 * Math.sin(x * 40); if (x > 0.2 && x < 0.62 && y > 0.5) return x > 0.36 && x < 0.46 && y > 0.64 ? 40 : (x > 0.25 && x < 0.32 || x > 0.5 && x < 0.57) && y > 0.58 && y < 0.68 ? 235 : 150; if (y > 0.28 && y <= 0.5 && Math.abs(x - 0.41) < (y - 0.28) * 1.25) return 90; if (Math.hypot(x - 0.84, y - 0.6) < 0.11) return 60; if (Math.abs(x - 0.84) < 0.02 && y > 0.6) return 50; return 225 - 70 * y; }));
      const T = M.svd(A), all = T.reduce((t, x) => t + x.s ** 2, 0), rank = T.filter(t => t.s > T[0].s * 1e-9).length;
      const show = (id, B) => { const c = $(id).getContext('2d'), d = c.createImageData(N, N); B.forEach((r, i) => r.forEach((v, j) => { const p = 4 * (i * N + j); d.data[p] = d.data[p + 1] = d.data[p + 2] = v; d.data[p + 3] = 255; })); c.putImageData(d, 0, 0); };
      show('i0', A); $('sigmas').innerHTML = T.slice(0, 32).map(t => `<i style="height:${Math.max(1, 100 * Math.sqrt(t.s / T[0].s))}%"></i>`).join('');
      const draw = () => {
        const k = +$('kk').value, B = M.map(A, () => 0); for (const { s, u, v } of T.slice(0, k)) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) B[i][j] += s * u[i] * v[j];
        show('i1', B); $('kko').textContent = k; [...$('sigmas').children].forEach((e, i) => { e.style.opacity = i < k ? 1 : 0.28; });
        const n = k * (2 * N + 1), miss = Math.sqrt(T.slice(k).reduce((t, x) => t + x.s ** 2, 0) / all) * 100;
        $('squeeze').innerHTML = `The bars show the first 32 singular values (as square roots, so the small ones are visible). Kept: <b>${n}</b> numbers instead of ${N * N}${n < N * N ? `, or ${Math.round(n / N / N * 100)}%` : ', so this no longer saves anything'}. Error: <b>${n2(miss, 1)}%</b>. ${k >= rank ? 'Nothing is missing any more.' : ''}`;
      };
      $('kk').oninput = draw; draw();
    } },
  builder: {
    inputs: { P: { name: 'P', cls: 'q', about: 'The eigenvectors from step 6, as columns.', get: s => s.P }, lam: { name: 'Eigenvalues', cls: 'k', about: 'The two eigenvalues from step 6, as a vector.', get: s => s.lam }, U: { name: 'U', cls: 'q', about: 'The last turn of the SVD in step 8.', get: s => svd2(s.SA).U }, sig: { name: 'σ', cls: 'k', about: 'The two singular values from step 8.', get: s => svd2(s.SA).s }, W: { name: 'V', cls: 'v', about: 'V from the SVD in step 8. The first turn is its transpose.', get: s => svd2(s.SA).V }, A: { name: 'A', about: 'The matrix from step 4.', get: s => s.EA }, x: { name: 'x', cls: 'v', about: 'The starting arrow from step 5.', get: s => s.p0 } },
    vary: ['P', 'lam', 'SA', 'EA', 'p0'], blocks: ['matmul', 'diagonal', 'transpose', 'inverse', 'length', 'over', 'scale'],
    tasks: [
      { name: 'Rebuild from eigenvectors', say: 'Put P D P⁻¹ together to get the matrix of step 6.', goal: s => eigA(s) || M.id(2), recipe: { d: ['diagonal', 'lam'], m: ['matmul', 'd', 'i'], i: ['inverse', 'P'], r: ['matmul', 'P', 'm'], o: ['out', 'r'] }, remove: ['d'], done: 'Stretch along the eigenvectors, whatever direction they point in.' },
      { name: 'Rebuild from the SVD', say: 'Put U Σ Vᵀ together to get the matrix of step 8.', goal: s => s.SA, recipe: { d: ['diagonal', 'sig'], m: ['matmul', 'U', 'd'], t: ['transpose', 'W'], r: ['matmul', 'm', 't'], o: ['out', 'r'] }, remove: ['t'], done: 'Any matrix can be rebuilt this way, square or not.' },
      { name: 'One round of iteration', say: 'Multiply x by A, then bring the result back to length 1.', goal: s => V.unit(M.mul(s.EA, s.p0)), recipe: { m: ['matmul', 'A', 'x'], l: ['length', 'm'], c: ['over', 'l'], r: ['scale', 'c', 'm'], o: ['out', 'r'] }, remove: ['l'], done: 'Feed the result back in as the new x, again and again, and you have power iteration.' },
    ] },
  code: s => `import numpy as np

# solve A x = b (NumPy uses an LU factorisation with row swaps)
A = np.array(${py(A3)}, dtype=float)
print("x         ", np.linalg.solve(A, np.array(${py(s.rhs)}, dtype=float)))

S = np.array(${py(symm(s))}, dtype=float)
${rest(s) > 1e-9 ? 'print("Cholesky\\n", np.linalg.cholesky(S))' : '# np.linalg.cholesky(S) raises an error here: S is not positive definite'}

E = np.array(${py(s.EA)}, dtype=float)
values, vectors = np.linalg.eig(E)
print("eigenvalues", values)          # vectors are the columns

G = np.array(${py(s.G)}, dtype=float)
Q, R = np.linalg.qr(G)                # signs can differ from the page
print("Q\\n", Q, "\\nR\\n", R)

B = np.array(${py(s.SA)}, dtype=float)
U, sigma, Vt = np.linalg.svd(B)
print("sigma     ", sigma)
print("rebuilt\\n", U @ np.diag(sigma) @ Vt)
print("rank 1\\n", sigma[0] * np.outer(U[:, 0], Vt[0]))   # the best rank-1 copy`,
  about: '<p>The methods and the Cholesky and eigenvector examples follow the original. The three equations, the data, the word counts and the picture were made up for this page. The hands-on elimination, the experiment and the block builder are additions.</p>',
});
}
