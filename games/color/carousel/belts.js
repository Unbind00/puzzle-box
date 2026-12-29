// Carousel's belt layouts. Each is a closed loop of points (the middle of the belt) and the places trolleys can stand.
// one, two, three and four list the trolley spots for levels with that many. A layout is only used where it has a list.
const Belts=(()=>{
 // corners rounded with radius r, as closely spaced points
 const round=(p,r)=>{const o=[];p.forEach((b,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],m=Math.hypot(...u),n=Math.hypot(...v),h=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/m/n)))/2;
   const t=Math.min((b[2]||r)/Math.tan(h),m/2,n/2),R=t*Math.tan(h),s=[b[0]+u[0]/m*t,b[1]+u[1]/m*t],e=[b[0]+v[0]/n*t,b[1]+v[1]/n*t],k=R/Math.sin(h),w=[u[0]/m+v[0]/n,u[1]/m+v[1]/n],q=Math.hypot(...w),C=[b[0]+w[0]/q*k,b[1]+w[1]/q*k];
   let A=Math.atan2(s[1]-C[1],s[0]-C[0]),E=Math.atan2(e[1]-C[1],e[0]-C[0]),d=E-A;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const N=Math.max(2,Math.ceil(Math.abs(d)*R/4));for(let j=0;j<=N;j++)o.push([C[0]+R*Math.cos(A+d*j/N),C[1]+R*Math.sin(A+d*j/N)])});return o};
 const curve=(f,N=240)=>Array.from({length:N},(_,i)=>f(i/N*2*Math.PI)),SIZE=['','one','two','three','four'],flip=b=>{const o={...b,p:b.p.map(([x,y])=>[390-x,y]).reverse()};for(const w of SIZE)if(b[w])o[w]=b[w].map(([x,y,k])=>[390-x,y,k]);return o};
 const L={
  classic:{p:round([[36,64],[354,64],[354,262],[36,262]],66),one:[[195,163,1.15]],four:[[143,133,.88],[247,133,.88],[143,196,.88],[247,196,.88]],two:[[143,163],[247,163]],three:[[112,163,.9],[195,163,.9],[278,163,.9]]},
  arch:{p:round([[36,62],[354,62],[354,280],[278,280],[238,204],[152,204],[112,280],[36,280]],38),one:[[195,132]],two:[[139,133],[251,133]],three:[[112,133,.9],[195,133,.9],[278,133,.9]]},
  dip:{p:round([[36,62],[112,62],[152,134],[238,134],[278,62],[354,62],[354,276],[36,276]],38),one:[[195,204]],two:[[139,205],[251,205]],three:[[112,205,.9],[195,205,.9],[278,205,.9]]},
  corner:{p:round([[36,64],[206,64],[206,142],[354,142],[354,274],[36,274]],42),one:[[132,190,1.15]],four:[[108,140,.86],[108,204,.86],[190,204,.86],[272,208,.86]],two:[[121,150,.95],[264,208,.95]],three:[[121,132,.9],[121,204,.9],[264,208,.9]]},
  step:{p:round([[36,64],[232,64],[232,130],[354,130],[354,276],[158,276],[158,210],[36,210]],36),one:[[150,138]],two:[[130,137],[260,203]],three:[[130,137,.9],[260,203,.9],[322,62,.9]]},
  cloud:{p:curve(t=>{const k=1+.03*Math.cos(6*t);return[195+155*k*Math.cos(t),170+106*k*Math.sin(t)]}),one:[[195,170,1.15]],four:[[156,140,.82],[234,140,.82],[156,200,.82],[234,200,.82]],two:[[145,170],[245,170]]},
  hexagon:{p:round([[62,62],[328,62],[359,168],[328,274],[62,274],[31,168]],44),one:[[195,168,1.15]],four:[[143,136,.9],[247,136,.9],[143,201,.9],[247,201,.9]],two:[[143,168],[247,168]],three:[[115,168,.86],[195,168,.86],[275,168,.86]]},
  flag:{p:round([[36,96],[120,60],[270,104],[354,70],[354,248],[270,284],[120,240],[36,274]],44),one:[[219,177,1.1]],two:[[143,163],[247,180]],three:[[112,163,.9],[195,170,.9],[278,180,.9]]},
  hat:{p:round([[36,140],[118,140],[118,62],[272,62],[272,140],[354,140],[354,272],[36,272]],38),one:[[195,185,1.15]],four:[[195,136,.88],[112,205,.88],[195,205,.88],[278,205,.88]],two:[[143,206,.95],[247,206,.95]],three:[[112,206,.9],[195,206,.9],[278,206,.9]]},
  peanut:{p:round([[36,62],[126,62],[172,122],[218,122],[264,62],[354,62],[354,278],[264,278],[218,218],[172,218],[126,278],[36,278]],42),two:[[108,170,.86],[282,170,.86]]},
  horseshoe:{p:round([[36,62],[108,62],[108,208],[282,208],[282,62],[354,62],[354,280],[36,280]],36),one:[[195,100,1.1]],two:[[195,65],[195,137]]},
  hill:{p:round([[130,62],[260,62],[380,284],[10,284]],48),one:[[195,190,1.15]],four:[[158,170,.74],[232,170,.74],[148,223,.74],[242,223,.74]],two:[[148,216],[242,216]]},
  eight:{p:curve(t=>[195+167.3*Math.cos(t)-8.3*Math.cos(3*t),174+115.4*Math.sin(2*t)-10.5*Math.sin(4*t)+6.8*Math.sin(6*t)],360),two:[[105.5,174,.75],[284.5,174,.75]],cross:true},
  slant:{p:round([[80,62],[372,62],[310,276],[18,276]],46),one:[[195,170,1.15]],four:[[152,136,.9],[240,136,.9],[150,203,.9],[238,203,.9]],two:[[143,170],[247,170]]},
  heart:{p:round([[30,128],[56,58],[152,58],[195,96],[238,58],[334,58],[360,128],[336,206],[195,310],[54,206]],48),one:[[195,172,1.15]],four:[[114,134,.84],[276,134,.84],[195,150,.84],[195,211,.84]],two:[[140,156],[250,156]]}
 };
 L.corner2=flip(L.corner);L.step2=flip(L.step);L.flag2=flip(L.flag);L.slant2=flip(L.slant);
 // where a belt crosses itself, one strand goes over the other on a bridge
 const meet=b=>{const p=b.p,N=p.length;for(let i=0;i<N;i++)for(let j=i+2;j<N;j++){const[a,c,e,g]=[p[i],p[(i+1)%N],p[j],p[(j+1)%N]],D=(c[0]-a[0])*(g[1]-e[1])-(c[1]-a[1])*(g[0]-e[0]);if(!D||(j+1)%N==i)continue;const t=((e[0]-a[0])*(g[1]-e[1])-(e[1]-a[1])*(g[0]-e[0]))/D,u=((e[0]-a[0])*(c[1]-a[1])-(e[1]-a[1])*(c[0]-a[0]))/D;if(t>=0&&t<1&&u>=0&&u<1)return[b.at[i]+t*Math.hypot(c[0]-a[0],c[1]-a[1]),b.at[j]+u*Math.hypot(g[0]-e[0],g[1]-e[1])]}};
 // adds the running length, so any distance along the belt can be turned into a point
 for(const b of Object.values(L)){const p=b.p.filter((q,i,a)=>{const z=a[(i+1)%a.length];return Math.hypot(q[0]-z[0],q[1]-z[1])>.01});b.p=p;b.at=[0];p.forEach((q,i)=>{const z=p[(i+1)%p.length];b.at.push(b.at[i]+Math.hypot(z[0]-q[0],z[1]-q[1]))});b.len=b.at[p.length];b.low=Math.max(...p.map(q=>q[1]));b.d='M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';if(b.cross)b.meet=meet(b)}
 const point=(b,s)=>{s=(s%b.len+b.len)%b.len;let i=0,j=b.p.length;while(j-i>1){const m=i+j>>1;b.at[m]<=s?i=m:j=m}const q=b.p[i],z=b.p[(i+1)%b.p.length],k=(s-b.at[i])/(b.at[i+1]-b.at[i]);return[q[0]+(z[0]-q[0])*k,q[1]+(z[1]-q[1])*k]};
 // places along the belt where it passes closest to a spot
 const near=(b,x,y,more)=>{const N=240,d=Array.from({length:N},(_,i)=>{const q=point(b,i/N*b.len);return Math.hypot(q[0]-x,q[1]-y)}),lo=Math.min(...d);return d.map((v,i)=>v<=d[(i+N-1)%N]&&v<d[(i+1)%N]&&v<=lo+more?i/N*b.len:-1).filter(s=>s>=0)};
 const names=Object.keys(L),order=[];
 // each level gets a layout that none of the levels just before it used
 const pick=n=>{while(order.length<n){const m=order.length+1,can=names.filter(k=>L[k][SIZE[Carousel.carts(m)]]),last=k=>order.lastIndexOf(k),r=rng(m*3163+9);if(m==1){order.push('classic');continue}
  const kin=k=>k.replace('2',''),rest=can.filter(k=>!order.slice(-6).map(kin).includes(kin(k))).sort((a,b)=>last(a)-last(b)||names.indexOf(a)-names.indexOf(b));order.push(rest[Math.floor(r()*Math.min(5,rest.length))])}return order[n-1]};
 return{all:L,point,near,pick,spots:n=>L[pick(n)][SIZE[Carousel.carts(n)]]}
})();
