{
// Step 2: six round pictures, shaded from one side. The fifth one is shaded the other way round.
const disc2 = Stat.keep((deg, flip) => { const n = 72, a = deg * Math.PI / 180, k = flip ? -1 : 1; return Sig.make(n * n, i => { const x = (i % n + 0.5) / n * 2 - 1, y = 1 - (Math.floor(i / n) + 0.5) / n * 2; return x * x + y * y > 1 ? null : 0.52 + 0.44 * k * (x * Math.cos(a) + y * Math.sin(a)); }); }, 900), up2 = s => Math.sin(s.sun * Math.PI / 180);
// Step 3: the light that reaches the eye, the lamp you assume, and the paper that would explain both.
const REACH3 = [0.48, 0.6, 0.72], lamp3 = u => [0.75 - 0.3 * u, 0.75, 0.75 + 0.3 * u], paper3 = u => lamp3(u).map((l, i) => within(REACH3[i] / l, 0, 1)), name3 = u => { const [r, , b] = paper3(u); return b - r > 0.12 ? 'blue' : r - b > 0.12 ? 'gold' : 'white'; };
// Step 4: a voice at −4 degrees and a moving mouth at +4.
const heard4 = s => Mind.fuse([[-4, 3], [4, within(s.blur, 0.8, 8)]]);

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
    { name: 'White or blue?', title: 'The colour depends on the lamp you imagine', ...DESK,
      text: 'White paper under a blue sky sends <b>bluish</b> light to your eye, yet you see white. Your brain guesses the lamp and takes it out. The left square always stays the same. Change only the <b>lamp you assume</b>. The colour of the paper changes, although the light in your eye does not.',
      draw: s => { const sq = (id, c, x) => ({ id, type: 'pixels', rows: 1, cols: 1, vals: [c], pts: [[x - 0.95, 3.6], [x + 0.95, 3.6], [x - 0.95, 1.7]] }), l = lamp3(s.lamp), m = Math.max(...l); return [sq('r', REACH3, -2.35), sq('l', l.map(v => v / m), 0), sq('p', paper3(s.lamp), 2.35), word('rt', -2.35, 4, 'light in the eye', 'ink', { size: 14 }), word('lt', 0, 4, 'lamp you assume', 'ink', { size: 14 }), word('pt', 2.35, 4, 'paper you see', 'ink', { size: 14 }), word('d', -1.17, 2.65, '÷', 'soft', { size: 24 }), word('e', 1.17, 2.65, '=', 'soft', { size: 24 })]; },
      rows: s => [['You see', `<b>${name3(s.lamp)}</b> paper`]],
      more: 'This is <b>colour constancy</b>. In 2015 a photo of a dress split the internet: some people saw white and gold, others blue and black. The photo gave no clue about the lamp, so different brains assumed different ones. Here the lamp is divided out for red, green and blue separately.',
      controls: [{ key: 'lamp', label: 'Assumed lamp', min: -1, max: 1, step: 0.05, show: x => (x < -0.1 ? 'warm' : x > 0.1 ? 'bluish' : 'neutral') }], sweep: { key: 'lamp', path: [-1, 0.2], ms: 3500 },
      try: { say: 'assume a lamp that makes the paper white.', show: { lamp: 0.5 }, ok: s => name3(s.lamp) === 'white', won: 'With a lamp just as blue as the light, the paper itself must be white.' } },
    { name: 'Eyes against ears', title: 'Why the puppet seems to talk', ...DESK,
      text: 'The voice comes from the man (blue), but you see the <b>mouth</b> of the puppet move (orange). Your brain mixes both clues, and the <b>sharper</b> one counts more. Eyes are good at places, so the voice seems to come from the puppet (pink). Now put on foggy glasses: make the picture blurry.',
      draw: s => { const X = v => 3.3 * v / 12, { m, sd } = heard4(s), top = Stat.pdf(0, 0, 0.8), bell = (id, c, d, col) => { const pts = span(-12, 12, 160).map(v => [X(v), 1 + 3.4 * (Stat.pdf(v, c, d) / top) ** 0.6]); return [area(id + 'a', [[X(-12), 1], ...pts, [X(12), 1]], col, { alpha: 0.8, edge: false }), path(id, pts, col, { w: 3 })]; }; return [path('z', [[-3.4, 1], [3.4, 1]], 'soft', { w: 1.5 }), ...bell('a', -4, 3, 'q'), ...bell('b', 4, within(s.blur, 0.8, 8), 'k'), ...bell('c', m, sd, 'v'), word('m', X(-4), 2.82, 'man', 'q'), word('p', X(4) + 0.35, 1.25 + 3.4 * (0.8 / within(s.blur, 0.8, 8)) ** 0.6, 'puppet', 'k', { align: 'left' }), arrow('h', [X(m), 0.35], [X(m), 0.95], 'v', '', { w: 3 }), word('v', X(m), 0.02, 'voice heard here', 'v', { size: 14 })]; },
      rows: s => { const { w, m } = heard4(s); return [['Weight of the ears', w[0] * 100, { max: 100, col: 'q' }], ['Weight of the eyes', w[1] * 100, { max: 100, col: 'k' }], ['Voice is heard at', `${n2(m, 1)}°`]]; }, worked: 'The man stands at −4° and the puppet at 4°. The hills are drawn flatter than they are, so that all fit.',
      more: 'Each clue counts by its <b>reliability</b>, 1 ÷ σ². The result is μ = (μ₁/σ₁² + μ₂/σ₂²) ÷ (1/σ₁² + 1/σ₂²). It is just Bayes’ rule with two bell curves, and the same step as in a Kalman filter. In experiments with blurred pictures, people come close to these best possible weights.',
      controls: [{ key: 'blur', label: 'Blur of the picture', min: 0.8, max: 8, step: 0.1 }], sweep: { key: 'blur', path: [0.8, 2.6], ms: 4000 },
      try: { say: 'blur the picture until the voice seems nearer to the man than to the puppet.', show: { blur: 4 }, ok: s => heard4(s).m < 0, won: 'Now the ears are the sharper sense, and they win.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
