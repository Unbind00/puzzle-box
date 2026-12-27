// Carousel rules. Kept apart from the drawing so levels can be made and checked anywhere.
// A position is just how many cases have left each chute: everything else follows from it.
const Carousel={
 make(n){
  const r=rng(n*6607+5),late=n>32;
  const K=late?6+Math.floor(r()*3):Math.min(8,3+Math.floor(n/4));
  const M=Math.max(K,late?12+Math.floor(r()*5):Math.min(16,4+Math.floor(n*.4)));
  const S=late?5+Math.floor(r()*2):Math.min(6,3+Math.floor(n/6));
  const act=n<10?2:r()<.5?2:3,hide=n>14&&r()<.45;
  const slack=(n<4?3:n<12?2:n<25?1:r()<.6?0:1)+(hide?1:0);
  for(;;){
   const carts=[];while(carts.length<M)carts.push(...shuffle([...Array(K).keys()],r).slice(0,M-carts.length));
   shuffle(carts,r);
   const all=shuffle(carts.flatMap(c=>[c,c,c]),r),stacks=Array.from({length:S},()=>[]);
   all.forEach((c,i)=>stacks[i%S].push(c));
   const L={n,K,act,carts,stacks,cap:0,hidden:stacks.map(s=>s.map((_,i)=>hide&&i>0&&r()<.35))};
   for(let cap=2;cap<=9;cap++){L.cap=cap;if(this.solve(L,stacks.map(()=>0)))break;L.cap=0}
   if(!L.cap||L.cap+slack>9)continue;
   L.cap=Math.max(4,L.cap+slack);return L;
  }
 },
 // Works out belt and trolleys once everything that can be loaded has been.
 derive(L,p){
  const b=Array(8).fill(0);L.stacks.forEach((s,i)=>{for(let k=0;k<p[i];k++)b[s[k]]++});
  let q=Math.min(L.act,L.carts.length);const on=L.carts.slice(0,q).map(c=>({c,n:0}));
  for(let ch=true;ch;){ch=false;for(let i=0;i<on.length;i++){const a=on[i],t=Math.min(3-a.n,b[a.c]);if(t){a.n+=t;b[a.c]-=t}
   if(a.n==3){ch=true;if(q<L.carts.length)on[i]={c:L.carts[q++],n:0};else on.splice(i--,1)}}}
  return{b,on,q,size:b.reduce((x,y)=>x+y,0)};
 },
 solve(L,p0){
  const bad=new Set();let nodes=0;
  const go=p=>{
   if(L.stacks.every((s,i)=>p[i]>=s.length))return[];
   const k=p.join();if(bad.has(k)||++nodes>6000)return null;
   const d=this.derive(L,p);if(d.size>=L.cap){bad.add(k);return null}
   const front=L.stacks.map((s,i)=>p[i]<s.length?s[p[i]]:-1);
   const free=front.findIndex(c=>c>=0&&d.on.some(a=>a.c==c));
   // A case a waiting trolley wants never takes up a tray, so sending it is always right.
   const opts=free>=0?[free]:front.map((c,i)=>i).filter(i=>front[i]>=0).sort((x,y)=>soon(front[x])-soon(front[y]));
   function soon(c){const i=L.carts.indexOf(c,d.q);return i<0?99:i}
   for(const i of opts){const t=[...p];t[i]++;const s=go(t);if(s)return[i,...s]}
   bad.add(k);return null};
  return go(p0);
 }
};
