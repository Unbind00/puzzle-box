// Chooses the levels in levels.js for Monster match. Needs shared/kit.js and rules.js loaded first, then call Shape.level(n) for each
// level. How hard a level is, is how often a made-up player gets through it. That player forgets things the way people do, so
// the number is only good for comparing levels with each other.
const Shape={
 // how the player slips up: the chance to forget each card whenever another one is turned, not to know a chameleon again, to take a lookalike for the match, and to remember a card that a lantern lit up
 FORGET:.04,BLUR:.25,MIX:.1,GLANCE:.4,
 line(p,n){for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(n-a)/(b-a)}return p[p.length-1][1]},
 // what level n should be like: how many cards, how often the player gets through, and how many colors there are
 aim(n){
  const first=!!Pairs.NEWS[n],easy=n>20&&n%10==1,hard=Pairs.hard(n);
  return{cards:n<2?6:n<4?12:n<8?16:n<16?20:this.line([[16,22],[60,27],[100,30],[150,34],[250,38]],n)-(first?4:easy?3:0),
   win:Math.min(.98,this.line([[6,.98],[15,.95],[30,.9],[60,.82],[100,.74],[150,.66],[250,.55]],n)+(first?.1:easy?.12:hard?-.13:n>20&&n%10==5?-.05:0)),
   colors:n<8?8:n<31?6:n<101?5:4}},
 // one game. Gives back the most hearts that were gone at once, and the turns it took
 play(L,r){let peak=0;
  const s={piles:Pairs.deal(L,r),seen:[],got:[],slips:0},set=Monster.make(L,r),know=new Set(),one=a=>a[Math.floor(r()*a.length)],T=i=>Pairs.top(s.piles[i]);let turns=0;
  const look=c=>{for(const k of[...know])if(k!=c&&r()<this.FORGET)know.delete(k);know.add(c)},alike=(a,b)=>['c','b','e','t'].filter(k=>set[a>>1][k]!=set[b>>1][k]).length==1;
  while(!Pairs.won(L,s)&&turns<400){turns++;
   const down=s.piles.map((_,i)=>i).filter(i=>Pairs.down(L,s,i)),grump=i=>Pairs.grump(L,T(i)),wild=down.find(i=>T(i)==L.J&&know.has(L.J)),dim=down.filter(i=>!know.has(T(i)));
   let b=null,a=down.find(i=>!grump(i)&&know.has(T(i))&&down.some(j=>T(j)==(T(i)^1)&&know.has(T(j))));if(a==null)a=one(dim.length?dim:down.filter(i=>!grump(i)&&i!=wild));
   const c=T(a);let how=Pairs.turn(L,s,a,null);look(c);
   if(how=='up'){const near=Pairs.lantern(L,c)||c==L.J?[]:down.filter(i=>i!=a&&know.has(T(i))&&!grump(i)&&T(i)<2*L.pairs&&!Pairs.lantern(L,T(i))&&T(i)!=(c^1)&&alike(T(i),c)),m=c==L.J?null:down.find(i=>T(i)==(c^1)&&know.has(T(i))&&!(Pairs.chameleon(L,c)&&r()<this.BLUR)),rest=down.filter(i=>i!=a&&!know.has(T(i)));
    b=near.length&&r()<this.MIX?one(near):m!=null?m:wild!=null&&wild!=a?wild:rest.length?one(rest):one(down.filter(i=>i!=a&&!grump(i)));const d=T(b);how=Pairs.turn(L,s,b,a);look(d)}
   peak=Math.max(peak,s.slips);
   if(how=='match'&&Pairs.lantern(L,c))for(const i of Pairs.around(L,s,[a,b]))if(r()<this.GLANCE)know.add(T(i));
  }
  return{slips:peak,turns}},
 // how often the player gets through with 1, 2, 3... hearts, and the turns it takes
 rate(L,games,seed=1){const r=rng(L.n*7919+seed),out=Array(12).fill(0);let turns=0;for(let g=0;g<games;g++){const p=this.play(L,r);turns+=p.turns;for(let h=p.slips+1;h<12;h++)out[h]++}
  return{win:out.map(x=>x/games),turns:turns/games}},
 // The best shape found for level n. A short trial of every shape finds the likely ones, and a long one picks between them.
 level(n,games=40){
  const a=this.aim(n),t=Pairs.twists(n),first=!!Pairs.NEWS[n],list=[],deep=t.stacks||t.curtain&&n>149,joker=t.joker?1:0,chameleons=!t.chameleons?0:n<200?2:3;
  for(const[cols,rows]of[[2,3],[3,4],[4,4],[4,5],[4,6],[5,5],[5,6]])for(const grumps of t.grumps?first?[2]:n<70?[1,2,3]:[1,2,3,4]:[0])for(const need of t.curtain?first?[3]:[3,4,5]:[0])for(const colors of n<16?[a.colors]:[a.colors,a.colors-1])for(let pairs=3;pairs<24;pairs++){
   const cells=cols*rows,total=2*pairs+grumps+joker,under=total-cells;if(under<0||under>cells-grumps-joker||!deep&&under||t.stacks&&(under<(first?4:5)||cells<16)||t.curtain&&rows<5)continue;
   const want=deep?a.cards:Math.min(a.cards,30),off=Math.abs(total-want);if(total>want+(n<16?0:6)||total<want-(n<16?0:10))continue;
   const L=Pairs.fill({n,cols,rows,pairs,grumps,colors,lanterns:t.lanterns?1:0,curtain:t.curtain?2:0,need,joker,chameleons}),q=n<6?null:this.rate(L,games);list.push({e:(q?Math.abs(q.win[L.hearts]-a.win):0)+off*.006,off,L})}
  list.sort((x,y)=>x.e-y.e);const top=list.slice(0,n<6?1:8).map(({L,off})=>{const q=this.rate(L,games*12,99);return{L,q,e:L.hearts?Math.abs(q.win[L.hearts]-a.win)+off*.002:0}}).sort((x,y)=>x.e-y.e);
  const{L,q}=top[0];return{text:[L.cols,L.rows,L.pairs,L.grumps,L.colors,L.lanterns,L.curtain,L.need,L.joker,L.chameleons].join('.'),win:L.hearts?q.win[L.hearts]:1,aim:a.win,turns:q.turns}}
};
