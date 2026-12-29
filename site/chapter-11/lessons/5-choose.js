{
// Step 1: a coin toss that may cost 50.
const LOSE1 = 50, feel1 = s => (Mind.feel(within(s.win, 0, 200)) + Mind.feel(-LOSE1)) / 2;
// Step 2: the chance at which feeling and truth agree.
const chance2 = s => within(s.chance, 0.01, 0.99);
// Step 3: a fair price of 5 for a rare prize, or 5 to be safe from a rare loss. odd is a power of ten.
const odds3 = s => 10 ** within(s.odd, -3, -0.3), sides3 = s => { const p = odds3(s), big = Mind.weigh(p) * Mind.feel(5 / p), pay = -Mind.feel(-5); return s.deal === 'ticket' ? [pay, big] : [pay, big * 2.25]; }, buys3 = s => sides3(s)[1] > sides3(s)[0];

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
    { name: 'Small chances', title: 'One in a hundred feels like more', ...DESK, hint: 'Drag the pink dot.',
      text: 'If chances felt as large as they are, this curve would be the <b>dashed line</b>. It is not. A tiny chance feels <b>larger</b> than it is, a good chance feels <b>smaller</b>. And the last step from 99% to 100% feels huge. That is why "certain" is such a strong word.',
      draw: s => { const P = [-2.6, 2.6, 0.7, 3.9], p = chance2(s); return [path('d', [inPane(P, 0, 0), inPane(P, 1, 1)], 'soft', { w: 1.6, dash: [6, 6] }), rim('r', [-2.6, 2.6, 0.7, 4.6]), path('c', span(0, 1, 200).map(u => inPane(P, u, Mind.weigh(u))), 'v', { w: 3.4 }), segs('s', [inPane(P, p, p), inPane(P, p, Mind.weigh(p))], 'k', { w: 4 }), dots('t', [inPane(P, p, Mind.weigh(p))], 'v', { size: 8, grab: 'chance' }), ...marks('m', P, 0.4, 0, 1, [0, 0.5, 1], x => pct(x, 0)), tag('x', 0, 0.02, 'how likely it is', { size: 13 }), tag('y', -2.45, 4.4, 'how likely it feels', { size: 13, align: 'left' })]; },
      rows: s => [['It is', chance2(s) * 100, { max: 100, col: 'soft' }], ['It feels like', Mind.weigh(chance2(s)) * 100, { max: 100, col: 'v' }]], worked: 'In percent.',
      more: 'The formula is w(p) = p^γ ÷ (p^γ + (1 − p)^γ)^(1/γ) with γ about 0.65. It was fitted to the choices of many people. It describes what people do when chances are <b>told</b> to them. If they learn a chance by trying again and again, rare things often count too little instead.',
      controls: [{ key: 'chance', label: 'Real chance', min: 0.01, max: 0.99, step: 0.01, show: x => pct(x, 0), drag: p => (p[0] + 2.6) / 5.2 }], sweep: { key: 'chance', path: [0.01, 0.95], ms: 4500 },
      try: { say: 'find a chance that feels just as large as it is.', show: { chance: 0.36 }, ok: s => Math.abs(Mind.weigh(chance2(s)) - chance2(s)) < 0.006, won: 'Below this point chances feel too large, above it too small.' } },
    { name: 'Ticket and insurance', title: 'Why the same person buys both', ...DESK,
      text: 'A lottery ticket is a bet on a rare win. An insurance is the opposite, you pay to <b>avoid</b> a bet. Why do people buy both? Because a tiny chance feels large, for wins <b>and</b> for losses. Both cost 5 here, and the price is fair. Now make the chance less rare.',
      draw: s => { const P = [-2.6, 2.6, 0.9, 3.3], v = sides3(s), top = 50; return [zero('z', P), ...bars('b', v.map(x => Math.min(1, x / top)), P, 'q', { fill: 0.55, tone: i => (i ? 'k' : 'q') }), word('l', slot(P, 0, 2)[0], 0.5, 'the price', 'q'), word('r', slot(P, 1, 2)[0], 0.5, s.deal === 'ticket' ? 'the hope' : 'the fear', 'k'), ...v.map((x, i) => tag('v' + i, slot(P, i, 2)[0], 1.13 + 3.3 * Math.min(1, x / top), n2(x, 1), { size: 14 })), tag('t', 0, 0.1, 'how strongly it is felt', { size: 13 })]; },
      rows: s => [['Chance', `1 in ${n2(1 / odds3(s), 0)}`], [s.deal === 'ticket' ? 'Prize' : 'Possible loss', n2(5 / odds3(s), 0)], ['Most people', buys3(s) ? '<b>buy</b>' : '<b>do not buy</b>']],
      more: 'On average nobody gains or loses here: 1 in 1000 for 5000 is worth exactly 5. Real tickets and insurances cost <b>more</b> than that. Together with the last two steps this gives four patterns: for rare gains and likely losses people like risk, for likely gains and rare losses they avoid it.',
      controls: [{ type: 'choice', key: 'deal', label: 'What is for sale', options: [['ticket', 'Lottery ticket'], ['cover', 'Insurance']] }, { key: 'odd', label: 'How likely', min: -3, max: -0.3, step: 0.05, show: x => `1 in ${n2(10 ** -x, 0)}` }], sweep: { key: 'odd', path: [-3, -1.8], ms: 4000 },
      try: { say: 'find a chance at which people no longer buy the insurance.', show: { deal: 'cover', odd: -0.3 }, ok: s => s.deal === 'cover' && !buys3(s), won: 'When the loss is likely, people rather hope to get away with it.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
