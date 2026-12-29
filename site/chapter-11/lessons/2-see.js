{
// Step 2: six round pictures, shaded from one side. The fifth one is shaded the other way round.
const disc2 = Stat.keep((deg, flip) => { const n = 72, a = deg * Math.PI / 180, k = flip ? -1 : 1; return Sig.make(n * n, i => { const x = (i % n + 0.5) / n * 2 - 1, y = 1 - (Math.floor(i / n) + 0.5) / n * 2; return x * x + y * y > 1 ? null : 0.52 + 0.44 * k * (x * Math.cos(a) + y * Math.sin(a)); }); }, 900), up2 = s => Math.sin(s.sun * Math.PI / 180);
// Step 3: the light that reaches the eye, the lamp you assume, and the paper that would explain both.
const REACH3 = [0.48, 0.6, 0.72], lamp3 = u => [0.75 - 0.3 * u, 0.75, 0.75 + 0.3 * u], paper3 = u => lamp3(u).map((l, i) => within(REACH3[i] / l, 0, 1)), name3 = u => { const [r, , b] = paper3(u); return b - r > 0.12 ? 'blue' : r - b > 0.12 ? 'gold' : 'white'; };
// Step 4: a voice at −4 degrees and a moving mouth at +4.
const heard4 = s => Mind.fuse([[-4, 3], [4, within(s.blur, 0.8, 8)]]);
// Step 5: the same forty tries for the eyes and for the hands.
const TRY5 = (r => Sig.make(40, () => [Stat.gauss(r), Stat.gauss(r)]))(Stat.rng(12)), tries5 = s => { const { w } = Mind.fuse([[0, s.eyes], [0, s.hands]]); return [TRY5.map(t => t[0] * s.eyes), TRY5.map(t => t[1] * s.hands), TRY5.map(t => w[0] * t[0] * s.eyes + w[1] * t[1] * s.hands)]; };
// Step 6: closeness and colour both pull dots together.
const pull6 = s => (s.gapy - s.gapx) + (s.paint === 'rows' ? 0.2 : s.paint === 'columns' ? -0.2 : 0), reads6 = s => (pull6(s) > 0.06 ? 'rows' : pull6(s) < -0.06 ? 'columns' : 'neither');
// Step 7: a fish made of dots in a field of dots. Its dots move together, the others each go their own way.
const fish7 = ([x, y]) => (x / 1.25) ** 2 + (y / 0.72) ** 2 < 1 || (x < -0.95 && x > -2 && Math.abs(y) < 0.15 + (-0.95 - x) * 0.85), DOTS7 = (r => { const L = []; while (L.length < 420) { const p = [r() * 6.4 - 3.2, r() * 3.8 - 1.9]; if (L.every(q => V.len(V.sub(p, q.p)) > 0.12)) { const own = fish7(p), a = r() * TAU; L.push({ p, own, d: own ? [0.6, 0] : [0.6 * Math.cos(a), 0.6 * Math.sin(a)] }); } } return L; })(Stat.rng(6));
// Step 8: letters on a grid. The one to find is an orange X.
const crowd8 = Stat.keep((n, kind, there, seed) => { const r = Stat.rng(seed * 101 + n), at = Stat.shuffle(Sig.make(40, i => i), r).slice(0, n); return at.map((c, i) => ({ x: -3 + (c % 8) * 0.86 + (r() - 0.5) * 0.3, y: 0.7 + Math.floor(c / 8) * 0.88 + (r() - 0.5) * 0.3, t: i === 0 && there === 'yes' ? ['X', 'k'] : kind === 'one' ? ['X', 'q'] : i % 2 ? ['O', 'k'] : ['X', 'q'] })); }), time8 = s => { const n = Math.round(s.many); return s.kind === 'one' ? (s.there === 'yes' ? 350 : 390) : 350 + 25 * (s.there === 'yes' ? (n + 1) / 2 : n); };
// Step 9: seven things in closed boxes.
const THINGS9 = [['X', 'q'], ['T', 'k'], ['O', 'v'], ['T', 'q'], ['X', 'k'], ['T', 'v'], ['O', 'k']], HUE9 = { q: 'blue', k: 'orange', v: 'pink' };
// Step 10: four words in the ear you ignore, and how much of each is needed to notice it.
const WORDS10 = [['table', 0.8], ['Tuesday', 0.72], ['fire!', 0.42], ['your name', 0.24]], through10 = s => WORDS10.filter(w => within(s.open, 0, 1) >= w[1]);
// Step 11: two things in view that hold each other down.
const fire11 = s => { const a = 0.6 * within(s.boost, 0, 5), b = s.rival === 'yes' ? 1 : 0; return [a / (0.25 + a + b), b / (0.25 + a + b)]; };
// Step 12: attention is shared between two sides. A side with a small share is slow.
const side12 = a => 200 + 40 / a, wait12 = (a, v) => v * side12(a) + (1 - v) * side12(1 - a), best12 = v => Math.sqrt(v) / (Math.sqrt(v) + Math.sqrt(1 - v));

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
    { name: 'Two weak clues', title: 'Two poor guesses make one good guess', ...DESK,
      text: 'How far away is the cup? Each dot is one try. In the top row people only <b>look</b>, in the middle one they only <b>touch</b>. Below, they do <b>both</b>, and each clue counts by how good it is. The dots at the bottom always lie closest together. Even a poor clue helps.',
      draw: s => { const T = tries5(s), X = v => within(v, -6.5, 6.5) * 0.4 + 0.6; return [path('t', [[X(0), 0.6], [X(0), 4.5]], 'soft', { w: 1.6, dash: [5, 6] }), ...['q', 'k', 'v'].map((c, i) => dots('r' + i, T[i].map((v, j) => [X(v), 3.8 - i * 1.25 + ((j % 5) - 2) * 0.13]), c, { size: 5 })), ...[['look', 'q'], ['touch', 'k'], ['both', 'v']].map(([t, c], i) => word('w' + i, -3.3, 3.8 - i * 1.25, t, c, { align: 'left' })), tag('n', X(0), 0.35, 'the true place', { size: 13 })]; },
      rows: s => [['Spread, look', s.eyes, { max: 3, col: 'q' }], ['Spread, touch', s.hands, { max: 3, col: 'k' }], ['Spread, both', Mind.fuse([[0, s.eyes], [0, s.hands]]).sd, { max: 3, col: 'v' }]],
      more: 'Reliabilities <b>add up</b>: 1/σ² = 1/σ₁² + 1/σ₂². So the mix is always better than the better one of the two. This holds only if the two clues make <b>separate</b> mistakes. Two people who read the same wrong newspaper do not count twice. Self-driving cars join camera and radar in the same way.',
      controls: [{ key: 'eyes', label: 'Spread when looking', min: 0.3, max: 3, step: 0.1 }, { key: 'hands', label: 'Spread when touching', min: 0.3, max: 3, step: 0.1 }], sweep: { key: 'eyes', path: [3, 0.6], ms: 4000 },
      try: { say: 'give both senses a spread of 1.5 or more, but get below 1.1 together.', show: { eyes: 1.5, hands: 1.5 }, ok: s => s.eyes >= 1.5 && s.hands >= 1.5 && Mind.fuse([[0, s.eyes], [0, s.hands]]).sd < 1.1, won: 'Two equally good clues cut the spread by about 30%.' } },
    { name: 'What belongs together', title: 'Do you see rows or columns?', ...DESK,
      text: 'Nobody drew a line here, but your eyes make groups. Things that are <b>close</b> to each other belong together. Things of the same <b>colour</b> do too. Bring the dots closer side by side and you see rows. Then paint them in columns and feel the two rules pull against each other.',
      draw: s => { const gx = within(s.gapx, 0.45, 1.1), gy = within(s.gapy, 0.45, 1.1), at = (i, j) => [(j - 2.5) * gx, 2.4 + (2.5 - i) * gy * 0.72], own = (i, j) => (s.paint === 'rows' ? i % 2 : s.paint === 'columns' ? j % 2 : 0); return [0, 1].map(k => { const L = Sig.make(36, n => [Math.floor(n / 6), n % 6]).filter(([i, j]) => own(i, j) === k); return dots('g' + k + s.paint, L.map(([i, j]) => at(i, j)), k ? 'k' : 'q', { size: 8 }); }); },
      rows: s => [['Most people see', reads6(s) === 'neither' ? 'hard to say' : `<b>${reads6(s)}</b>`]], worked: 'A simple score decides here: closeness, plus a bonus for equal colour.',
      more: 'These are two of the <b>Gestalt</b> rules, found by psychologists a hundred years ago. Others are: broken outlines get <b>closed</b>, lines go on <b>smoothly</b>, and what moves together belongs together. The rules work because the world is like that: neighbouring spots of the same colour usually are one thing.',
      controls: [{ key: 'gapx', label: 'Gap side by side', min: 0.45, max: 1.1, step: 0.05 }, { key: 'gapy', label: 'Gap up and down', min: 0.45, max: 1.1, step: 0.05 }, { type: 'choice', key: 'paint', label: 'Colour', options: [['none', 'One colour'], ['rows', 'By row'], ['columns', 'By column']] }],
      try: { say: 'paint the dots by column, but make people see rows.', show: { paint: 'columns', gapx: 0.45, gapy: 1.1 }, ok: s => s.paint === 'columns' && reads6(s) === 'rows', won: 'Closeness beats colour here.' } },
    { name: 'It moves!', title: 'Something hides in the dots', ...DESK, hint: 'Press Play and watch.',
      text: 'There is an animal in this cloud of dots. As long as nothing moves, you cannot see it. Press <b>Play</b>. Its dots all move the <b>same way</b>, the others go wherever they like, and suddenly the shape is there. When it stops, it is gone again. A cat hunts mice like that.',
      draw: s => [dots('d', DOTS7.map(({ p, d }) => [p[0] + (within(s.move, 0, 1) - 0.5) * d[0], 2.3 + p[1] + (within(s.move, 0, 1) - 0.5) * d[1]]), 'ink', { size: 3.4 })],
      rows: s => [['Dots', String(DOTS7.length)], ['Your answer', s.guess === 'none' ? 'not yet' : s.guess]],
      more: 'This rule is called <b>common fate</b>. Parts that move together are probably parts of one thing. It also explains why an animal freezes when it is afraid. Programs that follow objects in films use the same clue, called optical flow.',
      controls: [{ type: 'choice', key: 'guess', label: 'What is it?', options: [['bird', 'A bird'], ['fish', 'A fish'], ['snail', 'A snail']] }, { key: 'move', label: 'Move by hand', min: 0, max: 1, step: 0.02 }], sweep: { key: 'move', path: [0, 1, 0, 1, 0], ms: 7000 },
      try: { say: 'find out which animal it is.', show: { guess: 'fish' }, ok: s => s.guess === 'fish', won: 'It swims to the right and back.' } },
    { name: 'Find the orange X', title: 'Jumps out, or has to be searched', ...DESK, hint: 'Look for the orange X.',
      text: 'Among blue letters, the orange X <b>jumps out</b> at once, no matter how many there are. Now choose <b>colour and shape</b>: the others are blue X and orange O. One feature is not enough any more. You have to check them one after the other, and more letters take longer.',
      draw: s => { const L = crowd8(Math.round(within(s.many, 4, 32)), s.kind, s.there, s.deal); return L.map((l, i) => word('l' + i + s.kind + s.there + s.deal, l.x, l.y, l.t[0], l.t[1], { size: 24 })); },
      rows: s => [['Time to answer', time8(s) / 1000, { max: 1.2, col: 'k' }]], worked: 'In seconds, from a simple model: 25 ms for every letter that is checked.',
      more: 'Anne Treisman explained this with <b>feature integration</b>. Colour and shape are handled in separate maps that cover the whole view at once. To join them at one place you need attention, like a spotlight. If the X is there, you find it after half of the letters on average. If it is <b>not</b>, you must check all, so the time grows twice as fast.',
      controls: [{ type: 'choice', key: 'kind', label: 'Differs in', options: [['one', 'Colour only'], ['both', 'Colour and shape']] }, { key: 'many', label: 'Letters', min: 4, max: 32, step: 1 }, { type: 'choice', key: 'there', label: 'Orange X', options: [['yes', 'Is there'], ['no', 'Is not there']] }, { type: 'button', label: 'Mix again', run: s => ({ deal: s.deal % 50 + 1 }) }], sweep: { key: 'many', path: [4, 32], ms: 5000, whole: true },
      try: { say: 'make a search that takes longer than one second.', show: { kind: 'both', there: 'no', many: 32 }, ok: s => time8(s) > 1000, won: 'The slowest answer is "it is not there".' } },
    { name: 'Glue', title: 'Which colour goes with which letter?', ...DESK,
      text: 'In a very short look you know <b>which</b> colours and letters were there (top). But you do not know which belonged <b>together</b>. For that, the spotlight of attention must visit each place and glue the two. Move it along the boxes. Each stop opens one.',
      draw: s => { const at = Math.round(within(s.spot, 0, 6)), X = i => -3 + i; return [tag('g', 0, 4.75, 'seen at a glance', { size: 13 }), dots('cq', [[-3, 4.2], [-2.55, 4.2]], 'q', { size: 9 }), dots('ck', [[-2, 4.2], [-1.55, 4.2], [-1.1, 4.2]], 'k', { size: 9 }), dots('cv', [[-0.55, 4.2], [-0.1, 4.2]], 'v', { size: 9 }), ...[...'OOTTTXX'].map((t, i) => word('t' + i, 0.7 + i * 0.4, 4.2, t, 'soft', { size: 20 })), ...THINGS9.map((_, i) => area('b' + i, [[X(i) - 0.43, 1.7], [X(i) + 0.43, 1.7], [X(i) + 0.43, 2.8], [X(i) - 0.43, 2.8]], 'soft', { alpha: i === at ? 0.2 : 1.4 })), dots('s', [[X(at), 2.25]], 'v', { size: 40, hollow: true }), ...THINGS9.map(([t, c], i) => word('x' + i, X(i), 2.25, i === at ? t : '?', i === at ? c : 'soft', { size: i === at ? 32 : 18 })), dots('h', [[X(at), 1.05]], 'v', { size: 8, grab: 'spot' })]; },
      rows: s => { const [t, c] = THINGS9[Math.round(within(s.spot, 0, 6))]; return [['In the spotlight', `<b>${HUE9[c]} ${t}</b>`]]; },
      more: 'This is the <b>binding problem</b>. When letters are flashed too briefly for the spotlight, people really mix things up and are sure they saw a pink X that was never there. Such false pairs are called <b>illusory conjunctions</b>. Image generators have a similar weakness when they paint the wrong thing red.',
      controls: [{ key: 'spot', label: 'Spotlight', min: 0, max: 6, step: 1, show: x => `box ${Math.round(x) + 1}`, drag: p => p[0] + 3 }], sweep: { key: 'spot', path: [0, 3], ms: 4000, whole: true },
      try: { say: 'find the pink T.', show: { spot: 5 }, ok: s => Math.round(s.spot) === 5, won: 'The glance showed you a T and something pink, but not that they were one thing.' } },
    { name: 'Your name at a party', title: 'How closed is a closed ear?', ...DESK,
      text: 'At a party you listen to one friend and ignore the rest. Then somebody across the room says <b>your name</b>, and you hear it. So the ignored voices are not switched off. They are <b>turned down</b>. Each word needs a certain strength to be noticed (dashed), and your name needs very little.',
      draw: s => { const P = [-3.4, 3.4, 1, 3.3], o = within(s.open, 0, 1); return [zero('z', P), ...WORDS10.flatMap(([w, need], i) => { const c = (i + 0.5) / 4, a = P[0] + 6.8 * c; return [area('b' + i, [[a - 0.42, 1], [a + 0.42, 1], [a + 0.42, 1 + 3.3 * o], [a - 0.42, 1 + 3.3 * o]], o >= need ? 'k' : 'soft', { alpha: o >= need ? 2.8 : 1.6, edge: false }), path('n' + i, [[a - 0.62, 1 + 3.3 * need], [a + 0.62, 1 + 3.3 * need]], 'ink', { w: 2.4, dash: [5, 5] }), word('w' + i, a, 0.6, w, o >= need ? 'k' : 'soft')]; }), tag('t', 0, 0.15, 'words in the voices you ignore', { size: 13 })]; },
      rows: s => { const L = through10(s); return [['You notice', L.length ? `<b>${L.map(w => w[0]).join(', ')}</b>` : 'nothing']]; },
      more: 'Three theories fought about this. Broadbent said there is an <b>off switch</b> early on. Treisman said it is a <b>dimmer</b>. Deutsch and Deutsch said everything is understood and chosen <b>late</b>. Nilli Lavie later showed that it depends: a hard task fills your mind and shuts the rest out, an easy one leaves room.',
      controls: [{ type: 'choice', label: 'Theory', options: [['0', 'Off switch'], ['0.5', 'Dimmer'], ['1', 'Choose late']], run: (s, v) => ({ open: +v }), now: s => String(s.open) }, { key: 'open', label: 'Ignored voices', min: 0, max: 1, step: 0.01, show: x => pct(x, 0) }], sweep: { key: 'open', path: [1, 0.5], ms: 3500 },
      try: { say: 'turn the ignored voices down until only your name gets through.', show: { open: 0.3 }, ok: s => through10(s).length === 1, won: 'Quiet enough to follow your friend, and still open for what matters.' } },
    { name: 'Tip the contest', title: 'Attention takes sides', ...DESK,
      text: 'A dim thing you <b>look for</b> (orange) is next to a bright one you do not want (blue). In the brain they push each other down, and the brighter one wins. Attention does not switch the bright one off. It gives the other a <b>push</b>, and the contest turns around by itself.',
      draw: s => { const P = [-3.4, 3.4, 1, 3.4], [a, b] = fire11(s), bar = (id, c, v, col) => area(id, [inPane(P, c - 0.11, 0), inPane(P, c + 0.11, 0), inPane(P, c + 0.11, v), inPane(P, c - 0.11, v)], col, { alpha: 3, edge: false }); return [zero('z', P), bar('a', 0.28, a, 'k'), bar('b', 0.72, b, 'q'), word('at', inPane(P, 0.28, 0)[0], 0.6, 'what you look for', 'k'), word('bt', inPane(P, 0.72, 0)[0], 0.6, 'the bright one', 'q'), tag('n', 0, 0.1, 'how strongly the cells fire', { size: 13 })]; },
      rows: s => { const [a, b] = fire11(s); return [['Winner', a > b ? '<b>what you look for</b>' : '<b>the bright one</b>'], ['The dim one', a * 100, { max: 100, col: 'k' }], ['The bright one', b * 100, { max: 100, col: 'q' }]]; },
      more: 'This is <b>biased competition</b>. Each answer is divided by the sum of all: R = g · c₁ ÷ (σ + g · c₁ + c₂). The attention of a language model looks similar, a softmax also makes values compete for a fixed total. But a transformer first compares <b>everything</b> with everything. The brain saves that effort and leaves most things out.',
      controls: [{ key: 'boost', label: 'Push', min: 0, max: 5, step: 0.05, show: x => `${n2(x)} times` }, { type: 'choice', key: 'rival', label: 'Bright thing', options: [['yes', 'There'], ['no', 'Gone']] }], sweep: { key: 'boost', path: [0.3, 1.5], ms: 3500 },
      try: { say: 'let the dim thing win while the bright one is there.', show: { rival: 'yes', boost: 2.5 }, ok: s => s.rival === 'yes' && fire11(s)[0] > fire11(s)[1], won: 'And the bright one has become weaker, although nobody touched it.' } },
    { name: 'Bet your attention', title: 'An arrow says: look right', ...DESK,
      text: 'You stare at the middle. An arrow hints where a light will appear, but it is not always right. Without moving your eyes, you can shift <b>attention</b> to one side. That side gets faster, the other slower. How much should you bet on the arrow? Find the lowest point of the pink curve.',
      draw: s => { const a = within(s.share, 0.05, 0.95), P = [-3.2, 3.2, 0.65, 1], Y = t => 0.65 + 1.7 * within((t - 265) / 95, 0, 1), bx = (id, c, v) => [slab(id + 'f', [c - 0.7, c + 0.7, 3, 3 + 1.4 * v], 'k', { alpha: 2.4 }), rim(id, [c - 0.7, c + 0.7, 3, 4.4])]; return [...bx('l', -2.3, 1 - a), ...bx('r', 2.3, a), arrow('w', [-0.6, 3.7], [0.6, 3.7], 'ink', '', { w: 4 }), tag('lt', -2.3, 4.65, pct(1 - a, 0), { size: 14 }), tag('rt', 2.3, 4.65, pct(a, 0), { size: 14 }), zero('z', P), path('c', span(0.05, 0.95, 180).filter(v => wait12(v, s.right) < 360).map(v => [-3.2 + 6.4 * v, Y(wait12(v, s.right))]), 'v', { w: 3.4 }), dots('d', [[-3.2 + 6.4 * a, Y(wait12(a, s.right))]], 'v', { size: 8, grab: 'share' }), tag('t', 0, 0.3, 'attention on the right side', { size: 13 }), tag('u', -3.2, 2.65, 'average time to react', { size: 13, align: 'left' })]; },
      rows: s => { const a = within(s.share, 0.05, 0.95); return [['Light on the right', `${n2(side12(a), 0)} ms`], ['Light on the left', `${n2(side12(1 - a), 0)} ms`], ['On average', `<b>${n2(wait12(a, s.right), 1)} ms</b>`]]; },
      more: 'Michael Posner used such arrows to show that attention can move <b>without the eyes</b>. The times here come from a simple model: 200 ms plus 40 ms divided by the share of attention. There is also a second kind of attention that you do not steer: a sudden flash pulls it over at once.',
      controls: [{ key: 'share', label: 'Attention on the right', min: 0.05, max: 0.95, step: 0.01, show: x => pct(x, 0), drag: p => (p[0] + 3.2) / 6.4 }, { key: 'right', label: 'The arrow is right', min: 0.5, max: 0.95, step: 0.05, show: x => pct(x, 0) }], sweep: { key: 'share', path: [0.1, 0.9], ms: 4500 },
      try: { say: 'take an arrow that is right 80% of the time and find the fastest split.', show: { right: 0.8, share: 0.67 }, ok: s => Math.abs(s.right - 0.8) < 0.01 && Math.abs(s.share - best12(s.right)) < 0.025, won: 'About two thirds. It pays to keep some attention on the other side.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Can you see the change?</h2><p>Two pictures take turns. They are the same, except for <b>one</b> thing. Press Start and click on what changes. With the short grey flash in between it is surprisingly hard. Then switch the flash off and try again.</p>
      <p><button id="go11" class="solid">Start</button> <button id="tell11" class="quiet">Show me</button></p>
      <div class="pick"><span>Grey flash in between</span><div id="gap11"><button data-k="yes">On</button><button data-k="no">Off</button></div></div>
      <p id="note11" aria-live="polite"></p><p id="best11"></p><p><small>The picture changes less than twice a second.</small></p></div>
      <div><canvas id="town11" style="aspect-ratio:1.4;cursor:crosshair" role="img" aria-label="A drawing of a town that switches between two versions"></canvas></div></div>`,
    mount() {
      const pad = $('town11'), E = easel(pad); let deal = Math.floor(Math.random() * 900) + 1, gap = 'yes', on = false, t0 = 0, timer = 0, found = null, note = 'Press Start when you are ready.', hue = null; const times = { yes: [], no: [] };
      const colours = () => { hue = Object.fromEntries(['q', 'k', 'v', 'soft', 'bg', 'ink', 'card'].map(n => [n, E.hue(n)])); };
      // Houses in rows, each with a roof, a door and some windows. One part of one house changes.
      const make = () => { const r = Stat.rng(deal), H = Sig.make(15, i => ({ x: (i % 5 + 0.5) / 5 + (r() - 0.5) * 0.03, y: (Math.floor(i / 5) + 0.93) / 3, w: 0.1 + r() * 0.05, h: 0.13 + r() * 0.07, wall: ['q', 'k', 'v', 'soft'][Math.floor(r() * 4)], roof: ['ink', 'k', 'q'][Math.floor(r() * 3)], win: 1 + Math.floor(r() * 3), chimney: r() < 0.6 })), who = Math.floor(r() * 15), what = ['chimney', 'win', 'wall'][Math.floor(r() * 3)], B = H.map(h => ({ ...h })); if (what === 'chimney') B[who].chimney = !B[who].chimney; else if (what === 'win') B[who].win = B[who].win % 3 + 1; else B[who].wall = B[who].wall === 'q' ? 'k' : 'q'; return { H, B, who, what }; };
      let world = make();
      function draw() {
        const [W, T] = E.begin(); if (!W) return; const c = E.c, t = on ? performance.now() - t0 : 0, turn = 720, k = Math.floor(t / turn) % 2, blank = on && gap === 'yes' && t % turn > turn - 150;
        c.fillStyle = blank ? hue.soft : hue.bg; c.globalAlpha = blank ? 0.45 : 1; c.fillRect(0, 0, W, T); c.globalAlpha = 1;
        if (!blank) for (const h of k ? world.B : world.H) { const x = h.x * W, y = h.y * T, w = h.w * W, q = h.h * T; if (h.chimney) { c.fillStyle = hue.ink; c.fillRect(x + w * 0.18, y - q * 1.55, w * 0.14, q * 0.5); } c.globalAlpha = 0.55; c.fillStyle = hue[h.wall]; c.fillRect(x - w / 2, y - q, w, q); c.globalAlpha = 0.9; c.fillStyle = hue[h.roof]; c.beginPath(); c.moveTo(x - w * 0.6, y - q); c.lineTo(x, y - q * 1.6); c.lineTo(x + w * 0.6, y - q); c.fill(); c.globalAlpha = 1; c.fillStyle = hue.card; for (let i = 0; i < h.win; i++) c.fillRect(x - w * 0.4 + i * w * 0.29, y - q * 0.82, w * 0.2, q * 0.26); c.fillStyle = hue.ink; c.fillRect(x - w * 0.09, y - q * 0.4, w * 0.18, q * 0.4); }
        if (found) { const h = world.H[world.who]; c.beginPath(); c.arc(h.x * W, (h.y - h.h * 0.75) * T, Math.max(h.w * W, h.h * T) * 0.95, 0, 7); c.strokeStyle = hue.v; c.lineWidth = 4; c.stroke(); }
      }
      function tell() { for (const b of $('gap11').children) b.setAttribute('aria-pressed', b.dataset.k === gap); $('note11').textContent = note; $('go11').textContent = found ? 'Next picture' : on ? 'Stop' : 'Start'; $('tell11').disabled = !on || !!found; $('best11').textContent = ['yes', 'no'].filter(k => times[k].length).map(k => `${k === 'yes' ? 'With' : 'Without'} the flash: ${n2(Stat.mean(times[k]), 1)} s on average.`).join(' '); draw(); }
      const stop = () => { clearInterval(timer); on = false; }, begin = () => { on = true; found = null; t0 = performance.now(); note = 'Look for the change and click on it.'; clearInterval(timer); timer = setInterval(() => { if (!pad.isConnected) return stop(); draw(); }, 40); };
      $('go11').onclick = () => { if (found) { deal++; world = make(); begin(); } else if (on) { stop(); note = 'Stopped.'; } else begin(); tell(); };
      $('gap11').onclick = e => { const b = e.target.closest('button'); if (!b) return; gap = b.dataset.k; if (on) { deal++; world = make(); begin(); } tell(); };
      const part = () => ({ chimney: 'the chimney', win: 'the windows', wall: 'the colour of the wall' })[world.what];
      $('tell11').onclick = () => { found = 'told'; note = `It was ${part()} of this house.`; tell(); };
      pad.onclick = e => { if (!on || found) return; const [x, y] = E.at(e), i = world.H.map((h, i) => [Math.hypot(x - h.x, (y - h.y + h.h * 0.75) * 0.8), i]).sort((a, b) => a[0] - b[0])[0][1]; if (i === world.who) { const t = (performance.now() - t0) / 1000; times[gap].push(t); found = 'yes'; note = `Found after ${n2(t, 1)} seconds: ${part()}.`; } else note = 'Not this house. Keep looking.'; tell(); };
      colours(); tell(); return () => { colours(); draw(); };
    } },
  builder: {
    inputs: { s: { name: 'Spread', cls: 'q', about: 'How uncertain one sense is.', get: s => s.sa ** 2 + 0.4 }, t: { name: 'Trust', cls: 'v', about: 'How reliable the eyes and the ears are.', get: s => s.trust.map(v => v * v + 0.2) }, m: { name: 'What they say', cls: 'k', about: 'The place according to the eyes and to the ears.', get: s => s.says },
      d: { name: 'Drives', cls: 'k', about: 'How strongly three things in view push.', get: s => s.drive.map(v => v * v + 0.1) } },
    vary: ['sa', 'trust', 'says', 'drive'], blocks: ['square', 'over', 'dot', 'sum', 'divide', 'scale'],
    tasks: [
      { name: 'Reliability', say: 'Square the spread and take one over it.', goal: s => 1 / (s.sa ** 2 + 0.4) ** 2, recipe: { q: ['square', 's'], y: ['over', 'q'], o: ['out', 'y'] }, remove: ['q'], done: 'Half the spread means four times the reliability.' },
      { name: 'Join two clues', say: 'Multiply what they say by the trust and add up. Then divide by all the trust together.', goal: s => { const t = s.trust.map(v => v * v + 0.2); return V.dot(t, s.says) / (t[0] + t[1]); }, recipe: { p: ['dot', 't', 'm'], a: ['sum', 't'], y: ['divide', 'p', 'a'], o: ['out', 'y'] }, remove: ['a'], done: 'This is why the puppet seems to speak.' },
      { name: 'The contest', say: 'Divide every drive by the sum of all drives: take one over the sum and scale with it.', goal: s => { const d = s.drive.map(v => v * v + 0.1), t = d.reduce((a, b) => a + b, 0); return d.map(v => v / t); }, recipe: { a: ['sum', 'd'], r: ['over', 'a'], y: ['scale', 'r', 'd'], o: ['out', 'y'] }, remove: ['a'], done: 'If one gets stronger, all the others get weaker.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(2)

# two clues about one place: ears at -4 degrees, eyes at +4
ears, eyes = 3.0, ${n2(s.blur)}
t = np.array([1 / ears**2, 1 / eyes**2])          # reliability
w = t / t.sum()
print("weights of ears and eyes", w.round(3))
print("the voice is heard at %.2f, spread %.2f" % (w @ [-4, 4], t.sum() ** -0.5))

# check it: many tries, joined with these weights
tries = np.stack([rng.normal(-4, ears, 50000), rng.normal(4, eyes, 50000)])
both = w @ tries
print("measured: %.2f, spread %.2f" % (both.mean(), both.std()))

# searching for something that differs in two ways
for n in (4, 8, 16, 32):
    looks = rng.integers(1, n + 1, 20000)         # it is found after this many
    print("%2d letters: there %.0f ms, not there %.0f ms" % (n, 350 + 25 * looks.mean(), 350 + 25 * n))

# two things compete, attention pushes the first
drive = np.array([0.6 * ${n2(s.boost)}, 1.0])
print("firing", (drive / (0.25 + drive.sum())).round(3))`,
  about: '<p>The topics follow the original: seeing as guessing, light from above, colour constancy, joining clues, Gestalt rules, search and binding, theories of selective attention, biased competition and cueing. The hidden fish, the two senses with one cup, the bet on the arrow, the change game and the block builder are additions. Statements about what most people see are typical, so yours may differ.</p>',
});
}
