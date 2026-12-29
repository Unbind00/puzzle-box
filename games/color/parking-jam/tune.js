// Makes the levels in levels.js. Needs shared/kit.js and rules.js loaded first, then call Lots.level(n) for each level
// and join the text it gives with spaces.
// A level is rated by a pretend player, not by its fewest moves. The player sees the way out from seven moves away.
// Before that they go for whatever looks best, which is having fewer cars in the way, and they remember where they have
// been. The rating is how many moves they need on average, so it goes up when the move that looks right is wrong.
const Lots={
 SEES:7, // how many moves ahead the pretend player spots the way out
 goal(n){const p=[[1,3],[5,6],[10,10],[15,17],[30,50],[60,110],[100,165],[150,215],[200,270],[250,320]];let g=320;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x*(y/x)**((n-a)/(b-a));break}
  return Parking.NEWS[n]?g*.5:Parking.hard(n)?g*1.5:n>20&&n%10==1?g*.45:n>20&&n%10==5?g*1.2:g},
 // the most moves a level may need, so that harder never just means longer
 most:n=>n<16?4+n:n<60?18:n<150?22:26,
 size:(n,r)=>n<91?6:r()<Math.min(.65,.25+(n-90)/200)?7:6,
 from:{rocks:16,one:31,tow:51,two:81,gate:121},
 twists(n,r){
  const t={};if(Parking.NEWS[n]){for(const k in this.from)if(this.from[k]==n)t[k]=1;return t}
  const open=shuffle(Object.keys(this.from).filter(k=>n>this.from[k]),r);if(!open.length)return t;
  // a twist that is still new comes up more often
  open.sort((a,b)=>(n-this.from[b]<20)-(n-this.from[a]<20));
  const q=r(),want=n<51?q<.75?1:0:n<101?q<.15?0:q<.75?1:2:n<151?q<.08?0:q<.5?1:2:q<.25?1:q<.75?2:3;
  open.slice(0,want).forEach(k=>t[k]=1);return t},
 // whether a car or planter fits, and which squares are taken
 taken(L,but=-1){const g=Array(L.N**2).fill(0);for(const q of L.rocks)g[q]=1;L.cars.forEach((c,i)=>{if(i!=but)this.span(L.N,c).forEach(q=>g[q]=1)});return g},
 span:(N,c)=>Array.from({length:c.len},(_,k)=>c.down?(c.y+k)*N+c.x:c.y*N+c.x+k),
 // a spot for one more car, away from the lines of the cars that have to leave, or null
 spot(L,r,but=-1){const N=L.N,R=k=>Math.floor(r()*k),g=this.taken(L,but),blue=L.cars[1]&&L.cars[1].out?L.cars[1].x:-1;
  for(let k=0;k<30;k++){const down=r()<.55,len=r()<(N==6?.68:.55)?2:3,f=R(N),v=R(N+1-len);if(!down&&f==L.cars[0].y||down&&f==blue)continue;const c={x:down?f:v,y:down?v:f,down,len,one:0,tie:-1};if(this.span(N,c).every(q=>!g[q]))return c}
  return null},
 // parks cars at random
 deal(N,T,r){
  const R=k=>Math.floor(r()*k),L={N,cars:[{x:R(N-3),y:N==6?2+R(2):2+R(3),down:false,len:2,out:true,one:0,tie:-1}],rocks:[],gate:null},C=L.cars;
  if(T.two){const up=r()<.5,c={x:R(N),y:R(N-2)+(up?1:0),down:true,len:2,out:true,up,one:0,tie:-1};if(this.span(N,c).some(q=>this.taken(L)[q]))return null;C.push(c)}
  if(T.rocks)for(let k=0,w=1+R(3);k<40&&L.rocks.length<w;k++){const q=R(N*N);if(!this.taken(L)[q]&&(q/N|0)!=C[0].y&&!(T.two&&q%N==C[1].x))L.rocks.push(q)}
  const want=(N==6?8:12)+R(4)-(T.rocks?1:0);while(C.length<want){const c=this.spot(L,r);if(!c)break;C.push(c)}
  const free=()=>C.map((c,i)=>i).filter(i=>!C[i].out&&!C[i].one&&C[i].tie<0);
  if(T.tow){const o=[];C.forEach((a,i)=>C.forEach((b,j)=>{if(j<=i||a.out||b.out||a.down!=b.down)return;const[la,lb,va,vb]=a.down?[a.x,b.x,a.y,b.y]:[a.y,b.y,a.x,b.x];if(Math.abs(la-lb)==1&&va<vb+b.len&&vb<va+a.len)o.push([i,j])}));if(!o.length)return null;const[i,j]=o[R(o.length)];C[i].tie=j;C[j].tie=i}
  if(T.one)for(const i of shuffle(free(),r).slice(0,1+R(2)))C[i].one=r()<.5?1:-1;
  if(T.gate){const f=free();if(!f.length)return null;const i=f[R(f.length)];L.gate={car:i,v:R(N+1-C[i].len)}}
  return L},
 // the same lot with one thing changed
 change(L,r){
  const R=k=>Math.floor(r()*k),M={...L,cars:L.cars.map(c=>({...c})),rocks:[...L.rocks],gate:L.gate&&{...L.gate}},C=M.cars,x=r();
  if(x<.12&&M.gate){M.gate.v=R(L.N+1-C[M.gate.car].len);return M}
  if(x<.25&&M.rocks.length){const k=R(M.rocks.length),q=R(L.N**2);if(this.taken(M)[q]||(q/L.N|0)==C[0].y||C[1].out&&q%L.N==C[1].x)return null;M.rocks[k]=q;return M}
  if(x<.4){const c=this.spot(M,r);if(!c||C.length>16)return null;C.push(c);return M}
  const f=C.map((c,i)=>i).filter(i=>!C[i].out&&C[i].tie<0&&!(M.gate&&M.gate.car==i)),i=f[R(f.length)];if(i==null)return null;
  if(x<.5&&i==C.length-1&&C.length>7&&!C[i].one){C.pop();return M}
  const c=this.spot(M,r,i);if(!c)return null;C[i]={...c,one:C[i].one&&(r()<.5?1:-1)};return M},
 // every lot that can come up from here, how they lead to each other, and how far each is from done (-1: no way out)
 graph(L,p0,cap){
  const id=new Map([[Parking.key(p0),0]]),all=[p0],next=[],back=[[]];
  for(let h=0;h<all.length;h++){const p=all[h],o=next[h]=[];if(Parking.won(L,p))continue;
   for(const m of Parking.moves(L,p)){const t=Parking.go(L,p,m[0],m[1]),k=Parking.key(t);let j=id.get(k);if(j===undefined){j=all.length;if(j>=cap)return null;id.set(k,j);all.push(t);back.push([])}o.push([j,m[0]]);back[j].push(h)}}
  const far=new Int16Array(all.length).fill(-1),line=[];all.forEach((p,i)=>{if(Parking.won(L,p)){far[i]=0;line.push(i)}});
  for(let h=0;h<line.length;h++)for(const j of back[line[h]])if(far[j]<0){far[j]=far[line[h]]+1;line.push(j)}
  return{all,next,far}},
 // how jammed a lot looks: the cars in the way of each one that has to leave, and what is in the way of those
 jam(L,p){
  const N=L.N,g=Parking.grid(L,p);let s=0;
  const line=(c,v)=>g[c.down?v*N+c.x:c.y*N+v],free=(c,i,lo,hi)=>{let k=0,was=-1;for(let v=lo;v<=hi;v++){const q=line(c,v);if(q>=0&&q!=i&&q!=was){k+=q==99?4:1;was=q}}return k};
  const clear=(j,sq)=>{const c=L.cars[j],at=c.down?sq/N|0:sq%N,a=at-c.len,b=at+1;let m=4;if(a>=0&&c.one<=0)m=Math.min(m,free(c,j,a,p[j]-1));if(b+c.len<=N&&c.one>=0)m=Math.min(m,free(c,j,p[j]+c.len,b+c.len-1));return m};
  L.cars.forEach((c,i)=>{if(!c.out||p[i]==7)return;s++;const lo=c.up?0:p[i]+c.len,hi=c.up?p[i]-1:N-1;for(let v=lo;v<=hi;v++){const sq=c.down?v*N+c.x:c.y*N+v,q=g[sq];if(q>=0&&q<99)s+=1+.7*clear(q,sq)}});
  if(L.gate&&p[0]!=7){const c=L.cars[L.gate.car],a=p[L.gate.car],v=L.gate.v;if(a!=v)s+=1+(a<v?free(c,L.gate.car,a+c.len,v+c.len-1):free(c,L.gate.car,v,a-1))}
  return s},
 rate(L,G,at,r,runs=24){
  const jam=G.jam??=new Map(),J=i=>{let v=jam.get(i);if(v===undefined)jam.set(i,v=this.jam(L,G.all[i]));return v};let sum=0;
  for(let q=0;q<runs;q++){let i=at,n=0,last=-1;const been=new Map([[at,1]]);
   while(n<1200){const f=G.far[i];if(f>=0&&f<=this.SEES){n+=f;break}
    const o=G.next[i];if(!o.length||f<0&&r()<.25){i=at;n+=2;last=-1;continue}
    const w=o.map(([j,c])=>Math.exp((J(i)-J(j))*1.1)*.3**(been.get(j)||0)*(c==last?.25:1));let x=r()*w.reduce((a,b)=>a+b,0),k=0;while(k<o.length-1&&(x-=w[k])>0)k++;
    [i,last]=o[k];been.set(i,(been.get(i)||0)+1);n++}
   sum+=Math.min(n,1200)}
  return sum/runs},
 // How many of a level's twists make no difference. Every one has to: without it the level would be shorter, or for a
 // one-way car, moving it at the wrong time can spoil things.
 idle(L,p,far,T,trap){
  const quicker=(M,d)=>{const seen=new Set([Parking.key(p)]);let q=[p];for(let n=0;n<d;n++){const o=[];for(const a of q)for(const m of Parking.moves(M,a)){const t=Parking.go(M,a,m[0],m[1]),k=Parking.key(t);if(seen.has(k))continue;if(Parking.won(M,t))return true;if(seen.size>24000)return false;seen.add(k);o.push(t)}q=o}return false};
  const cars=f=>L.cars.map(c=>({...c,...f}));let k=0;
  if(T.rocks&&!quicker({...L,rocks:[]},far-1))k++;if(T.one&&!trap&&!quicker({...L,cars:cars({one:0})},far-1))k++;
  if(T.tow&&!quicker({...L,cars:cars({tie:-1})},far-1))k++;if(T.gate&&!quicker({...L,gate:null},far-1))k++;
  if(T.two){const c=cars({});c[1].out=false;if(!quicker({...L,cars:c},far-2))k++}
  return k},
 // Starts from a random lot and keeps the changes that bring it closer to the goal. keep, if given, is called with every
 // good lot found on the way, since one that is wrong for this level may suit another. lot tells which of them are related.
 level(n,time=9000,cap=16000,go=0,keep){
  const r=rng(n*6421+11+go*977),T=this.twists(n,r),N=this.size(n,r),goal=this.goal(n),most=this.most(n),lo=n<4?n+1:Math.min(most-6,3+Math.sqrt(goal)*.6|0),t0=Date.now();let best=null,L=null,now=99,bad=0,lot=0;
  while(Date.now()-t0<time){
   if(!L||bad>40){L=this.deal(N,T,r);now=99;bad=0;lot++;if(!L)continue}
   const M=now==99?L:this.change(L,r);if(!M){bad++;continue}
   const G=this.graph(M,Parking.start(M),cap);
   if(!G){bad++;if(now==99){const c=M.cars.length<16&&this.spot(M,r);if(c)M.cars.push(c);else L=null}continue}
   let top=0,score;const o=[];
   // any lot along the way can be the start, as long as nobody has left and the key spot is in plain sight
   for(let k=0;k<G.far.length;k++){const f=G.far[k],p=G.all[k];if(f<1||p[0]==7||M.cars[1].out&&p[1]==7)continue;if(f>top)top=f;if(f<lo||f>most)continue;
    if(M.gate){const c=M.cars[M.gate.car],g=Parking.grid(M,p);if(Array.from({length:c.len},(_,z)=>g[c.down?(M.gate.v+z)*N+c.x:c.y*N+M.gate.v+z]).some(q=>q>=0))continue}o.push(k)}
   if(!o.length)score=10+Math.abs(lo-top);
   else{score=9;const trap=G.far.some(f=>f<0);shuffle(o,r).sort((a,b)=>goal>60?(G.far[b]>>2)-(G.far[a]>>2):0);
    for(const k of[...o.slice(0,3),...o.slice(o.length>>1).slice(0,2)]){const q=this.rate(M,G,k,r,8);let e=Math.abs(Math.log(q/goal));if(e<.7||keep&&q>30&&q<600){const v=this.rate(M,G,k,r,40);e=Math.abs(Math.log(v/goal));const w=this.idle(M,G.all[k],G.far[k],T,trap);if(w)e+=.5+w*.5;else{const text=Parking.write(M,G.all[k],G.far[k]);if(!best||e<best.e)best={e,v,text};if(keep)keep({text,rate:v,twists:Object.keys(T),lot:go+'.'+lot})}}else e+=1;score=Math.min(score,e)}}
   if(score<=now){if(score<now)bad=0;else bad++;now=score;L=M}else bad++;
   if(best&&(best.e<.12||best.e<.3&&Date.now()-t0>time*.4))break}
  // when nothing good turns up, try again with other twists
  return best&&best.e<.5?{text:best.text,rate:best.v,goal,twists:Object.keys(T)}:go<5?this.level(n,time,cap,go+1,keep):{text:'NONE',rate:0,goal,twists:Object.keys(T)}}
};
