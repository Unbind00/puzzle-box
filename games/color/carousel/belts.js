// Carousel's six belt shapes. Each is a closed loop of points (the middle of the belt), the color of its rail and the rail's
// edge, and the places trolleys can stand. one, two, three and four list the spots for levels with that many trolleys.
const Belts=(()=>{
 // corners rounded with radius r, as closely spaced points
 const round=(p,r)=>{const o=[];p.forEach((b,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],m=Math.hypot(...u),n=Math.hypot(...v),h=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/m/n)))/2;
   const t=Math.min((b[2]||r)/Math.tan(h),m/2,n/2),R=t*Math.tan(h),s=[b[0]+u[0]/m*t,b[1]+u[1]/m*t],e=[b[0]+v[0]/n*t,b[1]+v[1]/n*t],k=R/Math.sin(h),w=[u[0]/m+v[0]/n,u[1]/m+v[1]/n],q=Math.hypot(...w),C=[b[0]+w[0]/q*k,b[1]+w[1]/q*k];
   let A=Math.atan2(s[1]-C[1],s[0]-C[0]),E=Math.atan2(e[1]-C[1],e[0]-C[0]),d=E-A;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const N=Math.max(2,Math.ceil(Math.abs(d)*R/4));for(let j=0;j<=N;j++)o.push([C[0]+R*Math.cos(A+d*j/N),C[1]+R*Math.sin(A+d*j/N)])});return o};
 const SIZE=['','one','two','three','four'];
 const L={
  classic:{rail:['#d2452f','#7f2012'],p:round([[36,64],[354,64],[354,262],[36,262]],66),one:[[195,163,1.15]],four:[[143,133,.88],[247,133,.88],[143,196,.88],[247,196,.88]],two:[[143,163],[247,163]],three:[[112,163,.9],[195,163,.9],[278,163,.9]]},
  arch:{rail:['#3a8fb7','#16475f'],p:round([[36,62],[354,62],[354,280],[278,280],[238,204],[152,204],[112,280],[36,280]],38),one:[[195,132]],two:[[139,133],[251,133]],three:[[112,133,.9],[195,133,.9],[278,133,.9]]},
  dip:{rail:['#4d9b5c','#1f5a2c'],p:round([[36,62],[112,62],[152,134],[238,134],[278,62],[354,62],[354,276],[36,276]],38),one:[[195,204]],two:[[139,205],[251,205]],three:[[112,205,.9],[195,205,.9],[278,205,.9]]},
  corner:{rail:['#7d3a70','#421a39'],p:round([[36,64],[206,64],[206,142],[354,142],[354,274],[36,274]],42),one:[[132,190,1.15]],four:[[108,140,.86],[108,204,.86],[190,204,.86],[272,208,.86]],two:[[121,150,.95],[264,208,.95]],three:[[121,132,.9],[121,204,.9],[264,208,.9]]},
  hexagon:{rail:['#fff1c4','#a87f12'],p:round([[62,62],[328,62],[359,168],[328,274],[62,274],[31,168]],44),one:[[195,168,1.15]],four:[[143,136,.9],[247,136,.9],[143,201,.9],[247,201,.9]],two:[[143,168],[247,168]],three:[[115,168,.86],[195,168,.86],[275,168,.86]]},
  hat:{rail:['#f07f2a','#8a3f0a'],p:round([[36,140],[118,140],[118,62],[272,62],[272,140],[354,140],[354,272],[36,272]],38),one:[[195,185,1.15]],four:[[195,136,.88],[112,205,.88],[195,205,.88],[278,205,.88]],two:[[143,206,.95],[247,206,.95]],three:[[112,206,.9],[195,206,.9],[278,206,.9]]}
 };
 // adds the running length, so any distance along the belt can be turned into a point
 for(const b of Object.values(L)){const p=b.p.filter((q,i,a)=>{const z=a[(i+1)%a.length];return Math.hypot(q[0]-z[0],q[1]-z[1])>.01});b.p=p;b.at=[0];p.forEach((q,i)=>{const z=p[(i+1)%p.length];b.at.push(b.at[i]+Math.hypot(z[0]-q[0],z[1]-q[1]))});b.len=b.at[p.length];b.low=Math.max(...p.map(q=>q[1]));b.d='M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'}
 const point=(b,s)=>{s=(s%b.len+b.len)%b.len;let i=0,j=b.p.length;while(j-i>1){const m=i+j>>1;b.at[m]<=s?i=m:j=m}const q=b.p[i],z=b.p[(i+1)%b.p.length],k=(s-b.at[i])/(b.at[i+1]-b.at[i]);return[q[0]+(z[0]-q[0])*k,q[1]+(z[1]-q[1])*k]};
 // places along the belt where it passes closest to a spot
 const near=(b,x,y,more)=>{const N=240,d=Array.from({length:N},(_,i)=>{const q=point(b,i/N*b.len);return Math.hypot(q[0]-x,q[1]-y)}),lo=Math.min(...d);return d.map((v,i)=>v<=d[(i+N-1)%N]&&v<d[(i+1)%N]&&v<=lo+more?i/N*b.len:-1).filter(s=>s>=0)};
 // Every six levels use each shape once, in a new order, and the same shape never comes twice in a row. Four trolleys only fit
 // in some shapes, so those levels may borrow one.
 const names=Object.keys(L),order=[],plan=n=>{while(order.length<n){const o=shuffle([...names],rng(order.length*3163+9));if(!order.length)o.sort((a,b)=>(b=='classic')-(a=='classic'));if(o[0]==order[order.length-1])o.push(o.shift());order.push(...o)}return order[n-1]};
 const pick=(n,act)=>{const k=plan(n);return L[k][SIZE[act]]?k:names.filter(q=>L[q][SIZE[act]]&&q!=plan(n+1)&&(n<2||q!=plan(n-1)))[0]};
 return{all:L,point,near,pick,spots:(k,act)=>L[k][SIZE[act]]}
})();
