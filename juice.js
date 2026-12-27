// Juice bar rules: glasses hold four measures, listed bottom to top.
const Juice={
 make(n){
  const r=rng(n*4391+11),C=n>34?8+Math.floor(r()*5):Math.min(12,3+Math.floor((n-1)/3));
  const cols=shuffle([...Array(12).keys()],r).slice(0,C);
  for(;;){
   const all=shuffle(cols.flatMap(c=>[c,c,c,c]),r),g=[];
   for(let i=0;i<C;i++)g.push(all.slice(i*4,i*4+4));
   if(g.some(x=>x.every(c=>c==x[0])))continue;
   g.push([],[]);if(this.solve(g))return g;
  }
 },
 run(a){let k=0;while(k<a.length&&a[a.length-1-k]==a[a.length-1])k++;return k},
 can(g,i,j){const a=g[i],b=g[j];return i!=j&&a.length&&b.length<4&&(!b.length||b[b.length-1]==a[a.length-1])},
 pour(g,i,j){const t=g.map(x=>[...x]);let k=Math.min(this.run(t[i]),4-t[j].length);while(k--)t[j].push(t[i].pop());return t},
 full:a=>a.length==4&&a.every(c=>c==a[0]),
 done(g){return g.every(a=>!a.length||this.full(a))},
 solve(g0){
  const seen=new Set();let nodes=0;
  const go=g=>{
   if(this.done(g))return[];
   const k=g.map(a=>a.join()).sort().join('|');if(seen.has(k)||++nodes>9000)return null;seen.add(k);
   const m=[];let empty=g.findIndex(a=>!a.length);
   g.forEach((a,i)=>{if(!a.length||this.full(a))return;const u=this.run(a),one=u==a.length;
    g.forEach((b,j)=>{if(!this.can(g,i,j))return;if(!b.length&&(one||j!=empty))return;
     const room=4-b.length;m.push([i,j,(b.length?10:0)+(one?6:0)+(room>=u?3:-4)+(b.length&&this.run(b)==b.length?4:0)])})});
   m.sort((x,y)=>y[2]-x[2]);
   for(const[i,j]of m){const s=go(this.pour(g,i,j));if(s)return[[i,j],...s];if(nodes>9000)return null}
   return null};
  return go(g0);
 }
};
