// Calculus helpers shared by the lessons: things to draw for a function, and derivatives and areas worked out from numbers.
const far = y => Math.max(-60, Math.min(60, y)); // keeps steep curves from running off to infinity
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
// The graph of f, the area between f and the x axis, and a straight line through p with slope m.
const curve = (id, f, col, { from = -8, to = 8, n = 160, ...more } = {}) => path(id, span(from, to, n).map(x => [x, far(f(x))]), col, { w: 3, ...more });
const under = (id, f, a, b, col, more) => area(id, [[a, 0], ...span(a, b, 60).map(x => [x, far(f(x))]), [b, 0]], col, { edge: false, alpha: 1.4, ...more });
const touch = (id, p, m, half, col, more) => { const d = half / Math.hypot(1, m); return path(id, [[p[0] - d, p[1] - d * m], [p[0] + d, p[1] + d * m]], col, { w: 3, ...more }); };
// A function of two numbers as a surface over a square that reaches r in every direction.
const surface = (id, f, { r = 2, n = 21, ...more } = {}) => ({ id, type: 'mesh', n, col: 'q', to: 'k', pts: span(-r, r, n - 1).flatMap(x => span(-r, r, n - 1).map(y => [x, y, far(f([x, y]))])), ...more });
// The line where f(x, y) equals one value. Every small square is checked for where the line enters and leaves.
function level(id, f, value, { r = 2, n = 44, z = 0, col = 'soft', c = [0, 0], ...more } = {}) {
  const g = span(-r, r, n), H = g.map(x => g.map(y => f([x + c[0], y + c[1]]) - value)), out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hits = [];
    q.forEach(([a, b], k) => { const [d, e] = q[(k + 1) % 4], u = H[a][b], w = H[d][e]; if (u < 0 !== w < 0) { const t = u / (u - w); hits.push([g[a] + (g[d] - g[a]) * t + c[0], g[b] + (g[e] - g[b]) * t + c[1], z]); } });
    for (let k = 0; k + 1 < hits.length; k += 2) out.push(hits[k], hits[k + 1]);
  }
  return segs(id, out, col, more);
}
const levels = (id, f, values, more) => values.map((v, i) => level(id + i, f, v, more));
// Slopes from two points very close together, and areas from many thin slices (Simpson's rule).
const slopeAt = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const gradAt = (f, p, h = 1e-5) => p.map((_, i) => slopeAt(t => f(p.map((x, k) => (k === i ? t : x))), p[i], h));
const areaOf = (f, a, b, n = 200) => { const h = (b - a) / n; let sum = f(a) + f(b); for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2); return sum * h / 3; };
// Very small numbers as people write them, such as 3.2 × 10⁻⁹.
const up = n => String(n).replace(/[-\d]/g, d => (d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
const tiny = x => { if (!x || Math.abs(x) >= 0.001) return n2(x, 4); const [m, e] = x.toExponential(1).split('e'); return `${m.replace('-', '−')} × 10${up(+e)}`; };
// A canvas for an experiment. begin() clears it and gives its size, hue(name) reads a theme colour and at(event) says where the pointer is, from 0 to 1.
function easel(canvas) {
  const c = canvas.getContext('2d');
  return { c,
    begin() { const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; c.font = '500 13px "Hanken Grotesk",sans-serif'; return [w, h]; },
    hue(name) { const i = document.createElement('i'); i.style.color = `var(--${name})`; canvas.parentNode.append(i); const v = getComputedStyle(i).color; i.remove(); return v; },
    line(pts, col, w = 2, dash = []) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.stroke(); c.setLineDash([]); },
    dot([x, y], r, col) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); },
    text(t, x, y, col, align = 'left') { c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); },
    at(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(x => Math.max(0, Math.min(1, x))); } };
}
if (typeof module !== 'undefined') module.exports = { slopeAt, gradAt, areaOf };
