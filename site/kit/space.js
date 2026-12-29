// Draws arrows, areas, paths and dots in 2D or 3D on a canvas, and moves smoothly between what it is given.
// x points right, y points away from you and z points up. The 2D view is the same space seen from straight above.
// Item: { id, type: 'arrow' | 'poly' | 'path' | 'dots' | 'segs' | 'mesh' | 'text' | 'field' | 'pixels', pts: [[x, y, z?], ...], col, alpha, w, label, grab, from, dash }
// { type: 'text', pts: [[x, y]], text, align } writes plain words, such as the numbers on an axis.
// segs holds loose lines, two points each. mesh is a surface of n by n points, coloured from col (lowest) to the colour named in `to` (highest).
// dots can have a list of sizes, or hollow: true for rings. With mix, a list of numbers from 0 to 1, each dot lies between col and the colour named in `to`.
// field colours a flat rectangle between two corners from n by n numbers, see field() in learn.js.
// pixels is a picture that hangs between three corners, see photo() in vision.js.
// bare: true hides the grid and the axes, for pictures that are diagrams.
function Space(canvas, { onDrag }) {
  const ctx = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const TOP = { yaw: 0, pitch: Math.PI / 2 }, HOME = { yaw: 0.5, pitch: 0.42 };
  let cam = { ...TOP }, goalCam = { ...TOP }, mode = '2d', view = null, goalView = { r: 5, c: [0, 0, 0] }, items = new Map(), lattice = null, names = [], bare = false;
  let W = 0, H = 0, S = 1, frame = 0, last = 0, colours = {}, grip = null;
  const three = p => [p[0], p[1], p[2] || 0], rgba = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
  function readColours() {
    const probe = document.createElement('i'); document.body.append(probe);
    for (const n of ['q', 'k', 'v', 'ink', 'soft', 'line', 'card']) {
      probe.style.color = `var(--${n})`;
      const c = document.createElement('canvas').getContext('2d'); // turns any CSS colour into red, green and blue
      c.fillStyle = getComputedStyle(probe).color; c.fillRect(0, 0, 1, 1); colours[n] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
    }
    probe.remove(); colours.white = [255, 255, 255]; colours.black = [0, 0, 0]; // the same in every theme, for writing on pictures
  }
  function set(next, opt = {}) {
    const was = mode; mode = opt.mode || '2d'; names = opt.names || []; bare = !!opt.bare; goalView = { r: opt.r || 5, c: three(opt.c || [0, 0, 0]) };
    if (mode === '2d') goalCam = { ...TOP }; else if (was === '2d') goalCam = { ...HOME, ...opt.cam };
    if (opt.lattice) { const g = opt.lattice.map(three); lattice = { now: lattice?.now || [[1, 0, 0], [0, 1, 0]], goal: g, alpha: lattice?.alpha || 0, to: 1 }; } else if (lattice) lattice.to = 0;
    for (const it of items.values()) it.goal = { ...it.goal, alpha: 0 };
    for (const n of next) {
      const goal = { pts: n.pts.map(three), col: colours[n.col || 'ink'], alpha: n.alpha ?? 1, w: n.w ?? (n.type === 'path' || n.type === 'segs' ? 1.6 : 4.5) }, old = items.get(n.id);
      let now = old?.now;
      if (!now || now.pts.length !== goal.pts.length) now = { ...goal, pts: !old && n.type === 'arrow' && goal.pts.length ? [goal.pts[0], n.from ? three(n.from) : goal.pts[0]] : goal.pts, alpha: old ? old.now.alpha : 0 };
      items.set(n.id, { ...n, now: { ...now }, goal });
    }
    wake();
  }
  function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
  function tick(t) {
    frame = 0;
    const s = still.matches ? 1 : 1 - Math.exp(-Math.min(60, t - last) / 110); last = t;
    let moving = false;
    const ease = (a, b) => { if (Math.abs(b - a) < 0.0015) return b; moving = true; return a + (b - a) * s; };
    for (const [id, { now, goal }] of items) {
      now.pts = now.pts.map((p, i) => p.map((v, k) => ease(v, goal.pts[i][k]))); now.col = now.col.map((v, i) => v + (goal.col[i] - v) * s);
      now.alpha = ease(now.alpha, goal.alpha); now.w = ease(now.w, goal.w); if (!goal.alpha && now.alpha < 0.01) items.delete(id);
    }
    if (lattice) { lattice.now = lattice.now.map((p, i) => p.map((v, k) => ease(v, lattice.goal[i][k]))); lattice.alpha = ease(lattice.alpha, lattice.to); if (!lattice.to && !lattice.alpha) lattice = null; }
    cam = { yaw: ease(cam.yaw, goalCam.yaw), pitch: ease(cam.pitch, goalCam.pitch) };
    view = view ? { r: ease(view.r, goalView.r), c: view.c.map((v, i) => ease(v, goalView.c[i])) } : goalView;
    draw(); if (moving) wake();
  }
  function proj(p) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), D = view.r * 5;
    const X = p[0] - view.c[0], Y = p[2] - view.c[2], Z = view.c[1] - p[1], x = X * cy - Z * sy, z1 = X * sy + Z * cy, z = Y * sp + z1 * cp, f = D / Math.max(D * 0.2, D - z);
    return { x: W / 2 + x * S * f, y: H * 0.48 - (Y * cp - z1 * sp) * S * f, f, z };
  }
  const trace = pts => { ctx.beginPath(); pts.forEach((p, i) => { const q = proj(p); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }); };
  function line(pts, colour, w, dash = []) { trace(pts); ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); }
  // Many straight lines in one stroke, which is much quicker than one stroke each.
  function lines(list, colour, w) { ctx.beginPath(); for (const [a, b] of list) { const p = proj(a), q = proj(b); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); } ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.stroke(); }
  // A surface: its squares are painted from the back to the front, so nearer parts cover farther ones.
  function mesh({ now, n, to, col }) {
    const P = now.pts.map(proj), hs = now.pts.map(p => p[2]), low = Math.min(...hs), span = Math.max(1e-6, Math.max(...hs) - low), top = colours[to || col], quads = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) { const k = i * n + j, q = [k, k + 1, k + n + 1, k + n]; quads.push([q, q.reduce((s, m) => s + P[m].z, 0), (q.reduce((s, m) => s + hs[m], 0) / 4 - low) / span]); }
    ctx.lineWidth = 0.8;
    for (const [q, , h] of quads.sort((a, b) => a[1] - b[1])) {
      const c = V.mix(now.col, top, h); ctx.beginPath(); q.forEach((m, i) => (i ? ctx.lineTo(P[m].x, P[m].y) : ctx.moveTo(P[m].x, P[m].y))); ctx.closePath();
      ctx.fillStyle = rgba(V.mix(colours.card, c, 0.42), now.alpha); ctx.fill(); ctx.strokeStyle = rgba(c, now.alpha * 0.6); ctx.stroke();
    }
  }
  // A coloured background. The small picture is painted once and then stretched.
  const painted = new WeakMap();
  function backdrop({ now, n, vals, to, cols }) {
    const list = cols ? cols.map(c => colours[c]) : [now.col, colours[to]], key = list.flat().map(Math.round).join(); let e = painted.get(vals);
    if (!e || e.key !== key) {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; const d = g.createImageData(n, n);
      vals.forEach((v, i) => { const k = cols ? v % cols.length : +(v > 0.5); d.data.set([...list[k], cols ? 46 : 12 + 88 * Math.min(1, Math.abs(2 * v - 1))], i * 4); }); g.putImageData(d, 0, 0); e = { key, c }; painted.set(vals, e);
    }
    const p = proj(now.pts[0]), q = proj(now.pts[1]); ctx.globalAlpha = Math.min(1, now.alpha); ctx.drawImage(e.c, p.x, p.y, q.x - p.x, q.y - p.y); ctx.globalAlpha = 1;
  }
  // A picture made of pixels. Seen from straight above it is stretched from a small canvas, in 3D every pixel is painted as its own shape.
  function paint(it) {
    const { now, rows, cols, vals, signed, heat, to } = it, tint = v => {
      if (v === null) return [0, 0, 0, 0]; if (heat) return [...now.col, 0.88 * Math.max(0, Math.min(1, v))]; if (signed) return [...(v < 0 ? now.col : colours[to]), Math.min(1, Math.abs(v))];
      const c = Array.isArray(v) ? v : [v, v, v]; return [...c.map(x => 255 * Math.max(0, Math.min(1, x))), 1]; };
    const [a, b, c] = now.pts, p = proj(a);
    if (cam.pitch > 1.565) {
      const key = heat || signed ? [...now.col, ...colours[to]].map(Math.round).join() : ''; let e = painted.get(vals);
      if (!e || e.key !== key) { const k = document.createElement('canvas'), g = k.getContext('2d'); k.width = cols; k.height = rows; const d = g.createImageData(cols, rows); vals.forEach((v, i) => { const [x, y, z, q] = tint(v); d.data.set([x, y, z, q * 255], i * 4); }); g.putImageData(d, 0, 0); e = { key, c: k }; painted.set(vals, e); }
      const q = proj(b), r = proj(c); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, now.alpha); ctx.drawImage(e.c, p.x, p.y, q.x - p.x, r.y - p.y); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
    } else {
      const P = []; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) P.push(proj(a.map((v, k) => v + (b[k] - v) * j / cols + (c[k] - v) * i / rows)));
      ctx.lineWidth = 0.6; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const [x, y, z, q] = tint(vals[i * cols + j]); if (!q) continue; const m = i * (cols + 1) + j; ctx.beginPath(); [m, m + 1, m + cols + 2, m + cols + 1].forEach((n, k) => (k ? ctx.lineTo(P[n].x, P[n].y) : ctx.moveTo(P[n].x, P[n].y))); ctx.closePath(); ctx.fillStyle = rgba([x, y, z], q * now.alpha); ctx.fill(); if (q * now.alpha > 0.99) { ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); } }
    }
    if (it.edge !== false) line([a, b, V.add(b, V.sub(c, a)), c, a], rgba(colours.soft, 0.8 * now.alpha), 1.2);
  }
  function draw() {
    if (!W || !view) return;
    S = Math.min(W * 0.47, H * 0.44) / view.r; ctx.clearRect(0, 0, W, H); ctx.lineCap = ctx.lineJoin = 'round';
    const flat = Math.max(0, (cam.pitch - 1.2) / (Math.PI / 2 - 1.2)), [cx, cy] = view.c.map(Math.round);
    const G = Math.ceil(flat > 0.5 ? Math.max(W, H) / 2 / S + 1 : view.r * 1.15);
    if (flat > 0.98) for (const it of items.values()) if (it.type === 'field' && it.now.alpha > 0.01) backdrop(it);
    if (!bare) { const sheet = []; for (let i = -G; i <= G; i++) sheet.push([[cx + i, cy - G, 0], [cx + i, cy + G, 0]], [[cx - G, cy + i, 0], [cx + G, cy + i, 0]]); lines(sheet, rgba(colours.soft, 0.2), 1); }
    if (lattice?.alpha > 0.01) {
      const [a, b] = lattice.now, shortest = Math.max(0.35, Math.min(V.len(a), V.len(b)) * Math.abs(V.det2(V.unit(a), V.unit(b)))), N = Math.min(40, Math.ceil(G * 1.5 / shortest) + 1);
      const net = []; for (let i = -N; i <= N; i++) for (const [m, n] of [[a, b], [b, a]]) net.push([V.add(V.scale(i, m), V.scale(-N, n)), V.add(V.scale(i, m), V.scale(N, n))]); lines(net, rgba(colours.v, 0.34 * lattice.alpha), 1.2);
    }
    const boxes = [], R = flat > 0.5 ? G + 5 : view.r * 1.15;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '500 13px "Hanken Grotesk",sans-serif';
    if (!bare) [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => {
      if (i === 2 && flat > 0.98) return;
      line([V.scale(flat > 0.5 ? -R : i < 2 ? -R * 0.6 : 0, e), V.scale(R, e)], rgba(colours.soft, i === 2 ? 0.8 * (1 - flat) : 0.75), 1.3);
      if (names[i]) { const p = proj(V.scale(flat > 0.5 ? view.r * (i ? 1 : 1.1) : R * 1.04, e)), w = ctx.measureText(names[i]).width / 2 + 4, x = Math.max(w, Math.min(W - w, p.x)); ctx.fillStyle = rgba(colours.soft); ctx.fillText(names[i], x, p.y - 10); boxes.push([x - w, p.y - 20, x + w, p.y]); }
    });
    if (flat > 0.9 && !bare) { // number the axes in the flat view
      ctx.fillStyle = rgba(colours.soft, (flat - 0.9) * 10); ctx.font = '12px "Hanken Grotesk",sans-serif';
      const every = S < 26 ? 2 : 1;
      for (let i = -G; i <= G; i++) { const x = cx + i, y = cy + i, p = proj([x, 0, 0]), q = proj([0, y, 0]); if (x && x % every === 0) ctx.fillText(n2(x), p.x, p.y + 12); if (y && y % every === 0) ctx.fillText(n2(y), q.x - 12, q.y); }
    }
    const all = [...items.values()].filter(i => i.now.alpha > 0.01), of = t => all.filter(i => i.type === t);
    for (const it of of('mesh')) mesh(it);
    for (const it of of('pixels').map(i => [proj(V.mix(i.now.pts[1], i.now.pts[2], 0.5)).z, i]).sort((a, b) => a[0] - b[0])) paint(it[1]); // the nearest picture last. If they lie flat, the order of the list counts
    for (const { now, edge } of of('poly')) { trace(now.pts); ctx.closePath(); ctx.fillStyle = rgba(now.col, now.alpha * 0.2); ctx.fill(); if (edge !== false) { ctx.strokeStyle = rgba(now.col, now.alpha * 0.75); ctx.lineWidth = 1.5; ctx.stroke(); } }
    if (flat < 0.95) for (const { now } of of('arrow')) line(now.pts.map(p => [p[0], p[1], 0]), rgba(colours.ink, 0.11 * now.alpha * (1 - flat)), now.w * 1.2);
    for (const { now } of of('segs')) lines(now.pts.flatMap((p, i, all) => (i % 2 ? [[all[i - 1], p]] : [])), rgba(now.col, now.alpha), now.w);
    for (const { now, dash } of of('path')) line(now.pts, rgba(now.col, now.alpha), now.w, dash);
    for (const { now, size, hollow, mix, to } of of('dots')) now.pts.forEach((p, i) => { const q = proj(p), c = rgba(mix ? V.mix(now.col, colours[to], mix[i]) : now.col, now.alpha); ctx.beginPath(); ctx.arc(q.x, q.y, ((Array.isArray(size) ? size[i] : size) || 5) * q.f, 0, 7); if (hollow) { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } });
    for (const { now } of of('arrow').sort((m, n) => proj(V.mix(...m.now.pts, 0.5)).z - proj(V.mix(...n.now.pts, 0.5)).z)) {
      const p = proj(now.pts[0]), q = proj(now.pts[1]), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy), w = now.w * q.f;
      if (L < 2) { ctx.beginPath(); ctx.arc(q.x, q.y, w, 0, 7); ctx.fillStyle = rgba(now.col, now.alpha); ctx.fill(); continue; }
      const h = Math.min(L * 0.6, 7 + w * 2), ux = dx / L, uy = dy / L, bx = q.x - ux * h, by = q.y - uy * h, r = h * 0.44, c = rgba(now.col, now.alpha), lit = rgba(V.mix(now.col, [255, 255, 255], 0.3), now.alpha);
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(bx, by); ctx.stroke();
      for (const [k, side] of [[c, -1], [lit, 1]]) { ctx.fillStyle = k; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(bx + uy * r * side, by - ux * r * side); ctx.lineTo(bx, by); ctx.fill(); }
    }
    for (const it of all) if (it.grab) { const q = proj(it.now.pts.at(-1)); ctx.beginPath(); ctx.arc(q.x, q.y, 13, 0, 7); ctx.strokeStyle = rgba(it.now.col, 0.75 * Math.min(1, it.now.alpha)); ctx.lineWidth = 2; ctx.stroke(); }
    for (const { now, text, size, align } of of('text')) { const q = proj(now.pts[0]); ctx.font = `500 ${size || 13}px "Hanken Grotesk",sans-serif`; ctx.textAlign = align || 'center'; ctx.fillStyle = rgba(now.col, now.alpha); ctx.fillText(text, q.x, q.y); }
    ctx.textAlign = 'center'; ctx.font = '600 15px "Hanken Grotesk",sans-serif';
    const told = all.filter(i => i.label && i.goal.alpha).map(it => { const P = it.now.pts, mid = it.at === 'mid'; return { it, mid, p: proj(mid ? V.mix(P[0], P.at(-1), 0.5) : P.at(-1)), s: proj(P[0]) }; }).sort((a, b) => a.p.y - b.p.y);
    for (const { it, p, s, mid } of told) {
      const w = ctx.measureText(it.label).width / 2 + 7, up = mid || p.y <= s.y ? -1 : 1, x = Math.max(w + 4, Math.min(W - w - 4, p.x + (mid ? 0 : (p.x >= s.x ? 1 : -1) * w * 0.7))); let y = p.y + up * (it.grab ? 24 : 18);
      for (let n = 0; n < 24 && boxes.some(b => x - w < b[2] && x + w > b[0] && y - 11 < b[3] && y + 11 > b[1]); n++) y += up * 6;
      y = Math.max(14, Math.min(H - 58, y)); boxes.push([x - w, y - 11, x + w, y + 11]);
      ctx.globalAlpha = Math.min(1, it.now.alpha / it.goal.alpha); ctx.fillStyle = rgba(colours.card, 0.88); ctx.beginPath(); ctx.roundRect(x - w, y - 12, w * 2, 24, 8); ctx.fill();
      ctx.fillStyle = rgba(colours[it.col || 'ink']); ctx.fillText(it.label, x, y + 1); ctx.globalAlpha = 1;
    }
  }
  const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const tipAt = ([x, y]) => { let best = null, d = 28; if (view) for (const i of items.values()) if (i.grab && i.goal.alpha) { const q = proj(i.now.pts.at(-1)), e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; best = i; } } return best; };
  canvas.addEventListener('pointerdown', e => { const p = at(e), tip = tipAt(p); grip = tip ? { p, key: tip.grab, v: tip.goal.pts.at(-1).slice(), f: proj(tip.now.pts.at(-1)).f } : mode === '3d' ? { p, cam: { ...goalCam } } : null; if (grip) canvas.setPointerCapture(e.pointerId); });
  // A touch that starts on a tip must move the tip and not scroll the page.
  canvas.addEventListener('touchstart', e => { if (tipAt(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointermove', e => {
    const p = at(e); if (!grip) { canvas.style.cursor = tipAt(p) ? 'move' : mode === '3d' ? 'grab' : 'default'; return; }
    const dx = p[0] - grip.p[0], dy = p[1] - grip.p[1];
    if (grip.cam) { goalCam = { yaw: grip.cam.yaw - dx * 0.008, pitch: Math.max(0.05, Math.min(1.4, grip.cam.pitch + dy * 0.006)) }; wake(); return; }
    // Move the tip in the plane that faces the viewer.
    const s = S * grip.f, X = dx / s, Y = -dy / s, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), z1 = -Y * Math.sin(cam.pitch);
    onDrag(grip.key, [X * cy + z1 * sy, X * sy - z1 * cy, mode === '2d' ? 0 : Y * Math.cos(cam.pitch)].map((d, i) => grip.v[i] + d));
  });
  for (const e of ['pointerup', 'pointercancel']) canvas.addEventListener(e, () => { grip = null; });
  const sizeWatch = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); });
  sizeWatch.observe(canvas); readColours(); document.fonts?.ready.then(draw);
  return { set, readColours, reset() { if (mode === '3d') goalCam = { ...HOME }; wake(); }, tip: key => { const i = [...items.values()].find(i => i.grab === key); return i && proj(i.now.pts.at(-1)); }, busy: () => !!frame };
}
