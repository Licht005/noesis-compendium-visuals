{
const hear = x => Sig.play(x), middle = L => L[0].map((_, i) => Stat.mean(L.map(v => v[i]))), bell = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) * 0.3989423 * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }; // the share of a normal distribution below z
// Step 1: a known voice as an arrow of length 1.5.
const KNOWN1 = [1.2, 0.9], alike1 = s => V.dot(KNOWN1, s.you) / (V.len(KNOWN1) * Math.max(1e-9, V.len(s.you)));

Kit.add({
  id: 'who', tab: 'Who and what', title: 'Who is speaking, and what is playing',
  intro: 'You know a friend after one "hello", and a song after two seconds. A program can do both. It turns sound into a short list of numbers and compares lists. In this lesson you set the limits, sort a conversation by speaker, and look for chords, beats and songs.',
  state: { you: [-0.4, 1.3], strict: 0.7, limit: 0.3, moments: 1, seed: 1, trust: 0, angle: 60, margin: 0, far: 0.005, sheet: '000000000000000000000000', patch: '32', overlap: 'no', bark: 6, pool: 'mean', click: 'no', keys: '100000000000', octave: 4, tempo: 150, start: 0, shift: 0, a: [1, 2], b: [2, 1], scores: [1, 3, 0], says: [2, 5, 1], pitches: [3, 5, 4, 8] },
  steps: [
    { name: 'A voice as an arrow', title: 'Is this the same person?', ...DESK, c: [0, 0.3], limit: 3, hint: 'Drag the orange arrow.',
      text: 'A network turns each recording into an <b>arrow</b>. It has learned to make arrows of the same person point in the same <b>direction</b>. Blue is the voice you know, orange a new call. If the angle between them is small enough, we say it is the same person. The length does not matter.',
      draw: s => { const c = Math.acos(within(s.strict, -1, 1)), a = Math.atan2(KNOWN1[1], KNOWN1[0]), L = 3.1; return [area('w', [[0, 0], ...span(a - c, a + c, 40).map(t => [L * Math.cos(t), L * Math.sin(t)])], 'q', { alpha: 0.6, edge: false }), arrow('k', [0, 0], KNOWN1, 'q', '', { w: 4 }), arrow('y', [0, 0], s.you, 'k', '', { w: 4, grab: 'you' }), dots('o', [[0, 0]], 'soft', { size: 5 })]; },
      rows: s => [['Likeness', alike1(s), { max: 1, both: true, col: 'k' }], ['Decision', alike1(s) >= s.strict ? '<b>same person</b>' : 'someone else']],
      more: 'The likeness is the <b>cosine</b> of the angle, from <a href="../chapter-01/">chapter 1</a>. Real arrows have about 200 numbers. Well-known networks for this are the x-vector and ECAPA-TDNN. The person does not need to say a fixed sentence, and does not have to be among the people the network was trained on.',
      controls: [{ key: 'strict', label: 'Needed likeness', min: 0.2, max: 0.98, step: 0.02 }],
      try: { say: 'make the orange arrow longer than 2.4 and still accepted.', show: { you: [2, 1.6], strict: 0.7 }, ok: s => V.len(s.you) > 2.4 && alike1(s) >= s.strict, won: 'Only the direction counts.' } },
  ],
  lab: { html: '', mount() {} },
  builder: {
    inputs: { a: { name: 'First voice', cls: 'q', about: 'A voice as an arrow.', get: s => s.a }, b: { name: 'Second voice', cls: 'k', about: 'Another voice as an arrow.', get: s => s.b },
      e: { name: 'How clear', cls: 'v', about: 'How clear three moments of the recording are.', get: s => s.scores }, h: { name: 'What they say', cls: 'q', about: 'One number about the voice from each moment.', get: s => s.says },
      x: { name: 'Moments', cls: 'q', about: 'One number about the voice, measured at four moments.', get: s => s.pitches } },
    vary: ['a', 'b', 'scores', 'says', 'pitches'], blocks: ['dot', 'length', 'divide', 'softmax', 'centre', 'square', 'mean', 'root'],
    tasks: [
      { name: 'Same person?', say: 'Take the dot product of the two arrows and divide it by the length of the first, then by the length of the second.', goal: s => V.dot(s.a, s.b) / (V.len(s.a) * V.len(s.b)), recipe: { t: ['dot', 'a', 'b'], m: ['length', 'a'], n: ['length', 'b'], p: ['divide', 't', 'm'], y: ['divide', 'p', 'n'], o: ['out', 'y'] }, remove: ['t'], done: 'This is the cosine. How loud or long the recording is does not matter.' },
      { name: 'Trust the clear ones', say: 'Turn clearness into shares and mix the three numbers with them.', goal: s => V.dot(Learn.softmax(s.scores), s.says), recipe: { t: ['softmax', 'e'], y: ['dot', 't', 'h'], o: ['out', 'y'] }, remove: ['t'], done: 'The clearest moment has the most to say.' },
      { name: 'How lively', say: 'Measure how much the number moves: take away its average, square, average again, and take the root.', goal: s => { const m = Stat.mean(s.pitches); return Math.sqrt(Stat.mean(s.pitches.map(v => (v - m) ** 2))); }, recipe: { t: ['centre', 'x'], u: ['square', 't'], w: ['mean', 'u'], y: ['root', 'w'], o: ['out', 'y'] }, remove: ['u'], done: 'A calm and a lively voice can have the same average. This number tells them apart.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(3)

# voices as arrows: 20 people, 10 recordings each
people = rng.normal(size=(20, 16))
X = np.repeat(people, 10, axis=0) + 0.9 * rng.normal(size=(200, 16))
X /= np.linalg.norm(X, axis=1, keepdims=True)
who = np.repeat(np.arange(20), 10)
i, j = np.triu_indices(200, 1)
score, same = (X[i] * X[j]).sum(1), who[i] == who[j]

limit = ${n2(s.limit)}
print("strangers let in  %.3f" % (score[~same] >= limit).mean())
print("friends sent away %.3f" % (score[same] < limit).mean())
grid = np.linspace(-1, 1, 2001)
A = np.array([(score[~same] >= g).mean() for g in grid])
R = np.array([(score[same] < g).mean() for g in grid])
k = abs(A - R).argmin()
print("equal error rate  %.3f at limit %.2f" % ((A[k] + R[k]) / 2, grid[k]))

# the twelve note names in a chord
fs, t = 8000, np.arange(8192) / 8000
names = "C C# D D# E F F# G G# A A# B".split()
keys = [k for k, on in enumerate("${s.keys}") if on == "1"]
x = sum((np.sin(2 * np.pi * 440 * 2 ** ((12 * (${s.octave} + 1) + k - 69) / 12) * t) for k in keys), np.zeros_like(t))
P = abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
f = np.fft.rfftfreq(len(x), 1 / fs)
use = (f > 60) & (f < 2000)
note = np.round(69 + 12 * np.log2(f[use] / 440)).astype(int) % 12
c = np.bincount(note, P[use], 12)
print("strong notes:", [names[k] for k in range(12) if c[k] > 0.2 * c.max() and c.max() > 0])`,
  about: '<p>The topics follow the original: speaker embeddings and how to compare them, error rates, pooling over time, angular margins, sorting a conversation by speaker, sound classification with patches and weak labels, chroma, beats and audio fingerprints. The examples, the pictures, the guessing game in the experiment and the block builder are additions. The recordings of voices, chords and drums are calculated on this page.</p>',
});
}
