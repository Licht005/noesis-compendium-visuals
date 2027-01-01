{
// Step 1: soup (work 2, wait 6, work 1), rice (2, 5, 1) and salad (4). Entries: dish, from, to, cook. Cook -1 means the pot works alone.
const KITCHEN1 = { one: [[0, 0, 2, 0], [0, 2, 8, -1], [0, 8, 9, 0], [1, 9, 11, 0], [1, 11, 16, -1], [1, 16, 17, 0], [2, 17, 21, 0]], mix: [[0, 0, 2, 0], [0, 2, 8, -1], [0, 8, 9, 0], [1, 2, 4, 0], [1, 4, 9, -1], [1, 9, 10, 0], [2, 4, 8, 0]], two: [[0, 0, 2, 0], [0, 2, 8, -1], [0, 8, 9, 0], [1, 0, 2, 1], [1, 2, 7, -1], [1, 7, 8, 1], [2, 8, 12, 1]] }, k1 = s => { const L = KITCHEN1[s.cook1] || KITCHEN1.one; return { L, all: Math.max(...L.map(r => r[2])) }; };
const r2 = s => Chip.race(s.turns2), MOVE2 = ['look into the box', 'add 1 in the head', 'put it into the box'];
// Step 3: everybody works alone for five ticks and then needs the one key.
const shop3 = Stat.keep((n, key) => { const W = Sig.make(n, () => ({ st: 'work', left: 5 })), rows = W.map(() => []), line = []; let holder = -1, jobs = 0; for (let t = 0; t < 30; t++) { if (holder < 0 && line.length) { holder = line.shift(); W[holder] = { st: 'key', left: key }; } W.forEach((w, i) => { rows[i].push(w.st); if (w.st === 'wait') return; if (--w.left === 0) { if (w.st === 'work') { w.st = 'wait'; line.push(i); } else { jobs++; w.st = 'work'; w.left = 5; holder = -1; } } }); } return { rows, jobs, idle: rows.flat().filter(c => c === 'wait').length }; }), s3 = s => shop3(whole(s.hands3, 1, 6), whole(s.key3, 1, 4));
// Step 4: five loaves every ten ticks, one customer every `pace` ticks.
const shelf4 = Stat.keep((size, pace) => { let on = 0, wait = 0, stuck = 0, hungry = 0; const fill = []; for (let t = 0; t < 40; t++) { if (t % 10 === 0) wait += 5; const go = Math.min(wait, size - on); on += go; wait -= go; if (wait) stuck++; fill.push(on); if (t % pace === 0) { if (on) on--; else hungry++; } } return { fill, stuck, hungry }; }), b4 = s => { const size = whole(s.size4, 1, 8), pace = s.pace4 === '3' ? 3 : 2; return { size, pace, ...shelf4(size, pace) }; };
const DINE5 = Object.fromEntries(['left', 'odd', 'four'].map(k => [k, Chip.dinner(k, 24)])), d5 = s => (DINE5[s.manner5] || DINE5.left)[whole(s.round5, 0, 24)];
// Step 6: three programs take two keys each, one after the other.
const KEYS6 = [['A', 'B'], ['B', 'C'], ['C', 'A']], k6 = s => { const L = KEYS6.map((p, i) => (Chip.bit(s.swap6[i]) ? [p[1], p[0]] : p)); return { L, circle: Chip.circle(L), n: s.swap6.filter(v => Chip.bit(v)).length }; };
// Step 8: every guest needs one tick of the waiter, then nine ticks of the kitchen.
const w8 = s => { const n = whole(s.guests8, 1, 12), k = ['one', 'loop', 'many'].includes(s.wait8) ? s.wait8 : 'one', at = i => (k === 'one' ? 10 * i : k === 'loop' ? i : 0); return { n, k, at, all: at(n - 1) + 10, staff: k === 'many' ? n : 1 }; };
const split9 = k => ({ part: Math.ceil(16 / k), join: k - 1 }), c9 = s => { const k = whole(s.help9, 1, 16); return { k, ...split9(k) }; };
const a10 = s => { const n = whole(s.cores10, 1, 64), slow = within(s.slow10, 0, 50) / 100; return { n, slow, x: Chip.amdahl(slow, n), best: slow > 0 ? 1 / slow : null }; };
const g11 = s => { const n = whole(s.cores11, 1, 64), big = s.cake11 === 'big'; return { n, big, x: big ? Chip.gustafson(0.1, n) : Chip.amdahl(0.1, n) }; };

Kit.add({
  id: 'together', tab: 'Many hands', title: 'Many hands, one pot',
  intro: 'One worker needs ten days. Do ten workers need one day? Sometimes. But sometimes they wait for each other, write over each other\'s work, or stand in a circle and nobody moves. This lesson is about working together, and about everything that can go wrong.',
  state: { cook1: 'one', turns2: '', hands3: 2, key3: 3, size4: 2, pace4: '2', manner5: 'left', round5: 0, swap6: [0, 0, 0], many7: 2, guests8: 6, wait8: 'one', help9: 1, slow10: 10, cores10: 8, cake11: 'same', cores11: 8, slow: 0.1, cores: 8, one: 1 },
  steps: [
    { name: 'One cook or two', title: 'Busy is not the same as fast', ...DESK,
      text: 'Soup, rice and salad. Soup and rice mostly cook <b>by themselves</b>. A cook who stares into the pot needs 21 minutes. A second cook helps. But look what a <b>single</b> cook can do who uses the waiting time for something else.',
      draw: s => { const q = k1(s), w = 5 / 22, X = t => -2.1 + w * t, y = i => 3.9 - 1.05 * i; return [...['soup', 'rice', 'salad'].map((t, i) => tag('n' + i, -2.25, y(i), t, { align: 'right', size: 15 })), ...q.L.map(([d, a, b, c], i) => (c < 0 ? segs('w' + i, [[X(a) + 0.05, y(d)], [X(b) - 0.05, y(d)]], 'soft', { w: 3 }) : slab('b' + i, [X(a) + 0.015, X(b) - 0.015, y(d) - 0.32, y(d) + 0.32], c ? 'k' : 'q', { alpha: 3 }))), path('e', [[X(q.all), 1], [X(q.all), 4.4]], 'ink', { w: 2, dash: [6, 6] }), tag('t', X(q.all), 0.7, `${q.all} minutes`, { col: 'ink', size: 16 })]; },
      rows: s => { const q = k1(s); return [['Dinner is ready after', q.all, { max: 21, col: 'k' }], ['Cooks', s.cook1 === 'two' ? 2 : 1]]; }, worked: 'Blue: first cook. Orange: second cook. Thin line: the pot works alone.',
      more: 'One cook who switches between dishes: that is <b>concurrency</b>. Two cooks at the same moment: that is <b>parallelism</b>. You can have one without the other. Waiting is filled by switching. Chopping a mountain of onions only gets faster with more hands.',
      controls: [{ type: 'choice', key: 'cook1', label: 'In the kitchen', options: [['one', 'One cook, dish by dish'], ['two', 'Two cooks, dish by dish'], ['mix', 'One cook who switches']] }],
      try: { say: 'have dinner ready after 10 minutes.', show: { cook1: 'mix' }, ok: s => k1(s).all === 10, won: 'One clever cook beats two who wait.' } },
    { name: 'The lost coin', title: 'Five plus one plus one is six', mode: 'grid', hint: 'Choose who moves next.',
      text: 'In the box is a slip of paper with a <b>5</b>. Anna and Ben each want to add 1, so it should say <b>7</b> in the end. Each has three moves: look, add in the head, write. You decide who moves when. Can you make one coin <b>disappear</b>?',
      table: s => { const q = r2(s), col = (t, name, x, tone) => [note('n' + t, x, 0, name, { w: 3.6 }), ...MOVE2.map((m, i) => cell(t + i, x, 0.95 + 1.1 * i, m, { w: 3.6, h: 1, tone: i < q.at[t] ? tone : undefined, dim: i >= q.at[t] })), note('h' + t, x, 4.35, q.own[t] === null ? 'knows nothing yet' : `in the head: ${q.own[t]}`, { w: 3.6, tone })]; return { w: 10.4, h: 5.2, items: [...col('A', 'Anna', 0, 'q'), ...col('B', 'Ben', 6.8, 'k'), note('b', 3.8, 0.9, 'the box', { w: 2.8 }), cell('x', 4.2, 1.8, q.box, { w: 2, h: 1.9, ring: true, tone: q.at.A + q.at.B >= 6 ? (q.box === 7 ? 'q' : 'v') : undefined })] }; },
      rows: s => { const q = r2(s), end = q.at.A > 2 && q.at.B > 2; return [['In the box', `<b>${q.box}</b>`], ['Order', s.turns2 ? s.turns2.split('').map(c => (c === 'A' ? 'Anna' : 'Ben')).join(', ') : 'nobody has moved'], ['Result', end ? (q.box === 7 ? 'right' : '<b>one coin is lost</b>') : 'not finished']]; },
      more: 'This is a <b>race condition</b>. In a program <code>count += 1</code> looks like one step, but it is these three. There are 20 ways to mix the six moves, and only <b>2</b> of them give 7: one person finishes everything before the other begins. The nasty part is that it may work a thousand times and fail on the next.',
      controls: [{ type: 'choice', key: 'turns2', label: 'Who moves?', now: () => '', options: [['A', 'Anna'], ['B', 'Ben']], run: (s, c) => (s.turns2.split(c).length > 3 ? null : { turns2: s.turns2 + c }) }, { type: 'button', label: 'From the start', run: () => ({ turns2: '' }) }],
      try: { say: 'let both finish, and end with 6 in the box.', show: { turns2: 'ABABAB' }, ok: s => { const q = r2(s); return q.at.A > 2 && q.at.B > 2 && q.box === 6; }, won: 'Both saw the 5 before the other one had written. In a bank this would be real money.' } },
    { name: 'One key', title: 'Only one may enter', ...DESK,
      text: 'The cure: a room with <b>one key</b>. Whoever wants to change the box must hold the key, and the others <b>wait</b> at the door. Nothing gets lost any more. But if everybody needs the key for long, more workers only make a longer <b>queue</b>.',
      draw: s => { const q = s3(s), w = 5.5 / 30, y = i => 4.3 - 0.58 * i, C = { work: ['q', 2.2], wait: ['soft', 0.6], key: ['k', 3.6] }; return [...q.rows.flatMap((r, i) => { const runs = []; r.forEach((c, t) => { if (runs.at(-1)?.c === c) runs.at(-1).n++; else runs.push({ c, t, n: 1 }); }); return [tag('n' + i, -2.85, y(i), String(i + 1), { size: 14 }), ...runs.map((u, k) => slab(`r${i}-${k}`, [-2.6 + w * u.t + 0.01, -2.6 + w * (u.t + u.n) - 0.01, y(i) - 0.21, y(i) + 0.21], C[u.c][0], { alpha: C[u.c][1] }))]; }), ...[['works alone', 'q', 2.2], ['has the key', 'k', 3.6], ['waits', 'soft', 0.6]].flatMap(([t, c, a], i) => [slab('l' + i, [-2.6 + 2.35 * i, -2.4 + 2.35 * i, 0.42, 0.62], c, { alpha: a }), tag('t' + i, -2.3 + 2.35 * i, 0.52, t, { align: 'left', size: 14 })])]; },
      rows: s => { const q = s3(s); return [['Jobs done in 30 ticks', q.jobs, { max: 26, col: 'k' }], ['Ticks spent waiting', q.idle, { max: 100, col: 'v' }]]; },
      more: 'The key is called a <b>lock</b> or <b>mutex</b>. The part inside is the <b>critical section</b>: keep it short! With several equal rooms you need a counter of free keys, a <b>semaphore</b>. And if many only want to <i>look</i>, they can go in together. Only those who write must be alone.',
      controls: [{ key: 'hands3', label: 'Workers', min: 1, max: 6, step: 1 }, { key: 'key3', label: 'Ticks with the key', min: 1, max: 4, step: 1 }], sweep: { key: 'hands3', path: [1, 6], ms: 5000, whole: true },
      try: { say: 'finish at least 20 jobs.', show: { hands3: 6, key3: 1 }, ok: s => s3(s).jobs >= 20, won: 'More hands helped only after the time with the key was short.' } },
    { name: 'The shelf between', title: 'A bakery with moods', ...DESK,
      text: 'The baker brings <b>five loaves at once</b>, every ten minutes. Customers come one by one. A <b>shelf</b> between them evens this out. If it is too small, the baker stands there with hot bread in his hands. How large must it be? And does a huge shelf help if customers buy <b>too little</b>?',
      draw: s => { const q = b4(s), P = [-2.8, 3, 1, 0.38]; return [zero('z', P), ...bars('b', q.fill, P, 'k', { fill: 0.84 }), path('m', [inPane(P, 0, q.size), inPane(P, 1, q.size)], 'ink', { w: 2, dash: [6, 6] }), tag('s', 3, 1 + 0.38 * q.size + 0.22, 'the shelf is full', { align: 'right', size: 14 }), ...[0, 10, 20, 30].map(t => tag('t' + t, inPane(P, t / 40, 0)[0], 0.65, `${t} min`, { size: 13, align: 'left' }))]; },
      rows: s => { const q = b4(s); return [['Baker has to wait', q.stuck, { max: 40, col: 'v' }], ['Customers without bread', q.hungry]]; }, worked: 'The first number is in minutes, out of 40.',
      more: 'This pattern is called <b>producer and consumer</b>, and the shelf is a <b>buffer</b>. You find it between the disk and the graphics card in training, and in front of every server. A buffer helps against <b>moods</b>. It does not help if one side is slower all the time. Then it only fills up later.',
      controls: [{ key: 'size4', label: 'Places on the shelf', min: 1, max: 8, step: 1 }, { type: 'choice', key: 'pace4', label: 'A customer comes every', options: [['2', '2 minutes'], ['3', '3 minutes']] }],
      try: { say: 'find the smallest shelf with which the baker never waits.', show: { size4: 5, pace4: '2' }, ok: s => { const q = b4(s); return q.pace === 2 && q.size === 5; }, won: 'One load of bread has to fit. Every place more would be for nothing.' } },
    { name: 'Five hungry cooks', title: 'Everybody is polite, and nobody eats', ...DESK,
      text: 'Five cooks at a round table, and only <b>five spoons</b>, one between each two. To eat, you need <b>both</b> spoons beside you. Everybody takes the <b>left</b> one first and then waits for the right one. Press Play and watch. Then give them better manners.',
      draw: s => { const q = d5(s), C = [0, 2.45], P = round(5, 1.65, C), S = Sig.make(5, i => { const a = Math.PI / 2 - TAU * (i - 0.5) / 5; return [C[0] + Math.cos(a), C[1] + Math.sin(a)]; }); return [dots('t', [C], 'soft', { size: 26, alpha: 0.35 }), ...P.flatMap((p, i) => [dots('p' + i, [p], q.eat[i] ? 'k' : q.stuck ? 'v' : 'q', { size: 24 }), tag('m' + i, ...p, q.eat[i] ? 'eats' : String(q.meals[i]), { col: 'card', size: 15 })]), ...S.map((m, i) => { const o = q.spoon[i], u = V.sub(m, C), c = V.add(C, V.scale(1.3, u)), d = o < 0 ? V.scale(0.3, u) : V.scale(0.3, V.unit(V.sub(P[o], c))), mid = o < 0 ? c : V.add(c, V.scale(0.18, V.unit(V.sub(P[o], c)))); return segs('s' + i, [V.sub(mid, d), V.add(mid, d)], 'ink', { w: 5 }); })]; },
      rows: s => { const q = d5(s); return [['Meals so far', q.meals.reduce((a, b) => a + b, 0), { max: 40, col: 'k' }], ['They are', q.stuck ? '<b>stuck for ever</b>' : 'moving']]; }, worked: 'The numbers show how often each one has eaten.',
      more: 'This is a <b>deadlock</b>. It needs four things at once: a spoon belongs to one person only, you hold one while you wait for another, nobody takes it from you, and the waiting forms a <b>circle</b>. Remove any one of them and it cannot happen. "The last one starts on the other side" breaks the circle.',
      controls: [{ type: 'choice', key: 'manner5', label: 'Manners', options: [['left', 'All take the left one first'], ['odd', 'The last one starts on the right'], ['four', 'Only four may reach out']] }, { key: 'round5', label: 'Rounds', min: 0, max: 24, step: 1 }], sweep: { key: 'round5', path: [0, 24], ms: 9000, whole: true },
      try: { say: 'after 24 rounds everybody should have eaten.', show: { manner5: 'odd', round5: 24 }, ok: s => whole(s.round5, 0, 24) === 24 && d5(s).meals.every(v => v > 0), won: 'One person who does it differently is enough.' } },
    { name: 'The order of keys', title: 'Cut the circle', mode: 'grid', hint: 'Tap a row to swap its two keys.',
      text: 'Three programs, three keys. Each takes its <b>first</b> key and then waits for the <b>second</b>. Follow it: program 1 holds A and wants B. Program 2 holds B and wants C. Program 3 holds C and wants A. It is a circle! You may change the <b>order</b> in which a program takes its keys.',
      table: s => { const q = k6(s); return { w: 9, h: 5.8, items: [note('a', 3, 0.1, 'first', { w: 2.6 }), note('b', 6.2, 0.1, 'then', { w: 2.6 }), ...q.L.flatMap(([x, y], i) => [note('n' + i, 0, 1.25 + 1.3 * i, `program ${i + 1}`, { w: 2.8 }), cell('x' + i, 3, 1.1 + 1.3 * i, 'key ' + x, { w: 2.6, h: 1.1, tone: 'q', tap: true, i, say: `Program ${i + 1} takes key ${x} first. Swap` }), cell('y' + i, 6.2, 1.1 + 1.3 * i, 'key ' + y, { w: 2.6, h: 1.1, tone: q.circle ? 'v' : 'k', tap: true, i, say: `Program ${i + 1} then waits for key ${y}. Swap` })]), cell('r', 0, 4.95, q.circle ? 'they can block each other' : 'no circle, no deadlock', { w: 9, h: 0.85, tone: q.circle ? 'v' : 'q' })] }; },
      tap: (s, c) => ({ swap6: s.swap6.map((v, i) => (i === c.i ? 1 - Chip.bit(v) : Chip.bit(v))) }),
      rows: s => { const q = k6(s); return [['Can they block each other?', q.circle ? '<b>yes</b>' : '<b>no</b>'], ['Programs changed', q.n]]; },
      more: 'A simple rule for large programs: give all keys a <b>fixed order</b>, and everybody takes them in this order. Then a circle is impossible. Databases let it happen, look for circles from time to time, and make one of the programs start over.',
      try: { say: 'make a deadlock impossible by changing only one program.', show: { swap6: [0, 0, 1] }, ok: s => { const q = k6(s); return !q.circle && q.n === 1; }, won: 'If it was program 3, all of them now follow the alphabet.' } },
    { name: 'Just try again', title: 'Without any key', mode: 'grid',
      text: 'There is a way without keys. Look at the number, work out the new one, then say: "<b>If it is still 5, make it 6</b>." The chip does this in one single move. If somebody was faster, nothing happens, and you simply <b>try again</b>. In every round <b>one</b> succeeds. So how many tries are needed in total?',
      table: s => { const n = whole(s.many7, 1, 8); return { w: 9.4, h: 8.9, items: Sig.make(n, i => i).flatMap(i => [note('w' + i, 1.35 + i, 0, String(i + 1)), note('r' + i, 0, 0.95 + i, `try ${i + 1}`, { w: 1.3 }), ...Sig.make(n, j => cell(`c${i}${j}`, 1.35 + j, 0.95 + i, j < i ? '' : j === i ? '✓' : '×', { w: 0.94, h: 0.94, tone: j < i ? undefined : j === i ? 'k' : 'v', dim: j < i }))]) }; },
      rows: s => { const n = whole(s.many7, 1, 8); return [['Workers', n], ['Tries in total', n * (n + 1) / 2, { max: 36, col: 'v' }]]; }, worked: 'The worst case: all of them try at the same moment in every round.',
      more: 'The command is called <b>compare and swap</b>. Programs built on it are <b>lock-free</b>: somebody always gets ahead, and a deadlock is impossible. But one unlucky worker may have to try very often. If even this is ruled out, it is called <b>wait-free</b>, and that is hard to build.',
      controls: [{ key: 'many7', label: 'Workers', min: 1, max: 8, step: 1 }], sweep: { key: 'many7', path: [1, 8], ms: 5000, whole: true },
      try: { say: 'find the number of workers that needs 15 tries.', show: { many7: 5 }, ok: s => whole(s.many7, 1, 8) === 5, won: '5 + 4 + 3 + 2 + 1. There is the staircase again.' } },
    { name: 'One waiter, many tables', title: 'Do not stand in the kitchen', ...DESK,
      text: 'Taking an order needs <b>one</b> minute, cooking needs <b>nine</b>. A waiter who stands in the kitchen until the meal is ready serves one table after the other. You can hire a waiter <b>for each table</b>. Or the single waiter takes the next order while the kitchen works.',
      draw: s => { const q = w8(s), w = 5.6 / 120, h = 0.3, y = i => 4.5 - 0.315 * i; return [...Sig.make(q.n, i => [slab('o' + i, [-2.6 + w * q.at(i), -2.6 + w * (q.at(i) + 1), y(i) - h / 2 + 0.02, y(i) + h / 2 - 0.02], 'k', { alpha: 4 }), slab('c' + i, [-2.6 + w * (q.at(i) + 1), -2.6 + w * (q.at(i) + 10), y(i) - h / 2 + 0.02, y(i) + h / 2 - 0.02], 'q', { alpha: 1.6 })]).flat(), path('e', [[-2.6 + w * q.all, 0.75], [-2.6 + w * q.all, 4.7]], 'ink', { w: 2, dash: [6, 6] }), tag('t', -2.6 + w * Math.max(12, q.all), 0.5, `${q.all} minutes`, { col: 'ink', size: 15 })]; },
      rows: s => { const q = w8(s); return [['All served after', q.all, { max: 120, col: 'k' }], ['Waiters', q.staff, { max: 12, col: 'v' }]]; },
      more: 'The waiter with the good memory is an <b>event loop</b>. In Python and JavaScript you write <b>await</b> at the places where you would only stand around. It is perfect for thousands of visitors of a website. It does not help if the waiter has to <b>think hard</b> himself, because then everybody waits. For that you need more cores.',
      controls: [{ type: 'choice', key: 'wait8', label: 'Service', options: [['one', 'One waiter who waits'], ['many', 'One waiter for each table'], ['loop', 'One waiter who goes on']] }, { key: 'guests8', label: 'Tables', min: 1, max: 12, step: 1 }], sweep: { key: 'guests8', path: [1, 12], ms: 4000, whole: true },
      try: { say: 'serve 12 tables in 25 minutes with a single waiter.', show: { wait8: 'loop', guests8: 12 }, ok: s => { const q = w8(s); return q.n === 12 && q.staff === 1 && q.all <= 25; }, won: 'The orders took 12 minutes, and all the cooking overlapped.' } },
    { name: 'Share out a sum', title: 'How many helpers are best?', ...DESK,
      text: 'Add up 16 numbers. Share them out among helpers, and everybody adds their own part at the same time. But then somebody has to <b>collect</b> the results, one by one. More helpers: shorter work (blue), longer collecting (pink). Somewhere in between is the <b>best</b> number.',
      draw: s => { const q = c9(s), P = [-2.9, 2.9, 0.95, 0.21], at = k => inPane(P, (k - 0.5) / 16, 0)[0]; return [zero('z', P), ...Sig.make(16, i => { const r = split9(i + 1), x = at(i + 1), a = i + 1 === q.k ? 3.4 : 1.1; return [slab('p' + i, [x - 0.14, x + 0.14, 0.95, 0.95 + 0.21 * r.part], 'q', { alpha: a }), slab('j' + i, [x - 0.14, x + 0.14, 0.95 + 0.21 * r.part, 0.96 + 0.21 * (r.part + r.join)], 'v', { alpha: a })]; }).flat(), ...[1, 4, 8, 12, 16].map(k => tag('t' + k, at(k), 0.6, String(k), { size: 14 })), tag('l', 0, 0.22, 'helpers', { size: 14 })]; },
      rows: s => { const q = c9(s); return [['Adding', `${q.part} ticks`], ['Collecting', `${q.join} ticks`], ['Together', q.part + q.join, { max: 16, col: 'k' }]]; },
      more: 'If the helpers collect in <b>pairs</b>, then pairs of pairs, 16 helpers need only 4 rounds of collecting. Real systems do this. When many graphics cards train one model, they pass their numbers around in a <b>ring</b>, so that every connection is busy all the time.',
      controls: [{ key: 'help9', label: 'Helpers', min: 1, max: 16, step: 1 }], sweep: { key: 'help9', path: [1, 16], ms: 5000, whole: true },
      try: { say: 'find the best number of helpers.', show: { help9: 4 }, ok: s => c9(s).k === 4, won: 'Four helpers with four numbers each: 4 + 3 = 7 ticks.' } },
    { name: 'The slow tenth', title: 'A wall that no money moves', ...DESK,
      text: 'In almost every job there is a part that <b>cannot</b> be shared. Say it is 10 percent. Now buy more and more cores. The shared part shrinks to nothing, but the slow tenth <b>stays</b>. So you can never be more than <b>ten times</b> as fast, not even with a million cores.',
      draw: s => { const q = a10(s), P = [-2.6, 3, 0.9, 3.4], y = x => x / 32; return [zero('z', P), graphOf('i', n => Math.min(1.02, y(n)), 1, 32, [-2.6, -2.6 + 5.6 * 31 / 63, 0.9, 3.4], 'soft', { w: 1.6, dash: [5, 6] }), graphOf('g', n => Math.min(1.02, y(Chip.amdahl(q.slow, n))), 1, 64, P, 'k'), ...(q.best && q.best <= 32 ? [path('w', [inPane(P, 0, y(q.best)), inPane(P, 1, y(q.best))], 'v', { w: 2, dash: [7, 6] }), tag('wt', 3, 0.9 + 3.4 * y(q.best) + 0.2, 'the wall', { col: 'v', align: 'right', size: 14 })] : []), dots('d', [inPane(P, (q.n - 1) / 63, Math.min(1.02, y(q.x)))], 'k', { size: 10 }), ...[1, 16, 32, 64].map(n => tag('x' + n, inPane(P, (n - 1) / 63, 0)[0], 0.58, String(n), { size: 13 })), tag('xl', 0.2, 0.28, 'cores', { size: 14 }), ...[10, 20, 30].map(v => tag('y' + v, -2.7, 0.9 + 3.4 * y(v), `${v}×`, { align: 'right', size: 13 }))]; },
      rows: s => { const q = a10(s); return [['Faster by', `<b>${n2(q.x, 1)} times</b>`], ['The wall', q.best ? `${n2(q.best, 1)} times` : 'there is none'], ['Cores that only wait', 100 * (1 - q.x / q.n), { max: 100, col: 'v' }]]; }, worked: 'The last row is in percent.',
      more: 'This is <b>Amdahl\'s law</b>: 1 ÷ (slow + (1 − slow) ÷ cores). It tells you where to begin. If loading the data takes a tenth of the time, ten more graphics cards will not help. Work on the loading first.',
      controls: [{ key: 'slow10', label: 'Cannot be shared', min: 0, max: 50, step: 1, show: x => n2(x, 0) + '%' }, { key: 'cores10', label: 'Cores', min: 1, max: 64, step: 1 }], sweep: { key: 'cores10', path: [1, 64], ms: 5000, whole: true },
      try: { say: 'be 20 times as fast, although at least 2 percent cannot be shared.', show: { slow10: 2, cores10: 40 }, ok: s => { const q = a10(s); return q.slow >= 0.02 && q.x >= 20; }, won: 'First make the slow part small, then buy the cores.' } },
    { name: 'A bigger cake', title: 'Do more, not the same faster', ...DESK,
      text: 'Is it hopeless, then? No. With more cores people do not want the <b>same</b> thing faster. They want <b>more</b>: a sharper film, a larger model. If the shared part grows with the number of cores, the slow part hardly matters. The slow part is <b>10 percent</b> in both cases.',
      draw: s => { const q = g11(s), P = [-2.6, 3, 0.9, 3.4]; return [zero('z', P), graphOf('a', n => Chip.amdahl(0.1, n) / 62, 1, 64, P, q.big ? 'soft' : 'k', { w: q.big ? 2 : 3.6 }), graphOf('b', n => Chip.gustafson(0.1, n) / 62, 1, 64, P, q.big ? 'k' : 'soft', { w: q.big ? 3.6 : 2 }), dots('d', [inPane(P, (q.n - 1) / 63, q.x / 62)], 'k', { size: 10 }), ...[1, 32, 64].map(n => tag('x' + n, inPane(P, (n - 1) / 63, 0)[0], 0.58, String(n), { size: 13 })), tag('xl', 0.2, 0.28, 'cores', { size: 14 }), ...[20, 40, 60].map(v => tag('y' + v, -2.7, 0.9 + 3.4 * v / 62, `${v}×`, { align: 'right', size: 13 }))]; },
      rows: s => { const q = g11(s); return [[q.big ? 'More work in the same time' : 'The same work, faster by', q.x, { max: 64, col: 'k' }]]; },
      more: 'This is <b>Gustafson\'s law</b>: slow + (1 − slow) · cores. In training, the same work on more cards is called <b>strong scaling</b>. A larger batch on more cards is <b>weak scaling</b>, and it is much easier. Both laws are right. They only answer different questions.',
      controls: [{ type: 'choice', key: 'cake11', label: 'With more cores I want', options: [['same', 'The same work, faster'], ['big', 'More work']] }, { key: 'cores11', label: 'Cores', min: 1, max: 64, step: 1 }], sweep: { key: 'cores11', path: [1, 64], ms: 4000, whole: true },
      try: { say: 'get more than 50 times.', show: { cake11: 'big', cores11: 60 }, ok: s => g11(s).x > 50, won: 'The cake grew with the guests.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Two robots and one counter</h2><p>Each robot adds 1 to the same counter, <b>200 times</b>. The right result is 400. They work in tiny moves, and nobody knows whose move comes next. Let them run and see what comes out. Then run it a hundred times.</p><label>How often they get in each other's way <input type="range" id="mess16" min="0" max="50" step="1" value="10"> <output id="messay16"></output></label><div class="pick"><span>Protection</span><div id="key16"><button data-k="no">None</button><button data-k="lock">One key</button><button data-k="swap">Try again</button></div></div><div class="row pair"><span>Last result</span><span class="n" id="last16"></span></div><div class="row pair"><span>Wrong results</span><span class="n" id="bad16"></span></div><div class="row pair"><span>Moves on average</span><span class="n" id="moves16"></span></div><p id="talk16" aria-live="polite"></p><p><button id="once16" class="quiet">Run once</button> <button id="lots16" class="solid">Run 100 times</button></p></div>
      <canvas id="hist16" style="aspect-ratio:1.2;background:var(--card);border:1px solid var(--line)" role="img" aria-label="How often each result came out"></canvas></div>`,
    mount() {
      const E = easel($('hist16')), rnd = Stat.rng(77); let kind = 'no', mess = 10, R = [];
      // Move by move: look, add, write. With a key a robot takes and gives it back, which costs a move each.
      const run = () => { let box = 0, moves = 0, key = -1, me = 0; const W = [0, 1].map(() => ({ at: 0, own: 0, seen: 0, left: 200 })); while (W[0].left || W[1].left) { if (rnd() < mess / 100 || !W[me].left) me = 1 - me; if (!W[me].left) me = 1 - me; const w = W[me]; moves++; if (kind === 'lock') { if (w.at === 0) { if (key >= 0) continue; key = me; w.at = 1; continue; } if (w.at === 4) { key = -1; w.at = 0; w.left--; continue; } } const k = kind === 'lock' ? w.at - 1 : w.at; if (k === 0) { w.seen = w.own = box; w.at++; } else if (k === 1) { w.own++; w.at++; } else if (kind === 'swap' && box !== w.seen) w.at = 0; else { box = w.own; if (kind === 'lock') w.at++; else { w.at = 0; w.left--; } } } return { box, moves }; };
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const lo = Math.min(360, ...R.map(r => r.box)) - 4, n = 30, B = Array(n).fill(0), b = v => Math.min(n - 1, Math.floor(n * (v - lo) / (406 - lo))); R.forEach(r => B[b(r.box)]++); const top = Math.max(1, ...B), X = i => 16 + (w - 32) * i / n; E.line([[16, h - 34], [w - 16, h - 34]], E.hue('soft'), 1.5); const q = E.hue('q'), v = E.hue('v'); B.forEach((c, i) => { if (c) { E.c.fillStyle = i === b(400) ? q : v; const y = (h - 70) * c / top; E.c.fillRect(X(i) + 1, h - 34 - y, X(1) - X(0) - 2, y); } }); E.text(String(lo), 16, h - 16, E.hue('soft')); E.text('400', X(b(400) + 0.5), h - 16, E.hue('ink'), 'center'); if (!R.length) E.text('Nothing has run yet.', w / 2, h / 2, E.hue('soft'), 'center'); };
      const tell = () => { $('messay16').textContent = `${mess}%`; [...$('key16').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); const bad = R.filter(r => r.box !== 400).length; $('last16').textContent = R.length ? R.at(-1).box : 'none yet'; $('bad16').textContent = R.length ? `${bad} of ${R.length}` : 'none yet'; $('moves16').textContent = R.length ? Math.round(Stat.mean(R.map(r => r.moves))).toLocaleString('en') : 'none yet'; $('talk16').textContent = !R.length ? 'The chance that the other robot moves next.' : kind === 'no' ? (bad ? 'Coins are lost, and every time a different number of them.' : 'No mistake so far. That does not mean there is none.') : 'Always right. Compare the number of moves.'; draw(); };
      $('mess16').oninput = e => { mess = +e.target.value; R = []; tell(); }; $('key16').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.k; R = []; tell(); } }; $('once16').onclick = () => { R.push(run()); if (R.length > 500) R.shift(); tell(); }; $('lots16').onclick = () => { R = Sig.make(100, run); tell(); };
      tell(); return () => { if ($('hist16')) draw(); };
    } },
  builder: {
    inputs: { s: { name: 'Slow part', cls: 'v', about: 'The share that cannot be split.', get: s => s.slow }, e: { name: 'All', cls: 'q', about: 'The number 1, the whole job.', get: s => s.one }, n: { name: 'Cores', cls: 'k', about: 'How many cores share the rest.', get: s => s.cores } },
    vary: ['slow', 'cores'], blocks: ['sub', 'divide', 'times', 'add', 'over'],
    tasks: [
      { name: 'The wall', say: 'With endless cores only the slow part is left. Take one over it.', goal: s => 1 / s.slow, recipe: { a: ['over', 's'], o: ['out', 'a'] }, remove: ['a'], done: 'A slow tenth: never more than ten times.' },
      { name: 'The same work', say: 'Share the rest among the cores, add the slow part, and take one over it.', goal: s => 1 / (s.slow + (1 - s.slow) / s.cores), recipe: { a: ['sub', 'e', 's'], b: ['divide', 'a', 'n'], c: ['add', 'b', 's'], d: ['over', 'c'], o: ['out', 'd'] }, remove: ['b'], done: 'Amdahl. Eight cores, and not even five times as fast.' },
      { name: 'More work', say: 'Multiply the rest by the cores and add the slow part.', goal: s => s.slow + (1 - s.slow) * s.cores, recipe: { a: ['sub', 'e', 's'], b: ['times', 'a', 'n'], c: ['add', 'b', 's'], o: ['out', 'c'] }, remove: ['c'], done: 'Gustafson. The same cores look much better now.' },
    ] },
  code: s => `import threading, itertools, math

# 1. how many orders of the six moves lose a coin?
def race(order):
    box, own, at = 5, {}, {"A": 0, "B": 0}
    for who in order:
        if at[who] == 0: own[who] = box
        if at[who] == 1: own[who] += 1
        if at[who] == 2: box = own[who]
        at[who] += 1
    return box
orders = set(itertools.permutations("AAABBB"))
print(sum(race(o) != 7 for o in orders), "of", len(orders), "orders go wrong")

# 2. the same with real threads and a key
count, key = 0, threading.Lock()
def work():
    global count
    for _ in range(20000):
        with key:
            count += 1
team = [threading.Thread(target=work) for _ in range(4)]
for t in team: t.start()
for t in team: t.join()
print("with a key:", count)

# 3. one waiter who goes on while the kitchen works
import asyncio, time
async def table(i):
    await asyncio.sleep(0.05)
    return i
async def evening():
    return await asyncio.gather(*[table(i) for i in range(${w8(s).n})])
t = time.perf_counter()
print(len(asyncio.run(evening())), "tables in %.2f seconds" % (time.perf_counter() - t))

# 4. the two laws
slow, n = ${a10(s).slow}, ${a10(s).n}
print("same work: %.2f times" % (1 / (slow + (1 - slow) / n)), " more work: %.2f times" % (slow + (1 - slow) * n))

# 5. the best number of helpers for 16 numbers
print("helpers:", min(range(1, 17), key=lambda k: math.ceil(16 / k) + k - 1))`,
  about: '<p>The topics follow the original: concurrency and parallelism, races, locks, producers and consumers, the dining philosophers, deadlock, compare and swap, event loops, shared sums, and the laws of Amdahl and Gustafson. The kitchen, the lost coin you can cause yourself, the bakery, the three keys, the waiter, the best number of helpers and the two robots are additions.</p>',
});
}
