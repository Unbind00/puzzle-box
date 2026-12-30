// Balance: work out what each shape weighs. The scales of each level, and a solver that works the way a person does. The levels
// are ready made, in levels.js, and tune.js is what made them. Every clue is an equation, and equations alone solve every level.
const SHAPES=['circle','square','triangle','star','diamond','heart'];
const Balance={
 // the level each twist first shows up on
 FROM:{long:16,hang:31,three:61,worn:101},
 LAST:300,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 // Which twists level n has. A new one comes alone. After that, how many come together goes by the level. Breathers have two at
 // most, and hard levels two at least from 70.
 twists(n){
  const F=this.FROM,t={};if(n<16)return t;for(const k in F)if(F[k]==n){t[k]=1;return t}
  const mix=n<31?[5,15]:n<61?[2,13,5]:n<101?[0,8,9,3]:n<201?[0,5,10,5]:[0,1,10,9],r=rng(n*149+13),open=shuffle(Object.keys(F).filter(k=>F[k]<n),r);
  const many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(Math.floor((n-1)/20)*991+mix[1]*37+9))[(n-1)%20];
  open.slice(0,n%10==1?Math.min(many,2):n>69&&n%10==0?Math.max(many,2):many).forEach(k=>t[k]=1);return t},
 // A level is written as the weights, the scales with a ; between, and what the worn weight weighs, with a / between.
 // On a scale a-f are the shapes, ? is the worn weight, and a number is an iron weight. = is between the pans. There can be
 // three. What comes after a * is on a far hook, and (ab|c) is a small scale that hangs there.
 read(s){
  const[w,q,worn]=s.split('/'),items=t=>t.match(/[a-f?]|\d+/g)?.map(c=>c=='?'?'?':c>='a'?c.charCodeAt(0)-97:{k:+c})||[],side=t=>t[0]=='('?{hang:t.slice(1,-1).split('|').map(items)}:t[0]=='*'?{far:items(t)}:{near:items(t)};
  const sol=w.split('.').map(Number);return this.ready({S:sol.length,sol,scales:q.split(';').map(x=>x.split('=').map(side)),worn:+worn||0})},
 write(L){const it=a=>a.map(x=>x=='?'?'?':x.k!=null?x.k:String.fromCharCode(97+x)).join('');
  return[L.sol.join('.'),L.scales.map(q=>q.map(s=>s.hang?`(${s.hang.map(it).join('|')})`:s.far?'*'+it(s.far):it(s.near)).join('=')).join(';'),L.worn||''].join('/')},
 // everything on one side of a scale
 all:s=>s.hang?s.hang.flat():s.far||s.near,
 // What a scale says, as equations: c counts each shape (the worn weight is last), c times the weights is k, and n is how many
 // things there are to add up. A small scale is an equation too, and three pans can be compared in three ways.
 sums(q,S){
  const eq=(a,b,part)=>{const e={c:Array(S+1).fill(0),k:0,n:0,part};for(const[s,m]of[[a,1],[b,-1]])for(const x of this.all(s)){const t=s.far?2*m:m;e.n++;if(x=='?')e.c[S]+=t;else if(x.k!=null)e.k-=t*x.k;else e.c[x]+=t}return e};
  if(q.length>2)return[eq(q[0],q[1],'pans'),eq(q[1],q[2],'pans'),eq(q[0],q[2],'pans')];
  return[eq(q[0],q[1],'big'),...q.filter(s=>s.hang).map(s=>eq({near:s.hang[0]},{near:s.hang[1]},'small'))]},
 ready(L){L.eq=L.scales.map(q=>this.sums(q,L.S));return L},
 // Works out unknowns from equations. rows is [counts, total]. Gives back the rows sorted out, with the one unknown each of them
 // leads with.
 sort(rows,n){
  const M=rows.map(([c,k])=>[...c,k]),lead=[];let r=0;
  for(let x=0;x<n&&r<M.length;x++){let p=r;for(let i=r;i<M.length;i++)if(Math.abs(M[i][x])>Math.abs(M[p][x]))p=i;if(Math.abs(M[p][x])<1e-7)continue;[M[r],M[p]]=[M[p],M[r]];const d=M[r][x];M[r]=M[r].map(v=>v/d);
   for(let i=0;i<M.length;i++)if(i!=r&&Math.abs(M[i][x])>1e-9){const f=M[i][x];M[i]=M[i].map((v,j)=>v-f*M[r][j])}lead.push(x);r++}
  return{M:M.slice(0,r),lead}},
 // the shapes that these equations settle, when v is what is known: [[shape, weight], ...]
 settle(eqs,S,v){
  const{M,lead}=this.sort(eqs.map(e=>[e.c.map((q,s)=>v[s]!=null?0:q),e.c.reduce((k,q,s)=>v[s]!=null?k-q*v[s]:k,e.k)]),S+1);
  return M.flatMap((m,r)=>lead[r]<S&&m.every((q,x)=>x==lead[r]||x>S||Math.abs(q)<1e-7)?[[lead[r],Math.round(m[S+1])]]:[])},
 // The next shape a person could work out, from the right weights in v (null for not yet): {kind, cost, i, v, at: the scales to
 // look at, use: the equations, easy: how many steps are as easy}. null when stuck.
 // kind: 0 one equation, 1 two together, 2 three together.
 step(L,v){
  const E=L.eq.flatMap((es,i)=>es.map(e=>({...e,i}))).filter(e=>e.c.some((q,s)=>q&&(s==L.S||v[s]==null)));let best=null;const one=new Set();
  for(let size=1;size<4&&!best;size++){
   const go=(from,Q)=>{if(Q.length==size){if(Q.length>2&&Q[0].part=='pans'&&Q.every(e=>e.i==Q[0].i))return;const got=this.settle(Q,L.S,v);if(!got.length)return;if(size<2)one.add(got[0][0]);
      const cost=[.6,3,6][size-1]+.3*Q.reduce((t,e)=>t+e.n,0);if(!best||cost<best.cost)best={kind:size-1,cost,i:got[0][0],v:got[0][1],at:[...new Set(Q.map(e=>e.i))],use:Q};return}
    for(let i=from;i<E.length;i++)go(i+1,[...Q,E[i]])};go(0,[])}
  if(best)best.easy=best.kind?1:one.size;return best},
 // Solves a level the way a person would. work is how much effort it all takes, count how many steps of each kind, left how many
 // shapes it could not settle.
 rate(L){
  const v=Array(L.S).fill(null),count=[0,0,0];let work=0,left=L.S;
  while(left){const s=this.step(L,v);if(!s)break;count[s.kind]++;work+=s.cost/Math.min(s.easy,3);v[s.i]=s.v;left--}
  return{work,count,v,left}},
 // For the Hint button: the next shape to fill in and why, from right weights v
 hint(L,v){
  const s=this.step(L,v);if(!s)return null;const a=s.at.map(i=>i+1),so=`the ${SHAPES[L.names[s.i]]} weighs ${s.v}.`,q=L.scales[s.at[0]];
  return{i:s.i,v:s.v,at:s.at,why:L.scales.length<2?so[0].toUpperCase()+so.slice(1):a.length>1?`Put scales ${a.slice(0,-1).join(', ')} and ${a[a.length-1]} together: ${so}`
   :q.length>2?`Compare the pans of scale ${a[0]}: ${so}`:s.use.length>1?`Use both parts of scale ${a[0]}: ${so}`:s.use[0].part=='small'?`Look at the small part of scale ${a[0]}: ${so}`:`Look at scale ${a[0]}: ${so}`}},
 // a scale with a small one or three pans is drawn wide, in a row of its own
 wide:q=>q.length>2||q.some(s=>s.hang),
 make(n){
  let k=n,round=0;if(n>this.LAST){const half=this.LAST/2,x=n-this.LAST-1;k=half+1+x%half;round=1+Math.floor(x/half)}
  const L=this.read(LEVELS[k-1]),r=rng(n*5881+37);
  if(round)L.scales=shuffle(L.scales.map(q=>shuffle([...q],r)),r); // the later half comes round again, with other shapes, sides and order
  L.scales=[...L.scales.filter(this.wide),...L.scales.filter(q=>!this.wide(q))];this.ready(L);
  L.names=shuffle([0,1,2,3,4,5],r).slice(0,L.S);L.n=n;return L},
 NEWS:{
  16:{name:'Long arms',text:'A pan that hangs twice as far out counts double.',on:L=>L.scales.some(q=>q.some(s=>s.far))},
  31:{name:'Hanging scales',text:'The small scale is level too. All of it weighs on that side.',on:L=>L.scales.some(q=>q.some(s=>s.hang))},
  61:{name:'Three pans',text:'All three pans weigh the same.',on:L=>L.scales.some(q=>q.length>2)},
  101:{name:'Worn weight',text:'Its number rubbed off, but it weighs the same on every scale.',on:L=>!!L.worn}}
};
