// The home page: a sentence to try, a small circuit, and the chapters from kit/chapters.js.
{
  const $ = id => document.getElementById(id), root = document.documentElement;
  const pct = v => (v < 0.005 ? '<1%' : Math.round(v * 100) + '%');
  const onLook = [];

  // 1. The sentence. The shares come from the toy model of the attention lesson.
  const words = DATA.tokens(0), X = DATA.embed(0);
  const shares = DATA.heads.map(h => M.attention(M.mul(X, h.WQ), M.mul(X, DATA.WK), M.mul(X, DATA.WV)).W);
  let word = DATA.sentences[0].start, head = 0;
  $('sentence').insertAdjacentHTML('beforeend', words.map((w, i) => `<button data-i="${i}"><span>${w}</span><small></small></button>`).join(''));
  $('heads').innerHTML = '<span>The word asks:</span>' + DATA.heads.map((h, i) => `<button data-i="${i}">${h.name}</button>`).join('');
  const buttons = [...$('sentence').querySelectorAll('button')];
  function arcs() {
    const at = b => ({ x: b.offsetLeft + b.offsetWidth / 2, top: b.offsetTop, end: b.offsetTop + b.offsetHeight }), from = at(buttons[word]);
    $('arcs').innerHTML = shares[head][word].map((s, i) => {
      if (i === word || s < 0.02) return '';
      const to = at(buttons[i]), style = `stroke-width="${(1.5 + s * 15).toFixed(1)}" opacity="${(0.3 + 0.7 * Math.sqrt(s)).toFixed(2)}" pathLength="1"`;
      // On one line the arc goes over the words. Between lines it runs through the gap.
      if (to.top === from.top) { const lift = Math.min(from.top < 200 ? from.top - 8 : 56, 26 + Math.abs(to.x - from.x) * 0.24); return `<path ${style} d="M${from.x} ${from.top + 2}C${from.x} ${from.top - lift * 1.3} ${to.x} ${to.top - lift * 1.3} ${to.x} ${to.top + 2}"/>`; }
      const up = to.top < from.top, y0 = up ? from.top + 2 : from.end + 2, y1 = up ? to.end + 2 : to.top + 2, mid = (y0 + y1) / 2;
      return `<path ${style} d="M${from.x} ${y0}C${from.x} ${mid} ${to.x} ${mid} ${to.x} ${y1}"/>`;
    }).join('');
  }
  function sentence() {
    const row = shares[head][word], best = row.indexOf(Math.max(...row));
    buttons.forEach((b, i) => { b.setAttribute('aria-pressed', i === word); b.classList.toggle('most', i === best); b.lastElementChild.textContent = pct(row[i]); });
    $('heads').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === head));
    const other = best === word ? 'itself' : `“${words[best]}”`;
    $('says').textContent = row[best] >= 0.5 ? `“${words[word]}” looks mostly at ${other}, which gets ${pct(row[best])} of its attention.`
      : `“${words[word]}” spreads its attention out. The biggest share, ${pct(row[best])}, goes to ${other}.`;
    arcs();
  }
  $('sentence').onclick = e => { const b = e.target.closest('button'); if (b) { word = +b.dataset.i; sentence(); } };
  $('heads').onclick = e => { const b = e.target.closest('button'); if (b) { head = +b.dataset.i; sentence(); } };

  // 2. The circuit: two vectors, a dot product, and one wire that is missing.
  const vectors = { a: [2, 1], b: [1, 3] };
  let joined = false;
  for (const k of ['a', 'b']) $(k).lastElementChild.innerHTML = [0, 1].map(i => `<button data-k="${k}" data-i="${i}"></button>`).join('');
  function wires() {
    const box = id => { const e = $(id); return { l: e.offsetLeft, r: e.offsetLeft + e.offsetWidth, y: e.offsetTop + e.offsetHeight / 2, h: e.offsetHeight }; };
    const a = box('a'), b = box('b'), d = box('dot'), o = box('out'), port = d.y + d.h * 0.24;
    const wire = (x0, y0, x1, y1, c = '') => `<path class="${c}" d="M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}"/>`;
    $('wires').innerHTML = wire(a.r, a.y, d.l, d.y - d.h * 0.24) + wire(b.r, b.y, d.l, port, joined ? '' : 'open') + wire(d.r, d.y, o.l, o.y, joined ? '' : 'open');
    $('join').style.left = d.l + 'px'; $('join').style.top = port + 'px';
  }
  function circuit() {
    const { a, b } = vectors;
    document.querySelectorAll('#circuit [data-k]').forEach(e => { const x = vectors[e.dataset.k][e.dataset.i]; e.textContent = n2(x); e.setAttribute('aria-label', `${e.dataset.k}, number ${+e.dataset.i + 1}: ${x}. Press to change it`); });
    $('join').className = joined ? 'on' : ''; $('join').setAttribute('aria-label', joined ? 'Unplug b from the dot product' : 'Connect b to the dot product');
    $('out').lastElementChild.textContent = joined ? n2(V.dot(a, b)) : '?';
    $('told').textContent = joined ? `${br(a[0])} × ${br(b[0])} + ${br(a[1])} × ${br(b[1])} = ${n2(V.dot(a, b))}. Now press any number in a or b to change it.` : 'The dot product needs two vectors, and b is not connected yet. Press the blue dot to join it.';
    wires();
  }
  $('circuit').onclick = e => {
    const n = e.target.closest('[data-k]');
    if (n) { const v = vectors[n.dataset.k], i = n.dataset.i; v[i] = v[i] >= 4 ? -2 : v[i] + 1; } else if (e.target.closest('#join')) joined = !joined; else return;
    circuit();
  };

  // 3. The chapters. A picture is optional: a chapter without one here still gets its card.
  const clamp = v => v.map(x => Math.max(-3, Math.min(3, Math.round(x * 2) / 2)));
  const arrow = (id, b, col, more) => ({ id, type: 'arrow', pts: [[0, 0, 0], b], col, label: id, grab: id, ...more });
  // s holds the arrows that can be dragged. draw returns the things to show, their settings and a line of text.
  function scene(box, s, draw) {
    box.innerHTML = '<canvas role="img"></canvas><p></p>';
    const show = () => { const { items, view, text } = draw(s); space.set(items, view); box.lastElementChild.textContent = text; box.firstElementChild.setAttribute('aria-label', text); };
    const space = Space(box.firstElementChild, { onDrag(key, p) { s[key] = clamp(p.slice(0, s[key].length)); show(); } });
    show(); onLook.push(() => { space.readColours(); show(); });
  }
  const LETTER = [[0, 0], [0, 1.5], [1, 1.5], [1, 1.2], [0.35, 1.2], [0.35, 0.9], [0.8, 0.9], [0.8, 0.6], [0.35, 0.6], [0.35, 0]];
  const PICTURES = {
    'chapter-01/': box => scene(box, { a: [2, 0.5, 0], b: [0, 2, 0.5], c: [0.5, 0, 2] }, ({ a, b, c }) => {
      const sides = [[a, b, c], [b, c, a], [a, c, b]].flatMap(([u, v, w]) => [[0, 0, 0], w].map(o => [o, V.add(o, u), V.add(V.add(o, u), v), V.add(o, v)]));
      return { items: [...sides.map((pts, i) => ({ id: 'side' + i, type: 'poly', pts, col: 'q', alpha: 0.5 })), arrow('a', a, 'q'), arrow('b', b, 'k'), arrow('c', c, 'v')],
        view: { mode: '3d', r: 3.1, c: [1.1, 1.1, 1.1] }, text: `Drag a circled tip. Volume of the box: ${n2(Math.abs(V.det3(a, b, c)))}` };
    }),
    'chapter-02/': box => scene(box, { i: [1.5, 0.5], j: [-0.5, 1.5] }, ({ i, j }) => ({
      items: [{ id: 'F', type: 'poly', pts: LETTER.map(([x, y]) => V.add(V.scale(x, i), V.scale(y, j))), col: 'v', alpha: 1 }, arrow('i', i, 'q'), arrow('j', j, 'k')],
      view: { mode: '2d', r: 2.7, c: [0.4, 1], lattice: [i, j] }, text: `Drag a circled tip. Areas are multiplied by ${n2(Math.abs(V.det2(i, j)))}.` })),
    'chapter-03/': box => {
      const f = ([x, y]) => 1.7 - 1.5 * Math.exp(-((x + 1) ** 2 + y * y) / 0.8) - 0.8 * Math.exp(-((x - 1) ** 2 + (y - 0.3) ** 2) / 0.6) + 0.08 * (x * x + y * y);
      const side = Array.from({ length: 25 }, (_, i) => i / 6 - 2), land = side.flatMap(x => side.map(y => [x, y, f([x, y])])), slope = ([x, y]) => [f([x + 1e-4, y]) - f([x - 1e-4, y]), f([x, y + 1e-4]) - f([x, y - 1e-4])].map(d => d / 2e-4);
      scene(box, { ball: [1.5, 1.5] }, ({ ball }) => {
        const way = [ball.map(x => Math.max(-2, Math.min(2, x)))]; for (let i = 0; i < 60; i++) way.push(V.sub(way[i], V.scale(0.15, slope(way[i]))));
        const on = way.map(p => [...p, f(p) + 0.03]), end = way.at(-1);
        return { items: [{ id: 'land', type: 'mesh', n: 25, pts: land, col: 'q', to: 'k', alpha: 0.85 }, { id: 'way', type: 'path', pts: on, col: 'ink', w: 3 }, { id: 'end', type: 'dots', pts: [on.at(-1)], col: 'v', size: 7 }, { id: 'ball', type: 'dots', pts: [on[0]], col: 'ink', size: 7, grab: 'ball' }],
          view: { mode: '3d', r: 2.9, c: [0, 0, 0.8], cam: { yaw: 0.35, pitch: 0.75 } }, text: `Drag the circled ball. From here it rolls into the ${V.len(V.sub(end, [-1, 0])) < 0.3 ? 'deeper valley' : V.len(V.sub(end, [1, 0.3])) < 0.35 ? 'shallow valley' : 'low ground between'}.` };
      });
    },
    'chapter-04/': box => {
      const bell = x => Math.exp(-x * x / 2), line = (from, to, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [x, 2.6 * bell(x)]; });
      // The share of the bell between -z and z, added up from thin strips.
      const within = z => { let sum = 0; for (let i = 0; i < 600; i++) sum += bell((i + 0.5) / 600 * z); return sum * z / 300 / Math.sqrt(2 * Math.PI); };
      scene(box, { point: [1, 0] }, ({ point }) => {
        const z = Math.abs(point[0]), under = line(-z, z);
        return { items: [{ id: 'part', type: 'poly', pts: [[-z, 0], ...under, [z, 0]], col: 'v', alpha: 1.6 }, { id: 'bell', type: 'path', pts: line(-3.3, 3.3, 120), col: 'q', w: 4 }, { id: 'floor', type: 'path', pts: [[-3.3, 0], [3.3, 0]], col: 'soft', w: 1.6 }, { id: 'point', type: 'dots', pts: [[point[0], 2.6 * bell(z)]], col: 'k', size: 7, grab: 'point' }],
          view: { mode: '2d', bare: true, r: 2.3, c: [0, 1.2] }, text: `Drag the circled point. ${Math.round(within(z) * 100)}% of all values lie this close to the average.` };
      });
    },
    'chapter-05/': box => {
      // A square of all people: the sick on the left, and in colour everyone whose test is positive.
      const L = -1.9, W = 3.8, part = (id, a, b, h, col) => ({ id, type: 'poly', pts: [[a, 0], [b, 0], [b, h * 2.6], [a, h * 2.6]], col, alpha: 2.2 });
      scene(box, { edge: [L + 0.1 * W, 2.6] }, ({ edge }) => {
        const p = Math.max(0.01, Math.min(0.99, (edge[0] - L) / W)), x = L + p * W;
        return { items: [{ id: 'all', type: 'poly', pts: [[L, 0], [L + W, 0], [L + W, 2.6], [L, 2.6]], col: 'soft', alpha: 0.5 }, part('hit', L, x, 0.95, 'k'), part('wrong', x, L + W, 0.1, 'v'), { id: 'line', type: 'path', pts: [[x, 0], [x, 2.6]], col: 'ink', w: 2.5 }, { id: 'edge', type: 'dots', pts: [[x, 2.6]], col: 'ink', size: 6, grab: 'edge' }],
          view: { mode: '2d', bare: true, r: 2.3, c: [0, 1.2] }, text: `Drag the circled point. If ${Math.round(p * 100)}% are sick, a positive test is right in ${Math.round(100 * p * 0.95 / (p * 0.95 + (1 - p) * 0.1))}% of cases.` };
      });
    },
    'chapter-06/': box => {
      // Two kinds of fruit and one unknown. Its five nearest neighbours vote.
      const KNOWN = [[[-1.9, -0.6], [-1.5, 0.9], [-1.1, -1.2], [-0.8, 0.1], [-0.4, -0.7], [-2.3, 0.3], [-0.1, 0.6], [-1.6, -1.7], [0.3, -1.3]], [[1.9, 0.9], [1.3, 0.2], [0.9, 1.4], [0.5, 0.2], [1.6, -0.6], [2.4, 0.1], [0.1, 1.5], [2.1, 1.7], [1, -0.4]]], all = KNOWN.flatMap((l, k) => l.map(p => ({ p, k })));
      scene(box, { new: [0, 0] }, s => {
        const near = all.map(e => ({ ...e, d: V.len(V.sub(e.p, s.new)) })).sort((a, b) => a.d - b.d).slice(0, 5), orange = near.filter(e => e.k).length;
        return { items: [...near.map((e, i) => ({ id: 'l' + i, type: 'path', pts: [s.new, e.p], col: e.k ? 'k' : 'q', w: 2.5 })), ...KNOWN.map((pts, k) => ({ id: 'c' + k, type: 'dots', pts, col: k ? 'k' : 'q', size: 6 })), { id: 'new', type: 'dots', pts: [s.new], col: 'ink', size: 8, grab: 'new' }],
          view: { mode: '2d', r: 2.6, c: [0, 0] }, text: `Drag the ringed dot. Of its five nearest neighbours, ${orange} ${orange === 1 ? 'is' : 'are'} orange, so it is called ${orange > 2 ? 'orange' : 'blue'}.` };
      });
    },
    'chapter-08/': box => scene(box, { box: [0.7, 0.5] }, ({ box: at }) => {
      // How well does the dragged box fit the boat? Shared area divided by the area of both together.
      const real = [-1.5, -1.25, 1.65, 1.8], c = at.map((x, i) => Math.max(-2 + i * 0.4, Math.min(2 - i * 0.4, x))), mine = [c[0] - 1.45, c[1] - 1.4, c[0] + 1.45, c[1] + 1.4], area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
      const both = [Math.max(real[0], mine[0]), Math.max(real[1], mine[1]), Math.min(real[2], mine[2]), Math.min(real[3], mine[3])], i = area(both), fit = i / (area(real) + area(mine) - i), round = b => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]];
      return { items: [{ id: 'hull', type: 'poly', pts: [[-1.5, -0.6], [1.65, -0.6], [1.25, -1.25], [-1.1, -1.25]], col: 'ink', alpha: 2.5 }, { id: 'main', type: 'poly', pts: [[0.05, -0.45], [0.05, 1.8], [1.5, -0.45]], col: 'k', alpha: 3 }, { id: 'fore', type: 'poly', pts: [[-0.12, -0.45], [-0.12, 1.35], [-1.2, -0.45]], col: 'soft', alpha: 1.2 }, { id: 'real', type: 'path', pts: round(real), col: 'q', w: 3.5 }, { id: 'mine', type: 'path', pts: round(mine), col: 'v', w: 3.5 }, { id: 'c', type: 'dots', pts: [c], col: 'v', size: 7, grab: 'box' }],
        view: { mode: '2d', r: 2.5, c: [0, 0.2], bare: true }, text: `Drag the circled point. The boxes match by ${Math.round(fit * 100)}%.` };
    }),
    'chapter-09/': box => scene(box, { more: [-2, -0.35] }, ({ more }) => {
      // A square made of sine waves. The point sets how many.
      const n = Math.max(1, Math.min(12, Math.round((more[0] + 2.8) / 5.6 * 11) + 1)), at = -2.8 + 5.6 * (n - 1) / 11, sum = (x, m) => { let y = 0; for (let k = 1; k < 2 * m; k += 2) y += 4 / Math.PI / k * Math.sin(k * x); return y; }, line = f => Array.from({ length: 301 }, (_, i) => [-2.8 + 5.6 * i / 300, 1.6 + 0.95 * f(i / 300 * 4 * Math.PI)]);
      return { items: [{ id: 'goal', type: 'path', pts: line(x => (Math.sin(x) >= 0 ? 1 : -1)), col: 'soft', w: 1.6 }, { id: 'last', type: 'path', pts: line(x => sum(x, n) - sum(x, n - 1)), col: 'q', w: 2 }, { id: 'sum', type: 'path', pts: line(x => sum(x, n)), col: 'k', w: 4 }, { id: 'rail', type: 'path', pts: [[-2.8, -0.35], [2.8, -0.35]], col: 'soft', w: 1.6 }, { id: 'more', type: 'dots', pts: [[at, -0.35]], col: 'v', size: 7, grab: 'more' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 1.1] }, text: `Drag the circled point. ${n === 1 ? 'One sine wave is' : `${n} sine waves added up are`} ${n < 3 ? 'far from a square' : n < 8 ? 'close to a square' : 'nearly a square'}.` };
    }),
    'chapter-10/': box => scene(box, { one: [-1.81, 2.5], two: [0.65, 1.9] }, ({ one, two }) => {
      // The notes of a voice under the two hills that make a vowel. The points move the hills.
      const X = f => -2.8 + 5.6 * f / 3000, F = x => (x + 2.8) / 5.6 * 3000, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), a = clamp(F(one[0]), 250, 900), b = clamp(F(two[0]), a + 150, 2600), hill = (f, c, w) => 1 / Math.sqrt(1 + ((f - c) / w) ** 2), up = f => 2.6 * Math.max(hill(f, a, 130), 0.75 * hill(f, b, 170)), lines = Array.from({ length: 24 }, (_, i) => 120 * (i + 1));
      const near = [['ah', 730, 1100], ['eh', 530, 1850], ['ee', 280, 2300], ['oh', 480, 850], ['oo', 310, 880]].map(([n, p, q]) => [n, Math.hypot((a - p) / 200, (b - q) / 500)]).sort((p, q) => p[1] - q[1])[0][0];
      return { items: [{ id: 'notes', type: 'segs', pts: lines.flatMap(f => [[X(f), 0], [X(f), up(f)]]), col: 'q', w: 3 }, { id: 'hills', type: 'path', pts: Array.from({ length: 141 }, (_, i) => [X(i / 140 * 3000), up(i / 140 * 3000)]), col: 'k', w: 4 }, { id: 'floor', type: 'path', pts: [[-2.8, 0], [2.8, 0]], col: 'soft', w: 1.6 }, { id: 'one', type: 'dots', pts: [[X(a), up(a)]], col: 'v', size: 7, grab: 'one' }, { id: 'two', type: 'dots', pts: [[X(b), up(b)]], col: 'v', size: 7, grab: 'two' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 1.1] }, text: `Drag a circled point. This voice says something like "${near}".` };
    }),
    'chapter-11/': box => scene(box, { walker: [-0.7, 1] }, ({ walker }) => {
      // Where is this person going? A place loses chance for every bit of detour.
      const home = [0, 0], w = [Math.max(-2.7, Math.min(2.7, walker[0])), Math.max(-0.1, Math.min(2.7, walker[1]))], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), places = [['café', -2.2, 2.1, 'q'], ['park', 0.2, 2.5, 'k'], ['station', 2.3, 1.7, 'v']], fit = places.map(([, x, y]) => Math.exp(-4 * (far(home, w) + far(w, [x, y]) - far(home, [x, y])))), all = fit.reduce((a, b) => a + b, 0), p = fit.map(v => v / all), i = p.indexOf(Math.max(...p));
      return { items: [...places.flatMap(([name, x, y, col], k) => [{ id: 'l' + k, type: 'segs', pts: [w, [x, y]], col, w: 1 + 4 * p[k], alpha: 0.15 + 0.6 * p[k] }, { id: 'd' + k, type: 'dots', pts: [[x, y]], col, size: 6 + 12 * p[k] }, { id: 't' + k, type: 'text', pts: [[x, y + 0.45]], text: name, col, size: 16 }]), { id: 'way', type: 'segs', pts: [home, w], col: 'ink', w: 2.5 }, { id: 'home', type: 'dots', pts: [home], col: 'soft', size: 6 }, { id: 'walker', type: 'dots', pts: [w], col: 'ink', size: 9, grab: 'walker' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 1.3] }, text: `Drag the person. ${p[i] > 0.85 ? 'Surely' : p[i] > 0.55 ? 'Probably' : 'Perhaps'} on the way to the ${places[i][0]}.` };
    }),
    'chapter-12/': box => scene(box, { wish: [1.3, 1.1] }, ({ wish }) => {
      // Sixteen cells, each with a favourite direction. The closer the movement, the longer the cell's line. Added up, they point the right way.
      const a = Math.atan2(wish[1], wish[0]), w = [2.1 * Math.cos(a), 2.1 * Math.sin(a)], cells = Array.from({ length: 16 }, (_, i) => { const b = i * Math.PI / 8, v = 0.25 + 1.3 * Math.exp(2.2 * (Math.cos(b - a) - 1)); return [0.35 * Math.cos(b), 0.35 * Math.sin(b), (0.35 + v) * Math.cos(b), (0.35 + v) * Math.sin(b), v]; }), names = ['right', 'up and right', 'up', 'up and left', 'left', 'down and left', 'down', 'down and right'];
      return { items: [{ id: 'ring', type: 'path', pts: Array.from({ length: 73 }, (_, i) => [2.1 * Math.cos(i * Math.PI / 36), 2.1 * Math.sin(i * Math.PI / 36)]), col: 'soft', w: 1.4 }, ...cells.map((c, i) => ({ id: 'c' + i, type: 'segs', pts: [[c[0], c[1]], [c[2], c[3]]], col: c[4] > 0.9 ? 'k' : 'q', w: 5 })), { id: 'wish', type: 'dots', pts: [w], col: 'v', size: 9, grab: 'wish' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 0] }, text: `Drag the circled point. Together, sixteen cells say: move ${names[(Math.round(a / (Math.PI / 4)) + 8) % 8]}.` };
    }),
    'chapter-13/': box => scene(box, { photo: [1.2, 1.5] }, ({ photo }) => {
      // Words and photos live on one map. The nearer a word's direction is to the photo's, the larger its share.
      const at = (d, r) => [r * Math.cos(d), r * Math.sin(d)], a = Math.atan2(photo[1], photo[0]), words = [['house', 0.35, 'q'], ['boat', 1.3, 'k'], ['fish', 2.35, 'v'], ['tree', 3.45, 'q'], ['cup', 4.45, 'k'], ['key', 5.4, 'v']], e = words.map(w => Math.exp(7 * Math.cos(w[1] - a))), all = e.reduce((x, y) => x + y, 0), p = e.map(v => v / all), i = p.indexOf(Math.max(...p));
      return { items: [{ id: 'ring', type: 'path', pts: Array.from({ length: 73 }, (_, k) => at(k * Math.PI / 36, 1.7)), col: 'soft', w: 1.4 }, ...words.flatMap(([name, d, col], k) => [{ id: 'l' + k, type: 'segs', pts: [at(a, 1.7), at(d, 1.7)], col, w: 1 + 5 * p[k], alpha: 0.12 + 0.7 * p[k] }, { id: 'd' + k, type: 'dots', pts: [at(d, 1.7)], col, size: 5 + 9 * p[k] }, { id: 't' + k, type: 'text', pts: [[2.35 * Math.cos(d), 2.1 * Math.sin(d)]], text: name, col, size: 16 }]), { id: 'arrow', type: 'arrow', pts: [[0, 0], at(a, 1.7)], col: 'ink', label: '', w: 4 }, { id: 'photo', type: 'dots', pts: [at(a, 1.7)], col: 'ink', size: 8, grab: 'photo' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 0] }, text: `Drag the photo's arrow. It fits the word "${words[i][0]}" with ${pct(p[i], 0)}.` };
    }),
    'chapter-14/': box => scene(box, { hand: [1.3, 0.7] }, ({ hand }) => {
      // An arm with two parts, 1.6 and 1.3 long. The law of cosines gives the elbow for every place of the hand.
      const base = [-0.6, -1.2], d = V.sub(hand, base), far = V.len(d), k = Math.min(1, 2.88 / Math.max(far, 1e-6)), t = V.scale(Math.max(k, 0) * Math.max(1, 0.32 / Math.max(far, 1e-6)), d), n = Math.max(0.32, V.len(t)), a = Math.atan2(t[1], t[0]) + Math.acos(Math.max(-1, Math.min(1, (n * n + 1.6 ** 2 - 1.3 ** 2) / (2 * n * 1.6)))), elbow = V.add(base, [1.6 * Math.cos(a), 1.6 * Math.sin(a)]), tip = V.add(base, t), deg = v => Math.round(((v * 180 / Math.PI + 540) % 360) - 180), bend = deg(Math.atan2(tip[1] - elbow[1], tip[0] - elbow[0]) - a);
      return { items: [{ id: 'reach', type: 'path', pts: Array.from({ length: 61 }, (_, i) => V.add(base, [2.9 * Math.cos(i * Math.PI / 60), 2.9 * Math.sin(i * Math.PI / 60)])), col: 'soft', w: 1.4, dash: [5, 6] }, { id: 'table', type: 'segs', pts: [[-3.2, -1.4], [3.2, -1.4]], col: 'soft', w: 6 }, { id: 'arm', type: 'segs', pts: [base, elbow, elbow, tip], col: 'q', w: 11 }, { id: 'joints', type: 'dots', pts: [base, elbow], col: 'ink', size: 9 }, { id: 'hand', type: 'dots', pts: [hand], col: 'k', size: 10, grab: 'hand' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 0] }, text: far > 2.9 ? 'Too far! The arm is stretched as much as it can.' : `Drag the hand. Shoulder ${deg(a)}°, elbow ${bend}°.` };
    }),
    'chapter-15/': box => scene(box, { me: [0.2, -0.3] }, ({ me }) => {
      // Ten friends and me. I know everybody who is near enough, and news walks one line per round.
      const w = [Math.max(-2.7, Math.min(2.7, me[0])), Math.max(-2, Math.min(2, me[1]))], P = [w, [-2.3, 1.1], [-1.2, 1.7], [0, 1.3], [1.2, 1.8], [2.3, 0.9], [1.4, 0.2], [2.2, -1.1], [0.9, -1.6], [-0.9, -1.7], [-2.2, -0.7]], E = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 1]], mine = P.map((p, i) => [Math.hypot(p[0] - w[0], p[1] - w[1]), i]).slice(1).sort((a, b) => a[0] - b[0]).filter(([d], k) => k < 1 || d < 1.7).map(([, i]) => [0, i]), all = [...E, ...mine], D = P.map((_, i) => (i ? 99 : 0));
      for (let t = 0; t < 10; t++) for (const [a, b] of all) { D[a] = Math.min(D[a], D[b] + 1); D[b] = Math.min(D[b], D[a] + 1); }
      const far = Math.max(...D);
      return { items: [{ id: 'lines', type: 'segs', pts: E.flatMap(([a, b]) => [P[a], P[b]]), col: 'soft', w: 2.5 }, { id: 'mine', type: 'segs', pts: mine.flatMap(([a, b]) => [P[a], P[b]]), col: 'k', w: 4 }, ...P.slice(1).map((p, i) => ({ id: 'd' + i, type: 'dots', pts: [p], col: D[i + 1] === 1 ? 'k' : D[i + 1] === 2 ? 'v' : 'q', size: Math.max(6, 14 - 2 * D[i + 1]) })), { id: 'me', type: 'dots', pts: [w], col: 'ink', size: 11, grab: 'me' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 0] }, text: `Drag yourself. You know ${mine.length}, and your news reaches all in ${far} ${far === 1 ? 'round' : 'rounds'}.` };
    }),
    'chapter-16/': box => scene(box, { at: [0.55, -1.2] }, ({ at }) => {
      // Eight lamps, each worth twice as much as the next one, write the number under the point.
      const x = Math.max(-2.55, Math.min(2.55, at[0])), n = Math.round((x + 2.55) / 5.1 * 255), lamps = Array.from({ length: 8 }, (_, i) => ({ p: [-2.45 + 0.7 * i, 0.75], worth: 2 ** (7 - i), on: Math.floor(n / 2 ** (7 - i)) % 2 }));
      return { items: [...lamps.flatMap(({ p, worth, on }, i) => [{ id: 'l' + i, type: 'dots', pts: [p], col: on ? 'k' : 'soft', size: on ? 15 : 11, alpha: on ? 1 : 0.35 }, { id: 'b' + i, type: 'text', pts: [p], text: String(on), col: on ? 'card' : 'ink', size: 15 }, { id: 'w' + i, type: 'text', pts: [[p[0], 1.45]], text: String(worth), col: 'soft', size: 13 }]), { id: 'line', type: 'path', pts: [[-2.55, -1.2], [2.55, -1.2]], col: 'soft', w: 2.5 }, { id: 'n', type: 'text', pts: [[x, -0.55]], text: String(n), col: 'ink', size: 24 }, { id: 'at', type: 'dots', pts: [[x, -1.2]], col: 'q', size: 10, grab: 'at' }],
        view: { mode: '2d', bare: true, r: 2.5, c: [0, 0] }, text: `Drag the point. ${n} is ${lamps.filter(l => l.on).map(l => l.worth).join(' + ') || 'no lamp at all'}.` };
    }),
    'chapter-07/': box => {
      // King minus man plus woman: the same step, taken from another word.
      scene(box, { man: [-1.5, -1], king: [-1, 1], woman: [1, -1.5] }, ({ man, king, woman }) => {
        const queen = V.sub(V.add(king, woman), man), step = (id, a, b, alpha) => ({ id, type: 'arrow', pts: [a, b], col: 'k', label: '', w: 5, alpha }), word = (id, p, col) => ({ id: id + 't', type: 'text', pts: [V.add(p, [0.32, 0])], text: id, col, size: 16, align: 'left' });
        return { items: [step('one', man, king, 1), step('two', woman, queen, 0.6), ...Object.entries({ man, king, woman }).flatMap(([id, p]) => [{ id, type: 'dots', pts: [p], col: 'q', size: 7, grab: id }, word(id, p, 'ink')]), { id: 'queen', type: 'dots', pts: [queen], col: 'v', size: 9 }, word('queen', queen, 'v')],
          view: { mode: '2d', bare: true, r: 2.8, c: [0, 0] }, text: 'Drag a circled word. King minus man plus woman leads to queen, because the step is the same.' };
      });
    },
    'attention/': box => {
      box.innerHTML = `<div class="shares" role="img" aria-label="Table of how much each word looks at the others" style="grid-template-columns:4.6em repeat(${words.length},minmax(0,1fr))">${shares[0].map((r, i) => `<span>${words[i]}</span>` + r.map(v => `<i style="--w:${v.toFixed(3)}" title="${pct(v)}"></i>`).join('')).join('')}</div>`;
    },
  };
  const number = c => CHAPTERS.indexOf(c) + 1, ready = CHAPTERS.filter(c => c.url), partly = CHAPTERS.filter(c => !c.url && c.part), later = CHAPTERS.filter(c => !c.url && !c.part);
  const are = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  $('count').textContent = `${are(ready.length, 'chapter is', 'chapters are')} ready${partly.length ? `, ${are(partly.length, 'has its first lesson', 'have a first lesson')}` : ''} and ${are(later.length, 'is', 'are')} still to come.`;
  $('ready').innerHTML = [...ready, ...partly].sort((a, b) => number(a) - number(b)).map(c => {
    const url = c.url || c.part[1];
    return `<article class="chapter">${PICTURES[url] ? `<div class="picture" data-url="${url}"></div>` : ''}<div class="about"><h3>${number(c)}. ${c.name}</h3><p>${c.url ? c.about : `One lesson is ready so far: ${c.part[0].toLowerCase()}.`}</p>${
      c.lessons ? `<ul>${c.lessons.map(([id, title]) => `<li><a href="${url}#${id}">${title}</a></li>`).join('')}${c.url && c.part ? `<li><a href="${c.part[1]}">${c.part[0]}</a></li>` : ''}</ul>` : ''}<a class="button" href="${url}">${c.url ? `Open ${c.name.replace(/\b[A-Z][a-z]+\b/g, w => w.toLowerCase())}` : 'Open the lesson'}</a></div></article>`;
  }).join('');
  $('later').innerHTML = later.map(c => `<li><i>${number(c)}</i><b>${c.name}</b><span>${c.about}</span></li>`).join('');
  document.querySelectorAll('.picture').forEach(e => PICTURES[e.dataset.url](e));

  // 4. Someone who has been here before goes on where they stopped. The lesson kit saves this in the browser.
  for (const c of [...ready].reverse()) {
    let saved = null; try { saved = JSON.parse(localStorage.getItem('noesis:' + new URL(c.url, location).pathname)); } catch {}
    const lesson = c.lessons?.find(l => l[0] === saved?.id);
    if (lesson) { $('begin').href = `${c.url}#${lesson[0]}`; $('begin').textContent = `Continue with ${lesson[1].toLowerCase()}`; break; }
  }

  // 5. The two themes, and everything that has to be measured again.
  const name = () => { const t = `Switch to the ${root.dataset.look ? 'gold' : 'paper'} theme`; $('look').title = t; $('look').setAttribute('aria-label', t); };
  $('look').onclick = () => { if (root.dataset.look) delete root.dataset.look; else root.dataset.look = 'paper'; try { localStorage.setItem('look', root.dataset.look || 'gold'); } catch {} name(); };
  const recolour = () => onLook.forEach(f => f());
  const themeWatch = new MutationObserver(recolour); themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-look'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
  const sizeWatch = new ResizeObserver(() => { arcs(); wires(); }); sizeWatch.observe($('sentence')); sizeWatch.observe($('circuit'));
  document.fonts?.ready.then(() => { arcs(); wires(); });
  name(); sentence(); circuit();
}
