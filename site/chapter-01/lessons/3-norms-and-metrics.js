{
const ps = { half: 0.5, one: 1, two: 2, max: Infinity }, sub = { half: '½', one: '1', two: '2', max: '∞' };
// Every point whose Lp size equals r. This is the "circle" of that norm.
const ring = (p, r, c = [0, 0]) => Array.from({ length: 201 }, (_, i) => { const a = i * Math.PI / 100, d = [Math.cos(a), Math.sin(a)]; return V.add(c, V.scale(r / V.norm(d, p), d)); });
const streets = v => { const n = Math.max(1, Math.ceil(Math.abs(v[0])), Math.ceil(Math.abs(v[1]))), out = [[0, 0]]; for (let i = 1; i <= n; i++) out.push([v[0] * i / n, v[1] * (i - 1) / n], [v[0] * i / n, v[1] * i / n]); return out; };
const longest = v => (Math.abs(v[0]) >= Math.abs(v[1]) ? 0 : 1), norms = v => [['L1, blocks', V.norm(v, 1), 'k'], ['L2, straight', V.norm(v, 2), 'q'], ['L∞, largest', V.norm(v, Infinity), 'v']];
const rowsOf = v => norms(v).map(([l, x, col]) => [l, x, { max: 12, col }]);

Kit.add({
  id: 'norms-and-metrics', tab: 'Norms', title: 'Norms and metrics',
  intro: 'There is more than one way to measure how long or how far. Compare them on the same picture.',
  state: { v: [4, 3], p: 2, a: [3, 1], b: [-1, 3], tri: 'two', from: [-3, -1], to: [2, 2], met: 'two' },
  names: { a: 'u', b: 'v', from: 'u', to: 'v' },
  eq: [[0, '‖<i>v</i>‖<sub>p</sub>'], '= (', [1, '|<i>v</i><sub>1</sub>|<sup>p</sup>'], '+ … + |<i>v</i><sub>n</sub>|<sup>p</sup> )', [3, '<sup>1/p</sup>']],
  steps: [
    { name: 'L2', title: 'Straight as the crow flies', r: 5.4, c: [1, 1],
      text: 'A <b>norm</b> turns a whole vector into one number that says how big it is. The <b>Euclidean norm</b>, or L2, is the length you already know. The circle holds every vector with the same L2 size.',
      draw: s => [path('ball', ring(2, V.len(s.v)), 'q', { w: 2 }), path('leg', [[0, 0], [s.v[0], 0], s.v], 'soft', { dash: [4, 5] }), arrow('v', O, s.v, 'q', `v, L2 = ${n2(V.len(s.v))}`, { grab: 'v', w: 6 })],
      rows: s => rowsOf(s.v), worked: s => `√(${br(s.v[0])}² + ${br(s.v[1])}²) = ${n2(V.len(s.v))}`, nums: ['v'] },
    { name: 'L1', title: 'Walking the city blocks', r: 6.6, c: [0, 0],
      text: 'In a city you cannot walk through buildings. The <b>Manhattan norm</b>, or L1, counts the blocks along each street. Every route that never doubles back has the same length. Equal sizes now form a diamond.',
      draw: s => [path('ball', ring(1, V.norm(s.v, 1)), 'k', { w: 2 }), path('st', streets(s.v), 'k', { w: 6, alpha: 0.8 }), arrow('v', O, s.v, 'ink', `v, L1 = ${n2(V.norm(s.v, 1))}`, { grab: 'v', w: 3 })],
      rows: s => rowsOf(s.v), worked: s => `|${n2(s.v[0])}| + |${n2(s.v[1])}| = ${n2(V.norm(s.v, 1))}`, nums: ['v'],
      try: { say: 'find a v where L1 and L2 agree.', show: { v: [4, 0] }, ok: s => V.len(s.v) > 0 && Math.abs(V.norm(s.v, 1) - V.len(s.v)) < 1e-9, won: 'With only one street to walk, both routes are the same.' } },
    { name: 'L∞', title: 'Only the biggest one counts', r: 5.4, c: [1, 1],
      text: 'The <b>max norm</b>, or L∞, looks at the largest entry and ignores the rest. Equal sizes form a square. Move the tip along one side of the square and the size does not change.',
      draw: s => { const i = longest(s.v), leg = i ? [[s.v[0], 0], s.v] : [[0, 0], [s.v[0], 0]]; return [path('ball', ring(Infinity, V.norm(s.v, Infinity)), 'v', { w: 2 }), path('st', leg, 'v', { w: 7, alpha: 0.8 }), arrow('v', O, s.v, 'ink', `v, L∞ = ${n2(V.norm(s.v, Infinity))}`, { grab: 'v', w: 3 })]; },
      rows: s => rowsOf(s.v), worked: s => `max(|${n2(s.v[0])}|, |${n2(s.v[1])}|) = ${n2(V.norm(s.v, Infinity))}`, nums: ['v'] },
    { name: 'Any p', title: 'One formula, a whole family', r: 5.4, c: [1, 1],
      text: 'All three are the <b>Lp norm</b> with a different p. Slide p and the diamond at 1 swells into the circle at 2, then squares off. The larger p is, the more the biggest entry takes over.',
      draw: s => [area('fill', ring(s.p, V.norm(s.v, s.p)), 'v', { alpha: 0.6 }), arrow('v', O, s.v, 'q', `v, size ${n2(V.norm(s.v, s.p))}`, { grab: 'v', w: 6 })],
      rows: s => [...rowsOf(s.v).slice(0, 2), [`p = ${n2(s.p)}`, V.norm(s.v, s.p), { max: 12, col: 'ink' }], rowsOf(s.v)[2]],
      worked: s => (s.p < 1 ? 'Below 1 the shape caves in. The formula still gives a number, but it breaks the triangle rule in the next step, so it is not a norm.' : 'As p grows, the size slides down towards the L∞ value.'),
      controls: [{ key: 'p', label: 'p =', min: 0.5, max: 12, step: 0.1 }], nums: ['v'], sweep: { key: 'p', path: [1, 2, 12, 2], ms: 7000 } },
    { name: 'Triangle rule', title: 'A detour is never shorter', r: 4.8, c: [1, 1.5],
      text: 'Every norm obeys three rules. Size is never negative and only the zero vector has size 0. Doubling a vector doubles its size. And the <b>triangle rule</b>: going straight is never longer than going via u and then v.',
      draw: s => { const sum = V.add(s.a, s.b); return [arrow('u', O, s.a, 'q', 'u', { grab: 'a' }), arrow('v2', s.a, sum, 'k', 'v'), arrow('sum', O, sum, 'v', 'u + v', { w: 6 })]; },
      rows: s => { const p = ps[s.tri]; return [['‖u‖', V.norm(s.a, p), { max: 24, col: 'q' }], ['‖v‖', V.norm(s.b, p), { max: 24, col: 'k' }], ['‖u‖ + ‖v‖', V.norm(s.a, p) + V.norm(s.b, p), { max: 24, col: 'ink' }], ['‖u + v‖', V.norm(V.add(s.a, s.b), p), { max: 24, col: 'v' }]]; },
      worked: s => { const p = ps[s.tri], gap = V.norm(s.a, p) + V.norm(s.b, p) - V.norm(V.add(s.a, s.b), p); return gap < -1e-9 ? '<b>Rule broken.</b> The shortcut came out longer than the detour, so p = ½ does not give a norm.' : gap < 1e-9 ? 'Exactly equal here: the detour costs nothing extra.' : `The detour is ${n2(gap)} longer.`; },
      controls: [{ type: 'choice', key: 'tri', label: 'Measure with', options: [['one', 'L1'], ['two', 'L2'], ['max', 'L∞'], ['half', 'p = ½']] }], nums: ['a', 'b'],
      try: { say: 'find a setting that breaks the triangle rule.', show: { a: [3, 0], b: [0, 3], tri: 'half' }, ok: s => { const p = ps[s.tri]; return V.norm(V.add(s.a, s.b), p) > V.norm(s.a, p) + V.norm(s.b, p) + 1e-9; }, won: 'This is why p has to be at least 1.' } },
    { name: 'Distance', title: 'From size to distance', r: 5, c: [0, 0.5],
      text: 'A <b>metric</b> says how far apart two vectors are. The easiest way to get one: subtract, then measure what is left with a norm. Distance is never negative, is 0 only for the same point, and is the same in both directions.',
      draw: s => { const d = V.sub(s.to, s.from), i = longest(d), sh = pts => pts.map(p => V.add(s.from, p)), way = s.met === 'one' ? streets(d) : s.met === 'two' ? [[0, 0], d] : i ? [[d[0], 0], d] : [[0, 0], [d[0], 0]]; return [path('box', sh([[0, 0], [d[0], 0], d]), 'soft', { dash: [3, 6] }), path('way' + s.met, sh(way), 'v', { w: 6 }), dots('a', [s.from], 'q', { size: 8, grab: 'from', label: `u ${vec(s.from)}` }), dots('b', [s.to], 'k', { size: 8, grab: 'to', label: `v ${vec(s.to)}` })]; },
      rows: s => [['v − u', vec(V.sub(s.to, s.from))], ...rowsOf(V.sub(s.to, s.from))],
      worked: s => `d(u, v) = ‖v − u‖<sub>${sub[s.met]}</sub> = ${n2(V.norm(V.sub(s.to, s.from), ps[s.met]))}`,
      controls: [{ type: 'choice', key: 'met', label: 'Distance', options: [['two', 'Euclidean'], ['one', 'Manhattan'], ['max', 'Largest gap']] }], nums: ['from', 'to'] },
  ],
  lab: {
    html: `<div class="split"><div><h2>Who is your nearest neighbour?</h2><p>Search, recommendation and clustering all ask which stored vector is closest. The answer depends on the metric. Each colour marks the area where that point wins. Drag any point and switch metrics.</p>
      <div class="pick" id="mets" role="group" aria-label="Metric"><div><button data-m="two">Euclidean</button><button data-m="one">Manhattan</button><button data-m="max">Largest gap</button><button data-m="cos">Cosine</button></div></div>
      <p id="near"></p><label>Your point, across<input type="range" id="mx" min="0.5" max="11.5" step="0.1"></label><label>Your point, up<input type="range" id="my" min="0.5" max="11.5" step="0.1"></label>
      <h2 style="margin-top:44px;font-size:30px">Counting differences</h2><p><b>Hamming distance</b> counts the positions where two lists differ. It is a real metric, but no norm produces it. Click a bit to flip it.</p><div id="bits"></div></div>
      <canvas id="map" style="aspect-ratio:1;touch-action:pan-y" role="img" aria-label="Map of the nearest point under the chosen metric"></canvas></div>`,
    mount() {
      const P = { A: [3, 2], B: [6, 9.1], C: [9.6, 3.5], You: [6, 5] }, cols = { A: 'q', B: 'k', C: 'v' }, bits = [[1, 0, 1, 1, 0, 1], [1, 1, 1, 0, 0, 1]], canvas = $('map'), c = canvas.getContext('2d'); let met = 'two', grip = null;
      const dist = (p, q) => (met === 'cos' ? 1 - V.cos(p, q) : V.norm(V.sub(p, q), ps[met])), win = p => 'ABC'.split('').reduce((a, b) => (dist(p, P[b]) < dist(p, P[a]) ? b : a));
      const solid = n => { const i = document.createElement('i'); i.style.color = `var(--${n})`; canvas.parentNode.append(i); const v = getComputedStyle(i).color; i.remove(); return v; };
      function draw() {
        const w = canvas.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (!w) return; canvas.width = canvas.height = w * d; c.setTransform(d, 0, 0, d, 0, 0);
        const k = w / 12, hue = Object.fromEntries('ABC'.split('').map(n => [n, solid(cols[n])])), ink = solid('ink'), card = solid('card'); c.fillStyle = card; c.fillRect(0, 0, w, w);
        for (let y = 0; y < w; y += 4) { let from = 0, was = null; for (let x = 0; x < w + 4; x += 4) { const now = x < w ? win([(x + 2) / k, 12 - (y + 2) / k]) : null; if (now !== was) { if (was) { c.globalAlpha = 0.34; c.fillStyle = hue[was]; c.fillRect(from, y, x - from, 4); } from = x; was = now; } } }
        c.globalAlpha = 1; const at = p => [p[0] * k, w - p[1] * k], best = win(P.You), [yx, yy] = at(P.You); c.lineWidth = 3; c.lineCap = 'round';
        if (met === 'cos') for (const n of 'ABC') { c.strokeStyle = hue[n]; c.lineWidth = n === best ? 4 : 1.5; c.beginPath(); c.moveTo(0, w); c.lineTo(...at(P[n])); c.stroke(); }
        c.strokeStyle = ink; c.lineWidth = 2.5; c.setLineDash([2, 7]); c.beginPath(); if (met === 'cos') c.moveTo(0, w); else c.moveTo(...at(P[best])); c.lineTo(yx, yy); c.stroke(); c.setLineDash([]);
        for (const [n, p] of Object.entries(P)) { const [x, y] = at(p), r = n === 'You' ? 21 : 16; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = n === 'You' ? ink : hue[n]; c.fill(); c.fillStyle = card; c.font = '600 14px "Hanken Grotesk",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + 1); }
        $('near').innerHTML = `Closest: <b>${best}</b>. ` + 'ABC'.split('').map(n => `${n} is ${n2(dist(P.You, P[n]), met === 'cos' ? 3 : 2)}`).join(', ') + ' away. ' + (met === 'cos' ? 'Cosine distance is 1 minus the cosine of the angle, measured from the bottom left corner. It ignores length, so each point owns a whole wedge. It is handy, but it breaks the triangle rule, so strictly it is not a metric.' : '');
        $('mets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === met)); $('mx').value = P.You[0]; $('my').value = P.You[1];
      }
      const spot = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 12, 12 - (e.clientY - r.top) / r.height * 12]; };
      canvas.onpointerdown = e => { const p = spot(e), n = Object.keys(P).reduce((a, b) => (V.len(V.sub(p, P[b])) < V.len(V.sub(p, P[a])) ? b : a)); if (V.len(V.sub(p, P[n])) < 1.3) { grip = n; canvas.setPointerCapture(e.pointerId); } };
      // A touch away from the points scrolls the page as usual.
      canvas.addEventListener('touchstart', e => { const p = spot(e.touches[0]); if (Object.values(P).some(q => V.len(V.sub(p, q)) < 1.3)) e.preventDefault(); }, { passive: false });
      canvas.onpointermove = e => { if (!grip) return; P[grip] = spot(e).map(x => Math.max(0.5, Math.min(11.5, x))); draw(); }; canvas.onpointerup = canvas.onpointercancel = () => { grip = null; };
      $('mets').onclick = e => { const b = e.target.closest('button'); if (b) { met = b.dataset.m; draw(); } }; $('mx').oninput = e => { P.You[0] = +e.target.value; draw(); }; $('my').oninput = e => { P.You[1] = +e.target.value; draw(); };
      const drawBits = () => { const n = bits[0].filter((x, i) => x !== bits[1][i]).length; $('bits').innerHTML = bits.map((row, r) => `<div class="bits">${row.map((x, i) => `<button data-r="${r}" data-n="${i}" class="${bits[0][i] !== bits[1][i] ? 'off' : ''}" aria-label="List ${r + 1}, bit ${i + 1}, ${x}">${x}</button>`).join('')}</div>`).join('') + `<p>Hamming distance: <b>${n}</b></p>`; };
      $('bits').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { r, n } = b.dataset; bits[r][n] = 1 - bits[r][n]; drawBits(); $('bits').querySelector(`[data-r="${r}"][data-n="${n}"]`).focus(); };
      drawBits(); draw(); return draw;
    } },
  builder: {
    inputs: { u: { name: 'u', cls: 'q', about: 'The point u from the last step.', get: s => s.from }, v: { name: 'v', cls: 'k', about: 'The point v from the last step.', get: s => s.to } },
    vary: ['from', 'to'], blocks: ['sub', 'square', 'abs', 'sum', 'max', 'root', 'length'],
    tasks: [
      { name: 'Euclidean distance', say: 'Compute the straight distance from u to v, without the Length block.', goal: s => V.len(V.sub(s.from, s.to)), recipe: { d: ['sub', 'u', 'v'], sq: ['square', 'd'], sum: ['sum', 'sq'], r: ['root', 'sum'], o: ['out', 'r'] }, remove: ['sq'], must: { ok: used => !used.includes('length'), say: 'Right answer. Now try it without the Length block.' }, done: 'Subtract, square, add up, square root.' },
      { name: 'Manhattan distance', say: 'Compute the number of blocks between u and v.', goal: s => V.norm(V.sub(s.from, s.to), 1), recipe: { d: ['sub', 'u', 'v'], ab: ['abs', 'd'], sum: ['sum', 'ab'], o: ['out', 'sum'] }, remove: ['ab', 'sum'], done: 'No squares this time, so one large gap does not drown out the small ones.' },
      { name: 'Largest gap', say: 'Compute the L∞ distance between u and v.', goal: s => V.norm(V.sub(s.from, s.to), Infinity), recipe: { d: ['sub', 'u', 'v'], ab: ['abs', 'd'], m: ['max', 'ab'], o: ['out', 'm'] }, remove: ['d', 'ab', 'm'], done: 'One changed block turns Manhattan into the max distance.' },
    ] },
  code: s => `import numpy as np

v = np.array([${s.v.join(', ')}], dtype=float)
print("L1  ", np.sum(np.abs(v)))
print("L2  ", np.sqrt(np.sum(v ** 2)))
print("Linf", np.max(np.abs(v)))

p = ${s.p}
print("Lp  ", np.sum(np.abs(v) ** p) ** (1 / p))

a = np.array([${s.from.join(', ')}], dtype=float)
b = np.array([${s.to.join(', ')}], dtype=float)
print("Euclidean distance", np.linalg.norm(a - b))
print("Manhattan distance", np.sum(np.abs(a - b)))
print("Largest gap       ", np.max(np.abs(a - b)))`,
  about: '<p>The nearest neighbour map, the block builder and the values of p below 1 are additions. The original mentions cosine distance in its introduction without covering it, so it is explained in the map here.</p>',
});
}
