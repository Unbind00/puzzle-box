// Rules and level makers for the number games. No drawing here, so levels can be checked anywhere.

// ---- Sudoku. Clues are only taken away while plain logic can still finish the grid, so nobody has to guess.
const Sudoku={
 shapes:{},
 shape(N){
  if(this.shapes[N])return this.shapes[N];
  const bw=3,bh=N/3,units=[],box=i=>(Math.floor((i/N|0)/bh)*bh+Math.floor(i%N/bw));
  for(let a=0;a<N;a++){units.push({k:'row',c:Array.from({length:N},(_,b)=>a*N+b)});units.push({k:'column',c:Array.from({length:N},(_,b)=>b*N+a)})}
  for(let a=0;a<N;a++)units.push({k:'box',c:[...Array(N*N).keys()].filter(i=>box(i)==a)});
  units.sort((x,y)=>(y.k=='box')-(x.k=='box'));
  const peers=Array.from({length:N*N},(_,i)=>[...new Set(units.filter(u=>u.c.includes(i)).flatMap(u=>u.c))].filter(j=>j!=i));
  return this.shapes[N]={N,bw,bh,units,peers,box};
 },
 // Returns the filled grid, or just the next step when first is set.
 logic(g0,N,tier,first){
  const S=this.shape(N),g=[...g0],all=(1<<N)-1,c=g.map(()=>all),one=m=>m&&!(m&m-1),val=m=>32-Math.clz32(m);
  const put=(i,v)=>{g[i]=v;c[i]=0;for(const p of S.peers[i])c[p]&=~(1<<v-1)};
  g0.forEach((v,i)=>{if(v)put(i,v)});
  for(let ch=true;ch;){ch=false;
   for(const u of S.units)for(let v=1;v<=N;v++){const b=1<<v-1;let n=0,at=-1;for(const i of u.c)if(c[i]&b){n++;at=i}
    if(n==1){if(first)return{i:at,v,why:`${v} only fits here in this ${u.k}.`};put(at,v);ch=true}}
   for(let i=0;i<g.length;i++)if(one(c[i])){const v=val(c[i]);if(first)return{i,v,why:`Every other number is already used around this square.`};put(i,v);ch=true}
   if(ch||tier<2)continue;
   for(const u of S.units){
    for(let v=1;v<=N;v++){const b=1<<v-1,s=u.c.filter(i=>c[i]&b);if(s.length<2||s.length>3)continue;
     for(const w of S.units)if(w!=u&&s.every(i=>w.c.includes(i)))for(const j of w.c)if(!s.includes(j)&&c[j]&b){c[j]&=~b;ch=true}}
    for(const i of u.c){const m=c[i],t=m&m-1;if(!one(t))continue;const p=u.c.filter(j=>c[j]==m);if(p.length==2)for(const j of u.c)if(!p.includes(j)&&c[j]&m){c[j]&=~m;ch=true}}
   }
  }
  return first?null:g.every(v=>v)?g:null;
 },
 make(n){
  const r=rng(n*5279+3),N=n<3?6:9,bw=3,bh=N/3,tier=n>14&&r()<.6?2:1;
  const lines=k=>shuffle([...Array(N/k).keys()],r).flatMap(b=>shuffle([...Array(k).keys()],r).map(x=>b*k+x));
  const R=lines(bh),K=lines(bw),D=shuffle([...Array(N).keys()],r),flip=N==9&&r()<.5;
  const sol=Array.from({length:N*N},(_,i)=>{const a=i/N|0,b=i%N,y=R[flip?b:a],x=K[flip?a:b];return D[(bw*(y%bh)+Math.floor(y/bh)+x)%N]+1});
  const want=N==6?20-n*2:n>40?26+Math.floor(r()*7):Math.max(27,47-n);
  const g=[...sol];let left=N*N;
  for(const i of shuffle([...Array(N*N).keys()],r)){
   const j=N*N-1-i;if(left<=want)break;if(!g[i])continue;const a=g[i],b=g[j];g[i]=g[j]=0;
   if(this.logic(g,N,tier))left-=i==j?1:2;else{g[i]=a;g[j]=b}
  }
  return{n,N,tier,sol,clues:g};
 }
};

