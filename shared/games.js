// Every box and game in the app. The home page and the box pages are drawn from this list, so to add a game:
// 1. add a line for it here, 2. put its files in games/, in a folder with its name inside its box's folder (Juice bar is in games/sorting/juice-bar),
// 3. add its icon to icons.js and its instructions to how.js, 4. add its files to sw.js. id is what its progress is
// saved under, so never change that, even if the game gets a new name.
// soon: true shows it as coming soon and leaves it out of the totals. pills: any of the names in PILLS, for what is new
// about a game. bar is a brighter color for the progress page, for games whose own is too dark there. block is the toy block: top, left and right faces.
const PILLS={soon:'Coming soon',fresh:'Newly released',harder:'Difficulty changed',mechanics:'New mechanics'};
const BOXES=[
 {id:'sorting',name:'Sorting Games',about:'Put everything in its place',back:'#c93a24',ink:'#fff6ea',
  block:[['#f9c922','circle','#c03a26'],['#2f74ea','star','#fff'],['#2fae4e','heart','#fff']],
  games:[
   {id:'carousel',name:'Carousel',about:'Send bags round the belt to the right trolley',back:'#f6c21c',ink:'#1c1a17',pills:['harder','mechanics']},
   {id:'juice',name:'Juice bar',about:'Pour until every glass holds one juice',back:'#5b1d4f',ink:'#ffeef6',bar:'#93308a',pills:['harder','mechanics']},
   {id:'chomp',name:'Critter chomp',about:'Send hungry critters to eat the candy picture',back:'#93dcc6',ink:'#0c3a33',pills:['fresh']},
   {id:'parking',name:'Parking jam',about:'Slide cars aside to free the red one',back:'#7cc46a',ink:'#12300f',pills:['harder','mechanics']}]},
 {id:'connecting',name:'Connecting Games',about:'Join lines, ropes and light',back:'#1c7a52',ink:'#f1fff7',
  block:[['#ffb3cf','diamond','#7a1f4b'],['#f58220','hexagon','#fff'],['#8a45c9','triangle','#ffd45c']],
  games:[
   {id:'metro',name:'Metro',about:'Join matching stations and fill the map',back:'#fbfaf5',ink:'#16244f',pills:['harder','mechanics']},
   {id:'loose-ends',name:'Loose ends',about:'Turn the ropes until every end is joined',back:'#c03a26',ink:'#fff6ea',pills:['harder','mechanics']},
   {id:'beams',name:'Light beams',about:'Turn mirrors to light every gem',back:'#2b3553',ink:'#eef2ff',bar:'#56689c',pills:['harder','mechanics']}]},
 {id:'number',name:'Number Games',about:'Logic and math puzzles',back:'#2456b8',ink:'#f4f8ff',
  block:[['#fff','1','#c93a24'],['#ffd45c','2','#16244f'],['#ff9a6b','3','#16244f']],
  games:[
   {id:'sudoku',name:'Sudoku',about:'Each number once in every row, column and box',back:'#2c3590',ink:'#f1f3ff',bar:'#4a56d0',pills:['harder']},
   {id:'cross',name:'Cross out',about:'Strike numbers until every total matches',back:'#f59ab5',ink:'#3b1023',pills:['harder','mechanics']},
   {id:'make',name:'Number crunch',about:'Join numbers to hit the target',back:'#0f6a70',ink:'#f3fbf5',pills:['harder','mechanics']},
   {id:'pyramid',name:'Pyramid',about:'Each stone is the sum of the two below',back:'#f0823a',ink:'#3d1a05',pills:['harder','mechanics']},
   {id:'kakuro',name:'Kakuro',about:'Make every line add up to its clue',back:'#cdb8f5',ink:'#2a1650',pills:['harder']},
   {id:'balance',name:'Balance',about:'Work out what each shape weighs',back:'#f3e7c9',ink:'#3a2c14',pills:['harder','mechanics']}]},
 {id:'memory',name:'Memory Games',about:'Look closely, then remember',back:'#f4bd1a',ink:'#2a1d00',
  block:[['#ff8f7d','?','#fff'],['#7a49c4','eyes','#fff'],['#1d7fa3','star','#ffd45c']],
  games:[
   {id:'pairs',name:'Monster match',about:'Find the matching monsters',back:'#79c4ee',ink:'#0d2c4d',pills:['harder','mechanics']},
   {id:'echo',name:'Echo',about:'Repeat the pattern as it grows',back:'#2a1f57',ink:'#f0ebff',bar:'#5a44b8',pills:['harder','mechanics']},
   {id:'way',name:'Frog trail',about:'Follow the frog across the pond',back:'#1d7fa3',ink:'#eafaff',pills:['harder','mechanics']},
   {id:'flash',name:'Number flash',about:'Tap the hidden numbers in order',back:'#f27d6e',ink:'#3d100b',pills:['harder','mechanics']},
   {id:'shells',name:'Shell game',about:'Follow the ball as the cups move',back:'#6d3fae',ink:'#f6eeff',pills:['harder','mechanics']}]}
];
