{
const CAFE = [3, 2], rows = s => V.dual(s.b1, s.b2), coords = s => { const D = rows(s); return D && D.map(r => V.dot(r, s.v)); };
const mixOf = (s, x) => V.add(V.scale(x[0], s.b1), V.scale(x[1], s.b2)), lattice = s => (rows(s) ? [s.b1, s.b2] : null);
const NONE = 'These two arrows are on the same line, so they cannot reach the rest of the plane. They are <b>not a basis</b>.';
const basis = (s, grab) => [arrow('b1', O, s.b1, 'q', 'b₁', { w: 6, grab: grab && 'b1' }), arrow('b2', O, s.b2, 'k', 'b₂', { w: 6, grab: grab && 'b2' })];
// Lines on which a ruler gives a fixed reading.
const level = (r, k) => { const foot = V.scale(k / V.dot(r, r), r), d = V.scale(20, V.unit([-r[1], r[0]])); return [V.sub(foot, d), V.add(foot, d)]; };
const KINDS = { friend: [[1, 1], [-1, 1]], turned: [[0.8, 0.6], [-0.6, 0.8]], skew: [[2, 0], [1, 1]], plain: [[1, 0], [0, 1]] };
// The café story always uses the friend's streets, whatever basis was tried before.
const F = { b1: KINDS.friend[0], b2: KINDS.friend[1] };
const orthonormal = s => V.near([V.len(s.b1), V.len(s.b2), V.dot(s.b1, s.b2)], [1, 1, 0], 1e-9);

Kit.add({
  id: 'basis-and-duality', tab: 'Basis', title: 'Basis and duality',
  intro: 'The same point can be written with different numbers. It depends on which arrows you measure with.',
  state: { v: [3, 2], b1: [1, 1], b2: [-1, 1], x1: 1, x2: 1, morph: 0, ruler: '1' },
  names: { b1: 'b₁', b2: 'b₂' },
  eq: [[0, '<i class="v">v</i>'], '=', [2, '<i>P</i> <i class="k">x</i>'], '&emsp;', [1, '<i class="k">x</i>'], '=', [3, '<i>P</i><sup>−1</sup>'], [4, '<i class="v">v</i>']],
  steps: [
    { name: 'Standard basis', title: 'What the numbers really mean', r: 4.4, c: [1, 1],
      text: 'Writing <b>v</b> as two numbers is a recipe: take that many steps of <b>i</b> and that many of <b>j</b>. These two unit arrows are the <b>standard basis</b>, and the amounts are the <b>coordinates</b>.',
      draw: s => [path('w', [O, [s.v[0], 0], s.v], 'soft', { w: 3, dash: [6, 6] }), arrow('b1', O, [1, 0], 'q', 'i', { w: 6 }), arrow('b2', O, [0, 1], 'k', 'j', { w: 6 }), arrow('v', O, s.v, 'v', `v ${vec(s.v)}`, { grab: 'v', w: 5 })],
      rows: s => [['Steps of i', s.v[0], { max: 6, both: true, col: 'q' }], ['Steps of j', s.v[1], { max: 6, both: true, col: 'k' }]], worked: s => `v = ${n2(s.v[0])}i + ${br(s.v[1])}j`, nums: ['v'] },
    { name: 'New basis', title: 'Choose other building blocks', r: 4.4, c: [0.5, 1], lattice,
      text: 'Any two arrows on different lines can be a <b>basis</b>. They must be independent, and between them reach everything. The pink grid shows steps of b₁ and b₂. Drag them: <b>v</b> stays where it is, and only its coordinates change.',
      draw: s => { const x = coords(s); return [path('w', x ? [O, V.scale(x[0], s.b1), s.v] : [O, O, O], 'ink', { w: 2.5, dash: [6, 6] }), arrow('v', O, s.v, 'v', 'v', { grab: 'v', w: 5 }), ...basis(s, true)]; },
      rows: s => { const x = coords(s); return x ? [['Steps of b₁', x[0], { max: 8, both: true, col: 'q' }], ['Steps of b₂', x[1], { max: 8, both: true, col: 'k' }]] : []; },
      worked: s => { const x = coords(s); return x ? `v = ${n2(x[0])}b₁ + ${br(x[1])}b₂. In standard coordinates it is still ${vec(s.v)}.` : NONE; }, nums: ['b1', 'b2'],
      try: { say: 'choose b₁ and b₂ so that v is exactly 1 step of each.', show: { v: [3, 2], b1: [2, 0], b2: [1, 2] }, ok: s => { const x = coords(s); return !!x && V.near(x, [1, 1]); }, won: 'Any pair that adds up to v will do.' } },
    { name: 'Recipe', title: 'Two ways to reach the same café', r: 4.4, c: [0.8, 1.4], lattice: () => lattice(F),
      text: 'You say the café is 3 blocks east and 2 north. Your friend walks along the diagonals b₁ and b₂, so their directions use other numbers. Follow their recipe. Stacking b₁ and b₂ as columns gives the matrix <b>P</b>, and P times the recipe is the place you reach.',
      draw: s => { const end = mixOf(F, [s.x1, s.x2]); return [dots('cafe', [CAFE], 'ink', { size: 9, label: 'café' }), arrow('w1', O, V.scale(s.x1, F.b1), 'q', '', { w: 3.5, alpha: 0.55 }), arrow('w2', V.scale(s.x1, F.b1), end, 'k', '', { w: 3.5, alpha: 0.55 }), ...basis(F), arrow('v', O, end, 'v', `you are at ${vec(end)}`, { w: 5 })]; },
      rows: s => [0, 1].map(i => [['east', 'north'][i], `${br(F.b1[i])} × ${br(s.x1)} + ${br(F.b2[i])} × ${br(s.x2)} = ${n2(mixOf(F, [s.x1, s.x2])[i])}`]),
      worked: 'P has the rows (1, −1) and (1, 1), so its columns are b₁ and b₂.',
      controls: [{ key: 'x1', label: 'Steps along b₁:', min: -4, max: 4, step: 0.1 }, { key: 'x2', label: 'Steps along b₂:', min: -4, max: 4, step: 0.1 }],
      try: { say: 'walk to the café on your friend’s streets.', show: { x1: 2.5, x2: -0.5 }, ok: s => V.near(mixOf(F, [s.x1, s.x2]), CAFE, 1e-6), won: 'Same café, different directions.' } },
    { name: 'Undo', title: 'Translate back with P⁻¹', r: 4.6, c: [0.5, 0.8], lattice: s => { const D = rows(s); if (!D) return null; const f = p => V.mix(p, D.map(r => V.dot(r, p)), s.morph); return [f(s.b1), f(s.b2)]; },
      text: 'To turn your coordinates into your friend’s, undo P by multiplying by its inverse, <b>P⁻¹</b>. Slide to redraw the map the way your friend sees it: their streets become the straight ones. The café is the same place on both maps.',
      draw: s => { const D = rows(s), f = p => (D ? V.mix(p, D.map(r => V.dot(r, p)), s.morph) : p); return [arrow('b1', O, f(s.b1), 'q', 'b₁', { w: 6 }), arrow('b2', O, f(s.b2), 'k', 'b₂', { w: 6 }), arrow('v', O, f(s.v), 'v', s.morph === 1 && D ? `v ${vec(f(s.v))}` : s.morph === 0 ? `v ${vec(s.v)}` : 'v', { w: 5 })]; },
      rows: s => { const D = rows(s); return D ? D.map((r, i) => [`x${'₁₂'[i]}`, `${br(r[0])} × ${br(s.v[0])} + ${br(r[1])} × ${br(s.v[1])} = ${n2(V.dot(r, s.v))}`]) : []; },
      worked: s => (rows(s) ? `Your ${vec(s.v)} is your friend’s ${vec(coords(s))}. The frames in between are only there for the animation.` : NONE + ' P has no inverse.'),
      controls: [{ key: 'morph', label: 'Your map to your friend’s map', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], nums: ['v', 'b1', 'b2'], sweep: { key: 'morph', path: [0, 1], ms: 3600 } },
    { name: 'Rulers', title: 'Every coordinate is a measurement', r: 4.4, c: [0.5, 1],
      text: 'A <b>linear functional</b> is a ruler: it turns a vector into one number, and a sum of vectors into the sum of their readings. In practice it is a row you dot with. The rows of P⁻¹ are the <b>dual basis</b>, one ruler per coordinate. Each line joins points with the same reading, and the dots mark 1, 2 and 3.',
      draw: s => { const D = rows(s); if (!D) return basis(s, true); const i = s.ruler - 1, r = D[i], b = [s.b1, s.b2][i], col = i ? 'k' : 'q', n = Math.min(12, Math.ceil(9 * V.len(r))); return [...Array.from({ length: 2 * n + 1 }, (_, j) => path('l' + (j - n), level(r, j - n), col, { w: j === n ? 3 : 1.4, alpha: 0.5 })), path('here', level(r, V.dot(r, s.v)), 'v', { w: 3, dash: [7, 6] }), ...[1, 2, 3].map(k => dots('t' + k, [V.scale(k, b)], col, { size: 4, label: String(k) })), ...basis(s).map(a => ({ ...a, label: '' })), arrow('v', O, s.v, 'v', `v reads ${n2(V.dot(r, s.v))}`, { grab: 'v', w: 6 })]; },
      rows: s => { const D = rows(s); if (!D) return []; const r = D[s.ruler - 1], n = 'b' + '₁₂'[s.ruler - 1] + '*'; return [[`${n} (the ruler)`, vec(r)], [`${n} on b₁`, n2(V.dot(r, s.b1))], [`${n} on b₂`, n2(V.dot(r, s.b2))], [`${n} on v`, n2(V.dot(r, s.v))]]; },
      worked: s => (rows(s) ? 'A ruler reads 1 on its own basis arrow and 0 on the other. That is all it needs, because being linear takes care of the rest.' : NONE),
      controls: [{ type: 'choice', key: 'ruler', label: 'Ruler', options: [['1', 'First, b₁*'], ['2', 'Second, b₂*']] }], nums: ['v'],
      try: { say: 'with the first ruler, move v to another spot that also reads 2.5.', show: { b1: [1, 1], b2: [-1, 1], ruler: '1', v: [2, 3] }, ok: s => { const D = rows(s); return !!D && s.ruler === '1' && Math.abs(V.dot(D[0], s.v) - 2.5) < 1e-6 && !V.near(s.v, [3, 2]); }, won: 'Moving along a line changes nothing for this ruler. The other ruler sees it all.' } },
    { name: 'The trap', title: 'When is the ruler just the arrow?', r: 4.4, c: [0.8, 1], lattice,
      text: 'It is tempting to read a coordinate by dotting v with b₁ itself. That works only when the basis is <b>orthonormal</b>: arrows at right angles, each of length 1. For anything else you need the rulers from P⁻¹, drawn here as wide pale arrows.',
      draw: s => { const D = rows(s); return [...(D ? [arrow('r1', O, D[0], 'q', '', { w: 9, alpha: 0.35 }), arrow('r2', O, D[1], 'k', '', { w: 9, alpha: 0.35 })] : []), arrow('v', O, s.v, 'v', 'v', { grab: 'v', w: 5 }), ...basis(s, true)]; },
      rows: s => { const x = coords(s); return x ? [['True coordinates', vec(x)], ['b₁ · v and b₂ · v', vec([V.dot(s.b1, s.v), V.dot(s.b2, s.v)])], ['b₁ and b₁*', `${vec(s.b1)} and ${vec(rows(s)[0])}`]] : []; },
      worked: s => (!rows(s) ? NONE : orthonormal(s) ? 'Orthonormal: the wide ruler arrows sit exactly on the basis arrows, and the shortcut works.' : 'The rulers do not match the arrows, so the shortcut gives the wrong coordinates.'),
      controls: [{ type: 'choice', key: 'kind', label: 'Basis', options: [['friend', 'Your friend’s'], ['skew', 'Skewed'], ['turned', 'Turned, length 1'], ['plain', 'Standard']], now: s => Object.keys(KINDS).find(k => V.near([...s.b1, ...s.b2], KINDS[k].flat())), run: (s, k) => ({ b1: KINDS[k][0].slice(), b2: KINDS[k][1].slice() }) }], nums: ['v'],
      try: { say: 'find a basis, other than the standard one, where the shortcut works.', show: { b1: [0.8, 0.6], b2: [-0.6, 0.8] }, ok: s => !!rows(s) && orthonormal(s) && !V.near(s.b1, [1, 0]), won: 'Rotating an orthonormal basis keeps it orthonormal.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Find a better basis for data</h2><p>Here is where a change of basis pays off. These 70 made-up points spread mostly along one slanted direction. Turn the axes until one of them catches as much of the spread as possible.</p><p>That is the idea behind <b>PCA</b>, principal component analysis: use the directions of greatest variation as the new basis, then drop the ones that hold little.</p>
      <label>Turn the axes by <output id="ango"></output><input id="ang" type="range" min="0" max="180" step="1" value="100"></label><p><button id="best">Find the best direction</button></p>
      <div class="meter"><span id="v1"></span><div id="v1b" style="background:var(--q)"></div></div><div class="meter"><span id="v2"></span><div class="k" id="v2b"></div></div></div>
      <svg class="plot" id="cloud" viewBox="-6 -5 12 10" role="img" aria-label="A cloud of points and two turning axes"></svg></div>`,
    mount() {
      let seed = 41, raf = 0; const u = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), t0 = 0.6;
      let P = Array.from({ length: 70 }, () => { const a = 2 * g(), b = 0.6 * g(); return [a * Math.cos(t0) - b * Math.sin(t0), a * Math.sin(t0) + b * Math.cos(t0)]; }); const mean = V.scale(1 / 70, P.reduce(V.add)); P = P.map(p => V.sub(p, mean));
      const spread = d => P.reduce((s, p) => s + V.dot(p, d) ** 2, 0) / P.length, xy = P.reduce((s, p) => s + p[0] * p[1], 0) / P.length, best = (Math.atan2(2 * xy, spread([1, 0]) - spread([0, 1])) / 2 * 180 / Math.PI + 180) % 180;
      const draw = () => { const t = $('ang').value * Math.PI / 180, d = [Math.cos(t), Math.sin(t)], e = [-d[1], d[0]], a = spread(d), b = spread(e), L = (v, c) => `<line x1="${-9 * v[0]}" y1="${9 * v[1]}" x2="${9 * v[0]}" y2="${-9 * v[1]}" stroke="var(--${c})" stroke-width=".07"/>`;
        $('cloud').innerHTML = `<clipPath id="cl"><rect x="-6" y="-5" width="12" height="10" rx=".4"/></clipPath><g clip-path="url(#cl)"><rect x="-6" y="-5" width="12" height="10" fill="var(--bg)"/>${L(e, 'k')}${P.map(p => { const f = V.scale(V.dot(p, d), d); return `<line x1="${p[0]}" y1="${-p[1]}" x2="${f[0]}" y2="${-f[1]}" stroke="var(--soft)" stroke-width=".025"/>`; }).join('')}${L(d, 'q')}${P.map(p => { const f = V.scale(V.dot(p, d), d); return `<circle cx="${f[0]}" cy="${-f[1]}" r=".08" fill="var(--q)"/>`; }).join('')}${P.map(p => `<circle cx="${p[0]}" cy="${-p[1]}" r=".13" fill="var(--ink)"/>`).join('')}</g>`;
        const pc = Math.round(a / (a + b) * 100); $('ango').textContent = `${$('ang').value}°`; $('v1').textContent = `Blue axis holds ${pc}% of the spread`; $('v2').textContent = `Orange axis holds ${100 - pc}%`; $('v1b').style.width = pc + '%'; $('v2b').style.width = 100 - pc + '%'; };
      $('ang').oninput = () => { cancelAnimationFrame(raf); draw(); };
      $('best').onclick = () => { cancelAnimationFrame(raf); const go = () => { const e = $('ang'); if (!e) return; const gap = Math.round(best) - e.value; e.value = +e.value + (Math.abs(gap) < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches ? gap : Math.sign(gap) * Math.ceil(Math.abs(gap) * 0.09)); draw(); if (+e.value !== Math.round(best)) raf = requestAnimationFrame(go); }; go(); };
      draw();
    } },
  builder: {
    inputs: { v: { name: 'v', cls: 'v', about: 'The vector v.', get: s => s.v }, b1: { name: 'b₁', cls: 'q', about: 'The first basis vector.', get: s => s.b1 }, b2: { name: 'b₂', cls: 'k', about: 'The second basis vector.', get: s => s.b2 }, r1: { name: 'Ruler b₁*', cls: 'q', about: 'The first row of P⁻¹.', get: s => (rows(s) || [])[0] }, r2: { name: 'Ruler b₂*', cls: 'k', about: 'The second row of P⁻¹.', get: s => (rows(s) || [])[1] } },
    vary: ['v', 'b1', 'b2'], blocks: ['dot', 'scale', 'add'],
    tasks: [
      { name: 'Read a coordinate', say: 'Find how many steps of b₁ are in v.', goal: s => (coords(s) || [0])[0], recipe: { x: ['dot', 'r1', 'v'], o: ['out', 'x'] }, remove: ['x'], done: 'One ruler, one coordinate. Swap the ruler for b₁ itself and see it go wrong.' },
      { name: 'Take apart and rebuild', say: 'Read both coordinates of v, then use them to build v again from b₁ and b₂.', goal: s => s.v, recipe: { x1: ['dot', 'r1', 'v'], x2: ['dot', 'r2', 'v'], w1: ['scale', 'x1', 'b1'], w2: ['scale', 'x2', 'b2'], sum: ['add', 'w1', 'w2'], o: ['out', 'sum'] }, remove: ['w2'], must: { ok: used => ['dot', 'scale'].every(t => used.filter(x => x === t).length > 1), say: 'That is v, but it has to be rebuilt from both of its coordinates.' }, done: 'Rulers take v apart and basis vectors put it back. This is P times P⁻¹ at work.' },
      { name: 'Check a ruler', say: 'Show that the first ruler ignores b₂.', goal: () => 0, recipe: { x: ['dot', 'r1', 'b2'], o: ['out', 'x'] }, remove: ['x'], must: { ok: used => ['in:r1', 'in:b2'].every(t => used.includes(t)), say: 'That gives 0, but it does not use the first ruler on b₂.' }, done: 'It reads 0 on b₂ and would read 1 on b₁.' },
    ] },
  code: s => `import numpy as np

v = np.array([${s.v.join(', ')}], dtype=float)
P = np.array([[${s.b1[0]}, ${s.b2[0]}],     # b1 and b2 are the columns
              [${s.b1[1]}, ${s.b2[1]}]], dtype=float)

${rows(s) ? `x = np.linalg.solve(P, v)      # coordinates in the new basis
print(x, P @ x)                # the recipe leads back to v

rulers = np.linalg.inv(P)      # each row is one dual basis vector
print(rulers @ v)              # the same coordinates
print(rulers @ P)              # 1 on its own arrow, 0 on the other

print(P.T @ v)                 # the shortcut: right only if P is orthonormal` : '# b1 and b2 are on the same line, so P has no inverse and this is not a basis\nprint(np.linalg.matrix_rank(P))'}`,
  about: '<p>The café story and its numbers come from the original. The turning map, the ruler lines, the data experiment and the block builder are additions. The points in the experiment are generated, not real data.</p>',
});
}
