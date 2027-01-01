// Checks the chapter on computing and operating systems: every step of its lessons, the tools behind them, and what the lessons claim.
const A = require('assert'), { Chip, Stat, lessons } = require('./lessons.js')('chapter-16');
const near = (a, b, e = 1e-9) => A(Math.abs(a - b) <= e, `${a} is not ${b}`), same = (a, b) => A.strictEqual(JSON.stringify(a), JSON.stringify(b)), r = Stat.rng(16), make = (n, f) => Array.from({ length: n }, (_, i) => f(i)), dice = n => Math.floor(n * r());

// Bits. Every number of eight bits comes back, the signed reading is the one of JavaScript, and adding carries correctly.
for (let n = 0; n < 256; n++) { const B = Chip.bits(n, 8); A.strictEqual(Chip.value(B), n); A.strictEqual(Chip.signed(B), n << 24 >> 24); }
for (let a = 0; a < 64; a++) for (let b = 0; b < 64; b++) { const { sum, carry } = Chip.add(Chip.bits(a, 6), Chip.bits(b, 6)); A.strictEqual(Chip.value([carry[0], ...sum]), a + b); }
// Rounding to 23 places is what Math.fround does, and the numbers of a small format lie in order.
for (let t = 0; t < 2000; t++) { const x = (r() - 0.5) * 10 ** (dice(20) - 8); A.strictEqual(Chip.fit(x, 23), Math.fround(x)); }
for (const e of [2, 3, 4, 5]) { const L = Chip.floats(e, 6 - e); A(L.every((v, i) => !i || v > L[i - 1])); A.strictEqual(L.filter(v => v >= 1 && v < 2).length, 2 ** (6 - e)); }
// Gates out of NAND do what their names say.
for (const a of [0, 1]) for (const b of [0, 1]) for (const [k, want] of [['not', 1 - a], ['and', a & b], ['or', a | b], ['xor', a ^ b]]) A.strictEqual(Chip.nands(Chip.NANDS[k], a, b).at(-1), want);

// The tiny processor multiplies by adding, and notices a program that never stops.
const times = [['add', 'C', 'A'], ['sub', 'B', 1], ['jump', 'B', 0]];
for (let a = 0; a < 9; a++) for (let b = 1; b < 9; b++) A.strictEqual(Chip.run(times, { A: a, B: b }).reg.C, a * b); A(!Chip.run([['jump', 'B', 0]], { B: 1 }).ended);
// On the assembly line no station ever has two commands, and the second command waits for its number.
for (const hand of [true, false]) { const T = Chip.line(6, { hand }); for (let k = 0; k < 5; k++) A.strictEqual(new Set(T.map(q => q[k])).size, 6); T.forEach(q => q.forEach((t, k) => A(!k || t > q[k - 1]))); A(hand ? T[1][2] > T[0][2] : T[1][1] >= T[0][4]); }

// Caches and pages, next to a slow version written in another way.
const slowPages = (list, f, rule) => { let F = [], n = 0; list.forEach((p, t) => { if (F.includes(p)) { if (rule === 'rest') F = [...F.filter(q => q !== p), p]; return; } n++; if (F.length === f) { if (rule === 'best') { const far = q => { const i = list.slice(t + 1).indexOf(q); return i < 0 ? 1e9 : i; }; const worst = Math.max(...F.map(far)); F.splice(F.findIndex(q => far(q) === worst), 1); } else F.shift(); } F.push(p); }); return n; };
const faults = (L, f, k) => Chip.pages(L, f, k).filter(v => !v.hit).length;
for (let t = 0; t < 300; t++) { const L = make(25, () => dice(6)), f = 2 + dice(4); for (const k of ['old', 'rest', 'best']) { A.strictEqual(faults(L, f, k), slowPages(L, f, k)); A(faults(L, f, 'best') <= faults(L, f, k)); } A(faults(L, f + 1, 'rest') <= faults(L, f, 'rest')); A.strictEqual(Chip.cache(L, { ways: f }).filter(v => !v.hit).length, faults(L, f, 'rest')); }
// Two cores never read an old number, and only one of them may ever hold a new one alone.
for (let t = 0; t < 400; t++) { const E = []; for (let k = 0; k < 12; k++) { const e = 'rw'[dice(2)] + (1 + dice(2)); E.push(e); const q = Chip.cores(E), me = q.c[+e[1] - 1], st = q.c.map(c => c.st).join(''); A.strictEqual(me.v, q.n); A(!/^(M[^I]|[^I]M|E[^I]|[^I]E)$/.test(st), st); if (!st.includes('M')) A.strictEqual(q.ram, q.n); } }

