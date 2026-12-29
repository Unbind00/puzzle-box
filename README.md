# Puzzle Box

Ad-free puzzle games in one web app, sorted into boxes. Open the site in Safari, then Share > Add to Home Screen.

## Color Box

- **Carousel**: send bags round a belt to matching trolleys without jamming it
- **Juice bar**: pour until every glass holds one juice
- **Metro**: join matching stations and fill the whole map
- **Loose ends**: turn rope pieces until every end is joined
- **Parking jam**: slide cars aside to free the red one
- **Light beams**: turn mirrors to light every gem
- **Critter Chomp** (coming soon): send critters round a candy picture to eat their own color

## Number Box

- **Sudoku**: each number once in every row, column and box
- **Cross out**: strike numbers until every total matches
- **Number crunch**: join numbers to hit the target
- **Pyramid**: each stone is the sum of the two below
- **Kakuro**: make every line add up to its clue
- **Balance**: work out what each shape weighs

## Memory Box

- **Pairs**: find the matching monsters
- **Echo**: repeat the pattern as it grows
- **Switcheroo**: spot the difference on the tray
- **Way back**: follow the frog across the pond
- **Number flash**: tap hidden numbers in order
- **Shell game**: follow the ball as the cups move

Progress is saved on the device. `kit.js` and `kit.css` are shared, `how.js` holds the How to play text; each game's rules are in its own `.js` file. Critter Chomp's pictures are in `candy.js` and its tuned levels in `chomp-levels.js`, which `node tune.js 1 500` works out.

## Adding a game

Add it to the list in `games.js`, and the home page and box pages update themselves. It also needs an icon in `icons.js`, instructions in `how.js`, and its files listed in `sw.js`.
