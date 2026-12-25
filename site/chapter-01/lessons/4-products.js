{
const arc = (u, v, r) => { const a = Math.atan2(u[1], u[0]); let d = Math.atan2(v[1], v[0]) - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Array.from({ length: 41 }, (_, i) => [r * Math.cos(a + d * i / 40), r * Math.sin(a + d * i / 40)]); };
const some = (...v) => v.every(x => V.len(x) > 1e-9), third = v => V.scale(1 / 3, v);
const cross = s => (s.swap === 'ab' ? V.cross(s.p, s.q) : V.cross(s.q, s.p));
// The third edge of the box, pressed towards the plane of a and b by the slider.
const edge = s => { const n = V.cross(s.p, s.q); return V.len(n) < 1e-9 ? s.r : V.sub(s.r, V.scale(s.flat, V.proj(s.r, n))); };
const box = (a, b, c) => { const P = (i, j, k) => [0, 1, 2].map(n => i * a[n] + j * b[n] + k * c[n]); return [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]].map(f => f.map(p => P(...p))); };
const A = '<i>a</i>', B = '<i class="k">b</i>', C = '<i class="v">c</i>';

Kit.add({
  id: 'products', tab: 'Products', title: 'Vector products',
  intro: 'There are several ways to multiply vectors. Each one answers a different question about them.',
  state: { a: [2, 3], b: [4, 1], size: 1, p: [2.5, 0, 0], q: [1, 2.5, 0], r: [0.5, 0.5, 2.5], swap: 'ab', flat: 0 },
  names: { p: 'a', q: 'b', r: 'c' },
  eq: s => (s.step < 3 ? [[0, `${A} · ${B}`], '=', [1, `‖${A}‖ ‖${B}‖`], [2, 'cos <i class="v">θ</i>']] : s.step === 3 ? [[3, `‖${A} × ${B}‖`], `= ‖${A}‖ ‖${B}‖ sin θ`] : s.step === 4 ? ['volume = |', [4, `${A} · (${B} × ${C})`], '|'] : [[5, `${A} × (${B} × ${C})`], `= (${A}·${C})${B} − (${A}·${B})${C}`]),
  steps: [
    { name: 'Dot product', title: 'Multiply, then add up', r: 4.8, c: [1.5, 1.5],
      text: 'The <b>dot product</b> takes two vectors and gives one number. Multiply the matching entries and add the results. It is large when the arrows agree, zero when they are orthogonal and negative when they oppose each other.',
      draw: s => [arrow('a', O, s.a, 'q', `a ${vec(s.a)}`, { grab: 'a', w: 6 }), arrow('b', O, s.b, 'k', `b ${vec(s.b)}`, { grab: 'b', w: 6 })],
      rows: s => [['x times x', s.a[0] * s.b[0], { max: 36, both: true }], ['y times y', s.a[1] * s.b[1], { max: 36, both: true }], ['a · b', V.dot(s.a, s.b), { max: 36, both: true, col: 'v' }]],
      worked: s => `${br(s.a[0])} × ${br(s.b[0])} + ${br(s.a[1])} × ${br(s.b[1])} = ${n2(V.dot(s.a, s.b))}<br>The dot product is the most common <b>inner product</b>. Order does not matter, and a · a is the length of a squared.`, nums: ['a', 'b'],
      try: { say: 'make the dot product exactly 0 with two arrows that are not zero.', show: { a: [2, 3], b: [3, -2] }, ok: s => some(s.a, s.b) && Math.abs(V.dot(s.a, s.b)) < 1e-9, won: 'Zero means a right angle. This is the exact test for orthogonal vectors.' } },
    { name: 'Projection', title: 'The shadow of one on the other', r: 4.8, c: [1.5, 1.5],
      text: 'Shine a light straight down onto the line of <b>b</b>. The shadow that <b>a</b> casts there is its <b>projection</b>: the part of a that goes in the direction of b. The dot product is the shadow’s length times the length of b.',
      draw: s => { if (!some(s.b)) return [arrow('a', O, s.a, 'q', 'a', { grab: 'a' }), arrow('b', O, s.b, 'k', 'b', { grab: 'b' })]; const f = V.proj(s.a, s.b), u = V.unit(s.b); return [path('l', [V.scale(-20, u), V.scale(20, u)], 'soft', { dash: [3, 6] }), arrow('b', O, s.b, 'k', 'b', { grab: 'b', w: 4 }), path('drop', [s.a, f], 'soft', { w: 2.5, dash: [5, 5] }), arrow('f', O, f, 'v', 'shadow', { w: 8, alpha: 0.85 }), arrow('a', O, s.a, 'q', 'a', { grab: 'a', w: 5 })]; },
      rows: s => (some(s.b) ? [['Shadow length', V.dot(s.a, s.b) / V.len(s.b), { max: 8, both: true, col: 'v' }], ['Length of b', V.len(s.b), { max: 8, both: true, col: 'k' }]] : [['Shadow', 'b has no direction']]),
      worked: s => (some(s.b) ? `${br(V.dot(s.a, s.b) / V.len(s.b))} × ${n2(V.len(s.b))} = ${n2(V.dot(s.a, s.b))}. The minus sign appears when the shadow falls behind the origin.` : ''), nums: ['a', 'b'] },
    { name: 'Cosine', title: 'Compare direction only', r: 5.4, c: [1.5, 1.5],
      text: '<b>Cosine similarity</b> divides the dot product by both lengths. What is left depends only on the angle, from 1 for the same direction to −1 for opposite ones. Stretch b: the dot product changes and the cosine does not.',
      draw: s => { const b = V.scale(s.size, s.b), ok = some(s.a, b); return [path('arc', ok ? arc(s.a, b, Math.min(1.2, V.len(s.a) * 0.6)) : [O, O], 'v', { w: 3 }), arrow('a', O, s.a, 'q', 'a', { grab: 'a', w: 6 }), arrow('b', O, b, 'k', `b × ${n2(s.size)}`, { w: 6 })]; },
      rows: s => { const b = V.scale(s.size, s.b); return some(s.a, b) ? [['Dot product', V.dot(s.a, b), { max: 40, both: true, col: 'ink' }], ['Cosine', V.cos(s.a, b), { max: 1, both: true, col: 'v' }], ['Angle', `${n2(V.angle(s.a, b), 1)}°`]] : [['Cosine', 'needs two arrows with some length']]; },
      worked: s => { const b = V.scale(s.size, s.b); return some(s.a, b) ? `${br(V.dot(s.a, b))} ÷ (${n2(V.len(s.a))} × ${n2(V.len(b))}) = ${n2(V.cos(s.a, b))}` : ''; },
      controls: [{ key: 'size', label: 'Stretch b by', min: 0.2, max: 2, step: 0.1 }], nums: ['a', 'b'], sweep: { key: 'size', path: [1, 2, 0.4, 1], ms: 6000 } },
    { name: 'Cross product', title: 'A new arrow at right angles', mode: '3d', r: 4, c: [1, 1, 0.8],
      text: 'In 3D the <b>cross product</b> gives a vector perpendicular to both. Its length equals the area of the shaded parallelogram. Point the fingers of your right hand along the first vector and curl them to the second: your thumb shows the direction. (The pink arrow is drawn at a third of its length.)',
      draw: s => { const x = cross(s); return [area('par', [O, s.p, V.add(s.p, s.q), s.q], 'v', { alpha: 0.9 }), arrow('a', O, s.p, 'q', 'a', { grab: 'p', w: 5.5 }), arrow('b', O, s.q, 'k', 'b', { grab: 'q', w: 5.5 }), arrow('x', O, third(x), 'v', s.swap === 'ab' ? 'a × b' : 'b × a', { w: 6.5 })]; },
      rows: s => { const x = cross(s); return [[s.swap === 'ab' ? 'a × b' : 'b × a', vec(x)], ['Area', n2(V.len(x))], ['Dot with a', n2(V.dot(x, s.p))], ['Dot with b', n2(V.dot(x, s.q))]]; },
      worked: s => (V.len(cross(s)) < 1e-9 ? 'The arrows are parallel, so there is no area and no perpendicular direction to pick.' : 'Both dot products are 0, so it really is perpendicular to a and b.'),
      controls: [{ type: 'choice', key: 'swap', label: 'Order', options: [['ab', 'a × b'], ['ba', 'b × a']] }], nums: ['p', 'q'],
      try: { say: 'swap the order and watch the pink arrow flip.', show: { p: [2.5, 0, 0], q: [1, 2.5, 0], swap: 'ba' }, ok: s => s.swap === 'ba', won: 'a × b = −(b × a). Order matters here.' } },
    { name: 'Volume', title: 'Three arrows make a box', mode: '3d', r: 4.4, c: [1.5, 1.4, 1.1],
      text: 'Cross two vectors, then dot with the third. The size of this <b>scalar triple product</b> is the volume of the slanted box they span. Press the box flat: at zero volume the three arrows are <b>coplanar</b>, which also means they are linearly dependent.',
      draw: s => { const c = edge(s); return [...box(s.p, s.q, c).map((f, i) => area('f' + i, f, 'v', { alpha: 0.42 })), arrow('a', O, s.p, 'q', 'a', { grab: 'p', w: 5.5 }), arrow('b', O, s.q, 'k', 'b', { grab: 'q', w: 5.5 }), arrow('c', O, c, 'v', 'c', { w: 5.5 })]; },
      rows: s => { const c = edge(s), t = n2(V.det3(s.p, s.q, c)); return [['b × c', vec(V.cross(s.q, c))], ['a · (b × c)', t], ['b · (c × a)', n2(V.det3(s.q, c, s.p))], ['c · (a × b)', n2(V.det3(c, s.p, s.q))]]; },
      worked: s => (Math.abs(V.det3(s.p, s.q, edge(s))) < 1e-6 ? 'Volume 0. The arrows all lie in one plane.' : `Volume ${n2(Math.abs(V.det3(s.p, s.q, edge(s))))}. Moving the letters round in a circle does not change the result.`),
      controls: [{ key: 'flat', label: 'Press flat', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], nums: ['p', 'q', 'r'], sweep: { key: 'flat', path: [0, 1, 0], ms: 5000 },
      try: { say: 'bring the volume down to 0.', show: { p: [2.5, 0, 0], q: [1, 2.5, 0], r: [0.5, 0.5, 2.5], flat: 1 }, ok: s => some(s.p, s.q, s.r) && Math.abs(V.det3(s.p, s.q, edge(s))) < 1e-6, won: 'Zero volume is a quick test for three vectors in one plane.' } },
    { name: 'Twice', title: 'Cross twice and land back in the plane', mode: '3d', r: 4.6, c: [0.6, 0.8, 0.8],
      text: 'b × c sticks out of the plane of b and c. Crossing <b>a</b> with it turns you back <b>into</b> that plane, so the answer is a mix of b and c. The dot products say how much of each. (Dashed and black arrows are drawn at a third of their length.)',
      draw: s => { const bc = V.cross(s.q, s.r), x = V.cross(s.p, bc), at = (i, j) => V.add(V.scale(i, s.q), V.scale(j, s.r)); return [area('pl', [at(-1, -1), at(1.3, -1), at(1.3, 1.3), at(-1, 1.3)], 'soft', { alpha: 0.6 }), path('bc', [O, third(bc)], 'soft', { w: 3, dash: [6, 6], label: 'b × c' }), arrow('a', O, s.p, 'q', 'a', { grab: 'p', w: 5 }), arrow('b', O, s.q, 'k', 'b', { grab: 'q', w: 5 }), arrow('c', O, s.r, 'v', 'c', { grab: 'r', w: 5 }), arrow('x', O, third(x), 'ink', 'a × (b × c)', { w: 7 })]; },
      rows: s => [['a × (b × c)', vec(V.cross(s.p, V.cross(s.q, s.r)))], ['(a·c)b − (a·b)c', vec(V.sub(V.scale(V.dot(s.p, s.r), s.q), V.scale(V.dot(s.p, s.q), s.r)))], ['(a × b) × c', vec(V.cross(V.cross(s.p, s.q), s.r))]],
      worked: 'The first two always match. The third is usually different, so brackets matter with cross products.', nums: ['p', 'q', 'r'] },
  ],
  lab: {
    html: `<div class="split"><div><h2>The outer product</h2><p>The dot product squeezes two vectors into one number. The <b>outer product</b> goes the other way and multiplies every entry of a with every entry of b, which fills a table.</p><p>The outlined cells on the diagonal are the matching pairs. Add them up and you have the dot product again. Every row is a multiple of b, so the whole table still holds only one direction.</p><p id="outer"></p><button id="roll">Try other numbers</button></div><div id="table"></div></div>`,
    mount() {
      const a = [2, -1, 3], b = [1, 2, -2];
      const cells = () => { const top = Math.max(1, ...a.flatMap(x => b.map(y => Math.abs(x * y)))); a.forEach((x, i) => b.forEach((y, j) => { const e = $(`o${i}${j}`), v = x * y; e.textContent = n2(v); e.style.background = `color-mix(in oklab,var(--${v < 0 ? 'q' : 'k'}) ${Math.round(Math.abs(v) / top * 46)}%,var(--bg))`; })); $('outer').innerHTML = `Diagonal: ${a.map((x, i) => br(x * b[i])).join(' + ')} = <b>${n2(V.dot(a, b))}</b>, the dot product. Orange is positive, blue is negative.`; };
      const field = (v, k, i) => `<input type="number" step="1" min="-9" max="9" value="${v}" data-v="${k}" data-i="${i}" aria-label="${k}, number ${i + 1}">`;
      const draw = () => { $('table').innerHTML = `<table class="tablet"><tr><th>a ↓ &nbsp;b →</th>${b.map((x, i) => `<th>${field(x, 'b', i)}</th>`).join('')}</tr>${a.map((x, i) => `<tr><th>${field(x, 'a', i)}</th>${b.map((_, j) => `<td id="o${i}${j}" class="${i === j ? 'diag' : ''}"></td>`).join('')}</tr>`).join('')}</table>`; cells(); };
      $('table').oninput = e => { const x = parseFloat(e.target.value); if (!Number.isFinite(x)) return; (e.target.dataset.v === 'a' ? a : b)[e.target.dataset.i] = Math.max(-9, Math.min(9, x)); cells(); };
      $('roll').onclick = () => { for (const v of [a, b]) v.forEach((_, i) => { v[i] = Math.floor(Math.random() * 11) - 5; }); draw(); }; draw();
    } },
  builder: {
    inputs: { a: { name: 'a', cls: 'q', about: 'The 2D vector a from step 1.', get: s => s.a }, b: { name: 'b', cls: 'k', about: 'The 2D vector b from step 1.', get: s => s.b }, p: { name: 'a in 3D', cls: 'q', about: 'The 3D vector a from step 4.', get: s => s.p }, q: { name: 'b in 3D', cls: 'k', about: 'The 3D vector b from step 4.', get: s => s.q } },
    vary: ['a', 'b', 'p', 'q'], blocks: ['dot', 'cross', 'length', 'times', 'divide', 'scale'],
    tasks: [
      { name: 'Cosine similarity', say: 'Compute the cosine similarity of a and b.', goal: s => (some(s.a, s.b) ? V.cos(s.a, s.b) : 0), recipe: { la: ['length', 'a'], d: ['dot', 'a', 'b'], lb: ['length', 'b'], m: ['times', 'la', 'lb'], r: ['divide', 'd', 'm'], o: ['out', 'r'] }, remove: ['m'], done: 'Dot product divided by both lengths. Attention starts with the same dot product.' },
      { name: 'Projection', say: 'Compute the shadow of a on b.', goal: s => (some(s.b) ? V.proj(s.a, s.b) : [0, 0]), recipe: { ab: ['dot', 'a', 'b'], bb: ['dot', 'b', 'b'], k: ['divide', 'ab', 'bb'], f: ['scale', 'k', 'b'], o: ['out', 'f'] }, remove: ['bb'], done: 'a · b over b · b says how many copies of b fit in the shadow.' },
      { name: 'Area', say: 'Compute the area of the parallelogram between the 3D vectors.', goal: s => V.len(V.cross(s.p, s.q)), recipe: { x: ['cross', 'p', 'q'], l: ['length', 'x'], o: ['out', 'l'] }, remove: ['x', 'l'], done: 'The length of the cross product is the area.' },
    ] },
  code: s => `import numpy as np

a = np.array([${s.a.join(', ')}], dtype=float)
b = np.array([${s.b.join(', ')}], dtype=float)
print("dot       ", a @ b)
${some(s.a, s.b) ? `print("projection", (a @ b) / (b @ b) * b)
print("cosine    ", (a @ b) / (np.linalg.norm(a) * np.linalg.norm(b)))` : '# projection and cosine need vectors that are not zero'}

p = np.array([${s.p.join(', ')}], dtype=float)
q = np.array([${s.q.join(', ')}], dtype=float)
r = np.array([${s.r.join(', ')}], dtype=float)
x = np.cross(p, q)
print("cross     ", x, "dots:", x @ p, x @ q)
print("triple    ", p @ np.cross(q, r))
print("twice     ", np.cross(p, np.cross(q, r)))
print("outer\\n", np.outer(a, b))`,
  about: '<p>The outer product table and the block builder are additions. The original names the outer product in its introduction without covering it, so it has a short section here.</p>',
});
}
