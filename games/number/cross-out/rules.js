// Cross out. Strike numbers until every row and column adds up to its target.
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
