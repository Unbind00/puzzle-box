// Number crunch. Join numbers with + - x / until the target, or every one of several targets, is on the board.
// Later levels add rules: use every number (all), only so many of each sign (lim), and up to four targets at once.
const Make={
 SIGNS:'+-*/',
 // every sum of two numbers the game allows, larger number first. Joins that change nothing only matter when every
 // number has to be used, so they are left out unless all is set.
 joins(a,b,ops,all){const o=[],x=Math.max(a,b),y=Math.min(a,b),one=all?1:2;if(ops.includes('+'))o.push([x,'+',y,x+y]);if(ops.includes('-')&&x>y)o.push([x,'-',y,x-y]);if(ops.includes('*')&&y>=one)o.push([x,'*',y,x*y]);if(ops.includes('/')&&y>=one&&x%y==0)o.push([x,'/',y,x/y]);return o},
 bits:m=>{let k=0;for(;m;m&=m-1)k++;return k},
 // Everything each group of up to most numbers can be joined into. Groups are bit patterns. An entry is
 // {v: value, u: signs used, three bits each, w: how many ways, and the two entries and sign it came from}.
 table(num,most,ops,lim,all){
  const T=[],N=1<<num.length,by=[];for(let m=1;m<N;m++){const k=this.bits(m);if(k<=most)(by[k]??=[]).push(m)}
  const max=lim&&[...this.SIGNS].map(s=>lim[s]??0),fits=u=>max.every((q,i)=>(u>>i*3&7)<=q);
  num.forEach((v,i)=>T[1<<i]=new Map([[v*4096,{v,u:0,w:1}]]));
  for(let k=2;k<=most;k++)for(const m of by[k]||[]){const M=T[m]=new Map();
   for(let s=m-1&m;s;s=s-1&m){const q=m^s;if(s<q)continue;
    for(const a of T[s].values())for(const b of T[q].values())for(const j of this.joins(a.v,b.v,ops,all)){
     if(j[3]>5000)continue;const u=lim?a.u+b.u+(1<<this.SIGNS.indexOf(j[1])*3):0;if(lim&&!fits(u))continue;
     const key=j[3]*4096+u,e=M.get(key);if(e)e.w+=a.w*b.w;else M.set(key,{v:j[3],u,w:a.w*b.w,a,b,j})}}}
  return T},
 // Every way of making all the targets from separate groups. Calls found(entries, how many numbers they use, ways).
 each(T,num,targets,lim,all,found){
  const full=(1<<num.length)-1,max=lim&&[...this.SIGNS].map(s=>lim[s]??0),hits=targets.map(t=>{const o=[];T.forEach((M,m)=>{for(const e of M.values())if(e.v==t)o.push([m,e])});return o});
  const go=(i,used,u,w,list)=>{if(i==targets.length)return all&&used!=full?false:found(list,this.bits(used),w);
   for(const[m,e]of hits[i]){if(m&used)continue;const q=u+e.u;if(lim&&max.some((x,k)=>(q>>k*3&7)>x))continue;if(go(i+1,used|m,q,w*e.w,[...list,e]))return true}return false};
  go(0,0,0,1,[])},
 steps(list){const o=[],go=e=>{if(!e.j)return;go(e.a);go(e.b);o.push(e.j)};list.forEach(go);return o},
 // the shortest list of steps to every target, or null
 solve(num,targets,ops,lim,all){
  const k=num.length,most=Math.min(k-targets.length+1,k<7?6:k<9?5:4);if(most<1)return null;let best=null,low=99;
  this.each(this.table(num,most,ops,lim,all),num,targets,lim,all,(l,q)=>{if(q<low){low=q;best=l}return all});
  return best&&this.steps(best)},
 // Whether the targets can't be made any more from the numbers in s.num, with s.lim signs left. solve only looks at small
 // groups of numbers. This looks at all of them: every target but one takes a small group, and the last whatever is left.
 // null when that would take too long.
 dead(L,{num,lim}){
  const k=num.length,full=(1<<k)-1,T=L.targets.length,max=lim&&[...this.SIGNS].map(s=>lim[s]??0),fits=u=>!max||max.every((q,i)=>(u>>i*3&7)<=q),t0=Date.now(),memo=[];if(k<T)return true;
  // everything one group can be joined into: value * 4096 + signs used
  const all=m=>{if(memo[m])return memo[m];const S=new Set();if(!(m&m-1)){S.add(num[31-Math.clz32(m)]*4096);return memo[m]=S}
   for(let s=m-1&m;s;s=s-1&m){const q=m^s;if(s<q)continue;const A=all(s),B=all(q);if(Date.now()-t0>7000)throw 0;
    for(const a of A)for(const b of B){const u=max?(a&4095)+(b&4095):0;for(const j of this.joins(Math.floor(a/4096),Math.floor(b/4096),L.ops,true)){if(j[3]>200000)continue;const w=max?u+(1<<this.SIGNS.indexOf(j[1])*3):0;if(fits(w))S.add(j[3]*4096+w)}}}
   return memo[m]=S};
  const hits=(m,t)=>{const o=[];for(const e of all(m))if(Math.floor(e/4096)==t)o.push(e&4095);return o},groups=[...Array(full).keys()].map(m=>m+1).sort((a,b)=>this.bits(a)-this.bits(b));
  const go=(rest,last,free,u)=>{
   if(!rest.length){for(const m of L.all?[free]:groups)if(m&&!(m&~free)&&hits(m,last).some(w=>fits(u+w)))return true;return false}
   const n=this.bits(free),[t,...more]=rest;for(const m of groups){const z=this.bits(m);if(z>n>>1||z>n-rest.length)break;if(m&~free)continue;for(const w of new Set(hits(m,t)))if(fits(u+w)&&go(more,last,free^m,u+w))return true}
   return false};
  try{return!L.targets.some((t,i)=>go(L.targets.filter((_,j)=>j!=i),t,full,0))}catch{return null}},
 // The levels are ready made, in levels.js. Each was tried out on a pretend player so that they get harder at a
 // steady pace; tune.js is the tool that does it. Past the last one, the later half comes round again, shuffled.
 // A level reads numbers=targets, then * to use every number, then ! and how many of each sign.
 make(n){
  const N=CRUNCH.length,half=N>>1,m=n<=N?n:N-half+1+(n-N-1)%half,[,a,b,all,l]=CRUNCH[m-1].match(/^([\d,]+)=([\d,]+)(\*)?(?:!(\d{4}))?$/);
  const num=a.split(',').map(Number);if(m!=n)shuffle(num,rng(n*9343+7));
  return{n,num,targets:b.split(',').map(Number),ops:m<3?'+-':m<6?'+-*':'+-*/',all:!!all,lim:l?Object.fromEntries([...this.SIGNS].map((s,i)=>[s,+l[i]])):null}},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Use every number',text:'Nothing can be left over when you make the target.',on:L=>L.all},
  31:{name:'Two targets',text:'Have both on the board at the same time.',on:L=>L.targets.length==2},
  51:{name:'Limited signs',text:'Each sign shows how many times you can use it.',on:L=>!!L.lim},
  101:{name:'Three targets',text:'Have all three on the board at the same time.',on:L=>L.targets.length==3},
  161:{name:'Four targets',text:'Have all four on the board at the same time.',on:L=>L.targets.length==4}}
};
