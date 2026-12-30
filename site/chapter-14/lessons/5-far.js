{
// Step 1: light covers 299,792 km in a second. A rover drives, sees a cliff 20 m ahead, and you say stop.
const mars1 = s => { const d = within(s.dist, 55, 400), one = d * 1e6 / 299792.458, v = within(s.crawl, 1, 10) / 100; return { d, one, v, gone: v * 2 * one }; };
// Step 2: a hilly place on Mars, 40 × 26 squares of 5 m. The steeper, the dearer.
const HILLS2 = (() => { const B = [[12, 13, 4, 24], [22, 4, 3.4, 15], [26, 17, 4.2, 25], [34, 5, 3, 12], [5, 22, 3, 12]]; return Vision.make(26, (i, j) => B.reduce((s, [x, y, w, h]) => s + h * Math.exp(-((j - x) ** 2 + (i - y) ** 2) / (2 * w * w)), 0), 40); })(), STEEP2 = HILLS2.map((r, i) => r.map((_, j) => { const g = (a, b) => HILLS2[within(a, 0, 25)][within(b, 0, 39)]; return Math.atan(Math.hypot(g(i, j + 1) - g(i, j - 1), g(i + 1, j) - g(i - 1, j)) / 10) / Math.PI * 180; })), way2 = Stat.keep(k => { const C = STEEP2.map(r => r.map(a => 1 + k * (a / 10) ** 2)), q = Motion.way(C, [13, 1], [13, 38]); return { path: q.path, max: Math.max(...q.path.map(([i, j]) => STEEP2[i][j])), len: q.path.slice(1).reduce((s, p, i) => s + 5 * Math.hypot(p[0] - q.path[i][0], p[1] - q.path[i][1]), 0) }; });
// Step 3: a picture kept in memory while rays from space flip bits. Copies vote pixel by pixel.
const PIC3 = Vision.make(26, (i, j) => { const x = j - 12.5, y = i - 12.5; return +(Math.hypot(x, y) < 10.5 && !(Math.hypot(x - 4, y + 3) < 2.6 || Math.hypot(x + 4, y + 4) < 1.7 || Math.hypot(x + 2, y - 4) < 3.2)); }), flip3 = Stat.keep((p, n) => { const r = Stat.rng(17), C = Sig.make(n, () => PIC3.map(q => q.map(v => (r() < p ? 1 - v : v)))), A = PIC3.map((q, i) => q.map((_, j) => +(C.reduce((s, c) => s + c[i][j], 0) > n / 2))); return { A, bad: A.flat().filter((v, i) => v !== PIC3.flat()[i]).length }; }), f3 = s => flip3(+(within(s.rays, 0, 20) / 100).toFixed(3), [1, 3, 5].includes(+s.copies) ? +s.copies : 1);
// Step 4: a picture of 4 million pixels with 8 bits each, sent with 100,000 bits a second. Only the strongest waves in it are sent.
const DUNES4 = Vision.make(32, (i, j) => within(0.55 + 0.22 * Math.sin(i / 3.1 + 1.4 * Math.sin(j / 6)) + 0.18 * Math.cos(j / 8) - (Math.hypot(i - 9, j - 22) < 4 ? 0.35 : 0) + (Math.hypot(i - 22, j - 9) < 3 ? 0.3 : 0), 0, 1)), COS4 = Vision.make(32, (k, n) => Math.sqrt((k ? 2 : 1) / 32) * Math.cos(Math.PI * (n + 0.5) * k / 32)), WAVES4 = M.mul(M.mul(COS4, DUNES4), M.T(COS4)), RANK4 = WAVES4.flat().map(Math.abs).sort((a, b) => b - a), send4 = Stat.keep(p => { const n = Math.max(1, Math.round(p * 1024)), cut = RANK4[n - 1], A = M.mul(M.mul(M.T(COS4), WAVES4.map(r => r.map(v => (Math.abs(v) >= cut ? v : 0)))), COS4); return { A: A.map(r => r.map(v => within(v, 0, 1))), off: Math.sqrt(Stat.mean(A.flat().map((v, i) => (v - DUNES4.flat()[i]) ** 2))), secs: 320 * n / 1024 }; }), s4 = s => send4(+(within(s.detail, 1, 100) / 100).toFixed(2));
// Step 5: a map from orbit, and what the camera sees below. The light is different and the camera is noisy.
const MAP5 = (() => { const r = Stat.rng(12), C = Sig.make(22, () => [60 * r(), 60 * r(), 1.8 + 6 * r() ** 2]); return Vision.make(60, (i, j) => within(C.reduce((s, [x, y, w]) => { const d = Math.hypot(j - x, i - y) / w; return s - 0.34 / (1 + Math.exp(14 * (d - 0.8))) + 0.24 * Math.exp(-((d - 1) ** 2) / 0.018); }, 0.55), 0.05, 0.95)); })(), SPOT5 = [31, 16], cut5 = (i, j) => MAP5.slice(i, i + 16).map(q => q.slice(j, j + 16)), SEEN5 = (() => { const r = Stat.rng(5); return cut5(...SPOT5).map(q => q.map(v => within(0.25 + 0.6 * v + 0.03 * Stat.gauss(r), 0, 1))); })(), alike5 = (A, B) => { const a = A.flat(), b = B.flat(), m = Stat.mean(a), n = Stat.mean(b), x = a.map(v => v - m), y = b.map(v => v - n); return V.dot(x, y) / Math.max(1e-9, V.len(x) * V.len(y)); }, at5 = s => { const k = 3.9 / 60, j = Math.round(within((within(s.pane[0], -9, 9) + 3.1) / k - 8, 0, 44)), i = Math.round(within((4.4 - within(s.pane[1], -9, 9)) / k - 8, 0, 44)); return { i, j, x: -3.1 + (j + 8) * k, y: 4.4 - (i + 8) * k, r: alike5(cut5(i, j), SEEN5) }; };
// Step 6: how much of each colour is left, per metre of clear sea water. Rough numbers.
const SEA6 = [['red', 0.35, 'v'], ['green', 0.07, 'k'], ['blue', 0.03, 'q']], sea6 = (s, a) => { const d = within(s.deep, 0, 40), n = within(s.close6, 0.5, 6); return s.lamp === 'yes' ? Math.max(Math.exp(-a * d), Math.exp(-a * 2 * n)) : Math.exp(-a * d); };
// Step 7: robots look for people in a collapsed house, 22 × 14 squares. They see two squares far, but not through walls.
const RUIN7 = (() => { const G = Vision.make(14, () => 1, 22); for (const [i, a, b] of [[4, 0, 6], [4, 9, 16], [9, 3, 12], [9, 15, 21]]) for (let j = a; j <= b; j++) G[i][j] = Infinity; for (const [j, a, b] of [[7, 9, 11], [12, 0, 2], [16, 5, 7], [18, 10, 12]]) for (let i = a; i <= b; i++) G[i][j] = Infinity; return G; })(), seek7 = Stat.keep((n, team) => {
  const seen = Vision.make(14, () => 0, 22), free = RUIN7.flat().filter(v => v === 1).length, P = Sig.make(n, i => [6 + (i % 3), 0 + Math.floor(i / 3)]), out = [];
  const look = () => P.forEach(([y, x]) => { for (let a = 0; a < 40; a++) for (let d = 0; d <= 2.6; d += 0.25) { const i = Math.round(y + d * Math.sin(TAU * a / 40)), j = Math.round(x + d * Math.cos(TAU * a / 40)); if (!(RUIN7[i]?.[j])) break; seen[i][j] = 1; if (RUIN7[i][j] === Infinity) break; } }), snap = () => out.push({ seen: seen.map(r => r.slice()), P: P.map(p => p.slice()), done: seen.flat().filter((v, k) => v && RUIN7[Math.floor(k / 22)][k % 22] === 1).length / free }); look(); snap();
  for (let t = 0; t < 120 && out.at(-1).done < 1; t++) { const goals = []; P.forEach((p, k) => { const W = Motion.way(RUIN7, p, p).D; let best = null, low = Infinity; for (let c = 0; c < 308; c++) { const i = Math.floor(c / 22), j = c % 22; if (seen[i][j] || RUIN7[i][j] !== 1 || W[c] === Infinity) continue; const crowd = team === 'yes' ? goals.reduce((s, g) => s + Math.max(0, 9 - Math.hypot(g[0] - i, g[1] - j)), 0) : 0, v = W[c] + 1.5 * crowd; if (v < low) { low = v; best = [i, j]; } } if (!best) return; goals.push(best); const q = Motion.way(RUIN7, p, best).path; P[k] = q[1] || p; }); look(); snap(); }
  return out;
}, 12), s7 = s => { const A = seek7(Math.round(within(s.crew, 1, 5)), s.team7 === 'yes' ? 'yes' : 'no'), t = Math.min(A.length - 1, Math.round(within(s.time7, 0, 120))); return { A, t, now: A[t], all: A.length - 1 }; };
// Step 8: twelve robots that see only their nearest friends.
const START8 = (() => { const r = Stat.rng(8); return Sig.make(12, i => [i % 2 ? 0.7 + 2.3 * r() : -3 + 2.3 * r(), 0.6 + 3.7 * r()]); })(), meet8 = Stat.keep((k, n) => { const F = Motion.friends(START8, k); let X = START8; for (let i = 0; i < n; i++) X = Motion.meet(X, F); const c = V.scale(1 / 12, X.reduce((a, b) => V.add(a, b))); return { F, X, far: Math.max(...X.map(p => V.len(V.sub(p, c)))) }; }), e8 = s => meet8(Math.round(within(s.pals, 1, 5)), Math.round(within(s.rounds8, 0, 40)));
// Step 9: a flock of 26 with three rules.
const birds9 = Stat.keep((apart, same, close) => { const r = Stat.rng(3); let X = Sig.make(26, () => [-1.6 + 3.2 * r(), 0.9 + 3 * r()]), W = Sig.make(26, () => { const a = TAU * r(); return [Math.cos(a), Math.sin(a)]; }); const H = [X]; for (let t = 0; t < 90; t++) { [X, W] = Motion.flock(X, W, { apart, same, close, dt: 0.05, top: 1.2, near: 0.6, see: 1.8 }); H.push(X); } const m = X.map((_, i) => H.map(h => h[i])), c = V.scale(1 / 26, X.reduce((a, b) => V.add(a, b))), one = W.map(w => V.scale(1 / Math.max(1e-9, V.len(w)), w)); let near = Infinity; X.forEach((p, i) => X.forEach((q, j) => { if (i < j) near = Math.min(near, V.len(V.sub(p, q))); })); return { X, W: one, m, c, order: V.len(V.scale(1 / 26, one.reduce((a, b) => V.add(a, b)))), wide: Math.max(...X.map(p => V.len(V.sub(p, c)))), near }; }, 40), b9 = s => birds9(+within(s.apart, 0, 2).toFixed(1), +within(s.same, 0, 1).toFixed(1), +within(s.close, 0, 1).toFixed(1));
Kit.add({
  id: 'far', tab: 'Far away', title: 'Far away, and together',
  intro: 'On Mars nobody can help. Under water no message gets through. In a collapsed house it is dark and every minute counts. And beside a person, a robot must behave so that people trust it. In these places machines have to decide by themselves, or decide together with others.',
  state: { dist: 225, crawl: 4, cautious: 0, rays: 6, copies: '1', detail: 100, pane: [-1.2, 3.2], deep: 10, lamp: 'no', close6: 4, crew: 3, team7: 'no', time7: 10, pals: 1, rounds8: 0, apart: 1.2, same: 0, close: 0, alpha: 1, door: 'same', swing: 0, seen11: 0.4, al: 0.7, hu: [1, 0.2], re: 0.3, ro: [0.4, 0.9], n1: [0, 1], n2: [3, 1], n3: [0, 4], third: 0.3333, costs: [1.2, 0.3, 2], minus: -2 },
  steps: [
    { name: 'A message to Mars', title: 'Stop! ... Did you hear me?', ...DESK,
      text: 'A rover on Mars drives towards a cliff. It sees the edge <b>20 metres</b> ahead and sends you a picture. You answer at once: "Stop!" But light needs <b>minutes</b> for each way. Depending on where the planets are, Mars is 55 to 400 million kilometres away. Does your word arrive in time?',
      draw: s => { const q = mars1(s), X = d => -2.5 + 4.6 * (d - 55) / 345, r = -3 + 0.17 * Math.min(q.gone, 24), fall = q.gone > 20, E = -3 + 3.4; return [disc('earth', [-3, 3.9], 0.26, 'q', { alpha: 5 }), disc('mars', [X(q.d) + 0.45, 3.9], 0.18, 'k', { alpha: 5 }), segs('ray', [[-2.68, 3.9], [X(q.d) + 0.2, 3.9]], 'soft', { w: 2, dash: [5, 6] }), tag('te', -3, 3.35, 'Earth', { size: 13 }), tag('tm', X(q.d) + 0.45, 3.35, 'Mars', { size: 13 }), area('g', [[-3.3, 0.5], [E + 0.25, 0.5], [E + 0.25, 1.7], [-3.3, 1.7]], 'k', { alpha: 1.6 }), slab('g2', [E + 1.0, 3.3, 0.5, 0.75], 'k', { alpha: 1.6 }), ...(fall ? carTop('r', [E + 0.62, 1.05], -1.2, 'v', 0.7) : [...carTop('r', [r, 1.86], 0, 'ink', 0.7)]), segs('s', [[-3, 1.45], [Math.min(E + 0.2, r), 1.45]], fall ? 'v' : 'q', { w: 4 }), tag('d', -1.5, 2.35, `${n2(q.gone, 0)} m until "stop"`, { size: 14, col: 'ink' })]; },
      rows: s => { const q = mars1(s); return [['One way', `<b>${n2(q.one / 60, 1)} minutes</b>`], ['There and back', `${n2(2 * q.one / 60, 1)} minutes`], ['The rover', q.gone > 20 ? '<b>falls</b>' : 'stops in time']]; },
      more: 'So nobody drives a rover with a joystick. People send a <b>plan for the day</b>, and the rover finds its own way between the stones: it takes pictures with two eyes, builds a map of heights, and picks a safe arc. On the Moon it is easier: about 1.3 seconds each way. You can try that in the experiment below.',
      controls: [{ key: 'dist', label: 'Distance, million km', min: 55, max: 400, step: 5 }, { key: 'crawl', label: 'Rover, cm per second', min: 1, max: 10, step: 0.5 }], sweep: { key: 'dist', path: [55, 400], ms: 4500 },
      try: { say: 'let it drive 2 cm per second or more, and still stop in time.', show: { dist: 100, crawl: 2 }, ok: s => { const q = mars1(s); return s.crawl >= 2 && q.gone <= 20; }, won: 'Two centimetres a second. That is no way to explore a planet.' } },
    { name: 'A way over the hills', title: 'Shorter, or safer?', ...DESK,
      text: 'The rover plans its own way over a map of heights: dark is low, bright is <b>high</b>. The straight way is short but goes over steep hills, where wheels slip. Give every square a <b>price</b>: the steeper, the dearer. The computer finds the cheapest way. How <b>careful</b> shall it be?',
      draw: s => { const q = way2(+within(s.cautious, 0, 5).toFixed(1)), k = 6.2 / 40, c = ([i, j]) => [-3.1 + (j + 0.5) * k, 2.4 + 13 * k - (i + 0.5) * k]; return [photo('h', 0, 2.4, 6.2, HILLS2.map(r => r.map(v => 0.25 + v / 45))), path('p', q.path.map(c), q.max > 20 ? 'v' : 'q', { w: 5 }), dots('a', [c(q.path[0]), c(q.path.at(-1))], 'k', { size: 10 })]; },
      rows: s => { const q = way2(+within(s.cautious, 0, 5).toFixed(1)); return [['Length', `${n2(q.len, 0)} m`], ['Steepest place', q.max, { max: 40, col: 'v' }]]; }, worked: 'In degrees.',
      more: 'The search is <b>Dijkstra\'s</b> method: it spreads out from the start like water, always continuing where the price so far is lowest, until it reaches the goal. With a good guess for the rest of the way it needs fewer squares and is called <b>A*</b>. Navigation in your phone works the same way, with streets in place of squares.',
      controls: [{ key: 'cautious', label: 'Careful', min: 0, max: 5, step: 0.1 }], sweep: { key: 'cautious', path: [0, 5], ms: 3500 },
      try: { say: 'never go steeper than 15 degrees, on a way of at most 235 metres.', show: { cautious: 0.1 }, ok: s => { const q = way2(+within(s.cautious, 0, 5).toFixed(1)); return q.max <= 15 && q.len <= 235; }, won: 'A bit longer, but on firm ground. More fear only makes the way longer.' } },
    { name: 'Rays that flip bits', title: 'Keep it three times', ...DESK,
      text: 'In space tiny fast particles hit the computer. Now and then one turns a <b>0 into a 1</b>. On Earth the air protects us. Here is a picture in memory, and some of its dots are wrong. Keep <b>three copies</b> and let them vote on every dot. Two would have to fail at the same place.',
      draw: s => { const q = f3(s); return [photo('p', 0, 2.4, 4.4, q.A.map(r => r.map(v => 0.12 + 0.8 * v)))]; },
      rows: s => { const q = f3(s); return [['Wrong dots', q.bad, { max: 140, col: 'v' }], ['Memory needed', { 3: '3 times', 5: '5 times' }[s.copies] || 'once']]; }, worked: 'Out of 676.',
      more: 'You know the vote from the last lesson. Space computers use it for their most important parts, and they use special chips that are old and slow but hard to disturb. The computer of the Mars rovers Curiosity and Perseverance runs at about 200 million steps per second, less than a cheap phone. A learned model for such a machine has to be <b>very small</b>.',
      controls: [{ key: 'rays', label: 'Flipped dots, %', min: 0, max: 20, step: 0.5 }, { type: 'choice', key: 'copies', label: 'Copies', options: [['1', '1'], ['3', '3'], ['5', '5']] }], sweep: { key: 'rays', path: [0, 20], ms: 4000 },
      try: { say: 'with 5% or more flipped dots, have at most 10 wrong ones.', show: { rays: 6, copies: '5' }, ok: s => s.rays >= 5 && f3(s).bad <= 10, won: 'Many weak memories make one strong one.' } },
    { name: 'A photo through a straw', title: 'What is worth sending?', ...DESK,
      text: 'The line home is <b>thin</b>. One photo in full takes more than <b>five minutes</b>. But a picture is made of waves, from large and soft to small and sharp, and most of them are nearly zero. Send only the <b>strongest</b>. How few are enough, until you see that something is missing?',
      draw: s => { const q = s4(s); return [photo('o', -1.62, 2.7, 2.9, DUNES4), photo('p', 1.62, 2.7, 2.9, q.A), tag('a', -1.62, 0.92, 'on Mars', { size: 14 }), tag('b', 1.62, 0.92, 'on Earth', { size: 14 })]; },
      rows: s => { const q = s4(s); return [['Takes', q.secs, { max: 320, col: 'q' }], ['Differs by', q.off * 100, { max: 20, col: 'v' }]]; }, worked: 'In seconds and percent. 4 million pixels, 100,000 bits per second, 8 bits per value. The places of the values are not counted.',
      more: 'This is the idea behind JPEG, from <a href="../chapter-09/">chapter 9</a>. The other answer is to <b>choose on board</b>: a small model looks at the pictures and sends only the interesting ones, such as a dust devil or a strange stone. Some satellites already throw away pictures that show nothing but clouds.',
      controls: [{ key: 'detail', label: 'Waves sent, %', min: 1, max: 100, step: 1 }], sweep: { key: 'detail', path: [100, 1], ms: 4500 },
      try: { say: 'send it in less than 30 seconds, but differ by less than 4%.', show: { detail: 8 }, ok: s => { const q = s4(s); return q.secs < 30 && q.off < 0.04; }, won: 'Less than a tenth of the data, and you hardly notice.' } },
    { name: 'Where am I landing?', title: 'Find the craters again', ...DESK, hint: 'Drag the frame on the map.',
      text: 'There is no GPS on Mars. While a lander falls, its camera looks down (right). It carries a <b>map</b> made from orbit (left). Drag the frame until the piece of the map <b>looks like</b> the camera picture. The light is different, so compare shapes, not brightness.',
      draw: s => { const q = at5(s), w = 8 * 3.9 / 60; return [photo('m', -1.15, 2.45, 3.9, MAP5), photo('c', 2.3, 3.1, 1.75, SEEN5), tag('tc', 2.3, 1.95, 'camera', { size: 14 }), rim('f', [q.x - w, q.x + w, q.y - w, q.y + w], 'k', { w: 4 }), dots('d', [[q.x, q.y]], 'k', { size: 6, grab: 'pane' })]; },
      rows: s => { const q = at5(s); return [['Looks alike', Math.max(0, q.r) * 100, { max: 100, col: 'k' }]]; },
      more: 'This is <b>terrain relative navigation</b>. The likeness is a correlation: first subtract the mean brightness from both pictures, and then see whether they are bright and dark at the same places. The rover Perseverance landed this way in 2021, and steered away from dangerous ground during the last minute.',
      try: { say: 'find the place: more than 90% alike.', show: { pane: [-3.1 + 24 * 3.9 / 60, 4.4 - 39 * 3.9 / 60] }, ok: s => at5(s).r > 0.9, won: 'The computer tries all places in a moment. You looked for a crater you knew.' } },
    { name: 'Down in the sea', title: 'Red is the first to go', ...DESK,
      text: 'Water swallows light, and <b>red</b> first. Ten metres down, a red fish looks almost black. Radio does not get through either, so a diving robot has no GPS and nobody to ask. Go down and watch the colours. Then switch on a <b>lamp</b> and go <b>close</b>.',
      draw: s => { const P = [-3, 3.1, 0.9, 3.4], d = within(s.deep, 0, 40); return [zero('z', P), ...SEA6.map(([n, a, c]) => path('l' + n, span(0, 40, 80).map(x => inPane(P, x / 40, Math.exp(-a * x))), c, { w: 2.4, alpha: 0.45 })), segs('v', [inPane(P, d / 40, 0), inPane(P, d / 40, 1)], 'soft', { w: 1.4, dash: [5, 5] }), ...SEA6.map(([n, a, c], i) => dots('d' + n, [inPane(P, d / 40, sea6(s, a))], c, { size: 10 })), ...[0, 20, 40].map(v => tag('m' + v, inPane(P, v / 40, 0)[0] - (v === 40 ? 0.15 : 0), 0.55, v + ' m', { size: 13 }))]; },
      rows: s => SEA6.map(([n, a, c]) => [n[0].toUpperCase() + n.slice(1), sea6(s, a) * 100, { max: 100, col: c }]), worked: 'In percent of what is there at the surface. Pink stands for red, orange for green. Rough numbers for clear water.',
      more: 'The loss follows <i>e^(−a · distance)</i>. With a lamp the light travels to the thing and back, so two metres away means four metres of water. Under water robots listen instead: <b>sound</b> carries for kilometres. It is slow, about 1500 metres per second, and carries only a trickle of data.',
      controls: [{ key: 'deep', label: 'Depth, m', min: 0, max: 40, step: 1 }, { type: 'choice', key: 'lamp', label: 'Lamp', options: [['no', 'Off'], ['yes', 'On']] }, { key: 'close6', label: 'Distance to the fish, m', min: 0.5, max: 6, step: 0.1 }], sweep: { key: 'deep', path: [0, 40], ms: 4500 },
      try: { say: 'at 20 m or deeper, see at least 40% of the red.', show: { deep: 20, lamp: 'yes', close6: 1 }, ok: s => s.deep >= 20 && sea6(s, 0.35) >= 0.4, won: 'Every diver knows this: go near, and bring your own light.' } },
    { name: 'Search together', title: 'Who looks where?', ...DESK,
      text: 'A house has collapsed. Robots (orange) search it, and each always goes to the <b>edge</b> of what is known. If all choose the <b>nearest</b> edge, they run behind each other. If they <b>share out</b> the edges, each takes another corner. Move the time and compare.',
      draw: s => { const q = s7(s), k = 6.2 / 22, X = j => -3.1 + (j + 0.5) * k, Y = i => 2.4 + 7 * k - (i + 0.5) * k; return [photo('m', 0, 2.4, 6.2, q.now.seen.map((r, i) => r.map((v, j) => (!v ? 0.62 : RUIN7[i][j] === 1 ? 1 : 0)))), ...Array.from({ length: q.now.P.length }, (_, r) => path('w' + r, q.A.slice(0, q.t + 1).map(a => [X(a.P[r][1]) + 0.04 * r, Y(a.P[r][0]) + 0.04 * r]), 'k', { w: 2, alpha: 0.6 })), dots('r', q.now.P.map(([i, j], r) => [X(j) + 0.04 * r, Y(i) + 0.04 * r]), 'k', { size: 9 })]; },
      rows: s => { const q = s7(s); return [['Searched', q.now.done * 100, { max: 100, col: 'q' }], ['Everything searched after', `<b>${q.all} steps</b>`]]; }, worked: 'Grey: unknown. Black: walls.',
      more: 'The edge between known and unknown is called the <b>frontier</b>. To share it out, the robots hold a small auction: each says how far it is from every place, and nobody bids on a place that is close to another one\'s goal. If the radio breaks off, each goes on alone, and they join their maps when they meet again.',
      controls: [{ key: 'time7', label: 'Steps', min: 0, max: 80, step: 1 }, { key: 'crew', label: 'Robots', min: 1, max: 5, step: 1 }, { type: 'choice', key: 'team7', label: 'They', options: [['no', 'Take the nearest'], ['yes', 'Share out']] }], sweep: { key: 'time7', path: [0, 20], ms: 5000, whole: true },
      try: { say: 'with 3 robots, search everything in 40 steps or less.', show: { crew: 3, team7: 'yes', time7: 40 }, ok: s => { const q = s7(s); return Math.round(s.crew) === 3 && q.t <= 40 && q.now.done >= 1; }, won: 'The same robots, better agreed.' } },
    { name: 'Agree without a boss', title: 'Let us meet somewhere', ...DESK,
      text: 'Twelve robots want to meet, but nobody is in charge, and each sees only its <b>nearest friends</b> (lines). The rule: go to the <b>middle</b> of yourself and your friends. Again and again. Will all of them end in one place? With too few friends they fall into <b>groups</b>.',
      draw: s => { const q = e8(s); return [segs('l', q.F.flatMap((f, i) => f.filter(j => j > i).flatMap(j => [q.X[i], q.X[j]])), 'soft', { w: 1.6 }), ...START8.map((p, i) => segs('t' + i, [p, q.X[i]], 'q', { w: 1.2, alpha: 0.3 })), dots('p', q.X, 'q', { size: 9 })]; },
      rows: s => { const q = e8(s); return [['Furthest from the middle', q.far, { max: 4, col: 'v' }]]; },
      more: 'This is called <b>consensus</b>. It works whenever the lines join everybody, even over many corners. Then everyone agrees, and nobody has given an order. Robots use it to agree on a place, a time, a direction or a map. If one drops out, the others go on. That is why a swarm is hard to break.',
      controls: [{ key: 'pals', label: 'Friends each one chooses', min: 1, max: 5, step: 1 }, { key: 'rounds8', label: 'Rounds', min: 0, max: 40, step: 1 }], sweep: { key: 'rounds8', path: [0, 40], ms: 5000, whole: true },
      try: { say: 'bring all of them within 0.2 of the middle.', show: { pals: 4, rounds8: 40 }, ok: s => e8(s).far < 0.2, won: 'Nobody told them where. They found it.' } },
    { name: 'Three rules make a flock', title: 'Fly like starlings', ...DESK,
      text: 'A flock of birds looks as if somebody were directing it. Three small rules are enough, and each bird looks only at its <b>neighbours</b>: <b>keep apart</b>, <b>fly the same way</b>, <b>stay close</b>. At the moment only the first is on, and they scatter. Turn up the others.',
      draw: s => { const q = b9(s), z = Math.min(1, 2 / Math.max(0.5, q.wide)), c = p => V.add([0, 2.4], V.scale(z, V.sub(p, q.c))), inside = p => Math.abs(p[0]) < 3.4 && p[1] > -0.4 && p[1] < 5.2; return [...q.m.map((m, i) => { const L = m.slice(-28).map(c).filter(inside); return path('t' + i, L.length > 1 ? L : [c(q.X[i]), c(q.X[i])], 'q', { w: 1.6, alpha: 0.3 }); }), ...q.X.map((p, i) => { const [x, y] = c(p), [a, b] = q.W[i]; return area('b' + i, [[x + 0.17 * a, y + 0.17 * b], [x - 0.11 * a - 0.09 * b, y - 0.11 * b + 0.09 * a], [x - 0.11 * a + 0.09 * b, y - 0.11 * b - 0.09 * a]], 'ink', { alpha: 5 }); })]; },
      rows: s => { const q = b9(s); return [['Fly the same way', q.order * 100, { max: 100, col: 'q' }], ['Flock reaches', q.wide, { max: 6, col: 'v' }]]; }, worked: 'The picture zooms out when they scatter.',
      more: 'The rules come from computer animation, where such creatures are called <b>boids</b>. They are used in films and for groups of drones. The birds do not know the shape of the flock. It appears from many small decisions, like a traffic jam or a path worn into a lawn.',
      controls: [{ key: 'apart', label: 'Keep apart', min: 0, max: 2, step: 0.1 }, { key: 'same', label: 'Fly the same way', min: 0, max: 1, step: 0.1 }, { key: 'close', label: 'Stay close', min: 0, max: 1, step: 0.1 }], sweep: { key: 'apart', path: [0, 2], ms: 4000 },
      try: { say: 'make at least 95% fly the same way, with a flock no wider than 3.', show: { apart: 1.2, same: 0.5, close: 0.3 }, ok: s => { const q = b9(s); return q.order >= 0.95 && q.wide <= 3; }, won: 'And nobody leads.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Land on the Moon</h2><p>Fuel is short, and the Moon pulls you down. <b>Hold the button to fire</b> the engine. Touch down slower than 3 metres per second. Then try it from Earth: your command arrives <b>2.6 seconds late</b>, there and back. At last let the lander do it alone.</p><p><button id="burn14" class="solid" style="touch-action:none;user-select:none;-webkit-user-select:none">Hold to fire</button> <button id="begin14" class="quiet">New flight</button></p><div class="pick"><span>Who flies?</span><div id="pilot14"><button data-k="near">You, on board</button><button data-k="earth">You, from Earth</button><button data-k="self">The lander</button></div></div><div class="row"><span>Height</span><span></span><span id="high14"></span></div><div class="row"><span>Falls with</span><span class="bar"><b id="fallbar14" style="left:0;width:0;background:var(--v)"></b></span><span id="fall14"></span></div><div class="row"><span>Fuel</span><span class="bar"><b id="fuelbar14" style="left:0;width:0;background:var(--q)"></b></span><span id="fuel14"></span></div><p id="radio14" aria-live="polite"></p></div>
      <canvas id="moon14" style="aspect-ratio:1.15" role="img" aria-label="A lander over the ground of the Moon"></canvas></div>`,
    mount() {
      const E = easel($('moon14')), STARS = (() => { const r = Stat.rng(2); return Sig.make(50, () => [r(), 0.8 * r(), 0.6 + r()]); })(); let h = 80, v = 0, fuel = 1, fire = false, line = [], on = false, over = false, who = 'near', timer = 0, note = '', hot = false;
      const draw = () => { const [w, H] = E.begin(); if (!w) return; const g = H * 0.88, y = g - 14 - (g - 44) * Math.min(1, h / 85), x = w / 2; E.c.fillStyle = '#12131a'; E.c.fillRect(0, 0, w, H); STARS.forEach(([a, b, r]) => E.dot([a * w, b * H], r, '#cfd2dd')); E.c.fillStyle = '#8b8d96'; E.c.fillRect(0, g, w, H - g); [[0.15, 26], [0.8, 34], [0.55, 14]].forEach(([a, r]) => { E.c.fillStyle = '#6f717a'; E.c.beginPath(); E.c.ellipse(a * w, g + (H - g) * 0.5, r, r * 0.25, 0, 0, TAU); E.c.fill(); }); if (hot) { E.c.fillStyle = '#ff9b61'; E.c.beginPath(); E.c.moveTo(x - 6, y + 6); E.c.lineTo(x + 6, y + 6); E.c.lineTo(x, y + 30); E.c.fill(); } const wreck = over && Math.abs(v) > 3; E.c.fillStyle = wreck ? '#ff7ab8' : '#f4f1ea'; E.c.fillRect(x - 13, y - 12, 26, 18); [[-1, 0], [1, 0]].forEach(([d]) => E.line([[x + 10 * d, y + 4], [x + (wreck ? 24 : 18) * d, y + (wreck ? 6 : 14)]], wreck ? '#ff7ab8' : '#f4f1ea', 3)); };
      const tell = () => { $('high14').textContent = `${n2(Math.max(0, h), 0)} m`; $('fall14').textContent = `${n2(Math.max(0, -v), 1)} m/s`; $('fallbar14').style.width = within(-v * 5, 0, 100) + '%'; $('fuel14').textContent = pct(fuel, 0); $('fuelbar14').style.width = fuel * 100 + '%'; $('radio14').textContent = note; [...$('pilot14').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === who)); draw(); };
      const begin = () => { clearInterval(timer); h = 80; v = -4; fuel = 1; line = []; fire = false; hot = false; over = false; on = true; note = who === 'self' ? 'It works out the last moment to brake.' : who === 'earth' ? 'Think 2.6 seconds ahead.' : 'Down you go.'; timer = setInterval(step, 40); tell(); };
      // Gravity 1.62 m/s², the engine gives 4.5 m/s². Commands wait in a line of 65 ticks when you fly from Earth.
      const step = () => { if (!$('moon14')) return clearInterval(timer); const dt = 0.04; line.push(fire); const late = who === 'earth' ? 65 : 0, cmd = line.length > late ? line[line.length - 1 - late] : false; hot = fuel > 0 && (who === 'self' ? -v > Math.sqrt(2 * 2.3 * Math.max(0, h - 1)) + 1 : cmd); if (hot) fuel = Math.max(0, fuel - dt / 9); v += (-1.62 + (hot ? 4.5 : 0)) * dt; h += v * dt; if (h > 120) { h = 120; v = Math.min(0, v); } if (h <= 0) { h = 0; over = true; on = false; hot = false; clearInterval(timer); note = -v <= 3 ? `Landed with ${n2(-v, 1)} m/s. ${who === 'self' ? 'It had no need to ask anybody.' : 'Well done!'}` : `Crashed with ${n2(-v, 1)} m/s. ${who === 'earth' ? 'By the time you braked, it was too late.' : 'Brake earlier, in short bursts.'}`; } tell(); };
      const press = d => { if (d && !on && !over) begin(); fire = d; };
      $('burn14').onpointerdown = e => { e.preventDefault(); $('burn14').setPointerCapture?.(e.pointerId); if (who === 'self') { note = 'The lander flies alone. Just watch.'; tell(); return; } if (over) begin(); press(true); };
      $('burn14').onpointerup = $('burn14').onpointercancel = () => press(false);
      $('burn14').onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && who !== 'self') { e.preventDefault(); if (over) begin(); press(true); } };
      $('burn14').onkeyup = $('burn14').onblur = () => press(false);
      $('begin14').onclick = begin;
      $('pilot14').onclick = e => { const b = e.target.closest('button'); if (b) { who = b.dataset.k; begin(); } };
      note = 'Press "New flight" or hold the button.'; tell(); return () => { if ($('moon14')) draw(); };
    } },
  builder: {
    inputs: { a: { name: 'Your share', cls: 'q', about: 'How much the person decides, from 0 to 1.', get: s => s.al }, h: { name: 'Person', cls: 'q', about: 'Where the person steers.', get: s => s.hu }, b: { name: 'The rest', cls: 'k', about: 'One minus your share.', get: s => s.re }, r: { name: 'Computer', cls: 'k', about: 'Where the computer steers.', get: s => s.ro }, x: { name: 'You', cls: 'q', about: 'Where one robot is.', get: s => s.n1 }, y: { name: 'Friend 1', cls: 'k', about: 'Where its first friend is.', get: s => s.n2 }, z: { name: 'Friend 2', cls: 'v', about: 'Where its second friend is.', get: s => s.n3 }, t: { name: 'One third', cls: 'q', about: 'One divided by the number of robots.', get: s => s.third },
      c: { name: 'Detours', cls: 'q', about: 'How long a detour this way would be for each of three goals.', get: s => s.costs }, m: { name: 'Minus 2', cls: 'k', about: 'Long detours make a goal unlikely, so the sign is negative.', get: s => s.minus } },
    vary: ['al', 'hu', 're', 'ro', 'n1', 'n2', 'n3', 'third', 'costs', 'minus'], blocks: ['scale', 'add', 'sub', 'softmax', 'times', 'mean'],
    tasks: [
      { name: 'Steer together', say: 'Scale the person with your share, the computer with the rest, and add them.', goal: s => V.add(V.scale(s.al, s.hu), V.scale(s.re, s.ro)), recipe: { p: ['scale', 'a', 'h'], q: ['scale', 'b', 'r'], y: ['add', 'p', 'q'], o: ['out', 'y'] }, remove: ['q'], done: 'Two wishes, one movement.' },
    ] },
  code: s => `import heapq
import numpy as np
rng = np.random.default_rng(0)

# 1. a message to Mars
d = ${n2(within(s.dist, 55, 400), 0)}e6 * 1000
one = d / 299_792_458
print("one way: %.1f minutes, the rover drives %.0f m until 'stop' arrives" % (one / 60, ${n2(within(s.crawl, 1, 10), 1)} / 100 * 2 * one))

# 2. the cheapest way over hills (Dijkstra)
yy, xx = np.mgrid[0:16, 0:30]
height = 20 * np.exp(-((xx - 14) ** 2 + (yy - 8) ** 2) / 18)
gy, gx = np.gradient(height, 5.0)
steep = np.degrees(np.arctan(np.hypot(gx, gy)))
def way(care, a=(8, 0), b=(8, 29)):
    cost = 1 + care * (steep / 10) ** 2
    best, back, heap = {a: 0.0}, {}, [(0.0, a)]
    while heap:
        c, p = heapq.heappop(heap)
        if p == b:
            break
        if c > best[p]:
            continue
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                q = (p[0] + di, p[1] + dj)
                if (di or dj) and 0 <= q[0] < 16 and 0 <= q[1] < 30:
                    n = c + np.hypot(di, dj) * (cost[p] + cost[q]) / 2
                    if n < best.get(q, np.inf):
                        best[q], back[q] = n, p
                        heapq.heappush(heap, (n, q))
    path = [b]
    while path[-1] != a:
        path.append(back[path[-1]])
    return path
for care in (0, ${n2(within(s.cautious, 0, 5), 1)}, 3):
    p = way(care)
    print("care %.1f: %d squares, steepest %.0f degrees" % (care, len(p), max(steep[q] for q in p)))

# 3. copies that vote
bits = rng.integers(0, 2, 100_000)
for copies in (1, 3, 5):
    votes = sum(bits ^ (rng.random(bits.size) < ${n2(within(s.rays, 0, 20) / 100, 3)}) for _ in range(copies))
    print("%d copies: %.3f%% wrong" % (copies, 100 * np.mean((votes > copies / 2) != bits)))

# 4. meet without a boss: everyone goes to the middle of its two neighbours in a ring
X = rng.uniform(-3, 3, (12, 2))
for _ in range(100):
    X = (X + np.roll(X, 1, 0) + np.roll(X, -1, 0)) / 3
print("furthest from the middle after 100 rounds: %.4f" % np.linalg.norm(X - X.mean(0), axis=1).max())`,
  about: '<p>The topics follow the original: delay and planning on Mars, slopes and routes, radiation and voting, thin lines home, landing by map, robots under water, searching ruins with a team, consensus and flocks, shared control and movements that people understand. The cliff, the photo through a straw, the frame on the map, the wheelchair, the Moon lander and the block builder are additions.</p>',
});
}
