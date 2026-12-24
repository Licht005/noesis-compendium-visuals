// The lesson: one state object, one compute step, one draw step.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const num = (v, d = 2) => (Object.is(+v.toFixed(d), -0) ? 0 : v).toFixed(d).replace('-', '−');
const pct = v => (v > 0 && v < 0.005 ? '<1%' : Math.round(v * 100) + '%');
const ROOT3 = Math.sqrt(3);
const Lesson = (() => {
  const st = { step: 0, sent: 0, sel: DATA.sentences[0].start, head: 0, mask: false, div: ROOT3, q: null };
  const listeners = [];
  let scene, timer = 0;
  const words = () => DATA.tokens(st.sent);
  const weights = () => ({ WQ: DATA.heads[st.head].WQ, WK: DATA.WK, WV: DATA.WV });
  function compute() {
    const X = DATA.embed(st.sent), w = weights(), Q = M.mul(X, w.WQ), K = M.mul(X, w.WK), V = M.mul(X, w.WV);
    if (st.q) Q[st.sel] = st.q;
    return { X, Q, K, V, ...M.attention(Q, K, V, { mask: st.mask, divisor: st.div }) };
  }
  const Qi = '<i>Q</i>', Ki = '<i class="k">K</i>', Vi = '<i class="v">V</i>', dk = '<i class="k">d</i><sub>k</sub>';
  const eq = [[0, 'Attention'], '(', [1, `${Qi}, ${Ki}, ${Vi}`], ') =', [4, 'softmax'], '(', [2, `${Qi}${Ki}<sup>T</sup>`], '/', [3, `√${dk}`], ')', [5, Vi]];
  const eqNames = ['Attention: start from the words', 'Q, K, V: queries, keys and values', 'Q times K transposed: scores', 'Square root of d k: scale', 'softmax: shares', 'V: mix the values'];

  function drawScene(c, t) {
    const i = st.sel, o = [0, 0, 0], arrows = [], guide = [], s = st.step;
    if (s === 0) t.forEach((w, j) => arrows.push({ id: 'a' + j, a: o, b: c.X[j], col: j === i ? 'q' : 'ink', w: j === i ? 5 : 3.5, alpha: j === i ? 1 : 0.9, label: w }));
    else if (s < 5) {
      const q = c.Q[i], qq = M.dot(q, q) || 1;
      if (s === 2) guide.push({ a: q.map(v => -v * 0.9), b: q.map(v => v * 1.35), col: 'q', alpha: 0.45, w: 1.5, dash: [3, 6] });
      t.forEach((w, j) => {
        const hidden = st.mask && j > i, share = c.W[i][j];
        if (s === 2 && !hidden) { const foot = q.map(v => v * c.raw[i][j] / qq); guide.push({ a: c.K[j], b: foot, col: 'k', alpha: 0.75, dash: [2, 5] }); }
        arrows.push({ id: 'a' + j, a: o, b: c.K[j], col: 'k', alpha: hidden ? 0.2 : s === 4 ? 0.65 + 0.35 * Math.sqrt(share) : 0.9,
          w: s === 4 ? 2 + share * 12 : 3.5, label: hidden ? '' : s === 4 ? (share >= 0.02 ? `${w} ${pct(share)}` : '') : s === 3 ? `${w} ${num(c.scaled[i][j], 1)}` : s === 2 ? `${w} ${num(c.raw[i][j], 1)}` : w });
      });
      arrows.push({ id: 'q', a: o, b: q, col: 'q', w: s === 4 ? 3 : 6, label: `query: ${t[i]}`, grab: true });
    } else {
      let p = o;
      t.forEach((w, j) => { const b = p.map((v, k) => v + c.V[j][k] * c.W[i][j]); arrows.push({ id: 'a' + j, a: p, b, col: 'v', w: 5, label: c.W[i][j] >= 0.08 ? `${pct(c.W[i][j])} of ${w}` : '' }); p = b; });
      arrows.push({ id: 'z', a: o, b: c.Z[i], from: o, col: 'ink', w: 6, label: `new ${t[i]}` });
    }
    scene.set(arrows, { guide, axisNames: s === 0 ? DATA.axes : ['', '', ''] });
  }
  function drawPanel(c, t) {
    const i = st.sel, s = st.step, step = DATA.steps[s];
    $('stepTitle').textContent = step.title;
    $('stepText').textContent = step.text.replaceAll('{w}', t[i]);
    const vec = v => v.map(x => num(x).padStart(6, '\u2007')).join('  ');
    let rows, worked = '';
    if (s < 2) {
      rows = t.map((w, j) => `<div class="row vec ${j === i ? 'me' : ''}"><span>${esc(w)}</span><span class="n">${vec(s ? c.K[j] : c.X[j])}</span></div>`);
      worked = s ? `Keys are listed above. The query from “${t[i]}” is ${vec(c.Q[i]).replace(/\u2007/g, '').replace(/ +/g, ', ')}.` : `Order: ${DATA.axes.join(', ')}.`;
    } else {
      const data = s === 2 ? c.raw[i] : s === 3 ? c.scaled[i] : c.W[i], soft = s > 3;
      const ref = s === 3 ? c.raw[i] : data, hi = soft ? 1 : Math.max(0, ...ref, ...data), lo = soft ? 0 : Math.min(0, ...ref, ...data), span = hi - lo || 1, zero = -lo / span * 100;
      rows = t.map((w, j) => {
        const off = st.mask && j > i, v = data[j], len = Math.abs(v) / span * 100;
        const was = s === 3 && !off ? `<u style="left:${(c.raw[i][j] - lo) / span * 100}%"></u>` : '';
        return `<div class="row ${j === i ? 'me' : ''}"><span>${esc(w)}</span><span class="bar">${off ? '' : `<b style="left:${v < 0 ? zero - len : zero}%;width:${len}%${s === 5 ? ';background:var(--v)' : ''}"></b>`}${was}</span><span class="n">${off ? 'hidden' : soft ? pct(v) : num(v)}</span></div>`;
      });
      const b = c.W[i].indexOf(Math.max(...c.W[i])), sg = v => v < 0 ? `(${num(v)})` : num(v);
      worked = s === 2 ? `“${t[b]}”: ${c.Q[i].map((v, k) => `${sg(v)} × ${sg(c.K[b][k])}`).join(' + ')} = ${num(c.raw[i][b])}`
        : s === 3 ? `“${t[b]}”: ${num(c.raw[i][b])} ÷ ${num(st.div)} = ${num(c.scaled[i][b])}. The thin marks show the scores before dividing.`
        : s === 4 ? `“${t[i]}” gives its largest share to “${t[b]}”.` : `New “${t[i]}” = ${c.Z[i].map(v => num(v)).join(', ')}`;
    }
    $('rows').innerHTML = rows.join(''); $('worked').textContent = worked;
    $('prev').disabled = !s; $('next').disabled = s === 5;
    [...$('steps').children].forEach((b, j) => { b.classList.toggle('done', j <= s); b.setAttribute('aria-pressed', j === s); });
    $('eq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === s));
  }
  function drawWords(c, t) {
    if ($('words').children.length !== t.length || $('words').dataset.s !== String(st.sent)) {
      $('words').innerHTML = t.map((w, j) => `<button data-w="${j}">${esc(w)}</button>`).join(''); $('words').dataset.s = st.sent;
      const cols = `minmax(0,4.6em) repeat(${t.length},minmax(0,1fr))`;
      $('matrix').style.gridTemplateColumns = cols;
      $('matrix').innerHTML = '<span></span>' + t.map(w => `<span title="${esc(w)}">${esc(w.length > 6 ? w.slice(0, 5) + '…' : w)}</span>`).join('') +
        t.map((w, r) => `<button data-w="${r}">${esc(w)}</button>` + t.map((_, k) => `<span class="c" data-c="${r},${k}"></span>`).join('')).join('');
    }
    [...$('words').children].forEach((b, j) => { b.style.setProperty('--w', st.step > 3 ? c.W[st.sel][j] : 0); b.setAttribute('aria-pressed', j === st.sel); });
    $('matrix').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === st.sel));
    $('matrix').querySelectorAll('.c').forEach(e => {
      const [r, k] = e.dataset.c.split(',').map(Number), v = c.W[r][k], off = st.mask && k > r;
      e.className = `c${off ? ' off' : ''}${r === st.sel ? ' on' : ''}${v > 0.62 ? ' dark' : ''}`; e.style.setProperty('--w', v);
      e.textContent = !off && v >= 0.1 ? Math.round(v * 100) : ''; e.title = off ? 'hidden by the mask' : `${t[r]} looks at ${t[k]}: ${pct(v)}`;
    });
  }
  function render() {
    const c = compute(), t = words();
    drawScene(c, t); drawPanel(c, t); drawWords(c, t);
    $('sentence').value = st.sent; $('head').value = st.head; $('mask').checked = st.mask;
    $('mask2').setAttribute('aria-pressed', st.mask); $('mask2').textContent = st.mask ? 'Show later words' : 'Hide later words';
    $('div').value = st.div; $('divOut').textContent = Math.abs(st.div - ROOT3) < 0.006 ? '√3 = 1.73' : num(st.div);
    const note = DATA.sentences[st.sent].note; $('note').hidden = !note; $('note').textContent = note || '';
    c.Q[st.sel].forEach((v, k) => { $('q' + k).value = v; $('qo' + k).textContent = num(v); });
    $('hint').textContent = st.step > 0 && st.step < 5 ? 'Drag to turn. Drag the blue tip to change the query.' : 'Drag to turn.';
    $('reset').textContent = st.q ? 'Reset view and query' : 'Reset view';
    listeners.forEach(f => f());
  }
  const go = change => { Object.assign(st, change); render(); };
  function stop() { clearInterval(timer); timer = 0; $('play').textContent = 'Play'; }
  function init(saved) {
    Object.assign(st, saved);
    $('eq').innerHTML = eq.map(p => Array.isArray(p) ? `<button data-s="${p[0]}" aria-label="${eqNames[p[0]]}">${p[1]}</button>` : `<span>${p}</span>`).join('');
    $('steps').innerHTML = DATA.steps.map((s, i) => `<button data-s="${i}" aria-label="Step ${i + 1}: ${s.name}" title="${s.name}"></button>`).join('');
    $('sentence').innerHTML = DATA.sentences.map((s, i) => `<option value="${i}">${esc(s.text)}</option>`).join('');
    $('head').innerHTML = DATA.heads.map((s, i) => `<option value="${i}">${esc(s.name)}</option>`).join('');
    $('qnums').innerHTML = [0, 1, 2].map(k => `<label>Number ${k + 1}: <output id="qo${k}"></output><input id="q${k}" type="range" min="-4" max="4" step="0.01"></label>`).join('');
    scene = Scene($('space'), { onDrag: q => go({ q }), onDrop() {} });
    for (const id of ['eq', 'steps']) $(id).onclick = e => { const b = e.target.closest('[data-s]'); if (b) { stop(); go({ step: +b.dataset.s }); } };
    for (const id of ['words', 'matrix']) $(id).onclick = e => { const b = e.target.closest('[data-w]'); if (b) go({ sel: +b.dataset.w, q: null }); };
    $('prev').onclick = () => { stop(); go({ step: Math.max(0, st.step - 1) }); };
    $('next').onclick = () => { stop(); go({ step: Math.min(5, st.step + 1) }); };
    $('play').onclick = () => {
      if (timer) return stop();
      go({ step: st.step === 5 ? 0 : st.step + 1 }); $('play').textContent = 'Pause';
      timer = setInterval(() => { if (st.step < 5) go({ step: st.step + 1 }); if (st.step === 5) stop(); }, 4500);
    };
    $('sentence').onchange = e => go({ sent: +e.target.value, sel: DATA.sentences[e.target.value].start, q: null });
    $('head').onchange = e => go({ head: +e.target.value, q: null });
    $('div').oninput = e => go({ div: Math.abs(e.target.value - ROOT3) < 0.06 ? ROOT3 : +e.target.value });
    $('mask').onchange = e => go({ mask: e.target.checked }); $('mask2').onclick = () => go({ mask: !st.mask });
    $('reset').onclick = () => { scene.reset(); go({ q: null }); };
    [0, 1, 2].forEach(k => $('q' + k).oninput = () => go({ q: [0, 1, 2].map(j => +$('q' + j).value), step: st.step || 1 }));
    const recolour = () => { scene.readColours(); render(); };
    const themeWatch = new MutationObserver(recolour); themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-look'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
    render();
  }
  return { init, st, words, weights, compute, onChange: f => listeners.push(f), scene: () => scene };
})();
