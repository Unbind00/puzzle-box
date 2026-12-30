// Makes the grids in levels.js for Sudoku. Needs shared/kit.js and rules.js loaded first, then call Grids.level(n) for each level.
// How hard a grid is, is "work": what each solving step costs a person (STEPS in rules.js), added up. A number is found sooner
// when there are several to find, so a grid with one way forward at a time is harder than one with many.
const Grids={
 // the level from which grids may need each step: numbers locked to a line, pairs, hidden pairs, triples, x-wing, y-wing
 FROM:{4:31,5:51,6:81,7:111,8:141,9:171},
 // what level n should be like: how much work, and the hardest step it needs, from low to high
 aim(n){
  const p=[[1,8.4],[5,10.5],[15,16],[30,25],[50,33],[80,46],[120,60],[160,75],[200,90],[250,108]];let w=108;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];w=x+(y-x)*(n-a)/(b-a);break}
  const first=Object.keys(this.FROM).find(k=>this.FROM[k]==n);if(first)return{work:w*.8,low:+first,high:+first,first:true};
  if(n<16)return{work:w,low:1,high:n<8?1:2};
  if(n>20&&n%10==1)return{work:w*.55,low:1,high:n<51?3:4};
  const work=Sudoku.hard(n)?w*1.3:n>20&&n%10==5?w*1.1:w,open=[2,3,4,5,6,7,8,9].filter(k=>n>=(this.FROM[k]||0)&&k>=(n<31?2:n<51?3:n<121?4:5));
  if(n<31)return{work,low:1,high:3};
  // the newer steps come up more often, and hard levels always need one of the newest
  const r=rng(n*131+7),from=Sudoku.hard(n)?open.slice(-3):open,all=from.flatMap((k,i)=>Array(i+1).fill(k)),k=all[Math.floor(r()*all.length)];return{work,low:k,high:k}},
 // a filled grid picked at random
 full(r){const S=Sudoku,g=Array(81).fill(0);
  const go=()=>{let at=-1,few=10,m=0;const c=S.fits(g);for(let i=0;i<81;i++)if(!g[i]){const n=S.bits(c[i]);if(n<few){few=n;at=i;m=c[i]}}if(at<0)return true;
   for(const v of shuffle([1,2,3,4,5,6,7,8,9].filter(v=>m>>v-1&1),r)){g[at]=v;if(go())return true}g[at]=0;return false};go();return g},
 // Takes numbers away in opposite pairs for as long as the steps up to most can still finish the grid, or until want are left.
 dig(r,most,want){const g=this.full(r);let left=81;
  for(const i of shuffle([...Array(81).keys()],r)){const j=80-i;if(left<=want)break;if(!g[i]||i>j)continue;const a=g[i],b=g[j];g[i]=g[j]=0;if(Sudoku.rate(g,most))left-=i==j?1:2;else{g[i]=a;g[j]=b}}
  return g},
 // how far a grid is from what level n should be like. 0 is spot on
 off(n,q){const a=this.aim(n);return q.top<a.low||q.top>a.high||a.first&&q.count[a.low]>1?99:Math.abs(q.work/a.work-1)},
 // the best grid found for level n in time milliseconds
 level(n,time=5000,seed=1){
  const r=rng(n*8221+seed*50021),t0=Date.now(),a=this.aim(n);let best=null;
  while(Date.now()-t0<time&&!(best&&best.e<.03)){const g=this.dig(r,Math.max(3,a.high),a.work<20?30+Math.floor(r()*18):22),q=Sudoku.rate(g),e=this.off(n,q);if(!best||e<best.e)best={e,text:g.map(v=>v||'.').join(''),work:q.work,top:q.top}}
  return best}
};
