{
const byte1 = s => s.byte1.map(Chip.bit), HEX = '0123456789ABCDEF', hex = B => HEX[Chip.value(B.slice(0, 4))] + HEX[Chip.value(B.slice(4))], text = B => B.join('');
// Step 2: sixteen patterns of four bits on a ring.
const ring2 = s => { const t = whole(s.go2, 0, 20), B = Chip.bits(t % 16, 4); return { t, k: t % 16, B, show: s.read2 === 'signed' ? i => Chip.signed(Chip.bits(i, 4)) : i => i }; };
// Step 3: seven bits for a positive number. e of them say how large it is, the others give the digits.
const small3 = Stat.keep(e => Chip.floats(e, 6 - e)), f3 = s => { const e = whole(s.power3, 2, 5), L = small3(e); return { e, m: 6 - e, L, top: L.at(-1), few: 2 ** (6 - e) }; };
// Step 4: add 0.1 again and again in three formats.
const KIND4 = { b16: ['bfloat16', 7], f16: ['float16', 10], f32: ['float32', 23] }, tower4 = Stat.keep(k => { const m = KIND4[k][1], d = Chip.fit(0.1, m), out = [0]; for (let i = 0; i < 1000; i++) out.push(Chip.fit(out.at(-1) + d, m)); return out; }), t4 = s => { const k = KIND4[s.kind4] ? s.kind4 : 'b16', n = whole(s.adds4, 0, 1000), L = tower4(k); return { k, n, L, now: L[n], right: n / 10 }; };
// Step 5: where the gates of each circuit sit.
const SEAT5 = { not: [[0, 2.5]], and: [[-0.7, 2.5], [1.1, 2.5]], or: [[-0.7, 3.5], [-0.7, 1.5], [1.1, 2.5]], xor: [[-1.3, 2.5], [0.1, 3.6], [0.1, 1.4], [1.5, 2.5]] }, NAME5 = { not: 'NOT', and: 'AND', or: 'OR', xor: 'XOR' }, c5 = s => { const k = SEAT5[s.gate5] ? s.gate5 : 'not', a = +(s.a5 === 'on'), b = +(s.b5 === 'on'), list = Chip.NANDS[k]; return { k, a, b, list, out: Chip.nands(list, a, b) }; };
const sum6 = s => { const a = s.a6.map(Chip.bit), b = s.b6.map(Chip.bit); return { a, b, ...Chip.add(a, b) }; };
// Step 7: a program that adds up 1 to n.
const code7 = n => [['set', 'A', 0], ['set', 'B', n], ['add', 'A', 'B'], ['sub', 'B', 1], ['jump', 'B', 2], ['stop']], SAY7 = n => ['A = 0', `B = ${n}`, 'A = A + B', 'B = B − 1', 'if B is not 0: to line 3', 'stop'], r7 = s => { const n = whole(s.n7, 1, 9), R = Chip.run(code7(n)), t = Math.min(whole(s.tick7, 0, 30), R.log.length - 1); return { n, t, all: R.log.length, ...R.log[t], ended: t === R.log.length - 1 }; };
const l8 = s => { const T = Chip.line(6, { together: s.how8 === 'belt', hand: s.hand8 === 'hand' }); return { T, all: T[5][4] + 1 }; }, STAGE8 = [['fetch', 'q'], ['decode', 'soft'], ['work', 'k'], ['memory', 'v'], ['write', 'ink']];
// Step 9: does the program jump back (1) or not (0)?
const WAY9 = { loop: Sig.make(30, i => +(i % 5 < 4)), flip: Sig.make(30, i => +(i % 2 === 0)), dice: (() => { const r = Stat.rng(12); return Sig.make(30, () => +(r() < 0.5)); })() }, g9 = s => { const L = WAY9[s.way9] || WAY9.loop, H = Chip.guess(L, s.rule9), ok = H.reduce((a, b) => a + b, 0); return { L, H, ok, miss: 30 - ok }; };
// Step 10: the same small job, "add 5 to a number in memory", in three languages of chips.
const CHIP10 = { x86: ['x86', ['add dword ptr [rdi], 5'], 3, 'Intel and AMD', 'PCs and most servers'], arm: ['ARM', ['ldr w1, [x0]', 'add w1, w1, #5', 'str w1, [x0]'], 12, 'Arm, for a licence fee', 'phones, Macs, some servers'], risc: ['RISC-V', ['lw a1, 0(a0)', 'addi a1, a1, 5', 'sw a1, 0(a0)'], 12, 'nobody, it is open', 'small devices, AI chips'] }, c10 = s => CHIP10[s.chip10] || CHIP10.x86;

Kit.add({
  id: 'chip', tab: 'The chip', title: 'From a switch to a processor',
  intro: 'A chip has billions of tiny switches, and each one is either on or off. That is all. In this lesson you start with one switch, make numbers out of eight, join a few into an adder, and end with a machine that follows a program.',
  state: { byte1: [0, 0, 0, 0, 0, 1, 0, 1], go2: 3, read2: 'plain', power3: 2, kind4: 'b16', adds4: 200, gate5: 'not', a5: 'off', b5: 'off', a6: [0, 1, 0, 1, 1, 0], b6: [0, 0, 0, 0, 1, 1], n7: 4, tick7: 0, how8: 'one', hand8: 'wait', way9: 'loop', rule9: 'yes', chip10: 'x86' },
  steps: [
    { name: 'Eight lamps', title: 'Count with on and off', mode: 'grid', hint: 'Tap the lamps.',
      text: 'Each lamp has a <b>value</b>: 1, 2, 4, 8, always the double. Add up the values of the lamps that are on. With eight lamps you reach every number from 0 to 255, and there is only one way for each. One lamp is a <b>bit</b>, eight together are a <b>byte</b>.',
      table: s => { const B = byte1(s); return { w: 8, h: 4.6, items: [...B.flatMap((b, i) => [note('v' + i, i, 0.2, String(2 ** (7 - i))), cell('b' + i, i + 0.05, 1, b, { w: 0.9, h: 1.3, tone: b ? 'k' : undefined, tap: true, i, say: `Lamp for ${2 ** (7 - i)}, ${b ? 'on' : 'off'}` })]), cell('s', 2.5, 3.1, Chip.value(B), { w: 3, h: 1.2, tone: 'q' })] }; },
      tap: (s, c) => ({ byte1: byte1(s).map((b, i) => (i === c.i ? 1 - b : b)) }),
      rows: s => { const B = byte1(s), on = B.map((b, i) => (b ? 2 ** (7 - i) : 0)).filter(v => v); return [['Sum', on.length ? on.join(' + ') : '0'], ['Short form', `<b>${hex(B)}</b> in hexadecimal`]]; },
      more: 'Long rows of 0 and 1 are hard to read. So people cut them into groups of four and write one sign for each: 0 to 9, then A to F for 10 to 15. That is <b>hexadecimal</b>. A colour on a web page such as #FF8000 is three bytes: red 255, green 128, blue 0.',
      try: { say: 'write the number 100.', show: { byte1: [0, 1, 1, 0, 0, 1, 0, 0] }, ok: s => Chip.value(byte1(s)) === 100, won: '64 + 32 + 4. Start with the largest lamp that fits, then go on with the rest.' } },
    { name: 'Less than nothing', title: 'A minus without a minus sign', ...DESK,
      text: 'Four bits give sixteen patterns. Put them on a <b>ring</b>, like the hours of a clock. One step to the right adds 1. After 1111 comes 0000 again. Now read one half of the ring as <b>negative</b> numbers: one step <b>before</b> 0 is then −1. Adding still works, without any change.',
      draw: s => { const q = ring2(s), P = round(16, 1.5, [0, 2.45]), T = round(16, 2.02, [0, 2.45]); return [dots('r', P, 'soft', { size: 6 }), ...T.map((p, i) => tag('t' + i, ...p, n2(q.show(i)), { size: 15, col: q.show(i) < 0 ? 'v' : 'q' })), arrow('a', [0, 2.45], V.add([0, 2.45], V.scale(0.9, V.sub(P[q.k], [0, 2.45]))), 'k', '', { w: 5 }), dots('n', [P[q.k]], 'k', { size: 12 }), tag('b', 0, -0.14, text(q.B), { col: 'ink', size: 26 })]; },
      rows: s => { const q = ring2(s); return [['Pattern', `<b>${text(q.B)}</b>`], ['Read as', n2(q.show(q.k))]]; },
      more: 'This is called <b>two\'s complement</b>. The first bit now counts −8 instead of 8. To turn a number into its negative, flip all bits and add 1: 0011 is 3, flipped 1100, plus one 1101, which is −3. The chip needs only one adder for plus and minus. If a sum runs over the edge it jumps to the other end. That is an <b>overflow</b>.',
      controls: [{ key: 'go2', label: 'Steps to the right', min: 0, max: 20, step: 1 }, { type: 'choice', key: 'read2', label: 'Read the ring as', options: [['plain', '0 to 15'], ['signed', '−8 to 7']] }], sweep: { key: 'go2', path: [0, 20], ms: 6000, whole: true },
      try: { say: 'read it with negative numbers, and find the place where one step leads from the largest to the smallest.', show: { read2: 'signed', go2: 8 }, ok: s => s.read2 === 'signed' && ring2(s).k === 8, won: '7 plus 1 gives −8. Real programs have crashed because of this jump.' } },
    { name: 'Numbers with holes', title: 'Far or fine, but not both', ...DESK,
      text: 'How do you write 0.1 or a billion with a few bits? Like scientists: a few <b>digits</b>, and a <b>power</b> that says where the point is. The dots show every number between 0 and 4 that exists with six bits. The gaps <b>grow</b> to the right. Move bits from the digits to the power and see what you win and lose.',
      draw: s => { const q = f3(s), P = [-2.9, 2.9, 2.6, 1], L = q.L.filter(v => v <= 4); return [zero('z', P), segs('p', L.flatMap(v => [inPane(P, v / 4, -0.28), inPane(P, v / 4, 0.28)]), 'k', { w: 2.6 }), ...[0, 1, 2, 3, 4].map(v => tag('m' + v, inPane(P, v / 4, 0)[0], 1.95, String(v), { size: 15 })), ...Sig.make(6, i => { const x = -1.5 + 0.6 * i; return [slab('b' + i, [x - 0.27, x + 0.27, 3.75, 4.25], i < q.e ? 'q' : 'k', { alpha: 2.2 })]; }).flat(), tag('e', -1.5 + 0.3 * (q.e - 1), 4.5, 'power', { col: 'q', size: 15 }), tag('d', -1.5 + 0.3 * (5 + q.e), 4.5, 'digits', { col: 'k', size: 15 })]; },
      rows: s => { const q = f3(s); return [['Largest number', `<b>${n2(q.top, 3)}</b>`], ['Numbers from 1 up to 2', q.few, { max: 16, col: 'k' }]]; },
      more: 'Real formats work the same way. <b>float32</b> has 8 bits for the power and 23 for the digits, <b>float16</b> has 5 and 10, and <b>bfloat16</b> has 8 and 7. Each has one more bit for the sign. Neural networks like bfloat16: it reaches as far as float32, and a few lost digits do not hurt them.',
      controls: [{ key: 'power3', label: 'Bits for the power', min: 2, max: 5, step: 1 }],
      try: { say: 'reach beyond 100, and keep at least four numbers from 1 up to 2.', show: { power3: 4 }, ok: s => { const q = f3(s); return q.top > 100 && q.few >= 4; }, won: 'Every bit goes either to the reach or to the detail.' } },
    { name: 'A tower of tenths', title: 'When 1 + 1 stops adding up', ...DESK,
      text: 'Add <b>0.1</b> again and again. After 1,000 times you should have 100. But 0.1 has <b>no exact form</b> in bits, just as 1/3 has none in our decimal numbers. And once the sum is large, the gaps between numbers are wide. In bfloat16 a strange thing happens: the tower <b>stops growing</b>.',
      draw: s => { const q = t4(s), P = [-2.6, 3, 0.8, 3.4], L = q.L.filter((_, i) => i % 10 === 0 && i <= q.n); return [zero('z', P), path('r', [inPane(P, 0, 0), inPane(P, 1, 100 / 110)], 'soft', { w: 2, dash: [6, 6] }), path('l', [...L.map((v, i) => inPane(P, i / 100, v / 110)), inPane(P, q.n / 1000, q.now / 110)], 'k', { w: 4 }), dots('d', [inPane(P, q.n / 1000, q.now / 110)], 'k', { size: 9 }), tag('y', -2.7, 0.8 + 3.4 * 100 / 110, '100', { align: 'right', size: 14 }), tag('x', 3, 0.45, '1,000 times', { align: 'right', size: 14 })]; },
      rows: s => { const q = t4(s); return [['It says', `<b>${n2(q.now, 4)}</b>`], ['It should be', n2(q.right, 1)]]; },
      more: 'At 32, bfloat16 can only go on in steps of 0.25. Adding 0.1 lands nearer to 32 than to 32.25, so the sum is rounded back, for ever. That is why training adds up in float32 even if it multiplies in 16 bits. In Python, 0.1 + 0.2 gives 0.30000000000000004.',
      controls: [{ key: 'adds4', label: 'How often', min: 0, max: 1000, step: 10 }, { type: 'choice', key: 'kind4', label: 'Format', options: Object.entries(KIND4).map(([k, v]) => [k, v[0]]) }], sweep: { key: 'adds4', path: [0, 1000], ms: 5000, whole: 10 },
      try: { say: 'add at least 900 times and be wrong by less than 0.1.', show: { adds4: 1000, kind4: 'f32' }, ok: s => { const q = t4(s); return q.n >= 900 && Math.abs(q.now - q.right) < 0.1; }, won: 'Still not perfect, but the error is now far behind the point.' } },
    { name: 'One gate for everything', title: 'Nand, the only part you need', ...DESK,
      text: 'A <b>gate</b> is a small circuit with a rule. This one is called <b>Nand</b>: its wire goes off only if <b>both</b> inputs are on. Boring? You can build <b>every</b> other gate from it. Choose one, switch A and B, and follow the current.',
      draw: s => { const q = c5(s), S = SEAT5[q.k], A = [-2.7, 3.5], B = [-2.7, 1.5], src = w => (w === 'a' ? [A, q.a] : w === 'b' ? [B, q.b] : [[S[w][0] + 0.52, S[w][1]], q.out[w]]), end = S.length - 1, lamp = [2.75, S[end][1]];
        return [...q.list.flatMap((g, i) => g.map((w, p) => { const [f, on] = src(w), to = [S[i][0] - 0.36, S[i][1] + (p ? -0.18 : 0.18)], m = Math.max(f[0] + 0.15, to[0] - (p ? 0.2 : 0.42)); return path(`w${i}${p}`, [f, [m, f[1]], [m, to[1]], to], on ? 'k' : 'soft', { w: on ? 4 : 2 }); })), path('wl', [[S[end][0] + 0.52, S[end][1]], lamp], q.out[end] ? 'k' : 'soft', { w: q.out[end] ? 4 : 2 }), ...S.flatMap(([x, y], i) => [area('g' + i, [[x - 0.36, y - 0.36], [x, y - 0.36], ...Sig.make(9, k => [x + 0.36 * Math.sin(Math.PI * k / 8), y - 0.36 * Math.cos(Math.PI * k / 8)]), [x - 0.36, y + 0.36]], 'q', { alpha: 2 }), dots('o' + i, [[x + 0.45, y]], 'q', { size: 5 })]), ...(q.k === 'not' ? [['A', A, q.a]] : [['A', A, q.a], ['B', B, q.b]]).flatMap(([t, p, on]) => [dots('i' + t, [p], on ? 'k' : 'soft', { size: 14 }), tag('n' + t, ...p, t, { col: 'card', size: 15 })]), dots('lamp', [lamp], q.out[end] ? 'k' : 'soft', { size: 19 }), tag('lt', lamp[0], lamp[1] + 0.72, q.out[end] ? 'on' : 'off', { size: 15 })]; },
      rows: s => { const q = c5(s); return [['Nand gates', q.list.length], [NAME5[q.k], `${q.k === 'not' ? q.a : `${q.a}, ${q.b}`} gives <b>${q.out.at(-1)}</b>`]]; },
      more: '<b>AND</b>: both on. <b>OR</b>: at least one on. <b>XOR</b>: exactly one on. <b>NOT</b>: the opposite. A Nand gate takes four transistors, tiny switches that are moved by a voltage and not by a finger. Another useful part is the <b>multiplexer</b>. It lets one of several wires through, like an "if" made of metal.',
      controls: [{ type: 'choice', key: 'gate5', label: 'Build', options: Object.entries(NAME5) }, { type: 'choice', key: 'a5', label: 'A', options: [['off', 'Off'], ['on', 'On']] }, { type: 'choice', key: 'b5', label: 'B', options: [['off', 'Off'], ['on', 'On']] }],
      try: { say: 'build XOR and make its lamp light up.', show: { gate5: 'xor', a5: 'on', b5: 'off' }, ok: s => { const q = c5(s); return q.k === 'xor' && q.out[3] === 1; }, won: 'Exactly one of the two is on. In the next step this gate adds.' } },
    { name: 'Carry the one', title: 'Gates that can add', mode: 'grid', hint: 'Tap the bits of both numbers.',
      text: 'Add as you learned at school, from right to left. 1 and 1 is two, written <b>10</b>: put down 0, <b>carry</b> 1. The digit you put down is an <b>XOR</b>, the carry is an <b>AND</b>. So a few gates per place can add numbers of any length.',
      table: s => { const q = sum6(s), X = i => 2.9 + i; return { w: 8.9, h: 5.4, items: [['carry', 0.1], ['first', 1.1], ['second', 2.2], ['sum', 3.7]].map(([t, y], i) => note('l' + i, 0, y, t, { w: 1.7 })).concat(q.carry.slice(0, 6).map((v, i) => cell('c' + i, X(i) - 0.85, 0.1, v || '', { w: 0.8, h: 0.8, tone: v ? 'v' : undefined, dim: !v })), q.a.map((v, i) => cell('a' + i, X(i), 1.1, v, { w: 0.94, h: 0.94, tone: v ? 'q' : undefined, tap: true, row: 'a6', i, say: `first number, place ${i + 1}: ${v}` })), q.b.map((v, i) => cell('b' + i, X(i), 2.2, v, { w: 0.94, h: 0.94, tone: v ? 'q' : undefined, tap: true, row: 'b6', i, say: `second number, place ${i + 1}: ${v}` })), [q.carry[0], ...q.sum].map((v, i) => cell('s' + i, X(i) - 1 + 0.03, 3.7, v, { w: 0.94, h: 0.94, tone: v ? 'k' : undefined, dim: !i && !v }))) }; },
      tap: (s, c) => ({ [c.row]: s[c.row].map((v, i) => (i === c.i ? 1 - Chip.bit(v) : Chip.bit(v))) }),
      rows: s => { const q = sum6(s), a = Chip.value(q.a), b = Chip.value(q.b); return [['In our numbers', `${a} + ${b} = <b>${a + b}</b>`], ['Places with a carry', q.carry.reduce((x, y) => x + y, 0), { max: 6, col: 'v' }]]; },
      more: 'One place that adds two bits is a <b>half adder</b>. With a third input for the carry it is a <b>full adder</b>. In a long chain the last carry has to wait for all the others, so real chips work out the carries ahead of time with some extra gates.',
      try: { say: 'choose numbers for which a carry runs through all six places.', show: { a6: [1, 1, 1, 1, 1, 1], b6: [0, 0, 0, 0, 0, 1] }, ok: s => sum6(s).carry.slice(0, 6).every(v => v), won: 'One small bit at the right, and everything up to the left has to wait for it.' } },
    { name: 'A tiny processor', title: 'Fetch, understand, do', mode: 'grid', hint: 'The ringed line is next.',
      text: 'Here is a whole computer. It has two fast places for numbers, the <b>registers</b> A and B, and a <b>finger</b> that points at a line of the program. It reads the line, does what it says, and moves the finger on. A <b>jump</b> moves the finger somewhere else. Press Play. What does this program work out?',
      table: s => { const q = r7(s), L = SAY7(q.n); return { w: 9, h: 6.4, items: [...L.flatMap((t, i) => [note('n' + i, 0, 1.05 * i + 0.05, String(i + 1), { w: 0.6 }), cell('l' + i, 0.7, 1.05 * i + 0.05, t, { w: 5.2, h: 0.95, tone: i === q.at ? 'k' : undefined, ring: i === q.at })]), ...['A', 'B'].flatMap((r, i) => [note('r' + i, 6.5, 0.3 + 2.9 * i, r, { w: 2.3 }), cell('v' + i, 6.5, 1.15 + 2.9 * i, q.reg[r], { w: 2.3, h: 1.5, tone: 'q' })])] }; },
      rows: s => { const q = r7(s); return [['Steps done', `${q.t} of ${q.all - 1}`], ['A', q.ended ? `<b>${q.reg.A}</b>, finished` : n2(q.reg.A)]]; },
      more: 'The finger is called the <b>program counter</b>. The part that adds is the <b>ALU</b>, the part that reads the lines is the <b>control unit</b>. A chip with 4 GHz has four billion ticks per second. In one tick light travels about 7.5 centimetres. That is one reason why chips are small.',
      controls: [{ key: 'tick7', label: 'Steps', min: 0, max: 30, step: 1 }, { key: 'n7', label: 'Number in line 2', min: 1, max: 9, step: 1 }], sweep: { key: 'tick7', path: [0, 15], ms: 9000, whole: true },
      try: { say: 'change line 2 so that the program ends with 21 in A.', show: { n7: 6, tick7: 30 }, ok: s => { const q = r7(s); return q.ended && q.reg.A === 21; }, won: 'It adds 6 + 5 + 4 + 3 + 2 + 1. You know this staircase from the lesson before.' } },
    { name: 'The assembly line', title: 'Five at the same time', ...DESK,
      text: 'Each command goes through five stations. If the next one waits until the first is completely done, four stations are <b>always idle</b>. So chips work like a <b>laundry</b>: while one load dries, the next is washed. But what if command 2 needs the result of command 1? It has to <b>wait</b>, or the result is <b>handed over</b> directly.',
      draw: s => { const q = l8(s), w = 5.7 / 30, y = i => 4.2 - 0.52 * i; return [...q.T.flatMap((r, i) => [tag('n' + i, -3, y(i), String(i + 1), { size: 14 }), ...r.map((t, k) => slab(`s${i}${k}`, [-2.75 + w * t + 0.012, -2.75 + w * (t + 1) - 0.012, y(i) - 0.19, y(i) + 0.19], STAGE8[k][1], { alpha: k === 1 ? 2.2 : 3.4 }))]), path('e', [[-2.75 + w * q.all, 1.25], [-2.75 + w * q.all, 4.5]], 'ink', { w: 2, dash: [6, 6] }), ...STAGE8.flatMap(([t, c], k) => [slab('k' + k, [-2.75 + 2 * (k % 3), -2.57 + 2 * (k % 3), 0.71 - 0.5 * (k > 2), 0.89 - 0.5 * (k > 2)], c, { alpha: 3.4 }), tag('t' + k, -2.47 + 2 * (k % 3), 0.79 - 0.5 * (k > 2), t, { align: 'left', size: 13 })])]; },
      rows: s => { const q = l8(s); return [['Ticks for six commands', q.all, { max: 30, col: 'k' }]]; },
      more: 'This is <b>pipelining</b>. Each command still takes five ticks, but in every tick one is finished. Things that disturb the line are called <b>hazards</b>. The direct way from one station to another is called <b>forwarding</b>.',
      controls: [{ type: 'choice', key: 'how8', label: 'Work', options: [['one', 'One after the other'], ['belt', 'Assembly line']] }, { type: 'choice', key: 'hand8', label: 'Command 2 needs the result of 1', options: [['wait', 'Wait until it is stored'], ['hand', 'Hand it over']] }],
      try: { say: 'finish all six commands in 10 ticks.', show: { how8: 'belt', hand8: 'hand' }, ok: s => l8(s).all === 10, won: 'Three times as fast, with the same stations.' } },
    { name: 'Guess the way', title: 'The chip cannot wait for an answer', ...DESK,
      text: 'At an "if" the line does not know which command comes next. Waiting is too slow, so the chip <b>guesses</b>. If it guessed wrong, the work is thrown away. Up means: the program jumps. Down means: it does not. The <b>pink</b> ones are wrong guesses.',
      draw: s => { const q = g9(s), P = [-3, 3, 2.5, 1]; return [zero('z', P), ...q.L.map((v, i) => slab('b' + i, [inPane(P, (i + 0.14) / 30, 0)[0], inPane(P, (i + 0.86) / 30, 0)[0], v ? 2.53 : 1.5, v ? 3.5 : 2.47], q.H[i] ? 'q' : 'v', { alpha: q.H[i] ? 1.8 : 3.6 })), tag('u', -3, 3.8, 'jumps', { align: 'left', size: 14 }), tag('d', -3, 1.2, 'goes on', { align: 'left', size: 14 })]; },
      rows: s => { const q = g9(s); return [['Right guesses', 100 * q.ok / 30, { max: 100, col: 'q' }], ['Ticks thrown away', `about ${q.miss * 15}`]]; }, worked: 'In percent. Each wrong guess costs about 15 ticks.',
      more: 'This is <b>branch prediction</b>. "Stubborn" changes its mind only after two surprises in a row, so one odd case does not confuse it. "Remembers the pattern" looks up what came last time after the same two steps. Good chips are right in more than 95 of 100 cases. Against pure chance nothing helps.',
      controls: [{ type: 'choice', key: 'way9', label: 'The program', options: [['loop', 'Repeats five times'], ['flip', 'Every other time'], ['dice', 'By chance']] }, { type: 'choice', key: 'rule9', label: 'The guess', options: [['yes', 'Always jump'], ['last', 'Same as last time'], ['two', 'Stubborn'], ['past', 'Remembers the pattern']] }],
      try: { say: 'take the program that jumps every other time, and guess right in more than 90 of 100 cases.', show: { way9: 'flip', rule9: 'past' }, ok: s => s.way9 === 'flip' && g9(s).ok > 27, won: 'The simple rules fail at the simplest pattern. "Same as last time" is wrong nearly always.' } },
    { name: 'Three languages of chips', title: 'One big word or three small ones', mode: 'grid',
      text: 'Every family of chips has its own list of commands. The job here: <b>add 5 to a number in memory</b>. One family has a clever command that does it all. The others first <b>load</b> the number, then add, then <b>store</b> it. Small steps of equal length are easier for an assembly line.',
      table: s => { const q = c10(s); return { w: 8.6, h: 5.2, items: [note('t', 0, 0.1, 'The program for ' + q[0], { w: 8.6 }), ...[0, 1, 2].map(i => cell('l' + i, 0.6, 1.1 + 1.25 * i, q[1][i] || '', { w: 7.4, h: 1.1, tone: q[1][i] ? 'k' : undefined, dim: !q[1][i] }))] }; },
      rows: s => { const q = c10(s); return [['Length', `${q[2]} bytes`], ['Owned by', `<b>${q[3]}</b>`], ['Found in', q[4]]]; },
      more: 'The list of commands is called the <b>instruction set</b>. Many clever commands: <b>CISC</b>. Few simple ones: <b>RISC</b>. Today the border is blurred, because x86 chips cut their long commands into small ones inside. RISC-V also has short forms for common commands, and with them this program needs only 6 bytes.',
      controls: [{ type: 'choice', key: 'chip10', label: 'Chip', options: Object.entries(CHIP10).map(([k, v]) => [k, v[0]]) }],
      try: { say: 'you want to build your own chip without asking anybody. Which one do you take?', show: { chip10: 'risc' }, ok: s => s.chip10 === 'risc', won: 'Its rules are free for everybody, like Linux. Many makers of AI chips use it for the control part.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Write a program</h2><p>Your processor can only add, subtract 1 and jump. Put lines together so that <b>C</b> ends with the right number for <b>every</b> A and B. C starts at 0.</p><div class="pick"><span>Task</span><div id="task16"><button data-k="0">A plus B</button><button data-k="1">A times B</button><button data-k="2">A times B, plus B</button></div></div><div class="pick"><span>Add a line</span><div id="lines16"></div></div><p id="say16" aria-live="polite"></p><p><button id="less16" class="quiet">Remove the last line</button> <button id="step16" class="quiet">One step</button> <button id="test16" class="solid">Test it</button></p></div>
      <div><table class="tablet"><thead><tr><th style="width:12%"></th><th>Your program</th></tr></thead><tbody id="prog16"></tbody></table><table class="tablet"><thead><tr><th>A</th><th>B</th><th>C should be</th><th>C is</th></tr></thead><tbody id="tests16"></tbody></table></div></div>`,
    mount() {
      const SET = [[['add', 'C', 'A'], 'C = C + A'], [['add', 'C', 'B'], 'C = C + B'], [['add', 'C', 1], 'C = C + 1'], [['sub', 'A', 1], 'A = A − 1'], [['sub', 'B', 1], 'B = B − 1'], [['jump', 'B', 0], 'If B is not 0: to line 1']], GOAL = [(a, b) => a + b, (a, b) => a * b, (a, b) => a * b + b], TRY = [[3, 4], [5, 2], [7, 6]], HINT = ['Two lines are enough.', 'Three times four is three, added four times. Use B to count down.', 'Nearly the same program as for A times B. One more line in the loop.']; let task = 0, prog = [], seen = null, at = -1, note = HINT[0];
      const walk = (a, b) => Chip.run(prog.map(i => SET[i][0]), { A: a, B: b }, 300);
      const tell = () => { const now = at >= 0 ? walk(...TRY[0]).log[at] : null; $('prog16').innerHTML = (prog.length ? prog : [null]).map((k, i) => `<tr><th>${i + 1}</th><td${now?.at === i ? ' class="diag"' : ''} style="background:var(--bg)">${k === null ? 'empty' : SET[k][1]}</td></tr>`).join(''); $('tests16').innerHTML = TRY.map(([a, b], i) => `<tr><td>${a}</td><td>${b}</td><td>${GOAL[task](a, b)}</td><td style="font-weight:600;color:var(--${seen ? (seen[i].good ? 'q' : 'v') : 'soft'})">${seen ? seen[i].text : '?'}</td></tr>`).join(''); $('say16').textContent = note; $('less16').disabled = !prog.length; $('step16').disabled = $('test16').disabled = !prog.length; [...$('task16').children].forEach((b, i) => b.setAttribute('aria-pressed', i === task)); [...$('lines16').children].forEach(b => { b.disabled = prog.length >= 7; }); };
      const edit = f => { f(); seen = null; at = -1; note = HINT[task]; tell(); };
      $('lines16').innerHTML = SET.map(([, t], i) => `<button data-k="${i}">${t}</button>`).join('');
      $('lines16').onclick = e => { const b = e.target.closest('button'); if (b && prog.length < 7) edit(() => prog.push(+b.dataset.k)); }; $('less16').onclick = () => edit(() => prog.pop()); $('task16').onclick = e => { const b = e.target.closest('button'); if (b) edit(() => { task = +b.dataset.k; }); };
      $('test16').onclick = () => { at = -1; seen = TRY.map(([a, b]) => { const r = walk(a, b); return { good: r.ended && r.reg.C === GOAL[task](a, b), text: r.ended ? n2(r.reg.C) : 'never stops' }; }); note = seen.every(t => t.good) ? `Right for all three. ${task < 2 ? 'Try the next task.' : 'You can program a processor.'}` : seen.some(t => t.text === 'never stops') ? 'It runs for ever. Does B ever reach 0?' : 'Not yet. Go through it with "One step".'; tell(); };
      $('step16').onclick = () => { const L = walk(...TRY[0]).log; at = at + 1 < L.length ? at + 1 : 0; const q = L[at]; note = `${at ? `After ${at} ${at === 1 ? 'step' : 'steps'}` : 'Before the first step'}: A = ${n2(q.reg.A)}, B = ${n2(q.reg.B)}, C = ${n2(q.reg.C)}.${q.at >= prog.length ? ' Finished.' : ''}`; tell(); };
      tell();
    } },
  builder: {
    inputs: { a: { name: 'A', cls: 'q', about: 'A wire in all four cases at once: off, off, on, on.', get: () => [0, 0, 1, 1] }, b: { name: 'B', cls: 'k', about: 'A second wire in all four cases: off, on, off, on.', get: () => [0, 1, 0, 1] } },
    vary: [], blocks: ['nand'],
    tasks: [
      { name: 'Not', say: 'Build Not from one Nand: give it the same wire twice.', goal: () => [1, 1, 0, 0], recipe: { n: ['nand', 'a', 'a'], o: ['out', 'n'] }, remove: ['n'], done: 'If both inputs are the same wire, "not both" is simply "not".' },
      { name: 'And', say: 'Build And. A Nand is already "not and", so turn it around once more.', goal: () => [0, 0, 0, 1], recipe: { m: ['nand', 'a', 'b'], n: ['nand', 'm', 'm'], o: ['out', 'n'] }, remove: ['n'], done: 'Two times not is nothing.' },
      { name: 'Or', say: 'Build Or from three Nands. First turn A and B around.', goal: () => [0, 1, 1, 1], recipe: { x: ['nand', 'a', 'a'], y: ['nand', 'b', 'b'], z: ['nand', 'x', 'y'], o: ['out', 'z'] }, remove: ['y', 'z'], done: 'De Morgan again: not both off means at least one on.' },
    ] },
  code: s => `import numpy as np

# 1. bits and their value
bits = ${py(byte1(s))}
value = sum(b * 2 ** i for i, b in enumerate(reversed(bits)))
print(value, hex(value), format(value, "08b"))

# 2. the same pattern, read with and without a sign
print(np.array([value], dtype=np.uint8).view(np.int8)[0])

# 3. a tower of tenths
total = np.float16(0)
for _ in range(${t4(s).n}):
    total = np.float16(total + np.float16(0.1))
print("float16:", total, " right:", ${t4(s).n} / 10, " 0.1 + 0.2 =", 0.1 + 0.2)

# 4. everything from nand
nand = lambda a, b: 1 - a * b
def xor(a, b):
    m = nand(a, b)
    return nand(nand(a, m), nand(b, m))
def add(x, y):                     # lists of bits, the smallest place first
    out, carry = [], 0
    for a, b in zip(x, y):
        half = xor(a, b)
        out.append(xor(half, carry))
        carry = nand(nand(a, b), nand(half, carry))
    return out + [carry]
x, y = ${Chip.value(sum6(s).a)}, ${Chip.value(sum6(s).b)}
low = lambda n: [(n >> i) & 1 for i in range(6)]
print(x, "+", y, "=", sum(b << i for i, b in enumerate(add(low(x), low(y)))))

# 5. a tiny processor
program = [("set", "A", 0), ("set", "B", ${r7(s).n}), ("add", "A", "B"), ("sub", "B", 1), ("jump", "B", 2), ("stop",)]
reg, at, steps = {}, 0, 0
while program[at][0] != "stop":
    what, r, x = program[at]
    at, steps = at + 1, steps + 1
    v = reg.get(x, x)
    if what == "set": reg[r] = v
    if what == "add": reg[r] += v
    if what == "sub": reg[r] -= v
    if what == "jump" and reg[r] != 0: at = x
print("A =", reg["A"], "after", steps, "steps")`,
  about: '<p>The topics follow the original: number systems, floating point, gates, adders, the processor, pipelines, guessing branches, and the families x86, ARM and RISC-V. The lamps, the ring, the number line with holes, the tower of tenths, the circuits with current, the tiny processor and your own program are additions.</p>',
});
}
