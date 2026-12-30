{
// Step 1: metres until the car stands. A dry road lets it brake with 7 m/s², a wet one with 4.
const halt1 = s => { const v = within(s.kmh, 10, 130) / 3.6, b = s.wet === 'yes' ? 4 : 7, t = within(s.react, 0.1, 2.5); return { v, think: v * t, brake: v * v / (2 * b), all: Motion.stop(v, t, b) }; };
// Step 2: a cyclist rides 5 m/s and bends to the left by a few degrees per second.
const ride2 = (w, t) => (Math.abs(w) < 1e-4 ? [0, 5 * t] : [-5 / w * (1 - Math.cos(w * t)), 5 / w * Math.sin(w * t)]), guess2 = s => { const w = within(s.bend2, 0, 30) * Math.PI / 180, T = within(s.ahead2, 1, 5), u = s.model2 === 'bend' ? w : 0; return { w, T, u, off: V.len(V.sub(ride2(w, T), ride2(u, T))) }; };
// Step 3: guesses for a car at a crossing, best guess first. Each number bends the way to one side.
const WAYS3 = [0, 1, -1, 0.5, -0.5, 1.3], way3 = b => span(0, 1, 24).map(t => [2.2 * b * t * t, 0.5 + (4 - 1.5 * Math.min(1, Math.abs(b))) * t]), miss3 = (a, b) => Stat.mean(way3(a).map((p, i) => V.len(V.sub(p, way3(b)[i])))) * 3, TRUTH3 = { straight: 0.08, right: 0.92, left: -0.95 }, best3 = s => { const g = WAYS3.slice(0, Math.round(within(s.guesses, 1, 6))), d = g.map(b => miss3(b, TRUTH3[s.truth] ?? 0)); return { g, d, i: d.indexOf(Math.min(...d)), min: Math.min(...d) }; };
// Step 4: a path like a rubber band between two parked cars and one thing that you can move.
const CARS4 = [[-1.5, 2.95, 0.45], [2.0, 1.6, 0.45]], band4 = Stat.keep((x, y, room) => { const st = [...CARS4, [x, y, 0.4]], X = Motion.bend(Sig.make(25, i => [-3 + 0.25 * i, 2.3 + 0.012 * Math.sin(2.1 * i)]), st, { room, rounds: 700 }); return { st, X, gap: Motion.gap(X, st), rough: Motion.rough(X) }; }, 40), b4 = s => band4(+within(s.stone[0], -2.4, 2.4).toFixed(2), +within(s.stone[1], 0.7, 4).toFixed(2), +within(s.room4, 0, 0.6).toFixed(2));
// Step 5: 25 paths that end somewhere else across the road. Each gets points for what is bad about it.
const FAN5 = span(-1.8, 1.8, 24), path5 = o => span(0, 1, 30).map(t => [-3 + 6 * t, 2.4 + o * (t < 0.6 ? (1 - Math.cos(Math.PI * t / 0.6)) / 2 : 1)]), BLOCK5 = [[1.0, 2.35, 0.5], [2.3, 3.75, 0.45]], fan5 = s => { const A = FAN5.map(o => { const P = path5(o), gap = Motion.gap(P, BLOCK5); return { o, P, gap, cost: within(s.wsafe, 0, 10) * Math.max(0, 0.6 - gap) + within(s.wcalm, 0, 10) * o * o * 0.5 + 0.001 * Math.abs(o - 0.1) }; }), i = A.reduce((b, a, k) => (a.cost < A[b].cost ? k : b), 0); return { A, i, win: A[i], top: Math.max(...A.map(a => a.cost), 1e-9) }; };
// Step 6: the car in front brakes with 8 m/s², you brake with 6 after a second.
const chase6 = s => { const v = within(s.kmh6, 30, 150) / 3.6, g = v * within(s.gap6, 0.3, 3), pos = (t, wait, b) => { const u = Math.max(0, t - wait), e = v / b; return v * Math.min(t, wait) + (u < e ? v * u - b * u * u / 2 : v * v / (2 * b)); }, T = span(0, 8, 160), F = T.map(t => g + pos(t, 0, 8)), M2 = T.map(t => pos(t, 1, 6)), left = Math.min(...T.map((_, i) => F[i] - M2[i])); return { v, g, T, F, M2, left }; };
// Step 7: two pupils on a winding road. One repeats the last move, the other looks at the road but has a shaky hand.
const ROAD7 = t => 0.8 * Math.sin(t / 9) + 0.35 * Math.sin(t / 4.7 + 1), MOVE7 = t => ROAD7(t + 1) - ROAD7(t), drive7 = Stat.keep((who, test) => { const r = Stat.rng(9), n = 80, Y = [ROAD7(0)]; let sum = 0, last = MOVE7(0); for (let t = 0; t < n; t++) { const y = test === 'closed' ? Y[t] : ROAD7(t), d = who === 'habit' ? (test === 'closed' ? last : MOVE7(Math.max(0, t - 1))) : MOVE7(t) + 0.3 * (ROAD7(t) - y) + 0.045 * Stat.gauss(r); sum += Math.abs(d - MOVE7(t)); last = d; Y.push(y + d); } return { Y, off: Math.max(...Y.map((y, t) => Math.abs(y - ROAD7(t)))), paper: sum / n }; });
// Step 8: no bad accident in N miles means: the true rate is below 3 / N (95% sure).
const miles8 = s => { const c = within(s.fleet, 100, 10000), y = within(s.years, 0.5, 10), N = c * y * 0.06; return { N, rate: 3 / N * 100 }; };
// Step 9: three computers vote. Sometimes one cause hits all three.
const vote9 = s => { const p = within(s.fail, 0.1, 5) / 100, c = within(s.same9, 0, 1) / 100; return { p, c, one: c + (1 - c) * p, three: c + (1 - c) * Motion.two(p) }; };
// Step 10: who does what on each level.
const LEVEL10 = [['you', 'you', 'you'], ['both', 'you', 'you'], ['car', 'you', 'you'], ['car', 'car', 'you'], ['car', 'car', 'car'], ['car', 'car', 'car']], l10 = s => within(+s.level, 0, 5);

Kit.add({
  id: 'drive', tab: 'Drive', title: 'Drive a car without a driver',
  intro: 'A car that drives itself asks the same questions ten times a second: What is around me? What will the others do? Where do I go? The sums behind the answers are not hard. Hard is that they must be right nearly always, also on the strangest day.',
  state: { kmh: 50, react: 1.5, wet: 'no', bend2: 20, ahead2: 3, model2: 'straight', guesses: 1, truth: 'right', stone: [0.2, 2.35], room4: 0, wsafe: 0, wcalm: 3, kmh6: 100, gap6: 0.8, pupil: 'habit', test7: 'open', fleet: 500, years: 1, fail: 1, same9: 0.5, level: '2', vb: 20, tb: 30, bb: 14, p0: [0, 0], vv: [3, 1], tt: 2, x0: [0, 0], x1: [1, 0.2], x2: [2, 1.4] },
  steps: [
    { name: 'How far until it stands?', title: 'A child runs onto the road', ...DESK,
      text: 'Before a car brakes, somebody has to <b>notice</b>. Meanwhile it rolls on at full speed (blue). Only then the brakes bite (orange). A child stands <b>30 metres</b> away. Change the speed. If you drive twice as fast, the braking part becomes <b>four times</b> as long!',
      draw: s => { const q = halt1(s), X = m => -3 + 6 * Math.min(1.03, m / 100), ok = q.all < 30; return [slab('road', [-3.2, 3.2, 1.9, 2.9], 'soft', { alpha: 1 }), slab('a', [X(0), X(q.think), 2.05, 2.75], 'q', { alpha: 2 }), slab('b', [X(q.think), X(q.all), 2.05, 2.75], 'k', { alpha: 2.4 }), ...carTop('c', [X(0) + 0.1, 2.4], 0, 'ink', 0.7), segs('body', [[X(30), 2.95], [X(30), 3.4]], ok ? 'ink' : 'v', { w: 7 }), disc('head', [X(30), 3.6], 0.15, ok ? 'ink' : 'v', { alpha: 5 }), segs('l', [[X(30), 1.8], [X(30), 2.95]], ok ? 'ink' : 'v', { w: 2 }), ...[0, 30, 60, 100].map(m => tag('m' + m, X(m), 1.5, m + ' m', { size: 13 }))]; },
      rows: s => { const q = halt1(s); return [['Rolls on', `${n2(q.think, 0)} m`], ['Brakes', `${n2(q.brake, 0)} m`], ['Stands after', `<b>${n2(q.all, 0)} m</b>`], ['The child', q.all < 30 ? 'is safe' : '<b>is hit</b>']]; },
      more: 'The rule is <i>speed × reaction time + speed² ÷ (2 × braking)</i>. A machine can notice within a few tenths of a second, while people often need 1.5. That helps with the blue part only. The orange part belongs to the tyres and the road, and no computer can shorten it. So looking far ahead matters more than quick thinking.',
      controls: [{ key: 'kmh', label: 'Speed, km/h', min: 10, max: 130, step: 1 }, { key: 'react', label: 'Notices after, s', min: 0.1, max: 2.5, step: 0.1 }, { type: 'choice', key: 'wet', label: 'Road', options: [['no', 'Dry'], ['yes', 'Wet']] }], sweep: { key: 'kmh', path: [10, 130], ms: 4500 },
      try: { say: 'drive 50 km/h or more on a wet road, and still stop for the child.', show: { kmh: 50, wet: 'yes', react: 0.3 }, ok: s => s.kmh >= 50 && s.wet === 'yes' && halt1(s).all < 30, won: 'Only a very quick driver can do that. A careful one simply drives slower.' } },
    { name: 'Where will she be?', title: 'Think ahead for others', ...DESK,
      text: 'You see a cyclist and must guess where she will be in a few seconds. The simple guess: she goes <b>straight on</b> as before (orange). For one second that works well. But she is <b>turning</b> (blue), and with every second the guess gets worse. A better guess also keeps the <b>bend</b>.',
      draw: s => { const q = guess2(s), k = 0.17, c = p => [1.6 + k * p[0], 0.7 + k * p[1]], L = (w, id, col, more) => path(id, span(0, q.T, 40).map(t => c(ride2(w, t))), col, more); return [L(q.w, 't', 'q', { w: 6, alpha: 0.5 }), L(q.u, 'g', 'k', { w: 3, dash: [8, 7] }), segs('e', [c(ride2(q.w, q.T)), c(ride2(q.u, q.T))], 'v', { w: 3 }), dots('s', [c([0, 0])], 'ink', { size: 9 }), dots('a', [c(ride2(q.w, q.T))], 'q', { size: 9 }), dots('b', [c(ride2(q.u, q.T))], 'k', { size: 9 }), dots('m', span(1, 5, 4).filter(t => t < q.T).map(t => c(ride2(q.w, t))), 'q', { size: 5 })]; },
      rows: s => { const q = guess2(s); return [['Guess is off by', q.off, { max: 25, col: 'v' }]]; }, worked: 'In metres. Dots: each second.',
      more: 'For the next second "goes on as before" is hard to beat. For three seconds and more a model needs hints: the lane, the traffic lights, where she looks, who has the right of way. Modern networks put cars, people and lane lines as tokens into one <b>transformer</b>, so that everybody can pay attention to everybody.',
      controls: [{ type: 'choice', key: 'model2', label: 'The guess', options: [['straight', 'Goes straight on'], ['bend', 'Keeps the bend']] }, { key: 'ahead2', label: 'Seconds ahead', min: 1, max: 5, step: 0.1 }, { key: 'bend2', label: 'She turns, degrees per s', min: 0, max: 30, step: 1 }], sweep: { key: 'ahead2', path: [1, 5], ms: 4000 },
      try: { say: 'she turns 15 degrees per second or more. Be less than 1 m off after 4 seconds.', show: { bend2: 20, ahead2: 4, model2: 'bend' }, ok: s => { const q = guess2(s); return s.bend2 >= 15 && q.T >= 4 && q.off < 1; }, won: 'One more thing noticed, and the guess holds four times longer.' } },
    { name: 'More than one future', title: 'It may turn left, or right, or go on', ...DESK,
      text: 'A car comes to a crossing. Nobody knows what it will do. If you allow only <b>one guess</b>, you bet on straight on, and sometimes you are badly wrong. So give <b>several</b> futures, and be careful with all of them. Choose what the car really does (blue), and add guesses.',
      draw: s => { const q = best3(s); return [path('t', way3(TRUTH3[s.truth] ?? 0), 'q', { w: 13, alpha: 0.3 }), ...q.g.map((b, i) => path('g' + i, way3(b), i === q.i ? 'k' : 'soft', { w: i === q.i ? 4 : 2.4, dash: i === q.i ? undefined : [7, 6] })), ...carTop('c', [0, 0.35], Math.PI / 2, 'ink', 0.8)]; },
      rows: s => { const q = best3(s); return [['Best guess is off by', q.min, { max: 5, col: 'v' }]]; }, worked: 'In metres, on average along the way.',
      more: 'This score is called <b>minADE</b>: take all K guesses, and count only the best one. Beware: it always gets better with more guesses, even with silly ones. So a second question belongs to it: how <b>likely</b> is each guess? A planner that fears every possible future would never drive off.',
      controls: [{ key: 'guesses', label: 'Number of guesses', min: 1, max: 6, step: 1 }, { type: 'choice', key: 'truth', label: 'The car really goes', options: [['left', 'Left'], ['straight', 'Straight'], ['right', 'Right']] }], sweep: { key: 'guesses', path: [1, 4], ms: 3500, whole: true },
      try: { say: 'the car turns left. Be less than half a metre off.', show: { truth: 'left', guesses: 3 }, ok: s => s.truth === 'left' && best3(s).min < 0.5, won: 'The third guess was the one that counted.' } },
    { name: 'A path like a rubber band', title: 'Smooth, but not too near', ...DESK, hint: 'Drag the circled point.',
      text: 'Imagine the path as a <b>rubber band</b> between start and goal. It wants to be smooth. Every thing on the road <b>pushes it away</b>. The computer lets the two forces pull until nothing moves any more. Drag the orange thing, and ask for more <b>room</b>.',
      draw: s => { const q = b4(s), bad = q.gap < 0; return [slab('road', [-3.2, 3.2, 0.6, 4.2], 'soft', { alpha: 0.6 }), ...q.st.slice(0, 2).map((c, i) => disc('c' + i, c, c[2], 'ink', { alpha: 2.5 })), disc('m', q.st[2], 0.4, bad ? 'v' : 'k', { alpha: 2.5 }), path('p', q.X, bad ? 'v' : 'q', { w: 4.5 }), dots('d', q.X, bad ? 'v' : 'q', { size: 3.5 }), dots('s', [q.X[0], q.X.at(-1)], 'ink', { size: 8 }), dots('g', [q.st[2].slice(0, 2)], 'k', { size: 7, grab: 'stone' })]; },
      rows: s => { const q = b4(s); return [['Closest to a thing', q.gap < 0 ? '<b>touches it</b>' : `${n2(q.gap * 100, 0)} cm`], ['Bends', q.rough, { max: 0.5, col: 'k' }]]; },
      more: 'Smoothness is measured with <i>p₀ − 2p₁ + p₂</i> for three neighbours: 0 if they lie evenly on a line. The sum of these squares and a penalty for being too near is pushed down with <b>gradient descent</b>. It has a weak spot: the band stays on the side where it started, even if the other side is better. So one first searches roughly, and then smooths.',
      controls: [{ key: 'room4', label: 'Room to keep, m', min: 0, max: 0.6, step: 0.05 }], sweep: { key: 'room4', path: [0, 0.3], ms: 3500 },
      try: { say: 'leave the orange thing near the middle of the road, and keep at least 30 cm away from everything.', show: { stone: [0.2, 2.35], room4: 0.5 }, ok: s => s.stone[1] >= 2 && s.stone[1] <= 2.7 && Math.abs(s.stone[0]) < 2.4 && b4(s).gap >= 0.3, won: 'You asked for a bit more room than you needed. The forces meet halfway.' } },
    { name: 'Try 25, take the best', title: 'Points for bad driving', ...DESK,
      text: 'Another way: draw <b>25 possible paths</b> and give each one bad points. Points for being too <b>near</b> something, points for a big <b>swerve</b>. The path with the fewest points wins (thick). What matters is how you <b>weigh</b> them. At the moment nobody cares about crashes!',
      draw: s => { const q = fan5(s), bad = q.win.gap < 0; return [slab('road', [-3.2, 3.2, 0.5, 4.3], 'soft', { alpha: 0.6 }), ...q.A.map((a, i) => path('p' + i, a.P, 'soft', { w: 1.4, alpha: 0.25 + 0.6 * (1 - a.cost / q.top) })), ...BLOCK5.map((b, i) => disc('b' + i, b, b[2], 'ink', { alpha: 2.6 })), path('w', q.win.P, bad ? 'v' : 'q', { w: 5.5 }), ...carTop('c', [-3, 2.4], 0, 'k', 0.8)]; },
      rows: s => { const q = fan5(s); return [['The winner', q.win.gap < 0 ? '<b>crashes</b>' : `passes with ${n2(q.win.gap * 100, 0)} cm of room`], ['Swerves by', `${n2(Math.abs(q.win.o), 1)} m`]]; },
      more: 'Such planners are popular, because you can read why a path won. Real ones use many more points: progress, traffic rules, comfort, distance to predicted futures. New systems <b>learn</b> the weights from good drivers, or even learn one network from camera to path (<b>end to end</b>). Then it drives more naturally, but it is harder to say why.',
      controls: [{ key: 'wsafe', label: 'Fear of being near', min: 0, max: 10, step: 0.5 }, { key: 'wcalm', label: 'Dislike of swerving', min: 0, max: 10, step: 0.5 }], sweep: { key: 'wcalm', path: [10, 1], ms: 4000 },
      try: { say: 'let the winner keep 30 cm of room or more.', show: { wsafe: 10, wcalm: 1 }, ok: s => fan5(s).win.gap >= 0.3, won: 'The same 25 paths, other weights. So values become driving.' } },
    { name: 'Keep your distance', title: 'What if the one in front brakes hard?', ...DESK,
      text: 'You follow a car. Suddenly it brakes with all its might. You notice <b>one second</b> later, and your brakes are a bit weaker. Follow the two lines: blue is the car in front, orange is you. If they touch, it <b>crashes</b>. How many seconds of distance do you need?',
      draw: s => { const q = chase6(s), top = Math.max(...q.F, ...q.M2) * 1.03, P = [-3, 3.1, 0.8, 3.5], c = (t, v) => inPane(P, t / 8, v / top); const k = q.T.findIndex((_, i) => q.F[i] - q.M2[i] <= 0); return [zero('z', P), path('f', q.T.map((t, i) => c(t, q.F[i])), 'q', { w: 4 }), path('m', q.T.map((t, i) => c(t, q.M2[i])), 'k', { w: 4 }), ...(k >= 0 ? [dots('x', [c(q.T[k], q.F[k])], 'v', { size: 13 }), tag('tx', c(q.T[k], 0)[0] + 0.25, c(q.T[k], q.F[k])[1] - 0.45, 'crash', { size: 15, col: 'v', align: 'left' })] : []), ...[0, 4, 8].map(t => tag('t' + t, c(t, 0)[0] - (t === 8 ? 0.15 : 0), 0.45, t + ' s', { size: 13 }))]; },
      rows: s => { const q = chase6(s); return [['Distance', `${n2(q.g, 0)} m`], ['In the end', q.left > 0 ? `${n2(q.left, 0)} m are left` : '<b>crash</b>']]; }, worked: 'Upwards: metres along the road.',
      more: 'Driving schools teach the <b>two-second rule</b>. An automatic distance control does the same: it measures the gap with radar and steers towards a fixed number of seconds. In simulators many such simple drivers, each with its own patience, already make traffic jams that come from nowhere.',
      controls: [{ key: 'gap6', label: 'Distance in seconds', min: 0.3, max: 3, step: 0.1 }, { key: 'kmh6', label: 'Speed, km/h', min: 30, max: 150, step: 5 }], sweep: { key: 'kmh6', path: [30, 150], ms: 4500 },
      try: { say: 'at 100 km/h or more avoid the crash, with 2 seconds or less.', show: { kmh6: 100, gap6: 1.8 }, ok: s => s.kmh6 >= 100 && s.gap6 <= 2.001 && chase6(s).left > 0, won: 'So the old rule is right, just.' } },
    { name: 'Good marks, bad driver', title: 'The test that fools you', ...DESK,
      text: 'Two pupils are tested. On <b>paper</b>, they are put back on the right road after every move, and we compare the next move with the teacher. The pupil who just <b>repeats the last move</b> gets the better mark! Now let both <b>really drive</b>, with their own mistakes.',
      draw: s => { const q = drive7(s.pupil, s.test7), c = (y, t) => [-3.1 + 6.2 * t / 80, 2.5 + within(y, -2.1, 2.1)]; return [path('r', q.Y.map((_, t) => c(ROAD7(t), t)), 'soft', { w: 26, alpha: 0.25 }), path('m', q.Y.map((_, t) => c(ROAD7(t), t)), 'white', { w: 1.8, dash: [7, 7] }), path('y', q.Y.map((y, t) => c(y, t)), q.off > 0.4 ? 'v' : 'q', { w: 3.4 })]; },
      rows: s => { const q = drive7(s.pupil, s.test7); return [['Move differs from teacher by', drive7(s.pupil, 'open').paper * 100, { max: 6, col: 'k' }], ['Furthest from the middle', Math.min(9, q.off), { max: 4, col: 'v' }]]; }, worked: 'The first number is the mark on paper, in hundredths. Smaller is better.',
      more: 'The paper test is called <b>open loop</b>, real driving <b>closed loop</b>. The habit pupil has learned a shortcut: in recordings, the next move nearly always looks like the last one. Only in closed loop do the pupil\'s own mistakes come back. That is why companies test in simulators where the other cars react, before they test on the road.',
      controls: [{ type: 'choice', key: 'pupil', label: 'Pupil', options: [['habit', 'Repeats the last move'], ['look', 'Looks at the road']] }, { type: 'choice', key: 'test7', label: 'Test', options: [['open', 'On paper'], ['closed', 'Real driving']] }],
      try: { say: 'find the pupil who stays on the road in real driving.', show: { pupil: 'look', test7: 'closed' }, ok: s => s.test7 === 'closed' && drive7(s.pupil, 'closed').off < 0.4, won: 'The mark on paper was worse, but the driving is better.' } },
    { name: 'How many miles are enough?', title: 'Nothing happened. Is that a proof?', ...DESK,
      text: 'Bad accidents are <b>rare</b>. So a few quiet weeks prove little. A rule of thumb says: if nothing happened in N miles, the true rate may still be up to <b>3 in N</b>. Assume that people cause one deadly accident in <b>100 million miles</b>. How long must how many cars drive, to show that they are better?',
      draw: s => { const q = miles8(s), P = [-3, 3.1, 1.1, 3.2], top = 5, f = N => Math.min(top, 300 / N); return [zero('z', P), path('h', [inPane(P, 0, 1 / top), inPane(P, 1, 1 / top)], 'q', { w: 3, dash: [8, 6] }), path('c', span(60, 1000, 160).map(N => inPane(P, N / 1000, f(N) / top)), 'k', { w: 3.4 }), dots('d', [inPane(P, Math.min(1, q.N / 1000), f(Math.max(1, q.N)) / top)], 'v', { size: 11 }), tag('t', 3.05, inPane(P, 0, 1 / top)[1] + 0.27, 'people', { size: 14, align: 'right', col: 'q' }), ...[0, 500, 1000].map(v => tag('m' + v, inPane(P, v / 1000, 0)[0] - (v === 1000 ? 0.1 : 0), 0.72, String(v), { size: 13 })), tag('u', 0, 0.3, 'million miles without an accident', { size: 13 })]; },
      rows: s => { const q = miles8(s); return [['Miles driven', `${n2(q.N, 0)} million`], ['Rate may still be up to', `<b>${n2(q.rate, q.rate < 10 ? 1 : 0)}</b> in 100 million`]]; }, worked: 'Each car drives 60,000 miles a year.',
      more: 'The 3 comes from <i>e⁻³ ≈ 5%</i>: if the rate were higher, silence for so long would be very unlikely. After every change of the software, strictly speaking, you start again at zero. So there are other ways as well: count small near misses, drive billions of miles in simulators, and test the rare hard cases on purpose.',
      controls: [{ key: 'fleet', label: 'Cars', min: 100, max: 10000, step: 100 }, { key: 'years', label: 'Years', min: 0.5, max: 10, step: 0.5 }], sweep: { key: 'years', path: [0.5, 9], ms: 4000 },
      try: { say: 'show within 2 years that the cars are better than people.', show: { fleet: 3000, years: 2 }, ok: s => s.years <= 2 && miles8(s).rate < 1, won: 'Thousands of cars, and not one deadly accident. That is what it takes.' } },
    { name: 'Two out of three', title: 'Let three computers vote', ...DESK,
      text: 'One computer fails now and then. So build in <b>three</b> and let them <b>vote</b>: a mistake counts only if two of them make it. That helps enormously, as long as they fail for <b>different reasons</b>. If all three run the same faulty program, they vote together for the wrong answer.',
      draw: s => { const q = vote9(s), P = [-3, 3.1, 0.9, 3.4], y = p => within((Math.log10(Math.max(1e-7, p)) + 7) / 6, 0.01, 1), B = [['one', q.one, 'soft'], ['three', q.three, q.three < 5e-4 ? 'q' : 'v'], ['three, never the same cause', Motion.two(q.p), 'q']]; return [zero('z', P), ...B.flatMap(([n, p, col], i) => { const x = -1.95 + i * 2, t = inPane(P, 0, y(p))[1]; return [slab('b' + i, [x - 0.5, x + 0.5, 0.9, t], col, { alpha: i === 2 ? 1 : 3 }), tag('v' + i, x, t + 0.28, p < 1e-6 ? 'under 0.0001%' : `${+(p * 100).toPrecision(2)}%`, { size: 15, col: 'ink' }), tag('n' + i, x, 0.58, ['one', 'three', 'three, ideal'][i], { size: 14 })]; })]; },
      rows: s => { const q = vote9(s); return [['Voting makes it better by', `<b>${n2(q.one / Math.max(1e-12, q.three), 0)} times</b>`]]; }, worked: 'Each step up in the picture means ten times more.',
      more: 'If each fails with chance p, two of three fail together with <i>3p² − 2p³</i>. From 1% that makes 0.03%. A shared cause cannot be voted away. So engineers use different sensors, different chips and sometimes programs from different teams. Aeroplanes have worked like this for a long time.',
      controls: [{ key: 'fail', label: 'One fails, %', min: 0.1, max: 5, step: 0.1 }, { key: 'same9', label: 'Same cause for all, %', min: 0, max: 1, step: 0.01 }], sweep: { key: 'fail', path: [5, 0.1], ms: 4000 },
      try: { say: 'each computer fails in 1% or more. Bring the three below 0.05%.', show: { fail: 1, same9: 0 }, ok: s => s.fail >= 0.999 && vote9(s).three < 5e-4, won: 'Three weak ones make a strong one, if they are truly different.' } },
    { name: 'Who is driving?', title: 'From level 0 to level 5', ...DESK,
      text: 'People speak of six <b>levels</b>. The important question is not how clever the car is, but <b>who has to watch</b>. Up to level 2 that is always <b>you</b>, even if the car steers. On level 3 you may look away, but must take over when it calls. Go through the levels.',
      draw: s => { const L = LEVEL10[l10(s)]; return ['Steers and brakes', 'Watches the road', 'Steps in if it gets hard'].flatMap((n, i) => { const y = 3.8 - i * 1.3, w = L[i]; return [tag('n' + i, -3, y + 0.45, n, { size: 15, align: 'left', col: 'ink' }), slab('y' + i, [-3, -0.05, y - 0.24, y + 0.24], w === 'car' ? 'soft' : 'k', { alpha: w === 'car' ? 0.6 : 4 }), slab('c' + i, [0.05, 3, y - 0.24, y + 0.24], w === 'you' ? 'soft' : 'q', { alpha: w === 'you' ? 0.6 : 4 }), tag('ty' + i, -1.52, y, 'you', { size: 14, col: w === 'car' ? 'soft' : 'white' }), tag('tc' + i, 1.52, y, 'the car', { size: 14, col: w === 'you' ? 'soft' : 'white' })]; }); },
      rows: s => { const l = l10(s); return [['Level', `<b>${l}</b>`], ['May you sleep?', ['no', 'no', 'no', 'no, it may call you', 'yes, in its area', 'yes'][l]], ['Where', l < 3 ? 'it helps where it can' : l < 5 ? 'only in its area' : 'everywhere']]; },
      more: 'The area where a system is allowed to drive is called its <b>operational design domain</b>: certain streets, certain weather, a top speed. A robot taxi without a driver is level 4: excellent in its city, helpless in the next. Level 5 would be everywhere and always. Nobody has built it so far.',
      controls: [{ type: 'choice', key: 'level', label: 'Level', options: [['0', '0'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] }],
      try: { say: 'find the lowest level at which you may sleep.', show: { level: '4' }, ok: s => l10(s) === 4, won: 'Level 4, but only inside its area.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Be the planner</h2><p><b>Drag the points</b> so that the way to the flag is short, smooth and keeps away from the parked things. Then let the computer improve <b>your</b> way. It can only polish what you give it: if you go round the wrong side, it stays there.</p><p><button id="better14" class="solid">Let the computer improve it</button> <button id="street14" class="quiet">New street</button> <button id="line14" class="quiet">Straight line</button></p><div class="row"><span>Length</span><span></span><span id="len14"></span></div><div class="row"><span>Bends</span><span class="bar"><b id="rough14" style="left:0;width:0;background:var(--k)"></b></span><span id="bend14"></span></div><div class="row"><span>Closest</span><span></span><span id="near14"></span></div><p id="line2say14" aria-live="polite"></p></div>
      <canvas id="town14" style="aspect-ratio:1.35;cursor:grab;touch-action:none" role="img" aria-label="A street from above with parked things and a way of draggable points"></canvas></div>`,
    mount() {
      const E = easel($('town14')), W = 6.6, H = 4.9, R = Math.random, A = [0.4, 2.45], Z = [6.2, 2.45], N = 9; let stones = [], X = [], held = -1, timer = 0, note = '';
      const straight = () => { X = Sig.make(N, i => V.mix(A, Z, i / (N - 1))); }, street = () => { stones = [[2.6 + 1.4 * R(), 2.2 + 0.5 * R(), 0.5]]; for (let t = 0; t < 400 && stones.length < 5; t++) { const a = [1.2 + 4.2 * R(), 0.6 + 3.7 * R(), 0.32 + 0.22 * R()]; if (stones.every(b => Math.hypot(a[0] - b[0], a[1] - b[1]) > a[2] + b[2] + 0.75)) stones.push(a); } straight(); };
      const fine = () => X.slice(1).flatMap((p, i) => span(0, 1, 8).map(t => V.mix(X[i], p, t))), state = () => ({ len: X.slice(1).reduce((s, p, i) => s + V.len(V.sub(p, X[i])), 0), rough: Motion.rough(X), gap: Motion.gap(fine(), stones) });
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const k = Math.min(w / W, h / H), at = p => [p[0] * k, h - p[1] * k], q = state(), col = E.hue(q.gap < 0 ? 'v' : 'q'); E.c.lineWidth = 1; E.c.strokeStyle = E.hue('line'); E.c.strokeRect(1, 1, W * k - 2, h - 2); stones.forEach(s => { E.c.globalAlpha = 0.55; E.dot(at(s), s[2] * k, E.hue('ink')); E.c.globalAlpha = 1; }); E.line(X.map(at), col, 4); X.forEach((p, i) => E.dot(at(p), i && i < N - 1 ? 8 : 6, i && i < N - 1 ? col : E.hue('ink'))); const [fx, fy] = at(Z); E.line([[fx, fy], [fx, fy - 34]], E.hue('ink'), 3); E.c.fillStyle = E.hue('k'); E.c.fillRect(fx - 22, fy - 34, 22, 14); };
      const tell = () => { const q = state(); $('len14').textContent = `${n2(q.len * 5, 1)} m`; $('bend14').textContent = n2(q.rough); $('rough14').style.width = Math.min(100, q.rough * 40) + '%'; $('near14').textContent = q.gap < 0 ? 'touches something' : `${n2(q.gap * 5, 1)} m`; $('line2say14').textContent = note; draw(); };
      const judge = () => { const q = state(); note = q.gap < 0 ? 'Pink: the way goes through something.' : q.gap < 0.15 ? 'Free, but very close.' : q.rough > 1 ? 'Free, but your passengers will feel sick.' : 'A good way!'; };
      const spot = e => { const r = $('town14').getBoundingClientRect(), k = Math.min(r.width / W, r.height / H); return [within((e.clientX - r.left) / k, 0.1, W - 0.1), within((r.height - (e.clientY - r.top)) / k, 0.1, H - 0.1)]; };
      $('town14').onpointerdown = e => { clearInterval(timer); const p = spot(e), D = X.map((x, i) => (i && i < N - 1 ? V.len(V.sub(x, p)) : 9)), i = D.indexOf(Math.min(...D)); if (D[i] > 0.6) { note = 'Take one of the points on the line.'; return tell(); } held = i; $('town14').setPointerCapture?.(e.pointerId); };
      $('town14').onpointermove = e => { if (held < 0) return; X[held] = spot(e); judge(); tell(); };
      $('town14').onpointerup = $('town14').onpointercancel = () => { if (held < 0) return; held = -1; judge(); tell(); };
      $('better14').onclick = () => { clearInterval(timer); let n = 0; note = 'It pulls the band smooth and pushes it away from things.'; timer = setInterval(() => { if (!$('town14')) return clearInterval(timer); X = Motion.bend(X, stones, { rounds: 12, smooth: 5, keep: 60, rate: 0.005, room: 0.32 }); if (++n >= 70) { clearInterval(timer); judge(); if (state().gap < 0) note = 'It got stuck. Pull a point to the other side and try again.'; } tell(); }, 30); };
      $('street14').onclick = () => { clearInterval(timer); street(); note = 'A new street.'; tell(); };
      $('line14').onclick = () => { clearInterval(timer); straight(); judge(); tell(); };
      street(); note = 'The straight line crashes. Pull the points around the things.'; tell(); return () => { if ($('town14')) draw(); };
    } },
  builder: {
    inputs: { v: { name: 'Speed', cls: 'q', about: 'In metres per second.', get: s => s.vb }, r: { name: 'Rolls on', cls: 'v', about: 'Metres it rolls before the brakes bite: speed times reaction time.', get: s => s.tb }, b: { name: '2 × braking', cls: 'k', about: 'Twice the braking, in m/s².', get: s => s.bb }, p: { name: 'Place', cls: 'q', about: 'Where the cyclist is now.', get: s => s.p0 }, w: { name: 'Velocity', cls: 'k', about: 'Metres per second in both directions.', get: s => s.vv }, h: { name: 'Seconds', cls: 'v', about: 'How far ahead you look.', get: s => s.tt },
      a: { name: 'Point 1', cls: 'q', about: 'A point of the way.', get: s => s.x0 }, m: { name: 'Point 2', cls: 'k', about: 'The next point.', get: s => s.x1 }, c: { name: 'Point 3', cls: 'v', about: 'The one after it.', get: s => s.x2 } },
    vary: ['vb', 'tb', 'bb', 'p0', 'vv', 'tt', 'x0', 'x1', 'x2'], blocks: ['times', 'divide', 'add', 'sub', 'square', 'scale', 'length'],
    tasks: [
      { name: 'Metres until it stands', say: 'Divide the square of the speed by twice the braking, and add what it rolls on before.', goal: s => s.vb * s.vb / s.bb + s.tb, recipe: { q: ['square', 'v'], d: ['divide', 'q', 'b'], y: ['add', 'd', 'r'], o: ['out', 'y'] }, remove: ['d'], done: 'At 72 km/h that is almost 60 metres, more than half a football pitch.' },
      { name: 'Where in two seconds?', say: 'Scale the velocity with the seconds, and add the place.', goal: s => V.add(V.scale(s.tt, s.vv), s.p0), recipe: { m: ['scale', 'h', 'w'], y: ['add', 'm', 'p'], o: ['out', 'y'] }, remove: ['m'], done: 'The oldest forecast of all. For a second or two it is hard to beat.' },
      { name: 'How much does the way bend?', say: 'Take point 2 minus point 1, and point 3 minus point 2. Subtract one from the other and measure the length.', goal: s => V.len(V.sub(V.sub(s.x2, s.x1), V.sub(s.x1, s.x0))), recipe: { d: ['sub', 'm', 'a'], e: ['sub', 'c', 'm'], f: ['sub', 'e', 'd'], l: ['length', 'f'], o: ['out', 'l'] }, remove: ['f'], done: 'Zero for a straight and even way. This is what the rubber band makes small.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)

# 1. metres until the car stands
def stop(kmh, react, brake):
    v = kmh / 3.6
    return v * react + v ** 2 / (2 * brake)
for road, brake in (("dry", 7.0), ("wet", 4.0)):
    print("%d km/h, %s road: %.0f m" % (${Math.round(within(s.kmh, 10, 130))}, road, stop(${Math.round(within(s.kmh, 10, 130))}, ${n2(within(s.react, 0.1, 2.5), 1)}, brake)))

# 2. straight on or with the bend?
w, v = np.radians(${Math.round(within(s.bend2, 0, 30))}) + 1e-9, 5.0
for t in (1, 2, 4):
    true = np.array([-v / w * (1 - np.cos(w * t)), v / w * np.sin(w * t)])
    print("after %d s the straight guess is off by %.1f m" % (t, np.linalg.norm(true - [0, v * t])))

# 3. a path like a rubber band
stones = np.array([[-1.5, 2.95, 0.45], [2.0, 1.6, 0.45], [${+within(s.stone[0], -2.4, 2.4).toFixed(2)}, ${n2(within(s.stone[1], 0.7, 4))}, 0.4]])
room = ${n2(within(s.room4, 0, 0.6))}
X = np.stack([np.linspace(-3, 3, 25), 2.3 + 0.012 * np.sin(2.1 * np.arange(25))], axis=1)
def gap(X):
    return (np.linalg.norm(X[:, None] - stones[None, :, :2], axis=2) - stones[:, 2]).min()
print("before: closest %.2f m" % gap(X))
for _ in range(700):
    G = np.zeros_like(X)
    c = X[:-2] - 2 * X[1:-1] + X[2:]
    G[:-2] += 20 * c; G[1:-1] -= 40 * c; G[2:] += 20 * c
    for x, y, r in stones:
        d = X - [x, y]
        n = np.linalg.norm(d, axis=1, keepdims=True) + 1e-6
        G -= 200 * np.maximum(0, r + room - n) * d / n
    X[1:-1] -= 0.004 * G[1:-1]
print("after:  closest %.2f m" % gap(X))

# 4. two out of three
p, common = ${n2(within(s.fail, 0.1, 5), 1)} / 100, ${n2(within(s.same9, 0, 1))} / 100
fails = rng.random((1_000_000, 3)) < p
both = (fails.sum(1) >= 2) | (rng.random(1_000_000) < common)
print("three fail: %.4f%%, formula %.4f%%" % (100 * both.mean(), 100 * (common + (1 - common) * (3 * p ** 2 - 2 * p ** 3))))`,
  about: '<p>The topics follow the original: forecasts for others and their errors, planners with costs, smooth paths by optimisation, end-to-end driving, tests in open and closed loop, safety by redundancy, and the levels of automation. The child on the road, the car in front, the two pupils, the million miles, the street planner and the block builder are additions.</p>',
});
}
