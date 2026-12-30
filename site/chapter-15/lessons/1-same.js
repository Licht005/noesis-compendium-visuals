{
// Step 1: a shape with n equal corners, turned and perhaps mirrored. It hides the move if it covers its old outline.
const corners1 = s => { const n = Math.round(within(s.sides, 3, 8)), a = Math.round(within(s.turn1, 0, 360)), one = 360 / n, rest = ((a % one) + one) % one; return { n, a, one, hides: Math.min(rest, one - rest) < 0.01 }; };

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
  ],
  about: '<p>The order of ideas follows the original: symmetry and groups, staying the same and moving along, five kinds of data, one family of networks, and coarser views. The tile, the letter in both orders, the fish, the bag you can shake, the count of lines and weights, asking from all sides, the drawing with a group and the block builder are additions.</p>',
});
}
