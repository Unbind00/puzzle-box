// Makes the levels in levels.js for Pyramid. Needs shared/kit.js and rules.js loaded first, then call Stones.level(n) for each
// level. How hard a level is, is "work": what each step costs a person (step in rules.js), added up.
const Stones={
 // what level n should be like: how much work, how many rows, and the biggest number in the bottom row
 aim(n){
  const p=[[1,2],[5,5],[15,9],[30,14],[50,20],[80,28],[150,42],[250,54]];let w=54;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];w=x+(y-x)*(n-a)/(b-a);break}
  const easy=n>20&&n%10==1;return{work:Pyramid.NEWS[n]?w*.7:Pyramid.hard(n)?w*1.3:easy?w*.65:n>20&&n%10==5?w*1.1:w,R:n<3?3:n<10?4:n<30?5:n<121?6:7,top:n<10?9:12}},
 // a pyramid for level n with all its twists and every other stone given, or null when it didn't work out
 build(n,a,t,r,first){
  const P=Pyramid,R=(a,b)=>a+Math.floor(r()*(b-a+1)),L=P.shape(a.R,t.peaks?a.R<7?4:5:0);L.uniq=!!t.uniq;L.gap=[];L.twin=[];L.worn=L.cells.map(()=>'');
  if(t.gap)L.gap=shuffle(L.trios.map(q=>q[0]).filter(k=>k),r).slice(0,first?2:R(2,a.R-2)).sort((x,y)=>x-y);
  const base=t.uniq?shuffle([1,2,3,4,5,6,7,8,9],r).slice(0,a.R):Array.from({length:a.R},()=>R(1,a.top));L.sol=P.fill(L,base);if(L.sol.some(v=>v<1||v>999))return null;
  if(t.twin){const used=new Set(),all=[],line=(x,y)=>L.trios.some(q=>q.includes(x)&&q.includes(y)&&(q[0]==x||q[0]==y)),gap=(x,y)=>L.trios.some(q=>L.gap.includes(q[0])&&q.includes(x)&&q.includes(y));
   for(let x=0;x<L.sol.length;x++)for(let y=x+1;y<L.sol.length;y++)if(L.sol[x]==L.sol[y]&&!line(x,y)&&!gap(x,y))all.push([x,y]);
   const many=first?1:R(1,3);for(const q of shuffle(all,r))if(L.twin.length<many&&!q.some(k=>used.has(k))){L.twin.push(q);q.forEach(k=>used.add(k))}if(!L.twin.length)return null;
   if(first&&!L.trios.some(q=>q[1]==L.twin[0][0]&&q[2]==L.twin[0][1]))return null}
  if(t.worn){const c=shuffle(L.sol.map((v,k)=>v>9&&v<100&&!L.twin.some(q=>q.includes(k))?k:-1).filter(k=>k>=0),r).slice(0,first?2:R(2,4));if(c.length<2)return null;c.forEach(k=>L.worn[k]=r()<.5?'L':'R')}
  L.clues=L.sol.map((v,k)=>L.worn[k]||L.twin.some(q=>q.includes(k))?null:v);return L},
 // How far a level is from what it should be like. 0 is spot on. Every mark, worn stone and the no repeats rule has to matter:
 // without it, the level can't be finished. Going through more than four numbers is slow, so it is never needed more than three times.
 off(L,a,q){
  let e=Math.abs(q.work/a.work-1)+Math.max(0,q.count[4]-(a.R<6?1:3))*.4;const bare=x=>Pyramid.rate({...L,to:null,...x});
  if(e<1.5){if(L.uniq&&bare({uniq:false}))e+=.6;L.twin.forEach(p=>{if(bare({twin:L.twin.filter(x=>x!=p)}))e+=.4});L.worn.forEach((w,k)=>{if(w&&bare({worn:L.worn.map((x,j)=>j==k?'':x)}))e+=.4})}
  return e},
 // the best level found for n in time milliseconds
 level(n,time=5000,seed=1){
  const t0=Date.now(),r=rng(n*3571+seed*50021),a=this.aim(n),t=Pyramid.twists(n),first=!!Pyramid.NEWS[n];let best=null,tries=0;
  while(Date.now()-t0<time&&!(best&&best.e<.05)){
   // start fresh, or give a few stones of the best one back and take others away instead
   const again=best&&r()<.6,L=again?Pyramid.read(best.text):this.build(n,a,t,r,first);if(!L)continue;
   if(again)shuffle(L.sol.map((v,k)=>L.clues[k]==null&&!L.worn[k]&&!L.twin.some(q=>q.includes(k))?k:-1).filter(k=>k>=0),r).slice(0,2+Math.floor(r()*4)).forEach(k=>L.clues[k]=L.sol[k]);
   let q=Pyramid.rate(L);if(!q)continue;tries++;
   // take stones away one at a time, as long as it can still be finished and isn't too hard
   for(const k of shuffle([...L.sol.keys()],r)){if(L.clues[k]==null)continue;const x=L.clues[k];L.clues[k]=null;const p=Pyramid.rate(L);if(p&&p.work<=a.work*1.05)q=p;else L.clues[k]=x}
   if(best&&Math.abs(q.work/a.work-1)>=best.e)continue;const e=this.off(L,a,q);if(!best||e<best.e)best={e,text:Pyramid.write(L),work:q.work,top:q.top,count:q.count}}
  return best&&{...best,tries}}
};
