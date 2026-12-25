// A small 3D arrow renderer on a 2D canvas. It knows nothing about attention:
// give it a list of arrows and it moves smoothly from what it showed before.
function Scene(canvas, { onDrag, onDrop }) {
  const ctx = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const home = { yaw: -0.62, pitch: 0.36 }, cam = { ...home };
  let items = new Map(), lines = [], axes = [], fit = null, W = 0, H = 0, frame = 0, last = 0, colours = {}, grip = null, proj;
  const probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
  function readColours() {
    for (const n of ['q', 'k', 'v', 'ink', 'soft', 'line', 'card']) {
      probe.style.color = `var(--${n})`;
      // Canvas turns any CSS colour into plain red, green and blue.
      const c = document.createElement('canvas').getContext('2d');
      c.fillStyle = getComputedStyle(probe).color; c.fillRect(0, 0, 1, 1);
      colours[n] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
    }
  }
  const rgba = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  function set(next, { guide = [], axisNames = [] } = {}) {
    lines = guide; axes = axisNames;
    for (const it of items.values()) it.goal = { ...it.goal, alpha: 0 };
    for (const n of next) {
      const goal = { a: n.a, b: n.b, col: colours[n.col], alpha: n.alpha ?? 1, w: n.w ?? 4 };
      const old = items.get(n.id), from = old ? old.now : { a: n.a, b: n.from || n.a, col: goal.col, alpha: 0, w: goal.w };
      items.set(n.id, { id: n.id, now: { ...from }, goal, label: n.label, grab: n.grab, key: n.col });
    }
    wake();
  }
  const goalFit = () => {
    const lo = [0, 0, 0], hi = [0, 0, 0];
    for (const { goal } of items.values()) if (goal.alpha) for (const p of [goal.a, goal.b]) p.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
    return { c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.max(1.2, Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2), floor: lo[1] - 0.15 };
  };
  function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
  function tick(t) {
    frame = 0;
    const s = still.matches ? 1 : 1 - Math.exp(-Math.min(60, t - last) / 130); last = t;
    let moving = 0;
    const ease = (a, b) => { const v = a + (b - a) * s; if (Math.abs(b - v) < 0.002) return b; moving = 1; return v; };
    for (const [id, { now, goal }] of items) {
      now.a = now.a.map((v, i) => ease(v, goal.a[i])); now.b = now.b.map((v, i) => ease(v, goal.b[i]));
      now.col = mix(now.col, goal.col, s); now.alpha = ease(now.alpha, goal.alpha); now.w = ease(now.w, goal.w);
      if (!goal.alpha && now.alpha < 0.01) items.delete(id);
    }
    if (!grip || grip.turn) { const g = goalFit(); fit = fit ? { c: fit.c.map((v, i) => ease(v, g.c[i])), r: ease(fit.r, g.r), floor: ease(fit.floor, g.floor) } : g; }
    draw();
    if (moving) frame = requestAnimationFrame(tick);
  }
  function draw() {
    if (!W || !fit) return;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), D = fit.r * 4.2;
    const S = Math.min(W * 0.46, H * 0.43) / fit.r;
    proj = p => {
      const x = p[0] - fit.c[0], y = p[1] - fit.c[1], z = p[2] - fit.c[2];
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, f = D / (D - z2);
      return { x: W / 2 + x1 * S * f, y: H * 0.49 - y2 * S * f, f, z: z2 };
    };
    proj.unit = S;
    ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
    const stroke = (a, b, colour, w, dash = []) => { const p = proj(a), q = proj(b); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); };
    const y = fit.floor, G = Math.ceil(fit.r * 1.3), [gx, , gz] = fit.c.map(Math.round);
    for (let i = -G; i <= G; i++) { stroke([gx + i, y, gz - G], [gx + i, y, gz + G], rgba(colours.soft, 0.34), 1); stroke([gx - G, y, gz + i], [gx + G, y, gz + i], rgba(colours.soft, 0.34), 1); }
    ctx.font = '500 13px "Hanken Grotesk",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const boxes = [];
    axes.forEach((name, i) => { const e = [0, 0, 0]; e[i] = fit.r * 1.25; stroke([0, 0, 0], e, rgba(colours.soft, 0.75), 1.3); const p = proj(e);
      if (name) { const w = ctx.measureText(name).width / 2; const x = Math.max(w + 6, Math.min(W - w - 6, p.x)); ctx.fillStyle = rgba(colours.soft); ctx.fillText(name, x, p.y - 11); boxes.push([x - w, p.y - 20, x + w, p.y - 2]); } });
    // Shadows on the floor make the depth readable.
    const flat = p => [p[0], y, p[2]], all = [...items.values()].filter(i => i.now.alpha > 0.01);
    for (const { now } of all) stroke(flat(now.a), flat(now.b), rgba(colours.ink, 0.14 * now.alpha), now.w * 1.3);
    for (const l of lines) stroke(l.a, l.b, rgba(colours[l.col], l.alpha ?? 0.6), l.w ?? 1.5, l.dash || []);
    // Far arrows first, but the one you can drag always stays on top.
    all.sort((m, n) => !!m.grab - !!n.grab || proj(mix(m.now.a, m.now.b, 0.5)).z - proj(mix(n.now.a, n.now.b, 0.5)).z);
    for (const { now } of all) {
      const p = proj(now.a), q = proj(now.b), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy);
      if (L < 1) continue;
      const w = now.w * q.f, h = Math.min(L * 0.6, 7 + w * 2), ux = dx / L, uy = dy / L, bx = q.x - ux * h, by = q.y - uy * h, r = h * 0.42;
      const c = rgba(now.col, now.alpha), lit = rgba(mix(now.col, [255, 255, 255], 0.4), now.alpha);
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(bx, by); ctx.stroke();
      if (w > 3) { ctx.strokeStyle = lit; ctx.lineWidth = w * 0.25; ctx.beginPath(); ctx.moveTo(p.x + uy * w * 0.2, p.y - ux * w * 0.2); ctx.lineTo(bx + uy * w * 0.2, by - ux * w * 0.2); ctx.stroke(); }
      for (const [k, side] of [[c, -1], [lit, 1]]) { ctx.fillStyle = k; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(bx + uy * r * side, by - ux * r * side); ctx.lineTo(bx, by); ctx.fill(); }
    }
    for (const it of all) if (it.grab) { const q = proj(it.now.b); ctx.beginPath(); ctx.arc(q.x, q.y, 13, 0, 7); ctx.strokeStyle = rgba(it.now.col, 0.7); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.font = '600 14px "Hanken Grotesk",sans-serif';
    const labelled = all.filter(i => i.label && i.goal.alpha).map(it => ({ it, p: proj(it.now.b), s: proj(it.now.a) })).sort((a, b) => a.p.y - b.p.y);
    for (const { it, p, s } of labelled) {
      const w = ctx.measureText(it.label).width / 2 + 7, up = p.y <= s.y ? -1 : 1;
      const x = Math.max(w + 4, Math.min(W - w - 4, p.x + (p.x >= s.x ? 1 : -1) * w * 0.6)); let y0 = p.y + up * 20;
      // Step away from labels that are already placed.
      for (let n = 0; n < 24; n++) { const hit = boxes.find(b => x - w < b[2] && x + w > b[0] && y0 - 11 < b[3] && y0 + 11 > b[1]); if (!hit) break; y0 += up * 6; }
      y0 = Math.max(13, Math.min(H - 60, y0)); boxes.push([x - w, y0 - 11, x + w, y0 + 11]);
      ctx.globalAlpha = Math.min(1, it.now.alpha * 2); ctx.fillStyle = rgba(colours.card, 0.92); ctx.beginPath(); ctx.roundRect(x - w, y0 - 11, w * 2, 22, 8); ctx.fill();
      ctx.fillStyle = rgba(colours[it.key]); ctx.fillText(it.label, x, y0 + 1); ctx.globalAlpha = 1;
    }
  }
  const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const tipAt = ([x, y]) => proj && [...items.values()].find(i => { if (!i.grab) return false; const q = proj(i.now.b); return Math.hypot(q.x - x, q.y - y) < 26; });
  canvas.addEventListener('pointerdown', e => {
    const p = at(e), tip = tipAt(p);
    grip = tip ? { p, tip, v: tip.goal.b.slice(), f: proj(tip.now.b).f } : { p, turn: true, cam: { ...cam } };
    canvas.setPointerCapture(e.pointerId);
  });
  // A touch on the blue tip must not scroll the page.
  canvas.addEventListener('touchstart', e => { const t = e.touches[0]; if (tipAt(at(t))) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointermove', e => {
    const p = at(e);
    if (!grip) { canvas.style.cursor = tipAt(p) ? 'move' : 'grab'; return; }
    const dx = p[0] - grip.p[0], dy = p[1] - grip.p[1];
    if (grip.turn) { cam.yaw = grip.cam.yaw - dx * 0.008; cam.pitch = Math.max(-0.1, Math.min(1.4, grip.cam.pitch + dy * 0.006)); wake(); return; }
    // Move the tip in the plane that faces the viewer.
    const s = proj.unit * grip.f, X = dx / s, Y = -dy / s, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), z1 = -Y * Math.sin(cam.pitch);
    onDrag([X * cy + z1 * sy, Y * Math.cos(cam.pitch), -X * sy + z1 * cy].map((d, i) => Math.max(-4, Math.min(4, grip.v[i] + d))));
  });
  const release = () => { const was = grip; grip = null; if (was && !was.turn) onDrop(); wake(); };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  const sizeWatch = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); });
  sizeWatch.observe(canvas); readColours();
  document.fonts?.ready.then(() => draw());
  return { set, readColours, reset() { Object.assign(cam, home); wake(); }, tip: id => { const i = items.get(id); return i && proj ? proj(i.now.b) : null; } };
}