// Schedules give every job exactly its time, never before it arrives, and no rule beats "least work left".
for (let t = 0; t < 300; t++) {
  const J = make(5, i => [i ? dice(9) : 0, 1 + dice(6)]), best = Chip.plan(J, 'left').mean;
  for (const k of ['first', 'short', 'left', 'turns']) { const p = Chip.plan(J, k, 1 + dice(3)); J.forEach(([at, long], i) => { A.strictEqual(p.run.filter(v => v === i).length, long); A(p.run.indexOf(i) >= at); A.strictEqual(p.end[i], p.run.lastIndexOf(i) + 1); }); A(p.mean >= best - 1e-9); }
}
same(Chip.fair([1, 2, 1], 400).got, [100, 200, 100]);
// Two people with three moves each: of all twenty orders only two give the right answer.
{ const all = (a, b) => (!a && !b ? [''] : [...(a ? all(a - 1, b).map(q => 'A' + q) : []), ...(b ? all(a, b - 1).map(q => 'B' + q) : [])]), L = all(3, 3); A.strictEqual(L.length, 20); same(L.filter(o => Chip.race(o).box === 7), ['AAABBB', 'BBBAAA']); }
// At the round table two neighbours never eat together. With equal manners all of them starve, with one exception nobody does.
for (const k of ['left', 'odd', 'four']) { const L = Chip.dinner(k, 200); L.forEach(q => q.eat.forEach((e, i) => A(!(e && q.eat[(i + 1) % 5])))); A.strictEqual(L.at(-1).stuck, k === 'left'); A(L.at(-1).meals.every(m => (k === 'left' ? m === 0 : m > 5))); }
A(Chip.circle([['a', 'b'], ['b', 'c'], ['c', 'a']]) && !Chip.circle([['a', 'b'], ['b', 'c'], ['a', 'c']]));
near(Chip.amdahl(0.1, 1e12), 10, 1e-6); near(Chip.gustafson(0.1, 64), 57.7);

// The small compiler agrees with JavaScript, before and after tidying up, and its steps leave exactly one number on the pile.
const say = d => (d > 3 || r() < 0.3 ? (r() < 0.3 ? 'x' : String(1 + dice(9))) : r() < 0.3 ? `(${say(d + 1)})` : `${say(d + 1)} ${'+-*/'[dice(4)]} ${say(d + 1)}`);
for (let t = 0; t < 600; t++) { const x = 1 + dice(7), line = say(0), want = Function('x', `return ${line}`)(x); if (!Number.isFinite(want)) continue; const T = Chip.tree(Chip.pieces(line)), S = Chip.steps(T), q = Chip.exec(S, { x }); near(q.out, want, 1e-7 * (1 + Math.abs(want))); A.strictEqual(q.log.at(-1).length, 1); const F = Chip.steps(Chip.fold(T)); A(F.length <= S.length); near(Chip.exec(F, { x }).out, want, 1e-7 * (1 + Math.abs(want))); const N = Chip.layout(T).N; A.strictEqual(new Set(N.map(n => n.x + ',' + n.d)).size, N.length); }
for (const wrong of ['', '(1', '1)', '2 +', '* 3', '1 2', '2 $ 3']) A.throws(() => Chip.tree(Chip.pieces(wrong)), /[A-Za-z]/);
// A circle that nobody can get to: counting hands keeps it, walking finds it.
{ const links = [[0, 1], [1, 2], [2, 1]]; same(Chip.counted(3, links, []).left, [false, true, true]); same(Chip.reach(3, links, []), [false, false, false]); }
// The best round trip against trying all of them.
for (let t = 0; t < 12; t++) { const P = make(7, () => [r(), r()]), all = L => (L.length < 2 ? [L] : L.flatMap((v, i) => all([...L.slice(0, i), ...L.slice(i + 1)]).map(q => [v, ...q]))), low = Math.min(...all([1, 2, 3, 4, 5, 6]).map(q => Chip.around(P, [0, ...q]))), b = Chip.tour(P); near(b.long, low, 1e-9); near(Chip.around(P, b.way), low, 1e-9); }
console.log('ok, tools for computers');

