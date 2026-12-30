# Cross out

Strike numbers until every total matches.

## How to play

- Tap a number to strike it out. What's left in each row and column has to add up to its total.
- Tap again to clear it, and once more to ring a number you want to keep. Rings are only a reminder for you.
- The small number under a total is what the line adds up to now. The total turns gold when it matches, and red when too much is struck to reach it.
- **Hint** marks the next number, turns its line yellow and says why. If a mark is wrong, Hint clears it instead.
- **Undo** takes back the last tap. There are 5 per level.
- **Restart** clears every mark, and refills the undos but not the hints. The button turns into a red Confirm first.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Linked numbers** | They go together: strike both or keep both. A tap marks both |
| 31 | **Color areas** | A colored area has its own total, in its corner |
| 51 | **Strike counts** | The dots show how many numbers to strike in that line |
| 81 | **Minus numbers** | Striking one makes the total go up |
| 121 | **Missing totals** | A ? doesn't show its total. Use the other lines |

Each twist first shows up alone on an easier level. After that they mix, never more than three at once, and never more than two on a breather:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 20% | 80% | | |
| 31–50 | 15% | 85% | | |
| 51–80 | 10% | 60% | 30% | |
| 81–150 | 5% | 40% | 45% | 10% |
| 151–250 | | 25% | 50% | 25% |
| 251–300 | | 15% | 45% | 40% |

## What makes a level fair

1. **No guessing.** There is always a line or area that settles at least one number by itself, and every level has only one answer.
2. **Every twist matters.** Without its links, areas or strike counts, a level can't be finished.
3. **No long searches.** Lines that could be done in four or more ways are slow going, so no level needs more than three of them, and small grids need none.

## How it scales

"Work" adds up what each step costs a person. A step costs less when there are several to find. Seeing that a number is too big to stay is cheap. Going through the ways a long line can add up costs the most.

| Levels | Grid | Work: typical | Hard levels | Breathers |
|---|---|---|---|---|
| 1–15 | 3x3, 4x4 from 3, 5x5 from 10 | 6 | | |
| 16–30 | 5x5 | 11 | 15 | 6 |
| 31–50 | 6x6 from 30 | 18 | 25 | 10 |
| 51–80 | 6x6 | 28 | 39 | 16 |
| 81–150 | 6x6, 7x7 from 101 | 45 | 59 | 25 |
| 151–250 | 7x7 | 71 | 91 | 38 |
| 251–300 | 7x7 | 84 | 110 | 46 |

- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again, turned or mirrored.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, the ceiling and the grid sizes | `aim` | `tune.js` |
| How many links, areas, dots and so on a level gets | `dress` | `tune.js` |
| The fairness limits | `off` | `tune.js` |
| Which levels have which twists | `FROM`, `twists` | `rules.js` |
| The steps, and what each one costs | `step` | `rules.js` |
| What hints say | `hint` | `rules.js` |
| The colors of areas | `TINTS` | `rules.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The levels are ready made, so **a change to `tune.js`, `twists` or the steps needs `levels.js` built again**. Load `shared/kit.js`, `rules.js` and `tune.js`, and call `Grids.level(n)` for levels 1 to 300. Give it more time, or another `seed`, when a level comes out off target.
