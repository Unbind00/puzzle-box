# Parking jam

Slide cars out of the way until the red one can drive out.

## How to play

- Drag a car or truck to slide it. It only moves along its own line, never sideways.
- The red car leaves through the gap on the right.
- The top line shows the fewest moves the level can be done in. You don't have to match it.
- Striped cars are the ones that have to leave. No other car has stripes.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Planters** | Fixed blocks that never move |
| 31 | **One-way cars** | Only move the way their arrow points, and can't back up |
| 51 | **Towed cars** | Two cars joined by a bar move together, so both need room |
| 81 | **Two cars out** | A blue striped car has to leave too, at the top or bottom. Its space is free once it has gone |
| 121 | **Gate** | The red car can only leave while the key car is parked on the key spot |

Each twist first shows up on an easier level, alone. Later levels mix up to three. From level 91 some lots are 7 by 7 squares instead of 6 by 6.

## What makes a level fair

1. **It can always be solved.** The computer finds the shortest way out of every lot.
2. **Every twist matters.** Take one away and the level gets shorter, or for a one-way car, moving it too soon can spoil the level.
3. **Harder means more planning, not more moves.** No level needs more than 26 moves.
4. **The key spot is in plain sight** at the start, with nothing parked on it.
5. **You are told when it can't be done any more.** Only one-way cars can cause that. A red bar says so right away, and Undo or Restart fixes it.

## How it scales

A pretend player rates each level. They see the way out from seven moves away. Before that they go for whatever leaves the fewest cars in the way, and they remember where they have been. The rating is how many moves they need on average, so a level rates high when the move that looks right is wrong. Use it to compare levels, not to guess what a real person needs.

| Levels | Lots | Twists | Typical fewest moves | Typical rating |
|---|---|---|---|---|
| 1–15 | 6×6 | none | 8 | 9 |
| 16–30 | 6×6 | 0–1 | 11 | 32 |
| 31–50 | 6×6 | 0–1 | 12 | 68 |
| 51–100 | 6×6 | 0–2 | 14 | 126 |
| 101–150 | 6×6, about 35% 7×7 | 0–2 | 14 | 186 |
| 151–200 | 6×6, about 35% 7×7 | 1–3 | 15 | 224 |
| 201–250 | 6×6, about 45% 7×7 | 1–3 | 16 | 282 |
| 251–300 | 6×6, about 40% 7×7 | 1–3 | 14 | 317 |

- **Rhythm:** from level 20, every tenth level is a hard one (1.5× the rating) and the next is a breather (0.45×). Levels ending in 5 are a little harder (1.2×).
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again, turned upside down every other time and always in other colors.
- **The old game** had 3,000 levels picked by fewest moves. It was hardest around levels 400–800 and got easier after that, with no twists and no hard levels.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Hard levels and breathers | the last line of `goal` | `tune.js` |
| The most moves a level may need | `most` | `tune.js` |
| When the bigger lots start | `size` | `tune.js` |
| How often twists show up and mix | `twists` | `tune.js` |
| How many cars, planters and one-way cars | `deal` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `from` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |
| Colors of the cars | `PAINT` | `index.html` |

The levels are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Lots.level(n)` for levels 1 to 300. Hard mixes take a while, so it helps to pass `keep` and save every good lot it meets for other levels.
