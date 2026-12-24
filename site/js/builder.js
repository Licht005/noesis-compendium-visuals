// The block builder: a small graph of matrix operations that runs live.
// To add a block, add an entry to BLOCKS. `run` gets its input matrices and returns a matrix,
// or throws an Error whose message explains the problem to a learner.
const size = A => `${A.length} × ${A[0].length}`;
const BLOCKS = {
  words: { name: 'Words', ins: [], one: true, run: () => DATA.embed(Lesson.st.sent), about: 'One row per word, three numbers each.' },
  position: { name: 'Add position', ins: [''], about: 'Adds a different pattern to each row, so order matters.', run: ([A]) => M.add(A, M.position(...M.shape(A))) },
  wq: { name: 'Query weights', cls: 'q', ins: [''], about: 'Turns each row into what that word is looking for.', run: ([A]) => weigh(A, 'WQ') },
  wk: { name: 'Key weights', cls: 'k', ins: [''], about: 'Turns each row into what that word can be found by.', run: ([A]) => weigh(A, 'WK') },
  wv: { name: 'Value weights', cls: 'v', ins: [''], about: 'Turns each row into what that word hands over.', run: ([A]) => weigh(A, 'WV') },
  flip: { name: 'Transpose', ins: [''], about: 'Swaps rows and columns.', run: ([A]) => M.T(A) },
  mul: { name: 'Multiply A × B', ins: ['A', 'B'], about: 'Matrix multiply. Each number is a row of A dotted with a column of B.', run([A, B]) {
    if (A[0].length !== B.length) throw Error(`A is ${size(A)} and B is ${size(B)}. The columns of A (${A[0].length}) have to match the rows of B (${B.length}).` + (A[0].length === B[0].length ? ' Put a Transpose in front of B.' : ''));
    if (A.flat().includes(-Infinity) || B.flat().includes(-Infinity)) throw Error('The masked scores are minus infinity. They need to go through Softmax first, which turns them into 0%.');
    return M.mul(A, B); } },
  scale: { name: 'Divide by √dₖ', ins: [''], about: 'Divides every number by √3, because keys here have three numbers.', run: ([A]) => M.map(A, v => v / ROOT3) },
  mask: { name: 'Causal mask', ins: [''], about: 'Sets scores for later words to minus infinity.', run([A]) {
    if (A.length !== A[0].length) throw Error(`The mask needs one row and one column per word, but this is ${size(A)}. Put it after Q has been multiplied by the transposed K.`);
    return M.causal(A); } },
  softmax: { name: 'Softmax', ins: [''], about: 'Turns each row into shares that add up to 100%.', run: ([A]) => M.softmax(A) },
  out: { name: 'Output', ins: [''], one: true, end: true, about: 'The new vectors, one row per word.', run: ([A]) => A },
};
function weigh(A, name) {
  if (A[0].length !== 3) throw Error(`These weights are 3 × 3, so they need rows of three numbers. This input is ${size(A)}.`);
  return M.mul(A, Lesson.weights()[name]);
}
const PRESETS = (() => {
  const n = (id, type, x, y) => ({ id, type, x, y }), w = (from, to, port = 0) => ({ from, to, port });
  const base = [n('x', 'words', 12, 210), n('q', 'wq', 168, 40), n('k', 'wk', 168, 210), n('v', 'wv', 168, 390), n('t', 'flip', 324, 210),
    n('m', 'mul', 480, 100), n('s', 'scale', 636, 100), n('f', 'softmax', 792, 100), n('z', 'mul', 940, 230), n('o', 'out', 1100, 230)];
  const wires = [w('x', 'q'), w('x', 'k'), w('x', 'v'), w('k', 't'), w('q', 'm', 0), w('t', 'm', 1), w('m', 's'), w('s', 'f'), w('f', 'z', 0), w('v', 'z', 1), w('z', 'o')];
  return [
    { name: 'One wire missing', nodes: base, wires: wires.filter(e => !(e.from === 'f')) },
    { name: 'Shapes do not match', nodes: base.filter(b => b.id !== 't'), wires: [...wires.filter(e => e.from !== 't' && e.to !== 't'), w('k', 'm', 1)] },
    { name: 'Finished', nodes: base, wires },
    { name: 'Empty', nodes: [base[0], base[9]], wires: [] },
  ];
})();
const Builder = (() => {
  let g, sel = null, preset = 0, past = [], res = {}, armed = null, reveal = Infinity, run = 0, pull = null, zoom = 1;
  const copy = o => JSON.parse(JSON.stringify(o)), world = $('world'), svg = $('wires'), node = id => g.nodes.find(n => n.id === id);
  const inWire = (id, port) => g.wires.find(e => e.to === id && e.port === port);
  const label = n => BLOCKS[n.type].name;
  function evaluate() {
    res = {};
    const visit = id => {
      if (res[id]) return res[id];
      const n = node(id), b = BLOCKS[n.type], r = res[id] = { depth: 0 };
      const ins = b.ins.map((_, p) => { const e = inWire(id, p); return e ? visit(e.from) : null; });
      r.depth = Math.max(-1, ...ins.map(i => (i ? i.depth : -1))) + 1;
      const gap = ins.indexOf(null);
      if (gap >= 0) r.wait = b.ins[gap] ? `needs input ${b.ins[gap]}` : 'needs an input';
      else if (ins.some(i => !i.val)) r.wait = 'waiting';
      else try { r.val = b.run(ins.map(i => i.val)); } catch (e) { r.err = e.message; }
      return r;
    };
    g.nodes.forEach(n => visit(n.id));
  }
  // Compare what arrives at the output with known ways of doing attention.
  function verdict() {
    const bad = g.nodes.find(n => res[n.id].err); if (bad) return [`${label(bad)}: ${res[bad.id].err}`, true];
    const out = g.nodes.find(n => n.type === 'out'), Y = out && res[out.id].val;
    if (!out) return ['Add an Output block to see the result.'];
    if (!Y) {
      const n = g.nodes.find(n => res[n.id].wait && res[n.id].wait !== 'waiting' && (n.id !== 'o' || g.nodes.length === 2)) || out;
      return [g.wires.length ? `${label(n)} ${res[n.id].wait}. Connect a wire to its left side.` : 'Start by dragging from Words to a new block. Add blocks from the row above.'];
    }
    const X0 = DATA.embed(Lesson.st.sent), W = Lesson.weights();
    for (const pos of [0, 1]) {
      const X = pos ? M.add(X0, M.position(...M.shape(X0))) : X0, Q = M.mul(X, W.WQ), K = M.mul(X, W.WK), V = M.mul(X, W.WV), and = pos ? ' It also knows word order, because you added position.' : '';
      for (const mask of [false, true]) {
        if (M.near(Y, M.attention(Q, K, V, { mask }).Z)) return [(mask ? 'It works. This is masked attention, the kind used to generate text.' : 'It works. This is scaled dot-product attention, and the output matches the lesson formula.') + and];
        if (M.near(Y, M.attention(Q, K, V, { mask, divisor: 1 }).Z)) return ['It runs, but the scores are never divided by √dₖ, so the shares are more lopsided than they should be.' + and];
      }
      if (M.near(Y, M.attention(K, Q, V).Z)) return ['It runs, but Q and K are swapped. Each word is being matched by what others look for.'];
      const raw = M.mul(Q, M.T(K));
      if (M.near(Y, M.mul(raw, V)) || M.near(Y, M.mul(M.map(raw, v => v / ROOT3), V))) return ['It runs, but there is no Softmax, so the scores are not shares and do not add up to 100%.'];
    }
    return [M.near(Y, X0) ? 'The words come out exactly as they went in.' : `It runs and gives a ${size(Y)} matrix, but that is not the attention formula yet.`];
  }
  function thumb(A) {
    const [r, c] = M.shape(A), top = Math.max(1e-9, ...A.flat().filter(Number.isFinite).map(Math.abs));
    return `<svg viewBox="0 0 ${c * 10} ${r * 10}" style="aspect-ratio:${c}/${r}" aria-hidden="true">${A.flatMap((row, i) => row.map((v, j) => {
      const at = `x="${j * 10 + 0.7}" y="${i * 10 + 0.7}" width="8.6" height="8.6" rx="1.6"`;
      return v === -Infinity ? `<path d="M${j * 10 + 3} ${i * 10 + 3}l4 4m0-4l-4 4" stroke="var(--soft)"/>`
        : v < 0 ? `<rect ${at} fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-opacity="${0.5 + 0.5 * -v / top}"/>` : `<rect ${at} fill="var(--c,var(--ink))" fill-opacity="${0.14 + 0.86 * v / top}"/>`;
    })).join('')}</svg>`;
  }
  const portY = (n, p) => (BLOCKS[n.type].ins.length > 1 ? (p ? 104 : 56) : 80);
  const curve = (a, b) => { const d = Math.max(28, Math.abs(b[0] - a[0]) / 2); return `M${a}C${a[0] + d} ${a[1]} ${b[0] - d} ${b[1]} ${b}`; };
  const outAt = n => [n.x + 120, n.y + 80], inAt = (n, p) => [n.x, n.y + portY(n, p)];
  function drawWires() {
    svg.innerHTML = g.wires.map((e, i) => `<path data-i="${i}" class="${res[e.from].val && res[e.from].depth < reveal ? '' : 'idle'}" d="${curve(outAt(node(e.from)), inAt(node(e.to), e.port))}"/>`).join('') +
      (pull ? `<path class="idle" d="${curve(outAt(node(pull.from)), pull.to)}"/>` : '');
  }
  function draw() {
    const focus = document.activeElement?.dataset?.f;
    world.querySelectorAll('.node').forEach(e => e.remove());
    for (const n of g.nodes) {
      const b = BLOCKS[n.type], r = res[n.id], shown = r.depth <= reveal, el = document.createElement('div');
      el.className = `node ${b.cls || ''} ${n.id === sel ? 'sel' : ''} ${r.err && shown ? 'err' : ''}`; el.style.cssText = `left:${n.x}px;top:${n.y}px`;
      el.innerHTML = `<button class="head" data-id="${n.id}" data-f="h${n.id}" title="Drag to move">${b.name}</button>` +
        (r.val && shown ? thumb(r.val) + `<small>${size(r.val)}</small>` : `<div class="wait"></div><small>${!shown ? '' : r.err ? 'does not fit' : r.wait}</small>`) +
        b.ins.map((name, p) => `<button class="port in ${inWire(n.id, p) ? 'full' : ''}" data-in="${n.id}" data-p="${p}" data-f="i${n.id}${p}" style="left:0;top:${portY(n, p) - 1.5}px" aria-label="${b.name} input ${name}${inWire(n.id, p) ? ', connected, press to unplug' : ''}">${name ? `<em>${name}</em>` : ''}</button>`).join('') +
        (b.end ? '' : `<button class="port ${armed === n.id ? 'armed' : ''}" data-out="${n.id}" data-f="o${n.id}" style="left:100%;top:78.5px" aria-label="${b.name} output"></button>`);
      world.append(el);
    }
    drawWires();
    if (focus) world.querySelector(`[data-f="${focus}"]`)?.focus({ preventScroll: true });
    const [text, bad] = verdict(); $('verdict').textContent = armed ? `Now pick the left dot that ${label(node(armed))} should feed.` : text; $('verdict').className = bad && !armed ? 'bad' : '';
    $('undo').disabled = !past.length; $('remove').disabled = !sel;
    [...$('presets').children].forEach((b, i) => b.setAttribute('aria-pressed', i === preset));
    [...$('palette').children].forEach(b => { b.disabled = BLOCKS[b.dataset.t].one && g.nodes.some(n => n.type === b.dataset.t); });
    inspect();
  }
  function inspect() {
    const n = sel && node(sel), r = n && res[n.id];
    if (!n) return void ($('inspect').innerHTML = '<p>Click a block to see every number inside it. Filled squares are positive, outlined squares are negative.</p>');
    const t = Lesson.words(), A = r.val, side = (k, i) => esc(k === t.length ? t[i] : i + 1);
    $('inspect').innerHTML = `<p><strong>${label(n)}</strong>. ${BLOCKS[n.type].about}</p>` + (A ? `<table><tr><td></td>${A[0].map((_, j) => `<th scope="col">${side(A[0].length, j)}</th>`).join('')}</tr>${A.map((row, i) => `<tr><th scope="row">${side(A.length, i)}</th>${row.map(v => `<td>${v === -Infinity ? '−∞' : num(v)}</td>`).join('')}</tr>`).join('')}</table>` : `<p>${esc(r.err || 'No numbers yet: ' + r.wait + '.')}</p>`);
  }
  function refresh() { evaluate(); draw(); save(); }
  const save = () => { try { localStorage.setItem('attention-builder', JSON.stringify({ g, preset })); } catch {} };
  function edit(f) { past.push(copy({ g, preset })); if (past.length > 60) past.shift(); stopRun(); f(); if (sel && !node(sel)) sel = null; refresh(); }
  function connect(from, to, port) {
    armed = null;
    const seen = new Set(), reach = id => id === from || (!seen.has(id) && (seen.add(id), g.wires.some(e => e.from === id && reach(e.to))));
    if (reach(to)) { draw(); $('verdict').textContent = 'That wire would make a loop, so the block would be waiting for itself.'; $('verdict').className = 'bad'; return; }
    edit(() => { g.wires = g.wires.filter(e => !(e.to === to && e.port === port)); g.wires.push({ from, to, port }); });
    animate(res[from].depth);
  }
  function stopRun() { cancelAnimationFrame(run); run = 0; reveal = Infinity; }
  // Send a dot down every wire, one layer of blocks at a time.
  function animate(start = 0) {
    stopRun(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw();
    const end = Math.max(...Object.values(res).map(r => r.depth)); reveal = start; draw();
    let t0 = performance.now();
    const tick = t => {
      const f = (t - t0) / 650;
      if (f >= 1) { reveal++; t0 = t; if (reveal >= end) { stopRun(); draw(); return; } draw(); }
      svg.querySelectorAll('circle').forEach(c => c.remove());
      g.wires.forEach((e, i) => {
        const p = svg.querySelector(`path[data-i="${i}"]`); if (!p || !res[e.from].val || res[e.to].depth !== reveal + 1) return;
        const u = Math.min(1, Math.max(0, f % 1)), at = p.getPointAtLength(p.getTotalLength() * u * u * (3 - 2 * u));
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 7); c.setAttribute('cx', at.x); c.setAttribute('cy', at.y); svg.append(c);
      });
      run = requestAnimationFrame(tick);
    };
    run = requestAnimationFrame(tick);
  }
  const point = e => { const r = world.getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
  function begin(e) {
    const out = e.target.closest('[data-out]'), head = e.target.closest('.head'), p = point(e);
    if (out) { pull = { from: out.dataset.out, to: p, start: p }; e.preventDefault(); }
    else if (head) { const n = node(head.dataset.id); pull = { move: n, dx: p[0] - n.x, dy: p[1] - n.y, was: copy({ g, preset }), start: p }; }
    else return;
    const move = e => {
      const p = point(e); if (Math.hypot(p[0] - pull.start[0], p[1] - pull.start[1]) > 5) pull.far = true;
      if (pull.from) { pull.to = p; drawWires(); }
      else if (pull.far) { const n = pull.move; n.x = Math.max(8, Math.min(1108, p[0] - pull.dx)); n.y = Math.max(4, Math.min(410, p[1] - pull.dy)); const el = world.querySelector(`.head[data-id="${n.id}"]`).parentNode; el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; drawWires(); }
    };
    const end = e => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      const was = pull; pull = null; if (e.type === 'pointercancel') return draw();
      if (was.from) {
        const over = document.elementFromPoint(e.clientX, e.clientY), box = over?.closest('.node');
        // Dropping anywhere on a block uses its first free input.
        const hit = over?.closest('[data-in]') || (box && ([...box.querySelectorAll('[data-in]:not(.full)')][0] || box.querySelector('[data-in]')));
        if (was.far) { if (hit) connect(was.from, hit.dataset.in, +hit.dataset.p); else draw(); }
        else { armed = armed === was.from ? null : was.from; draw(); }
      } else if (was.far) { past.push(was.was); refresh(); } else { sel = was.move.id; draw(); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  const load = i => edit(() => { preset = i; g = copy({ nodes: PRESETS[i].nodes, wires: PRESETS[i].wires }); sel = null; armed = null; });
  const drop = () => sel && edit(() => { g.nodes = g.nodes.filter(n => n.id !== sel); g.wires = g.wires.filter(e => e.from !== sel && e.to !== sel); });
  function init(saved) {
    let s = saved; if (!s) try { s = JSON.parse(localStorage.getItem('attention-builder')); } catch {}
    const ok = s?.g?.nodes?.every(n => BLOCKS[n.type]) && s.g.wires?.every(e => [e.from, e.to].every(id => s.g.nodes.some(n => n.id === id)));
    g = ok ? s.g : copy({ nodes: PRESETS[0].nodes, wires: PRESETS[0].wires }); preset = ok ? s.preset : 0;
    $('presets').innerHTML = PRESETS.map((p, i) => `<button data-i="${i}">${p.name}</button>`).join('');
    $('palette').innerHTML = Object.entries(BLOCKS).map(([t, b]) => `<button data-t="${t}" title="${b.about}">+ ${b.name}</button>`).join('');
    $('presets').onclick = e => { const b = e.target.closest('button'); if (b) { load(+b.dataset.i); if (b.dataset.i === '2') animate(); } };
    $('palette').onclick = e => { const b = e.target.closest('button'); if (!b) return; edit(() => {
      const id = 'n' + (1 + Math.max(0, ...g.nodes.map(n => parseInt(n.id.slice(1)) || 0))); let x = 340, y = 20;
      const taken = () => g.nodes.some(n => Math.abs(n.x - x) < 136 && Math.abs(n.y - y) < 140);
      for (let k = 0; k < 24 && taken(); k++) { x += 156; if (x > 1108) { x = 184; y = Math.min(400, y + 190); } }
      g.nodes.push({ id, type: b.dataset.t, x, y }); sel = id; }); };
    $('undo').onclick = () => { stopRun(); const p = past.pop(); if (p) { ({ g, preset } = p); if (sel && !node(sel)) sel = null; armed = null; refresh(); } };
    $('remove').onclick = drop; $('run').onclick = () => animate();
    world.addEventListener('pointerdown', begin);
    world.addEventListener('click', e => {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]'), h = e.target.closest('.head');
      if (i) { const id = i.dataset.in, p = +i.dataset.p; if (armed) connect(armed, id, p); else if (inWire(id, p)) edit(() => { g.wires = g.wires.filter(w => !(w.to === id && w.port === p)); }); }
      // detail is 0 when the click came from the keyboard; the pointer path is handled above.
      else if (!e.detail && o) { armed = armed === o.dataset.out ? null : o.dataset.out; draw(); } else if (!e.detail && h) { sel = h.dataset.id; draw(); }
    });
    world.addEventListener('keydown', e => {
      if (e.key === 'Escape') { armed = null; draw(); }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop(); }
      const d = { ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, -22], ArrowDown: [0, 22] }[e.key], h = e.target.closest('.head');
      if (d && h) { e.preventDefault(); edit(() => { const n = node(h.dataset.id); n.x = Math.max(8, Math.min(1108, n.x + d[0])); n.y = Math.max(4, Math.min(410, n.y + d[1])); }); }
    });
    const fitWatch = new ResizeObserver(([e]) => { zoom = Math.max(0.78, Math.min(1, e.contentRect.width / 1236)); world.style.zoom = zoom; });
    fitWatch.observe(world.parentNode);
    // Only the sentence and the head change what the blocks compute.
    let seen = ''; Lesson.onChange(() => { const now = Lesson.st.sent + ',' + Lesson.st.head; if (now !== seen) { seen = now; evaluate(); draw(); } });
    refresh();
  }
  return { init, state: () => ({ g, preset }), verdict: () => verdict()[0] };
})();
