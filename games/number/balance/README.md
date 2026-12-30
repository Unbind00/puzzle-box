# Balance

Work out what each shape weighs.

## How to play

- Every scale is level, so what's on one side weighs the same as what's on the other. The gray iron weights show what they weigh.
- Tap a shape at the bottom and type its number. Every weight is a whole number, 1 or more.
- A scale gets a green tick when the numbers on it fit. It tips and gets a red cross when they don't.
- **Hint** fills in the next shape, outlines the scales to look at and says how. If a number is wrong, Hint clears it instead.
- **Undo** takes back the last number. There are 5 per level.
- **Restart** clears every number, and refills the undos but not the hints. The button turns into a red Confirm first.

## The twists

Each one teaches a different trick.

| From level | Twist | What it means | The trick |
|---|---|---|---|
| 16 | **Long arms** | A pan that hangs twice as far out counts double | Halve the other side first |
| 31 | **Hanging scales** | A small scale hangs from a big one. It is level too, and all of it weighs on that side | Its two sides are each half of the total |
| 61 | **Three pans** | All three pans weigh the same | Pick which two to compare |
| 101 | **Worn weight** | Its number rubbed off, but it weighs the same on every scale | Compare two scales, so that it cancels out |

A worn weight has no button, because nobody has to work it out. It shows its number once the level is solved. Scales with one get a tick or a cross when there are enough numbers to compare them.

Each twist first shows up alone on an easier level. After that they mix, never more than three at once:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 20% | 80% | | |
| 31–50 | 15% | 65% | 20% | |
| 51–80 | | 50% | 40% | 10% |
| 81–150 | | 26% | 56% | 19% |
| 151–250 | | 16% | 52% | 32% |
| 251–300 | | 4% | 54% | 42% |

## What makes a level fair

1. **Equations are enough.** Every clue is an equation, and they give one answer. Nobody has to try numbers to see what fits.
2. **Every part counts.** Take away any scale, small scale or third pan, and the level can't be finished.
3. **Nothing is in two pans of a scale.** A shape on both sides would only cancel out.
4. **Three at a time.** There is always a shape to work out from three equations at most.
5. **Small numbers.** No shape weighs more than 15, and no iron weight more than 45.
6. **Room to read.** Scales never take more than three rows.

## How it scales

"Work" adds up what each step costs a person. An equation with one unknown shape is cheap. Putting two or three equations together costs more, and so does every extra thing to add up.

| Levels | Shapes | Work: typical | Hard levels | Breathers |
|---|---|---|---|---|
| 1–15 | 2, 3 from level 3, 4 from level 11 | 5 | | |
| 16–30 | 4 | 10 | 12 | 6 |
| 31–50 | 4 | 13 | 15 | 8 |
| 51–80 | 5 | 15 | 20 | 10 |
| 81–150 | 5, 6 from level 131 | 21 | 25 | 14 |
| 151–250 | 6 | 27 | 33 | 17 |
| 251–300 | 6 | 30 | 35 | 19 |

- **Worn weights:** a level with one has 5 shapes at most, because the worn weight is one more unknown.
- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again with other shapes, and with the scales shuffled and turned round.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, the ceiling, the number of shapes and the heaviest weight | `aim` | `tune.js` |
| What goes on each kind of scale | `scale` | `tune.js` |
| How many scales a level gets, and how many have a twist | `level` | `tune.js` |
| The fairness rules | `fair` | `tune.js` |
| Which levels have which twists | `FROM`, `twists` | `rules.js` |
| The steps, and what each one costs | `step` | `rules.js` |
| What hints say | `hint` | `rules.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The levels are ready made, so **a change to `tune.js`, `twists` or the steps needs `levels.js` built again**. Load `shared/kit.js`, `rules.js` and `tune.js`, and call `Weights.level(n)` for levels 1 to 300. Give it more time, or another `seed`, when a level comes out off target.
