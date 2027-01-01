{
// Steps 1 and 2: a few sums, their pieces, their tree and their steps.
const SUM1 = { a: '3 + y * 2', b: '(3 + y) * 2', c: '9 - y - 1', d: '9 - (y - 1)' }, calc1 = Object.fromEntries(Object.entries(SUM1).map(([k, t]) => { const list = Chip.pieces(t), tree = Chip.tree(list); return [k, { t, list, tree, steps: Chip.steps(tree) }]; })), g1 = s => calc1[s.sum1] || calc1.a, worth = (e, y) => ('num' in e ? e.num : e.name ? y : Chip.DO[e.op](worth(e.a, y), worth(e.b, y)));
// Draws a tree: signs above, numbers below. f gives the value of every node, in the same order as layout().
const values1 = (e, y) => { const out = [], go = e => { if (e.op) { go(e.a); out.push(worth(e, y)); go(e.b); } else out.push(worth(e, y)); }; go(e); return out; };
const t2 = s => { const q = g1(s), y = whole(s.y1, 0, 9), R = Chip.exec(q.steps, { y }), t = whole(s.tick2, 0, 5); return { ...q, y, t, pile: t ? R.log[t - 1] : [], out: R.out }; };
// Step 3: what the translator may tidy up.
const tidy3 = s => { const [a, b, c] = s.tidy3.map(Chip.bit), L = a && b && c ? ['return n + 86400'] : [a ? 'day = 86400' : 'day = 60 * 60 * 24', ...(b ? [] : ['if 1 > 2: print("never")']), c ? 'x = n' : 'x = n * 1', 'return x + day']; return { a, b, c, L, ops: 1 + 2 * (1 - a) + (1 - b) + (1 - c) }; };
// Step 4: nanoseconds until n rounds are done.
const WAY4 = { read: ['the reader', 'q', n => 100 * n], mix: ['the watcher', 'k', n => (n <= 100 ? 100 * n : 15000 + 1.5 * (n - 100))], all: ['the translator', 'v', n => 20000 + n] }, t4 = s => { const k = within(s.runs4, 0, 6), n = Math.round(10 ** k), T = Object.values(WAY4).map(w => w[2](n)), low = Math.min(...T), best = T.filter(v => v === low).length > 1 ? 'tie' : Object.keys(WAY4)[T.indexOf(low)]; return { k, n, T, best }; }, long4 = t => (t < 1000 ? `${n2(t)} nanoseconds` : t < 1e6 ? `${n2(t / 1000, 1)} microseconds` : `${n2(t / 1e6, 1)} milliseconds`);
// Step 5: "3" + 5 in three languages.
const SAY5 = { py: ['Python', 'result = "3" + 5', r => (r ? ['', 'stops with an error', 'v'] : ['', 'nobody notices', undefined])], js: ['JavaScript', 'let result = "3" + 5;', r => (r ? ['', 'gives "35"', 'k'] : ['', 'nobody notices', undefined])], rs: ['Rust', 'let result = "3" + 5;', () => ['refuses to start', '', 'v']] }, l5 = s => { const k = SAY5[s.lang5] ? s.lang5 : 'py', r = s.reach5 !== 'no', [before, during, tone] = SAY5[k][2](r); return { k, r, before, during, tone }; };
// Step 6: f(n) = n × f(n − 1), one plate for every call.
const pile6 = s => { const n = whole(s.fac6, 1, 7), t = Math.min(whole(s.tick6, 0, 14), 2 * n), up = t <= n, high = up ? t : 2 * n - t, fac = k => (k < 2 ? 1 : k * fac(k - 1)), back = up ? null : fac(t - n); return { n, t, up, high, back, out: fac(n), end: t === 2 * n }; };
// Step 7: two names hold things, and things hold things.
const PLACE7 = [[-0.5, 3.7], [1.2, 3.7], [-0.5, 1.9], [1.1, 1.2], [1.6, 2.5]], HOLD7 = [[0, 1], [2, 3], [3, 4], [4, 2]], m7 = s => { const roots = [...(s.x7 === 'off' ? [] : [0]), ...(s.z7 === 'off' ? [] : [2])], live = Chip.reach(5, HOLD7, roots), c = Chip.counted(5, HOLD7, roots), left = s.clean7 === 'walk' ? live : c.left; return { roots, live, left, count: c.count, lost: left.filter((v, i) => v && !live[i]).length }; };
// Step 8: one list, two names.
const SECOND8 = { move: 'let b = a;', look: 'let b = &a;', copy: 'let b = a.clone();' }, THIRD8 = { a: ['println!("{:?}", a);'], b: ['println!("{:?}", b);'], push: ['a.push(4);', 'println!("{:?}", b);'] }, o8 = s => { const x = SECOND8[s.take8] ? s.take8 : 'move', y = THIRD8[s.use8] ? s.use8 : 'a', bad = x === 'move' && y !== 'b' ? 'a is empty, b took the list' : x === 'look' && y === 'push' ? 'a may not change while b looks at it' : ''; return { x, y, bad, lists: x === 'copy' ? 2 : 1 }; };
const LANE9 = { 1: 'one by one', 4: 'NEON in phones', 8: 'AVX2 in PCs', 16: 'AVX-512 in servers' }, w9 = s => { const n = whole(s.many9, 1, 32), w = LANE9[s.wide9] ? +s.wide9 : 1, full = Math.floor(n / w), rest = n - full * w, mask = s.rest9 === 'mask'; return { n, w, full, rest, mask, all: full + (mask ? +(rest > 0) : rest), at: i => (i < full * w ? Math.floor(i / w) : mask ? full : full + i - full * w) }; };
// Step 10: 24 additions, each needs four ticks, and one can start in every tick.
const add10 = s => { const k = whole(s.sums10, 1, 8), end = Array(k).fill(0), L = []; let t = 0; for (let i = 0; i < 24; i++) { const a = Math.max(t, end[i % k]); L.push([i % k, a]); end[i % k] = a + 4; t = a + 1; } return { k, L, all: Math.max(...end) }; };
const A11 = [[1, 2, 0, 1], [0, 1, 3, 0], [2, 0, 1, 1], [1, 1, 0, 2]], B11 = [[2, 1, 0, 1], [1, 0, 2, 0], [0, 3, 1, 1], [1, 1, 0, 2]], t11 = s => { const per = { one: 1, row: 4, tile: 16 }[s.tool11] || 1, t = Math.min(whole(s.go11, 0, 64), 64 / per), done = t * per, C = A11.map((r, i) => B11[0].map((_, j) => r.reduce((v, x, k) => v + (k * 16 + i * 4 + j < done ? x * B11[k][j] : 0), 0))); return { per, t, done, C, k: Math.min(3, Math.floor(Math.max(0, done - 1) / 16)) }; };
const c12 = s => { const n = within(s.params12, 0.1, 4), b = [32, 16, 8, 4].includes(+s.bits12) ? +s.bits12 : 32, mb = n * b / 8; return { n, b, mb, fits: mb <= 1 + 1e-9 }; };
const plain = text => text.replace('*', '×').replace(' - ', ' − ').replace(' - ', ' − ');

Kit.add({
  id: 'speak', tab: 'Your words', title: 'From your words to the chip',
  intro: 'You write "3 + y * 2". The chip only knows switches. What happens in between? Here you follow one line of code all the way down: through the translator, the types and the memory, into wide chips that do sixteen sums at once, and into a brain the size of a coin.',
  state: { sum1: 'a', y1: 5, tick2: 0, tidy3: [0, 0, 0], runs4: 1, lang5: 'py', reach5: 'yes', fac6: 4, tick6: 0, x7: 'on', z7: 'on', clean7: 'count', take8: 'move', use8: 'a', wide9: '1', rest9: 'one', many9: 19, sums10: 1, tool11: 'one', go11: 8, params12: 2, bits12: '32', av: [1, 2, 3, 4], bv: [2, 0, 1, 1], cv: [1, 1, 1, 1] },
  steps: [
    { name: 'Words become a tree', title: 'What belongs together?', ...DESK,
      text: 'The translator first cuts your line into <b>pieces</b>. Then it asks what belongs <b>together</b>. Times comes before plus, brackets come before everything. The answer is a <b>tree</b>: the numbers hang at the bottom, and every sign waits for its two children. The brackets are gone. They are in the shape now.',
      draw: s => { const q = g1(s), y = whole(s.y1, 0, 9), L = Chip.layout(q.tree), val = values1(q.tree, y), X = n => (n.x - (L.wide - 1) / 2) * 1.5, Y = n => 3.25 - 1.15 * n.d, W = q.list.length * 0.62; return [...q.list.flatMap((p, i) => { const x = -W / 2 + 0.62 * (i + 0.5); return [slab('p' + i, [x - 0.27, x + 0.27, 4.1, 4.62], p.t === 'sign' ? 'k' : p.t === 'bracket' ? 'v' : 'q', { alpha: 1.8 }), tag('pt' + i, x, 4.35, plain(p.s).replace('-', '−'), { col: 'ink', size: 17 })]; }), ...L.N.flatMap((n, i) => (n.kids || []).map((c, k) => segs(`l${i}${k}`, [[X(n), Y(n)], [X(c), Y(c)]], 'soft', { w: 3 }))), ...L.N.flatMap((n, i) => [dots('d' + i, [[X(n), Y(n)]], n.op ? 'k' : 'q', { size: 21 }), tag('t' + i, X(n), Y(n), n.text.replace('*', '×').replace('-', '−'), { col: 'card', size: 19 }), ...(n.op ? [tag('v' + i, X(n) + 0.52, Y(n) + 0.2, '= ' + n2(val[i]), { align: 'left', col: 'ink', size: 15 })] : [])])]; },
      rows: s => { const q = g1(s); return [['Pieces', q.list.length], ['Result', `<b>${n2(worth(q.tree, whole(s.y1, 0, 9)))}</b>`]]; },
      more: 'Cutting into pieces is called <b>lexing</b>, building the tree is <b>parsing</b>. This is where you get the message about a missing bracket. The tree is not only a drawing, the translator really keeps it in memory. After that come the checks of the types, then the tidying up, then the commands for the chip.',
      controls: [{ type: 'choice', key: 'sum1', label: 'You write', options: Object.entries(SUM1).map(([k, t]) => [k, plain(t)]) }, { key: 'y1', label: 'y', min: 0, max: 9, step: 1 }],
      try: { say: 'keep y at 5 and find the line that gives 16.', show: { sum1: 'b', y1: 5 }, ok: s => whole(s.y1, 0, 9) === 5 && worth(g1(s).tree, 5) === 16, won: 'The brackets moved the plus to the bottom, so it is done first.' } },
    { name: 'A pile of numbers', title: 'How a machine reads the tree', mode: 'grid',
      text: 'Now the tree becomes a list of tiny <b>steps</b>. The machine has a <b>pile</b>. A number goes on top. A sign takes the two top ones away and puts the result back. That is all, and it works for every sum, however long. Python runs your programs exactly like this.',
      table: s => { const q = t2(s); return { w: 9, h: 6.3, items: [note('a', 0, 0, 'steps', { w: 4.6 }), note('b', 5.6, 0, 'pile', { w: 3.2 }), ...q.steps.map(([what, x], i) => cell('s' + i, 0, 0.95 + 1.05 * i, ['push', 'load'].includes(what) ? `put ${x} on top` : what, { w: 4.6, h: 0.95, tone: i < q.t ? (['push', 'load'].includes(what) ? 'q' : 'k') : undefined, ring: i === q.t - 1 })), ...[0, 1, 2].map(i => cell('p' + i, 5.6, 5.15 - 1.05 * i, q.pile[i] === undefined ? '' : n2(q.pile[i]), { w: 3.2, h: 0.95, tone: q.pile[i] === undefined ? undefined : 'q', dim: q.pile[i] === undefined }))] }; },
      rows: s => { const q = t2(s); return [['Line', plain(SUM1[s.sum1] || SUM1.a)], ['Height of the pile', q.pile.length, { max: 3, col: 'q' }], ['Top', q.pile.length ? n2(q.pile.at(-1)) : 'nothing yet']]; },
      more: 'Such steps are called <b>bytecode</b>. They are not for a real chip but for a pretended one, a <b>virtual machine</b>. The same file then runs on every computer that has this machine. In Python, <code>import dis; dis.dis("3 + y * 2")</code> shows you the steps.',
      controls: [{ key: 'tick2', label: 'Steps done', min: 0, max: 5, step: 1 }, { type: 'choice', key: 'sum1', label: 'You write', options: Object.entries(SUM1).map(([k, t]) => [k, plain(t)]) }], sweep: { key: 'tick2', path: [0, 5], ms: 7000, whole: true },
      try: { say: 'find a moment when three numbers lie on the pile.', show: { sum1: 'a', tick2: 3 }, ok: s => t2(s).pile.length === 3, won: 'The 3 has to wait at the bottom until the multiplication is done.' } },
    { name: 'Tidy up first', title: 'The fastest step is no step', mode: 'grid', hint: 'Tap the lower boxes.',
      text: 'Before the program runs, a good translator <b>tidies up</b>. Why work out 60 × 60 × 24 every time? Why ask whether 1 is larger than 2? The program may become shorter and faster, but it must <b>never</b> give another result. Switch on the three helpers.',
      table: s => { const q = tidy3(s); return { w: 9.6, h: 7.6, items: [...[0, 1, 2, 3].map(i => cell('l' + i, 0, 1 * i, q.L[i] || '', { w: 9.6, h: 0.9, tone: q.L[i] ? 'q' : undefined, dim: !q.L[i] })), ...[['Work out what is known', q.a], ['Throw away what never runs', q.b], ['Skip what changes nothing', q.c]].map(([t, v], i) => cell('h' + i, 0.8, 4.4 + 1.06 * i, t, { w: 8, h: 0.95, tone: v ? 'k' : undefined, ring: !!v, tap: true, i, say: `${t}: ${v ? 'on' : 'off'}` }))] }; },
      tap: (s, c) => ({ tidy3: s.tidy3.map((v, i) => (i === c.i ? 1 - Chip.bit(v) : Chip.bit(v))) }),
      rows: s => [['Things to work out', tidy3(s).ops, { max: 5, col: 'k' }]], worked: 'Every ×, + and > counts as one.',
      more: 'The names in books: <b>constant folding</b>, <b>dead code elimination</b> and <b>algebraic simplification</b>. Another important one is <b>inlining</b>: instead of calling a small function, its lines are put in place. Many languages share one tool for all this. It is called <b>LLVM</b>, and C, Rust, Swift and Julia use it.',
      try: { say: 'bring it down to one single addition.', show: { tidy3: [1, 1, 1] }, ok: s => tidy3(s).ops === 1, won: 'Four lines became one. You may write clearly, the translator removes the rest.' } },
    { name: 'Reader or translator', title: 'When does translating pay off?', ...DESK,
      text: 'You get a recipe in a foreign language. You can <b>read</b> it with a dictionary, line by line, every time. Or have it <b>translated</b> first, which takes a while. Or a <b>watcher</b> reads at first, and translates only the lines that come up <b>again and again</b>. How often will you cook it?',
      draw: s => { const q = t4(s), P = [-2.5, 3, 0.95, 3.5], y = t => (Math.log10(Math.max(t, 50)) - 1.7) / 6.5; return [zero('z', P), ...Object.entries(WAY4).map(([k, [, c, f]]) => graphOf('g' + k, x => y(f(10 ** x)), 0, 6, P, c, { w: q.best === k ? 5 : 2.4 })), path('l', [inPane(P, q.k / 6, 0), inPane(P, q.k / 6, 1)], 'ink', { w: 1.8, dash: [5, 6] }), ...[0, 2, 4, 6].map(k => tag('x' + k, inPane(P, k / 6, 0)[0], 0.62, (10 ** k).toLocaleString('en'), { size: 13 })), tag('xl', 0.3, 0.28, 'how often it runs', { size: 14 }), tag('yl', -2.6, 4.6, 'time', { size: 14 }), ...Object.values(WAY4).map(([t, c], i) => tag('n' + i, 2.95, 2 - 0.32 * i, t, { col: c, size: 14, align: 'right' }))]; },
      rows: s => { const q = t4(s), W = Object.values(WAY4); return [...W.map((w, i) => [w[0][0].toUpperCase() + w[0].slice(1), long4(q.T[i])]), ['Fastest', q.best === 'tie' ? 'two are equal' : `<b>${WAY4[q.best][0]}</b>`]]; }, worked: 'Example numbers. Each mark upwards or to the right is many times more.',
      more: 'The reader is an <b>interpreter</b>, such as the usual Python. The translator is a <b>compiler</b>, as for C and Rust. The watcher is a <b>JIT</b>, "just in time", as in Java and in the browser you are using. It has one more advantage: it has seen what really happens, and can translate for exactly that case.',
      controls: [{ key: 'runs4', label: 'How often it runs', min: 0, max: 6, step: 0.1, show: x => Math.round(10 ** x).toLocaleString('en') }],
      try: { say: 'find a number of runs for which the watcher is the fastest.', show: { runs4: 3 }, ok: s => t4(s).best === 'mix', won: 'For a handful of runs read it. For millions translate everything beforehand.' } },
    { name: 'Three plus "three"', title: 'When do you hear about a mistake?', mode: 'grid',
      text: 'The "3" in quotes is a <b>word</b>, the 5 is a <b>number</b>. What is "3" + 5? Languages do not agree. One complains. One quietly makes "35". One does not even <b>start</b>. Now imagine that the line sits in a rarely used corner and is <b>never reached</b> while you test.',
      table: s => { const q = l5(s), L = SAY5[q.k]; return { w: 9.6, h: 5.6, items: [cell('c', 0.3, 0.1, L[1], { w: 9, h: 1.1, tone: 'q', dim: !q.r }), note('a', 0, 1.9, 'before it starts', { w: 4.7 }), note('b', 4.9, 1.9, 'while it runs', { w: 4.7 }), cell('x', 0, 2.8, q.before || 'nothing', { w: 4.7, h: 1.2, tone: q.before ? q.tone : undefined, dim: !q.before }), cell('y', 4.9, 2.8, q.during || 'does not run', { w: 4.7, h: 1.2, tone: q.during ? q.tone : undefined, dim: !q.during }), note('r', 0, 4.5, q.r ? 'this line is reached' : 'this line is never reached', { w: 9.6 })] }; },
      rows: s => { const q = l5(s); return [['Language', `<b>${SAY5[q.k][0]}</b>`], ['You find the mistake', q.before ? 'before anybody uses it' : q.k === 'py' && q.r ? 'when it happens' : 'perhaps never']]; },
      more: 'Rust checks the types <b>before</b> the start: that is <b>static</b> typing. Python and JavaScript check while running: <b>dynamic</b>. Python refuses to mix: <b>strong</b>. JavaScript changes things quietly: <b>weak</b>. Dynamic languages are quick to try things out. In Python you can add type hints, and a tool such as mypy reads them before the start.',
      controls: [{ type: 'choice', key: 'lang5', label: 'Language', options: Object.entries(SAY5).map(([k, v]) => [k, v[0]]) }, { type: 'choice', key: 'reach5', label: 'Is the line reached?', options: [['yes', 'Yes'], ['no', 'Never in your tests']] }],
      try: { say: 'the line is never reached in your tests. Find the language that still tells you.', show: { lang5: 'rs', reach5: 'no' }, ok: s => l5(s).k === 'rs' && !l5(s).r, won: 'It reads every line, also the ones that nobody uses.' } },
    { name: 'A pile of plates', title: 'Who remembers where I was?', mode: 'grid',
      text: 'f(4) means 4 × 3 × 2 × 1. The function does it in a lazy way: "f(4) is 4 times <b>f(3)</b>", and asks <b>itself</b>. While it waits, it must remember its own 4. So every call puts a <b>plate</b> on a pile. At f(1) the answers come back, and the plates go away one by one.',
      table: s => { const q = pile6(s), h = 7; return { w: 9, h: 7.6, items: Sig.make(h, i => { const k = q.n - i, on = i < q.high, top = i === q.high - 1; return cell('p' + i, 0, 6.6 - 1.05 * i, !on ? '' : top && !q.up ? `f(${k}) = ${[1, 1, 2, 6, 24, 120, 720, 5040][k]}` : k === 1 ? 'f(1) = 1' : `f(${k}) = ${k} × f(${k - 1})`, { w: 9, h: 0.96, tone: !on ? undefined : top ? 'k' : 'q', dim: !on }); }) }; },
      rows: s => { const q = pile6(s); return [['Plates', q.high, { max: 7, col: 'q' }], ['Answer', q.end ? `<b>${q.out.toLocaleString('en')}</b>` : 'not yet']]; },
      more: 'This pile is the <b>stack</b>. It is fast and cleans up after itself, but it is small, often a few MB. A function that calls itself for ever fills it: <b>stack overflow</b>. Large things, or things that should live longer than the function, go to another place, the <b>heap</b>. And there somebody has to clean up. See the next step.',
      controls: [{ key: 'tick6', label: 'Time', min: 0, max: 14, step: 1 }, { key: 'fac6', label: 'Start with f of', min: 1, max: 7, step: 1 }], sweep: { key: 'tick6', path: [0, 8], ms: 6000, whole: true },
      try: { say: 'get the answer 120.', show: { fac6: 5, tick6: 14 }, ok: s => { const q = pile6(s); return q.end && q.out === 120; }, won: 'Five plates went up and five came down.' } },
    { name: 'Nobody holds it', title: 'Who takes out the rubbish?', ...DESK,
      text: 'Two names, x and z, hold on to things in memory, and the things hold each other. If you <b>let go</b> of a name, its things are rubbish. One way to notice: <b>count</b> the hands on each thing, and throw it away at zero. But look at the three at the bottom. They hold <b>each other</b> in a circle.',
      draw: s => { const q = m7(s), N = [['x', [-2.5, 3.7], 0, s.x7 !== 'off'], ['z', [-2.5, 1.9], 2, s.z7 !== 'off']], join = (id, a, b, col, more) => { const u = V.unit(V.sub(b, a)); return arrow(id, V.add(a, V.scale(0.32, u)), V.sub(b, V.scale(0.36, u)), col, '', { w: 3.4, ...more }); }; return [...N.flatMap(([t, p, i, on]) => [slab('n' + t, [p[0] - 0.3, p[0] + 0.3, p[1] - 0.3, p[1] + 0.3], 'ink', { alpha: on ? 2.4 : 0.6 }), tag('t' + t, ...p, t, { col: 'ink', size: 18 }), join('h' + t, p, PLACE7[i], 'ink', { alpha: on ? 1 : 0.03 })]), ...HOLD7.map(([a, b], i) => join('a' + i, PLACE7[a], PLACE7[b], 'soft', { alpha: q.left[a] ? 1 : 0.06 })), ...PLACE7.flatMap((p, i) => [dots('d' + i, [p], q.live[i] ? 'q' : 'v', { size: 19, alpha: q.left[i] ? 1 : 0.1 }), tag('c' + i, ...p, q.left[i] ? (s.clean7 === 'walk' ? '' : String(q.count[i])) : '', { col: 'card', size: 16 })])]; },
      rows: s => { const q = m7(s); return [['In memory', q.left.filter(v => v).length, { max: 5, col: 'q' }], ['Rubbish that stays', q.lost, { max: 5, col: 'v' }]]; },
      more: 'Counting hands is <b>reference counting</b>. The other way is to <b>walk</b> from the names along all arrows and throw away whatever was not reached: <b>garbage collection</b>. Python counts, and now and then it also looks for circles. In C you clean up by hand. Forget it, and memory slowly fills up. Do it twice, and the program breaks.',
      controls: [{ type: 'choice', key: 'x7', label: 'x', options: [['on', 'holds on'], ['off', 'lets go']] }, { type: 'choice', key: 'z7', label: 'z', options: [['on', 'holds on'], ['off', 'lets go']] }, { type: 'choice', key: 'clean7', label: 'Find rubbish by', options: [['count', 'Counting hands'], ['walk', 'Walking from the names']] }],
      try: { say: 'empty the memory completely.', show: { x7: 'off', z7: 'off', clean7: 'walk' }, ok: s => m7(s).left.every(v => !v), won: 'The walk does not care who holds whom. It only asks: can anybody still get there?' } },
    { name: 'One owner', title: 'Rust and the book you lend', mode: 'grid',
      text: 'Rust has another idea. Every thing has exactly <b>one owner</b>, like a book. You can <b>give</b> it away, then you no longer have it. You can <b>lend</b> it, but nobody may write in it meanwhile. Or you make a <b>copy</b>. All this is checked <b>before</b> the program starts.',
      table: s => { const q = o8(s), L = ['let mut a = vec![1, 2, 3];', SECOND8[q.x], ...THIRD8[q.y]]; return { w: 9.6, h: 6, items: [...[0, 1, 2, 3].map(i => cell('l' + i, 0, 1.08 * i, L[i] || '', { w: 9.6, h: 0.98, tone: L[i] ? (q.bad && i === 2 ? 'v' : 'q') : undefined, dim: !L[i] })), cell('r', 0, 4.75, q.bad || 'fine, it may start', { w: 9.6, h: 1.1, tone: q.bad ? 'v' : 'k', ring: true })] }; },
      rows: s => { const q = o8(s); return [['Rust says', q.bad ? '<b>no</b>' : '<b>yes</b>'], ['Lists in memory', q.lists]]; },
      more: 'Giving away is a <b>move</b>, lending is a <b>borrow</b>. The rule for lending: many may <i>read</i>, or one may <i>write</i>, never both. When the owner leaves, the thing is cleaned up at once, without a collector. The same rule also stops two threads from writing into one box, the lost coin of the lesson before.',
      controls: [{ type: 'choice', key: 'take8', label: 'b gets', options: [['move', 'the list itself'], ['look', 'a look at it'], ['copy', 'a copy']] }, { type: 'choice', key: 'use8', label: 'Then', options: [['a', 'print a'], ['b', 'print b'], ['push', 'add to a, then print b']] }],
      try: { say: 'add something to a, and still use b afterwards.', show: { take8: 'copy', use8: 'push' }, ok: s => o8(s).y === 'push' && !o8(s).bad, won: 'Two lists, two owners, no quarrel. It costs memory, so Rust makes you say it.' } },
    { name: 'Sixteen at once', title: 'One command, many numbers', mode: 'grid',
      text: 'Now we are at the chip. You want to double 19 numbers. A plain command does <b>one</b>. A <b>wide</b> command does 4, 8 or 16 at the same time. Boxes with the same number are done <b>together</b>. But 19 does not divide evenly. What about the <b>rest</b>?',
      table: s => { const q = w9(s); return { w: 8, h: 4.2, items: Sig.make(32, i => { const on = i < q.n, t = on ? q.at(i) : 0; return cell('c' + i, i % 8, 1.03 * Math.floor(i / 8), on ? t + 1 : '', { w: 0.95, h: 0.95, tone: on ? ['q', 'k', 'v'][t % 3] : undefined, dim: !on }); }) }; },
      rows: s => { const q = w9(s); return [['Commands', q.all, { max: 32, col: 'k' }], ['Width', `${q.w} ${q.w === 1 ? 'number' : 'numbers'}, ${LANE9[q.w]}`]]; },
      more: 'This is called <b>SIMD</b>: single instruction, multiple data. The widths are for numbers with 32 bits. Smaller numbers fit in larger amounts: 16 of 32 bits, or 64 of 8 bits. The switches that turn off unused places are a <b>mask</b>. On some ARM and RISC-V chips, the program asks the chip how wide it is, so one program fits all.',
      controls: [{ type: 'choice', key: 'wide9', label: 'At once', options: [['1', '1'], ['4', '4'], ['8', '8'], ['16', '16']] }, { type: 'choice', key: 'rest9', label: 'The rest', options: [['one', 'One by one'], ['mask', 'Together, some places off']] }, { key: 'many9', label: 'Numbers', min: 1, max: 32, step: 1 }],
      try: { say: 'double 19 numbers with only 2 commands.', show: { wide9: '16', rest9: 'mask', many9: 19 }, ok: s => { const q = w9(s); return q.n === 19 && q.all === 2; }, won: 'The second command has 13 places switched off. It costs the same.' } },
    { name: 'Do not wait for yourself', title: 'Four sums instead of one', ...DESK,
      text: 'Add up 24 numbers. Each addition takes <b>four</b> ticks, but the chip could <b>start</b> a new one in every tick. With one running sum it cannot: the next addition needs the result of the last. So keep <b>several</b> sums, take turns, and add them together at the very end.',
      draw: s => { const q = add10(s), w = 5.7 / 96, y = l => 4.3 - 0.44 * l; return [...q.L.map(([l, t], i) => slab('a' + i, [-2.7 + w * t + 0.008, -2.7 + w * (t + 4) - 0.008, y(l) - 0.17, y(l) + 0.17], ['q', 'k', 'v'][Math.floor(i / q.k) % 3], { alpha: 2.6 })), ...Sig.make(q.k, l => tag('n' + l, -2.85, y(l), String(l + 1), { align: 'right', size: 13 })), path('e', [[-2.7 + w * q.all, 0.9], [-2.7 + w * q.all, 4.6]], 'ink', { w: 2, dash: [6, 6] }), tag('t', -2.7 + w * Math.max(q.all, 8), 0.6, `${q.all} ticks`, { col: 'ink', size: 16 })]; },
      rows: s => { const q = add10(s); return [['Ticks', q.all, { max: 96, col: 'k' }], ['The chip starts something in', `${n2(100 * 24 / (q.L.at(-1)[1] + 1), 0)}% of the ticks`]]; },
      more: 'This is <b>loop unrolling</b> with several accumulators. Together with wide commands it makes the difference between a simple loop and a fast library. Why does the compiler not do it by itself? Because in floating point, another order gives a slightly different sum, and it must not change your result without asking.',
      controls: [{ key: 'sums10', label: 'Running sums', min: 1, max: 8, step: 1 }], sweep: { key: 'sums10', path: [1, 8], ms: 5000, whole: true },
      try: { say: 'find the smallest number of sums with which the chip never pauses.', show: { sums10: 4 }, ok: s => add10(s).k === 4, won: 'Four ticks to wait, four sums to fill them. More do not help.' } },
    { name: 'A whole tile', title: 'Matrices in four commands', mode: 'grid',
      text: 'Neural networks mostly <b>multiply tables</b>. For two small ones of 4 × 4 you need 64 little products. Do them <b>one</b> at a time, a <b>row</b> of four at a time, or a whole <b>tile</b>: one column of A with one row of B gives 16 products at once. Watch the result fill up.',
      table: s => { const q = t11(s); return { w: 9.4, h: 9.9, items: [...sheet('b', B11, 5.1, 0.75, { name: 'B', look: i => ({ tone: q.t && i === q.k ? 'k' : undefined }) }), ...sheet('a', A11, 0.2, 5.7, { name: 'A', look: (i, j) => ({ tone: q.t && j === q.k ? 'q' : undefined }) }), ...sheet('c', q.C, 5.1, 5.7, { name: 'result so far', look: (i, j) => ({ tone: q.done > i * 4 + j ? 'v' : undefined }) })] }; },
      rows: s => { const q = t11(s); return [['Commands', q.t], ['Products done', q.done, { max: 64, col: 'v' }], ['Result', q.done === 64 ? '<b>finished</b>' : 'not finished']]; },
      more: 'Intel calls its tiles <b>AMX</b>, ARM calls them <b>SME</b>. With sixteen numbers on each side, one command does 256 products. Graphics cards have similar parts. If the numbers have only 8 bits, even more fit. That is why small numbers make a model so much faster.',
      controls: [{ type: 'choice', key: 'tool11', label: 'One command does', options: [['one', '1 product'], ['row', '4, a row'], ['tile', '16, a tile']] }, { key: 'go11', label: 'Commands', min: 0, max: 64, step: 1 }],
      try: { say: 'finish the result with at most 4 commands.', show: { tool11: 'tile', go11: 4 }, ok: s => { const q = t11(s); return q.done === 64 && q.t <= 4; }, won: 'Four tiles on top of each other, and every number of the result is right.' } },
    { name: 'A brain on a coin', title: 'One dollar, one megabyte', ...DESK,
      text: 'Not every model lives in a data centre. In a light switch that hears "on", or a collar that notices when a cow is ill, sits a chip for about <b>a dollar</b>. It may have 1 MB for the model and runs for months on a battery. Your model has <b>two million</b> weights. Make it fit.',
      draw: s => { const q = c12(s), S = 1.55, m = S * Math.sqrt(q.mb), x = -2.9, y = 0.75; return [slab('m', [x, Math.min(3.1, x + m), y, Math.min(4.9, y + m)], q.fits ? 'k' : 'v', { alpha: 2 }), rim('c', [x, x + S, y, y + S], 'ink', { w: 4 }), tag('t', x + S / 2, y - 0.28, 'the chip, 1 MB', { col: 'ink', size: 14 }), tag('u', x + Math.max(S, m) + 0.15, y + 0.3, 'the model', { col: q.fits ? 'k' : 'v', size: 15, align: 'left' })]; },
      rows: s => { const q = c12(s); return [['Size of the model', `<b>${n2(q.mb)} MB</b>`], ['Does it fit?', q.fits ? 'yes' : 'no']]; },
      more: 'Writing weights with fewer bits is <b>quantisation</b>. You can also leave out weights close to zero (<b>pruning</b>), or let a small model learn from a large one (<b>distillation</b>). Such chips often have no operating system at all. The program owns the whole machine, as in the lesson with the tiny processor. The field is called <b>TinyML</b>.',
      controls: [{ key: 'params12', label: 'Million weights', min: 0.1, max: 4, step: 0.1 }, { type: 'choice', key: 'bits12', label: 'Bits for each weight', options: [['32', '32'], ['16', '16'], ['8', '8'], ['4', '4']] }],
      try: { say: 'fit all two million weights on the chip.', show: { params12: 2, bits12: '4' }, ok: s => { const q = c12(s); return q.n >= 1.99 && q.fits; }, won: 'From 8 MB to 1 MB. You began this chapter with single bits, and now they decide what is possible.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Your own compiler</h2><p>Type a sum with numbers, brackets, + − * / and <b>x</b>. Your compiler cuts it, builds the tree and writes the steps, while you type. Make a mistake on purpose and read what it says.</p><label>Your line <input id="line16" type="text" value="(x + 2) * 3 - 8 / 4" maxlength="40" spellcheck="false" autocomplete="off" style="display:block;width:100%;font:500 20px 'DM Mono',monospace;height:48px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:inherit;padding:0 14px;margin-top:6px"></label><label>x <input type="range" id="x16" min="-10" max="10" step="1" value="4"> <output id="xsay16"></output></label><div class="pick"><span>Tidy up first</span><div id="fold16"><button data-k="0">No</button><button data-k="1">Yes</button></div></div><div class="row pair"><span>Result</span><span class="n" id="out16"></span></div><div class="row pair"><span>Steps</span><span class="n" id="count16"></span></div><p id="oops16" aria-live="polite"></p></div>
      <div><canvas id="tree16" style="aspect-ratio:1.45;background:var(--card);border:1px solid var(--line)" role="img" aria-label="The tree of your line"></canvas><p id="code16" style="font:15px/1.7 'DM Mono',monospace;margin-top:12px"></p></div></div>`,
    mount() {
      const E = easel($('tree16')); let fold = 0, tree = null;
      const draw = () => { const [w, h] = E.begin(); if (!w) return; if (!tree) { E.text('No tree yet.', w / 2, h / 2, E.hue('soft'), 'center'); return; } const L = Chip.layout(tree), sx = Math.min(74, (w - 50) / Math.max(1, L.wide - 1)), sy = Math.min(70, (h - 60) / Math.max(1, L.deep)), at = n => [w / 2 + (n.x - (L.wide - 1) / 2) * sx, 30 + n.d * sy], r = Math.max(10, Math.min(19, sx * 0.45, sy * 0.42)); L.N.forEach(n => (n.kids || []).forEach(c => E.line([at(n), at(c)], E.hue('soft'), 2.5))); L.N.forEach(n => { const p = at(n); E.dot(p, r, E.hue(n.op ? 'k' : 'q')); E.c.font = `600 ${n.text.length > 3 ? 11 : 15}px "Hanken Grotesk",sans-serif`; E.text(n.text.replace('*', '×').replace('-', '−'), p[0], p[1] + 1, E.hue('card'), 'center'); }); };
      const tell = () => { const x = +$('x16').value; $('xsay16').textContent = n2(x); [...$('fold16').children].forEach((b, i) => b.setAttribute('aria-pressed', i === fold)); tree = null; $('code16').textContent = ''; $('count16').textContent = '0'; $('out16').textContent = 'none yet'; try { tree = Chip.tree(Chip.pieces($('line16').value)); if (fold) tree = Chip.fold(tree); const S = Chip.steps(tree); $('count16').textContent = S.length; $('code16').innerHTML = S.map(([a, b]) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:1px 9px;border-radius:8px;border:1px solid var(--line)">${a === 'push' || a === 'load' ? `${a} ${esc(typeof b === 'number' ? n2(b) : b)}` : a}</span>`).join(''); const v = Chip.exec(S, { x }).out; $('out16').innerHTML = `<b>${Math.abs(v) >= 1e9 ? v.toExponential(3) : n2(v, 4)}</b>`; $('oops16').textContent = 'It works. Change something!'; } catch (e) { $('oops16').textContent = e.message; } draw(); };
      $('line16').oninput = tell; $('x16').oninput = tell; $('fold16').onclick = e => { const b = e.target.closest('button'); if (b) { fold = +b.dataset.k; tell(); } };
      tell(); return () => { if ($('tree16')) draw(); };
    } },
  builder: {
    inputs: { a: { name: 'a', cls: 'q', about: 'Four numbers in one wide register.', get: s => s.av }, b: { name: 'b', cls: 'k', about: 'Four more numbers.', get: s => s.bv }, c: { name: 'c', cls: 'v', about: 'Four running sums.', get: s => s.cv } },
    vary: ['av', 'bv', 'cv'], blocks: ['entries', 'add', 'sum', 'sub', 'relu'],
    tasks: [
      { name: 'Multiply and add', say: 'Multiply a and b number by number, and add c. All four places at once.', goal: s => s.av.map((v, i) => v * s.bv[i] + s.cv[i]), recipe: { m: ['entries', 'a', 'b'], p: ['add', 'm', 'c'], o: ['out', 'p'] }, remove: ['p'], done: 'Chips have one command for this, FMA. It is the work horse of every neural network.' },
      { name: 'Dot product', say: 'Multiply number by number, then add up the four places.', goal: s => V.dot(s.av, s.bv), recipe: { m: ['entries', 'a', 'b'], p: ['sum', 'm'], o: ['out', 'p'] }, remove: ['m', 'p'], done: 'Adding up across the register is the awkward part, so it is done only once at the end.' },
      { name: 'No if, please', say: 'Subtract c from a, and turn everything below zero into zero.', goal: s => s.av.map((v, i) => Math.max(0, v - s.cv[i])), recipe: { m: ['sub', 'a', 'c'], p: ['relu', 'm'], o: ['out', 'p'] }, remove: ['p'], done: 'Four decisions without a single jump, so there is nothing to guess.' },
    ] },
  code: s => `import ast, dis, numpy as np, time

# 1. the tree and the steps that Python makes of your line
line = "${g1(s).t}"
print(ast.dump(ast.parse(line, mode="eval").body))
dis.dis(compile(line, "", "eval"))
print(line, "=", eval(line, {"y": ${whole(s.y1, 0, 9)}}))

# 2. a word and a number
try:
    print("3" + 5)
except TypeError as e:
    print("Python says:", e)

# 3. a circle that counting cannot clean up
import gc, weakref
class Thing: pass
a, b = Thing(), Thing()
a.friend, b.friend = b, a
watch = weakref.ref(a)
gc.disable()
del a, b
print("still there:", watch() is not None)
gc.collect()
print("after the walk:", watch() is not None)
gc.enable()

# 4. one by one, or with wide commands
x = np.random.default_rng(0).random(300_000)
t = time.perf_counter(); slow = sum(v * v for v in x); one = time.perf_counter() - t
t = time.perf_counter(); fast = x @ x; two = time.perf_counter() - t
print("the same:", np.isclose(slow, fast), " faster:", one > two)

# 5. tables in four tiles
A = np.array(${py(A11)})
B = np.array(${py(B11)})
C = sum(np.outer(A[:, k], B[k]) for k in range(4))
print("same as A @ B:", np.array_equal(C, A @ B))

# 6. does it fit on the chip?
print("%.2f MB" % (${n2(c12(s).n)} * ${c12(s).b} / 8))`,
  about: '<p>The topics follow the original: lexing, parsing, tidying up, interpreters, compilers and JIT, types, stack and heap, cleaning up memory, ownership in Rust, NEON, AVX, AMX and SME, RISC-V and TinyML. The tree of your line, the pile, the three helpers, the recipe, the plates, the circle of rubbish, the lent book, the tiles and your own compiler are additions.</p>',
});
}
