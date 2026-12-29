// Echo: how many tiles, how long, how fast.
const Echo={
 level(n){const pads=n<7?4:n<16?6:n<28?9:12,goal=n<7?3+Math.floor(n*.6):n<16?5+Math.floor((n-7)/3):n<28?5+Math.floor((n-16)/3):Math.min(12,6+Math.floor((n-28)/5));
  return{pads,cols:pads<9?2:3,goal,start:Math.max(2,goal-2),on:Math.max(260,540-n*8)}},
 tune(L,r){const s=[];while(s.length<L.goal){const p=Math.floor(r()*L.pads);if(p==s[s.length-1]&&(r()<.7||p==s[s.length-2]))continue;s.push(p)}return s}
};
