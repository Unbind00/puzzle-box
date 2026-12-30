// Kakuro: the grid for each level, and a solver that works the way a person does. Each line of white squares adds up to its
// clue with no number used twice. The levels are ready made, in levels.js, and tune.js is what made them. Every one can be
// finished with the steps in step, so nobody ever has to guess.
const Kakuro={
 // the lines of a grid: at is the black square with the clue, c the white squares it adds up
 runs(L){const o=[];for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const c=y*L.w+x;if(L.white[c])continue;
   const a=[],d=[];for(let q=x+1;q<L.w&&L.white[y*L.w+q];q++)a.push(y*L.w+q);for(let q=y+1;q<L.h&&L.white[q*L.w+x];q++)d.push(q*L.w+x);if(a.length)o.push({at:c,across:true,c:a});if(d.length)o.push({at:c,across:false,c:d})}return o},
 bits(m){let n=0;for(;m;m&=m-1)n++;return n},
 num:m=>32-Math.clz32(m),
 // every group of k different numbers that adds up to sum, as bits. 16 in 2 has one, 7 and 9
 groups(k,sum){const T=this.G??={};if(!Object.keys(T).length)for(let m=1;m<512;m++){let s=0;for(let v=0;v<9;v++)if(m>>v&1)s+=v+1;(T[this.bits(m)+':'+s]??=[]).push(m)}return T[k+':'+sum]||[]},
 // Which numbers can still go in each square of a line, given the notes so far. null when nothing works.
 fit(masks,groups){const k=masks.length,out=Array(k).fill(0);let any=false;
  for(const G of groups){let left=G;for(const m of masks)if(!(m&G)){left=0;break}if(!left)continue;
   const pick=[],go=(i,rest)=>{if(i==k){for(let j=0;j<k;j++)out[j]|=pick[j];return any=true}let hit=false;for(let q=masks[i]&rest;q;q&=q-1){const b=q&-q;pick[i]=b;if(go(i+1,rest&~b))hit=true}return hit};go(0,G)}
  return any?out:null},
 // What a person would do next from here: g is the numbers so far, m the notes (bits). Either {i,v} to write in, or {run,to} to
 // narrow the notes of one line. kind: 0 one square left in a line, 1 where two lines cross, then a line worked out from its
 // notes when it has 2 one possible group, 3 a few, 4 many. cost is how much work it is. ways is how many squares are as easy.
 step(L,g,m){
  const R=L.runs.map(r=>{let used=0;const open=[];for(const i of r.c)if(g[i])used|=1<<g[i]-1;else open.push(i);const gs=open.length?this.groups(r.c.length,r.sum).filter(G=>(G&used)==used).map(G=>G&~used):[];return{r,open,gs,all:gs.reduce((a,b)=>a|b,0)}});
  const own={};R.forEach(q=>q.open.forEach(i=>(own[i]??=[]).push(q)));let best=[],low=99;const put=(kind,cost,i,v,run)=>{if(cost<low){low=cost;best=[]}if(cost==low&&!best.some(b=>b.i==i))best.push({kind,cost,i,v,run})};
  for(const i in own){const q=own[i],one=q.find(x=>x.open.length==1);if(one){put(0,.5,+i,this.num(one.all),one.r);continue}
   const b=q.reduce((a,x)=>a&x.all,m[i]);if(b&&!(b&b-1))put(1,Math.min(5,.5*q.reduce((a,x)=>a+x.gs.length,0)),+i,this.num(b),q[0].r)}
  if(best.length)return{...best[0],ways:best.length};
  let hit=null;for(const q of R){if(!q.open.length)continue;const now=q.open.map(i=>own[i].reduce((a,x)=>a&x.all,m[i])),gs=q.gs.filter(G=>now.every(x=>x&G)&&!(G&~now.reduce((a,b)=>a|b,0))),n=gs.length,cost=2+.6*Math.min(n,10)+q.open.length*.5;if(hit&&hit.cost<=cost)continue;const f=this.fit(now,gs);if(!f)return null;if(f.some((x,k)=>x!=now[k]))hit={kind:n==1?2:n<5?3:4,cost,run:q.r,to:q.open.map((i,k)=>[i,f[k]])}}
  return hit},
 // Solves a grid like that. top is the hardest kind of step, work how much effort it all takes. null if it can't be finished.
 rate(L){
  const g=[...L.given],m=L.white.map(w=>w?511:0),count=[0,0,0,0,0];let work=0,top=0,left=L.white.filter((w,i)=>w&&!g[i]).length;
  while(left){const s=this.step(L,g,m);if(!s)return null;top=Math.max(top,s.kind);count[s.kind]++;if(s.to){work+=s.cost;for(const[i,b]of s.to)m[i]=b}else{work+=s.cost/Math.min(s.ways,6);g[s.i]=s.v;left--}}
  return{top,work,count,g}},
 // The next number to write in, and why, for the Hint button. at is the squares to look at. The numbers so far must be right.
 hint(L,g){
  const start=()=>L.white.map(w=>w?511:0),m=start(),lines=[];let s=this.step(L,g,m);
  while(s&&s.to){lines.push(s);for(const[i,b]of s.to)m[i]=b;s=this.step(L,g,m)}
  if(!s)return null;
  const name=r=>`${r.sum} in ${r.c.length}`,plus=G=>[1,2,3,4,5,6,7,8,9].filter(v=>G>>v-1&1).join(' + ');
  if(!lines.length){const{i,v,run}=s,sure=L.runs.find(r=>r.c.includes(i)&&this.groups(r.c.length,r.sum).length==1);
   return{i,v,at:[],why:!s.kind?`One square left in this ${run.sum}, so it\u2019s ${v}.`:sure?`${name(sure)} is always ${plus(this.groups(sure.c.length,sure.sum)[0])}. Here it\u2019s ${v}.`:`Only ${v} fits both lines here.`}}
  // several lines may have been worked through on the way. Show one that is enough by itself, if there is one
  let x=lines[lines.length-1],enough=false;for(const y of lines){const n=start();for(const[i,b]of y.to)n[i]=b;const q=this.step(L,g,n);if(q&&!q.to){x=y;s=q;enough=true;break}}
  return{i:s.i,v:s.v,at:x.run.c.filter(i=>!g[i]),why:`Try every way to make the marked ${name(x.run)}. `+(enough?`Only ${s.v} is left here.`:`It\u2019s one of the steps to this ${s.v}.`)}},
 LAST:300,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 make(n){
  let k=n,turn=[0,0,0,0];
  if(n>this.LAST){ // the later half comes round again in disguise: mirrored, turned on its side, or with every number taken from 10
   const half=this.LAST/2,x=n-this.LAST-1,r=rng(x%half*977+5);k=half+1+x%half;const way=1+(Math.floor(r()*15)+Math.floor(x/half)*7)%15;turn=[way&1,way&2,way&4,way&8]}
  const s=LEVELS[k-1],W=+s[0],a=[...s.slice(1)],H=a.length/W,[fx,fy,side,ten]=turn,w=side?H:W,h=side?W:H;
  const q=Array.from({length:w*h},(_,i)=>{let x=i%w,y=Math.floor(i/w);if(!x||!y)return'.';if(side)[x,y]=[y,x];if(fx)x=W-x;if(fy)y=H-y;return a[y*W+x]});
  const L={n,w,h,white:q.map(c=>c!='.'),sol:q.map(c=>c=='.'?0:ten?10-c:+c)};L.given=L.white.map(()=>0);
  L.runs=this.runs(L);L.runs.forEach(r=>r.sum=r.c.reduce((t,i)=>t+L.sol[i],0));return L}
};
