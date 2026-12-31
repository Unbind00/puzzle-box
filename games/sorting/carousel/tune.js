// Makes the levels in levels.js for Carousel. Needs shared/kit.js and rules.js loaded first, then call Load.level(n) for each
// level. How hard a level is, is how many tries a player would need who sends what looks right and never plans ahead: "tries".
const Load={
 // out of every 20 levels, how many have no twist, one, two and three
 mix:n=>n<31?[4,16]:n<51?[3,17]:n<81?[2,12,6]:n<151?[1,8,9,2]:n<251?[0,5,9,6]:[0,3,8,9],
 twists(n,r){
  const from={size:16,tie:31,lock:51,mix:81,call:121},t={};if(Carousel.NEWS[n]){for(const k in from)if(from[k]==n)t[k]=1;return t}
  const fresh=k=>n-from[k]<15?0:1,open=shuffle(Object.keys(from).filter(k=>n>from[k]),r).sort((a,b)=>fresh(a)-fresh(b));if(!open.length)return t;
  const block=(n-1)/20|0,mix=this.mix(n),many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(block*977+mix[1]*31+5))[(n-1)%20];open.slice(0,many).forEach(k=>t[k]=1);return t},
 // tries, on a scale where one more is twice as many. It stops rising at level 250
 goal(n){const p=[[1,0],[5,.3],[15,1],[30,2.2],[50,3.4],[80,5],[150,7.5],[250,10]];let g=10;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x+(y-x)*(n-a)/(b-a);break}
  return Carousel.NEWS[n]?.7+n/80:Carousel.hard(n)?g*1.25:n>20&&n%10==1?g*.5:n>20&&n%10==5?g*1.1:g},
 // one try at a level
 build(n,t,r){
  const R=(a,b)=>a+Math.floor(r()*(b-a+1)),intro=Carousel.NEWS[n],at=(...q)=>q.find(([to])=>n<=to)[1];
  const S=intro?4:at([4,3],[12,R(3,4)],[30,R(4,5)],[80,R(4,6)],[999,R(5,6)]),M=intro?7:at([2,4],[5,5],[10,R(6,7)],[15,R(7,8)],[30,R(8,9)],[50,R(9,11)],[80,R(10,12)],[150,R(11,14)],[999,R(12,15)]),K=Math.min(M,intro?5:at([4,3],[10,4],[20,5],[50,R(5,6)],[80,R(6,7)],[999,R(6,8)])),act=n<8||intro?2:r()<.5?2:r()<.75||n<40?3:r()<.6?4:1;
  const cols=shuffle([0,1,2,3,4,5,6,7],r).slice(0,K),carts=[];while(carts.length<M)carts.push(...shuffle([...cols],r).slice(0,M-carts.length).map(c=>({want:[c,c,c]})));shuffle(carts,r);
  if(t.size)carts.forEach(k=>{const z=r();k.want=Array(z<.38?2:z<.62?3:4).fill(k.want[0])});
  if(t.mix)shuffle([...carts.keys()],r).slice(0,intro?2:R(2,4)).forEach(i=>carts[i].want=shuffle([...cols],r).slice(0,t.size?R(2,Math.min(4,K)):3));
  if(t.call)shuffle([...carts.keys()],r).slice(0,intro?2:R(1,3)).forEach(i=>carts[i].left=carts[i].want.length+R(2,7));
  const all=shuffle(carts.flatMap(k=>k.want),r),lanes=Array.from({length:S},()=>[]);if(all.length>S*9)return null;all.forEach((c,i)=>lanes[i%S].push(c));
  const L={act,cap:6,carts,lanes,hidden:lanes.map(l=>l.map(()=>false)),ties:[],locks:lanes.map(()=>0)};
  if(t.tie){const k=intro?2:n<81?R(2,3):R(2,4);for(let z=0;z<40&&L.ties.length<k;z++){const a=R(0,S-2),b=a+1,i=R(0,lanes[a].length-1),j=i+R(-1,1);if(j<0||j>=lanes[b].length||!i&&!j)continue;
    const near=L.ties.some(q=>[[q[0],q[1]],[q[2],q[3]]].some(([l,p])=>l==a&&Math.abs(p-i)<2||l==b&&Math.abs(p-j)<2)),cross=L.ties.some(q=>q[0]==a&&(q[1]-i)*(q[3]-j)<=0);if(!near&&!cross)L.ties.push([a,i,b,j])}if(!L.ties.length)return null}
  if(t.lock)shuffle([...lanes.keys()],r).slice(0,intro||S<5?1:R(1,2)).forEach((i,z)=>L.locks[i]=intro?2:R(1,Math.min(5,2+z*2)));
  if(!intro&&n>24&&n%10&&n%10!=1&&r()<.3)L.hidden=lanes.map((l,i)=>l.map((_,j)=>j>0&&r()<.18&&!L.ties.some(q=>q[0]==i&&q[1]==j||q[2]==i&&q[3]==j)));
  return L},
 // Tries needed by the pretend player, as on the goal scale, or null when they never make it. Many of them play side by
 // side. After each tap the ones still going take the place of the ones who got stuck, so even rare wins can be measured.
 rate(L,many=160,seed=7){
  const r=rng(seed);let all=Array(many).fill(Carousel.start(L)),p=1;
  for(let z=0;z<90;z++){const on=[];let won=0;for(const s of all){if(Carousel.won(L,s)){on.push(s);won++;continue}const o=Carousel.moves(L,s);if(!o.length)continue;const w=o.map(i=>Carousel.looks(L,s,i));let x=r()*w.reduce((a,b)=>a+b,0),i=0;while(i<o.length-1&&(x-=w[i])>0)i++;const t=Carousel.go(L,s,o[i]);if(!t.lost)on.push(t)}
   if(!on.length)return null;p*=on.length/many;if(won==on.length)return-Math.log2(p);all=Array.from({length:many},(_,i)=>i<on.length?on[i]:on[Math.floor(r()*on.length)])}
  return null},
 // the best level found in time milliseconds
 level(n,time=2000,seed=1){
  const t0=Date.now(),r=rng(n*7919+seed*104729),goal=this.goal(n),t=this.twists(n,rng(n*131+7));let best=null;
  while(Date.now()-t0<time){const L=this.build(n,t,r);if(!L)continue;
   for(let cap=4;cap<10;cap++){L.cap=cap;const q=this.rate(L,n<16?160:80);if(q==null)continue;const off=Math.abs(q-goal);if(!best||off<best.off){const x=this.rate(L,500,3);if(x!=null&&Math.abs(x-goal)<(best?.off??99)&&Carousel.solve(L,Carousel.start(L)))best={off:Math.abs(x-goal),tries:x,goal,text:Carousel.write(L)}}if(q<goal)break}
   if(best&&best.off<.12+goal*.02)break}
  return best}
};
