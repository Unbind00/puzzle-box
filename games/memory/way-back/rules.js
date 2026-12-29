// Way back: a route over lily pads that never doubles back beside itself.
const Way={
 level(n){const[cols,rows]=[[3,3],[3,4],[4,4],[4,5],[5,5],[5,6],[6,6],[6,7]][Math.min(7,Math.floor((n-1)/4))];return{cols,rows,len:Math.min(17,Math.floor(cols*rows*.48),4+Math.floor(n*.35)),hop:Math.max(230,540-n*9)}},
 near(L,c){const x=c%L.cols,y=c/L.cols|0,o=[];if(x)o.push(c-1);if(x<L.cols-1)o.push(c+1);if(y)o.push(c-L.cols);if(y<L.rows-1)o.push(c+L.cols);return o},
 route(L,r){for(;;){const p=[Math.floor(r()*L.cols*L.rows)];
  while(p.length<L.len){const o=this.near(L,p[p.length-1]).filter(c=>!p.includes(c)&&this.near(L,c).filter(q=>p.includes(q)).length==1);if(!o.length)break;p.push(o[Math.floor(r()*o.length)])}
  if(p.length==L.len)return p}}
};
