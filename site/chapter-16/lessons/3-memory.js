{
// Step 1: if one register access took a second. Times in nanoseconds.
const FAR1 = [['Register', 0.3, 'in your hand', '1 second'], ['L1 cache', 1, 'on your desk', '3 seconds'], ['L2 cache', 4, 'on the shelf', '13 seconds'], ['L3 cache', 10, 'in the next room', '33 seconds'], ['Main memory', 80, 'in the shop downstairs', '4 minutes'], ['SSD', 50000, 'by parcel', 'nearly 2 days'], ['Hard disk', 8e6, 'by ship around the world', '10 months']], at1 = s => whole(s.level1, 0, 6), real1 = t => (t < 1000 ? `${n2(t)} nanoseconds` : t < 1e6 ? `${t / 1000} microseconds` : `${t / 1e6} milliseconds`);
// Step 2: read a table of 8 by 8. Memory gives eight neighbours at a time, and four such strips fit on the desk.
const ORDER2 = { row: Sig.make(64, i => i), col: Sig.make(64, i => (i % 8) * 8 + Math.floor(i / 8)) }, SEEN2 = Object.fromEntries(Object.entries(ORDER2).map(([k, L]) => [k, Chip.cache(L, { ways: 4, size: 8 })])), w2 = s => { const k = s.order2 === 'row' ? 'row' : 'col', t = whole(s.read2, 0, 64), L = SEEN2[k].slice(0, t); return { t, L, miss: L.filter(v => !v.hit).length, here: L.at(-1)?.sets[0] || [] }; };
// Step 3: eight places, arranged in sets.
const ASK3 = [0, 8, 0, 8, 3, 11, 3, 11, 0, 8, 3, 11], c3 = s => { const ways = [1, 2, 8].includes(+s.ways3) ? +s.ways3 : 1, t = whole(s.ask3, 0, 12), L = Chip.cache(ASK3, { sets: 8 / ways, ways }).slice(0, t); return { ways, t, L, hit: L.filter(v => v.hit).length, now: L.at(-1)?.sets || Sig.make(8 / ways, () => []) }; };
// Step 4: what the two cores did, one letter each.
const DO4 = { a: 'r1', b: 'w1', c: 'r2', d: 'w2' }, WORD4 = { M: 'mine, and new', E: 'only I have it', S: 'we both have it', I: 'not valid' }, c4 = s => Chip.cores(s.acts4.split('').filter(c => DO4[c]).map(c => DO4[c]));
// Step 5: two programs with four pages each, and eight frames of real memory.
const MAPS5 = { a: [2, 5, 0, 7], b: [6, 1, 4, 3] }, p5 = s => { const k = s.prog5 === 'b' ? 'b' : 'a', v = whole(s.addr5, 0, 16383), page = Math.floor(v / 4096), off = v % 4096, frame = MAPS5[k][page]; return { k, v, page, off, frame, real: frame * 4096 + off }; }, hex5 = v => '0x' + v.toString(16).toUpperCase().padStart(4, '0');
const LIST6 = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], RULE6 = { rest: 'Unused for longest', old: 'Came first', best: 'Knows the future' }, p6 = s => { const k = RULE6[s.rule6] ? s.rule6 : 'rest', n = whole(s.frames6, 2, 5), bad = f => Chip.pages(LIST6, f, k).filter(v => !v.hit).length; return { k, n, L: Chip.pages(LIST6, n, k), miss: bad(n), less: n > 1 ? bad(n - 1) : 12 }; };
// Step 7: one access in 10^k goes to the disk.
const speed7 = k => 80 / (80 + 50000 / 10 ** k), f7 = s => { const k = within(s.rare7, 1, 7); return { k, v: speed7(k) }; };
// Step 8: what the processor does while a disk sends six blocks, one every ten ticks. a: asks, c: copies, s: switches, w: does useful work.
const DAY8 = { ask: 'aaaaaaaacc'.repeat(6), call: 'wwwwwwwscc'.repeat(6), dma: 's' + 'w'.repeat(58) + 's' }, LOOK8 = { a: ['asks "ready yet?"', 'v'], c: ['copies', 'k'], s: ['gets ready', 'ink'], w: ['useful work', 'q'] }, d8 = s => { const t = DAY8[s.way8] || DAY8.ask, runs = []; t.split('').forEach((c, i) => { if (runs.at(-1)?.c === c) runs.at(-1).n++; else runs.push({ c, i, n: 1 }); }); return { t, runs, use: t.split('w').length - 1 }; };
// Step 9: 2 GB over a bridge with 32 GB per second, then rounds of work of 12 milliseconds each.
const b9 = s => { const n = whole(s.rounds9, 1, 60), move = 62.5, work = 12 * n; return { n, move, work, share: move / (move + work) }; };

