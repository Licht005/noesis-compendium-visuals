{
const hear = x => Sig.play(x), db = v => `${n2(v, 1)} dB`;
// Two people talking at the same time, both equally loud.
const evenly = x => V.scale(0.09 / Sig.rms(x), x), LOW = evenly(Aud.say([['a', 0.22], ['_', 0.06], ['m'], ['i', 0.26], ['_', 0.1]], { pitch: 110 })), HIGH = evenly(Aud.say([['_', 0.08], ['o', 0.24], ['s', 0.12], ['u', 0.29]], { pitch: 230, size: 1.15 })).slice(0, LOW.length), SIZE = Math.min(LOW.length, HIGH.length), ONE = LOW.slice(0, SIZE), TWO = HIGH.slice(0, SIZE), BOTH = V.add(ONE, TWO);
// Step 1: 40 ms of both voices and their sum.
const AT1 = 3300, LONG1 = 640, mixed1 = Stat.keep(v => ONE.map((a, i) => a + v * TWO[i])), PANES1 = [[-3.4, 3.4, 4.1, 0.55], [-3.4, 3.4, 2.6, 0.55], [-3.4, 3.4, 0.95, 0.75]];

Kit.add({
  id: 'apart', tab: 'Pull sounds apart', title: 'Pull mixed sounds apart',
  intro: 'At a party you can follow one friend while everybody talks. For a machine this is one of the hardest jobs with sound, because a microphone only gets the sum. In this lesson you pull voices apart with masks, with several microphones and with silence made to order.',
  state: { second: 1, mask: 'none', turn: 0, parts: '1', rounds: 0, mics: 2, aim: 0, tone: 1000, noise: -5, way: 'plain', order: '', guess: [2.2, 1.6], freq: 1000, late: 100, freeze: 'no', learn: 0.2, sub: 0, floor: 0, chunk: 100, mix: [[2, 1], [1, 3]], heard: [5, 5], g: [2, 1], real: [2, 0], w: [1, -1], echo: [2, 1], miss: 3 },
  steps: [
    { name: 'Only the sum', title: 'What the microphone gets', ...DESK,
      text: 'Two people speak. Their waves <b>add up</b> in the air, and the microphone gets only the sum at the bottom. If I tell you that two numbers add up to 5, you cannot say which two. For sound it is the same, 16,000 times per second. So a program needs to <b>know</b> something about voices.',
      draw: s => { const cut = x => x.slice(AT1, AT1 + LONG1), m = 3.2 * 0.09, f = (x, k) => cut(x).map(v => within(v / m * k, -1.25, 1.25)); return [...PANES1.map((P, i) => zero('z' + i, P)), wave('a', f(ONE, 1), PANES1[0], 'q', { w: 2.4 }), wave('b', f(V.scale(s.second, TWO), 1), PANES1[1], 'k', { w: 2.4 }), wave('c', f(mixed1(s.second), 0.55), PANES1[2], 'v', { w: 2.6 }), tag('ta', -3.4, 4.85, 'first voice', { col: 'q', align: 'left' }), tag('tb', -3.4, 3.35, 'second voice', { col: 'k', align: 'left' }), tag('tc', -3.4, 1.85, 'what the microphone gets', { col: 'v', align: 'left' })]; },
      rows: s => [['First voice in the mix', db(Aud.sdr(mixed1(s.second), ONE))]], worked: '0 dB: as much wanted as unwanted sound. Every 10 dB more means ten times less of the unwanted.',
      more: 'As a formula: x(t) = s₁(t) + s₂(t) + noise. One equation and several unknowns. There are two ways out. Either you learn from many recordings what voices look like, or you use more than one microphone. This is called the <b>cocktail party problem</b>.',
      controls: [{ key: 'second', label: 'Second voice', min: 0, max: 2, step: 0.05, show: x => `${n2(x * 100, 0)}%` }, listen(() => hear(ONE), 'First'), listen(() => hear(TWO), 'Second'), listen(s => hear(mixed1(s.second)), 'Together')], sweep: { key: 'second', path: [2, 0.6], ms: 4000 },
      try: { say: 'make the second voice so quiet that the first one reaches at least 12 dB.', show: { second: 0.2 }, ok: s => Aud.sdr(mixed1(s.second), ONE) >= 12, won: 'Easy with a slider. The microphone has no slider for each person.' } },
  ],
  lab: { html: '', mount() {} },
  builder: {
    inputs: { A: { name: 'Mixing', cls: 'k', about: 'How loud each of two sounds arrives at each of two microphones. One row for each microphone.', get: s => s.mix.map((r, i) => r.map((v, j) => (i === j ? 2 + Math.abs(v) : v / 2))) }, x: { name: 'Microphones', cls: 'q', about: 'One sample from both microphones.', get: s => s.heard },
      g: { name: 'Guess', cls: 'k', about: 'The sound a program gives back.', get: s => s.g }, t: { name: 'True sound', cls: 'q', about: 'The sound we wanted.', get: s => s.real.map((v, i) => (i ? v : Math.abs(v) + 1)) },
      w: { name: 'Filter', cls: 'k', about: 'What the phone knows about the echo so far.', get: s => s.w }, u: { name: 'Last samples', cls: 'q', about: 'The last samples from the loudspeaker.', get: s => s.echo }, k: { name: 'Step', cls: 'v', about: 'Learning rate times the mistake just made.', get: s => 0.1 * s.miss } },
    vary: ['mix', 'heard', 'g', 'real', 'w', 'echo', 'miss'], blocks: ['inverse', 'matmul', 'dot', 'divide', 'scale', 'add'],
    tasks: [
      { name: 'Undo the mixing', say: 'If you know how two sounds were mixed, turn the table around and apply it to the microphones.', goal: s => { const A = s.mix.map((r, i) => r.map((v, j) => (i === j ? 2 + Math.abs(v) : v / 2))); return M.mul(M.inv(A), s.heard.map(v => [v])).map(r => r[0]); }, recipe: { t: ['inverse', 'A'], y: ['matmul', 't', 'x'], o: ['out', 'y'] }, remove: ['t'], done: 'Two microphones, two sounds, two equations. The hard part is to find the table.' },
      { name: 'The true part', say: 'Find the part of the guess that points along the true sound: dot product, divided by the energy of the true sound, times the true sound.', goal: s => { const t = s.real.map((v, i) => (i ? v : Math.abs(v) + 1)); return V.scale(V.dot(s.g, t) / V.dot(t, t), t); }, recipe: { p: ['dot', 'g', 't'], e: ['dot', 't', 't'], c: ['divide', 'p', 'e'], y: ['scale', 'c', 't'], o: ['out', 'y'] }, remove: ['c'], done: 'Everything else in the guess is a mistake. The score compares the two.' },
      { name: 'Learn the echo', say: 'Correct the filter: add the last samples, scaled with the step.', goal: s => V.add(s.w, V.scale(0.1 * s.miss, s.echo)), recipe: { v: ['scale', 'k', 'u'], y: ['add', 'w', 'v'], o: ['out', 'y'] }, remove: ['v'], done: 'One such step for every sample, thousands per second.' },
    ] },
  code: s => `import numpy as np

rng = np.random.default_rng(1)

def score(guess, real):                      # in decibels, loudness does not count
    part = (guess @ real) / (real @ real) * real
    return 10 * np.log10((part @ part) / ((guess - part) @ (guess - part)))

# two sounds, two microphones
n = 5000
S = np.stack([np.sign(np.sin(np.arange(n) * 0.031)), rng.uniform(-1, 1, n)])
A = np.array([[1, 0.6], [0.5, 1]])
X = A @ S
print("microphone 1 against sound 1: %.1f dB" % score(X[0], S[0]))

# make the cloud round, then try all turns and keep the least bell-shaped one
X = X - X.mean(1, keepdims=True)
val, vec = np.linalg.eigh(X @ X.T / n)
Z = np.diag(val ** -0.5) @ vec.T @ X
def turned(a):
    return np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) @ Z
angles = np.radians(np.arange(90))
best = max(angles, key=lambda a: abs((turned(a) ** 4).mean(1) - 3).sum())
Y = turned(best)
print("best turn %d degrees" % round(np.degrees(best)))
for y in Y:
    print("output: %.1f dB" % max(score(y, S[0]), score(y, S[1])))

# a row of microphones, aimed by delays
m, gap, f, aim = ${Math.round(s.mics)}, 0.06, ${Math.round(s.tone)}, ${Math.round(s.aim)}
for source in [-60, -30, 0, 30, 60]:
    d = 2 * np.pi * f * gap * (np.sin(np.radians(source)) - np.sin(np.radians(aim))) / 343
    print("from %4d degrees: %.2f" % (source, abs(np.exp(1j * d * np.arange(m)).mean())))`,
  about: '<p>The order follows the original: the party problem, masks, independent component analysis, non-negative factorisation, beamforming, permutation invariant training, the SI-SDR score, active noise cancellation, echo cancellation and speech enhancement. The examples, the pictures, the room in the experiment and the block builder are additions. Where a real program needs a trained network, the page uses the true voices instead and says so.</p>',
});
}
