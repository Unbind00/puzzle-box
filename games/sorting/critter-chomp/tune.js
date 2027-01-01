// Makes the lines of critters in levels.js for Critter chomp. Needs shared/kit.js, candy.js and rules.js loaded first, then call
// Feast.level(n) for each level. How hard a level is, is how many tries a player would need who sends what looks right and
// never plans ahead: "tries".
const Feast={
 LONG:80, // no level should need more sends than this
 // tries, on a scale where one more is twice as many. It stops rising at level 250
 goal(n){const p=[[1,0],[8,0],[15,.3],[30,1],[50,1.8],[80,2.8],[150,4.5],[250,6.5]];let g=6.5;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x+(y-x)*(n-a)/(b-a);break}
  return Chomp.NEWS[n]?.4+n/110:Chomp.hard(n)?g*1.3:n>20&&n%10==1?g*.5:n>20&&n%10==5?g*1.1:g},
 // Tries needed by the pretend player, as on the goal scale, or null when they never make it. Many of them play side by
 // side. After each tap the ones still going take the place of the ones who got stuck, so even rare wins can be measured.
 rate(L,many=40,seed=7,top=99){
  const C=Chomp,r=rng(seed);let all=Array.from({length:many},()=>C.start(L)),p=1;
  for(let z=0;z<160;z++){const on=[],memo=new Map();let won=0;
   for(const g of all){if(C.won(g)){on.push(g);won++;continue}const key=g.b.join('')+g.lanes+g.spots.map(c=>c?c.id+':'+c.n:'')+g.bars;let o=memo.get(key);if(!o)memo.set(key,o=C.moves(L,g).map(m=>({...m,next:null})));if(!o.length)continue;
    const w=o.map(q=>q.v<0?.3:q.v>=40?8:q.v>=20?3:2);let x=r()*w.reduce((a,b)=>a+b,0),i=0;while(i<o.length-1&&(x-=w[i])>0)i++;on.push(o[i].next??=C.run(L,C.copy(g),o[i].m))}
   if(!on.length)return null;p*=on.length/many;if(won==on.length)return-Math.log2(p);if(-Math.log2(p)>top)return null;all=Array.from({length:many},(_,i)=>i<on.length?on[i]:on[Math.floor(r()*on.length)])}
  return null},
 // a side to fence off, and a candy to hide the key in that can't be eaten straight away
 fence(k,r){
  const L={...k,lanes:[],spots:1},front=new Set();Chomp.walk(k.n).forEach(l=>{const q=l&&l.find(i=>k.cells[i]!='.');if(q!=null)front.add(q)});
  for(let t=0;t<200;t++){const key=Math.floor(r()*k.cells.length),c=k.cells[key];if(c<'a'||c>'z'||t<150&&front.has(key))continue;const fence={side:Math.floor(r()*4),key};if(Chomp.clears({...L,fence}))return fence}
  return null},
 // Eats the whole picture once with critters made up on the way, and deals them into lanes in that order, so it can be done.
 deal(k,lanes,spots,o,r){
  const C=Chomp,L={...k,spots,lock:o.lock,fence:o.fence,lanes:[[]]},g=C.start(L),left={},order=[];let id=0,ties=o.ties;
  for(const c of k.cells){const q=c.toLowerCase();if(q>='a'&&q<='z')left[q]=(left[q]||0)+(c<'a'?2:1)}for(const x of k.bars)left[x.c]=(left[x.c]||0)+x.n;
  for(let turn=0;!C.won(g);turn++){
   if(turn>260)return null;
   const wait=g.spots.map((c,i)=>c&&{i,k:C.bite(L,g,c),c}).filter(x=>x&&x.k),full=spots-C.free(L,g);
   const open=Object.keys(left).filter(c=>left[c]).map(c=>{const side=r()<o.pick?Math.floor(r()*4):null;let k=C.bite(L,g,{c,n:left[c],side});return side!=null&&k<3?{c,side:null,k:C.bite(L,g,{c,n:left[c]})}:{c,side,k}}).filter(x=>x.k);
   if(wait.length&&(!open.length||full>=spots-1||r()<.3+(wait.some(x=>x.k==x.c.n)?.25:0))){C.run(L,g,{spot:wait[Math.floor(r()*wait.length)].i});continue}
   if(!open.length||full>=spots)return null;
   const{c,k:can,side}=open[Math.floor(r()*open.length)];
   let m=Math.min(can,o.most);if(r()<o.over&&full<spots-1)m=Math.min(left[c],o.most,can+2+Math.floor(r()*7));else if(m>7&&r()<.35)m-=Math.floor(r()*3);
   if(left[c]-m<3)m=left[c]<=o.most+3?left[c]:left[c]-3;if(m>can&&full>=spots-1)m=can;
   left[c]-=m;const x={id:id++,c,n:m};if(side!=null)x.side=side;order.push(x);L.lanes=[[x]];
   // the one lane is played afresh each time, so count the ones before it for the lock
   g.lanes=[0,id-1];L.lanes.push([]);C.run(L,g,{lane:0});g.lanes=[0,id]}
  if(order.length<lanes*2)return null;
  const q=Array.from({length:lanes},()=>[]);
  order.forEach((x,i)=>{const low=Math.min(...q.map(a=>a.length)),at=q.map((_,j)=>j).filter(j=>q[j].length<=low+1),j=x.lane??at[Math.floor(r()*at.length)];delete x.lane;q[j].push(x);
   const y=order[i+1];if(ties&&y&&!x.tie&&i>1&&r()<.3){x.tie=y.tie=ties--;const side=[j-1,j+1].filter(k=>k>=0&&k<lanes);y.lane=side[Math.floor(r()*side.length)]}});
  if(o.ties&&!order.some(x=>x.tie)||o.pick&&order.filter(x=>x.side!=null).length<2)return null;
  return{...k,spots,lock:o.lock,fence:o.fence,lanes:q}},
 // the best lines found for level n in time milliseconds. alt tries another picture
 level(n,time=6000,seed=1,alt=0){
  const t0=Date.now(),C=Chomp,r=rng(n*8221+seed*50021),k=C.look(n,alt),t=C.twists(n),goal=this.goal(n),first=!!C.NEWS[n],R=(a,b)=>a+Math.floor(r()*(b-a+1)),ok=L=>{const s=C.solve(L,C.start(L),1500);return!!s&&s.length<=this.LONG};let best=null;
  const from=L=>{const v=this.rate(L,40,7,goal+4);if(v==null)return;const e=Math.abs(v-goal);if((!best||e<=best.e)&&ok(L)){const w=this.rate(L,200,3);if(w!=null&&(!best||Math.abs(w-goal)<=best.e)){best={e:Math.abs(w-goal),v:w,L};return true}}};
  while(Date.now()-t0<time&&!(best&&best.e<.12+goal*.02)){
   const old=best,share=Date.now()-t0;
   if(!best||share<time*.35||r()<.12){
    const lanes=n<4?2:n<16||first?3:R(3,4),spots=t.lock?R(4,5):n<14?5:n<30||first?R(4,5):R(3,5),L=this.deal(k,lanes,spots,{lock:t.lock?first?2:R(2,5):0,fence:t.fence?this.fence(k,r):null,pick:t.pick?.3:0,ties:t.tie?first?1:R(1,n>100?3:2):0,most:n<8?12:[16,20,20,24,28,32][Math.max(0,(k.n-12)/2)],over:.3+r()*.6},r);
    if(L&&(!t.fence||L.fence))from(L)}
   else{
    // swap some critters over, and now and then change the spots
    const L={...best.L,lanes:best.L.lanes.map(a=>[...a])},at=()=>{const i=Math.floor(r()*L.lanes.length);return[i,Math.floor(r()*L.lanes[i].length)]};
    if(r()<.1)L.spots=Math.max(3,Math.min(5,L.spots+(best.v<goal?-1:1)));
    for(let z=r()<.2?R(4,10):R(1,3);z--;){const[i,a]=at(),[j,c]=at(),x=L.lanes[i][a],y=L.lanes[j][c];if(x.tie||y.tie)continue;L.lanes[i][a]=y;L.lanes[j][c]=x}
    from(L)}}
  if(!best)return null;
  const L=best.L;if(t.hide){const can=shuffle(L.lanes.flatMap(a=>a.filter((c,i)=>i&&!c.tie)),r);can.slice(0,Math.max(2,Math.round(can.length*.2))).forEach(c=>c.hide=true)}
  return{n,text:C.write(L),v:best.v,goal,e:best.e,ms:Date.now()-t0,critters:L.lanes.flat().length}}
};
