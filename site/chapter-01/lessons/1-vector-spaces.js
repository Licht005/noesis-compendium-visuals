// A lesson is one object. Copy this file to start a new one.
//   state     the numbers a learner can change
//   eq        the equation at the top. [2, 'c'] is a part that jumps to step 2 (steps count from 0)
//             leave it out to list the step names instead
//   intro     one plain sentence on what the lesson is about
//   steps     each step says what to draw, which rows of numbers to show and which controls to offer
//             sweep is what Play moves, more holds side notes, extra marks a step that is fine to skip
//             try is a task: say asks, ok checks, show holds one answer for the "Show me" button
//   lab       one free experiment under the lesson
//   builder   the blocks to connect, and what each task should compute
//   code      NumPy that gives the same numbers
{
// The rules of step 4. draw shows both sides, sides computes them separately.
const W3 = [-1, 2], RULES = {
  dist: { names: ['c(u + v)', 'cu + cv'], text: 'Add and then scale, or scale each one and then add. The small triangle and the large one have the same shape, so both routes end together.', sides: s => [V.scale(s.c, V.add(s.u, s.v)), V.add(V.scale(s.c, s.u), V.scale(s.c, s.v))],
    draw: s => { const cu = V.scale(s.c, s.u), sum = V.add(s.u, s.v), big = V.scale(s.c, sum); return [arrow('cu', O, cu, 'q', 'cu', { alpha: 0.45, w: 8 }), arrow('cv', cu, big, 'k', 'cv', { alpha: 0.45, w: 8 }), arrow('big', O, big, 'v', 'c(u + v)', { alpha: 0.5, w: 8 }), arrow('u', O, s.u, 'q', 'u', { grab: 'u', w: 3.5 }), arrow('v', s.u, sum, 'k', 'v', { w: 3.5 }), arrow('sum', O, sum, 'v', '', { w: 3.5 })]; } },
  split: { names: ['(c + 2)v', 'cv + 2v'], text: 'Add the scalars first, or scale twice and lay the pieces end to end. The total stretch is the same.', sides: s => [V.scale(s.c + 2, s.v), V.add(V.scale(s.c, s.v), V.scale(2, s.v))],
    draw: s => { const a = V.scale(s.c, s.v), t = V.scale(s.c + 2, s.v), n = V.scale(0.35, V.unit([-s.v[1], s.v[0]])), up = p => V.add(p, n); return [arrow('sum', O, t, 'v', '(c + 2)v', { w: 6 }), arrow('cu', up([0, 0]), up(a), 'q', 'cv'), arrow('cv', up(a), up(t), 'k', '2v')]; } },
  chain: { names: ['(2c)v', '2(cv)'], text: 'Scale by c and then by 2, or scale once by 2c. Only the total factor matters.', sides: s => [V.scale(2 * s.c, s.v), V.scale(2, V.scale(s.c, s.v))],
    draw: s => [arrow('sum', O, V.scale(2 * s.c, s.v), 'v', '2(cv)', { w: 9, alpha: 0.6 }), arrow('cu', O, V.scale(s.c, s.v), 'q', 'cv', { w: 6 }), arrow('v', O, s.v, 'k', 'v', { grab: 'v', w: 3 })] },
  group: { names: ['(u + v) + w', 'u + (v + w)'], text: `Three walks in a row, with w = ${vec(W3)}. It does not matter which two you group first: the blue shortcut joins u and v, the orange one joins v and w.`, sides: s => [V.add(V.add(s.u, s.v), W3), V.add(s.u, V.add(s.v, W3))],
    draw: s => { const uv = V.add(s.u, s.v), end = V.add(uv, W3); return [arrow('u', O, s.u, 'ink', 'u', { grab: 'u' }), arrow('v', s.u, uv, 'ink', 'v'), arrow('w', uv, end, 'ink', 'w'), path('s1', [O, uv], 'q', { w: 3, dash: [6, 6] }), path('s2', [s.u, end], 'k', { w: 3, dash: [6, 6] }), arrow('sum', O, end, 'v', 'all three', { w: 6 })]; } },
  zero: { names: ['v + 0', 'v'], text: 'The <b>zero vector</b> means “stay where you are”. Adding it changes nothing.', sides: s => [V.add(s.v, [0, 0]), s.v], draw: s => [arrow('v', O, s.v, 'k', 'v', { grab: 'v', w: 6 }), dots('z', [s.v], 'v', { size: 7 })] },
  inv: { names: ['v + (−v)', '0'], text: 'Every vector has an <b>inverse</b> that undoes it. Walk v, then walk −v, and you are home.', sides: s => [V.add(s.v, V.scale(-1, s.v)), [0, 0]], draw: s => [arrow('v', O, s.v, 'k', 'v', { grab: 'v', w: 6 }), arrow('u', O, V.scale(-1, s.v), 'q', '−v', { w: 6 })] },
};
// The sets of step 5: how to show one, how to keep a dragged tip in it, and how to test a point.
const whole = x => Math.abs(x - Math.round(x)) < 1e-6, along = t => [t, t / 2];
const SETS = {
  plane: { show: [area('set', [[-30, -30], [30, -30], [30, 30], [-30, 30]], 'q', { alpha: 0.45 })], snap: p => p, has: () => true, note: 'Every sum and every scaled copy is somewhere on the plane. ℝ² is a vector space.' },
  ints: { show: [dots('grid', Array.from({ length: 27 * 19 }, (_, i) => [i % 27 - 13, Math.floor(i / 27) - 9]), 'q', { size: 3.5, alpha: 0.7 })], snap: p => p.map(Math.round), has: p => p.every(whole), note: 'Sums stay on the dots. Scaling by something like 0.5 can land between them.' },
  half: { show: [area('set', [[-30, 0], [30, 0], [30, 30], [-30, 30]], 'q', { alpha: 0.45 })], snap: p => [p[0], Math.max(0, p[1])], has: p => p[1] > -1e-9, note: 'Sums stay inside, but a negative c flips an arrow out of the bottom.' },
  line: { show: [path('set', [along(-30), along(30)], 'q', { w: 9, alpha: 0.35 })], snap: p => along(Math.round((p[0] * 0.8 + p[1] * 0.4))), has: p => Math.abs(p[1] - p[0] / 2) < 1e-6, note: 'Everything stays on the line, so this line is a space of its own.' },
  off: { show: [path('set', [V.add(along(-30), [0, 2]), V.add(along(30), [0, 2])], 'q', { w: 9, alpha: 0.35 })], snap: p => { const t = Math.round(p[0] * 0.8 + (p[1] - 2) * 0.4); return V.add(along(t), [0, 2]); }, has: p => Math.abs(p[1] - 2 - p[0] / 2) < 1e-6, note: 'The line misses the zero vector, so it cannot be a vector space.' },
};
// The arrows, moved onto the chosen set if they were left somewhere else.
const inside = s => { const S = SETS[s.set]; return { S, u: S.snap(s.u), v: S.snap(s.v) }; };
const SA = [2, 0.4, 0.6], SB = [-0.4, 2, 0.8], NORMAL = V.unit(V.cross(SA, SB));
const sheet = s => { const up = V.scale(s.shift, NORMAL), a = V.add(up, V.scale(s.p, SA)), b = V.add(up, V.scale(s.q, SB)); return { up, a, b, sum: V.add(a, b) }; };

Kit.add({
  id: 'vector-spaces', tab: 'Spaces', title: 'Vector spaces',
  intro: 'A vector is an arrow, and it is also a list of numbers. See how arrows are added and stretched, and which sets of them hold together.',
  state: { a: [3, 2, 4], u: [3, 1], v: [1, 2], c: 1.5, order: 'uv', rule: 'dist', set: 'plane', p: 1, q: 1, shift: 0 },
  eq: [[2, '<i class="v">c</i>'], '(', [1, '<i>u</i> + <i class="k">v</i>'], ')', [3, '='], '<i class="v">c</i><i>u</i> + <i class="v">c</i><i class="k">v</i>', [4, '∈ <i>V</i>']],
  // A learner drags a tip: return what should change. Leave this out if the state key and the grab name match.
  grab: (s, key, p) => (s.step === 4 ? { [key]: SETS[s.set].snap(p) } : { [key]: p }),
  steps: [
    { name: 'A vector', title: 'A list of numbers is an arrow', mode: '3d', r: 4.4, c: [1, 1, 1.7],
      text: 'The vector <b>a</b> has three numbers. Walk that far along x, then y, then z, and you reach its tip. The number of independent directions is the <b>dimension</b>. This space has three, and is written ℝ³.',
      draw: s => { const [x, y, z] = s.a; return [path('x', [O, [x, 0, 0]], 'k', { w: 3 }), path('y', [[x, 0, 0], [x, y, 0]], 'k', { w: 3 }), path('z', [[x, y, 0], [x, y, z]], 'k', { w: 3 }), arrow('a', O, s.a, 'q', `a ${vec(s.a)}`, { grab: 'a', w: 6 })]; },
      rows: s => s.a.map((x, i) => ['along ' + 'xyz'[i], x, { max: 6, both: true }]),
      worked: s => `a = ${vec(s.a)}`, nums: ['a'],
      try: { say: 'lay the arrow flat on the floor.', show: { a: [3, 2, 0] }, ok: s => s.a[2] === 0 && V.len(s.a) > 0, won: 'With z = 0 only two directions are left.' } },
    { name: 'Add', title: 'Add: one walk, then the next', r: 4.6, c: [1.5, 1.5],
      text: 'Treat each vector as walking directions. Follow the first, then start the second where you stopped. The pink arrow goes straight from start to finish: that is <b>u + v</b>. Swap the order and you still arrive at the same place.',
      draw: s => { const sum = V.add(s.u, s.v), first = s.order === 'uv'; return [area('p', [O, s.u, sum, s.v], 'v', { alpha: 0.5, edge: false }),
        arrow('u', first ? O : s.v, first ? s.u : sum, 'q', 'u', first ? { grab: 'u' } : {}), arrow('v', first ? s.u : O, first ? sum : s.v, 'k', 'v', first ? {} : { grab: 'v' }), arrow('sum', O, sum, 'v', `u + v ${vec(sum)}`, { w: 6 })]; },
      rows: s => [['x', `${br(s.u[0])} + ${br(s.v[0])} = ${n2(s.u[0] + s.v[0])}`], ['y', `${br(s.u[1])} + ${br(s.v[1])} = ${n2(s.u[1] + s.v[1])}`]],
      worked: 'Add matching numbers. Subtracting works the same way: u − v is u + (−v).',
      controls: [{ type: 'choice', key: 'order', label: 'Walk order', options: [['uv', 'u, then v'], ['vu', 'v, then u']] }], nums: ['u', 'v'],
      try: { say: 'make u and v cancel, so you end where you began.', show: { u: [3, 1], v: [-3, -1] }, ok: s => V.len(V.add(s.u, s.v)) === 0 && V.len(s.u) > 0, won: 'v is now the inverse of u, written −u.' } },
    { name: 'Scale', title: 'Scale: stretch, shrink or flip', r: 6, c: [0, 0],
      text: 'Multiply every number by the same <b>scalar</b> c. The arrow stays on its own line. It gets longer when c is above 1, shorter between 0 and 1, and turns round when c is negative.',
      draw: s => { const far = V.scale(20, V.unit(s.u)); return [path('l', [V.scale(-1, far), far], 'soft', { dash: [3, 6], alpha: 0.7 }), arrow('cu', O, V.scale(s.c, s.u), 'v', `cu ${vec(V.scale(s.c, s.u))}`, { w: 8, alpha: 0.85 }), arrow('u', O, s.u, 'q', 'u', { grab: 'u', w: 3.5 })]; },
      rows: s => s.u.map((x, i) => ['xy'[i], `${n2(s.c)} × ${br(x)} = ${n2(s.c * x)}`]),
      worked: s => (s.c === 0 ? 'c = 0 gives the zero vector, whatever u was.' : s.c === -1 ? 'c = −1 gives the inverse: same length, opposite way.' : s.c === 1 ? 'c = 1 changes nothing.' : `The arrow is ${n2(Math.abs(s.c))} times as long${s.c < 0 ? ' and points the other way' : ''}.`),
      controls: [{ key: 'c', label: 'c =', min: -2, max: 2, step: 0.1 }], nums: ['u'], sweep: { key: 'c', path: [1, 2, -1.5, 0, 1.5], ms: 6000 },
      try: { say: 'turn u into the zero vector without moving u.', show: { u: [3, 1], c: 0 }, ok: s => s.c === 0 && V.len(s.u) > 0, won: '0 times any vector is the zero vector.' } },
    { name: 'Rules', title: 'Rules that never break', r: 6.4, c: [2, 2],
      text: s => RULES[s.rule].text,
      draw: s => RULES[s.rule].draw(s), rows: s => { const [l, r] = RULES[s.rule].sides(s); return [[RULES[s.rule].names[0], vec(l)], [RULES[s.rule].names[1], vec(r)]]; },
      worked: 'Both sides match, wherever you drag the arrows.',
      controls: [{ type: 'choice', key: 'rule', label: 'Rule', options: [['dist', 'c(u + v)'], ['split', '(c + 2)v'], ['chain', '(2c)v'], ['group', '(u + v) + w'], ['zero', 'v + 0'], ['inv', 'v + (−v)']] }, { key: 'c', label: 'c =', min: -2, max: 2, step: 0.1 }], nums: ['u', 'v'] },
    { name: 'Closure', title: 'You can never leave', r: 6.4, c: [0, 0],
      text: 'A set of vectors is a <b>vector space</b> only if adding and scaling always keep you inside it. The pink dots show u + v and cu. Pick a set, then try to break out.',
      draw: s => { const { S, u, v } = inside(s); return [...S.show, arrow('u', O, u, 'q', 'u', { grab: 'u' }), arrow('v', O, v, 'k', 'v', { grab: 'v' }), dots('out', [V.add(u, v)], 'v', { size: 9, label: 'u + v' }), dots('out2', [V.scale(s.c, u)], 'v', { size: 9, label: 'cu' })]; },
      rows: s => { const { S, u, v } = inside(s), t = p => `${vec(p)} ${S.has(p) ? 'inside' : '<b>outside</b>'}`; return [['u + v', t(V.add(u, v))], ['cu', t(V.scale(s.c, u))], ['zero vector', t([0, 0])]]; },
      worked: s => SETS[s.set].note,
      controls: [{ type: 'choice', key: 'set', label: 'Set', options: [['plane', 'Whole plane'], ['ints', 'Whole numbers'], ['half', 'Upper half'], ['line', 'Line through 0'], ['off', 'Shifted line']], }, { key: 'c', label: 'c =', min: -2, max: 2, step: 0.1 }],
      try: { say: 'pick the whole numbers and find a c that breaks out.', show: { set: 'ints', u: [3, 1], c: 0.5 }, ok: s => s.set === 'ints' && !SETS.ints.has(V.scale(s.c, inside(s).u)), won: 'So whole numbers are not a vector space over the real numbers.' } },
    { name: 'Subspaces', title: 'A smaller space inside', mode: '3d', r: 5.2, c: [0.5, 0.5, 1.2],
      text: 'Think of 3D space as a room, and a flat sheet through its centre as a <b>subspace</b>. Any mix of two arrows on the sheet stays on the sheet. Move the sheet off centre and that stops working, because the zero vector is no longer on it.',
      draw: s => { const { a, b, sum, up } = sheet(s), k = 1.5, at = (x, y) => V.add(up, V.add(V.scale(x, SA), V.scale(y, SB))); return [area('s', [at(-k, -k), at(k, -k), at(k, k), at(-k, k)], 'q', { alpha: 0.8 }), arrow('a', O, a, 'q', 'u'), arrow('b', O, b, 'k', 'v'), arrow('sum', O, sum, 'v', s.shift ? 'u + v has left the sheet' : 'u + v', { w: 6 }), dots('o', [O], 'ink', { size: 6, label: 'zero' })]; },
      rows: s => { const { a, b, sum } = sheet(s), h = x => V.dot(x, NORMAL); return [['u', vec(a)], ['v', vec(b)], ['u + v', vec(sum)], ['Gap to sheet', n2(Math.abs(h(sum) - s.shift))]]; },
      worked: s => (s.shift ? 'The sheet has moved away from the zero vector, so it is not a subspace.' : 'A line through the origin is a 1D subspace, a sheet is 2D, and the whole space counts as a subspace of itself.'),
      controls: [{ key: 'p', label: 'How far along u', min: -1.4, max: 1.4, step: 0.1 }, { key: 'q', label: 'How far along v', min: -1.4, max: 1.4, step: 0.1 }, { key: 'shift', label: 'Move the sheet by', min: 0, max: 2, step: 0.1 }], sweep: { key: 'shift', path: [0, 1.5, 0], ms: 5000 } },
  ],
  lab: {
    html: `<div class="split"><div><h2>A picture is a vector too</h2><p>These pictures are 12 by 12, so each one is a list of 144 brightness values: a vector in ℝ¹⁴⁴. You cannot draw an arrow in 144 dimensions, but adding and scaling work exactly as before.</p><p>Slide the two scalars to blend the pictures. Paint on A or B to change them.</p>
      <label>a = <output id="ao"></output><input id="aa" type="range" min="-1" max="1.5" step="0.05" value="0.8"></label><label>b = <output id="bo"></output><input id="bb" type="range" min="-1" max="1.5" step="0.05" value="0.5"></label><p id="pix"></p></div>
      <div class="pixels"><div>A<canvas id="ca" width="240" height="240"></canvas></div><div>B<canvas id="cb" width="240" height="240"></canvas></div><div>aA + bB<canvas id="cc" width="240" height="240"></canvas></div></div></div>`,
    mount() {
      const N = 12, make = f => Array.from({ length: N * N }, (_, i) => f(i % N - 5.5, 5.5 - Math.floor(i / N)));
      const ring = make((x, y) => (Math.abs(Math.hypot(x, y) - 4) < 0.8 ? 1 : 0)), cross = make((x, y) => (Math.abs(Math.abs(x) - Math.abs(y)) < 0.6 && Math.abs(x) < 5 ? 1 : 0)); let hover = 5 * N + 9;
      const mixd = () => ring.map((x, i) => $('aa').value * x + $('bb').value * cross[i]);
      const paint = () => { const m = mixd(); [['ca', ring], ['cb', cross], ['cc', m]].forEach(([id, P]) => { const c = $(id).getContext('2d'); P.forEach((x, i) => { const g = Math.round(255 * Math.max(0, Math.min(1, x))); c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(i % N * 20, Math.floor(i / N) * 20, 20, 20); }); c.strokeStyle = '#ff9a3c'; c.lineWidth = 3; c.strokeRect(hover % N * 20 + 1.5, Math.floor(hover / N) * 20 + 1.5, 17, 17); });
        $('ao').textContent = n2(+$('aa').value); $('bo').textContent = n2(+$('bb').value); $('pix').textContent = `Entry ${hover + 1} of 144: ${n2(+$('aa').value)} × ${ring[hover]} + ${br(+$('bb').value)} × ${cross[hover]} = ${n2(m[hover])}. The screen shows values below 0 as black and above 1 as white.`; };
      const spot = (e, id) => { const r = $(id).getBoundingClientRect(), f = v => Math.max(0, Math.min(N - 1, Math.floor(v * N))); return f((e.clientY - r.top) / r.height) * N + f((e.clientX - r.left) / r.width); };
      for (const [id, P] of [['ca', ring], ['cb', cross], ['cc', null]]) { let ink = null; const c = $(id); c.onpointerdown = e => { hover = spot(e, id); if (P) { ink = 1 - P[hover]; P[hover] = ink; c.setPointerCapture(e.pointerId); } paint(); }; c.onpointermove = e => { hover = spot(e, id); if (ink !== null) P[hover] = ink; paint(); }; c.onpointerup = c.onpointercancel = () => { ink = null; }; }
      $('aa').oninput = $('bb').oninput = paint; paint();
    } },
  builder: {
    inputs: { u: { name: 'u', cls: 'q', about: 'The vector u from the lesson.', get: s => s.u }, v: { name: 'v', cls: 'k', about: 'The vector v from the lesson.', get: s => s.v }, c: { name: 'c', cls: 'v', about: 'The scalar c from the lesson.', get: s => s.c } },
    vary: ['u', 'v', 'c'], blocks: ['add', 'sub', 'scale'],
    // recipe lists the finished circuit. unplug and remove say what is missing when the task opens.
    tasks: [
      { name: 'Add, then scale', say: 'Compute c(u + v).', goal: s => V.scale(s.c, V.add(s.u, s.v)), recipe: { sum: ['add', 'u', 'v'], big: ['scale', 'c', 'sum'], o: ['out', 'big'] }, unplug: ['sum>big'], done: 'Now build the second task and compare the results.' },
      { name: 'Scale, then add', say: 'Reach c(u + v) again, but scale before you add.', goal: s => V.scale(s.c, V.add(s.u, s.v)), recipe: { cu: ['scale', 'c', 'u'], cv: ['scale', 'c', 'v'], sum: ['add', 'cu', 'cv'], o: ['out', 'sum'] }, remove: ['cv'], must: { ok: used => used.filter(t => t === 'scale').length > 1, say: 'Right answer, but this one should scale u and v separately before adding.' }, done: 'Two different circuits, one answer. That is the distributive rule.' },
      { name: 'Go backwards', say: 'Compute −u using only u, v and the blocks here.', goal: s => V.scale(-1, s.u), recipe: { zero: ['sub', 'u', 'u'], neg: ['sub', 'zero', 'u'], o: ['out', 'neg'] }, remove: ['zero', 'neg'], done: 'u − u is the zero vector, and taking u away once more gives its inverse.' },
    ] },
  code: s => `import numpy as np

u = np.array([${s.u.join(', ')}])
v = np.array([${s.v.join(', ')}])
c = ${s.c}

print(u + v)          # add
print(c * u)          # scale

left = c * (u + v)    # add, then scale
right = c * u + c * v # scale, then add
print(left, right, np.allclose(left, right))`,
  about: '<p>The closure tests with the upper half and the shifted line, the picture blender, the block builder and the grouping rule (u + v) + w = u + (v + w) are additions. The list of rules in the original leaves that last one out.</p>',
});
}
