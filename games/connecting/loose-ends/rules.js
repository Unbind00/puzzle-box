// Loose ends rules. A board is {w, h, m, start, links, one, col, wrap}. Pieces are numbered from the top left, row by row.
// m      the answer: which ways each piece points. Up 1, right 2, down 4, left 8, added together
// start  how many quarter turns each piece begins away from the answer
// links  pairs of pieces that turn together
// one    everything has to be joined into a single rope
// col    0 or 1 for an end that is dyed, -1 for the rest. The two dyes can't be on the same rope
// wrap   ropes can leave one side and come back in on the opposite side
const Loose={
 turn(m,r){r=(r%4+4)%4;return(m<<r|m>>4-r)&15},
 opp:{1:4,2:8,4:1,8:2},
 // the piece next to c in direction d, or -1 off the board
 next(L,c,d){let x=c%L.w+(d==2)-(d==8),y=(c/L.w|0)+(d==4)-(d==1);if(L.wrap){x=(x+L.w)%L.w;y=(y+L.h)%L.h}else if(x<0||y<0||x>=L.w||y>=L.h)return-1;return y*L.w+x},
 // ends that don't meet another end
 loose(L,rot){let c=0;L.m.forEach((m,i)=>{const a=this.turn(m,rot[i]);for(const d of[1,2,4,8])if(a&d){const j=this.next(L,i,d);if(j<0||!(this.turn(L.m[j],rot[j])&this.opp[d]))c++}});return c},
 // the separate ropes, as lists of pieces that are joined up right now
 ropes(L,rot){const at=L.m.map((m,i)=>this.turn(m,rot[i])),seen=at.map(()=>0),out=[];
  at.forEach((_,s)=>{if(seen[s])return;const q=[s],rope=[];seen[s]=1;while(q.length){const i=q.pop();rope.push(i);for(const d of[1,2,4,8])if(at[i]&d){const j=this.next(L,i,d);if(j>=0&&!seen[j]&&at[j]&this.opp[d]){seen[j]=1;q.push(j)}}}out.push(rope)});return out},
 dyes:(L,rope)=>new Set(rope.map(i=>L.col[i]).filter(c=>c>=0)),
 done(L,rot){if(this.loose(L,rot))return false;const R=this.ropes(L,rot);return!(L.one&&R.length>1)&&!R.some(r=>this.dyes(L,r).size>1)},
 // the pieces that turn when i is tapped
 group(L,i){const p=L.links.find(p=>p.includes(i));return p||[i]},
 // Boards are ready made, in levels.js, and tune.js is the tool that makes them. Parts are split by |: width and height, the
 // answer (one hex digit for each piece), the links (two pieces each), the dyed ends (piece, then a or b), then o for one
 // rope and w for open edges. Pieces are two digits in base 36.
 read(t){const[size,ms,ln='',dy='',f='']=t.split('|'),n=s=>parseInt(s,36),L={w:+size[0],h:+size[1],m:[...ms].map(c=>parseInt(c,16)),links:(ln.match(/.{4}/g)||[]).map(s=>[n(s.slice(0,2)),n(s.slice(2))]),one:f.includes('o'),wrap:f.includes('w')};
  L.col=L.m.map(()=>-1);for(const s of dy.match(/.{3}/g)||[])L.col[n(s.slice(0,2))]=s[2]=='b'?1:0;return L},
 // Past the last board, the later half comes round again, flipped over and begun from other turns.
 make(n){
  const N=LOOSES.length,half=N>>1,k=n<=N?n:N-half+1+(n-N-1)%half;let L=this.read(LOOSES[k-1]);
  if(k!=n){const t=1+((n-N-1)/half|0)%3,fx=t&1,fy=t>>1,{w,h}=L,f=c=>(fy?h-1-(c/w|0):c/w|0)*w+(fx?w-1-c%w:c%w),m=[],col=[];
   L.m.forEach((b,c)=>{if(fx)b=b&5|(b&2)<<2|(b&8)>>2;if(fy)b=b&10|(b&1)<<2|(b&4)>>2;m[f(c)]=b;col[f(c)]=L.col[c]});L={...L,m,col,links:L.links.map(p=>p.map(f))}}
  const r=rng(n*7919+17);let start;
  do{start=L.m.map(()=>Math.floor(r()*4));for(const[a,b]of L.links)start[b]=start[a]=1+Math.floor(r()*3)}while(this.loose(L,start)<Math.min(8,L.w*L.h/2));
  return{...L,n,start,text:n+':'+LOOSES[k-1]}},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Linked pieces',text:'Two pieces with the same mark turn together.',on:L=>L.links.length>0},
  31:{name:'One rope',text:'Join everything into a single rope, with none left separate.',on:L=>L.one},
  51:{name:'Two dyes',text:'Different colors can\u2019t be on the same rope.',on:L=>L.col.some(c=>c>=0)},
  81:{name:'Open edges',text:'A rope can leave one side and come back in on the opposite side.',on:L=>L.wrap}}
};
