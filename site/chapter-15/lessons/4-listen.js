{
// Step 1: five thermometers around a dot. One of them is broken.
const TEMP1 = [20, 21, 19, 20, 45], w1 = s => { const t = within(s.trust1, 0, 1), sum = 4 + t; return { t, sum, now: (80 + 45 * t) / sum }; };

Kit.add({
  id: 'listen', tab: 'Whom to hear', title: 'Whom should I listen to?',
  intro: 'Until now every friend counted the same. In real life you listen more to some people than to others, and it depends on the question. Now the dots learn to choose. You know the tool already: it is attention, the engine of every transformer.',
  state: { trust1: 1, ask2: [0.4, 1.1], sharp2: 1, head1: [-1, 3], head2: [-0.8, 3.4], net4: 'v1', taste4: 0.6, long5: 8, how5: 'lines', cost6: 0, sort7: 0, flip7: 'no', live8: 5, deep9: 2, fans9: 50, pick9: 30, half10: 50, read11: 1, way11: 'words', sc: [2, 0.5, 1], Hs: [[1, 0, 2], [0, 3, 1]], di: [0, 1, 3], mi: -1, age: [0, 1, 2], ha: -0.7, va: [3, 2, 4] },
  steps: [
    { name: 'The broken thermometer', title: 'Not everybody deserves a vote', ...DESK,
      text: 'Five thermometers hang around you. Four say about 20 degrees, one is broken and says <b>45</b>. If all count the same, the average is wrong for everybody. Give the broken one <b>less weight</b>. The thicker the line, the more it counts.',
      draw: s => { const q = w1(s), P = round(5, 1.75), C = [0, 2.4]; return [...P.map((p, i) => segs('l' + i, [p, C], i === 4 ? 'v' : 'q', { w: 1 + 12 * (i === 4 ? q.t : 1) / q.sum * 2, alpha: 0.65 })), ...P.flatMap((p, i) => [dots('d' + i, [p], i === 4 ? 'v' : 'q', { size: 20 }), tag('t' + i, p[0], p[1], String(TEMP1[i]), { col: 'card', size: 17 })]), dots('c', [C], 'ink', { size: 27 }), tag('ct', C[0], C[1], n2(q.now, 1), { col: 'card', size: 18 })]; },
      rows: s => { const q = w1(s); return [['I think it is', q.now, { max: 30, col: 'k' }], ['The broken one counts', pct(q.t / q.sum)]]; },
      more: 'A graph convolution takes its weights only from the <b>shape</b> of the net: who has how many friends. It cannot notice that a friend talks nonsense. Attention looks at <b>what</b> is said, and chooses the weights from that.',
      controls: [{ key: 'trust1', label: 'Weight of the broken one', min: 0, max: 1, step: 0.05 }], sweep: { key: 'trust1', path: [1, 0.2], ms: 3500 },
      try: { say: 'come within half a degree of 20, without shutting it out completely.', show: { trust1: 0.05 }, ok: s => { const q = w1(s); return q.t > 0 && Math.abs(q.now - 20) <= 0.5; }, won: 'A little weight remains. Perhaps it is only broken today.' } },
  ],
  about: '<p>The topics follow the original: weights that depend on what is said, several heads, the repaired version, attention between all dots, distances and addresses, nets that are too big or change over time, and nets of facts. The thermometer, the two ears you can drag, the chain, the heap, the walk home, the thief, the question about the baker, the ring of thieves and the block builder are additions.</p>',
});
}
