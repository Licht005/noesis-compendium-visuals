{
const NAMES = { a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo' }, VOWELS = Object.entries(NAMES), hear = x => Sig.play(x), loud = g => 20 * Math.log10(Math.max(1e-9, g));
// Step 1: 0 to 4000 Hz, 55 decibels from bottom to top.
const NOTES = [-3.4, 3.4, 0.6, 3.6], level = (F, f) => within((loud(Aud.throat(F, f)) + 42) / 62, 0, 1);
// Step 2: the map of vowels.
const onMap = (f1, f2) => [-3 + 6 * (f2 - 600) / 1900, 4.4 - 4 * (f1 - 200) / 700], nearest = (f1, f2) => VOWELS.map(([k]) => [k, Math.hypot(Aud.mel(f1) - Aud.mel(Aud.SOUNDS[k].F[0]), Aud.mel(f2) - Aud.mel(Aud.SOUNDS[k].F[1]))]).sort((a, b) => a[1] - b[1])[0];
// Step 3: "sah, shee" with pauses.
const MIXED = Aud.say([['_', 0.08], ['s', 0.16], ['a', 0.24], ['_', 0.12], ['S', 0.16], ['i', 0.24], ['_', 0.08]]), LONG = MIXED.length / Aud.FS, TOPS = Math.max(...MIXED.map(Math.abs)), view3 = Stat.keep(at => { const a = within(Math.round(at * Aud.FS) - 200, 0, MIXED.length - 400), x = MIXED.slice(a, a + 400); return { x, r: Sig.rms(x), c: Aud.crossings(x) * Aud.FS }; }), kindOf = ({ r, c }) => (r < 0.004 ? 'silence' : c > 2500 ? 'hiss' : 'buzz');
// Step 4: a voice of 160 Hz repeats after 100 samples.
const VOICED = Aud.say([['e', 0.3]], { pitch: 160 }).slice(1600, 2400), TOP4 = Math.max(...VOICED.map(Math.abs)), ALIKE = Aud.self(VOICED, 230).map((v, k, R) => v / (800 - k) / (R[0] / 800));
const EASY = Aud.say([['y'], ['e', 0.1], ['s', 0.13]]);
// Step 6: the "eh" before and after lifting. The gain of the filter at f Hz is |1 − a · e^(−jω)|.
const lifted = (f, a) => loud(Aud.throat(Aud.SOUNDS.e.F, f) * Math.hypot(1 - a * Math.cos(TAU * f / 16000), a * Math.sin(TAU * f / 16000))), hill = Stat.keep((a, lo, hi) => Math.max(...span(lo, hi, 100).map(f => lifted(f, a))));
const BEEP = f => Sig.make(6400, i => Math.sin(TAU * f * i / 16000));
const WALL = Stat.keep(n => Sig.make(n, i => Aud.corners(i, n, 0, 8000)));
// Step 9: the average of the middle pieces of an "eh" in 24 buckets.
const STEADY = (who, pitch, n = 24) => { const P = Aud.power(Aud.lift(Aud.say([[who, 0.3]], { pitch })).slice(1600, 3600)); return Aud.bank(n, 512, 16000).map(w => Stat.mean(P.map(p => V.dot(w, p)))); }, SOFT9 = STEADY('e', 120), TOP9 = Math.max(...SOFT9);
// Step 10: a few words with both pictures.
const WORDS = { yoyo: ['Yo-yo', [['y'], ['o', 0.17], ['y'], ['o', 0.26]]], show: ['Show', [['S'], ['o', 0.2], ['u', 0.14]]], money: ['Money', [['m'], ['a', 0.13], ['n'], ['i', 0.24]]], easy: ['Easy', [['i', 0.2], ['z'], ['i', 0.24]]] }, SPOKEN = Object.fromEntries(Object.entries(WORDS).map(([k, [, l]]) => [k, Aud.say([['_', 0.05], ...l, ['_', 0.06]], { pitch: u => 135 - 35 * u })])), photo10 = Stat.keep((k, r) => Aud.look(SPOKEN[k], { ear: r === 'ear', rows: 40, top: 8000 })), FILM = [-3, 3.4, 0.5, 4.4];
// Step 11: 40 buckets of a low "eh", where single notes of the buzz can be seen.
const RAW11 = STEADY('e', 200, 40).map(v => Math.log(v)), COS11 = Aud.dct(RAW11), smooth = Stat.keep(k => Aud.undct(COS11.slice(0, k), 40)), gap11 = k => Stat.mean(smooth(k).map((v, i) => Math.abs(v - RAW11[i]))), LOW11 = Math.min(...RAW11), HIGH11 = Math.max(...RAW11);
// Step 12: 13 numbers for a vowel, without the first one, which is the loudness.
const thirteen = Stat.keep((who, pitch) => Aud.dct(STEADY(who, pitch, 26).map(v => Math.log(v)), 13).map((v, i) => (i ? v : 0))), apart = s => V.len(V.sub(thirteen('a', 120), thirteen(s.who2, s.high2)));
// Step 13: the second number of "yo-yo" over time, and its change per piece, from two pieces before to two after.
const TRACK = Aud.shapes(SPOKEN.yoyo).map(c => c[2]), CHANGE = TRACK.map((_, i) => { const g = k => TRACK[within(i + k, 0, TRACK.length - 1)]; return (g(1) - g(-1) + 2 * (g(2) - g(-2))) / 10; }), MOST = Math.max(...CHANGE.map(Math.abs)), piece13 = s => within(Math.round(s.at * (TRACK.length - 1)), 0, TRACK.length - 1);

Kit.add({
  id: 'voice', tab: 'Hearing a voice', title: 'What a computer hears in a voice',
  intro: 'A recording is a long list of numbers, 16,000 for every second. Hardly any of them mean something on their own. In this lesson you find out how a voice is made, and you turn it into the small, tidy picture that speech programs look at.',
  state: { who: 'a', high: 120, f1: 500, f2: 1500, spot: 0.32, lag: 40, len: 40, hop: 20, a: 0, tone: 4000, n: 10, quiet: 1, scale: 'plain', word: 'yoyo', ruler: 'hz', keep: 3, who2: 'a', high2: 120, at: 0.1, now: [2, 1, -1], old: [1, 3, -2], part: [2, 1, 3], tent: [0.5, 1, 0.5] },
  steps: [
    { name: 'Buzz and throat', title: 'How you make a vowel', ...DESK,
      text: 'Say "ah", then "ee". Your vocal cords do the same both times: they <b>buzz</b>. The buzz holds many notes at once (blue lines). Your throat and mouth let some through and hold others back (orange curve). Change the <b>vowel</b> and only the curve moves. Change the <b>pitch</b> and only the lines move.',
      draw: s => { const F = Aud.SOUNDS[s.who].F; return [zero('z', NOTES), segs('h', Sig.make(Math.floor(4000 / s.high), i => (i + 1) * s.high).flatMap(f => [inPane(NOTES, f / 4000, 0), inPane(NOTES, f / 4000, level(F, f))]), 'q', { w: 3 }), path('e', span(0, 4000, 160).map(f => inPane(NOTES, f / 4000, level(F, f))), 'k', { w: 3.6 }), ...marks('m', NOTES, 0.3, 0, 4000, [0, 1000, 2000, 3000, 4000], x => `${x}`), tag('x', 0, -0.05, 'pitch in Hz', { size: 12 })]; },
      rows: s => [['Buzz', `${n2(s.high)} times per second`], ['Peaks of the curve', Aud.SOUNDS[s.who].F.join(', ') + ' Hz']],
      more: 'This is the <b>source-filter model</b>. The peaks of the curve are called <b>formants</b>. The first two are nearly enough to tell the vowels apart. The numbers here are rounded, typical values for a grown-up. Every speaker has slightly different ones.',
      controls: [{ type: 'choice', key: 'who', label: 'Vowel', options: VOWELS }, { key: 'high', label: 'Pitch', min: 80, max: 300, step: 5, show: x => `${x} Hz` }, listen(s => hear(Aud.say([[s.who, 0.6]], { pitch: s.high })))], sweep: { key: 'high', path: [80, 240], ms: 5000, whole: 5 },
      try: { say: 'make an "ee" with a high voice, above 250 Hz.', show: { who: 'i', high: 270 }, ok: s => s.who === 'i' && s.high > 250, won: 'The lines are far apart now, but the curve is still that of an "ee".' } },
    { name: 'Map of vowels', title: 'Two numbers make a vowel', ...DESK, hint: 'Drag the orange dot, then press Listen.',
      text: 'The first two peaks work like a <b>map</b>. Up and down is the first peak: it rises when you open your mouth. Left and right is the second: it rises when your tongue moves forward. Drag the dot, press Listen, and drag again. Between the names you get vowels from other languages.',
      drag: (s, key, p) => (key === 'spot2' ? { f1: within(Math.round((200 + (4.4 - p[1]) / 4 * 700) / 10) * 10, 200, 900), f2: within(Math.round((600 + (p[0] + 3) / 6 * 1900) / 10) * 10, 600, 2500) } : null),
      draw: s => [rim('r', [-3.25, 3.25, 0.2, 4.65]), ...VOWELS.map(([k, name]) => { const [x, y] = onMap(...Aud.SOUNDS[k].F); return [dots('d' + k, [[x, y]], 'q', { size: 7 }), tag('t' + k, x, y - 0.32, name, { col: 'q', size: 16 })]; }).flat(), dots('spot', [onMap(s.f1, s.f2)], 'k', { size: 9, grab: 'spot2' }), tag('ax', 0, -0.05, 'second peak: tongue back to front', { size: 12 }), tag('ay', -3.1, 4.42, 'mouth nearly closed', { size: 12, align: 'left' }), tag('az', -3.1, 0.42, 'mouth wide open', { size: 12, align: 'left' })],
      rows: s => { const [k, d] = nearest(s.f1, s.f2); return [['Closest vowel', NAMES[k]], ['How far away', Math.min(600, d), { max: 600, col: 'k' }]]; }, worked: 'The distance is measured on the ruler of the ear, which comes in a few steps.',
      more: 'Phoneticians draw this map too, usually mirrored and turned, so that it looks like a head facing left. A speech program does not get these two numbers for free. It has to find them in the recording, or learn something that works as well.',
      controls: [{ key: 'f1', label: 'First peak', min: 200, max: 900, step: 10, show: x => `${x} Hz` }, { key: 'f2', label: 'Second peak', min: 600, max: 2500, step: 10, show: x => `${x} Hz` }, listen(s => hear(Aud.say([[[s.f1, s.f2, Math.max(2400, s.f2 + 500)], 0.6]])))],
      try: { say: 'find an "oo" with the dot, closer than 60.', show: { f1: 310, f2: 880 }, ok: s => { const [k, d] = nearest(s.f1, s.f2); return k === 'u' && d < 60; }, won: 'Mouth nearly closed, tongue back. Your own mouth does the same.' } },
    { name: 'Buzz, hiss, silence', title: 'Two simple clues', ...DESK, hint: 'Drag the pink dot.',
      text: 'Not every sound of speech is a buzz. "s" and "sh" are a <b>hiss</b>, just rushing air. Two easy numbers tell them apart. How <b>loud</b> is a short piece? And how often does the wave <b>cross zero</b>? A buzz crosses rarely, a hiss all the time. Move the window over "sah, shee".',
      draw: s => { const P = [-3.4, 3.4, 3.75, 0.8], Q = [-3.4, 3.4, 1.15, 0.85], W = view3(s.spot), m = Math.max(0.004, ...W.x.map(Math.abs)), x = inPane(P, s.spot / LONG, 0)[0]; return [title('t', P, 4.8, 'the recording'), hull('h', MIXED, P), zero('z', P), slab('w', [x - 0.09, x + 0.09, 2.95, 4.55], 'v', { alpha: 2.4 }), dots('d', [[x, 2.8]], 'v', { size: 7, grab: 'spot' }), title('t2', Q, 2.35, '25 milliseconds of it, enlarged'), zero('z2', Q), path('p', W.x.slice(0, 400).map((v, i) => inPane(Q, i / 399, v / m)), 'v', { w: 2 })]; },
      rows: s => { const W = view3(s.spot); return [['Loudness', within(1 + loud(W.r / TOPS) / 60, 0, 1), { max: 1, col: 'q' }], ['Crossings', `${many(W.c)} per second`], ['So it is a', `<b>${kindOf(W)}</b>`]]; }, worked: 'The rule here: very quiet is silence. More than 2,500 crossings per second is a hiss.',
      more: 'A pure tone of f Hz crosses zero 2 · f times per second, so counting crossings is a rough way to measure pitch. In a noisy street both clues fail. Lesson 3 shows how programs decide whether anybody is speaking at all.',
      controls: [{ key: 'spot', label: 'Window at', min: 0.02, max: 1.06, step: 0.01, show: x => `${n2(x)} s`, drag: p => (p[0] + 3.4) / 6.8 * LONG }, listen(() => hear(MIXED))], sweep: { key: 'spot', path: [0.02, 1.06], ms: 8000 },
      try: { say: 'put the window on a hiss.', show: { spot: 0.16 }, ok: s => kindOf(view3(s.spot)) === 'hiss', won: 'Thousands of crossings per second, and no regular pattern.' } },
    { name: 'Find the pitch', title: 'Slide a copy until it fits', ...DESK, hint: 'Drag the pink dot.',
      text: 'How high is a voice? Lay a <b>copy</b> (pink) over the recording and slide it to the right. After exactly one buzz the wave repeats, and the copy fits again. The curve at the bottom shows how well it fits at each shift. The first high peak is the length of one buzz.',
      draw: s => { const P = [-3.4, 3.4, 3.6, 1], Q = [-3.4, 3.4, 1.15, 0.85], k = Math.round(s.lag); return [zero('z', P), path('x', VOICED.slice(0, 480).map((v, i) => inPane(P, i / 479, v / TOP4)), 'q', { w: 2.8 }), path('y', Sig.make(480, i => inPane(P, i / 479, (i < k ? 0 : VOICED[i - k]) / TOP4)), 'v', { w: 2, alpha: 0.85 }), title('t', Q, 2.3, 'how well the copy fits'), zero('z2', Q), wave('r', ALIKE, Q, 'k', { w: 3 }), segs('l', [inPane(Q, k / 230, -0.9), inPane(Q, k / 230, 1)], 'v', { w: 1.6 }), dots('d', [inPane(Q, k / 230, -0.9)], 'v', { size: 7, grab: 'lag' })]; },
      rows: s => [['Fit', ALIKE[Math.round(s.lag)], { max: 1, both: true, col: 'k' }], ['Shift', `${n2(s.lag / 16)} ms`], ['Buzzes per second', n2(16000 / s.lag, 0)]],
      more: 'This is <b>autocorrelation</b>: R[k] = Σ x[n] · x[n + k], a dot product of the sound with its own shifted copy. There is also a peak at twice the shift. A program that picks that one hears the voice an octave too low, a common mistake. Pitch trackers have extra rules against it.',
      controls: [{ key: 'lag', label: 'Shift', min: 20, max: 230, step: 1, show: x => `${x} samples`, drag: p => (p[0] + 3.4) / 6.8 * 230 }, listen(() => hear(Aud.say([['e', 0.6]], { pitch: 160 })))], sweep: { key: 'lag', path: [20, 230], ms: 8000, whole: true },
      try: { say: 'find the pitch of this voice.', show: { lag: 100 }, ok: s => Math.abs(s.lag - 100) <= 1, won: 'It fits after 100 samples. 16,000 ÷ 100 gives 160 Hz.' } },
    { name: 'Short pieces', title: 'Cut the sound into pieces', ...DESK,
      text: 'Speech changes all the time, but within a <b>very short</b> moment it stands nearly still. So the recording is cut into short pieces, each faded in and out. They <b>overlap</b>, so that nothing falls between two pieces. Each piece becomes one column of the picture.',
      draw: s => { const P = [-3.4, 3.4, 1.4, 0.9], ms = EASY.length / 16, n = Math.min(60, Aud.pieces(ms, s.len, s.hop)); return [hull('h', EASY, P), zero('z', P), ...Sig.make(60, i => { const on = i < n, a = i * s.hop; return path('w' + i, span(0, 1, 16).map(u => [P[0] + 6.8 * (on ? (a + u * s.len) / ms : 0), 2.75 + (i % 3) * 0.12 + 1.3 * (0.54 - 0.46 * Math.cos(TAU * u))]), i % 2 ? 'v' : 'k', { w: 2, alpha: on ? 0.8 : 0.011 }); }), tag('a', -3.4, 4.75, 'the pieces', { align: 'left' }), tag('b', -3.4, 0.2, `the word "yes", ${n2(ms, 0)} ms long`, { align: 'left' })]; },
      rows: s => [['Pieces per second', `<b>${Aud.pieces(1000, s.len, s.hop)}</b>`], ['Samples in one piece', many(s.len * 16)], ['Overlap', s.hop < s.len ? `${n2(100 - 100 * s.hop / s.len, 0)}%` : 'none']], worked: s => (s.hop > s.len ? 'There are gaps now. What happens in them is lost.' : ''),
      more: 'With N samples in all, pieces of length L and a step of H there are ⌊(N − L) ÷ H⌋ + 1 pieces. The fading uses a <b>Hamming window</b>. Why it helps, and why long pieces blur the time while short ones blur the pitch, is shown in <a href="../chapter-09/#time">chapter 9</a>.',
      controls: [{ key: 'len', label: 'Length', min: 10, max: 60, step: 5, show: x => `${x} ms` }, { key: 'hop', label: 'A new one every', min: 5, max: 60, step: 5, show: x => `${x} ms` }, listen(() => hear(EASY))],
      try: { say: 'use the setting most speech programs use: pieces of 25 ms, and 98 of them per second.', show: { len: 25, hop: 10 }, ok: s => s.len === 25 && s.hop === 10, won: 'A new piece every 10 milliseconds. That is quick enough for every sound of speech.' } },
    { name: 'Lift the highs', title: 'Give the quiet notes a chance', ...DESK,
      text: 'In a voice, the low notes are much <b>stronger</b> than the high ones. But the high ones tell you which vowel it is. A small trick helps: from every sample, take away a part of the <b>sample before</b>. Slow swings hardly change from one sample to the next, so they shrink. Quick ones stay.',
      draw: s => { const P = [-3.4, 3.4, 0.7, 3.7], y = v => within((v + 45) / 66, 0, 1), go = a => span(0, 4000, 160).map(f => inPane(P, f / 4000, y(lifted(f, a)))); return [zero('z', P), path('o', go(0), 'q', { w: 2, dash: [6, 5], alpha: 0.8 }), path('n', go(s.a), 'k', { w: 4 }), ...marks('m', P, 0.4, 0, 4000, [0, 1000, 2000, 3000, 4000], x => `${x}`), tag('x', 0, 0.05, 'pitch in Hz', { size: 12 }), dots('p', [[530, 0], [1850, 1]].map(([f]) => inPane(P, f / 4000, y(lifted(f, s.a)))), 'v', { size: 6 }), tag('t', 3.4, 4.7, 'dashed: before', { align: 'right', col: 'q' })]; },
      rows: s => [['First peak', `${n2(hill(s.a, 300, 800), 0)} dB`], ['Second peak', `${n2(hill(s.a, 1500, 2200), 0)} dB`]],
      more: 'The formula is y[n] = x[n] − a · x[n − 1], and a is usually 0.97. It is called <b>pre-emphasis</b>. The older chains always had it. Large neural networks often leave it out, because they can learn to do the same.',
      controls: [{ key: 'a', label: 'How much to take away', min: 0, max: 0.97, step: 0.01 }], sweep: { key: 'a', path: [0, 0.6], ms: 5000 },
      try: { say: 'make the second peak at least as strong as the first.', show: { a: 0.97 }, ok: s => hill(s.a, 1500, 2200) >= hill(s.a, 300, 800), won: 'Now both peaks are easy to see.' } },
    { name: 'Ruler of the ear', title: 'Your ear uses another ruler', ...DESK, hint: 'Drag the pink dot.',
      text: 'From 200 to 400 Hz is a big jump for your ear. From 7000 to 7200 Hz you hardly hear a difference. The upper ruler counts in <b>Hz</b>. The lower one is spaced the way we <b>hear</b>. Low notes get a lot of room, high ones are squeezed together.',
      draw: s => { const X = f => -3.3 + 6.6 * f / 8000, Y = f => -3.3 + 6.6 * Aud.mel(f) / Aud.mel(8000), T = [0, 500, 1000, 2000, 3000, 4000, 6000, 8000]; return [path('a', [[-3.3, 3.7], [3.3, 3.7]], 'soft', { w: 2 }), path('b', [[-3.3, 1.2], [3.3, 1.2]], 'soft', { w: 2 }), segs('l', T.flatMap(f => [[X(f), 3.7], [Y(f), 1.2]]), 'q', { w: 1.6, alpha: 0.7 }), ...T.map((f, i) => tag('t' + i, X(f), 3.98, String(f), { size: 12 })), ...T.map((f, i) => tag('u' + i, Y(f), 0.92, String(f), { size: 12, alpha: 0.9 })), tag('n1', -3.3, 4.45, 'spaced in Hz', { align: 'left' }), tag('n2', -3.3, 0.4, 'spaced as we hear it', { align: 'left' }), path('p', [[X(s.tone), 3.7], [Y(s.tone), 1.2]], 'v', { w: 3.4 }), dots('e', [[Y(s.tone), 1.2]], 'v', { size: 6 }), segs('mid', [[0, 1.0], [0, 1.45]], 'ink', { w: 2 }), dots('d', [[X(s.tone), 3.7]], 'v', { size: 8, grab: 'tone' })]; },
      rows: s => [['Tone', `${many(s.tone)} Hz`], ['On the ear’s ruler', Aud.mel(s.tone), { max: Aud.mel(8000), col: 'v' }]], worked: 'The black mark on the lower ruler is its middle.',
      more: 'This ruler is the <b>mel scale</b>: m = 2595 · log₁₀(1 + f ÷ 700). It comes from listening tests and there are several versions of it. Up to about 1000 Hz it is nearly even. Far above that, equal steps mean equal <b>ratios</b>, as with octaves.',
      controls: [{ key: 'tone', label: 'Tone', min: 100, max: 8000, step: 20, show: x => `${many(x)} Hz`, drag: p => (p[0] + 3.3) / 6.6 * 8000 }, listen(s => hear(BEEP(s.tone)))],
      try: { say: 'find the tone that lies in the middle of the ear’s ruler.', show: { tone: 1760 }, ok: s => Math.abs(Aud.mel(s.tone) / Aud.mel(8000) - 0.5) < 0.012, won: 'About 1,770 Hz. Three quarters of the Hz ruler lie above the middle of your hearing.' } },
    { name: 'Buckets', title: 'Collect the notes in buckets', ...DESK,
      text: 'One piece of sound has 257 bars in its spectrum. That is more than we need. So we put them into <b>buckets</b>. On the ear’s ruler all buckets have the same width. In Hz that means <b>narrow</b> buckets for low notes and <b>wide</b> ones for high notes. Each bucket gives one number.',
      draw: s => { const P = [-3.4, 3.4, 0.9, 3.1], C = WALL(s.n); return [zero('z', P), ...Sig.make(40, i => { const c = C[i], p = c ? c.map((f, k) => inPane(P, f / 8000, +(k === 1))) : [[-3.4, 0.9], [-3.4, 0.9], [-3.4, 0.9]]; return path('b' + i, p, i % 2 ? 'k' : 'q', { w: 2.2, alpha: c ? 0.95 : 0.011 }); }), ...marks('m', P, 0.6, 0, 8000, [0, 2000, 4000, 6000, 8000], x => `${x}`), tag('x', 0, 0.2, 'pitch in Hz', { size: 12 })]; },
      rows: s => { const C = WALL(s.n), w = c => `${many(c[2] - c[0])} Hz wide`; return [['Numbers per piece', `257 → <b>${s.n}</b>`], ['First bucket', w(C[0])], ['Last bucket', w(C.at(-1))]]; },
      more: 'The triangles are the <b>mel filter bank</b>. A note near the tip of a triangle counts fully, one near its foot hardly at all. Neighbours overlap by half, so every note between the first and the last tip counts exactly once in total. Speech programs use between 40 and 128 buckets.',
      controls: [{ key: 'n', label: 'Buckets', min: 4, max: 40, step: 1 }], sweep: { key: 'n', path: [4, 30], ms: 6000, whole: true },
      try: { say: 'use enough buckets to make the first one narrower than 100 Hz.', show: { n: 40 }, ok: s => WALL(s.n)[0][2] < 100, won: 'Now two low notes close together land in different buckets.' } },
    { name: 'Loud and quiet', title: 'Why everything goes through a logarithm', ...DESK,
      text: 'You understand a whisper as well as a shout. The raw numbers do not: turn the voice down and the picture <b>disappears</b>. The logarithm turns "ten times weaker" into "one step down". Then a quieter voice has the <b>same shape</b>, only a bit lower.',
      draw: s => { const P = [-3.4, 3.4, 0.7, 3.6], e = SOFT9.map(v => v * s.quiet ** 2 / TOP9); return [zero('z', P), ...bars('b', e.map(v => (s.scale === 'log' ? within(1 + Math.log10(v + 1e-12) / 7, 0.004, 1) : Math.max(0.003, v))), P, 'k'), tag('l', -3.4, 0.38, 'low', { align: 'left', size: 12 }), tag('h', 3.4, 0.38, 'high', { align: 'right', size: 12 }), tag('t', 0, 0.38, '24 buckets', { size: 12 })]; },
      rows: s => [['Loudness', `${n2(s.quiet * 100, 0)}%`], ['Power', `${n2(s.quiet ** 2 * 100, 2)}%`]], worked: s => (s.scale === 'log' ? 'Each step up means the same factor.' : 'The bars show the power itself.'),
      more: 'If all samples are multiplied by g, the power in every bucket is multiplied by g², and its logarithm grows by 2 · log g, the same for all buckets. Our ears work in a similar way: they notice <b>ratios</b>. That is also why loudness is measured in decibels.',
      controls: [{ type: 'choice', key: 'scale', label: 'Show', options: [['plain', 'The power'], ['log', 'Its logarithm']] }, { key: 'quiet', label: 'Loudness', min: 0.02, max: 1, step: 0.02, show: x => `${n2(x * 100, 0)}%` }], sweep: { key: 'quiet', path: [1, 0.02], ms: 5000 },
      try: { say: 'turn the voice down to 10% or less, but keep the shape visible.', show: { quiet: 0.1, scale: 'log' }, ok: s => s.quiet <= 0.1 && s.scale === 'log', won: 'The two hills of the "eh" are still there.' } },
    { name: 'The finished picture', title: 'What a speech program looks at', ...DESK,
      text: 'Now put it together: short pieces, buckets, logarithm. The result is a small <b>picture of the word</b>, with time from left to right and low notes at the bottom. Switch to the ear’s ruler: the part where vowels differ gets more <b>room</b>. A hiss is a cloud near the top.',
      draw: s => [heat('h' + s.word + s.ruler, photo10(s.word, s.ruler), FILM, 'q'), rim('r', FILM), ...(s.ruler === 'ear' ? [500, 1000, 2000, 4000, 7000] : [1000, 2000, 4000, 6000]).map((f, i) => { const u = s.ruler === 'ear' ? (Aud.mel(f) - Aud.mel(60)) / (Aud.mel(8000) - Aud.mel(60)) : f / 8000; return tag('f' + i, -3.1, 0.5 + 3.9 * u, String(f), { size: 12, align: 'right' }); }), tag('t', 0.2, 0.2, 'time', { size: 12 }), tag('hz', -3.75, 4.65, 'pitch in Hz', { size: 12, align: 'left' })],
      rows: s => [['Samples', many(SPOKEN[s.word].length)], ['Fields of the picture', `40 × ${photo10(s.word, s.ruler)[0].length} = ${many(40 * photo10(s.word, s.ruler)[0].length)}`]],
      more: 'This is the <b>log-mel spectrogram</b>, the usual input of modern speech recognisers. Whisper, for example, uses 80 buckets, with pieces of 25 ms every 10 ms. From here on, speech is a picture, and much of what you know from <a href="../chapter-08/">computer vision</a> works for it.',
      controls: [{ type: 'choice', key: 'word', label: 'Word', options: Object.entries(WORDS).map(([k, v]) => [k, v[0]]) }, { type: 'choice', key: 'ruler', label: 'Ruler', options: [['hz', 'Hz'], ['ear', 'Ear']] }, listen(s => hear(SPOKEN[s.word]))],
      try: { say: 'find the word that begins with a hiss.', show: { word: 'show' }, ok: s => s.word === 'show', won: 'The "sh" is the cloud at the left. It has no lines, because nothing buzzes.' } },
    { name: 'Shape without pitch', title: 'Describe a hill with a few numbers', ...DESK,
      text: 'The dots are the 40 buckets of one piece. They follow the <b>hills</b> of the vowel, and they <b>wiggle</b>, because of the notes of the buzz. We want the hills only. So we build the curve from waves, slow ones first. A <b>few</b> slow waves give the hills. The quick ones only add the wiggles.',
      draw: s => { const P = [-3.4, 3.4, 0.6, 3.7], y = v => (v - LOW11) / (HIGH11 - LOW11); return [zero('z', P), dots('d', RAW11.map((v, i) => inPane(P, (i + 0.5) / 40, y(v))), 'q', { size: 4.5 }), path('c', smooth(s.keep).map((v, i) => inPane(P, (i + 0.5) / 40, y(v))), 'k', { w: 4 }), tag('l', -3.4, 0.28, 'low', { align: 'left', size: 12 }), tag('h', 3.4, 0.28, 'high', { align: 'right', size: 12 })]; },
      rows: s => [['Numbers kept', `${s.keep} of 40`], ['Average gap', gap11(s.keep), { max: 1.5, col: 'k' }]], worked: s => (s.keep < 8 ? 'Too few: the hills are not there yet.' : s.keep < 19 ? 'The hills are there, the wiggles are not.' : 'Now the curve follows the pitch as well.'),
      more: 'The waves come from the <b>discrete cosine transform</b>. The numbers are called <b>MFCCs</b>, mel-frequency cepstral coefficients. "Cepstral" is "spectral" with its first letters turned around, because it is a spectrum of a spectrum. Usually 13 are kept. Neural networks mostly take the 40 or 80 buckets directly and find out for themselves what matters.',
      controls: [{ key: 'keep', label: 'Waves', min: 1, max: 40, step: 1 }], sweep: { key: 'keep', path: [1, 40], ms: 8000, whole: true },
      try: { say: 'keep the usual number of 13.', show: { keep: 13 }, ok: s => s.keep === 13, won: 'Thirteen numbers instead of 40, and the shape is still easy to recognise.' } },
    { name: 'Same word, other voice', title: 'Do the numbers mean the vowel?', ...DESK,
      text: 'Here is the test. Blue is an "ah" by a low voice, described with 13 numbers. Orange is a second voice. First change only its <b>pitch</b>: the two curves stay close. Then change the <b>vowel</b>: they move far apart. That is what we wanted. The numbers say <b>what</b> is spoken more than <b>who</b> speaks.',
      draw: s => { const P = [-3.4, 3.4, 2.4, 0.42], go = (w, h) => Aud.undct(thirteen(w, h), 60).map((v, i) => inPane(P, i / 59, within(v, -5, 5))); return [zero('z', P), path('a', go('a', 120), 'q', { w: 3.6 }), path('b', go(s.who2, s.high2), 'k', { w: 3.6 }), tag('t1', -3.4, 4.7, '"ah" at 120 Hz', { col: 'q', align: 'left' }), tag('t2', 3.4, 4.7, `"${NAMES[s.who2]}" at ${s.high2} Hz`, { col: 'k', align: 'right' }), tag('l', -3.4, 0.1, 'low', { align: 'left', size: 12 }), tag('h', 3.4, 0.1, 'high', { align: 'right', size: 12 })]; },
      rows: s => [['Distance', apart(s), { max: 14, col: 'k' }]],
      more: 'The first of the 13 numbers is the loudness, so it is left out here. A real second speaker also has a shorter or longer throat, which moves the hills. That is why speech programs still need <b>many</b> different voices to learn from, and why the same numbers can also be used to tell speakers apart, as in lesson 4.',
      controls: [{ key: 'high2', label: 'Pitch of the second voice', min: 90, max: 260, step: 10, show: x => `${x} Hz` }, { type: 'choice', key: 'who2', label: 'Its vowel', options: VOWELS }, listen(s => hear([...Aud.say([['a', 0.35], ['_', 0.15]], { pitch: 120 }), ...Aud.say([[s.who2, 0.35]], { pitch: s.high2 })]), 'Listen to both')], sweep: { key: 'high2', path: [90, 260], ms: 5000, whole: 10 },
      try: { say: 'make the distance larger than 6.', show: { who2: 'i' }, ok: s => apart(s) > 6, won: 'Another vowel changes much more than another pitch.' } },
    { name: 'What changes', extra: true, title: 'Speech lives from change', ...DESK, hint: 'Drag the pink dot.',
      text: 'One piece alone says little about "yo-yo". The word is a <b>movement</b>: the mouth opens, closes and opens again. So older systems added the <b>change</b> of each number to the list. The upper curve is one of the 13 numbers over time, the lower one says how fast it moves.',
      draw: s => { const P = [-3.4, 3.4, 3.4, 1], Q = [-3.4, 3.4, 1.1, 0.8], m = Stat.mean(TRACK), r = Math.max(...TRACK.map(v => Math.abs(v - m))), i = piece13(s), u = i / (TRACK.length - 1); return [title('t1', P, 4.75, 'one number over time'), zero('z', P), wave('a', TRACK.map(v => (v - m) / r), P, 'q', { w: 3.4 }), title('t2', Q, 2.15, 'how fast it changes'), zero('z2', Q), wave('b', CHANGE.map(v => v / MOST), Q, 'k', { w: 3.4 }), segs('l', [inPane(Q, u, -1), inPane(P, u, 1)], 'v', { w: 1.6 }), dots('d', [inPane(Q, u, -1)], 'v', { size: 7, grab: 'at' })]; },
      rows: s => [['Number', n2(TRACK[piece13(s)])], ['Change', CHANGE[piece13(s)], { max: MOST, both: true, col: 'k' }]],
      more: 'These are the <b>delta</b> features. Do it twice and you get delta-deltas, the change of the change. 13 + 13 + 13 = 39 numbers per piece was the standard for many years. A network that sees many pieces at once can work out such changes by itself.',
      controls: [{ key: 'at', label: 'Moment', min: 0, max: 1, step: 0.01, drag: p => (p[0] + 3.4) / 6.8 }, listen(() => hear(SPOKEN.yoyo))], sweep: { key: 'at', path: [0, 1], ms: 7000 },
      try: { say: 'find the moment of the fastest change, up or down.', show: { at: +(CHANGE.findIndex(v => Math.abs(v) === MOST) / (TRACK.length - 1)).toFixed(2) }, ok: s => Math.abs(CHANGE[piece13(s)]) > 0.93 * MOST, won: 'Here the mouth moves quickly from one sound to the next.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Talk with your finger</h2><p>This is the map of vowels again. Draw a path across it and the computed voice says what you drew, as if your finger were its tongue. Straight lines between two vowels already sound like words.</p>
      <div class="pick"><span>Start from</span><div id="say10"><button data-k="wow">Wow</button><button data-k="yeah">Yeah</button><button data-k="why">Why</button><button data-k="own">My own</button></div></div>
      <div class="pick"><span>Voice</span><div id="voice10"><button data-k="low">Low</button><button data-k="mid">Middle</button><button data-k="kid">Child</button></div></div>
      <p id="told10" aria-live="polite"></p><p><button id="talk10" class="solid">Listen</button></p></div>
      <div><canvas id="map10" style="aspect-ratio:1.35;cursor:crosshair;touch-action:none" role="img" aria-label="Map of vowels. Draw a path over it to make the voice speak"></canvas></div></div>`,
    mount() {
      const E = easel($('map10')), READY = { wow: 'uau', yeah: 'iea', why: 'uai' }, WHO = { low: [100, 0.96], mid: [170, 1.08], kid: [280, 1.25] }, spot = k => { const [a, b] = Aud.SOUNDS[k].F; return [(b - 500) / 2100, (a - 180) / 720]; };
      let way = [], kind = 'wow', who = 'low', hue = null, held = false, head = -1, timer = 0; const colours = () => { hue = Object.fromEntries(['q', 'k', 'v', 'soft', 'bg', 'ink'].map(n => [n, E.hue(n)])); };
      // Even steps along the path, so that the speed of the finger does not matter.
      const even = n => { const d = [0]; way.slice(1).forEach((p, i) => d.push(d[i] + Math.hypot(p[0] - way[i][0], p[1] - way[i][1]))); const all = d.at(-1); return Sig.make(n, i => { const t = all * i / (n - 1); let k = 0; while (k < d.length - 2 && d[k + 1] < t) k++; const u = d[k + 1] > d[k] ? (t - d[k]) / (d[k + 1] - d[k]) : 0; return way[k].map((v, j) => v + ((way[k + 1] || way[k])[j] - v) * u); }); };
      const near = p => VOWELS.map(([k]) => [k, Math.hypot(p[0] - spot(k)[0], p[1] - spot(k)[1])]).sort((a, b) => a[1] - b[1])[0][0];
      function draw() {
        const [W, H] = E.begin(); if (!W) return; const at = p => [p[0] * W, p[1] * H]; E.c.fillStyle = hue.bg; E.c.fillRect(0, 0, W, H);
        E.text('tongue back', 10, H - 14, hue.soft); E.text('tongue in front', W - 10, H - 14, hue.soft, 'right'); E.text('mouth nearly closed', 10, 14, hue.soft);
        for (const [k, name] of VOWELS) { const [x, y] = at(spot(k)); E.dot([x, y], 6, hue.q); E.c.font = '600 16px "Hanken Grotesk",sans-serif'; E.text(name, x, y + 20, hue.q, 'center'); }
        if (way.length > 1) E.line(way.map(at), hue.k, 5); if (way.length) { E.dot(at(way[0]), 8, hue.k); if (way.length > 1) { const [x, y] = at(way.at(-1)); E.dot([x, y], 8, hue.k); E.dot([x, y], 4, hue.bg); } } if (head >= 0 && way.length) E.dot(at(even(50)[Math.min(49, Math.floor(head * 50))]), 11, hue.v);
        for (const b of $('say10').children) b.setAttribute('aria-pressed', b.dataset.k === kind); for (const b of $('voice10').children) b.setAttribute('aria-pressed', b.dataset.k === who);
        const heard = way.length ? even(24).map(near).filter((k, i, all) => k !== all[i - 1]).map(k => NAMES[k]) : []; $('told10').textContent = heard.length ? `Your path passes ${heard.join(', ')}.` : 'Draw a path on the map.'; $('talk10').disabled = !way.length;
      }
      const set = k => { kind = k; way = k === 'own' ? [] : [...READY[k]].map(spot); draw(); }, stop = () => { clearInterval(timer); head = -1; };
      const pad = $('map10'); pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); held = true; stop(); kind = 'own'; way = [E.at(e)]; draw(); }; pad.onpointermove = e => { if (!held || way.length > 800) return; const p = E.at(e), l = way.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.008) { way.push(p); draw(); } }; pad.onpointerup = pad.onpointercancel = () => { held = false; };
      $('say10').onclick = e => { const b = e.target.closest('button'); if (b) { stop(); set(b.dataset.k); } }; $('voice10').onclick = e => { const b = e.target.closest('button'); if (b) { who = b.dataset.k; draw(); } };
      $('talk10').onclick = () => { if (!way.length) return; const N = 16, SECS = 0.9, [pitch, size] = WHO[who]; hear(Aud.say(even(N).map(([x, y]) => { const b = 500 + 2100 * x; return [[180 + 720 * y, b, Math.max(2400, b + 500)], SECS / N]; }), { pitch: u => pitch * (1.12 - 0.3 * u), size })); stop(); const t0 = performance.now(); timer = setInterval(() => { head = (performance.now() - t0) / 1000 / SECS; if (head >= 1 || !pad.isConnected) stop(); if (pad.isConnected) draw(); }, 40); };
      colours(); set('wow'); return () => { colours(); draw(); };
    } },
  builder: {
    inputs: { x: { name: 'Samples', cls: 'q', about: 'Three samples of a recording.', get: s => s.now }, b: { name: 'One earlier', cls: 'v', about: 'The same samples, each taken one place earlier.', get: s => s.old }, c: { name: 'How much', about: 'The usual amount, 0.97.', get: () => 0.97 },
      P: { name: 'Power', cls: 'q', about: 'How strong three neighbouring bars of the spectrum are.', get: s => s.part.map(v => v * v + 0.5) }, w: { name: 'Bucket', cls: 'k', about: 'How much each bar counts for this bucket.', get: s => s.tent.map(v => v * v + 0.1) } },
    vary: ['now', 'old', 'part', 'tent'], blocks: ['sub', 'scale', 'dot', 'ln', 'divide', 'add'],
    tasks: [
      { name: 'Lift the highs', say: 'From every sample, take away 0.97 times the one before it.', goal: s => V.sub(s.now, V.scale(0.97, s.old)), recipe: { t: ['scale', 'c', 'b'], y: ['sub', 'x', 't'], o: ['out', 'y'] }, remove: ['t'], done: 'Slow swings nearly cancel, quick ones stay.' },
      { name: 'One bucket', say: 'Fill one bucket: weigh the bars, add them up, and take the logarithm.', goal: s => Math.log(s.part.reduce((t, v, i) => t + (v * v + 0.5) * (s.tent[i] ** 2 + 0.1), 0)), recipe: { t: ['dot', 'P', 'w'], y: ['ln', 't'], o: ['out', 'y'] }, remove: ['t'], done: 'Do this for every bucket and every piece, and the picture is finished.' },
      { name: 'How alike', say: 'Compare the samples with the earlier ones: multiply and add, then divide by the energy of the samples.', goal: s => V.dot(s.now, s.old) / V.dot(s.now, s.now), recipe: { p: ['dot', 'x', 'b'], e: ['dot', 'x', 'x'], y: ['divide', 'p', 'e'], o: ['out', 'y'] }, remove: ['e'], done: 'Try this for many shifts. The first high peak gives the pitch.' },
    ] },
  code: s => `import numpy as np

fs = 16000
t = np.arange(fs // 2) / fs
x = sum(np.sin(2 * np.pi * ${s.high} * k * t) / k for k in range(1, 8))   # a simple buzz

# pitch: slide a copy over the sound until it fits again
piece = x[2000:2800]
fit = np.array([piece[: len(piece) - k] @ piece[k:] / (len(piece) - k) for k in range(231)])
lag = 40 + fit[40:].argmax()
print("best shift", lag, "samples, so the pitch is about %.0f Hz" % (fs / lag))

# lift the highs, cut into pieces of 25 ms, one every 10 ms
y = np.append(x[0], x[1:] - 0.97 * x[:-1])
size, hop, nfft = 400, 160, 512
starts = np.arange(0, len(y) - size + 1, hop)
P = abs(np.fft.rfft(y[starts[:, None] + np.arange(size)] * np.hamming(size), nfft)) ** 2 / nfft

# buckets on the ruler of the ear
mel = lambda f: 2595 * np.log10(1 + f / 700)
hz = lambda m: 700 * (10 ** (m / 2595) - 1)
n = ${s.n}
c = hz(np.linspace(0, mel(fs / 2), n + 2))
f = np.arange(nfft // 2 + 1) * fs / nfft
B = np.array([np.clip(np.minimum((f - c[i]) / (c[i + 1] - c[i]), (c[i + 2] - f) / (c[i + 2] - c[i + 1])), 0, None) for i in range(n)])
L = np.log(P @ B.T + 1e-10)
print("pieces and buckets:", L.shape)

# the cosine transform: a few numbers for the shape
k = np.arange(n)
D = np.cos(np.pi * k[:, None] * (k + 0.5) / n) * np.sqrt(np.where(k == 0, 1, 2) / n)[:, None]
C = L @ D.T
print("first numbers of one piece:", C[5, :5].round(2))
back = C[:, : ${s.keep}] @ D[: ${s.keep}]
print("average gap with ${s.keep} numbers: %.2f" % abs(back - L).mean())`,
  about: '<p>The chain from recording to picture follows the original: lifting the highs, short pieces, the mel scale, triangular buckets, the logarithm, the cosine transform and its changes over time. So do loudness, zero crossings and the search for the pitch. The computed voice, the vowel map, the drawing experiment and the block builder are additions. Every voice here is calculated on this page. It is a simple model of a throat, so it sounds like a robot.</p>',
});
}
