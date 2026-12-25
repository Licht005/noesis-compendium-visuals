// The Chapters menu. Every page has a <button id="chapters"> in its header and loads this file.
// When a chapter is ready, give it a url (from the site folder) and a note. Nothing else needs to change.
// If only one lesson of a chapter is ready, use part: [name, url] instead.
const CHAPTERS = [
  { name: 'Vectors', url: 'chapter-01/', note: '5 lessons' },
  { name: 'Matrices', url: 'chapter-02/', note: '5 lessons' },
  { name: 'Calculus' },
  { name: 'Statistics' },
  { name: 'Probability' },
  { name: 'Machine learning', part: ['How attention works', './'] },
  { name: 'Computational linguistics' },
  { name: 'Computer vision' },
  { name: 'Signal processing' },
  { name: 'Audio and speech' },
  { name: 'Cognitive science' },
  { name: 'NeuroAI' },
  { name: 'Multimodal learning' },
  { name: 'Autonomous systems' },
  { name: 'Graph neural networks' },
  { name: 'Computing and OS' },
  { name: 'Data structures and algorithms' },
  { name: 'Production software engineering' },
  { name: 'CUDA and GPU programming' },
  { name: 'AI inference' },
  { name: 'ML systems design' },
  { name: 'AI in finance' },
  { name: 'Molecule design' },
  { name: 'BioAI' },
  { name: 'Quantum machine learning' },
  { name: 'Neuromorphic computing' },
];

if (typeof module !== 'undefined') module.exports = CHAPTERS;
if (typeof document !== 'undefined') {
  const site = new URL('../', document.currentScript.src), open = document.getElementById('chapters');
  const path = u => u.pathname.replace(/index\.html$/, ''), here = u => path(u) === path(location);
  const link = (name, note, to) => {
    const u = new URL(to, site), now = here(u);
    return `<a href="${u.href}"${now ? ' aria-current="page"' : ''}><b>${name}</b><span>${now ? 'You are here' : note}</span></a>`;
  };
  const row = c => {
    if (c.url) return `<li class="ready">${link(c.name, c.note, c.url)}</li>`;
    if (c.part) return `<li><p>${c.name}<span>Partly ready</span></p>${link(c.part[0], 'Ready', c.part[1])}</li>`;
    return `<li><p>${c.name}<span>Not ready yet</span></p></li>`;
  };
  // The note on why the topic matters is open on wide screens and one folded line on phones.
  const why = document.getElementById('why'); if (why && matchMedia('(max-width:700px)').matches) why.open = false;
  const box = document.createElement('dialog');
  box.id = 'chapterList'; box.setAttribute('aria-labelledby', 'chapterTitle');
  box.innerHTML = `<div><h2 id="chapterTitle">Chapters</h2><button class="quiet">Close</button></div><ol>${CHAPTERS.map(row).join('')}</ol>`;
  document.body.append(box);
  open.setAttribute('aria-haspopup', 'dialog');
  open.onclick = () => box.showModal();
  box.querySelector('button').onclick = () => box.close();
  box.onclick = e => {
    if (e.target === box) box.close(); // the dimmed area around the list
    const a = e.target.closest('a');
    if (a?.getAttribute('aria-current')) { e.preventDefault(); box.close(); }
  };
}
