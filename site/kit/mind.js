// Tools for the chapter on minds: how strong things feel, noticing, mixing clues, memory, concepts, choices and guessing what others think.
const Mind = {
  // How strong something feels. steps counts just noticeable steps of size k from `from` up to x. power is the feeling as a power of the strength.
  steps: (x, k, from = 1) => Math.log(x / from) / Math.log(1 + k),
  power: (x, b) => x ** b,

  // Skill and caution of someone who says yes or no, from the share of hits H and of false alarms F.
  place: p => Stat.zOf(Math.max(0.0005, Math.min(0.9995, +p.toFixed(6)))),
  skill(H, F) { const h = Mind.place(H), f = Mind.place(F); return { d: h - f, c: -(h + f) / 2 }; },
};
// Words inside the picture, larger than the marks of an axis.
const word = (id, x, y, text, col = 'ink', more) => tag(id, x, y, text, { col, size: 16, ...more });
if (typeof module !== 'undefined') module.exports = { Mind };
