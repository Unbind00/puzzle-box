# Monster match

Find the two cards of every monster.

## How to play

- Tap two cards to turn them over. If the monsters match, they stay up. If not, they turn back.
- From level 6 there are **hearts**, above the cards. A miss costs one only if it didn't have to happen. See below.
- **Hint** gives away one pair for a moment, best one you have seen before. If a card is already turned over, it shows that card's match. There are 3 per level.
- **New puzzle** deals different cards and fills the hearts again. The button turns into a red Confirm first, unless you are out of hearts. After running out of hearts, the hints come back too.
- Finish without a slip or a hint to get a **star** on the list of levels.

The cards are dealt fresh every time, so no two games are the same.

## Hearts

A miss is a **slip**, and costs hearts, when:

- the match of the first card had been turned over before (1 heart), or
- the card was a grump that had been turned over before (2 hearts).

Every other miss is free. Someone who remembers everything never loses a heart, however the cards fall, so losing is never bad luck. (Chameleons and lookalikes can fool the eye, but never the rule.) When the hearts run out, a red bar says so, the match shows with a yellow edge, and only New puzzle works.

A card under another one can't be reached, so missing it is free, even if it was seen before.

How many hearts a level has follows a simple rule: 5, and 4 from level 101. One less on hard levels, and one more when there are grumps. After running out twice on the same level, there is one extra.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 6 | **Hearts** | A miss costs a heart only if the match had been seen |
| 11 | **Streak** | Three pairs in a row win a heart back. Any miss starts it over. A pair from a hint doesn't count |
| 16 | **Grumps** | A card with no match. Meeting one is free and ends the turn. Waking the same one again costs two hearts |
| 36 | **Lanterns** | Match the two lanterns, and the cards around them light up for a moment. Those don't count as seen |
| 51 | **Stacked cards** | There is another card underneath. Match the top one to get to it |
| 76 | **Curtain** | The last two rows are hidden. Finding 3 to 5 pairs opens it. A match behind it can't be reached, so missing it is free |
| 121 | **Joker** | Matches any card once. That card's real match joins in, even from under a card or behind the curtain |
| 161 | **Chameleons** | Change color every time they turn over. Body, hat and eyes stay, and nobody else has the same ones |

Hearts and the streak stay for good. Each of the others shows up alone first. After that they mix, never more than three at once. A joker always comes with grumps or stacks, except on level 121. From level 150 there are always stacks or a curtain, except on breathers:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 27% | 73% |  |  |
| 31–50 | 5% | 85% | 10% |  |
| 51–100 |  | 40% | 48% | 12% |
| 101–200 |  | 29% | 42% | 29% |
| 201–300 |  | 8% | 49% | 43% |

## What makes a level fair

1. **It can always be finished.** Every deal with stacks or a curtain is checked, and taking a pair never blocks another one. Enough pairs to open the curtain are always in front of it.
2. **Cards never move.** What was seen in a place stays there until it is matched.
3. **Grumps and the joker are never in a stack.**
4. **Cards stay big.** There are never more than 30 places. More to remember comes from stacks, not from smaller cards.

## How it scales

"Gets through" is how often a made-up player finishes the level without hints. That player forgets things now and then. It is only good for comparing levels with each other: real people may do better or worse.

| Levels | Cards | Turns | Gets through | Hard levels | Breathers |
|---|---|---|---|---|---|
| 1–5 | 6–16 | 10 | no hearts |  |  |
| 6–15 | 16–20 | 17 | 98% |  |  |
| 16–30 | 12–25 | 17 | 93% | 78% | 98% |
| 31–50 | 12–30 | 22 | 87% | 73% | 98% |
| 51–100 | 16–38 | 27 | 80% | 65% | 94% |
| 101–150 | 20–36 | 27 | 69% | 55% | 82% |
| 151–200 | 24–38 | 34 | 63% | 50% | 75% |
| 201–250 | 20–42 | 35 | 57% | 45% | 72% |
| 251–300 | 20–42 | 36 | 55% | 40% | 68% |

- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder from 25.
- **Lookalikes:** monsters come in 8 colors at first, 6 from level 8, 5 from level 31 and 4 from level 101, sometimes one less, so more of them look alike.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** the shapes of levels 151–300 come round again, with new cards.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, the ceiling, the number of cards and colors | `aim` | `tune.js` |
| How forgetful the made-up player is | `FORGET`, `BLUR`, `MIX`, `GLANCE` | `tune.js` |
| Which board sizes a level can get | `level` | `tune.js` |
| How many hearts a level has | `hearts` | `rules.js` |
| Which levels have which twists | `FROM`, `twists` | `rules.js` |
| What counts as a slip | `turn` | `rules.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

`levels.js` only holds the shape of each level: columns, rows, pairs, grumps, colors, lanterns, curtain rows, pairs that open the curtain, joker and chameleons. **A change to `tune.js`, `twists`, `hearts` or `turn` needs it built again.** Load `shared/kit.js`, `rules.js` and `tune.js`, and call `Shape.level(n)` for levels 1 to 300.
