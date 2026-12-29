// Makes the maps in levels.js for Metro. Needs shared/kit.js and rules.js loaded first, then call Rail.level(n) for each level.
// Every map has one answer, and it can be found by reasoning. How hard it is, is counted in what-ifs: "if this line went here,
// something would get stuck, so it can't". Everything else follows straight from the rules.
const Rail={
 // how many what-ifs a map should take. It stops rising at level 250
 goal(n){const p=[[1,0],[15,0],[30,2],[50,4],[80,7],[150,10],[250,15]];let g=15;
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];g=x+(y-x)*(n-a)/(b-a);break}
  return Metro.NEWS[n]?0:Math.round(Metro.hard(n)?g*1.5:n>20&&n%10==1?g*.4:n>20&&n%10==5?g*1.2:g)},
 // how many squares of line a single what-if may take to go wrong
 far:n=>n<31?8:n<81?12:n<151?15:18,
 size(n,r){const o=n<4?['55']:n<9?['56']:n<16?['66']:n<31?['66','67']:n<51?['67','77']:n<81?['77','78']:n<151?['78','88']:['88','89'];return[...(Metro.NEWS[n]?o[0]:o[Math.floor(r()*o.length)])].map(Number)},
 // out of every 20 levels, how many have no twist, one, two, three and four
 mix:n=>n<31?[2,18]:n<51?[4,16]:n<81?[2,12,6]:n<151?[1,8,9,2]:n<251?[1,4,8,7]:[1,3,7,7,2],
 // which twists a level has. Each arrives alone, and is favored for the 15 levels after that
 twists(n,r){
  const from={parks:16,river:31,stops:51,cross:81},t={};if(Metro.NEWS[n]){for(const k in from)if(from[k]==n)t[k]=1;return t}
  const fresh=k=>n-from[k]<15?0:1,open=shuffle(Object.keys(from).filter(k=>n>from[k]),r).sort((a,b)=>fresh(a)-fresh(b));if(!open.length)return t;
  const block=(n-1)/20|0,deck=shuffle(this.mix(n).flatMap((c,k)=>Array(c).fill(k)),rng(block*977+this.mix(n)[1]*31+5));
  open.slice(0,deck[(n-1)%20]).forEach(k=>t[k]=1);return t},
 // a river runs from one side of the map to the other, with a bend or two and two or three bridges
 river(w,h,r){
  const flip=r()<.5,W=flip?h:w,H=flip?w:h;let x=2+Math.floor(r()*(W-3)),s=flip?'0'+x:x+'0',seg=[];
  for(let y=0;y<H;y++){seg.push(flip?'R':'D');if(y&&y<H-2&&r()<.3){const d=r()<.5?-1:1;if(x+d>1&&x+d<W-1){x+=d;seg.push(flip?(d<0?'U':'D'):(d<0?'L':'R'))}}}
  shuffle([...seg.keys()],r).slice(0,W*H>49?3:2).forEach(i=>seg[i]=seg[i].toLowerCase());return s+seg.join('')},
 // The map as dots and links. A crossing is two dots, one for each direction, that never meet
 graph(L){
  const{w,h}=L,id={},at=[],E=[];for(let c=0;c<w*h;c++){if(L.parks.has(c))continue;for(const d of L.cross.has(c)?['h','v']:['']){id[c+d]=at.length;at.push(c)}}
  const adj=at.map(()=>[]),add=(a,b,d)=>{if(L.parks.has(a)||L.parks.has(b)||L.walls.has(a+'-'+b))return;const x=id[L.cross.has(a)?a+d:a],y=id[L.cross.has(b)?b+d:b];adj[x].push([y,E.length]);adj[y].push([x,E.length]);E.push([x,y])};
  for(let c=0;c<w*h;c++){if(c%w<w-1)add(c,c+1,'h');if(c+w<w*h)add(c,c+w,'v')}
  return{at,adj,E,id}},
 // Fills the map with lines. Every square begins as its own line; lines then steal end squares from each other
 fill(L,G,want,r){
  const X=i=>L.cross.has(G.at[i]);if(G.adj.some(a=>a.length<2))return null;
  let lines=G.at.map((_,i)=>[i]),left=lines.length;const own=lines.map((_,i)=>i);
  for(let k=0;k<30000;k++){
   const a=Math.floor(r()*lines.length),A=lines[a];if(!A.length)continue;
   const back=r()<.5,e=back?A[A.length-1]:A[0],o=G.adj[e],c=o[Math.floor(r()*o.length)][0],b=own[c],B=lines[b];
   if(a==b||(B[0]!=c&&B[B.length-1]!=c))continue;if(B.length>A.length+1&&r()<.55)continue;
   if(G.adj[c].some(([x])=>x!=e&&own[x]==a))continue; // no line runs alongside itself
   if(B[0]==c)B.shift();else B.pop();if(!B.length)left--;
   own[c]=a;if(back)A.push(c);else A.unshift(c);
   if(left<=want&&left>=want-1&&k>400&&lines.every(l=>!l.length||l.length>3&&!X(l[0])&&!X(l[l.length-1])&&new Set(l.map(i=>G.at[i])).size==l.length))return shuffle(lines.filter(l=>l.length),r)}
  return null},
 deal(n,t,r){
  const[w,h]=this.size(n,r),L={w,h,parks:new Set(),walls:new Set(),cross:new Set(),river:[],stops:[]};let rv='';
  if(t.river){rv=this.river(w,h,r);L.walls=Metro.read(w+''+h+'|00|'+'|'+rv).walls}
  const some=(m,f)=>{const s=new Set();for(let i=0;i<200&&s.size<m;i++){const c=Math.floor(r()*w*h);if(f(c))s.add(c)}return s};
  if(t.parks)L.parks=some(2+Math.floor(r()*(w-3)),()=>true);
  if(t.cross)L.cross=some(1+Math.floor(r()*(w-5)),c=>c%w&&c%w<w-1&&c>=w&&c<w*h-w&&!L.parks.has(c));
  const G=this.graph(L),ls=this.fill(L,G,Math.round((w+h)/2)-(t.stops?1:0)-(r()<.35?1:0),r);if(!ls)return null;L.lines=ls.map(l=>l.map(i=>G.at[i]));
  if(t.stops)L.stops=shuffle(L.lines.map((l,k)=>[l[1+Math.floor(r()*(l.length-2))],k]),r).slice(0,2+Math.floor(r()*2)).filter(([c])=>!L.cross.has(c));
  if(t.stops&&!L.stops.length)return null;
  L.rv=rv;L.G=G;return L},
 // Works through a map: draws and rules out links until nothing more follows. Returns false when something is stuck
 solver(L){
  const G=L.G||this.graph(L),N=G.at.length,col=new Int8Array(N).fill(-1),need=new Int8Array(N).fill(2),p=new Int16Array(N),find=a=>{while(p[a]!=a)a=p[a]=p[p[a]];return a};
  L.lines.forEach((l,k)=>{for(const c of[l[0],l[l.length-1]]){col[G.id[c]]=k;need[G.id[c]]=1}});for(const[c,k]of L.stops)col[G.id[c]]=k;
  const prop=e=>{for(;;){
   for(let i=0;i<N;i++)p[i]=i;const cc=Int8Array.from(col);let ch=false;
   for(let i=0;i<e.length;i++)if(e[i]==1){const a=find(G.E[i][0]),b=find(G.E[i][1]);if(a==b||cc[a]>=0&&cc[b]>=0&&cc[a]!=cc[b])return false;p[a]=b;if(cc[b]<0)cc[b]=cc[a]}
   for(let i=0;i<e.length;i++)if(e[i]<0){const a=find(G.E[i][0]),b=find(G.E[i][1]);if(a==b||cc[a]>=0&&cc[b]>=0&&cc[a]!=cc[b]){e[i]=0;ch=true}}
   for(let c=0;c<N;c++){let on=0,un=0;for(const[,i]of G.adj[c]){if(e[i]==1)on++;else if(e[i]<0)un++}
    if(on>need[c]||on+un<need[c])return false;if(un&&(on==need[c]||on+un==need[c])){const v=on==need[c]?0:1;for(const[,i]of G.adj[c])if(e[i]<0)e[i]=v;ch=true}}
   if(!ch)return true}};
  const drawn=e=>{let k=0;for(const x of e)if(x==1)k++;return k};
  // what-ifs needed, and the most squares any of them runs before it goes wrong, or null when reasoning isn't enough.
  // careful always takes the shortest what-if there is, as a person would
  const grade=(careful,most=99)=>{const e=new Int8Array(G.E.length).fill(-1);if(!prop(e))return null;let ifs=0,far=0;
   while(e.includes(-1)){let best=null;const base=drawn(e);
    for(let i=0;i<e.length&&(careful||!best);i++)if(e[i]<0)for(const v of[1,0]){const f=e.slice();f[i]=v;if(!prop(f)){const d=drawn(f)-base;if(!best||d<best[2])best=[i,1-v,d]}}
    if(!best||++ifs>most)return null;e[best[0]]=best[1];if(!prop(e))return null;far=Math.max(far,best[2])}
   return{ifs,far}};
  return{grade}},
 write(L){const b=c=>c.toString(36).padStart(2,'0'),D={[-L.w]:'U',[L.w]:'D',[-1]:'L',1:'R'};
  return[L.w+''+L.h,L.lines.map(l=>b(l[0])+l.slice(1).map((c,i)=>D[c-l[i]]).join('')).join(),[...L.parks].map(b).join(''),L.rv,L.stops.map(([c,k])=>k.toString(36)+L.lines[k].indexOf(c).toString(36)).join('')].join('|').replace(/\|+$/,'')},
 // ms is how long to keep looking for a closer match
 level(n,ms=2500){
  const r=rng(n*8123+29),t=this.twists(n,r),goal=this.goal(n),t0=Date.now();let best=null;
  while(!best||best.e>0&&Date.now()-t0<ms){
   if(Date.now()-t0>25000)throw Error('nothing found');
   const L=this.deal(n,t,r);if(!L)continue;const S=this.solver(L),q=S.grade(false,goal*2+6);if(!q||Math.abs(q.ifs-goal)>goal*.6+1)continue;
   const g=q.ifs?S.grade(true):q;if(!g)continue;const e=Math.abs(g.ifs-goal)+Math.max(0,g.far-this.far(n))*2;if(!best||e<best.e)best={e,L,g}}
  return{text:this.write(best.L),ifs:best.g.ifs,far:best.g.far,goal,twists:Object.keys(t).join('+'),pairs:best.L.lines.length}}
};
