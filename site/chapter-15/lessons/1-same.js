{
// Step 1: a shape with n equal corners, turned and perhaps mirrored. It hides the move if it covers its old outline.
const corners1 = s => { const n = Math.round(within(s.sides, 3, 8)), a = Math.round(within(s.turn1, 0, 360)), one = 360 / n, rest = ((a % one) + one) % one; return { n, a, one, hides: Math.min(rest, one - rest) < 0.01 }; };
// Step 2: a letter is turned and mirrored, in both orders.
const MIRROR = [[-1, 0], [0, 1]], pair2 = s => { const a = 90 * Math.round(within(s.turn2, 0, 270) / 90), T = M.turn(a); return { a, tm: M.mul(MIRROR, T), mt: M.mul(T, MIRROR), T, same: V.near(M.mul(MIRROR, T), M.mul(T, MIRROR)) }; };
// Step 3: a fish in a picture. The edges are found by comparing each dot with the one to its left.
const sea3 = Stat.keep((x, y) => { const F = Multi.thing('fish', 10), A = Vision.make(16, (i, j) => F[i - y]?.[j - x] || 0, 26), B = Vision.make(16, (i, j) => Math.abs(A[i][j] - (A[i][j - 1] || 0)), 26); let m = 0, c = 0; B.forEach(r => r.forEach((v, j) => { m += v; c += v * j; })); return { A, B, ink: A.flat().reduce((a, b) => a + b, 0), mid: c / m }; }), f3 = s => sea3(Math.round(within(s.x3, 0, 16)), Math.round(within(s.y3, 0, 6)));
// Step 4: 24 numbers. One layer looks through the same small window everywhere, the other has its own weights at every place.
const BUMP4 = Sig.make(24, i => [0, 0, 0.35, 0.8, 1, 0.55, 0.2][i] || 0), OWN4 = (() => { const r = Stat.rng(9); return Sig.make(24, () => Sig.make(3, () => 1.6 * r() - 0.8)); })(), slide4 = s => { const k = Math.round(within(s.move4, 0, 14)), f = x => x.map((_, i) => { const w = s.layer4 === 'same' ? [-0.8, 0, 0.8] : OWN4[i]; return w[0] * (x[i - 1] || 0) + w[1] * x[i] + w[2] * (x[i + 1] || 0); }), go = x => x.map((_, i) => x[i - k] || 0), a = f(go(BUMP4)), b = go(f(BUMP4)); return { k, x: go(BUMP4), a, b, off: V.len(V.sub(a, b)) }; };
// Step 5: five numbers in a bag, in different orders. 'read' goes through them one by one and forgets half each time.
const BAG5 = [3, 1, 4, 2, 5], ORDERS5 = [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4], [1, 2, 0, 4, 3], [4, 2, 0, 3, 1], [3, 4, 1, 0, 2], [2, 4, 3, 1, 0], [4, 3, 0, 1, 2]], FOLD5 = { read: x => x.reduce((h, v) => h / 2 + v, 0), sum: x => x.reduce((a, b) => a + b, 0), mean: Stat.mean, max: x => Math.max(...x) }, bag5 = s => { const o = ORDERS5[Math.round(within(s.order5, 0, 6))], f = FOLD5[s.how5] || FOLD5.read; return { o, now: f(o.map(i => BAG5[i])), was: f(BAG5) }; };
// Step 6: five kinds of data, drawn as dots and lines.
const HOMES6 = {
  picture: { P: Sig.make(20, i => [-2 + (i % 5), 0.9 + Math.floor(i / 5)]), E: Sig.make(20, i => i).flatMap(i => [...(i % 5 < 4 ? [[i, i + 1]] : []), ...(i < 15 ? [[i, i + 5]] : [])]), may: 'slide it to another place', net: 'network with small windows', eg: 'photos, sound pictures' },
  bag: { P: [[-1.8, 3.6], [-0.4, 4], [1.5, 3.7], [-2.2, 2.2], [0.2, 2.6], [2, 2.2], [-1, 1.2], [1, 1.1]], E: [], may: 'mix up the order', net: 'one rule per thing, then a sum', eg: 'points of a laser scanner' },
  sentence: { P: Sig.make(7, i => [-2.7 + 0.9 * i, 2.4 + 0.25 * Math.sin(i)]), E: Sig.make(6, i => [i, i + 1]), may: 'start at another moment', net: 'reads in order, or a transformer', eg: 'text, music, weather' },
  net: { P: [[-2.4, 3.6], [-1.1, 4.1], [-1.3, 2.6], [0.4, 3], [1.9, 3.9], [2.4, 2.3], [0.9, 1.4], [-1.9, 1.1]], E: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [3, 5], [3, 6], [2, 7]], may: 'give the dots new names', net: 'graph neural network', eg: 'friends, roads, molecules' },
  skin: (() => { const w = 6, h = 5, P = Sig.make(w * h, k => { const u = k % w / (w - 1) * 2 - 1, v = Math.floor(k / w) / (h - 1) * 2 - 1; return [2.6 * u * (1 - 0.18 * v * v), 2.3 + 1.35 * v + 0.55 * Math.cos(1.7 * u) - 0.3]; }); return { P, E: P.flatMap((_, k) => [...(k % w < w - 1 ? [[k, k + 1]] : []), ...(k + w < w * h ? [[k, k + w]] : []), ...(k % w < w - 1 && k + w < w * h ? [[k, k + w + 1]] : [])]), may: 'bend it without stretching', net: 'measures along the surface', eg: 'faces, the Earth, proteins' }; })(),
}, home6 = s => HOMES6[s.home6] || HOMES6.picture;
// Step 7: n dots in a ring, joined in four ways.
const RING7 = [5, 9, 3, 7, 11], wires7 = s => { const n = Math.round(within(s.many7, 4, 24)), E = s.who7 === 'all' ? Sig.make(n, i => i).flatMap(i => Sig.make(n - i - 1, k => [i, i + 1 + k])) : s.who7 === 'none' ? [] : Sig.make(n, i => [i, (i + 1) % n]).concat(s.who7 === 'net' ? Sig.make(Math.floor(n / 3), i => [3 * i, (3 * i + RING7[i % 5]) % n]).filter(([a, b]) => { const d = Math.abs(a - b); return d > 1 && d < n - 1; }) : []), seen = new Set(); return { n, E: E.filter(([a, b]) => { const k = Math.min(a, b) + '-' + Math.max(a, b); return !seen.has(k) && seen.add(k); }) }; };
// Step 8: a layer from a picture of p × p dots to a map of the same size.
const count8 = s => { const p = Math.round(within(s.wide8, 8, 224)); return { p, all: p ** 4, few: 9 }; };
// Step 9: a house seen in blocks. How much does the coarse picture change if the house moves by one dot?
const HOUSE9 = Multi.thing('house', 32), block9 = (A, w) => Vision.make(32 / w, (i, j) => { let t = 0; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) t += A[i * w + a][j * w + b]; return t / w / w; }), coarse9 = Stat.keep(l => { const w = 2 ** l, A = block9(HOUSE9, w), B = block9(HOUSE9.map(r => [0, ...r.slice(0, 31)]), w); return { A, n: (32 / w) ** 2, off: V.len(V.sub(A.flat(), B.flat())) / V.len(A.flat()) }; }), c9 = s => coarse9(Math.round(within(s.level9, 0, 5)));
// Step 10: a careless model gives a score that depends on how a tile is turned. Ask it k times, each time turned a bit further, and take the average.
const mood10 = a => 0.55 + 0.2 * Math.sin(a + 0.4) + 0.11 * Math.sin(2 * a + 1.3) + 0.09 * Math.cos(3 * a), calm10 = (a, k) => Stat.mean(Sig.make(k, i => mood10(a + TAU * i / k))), m10 = s => { const k = Math.round(within(s.ask10, 1, 8)), Y = span(0, TAU, 120).map(a => calm10(a, k)); return { k, a: within(s.turn10, 0, 360) * Math.PI / 180, swing: Math.max(...Y) - Math.min(...Y) }; };

