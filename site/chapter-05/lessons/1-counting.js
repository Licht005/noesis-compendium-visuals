{
const COL = ['q', 'k', 'v', 'ink', 'soft'], C = Chance.choose, F = Chance.fact, times = (n, r) => Array.from({ length: r }, (_, i) => n - i).join(' × ');
// Step 1: a tree. Node i of N on a level sits at height tall(i, N).
const tall = (i, N) => 1.75 + 2.5 * (1 - 2 * (i + 0.5) / N), outfits = s => s.shirts * s.pants * s.shoes;
// Step 3: places for people inside two circles that overlap.
const LEFT = [-1, 2.3], RIGHT = [1, 2.3], isIn = (p, c) => V.len(V.sub(p, c)) < 1.62, seats = (ok, mid) => { const out = []; for (let i = -10; i <= 10; i++) for (let j = -6; j <= 6; j++) { const p = [mid[0] + i * 0.4, 2.3 + j * 0.4]; if (ok(p)) out.push(p); } return out.sort((a, b) => V.len(V.sub(a, mid)) - V.len(V.sub(b, mid))); };
const ONLY_A = seats(p => isIn(p, LEFT) && !isIn(p, [0.85, 2.3]), [-1.7, 2.3]), BOTH = seats(p => isIn(p, LEFT) && isIn(p, RIGHT), [0, 2.3]), ONLY_B = seats(p => isIn(p, RIGHT) && !isIn(p, [-0.85, 2.3]), [1.7, 2.3]), shared = s => Math.min(s.both, s.inA, s.inB);
// Step 4: all orders of n books. Each order is a small shelf.
const shelves = Stat.keep(n => { const all = Chance.orders(Array.from({ length: n }, (_, i) => i)), cols = Math.ceil(Math.sqrt(all.length * 1.6)), rows = Math.ceil(all.length / cols), w = 6.3 / cols, h = 5 / rows; return all.map((o, k) => ({ o, x: -3.15 + (k % cols) * w, y: 4.5 - (Math.floor(k / cols) + 1) * h, w, h })); });
// Step 6: groups of r letters, and every order of each group.
const NAMES = 'ABCDEF', teams = Stat.keep((n, r) => Chance.groups(n, r).map(g => Chance.orders(g).map(o => o.map(i => NAMES[i]).join(''))));
// Step 9: which pairs count.
const counts = (s, i, j) => (s.rep === 'yes' || i !== j) && (s.ord === 'yes' || i <= j), KINDS = { yesyes: n => [`${n}²`, n * n, 'nʳ'], yesno: n => [`${n} × ${n - 1}`, n * (n - 1), 'n! ÷ (n − r)!'], nono: n => [`${n} × ${n - 1} ÷ 2`, C(n, 2), 'n choose r'], noyes: n => [`${n + 1} × ${n} ÷ 2`, C(n + 1, 2), '(n + r − 1) choose r'] }, sort = s => KINDS[s.ord + s.rep](s.kn);
// Step 10: scoops from four flavours, as stars and bars. `bars` holds the places of the three bars.
const FLAV = ['vanilla', 'mango', 'cocoa', 'mint'], bars = s => { const all = Chance.groups(s.scoops + 3, 3); return all[s.mix % all.length]; }, cone = s => { const b = [-1, ...bars(s), s.scoops + 3]; return FLAV.map((_, i) => b[i + 1] - b[i] - 1); };
// Step 11: passwords of a given length, and how long a machine needs that tries ten billion every second.
const SIGNS = { dig: ['Digits', 10], low: ['Small letters', 26], all: ['All keys', 94] }, YEAR = 365.25 * 86400, secs = s => SIGNS[s.sign][1] ** s.len / 1e10;
const long = t => (t < 1 ? 'less than a second' : t < 60 ? `${n2(t, 0)} seconds` : t < 3600 ? `${n2(t / 60, 0)} minutes` : t < 86400 ? `${n2(t / 3600, 0)} hours` : t < YEAR ? `${n2(t / 86400, 0)} days` : `${many(t / YEAR)} years`);

Kit.add({
  id: 'counting', tab: 'Counting', title: 'Counting',
  intro: 'To know how likely something is, first count what can happen. A few simple rules save you from listing it all.',
  names: { pas: 'Row and place' },
  state: { shirts: 3, pants: 4, shoes: 1, cars: 3, trains: 2, inA: 9, inB: 7, both: 3, books: 3, club: 6, roles: 2, gn: 4, gr: '2', fold: 0, pas: [5, 2], men: 1, women: 1, kn: 4, ord: 'yes', rep: 'yes', scoops: 3, mix: 4, sign: 'low', len: 6 },
  steps: [
    { name: 'And: multiply', title: 'One choice after another', ...CHART,
      text: 'You own some shirts, pants and shoes. Every shirt goes with every pair of pants, and every one of those with every pair of shoes. Follow the branches: each path from left to right is one outfit. So you <b>multiply</b> the numbers of choices.',
      draw: s => { const a = s.shirts, b = a * s.pants, c = b * s.shoes, X = [-3.1, -1.5, 0.7, 2.9], at = f => Array.from({ length: a }, (_, i) => f(i)); return [...at(i => segs('a' + i, [[X[0], 1.75], [X[1], tall(i, a)]], COL[i], { w: 3 })), ...at(i => segs('b' + i, Array.from({ length: s.pants }, (_, j) => [[X[1], tall(i, a)], [X[2], tall(i * s.pants + j, b)]]).flat(), COL[i], { w: 2.2 })), ...at(i => segs('c' + i, Array.from({ length: s.pants * s.shoes }, (_, k) => [[X[2], tall(i * s.pants + Math.floor(k / s.shoes), b)], [X[3], tall(i * s.pants * s.shoes + k, c)]]).flat(), COL[i], { w: 1.6 })), ...at(i => dots('s' + i, [[X[1], tall(i, a)]], COL[i], { size: 9 })), ...at(i => dots('p' + i, Array.from({ length: s.pants }, (_, j) => [X[2], tall(i * s.pants + j, b)]), COL[i], { size: 6 })), ...at(i => dots('o' + i, Array.from({ length: s.pants * s.shoes }, (_, k) => [X[3], tall(i * s.pants * s.shoes + k, c)]), COL[i], { size: c > 24 ? 3 : 4.5 })), dots('r', [[X[0], 1.75]], 'ink', { size: 6 }), tag('ts', X[1], 4.7, 'shirts', { size: 15 }), tag('tp', X[2], 4.7, 'pants', { size: 15 }), tag('to', X[3] - 0.1, 4.7, 'shoes', { size: 15 })]; },
      rows: s => [['Outfits', `${s.shirts} × ${s.pants} × ${s.shoes} = <b>${outfits(s)}</b>`]], worked: 'This is the <b>multiplication rule</b>. It works for any number of choices.',
      controls: [{ key: 'shirts', label: 'Shirts', min: 1, max: 4, step: 1 }, { key: 'pants', label: 'Pants', min: 1, max: 4, step: 1 }, { key: 'shoes', label: 'Pairs of shoes', min: 1, max: 3, step: 1 }], sweep: { key: 'shoes', path: [1, 3], ms: 3500, whole: true },
      try: { say: 'reach 24 outfits.', show: { shirts: 3, pants: 4, shoes: 2 }, ok: s => outfits(s) === 24, won: 'For example 3 × 4 × 2. The order of the choices makes no difference.' } },
    { name: 'Or: add', title: 'One way or the other', ...CHART,
      text: 'You travel from X to Y. You can take one of the roads by car <b>or</b> one of the lines by train. You cannot do both at once, so nothing is counted twice. In that case you simply <b>add</b>.',
      draw: s => { const arc = (id, h, col) => path(id, span(0, 1, 30).map(u => [-2.5 + 5 * u, 1.9 + h * Math.sin(Math.PI * u)]), col, { w: 3.5 }); return [...Array.from({ length: s.cars }, (_, i) => arc('c' + i, 0.35 + i * 0.5, 'q')), ...Array.from({ length: s.trains }, (_, i) => arc('t' + i, -0.35 - i * 0.5, 'k')), dots('e', [[-2.5, 1.9], [2.5, 1.9]], 'ink', { size: 12 }), tag('x', -2.95, 1.9, 'X', { col: 'ink', size: 20 }), tag('y', 2.95, 1.9, 'Y', { col: 'ink', size: 20 }), tag('ct', -2.6, 4.3, 'by car', { col: 'q', size: 16 }), tag('tt', -2.6, -0.5, 'by train', { col: 'k', size: 16 })]; },
      rows: s => [['Ways to travel', `${s.cars} + ${s.trains} = <b>${s.cars + s.trains}</b>`]], worked: s => `This is the <b>addition rule</b>. For a round trip you choose twice, so you multiply again: ${s.cars + s.trains} × ${s.cars + s.trains} = ${(s.cars + s.trains) ** 2}.`,
      controls: [{ key: 'cars', label: 'Roads', min: 0, max: 5, step: 1 }, { key: 'trains', label: 'Train lines', min: 0, max: 5, step: 1 }],
      try: { say: 'make 7 ways to travel, most of them by train.', show: { cars: 2, trains: 5 }, ok: s => s.cars + s.trains === 7 && s.trains > s.cars, won: 'A hint for later: “and” often means multiply, “or” often means add.' } },
    { name: 'Overlap', title: 'Do not count anyone twice', ...CHART,
      text: 'In a class of 24, some play guitar and some sing. How many do at least one of the two? If you add both numbers, the people in the middle are counted <b>twice</b>. So take them away once. This is called <b>inclusion-exclusion</b>.',
      draw: s => { const b = shared(s), ring = (id, c, col) => area(id, span(0, 2 * Math.PI, 48).map(t => [c[0] + 1.62 * Math.cos(t), c[1] + 1.62 * Math.sin(t)]), col, { alpha: 0.8 }), rest = 24 - (s.inA + s.inB - b); return [ring('A', LEFT, 'q'), ring('B', RIGHT, 'k'), dots('a', ONLY_A.slice(0, s.inA - b), 'q', { size: 6 }), dots('b', ONLY_B.slice(0, s.inB - b), 'k', { size: 6 }), dots('ab', BOTH.slice(0, b), 'v', { size: 6 }), dots('n', Array.from({ length: rest }, (_, i) => [-3 + (i % 12) * 0.36, 0.05 - Math.floor(i / 12) * 0.36]), 'soft', { size: 4 }), tag('ta', -1.7, 4.35, `guitar ${s.inA}`, { col: 'q', size: 16 }), tag('tb', 1.7, 4.35, `singing ${s.inB}`, { col: 'k', size: 16 }), tag('tn', 1.6, 0.05, 'neither', { align: 'left' })]; },
      rows: s => [['At least one', `${s.inA} + ${s.inB} − ${shared(s)} = <b>${s.inA + s.inB - shared(s)}</b>`], ['Neither', `24 − ${s.inA + s.inB - shared(s)} = ${24 - s.inA - s.inB + shared(s)}`]], worked: s => (s.both > shared(s) ? `Only ${shared(s)} can do both here, because the smaller group is no larger.` : 'The pink dots belong to both circles.'),
      more: 'Mathematicians write |A ∪ B| = |A| + |B| − |A ∩ B|. The sign ∪ means “in A or in B or in both”, and ∩ means “in both”.',
      controls: [{ key: 'inA', label: 'Play guitar', min: 0, max: 12, step: 1 }, { key: 'inB', label: 'Sing', min: 0, max: 12, step: 1 }, { key: 'both', label: 'Do both', min: 0, max: 12, step: 1 }], sweep: { key: 'both', path: [0, 7, 3], ms: 5000, whole: true },
      try: { say: 'find a class in which 10 play guitar, 8 sing, and only 12 do at least one of the two.', show: { inA: 10, inB: 8, both: 6 }, ok: s => s.inA === 10 && s.inB === 8 && s.both === 6, won: '10 + 8 is 18. That is 6 too many, so 6 must do both.' } },
    { name: 'Factorial', title: 'How many orders are there?', ...CHART,
      text: 'In how many orders can you put books on a shelf? Any of the n books can go first. Then n − 1 are left for the second place, then n − 2, down to 1. Multiply them all and you get the <b>factorial</b>, written <b>n!</b>. Every order is drawn here.',
      draw: s => { const all = shelves(s.books), n = s.books; return [...Array.from({ length: n }, (_, b) => segs('b' + n + b, all.flatMap(c => { const x = c.x + c.w * (0.14 + 0.72 * (c.o.indexOf(b) + 0.5) / n); return [[x, c.y + c.h * 0.16], [x, c.y + c.h * 0.8]]; }), COL[b], { w: [0, 18, 15, 11, 5.5, 2.6][n] })), segs('f' + n, all.flatMap(c => [[c.x + c.w * 0.06, c.y + c.h * 0.06], [c.x + c.w * 0.94, c.y + c.h * 0.06]]), 'soft', { w: 1.3, alpha: 0.6 })]; },
      rows: s => [[`${s.books}!`, `${times(s.books, s.books)} = <b>${F(s.books)}</b>`]], worked: 'This grows very fast. 10 books have 3,628,800 orders. 20 books have more than 2.4 × 10¹⁸.',
      more: 'By convention 0! = 1: there is exactly one way to arrange nothing. The fast growth is why computers cannot just try every order. The experiment below lets you feel it.',
      controls: [{ key: 'books', label: 'Books', min: 1, max: 5, step: 1 }], sweep: { key: 'books', path: [1, 4], ms: 6000, whole: true },
      try: { say: 'how many books do you need for more than 100 orders?', show: { books: 5 }, ok: s => s.books === 5, won: '5! is already 120.' } },
    { name: 'Permutation', title: 'Pick some, and the order matters', ...CHART,
      text: 'A club picks a president, a vice president and so on. Each column shows who is still free for that role. After every pick there is one person less. An ordered pick like this is a <b>permutation</b>: Ann as president and Ben as vice is not the same as the reverse.',
      draw: s => { const ROLE = ['president', 'vice', 'treasurer', 'secretary'], X = j => (j - (s.roles - 1) / 2) * 1.7, Y = i => 4 - i * 0.37; return Array.from({ length: s.roles }, (_, j) => [dots('f' + j, Array.from({ length: s.club - j }, (_, i) => [X(j), Y(i + j)]), COL[j], { size: 6.5 }), ...(j ? [segs('x' + j, Array.from({ length: j }, (_, i) => [[X(j) - 0.09, Y(i) - 0.09], [X(j) + 0.09, Y(i) + 0.09], [X(j) - 0.09, Y(i) + 0.09], [X(j) + 0.09, Y(i) - 0.09]]).flat(), 'soft', { w: 2 }), tag('m' + j, X(j) - 0.85, 0, '×', { size: 20 })] : []), tag('t' + j, X(j), 4.6, ROLE[j], { size: 14 }), tag('n' + j, X(j), 0, String(s.club - j), { col: COL[j], size: 22 })]).flat(); },
      rows: s => [['Ways', `${times(s.club, s.roles)} = <b>${many(Chance.perm(s.club, s.roles))}</b>`], ['With factorials', `${s.club}! ÷ ${s.club - s.roles}!`]], worked: 'The general formula is <b>P(n, r) = n! ÷ (n − r)!</b>. The division cuts the long product off after r numbers.',
      controls: [{ key: 'club', label: 'People in the club', min: 4, max: 10, step: 1 }, { key: 'roles', label: 'Roles', min: 1, max: 4, step: 1 }], sweep: { key: 'roles', path: [1, 4], ms: 5000, whole: true },
      try: { say: 'find a club and a number of roles that give 720 ways.', show: { club: 10, roles: 3 }, ok: s => Chance.perm(s.club, s.roles) === 720, won: '10 × 9 × 8 = 720.' } },
    { name: 'Combination', title: 'Pick some, and the order does not matter', ...CHART,
      text: 'Now you only want a team. AB and BA are the same team. Each line below holds one team in all its orders. Press Play and the orders fold together, until one is left per team. This unordered pick is a <b>combination</b>, read “n choose r”.',
      draw: s => { const all = teams(s.gn, +s.gr), h = Math.min(0.62, 4.6 / all.length), wide = +s.gr === 3 ? 1.02 : 1.5; return all.flatMap((o, i) => [area('b' + s.gr + i, [[-2.95, 0], [-2.1, 0], [-2.1, h * 0.86], [-2.95, h * 0.86]].map(([x, y]) => [x, y + 4.3 - (i + 0.93) * h]), 'v', { alpha: 0.9 * s.fold, edge: false }), ...o.map((t, j) => tag(`t${s.gr}${i}.${j}`, -2.52 + j * wide * (1 - s.fold), 4.3 - (i + 0.5) * h, t, { col: j ? 'soft' : 'ink', size: 16, alpha: j ? 1 - s.fold : 1 }))]); },
      rows: s => [['Ordered picks', `${times(s.gn, +s.gr)} = ${Chance.perm(s.gn, +s.gr)}`], ['Orders per team', `${s.gr}! = ${F(+s.gr)}`], ['Teams', `${Chance.perm(s.gn, +s.gr)} ÷ ${F(+s.gr)} = <b>${C(s.gn, +s.gr)}</b>`]], worked: 'As a formula: <b>n! ÷ (r! × (n − r)!)</b>. A committee of 3 out of 10 people can be formed in 720 ÷ 6 = 120 ways.',
      controls: [{ key: 'gn', label: 'People', min: 3, max: 5, step: 1 }, { type: 'choice', key: 'gr', label: 'Team size', options: [['2', '2'], ['3', '3']] }, { key: 'fold', label: 'Fold the orders', min: 0, max: 1, step: 0.01, show: x => pct(x, 0) }], sweep: { key: 'fold', path: [0, 1], ms: 3000 },
      try: { say: 'how many teams of 2 can 5 people form? Fold the orders to see.', show: { gn: 5, gr: '2', fold: 1 }, ok: s => s.gn === 5 && s.gr === '2' && s.fold > 0.98, won: '20 ordered picks make 10 teams. Teams of 3 also come out at 10: choosing 3 to go is choosing 2 to stay.' } },
    { name: 'Pascal’s triangle', title: 'All the “n choose r” in one picture', mode: 'grid', hint: 'Click a number.',
      text: 'Row n, place r holds “n choose r”, both counted from 0. Every number is the sum of the two above it. The reason: look at one person. Either they are <b>in</b> the team, and you choose the rest, or they are <b>out</b>, and you choose everyone from the others.',
      table: ({ pas: [n, r] }) => ({ w: 9, h: 9, items: Array.from({ length: 9 }, (_, i) => Array.from({ length: i + 1 }, (_, j) => ({ id: `c${i}.${j}`, i, j, x: 4 - i / 2 + j, y: i, text: String(C(i, j)), tone: i === n && j === r ? 'v' : i === n - 1 && (j === r || j === r - 1) ? 'k' : i === n ? 'q' : '', ring: i === n && j === r, tap: true, say: `${i} choose ${j} is ${C(i, j)}` }))).flat() }),
      tap: (s, c) => ({ pas: [c.i, c.j] }), rows: ({ pas: [n, r] }) => [[`${n} choose ${r}`, `<b>${C(n, r)}</b>`], ['From above', n === 0 ? 'the start' : r === 0 || r === n ? '1, at the edge' : `${C(n - 1, r - 1)} + ${C(n - 1, r)}`], [`Whole row ${n}`, `adds up to 2${up(n)} = ${2 ** n}`]],
      worked: ({ pas: [n, r] }) => `If you toss ${n || 'no'} ${n === 1 ? 'coin' : 'coins'}, ${C(n, r)} of the ${2 ** n} results ${C(n, r) === 1 ? 'has' : 'have'} exactly ${r} heads.`,
      more: 'These numbers are also called <b>binomial coefficients</b>. They are the reason why falling balls pile up in the middle in <a href="../chapter-04/#sampling">chapter 4</a>: more paths lead there.',
      try: { say: 'in how many ways can you choose 3 people out of 8? Find it in the triangle.', show: { pas: [8, 3] }, ok: s => s.pas[0] === 8 && s.pas[1] === 3, won: '56. The same number stands at place 5, because the triangle is symmetric.' } },
    { name: 'A committee', title: 'Break a hard count into easy ones', ...CHART,
      text: 'A club has 8 men and 6 women. How many committees have exactly this many of each? Choose the men, then the women. Each group of men fits with each group of women, so multiply the two counts.',
      draw: s => { const row = (id, n, on, y, col) => [dots(id + 'n', Array.from({ length: n - on }, (_, i) => [(on + i - (n - 1) / 2) * 0.72, y]), 'soft', { size: 9, alpha: 0.45 }), dots(id + 'y', Array.from({ length: on }, (_, i) => [(i - (n - 1) / 2) * 0.72, y]), col, { size: 13 })]; return [...row('m', 8, s.men, 3.5, 'q'), ...row('w', 6, s.women, 1.4, 'k'), tag('mt', 0, 4.25, `${s.men} of 8 men: ${C(8, s.men)} ways`, { col: 'q', size: 17 }), tag('wt', 0, 2.15, `${s.women} of 6 women: ${C(6, s.women)} ways`, { col: 'k', size: 17 }), tag('t', 0, 0.2, `${C(8, s.men)} × ${C(6, s.women)} = ${many(C(8, s.men) * C(6, s.women))}`, { col: 'ink', size: 24 })]; },
      rows: s => [['Size', `${s.men + s.women} people`], ['Committees', `<b>${many(C(8, s.men) * C(6, s.women))}</b>`]], worked: 'Splitting a problem into separate choices and multiplying is the standard trick of counting.',
      controls: [{ key: 'men', label: 'Men', min: 0, max: 8, step: 1 }, { key: 'women', label: 'Women', min: 0, max: 6, step: 1 }], sweep: { key: 'men', path: [0, 8, 1], ms: 6000, whole: true },
      try: { say: 'a committee has 5 people. Which mix of men and women can be chosen in the most ways?', show: { men: 3, women: 2 }, ok: s => s.men === 3 && s.women === 2, won: '56 × 15 = 840. If all 5 are drawn at random, this mix is also the most likely one.' } },
    { name: 'Four kinds', title: 'Two questions decide the formula', mode: 'grid',
      text: 'Pick two letters. Before you count, ask two things. Does the <b>order</b> matter? May a letter be picked <b>again</b>? The table holds every first and second pick, and only the clear cells count.',
      table: s => ({ w: s.kn + 1.2, h: s.kn + 1.2, items: [note('f', 0, 0, '', { w: 1, h: 1 }), ...Array.from({ length: s.kn }, (_, i) => [note('r' + i, 0, 1.2 + i, NAMES[i], { w: 1, tone: 'q' }), note('c' + i, 1.2 + i, 0, NAMES[i], { w: 1, tone: 'k' })]).flat(), ...Array.from({ length: s.kn * s.kn }, (_, k) => { const i = Math.floor(k / s.kn), j = k % s.kn, on = counts(s, i, j); return { id: `p${i}${j}`, x: 1.2 + j, y: 1.2 + i, text: NAMES[i] + NAMES[j], tone: on ? (i === j ? 'v' : 'q') : '', dim: !on }; })] }),
      hint: 'Rows: first pick. Columns: second pick.', rows: s => [['Pairs that count', `${sort(s)[0]} = <b>${sort(s)[1]}</b>`], ['Formula', sort(s)[2]]], worked: s => ({ yesyes: 'Like a PIN: 4 digits from 10 make 10⁴ = 10,000.', yesno: 'Like gold and silver: nobody can win both.', nono: 'Like a team of two.', noyes: 'Like two scoops of ice cream: twice the same is fine, and the order in the cup does not matter.' })[s.ord + s.rep],
      controls: [{ type: 'choice', key: 'ord', label: 'Does the order matter?', options: [['yes', 'Yes'], ['no', 'No']] }, { type: 'choice', key: 'rep', label: 'May you pick the same again?', options: [['yes', 'Yes'], ['no', 'No']] }, { key: 'kn', label: 'Letters', min: 2, max: 6, step: 1 }], sweep: { key: 'kn', path: [2, 6], ms: 5000, whole: true },
      try: { say: 'six people all shake hands with each other once. How many handshakes are that?', show: { kn: 6, ord: 'no', rep: 'no' }, ok: s => s.kn === 6 && s.ord === 'no' && s.rep === 'no', won: '15. A with B is the same handshake as B with A, and nobody shakes their own hand.' } },
    { name: 'Stars and bars', extra: true, title: 'Scoops, counted with two signs', ...CHART,
      text: 'You want some scoops from four flavours, and repeats are fine. Write each scoop as a dot and put a <b>bar</b> between one flavour and the next. Now every mix is a row of dots and three bars. To count the mixes, count the places where the bars can stand.',
      draw: s => { const n = s.scoops + 3, b = bars(s), X = i => (i - (n - 1) / 2) * 0.72, cup = cone(s); let f = 0; const st = []; for (let i = 0; i < n; i++) if (b.includes(i)) f++; else st.push([X(i), 3.4, f]); return [...st.map(([x, y, f], i) => dots('s' + i, [[x, y]], COL[f], { size: 12 })), ...b.map((p, i) => path('b' + i, [[X(p), 2.9], [X(p), 3.9]], 'ink', { w: 5 })), ...FLAV.flatMap((t, i) => [tag('f' + i, (i - 1.5) * 1.6, 0.1, t, { col: COL[i], size: 15 }), dots('c' + i, Array.from({ length: cup[i] }, (_, k) => [(i - 1.5) * 1.6, 0.5 + k * 0.38]), COL[i], { size: 9 })]), path('g', [[-3.1, 0.28], [3.1, 0.28]], 'soft', { w: 1.6 })]; },
      rows: s => [['This mix', cone(s).map((n, i) => (n ? `${n} ${FLAV[i]}` : '')).filter(Boolean).join(', ')], ['All mixes', `${s.scoops + 3} choose 3 = <b>${C(s.scoops + 3, 3)}</b>`]], worked: s => `${s.scoops} ${s.scoops === 1 ? 'dot' : 'dots'} and 3 bars fill ${s.scoops + 3} places. Choose 3 of them for the bars.`,
      more: 'In general it is (n + r − 1) choose r for r picks from n kinds. Choosing the places of the bars or those of the dots gives the same number.',
      controls: [{ key: 'scoops', label: 'Scoops', min: 1, max: 5, step: 1 }, { type: 'button', label: 'Next mix', run: s => ({ mix: (s.mix + 1) % C(s.scoops + 3, 3) }) }], sweep: { key: 'mix', path: [4, 14], ms: 7000, whole: true },
      try: { say: 'with 3 scoops, step through until all of them have the same flavour.', show: { scoops: 3, mix: 0 }, ok: s => s.scoops === 3 && Math.max(...cone(s)) === 3, won: 'Then two bars stand side by side, with nothing between them. 4 of the 20 mixes are of this kind.' } },
    { name: 'Passwords', title: 'Why length beats everything', ...CHART,
      text: 'A password is an ordered pick with repeats, so there are <b>nʳ</b> of them: kinds of sign to the power of the length. Every extra sign multiplies the count again. The scale below goes up in powers of ten, and a bar that grows by one step means ten times as many.',
      draw: s => { const X = d => d * 0.195 - 3.1; return [...Object.entries(SIGNS).flatMap(([k, [name, n]], i) => { const y = 3.6 - i * 1.35, x = X(Math.log10(n) * s.len), on = k === s.sign; return [area('b' + k, [[X(0), y - 0.3], [x, y - 0.3], [x, y + 0.3], [X(0), y + 0.3]], on ? 'k' : 'q', { alpha: on ? 2.8 : 1.2 }), tag('n' + k, X(0), y + 0.53, `${name}: ${n} signs`, { align: 'left', col: on ? 'k' : 'soft', size: 15 })]; }), path('y', [[X(17.5), 0], [X(17.5), 4.5]], 'v', { w: 2.5, dash: [6, 6] }), tag('yt', X(17.5), 4.75, 'one year of guessing', { col: 'v', size: 14 }), ...ruler('x', X, [0, 10, 20, 30], { show: d => '10' + up(d), name: 'number of passwords' })]; },
      rows: s => [['Passwords', `${SIGNS[s.sign][1]}${up(s.len)} = ${many(SIGNS[s.sign][1] ** s.len)}`], ['Time to try all', long(secs(s))]], worked: 'We assume a machine that tries ten billion passwords per second. Real speeds differ a lot.',
      more: s => `Of all passwords with 4 small letters, 26 × 25 × 24 × 23 = 358,800 have no letter twice. That is 79% of the 456,976. Do not use a real word or name: such passwords are tried first, however long they are.`,
      controls: [{ key: 'len', label: 'Length', min: 1, max: 16, step: 1 }, { type: 'choice', key: 'sign', label: 'Made of', options: Object.entries(SIGNS).map(([k, v]) => [k, v[0]]) }], sweep: { key: 'len', path: [1, 16], ms: 7000, whole: true },
      try: { say: 'use small letters only. What is the shortest length that takes more than a year?', show: { sign: 'low', len: 13 }, ok: s => s.sign === 'low' && s.len === 13, won: '13 random small letters. With all 94 signs it takes 9.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Find the shortest tour</h2><p>A van starts at the large dot, visits every stop and returns. Which order is shortest? The computer tries <b>all</b> of them. Add stops with a click on the map, or drag them, and see how quickly the work explodes.</p>
      <div class="pick"><div id="tour"><button data-n="go">Try every order</button><button data-n="less">Remove a stop</button><button data-n="new">New map</button></div></div><p id="toured" aria-live="polite"></p><p id="wait"></p></div>
      <div><canvas id="map" style="aspect-ratio:1.25" role="img" aria-label="A map with stops and the shortest tour found so far. Click to add a stop"></canvas></div></div>`,
    mount() {
      const A = easel($('map')), canvas = $('map'), MAX = 10; let stops = [], best = null, least = Infinity, tried = 0, total = 0, now = null, frame = 0, grip = -1, moved = false, walk = null;
      const fresh = n => { const spot = () => [0.08 + Math.random() * 0.84, 0.08 + Math.random() * 0.84]; stops = []; while (stops.length < n) { let p = spot(); for (let i = 0; i < 60 && stops.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.15); i++) p = spot(); stops.push(p); } }, clear = () => { cancelAnimationFrame(frame); frame = 0; best = now = walk = null; least = Infinity; tried = 0; total = F(stops.length - 1) / 2; };
      const dist = (a, b) => Math.hypot((a[0] - b[0]) * 1.25, a[1] - b[1]), size = o => o.reduce((d, k, i) => d + dist(stops[i ? o[i - 1] : 0], stops[k]), dist(stops[o.at(-1)], stops[0]));
      // Goes through all orders one by one. A tour and its reverse are the same, so only one of them is tried.
      function* orders(left, done = []) { if (!left.length) { if (done[0] < done.at(-1)) yield done; return; } for (let i = 0; i < left.length; i++) yield* orders([...left.slice(0, i), ...left.slice(i + 1)], [...done, left[i]]); }
      function draw() {
        const [w, h] = A.begin(); if (!w) return; const P = p => [p[0] * w, p[1] * h], loop = o => [stops[0], ...o.map(i => stops[i]), stops[0]].map(P); A.c.fillStyle = A.hue('bg'); A.c.fillRect(0, 0, w, h);
        if (now && frame) A.line(loop(now), A.hue('soft'), 1.5); if (best) A.line(loop(best), A.hue('k'), 4); stops.forEach((p, i) => A.dot(P(p), i ? 8 : 13, A.hue(i ? 'q' : 'ink')));
        $('toured').innerHTML = `<b>${stops.length}</b> places: ${stops.length - 1}! ÷ 2 = <b>${many(total)}</b> different tours.<br>${tried ? `Tried ${many(tried)}. ${frame ? 'Searching' : 'Done, this is the shortest'}.` : 'Not tried yet.'}`;
        $('wait').textContent = `At a million tours per second, ${stops.length < 15 ? '15 places' : ''} would take ${long(F(14) / 2 / 1e6)}, and 20 places ${long(F(19) / 2 / 1e6)}.`;
      }
      function tick() { frame = 0; if (!canvas.isConnected) return; for (let i = 0, n = Math.max(1, Math.ceil(total / 150)); i < n; i++) { const o = walk.next(); if (o.done) { draw(); return; } now = o.value; tried++; const d = size(now); if (d < least) { least = d; best = now; } } frame = requestAnimationFrame(tick); draw(); }
      const run = () => { clear(); walk = orders(stops.slice(1).map((_, i) => i + 1)); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { for (const o of walk) { tried++; const d = size(o); if (d < least) { least = d; best = o; } } draw(); } else { frame = requestAnimationFrame(tick); } };
      $('tour').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n === 'go') return run(); if (n === 'less' && stops.length > 4) stops.pop(); else if (n === 'new') fresh(stops.length); else return; clear(); draw(); };
      canvas.onpointerdown = e => { const p = A.at(e); canvas.setPointerCapture(e.pointerId); moved = false; grip = stops.findIndex(q => dist(p, q) < 0.07); if (grip < 0) { if (stops.length < MAX) { stops.push(p); clear(); draw(); } else { $('toured').textContent = `${MAX} places are the limit here, with 181,440 tours. Remove one first.`; } } };
      canvas.onpointermove = e => { if (grip < 0) return; stops[grip] = A.at(e); if (!moved) clear(); moved = true; draw(); }; canvas.onpointerup = canvas.onpointercancel = () => { grip = -1; };
      fresh(7); clear(); draw(); return draw;
    } },
  builder: {
    inputs: { n: { name: 'n!', cls: 'q', about: 'The factorial of the number of people from step 5.', get: s => F(Math.abs(s.club)) }, m: { name: '(n − r)!', cls: 'k', about: 'The factorial of those who are not picked.', get: s => F(Math.abs(s.club - s.roles)) }, r: { name: 'r!', cls: 'v', about: 'In how many orders the picked ones can stand.', get: s => F(Math.abs(s.roles)) },
      a: { name: 'Guitar', cls: 'q', about: 'How many play guitar in step 3.', get: s => s.inA }, b: { name: 'Singing', cls: 'k', about: 'How many sing in step 3.', get: s => s.inB }, c: { name: 'Both', cls: 'v', about: 'How many do both.', get: s => shared(s) } },
    vary: ['club', 'roles', 'inA', 'inB', 'both'], blocks: ['times', 'divide', 'add', 'sub'],
    tasks: [
      { name: 'Ordered picks', say: 'Compute the number of ordered picks: n! ÷ (n − r)!.', goal: s => F(Math.abs(s.club)) / F(Math.abs(s.club - s.roles)), recipe: { p: ['divide', 'n', 'm'], o: ['out', 'p'] }, remove: ['p'], done: 'Mind which one goes on top.' },
      { name: 'Teams', say: 'Compute n choose r: n! ÷ (r! × (n − r)!).', goal: s => F(Math.abs(s.club)) / (F(Math.abs(s.roles)) * F(Math.abs(s.club - s.roles))), recipe: { t: ['times', 'r', 'm'], p: ['divide', 'n', 't'], o: ['out', 'p'] }, remove: ['t'], done: 'You can also divide twice in a row. It gives the same.' },
      { name: 'At least one', say: 'How many play guitar or sing or do both? Add the groups, then take away what was counted twice.', goal: s => s.inA + s.inB - shared(s), recipe: { s: ['add', 'a', 'b'], d: ['sub', 's', 'c'], o: ['out', 'd'] }, remove: ['d'], done: 'The same rule holds for chances, as the next lesson shows.' },
    ] },
  code: s => `from itertools import combinations, permutations, product
from math import comb, factorial, perm
import numpy as np

# and: multiply, or: add
print("outfits", ${s.shirts} * ${s.pants} * ${s.shoes}, " routes", ${s.cars} + ${s.trains})

# orders of ${s.books} books, by formula and by listing them all
print(factorial(${s.books}), len(list(permutations(range(${s.books})))))

# ordered picks and teams of ${s.roles} out of ${s.club}
n, r = ${s.club}, ${s.roles}
print("ordered", perm(n, r), len(list(permutations(range(n), r))))
print("teams  ", comb(n, r), len(list(combinations(range(n), r))))
print("ratio  ", perm(n, r) // comb(n, r), "=", factorial(r))

# ${s.men} of 8 men and ${s.women} of 6 women
print("committees", comb(8, ${s.men}) * comb(6, ${s.women}))

# Pascal's triangle: each row is the last one plus itself, shifted by one
row = np.array([1])
for _ in range(${s.pas[0] > 0 ? Math.abs(Math.round(s.pas[0])) : 0}):
    row = np.append(row, 0) + np.insert(row, 0, 0)
print(row, row.sum())

# passwords of length 4 from 26 letters, with and without repeats
print(26**4, perm(26, 4), perm(26, 4) / 26**4)

# ${s.scoops} scoops from 4 flavours
mixes = {tuple(sorted(p)) for p in product(range(4), repeat=${s.scoops})}
print("mixes", len(mixes), comb(${s.scoops} + 3, ${s.scoops}))`,
  about: '<p>The outfits, the routes, factorials, permutations, combinations, the committee of 3 men and 2 women, the four kinds of counting and the scoops follow the original. Pascal’s triangle, the class with guitar and singing, the password times, the tour experiment and the block builder are additions. The speed of ten billion guesses per second is an assumption, picked to make the point.</p>',
});
}
