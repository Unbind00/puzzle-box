// Pyramid. Every stone is the sum of the two under it.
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
