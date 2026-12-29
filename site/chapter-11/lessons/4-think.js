{
// Step 1: seven things and four features. The last one is not a game.
const HAS1 = ['you can win', 'with others', 'you move', 'needs luck'], GAMES1 = [['chess', '1100'], ['patience', '1001'], ['ring a ring o’ roses', '0110'], ['football', '1110'], ['throwing a ball at a wall', '0010'], ['dice', '1101'], ['running for the bus', '0010']], fits1 = s => { const on = [0, 1, 2, 3].filter(i => s.list[i] === '1'); return GAMES1.map(([, f]) => on.length > 0 && on[s.need === 'all' ? 'every' : 'some'](i => f[i] === '1')); }, games1 = s => fits1(s).slice(0, 6).filter(Boolean).length;
// Step 2: ten birds by size and by how well they fly, and their average.
const BIRDS2 = [['swallow', -1.7, 4.2], ['blackbird', -1.1, 3.8], ['robin', -0.8, 3.05], ['pigeon', 0, 3.1], ['gull', 1.2, 3.7], ['duck', 1, 2.6], ['hen', 0.4, 1.5], ['penguin', 1.5, 0.95], ['ostrich', 2.8, 0.75], ['sparrow', -2.4, 3.65]], MID2 = [0, 1].map(k => BIRDS2.reduce((a, b) => a + b[k + 1], 0) / BIRDS2.length), far2 = p => Math.hypot(p[0] - MID2[0], p[1] - MID2[1]), new2 = s => [within(s.nx, -3, 3), within(s.ny, 0.7, 4.4)], typical2 = p => 100 * Math.exp(-far2(p) / 2);

Kit.add({
  id: 'think', tab: 'Thinking', title: 'How minds sort and reason',
  intro: 'What makes a chair a chair? How do you know it rained last night when you were asleep? You sort and conclude all day without noticing how. This lesson looks at the tricks behind it, at where they go wrong, and at how a child can learn a rule from three examples.',
  state: { list: '1000', need: 'all', nx: 2, ny: 1.9, how: 'mean', sharp: 2, look: 0.1, one: [-2.3, 2.95], two: [-2, 1.5], blend: 0.5, doer: 'dog', verb: 'chased', other: 'postman', pair: '....', story: 'letters', turn: '0000', brolly: 'no', roofs: 'no', bubble: 'no', ball: 10, bank: 10, active: 0.7, seen: [16], c: 1, gap: 1.4, near: [1, 2], odds: [2, 1, 1], fit: [1, 2, 0.5] },
  steps: [
    { name: 'What is a game?', title: 'Try to write the checklist', mode: 'grid', hint: 'Tap the words at the top.',
      text: 'You know a game when you see one. So write down what makes a game a game. Tick one or more features at the top. The orange rows pass your list. Try to let in all <b>six games</b>, but not the run for the bus. It is harder than it looks.',
      table: s => { const ok = fits1(s); return { w: 10.4, h: 6.9, items: [...HAS1.map((t, i) => ({ id: 'h' + i, i, x: 4 + i * 1.6, y: 0, w: 1.5, h: 1.05, text: t, tone: s.list[i] === '1' ? 'q' : '', ring: s.list[i] === '1', tap: true, say: t })), ...GAMES1.flatMap(([t, f], r) => [{ id: 'g' + r, x: 0, y: 1.25 + r * 0.8, w: 3.9, h: 0.72, text: t, tone: ok[r] ? 'k' : '' }, ...[...f].map((v, i) => ({ id: `c${r}${i}`, x: 4 + i * 1.6, y: 1.25 + r * 0.8, w: 1.5, h: 0.72, text: v === '1' ? '✓' : '·', tone: v === '1' && s.list[i] === '1' ? 'q' : '', dim: v !== '1' }))])] }; },
      tap: (s, c) => (c.i === undefined ? null : { list: [...s.list].map((v, i) => (i === c.i ? (v === '1' ? '0' : '1') : v)).join('') }),
      rows: s => [['Games let in', games1(s), { max: 6, col: 'k' }], ['The bus', fits1(s)[6] ? 'got in as well' : 'stays out']],
      more: 'For two thousand years people thought that every word has such a list. A triangle has one. But Ludwig Wittgenstein asked what all <b>games</b> share and found nothing. They are like a family: this one has the nose, that one the chin, and no feature runs through all of them. He called it <b>family resemblance</b>.',
      controls: [{ type: 'choice', key: 'need', label: 'A game must have', options: [['all', 'Everything ticked'], ['some', 'At least one']] }],
      try: { say: 'let in all six games, whatever it takes.', show: { need: 'some', list: '1010' }, ok: s => games1(s) === 6, won: 'But now running for the bus is a game too. No list made of these features gets it right.' } },
    { name: 'The average bird', title: 'Some birds are more bird than others', ...DESK, hint: 'Drag the pink ring.',
      text: 'Think of a bird. You probably saw something like a robin, not a penguin. One idea: your mind keeps the <b>average</b> of all birds it met (the orange dot). What lies near the average feels like a <b>typical</b> bird. Drag your own bird around and see how much of a bird it is.',
      drag: (s, key, p) => (key === 'bird2' ? { nx: +within(p[0], -3, 3).toFixed(2), ny: +within(p[1], 0.7, 4.4).toFixed(2) } : null),
      draw: s => { const p = new2(s); return [path('x', [[-3.3, 0.35], [3.3, 0.35]], 'soft', { w: 1.3 }), path('y', [[-3.3, 0.35], [-3.3, 4.6]], 'soft', { w: 1.3 }), tag('xt', 3.3, 0.08, 'larger', { size: 13, align: 'right' }), tag('yt', -3.2, 4.65, 'flies better', { size: 13, align: 'left' }), segs('l', [p, MID2], 'soft', { w: 1.5, dash: [5, 6] }), dots('b', BIRDS2.map(b => [b[1], b[2]]), 'q', { size: 5 }), ...BIRDS2.map((b, i) => tag('n' + i, b[1], b[2] + 0.27, b[0], { size: 13 })), dots('m', [MID2], 'k', { size: 9 }), word('mt', MID2[0] - 0.2, MID2[1] - 0.3, 'average', 'k', { size: 14, align: 'right' }), dots('w', [p], 'v', { size: 9, grab: 'bird2' })]; },
      rows: s => [['Your bird', typical2(new2(s)), { max: 100, col: 'v' }], ['Robin', typical2(BIRDS2[2].slice(1)), { max: 100, col: 'q' }], ['Penguin', typical2(BIRDS2[7].slice(1)), { max: 100, col: 'q' }]], worked: 'How typical, from 0 to 100. The places of the birds are rough estimates.',
      more: 'Eleanor Rosch called the average a <b>prototype</b>. People really do answer "a robin is a bird" faster than "a penguin is a bird". She also found that we like to name things at a middle level: we say <b>dog</b>, not animal and not border collie. To sort something new, take the nearest average. A computer program that does this is called a nearest-centroid classifier.',
      controls: [{ key: 'nx', label: 'Size', min: -3, max: 3, step: 0.1 }, { key: 'ny', label: 'Flying', min: 0.7, max: 4.4, step: 0.1 }],
      try: { say: 'make a bird that is more typical than any of the ten real ones.', show: { nx: 0.1, ny: 2.8 }, ok: s => far2(new2(s)) < Math.min(...BIRDS2.map(b => far2([b[1], b[2]]))) - 0.02, won: 'The most typical bird of all does not have to exist.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
