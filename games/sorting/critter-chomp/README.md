# Critter chomp

Send hungry critters round a candy picture until every candy is eaten.

## How to play

- Tap a critter at the front of a line to send it round. It eats candy of its own color, but only pieces with nothing in the way.
- Its number is how many it can eat. When it is full it goes home.
- If it comes back still hungry, it waits in a spot. Tap it to send it out again.
- You don't have to wait for a critter to come back. Tap another one and it follows down the path.
- **Undo** puts everything back exactly as it was before the last send. There are 5 per level.
- **Restart** puts the level back as it began, and refills the undos but not the hints. The button turns into a red Confirm first, unless the level is stuck with no undos left.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Mystery critters** | A "?" shows its color when it reaches the front |
| 31 | **Linked critters** | Two go together, and each keeps a spot until both are full |
| 46 | **Wrapped candy** | Takes two bites. The first only takes the wrapper off |
| 61 | **Walls** | Break when the candy beside them is eaten |
| 81 | **Big blocks** | Need as many bites as their number |
| 101 | **Fenced side** | Nobody can eat from that side until someone eats the key |
| 121 | **Picky critters** | Only eat from the side with the red line |
| 151 | **Locked spot** | The last waiting spot opens after that many critters are full |

Each twist first shows up alone on an easy level. After that they mix, never more than three at once:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 20% | 80% | | |
| 31–50 | 15% | 85% | | |
| 51–80 | 10% | 60% | 30% | |
| 81–150 | 5% | 40% | 45% | 10% |
| 151–250 | | 25% | 45% | 30% |
| 251–300 | | 15% | 40% | 45% |

Mystery critters are never on a hard level or the breather after it. Where they do show up, about one in five of the critters that could be hidden is.

## What makes a level fair

1. **It can be finished.** Every level has been solved from the start.
2. **Timing never matters.** The same sends in the same order always end the same way, however fast they are tapped. A critter that would change what the ones ahead of it eat stands by the start for a moment before it sets off (`tap` in `rules.js`).
3. **The end is clear.** The red bar shows as soon as the game knows the picture can't be finished. On about 1% of positions there are too many ways to check, and then it stays quiet until it is sure.

## How it scales

| Levels | Grid | Critters | Tries: typical | Hard levels | Breathers |
|---|---|---|---|---|---|
| 1–15 | 8 to 12 across | 7–15 | 1 | | |
| 16–30 | 12 | 12–18 | 1.5 | 1.2 | 1.3 |
| 31–50 | 12, then 14 from 40 | 13–21 | 2.6 | 4 | 1.7 |
| 51–80 | 14 | 15–22 | 5 | 10 | 2 |
| 81–150 | 16 from 82, 18 from 101 | 20–31 | 14 | 31 | 4 |
| 151–250 | 20, then 22 from 221 | 23–40 | 44 | 150 | 7 |
| 251–300 | 22 | 27–41 | 95 | 410 | 10 |

"Tries" is how many goes a pretend player would need who sends whatever looks useful and never plans ahead. A person who plans needs far fewer. Use it to compare levels.

- **Pictures:** every one of the 300 levels has its own.
- **Length:** no level needs more than 80 sends.
- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again in other colors.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Lines, waiting spots, how much critters eat | `level`, `deal` | `tune.js` |
| Which levels have which twists | `FROM`, `mix`, `twists` | `rules.js` |
| Walls, wrappers, blocks and borders on a picture | `look` | `rules.js` |
| The small pictures, candy by candy | `CANDY` | `candy.js` |
| The big pictures, described as shapes so they fit any grid | `SHAPES` | `candy.js` |
| How big the grid is on each level | `look` | `rules.js` |
| The most sends a level may need | `LONG` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |
| How fast critters walk | `PACE` | `index.html` |

The lines of critters are ready made, so **a change to `tune.js`, `look`, `twists` or the pictures needs `levels.js` built again**. That means loading `shared/kit.js`, `candy.js`, `rules.js` and `tune.js`, and calling `Feast.level(n)` for levels 1 to 300. Give it more time, or a spare picture with `alt`, when a level comes out too easy.
