// Shell game: one ball and one shuffle a level. Here is where the cups stand, how hard each level is, and how the cups get shuffled. Shuffles are made fresh every time.
const Shells={
 // the level each trick first shows up on
 FROM:{double:11,ring:26,fake:46,hop:76,triple:106},
 // where the cups stand, and how big they are drawn when there are many
 SPOTS:{3:[[60,150],[180,150],[300,150]],4:[[105,90],[255,90],[105,250],[255,250]],5:[[60,90],[180,90],[300,90],[120,250],[240,250]],6:[[60,90],[180,90],[300,90],[60,250],[180,250],[300,250]],
  7:[[110,80],[250,80],[55,205],[180,205],[305,205],[110,330],[250,330]]},
 size:n=>n>6?.86:1,
 // every tenth level is a hard one, and the one after it is a breather. New cups come in on a breather
 hard:n=>n>19&&n%10==0,
 easy:n=>n>20&&n%10==1,
 cups:n=>n<8?3:n<31?4:n<61?5:n<91?6:7,
 line(p,n){for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(n-a)/(b-a)}return p[p.length-1][1]},
 // Moves, and milliseconds for a swap. Each new cup comes with fewer and slower moves, and then it builds up again
 MOVES:[[1,4],[7,7],[8,6],[30,11],[31,10],[60,13],[61,11],[90,14],[91,12],[160,16],[250,20]],
 TIME:[[1,640],[7,530],[8,550],[30,440],[31,460],[60,410],[61,440],[90,395],[91,430],[160,395],[250,350]],
 // how much of the moves each trick takes up, and how long it lasts next to a swap
 SHARE:{double:.3,ring:.2,fake:.15,hop:.1,triple:.25},
 LASTS:{ring:1.25,fake:.9},
 // Which tricks level n has. A new one comes alone, and comes back a few times soon after. Never the same ones as the level before, when there is a choice
 known:[],
 tricks(n){
  for(let m=this.known.length||1;m<=n;m++){
   const F=this.FROM,now=Object.keys(F).find(k=>F[k]==m),open=Object.keys(F).filter(k=>F[k]<m),recent=open.find(k=>[2,3,5,7].includes(m-F[k])),r=rng(m*7919);
   if(now){this.known[m]=[now];continue}
   const many=m<27?[0,1,1]:m<77?[1,1,2]:m<107?[1,2,2]:m<181?[2,2,3]:[2,3,3],want=Math.min(open.length,this.easy(m)?m<107?1:2:this.hard(m)?many[2]:many[Math.floor(r()*3)]);let t;
   for(let i=0;i<30;i++){t=shuffle([...open],r);if(recent&&want){t.splice(t.indexOf(recent),1);t.unshift(recent)}t=t.slice(0,want).sort();if(t.join()!=(this.known[m-1]||[]).join())break}
   this.known[m]=t}
  return this.known[n]},
 level(n){
  const slow=this.NEWS[n]||this.easy(n),hard=this.hard(n);
  return{n,cups:this.cups(n),tricks:this.tricks(n),moves:Math.round(this.line(this.MOVES,n)*(hard?1.15:slow?.85:1)),time:Math.round(this.line(this.TIME,n)*(hard?.92:slow?1.1:1)),ball:n<8?.8:.62}},
 lasts:(L,kind)=>L.time*(Shells.LASTS[kind]||1),
 // A move is {kind, loops}. In a loop, the cup on each place goes to the next place. A fake only pretends to, and with a hop the ball goes
 // from the first place to the second while the cups stay. Gives null when it came out badly.
 raw(L,r){
  const N=L.cups,all=L.moves,kinds=Array(all).fill(''),any=a=>a[Math.floor(r()*a.length)];
  // Every trick of the level is in the shuffle. A hop shows where the ball is, so it only comes in the first half
  for(const k of[...L.tricks].sort((a,b)=>(b=='hop')-(a=='hop')))for(let i=Math.max(1,Math.round(all*this.SHARE[k]));i>0;i--){
   const free=[...kinds.keys()].filter(j=>j&&!kinds[j]&&(k!='hop'||j<=all/2)&&(k!='hop'&&k!='fake'||kinds[j-1]!=k&&kinds[j+1]!=k));if(!free.length)break;kinds[any(free)]=k}
  const start=Math.floor(r()*N),moves=[];let at=start,last='',idle=0;
  for(const kind of kinds)for(let t=0;;t++){if(t>40)return null;
   const p=shuffle([...Array(N).keys()],r);
   // most moves take the cup with the ball, and it never sits still for more than two in a row
   if(!moves.length||idle>1||kind=='hop'||r()<L.ball){p.splice(p.indexOf(at),1);p.unshift(at)}
   if(idle>1&&kind=='fake')return null;
   const loops=kind=='ring'?[p.slice(0,3)]:kind=='triple'?[p.slice(0,2),p.slice(2,4),p.slice(4,6)]:kind=='double'?[p.slice(0,2),p.slice(2,4)]:[p.slice(0,2)],key=JSON.stringify(loops.map(c=>[...c].sort()).sort());
   if(key==last)continue; // the same cups don't trade straight back
   last=kind=='fake'||kind=='hop'?'':key;const m={kind,loops},to=this.next(m,at);idle=to==at?idle+1:0;at=to;moves.push(m);break}
  // with few cups the ball would come home too often
  if(at==start&&N<5&&r()<.8)return null;
  return{start,moves}},
 deal(L,r){for(;;){const D=this.raw(L,r);if(D)return D}},
 // where the ball is after a move, when it was on place at
 next(m,at){const c=m.kind!='fake'&&m.loops.find(c=>c.includes(at));return c?c[(c.indexOf(at)+1)%c.length]:at},
 end:D=>D.moves.reduce((at,m)=>Shells.next(m,at),D.start),
 // where a cup is, k of the way (0 to 1) from a to b, swinging out to one side
 path(a,b,k,fake){const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.hypot(dx,dy),h=Math.sin(Math.PI*(fake?Math.min(1,k*2):k))*Math.min(46,q*.28);return[a[0]+dx*k-dy/q*h,a[1]+dy*k+dx/q*h]},
 NEWS:{
  11:{name:'Two swaps at once',text:'Two pairs of cups can swap at the same time. Stay with the ball.',on:L=>L.tricks.includes('double')},
  26:{name:'Ring of three',text:'Three cups can move at once, each to the next one\u2019s place.',on:L=>L.tricks.includes('ring')},
  46:{name:'Fake swap',text:'Two cups set off, stop half way, and go back. Nothing has changed.',on:L=>L.tricks.includes('fake')},
  76:{name:'Hopping ball',text:'Two cups tip up, and the ball hops from one to the other. Follow it from there.',on:L=>L.tricks.includes('hop')},
  106:{name:'Three swaps at once',text:'Three pairs of cups can swap at the same time. Only one of them has the ball.',on:L=>L.tricks.includes('triple')}}
};