// What the lessons claim, read from their own rows and tasks.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), step = (id, name) => { const p = L[id].steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return p; }, rows = (id, name, s) => Object.fromEntries(step(id, name).rows({ ...L[id].state, ...s }).map(q => [q[0], q[1]])), ok = (id, name, s) => step(id, name).try.ok({ ...L[id].state, ...s });
// Twelve people are not enough to be sure. The house can only be started at A or B.
A(!ok('logic', 'Too few boxes', { people6: 12 }) && ok('logic', 'Too few boxes', { people6: 13 }));
{ const lines = ['AB', 'BC', 'CD', 'AD', 'AC', 'BD', 'CE', 'DE'], go = (at, left) => !left.length || left.some(l => l.includes(at) && go(l.replace(at, ''), left.filter(m => m !== l))); same('ABCDE'.split('').filter(c => go(c, lines)), ['A', 'B']); }
// 64 parts, seven rounds: the same work in every round for two parts.
A.strictEqual(rows('logic', 'Cut it in half', { parts9: 2 })['Work in all rounds'], '<b>448</b>'); A.strictEqual(rows('logic', 'Does it ever stop?', { from10: 27 })['Steps until 1'], 111);
// The tower stops at 32 in bfloat16, and only float32 comes near 100.
A.strictEqual(rows('chip', 'A tower of tenths', { adds4: 1000 })['It says'], '<b>32</b>'); for (const kind4 of ['b16', 'f16']) A(!ok('chip', 'A tower of tenths', { adds4: 1000, kind4 }));
for (const [s, t] of [[{}, 30], [{ how8: 'belt' }, 12], [{ how8: 'belt', hand8: 'hand' }, 10]]) A.strictEqual(rows('chip', 'The assembly line', s)['Ticks for six commands'], t);
for (const rule9 of ['yes', 'last', 'two']) A(!ok('chip', 'Guess the way', { way9: 'flip', rule9 }));
// Only one address range reaches frame 7. More places help in every case but one.
for (const prog5 of ['a', 'b']) for (let addr5 = 0; addr5 < 16384; addr5 += 1024) A.strictEqual(ok('memory', 'An address of your own', { prog5, addr5 }), prog5 === 'a' && addr5 >= 12288);
for (const rule6 of ['rest', 'old', 'best']) for (const frames6 of [3, 4, 5]) A.strictEqual(ok('memory', 'Who has to go?', { rule6, frames6 }), rule6 === 'old' && frames6 === 4);
A(!ok('memory', 'One in a thousand', { rare7: Math.log10(5600) }) && ok('memory', 'One in a thousand', { rare7: Math.log10(5700) }));
// The window for the slice is 9 to 11, and four forks print sixteen times.
for (let slice2 = 1; slice2 < 30; slice2++) A.strictEqual(ok('boss', 'A slice for everyone', { slice2 }), slice2 > 8 && slice2 < 12);
A(ok('boss', 'Lights out', { diary8: 'yes', cut8: 4 }) && !ok('boss', 'Lights out', { diary8: 'no', cut8: 4 }));
// Each of the three swaps breaks the circle. Four helpers are best, and only the clever cook is ready after ten minutes.
for (const swap6 of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) A(ok('together', 'The order of keys', { swap6 })); same(make(16, i => i + 1).filter(help9 => ok('together', 'Share out a sum', { help9 })), [4]);
{ const all = make(16, i => rows('together', 'Share out a sum', { help9: i + 1 }).Together); A(all.every((v, i) => i === 3 || v > all[3])); } for (const cook1 of ['one', 'two']) A(!ok('together', 'One cook or two', { cook1 }));
// Four running sums are enough, three are not. Two million weights fit with four bits only.
{ const t = make(8, i => rows('speak', 'Do not wait for yourself', { sums10: i + 1 }).Ticks); A(t[2] > t[3] && t.slice(3).every(v => v >= t[3])); } for (const bits12 of ['32', '16', '8', '4']) A.strictEqual(ok('speak', 'A brain on a coin', { bits12 }), bits12 === '4');
console.log('ok, what the lessons claim');
