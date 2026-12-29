{
// Step 1: a coin toss that may cost 50.
const LOSE1 = 50, feel1 = s => (Mind.feel(within(s.win, 0, 200)) + Mind.feel(-LOSE1)) / 2;

Kit.add({
  id: 'choose', tab: 'Choosing', title: 'How you choose, and how you read others',
  intro: 'Why is losing a banknote worse than finding one is good? When should you stop thinking and decide? And how do you know what somebody else has in mind, though you cannot look into their head? The last lesson of this chapter is about choices, and about other people.',
  state: { win: 60, chance: 0.05, deal: 'ticket', odd: -3, clear: 0.6, run: 3, clock: 1, careful: 0.6, fav: 7, nights: 3, rocket: 'A', planet: 'left', gold: 'yes', home: [1, 2], ahead: 0.9, wall: 'no', walks: 0, say: 0.95, truth: 0.7, scene: 0, look: 'none', walker: [0, 1.6], said: 'some', ear: 'word', care: 1, keep: 0.6, fresh: 1, w: [0.4, 0.3, 0.2], felt: [2, -1, 1], price: 0.5, moves: [[1, 2, 1], [1, 1, 2], [2, 1, 1]], gifts: [0, 1, 2], told: [0.9, 0.6, 0.2], came: [1, 1, 0] },
  steps: [
    { name: 'Losing hurts', title: 'Would you take this coin toss?', ...DESK, hint: 'Drag the orange dot.',
      text: 'Heads, you win. Tails, you lose <b>50</b>. The curve shows how a change <b>feels</b>. To the left, where you lose, it falls about twice as steeply as it rises to the right. So winning 60 against losing 50 is a good deal on paper, and still most people say no. How large must the prize be?',
      draw: s => { const X = v => -3.3 + (v + 100) / 300 * 6.6, Y = v => 2.75 + v / 130 * 2, w = within(s.win, 0, 200), L = [[-LOSE1, 'q'], [w, 'k']]; return [path('x', [[-3.3, Y(0)], [3.3, Y(0)]], 'soft', { w: 1.3 }), path('y', [[X(0), Y(-130)], [X(0), Y(118)]], 'soft', { w: 1.3 }), path('c', span(-100, 200, 200).map(v => [X(v), Y(Mind.feel(v))]), 'ink', { w: 3 }), ...L.flatMap(([v, c], i) => [segs('s' + i, [[X(v), Y(0)], [X(v), Y(Mind.feel(v))]], c, { w: 5 }), dots('d' + i, [[X(v), Y(Mind.feel(v))]], c, { size: 8, ...(i ? { grab: 'win' } : {}) })]), tag('a', X(-LOSE1), Y(0) + 0.25, 'lose 50', { size: 13 }), tag('b', X(w), Y(0) - 0.28, `win ${n2(w, 0)}`, { size: 13 }), tag('f', X(0) + 0.12, Y(118) + 0.1, 'feels good', { size: 13, align: 'left' }), tag('g', X(0) + 0.12, Y(-130), 'feels bad', { size: 13, align: 'left' })]; },
      rows: s => [['Joy of winning', Mind.feel(within(s.win, 0, 200)), { max: 110, col: 'k' }], ['Pain of losing', -Mind.feel(-LOSE1), { max: 110, col: 'q' }], ['Most people say', feel1(s) > 0 ? '<b>yes</b>' : '<b>no</b>']],
      more: 'This is the heart of <b>prospect theory</b> by Daniel Kahneman and Amos Tversky. The curve: x^0.88 for gains, −2.25 · (−x)^0.88 for losses. Three things matter. We feel <b>changes</b>, not totals. The next 100 counts less than the first. And losses weigh more. How much more differs between people and situations.',
      controls: [{ key: 'win', label: 'You can win', min: 0, max: 200, step: 1, drag: p => (p[0] + 3.3) / 6.6 * 300 - 100 }], sweep: { key: 'win', path: [0, 100], ms: 4000, whole: true },
      try: { say: 'raise the prize until most people say yes.', show: { win: 130 }, ok: s => feel1(s) > 0, won: 'About 126 against 50. Two and a half times as much.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
