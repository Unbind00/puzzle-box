// Cross out: strike numbers until every total matches. The grid for each level, and a solver that works the way a person does.
// The levels are ready made, in levels.js, and tune.js is what made them. Every one can be finished one sure step at a time.
const Cross={
 // the level each twist first shows up on
 FROM:{link:16,area:31,pips:51,minus:81,hide:121},
 LAST:300,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 // Which twists level n has. A new one comes alone. After that, how many come together goes by the level. Breathers have two at most.
 twists(n){
  const F=this.FROM,t={};if(n<16)return t;for(const k in F)if(F[k]==n){t[k]=1;return t}
  const mix=n<31?[4,16]:n<51?[3,17]:n<81?[2,12,6]:n<151?[1,8,9,2]:n<251?[0,5,9,6]:[0,3,8,9],r=rng(n*131+7),open=shuffle(Object.keys(F).filter(k=>F[k]<n),r);
  const many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(Math.floor((n-1)/20)*977+mix[1]*31+5))[(n-1)%20];open.slice(0,n%10==1?Math.min(many,2):many).forEach(k=>t[k]=1);return t},
 // A level is written as the grid's width and a letter or digit for each number, then the links, areas, lines with a strike
 // count and lines with a missing total, with a / between. 1-9 stays, a-i is 1-9 to strike, A-I is minus 1-9 that stays, and
 // J-R is minus 1-9 to strike. Lines are numbered rows first, then columns.
 read(s){
  const[g,l,a,p,h]=s.split('/'),nums=t=>t?t.split(',').map(q=>q.split('.').map(Number)):[],one=t=>t?t.split('.').map(Number):[],at=[...g.slice(1)].map(c=>'123456789abcdefghiABCDEFGHIJKLMNOPQR'.indexOf(c));
  return{N:+g[0],num:at.map(v=>v<18?v%9+1:-(v%9+1)),keep:at.map(v=>v%18<9),link:nums(l),area:nums(a),pips:one(p),hide:one(h)}},
 write:L=>[L.N+L.num.map((v,i)=>'123456789abcdefghiABCDEFGHIJKLMNOPQR'[(v<0?18:0)+(L.keep[i]?0:9)+Math.abs(v)-1]).join(''),L.link.map(q=>q.join('.')).join(),L.area.map(q=>q.join('.')).join(),L.pips.join('.'),L.hide.join('.')].join('/'),
 // Everything that has to add up: rows, columns and areas. sum is null for a missing total, and strikes is null without a count
 groups(L){
  const N=L.N,at=[...Array(N).keys()],all=[...at.map(a=>at.map(b=>a*N+b)),...at.map(a=>at.map(b=>b*N+a)),...L.area];
  return all.map((c,k)=>({k,c,sum:L.hide.includes(k)?null:c.reduce((s,i)=>s+(L.keep[i]?L.num[i]:0),0),strikes:L.pips.includes(k)?c.filter(i=>!L.keep[i]).length:null}))},
 // The easiest next step from marks m (0 not sure, 1 stays, 2 struck): {kind, cost, q: the row, column or area to look at, set:
 // what it settles, ways: how many ways it could still be done, as easy: how many steps are as easy}. null when stuck.
 // kind: 0 nothing or everything left to strike, 1 a number is more than what must go, 2 one way, 3 two or three, 4 more.
 step(L,m,G=this.groups(L),pair=this.pairs(L)){
  let best=null;
  for(const q of G){if(q.sum==null&&q.strikes==null)continue;const o=q.c.filter(i=>!m[i]),k=o.length;if(!k)continue;
   let need=-q.sum,out=q.strikes,neg=false;for(const i of q.c)if(m[i]==2)out--;else need+=L.num[i];for(const i of o)if(L.num[i]<0)neg=true;
   const tied=o.map((i,b)=>{const j=o.indexOf(pair[i]);return j>b?[1<<b,1<<j]:0}).filter(Boolean);let and=(1<<k)-1,or=0,ways=0;
   for(let w=0;w<1<<k;w++){let s=0,c=0;for(let b=0;b<k;b++)if(w>>b&1){s+=L.num[o[b]];c++}if(q.sum!=null&&s!=need||q.strikes!=null&&c!=out||tied.some(([a,b])=>!(w&a)!=!(w&b)))continue;ways++;and&=w;or|=w}
   if(!ways)return{bad:true};
   let set=[];o.forEach((i,b)=>{if(and>>b&1)set.push([i,2]);else if(!(or>>b&1))set.push([i,1])});if(!set.length)continue;
   const big=neg||q.sum==null?[]:set.filter(([i])=>L.num[i]>need);let kind,cost;
   if(q.sum!=null&&!neg&&!need||q.strikes!=null&&(!out||out==k)||ways==1&&!neg&&set.every(x=>x[1]==2)){kind=0;cost=.5}else if(big.length){kind=1;cost=1;set=big}
   else{kind=ways==1?2:ways<4?3:4;cost=1+.6*k+.8*Math.min(ways,8)}
   if(!best||cost<best.cost)best={kind,cost,q,set,ways,easy:1};else if(cost==best.cost)best.easy++}
  return best},
 pairs(L){const p={};for(const[a,b]of L.link){p[a]=b;p[b]=a}return p},
 // Solves a level the way a person would. top is the hardest kind of step, work how much effort it all takes. null when stuck.
 rate(L){
  const G=this.groups(L),pair=this.pairs(L),m=L.num.map(()=>0),count=[0,0,0,0,0];let work=0,top=0;
  while(m.includes(0)){const s=this.step(L,m,G,pair);if(!s||s.bad)return null;top=Math.max(top,s.kind);count[s.kind]++;work+=s.cost/Math.min(s.easy,4);for(const[i,v]of s.set){m[i]=v;if(pair[i]!=null)m[pair[i]]=v}}
  return{work,top,count,m}},
 TINTS:[['blue','#8fd0ff'],['green','#a6e3a1'],['purple','#cdb4f6'],['orange','#ffc48a']],
 // For the Hint button: the next number to mark and why, from right marks m
 hint(L,m){
  const s=this.step(L,m);if(!s||s.bad)return null;const{q,set}=s,[i,v]=set.find(x=>x[1]==2)||set[0],N=L.N,sg=x=>x<0?'\u2212'+-x:x;
  const name=q.k<N?`Row ${q.k+1}`:q.k<2*N?`Column ${q.k-N+1}`:`The ${this.TINTS[q.k-2*N][0]} area`,aim=q.sum==null?`to strike ${q.strikes}`:`to make ${sg(q.sum)}`+(q.strikes==null?'':` with ${q.strikes} struck`);
  return{i,v,at:q.c,why:v==2?`${name} has to lose the ${sg(L.num[i])} ${aim}.`:`${name} has to keep the ${sg(L.num[i])} ${aim}.`}},
 make(n){
  let k=n,turn=0;if(n>this.LAST){ // the later half comes round again, turned or mirrored
   const half=this.LAST/2,x=n-this.LAST-1;k=half+1+x%half;turn=1+(Math.floor(rng(x%half*977+5)()*7)+Math.floor(x/half)*3)%7}
  let L=this.read(LEVELS[k-1]);const N=L.N;
  if(turn){const to=i=>{let y=Math.floor(i/N),x=i%N;if(turn&1)x=N-1-x;if(turn&2)y=N-1-y;return turn&4?x*N+y:y*N+x},line=q=>{const row=q<N,a=q%N,b=(row?turn&2:turn&1)?N-1-a:a;return(row==!(turn&4)?0:N)+b},num=[],keep=[];
   L.num.forEach((v,i)=>{num[to(i)]=v;keep[to(i)]=L.keep[i]});L={N,num,keep,link:L.link.map(q=>q.map(to).sort((a,b)=>a-b)),area:L.area.map(q=>q.map(to).sort((a,b)=>a-b)),pips:L.pips.map(line),hide:L.hide.map(line)}}
  L.n=n;L.groups=this.groups(L);return L},
 NEWS:{
  16:{name:'Linked numbers',text:'They go together: strike both or keep both.',on:L=>L.link.length>0},
  31:{name:'Color areas',text:'A colored area has its own total, in its corner.',on:L=>L.area.length>0},
  51:{name:'Strike counts',text:'The dots show how many numbers to strike in that line.',on:L=>L.pips.length>0},
  81:{name:'Minus numbers',text:'Striking one makes the total go up.',on:L=>L.num.some(v=>v<0)},
  121:{name:'Missing totals',text:'A ? doesn\u2019t show its total. Use the other lines.',on:L=>L.hide.length>0}}
};
