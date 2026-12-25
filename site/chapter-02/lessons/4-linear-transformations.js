{
const unit = p => p;
// Step 1: one map that is linear and two that are not.
const LAWS = { lin: { name: 'Multiply by a matrix', f: p => M.mul([[1, 0.5], [-0.25, 1]], p), say: 'Both rules hold. Grid lines stay straight, evenly spaced and parallel, and zero stays at zero.' }, shift: { name: 'Shift', f: p => V.add(p, [1.5, 0.5]), say: 'The shift is added twice on one side and once on the other. Zero has moved too, and a linear map never moves zero.' }, bend: { name: 'Bend', f: p => [p[0], p[1] + 0.12 * p[0] * p[0]], say: 'Straight lines turn into curves, so this cannot be linear.' } };
// The lines of the grid, moved by any map.
const net = (f, col = 'v', G = 5) => Array.from({ length: 2 * G + 1 }, (_, i) => i - G).flatMap(k => ['h', 'w'].map(d => path(d + k, Array.from({ length: 41 }, (_, n) => { const t = G * (n / 20 - 1); return f(d === 'h' ? [t, k] : [k, t]); }), col, { w: 1.3, alpha: 0.45 })));
const rot3 = s => { const [[c, m], [n, d]] = M.turn(s.spin); return { x: [[1, 0, 0], [0, c, m], [0, n, d]], y: [[c, 0, n], [0, 1, 0], [m, 0, d]], z: [[c, m, 0], [n, d, 0], [0, 0, 1]] }[s.axis]; };
const FACES = [[[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]];
const scaling = s => [[s.sx, 0], [0, s.sy]], shear = s => [[1, s.lean], [0, 1]], home = s => [[1, 0, s.tx], [0, 1, s.ty], [0, 0, 1]];
// Step 8: matrix, bend, matrix. The slider walks through the stages.
const W1 = [[0.7, -0.7], [0.7, 0.7]], W2 = [[1, 0.6], [-0.4, 1]], fold = p => p.map(x => Math.max(0, x));
const layers = s => p => { const stages = s.bend === 'yes' ? [q => M.mul(W1, q), fold, q => M.mul(W2, q)] : [q => M.mul(W1, q), q => M.mul(W2, q)]; let t = s.deep * stages.length, q = p; for (const f of stages) { if (t <= 0) break; q = V.mix(q, f(q), Math.min(1, t)); t -= 1; } return q; };
const pic = (s, A, extra = []) => [outline('was', unit), letter('f', by(A), 'v', { alpha: 1 }), arrow('i', O, M.col(A, 0), 'q', 'i lands here', { w: 5.5 }), arrow('j', O, M.col(A, 1), 'k', 'j lands here', { w: 5.5 }), ...extra];
const area2 = A => `Determinant ${n2(M.det(A))}`;

Kit.add({
  id: 'linear-transformations', tab: 'Transformations', title: 'Linear transformations',
  intro: 'A matrix is also a way to move points. Watch it turn, stretch, mirror and lean a whole plane.',
  state: { u: [2, 0.5], v: [0.5, 1.5], law: 'lin', E: [[2, 1], [1, 2]], th: 30, axis: 'z', spin: 0, sx: 1.5, sy: 0.5, lean: 0, tx: 0, ty: 0, bend: 'no', deep: 0 },
  names: { E: 'A' },
  steps: [
    { name: 'Two rules', title: 'What makes a map linear', r: 5, c: [1.4, 1.2],
      text: 'A <b>linear transformation</b> T moves every point and keeps two promises: T(u + v) = T(u) + T(v), and T(cu) = cT(u). So it makes no difference whether you add first (black arrow) or move first (pink arrow).',
      draw: s => { const f = LAWS[s.law].f, a = f(s.u), b = f(s.v); return [...net(f, 'soft'), arrow('sum', O, V.add(a, b), 'v', 'T(u) + T(v)', { w: 9, alpha: 0.6 }), arrow('one', O, f(V.add(s.u, s.v)), 'ink', 'T(u + v)', { w: 4 }), arrow('a', O, a, 'q', 'T(u)', { w: 4.5 }), arrow('b', O, b, 'k', 'T(v)', { w: 4.5 })]; },
      rows: s => { const f = LAWS[s.law].f; return [['T(u + v)', vec(f(V.add(s.u, s.v)))], ['T(u) + T(v)', vec(V.add(f(s.u), f(s.v)))], ['T(2u)', vec(f(V.scale(2, s.u)))], ['2 T(u)', vec(V.scale(2, f(s.u)))]]; }, worked: s => LAWS[s.law].say,
      controls: [{ type: 'choice', key: 'law', label: 'The map T', options: Object.entries(LAWS).map(([k, l]) => [k, l.name]) }], nums: ['u', 'v'],
      try: { say: 'find a map that breaks the rules, so the two sums no longer match.', show: { u: [2, 0.5], v: [0.5, 1.5], law: 'bend' }, ok: s => { const f = LAWS[s.law].f; return !V.near(f(V.add(s.u, s.v)), V.add(f(s.u), f(s.v))); }, won: 'Only the matrix keeps both promises for every u and v.' } },
    { name: 'Columns', title: 'Follow just two arrows', r: 4.4, c: [1.4, 1.6], lattice: s => M.T(s.E),
      text: 'Every linear map is a matrix, and you can read it straight off: the first <b>column</b> is where the arrow i = (1, 0) lands, and the second is where j = (0, 1) lands. The rest of the plane follows those two. Drag them.',
      draw: s => [outline('was', unit), letter('f', by(s.E), 'v', { alpha: 1 }), arrow('i', O, M.col(s.E, 0), 'q', 'i lands here', { w: 5.5, grab: 'E.0' }), arrow('j', O, M.col(s.E, 1), 'k', 'j lands here', { w: 5.5, grab: 'E.1' })],
      rows: s => [['i goes to', vec(M.col(s.E, 0))], ['j goes to', vec(M.col(s.E, 1))], ['(1, 2) goes to', `1 × ${vec(M.col(s.E, 0))} + 2 × ${vec(M.col(s.E, 1))} = ${vec(M.mul(s.E, [1, 2]))}`]],
      worked: s => (Math.abs(M.det(s.E)) < 1e-9 ? 'Both columns lie on one line, so the whole plane collapses onto it. This map is <b>degenerate</b> and cannot be undone.' : M.det(s.E) < 0 ? 'The letter is mirrored, so the determinant is negative.' : ''), nums: ['E'],
      try: { say: 'swap the two axes: send i to (0, 1) and j to (1, 0).', show: { E: [[0, 1], [1, 0]] }, ok: s => V.near(s.E, [[0, 1], [1, 0]]), won: 'That is a mirror along the diagonal line y = x.' } },
    { name: 'Turn', title: 'Rotation', r: 3.2, c: [0.2, 0.4], lattice: s => M.T(M.turn(s.th)),
      text: 'A <b>rotation</b> turns everything around zero and keeps all lengths and angles. The columns are the two unit arrows after the turn, which is where cos and sin come from. Turning a photo applies this matrix to the position of every pixel.',
      draw: s => pic(s, M.turn(s.th), [circle('one', unit, 'soft', { w: 1.6, dash: [5, 5] })]),
      rows: s => [['cos θ, sin θ', `${n2(M.turn(s.th)[0][0])}, ${n2(M.turn(s.th)[1][0])}`], ['Matrix', mx(M.turn(s.th))]], worked: s => `Rows are (cos θ, −sin θ) and (sin θ, cos θ). ${area2(M.turn(s.th))}, whatever the angle.`,
      controls: [{ key: 'th', label: 'Angle θ', min: -180, max: 180, step: 5, show: x => n2(x, 0) + '°' }], sweep: { key: 'th', path: [30, 180, -60, 30], ms: 7000 },
      try: { say: 'turn the letter a quarter turn clockwise.', show: { th: -90 }, ok: s => s.th === -90, won: 'Clockwise angles are negative here.' } },
    { name: 'Turn in 3D', title: 'Pick an axis to turn around', mode: '3d', r: 2.9, c: [0, 0, 0],
      text: 'In 3D you turn around an <b>axis</b>, and that axis stays put. Its row and column look like the identity, and the 2D rotation sits in the other four places. A robot arm chains one such matrix for every joint.',
      draw: s => { const f = by(rot3(s)), e = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[s.axis]; return [...FACES.map((q, i) => area('f' + i, q.map(f), i === 1 ? 'q' : 'soft', { alpha: i === 1 ? 0.7 : 0.45 })), letter('l', p => f([p[0] - 0.65, p[1] - 1, 1]), 'v', { alpha: 3 }), path('ax', [V.scale(-2.4, e), V.scale(2.4, e)], 'k', { w: 3.5, label: 'axis' })]; },
      rows: s => [['Matrix', mx(rot3(s))], ['Determinant', n2(M.det(rot3(s)))]], worked: 'The letter is painted on one face so that you can see where it goes.',
      controls: [{ type: 'choice', key: 'axis', label: 'Axis', options: [['x', 'x'], ['y', 'y'], ['z', 'z']] }, { key: 'spin', label: 'Angle', min: 0, max: 360, step: 5, show: x => Math.round(x) + '°' }], sweep: { key: 'spin', path: [0, 360], ms: 6000 } },
    { name: 'Scale and mirror', title: 'Stretch, shrink and flip', r: 3.6, c: [0.4, 0.5], lattice: s => M.T(scaling(s)),
      text: '<b>Scaling</b> multiplies each axis by its own factor. Making a picture half as big uses 0.5 twice. A negative factor flips that axis, which is a <b>reflection</b>. A mirrored selfie is exactly this.',
      draw: s => pic(s, scaling(s)), rows: s => [['Matrix', mx(scaling(s))], ['(3, 2) becomes', vec(M.mul(scaling(s), [3, 2]))]],
      worked: s => `${area2(scaling(s))}..`, more: 'A pure mirror has determinant −1. Turns and mirrors are called <b>rigid</b>, because they keep every distance. Their matrices are orthogonal, as in the Types lesson.',
      controls: [{ key: 'sx', label: 'Sideways', min: -2, max: 2, step: 0.1 }, { key: 'sy', label: 'Up and down', min: -2, max: 2, step: 0.1 }], sweep: { key: 'sx', path: [1.5, -1.5, 1.5], ms: 5000 },
      try: { say: 'mirror the letter across the x axis without changing its size.', show: { sx: 1, sy: -1 }, ok: s => V.near([s.sx, s.sy], [1, -1]), won: 'x stays as it is and y changes its sign.' } },
    { name: 'Lean', title: 'Shearing, or how letters turn italic', r: 3.4, c: [0.6, 0.8], lattice: s => M.T(shear(s)),
      text: 'A <b>shear</b> slides every point sideways in proportion to its height. The baseline stays where it is and the top moves furthest. Slanted type works this way.',
      draw: s => pic(s, shear(s), [dots('tip', [M.mul(shear(s), [0, 2])], 'ink', { size: 6 })]), rows: s => [['Matrix', mx(shear(s))], ['(0, 2) becomes', vec(M.mul(shear(s), [0, 2]))]],
      worked: s => `The move is ${n2(s.lean)} × height. ${area2(shear(s))}: the letter leans, but its area stays the same.`,
      controls: [{ key: 'lean', label: 'Slide per unit of height (k)', min: -1.5, max: 1.5, step: 0.1 }], sweep: { key: 'lean', path: [0, 1, -1, 0], ms: 5000 },
      try: { say: 'slide the marked corner, which is 2 high, exactly 1 to the right.', show: { lean: 0.5 }, ok: s => Math.abs(s.lean - 0.5) < 1e-9, won: '0.5 × 2 = 1.' } },
    { name: 'Shift', extra: true, title: 'Moving things needs one more dimension', mode: '3d', r: 2.9, c: [0.8, 0.8, 0.5], cam: { yaw: 0.35, pitch: 0.4 },
      text: 'A shift moves zero, so no 2 × 2 matrix can do it. The trick is to lift the drawing to height 1 with <b>homogeneous coordinates</b> (x, y, 1). Now a <b>shear</b> in 3D slides that layer, and on the layer it looks like a shift.',
      draw: s => { const f = p => M.mul(home(s), [p[0], p[1], 1]), base = [[-1, -1], [3, -1], [3, 3], [-1, 3]]; return [area('low', base.map(p => [...p, 0]), 'soft', { alpha: 0.35 }), area('top', base.map(p => [...p, 1]), 'q', { alpha: 0.35 }), outline('was', p => [...p, 1]), ...[[0, 0], [1.3, 2]].map((p, i) => path('e' + i, [[...p, 0], f(p)], 'soft', { w: 1.6 })), letter('f', f, 'v', { alpha: 2 }), arrow('t', O, [s.tx, s.ty, 1], 'k', `(${n2(s.tx)}, ${n2(s.ty)}, 1)`, { w: 5 })]; },
      rows: s => [['Matrix', mx(home(s))], ['(0, 0, 1)', `goes to ${vec([s.tx, s.ty, 1])}`]],
      worked: 'Only the last column has changed: it holds the shift.',
      more: 'Put any 2 × 2 matrix A in the top left corner and one 3 × 3 matrix does Ax + t in one go. This is an <b>affine transformation</b>. Games use the 3D version to turn, scale and place every object.',
      controls: [{ key: 'tx', label: 'Shift right', min: -2, max: 2, step: 0.1 }, { key: 'ty', label: 'Shift up the page (y)', min: -2, max: 2, step: 0.1 }], sweep: { key: 'tx', path: [0, 2, 0], ms: 5000 },
      try: { say: 'move the letter 2 along x and 1 along y.', show: { tx: 2, ty: 1 }, ok: s => V.near([s.tx, s.ty], [2, 1]), won: 'The corner of the letter is now at (2, 1).' } },
    { name: 'Layers', title: 'Why networks need a bend', r: 5.6, c: [0.4, 0.4],
      text: 'Two matrices in a row are still one matrix, so stacking layers of a neural network gains nothing by itself. Networks put a simple bend in between. This one, called <b>ReLU</b>, turns every negative number into 0, which puts creases in the plane.',
      draw: s => { const f = layers(s); return [...net(f, 'v', 4), letter('f', p => f(V.add(p, [-0.6, -1])), 'q', { alpha: 2 })]; },
      rows: s => [['One matrix for all?', s.bend === 'yes' ? 'no, the bend is not linear' : mx(M.mul(W2, W1))]],
      worked: s => (s.bend === 'yes' ? 'Matrix, bend, matrix. Many bends together can follow very complicated shapes.' : 'The two layers together are exactly W₂W₁. The second layer could have been left out.'),
      controls: [{ type: 'choice', key: 'bend', label: 'Between the layers', options: [['no', 'Nothing'], ['yes', 'ReLU bend']] }, { key: 'deep', label: 'Progress', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }], sweep: { key: 'deep', path: [0, 1], ms: 6000 },
      try: { say: 'add the bend, so that one matrix can no longer do the job. Then press Play.', show: { bend: 'yes', deep: 1 }, ok: s => s.bend === 'yes', won: 'The grid now has creases. No single matrix can make those.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>A matrix for colours</h2><p>A pixel is a vector too: red, green and blue. One 3 × 3 matrix applied to every pixel changes the whole picture. Some changes can be undone with the inverse. Others lose something for good.</p>
      <div class="pick"><span>Matrix</span><div id="tints"></div></div><label id="keepl">Colour kept: <output id="keepo"></output><input id="keep" type="range" min="0" max="1" step="0.05" value="0.4"></label><p id="tint" aria-live="polite"></p></div>
      <div class="pixels"><div>Before<canvas id="c0" width="72" height="72"></canvas></div><div>After<canvas id="c1" width="72" height="72"></canvas></div><div>Undone<canvas id="c2" width="72" height="72"></canvas></div></div></div>`,
    mount() {
      const N = 72, G = M.map(M.id(3), () => 1 / 3), KINDS = { fade: ['Fade to grey', () => M.mix(G, M.id(3), +$('keep').value)], swap: ['Swap red and blue', () => [[0, 0, 1], [0, 1, 0], [1, 0, 0]]], warm: ['Warmer', () => [[1.15, 0.1, 0], [0, 0.95, 0], [0, 0, 0.6]]], red: ['Red only', () => [[1, 0, 0], [0, 0, 0], [0, 0, 0]]] }; let kind = 'fade';
      // A small landscape, painted by rule.
      const px = Array.from({ length: N * N }, (_, n) => { const x = (n % N) / N, y = Math.floor(n / N) / N, sun = Math.hypot(x - 0.68, y - 0.3), hill = 0.62 + 0.1 * Math.sin(x * 7), near = 0.8 + 0.07 * Math.sin(x * 5 + 2); if (y > near) return [40, 110 + 30 * x, 70]; if (y > hill) return [90, 150, 80 + 40 * x]; if (sun < 0.13) return [255, 214, 70]; return [120 + 130 * y, 150 + 30 * y, 230 - 110 * y]; });
      const show = (id, list) => { const c = $(id).getContext('2d'), d = c.createImageData(N, N); list.forEach((p, i) => { for (let k = 0; k < 3; k++) d.data[4 * i + k] = p[k]; d.data[4 * i + 3] = 255; }); c.putImageData(d, 0, 0); };
      $('tints').innerHTML = Object.entries(KINDS).map(([k, v]) => `<button data-k="${k}">${v[0]}</button>`).join('');
      const draw = () => {
        const A = KINDS[kind][1](), back = M.inv(A), out = px.map(p => M.mul(A, p)); $('tints').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); $('keepl').hidden = kind !== 'fade'; $('keepo').textContent = Math.round($('keep').value * 100) + '%';
        show('c0', px); show('c1', out); show('c2', back ? out.map(p => M.mul(back, p)) : out);
        $('tint').innerHTML = `${mx(A)} &nbsp; Determinant <b>${n2(M.det(A), 3)}</b>, rank <b>${M.rank(A)}</b>. ${back ? 'The inverse brings every colour back.' : 'There is no inverse. Many different colours ended up the same, and nothing can tell them apart again.'}`;
      };
      $('tints').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.k; draw(); } }; $('keep').oninput = draw; draw();
    } },
  builder: {
    inputs: { R: { name: 'Turn', cls: 'q', about: 'The rotation from step 3.', get: s => M.turn(s.th) }, S: { name: 'Scale', cls: 'k', about: 'The scaling from step 5.', get: s => scaling(s) }, x: { name: 'x', cls: 'v', about: 'The arrow u from step 1.', get: s => s.u }, t: { name: 'Shift', about: 'The arrow v from step 1, used as a shift.', get: s => s.v }, y: { name: 'y', cls: 'v', about: 'x after it was turned and then shifted.', get: s => V.add(M.mul(M.turn(s.th), s.u), s.v) } },
    vary: ['th', 'sx', 'sy', 'u', 'v'], blocks: ['matmul', 'add', 'sub', 'transpose', 'inverse', 'det'],
    tasks: [
      { name: 'Turn, then scale', say: 'Build one matrix that turns first and scales second.', goal: s => M.mul(scaling(s), M.turn(s.th)), recipe: { m: ['matmul', 'S', 'R'], o: ['out', 'm'] }, remove: ['m'], done: 'The step that acts first stands on the right. Swap the wires to see the other order.' },
      { name: 'Turn and shift', say: 'Turn x, then shift it.', goal: s => V.add(M.mul(M.turn(s.th), s.u), s.v), recipe: { m: ['matmul', 'R', 'x'], r: ['add', 'm', 't'], o: ['out', 'r'] }, remove: ['m'], must: { ok: used => !used.includes('in:y'), say: 'y already holds the answer. Build it from x.' }, done: 'An affine transformation: Ax + t.' },
      { name: 'Undo both', say: 'y was turned and then shifted. Get x back.', goal: s => s.u, recipe: { d: ['sub', 'y', 't'], i: ['transpose', 'R'], r: ['matmul', 'i', 'd'], o: ['out', 'r'] }, remove: ['d', 'r'], must: { ok: used => !used.includes('in:x'), say: 'That is x, but the point is to find it from y.' }, done: 'Undo the last step first: take off the shift, then turn back. For a rotation the transpose is the inverse.' },
    ] },
  code: s => `import numpy as np

a = np.radians(${s.th})
R = np.array([[np.cos(a), -np.sin(a)],
              [np.sin(a),  np.cos(a)]])
S = np.diag([${s.sx}, ${s.sy}])
H = np.array([[1, ${s.lean}], [0, 1]])
E = np.array(${py(s.E)}, dtype=float)

for name, A in [("turn", R), ("scale", S), ("lean", H), ("yours", E)]:
    print(name, "det", round(np.linalg.det(A), 3), "(1, 2) ->", A @ np.array([1, 2]))

print("turn, then scale\\n", S @ R)

# a shift as one matrix, with homogeneous coordinates
T = np.eye(3)
T[:2, 2] = [${s.tx}, ${s.ty}]
print(T @ np.array([1, 2, 1]))

# two layers without a bend are one matrix
W1 = np.array(${py(W1)})
W2 = np.array(${py(W2)})
x = np.array([-1.0, 1.0])
print(W2 @ (W1 @ x), (W2 @ W1) @ x)
print("with ReLU:", W2 @ np.maximum(0, W1 @ x))`,
  about: '<p>The maps, the photo, selfie and italic examples and the grey picture idea follow the original. The bend between layers, the colour experiment and the block builder are additions. The picture is painted by a formula, and its grey is a plain average of the three colours.</p>',
});
}