Kit.add({
  id: 'same', tab: 'Same thing', title: 'The same thing, turned around',
  intro: 'A cat stays a cat when it walks to the other side of the photo. A group of friends stays the same group when you write the names in another order. If a model knows this from the start, it does not have to learn it. That is the idea behind almost every network you have met.',
  state: { sides: 4, turn1: 20, flip1: 'no', turn2: 90, x3: 2, y3: 3, move4: 3, layer4: 'own', order5: 0, how5: 'read', home6: 'picture', many7: 8, who7: 'window', wide8: 32, level9: 0, turn10: 60, ask10: 2, ps: [1, 2, 3], Q: [[0.6, -0.8], [0.8, 0.6]], ar: [2, 1], two: 2, um: [0.5, 1.5, 1] },
  steps: [
    { name: 'Hide the move', title: 'Close your eyes for a moment', ...DESK,
      text: 'You close your eyes, and somebody turns the tile. When you look again, can you tell? If the tile covers its old outline, the move is <b>hidden</b>. Such a move is called a <b>symmetry</b>. The pink dot marks one corner, so you can see what really happened. Turn it.',
      draw: s => { const q = corners1(s), at = (i, a = q.a) => { const t = Math.PI / 2 + Math.PI / q.n + TAU * i / q.n, f = (s.flip1 === 'yes' ? Math.PI - t : t) - a * Math.PI / 180; return [1.7 * Math.cos(f), 2.4 + 1.7 * Math.sin(f)]; }, old = Sig.make(q.n + 1, i => { const t = Math.PI / 2 + Math.PI / q.n + TAU * i / q.n; return [1.7 * Math.cos(t), 2.4 + 1.7 * Math.sin(t)]; }); return [area('t', Sig.make(q.n, i => at(i)), q.hides ? 'k' : 'q', { alpha: 2.2 }), path('o', old, 'ink', { w: 2.4, dash: [7, 7] }), dots('m', [at(0)], 'v', { size: 10 }), segs('ax', s.flip1 === 'yes' ? [[0, 0.3], [0, 4.5]] : [[0, 2.4], [0, 2.4]], 'soft', { w: 1.6, alpha: s.flip1 === 'yes' ? 0.8 : 0.02 })]; },
      rows: s => { const q = corners1(s); return [['Turned by', `${q.a}°`], ['Can you tell?', q.hides ? '<b>no</b>, it looks the same' : 'yes'], ['Hidden moves', `${2 * q.n}: ${q.n} turns, ${q.n} mirrors`]]; },
      more: 'The turn by 0° counts too: doing nothing always hides. All hidden moves of a thing together are called a <b>group</b>. A circle has endlessly many of them.',
      controls: [{ key: 'sides', label: 'Corners', min: 3, max: 8, step: 1 }, { key: 'turn1', label: 'Turn to the right', min: 0, max: 360, step: 5, show: x => n2(x, 0) + '°' }, { type: 'choice', key: 'flip1', label: 'Mirror it first', options: [['no', 'No'], ['yes', 'Yes']] }], sweep: { key: 'turn1', path: [0, 200], ms: 5000 },
      try: { say: 'take six corners and hide a real turn, so that the pink dot is not where it started.', show: { sides: 6, turn1: 60, flip1: 'no' }, ok: s => { const q = corners1(s); return q.n === 6 && q.hides && q.a % 360 !== 0; }, won: 'You moved everything, and nothing changed. Remember this feeling, it is the whole lesson.' } },
    { name: 'One after the other', title: 'Does the order matter?', ...DESK,
      text: 'Do two moves in a row. Above: first <b>turn</b>, then <b>mirror</b>. Below: first <b>mirror</b>, then <b>turn</b>. Both ends are again one of the eight moves of a square, so you never leave the group. But are they the <b>same</b> one?',
      draw: s => { const q = pair2(s), put = (A, x, y) => p => { const [a, b] = M.mul(A, [p[0] - 0.65, p[1] - 1]); return [x + 0.62 * a, y + 0.62 * b]; }, I = M.id(2), row = (id, y, L, t) => [letter(id + 'a', put(I, -2.4, y), 'soft', { alpha: 2 }), letter(id + 'b', put(L[0], 0, y), 'q', { alpha: 2.4 }), letter(id + 'c', put(L[1], 2.4, y), q.same ? 'k' : 'v', { alpha: 3 }), arrow(id + 'x', [-1.65, y], [-0.75, y], 'soft', '', { w: 2 }), arrow(id + 'y', [0.75, y], [1.65, y], 'soft', '', { w: 2 }), tag(id + 'p', -1.2, y + 0.3, t[0], { size: 14 }), tag(id + 'q', 1.2, y + 0.3, t[1], { size: 14 })]; return [...row('u', 3.6, [q.T, q.tm], ['turn', 'mirror']), ...row('d', 1.4, [MIRROR, q.mt], ['mirror', 'turn'])]; },
      rows: s => { const q = pair2(s); return [['Turn', `${q.a}°`], ['The two ends are', q.same ? '<b>the same</b>' : 'different']]; },
      more: 'A group needs four things. Two moves in a row are again a move of the group. How you put brackets around three moves does not matter. There is a move that does nothing. And every move can be undone. The order may matter, as you see here. With turns alone it never does in the flat plane, but in space it does: try it with a book.',
      controls: [{ key: 'turn2', label: 'Turn', min: 0, max: 270, step: 90, show: x => n2(x, 0) + '°' }], sweep: { key: 'turn2', path: [0, 270], ms: 4500, whole: 90 },
      try: { say: 'find a real turn for which both orders end the same.', show: { turn2: 180 }, ok: s => pair2(s).same && pair2(s).a > 0, won: 'A half turn does not care when it happens. The others do.' } },
    { name: 'Stay or move along', title: 'Two good ways to answer', ...DESK,
      text: 'A fish swims through a picture. Ask <b>how much fish is there?</b> The answer must <b>stay</b> the same, wherever it swims. Now ask <b>where are its edges?</b> (below). This answer must <b>move along</b> with the fish. Both are right, for different questions.',
      draw: s => { const q = f3(s), k = 4.2 / 26; return [photo('a', 0, 3.65, 4.2, q.A.map(r => r.map(v => 1 - 0.85 * v))), photo('b', 0, 0.95, 4.2, q.B.map(r => r.map(v => 1 - 0.85 * v))), segs('m', [[-2.1 + (q.mid + 0.5) * k, 2.24], [-2.1 + (q.mid + 0.5) * k, 2.38]], 'v', { w: 8 }), tag('ta', -2.25, 3.65, 'fish', { size: 14, align: 'right' }), tag('tb', -2.25, 0.95, 'edges', { size: 14, align: 'right' })]; },
      rows: s => { const q = f3(s); return [['How much fish', q.ink, { max: 60, col: 'q' }], ['Middle of the edges', q.mid, { max: 26, col: 'v' }]]; }, worked: 'The first number stays. The second moves one step for every step of the fish.',
      more: 'Staying the same is called <b>invariant</b>, moving along is called <b>equivariant</b>. Good networks move along in the middle and stay at the end. They keep track of where things are, layer by layer, and only at the very end they add everything up to say "fish".',
      controls: [{ key: 'x3', label: 'To the right', min: 0, max: 16, step: 1 }, { key: 'y3', label: 'Down', min: 0, max: 6, step: 1 }], sweep: { key: 'x3', path: [0, 13], ms: 4000, whole: true },
      try: { say: 'bring the fish into the lower right corner, and watch which number stays.', show: { x3: 16, y3: 6 }, ok: s => s.x3 >= 15.5 && s.y3 >= 5.5, won: 'Same amount of fish. The edges came along.' } },
    { name: 'One window for all', title: 'Move first, or look first?', ...DESK,
      text: 'Above: a bump that can move. Below: what a layer makes of it. We test two orders. <b>Bars</b>: first move the bump, then apply the layer. <b>Rings</b>: first the layer, then move the result. If the rings sit on the bars, the layer moves along. At first every place has its <b>own weights</b>.',
      draw: s => { const q = slide4(s), A = [-3.1, 3.1, 3.4, 1.15], B = [-3.1, 3.1, 1.5, 0.95]; return [zero('za', A), ...pins('a', q.x, A, 'q', { size: 5.5, w: 4 }), zero('zb', B), ...pins('b', q.a, B, 'k', { size: 5.5, w: 4 }), dots('r', q.b.map((v, i) => slot(B, i, 24, v)), 'ink', { size: 7, hollow: true }), tag('t', -3.1, 2.7, 'after the layer', { align: 'left', size: 14 }), tag('u', -3.1, 4.85, 'the bump', { align: 'left', size: 14 })]; },
      rows: s => { const q = slide4(s); return [['The two orders differ by', q.off, { max: 2.5, col: 'v' }], ['Weights to learn', s.layer4 === 'same' ? '<b>3</b>' : `${24 * 3}`]]; },
      more: 'Using the same small window everywhere is a <b>convolution</b>. Turn it around and it gets interesting: if you demand that a simple layer moves along with every shift, then a convolution is the <b>only</b> thing it can be. Nobody had to guess the design. The symmetry gives it.',
      controls: [{ key: 'move4', label: 'Move the bump', min: 0, max: 14, step: 1 }, { type: 'choice', key: 'layer4', label: 'Weights', options: [['own', 'Own ones at every place'], ['same', 'The same window everywhere']] }], sweep: { key: 'move4', path: [0, 14], ms: 4500, whole: true },
      try: { say: 'move the bump by 5 or more, and make both orders agree.', show: { move4: 8, layer4: 'same' }, ok: s => slide4(s).k >= 5 && slide4(s).off < 1e-9, won: 'Fewer weights, and it works everywhere at once.' } },
    { name: 'A bag has no order', title: 'Shake it, and count again', ...DESK,
      text: 'Five numbers are in a bag. Shake it, and they come out in another order. A model that <b>reads</b> them one by one, and slowly forgets the first ones, gives a new answer every time. For a sentence that is fine. For a bag it is wrong. Which rules do not care?',
      draw: s => { const q = bag5(s), X = i => -2.4 + 1.2 * q.o.indexOf(i); return [slab('bg', [-3.1, 3.1, 2.7, 4.2], 'soft', { alpha: 0.5 }), ...BAG5.flatMap((v, i) => [dots('d' + i, [[X(i), 3.45]], 'q', { size: 14 + 2.4 * v }), tag('n' + i, X(i), 3.45, String(v), { col: 'card', size: 19 })]), arrow('a', [0, 2.5], [0, 1.75], 'soft', '', { w: 3 }), tag('r', 0, 1.25, n2(q.now), { col: Math.abs(q.now - q.was) < 1e-9 ? 'ink' : 'v', size: 34 })]; },
      rows: s => { const q = bag5(s); return [['Answer now', `<b>${n2(q.now)}</b>`], ['Before shaking', n2(q.was)]]; },
      more: 'A network for bags does this: put every thing through the same small network, <b>add up</b>, and put the sum through a second network. It is called <b>DeepSets</b>. It can learn any reasonable question about a bag. Points from a laser scanner are such a bag.',
      controls: [{ key: 'order5', label: 'Shake', min: 0, max: 6, step: 1 }, { type: 'choice', key: 'how5', label: 'Rule', options: [['read', 'Read one by one'], ['sum', 'Add up'], ['mean', 'Average'], ['max', 'Largest']] }], sweep: { key: 'order5', path: [0, 6], ms: 5000, whole: true },
      try: { say: 'shake at least three times and still get the answer from before.', show: { order5: 4, how5: 'sum' }, ok: s => { const q = bag5(s); return s.order5 >= 3 && s.how5 !== 'read' && Math.abs(q.now - q.was) < 1e-9; }, won: 'Adding, averaging and taking the largest do not see the order. You will need them again when friends talk to each other.' } },
    { name: 'Five homes for data', title: 'Where does your data live?', ...DESK,
      text: 'Before you choose a model, ask: <b>what may I do to the data without changing its meaning?</b> You may slide a photo. You may mix up a bag. You may rename the dots of a net, but its lines must stay. Each answer leads to its own kind of network.',
      draw: s => { const h = home6(s); return web('w', h.P, h.E, { size: 9, w: 2.4 }); },
      rows: s => { const h = home6(s); return [['You may', `<b>${h.may}</b>`], ['The network', h.net], ['Examples', h.eg]]; },
      more: 'The idea of sorting networks by symmetry is called <b>geometric deep learning</b>. A sentence is a special case. Its order matters, so a transformer would treat it like a bag, if we did not add the position of every word.',
      controls: [{ type: 'choice', key: 'home6', label: 'Data', options: [['picture', 'Picture'], ['bag', 'Bag'], ['sentence', 'Sentence'], ['net', 'Net'], ['skin', 'Surface']] }],
      try: { say: 'find the home where names do not matter, but who is joined to whom does.', show: { home6: 'net' }, ok: s => s.home6 === 'net', won: 'That is the home of this chapter.' } },
    { name: 'All one family', title: 'Who listens to whom?', ...DESK,
      text: 'Look at networks this way: dots pass notes along lines. With a <b>window</b> everybody hears the direct neighbours. That is a network for pictures. If <b>everybody hears everybody</b>, it is a transformer. With <b>no lines</b> it is the bag. And a <b>net</b> brings its own lines.',
      draw: s => { const q = wires7(s); return web('w', round(q.n, 1.95), q.E, { size: within(130 / q.n, 6, 13), w: s.who7 === 'all' ? 1.2 : 2.6 }); },
      rows: s => { const q = wires7(s); return [['Dots', q.n], ['Lines', q.E.length, { max: 276, col: 'k' }]]; },
      more: 'So a transformer is a graph neural network on a net in which all are joined. That is why it costs so much for long texts: twice as many words mean about <b>four times</b> as many lines. With a window, twice as many dots mean only twice as many lines.',
      controls: [{ key: 'many7', label: 'Dots', min: 4, max: 24, step: 1 }, { type: 'choice', key: 'who7', label: 'Everybody hears', options: [['window', 'The neighbours'], ['all', 'Everybody'], ['none', 'Nobody'], ['net', 'Friends']] }], sweep: { key: 'many7', path: [4, 24], ms: 4500, whole: true },
      try: { say: 'draw more than 150 lines.', show: { many7: 20, who7: 'all' }, ok: s => wires7(s).E.length > 150, won: 'With 1,000 words it would be 499,500 lines.' } },
    { name: 'What you save', title: 'Knowing beats learning', ...DESK,
      text: 'A layer turns a picture into a map of the same size. If every dot of the map is tied to <b>every</b> dot of the picture, it has to learn "a cat at the top left" and "a cat at the bottom right" <b>separately</b>. A window with 3 × 3 weights learns the cat once. Make the picture larger.',
      draw: s => { const q = count8(s), P = [-1.7, 2.9, 0.9, 3.4], L = v => Math.log10(v) / 10, b = [q.all, q.few]; return [zero('z', P), ...[0, 3, 6, 9].flatMap(e => [segs('g' + e, [inPane(P, 0, e / 10), inPane(P, 1, e / 10)], 'soft', { w: 1, alpha: 0.35 }), tag('l' + e, P[0] - 0.12, inPane(P, 0, e / 10)[1], ['1', 'thousand', 'million', 'billion'][e / 3], { size: 13, align: 'right' })]), ...bars('b', b.map(L), P, 'k', { fill: 0.55, tone: i => ['v', 'q'][i] }), tag('t0', inPane(P, 0.25, 0)[0], 0.55, 'all to all', { size: 14 }), tag('t1', inPane(P, 0.75, 0)[0], 0.55, 'one window', { size: 14 })]; },
      rows: s => { const q = count8(s); return [['Picture', `${q.p} × ${q.p} dots`], ['All to all', `<b>${human(q.all)}</b>`], ['One window', `<b>${q.few}</b>`]]; }, worked: 'Every line of the chart is a thousand times more than the one below.',
      more: 'Fewer weights also means that fewer examples are enough. The same trick works for nets: one small rule for all dots, whether the net has ten dots or ten million.',
      controls: [{ key: 'wide8', label: 'Width of the picture', min: 8, max: 224, step: 8 }], sweep: { key: 'wide8', path: [8, 160], ms: 4000 },
      try: { say: 'find a picture for which "all to all" needs more than a billion weights.', show: { wide8: 200 }, ok: s => count8(s).all > 1e9, won: 'For one layer, and a small photo. The window still needs nine.' } },
    { name: 'From near to far', title: 'Step back and squint', ...DESK,
      text: 'Close up you see dots. Step back and you see a door. Step back further: a house. Networks do the same. They join small blocks into one value, <b>again and again</b>. Details disappear, but a small push of the house hardly matters any more.',
      draw: s => { const q = c9(s); return [photo('p', 0, 2.45, 4.1, q.A.map(r => r.map(v => 1 - 0.85 * v)))]; },
      rows: s => { const q = c9(s); return [['Values left', `<b>${q.n}</b>`], ['Pushed by one dot, it changes by', q.off * 100, { max: 40, col: 'v' }]]; }, worked: 'In percent.',
      more: 'This is called <b>coarsening</b> or <b>pooling</b>. In a net you do it by joining a group of dots into one big dot. You will see that in lesson 3. If you go too far, a house and a tree look the same.',
      controls: [{ key: 'level9', label: 'Steps back', min: 0, max: 5, step: 1 }], sweep: { key: 'level9', path: [0, 5], ms: 5000, whole: true },
      try: { say: 'keep at least 60 values, but let a push change the picture by less than 20%.', show: { level9: 2 }, ok: s => c9(s).n >= 60 && c9(s).off < 0.2, won: 'Still a house, and calm.' } },
    { name: 'Ask from all sides', title: 'Make any model fair', extra: true, ...DESK,
      text: 'A careless model scores a tile, and the score depends on how the tile <b>lies</b>. There is a simple cure: turn the tile, ask again, and take the <b>average</b> of all answers. The thin line is the careless model, the thick one the average. How many questions are enough?',
      draw: s => { const q = m10(s), P = [-2.9, 3, 0.9, 1.9], put = p => { const [x, y] = M.mul(M.turn(-q.a * 180 / Math.PI), [p[0] - 0.65, p[1] - 1]); return [0.5 * x, 3.85 + 0.5 * y]; }; return [letter('f', put, 'q', { alpha: 3 }), zero('z', P), graphOf('g', mood10, 0, TAU, P, 'soft', { w: 1.8 }), graphOf('h', a => calm10(a, q.k), 0, TAU, P, 'k', { w: 4.5 }), dots('d', [inPane(P, q.a / TAU, calm10(q.a, q.k))], 'v', { size: 9 }), tag('a', P[0], 0.55, '0°', { size: 13 }), tag('b', 0.05, 0.55, '180°', { size: 13 }), tag('c', P[1] - 0.1, 0.55, '360°', { size: 13 })]; },
      rows: s => { const q = m10(s); return [['Score now', calm10(q.a, q.k), { max: 1, col: 'k' }], ['Swings by', q.swing, { max: 0.6, col: 'v' }]]; },
      more: 'For this model four questions are enough, because its score has no waves faster than three per turn. In general you have to ask once for every move of the group. That is easy for 4 turns and hopeless for all orders of 20 dots. So it is better to build the symmetry in, as the next lessons do.',
      controls: [{ key: 'turn10', label: 'Turn the letter', min: 0, max: 360, step: 5, show: x => n2(x, 0) + '°' }, { key: 'ask10', label: 'Questions', min: 1, max: 8, step: 1 }], sweep: { key: 'turn10', path: [0, 360], ms: 5000 },
      try: { say: 'make the swing smaller than 0.01, with as few questions as possible.', show: { ask10: 4 }, ok: s => m10(s).swing < 0.01 && m10(s).k === 4, won: 'Four questions, and it no longer matters how the tile lies.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Draw with a group</h2><p>Draw something with your finger or mouse. Every stroke is repeated for <b>every move of the group</b>. So whatever you draw, the picture has the symmetry you chose. That is what a network with built-in symmetry does with its weights.</p><label>Turns <output id="turnsOut"></output><input type="range" id="turns15" min="1" max="12" step="1" value="6"></label><div class="pick"><span>Mirrors</span><div id="mirror15"><button data-k="no">Off</button><button data-k="yes">On</button></div></div><p id="tell15" aria-live="polite"></p><p><button id="spin15" class="solid">Turn it once</button> <button id="wipe15" class="quiet">Clear</button></p></div>
      <canvas id="star15" style="aspect-ratio:1;touch-action:none" role="img" aria-label="Your drawing, repeated around the middle"></canvas></div>`,
    mount() {
      const E = easel($('star15')), COL = ['q', 'k', 'v']; let n = 6, mirror = 'yes', S = [{ c: 1, p: [[0.5, 0.42], [0.53, 0.33], [0.57, 0.27], [0.555, 0.19], [0.5, 0.12]] }, { c: 0, p: [[0.6, 0.33], [0.66, 0.24], [0.62, 0.15]] }], now = null, a = 0, raf = 0;
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const hue = COL.map(c => E.hue(c)), soft = E.hue('line'); E.c.beginPath(); E.c.arc(w / 2, h / 2, w * 0.47, 0, 7); E.c.strokeStyle = soft; E.c.lineWidth = 1.5; E.c.stroke(); for (const { c, p } of [...S, ...(now ? [now] : [])]) for (let k = 0; k < n; k++) for (const m of mirror === 'yes' ? [1, -1] : [1]) { const t = TAU * k / n + a, L = p.map(([x, y]) => { const u = m * (x - 0.5), v = y - 0.5; return [w * (0.5 + u * Math.cos(t) - v * Math.sin(t)), h * (0.5 + u * Math.sin(t) + v * Math.cos(t))]; }); if (L.length > 1) E.line(L, hue[c], 4); else E.dot(L[0], 3, hue[c]); } };
      const tell = () => { $('turnsOut').textContent = n; const all = n * (mirror === 'yes' ? 2 : 1); $('tell15').textContent = `The group has ${all} ${all === 1 ? 'move: doing nothing' : 'moves'}. You drew ${S.length} ${S.length === 1 ? 'stroke' : 'strokes'}, and you see ${S.length * all}.`; [...$('mirror15').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === mirror)); draw(); };
      const C = $('star15'); C.onpointerdown = e => { C.setPointerCapture?.(e.pointerId); now = { c: S.length % 3, p: [E.at(e)] }; draw(); }; C.onpointermove = e => { if (now) { now.p.push(E.at(e)); draw(); } }; C.onpointerup = C.onpointercancel = () => { if (now) S.push(now); if (S.length > 60) S.shift(); now = null; tell(); };
      $('turns15').oninput = e => { n = +e.target.value; tell(); }; $('mirror15').onclick = e => { const b = e.target.closest('button'); if (b) { mirror = b.dataset.k; tell(); } };
      $('wipe15').onclick = () => { S = []; tell(); };
      $('spin15').onclick = () => { cancelAnimationFrame(raf); const t0 = performance.now(), end = TAU / n; const tick = t => { if (!$('star15')) return; const u = within((t - t0) / 1400, 0, 1); a = u < 1 ? end * u * u * (3 - 2 * u) : 0; draw(); if (u < 1) raf = requestAnimationFrame(tick); else $('tell15').textContent = n === 1 ? 'A full turn. That always fits.' : `Turned by ${n2(360 / n, 0)}°. Did anything change?`; }; raf = requestAnimationFrame(tick); };
      tell(); return () => { if ($('star15')) draw(); };
    } },
  builder: {
    inputs: { x: { name: 'Bag', cls: 'q', about: 'Three numbers in no special order.', get: s => s.ps }, w: { name: 'Weights', cls: 'k', about: 'One weight for each place.', get: s => s.um }, R: { name: 'Turn', cls: 'k', about: 'A matrix that turns an arrow.', get: s => s.Q }, v: { name: 'Arrow', cls: 'q', about: 'An arrow with two numbers.', get: s => s.ar }, c: { name: 'Twice', cls: 'v', about: 'A layer that makes every arrow twice as long.', get: s => s.two } },
    vary: ['ps', 'um', 'Q', 'ar', 'two'], blocks: ['square', 'sum', 'dot', 'matmul', 'scale', 'length', 'sub', 'max'],
    tasks: [
      { name: 'Read a bag', say: 'Square every number of the bag, then add up. The order must not matter.', goal: s => s.ps.reduce((a, b) => a + b * b, 0), recipe: { q: ['square', 'x'], a: ['sum', 'q'], o: ['out', 'a'] }, remove: ['a'], done: 'The same rule for each, then a sum. That is DeepSets in two blocks.' },
      { name: 'Turn, then layer', say: 'Turn the arrow, then make it twice as long. Afterwards, try it the other way round: the result is the same.', goal: s => V.scale(s.two, M.mul(s.Q, s.ar)), recipe: { t: ['matmul', 'R', 'v'], l: ['scale', 'c', 't'], o: ['out', 'l'] }, remove: ['l'], done: 'Stretching moves along with turning. This layer is equivariant.' },
      { name: 'Is this a real turn?', say: 'A turn keeps the length. Take the length after the matrix, minus the length before.', goal: s => V.len(M.mul(s.Q, s.ar)) - V.len(s.ar), recipe: { t: ['matmul', 'R', 'v'], a: ['length', 't'], b: ['length', 'v'], d: ['sub', 'a', 'b'], o: ['out', 'd'] }, remove: ['b'], done: 'Zero means: the length stays. It is invariant.' },
    ] },
  code: s => `import numpy as np

# 1. two moves in a row, in both orders
def turn(deg):
    a = np.radians(deg)
    return np.round([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]], 9)
mirror = np.array([[-1, 0], [0, 1]])
T = turn(${pair2(s).a})
print("same in both orders:", np.allclose(mirror @ T, T @ mirror))

# 2. a small window moves along with the picture
x = np.zeros(24); x[2:7] = [0.35, 0.8, 1, 0.55, 0.2]
layer = lambda x: np.convolve(x, [0.8, 0, -0.8], mode="same")
k = ${slide4(s).k}
print("move then layer = layer then move:", np.allclose(layer(np.roll(x, k)), np.roll(layer(x), k)))

# 3. a bag has no order
bag = np.array(${py(BAG5)})
shaken = bag[${py(bag5(s).o)}]
def read(x):
    h = 0
    for v in x:
        h = h / 2 + v
    return h
for name, f in [("add up", np.sum), ("largest", np.max), ("read one by one", read)]:
    print("%-16s %6.3f %6.3f" % (name, f(bag), f(shaken)))

# 4. ask from all sides
mood = lambda a: 0.55 + 0.2*np.sin(a + 0.4) + 0.11*np.sin(2*a + 1.3) + 0.09*np.cos(3*a)
angles = np.linspace(0, 2*np.pi, 121)
k = ${m10(s).k}
score = np.mean([mood(angles + 2*np.pi*i/k) for i in range(k)], axis=0)
print("with %d questions the score swings by %.3f" % (k, np.ptp(score)))`,
  about: '<p>The order of ideas follows the original: symmetry and groups, staying the same and moving along, five kinds of data, one family of networks, and coarser views. The tile, the letter in both orders, the fish, the bag you can shake, the count of lines and weights, asking from all sides, the drawing with a group and the block builder are additions.</p>',
});
}
