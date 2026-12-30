{
// Step 1: light travels 0.3 metres in a billionth of a second. It has to go there and back.
const NANO = 0.299792, wait1 = s => 2 * within(s.wall1, 5, 100) / NANO;
// Step 2: two cameras. The picture is about 500 pixels "deep", and a match can be off by a quarter of a pixel.
const blur2 = s => { const z = within(s.far2, 5, 100), b = within(s.base2, 0.1, 2); return { z, b, d: 500 * b / z, off: z * z / (500 * b) * 0.25 }; };
// Step 3: a radar at 77 billion waves per second. Only the part of the speed that points at it changes the pitch.
const DISH3 = [-2.5, 0.7], CAR3 = [0.6, 2.7], unit3 = v => V.scale(1 / Math.max(1e-9, V.len(v)), v), fast3 = s => { const v = V.scale(10, V.sub([within(s.tip3[0], -3.2, 3.2), within(s.tip3[1], 0.2, 4.6)], CAR3)), u = unit3(V.sub(DISH3, CAR3)); return { v, speed: V.len(v), near: V.dot(v, u), hz: 2 * V.dot(v, u) * 77 / 0.3 }; };
// Step 4: what each sensor is good at, from 0 to 1, as a rough picture: what is it, where is it, how fast is it.
const GOOD4 = { sun: { cam: [0.95, 0.5, 0.35], lid: [0.55, 0.95, 0.5], rad: [0.15, 0.55, 0.95] }, night: { cam: [0.6, 0.3, 0.2], lid: [0.55, 0.95, 0.5], rad: [0.15, 0.55, 0.95] }, fog: { cam: [0.15, 0.1, 0.05], lid: [0.2, 0.35, 0.2], rad: [0.15, 0.55, 0.95] } }, team4 = s => [0, 1, 2].map(i => 1 - ['cam', 'lid', 'rad'].reduce((p, k) => p * (s[k] === 'yes' ? 1 - (GOOD4[s.sky] || GOOD4.sun)[k][i] : 1), 1));
// Step 5: a laser that is twisted a little and a camera whose clock is late. One car is parked 10 m away, the other crosses 50 m away with 15 m/s.
const shift5 = s => { const a = within(s.twist, -2, 2) * Math.PI / 180, t = within(s.lag, 0, 100) / 1000; return { near: 10 * Math.tan(a), far: 50 * Math.tan(a) + 15 * t }; }, CARS5 = (() => { const r = Stat.rng(4), side = [[-1, 0], [-0.95, 0.42], [-0.6, 0.5], [-0.35, 0.95], [0.45, 0.95], [0.7, 0.5], [1, 0.42], [1, 0], [-1, 0]], L = side.slice(1).map((p, i) => [side[i], p]); return { side, dots: Sig.make(46, i => { const [a, b] = L[i % 7], t = r(); return V.add(V.mix(a, b, t), [0.02 * Stat.gauss(r), 0.02 * Stat.gauss(r)]); }) }; })();
Kit.add({
  id: 'sense', tab: 'Where am I?', title: 'Where am I, and what is around me?',
  intro: 'Close your eyes and walk across your room. After three steps you put your hands out. A machine that moves has the same problem: it must know where things are, how fast they come closer, and how sure it can be. This lesson gives it ears for light, two eyes and a memory of places.',
  state: { wall1: 60, far2: 20, base2: 0.12, tip3: [-0.9, 1.7], sky: 'sun', cam: 'yes', lid: 'no', rad: 'no', twist: 1.2, lag: 40, sda: 3, sdb: 2, drift7: 0.6, know7: 'no', stops: 1, shaky: 0.03, mid9: [-0.4, 1.7], head9: 0, list10: 'names', fine10: 0, fz: 500, bz: 0.12, dz: 3, R: [[0.6, -0.8], [0.8, 0.6]], pl: [2, 1], tl: [0.5, -0.3], old: -0.4, ev: 1.7 },
  steps: [
    { name: 'An echo of light', title: 'Shout with light and count the time', ...DESK,
      text: 'A <b>lidar</b> sends out a flash of light and waits for the echo. Light is fast: it covers 30 centimetres in a <b>billionth</b> of a second. So the clock must be extremely good. Move the wall. How long is the way there and back?',
      draw: s => { const d = within(s.wall1, 5, 100), X = -2.6 + 5.4 * d / 100, w = span(0, 1, 100).map(x => [-2.5 + (X + 2.5) * x, 2.9 + 0.13 * Math.sin(x * d * 1.2) * Math.sin(Math.PI * x)]), P = [-3, 3, 0.9, 0.7], T = 700; return [slab('g', [-3.3, 3.3, 2.15, 2.3], 'soft', { alpha: 1 }), ...carTop('c', [-2.95, 2.9], 0, 'q', 0.9), path('b', w, 'k', { w: 2.4 }), slab('w', [X, X + 0.18, 2.3, 4], 'ink', { alpha: 3 }), tag('d', (X - 2.5) / 2, 3.35, `${n2(d, 0)} m`, { size: 16, col: 'ink' }), zero('z', P), segs('s', [inPane(P, 0.02, 0), inPane(P, 0.02, 1), inPane(P, 0.02 + wait1(s) / T, 0), inPane(P, 0.02 + wait1(s) / T, 0.6)], 'k', { w: 6 }), tag('t0', inPane(P, 0.02, 0)[0], 0.55, 'flash', { size: 13 }), tag('t1', inPane(P, 0.02 + wait1(s) / T, 0)[0], 0.55, 'echo', { size: 13 })]; },
      rows: s => [['Echo after', `<b>${n2(wait1(s), 0)}</b> billionths of a second`], ['One of them too late', '15 cm too far']],
      more: 'The rule is <i>distance = speed of light × time ÷ 2</i>. A laser that turns round and round collects several hundred thousand such points every second. The result is a <b>point cloud</b>: exact places in space, but without colours, and thinner the further away things are. A car that parks uses the same trick with sound, which is almost a million times slower and therefore easier to time.',
      controls: [{ key: 'wall1', label: 'Distance to the wall, m', min: 5, max: 100, step: 1 }], sweep: { key: 'wall1', path: [5, 100], ms: 4000 },
      try: { say: 'let the echo come back after 200 billionths of a second.', show: { wall1: 30 }, ok: s => Math.abs(wait1(s) - 200) < 4, won: '30 metres there and 30 back.' } },
    { name: 'Two eyes, far away', title: 'Good up close, poor in the distance', ...DESK,
      text: 'Two cameras see a thing at slightly different places. The nearer it is, the larger the <b>difference</b>. But far away the difference shrinks to a few pixels, and a tiny slip becomes many metres. The pink bar shows where the thing <b>may be</b>. Move it away. Then put the cameras further apart.',
      draw: s => { const q = blur2(s), X = z => -2.9 + 6 * Math.min(1.02, z / 100), y = 2.6, h = 0.25 + q.b * 0.45; return [segs('r', [[-2.9, y + h], [X(q.z), y], [-2.9, y - h], [X(q.z), y]], 'q', { w: 2, alpha: 0.6 }), dots('c', [[-2.9, y + h], [-2.9, y - h]], 'q', { size: 9 }), slab('e', [X(Math.max(0, q.z - q.off)), X(q.z + q.off) + 0.03, y - 0.32, y + 0.32], 'v', { alpha: 2 }), dots('p', [[X(q.z), y]], 'k', { size: 8 }), path('a', [[-2.9, 0.9], [3.1, 0.9]], 'soft', { w: 1.3 }), ...[0, 25, 50, 75, 100].map(v => tag('m' + v, X(v), 0.6, v + ' m', { size: 12 }))]; },
      rows: s => { const q = blur2(s); return [['Difference between the eyes', `${n2(q.d, 1)} pixels`], ['May be off by', `<b>${n2(q.off, 1)} m</b>`]]; }, worked: 'If the match is wrong by a quarter of a pixel.',
      more: 'You met the rule in <a href="../chapter-08/">chapter 8</a>: <i>depth = focal length × distance of the eyes ÷ difference</i>. The mistake grows with the <b>square</b> of the depth: twice as far, four times as wrong. White walls and repeating patterns are hard as well, because there is nothing to match. One eye alone can also guess depth from experience, but only roughly, and it cannot tell a toy car nearby from a real one far away by geometry.',
      controls: [{ key: 'far2', label: 'Distance, m', min: 5, max: 100, step: 1 }, { key: 'base2', label: 'Between the eyes, m', min: 0.1, max: 2, step: 0.02 }], sweep: { key: 'far2', path: [5, 100], ms: 4500 },
      try: { say: 'know a thing 50 m away to within 1 m.', show: { far2: 50, base2: 1.6 }, ok: s => { const q = blur2(s); return q.z >= 50 && q.off < 1; }, won: 'Eyes as wide as a car. That is why cars carry them behind the windscreen, far apart, or use a laser as well.' } },
    { name: 'Hear the speed', title: 'An echo with another pitch', ...DESK, hint: 'Drag the tip of the arrow.',
      text: 'The siren of an ambulance sounds higher while it comes towards you. <b>Radar</b> uses this with radio waves: the echo of a coming car has a higher pitch. So it knows the speed <b>at once</b>, without comparing two pictures. But it notices only the part that points <b>at it</b>. Turn the arrow.',
      draw: s => { const q = fast3(s), u = unit3(V.sub(DISH3, CAR3)), a = Math.atan2(q.v[1], q.v[0]), tip = V.add(CAR3, V.scale(0.1, q.v)); return [path('l', [DISH3, CAR3], 'soft', { w: 1.6, dash: [5, 6] }), ...[0.5, 0.8, 1.1].map((r, i) => path('w' + i, span(-0.5, 0.5, 14).map(t => [DISH3[0] + r * Math.cos(t + 0.57), DISH3[1] + r * Math.sin(t + 0.57)]), 'q', { w: 2, alpha: 0.7 })), dots('r', [DISH3], 'q', { size: 11 }), tag('tr', DISH3[0], DISH3[1] - 0.4, 'radar', { size: 13 }), ...carTop('c', CAR3, V.len(q.v) < 0.5 ? 0 : a, 'k', 1.1), arrow('n', CAR3, V.add(CAR3, V.scale(0.1 * q.near, u)), 'v', '', { w: 6 }), arrow('v', CAR3, tip, 'ink', '', { w: 4, grab: 'tip3' })]; },
      rows: s => { const q = fast3(s); return [['True speed', `${n2(q.speed, 1)} m/s`], ['Coming closer with', `<b>${n2(q.near, 1)} m/s</b>`], ['Pitch changes by', `${Math.round(q.hz).toLocaleString('en-US')} Hz`]]; },
      more: 'Radar in cars works at about <b>77 GHz</b>. The change in pitch is <i>2 × speed × frequency ÷ speed of light</i>, about 510 Hz for every metre per second. Radar sees more than 200 metres far and does not mind fog or rain. Its weakness is a coarse picture: it can hardly tell whether something stands on the road or hangs above it.',
      try: { say: 'let the car drive faster than 12 m/s, while the radar reads almost 0.', show: { tip3: [-0.32, 4.1] }, ok: s => { const q = fast3(s); return q.speed > 12 && Math.abs(q.near) < 1; }, won: 'It crosses the beam at a right angle. To the radar it seems to stand still.' } },
    { name: 'Nobody sees everything', title: 'Three senses, three weaknesses', ...DESK,
      text: 'The <b>camera</b> knows what things are, but gets lost in the dark. The <b>laser</b> knows exactly where they are, but fog stops it. The <b>radar</b> knows how fast they are, in any weather, but not what they are. Change the weather and choose your team.',
      draw: s => { const T = team4(s), W = GOOD4[s.sky] || GOOD4.sun, C = { cam: 'q', lid: 'k', rad: 'v' }; return [0, 1, 2].flatMap(i => { const y = 3.7 - i * 1.25; return [tag('t' + i, -3.1, y + 0.42, ['What is it?', 'Where is it?', 'How fast is it?'][i], { size: 15, align: 'left', col: 'ink' }), rim('r' + i, [-3.1, 3.1, y - 0.14, y + 0.14]), slab('b' + i, [-3.1, -3.1 + 6.2 * T[i], y - 0.14, y + 0.14], 'ink', { alpha: 1.6 }), dots('d' + i, Object.keys(C).filter(k => s[k] === 'yes').map(k => [-3.1 + 6.2 * W[k][i], y]), 'k', { size: 5 })]; }); },
      rows: s => { const T = team4(s); return [['Weakest answer', Math.min(...T) * 100, { max: 100, col: 'v' }]]; }, worked: 'A rough picture, not measured values. Dots: each sense alone. Bars: the team.',
      more: 'Bringing the senses together is called <b>sensor fusion</b>. You can join the raw data early, join finished answers late, or join in the middle: every sense is turned into a <b>map seen from above</b>, and the maps are laid on top of each other. The middle way is common today, because from above one metre is one metre for every sense.',
      controls: [{ type: 'choice', key: 'sky', label: 'Weather', options: [['sun', 'Sunny'], ['night', 'Night'], ['fog', 'Fog']] }, { type: 'choice', key: 'cam', label: 'Camera', options: [['no', 'Off'], ['yes', 'On']] }, { type: 'choice', key: 'lid', label: 'Laser', options: [['no', 'Off'], ['yes', 'On']] }, { type: 'choice', key: 'rad', label: 'Radar', options: [['no', 'Off'], ['yes', 'On']] }],
      try: { say: 'bring all three answers above 80% at night.', show: { sky: 'night', cam: 'yes', lid: 'yes', rad: 'yes' }, ok: s => s.sky === 'night' && Math.min(...team4(s)) > 0.8, won: 'At night you need all three. Now try fog: there it is better to drive slowly.' } },
    { name: 'Line them up', title: 'A small twist, a late clock', ...DESK,
      text: 'Lay the laser points (orange) over the camera picture (blue). They do not fit! The laser is mounted with a little <b>twist</b>, and the camera\'s clock is <b>late</b>. A twist hurts more the further away things are. A late clock hurts only things that <b>move</b>. Repair both.',
      draw: s => { const q = shift5(s), P = [[-1.6, 2.1, 1.35, q.near / 10], [1.75, 2.75, 0.62, q.far / 50]]; return [path('h', [[-3.4, 2.1], [3.4, 2.1]], 'soft', { w: 1.2 }), ...P.flatMap(([x, y, k, m], i) => [path('c' + i, CARS5.side.map(p => [x + k * p[0], y - 0.65 * (i ? 0.95 : 1) + k * p[1]]), 'q', { w: 3 }), dots('d' + i, CARS5.dots.map(p => [x + 14 * m + k * p[0], y - 0.65 * (i ? 0.95 : 1) + k * p[1]]), 'k', { size: i ? 3 : 4 })]), tag('t0', -1.6, 1.0, 'parked, 10 m', { size: 14 }), tag('t1', 1.75, 1.0, 'crossing, 50 m', { size: 14 }), arrow('go', [1.4, 3.75], [2.1, 3.75], 'soft', '', { w: 3 })]; },
      rows: s => { const q = shift5(s); return [['Parked car off by', Math.abs(q.near) * 100, { max: 40, col: 'v' }], ['Crossing car off by', Math.abs(q.far) * 100, { max: 250, col: 'v' }]]; }, worked: 'In centimetres.',
      more: 'Finding the twist and the shift between two sensors is called <b>calibration</b>. In numbers it is a turn and a move: <i>place for the camera = R · place for the laser + t</i>. If a car drives 30 metres per second, a clock that is 10 thousandths of a second late already means 30 centimetres. So all sensors are started by one common signal.',
      controls: [{ key: 'twist', label: 'Twist, degrees', min: -2, max: 2, step: 0.1 }, { key: 'lag', label: 'Clock late by, ms', min: 0, max: 100, step: 5 }],
      try: { say: 'bring both cars to less than 10 cm.', show: { twist: 0, lag: 0 }, ok: s => { const q = shift5(s); return Math.abs(q.near) < 0.1 && Math.abs(q.far) < 0.1; }, won: 'The parked car shows you the twist. Then only the clock is left.' } },
    { name: 'Two shaky answers', title: 'Together they are better than the best', ...DESK,
      text: 'The camera says: about 22 metres. The radar says: about 18. Both are a bit <b>unsure</b>, shown by the width of the bells. Do not simply take the average. The <b>surer</b> one should count more. The black bell is what you know from both. Look at its width.',
      draw: s => { const a = within(s.sda, 0.8, 5), b = within(s.sdb, 0.8, 5), [m, d] = Motion.fuse([22, a], [18, b]), P = [-3.2, 3.2, 0.8, 5.6], g = (id, c, w, col, k) => path(id, span(8, 32, 200).map(x => inPane(P, (x - 8) / 24, Stat.pdf(x, c, w))), col, { w: k }); return [zero('z', P), g('a', 22, a, 'q', 3), g('b', 18, b, 'k', 3), g('f', m, d, 'ink', 4), path('m', [inPane(P, (m - 8) / 24, 0), inPane(P, (m - 8) / 24, Stat.pdf(m, m, d))], 'soft', { w: 1.5, dash: [4, 5] }), ...marks('k', P, 0.5, 8, 32, [10, 15, 20, 25, 30], v => v + ' m')]; },
      rows: s => { const a = within(s.sda, 0.8, 5), b = within(s.sdb, 0.8, 5), [m, d] = Motion.fuse([22, a], [18, b]); return [['Best guess', `<b>${n2(m, 1)} m</b>`], ['Unsure by', d, { max: 5, col: 'v' }], ['Weight of the camera', pct(b * b / (a * a + b * b), 0)]]; },
      more: 'Each answer is weighed by <i>1 ÷ spread²</i>, and these numbers add up. This is Bayes\' rule from <a href="../chapter-05/">chapter 5</a> for bells. If you do it again and again, and let the bell grow a little wider whenever time passes, you have the <b>Kalman filter</b>. It keeps rockets, phones and cars on track.',
      controls: [{ key: 'sda', label: 'Camera unsure by, m', min: 0.8, max: 5, step: 0.1 }, { key: 'sdb', label: 'Radar unsure by, m', min: 0.8, max: 5, step: 0.1 }], sweep: { key: 'sda', path: [5, 0.8], ms: 4500 },
      try: { say: 'be sure to within 1 m, with two gauges that are each worse than 1.2 m.', show: { sda: 1.4, sdb: 1.4 }, ok: s => s.sda > 1.2 && s.sdb > 1.2 && Motion.fuse([22, within(s.sda, 0.8, 5)], [18, within(s.sdb, 0.8, 5)])[1] <= 1, won: 'Two poor gauges made a good one. Even a bad second opinion never makes you less sure.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Find the door in the dark</h2><p>You are a robot in a dark room. <b>Tap</b> anywhere to send three beams that way. Every echo leaves a dot. Somewhere in the wall is a door. A beam that goes through it does not come back. Can you find it with few beams?</p><p><button id="room14" class="solid">New room</button> <button id="spin14" class="quiet">Let the computer sweep</button> <button id="lamp14" class="quiet">Light on</button></p><div class="row"><span>Beams used</span><span></span><span id="used14"></span></div><p id="say14" aria-live="polite"></p></div>
      <canvas id="dark14" style="aspect-ratio:1.25;cursor:crosshair" role="img" aria-label="A dark room seen from above. Tap to send beams in that direction"></canvas></div>`,
    mount() {
      const E = easel($('dark14')), W = 10, H = 8, R = Math.random; let me, walls, dots14 = [], rays = [], used = 0, light = false, done = false, note = '', timer = 0, fade = 0;
      const make = () => { const s = Math.floor(R() * 4), p = 1.2 + R() * ((s % 2 ? H : W) - 3.4), g = 1.1; walls = []; [[0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0]].forEach(([a, b, c, d], i) => { if (i !== s) return walls.push([a, b, c, d]); const L = Math.hypot(c - a, d - b), at = t => [a + (c - a) * t / L, b + (d - b) * t / L]; walls.push([a, b, ...at(p)], [...at(p + g), c, d]); }); me = [W * (0.35 + 0.3 * R()), H * (0.35 + 0.3 * R())]; for (let k = 0, B = []; k < 80 && B.length < 3; k++) { const x = 1.2 + R() * (W - 4), y = 1.2 + R() * (H - 4), w = 0.6 + R(), h = 0.6 + R(); if (me[0] > x - 0.7 && me[0] < x + w + 0.7 && me[1] > y - 0.7 && me[1] < y + h + 0.7 || B.some(([a, b, c, d]) => x < a + c + 0.5 && a < x + w + 0.5 && y < b + d + 0.5 && b < y + h + 0.5)) continue; B.push([x, y, w, h]); walls.push([x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]); } dots14 = []; rays = []; used = 0; light = done = false; };
      const shoot = a => { const d = Motion.beam(me, a, walls); used++; const e = [me[0] + Math.min(d, 20) * Math.cos(a), me[1] + Math.min(d, 20) * Math.sin(a)]; rays.push(e); if (d > 50) return true; dots14.push(e); return false; };
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const m = 14, k = Math.min((w - 2 * m) / W, (h - 2 * m) / H), at = ([x, y]) => [m + x * k, m + y * k], or = '#ff9b61', blue = '#7aa2ff'; E.c.fillStyle = '#15161c'; E.c.fillRect(0, 0, w, h); if (light) walls.forEach(([a, b, c, d]) => E.line([at([a, b]), at([c, d])], '#f4f1ea', 3)); rays.forEach(e => { E.c.globalAlpha = 0.35; E.line([at(me), at(e)], done && !dots14.includes(e) ? or : blue, 1.4); E.c.globalAlpha = 1; }); dots14.forEach(p => E.dot(at(p), 3.5, or)); E.dot(at(me), 9, blue); }, tell = () => { $('used14').textContent = used; $('say14').textContent = note; draw(); };
      const won = who => { done = true; light = true; note = `${who} found the door with ${used} ${used === 1 ? 'beam' : 'beams'}.`; };
      $('dark14').onpointerdown = e => { clearInterval(timer); if (done) { note = 'Press "New room" for another try.'; return tell(); } const r = $('dark14').getBoundingClientRect(), k = Math.min((r.width - 28) / W, (r.height - 28) / H), a = Math.atan2(e.clientY - r.top - 14 - me[1] * k, e.clientX - r.left - 14 - me[0] * k); rays = []; const hit = [-0.06, 0, 0.06].map(d => shoot(a + d)).some(v => v); note = 'Echoes. Look for a direction where the wall is missing.'; if (hit) won('You'); tell(); };
      $('room14').onclick = () => { clearInterval(timer); make(); note = 'A new room. Tap somewhere.'; tell(); };
      $('lamp14').onclick = () => { light = !light; note = light ? 'So this is what the room looks like.' : 'Dark again.'; tell(); };
      $('spin14').onclick = () => { clearInterval(timer); if (done) make(); used = 0; dots14 = []; rays = []; let i = 0; const from = TAU * R(); note = 'It turns round in small steps, like a real laser.'; timer = setInterval(() => { if (!$('dark14')) return clearInterval(timer); rays = rays.slice(-6); if (shoot(from + TAU * i / 72)) { won('The computer'); clearInterval(timer); } else if (++i >= 72) { clearInterval(timer); light = true; note = 'A block hides the door from here. The robot would have to move to find it.'; } tell(); }, 40); };
      make(); note = 'Tap in any direction.'; tell(); return () => { if ($('dark14')) draw(); };
    } },
  builder: {
    inputs: { f: { name: 'Focal length', cls: 'q', about: 'How "deep" the camera is, in pixels.', get: s => s.fz }, b: { name: 'Between eyes', cls: 'q', about: 'Distance of the two cameras in metres.', get: s => s.bz }, d: { name: 'Difference', cls: 'k', about: 'How far the thing moves between the two pictures, in pixels.', get: s => s.dz }, R: { name: 'Turn', cls: 'q', about: 'How the laser is turned against the camera, a matrix.', get: s => s.R }, p: { name: 'Laser point', cls: 'k', about: 'A point as the laser sees it.', get: s => s.pl }, t: { name: 'Shift', cls: 'v', about: 'Where the laser sits, seen from the camera.', get: s => s.tl },
      o: { name: 'Old belief', cls: 'q', about: 'The log-odds of a square before this beam.', get: s => s.old }, e: { name: 'New echo', cls: 'k', about: 'What this beam adds.', get: s => s.ev } },
    vary: ['fz', 'bz', 'dz', 'R', 'pl', 'tl', 'old', 'ev'], blocks: ['times', 'divide', 'add', 'sub', 'matmul', 'sigmoid', 'over'],
    tasks: [
      { name: 'Depth from two eyes', say: 'Multiply focal length and distance of the eyes, and divide by the difference.', goal: s => s.fz * s.bz / s.dz, recipe: { m: ['times', 'f', 'b'], z: ['divide', 'm', 'd'], o: ['out', 'z'] }, remove: ['z'], done: '20 metres with the first numbers. Make the difference smaller, and the thing jumps away.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)

# 1. an echo of light
c = 299_792_458.0
wall = ${n2(within(s.wall1, 5, 100), 0)}.0
t = 2 * wall / c
print("wall at %.0f m: echo after %.0f ns" % (wall, t * 1e9))

# 2. depth from two eyes, with a match that is a quarter of a pixel off
f, base = 500.0, ${n2(within(s.base2, 0.1, 2))}
for z in (5, 20, 50, 100):
    d = f * base / z
    print("at %3d m: difference %5.1f px, may be off by %.1f m" % (z, d, z ** 2 / (f * base) * 0.25))

# 3. two shaky answers
def fuse(m1, s1, m2, s2):
    w1, w2 = 1 / s1 ** 2, 1 / s2 ** 2
    return (w1 * m1 + w2 * m2) / (w1 + w2), (w1 + w2) ** -0.5
print("fused: %.1f m, unsure by %.2f m" % fuse(22, ${n2(within(s.sda, 0.8, 5), 1)}, 18, ${n2(within(s.sdb, 0.8, 5), 1)}))

# 4. a map of beliefs: a robot in a square room of 10 m, squares of 0.5 m
n, size = 20, 0.5
L = np.zeros((n, n))
for x, y in [(3.0, 3.0), (7.0, 6.0), (4.0, 8.0)]:
    for a in np.linspace(0, 2 * np.pi, 120, endpoint=False):
        dx, dy = np.cos(a), np.sin(a)
        r = min((9.75 - x) / dx if dx > 1e-9 else np.inf, (0.25 - x) / dx if dx < -1e-9 else np.inf,
                (9.75 - y) / dy if dy > 1e-9 else np.inf, (0.25 - y) / dy if dy < -1e-9 else np.inf)
        r += 0.05 * rng.normal()
        cells = {(int((y + d * dy) / size), int((x + d * dx) / size)) for d in np.arange(0, r - size, size / 4)}
        for i, j in cells:
            L[i, j] -= 0.4
        L[min(n - 1, int((y + r * dy) / size)), min(n - 1, int((x + r * dx) / size))] += 0.85
p = 1 / (1 + np.exp(-L))
for row in p[::-2]:
    print("".join("#" if v > 0.6 else "." if v < 0.4 else "?" for v in row))`,
  about: '<p>The topics follow the original: cameras, lidar, radar with the Doppler effect, calibration in space and time, sensor fusion, boxes in 3D, depth from two eyes, occupancy, maps from beliefs and SLAM. The bells of two sensors, the lap round the block, the ladder, the dark room and the block builder are additions.</p>',
});
}
