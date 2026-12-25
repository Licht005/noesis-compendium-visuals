{
// An arc from the direction of u to the direction of v, the short way round.
const arc = (u, v, r) => { const a = Math.atan2(u[1], u[0]); let d = Math.atan2(v[1], v[0]) - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Array.from({ length: 41 }, (_, i) => [r * Math.cos(a + d * i / 40), r * Math.sin(a + d * i / 40)]); };
const PA = [2.4, 0.4, 0.3], PB = [0.2, 2.2, 0.6], UP = V.unit(V.cross(PA, PB));
const third = s => V.add(V.add(V.scale(s.m, PA), V.scale(s.n, PB)), V.scale(s.lift, UP));
const has = v => V.len(v) > 0;

Kit.add({
  id: 'vector-properties', tab: 'Properties', title: 'Vector properties',
  intro: 'How long is an arrow, where does it point, and does it add anything new to the arrows you already have?',
  state: { a: [3, 2, 4], d: [3, 2], at: [-4, 1], b: [2, 1], k: -1.5, p: [3, 1], q: [1, 3], m: 0.8, n: 0.6, lift: 0, b3: PB, f: [3, 4], t: 1 },
  names: { d: 'v', p: 'u', q: 'v', f: 'a' },
  eq: [[5, '<i>â</i>'], '=', [1, '<i>a</i>'], '/', [0, '‖<i>a</i>‖']],
  steps: [
    { name: 'Magnitude', title: 'How long is the arrow?', mode: '3d', r: 4.4, c: [1, 1, 1.7],
      text: 'The <b>magnitude</b> is the straight distance from the origin to the tip. Use Pythagoras twice: once on the floor to get the orange diagonal, then once more going up.',
      draw: s => { const [x, y] = s.a, foot = [x, y, 0]; return [area('t', [O, foot, s.a], 'q', { alpha: 0.6, edge: false }), path('x', [O, [x, 0, 0], foot], 'soft', { w: 2 }), path('fl', [O, foot], 'k', { w: 3.5, at: 'mid', label: n2(Math.hypot(x, y)) }), path('up', [foot, s.a], 'soft', { w: 2 }), arrow('a', O, s.a, 'q', `a, length ${n2(V.len(s.a))}`, { grab: 'a', w: 6 })]; },
      rows: s => s.a.map((x, i) => [`${'xyz'[i]}²`, x * x, { max: 36 }]), nums: ['a'],
      worked: s => `√(${s.a.map(x => n2(x * x)).join(' + ')}) = √${n2(V.dot(s.a, s.a))} = ${n2(V.len(s.a))}`,
      try: { say: 'find an arrow whose length is exactly 3 and that is not on an axis.', show: { a: [1, 2, 2] }, ok: s => Math.abs(V.len(s.a) - 3) < 1e-6 && s.a.filter(x => x).length > 1, won: '1² + 2² + 2² = 9 is one way to do it.' } },
    { name: 'Equality', title: 'Same arrow, different place', r: 6, c: [0, 1],
      text: 'A vector is a movement, not a location. Both arrows say “go this far across, this far up”, so they are <b>equal</b> even though they start in different places. Drag the start of the second one anywhere.',
      draw: s => [arrow('v', O, s.d, 'q', `v ${vec(s.d)}`, { grab: 'd', w: 6 }), arrow('w', s.at, V.add(s.at, s.d), 'k', `w ${vec(s.d)}`, { w: 6 }), dots('at', [s.at], 'k', { size: 6, grab: 'at', label: 'start' })],
      rows: s => [['v', vec(s.d)], ['w starts at', vec(s.at)], ['w ends at', vec(V.add(s.at, s.d))], ['w = end − start', vec(s.d)]],
      worked: 'Two vectors are equal only when every matching number is equal.', nums: ['d'] },
    { name: 'Parallel', title: 'On the same line', r: 6, c: [0, 0],
      text: 'Two vectors are <b>parallel</b> if one is the other times some number k. A negative k still counts: the arrow points the opposite way along the same line. A parallel vector brings no new direction.',
      draw: s => { const u = V.unit(s.b); return [path('l', [V.scale(-20, u), V.scale(20, u)], 'soft', { dash: [3, 6] }), arrow('a', O, V.scale(s.k, s.b), 'k', `a = ${n2(s.k)}b`, { w: 7 }), arrow('b', O, s.b, 'q', 'b', { grab: 'b', w: 4 })]; },
      rows: s => { const a = V.scale(s.k, s.b); return a.map((x, i) => [`${'xy'[i]} ratio`, s.b[i] ? `${br(x)} ÷ ${br(s.b[i])} = ${n2(x / s.b[i])}` : 'both are 0']); },
      worked: s => (s.k === 0 ? 'k = 0 collapses a to the zero vector, so by the usual definition it does not count.' : 'Every ratio that exists is the same number, and that number is k.'),
      controls: [{ key: 'k', label: 'k =', min: -2.5, max: 2.5, step: 0.1 }], nums: ['b'], sweep: { key: 'k', path: [1, 2.3, -2, -0.5, 1.5], ms: 6000 } },
    { name: 'Angle', title: 'The angle between two arrows', r: 4.6, c: [0.5, 1],
      text: 'Any two directions have an angle between 0° and 180°. At 90° the vectors are <b>orthogonal</b>: walking along one makes no progress along the other, just as walking north never takes you east.',
      draw: s => { const ok = has(s.p) && has(s.q), g = ok ? V.angle(s.p, s.q) : 0, r = ok ? Math.min(1.1, V.len(s.p) * 0.6, V.len(s.q) * 0.6) : 0, U = V.unit(s.p), W = V.unit(s.q), sq = ok && Math.abs(g - 90) < 1e-6; return [ok && sq ? path('arc', [V.scale(0.5, U), V.scale(0.5, V.add(U, W)), V.scale(0.5, W)], 'v', { w: 3, label: '90°', at: 'mid' }) : path('arc', ok ? arc(s.p, s.q, r) : [O, O], 'v', { w: 3 }), arrow('u', O, s.p, 'q', 'u', { grab: 'p', w: 6 }), arrow('v', O, s.q, 'k', 'v', { grab: 'q', w: 6 })]; },
      rows: s => (has(s.p) && has(s.q) ? [['Degrees', V.angle(s.p, s.q), { max: 180, col: 'v' }]] : [['Angle', 'a zero vector has no direction']]),
      worked: s => { if (!has(s.p) || !has(s.q)) return ''; const g = V.angle(s.p, s.q); return Math.abs(g - 90) < 1e-6 ? 'Exactly 90°: orthogonal.' : g < 0.01 ? '0°: parallel, same way.' : g > 179.99 ? '180°: parallel, opposite ways.' : g < 90 ? 'Below 90°: they partly agree.' : 'Above 90°: they partly oppose each other.'; },
      nums: ['p', 'q'], try: { say: 'make a right angle without using either axis.', show: { p: [3, 1], q: [-1, 3] }, ok: s => has(s.p) && has(s.q) && Math.abs(V.dot(s.p, s.q)) < 1e-9 && s.p[0] * s.p[1] !== 0, won: 'Swap the two numbers of a vector and change one sign. It always works.' } },
    { name: 'Independence', title: 'Does it add anything new?', mode: '3d', r: 4.2, c: [1, 1, 1],
      text: 'Scaling and adding <b>a</b> and <b>b</b> can reach every point on this sheet. If <b>c</b> lies on the sheet it can be built from them, so the three are <b>linearly dependent</b>. Lift c off the sheet and it brings a new direction.',
      draw: s => { const at = (x, y) => V.add(V.scale(x, PA), V.scale(y, PB)), c = third(s), foot = at(s.m, s.n); return [area('s', [at(-0.6, -0.6), at(1.5, -0.6), at(1.5, 1.5), at(-0.6, 1.5)], 'soft', { alpha: 0.7 }), path('r', [O, V.scale(s.m, PA), foot], 'v', { w: 2.5, dash: [5, 5] }), path('l', [foot, c], 'v', { w: 2, dash: [2, 5] }), arrow('a', O, PA, 'q', 'a'), arrow('b', O, PB, 'k', 'b'), arrow('c', O, c, 'v', 'c', { w: 6 })]; },
      rows: s => [['c', vec(third(s))], ['Built from a, b', vec(V.add(V.scale(s.m, PA), V.scale(s.n, PB)))], ['Left over', n2(Math.abs(s.lift))]],
      worked: s => (s.lift ? '<b>Independent.</b> No mix of a and b reaches c, and together the three can reach any point in 3D.' : `<b>Dependent.</b> c = ${n2(s.m)}a + ${br(s.n)}b, so c is redundant.`),
      controls: [{ key: 'm', label: 'Amount of a', min: -0.6, max: 1.4, step: 0.1 }, { key: 'n', label: 'Amount of b', min: -0.6, max: 1.4, step: 0.1 }, { key: 'lift', label: 'Lift c off the sheet', min: -2, max: 2, step: 0.1 }], sweep: { key: 'lift', path: [0, 2, 0], ms: 5000 } },
    { name: 'Unit vector', title: 'Keep the direction, drop the length', r: 4, c: [1, 1.6],
      text: 'Divide a vector by its own magnitude and you get a <b>unit vector</b>, written <b>â</b>, with length exactly 1. This is called <b>normalisation</b>. All unit vectors in 2D end on the circle.',
      draw: s => { const u = V.unit(s.f); return [area('c', arc([1, 0], [-1, 1e-9], 1).concat(arc([-1, 0], [1, -1e-9], 1)), 'v', { alpha: 0.5 }), arrow('a', O, s.f, 'q', 'a', { grab: 'f', w: 3, alpha: 0.75 }), arrow('u', O, V.mix(s.f, u, s.t), 'v', s.t === 1 ? `â ${vec(u)}` : '', { w: 7 })]; },
      rows: s => { const l = V.len(s.f); return l ? s.f.map((x, i) => ['xy'[i], `${br(x)} ÷ ${n2(l)} = ${n2(x / l)}`]) : []; },
      worked: s => (has(s.f) ? `Length before: ${n2(V.len(s.f))}. Length after: 1.` : 'The zero vector has no direction, so it cannot be normalised.'),
      nums: ['f'], controls: [{ key: 't', label: 'Shrink to length 1', min: 0, max: 1, step: 0.01, show: t => Math.round(t * 100) + '%' }], sweep: { key: 't', path: [0, 1], ms: 2600 },
      try: { say: 'find an a that is already a unit vector.', show: { f: [0.6, 0.8] }, ok: s => Math.abs(V.len(s.f) - 1) < 1e-6, won: 'Dividing by 1 leaves it alone.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Sparse or dense?</h2><p>A vector is <b>sparse</b> when most of its numbers are zero, and <b>dense</b> when most are not. For a sparse vector you can skip the zeros and keep only a position and a value for each number that is left.</p>
      <label>Numbers that are not zero: <output id="nzo"></output><input id="nz" type="range" min="0" max="100" value="7"></label>
      <div class="meter">Keep everything: 100 numbers<div style="width:50%"></div></div><div class="meter"><span id="sp"></span><div class="k" id="spb"></div></div><p id="spt"></p></div>
      <div class="cells" id="cells" role="img" aria-label="A vector with 100 entries"></div></div>`,
    mount() {
      let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, order = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const value = order.map(() => 1 + Math.floor(rnd() * 9)), draw = () => { const k = +$('nz').value, on = new Set(order.slice(0, k)); $('nzo').textContent = k; $('sp').textContent = `Keep positions and values: 2 × ${k} = ${2 * k} numbers`; $('spb').style.width = k + '%';
        $('spt').textContent = k === 50 ? 'Both ways cost the same here.' : k < 50 ? `Skipping the zeros saves ${100 - 2 * k} of 100 numbers.` : 'Now the positions cost more than the zeros did. A dense list is the better choice.';
        $('cells').innerHTML = value.map((v, i) => `<i class="${on.has(i) ? 'on' : ''}">${on.has(i) ? v : 0}</i>`).join(''); };
      $('nz').oninput = draw; draw();
    } },
  builder: {
    inputs: { a: { name: 'a', cls: 'q', about: 'The 3D vector a from step 1.', get: s => s.a }, b: { name: 'b', cls: 'k', about: 'A second 3D vector, the orange arrow b from step 5.', get: s => s.b3 } },
    vary: ['a', 'b3'], blocks: ['length', 'over', 'scale', 'square', 'sum', 'root', 'divide'],
    tasks: [
      { name: 'Normalise', say: 'Turn a into a unit vector.', goal: s => V.unit(s.a), recipe: { len: ['length', 'a'], inv: ['over', 'len'], u: ['scale', 'inv', 'a'], o: ['out', 'u'] }, remove: ['inv'], done: 'Length, one over, scale. That is all normalisation is.' },
      { name: 'Length by hand', say: 'Find the length of a without the Length block.', goal: s => V.len(s.a), recipe: { sq: ['square', 'a'], sum: ['sum', 'sq'], r: ['root', 'sum'], o: ['out', 'r'] }, remove: ['sum'], must: { ok: used => !used.includes('length'), say: 'Right answer, but try it without the Length block.' }, done: 'This is Pythagoras, and it works for any number of entries.' },
      { name: 'Match a length', say: 'Make a vector that points like b but is as long as a.', goal: s => V.scale(V.len(s.a), V.unit(s.b3)), recipe: { la: ['length', 'a'], lb: ['length', 'b'], k: ['divide', 'la', 'lb'], r: ['scale', 'k', 'b'], o: ['out', 'r'] }, remove: ['k'], done: 'Direction from one vector, length from the other.' },
    ] },
  code: s => `import numpy as np

a = np.array([${s.a.join(', ')}], dtype=float)
length = np.sqrt(np.sum(a ** 2))
print(length, np.linalg.norm(a))   # the same number twice
${has(s.a) ? 'print(a / length)                  # the unit vector' : '# a is the zero vector, so it has no unit vector'}

u = np.array([${s.p.join(', ')}], dtype=float)
v = np.array([${s.q.join(', ')}], dtype=float)
print("orthogonal:", np.isclose(u @ v, 0))

# three vectors are independent when the rank is 3
A = np.array([[${PA.join(', ')}], [${PB.join(', ')}], [${third(s).map(x => +x.toFixed(4)).join(', ')}]])
print("rank:", np.linalg.matrix_rank(A, tol=1e-3))`,
  about: '<p>The dense and sparse comparison, the block builder and the tasks are additions. One detail is spelled out that the original leaves open: orthogonal vectors are linearly independent as long as none of them is the zero vector.</p>',
});
}
