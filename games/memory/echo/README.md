# Echo

Watch the pattern, then tap it back. Each round it gets one step longer.

## How to play

- Watch the tiles light up, then tap them in the same order.
- A level has three rounds (two on level 1, four on hard levels from 60). Each round plays the pattern from the start, with one more step.
- From level 6 there are three **hearts** for the whole level. A slip costs one, shows the tile it should have been, and the round plays again. You never go back to an earlier round.
- **Hint** plays the round again without losing a heart. There are 3 per level.
- **New puzzle** makes a new pattern and fills the hearts again. The button turns into a red Confirm first, unless you are out of hearts. After running out of hearts, the hints come back too, and after running out twice on a level there is one extra heart.
- Finish without a slip or a hint to get a **star** on the list of levels.

Patterns are made fresh every time.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 6 | **Hearts** | A slip costs one. Out of hearts means a new pattern |
| 11 | **Double tap** | A tile with ×2 on it counts twice |
| 26 | **Two at once** | Two tiles light up together. Tap both, in any order |
| 46 | **Moving tiles** | Two tiles trade places between rounds. Four can move from level 151 |
| 71 | **Backwards finale** | The last round is tapped from the end to the start |
| 101 | **Encore** | A sign flashes, and the last three steps come again. A double tap or two at once counts as one of the three |
| 131 | **Trading jobs** | Two colors swap jobs. When one lights up, tap the other. The sign stays on screen |

Each one shows up alone first, on a short pattern. After that they mix, with two rules:

1. **Only one of Moving tiles, Backwards finale and Trading jobs at a time,** because they all change how you answer.
2. **Never an Encore and a Backwards finale together,** because nobody could say which way round the encore goes.

At least half of the steps in a pattern are always plain ones.

## How it scales

"To remember" is a guess at how much there is to hold on to, where 1 is one plain step. It is only good for comparing levels with each other.

| Levels | Steps | Taps | To remember | Hard levels | Breathers |
|---|---|---|---|---|---|
| 1–5 | 3–5 | 4 | 3.9 |  |  |
| 6–15 | 4–6 | 6 | 5.6 |  |  |
| 16–30 | 5–7 | 7 | 6.6 | 7.7 | 5.3 |
| 31–50 | 4–7 | 7 | 7.1 | 8.3 | 5.8 |
| 51–100 | 5–8 | 8 | 8.0 | 9.0 | 6.6 |
| 101–150 | 5–8 | 9 | 8.8 | 9.8 | 7.4 |
| 151–200 | 5–8 | 9 | 9.5 | 10.5 | 8.2 |
| 201–250 | 6–9 | 10 | 10.1 | 11.1 | 8.8 |
| 251–300 | 6–9 | 10 | 10.4 | 11.3 | 9.1 |

- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder from 25.
- **Tiles:** 4 at first, 6 from level 8 and 9 from level 61.
- **Speed:** a tile lights up for 0.54 seconds on level 1, and never for less than 0.34.
- **Ceiling:** level 250. Later levels keep coming with new mixes, but don't get harder.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `aim` | `rules.js` |
| How much each twist adds | `load` | `rules.js` |
| Which levels have which twists | `FROM`, `twists` | `rules.js` |
| Tiles, speed and how many signs there can be | `level` | `rules.js` |
| How many rounds | `size` | `rules.js` |
| How many hearts | `hearts` | `rules.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |

There is no `levels.js`. Each level is worked out from these when it opens: of all the lengths and signs it could have, it gets one that comes close to `aim`.
