// Makes the boards in levels.js for Loose ends. Needs shared/kit.js and rules.js loaded first, then call Knot.level(n) for each
// level. Every board has one answer, and it can be found by reasoning. How hard it is, is counted in what-ifs: "if this piece
// went this way, something would get stuck, so it can't". Everything else follows straight from the pieces around it.
const Knot={
 // how many what-ifs a board should take. It stops rising at level 250
 goal(n){const p=[[1,0],[15,0],[30,2],[50,4],[80,7],[150,10],[250,14]];let g=14;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x+(y-x)*(n-a)/(b-a);break}
  return Loose.NEWS[n]?n==81?3:n==16?0:1:Math.round(Loose.hard(n)?g*1.4:n>20&&n%10==1?g*.4:n>20&&n%10==5?g*1.2:g)},
 // how many pieces a single what-if may settle before it goes wrong
 far:n=>n<31?5:n<81?7:n<151?10:13,
 size(n,r){const o=n<4?['33']:n<9?['34']:n<16?['44','45']:n<31?['45','55']:n<51?['55','56']:n<81?['56','57']:n<151?['57','67']:['67','68'];return[...(Loose.NEWS[n]?o[0]:o[Math.floor(r()*o.length)])].map(Number)},
 // out of every 20 levels, how many have no twist, one, two and three
 mix:n=>n<31?[2,18]:n<51?[4,16]:n<81?[2,12,6]:n<151?[1,8,9,2]:n<251?[0,5,8,7]:[0,3,8,9],
 // which twists a board has. Each arrives alone, and is favored for the 15 levels after that. One rope and dyes can't meet
 twists(n,r){
  const from={links:16,one:31,dyes:51,wrap:81},t={};if(Loose.NEWS[n]){for(const k in from)if(from[k]==n)t[k]=1;return t}
  const fresh=k=>n-from[k]<15?0:1,open=shuffle(Object.keys(from).filter(k=>n>from[k]),r).sort((a,b)=>fresh(a)-fresh(b));if(!open.length)return t;
  const block=(n-1)/20|0,mix=this.mix(n),many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(block*977+mix[1]*31+5))[(n-1)%20];let k=0;
  if(n>100&&many==1&&open[0]=='links')open.push(open.shift()); // too mild to be on its own by now
  for(const x of open)if(k<many&&!(x=='one'&&t.dyes||x=='dyes'&&t.one)){t[x]=1;k++}return t},
 // a board with joints put in at random
 board(w,h,t,r){const p=.44+r()*.2,L={w,h,wrap:!!t.wrap,one:!!t.one,links:[],col:[],m:Array(w*h).fill(0)},join=(c,d)=>{const e=Loose.next(L,c,d);L.m[c]|=d;L.m[e]|=Loose.opp[d]};
  for(let c=0;c<w*h;c++)for(const d of[2,4])if(Loose.next(L,c,d)>=0&&r()<p)join(c,d);
  for(let c=0;c<w*h;c++)if(!L.m[c]){const o=[1,2,4,8].filter(d=>Loose.next(L,c,d)>=0);join(c,o[Math.floor(r()*o.length)])}return L},
 // adds the twists to a finished board, or null when it doesn't suit them. seed keeps the choice steady while a board is improved
 dress(L,t,seed){const N=L.m.length,R=Loose.ropes(L,Array(N).fill(0));if(t.one&&R.length>1||L.m.filter(m=>m==15).length>N/7)return null;
  L.col=L.m.map(()=>-1);L.links=[];const r=rng(seed),lot=L.m.map(()=>r());
  if(t.dyes){let k=0;for(const rope of R){const e=rope.filter(i=>[1,2,4,8].includes(L.m[i]));if(!e.length)continue;e.forEach((i,q)=>{if(!q||lot[i]<.6)L.col[i]=k%2});k++}if(k<2)return null}
  if(t.links){const o=[...Array(N).keys()].filter(i=>L.m[i]!=15).sort((a,b)=>lot[a]-lot[b]),k=N<21?2:N<36?3:4;for(let i=0;i<k&&o.length>1;i++)L.links.push([o.shift(),o.shift()])}
  return L},
 // Works through a board, crossing out turns until nothing more follows. Only pieces next to a change are looked at again
 solver(L){
  const N=L.m.length,D=[1,2,4,8],OP=[4,8,1,2],vr=L.m.map((_,i)=>i);for(const[a,b]of L.links)vr[b]=a;
  const mem=vr.map((_,v)=>vr.map((x,i)=>x==v?i:-1).filter(i=>i>=0)),heads=[...Array(N).keys()].filter(v=>vr[v]==v),T=L.m.map(m=>[0,1,2,3].map(t=>Loose.turn(m,t))),E=L.m.map((_,c)=>D.map(d=>Loose.next(L,c,d))),global=L.one||L.col.some(c=>c>=0);
  const full=new Uint8Array(N),near=vr.map((_,v)=>[...new Set(mem[v].flatMap(i=>[i,...E[i].filter(e=>e>=0)]))]);
  for(const v of heads){const seen=new Set();for(let t=0;t<4;t++){const k=mem[v].map(i=>T[i][t]).join();if(!seen.has(k)){seen.add(k);full[v]|=1<<t}}}
  // ways a piece certainly points, and might point, for each set of turns it has left
  const sure=new Uint8Array(N*16),may=new Uint8Array(N*16);for(let i=0;i<N;i++)for(let c=1;c<16;c++){let a=15,b=0;for(let t=0;t<4;t++)if(c>>t&1){a&=T[i][t];b|=T[i][t]}sure[i*16+c]=a;may[i*16+c]=b}
  const id=new Int16Array(N),inq=new Uint8Array(N),st=new Int16Array(N);
  const prop=(C,from)=>{const q=[...from];inq.fill(0);for(const i of q)inq[i]=1;
   while(q.length){const i=q.pop();inq[i]=0;let must=0,no=0;for(let k=0;k<4;k++){const e=E[i][k];if(e<0){no|=D[k];continue}const x=e*16+C[vr[e]];if(sure[x]&OP[k])must|=D[k];if(!(may[x]&OP[k]))no|=D[k]}
    const v=vr[i],was=C[v];let c=was;for(let t=0;t<4;t++)if(c>>t&1&&((T[i][t]&must)!=must||T[i][t]&no))c&=~(1<<t);if(c==was)continue;C[v]=c;if(!c)return false;for(const j of near[v])if(!inq[j]){inq[j]=1;q.push(j)}}
   if(!global)return true;
   id.fill(-1);for(let s=0;s<N;s++){if(id[s]>=0)continue;let top=0,n=0,open=false,dye=-1;st[top++]=s;id[s]=s;
    while(top){const c=st[--top],x=c*16+C[vr[c]];n++;if(sure[x]!=may[x])open=true;if(L.col[c]>=0){if(dye>=0&&dye!=L.col[c])return false;dye=L.col[c]}for(let k=0;k<4;k++)if(sure[x]&D[k]){const e=E[c][k];if(id[e]<0){id[e]=s;st[top++]=e}}}
    if(L.one&&!open&&n<N)return false}
   return true};
  const left=C=>{let k=0;for(const v of heads)if(C[v]&C[v]-1)k++;return k},every=L.m.map((_,i)=>i);
  // what-ifs needed, and the most pieces any of them settles before it goes wrong, or null when reasoning isn't enough.
  // careful always takes the shortest what-if there is, as a person would
  return(careful,most=99)=>{const C=full.slice();if(!prop(C,every))return null;let ifs=0,far=0,base;
   while(base=left(C)){let best=null;
    for(const v of heads){if(!(C[v]&C[v]-1))continue;if(best&&!careful)break;for(let t=0;t<4;t++)if(C[v]>>t&1){const F=C.slice();F[v]=1<<t;if(!prop(F,near[v])){const d=base-left(F);if(!best||d<best[2])best=[v,t,d];if(!careful)break}}}
    if(!best||++ifs>most)return null;C[best[0]]&=~(1<<best[1]);if(!prop(C,near[best[0]]))return null;far=Math.max(far,best[2])}
   return{ifs,far}}},
 write(L){const b=c=>c.toString(36).padStart(2,'0');return[L.w+''+L.h,L.m.map(m=>m.toString(16)).join(''),L.links.map(p=>p.map(b).join('')).join(''),L.col.map((c,i)=>c<0?'':b(i)+'ab'[c]).join(''),(L.one?'o':'')+(L.wrap?'w':'')].join('|').replace(/\|+$/,'')},
 // Hard boards are rare, so joints are added and taken away for as long as that brings the board closer to its goal.
 level(n,ms=2500){
  const r=rng(n*7919+17),t=this.twists(n,r),names=Object.keys(t),mild=!names.length||names=='links',goal=mild&&!Loose.NEWS[n]?Math.min(7,this.goal(n)):this.goal(n),far=this.far(n),t0=Date.now();
  const off=g=>g?Math.abs(g.ifs-goal)+Math.max(0,g.far-far):99;let best=null;
  while(!best||best.e>0&&Date.now()-t0<ms){
   if(Date.now()-t0>25000)throw Error('nothing found');
   const[w,h]=this.size(n,r),seed=Math.floor(r()*1e9);let L=this.dress(this.board(w,h,t,r),t,seed),g=L&&this.solver(L)(false,goal+15);if(!g)continue;
   let ok=this.solver(L)(true),stale=0;
   for(;;){const e=off(ok);if(!best||e<best.e)best={e,L,g:ok};if(!e||stale++>400||Date.now()-t0>ms)break;
    const c=Math.floor(r()*w*h),d=r()<.5?2:4,j=Loose.next(L,c,d);if(j<0)continue;const m=[...L.m];m[c]^=d;m[j]^=Loose.opp[d];if(!m[c]||!m[j])continue;
    const M=this.dress({...L,m},t,seed);if(!M)continue;const S=this.solver(M);if(!S(false,goal+15))continue;const q=S(true);if(q&&off(q)<=e){if(off(q)<e)stale=0;L=M;ok=q}}}
  return{text:this.write(best.L),ifs:best.g.ifs,far:best.g.far,goal,twists:names.join('+')}}
};
