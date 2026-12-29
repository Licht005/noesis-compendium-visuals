{
const BENCH = { bare: true, r: 3.4, c: [0, 1.9] }, FS = 4096, sin = Math.sin, cos = Math.cos, bell = (t, m, w) => Math.exp(-((t - m) ** 2) / (2 * w * w));
// One second of sound with 4096 samples, from a function of time.
const second = f => Sig.make(FS, i => f(i / FS)), hearIt = x => Sig.play(x, { rate: FS }), soften = (t, a, b) => Math.max(0, Math.min(1, (t - a) / 0.012, (b - t) / 0.012));
// Loudness of every pitch over time as a table for heat(), highest pitch first, brightest = 1. floor is in decibels.
const shade = (rows, floor = -36) => { const m = Math.max(1e-9, ...rows.map(r => Math.max(...r))); return rows.map(r => r.map(v => Math.max(0, 1 - 20 * Math.log10(Math.max(1e-6, v / m)) / floor))); };
const picture = Stat.keep((name, n, hop, lo, hi, floor = -36) => { const F = Sig.stft(SOUND[name], n, hop).map(Sig.size), a = Math.ceil(lo * n / FS), b = Math.floor(hi * n / FS); return shade(Sig.make(b - a, i => F.map(c => c[b - i])), floor); });
const BOX = [-3.1, 3.4, 0.35, 3.2], seen = (id, A) => heat(id, A, BOX, 'q'), pitches = (list, lo, hi, [, , y0, y1] = BOX) => list.map((v, i) => tag('hz' + i, -3.2, y0 + (y1 - y0) * (v - lo) / (hi - lo), String(v), { size: 12, align: 'right' })), frame = (id, [x0, x1, y0, y1], col = 'soft', more) => path(id, [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], col, { w: 1.3, ...more }), below = [tag('hzn', -3.55, 3.45, 'pitch in Hz', { size: 12, align: 'left' }), tag('tn', 0.15, 0.08, 'time', { size: 12 })];
// Steps 1 and 2: three notes.
const NOTES = [350, 600, 950], UP = second(t => { const k = Math.min(2, Math.floor(t * 3)); return sin(TAU * NOTES[k] * t) * soften(t, k / 3, (k + 1) / 3); }), TUNES = { up: ['Up', UP], down: ['Down', UP.slice().reverse()], all: ['All at once', second(t => NOTES.reduce((s, f) => s + sin(TAU * f * t), 0) / 3 * soften(t, 0, 1))] };
const total = Stat.keep(k => { const h = Sig.heights(TUNES[k][1]).slice(0, 1200), m = Math.max(...h); return Sig.make(240, i => Math.max(...h.slice(i * 5, i * 5 + 5)) / m); }), thin = (x, n) => Sig.make(n, i => { const a = x.slice(i * x.length / n, (i + 1) * x.length / n); return Math.max(...a.map(Math.abs)); });
const mist = (id, x, P, col = 'q') => { const e = thin(x, 160); return area(id, [...e.map((v, i) => inPane(P, i / 159, v)), ...e.map((v, i) => inPane(P, i / 159, -v)).reverse()], col, { alpha: 3, edge: false }); };
const column = Stat.keep(at => { const n = 256, c = Math.round(at * FS), w = Sig.window('hann', n); return Sig.size(Sig.dft(w.map((v, i) => v * (UP[c + i - n / 2] || 0)))).slice(0, 76).map(v => v / 64); }, 300), both = at => { const c = column(at), p = NOTES.map(f => c[Math.round(f / 16)]).sort((a, b) => b - a); return p[1] > 0.2; };
// Step 3.
const SCENES = { tone: ['Steady tone', second(t => sin(TAU * 600 * t) * soften(t, 0, 1))], siren: ['Siren', second(t => sin(TAU * (600 * t - 300 / (TAU * 2) * cos(TAU * 2 * t))) * soften(t, 0, 1))], slide: ['Rising', second(t => sin(TAU * (100 * t + 500 * t * t)) * soften(t, 0, 1))], clap: ['Two claps', (() => { const n = Sig.noise(FS, 1, 8); return n.map((v, i) => { const t = i / FS; return v * [0.25, 0.7].reduce((s, a) => s + (t >= a ? Math.exp(-(t - a) / 0.012) : 0), 0); }); })()], rich: ['Rich tone', second(t => [1, 2, 3, 4, 5].reduce((s, k) => s + sin(TAU * 220 * k * t) / k, 0) * soften(t, 0, 1))] };
// Step 4: two close notes and two close claps. Step 10: two low notes and two quick beeps.
const CLOSE = second(t => sin(TAU * 500 * t) + sin(TAU * 535 * t) + 9 * (bell(t, 0.48, 0.0006) + bell(t, 0.52, 0.0006)) * cos(TAU * 700 * t)), PAIRS = second(t => sin(TAU * 100 * t) + sin(TAU * 150 * t) + 1.6 * (bell(t, 0.485, 0.003) + bell(t, 0.515, 0.003)) * cos(TAU * 1100 * t));
const SOUND = { up: UP, close: CLOSE, ...Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [k, v[1]])) };
const LOGS = Sig.make(56, i => 70 * (1500 / 70) ** ((55 - i) / 55)), logStft = Stat.keep(n => { const F = Sig.stft(PAIRS, n, 16).map(Sig.size); return shade(LOGS.map(f => { const p = f * n / FS, k = Math.floor(p); return F.map(c => (c[k] + (c[k + 1] - c[k]) * (p - k)) / n); }), -22); }), logWave = Stat.keep(() => shade(LOGS.map(f => { const r = Sig.morlet(PAIRS, f / FS, 12); return Sig.make(257, m => r[Math.min(FS - 1, m * 16)]); }), -22));
// Step 5: three shapes and how far they spread. x runs from −1 to 1.
const SHAPE = { arch: ['Arch', u => (Math.abs(u) < 1 ? cos(Math.PI * u / 2) : 0)], tri: ['Triangle', u => Math.max(0, 1 - Math.abs(u))], bell: ['Bell', u => Math.exp(-5 * u * u)] }, spread = (list, at) => { const e = list.map(v => v * v), s = e.reduce((a, b) => a + b, 0); return Math.sqrt(e.reduce((a, v, i) => a + v * at(i) ** 2, 0) / s); };
const spreads = Stat.keep((k, w) => { const N = 1024, T = 8, x = Sig.make(N, i => SHAPE[k][1]((i / N - 0.5) * T / w)), X = Sig.size(Sig.dft(x)), st = spread(x, i => (i / N - 0.5) * T), sf = spread(X, i => (i < N / 2 ? i : i - N) / T); return { x, X, st, sf }; }, 200);
// Step 6.
const cover = Stat.keep(h => { const w = Sig.window('hann', 32), sum = Array(160).fill(0), at = []; for (let a = -32; a < 160; a += h) { at.push(a); w.forEach((v, i) => { if (a + i >= 0 && a + i < 160) sum[a + i] += v; }); } const mid = sum.slice(32, 128); return { sum, at, lo: Math.min(...mid), hi: Math.max(...mid) }; });
// Step 7: a tune with a beep over it. The eraser empties a rectangle of the picture and goes back to sound.
const SONG = second(t => { const k = Math.min(3, Math.floor(t * 4)); return [1, 2, 3].reduce((s, m) => s + sin(TAU * [220, 294, 262, 330][k] * m * t) / m, 0) * 0.6 * soften(t, k / 4, (k + 1) / 4); }), BEEP = second(t => 0.8 * sin(TAU * 1300 * t) * soften(t, 0.35, 0.7)), MIX = Sig.add(SONG, BEEP), TF = Sig.stft(MIX, 128, 32), BF = Sig.stft(BEEP, 128, 32), SF = Sig.stft(SONG, 128, 32);
const inBox = (s, m, k) => Math.abs(m / 128 - s.rub[0]) <= 0.21 && Math.abs(k * 32 - s.rub[1]) <= 140, level = F => F.map(X => X.re.slice(0, 65).map((v, k) => v * v + X.im[k] ** 2)), power = L => L.reduce((t, r) => t + r.reduce((a, b) => a + b, 0), 0), wiped = (F, s) => F.map((X, m) => ({ re: X.re.map((v, k) => (inBox(s, m, Math.min(k, 128 - k)) ? 0 : v)), im: X.im.map((v, k) => (inBox(s, m, Math.min(k, 128 - k)) ? 0 : v)) })), MAP = shade(Sig.make(52, i => TF.map(X => Math.hypot(X.re[51 - i], X.im[51 - i]))), -34), BL = level(BF), SL = level(SF), hidden = (L, s) => { let t = 0; L.forEach((r, m) => { if (Math.abs(m / 128 - s.rub[0]) <= 0.21) r.forEach((v, k) => { if (inBox(s, m, k)) t += v; }); }); return t; }, PB = power(BL), PS = power(SL), left = s => [Math.max(0, 1 - hidden(BL, s) / PB), hidden(SL, s) / PS];
// Step 8: a slow and a quick wiggle, 240 samples.
const WIG = Sig.make(241, i => bell(i, 70, 16) * cos(TAU * (i - 70) / 24) + 0.8 * bell(i, 180, 6) * cos(TAU * (i - 180) / 9)), little = s => Sig.make(241, i => bell(i, s.spot, s.stretch * 0.667) * cos(TAU * (i - s.spot) / s.stretch)), match = s => { const w = little(s), near = WIG.map((v, i) => (Math.abs(i - s.spot) < 2.4 * s.stretch * 0.667 ? v : 0)); return Math.abs(V.dot(w, near)) / Math.max(0.3, V.len(w) * V.len(near)); };
// Step 11.
const LINES = { mix: ['Mixed', [3, 1, 4, 4, -2, 0, 1, 3]], step: ['One jump', [3, 3, 3, 3, -1, -1, -1, -1]], zig: ['Zigzag', [2, -1, 3, -2, 2, -3, 1, -2]] }, halves = (x, l) => { const D = []; let a = x; for (let i = 0; i < l; i++) { const c = a; D.push(Sig.make(c.length / 2, j => (c[2 * j] - c[2 * j + 1]) / 2)); a = Sig.make(c.length / 2, j => (c[2 * j] + c[2 * j + 1]) / 2); } return { a, D }; }, kept = s => { const { a, D } = halves(s.eight, s.lev); return [...a, ...D.flat()].filter(v => Math.abs(v) > 1e-9).length; };
const pullEight = (s, key, p) => { const [k, i] = key.split('.'); return k === 'eight' ? { eight: s.eight.map((v, j) => (j === +i ? Math.max(-4, Math.min(4, Math.round((p[1] - 4) / 0.2))) : v)) } : null; };
// Step 12: blocks in noise.
const BLOCK = Sig.make(128, i => (i < 24 ? 0 : i < 48 ? 1 : i < 56 ? -0.6 : i < 96 ? 0.5 : -0.2)), DUST = Sig.add(BLOCK, Sig.noise(128, 0.22, 5)), cleaned = Stat.keep((way, t) => { if (way === 'avg') { const r = Math.round(t * 8); return DUST.map((_, n) => Stat.mean(Sig.make(2 * r + 1, k => DUST[Math.max(0, Math.min(127, n + k - r))]))); } const h = Sig.haar(DUST, 5); return Sig.unhaar({ a: h.a, D: h.D.map(d => d.map(v => Sig.soft(v, t * 0.6))) }); }), wrong = y => Sig.rms(V.sub(y, BLOCK));
// Step 13: a wave whose loudness and pitch both change.
const N13 = 512, loud = u => 0.25 + 0.75 * bell(u, 0.62, 0.16), VOICE = Sig.make(N13, i => { const u = i / N13; return loud(u) * cos(TAU * (6 * u + 7 * u * u)); }), PART = Sig.partner(VOICE), HULL = VOICE.map((v, i) => Math.hypot(v, PART[i])), speedAt = i => { const a = Math.atan2(PART[i - 1], VOICE[i - 1]), b = Math.atan2(PART[i + 1], VOICE[i + 1]); return (((b - a) % TAU + TAU) % TAU) / TAU * N13 / 2; };

