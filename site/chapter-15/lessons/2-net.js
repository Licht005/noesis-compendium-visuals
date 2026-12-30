{
// Step 1: seven friends and nine lines. Two lines cross if the ends of each lie on different sides of the other.
const KNOT1 = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [0, 6]], NEAT1 = [[-2.6, 2.4], [-1.6, 4], [-0.9, 2.8], [0.6, 3], [2.4, 3.4], [1.8, 1.7], [0, 0.7]], spots1 = s => s.p1.map(p => [within(p[0], -3.1, 3.1), within(p[1], 0.4, 4.6)]), side1 = (a, b, c) => Math.sign(V.det2(V.sub(b, a), V.sub(c, a))), cross1 = P => { let n = 0; KNOT1.forEach(([a, b], i) => KNOT1.slice(i + 1).forEach(([c, d]) => { if (new Set([a, b, c, d]).size === 4 && side1(P[a], P[b], P[c]) * side1(P[a], P[b], P[d]) < 0 && side1(P[c], P[d], P[a]) * side1(P[c], P[d], P[b]) < 0) n++; })); return n; };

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
  ],
  about: '<p>The topics follow the original: nets and their tables, kinds of nets, degree, ways and importance, the Laplacian, waves of a net and groups. The knot, the table you can click, the walks, the ring with far friends, the heights you can pull, the cut you can move, your own net and the block builder are additions.</p>',
});
}
