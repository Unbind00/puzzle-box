// Makes the levels in levels.js. Needs shared/kit.js and rules.js loaded first, then call
// Crunch.level(n) for each level and join the text it gives with spaces.
// Levels are meant to be worked out, never searched blindly, so three things hold for all of them:
// - With several targets, each needs only two or three numbers. The puzzle is which numbers belong to which target.
// - There is always somewhere to start: at every point some target can be made from only a few groups of numbers (footing).
// - A pretend player who only sees two joins ahead and otherwise tries things at random still gets there in a modest
//   number of tries (goal). Later levels get harder through more targets and tighter rules, not through longer searches.
const Crunch={
 // one target alone leans most on trying things out, so those levels stay shorter
 goal(n,T){const p=[[1,1],[5,1.6],[10,3],[20,5],[40,8],[75,12],[120,16],[200,22],[300,25]];let g=25;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x*(y/x)**((n-a)/(b-a));break}
  if(T==1)g=Math.min(g,13);
  return Make.NEWS[n]?g*.5:Make.hard(n)?g*1.6:n>20&&n%10==1?g*.4:n>20&&n%10==5?g*1.2:g},
 // The kinds of level. Five targets were tried, but almost none of those leave a sensible place to start. from is the first level it may be on, to the last. T targets, k numbers, spare ones nobody needs
 kinds:[{T:1,k:3,to:2},{T:1,k:4,from:3,to:15},{T:1,k:5,spare:1,from:8,to:70},{T:1,k:5,all:1,from:16},{T:1,k:6,spare:1,from:41},
  {T:2,k:5,all:1,from:31,to:60},{T:2,k:6,all:1,from:33,to:120},{T:2,k:7,spare:1,from:45,to:170},{T:1,k:5,all:1,lim:1,from:51},{T:2,k:6,all:1,lim:1,from:53,to:170},
  {T:3,k:7,all:1,from:101,to:160},{T:3,k:8,all:1,from:104},{T:3,k:8,all:1,lim:1,from:115},{T:3,k:9,all:1,from:125},{T:3,k:9,all:1,lim:1,from:140},
  {T:4,k:9,all:1,from:161,to:230},{T:4,k:10,all:1,from:166},{T:4,k:10,all:1,lim:1,from:180},{T:4,k:11,all:1,from:195},{T:4,k:11,all:1,lim:1,from:210}],
 // How many groups of numbers a player has to weigh up at the worst moment, always working on the target with the fewest.
 footing(L){
  const T=Make.table(L.num,3,L.ops,L.lim,L.all),full=(1<<L.num.length)-1,most=L.lim&&[...Make.SIGNS].map(s=>L.lim[s]);
  const fits=(M,t)=>{for(const e of M.values())if(e.v==t)return true;return false},groups=L.targets.map(t=>{const o=[];T.forEach((M,m)=>{if(m&m-1&&fits(M,t))o.push(m)});return o});
  let best=99;
  const go=(used,left,worst)=>{if(worst>=best)return;if(!left.length){if(!L.all||used==full)best=worst;return}
   const c=left.map(i=>[i,groups[i].filter(m=>!(m&used))]).sort((a,b)=>a[1].length-b[1].length)[0];if(!c[1].length)return;
   const n=left.length==1&&L.all?1:c[1].length;if(n>8)return;for(const m of c[1])go(used|m,left.filter(i=>i!=c[0]),Math.max(worst,n))};
  go(0,L.targets.map((_,i)=>i),0);return best},
 // the first level with a new rule shows only that rule
 first:{16:3,31:5,51:8,101:10,161:15},
 count(T,num,targets,lim,all){let ways=0,least=99;Make.each(T,num,targets,lim,all,(_,k,w)=>{ways+=w;least=Math.min(least,k)});return{ways,least}},
 deal(P,r){
  const R=q=>Math.floor(r()*q),{ops,T,k,all,hi,want}=P,big=[15,20,25,50,75,100],use=k-(P.spare||0),near=w=>Math.abs(Math.log(w/want));let best=null;
  for(let t=0;t<40&&(t<3||!best);t++){
   const num=Array.from({length:k},(_,i)=>i<P.big?big[R(big.length)]:1+R(10));if(new Set(num).size<k-1)continue;
   let lim=null;if(P.lim){lim={'+':0,'-':0,'*':0,'/':0};lim['*/'[+(r()<.3)]]++;for(let q=use-T+P.slack-1;q>0;){const s='++--**/'[R(7)];if(lim[s]<4){lim[s]++;q--}}}
   const size=Array(T).fill(Math.floor(use/T));for(let i=0;i<use%T;i++)size[i]++;
   const table=Make.table(num,Math.max(...size),ops,lim,all),order=shuffle([...num.keys()],r),good=v=>v>=10&&v<=hi&&!num.includes(v);
   if(T==1){const seen=new Map();table.forEach((M,m)=>{const b=Make.bits(m);if(all&&b<k)return;for(const e of M.values())if(good(e.v)){const q=seen.get(e.v)||{least:99,w:0};q.least=Math.min(q.least,b);q.w+=e.w;seen.set(e.v,q)}});
    const c=[...seen].filter(([,q])=>q.least==use).sort((a,b)=>near(a[1].w)-near(b[1].w)).slice(0,8);if(!c.length)continue;
    const[v,q]=c[R(c.length)];if(!best||near(q.w)<best.e)best={e:near(q.w),num,targets:[v],lim};continue}
   for(let q=0;q<10;q++){shuffle(order,r);let at=0;const targets=[];
    for(const z of size){let m=0;for(let i=0;i<z;i++)m|=1<<order[at++];const l=[...table[m].values()].filter(e=>good(e.v)&&!targets.includes(e.v));if(!l.length)break;targets.push(l[R(l.length)].v)}
    if(targets.length<T)continue;const c=this.count(table,num,targets,lim,all);if(!c.ways||c.least<use)continue;
    if(!best||near(c.ways)<best.e)best={e:near(c.ways),num,targets:targets.sort((a,b)=>a-b),lim}}}
  return best&&{...best,ops,all:!!all}},
 // one go at a level by the pretend player
 attempt(L,r){
  let l=[...L.num],need=[...L.targets];const lim=L.lim?{...L.lim}:null,J=(a,b)=>Make.joins(a,b,L.ops,L.all).filter(j=>!lim||lim[j[1]]>0),use=(i,j,q)=>{l=l.filter((_,k)=>k!=i&&k!=j);l.push(q[3]);if(lim)lim[q[1]]--};
  for(;;){
   const m=l.length,end=need.length==1;let hit=null;
   if(!(end&&L.all&&m>2))for(let i=0;i<m&&!hit;i++)for(let j=i+1;j<m&&!hit;j++)for(const q of J(l[i],l[j]))if(need.includes(q[3])){hit=[i,j,q];break}
   if(hit&&(end||r()<.8)){use(...hit);need=need.filter(x=>x!=hit[2][3]);l.pop();if(!need.length)return true;continue}
   if(!hit&&m>2&&(!(end&&L.all)||m==3)&&r()<.5){const f=[];
    for(let a=0;a<m;a++)for(let b=a+1;b<m;b++)for(const q of J(l[a],l[b]))for(let c=0;c<m;c++)if(c!=a&&c!=b)for(const z of J(q[3],l[c]))if(need.includes(z[3])&&!(lim&&q[1]==z[1]&&lim[q[1]]<2))f.push([a,b,q]);
    if(f.length){use(...f[Math.floor(r()*f.length)]);continue}}
   if(m<=need.length)return false;
   const o=[];for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)for(const q of J(l[i],l[j]))if(q[3]<=2000)o.push([i,j,q]);
   if(!o.length)return false;use(...o[Math.floor(r()*o.length)])}},
 // tries needed for one win on average, stopping early once it is clearly past most
 tries(L,wins,most,r){let n=0,w=0;while(w<wins){n++;if(this.attempt(L,r))w++;if(n>most*(w+2))return 1e9}return n/w},
 level(n){
  const r=rng(n*9343+7),ops=n<3?'+-':n<6?'+-*':'+-*/',open=this.kinds.map((_,i)=>i).filter(i=>n>=(this.kinds[i].from||1)&&n<=(this.kinds[i].to||1e9));let best=null;
  // kinds that opened lately come up more often. One kind is tried for a while before moving to another
  const pick=()=>this.first[n]??(()=>{const w=open.map(i=>(1+3*Math.exp(-(n-(this.kinds[i].from||1))/25))*(n>100?[0,.35,.8,1.5,2.2][this.kinds[i].T]:1));let q=r()*w.reduce((a,b)=>a+b,0);return open[w.findIndex(x=>(q-=x)<0)]??open[0]})();
  let kind=pick(),turn=Date.now();const t0=turn;
  for(let t=0;t<3000&&(Date.now()-t0<1500||!best);t++){
   if(Date.now()-turn>1500){kind=pick();turn=Date.now()}const K=this.kinds[kind],many=K.T>1,goal=this.goal(n,K.T);
   const P={...K,ops,big:n<6?0:n<16?1:1+Math.floor(r()*2),slack:Math.max(0,3-Math.floor((n-51)/50)),hi:n<16?60:many?Math.min(K.T>3?120:200,50+Math.floor(r()*n)):Math.min(500,60+Math.floor(r()*n*3)),want:3*200**r()};
   const L=this.deal(P,r);if(!L)continue;const foot=many?this.footing(L):0;if(foot>(K.T>3?5:n<100?3:4))continue;const q=this.tries(L,4,goal*4,r);if(q>goal*2.5||q<goal/(many?6:3))continue;
   // planning with huge numbers in your head is no fun
   const s=Make.solve(L.num,L.targets,ops,L.lim,L.all);if(!s||s.some(x=>x[3]>600))continue;
   const v=this.tries(L,30,goal*3,r);if(v>goal*1.35)continue;const e=Math.abs(Math.log(v/goal));if(!best||e<best.e)best={e,L,v,kind,foot,goal};if(e<(many?.3:.12))break}
  const{L}=best;return{text:L.num.join()+'='+L.targets.join()+(L.all?'*':'')+(L.lim?'!'+[...Make.SIGNS].map(s=>L.lim[s]).join(''):''),tries:best.v,goal:best.goal,kind:best.kind,foot:best.foot}}
};
