// Runs every step of chapter 7 and checks the language methods behind it against answers worked out by hand or in another way.
const A = require('assert'), { V, M, Stat, Learn, Lang, lessons } = require('./lessons.js')('chapter-07');
const close = (a, b, m, e = 1e-6) => A(V.near([a].flat(), [b].flat(), e), m || `${a} is not ${b}`), lesson = id => lessons.find(l => l.id === id), step = (id, name) => { const p = lesson(id).steps.find(p => p.name === name); A(p, `${id} has no step ${name}`); return p; };
const rows = (id, name, change) => Object.fromEntries(step(id, name).rows({ ...lesson(id).state, ...change })), table = (id, name, change) => step(id, name).table({ ...lesson(id).state, ...change }).items;

{ // Edit distance: known pairs, both directions, and a way that really turns one word into the other.
  for (const [a, b, d] of [['kitten', 'sitting', 3], ['sunday', 'saturday', 3], ['flaw', 'lawn', 2], ['', 'abc', 3], ['same', 'same', 0]]) {
    A.equal(Lang.edit(a, b).at(-1).at(-1), d); A.equal(Lang.edit(b, a).at(-1).at(-1), d); if (!a) continue;
    const way = Lang.editWay(a, b); A.equal(way.filter(w => w[2] !== 'keep').length, d); A.equal(way.map(([, j, how]) => (how === 'drop' ? '' : b[j - 1])).join(''), b); A.equal(way.map(([i, , how]) => (how === 'add' ? '' : a[i - 1])).join(''), a);
  }
}
{ // Byte pair encoding: the first pairs counted by hand, no letter is lost, and an unseen word is cut like the others.
  const G = Lang.bpe([['low', 5], ['lower', 2], ['newest', 6], ['widest', 3]], 8); A.deepEqual(G.slice(1, 5).map(g => g.best.slice(0, 2).join('+')), ['e+s', 'es+t', 'l+o', 'lo+w']); for (const g of G) A.equal(g.list.map(([p]) => p.join('')).join(), 'low,lower,newest,widest');
  A.equal(Lang.pieces('lowest', G.slice(1, 5).map(g => g.best)).join('|'), 'low|est'); A.deepEqual(Lang.bpe([['low', 5], ['lower', 2], ['newest', 6]], 1)[1].best, ['w', 'e', 8]);
}
{ // Trees: as many as the grammar allows. Each phrase at the end multiplies the readings: 1, 2, 5, 14 are the Catalan numbers.
  const n = k => { const w = ('I saw the man' + ' in the park'.repeat(k)).split(' '), C = Lang.chart(w); return [C[0].at(-1).S.count, Lang.trees(C, 0, w.length - 1, 'S').map(t => Lang.leaves(t).join(' ')), w.join(' ')]; };
  A.deepEqual([0, 1, 2, 3].map(k => n(k)[0]), [1, 2, 5, 14]); const [c, T, w] = n(2); A.equal(T.length, c); A(T.every(t => t === w)); A(!Lang.chart('dog the chased'.split(' '))[0].at(-1).S);
}
{ // Counting words: TF-IDF by hand, and a bigram model whose chances add up to 1 with and without smoothing.
  const D = ['a b b', 'a c'].map(d => d.split(' ')); close(Lang.tfidf(D, ['a', 'b', 'c'], D[0]), [0, 2 * Math.log(2), 0]);
  const B = Lang.bigrams('the cat sat on the mat . the dog sat .'); for (const alpha of [0, 0.5, 2]) for (const a of ['the', 'cat', 'sat']) close(B.vocab.reduce((t, b) => t + B.p(b, a, alpha), 0), 1); close(B.p('cat', 'the'), 1 / 3);
  A.equal(rows('text', 'Surprise', { which: 'b' }).Perplexity, '<b>endless</b>');
}
{ // Tagging: the best path gives the labels a person would give.
  const P = lesson('text').steps.find(p => p.name === 'Kinds of words'); for (const [tagS, want] of [['book', 'verb determiner noun'], ['read', 'verb determiner noun'], ['they', 'noun noun verb']]) { const got = P.rows({ ...lesson('text').state, tagS, tagN: 3 })[0][1].match(/<b>\w+/g).map(x => x.slice(3)).join(' '); A(got === want, `${tagS}: ${got}`); }
}
{ // Word vectors: the trained model puts the nine nouns into their three groups, and the slope used for training is the true one.
  for (const [who, two] of [['cat', ['dog', 'horse']], ['bread', ['apple', 'cheese']], ['train', ['bus', 'car']]]) A.deepEqual(Object.keys(rows('embeddings', 'Map of words', { ep: 60, who })).slice(0, 2).sort(), two);
  const p = step('embeddings', 'Real or random'), loss = cat => +p.rows({ ...lesson('embeddings').state, cat })[3][1], go = p.controls[0].run; let s = { ...lesson('embeddings').state }; for (let i = 0, was = loss(s.cat); i < 12; i++) { s = { ...s, ...go(s) }; A(loss(s.cat) <= was + 0.01, 'a training step makes the loss smaller'); was = loss(s.cat); } A(p.try.ok(s), 'training alone solves the task');
}
{ // Beam search: width 3 finds the best of all paths here, width 1 does not.
  const best = width => Object.values(rows('embeddings', 'Beam search', { width, depth: 3 }))[0]; close([best(1), best(2), best(3)], [0.1, 0.272, 0.272]);
  A.equal(rows('embeddings', 'Wider reach', { floors: 4, gaps: 'yes' })['Words it can see'], 16); A.equal(rows('embeddings', 'Wider reach', { floors: 4, gaps: 'no' })['Words it can see'], 5);
}
{ // Transformers: the known size of GPT-2, a score that depends on the distance only, and measures worked out by hand.
  A.equal(rows('transformers', 'One block', { L: 12, d: 768 })['All weights'], '<b>124.4 million</b>'); A.equal(rows('transformers', 'One block', { L: 48, d: 1600 })['All weights'], '<b>1.56 billion</b>');
  for (let k = 0; k < 9; k++) close(rows('transformers', 'Turning', { m: k, n: k + 3 }).Score, rows('transformers', 'Turning', { m: 0, n: 3 }).Score);
  const b = cand => rows('transformers', 'Compare texts', { cand })['BLEU, up to pairs']; close([b('near'), b('the'), b('short'), b('free')], [Math.sqrt(5 / 6 * 3 / 5), 0, Math.exp(-2), 0]);
  close(rows('transformers', 'Ask many times', { p: 0.6, ask: 3 })['By vote'], 0.6 ** 3 + 3 * 0.36 * 0.4); let was = 0; for (let rank = 1; rank < 7; rank++) { const k = rows('transformers', 'LoRA', { rank })['Change captured']; A(k > was); was = k; } close(was, 1);
}
{ // Text diffusion: one word per pass always ends in a sentence the model knows. All at once often does not.
  const end = (seed, many) => rows('generation', 'All at once', { seed, many, passes: 6 }).Result, count = many => Array.from({ length: 60 }, (_, i) => end(i + 1, many)).filter(r => r === 'one of its sentences').length; A.equal(count(1), 60); A(count(6) < 20, `all at once: ${count(6)} of 60`); A(count(2) > count(6));
}
{ // The state space model gives the same as a convolution, and the last fact is always read back exactly by the delta rule.
  const keep = 0.8, inp = [1, 0, 1, 1, 0, 0, 1, 0], x = table('generation', 'A fading state', { keep, inp }).filter(i => i.id[0] === 'x').map(i => +i.text); x.forEach((v, i) => close(v, inp.slice(0, i + 1).reduce((t, u, j) => t + u * keep ** (i - j), 0), '', 0.006));
  const read = (facts, rule) => step('generation', 'Correct, do not add').draw({ ...lesson('generation').state, facts, rule }).filter(i => /^v/.test(i.id)).map(i => +i.text.slice(6)); close([read(1, 'delta')[0], read(2, 'delta')[1], read(3, 'delta')[0]], [3, 5, 7]); close(read(3, 'add'), [13, 11]);
}
{ // Speculative decoding: the average from the formula against many single runs.
  const kk = 4, hit = 0.7; let sum = 0; const r = Stat.rng(5); for (let i = 0; i < 40000; i++) { let n = 0; while (n < kk && r() < hit) n++; sum += n + 1; } close(rows('generation', 'Draft and check', { kk, hit })['On average'], sum / 40000, '', 0.03);
}
console.log('ok, the methods of chapter 7');
