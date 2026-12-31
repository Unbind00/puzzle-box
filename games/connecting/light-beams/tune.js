// Makes the levels in levels.js for Light beams. Needs shared/kit.js and rules.js loaded first, then call Rays.level(n) for each
// level. Every level has one answer. How hard it is, is how many times a player who fixes one beam at a time, without
// thinking about the others, would have to go back to one: "beams fixed".
const Rays={
 COLORS:[0,1,2,3,5,7],
 size(n,r){const o=n<9?['55']:n<16?['56']:n<31?['56','66']:n<51?['66','67']:n<81?['67','68']:n<151?['68','78']:['78','79'];return[...o[Beams.NEWS[n]?0:Math.floor(r()*o.length)]].map(Number)},
 lamps:(n,r)=>n<3?1:n<16?2:Beams.NEWS[n]?2:n<51?3:n<121?3+(r()<.5?1:0):4+(r()<.35?1:0),
 // out of every 20 levels, how many have no twist, one, two and three
 mix:n=>n<31?[4,16]:n<51?[3,17]:n<81?[2,12,6]:n<151?[1,8,9,2]:n<251?[0,5,9,6]:[0,3,8,9],
 // which twists a level has. Each arrives alone, and is favored for the 15 levels after that
 twists(n,r){
  const from={split:16,link:31,both:51,glass:81,owl:121},t={};if(Beams.NEWS[n]){for(const k in from)if(from[k]==n)t[k]=1;return t}
  const fresh=k=>n-from[k]<15?0:1,open=shuffle(Object.keys(from).filter(k=>n>from[k]),r).sort((a,b)=>fresh(a)-fresh(b));if(!open.length)return t;
  const block=(n-1)/20|0,mix=this.mix(n),many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(block*977+mix[1]*31+5))[(n-1)%20];open.slice(0,many).forEach(k=>t[k]=1);return t},
 // one try at a level with these twists, or null
 build(n,w,h,lamps,t,r){
  const N=w*h,R=k=>Math.floor(r()*k),L={w,h,kind:Array(N).fill(0),gem:{},tint:{},lamps:[],link:{},start:{}},bag=shuffle([...Array(N).keys()],r),cols=shuffle([...this.COLORS],r),many=Math.round(N*(n<16?.16+n*.008:n<51?.3:.34)*(.85+r()*.3));
  for(let i=0;i<lamps;i++){const c=bag.pop(),d=R(4);if(Beams.next(L,c,d)<0)return null;L.kind[c]=3;L.lamps.push({c,d,col:cols[i]})}
  for(let i=0;i<many;i++){const c=bag.pop();L.kind[c]=1;L.start[c]=R(2)}
  let T=Beams.trace(L,L.start);const mir=s=>s.p.filter(c=>L.kind[c]==1);if(T.segs.some(s=>mir(s).length<(n<3?1:n<31?2:3)))return null;
  if(t.split){const k=n>150&&r()<.5?2:1;for(let i=0;i<k;i++){const s=T.segs[i],o=mir(s);L.kind[o[R(Math.min(3,o.length))]]=5}T=Beams.trace(L,L.start)}
  if(t.link){const k=n<51?2:2+R(2),used=new Set();for(let i=0;i<k;i++){const[a,b]=shuffle([...Array(lamps).keys()],r),of=q=>T.segs.filter(s=>s.col==cols[q]).flatMap(mir).filter(c=>!used.has(c)),x=of(a)[R(of(a).length)],y=of(b).filter(c=>c!=x);if(x==null||!y.length)return null;const z=y[R(y.length)];used.add(x);used.add(z);L.link[x]=L.link[z]='ABC'[i]}}
  if(t.both){let ok=false;for(const[a,b]of shuffle(T.segs.flatMap((s,i)=>T.segs.slice(i+1).filter(q=>q.col!=s.col).map(q=>[s,q])),r)){const o=a.p.slice(4).filter(c=>!L.kind[c]&&b.p.indexOf(c)>3);if(o.length){const c=o[R(o.length)];L.kind[c]=4;L.gem[c]=[a.col,b.col].sort();ok=true;break}}if(!ok)return null;T=Beams.trace(L,L.start)}
  for(const s of T.segs){if(s.end=='on')continue;const o=s.p.map((c,i)=>i>0&&!L.kind[c]?c:-1).filter(c=>c>=0);if(!o.length)return null;const c=o[o.length-1-R(Math.min(3,o.length))];if(L.kind[c])return null;L.kind[c]=4;L.gem[c]=[s.col]}
  T=Beams.trace(L,L.start);if(!T.won)return null;
  const perGem=new Set(T.segs.filter(s=>L.kind[s.p.at(-1)]==4).map(s=>s.p.at(-1)));if(perGem.size!=Object.keys(L.gem).length||T.segs.some(s=>L.kind[s.p.at(-1)]!=4))return null;
  if(T.segs.some(s=>s.p.filter(c=>L.kind[c]==1||L.kind[c]==5).length<(n<3?1:2)&&s.p[0]==L.lamps.find(l=>l.col==s.col).c))return null;
  const K=Beams.knobs(L);if(K.length>30)return null;
  const lit={};for(const s of T.segs)s.p.forEach(c=>(lit[c]??=new Set()).add(s.col));
  // while there is a second answer, or a twist is missing, something goes in its way: an owl, glass or a wall
  const wall=n<16?3:n<81?6:8,owls=t.owl?1+(n>200?R(2):0):0,panes=t.glass?1+R(2):0;let walls=0,o=0,g=0;
  for(let z=0;z<20;z++){const A=Beams.answers(L,3,K);if(!A)return null;const other=A.find(a=>a.val&a.on);if(!other&&o>=owls&&g>=panes)break;
   const m={},v=other?other.val:R(2**30);K.forEach((q,i)=>q.forEach(c=>m[c]=L.start[c]^(v>>i&1)));const x=Beams.trace(L,m),dark=[],mine=[];
   for(const s of x.segs)for(const c of s.p)if(!L.kind[c]){if(!lit[c])dark.push(c);else if(lit[c].size==1&&!lit[c].has(s.col))mine.push(c)}
   if(g<panes&&mine.length){const c=mine[R(mine.length)];L.kind[c]=6;L.tint[c]=[...lit[c]][0];g++;continue}
   if(o<owls&&dark.length){L.kind[dark[R(dark.length)]]=7;o++;continue}
   if(other){if(!dark.length||walls++>=wall)return null;L.kind[dark[R(dark.length)]]=2}}
  if(o<owls||g<panes)return null;const A=Beams.answers(L,2,K);if(!A||A.length!=1)return null;
  return{L,lit}},
 // Adds false ways, one mirror at a time, and takes out walls, while there is still just one answer, until a level is about as
 // hard as it should be. L has its mirrors the way they are in the answer, so whatever is put in a dark square can't spoil it.
 climb(b,goal,r,steps=260){
  const{L,lit}=b,R=k=>Math.floor(r()*k),far=x=>Math.abs(Math.log(x/goal)),N=L.kind.length,most=N*.45;let now=this.rate(L,24).fixed;
  for(let z=0;z<steps&&far(now)>.1;z++){
   const dark=L.kind.map((k,c)=>!lit[c]&&(k==0||k==2||k==1&&!L.link[c])?c:-1).filter(c=>c>=0);if(!dark.length)break;
   const old=[];for(let k=1+R(2);k--;){const c=dark[R(dark.length)],was=L.kind[c],to=was==0?(r()<.85?1:2):was==2?(r()<.6?1:0):r()<.5?0:2;old.push([c,was,L.start[c]]);L.kind[c]=to;if(to==1)L.start[c]=R(2);else delete L.start[c]}
   const back=()=>{for(const[c,k,m]of old.reverse()){L.kind[c]=k;if(m==null)delete L.start[c];else L.start[c]=m}},K=Beams.knobs(L);
   if(K.length>30||L.kind.filter(k=>k==1).length>most||L.kind.filter(k=>k==2).length>N/6){back();continue}
   const P=L.lamps.map(l=>Beams.routes(L,l,K));if(P.some(p=>!p||p.length>12||p.nodes>900)||Beams.answers(L,2,K).length!=1){back();continue}
   const x=this.rate(L,24).fixed;if(far(x)<=far(now)+.02)now=x;else back()}
  return now},
 // turns mirrors to begin with every gem dark, every owl asleep and most of the mirrors that matter wrong. null if it can't
 begin(L,n,r){
  const K=Beams.knobs(L),A=Beams.answers(L,2,K);if(!A||A.length!=1)return null;const need=K.map((_,i)=>A[0].on>>i&1?i:-1).filter(i=>i>=0),sol=L.start,least=Math.ceil(need.length*(n<16?.4:.5)),owls=L.kind.includes(7);
  for(let z=0;z<80;z++){let v=0;K.forEach((_,i)=>{if(r()<.55)v|=1<<i});if(need.filter(i=>v>>i&1).length<least)continue;const m={};K.forEach((q,i)=>q.forEach(c=>m[c]=sol[c]^(v>>i&1)));const x=Beams.trace(L,m);if(x.woke.size||Object.values(x.lit).some(Boolean))continue;
   const S={...L,start:m};delete S.answer;if(owls){const k=this.risk(S,K,r);if(k<.25||k>.97)continue}return S}
  return null},
 // how many beams a level should take. It stops rising at level 250
 goal(n){const p=[[1,1],[4,2],[15,3.5],[30,6],[50,9],[80,14],[150,26],[250,50]];let g=50;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x+(y-x)*(n-a)/(b-a);break}
  return Beams.NEWS[n]?3+n/60:Beams.hard(n)?g*1.5:n>20&&n%10==1?g*.45:n>20&&n%10==5?g*1.2:g},
 // the best level found in time milliseconds
 level(n,time=2500,seed=1){
  const t0=Date.now(),r=rng(n*999+seed),goal=this.goal(n),t=this.twists(n,rng(n*131+7));let best=null;
  while(Date.now()-t0<time){const[w,h]=this.size(n,r),b=this.build(n,w,h,this.lamps(n,r),t,r);if(!b)continue;this.climb(b,goal,r);const L=this.begin(b.L,n,r);if(!L)continue;
   const q=this.rate(L,120);if(q.ways.some(w=>w>12))continue;const off=Math.abs(Math.log(q.fixed/goal));if(!best||off<best.off)best={off,...q,goal,text:Beams.write(L)};if(off<.06)break}
  return best},
 // on an owl level, how often doing the right taps in any old order wakes one. 1 when no order works
 risk(L,K,r){const a=Beams.answers(L,1,K)[0],m0=L.start,todo=K.filter((_,i)=>a.val>>i&1);let bad=0;const m=()=>({...m0});
  let q=m(),k=0;for(;k<40;k++){const c=Beams.hint(L,q);if(c<0)break;q=Beams.tap(L,q,c)}if(!Beams.trace(L,q).won)return 1;
  for(let i=0;i<40;i++){let q=m();for(const g of shuffle([...todo],r)){q=Beams.tap(L,q,g[0]);if(Beams.trace(L,q).woke.size){bad++;break}}}return bad/40},
 // beams fixed: picks a beam that isn't right, puts it on any way that works for it alone, and goes on until all are right
 rate(L,runs=60){
  const K=Beams.knobs(L),P=L.lamps.map(l=>Beams.routes(L,l,K)),r=rng(99),ok=(i,s)=>P[i].some(q=>(s&q.on)==q.val);let sum=0;
  for(let k=0;k<runs;k++){let s=Math.floor(r()*2**30),t=0;for(;t<400;t++){const o=P.map((_,i)=>i).filter(i=>!ok(i,s));if(!o.length)break;const i=o[Math.floor(r()*o.length)],q=P[i][Math.floor(r()*P[i].length)];s=s&~q.on|q.val}sum+=Math.log2(t+1)}
  return{fixed:2**(sum/runs)-1,ways:P.map(p=>p.length),looks:P.reduce((a,p)=>a+p.nodes,0)}}
};