Kit.add({
  id: 'time', tab: 'Time and pitch', title: 'Which note was played when',
  intro: 'Sheet music shows two things at once: which note, and when. A plain spectrum only knows the first. In this lesson you make pictures of sound that show both, and you use one of them to rub a beep out of a recording.',
  state: { tune: 'up', at: 0.1, scene: 'siren', win: '256', form: 'arch', wide: 1, hop: 24, rub: [0.3, 700], spot: 110, stretch: 16, tiles: 'same', look: '512', eight: [3, 1, 4, 4, -2, 0, 1, 3], lev: 1, way: 'avg', force: 0.2, now: 0.1, odd: [3, 4, -2], even: [1, 4, 0], piece: [1, -0.5, 0.8, 0.4], re: [3, -1, 0.5], im: [4, 1, -2] },
  steps: [
    { name: 'Lost order', title: 'The spectrum forgets when', ...BENCH,
      text: 'Three notes go up. Their spectrum shows three peaks, one for each note. Now play them <b>down</b>. You hear another melody, but the spectrum is <b>exactly the same</b>. It says which notes were played, not in which order.',
      draw: s => { const P = [-3.4, 3.4, 3.9, 0.65], Q = [-3.4, 3.4, 0.4, 1.65]; return [title('t1', P, 4.75, 'the sound'), mist('m', TUNES[s.tune][1], P), zero('z1', P), ...(s.tune === 'all' ? [] : Sig.make(3, i => tag('n' + i, inPane(P, (i + 0.5) / 3, 0)[0], 2.98, `${NOTES[s.tune === 'up' ? i : 2 - i]} Hz`, { size: 13 }))), title('t2', Q, 2.42, 'its spectrum'), zero('z2', Q), wave('s', total(s.tune), Q, 'k', { w: 2.4 }), ...marks('f', Q, 0.12, 0, 1200, [0, 200, 400, 600, 800, 1000, 1200], x => `${x}`)]; },
      rows: s => { const a = total(s.tune), b = total('up'); return [['Peaks at', NOTES.join(', ') + ' Hz'], ['Difference to "Up"', Math.max(...a.map((v, i) => Math.abs(v - b[i]))), { max: 1, col: 'v' }]]; },
      more: 'The order is not gone. It hides in the phases, the directions of the arrows from the last lesson. But nobody can read a melody from them. The three notes at once have sharper peaks, because each note lasts three times as long.',
      controls: [{ type: 'choice', key: 'tune', label: 'Play', options: Object.entries(TUNES).map(([k, v]) => [k, v[0]]) }, listen(s => hearIt(TUNES[s.tune][1]))],
      try: { say: 'find another melody with exactly the same spectrum.', show: { tune: 'down' }, ok: s => s.tune === 'down', won: 'Played backwards, every sound keeps its spectrum.' } },
    { name: 'Look through a window', title: 'Take many short looks', ...BENCH,
      text: 'The way out: look at a <b>short piece</b> at a time. Slide a soft window over the sound (pink). Each position gives one spectrum, and it becomes <b>one column</b> of the picture. Strong colour means loud. Side by side, the columns show the melody.',
      draw: s => { const P = [-3.1, 3.4, 4.05, 0.5], A = picture('up', 256, 64, 0, 1200), X = [-3.1, 3.4, 0.35, 3], c = Math.round(s.at * 64), x = inPane(P, s.at, 0)[0]; return [mist('m', UP, P), path('w', span(-1, 1, 40).map(u => [x + u * 0.2, 4.05 + 0.6 * cos(Math.PI * u / 2) ** 2]), 'v', { w: 3 }), heat('h', A.map(r => r.map((v, j) => (j <= c ? v : 0))), X, 'q'), frame('f', X), segs('l', [[x, 0.35], [x, 3]], 'v', { w: 2 }), dots('d', [[x, 0.35]], 'v', { size: 7, grab: 'at' }), ...pitches([200, 400, 600, 800, 1000], 0, 1200, X), tag('hzn', -3.55, 3.22, 'pitch in Hz', { size: 12, align: 'left' }), tag('tn', 0.15, 0.03, 'time', { size: 12 })]; },
      hint: 'Drag the pink dot.', rows: s => { const c = column(s.at); return [['Time', `${n2(s.at)} s`], ...NOTES.map(f => [`${f} Hz`, Math.min(1, c[Math.round(f / 16)]), { max: 1, col: 'q' }])]; },
      more: 'This is the <b>short-time Fourier transform</b>, and the picture is called a <b>spectrogram</b>: X[m, k] = Σ x[n + mH] · w[n] · e<sup>−j2πkn/N</sup>. H is the step from one piece to the next. Speech recognisers have looked at pictures like this for a long time. For them the pitch axis is often stretched the way our ears hear it, the <b>mel scale</b>.',
      controls: [{ key: 'at', label: 'Window at', min: 0, max: 1, step: 0.01, show: x => `${n2(x)} s`, drag: p => (p[0] + 3.1) / 6.5 }, listen(() => hearIt(UP))], sweep: { key: 'at', path: [0, 1], ms: 7000 },
      try: { say: 'place the window so that it catches two notes at once.', show: { at: 0.33 }, ok: s => both(s.at), won: 'At the border the window hears the end of one note and the start of the next.' } },
    { name: 'Read the picture', title: 'What sounds look like', ...BENCH,
      text: 'With a little practice you can <b>read</b> these pictures. A steady tone is a flat line. A siren goes up and down. A short sound such as a clap is an upright line: one moment, all pitches. Choose a sound, guess, and then listen.',
      draw: s => [seen('h' + s.scene, picture(s.scene, 256, 32, 0, 1200)), frame('f', BOX), ...pitches([200, 400, 600, 800, 1000], 0, 1200), ...below],
      rows: s => [['Sound', SCENES[s.scene][0]]], worked: s => ({ tone: 'One pitch the whole time.', siren: 'The pitch goes up and down twice.', slide: 'The pitch climbs at a steady rate. This is called a chirp.', clap: 'All pitches, but only for a moment.', rich: 'A stack of lines: one note with its overtones.' })[s.scene],
      more: 'A voice shows all of these at once. Vowels are stacks of lines, an "s" is a cloud high up, and a "p" or "t" is an upright line. Biologists tell birds and whales apart with the same pictures.',
      controls: [{ type: 'choice', key: 'scene', label: 'Sound', options: Object.entries(SCENES).map(([k, v]) => [k, v[0]]) }, listen(s => hearIt(SCENES[s.scene][1]))],
      try: { say: 'find the sound that is made of upright lines.', show: { scene: 'clap' }, ok: s => s.scene === 'clap', won: 'Two claps, at 0.25 and 0.7 seconds.' } },
    { name: 'Long or short', title: 'You cannot have both', ...BENCH,
      text: 'This sound holds <b>two notes</b> that lie close together, and <b>two claps</b>, one shortly after the other. A long window tells the two notes apart but smears the claps into one. A short window does the opposite. Try all three lengths.',
      draw: s => { const n = +s.win; return [seen('h' + n, picture('close', n, 16, 250, 900, -26)), frame('f', BOX), ...pitches([300, 500, 700, 900], 250, 900), ...below]; },
      rows: s => { const n = +s.win; return [['Window', `${n2(n / FS * 1000, 0)} ms`], ['One step in pitch', `${n2(FS / n)} Hz`], ['Two notes?', n > 500 ? '<b>yes</b>' : '<b>no</b>'], ['Two claps?', n < 200 ? '<b>yes</b>' : '<b>no</b>']]; }, worked: 'The notes are 35 Hz apart, the claps 40 ms.',
      more: 'A window of N samples has bars that lie f<sub>s</sub> ÷ N apart. Twice the length gives bars that are twice as fine, but each look lasts twice as long. For speech one often takes 20 to 40 ms: long enough for the voice, short enough for single sounds.',
      controls: [{ type: 'choice', key: 'win', label: 'Window length', options: [['64', 'Short'], ['256', 'Medium'], ['1024', 'Long']] }, listen(() => hearIt(CLOSE))],
      try: { say: 'separate the two notes.', show: { win: '1024' }, ok: s => s.win === '1024', won: 'Two clean lines. But now the claps have become one wide smear.' } },
    { name: 'The limit', extra: true, title: 'A law of nature for sounds', ...BENCH,
      text: 'Make the pulse narrow in <b>time</b> and it gets wide in <b>pitch</b>. Make it wide in time and it gets narrow in pitch. Multiply both widths: the slider cannot change the result, only the <b>shape</b> can. And no shape gets below 0.0796.',
      draw: s => { const R = spreads(s.form, s.wide), P = [-3.4, 3.4, 2.95, 1.45], Q = [-3.4, 3.4, 0.45, 1.6], m = Math.max(...R.X), band = (id, A, w, full, col) => { const a = 0.5 - w / full, b = 0.5 + w / full; return area(id, [inPane(A, a, 0), inPane(A, b, 0), inPane(A, b, 1), inPane(A, a, 1)], col, { alpha: 1, edge: false }); }, f = k => R.X[(k + 1024) % 1024] / m; return [title('t1', P, 4.75, 'in time'), band('b1', P, R.st, 6, 'q'), zero('z1', P), path('x', Sig.make(301, i => inPane(P, i / 300, SHAPE[s.form][1]((i / 300 - 0.5) * 6 / s.wide))), 'q', { w: 3 }), title('t2', Q, 2.35, 'in pitch'), band('b2', Q, R.sf, 3, 'k'), zero('z2', Q), path('y', Sig.make(25, i => inPane(Q, i / 24, f(i - 12))), 'k', { w: 3 }), tag('n', 3.4, 4.75, 'band = width', { size: 12, align: 'right' })]; },
      rows: s => { const R = spreads(s.form, s.wide); return [['Width in time', `${n2(R.st, 3)} s`], ['Width in pitch', `${n2(R.sf, 3)} Hz`], ['Multiplied', `<b>${n2(R.st * R.sf, 4)}</b>`]]; }, worked: 'The coloured bands reach one width to each side. The smallest possible product is 1 ÷ 4π ≈ 0.0796.',
      more: 'This is the <b>Gabor limit</b>. Width here means the standard deviation of the energy. In physics the same sentence, written for position and momentum, is Heisenberg’s uncertainty principle. It is not a weakness of our tools: "which pitch, at this exact instant" simply has no answer, because a pitch needs time to swing.',
      controls: [{ type: 'choice', key: 'form', label: 'Shape', options: Object.entries(SHAPE).map(([k, v]) => [k, v[0]]) }, { key: 'wide', label: 'Stretch', min: 0.5, max: 2.2, step: 0.05 }], sweep: { key: 'wide', path: [0.5, 2.2], ms: 6000 },
      try: { say: 'find the shape that reaches the smallest product.', show: { form: 'bell' }, ok: s => s.form === 'bell', won: 'The bell curve is the only shape that reaches the limit.' } },
    { name: 'Back to sound', extra: true, title: 'Glue the pieces together again', ...BENCH,
      text: 'Can you get the sound back from its picture? Yes, if the faded pieces <b>overlap</b> well. Every thin bell is one window. Orange is their sum. Where it is flat, all moments count the same and the pieces add up to the original sound.',
      draw: s => { const P = [-3.4, 3.4, 0.7, 1.15 * Math.min(1, 3 / cover(s.hop).hi)], R = cover(s.hop); return [title('t', P, 4.75, 'windows and their sum'), zero('z', P), ...Sig.make(48, k => { const a = R.at[k]; return path('w' + k, a === undefined ? [inPane(P, 0, 0), inPane(P, 0.001, 0)] : Sig.make(17, i => inPane(P, Math.max(0, Math.min(1, (a + 2 * i) / 160)), a + 2 * i < 0 || a + 2 * i > 160 ? 0 : 0.5 - 0.5 * cos(TAU * i / 16))), 'q', { w: 1.5, alpha: a === undefined ? 0.012 : 0.7 }); }), wave('s', R.sum.slice(1, 160), P, 'k', { w: 4 })]; },
      rows: s => { const R = cover(s.hop); return [['Overlap', `${n2(100 - s.hop / 32 * 100, 0)}%`], ['Lowest sum', n2(R.lo)], ['Highest sum', n2(R.hi)]]; }, worked: s => (cover(s.hop).lo < 0.02 ? 'Some moments are not covered at all. What was there is lost.' : cover(s.hop).hi - cover(s.hop).lo < 0.001 ? 'Perfectly flat.' : 'The sum goes up and down, so the volume would too.'),
      more: 'This is <b>overlap-add</b>. Programs usually fade every piece a second time on the way back, to hide the seams after editing, and divide by the sum of the squared windows. With squared Hann windows the sum is flat only from 75% overlap or so. The division makes the result exact in other cases too, as long as the sum is never zero.',
      controls: [{ key: 'hop', label: 'Step between pieces', min: 4, max: 32, step: 2, show: x => `${x} samples` }], sweep: { key: 'hop', path: [32, 4], ms: 6000 },
      try: { say: 'find the largest step that still gives a perfectly flat sum.', show: { hop: 16 }, ok: s => s.hop === 16, won: 'Half a window. Each fade-out meets a fade-in that makes up for it.' } },
    { name: 'Rub it out', title: 'Erase a beep from a recording', ...BENCH, hint: 'Drag the pink dot.',
      text: 'Now it gets useful. A beep has spoiled this little tune. In the sound wave they are mixed beyond repair, but in the picture they lie in <b>different places</b>. Move the pink eraser over the beep, turn the picture back into sound, and listen.',
      drag: (s, key, p) => (key === 'rub' ? { rub: [Math.max(0, Math.min(1, Math.round((p[0] + 3.1) / 6.5 * 50) / 50)), Math.max(150, Math.min(1500, Math.round((p[1] - 0.35) / 2.85 * 1650 / 20) * 20))] } : null),
      draw: s => { const at = [-3.1 + 6.5 * s.rub[0], 0.35 + 2.85 * s.rub[1] / 1650], clip = (v, a, b) => Math.max(a, Math.min(b, v)), box = [clip(at[0] - 0.21 * 6.5, -3.1, 3.4), clip(at[0] + 0.21 * 6.5, -3.1, 3.4), clip(at[1] - 0.242, 0.35, 3.2), clip(at[1] + 0.242, 0.35, 3.2)]; return [heat('h', MAP.map((r, i) => r.map((v, m) => (inBox(s, m, 51 - i) ? 0 : v))), BOX, 'q'), frame('f', BOX), frame('e', box, 'v', { w: 3 }), dots('d', [[clip(at[0], -3.1, 3.4), at[1]]], 'v', { size: 8, grab: 'rub' }), ...pitches([300, 600, 900, 1200, 1500], 0, 1650), ...below]; },
      rows: s => { const [b, m] = left(s); return [['Beep left', b, { max: 1, col: 'v' }], ['Music lost', Math.max(0, m), { max: 1, col: 'soft' }]]; },
      more: 'Audio programs for restoring old recordings work like this: a cough in a concert can be painted away. Modern tools let a neural network choose what to erase. They compute a <b>mask</b> with a value between 0 and 1 for each point of the picture. That is how one voice can be separated from another.',
      controls: [listen(() => hearIt(MIX), 'Listen before'), listen(s => hearIt(Sig.istft(wiped(TF, s), 128, 32, FS)), 'Listen after')],
      try: { say: 'remove at least 95% of the beep.', show: { rub: [0.52, 1300] }, ok: s => left(s)[0] < 0.05, won: 'The beep is gone, and the tune is still there. Listen to both versions.' } },
    { name: 'Little waves', title: 'Search with a wave that stretches', ...BENCH, hint: 'Drag the pink dot.',
      text: 'The spectrogram uses the same window for all pitches. A <b>wavelet</b> is a short wiggle that you can move and <b>stretch</b>. Stretched, it finds slow events. Squeezed, it finds quick ones and says exactly when. Lay it over the signal until it fits.',
      drag: (s, key, p) => (key === 'spot' ? { spot: Math.max(20, Math.min(220, Math.round((p[0] + 3.4) / 6.8 * 240))) } : null),
      draw: s => { const P = [-3.4, 3.4, 2.4, 1.6]; return [zero('z', P), wave('x', WIG, P, 'q', { w: 3 }), path('w', little(s).map((v, i) => inPane(P, i / 240, v)).filter((_, i) => Math.abs(i - s.spot) < 2.5 * s.stretch * 0.667 + 1), 'v', { w: 3 }), segs('l', [inPane(P, s.spot / 240, -1.1), inPane(P, s.spot / 240, -1.35)], 'v', { w: 2 }), dots('d', [inPane(P, s.spot / 240, -1.35)], 'v', { size: 8, grab: 'spot' }), tag('t', -3.4, 4.6, 'signal', { col: 'q', align: 'left' }), tag('t2', -2.4, 4.6, 'wavelet', { col: 'v', align: 'left' })]; },
      rows: s => [['Fit', Math.min(1, match(s)), { max: 1, col: 'v' }]],
      more: 'Multiply and add, as always: W(a, b) = ∫ x(t) · ψ((t − b) ÷ a) dt ÷ √a, where a is the stretch and b the place. The pattern is fixed, you only stretch and move it. This one is a <b>Morlet wavelet</b>, a wave under a bell curve. The fit shown here is the size of the result, scaled so that a perfect match gives 1.',
      controls: [{ key: 'spot', label: 'Place', min: 20, max: 220, step: 1, drag: p => (p[0] + 3.4) / 6.8 * 240 }, { key: 'stretch', label: 'Stretch', min: 6, max: 30, step: 1 }], sweep: { key: 'spot', path: [20, 220], ms: 8000, whole: true },
      try: { say: 'find the quick event with a fit above 0.95.', show: { spot: 180, stretch: 9 }, ok: s => s.spot > 150 && match(s) > 0.95, won: 'Now you know when it happened and how fast it swings.' } },
    { name: 'Two ways to tile', title: 'Cutting up time and pitch', ...BENCH,
      text: 'Each tile is one number of the picture. How wide it is says how well you know the time. How tall it is says how well you know the pitch. All tiles have the <b>same area</b>. The spectrogram uses one shape for all. Wavelets use <b>slim</b> tiles for high notes and <b>flat</b> ones for low notes.',
      draw: s => { const T = [], X = [-2.9, 3.4], Y = [0.5, 4.5]; if (s.tiles === 'same') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) T.push([i / 4, j / 4, 1 / 4, 1 / 4, 3 - j]); else for (const [n, y, h, r] of [[8, 0.5, 0.5, 0], [4, 0.25, 0.25, 1], [2, 0.125, 0.125, 2], [2, 0, 0.125, 3]]) for (let i = 0; i < n; i++) T.push([i / n, y, 1 / n, h, r]); return [...T.map(([x, y, w, h, r], i) => area('t' + i, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => [X[0] + (X[1] - X[0]) * a, Y[0] + (Y[1] - Y[0]) * b]), 'q', { alpha: [3, 2.2, 1.5, 0.9][r] })), tag('hi', -3.05, 4.2, 'high', { align: 'right' }), tag('lo', -3.05, 0.75, 'low', { align: 'right' }), tag('tn', 0.25, 0.15, 'time')]; },
      rows: s => [['Tiles', '16'], ['High notes, places in time', s.tiles === 'same' ? '4' : '<b>8</b>'], ['Low notes, places in time', s.tiles === 'same' ? '4' : '2']],
      more: 'With this kind of tiling the pitch is known to a fixed <b>percentage</b> instead of a fixed number of Hz. That suits music, where one octave up means twice the frequency, and it is close to how our ears work. Both ways turn 16 samples into 16 numbers, so neither wins something for free.',
      controls: [{ type: 'choice', key: 'tiles', label: 'Cut with', options: [['same', 'One window'], ['wavy', 'Wavelets']] }],
      try: { say: 'choose the tiles that tell the time of high notes best.', show: { tiles: 'wavy' }, ok: s => s.tiles === 'wavy', won: 'Slim tiles at the top: exact in time, rough in pitch.' } },
    { name: 'Both at once', title: 'Slow things and quick things', ...BENCH,
      text: 'Here are two <b>low notes</b> close together and two very <b>quick beeps</b> up high. No single window shows both pairs. Wavelets do: they look long at the low notes and only briefly at the high ones.',
      draw: s => { const y = f => 0.35 + 2.85 * Math.log(f / 70) / Math.log(1500 / 70); return [seen('h' + s.look, s.look === 'wave' ? logWave() : logStft(+s.look)), frame('f', BOX), ...[100, 200, 400, 800, 1500].map((v, i) => tag('hz' + i, -3.2, y(v), String(v), { size: 12, align: 'right' })), ...below]; },
      rows: s => [['Two low notes?', s.look === '64' ? '<b>no</b>' : '<b>yes</b>'], ['Two beeps?', s.look === '512' ? '<b>no</b>' : '<b>yes</b>']], worked: 'The notes are 100 and 150 Hz. The beeps are 30 ms apart.',
      more: 'A picture made with wavelets is called a <b>scalogram</b>. The pitch axis is stretched here so that each octave takes the same space. The limit from before still holds everywhere. The wavelets only spend their accuracy where this sound needs it. A sound with two close <b>high</b> notes would look better with a long window.',
      controls: [{ type: 'choice', key: 'look', label: 'Look with', options: [['64', 'Short window'], ['512', 'Long window'], ['wave', 'Wavelets']] }, listen(() => hearIt(PAIRS))],
      try: { say: 'see both pairs in one picture.', show: { look: 'wave' }, ok: s => s.look === 'wave', won: 'Two lines at the bottom and two marks at the top.' } },
    { name: 'Averages and differences', title: 'The simplest wavelet of all', ...BENCH, hint: 'Drag the blue dots.', drag: pullEight,
      text: 'Take two neighbours. Keep their <b>average</b> (blue) and <b>half their difference</b> (pink). From these two you can always get both back. Then do the same with the averages, again and again. Calm signals leave many differences at <b>zero</b>, and zeros cost nothing to store.',
      draw: s => { const P = [-3.4, 3.4, 4, 0.2], out = [zero('z', P), segs('xs', s.eight.flatMap((v, i) => [slot(P, i, 8), slot(P, i, 8, v)]), 'q', { w: 2.6 }), ...s.eight.map((v, i) => dots('x' + i, [slot(P, i, 8, v)], 'q', { size: 6, grab: 'eight.' + i }))]; let a = s.eight; for (let l = 0; l < 3; l++) { const n = a.length / 2, d = Sig.make(n, j => (a[2 * j] - a[2 * j + 1]) / 2), m = Sig.make(n, j => (a[2 * j] + a[2 * j + 1]) / 2), y = 2.45 - l * 0.88, on = l < s.lev, w = 6.8 / (2 * n); m.concat(d).forEach((v, j) => { const x = -3.4 + (j + 0.5) * w, isD = j >= n; out.push(area(`c${l}_${j}`, [[x - w / 2 + 0.05, y - 0.28], [x + w / 2 - 0.05, y - 0.28], [x + w / 2 - 0.05, y + 0.28], [x - w / 2 + 0.05, y + 0.28]], Math.abs(v) < 1e-9 ? 'soft' : isD ? 'v' : 'q', { alpha: on ? 1.4 : 0.02, edge: false }), tag(`n${l}_${j}`, x, y, n2(v), { size: 14, col: isD ? 'v' : 'q', alpha: on ? 1 : 0.012 })); }); a = m; } return out; },
      rows: s => [['Numbers kept', `averages: ${8 >> s.lev}, differences: ${8 - (8 >> s.lev)}`], ['Not zero', String(kept(s))]], worked: 'Left in each row: averages, which go on to the next row. Right: differences, which stay as they are.',
      more: 'This is the <b>Haar wavelet</b> from 1909, and the pyramid of steps is the <b>discrete wavelet transform</b>. It takes about 2 · N additions for N numbers, even less than the fast Fourier transform. Usually both parts are scaled by 1 ÷ √2 instead of ½, so that the energy stays the same. JPEG 2000 stores pictures with smoother relatives of it.',
      controls: [{ type: 'choice', label: 'Signal', options: Object.entries(LINES).map(([k, v]) => [k, v[0]]), run: (s, k) => ({ eight: LINES[k][1].slice() }), now: s => Object.keys(LINES).find(k => V.near(LINES[k][1], s.eight)) || '' }, { key: 'lev', label: 'Rounds', min: 0, max: 3, step: 1 }], sweep: { key: 'lev', path: [0, 3], ms: 6000, whole: true },
      try: { say: 'find a signal and a number of rounds so that only two numbers are not zero.', show: { eight: LINES.step[1].slice(), lev: 3 }, ok: s => kept(s) === 2, won: 'One average and one difference describe all eight numbers. That is how compression works.' } },
    { name: 'Dust off', title: 'Remove noise but keep the corners', ...BENCH,
      text: 'The true signal (dashed) has sharp jumps. Averaging over neighbours removes noise but also <b>rounds off the jumps</b>. With wavelets, the jumps sit in a few large differences and the noise in many <b>small</b> ones. Pull all differences towards zero, and the small ones vanish.',
      draw: s => { const P = [-3.4, 3.4, 2.1, 1.6]; return [zero('z', P), dots('n', DUST.map((v, i) => inPane(P, i / 127, v)), 'q', { size: 3, alpha: 0.6 }), wave('t', BLOCK, P, 'soft', { w: 2, dash: [6, 5] }), wave('y', cleaned(s.way, s.force), P, 'k', { w: 3.6 })]; },
      rows: s => [['Error before', wrong(DUST), { max: 0.3, col: 'q' }], ['Error now', wrong(cleaned(s.way, s.force)), { max: 0.3, col: 'k' }]],
      more: 'Pulling numbers towards zero is <b>soft thresholding</b>: what is smaller than the threshold becomes 0, and the rest shrinks by it. Donoho and Johnstone suggest the threshold σ · √(2 ln N), where σ is the strength of the noise. That is a careful choice, a little beyond the right end of this slider. A smaller one often gives a lower error. For smooth signals, plain averaging can be the better way.',
      controls: [{ type: 'choice', key: 'way', label: 'Clean by', options: [['avg', 'Averaging'], ['haar', 'Wavelets']] }, { key: 'force', label: 'How strong', min: 0, max: 1, step: 0.05 }], sweep: { key: 'force', path: [0, 1], ms: 7000 },
      try: { say: 'get the error below 0.1.', show: { way: 'haar', force: 0.5 }, ok: s => wrong(cleaned(s.way, s.force)) < 0.1, won: 'The corners stay sharp. Averaging does not get this far here.' } },
    { name: 'Loudness line', title: 'Loudness and pitch, right now', ...BENCH, hint: 'Drag the pink dot.',
      text: 'Give a wave a <b>partner</b> that runs a quarter turn behind it. Together they form an arrow that turns. Its <b>length</b> is the loudness at this moment, drawn as the orange line over the wave. How <b>fast</b> it turns is the pitch at this moment.',
      draw: s => { const P = [-3.4, 3.4, 3.4, 1.15], i = Math.round(s.now * N13), C = [0, 0.95], r = 0.95, e = [C[0] + r * VOICE[i], C[1] + r * PART[i]]; return [zero('z', P), wave('x', VOICE, P, 'q', { w: 2.6 }), wave('y', PART, P, 'soft', { w: 1.4, alpha: 0.6 }), wave('h', HULL, P, 'k', { w: 3.4 }), segs('l', [inPane(P, i / 511, -1), inPane(P, i / 511, 1.05)], 'v', { w: 1.6 }), dots('d', [inPane(P, i / 511, -1)], 'v', { size: 7, grab: 'now' }), path('c', span(0, TAU, 60).map(a => [C[0] + r * cos(a), C[1] + r * sin(a)]), 'soft', { w: 1.2 }), path('tr', Sig.make(41, k => { const j = Math.max(0, i - 40 + k); return [C[0] + r * VOICE[j], C[1] + r * PART[j]]; }), 'k', { w: 2, alpha: 0.4 }), arrow('a', C, e, 'k', '', { w: 5 }), tag('t1', -1.25, 0.95, 'length = loudness', { align: 'right', size: 13 }), tag('t2', 1.25, 0.95, 'speed = pitch', { align: 'left', size: 13 })]; },
      rows: s => { const i = Math.round(s.now * N13); return [['Loudness now', HULL[i], { max: 1.1, col: 'k' }], ['Pitch now', `${n2(speedAt(i), 1)} Hz`]]; }, worked: 'The whole picture lasts one second.',
      more: 'The partner comes from the <b>Hilbert transform</b>: turn every wave back by a quarter. The wave and its partner as one complex number form the <b>analytic signal</b>. The orange line is its <b>envelope</b>. This works well for a single tone that changes slowly. With several notes at once, "the pitch right now" has no clear meaning, and you need the picture again.',
      controls: [{ key: 'now', label: 'Moment', min: 0.02, max: 0.98, step: 0.01, show: x => `${n2(x)} s`, drag: p => (p[0] + 3.4) / 6.8 }], sweep: { key: 'now', path: [0.02, 0.98], ms: 9000 },
      try: { say: 'find the loudest moment.', show: { now: 0.62 }, ok: s => HULL[Math.round(s.now * N13)] > 0.985, won: 'At that moment the wave swings with nearly 15 turns per second.' } },
  ],
  lab: {
    html: `<div class="split"><div><h2>Paint a sound</h2><p>Here the picture comes first and the sound second. Time runs from left to right, high notes are at the top. Paint something, then listen to it. The whole picture lasts two seconds.</p>
      <div class="pick"><span>Start from</span><div id="ink9"><button data-k="siren">Siren</button><button data-k="stairs">Stairs</button><button data-k="rain">Rain</button><button data-k="empty">Empty</button></div></div>
      <div class="pick"><span>Brush</span><div id="brush9"><button data-k="paint">Paint</button><button data-k="rub">Erase</button></div></div>
      <p id="inks9" aria-live="polite"></p><p><button id="sing9" class="solid">Listen</button></p></div>
      <div><canvas id="score9" style="aspect-ratio:1.5;cursor:crosshair;touch-action:none" role="img" aria-label="Grid of time and pitch. Drag over it to paint a sound"></canvas></div></div>`,
    mount() {
      const T = 40, F = 25, SECS = 2, E = easel($('score9')), G = Array(T * F).fill(0), on = (t, f) => { if (t >= 0 && t < T && f >= 0 && f < F) G[f * T + t] = 1; };
      const MAKE = { siren() { for (let i = 0; i < 160; i++) on(Math.floor(i / 4), Math.round(12 + 9 * sin(TAU * i / 80))); }, stairs() { for (let t = 0; t < T; t++) on(t, 2 + 4 * Math.floor(t / 8)); }, rain() { const r = Stat.rng(6); for (let i = 0; i < 60; i++) on(Math.floor(r() * T), Math.floor(8 + r() * 17)); }, empty() {} };
      let kind = 'siren', rub = false, last = null, hue = null, head = -1, timer = 0; const freq = f => 150 * 2 ** (f / 6);
      const colours = () => { hue = Object.fromEntries(['q', 'v', 'soft', 'bg'].map(n => [n, E.hue(n)])); };
      function draw() {
        const [W, H] = E.begin(); if (!W) return; const w = W / T, h = H / F, c = E.c; c.fillStyle = hue.bg; c.fillRect(0, 0, W, H); c.fillStyle = hue.q;
        G.forEach((v, i) => { if (v) c.fillRect((i % T) * w, H - (Math.floor(i / T) + 1) * h, w + 0.5, h - 1); }); c.globalAlpha = 0.25; for (let k = 1; k < 4; k++) E.line([[W * k / 4, 0], [W * k / 4, H]], hue.soft, 1); c.globalAlpha = 1;
        if (head >= 0) E.line([[W * head, 0], [W * head, H]], hue.v, 3); E.text('high', 8, 14, hue.soft); E.text('low', 8, H - 12, hue.soft); E.text('time', W - 8, H - 12, hue.soft, 'right');
        for (const b of $('ink9').children) b.setAttribute('aria-pressed', b.dataset.k === kind); for (const b of $('brush9').children) b.setAttribute('aria-pressed', (b.dataset.k === 'rub') === rub);
        const n = G.reduce((a, b) => a + b, 0); $('inks9').textContent = n ? `${n} of ${T * F} fields are filled.` : 'Nothing painted yet. Drag over the grid.';
      }
      const put = e => { const [x, y] = E.at(e), t = Math.floor(x * T), f = F - 1 - Math.floor(y * F), [a, b] = last || [t, f], n = Math.max(1, Math.abs(t - a), Math.abs(f - b)); for (let i = 0; i <= n; i++) { const p = Math.round(a + (t - a) * i / n), q = Math.round(b + (f - b) * i / n); if (rub) { for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (p + u >= 0 && p + u < T && q + v >= 0 && q + v < F) G[(q + v) * T + p + u] = 0; } else on(p, q); } last = [t, f]; kind = ''; draw(); };
      const pad = $('score9'); let held = false; pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); held = true; last = null; put(e); }; pad.onpointermove = e => { if (held) put(e); }; pad.onpointerup = pad.onpointercancel = () => { held = false; last = null; };
      const start = k => { kind = k; G.fill(0); MAKE[k](); draw(); };
      $('ink9').onclick = e => { const b = e.target.closest('button'); if (b) start(b.dataset.k); }; $('brush9').onclick = e => { const b = e.target.closest('button'); if (b) { rub = b.dataset.k === 'rub'; draw(); } };
      $('sing9').onclick = () => {
        const rate = 11025, n = rate * SECS, x = new Float32Array(n), step = n / T; // each row is a wave whose loudness glides between the fields
        for (let f = 0; f < F; f++) { const row = G.slice(f * T, f * T + T); if (!row.some(v => v)) continue; for (let i = 0; i < n; i++) { const p = i / step - 0.5, k = Math.floor(p), a = row[k] || 0, b = row[k + 1] || 0; if (a || b) x[i] += (a + (b - a) * (p - k)) * sin(TAU * freq(f) * i / rate + f); } }
        if (x.some(v => v)) Sig.play(Array.from(x), { rate }); const t0 = performance.now(); clearInterval(timer);
        timer = setInterval(() => { head = (performance.now() - t0) / 1000 / SECS; if (head >= 1 || !pad.isConnected) { head = -1; clearInterval(timer); } draw(); }, 50);
      };
      colours(); start('siren'); return () => { colours(); draw(); };
    } },
  builder: {
    inputs: { p: { name: 'First of each pair', cls: 'q', about: 'The first number of every pair of neighbours.', get: s => s.odd }, q: { name: 'Second of each pair', cls: 'k', about: 'The second number of every pair of neighbours.', get: s => s.even }, half: { name: 'One half', about: 'The number ½.', get: () => 0.5 },
      x: { name: 'Piece of sound', cls: 'q', about: 'Four samples.', get: s => s.piece }, w: { name: 'Window', cls: 'v', about: 'Fades the piece in and out.', get: () => [0, 0.5, 1, 0.5] }, c: { name: 'Test wave', cls: 'k', about: 'One turn of a cosine in four steps.', get: () => [1, 0, -1, 0] },
      re: { name: 'Wave', cls: 'q', about: 'Three values of a signal.', get: s => s.re }, im: { name: 'Partner', cls: 'v', about: 'The same wave, a quarter turn later.', get: s => s.im }, k: { name: 'Pick the first', cls: 'k', about: 'A vector that keeps only the first entry in a dot product.', get: () => [1, 0, 0] } },
    vary: ['odd', 'even', 'piece', 're', 'im'], blocks: ['add', 'sub', 'scale', 'entries', 'dot', 'square', 'root'],
    tasks: [
      { name: 'Averages', say: 'One round of the Haar wavelet: compute the average of every pair.', goal: s => V.scale(0.5, V.add(s.odd, s.even)), recipe: { t: ['add', 'p', 'q'], y: ['scale', 'half', 't'], o: ['out', 'y'] }, remove: ['t'], done: 'With "Subtract" in place of "Add" you get the differences.' },
      { name: 'One tile', say: 'Compute one number of a spectrogram: fade the piece with the window, then compare it with the test wave.', goal: s => V.dot(s.piece.map((v, i) => v * [0, 0.5, 1, 0.5][i]), [1, 0, -1, 0]), recipe: { f: ['entries', 'x', 'w'], y: ['dot', 'f', 'c'], o: ['out', 'y'] }, remove: ['f'], done: 'Do this for every piece and every wave and the picture is finished.' },
      { name: 'Loudness now', say: 'Get the loudness at the first moment: square wave and partner, add, keep the first entry, take the root.', goal: s => Math.hypot(s.re[0], s.im[0]), recipe: { a: ['square', 're'], b: ['square', 'im'], t: ['add', 'a', 'b'], f: ['dot', 't', 'k'], y: ['root', 'f'], o: ['out', 'y'] }, remove: ['b', 'f'], done: 'That is one point of the envelope.' },
    ] },
  code: s => `import numpy as np

# a spectrogram by hand: three notes, one after the other
fs = 4096
t = np.arange(fs) / fs
notes = np.array([350, 600, 950])
x = np.sin(2 * np.pi * notes[np.minimum(2, (t * 3).astype(int))] * t)
N, hop = ${+s.win}, ${+s.win / 4}
w = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)
starts = range(0, fs - N + 1, hop)
S = np.array([np.fft.rfft(w * x[a:a + N]) for a in starts])
peak = abs(S).argmax(axis=1) * fs / N
print("spectrogram", S.shape, "loudest pitch over time:")
print(peak[:: max(1, len(peak) // 12)])

# back to sound: fade again, add up, divide by the squared windows
y, total = np.zeros(fs), np.zeros(fs)
for a, X in zip(starts, S):
    y[a:a + N] += w * np.fft.irfft(X, N)
    total[a:a + N] += w**2
ok = total > 1e-3
print("largest error on the way back: %.1e" % abs(y[ok] / total[ok] - x[ok]).max())

# averages and half differences, ${s.lev} rounds
a, kept = np.array(${py(s.eight)}, dtype=float), []
for _ in range(${s.lev}):
    kept.append((a[0::2] - a[1::2]) / 2)
    a = (a[0::2] + a[1::2]) / 2
print("averages", a, "differences", *kept)
for d in reversed(kept):
    a = np.stack([a + d, a - d], axis=1).ravel()
print("put together again", a)

# loudness from a wave and its partner
n = 512
u = np.arange(n) / n
z = (0.25 + 0.75 * np.exp(-((u - 0.62) ** 2) / (2 * 0.16**2))) * np.cos(2 * np.pi * (6 * u + 7 * u**2))
keep = np.zeros(n)
keep[0] = keep[n // 2] = 1
keep[1:n // 2] = 2
analytic = np.fft.ifft(np.fft.fft(z) * keep)
print("loudest moment: %.2f s" % u[abs(analytic).argmax()])`,
  about: '<p>The short-time transform, spectrograms, the trade-off of the window length, the Gabor limit, overlap-add, wavelets, scalograms, the Haar steps, denoising with thresholds and the analytic signal follow the original. The eraser, the painting experiment, the tiles, the sounds and the block builder are additions. All sounds are computed on this page, none are recordings.</p>',
});
}
