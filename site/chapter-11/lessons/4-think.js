{
// Step 1: seven things and four features. The last one is not a game.
const HAS1 = ['you can win', 'with others', 'you move', 'needs luck'], GAMES1 = [['chess', '1100'], ['patience', '1001'], ['ring a ring o’ roses', '0110'], ['football', '1110'], ['throwing a ball at a wall', '0010'], ['dice', '1101'], ['running for the bus', '0010']], fits1 = s => { const on = [0, 1, 2, 3].filter(i => s.list[i] === '1'); return GAMES1.map(([, f]) => on.length > 0 && on[s.need === 'all' ? 'every' : 'some'](i => f[i] === '1')); }, games1 = s => fits1(s).slice(0, 6).filter(Boolean).length;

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
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
