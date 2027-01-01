// The block builder for numbers, vectors and matrices.
// To add a block, add an entry to BLOCKS. `run` gets its inputs and returns a number, a vector or a matrix,
// or throws an Error whose message helps a learner fix the wiring.
const isMat = x => Array.isArray(x) && Array.isArray(x[0]), isVec = x => Array.isArray(x) && !isMat(x);
const shape = A => `${A.length} × ${A[0].length}`;
const kind = x => (isMat(x) ? `a ${shape(x)} matrix` : isVec(x) ? `a vector of ${x.length} numbers` : 'a single number');
const needVec = (...xs) => xs.forEach(x => { if (!isVec(x)) throw Error(`This block needs vectors, but one input is ${isMat(x) ? 'a matrix' : 'a single number'}.`); });
const needNum = (...xs) => xs.forEach(x => { if (Array.isArray(x)) throw Error(`This block needs single numbers, but one input is a ${isMat(x) ? 'matrix' : 'vector'}.`); });
const needMat = x => { if (!isMat(x)) throw Error(`This block needs a matrix, but it got ${kind(x)}.`); };
const needSquare = x => { needMat(x); if (x.length !== x[0].length) throw Error(`This block needs a square matrix, but it got ${kind(x)}.`); };
const sameSize = (a, b) => { if (a.length !== b.length) throw Error(`One vector has ${a.length} numbers and the other has ${b.length}. They have to match.`); };
// Entry by entry on two things of the same kind, or on one thing.
const both = f => ([a, b]) => { const go = (a, b) => (Array.isArray(a) ? a.map((x, i) => go(x, b[i])) : f(a, b)); if (isVec(a) && isVec(b)) sameSize(a, b); else if (kind(a) !== kind(b)) throw Error(`One input is ${kind(a)} and the other is ${kind(b)}. They have to be the same ${isMat(a) && isMat(b) ? 'shape' : 'kind'}.`); return go(a, b); };
const each = f => ([a]) => { const go = x => (Array.isArray(x) ? x.map(go) : f(x)); return go(a); };
const divide = (x, y) => { if (Math.abs(y) < 1e-12) throw Error('That would divide by zero.'); return x / y; };
const BLOCKS = {
  add: { name: 'Add', ins: ['A', 'B'], about: 'Adds matching numbers.', run: both((x, y) => x + y) },
  sub: { name: 'Subtract', ins: ['A', 'B'], about: 'A minus B, number by number.', run: both((x, y) => x - y) },
  scale: { name: 'Scale', ins: ['c', 'v'], about: 'Multiplies every entry of a vector or matrix by the number c.', run([c, v]) { if (Array.isArray(c) && !Array.isArray(v)) throw Error(`The inputs are the wrong way round. The number goes into c and the ${isMat(c) ? 'matrix' : 'vector'} into v.`); needNum(c); if (!Array.isArray(v)) needVec(v); return each(x => c * x)([v]); } },
  dot: { name: 'Dot product', ins: ['a', 'b'], about: 'Multiplies matching entries and adds them up. The result is one number.', run([a, b]) { needVec(a, b); sameSize(a, b); return V.dot(a, b); } },
  cross: { name: 'Cross product', ins: ['a', 'b'], about: 'Gives a new vector at right angles to both. For 3D vectors.', run([a, b]) { needVec(a, b); if (a.length !== 3 || b.length !== 3) throw Error('The cross product here needs two vectors with three numbers each.'); return V.cross(a, b); } },
  length: { name: 'Length', ins: [''], about: 'How long the arrow is, the L2 norm.', run([a]) { needVec(a); return V.len(a); } },
  square: { name: 'Square', ins: [''], about: 'Squares every number.', run: each(x => x * x) },
  round: { name: 'Round', ins: [''], about: 'Rounds every number to the nearest whole number.', run: each(x => Math.round(x) + 0) },
  abs: { name: 'Drop the signs', ins: [''], about: 'The absolute value of every number.', run: each(Math.abs) },
  cube: { name: 'Cube', ins: [''], about: 'x times x times x, for every number.', run: each(x => x ** 3) },
  sin: { name: 'Sine', ins: [''], about: 'The sine of every number, in radians.', run: each(Math.sin) },
  cos: { name: 'Cosine', ins: [''], about: 'The cosine of every number, in radians.', run: each(Math.cos) },
  relu: { name: 'ReLU', ins: [''], about: 'Turns negative numbers into 0 and keeps the rest.', run: each(x => Math.max(0, x)) },
  sigmoid: { name: 'Sigmoid', ins: [''], about: 'Squeezes every number into the range from 0 to 1.', run: each(x => 1 / (1 + Math.exp(-x))) },
  exp: { name: 'e to the power', ins: [''], about: 'e to the power of every number.', run: each(Math.exp) },
  ln: { name: 'Logarithm', ins: [''], about: 'The natural logarithm of every number.', run: each(x => { if (x <= 0) throw Error('Only numbers above 0 have a logarithm.'); return Math.log(x); }) },
  softmax: { name: 'Softmax', ins: [''], about: 'Turns a vector of scores into shares that add up to 1.', run([a]) { needVec(a); const m = Math.max(...a), e = a.map(x => Math.exp(x - m)), t = e.reduce((x, y) => x + y, 0); return e.map(x => x / t); } },
  sum: { name: 'Add entries', ins: [''], about: 'Adds up all the entries of a vector or matrix.', run([a]) { if (!Array.isArray(a)) needVec(a); return a.flat().reduce((x, y) => x + y, 0); } },
  max: { name: 'Largest entry', ins: [''], about: 'Keeps only the largest entry of one vector.', run([a]) { needVec(a); return Math.max(...a); } },
  mean: { name: 'Average', ins: [''], about: 'Adds up a vector and divides by how many numbers it has.', run([a]) { needVec(a); return a.reduce((x, y) => x + y, 0) / a.length; } },
  centre: { name: 'Minus average', ins: [''], about: 'Subtracts the average of a vector from each of its numbers.', run([a]) { needVec(a); const m = a.reduce((x, y) => x + y, 0) / a.length; return a.map(x => x - m); } },
  bits: { name: 'Surprisal', ins: [''], about: 'Minus the base 2 logarithm of every chance, so 1/8 becomes 3 bits.', run: each(x => { if (x <= 0) throw Error('Only chances above 0 have a surprisal.'); return -Math.log2(x) + 0; }) },
  place: { name: 'Place on the bell', ins: [''], about: 'Turns a share into a place on the bell curve: 0.5 becomes 0, 0.84 becomes about 1.', run([x]) { needNum(x); if (x <= 0 || x >= 1) throw Error('This block needs a share between 0 and 1.'); return Mind.place(x); } },
  root: { name: 'Square root', ins: [''], about: 'The square root of a number.', run([x]) { needNum(x); if (x < 0) throw Error('A negative number has no real square root.'); return Math.sqrt(x); } },
  over: { name: 'One over', ins: [''], about: 'Turns x into 1 ÷ x.', run([x]) { needNum(x); return divide(1, x); } },
  times: { name: 'Multiply', ins: ['A', 'B'], about: 'Multiplies two single numbers.', run([a, b]) { needNum(a, b); return a * b; } },
  divide: { name: 'Divide', ins: ['A', 'B'], about: 'A divided by B, for single numbers.', run([a, b]) { needNum(a, b); return divide(a, b); } },
  matmul: { name: 'Matrix multiply', ins: ['A', 'B'], about: 'Rows of A dotted with columns of B. B can be a matrix or a vector.', run([a, b]) { if (!isMat(a)) throw Error(`A has to be a matrix, but it is ${kind(a)}.${isMat(b) ? ' Try the inputs the other way round.' : ''}`); if (!Array.isArray(b)) throw Error('B is a single number. Use Scale to multiply a matrix by a number.'); if (a[0].length !== b.length) throw Error(`A has ${a[0].length} columns but B has ${b.length} ${isMat(b) ? 'rows' : 'numbers'}. These have to match.`); return M.mul(a, b); } },
  entries: { name: 'Entry by entry', ins: ['A', 'B'], about: 'Multiplies matching entries, the Hadamard product.', run: both((x, y) => x * y) },
  transpose: { name: 'Transpose', ins: [''], about: 'Turns rows into columns.', run([a]) { needMat(a); return M.T(a); } },
  inverse: { name: 'Inverse', ins: [''], about: 'The matrix that undoes this one, if there is one.', run([a]) { needSquare(a); const r = M.inv(a); if (!r) throw Error('This matrix has determinant 0, so nothing can undo it.'); return r; } },
  det: { name: 'Determinant', ins: [''], about: 'How much the matrix scales area or volume.', run([a]) { needSquare(a); return M.det(a); } },
  trace: { name: 'Trace', ins: [''], about: 'Adds up the diagonal.', run([a]) { needSquare(a); return M.trace(a); } },
  diagonal: { name: 'Make diagonal', ins: [''], about: 'Puts a vector on the diagonal of a matrix, with zeros around it.', run([a]) { needVec(a); return M.diag(a); } },
  and: { name: 'And', ins: ['A', 'B'], about: 'Gives 1 if both are 1.', run: both((x, y) => +(x > 0.5 && y > 0.5)) },
  or: { name: 'Or', ins: ['A', 'B'], about: 'Gives 1 if at least one is 1.', run: both((x, y) => +(x > 0.5 || y > 0.5)) },
  nand: { name: 'Nand', ins: ['A', 'B'], about: 'Gives 0 only if both are 1. Every other gate can be built from it.', run: both((x, y) => +!(x > 0.5 && y > 0.5)) },
  not: { name: 'Not', ins: [''], about: 'Turns 1 into 0 and 0 into 1.', run: each(x => +!(x > 0.5)) },
  out: { name: 'Result', ins: [''], end: true, about: 'What your circuit gives.', run: ([a]) => a },
};
// Work out every block. `inputs` maps an input block's type, such as "in:u", to its value.
function evaluate(g, inputs) {
  const res = {}, visit = id => {
    if (res[id]) return res[id];
    const n = g.nodes.find(n => n.id === id), r = res[id] = { depth: 0 };
    if (n.type.startsWith('in:')) { r.val = inputs[n.type]; if (r.val === undefined) r.wait = 'does not exist now'; return r; }
    const b = BLOCKS[n.type], ins = b.ins.map((_, p) => { const e = g.wires.find(e => e.to === id && e.port === p); return e ? visit(e.from) : null; });
    r.depth = Math.max(-1, ...ins.map(i => (i ? i.depth : -1))) + 1;
    const gap = ins.indexOf(null);
    if (gap >= 0) r.wait = b.ins[gap] ? `needs ${b.ins[gap]}` : 'needs an input';
    else if (ins.some(i => i.val === undefined)) r.wait = 'waiting';
    else try { r.val = b.run(ins.map(i => i.val)); } catch (e) { r.err = e.message; }
    return r;
  };
  g.nodes.forEach(n => visit(n.id)); return res;
}
const inputsOf = (L, s) => Object.fromEntries(Object.entries(L.builder.inputs).map(([k, i]) => ['in:' + k, i.get(s)]));
// Turn a short recipe into a graph. { x: ['add', 'u', 'v'] } is an Add block fed by u and v.
function graph(L, recipe) {
  const nodes = [], wires = [], depth = {}, find = id => {
    if (id in depth) return depth[id];
    const r = recipe[id]; if (!r) { depth[id] = 0; nodes.push({ id, type: 'in:' + id }); return 0; }
    depth[id] = 1 + Math.max(...r.slice(1).map(find)); nodes.push({ id, type: r[0] }); r.slice(1).forEach((from, port) => wires.push({ from, to: id, port })); return depth[id];
  };
  Object.keys(recipe).forEach(find);
  // Inputs sit right before the first block that needs them. A wire that skips a column keeps an empty slot there.
  nodes.filter(n => !recipe[n.id]).forEach(n => { depth[n.id] = Math.min(...wires.filter(e => e.from === n.id).map(e => depth[e.to])) - 1; });
  const cols = Array.from({ length: Math.max(...Object.values(depth)) + 1 }, () => []); nodes.forEach(n => cols[depth[n.id]].push(n));
  for (const n of nodes) { const far = Math.max(depth[n.id], ...wires.filter(e => e.from === n.id).map(e => depth[e.to])); for (let i = depth[n.id] + 1; i < far; i++) cols[i].push({}); }
  const wide = Math.min(190, 1096 / Math.max(1, cols.length - 1));
  cols.forEach((c, i) => c.forEach((n, j) => { n.x = Math.round(14 + i * wide); n.y = Math.round((620 * (j + 0.5)) / c.length - 75); }));
  return { nodes, wires };
}
// A task counts as solved only if it also gives the right answer for other inputs, so luck does not pass.
function solves(L, task, g, s, tries = 4) {
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return Math.round((seed / 2147483647) * 80 - 40) / 10 + 0.05; };
  for (let k = 0; k <= tries; k++) {
    const t = { ...s }; if (k) for (const key of L.builder.vary) t[key] = each(rnd)([t[key]]);
    const out = g.nodes.find(n => n.type === 'out'), r = out && evaluate(g, inputsOf(L, t))[out.id];
    if (!r || r.val === undefined || !V.near(r.val, task.goal(t), 1e-6)) return false;
  }
  return true;
}
// The types of every block that feeds the result, for tasks that ask for a certain route.
function used(g) { const out = g.nodes.find(n => n.type === 'out'), seen = new Set(), go = id => { if (!seen.has(id)) { seen.add(id); g.wires.filter(e => e.to === id).forEach(e => go(e.from)); } }; if (out) go(out.id); return g.nodes.filter(n => seen.has(n.id)).map(n => n.type); }
const Blocks = (() => {
  const store = {}, copy = o => JSON.parse(JSON.stringify(o));
  let L, g, task = 0, sel = null, past = [], res = {}, armed = null, reveal = Infinity, run = 0, pull = null, zoom = 1, world, svg, warn = '';
  const node = id => g.nodes.find(n => n.id === id), inWire = (id, p) => g.wires.find(e => e.to === id && e.port === p);
  const def = n => (n.type.startsWith('in:') ? { ins: [], ...L.builder.inputs[n.type.slice(3)] } : BLOCKS[n.type]);
  const T = () => L.builder.tasks[task];
  // Blocks the task starts without and that are not back yet, with the place they belong.
  const gaps = () => { const full = graph(L, T().recipe), left = g.nodes.map(n => n.type); return full.nodes.filter(n => { const i = left.indexOf(n.type); if (i < 0) return true; left.splice(i, 1); return false; }); };
  const beginning = i => { const t = L.builder.tasks[i], full = graph(L, t.recipe); return { nodes: full.nodes.filter(n => !t.remove?.includes(n.id)), wires: full.wires.filter(e => !t.remove?.includes(e.from) && !t.remove?.includes(e.to) && !t.unplug?.includes(e.from + '>' + e.to)) }; };
  function thumb(v) {
    if (isMat(v)) return `<div class="value grid" style="grid-template-columns:repeat(${v[0].length},auto)">${v.flat().map(x => `<span>${n2(x)}</span>`).join('')}</div>`;
    if (!isVec(v)) return `<div class="value">${n2(v)}</div>`;
    if (v.length > 2) return `<div class="value list${v.length > 4 ? ' many' : ''}">${v.map(x => `<span>${n2(x)}</span>`).join('')}</div>`;
    const m = Math.max(1e-9, ...v.map(Math.abs)) / 26, x = 38 + v[0] / m, y = 38 - v[1] / m, a = Math.atan2(y - 38, x - 38), t = d => `${x + 9 * Math.cos(a + d)} ${y + 9 * Math.sin(a + d)}`;
    return `<svg viewBox="0 0 76 76" aria-hidden="true"><path d="M38 6v64M6 38h64" stroke="var(--line)" stroke-width="1.5"/>${V.len(v) < 1e-9 ? '<circle cx="38" cy="38" r="4" fill="var(--c,var(--ink))"/>' : `<path d="M38 38L${x} ${y}M${t(2.6)}L${x} ${y}L${t(-2.6)}" fill="none" stroke="var(--c,var(--ink))" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
  }
  const show = v => (isMat(v) ? `the matrix with rows ${v.map(vec).join(' and ')}` : isVec(v) ? vec(v) : n2(v));
  const portY = (n, p) => (def(n).ins.length > 1 ? (p ? 104 : 56) : 80), outAt = n => [n.x + 120, n.y + 80], inAt = (n, p) => [n.x, n.y + portY(n, p)];
  const curve = (a, b) => { const d = Math.max(28, Math.abs(b[0] - a[0]) / 2); return `M${a}C${a[0] + d} ${a[1]} ${b[0] - d} ${b[1]} ${b}`; };
  function verdict() {
    if (warn) return [warn, 'bad'];
    if (armed) return [`Now click the block that ${def(node(armed)).name} should go into, or one of its left dots.`];
    const bad = g.nodes.find(n => res[n.id].err); if (bad) return [`${def(bad).name}: ${res[bad.id].err}`, 'bad'];
    const out = g.nodes.find(n => n.type === 'out'), v = out && res[out.id].val, s = Kit.state(), goal = T().goal(s);
    const gone = gaps().length; if (v === undefined) return [`${T().say} ${gone ? `${gone === 1 ? 'One block is' : gone + ' blocks are'} missing. Add ${gone === 1 ? 'it' : 'them'} with the dashed buttons.` : 'Now connect the dots until something reaches the result.'}`];
    if (solves(L, T(), g, s)) return T().must && !T().must.ok(used(g)) ? [T().must.say] : [`That works. ${T().done}`, 'good'];
    if (V.near(v, goal)) return [`This gives ${show(v)}, which is right for these numbers but not for others. Look for a version that always holds.`];
    return [`${T().say} You have ${show(v)} and the answer here is ${show(goal)}.`];
  }
  function drawWires() {
    svg.innerHTML = g.wires.map((e, i) => `<path data-i="${i}" class="${res[e.from].val !== undefined && res[e.from].depth < reveal ? '' : 'idle'}" d="${curve(outAt(node(e.from)), inAt(node(e.to), e.port))}"/>`).join('') + (pull?.from ? `<path class="idle" d="${curve(outAt(node(pull.from)), pull.to)}"/>` : '');
  }
  function draw() {
    const focus = world.contains(document.activeElement) && document.activeElement.dataset.f; world.querySelectorAll('.node').forEach(e => e.remove());
    for (const n of g.nodes) {
      const b = def(n), r = res[n.id], on = r.depth <= reveal, el = document.createElement('div');
      el.className = `node ${b.cls || ''} ${n.id === sel ? 'sel' : ''} ${r.err && on ? 'err' : ''}`; el.style.cssText = `left:${n.x}px;top:${n.y}px`;
      el.innerHTML = `<button class="head" data-id="${n.id}" data-f="h${n.id}" title="Drag to move">${b.name}</button>` + (r.val !== undefined && on ? thumb(r.val) + `<small>${isMat(r.val) ? shape(r.val) + ' matrix' : isVec(r.val) ? (r.val.length < 3 ? vec(r.val) : 'vector') : 'number'}</small>` : `<div class="wait"></div><small>${!on ? '' : r.err ? 'does not fit' : r.wait}</small>`)
        + b.ins.map((name, p) => `<button class="port in ${inWire(n.id, p) ? 'full' : ''}" data-in="${n.id}" data-p="${p}" data-f="i${n.id}${p}" style="left:0;top:${portY(n, p) - 1.5}px" aria-label="${b.name} input ${name}${inWire(n.id, p) ? ', connected, press to unplug' : ''}">${name ? `<em>${name}</em>` : ''}</button>`).join('')
        + (b.end ? '' : `<button class="port ${armed === n.id ? 'armed' : ''}" data-out="${n.id}" data-f="o${n.id}" style="left:100%;top:78.5px" aria-label="${b.name} output"></button>`);
      world.append(el);
    }
    world.classList.toggle('arming', !!armed); drawWires(); if (focus) world.querySelector(`[data-f="${focus}"]`)?.focus({ preventScroll: true });
    const [text, cls] = verdict(); if ($('verdict').textContent !== text) $('verdict').textContent = text; $('verdict').className = cls || '';
    $('undo').disabled = !past.length; $('remove').disabled = !sel;
    [...$('presets').children].forEach((b, i) => b.setAttribute('aria-pressed', i === task));
    [...$('palette').children].forEach(b => { b.disabled = b.dataset.t === 'out' && g.nodes.some(n => n.type === 'out'); });
    const n = sel && node(sel), r = n && res[n.id];
    $('inspect').innerHTML = n ? `<p><strong>${def(n).name}</strong>. ${def(n).about} ${r.val !== undefined ? `It holds ${show(r.val)}.` : esc(r.err || '')}</p>` : '<p>Click a block to read what it does.</p>';
  }
  function refresh() { if (!g) return; res = evaluate(g, inputsOf(L, Kit.state())); draw(); }
  const keep = () => { store[L.id] = { g, task }; Kit.save(); };
  const stopRun = () => { cancelAnimationFrame(run); run = 0; reveal = Infinity; };
  function edit(f) { past.push(copy({ g, task })); if (past.length > 60) past.shift(); stopRun(); warn = ''; f(); if (sel && !node(sel)) sel = null; if (armed && !node(armed)) armed = null; keep(); refresh(); }
  function connect(from, to, port) {
    armed = null; const seen = new Set(), reach = id => id === from || (!seen.has(id) && (seen.add(id), g.wires.some(e => e.from === id && reach(e.to))));
    if (reach(to)) { warn = 'That wire would make a loop, so the block would be waiting for itself.'; draw(); return; }
    edit(() => { g.wires = g.wires.filter(e => !(e.to === to && e.port === port)); g.wires.push({ from, to, port }); }); animate(res[from].depth);
  }
  // Send a dot down every wire, one layer of blocks at a time.
  function animate(from = 0) {
    stopRun(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw();
    const end = Math.max(...Object.values(res).map(r => r.depth)); reveal = from; draw(); let t0 = performance.now();
    const tick = t => {
      const f = (t - t0) / 700; if (f >= 1) { reveal++; t0 = t; if (reveal >= end) { stopRun(); return draw(); } draw(); }
      svg.querySelectorAll('circle').forEach(c => c.remove());
      g.wires.forEach((e, i) => { const p = svg.querySelector(`path[data-i="${i}"]`); if (!p || res[e.from].val === undefined || res[e.to].depth !== reveal + 1) return;
        const u = Math.max(0, f % 1), at = p.getPointAtLength(p.getTotalLength() * u * u * (3 - 2 * u)), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 7); c.setAttribute('cx', at.x); c.setAttribute('cy', at.y); svg.append(c); });
      run = requestAnimationFrame(tick);
    };
    run = requestAnimationFrame(tick);
  }
  // With an output picked, a click anywhere on another block fills its first free input.
  function feed(id) { const ins = def(node(id)).ins; if (!armed || armed === id || !ins.length) return false; connect(armed, id, Math.max(0, ins.findIndex((_, p) => !inWire(id, p)))); return true; }
  const point = e => { const r = world.getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
  const put = (n, x, y) => { n.x = Math.max(8, Math.min(1108, x)); n.y = Math.max(4, Math.min(468, y)); };
  function begin(e) {
    const out = e.target.closest('[data-out]'), head = e.target.closest('.head'), p = point(e); warn = '';
    if (out) { pull = { from: out.dataset.out, to: p, start: p }; e.preventDefault(); } else if (head) { const n = node(head.dataset.id); pull = { move: n, dx: p[0] - n.x, dy: p[1] - n.y, was: copy({ g, task }), start: p }; } else return;
    const move = e => {
      const p = point(e); if (Math.hypot(p[0] - pull.start[0], p[1] - pull.start[1]) > 5) pull.far = true;
      if (pull.from) { pull.to = p; drawWires(); } else if (pull.far) { const n = pull.move; put(n, p[0] - pull.dx, p[1] - pull.dy); const el = world.querySelector(`.head[data-id="${n.id}"]`).parentNode; el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; drawWires(); }
    };
    const end = e => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      const was = pull; pull = null; if (e.type === 'pointercancel') return draw();
      if (was.from) {
        const over = document.elementFromPoint(e.clientX, e.clientY), box = over?.closest('.node');
        const hit = over?.closest('[data-in]') || (box && (box.querySelector('[data-in]:not(.full)') || box.querySelector('[data-in]'))); // dropping on a block uses its first free input
        if (was.far) { if (hit) connect(was.from, hit.dataset.in, +hit.dataset.p); else draw(); } else { armed = armed === was.from ? null : was.from; draw(); }
      } else if (was.far) { past.push(was.was); keep(); refresh(); } else if (!feed(was.move.id)) { sel = was.move.id; draw(); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  const drop = () => sel && edit(() => { g.nodes = g.nodes.filter(n => n.id !== sel); g.wires = g.wires.filter(e => e.from !== sel && e.to !== sel); });
  function open(lesson) {
    stopRun(); L = lesson; past = []; sel = armed = null; warn = ''; const old = store[L.id], known = t => (t?.startsWith('in:') ? L.builder.inputs[t.slice(3)] : BLOCKS[t]);
    const fine = old?.g?.nodes?.every(n => known(n.type) && Number.isFinite(n.x) && Number.isFinite(n.y)) && L.builder.tasks[old.task] && old.g.wires?.every(e => old.g.nodes.some(n => n.id === e.from) && known(old.g.nodes.find(n => n.id === e.to)?.type)?.ins?.length > e.port);
    task = fine ? old.task : 0; g = fine ? old.g : beginning(0);
    $('presets').innerHTML = L.builder.tasks.map((t, i) => `<button data-i="${i}">${t.name}</button>`).join('');
    const add = (t, b) => `<button data-t="${t}" title="${esc(b.about)}">+ ${b.name}</button>`;
    $('palette').innerHTML = Object.entries(L.builder.inputs).map(([k, b]) => add('in:' + k, b)).join('') + L.builder.blocks.map(t => add(t, BLOCKS[t])).join('') + add('out', BLOCKS.out);
  }
  function init(saved) {
    Object.assign(store, saved); world = $('world'); svg = $('wires');
    $('presets').onclick = e => { const b = e.target.closest('button'); if (b) edit(() => { task = +b.dataset.i; g = beginning(task); sel = armed = null; }); };
    $('palette').onclick = e => { const b = e.target.closest('button'); if (!b) return; edit(() => {
      let k = 1; while (node('n' + k)) k++; const gap = gaps().find(n => n.type === b.dataset.t); let { x, y } = gap || { x: 324, y: 14 }; const taken = () => g.nodes.some(n => Math.abs(n.x - x) < 134 && Math.abs(n.y - y) < 146);
      for (let i = 0; i < 40 && taken(); i++) { x += 70; if (x > 1108) { x = 170; y = Math.min(465, y + 65); } }
      g.nodes.push({ id: 'n' + k, type: b.dataset.t, x, y }); sel = 'n' + k; }); };
    $('undo').onclick = () => { stopRun(); warn = ''; const p = past.pop(); if (p) { ({ g, task } = p); if (sel && !node(sel)) sel = null; armed = null; keep(); refresh(); } };
    $('remove').onclick = drop; $('run').onclick = () => animate();
    $('answer').onclick = () => { edit(() => { g = graph(L, T().recipe); sel = armed = null; }); animate(); };
    world.addEventListener('pointerdown', begin);
    world.addEventListener('click', e => {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]'), h = e.target.closest('.head'), over = e.target.closest('.node')?.querySelector('.head').dataset.id;
      if (i) { const id = i.dataset.in, p = +i.dataset.p; if (armed) connect(armed, id, p); else if (inWire(id, p)) edit(() => { g.wires = g.wires.filter(w => !(w.to === id && w.port === p)); }); }
      // detail is 0 when the click came from the keyboard. Pointer clicks are handled above.
      else if (e.detail && armed && !o && !h && over) feed(over);
      else if (!e.detail && o) { armed = armed === o.dataset.out ? null : o.dataset.out; draw(); } else if (!e.detail && h) { sel = h.dataset.id; draw(); }
    });
    world.addEventListener('keydown', e => {
      if (e.key === 'Escape') { armed = null; draw(); } if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop(); }
      const d = { ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, -22], ArrowDown: [0, 22] }[e.key], h = e.target.closest('.head');
      if (d && h) { e.preventDefault(); edit(() => { const n = node(h.dataset.id); put(n, n.x + d[0], n.y + d[1]); }); }
    });
    const fitWatch = new ResizeObserver(([e]) => { zoom = Math.max(0.78, Math.min(1, e.contentRect.width / 1236)); world.style.transform = `scale(${zoom})`; world.style.margin = `0 ${(zoom - 1) * 1236}px ${(zoom - 1) * 620}px 0`; }); fitWatch.observe(world.parentNode);
  }
  return { init, open, refresh, saved: () => store };
})();
if (typeof module !== 'undefined') module.exports = { BLOCKS, evaluate, graph, solves, inputsOf, used };
