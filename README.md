# Noesis Compendium Visuals

Learn how intelligent systems work by moving the parts yourself. Read an idea, see it in 2D or 3D, change a number, then connect the blocks and watch it run.

This is a visual, interactive companion to the [Intelligent Systems Compendium](https://github.com/HenryNdubuaku/intelligent-systems-compendium) by Henry Ndubuaku. It is a separate project that builds on that text.

![The attention lesson: a query arrow and key arrows in a 3D scene, beside their scores](docs/images/lesson.png)

## What works today

The project is at an early stage. One concept is ready: **transformer attention**.

- **A lesson in six steps.** Words become arrows, arrows get compared, and scores turn into shares. Click a part of the equation to jump to its step, or drag the query and see every number change.
- **A block builder.** Connect blocks such as query weights, transpose and softmax. If a connection does not work, the page tells you why, for example when two shapes do not match.
- **The full attention table**, with an optional causal mask.
- **An experiment** that shows why scores are divided by √dₖ.
- **Matching NumPy code** for the numbers on screen.
- **Two themes**, gold and paper, on a switch in the menu.

![The block builder with a finished attention circuit](docs/images/builder.png)

![The same lesson in the paper theme](docs/images/paper-theme.png)

The arithmetic runs live in the browser. The word vectors and weights are small and picked by hand so the behaviour is easy to follow. They do not come from a trained model, and the page says so.

## Run it

There is nothing to install or build. You need any static file server, for example the one that comes with Python:

```bash
git clone https://github.com/Licht005/noesis-compendium-visuals.git
cd noesis-compendium-visuals
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000. The fonts load from Google Fonts, so without internet the page uses your system fonts.

The maths tests need Node.js:

```bash
node tests/math.test.js
```

## How the code is laid out

| File | What it does |
| --- | --- |
| `site/index.html` | The page and its text |
| `site/style.css` | Both themes. The paper theme is the last part of the file |
| `site/js/math.js` | Matrix helpers used by everything else |
| `site/js/attention-data.js` | The toy model, sentences and step text |
| `site/js/scene.js` | The 3D arrow scene. It knows nothing about attention |
| `site/js/lesson.js` | The step by step lesson and the attention table |
| `site/js/builder.js` | The block builder |
| `site/js/scaling.js` | The √dₖ experiment |
| `site/js/main.js` | Start-up, the theme switch and the NumPy code |
| `tests/math.test.js` | Checks on the maths |

## Contributing

Contributions are welcome, including small ones such as a clearer sentence or a fix for a phone screen.

**To add a block to the builder**, add an entry to `BLOCKS` in `site/js/builder.js`. A block has a name, its inputs, a short description and a `run` function that takes matrices and returns one. If an input cannot work, throw an `Error` with a message that helps a learner fix it.

**To change the lesson**, edit the text and numbers in `site/js/attention-data.js`.

A few things we care about:

- What the learner sees has to be computed, not drawn to look right. If something is simplified, say so on the page.
- Keep the writing plain and short.
- If you add something that is not in the original compendium, say that it is new. Only cite sources you have read.
- Check your change on a phone-sized screen, in both themes, and with the keyboard.

## Where this is going

The plan is to cover the compendium one concept at a time, and to give each concept its own folder so people can work on one without touching the rest. The shared parts (maths, 3D scene and builder) will be split out as the second concept is added.

## Credits and licence

The original text and the ideas this follows are from the [Intelligent Systems Compendium](https://github.com/HenryNdubuaku/intelligent-systems-compendium) by Henry Ndubuaku, under the Apache License 2.0. The attention lesson draws on its deep learning and transformers files. The toy model, 3D scene, block builder and √dₖ experiment are new here.

This project is also under the [Apache License 2.0](LICENSE).
