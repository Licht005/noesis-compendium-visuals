{
// Step 1: twelve letters that fade from the picture one after the other. GONE1 holds the second at which each is lost.
const LETTERS1 = [...'KRTBXFMQWDHS'], GONE1 = Stat.shuffle(Sig.make(12, i => -0.3 * Math.log((i + 0.5) / 12)), Stat.rng(5)), ROWS1 = ['top', 'middle', 'bottom'], here1 = s => GONE1.map(t => t > s.late), said1 = s => Math.min(4, here1(s).filter((v, i) => v && (s.ask === 'all' || ROWS1[Math.floor(i / 4)] === s.ask)).length);
// Step 3: thirteen letters with cuts between them. A known group takes one place, an unknown one takes a place for every letter.
const TEXT3 = 'NASAFBIIBMUSA', KNOWN3 = ['NASA', 'FBI', 'IBM', 'USA'], groups3 = s => { const G = []; [...TEXT3].forEach((c, i) => { if (!i || s.cuts[i] === '1') G.push({ t: '', from: i }); G.at(-1).t += c; }); return G; }, places3 = s => groups3(s).reduce((n, g) => n + (KNOWN3.includes(g.t) ? 1 : g.t.length), 0);
// Step 4: how long one word takes to say, and how many fit into two seconds.
const secs4 = s => (0.1 + 0.16 * within(s.syllables, 1, 5)) / within(s.speed, 0.7, 1.8), fits4 = s => Math.floor(2 / secs4(s) + 1e-9);

Kit.add({
  id: 'memory', tab: 'Memory', title: 'Why you forget, and why that is fine',
  intro: 'Memory is not a film of your life. It keeps what is likely to be useful and lets the rest go. There is not one memory but several, each with its own size and speed. This lesson fills them, empties them, and shows how to make things stay.',
  state: { ask: 'all', late: 0.6, when: 'now', hold: 0.12, cuts: '0000000000000', syllables: 3, speed: 1, kinds: '.....', strength: 3, wait: 2, r1: 0.5, r2: 1, r3: 1.5, replay: 'no', more: 0, active: 50, rate: 0.12, stops: 'no', round: 10, before: 'yes', trials: 0, juice: 'yes', days: 2, firm: 4, hope: 0.2, real: 1, pace: 0.3, gift: 1, next: 2, now: 1.5 },
  steps: [
    { name: 'A picture that fades', title: 'You saw more than you can say', mode: 'grid', hint: 'Dark letters are still there.',
      text: 'Twelve letters flash up and are gone. Most people can name only about <b>four</b>. Did they not see the rest? They did. If a tone asks for just <b>one row</b>, right after the flash, people know nearly all of it, whichever row it is. So for a moment the whole picture is there. Then it fades.',
      table: s => { const on = here1(s); return { w: 5.6, h: 4.2, items: [...ROWS1.map((r, j) => note('r' + j, 0, 0.3 + j * 1.25, r, { w: 1.3, h: 1.1, tone: s.ask === r ? 'k' : '' })), ...LETTERS1.map((c, i) => ({ id: 'c' + i, x: 1.4 + (i % 4) * 1.05, y: 0.3 + Math.floor(i / 4) * 1.25, h: 1.1, text: on[i] ? c : '·', dim: !on[i], tone: s.ask === ROWS1[Math.floor(i / 4)] ? 'k' : 'q' }))] }; },
      rows: s => [['Letters still there', here1(s).filter(Boolean).length, { max: 12, col: 'q' }], ['Letters you can say', said1(s), { max: 12, col: 'k' }]], worked: 'You can say four at most. The picture is gone before you get further.',
      more: 'George Sperling did this in 1960. The store is called <b>iconic memory</b> and lasts well under a second. The ear has one too, <b>echoic memory</b>, of a few seconds. That is why you sometimes say "What?" and then know the answer before it is repeated.',
      controls: [{ type: 'choice', key: 'ask', label: 'The tone asks for', options: [['all', 'Everything'], ['top', 'Top row'], ['middle', 'Middle row'], ['bottom', 'Bottom row']] }, { key: 'late', label: 'The tone comes after', min: 0, max: 1, step: 0.01, show: x => `${n2(x)} s` }], sweep: { key: 'late', path: [0, 0.8], ms: 4000 },
      try: { say: 'ask for one row so early that all four of its letters are still there.', show: { ask: 'middle', late: 0 }, ok: s => s.ask !== 'all' && said1(s) === 4, won: 'Four out of four in any row means that all twelve were there.' } },
    { name: 'First and last', title: 'The middle of the list suffers', ...DESK,
      text: 'Listen to twelve words, then say them in any order. The <b>last</b> words are easy, they are still on your mental desk. The <b>first</b> words are good too: they had the desk to themselves and were repeated often. The middle ones get neither. What happens if you must count backwards for a minute first?',
      draw: s => { const P = [-3.4, 3.4, 0.9, 3.4], L = Mind.list(12, 4, within(s.hold, 0.02, 0.4), s.when === 'later'); return [zero('z', P), ...bars('b', L, P, 'q', { tone: i => (i < 3 ? 'k' : i > 8 ? 'v' : 'q') }), ...Sig.make(12, i => tag('n' + i, slot(P, i, 12)[0], 0.6, String(i + 1), { size: 13 })), tag('t', 0, 0.15, 'place in the list', { size: 13 }), tag('u', -3.4, 4.6, 'chance to remember the word', { size: 13, align: 'left' })]; },
      rows: s => { const L = Mind.list(12, 4, within(s.hold, 0.02, 0.4), s.when === 'later'); return [['First word', L[0] * 100, { max: 100, col: 'k' }], ['Middle word', L[6] * 100, { max: 100, col: 'q' }], ['Last word', L[11] * 100, { max: 100, col: 'v' }]]; },
      more: 'This is the <b>modal model</b> of Atkinson and Shiffrin: a small short-term store in front of a huge long-term one. Here the desk holds four words, and a new word pushes out a random one. Language models with a very long text show something similar. They often find facts at the start and at the end better than in the middle.',
      controls: [{ type: 'choice', key: 'when', label: 'Say the words', options: [['now', 'At once'], ['later', 'After counting']] }, { key: 'hold', label: 'How well a word sticks', min: 0.02, max: 0.4, step: 0.01 }],
      try: { say: 'take away the advantage of the last words, but keep the one of the first.', show: { when: 'later', hold: 0.12 }, ok: s => { const L = Mind.list(12, 4, within(s.hold, 0.02, 0.4), s.when === 'later'); return L[11] < L[6] && L[0] > L[6]; }, won: 'Counting clears the desk. What was already stored stays.' } },
    { name: 'Pack it tighter', title: 'Thirteen letters in four places', mode: 'grid', hint: 'Tap a letter to cut in front of it.',
      text: 'Your mental desk has only about <b>four</b> places. Thirteen loose letters do not fit. But a place can hold a whole <b>group</b>, as long as you know it already. Cut the row so that every piece is something you know. Then all of it fits.',
      table: s => { const G = groups3(s); return { w: 10.2, h: 3.4, items: G.flatMap((g, k) => [...g.t].map((c, j) => { const i = g.from + j; return { id: 'c' + i, i, x: 0.1 + i * 0.7 + k * (G.length > 5 ? 0.06 : 0.25), y: 1, w: 0.68, h: 1.1, text: c, tone: KNOWN3.includes(g.t) ? 'k' : '', tap: i > 0, say: `${c}${i ? `, ${s.cuts[i] === '1' ? 'join with the letter before' : 'cut in front of it'}` : ''}` }; })) }; },
      tap: (s, c) => (c.i > 0 ? { cuts: [...s.cuts].map((v, i) => (i === c.i ? (v === '1' ? '0' : '1') : v)).join('') } : null),
      rows: s => [['Places needed', places3(s), { max: 13, col: places3(s) <= 4 ? 'k' : 'soft' }], ['Groups you know', groups3(s).map(g => g.t).filter(t => KNOWN3.includes(t)).join(', ') || 'none yet']], worked: 'A known group takes one place. An unknown one takes a place for every letter.',
      more: 'This is <b>chunking</b>. George Miller wrote about "seven, plus or minus two" things. When people cannot group or repeat, it is closer to four. Chess masters do not have a bigger desk, they know bigger pieces. A language model does the same with its text: it cuts it into <b>tokens</b>, common pieces of words, so that more fits in.',
      try: { say: 'cut the row so that it needs only four places.', show: { cuts: '0000100100100' }, ok: s => places3(s) <= 4, won: 'NASA, FBI, IBM, USA. You could say the letters backwards now.' } },
    { name: 'The voice in your head', title: 'Two seconds of tape', ...DESK,
      text: 'To keep a phone number you say it to yourself, over and over. This inner tape is only about <b>two seconds</b> long. What you cannot say in two seconds falls off before it comes round again. So <b>short</b> words are easier to keep than long ones, and fast talkers can keep more.',
      draw: s => { const n = fits4(s), a = TAU * secs4(s) / 2, at = (t, r) => [r * Math.sin(t), 2.5 + r * Math.cos(t)]; return [path('c', span(0, TAU, 80).map(t => at(t, 1.75)), 'soft', { w: 1.4 }), ...Sig.make(16, i => { const on = i < n, b = on ? i : 0; return path('w' + i, span(b * a + 0.04, (b + 1) * a - 0.04, 24).map(t => at(t, 1.75)), i % 2 ? 'k' : 'q', { w: 13, alpha: on ? 0.85 : 0.011 }); }), word('n', 0, 2.7, String(n), 'ink', { size: 44 }), tag('m', 0, 2.05, 'words fit', { size: 14 }), tag('t', 0, 0.3, 'one round is two seconds', { size: 13 })]; },
      rows: s => [['One word takes', `${n2(secs4(s))} s`], ['Words that fit', `<b>${fits4(s)}</b>`]],
      more: 'Alan Baddeley and Graham Hitch called this the <b>phonological loop</b>. It is one part of <b>working memory</b>. The others are a sketchpad for pictures, a boss who decides what gets attention, and a place where it all comes together. Because the parts are separate, you can hold a number in mind and still judge shapes.',
      controls: [{ key: 'syllables', label: 'Syllables per word', min: 1, max: 5, step: 1 }, { key: 'speed', label: 'Speed of talking', min: 0.7, max: 1.8, step: 0.05, show: x => `${n2(x)} times` }],
      try: { say: 'keep five words of three syllables or more.', show: { syllables: 3, speed: 1.6 }, ok: s => s.syllables >= 3 && fits4(s) >= 5, won: 'Only a very fast inner voice can do that.' } },
  ],
  lab: { html: '<p>The experiment for this lesson comes next.</p>', mount() {} },
  builder: { inputs: {}, vary: [], blocks: [], tasks: [] },
  code: () => 'import numpy as np',
  about: '<p>This lesson is still growing.</p>',
});
}
