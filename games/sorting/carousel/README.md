# Carousel

Send bags round the belt and load every trolley without jamming it.

## How to play

- Tap a chute to send its front bag onto the belt.
- A trolley picks up bags of its own color. When it is full it leaves, and the next one in **Next** takes its place.
- Bags nobody wants yet keep riding, and each one uses up a tray. If every tray is full and nothing can be picked up, the belt jams.
- When two trolleys want the same color, the one on last call takes it first, then the one with the fewest empty seats.
- **Undo** puts everything back exactly as it was before the last tap. There are 5 per level.
- **Restart** puts the level back as it began, and refills the undos but not the hints. The button turns into a red Confirm first, unless the level is lost, or stuck with no undos left.

## The twists

| From level | Twist | What it means |
|---|---|---|
| 16 | **Trolley sizes** | Trolleys take two, three or four bags. Next shows how many |
| 31 | **Tied bags** | Two strapped bags go together. Both have to be in front, and they need two free trays |
| 51 | **Locked chute** | Opens after that many trolleys have left |
| 81 | **Mixed trolley** | Takes one bag of each color it shows |
| 121 | **Last call** | Leaves after that many more taps. If it isn't full by then, the level is lost |

Each twist first shows up alone on an easy level. After that they mix:

| Levels | None | One | Two | Three |
|---|---|---|---|---|
| 16–30 | 20% | 80% | | |
| 31–50 | 15% | 85% | | |
| 51–80 | 10% | 60% | 30% | |
| 81–150 | 5% | 40% | 45% | 10% |
| 151–250 | | 25% | 45% | 30% |
| 251–300 | | 15% | 40% | 45% |

These are what the level maker aims for, so the real share in a range can be a little different.

## Hidden bags

About one level in five after level 24 has a few bags that show a **?** until they reach the front. They are never on a hard level or the breather after it, and never on a strapped bag.

## The belts

There are six shapes, each with its own rail color: **classic**, **arch**, **dip**, **corner**, **hexagon** and **hat**. Every six levels use each shape once, and the same shape never comes twice in a row. A level with four trolleys only fits in some of them, so it may borrow one. The shape doesn't change how hard a level is.

## What makes a level fair

1. **It can be finished.** Every level has been solved from the start.
2. **The end is clear.** The moment a level can't be finished any more, the red bar says so.
3. **A missed last call is a loss.** The bar says "The trolley left too soon", and only Restart works, not Undo.

## How it scales

| Levels | Trolleys | Bags | Chutes | Tries: typical | Hard levels | Breathers |
|---|---|---|---|---|---|---|
| 1–15 | 4–7 | 12–21 | 3–4 | 1 | | |
| 16–30 | 8–9 | 22–31 | 4–5 | 3 | 5 | 2 |
| 31–50 | 9–11 | 27–33 | 4–6 | 7 | 15 | 3 |
| 51–80 | 10–12 | 30–36 | 4–6 | 19 | 53 | 5 |
| 81–150 | 11–14 | 33–42 | 5–6 | 82 | 248 | 9 |
| 151–250 | 12–15 | 36–45 | 5–6 | 503 | 2,441 | 20 |
| 251–300 | 12–15 | 36–45 | 5–6 | 991 | 5,402 | 30 |

"Tries" is how many goes a pretend player would need who sends whatever looks useful and never plans ahead. A person who reads Next and plans needs far fewer. Use it to compare levels.

- **Why the old game felt uneven:** it was easy up to level 10, jumped at 15, and was random after 33, so level 40 could be as hard as level 300.
- **Rhythm:** from level 20, every tenth level is a hard one and the next is a breather. Levels ending in 5 are a little harder.
- **Ceiling:** level 250. It doesn't get harder after that.
- **After level 300,** levels 151–300 come round again in other colors, with the chutes the other way round every other time.

## What to change

| To change | Look for | In |
|---|---|---|
| How fast it gets harder, and the ceiling | `goal` | `tune.js` |
| Trolleys, chutes, colors, hidden bags | `build` | `tune.js` |
| How many twists a level has, and which | `mix`, `twists` | `tune.js` |
| What the card says about a new twist, and its picture | `NEWS` in `rules.js`, `PICS` in `shared/twists.js` | both |
| Which level introduces a twist | `NEWS` in `rules.js` **and** `from` in `tune.js` | both |
| Which levels get the red Hard level tag | `hard` | `rules.js` |
| Belt shapes and their colors | `L` | `belts.js` |
| How everything looks | `bag`, `cartArt`, `clock` | `index.html` |

The levels are ready made, so **a change in `tune.js` does nothing until `levels.js` is built again**. That means loading `shared/kit.js`, `rules.js` and `tune.js`, and calling `Load.level(n)` for levels 1 to 300.
