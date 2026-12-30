{
// Step 1: five thermometers around a dot. One of them is broken.
const TEMP1 = [20, 21, 19, 20, 45], w1 = s => { const t = within(s.trust1, 0, 1), sum = 4 + t; return { t, sum, now: (80 + 45 * t) / sum }; };
// Step 2: everybody has an arrow that says what it likes. The score of a neighbour is the dot product, sharpened and turned into shares.
const LIKES2 = [[0.9, 0.7], [-0.8, 0.9], [1.1, -0.5], [-0.6, -0.9]], a2 = s => { const h = [within(s.ask2[0], -1.6, 1.6), within(s.ask2[1], -1.6, 1.6)], k = within(s.sharp2, 0, 6), z = LIKES2.map(n => V.dot(h, n)); return { h, z, p: Learn.softmax(z.map(v => k * v)) }; };
// Step 3: six neighbours as points: topic from left to right, age from bottom to top. Each head has an arrow of its own.
const PLACES3 = [[-2, 3.7], [0.3, 4], [2, 3.2], [1.7, 1.2], [-0.4, 0.9], [-2.2, 1.7]], MID3 = [0, 2.4], heads3 = s => { const one = h => Learn.softmax(PLACES3.map(p => 1.1 * V.dot(V.sub([within(h[0], -2.6, 2.6), within(h[1], 0.3, 4.5)], MID3), V.sub(p, MID3)))), a = one(s.head1), b = one(s.head2); return { a, b, both: a.map((v, i) => (v + b[i]) / 2) }; };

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
    { name: 'Score and share', title: 'Who fits my question?', ...DESK, hint: 'Drag the pink tip.',
      text: 'Each dot has an arrow that says what it is about. Yours is <b>pink</b>. The better a neighbour\'s arrow points your way, the higher its <b>score</b>. Then <b>softmax</b> turns the scores into shares that add up to 100%. The sharper it is, the more the winner takes. Turn your arrow.',
      draw: s => { const q = a2(s), C = [0, 2.5], at = v => V.add(C, V.scale(1.25, v)); return [...LIKES2.map((n, i) => arrow('n' + i, C, at(n), 'q', `${LETTERS[i]} ${pct(q.p[i], 0)}`, { w: 2 + 9 * q.p[i], alpha: 0.35 + 0.65 * q.p[i] })), arrow('h', C, at(q.h), 'v', 'me', { w: 4, grab: 'ask2' })]; },
      drag: (s, key, p) => ({ ask2: [p[0] / 1.25, (p[1] - 2.5) / 1.25].map(v => +within(v, -1.6, 1.6).toFixed(2)) }),
      rows: s => { const q = a2(s); return q.p.map((v, i) => [`${LETTERS[i]}, score ${n2(q.z[i], 1)}`, v * 100, { max: 100, col: 'q' }]); }, worked: 'Shares in percent.',
      more: 'Here the score is a dot product, as in a transformer. The first graph attention network, <b>GAT</b>, uses a tiny network instead: it puts both arrows into one list, multiplies by learned weights and bends the result. In both cases a dot only looks at its <b>own neighbours</b>, so the work grows with the number of lines.',
      controls: [{ key: 'sharp2', label: 'Sharpness', min: 0, max: 6, step: 0.5 }], sweep: { key: 'sharp2', path: [0, 6], ms: 4000 },
      try: { say: 'give D at least 90% of your attention.', show: { ask2: [-0.9, -1.2], sharp2: 4 }, ok: s => a2(s).p[3] >= 0.9, won: 'You turned towards D, and D got your ear.' } },
    { name: 'Two pairs of ears', title: 'Listen for two things at once', ...DESK, hint: 'Drag the two ringed dots.',
      text: 'One question is often not enough. So use several <b>heads</b>. Each head has its own question and its own shares. Pull the <b>orange</b> and the <b>pink</b> head in different directions. Their lines show whom each one hears. At the end the answers are put side by side.',
      draw: s => { const q = heads3(s), c = h => [within(h[0], -2.6, 2.6), within(h[1], 0.3, 4.5)], off = 0.09; return [...PLACES3.flatMap((p, i) => { const d = V.unit(V.sub(p, MID3)), n = [-d[1] * off, d[0] * off]; return [segs('a' + i, [V.add(MID3, n), V.add(p, n)], 'k', { w: 0.6 + 12 * q.a[i], alpha: 0.75 }), segs('b' + i, [V.sub(MID3, n), V.sub(p, n)], 'v', { w: 0.6 + 12 * q.b[i], alpha: 0.75 })]; }), ...PLACES3.flatMap((p, i) => [dots('d' + i, [p], 'q', { size: 15 }), tag('t' + i, p[0], p[1], LETTERS[i], { col: 'card', size: 15 })]), dots('c', [MID3], 'ink', { size: 15 }), dots('h1', [c(s.head1)], 'k', { size: 8, grab: 'head1' }), dots('h2', [c(s.head2)], 'v', { size: 8, grab: 'head2' })]; },
      drag: (s, key, p) => ({ [key]: [within(p[0], -2.6, 2.6), within(p[1], 0.3, 4.5)].map(v => +v.toFixed(2)) }),
      rows: s => { const q = heads3(s), top = p => { const m = Math.max(...p); return `${LETTERS[p.indexOf(m)]}, ${pct(m, 0)}`; }; return [['Orange hears most', top(q.a)], ['Pink hears most', top(q.b)]]; },
      more: 'In the middle layers the results of the heads are written one after the other, in the last layer they are averaged. If two heads ask the same question, one of them is wasted. In training they start at random and usually find different things to look for.',
      try: { say: 'let orange hear mostly A and pink mostly D, each with 60% or more.', show: { head1: [-1.6, 3.4], head2: [1.4, 1.4] }, ok: s => { const q = heads3(s); return q.a[0] >= 0.6 && q.b[3] >= 0.6; }, won: 'Two opinions in one round.' } },
  ],
  about: '<p>The topics follow the original: weights that depend on what is said, several heads, the repaired version, attention between all dots, distances and addresses, nets that are too big or change over time, and nets of facts. The thermometer, the two ears you can drag, the chain, the heap, the walk home, the thief, the question about the baker, the ring of thieves and the block builder are additions.</p>',
});
}
