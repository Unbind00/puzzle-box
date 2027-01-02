# Light beams

Turn the mirrors until every gem is lit by its own color.

## How to play

- Tap a mirror to turn it.
- Light bounces off mirrors and stops at walls, lamps and gems.
- Both sides of a mirror reflect, so two beams can share one.
- **Undo** puts the board back exactly as it was before the last tap. There are 5 per level. Tapping a mirror again is free.
- **Restart** puts the level back as it began, and refills the undos but not the hints. The button turns into a red Confirm first, unless the owl woke up.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Splitter** | Half the light goes straight on and half turns, so one lamp has to light two gems |
| 31 | **Linked mirrors** | Mirrors with the same letter turn together, so fixing one beam can break another |
| 51 | **Two-color gem** | Needs both of its colors at the same time, so two beams have to meet there |
| 81 | **Colored glass** | Only light of the same color gets through |
| 121 | **Sleeping owl** | If any light touches it, the level is lost and has to be restarted |

Each twist first shows up alone on an easy level. After that they mix:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 20% | 80% | | |
| 31–50 | 15% | 85% | | |
| 51–80 | 10% | 60% | 30% | |
| 81–150 | 5% | 40% | 45% | 10% |
| 151–250 | | 25% | 45% | 30% |
| 251–300 | | 15% | 40% | 45% |

## The owl

Light moves the moment a mirror is tapped, so on owl levels the **order** of taps matters too. Waking it shows a red "You woke the owl" bar, and only Restart works, not Undo.

- Every owl is asleep at the start, and there is always a safe order of taps.
- Doing the right taps in any old order wakes it at least a quarter of the time, so it is worth planning.
- Hints only ever suggest a safe tap.

## What makes a level fair

1. **One answer.** Every level has exactly one, counting only the mirrors that light touches.
2. **No getting stuck.** Apart from waking an owl, any tap can be taken back by tapping again.
3. **Beams depend on each other.** A beam often has several ways to its gem, and only one of them leaves room for the others.
4. **Not too much to look at.** One beam never has more than 12 ways to its gem, and boards stop at 7 wide and 9 tall.

## How it scales

| Levels | Board size | Beams fixed: typical | Hard levels | Breathers | Ways per beam |
|---|---|---|---|---|---|
| 1–15 | 5×5 to 5×6 | 2 |  |  | 1.7 |
| 16–30 | 5×6 to 6×6 | 5 | 8 | 2 | 2 |
| 31–50 | 6×6 to 6×7 | 8 | 12 | 3 | 2.7 |
| 51–80 | 6×7 to 6×8 | 12 | 16 | 5 | 3.4 |
| 81–150 | 6×8 to 7×8 | 20 | 31 | 9 | 3.8 |
| 151–200 | 7×8 to 7×9 | 32 | 53 | 12 | 4.3 |
| 201–250 | 7×8 to 7×9 | 42 | 69 | 20 | 4.6 |
| 251–300 | 7×8 to 7×9 | 46 | 66 | 16 | 4.8 |

"Beams fixed" is how many times a pretend player would have to put a beam right if they did one at a time without thinking about the others. A person who plans ahead needs far fewer. Use it to compare levels.

- **Why the old game was easy:** nearly every beam had one way to its gem and could be done on its own, so bigger boards only meant more small jobs.
- **Rhythm:** from level 20, every tenth level is a hard one (aimed at 1.5×) and the next is a breather (0.45×). Levels ending in 5 are a little harder (1.2×).
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again in other colors, flipped left to right every other time.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Board sizes, and how many lamps | `size`, `lamps` | `tune.js` |
| How many twists a level has, and which | `mix`, `twists` | `tune.js` |
| How many ways a beam may have, and how many mirrors | `climb` | `tune.js` |
| How often a careless order wakes the owl | `begin` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `from` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |
| How everything looks | `gem`, `OWL`, `PLAIN`, `SPLIT`, `LINK` | `index.html` |

The levels are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Rays.level(n)` for levels 1 to 300.
