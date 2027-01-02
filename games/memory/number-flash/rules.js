// Number flash: numbers in random places, and what happens to the tiles once they are covered. The goal is always the same: tap the
// numbers from lowest to highest. How much there is to keep in mind is set by aim, and the rest comes from that. Boards are made fresh every time.
const Flash={
 // the level each twist first shows up on
 FROM:{stars:11,looks:26,trades:46,falls:76,joins:106},
 MOST:9, // numbers on a board
 ROUNDS:3,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 easy:n=>n>20&&n%10==1,
 hearts:n=>n<6?0:3,
 line(p,n){for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(n-a)/(b-a)}return p[p.length-1][1]},
 // how much there is to keep in mind in the last round of level n, where 1 is one plain number. See load
 aim(n){return this.line([[1,4],[5,4.8],[10,5.4],[25,6.4],[45,7.2],[75,8.1],[105,8.8],[160,9.9],[250,11.3]],n)+(n>6&&this.NEWS[n]||this.easy(n)?-1.2:this.hard(n)?.8:n>20&&n%10==5?.3:0)},
 // how long the numbers show, in milliseconds. A star is quick to see. With two looks, each one gets the time its own tiles need
 pace:n=>Math.round(Flash.line([[1,720],[50,610],[150,530],[250,480]],n)),
 look(L,B,g){return Math.round(400+B.tiles.filter(x=>x.g==g).reduce((t,x)=>t+(x.v?L.pace:L.pace*.5),0))},
 // The guesses are only good for comparing levels with each other
 load:L=>(L.many+L.stars*.6+L.looks*1.1+L.trades*.9+L.falls*.6+L.joins*1.1+(L.gaps?.3:0))*(1+.12*(720-L.pace)/240),
 KINDS:['stars','looks','trades','falls','joins'],
 kinds(L){return this.KINDS.filter(k=>L[k]).join()},
 // The mixes of twists level n can have. A new one comes alone
 mixes(n){
  const F=this.FROM,out=[],none={stars:0,looks:0,trades:0,falls:0,joins:0};for(const k in F)if(F[k]==n)return[{...none,[k]:k=='stars'?2:1}];
  const upto=(k,l)=>n<F[k]?0:l.filter(x=>n>=x).length,to=m=>Array.from({length:m+1},(_,i)=>i),
   least=n<27?0:n<131||this.easy(n)?1:2,most=n<101||this.easy(n)?2:n<201?3:4,moves=n<101?2:3;
  for(const stars of to(upto('stars',[0,0,111])))for(const looks of to(upto('looks',[0])))for(const trades of to(upto('trades',[0,91])))for(const falls of to(upto('falls',[0,151])))for(const joins of to(upto('joins',[0,181]))){
   const m={stars,looks,trades,falls,joins},k=this.KINDS.filter(x=>m[x]).length;if(k>=least&&k<=most&&trades+falls+joins<=moves)out.push(m)}
  return out},
 // Every tile moves once at most, so the first round, which is the smallest, needs enough of them.
 // Every mix is tried with the number of numbers that suits it best, and one of those that come close enough to aim is used. The kinds
 // of twists in it are not the same as on either of the two levels before, when there is a choice. Soon after a twist is new, it comes back a few times.
 known:[],
 pick(n){
  for(let m=this.known.length||1;m<=n;m++){
   const was=this.known.slice(Math.max(0,m-2),m).filter(x=>x),pace=this.pace(m),gaps=m>26||m>8&&m%3==0,aim=this.aim(m),all=[];
   for(const x of this.mixes(m)){let best;
    for(let many=m<6||this.NEWS[m]?4:5;many<=this.MOST;many++){if(many-2<3+x.falls+x.joins&&m>5&&(x.falls||x.joins)||2*x.trades+x.falls+2*x.joins>many-2+x.stars||x.trades+x.falls+2*x.joins>many-2)continue;
     const L={...x,many,pace,gaps},off=Math.abs(this.load(L)-aim);if(!best||off<best[0])best=[off,L]}
    if(best)all.push(best)}
   all.sort((a,b)=>a[0]-b[0]);let close=all.filter(x=>x[0]<=Math.max(.5,all[0][0]));
   const recent=Object.keys(this.FROM).find(k=>[2,3,5,7].includes(m-this.FROM[k])),again=recent&&close.filter(x=>x[1][recent]);if(again&&again.length)close=again;
   const left=[was,was.slice(-1),[]].map(w=>close.filter(x=>!w.some(y=>this.kinds(y)==this.kinds(x[1])))).find(l=>l.length);
   // first a kind of mix, then one of that kind, so that a kind with many versions doesn't crowd out the others
   const r=rng(m*7919),names=[...new Set(left.map(x=>this.kinds(x[1])))],name=names[Math.floor(r()*names.length)],of=left.filter(x=>this.kinds(x[1])==name);
   this.known[m]=of[Math.floor(r()*of.length)][1]}
  return this.known[n]},
 level(n){const t=this.pick(n),all=t.many+t.stars,[cols,rows]=all<6?[3,4]:all<9?[4,4]:[4,5];
  return{n,...t,cols,rows,hearts:this.hearts(n),top:n<27?12:n<121?15:19}},
 // The board for a round, or null when it came out badly. tiles: {c: place, v: number, or 0 for a star, g: the look it opens in, 0 or 1}.
 // moves: what happens once they are covered. No tile is in more than one of those.
 raw(L,round,r){
  const many=Math.max(3,L.many-this.ROUNDS+round),where=shuffle([...Array(L.cols*L.rows).keys()],r),
   vals=(L.gaps||L.looks||L.joins?shuffle(Array.from({length:L.top},(_,i)=>i+1),r):Array.from({length:many},(_,i)=>i+1)).slice(0,many),
   tiles=[...vals,...Array(L.stars).fill(0)].map((v,i)=>({c:where[i],v,g:L.looks?i%2:0})),any=a=>a[Math.floor(r()*a.length)];
  // the two looks have to be mixed together: neither has all the low numbers
  if(L.looks){const[p,q]=[0,1].map(g=>tiles.filter(t=>t.v&&t.g==g).map(t=>t.v));if(Math.max(...p)<Math.min(...q)||Math.max(...q)<Math.min(...p))return null}
  const free=new Set(tiles.keys()),moves=[],num=i=>tiles[i].v>0,near=(a,b)=>Math.abs(tiles[a].c%L.cols-tiles[b].c%L.cols)+Math.abs((tiles[a].c/L.cols|0)-(tiles[b].c/L.cols|0)),used=new Set(vals);
  // the two that join are close together and add up to a number that isn't on the board yet
  for(let k=0;k<L.joins;k++){const o=[];for(const a of free)for(const b of free)if(a!=b&&num(a)&&num(b)&&near(a,b)<3&&!used.has(tiles[a].v+tiles[b].v)&&tiles[a].v+tiles[b].v<=L.top)o.push([a,b]);
   if(!o.length)return null;const[a,b]=any(o);free.delete(a);free.delete(b);used.add(tiles[a].v+tiles[b].v);moves.push({t:'join',a,b})}
  for(let k=0;k<L.falls;k++){const o=[...free].filter(num);if(!o.length)return null;const a=any(o);free.delete(a);moves.push({t:'fall',a})}
  for(let k=0;k<L.trades;k++){const a=any([...free].filter(num)),b=any([...free].filter(i=>i!=a));if(a==null||b==null)return null;free.delete(a);free.delete(b);moves.push({t:'trade',a,b})}
  return{tiles,moves:shuffle(moves,r)}},
 lay(L,round,r){for(;;){const B=this.raw(L,round,r);if(B)return B}},
 deal(L,r){return Array.from({length:this.ROUNDS},(_,i)=>this.lay(L,i+1,r))},
 // Where each tile is and what it is worth after the first k moves. A star is worth 0, and a tile that slid onto another is gone (null).
 after(B,k=B.moves.length){const c=B.tiles.map(t=>t.c),v=B.tiles.map(t=>t.v);
  for(const{t,a,b}of B.moves.slice(0,k)){if(t=='trade')[c[a],c[b]]=[c[b],c[a]];else if(t=='fall')v[a]=0;else{v[b]+=v[a];v[a]=null;c[a]=c[b]}}
  return{c,v}},
 // the tiles to tap, in order
 order(B){const{v}=this.after(B);return[...v.keys()].filter(i=>v[i]).sort((a,b)=>v[a]-v[b])},
 lost:(L,S)=>!!L.hearts&&S.slips>=L.hearts,
 NEWS:{
  6:{name:'Hearts',text:'You have three hearts for the whole level. A slip costs one, and the round plays again.',on:L=>!!L.hearts},
  11:{name:'Star tiles',text:'Some tiles hide a star, not a number. Remember which ones, and leave them alone.',on:L=>!!L.stars},
  26:{name:'Two looks',text:'The numbers show in two goes, and each tile opens only once. Put them together in your head.',on:L=>!!L.looks},
  46:{name:'Trading places',text:'Once the tiles are covered, two of them trade places. Watch where they go.',on:L=>!!L.trades},
  76:{name:'Falling star',text:'A star drops onto a covered number. That tile doesn\u2019t count any more, so skip it.',on:L=>!!L.falls},
  106:{name:'Joining up',text:'One covered tile slides onto another. Add the two numbers up, and that\u2019s what the tile is worth now.',on:L=>!!L.joins}}
};