// ---- Cross out. Strike numbers until every row and column adds up to its target.
const Cross={
 // marks: 0 unknown, 1 keep, 2 strike. Works out everything the totals force.
 deduce(L,marks){
  const N=L.N,k=[...marks],lines=[];for(let a=0;a<N;a++){lines.push([Array.from({length:N},(_,b)=>a*N+b),L.rows[a]]);lines.push([Array.from({length:N},(_,b)=>b*N+a),L.cols[a]])}
  for(let ch=true;ch;){ch=false;for(const[c,t]of lines){
   let and=(1<<N)-1,or=0,any=false;
   for(let m=0;m<1<<N;m++){let s=0,ok=true;for(let b=0;b<N&&ok;b++){const on=m>>b&1,q=k[c[b]];if(q&&(q==1)!=!!on)ok=false;if(on)s+=L.num[c[b]]}if(ok&&s==t){and&=m;or|=m;any=true}}
   if(!any)return null;
   for(let b=0;b<N;b++)if(!k[c[b]]){if(and>>b&1){k[c[b]]=1;ch=true}else if(!(or>>b&1)){k[c[b]]=2;ch=true}}
  }}
  return k;
 },
 make(n){
  const r=rng(n*3571+41),N=n<3?3:n<8?4:n<18?5:n<30?6:5+Math.floor(r()*3);
  for(;;){
   const keep=Array.from({length:N*N},()=>r()<.58),num=keep.map(()=>1+Math.floor(r()*9));
   if([...Array(N).keys()].some(a=>{const x=keep.filter((_,i)=>(i/N|0)==a).filter(Boolean).length,y=keep.filter((_,i)=>i%N==a).filter(Boolean).length;return!x||!y||x==N&&y==N}))continue;
   if(keep.filter(x=>!x).length<N)continue;
   const total=()=>{const rows=Array(N).fill(0),cols=Array(N).fill(0);keep.forEach((q,i)=>{if(q){rows[i/N|0]+=num[i];cols[i%N]+=num[i]}});return{n,N,num,rows,cols,keep}};
   for(let t=0;t<60;t++){const L=total(),k=this.deduce(L,Array(N*N).fill(0)),open=k.map((v,i)=>v?-1:i).filter(i=>i>=0);
    if(!open.length)return L;for(const i of open)if(r()<.4)num[i]=1+Math.floor(r()*9)}
  }
 }
};

// ---- Number crunch. Join numbers with + - x / until one of them is the target.
const Make={
 joins(a,b,ops){const o=[],x=Math.max(a,b),y=Math.min(a,b);if(ops.includes('+'))o.push([x,'+',y,x+y]);if(ops.includes('-')&&x>y)o.push([x,'-',y,x-y]);if(ops.includes('*')&&y>1)o.push([x,'*',y,x*y]);if(ops.includes('/')&&y>1&&x%y==0)o.push([x,'/',y,x/y]);return o},
 reach(l,t,depth,ops){ // shortest list of steps to t
  for(let d=1;d<=Math.min(depth,l.length-1);d++){const s=go(l,d);if(s)return s}
  return null;
  function go(l,d){for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)for(const s of Make.joins(l[i],l[j],ops)){
   if(s[3]==t)return[s];if(d>1){const m=l.filter((_,k)=>k!=i&&k!=j);m.push(s[3]);const q=go(m,d-1);if(q)return[s,...q]}}return null}
 },
 make(n){
  const r=rng(n*9343+7),k=n<3?3:n<8?4:n<16?5:6,ops=n<3?'+-':n<6?'+-*':'+-*/',steps=n<3?2:n<8?3:n<16?3+Math.floor(r()*2):4+Math.floor(r()*2),hi=n<8?60:n<16?200:999,big=[15,20,25,50,75,100];
  for(;;){
   const num=Array.from({length:k},(_,i)=>i<(n<6?0:n<16?1:1+Math.floor(r()*2))?big[Math.floor(r()*big.length)]:1+Math.floor(r()*10));
   if(new Set(num).size<k-1)continue;
   let l=[...num],plan=[];
   for(let s=0;s<Math.min(steps,k-1);s++){const i=Math.floor(r()*l.length),j=Math.floor(r()*l.length);if(i==j){s--;continue}
    const o=this.joins(l[i],l[j],ops).filter(q=>q[3]!=q[0]&&q[3]!=q[2]&&q[3]<2000);if(!o.length)break;const q=o[Math.floor(r()*o.length)];plan.push(q);l=l.filter((_,x)=>x!=i&&x!=j);l.push(q[3])}
   const t=l[l.length-1];if(plan.length<Math.min(steps,k-1)||t<10||t>hi||num.includes(t))continue;
   // every step has to matter
   const used=plan.slice(0,-1).every((q,x)=>plan.slice(x+1).some(p=>p[0]==q[3]||p[2]==q[3]));if(!used)continue;
   if(this.reach(num,t,Math.min(2,plan.length-1),ops))continue;
   return{n,num,target:t,ops,plan};
  }
 }
};

