{
const unit = p => p, scaling = s => [[s.d1, 0], [0, s.d2]], pair = s => [[3, s.p], [s.q, 1]];
// Step 3: which entries each shape keeps. Everything else is zero.
const FULL = [[2, -1, 2, 1], [1, 3, -2, 4], [-1, 2, 1, 3], [3, 1, 2, 2]];
const KEEP = { lower: (i, j) => j <= i, upper: (i, j) => j >= i, diag: (i, j) => i === j, hess: (i, j) => i <= j + 1 };
const TRI = { lower: '<b>Lower triangular</b>: zeros above the diagonal. Solve for the first unknown, then work down.', upper: '<b>Upper triangular</b>: zeros below the diagonal. Solve for the last unknown, then work up.', diag: '<b>Diagonal</b>: every unknown can be solved on its own.', hess: '<b>Hessenberg</b>: one extra line below the diagonal, so it is almost triangular. The shortcut no longer works, but it is a cheap starting point for finding eigenvalues.' };
const shaped = s => M.map(FULL, (x, i, j) => (KEEP[s.tri](i, j) ? x : 0)), across = A => A.reduce((p, r, i) => p * r[i], 1);
// Step 4: a blur filter that slides along a signal.
const SIGNAL = [4, 0, 0, 0, 4, 4], BLUR = [0.25, 0.5, 0.25], slide = s => M.map(M.id(6), (_, i, j) => { const k = s.wrap === 'circ' ? (j - i + 7) % 6 : j - i + 1; return BLUR[k] || 0; });
const spin = s => (s.side === 'turn' ? M.turn(s.ang) : M.mul(M.turn(s.ang), [[1, 0], [0, -1]]));
const PEOPLE = ['Ada', 'Ben', 'Chi', 'Dev'], perm = s => s.order.map(j => M.id(4)[j]);
const AGAIN = { proj: [[0.5, 0.5], [0.5, 0.5]], nil: [[0, 2], [0, 0]], stoch: [[0.9, 0.3], [0.1, 0.7]] };
const REPEAT = { proj: 'A <b>projection</b> is <b>idempotent</b>: P² = P. Everything drops onto the line once, and after that nothing moves.', nil: 'A <b>nilpotent</b> matrix reaches the zero matrix after enough rounds. This one needs two.', stoch: 'In this <b>stochastic</b> matrix every column adds up to 1, so it moves shares around without losing any. The shares settle on the line where 3 parts go with 1. This is a small <b>Markov chain</b>.' };
const power3 = s => [s.p1, s.p2, s.p3].map(([x]) => [1, x, x * x]), fit = s => { const V3 = M.inv(power3(s)); return V3 && M.mul(V3, [s.p1[1], s.p2[1], s.p3[1]]); };
const poly = c => [n2(c[0]), `${br(c[1])}x`, `${br(c[2])}x²`].join(' + ');

Kit.add({
  id: 'matrix-types', tab: 'Types', title: 'Matrix types',
  intro: 'Some matrices follow a pattern. Once you recognise the pattern, you know what the matrix does before you calculate anything.',
  state: { d1: 1.5, d2: 0.5, p: 1.5, q: 0.3, tri: 'lower', wrap: 'toep', row: 1, ang: 30, side: 'turn', order: [2, 0, 1, 3], again: 'proj', k: 0, w0: [3, 1], p1: [-2, 1], p2: [1, -1], p3: [3, 3] },
  names: { w0: 'x', p1: 'Point 1', p2: 'Point 2', p3: 'Point 3' },
  steps: [
    { name: 'Diagonal', title: 'One dial per axis', r: 3.6, c: [0.8, 0.9], lattice: s => M.T(scaling(s)),
      text: 'A <b>diagonal matrix</b> has zeros everywhere off the diagonal, so it only stretches each axis on its own. With 1s it is the <b>identity</b>, which does nothing. With 0s it is the <b>zero matrix</b>, which sends everything to one point.',
      draw: s => { const f = by(scaling(s)); return [outline('was', unit), letter('f', f, 'v', { alpha: 1 }), arrow('i', O, f([1, 0]), 'q', 'column 1', { w: 5.5 }), arrow('j', O, f([0, 1]), 'k', 'column 2', { w: 5.5 })]; },
      rows: s => [['Matrix', mx(scaling(s))]],
      worked: s => { const D = scaling(s); return V.near(D, M.id(2)) ? 'This is the identity. A I = I A = A for any matrix A that fits.' : V.near(D, [[0, 0], [0, 0]]) ? 'This is the zero matrix. All information is gone.' : `(x, y) becomes (${n2(s.d1)}x, ${n2(s.d2)}y). Two multiplications are all the work there is.`; },
      controls: [{ key: 'd1', label: 'First diagonal entry', min: -2, max: 2, step: 0.1 }, { key: 'd2', label: 'Second diagonal entry', min: -2, max: 2, step: 0.1 }], sweep: { key: 'd1', path: [1.5, -1.5, 1.5], ms: 5000 },
      try: { say: 'set the matrix that changes nothing.', show: { d1: 1, d2: 1 }, ok: s => V.near([s.d1, s.d2], [1, 1]), won: 'The identity plays the part that 1 plays for ordinary numbers.' } },
    { name: 'Symmetric', title: 'The same on both sides', r: 4.4,
      text: 'A <b>symmetric matrix</b> equals its own transpose: the entries mirror each other across the diagonal. The two lines show directions that this matrix only stretches and never turns. When it is symmetric, those lines meet at a <b>right angle</b>.',
      draw: s => { const { l, v } = M.eig2(pair(s)); return [circle('one', unit, 'soft', { w: 1.6, dash: [5, 5] }), circle('all', by(pair(s)), 'v', { w: 2.4 }), ...v.flatMap((u, i) => [path('l' + i, [V.scale(-9, u), V.scale(9, u)], i ? 'k' : 'q', { w: 1.5, alpha: 0.7 }), arrow('e' + i, O, V.scale(l[i], u), i ? 'k' : 'q', `stretch ${n2(l[i])}`, { w: 5.5 })])]; },
      rows: s => { const { v } = M.eig2(pair(s)), a = V.angle(...v); return [['Matrix', mx(pair(s))], ['Angle', `${n2(Math.min(a, 180 - a), 1)}°`]]; },
      worked: s => `${Math.abs(s.p - s.q) < 1e-9 ? 'A = Aᵀ. ' : `The mirrored entries are ${n2(s.p)} and ${n2(s.q)}, so this one is not symmetric.`}`,
      more: 'Directions that are only stretched are called eigenvectors. The Decompositions lesson is about them. With complex numbers, the idea that matches symmetric is called <b>Hermitian</b>.',
      controls: [{ key: 'p', label: 'Top right entry', min: 0, max: 1.5, step: 0.1 }, { key: 'q', label: 'Bottom left entry', min: 0, max: 1.5, step: 0.1 }], sweep: { key: 'q', path: [0.3, 1.5, 0.3], ms: 5000 },
      try: { say: 'make the two lines meet at a right angle.', show: { p: 1, q: 1 }, ok: s => Math.abs(s.p - s.q) < 1e-9, won: 'Equal mirrored entries always give a right angle.' } },
    { name: 'Triangular', title: 'Useful patterns of zeros', mode: 'grid',
      text: 'When the zeros sit in the right places, hard problems get easy. For a <b>triangular matrix</b> the determinant is just the product of the diagonal, and equations can be solved one unknown at a time.',
      table: s => ({ w: 4.2, h: 4.05, items: sheet('t', shaped(s), 0.1, 0, { look: (i, j) => (KEEP[s.tri](i, j) ? { tone: i === j ? 'k' : 'q', ring: i === j } : { dim: true }) }) }),
      rows: s => { const A = shaped(s); return [['Zeros', `${A.flat().filter(x => !x).length} of 16`], ['Diagonal product', A.map((r, i) => br(r[i])).join(' × ') + ` = ${n2(across(A))}`], ['Determinant', n2(M.det(A))]]; }, worked: s => TRI[s.tri],
      controls: [{ type: 'choice', key: 'tri', label: 'Shape', options: [['lower', 'Lower'], ['upper', 'Upper'], ['diag', 'Diagonal'], ['hess', 'Hessenberg']] }],
      try: { say: 'find the shape where the determinant is not the product of the diagonal.', show: { tri: 'hess' }, ok: s => s.tri === 'hess', won: 'One extra line of numbers is enough to break the shortcut.' } },
    { name: 'Sliding', extra: true, title: 'One small filter, slid along', mode: 'grid', hint: 'Click a row of T.',
      text: 'In a <b>Toeplitz matrix</b> every diagonal holds one repeated number. Multiplying by it slides the same small filter along a signal, which is a <b>convolution</b>. In a <b>circulant matrix</b> the filter wraps round at the ends.',
      table: s => { const T = slide(s), y = M.mul(T, SIGNAL); return { w: 9.7, h: 6.8, items: [...sheet('t', T, 0.1, 0.75, { name: 'T', tap: true, look: (i, j, v) => ({ tone: i === s.row && v ? 'q' : '', ring: i === s.row && !!v, dim: !v }) }), ...sheet('x', SIGNAL.map(v => [v]), 6.7, 0.75, { name: 'signal', look: i => ({ tone: T[s.row][i] ? 'k' : '', ring: !!T[s.row][i] }) }), note('e', 7.7, 3.25, '=', { w: 0.9 }), ...sheet('y', y.map(v => [v]), 8.6, 0.75, { name: 'blurred', look: i => ({ tone: i === s.row ? 'v' : '', ring: i === s.row }) })] }; },
      tap: (s, c) => ({ row: c.i }),
      rows: s => { const r = slide(s)[s.row]; return [[`Output ${s.row + 1}`, `${r.map((w, j) => (w ? `${n2(w)} × ${SIGNAL[j]}` : '')).filter(Boolean).join(' + ')} = ${n2(V.dot(r, SIGNAL))}`]]; },
      worked: s => (s.wrap === 'circ' ? 'Every row is the row above, moved one place right and wrapped round. Circulant matrices are tied to the Fourier transform, which you will meet in signal processing.' : 'At the two ends part of the filter falls off the signal and is dropped.'),
      controls: [{ type: 'choice', key: 'wrap', label: 'At the ends', options: [['toep', 'Stop (Toeplitz)'], ['circ', 'Wrap round (circulant)']] }], sweep: { key: 'row', path: [0, 5], ms: 6000, whole: true },
      try: { say: 'let the filter wrap, then click the row where it reaches from the end back to the first number.', show: { wrap: 'circ', row: 5 }, ok: s => s.wrap === 'circ' && s.row === 5, won: 'The last output now blends the last two numbers with the first one.' } },
    { name: 'Orthogonal', title: 'Turn or mirror, never stretch', r: 3.2, c: [0.2, 0.3], lattice: s => M.T(spin(s)),
      text: 'The columns of an <b>orthogonal matrix</b> Q have length 1 and meet at right angles. It keeps every length and angle, and its inverse is free: just transpose it.',
      draw: s => { const f = by(spin(s)); return [circle('one', unit, 'soft', { w: 1.6, dash: [5, 5] }), outline('was', unit), letter('f', f, 'v', { alpha: 1 }), arrow('i', O, f([1, 0]), 'q', 'column 1', { w: 5.5 }), arrow('j', O, f([0, 1]), 'k', 'column 2', { w: 5.5 })]; },
      rows: s => { const Q = spin(s); return [['Q', mx(Q)], ['Qᵀ Q', mx(M.mul(M.T(Q), Q))], ['Determinant', n2(M.det(Q))]]; },
      worked: 'QᵀQ is the identity, so Qᵀ undoes Q. The determinant is 1 for a turn and −1 for a mirror.',
      more: 'With complex numbers, the matching idea is called <b>unitary</b>.',
      controls: [{ key: 'ang', label: 'Angle', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }, { type: 'choice', key: 'side', label: 'Kind', options: [['turn', 'Turn'], ['mirror', 'Mirror']] }], sweep: { key: 'ang', path: [0, 360], ms: 6000 },
      try: { say: 'make the determinant −1.', show: { side: 'mirror' }, ok: s => M.det(spin(s)) < 0, won: 'Lengths are still the same, but the letter is mirrored.' } },
    { name: 'Shuffle', title: 'Reorder with zeros and ones', mode: 'grid', hint: 'Click a cell of P to put a 1 there.',
      text: 'A <b>permutation matrix</b> is the identity with its rows shuffled: one 1 in every row and every column. Multiplying by it reorders a list and changes nothing else.',
      table: s => ({ w: 8.6, h: 4.8, items: [...sheet('p', perm(s), 0.1, 0.75, { name: 'P', tap: true, look: (i, j, v) => ({ tone: v ? 'q' : '', dim: !v }) }), ...sheet('x', PEOPLE.map(v => [v]), 4.9, 0.75, { name: 'before', look: () => ({ tone: 'k' }) }), note('e', 5.9, 2.25, '→', { w: 1.4 }), { id: 'y[', kind: 'bracket', x: 7.32, y: 0.75, w: 1.16, h: 4 }, note('yn', 6.4, 0.03, 'after', { w: 3, h: 0.7 }), ...PEOPLE.map((v, j) => ({ id: 'y' + v, x: 7.4, y: 0.75 + s.order.indexOf(j), text: v, tone: 'v' }))] }),
      tap: (s, c) => { const order = s.order.slice(), other = order.indexOf(c.j); [order[c.i], order[other]] = [order[other], order[c.i]]; return { order }; },
      rows: s => [['New order', s.order.map(j => PEOPLE[j]).join(', ')], ['Determinant', n2(M.det(perm(s)))]],
      worked: s => `Row 1 has its 1 in column ${s.order[0] + 1}, so ${PEOPLE[s.order[0]]} comes first. The transpose of P puts everyone back.`, more: 'A matrix of only 0s and 1s is also called <b>Boolean</b>. The experiment below uses one for a network of friends.',
      try: { say: 'turn the line around: Dev, Chi, Ben, Ada.', show: { order: [3, 2, 1, 0] }, ok: s => V.near(s.order, [3, 2, 1, 0]), won: 'The 1s now run along the other diagonal.' } },
    { name: 'Repeat', title: 'What if you apply it again?', r: 4.6,
      text: 'Some patterns only show when you apply the same matrix over and over. Pick one and press Play. The grey dots are a sample of points, and the blue arrow is one of them.',
      draw: s => { const P = M.power(AGAIN[s.again], s.k), all = []; for (let x = -4; x <= 4; x++) for (let y = -3; y <= 3; y++) all.push(M.mul(P, [x, y])); const d = { proj: [1, 1], nil: [1, 0], stoch: [3, 1] }[s.again]; return [path('to', [V.scale(-9, d), V.scale(9, d)], 'v', { w: 7, alpha: 0.28 }), dots('all', all, 'soft', { size: 3.6 }), arrow('x0', O, s.w0, 'q', '', { w: 3, alpha: 0.4, grab: 'w0' }), arrow('x', O, M.mul(P, s.w0), 'q', s.k ? `after ${s.k}` : 'x', { w: 6 })]; },
      rows: s => { const P = M.power(AGAIN[s.again], s.k); return [['Matrix', mx(AGAIN[s.again])], [s.k === 1 ? 'Applied once' : `Applied ${s.k} times`, mx(P)], ['Arrow', vec(M.mul(P, s.w0))]]; }, worked: s => REPEAT[s.again],
      controls: [{ type: 'choice', key: 'again', label: 'Matrix', options: [['proj', 'Projection'], ['nil', 'Nilpotent'], ['stoch', 'Stochastic']] }, { key: 'k', label: 'Times applied', min: 0, max: 6, step: 1 }], nums: ['w0'], sweep: { key: 'k', path: [0, 6], ms: 6000, whole: true },
      try: { say: 'find the matrix that wipes out everything, and apply it often enough.', show: { again: 'nil', k: 2 }, ok: s => s.again === 'nil' && s.k >= 2, won: 'After two rounds nothing is left, although the matrix itself is not zero.' } },
    { name: 'Powers', extra: true, title: 'A curve through every point', r: 4.8, c: [0.5, 0.8],
      text: 'Put 1, x and x² of each point into a row and you get a <b>Vandermonde matrix</b>. Solving with it gives the one curve c₀ + c₁x + c₂x² that passes through all three points. Drag them.',
      draw: s => { const c = fit(s); return [path('curve', Array.from({ length: 81 }, (_, i) => { const x = -10 + i * 0.25; return [x, c ? Math.max(-40, Math.min(40, c[0] + c[1] * x + c[2] * x * x)) : 0]; }), 'v', { w: 3.5, alpha: c ? 1 : 0 }), ...['p1', 'p2', 'p3'].map((k, i) => dots(k, [s[k]], ['q', 'k', 'ink'][i], { size: 7, grab: k, label: vec(s[k]) }))]; },
      rows: s => { const c = fit(s); return [['Matrix', mx(power3(s))], ['Curve', c ? poly(c) : 'none']]; },
      worked: s => (fit(s) ? 'Each row says: at this x, the curve must reach this height.' : 'Two points share the same x, so two rows are equal. The matrix is singular and no such curve exists.'), nums: ['p1', 'p2', 'p3'],
      try: { say: 'line the points up so that the x² part becomes 0.', show: { p1: [-2, -2], p2: [1, 1], p3: [3, 3] }, ok: s => { const c = fit(s); return !!c && Math.abs(c[2]) < 1e-9; }, won: 'Three points on a line need no bend.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Friends as a matrix</h2><p>A network is a <b>Boolean matrix</b>: a 1 means two people know each other. Click two people, or a cell in the table, to connect or separate them. The table is always symmetric, because friendship here goes both ways.</p>
      <div class="pick"><span>Show</span><div><button id="direct">Friends (B)</button><button id="through">Paths of two steps (B²)</button></div></div><p id="friends" aria-live="polite"></p></div>
      <div class="network"><svg class="plot" id="net" viewBox="-1.35 -1.3 2.7 2.6" role="img" aria-label="Seven people and the links between them"></svg><div id="adj"></div></div></div>`,
    mount() {
      const N = 'ABCDEFG', B = M.map(M.id(7), () => 0); let from = null, two = false; for (const [i, j] of [[0, 1], [0, 2], [1, 2], [3, 4], [5, 6]]) B[i][j] = B[j][i] = 1;
      const at = i => [Math.sin(i * 2 * Math.PI / 7), -Math.cos(i * 2 * Math.PI / 7)], flip = (i, j) => { B[i][j] = B[j][i] = 1 - B[i][j]; from = null; draw(); };
      $('adj').innerHTML = `<table class="tablet"><tr><th></th>${[...N].map(n => `<th>${n}</th>`).join('')}</tr>${B.map((r, i) => `<tr><th>${N[i]}</th>${r.map((_, j) => `<td><button data-i="${i}" data-j="${j}"></button></td>`).join('')}</tr>`).join('')}</table>`;
      const draw = () => {
        const S = two ? M.mul(B, B) : B, full = B.flat().filter(Boolean).length;
        $('net').innerHTML = B.flatMap((r, i) => r.map((x, j) => { if (!x || j < i) return ''; const [a, b] = [at(i), at(j)]; return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--k)" stroke-width=".035"/>`; })).join('') + [...N].map((n, i) => { const [x, y] = at(i); return `<g data-n="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r=".2" fill="${from === i ? 'var(--q)' : 'var(--card)'}" stroke="var(--ink)" stroke-width=".025"/><text x="${x}" y="${y + 0.065}" text-anchor="middle" font-size=".19" font-weight="600" fill="${from === i ? 'var(--card)' : 'var(--ink)'}">${n}</text></g>`; }).join('');
        $('adj').querySelectorAll('button').forEach(b => { const { i, j } = b.dataset, v = S[i][j]; b.textContent = v; b.disabled = i === j || two; b.className = v ? 'on' : ''; b.setAttribute('aria-label', two ? `Two-step paths from ${N[i]} to ${N[j]}: ${v}` : `${N[i]} and ${N[j]}: ${v ? 'friends' : 'not friends'}`); });
        $('direct').setAttribute('aria-pressed', !two); $('through').setAttribute('aria-pressed', two);
        $('friends').innerHTML = two ? 'Each number counts the ways to get from one person to another in exactly two steps. The diagonal counts each person’s friends: there and back again.' : `<b>${49 - full} of 49</b> entries are zero, which is ${Math.round((49 - full) / 49 * 100)}%. ${full * 2 < 49 ? 'Most entries are zero, so this matrix is <b>sparse</b>.' : 'Most entries are filled now, so this matrix is <b>dense</b>.'} In a network of a million people almost everything would be zero, because nobody knows a million people.`;
      };
      $('net').onclick = e => { const g = e.target.closest('g'); if (!g) return; const i = +g.dataset.n; if (from === null) { from = i; draw(); } else if (from === i) { from = null; draw(); } else flip(from, i); };
      $('adj').onclick = e => { const b = e.target.closest('button'); if (b) flip(+b.dataset.i, +b.dataset.j); };
      $('direct').onclick = () => { two = false; draw(); }; $('through').onclick = () => { two = true; draw(); }; draw();
    } },
  builder: {
    inputs: { A: { name: 'A', cls: 'q', about: 'The matrix from step 2, symmetric or not.', get: s => pair(s) }, Q: { name: 'Q', cls: 'k', about: 'The orthogonal matrix from step 5.', get: s => spin(s) }, y: { name: 'y = Q x', cls: 'v', about: 'What came out when Q acted on x.', get: s => M.mul(spin(s), s.w0) }, x: { name: 'x', cls: 'v', about: 'The arrow from step 7.', get: s => s.w0 }, half: { name: '0.5', about: 'The number one half.', get: () => 0.5 } },
    vary: ['p', 'q', 'ang', 'w0'], blocks: ['transpose', 'matmul', 'add', 'scale', 'det'],
    tasks: [
      { name: 'Free inverse', say: 'Get x back from y and Q without an inverse block.', goal: s => s.w0, recipe: { t: ['transpose', 'Q'], x0: ['matmul', 't', 'y'], o: ['out', 'x0'] }, remove: ['t'], must: { ok: used => !used.includes('in:x'), say: 'That is x, but the point is to find it from y and Q.' }, done: 'For an orthogonal matrix, Qᵀ undoes Q.' },
      { name: 'Make it symmetric', say: 'Turn A into the symmetric matrix halfway between A and Aᵀ.', goal: s => { const A = pair(s); return M.scale(0.5, M.add(A, M.T(A))); }, recipe: { r: ['scale', 'half', 'sum'], sum: ['add', 't', 'A'], t: ['transpose', 'A'], o: ['out', 'r'] }, remove: ['sum'], done: '(A + Aᵀ) ÷ 2 is symmetric whatever A was.' },
      { name: 'Check Q', say: 'Show that the columns of Q have length 1 and meet at right angles.', goal: () => M.id(2), recipe: { t: ['transpose', 'Q'], m: ['matmul', 't', 'Q'], o: ['out', 'm'] }, remove: ['t', 'm'], done: 'Qᵀ Q dots every column with every other one: 1 with itself, 0 with the other.' },
    ] },
  code: s => `import numpy as np

S = np.array(${py(pair(s))}, dtype=float)
print("symmetric ", np.allclose(S, S.T))

a = np.radians(${n2(s.ang).replace('−', '-')})
Q = np.array([[np.cos(a), -np.sin(a)],
              [np.sin(a),  np.cos(a)]])${s.side === 'mirror' ? ' @ np.diag([1.0, -1.0])' : ''}
print("Q.T @ Q\\n", np.round(Q.T @ Q, 6))
print("det Q     ", np.linalg.det(Q))

T = np.array(${py(shaped(s))}, dtype=float)
print("det T     ", np.linalg.det(T), "diagonal product:", np.prod(np.diag(T)))

P = np.eye(4)[${JSON.stringify(s.order)}]                 # shuffled identity
print("shuffled  ", P @ np.array([1, 2, 3, 4]))

R = np.array(${py(AGAIN[s.again])})
print("repeated\\n", np.linalg.matrix_power(R, ${Math.round(s.k)}))

x = np.array(${py([s.p1[0], s.p2[0], s.p3[0]])}, dtype=float)
y = np.array(${py([s.p1[1], s.p2[1], s.p3[1]])}, dtype=float)
${fit(s) ? 'print("curve     ", np.linalg.solve(np.vander(x, increasing=True), y))' : '# two points share an x, so the Vandermonde matrix is singular'}`,
  about: '<p>The order and most of the types follow the original. Stochastic matrices are named in its introduction without being covered, so step 7 shows a small one. The blur signal, the two-step paths and the block builder are additions, and the names are made up.</p>',
});
}
