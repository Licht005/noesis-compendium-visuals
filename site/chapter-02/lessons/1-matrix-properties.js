{
const PEOPLE = [[25, 170, 65], [30, 180, 80], [22, 160, 55]], WHAT = ['Age', 'Height', 'Weight'], UNIT = [' years', ' cm', ' kg'];
const HALVE = [[1, 0.5], [0.5, 0.25]], KNOT = [[2, 1], [1, 1]], unit = p => p;
const squash = s => p => V.mix(p, M.mul(HALVE, p), s.squash);
// Step 6 first applies KNOT and then the learner's own matrix.
const undo = s => (s.trip <= 1 ? M.mix(M.id(2), KNOT, s.trip) : M.mix(KNOT, M.mul(s.B, KNOT), s.trip - 1));
const long = A => M.svd(A), kappa = A => { const [a, b] = long(A); return b.s > a.s * 1e-10 ? a.s / b.s : null; };
const bowl = s => [[s.qa, s.qb], [s.qb, s.qc]], height = (s, p) => V.dot(p, M.mul(bowl(s), p));
const HIGH = 0.25, at = (s, r, t) => { const p = [r * Math.cos(t), r * Math.sin(t)]; return [...p, HIGH * height(s, p)]; };
const shapeOf = s => { const { l } = M.eig2(bowl(s)), up = x => x > 1e-9, down = x => x < -1e-9; return l.every(up) ? 'definite' : l.some(up) && l.some(down) ? 'saddle' : l.some(up) ? 'semi' : l.some(down) ? 'under' : 'flat'; };
const SAY = { definite: 'Positive definite: up in every direction, so there is one lowest point.', semi: 'Positive semi-definite: never below zero, but flat along one line.', saddle: 'Indefinite: up in some directions (pink) and down in others (orange).', under: 'Never above zero, so this is a hill and not a bowl.', flat: 'All zeros, so it is flat everywhere.' };
const columns = (s, k, cols = ['q', 'k', 'v']) => s[k][0].map((_, j) => arrow('c' + j, O, M.col(s[k], j), cols[j], `column ${j + 1}`, { grab: `${k}.${j}`, w: 5.5 }));

Kit.add({
  id: 'matrix-properties', tab: 'Properties', title: 'Matrix properties',
  intro: 'A matrix is a grid of numbers. See what you can find out about one: its shape, how much it stretches space, and whether it can be undone.',
  state: { pick: [0, 0], W: [[1, 2, 3], [4, 5, 6]], flip: 0, D: [[2, 1], [0, 3]], R: [[2, 0.5, 0.5], [0, 2, 0.5], [0, 0, 2]], nx: [2, 1], squash: 0, B: [[1, 0], [0, 1]], trip: 0, K: [[2, 1, 3], [0, 4, 1], [1, 2, 5]], cof: 0, C: [[2, 1], [0, 1]], qa: 2, qb: 1, qc: 3, px: [1, -1] },
  names: { W: 'A', D: 'A', R: 'A', nx: 'x', B: 'Your matrix B', K: 'A', C: 'A', px: 'x' },
  steps: [
    { name: 'Entries', title: 'A grid of numbers', mode: 'grid', hint: 'Click a number.',
      text: 'A <b>matrix</b> is a grid of numbers. Here every row is one person and every column is one kind of measurement, so three vectors become one 3 × 3 matrix. An <b>entry</b> is named by its row first and then its column.',
      table: s => ({ w: 4.7, h: 3.8, items: [...sheet('p', PEOPLE, 1.6, 0.75, { tap: true, look: (i, j) => ({ ring: i === s.pick[0] && j === s.pick[1], tone: i === s.pick[0] ? 'q' : j === s.pick[1] ? 'k' : '', say: `Person ${i + 1}, ${WHAT[j].toLowerCase()}: ${PEOPLE[i][j]}` }) }), ...WHAT.map((w, j) => note('w' + j, 1.6 + j, 0, w, { h: 0.7 })), ...PEOPLE.map((_, i) => note('r' + i, 0, 0.75 + i, `Person ${i + 1}`, { w: 1.45 }))] }),
      tap: (s, c) => ({ pick: [c.i, c.j] }),
      rows: ({ pick: [i, j] }) => [[`A${sub(i + 1)}${sub(j + 1)}`, `row ${i + 1}, column ${j + 1}`], ['Value', PEOPLE[i][j] + UNIT[j]], ['Shape', '3 rows × 3 columns']],
      try: { say: 'click A₃₂, the entry in row 3, column 2.', show: { pick: [2, 1] }, ok: s => V.near(s.pick, [2, 1]), won: 'Person 3 is 160 cm tall. Rows first, columns second.' } },
    { name: 'Transpose', title: 'Swap rows and columns', mode: 'grid',
      text: 'The <b>transpose</b> Aᵀ flips a matrix over its diagonal. Every row becomes a column, so a 2 × 3 matrix becomes 3 × 2. The outlined entries sit on the diagonal and do not move.',
      table: s => { const f = s.flip; return { w: 3.2, h: 3.75, items: [note('n', 0, 0, f === 1 ? 'Aᵀ, 3 × 2' : f ? '' : 'A, 2 × 3', { w: 3.2, h: 0.7 }), { id: 'b', kind: 'bracket', x: 0.02, y: 0.75, w: 3.16 - f, h: 2 + f }, ...s.W.flatMap((r, i) => r.map((v, j) => ({ id: `c${i}${j}`, x: 0.1 + j + (i - j) * f, y: 0.75 + i + (j - i) * f, text: n2(v), tone: i ? 'k' : 'q', ring: i === j })))] }; },
      rows: s => [['Row 1 of A', vec(s.W[0])], ['Column 1 of Aᵀ', vec(s.W[0])]], worked: 'The same numbers, now standing up. Flip twice and you are back at A.',
      more: s => `You will often see a matrix multiplied by its own transpose. The result is always square: here A Aᵀ is ${mx(M.mul(s.W, M.T(s.W)))} and Aᵀ A is ${mx(M.mul(M.T(s.W), s.W))}. The Operations lesson shows how to multiply.`,
      controls: [{ key: 'flip', label: 'Flip over the diagonal', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], nums: ['W'], sweep: { key: 'flip', path: [0, 1], ms: 3000 } },
    { name: 'Determinant', title: 'How much area grows', r: 4.4, c: [1.7, 1.7],
      text: 'A matrix can also move points. Column 1 says where the point (1, 0) goes, column 2 says where (0, 1) goes, and everything else follows along. So the dashed square, 1 by 1, turns into the pink shape. The <b>determinant</b> is the area of that shape. It is negative if the shape was flipped over.',
      draw: s => { const [a, b] = M.T(s.D); return [area('par', [O, a, V.add(a, b), b], M.det(s.D) < 0 ? 'ink' : 'v', { alpha: 0.9 }), path('sq', [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], 'soft', { w: 2, dash: [5, 5] }), ...columns(s, 'D')]; },
      rows: s => [['Determinant', M.det(s.D), { max: 20, both: true, col: 'v' }], ['Trace', `${n2(s.D[0][0])} + ${br(s.D[1][1])} = ${n2(M.trace(s.D))}`]],
      more: 'The <b>trace</b> is the sum of the diagonal. It looks too simple to be useful, but it stays the same when you describe the same map with a different basis.',
      worked: s => { const [[a, b], [c, d]] = s.D, D = M.det(s.D); return `ad − bc = ${br(a)} × ${br(d)} − ${br(b)} × ${br(c)} = ${n2(D)}. ${Math.abs(D) < 1e-9 ? 'No area is left. Such a matrix is called <b>singular</b>, and what it lost cannot be recovered.' : D < 0 ? 'Negative, so the shape has been flipped.' : ''}`; }, nums: ['D'],
      try: { say: 'squash the shape to no area while both arrows keep some length.', show: { D: [[2, 1], [2, 1]] }, ok: s => Math.abs(M.det(s.D)) < 1e-9 && M.T(s.D).every(c => V.len(c) > 0), won: 'The two columns lie on one line. That is what a singular matrix looks like.' } },
    { name: 'Rank', title: 'How many directions are really there', mode: '3d', r: 4.2, c: [0.6, 0.8, 0.6],
      text: 'Everything a matrix can output is a mix of its columns. That set is the <b>column space</b>, shaded here. The <b>rank</b> counts its independent directions: a column that is a mix of the others adds nothing.',
      draw: s => { const B = M.basis(s.R), c = M.T(s.R), mix = (i, j) => V.add(V.scale(i, B[0]), V.scale(j, B[1])), corner = (i, j, k) => V.add(V.add(V.scale(i, c[0]), V.scale(j, c[1])), V.scale(k, c[2]));
        return [...(B.length === 3 ? [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]]].map((f, i) => area('f' + i, f.map(p => corner(...p)), 'soft', { alpha: 0.4 })) : B.length === 2 ? [area('pl', [mix(-3.5, -3.5), mix(3.5, -3.5), mix(3.5, 3.5), mix(-3.5, 3.5)], 'v', { alpha: 0.8 })] : B.length ? [path('ln', [V.scale(-5, B[0]), V.scale(5, B[0])], 'v', { w: 8, alpha: 0.35 })] : []), ...columns(s, 'R')]; },
      rows: s => { const r = M.rank(s.R); return [['Rank', `${r} of 3`], ['Column space', ['only the zero point', 'a line', 'a plane', 'all of 3D'][r]], ['Directions lost', `${3 - r}`]]; },
      worked: s => { const r = M.rank(s.R); return `${r === 3 ? '<b>Full rank</b>: nothing is lost. ' : ''}Kept and lost always add up to the number of columns: ${r} + ${3 - r} = 3.`; },
      more: 'The number of lost directions is called the <b>nullity</b>, and the sum above is the rank-nullity theorem. The rows of a matrix always have the same rank as its columns.', nums: ['R'],
      try: { say: 'change one number so that the rank drops to 2.', show: { R: [[2, 0.5, 0.5], [0, 2, 0.5], [0, 0, 0]] }, ok: s => M.rank(s.R) === 2, won: 'All three columns now lie in one plane.' } },
    { name: 'Null space', title: 'What gets lost', r: 4.6,
      text: `A x means: apply the matrix A to the point x. Here A is ${mx(HALVE)}, with rank 1. Slide to apply it, and the whole plane falls onto the pink line. The orange points all land on zero. They are the <b>null space</b>, the inputs that the matrix wipes out.`,
      draw: s => { const f = squash(s), all = []; for (let x = -5; x <= 5; x++) for (let y = -4; y <= 4; y++) if (y !== -2 * x) all.push(f([x, y])); return [path('col', [[-10, -5], [10, 5]], 'v', { w: 7, alpha: 0.3 }), dots('all', all, 'soft', { size: 3.4 }), path('nul', [f([-3, 6]), f([3, -6])], 'k', { w: 2, alpha: 0.6 }), dots('null', [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].map(t => f([t, -2 * t])), 'k', { size: 5.5 }), arrow('x', O, f(s.nx), 'q', s.squash ? 'A x' : `x ${vec(s.nx)}`, { w: 5.5, grab: s.squash ? undefined : 'nx' })]; },
      rows: s => [['x', vec(s.nx)], ['First number', `1 × ${br(s.nx[0])} + 0.5 × ${br(s.nx[1])} = ${n2(M.mul(HALVE, s.nx)[0])}`], ['Second number', `0.5 × ${br(s.nx[0])} + 0.25 × ${br(s.nx[1])} = ${n2(M.mul(HALVE, s.nx)[1])}`]],
      worked: s => (V.near(M.mul(HALVE, s.nx), [0, 0]) ? 'This x is in the null space. Add it to any other input and the output stays the same.' : `So A x = ${vec(M.mul(HALVE, s.nx))}. The second number is always half of the first, which is why everything lands on one line.`),
      controls: [{ key: 'squash', label: 'Apply the matrix', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], nums: ['nx'], sweep: { key: 'squash', path: [0, 1, 1, 0], ms: 6000 },
      try: { say: 'find an x that is not zero but gives A x = 0.', show: { nx: [-1, 2], squash: 0 }, ok: s => V.len(s.nx) > 0 && V.near(M.mul(HALVE, s.nx), [0, 0]), won: 'Every multiple of (1, −2) works.' } },
    { name: 'Inverse', title: 'Undo what a matrix did', r: 4.8, c: [1.3, 1.6], lattice: s => M.T(undo(s)),
      text: `The <b>inverse</b> A⁻¹ takes everything back to where it was. Here A is ${mx(KNOT)}. It pulls the letter F out of shape. Type your own matrix B and slide: A goes first, then B. If B is the inverse, the letter comes home.`,
      draw: s => { const f = by(undo(s)); return [outline('home', unit), letter('f', f, 'v', { alpha: 1 }), arrow('i', O, f([1, 0]), 'q', '', { w: 5 }), arrow('j', O, f([0, 1]), 'k', '', { w: 5 })]; },
      rows: s => [['A, then B', mx(M.mul(s.B, KNOT))], ['Wanted', mx(M.id(2))]],
      worked: 'The wanted matrix is the <b>identity</b>, which leaves every point where it is. To find B, take A, swap the two diagonal numbers and change the sign of the other two.',
      more: 'For any 2 × 2 matrix you also divide by the determinant ad − bc. Here that is 2 × 1 − 1 × 1 = 1, so nothing changes. If it is 0 you cannot divide, and there is no inverse.',
      controls: [{ key: 'trip', label: 'Progress', min: 0, max: 2, step: 0.01, show: x => (x === 0 ? 'start' : x < 1 ? 'applying A' : x === 1 ? 'A is done' : x < 2 ? 'applying B' : 'B is done') }], nums: ['B'], sweep: { key: 'trip', path: [0, 1, 1, 2], ms: 6000 },
      try: { say: 'find the B that brings the letter back.', show: { B: [[1, -1], [-1, 2]], trip: 2 }, ok: s => V.near(M.mul(s.B, KNOT), M.id(2)), won: 'A and then B changes nothing, so B is A⁻¹.' } },
    { name: 'Cofactors', extra: true, title: 'Bigger determinants, piece by piece', mode: 'grid', hint: 'Click a number in the top row.',
      text: 'For a 3 × 3 matrix, take each number in the top row, cross out its row and column, and find the determinant of what is left. That small determinant is the <b>minor</b>. With its sign from the pattern +, −, + it is the <b>cofactor</b>.',
      table: s => ({ w: 6.4, h: 3.8, items: [...sheet('a', s.K, 0.1, 0.75, { name: 'A', look: (i, j) => ({ tap: !i, tone: !i ? (j === s.cof ? 'k' : '') : j === s.cof ? '' : 'v', ring: !i && j === s.cof, dim: (!i || j === s.cof) && !(!i && j === s.cof) }) }), ...sheet('m', M.minor(s.K, 0, s.cof), 4.2, 1.25, { name: 'minor', look: () => ({ tone: 'v' }) }), note('to', 3.15, 1.75, '→')] }),
      tap: (s, c) => ({ cof: c.j }),
      rows: s => [...s.K[0].map((x, j) => [`${j === s.cof ? '<b>' : ''}Column ${j + 1}${j === s.cof ? '</b>' : ''}`, `${'+−+'[j]} ${br(x)} × ${br(M.det(M.minor(s.K, 0, j)))} = ${n2((j % 2 ? -1 : 1) * x * M.det(M.minor(s.K, 0, j)))}`]), ['Determinant', n2(M.det(s.K))]],
      worked: s => { const [[a, b], [c, d]] = M.minor(s.K, 0, s.cof); return `This minor is ${br(a)} × ${br(d)} − ${br(b)} × ${br(c)} = ${n2(a * d - b * c)}. Any other row or column gives the same total.`; }, nums: ['K'], sweep: { key: 'cof', path: [0, 1, 2], ms: 5000, whole: true } },
    { name: 'Size', extra: true, title: 'Longest and shortest stretch', r: 3.6,
      text: 'Send every arrow of length 1 through the matrix and the circle becomes an ellipse. The longest stretch is the <b>spectral norm</b>. Longest divided by shortest is the <b>condition number</b> κ, which tells you how touchy the matrix is.',
      draw: s => { const [a, b] = long(s.C); return [circle('one', unit, 'soft', { w: 2, dash: [5, 5] }), circle('all', by(s.C), 'v', { w: 3 }), arrow('a', O, M.mul(s.C, a.v), 'q', 'longest', { w: 5 }), arrow('b', O, M.mul(s.C, b.v), 'k', 'shortest', { w: 5 })]; },
      rows: s => { const [a, b] = long(s.C), k = kappa(s.C); return [['Longest', a.s, { max: 9, col: 'q' }], ['Shortest', b.s, { max: 9, col: 'k' }], ['Condition κ', k === null ? '∞' : n2(k)], ['Frobenius norm', n2(V.len(s.C.flat()))]]; },
      worked: s => { const k = kappa(s.C); return `${k === null ? 'One direction is lost completely, so κ has no limit.' : k < 1.5 ? 'κ is close to 1: the matrix is <b>well-conditioned</b>.' : `Undoing this matrix can make a small relative error up to ${n2(k)} times larger.`}`; }, more: 'The <b>Frobenius norm</b> is another way to say how big a matrix is. It treats the matrix as one long vector: square every entry, add up, take the root.', nums: ['C'],
      try: { say: 'find a matrix that keeps the circle round (κ = 1), but is not the identity.', show: { C: [[0, -2], [2, 0]] }, ok: s => { const k = kappa(s.C); return k !== null && Math.abs(k - 1) < 1e-6 && !V.near(s.C, M.id(2)); }, won: 'Turning, mirroring and growing evenly all have κ = 1.' } },
    { name: 'Bowl or saddle', extra: true, title: 'Which way does it curve?', mode: '3d', r: 3.1, c: [0, 0, 0.7], cam: { yaw: 0.5, pitch: 0.3 },
      text: 'A <b>symmetric</b> matrix has the same numbers on both sides of its diagonal. From it you can make a surface: above every point x of the floor, the height is x · Ax, usually written <b>xᵀAx</b>. If that is a bowl, the matrix is called <b>positive definite</b>. (Heights are drawn at a quarter of their size.)',
      draw: s => { const R = 1.7, turnTo = Array.from({ length: 49 }, (_, i) => i * Math.PI / 24), p = V.scale(Math.min(1, 1.7 / (V.len(s.px) || 1)), s.px); return [...[0.35, 0.7, 1.05, 1.4, 1.7].map(r => path('r' + r, turnTo.map(t => at(s, r, t)), 'soft', { w: 1.3 })), ...Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12; return path('s' + i, Array.from({ length: 11 }, (_, k) => at(s, R * k / 10, t)), at(s, 1, t)[2] < -1e-9 ? 'k' : 'v', { w: 2.2 }); }), arrow('x', O, [...p, 0], 'q', 'x', { grab: 'px', w: 4.5 }), path('up', [[...p, 0], [...p, HIGH * height(s, p)]], 'ink', { w: 2, dash: [4, 4] })]; },
      rows: s => [['A', mx(bowl(s))], [`x = ${vec(s.px)}`, `xᵀAx = ${n2(height(s, s.px))}`]],
      worked: s => `${SAY[shapeOf(s)]} A bowl has a single lowest point, and training a model is a search for low points.`,
      controls: [{ key: 'qa', label: 'A₁₁', min: -3, max: 3, step: 0.5 }, { key: 'qb', label: 'A₁₂ and A₂₁', min: -3, max: 3, step: 0.5 }, { key: 'qc', label: 'A₂₂', min: -3, max: 3, step: 0.5 }], sweep: { key: 'qb', path: [1, 3, -3, 1], ms: 7000 },
      try: { say: 'turn the bowl into a saddle.', show: { qa: 2, qb: 3, qc: 3 }, ok: s => shapeOf(s) === 'saddle', won: 'A saddle goes up one way and down another, so its middle is not a lowest point.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>How a tiny error grows</h2><p>Two equations are two lines, and the answer is where they cross. Suppose the second line was measured slightly wrong. When the lines meet at a wide angle, the answer barely moves. When they are almost parallel, it shoots away.</p>
      <label>Angle between the lines: <output id="wideo"></output><input id="wide" type="range" min="3" max="90" step="1" value="60"></label><label>Error in the second line: <output id="erro"></output><input id="err" type="range" min="-0.3" max="0.3" step="0.01" value="0.1"></label>
      <p id="blow" aria-live="polite"></p></div><svg class="plot" id="lines" viewBox="-6 -4 12 8" role="img" aria-label="Two lines, their true crossing and the crossing after the error"></svg></div>`,
    mount() {
      const line = (n, b, c, w, more = '') => { const p = V.scale(b, n), d = V.scale(20, [-n[1], n[0]]), a = V.add(p, d), e = V.sub(p, d); return `<line x1="${a[0]}" y1="${-a[1]}" x2="${e[0]}" y2="${-e[1]}" stroke="var(--${c})" stroke-width="${w}" ${more}/>`; };
      const draw = () => {
        const t = $('wide').value * Math.PI / 180, e = +$('err').value, A = [[0, 1], [-Math.sin(t), Math.cos(t)]], x = M.mul(M.inv(A), [0, e]), out = Math.abs(x[0]) > 5.7, k = kappa(A);
        $('lines').innerHTML = `<clipPath id="lc"><rect x="-6" y="-4" width="12" height="8" rx=".4"/></clipPath><g clip-path="url(#lc)"><rect x="-6" y="-4" width="12" height="8" fill="var(--bg)"/>${line(A[0], 0, 'q', 0.09)}${line(A[1], 0, 'soft', 0.05, 'stroke-dasharray=".2 .2"')}${line(A[1], e, 'k', 0.09)}<circle r=".17" fill="none" stroke="var(--ink)" stroke-width=".06"/>${out ? '' : `<circle cx="${x[0]}" cy="${-x[1]}" r=".17" fill="var(--v)"/>`}<text x="${out ? Math.sign(x[0]) * 5.6 : x[0]}" y="-.45" font-size=".42" font-weight="600" text-anchor="${out ? (x[0] > 0 ? 'end' : 'start') : 'middle'}" fill="var(--v)">${out ? 'the answer has left the picture' : 'answer'}</text></g>`;
        $('wideo').textContent = $('wide').value + '°'; $('erro').textContent = n2(e); $('blow').innerHTML = `The error is <b>${n2(Math.abs(e))}</b> and the answer moved by <b>${n2(V.len(x))}</b>. The condition number of this pair of equations is <b>${n2(k, 1)}</b>.`;
      };
      $('wide').oninput = $('err').oninput = draw; draw();
    } },
  builder: {
    inputs: { A: { name: 'A', cls: 'q', about: 'The 2 × 2 matrix from step 3.', get: s => s.D }, x: { name: 'x', cls: 'k', about: 'The vector x from step 5.', get: s => s.nx }, y: { name: 'y = A x', cls: 'v', about: 'What came out when the matrix A acted on x.', get: s => M.mul(s.D, s.nx) } },
    vary: ['D', 'nx'], blocks: ['matmul', 'transpose', 'inverse', 'det', 'trace', 'dot', 'square', 'sum', 'root'],
    tasks: [
      { name: 'Undo a matrix', say: 'You only have A and the output y. Work out the x that went in.', goal: s => s.nx, recipe: { i: ['inverse', 'A'], x0: ['matmul', 'i', 'y'], o: ['out', 'x0'] }, remove: ['x0'], must: { ok: used => !used.includes('in:x'), say: 'That is x, but the point is to find it from A and y alone.' }, done: 'A⁻¹ y takes you back to x. It fails only when the determinant is 0.' },
      { name: 'Frobenius norm', say: 'Compute the Frobenius norm of A: square every entry, add them up, take the square root.', goal: s => V.len(s.D.flat()), recipe: { q: ['square', 'A'], t: ['sum', 'q'], r: ['root', 't'], o: ['out', 'r'] }, remove: ['t'], done: 'The same recipe as the length of a vector.' },
      { name: 'Bowl height', say: 'Compute xᵀAx. That is A times x first, then the dot product of x with the result.', goal: s => V.dot(s.nx, M.mul(s.D, s.nx)), recipe: { m: ['matmul', 'A', 'x'], d: ['dot', 'x', 'm'], o: ['out', 'd'] }, remove: ['m'], done: 'If this is positive for every x that is not zero, a symmetric A is positive definite.' },
    ] },
  code: s => `import numpy as np

A = np.array(${py(s.D)}, dtype=float)
print("trace      ", np.trace(A))
print("determinant", np.linalg.det(A))
print("rank       ", np.linalg.matrix_rank(A))
print("Frobenius  ", np.linalg.norm(A))
print("spectral   ", np.linalg.norm(A, 2))
${kappa(s.D) === null ? '# this A is singular, so it has no inverse' : `print("condition  ", np.linalg.cond(A))
print("A⁻¹ A\\n", np.linalg.inv(A) @ A)`}

W = np.array(${py(s.W)}, dtype=float)
print("transpose\\n", W.T, W.T.shape)

Q = np.array(${py(bowl(s))}, dtype=float)
print("eigenvalues", np.linalg.eigvalsh(Q))   # all above 0: positive definite`,
  about: '<p>The table of people, the 2 × 3 matrix and the bowl’s starting numbers come from the original. The moving pictures, the experiment with two lines and the block builder are additions.</p>',
});
}
