// Language helpers shared by the lessons: cutting text into words, edit distance, token pieces, grammar, counting words, and things to draw for a sentence.
const Lang = {
  words: t => t.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || [],
  // How often each thing appears, as a Map in the order of first use.
  tally(list) { const m = new Map(); for (const x of list) m.set(x, (m.get(x) || 0) + 1); return m; },

  // The table of edit distances between the beginnings of a and b. a and b can be strings or lists of words.
  edit(a, b) { const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? 0 : j) + (j ? 0 : i))); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = a[i - 1] === b[j - 1] ? D[i - 1][j - 1] : 1 + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]); return D; },
  // One cheapest way through that table, from the start: [i, j, what happened].
  editWay(a, b) {
    const D = Lang.edit(a, b), out = []; let i = a.length, j = b.length;
    while (i || j) { const same = i && j && a[i - 1] === b[j - 1]; if (same) { out.unshift([i--, j--, 'keep']); } else if (i && j && D[i][j] === D[i - 1][j - 1] + 1) out.unshift([i--, j--, 'swap']); else if (j && D[i][j] === D[i][j - 1] + 1) out.unshift([i, j--, 'add']); else out.unshift([i--, j, 'drop']); }
    return out;
  },
  // The longest list of words that appears in both a and b in the same order, as pairs of places.
  common(a, b) {
    const T = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]);
    const out = []; for (let i = 0, j = 0; i < a.length && j < b.length;) if (a[i] === b[j]) out.push([i++, j++]); else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; return out;
  },

  // Byte pair encoding on a list of [word, how often]. Every round glues the most frequent pair of neighbours. If two pairs are equally frequent, the one found first wins.
  glue(parts, a, b) { const out = []; for (let i = 0; i < parts.length; i++) if (parts[i] === a && parts[i + 1] === b) { out.push(a + b); i++; } else out.push(parts[i]); return out; },
  pairs(list) { const m = new Map(); for (const [parts, n] of list) for (let i = 0; i + 1 < parts.length; i++) { const k = parts[i] + '\t' + parts[i + 1]; m.set(k, (m.get(k) || 0) + n); } return [...m].map(([k, n]) => [...k.split('\t'), n]).sort((x, y) => y[2] - x[2]); },
  bpe(words, rounds) { let list = words.map(([w, n]) => [[...w], n]); const out = [{ list }]; for (let i = 0; i < rounds; i++) { const best = Lang.pairs(list)[0]; if (!best) break; list = list.map(([p, n]) => [Lang.glue(p, best[0], best[1]), n]); out.push({ list, best }); } return out; },
  // Cut a word into pieces with the merges that were learned, in the order they were learned.
  pieces: (word, merges) => merges.reduce((p, [a, b]) => Lang.glue(p, a, b), [...word]),

  // A small English grammar. Each rule joins two neighbours. LEXICON says what a single word can be.
  RULES: [['S', 'NP', 'VP'], ['NP', 'Det', 'N'], ['NP', 'NP', 'PP'], ['N', 'Adj', 'N'], ['VP', 'V', 'NP'], ['VP', 'VP', 'PP'], ['PP', 'P', 'NP']],
  LEXICON: Object.fromEntries(Object.entries({ Det: 'the a an my', N: 'cat dog man woman mat park telescope hill bird tree ball hat house friend book table', Adj: 'big small old red happy black', NP: 'i we she he they anna ben', V: 'saw chased liked found heard', VP: 'slept sat ran laughed waited', P: 'on in with under near' }).flatMap(([k, l]) => l.split(' ').map(w => [w, k]))),
  // CYK: chart[i][j] holds what the words i to j can be. Each entry counts its trees and remembers where it was split.
  chart(words) {
    const n = words.length, C = Array.from({ length: n }, () => Array.from({ length: n }, () => ({})));
    words.forEach((w, i) => { const k = Lang.LEXICON[w.toLowerCase()]; if (k) C[i][i][k] = { count: 1, word: w }; });
    for (let len = 2; len <= n; len++) for (let i = 0; i + len <= n; i++) { const j = i + len - 1; for (let k = i; k < j; k++) for (const [up, l, r] of Lang.RULES) { const a = C[i][k][l], b = C[k + 1][j][r]; if (a && b) { const e = C[i][j][up] ||= { count: 0, from: [] }; e.count += a.count * b.count; e.from.push([k, l, r]); } } }
    return C;
  },
  // All trees for the words i to j, at most `most` of them. A tree is [name, left, right] or [name, word].
  trees(C, i, j, name, most = 60) {
    const e = C[i]?.[j]?.[name]; if (!e) return []; if (e.word) return [[name, e.word]]; const out = [];
    for (const [k, l, r] of e.from) for (const a of Lang.trees(C, i, k, l, most)) for (const b of Lang.trees(C, k + 1, j, r, most)) if (out.length < most) out.push([name, a, b]); return out;
  },
  leaves: T => (typeof T === 'string' ? [T] : T.slice(1).flatMap(Lang.leaves)),

  // Weights for words in documents: how often in this one, times how rare in all of them.
  idf: (docs, w) => { const n = docs.filter(d => d.includes(w)).length; return n ? Math.log(docs.length / n) : 0; },
  count: (doc, w) => doc.reduce((n, x) => n + (x === w), 0),
  tfidf: (docs, vocab, doc) => vocab.map(w => Lang.count(doc, w) * Lang.idf(docs, w)),
  // Cosine similarity, or 0 if one side is empty.
  alike: (a, b) => { const d = V.len(a) * V.len(b); return d < 1e-12 ? 0 : V.dot(a, b) / d; },

  // Chance of the next word after one word, with alpha added to every count.
  bigrams(text) { const words = text.split(' '), vocab = [...new Set(words)], after = {}; words.slice(0, -1).forEach((w, i) => { (after[w] ||= {})[words[i + 1]] = (after[w][words[i + 1]] || 0) + 1; }); const total = w => Object.values(after[w] || {}).reduce((a, b) => a + b, 0); return { words, vocab, after, total, p: (b, a, alpha = 0) => { const t = total(a) + alpha * vocab.length; return t ? ((after[a]?.[b] || 0) + alpha) / t : 0; } }; },
  // How many of the n-word pieces of a are also in b. Each piece of b counts only once.
  grams: (a, n) => Array.from({ length: Math.max(0, a.length - n + 1) }, (_, i) => a.slice(i, i + n).join(' ')),
  shared(a, b, n) { const left = Lang.tally(Lang.grams(b, n)); let hit = 0; for (const g of Lang.grams(a, n)) if (left.get(g)) { hit++; left.set(g, left.get(g) - 1); } return [hit, Math.max(0, a.length - n + 1)]; },

  // Word vectors: skip-gram with negative sampling. Gives the vocabulary and a copy of the vectors after every round.
  vectors(sentences, { dim = 8, window = 2, noise = 5, rate = 0.05, rounds = 20, seed = 1 } = {}) {
    const r = Stat.rng(seed), n = Lang.tally(sentences.flat()), vocab = [...n.keys()], at = new Map(vocab.map((w, i) => [w, i])), S = sentences.map(s => s.map(w => at.get(w)));
    const odds = vocab.map(w => n.get(w) ** 0.75), sum = odds.reduce((a, b) => a + b, 0), line = []; odds.reduce((a, b, i) => (line[i] = a + b / sum), 0);
    const draw = () => { const u = r(); let i = 0; while (i < line.length - 1 && line[i] < u) i++; return i; }, W = vocab.map(() => Array.from({ length: dim }, () => (r() - 0.5) / 2)), U = vocab.map(() => Array(dim).fill(0)), out = [W.map(w => w.slice())];
    for (let k = 0; k < rounds; k++) { for (const s of S) s.forEach((c, i) => { for (let j = Math.max(0, i - window); j <= Math.min(s.length - 1, i + window); j++) { if (j === i) continue; const pull = Array(dim).fill(0), w = W[c]; for (let q = 0; q <= noise; q++) { const o = q ? draw() : s[j]; if (q && o === s[j]) continue; const u = U[o]; let z = 0; for (let d = 0; d < dim; d++) z += w[d] * u[d]; const g = ((q ? 0 : 1) - Learn.sigmoid(z)) * rate; for (let d = 0; d < dim; d++) { pull[d] += g * u[d]; u[d] += g * w[d]; } } for (let d = 0; d < dim; d++) w[d] += pull[d]; } }); out.push(W.map(w => w.slice())); }
    return { vocab, rounds: out, near: (w, k = 5) => vocab.map((x, i) => [x, Lang.alike(W[i], W[at.get(w)])]).filter(x => x[0] !== w).sort((a, b) => b[1] - a[1]).slice(0, k) };
  },
  // The two directions in which a cloud of vectors is widest, as a flat map for them.
  flat(X) { const m = X[0].map((_, j) => Stat.mean(X.map(x => x[j]))), D = M.svd(X.map(x => V.sub(x, m))); return x => [0, 1].map(k => V.dot(V.sub(x, m), D[k].v)); },
};

