{
const unit = p => p, ROW = [2, -1];
const addend = s => (s.spread === 'row' ? [ROW, ROW] : s.B1), total = s => M.add(s.A1, M.scale(s.c, addend(s)));
const COLS = [[2, -1], [1, 2]], TARGET = [3, 4], LEFT = [[1, 2, 0], [0, 1, -1]], BIAS = [1, -1];
const MAPS = { turn: ['Quarter turn', [[0, -1], [1, 0]]], wide: ['Stretch sideways', [[2, 0], [0, 1]]], lean: ['Lean', [[1, 1], [0, 1]]], grow: ['Grow evenly', [[1.5, 0], [0, 1.5]]] };
const pickMap = [...Object.entries(MAPS)].map(([k, m]) => [k, m[0]]), first = s => MAPS[s.m1][1], second = s => MAPS[s.m2][1];
const route = s => (s.go <= 1 ? M.mix(M.id(2), first(s), s.go) : M.mix(first(s), M.mul(second(s), first(s)), s.go - 1));
const PIC = [[4, 1, 3], [2, 5, 1], [3, 2, 6]], gates = s => [0, 1, 2].map(i => s.gate.slice(3 * i, 3 * i + 3));
// Step 6: two ways to multiply everything with everything.
const BIG = { outer: { a: [[1], [2], [3]], b: [[4, 5]], names: ['u', 'vᵀ', 'u vᵀ'] }, kron: { a: [[1, 2], [0, -1]], b: [[1, 1], [2, 0]], names: ['A', 'B', 'A ⊗ B'] } };
const grown = ({ a, b }) => a.flatMap(r => b.map(q => r.flatMap(x => q.map(y => x * y))));
const spot = s => { const { a, b } = BIG[s.big], R = grown(BIG[s.big]), i = Math.min(s.cell[0], R.length - 1), j = Math.min(s.cell[1], R[0].length - 1); return { i, j, ai: Math.floor(i / b.length), aj: Math.floor(j / b[0].length), bi: i % b.length, bj: j % b[0].length }; };
const START = [[5, 0, 0, 2], [0, 0, 3, 0], [0, 0, 0, -1]], csr = A => { const v = [], c = [], r = [0]; for (const row of A) { row.forEach((x, j) => { if (x) { v.push(x); c.push(j); } }); r.push(v.length); } return { v, c, r }; };
const FRUIT = [[2, 1], [1, 3]], BILL = [5, 10], list = a => `[${a.map(x => n2(x)).join(', ')}]`;

Kit.add({
  id: 'operations', tab: 'Operations', title: 'Matrix operations',
  intro: 'Adding, multiplying and solving: the few things people do with matrices all day, one move at a time.',
  state: { A1: [[1, 2], [3, 4]], B1: [[2, 0], [-1, 1]], c: 1, spread: 'same', w1: 1, w2: -1, mb: [[2, 1], [1, 3], [0, 2]], at: 0, m1: 'turn', m2: 'wide', go: 2, gate: [1, 1, 1, 1, 1, 1, 1, 1, 1], big: 'outer', cell: [0, 0], sp: START, x1: 3, x2: 1 },
  names: { A1: 'A', B1: 'B', mb: 'B' },
  steps: [
    { name: 'Add and scale', title: 'Entry by entry', mode: 'grid',
      text: 'Matrices of the same shape add up entry by entry, and a scalar multiplies every entry. Libraries also allow a shortcut called <b>broadcasting</b>: a single row is repeated until it fits.',
      table: s => { const B = addend(s); return { w: 8.2, h: 2.8, items: [...sheet('a', s.A1, 0.1, 0.75, { name: 'A', look: () => ({ tone: 'q' }) }), note('p', 2.1, 1.25, `+ ${n2(s.c)} ×`, { w: 1 }), ...sheet('b', B, 3.1, 0.75, { name: 'B', look: i => ({ tone: 'k', dim: s.spread === 'row' && i > 0 }) }), note('e', 5.1, 1.25, '='), ...sheet('r', total(s), 6.1, 0.75, { name: 'result', look: () => ({ tone: 'v' }) })] }; },
      rows: s => [['Top left', `${n2(s.A1[0][0])} + ${br(s.c)} × ${br(addend(s)[0][0])} = ${n2(total(s)[0][0])}`]],
      worked: s => (s.spread === 'row' ? `B is the single row ${vec(ROW)}. The pale copy is not stored anywhere. This is how a network adds the same bias to every example.` : 'Shapes have to match: 2 × 2 with 2 × 2.'),
      controls: [{ key: 'c', label: 'c', min: -2, max: 3, step: 0.5 }, { type: 'choice', key: 'spread', label: 'B is', options: [['same', 'The same shape'], ['row', 'One row, repeated']] }], nums: ['A1', 'B1'],
      try: { say: 'choose c so that the top left result is 5.', show: { A1: [[1, 2], [3, 4]], B1: [[2, 0], [-1, 1]], c: 2, spread: 'same' }, ok: s => Math.abs(total(s)[0][0] - 5) < 1e-9, won: 'Every other entry changed along with it.' } },
    { name: 'Matrix times vector', title: 'Mix the columns', r: 4.6, c: [1.2, 1.4], lattice: () => M.T(COLS),
      text: 'A matrix times a vector is a recipe: the entries of <b>x</b> say how much of each column to take. Every layer of a neural network does this and then adds a <b>bias</b>, a fixed shift: Ax + b.',
      draw: s => { const [a, b] = M.T(COLS), p = V.scale(s.w1, a), e = V.add(p, V.scale(s.w2, b)); return [dots('goal', [TARGET], 'ink', { size: 8, label: 'target (3, 4)' }), arrow('p', O, p, 'q', '', { w: 3.5, alpha: 0.55 }), arrow('r', p, e, 'k', '', { w: 3.5, alpha: 0.55 }), arrow('a', O, a, 'q', 'column 1', { w: 5.5 }), arrow('b', O, b, 'k', 'column 2', { w: 5.5 }), arrow('y', O, e, 'v', `A x ${vec(e)}`, { w: 6 })]; },
      rows: s => [['A', mx(COLS)], ['A x', `${br(s.w1)} × (2, 1) + ${br(s.w2)} × (−1, 2)`], ['', vec(M.mul(COLS, [s.w1, s.w2]))]],
      controls: [{ key: 'w1', label: 'x₁, amount of column 1', min: -3, max: 3, step: 0.1 }, { key: 'w2', label: 'x₂, amount of column 2', min: -3, max: 3, step: 0.1 }], sweep: { key: 'w1', path: [1, 2.5, -1, 1], ms: 6000 },
      try: { say: 'choose x so that A x lands on the target.', show: { w1: 2, w2: 1 }, ok: s => V.near(M.mul(COLS, [s.w1, s.w2]), TARGET), won: 'You just solved a system of two equations by hand.' } },
    { name: 'Matrix product', title: 'Rows meet columns', mode: 'grid', hint: 'Click an entry of A B.',
      text: 'Each entry of <b>AB</b> is a dot product: a row of A with a column of B. The inner sizes must match, and the outer sizes give the shape of the result: 2 × <b>3</b> times <b>3</b> × 2 makes 2 × 2.',
      table: s => { const C = M.mul(LEFT, s.mb), i = Math.floor(s.at / 2), j = s.at % 2; return { w: 9.2, h: 3.8, items: [...sheet('a', LEFT, 0.1, 1.25, { name: 'A', look: r => ({ tone: r === i ? 'q' : '', ring: r === i }) }), note('x', 3.1, 1.75, '×'), ...sheet('b', s.mb, 4.1, 0.75, { name: 'B', look: (_, c) => ({ tone: c === j ? 'k' : '', ring: c === j }) }), note('e', 6.1, 1.75, '='), ...sheet('c', C, 7.1, 1.25, { name: 'A B', tap: true, look: (r, c) => ({ tone: 'v', ring: r === i && c === j }) })] }; },
      tap: (s, c) => ({ at: 2 * c.i + c.j }),
      rows: s => { const i = Math.floor(s.at / 2), j = s.at % 2, r = LEFT[i], c = M.col(s.mb, j); return [[`Row ${i + 1} · column ${j + 1}`, `${r.map((x, k) => `${br(x)} × ${br(c[k])}`).join(' + ')} = ${n2(V.dot(r, c))}`]]; },
      worked: 'Click the other entries to see their row and column.',
      more: 'You can also read it by columns: each column of AB is a mix of the columns of A, as in the last step. Multiplying two 1000 × 1000 matrices this way takes a billion multiplications.', nums: ['mb'], sweep: { key: 'at', path: [0, 3], ms: 6000, whole: true },
      try: { say: 'change B so that the top right entry of AB becomes 0.', show: { mb: [[2, 1], [1, -0.5], [0, 2]], at: 1 }, ok: s => Math.abs(M.mul(LEFT, s.mb)[0][1]) < 1e-9, won: 'That row and that column now have a dot product of 0.' } },
    { name: 'Order', title: 'Which one goes first?', r: 4.2, c: [0.3, 1.2],
      text: 'Multiplying matrices means doing one after the other, and the one on the right acts first. The filled letter follows your order. The dashed letter took the same two steps the other way round.',
      draw: s => [outline('other', by(M.mul(first(s), second(s))), 'k', { w: 2.4 }), letter('f', by(route(s)), 'v', { alpha: 1 })],
      rows: s => [['Your order', mx(M.mul(second(s), first(s)))], ['Swapped', mx(M.mul(first(s), second(s)))]],
      worked: s => `${V.near(M.mul(second(s), first(s)), M.mul(first(s), second(s))) ? 'These two <b>commute</b>, so the order makes no difference. That is the exception.' : 'The two results are different. Matrix multiplication is <b>not commutative</b>: AB is usually not BA.'}`, more: 'You may not swap matrices, but you may move brackets: (AB)C = A(BC), and A(B + C) = AB + AC.',
      controls: [{ type: 'choice', key: 'm1', label: 'First', options: pickMap }, { type: 'choice', key: 'm2', label: 'Then', options: pickMap }, { key: 'go', label: 'Progress', min: 0, max: 2, step: 0.01, show: x => (x === 0 ? 'start' : x <= 1 ? 'first step' : x < 2 ? 'second step' : 'done') }], sweep: { key: 'go', path: [0, 1, 1, 2], ms: 5000 },
      try: { say: 'find two different steps where the order does not matter.', show: { m1: 'turn', m2: 'grow', go: 2 }, ok: s => s.m1 !== s.m2 && V.near(M.mul(second(s), first(s)), M.mul(first(s), second(s))), won: 'Growing evenly treats all directions alike, so it commutes with everything.' } },
    { name: 'Gates', title: 'Open and close each entry', mode: 'grid', hint: 'Click a gate.',
      text: 'The <b>Hadamard product</b> A ⊙ B multiplies matching entries and nothing else. With numbers between 0 and 1 it works as a set of gates that decide how much of each entry gets through.',
      table: s => { const G = gates(s), look = t => (i, j) => ({ tone: G[i][j] ? t : '', dim: !G[i][j] }); return { w: 11.2, h: 3.8, items: [...sheet('a', PIC, 0.1, 0.75, { name: 'values', look: look('q') }), note('x', 3.1, 1.75, '⊙'), ...sheet('g', G, 4.1, 0.75, { name: 'gates', tap: true, say: 'gate', look: look('k') }), note('e', 7.1, 1.75, '='), ...sheet('r', M.map(PIC, (x, i, j) => x * G[i][j]), 8.1, 0.75, { name: 'passes', look: look('v') })] }; },
      tap: (s, c) => ({ gate: s.gate.map((g, n) => (n === 3 * c.i + c.j ? { 1: 0, 0: 0.5, 0.5: 1 }[g] : g)) }),
      rows: s => [['Gates open', `${s.gate.filter(g => g === 1).length} of 9`], ['Half open', `${s.gate.filter(g => g === 0.5).length}`]],
      worked: 'Each click goes from 1 to 0 to 0.5 and back to 1. Unlike AB, the order does not matter here: A ⊙ B = B ⊙ A.',
      try: { say: 'let only the diagonal through, fully open.', show: { gate: [1, 0, 0, 0, 1, 0, 0, 0, 1] }, ok: s => V.near(gates(s), M.id(3)), won: 'Here the gates form the identity matrix, but ⊙ uses it very differently: A I would have kept everything.' } },
    { name: 'Outer and Kronecker', extra: true, title: 'Everything times everything', mode: 'grid', hint: 'Click an entry of the result.',
      text: 'The <b>outer product</b> uvᵀ multiplies every entry of u with every entry of v. The <b>Kronecker product</b> A ⊗ B does the same with matrices: it places a scaled copy of B at every entry of A.',
      table: s => { const g = BIG[s.big], R = grown(g), p = spot(s), h = R.length, mid = 0.75 + h / 2, wa = g.a[0].length, wb = g.b[0].length, xb = wa + 1.1, xr = xb + wb + 1; return { w: xr + R[0].length + 0.1, h: h + 0.8, items: [...sheet('a', g.a, 0.1, mid - g.a.length / 2, { name: g.names[0], look: (i, j) => ({ tone: 'q', ring: i === p.ai && j === p.aj }) }), note('x', wa + 0.1, mid - 0.5, s.big === 'kron' ? '⊗' : '×'), ...sheet('b', g.b, xb, mid - g.b.length / 2, { name: g.names[1], look: (i, j) => ({ tone: 'k', ring: i === p.bi && j === p.bj }) }), note('e', xb + wb, mid - 0.5, '='), ...sheet('r', R, xr, 0.75, { name: g.names[2], tap: true, look: (i, j) => ({ tone: Math.floor(i / g.b.length) === p.ai && Math.floor(j / wb) === p.aj ? 'v' : '', ring: i === p.i && j === p.j }) })] }; },
      tap: (s, c) => ({ cell: [c.i, c.j] }),
      rows: s => { const g = BIG[s.big], p = spot(s), R = grown(g), x = g.a[p.ai][p.aj], y = g.b[p.bi][p.bj]; return [['This entry', `${br(x)} × ${br(y)} = ${n2(x * y)}`], ['Shape', `${R.length} × ${R[0].length}`], ['Rank', `${M.rank(R)}`]]; },
      worked: s => (s.big === 'outer' ? 'Every row is a multiple of v, so the rank is always 1. Any matrix can be written as a sum of such pieces, which is the idea behind SVD in the last lesson.' : 'The coloured block is one entry of A times the whole of B. A 2 × 2 with a 2 × 2 gives a 4 × 4.'),
      controls: [{ type: 'choice', key: 'big', label: 'Product', options: [['outer', 'Outer product'], ['kron', 'Kronecker product']] }] },
    { name: 'Sparse', extra: true, title: 'Store only what is there', mode: 'grid', hint: 'Click an entry to fill or empty it.',
      text: 'If most entries are zero, storing and multiplying them is a waste. <b>Compressed Sparse Row</b> (CSR) keeps three short lists: the values, the column of each value, and where each row starts. Counting starts at 0 here, as in code.',
      table: s => ({ w: 4.2, h: 3.05, items: sheet('s', s.sp, 0.1, 0, { tap: true, look: (i, j, v) => ({ tone: v ? 'qkv'[i] : '', dim: !v, say: `Row ${i}, column ${j}: ${n2(v)}` }) }) }),
      tap: (s, c) => ({ sp: M.map(s.sp, (x, i, j) => (i === c.i && j === c.j ? (x ? 0 : START[i][j] || ((i * 4 + j) % 9) + 1) : x)) }),
      rows: s => { const { v, c, r } = csr(s.sp); return [['Values', list(v)], ['Columns', list(c)], ['Row offsets', list(r)]]; },
      worked: s => { const { v, r } = csr(s.sp), n = 2 * v.length + 4; return `Row 0 is at positions ${r[0]} up to, but not including, ${r[1]}. That is ${n} stored numbers instead of 12. ${n >= 12 ? 'At this size it does not pay off.' : ''} The saving grows with the matrix.`; },
      try: { say: 'empty the middle row and watch the row offsets.', show: { sp: [[5, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, -1]] }, ok: s => s.sp[1].every(x => !x), won: 'Two equal offsets in a row mean that the row holds nothing.' } },
    { name: 'Solve', title: 'Find the x behind an answer', r: 3.7, c: [2.3, 2.2], names: ['apple price', 'banana price'],
      text: 'Two apples and one banana cost $5. One apple and three bananas cost $10. Each receipt allows a whole line of price pairs, and only one point fits both. Finding it means solving <b>A x = b</b>.',
      draw: s => [path('l1', [[-10, 25], [15, -25]], 'q', { w: 3.5 }), path('l2', [[-20, 10], [25, -5]], 'k', { w: 3.5 }), dots('x', [[s.x1, s.x2]], 'v', { size: 9, label: `$${n2(s.x1)} and $${n2(s.x2)}` })],
      rows: s => M.mul(FRUIT, [s.x1, s.x2]).map((v, i) => [['Blue receipt', 'Orange receipt'][i], `$${n2(v)} of $${BILL[i]}`]),
      worked: s => `${mx(FRUIT)} × (${n2(s.x1)}, ${n2(s.x2)}) should be (5, 10). `, more: 'If A has an inverse, x = A⁻¹b. For big systems computers split A into easy pieces instead, as the Decompositions lesson shows.',
      controls: [{ key: 'x1', label: 'Price of an apple', min: 0, max: 5, step: 0.1, show: x => '$' + n2(x) }, { key: 'x2', label: 'Price of a banana', min: 0, max: 5, step: 0.1, show: x => '$' + n2(x) }],
      try: { say: 'find prices that match both receipts.', show: { x1: 1, x2: 3 }, ok: s => V.near(M.mul(FRUIT, [s.x1, s.x2]), BILL), won: 'Apples cost $1 and bananas $3.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>When no answer is exact</h2><p>Eight points, but a line has only two numbers to choose: its height and its slope. That is eight equations with two unknowns, so no line hits every point. The best you can do is keep the squared misses small.</p>
      <label>Height at x = 0: <output id="hio"></output><input id="hi" type="range" min="-4" max="4" step="0.05" value="2"></label><label>Slope: <output id="slo"></output><input id="sl" type="range" min="-2" max="2" step="0.02" value="-0.5"></label>
      <p><button id="bestline">Use the pseudo-inverse</button> <button id="newpts">Other points</button></p><p id="miss" aria-live="polite"></p></div><svg class="plot" id="fit" viewBox="-6 -5 12 10" role="img" aria-label="Points, a line and the squares of the misses"></svg></div>`,
    mount() {
      let pts, best; const u = Math.random, misses = (a, b) => pts.reduce((s, [x, y]) => s + (y - a - b * x) ** 2, 0);
      const make = r => { const a = r() * 3 - 1.5, b = r() * 1.6 - 0.8; pts = Array.from({ length: 8 }, (_, i) => { const x = -4.4 + i * 1.25; return [x, Math.max(-4.5, Math.min(4.5, a + b * x + (r() - 0.5) * 2.6))]; }); const A = pts.map(p => [1, p[0]]), T = M.T(A); best = M.mul(M.mul(M.inv(M.mul(T, A)), T), pts.map(p => p[1])); };
      const draw = (a = +$('hi').value, b = +$('sl').value) => {
        $('fit').innerHTML = `<clipPath id="fc"><rect x="-6" y="-5" width="12" height="10" rx=".4"/></clipPath><g clip-path="url(#fc)"><rect x="-6" y="-5" width="12" height="10" fill="var(--bg)"/>${pts.map(([x, y]) => { const f = a + b * x, h = Math.abs(y - f); return `<rect x="${y > f ? x - h : x}" y="${-Math.max(y, f)}" width="${h}" height="${h}" fill="var(--k)" fill-opacity=".2" stroke="var(--k)" stroke-width=".03"/>`; }).join('')}<line x1="-7" y1="${-(a - 7 * b)}" x2="7" y2="${-(a + 7 * b)}" stroke="var(--v)" stroke-width=".09"/>${pts.map(p => `<circle cx="${p[0]}" cy="${-p[1]}" r=".16" fill="var(--ink)"/>`).join('')}</g>`;
        $('hio').textContent = n2(a); $('slo').textContent = n2(b); const m = misses(a, b), low = misses(...best);
        $('miss').innerHTML = `Total area of the squares: <b>${n2(m)}</b>. ${m < low + 0.005 ? 'No line does better than this.' : `The best line reaches ${n2(low)}.`} The <b>pseudo-inverse</b> A⁺ = (AᵀA)⁻¹Aᵀ gives it in one go. That formula needs independent columns, which these are.`;
      };
      $('hi').oninput = $('sl').oninput = () => draw(); $('newpts').onclick = () => { make(u); draw(); };
      $('bestline').onclick = () => { $('hi').value = best[0]; $('sl').value = best[1]; draw(...best); };
      let seed = 9; make(() => (seed = (seed * 16807) % 2147483647) / 2147483647); draw();
    } },
  builder: {
    inputs: { A: { name: 'A', cls: 'q', about: 'The 2 × 2 matrix A from step 1.', get: s => s.A1 }, B: { name: 'B', cls: 'k', about: 'The 2 × 2 matrix B from step 1.', get: s => s.B1 }, x: { name: 'x', cls: 'v', about: 'The amounts x₁ and x₂ from step 2.', get: s => [s.w1, s.w2] }, b: { name: 'bias', about: 'A fixed shift, (1, −1).', get: () => BIAS }, y: { name: 'y = A x', cls: 'v', about: 'What came out when A acted on x.', get: s => M.mul(s.A1, [s.w1, s.w2]) } },
    vary: ['A1', 'B1', 'w1', 'w2'], blocks: ['matmul', 'entries', 'add', 'transpose', 'inverse'],
    tasks: [
      { name: 'One network layer', say: 'Compute A x plus the bias.', goal: s => V.add(M.mul(s.A1, [s.w1, s.w2]), BIAS), recipe: { m: ['matmul', 'A', 'x'], r: ['add', 'm', 'b'], o: ['out', 'r'] }, remove: ['m'], done: 'This is the linear part of a neural network layer.' },
      { name: 'Solve for x', say: 'Find x when you only know A and y.', goal: s => [s.w1, s.w2], recipe: { i: ['inverse', 'A'], r: ['matmul', 'i', 'y'], o: ['out', 'r'] }, remove: ['i', 'r'], must: { ok: used => !used.includes('in:x'), say: 'That is x, but the point is to find it from A and y alone.' }, done: 'x = A⁻¹y, the same as finding the two fruit prices.' },
      { name: 'Transpose a product', say: 'Compute the transpose of AB, but transpose A and B before multiplying.', goal: s => M.T(M.mul(s.A1, s.B1)), recipe: { s: ['transpose', 'B'], t: ['transpose', 'A'], m: ['matmul', 's', 't'], o: ['out', 'm'] }, remove: ['m'], must: { ok: used => used.filter(t => t === 'transpose').length === 2 && used.filter(t => t === 'matmul').length === 1, say: 'Right answer. Now try it with two transposes and one multiplication.' }, done: '(AB)ᵀ = BᵀAᵀ. The order turns around.' },
    ] },
  code: s => `import numpy as np

A = np.array(${py(s.A1)}, dtype=float)
B = np.array(${py(s.B1)}, dtype=float)
${s.spread === 'row' ? `row = np.array(${py(ROW)})             # repeated for every row of A
print("A + c row\\n", A + ${s.c} * row)` : `print("A + cB\\n", A + ${s.c} * B)`}
print("A @ B\\n", A @ B)            # matrix product
print("B @ A\\n", B @ A)            # usually different
print("A * B\\n", A * B)            # entry by entry (Hadamard)
print("kron\\n", np.kron(A, B))
print("outer\\n", np.outer([1, 2, 3], [4, 5]))

# mixing columns
print(np.array([[2, -1], [1, 2]]) @ np.array([${s.w1}, ${s.w2}]))

# the fruit prices, without computing an inverse
print(np.linalg.solve(np.array([[2.0, 1], [1, 3]]), np.array([5.0, 10])))

# sparse storage
S = np.array(${py(s.sp)})
rows, cols = np.nonzero(S)
print(S[rows, cols], cols, np.concatenate([[0], np.cumsum((S != 0).sum(axis=1))]))`,
  about: '<p>The fruit prices, the sparse example and most of the operations come from the original. Broadcasting and the Kronecker product are named in its introduction without being covered, so steps 1 and 6 add them. The line fitting experiment and the block builder are additions, and the points are generated.</p>',
});
}
