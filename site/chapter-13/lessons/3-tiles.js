{
// Step 1: the photo, painted with only k colours.
const SEA1 = Vision.sea(40, { boats: [{ x: 0.42, y: 0.76, s: 0.66 }] }).rgb, DOTS1 = SEA1[0].flatMap((r, i) => r.map((_, j) => [SEA1[0][i][j], SEA1[1][i][j], SEA1[2][i][j]])), few1 = Stat.keep(k => { const C = Multi.book(DOTS1.filter((_, i) => i % 3 === 0), k, 5, 14), g = DOTS1.map(x => Multi.near(C, x)); return { C, P: [0, 1, 2].map(c => Vision.make(40, (i, j) => C[g[i * 40 + j]][c])), off: Math.sqrt(Stat.mean(DOTS1.map((x, i) => V.len(V.sub(x, C[g[i]])) ** 2 / 3))) }; }, 40), pots1 = s => 2 ** Math.round(within(s.pots, 1, 6));
// Step 2: a small book of eight tiles in the plane.
const BOOK2 = [[-2.1, 3.7], [-0.4, 4], [1.9, 3.6], [-2.4, 1.9], [-0.3, 2.3], [1.4, 1.9], [-1.4, 0.6], [2.4, 0.5]], me2 = s => [within(s.me[0], -3.2, 3.2), within(s.me[1], 0.1, 4.7)];
// Step 3: an encoder moves a point z. The picture gets better the nearer the chosen tile is to the goal.
const LINE3 = [0.5, 1.5, 2.5, 3.5, 4.5], tile3 = z => LINE3.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a)), walk3 = (pass, n) => { let z = 0.7; const Z = [z]; for (let i = 0; i < n; i++) { z -= pass === 'yes' ? 0.12 * 2 * (tile3(z) - 3.6) * 0.5 : 0; Z.push(z); } return Z; };
// Step 4: the picture keeps pulling the point up, and the tile runs after it. beta is the pull that asks the point to wait.
const meet4 = Stat.keep((beta, n) => { let z = 0.4, e = 0.4; const L = [[z, e]]; for (let i = 0; i < n; i++) { const dz = 2 * beta * (z - e) - 0.9, de = 2 * (e - z); z -= 0.05 * dz; e -= 0.05 * de; L.push([z, e]); } return L; });
// Step 5: sixteen tiles start in one corner, and only those that get picked can move.
const CLOUD5 = (() => { const r = Stat.rng(8), c = [[-1.7, 3.6], [1.7, 3.6], [-1.7, 1.2], [1.7, 1.2]]; return Sig.make(240, i => c[i % 4].map(v => v + 0.42 * Stat.gauss(r))); })(), learn5 = Stat.keep((wake, n) => { const r = Stat.rng(15); let C = Sig.make(16, () => [-2.9 + 0.5 * r(), 0.1 + 0.5 * r()]), used = []; for (let t = 0; t <= n; t++) { const g = CLOUD5.map(x => Learn.closest(C, x)); used = C.map((_, k) => g.filter(v => v === k).length); if (t === n) break; C = C.map((c, k) => { const own = CLOUD5.filter((_, i) => g[i] === k); if (!own.length) return wake === 'yes' ? CLOUD5[Math.floor(r() * CLOUD5.length)].slice() : c; return V.add(V.scale(0.5, c), V.scale(0.5, [0, 1].map(j => Stat.mean(own.map(x => x[j]))))); }); } return { C, used }; });
// Step 6: a grey photo cut into blocks of 4 by 4 pixels, described by one tile, then a tile for what is missing, and so on.
const GREY6 = Vision.grey(Vision.sea(48, { boats: [{ x: 0.36, y: 0.76, s: 0.62 }, { x: 0.82, y: 0.7, s: 0.24 }] }).rgb), DEEP6 = (() => { let c = null; return () => (c ||= Multi.levels(Multi.cut(GREY6, 4), 8, 6, 2).map(X => Multi.glue(X, 4, 12))); })(), off6 = A => Math.sqrt(Stat.mean(A.flatMap((r, i) => r.map((v, j) => (v - GREY6[i][j]) ** 2))));
// Step 7: no book at all. Two numbers, each rounded to a few levels.
const round7 = (v, L) => { const h = (L - 1) / 2; return Math.round((v + 1) * h) / h - 1; };
// Step 8: grass is fine stripes whose place nobody can know. The safest guess is their average.
const grass8 = seed => { const r = Stat.rng(seed), a = 6.28 * r(), b = 6.28 * r(); return Vision.make(24, (i, j) => 0.5 + 0.28 * Math.sin(j * 1.55 + a + 0.5 * Math.sin(i / 4 + b)) + 0.12 * Math.sin(j * 0.8 + i * 0.35 + b)); }, REAL8 = grass8(3), GUESS8 = (() => { const S = Sig.make(60, i => grass8(100 + i)), m = Vision.make(24, (i, j) => Stat.mean(S.map(A => A[i][j]))); return { safe: m, sharp: S[7] }; })(), crisp8 = A => Stat.sd(A.flat()), mix8 = s => { const w = within(s.critic, 0, 1); return Vision.make(24, (i, j) => (1 - w) * GUESS8.safe[i][j] + w * GUESS8.sharp[i][j]); }, miss8 = A => Math.sqrt(Stat.mean(A.flatMap((r, i) => r.map((v, j) => (v - REAL8[i][j]) ** 2))));
// Step 9: tokens for a film of 256 by 256 pixels. The first frame stands alone, then every ft frames share one slice.
const film9 = s => { const T = 1 + 8 * Math.round(within(s.film, 0, 12)), fs = 2 ** Math.round(within(s.room, 3, 5)), ft = 2 ** Math.round(within(s.time, 0, 3)); return { T, fs, ft, slices: 1 + (T - 1) / ft, side: 256 / fs, tokens: (1 + (T - 1) / ft) * (256 / fs) ** 2 }; };
// Step 10: a light moves along a line. One slice looks at the last frames only, or at the next one as well.
const ball10 = t => 0.12 + 0.76 * t / 15, seen10 = (how, t, x) => { const g = q => Math.exp(-(((x - ball10(q)) / 0.045) ** 2) / 2); return how === 'past' ? 0.6 * g(t) + 0.3 * g(Math.max(0, t - 1)) + 0.1 * g(Math.max(0, t - 2)) : 0.25 * g(Math.max(0, t - 1)) + 0.5 * g(t) + 0.25 * g(Math.min(15, t + 1)); };
// Step 11: the order in which 64 tiles of a picture appear.
const ORDER11 = { raster: Sig.make(64, i => i), sure: Stat.shuffle(Sig.make(64, i => i), Stat.rng(9)) }, rounds11 = { raster: 64, sure: 8, scale: 4 }, state11 = s => { const R = rounds11[s.path], k = Math.round(within(s.go, 0, 1) * R), A = Multi.thing('fish', 32); if (s.path === 'scale') { const b = [32, 16, 8, 4, 1][k]; return { k, R, P: k ? Vision.make(32, (i, j) => { const a = Math.floor(i / b) * b, c = Math.floor(j / b) * b; let t = 0; for (let p = 0; p < b; p++) for (let q = 0; q < b; q++) t += A[a + p][c + q]; return 1 - 0.85 * t / b / b; }) : Vision.make(32, () => null) }; } const n = s.path === 'raster' ? k : Math.round(64 * (1 - Math.cos(Math.PI / 2 * k / R))), on = new Set(ORDER11[s.path].slice(0, n)); return { k, R, P: Vision.make(32, (i, j) => (on.has(Math.floor(i / 4) * 8 + Math.floor(j / 4)) ? 1 - 0.85 * A[i][j] : null)) }; };