// Things to draw. chip is a word in a box, places spreads words over a line by their length, and bow is a curved arrow above it.
const chip = (id, x, y, text, col = 'soft', { w = 1, h = 0.56, alpha = 1, ink = 'ink', size = 15 } = {}) => [area(id + 'b', [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], col, { alpha }), tag(id + 't', x, y, text, { col: ink, size, alpha: Math.min(1, alpha * 2) })];
// A straight line between two boxes that stops at their edges, because lines are painted over boxes. half is half the width and height of a box.
const link = (id, a, b, half, col, { from = half, ...more } = {}) => { const d = V.sub(b, a), cut = ([w, h]) => Math.min(0.49, Math.min(Math.abs(d[0]) > 1e-9 ? w / Math.abs(d[0]) : 9, Math.abs(d[1]) > 1e-9 ? h / Math.abs(d[1]) : 9)); return path(id, [V.add(a, V.scale(cut(from), d)), V.sub(b, V.scale(cut(half), d))], col, more); };
const places = (words, W = 6.8, gap = 1.8) => { const size = words.map(w => w.length + gap), k = W / size.reduce((a, b) => a + b, 0); let x = -W / 2; return size.map(s => { x += s * k; return { x: x - s * k / 2, w: s * k * 0.94 }; }); };
const bow = (id, a, b, y, h, col, { w = 2.5, alpha = 1, tip = true } = {}) => [path(id, span(0, Math.PI, 28).map(t => [(a + b) / 2 - (b - a) / 2 * Math.cos(t), y + h * Math.sin(t)]), col, { w, alpha }), ...(tip ? [arrow(id + 'h', [b, y + Math.min(0.32, h * 0.7)], [b, y], col, '', { w, alpha })] : [])];
// A sentence tree. xs says where each word stands. Only the first `upto` rules are open, and new branches slide out of the node above them.
// `tone` gives the colour of a node by its name.
const grove = (id, T, xs, { y0 = 0, y1 = 4.4, upto = 99, size = 15, tone = () => 'soft', words = false } = {}) => {
  const all = []; let leaf = 0; const put = (t, key, depth, up) => { const me = { key, depth, up, name: typeof t === 'string' ? t : t[0], end: typeof t === 'string' }; all.push(me); if (me.end) me.x = xs[leaf++]; else { me.kids = t.slice(1).map((c, i) => put(c, key + i, depth + 1, me)); me.x = (me.kids[0].x + me.kids.at(-1).x) / 2; } return me; }; put(T, id, 0, null);
  const deep = Math.max(...all.map(n => n.depth)), inner = all.filter(n => !n.end).sort((a, b) => a.depth - b.depth || a.x - b.x); inner.forEach((n, i) => { n.turn = i; });
  for (const n of all.sort((a, b) => a.depth - b.depth)) { n.y = n.end ? y0 : y1 - (y1 - y0) * n.depth / deep; n.on = !n.up || (n.up.on && n.up.turn < upto); const show = n.on ? n : n.up.show; n.show = show; }
  const HID = 0.012; // too faint to see, but it keeps the place from which a branch grows
  return [...all.filter(n => n.up).map(n => path(n.key + 'e', [[n.up.show.x, n.up.show.y - (n.on ? 0.2 : 0)], [n.show.x, n.show.y + (n.on ? 0.22 : 0)]], 'soft', { w: 1.8, alpha: n.on ? 0.9 : HID })), ...all.map(n => tag(n.key + 'n', n.show.x, n.show.y, n.name, { col: n.end ? 'ink' : tone(n.name), size: n.end ? size : 14, alpha: n.on || (words && n.end) ? 1 : HID, ...(words && n.end ? { pts: [[n.x, n.y]] } : {}) }))];
};
const rulesOf = T => (typeof T === 'string' ? 0 : 1 + T.slice(1).reduce((s, t) => s + rulesOf(t), 0));
if (typeof module !== 'undefined') module.exports = { Lang };
