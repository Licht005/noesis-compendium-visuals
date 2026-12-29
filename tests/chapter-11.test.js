// Checks the cognitive science chapter: every step of its lessons, the tools behind them, and what the lessons claim.
const A = require('assert'), { V, Stat, Mind, lessons } = require('./lessons.js')('chapter-11');
const near = (a, b, e = 1e-9, m = '') => A(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`), r = Stat.rng(5), make = (n, f) => Array.from({ length: n }, (_, i) => f(i)), sum = L => L.reduce((a, b) => a + b, 0);

// How strong things feel, noticing, and joining clues.
near(1.02 ** Mind.steps(3, 0.02), 3); near(Mind.power(4, 0.5), 2);
{ const { d, c } = Mind.skill(0.8413447, 0.5); near(d, 1, 1e-4); near(c, -0.5, 1e-4); near(Mind.skill(0.3, 0.3).d, 0); near(Mind.skill(0.9, 0.1).c, 0, 1e-6); A(Number.isFinite(Mind.skill(1, 0).d)); }
// The mix of clues is the best one: no other weights give a smaller spread.
{ const { w, m, sd } = Mind.fuse([[-4, 3], [4, 1.5]]); near(sum(w), 1); near(m, -4 * w[0] + 4 * w[1]); for (let a = 0; a <= 1; a += 0.05) A(Math.hypot(3 * a, 1.5 * (1 - a)) >= sd - 1e-12); }

// Memory: stored patterns stay as they are, reviews in any order give the same curve, and a full desk against a simulation.
{ const P = make(3, () => make(100, () => (r() < 0.5 ? -1 : 1))), W = Mind.store(P); for (const p of P) { A.deepStrictEqual([...Mind.recall(W, p)], p); const x = p.map((v, i) => (i < 12 ? -v : v)); A.deepStrictEqual([...Mind.recall(W, x)], p); } }
{ const a = Mind.reviews([3, 9, 18]), b = Mind.reviews([18, 3, 9]); near(a.at(30), b.at(30)); near(a.at(3), 1); near(a.at(0), 1); A(a.at(30) > 0.6 && Mind.reviews([0.5, 1, 1.5]).at(30) < 0.01); near(Mind.fade(5, 5), Math.exp(-1)); }
for (const later of [false, true]) { const n = 12, size = 4, rate = 0.12, T = 40000, got = Array(n).fill(0); for (let t = 0; t < T; t++) { let desk = []; const kept = new Set(); for (let i = 0; i < n; i++) { if (desk.length >= size) desk.splice(Math.floor(r() * desk.length), 1); desk.push(i); for (const w of desk) if (r() < rate) kept.add(w); } if (!later) desk.forEach(w => kept.add(w)); kept.forEach(w => got[w]++); } Mind.list(n, size, rate, later).forEach((p, i) => near(got[i] / T, p, 0.015, `word ${i + 1}`)); }

// Learning from surprise.
{ let v = [0, 0]; for (let i = 0; i < 80; i++) v = Mind.learn(v, [1, 0], 1, 0.15); near(v[0], 1, 1e-4); for (let i = 0; i < 20; i++) v = Mind.learn(v, [1, 1], 1, 0.15); near(v[1], 0, 1e-4); let u = [0, 0]; for (let i = 0; i < 80; i++) u = Mind.learn(u, [1, 1], 1, 0.15); near(u[0], 0.5, 1e-6); near(u[1], 0.5, 1e-6); }
{ const a = Mind.surprise(0).d, b = Mind.surprise(400).d, c = Mind.surprise(400, { missing: true }).d; near(a[7], 1); near(a[2], 0); near(b[7], 0, 1e-6); near(b[2], 0.95 ** 5, 1e-6); near(c[7], -1, 1e-6); }

// Similarity and the number game against plain counting.
near(Mind.like([1, 2], [1, 2], 3), 1); near(Mind.like([0, 0], [3, 4], 0.2), Math.exp(-1)); near(Mind.recalled({ X: [[0, 0], [2, 0]], y: [0, 1] }, [1, 0], 2), 0.5);
{ const { P, next } = Mind.rules([16, 8, 2, 64]); near(sum(P), 1); near(next[15], 1); const at = n => P[Mind.RULES.findIndex(h => h.name === n)]; near(at('powers of 2') / at('even'), Math.exp(-1) * (50 / 6) ** 4, 1e-6); near(sum(Mind.rules([]).P), 1); A(Mind.rules([3, 4, 98]).P.every(Number.isFinite)); }

// Choices: the exact share and time of the drift model against many runs, and the feeling of chances.
for (const [v, a] of [[0.9, 0.8], [0, 1], [0.5, 1.2]]) { const n = 3000; let up = 0, t = 0; for (let i = 0; i < n; i++) { const w = Mind.walk(v, a, i + 1, { dt: 0.004, most: 6000 }); up += w.at(-1) > 0; t += w.length * 0.004; } near(up / n, Mind.share(v, a), 0.03, 'share'); near(t / n, Mind.wait(v, a), 0.1 * Mind.wait(v, a) + 0.03, 'time'); }
near(Mind.weigh(0), 0); near(Mind.weigh(1), 1); A(Mind.weigh(0.01) > 0.01 && Mind.weigh(0.9) < 0.9); for (let p = 0.01; p < 1; p += 0.01) A(Mind.weigh(p) > Mind.weigh(p - 0.01)); near(Mind.feel(-100), -2.25 * Mind.feel(100));

// The map of future visits is the long sum of single steps, and a wall without a door cannot be crossed.
{ const T = Mind.town(4, 3, [[1, 2]]), S = Mind.visits(T, 0.8); T.forEach(q => near(sum(q), 1)); let now = make(12, i => +(i === 5)), all = Array(12).fill(0); for (let k = 0, g = 1; k < 200; k++, g *= 0.8) { all = all.map((v, i) => v + g * now[i]); now = now.map((_, j) => sum(now.map((v, i) => v * T[i][j]))); } all.forEach((v, i) => near(v, S[5][i], 1e-9)); near(T[1][2], 0); near(T[2][1], 0); }

// Reading others.
{ const G = [[-3, 3], [3, 3]], p = Mind.goals([0, 0], [1, 1], G, 4); near(sum(p), 1); A(p[1] > 0.9); near(Mind.goals([0, 0], [0, 2], G, 4)[0], 0.5); }
{ const { L0, S1, L1 } = Mind.speech([[1, 0, 0, 0], [0, 1, 1, 1], [0, 0, 0, 1]]); near(L0[1][3], 1 / 3); near(S1[3][1], 0.25); near(L1[1][3], 1 / 9); for (const q of [...L0, ...S1, ...L1]) near(sum(q), 1); }
console.log('ok, tools of the mind');

// What the lessons claim, read from their own rows.
const L = Object.fromEntries(lessons.map(l => [l.id, l])), step = (id, name) => { const p = L[id].steps.find(q => q.name === name); A(p, `${id} has no step ${name}`); return p; }, rows = (id, name, s) => Object.fromEntries(step(id, name).rows({ ...L[id].state, ...s }).map(q => [q[0], q[1]])), bare = t => String(t).replace(/<[^>]*>/g, ''), ok = (id, name, s) => step(id, name).try.ok({ ...L[id].state, ...s });
{ near(rows('see', 'Two weak clues', { eyes: 1.5, hands: 1.5 })['Spread, both'] / 1.5, Math.SQRT1_2, 1e-9); }
// Attention on two sides: about two thirds is the best split for an arrow that is right 80% of the time.
{ const t = a => +bare(rows('see', 'Bet your attention', { share: a, right: 0.8 })['On average']).replace(' ms', ''); for (const a of [0.3, 0.5, 0.8, 0.9]) A(t(a) > t(0.67)); }
A(rows('memory', 'New wipes out old', { replay: 'no', more: 80 })['Job A, old'] < 10); A(rows('memory', 'New wipes out old', { replay: 'yes', more: 80 })['Job A, old'] >= 95);
// No checklist lets in all six games and keeps the bus out.
for (const need of ['all', 'some']) for (let k = 1; k < 16; k++) { const q = rows('think', 'What is a game?', { need, list: k.toString(2).padStart(4, '0') }); A(q['Games let in'] < 6 || q['The bus'] !== 'stays out', need + k); }
A(rows('think', 'Remember every one', { how: 'mean' })['New ones sorted right'] < 65); A(rows('think', 'Remember every one', { how: 'all', sharp: 3 })['New ones sorted right'] >= 95);
// Every point between two colours of one name has that name too.
for (let i = 0; i < 4000; i++) { const p = () => [r() * 6.6 - 3.3, r() * 3.8 + 0.6], q = rows('think', 'Shades of red', { one: p(), two: p(), blend: r() }), [a, b] = q['The two ends'].split(' and '); if (a === b) A.strictEqual(bare(q['The black dot']), a); }
for (const story of ['letters', 'pub']) for (let k = 0; k < 16; k++) { const turn = k.toString(2).padStart(4, '0'); A.strictEqual(ok('think', 'Which cards?', { story, turn }), turn === '1001'); }
{ const only = make(256, i => i.toString(4).padStart(4, '0')).filter(pair => ok('think', 'Water and wires', { pair })); A.deepStrictEqual(only, ['2031']); }
for (let bank = 2; bank <= 40; bank++) for (let active = 0; active <= 1; active += 0.05) { const q = rows('think', 'Linda', { bank, active }); A(q['(2) bank and active'] <= q['(1) bank']); }
A.strictEqual(bare(rows('think', 'Fast answer, slow answer', { ball: 5 }).Together), '1.10'); A.strictEqual(bare(rows('think', 'Wet street', {})['Best explanation']), 'rain'); A.strictEqual(bare(rows('think', 'Wet street', { roofs: 'yes' })['Best explanation']), 'street cleaner');
A.strictEqual(bare(rows('choose', 'Losing hurts', { win: 125 })['Most people say']), 'no'); A.strictEqual(bare(rows('choose', 'Losing hurts', { win: 126 })['Most people say']), 'yes');
for (const deal of ['ticket', 'cover']) { A.strictEqual(bare(rows('choose', 'Ticket and insurance', { deal, odd: -3 })['Most people']), 'buy'); A.strictEqual(bare(rows('choose', 'Ticket and insurance', { deal, odd: -0.3 })['Most people']), 'do not buy'); }
// Trying something new: the formula against many stays, and never on the last evening with a favourite above 5.
{ let t = 0; const n = 200000; for (let i = 0; i < n; i++) { const x = 10 * r(); t += (x + 9 * Math.max(x, 7)) / 10 / n; } near(rows('choose', 'Something new tonight?', { fav: 7, nights: 10 })['Try the new one first'], t, 0.03); A.strictEqual(bare(rows('choose', 'Something new tonight?', { fav: 5.5, nights: 1 })['Better plan']), 'stay'); }
for (const rocket of ['A', 'B']) for (const planet of ['left', 'right']) for (const gold of ['yes', 'no']) A.strictEqual(ok('choose', 'Habit or plan?', { rocket, planet, gold }), (rocket === 'A') !== (planet === 'left'));
for (let truth = 0.05; truth < 1; truth += 0.05) { const f = say => rows('choose', 'How sure are you?', { truth, say })['Average fine']; for (let p = 0; p <= 1; p += 0.05) A(f(p) >= f(truth) - 1e-12); }
{ const e = n => rows('choose', 'The café moves', { walks: n })['Largest error of habit']; for (let n = 1; n <= 60; n++) A(e(n) < e(n - 1), 'round ' + n); }
near(rows('choose', 'Nobody alone', { keep: 0.6, fresh: 1 })['Your people'], 2.5, 1e-6);
console.log('ok, claims of the lessons');
