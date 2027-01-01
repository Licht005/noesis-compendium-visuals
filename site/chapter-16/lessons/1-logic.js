{
const yes = v => (v ? 'yes' : 'no'), CASES = [[1, 1], [1, 0], [0, 1], [0, 0]];
// Step 1: "it rains" joined with "I take an umbrella".
const JOIN1 = { and: ['and', (p, q) => p && q], or: ['or', (p, q) => p || q], xor: ['either, or', (p, q) => p !== q], if: ['if, then', (p, q) => !p || q], iff: ['exactly when', (p, q) => p === q] }, j1 = s => (JOIN1[s.join1] ? s.join1 : 'and'), truth1 = s => CASES.map(([p, q]) => +!!JOIN1[j1(s)][1](!!p, !!q)), at1 = s => whole(s.row1, 0, 3);
// Step 2: the learner builds another sentence for "not both".
const mine2 = s => CASES.map(([p, q]) => { const a = s.left2 === 'not' ? !p : !!p, b = s.right2 === 'not' ? !q : !!q; return +(s.join2 === 'and' ? a && b : a || b); }), goal2 = CASES.map(([p, q]) => +!(p && q)), off2 = s => mine2(s).filter((v, i) => v !== goal2[i]).length;
// Step 3: who likes whom. Row likes column.
const NAMES3 = ['Ama', 'Ben', 'Cem', 'Dia', 'Eli'], likes3 = s => s.like3.map(r => r.map(Chip.bit)), each3 = A => A.every(r => r.some(v => v)), star3 = A => A[0].some((_, j) => A.every(r => r[j]));
// Step 4: ten dominoes with one wider gap after the fifth.
const fall4 = s => { const g = within(s.gap4, 0.3, 1.5), X = Sig.make(10, i => -2.6 + 0.42 * i + (i > 4 ? g - 0.42 : 0)); return { g, X, n: s.push4 !== 'yes' ? 0 : g < 0.9 ? 10 : 5 }; };
// Step 6: birthdays by month.
const group6 = Stat.keep((n, k) => { const r = Stat.rng(40 + k), C = Array(12).fill(0), M = Sig.make(n, () => { const m = Math.floor(12 * r()); return [m, C[m]++]; }); return { M, top: Math.max(...C) }; }), g6 = s => group6(whole(s.people6, 2, 24), whole(s.mix6, 0, 9));
// Step 7: the house that you draw without lifting the pen. The walk is kept as letters.
const HOUSE7 = { A: [-1.4, 0.7], B: [1.4, 0.7], C: [1.4, 2.9], D: [-1.4, 2.9], E: [0, 4.3] }, LINES7 = ['AB', 'BC', 'CD', 'AD', 'AC', 'BD', 'CE', 'DE'], pair7 = (a, b) => [a, b].sort().join(''), done7 = w => w.split('').slice(1).map((c, i) => pair7(w[i], c)), next7 = w => 'ABCDE'.split('').filter(c => !w || (LINES7.includes(pair7(w.at(-1), c)) && !done7(w).includes(pair7(w.at(-1), c))));
// Step 8: seven countries.
const MAP8 = ['AAABBBB', 'AACCBBD', 'AECCCDD', 'EEECFFD', 'EEGGFFD', 'GGGGGFF'], LAND8 = 'ABCDEFG', NEAR8 = (() => { const S = new Set(); MAP8.forEach((r, i) => r.split('').forEach((c, j) => { for (const d of [MAP8[i + 1]?.[j], r[j + 1]]) if (d && d !== c) S.add(pair7(c, d)); })); return [...S]; })(), paint8 = s => s.paint8.map(v => whole(v, 0, 3)), clash8 = P => NEAR8.filter(([a, b]) => { const x = P[LAND8.indexOf(a)], y = P[LAND8.indexOf(b)]; return x && x === y; });
// Step 9: a problem of size 64 is cut into `a` problems of half the size, and again.
const cut9 = s => { const a = whole(s.parts9, 1, 4), L = Sig.make(7, k => ({ n: a ** k, size: 64 / 2 ** k, work: a ** k * 64 / 2 ** k })); return { a, L, all: L.reduce((t, l) => t + l.work, 0), top: Math.max(...L.map(l => l.work)) }; }, GROW9 = ['', 'like n', 'like n · log n', 'like n to the power 1.58', 'like n · n'];
// Step 10: halve it if it is even, else three times plus one.
const hail10 = n => { const out = [n]; while (out.at(-1) !== 1 && out.length < 500) { const x = out.at(-1); out.push(x % 2 ? 3 * x + 1 : x / 2); } return out; }, h10 = s => hail10(whole(s.from10, 2, 60));
// Step 11: an oracle that claims to know whether a program stops.
const PROG11 = { ten: ['Count to ten', () => 'stops'], ever: ['Count for ever', () => 'never stops'], other: ['Do the opposite', say => (say === 'stops' ? 'never stops' : 'stops')] }, o11 = s => { const p = PROG11[s.prog11] || PROG11.ten, say = s.say11 === 'never stops' ? 'never stops' : 'stops', does = p[1](say); return { p, say, does, right: say === does }; };
// Step 12: pick numbers that add up to the target.
const BAG12 = [19, 34, 8, 27, 41, 12, 5, 22, 38, 16], GOAL12 = 100, pick12 = s => s.pick12.map(Chip.bit), sum12 = P => BAG12.reduce((t, v, i) => t + v * P[i], 0), ANSWER12 = (() => { for (let m = 1; m < 1024; m++) { const P = Chip.bits(m, 10); if (sum12(P) === GOAL12) return P; } })(), WAYS12 = Sig.make(1024, m => +(sum12(Chip.bits(m, 10)) === GOAL12)).reduce((a, b) => a + b, 0);

Kit.add({
  id: 'logic', tab: 'True or false', title: 'Rules that even a machine can follow',
  intro: 'A computer does not understand anything. It follows rules, and the rules only know yes and no. That sounds poor, but it is enough to prove things for ever, to find out what is hard, and even to find out what no computer will ever do.',
  state: { join1: 'and', row1: 0, left2: 'yes', join2: 'and', right2: 'yes', like3: [[0, 1, 0, 0, 0], [0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 0, 0, 0]], push4: 'no', gap4: 1.2, n5: 4, two5: 'one', people6: 5, mix6: 0, walk7: '', paint8: [0, 0, 0, 0, 0, 0, 0], parts9: 3, from10: 6, prog11: 'ten', say11: 'stops', pick12: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  steps: [
    { name: 'A promise', title: 'When is a sentence a lie?', mode: 'grid', hint: 'Tap a row.',
      text: 'Two facts: <b>it rains</b>, and <b>I take an umbrella</b>. Each is true or false, so there are only four kinds of days. Join the facts with a small word, and every day gets an answer. Now think of a promise: "<b>If</b> it rains, <b>then</b> I take an umbrella." On which day did I lie?',
      table: s => { const T = truth1(s), r = at1(s); return { w: 8.4, h: 5.6, items: [note('a', 0, 0, 'It rains', { w: 2.6 }), note('b', 2.8, 0, 'Umbrella', { w: 2.6 }), note('c', 5.7, 0, 'Is it true?', { w: 2.6 }), ...CASES.flatMap(([p, q], i) => [[p, 0], [q, 2.8], [T[i], 5.7]].map(([v, x], k) => cell(`c${i}${k}`, x, 1.05 + 1.12 * i, yes(v), { w: 2.6, h: 1, tone: v ? (k === 2 ? 'k' : 'q') : undefined, ring: i === r, tap: true, r: i, say: `Day ${i + 1}` })))] }; },
      tap: (s, c) => ({ row1: c.r }),
      rows: s => { const [p, q] = CASES[at1(s)]; return [['This day', `${p ? 'rain' : 'no rain'}, ${q ? 'umbrella' : 'no umbrella'}`], [`With "${JOIN1[j1(s)][0]}"`, `<b>${truth1(s)[at1(s)] ? 'true' : 'false'}</b>`]]; },
      more: 'Such a list of all cases is a <b>truth table</b>. With n facts it has 2ⁿ rows. On dry days the promise counts as kept, whatever I do. It said nothing about dry days. This is called <b>vacuous truth</b>.',
      controls: [{ type: 'choice', key: 'join1', label: 'Joined with', options: Object.entries(JOIN1).map(([k, v]) => [k, v[0]]) }],
      try: { say: 'choose "if, then", and tap the only day on which the promise is broken.', show: { join1: 'if', row1: 1 }, ok: s => j1(s) === 'if' && at1(s) === 1, won: 'Rain and no umbrella. Nothing else breaks it.' } },
    { name: 'Turn a "not" around', title: 'Not both!', mode: 'grid',
      text: 'The doctor says: <b>not</b> both, sugar <b>and</b> milk. Can you say the same without "not both"? Build your own sentence with the three switches. It is the same rule only if it gives the same answer in <b>all four</b> cups.',
      table: s => { const A = mine2(s); return { w: 9, h: 5.6, items: [...['sugar', 'milk', 'the doctor', 'you'].map((t, k) => note('h' + k, 2.25 * k, 0, t, { w: 2.1 })), ...CASES.flatMap(([p, q], i) => [p, q, goal2[i], A[i]].map((v, k) => cell(`c${i}${k}`, 2.25 * k, 1.05 + 1.12 * i, k < 2 ? yes(v) : v ? 'fine' : 'no!', { w: 2.1, h: 1, tone: k === 3 ? (A[i] === goal2[i] ? 'k' : 'v') : v && k < 2 ? 'q' : undefined })))] }; },
      rows: s => [['You say', `<b>${s.left2 === 'not' ? 'no ' : ''}sugar ${s.join2 === 'and' ? 'and' : 'or'} ${s.right2 === 'not' ? 'no ' : ''}milk</b>`], ['Cups with another answer', String(off2(s))]],
      more: 'This is one of <b>De Morgan\'s laws</b>: not (p and q) is the same as (not p) or (not q). The other one: not (p or q) is the same as (not p) and (not q). Programmers use it every day to make a condition easier to read.',
      controls: [{ type: 'choice', key: 'left2', label: 'First', options: [['yes', 'sugar'], ['not', 'no sugar']] }, { type: 'choice', key: 'join2', label: 'Joined with', options: [['and', 'and'], ['or', 'or']] }, { type: 'choice', key: 'right2', label: 'Second', options: [['yes', 'milk'], ['not', 'no milk']] }],
      try: { say: 'give the same answer as the doctor in all four cups.', show: { left2: 'not', join2: 'or', right2: 'not' }, ok: s => off2(s) === 0, won: 'The "not" moved inside, and "and" became "or".' } },
    { name: 'Everybody, somebody', title: 'The order of small words', mode: 'grid', hint: 'Tap the boxes.',
      text: 'Each row shows whom a person likes. Read these two slowly. "<b>Everybody</b> likes <b>somebody</b>." "There is <b>somebody</b> whom <b>everybody</b> likes." They use the same words, but they do not mean the same. Tap hearts until the first is true and the second is not.',
      table: s => { const A = likes3(s); return { w: 8, h: 6.4, items: [note('l', 0, 0.1, 'likes', { w: 1.9 }), ...NAMES3.flatMap((t, i) => [note('r' + i, 0, 1.1 + 1.05 * i, t, { w: 1.9 }), note('c' + i, 2.1 + 1.18 * i, 0.1, t, { w: 1.1 })]), ...A.flatMap((r, i) => r.map((v, j) => cell(`x${i}${j}`, 2.1 + 1.18 * j, 1.1 + 1.05 * i, v ? '♥' : '', { w: 1.1, tone: v ? 'k' : undefined, tap: true, i, j, say: `${NAMES3[i]} ${v ? 'likes' : 'does not like'} ${NAMES3[j]}` })))] }; },
      tap: (s, c) => ({ like3: likes3(s).map((r, i) => r.map((v, j) => (i === c.i && j === c.j ? 1 - v : v))) }),
      rows: s => { const A = likes3(s); return [['Everybody likes somebody', `<b>${yes(each3(A))}</b>`], ['Somebody is liked by all', `<b>${yes(star3(A))}</b>`]]; },
      more: 'In books "for all" is written ∀ and "there is" is written ∃. The first sentence is ∀x ∃y, the second ∃y ∀x. To say that one of them is wrong, swap the word: "not everybody passed" means "there is somebody who failed".',
      try: { say: 'make the first sentence true and keep the second one false.', show: { like3: [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]] }, ok: s => { const A = likes3(s); return each3(A) && !star3(A); }, won: 'Everybody has a favourite, but there is no star.' } },
    { name: 'Dominoes', title: 'Prove it for all at once', ...DESK,
      text: 'How can you be sure of something for <b>endlessly many</b> numbers? You cannot check them all. Think of dominoes. If the <b>first</b> one falls, and <b>each one</b> knocks over the next, then all of them fall. You need both. Push, and close the gap.',
      draw: s => { const q = fall4(s); return [segs('f', [[-3.1, 1.5], [3.1, 1.5]], 'soft', { w: 3 }), ...q.X.map((x, i) => { const last = i === q.n - 1, lean = i < q.n ? (last ? 1.52 : i === 4 && q.g > 0.5 ? Math.PI / 2 - Math.acos(Math.min(1, q.g / 1.05)) * 0.9 : 1.0) : 0; return segs('d' + i, [[x, 1.56], [x + Math.sin(lean), 1.56 + Math.cos(lean)]], i < q.n ? 'k' : 'q', { w: 9 }); }), tag('t', q.X[0], 1.15, '1', { size: 15 }), tag('u', q.X[9], 1.15, '10', { size: 15 })]; },
      rows: s => [['First one falls', yes(s.push4 === 'yes')], ['Each knocks over the next', yes(fall4(s).g < 0.9)], ['Fallen', fall4(s).n, { max: 10, col: 'k' }]],
      more: 'This way to prove things is called <b>induction</b>. First: it holds for 1. Second: <i>if</i> it holds for some number k, then it also holds for k + 1. A program that calls itself works the same way. The simplest case is the first domino, the call is the push to the next.',
      controls: [{ type: 'choice', key: 'push4', label: 'Push the first one', options: [['no', 'No'], ['yes', 'Yes']] }, { key: 'gap4', label: 'Gap in the middle', min: 0.3, max: 1.5, step: 0.1 }],
      try: { say: 'make all ten fall.', show: { push4: 'yes', gap4: 0.5 }, ok: s => fall4(s).n === 10, won: 'With ten thousand dominoes you would have to do exactly the same two things.' } },
    { name: 'Two staircases', title: 'A sum without adding', ...DESK,
      text: 'How much is 1 + 2 + 3 + 4? Build a <b>staircase</b> and count the blocks. For 1,000 steps that takes a while. So put a <b>second</b> staircase upside down on top of the first. Together they form a rectangle, and its blocks are counted by <b>one</b> multiplication.',
      draw: s => { const n = whole(s.n5, 1, 9), u = Math.min(0.48, 5.6 / (n + 1)), A = Sig.make(n, i => Sig.make(n + 1, j => +(j <= i))), x = -u * (n + 1) / 2, y = 2.5 - u * n / 2, B = [x, -x, y, y + u * n]; return [heat('a', A, B, 'q', { edge: false }), ...(s.two5 === 'two' ? [heat('b', A.map(r => r.map(v => 1 - v)), B, 'k', { edge: false })] : []), segs('g', [...Sig.make(n + 1, i => [[x, y + u * i], [-x, y + u * i]]), ...Sig.make(n + 2, j => [[x + u * j, y], [x + u * j, y + u * n]])].flat(), 'card', { w: 2.5 })]; },
      rows: s => { const n = whole(s.n5, 1, 9); return [['One staircase', `<b>${n * (n + 1) / 2}</b>`], ...(s.two5 === 'two' ? [['Rectangle', `${n} × ${n + 1} = <b>${n * (n + 1)}</b>`]] : [])]; },
      more: 'So 1 + 2 + … + n = n(n + 1) ÷ 2. The dominoes prove it. It holds for 1, because 1 · 2 ÷ 2 = 1. And if it holds for k, add one more step of k + 1 blocks: k(k + 1) ÷ 2 + (k + 1) = (k + 1)(k + 2) ÷ 2, which is the same formula for k + 1.',
      controls: [{ key: 'n5', label: 'Steps', min: 1, max: 9, step: 1 }, { type: 'choice', key: 'two5', label: 'Staircases', options: [['one', 'One'], ['two', 'Two']] }], sweep: { key: 'n5', path: [1, 9], ms: 4000, whole: true },
      try: { say: 'build a rectangle of 56 blocks.', show: { n5: 7, two5: 'two' }, ok: s => s.two5 === 'two' && whole(s.n5, 1, 9) === 7, won: '7 × 8. One staircase is half of it, 28.' } },
    { name: 'Too few boxes', title: 'When must it happen?', ...DESK,
      text: 'People sit down by the <b>month</b> of their birthday. Often two share a month by chance. But with enough people it is no longer chance: it <b>must</b> happen, in every group on Earth. How many people does it take until you can be <b>sure</b> without asking anybody?',
      draw: s => { const q = g6(s), X = m => -2.86 + 0.52 * m; return [segs('b', Sig.make(12, m => [[X(m) - 0.2, 1], [X(m) + 0.2, 1]]).flat(), 'soft', { w: 4 }), ...'JFMAMJJASOND'.split('').map((t, m) => tag('m' + m, X(m), 0.65, t, { size: 14 })), ...q.M.map(([m, k], i) => dots('p' + i, [[X(m), 1.3 + 0.48 * k]], k ? 'v' : 'q', { size: 10 }))]; },
      rows: s => { const q = g6(s); return [['Two share a month here', yes(q.top > 1)], ['Sure for every group', `<b>${yes(whole(s.people6, 2, 24) > 12)}</b>`]]; },
      more: 'If you put more things than boxes into the boxes, some box gets two. This is the <b>pigeonhole principle</b>. It tells you that files cannot all be squeezed into smaller files, and that two different names must sometimes land in the same drawer of a hash table.',
      controls: [{ key: 'people6', label: 'People', min: 2, max: 24, step: 1 }, { key: 'mix6', label: 'Another group', min: 0, max: 9, step: 1 }],
      try: { say: 'find the smallest number of people for which you can be sure.', show: { people6: 13 }, ok: s => whole(s.people6, 2, 24) === 13, won: 'Twelve could still all differ. Number thirteen has no free month.' } },
    { name: 'Without lifting the pen', title: 'Draw the house', ...DESK, hint: 'Choose where the pen goes.',
      text: 'A children\'s puzzle: draw all eight lines in <b>one go</b>, and no line twice. Where you <b>start</b> decides everything. Count the lines at each corner. If a corner has an <b>odd</b> number, the pen must begin or end there.',
      draw: s => { const w = s.walk7, D = done7(w), at = w.at(-1); return [segs('l', LINES7.flatMap(([a, b]) => [HOUSE7[a], HOUSE7[b]]), 'soft', { w: 2.5, alpha: 0.7 }), segs('d', D.length ? D.flatMap(([a, b]) => [HOUSE7[a], HOUSE7[b]]) : [HOUSE7.A, HOUSE7.A], 'k', { w: 7, alpha: D.length ? 1 : 0.02 }), ...Object.entries(HOUSE7).flatMap(([k, p]) => [dots('p' + k, [p], k === at ? 'ink' : 'q', { size: 15 }), tag('t' + k, ...p, k, { col: 'card', size: 15 })])]; },
      rows: s => [['Lines drawn', `<b>${done7(s.walk7).length}</b> of 8`], ['Lines at each corner', 'A 3, B 3, C 4, D 4, E 2'], ['Pen', !s.walk7 ? 'not on the paper yet' : done7(s.walk7).length === 8 ? 'finished' : next7(s.walk7).length ? 'can go on' : '<b>stuck</b>']],
      more: 'Such a walk is called an <b>Euler path</b>. It exists only if no corner or exactly two corners have an odd number of lines, so a computer can tell at a glance. Now change one word: visit every <b>corner</b> once. That is a <b>Hamiltonian path</b>, and nobody knows a quick rule for it.',
      controls: [{ type: 'choice', key: 'walk7', label: 'Pen to', options: 'ABCDE'.split('').map(c => [c, c]), now: s => s.walk7.at(-1) || '', run: (s, c) => (next7(s.walk7).includes(c) ? { walk7: s.walk7 + c } : null) }, { type: 'button', label: 'Clean paper', run: () => ({ walk7: '' }) }, { type: 'button', label: 'One line back', run: s => ({ walk7: s.walk7.slice(0, -1) }) }],
      try: { say: 'draw the whole house in one go.', show: { walk7: 'ABCDACEDB' }, ok: s => done7(s.walk7).length === 8, won: 'You can only start at A or B, and you end at the other one.' } },
    { name: 'Three pots of paint', title: 'Neighbours need different colours', mode: 'grid', hint: 'Tap a country to change its colour.',
      text: 'Seven countries, three colours. Countries with a common <b>border</b> may not look the same. Your computer solves the same puzzle all the time: the values of a program are the countries, and the few <b>fast places</b> in the chip are the colours. Two values needed at the same time need different places.',
      table: s => { const P = paint8(s), bad = new Set(clash8(P).join('')); return { w: 7, h: 6, items: MAP8.flatMap((r, i) => r.split('').map((c, j) => { const k = LAND8.indexOf(c), first = MAP8.findIndex(q => q.includes(c)) === i && r.indexOf(c) === j; return cell(`m${i}${j}`, j, i, first ? (bad.has(c) ? c + '!' : c) : '', { tone: [undefined, 'q', 'k', 'v'][P[k]], tap: true, c: k, say: `Country ${c}` }); })) }; },
      tap: (s, c) => ({ paint8: paint8(s).map((v, k) => (k === c.c ? (v + 1) % 4 : v)) }),
      rows: s => { const P = paint8(s); return [['Painted', `${P.filter(v => v).length} of 7`], ['Borders with a clash', clash8(P).map(([a, b]) => `${a} and ${b}`).join(', ') || 'none']]; },
      more: 'Every flat map can be painted with <b>four</b> colours. That was proved in 1976 with the help of a computer. Whether <b>three</b> are enough is a hard question for large maps. For timetables it is the same: exams are countries, and two exams share a border if somebody has to sit both.',
      try: { say: 'paint all seven countries without a clash.', show: { paint8: [1, 2, 3, 1, 2, 2, 1] }, ok: s => { const P = paint8(s); return P.every(v => v) && !clash8(P).length; }, won: 'C touches all the others, so they have to take turns with the two colours that are left.' } },
    { name: 'Cut it in half', title: 'Where does the work go?', ...DESK,
      text: 'A good trick for big problems: cut them into parts of <b>half the size</b>, and cut those again. Each bar is the work of one round. What matters is how <b>many</b> parts you have to solve. With one part the work melts away. With three or four it <b>explodes</b> at the bottom.',
      draw: s => { const q = cut9(s), y = k => 4.3 - 0.58 * k, W = l => Math.max(0.02, 5.6 * l.work / q.top); return q.L.flatMap((l, k) => [slab('b' + k, [-2.4, -2.4 + W(l), y(k) - 0.2, y(k) + 0.2], 'k', { alpha: 2.4 }), ...(l.n > 1 && l.n <= 64 ? [segs('c' + k, Sig.make(l.n - 1, i => { const x = -2.4 + W(l) * (i + 1) / l.n; return [[x, y(k) - 0.21], [x, y(k) + 0.21]]; }).flat(), 'card', { w: 1.5 })] : []), tag('n' + k, -2.55, y(k), n2(l.size), { align: 'right', size: 13 })]); },
      rows: s => { const q = cut9(s); return [['Work in all rounds', `<b>${q.all.toLocaleString('en')}</b>`], ['It grows', GROW9[q.a]]]; }, worked: 'The numbers on the left are the sizes of the parts.',
      more: 'This is the <b>master theorem</b> in pictures. Sorting cards by halves needs both halves, so every round costs the same, and there are log₂ n rounds: n · log n. Three parts: Karatsuba\'s clever multiplication of long numbers. Four parts: the way you learned it at school.',
      controls: [{ key: 'parts9', label: 'Parts to solve', min: 1, max: 4, step: 1 }],
      try: { say: 'find the case in which every round costs the same.', show: { parts9: 2 }, ok: s => cut9(s).a === 2, won: 'Two halves make a whole, so nothing is gained or lost from round to round.' } },
    { name: 'Does it ever stop?', title: 'A tiny rule nobody understands', ...DESK,
      text: 'Take a number. If it is <b>even</b>, halve it. If it is <b>odd</b>, multiply by three and add one. Go on until you reach 1. Some numbers are home after a few steps, others fly up to the clouds first. Does it stop for <b>every</b> number? Nobody has been able to prove it.',
      draw: s => { const L = h10(s), top = Math.max(...L), P = [-2.7, 3, 0.8, 3.4]; return [zero('z', P), path('p', L.map((v, i) => inPane(P, i / Math.max(1, L.length - 1), v / top)), 'k', { w: 2.8 }), dots('a', [inPane(P, 0, L[0] / top)], 'ink', { size: 7 }), tag('t', -2.8, 4.2, String(top), { align: 'right', size: 13 }), tag('e', 3, 0.45, `${L.length - 1} steps`, { align: 'right', size: 14 })]; },
      rows: s => { const L = h10(s); return [['Steps until 1', L.length - 1, { max: 115, col: 'k' }], ['Highest number', Math.max(...L).toLocaleString('en')]]; },
      more: 'This is the <b>Collatz</b> problem. Computers have tried enormous amounts of numbers, and all of them came home. But trying is not proving: you need the dominoes. If even four lines of code are so mysterious, how could one program judge <b>all</b> others? See the next step.',
      controls: [{ key: 'from10', label: 'Start with', min: 2, max: 60, step: 1 }],
      try: { say: 'find a start that needs more than 100 steps.', show: { from10: 27 }, ok: s => h10(s).length > 101, won: 'Its neighbours are home after a handful of steps. There is no simple pattern.' } },
    { name: 'The stubborn program', title: 'What no computer can know', mode: 'grid',
      text: 'Somebody sells you an <b>oracle</b>. It looks at any program and says whether it will stop. Great! Then you write a small program: "Ask the oracle about me, and do the <b>opposite</b>." Whatever the oracle says, it is wrong. So such an oracle <b>cannot exist</b>.',
      table: s => { const q = o11(s); return { w: 8, h: 5.8, items: [note('a', 0, 0.1, 'The program', { w: 8 }), cell('p', 1, 0.95, q.p[0], { w: 6, h: 1, tone: 'q' }), note('b', 0, 2.3, 'The oracle says', { w: 3.8 }), note('c', 4.2, 2.3, 'What it does', { w: 3.8 }), cell('o', 0, 3.1, q.say, { w: 3.8, h: 1.1 }), cell('d', 4.2, 3.1, q.does, { w: 3.8, h: 1.1 }), cell('r', 2, 4.6, q.right ? 'right' : 'wrong!', { w: 4, h: 1, tone: q.right ? 'k' : 'v' })] }; },
      rows: s => { const q = o11(s), n = ['stops', 'never stops'].filter(v => q.p[1](v) === v).length; return [['Right answers possible', `<b>${n}</b>`]]; },
      more: 'Alan Turing proved this in 1936. It is called the <b>halting problem</b>, and it is a wall for every computer, also for a future one. Because of it there is no perfect virus scanner and no perfect tool that finds all bugs. Tools that work in many cases are still very useful.',
      controls: [{ type: 'choice', key: 'prog11', label: 'Program', options: Object.entries(PROG11).map(([k, v]) => [k, v[0]]) }, { type: 'choice', key: 'say11', label: 'The oracle says', options: [['stops', 'It stops'], ['never stops', 'It never stops']] }],
      try: { say: 'find the program for which both answers are wrong.', show: { prog11: 'other' }, ok: s => s.prog11 === 'other', won: 'One program is enough to break the promise "for every program".' } },
    { name: 'Hard to find, easy to check', title: 'The million dollar question', mode: 'grid', hint: 'Tap numbers to take them.',
      text: 'Which of these numbers add up to <b>exactly 100</b>? You may have to try a lot. But if a friend shows you an answer, you <b>check</b> it in seconds. With ten numbers there are 1,024 choices. Every new number <b>doubles</b> them. With 60 numbers a computer would be busy for ages.',
      table: s => { const P = pick12(s), t = sum12(P); return { w: 8, h: 5.4, items: [...BAG12.map((v, i) => cell('b' + i, 1.6 * (i % 5), 1.6 * Math.floor(i / 5), v, { w: 1.4, h: 1.4, tone: P[i] ? 'q' : undefined, ring: !!P[i], tap: true, i, say: `${v}, ${P[i] ? 'taken' : 'not taken'}` })), note('n', 0, 3.25, 'together', { w: 8 }), cell('s', 2.5, 4.1, t, { w: 3, h: 1.2, tone: t === GOAL12 ? 'k' : t > GOAL12 ? 'v' : undefined })] }; },
      tap: (s, c) => ({ pick12: pick12(s).map((v, i) => (i === c.i ? 1 - v : v)) }),
      rows: s => { const t = sum12(pick12(s)); return [['Sum', t, { max: 222, col: 'q' }], ['Missing', t <= GOAL12 ? n2(GOAL12 - t) : `${t - GOAL12} too much`], ['Choices to try', '1,024']]; },
      more: () => `Questions that are quick to <b>solve</b> are called <b>P</b>, questions whose answer is quick to <b>check</b> are called <b>NP</b>. Is there always a quick way to solve what is quick to check? Nobody knows, and there is a prize of one million dollars. This puzzle is <b>NP-complete</b>: a quick way for it would solve thousands of others. Here ${WAYS12} of the 1,024 choices are right.`,
      controls: [{ type: 'button', label: 'Put all back', run: () => ({ pick12: BAG12.map(() => 0) }) }],
      try: { say: 'reach exactly 100.', show: { pick12: ANSWER12 }, ok: s => sum12(pick12(s)) === GOAL12, won: 'You searched for a while. Checking took one line.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>The shortest round trip</h2><p>A parcel has to go to every place and back home. <b>Tap the dots</b> in the order you want to travel. For nine places there are 20,160 different round trips. Can you find the best one by eye?</p><div class="row pair"><span>Your trip</span><span class="n" id="mine16"></span></div><div class="row pair"><span>Best trip</span><span class="n" id="best16"></span></div><p id="note16" aria-live="polite"></p><p><button id="undo16" class="quiet">One back</button> <button id="greedy16" class="quiet">Always to the nearest</button> <button id="show16" class="quiet">Show the best</button> <button id="new16" class="solid">New map</button></p></div>
      <canvas id="trip16" style="aspect-ratio:1.15;touch-action:manipulation;background:var(--card);border:1px solid var(--line)" role="img" aria-label="Map with nine places"></canvas></div>`,
    mount() {
      const E = easel($('trip16')), C = $('trip16'); let seed = 3, P, best, way = [], shown = false, note = '';
      const fresh = () => { const r = Stat.rng(seed); P = []; while (P.length < 9) { const p = [0.08 + 0.84 * r(), 0.09 + 0.82 * r()]; if (P.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.17)) P.push(p); } best = Chip.tour(P); way = []; shown = false; note = 'Tap a dot to start there.'; }, km = x => `${Math.round(x * 100)} km`, full = () => way.length === P.length;
      const draw = () => { const [w, h] = E.begin(); if (!w) return; const at = i => [P[i][0] * w, P[i][1] * h], [ck, cq, cv, cc, ci] = ['k', 'q', 'v', 'card', 'ink'].map(E.hue); if (shown) E.line([...best.way, best.way[0]].map(at), cv, 10); if (way.length > 1) E.line([...way, ...(full() ? [way[0]] : [])].map(at), ck, 4); P.forEach((_, i) => { const k = way.indexOf(i), x = at(i); E.dot(x, 15, k < 0 ? cq : k ? ck : ci); if (k >= 0) E.text(String(k + 1), x[0], x[1] + 1, cc, 'center'); }); };
      const tell = () => { const l = full() ? Chip.around(P, way) : 0; $('mine16').textContent = full() ? km(l) : `${way.length} of 9 places`; $('best16').textContent = full() || shown ? km(best.long) : 'finish yours first'; if (full()) note = l < best.long + 1e-6 ? 'That is the best one. Well done!' : `${Math.round(100 * (l / best.long - 1)) || 'Less than 1'}% longer than the best.`; $('note16').textContent = note; $('undo16').disabled = !way.length; draw(); };
      C.onclick = e => { const [x, y] = E.at(e), w = C.clientWidth, h = C.clientHeight; let k = -1, low = 30; P.forEach((p, i) => { const d = Math.hypot((p[0] - x) * w, (p[1] - y) * h); if (d < low) { low = d; k = i; } }); if (k < 0 || way.includes(k)) return; way.push(k); note = 'And then?'; tell(); };
      $('undo16').onclick = () => { way.pop(); note = way.length ? 'And then?' : 'Tap a dot to start there.'; tell(); }; $('show16').onclick = () => { shown = !shown; tell(); }; $('new16').onclick = () => { seed++; fresh(); tell(); };
      $('greedy16').onclick = () => { way = way.length ? [way[0]] : [0]; while (!full()) { const a = P[way.at(-1)]; way.push(P.map((p, i) => [way.includes(i) ? 9 : Math.hypot(p[0] - a[0], p[1] - a[1]), i]).sort((x, y) => x[0] - y[0])[0][1]); } tell(); };
      fresh(); tell(); return () => { if ($('trip16')) draw(); };
    } },
  builder: {
    inputs: { p: { name: 'p', cls: 'q', about: 'A fact in all four cases at once: no, no, yes, yes.', get: () => [0, 0, 1, 1] }, q: { name: 'q', cls: 'k', about: 'A second fact in all four cases: no, yes, no, yes.', get: () => [0, 1, 0, 1] } },
    vary: [], blocks: ['and', 'or', 'not', 'nand'],
    tasks: [
      { name: 'If p, then q', say: 'Build a promise: it is broken only if p is 1 and q is 0. Use Not and Or.', goal: () => [1, 1, 0, 1], recipe: { n: ['not', 'p'], r: ['or', 'n', 'q'], o: ['out', 'r'] }, remove: ['n'], done: 'Either p did not happen, or q did.' },
      { name: 'Not both', say: 'Build "not both", with Not and Or only.', goal: () => [1, 1, 1, 0], recipe: { a: ['not', 'p'], b: ['not', 'q'], r: ['or', 'a', 'b'], o: ['out', 'r'] }, remove: ['r'], must: { ok: u => !u.includes('nand') && !u.includes('and'), say: 'Right answer. Now do it without And and Nand.' }, done: 'The law from step 2, as a circuit.' },
      { name: 'Exactly one', say: 'The result is 1 if exactly one of the two is 1. At least one, but not both.', goal: () => [0, 1, 1, 0], recipe: { a: ['or', 'p', 'q'], b: ['nand', 'p', 'q'], c: ['and', 'a', 'b'], o: ['out', 'c'] }, remove: ['c'], done: 'This gate is called XOR. You will need it to add numbers.' },
    ] },
  code: s => `import itertools

# 1. a truth table, and a law that holds in every row
for p, q in itertools.product([True, False], repeat=2):
    print(p, q, "| if p then q:", (not p) or q, "| law:", (not (p and q)) == ((not p) or (not q)))

# 2. for all and there is
likes = ${py(likes3(s))}
print("everybody likes somebody:", all(any(row) for row in likes))
print("somebody is liked by all:", any(all(row[j] for row in likes) for j in range(5)))

# 3. a sum without adding
n = ${whole(s.n5, 1, 9)}
print("staircase:", sum(range(1, n + 1)), "=", n * (n + 1) // 2)

# 4. work of a problem that is cut in half again and again
def work(n, parts):
    return n + (parts * work(n // 2, parts) if n > 1 else 0)
print("work:", work(64, ${cut9(s).a}))

# 5. three times plus one
x, steps = ${whole(s.from10, 2, 60)}, 0
while x != 1:
    x = 3 * x + 1 if x % 2 else x // 2
    steps += 1
print("steps until 1:", steps)

# 6. hard to find: try all choices
bag = ${py(BAG12)}
found = [c for k in range(11) for c in itertools.combinations(bag, k) if sum(c) == ${GOAL12}]
print(len(found), "choices give ${GOAL12}, for example", found[0])`,
  about: '<p>The topics follow the original: logic, "for all" and "there is", proofs, graphs, colouring, problems cut in half, what cannot be computed, and P and NP. The cups of tea, the dominoes, the staircases, the house, the map, the flying numbers, the stubborn program, the bag of numbers and the round trip are additions you can play with.</p>',
});
}
