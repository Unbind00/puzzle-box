// Makes the grids in levels.js for Kakuro. Needs shared/kit.js and rules.js loaded first, then call Grids.level(n) for each level.
// How hard a grid is, is "work": what each step costs a person (step in rules.js), added up.
const Grids={
 // what level n should be like: how much work, the hardest kind of step, the size (with the clue row and column) and the longest line
 aim(n){
  const p=[[1,4],[4,9],[10,16],[20,28],[40,46],[80,72],[150,110],[250,160]];let w=160;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];w=x+(y-x)*(n-a)/(b-a);break}
  const easy=n>20&&n%10==1,s=[[4,4,4,3],[10,5,5,4],[20,6,6,4],[40,7,7,5],[80,8,8,5],[151,9,8,5],[1e9,9,9,6]].find(s=>n<s[0]);
  return{work:Kakuro.hard(n)?w*1.3:easy?w*.55:n>20&&n%10==5?w*1.1:w,high:n<8?1:n<21?2:n<151||easy?3:4,w:s[1],h:s[2],most:s[3]}},
 // a pattern of black and white squares that looks the same upside down, with every line 2 to most squares long
 layout(w,h,most,r){
  for(;;){const white=Array.from({length:w*h},(_,i)=>i%w>0&&i>=w),L={w,h,white};
   const good=()=>{const s=Kakuro.runs(L);if(s.some(q=>q.c.length<2))return false;const seen=new Set(),all=white.map((x,i)=>x?i:-1).filter(i=>i>=0),st=[all[0]];seen.add(all[0]);while(st.length){const c=st.pop();for(const q of[c-1,c+1,c-w,c+w])if(white[q]&&!seen.has(q)&&(Math.abs(q-c)==w||(q/w|0)==(c/w|0))){seen.add(q);st.push(q)}}return seen.size==all.length};
   const cells=shuffle(white.map((x,i)=>x?i:-1).filter(i=>i>=0),r);let cut=0;const lots=(w-1)*(h-1)*(.12+r()*.14);
   for(let pass=0;pass<2;pass++)for(const c of cells){const long=Kakuro.runs(L).some(q=>q.c.length>most&&q.c.includes(c));if(!white[c]||(!long&&(pass||cut>=lots)))continue;const o=(h-(c/w|0))*w+(w-c%w);white[c]=white[o]=false;if(good())cut+=c==o?1:2;else white[c]=white[o]=true}
   if(Kakuro.runs(L).every(q=>q.c.length<=most))return L}},
 // how many squares are still open when every line has been narrowed as far as it goes
 open(L){const m=L.white.map(w=>w?511:0),gs=L.runs.map(r=>Kakuro.groups(r.c.length,r.sum));
  for(let ch=true;ch;){ch=false;L.runs.forEach((r,k)=>{const f=Kakuro.fit(r.c.map(i=>m[i]),gs[k]);r.c.forEach((i,j)=>{if(f[j]!=m[i]){m[i]=f[j];ch=true}})})}
  return L.white.map((w,i)=>w&&m[i]&m[i]-1?i:-1).filter(i=>i>=0)},
 // how far a grid is from what level n should be like. 0 is spot on. Working through a line with many groups is slow going, so
 // no level has more than three of those
 off(a,q){return Math.abs(q.work/a.work-1)+Math.max(0,q.top-a.high)*2+Math.max(0,q.count[4]-3)*.5},
 // the best grid found for level n in time milliseconds
 level(n,time=5000,seed=1){
  const t0=Date.now(),r=rng(n*7307+seed*50021),R=k=>Math.floor(r()*k),a=this.aim(n);let best=null;
  while(Date.now()-t0<time&&!(best&&best.e<.03)){
   const L=this.layout(a.w,a.h,a.most,r);L.runs=Kakuro.runs(L);L.given=L.white.map(()=>0);const own=L.white.map(()=>[]);L.runs.forEach(q=>q.c.forEach(i=>own[i].push(q)));
   const cells=L.white.map((x,i)=>x?i:-1).filter(i=>i>=0),sol=L.sol=L.white.map(()=>0),total=()=>L.runs.forEach(q=>q.sum=q.c.reduce((s,i)=>s+sol[i],0)),okAt=(i,v)=>own[i].every(q=>q.c.every(j=>j==i||sol[j]!=v));
   const fill=k=>{if(k==cells.length)return true;for(const v of shuffle([1,2,3,4,5,6,7,8,9],r))if(okAt(cells[k],v)){sol[cells[k]]=v;if(fill(k+1))return true;sol[cells[k]]=0}return false};fill(0);total();
   // change one number at a time until logic can finish the grid, then go on until it is as hard as it should be
   let left=this.open(L);for(let t=0;t<400&&left.length;t++){const i=left[R(left.length)],old=sol[i],v=1+R(9);if(v==old||!okAt(i,v))continue;sol[i]=v;total();const now=this.open(L);if(now.length<=left.length)left=now;else{sol[i]=old;total()}}
   if(left.length)continue;
   let q=Kakuro.rate(L),e=q?this.off(a,q):99;const keep=()=>{if(q&&(!best||e<best.e))best={e,text:L.w+L.white.map((w,i)=>w?sol[i]:'.').join(''),work:q.work,top:q.top,count:q.count}};keep();
   for(let t=0;t<250&&e>.03&&Date.now()-t0<time;t++){const i=cells[R(cells.length)],old=sol[i],v=1+R(9);if(v==old||!okAt(i,v))continue;sol[i]=v;total();const p=Kakuro.rate(L),x=p?this.off(a,p):99;if(x<=e){e=x;q=p;keep()}else{sol[i]=old;total()}}}
  return best}
};
