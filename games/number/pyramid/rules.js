// Pyramid: every stone is the two under it added together. The stones of each level, and a solver that works the way a person
// does. The levels are ready made, in levels.js, and tune.js is what made them. Every one can be finished one sure step at a time.
const Pyramid={
 // the level each twist first shows up on
 FROM:{twin:16,gap:31,uniq:51,worn:81,peaks:121},
 LAST:300,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 // Which twists level n has. A new one comes alone. After that, how many come together goes by the level. Breathers have two at
 // most, and hard levels two at least from 81. From 101 one of them is always no repeats or worn numbers, which take the most thinking,
 // and hard levels from 160 have both.
 twists(n){
  const F=this.FROM,t={};if(n<16)return t;for(const k in F)if(F[k]==n){t[k]=1;return t}
  const mix=n<31?[4,16]:n<51?[3,17]:n<81?[2,12,6]:n<151?[0,7,10,3]:n<251?[0,0,12,8]:[0,0,9,11],r=rng(n*137+11),open=shuffle(Object.keys(F).filter(k=>F[k]<n),r);
  const many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(Math.floor((n-1)/20)*983+mix[1]*29+3))[(n-1)%20];const go=open.slice(0,n%10==1?Math.min(many,2):n>81&&n%10==0?Math.max(many,2):many);
  if(n>100&&!go.includes('uniq')&&!go.includes('worn'))go[0]=n%2?'uniq':'worn';
  if(n>150&&n%10==0)go.splice(0,9,'uniq','worn',open.find(k=>k=='twin'||k=='gap'));go.forEach(k=>t[k]=1);return t},
 // The stones of a pyramid with R rows, from the top down, as [row, place]. With P, it is two pyramids of P rows that share
 // stones in the middle, on a bottom row R wide. trios is every stone with the two under it.
 shape(R,P=0){
  const cells=[],id={},trios=[];for(let r=0;r<R;r++)for(let i=0;i<=r;i++)if(!P||R-r<=P&&(i+R-r<=P||i>=R-P)){id[r+','+i]=cells.length;cells.push([r,i])}
  cells.forEach(([r,i],k)=>{if(r<R-1)trios.push([k,id[r+1+','+i],id[r+1+','+(i+1)]])});return{R,P,cells,trios}},
 // Works out every stone from the bottom row
 fill(L,base){const s=[],n=L.cells.length;base.forEach((v,i)=>s[n-L.R+i]=v);for(const[a,b,c]of[...L.trios].reverse())s[a]=L.gap.includes(a)?Math.abs(s[b]-s[c]):s[b]+s[c];return s},
 // A level is written as rows, rows of each peak (0 for one pyramid) and 1 for no repeats, then the bottom row, the stones
 // that are given, the gap stones, the matching pairs and the worn stones, with a / between. Stones are counted from the top.
 // A worn stone ends in L or R, for the digit that can't be read.
 read(s){
  const[h,b,c,g,t,w]=s.split('/'),nums=q=>q?q.split('.').map(Number):[],[R,P,u]=nums(h),L=this.shape(R,P);L.uniq=!!u;L.gap=nums(g);L.twin=t?t.split(',').map(nums):[];
  L.worn=L.cells.map(()=>'');if(w)w.split('.').forEach(x=>L.worn[parseInt(x)]=x.slice(-1));L.sol=this.fill(L,nums(b));const on=nums(c);L.clues=L.sol.map((v,k)=>on.includes(k)?v:null);return L},
 write:L=>[[L.R,L.P,L.uniq?1:0].join('.'),L.sol.slice(-L.R).join('.'),L.clues.map((v,k)=>v==null?-1:k).filter(k=>k>=0).join('.'),L.gap.join('.'),L.twin.map(q=>q.join('.')).join(),L.worn.map((w,k)=>w&&k+w).filter(Boolean).join('.')].join('/'),
 // the digit of worn stone k that can still be read, and whether v fits it
 digit:(L,k)=>L.worn[k]=='L'?L.sol[k]%10:Math.floor(L.sol[k]/10),
 fits(L,k,v){return!L.worn[k]||v>9&&v<100&&(L.worn[k]=='L'?v%10:Math.floor(v/10))==this.digit(L,k)},
 // Matching stones count as one, so to is the first stone of each pair, and own is every stone that goes by that name
 names(L){if(L.to)return L;const to=L.cells.map((c,k)=>k),own=to.map(k=>[k]);for(const[a,b]of L.twin){to[b]=a;own[a].push(b)}
  L.to=to;L.own=own;L.bottom=to.map((k,i)=>own[i].some(j=>L.cells[j][0]==L.R-1));L.lines=L.trios.map(([a,b,c])=>({a:to[a],b:to[b],c:to[c],gap:L.gap.includes(a),at:[a,b,c]}));return L},
 // The next thing a person could work out from the right numbers in g (null for blank): {kind, cost, i: the stone, v, at: the
 // stones to look at, say: how, easy: how many steps are as easy}. null when stuck.
 // kind: 0 a plain sum, 1 a half or a gap that can only go one way, 2 a stone that counts more than once in the marked ones,
 // 3 going through up to four numbers that could fit, 4 more than that.
 step(L,g){
  this.names(L);const V=L.cells.map((c,k)=>L.to[k]==k?g[L.own[k].find(j=>g[j]!=null)]??null:null),big=(...x)=>{const m=Math.max(...x);return m>99?1:m>20?.5:0},plain=[];
  L.to.forEach((k,j)=>{if(g[j]==null&&V[k]!=null)plain.push({kind:0,cost:.5,i:j,v:V[k],at:L.own[k],say:'same'})});
  if(!plain.length)for(const q of L.lines){const a=V[q.a],b=V[q.b],c=V[q.c],put=(kind,cost,i,v,say)=>{if(!plain.some(p=>p.i==i))plain.push({kind,cost:cost+big(a??v,b??v,c??v),i,v,at:q.at,say})};
   if(a==null&&b!=null&&c!=null)put(0,q.gap?1.4:1,q.a,q.gap?Math.abs(b-c):b+c,q.gap?'gap':'add');
   else if(a!=null&&q.b==q.c&&b==null)put(1,2,q.b,a/2,'half');
   else if(a!=null&&(b==null)!=(c==null)){const i=b==null?q.b:q.c,o=b??c;if(!q.gap)put(0,1.4,i,a-o,'take');else if(o<=a)put(1,2,i,o+a,'up')}}
  if(plain.length){plain.sort((x,y)=>x.cost-y.cost);return{...plain[0],easy:plain.length}}
  // Nothing by itself, so look at up to three stones and what is under them together
  const used=new Set();if(L.uniq)L.bottom.forEach((b,k)=>{if(b&&V[k]!=null)used.add(V[k])});
  const ok=(X,k,v)=>v>=1&&v<1000&&L.own[k].every(j=>this.fits(L,j,v))&&!(L.uniq&&L.bottom[k]&&(v>9||X.some((x,j)=>x==v&&j!=k&&L.bottom[j])));
  // everything that follows from X in the lines Q, once for each way a gap could go. Empty when it can't be right
  const run=(X,Q)=>{for(let go=true;go;){go=false;for(const q of Q){const a=X[q.a],b=X[q.b],c=X[q.c];let i,v;
     if(b!=null&&c!=null){v=q.gap?Math.abs(b-c):b+c;if(a!=null){if(a!=v)return[];continue}i=q.a}
     else if(a==null)continue;else if(q.b==q.c){if(a%2)return[];i=q.b;v=a/2}
     else if(b==null&&c==null)continue;else{i=b==null?q.b:q.c;const o=b??c;if(!q.gap)v=a-o;else{const out=[];for(const w of[o+a,o-a])if(ok(X,i,w)){const Y=[...X];Y[i]=w;out.push(...run(Y,Q))}return out}}
     if(!ok(X,i,v))return[];X[i]=v;go=true}}return[X]};
  const free=L.lines.filter(q=>[q.a,q.b,q.c].some(k=>V[k]==null)),blank=q=>[q.a,q.b,q.c].filter(k=>V[k]==null),near=free.map(q=>free.map((p,j)=>p!=q&&blank(p).some(k=>blank(q).includes(k))?j:-1).filter(j=>j>=0));
  let best=null,sets=free.map((q,j)=>[j]);const seen=new Set(),take=(kind,cost,i,v,Q)=>{if(!best||cost<best.cost)best={kind,cost,i,v,at:[...new Set(Q.flatMap(q=>q.at))],say:kind==2?'twice':'try',easy:1,lines:Q}};
  for(let size=1;size<4;size++){if(best&&best.cost<=2.3+1.2*(size-1))break;
   if(size>1){const more=[];for(const s of sets)for(const j of s)for(const k of near[j]){if(s.includes(k))continue;const t=[...s,k].sort((a,b)=>a-b),id=t.join();if(!seen.has(id)){seen.add(id);more.push(t)}}sets=more}
   for(const s of sets){const Q=s.map(j=>free[j]),un=[...new Set(Q.flatMap(blank))];
    // a stone that counts more than once: call it x, write the others with x, and see where that has to meet
    if(size>1&&!Q.some(q=>q.gap)&&(!best||best.cost>2+size))for(const d of un){const F=V.map(v=>v==null?null:[v,0]);F[d]=[0,1];let x=null;
     for(let go=true;go&&x==null;){go=false;for(const q of Q){const a=F[q.a],b=F[q.b],c=F[q.c];if(b&&c){const z=[b[0]+c[0],b[1]+c[1]];if(!a){F[q.a]=z;go=true}else if(a[1]!=z[1]){x=(z[0]-a[0])/(a[1]-z[1]);break}}else if(a&&q.b!=q.c&&(b||c)){const o=b||c;F[b?q.c:q.b]=[a[0]-o[0],a[1]-o[1]];go=true}}}
     if(x!=null){take(2,2+size,d,x,Q);break}}
    // or go through every number that one of the stones could be
    for(const d of un){let o=null;const own=L.own[d],w=own.find(k=>L.worn[k]);
     if(w!=null)o=Array.from({length:10},(_,x)=>L.worn[w]=='L'?x*10+this.digit(L,w):this.digit(L,w)*10+x);
     else if(L.uniq&&L.bottom[d])o=[1,2,3,4,5,6,7,8,9];
     else for(const q of Q){if(q.b!=d&&q.c!=d||V[q.a]==null)continue;const z=q.b==d?q.c:q.b;if(q.gap){if(V[z]!=null)o=[V[z]+V[q.a],V[z]-V[q.a]]}else if(V[q.a]<=11)o=Array.from({length:V[q.a]-1},(_,x)=>x+1)}
     if(!o)continue;const fit=[];let n=0;
     for(const v of o){if(!ok(V,d,v))continue;const X=[...V];X[d]=v;
      if(Q.some(q=>{const a=X[q.a],b=X[q.b],c=X[q.c];if(V[q.a]!=null&&(q.b==d||q.c==d)&&!q.gap){const z=q.b==d?q.c:q.b;return z!=d&&V[z]==null&&!ok(X,z,a-v)}return false}))continue;
      n++;fit.push(...run(X,Q))}
     const cost=1.5+.8*n+.1*(o.length-n)+1.2*(size-1);if(best&&best.cost<=cost)continue;if(!fit.length)return{bad:true};
     const k=[d,...un].find(k=>fit[0][k]!=null&&fit.every(X=>X[k]==fit[0][k]));if(k!=null)take(n<5?3:4,cost,k,fit[0][k],Q)}}}
  return best},
 // Solves a level the way a person would. top is the hardest kind of step, work how much effort it all takes. null when stuck.
 rate(L){
  const g=[...L.clues],count=[0,0,0,0,0];let work=0,top=0,left=g.filter(x=>x==null).length;
  while(left){const s=this.step(L,g);if(!s||s.bad||g[s.i]!=null)return null;top=Math.max(top,s.kind);count[s.kind]++;work+=s.cost/Math.min(s.easy,4);g[s.i]=s.v;left--}
  return{work,top,count,g}},
 // For the Hint button: the next stone to fill in and why, from right numbers g
 hint(L,g){
  const s=this.step(L,g);if(!s||s.bad)return null;const{i,v,at,say}=s,[a,b,c]=at.map(k=>L.to[k]==L.to[i]?v:g[k]??g[L.to[k]]??g[L.own[L.to[k]].find(j=>g[j]!=null)]),m='\u2212';let why;
  if(say=='same')why=`Same mark, same number: ${v}.`;else if(say=='add')why=`${b} + ${c} = ${v}`;else if(say=='take')why=`${a} ${m} ${L.to[at[1]]==i?c:b} = ${v}`;else if(say=='gap')why=`Gap stone: ${Math.max(b,c)} ${m} ${Math.min(b,c)} = ${v}`;
  else if(say=='half')why=`These two match, so each is half of ${a}: ${v}.`;else if(say=='up')why=`A gap of ${a} from ${L.to[at[1]]==i?c:b} can only go up, to ${v}.`;
  else if(say=='twice'){const Q=s.lines,t=Q.find(q=>Q.length==3&&Q.some(p=>p.a==q.b)&&Q.some(p=>p.a==q.c)),l=t&&Q.find(p=>p.a==t.b),r=t&&Q.find(p=>p.a==t.c),V=k=>g[L.own[k].find(j=>g[j]!=null)];
   why=t&&!L.twin.length&&l.c==i&&r.b==i&&V(t.a)!=null&&V(l.b)!=null&&V(r.c)!=null?`The middle counts twice: (${V(t.a)} ${m} ${V(l.b)} ${m} ${V(r.c)}) \u00f7 2 = ${v}`:`Only ${v} makes all the marked stones work.`}
  else why=`Go through what fits the marked stones. Only ${v} works here.`;
  return{i,v,at,why}},
 make(n){
  let k=n,flip=false;if(n>this.LAST){const half=this.LAST/2,x=n-this.LAST-1;k=half+1+x%half;flip=Math.floor(x/half)%2==0} // the later half comes round again, mirrored and then as it was
  let L=this.read(LEVELS[k-1]);
  if(flip){const at={};L.cells.forEach(([r,i],q)=>at[r+','+i]=q);const to=q=>{const[r,i]=L.cells[q];return at[r+','+(r-i)]},M={...L,sol:[],clues:[],worn:[],gap:L.gap.map(to).sort((a,b)=>a-b),twin:L.twin.map(q=>q.map(to).sort((a,b)=>a-b))};L.cells.forEach((c,q)=>{M.sol[to(q)]=L.sol[q];M.clues[to(q)]=L.clues[q];M.worn[to(q)]=L.worn[q]});L=M}
  L.n=n;return L},
 NEWS:{
  16:{name:'Matching stones',text:'Stones with the same mark hold the same number.',on:L=>L.twin.length>0},
  31:{name:'Gap stones',text:'A blue stone is how far apart the two under it are.',on:L=>L.gap.length>0},
  51:{name:'No repeats',text:'The bottom row uses 1 to 9, each at most once.',on:L=>L.uniq},
  81:{name:'Worn numbers',text:'One digit has worn away. Type the missing one.',on:L=>L.worn.some(Boolean)},
  121:{name:'Twin peaks',text:'Two pyramids share the stones in the middle.',on:L=>L.P>0}}
};
