{
// Step 1: seven friends and nine lines. Two lines cross if the ends of each lie on different sides of the other.
const KNOT1 = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [0, 6]], NEAT1 = [[-2.6, 2.4], [-1.6, 4], [-0.9, 2.8], [0.6, 3], [2.4, 3.4], [1.8, 1.7], [0, 0.7]], spots1 = s => s.p1.map(p => [within(p[0], -3.1, 3.1), within(p[1], 0.4, 4.6)]), side1 = (a, b, c) => Math.sign(V.det2(V.sub(b, a), V.sub(c, a))), cross1 = P => { let n = 0; KNOT1.forEach(([a, b], i) => KNOT1.slice(i + 1).forEach(([c, d]) => { if (new Set([a, b, c, d]).size === 4 && side1(P[a], P[b], P[c]) * side1(P[a], P[b], P[d]) < 0 && side1(P[c], P[d], P[a]) * side1(P[c], P[d], P[b]) < 0) n++; })); return n; };
// Step 3: walks between two of the seven friends. Entry (i, j) of the table to the power k counts them.
const SEVEN = Net.SEVEN, A7 = Net.table(7, SEVEN.E), F7 = Net.friends(7, SEVEN.E), walks3 = s => { const k = Math.round(within(s.long3, 1, 5)), to = Math.max(0, LETTERS.indexOf(s.to3)) % 7; let W = [[0]]; for (let t = 0; t < k; t++) W = W.flatMap(w => F7[w.at(-1)].map(j => [...w, j])); W = W.filter(w => w.at(-1) === to); return { k, to, W, n: M.power(A7, k)[0][to] }; };
// Step 4: six kinds of nets.
const KIND4 = { both: ['Friends', 'both ways', 'friendships, bonds between atoms'], one: ['Following', 'one way only', 'links on the web, who quotes whom'], weight: ['Roads', 'with a length', 'roads in kilometres, how often two talk'], two: ['Two sides', 'only across', 'people and the films they like'], many: ['Facts', 'several kinds of lines', 'born in, lives in, works at'], group: ['Teams', 'one line joins many', 'papers written by five people'] }, P4 = [[-2, 3.9], [0, 4.2], [2, 3.7], [-2.1, 1.2], [0.1, 0.8], [2.1, 1.3]], E4 = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [4, 5], [2, 5]];
// Step 5: how many steps from one dot of the town to all others.
const TOWN = Net.TOWN, f5 = s => { const a = Math.round(within(s.from5, 0, 21)), D = Net.far(TOWN.n, TOWN.E, a), r = Math.round(within(s.reach5, 0, 9)); return { a, D, r, all: Math.max(...D), got: D.filter(d => d <= r).length }; }, SHADE5 = ['k', 'v', 'q'];
// Step 6: 40 people in a ring know two neighbours on each side. Some lines are added across.
const world6 = Stat.keep(n => { const r = Stat.rng(4), E = Sig.make(40, i => i).flatMap(i => [[i, (i + 1) % 40], [i, (i + 2) % 40]]), X = []; while (X.length < n) { const a = Math.floor(40 * r()), b = Math.floor(40 * r()); if (Math.min((a - b + 40) % 40, (b - a + 40) % 40) > 5) X.push([a, b]); } const D = Sig.make(40, i => Net.far(40, [...E, ...X], i)); return { E, X, mean: D.flat().reduce((a, b) => a + b, 0) / (40 * 39), far: Math.max(...D.flat()) }; }), w6 = s => world6(Math.round(within(s.short6, 0, 20)));
// Step 7: a star on the left, a close group on the right, two more people below, and M in the middle.
const P7 = [[-1.9, 2.9], [-3.1, 2.9], [-2.8, 3.9], [-1.9, 4.3], [-2.8, 1.9], [-1.9, 1.6], [1.4, 2.9], [2, 4], [3.1, 3.8], [3.1, 2.4], [2.1, 1.9], [-0.2, 2.6], [-0.1, 1.5], [0.6, 0.7]], E7 = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 11], ...[6, 7, 8, 9, 10].flatMap((i, k, L) => L.slice(k + 1).map(j => [i, j])), [6, 11], [11, 12], [12, 13]], RANK7 = (() => { const A = Net.table(14, E7); return { count: Net.degrees(A), between: Net.between(14, E7), fame: Net.fame(A) }; })(), r7 = s => { const v = RANK7[s.by7] || RANK7.count, top = Math.max(...v); return { v: v.map(x => x / top), best: v.indexOf(top) }; };
// Step 8: six heights on a net. A and F are held, the others can move.
const P8 = [[-2, -0.6], [-1.1, 1.1], [-0.4, -1.2], [0.5, 0.4], [1.3, -1.1], [2, 0.9]], E8 = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]], h8 = s => [2.4, ...[0, 1, 2, 3].map(i => within(s.free8[i], 0, 2.4)), 0], calm8 = h => { const F = Net.friends(6, E8); return h.map((v, i) => (i % 5 ? Stat.mean(F[i].map(j => h[j])) : v)); }, BEST8 = (() => { let h = [2.4, 1, 1, 1, 1, 0]; for (let i = 0; i < 300; i++) h = calm8(h); return Net.rough(E8, h); })();
// Step 9: the waves of the town.
const WAVES9 = Net.eig(Net.laplace(Net.table(TOWN.n, TOWN.E))), w9 = s => { const k = Math.round(within(s.wave9, 0, 21)), w = WAVES9[k], top = Math.max(...w.vec.map(Math.abs)); return { k, ...w, u: w.vec.map(v => v / top), flips: TOWN.E.filter(([i, j]) => w.vec[i] * w.vec[j] < -1e-9).length }; };
// Step 10: two circles of friends, and lines between them. The computer cuts by the sign of the second wave.
const TWO = Net.CIRCLES, cut10 = Stat.keep(n => { const E = [...TWO.E, ...TWO.cross.slice(0, n)], w = Net.eig(Net.laplace(Net.table(16, E)))[1], G = n ? w.vec.map(v => +(v > 0)) : Net.pieces(16, E), miss = G.filter((g, i) => g !== TWO.side[i]).length, flip = miss > 8; return { E, hold: Math.max(0, w.value), G: flip ? G.map(g => 1 - g) : G, miss: Math.min(miss, 16 - miss) }; }), c10 = s => cut10(Math.round(within(s.cross10, 0, 24)));
// Step 11: a line you can move cuts the dots into left and right.
const E11 = [...TWO.E, ...TWO.cross.slice(0, 4)], g11 = s => { const x = within(s.line11, -3.2, 3.2), c = TWO.P.map(p => +(p[0] > x)); return { x, c, q: Net.groups(16, E11, c), cut: E11.filter(([i, j]) => c[i] !== c[j]).length }; };

