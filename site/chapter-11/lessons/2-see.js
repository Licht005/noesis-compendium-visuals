{
// Step 2: six round pictures, shaded from one side. The fifth one is shaded the other way round.
const disc2 = Stat.keep((deg, flip) => { const n = 72, a = deg * Math.PI / 180, k = flip ? -1 : 1; return Sig.make(n * n, i => { const x = (i % n + 0.5) / n * 2 - 1, y = 1 - (Math.floor(i / n) + 0.5) / n * 2; return x * x + y * y > 1 ? null : 0.52 + 0.44 * k * (x * Math.cos(a) + y * Math.sin(a)); }); }, 900), up2 = s => Math.sin(s.sun * Math.PI / 180);

Kit.add({
  id: 'see', tab: 'Seeing', title: 'Seeing is a very good guess',
  intro: 'It feels as if your eyes simply show you the world. In fact they send a flat, patchy picture, and your brain guesses the rest. Most of the time it guesses right, so you never notice. This lesson shows the guessing at work, and what happens to all the things you do not look at.',
  state: { far: 2, size: 1, sun: 90, lamp: -0.5, blur: 1, eyes: 2.2, hands: 0.8, gapx: 0.8, gapy: 0.8, paint: 'none', move: 0, guess: 'none', many: 12, kind: 'one', there: 'yes', deal: 1, spot: 0, open: 1, boost: 1, rival: 'yes', share: 0.5, right: 0.8, sa: 1, trust: [1, 3], says: [-2, 4], drive: [1, 2, 3] },
  steps: [
    { name: 'One picture, many worlds', title: 'Small and near, or large and far?', ...DESK, hint: 'Drag the orange dot.',
      text: 'The back of your eye is flat. A small thing that is <b>near</b> and a large thing that is <b>far</b> can make exactly the same picture on it. So the picture alone never tells you the size. Move the orange stick away and make it larger, and watch the blue picture.',
      drag: (s, key, p) => (key === 'tip1' ? { far: +within(p[0] + 2.4, 1, 5.6).toFixed(2), size: +within(2 * (p[1] - 2.2), 0.2, 4).toFixed(2) } : null),
      draw: s => { const E = [-2.4, 2.2], x = E[0] + s.far, h = s.size / 2, i = 0.75 * h / s.far; return [area('c', [E, [x, 2.2 + h], [x, 2.2 - h]], 'soft', { alpha: 0.35, edge: false }), segs('l', [E, [x, 2.2 + h], E, [x, 2.2 - h], E, [E[0] - 0.75, 2.2 - i], E, [E[0] - 0.75, 2.2 + i]], 'soft', { w: 1.3, alpha: 0.7 }), dots('e', [E], 'ink', { size: 5 }), path('b', [[E[0] - 0.75, 0.9], [E[0] - 0.75, 3.5]], 'soft', { w: 1.6 }), path('i', [[E[0] - 0.75, 2.2 - i], [E[0] - 0.75, 2.2 + i]], 'q', { w: 9 }), path('o', [[x, 2.2 - h], [x, 2.2 + h]], 'k', { w: 7 }), dots('t', [[x, 2.2 + h]], 'k', { size: 7, grab: 'tip1' }), word('it', -2.75, 0.55, 'back of the eye', 'q', { size: 14 }), word('pt', E[0] + 0.1, 2.75, 'pupil', 'soft', { size: 13 })]; },
      rows: s => [['Size of the thing', s.size, { max: 4, col: 'k' }], ['Its distance', s.far, { max: 5.6, col: 'soft' }], ['Picture in the eye', s.size / s.far, { max: 1.5, col: 'q' }]],
      more: 'From world to picture there is one answer. From picture to world there are endlessly many. That is called an <b>inverse problem</b>. To solve it anyway, the brain uses what it <b>expects</b>: how large people usually are, that things farther away are often higher up, and so on. The camera in <a href="../chapter-08/">chapter 8</a> has the same problem.',
      controls: [{ key: 'far', label: 'Distance', min: 1, max: 5.6, step: 0.1 }, { key: 'size', label: 'Size', min: 0.2, max: 4, step: 0.1 }], sweep: { key: 'far', path: [1, 5], ms: 4000 },
      try: { say: 'make the thing at least twice as large as now, but keep a picture of size 0.5.', show: { far: 5, size: 2.5 }, ok: s => s.size >= 2 && Math.abs(s.size / s.far - 0.5) < 0.02, won: 'The eye cannot tell this one from the first.' } },
    { name: 'Light from above', title: 'Bumps or dents?', ...DESK,
      text: 'These are flat discs, painted from light to dark. Still, you see <b>bumps</b> that stick out, and one <b>dent</b>. Why? Your brain expects light to come from <b>above</b>, as the sun does. Bright on top must then be a bump. Turn the shading around and watch them flip.',
      draw: s => Sig.make(6, i => { const x = -2.2 + (i % 3) * 2.2, y = i < 3 ? 3.45 : 1.25; return { id: 'd' + i, type: 'pixels', rows: 72, cols: 72, vals: disc2(Math.round(s.sun), i === 4), edge: false, pts: [[x - 0.85, y + 0.85], [x + 0.85, y + 0.85], [x - 0.85, y - 0.85]] }; }),
      rows: s => [['Most people see', up2(s) > 0.4 ? '<b>five bumps, one dent</b>' : up2(s) < -0.4 ? '<b>five dents, one bump</b>' : 'hard to say']], worked: 'If they do not flip for you, look away for a moment and look again.',
      more: 'An illusion like this is not a fault. It shows an assumption that is nearly always true. Another one: the <b>inside</b> of a face mask looks like a normal face, because you have never met a face that points inwards. Buttons on a screen use the light-from-above trick when they look raised.',
      controls: [{ key: 'sun', label: 'Bright side', min: 0, max: 360, step: 1, show: x => `${Math.round(x)}°` }], sweep: { key: 'sun', path: [90, 10], ms: 3500, whole: true },
      try: { say: 'turn the shading until most people see five dents.', show: { sun: 270 }, ok: s => up2(s) < -0.4, won: 'Nothing changed but the direction from light to dark.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
