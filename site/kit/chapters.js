// The one list of chapters. The Chapters menu on every page and the home page are both built from it.
// Every page has a <button id="chapters"> in its header and loads this file.
// When a chapter is ready, give it a url (from the site folder), a note and its lessons, each as [id, title].
// Nothing else needs to change. If only one lesson of a chapter is ready, use part: [name, url] instead. With both, part is one more page that belongs to the chapter.
const CHAPTERS = [
  { name: 'Vectors', about: 'Arrows, lengths, distances, products and basis', url: 'chapter-01/', note: '5 lessons',
    lessons: [['vector-spaces', 'Vector spaces'], ['vector-properties', 'Vector properties'], ['norms-and-metrics', 'Norms and metrics'], ['products', 'Vector products'], ['basis-and-duality', 'Basis and duality']] },
  { name: 'Matrices', about: 'Grids of numbers that stretch, turn and take space apart', url: 'chapter-02/', note: '5 lessons',
    lessons: [['matrix-properties', 'Matrix properties'], ['matrix-types', 'Matrix types'], ['operations', 'Matrix operations'], ['linear-transformations', 'Linear transformations'], ['decompositions', 'Matrix decompositions']] },
  { name: 'Calculus', about: 'Slopes, areas and rolling downhill to train a model', url: 'chapter-03/', note: '5 lessons',
    lessons: [['differential-calculus', 'Differential calculus'], ['integral-calculus', 'Integral calculus'], ['multivariate-calculus', 'Multivariate calculus'], ['function-approximation', 'Function approximation'], ['optimisation', 'Optimisation']] },
  { name: 'Statistics', about: 'Samples, luck, and how sure you can be', url: 'chapter-04/', note: '5 lessons',
    lessons: [['fundamentals', 'Fundamentals of statistics'], ['measures', 'Statistical measures'], ['sampling', 'Sampling'], ['hypothesis-testing', 'Hypothesis testing'], ['inference', 'Statistical inference']] },
  { name: 'Probability', about: 'Counting, distributions, Bayes and bits', url: 'chapter-05/', note: '5 lessons',
    lessons: [['counting', 'Counting'], ['probability-concepts', 'Probability concepts'], ['distributions', 'Probability distributions'], ['bayesian', 'Bayesian methods and sequences'], ['information-theory', 'Information theory']] },
  { name: 'Machine learning', about: 'Classical methods, deep learning and reinforcement learning', url: 'chapter-06/', note: '5 lessons', part: ['How attention works', 'attention/'],
    lessons: [['classical', 'Classical machine learning'], ['gradient', 'Learning with gradients'], ['deep-learning', 'Deep learning'], ['reinforcement-learning', 'Reinforcement learning'], ['distributed', 'Training on many machines']] },
  { name: 'Computational linguistics', about: 'Language, transformers and language models', url: 'chapter-07/', note: '5 lessons',
    lessons: [['linguistics', 'How language works'], ['text', 'From text to numbers'], ['embeddings', 'Words as arrows'], ['transformers', 'Transformers for language'], ['generation', 'Writing text, fast and far']] },
  { name: 'Computer vision', about: 'Images, detection, segmentation and diffusion', url: 'chapter-08/', note: '5 lessons',
    lessons: [['images', 'What a picture is made of'], ['convnets', 'Networks that learn to see'], ['detection', 'Find it, and draw around it'], ['transformers', 'From attention to new pictures'], ['space', 'Moving pictures and the third dimension']] },
  { name: 'Signal processing', about: 'Sampling, convolution, Fourier and filters', url: 'chapter-09/', note: '5 lessons',
    lessons: [['signals', 'What a signal is made of'], ['systems', 'What a room does to a sound'], ['fourier', 'Every sound is a sum of waves'], ['time', 'Which note was played when'], ['filters', 'Keep the sound, lose the noise']] },
  { name: 'Audio and speech', about: 'Recognising, making and separating sound', url: 'chapter-10/', note: '5 lessons',
    lessons: [['voice', 'What a computer hears in a voice'], ['text', 'From sound to text'], ['speak', 'From text to a voice'], ['who', 'Who is speaking, and what is playing'], ['apart', 'Pull mixed sounds apart']] },
  { name: 'Cognitive science', about: 'Perception, memory and reasoning', url: 'chapter-11/', note: '5 lessons',
    lessons: [['mind', 'How do you measure a mind?'], ['see', 'Seeing is a very good guess'], ['memory', 'Why you forget, and why that is fine'], ['think', 'How minds sort and reason'], ['choose', 'How you choose, and how you read others']] },
  { name: 'NeuroAI', about: 'Neurons, neural codes and brain-machine interfaces', url: 'chapter-12/', note: '6 lessons',
    lessons: [['spikes', 'How a neuron talks'], ['brain', 'Maps inside the head'], ['read', 'Reading a brain'], ['learn', 'Learning without a teacher in the room'], ['ideas', 'What AI borrowed from the brain'], ['bci', 'Thoughts that move a cursor']] },
  { name: 'Multimodal learning', about: 'Models that join text, images and video', url: 'chapter-13/', note: '5 lessons',
    lessons: [['match', 'One map for words and pictures'], ['look', 'A model that looks and answers'], ['tiles', 'Pictures from a box of tiles'], ['make', 'Make one thing from another'], ['one', 'One model for everything']] },
  { name: 'Autonomous systems', about: 'Robots, self-driving cars and space robots', url: 'chapter-14/', note: '5 lessons',
    lessons: [['sense', 'Where am I, and what is around me?'], ['move', 'Learn to move'], ['words', 'Do what I say'], ['drive', 'Drive a car without a driver'], ['far', 'Far away, and together']] },
  { name: 'Graph neural networks', about: 'Learning on networks and 3D shapes', url: 'chapter-15/', note: '5 lessons',
    lessons: [['same', 'The same thing, turned around'], ['net', 'A world of dots and lines'], ['pass', 'Pass it on'], ['listen', 'Whom should I listen to?'], ['space', 'Nets with a place in space']] },
  { name: 'Computing and OS', about: 'How computers and operating systems work', url: 'chapter-16/', note: '6 lessons',
    lessons: [['logic', 'Rules that even a machine can follow'], ['chip', 'From a switch to a processor'], ['memory', 'Where do the numbers live?'], ['boss', 'The one who shares everything out'], ['together', 'Many hands, one pot'], ['speak', 'From your words to the chip']] },
  { name: 'Data structures and algorithms', about: 'Big O, trees, graphs, sorting and search' },
  { name: 'Production software engineering', about: 'Linux, Git, testing, Docker and monitoring' },
  { name: 'CUDA and GPU programming', about: 'C++, GPU hardware and CUDA' },
  { name: 'AI inference', about: 'Making models smaller, faster and cheaper to run' },
  { name: 'ML systems design', about: 'Cloud, distributed systems and worked designs' },
  { name: 'AI in finance', about: 'Markets, order books and forecasting' },
  { name: 'Molecule design', about: 'Molecules as graphs, 3D shapes and drug targets' },
  { name: 'BioAI', about: 'DNA models, protein folding and medical imaging' },
  { name: 'Quantum machine learning', about: 'Qubits, quantum circuits and their limits' },
  { name: 'Neuromorphic computing', about: 'Spiking networks, event cameras and brain-like chips' },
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
    if (c.url) return `<li class="ready">${link(c.name, c.note, c.url)}${c.part ? link(c.part[0], 'Part of this chapter', c.part[1]) : ''}</li>`;
    if (c.part) return `<li><p>${c.name}<span>Partly ready</span></p>${link(c.part[0], 'Ready', c.part[1])}</li>`;
    return `<li><p>${c.name}<span>Not ready yet</span></p></li>`;
  };
  // The note on why the topic matters is open on wide screens and one folded line on phones.
  const why = document.getElementById('why'); if (why && matchMedia('(max-width:700px)').matches) why.open = false;
  const box = document.createElement('dialog');
  box.id = 'chapterList'; box.setAttribute('aria-labelledby', 'chapterTitle');
  box.innerHTML = `<div><h2 id="chapterTitle">Chapters</h2><button class="quiet">Close</button></div><ol>${CHAPTERS.map(row).join('')}</ol>`;
  document.body.append(box);
  // A way back to the home page, at the start of the header.
  const home = document.createElement('a');
  home.id = 'home'; home.href = site.href; home.title = 'Home page'; home.setAttribute('aria-label', 'Home page');
  home.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  if (!here(site)) open.closest('header').prepend(home);
  open.setAttribute('aria-haspopup', 'dialog');
  open.onclick = () => box.showModal();
  box.querySelector('button').onclick = () => box.close();
  box.onclick = e => {
    if (e.target === box) box.close(); // the dimmed area around the list
    const a = e.target.closest('a');
    if (a?.getAttribute('aria-current')) { e.preventDefault(); box.close(); }
  };
}