Kit.add({
  id: 'tiles', tab: 'Picture tiles', title: 'Pictures from a box of tiles',
  intro: 'A text is made of a limited set of signs. A photo is not: every pixel can have any colour. If a computer should write pictures the way it writes sentences, it needs an alphabet for them. This lesson builds one, like a mosaic with a box of numbered tiles.',
  state: { pots: 1, me: [0.6, 3], pass: 'no', step3: 0, beta: 0, time4: 60, wake: 'no', rounds: 0, deep: 1, la: 3, lb: 3, dot7: [0.35, -0.55], critic: 0, film: 6, room: 4, time: 0, how: 'both', at: 7, path: 'raster', go: 0.3, x3: [0.5, 1.2, -0.4], b1: [0.4, 1, 0], b2: [0.2, 0.1, -0.5], ze: [1, 0.4], ek: [0.7, 0.9], bt: 0.25, f3: [0.4, -0.8, 0.1], half: 2 },
  steps: [
    { name: 'A few pots of paint', title: 'How many colours does a photo need?', ...DESK,
      text: 'Painters mix endless colours, a mosaic artist has only a <b>box</b> of them. Here every pixel must take the most similar colour from the box. Then it is enough to write down a <b>number</b>: tile 5, tile 5, tile 2. Start with two colours and add more.',
      draw: s => { const n = pots1(s), { C, P } = few1(n), c = Math.min(16, n), w = 3 / 8; return [photo('p', -1.1, 2.4, 4, P), ...C.slice(0, 64).map((q, i) => photo('c' + i, 1.45 + (i % 8) * w * 0.62, 4.2 - Math.floor(i / 8) * w * 0.62, 0.2, q.map(v => [[v]]))), tag('t', 2.27, 2.1, 'the box', { size: 13 })]; },
      rows: s => { const n = pots1(s); return [['Colours in the box', String(n)], ['Bits for one pixel', `<b>${Math.log2(n)}</b> in place of 24`], ['Average mistake', few1(n).off, { max: 0.25, col: 'v' }]]; },
      more: 'The box is called a <b>codebook</b>, and the numbers are the tokens. The colours were chosen by k-means from <a href="../chapter-06/">chapter 6</a>. Real systems do not store single pixels. A network turns each patch of 16 × 16 pixels into one vector, and the box holds typical vectors. So 256 × 256 pixels become 256 tokens.',
      controls: [{ key: 'pots', label: 'Colours', min: 1, max: 6, step: 1, show: x => String(2 ** x) }], sweep: { key: 'pots', path: [1, 3], ms: 3500 },
      try: { say: 'bring the average mistake below 0.03.', show: { pots: 5 }, ok: s => few1(pots1(s)).off < 0.03, won: 'Your eye hardly sees a difference, and each pixel costs a fifth of the space or less.' } },
    { name: 'Snap', title: 'Every point goes to its nearest tile', ...DESK,
      text: 'Think of a patch as a <b>point</b>. The box holds eight points of its own (blue). Whatever comes in is replaced by the <b>nearest</b> one, and only its number is kept. Drag the orange point. What you lose is the pink line.',
      draw: s => { const p = me2(s), k = Learn.closest(BOOK2, p); return [{ ...field('f', q => (Learn.closest(BOOK2, q) === k ? 0.62 : 0.5), { r: 3.4, c: [0, 1.9], n: 72 }) }, segs('l', [p, BOOK2[k]], 'v', { w: 4 }), dots('b', BOOK2, 'q', { size: 8 }), ...BOOK2.map((c, i) => tag('n' + i, c[0] + 0.28, c[1] + 0.2, String(i), { size: 14, col: i === k ? 'k' : 'soft' })), dots('p', [p], 'k', { size: 10, grab: 'me' })]; },
      rows: s => { const p = me2(s), k = Learn.closest(BOOK2, p); return [['Token', `<b>${k}</b>`], ['Lost', V.len(V.sub(p, BOOK2[k])), { max: 2, col: 'v' }]]; }, worked: 'The orange area holds all points that become this token.',
      more: 'Networks built around this step are called <b>VQ-VAE</b>: an encoder makes the point, the snap picks a tile, and a decoder paints the picture from the tiles alone. Common boxes have 512 to 16,384 tiles. Two different patches in the same area become exactly the same token.',
      hint: 'Drag the orange point.',
      try: { say: 'make it token 7 and lose almost nothing.', show: { me: [2.4, 0.55] }, ok: s => { const p = me2(s); return Learn.closest(BOOK2, p) === 7 && V.len(V.sub(p, BOOK2[7])) < 0.15; }, won: 'Right on the tile. The number 7 now says it all.' } },
    { name: 'Pretend it was smooth', title: 'How to learn through a snap', ...DESK,
      text: 'The picture would be best with a tile near the <b>dashed</b> goal. But the snap is a <b>staircase</b>: move the point a little, and the tile stays the same. So the slope is zero, and the encoder learns nothing. The trick: while learning, <b>pretend</b> that the snap was not there, and hand the slope straight through.',
      draw: s => { const X = v => -3.1 + v * 1.24, Y = v => 0.5 + v * 0.82, n = Math.round(within(s.step3, 0, 30)), Z = walk3(s.pass, n), z = Z.at(-1), P = [[X(0), Y(0.5)]]; for (let k = 1; k < 5; k++) P.push([X(k), Y(LINE3[k - 1])], [X(k), Y(LINE3[k])]); P.push([X(5), Y(4.5)]); return [path('g', [[X(0), Y(3.6)], [X(5), Y(3.6)]], 'v', { w: 2, dash: [6, 6] }), tag('gt', X(0.02), Y(3.6) + 0.2, 'goal', { size: 13, col: 'v', align: 'left' }), path('s', P, 'q', { w: 3.6 }), path('d', [[X(0), Y(0)], [X(4.9), Y(4.9)]], 'soft', { w: 1.6, dash: [4, 5], alpha: s.pass === 'yes' ? 1 : 0 }), path('z', [[X(0), Y(0)], [X(5), Y(0)]], 'soft', { w: 1.3 }), dots('t', Z.slice(0, -1).map(v => [X(v), Y(0)]), 'k', { size: 3, alpha: 0.5 }), segs('u', [[X(z), Y(0)], [X(z), Y(tile3(z))]], 'k', { w: 2 }), dots('p', [[X(z), Y(0)]], 'k', { size: 9 }), dots('q', [[X(z), Y(tile3(z))]], 'k', { size: 7 }), tag('x', 0, 0.1, 'the point from the encoder', { size: 13 })]; },
      rows: s => { const z = walk3(s.pass, Math.round(within(s.step3, 0, 30))).at(-1); return [['Point', n2(z)], ['Its tile', n2(tile3(z), 1)]]; },
      more: 'This is the <b>straight-through estimator</b>. Forward, the tile is used. Backward, the slope at the tile is copied to the point, as if the staircase were the dotted ramp. In code it is one line: <i>z + stop(tile − z)</i>. You met the same trouble with spiking cells in <a href="../chapter-12/">chapter 12</a>.',
      controls: [{ key: 'step3', label: 'Learning steps', min: 0, max: 30, step: 1 }, { type: 'choice', key: 'pass', label: 'Slope', options: [['no', 'True slope'], ['yes', 'Straight through']] }], sweep: { key: 'step3', path: [0, 30], ms: 4000 },
      try: { say: 'reach the tile at 3.5.', show: { pass: 'yes', step3: 30 }, ok: s => tile3(walk3(s.pass, Math.round(within(s.step3, 0, 30))).at(-1)) === 3.5, won: 'It believed in a ramp that does not exist, and got there.' } },
    { name: 'Wait for me', title: 'The tile runs after its point', ...DESK,
      text: 'The tile (blue) moves <b>towards</b> its point, so that it fits better next time. But the point (orange) moves on, because the picture keeps pulling it. So the tile always runs <b>behind</b>. A second, softer pull asks the point to <b>wait</b>. How strong should it be?',
      draw: s => { const L = meet4(+within(s.beta, 0, 4).toFixed(2), 100), n = Math.round(within(s.time4, 0, 100)), P = [-3.2, 3.2, 0.7, 0.78]; return [path('a', L.map((q, i) => inPane(P, i / 100, q[0])), 'k', { w: 3.4 }), path('b', L.map((q, i) => inPane(P, i / 100, q[1])), 'q', { w: 3.4 }), segs('l', [inPane(P, n / 100, L[n][0]), inPane(P, n / 100, L[n][1])], 'v', { w: 5 }), dots('d', [inPane(P, n / 100, L[n][0])], 'k', { size: 7 }), dots('e', [inPane(P, n / 100, L[n][1])], 'q', { size: 7 }), zero('z', P), tag('x', 0, 0.35, 'training time', { size: 13 })]; },
      rows: s => { const q = meet4(+within(s.beta, 0, 4).toFixed(2), 100)[Math.round(within(s.time4, 0, 100))]; return [['Gap between them', q[0] - q[1], { max: 0.6, col: 'v' }], ['How far the point got', q[0] - 0.4, { max: 5, col: 'k' }]]; },
      more: 'The loss of a VQ-VAE has three parts: the picture should come out right, the <b>tile</b> should move to the point, and the point should <b>commit</b> to the tile. The last part gets a weight β, often 0.25. In many systems the tiles are not trained by slopes at all but follow a running average of the points they receive.',
      controls: [{ key: 'beta', label: 'Ask it to wait, β', min: 0, max: 4, step: 0.05 }, { key: 'time4', label: 'Look at time', min: 0, max: 100, step: 1 }], sweep: { key: 'time4', path: [0, 100], ms: 4000, whole: true },
      try: { say: 'at time 50 or later, keep the gap below 0.25.', show: { beta: 1, time4: 80 }, ok: s => { const q = meet4(+within(s.beta, 0, 4).toFixed(2), 100)[Math.round(within(s.time4, 0, 100))]; return s.time4 >= 50 && q[0] - q[1] < 0.25; }, won: 'They walk side by side now. The price: the point gets on more slowly, so β should not be too large.' } },
    { name: 'Tiles nobody uses', title: 'A big box that is nearly empty', ...DESK,
      text: 'Sixteen tiles (blue) start in one corner. Only a tile that gets <b>picked</b> can move and improve. The others never get a chance: they are <b>dead</b>. Train and count. Then use the remedy: put every dead tile on a point where something is going on.',
      draw: s => { const { C, used } = learn5(s.wake, Math.round(within(s.rounds, 0, 20))), P = [-3.2, 3.2, 0.12, 0.5]; return [dots('x', CLOUD5, 'soft', { size: 3, alpha: 0.6 }), dots('on', C.filter((_, i) => used[i]), 'q', { size: 9 }), dots('off', C.filter((_, i) => !used[i]), 'v', { size: 6, hollow: true })]; },
      rows: s => { const { used } = learn5(s.wake, Math.round(within(s.rounds, 0, 20))); return [['Tiles in use', `<b>${used.filter(v => v).length}</b> of 16`], ['Dead tiles', String(used.filter(v => !v).length)]]; }, worked: 'Grey dots are patches. Hollow pink rings are dead tiles.',
      more: 'This is called <b>codebook collapse</b>. A box with 8192 tiles of which 300 are used is no better than a box with 300. Besides waking the dead ones, it helps to split a tile number into two smaller ones, or to reward an even use. The next steps show ways that avoid the problem.',
      controls: [{ key: 'rounds', label: 'Training rounds', min: 0, max: 20, step: 1 }, { type: 'choice', key: 'wake', label: 'Dead tiles', options: [['no', 'Leave them'], ['yes', 'Wake them']] }], sweep: { key: 'rounds', path: [0, 20], ms: 4000 },
      try: { say: 'get all 16 tiles into use.', show: { rounds: 20, wake: 'yes' }, ok: s => learn5(s.wake, Math.round(within(s.rounds, 0, 20))).used.every(v => v), won: 'Now you really have sixteen different words for a picture.' } },
    { name: 'Correct the correction', title: 'First roughly, then finer and finer', ...DESK,
      text: 'One tile out of eight is a <b>rough</b> description. So take the difference to the true picture and describe that with a second tile. Then describe what is still missing, and so on. Like giving directions: the city, the street, the house. Add levels.',
      draw: s => { const n = Math.round(within(s.deep, 1, 6)), A = DEEP6()[n - 1], D = A.map((r, i) => r.map((v, j) => within(2.5 * (GREY6[i][j] - v), -1, 1))); return [photo('p', -1.65, 2.6, 3.1, A), photo('d', 1.65, 2.6, 3.1, D, { signed: true }), rim('dr', [0.1, 3.2, 1.05, 4.15]), tag('a', -1.65, 0.7, `${n} ${n === 1 ? 'tile' : 'tiles'} per patch`, { size: 14 }), tag('b', 1.65, 0.7, 'still missing', { size: 14 })]; },
      rows: s => { const n = Math.round(within(s.deep, 1, 6)); return [['Tiles in all boxes', String(8 * n)], ['Different patches possible', `<b>${human(8 ** n)}</b>`], ['Average mistake', off6(DEEP6()[n - 1]), { max: 0.05, col: 'v' }]]; },
      more: 'This is <b>residual quantisation</b>. With 8 levels of 1024 tiles you store only 8192 vectors, but they can be combined in about 10²⁴ ways. Sound codecs use the same idea: the first level carries the speech, later ones the fine detail. If the line is slow, you can leave out the last levels.',
      controls: [{ key: 'deep', label: 'Levels', min: 1, max: 6, step: 1 }], sweep: { key: 'deep', path: [1, 3], ms: 3500 },
      try: { say: 'bring the average mistake below 0.01.', show: { deep: 6 }, ok: s => off6(DEEP6()[Math.round(within(s.deep, 1, 6)) - 1]) < 0.01, won: 'A few small boxes beat one huge box.' } },
    { name: 'No box at all', title: 'Just round the numbers', ...DESK, hint: 'Drag the orange point.',
      text: 'Is a learned box even necessary? Squeeze each number between −1 and 1 and <b>round</b> it to a few levels. The tiles are then simply the crossings of a <b>grid</b>. None of them can die, and nothing has to be learned. More levels make a larger alphabet.',
      draw: s => { const a = Math.round(within(s.la, 2, 9)), b = Math.round(within(s.lb, 2, 9)), at = ([x, y]) => [x * 2, 2.4 + y * 2], p = [within(s.dot7[0], -1, 1), within(s.dot7[1], -1, 1)], q = [round7(p[0], a), round7(p[1], b)], G = Sig.make(a * b, i => at([(i % a) / (a - 1) * 2 - 1, Math.floor(i / a) / (b - 1) * 2 - 1])); return [rim('r', [-2, 2, 0.4, 4.4]), dots('g', G, 'q', { size: 5 }), segs('l', [at(p), at(q)], 'v', { w: 4 }), dots('q', [at(q)], 'q', { size: 9 }), dots('p', [at(p)], 'k', { size: 9, grab: 'dot7' })]; },
      drag: (s, k, p) => ({ dot7: [+within(p[0] / 2, -1, 1).toFixed(2), +within((p[1] - 2.4) / 2, -1, 1).toFixed(2)] }),
      rows: s => { const a = Math.round(within(s.la, 2, 9)), b = Math.round(within(s.lb, 2, 9)), p = [within(s.dot7[0], -1, 1), within(s.dot7[1], -1, 1)]; return [['Tiles', `${a} × ${b} = <b>${a * b}</b>`], ['Lost', V.len(V.sub(p, [round7(p[0], a), round7(p[1], b)])), { max: 1, col: 'v' }]]; },
      more: 'It is called <b>finite scalar quantisation</b>, FSQ. With five numbers and 8, 8, 8, 6 and 5 levels you already have 15,360 tiles. An even simpler form keeps only the sign of each number: 18 numbers then give 2¹⁸ = 262,144 tokens. Learning passes through the rounding with the same trick as before.',
      controls: [{ key: 'la', label: 'Levels across', min: 2, max: 9, step: 1 }, { key: 'lb', label: 'Levels up', min: 2, max: 9, step: 1 }],
      try: { say: 'build an alphabet of exactly 40 tiles.', show: { la: 8, lb: 5 }, ok: s => Math.round(within(s.la, 2, 9)) * Math.round(within(s.lb, 2, 9)) === 40, won: 'Eight times five. Every new number multiplies the alphabet.' } },
    { name: 'Afraid to be wrong', title: 'Why safe pictures are blurred', ...DESK,
      text: 'A tile says "grass", but not where each blade stands. The <b>safest</b> guess is the average of all possible grass: grey mush. Its mistake per pixel is the smallest, yet it looks wrong. So a second network plays <b>critic</b> and asks: does this look like real grass? Listen to the critic.',
      draw: s => [photo('r', -1.7, 2.7, 3, REAL8), photo('g', 1.7, 2.7, 3, mix8(s)), tag('a', -1.7, 0.85, 'the real grass', { size: 14 }), tag('b', 1.7, 0.85, 'painted from the tile', { size: 14 })],
      rows: s => { const A = mix8(s); return [['Mistake per pixel', miss8(A), { max: 0.35, col: 'v' }], ['Contrast, real is 100', crisp8(A) / crisp8(REAL8) * 100, { max: 110, col: 'q' }]]; },
      more: 'The critic makes a VQ-VAE into a <b>VQ-GAN</b>. It looks at small patches and learns to tell painted ones from real ones, while the painter learns to fool it (<a href="../chapter-08/">chapter 8</a>). A third judge compares pictures by the features of a trained network rather than pixel by pixel, which comes closer to how people compare.',
      controls: [{ key: 'critic', label: 'Listen to the critic', min: 0, max: 1, step: 0.02 }], sweep: { key: 'critic', path: [0, 0.6], ms: 4000 },
      try: { say: 'make the grass as crisp as real grass, at least 90.', show: { critic: 1 }, ok: s => crisp8(mix8(s)) / crisp8(REAL8) >= 0.9, won: 'By the ruler it got worse. To the eye it got much better. Both are true.' } },
    { name: 'A film is a stack', title: 'Neighbours in time look alike', ...DESK,
      text: 'A film has 24 pictures a second. As tokens that would be far too much. But two frames in a row are nearly the same, so several of them can <b>share</b> one slice of tokens. The <b>first</b> frame stays alone, because it has nothing before it. Shrink the stack.',
      draw: s => { const f = film9(s), n = Math.min(f.slices, 14), out = []; for (let i = 0; i < n; i++) { const x = -2.9 + i * 0.2 * Math.min(1, 14 / 14), y = 1 + i * 0.1; out.push(area('a' + (99 - i), [[x + 1.3, y], [x + 3.1, y], [x + 3.1, y + 1.8], [x + 1.3, y + 1.8]], i ? 'q' : 'k', { alpha: 1.1 })); } const m = Math.min(16, f.side); return [...out.reverse(), segs('g', Sig.make(m + 1, i => [[-1.6 + 1.8 * i / m, 1], [-1.6 + 1.8 * i / m, 2.8], [-1.6, 1 + 1.8 * i / m], [0.2, 1 + 1.8 * i / m]]).flat(), 'white', { w: 0.8, alpha: 0.7 }), tag('t', -0.7, 0.6, `${f.side} × ${f.side} tokens in each slice`, { size: 13 }), tag('u', -0.7, 0.2, f.slices > 14 ? 'only the first 14 slices are drawn' : 'orange: the first frame', { size: 13 })]; },
      rows: s => { const f = film9(s); return [['Frames', `${f.T}, about ${n2(f.T / 24, 1)} s`], ['Slices of tokens', String(f.slices)], ['Tokens', `<b>${f.tokens.toLocaleString('en-US')}</b>`]]; }, worked: 'Frames of 256 × 256 pixels.',
      more: 'A film with 1 + 4k frames becomes 1 + k slices, if four frames share one. With k = 0 it is just a photo, so one network can handle both. Common values are 8 or 16 times smaller in each direction and 4 times in time. If too many frames share a slice, fast movements smear.',
      controls: [{ key: 'time', label: 'Frames per slice', min: 0, max: 3, step: 1, show: x => String(2 ** x) }, { key: 'room', label: 'Pixels per token side', min: 3, max: 5, step: 1, show: x => String(2 ** x) }, { key: 'film', label: 'Frames', min: 0, max: 12, step: 1, show: x => String(1 + 8 * x) }], sweep: { key: 'time', path: [0, 1], ms: 2500 },
      try: { say: 'fit at least 97 frames into 6500 tokens, with 16 pixels per token side or fewer.', show: { film: 12, room: 4, time: 2 }, ok: s => { const f = film9(s); return f.T >= 97 && f.fs <= 16 && f.tokens <= 6500; }, won: 'Four seconds of film for the price of a short book.' } },
    { name: 'No peeking', title: 'Use the past, not the future', ...DESK,
      text: 'A light moves to the right. The upper line shows it at one moment. The lower line shows what a tokeniser makes of it. If it mixes in the <b>next</b> frame, the picture is balanced, but you have to wait for the future. If it uses only the <b>past</b>, it can work <b>live</b>. Compare the two.',
      draw: s => { const t = Math.round(within(s.at, 0, 15)), A = [-3.2, 3.2, 2.9, 1.3], B = [-3.2, 3.2, 0.6, 1.3], X = span(0, 1, 160); return [zero('za', A), zero('zb', B), path('a', X.map(x => inPane(A, x, seen10('both', t, x) * 0 + Math.exp(-(((x - ball10(t)) / 0.045) ** 2) / 2))), 'k', { w: 3.6 }), path('b', X.map(x => inPane(B, x, seen10(s.how, t, x))), 'q', { w: 3.6 }), path('v', [inPane(B, ball10(t), 0), inPane(A, ball10(t), 1.05)], 'soft', { w: 1.6, dash: [5, 5] }), ...(s.how === 'both' && t < 15 ? [dots('n', [inPane(B, ball10(t + 1), 0)], 'v', { size: 6 }), tag('nt', inPane(B, ball10(t + 1), 0)[0], 0.3, 'not yet happened', { size: 13, col: 'v' })] : []), tag('ta', -3.2, 4.45, 'the light', { size: 13, align: 'left' }), tag('tb', -3.2, 2.15, 'in the tokens', { size: 13, align: 'left' })]; },
      rows: s => [['Has to wait for the next frame', s.how === 'both' ? 'yes' : '<b>no</b>'], ['Works live', s.how === 'both' ? 'no' : '<b>yes</b>']],
      more: 'The live version is called <b>causal</b>. In the network all padding is put before the first frame and none after the last. That is also the reason why the first frame can stand alone, and why a long film can be worked through in pieces that fit together without a seam. Its price is a small lag, which you see as a tail behind the light.',
      controls: [{ type: 'choice', key: 'how', label: 'Looks at', options: [['both', 'Past and future'], ['past', 'Only the past']] }, { key: 'at', label: 'Moment', min: 0, max: 15, step: 1 }], sweep: { key: 'at', path: [0, 15], ms: 4500 },
      try: { say: 'choose the kind that could run in a live video call.', show: { how: 'past' }, ok: s => s.how === 'past', won: 'The past is all you ever have when it is live.' } },
    { name: 'Write a picture', title: 'Row by row, or all over at once', ...DESK,
      text: 'With an alphabet, a model can <b>write</b> pictures. The simple way goes row by row, one tile after the other, and can never go back. Or it fills in the tiles it is <b>most sure</b> of, all over the picture. Or it starts with a coarse picture and <b>refines</b> it. Compare how many rounds they need.',
      draw: s => { const { P } = state11(s); return [slab('b', [-1.9, 1.9, 0.5, 4.3], 'q', { alpha: 0.35 }), { ...photo('p', 0, 2.4, 3.8, P) }, rim('r', [-1.9, 1.9, 0.5, 4.3])]; },
      rows: s => { const { k, R } = state11(s); return [['Round', `${k} of <b>${R}</b>`]]; }, worked: 'The picture is known here. The point is the order in which it appears.',
      more: 'Row by row is how the first DALL-E and LlamaGen work: 1024 or 256 rounds for a picture. Filling in by certainty is <b>MaskGIT</b>, which needs about 8 to 12. Coarse to fine is another way with few rounds. Models that use diffusion need no alphabet at all: they work with numbers that are not rounded. That saves the loss from the snap, but such pictures cannot simply be mixed with words in one sentence.',
      controls: [{ type: 'choice', key: 'path', label: 'Order', options: [['raster', 'Row by row'], ['sure', 'Surest first'], ['scale', 'Coarse to fine']] }, { key: 'go', label: 'Progress', min: 0, max: 1, step: 0.01, show: x => pct(x, 0) }], sweep: { key: 'go', path: [0, 0.9], ms: 5000, whole: true },
      try: { say: 'finish the picture in 10 rounds or fewer.', show: { path: 'sure', go: 1 }, ok: s => { const { k, R } = state11(s); return k === R && R <= 10; }, won: 'The same picture, with far fewer rounds of thinking.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Mix your own box</h2><p>Your box holds only <b>five colours</b>. Tap a pot, then tap the photo to put that colour into it. The right picture is painted with your box alone. Can you beat the computer, which has tried thousands of times?</p><div class="pick"><span>Your pots</span><div id="pots13"></div></div><p><button id="auto13" class="quiet">Show the computer's box</button> <button id="wipe13" class="quiet">Start again</button></p><div id="mix13b" style="margin-top:14px"></div><p id="say13" aria-live="polite"></p></div>
      <div class="pixels two"><div>Photo<canvas id="from13" style="cursor:crosshair" role="img" aria-label="A photo of a boat. Tap it to take a colour"></canvas></div><div>With your box<canvas id="to13" role="img" aria-label="The photo painted with the colours of your box"></canvas></div></div></div>`,
    mount() {
      const A = easel($('from13')), B = easel($('to13')), N = 40, first = [[0.5, 0.5, 0.5], [0.9, 0.9, 0.9], [0.1, 0.1, 0.1], [0.6, 0.6, 0.6], [0.3, 0.3, 0.3]], css = c => `rgb(${c.map(v => Math.round(255 * within(v, 0, 1))).join()})`; let C = first.map(c => c.slice()), pot = 0, note = 'Pot 1 is chosen. Tap a colour in the photo.';
      const best = few1(5).off, off = () => Math.sqrt(Stat.mean(DOTS1.map(x => { const c = C[Multi.near(C, x)]; return ((x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2 + (x[2] - c[2]) ** 2) / 3; })));
      const paint = (E, f) => { const [W] = E.begin(); if (!W) return; const w = W / N; for (let i = 0; i < N * N; i++) { E.c.fillStyle = css(f(DOTS1[i])); E.c.fillRect((i % N) * w, Math.floor(i / N) * w, w + 0.6, w + 0.6); } }, draw = () => { paint(A, x => x); paint(B, x => C[Multi.near(C, x)]); };
      const tell = () => { const e = off(); $('pots13').innerHTML = C.map((c, i) => `<button data-i="${i}" aria-pressed="${i === pot}" aria-label="Pot ${i + 1}"><i style="display:inline-block;width:18px;height:18px;border-radius:9px;vertical-align:-4px;border:1px solid var(--line,#8886);background:${css(c)}"></i> ${i + 1}</button>`).join(''); $('mix13b').innerHTML = [['Your mistake', e, 'k'], ['The computer', best, 'q']].map(([t, v, c]) => `<div class="row"><span>${t}</span><span class="bar"><b style="left:0;width:${Math.min(100, v / 0.3 * 100)}%;background:var(--${c})"></b></span><span>${n2(v, 3)}</span></div>`).join(''); $('say13').textContent = note; draw(); };
      $('pots13').onclick = e => { const b = e.target.closest('button'); if (b) { pot = +b.dataset.i; note = `Pot ${pot + 1} is chosen. Tap a colour in the photo.`; tell(); } };
      $('from13').onpointerdown = e => { const [x, y] = A.at(e), i = within(Math.floor(y * N), 0, N - 1) * N + within(Math.floor(x * N), 0, N - 1); C[pot] = DOTS1[i].slice(); const q = off(); note = q < best * 1.15 ? 'Almost as good as the computer. Well mixed!' : `Pot ${pot + 1} has a new colour. ${pot < 4 ? 'Next pot.' : 'Try to improve one of them.'}`; pot = (pot + 1) % 5; tell(); };
      $('auto13').onclick = () => { C = few1(5).C.map(c => c.slice()); note = 'These are averages of similar pixels, so none of them has to appear in the photo itself.'; tell(); };
      $('wipe13').onclick = () => { C = first.map(c => c.slice()); pot = 0; note = 'Five greys. Pot 1 is chosen.'; tell(); };
      tell(); return () => { if ($('from13')) draw(); };
    } },
  builder: {
    inputs: { x: { name: 'Patch', cls: 'q', about: 'What the encoder made of a patch.', get: s => s.x3 }, a: { name: 'First tile', cls: 'k', about: 'The nearest tile of the first box.', get: s => s.b1 }, b: { name: 'Second tile', cls: 'v', about: 'The nearest tile of the second box.', get: s => s.b2 }, z: { name: 'Point', cls: 'q', about: 'A point from the encoder.', get: s => s.ze }, e: { name: 'Its tile', cls: 'k', about: 'The nearest tile.', get: s => s.ek }, w: { name: 'β', about: 'How strongly the point is held, a number.', get: s => s.bt },
      f: { name: 'Numbers', cls: 'q', about: 'Three numbers between −1 and 1.', get: s => s.f3 }, h: { name: 'Steps', cls: 'k', about: 'Steps from the middle to the edge: 2 gives five levels.', get: s => s.half } },
    vary: ['x3', 'b1', 'b2', 'ze', 'ek', 'bt', 'f3', 'half'], blocks: ['sub', 'add', 'dot', 'times', 'scale', 'round', 'over', 'length'],
    tasks: [
      { name: 'What is still missing?', say: 'Take the first tile from the patch, and then the second tile from what is left.', goal: s => V.sub(V.sub(s.x3, s.b1), s.b2), recipe: { r: ['sub', 'x', 'a'], q: ['sub', 'r', 'b'], o: ['out', 'q'] }, remove: ['q'], done: 'A third box would now look for this vector.' },
      { name: 'Hold on to your tile', say: 'Find the way from the tile to the point, square its length, and weigh it with β.', goal: s => s.bt * V.len(V.sub(s.ze, s.ek)) ** 2, recipe: { d: ['sub', 'z', 'e'], q: ['dot', 'd', 'd'], l: ['times', 'w', 'q'], o: ['out', 'l'] }, remove: ['q'], done: 'The commitment loss. It only moves the point and never the tile.' },
      { name: 'Round to levels', say: 'Stretch the numbers by the steps, round them, and shrink them back.', goal: s => s.f3.map(v => Math.round(v * s.half) / s.half), recipe: { a: ['scale', 'h', 'f'], r: ['round', 'a'], i: ['over', 'h'], y: ['scale', 'i', 'r'], o: ['out', 'y'] }, remove: ['r'], done: 'A tokeniser without any box. Nothing had to be learned.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(1)

def nearest(X, book):
    d = (X ** 2).sum(1)[:, None] - 2 * X @ book.T + (book ** 2).sum(1)
    return d.argmin(1)

def learn(X, k, rounds=20, wake=True):
    book = X[rng.choice(len(X), k, replace=False)].copy()
    for _ in range(rounds):
        g = nearest(X, book)
        for j in range(k):
            if (g == j).any():
                book[j] = X[g == j].mean(0)
            elif wake:
                book[j] = X[rng.integers(len(X))]             # a dead tile gets a new chance
    return book

# patches of 16 numbers that really hang on only 3
X = rng.normal(size=(2000, 3)) @ rng.normal(size=(3, 16)) + 0.1 * rng.normal(size=(2000, 16))

# one box
for k in (2, 8, 64):
    book = learn(X, k)
    g = nearest(X, book)
    print("%2d tiles, %d in use: mistake %.2f" % (k, len(set(g)), np.sqrt(((X - book[g]) ** 2).mean())))

# several small boxes, each for what is still missing
rest = X.copy()
for level in range(${Math.max(3, Math.round(within(s.deep, 1, 6)))}):
    book = learn(rest, 8)
    rest = rest - book[nearest(rest, book)]
    print("level %d: mistake %.2f, %d possible patches" % (level + 1, np.sqrt((rest ** 2).mean()), 8 ** (level + 1)))

# no box: round each number to a few levels
levels = np.array([${Math.round(within(s.la, 2, 9))}, ${Math.round(within(s.lb, 2, 9))}])
z = np.tanh(rng.normal(size=(1000, 2)))
half = (levels - 1) / 2
q = np.round((z + 1) * half) / half - 1
print("rounding: %d of %d tokens in use" % (len(np.unique(q.round(6), axis=0)), levels.prod()))

# tokens of a film: the first frame alone, then four frames share a slice
frames, side, f_time = ${film9(s).T}, 256 // ${film9(s).fs}, ${film9(s).ft}
print("film:", (1 + (frames - 1) // f_time) * side ** 2, "tokens")`,
  about: '<p>The topics follow the original: codebooks and VQ-VAE, the straight-through estimator, the codebook and commitment losses, collapse, VQ-GAN, residual tiles, finite scalar quantisation, tokens for video, causal networks, and writing pictures from tokens. The pots of paint, the grass, the light that moves, the box you mix yourself and the block builder are additions.</p>',
});
}
