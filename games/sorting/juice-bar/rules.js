// Juice bar rules. A level is {g, cap, lock, order}:
// g      the glasses, each listed bottom to top. A color is 0 to 11, plus 100 while it is hidden. The top is never hidden
// cap    how many measures each glass holds: 4, or 2 for a short one
// lock   how many colors have to be finished before a corked glass opens, 0 for the rest
// order  colors that have to be finished first, in this order. Nothing else can be finished until they are
const Juice={
 full:a=>a.length==4&&a.every(c=>c%100==a[0]%100),
 finished(g){return g.filter(this.full).map(a=>a[0]%100)},
 done(g){return g.every(a=>!a.length||this.full(a))},
 // how many measures of the top color pour out together. Hidden ones stay put until they are uncovered
 run(a){let k=0;while(k<a.length&&a[a.length-1-k]==a[a.length-1])k++;return k},
 locked(L,g,i){return Math.max(0,L.lock[i]-this.finished(g).length)},
 next(L,g){const f=this.finished(g);return L.order.find(c=>!f.includes(c))},
 // would pouring i into j finish a color before its turn?
 early(L,g,i,j){const a=g[i],b=g[j],c=a[a.length-1],k=Math.min(this.run(a),L.cap[j]-b.length);if(b.length+k<4||!b.every(x=>x%100==c))return false;const n=this.next(L,g);return n!==undefined&&n!=c},
 can(L,g,i,j){const a=g[i],b=g[j];return i!=j&&a.length>0&&b.length<L.cap[j]&&(!b.length||b[b.length-1]==a[a.length-1])&&!this.full(a)&&!this.locked(L,g,i)&&!this.locked(L,g,j)&&!this.early(L,g,i,j)},
 // turns up the top of a glass, and all of it once it is full of one color
 show(a){if(a.length)a[a.length-1]%=100;return this.full(a)?a.map(c=>c%100):a},
 pour(L,g,i,j){const t=g.map(x=>[...x]);let k=Math.min(this.run(t[i]),L.cap[j]-t[j].length);while(k--)t[j].push(t[i].pop());t[i]=this.show(t[i]);t[j]=this.show(t[j]);return t},
 key(L,g){const f=this.finished(g).length;return g.map((a,i)=>L.cap[i]+(L.lock[i]>f?'x'+L.lock[i]:'')+':'+a.join()).sort().join('|')},
 // Pours worth making, with a score for how tidy each one is. Moving a single color between like glasses gets nowhere.
 moves(L,g){
  const o=[];
  g.forEach((a,i)=>{if(!a.length||this.full(a)||this.locked(L,g,i))return;const u=this.run(a),one=u==a.length,tried={};
   g.forEach((b,j)=>{if(!this.can(L,g,i,j))return;if(!b.length){if(one&&L.cap[j]<=L.cap[i]||tried[L.cap[j]])return;tried[L.cap[j]]=1}
    const room=L.cap[j]-b.length;o.push([i,j,(b.length?10:0)+(one?6:0)+(room>=u?3:-4)+(b.length&&this.run(b)==b.length?4:0)])})});
  return o.sort((x,y)=>y[2]-x[2])},
 // steps that finish the level from g, or null. stuck is set when every way on was tried and none of them works
 solve(L,g0,most=9000){
  const seen=new Set();let nodes=0;this.stuck=false;
  const go=g=>{
   if(this.done(g))return[];
   const k=this.key(L,g);if(seen.has(k))return null;if(++nodes>most)return null;seen.add(k);
   for(const[i,j]of this.moves(L,g)){const s=go(this.pour(L,g,i,j));if(s)return[[i,j],...s];if(nodes>most)return null}
   return null};
  const s=go(g0);this.stuck=!s&&nodes<=most;return s},
 // Whether level L can't be finished from g any more. solve skips pours that rarely help, so when it finds nothing this
 // tries every pour there is before saying so. null when that would take too long.
 dead(L,g0){
  if(this.solve(L,g0,4000))return false;
  const seen=new Set([this.key(L,g0)]),q=[g0],t0=Date.now();
  while(q.length){const g=q.pop();if(this.done(g))return false;if(seen.size>150000||!(seen.size&255)&&Date.now()-t0>6000)return null;
   for(let i=0;i<g.length;i++)for(let j=0;j<g.length;j++){if(!this.can(L,g,i,j))continue;const t=this.pour(L,g,i,j),k=this.key(L,t);if(!seen.has(k)){seen.add(k);q.push(t)}}}
  return true},
 // Levels are ready made, in levels.js, and tune.js is the tool that makes them. Glasses are split by commas: letters are
 // colors from the bottom up, a capital is hidden, a number in front is a cork, - is empty and _ is short. Then : and the orders.
 read(t){
  const[a,o='']=t.split(':'),L={g:[],cap:[],lock:[],order:[...o].map(c=>c.charCodeAt(0)-97)};
  for(const x of a.split(',')){const m=x.match(/^(\d?)(.*)$/);L.lock.push(+m[1]);L.cap.push(m[2]=='_'?2:4);L.g.push(/[-_]/.test(m[2])?[]:[...m[2]].map(c=>c<'a'?c.charCodeAt(0)-65+100:c.charCodeAt(0)-97))}
  return L},
 // Past the last level, the later half comes round again in other colors with the glasses moved about.
 make(n){
  const N=JUICES.length,half=N>>1,m=n<=N?n:N-half+1+(n-N-1)%half,L=this.read(JUICES[m-1]);L.n=n;L.text=n+':'+JUICES[m-1];if(m==n)return L;
  const r=rng(n*4391+11),to=shuffle([...Array(11).keys()],r),f=c=>to[c%100]+(c>99?100:0),at=shuffle([...L.g.keys()],r).sort((a,b)=>!!L.g[b].length-!!L.g[a].length);
  return{...L,g:at.map(i=>L.g[i].map(f)),cap:at.map(i=>L.cap[i]),lock:at.map(i=>L.lock[i]),order:L.order.map(f)}},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Short glass',text:'It only holds two measures.',on:L=>L.cap.includes(2)},
  31:{name:'Hidden colors',text:'A \u201c?\u201d shows its color when it reaches the top.',on:L=>L.g.flat().some(c=>c>99)},
  51:{name:'Corked glass',text:'Finish as many colors as the number on the cork to open it.',on:L=>L.lock.some(x=>x)},
  81:{name:'Orders',text:'Finish the color at the top of the screen first.',on:L=>L.order.length>0}}
};
