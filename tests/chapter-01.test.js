// Runs every step of every lesson without a browser and checks the maths behind it.
const fs = require('fs'), path = require('path'), vm = require('vm'), A = require('assert'), site = path.join(__dirname, '../site');
const lessons = [], box = { console, module: undefined, Kit: { add: l => lessons.push(l) }, O: [0, 0, 0], out: {} };
const item = type => (id, ...r) => (type === 'arrow' ? { id, type, pts: [r[0], r[1]], label: r[3] } : { id, type, pts: r[0] });
Object.assign(box, { arrow: item('arrow'), path: item('path'), area: item('poly'), dots: item('dots') }); vm.createContext(box);
const read = f => fs.readFileSync(path.join(site, f), 'utf8');
vm.runInContext([read('kit/vec.js'), read('kit/blocks.js'), ...fs.readdirSync(path.join(site, 'chapter-01/lessons')).sort().map(f => read('chapter-01/lessons/' + f)), 'Object.assign(out,{V,graph,solves,used,evaluate,inputsOf})'].join('\n'), box);
const { V, graph, solves, used, evaluate, inputsOf } = box.out, near = (a, b, m) => A(V.near(a, b, 1e-9), m || `${a} is not ${b}`);

near(V.cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]); near(V.norm([3, -4, 1], 1), 8); near(V.norm([3, -4], 2), 5); near(V.norm([3, -4], Infinity), 4); near(V.norm([1, 1], 0.5), 4);
near(V.dual([1, 1], [-1, 1]).flat(), [0.5, 0.5, -0.5, 0.5]); near(V.angle([1, 0], [0, 2]), 90); near(V.proj([2, 3], [4, 0]), [2, 0]); A.strictEqual(V.dual([1, 2], [2, 4]), null);
let seed = 3; const rnd = () => Math.round(((seed = (seed * 16807) % 2147483647) / 2147483647) * 24 - 12) / 2; let drawn = 0;
for (const L of lessons) {
  const states = [L.state]; for (let i = 0; i < 40; i++) states.push(Object.fromEntries(Object.entries(L.state).map(([k, v]) => [k, Array.isArray(v) ? v.map(rnd) : v])));
  states.push(Object.fromEntries(Object.entries(L.state).map(([k, v]) => [k, Array.isArray(v) ? v.map(() => 0) : v]))); // everything at zero must not crash
  for (const base of states) for (let step = 0; step < L.steps.length; step++) {
    const p = L.steps[step], options = (p.controls || []).flatMap(c => (c.options || [[c.min], [c.max]]).map(o => (c.run ? c.run(base, o[0]) : { [c.key]: o[0] })));
    for (const change of [{}, ...options]) {
      const s = { ...base, step, done: {}, ...change }, text = [p.text, p.worked, p.title].map(t => (typeof t === 'function' ? t(s) : t || '')).join(' ') + JSON.stringify(p.rows?.(s) || []) + L.code(s);
      A(!/NaN|undefined|Infinity/.test(text), `${L.id} step ${step + 1}: ${text}`); p.lattice?.(s);
      for (const i of p.draw(s)) A(i.pts.flat().every(Number.isFinite) && !/NaN|undefined/.test(i.label || ''), `${L.id} step ${step + 1}, item ${i.id}`);
      A.strictEqual(typeof !!p.try?.ok(s), 'boolean'); drawn++;
    }
  }
  L.steps.forEach((p, i) => p.try && A(!p.try.ok({ ...L.state, step: i }), `${L.id} step ${i + 1}: the task is already solved at the start`));
  for (const t of L.builder.tasks) {
    const g = graph(L, t.recipe), s = { ...L.state, step: 0 }; A(solves(L, t, g, s) && (!t.must || t.must.ok(used(g))), `${L.id}, ${t.name}: the finished circuit does not solve the task`);
    const cut = { nodes: g.nodes.filter(n => !t.remove?.includes(n.id)), wires: g.wires.filter(e => !t.remove?.includes(e.from) && !t.remove?.includes(e.to) && !t.unplug?.includes(e.from + '>' + e.to)) }; A(!solves(L, t, cut, s), `${L.id}, ${t.name}: already solved at the start`);
  }
}
const rules = lessons[0].steps[3]; for (const [rule] of rules.controls[0].options) { const r = rules.rows({ ...lessons[0].state, rule }); A.strictEqual(r[0][1], r[1][1], rule); }
A.strictEqual(lessons.length, fs.readdirSync(path.join(site, 'chapter-01/lessons')).length); console.log(`ok, ${lessons.length} lessons, ${drawn} pictures checked`);
// No wire of a finished circuit may run behind a block it has nothing to do with.
for (const L of lessons) for (const t of L.builder.tasks) {
  const g = graph(L, t.recipe), at = id => g.nodes.find(n => n.id === id);
  for (const e of g.wires) { const a = at(e.from), b = at(e.to), two = g.wires.filter(w => w.to === e.to).length > 1, p = [a.x + 120, a.y + 80], q = [b.x, b.y + (two ? (e.port ? 104 : 56) : 80)], d = Math.max(28, (q[0] - p[0]) / 2);
    for (let i = 1; i < 60; i++) { const u = i / 60, w = 1 - u, x = w ** 3 * p[0] + 3 * w * w * u * (p[0] + d) + 3 * w * u * u * (q[0] - d) + u ** 3 * q[0], y = (w ** 3 + 3 * w * w * u) * p[1] + (3 * w * u * u + u ** 3) * q[1];
      const hit = g.nodes.find(n => n !== a && n !== b && x > n.x - 4 && x < n.x + 124 && y > n.y - 4 && y < n.y + 147); if (hit) { console.log(`${L.id}, ${t.name}: wire ${e.from} to ${e.to} runs behind ${hit.id}`); process.exitCode = 1; break; } } }
}
