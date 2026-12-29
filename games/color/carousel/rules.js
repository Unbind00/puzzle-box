// Carousel rules. Kept apart from the drawing so levels can be made and checked anywhere.
// A position is just how many cases have left each chute: everything else follows from it.
const Carousel={
 // How many trolleys wait at once: two at first, then two or three. From level 15 every six levels in a row
 // also have one level with a single trolley and one with four, never next to each other.
 carts(n){
  const r=rng(n*6607+5);if(n>32){r();r();r()}
  const usual=n<10?2:r()<.5?2:3;if(n<15)return usual;
  const k=n-15,s=rng((k/6|0)*7919+3),one=Math.floor(s()*5),far=[0,1,2,3,4].filter(i=>Math.abs(i-one)>1),four=far[Math.floor(s()*far.length)];
  return k%6==one?1:k%6==four?4:usual;
 },
 make(n){
  const r=rng(n*6607+5),late=n>32;
  let K=late?6+Math.floor(r()*3):Math.min(8,3+Math.floor(n/4));
  let M=Math.max(K,late?12+Math.floor(r()*5):Math.min(16,4+Math.floor(n*.4)));
  let S=late?5+Math.floor(r()*2):Math.min(6,3+Math.floor(n/6));
  if(n>9)r();const act=this.carts(n),hide=n>14&&r()<.45;
  let slack=(n<4?3:n<12?2:n<25?1:r()<.6?0:1)+(hide?1:0);
  if(act==1){K=Math.min(K,5);M=Math.min(M,10);S=Math.max(S,5)}
  if(act==4){K=8;M=Math.min(18,M+4);S=6;slack=hide?1:0}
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
  const s=go(p0);this.sure=nodes<=6000;return s;
 },
 // whether everything can't be loaded any more after p bags from each chute. null when it is not sure
 dead(L,p){return this.solve(L,p)?false:this.sure||null}
};
