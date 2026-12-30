{
// Steps 1, 2 and 3: an arm with two parts, 1.6 and 1.3 long, bolted to a table.
const BASE = [-0.6, 1.0], DEG = Math.PI / 180, armOf = q => Motion.arm(q).map(p => V.add(BASE, p)), drawArm = (id, q, col = 'q', more = {}) => { const [e, h] = armOf(q); return [segs(id + 'l', [BASE, e, e, h], col, { w: 9, ...more }), dots(id + 'j', [BASE, e], 'ink', { size: 8, ...more }), dots(id + 'h', [h], 'k', { size: 8, ...more })]; }, TABLE = slab('table', [-3.2, 3.2, 0.62, 0.8], 'soft', { alpha: 1.2 }), foot = slab('foot', [-0.85, -0.35, 0.8, 1.0], 'ink', { alpha: 3 });
// Step 1: the ball hangs where the joints 65 and −80 degrees lead.
const BALL1 = armOf([65 * DEG, -80 * DEG])[1], off1 = s => V.len(V.sub(armOf([within(s.sh, 0, 180) * DEG, within(s.el, -150, 150) * DEG])[1], BALL1));
// Step 2: a bottle stands in the way of the lower elbow.
const CUP2 = [1.5, 2.3], JUG2 = [0.35, 1.12, 0.3], spot2 = s => [within(s.hand2[0], -3.1, 3.1), within(s.hand2[1], 0.9, 4.2)], pose2 = s => Motion.reach(V.sub(spot2(s), BASE), s.elbow === 'down' ? -1 : 1), hit2 = q => { const [e, h] = armOf(q); return span(0, 1, 30).some(t => [V.mix(BASE, e, t), V.mix(e, h, t)].some(p => Math.hypot(p[0] - JUG2[0], p[1] - JUG2[1]) < JUG2[2])); };
// Step 3: the arm is almost straight, and the hand should go 20 cm further out.
const far3 = s => { const q = [50 * DEG, -within(s.bent, 2, 90) * DEG], h = Motion.arm(q)[1], d = V.scale(0.2 / V.len(h), h), k = Motion.nudge(q, d, within(s.calm, 0, 0.6)), got = M.mul(Motion.slope(q), k); return { q, h, d, to: V.add(q, k), turn: Math.max(...k.map(Math.abs)) / DEG, got: V.dot(got, d) / V.dot(d, d) }; };
// Step 4: a joint lifts a weight to the dashed line.
const lift4 = Stat.keep((P, I, D) => { const x = Motion.steer({ P, I, D }, { load: 3 }); return { x, over: Math.max(0, Math.max(...x) - 1), miss: Math.max(...x.slice(-60).map(v => Math.abs(v - 1))) }; }), l4 = s => lift4(within(s.kp, 0, 40), within(s.ki, 0, 30), within(s.kd, 0, 12));
// Step 5: a hand that behaves like a spring. It wipes a window that is nearer than it thinks.
const soft5 = s => { const K = within(s.stiff, 50, 2000), d = within(s.near5, 0, 5) / 100; return { K, d, push: K * d, sag: 10 / K * 100 }; };
// Step 6: a student has watched a teacher keep to the middle of the road. Nearby it copies him. Far from everything it saw, it does nothing.
const road6 = Stat.keep((help, shake) => {
  const r = Stat.rng(21), teach = y => -0.35 * y; let seen = Sig.make(30, () => 0.05 * Stat.gauss(r)); const run = R => { const Y = [0]; let y = 0, near; for (let t = 0; t < 90; t++) { near = seen.reduce((b, v) => (Math.abs(v - y) < Math.abs(b - y) ? v : b), 9); y += (Math.abs(near - y) < 0.06 ? teach(near) : 0) + shake * Stat.gauss(R) + 0.03; y = within(y, -1.6, 1.6); Y.push(y); if (Math.abs(y) >= 1) break; } return Y; };
  for (let k = 0; k < help; k++) { const R = Stat.rng(50 + k); for (let i = 0; i < 6; i++) seen = seen.concat(run(R).filter(v => Math.abs(v) < 1)); }
  const T = Stat.rng(77), all = Sig.make(60, () => run(T)); return { all: all.slice(0, 9), lost: all.filter(Y => Y.length < 91).length / 60, wide: Math.max(...seen.map(Math.abs)) };
}, 60), r6 = s => road6(Math.round(within(s.help, 0, 5)), +within(s.shake, 0.02, 0.12).toFixed(2));
// Step 7: a push that is right for one weight is wrong for another. Practice covers weights from 1/w to w.
const worlds7 = s => { const w = within(s.wide, 1, 4), m = within(s.real, 0.4, 2.5), k = 2 / (w + 1 / w), go = g => Sig.make(11, i => 1 - (1 - k / g) ** i); return { w, m, k, real: go(m), some: [1 / w, 1 / Math.sqrt(w), 1, Math.sqrt(w), w].map(go), miss: Math.abs(1 - k / m) ** 8 }; };
// Step 8: where the ground pushes back. Weight 0.9 m above the floor, a foot from −12 to 12 cm.
const tip8 = s => { const x = within(s.lean, -0.1, 0.35), a = within(s.rush, 0, 3); return { x, a, z: x - 0.9 / 9.81 * a }; }, safe8 = q => Math.abs(q.z) <= 0.12;
// Step 9: four legs. How far each one is ahead of the first, in parts of a circle: front left, front right, back left, back right.
const GAITS = { walk: [0, 0.5, 0.75, 0.25], trot: [0, 0.5, 0.5, 0], bound: [0, 0, 0.5, 0.5] }, legs9 = Stat.keep((kind, pull) => { const want = (GAITS[kind] || GAITS.walk).map(v => v * TAU), F = Motion.gait([0.3, 1.1, 5.2, 3], want, { pull }), off = f => 1 - Math.hypot(Stat.mean(f.map((v, i) => Math.cos(v - want[i]))), Stat.mean(f.map((v, i) => Math.sin(v - want[i])))); return { F, off: off(F.at(-1)), when: F.findIndex((_, i) => F.slice(i).every(f => off(f) < 0.01)) * 0.02 }; }), g9 = s => legs9(s.kind9, +within(s.pull9, 0, 2).toFixed(1));
// Step 10: a hand on its way to a cup, with a person near. It can brake with 3 m/s².
const fence10 = s => { const d = within(s.person, 0.1, 1.2), wish = within(s.wish, 0.2, 2.5), top = Math.sqrt(2 * 3 * Math.max(0, d - 0.05)), v = s.fence === 'yes' ? Math.min(wish, top) : wish; return { d, wish, top, v, stop: v * v / 6 }; };

Kit.add({
  id: 'move', tab: 'Learn to move', title: 'Learn to move',
  intro: 'To pick up a glass is easy for you and hard for a machine. It has to know which joint to turn, how hard to push, and what to do when the world is not as expected. Step by step you build a body that reaches, balances, learns from a teacher and does not hurt anybody.',
  state: { sh: 120, el: 30, hand2: [0.2, 3.2], elbow: 'down', bent: 10, calm: 0, kp: 8, ki: 0, kd: 0, stiff: 1500, near5: 3, help: 0, shake: 0.06, wide: 1, real: 0.45, lean: 0, rush: 2, kind9: 'walk', pull9: 0, person: 0.3, wish: 2, fence: 'no', pp: 20, ep: 0.5, dp: 6, vp: 0.8, J: [[-1.5, -0.4], [0.8, 1.2]], dj: [0.3, -0.2], qj: [0.6, -0.5], xz: 0.15, hz: 0.9, gz: 9.81, az: 1.5 },
  steps: [
    { name: 'Two angles, one hand', title: 'From the joints to the hand', ...DESK,
      text: 'This arm has a <b>shoulder</b> and an <b>elbow</b>. If you know both angles and how long the parts are, you can work out where the hand is. Turn the joints until the hand touches the ball. Notice: when you turn the shoulder, <b>everything</b> behind it moves along.',
      draw: s => [TABLE, foot, disc('ball', BALL1, 0.2, 'v', { alpha: 2 }), ...drawArm('a', [within(s.sh, 0, 180) * DEG, within(s.el, -150, 150) * DEG])],
      rows: s => { const h = armOf([within(s.sh, 0, 180) * DEG, within(s.el, -150, 150) * DEG])[1]; return [['Hand is at', `(${n2(h[0] - BASE[0])}, ${n2(h[1] - BASE[1])})`], ['Away from the ball', off1(s), { max: 5, col: 'v' }]]; }, worked: 'Counted from the shoulder.',
      more: 'This is called <b>forward kinematics</b>: from angles to a place. Each part adds an arrow: <i>x = 1.6 · cos(a) + 1.3 · cos(a + b)</i>, and the same with sine for the height. A real arm often has six or seven joints. Then every joint gets a 4 × 4 matrix, and you multiply them one after another, as in <a href="../chapter-02/">chapter 2</a>.',
      controls: [{ key: 'sh', label: 'Shoulder, degrees', min: 0, max: 180, step: 1 }, { key: 'el', label: 'Elbow, degrees', min: -150, max: 150, step: 1 }], sweep: { key: 'sh', path: [120, 20], ms: 3500 },
      try: { say: 'touch the ball.', show: { sh: 65, el: -80 }, ok: s => off1(s) < 0.2, won: 'You had to search. The next step does it the other way round.' } },
    { name: 'Back to the angles', title: 'I want the hand here!', ...DESK, hint: 'Drag the hand.',
      text: 'Usually you know where the hand <b>should be</b> and look for the angles. For two parts there are mostly <b>two</b> answers: elbow up or elbow down. Drag the hand to the ring. But mind the jug on the table: the arm must not knock it over.',
      draw: s => { const q = pose2(s), h = spot2(s), bad = hit2(q); return [TABLE, foot, disc('jug', JUG2, JUG2[2], bad ? 'v' : 'soft', { alpha: bad ? 3 : 2 }), path('ring', span(0, TAU, 30).map(a => [CUP2[0] + 0.24 * Math.cos(a), CUP2[1] + 0.24 * Math.sin(a)]), 'k', { w: 3 }), ...drawArm('a', q).slice(0, 2), dots('h', [h], 'k', { size: 8, grab: 'hand2' })]; },
      rows: s => { const q = pose2(s), far = V.len(V.sub(spot2(s), BASE)); return [['Shoulder', `${n2(q[0] / DEG, 0)}°`], ['Elbow', `${n2(q[1] / DEG, 0)}°`], ['The jug', hit2(q) ? '<b>knocked over</b>' : 'still stands'], ['In reach', far > 2.9 || far < 0.3 ? 'no' : 'yes']]; },
      more: 'This is <b>inverse kinematics</b>. For two parts the law of cosines gives the elbow at once. With seven joints there are endlessly many answers for the same place. That is useful: like you, the robot can move its elbow away while the hand stays where it is.',
      drag: (s, key, p) => ({ hand2: [within(p[0], -3.1, 3.1), within(p[1], 0.9, 4.2)] }),
      controls: [{ type: 'choice', key: 'elbow', label: 'Elbow', options: [['down', 'Down'], ['up', 'Up']] }],
      try: { say: 'bring the hand into the ring and leave the jug alone.', show: { hand2: CUP2, elbow: 'up' }, ok: s => V.len(V.sub(spot2(s), CUP2)) < 0.24 && !hit2(pose2(s)), won: 'The same place, another elbow. The jug is safe.' } },
    { name: 'A stretched arm', title: 'When the arm is almost straight', ...DESK,
      text: 'Many controllers go in small steps: "20 centimetres <b>further out</b>, please. How much must the joints turn?" When the arm is almost straight, turning the elbow hardly moves the hand outwards. So the answer becomes <b>huge</b>, and the arm jerks. A bit of <b>calm</b> cures it: the hand moves less than asked, but gently.',
      draw: s => { const q = far3(s), h = V.add(BASE, q.h), to = V.add(h, V.scale(3, q.d)); return [TABLE, foot, ...drawArm('g', q.to, 'v', { alpha: 0.35 }), ...drawArm('a', q.q), arrow('w', h, to, 'ink', '', { w: 4 }), tag('t', to[0] + 0.15, to[1] + 0.3, 'wanted', { size: 14 })]; },
      rows: s => { const q = far3(s); return [['Largest turn of a joint', `<b>${n2(q.turn, 0)}°</b>`], ['Part of the way it goes', q.got * 100, { max: 100, col: 'k' }]]; }, worked: 'Pink: where the joints would jump to in one step.',
      more: 'The matrix that turns joint speeds into hand speeds is the <b>Jacobian</b> from <a href="../chapter-03/">chapter 3</a>. In a straight arm its determinant is 0: one direction is lost, and you cannot invert it. The cure is <i>Jᵀ (J Jᵀ + λ² I)⁻¹</i>, called damped least squares. It is ridge regression from chapter 4 in another coat.',
      controls: [{ key: 'bent', label: 'Elbow bent by, degrees', min: 2, max: 90, step: 1 }, { key: 'calm', label: 'Calm', min: 0, max: 0.6, step: 0.02 }], sweep: { key: 'bent', path: [90, 5], ms: 4000 },
      try: { say: 'with an elbow bent by 10° or less, keep every joint below 30°.', show: { bent: 10, calm: 0.3 }, ok: s => s.bent <= 10 && far3(s).turn < 30, won: 'Better a slow hand than a wild elbow.' } },
    { name: 'Push, brake, remember', title: 'Lift it, and hold it there', ...DESK,
      text: 'A joint must lift a weight to the <b>dashed line</b>. First idea: push harder, the further away it is (<b>push</b>). That swings, and it hangs too low. So <b>brake</b> when it moves fast. And <b>remember</b> how long it has been too low, and add a little more.',
      draw: s => { const q = l4(s), P = [-3.1, 3.1, 0.7, 2.1], y = v => within(v, 0, 2) / 2; return [zero('z', P), path('g', [inPane([-3.1, 3.1, 0.7, 4.2], 0, 0.5), inPane([-3.1, 3.1, 0.7, 4.2], 1, 0.5)], 'soft', { w: 1.8, dash: [6, 6] }), path('x', q.x.map((v, i) => inPane([-3.1, 3.1, 0.7, 4.2], i / (q.x.length - 1), y(v))), 'k', { w: 3.4 }), ...[0, 2, 4, 6].map(t => tag('t' + t, -3.1 + 6.2 * t / 6 * 0.97 + 0.08, 0.4, t + ' s', { size: 13 }))]; },
      rows: s => { const q = l4(s); return [['Shoots too far by', Math.min(100, q.over * 100), { max: 100, col: 'v' }], ['Still off after 5 s', Math.min(100, q.miss * 100), { max: 100, col: 'k' }]]; }, worked: 'In percent of the height.',
      more: 'This is the <b>PID</b> controller: proportional, integral, derivative. It is more than a hundred years old and sits in heaters, drones and almost every robot joint. It knows nothing about the machine. A cleverer way, <b>model predictive control</b>, imagines the next moments many times per second, picks the best plan, does only its first step and thinks again.',
      controls: [{ key: 'kp', label: 'Push', min: 0, max: 40, step: 1 }, { key: 'kd', label: 'Brake', min: 0, max: 12, step: 0.5 }, { key: 'ki', label: 'Remember', min: 0, max: 30, step: 1 }], sweep: { key: 'kd', path: [0, 8], ms: 4000 },
      try: { say: 'shoot at most 10% too far, and be less than 2% off after 5 seconds.', show: { kp: 30, kd: 9, ki: 10 }, ok: s => { const q = l4(s); return q.over <= 0.1 && q.miss < 0.02; }, won: 'Push, brake and remember. You need all three.' } },
    { name: 'A hand like a spring', title: 'Do not break the window', ...DESK,
      text: 'A robot wipes a window. It wants its hand <b>exactly</b> where the glass should be. But the glass is 3 centimetres nearer! A stiff arm pushes with all its strength. So let the hand behave like a <b>spring</b>. Too soft is bad as well: then the arm sags under a wet sponge.',
      draw: s => { const q = soft5(s), X = 0.9, y = 2.7, S = -2.9, e = X - 0.35, n = 9, z = Sig.make(n * 2 + 1, i => [S + (e - S) * i / (n * 2), y + (i % 2 ? (i % 4 === 1 ? 0.28 : -0.28) : 0)]), bad = q.push > 15; return [slab('glass', [X, X + 0.12, 0.9, 4.4], bad ? 'v' : 'q', { alpha: bad ? 3 : 1.4 }), path('spring', z, 'ink', { w: 1.5 + q.K / 500 }), disc('hand', [X - 0.18, y], 0.18, 'k', { alpha: 5 }), path('want', [[X + q.d * 22, 1.2], [X + q.d * 22, 4.2]], 'soft', { w: 1.8, dash: [6, 6] }), tag('w', X + q.d * 22 + 0.1, 0.55, 'expected', { size: 13 }), ...(bad ? [path('c1', [[X, y], [X + 0.12, y + 0.7], [X, y + 1.2]], 'white', { w: 2.5 }), path('c2', [[X, y - 0.1], [X + 0.12, y - 0.6], [X, y - 1.3]], 'white', { w: 2.5 })] : [])]; },
      rows: s => { const q = soft5(s); return [['Push against the glass', Math.min(100, q.push), { max: 100, col: 'v' }], ['Sags under 1 kg by', q.sag, { max: 20, col: 'k' }]]; }, worked: 'In newtons and centimetres. In this game the glass holds 15 newtons.',
      more: 'You set how the hand answers to force, not only where it goes. This is <b>impedance control</b>: <i>force = stiffness × distance + damping × speed</i>. People do the same: you hold a pen stiffly and an egg softly. Robots that work next to people use it as well, together with sensors that feel a touch.',
      controls: [{ key: 'stiff', label: 'Stiffness, N per m', min: 50, max: 2000, step: 50 }, { key: 'near5', label: 'Glass nearer by, cm', min: 0, max: 5, step: 0.5 }], sweep: { key: 'stiff', path: [2000, 50], ms: 4500 },
      try: { say: 'with the glass 3 cm nearer, push with 15 N or less and sag by less than 3 cm.', show: { stiff: 400, near5: 3 }, ok: s => { const q = soft5(s); return q.d >= 0.03 && q.push <= 15 && q.sag < 3; }, won: 'Between too stiff and too soft there is a small range. You found it.' } },
    { name: 'Copy me', title: 'It has never seen a mistake', ...DESK,
      text: 'A student learns to drive by <b>copying</b> a teacher who always keeps to the middle. Small slips happen. Then the student is in a place the teacher <b>never showed</b>, and does not know what to do. It drifts off the road. The cure: let the <b>student</b> drive, while the teacher says what would have been right.',
      draw: s => { const q = r6(s), X = t => -3.1 + 6.2 * t / 90, Y = v => 2.6 + 1.5 * within(v, -1.25, 1.25); return [slab('road', [-3.1, 3.1, Y(-1), Y(1)], 'soft', { alpha: 0.7 }), slab('known', [-3.1, 3.1, Y(-Math.min(1, q.wide)), Y(Math.min(1, q.wide))], 'q', { alpha: 0.9 }), path('m', [[-3.1, Y(0)], [3.1, Y(0)]], 'soft', { w: 1.4, dash: [8, 8] }), ...q.all.map((L, i) => path('p' + i, L.map((v, t) => [X(t), Y(v)]), L.length < 91 ? 'v' : 'k', { w: 2, alpha: 0.85 })), dots('x', q.all.filter(L => L.length < 91).map(L => [X(L.length - 1), Y(L.at(-1))]), 'v', { size: 6 }), tag('k', -3.1, 0.6, 'blue: places the student knows', { size: 13, align: 'left' })]; },
      rows: s => { const q = r6(s); return [['Trips that leave the road', q.lost * 100, { max: 100, col: 'v' }]]; }, worked: 'In percent of 60 trips. Nine of them are drawn.',
      more: 'Plain copying is called <b>behaviour cloning</b>. Its mistakes feed each other, because every slip leads to stranger places. The cure is known as <b>DAgger</b>: drive with the student, ask the teacher about the places it got to, add them to the lessons, repeat. The other cure is to plan several moves at once, so there are fewer moments to slip. You meet it in the next lesson.',
      controls: [{ key: 'help', label: 'Rounds with the teacher beside', min: 0, max: 5, step: 1 }, { key: 'shake', label: 'Size of the slips', min: 0.02, max: 0.12, step: 0.01 }], sweep: { key: 'shake', path: [0.02, 0.12], ms: 4000 },
      try: { say: 'with slips of 0.06 or more, let fewer than 10% leave the road.', show: { shake: 0.06, help: 4 }, ok: s => s.shake >= 0.0599 && r6(s).lost < 0.1, won: 'The teacher did not drive better. The student learned how to come back.' } },
    { name: 'Many wrong worlds', title: 'Practice in a thousand slightly wrong worlds', ...DESK,
      text: 'Practice in a <b>simulator</b> is cheap: nothing breaks. But the simulator is always a bit wrong. This robot practised with an arm of weight 1. The real arm is <b>lighter</b>, so each push is too strong, and it swings wildly. So let it practise with <b>many different weights</b>, until reality is just one more of them.',
      draw: s => { const q = worlds7(s), P = [-3.1, 2.5, 0.6, 3.9], y = v => within((v + 1) / 3.2, 0, 1), line = (id, L, col, more) => path(id, L.map((v, i) => inPane(P, i / 10, y(v))), col, more); return [path('g', [inPane(P, 0, y(1)), inPane(P, 1, y(1))], 'soft', { w: 1.8, dash: [6, 6] }), ...q.some.map((L, i) => line('s' + i, L, 'q', { w: 2, alpha: 0.45 })), line('r', q.real, 'k', { w: 4 }), tag('goal', 2.95, inPane(P, 0, y(1))[1], 'goal', { size: 13 })]; },
      rows: s => { const q = worlds7(s); return [['Practised with weights', `${n2(1 / q.w)} to ${n2(q.w)}`], ['Real arm after 8 pushes off by', Math.min(100, q.miss * 100), { max: 100, col: 'v' }]]; }, worked: 'In percent. Blue: practice arms. Orange: the real one.',
      more: 'This is <b>domain randomisation</b>. Weight, friction, delay, light and colours are all shuffled. Thousands of robots practise at the same time on one graphics card, so months of experience fit into hours. There is a price: a robot that is ready for everything is a bit slower and more careful than one that knows its world exactly.',
      controls: [{ key: 'wide', label: 'Variety of practice worlds', min: 1, max: 4, step: 0.1 }, { key: 'real', label: 'Weight of the real arm', min: 0.4, max: 2.5, step: 0.05 }], sweep: { key: 'real', path: [2.5, 0.45], ms: 4000 },
      try: { say: 'with a real weight of 0.45, be less than 5% off after 8 pushes.', show: { wide: 2.6, real: 0.45 }, ok: s => Math.abs(s.real - 0.45) < 0.01 && worlds7(s).miss < 0.05, won: 'It never met this arm before, and it still worked.' } },
    { name: 'Stay over your feet', title: 'Why you lean forward when you start to run', ...DESK,
      text: 'Stand up and start to run. You <b>lean forward</b> without thinking. When the body speeds up, the ground must push from further back. The <b>pink point</b> shows where. If it leaves the <b>foot</b>, the robot tips over. Let it start fast, and lean just enough.',
      draw: s => { const q = tip8(s), k = 3.4, fx = -0.2, y0 = 0.9, hip = [fx + k * q.x, y0 + 0.9 * k * 0.8], ok = safe8(q), up = V.sub(hip, [fx, y0]), u = V.scale(1 / V.len(up), up), sh = V.add(hip, V.scale(0.75, u)); return [slab('floor', [-3.2, 3.2, y0 - 0.12, y0], 'soft', { alpha: 1.5 }), slab('foot', [fx - 0.12 * k, fx + 0.12 * k, y0, y0 + 0.13], ok ? 'q' : 'v', { alpha: 3 }), segs('leg', [[fx, y0 + 0.13], hip], 'ink', { w: 7 }), segs('body', [hip, sh], 'ink', { w: 11 }), disc('head', V.add(sh, V.scale(0.32, u)), 0.24, 'ink', { alpha: 5 }), dots('com', [hip], 'k', { size: 10 }), ...(q.a > 0.02 ? [arrow('a', [hip[0] + 0.2, hip[1]], [hip[0] + 0.2 + 0.5 * q.a, hip[1]], 'k', '', { w: 4 })] : []), segs('push', [[within(fx + k * q.z, -3.1, 3.1), y0], hip], 'v', { w: 2, dash: [5, 5] }), dots('z', [[within(fx + k * q.z, -3.1, 3.1), y0]], 'v', { size: 10 }), tag('t', fx, 0.45, 'foot', { size: 13 })]; },
      rows: s => { const q = tip8(s); return [['The ground pushes at', `${n2(q.z * 100, 0)} cm`], ['The foot reaches from', '−12 to 12 cm'], ['Robot', safe8(q) ? 'stands' : '<b>tips over</b>']]; },
      more: 'The pink point is the <b>zero moment point</b>: <i>x − (height ÷ g) × acceleration</i>. Walking robots of the first kind keep it inside the foot at all times, which looks stiff. People and newer robots fall forward a little with every step and catch themselves with the next foot. Such running is mostly <b>learned</b>, by trial and error in a simulator.',
      controls: [{ key: 'rush', label: 'Speeds up with, m/s²', min: 0, max: 3, step: 0.1 }, { key: 'lean', label: 'Leans forward by, m', min: -0.1, max: 0.35, step: 0.01 }], sweep: { key: 'lean', path: [-0.1, 0.03], ms: 3500 },
      try: { say: 'speed up with 2.5 m/s² or more and stay on your feet.', show: { rush: 2.5, lean: 0.22 }, ok: s => s.rush >= 2.499 && safe8(tip8(s)), won: 'Now try it with a slow start and the same lean: it falls on its nose.' } },
    { name: 'Four legs in rhythm', title: 'Legs that listen to each other', ...DESK,
      text: 'Each leg goes round in its own circle: down, back, up, forward. Without contact they stumble. Let them <b>listen</b> to each other, and they find a common rhythm by themselves. The bars show when a foot is <b>on the ground</b>. Choose a gait and turn up the listening.',
      draw: s => { const q = g9(s), X = t => -2.3 + 5.4 * t / 6, out = []; ['front left', 'front right', 'back left', 'back right'].forEach((n, i) => { const y = 4.0 - i * 0.85, on = q.F.map(f => Math.sin(f[i]) > 0); out.push(tag('n' + i, -2.62, y, ['FL', 'FR', 'BL', 'BR'][i], { size: 14, align: 'right', col: 'ink' }), path('l' + i, [[-2.3, y], [3.1, y]], 'soft', { w: 1 })); const S = []; let a = -1; on.forEach((v, t) => { if (v && a < 0) a = t; if (a >= 0 && (!v || t === on.length - 1)) { S.push([X(a * 0.02), y], [X(t * 0.02), y]); a = -1; } }); if (S.length) out.push(segs('b' + i, S, i === 0 || i === 3 ? 'q' : 'k', { w: 13 })); }); return [...out, ...[0, 2, 4, 6].map(t => tag('t' + t, X(t), 0.65, t + ' s', { size: 13 }))]; },
      rows: s => { const q = g9(s); return [['In rhythm', q.off < 0.01 ? `after <b>${n2(Math.max(0, q.when), 1)} s</b>` : '<b>not yet</b>']]; }, worked: 'F: front, B: back, L: left, R: right.',
      more: 'Animals have small groups of nerve cells in the spine that beat such rhythms: <b>central pattern generators</b>. A cat can make walking movements with very little help from the brain. Robots borrow the idea: the rhythm comes from simple coupled clocks, and learning only has to correct it for stairs and stones.',
      controls: [{ type: 'choice', key: 'kind9', label: 'Gait', options: [['walk', 'Walk'], ['trot', 'Trot'], ['bound', 'Bound']] }, { key: 'pull9', label: 'Listening', min: 0, max: 2, step: 0.1 }], sweep: { key: 'pull9', path: [0, 2], ms: 4500 },
      try: { say: 'let it trot in rhythm: legs across from each other step together.', show: { kind9: 'trot', pull9: 1 }, ok: s => s.kind9 === 'trot' && g9(s).off < 0.01, won: 'Front left with back right, front right with back left. Horses and dogs do the same.' } },
    { name: 'A fence around the pupil', title: 'Learn freely, inside a fence', ...DESK,
      text: 'A learned movement can surprise you. So put a <b>simple rule</b> around it that nobody has to learn: <b>never be faster than you can stop</b>. The hand (orange) wants to be quick. The bar in front of it shows how far it still slides if it brakes now. A person reaches in. Put up the fence.',
      draw: s => { const q = fence10(s), k = 4.4, X = d => -2.8 + k * d, y = 2.4, bad = q.stop > q.d; return [slab('t', [-3.2, 3.2, y - 0.75, y - 0.6], 'soft', { alpha: 1.5 }), slab('stop', [X(0), Math.min(3.3, X(q.stop)), y - 0.22, y + 0.22], bad ? 'v' : 'q', { alpha: 2 }), segs('arm', [[-3.3, y + 1.2], [X(0), y]], 'ink', { w: 9 }), dots('h', [[X(0), y]], 'k', { size: 11 }), disc('p', [X(q.d) + 0.24, y], 0.24, bad ? 'v' : 'ink', { alpha: 5 }), segs('pa', [[X(q.d) + 0.24, y], [Math.min(3.3, X(q.d) + 1.2), y + 1.5]], bad ? 'v' : 'ink', { w: 8 }), tag('a', X(0) + 0.1, y - 1.05, 'robot', { size: 13 }), tag('b', X(q.d) + 0.24, y - 1.05 - (q.d < 0.25 ? 0.35 : 0), 'person', { size: 13 })]; },
      rows: s => { const q = fence10(s); return [['It wants to go', `${n2(q.wish, 1)} m/s`], ['It is allowed to go', s.fence === 'yes' ? `<b>${n2(q.v)} m/s</b>` : 'as it likes'], ['Needs to stop', `${n2(q.stop * 100, 0)} cm`], ['Person is away', `${n2(q.d * 100, 0)} cm`]]; },
      more: 'The rule comes from the braking distance: <i>v² ÷ (2 × brake)</i> must fit into the gap. So the top speed is <i>√(2 × brake × gap)</i>. Engineers call it a <b>safety envelope</b> or a safety filter. The learned part may be as clever as it likes. The fence is short, and it can be tested completely.',
      controls: [{ type: 'choice', key: 'fence', label: 'Fence', options: [['no', 'Off'], ['yes', 'On']] }, { key: 'wish', label: 'Speed it wants, m/s', min: 0.2, max: 2.5, step: 0.1 }, { key: 'person', label: 'Person is away, m', min: 0.1, max: 1.2, step: 0.05 }], sweep: { key: 'person', path: [1.2, 0.1], ms: 4000 },
      try: { say: 'it wants 2 m/s or more, and the person is 40 cm away or nearer. Stop in time.', show: { fence: 'yes', wish: 2, person: 0.3 }, ok: s => { const q = fence10(s); return q.wish >= 1.99 && q.d <= 0.401 && q.stop < q.d; }, won: 'The pupil may dream of speed. The fence decides.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Write with a robot arm</h2><p><b>Draw something</b> with your finger or mouse. Then the arm copies it. It has two motors that follow your line with push and brake. Weak motors cut the corners. Can you find a setting that writes neatly?</p><div class="pick"><span>Push</span><div id="push14"><button data-k="30">weak</button><button data-k="200">medium</button><button data-k="1500">strong</button></div></div><div class="pick"><span>Brake</span><div id="brake14"><button data-k="0.15">little</button><button data-k="1">right</button><button data-k="4">much</button></div></div><p><button id="again14" class="solid">Write again</button> <button id="star14" class="quiet">Draw a star</button> <button id="wipe14" class="quiet">Clean the board</button></p><div class="row"><span>Off on average</span><span class="bar"><b id="offbar14" style="left:0;width:0;background:var(--k)"></b></span><span id="off14"></span></div><p id="told14" aria-live="polite"></p></div>
      <canvas id="board14" style="aspect-ratio:1.25;cursor:crosshair;touch-action:none" role="img" aria-label="A board to draw on. A robot arm copies your drawing"></canvas></div>`,
    mount() {
      const E = easel($('board14')), L = [3, 2.8], B14 = [2.6, -0.5], W = 6.25, H = 5; let lines = [], ink = [], q = Motion.reach([0, 3], 1, L), w = [0, 0], push = 30, brake = 1, timer = 0, note = '', drawing = false, run = null, off = null;
      const star = () => { const S = Sig.make(6, i => { const a = Math.PI / 2 + i * 4 * Math.PI / 5; return [3.1 + 1.25 * Math.cos(a), 2.7 + 1.25 * Math.sin(a)]; }); return S.slice(1).flatMap((p, i) => span(0, 1, 26).slice(0, -1).map(t => V.mix(S[i], p, t))).concat([S[5]]); };
      const scale = (cw, ch) => Math.min(cw / W, ch / H), draw = () => { const [cw, ch] = E.begin(); if (!cw) return; const k = scale(cw, ch), at = p => [p[0] * k, ch - p[1] * k]; lines.forEach(l => { E.c.globalAlpha = 0.4; if (l.length > 1) E.line(l.map(at), E.hue('soft'), 7); E.c.globalAlpha = 1; }); ink.forEach(l => l.length > 1 && E.line(l.map(at), E.hue('k'), 3)); const [e, h] = Motion.arm(q, L).map(p => V.add(p, B14)); E.c.globalAlpha = 0.75; E.line([B14, e, h].map(at), E.hue('q'), 9); E.c.globalAlpha = 1; E.dot(at(e), 6, E.hue('ink')); E.dot(at(h), 6, E.hue('k')); };
      const tell = () => { for (const [id, v] of [['push14', push], ['brake14', brake]]) [...$(id).children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === v)); $('off14').textContent = off === null ? 'not yet' : `${n2(off * 100, 1)} mm`; $('offbar14').style.width = off === null ? 0 : Math.min(100, off * 400) + '%'; $('told14').textContent = note; draw(); };
      // Each motor pulls its joint to the wanted angle. 200 small steps make a second.
      const tick = goal => { const g = Motion.reach(V.sub(goal, B14), 1, L); g.forEach((v, i) => { w[i] += (push * (v - q[i]) - brake * 2 * Math.sqrt(push) * w[i]) * 0.005; }); q = q.map((v, i) => v + w[i] * 0.005); };
      const start = () => { clearInterval(timer); ink = []; off = null; const todo = lines.filter(l => l.length > 1); if (!todo.length) { note = 'The board is empty. Draw something first.'; return tell(); } let i = 0, t = 0, sum = 0, n = 0; q = Motion.reach(V.sub(todo[0][0], B14), 1, L); w = [0, 0]; ink = [[]]; let wait = 0; note = 'The arm writes.'; timer = setInterval(() => { if (!$('board14')) return clearInterval(timer); for (let k = 0; k < 4; k++) { const l = todo[i]; if (wait > 0) { wait--; tick(l[0]); if (!wait) ink.push([]); continue; } t += 0.02 / 1; let d = t * 2.2, j = 0; while (j < l.length - 1 && d > V.len(V.sub(l[j + 1], l[j]))) { d -= V.len(V.sub(l[j + 1], l[j])); j++; } const last = j >= l.length - 1, goal = last ? l.at(-1) : V.add(l[j], V.scale(d / Math.max(1e-6, V.len(V.sub(l[j + 1], l[j]))), V.sub(l[j + 1], l[j]))); for (let m = 0; m < 4; m++) tick(goal); const h = V.add(Motion.arm(q, L)[1], B14); ink.at(-1).push(h); sum += Math.min(...l.map(p => V.len(V.sub(p, h)))); n++; if (last) { i++; t = 0; if (i >= todo.length) { clearInterval(timer); off = sum / n; note = off < 0.03 ? 'Neat handwriting!' : off < 0.09 ? 'You can read it, but the corners are round.' : 'That is not what you drew. Try stronger motors.'; return tell(); } wait = 100; } } tell(); }, 30); };
      const spot = e => { const r = $('board14').getBoundingClientRect(), k = scale(r.width, r.height); return [within((e.clientX - r.left) / k, 0.1, W - 0.1), within((r.height - (e.clientY - r.top)) / k, 0.4, H - 0.1)]; };
      $('board14').onpointerdown = e => { clearInterval(timer); if (ink.length) { lines = []; ink = []; off = null; } drawing = true; $('board14').setPointerCapture?.(e.pointerId); lines.push([spot(e)]); note = 'Let go, and the arm begins.'; tell(); };
      $('board14').onpointermove = e => { if (!drawing) return; const p = spot(e), l = lines.at(-1), a = l.at(-1), d = V.len(V.sub(p, a)); if (d > 0.05) { const m = Math.ceil(d / 0.06); for (let j = 1; j <= m; j++) l.push(V.mix(a, p, j / m)); draw(); } };
      $('board14').onpointerup = $('board14').onpointercancel = () => { if (!drawing) return; drawing = false; if (lines.at(-1).length < 3) { lines.pop(); note = 'Draw a longer line.'; return tell(); } start(); };
      $('push14').onclick = e => { const b = e.target.closest('button'); if (b) { push = +b.dataset.k; start(); } };
      $('brake14').onclick = e => { const b = e.target.closest('button'); if (b) { brake = +b.dataset.k; start(); } };
      $('again14').onclick = start;
      $('star14').onclick = () => { lines = [star()]; start(); };
      $('wipe14').onclick = () => { clearInterval(timer); lines = []; ink = []; off = null; note = 'A clean board.'; tell(); };
      lines = [star()]; note = 'Press "Write again", or draw over it.'; tell(); return () => { if ($('board14')) draw(); };
    } },
  builder: {
    inputs: { P: { name: 'Push', cls: 'q', about: 'How strongly it reacts to a mistake.', get: s => s.pp }, e: { name: 'Mistake', cls: 'q', about: 'Goal minus place.', get: s => s.ep }, D: { name: 'Brake', cls: 'k', about: 'How strongly it reacts to speed.', get: s => s.dp }, v: { name: 'Speed', cls: 'k', about: 'How fast the joint moves.', get: s => s.vp }, J: { name: 'Jacobian', cls: 'q', about: 'How the hand moves when the joints turn.', get: s => s.J }, d: { name: 'Wanted', cls: 'k', about: 'Where the hand should go, as an arrow.', get: s => s.dj }, q: { name: 'Angles', cls: 'v', about: 'The two joints now.', get: s => s.qj },
      x: { name: 'Lean', cls: 'q', about: 'How far the weight is in front of the foot.', get: s => s.xz }, h: { name: 'Height', cls: 'q', about: 'How high the weight is.', get: s => s.hz }, g: { name: 'Gravity', cls: 'k', about: '9.81 on Earth.', get: s => s.gz }, a: { name: 'Speeding up', cls: 'k', about: 'The acceleration.', get: s => s.az } },
    vary: ['pp', 'ep', 'dp', 'vp', 'J', 'dj', 'qj', 'xz', 'hz', 'gz', 'az'], blocks: ['times', 'divide', 'add', 'sub', 'matmul', 'transpose'],
    tasks: [
      { name: 'Push and brake', say: 'Multiply push by mistake and brake by speed, and take the second from the first.', goal: s => s.pp * s.ep - s.dp * s.vp, recipe: { a: ['times', 'P', 'e'], b: ['times', 'D', 'v'], u: ['sub', 'a', 'b'], o: ['out', 'u'] }, remove: ['u'], done: 'This one line holds most robot joints in place.' },
      { name: 'A step towards the goal', say: 'Turn the wanted arrow into joint turns with the flipped Jacobian, and add them to the angles.', goal: s => V.add(M.mul(M.T(s.J), s.dj), s.qj), recipe: { t: ['transpose', 'J'], m: ['matmul', 't', 'd'], y: ['add', 'm', 'q'], o: ['out', 'y'] }, remove: ['m'], done: 'No inverse needed. The flipped matrix points the right way, and with small steps the hand arrives.' },
      { name: 'Do I tip over?', say: 'Divide height by gravity, multiply by the acceleration, and take it from the lean.', goal: s => s.xz - s.hz / s.gz * s.az, recipe: { r: ['divide', 'h', 'g'], m: ['times', 'r', 'a'], z: ['sub', 'x', 'm'], o: ['out', 'z'] }, remove: ['m'], done: 'On the Moon gravity is six times smaller, so the same start tips you over much sooner.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)
l1, l2 = 1.6, 1.3

# 1. from angles to the hand, and back
def hand(q):
    return np.array([l1 * np.cos(q[0]) + l2 * np.cos(q[0] + q[1]),
                     l1 * np.sin(q[0]) + l2 * np.sin(q[0] + q[1])])
def angles(p, side=1):
    c = np.clip((p @ p - l1 ** 2 - l2 ** 2) / (2 * l1 * l2), -1, 1)
    b = -side * np.arccos(c)
    return np.array([np.arctan2(p[1], p[0]) - np.arctan2(l2 * np.sin(b), l1 + l2 * np.cos(b)), b])
p = hand(np.radians([${Math.round(within(s.sh, 0, 180))}, ${Math.round(within(s.el, -150, 150))}]))
print("hand at", p.round(2))
for side in (1, -1):
    print("  angles that lead there:", np.degrees(angles(p, side)).round(0))

# 2. the same with small damped steps, for arms without a formula
def jacobian(q, h=1e-6):
    return np.stack([(hand(q + h * e) - hand(q)) / h for e in np.eye(2)], axis=1)
q, goal, lam = np.array([0.5, -0.8]), np.array([1.2, 1.9]), 0.1
for _ in range(100):
    J = jacobian(q)
    q = q + 0.5 * J.T @ np.linalg.solve(J @ J.T + lam ** 2 * np.eye(2), goal - hand(q))
print("after 100 steps the hand is at", hand(q).round(3), "goal", goal)

# 3. push, brake, remember
P, I, D, load, dt = ${n2(within(s.kp, 0, 40), 1)}, ${n2(within(s.ki, 0, 30), 1)}, ${n2(within(s.kd, 0, 12), 1)}, 3.0, 0.005
x = v = total = 0.0
top = 0.0
for _ in range(int(6 / dt)):
    e = 1.0 - x
    total += e * dt
    v += (P * e + I * total - D * v - 0.5 * v - load) * dt
    x += v * dt
    top = max(top, x)
print("PID: highest point %.2f, at the end %.3f (goal 1)" % (top, x))

# 4. where the ground pushes
lean, a = ${+within(s.lean, -0.1, 0.35).toFixed(2)}, ${n2(within(s.rush, 0, 3), 1)}
z = lean - 0.9 / 9.81 * a
print("push at %.1f cm, foot from -12 to 12:" % (100 * z), "stands" if abs(z) <= 0.12 else "tips over")

# 5. four legs that listen to each other (trot)
want = 2 * np.pi * np.array([0, 0.5, 0.5, 0])
f = rng.uniform(0, 2 * np.pi, 4)
for _ in range(500):
    f = f + 0.02 * (2 * np.pi + ${n2(within(s.pull9, 0, 2), 1)} * np.sin(f[None] - f[:, None] - (want[None] - want[:, None])).sum(1))
print("legs ahead of the first, in turns:", (((f - f[0]) / (2 * np.pi) + 0.01) % 1 - 0.01).round(2))`,
  about: '<p>The topics follow the original: forward and inverse kinematics, damped least squares, PID and model predictive control, impedance, behaviour cloning and DAgger, simulators and domain randomisation, balance and rhythm of legged robots, and learning within safe limits. The jug, the window, the road of the student, the writing arm and the block builder are additions.</p>',
});
}
