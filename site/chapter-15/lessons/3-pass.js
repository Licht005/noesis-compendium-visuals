{
// Step 1: a dot with four neighbours. First the messages travel, then they are averaged, then the dot mixes the average with its own number.
const AROUND1 = [[-2.3, 3.9], [2.3, 3.9], [2.3, 1], [-2.3, 1]], SAY1 = [8, 2, 6, 4], q1 = s => { const own = within(s.own1, 0, 10), t = within(s.phase1, 0, 3), mean = Stat.mean(SAY1); return { own, t, mean, now: (own + mean) / 2 }; };
// Step 2: news starts at one dot of the town and travels one line per round.
const TOWN = Net.TOWN, news2 = s => { const a = Math.round(within(s.first2, 0, 21)), k = Math.round(within(s.rounds2, 0, 10)), D = Net.far(22, TOWN.E, a); return { a, k, D, got: D.filter(d => d <= k).length }; };

Kit.add({
  id: 'pass', tab: 'Pass it on', title: 'Pass it on',
  intro: 'How does a dot learn something about the net around it? It asks its friends. They have asked theirs. After a few rounds everybody knows a bit about the neighbourhood. This simple game is called message passing, and it is the heart of almost every graph neural network.',
  state: { own1: 9, phase1: 0, first2: 0, rounds2: 1, how3: 'sum', rounds3: 1, first4: 9, row4: 0, train5: 0, ask6: 40, la: 1, lb: 1, ra: 3, rb: 1, pair8: 'easy', rounds8: 0, layers9: 0, keep9: 0, level10: 0, rule10: 'mean', size10: 'one', tip11: [-1.5, 1.9], Sb: [[0.5, 0.5, 0], [0.33, 0.34, 0.33], [0, 0.5, 0.5]], Hb: [[3, 0], [1, 2], [0, 4]], Wb: [[1, -1], [0.5, 1]], hb: [1, 2], nb: [3, -1], mb: [0, 2], hd: [1, 2], rl: [2, 1], tl: [3.5, 2.5] },
  steps: [
    { name: 'One round', title: 'Send, collect, think', ...DESK,
      text: 'Look at the dot in the middle. One round has three parts. <b>Send</b>: every neighbour sends its number along the line. <b>Collect</b>: the dot takes the average of what arrives. <b>Think</b>: it mixes the average with its own number. Move the round forward.',
      draw: s => { const q = q1(s), C = [0, 2.45], t = Math.min(1, q.t), done = q.t >= 2.5; return [segs('l', AROUND1.flatMap(p => [p, C]), 'soft', { w: 2.4 }), ...AROUND1.flatMap((p, i) => [dots('n' + i, [p], 'q', { size: 20 }), tag('v' + i, p[0], p[1], String(SAY1[i]), { col: 'card', size: 18 }), dots('m' + i, [V.mix(p, C, t * 0.78)], 'k', { size: 7, alpha: q.t > 0.02 && q.t < 1.6 ? 1 : 0.01 })]), dots('c', [C], done ? 'v' : 'ink', { size: 27 }), tag('cv', C[0], C[1], n2(done ? q.now : q.own, 1), { col: 'card', size: 20 }), tag('a', 0, 1.75, q.t >= 1.5 ? `average ${n2(q.mean)}` : '', { size: 16, col: 'k' })]; },
      rows: s => { const q = q1(s); return [['Now', q.t < 0.02 ? 'waiting' : q.t < 1 ? '<b>send</b>' : q.t < 2.5 ? '<b>collect</b>' : '<b>think</b>'], ['Its number', n2(q.t >= 2.5 ? q.now : q.own)]]; }, worked: s => { const q = q1(s); return q.t >= 2.5 ? `(${n2(q.own)} + ${n2(q.mean)}) ÷ 2 = <b>${n2(q.now)}</b>` : ''; },
      more: 'All dots do this <b>at the same moment</b> and with the <b>same rule</b>. The average does not depend on the order in which the messages arrive. So you may rename the dots, and the result moves along. In a real network a message is a list of numbers, and the thinking is done by a small learned network.',
      controls: [{ key: 'phase1', label: 'The round', min: 0, max: 3, step: 0.1, show: x => (x < 0.02 ? 'start' : x < 1 ? 'send' : x < 2.5 ? 'collect' : 'think') }, { key: 'own1', label: 'Own number', min: 0, max: 10, step: 1 }], sweep: { key: 'phase1', path: [0, 1, 2, 3], ms: 6000 },
      try: { say: 'let the round end with a number of exactly 4.', show: { own1: 3, phase1: 3 }, ok: s => { const q = q1(s); return q.t >= 2.5 && Math.abs(q.now - 4) < 0.01; }, won: 'Half from itself, half from the friends.' } },
    { name: 'How far does it get?', title: 'One line per round', ...DESK,
      text: 'The ringed dot has news. After one round its friends know it, after two their friends. So a network with <b>three layers</b> sees three lines far, and not one more. Everything beyond does not exist for it. How many layers does this town need?',
      draw: s => { const q = news2(s); return [...web('w', TOWN.P, TOWN.E, { size: 11, w: 2.2, tone: i => (q.D[i] <= q.k ? 'k' : 'soft'), bold: TOWN.E.filter(([a, b]) => Math.max(q.D[a], q.D[b]) <= q.k && q.D[a] !== q.D[b]) }), dots('s', [TOWN.P[q.a]], 'ink', { size: 17, hollow: true })]; },
      rows: s => { const q = news2(s); return [['Know the news', q.got, { max: 22, col: 'k' }]]; },
      more: 'In networks for pictures the visible area also grows from layer to layer, but there it is always a square. Here it has a different shape for every dot. A hub sees a lot after one round, a dot at the end of a street very little.',
      controls: [{ key: 'rounds2', label: 'Rounds', min: 0, max: 10, step: 1 }, { key: 'first2', label: 'News starts at dot', min: 0, max: 21, step: 1, show: x => String(Math.round(x) + 1) }], sweep: { key: 'rounds2', path: [0, 6], ms: 4500, whole: true },
      try: { say: 'let the news start at dot 1 and reach everybody.', show: { first2: 0, rounds2: 10 }, ok: s => { const q = news2(s); return q.a === 0 && q.got === 22; }, won: 'Ten rounds. You will soon see why ten layers are a problem.' } },
  ],
  about: '<p>The topics follow the original: message passing, graph convolution, asking a few friends, what sums and averages can tell apart, over-smoothing, shrinking a net, several kinds of lines and missing lines. The round you can stop, the hub that shouts, the training from two names, the bags, the pairs of nets, the map of capitals, the net you teach with taps and the block builder are additions.</p>',
});
}
