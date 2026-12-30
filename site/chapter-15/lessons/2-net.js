{
// Step 1: seven friends and nine lines. Two lines cross if the ends of each lie on different sides of the other.
const KNOT1 = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [0, 6]], NEAT1 = [[-2.6, 2.4], [-1.6, 4], [-0.9, 2.8], [0.6, 3], [2.4, 3.4], [1.8, 1.7], [0, 0.7]], spots1 = s => s.p1.map(p => [within(p[0], -3.1, 3.1), within(p[1], 0.4, 4.6)]), side1 = (a, b, c) => Math.sign(V.det2(V.sub(b, a), V.sub(c, a))), cross1 = P => { let n = 0; KNOT1.forEach(([a, b], i) => KNOT1.slice(i + 1).forEach(([c, d]) => { if (new Set([a, b, c, d]).size === 4 && side1(P[a], P[b], P[c]) * side1(P[a], P[b], P[d]) < 0 && side1(P[c], P[d], P[a]) * side1(P[c], P[d], P[b]) < 0) n++; })); return n; };
// Step 3: walks between two of the seven friends. Entry (i, j) of the table to the power k counts them.
const SEVEN = Net.SEVEN, A7 = Net.table(7, SEVEN.E), F7 = Net.friends(7, SEVEN.E), walks3 = s => { const k = Math.round(within(s.long3, 1, 5)), to = Math.max(0, LETTERS.indexOf(s.to3)) % 7; let W = [[0]]; for (let t = 0; t < k; t++) W = W.flatMap(w => F7[w.at(-1)].map(j => [...w, j])); W = W.filter(w => w.at(-1) === to); return { k, to, W, n: M.power(A7, k)[0][to] }; };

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
  ],
  about: '<p>The topics follow the original: nets and their tables, kinds of nets, degree, ways and importance, the Laplacian, waves of a net and groups. The knot, the table you can click, the walks, the ring with far friends, the heights you can pull, the cut you can move, your own net and the block builder are additions.</p>',
});
}