Kit.add({
  id: 'net', tab: 'Dots and lines', title: 'A world of dots and lines',
  intro: 'Think of your friends. Who knows whom? You could write a list, but a drawing is better: a dot for each person, a line for each friendship. Roads, web pages, atoms and brain cells fit into the same drawing. It is called a graph, or simply a net.',
  state: { p1: [[-2.5, 1.2], [2.3, 3.8], [0, 4.4], [0.1, 0.6], [-2.4, 3.6], [2.6, 1.6], [-0.5, 2.6]], tab2: [[0, 1, 1, 0, 0, 0], [1, 0, 1, 0, 0, 0], [1, 1, 0, 1, 0, 0], [0, 0, 1, 0, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0]], long3: 2, to3: 'D', kind4: 'both', from5: 0, reach5: 1, short6: 0, by7: 'count', free8: [0.3, 2, 2.2, 0.4], wave9: 5, cross10: 2, line11: -2.4, Ab: [[0, 1, 1], [1, 0, 1], [1, 1, 0]], one: [1, 1, 1], Lb: [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]], xb: [3, 1, 2], st: [1, 0, 0] },
  steps: [
    { name: 'Untangle the net', title: 'The lines count, not the places', ...DESK, hint: 'Drag the dots.',
      text: 'Seven friends, and a line for everyone who knows each other. What a mess! But you may put a dot <b>anywhere</b>. It is still the same net, as long as the same dots are joined. Drag the dots until <b>no two lines cross</b>.',
      draw: s => { const P = spots1(s); return web('w', P, KNOT1, { size: 14, col: cross1(P) ? 'q' : 'k', w: 2.6, names: LETTERS, grab: i => 'p1.' + i }); },
      drag: (s, key, p) => { const i = +key.split('.')[1]; return { p1: s.p1.map((q, k) => (k === i ? [within(p[0], -3.1, 3.1), within(p[1], 0.4, 4.6)] : q)) }; },
      rows: s => [['Dots', 7], ['Lines', 9], ['Crossings', cross1(spots1(s)), { max: 14, col: 'v' }]],
      more: 'In books the dots are called <b>nodes</b> or vertices and the lines <b>edges</b>. Each dot can carry its own numbers, such as age or kind of atom, and so can each line. Not every net can be drawn without crossings: five friends who all know each other cannot.',
      try: { say: 'bring the crossings down to zero.', show: { p1: NEAT1 }, ok: s => cross1(spots1(s)) === 0, won: 'It was this simple net all along.' } },
    { name: 'The net as a table', title: 'Computers prefer tables', mode: 'grid', hint: 'Click a number.',
      text: 'Write a <b>1</b> where two people know each other and a <b>0</b> where they do not. Row A, column C is a 1: Ana knows Cem. Click a number to make or end a friendship. Watch what happens on the <b>other side</b> of the diagonal.',
      table: s => { const T = s.tab2, d = Net.degrees(T); return { w: 8.6, h: 7.2, items: [...sheet('t', T, 1, 1, { tap: true, say: 'friendship', look: (i, j, v) => ({ tone: v ? 'k' : undefined, dim: i === j, tap: i !== j, say: `${LETTERS[i]} and ${LETTERS[j]}: ${v ? 'friends' : 'not friends'}` }) }), ...T.flatMap((_, i) => [note('r' + i, 0, 1 + i, LETTERS[i]), note('c' + i, 1 + i, 0.1, LETTERS[i])]), ...d.map((v, i) => ({ id: 'd' + i, x: 7.5, y: 1 + i, text: n2(v), tone: 'q' })), note('n', 7.2, 0.1, 'friends', { w: 1.6 })] }; },
      tap: (s, c) => ({ tab2: s.tab2.map((r, i) => r.map((v, j) => ((i === c.i && j === c.j) || (i === c.j && j === c.i) ? 1 - v : v))) }),
      rows: s => { const d = Net.degrees(s.tab2); return [['Lines', n2(d.reduce((a, b) => a + b, 0) / 2)], ['Alone', LETTERS.slice(0, 6).filter((_, i) => !d[i]).join(', ') || 'nobody']]; },
      more: 'The table is called the <b>adjacency matrix</b>. Adding up a row gives the number of friends, the <b>degree</b>. Real nets have mostly zeros: with a million people the table would have a million times a million places, so in practice only the list of lines is stored.',
      try: { say: 'give D exactly four friends, and leave nobody alone.', show: { tab2: [[0, 1, 1, 0, 0, 0], [1, 0, 1, 1, 0, 0], [1, 1, 0, 1, 0, 0], [0, 1, 1, 0, 1, 1], [0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0]] }, ok: s => { const d = Net.degrees(s.tab2); return d[3] === 4 && d.every(v => v > 0); }, won: 'Two clicks. The table stays the same when you flip it over its diagonal.' } },
    { name: 'Friends of friends', title: 'Multiply the table by itself', ...DESK,
      text: 'How many ways lead from <b>A</b> to somebody else in exactly <b>two</b> steps? You could follow all lines with a finger. Or you multiply the table by itself: row A, column D of the result <b>is</b> that number. Three times the table counts walks of three steps, and so on.',
      draw: s => { const q = walks3(s), on = new Set(q.W.flatMap(w => w.slice(1).map((j, i) => [Math.min(j, w[i]), Math.max(j, w[i])].join()))); return web('w', SEVEN.P, SEVEN.E, { size: 15, w: 2.4, names: LETTERS, tone: i => (i === 0 ? 'k' : i === q.to ? 'v' : 'q'), bold: SEVEN.E.filter(e => on.has(e.join())) }); },
      rows: s => { const q = walks3(s); return [['Walks', `<b>${q.n}</b>`], ['For example', q.W.length ? q.W[0].map(i => LETTERS[i]).join(' ') : 'none']]; },
      more: 'A walk may go back and use the same line again. That is why there are two walks from A back to A in two steps: once by B, once by C. The first k with a number above zero is the <b>distance</b>.',
      controls: [{ key: 'long3', label: 'Steps', min: 1, max: 5, step: 1 }, { type: 'choice', key: 'to3', label: 'From A to', options: LETTERS.slice(0, 7).map(l => [l, l]) }],
      try: { say: 'reach G, with as few steps as possible.', show: { to3: 'G', long3: 4 }, ok: s => { const q = walks3(s); return q.to === 6 && q.k === 4 && q.n > 0; }, won: 'Four steps, and there is exactly one way.' } },
    { name: 'Six kinds of nets', title: 'What does your line mean?', ...DESK,
      text: 'A friendship goes both ways. But you can follow a star who does <b>not</b> follow you. A road has a <b>length</b>. A film fan is joined to films, never to another fan. Choose a kind, and think of an example from your own day.',
      draw: s => { const k = KIND4[s.kind4] ? s.kind4 : 'both', cut = ([a, b]) => { const d = V.sub(P4[b], P4[a]), u = V.scale(0.27 / V.len(d), d); return [V.add(P4[a], u), V.sub(P4[b], u)]; }, E = k === 'two' ? [[0, 3], [0, 4], [1, 4], [2, 4], [2, 5]] : E4, two = i => (k === 'two' && i > 2 ? 'k' : 'q');
        return k === 'group' ? [area('g1', [[-2.6, 4.5], [2.6, 4.5], [2.6, 3.3], [-2.6, 3.3]], 'k', { alpha: 1 }), area('g2', [[-2.7, 1.8], [0.6, 1.6], [0.6, 0.3], [-2.7, 0.5]], 'v', { alpha: 1 }), area('g3', [[1.5, 4.4], [2.7, 4.4], [2.7, 0.7], [1.5, 0.7]], 'q', { alpha: 1 }), ...web('w', P4, [], { size: 13 })] : [...(k === 'one' ? E.map((e, i) => arrow('a' + i, ...cut(e), 'soft', '', { w: 3 })) : []), ...(k === 'many' ? E.map((e, i) => segs('m' + i, [P4[e[0]], P4[e[1]]], ['k', 'v', 'q'][i % 3], { w: 4, alpha: 0.8 })) : []), ...web('w', P4, k === 'one' || k === 'many' ? [] : E, { size: 13, w: 2.6, tone: two }), ...(k === 'weight' ? E.map(([a, b], i) => tag('n' + i, (P4[a][0] + P4[b][0]) / 2 + 0.22, (P4[a][1] + P4[b][1]) / 2 + 0.2, String([12, 7, 30, 21, 9, 15, 4][i]), { col: 'k', size: 15 })) : [])]; },
      rows: s => { const k = KIND4[s.kind4] || KIND4.both; return [['Lines', `<b>${k[1]}</b>`], ['Examples', k[2]]]; },
      more: 'In the table you see the kind at once. Both ways: it is the same on both sides of the diagonal. With lengths: other numbers in place of the 1. Two sides: two empty blocks. Several kinds of lines need several tables, one for each kind. A line that joins more than two dots is called a <b>hyperedge</b>.',
      controls: [{ type: 'choice', key: 'kind4', label: 'Kind', options: Object.entries(KIND4).map(([k, v]) => [k, v[0]]) }],
      try: { say: 'a shop wants to suggest films. Which kind of net does it keep?', show: { kind4: 'two' }, ok: s => s.kind4 === 'two', won: 'People on one side, films on the other. A suggestion is a line that is still missing.' } },
    { name: 'The shortest way', title: 'Spread like water', ...DESK,
      text: 'How far is it from the ringed dot to all others? Spread like water: first all neighbours, then <b>their</b> neighbours, and so on. The step in which the water reaches a dot is its <b>distance</b>. Some starting places are better than others. Move the start.',
      draw: s => { const q = f5(s); return [...web('w', TOWN.P, TOWN.E, { size: 11, tone: i => (q.D[i] <= q.r ? SHADE5[q.D[i] % 3] : 'soft'), bold: [] }), ...TOWN.P.map((p, i) => tag('n' + i, p[0], p[1], q.D[i] <= q.r ? String(q.D[i]) : '', { col: 'card', size: 13 })), dots('s', [TOWN.P[q.a]], 'ink', { size: 17, hollow: true })]; },
      rows: s => { const q = f5(s); return [['Reached', q.got, { max: 22, col: 'k' }], ['Furthest dot is', `${q.all} steps away`]]; },
      more: 'If lines have lengths, the water runs at one speed and long lines take longer. That is <b>Dijkstra\'s</b> method, which plans the way in your phone. The largest distance in the whole net is its <b>diameter</b>. If some dots stay dry forever, the net has several <b>pieces</b>.',
      controls: [{ key: 'reach5', label: 'Steps', min: 0, max: 9, step: 1 }, { key: 'from5', label: 'Start at dot', min: 0, max: 21, step: 1, show: x => String(Math.round(x) + 1) }], sweep: { key: 'reach5', path: [0, 9], ms: 5000, whole: true },
      try: { say: 'find a start from which 5 steps reach everybody.', show: { from5: 10, reach5: 5 }, ok: s => { const q = f5(s); return q.r <= 5 && q.got === 22; }, won: 'In the middle everything is near.' } },
    { name: 'Six handshakes', title: 'Why the world is small', ...DESK,
      text: 'Forty people stand in a ring, and each knows only the <b>two next</b> on each side. News needs a long time to the other side. Now a few people get to know somebody <b>far away</b> (orange). Watch how fast the distances fall.',
      draw: s => { const q = w6(s), P = round(40, 1.95); return [...web('w', P, q.E, { size: 5.5, w: 1.3 }), segs('x', q.X.length ? q.X.flatMap(([a, b]) => [P[a], P[b]]) : [P[0], P[0]], 'k', { w: 3 })]; },
      rows: s => { const q = w6(s); return [['On average', q.mean, { max: 6, col: 'q' }], ['At most', `${q.far} steps`]]; }, worked: 'Steps between two people.',
      more: 'Real friendships look like this: many near ones and a few far ones. So any two people are often only a handful of steps apart, "six degrees of separation". In many nets there are also a few dots with a huge number of lines. They are called <b>hubs</b>, like large airports.',
      controls: [{ key: 'short6', label: 'Far friendships', min: 0, max: 20, step: 1 }], sweep: { key: 'short6', path: [0, 20], ms: 5000, whole: true },
      try: { say: 'bring the average down to 3.1, with at most 12 far friendships.', show: { short6: 11 }, ok: s => s.short6 <= 12.4 && w6(s).mean <= 3.1, won: 'A dozen lines on top of eighty, and two steps less for everybody.' } },
    { name: 'Who is important?', title: 'It depends on what you ask', ...DESK,
      text: 'Who matters most in this group? The one with the <b>most friends</b>? The one with <b>important friends</b>? Or somebody quiet in the middle, through whom <b>every message</b> has to pass? Three questions, three answers. The bigger the dot, the more important.',
      draw: s => { const q = r7(s); return web('w', P7, E7, { size: i => 7 + 14 * q.v[i], w: 2.4, tone: i => (i === q.best ? 'k' : 'q') }); },
      rows: s => { const q = r7(s); return [['Winner has', `${RANK7.count[q.best]} friends`], ['Messages through it', n2(RANK7.between[q.best], 1)]]; }, worked: 'The second row counts pairs of others whose shortest way leads through the winner.',
      more: 'The three measures are called <b>degree</b>, <b>eigenvector</b> and <b>betweenness</b> centrality. The second one goes round in circles: my value is the sum of my friends\' values. Start with ones, add up again and again, and it settles. Google\'s <b>PageRank</b> works like this for web pages with links that point one way.',
      controls: [{ type: 'choice', key: 'by7', label: 'Important means', options: [['count', 'Many friends'], ['fame', 'Important friends'], ['between', 'In between']] }],
      try: { say: 'find the measure by which the quiet dot in the middle, with only three friends, wins.', show: { by7: 'between' }, ok: s => { return r7(s).best === 11; }, won: 'Take it away, and the groups never hear from each other again.' } },
    { name: 'Calm or wild', title: 'How much do neighbours differ?', mode: '3d', r: 3.1, c: [0, 0, 0.7], names: [], cam: { yaw: 0.4, pitch: 0.5 }, hint: 'Drag rings up or down.',
      text: 'Now every dot has a <b>number</b>, shown as its height. Think of the temperature in six rooms. For each line, take the difference, square it, and add everything up. This tells how <b>rough</b> the numbers are. One room is held hot and one cold. Calm down the others.',
      draw: s => { const h = h8(s), T = P8.map((p, i) => [...p, h[i]]); return [segs('f', E8.flatMap(([a, b]) => [P8[a], P8[b]]), 'soft', { w: 1.4, alpha: 0.5 }), segs('p', P8.flatMap((p, i) => [p, T[i]]), 'soft', { w: 1.6, alpha: 0.6 }), segs('l', E8.flatMap(([a, b]) => [T[a], T[b]]), 'k', { w: 4 }), ...T.map((p, i) => dots('d' + i, [p], i % 5 ? 'q' : 'ink', { size: 9, ...(i % 5 ? { grab: 'free8.' + (i - 1) } : {}) }))]; },
      drag: (s, key, p) => { const i = +key.split('.')[1]; return { free8: s.free8.map((v, k) => (k === i ? +within(p[2], 0, 2.4).toFixed(2) : v)) }; },
      rows: s => [['Roughness', Net.rough(E8, h8(s)), { max: 20, col: 'v' }], ['Least possible', n2(BEST8)]],
      more: 'The sum can be written as <i>xᵀLx</i>. L is the <b>graph Laplacian</b>: the number of friends on the diagonal, and −1 for every line. It is zero only if all numbers in a piece are the same. The button shows a nice fact: if every free dot again and again takes the <b>average</b> of its neighbours, the net finds the calmest state by itself.',
      controls: [{ type: 'button', label: 'Everyone takes the average of the neighbours', run: s => ({ free8: calm8(h8(s)).slice(1, 5).map(v => +v.toFixed(3)) }) }],
      try: { say: 'bring the roughness below 4.5.', show: { free8: [1.4, 1.4, 1, 0.7] }, ok: s => Net.rough(E8, h8(s)) < 4.5, won: 'Every dot lies between its neighbours. Remember the button. It comes back as a neural network.' } },
    { name: 'The waves of a net', title: 'Pluck it like a string', ...DESK,
      text: 'A guitar string has a low tone and higher ones. A net has <b>waves</b> too. Blue is up, orange is down. In a low wave neighbours nearly agree, and large areas have one colour. In a high wave the colour jumps from dot to dot. Go through them all.',
      draw: s => { const q = w9(s); return web('w', TOWN.P, TOWN.E, { size: i => 4 + 11 * Math.abs(q.u[i]), tone: i => (q.u[i] < 0 ? 'k' : 'q') }); },
      rows: s => { const q = w9(s); return [['Roughness', q.value, { max: 9, col: 'v' }], ['Lines with a change', `${q.flips} of ${TOWN.E.length}`]]; },
      more: 'The waves are the <b>eigenvectors</b> of the Laplacian, from <a href="../chapter-02/#decompositions">chapter 2</a>, and the roughness of each is its eigenvalue. Any numbers on the net are a sum of such waves. This is the <b>Fourier transform</b> of <a href="../chapter-09/#fourier">chapter 9</a>, for nets. If you turn high waves down, you smooth the numbers. The first networks for graphs learned such filters.',
      controls: [{ key: 'wave9', label: 'Wave', min: 0, max: 21, step: 1, show: x => String(Math.round(x) + 1) }], sweep: { key: 'wave9', path: [0, 21], ms: 9000, whole: true },
      try: { say: 'find the lowest wave that is not simply flat.', show: { wave9: 1 }, ok: s => w9(s).k === 1, won: 'It splits the town into two halves. The next step uses exactly that.' } },
    { name: 'Find the two groups', title: 'Cut where it is thin', ...DESK,
      text: 'Two circles of friends, and a few people who know somebody on the other side. The computer does not know who belongs where. It takes the <b>second wave</b> and colours the dots by its sign. Add lines between the circles. When does it get <b>confused</b>?',
      draw: s => { const q = c10(s); return [...web('w', TWO.P, q.E, { size: 12, w: 2, tone: i => (q.G[i] ? 'k' : 'q') }), dots('x', TWO.P.filter((_, i) => q.G[i] !== TWO.side[i]).concat([[9, 9]]), 'v', { size: 18, hollow: true })]; },
      rows: s => { const q = c10(s); return [['Holds together', q.hold, { max: 4, col: 'k' }], ['In the wrong group', `<b>${q.miss}</b> of 16`]]; }, worked: 'The first number is the roughness of the second wave. Zero means: two separate pieces.',
      more: 'This is <b>spectral clustering</b>. For more than two groups you take a few waves as coordinates and run k-means from <a href="../chapter-06/#classical">chapter 6</a>. The number in the first row is called the <b>Fiedler value</b>.',
      controls: [{ key: 'cross10', label: 'Lines between the circles', min: 0, max: 24, step: 1 }], sweep: { key: 'cross10', path: [0, 12], ms: 5000, whole: true },
      try: { say: 'add lines until at least four dots land in the wrong group.', show: { cross10: 24 }, ok: s => c10(s).miss >= 4, won: 'With so many lines there are hardly two circles left. The mistake is an honest one.' } },
    { name: 'Is this a real group?', title: 'Better than chance?', extra: true, ...DESK, hint: 'Drag the line.',
      text: 'You can always cut a net into two parts. But is the cut <b>good</b>? Count the lines inside the parts. Then ask how many there would be if the same people had made friends <b>by chance</b>. The difference is the score. Move the line.',
      draw: s => { const q = g11(s); return [...web('w', TWO.P, E11, { size: 12, tone: i => (q.c[i] ? 'k' : 'q') }), path('l', [[q.x, 0.7], [q.x, 4.3]], 'ink', { w: 2.4, dash: [7, 6] }), dots('g', [[q.x, 4.3]], 'ink', { size: 7, grab: 'line11' })]; },
      rows: s => { const q = g11(s); return [['Score', q.q, { max: 0.5, col: 'k', both: true }], ['Lines cut', `${q.cut} of ${E11.length}`]]; },
      more: 'The score is called <b>modularity</b>. It is 0 if everybody is in one group. Programs that find groups in large nets, such as Louvain and Leiden, move single dots from group to group as long as this score rises.',
      controls: [{ key: 'line11', label: 'Place of the line', min: -3.2, max: 3.2, step: 0.1 }], sweep: { key: 'line11', path: [-3.2, 3.2], ms: 5000 },
      try: { say: 'find the cut with the best score.', show: { line11: 0 }, ok: s => { const q = g11(s); return q.q >= Net.groups(16, E11, TWO.side) - 1e-9; }, won: 'Many lines inside, few across. That is what makes a group.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Draw your own net</h2><p><b>Tap</b> an empty place for a new dot. <b>Pull</b> from one dot to another for a line, and pull again to take it away. Try your family, your bus lines or your class. Then let the computer colour it.</p><div class="pick"><span>Show me</span><div id="show15"><button data-k="far">Distances</button><button data-k="between">Who is in between</button><button data-k="cut">Two groups</button></div></div><div class="row pair"><span>Dots and lines</span><span class="n" id="size15"></span></div><div class="row pair"><span>Pieces</span><span class="n" id="parts15"></span></div><div class="row pair"><span id="what15"></span><span class="n" id="found15"></span></div><p id="note15" aria-live="polite"></p><p><button id="undo15" class="quiet">Undo</button> <button id="empty15" class="quiet">Start empty</button></p></div>
      <canvas id="net15" style="aspect-ratio:1.1;touch-action:none;background:var(--card);border:1px solid var(--line)" role="img" aria-label="Your own net"></canvas></div>`,
    mount() {
      const E = easel($('net15')), C = $('net15'), START = { P: [[0.15, 0.3], [0.2, 0.62], [0.36, 0.42], [0.62, 0.45], [0.82, 0.28], [0.85, 0.64]], E: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5]] }; let N = Kit.copy(START), past = [], mode = 'far', home = 0, pull = null, note = 'The ringed dot is the start. Tap another dot to start there.';
      const look = () => { const n = N.P.length; if (!n) return { v: [], text: ['', 'nothing yet'] }; home = Math.min(home, n - 1); if (mode === 'far') { const D = Net.far(n, N.E, home), m = Math.max(...D.filter(d => d < Infinity)); return { v: D.map(d => (d === Infinity ? null : 1 - d / Math.max(1, m))), names: D.map(d => (d === Infinity ? '?' : String(d))), text: ['Furthest', `${m} ${m === 1 ? 'step' : 'steps'}`] }; } if (mode === 'between') { const b = Net.between(n, N.E), m = Math.max(...b); return { v: b.map(x => (m ? x / m : 0)), names: b.map(x => n2(x, 0)), text: ['Most in between', m ? `dot ${b.indexOf(m) + 1}` : 'nobody'] }; } const G = Net.pieces(n, N.E); if (Math.max(...G) > 0) return { v: G.map(g => +(g > 0)), text: ['Two groups', 'already in pieces'] }; if (n < 3) return { v: N.P.map(() => 0), text: ['Two groups', 'too few dots'] }; const w = Net.eig(Net.laplace(Net.table(n, N.E)))[1].vec, g = w.map(x => +(x > 0)); return { v: g, text: ['Groups of', `${g.filter(x => !x).length} and ${g.filter(x => x).length}`] }; };
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const q = look(), at = p => [p[0] * w, p[1] * h], [cq, ck, cs, cc, ci] = ['q', 'k', 'soft', 'card', 'ink'].map(E.hue); for (const [a, b] of N.E) E.line([at(N.P[a]), at(N.P[b])], cs, 2.5); if (pull?.from >= 0 && pull.far) E.line([at(N.P[pull.from]), at(pull.to)], ck, 3, [6, 6]); N.P.forEach((p, i) => { const x = at(p), v = q.v[i]; E.dot(x, 15, v === null ? cs : cq); if (v) { E.c.globalAlpha = v; E.dot(x, 15, ck); E.c.globalAlpha = 1; } if (mode === 'far' && i === home) { E.c.beginPath(); E.c.arc(...x, 20, 0, 7); E.c.strokeStyle = ci; E.c.lineWidth = 2.5; E.c.stroke(); } if (q.names) E.text(q.names[i], x[0], x[1] + 1, cc, 'center'); }); };
      const tell = () => { const n = N.P.length, q = look(), k = n ? Math.max(...Net.pieces(n, N.E)) + 1 : 0; $('size15').textContent = `${n} and ${N.E.length}`; $('parts15').textContent = k; $('what15').textContent = q.text[0]; $('found15').textContent = q.text[1]; $('note15').textContent = note; [...$('show15').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === mode)); $('undo15').disabled = !past.length; draw(); };
      const hit = p => { const w = C.clientWidth, h = C.clientHeight; let best = -1, low = 26; N.P.forEach((q, i) => { const d = Math.hypot((p[0] - q[0]) * w, (p[1] - q[1]) * h); if (d < low) { low = d; best = i; } }); return best; }, change = f => { past.push(Kit.copy(N)); if (past.length > 50) past.shift(); f(); };
      C.onpointerdown = e => { C.setPointerCapture?.(e.pointerId); const p = E.at(e); pull = { from: hit(p), at: p, to: p }; };
      C.onpointermove = e => { if (!pull) return; pull.to = E.at(e); if (Math.hypot((pull.to[0] - pull.at[0]) * C.clientWidth, (pull.to[1] - pull.at[1]) * C.clientHeight) > 14) pull.far = true; draw(); };
      C.onpointercancel = () => { pull = null; draw(); };
      C.onpointerup = () => { const u = pull; pull = null; if (!u) return; const to = hit(u.to); if (u.from < 0) { if (N.P.length >= 24) note = 'That is enough dots for one drawing.'; else if (!u.far) { change(() => N.P.push(u.at.map(v => within(v, 0.05, 0.95)))); note = 'A new dot. Pull a line to it from another one.'; } } else if (!u.far) { home = u.from; mode = 'far'; note = 'Distances from the ringed dot.'; } else if (to >= 0 && to !== u.from) { const k = N.E.findIndex(([a, b]) => (a === u.from && b === to) || (a === to && b === u.from)); change(() => (k < 0 ? N.E.push([u.from, to]) : N.E.splice(k, 1))); note = k < 0 ? 'Joined.' : 'Line taken away.'; } else if (to < 0 && u.far) { change(() => { N.P[u.from] = u.to.map(v => within(v, 0.05, 0.95)); }); note = 'Dot moved. The net is still the same.'; } tell(); };
      $('show15').onclick = e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.k; note = { far: 'Tap a dot to measure from there.', between: 'The number says how many shortest ways between others lead through a dot.', cut: 'Coloured by the second wave of your net.' }[mode]; tell(); } };
      $('undo15').onclick = () => { if (past.length) { N = past.pop(); note = 'One step back.'; tell(); } }; $('empty15').onclick = () => { change(() => { N = { P: [], E: [] }; }); note = 'Tap anywhere.'; tell(); };
      tell(); return () => { if ($('net15')) draw(); };
    } },
  builder: {
    inputs: { A: { name: 'Net', cls: 'q', about: 'The table of a net with three dots: 1 for a line.', get: s => s.Ab }, e: { name: 'Ones', cls: 'k', about: 'The number 1 for every dot.', get: s => s.one }, L: { name: 'Laplacian', cls: 'v', about: 'Friends on the diagonal, minus 1 for every line.', get: s => s.Lb }, x: { name: 'Heights', cls: 'k', about: 'One number for every dot.', get: s => s.xb }, s: { name: 'Start', cls: 'k', about: 'A 1 where you stand, 0 elsewhere.', get: s => s.st } },
    vary: ['Ab', 'one', 'Lb', 'xb', 'st'], blocks: ['matmul', 'dot', 'sum', 'add', 'sub', 'transpose'],
    tasks: [
      { name: 'Count friends', say: 'Multiply the net by a list of ones. Every row adds up to the number of friends.', goal: s => M.mul(s.Ab, s.one), recipe: { m: ['matmul', 'A', 'e'], o: ['out', 'm'] }, remove: ['m'], done: 'In a triangle everybody has two friends.' },
      { name: 'Walk two steps', say: 'Multiply the net by itself, and then the result by the start.', goal: s => M.mul(s.Ab, M.mul(s.Ab, s.st)), recipe: { p: ['matmul', 'A', 'A'], q: ['matmul', 'p', 's'], o: ['out', 'q'] }, remove: ['q'], done: 'Each number counts the ways to arrive there in two steps.' },
      { name: 'How rough?', say: 'Multiply the Laplacian by the heights, then take the dot product with the heights.', goal: s => V.dot(s.xb, M.mul(s.Lb, s.xb)), recipe: { m: ['matmul', 'L', 'x'], d: ['dot', 'x', 'm'], o: ['out', 'd'] }, remove: ['d'], done: 'The squares of all differences along the lines: 4 + 1 + 1.' },
    ] },
  code: s => `import numpy as np

# 1. the table of a net
lines = ${py(SEVEN.E)}
A = np.zeros((7, 7), int)
for i, j in lines:
    A[i, j] = A[j, i] = 1
print("friends:", A.sum(1))

# 2. walks of k steps
k, to = ${walks3(s).k}, ${walks3(s).to}
print("walks from A to dot %d in %d steps: %d" % (to, k, np.linalg.matrix_power(A, k)[0, to]))

# 3. spread like water
def distances(A, start):
    far, now, d = np.full(len(A), -1), [start], 0
    while now:
        for i in now:
            far[i] = d
        now = sorted({j for i in now for j in np.flatnonzero(A[i]) if far[j] < 0})
        d += 1
    return far
print("steps from A:", distances(A, 0))

# 4. how rough are numbers on a net?
E = ${py(E8)}
h = np.array(${py(h8(s).map(v => +v.toFixed(3)))})
W = np.zeros((6, 6))
for i, j in E:
    W[i, j] = W[j, i] = 1
L = np.diag(W.sum(1)) - W
print("roughness: %.3f = %.3f" % (h @ L @ h, sum((h[i] - h[j]) ** 2 for i, j in E)))

# 5. cut a net in two with its second wave
E = ${py(c10(s).E)}
W = np.zeros((16, 16))
for i, j in E:
    W[i, j] = W[j, i] = 1
values, waves = np.linalg.eigh(np.diag(W.sum(1)) - W)
print("holds together: %.3f" % abs(values[1]))
print("group:", (waves[:, 1] > 0).astype(int))`,
  about: '<p>The topics follow the original: nets and their tables, kinds of nets, degree, ways and importance, the Laplacian, waves of a net and groups. The knot, the table you can click, the walks, the ring with far friends, the heights you can pull, the cut you can move, your own net and the block builder are additions.</p>',
});
}