Kit.add({
  id: 'memory', tab: 'Memory', title: 'Where do the numbers live?',
  intro: 'A processor can add two numbers in a flash. But where are they? If they are on the other side of the board, it waits, and waits. Most slow programs are slow for this one reason. So let us look at the way the numbers have to travel.',
  state: { level1: 0, order2: 'col', read2: 20, ways3: '1', ask3: 6, acts4: '', prog5: 'a', addr5: 4660, rule6: 'rest', frames6: 3, rare7: 3, way8: 'ask', rounds9: 3, miss: 0.05, near: 1, far: 80, frame: 5, size: 4096, off: 564 },
  steps: [
    { name: 'How far is it?', title: 'If one tick were one second', ...DESK,
      text: 'The fastest places are inside the processor, but they are tiny. The large ones are far away. The true times are too short to feel, so let us <b>stretch</b> them: a number in a register takes <b>one second</b>. How long do you wait for the others?',
      draw: s => { const k = at1(s), L = t => Math.max(0.12, Math.log10(t / 0.3) / 7.6 * 3.9 + 0.1); return FAR1.flatMap(([t, ns], i) => [slab('b' + i, [-1.1, -1.1 + L(ns), 4.18 - 0.55 * i, 4.5 - 0.55 * i], i === k ? 'k' : 'q', { alpha: i === k ? 3.2 : 1.6 }), tag('n' + i, -1.25, 4.34 - 0.55 * i, t, { align: 'right', size: 14, col: i === k ? 'ink' : 'soft' })]).concat(tag('x', -1.1, 0.42, 'twice as long a bar', { align: 'left', size: 12 }), tag('x2', -1.1, 0.06, 'is far more than twice the time', { align: 'left', size: 12 })); },
      rows: s => { const q = FAR1[at1(s)]; return [['You wait', `<b>${q[3]}</b>`], ['Like something', q[2]], ['Really', real1(q[1])]]; },
      more: 'The sizes go the other way. Registers hold a few hundred bytes, L1 about 32 to 64 KB, L2 up to a few MB, L3 some tens of MB, main memory many GB, a disk TB. This is the <b>memory hierarchy</b>. It works because programs use the <b>same</b> things again and again, and things that lie <b>side by side</b>.',
      controls: [{ key: 'level1', label: 'Place', min: 0, max: 6, step: 1, show: x => FAR1[whole(x, 0, 6)][0] }],
      try: { say: 'find the place for which you would wait about two days.', show: { level1: 5 }, ok: s => at1(s) === 5, won: 'And that is the fast kind of disk.' } },
    { name: 'Along the rows', title: 'The same work, eight times as many trips', mode: 'grid',
      text: 'Add up all 64 numbers of a table. Memory never brings one number. It brings a <b>strip of eight neighbours</b>. Four strips fit on the desk. Pink means: a trip to memory. Blue: it was already here. Read <b>down the columns</b>, then <b>along the rows</b>. The sum is the same. And the trips?',
      table: s => { const q = w2(s), seen = new Map(q.L.map(v => [v.a, v.hit])), last = q.L.at(-1)?.a; return { w: 8, h: 8, items: Sig.make(64, a => cell('c' + a, a % 8, Math.floor(a / 8), a, { tone: seen.has(a) ? (seen.get(a) ? 'q' : 'v') : undefined, ring: a === last, dim: !q.here.includes(Math.floor(a / 8)) })) }; },
      rows: s => { const q = w2(s); return [['Trips to memory', q.miss, { max: 64, col: 'v' }], ['Already here', q.t - q.miss, { max: 64, col: 'q' }]]; }, worked: 'Bright numbers are on the desk now, pale ones are not.',
      more: 'A strip is called a <b>cache line</b>, usually 64 bytes. A trip that was needed is a <b>miss</b>, the other case is a <b>hit</b>. In NumPy and C the rows lie side by side in memory, in Fortran the columns. For large tables the wrong order can easily make a program several times slower.',
      controls: [{ type: 'choice', key: 'order2', label: 'Read', options: [['col', 'Down the columns'], ['row', 'Along the rows']] }, { key: 'read2', label: 'Numbers read', min: 0, max: 64, step: 1 }], sweep: { key: 'read2', path: [0, 64], ms: 8000, whole: true },
      try: { say: 'read all 64 numbers with only 8 trips.', show: { order2: 'row', read2: 64 }, ok: s => { const q = w2(s); return q.t === 64 && q.miss === 8; }, won: 'Seven of eight numbers were a present from their neighbour.' } },
    { name: 'The coat hooks', title: 'Where may it hang?', mode: 'grid',
      text: 'The cache has eight hooks. To find things fast, every number has a <b>fixed</b> hook: number 8 hangs where number 0 hangs. So 0 and 8 throw each other out, again and again, while six hooks stay <b>empty</b>. Give every number a <b>choice of two</b> hooks and see what happens.',
      table: s => { const q = c3(s), n = 8 / q.ways, now = q.L.at(-1); const wide = q.ways === 8 ? 1 : 8 / n; return { w: 12, h: 5.6, items: [note('t', 0, 0, 'the program asks for', { w: 12 }), ...ASK3.map((a, i) => cell('a' + i, i, 0.95, a, { w: 0.94, h: 0.94, tone: i < q.t ? (q.L[i].hit ? 'q' : 'v') : undefined, ring: i === q.t - 1, dim: i >= q.t })), note('u', 0, 2.4, 'the eight hooks', { w: 12 }), ...Sig.make(8, i => { const set = Math.floor(i / q.ways), v = q.now[set][i % q.ways]; return cell('h' + i, 0.3 + 1.35 * i + (q.ways === 2 ? 0.2 * (set - 1.5) : 0), 3.5, v ?? '', { w: 1.2, h: 1.4, tone: v === undefined ? undefined : 'k', ring: now && now.a % n === set && v === now.a }); })] }; },
      rows: s => { const q = c3(s); return [['Found at once', `<b>${q.hit}</b> of ${q.t}`], ['Hooks to look at each time', q.ways, { max: 8, col: 'v' }]]; },
      more: 'One fixed hook: <b>direct mapped</b>. Any hook: <b>fully associative</b>, but then you have to look at all of them every time, which costs power. Real chips take the middle way and let a number choose between 4, 8 or a few more places. The one that was not used for longest has to go.',
      controls: [{ type: 'choice', key: 'ways3', label: 'Every number may choose between', options: [['1', '1 hook'], ['2', '2 hooks'], ['8', 'all 8']] }, { key: 'ask3', label: 'Questions so far', min: 0, max: 12, step: 1 }], sweep: { key: 'ask3', path: [0, 12], ms: 6000, whole: true },
      try: { say: 'find 8 of the 12 at once, and look at only two hooks each time.', show: { ways3: '2', ask3: 12 }, ok: s => { const q = c3(s); return q.ways === 2 && q.hit === 8; }, won: 'As good as a free choice, for a quarter of the looking.' } },
    { name: 'Two copies', title: 'Who has the right number?', mode: 'grid', hint: 'Use the buttons below.',
      text: 'Two cores, each with its own cache. Both read the same number, so there are <b>two copies</b>. Now core 1 writes a new one. The copy of core 2 is <b>wrong</b>, and it must never use it. So the chips send each other short notes: "<b>forget yours!</b>" Let them read and write.',
      table: s => { const q = c4(s); return { w: 9, h: 5, items: [...[['Core 1', q.c[0], 0], ['Core 2', q.c[1], 6]].flatMap(([t, c, x], i) => [note('t' + i, x, 0.1, t, { w: 3 }), cell('v' + i, x + 0.5, 1, c.st === 'I' ? '–' : c.v, { w: 2, h: 1.5, tone: { M: 'k', E: 'q', S: 'q' }[c.st], dim: c.st === 'I' }), note('s' + i, x, 2.7, WORD4[c.st], { w: 3, tone: c.st === 'M' ? 'k' : undefined })]), note('m', 3, 2.4, 'main memory', { w: 3 }), cell('r', 3.5, 3.3, q.ram, { w: 2, h: 1.5, tone: q.ram === q.n ? undefined : 'v' })] }; },
      rows: s => { const q = c4(s); return [['Newest number', `<b>${q.n}</b>`], ['Main memory', q.ram === q.n ? 'has it' : 'has an old one'], ['Notes sent', q.talk]]; },
      more: 'The four states are called <b>M</b>odified, <b>E</b>xclusive, <b>S</b>hared and <b>I</b>nvalid, so the rule is known as <b>MESI</b>. Two cores that write to the same place all the time keep sending notes, and both become slow. This happens even if they use <i>different</i> numbers in the same strip.',
      controls: [...Object.entries({ a: 'Core 1 reads', b: 'Core 1 writes', c: 'Core 2 reads', d: 'Core 2 writes' }).map(([k, t]) => ({ type: 'button', label: t, run: s => ({ acts4: (s.acts4 + k).slice(-60) }) })), { type: 'button', label: 'Start again', run: () => ({ acts4: '' }) }],
      try: { say: 'let core 1 write, and then bring the new number to both cores.', show: { acts4: 'abc' }, ok: s => { const q = c4(s); return q.c.every(c => c.st === 'S') && q.n > 0; }, won: 'The moment core 2 asked, the new number went to main memory as well.' } },
    { name: 'An address of your own', title: 'Every program thinks it is alone', ...DESK,
      text: 'Two programs both use address <b>0x1234</b>, and nothing goes wrong. The addresses are <b>not real</b>. Memory is cut into <b>pages</b> of 4,096 bytes, and a list for each program says in which real <b>frame</b> a page lies. Switch the program and watch the same address land somewhere else.',
      draw: s => { const q = p5(s), y = i => 4.15 - 0.95 * i, z = i => 4.35 - 0.52 * i, own = f => (MAPS5.a.includes(f) ? 'q' : 'k'); return [tag('l', -2.1, 4.85, 'pages of the program', { size: 14 }), tag('r', 2.1, 4.85, 'real memory', { size: 14 }), ...Sig.make(4, i => slab('p' + i, [-2.9, -1.3, y(i) - 0.38, y(i) + 0.38], q.k === 'a' ? 'q' : 'k', { alpha: i === q.page ? 3.4 : 1.3 })), ...Sig.make(4, i => tag('pt' + i, -3.05, y(i), String(i), { align: 'right', size: 14 })), ...Sig.make(8, i => slab('f' + i, [1.3, 2.9, z(i) - 0.22, z(i) + 0.22], own(i), { alpha: i === q.frame ? 3.4 : 0.9 })), ...Sig.make(8, i => tag('ft' + i, 3.02, z(i), String(i), { align: 'left', size: 14 })), ...MAPS5[q.k].map((f, i) => arrow('a' + i, [-1.25, y(i)], [1.25, z(f)], i === q.page ? 'ink' : 'soft', '', { w: i === q.page ? 4 : 1.6, alpha: i === q.page ? 1 : 0.5 })), dots('d', [[-2.9 + 1.6 * q.off / 4096, y(q.page)]], 'ink', { size: 6 }), dots('e', [[1.3 + 1.6 * q.off / 4096, z(q.frame)]], 'ink', { size: 6 })]; },
      rows: s => { const q = p5(s); return [['The program says', `<b>${hex5(q.v)}</b>`], ['That is', `page ${q.page}, byte ${q.off}`], ['Really it is', `${hex5(q.real)}, in frame ${q.frame}`]]; },
      more: 'This is <b>virtual memory</b>. The list is the <b>page table</b>. It lies in memory itself, so the chip keeps the last answers in a small fast store, the <b>TLB</b>. A program can only reach pages on its own list. So a crash in one program cannot damage another, and it cannot read its passwords.',
      controls: [{ type: 'choice', key: 'prog5', label: 'Program', options: [['a', 'Blue'], ['b', 'Orange']] }, { key: 'addr5', label: 'Address', min: 0, max: 16383, step: 1, show: x => hex5(whole(x, 0, 16383)) }], sweep: { key: 'addr5', path: [0, 9000], ms: 5000, whole: true },
      try: { say: 'find an address that really lies in frame 7.', show: { prog5: 'a', addr5: 13000 }, ok: s => p5(s).frame === 7, won: 'Only the blue program can get there. For the orange one, frame 7 does not exist.' } },
    { name: 'Who has to go?', title: 'When the desk is full', mode: 'grid',
      text: 'A program needs the pages in the top row, one after the other. If a page is not in memory, it must come from the <b>disk</b>, and that takes ages. If memory is full, somebody has to <b>go</b>. But who? And now a riddle: can <b>more</b> memory make it <b>slower</b>?',
      table: s => { const q = p6(s); return { w: 13.4, h: 1.5 + 1.08 * 5 + 1, items: [note('n', 0, 0.05, 'asks', { w: 1.3 }), ...LIST6.map((p, i) => cell('p' + i, 1.4 + i, 0.05, p, { w: 0.94, h: 0.94 })), ...Sig.make(q.n, f => note('r' + f, 0, 1.5 + 1.08 * f, String(f + 1), { w: 1.3 })), ...q.L.flatMap((v, i) => v.F.map((p, f) => cell(`f${i}-${f}`, 1.4 + i, 1.5 + 1.08 * f, p ?? '', { w: 0.94, h: 0.98, tone: f === v.k ? (v.hit ? 'q' : 'v') : undefined, dim: p === null })))] }; },
      rows: s => { const q = p6(s); return [['Trips to the disk', q.miss, { max: 12, col: 'v' }], ['With one place less', q.less, { max: 12, col: 'soft' }]]; }, worked: 'Pink: came from the disk. Blue: was already there.',
      more: 'A missing page is a <b>page fault</b>. "Unused for longest" is <b>LRU</b>, "came first" is <b>FIFO</b>. The best rule would need to know the future, so it only serves as a ruler for the others. The surprise with FIFO is called <b>Bélády\'s anomaly</b>. With LRU it cannot happen.',
      controls: [{ type: 'choice', key: 'rule6', label: 'Throw out the page that', options: [['rest', 'was unused for longest'], ['old', 'came first'], ['best', 'is not needed for longest']] }, { key: 'frames6', label: 'Places in memory', min: 2, max: 5, step: 1 }],
      try: { say: 'find the case in which one more place leads to more trips.', show: { rule6: 'old', frames6: 4 }, ok: s => { const q = p6(s); return q.n > 2 && q.miss > q.less; }, won: 'Ten trips with four places, nine with three. More is not always better.' } },
    { name: 'One in a thousand', title: 'Rare is not rare enough', ...DESK,
      text: 'Suppose only <b>one of 1,000</b> reads has to go to the disk. That sounds harmless. But a trip to the disk takes about 600 times as long as one to memory. So this single one costs <b>more than half</b> as much as the 999 others together. How rare must it be?',
      draw: s => { const q = f7(s), P = [-2.5, 2.9, 1, 3.2]; return [zero('z', P), path('o', [inPane(P, 0, 1), inPane(P, 1, 1)], 'soft', { w: 1.4, dash: [5, 6] }), graphOf('g', speed7, 1, 7, P, 'q'), dots('d', [inPane(P, (q.k - 1) / 6, q.v)], 'k', { size: 11, grab: 'rare7' }), tag('y', -2.5, 4.55, 'full speed', { size: 13, align: 'left' }), ...[1, 3, 5, 7].map(k => tag('x' + k, inPane(P, (k - 1) / 6, 0)[0], 0.65, '1 in ' + ['10', '1,000', '100,000', '10 million'][(k - 1) / 2], { size: 11 }))]; },
      drag: (s, key, p) => ({ rare7: +within(1 + 6 * (p[0] + 2.5) / 5.4, 1, 7).toFixed(2) }),
      rows: s => { const q = f7(s); return [['Goes to the disk', `1 in ${Math.round(10 ** q.k).toLocaleString('en')}`], ['Speed', 100 * q.v, { max: 100, col: 'q' }]]; }, worked: 'In percent of the speed without any trips. Memory 80 nanoseconds, SSD 50 microseconds.',
      more: 'If memory is much too small, the computer does almost nothing but fetch pages and throw them out. This is called <b>thrashing</b>. You know it: everything hangs, and the disk is busy. It is also why a training run needs enough memory for the model, its helper numbers and the batch.',
      controls: [{ key: 'rare7', label: 'How rare', min: 1, max: 7, step: 0.1, show: x => '1 in ' + Math.round(10 ** x).toLocaleString('en') }],
      try: { say: 'make it so rare that you keep more than 90 percent of the speed.', show: { rare7: 4 }, ok: s => f7(s).v > 0.9, won: 'You need fewer than one in about 5,600.' } },
    { name: 'Do not stare at the kettle', title: 'How to wait for a slow thing', ...DESK,
      text: 'A disk sends six blocks, one every ten ticks. The processor can <b>ask</b> all the time: "ready yet?" It can work and let the disk <b>ring a bell</b>. Or it hires a <b>helper</b> that carries all six blocks into memory and rings only once at the end.',
      draw: s => { const q = d8(s), w = 5.9 / 60, X = i => -2.95 + w * i; return [tag('a', -2.95, 3.95, 'processor', { align: 'left', size: 14 }), ...Object.entries(LOOK8).map(([c, [, col]]) => { const r = q.runs.filter(r => r.c === c); return r.map((r, i) => slab(c + i, [X(r.i) + 0.01, X(r.i + r.n) - 0.01, 2.95, 3.7], col, { alpha: 2.8 })); }).flat(), tag('b', -2.95, 2.45, s.way8 === 'dma' ? 'helper' : 'disk', { align: 'left', size: 14 }), ...Sig.make(6, i => slab('k' + i, [X(10 * i) + 0.04, X(10 * i + 10) - 0.04, 1.7, 2.2], 'soft', { alpha: 1.6 })), ...Object.values(LOOK8).flatMap(([t, c], i) => [slab('l' + i, [-2.9 + 3 * (i % 2), -2.7 + 3 * (i % 2), 0.95 - 0.45 * Math.floor(i / 2), 1.15 - 0.45 * Math.floor(i / 2)], c, { alpha: 2.8 }), tag('t' + i, -2.6 + 3 * (i % 2), 1.05 - 0.45 * Math.floor(i / 2), t, { align: 'left', size: 14 })])]; },
      rows: s => { const q = d8(s); return [['Useful work', 100 * q.use / 60, { max: 100, col: 'q' }]]; }, worked: 'In percent of all ticks.',
      more: 'Asking again and again is <b>polling</b>. The bell is an <b>interrupt</b>: the processor saves what it was doing, runs a short routine and goes on. The helper is <b>DMA</b>, direct memory access. When you send a batch to a graphics card, it travels this way.',
      controls: [{ type: 'choice', key: 'way8', label: 'How to wait', options: [['ask', 'Keep asking'], ['call', 'Ring a bell'], ['dma', 'Hire a helper']] }],
      try: { say: 'spend more than 90 percent of the time on useful work.', show: { way8: 'dma' }, ok: s => d8(s).use > 54, won: 'Start it, forget it, and get one call at the end.' } },
    { name: 'The narrow bridge', title: 'A fast card that waits for data', ...DESK, extra: true,
      text: 'A graphics card works at a tremendous speed. But the data must first cross a <b>bridge</b> from main memory. If the card works on them only once, it spends most of its time <b>waiting</b>. Let it do more rounds with the same data before it asks for new ones.',
      draw: s => { const q = b9(s), all = 62.5 + 12 * 60, w = 5.9 / all; return [tag('a', -2.95, 3.7, 'bridge', { col: 'v', align: 'left', size: 15 }), slab('m', [-2.95, -2.95 + w * q.move, 2.5, 3.4], 'v', { alpha: 3 }), ...Sig.make(60, i => slab('r' + i, [-2.95 + w * (q.move + 12 * i) + 0.008, -2.95 + w * (q.move + 12 * i + 12) - 0.008, 2.5, 3.4], 'k', { alpha: i < q.n ? 2.4 : 0.02 })), tag('b', -2.95 + w * q.move, 2.1, `${q.n} ${q.n === 1 ? 'round' : 'rounds'} of work`, { col: 'k', align: 'left', size: 15 })]; },
      rows: s => { const q = b9(s); return [['Time on the bridge', 100 * q.share, { max: 100, col: 'v' }]]; }, worked: 'In percent. Example: 2 GB over a bridge with 32 GB per second, 12 milliseconds for a round.',
      more: 'The bridge is called <b>PCIe</b>. Version 4 moves about 32 GB per second over its widest slot, version 5 twice as much. Smaller numbers help as well: 16 bits instead of 32 bring twice as many over the bridge in the same time.',
      controls: [{ key: 'rounds9', label: 'Rounds of work', min: 1, max: 60, step: 1 }], sweep: { key: 'rounds9', path: [1, 40], ms: 4000, whole: true },
      try: { say: 'push the time on the bridge below 10 percent.', show: { rounds9: 50 }, ok: s => b9(s).share < 0.1, won: 'Keep the data where the work is done.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>You are the memory</h2><p>Three books fit on your desk. Readers ask for one after the other. If a book is not there, you fetch it from the cellar and must <b>put one back</b>. Which one? Tap it. Try to run to the cellar as rarely as possible.</p><div class="row pair"><span>Next reader wants</span><span class="n" id="want16"></span></div><div class="row pair"><span>Trips to the cellar</span><span class="n" id="trips16"></span></div><div class="row pair"><span>Without choosing badly</span><span class="n" id="rules16"></span></div><p id="tell16" aria-live="polite"></p><p><button id="peek16" class="quiet">Look into the future</button> <button id="again16" class="solid">New readers</button></p></div>
      <div><p>Your desk</p><div class="doors" id="desk16" style="grid-template-columns:repeat(3,1fr)"></div><p>Readers</p><div class="cells" id="list16"></div></div></div>`,
    mount() {
      const B = 'ABCDE'; let seed = 5, list, at, F, trips, log, peek = false;
      const fresh = () => { const r = Stat.rng(seed); list = []; while (list.length < 20) { const p = Math.floor(5 * r() ** 1.3); if (p !== list.at(-1)) list.push(p); } at = 0; F = []; trips = 0; log = []; go(); };
      const go = () => { while (at < list.length) { const p = list[at]; if (F.includes(p)) log.push(true); else if (F.length < 3) { F.push(p); trips++; log.push(false); } else break; at++; } }, pick = k => { if (at >= list.length) return; F[k] = list[at]; trips++; log.push(false); at++; go(); tell(); }, count = k => Chip.pages(list, 3, k).filter(v => !v.hit).length;
      const tell = () => { const end = at >= list.length; $('want16').innerHTML = end ? 'nobody is left' : `<b>${B[list[at]]}</b>`; $('trips16').textContent = trips; $('rules16').textContent = end ? `best possible ${count('best')}, unused for longest ${count('rest')}` : 'you will see at the end'; $('tell16').textContent = end ? (trips === count('best') ? 'Nobody could do better!' : trips <= count('rest') ? 'As good as the usual rule, or better.' : 'The simple rule "unused for longest" beats you. Try again.') : `Book ${B[list[at]]} is in the cellar. Which book do you put back?`; $('desk16').innerHTML = [0, 1, 2].map(i => `<button data-k="${i}"${end ? ' disabled' : ''} aria-label="Put back book ${B[F[i]] || ''}" style="aspect-ratio:1.1">${B[F[i]] ?? ''}</button>`).join(''); $('list16').innerHTML = list.map((p, i) => `<i style="${i < at ? `background:var(--${log[i] ? 'q' : 'v'});color:var(--card)` : i === at ? 'border:2.5px solid var(--ink)' : ''}">${i <= at || peek ? B[p] : '?'}</i>`).join(''); $('peek16').textContent = peek ? 'Hide the future' : 'Look into the future'; };
      $('desk16').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.k); }; $('peek16').onclick = () => { peek = !peek; tell(); }; $('again16').onclick = () => { seed++; fresh(); tell(); };
      fresh(); tell();
    } },
  builder: {
    inputs: { m: { name: 'Misses', cls: 'v', about: 'The share of reads that have to go further.', get: s => s.miss }, f: { name: 'Far', cls: 'k', about: 'How long the far trip takes.', get: s => s.far }, n: { name: 'Near', cls: 'q', about: 'How long a look into the near place takes.', get: s => s.near }, p: { name: 'Frame', cls: 'q', about: 'The number of the real frame.', get: s => s.frame }, z: { name: 'Page size', cls: 'k', about: 'Bytes in one page.', get: s => s.size }, o: { name: 'Byte', cls: 'v', about: 'The place inside the page.', get: s => s.off } },
    vary: ['miss', 'far', 'near', 'frame', 'size', 'off'], blocks: ['times', 'add', 'divide', 'sub'],
    tasks: [
      { name: 'Average time', say: 'Every read looks near first. Add the far trip, multiplied by the share of misses.', goal: s => s.near + s.miss * s.far, recipe: { a: ['times', 'm', 'f'], b: ['add', 'n', 'a'], r: ['out', 'b'] }, remove: ['b'], done: 'Five misses in a hundred, and the average is five times as slow as a hit.' },
      { name: 'Real address', say: 'Multiply the frame by the page size, then add the byte.', goal: s => s.frame * s.size + s.off, recipe: { a: ['times', 'p', 'z'], b: ['add', 'a', 'o'], r: ['out', 'b'] }, remove: ['a'], done: 'This is what the chip works out for every single read.' },
      { name: 'How much slower?', say: 'Divide the average time by the near time.', goal: s => (s.near + s.miss * s.far) / s.near, recipe: { a: ['times', 'm', 'f'], b: ['add', 'a', 'n'], c: ['divide', 'b', 'n'], r: ['out', 'c'] }, remove: ['c'], done: 'If this is large, look for misses before you buy a faster chip.' },
    ] },
  code: s => `import numpy as np, time

# 1. along the rows or down the columns
A = np.ones((4096, 4096))
for name, walk in [("rows", lambda: [A[i].sum() for i in range(4096)]), ("columns", lambda: [A[:, j].sum() for j in range(4096)])]:
    t = time.perf_counter(); walk()
    print("%-8s %.1f ms" % (name, 1000 * (time.perf_counter() - t)))

# 2. a cache that forgets what was unused for longest
def misses(addresses, strips=4, size=8):
    desk, n = [], 0
    for a in addresses:
        line = a // size
        if line in desk: desk.remove(line)
        else:
            n += 1
            if len(desk) == strips: desk.pop(0)
        desk.append(line)
    return n
print("rows:", misses(range(64)), " columns:", misses([r * 8 + c for c in range(8) for r in range(8)]))

# 3. from the program's address to the real one
table = ${py(MAPS5[p5(s).k])}
address = ${p5(s).v}
page, byte = divmod(address, 4096)
print(hex(address), "->", hex(table[page] * 4096 + byte))

# 4. who has to go?
def faults(pages, places, rule):
    here, n = [], 0
    for p in pages:
        if p in here:
            if rule == "rest": here.remove(p); here.append(p)
        else:
            n += 1
            if len(here) == places: here.pop(0)
            here.append(p)
    return n
pages = ${py(LIST6)}
for rule in ("rest", "old"):
    print(rule, [faults(pages, k, rule) for k in (2, 3, 4, 5)])`,
  about: '<p>The topics follow the original: the memory hierarchy, cache lines, where a line may sit, two cores with copies, pages and frames, who has to go, polling, interrupts, DMA and the bus. The stretched times, the table you read in two ways, the coat hooks, the notes between the cores, the riddle with more memory and the game with the books are additions.</p>',
});
}
