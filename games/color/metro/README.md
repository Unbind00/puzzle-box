# Metro

Join every pair of stations and fill the whole map.

## How to play

- Drag from a station to the one with the same letter.
- Lines can't cross, except at a crossing. Drawing over a line cuts it.
- Every square needs a line through it, except parks.
- Tap a station to clear its line.
- **Undo** puts the map back exactly as it was before the last drag. There are 5 per level.
- **Restart** clears the map, and refills the undos but not the hints. The button turns into a red Confirm first.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Parks** | No line can enter a park, and it doesn't need filling |
| 31 | **River** | Lines can only cross the water at a bridge. A bridge doesn't have to be used |
| 51 | **Stops** | A square stop has to be on the line with its letter. No other line can go through it |
| 81 | **Crossings** | One line goes straight over another. Both are needed, and neither can turn or end there |

Each twist first shows up alone on an easy level. After that they mix, and more of them share a map as you go:

| Levels | None | One | Two | Three | All four | Average |
|---|---|---|---|---|---|---|
| 16–30 | 13% | 87% | | | | 0.9 |
| 31–50 | 20% | 80% | | | | 0.8 |
| 51–80 | 10% | 63% | 27% | | | 1.2 |
| 81–150 | 6% | 41% | 43% | 10% | | 1.6 |
| 151–250 | 5% | 21% | 39% | 35% | | 2.0 |
| 251–300 | 4% | 16% | 36% | 36% | 8% | 2.3 |

The first map with two is level 58, with three level 85, and with all four level 276. A few plain maps are kept on purpose, for a change of pace.

## What makes a level fair

1. **One answer.** Every map has exactly one.
2. **Reasoning is always enough.** You never have to guess. The hardest step there is, is a "what-if": if this line went here, something would get stuck, so it can't.
3. **What-ifs stay short.** Each one goes wrong within a set number of squares: 8 up to level 30, 12 up to level 80, 15 up to level 150, and 18 after that. Most need far fewer.
4. **Big enough squares.** Maps stop at 8 wide and 9 tall, so squares are easy to hit on a phone.
5. **Nothing overlaps.** A square is 40 wide. The river and bridges keep within 5 of a grid line, and stations, stops, parks and crossings keep within 14.5 of the middle of their square. Keep to those sizes when changing how something looks, in `index.html`.
6. **No useless bridges.** A bridge never leads into a park.

## How it scales

Everything that isn't a what-if follows straight from the rules, such as a corner that only leaves one way to go.

| Levels | Map size | Typical what-ifs |
|---|---|---|
| 1–15 | 5×5 to 6×6 | 0 |
| 16–30 | up to 6×7 | 1 |
| 31–50 | up to 7×7 | 3 |
| 51–80 | up to 7×8 | 6 |
| 81–150 | up to 8×8 | 9 |
| 151–250 | up to 8×9 | 13 |
| 251–300 | up to 8×9 | 15 |

What-ifs are counted by a solver, not a person. Use them to compare levels.

- **Parks and rivers make a map easier,** because they give things away. Maps that have them are picked to be as hard as the rest.
- **Rhythm:** from level 20, every tenth level is a hard one (1.5× the what-ifs) and the next is a breather (0.4×). Levels ending in 5 are a little harder (1.2×).
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again, mirrored and with other letters.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Hard levels and breathers | the last line of `goal` | `tune.js` |
| How long a what-if may get | `far` | `tune.js` |
| Map sizes | `size` | `tune.js` |
| How many twists a map has | `mix` | `tune.js` |
| Which twists appear | `twists` | `tune.js` |
| How many parks, stops and crossings | `deal` | `tune.js` |
| How rivers bend, and how many bridges | `river` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `from` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The maps are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Rail.level(n)` for levels 1 to 300.
