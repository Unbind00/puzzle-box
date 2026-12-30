// Sudoku: the grid for each level, and a solver that works the way a person does. The levels are ready made, in levels.js, and
// tune.js is what made them. Every one can be finished by the steps in STEPS, so nobody ever has to guess.
const Sudoku={
 // the nine boxes, rows and columns, and which squares share one with each square
 shape(){
  if(this.S)return this.S;
  const units=[],box=i=>Math.floor((i/9|0)/3)*3+Math.floor(i%9/3),all=[...Array(81).keys()];
  for(let a=0;a<9;a++)units.push({k:'box',c:all.filter(i=>box(i)==a)});
  for(let a=0;a<9;a++){units.push({k:'row',c:all.filter(i=>(i/9|0)==a)});units.push({k:'column',c:all.filter(i=>i%9==a)})}
  return this.S={units,peers:all.map(i=>[...new Set(units.filter(u=>u.c.includes(i)).flatMap(u=>u.c))].filter(j=>j!=i))}},
 // The solving steps, easiest first. cost is how much work one is for a person.
 STEPS:[{name:'last',cost:.5},{name:'box',cost:1},{name:'line',cost:2},{name:'only',cost:3},{name:'locked',cost:6},{name:'pair',cost:8},{name:'hidden',cost:11},{name:'triple',cost:13},{name:'xwing',cost:18},{name:'ywing',cost:22}],
 // which numbers still fit in each empty square, as bits
 fits(g){const S=this.shape();return g.map((v,i)=>v?0:S.peers[i].reduce((m,j)=>g[j]?m&~(1<<g[j]-1):m,511))},
 // every number that can be written in right now by the easiest kind of step that works: [{kind,i,v,unit}]
 singles(g,c){
  const S=this.shape(),out=[[],[],[],[]],seen=new Set(),add=(k,i,v,unit)=>{if(!seen.has(k*81+i)){seen.add(k*81+i);out[k].push({kind:k,i,v,unit})}};
  for(const u of S.units){let once=0,more=0,empty=0,at=-1;for(const i of u.c)if(!g[i]){empty++;at=i;more|=once&c[i];once|=c[i]}
   if(empty==1&&c[at])add(0,at,this.num(c[at]),u.k);
   for(let m=once&~more;m;m&=m-1){const b=m&-m;add(u.k=='box'?1:2,u.c.find(i=>c[i]&b),this.num(b),u.k)}}
  c.forEach((m,i)=>{if(m&&!(m&m-1))add(3,i,this.num(m))});
  return out.find(a=>a.length)||[]},
 num:m=>32-Math.clz32(m),
 bits(m){let n=0;for(;m;m&=m-1)n++;return n},
 // The easiest step that rules numbers out, when none can be written in: {kind, at: the squares to look at, nums, off:[[square,bits]]}
 rule(c,most=9){
  const S=this.shape(),on=(cells,b)=>cells.filter(i=>c[i]&b),cut=(cells,not,m)=>{const o=[];for(const i of cells)if(c[i]&m&&!not.includes(i))o.push([i,c[i]&m]);return o};
  for(const u of S.units)for(let v=0;v<9;v++){const s=on(u.c,1<<v);if(s.length<2||s.length>3)continue;for(const w of S.units){if(w==u||(w.k=='box')==(u.k=='box')||!s.every(i=>w.c.includes(i)))continue;const off=cut(w.c,s,1<<v);if(off.length)return{kind:4,at:s,nums:1<<v,off}}}
  const group=(n,kind)=>{for(const u of S.units){const q=u.c.filter(i=>c[i]&&this.bits(c[i])<=n);
    const go=(from,at,m)=>{if(at.length==n){const off=cut(u.c,at,m);return off.length?{kind,at,nums:m,off}:null}for(let k=from;k<q.length;k++){const t=m|c[q[k]];if(this.bits(t)>n)continue;const x=go(k+1,[...at,q[k]],t);if(x)return x}return null};const x=go(0,[],0);if(x)return x}return null};
  let x;if(most>4&&(x=group(2,5)))return x;
  if(most>5)for(const u of S.units){const w=[];for(let v=0;v<9;v++){const s=on(u.c,1<<v);if(s.length==2)w.push([v,s])}
   for(let a=0;a<w.length;a++)for(let b=a+1;b<w.length;b++)if(w[a][1][0]==w[b][1][0]&&w[a][1][1]==w[b][1][1]){const m=1<<w[a][0]|1<<w[b][0],off=w[a][1].filter(i=>c[i]&~m).map(i=>[i,c[i]&~m]);if(off.length)return{kind:6,at:w[a][1],nums:m,off}}}
  if(most>6&&(x=group(3,7)))return x;
  if(most>7)for(let v=0;v<9;v++)for(const[k,o]of[['row','column'],['column','row']]){const U=S.units.filter(u=>u.k==k),O=S.units.filter(u=>u.k==o),q=U.map(u=>on(u.c,1<<v)).filter(s=>s.length==2);
   for(let a=0;a<q.length;a++)for(let b=a+1;b<q.length;b++){const p=q[a].map(i=>O.find(u=>u.c.includes(i)));if(!p.every((u,j)=>u.c.includes(q[b][j])))continue;const at=[...q[a],...q[b]],off=p.flatMap(u=>cut(u.c,at,1<<v));if(off.length)return{kind:8,at,nums:1<<v,off}}}
  if(most>8)for(let i=0;i<81;i++)if(this.bits(c[i])==2){const p=S.peers[i].filter(j=>this.bits(c[j])==2&&this.bits(c[j]&c[i])==1);
   for(const a of p)for(const b of p){if(a>=b||(c[a]&c[i])==(c[b]&c[i]))continue;const z=c[a]&c[b]&~c[i];if(!z||c[a]==c[b])continue;const off=cut(S.peers[a].filter(j=>S.peers[b].includes(j)),[i,a,b],z);if(off.length)return{kind:9,at:[i,a,b],nums:z,off}}}
  return null},
 // Solves a grid the way a person would. top is the hardest kind of step it needs, work how much effort it all takes: a
 // number is found sooner when there are several to find. null if these steps can't finish it.
 rate(clues,most=9){
  const S=this.shape(),g=[...clues],c=this.fits(g);let left=g.filter(v=>!v).length,top=0,work=0;const count=Array(10).fill(0);
  while(left){const o=this.singles(g,c);
   if(o.length){const{i,v,kind}=o[0];top=Math.max(top,kind);work+=this.STEPS[kind].cost/Math.min(o.length,8);count[kind]++;g[i]=v;c[i]=0;left--;for(const p of S.peers[i])c[p]&=~(1<<v-1);continue}
   const x=most>3&&this.rule(c,most);if(!x)return null;top=Math.max(top,x.kind);work+=this.STEPS[x.kind].cost;count[x.kind]++;for(const[i,m]of x.off)c[i]&=~m}
  return{top,work,count,g}},
 // The next number to write in, and why, for the Hint button. at is the squares to look at. The numbers so far must be right.
 hint(g){
  const fits=this.fits(g),c=[...fits],done=[];let o=this.singles(g,c);
  while(!o.length){const x=this.rule(c);if(!x)return null;done.push(x);for(const[i,m]of x.off)c[i]&=~m;o=this.singles(g,c)}
  if(!done.length){const{i,v,kind,unit}=o[0];return{i,v,at:[],why:[`This is the last empty square in its ${unit}.`,`${v} only fits here in this ${unit}.`,`${v} only fits here in this ${unit}.`,`Every other number is already used around this square.`][kind]}}
  // several steps may have been found on the way. Show one that is enough by itself, if there is one
  let x=done[done.length-1],hit=o[0],enough=false;for(const y of done){const d=[...fits];for(const[i,m]of y.off)d[i]&=~m;const q=this.singles(g,d);if(q.length){x=y;hit=q[0];enough=true;break}}
  const all=[1,2,3,4,5,6,7,8,9].filter(v=>x.nums>>v-1&1).map(String),list=all.length>1?all.slice(0,-1).join(', ')+' and '+all[all.length-1]:all[0];
  const say={4:`One marked square must be ${list}`,5:`The marked squares must be ${list}`,6:`Only the marked squares can be ${list}`,7:`The marked squares must be ${list}`,8:`Two marked corners must be ${list}`,9:`One marked square must be ${list}`}[x.kind];
  return{i:hit.i,v:hit.v,at:x.at,why:say+(!enough?`. That\u2019s one of the steps to this ${hit.v}.`:hit.kind==3?`, so only ${hit.v} is left here.`:`, so in this ${hit.unit}, ${hit.v} only fits here.`)}},
 LAST:300,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 make(n){
  let clues;const read=k=>[...LEVELS[k-1]].map(x=>+x||0);
  if(n<=this.LAST)clues=read(n);
  else{ // the later half comes round again in disguise: rows, columns and numbers trade places
   const half=this.LAST/2,g=read(half+1+(n-1)%half),r=rng(n*5279+3),lines=()=>shuffle([0,1,2],r).flatMap(b=>shuffle([0,1,2],r).map(x=>b*3+x)),R=lines(),K=lines(),D=shuffle([1,2,3,4,5,6,7,8,9],r),flip=r()<.5;
   clues=g.map((_,i)=>{const a=R[i/9|0],b=K[i%9],v=g[flip?b*9+a:a*9+b];return v&&D[v-1]})}
  const q=this.rate(clues);return{n,clues,sol:q.g,top:q.top,work:q.work}}
};
