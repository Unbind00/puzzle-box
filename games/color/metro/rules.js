// Metro rules. A map is {w, h, lines, parks, river, walls, stops, cross}. Squares are numbered from the top left, row by row.
// lines  the answer: for each line, its squares from station to station
// parks  squares no line can enter
// river  pieces of water along the grid, as [x, y, x2, y2, bridge]. walls holds the pairs of squares it keeps apart
// stops  [square, line] for squares that one line has to pass through
// cross  squares where one line goes straight over another. Both are needed
const Metro={
 // may a line that is at the end of l go on to square c? Other lines are not looked at
 can(L,l,c){
  const a=l[l.length-1],d=c-a,w=L.w;if(!(Math.abs(d)==w||Math.abs(d)==1&&(a/w|0)==(c/w|0)))return false;
  if(L.parks.has(c)||L.walls.has(Math.min(a,c)+'-'+Math.max(a,c)))return false;
  return!(L.cross.has(a)&&l.length>1&&a-l[l.length-2]!=d)},
 // does line l go up and down, rather than across, at place j?
 down:(l,j)=>Math.abs(j?l[j]-l[j-1]:l[1]-l[0])>1,
 squares:L=>L.w*L.h-L.parks.size+L.cross.size,
 // Maps are ready made, in levels.js, and tune.js is the tool that makes them. Parts are split by |: width and height, then
 // the lines (first square, then moves), the parks, the river (first corner, then moves, small letters for bridges) and the
 // stops (line, then how far along it). Numbers are in base 36.
 read(t){
  const[size,ls,pk='',rv='',st='']=t.split('|'),w=+size[0],h=+size[1],D={U:-w,D:w,L:-1,R:1},cells=s=>s.match(/../g)||[],seen=new Set(),cross=new Set(),walls=new Set(),river=[],parks=new Set(cells(pk).map(c=>parseInt(c,36)));
  const lines=ls.split(',').map(s=>{let c=parseInt(s.slice(0,2),36);const l=[c];for(const m of s.slice(2))l.push(c+=D[m]);return l});
  lines.flat().forEach(c=>seen.has(c)?cross.add(c):seen.add(c));
  if(rv){let x=+rv[0],y=+rv[1];for(const m of rv.slice(2)){const M=m.toUpperCase(),X=x+(M=='R')-(M=='L'),Y=y+(M=='D')-(M=='U'),x0=Math.min(x,X),y0=Math.min(y,Y),b=y0*w+x0,a=x==X?b-1:b-w,open=m!=M&&!parks.has(a)&&!parks.has(b);
   river.push([x,y,X,Y,open]);if(!open)walls.add(a+'-'+b);x=X;y=Y}} // a bridge into a park would be no use, so it is left as water
  return{w,h,lines,cross,walls,river,parks,stops:cells(st).map(s=>{const k=parseInt(s[0],36);return[lines[k][parseInt(s[1],36)],k]})}},
 // Past the last map, the later half comes round again, mirrored and with other letters.
 make(n){
  const N=METROS.length,half=N>>1,m=n<=N?n:N-half+1+(n-N-1)%half,L=this.read(METROS[m-1]);L.n=n;L.text=n+':'+METROS[m-1];if(m==n)return L;
  const turn=1+((n-N-1)/half|0)%3,{w,h}=L,fx=turn&1,fy=turn>>1,f=c=>(fy?h-1-(c/w|0):c/w|0)*w+(fx?w-1-c%w:c%w),to=shuffle(L.lines.map((_,k)=>k),rng(n*8123+29)),set=s=>new Set([...s].map(f)),lines=[];
  L.lines.forEach((l,k)=>lines[to[k]]=l.map(f));
  return{...L,lines,parks:set(L.parks),cross:set(L.cross),stops:L.stops.map(([c,k])=>[f(c),to[k]]),river:L.river.map(([x,y,X,Y,b])=>[fx?w-x:x,fy?h-y:y,fx?w-X:X,fy?h-Y:Y,b]),
   walls:new Set([...L.walls].map(s=>{const[a,b]=s.split('-').map(c=>f(+c));return Math.min(a,b)+'-'+Math.max(a,b)}))}},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Parks',text:'Lines can\u2019t go through them. Go around.',on:L=>L.parks.size>0},
  31:{name:'River',text:'Lines can only cross it at a bridge.',on:L=>L.river.length>0},
  51:{name:'Stops',text:'A square stop has to be on the line with its letter.',on:L=>L.stops.length>0},
  81:{name:'Crossings',text:'One line goes straight over another. Both are needed.',on:L=>L.cross.size>0}}
};
