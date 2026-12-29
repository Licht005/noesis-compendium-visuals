{
// Step 1: three sentences about each machine, and the kind of answer each one gives (0 what for, 1 how, 2 made of what).
const TALK1 = { till: [['Add the digits from right to left and carry the one', 1], ['Know how much the customer has to pay', 0], ['Brass wheels, or a chip', 2]], eye: [['Cells in the eye and in the back of the head', 2], ['Find edges first, then surfaces, then things', 1], ['Know what is around you and where it is', 0]], attention: [['Bring in the earlier words that matter now', 0], ['Graphics cards that multiply large tables', 2], ['Compare a query with every key, then mix the values', 1]] }, ORDER1 = ['till', 'eye', 'attention'], good1 = (s, sys = s.sys) => TALK1[sys].filter(([, l], i) => s.levels[ORDER1.indexOf(sys) * 3 + i] === String(l)).length;

Kit.add({
  id: 'mind', tab: 'Minds', title: 'How do you measure a mind?',
  intro: 'Nobody can open a head and look at a thought. Still, you can learn a lot from outside: what people notice, how long they need and which mistakes they make. This lesson starts with the big questions and then puts numbers on feelings, on noticing and on thinking itself.',
  state: { sys: 'till', levels: '.........', a: 48, b: 27, way: 'columns', letter: 'T', cut: 0, run: 1, time: 1.2, pair: 'one', turn: 0, uses: 2, apart: 3, since: 20, load: 2, extra: 80, jnd: 0.1, n: 3, bend: 0.33, strong: 2, line: 2.2, false: 0.3, hits: 0.7, cost: 8, think: 1.5, light: 6, dim: 2, felt: 1.5, hz: 1, fz: -1, gain: 9, price: 2, secs: 3 },
  steps: [
    { name: 'Three questions', title: 'How does that machine work?', mode: 'grid', hint: 'Tap a box in each row.',
      text: 'There are three good answers to this question. <b>What for</b>: the job it does. <b>How</b>: the steps it takes. <b>Made of what</b>: the parts it runs on. People often mix them up and then talk past each other. Sort the three sentences.',
      table: s => { const o = ORDER1.indexOf(s.sys) * 3; return { w: 9.6, h: 5.2, items: [...['what for', 'how', 'made of'].map((t, l) => note('h' + l, 5.55 + l * 1.35, 0.1, t, { w: 1.25, h: 0.7 })), ...TALK1[s.sys].flatMap(([t], i) => [{ id: s.sys + i, x: 0, y: 0.95 + i * 1.4, w: 5.4, h: 1.25, text: t }, ...[0, 1, 2].map(l => { const on = s.levels[o + i] === String(l); return { id: `${s.sys}${i}${l}`, at: o + i, l, x: 5.55 + l * 1.35, y: 0.95 + i * 1.4, w: 1.25, h: 1.25, text: on ? '✓' : '·', tone: on ? 'k' : '', tap: true, say: `${t}: ${['what for', 'how', 'made of what'][l]}${on ? ', chosen' : ''}` }; })])] }; },
      tap: (s, c) => (c.l === undefined ? null : { levels: [...s.levels].map((v, i) => (i === c.at ? String(c.l) : v)).join('') }),
      rows: s => [['Sorted correctly', good1(s), { max: 3, col: 'k' }]],
      more: 'David Marr called these the <b>computational</b>, the <b>algorithmic</b> and the <b>implementational</b> level. The levels matter in practice. If a model was trained for the wrong goal, faster chips do not help. If it is only too slow, the goal is fine and better use of the hardware may be enough.',
      controls: [{ type: 'choice', key: 'sys', label: 'Machine', options: [['till', 'Shop till'], ['eye', 'Seeing'], ['attention', 'Attention in a language model']] }],
      try: { say: 'sort all three sentences about the shop till.', show: { sys: 'till', levels: '102210021' }, ok: s => s.sys === 'till' && good1(s) === 3, won: 'The other two machines answer the same three questions.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
