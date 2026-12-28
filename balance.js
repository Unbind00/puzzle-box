// Balance: each scale is level, so both sides weigh the same. a and b count each shape on the left and right; k is the iron weight on the right.
const SHAPES=['circle','square','triangle','star','diamond','heart'];
const Balance={
 // the next shape that can be worked out from the ones already known
 next(L,known){
  const left=e=>[...Array(L.S).keys()].filter(s=>known[s]==null&&e.a[s]!=e.b[s]),rest=e=>e.k-e.a.reduce((t,q,s)=>t+(known[s]==null?0:(q-e.b[s])*known[s]),0);
  for(let i=0;i<L.eq.length;i++){const u=left(L.eq[i]);if(u.length==1){const s=u[0],e=L.eq[i];return{s,v:rest(e)/(e.a[s]-e.b[s]),from:[i]}}}
  for(let i=0;i<L.eq.length;i++)for(let j=i+1;j<L.eq.length;j++){const u=left(L.eq[i]),w=left(L.eq[j]);if(u.length!=2||u.join()!=w.join())continue;
   const[x,y]=u,e=L.eq[i],f=L.eq[j],a=e.a[x]-e.b[x],b=e.a[y]-e.b[y],c=f.a[x]-f.b[x],d=f.a[y]-f.b[y],D=a*d-b*c;if(D)return{s:x,v:(rest(e)*d-b*rest(f))/D,from:[i,j]}}
  return null},
 make(n){
  const r=rng(n*5881+37),R=k=>Math.floor(r()*k),S=n<3?2:n<9?3:n<20?4:n<34?5:4+R(3),top=n<6?9:n<20?12:n<34?15:20,pairs=n<7?0:n<20?R(2):1;
  const names=shuffle([0,1,2,3,4,5],r).slice(0,S);
  for(;;){
   const sol=shuffle(Array.from({length:top},(_,i)=>i+1),r).slice(0,S),order=shuffle([...sol.keys()],r),eq=[],zero=()=>Array(S).fill(0);let done=[],bad=false,at=pairs?R(S-1):-1;
   const put=(a,b)=>{const k=a.reduce((t,q,s)=>t+(q-b[s])*sol[s],0);if(k<0)return put(b,a);if(k>99||[a,b].some((z,i)=>z.reduce((x,y)=>x+y,0)+(i&&k?1:0)>4)||a.every(q=>!q)||(b.every(q=>!q)&&!k))return false;eq.push({a,b,k});return true};
   for(let i=0;i<S&&!bad;i++){const x=order[i],old=()=>done[R(done.length)],a=zero(),b=zero();
    if(i==at){const y=order[++i],c=zero(),d=zero();a[x]=1;a[y]=1;if(r()<.5){c[x]=1;d[y]=1}else{c[x]=2;c[y]=1;if(r()<.4&&done.length)d[old()]++}
     bad=!put(a,b)||!put(c,d);done.push(x,y);continue}
    a[x]=1+R(done.length?2:2);if(!done.length&&a[x]<2&&n>1)a[x]=2+R(2);
    if(done.length){const t=R(5);if(t==0)a[old()]++;else if(t==1){b[old()]++;b[old()]++}else if(t==2)b[old()]++;else if(t==3){a[old()]++;b[old()]++}else{a[old()]++;a[old()]++}}
    if(done.length)for(const s of done)if(a[s]&&b[s])bad=true;
    if(!bad)bad=!put(a,b);done.push(x)}
   if(bad)continue;
   const L={n,S,names,sol,eq:shuffle(eq,r)};
   // most scales should need another one first, or it is only arithmetic
   const known=Array(S).fill(null);let steps=0,ok=true;while(known.includes(null)){const q=this.next(L,known);if(!q||q.v!=sol[q.s]){ok=false;break}known[q.s]=q.v;steps++}
   if(!ok||S>2&&L.eq.filter(e=>[...Array(S).keys()].filter(s=>e.a[s]!=e.b[s]).length==1).length>1)continue;
   return L}
 }
};
