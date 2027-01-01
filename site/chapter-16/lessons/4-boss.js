{
const JOBS1 = [['film', 9, 'q'], ['mail', 4, 'k'], ['photo', 2, 'v'], ['click', 1, 'ink']], RULES1 = { first: 'First come, first served', turns: 'Take turns', short: 'Shortest first' }, p1 = s => Chip.plan(JOBS1.map(j => [0, j[1]]), RULES1[s.rule1] ? s.rule1 : 'first');
// Step 2: eight programs, one millisecond lost at every change.
const q2 = s => { const q = whole(s.slice2, 1, 40); return { q, last: 7 * (q + 1), lost: 100 / (q + 1) }; };
const f3 = s => { const w = whole(s.weight3, 1, 4), t = whole(s.time3, 0, 40); return { w, t, ...Chip.fair([1, w, 1], t) }; };
// Step 4: from one state to the next. The story is kept as letters.
const PLACE4 = { new: ['new', [-2.55, 3.9]], ready: ['ready', [-1.5, 2.3]], run: ['running', [1.5, 2.3]], wait: ['waiting', [0, 0.75]], end: ['finished', [2.55, 3.9]] }, MOVE4 = { l: ['new', 'ready', 'Joins the line'], p: ['ready', 'run', 'Gets the processor'], t: ['run', 'ready', 'Its time is up'], f: ['run', 'wait', 'Needs a file'], h: ['wait', 'ready', 'The file is here'], e: ['run', 'end', 'Is done'] }, life4 = s => { let at = 'new'; for (const c of s.life4) if (MOVE4[c]?.[0] === at) at = MOVE4[c][1]; return at; };
const n5 = s => whole(s.forks5, 0, 5);
// Step 6: a thousand small questions to the kernel, so many per trip.
const b6 = s => { const k = whole(s.pack6, 1, 100), trips = Math.ceil(1000 / k); return { k, trips, time: trips * 1 + 1000 * 0.05 }; };
// Step 7: which names a file has: a is letter.txt, b is copy.txt.
const names7 = s => ['a', 'b'].filter(c => s.names7.includes(c));
// Step 8: saving a file is three writes. With a diary the plan is written down first.
const PLAN8 = { no: ['wait for the disk', 'write the data', 'still writing', 'write the card', 'still writing', 'write the name'], yes: ['write the plan into the diary', 'mark the plan as complete', 'write the data', 'write the card', 'write the name', 'cross out the plan'] }, d8 = s => { const k = s.diary8 === 'yes' ? 'yes' : 'no', t = whole(s.cut8, 0, 6); return { k, t, after: k === 'no' ? (t < 2 ? 'old' : t < 6 ? 'broken' : 'new') : t < 2 ? 'old' : 'new' }; }, AFTER8 = { old: 'the old version, whole', new: 'the new version, whole', broken: 'a damaged file' };
const perm9 = s => s.perm9.map(r => r.map(Chip.bit)), mode9 = P => P.map(r => 4 * r[0] + 2 * r[1] + r[2]).join('');
// Step 10: twelve parts of a letter. Each part has its own luck, and a resent part gets a new one.
const luck10 = (() => { const r = Stat.rng(8); return Sig.make(12, () => Sig.make(12, () => r())); })(), n10 = s => { const loss = within(s.loss10, 0, 50) / 100, tcp = s.post10 === 'tcp', tries = luck10.map(L => { const k = L.findIndex(v => v >= loss); return k < 0 ? 11 : k; }), got = tries.map(k => (tcp ? k + 1 : +(k === 0))), more = tcp ? Math.max(...tries) : 0; return { tcp, got, n: got.filter(v => v).length, time: 12 + (tcp ? 4 + 4 * more : 0), sent: tcp ? got.reduce((a, b) => a + b, 0) : 12 }; };
// Step 11: memory in GB. An app needs half a GB, a guest system one GB, the host one GB.
const h11 = s => { const n = whole(s.apps11, 1, 20), vm = s.house11 !== 'box', each = vm ? 1.5 : 0.5; return { n, vm, each, all: 1 + n * each }; };

Kit.add({
  id: 'boss', tab: 'The system', title: 'The one who shares everything out',
  intro: 'There are hundreds of programs running on your computer, but only a few cores. All want memory, files and the network. Somebody has to decide who gets what, and make sure that nobody steals from the neighbours. This somebody is the operating system.',
  state: { rule1: 'first', slice2: 30, weight3: 1, time3: 12, life4: '', forks5: 1, pack6: 1, names7: 'a', diary8: 'no', cut8: 3, perm9: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], post10: 'udp', loss10: 20, house11: 'vm', apps11: 4, slice: 9, change: 1, others: 7, weights: [1, 2, 1], mine: 2 },
  steps: [
    { name: 'Who goes first?', title: 'One desk, four customers', ...DESK,
      text: 'A film export needs 9 ticks, a mail 4, a photo 2, your mouse click 1. They arrive in this order, and there is only <b>one</b> processor. First come, first served sounds fair. But your click waits for the whole film! Try the other rules and look at the <b>average</b> wait.',
      draw: s => { const q = p1(s), w = 5.1 / 16, X = t => -2.15 + w * t, y = i => 4 - 0.85 * i; return [...JOBS1.flatMap(([t, , col], i) => [tag('n' + i, -2.3, y(i), t, { align: 'right', size: 15 }), path('l' + i, [[X(0), y(i)], [X(q.end[i]), y(i)]], 'soft', { w: 1.6, dash: [3, 6] })]), ...q.run.map((j, t) => slab('r' + t, [X(t) + 0.012, X(t + 1) - 0.012, y(j) - 0.27, y(j) + 0.27], JOBS1[j][2], { alpha: 3 })), segs('b', [[X(0), 0.8], [X(16), 0.8]], 'soft', { w: 1.5 }), ...[0, 4, 8, 12, 16].map(t => tag('t' + t, X(t), 0.5, String(t), { size: 13 }))]; },
      rows: s => { const q = p1(s); return [['Average wait', q.mean, { max: 9, col: 'v' }], ['The click is done after', `${q.end[3]} ${q.end[3] === 1 ? 'tick' : 'ticks'}`]]; },
      more: 'If a long job blocks all the short ones behind it, this is the <b>convoy effect</b>. "Shortest first" always gives the smallest average, and you can prove it. But in real life nobody knows beforehand how long a job will take. And if new short jobs keep coming, the film <b>never</b> gets its turn. That is called <b>starvation</b>.',
      controls: [{ type: 'choice', key: 'rule1', label: 'Rule', options: Object.entries(RULES1) }],
      try: { say: 'bring the average wait below 3 ticks.', show: { rule1: 'short' }, ok: s => p1(s).mean < 3, won: 'The film waits 7 ticks longer, and the three others save much more.' } },
    { name: 'A slice for everyone', title: 'How long may you stay?', ...DESK,
      text: 'So let everybody have the processor for a short <b>slice</b> of time, then it is the next one\'s turn. Each change costs something, here one millisecond (pink). <b>Long</b> slices: the last in the line waits for ages. <b>Short</b> slices: you spend your life changing. Find the middle.',
      draw: s => { const q = q2(s), w = 5.8 / 330, X = t => -2.9 + w * t; return [...Sig.make(8, i => [slab('a' + i, [X(i * (q.q + 1)), X(i * (q.q + 1) + q.q), 2.3, 3.3], i % 2 ? 'k' : 'q', { alpha: 2.4 }), slab('c' + i, [X(i * (q.q + 1) + q.q), X((i + 1) * (q.q + 1)), 2.1, 3.5], 'v', { alpha: 4 })]).flat(), tag('t', X(0), 3.85, 'one round with eight programs', { align: 'left', size: 15 }), arrow('e', [X(q.last), 1.3], [X(q.last), 2], 'ink', '', { w: 3 }), tag('f', Math.max(-1.6, Math.min(1.7, X(q.last))), 1, 'the last one starts here', { size: 14 })]; },
      rows: s => { const q = q2(s); return [['The last one waits', `<b>${q.last}</b> milliseconds`], ['Lost by changing', q.lost, { max: 50, col: 'v' }]]; }, worked: 'The loss is in percent of the time.',
      more: 'Taking turns is <b>round robin</b>, the slice is called a <b>quantum</b>, a change is a <b>context switch</b>. Real changes take microseconds, not milliseconds, so real slices can be a few milliseconds long. Some systems watch the programs: whoever gives the processor back early is probably talking to a person, and moves to the fast line.',
      controls: [{ key: 'slice2', label: 'Slice in milliseconds', min: 1, max: 40, step: 1 }],
      try: { say: 'nobody should wait longer than 90 milliseconds, and at most 10 percent may be lost.', show: { slice2: 10 }, ok: s => { const q = q2(s); return q.last <= 90 && q.lost <= 10; }, won: 'The window is small: 9, 10 or 11.' } },
    { name: 'The fair clock', title: 'The one who had the least goes next', ...DESK,
      text: 'Linux had a beautiful idea for this. Every program has its own <b>clock</b>, which runs only while it works. The one whose clock is <b>furthest behind</b> goes next. So all clocks stay close together. And if a program is more important, its clock simply runs <b>slower</b>.',
      draw: s => { const q = f3(s), P = [-2.4, 2.4, 0.9, 0.24], low = Math.min(...q.v), next = q.v.findIndex(v => v <= low + 1e-9); return [zero('z', P), ...q.v.map((v, i) => slab('b' + i, [-2.1 + 1.6 * i, -1.1 + 1.6 * i, 0.9, 0.92 + 0.24 * v], ['q', 'k', 'v'][i], { alpha: 2.8 })), ...['A', 'B', 'C'].map((t, i) => tag('n' + i, -1.6 + 1.6 * i, 0.55, t, { size: 17, col: i === next ? 'ink' : 'soft' })), dots('x', [[-1.6 + 1.6 * next, 1.25 + 0.24 * low]], 'ink', { size: 7 }), tag('y', 0, 4.6, 'their own clocks', { size: 14 })]; },
      rows: s => { const q = f3(s); return ['A', 'B', 'C'].map((t, i) => [`${t} got`, q.got[i], { max: 40, col: ['q', 'k', 'v'][i] }]); }, worked: 'In ticks. The dot above a bar shows who is next.',
      more: 'This was the <b>Completely Fair Scheduler</b>. To find the smallest clock quickly among thousands, it kept them in a sorted tree. Since 2023 Linux uses a relative of it, called <b>EEVDF</b>, which also looks at who needs an answer soon. The idea of the clocks stayed.',
      controls: [{ key: 'time3', label: 'Time', min: 0, max: 40, step: 1 }, { key: 'weight3', label: 'Importance of B', min: 1, max: 4, step: 1 }], sweep: { key: 'time3', path: [0, 40], ms: 6000, whole: true },
      try: { say: 'let B have half of all the time, for at least 20 ticks.', show: { weight3: 2, time3: 40 }, ok: s => { const q = f3(s); return q.w === 2 && q.t >= 20; }, won: 'A weight of 2 against 1 and 1. Nobody had to be forbidden anything.' } },
    { name: 'The life of a program', title: 'Running, waiting, ready', ...DESK, hint: 'Choose what happens next.',
      text: 'A program that is running is a <b>process</b>. Most of its life it does <b>not</b> run. Either it is <b>ready</b> and stands in line, or it <b>waits</b> for something slow, like a file. Waiting costs no processor time at all. Lead one through its life.',
      draw: s => { const at = life4(s), off = { t: [[0.68, 2.45], [-0.68, 2.45]], p: [[-0.68, 2.15], [0.68, 2.15]] }; return [...Object.entries(MOVE4).map(([k, [a, b]]) => { const [, p] = PLACE4[a], [, q] = PLACE4[b], u = V.scale(1 / V.len(V.sub(q, p)), V.sub(q, p)), c = off[k] || [V.add(p, V.scale(0.55, u)), V.sub(q, V.scale(0.55, u))]; return arrow('a' + k, ...c, a === at ? 'ink' : 'soft', '', { w: a === at ? 4 : 2, alpha: a === at ? 1 : 0.6 }); }), ...Object.entries(PLACE4).flatMap(([k, [t, p]]) => [slab('s' + k, [p[0] - 0.8, p[0] + 0.8, p[1] - 0.28, p[1] + 0.28], k === at ? 'k' : 'q', { alpha: k === at ? 4 : 1.2 }), tag('t' + k, ...p, t, { col: 'ink', size: 15 })])]; },
      rows: s => { const at = life4(s), n = c => s.life4.split(c).length - 1; return [['It is', `<b>${PLACE4[at][0]}</b>`], ['Interrupted', `${n('t')} times`], ['Waited for a file', `${n('f')} times`]]; },
      more: 'When the system takes the processor away, it stores everything the program had in its registers in a record, the <b>process control block</b>. Later it puts all of it back, and the program does not notice a thing. A <b>thread</b> is a lighter kind: several threads share the memory of one process.',
      controls: [{ type: 'choice', key: 'life4', label: 'What happens next?', now: () => '', options: Object.entries(MOVE4).map(([k, v]) => [k, v[2]]), run: (s, c) => (MOVE4[c]?.[0] === life4(s) ? { life4: (s.life4 + c).slice(-60) } : null) }, { type: 'button', label: 'A new program', run: () => ({ life4: '' }) }],
      try: { say: 'lead it to the end. On the way it should be interrupted once and wait for a file once.', show: { life4: 'lptpfhpe' }, ok: s => life4(s) === 'end' && s.life4.includes('t') && s.life4.includes('f'), won: 'After waiting it does not run at once. It goes back into the line.' } },
    { name: 'Copy yourself', title: 'How a program makes another one', mode: 'grid',
      text: 'On Linux and the Mac a program starts another one in a strange way: it makes a <b>copy of itself</b>. The command is called <b>fork</b>. From then on there are two, and <b>both</b> go on with the next line. So what happens with two forks in a row? And how many times does the last line print "hi"?',
      table: s => { const n = n5(s), all = 2 ** n; return { w: 9.6, h: 7.2, items: [...Sig.make(n, i => cell('f' + i, 0, 0.1 + 1.12 * i, 'fork()', { w: 3.2, h: 1, tone: 'q' })), cell('p', 0, 0.1 + 1.12 * n, 'print("hi")', { w: 3.2, h: 1, tone: 'k' }), ...Sig.make(all, i => cell('h' + i, 4 + 1.38 * (i % 4), 0.1 + 0.88 * Math.floor(i / 4), 'hi', { w: 1.25, h: 0.78, tone: i ? 'k' : 'q' }))] }; },
      rows: s => [['Processes at the end', 2 ** n5(s), { max: 32, col: 'k' }]], worked: 'The blue one is the first process, the others are its children and grandchildren.',
      more: 'To run a <i>different</i> program, the copy calls <b>exec</b>, which replaces it with the new one. The memory is not really copied at once. Parent and child share the pages until one of them writes. This is called <b>copy on write</b>.',
      controls: [{ key: 'forks5', label: 'Forks', min: 0, max: 5, step: 1 }], sweep: { key: 'forks5', path: [0, 5], ms: 5000, whole: true },
      try: { say: 'print "hi" exactly 16 times.', show: { forks5: 4 }, ok: s => n5(s) === 4, won: 'Every fork doubles. A program that forks for ever brings a computer down within moments.' } },
    { name: 'Ask at the counter', title: 'Programs may not touch the machine', ...DESK,
      text: 'Your program may not read the disk by itself. It has to ask the <b>kernel</b>, the heart of the system, which sits behind a <b>counter</b>. Every walk to the counter takes time. To read 1,000 small pieces you can walk 1,000 times, or hand over a <b>list</b>. How long should the list be?',
      draw: s => { const q = b6(s); return [slab('u', [-3.1, -0.15, 0.7, 4.5], 'q', { alpha: 0.7 }), slab('k', [0.15, 3.1, 0.7, 4.5], 'k', { alpha: 0.7 }), tag('tu', -1.6, 4.75, 'your program', { size: 15 }), tag('tk', 1.6, 4.75, 'the kernel', { size: 15 }), segs('w', [[0, 0.6], [0, 4.6]], 'ink', { w: 5 }), dots('p', Sig.make(q.k, i => [-2.75 + 0.2 * (i % 10), 4.1 - 0.2 * Math.floor(i / 10)]), 'q', { size: 4.5 }), arrow('a', [-0.9, 1.9], [0.95, 1.9], 'ink', '', { w: 4 }), arrow('b', [0.95, 1.3], [-0.9, 1.3], 'soft', '', { w: 4 }), tag('n', 1.65, 1.6, `${q.trips.toLocaleString('en')} ×`, { align: 'left', col: 'ink', size: 24 })]; },
      rows: s => { const q = b6(s); return [['Walks to the counter', q.trips.toLocaleString('en')], ['Time', q.time, { max: 1050, col: 'v' }]]; }, worked: 'In microseconds. Example: 1 for a walk, 0.05 for the work on each piece.',
      more: 'Such a question is a <b>system call</b>. The chip itself knows two modes, <b>user mode</b> and <b>kernel mode</b>, and only the kernel may touch the devices. Linux has a way to hand over whole lists, called <b>io_uring</b>. Another one, <b>eBPF</b>, lets you place a small, checked program <i>behind</i> the counter.',
      controls: [{ key: 'pack6', label: 'Questions on one list', min: 1, max: 100, step: 1 }],
      try: { say: 'get all 1,000 pieces with at most 20 walks.', show: { pack6: 50 }, ok: s => b6(s).trips <= 20, won: 'The work is the same. Only the walking is gone.' } },
    { name: 'A file and its names', title: 'What does "delete" delete?', ...DESK, hint: 'Use the buttons below.',
      text: 'The name of a file is not <b>in</b> the file. A folder is only a list of names, and each name points to a <b>card</b>. The card knows the size, the owner and where the data lie on the disk. So a file can have <b>two names</b>. And if you delete one of them?',
      draw: s => { const N = names7(s), n = N.length, on = n ? 1 : 0.2; return [...[['a', 'letter.txt', 3.6], ['b', 'copy.txt', 1.5]].flatMap(([k, t, y]) => { const has = N.includes(k); return [slab('n' + k, [-3.1, -1.5, y - 0.35, y + 0.35], 'q', { alpha: has ? 2 : 0.25 }), tag('t' + k, -2.3, y, has ? t : 'no name', { col: has ? 'ink' : 'soft', size: 15 }), arrow('l' + k, [-1.4, y], [-0.72, y > 2.5 ? 2.85 : 2.25], 'ink', '', { w: 3, alpha: has ? 1 : 0.03 })]; }), slab('c', [-0.7, 1, 1.75, 3.35], 'k', { alpha: 1.8 * on }), tag('c1', 0.15, 3, 'card 42', { col: 'ink', size: 15, alpha: on }), tag('c2', 0.15, 2.55, `names: ${n}`, { col: 'ink', size: 15, alpha: on }), tag('c3', 0.15, 2.1, 'size: 3', { col: 'ink', size: 15, alpha: on }), ...[3.7, 2.55, 1.4].flatMap((y, i) => [arrow('d' + i, [1, 2.55], [1.85, y], 'soft', '', { w: 2.4, alpha: on }), slab('b' + i, [1.95, 2.95, y - 0.38, y + 0.38], 'v', { alpha: 2 * on })]), tag('x', 2.45, 0.6, n ? 'the data' : 'free again', { size: 14 })]; },
      rows: s => { const n = names7(s).length; return [['Names', n], ['The data are', n ? '<b>still there</b>' : 'free to be written over']]; },
      more: 'The card is called an <b>inode</b>, a second name a <b>hard link</b>. Deleting takes away one name. Only when the last name is gone are the blocks given free. Even then the old data stay on the disk until something new is written there, which is why deleted photos can sometimes be rescued.',
      controls: [{ type: 'button', label: 'Add the name copy.txt', run: s => ({ names7: names7(s).length ? 'ab'.split('').filter(c => c === 'b' || names7(s).includes(c)).join('') : '' }) }, { type: 'button', label: 'Delete letter.txt', run: s => ({ names7: names7(s).filter(c => c !== 'a').join('') }) }, { type: 'button', label: 'Delete copy.txt', run: s => ({ names7: names7(s).filter(c => c !== 'b').join('') }) }, { type: 'button', label: 'A new letter.txt', run: () => ({ names7: 'a' }) }],
      try: { say: 'delete letter.txt without losing what is written in it.', show: { names7: 'b' }, ok: s => names7(s).join('') === 'b', won: 'The second name kept the card alive.' } },
    { name: 'Lights out', title: 'The power fails while you save', mode: 'grid',
      text: 'Saving is not <b>one</b> step. The data, the card and the name are written one after the other. If the power fails in between, you get a file that is half old and half new. The cure is a <b>diary</b>: write down first what you are going to do. Then somebody can finish it after the restart.',
      table: s => { const q = d8(s); return { w: 9, h: 7.5, items: [...PLAN8[q.k].map((t, i) => cell('s' + i, 0, 0.05 + i, t, { w: 9, h: 0.9, tone: i < q.t ? (q.k === 'yes' && (i < 2 || i === 5) ? 'q' : 'k') : undefined, dim: i >= q.t })), cell('r', 0, 6.5, 'after the restart: ' + AFTER8[q.after], { w: 9, h: 0.95, tone: q.after === 'broken' ? 'v' : 'q', ring: true })] }; },
      rows: s => { const q = d8(s); return [['Power fails after', `${q.t} of 6 moments`], ['You have', `<b>${AFTER8[q.after]}</b>`]]; },
      more: 'The diary is called a <b>journal</b>. If the plan in it is complete, the system carries it out again after the restart. If not, the plan is ignored, and nothing has happened yet. Either all or nothing. Databases do the same. Newer file systems never write over old data at all. They write a new copy and switch over at the end.',
      controls: [{ type: 'choice', key: 'diary8', label: 'Keep a diary', options: [['no', 'No'], ['yes', 'Yes']] }, { key: 'cut8', label: 'The power fails after moment', min: 0, max: 6, step: 1 }],
      try: { say: 'let the power fail after moment 4 and still have a whole file.', show: { diary8: 'yes', cut8: 4 }, ok: s => { const q = d8(s); return q.t === 4 && q.after !== 'broken'; }, won: 'The plan was complete, so the computer simply did it again.' } },
    { name: 'Who may read this?', title: 'Nine small switches', mode: 'grid', hint: 'Tap the switches.',
      text: 'Each file has nine switches. Three for the <b>owner</b>, three for the <b>group</b>, three for <b>everybody else</b>. Right now everybody may do everything, which is a bad idea for a diary. Each row makes one digit: read counts 4, write 2, run 1.',
      table: s => { const P = perm9(s); return { w: 9, h: 5.4, items: [...['read', 'write', 'run'].map((t, j) => note('c' + j, 2.2 + 1.7 * j, 0.1, t, { w: 1.6 })), ...['owner', 'group', 'others'].map((t, i) => note('r' + i, 0, 1.2 + 1.35 * i, t, { w: 2 })), ...P.flatMap((r, i) => r.map((v, j) => cell(`p${i}${j}`, 2.2 + 1.7 * j, 1.1 + 1.35 * i, v ? 'rwx'[j] : '–', { w: 1.6, h: 1.2, tone: v ? 'k' : undefined, tap: true, i, j, say: `${['Owner', 'Group', 'Others'][i]} ${v ? 'may' : 'may not'} ${['read', 'write', 'run'][j]}` }))), ...P.map((r, i) => cell('d' + i, 7.6, 1.1 + 1.35 * i, 4 * r[0] + 2 * r[1] + r[2], { w: 1.3, h: 1.2, tone: 'q' }))] }; },
      tap: (s, c) => ({ perm9: perm9(s).map((r, i) => r.map((v, j) => (i === c.i && j === c.j ? 1 - v : v))) }),
      rows: s => { const P = perm9(s); return [['Written as', `<b>${P.map(r => r.map((v, j) => (v ? 'rwx'[j] : '-')).join('')).join('')}</b>`], ['Command', `chmod ${mode9(P)} diary.txt`]]; },
      more: 'One user, called <b>root</b>, may ignore all this. So never run a program as root if it does not need it: if it is broken into, the thief is root too. Further walls are <b>sandboxes</b>, which limit what a program may ask the kernel, and mixing up the places in memory at every start, so that attackers cannot guess them.',
      try: { say: 'the owner may read and write, the group may only read, and others may do nothing.', show: { perm9: [[1, 1, 0], [1, 0, 0], [0, 0, 0]] }, ok: s => mode9(perm9(s)) === '640', won: 'chmod 640. You will meet this number again.' } },
    { name: 'Twelve postcards', title: 'Is everything there?', mode: 'grid',
      text: 'A long letter does not fit into one envelope, so the network sends twelve numbered <b>postcards</b>. Some get <b>lost</b> on the way. One kind of post does not care, and is fast. The other kind waits for a <b>receipt</b> for each card and sends the lost ones again. Which one do you want for a film call, which one for your bank?',
      table: s => { const q = n10(s); return { w: 9, h: 5.6, items: [note('t', 0, 0.05, 'what arrives', { w: 9 }), ...q.got.map((g, i) => cell('c' + i, 1.5 * (i % 6), 1 + 1.6 * Math.floor(i / 6), g ? i + 1 : 'lost', { w: 1.38, h: 1.45, tone: !g ? 'v' : g > 1 ? 'k' : 'q' })), cell('x', 0, 4.5, q.n === 12 ? 'the letter is complete' : `${12 - q.n} missing, and nobody notices`, { w: 9, h: 1, tone: q.n === 12 ? 'q' : 'v' })] }; },
      rows: s => { const q = n10(s); return [['Arrived', `<b>${q.n}</b> of 12`], ['Cards sent', q.sent], ['Time', q.time, { max: 60, col: 'v' }]]; }, worked: 'Orange cards had to be sent again. Time in ticks.',
      more: 'The careful post is <b>TCP</b>: first both sides say hello (three messages), then every card is counted and confirmed. The fast one is <b>UDP</b>. Below both is <b>IP</b>, which only knows addresses and passes cards on from router to router. Above them are the languages of programs, such as <b>HTTP</b> for web pages.',
      controls: [{ type: 'choice', key: 'post10', label: 'Kind of post', options: [['udp', 'Fast, no receipts'], ['tcp', 'With receipts']] }, { key: 'loss10', label: 'Lost on the way', min: 0, max: 50, step: 5, show: x => n2(x, 0) + '%' }],
      try: { say: 'get all twelve cards although at least 30 percent get lost.', show: { post10: 'tcp', loss10: 30 }, ok: s => n10(s).n === 12 && s.loss10 >= 30, won: 'It took longer, but the letter is whole.' } },
    { name: 'Houses or flats', title: 'A computer inside the computer', ...DESK,
      text: 'You want to run many apps on one machine, each in its own world. You can give every app a whole <b>house</b>, with its own operating system. That is safe but heavy. Or you give it a <b>flat</b>: all share one system, and the walls are made of rules. Move in more apps.',
      draw: s => { const q = h11(s), h = 3.4 / 32, x = i => -2.05 + 0.245 * i; return [slab('h', [-2.1, 2.9, 0.9, 0.9 + h * 2], 'ink', { alpha: 2 }), tag('th', -2.2, 0.9 + h, 'system', { align: 'right', size: 13 }), ...Sig.make(20, i => [slab('g' + i, [x(i), x(i) + 0.21, 1.25, 2.55], 'v', { alpha: q.vm && i < q.n ? 2.4 : 0.01 }), slab('a' + i, [x(i), x(i) + 0.21, q.vm ? 2.6 : 1.25, q.vm ? 3.25 : 1.9], 'q', { alpha: i < q.n ? 2.8 : 0.01 })]).flat(), ...(q.vm ? [tag('tg', -2.2, 1.9, 'own system', { align: 'right', size: 13 })] : []), tag('ta', -2.2, q.vm ? 2.92 : 1.57, 'apps', { align: 'right', size: 13 }), slab('m0', [-2.1, 2.9, 3.95, 4.3], 'soft', { alpha: 0.7 }), slab('m1', [-2.1, -2.1 + 5 * Math.min(1, q.all / 16), 3.95, 4.3], q.all > 16 ? 'v' : 'k', { alpha: 3 }), tag('tm', -2.2, 4.12, '16 GB', { align: 'right', size: 13 })]; },
      rows: s => { const q = h11(s); return [['Memory needed', `<b>${n2(q.all)}</b> of 16 GB`], ['To start one more', q.vm ? 'boot a whole system' : 'a moment']]; }, worked: 'Example: 1 GB for a system, half a GB for an app.',
      more: 'The house is a <b>virtual machine</b>. The flat is a <b>container</b>, for example with Docker. Two tricks of Linux make the walls: <b>namespaces</b> decide what an app can <i>see</i>, <b>cgroups</b> how much it can <i>use</i>. A container also brings its own files, so "it works on my machine" becomes "it works everywhere". <b>Kubernetes</b> looks after thousands of them.',
      controls: [{ type: 'choice', key: 'house11', label: 'Every app gets', options: [['vm', 'A house of its own'], ['box', 'A flat']] }, { key: 'apps11', label: 'Apps', min: 1, max: 20, step: 1 }], sweep: { key: 'apps11', path: [1, 20], ms: 4000, whole: true },
      try: { say: 'run 20 apps on a machine with 16 GB.', show: { house11: 'box', apps11: 20 }, ok: s => { const q = h11(s); return q.n === 20 && q.all <= 16; }, won: 'In houses you would be full after ten.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>You are the boss</h2><p>Jobs arrive, and you have one processor. In every tick, <b>tap the job</b> that may run. You can change your mind at any time. Keep the average wait as short as you can, then compare with the rules.</p><div class="row pair"><span>Time</span><span class="n" id="clock16"></span></div><div class="row pair"><span>Average wait so far</span><span class="n" id="wait16"></span></div><p id="word16" aria-live="polite"></p><p><button id="back16" class="quiet">One back</button> <button id="jobs16" class="solid">New jobs</button></p></div>
      <div><div class="pick"><span>Jobs</span><div id="pick16" style="display:grid"></div></div><canvas id="plan16" style="height:230px;margin-top:14px;background:var(--card);border:1px solid var(--line)" role="img" aria-label="Who ran when"></canvas></div></div>`,
    mount() {
      const E = easel($('plan16')), COL = ['q', 'k', 'v', 'ink', 'soft']; let seed = 2, J, run;
      const left = i => J[i][1] - run.filter(x => x === i).length, here = i => J[i][0] <= run.length, done = () => J.every((_, i) => !left(i)), idle = () => { while (!done() && !J.some((_, i) => here(i) && left(i))) run.push(-1); };
      const fresh = () => { const r = Stat.rng(seed); J = Sig.make(5, i => [i ? Math.floor(1 + 9 * r()) : 0, 1 + Math.floor(5 * r())]).sort((a, b) => a[0] - b[0]); run = []; idle(); };
      const waits = () => J.map((j, i) => { const end = left(i) ? run.length : run.lastIndexOf(i) + 1; return Math.max(0, end - j[0] - (j[1] - left(i))); });
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const all = Math.max(J.reduce((s, j) => s + j[1], 0), ...J.map(j => j[0] + 1)) + 3, X = t => 36 + (w - 46) * t / all, y = i => 24 + (h - 48) * i / 4; J.forEach((j, i) => { E.text('ABCDE'[i], 14, y(i), E.hue('soft')); E.line([[X(j[0]), y(i) - 12], [X(j[0]), y(i) + 12]], E.hue('soft'), 2); }); run.forEach((i, t) => { if (i >= 0) { E.c.fillStyle = E.hue(COL[i]); E.c.fillRect(X(t) + 1, y(i) - 12, X(1) - X(0) - 2, 24); } }); E.line([[X(run.length), 6], [X(run.length), h - 6]], E.hue('ink'), 1.5, [4, 4]); };
      const tell = () => { const m = Stat.mean(waits()); $('clock16').textContent = `${run.length} ${run.length === 1 ? 'tick' : 'ticks'}`; $('wait16').textContent = `${n2(m)} ${m === 1 ? 'tick' : 'ticks'}`; $('pick16').innerHTML = J.map((j, i) => `<button data-k="${i}"${here(i) && left(i) ? '' : ' disabled'}>${'ABCDE'[i]}: ${!here(i) ? `comes at ${j[0]}` : left(i) ? `${left(i)} to do` : 'done'}</button>`).join(''); const p = k => n2(Chip.plan(J, k).mean); $('word16').textContent = done() ? `Finished! First come, first served: ${p('first')}. Taking turns: ${p('turns')}. Least work left: ${p('left')}. ${m <= Chip.plan(J, 'left').mean + 1e-9 ? 'You are as good as the best rule.' : 'Can you beat yourself?'}` : 'Tap a job to let it run for one tick.'; $('back16').disabled = !run.some(i => i >= 0); draw(); };
      $('pick16').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { run.push(+b.dataset.k); idle(); tell(); } }; $('back16').onclick = () => { while (run.length && run.at(-1) < 0) run.pop(); run.pop(); idle(); tell(); }; $('jobs16').onclick = () => { seed++; fresh(); tell(); };
      fresh(); tell(); return () => { if ($('plan16')) draw(); };
    } },
  builder: {
    inputs: { q: { name: 'Slice', cls: 'q', about: 'How long a program may run in one go.', get: s => s.slice }, c: { name: 'Change', cls: 'v', about: 'What a change to the next program costs.', get: s => s.change }, n: { name: 'Others', cls: 'k', about: 'How many programs are in front of you.', get: s => s.others }, w: { name: 'Weights', cls: 'k', about: 'How important the three programs are.', get: s => s.weights }, m: { name: 'Mine', cls: 'q', about: 'The weight of my program.', get: s => s.mine } },
    vary: ['slice', 'change', 'others', 'weights', 'mine'], blocks: ['add', 'times', 'divide', 'sum', 'sub'],
    tasks: [
      { name: 'How long do I wait?', say: 'Add slice and change, and multiply by the number of others.', goal: s => s.others * (s.slice + s.change), recipe: { a: ['add', 'q', 'c'], b: ['times', 'n', 'a'], r: ['out', 'b'] }, remove: ['b'], done: 'Seven others, ten milliseconds each: 70 milliseconds.' },
      { name: 'What is lost?', say: 'Divide the cost of a change by slice and change together.', goal: s => s.change / (s.slice + s.change), recipe: { a: ['add', 'q', 'c'], b: ['divide', 'c', 'a'], r: ['out', 'b'] }, remove: ['a'], done: 'One tenth of the time goes into changing.' },
      { name: 'My fair share', say: 'Divide my weight by the sum of all weights.', goal: s => s.mine / s.weights.reduce((a, b) => a + b, 0), recipe: { a: ['sum', 'w'], b: ['divide', 'm', 'a'], r: ['out', 'b'] }, remove: ['a', 'b'], done: 'Weight 2 of 4 is half of the time.' },
    ] },
  code: s => `from collections import deque

# 1. three rules for the same jobs
jobs = ${py(JOBS1.map(j => j[1]))}
def turns(jobs, slice_):
    line, t, end = deque(enumerate(jobs)), 0, [0] * len(jobs)
    while line:
        i, left = line.popleft()
        run = min(slice_, left)
        t += run
        if left > run: line.append((i, left - run))
        else: end[i] = t
    return sum(e - j for e, j in zip(end, jobs)) / len(jobs)
print("first come:", turns(jobs, 99), " shortest:", turns(sorted(jobs), 99), " turns:", turns(jobs, 1))

# 2. the fair clock
weight, clock, got = [1, ${f3(s).w}, 1], [0.0] * 3, [0] * 3
for _ in range(${f3(s).t}):
    i = min(range(3), key=lambda k: round(clock[k], 9))
    clock[i] += 1 / weight[i]
    got[i] += 1
print("ticks:", got)

# 3. walks to the counter
print("walks:", -(-1000 // ${b6(s).k}))

# 4. two names for one file
import os, tempfile
with tempfile.TemporaryDirectory() as d:
    a, b = os.path.join(d, "letter.txt"), os.path.join(d, "copy.txt")
    open(a, "w").write("Dear Ama")
    os.link(a, b)
    print("names:", os.stat(a).st_nlink)
    os.remove(a)
    print("still there:", open(b).read())
    os.chmod(b, 0o${mode9(perm9(s))})
    print("switches:", oct(os.stat(b).st_mode)[-3:])`,
  about: '<p>The topics follow the original: processes, threads, scheduling, system calls, io_uring and eBPF, file systems, permissions, the network, virtual machines and containers. The four customers, the slices, the clocks, the life of a program, the copies, the counter, the file with two names, the power cut, the postcards and the game in which you are the boss are additions.</p>',
});
}
