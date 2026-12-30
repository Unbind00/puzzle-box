// Makes the levels in levels.js for Cross out. Needs shared/kit.js and rules.js loaded first, then call Grids.level(n) for each
// level. How hard a level is, is "work": what each step costs a person (step in rules.js), added up.
const Grids={
 // what level n should be like: how much work, and how wide the grid is
 aim(n){
  const p=[[1,3],[5,4.5],[15,8],[30,14],[50,22],[80,34],[150,55],[250,85]];let w=85;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];w=x+(y-x)*(n-a)/(b-a);break}
  const easy=n>20&&n%10==1;return{work:Cross.NEWS[n]?w*.7:Cross.hard(n)?w*1.3:easy?w*.55:n>20&&n%10==5?w*1.1:w,N:n<3?3:n<10?4:n<30?5:n<101?6:7}},
 // Puts the twists of level n on a grid. Links and areas never crowd each other.
 dress(L,t,r,first){
  const N=L.N,R=(a,b)=>a+Math.floor(r()*(b-a+1)),few=t.area&&t.link&&t.pips,near=i=>[i%N<N-1?i+1:-1,i%N?i-1:-1,i+N,i-N].filter(j=>j>=0&&j<N*N);
  if(t.area){const used=new Set(),many=first?2:few?R(1,2):N<6?R(1,2):N<7?R(2,3):R(2,4);
   for(let z=0;z<200&&L.area.length<many;z++){const c=[Math.floor(r()*N*N)],size=R(3,N<6?4:6);if(used.has(c[0]))continue;for(let y=0;y<30&&c.length<size;y++){const j=near(c[Math.floor(r()*c.length)]);const q=j[Math.floor(r()*j.length)];if(!used.has(q)&&!c.includes(q))c.push(q)}
    if(c.length<3||c.every(i=>i%N==c[0]%N)||c.every(i=>Math.floor(i/N)==Math.floor(c[0]/N)))continue;c.sort((a,b)=>a-b);c.forEach(i=>used.add(i));L.area.push(c)}
   L.area.sort((a,b)=>a[0]-b[0])}
  if(t.link){const used=new Set(),tabs=L.area.map(q=>q[0]),many=first?3:few?R(1,3):R(N-3,N-1);
   for(let z=0;z<200&&L.link.length<many;z++){const a=Math.floor(r()*N*N),b=r()<.5?(a%N<N-1?a+1:-1):a+N<N*N?a+N:-1;if(b<0||used.has(a)||used.has(b)||b==a+N&&tabs.includes(b))continue;used.add(a);used.add(b);L.link.push([a,b]);L.keep[b]=L.keep[a]}}
  if(t.minus)shuffle([...L.num.keys()],r).slice(0,first?4:R(N-2,N+2)).forEach(i=>L.num[i]=-L.num[i]);
  const lines=shuffle([...Array(2*N).keys()],r);
  if(t.pips)L.pips=lines.splice(0,first?3:few?R(1,3):R(2,N-1)).sort((a,b)=>a-b);
  if(t.hide)L.hide=lines.splice(0,first?1:R(1,N<7?2:3)).sort((a,b)=>a-b)},
 // how far a level is from what it should be like. 0 is spot on. Every twist has to matter: without it, the level can't be
 // finished. And lines with many ways to add up are slow going, so there are never more than three of those.
 off(L,a){
  const q=Cross.rate(L);if(!q)return{e:99};let e=Math.abs(q.work/a.work-1)+Math.max(0,q.count[4]-(a.N<6?0:3))*.4;
  if(e<1.5)for(const k of['link','area','pips'])if(L[k].length&&Cross.rate({...L,[k]:[]}))e+=.6;
  return{...q,e}},
 fine(L){const N=L.N;for(let a=0;a<N;a++){let x=0,y=0;for(let b=0;b<N;b++){x+=L.keep[a*N+b];y+=L.keep[b*N+a]}if(!x||!y||x==N&&y==N)return false}
  const out=L.keep.filter(x=>!x).length;return out>=N&&out<=N*N*.6&&L.area.every(c=>c.some(i=>L.keep[i])&&c.some(i=>!L.keep[i]))&&L.pips.every(k=>{const c=Cross.groups(L)[k].c.filter(i=>!L.keep[i]).length;return c>0&&c<5})},
 // the best level found for n in time milliseconds
 level(n,time=5000,seed=1){
  const t0=Date.now(),r=rng(n*3571+seed*50021),a=this.aim(n),N=a.N,t=Cross.twists(n),first=!!Cross.NEWS[n],pick=k=>Math.floor(r()*k);let best=null;
  while(Date.now()-t0<time&&!(best&&best.e<.04)){
   const L={N,num:Array.from({length:N*N},()=>1+pick(9)),keep:Array.from({length:N*N},()=>r()<.58),link:[],area:[],pips:[],hide:[]};this.dress(L,t,r,first);if(!this.fine(L))continue;const pair=Cross.pairs(L);
   // change one number at a time until steps can finish it, then on until it is as hard as it should be
   const open=()=>{const G=Cross.groups(L),m=L.num.map(()=>0);for(;;){const s=Cross.step(L,m,G,pair);if(!s||s.bad)break;for(const[i,v]of s.set){m[i]=v;if(pair[i]!=null)m[pair[i]]=v}}return m.map((v,i)=>v?-1:i).filter(i=>i>=0)};
   const change=i=>{const v=L.num[i],k=L.keep[i],j=pair[i];if(r()<.25){L.keep[i]=!k;if(j!=null)L.keep[j]=!k}else L.num[i]=(v<0?-1:1)*(1+pick(9));return()=>{L.num[i]=v;L.keep[i]=k;if(j!=null)L.keep[j]=k}};
   let left=open();for(let z=0;z<150&&left.length;z++){const back=change(left[pick(left.length)]);if(!this.fine(L)){back();continue}const now=open();if(now.length<=left.length)left=now;else back()}
   if(left.length)continue;
   let q=this.off(L,a);const keep=()=>{if(!best||q.e<best.e)best={e:q.e,text:Cross.write(L),work:q.work,top:q.top,count:q.count}};keep();
   for(let z=0;z<150&&q.e>.04&&Date.now()-t0<time;z++){const back=change(pick(N*N));if(!this.fine(L)){back();continue}const p=this.off(L,a);if(p.e<=q.e){q=p;keep()}else back()}}
  return best}
};
