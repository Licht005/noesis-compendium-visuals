# Noesis Compendium Visuals

**Created by [Lucas W. Kpatah](https://github.com/Licht005)**

Learn how intelligent systems work by moving the parts yourself. Read an idea, see it in 2D or 3D, change a number, then connect the blocks and watch it run.

![The home page: a sentence with lines from one word to the words it looks at](docs/images/home.png)

**Try it in your browser:** [home page](https://licht005.github.io/noesis-compendium-visuals/), [attention](https://licht005.github.io/noesis-compendium-visuals/attention/), [chapter 1, vectors](https://licht005.github.io/noesis-compendium-visuals/chapter-01/), [chapter 2, matrices](https://licht005.github.io/noesis-compendium-visuals/chapter-02/), [chapter 3, calculus](https://licht005.github.io/noesis-compendium-visuals/chapter-03/), [chapter 4, statistics](https://licht005.github.io/noesis-compendium-visuals/chapter-04/), [chapter 5, probability](https://licht005.github.io/noesis-compendium-visuals/chapter-05/), [chapter 6, machine learning](https://licht005.github.io/noesis-compendium-visuals/chapter-06/), [chapter 7, computational linguistics](https://licht005.github.io/noesis-compendium-visuals/chapter-07/), [chapter 8, computer vision](https://licht005.github.io/noesis-compendium-visuals/chapter-08/), [chapter 9, signal processing](https://licht005.github.io/noesis-compendium-visuals/chapter-09/), [chapter 10, audio and speech](https://licht005.github.io/noesis-compendium-visuals/chapter-10/), [chapter 11, cognitive science](https://licht005.github.io/noesis-compendium-visuals/chapter-11/), [chapter 12, NeuroAI](https://licht005.github.io/noesis-compendium-visuals/chapter-12/), [chapter 13, multimodal learning](https://licht005.github.io/noesis-compendium-visuals/chapter-13/), [chapter 14, autonomous systems](https://licht005.github.io/noesis-compendium-visuals/chapter-14/), [chapter 15, graph neural networks](https://licht005.github.io/noesis-compendium-visuals/chapter-15/) or [chapter 16, computing and OS](https://licht005.github.io/noesis-compendium-visuals/chapter-16/).

## What works today

The project is at an early stage. Sixteen chapters are ready: **vectors**, **matrices**, **calculus**, **statistics**, **probability**, **machine learning**, **computational linguistics**, **computer vision**, **signal processing**, **audio and speech**, **cognitive science**, **NeuroAI**, **multimodal learning**, **autonomous systems**, **graph neural networks** and **computing and OS**. A page of its own on **transformer attention** belongs to the machine learning chapter.

### Chapter 1: vectors

![A slanted box spanned by three arrows in 3D, beside its volume](docs/images/chapter-01.png)

Five lessons, one for each file in the original chapter: vector spaces, vector properties, norms and metrics, products, and basis and duality. Each one has:

- **Six steps** with arrows to drag in 2D or 3D, sliders, and numbers you can type.
- **Help when you are stuck.** Every task has a "Show me" button, and side notes stay folded until you want them.
- **An experiment**, such as blending two pictures or finding which point is nearest under different distances.
- **Three circuits to build** from blocks. A circuit only counts as solved if it also works for other numbers.
- **Matching NumPy code** for the numbers you set.

### Chapter 2: matrices

![A matrix product: one row and one column light up beside the entry they make](docs/images/chapter-02.png)

Five lessons again: matrix properties, matrix types, operations, linear transformations, and decompositions. On top of what chapter 1 offers:

- **Grids of numbers that move.** Flip a matrix over its diagonal, shuffle its rows, or click an entry of a product to see the row and column behind it.
- **Columns you can drag**, while the whole plane and a letter F follow.
- **Matrix blocks** for the builder, such as matrix multiply, transpose and inverse. They tell you when two shapes do not fit.
- **New experiments**, such as rebuilding a picture from a few layers of its SVD.

### Chapter 3: calculus

![A 3D landscape with two valleys and the path of a ball that rolled into the deeper one](docs/images/chapter-03.png)

Five lessons: derivatives, integrals, functions of many variables, function approximation, and optimisation. New in this chapter:

- **Curves you can walk along.** Drag a point and watch its slope, or shrink a gap until a line becomes a tangent.
- **Landscapes in 3D.** Slice them, flood them to find level lines, and let a ball roll downhill.
- **Backpropagation step by step**, on a formula small enough to check by hand.
- **New experiments**, such as drawing a trip to read its speed, redrawing your own sketch with circles, and training a first small model.

### Chapter 4: statistics

![Fifty horizontal lines around one vertical line. Most cross it, a few pink ones miss](docs/images/chapter-04.png)

Five lessons: fundamentals, measures, sampling, hypothesis testing, and inference. New in this chapter:

- **Chance you can repeat.** Draw one sample, then hundreds, and watch the averages pile up into a bell.
- **Data you can pull at.** Drag one value and see which measures run after it and which stay put.
- **Tests as pictures.** See the p-value as an area, and what a false alarm and a missed effect look like.
- **New experiments**, such as guessing a correlation by eye, dropping balls through pins, and finding out why you should not stop a test as soon as it looks good.

### Chapter 5: probability

![A thousand dots for a thousand people, with the few who are sick and the many who test positive by mistake in colour](docs/images/chapter-05.png)

Five lessons: counting, probability concepts, distributions, Bayesian methods, and information theory. New in this chapter:

- **Chances you can count.** Outfits, cards, coins and a thousand people drawn one by one, so a formula always has something behind it.
- **Beliefs that move.** Add test results or coin flips and watch Bayes' theorem update the answer.
- **Hidden weather.** Work out what happened outside from umbrellas alone, with a small hidden Markov model.
- **New experiments**, such as three doors and one prize, a spam filter that counts words, the shortest tour through a map, and how many bits your own text carries.

### Chapter 6: machine learning

![A small network has learned a closed border around the points inside a ring](docs/images/chapter-06.png)

Five lessons: classical machine learning, learning with gradients, deep learning, reinforcement learning, and training on many machines. New in this chapter:

- **Models that really train.** Trees, forests, support vector machines and small neural networks learn in your browser, and the background shows what they would answer at every place.
- **Models drawn as what they are.** A decision tree grows question by question while the fruits fall down its branches, a forest votes tree by tree, and each neuron of a network shows what it has learned to see.
- **Backpropagation one number at a time**, and a view of what happens to it in a network with 20 layers.
- **A small world for robots.** Play the game yourself first, then watch Q-learning find the way without a map.
- **How large models are trained**, from the memory of one GPU to rings, pipelines and mixtures of experts.
- **New experiments**, such as painting your own data, teaching a model to read your drawings, a playground for neural networks, a robot you can raise, and a planner for a training run.

### Transformer attention, part of chapter 6

![The attention lesson: a query arrow and key arrows in a 3D scene, beside their scores](docs/images/lesson.png)

- **A lesson in six steps.** Words become arrows, arrows get compared, and scores turn into shares. Click a part of the equation to jump to its step, or drag the query and see every number change.
- **A block builder.** Connect blocks such as query weights, transpose and softmax. If a connection does not work, the page tells you why, for example when two shapes do not match.
- **The full attention table**, with an optional causal mask.
- **An experiment** that shows why scores are divided by √dₖ.
- **Matching NumPy code** for the numbers on screen.
- **Two themes**, gold and paper, on a switch in the menu.

![The block builder with a finished attention circuit](docs/images/builder.png)

![The same lesson in the paper theme](docs/images/paper-theme.png)

The arithmetic runs live in the browser. The word vectors and weights are small and picked by hand so the behaviour is easy to follow. They do not come from a trained model, and the page says so.

### Chapter 7: computational linguistics

![Nine words on a map: a small model has sorted animals, food and vehicles by itself](docs/images/chapter-07.png)

Five lessons: how language works, from text to numbers, words as arrows, transformers for language, and writing text. New in this chapter:

- **Sentences drawn as trees.** They grow rule by rule from the top, or from the ground up while a parser reads word by word, and one sentence turns out to have two trees.
- **Word vectors trained in your browser.** Press Play and watch animals, food and vehicles find each other. Then train on your own sentences.
- **Choices you can follow.** Beam search on a tree of words, a small model that drafts for a large one, and a reward model that falls for flattery.
- **New experiments**, such as a tokeniser trained on your own text, a tiny language model that writes like you, and a search through your own notes.

### Chapter 8: computer vision

![Dots of pure noise have moved onto the outline of a boat](docs/images/chapter-08.png)

Five lessons: what a picture is made of, networks that learn to see, finding things, making pictures, and video and 3D. New in this chapter:

- **Pictures that are really calculated.** Filters, edges, waves and heat maps run on the pixels in front of you, and you can drag a point to see the numbers behind it.
- **Boxes and outlines you can judge.** Drag a box over a boat, clean up doubles, and pay as little as possible for matching guesses to boats.
- **Noise that turns into a shape.** In a world of dots the best guess can be worked out exactly, so you see how picture generators work without a large network.
- **Movement and depth.** Follow a window through two frames, two boats through fog, and a ray through coloured clouds.
- **New experiments**, such as your own filter, a network that learns to read your drawings, a contest in drawing boxes, noise that becomes your drawing, and a fish to track.

### Chapter 9: signal processing

![A spectrogram of a small tune with a pink eraser lying over a beep](docs/images/chapter-09.png)

Five lessons: what a signal is made of, what a room does to a sound, taking sounds apart into waves, pictures of sound, and filters. New in this chapter:

- **Sounds you can listen to.** Many steps have a Listen button, so you hear what a change does. Everything is calculated in your browser, there are no recordings.
- **Sounds you can see.** Move a window over a melody and watch its picture grow, then rub a beep out of a recording and listen to the result.
- **Filters you can shape by hand.** Drag two dots around a circle and watch which notes pass, or walk over the same filter as a landscape in 3D.
- **New experiments**, such as drawing a wave and hearing it, building a room out of echoes, mixing your own tone, painting a sound, and rescuing a noisy recording with an equaliser.

### Chapter 10: audio and speech

![A spoken word drawn as a picture, with time from left to right and pitch from bottom to top](docs/images/chapter-10.png)

Five lessons: what a computer hears in a voice, from sound to text, from text to a voice, who is speaking and what is playing, and taking sounds apart. New in this chapter:

- **A voice made of numbers.** The voice in this chapter is calculated in your browser, so it sounds a little like a robot. Drag a dot over the map of vowels and hear it say something else.
- **A recogniser you can fool.** Build a word from sounds and see what a small program writes down. Add noise until it fails, then let it learn from noisy recordings and try again.
- **Voices as points.** See how a program tells speakers apart, choose how strict the door should be, and try to guess voices better than the computer.
- **Sounds pulled apart.** Turn two mixed recordings until each voice stands alone, or aim a row of microphones at one person in a noisy room.

### Chapter 11: cognitive science

![Someone leaves home, and lines to three places show where they are probably going](docs/images/chapter-11.png)

Five lessons: how to measure a mind, seeing as a good guess, memory and forgetting, sorting and reasoning, and choosing and reading other people. New in this chapter:

- **Tests you take yourself.** Decide whether a faint spot was really there, look for the one thing that changes between two pictures, and find out how many digits you can hold.
- **Famous puzzles you can take apart.** The card puzzle, the bat and the ball, Linda, and where Sally will look for her marble.
- **Small models of memory.** Plan three reviews before a test, watch a network forget its old job, and see joy move from the parcel to the message.
- **Guessing what others think.** Drag a person through town and watch how sure the program is of where they are going.

### Chapter 12: NeuroAI

![Sixteen cells, each with a favourite direction, vote on where a movement goes](docs/images/chapter-12.png)

Six lessons: how a neuron talks, maps inside the head, reading a brain, learning without a teacher, what AI borrowed from the brain, and thoughts that move a cursor. New in this chapter:

- **Cells you can listen to.** Fill a leaky cell until it clicks, let many poor cells vote on one good answer, and find out what a single cell likes.
- **Rules that need no teacher.** Watch a synapse grow, give it a brake, and teach a small creature a trick with nothing but praise.
- **Old ideas behind new models.** Ask a memory with half a picture, train a cell that only fires or stays silent, and learn Spanish without losing your French.
- **From needle to word.** Find spikes in noise, calm a shaky cursor, repair a decoder after the needles have moved, and steer a cursor whose cells slowly drift away.

### Chapter 13: Multimodal learning

![A house, a fish and a tree in one picture, with a small map below for each word](docs/images/chapter-13.png)

Five lessons: one map for words and pictures, a model that looks and answers, pictures from a box of tiles, making one thing from another, and one model for everything. New in this chapter:

- **Be the training.** Pull five pictures and five words around a circle until every pair sits together, with the same loss that CLIP uses.
- **An alphabet for pictures.** Paint a photo with a few pots of colour, wake dead tiles, and correct the correction until almost nothing is missing.
- **A painter you can see through.** It knows only eight pictures, so its best guess behind the noise is exact. Give it a word, and the same noise turns into something else.
- **Sound as a picture.** Draw on a canvas and hear it, and put the knocks of a bouncing ball in the right place.
- **Scores you should not trust.** See a cloud of pictures that gets a perfect score and is still wrong, and a model that has seen the exam.

### Chapter 14: Autonomous systems

![Three robots share out the rooms of a collapsed house](docs/images/chapter-14.png)

Five lessons: knowing where you are, learning to move, doing what somebody says, driving without a driver, and working far away or in a team. New in this chapter:

- **Senses with weaknesses.** Time an echo of light, hear a speed, blend two shaky gauges, and draw a map that every beam makes a bit surer.
- **An arm you can teach.** Reach around a jug, lift a weight without swinging, and draw something that a robot arm then writes.
- **Words that become movements.** Spell a movement in 256 bins, go left or right of a vase but never through it, and show a gripper where things are.
- **Honest questions about driving.** See why good marks can hide a bad driver, and how many quiet miles it takes to prove that a car is safe.
- **No help from home.** Stop a rover from Earth, search a collapsed house with a team, and land on the Moon with 2.6 seconds of delay.

### Chapter 15: Graph neural networks

![A butane molecule, twisted around its middle bond](docs/images/chapter-15.png)

Five lessons: what stays the same when you turn or shuffle things, how to describe a net of dots and lines, passing messages, choosing whom to listen to, and nets that live in space. New in this chapter:

- **Nets you can pull apart.** Untangle a net without cutting a line, find the most important dot in three ways, and discover the groups in a crowd.
- **News that travels.** Send messages from friend to friend, watch everybody become the same after too many rounds, and teach a net two groups from two marked dots.
- **Dots that choose.** Turn an arrow and see who gets your attention, tidy up a heap of dots with two waves, and catch four accounts that send money around in a circle.
- **Molecules in space.** Twist butane, unfold a crumpled ring by distances alone, and bring a small molecule into its pocket.
- **A table with atoms.** Let atoms hold hands until none is free, and find out what you have built.

### Chapter 16: Computing and OS

![Four Nand gates form an XOR, with the current drawn in orange](docs/images/chapter-16.png)

Six lessons: logic and proofs, bits and chips, memory, the operating system, many threads at once, and how a line of code reaches the chip. New in this chapter:

- **A machine you can watch.** Build every gate from one kind, add two numbers with them, and follow a tiny processor line by line. Then write a program for it yourself.
- **Memory with distances.** Stretch one tick to a second and find out how long you would wait for a disk. Keep the right books on your desk while readers keep asking.
- **You are the boss.** Share one processor among five jobs, fork a program, pull the plug while a file is being saved, and decide who may read a diary.
- **Coins that vanish.** Let two people add 1 at the same moment, seat five cooks with five spoons, and see why the slow tenth of a job sets the limit.
- **Your own compiler.** Type a sum and watch it turn into pieces, a tree and steps for a pile.

## Run it

There is nothing to install or build. You need any static file server, for example the one that comes with Python:

```bash
git clone https://github.com/Licht005/noesis-compendium-visuals.git
cd noesis-compendium-visuals
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000. The home page links to everything that is ready. The fonts load from Google Fonts, so without internet the page uses your system fonts.

The maths tests need Node.js:

```bash
node tests/math.test.js
node tests/chapter-01.test.js
node tests/chapter-02.test.js
node tests/chapter-03.test.js
node tests/chapter-04.test.js
node tests/chapter-05.test.js
node tests/chapter-06.test.js
node tests/chapter-07.test.js
node tests/chapter-08.test.js
node tests/chapter-09.test.js
node tests/chapter-10.test.js
node tests/chapter-11.test.js
node tests/chapter-12.test.js
node tests/chapter-13.test.js
node tests/chapter-14.test.js
node tests/chapter-15.test.js
node tests/chapter-16.test.js
node tests/chapters.test.js
```

## How the code is laid out

| File | What it does |
| --- | --- |
| `site/index.html` | The home page |
| `site/home.js` | The sentence, the small circuit and the chapter cards on the home page |
| `site/home.css` | Styles for the home page only |
| `site/attention/index.html` | The attention page and its text |
| `site/preview.png` | The picture shown when someone shares a link |
| `.github/workflows/pages.yml` | Publishes `site` to the website when main changes |
| `site/style.css` | Both themes. The paper theme is the last part of the file |
| `site/attention/js/math.js` | Matrix helpers used by everything else |
| `site/attention/js/attention-data.js` | The toy model, sentences and step text |
| `site/attention/js/scene.js` | The 3D arrow scene. It knows nothing about attention |
| `site/attention/js/lesson.js` | The step by step lesson and the attention table |
| `site/attention/js/builder.js` | The block builder |
| `site/attention/js/scaling.js` | The √dₖ experiment |
| `site/attention/js/main.js` | Start-up, the theme switch and the NumPy code |
| `tests/math.test.js` | Checks on the maths |
| `site/chapter-01/index.html` | The vectors page |
| `site/chapter-01/lessons/` | One file per lesson, with its text, pictures, tasks and code |
| `site/chapter-02/`, `site/chapter-03/`, `site/chapter-04/`, `site/chapter-05/`, `site/chapter-06/`, `site/chapter-07/`, `site/chapter-08/`, `site/chapter-09/`, `site/chapter-10/`, `site/chapter-11/`, `site/chapter-12/`, `site/chapter-13/`, `site/chapter-14/`, `site/chapter-15/`, `site/chapter-16/` | The same two parts for the matrices, calculus, statistics, probability, machine learning, computational linguistics, computer vision, signal processing, audio and speech, cognitive science, NeuroAI, multimodal learning, autonomous systems, graph neural networks, and computing and OS chapters |
| `site/kit/chapters.js` | The list of chapters and what is ready. The Chapters menu and the home page are built from it |
| `site/kit/vec.js` | Vector helpers |
| `site/kit/mat.js` | Matrix helpers, from products to the SVD |
| `site/kit/calc.js` | Curves, areas, surfaces and level lines, plus slopes and areas from numbers |
| `site/kit/stat.js` | Averages, spreads, repeatable random samples and the usual distributions |
| `site/kit/chance.js` | Counting, the distributions of probability, and bits |
| `site/kit/learn.js` | Small data sets, trees, support vector machines, clustering and small neural networks |
| `site/kit/lang.js` | Edit distance, word pieces, a small grammar, word counts and word vectors, plus sentence trees and words in boxes |
| `site/kit/vision.js` | Pictures as numbers: filters, edges, waves, colours, boxes and a small network that learns to see |
| `site/kit/signal.js` | Signals: spectra, filters, spectrograms, wavelets, playing a sound, and drawing waves |
| `site/kit/audio.js` | Voices and hearing: a calculated voice, mel pictures, a small recogniser, speaker points, and pulling sounds apart |
| `site/kit/mind.js` | Models of the mind: feelings and chances, noticing, memory, learning from surprise, choices, and guessing what others want |
| `site/kit/neuro.js` | Models of the brain: a leaky cell, cells that vote, grid cells, comparing two brains, learning rules, and a filter for shaky signals |
| `site/kit/multi.js` | Pictures, words and sound together: small icons, matching pairs, tiles for pictures, the distance of two clouds, hidden marks, and who may look at whom |
| `site/kit/motion.js` | Machines that move: a robot arm, control, beams and maps, the cheapest way, smooth paths, and robots in groups |
| `site/kit/graph.js` | Nets of dots and lines: tables, waves, messages, attention between neighbours, and molecules in space |
| `site/kit/machine.js` | How a computer works inside: bits, gates, a tiny processor, caches, pages, schedules, threads and a small compiler |
| `site/kit/table.js` | Grids of numbers in the scene |
| `site/kit/space.js` | The 2D and 3D scene for chapters |
| `site/kit/lesson.js` | Runs a chapter: steps, controls and the experiment |
| `site/kit/blocks.js` | The block builder for numbers, vectors and matrices |
| `site/kit/kit.css` | Styles that chapters add to `site/style.css` |
| `tests/chapter-01.test.js` | Checks the maths of chapter 1. Chapters 2 to 14 have their own files |
| `tests/lessons.js` | Runs every step and circuit of a chapter without a browser |

## Contributing

Contributions are welcome, including small ones such as a clearer sentence or a fix for a phone screen.

**To add a chapter lesson**, copy `site/chapter-01/lessons/1-vector-spaces.js`. The comment at the top explains each part. Then add the file to the chapter's `index.html`.

**To add a new chapter page**, give it a `url`, a `note` and its `lessons` in the list at the top of `site/kit/chapters.js`. It then shows up in the Chapters menu and on the home page. For a picture on its home page card, add one to `PICTURES` in `site/home.js`; this is optional. Every page also has a note of one or two sentences near the top on why the topic matters and where people meet it. Copy the `why` element from another chapter.

**To add a block to the attention builder**, add an entry to `BLOCKS` in `site/attention/js/builder.js`. For chapters, do the same in `site/kit/blocks.js`. A block has a name, its inputs, a short description and a `run` function that takes matrices and returns one. If an input cannot work, throw an `Error` with a message that helps a learner fix it.

**To change the attention lesson**, edit the text and numbers in `site/attention/js/attention-data.js`.

A few things we care about:

- What the learner sees has to be computed, not drawn to look right. If something is simplified, say so on the page.
- Keep the writing plain and short.
- If you add something that is not in the source compendium (see Credits below), say that it is new. Only cite sources you have read.
- Check your change on a phone-sized screen, in both themes, and with the keyboard.

## Where this is going

The plan is to go through the source compendium chapter by chapter, starting from chapter 1. Each chapter gets its own folder so people can work on one without touching the rest. The shared parts live in `site/kit`. The attention page came first and still uses its own scene and builder.

## Credits and licence

Noesis Compendium Visuals is designed and built by [Lucas W. Kpatah](https://github.com/Licht005).

The source text it follows is the [Intelligent Systems Compendium](https://github.com/HenryNdubuaku/intelligent-systems-compendium) by Henry Ndubuaku, under the Apache License 2.0. The vectors, matrices, calculus, statistics, probability, machine learning, computational linguistics, computer vision, signal processing, audio and speech, cognitive science, NeuroAI, multimodal learning, autonomous systems, graph neural networks, and computing and OS chapters follow chapters 1 to 16, and the end of each lesson says what was added. The attention lesson draws on its deep learning and transformers files. The toy model, 3D scene, block builder and √dₖ experiment are new here.

This project is also under the [Apache License 2.0](LICENSE).
