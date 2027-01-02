// Frog trail: a path over lily pads that never runs beside itself, what happens to the pads, and what moves around the pond while the frog hops. How much there
// is to follow is set by aim, and the rest comes from that. The path itself is made fresh every time.
const Way={
 // the level each twist first shows up on
 FROM:{duck:11,slant:26,fish:51,cross:76,sink:101,trail:131},
 MOST:10, // hops
 SIZES:[[3,3],[3,4],[4,4],[4,5],[5,5],[5,6],[6,6]],
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 easy:n=>n>30&&n%10==1,
 hearts:n=>n<6?0:3,
 line(p,n){for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(n-a)/(b-a)}return p[p.length-1][1]},
 // how much there is to follow on level n, where 1 is one stretch in a straight line. See load
 aim(n){return this.line([[1,2.5],[10,4.5],[20,5.7],[40,7],[70,8.1],[100,9],[160,10.3],[250,11.6]],n)+(n>6&&this.NEWS[n]||this.easy(n)?-1.3:this.hard(n)?.9:n>20&&n%10==5?.35:0)},
 // how long a hop takes, in milliseconds
 pace:n=>Math.round(Math.max(340,540-n*1.7)),
 // Every turn starts a new stretch to remember, and going straight on adds little. All the twists and a faster frog add to it
 load:(L,runs,hops)=>(runs+.35*(hops-runs)+L.slants*.5+L.cross*.6+L.sinks*.5)*(1+.1*L.ducks)*(L.trail?1.12:1)*(1+.03*L.fish)*(1+.15*(540-L.hop)/200),
 guess(L){return this.load(L,.5*L.hops+.7+.25*L.slants,L.hops)}, // what it comes to for a path with the usual number of turns
 // The mixes of twists level n can have. A new one comes alone
 mixes(n){
  const F=this.FROM,out=[],alone=n>6&&this.NEWS[n],ducks=n<F.duck?[0]:n<81?[0,1]:n<181?[0,1,2]:[0,1,2,3],slants=n<F.slant?[0]:n<61?[0,1,2]:[0,1,2,3],fish=n<F.fish?[0]:n<121?[0,2,3]:[0,3,5];
  if(alone)return[{ducks:+(n==F.duck),slants:+(n==F.slant)*2,fish:+(n==F.fish)*3,cross:+(n==F.cross),sinks:+(n==F.sink),trail:n==F.trail?3:0}];
  // with diagonal hops there would be no need to go round a pad that sank, so those two never come together
  for(const d of ducks)for(const j of slants)for(const f of fish)for(const c of n<F.cross?[0]:[0,1])for(const s of n<F.sink||j?[0]:n<151?[0,1]:[0,1,2])for(const t of n<F.trail?[0]:[0,3])
   if((d>0)+(j>0)+(f>0)+c+(s>0)+(t>0)<(n<121?3:4))out.push({ducks:d,slants:j,fish:f,cross:c,sinks:s,trail:t});
  return out},
 // Every length is tried with every mix, and one of those that come close enough to aim is used. The kinds of twists in it are not the same
 // as on either of the two levels before, when there is a choice.
 known:[],
 pick(n){
  for(let m=this.known.length||1;m<=n;m++){
   const was=this.known.slice(Math.max(0,m-2),m).filter(x=>x),id=L=>[L.ducks>0,L.slants>0,L.fish>0,L.cross,L.sinks>0,L.trail].join(),all=[];
   for(const x of this.mixes(m)){let best;for(let hops=3;hops<=this.MOST;hops++){if(x.slants*2>hops||x.sinks*4>hops||x.cross&&hops<6+x.slants)continue;const L={...x,hops,hop:this.pace(m)},off=Math.abs(this.guess(L)-this.aim(m));if(!best||off<best[0])best=[off,L]}all.push(best)}
   all.sort((a,b)=>a[0]-b[0]);const close=all.filter(x=>x[0]<=Math.max(.45,all[0][0])),
    left=[was,was.slice(-1),[]].map(w=>close.filter(x=>!w.some(y=>id(y)==id(x[1])))).find(l=>l.length);
   // first a kind of mix, then one of that kind, so that a kind with many versions doesn't crowd out the others
   const r=rng(m*7919),kinds=[...new Set(left.map(x=>id(x[1])))],kind=kinds[Math.floor(r()*kinds.length)],of=left.filter(x=>id(x[1])==kind);
   this.known[m]=of[Math.floor(r()*of.length)][1]}
  return this.known[n]},
 level(n){
  const t=this.pick(n),busy=t.ducks+t.slants+t.fish+t.cross+t.sinks>0,[cols,rows]=this.SIZES[Math.min(6,Math.max(0,[0,1,2,2,3,4,4,5][t.hops-3]+(busy?1:0)))];
  return{n,hearts:this.hearts(n),...t,cols,rows,len:t.hops+1}},
 near(L,c){const x=c%L.cols,y=c/L.cols|0,o=[];if(x)o.push(c-1);if(x<L.cols-1)o.push(c+1);if(y)o.push(c-L.cols);if(y<L.rows-1)o.push(c+L.cols);return o},
 // the corner pads, for a diagonal hop
 corners(L,c){const x=c%L.cols,y=c/L.cols|0;return[[-1,-1],[1,-1],[-1,1],[1,1]].filter(([i,j])=>x+i>=0&&x+i<L.cols&&y+j>=0&&y+j<L.rows).map(([i,j])=>c+i+j*L.cols)},
 apart:(L,a,b)=>Math.abs(a%L.cols-b%L.cols)+Math.abs((a/L.cols|0)-(b/L.cols|0)),
 diagonal:(L,a,b)=>Math.abs(a%L.cols-b%L.cols)==1&&Math.abs((a/L.cols|0)-(b/L.cols|0))==1,
 // A path with L.slants diagonal hops. It never lands beside itself. With L.cross, it goes straight over itself once
 route(L,r){for(;;){const p=[Math.floor(r()*L.cols*L.rows)],js=shuffle(Array.from({length:L.hops},(_,i)=>i<L.slants),r);let cross=L.cross;
  while(p.length<L.len){const k=p.length-1,at=p[k];
   if(cross&&!js[k]&&!js[k+1]&&!js[k+2]&&k+3<=L.hops){const way=this.over(L,p);if(way.length){p.push(...this.any(way,r));cross=0;continue}}
   const o=(js[k]?this.corners(L,at):this.near(L,at)).filter(c=>!p.includes(c)&&!this.near(L,c).some(q=>q!=at&&p.includes(q)));
   if(!o.length)break;p.push(this.any(o,r))}
  if(p.length==L.len&&!cross)return p}},
 // the ways to go over path p from its end: the pad beside it, the pad on it, and the one behind that, in a straight line
 over(L,p){const at=p[p.length-1],alone=(c,ok)=>!p.includes(c)&&this.near(L,c).every(q=>ok.includes(q)||!p.includes(q)),out=[];
  for(const c of this.near(L,at))for(const q of this.near(L,c)){const k=p.indexOf(q),d=q-c,on=q+d;
   if(k<1||k>p.length-3||q-p[k-1]!=p[k+1]-q||this.apart(L,q,p[k-1])!=1||Math.abs(d)==Math.abs(q-p[k-1]))continue;
   if(this.near(L,q).includes(on)&&alone(c,[at,q])&&alone(on,[q]))out.push([c,q,on])}
  return out},
 // Which pads sink once the frog is home: [the hop, the pad that sinks, the one on the other side of the bend]. Or nothing, if the path
 // doesn't have enough bends
 sinks(L,p,r){const out=[];
  for(const i of shuffle(Array.from({length:p.length-2},(_,i)=>i+1),r)){if(out.length==L.sinks)break;const a=p[i-1],b=p[i+1],q=a+b-p[i];
   if(this.diagonal(L,a,b)&&!p.includes(q)&&p.filter(c=>c==p[i]).length==1&&out.every(x=>Math.abs(x[0]-i)>2&&x[2]!=q))out.push([i,p[i],q])}
  return out.length==L.sinks?out:null},
 any:(a,r)=>a[Math.floor(r()*a.length)],
 runs(L,p){let n=0,was=0;for(let i=1;i<p.length;i++){const d=(p[i]%L.cols-p[i-1]%L.cols)+3*((p[i]/L.cols|0)-(p[i-1]/L.cols|0));if(d!=was)n++;was=d}return n},
 // the path out of a handful that comes closest to what the level should be, and the pads that sink on it
 path(L,r){let best,off=99;const goal=this.aim(L.n);for(let k=0;k<10;k++){let p,sunk;do{p=this.route(L,r);sunk=this.sinks(L,p,r)}while(!sunk);const d=Math.abs(this.load(L,this.runs(L,p),p.length-1)-goal);if(d<off){off=d;best=[p,sunk]}}return best},
 // Where each duck is at every hop. They go one pad at a time, can cross where the frog has been, and never get in its way
 ducks(L,p,r){
  const out=[],end=p[p.length-1];
  for(let d=0;d<L.ducks;d++)for(let t=0;t<300;t++){
   const ok=(c,i)=>c!=end&&![p[i-1],p[i],p[i+1]].includes(c)&&!out.some(w=>w[i]==c||w[i-1]==c||w[i+1]==c),w=[];
   const first=[...Array(L.cols*L.rows).keys()].filter(c=>ok(c,0)&&this.apart(L,c,p[0])>1);if(!first.length)break;w.push(this.any(first,r));
   for(let i=1;i<p.length;i++){const o=this.near(L,w[i-1]).filter(c=>ok(c,i)),on=o.filter(c=>c!=w[i-2]);if(!o.length)break;w.push(this.any(on.length?on:o,r))}
   if(w.length==p.length){out.push(w);break}}
  return out},
 // Which fish jump: [the hop, the pad]. Always beside a pad the frog doesn't use, with no duck on it
 fish(L,p,ducks,r){
  const used=new Set(p),pads=shuffle([...Array(L.cols*L.rows).keys()].filter(c=>!used.has(c)),r);
  return shuffle(Array.from({length:p.length-1},(_,i)=>i+1),r).slice(0,L.fish).sort((a,b)=>a-b).flatMap(i=>{const k=pads.findIndex(c=>!ducks.some(w=>w[i]==c||w[i-1]==c));return k<0?[]:[[i,pads.splice(k,1)[0]]]})},
 // path is the one the frog shows, and way the one to follow. They only differ where a pad sinks
 deal(L,r){const[path,sunk]=this.path(L,r);
  const ducks=this.ducks(L,path,r),way=[...path];for(const[i,,q]of sunk)way[i]=q;return{path,way,sunk:sunk.map(x=>x[1]),ducks,fish:this.fish(L,path,ducks,r)}},
 lost:(L,S)=>!!L.hearts&&S.slips>=L.hearts,
 NEWS:{
  6:{name:'Hearts',text:'You have three hearts for the whole level. A wrong tap costs one.',on:L=>!!L.hearts},
  11:{name:'Nosy duck',text:'A duck paddles around while the frog hops. Ignore it, and only follow the frog.',on:L=>!!L.ducks},
  26:{name:'Diagonal hops',text:'The frog can hop to the corner pads, too. Follow it across.',on:L=>!!L.slants},
  51:{name:'Jumping fish',text:'Fish splash around while the frog hops. Ignore them, too.',on:L=>!!L.fish},
  76:{name:'Crossing paths',text:'The frog can hop straight over its own path, so it uses one pad twice.',on:L=>!!L.cross},
  101:{name:'Sinking pads',text:'A pad in a bend sinks before your turn. Go around the other side of the bend.',on:L=>!!L.sinks},
  131:{name:'Short trail',text:'Only the last three pads stay lit behind the frog. Keep the rest in mind.',on:L=>!!L.trail}}
};
