# Pyramid

Fill in the stones so that each one is the two under it added together.

## How to play

- Tap a blank stone and type its number. Tapping a stone also outlines the ones it adds up with.
- Work down as well as up: take one stone away from the one above it to find the other. Every stone is 1 or more.
- A number turns red when it doesn't fit the stones around it.
- **Hint** fills in the next stone, outlines the ones to look at and says how. If a number is wrong, Hint clears it instead.
- **Undo** takes back the last number. There are 5 per level.
- **Restart** clears everything you typed, and refills the undos but not the hints. The button turns into a red Confirm first.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Matching stones** | Stones with the same mark hold the same number. Side by side, each is half of the stone above |
| 31 | **Gap stones** | A blue stone is how far apart the two under it are, not their sum |
| 51 | **No repeats** | The bottom row uses 1 to 9, each at most once |
| 81 | **Worn numbers** | One digit has worn away. Only the missing digit is typed |
| 121 | **Twin peaks** | Two pyramids share the stones in the middle |

Each twist first shows up alone on an easier level. After that they mix, never more than three at once:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 27% | 73% |  |  |
| 31–50 | 15% | 85% |  |  |
| 51–80 | 10% | 57% | 33% |  |
| 81–150 |  | 34% | 53% | 13% |
| 151–250 |  |  | 57% | 43% |
| 251–300 |  |  | 50% | 50% |

From level 101 there is always No repeats or Worn numbers, because those take the most thinking. Hard levels from 160 have both.

## What makes a level fair

1. **No guessing.** There is always something to work out from three stones, and the two under each, at most. Every level has only one answer.
2. **Every twist matters.** Without a mark, a worn digit or the No repeats rule, the level can't be finished.
3. **No long searches.** Going through more than four numbers that could fit is slow, so no level needs that more than three times. Small pyramids need it once at most.
4. **Not just bigger sums.** The bottom row never goes over 12.

## How it scales

"Work" adds up what each step costs a person. A plain sum is cheap, and cheaper when there are several to find. A stone that counts twice costs more, and going through the numbers that could fit costs the most.

| Levels | Rows | Work: typical | Hard levels | Breathers |
|---|---|---|---|---|
| 1–15 | 3, 4 from level 3, 5 from level 10 | 6 | | |
| 16–30 | 5, 6 from level 30 | 11 | 17 | 7 |
| 31–50 | 6 | 17 | 24 | 10 |
| 51–80 | 6 | 25 | 34 | 15 |
| 81–150 | 6, 7 from level 121 | 35 | 45 | 23 |
| 151–250 | 7 | 48 | 62 | 31 |
| 251–300 | 7 | 53 | 67 | 35 |

Twin peaks has a bottom row 7 wide and is 5 rows tall.

- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again, mirrored the first time and then as they were.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, the ceiling and the number of rows | `aim` | `tune.js` |
| How many marks, gap stones and worn stones a level gets | `build` | `tune.js` |
| The fairness limits | `off` | `tune.js` |
| Which levels have which twists | `FROM`, `twists` | `rules.js` |
| The steps, and what each one costs | `step` | `rules.js` |
| What hints say | `hint` | `rules.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The levels are ready made, so **a change to `tune.js`, `twists` or the steps needs `levels.js` built again**. Load `shared/kit.js`, `rules.js` and `tune.js`, and call `Stones.level(n)` for levels 1 to 300. Give it more time, or another `seed`, when a level comes out off target.