// ---- Pyramid. Every stone is the sum of the two under it.
const Pyramid={
 at:(r,i)=>r*(r+1)/2+i,
 trios(R){const o=[];for(let r=0;r<R-1;r++)for(let i=0;i<=r;i++)o.push([this.at(r,i),this.at(r+1,i),this.at(r+1,i+1)]);return o},
 // Next stone that can be worked out, or the whole pyramid.
 logic(v0,R,tier,first){
  const v=[...v0],T=this.trios(R);
  for(let ch=true;ch;){ch=false;
   for(const[a,b,c]of T){const n=(v[a]==null)+(v[b]==null)+(v[c]==null);if(n!=1)continue;const i=v[a]==null?a:v[b]==null?b:c,x=i==a?v[b]+v[c]:i==b?v[a]-v[c]:v[a]-v[b];
    if(first)return{i,v:x,why:i==a?`${v[b]} + ${v[c]} = ${x}`:`${v[a]} \u2212 ${i==b?v[c]:v[b]} = ${x}`};v[i]=x;ch=true}
   if(ch||tier<2)continue;
   for(let r=0;r<R-2&&!ch;r++)for(let i=0;i<=r&&!ch;i++){const t=this.at(r,i),l=this.at(r+2,i),m=l+1,q=l+2;
    if(v[t]!=null&&v[l]!=null&&v[q]!=null&&v[m]==null){const x=(v[t]-v[l]-v[q])/2;if(first)return{i:m,v:x,why:`The middle counts twice: (${v[t]} \u2212 ${v[l]} \u2212 ${v[q]}) \u00f7 2 = ${x}`};v[m]=x;ch=true}}
  }
  return first?null:v.every(x=>x!=null)?v:null;
 },
 make(n){
  const r=rng(n*6133+19),R=n<3?3:n<9?4:n<20?5:n<34?6:5+Math.floor(r()*2),tier=n>11&&r()<.65?2:1,top=n<9?9:n<20?12:n<34?15:20;
  const sol=Array(R*(R+1)/2);for(let i=0;i<R;i++)sol[this.at(R-1,i)]=1+Math.floor(r()*top);
  for(let y=R-2;y>=0;y--)for(let i=0;i<=y;i++)sol[this.at(y,i)]=sol[this.at(y+1,i)]+sol[this.at(y+1,i+1)];
  const v=[...sol],keep=R+(n<5?1:0);let left=v.length;
  // for the harder ones, hide the two-below middles first so the doubled-middle trick is needed
  const order=shuffle([...v.keys()],r);if(tier==2)order.sort((a,b)=>(b>=v.length-R&&b>v.length-R&&b<v.length-1)-(a>=v.length-R&&a>v.length-R&&a<v.length-1));
  for(const i of order){if(left<=keep)break;const x=v[i];v[i]=null;if(this.logic(v,R,tier))left--;else v[i]=x}
  return{n,R,tier,sol,clues:v};
 }
};
