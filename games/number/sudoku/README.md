# Sudoku

Fill the grid so every row, column and box has each number from 1 to 9 once.

## How to play

- Tap a square, then tap a number. Tap the same number again, or Erase, to take it out.
- **Notes** pencils in small numbers that might fit. They tidy themselves up as you fill in squares.
- A number turns red when it repeats in its row, column or box. A wrong number that doesn't repeat isn't pointed out.
- **Hint** writes in the next number and says why it goes there. When it takes more than one look, the squares to look at turn yellow. If a number is wrong, Hint clears it instead.
- **Undo** takes back the last change. There are 5 per level.
- **Restart** clears everything you wrote, and refills the undos but not the hints. The button turns into a red Confirm first.

There are no twists. These are the classic rules from the first level to the last.

## What makes a level fair

1. **No guessing.** Every grid can be finished with the steps below, and has only one answer.
2. **Harder means more thinking, not fewer numbers.** Levels are chosen by the steps they need. Grids that show few numbers are often easy.

## The solving steps

From easy to hard. "From level" is when a grid may first need that step.

| Step | What you spot | From level |
|---|---|---|
| Only place in a box | A number fits in one square of a box | 1 |
| Only place in a line | A number fits in one square of a row or column | 8 |
| Only number left | Every other number is already used around a square | 16 |
| Locked to a line | A box's number must be in one row, so it can't be elsewhere in that row | 31 |
| Pair | Two squares can only be the same two numbers, so nothing else nearby can be | 51 |
| Hidden pair | Two numbers only fit in the same two squares, so nothing else goes there | 81 |
| Triple | The same as a pair, with three squares and three numbers | 111 |
| X-wing | A number has the same two places in two rows, so it can't be elsewhere in those columns | 141 |
| Y-wing | Three squares with two choices each. Whichever way they go, one number is ruled out nearby | 171 |

## How it scales

"Work" adds up what each step costs a person. Finding a number costs less when there are several to find.

| Levels | Work: typical | Hard levels | Breathers | Numbers shown |
|---|---|---|---|---|
| 1–7 | 10 | | | 40–47 |
| 8–15 | 14 | | | 26–39 |
| 16–30 | 21 | 29 | 11 | 26–47 |
| 31–50 | 30 | 40 | 21 | 25–32 |
| 51–80 | 40 | 54 | 23 | 24–30 |
| 81–120 | 54 | 71 | 34 | 24–30 |
| 121–170 | 70 | 93 | 39 | 25–34 |
| 171–250 | 95 | 123 | 53 | 24–31 |
| 251–300 | 108 | 140 | 59 | 24–30 |

- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again with their rows, columns and numbers mixed up, so they look new but need the same steps.
- The word under the level number comes from the work too: Easy, Medium, Tricky, Expert or Master. Hard levels show the red tag instead.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `aim` | `tune.js` |
| When each step comes in | `FROM` | `tune.js` |
| The steps, and what each one costs | `STEPS`, `singles`, `rule` | `rules.js` |
| What hints say | `hint` | `rules.js` |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The grids are ready made, so **a change to `tune.js` or the steps needs `levels.js` built again**. Load `shared/kit.js`, `rules.js` and `tune.js`, and call `Grids.level(n)` for levels 1 to 300. X-wings and y-wings are rare, so it is quicker to make a lot of grids with `Grids.dig` and give each level the one with the lowest `Grids.off`. That is how the current ones were made.
