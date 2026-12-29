// Sudoku. Clues are only taken away while plain logic can still finish the grid, so nobody has to guess.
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
