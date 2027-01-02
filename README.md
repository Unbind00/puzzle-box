# Puzzle Box

Ad-free puzzle games in one web app, sorted into groups. Open the site in Safari, then Share > Add to Home Screen.

## Sorting Games

- **[Carousel](games/sorting/carousel/README.md)**: send bags round a belt to matching trolleys without jamming it
- **[Juice bar](games/sorting/juice-bar/README.md)**: pour until every glass holds one juice
- **[Critter chomp](games/sorting/critter-chomp/README.md)**: send critters round a candy picture to eat their own color
- **[Parking jam](games/sorting/parking-jam/README.md)**: slide cars aside to free the red one

## Connecting Games

- **[Metro](games/connecting/metro/README.md)**: join matching stations and fill the whole map
- **[Loose ends](games/connecting/loose-ends/README.md)**: turn rope pieces until every end is joined
- **[Light beams](games/connecting/light-beams/README.md)**: turn mirrors to light every gem

## Number Games

- **[Sudoku](games/number/sudoku/README.md)**: each number once in every row, column and box
- **[Cross out](games/number/cross-out/README.md)**: strike numbers until every total matches
- **[Number crunch](games/number/number-crunch/README.md)**: join numbers to hit the target
- **[Pyramid](games/number/pyramid/README.md)**: each stone is the sum of the two below
- **[Kakuro](games/number/kakuro/README.md)**: make every line add up to its clue
- **[Balance](games/number/balance/README.md)**: work out what each shape weighs

## Memory Games

- **[Monster match](games/memory/monster-match/README.md)**: find the matching monsters
- **[Echo](games/memory/echo/README.md)**: repeat the pattern as it grows
- **[Frog trail](games/memory/frog-trail/README.md)**: follow the frog across the pond
- **[Number flash](games/memory/number-flash/README.md)**: tap hidden numbers in order
- **[Shell game](games/memory/shell-game/README.md)**: follow the ball as the cups move

A game with a link has its own page covering its rules, twists and difficulty. The others get one as they are reworked.

Progress is saved on the device. **Your progress**, at the top of the home page, lists every game with the most levels completed first. It is a bar graph: each row fills up with the game's color, and the longest one is full.

## Where things are

| Folder | What is in it |
|---|---|
| `index.html`, `sorting.html`, `connecting.html`, `number.html`, `memory.html` | The home page and the page for each group, called a box in the code |
| `games/sorting/`, `games/connecting/`, `games/number/`, `games/memory/` | The games in each group, with one folder per game, named after the game |
| `progress.html` | Your progress: a bar graph of the levels completed in every game |
| `shared/` | What every game uses: the header, buttons, saving, hints and undos (`kit.js`), How to play text (`how.js`), icons, pictures for new twists (`twists.js`), the check for levels that can't be finished any more (`judge.js`), the game list (`games.js`), what the What's new card says (`updates.js`), styles and fonts |
| `404.html` | Sends old addresses to the new ones, for games that moved or got a new name |
| `sw.js` | Keeps a copy of the app on the phone so it works offline. It lists every file |

Inside a game's folder:

| File | What it does |
|---|---|
| `index.html` | The game's page: drawing, taps and messages |
| `rules.js` | How the game works and how its levels are made |
| `levels.js` | Ready-made levels, for games that have them |
| `tune.js` | The tool that made those levels. The app never loads it |
| `README.md` | The rules and difficulty in plain words. Added as each game is reworked, and linked from the list at the top of this page |

The levels of Critter chomp, Sudoku, Kakuro, Cross out, Pyramid, Balance and Monster match come from the `tune.js` in each game's folder. Their READMEs say how.

## Adding a game

1. Add it to the list in `shared/games.js`. The home page and group pages update themselves.
2. Put its files in its group's folder in `games/`, in a folder with the game's name in lower case and dashes for spaces.
3. Add an icon in `shared/icons.js` and instructions in `shared/how.js`. If the game brings in twists as it goes, give it a `NEWS` list and draw each one in `shared/twists.js`. Load `twists.js`, pass `news` to `kit` and call `ui.meet(L)` after opening a level, and the card that explains each twist shows by itself.
4. List its files in `sw.js`.

## When a level can't be solved any more

In games where a wrong move can make a level impossible, a red "Can't be solved from here" bar shows over the buttons, the board fades, and Undo stands out (or Restart, when the undos are used up). It stays until the level can be solved again. It works in Juice bar, Number crunch, Parking jam, Carousel and Critter chomp. Metro and Loose ends don't need it, because every move there can be taken back by playing on. Sudoku, Kakuro, Cross out, Pyramid and Balance don't have it either: a wrong number or strike can always be taken back, and pointing it out would give the answer away.

In Light beams, waking an owl loses the level outright. The same bar says "You woke the owl", and only Restart works. Carousel does the same when a last call trolley leaves before it is full, and Monster match, Echo, Frog trail and Number flash when the hearts run out. A game does that with `ui.stuck(true, [what happened, what to do])`.

Most games show it right after the move that caused it. Number crunch waits until there is at most one step left, so that guessing and undoing doesn't pay.

To add it to a game, give its `rules.js` a `dead(L, position)` that answers true, false, or null for not sure, pass `judge` with the name of the rules to `kit`, and call `ui.check(L, position)` after every change. `dead` must only say true when it is certain. It runs in the background (`shared/judge.js`), so it can't make the game stutter.

## Labels on a game

`pills` in `shared/games.js` sets the labels in the menu: `fresh` (Newly released), `harder` (Difficulty changed) and `mechanics` (New mechanics). `soon:true` shows Coming soon and keeps the game closed.

## Telling players about an update

The home page shows a What's new card once after an update. To announce one, add an entry at the top of the list in `shared/updates.js`, with the next number and a short line for each game that changed. News that isn't about one game goes in `more`, and shows under the title Across the box.

The card lists every update and scrolls, and it is the same size every time. Updates someone hasn't seen yet are under Latest. Someone new to the app doesn't get the card by itself. The What's new button on the home page opens it any time.

Before it, a "Games are changing" note says the app is in beta. That one shows each time the app is opened, to everyone. Its words are in `shared/menu.js`.

## Hints and undos

Every level comes with 3 hints, and 5 undos in the games that have Undo. Restarting gives the undos back but not the hints, and the button turns into a red Confirm first. It skips that when restarting is the only way on: the level is lost, or it can't be solved any more and the undos are used up. The memory games have New puzzle instead, which deals a different one and asks the same way. Both numbers are at the top of `shared/kit.js` (`HINTS` and `UNDOS`).
