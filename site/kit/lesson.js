// Runs a chapter: lesson tabs, the step panel, controls, the scene, the lab, the builder and the code.
// A lesson file calls Kit.add({...}). See chapter-01/lessons/1-vector-spaces.js for a commented example.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
// Short names for the things a scene is made of.
const arrow = (id, a, b, col, label, more) => ({ id, type: 'arrow', pts: [a, b], col, label, ...more });
const path = (id, pts, col, more) => ({ id, type: 'path', pts, col, ...more });
const area = (id, pts, col, more) => ({ id, type: 'poly', pts, col, ...more });
const dots = (id, pts, col, more) => ({ id, type: 'dots', pts, col, ...more });
const segs = (id, pts, col, more) => ({ id, type: 'segs', pts, col, ...more });
const O = [0, 0, 0];
const Kit = (() => {
  const lessons = [], states = {}, copy = o => JSON.parse(JSON.stringify(o));
  let L, s, space, sheets, timer = 0, raf = 0, repaint = null, playing = false, played = false, aided = null, slow = 0, saving = 0, chapter = '';
  const KEY = 'noesis:' + (typeof location === 'undefined' ? '' : location.pathname);
  const step = () => L.steps[s.step], say = t => (typeof t === 'function' ? t(s) : t || '');
  const snap = x => Math.round(x * (step().fine || 2)) / (step().fine || 2), limit = () => step().limit || 6; // how far numbers may be dragged or typed. A step with fine: 10 lets tips move in tenths instead of halves

  // aided holds the learner's own numbers while "Show me" is on. Leaving the step brings them back, so an answer that was shown never counts as solved.
  const unaid = () => { if (aided) Object.assign(s, aided); aided = null; };
  function go(change) { if ('step' in change) { unaid(); if (change.step !== s.step) played = false; } aided = null; Object.assign(s, change); render(); save(); }
  function help() { stop(); if (aided) { unaid(); render(); return; } aided = copy(Object.fromEntries(Object.keys(L.state).map(k => [k, s[k]]))); Object.assign(s, copy(step().try.show)); render(); }
  // Progress stays in this browser, so a reload does not lose it. Storage can be full or switched off.
  const all = () => ({ id: L.id, states, blocks: Blocks.saved() });
  const store = () => { clearTimeout(saving); saving = 0; if (!aided) try { localStorage.setItem(KEY, JSON.stringify(all())); } catch {} };
  function save() { clearTimeout(saving); saving = setTimeout(store, 400); }
  const alike = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => alike(x, b[i])) : Number.isFinite(b)); // same shape, all numbers
  // Take over a saved value only if it still fits the lesson as it is written today.
  function fits(l, key, x) {
    const now = l.state[key];
    if (key === 'step') return Number.isInteger(x) && x >= 0 && x < l.steps.length;
    if (key === 'done') return !!x && typeof x === 'object';
    if (Array.isArray(now)) return alike(now, x);
    if (typeof now === 'string') return l.steps.some(p => p.controls?.some(c => c.key === key && c.options?.some(o => o[0] === x)));
    return typeof now === 'number' && Number.isFinite(x);
  }
  function render() {
    const p = step();
    if (p.try && !playing && !aided && p.try.ok(s)) s.done[s.step] = true;
    const look = { ...p, ...p.view?.(s) }, flat = p.mode === 'grid', items = flat ? [] : p.draw(s);
    $('space').hidden = flat; sheets?.set(flat ? p.table(s) : null);
    if (!flat) space.set(items, { mode: p.mode, r: look.r, c: look.c, names: look.names || (p.mode === '3d' ? ['x', 'y', 'z'] : []), lattice: p.lattice?.(s), cam: p.cam, bare: look.bare }); // a step with two pictures says in view(s) how to look at each
    $('stepTitle').textContent = say(p.title); $('stepText').innerHTML = say(p.text); $('worked').innerHTML = say(p.worked);
    $('stepNo').innerHTML = `Step ${s.step + 1} of ${L.steps.length}: ${p.name}${p.extra ? ' <span>Extra, fine to skip</span>' : ''}`;
    fill($('more').lastElementChild, say(p.more)); $('more').hidden = !p.more;
    $('rows').innerHTML = (p.rows?.(s) || []).map(([label, value, bar]) => {
      if (!bar) return `<div class="row pair"><span>${label}</span><span class="n">${typeof value === 'number' ? n2(value) : value}</span></div>`;
      const both = bar.both, size = Math.min(1, Math.abs(value) / bar.max) * (both ? 50 : 100), left = both ? (value < 0 ? 50 - size : 50) : 0;
      return `<div class="row"><span>${label}</span><span class="bar"><b style="left:${left}%;width:${size}%;background:var(--${bar.col || 'k'})"></b></span><span class="n">${n2(value)}</span></div>`;
    }).join('');
    $('try').hidden = !p.try; $('try').classList.toggle('won', !!s.done[s.step]);
    if (p.try) fill($('try'), `<b aria-hidden="true"></b><span>${aided ? `<strong>One answer.</strong> ${p.try.won || ''}` : s.done[s.step] ? `<strong>Done.</strong> ${p.try.won || ''}` : `<strong>Try it:</strong> ${p.try.say}`}${s.done[s.step] && !aided ? '' : ` <button class="link">${aided ? 'Back to my numbers' : 'Show me'}</button>`}</span>`);
    // The strongest button is what to do next: watch the step move, then go on.
    const ready = (!p.sweep || played) && (!p.try || !!s.done[s.step] || !!aided);
    $('play').hidden = !p.sweep; $('play').className = ready ? 'quiet' : 'solid'; $('next').className = ready ? 'solid' : 'quiet';
    if (!playing) $('play').textContent = played ? 'Play again' : 'Play';
    $('prev').disabled = !s.step; $('next').textContent = s.step === L.steps.length - 1 ? 'Experiment' : 'Next';
    [...$('steps').children].forEach((b, i) => { b.classList.toggle('done', i <= s.step); b.setAttribute('aria-pressed', i === s.step); });
    const eq = typeof L.eq === 'function' ? L.eq(s) : L.eq || L.steps.map((p, i) => [i, p.name]); $('eq').classList.toggle('names', !L.eq);
    const html = eq.map(e => (Array.isArray(e) ? `<button data-s="${e[0]}" aria-pressed="${e[0] === s.step}" title="${L.steps[e[0]].name}">${e[1]}</button>` : `<span>${e}</span>`)).join('');
    if ($('eq').innerHTML !== html) { const had = $('eq').contains(document.activeElement); $('eq').innerHTML = html; if (had) $('eq').querySelector('[aria-pressed=true]')?.focus(); }
    controls(p);
    const tips = items.filter(i => i.grab);
    $('hint').textContent = p.hint ? say(p.hint) : flat ? (p.tap ? 'Click a number.' : '') : p.mode !== '3d' ? (tips.length ? 'Drag a circled tip.' : '') : tips.length ? 'Drag a circled tip, or drag to turn.' : 'Drag to turn.';
    clearTimeout(slow); slow = setTimeout(rest, 100);
  }
  // The code and the blocks are further down the page, so they can wait until the picture stands still.
  function rest() { $('src').textContent = L.code(s); Blocks.refresh(); }
  const fill = (e, html) => { if (e.dataset.was !== html) { e.dataset.was = html; e.innerHTML = html; } };
  // Controls are only rebuilt when the step changes, so a slider keeps its grip while it moves.
  let shown = '';
  function controls(p) {
    const key = L.id + s.step, list = p.controls || [], nums = p.nums || [];
    if (key !== shown) {
      shown = key; $('more').open = false;
      $('controls').innerHTML = list.map((c, i) => c.type === 'choice' ? `<div class="pick" role="group" aria-label="${c.label}"><span>${c.label}</span><div>${c.options.map(([v, t]) => `<button data-i="${i}" data-v="${v}">${t}</button>`).join('')}</div></div>`
        : c.type === 'button' ? `<button class="solo" data-i="${i}">${c.label}</button>` : `<div class="dial"><span>${c.label} <output></output></span><div><button data-i="${i}" data-by="-1" aria-label="${c.label}, less">−</button><input type="range" data-i="${i}" min="${c.min}" max="${c.max}" step="${c.step || 0.1}" aria-label="${c.label}"><button data-i="${i}" data-by="1" aria-label="${c.label}, more">+</button></div></div>`).join('');
      const cell = (k, n, say) => `<input type="number" step="0.5" min="-${limit()}" max="${limit()}" data-k="${k}" data-n="${n}" aria-label="${L.names?.[k] || k}, ${say}">`;
      $('nums').innerHTML = nums.map(k => `<fieldset><legend>${L.names?.[k] || k}</legend>${Array.isArray(s[k][0])
        ? `<div class="matrixin" style="grid-template-columns:repeat(${s[k][0].length},auto)">${s[k].map((r, i) => r.map((_, j) => cell(k, i + '.' + j, `row ${i + 1}, column ${j + 1}`)).join('')).join('')}</div>`
        : s[k].map((_, i) => cell(k, i, `number ${i + 1}`)).join('')}</fieldset>`).join('');
    }
    list.forEach((c, i) => {
      if (c.type === 'choice') $('controls').querySelectorAll(`button[data-i="${i}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(c.now ? c.now(s) : s[c.key])));
      else if (c.type !== 'button') { const e = $('controls').querySelector(`input[data-i="${i}"]`); const x = c.show ? c.show(s[c.key]) : n2(s[c.key]); e.value = s[c.key]; e.setAttribute('aria-valuetext', x); e.closest('.dial').querySelector('output').textContent = x; }
    });
    $('nums').querySelectorAll('input').forEach(e => { if (e !== document.activeElement) e.value = +held(e).toFixed(2); });
  }
  // A number box holds one entry of a vector ("1") or of a matrix ("0.1", row and column).
  const held = e => e.dataset.n.split('.').reduce((x, i) => x[i], s[e.dataset.k]);
  // The - and + buttons beside a slider. Fine sliders move in tenths, so that a few clicks get somewhere.
  function nudge(c, by) { put(c, s[c.key] + by * ((c.step || 0.1) < 0.05 ? 0.1 : c.step || 0.1)); }
  const put = (c, x) => { const size = c.step || 0.1; go({ [c.key]: +Math.max(c.min, Math.min(c.max, Math.round(x / size) * size)).toFixed(4) }); };
  function stop() { clearTimeout(timer); cancelAnimationFrame(raf); playing = false; $('play').textContent = played ? 'Play again' : 'Play'; }
  // Play runs the motion of this step once and stops there, so there is time to read before going on. A sweep with whole: true keeps to whole numbers, with whole: 10 to multiples of ten.
  function play() {
    unaid(); playing = true; $('play').textContent = 'Stop';
    const p = step(), { key, path: way, ms = 3600, whole } = p.sweep, t0 = performance.now(), set = x => go({ [key]: whole ? Math.round(x / whole) * whole : +x.toFixed(3) }), end = () => { played = true; stop(); render(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { // show the main positions one by one instead of moving
      const far = way.at(-1) - way[0], count = Math.min(8, Math.abs(far / whole)), stops = whole && way.length === 2 ? Array.from({ length: count + 1 }, (_, i) => way[0] + far * i / count) : way; let i = 0;
      const next = () => { set(stops[i++]); timer = setTimeout(i < stops.length ? next : end, 1200); }; return next();
    }
    const tick = t => {
      const f = Math.max(0, Math.min(1, (t - t0) / ms)) * (way.length - 1), i = Math.min(way.length - 2, Math.floor(f)), u = f - i;
      set(way[i] + (way[i + 1] - way[i]) * u * u * (3 - 2 * u)); if (f < way.length - 1) raf = requestAnimationFrame(tick); else end();
    };
    raf = requestAnimationFrame(tick);
  }
  // The chapter after this one, if it is ready. The list is in chapters.js.
  const nextChapter = () => { const i = CHAPTERS.findIndex(c => c.url && location.pathname.includes('/' + c.url)); return i >= 0 && CHAPTERS[i + 1]?.url ? CHAPTERS[i + 1] : null; };
  function open(id) {
    stop(); if (L) unaid(); played = false; L = lessons.find(l => l.id === id) || lessons[0]; s = states[L.id]; shown = '';
    const i = lessons.indexOf(L), next = lessons[i + 1], onward = next ? null : nextChapter();
    $('title').textContent = L.title; $('intro').textContent = L.intro || ''; document.title = `${L.title} | ${chapter}`;
    document.querySelectorAll('#tabs a').forEach(a => { if (a.hash === '#' + L.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('steps').style.gridTemplateColumns = `repeat(${L.steps.length},1fr)`;
    $('steps').innerHTML = L.steps.map((p, i) => `<button data-s="${i}" aria-label="Step ${i + 1}: ${p.name}" title="${p.name}"></button>`).join('');
    $('lab').innerHTML = `<div class="wrap">${L.lab.html}</div>`; repaint = L.lab.mount($('lab'), s) || null;
    $('about').innerHTML = L.about;
    $('onward').innerHTML = next ? `<a class="next" href="#${next.id}"><span>Next lesson</span>${next.title}</a>` : onward ? `<a class="next" href="../${onward.url}"><span>Next chapter</span>${onward.name}</a>` : `<a class="next" href="#${lessons[0].id}"><span>End of the chapter</span>Back to ${lessons[0].title.toLowerCase()}</a>`;
    Blocks.open(L); render(); rest();
  }
  function start(saved) {
    if (!saved) try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
    chapter = document.title;
    // Parts of the panel that every chapter page shares.
    $('stepTitle').insertAdjacentHTML('beforebegin', '<p id="stepNo"></p>'); $('worked').insertAdjacentHTML('afterend', '<details id="more"><summary>More about this</summary><div></div></details>'); $('title').insertAdjacentHTML('afterend', '<p id="intro"></p>');
    for (const l of lessons) { states[l.id] = { step: 0, done: {}, ...copy(l.state) }; for (const [k, x] of Object.entries(saved?.states?.[l.id] || {})) if (fits(l, k, x)) states[l.id][k] = x; }
    $('tabs').innerHTML = lessons.map(l => `<a href="#${l.id}">${l.tab}</a>`).join('');
    // A tip is grabbed by the name of its vector, or by "A.0" for the first column of the matrix A.
    // For a plain list of numbers, "y.2" is the height of its third point.
    // If the name belongs to a slider, dragging moves the slider: to the x of the point, or to drag(point) if the slider has that.
    space = Space($('space'), { onDrag(key, p) {
      stop(); const own = step().drag?.(s, key, p); if (own) return go(own); // for tips whose place in the picture is not their value
      const [k, col] = key.split('.'), c = step().controls?.find(c => c.key === k); if (c) return put(c, c.drag ? c.drag(p) : p[0]);
      const v = p.slice(0, s[k].length).map(x => Math.max(-limit(), Math.min(limit(), snap(x))));
      go(col === undefined ? L.grab?.(s, key, v) || { [k]: v } : { [k]: s[k].map((r, i) => (Array.isArray(r) ? r.map((x, j) => (j === +col ? v[i] : x)) : i === +col ? v[1] : r)) });
    } });
    if (typeof Table !== 'undefined') sheets = Table($('space'), { onTap(cell) { stop(); go(step().tap(s, cell) || {}); } });
    for (const id of ['eq', 'steps']) $(id).onclick = e => { const b = e.target.closest('[data-s]'); if (b) { stop(); go({ step: +b.dataset.s }); } };
    $('prev').onclick = () => { stop(); go({ step: s.step - 1 }); }; $('next').onclick = () => { stop(); if (s.step < L.steps.length - 1) go({ step: s.step + 1 }); else $('lab').scrollIntoView(); };
    $('play').onclick = () => { if (playing) { played = true; stop(); render(); } else play(); };
    $('try').onclick = e => { if (e.target.closest('button')) help(); };
    $('reset').onclick = () => { stop(); space.reset(); const { step, done } = s; go({ ...copy(L.state), step, done }); };
    $('controls').oninput = e => { stop(); go({ [step().controls[e.target.dataset.i].key]: +e.target.value }); };
    $('controls').onclick = e => { const b = e.target.closest('button'); if (!b) return; stop(); const c = step().controls[b.dataset.i]; if (b.dataset.by) return nudge(c, +b.dataset.by); const d = c.run ? c.run(s, b.dataset.v) : { [c.key]: b.dataset.v }; if (d) go(d); }; // a button that only does something, such as playing a sound, gives null
    $('nums').oninput = e => { stop(); const { k, n } = e.target.dataset, v = copy(s[k]), at = n.split('.'), x = parseFloat(e.target.value); if (!Number.isFinite(x)) return; (at.length > 1 ? v[at[0]] : v)[at.at(-1)] = Math.max(-limit(), Math.min(limit(), x)); go({ [k]: v }); };
    $('nums').addEventListener('focusout', e => { if (s[e.target.dataset.k]) e.target.value = +held(e.target).toFixed(2); }); // tidy up what was typed
    $('copy').onclick = async () => { try { await navigator.clipboard.writeText(L.code(s)); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('src')); $('copy').textContent = 'Selected, now press copy'; } setTimeout(() => { $('copy').textContent = 'Copy code'; }, 2000); };
    const root = document.documentElement, name = () => { const t = `Switch to the ${root.dataset.look ? 'gold' : 'paper'} theme`; $('look').title = t; $('look').setAttribute('aria-label', t); };
    $('look').onclick = () => { if (root.dataset.look) delete root.dataset.look; else root.dataset.look = 'paper'; try { localStorage.setItem('look', root.dataset.look || 'gold'); } catch {} name(); }; name();
    const recolour = () => { space.readColours(); render(); repaint?.(); };
    const themeWatch = new MutationObserver(recolour); themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-look'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
    addEventListener('resize', () => repaint?.());
    document.fonts?.ready.then(() => repaint?.()); // text on a canvas waits for the fonts
    addEventListener('pagehide', () => { if (saving) store(); }); // a change made just before leaving counts too
    addEventListener('hashchange', () => { open(location.hash.slice(1)); scrollTo({ top: 0, behavior: 'instant' }); save(); });
    Blocks.init(saved?.blocks); open(location.hash.slice(1) || saved?.id);
    window.claude?.hot?.snapshot?.(all);
  }
  return { add: l => lessons.push(l), start, go, lessons, copy, state: () => s, lesson: () => L, save, space: () => space, open };
})();
if (typeof module !== 'undefined') module.exports = { Kit, arrow, path, area, dots, segs, O };
