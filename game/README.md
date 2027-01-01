# The attack and getting clear (milestone 2, step 1)

Open `index.html` in a browser. Nothing to install.

| To change | Edit |
| --- | --- |
| Any number: speeds, zigzag, detection, spreads | `data/numbers.js` |
| Any line the crew says, or the after-action reasons | `data/words.js` |
| The rules of an attack | `sim.js` |
| The plot, the periscope, the buttons | `plot.js`, `scope.js`, `tape.js`, `main.js` |

Tests, run from the repo root:

- `node tools/playtest.js 1000` has simulated captains play 1,000 attacks each and prints the balance numbers.
- `node tools/playtest.js 1000 escape` compares ways of getting away from the escort.
- `tools/autoplay.js` plays one whole attack, in real time, through the real buttons. Paste it into the browser console, then run `await autoplay(21)`.
