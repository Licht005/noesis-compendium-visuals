{
// Step 1: a dot with four neighbours. First the messages travel, then they are averaged, then the dot mixes the average with its own number.
const AROUND1 = [[-2.3, 3.9], [2.3, 3.9], [2.3, 1], [-2.3, 1]], SAY1 = [8, 2, 6, 4], q1 = s => { const own = within(s.own1, 0, 10), t = within(s.phase1, 0, 3), mean = Stat.mean(SAY1); return { own, t, mean, now: (own + mean) / 2 }; };
// Step 2: news starts at one dot of the town and travels one line per round.
const TOWN = Net.TOWN, news2 = s => { const a = Math.round(within(s.first2, 0, 21)), k = Math.round(within(s.rounds2, 0, 10)), D = Net.far(22, TOWN.E, a); return { a, k, D, got: D.filter(d => d <= k).length }; };
// Step 3: a hub with six neighbours and a short tail. The same start, three ways to count what friends say.
const P3 = [[-0.6, 2.6], [-2.4, 3.6], [-2.6, 2.3], [-1.9, 1.1], [-0.4, 0.8], [-0.7, 4.4], [1, 2.6], [2.2, 3.4], [3, 2.3]], E3 = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [6, 7], [7, 8]], loud3 = s => { const S = Net.mix(Net.table(9, E3), ['sum', 'mean', 'fair'].includes(s.how3) ? s.how3 : 'sum'), k = Math.round(within(s.rounds3, 0, 8)); let x = Array(9).fill(1); for (let i = 0; i < k; i++) x = M.mul(S, x); return { x, k, top: Math.max(...x) }; };
// Step 4: one layer as a product of two tables, for a small net with five dots.
const E4 = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]], S4 = Net.mix(Net.table(5, E4)), t4 = s => { const H = [[within(s.first4, 0, 9), 1], [2, 0], [4, 3], [0, 6], [1, 8]], i = Math.round(within(s.row4, 0, 4)); return { H, i, Z: M.mul(S4, H) }; };
// Step 5: two circles of friends, but only one name in each is known. A network with two layers learns from these two.
const TWO = Net.CIRCLES, E5 = [...TWO.E, ...TWO.cross.slice(0, 5)], LOG5 = Net.learn(Net.table(16, E5), [[6, 0], [10, 1]], { steps: 60, rate: 0.12, seed: 6 }), l5 = s => { const t = Math.round(within(s.train5, 0, 60)), { p, loss } = LOG5[t]; return { t, p, loss, right: p.filter((v, i) => +(v > 0.5) === TWO.side[i]).length }; };
// Step 6: a star with 40 fans. Ask only some of them and compare with the average of all.
const FANS6 = (() => { const r = Stat.rng(8); return Sig.make(40, () => within(0.62 + 0.24 * Stat.gauss(r), 0, 1)); })(), ask6 = Stat.keep(k => { const r = Stat.rng(30 + k), all = Stat.mean(FANS6), errs = Sig.make(300, () => Math.abs(Stat.mean(Stat.shuffle(FANS6, r).slice(0, k)) - all)); return { pick: Stat.shuffle([...FANS6.keys()], r).slice(0, k), off: Stat.mean(errs) }; }), a6 = s => { const k = Math.round(within(s.ask6, 1, 40)); return { k, load: 1 + k + k * k, ...ask6(k) }; };
// Step 7: two bags of messages. A blue message says 1, an orange one says 3.
const bags7 = s => { const n = k => Math.round(within(s[k], 0, 4)), A = [...Array(n('la')).fill(1), ...Array(n('lb')).fill(3)], B = [...Array(n('ra')).fill(1), ...Array(n('rb')).fill(3)], f = { add: x => x.reduce((a, b) => a + b, 0), mean: x => (x.length ? Stat.mean(x) : 0), max: x => (x.length ? Math.max(...x) : 0) }, r = Object.fromEntries(Object.entries(f).map(([k, g]) => [k, [g(A), g(B)]])); return { A, B, r, same: k => Math.abs(r[k][0] - r[k][1]) < 1e-9, equal: A.join() === B.join() }; };
// Step 8: pairs of nets. Each dot takes a new colour from its own colour and the colours around it.
const ring8 = (o, n) => Sig.make(n, i => [o + i, o + (i + 1) % n]), L8 = [-1.7, 2.6], R8 = [1.7, 2.6], PAIRS8 = { easy: { P: [...round(6, 1.05, L8), ...round(6, 1.05, R8)], E: [...ring8(0, 6), ...ring8(6, 6).slice(0, 5)] }, tricky: { P: [...round(6, 1.05, L8), ...round(6, 1.05, R8)], E: [...ring8(0, 6), [0, 3], ...ring8(6, 6), [6, 8]] }, hard: { P: [...round(6, 1.05, L8), ...round(3, 0.62, [1.7, 3.5]), ...round(3, 0.62, [1.7, 1.8])], E: [...ring8(0, 6), ...ring8(6, 3), ...ring8(9, 3)] } }, w8 = s => { const p = PAIRS8[s.pair8] || PAIRS8.easy, k = Math.round(within(s.rounds8, 0, 4)), c = Net.colours(12, p.E, k), side = o => c.slice(o, o + 6).sort((a, b) => a - b).join(); return { p, c, k, kinds: new Set(c).size, apart: side(0) !== side(6) }; }, PAINT8 = ['q', 'k', 'v', 'ink', 'soft'];
// Step 9: everybody averages again and again. keep mixes a bit of the very first number back in.
const FIRST9 = (() => { const r = Stat.rng(6); return TOWN.P.map(p => within(0.5 + p[0] / 6 + 0.16 * Stat.gauss(r), 0, 1)); })(), S9 = Net.mix(Net.table(22, TOWN.E), 'mean'), blur9 = Stat.keep((k, keep) => { let x = FIRST9; for (let i = 0; i < k; i++) x = V.add(V.scale(1 - keep, M.mul(S9, x)), V.scale(keep, FIRST9)); return { x, wide: Stat.sd(x) }; }), b9 = s => blur9(Math.round(within(s.layers9, 0, 60)), +within(s.keep9, 0, 0.5).toFixed(2));
// Step 10: twelve dots with a value become three, then one. The bigger net is the same net twice.
const VAL10 = [2, 3, 1, 2, 5, 4, 6, 5, 1, 0, 2, 1], MID10 = [[-1.9, 3.5], [1.9, 3.5], [0, 1.4]], P10 = MID10.flatMap(m => round(4, 0.7, m, Math.PI / 4)), E10 = [...[0, 4, 8].flatMap(o => ring8(o, 4)), [3, 0], [0, 7], [1, 11], [5, 8]].filter(([a, b], i, all) => all.findIndex(([c, d]) => (a === c && b === d) || (a === d && b === c)) === i), g10 = s => { const l = Math.round(within(s.level10, 0, 2)), twice = s.size10 === 'two' ? 2 : 1, f = s.rule10 === 'sum' ? x => x.reduce((a, b) => a + b, 0) : s.rule10 === 'max' ? x => Math.max(...x) : Stat.mean, G = MID10.map((_, g) => f(VAL10.slice(4 * g, 4 * g + 4))), all = s.rule10 === 'sum' ? twice * f(G) : f(G), one = f(G); return { l, twice, G, all, one }; };
// Step 11: countries and capitals on a map of meanings. One arrow should lead from every country to its capital.
const LAND11 = [['France', [-2.6, 1.2]], ['Japan', [-1.3, 0.6]], ['Egypt', [-2.5, 2.7]], ['Peru', [-0.7, 1.9]]], TOWN11 = [['Paris', [-0.3, 2.75]], ['Tokyo', [1.1, 2]], ['Cairo', [-0.35, 4.15]], ['Lima', [1.6, 3.45]], ['Oslo', [2.7, 1.1]]], r11 = s => { const r = [within(s.tip11[0], -3.2, 3.2) - LAND11[0][1][0], within(s.tip11[1], 0.3, 4.7) - LAND11[0][1][1]], miss = LAND11.slice(0, 3).map(([, p], i) => Net.gap(V.add(p, r), TOWN11[i][1])), at = V.add(LAND11[3][1], r), guess = TOWN11.map(t => t[0])[TOWN11.map(t => Net.gap(at, t[1])).reduce((b, d, i, all) => (d < all[b] ? i : b), 0)]; return { r, miss: Stat.mean(miss), at, guess }; };

