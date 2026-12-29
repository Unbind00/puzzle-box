# Loose ends

Turn the rope pieces until every end is joined.

## How to play

- Tap a piece to turn it a quarter turn.
- Every end has to meet another end, and no rope can point off the board.
- Hold a piece to pin it in place. Hold it again to release it.
- **Undo** puts the board back exactly as it was before the last tap. There are 5 per level. Turning a piece round again is free.
- **Restart** puts the level back as it began, and refills the undos but not the hints. The button turns into a red Confirm first.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Linked pieces** | Two pieces with the same mark turn together |
| 31 | **One rope** | Everything has to be joined into a single rope, with no separate ones |
| 51 | **Two dyes** | Some ends are dyed. Different dyes can't be on the same rope. Dye runs along everything joined to a dyed end |
| 81 | **Open edges** | Where there are arrows, a rope can leave one side and come back in on the opposite side |

Each twist first shows up alone on an easy level. After that they mix:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 20% | 80% | | |
| 31–50 | 15% | 85% | | |
| 51–80 | 10% | 63% | 27% | |
| 81–150 | 6% | 41% | 43% | 10% |
| 151–250 | | 25% | 42% | 33% |
| 251–300 | | 14% | 42% | 44% |

One rope and two dyes can't share a board, so three is the most there can be.

## What makes a level fair

1. **One answer.** Every board has exactly one. Two different solvers agree on all 300.
2. **Reasoning is always enough.** The hardest step there is, is a "what-if": if this piece went this way, something would get stuck, so it can't.
3. **What-ifs stay short.** Each one goes wrong after settling only so many pieces: about 5 up to level 30, 7 up to level 80, 10 up to level 150, and 13 after that.
4. **Big enough pieces.** Boards stop at 6 wide and 8 tall. The old game went to 7 by 10.

## How it scales

| Levels | Board size | Typical what-ifs |
|---|---|---|
| 1–15 | 3×3 to 4×5 | 0 |
| 16–30 | up to 5×5 | 1 |
| 31–50 | up to 5×6 | 3 |
| 51–80 | up to 5×7 | 5 |
| 81–150 | up to 6×7 | 9 |
| 151–250 | up to 6×8 | 12 |
| 251–300 | up to 6×8 | 14 |

What-ifs are counted by a solver, not a person. Use them to compare levels.

- **Why the old game was easy:** ropes can't point off the board, so you could start at the edge and follow along. A typical board never needed a what-if, at any size. Open edges take that start away, which makes them the hardest twist.
- **Rhythm:** from level 20, every tenth level is a hard one (1.4× the what-ifs) and the next is a breather (0.4×). Levels ending in 5 are a little harder (1.2×).
- **Plain and linked-only boards** are aimed at 7 what-ifs at most, because harder ones are very rare. After level 150 every board has a twist.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again, flipped over and begun from other turns.

Pieces nailed in place were tried and dropped, because they made boards easier.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Hard levels and breathers | the last line of `goal` | `tune.js` |
| How long a what-if may get | `far` | `tune.js` |
| Board sizes | `size` | `tune.js` |
| How many twists a board has | `mix` | `tune.js` |
| Which twists appear | `twists` | `tune.js` |
| How many links and dyed ends | `dress` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `from` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |
| Colors, dyes and the tags on linked pieces | `LOOKS`, `DYES`, `twin` (and `tag` in `shared/twists.js`, so the card matches) | `index.html` |

The boards are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Knot.level(n)` for levels 1 to 300.
