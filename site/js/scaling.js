// Random vectors, with and without dividing by the square root of their length.
const Scaling = (() => {
  let seed = 7;
  const KEYS = 8, DRAWS = 300;
  function normal(s) { // seeded, so the same draw looks the same every time
    const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  }
  function sample(d, r) { const vec = () => Array.from({ length: d }, r), q = vec(); return Array.from({ length: KEYS }, () => M.dot(q, vec())); }
  function measure(d) {
    const r = normal(seed * 1000 + d), first = sample(d, r), out = { raw: M.softmaxRow(first), scaled: M.softmaxRow(first.map(v => v / Math.sqrt(d))), a: 0, b: 0 };
    for (let i = 0; i < DRAWS; i++) { const s = sample(d, r); out.a += Math.max(...M.softmaxRow(s)) / DRAWS; out.b += Math.max(...M.softmaxRow(s.map(v => v / Math.sqrt(d)))) / DRAWS; }
    return out;
  }
  function render() {
    const d = 2 ** $('dk').value, m = measure(d); $('dOut').textContent = d;
    const side = (title, avg, bars) => `<div>${title}<strong>${pct(avg)}</strong>average share taken by the top word, out of ${KEYS}, over ${DRAWS} random draws<div class="cols" role="img" aria-label="One draw: ${bars.map(pct).join(', ')}">${bars.map(v => `<i style="height:${v * 100}%"></i>`).join('')}</div>One of those draws, all ${KEYS} words</div>`;
    $('compare').innerHTML = side('Without dividing', m.a, m.raw) + side(`Divided by √${d}`, m.b, m.scaled);
  }
  return { measure, init() { $('dk').oninput = render; $('draw').onclick = () => { seed++; render(); }; render(); } };
})();