Kit.add({
  id: 'pass', tab: 'Pass it on', title: 'Pass it on',
  intro: 'How does a dot learn something about the net around it? It asks its friends. They have asked theirs. After a few rounds everybody knows a bit about the neighbourhood. This simple game is called message passing, and it is the heart of almost every graph neural network.',
  state: { own1: 9, phase1: 0, first2: 0, rounds2: 1, how3: 'sum', rounds3: 1, first4: 9, row4: 0, train5: 0, ask6: 40, la: 1, lb: 1, ra: 3, rb: 1, pair8: 'easy', rounds8: 0, layers9: 0, keep9: 0, level10: 0, rule10: 'mean', size10: 'one', tip11: [-1.5, 1.9], Sb: [[0.5, 0.5, 0], [0.33, 0.34, 0.33], [0, 0.5, 0.5]], Hb: [[3, 0], [1, 2], [0, 4]], Wb: [[1, -1], [0.5, 1]], hb: [1, 2], nb: [3, -1], mb: [0, 2], hd: [1, 2], rl: [2, 1], tl: [3.5, 2.5] },
  steps: [
    { name: 'One round', title: 'Send, collect, think', ...DESK,
      text: 'Look at the dot in the middle. One round has three parts. <b>Send</b>: every neighbour sends its number along the line. <b>Collect</b>: the dot takes the average of what arrives. <b>Think</b>: it mixes the average with its own number. Move the round forward.',
      draw: s => { const q = q1(s), C = [0, 2.45], t = Math.min(1, q.t), done = q.t >= 2.5; return [segs('l', AROUND1.flatMap(p => [p, C]), 'soft', { w: 2.4 }), ...AROUND1.flatMap((p, i) => [dots('n' + i, [p], 'q', { size: 20 }), tag('v' + i, p[0], p[1], String(SAY1[i]), { col: 'card', size: 18 }), dots('m' + i, [V.mix(p, C, t * 0.78)], 'k', { size: 7, alpha: q.t > 0.02 && q.t < 1.6 ? 1 : 0.01 })]), dots('c', [C], done ? 'v' : 'ink', { size: 27 }), tag('cv', C[0], C[1], n2(done ? q.now : q.own, 1), { col: 'card', size: 20 }), tag('a', 0, 1.75, q.t >= 1.5 ? `average ${n2(q.mean)}` : '', { size: 16, col: 'k' })]; },
      rows: s => { const q = q1(s); return [['Now', q.t < 0.02 ? 'waiting' : q.t < 1 ? '<b>send</b>' : q.t < 2.5 ? '<b>collect</b>' : '<b>think</b>'], ['Its number', n2(q.t >= 2.5 ? q.now : q.own)]]; }, worked: s => { const q = q1(s); return q.t >= 2.5 ? `(${n2(q.own)} + ${n2(q.mean)}) ÷ 2 = <b>${n2(q.now)}</b>` : ''; },
      more: 'All dots do this <b>at the same moment</b> and with the <b>same rule</b>. The average does not depend on the order in which the messages arrive. So you may rename the dots, and the result moves along. In a real network a message is a list of numbers, and the thinking is done by a small learned network.',
      controls: [{ key: 'phase1', label: 'The round', min: 0, max: 3, step: 0.1, show: x => (x < 0.02 ? 'start' : x < 1 ? 'send' : x < 2.5 ? 'collect' : 'think') }, { key: 'own1', label: 'Own number', min: 0, max: 10, step: 1 }], sweep: { key: 'phase1', path: [0, 1, 2, 3], ms: 6000 },
      try: { say: 'let the round end with a number of exactly 4.', show: { own1: 3, phase1: 3 }, ok: s => { const q = q1(s); return q.t >= 2.5 && Math.abs(q.now - 4) < 0.01; }, won: 'Half from itself, half from the friends.' } },
    { name: 'How far does it get?', title: 'One line per round', ...DESK,
      text: 'The ringed dot has news. After one round its friends know it, after two their friends. So a network with <b>three layers</b> sees three lines far, and not one more. Everything beyond does not exist for it. How many layers does this town need?',
      draw: s => { const q = news2(s); return [...web('w', TOWN.P, TOWN.E, { size: 11, w: 2.2, tone: i => (q.D[i] <= q.k ? 'k' : 'soft'), bold: TOWN.E.filter(([a, b]) => Math.max(q.D[a], q.D[b]) <= q.k && q.D[a] !== q.D[b]) }), dots('s', [TOWN.P[q.a]], 'ink', { size: 17, hollow: true })]; },
      rows: s => { const q = news2(s); return [['Know the news', q.got, { max: 22, col: 'k' }]]; },
      more: 'In networks for pictures the visible area also grows from layer to layer, but there it is always a square. Here it has a different shape for every dot. A hub sees a lot after one round, a dot at the end of a street very little.',
      controls: [{ key: 'rounds2', label: 'Rounds', min: 0, max: 10, step: 1 }, { key: 'first2', label: 'News starts at dot', min: 0, max: 21, step: 1, show: x => String(Math.round(x) + 1) }], sweep: { key: 'rounds2', path: [0, 6], ms: 4500, whole: true },
      try: { say: 'let the news start at dot 1 and reach everybody.', show: { first2: 0, rounds2: 10 }, ok: s => { const q = news2(s); return q.a === 0 && q.got === 22; }, won: 'Ten rounds. You will soon see why ten layers are a problem.' } },
    { name: 'Do not shout', title: 'The hub gets too loud', ...DESK,
      text: 'Everybody starts with a 1. If each dot simply <b>adds up</b> what it hears, the numbers explode, and the hub with its many friends is the loudest. Take the <b>average</b>, or the <b>fair</b> rule that divides by the friends on both ends of a line. Go through some rounds.',
      draw: s => { const q = loud3(s); return [...web('w', P3, E3, { size: i => within(5 + 7 * Math.log10(1 + 4 * q.x[i]), 6, 30), w: 2.4, tone: i => (i === 0 ? 'k' : 'q') }), ...P3.map((p, i) => tag('n' + i, p[0] + (i === 0 ? 0.5 : 0), p[1] + (i === 0 || i === 4 ? -0.42 : 0.42), n2(q.x[i], q.x[i] < 10 ? 1 : 0), { size: 14, col: 'ink' }))]; },
      rows: s => { const q = loud3(s); return [['Largest', q.top < 1e4 ? `<b>${n2(q.top, 2)}</b>` : `<b>${many(q.top)}</b>`], ['Smallest', n2(Math.min(...q.x), 2)]]; }, worked: 'Every dot also hears itself.',
      more: 'The fair rule gives a message from j to i the weight <i>1 ÷ √(dᵢ · dⱼ)</i>, where d counts the friends and oneself. It belongs to the <b>graph convolutional network</b>, GCN for short. It comes from the waves of the last lesson: it turns the high waves down and keeps the low ones.',
      controls: [{ key: 'rounds3', label: 'Rounds', min: 0, max: 8, step: 1 }, { type: 'choice', key: 'how3', label: 'What you hear is', options: [['sum', 'Added up'], ['mean', 'Averaged'], ['fair', 'Divided fairly']] }], sweep: { key: 'rounds3', path: [0, 8], ms: 4500, whole: true },
      try: { say: 'after 8 rounds, keep everybody below 3 without making all numbers the same.', show: { rounds3: 8, how3: 'fair' }, ok: s => { const q = loud3(s); return q.k === 8 && q.top < 3 && q.top - Math.min(...q.x) > 0.01; }, won: 'Calm numbers, and the hub still stands out a little.' } },
    { name: 'All at once', title: 'A layer is one product', mode: 'grid', hint: 'Click a row on the right.',
      text: 'Nobody writes a loop over all dots. The left table says <b>who hears whom</b>, and how much. The middle table holds two numbers for every dot. Their product is the whole round <b>for all dots at once</b>. Click a row of the result to see where it comes from.',
      table: s => { const q = t4(s), on = i => i === q.i; return { w: 11, h: 6.1, items: [...sheet('s', S4, 0.2, 1, { name: 'who hears whom', look: (i, j, v) => ({ text: v ? n2(v) : '0', tone: on(i) && v ? 'k' : undefined, dim: !on(i) || !v }) }), ...sheet('h', q.H, 6, 1, { name: 'dots', look: i => ({ tone: S4[q.i][i] ? 'q' : undefined, dim: !S4[q.i][i] }) }), note('eq', 8.05, 3, '='), ...sheet('z', q.Z, 8.9, 1, { name: 'new', tap: true, say: 'new numbers', look: (i, j, v) => ({ text: n2(v, 1), tone: on(i) ? 'v' : undefined, ring: on(i) }) })] }; },
      tap: (s, c) => ({ row4: c.i }),
      rows: s => { const q = t4(s); return [['Dot', LETTERS[q.i]], ['First new number', `<b>${n2(q.Z[q.i][0])}</b>`]]; }, worked: s => { const q = t4(s); return S4[q.i].map((v, j) => [v, q.H[j][0]]).filter(e => e[0]).map(([v, h]) => `${n2(v)} · ${n2(h)}`).join(' + '); },
      more: 'The full layer is <i>H′ = σ(Â · H · W)</i>. Â is the left table, H the numbers of the dots, W a table that is <b>learned</b> and the same for all dots, and σ bends the result, for example by setting negative numbers to zero. For the last two parts you can build a circuit below.',
      controls: [{ key: 'first4', label: 'First number of dot A', min: 0, max: 9, step: 1 }],
      try: { say: 'click the row of a dot that does not hear A at all.', show: { row4: 4 }, ok: s => S4[Math.round(within(s.row4, 0, 4))][0] === 0, won: 'Now change A with the slider. This row does not care.' } },
    { name: 'Learn from two names', title: 'Two are known, fourteen are not', ...DESK,
      text: 'A club has two circles. You asked only <b>two</b> people (ringed) which circle they belong to. A small network with two layers learns from these two and guesses the rest. It knows nothing about the others except <b>who their friends are</b>. Press Play. This is real training, in your browser.',
      draw: s => { const q = l5(s); return [segs('l', E5.flatMap(([a, b]) => [TWO.P[a], TWO.P[b]]), 'soft', { w: 1.8, alpha: 0.7 }), { ...dots('d', TWO.P, 'q', { size: 12 }), to: 'k', mix: q.p }, dots('m', [TWO.P[6], TWO.P[10]], 'ink', { size: 18, hollow: true })]; },
      rows: s => { const q = l5(s); return [['Right', q.right, { max: 16, col: 'k' }], ['Error on the two', q.loss, { max: 1, col: 'v' }]]; },
      more: 'Learning from few names and many lines is called <b>semi-supervised</b>. It works because friends are often alike. If people in your net mostly know people who are <b>different</b> from them, averaging does harm, and you need other rules. The weights start at random. With an unlucky start, one or two dots near the middle stay wrong.',
      controls: [{ key: 'train5', label: 'Training steps', min: 0, max: 60, step: 1 }], sweep: { key: 'train5', path: [0, 25], ms: 3500, whole: true },
      try: { say: 'train until all 16 are right.', show: { train5: 60 }, ok: s => l5(s).right === 16, won: 'Two answers were enough, because the net did the rest.' } },
    { name: 'Ask only a few', title: 'A star with a million fans', ...DESK,
      text: 'The dot in the middle has 40 fans, and each fan again has 40. For two rounds you would need <b>1,641</b> dots, just to work out one. With a million fans it is hopeless. So ask only a <b>few</b>, chosen by chance. How wrong is their average?',
      draw: s => { const q = a6(s), P = round(40, 1.95), on = new Set(q.pick); return [segs('l', q.pick.flatMap(i => [[0, 2.4], P[i]]), 'soft', { w: 1.6 }), { ...dots('f', P, 'q', { size: P.map((_, i) => (on.has(i) ? 9 : 4)) }), to: 'k', mix: FANS6 }, { ...dots('c', [[0, 2.4]], 'q', { size: 19 }), to: 'k', mix: [Stat.mean(q.pick.map(i => FANS6[i]))] }]; },
      rows: s => { const q = a6(s); return [['Dots for two rounds', `<b>${q.load.toLocaleString('en-US')}</b>`], ['Usually wrong by', q.off * 100, { max: 25, col: 'v' }]]; }, worked: 'In percent, on average over 300 tries.',
      more: 'This is the idea of <b>GraphSAGE</b>. It also learns a <b>rule</b> for asking, and not a fixed place for every dot. So it can handle somebody who joined the net today. In every training step other friends are drawn, so small mistakes cancel out over time.',
      controls: [{ key: 'ask6', label: 'Fans asked', min: 1, max: 40, step: 1 }], sweep: { key: 'ask6', path: [40, 1], ms: 5000, whole: true },
      try: { say: 'load at most 150 dots, and be wrong by less than 6%.', show: { ask6: 11 }, ok: s => { const q = a6(s); return q.load <= 150 && q.off < 0.06; }, won: 'About a dozen friends say nearly the same as all of them.' } },
    { name: 'Add, average or largest?', title: 'What gets lost', ...DESK,
      text: 'Two dots receive different bags of messages. Blue says <b>1</b>, orange says <b>3</b>. Can the dots notice the difference? The <b>average</b> forgets how many there were. The <b>largest</b> forgets almost everything. Change the bags and watch who can still tell them apart.',
      draw: s => { const q = bags7(s), bag = (id, L, x) => [slab(id + 's', [x - 1.4, x + 1.4, 2.5, 4.4], 'soft', { alpha: 0.5 }), ...L.map((v, i) => dots(id + i, [[x - 0.96 + 0.64 * (i % 4), 3.95 - 0.95 * Math.floor(i / 4)]], v === 1 ? 'q' : 'k', { size: 12 })), ...L.map((v, i) => tag(id + 't' + i, x - 0.96 + 0.64 * (i % 4), 3.95 - 0.95 * Math.floor(i / 4), String(v), { col: 'card', size: 15 }))]; return [...bag('a', q.A, -1.6), ...bag('b', q.B, 1.6), ...['add', 'mean', 'max'].flatMap((k, i) => [tag('n' + k, 0, 1.95 - 0.6 * i, { add: 'added', mean: 'average', max: 'largest' }[k], { size: 15 }), tag('l' + k, -1.6, 1.95 - 0.6 * i, n2(q.r[k][0]), { size: 19, col: q.same(k) ? 'soft' : 'ink' }), tag('r' + k, 1.6, 1.95 - 0.6 * i, n2(q.r[k][1]), { size: 19, col: q.same(k) ? 'soft' : 'ink' })])]; },
      rows: s => { const q = bags7(s); return [['Bags are', q.equal ? 'the same' : '<b>different</b>'], ['Who notices', q.equal ? 'nothing to notice' : ['add', 'mean', 'max'].filter(k => !q.same(k)).map(k => ({ add: 'adding', mean: 'average', max: 'largest' }[k])).join(', ') || 'nobody']]; },
      more: 'Adding is the best of the three, but on plain numbers it can fail too: 1 + 1 + 1 is the same as 3. If you first give every kind of message its own place in a list, then no two bags have the same sum. The network <b>GIN</b> does that: it adds up, and lets a small network prepare the numbers.',
      controls: [{ key: 'la', label: 'Left, blue', min: 0, max: 4, step: 1 }, { key: 'lb', label: 'Left, orange', min: 0, max: 4, step: 1 }, { key: 'ra', label: 'Right, blue', min: 0, max: 4, step: 1 }, { key: 'rb', label: 'Right, orange', min: 0, max: 4, step: 1 }],
      try: { say: 'make two different bags that only adding can tell apart.', show: { la: 1, lb: 1, ra: 2, rb: 2 }, ok: s => { const q = bags7(s); return !q.equal && !q.same('add') && q.same('mean') && q.same('max'); }, won: 'Twice as many of each. Average and largest see nothing.' } },
    { name: 'Two nets, one colour', title: 'What no message can tell', ...DESK,
      text: 'Are these two nets the same? A clever test: all dots start with one colour. In each round a dot gets a new colour from <b>its own</b> and the <b>colours around it</b>. If the two sides have different colours, the nets are different. Try all three pairs.',
      draw: s => { const q = w8(s); return [...web('w', q.p.P, q.p.E, { size: 12, w: 2.4, tone: i => PAINT8[q.c[i] % 5] }), segs('m', [[0, 1.2], [0, 4]], 'soft', { w: 1.2, alpha: 0.6 })]; },
      rows: s => { const q = w8(s); return [['Colours', q.kinds], ['Told apart?', q.apart ? '<b>yes</b>, they are different' : 'not yet']]; },
      more: 'This is the test of <b>Weisfeiler and Lehman</b>. A network that passes messages can never tell more than this test. In the last pair every dot has exactly two friends, so all look alike forever, although one net is a ring of six and the other two triangles. The next lesson gives the dots an address, and the problem is gone.',
      controls: [{ key: 'rounds8', label: 'Rounds', min: 0, max: 4, step: 1 }, { type: 'choice', key: 'pair8', label: 'Pair', options: [['easy', 'Ring and chain'], ['tricky', 'Two rings with a bridge'], ['hard', 'Ring and two triangles']] }], sweep: { key: 'rounds8', path: [0, 3], ms: 4500, whole: true },
      try: { say: 'find the pair that still fools the test after four rounds.', show: { pair8: 'hard', rounds8: 4 }, ok: s => { const q = w8(s); return q.k === 4 && !q.apart; }, won: 'You see it at once. The dots, who only know their neighbours, never do.' } },
    { name: 'Too much talking', title: 'In the end all say the same', ...DESK,
      text: 'More rounds mean a wider view. So why not fifty? Because everybody averages, again and again, and in the end <b>all dots have the same number</b>. Then nobody can tell them apart. A cure: in every round, mix in a little of your <b>very first number</b>.',
      draw: s => { const q = b9(s); return [segs('l', TOWN.E.flatMap(([a, b]) => [TOWN.P[a], TOWN.P[b]]), 'soft', { w: 2, alpha: 0.7 }), { ...dots('d', TOWN.P, 'q', { size: 12 }), to: 'k', mix: q.x }]; },
      rows: s => [['How different', b9(s).wide * 100, { max: 40, col: 'v' }]], worked: 'The spread of the numbers. Zero means that all are equal.',
      more: 'The problem is called <b>over-smoothing</b>. It is why many graph networks have only two to four layers, while networks for pictures have hundreds. Other cures: hand on the results of all layers and not only the last one, or leave out some lines by chance while training.',
      controls: [{ key: 'layers9', label: 'Rounds', min: 0, max: 60, step: 1 }, { key: 'keep9', label: 'Keep of the first number', min: 0, max: 0.5, step: 0.05, show: x => pct(x, 0) }], sweep: { key: 'layers9', path: [0, 60], ms: 6000, whole: true },
      try: { say: 'talk for 50 rounds or more, and keep a spread of at least 15.', show: { layers9: 50, keep9: 0.3 }, ok: s => s.layers9 >= 49.5 && b9(s).wide >= 0.15, won: 'They listened to everyone and are still themselves.' } },
    { name: 'One answer for all', title: 'Shrink the net to a dot', ...DESK,
      text: 'Is this molecule poisonous? That is <b>one</b> answer for the <b>whole</b> net. So all dots must become one. You can do it in steps: first every group becomes one dot, then the groups become one. What you use, sum, average or largest, decides what survives.',
      draw: s => { const q = g10(s), at = i => (q.l === 0 ? P10[i] : q.l === 1 ? MID10[Math.floor(i / 4)] : [0, 2.7]), v = i => (q.l === 0 ? VAL10[i] : q.l === 1 ? q.G[Math.floor(i / 4)] : q.one), cols = ['q', 'k', 'v']; return [segs('l', (q.l < 2 ? E10 : [[0, 0]]).flatMap(([a, b]) => [at(a), at(b)]), 'soft', { w: 2.4 }), ...VAL10.map((_, i) => dots('d' + i, [at(i)], q.l === 2 ? 'ink' : cols[Math.floor(i / 4)], { size: [13, 24, 34][q.l] })), ...VAL10.map((_, i) => tag('t' + i, at(i)[0], at(i)[1], q.l === 0 || (q.l === 1 && i % 4 === 0) || i === 0 ? n2(v(i), 1) : '', { col: 'card', size: [15, 19, 22][q.l] })), ...(q.twice === 2 ? [tag('x2', 2.9, 4.55, 'twice', { size: 16, col: 'v' })] : [])]; },
      rows: s => { const q = g10(s); return [['Answer', `<b>${n2(q.all)}</b>`], ['For the net only once', n2(q.one)]]; },
      more: 'If the network <b>learns</b> which dots belong together, it is called <b>DiffPool</b>. A cheaper way keeps only the dots with the best scores. For the weight of a molecule you need the sum, since a longer one is heavier. For "does it contain a dangerous part?" the largest value is better.',
      controls: [{ key: 'level10', label: 'Shrink', min: 0, max: 2, step: 1 }, { type: 'choice', key: 'rule10', label: 'Rule', options: [['mean', 'Average'], ['sum', 'Sum'], ['max', 'Largest']] }, { type: 'choice', key: 'size10', label: 'The net is there', options: [['one', 'Once'], ['two', 'Twice']] }], sweep: { key: 'level10', path: [0, 2], ms: 4000, whole: true },
      try: { say: 'shrink to one dot, with a rule that notices when the net is there twice.', show: { level10: 2, rule10: 'sum', size10: 'two' }, ok: s => { const q = g10(s); return q.l === 2 && q.twice === 2 && q.all !== q.one; }, won: 'Average and largest would have said the same as before.' } },
    { name: 'Find the missing line', title: 'Paris is to France as ...', ...DESK, hint: 'Drag the ringed tip.',
      text: 'A net of facts: "The capital of France is Paris." Give every country and every town a place on a map. Then "capital of" should be <b>one arrow</b> that fits all of them. Drag it until it leads from France, Japan and Egypt to their capitals. For <b>Peru</b> nobody told us the answer.',
      draw: s => { const q = r11(s); return [...LAND11.flatMap(([n, p], i) => [dots('c' + i, [p], 'q', { size: 8 }), tag('ct' + i, p[0], p[1] - 0.32, n, { size: 14, col: 'q' })]), ...TOWN11.flatMap(([n, p], i) => [dots('t' + i, [p], 'k', { size: 8 }), tag('tt' + i, p[0], p[1] + 0.32, n, { size: 14, col: 'k' })]), ...LAND11.map(([, p], i) => arrow('a' + i, p, V.add(p, q.r), i === 3 ? 'v' : 'ink', '', { w: 3, ...(i ? {} : { grab: 'tip11' }) }))]; },
      rows: s => { const q = r11(s); return [['Misses by', q.miss, { max: 3, col: 'v' }], ['Capital of Peru?', `<b>${q.guess}</b>`]]; },
      more: 'This is <b>TransE</b>. For "is married to" one arrow is a bad idea, because it would have to lead there and back. <b>RotatE</b> uses a turn instead: half a turn, done twice, leads home. Networks for nets with several kinds of lines have one table of weights for every kind (<b>R-GCN</b>).',
      try: { say: 'miss by less than 0.15, and read off the capital of Peru.', show: { tip11: [-0.28, 2.67] }, ok: s => r11(s).miss < 0.15, won: 'Nobody told the computer about Lima. The arrow did.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Teach a net with a few taps</h2><p>Three groups, but the computer does not know them. <b>Tap a dot</b> to tell it the group: blue, orange or pink. Then let it learn. How few taps do you need until everybody is right? The small number in the ring shows what you told it.</p><div class="pick"><span>The groups are</span><div id="mess15"><button data-k="2">Clear</button><button data-k="7">Mixed</button><button data-k="14">A real mess</button></div></div><div class="row"><span>Right</span><span class="bar"><b id="okbar15" style="left:0;width:0;background:var(--k)"></b></span><span id="ok15"></span></div><div class="row pair"><span>Your taps</span><span class="n" id="taps15"></span></div><p id="hear15" aria-live="polite"></p><p><button id="teach15" class="solid">Learn</button> <button id="again15" class="quiet">Forget everything</button></p></div>
      <canvas id="club15" style="aspect-ratio:1.05" role="img" aria-label="A net with three groups"></canvas></div>`,
    mount() {
      const E = easel($('club15')), C = $('club15'), COL = ['q', 'k', 'v'], n = 30, TRUE = Sig.make(n, i => Math.floor(i / 10)), HOME = [[0.28, 0.29], [0.73, 0.3], [0.5, 0.76]]; let cross = 7, told = {}, P = null, L = [], pos = [], raf = 0, note = '';
      const make = () => { const r = Stat.rng(40 + cross); L = []; for (let g = 0; g < 3; g++) for (let i = 0; i < 10; i++) { L.push([10 * g + i, 10 * g + (i + 1) % 10]); if (i % 2) L.push([10 * g + i, 10 * g + (i + 3 + Math.floor(3 * r())) % 10]); } for (let k = 0; k < cross; ) { const a = Math.floor(n * r()), b = Math.floor(n * r()); if (TRUE[a] !== TRUE[b]) { L.push([a, b]); k++; } } pos = TRUE.map((g, i) => [HOME[g][0] + (0.19 + 0.02 * (i % 2)) * Math.cos(TAU * (i % 10) / 10 + g), HOME[g][1] + 0.19 * Math.sin(TAU * (i % 10) / 10 + g)]); };
      const said = i => { const v = [0, 1, 2].map(c => P[c][i]), m = Math.max(...v); return m > 0 ? v.indexOf(m) : -1; };
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const at = p => [p[0] * w, p[1] * h], hue = COL.map(E.hue), soft = E.hue('soft'), line = E.hue('line'), card = E.hue('card'), ink = E.hue('ink'); L.forEach(([a, b]) => E.line([at(pos[a]), at(pos[b])], line, 2)); pos.forEach((p, i) => { const g = P ? said(i) : -1, x = at(p); E.dot(x, 13, g < 0 ? soft : hue[g]); if (P && g >= 0 && g !== TRUE[i]) { E.line([[x[0] - 5, x[1] - 5], [x[0] + 5, x[1] + 5]], card, 3); E.line([[x[0] - 5, x[1] + 5], [x[0] + 5, x[1] - 5]], card, 3); } if (i in told) { E.dot(x, 13, hue[TRUE[i]]); E.c.beginPath(); E.c.arc(...x, 18, 0, 7); E.c.strokeStyle = ink; E.c.lineWidth = 2.5; E.c.stroke(); E.text(String(TRUE[i] + 1), x[0], x[1] + 1, card, 'center'); } }); };
      const tell = () => { const right = P ? TRUE.filter((g, i) => said(i) === g).length : Object.keys(told).length; $('ok15').textContent = `${right} of ${n}`; $('okbar15').style.width = right / n * 100 + '%'; $('taps15').textContent = Object.keys(told).length; $('hear15').textContent = note; $('teach15').disabled = !Object.keys(told).length; [...$('mess15').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === cross)); draw(); };
      const learn = () => { cancelAnimationFrame(raf); const A = Net.table(n, L), ids = Object.keys(told).map(Number), logs = [0, 1, 2].map(c => Net.learn(A, ids.map(i => [i, +(TRUE[i] === c)]), { steps: 80, rate: 0.5, seed: 3 + c })), t0 = performance.now(); const tick = t => { if (!$('club15')) return; const k = Math.min(80, Math.max(0, Math.floor((t - t0) / 25))); P = logs.map(l => l[k].p); const right = TRUE.filter((g, i) => said(i) === g).length, groups = new Set(ids.map(i => TRUE[i])).size; note = k < 80 ? `Learning, step ${k} of 80` : right === n ? `All right, with ${ids.length} ${ids.length === 1 ? 'tap' : 'taps'}.` : groups < 3 ? 'It has never heard of some group. Tap a dot there.' : 'Not everybody yet. Tap one of the crosses.'; tell(); if (k < 80) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); };
      const reset = () => { cancelAnimationFrame(raf); told = {}; P = null; note = 'Tap a dot to start.'; make(); tell(); };
      C.onclick = e => { const p = E.at(e); let best = -1, low = 26; pos.forEach((q, i) => { const d = Math.hypot((p[0] - q[0]) * C.clientWidth, (p[1] - q[1]) * C.clientHeight); if (d < low) { low = d; best = i; } }); if (best < 0) return; cancelAnimationFrame(raf); if (best in told) delete told[best]; else told[best] = 1; P = null; note = Object.keys(told).length ? 'Now press "Learn", or tap more dots.' : 'Tap a dot to start.'; tell(); };
      $('teach15').onclick = learn; $('again15').onclick = reset; $('mess15').onclick = e => { const b = e.target.closest('button'); if (b) { cross = +b.dataset.k; reset(); } };
      reset(); return () => { if ($('club15')) draw(); };
    } },
  builder: {
    inputs: { S: { name: 'Who hears whom', cls: 'q', about: 'A table with one row for every dot. Each row says how much it hears from the others.', get: s => s.Sb }, H: { name: 'Dots', cls: 'k', about: 'Two numbers for each of three dots.', get: s => s.Hb }, W: { name: 'Weights', cls: 'v', about: 'The learned table, the same for all dots.', get: s => s.Wb }, h: { name: 'Myself', cls: 'q', about: 'The numbers of one dot.', get: s => s.hb }, a: { name: 'Friend 1', cls: 'k', about: 'A message.', get: s => s.nb }, b: { name: 'Friend 2', cls: 'k', about: 'Another message.', get: s => s.mb }, c: { name: 'Country', cls: 'q', about: 'The place of a country.', get: s => s.hd }, r: { name: 'Capital of', cls: 'v', about: 'The arrow for "capital of".', get: s => s.rl }, t: { name: 'Town', cls: 'k', about: 'The place of a town.', get: s => s.tl } },
    vary: ['Sb', 'Hb', 'Wb', 'hb', 'nb', 'mb', 'hd', 'rl', 'tl'], blocks: ['matmul', 'relu', 'add', 'sub', 'length', 'sigmoid', 'scale'],
    tasks: [
      { name: 'One whole layer', say: 'Multiply "who hears whom" by the dots, then by the weights, and set negative numbers to zero.', goal: s => M.map(M.mul(M.mul(s.Sb, s.Hb), s.Wb), x => Math.max(0, x)), recipe: { m: ['matmul', 'S', 'H'], w: ['matmul', 'm', 'W'], f: ['relu', 'w'], o: ['out', 'f'] }, remove: ['w'], done: 'That is a complete graph convolution, for any number of dots.' },
      { name: 'Add up friends', say: 'Add the two messages, and then add yourself.', goal: s => V.add(V.add(s.nb, s.mb), s.hb), recipe: { p: ['add', 'a', 'b'], q: ['add', 'p', 'h'], o: ['out', 'q'] }, remove: ['p'], done: 'Swap the two friends. The result does not change.' },
      { name: 'Is it the capital?', say: 'Country plus arrow, minus town. How long is what is left?', goal: s => V.len(V.sub(V.add(s.hd, s.rl), s.tl)), recipe: { p: ['add', 'c', 'r'], d: ['sub', 'p', 't'], l: ['length', 'd'], o: ['out', 'l'] }, remove: ['d'], done: 'The shorter, the more likely the fact is true.' },
    ] },
  code: s => `import numpy as np
rng = np.random.default_rng(0)

def fair(A):                       # the table of a GCN
    B = A + np.eye(len(A))
    d = B.sum(1)
    return B / np.sqrt(np.outer(d, d))

# 1. one round for all dots at once
A = np.zeros((5, 5))
for i, j in ${py(E4)}:
    A[i, j] = A[j, i] = 1
H = np.array(${py(t4(s).H)}, float)
print((fair(A) @ H).round(2))

# 2. learn two groups from two names
E = ${py(E5)}
A = np.zeros((16, 16))
for i, j in E:
    A[i, j] = A[j, i] = 1
S, n = fair(A), 16
W, v = rng.normal(0, 0.4, (n, 4)), rng.normal(0, 0.6, 4)
known, truth = [6, 10], np.array([0.0, 1.0])
for step in range(1500):
    h = np.tanh(S @ W)
    p = 1 / (1 + np.exp(-(S @ h @ v)))
    e = np.zeros(n); e[known] = (p[known] - truth) / 2
    b = S @ e
    gv, gW = h.T @ b, S @ (np.outer(b, v) * (1 - h ** 2))
    v -= 0.5 * gv; W -= 0.5 * gW
print("right: %d of 16" % np.sum((p > 0.5) == (np.arange(16) > 7)))

# 3. what a bag of messages keeps
left, right = np.array(${py(bags7(s).A.length ? bags7(s).A : [0])}), np.array(${py(bags7(s).B.length ? bags7(s).B : [0])})
for name, f in [("add", np.sum), ("average", np.mean), ("largest", np.max)]:
    print("%-8s %.2f %.2f" % (name, f(left), f(right)))

# 4. too much talking
line = np.diag(np.ones(9), 1) + np.diag(np.ones(9), -1) + np.eye(10)
mean, first = line / line.sum(1, keepdims=True), rng.random(10)
keep = ${n2(within(s.keep9, 0, 0.5))}
x = first
for step in range(${Math.round(within(s.layers9, 0, 60))}):
    x = (1 - keep) * mean @ x + keep * first
print("spread: %.4f, at the start %.4f" % (x.std(), first.std()))`,
  about: '<p>The topics follow the original: message passing, graph convolution, asking a few friends, what sums and averages can tell apart, over-smoothing, shrinking a net, several kinds of lines and missing lines. The round you can stop, the hub that shouts, the training from two names, the bags, the pairs of nets, the map of capitals, the net you teach with taps and the block builder are additions.</p>',
});
}
