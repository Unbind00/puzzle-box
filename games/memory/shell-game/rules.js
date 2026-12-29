// Shell game: where the cups stand, and how they get shuffled. A move is a list of loops, and each cup in a loop goes to the next place.
const Shells={
 spots:{3:[[60,150],[180,150],[300,150]],4:[[105,90],[255,90],[105,250],[255,250]],5:[[60,90],[180,90],[300,90],[120,250],[240,250]],6:[[60,90],[180,90],[300,90],[60,250],[180,250],[300,250]]},
 level(n){return{cups:n<6?3:n<14?4:n<26?5:6,moves:Math.min(17,3+Math.floor(n*.35)),balls:n>17&&n%2==0?2:1,time:Math.max(200,620-n*12),double:n>9,loop:n>15}},
 deal(L,round,r){const N=L.cups,balls=shuffle([...Array(N).keys()],r).slice(0,L.balls),moves=[];let last='';
  while(moves.length<L.moves+round-1){const p=shuffle([...Array(N).keys()],r),q=r(),m=L.loop&&q<.2?[p.slice(0,3)]:L.double&&N>3&&q<.45?[p.slice(0,2),p.slice(2,4)]:[p.slice(0,2)],k=JSON.stringify(m.map(c=>[...c].sort()).sort());
   if(k==last||(!moves.length&&!m.flat().some(s=>balls.includes(s))))continue;last=k;moves.push(m)}
  return{balls,moves}}
};
