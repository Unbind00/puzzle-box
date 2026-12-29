# Number crunch

Join numbers with + − × ÷ until the target is on the board.

## How to play

- Tap a number, a sign, then another number. The two join into one new number.
- Results can't go below zero, and division has to come out even.
- Each number can only be used once, because it is gone after you join it.
- Any way of reaching the target counts. There is often more than one.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Use every number** | Nothing may be left over. Without this rule there is one number you don't need (from level 8) |
| 31 | **Two targets** | Both have to be on the board at the same time |
| 51 | **Limited signs** | Each sign shows how many times it can be used. ×0 means not at all |
| 101 | **Three targets** | |
| 161 | **Four targets** | The most there is |

Each twist first shows up on an easier level. After that they are mixed.

## What makes a level fair

Levels should be fun and challenging, and never need blind searching. Every level follows these rules:

1. **Small steps.** With several targets, each one can be made from two or three numbers. The puzzle is which numbers belong to which target.
2. **Somewhere to start.** At every point, at least one target can be made from only a few groups of numbers: at most 3 up to level 99, 4 after that, and 5 with four targets.
3. **No long searches.** A pretend player who sees two joins ahead, and otherwise tries things at random, has to get there in a modest number of tries.
4. **Friendly numbers.** The solution never goes above 600.

Example, level 101: make **10, 14 and 61** from 75, 15, 6, 2, 4, 1, 7, using every number. Only three groups make 61, so start there. 75 − 14 = 61, and 7 × 2 makes that 14. That leaves 15 − 1 = 14 and 6 + 4 = 10.

**When it can't be solved any more,** a red bar says so, but only once there is at most one step left, or when you ask for a hint. Most wrong steps make a level impossible, so saying it at once would reward guessing. Once it shows, it stays until undoing has really fixed things. The check is `dead` in `rules.js`, and when to show it is `near` in `index.html`.

## How it scales

Tries are the pretend player's, not a real person's. Use them to compare levels.

| Levels | Targets | Numbers | Typical tries |
|---|---|---|---|
| 1–15 | 1 | 3–5 | 2 |
| 16–30 | 1 | 4–5 | 6 |
| 31–50 | 1–2 | up to 7 | 6 |
| 51–100 | 1–2 | up to 7 | 12 |
| 101–160 | mostly 3 | up to 9 | 15 |
| 161–220 | 3–4 | up to 11 | 20 |
| 221 and up | mostly 3–4 | up to 11 | 22 |

- **Signs:** + and − only on levels 1–2, × from 3, ÷ from 6.
- **Rhythm:** from level 20, every tenth level is a hard one (about 1.6× the tries) and the next is a breather (0.4×). Levels ending in 5 are a little harder (1.2×).
- **One target** leans most on trying things out, so those levels stay shorter and become rare after level 160.
- **Ceiling:** level 300. It doesn't get harder after that.
- **After level 1,000,** levels 501–1,000 come round again with the numbers shuffled.

Five targets was tried and dropped: almost none of those levels had a sensible place to start.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Hard levels and breathers | the last line of `goal` | `tune.js` |
| Which twists and sizes appear, and from which level | `kinds` | `tune.js` |
| How many starting choices are allowed | `foot>` in `level` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `first` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The levels are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Crunch.level(n)` for levels 1 to 1000. Then check that every level can still be solved.
