// Works out the lines of critters for Critter Chomp's stored levels: node tune.js first last [step] > file
// Each level gets a target: how often a sensible but short-sighted player should win it. Lines are dealt by eating the whole
// picture once, then critters are swapped and waiting spots taken away until the level is close to its target.
const fs=require('fs'),d=__dirname+'/';
const{Chomp,rng}=new Function(['../../../shared/kit.js','candy.js','rules.js'].map(f=>fs.readFileSync(d+f,'utf8')).join('\n')+';return{Chomp,rng}')();
const goalFor=n=>{
 const pts=[[1,1],[8,1],[20,.88],[40,.7],[70,.52],[100,.4],[150,.27],[250,.15],[400,.08],[500,.05]];let g=.05;
 for(let i=1;i<pts.length;i++)if(n<=pts[i][0]){const[a,b]=pts[i-1],[c,e]=pts[i];g=b+(e-b)*(n-a)/(c-a);break}
 if(n>=20&&n%5==0)g*=.55;if(n>20&&n%5==1)g=Math.min(.95,g*1.5+.08);return g};
// plays the best-looking tap most of the time
function care(L,r,k){let w=0;for(let i=0;i<k;i++){const g=Chomp.start(L);for(;;){if(Chomp.won(g)){w++;break}const m=Chomp.moves(L,g);if(!m.length)break;
  const good=m.filter(x=>x.v>0),p=good.length?good:m;let b=p[0];if(r()<.12)b=p[Math.floor(r()*p.length)];else for(const x of p){x.s=x.v+r()*12;if(x.s>(b.s??-99))b=x}
  Chomp.run(L,g,b.m)}}return w/k}
function deal(look,lanes,spots,o,r){
 const{cells,n,bars}=look,L={n,cells,bars,spots,lanes:[[]]},g=Chomp.start(L),left={};for(const c of cells){const k=c.toLowerCase();if(k>='a'&&k<='z')left[k]=(left[k]||0)+(c<'a'?2:1)}for(const x of bars)left[x.c]=(left[x.c]||0)+x.n;
 const order=[];let id=0;
 for(let turn=0;!Chomp.won(g);turn++){
  if(turn>260)return null;
  const wait=g.spots.map((c,i)=>c&&{i,k:Chomp.bite(L,g,c),c}).filter(x=>x&&x.k),open=Object.keys(left).filter(c=>left[c]).map(c=>({c,k:Chomp.bite(L,g,{c,n:left[c]})})).filter(x=>x.k),full=g.spots.filter(Boolean).length;
  if(wait.length&&(!open.length||full>=spots-1||r()<.3+(wait.some(x=>x.k==x.c.n)?.25:0))){Chomp.run(L,g,{spot:wait[Math.floor(r()*wait.length)].i});continue}
  if(!open.length||full>=spots)return null;
  const{c,k}=open[Math.floor(r()*open.length)];
  let m=Math.min(k,o.most);if(r()<o.over&&full<spots-1)m=Math.min(left[c],o.most,k+2+Math.floor(r()*7));else if(m>7&&r()<.35)m-=Math.floor(r()*3);
  if(left[c]-m<3)m=left[c]<=o.most+3?left[c]:left[c]-3;if(m>k&&full>=spots-1)m=k;
  left[c]-=m;const x={id:id++,c,n:m};order.push(x);L.lanes=[[x]];g.lanes=[0];Chomp.run(L,g,{lane:0});
 }
 if(order.length<lanes*2)return null;
 const q=Array.from({length:lanes},()=>[]);let ties=o.ties;
 order.forEach((x,i)=>{const low=Math.min(...q.map(a=>a.length)),at=q.map((_,j)=>j).filter(j=>q[j].length<=low+1);
  let j=x.lane??at[Math.floor(r()*at.length)];delete x.lane;q[j].push(x);
  const y=order[i+1];if(ties&&y&&!x.tie&&i>1&&r()<.25){x.tie=y.tie=ties--;const side=[j-1,j+1].filter(k=>k>=0&&k<lanes);y.lane=side[Math.floor(r()*side.length)]}});
 q.forEach(a=>a.forEach((x,k)=>{if(k&&!x.tie&&r()<o.hide)x.hide=true}));
 return{n,cells,bars,spots,lanes:q};
}
const ok=L=>Chomp.solve(L,Chomp.start(L),700);
// tries again from new deals when a level comes out too easy or too hard
function tune(n){let b;for(let t=+(process.env.FROM||0);t<(n<9?1:7+3*(process.env.FROM||0));t++){let x;try{x=once(n,t)}catch(e){if(t>40&&!b)throw e;continue}x.e=Math.abs(x.v-x.goal);if(!b||x.e<b.e)b=x;if(b.e<.05)break}return b}
function once(n,go){
 const look=Chomp.look(n),goal=goalFor(n),b=rng(n*8221+5+go*1009),lanes=n<4?2:n<16?3:n<30?(b()<.6?3:4):b()<.25?3:4;
 let spots=n<14?5:n<28?(b()<.6?5:4):b()<.6?4:5;
 const hide=n==15||n>=12&&b()<Math.min(.7,.35+n/600)?Math.min(.55,.3+n/800):0,ties=n==21?1:n>21&&b()<Math.min(.65,.4+n/800)?1+Math.floor(b()*(n>100?3:2)):0;
 const most=n<8?12:look.n>12?20:16;let best=null;
 for(let t=0;t<(n<4?2:6)||!best&&t<400;t++){const r=rng(n*8221+t*131+3+go*50021),L=deal(look,lanes,spots,{hide,ties,most,over:.4+go*.05+r()*.35},r);if(!L||!ok(L))continue;
  const v=care(L,r,30),e=Math.abs(v-goal);if(!best||e<best.e)best={e,L,v};if(n<4)break}
 if(!best)throw Error('no deal '+n);
 const r=rng(n*8221+9+go*7);
 for(let round=0;round<4&&n>7;round++){
  if(round){if(best.v<goal+.12)break;let L;if(best.L.spots>3){L={...best.L,spots:best.L.spots-1};if(!ok(L))L=null}if(L){const v=care(L,r,30);best={L,v,e:Math.abs(v-goal)}}}
  for(let t=0;t<70&&best.e>.04;t++){const L={...best.L,lanes:best.L.lanes.map(a=>[...a])},at=()=>{const i=Math.floor(r()*lanes);return[i,Math.floor(r()*L.lanes[i].length)]};
   for(let k=1+Math.floor(r()*3);k--;){const[i,a]=at(),[j,c]=at(),x=L.lanes[i][a],y=L.lanes[j][c];if(x.tie||y.tie||x.c==y.c)continue;L.lanes[i][a]={...y};L.lanes[j][c]={...x};if(!c)delete L.lanes[j][c].hide;if(!a)delete L.lanes[i][a].hide}
   const v=care(L,r,30),e=Math.abs(v-goal);if((e<best.e||e==best.e&&r()<.3)&&ok(L))best={e,L,v}}
 }
 // a second, longer look so the recorded figure is honest
 return{text:Chomp.write(best.L),v:care(best.L,rng(n+99),120),goal,L:best.L,look};
}
if(require.main===module){const[a,b,s]=[+process.argv[2],+process.argv[3],+process.argv[4]||1];
 for(let n=a;n<=b;n+=s){const t=Date.now(),x=tune(n);console.log(JSON.stringify([n,x.text,x.v,+x.goal.toFixed(2),x.look.name,x.look.n,Date.now()-t]))}}
module.exports={care,Chomp,rng};
