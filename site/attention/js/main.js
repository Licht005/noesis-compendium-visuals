// Start everything, and keep the reader's place when a new version of the page loads.
{
  const code = () => {
    const py = A => '[' + A.map(r => '[' + r.join(', ') + ']').join(',\n     ') + ']', w = Lesson.weights(), s = Lesson.st;
    return `import numpy as np

# ${DATA.sentences[s.sent].text}
X  = np.array(
    ${py(DATA.embed(s.sent))})
WQ = np.array(
    ${py(w.WQ)})
WK = np.array(
    ${py(w.WK)})
WV = np.array(
    ${py(w.WV)})

Q, K, V = X @ WQ, X @ WK, X @ WV
scores = Q @ K.T / np.sqrt(K.shape[1])
${s.mask ? 'scores[np.triu_indices(len(X), 1)] = -np.inf  # hide later words\n' : ''}e = np.exp(scores - scores.max(axis=1, keepdims=True))
weights = e / e.sum(axis=1, keepdims=True)
output = weights @ V

print(weights.round(2))`;
  };
  Lesson.onChange(() => { $('src').textContent = code(); });
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(code()); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('src')); $('copy').textContent = 'Selected, now press copy'; }
    setTimeout(() => { $('copy').textContent = 'Copy code'; }, 2000);
  };
  // Two looks: gold (the default) and paper. The choice is remembered on this device.
  const root = document.documentElement, nameLook = () => { const to = root.dataset.look ? 'gold' : 'paper'; $('look').title = `Switch to the ${to} theme`; $('look').setAttribute('aria-label', $('look').title); };
  $('look').onclick = () => {
    if (root.dataset.look) delete root.dataset.look; else root.dataset.look = 'paper';
    try { localStorage.setItem('look', root.dataset.look || 'gold'); } catch {}
    nameLook();
  };
  nameLook();
  const start = saved => { Lesson.init(saved?.lesson); Builder.init(saved?.builder); Scaling.init(); };
  const hot = window.claude?.hot;
  if (hot?.ready) hot.ready(start); else start(hot?.data);
  hot?.snapshot?.(() => ({ lesson: Lesson.st, builder: Builder.state() }));
}
