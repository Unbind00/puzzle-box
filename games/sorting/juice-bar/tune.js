// Makes the levels in levels.js for Juice bar. Needs shared/kit.js and rules.js loaded first, then call Bar.level(n) for
// each level. Each one gets a goal: how often a pretend player should win it. The player looks three pours ahead and likes a
// tidy board with room to spare. It was set by a real one: the old level 13, with 7 colors, felt easy and it wins that 90% of
// the time. A player who never looked ahead won it only 31% of the time, which made everything seem too hard.
const Bar={
 // share of games won. It stops falling at level 250
 goal(n){const p=[[1,1],[10,1],[15,.96],[25,.92],[40,.85],[80,.72],[150,.58],[250,.45]];let g=.45;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x+(y-x)*(n-a)/(b-a);break}
  return Juice.NEWS[n]?.98:Juice.hard(n)?g*.65:n>20&&n%10==1?1-(1-g)*.4:n>20&&n%10==5?g*.88:g},
 colors:n=>n<3?[3,3]:n<6?[4,4]:n<10?[5,5]:n<16?[6,7]:n<41?[6,8]:n<81?[6,9]:[7,10],
 // which twists a level has. Each arrives alone; two can meet from level 60 and three from level 150
 twists(n,r){
  const from={short:16,hidden:31,cork:51,order:81},t={};if(Juice.NEWS[n]){for(const k in from)if(from[k]==n)t[k]=1;return t}
  const open=shuffle(Object.keys(from).filter(k=>n>from[k]),r).sort((a,b)=>(n-from[a]<15?0:1)-(n-from[b]<15?0:1)||0),most=n<60?1:n<150?2:3;if(!open.length)return t;
  const many=r()<(n<60?.25:.12)?0:1+Math.floor(r()*most);open.slice(0,many).forEach(k=>t[k]=1);return t},
 // fewer is how many colors to leave out, for twists that bite harder than usual
 deal(n,t,r,fewer=0){
  const[lo,hi]=this.colors(n),C=Math.min(10,Math.max(Math.min(lo,5),lo+Math.floor(r()*(hi-lo+1))-fewer)),cols=shuffle([...Array(11).keys()],r).slice(0,C),all=shuffle(cols.flatMap(c=>[c,c,c,c]),r),g=[];
  for(let i=0;i<C;i++)g.push(all.slice(i*4,i*4+4));if(g.some(a=>Juice.full(a)))return null;
  const cap=g.map(()=>4),lock=g.map(()=>0);g.push([],[]);cap.push(4,t.short?2:4);lock.push(0,0);
  if(t.cork){const k=n>120&&C>6&&r()<.5?2:1;for(let i=0;i<k;i++)lock[C-1-i]=1+i}
  if(t.hidden){const p=n==31?.35:.3+r()*Math.min(.45,.1+n/400);for(let i=0;i<C;i++)for(let k=0;k<3;k++)if(r()<p)g[i][k]+=100}
  const order=t.order?shuffle([...cols],r).slice(0,n<100?1:1+Math.floor(r()*(n<150?2:3))):[];
  return{g,cap,lock,order}},
 // a pour as the player imagines it: whatever it uncovers stays unknown
 think(L,g,i,j){const t=g.slice();t[i]=[...g[i]];t[j]=[...g[j]];let k=Math.min(Juice.run(t[i]),L.cap[j]-t[j].length);while(k--)t[j].push(t[i].pop());return t},
 // how good a board looks: fewer changes of color, more room and more finished glasses
 tidy(L,g){let s=0;const f=L.lock.some(x=>x)?Juice.finished(g).length:0;
  g.forEach((a,i)=>{if(!a.length){s+=L.cap[i]==4?2.2:1.2;return}if(Juice.full(a)){s+=2.5;return}let q=1;for(let k=1;k<a.length;k++)if(a[k]!=a[k-1])q++;s-=q;if(q==1&&L.lock[i]<=f)s+=.8;if(a[a.length-1]>99)s+=.6});return s},
 look(L,g,d){if(Juice.done(g))return 99;const m=Juice.moves(L,g).filter(([i])=>g[i][g[i].length-1]<100);if(!m.length)return g.some(a=>a.length&&a[a.length-1]>99)?this.tidy(L,g):-60;
  if(!d)return this.tidy(L,g);let b=-60;for(const[i,j]of m.slice(0,6))b=Math.max(b,this.look(L,this.think(L,g,i,j),d-1));return b},
 // one game by the pretend player: the number of pours, or -1 when it gets stuck. It never goes back to a position
 play(L,r){let g=L.g,n=0;const seen=new Set([Juice.key(L,g)]);
  for(;;){if(Juice.done(g))return n;let best=null,s=-1e9;
   for(const[i,j]of Juice.moves(L,g).slice(0,9)){const h=Juice.pour(L,g,i,j);if(seen.has(Juice.key(L,h)))continue;const w=this.look(L,this.think(L,g,i,j),2)+r()*2;if(w>s){s=w;best=h}}
   if(!best||++n>120)return-1;g=best;seen.add(Juice.key(L,g))}},
 wins(L,games,r){let w=0,p=0;for(let i=0;i<games;i++){const v=this.play(L,r);if(v>=0){w++;p+=v}}return{rate:w/games,pours:w?p/w:0}},
 write:L=>L.g.map((a,i)=>(L.lock[i]||'')+(a.length?a.map(c=>String.fromCharCode(c>99?c-100+65:c+97)).join(''):L.cap[i]==2?'_':'-')).join()+(L.order.length?':'+L.order.map(c=>String.fromCharCode(97+c)).join(''):''),
 // ms is how long to keep looking for a closer match
 level(n,ms=3000){
  const r=rng(n*4391+11),t=this.twists(n,r),goal=this.goal(n),t0=Date.now();let best=null,fewer=0,lean=0;
  while(Date.now()-t0<ms||!best&&Date.now()-t0<20000){
   const L=this.deal(n,t,r,fewer);if(!L||!Juice.solve(L,L.g,3000))continue;
   const q=this.wins(L,8,r).rate-goal;lean+=Math.sign(q)*(Math.abs(q)>.2);
   if(lean<-3){lean=0;fewer=Math.min(4,fewer+1)}else if(lean>3){lean=0;fewer=Math.max(-1,fewer-1)}
   if(Math.abs(q)>.25)continue;
   const w=this.wins(L,40,r),e=Math.abs(w.rate-goal);if(w.pours>38)continue;if(!best||e<best.e)best={e,L,w};if(e<.05)break}
  return{text:this.write(best.L),rate:best.w.rate,pours:best.w.pours,goal,twists:Object.keys(t).join('+')}}
};
