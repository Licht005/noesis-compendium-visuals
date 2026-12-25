// Shows matrices as grids of numbers in the scene. Numbers keep their id, so they slide when a matrix is rearranged.
// A step with mode 'grid' has table(s), which returns { w, h, items }. One unit is the size of one number.
// Item: { id, x, y, text, kind: 'cell' | 'bracket' | 'note', w, h, tone: 'q' | 'k' | 'v', ring, dim, tap, i, j, say }
function Table(before, { onTap }) {
  const box = document.createElement('div'), made = new Map(); let size = [1, 1];
  box.className = 'sheet'; box.hidden = true; before.after(box);
  function fit() {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    const u = Math.min((W - 28) / size[0], (H - 84) / size[1], 90);
    box.style.setProperty('--u', u + 'px'); box.style.setProperty('--x0', (W - u * size[0]) / 2 + 'px'); box.style.setProperty('--y0', Math.max(14, (H - 56 - u * size[1]) / 2) + 'px');
  }
  function set(t) {
    box.hidden = !t; if (!t) { for (const e of made.values()) e.remove(); made.clear(); return; }
    size = [t.w, t.h]; fit(); const seen = new Set();
    for (const it of t.items) {
      const tag = it.tap ? 'BUTTON' : 'DIV'; let e = made.get(it.id); seen.add(it.id);
      if (e && e.tagName !== tag) { e.remove(); e = null; }
      if (!e) { e = document.createElement(tag); box.append(e); made.set(it.id, e); }
      const cls = [it.kind || 'cell', it.tone, it.ring && 'ring', it.dim && 'dim', it.left && 'left'].filter(Boolean).join(' '); if (e.className !== cls) e.className = cls;
      e.style.transform = `translate(calc(var(--u)*${it.x}),calc(var(--u)*${it.y}))`; e.style.width = `calc(var(--u)*${it.w || 1})`; e.style.height = `calc(var(--u)*${it.h || 1})`;
      if ((it.kind || 'cell') !== 'bracket' && e.textContent !== it.text) e.textContent = it.text;
      if (it.tap) { e.setAttribute('aria-label', it.say || it.text); e.setAttribute('aria-pressed', !!it.ring); e.onclick = () => onTap(it); }
    }
    for (const [id, e] of made) if (!seen.has(id)) { e.remove(); made.delete(id); }
  }
  const sizeWatch = new ResizeObserver(fit); sizeWatch.observe(box);
  return { set };
}
const note = (id, x, y, text, more) => ({ id, kind: 'note', x, y, text, ...more });
// The numbers of one matrix with its brackets, and its name above. look(i, j, value) can add tone, ring, dim or text.
const sheet = (id, A, x, y, { name, look, tap, say } = {}) => [
  { id: id + '[', kind: 'bracket', x: x - 0.08, y, w: A[0].length + 0.16, h: A.length },
  ...(name ? [note(id + 'n', x + A[0].length / 2 - 2, y - 0.72, name, { w: 4, h: 0.7 })] : []),
  ...A.flatMap((r, i) => r.map((v, j) => ({ id: `${id}${i}${j}`, of: id, i, j, x: x + j, y: y + i, text: typeof v === 'number' ? n2(v) : v, tap, say: `${say || name || id}, row ${i + 1}, column ${j + 1}: ${typeof v === 'number' ? n2(v) : v}`, ...look?.(i, j, v) }))),
];
