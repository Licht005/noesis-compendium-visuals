// Tools for the chapter on minds: how strong things feel, noticing, mixing clues, memory, concepts, choices and guessing what others think.
const Mind = {
  // How strong something feels. steps counts just noticeable steps of size k from `from` up to x. power is the feeling as a power of the strength.
  steps: (x, k, from = 1) => Math.log(x / from) / Math.log(1 + k),
  power: (x, b) => x ** b,
};
// Words inside the picture, larger than the marks of an axis.
const word = (id, x, y, text, col = 'ink', more) => tag(id, x, y, text, { col, size: 16, ...more });
if (typeof module !== 'undefined') module.exports = { Mind };
