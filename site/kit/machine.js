// Tools for the chapter on computing: bits, gates, a tiny processor, caches, pages, schedules, threads and a small compiler.
// Bits are lists of 0 and 1 with the largest place first.
const Chip = {
  bit: v => +(v > 0.5),
  bits: (n, w) => Array.from({ length: w }, (_, i) => Math.floor(n / 2 ** (w - 1 - i)) % 2),
  value: B => B.reduce((s, b) => 2 * s + b, 0),
  // The same bits read as a number that can be negative: the first place counts as minus.
  signed: B => Chip.value(B) - (B[0] ? 2 ** B.length : 0),
  // Adding as at school. carry[i] is what arrives at place i from the right, carry[0] of a longer list falls out at the left.
  add(a, b) { const n = a.length, sum = Array(n).fill(0), carry = Array(n + 1).fill(0); for (let i = n - 1; i >= 0; i--) { const t = a[i] + b[i] + carry[i + 1]; sum[i] = t % 2; carry[i] = +(t > 1); } return { sum, carry }; },
  // The nearest number with m places after the binary point, halves go to the even neighbour. All positive numbers of a small format with e places for the exponent.
  fit(x, m) { if (!x) return 0; const q = 2 ** (Math.floor(Math.log2(Math.abs(x))) - m), t = x / q, f = Math.floor(t), d = t - f; return q * (d > 0.5 || (d === 0.5 && f % 2) ? f + 1 : f); },
  floats(e, m) { const bias = 2 ** (e - 1) - 1, out = []; for (let k = 0; k < 2 ** e - 1; k++) for (let i = 0; i < 2 ** m; i++) out.push(k ? (1 + i / 2 ** m) * 2 ** (k - bias) : i / 2 ** m * 2 ** (1 - bias)); return out; },
  // Gates made of nothing but NAND. Every entry says where its two wires come from: an input or an earlier gate.
  NANDS: { not: [['a', 'a']], and: [['a', 'b'], [0, 0]], or: [['a', 'a'], ['b', 'b'], [0, 1]], xor: [['a', 'b'], ['a', 0], ['b', 0], [1, 2]] },
  nands(list, a, b) { const out = [], at = w => (w === 'a' ? a : w === 'b' ? b : out[w]); for (const [x, y] of list) out.push(+!(at(x) && at(y))); return out; },

  // A tiny processor. A program is a list of [what, register, number or register]. Gives the state before every step.
  run(program, start = {}, most = 400) {
    const reg = { A: 0, B: 0, C: 0, ...start }, log = []; let at = 0; const val = x => (typeof x === 'number' ? x : reg[x]);
    while (log.length < most) { log.push({ at, reg: { ...reg } }); const line = program[at]; if (!line || line[0] === 'stop') return { log, reg, ended: true }; const [what, r, x] = line; at++; if (what === 'set') reg[r] = val(x); else if (what === 'add') reg[r] += val(x); else if (what === 'sub') reg[r] -= val(x); else if (what === 'jump' && reg[r] !== 0) at = x; }
    return { log, reg, ended: false };
  },
  // When each of n instructions starts each of its five stages. The second one needs what the first one works out.
  line(n, { together = true, hand = true } = {}) { const gap = together && !hand ? 2 : 0; return Array.from({ length: n }, (_, i) => [0, 1, 2, 3, 4].map(k => (together ? i + k + (i > 1 || (i === 1 && k > 0) ? gap : 0) : 5 * i + k))); },
  // Guess for a list of yes (1) and no (0) what comes next, and say which guesses were right.
  guess(list, rule) { let last = 1, two = 3, past = '11'; const book = {}; return list.map(v => { const old = book[past] ?? 2, g = rule === 'yes' ? 1 : rule === 'last' ? last : rule === 'two' ? +(two > 1) : +(old > 1), step = x => Math.max(0, Math.min(3, x + (v ? 1 : -1))); two = step(two); book[past] = step(old); past = past[1] + v; last = v; return +(g === v); }); },

  // A cache: every line of `size` numbers may sit in one of `ways` places of its set. The one unused for longest has to go.
  cache(list, { sets = 1, ways = 1, size = 1 } = {}) { const S = Array.from({ length: sets }, () => []); return list.map(a => { const l = Math.floor(a / size), s = S[l % sets], i = s.indexOf(l), hit = i >= 0; if (hit) s.splice(i, 1); else if (s.length >= ways) s.shift(); s.push(l); return { a, hit, sets: S.map(q => q.slice()) }; }); },
  // Pages in a few frames. rule: 'old' throws out the one that came first, 'rest' the one unused for longest, 'best' the one not needed for longest.
  pages(list, frames, rule) {
    const F = Array(frames).fill(null), came = Array(frames).fill(-1), used = Array(frames).fill(-1);
    return list.map((p, t) => {
      let k = F.indexOf(p), out = null; const hit = k >= 0;
      if (!hit) { k = F.indexOf(null); if (k < 0) { const score = F.map((q, i) => { if (rule === 'old') return -came[i]; if (rule === 'rest') return -used[i]; const n = list.indexOf(q, t + 1); return n < 0 ? 1e9 : n; }); k = score.indexOf(Math.max(...score)); out = F[k]; } F[k] = p; came[k] = t; }
      used[k] = t; return { p, hit, out, k, F: F.slice() };
    });
  },
  // Two cores with a copy each of one number. Events are r1, w1, r2 and w2. M: only I have the new value, E: only I have it, S: we both have it, I: not valid.
  cores(events) {
    const c = [{ st: 'I', v: 0 }, { st: 'I', v: 0 }]; let ram = 0, n = 0, talk = 0;
    for (const e of events) { const me = c[+e[1] - 1], you = c[2 - +e[1]]; if (e[0] === 'w') { if (me.st === 'S' || me.st === 'I') talk++; if (you.st === 'M') ram = you.v; me.v = ++n; me.st = 'M'; you.st = 'I'; } else if (me.st === 'I') { talk++; if (you.st === 'M') ram = you.v; me.v = ram; me.st = you.st === 'I' ? 'E' : 'S'; if (you.st !== 'I') you.st = 'S'; } }
    return { c, ram, n, talk };
  },

  // Who gets the processor in every tick. jobs: [arrives at, length]. rule: 'first', 'short', 'left' (least work left, may interrupt) or 'turns' with a slice of q ticks.
  plan(jobs, rule, q = 1) {
    const left = jobs.map(j => j[1]), end = jobs.map(() => 0), first = jobs.map(() => -1), run = [], line = []; let now = -1, used = 0;
    for (let t = 0; left.some(v => v > 0) && t < 999; t++) {
      jobs.forEach((j, i) => { if (j[0] === t) line.push(i); });
      if (now >= 0 && (left[now] === 0 || (rule === 'turns' && used >= q) || rule === 'left')) { if (left[now] > 0) line.push(now); now = -1; }
      if (now < 0 && line.length) { const key = i => (rule === 'short' ? jobs[i][1] : rule === 'left' ? left[i] : 0), k = line.reduce((b, i, n) => (key(i) < key(line[b]) ? n : b), 0); now = line.splice(k, 1)[0]; used = 0; }
      run.push(now); if (now >= 0) { if (first[now] < 0) first[now] = t; left[now]--; used++; end[now] = t + 1; }
    }
    const wait = jobs.map((j, i) => end[i] - j[0] - j[1]); return { run, end, wait, first: first.map((f, i) => f - jobs[i][0]), mean: wait.reduce((a, b) => a + b, 0) / jobs.length };
  },
  // The fair way of Linux: whoever has the least weighted time goes next.
  fair(weights, ticks) { const v = weights.map(() => 0), got = weights.map(() => 0), run = []; for (let t = 0; t < ticks; t++) { const i = v.reduce((b, x, k) => (x < v[b] - 1e-9 ? k : b), 0); v[i] += 1 / weights[i]; got[i]++; run.push(i); } return { v, got, run }; },

  // Two threads add 1 to the same number in three moves: read, add, write. order is a text such as ABABAB.
  race(order, start = 5) { let box = start; const own = { A: null, B: null }, at = { A: 0, B: 0 }, log = []; for (const t of order) { const k = at[t]++; if (k === 0) own[t] = box; else if (k === 1) own[t]++; else if (k === 2) box = own[t]; else continue; log.push({ t, k, own: { ...own }, box }); } return { log, box, at, own }; },
  // Five people, five spoons. rule: 'left' takes the left one first, 'odd' lets the last one start with the right, 'four' lets only four reach out.
  dinner(rule, rounds) {
    const n = 5, spoon = Array(n).fill(-1), P = Array.from({ length: n }, () => ({ eat: 0, rest: 0, meals: 0 })), log = [], snap = stuck => log.push({ spoon: spoon.slice(), eat: P.map(p => p.eat > 0), meals: P.map(p => p.meals), stuck }); snap(false);
    for (let t = 0; t < rounds; t++) { let moved = false; for (let i = 0; i < n; i++) { const p = P[i], L = i, R = (i + 1) % n, [a, b] = rule === 'odd' && i === n - 1 ? [R, L] : [L, R];
      if (p.eat) { moved = true; if (--p.eat === 0) { p.meals++; p.rest = 1; spoon[L] = spoon[R] = -1; } } else if (p.rest) { p.rest--; moved = true; }
      else if (spoon[a] !== i) { if (spoon[a] < 0 && (rule !== 'four' || new Set(spoon.filter(v => v >= 0)).size < n - 1)) { spoon[a] = i; moved = true; } } else if (spoon[b] < 0) { spoon[b] = i; p.eat = 2; moved = true; } } snap(!moved); }
    return log;
  },
  // Is there a circle in "holds the first and waits for the second"?
  circle(pairs) { const go = (k, seen) => seen.includes(k) || pairs.some(([a, b]) => a === k && go(b, [...seen, k])); return pairs.some(([a]) => go(a, [])); },
  // How much faster n cores are, if a share of the work cannot be split: with the same work, and with work that grows along.
  amdahl: (slow, n) => 1 / (slow + (1 - slow) / n), gustafson: (slow, n) => slow + (1 - slow) * n,

  // A small language for sums: text to pieces, pieces to a tree, tree to steps for a pile, steps to a number. Mistakes are told in plain words.
  pieces(text) { const out = []; let i = 0; while (i < text.length) { const c = text[i]; if (/\s/.test(c)) { i++; continue; } const m = /^(\d+(\.\d+)?|[a-z]+|[-+*/()])/i.exec(text.slice(i)); if (!m) throw Error(`I do not know the sign "${c}".`); out.push({ t: /\d/.test(c) ? 'number' : /[a-z]/i.test(c) ? 'name' : c === '(' || c === ')' ? 'bracket' : 'sign', s: m[0] }); i += m[0].length; } return out; },
  tree(list) {
    let i = 0; const is = (...s) => list[i] && s.includes(list[i].s), need = what => Error(`${list[i] ? `Before "${list[i].s}"` : 'At the end'} I expected ${what}.`);
    const one = () => { const p = list[i]; if (!p) throw need('a number'); if (is('-')) { i++; return { op: '-', a: { num: 0 }, b: one() }; } if (is('(')) { i++; const e = sum(); if (!is(')')) throw need('a closing bracket'); i++; return e; } if (p.t === 'number') { i++; return { num: +p.s }; } if (p.t === 'name') { i++; return { name: p.s }; } throw need('a number'); };
    const many = (next, ...signs) => { let a = next(); while (is(...signs)) { const op = list[i++].s; a = { op, a, b: next() }; } return a; }, product = () => many(one, '*', '/'), sum = () => many(product, '+', '-');
    if (!list.length) throw Error('Type something first.'); const e = sum(); if (i < list.length) throw need('a sign such as +'); return e;
  },
  DO: { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => { if (!b) throw Error('That would divide by zero.'); return a / b; } },
  // Work out at once what needs no name.
  fold(e) { if (!e.op) return e; const a = Chip.fold(e.a), b = Chip.fold(e.b); return 'num' in a && 'num' in b && !(e.op === '/' && !b.num) ? { num: Chip.DO[e.op](a.num, b.num) } : { op: e.op, a, b }; },
  steps: e => (e.op ? [...Chip.steps(e.a), ...Chip.steps(e.b), [{ '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' }[e.op], e.op]] : 'num' in e ? [['push', e.num]] : [['load', e.name]]),
  exec(steps, names = {}) { const pile = [], log = []; for (const [what, x] of steps) { if (what === 'push') pile.push(x); else if (what === 'load') { if (!(x in names)) throw Error(`I do not know "${x}". Use x.`); pile.push(names[x]); } else { const b = pile.pop(), a = pile.pop(); pile.push(Chip.DO[x](a, b)); } log.push(pile.slice()); } return { log, out: pile[0] }; },
  // Places for a tree: leaves side by side, every parent above the middle of its two children.
  layout(e) { const N = []; let x = 0; const go = (e, d) => { const me = { d, text: e.op || ('num' in e ? n2(e.num) : e.name), op: !!e.op }; if (e.op) { const a = go(e.a, d + 1); N.push(me); const b = go(e.b, d + 1); me.x = (a.x + b.x) / 2; me.kids = [a, b]; } else { me.x = x++; N.push(me); } return me; }; go(e, 0); return { N, wide: x, deep: Math.max(...N.map(n => n.d)) }; },
  // What can still be reached from the roots along the arrows, and how many arrows point at each thing.
  reach(n, links, roots) { const on = Array(n).fill(false), go = i => { if (!on[i]) { on[i] = true; links.forEach(([a, b]) => { if (a === i) go(b); }); } }; roots.forEach(go); return on; },
  counted(n, links, roots) { const gone = Array(n).fill(false), C = () => Array.from({ length: n }, (_, i) => roots.filter(r => r === i).length + links.filter(([a, b]) => b === i && !gone[a]).length); for (let k = 0; k <= n; k++) { const c = C(); c.forEach((v, i) => { if (!v) gone[i] = true; }); } return { left: gone.map(g => !g), count: C() }; },

  // The shortest round trip through up to eleven places (Held and Karp).
  tour(P) {
    const n = P.length, d = P.map(p => P.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))); if (n < 3) return { way: P.map((_, i) => i), long: n === 2 ? 2 * d[0][1] : 0 };
    const full = 2 ** (n - 1), T = Array.from({ length: full }, () => Array(n).fill(Infinity)), from = T.map(() => Array(n).fill(0)); for (let j = 1; j < n; j++) T[1 << (j - 1)][j] = d[0][j];
    for (let m = 1; m < full; m++) for (let j = 1; j < n; j++) if (m >> (j - 1) & 1 && T[m][j] < Infinity) for (let k = 1; k < n; k++) if (!(m >> (k - 1) & 1)) { const q = m | 1 << (k - 1), c = T[m][j] + d[j][k]; if (c < T[q][k]) { T[q][k] = c; from[q][k] = j; } }
    let m = full - 1, j = 1; for (let k = 2; k < n; k++) if (T[m][k] + d[k][0] < T[m][j] + d[j][0]) j = k; const long = T[m][j] + d[j][0], way = []; while (j) { way.push(j); const p = from[m][j]; m ^= 1 << (j - 1); j = p; } return { way: [0, ...way.reverse()], long };
  },
  around: (P, way) => way.reduce((s, a, i) => { const b = way[(i + 1) % way.length]; return s + Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); }, 0),
};
// A box in a picture made of boxes, and a whole number from a slider.
const cell = (id, x, y, text, more) => ({ id, x, y, text: String(text), ...more });
const whole = (x, a, b) => Math.round(Math.max(a, Math.min(b, x)));
if (typeof module !== 'undefined') module.exports = { Chip };
