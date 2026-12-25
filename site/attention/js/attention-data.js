// Everything that is specific to this concept: the toy model and the lesson text.
// The numbers are picked by hand so the behaviour is easy to see. They are not from a trained model.
const DATA = {
  axes: ['thing', 'pointing word', 'action or state'],
  words: {
    the: [0.1, 0.5, -0.4], cat: [1.6, 0.1, 0.2], sat: [0.2, -0.2, 1.5], because: [-0.6, -0.4, 0.3],
    it: [0.4, 1.6, 0.1], was: [-0.2, 0.3, 0.9], tired: [0.5, -0.5, 1.2],
    robot: [1.5, 0.2, 0.5], dropped: [0.1, -0.1, 1.6], cup: [1.6, 0, -0.2], slippery: [0.6, -0.4, 1.1],
    birds: [1.5, 0.1, 0.4], sing: [0.3, 0, 1.5], when: [-0.6, -0.2, 0.2], sun: [1.6, 0, -0.1], rises: [0, -0.2, 1.4],
  },
  sentences: [
    { text: 'The cat sat because it was tired', start: 4 },
    { text: 'The robot dropped the cup because it was slippery', start: 6,
      note: 'Try “it” here. A robot and a cup both look like things, so this head splits its attention and cannot tell which one is slippery.' },
    { text: 'Birds sing when the sun rises', start: 5,
      note: 'With the “Who does it?” head, “rises” looks hard at the birds as well as the sun. Nothing here tells the head about word order.' },
  ],
  // Rows are the three input features, columns the three query, key or value numbers.
  heads: [
    { name: 'What does it mean?',
      WQ: [[0.3, 0.2, 0.5], [1.5, 0.1, -0.5], [0.1, 0.6, 1.0]] },
    { name: 'Who does it?',
      WQ: [[0.2, 0.3, 0.9], [0.1, 1.0, 0.2], [1.5, 0.2, -0.4]] },
  ],
  WK: [[1.5, 0.3, -0.2], [-0.3, 0.9, 0.1], [0.1, 0.2, 1.1]],
  WV: [[0.4, 1.3, 0.3], [0.6, 0.2, -0.5], [1.0, -0.2, 0.9]],
  steps: [
    { name: 'Words', term: 'X', title: 'Every word is an arrow',
      text: 'A word starts as a list of numbers, and a list of numbers is an arrow in space. This toy model uses three numbers per word, so the picture shows the whole vector with nothing squashed.' },
    { name: 'Query and keys', term: 'QK', title: 'One word asks, every word answers',
      text: 'Weight matrices turn each word into a query (what it is looking for), a key (what it can be found by) and a value (what it hands over). Blue is the query from “{w}”. Orange arrows are the keys.' },
    { name: 'Score', term: 'S', title: 'How well does each key match?',
      text: 'The score is the dot product of the query and a key. In the picture it is how far the key reaches along the blue line, multiplied by the length of the query. Drag the blue tip and watch.' },
    { name: 'Scale', term: 'D', title: 'Calm the scores down',
      text: 'Divide every score by √dₖ, the square root of the key length. Here that is √3, about 1.73. The order stays the same but the gaps shrink, which keeps the next step from picking one winner too hard.' },
    { name: 'Softmax', term: 'W', title: 'Turn scores into shares',
      text: 'Softmax makes every score positive and makes the row add up to 100%. Thicker arrows now hold a bigger share of the attention from “{w}”.' },
    { name: 'Mix', term: 'V', title: 'Add up what each word hands over',
      text: 'Each word brings its value, shrunk to its share. Laid end to end, the pink arrows lead to the output: a new vector for “{w}” that carries some of the words it looked at.' },
  ],
};
DATA.tokens = s => DATA.sentences[s].text.split(' ');
DATA.embed = s => DATA.tokens(s).map(w => DATA.words[w.toLowerCase()].slice());
if (typeof module !== 'undefined') module.exports = DATA;
