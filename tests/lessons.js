// Runs every step of every lesson of a chapter without a browser. Each chapter's test calls this and then adds its own checks.
const fs = require('fs'), path = require('path'), vm = require('vm'), A = require('assert'), site = path.join(__dirname, '../site');
module.exports = folder => {
  const box = { console, out: {} }, read = f => fs.readFileSync(path.join(site, f), 'utf8'), files = fs.readdirSync(path.join(site, folder, 'lessons')).sort(); vm.createContext(box);
  vm.runInContext([...['vec', 'mat', 'calc', 'stat', 'chance', 'learn', 'lang', 'vision', 'signal', 'audio', 'mind', 'neuro', 'multi', 'motion', 'graph', 'machine', 'table', 'lesson', 'blocks'].map(f => read(`kit/${f}.js`)), ...files.map(f => read(`${folder}/lessons/${f}`)), 'Object.assign(out,{V,M,BLOCKS,lessons:Kit.lessons,graph,solves,used,evaluate,inputsOf,Stat,Chance,Learn,Lang,Vision,Sig,Aud,Mind,Neuro,Multi,Motion,Net,Chip})'].join('\n'), box);
  const { V, M, BLOCKS, lessons, graph, solves, used } = box.out; A.strictEqual(lessons.length, files.length);
  const html = read(folder + '/index.html'); for (const f of files) A(html.includes('lessons/' + f), `${f} is not loaded by the page`);
  // An id in an experiment that the page already uses would send its text to the wrong place.
  const taken = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1])); for (const L of lessons) for (const [, id] of L.lab.html.matchAll(/ id="([^"$]+)"/g)) A(!taken.has(id), `${L.id}: the experiment uses the id ${id}, which the page has already`);
  let seed = 3; const rnd = () => Math.round(((seed = (seed * 16807) % 2147483647) / 2147483647) * 24 - 12) / 2; let drawn = 0;
  const deep = (x, f) => (Array.isArray(x) ? x.map(y => deep(y, f)) : f(x)), change = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? deep(v, f) : v]));
  for (const L of lessons) {
    const typed = new Set(L.steps.flatMap(q => q.nums || [])), own = o => Object.fromEntries(Object.entries(o).filter(([k]) => typed.has(k)));
    // What a learner can type or drag, then the same with everything at zero, which must not crash either.
    const states = [L.state, ...Array.from({ length: 40 }, () => change(L.state, rnd)), change(L.state, () => 0)];
    for (const [n, base] of states.entries()) for (let step = 0; step < L.steps.length; step++) {
      const p = L.steps[step], name = `${L.id} step ${step + 1}`, start = p.mode === 'grid' ? { ...L.state, ...own(base) } : base;
      const options = (p.controls || []).flatMap(c => (c.options?.map(o => [String(o[0])]) || (c.type === 'button' ? [[0]] : [[c.min], [c.max]])).map(o => (c.run ? c.run(start, o[0]) : { [c.key]: o[0] })));
      if (p.sweep) options.push(...p.sweep.path.flatMap((x, i, all) => (i && !p.sweep.whole ? [x, (x + all[i - 1]) / 2] : [x])).map(x => ({ [p.sweep.key]: x })));
      for (const c of [{}, ...options]) {
        const s = { ...start, step, done: {}, ...c }, text = [p.text, p.worked, p.title, p.more].map(t => (typeof t === 'function' ? t(s) : t || '')).join(' ') + JSON.stringify(p.rows?.(s) || []) + L.code(s) + (typeof L.eq === 'function' ? L.eq(s) : L.eq || []).flat().join('');
        A(!/NaN|undefined|Infinity|\[object/.test(text), `${name}: ${text}`); for (const [label, value, bar] of p.rows?.(s) || []) A(!bar || typeof value === 'number', `${name}: the bar for ${label} needs a number`); A(!/\u2014/.test(text + L.about + L.lab.html), `${name} has an em dash`); drawn++;
        if (p.mode === 'grid') {
          const t = p.table(s); A(new Set(t.items.map(i => i.id)).size === t.items.length, `${name}: two items share an id`);
          for (const i of t.items) { A([i.x, i.y, i.w || 1, i.h || 1].every(Number.isFinite) && (i.kind === 'bracket' || typeof i.text === 'string') && !/NaN|undefined/.test(i.text || ''), `${name}, item ${i.id}`); if (i.kind !== 'note') A(i.x > -0.1 && i.y > -0.01 && i.x + (i.w || 1) < t.w + 0.1 && i.y + (i.h || 1) < t.h + 0.01, `${name}, item ${i.id} is outside the picture`); }
          if (!n) for (const i of t.items.filter(i => i.tap)) for (const j of p.table({ ...s, ...p.tap(s, i) }).items) A(!/NaN|undefined/.test(j.text || ''), `${name}, after a click on ${i.id}`);
        } else {
          for (const v of p.lattice?.(s) || []) A(v.every(Number.isFinite), `${name}, lattice`);
          const items = p.draw(s); A(new Set(items.map(i => i.id)).size === items.length, `${name}: two items share an id, so one of them is missing: ${items.map(i => i.id).find((x, i, all) => all.indexOf(x) !== i)}`);
          for (const i of items) A(i.pts.flat().every(Number.isFinite) && !/NaN|undefined|Infinity/.test((i.label || '') + (i.type === 'text' ? i.text : '')), `${name}, item ${i.id}`);
        }
        A.strictEqual(typeof !!p.try?.ok(s), 'boolean');
      }
    }
    L.steps.forEach((p, i) => {
      if (!p.try) return; A(!/<b>/.test(p.try.say + p.try.won), `${L.id} step ${i + 1}: the page turns bold words in a task into the round mark`); const at = { ...L.state, step: i }; A(!p.try.ok(at), `${L.id} step ${i + 1}: the task is already solved at the start`);
      for (const k of Object.keys(p.try.show)) A(k in L.state, `${L.id} step ${i + 1}: show has an unknown ${k}`);
      for (const base of states.slice(0, 12)) A(p.try.ok({ ...base, step: i, ...p.try.show }), `${L.id} step ${i + 1}: "Show me" does not solve the task`);
      if (p.sweep) A(!p.try.ok({ ...at, [p.sweep.key]: p.sweep.path.at(-1) }), `${L.id} step ${i + 1}: Play would leave the task solved`);
    });
    for (const t of L.builder.tasks) {
      const g = graph(L, t.recipe), s = { ...L.state, step: 0 }, id = `${L.id}, ${t.name}`; A(solves(L, t, g, s) && (!t.must || t.must.ok(used(g))), `${id}: the finished circuit does not solve the task`);
      const cut = { nodes: g.nodes.filter(n => !t.remove?.includes(n.id)), wires: g.wires.filter(e => !t.remove?.includes(e.from) && !t.remove?.includes(e.to) && !t.unplug?.includes(e.from + '>' + e.to)) }; A(!solves(L, t, cut, s), `${id}: already solved at the start`);
      for (const n of g.nodes) A(n.type.startsWith('in:') || n.type === 'out' || L.builder.blocks.includes(n.type), `${id}: ${n.type} is not in the list of blocks`);
      // No wire of a finished circuit may run behind a block it has nothing to do with.
      const at = id => g.nodes.find(n => n.id === id);
      for (const e of g.wires) { const a = at(e.from), b = at(e.to), p = [a.x + 120, a.y + 80], q = [b.x, b.y + (BLOCKS[b.type].ins.length > 1 ? (e.port ? 104 : 56) : 80)], d = Math.max(28, (q[0] - p[0]) / 2);
        for (let i = 1; i < 60; i++) { const u = i / 60, w = 1 - u, x = w ** 3 * p[0] + 3 * w * w * u * (p[0] + d) + 3 * w * u * u * (q[0] - d) + u ** 3 * q[0], y = (w ** 3 + 3 * w * w * u) * p[1] + (3 * w * u * u + u ** 3) * q[1];
          const hit = g.nodes.find(n => n !== a && n !== b && x > n.x - 4 && x < n.x + 124 && y > n.y - 4 && y < n.y + 147); A(!hit, `${id}: wire ${e.from} to ${e.to} runs behind ${hit?.id}`); } }
    }
  }
  console.log(`ok, ${lessons.length} lessons, ${drawn} pictures checked`);
  return { ...box.out, near: (a, b, m) => A(V.near(a, b, 1e-9), m || `${a} is not ${b}`) };
};
