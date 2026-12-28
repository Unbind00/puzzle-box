// Light beams: lamps shine across the board, mirrors turn the light, and each gem needs light of its own color.
// kind of square: 0 empty, 1 mirror, 2 wall, 3 lamp, 4 gem. A mirror is 1 for / and 0 for \. Directions: up, right, down, left.
const Beams={
 step:[[0,-1],[1,0],[0,1],[-1,0]],
 turn:(d,m)=>(m?[1,0,3,2]:[3,2,1,0])[d],
 next(L,c,d){const x=c%L.w+this.step[d][0],y=(c/L.w|0)+this.step[d][1];return x<0||y<0||x>=L.w||y>=L.h?-1:y*L.w+x},
 // follows every lamp's light. Each path lists its squares and ends with why it stopped
 trace(L,m){const lit={};const paths=L.lamps.map(l=>{const p=[l.c];let c=l.c,d=l.d,end='edge';for(let k=0;k<L.w*L.h*4;k++){const q=this.next(L,c,d);if(q<0)break;const t=L.kind[q];if(t==2||t==3){end='wall';p.d=d;break}p.push(q);c=q;if(t==4){end='gem';if(L.gem[q]==l.col)lit[q]=true;break}if(t==1)d=this.turn(d,m[q])}return{col:l.col,p,end,d}});return{paths,lit}},
 make(n){
  const r=rng(n*6421+13),R=k=>Math.floor(r()*k);
  const[w,h,B,T]=n<3?[5,5,1,2]:n<7?[5,5,2,2]:n<13?[5,6,2,3]:n<21?[6,7,3,3]:n<33?[6,8,3+R(2),3]:[7,8+R(2),4+R(2),3+R(2)];
  const share=n<13?0:n<25?1:2,extra=Math.min(6,Math.floor(n/5)),walls=Math.min(6,Math.floor(n/7)),tint=shuffle([0,1,2,3,5,7],r);
  for(;;){
   const L={n,w,h,kind:Array(w*h).fill(0),gem:{},lamps:[]};let sol={},used=Array(w*h).fill(0),shared=0,ok=true;
   for(let b=0;b<B&&ok;b++){ok=false;
    for(let t=0;t<120&&!ok;t++){
     const k=[...L.kind],u=[...used],s={...sol},l={c:R(w*h),d:R(4),col:tint[b]};if(k[l.c]||u[l.c])continue;k[l.c]=3;let c=l.c,d=l.d,turns=0,gap=0,sh=0;
     for(let z=0;z<60;z++){const q=this.next(L,c,d);if(q<0)break;if(k[q]>1)break;c=q;gap++;
      if(k[q]==1){if(L.kind[q]==1)sh++;d=this.turn(d,s[q]);u[q]++;gap=0;continue}
      if(!u[q]){
       if(turns>=T&&gap>0&&r()<.5){k[q]=4;L.gem[q]=l.col;L.kind=k;used=u;sol=s;L.lamps.push(l);shared+=sh;ok=true;break}
       if(turns<T+1&&r()<.45){const m=R(2);if(this.next(L,q,this.turn(d,m))>=0){k[q]=1;s[q]=m;u[q]++;d=this.turn(d,m);turns++;gap=0;continue}}}
      u[q]++}
    }}
   if(!ok||shared<share)continue;
   const need=Object.keys(sol).map(Number),free=shuffle([...used.keys()].filter(c=>!used[c]&&!L.kind[c]),r);if(free.length<extra+walls)continue;
   free.slice(0,extra).forEach(c=>{L.kind[c]=1;sol[c]=R(2)});free.slice(extra,extra+walls).forEach(c=>L.kind[c]=2);
   if(Object.keys(this.trace(L,sol).lit).length<B)continue;
   L.sol=sol;L.need=need;
   for(let t=0;t<60;t++){const m={};for(const c in sol)m[c]=R(2);if(Object.keys(this.trace(L,m).lit).length==0&&need.filter(c=>m[c]!=sol[c]).length>=Math.ceil(need.length*.45)){L.start=m;return L}}
  }
 }
};
