{
const sq = x => x * x;
// Step 1: thin rectangles under x² from 0 to 2.
const WHERE = { left: ['Left edge', 0], mid: ['Middle', 0.5], right: ['Right edge', 1] };
const slices = s => { const w = 2 / s.n, at = WHERE[s.at][1]; return Array.from({ length: s.n }, (_, i) => [i * w, w, sq((i + at) * w)]); };
const total = s => slices(s).reduce((sum, [, w, h]) => sum + w * h, 0), EXACT = 8 / 3;
const block = (id, x, w, h, col, more) => area(id, [[x, 0], [x + w, 0], [x + w, h], [x, h]], col, more);
// Step 3: the height of the curve is how fast its total grows.
const flow = x => 1.2 * Math.sin(x), stock = x => 1.2 * (1 - Math.cos(x));
const third = x => x ** 3 / 3;
const term = (c, n) => (!c ? '0' : n === 0 ? n2(c) : `${c === 1 ? '' : c === -1 ? '−' : n2(c)}x${n === 1 ? '' : up(n)}`);
// Step 7: every strip of 2x cos(x²) slides to its place under cos u. It gets wider and lower, so its area stays the same.
const squeeze = (s, x) => (s.slide >= 1 ? 1 : 2 * x / (1 - s.slide + 2 * x * s.slide)), moveX = (s, x) => (1 - s.slide) * x + s.slide * x * x, moved = (s, x) => [moveX(s, x), squeeze(s, x) * Math.cos(x * x)];
// Step 9: a bell curve whose whole area is 1.
const bell = w => x => Math.exp(-x * x / (2 * w * w)) / (w * Math.sqrt(2 * Math.PI));
const share = k => areaOf(bell(1), -k, k), pct = x => n2(x * 100, 1) + '%';

Kit.add({
  id: 'integral-calculus', tab: 'Integrals', title: 'Integral calculus',
  intro: 'How much has built up in total? Add many thin slices, and see why that undoes the derivative.',
  state: { n: 4, at: 'left', b: 2, t: 1, C: 0, from: 1, to: 2, pow: 1, lead: 1, slide: 0, ub: 1, pb: 0.6, k: 1, wide: 0.4 },
  steps: [
    { name: 'Rectangles', title: 'Area from thin rectangles', r: 2.5, c: [1, 1.9],
      text: 'How big is the area under a curve? Cut it into thin <b>rectangles</b>, which are easy to measure, and add them up. They miss a little or stick out a little. Use more of them and the mistake shrinks.',
      draw: s => [...slices(s).map(([x, w, h], i) => block('r' + i, x, w, h, 'k', { alpha: 1.5 })), curve('f', sq, 'q', { w: 4 }), path('end', [[2, 0], [2, 4]], 'soft', { dash: [4, 5] })],
      rows: s => [['Rectangles', n2(total(s), 4)], ['Exact area', n2(EXACT, 4)], ['Mistake', n2(Math.abs(total(s) - EXACT), 4)]],
      worked: s => `${s.n} rectangles, each ${n2(2 / s.n, 3)} wide. The curve is x², from 0 to 2.`,
      more: 'The exact area is the limit for endlessly many rectangles. It is written ∫ x² dx, from 0 to 2. The sign ∫ is a stretched S for “sum”, and dx stands for the width of one thin slice.',
      controls: [{ key: 'n', label: 'Rectangles', min: 1, max: 40, step: 1 }, { type: 'choice', key: 'at', label: 'Height taken at', options: Object.entries(WHERE).map(([k, v]) => [k, v[0]]) }], sweep: { key: 'n', path: [1, 40], ms: 6000, whole: true },
      try: { say: 'get the mistake below 0.05 with 6 rectangles or fewer.', show: { n: 4, at: 'mid' }, ok: s => s.n <= 6 && Math.abs(total(s) - EXACT) < 0.05, won: 'Taking the height in the middle lets the bit that is missing and the bit that sticks out nearly cancel.' } },
    { name: 'Signed area', title: 'Area below the axis counts as minus', r: 3.3, c: [3.3, 0],
      text: 'If the curve shows your speed, the area is how far you have come. Below the axis you are driving backwards, so that area is <b>subtracted</b>. The integral is what is left: orange minus pink.',
      draw: s => [under('plus', x => Math.max(0, Math.sin(x)), 0, s.b, 'k', { alpha: 1.8 }), under('minus', x => Math.min(0, Math.sin(x)), 0, s.b, 'v', { alpha: 1.8 }), curve('f', Math.sin, 'q', { w: 4, from: -4, to: 12 }), path('b', [[s.b, -1.3], [s.b, 1.3]], 'ink', { w: 2 }), dots('bp', [[s.b, 0]], 'ink', { size: 6, grab: 'b' })],
      hint: 'Drag the circled point.',
      rows: s => { const a = areaOf(x => Math.max(0, Math.sin(x)), 0, s.b, 600), c = areaOf(x => Math.max(0, -Math.sin(x)), 0, s.b, 600); return [['Above', a, { max: 4, col: 'k' }], ['Below', -c, { max: 4, col: 'v' }], ['Integral', n2(1 - Math.cos(s.b))]]; },
      worked: s => `The integral of sin x from 0 to ${n2(s.b)}.`,
      controls: [{ key: 'b', label: 'Stop at', min: 0, max: 7.5, step: 0.1 }], sweep: { key: 'b', path: [0, 4.7], ms: 5000 },
      try: { say: 'drive on until you are back where you started, so the integral is 0 again.', show: { b: 6.3 }, ok: s => s.b > 1 && 1 - Math.cos(s.b) < 0.01, won: 'One full wave: as much above as below.' } },
    { name: 'Running total', title: 'The total grows as fast as the curve is high', r: 3.3, c: [3.3, 0.9],
      text: 'Let the orange area build up from left to right, and plot the running total F in pink. When the blue curve is high, the total climbs steeply. When it is 0, the total stands still. So <b>the slope of the total is the curve itself</b>.',
      draw: s => [under('a', flow, 0, s.t, 'k', { alpha: 1.6 }), curve('f', flow, 'q', { from: 0, to: 7, w: 4 }), curve('rest', stock, 'v', { from: 0, to: 7, w: 1.5, alpha: 0.4, dash: [4, 6] }), curve('F', stock, 'v', { from: 0, to: s.t, w: 4 }), touch('tan', [s.t, stock(s.t)], flow(s.t), 0.9, 'ink', { w: 3 }), path('v', [[s.t, 0], [s.t, stock(s.t)]], 'soft', { dash: [3, 5] }), dots('fp', [[s.t, flow(s.t)]], 'q', { size: 6 }), dots('Fp', [[s.t, stock(s.t)]], 'v', { size: 7, grab: 't' })],
      hint: 'Drag the circled point.',
      rows: s => [['Total F so far', n2(stock(s.t))], ['Slope of F', n2(flow(s.t))], ['Height of the curve', n2(flow(s.t))]], worked: 'The last two rows always match.',
      more: 'This is one half of the <b>fundamental theorem of calculus</b>: if F(x) is the area from a fixed start up to x, then F′(x) = f(x). Adding up and taking slopes undo each other.',
      controls: [{ key: 't', label: 'x', min: 0, max: 6.2, step: 0.1 }], sweep: { key: 't', path: [0, 6.2], ms: 7000 },
      try: { say: 'find the spot where the total is as large as it gets.', show: { t: 3.1 }, ok: s => Math.abs(s.t - 3.1) < 0.06, won: 'The total peaks where the curve crosses 0. After that, area is taken away again.' } },
    { name: 'Plus C', title: 'Many curves share one slope', r: 4.6, c: [0, 0.4],
      text: 'Which function has the slope 2x? One answer is x². But x² + 1 works too, and so does x² − 3: moving a curve up or down does not change its slope. All these are <b>antiderivatives</b> of 2x, so we write x² + C.',
      draw: s => [...[-6, -4, -2, 0, 2, 4].map((c, i) => curve('c' + i, x => x * x + c, 'soft', { w: 1.3, alpha: 0.6 })), curve('F', x => x * x + s.C, 'v', { w: 5 }), touch('tan', [1, 1 + s.C], 2, 1.2, 'ink', { w: 3 }), dots('goal', [[1, -2]], 'k', { size: 8 })],
      rows: s => [['Function', s.C ? `x² ${s.C < 0 ? '−' : '+'} ${n2(Math.abs(s.C))}` : 'x²'], ['Slope at x = 1', '2'], ['Height at x = 1', n2(1 + s.C)]], worked: 'To know C, you need to know one point on the curve.',
      controls: [{ key: 'C', label: 'C', min: -4, max: 4, step: 0.5 }], sweep: { key: 'C', path: [0, 3, -4, 0], ms: 5000 },
      try: { say: 'choose C so that the curve runs through the orange dot at (1, −2).', show: { C: -3 }, ok: s => s.C === -3, won: '1² + C = −2, so C = −3.' } },
    { name: 'Two ends', title: 'The whole area from just two numbers', r: 5.3, c: [1.4, 4.1],
      text: 'Here is the reward. To get the area under f from a to b, find an antiderivative F and read it at the two ends. The area is <b>F(b) − F(a)</b>. No rectangles needed.',
      draw: s => [under('a', sq, s.from, s.to, 'k', { alpha: 1.5 }), curve('f', sq, 'q', { w: 4 }), curve('F', third, 'v', { w: 3 }), dots('A', [[s.from, third(s.from)]], 'v', { size: 6 }), dots('B', [[s.to, third(s.to)]], 'v', { size: 6 }), path('lv', [[s.from, third(s.from)], [s.to, third(s.from)]], 'soft', { dash: [3, 5] }), arrow('gain', [s.to, third(s.from)], [s.to, third(s.to)], 'v', '', { w: 5 })],
      rows: s => [['F(b)', `${n2(s.to)}³ ÷ 3 = ${n2(third(s.to))}`], ['F(a)', `${n2(s.from)}³ ÷ 3 = ${n2(third(s.from))}`], ['Area', n2(third(s.to) - third(s.from))]],
      worked: s => (s.to < s.from ? 'b is to the left of a, so the area counts as minus.' : 'Blue is f(x) = x². Pink is F(x) = x³ ÷ 3. The pink arrow is as long as the orange area is large.'),
      more: 'This is the other half of the fundamental theorem of calculus. For a = 1 and b = 3 it gives 27 ÷ 3 − 1 ÷ 3, about 8.67. The C from the last step cancels, because it is in both F(b) and F(a).',
      controls: [{ key: 'from', label: 'From a', min: -1, max: 3, step: 0.5 }, { key: 'to', label: 'To b', min: -1, max: 3, step: 0.5 }], sweep: { key: 'to', path: [1, 3], ms: 4000 },
      try: { say: 'make the area exactly 9.', show: { from: 0, to: 3 }, ok: s => V.near(third(s.to) - third(s.from), 9), won: '27 ÷ 3 − 0 = 9.' } },
    { name: 'Power rule', title: 'The power rule, backwards', r: 4.2, c: [0, 1],
      text: 'For slopes, you bring the exponent down and lower it. To go back, do the opposite: <b>raise the exponent by one, then divide by it</b>. So x² becomes x³ ÷ 3.',
      draw: s => { const n = s.pow + 1; return [curve('f', x => s.lead * x ** s.pow, 'q', { w: 4 }), curve('F', x => s.lead * x ** n / n, 'v', { w: 3, dash: [8, 6] })]; },
      rows: s => [['f(x)', term(s.lead, s.pow)], ['Integral', `${term(s.lead / (s.pow + 1), s.pow + 1)} + C`]], worked: s => `Check: the derivative of ${term(s.lead / (s.pow + 1), s.pow + 1)} is ${term(s.lead, s.pow)}.`,
      more: 'One exponent does not fit: for 1 ÷ x you would divide by 0. Its integral is ln |x| + C. Others to know: eˣ stays eˣ, cos x gives sin x, and sin x gives −cos x. Sums can be done part by part, and a number in front stays in front.',
      controls: [{ key: 'pow', label: 'Exponent', min: 0, max: 4, step: 1 }, { key: 'lead', label: 'Number in front', min: -4, max: 4, step: 1 }], sweep: { key: 'pow', path: [0, 4], ms: 5000, whole: true },
      try: { say: 'find the function whose integral is x³ + C.', show: { pow: 2, lead: 3 }, ok: s => s.pow === 2 && s.lead === 3, won: '3x² ÷ 3 leaves x³.' } },
    { name: 'Substitution', extra: true, title: 'Change the ruler, keep the area', r: 1.75, c: [0.85, 0.7],
      text: 'The curve 2x cos(x²) looks hard. Measure the ground in <b>u = x²</b> instead of x. Then every strip becomes 2x times as wide and 2x times as low, so its area stays the same. What you get is plain cos u.',
      draw: s => { const N = 12, W = s.ub / N; return [...Array.from({ length: N }, (_, i) => area('s' + i, [[moveX(s, i * W), 0], ...span(i * W, (i + 1) * W, 6).map(x => moved(s, x)), [moveX(s, (i + 1) * W), 0]], i % 2 ? 'k' : 'q', { alpha: 1.6 })), path('f', span(0, 1.45, 80).map(x => moved(s, x)), 'ink', { w: 3 })]; },
      rows: s => [['Area before', n2(areaOf(x => 2 * x * Math.cos(x * x), 0, s.ub), 4)], ['Area under cos u', `sin(${n2(s.ub * s.ub, 3)}) = ${n2(Math.sin(s.ub * s.ub), 4)}`]],
      worked: s => (s.slide <= 0 ? 'Now you see 2x cos(x²) over x.' : s.slide >= 1 ? `Now you see cos u over u. The upper end has moved from ${n2(s.ub)} to ${n2(s.ub)}² = ${n2(s.ub * s.ub, 2)}.` : 'The strips are on their way.'),
      more: 'In symbols: u = x², so du = 2x dx, and ∫ 2x cos(x²) dx = ∫ cos u du = sin u + C = sin(x²) + C. This is the chain rule read backwards. Look for a function inside another one, with the slope of the inner one standing beside it.',
      controls: [{ key: 'slide', label: 'From x to u', min: 0, max: 1, step: 0.01, show: x => Math.round(x * 100) + '%' }, { key: 'ub', label: 'Upper end of x', min: 0.5, max: 1.4, step: 0.05 }], sweep: { key: 'slide', path: [0, 1], ms: 5000 },
      try: { say: 'pick the upper end that gives the largest possible area, which is 1.', show: { ub: 1.25 }, ok: s => Math.abs(s.ub - 1.25) < 1e-6, won: 'sin u is largest at u = π ÷ 2, about 1.57, and 1.25² is 1.56. The true area there is 0.99997.' } },
    { name: 'By parts', extra: true, title: 'Two areas that fill a rectangle', r: 2.5, c: [0.8, 1.9],
      text: 'To integrate x eˣ, let one side of a picture be u = x and the other be v = eˣ. The curve cuts the rectangle u × v in two. So if you know the blue part, <b>subtract it from the rectangle</b> and you have the orange part.',
      draw: s => { const b = s.pb, pts = span(0, b, 60).map(x => [x, Math.exp(x)]); return [area('low', [[0, 0], ...pts, [b, 0]], 'q', { alpha: 1.6 }), area('high', [...pts, [0, Math.exp(b)]], 'k', { alpha: 1.6 }), path('c', pts, 'ink', { w: 3.5 }), path('u', [[0, 0], [b, 0]], 'ink', { w: 1.5, at: 'mid', label: `u = ${n2(b)}` }), path('v', [[b, 0], [b, Math.exp(b)]], 'ink', { w: 1.5, label: `v = ${n2(Math.exp(b))}` })]; },
      rows: s => { const b = s.pb, e = Math.exp(b); return [['Rectangle uv', n2(b * e, 3)], ['Blue: ∫ v du', `eᵇ − 1 = ${n2(e - 1, 3)}`], ['Orange: ∫ u dv', n2(b * e - e + 1, 3)]]; },
      worked: s => `Orange is the area under x eˣ from 0 to ${n2(s.pb)}. Adding thin slices gives ${n2(areaOf(x => x * Math.exp(x), 0, s.pb), 3)} as well.`,
      more: 'The rule is ∫ u dv = uv − ∫ v du, the product rule read backwards. Here it gives x eˣ − eˣ + C. Choose u so that it gets simpler when you take its slope. A common order for picking u is logarithms, inverse trigonometry, powers of x, trigonometry, then exponentials.',
      controls: [{ key: 'pb', label: 'Go up to b', min: 0.2, max: 1.4, step: 0.05 }], sweep: { key: 'pb', path: [0.2, 1.4], ms: 4500 },
      try: { say: 'find the b for which the orange area is exactly 1.', show: { pb: 1 }, ok: s => Math.abs(s.pb - 1) < 1e-6, won: 'At b = 1 the rectangle is e, and the blue part is e − 1.' } },
    { name: 'Chances', title: 'Chances are areas', r: 1.75, c: [0, 0.65],
      text: 'Many measurements, such as heights, pile up around an average. A <b>density</b> curve shows where they pile up. The whole area is 1, which means 100%. The chance of landing between two values is the area between them.',
      draw: s => { const f = bell(s.wide), e = s.k * s.wide; return [under('a', f, -e, e, 'k', { alpha: 1.7 }), curve('f', f, 'q', { w: 4, from: -3, to: 3, n: 240 }), path('l', [[-e, 0], [-e, f(e)]], 'k', { w: 2 }), path('r', [[e, 0], [e, f(e)]], 'k', { w: 2 }), dots('m', [[0, 0]], 'ink', { size: 5 })]; },
      rows: s => [['Shaded area', share(s.k), { max: 1, col: 'k' }], ['Chance', pct(share(s.k))]], worked: s => `Within ${n2(s.k)} ${s.k === 1 ? 'spread' : 'spreads'} of the average. Making the bell wider also makes it lower, so the whole area stays 1.`,
      more: 'The spread is called the <b>standard deviation</b>. An average over a density is an integral as well: add up every value times its share. Chapters 4 and 5 go into both.',
      controls: [{ key: 'k', label: 'Spreads to each side', min: 0, max: 3, step: 0.1 }, { key: 'wide', label: 'Size of one spread', min: 0.3, max: 0.8, step: 0.1 }], sweep: { key: 'k', path: [0, 3], ms: 4500 },
      try: { say: 'shade about 95% of the area.', show: { k: 2 }, ok: s => Math.abs(share(s.k) - 0.95) < 0.006, won: 'About 95% lies within 2 spreads of the average. For 1 spread it is about 68%.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Measure an area by throwing darts</h2><p>Some shapes are too awkward for a formula. So throw darts at random and count how many land inside. If 60 of 100 hit, the shape fills about 60% of the board. This is called the <b>Monte Carlo method</b>.</p>
      <div class="pick"><span>Shape</span><div id="forms"><button data-f="disc">Circle</button><button data-f="heart">Heart</button><button data-f="hill">Under a curve</button></div></div>
      <div class="pick"><span>Throw</span><div id="throw"><button data-n="10">10 darts</button><button data-n="100">100 darts</button><button data-n="2000">2000 darts</button><button data-n="0">Clear</button></div></div><p id="score" aria-live="polite"></p></div>
      <div><canvas id="darts" style="aspect-ratio:1.45;touch-action:auto" role="img" aria-label="Darts on a board with a shape"></canvas><canvas id="trail" style="aspect-ratio:3.4;margin-top:12px;touch-action:auto" role="img" aria-label="The estimate after each dart, closing in on the true area"></canvas></div></div>`,
    mount() {
      // Every shape sits on a board of 2 by 2, from −1 to 1 each way.
      const FORMS = { disc: { hit: (x, y) => x * x + y * y <= 1, exact: Math.PI, say: 'The true area is π, so your darts are measuring π.' }, heart: { hit: (x, y) => { const a = x * 1.2, b = y * 1.2 + 0.05; return (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0; }, say: '' }, hill: { hit: (x, y) => y <= Math.sin(3 * x) * 0.6, exact: 2, say: 'The wave takes away as much as it adds, so the true area is half the board.' } };
      { let c = 0; const N = 800; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) c += FORMS.heart.hit((i + 0.5) / N * 2 - 1, (j + 0.5) / N * 2 - 1); FORMS.heart.exact = c / N / N * 4; FORMS.heart.say = 'There is no simple formula for this one. The line was measured with a fine grid.'; }
      const A = easel($('darts')), B = easel($('trail')); let form = 'disc', all = [], hits = 0, trail = [];
      const toss = n => { for (let i = 0; i < n; i++) { const p = [Math.random() * 2 - 1, Math.random() * 2 - 1], ok = FORMS[form].hit(...p); hits += ok; all.push([p, ok]); trail.push(hits / all.length * 4); } };
      function draw() {
        const F = FORMS[form], [w, h] = A.begin(); if (!w) return; const X = x => w / 2 + x * h / 2, Y = y => h / 2 - y * h / 2, k = A.hue('k'), soft = A.hue('soft'), ink = A.hue('ink'), q = A.hue('q');
        A.c.fillStyle = A.hue('bg'); A.c.fillRect(X(-1), 0, h, h); A.c.fillStyle = q; A.c.globalAlpha = 0.16; for (let y = 0; y < h; y += 2) { let from = null; for (let x = 0; x <= h + 2; x += 2) { const on = x <= h && F.hit(x / h * 2 - 1, 1 - y / h * 2); if (on && from === null) from = x; if (!on && from !== null) { A.c.fillRect(X(-1) + from, y, x - from, 2); from = null; } } } A.c.globalAlpha = 1;
        const size = all.length > 1500 ? 1.6 : all.length > 300 ? 2.4 : 4; for (const [p, ok] of all) A.dot([X(p[0]), Y(p[1])], size, ok ? k : soft);
        const [tw, th] = B.begin(), Z = v => th - 8 - v / 4 * (th - 16); B.c.fillStyle = B.hue('bg'); B.c.fillRect(0, 0, tw, th); B.line([[0, Z(F.exact)], [tw, Z(F.exact)]], q, 2, [6, 6]); const every = Math.max(1, Math.floor(trail.length / 600));
        if (trail.length) B.line(trail.filter((_, i) => i % every === 0 || i === trail.length - 1).map((v, i, a) => [a.length > 1 ? i / (a.length - 1) * tw : tw, Z(v)]), k, 2.5); B.text('Estimate after each dart', 10, Z(F.exact) > th / 2 ? 16 : th - 16, soft);
        $('score').innerHTML = all.length ? `<b>${hits}</b> of ${all.length} darts hit, so the area is about 4 × ${n2(hits / all.length, 3)} = <b>${n2(hits / all.length * 4, 3)}</b>. True: ${n2(F.exact, 3)}. ${F.say}` : 'The board is 2 by 2, so its area is 4. Throw some darts.';
        $('forms').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === form));
      }
      const clear = () => { all = []; trail = []; hits = 0; };
      $('forms').onclick = e => { const b = e.target.closest('button'); if (b) { form = b.dataset.f; clear(); toss(100); draw(); } };
      $('throw').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (+b.dataset.n) { if (all.length + +b.dataset.n > 20000) clear(); toss(+b.dataset.n); } else clear(); draw(); };
      toss(100); draw(); return draw;
    } },
  builder: {
    inputs: { h: { name: 'Heights', cls: 'q', about: 'The heights of four rectangles under x² from 0 to 2, taken in the middle.', get: () => [0.25, 0.75, 1.25, 1.75].map(sq) }, w: { name: 'Width', cls: 'k', about: 'The width of each rectangle.', get: () => 0.5 },
      a: { name: 'a', cls: 'q', about: 'The left end from step 5.', get: s => s.from }, b: { name: 'b', cls: 'k', about: 'The right end from step 5.', get: s => s.to }, three: { name: '3', about: 'Just the number 3.', get: () => 3 },
      A: { name: 'Area', cls: 'v', about: 'The area under x² from a to b.', get: s => third(s.to) - third(s.from) } },
    vary: ['from', 'to'], blocks: ['scale', 'sum', 'sub', 'cube', 'divide', 'times'],
    tasks: [
      { name: 'Add the rectangles', say: 'Compute the total area of the four rectangles.', goal: () => [0.25, 0.75, 1.25, 1.75].map(sq).reduce((x, y) => x + y * 0.5, 0), recipe: { r: ['scale', 'w', 'h'], t: ['sum', 'r'], o: ['out', 't'] }, remove: ['r'], done: 'Width times height for each one, then add. The exact area is 2.667.' },
      { name: 'Area from two ends', say: 'Compute the area under x² from a to b as b³ ÷ 3 − a³ ÷ 3.', goal: s => third(s.to) - third(s.from), recipe: { B: ['cube', 'b'], A3: ['cube', 'a'], d: ['sub', 'B', 'A3'], r: ['divide', 'd', 'three'], o: ['out', 'r'] }, remove: ['d'], must: { ok: used => !used.includes('in:A'), say: 'That is the answer already. Build it from a and b.' }, done: 'The fundamental theorem of calculus, with four blocks.' },
      { name: 'Average height', say: 'Find the average height of x² between a and b: the area divided by the distance from a to b.', goal: s => (s.to === s.from ? 0 : (third(s.to) - third(s.from)) / (s.to - s.from)), recipe: { d: ['sub', 'b', 'a'], r: ['divide', 'A', 'd'], o: ['out', 'r'] }, remove: ['d'], done: 'A rectangle of that height and the same width has the same area as the curve.' },
    ] },
  code: s => `import numpy as np

# area under x**2 from 0 to 2 with ${s.n} rectangles
n = ${s.n}
width = 2 / n
x = (np.arange(n) + ${WHERE[s.at][1]}) * width        # where each height is taken
print("rectangles", np.sum(x**2 * width), " exact", 8 / 3)

# the same idea as a function, for any curve
def area(f, a, b, n=100_000):
    x = a + (np.arange(n) + 0.5) * (b - a) / n
    return np.sum(f(x)) * (b - a) / n

print("sin, 0 to ${s.b}:", area(np.sin, 0, ${s.b}), 1 - np.cos(${s.b}))

# fundamental theorem: only the two ends matter
F = lambda x: x**3 / 3
a, b = ${s.from}, ${s.to}
print("x^2, a to b:", area(lambda x: x**2, a, b), F(b) - F(a))

# substitution and integration by parts
b = ${s.ub}
print("2x cos(x^2):", area(lambda x: 2 * x * np.cos(x**2), 0, b), np.sin(b**2))
b = ${s.pb}
print("x e^x:      ", area(lambda x: x * np.exp(x), 0, b), np.exp(b) * (b - 1) + 1)

# a chance is an area under the bell curve
bell = lambda x: np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)
print("within ${s.k} spreads:", area(bell, -${s.k}, ${s.k}))`,
  about: '<p>The rectangles, signed area, the constant C, the fundamental theorem and the examples for substitution and integration by parts follow the original. The sliding strips, the split rectangle, the bell curve step, the dart board and the block builder are additions. The darts are random, so your numbers differ each time.</p>',
});
}
