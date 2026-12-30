# Kakuro

Fill the white squares so every line adds up to its clue.

## How to play

- A clue is the total for its line. The top number is for the line across, and the bottom one is for the line down.
- Use the numbers 1 to 9. A number can't repeat within a line.
- Tap a square, then tap a number. Tap the same number again, or Erase, to take it out. The top of the screen shows both clues for the square you picked.
- **Notes** pencils in small numbers that might fit. Writing a number in tidies up the notes in its lines.
- A clue turns yellow when its line adds up, and red when the line can't be right.
- **Hint** writes in the next number and says why it goes there. When a line has to be worked through first, its squares turn yellow. If a number is wrong, Hint clears it instead.
- **Undo** takes back the last change. There are 5 per level.
- **Restart** clears everything you wrote, and refills the undos but not the hints. The button turns into a red Confirm first.

There are no twists. These are the classic rules from the first level to the last.

## What makes a level fair

1. **No guessing.** Every grid can be finished with the steps below, and has only one answer.
2. **No long searches.** Lines that could be made in five or more ways are slow to work through. They only come in from level 151, and no level needs more than three.

## The solving steps

| Step | What you spot | From level |
|---|---|---|
| One square left | The rest of the line is filled in, so subtract | 1 |
| Two lines cross | Only one number works for both the line across and the line down | 1 |
| One way to make it | The numbers of a line are known, but not yet where each goes | 8 |
| A few ways to make it | Go through the 2 to 4 ways to make a line, and see what is left for each square | 21 |
| Many ways to make it | The same, with five or more ways | 151 |

## How it scales

"Work" adds up what each step costs a person. Finding a number costs less when there are several to find.

| Levels | Grid, with the clues | White squares | Work: typical | Hard levels | Breathers |
|---|---|---|---|---|---|
| 1–9 | 4x4, then 5x5 from 4 | 7–12 | 10 | | |
| 10–19 | 6x6 | 15–18 | 21 | | |
| 20–39 | 7x7 | 24–28 | 37 | 42 | 18 |
| 40–79 | 8x8 | 31–37 | 62 | 71 | 31 |
| 80–150 | 9x8 | 32–42 | 92 | 115 | 50 |
| 151–249 | 9x9 | 40–48 | 136 | 171 | 73 |
| 250–300 | 9x9 | 40–50 | 161 | 213 | 88 |

- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that. Bigger grids than 9x9 would make the squares too small on a phone.
- **After level 300,** levels 151–300 come round again in disguise: mirrored, turned on their side, or with every number taken away from 10.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, the ceiling and the grid sizes | `aim` | `tune.js` |
| How close a level has to be, and the limit on long lines | `off` | `tune.js` |
| The steps, and what each one costs | `step` | `rules.js` |
| What hints say | `hint` | `rules.js` |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The grids are ready made, so **a change to `tune.js` or the steps needs `levels.js` built again**. Load `shared/kit.js`, `rules.js` and `tune.js`, and call `Grids.level(n)` for levels 1 to 300. It takes a few seconds for each big one.
