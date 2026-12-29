# Juice bar

Pour juice between glasses until every glass holds one color.

## How to play

- Tap a glass to pick it up, then tap where to pour it.
- Juice only pours onto the same color, or into an empty glass, and only if there is room.
- All of the top color pours at once, as far as it fits.
- A glass holds four measures.
- **Undo** puts the board back exactly as it was before the last pour. There are 5 per level.
- **Restart** puts the level back exactly as it began, and refills the undos but not the hints.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Short glass** | One of the two empty glasses only holds two measures, so no color can be finished in it |
| 31 | **Hidden colors** | A "?" shows its color when it reaches the top. Undo or Restart hides it again if it was hidden then |
| 51 | **Corked glass** | Can't be used until you finish a color. The number on the cork says how many are left |
| 81 | **Order** | The colors at the top of the screen have to be finished first, in that order |

Each twist first shows up alone on an easy level. Two can meet from level 60, and three from level 150. Some levels have no twist.

## What makes a level fair

1. **It can always be solved.** Every level has been checked.
2. **Two empty glasses, always.** One may be short. With only one, most boards can't be solved at all.
3. **Undo and Restart are exact.** Undo puts the board back as it was before the pour, and Restart as it was at the start, so a color uncovered since then is hidden again.
4. **No silent dead ends.** As soon as a pour makes the level impossible, a red bar says so. The check is `dead` in `rules.js`, and it tries every pour there is before saying it.
5. **Not too long.** Ten colors at most. The old game went to twelve.

## How it scales

The win rate belongs to a pretend player who looks three pours ahead and never undoes anything. A real person does better, so use it to compare levels.

It was set by a real player: the old level 13, with 7 colors, felt easy, and the pretend player wins that about 90% of the time.

| Levels | Colors | Typical win rate | Typical pours |
|---|---|---|---|
| 1–15 | 3–7 | 100% | 17 |
| 16–30 | 5–8 | 95% | 24 |
| 31–50 | 6–9 | 84% | 28 |
| 51–80 | 6–9 | 78% | 30 |
| 81–150 | 5–10 | 65% | 29 |
| 151–250 | 5–10 | 50% | 30 |
| 251–300 | 5–10 | 45% | 31 |

- **Fewer colors can still be harder:** a level with several twists gets fewer colors to make up for it.
- **Rhythm:** from level 20, every tenth level is a hard one (about two thirds of the usual win rate) and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again with different colors and the glasses moved.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Hard levels and breathers | the last line of `goal` | `tune.js` |
| How many colors | `colors` | `tune.js` |
| Which twists appear, and how many together | `twists` | `tune.js` |
| How much is hidden, how many corks and orders | `deal` | `tune.js` |
| Longest level allowed | `pours>38` in `level` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `from` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |

The levels are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Bar.level(n)` for levels 1 to 300. Then check that every level can still be solved.
