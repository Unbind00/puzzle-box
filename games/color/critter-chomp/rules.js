// Critter Chomp: rules, and the picture for each level. The pictures are in candy.js. The lines of critters are ready made,
// in levels.js; tune.js is the tool that made them.
//
// A critter walks once around the picture, passing every row and column from outside. At each one it looks in at the
// nearest candy, and eats it if it is the critter's own color. Everything moves in whole steps, so the same taps at the
// same steps always end the same way. Several can walk at once, but
// the end is always as if each had waited for the one before it to come back, so timing never matters (see tap).
// A picky critter (side: 0 bottom, 1 right, 2 top, 3 left) only eats from that side. L.fence is {side, key}: nobody eats from
// that side until the candy at key is gone. L.lock keeps the last waiting spot shut until that many critters are full.
// Squares in b are: a small letter for a candy, a capital for a wrapped one (the first bite only takes the wrapper off),
// 1 to 3 for a wall that loses one each time something beside it is eaten, a circled number for part of a big block (see
// L.bars, which needs several bites and goes all at once), and a dot for nothing.
// Linked critters stay together until both are full: they walk together, wait together, and each keeps its own spot.
// A game is {b: squares, bars: bites each big block still needs, lanes: how many have left each lane, spots: who is waiting, w: who is walking}.
const Chomp={
 GAP:0,
 // the order in which a walk passes the rows and columns: up the right side from the bottom left, then back around.
 // Each entry lists the squares seen from there, nearest first. The four corners see nothing.
 walk(n){
  this.walks??={};if(this.walks[n])return this.walks[n];
  const p=[],line=f=>Array.from({length:n},(_,k)=>f(k));
  for(let i=0;i<n;i++)p.push(line(k=>(n-1-k)*n+i));p.push(null);
  for(let i=n-1;i>=0;i--)p.push(line(k=>i*n+n-1-k));p.push(null);
  for(let i=n-1;i>=0;i--)p.push(line(k=>k*n+i));p.push(null);
  for(let i=0;i<n;i++)p.push(line(k=>i*n+k));p.push(null);
  return this.walks[n]=p;
 },
 gap:n=>Math.ceil(n*.17)+1, // steps kept between walkers so they never overlap
 HOP:4,                       // steps it takes to hop onto the path
 start:L=>({b:[...L.cells],bars:(L.bars||[]).map(x=>x.n),lanes:L.lanes.map(()=>0),spots:Array(L.spots).fill(null),w:[]}),
 // what a critter keeps when it moves from place to place
 keep(x){const c={id:x.id,c:x.c,n:x.n};if(x.tie)c.tie=x.tie;if(x.side!=null)c.side=x.side;return c},
 copy:g=>({b:g.b.slice(),bars:g.bars.slice(),lanes:g.lanes.slice(),spots:g.spots.slice(),w:g.w.map(x=>({...x}))}),
 // a waiting spot is held for everyone out walking, so nobody ever comes back to a full row
 free(L,g){return g.spots.filter(x=>!x).length-g.w.length-(this.shut(L,g)?1:0)},
 // how many more critters have to be full before the last spot opens
 shut:(L,g)=>L.lock?Math.max(0,L.lock-g.lanes.reduce((a,k)=>a+k,0)+g.w.length+g.spots.filter(Boolean).length):0,
 fenced:(L,b)=>!!L.fence&&b[L.fence.key]!='.',
 // whether critter c can eat from step t of the walk
 sees(L,b,c,t){const s=Math.floor(t/(L.n+1));return(c.side==null||c.side==s)&&!(L.fence&&s==L.fence.side&&this.fenced(L,b))},
 front:(L,g,i)=>L.lanes[i][g.lanes[i]],
 // the lanes that go when lane i is tapped: two for a linked pair, or none when its partner is not in front yet
 group(L,g,i){
  const c=this.front(L,g,i);if(!c)return[];if(!c.tie)return[i];
  const j=L.lanes.findIndex((_,j)=>j!=i&&this.front(L,g,j)?.tie==c.tie);return j<0?[]:[i,j].sort((a,b)=>a-b);
 },
 send(L,g,c,from,wait){const last=g.w[g.w.length-1],t=Math.min(-this.HOP,last?last.t-this.gap(L.n):0)-wait;g.w.push({...this.keep(c),t,t0:t,from})},
 // the waiting spots that go when spot i is tapped: both of a linked pair, or none while its partner is still out
 both(g,i){const c=g.spots[i];if(!c)return[];if(!c.tie)return[i];const j=g.spots.findIndex((x,j)=>j!=i&&x&&x.tie==c.tie);return j<0?[]:[i,j].sort((a,b)=>g.spots[a].id-g.spots[b].id)},
 // m is {lane:i} or {spot:i}. Returns false when that is not allowed. When others are still walking, the new one sets off as
 // soon as it can without changing anything: the end is always the same as if everyone had come back first.
 tap(L,g,m){
  if(!g.w.length)return this.put(L,g,m,0);
  if('spot'in m&&!this.both(g,m.spot).length)return false;
  const end=this.settle(L,this.copy(g));if(!this.put(L,end,m,0))return false;
  const same=this.sum(this.settle(L,end)),most=this.walk(L.n).length+g.w.length*this.gap(L.n)+this.HOP;
  for(let wait=0;wait<=most;wait++){const h=this.copy(g);this.put(L,h,m,wait,true);if(this.sum(this.settle(L,h))==same){this.put(L,g,m,wait,true);return true}}
  return false;
 },
 // all that matters about a game where nobody is walking
 sum:g=>g.b.join('')+g.bars+'|'+g.lanes+'|'+g.spots.map(c=>c?c.id+':'+c.n:'').sort(),
 put(L,g,m,wait,sure){
  if('spot'in m){const go=this.both(g,m.spot);go.forEach((i,j)=>{const c=g.spots[i];g.spots[i]=null;this.send(L,g,c,{spot:i},j?0:wait)});return go.length>0}
  const go=this.group(L,g,m.lane);if(!go.length||!sure&&this.free(L,g)<go.length)return false;
  go.forEach((i,j)=>{this.send(L,g,this.front(L,g,i),{lane:i},j?0:wait);g.lanes[i]++});
  return true;
 },
 beside(n){this.near??={};return this.near[n]??=Array.from({length:n*n},(_,i)=>[i%n?i-1:-1,i%n<n-1?i+1:-1,i-n,i+n].filter(j=>j>=0&&j<n*n))},
 // a critter of color own bites square q. Returns false if it can't.
 hit(L,b,bars,q,own){
  const v=b[q];
  if(v==own){this.clear(L,b,q);return true}
  if(v>='a'&&v<='z')return false;
  if(v<'a'){if(v<'A'||v.toLowerCase()!=own)return false;b[q]=own;return true}
  const i=v.charCodeAt(0)-9312,x=L.bars[i];if(x.c!=own)return false;
  if(!--bars[i])for(const p of x.cells)this.clear(L,b,p);
  return true;
 },
 // square p is empty now, which cracks any wall beside it
 clear(L,b,p){b[p]='.';for(const j of this.beside(L.n)[p]){const v=b[j];if(v>='1'&&v<='3')b[j]=v=='1'?'.':v=='2'?'1':'2'}},
 // one step for everyone. ate(walker, square) reports each bite and left(critter) everyone who is full and goes home.
 step(L,g,ate,left){
  const path=this.walk(L.n),pal=x=>x.tie&&(g.w.find(y=>y!=x&&y.tie==x.tie)||g.spots.find(y=>y&&y.tie==x.tie));
  const home=x=>{const i=g.w.indexOf(x);if(i>=0)g.w.splice(i,1);else g.spots[g.spots.indexOf(x)]=null;left&&left(x)};
  for(const x of[...g.w]){
   if(!g.w.includes(x))continue;x.t++;
   if(x.t>=path.length){
    const shut=this.shut(L,g),c=this.keep(x),at=g.spots.map((_,i)=>i).filter(i=>!g.spots[i]&&!(shut&&i==L.spots-1));g.w.splice(g.w.indexOf(x),1);
    const p=x.tie?g.spots.findIndex(y=>y&&y.tie==x.tie):-1;if(p>=0)at.sort((a,b)=>Math.abs(a-p)-Math.abs(b-p));g.spots[at[0]]=c;continue}
   const line=x.t>=0&&x.n&&path[x.t];if(!line||!this.sees(L,g.b,x,x.t))continue;
   for(const q of line)if(g.b[q]!='.'){
    if(this.hit(L,g.b,g.bars,q,x.c)){x.n--;ate&&ate(x,q);if(!x.n){const p=pal(x);if(!p)home(x);else if(!p.n){home(x);home(p)}}}
    break}
  }
 },
 // sends m off and lets everyone walk to the end. One critter alone needs no stepping.
 run(L,g,m){
  const c='spot'in m?g.spots[m.spot]:this.front(L,g,m.lane);
  if(c.tie){this.tap(L,g,m);return this.settle(L,g)}
  const n=c.n-this.bite(L,g,c,g.b,g.bars);if('spot'in m)g.spots[m.spot]=null;else g.lanes[m.lane]++;
  if(n)g.spots[g.spots.indexOf(null)]={...this.keep(c),n};return g},
 settle(L,g){while(g.w.length)this.step(L,g);return g},
 won:g=>g.b.every(c=>c=='.'),
 // bites needed to clear the picture
 total:(L,g)=>g.b.reduce((a,c)=>a+(c>='a'&&c<='z'?1:c>='A'&&c<='Z'?2:0),0)+g.bars.reduce((a,k)=>a+k,0),
 // how many candies critter c would eat if it set off alone now
 bite(L,g,c,b=g.b.slice(),bars=g.bars.slice()){
  let k=0;const n=c.n,own=c.c;if(!n)return 0;
  const path=this.walk(L.n);for(let t=0;t<path.length;t++){const line=path[t];if(!line||!this.sees(L,b,c,t))continue;for(let i=0;i<line.length;i++){const q=line[i],v=b[q];if(v=='.')continue;if(v!=own&&v>='a'&&v<='z')break;if(this.hit(L,b,bars,q,own)&&++k==n)return k;break}}
  return k},
 // nobody is walking, nobody waiting can reach anything, and there is no room to send anyone new
 stuck(L,g){
  if(g.w.length||g.spots.some(c=>c&&this.bite(L,g,c))||this.won(g))return false;const f=this.free(L,g);
  return!L.lanes.some((_,i)=>{const k=this.group(L,g,i).length;return k&&k<=f})},
 moves(L,g){
  const m=[];
  g.spots.forEach((c,i)=>{const go=this.both(g,i);if(go[0]!==i)return;let k=0,need=0;for(const j of go){k+=this.bite(L,g,g.spots[j]);need+=g.spots[j].n}if(k)m.push({m:{spot:i},v:k>=need?60+k:20+k})});
  L.lanes.forEach((_,i)=>{const go=this.group(L,g,i);if(!go.length||go[0]!=i||this.free(L,g)<go.length)return;
   let v=0;for(const j of go){const c=this.front(L,g,j),k=this.bite(L,g,c);v+=k==c.n?40+k:k?k:-10}m.push({m:{lane:i},v:v/go.length})});
  return m.sort((a,b)=>b.v-a.v);
 },
 // Finds taps that finish the picture from g, or null. sure says whether null means there are none, or only that it gave up.
 solve(L,g,most=12000){
  const seen=new Set();let left=most;
  const go=(g,out)=>{
   if(this.won(g))return out;
   const k=g.lanes.join()+'|'+g.spots.map(c=>c?c.id+':'+c.n:'').sort().join()+g.b.join('')+g.bars;if(seen.has(k)||left--<0)return null;seen.add(k);
   for(const{m}of this.moves(L,g)){const h=this.copy(g),r=go(this.run(L,h,m),[...out,m]);if(r)return r}
   return null};
  const r=go(this.settle(L,this.copy(g)),[]);this.sure=left>=0;this.nodes=most-left;return r;
 },
 // whether the picture can't be finished any more from g. null when it is not sure
 dead(L,g){return this.solve(L,g,15000)?false:this.sure||null},
 // Which picture a level has. The first four are small. After that every picture comes up once before any comes back, and
 // when one comes back it has new colors, may be flipped, and often has a border around it. Some pictures can't be made hard
 // enough for their level; those levels have alt, which picks another one.
 LAST:300,
 // which twists a level has. Out of every 20 levels, mix says how many have none, one, two and three
 FROM:{hide:16,tie:31,wrap:46,wall:61,block:81,fence:101,pick:121,lock:151},
 mix:n=>n<31?[4,16]:n<51?[3,17]:n<81?[2,12,6]:n<151?[1,8,9,2]:n<251?[0,5,9,6]:[0,3,8,9],
 twists(n){
  const r=rng(n*131+7),F=this.FROM,t={};for(const k in F)if(F[k]==n){t[k]=1;return t}
  // the newest twist comes up more often for a while. Hidden critters never make a hard level harder, or a breather a gamble
  const fresh=k=>n-F[k]<12?0:1,open=shuffle(Object.keys(F).filter(k=>n>F[k]&&!(k=='hide'&&n>=20&&n%10<2)),r).sort((a,b)=>fresh(a)-fresh(b)),mix=this.mix(n),block=(n-1)/20|0;
  const many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(block*977+mix[1]*31+5))[(n-1)%20];open.slice(0,many).forEach(k=>t[k]=1);return t},
 look(n,alt=0){
  const r=rng(n*8221+17+alt*7717),small=['heart','smile','flower','mushroom'];
  let name,turn=0;
  if(n<5)name=small[n-1];
  else{
   // 12-square pictures up to level 50; from then on every third level is a big one
   const big=n>50&&n%3==0,all=Object.keys(Candy).filter(k=>!small.includes(k)&&(Candy[k].n==16)==big),k=big?(n-51)/3:n<=50?n-5:n-5-Math.floor((n-48)/3);
   turn=Math.floor(k/all.length);const d=shuffle([...all],rng(turn*977+(big?7:41)));
   // whatever ended the last round waits until late in this one
   if(turn){const end=shuffle([...all],rng((turn-1)*977+(big?7:41))).slice(-Math.floor(all.length/3));d.sort((a,b)=>end.includes(a)-end.includes(b))}
   name=d[(k+alt*37)%all.length];
  }
  const pic=Candy[name];let N=pic.n,cells=[...pic.cells];
  if(turn||alt){
   const all=[...'bowkrgyp'],used=[...new Set(cells)];let to;do{to=shuffle([...all],r)}while(used.filter(c=>to[all.indexOf(c)]==c).length>1);
   cells=cells.map(c=>to[all.indexOf(c)]);if(r()<.5)cells=cells.map((_,i)=>cells[Math.floor(i/N)*N+N-1-i%N])}
  // borders: one or two rings, plain, striped or checked
  const rings=n<40||N<12?0:N==16?(n>150&&r()<.35?1:0):r()<Math.min(.85,.3+n/250)?(n>90&&r()<.5?2:1):0;
  for(let t=0;t<rings;t++){
   const edge=cells[0],pool=shuffle([...'bowkrgyp'].filter(c=>c!=edge),r),kind=Math.floor(r()*3),M=N+2;
   const at=(x,y)=>{const i=y==0?x:x==M-1?M-1+y:y==M-1?3*(M-1)-x:4*(M-1)-y;return kind==0?pool[0]:kind==1?pool[Math.floor(i/2)%2]:pool[Math.floor(i/(M-1))%2]};
   cells=Array.from({length:M*M},(_,i)=>{const x=i%M,y=Math.floor(i/M);return x&&y&&x<M-1&&y<M-1?cells[(y-1)*N+x-1]:at(x,y)});N=M}
  // Things in the way. There is more of everything later on.
  const bars=[],{wrap,wall,block}=this.twists(n);
  const free=c=>c>='a'&&c<='z',room=(x,y,w,h)=>{if(x<0||y<0||x+w>N||y+h>N)return null;const q=[];for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(!free(cells[j*N+i]))return null;q.push(j*N+i)}return q};
  if(block){const want=Math.min(5,1+Math.floor(n/80)+Math.floor(r()*2)+(n==81?1:0)),size=[[2,2],[3,2],[2,3],[4,1],[1,4],[3,1],[1,3],[3,3],[4,2],[2,4]];
   // big blocks go where the picture is mostly one color, so it still looks like itself
   for(let t=0;bars.length<want&&t<500;t++){const[w,h]=size[Math.floor(r()*(n<90?7:10))],q=room(Math.floor(r()*N),Math.floor(r()*N),w,h);if(!q)continue;
    const c=cells[q[0]],same=q.filter(i=>cells[i]==c).length/q.length;if(same<(t<300?1:.7))continue;
    q.forEach(i=>cells[i]=String.fromCharCode(9312+bars.length));bars.push({c,cells:q,w,h,n:Math.round(q.length*(1.2+Math.min(1,n/300)*.6+r()*.5))})}}
  if(wall){const want=Math.min(5,1+Math.floor(n/60)+Math.floor(r()*2)),tough=n<62?1:n<140?2:3;let k=0;
   for(let t=0;k<want&&t<300;t++){
    const len=3+Math.floor(r()*Math.min(5,2+n/60)),up=r()<.5,q=room(Math.floor(r()*N),Math.floor(r()*N),up?1:len,up?len:1);if(!q)continue;
    const was=[...cells];q.forEach(i=>cells[i]='1');
    // a wall can only be as tough as the number of things beside it, and the picture has to be possible to clear
    const near=this.beside(N);q.forEach(i=>{const m=near[i].filter(j=>!'123'.includes(cells[j])).length;cells[i]=String(Math.max(1,Math.min(tough,m,1+Math.floor(r()*tough))))});
    if(cells.some((c,i)=>'123'.includes(c)&&near[i].filter(j=>!'123'.includes(cells[j])).length<+c)||!this.clears({n:N,cells,bars}))cells=was;else k++}}
  if(wrap){const want=Math.round(N*N*(.05+Math.min(.1,n/3000)+r()*.05));let k=0;
   for(let t=0;k<want&&t<400;t++){const i=Math.floor(r()*N*N);for(const j of[i,i+1,i+N,i+N+1])if(j<N*N&&j%N>=i%N&&k<want&&free(cells[j])){cells[j]=cells[j].toUpperCase();k++}}}
  return{name,alt,n:N,cells,bars};
 },
 // could the picture be cleared if waiting spots were no problem? What is left at the end does not depend on the order.
 clears(L){const g=this.start({...L,lanes:[],spots:1});for(let k=1;k;){k=0;for(const c of'bowkrgyp')k+=this.bite(L,g,{c,n:1e9},g.b,g.bars)}return this.won(g)},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // How a level is written: waiting spots, lock, fence as side.key, and alt, with a comma between them / then each lane. A critter
 // is its color and number, then ? when hidden, = and a digit when linked, and > and its side when picky.
 read(text){let id=0;const[head,...l]=text.split('/'),[spots,lock,fence,alt]=head.split(','),f=fence&&fence.split('.');
  return{alt:+alt||0,spots:+spots,lock:+lock||0,fence:f?{side:+f[0],key:+f[1]}:null,lanes:l.map(a=>a.split(',').map(t=>{const m=t.match(/^([a-z])(\d+)(\?)?(?:=(\d))?(?:>(\d))?$/),c={id:id++,c:m[1],n:+m[2]};if(m[3])c.hide=true;if(m[4])c.tie=+m[4];if(m[5])c.side=+m[5];return c}))}},
 write:L=>[L.spots,L.lock||'',L.fence?L.fence.side+'.'+L.fence.key:'',L.alt||''].join().replace(/,+$/,'')+'/'+L.lanes.map(a=>a.map(c=>c.c+c.n+(c.hide?'?':'')+(c.tie?'='+c.tie:'')+(c.side!=null?'>'+c.side:'')).join()).join('/'),
 make(n){
  if(n<=this.LAST){const l=this.read(LEVELS[n-1]);return{...this.look(n,l.alt),...l,text:n+':'+LEVELS[n-1]}}
  // Past the stored levels, the later half comes round again in different colors.
  const half=this.LAST/2,m=half+1+(n-this.LAST-1)%half,L=this.make(m),r=rng(n*6151+77),all=[...'bowkrgyp'];L.text=n+':'+LEVELS[m-1];
  let to;do{to=shuffle([...all],r)}while(to.filter((c,i)=>c==all[i]).length>1);
  const f=c=>c>='a'&&c<='z'?to[all.indexOf(c)]:c>='A'&&c<='Z'?to[all.indexOf(c.toLowerCase())].toUpperCase():c;
  return{...L,bars:L.bars.map(x=>({...x,c:f(x.c)})),cells:L.cells.map(f),lanes:L.lanes.map(a=>a.map(c=>({...c,c:f(c.c)})))};
 },
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Mystery critters',text:'A \u201c?\u201d shows its color when it reaches the front.',on:L=>L.lanes.flat().some(c=>c.hide)},
  31:{name:'Linked critters',text:'They go together, and each keeps a spot until both are full.',on:L=>L.lanes.flat().some(c=>c.tie)},
  46:{name:'Wrapped candy',text:'It takes two bites. The first only takes the wrapper off.',on:L=>L.cells.some(c=>c>='A'&&c<='Z')},
  61:{name:'Walls',text:'Eat the candy beside them to break them.',on:L=>L.cells.some(c=>c>='1'&&c<='3')},
  81:{name:'Big blocks',text:'The number is how many bites they need.',on:L=>L.bars.length>0},
  101:{name:'Fenced side',text:'Nobody can eat from that side until someone eats the key.',on:L=>!!L.fence},
  121:{name:'Picky critters',text:'The red line shows the only side it eats from.',on:L=>L.lanes.flat().some(c=>c.side!=null)},
  151:{name:'Locked spot',text:'It opens after that many critters are full.',on:L=>L.lock>0}}
};
