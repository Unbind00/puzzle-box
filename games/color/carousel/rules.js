// Carousel rules. Kept apart from the drawing so levels can be made and checked anywhere.
// A level is {act, cap, carts, lanes, ties, locks}.
// act    how many trolleys wait at once
// cap    how many trays the belt has
// carts  every trolley in the order they come: want is the color each of its seats takes, and left, when it has one, is how
//        many taps it waits before it leaves
// lanes  the chutes: the colors of their bags, front first. hidden has the same shape and says which show a ? until they are in front
// ties   pairs of strapped bags, as [chute, place, chute, place]. They only go together
// locks  for each chute, how many trolleys have to leave before it opens
// While playing, s is {p: how many bags have left each chute, b: how many of each color ride the belt, on: the waiting
// trolleys, q: how many trolleys have come, gone: how many left full, lost: whether one left before it was full}.
// Each waiting trolley is {k: its number, got: which seats are filled, one bit each, left}.
const Carousel={
 // How a level is written: act and cap | trolleys, with a dot between them, and ! before the taps one waits | chutes, with
 // a dot between them and a capital for a hidden bag | four characters for each pair of strapped bags | a digit for each lock
 read(t){const[a,cs,ls,ts,ks]=t.split('|'),lanes=ls.split('.').map(l=>[...l].map(q=>q.toLowerCase().charCodeAt(0)-97));
  return{act:+a[0],cap:+a[1],carts:cs.split('.').map(k=>{const[w,l]=k.split('!');return{want:[...w].map(q=>q.charCodeAt(0)-97),...(l?{left:parseInt(l,36)}:{})}}),lanes,hidden:ls.split('.').map(l=>[...l].map(q=>q<'a')),ties:ts.match(/.{4}/g)?.map(q=>[...q].map(x=>parseInt(x,36)))||[],locks:lanes.map((_,i)=>+(ks[i]||0))}},
 write(L){const c=x=>String.fromCharCode(97+x);return`${L.act}${L.cap}|${L.carts.map(k=>k.want.map(c).join('')+(k.left?'!'+k.left.toString(36):'')).join('.')}|${L.lanes.map((l,i)=>l.map((x,j)=>L.hidden[i][j]?c(x).toUpperCase():c(x)).join('')).join('.')}|${L.ties.map(t=>t.map(x=>x.toString(36)).join('')).join('')}|${L.locks.some(Boolean)?L.locks.join(''):''}`},
 // The levels are ready made, in levels.js, by tune.js. Past the last one, the later half comes round again in other
 // colors, with the chutes the other way round every other time.
 make(n){
  const E=LOADS.length,half=E>>1,m=n<=E?n:E-half+1+(n-E-1)%half,L=this.read(LOADS[m-1]);L.n=n;L.text=n+':'+LOADS[m-1];if(m==n)return L;
  const to=shuffle([0,1,2,3,4,5,6,7],rng(n*6151+77)),S=L.lanes.length;L.carts.forEach(k=>k.want=k.want.map(c=>to[c]));L.lanes=L.lanes.map(l=>l.map(c=>to[c]));
  if(!((n-E-1)/half&1)){L.lanes.reverse();L.hidden.reverse();L.locks.reverse();L.ties=L.ties.map(([a,i,b,j])=>[S-1-b,j,S-1-a,i])}
  return L},
 start(L){const s={p:L.lanes.map(()=>0),b:[0,0,0,0,0,0,0,0],on:[],q:0,gone:0,lost:false};for(let i=0;i<L.act;i++)s.on.push(this.come(L,s));return s},
 come(L,s){const k=L.carts[s.q];return k?{k:s.q++,got:0,left:k.left||0}:null},
 used:s=>s.b.reduce((x,y)=>x+y,0),
 // the strap on the front bag of chute i, if it has one
 tie(L,s,i){for(const t of L.ties)if(t[0]==i&&t[1]==s.p[i]||t[2]==i&&t[3]==s.p[i])return t;return null},
 locked:(L,s,i)=>Math.max(0,L.locks[i]-s.gone),
 // The chutes that send a bag when chute i is tapped, or why it can't: 'empty', 'locked', 'tied' while the strapped bag
 // isn't in front as well, or 'full' when there aren't enough trays.
 group(L,s,i){
  if(s.p[i]>=L.lanes[i].length)return'empty';if(this.locked(L,s,i))return'locked';const t=this.tie(L,s,i),g=t?[t[0],t[2]]:[i];
  if(t&&(s.p[t[0]]!=t[1]||s.p[t[2]]!=t[3]||g.some(j=>this.locked(L,s,j))))return'tied';return this.used(s)+g.length>L.cap?'full':g},
 // Sends the front bag of chute i, or both strapped ones, and lets the trolleys take what they can: first the one that
 // leaves soonest, then the one with the fewest empty seats. log collects every bag taken, as [color, trolley, seat], and
 // every trolley that comes, as [-1, trolley, place].
 go(L,s0,i,log){
  const g=this.group(L,s0,i);if(typeof g=='string'||s0.lost)return null;
  const s={p:s0.p.slice(),b:s0.b.slice(),on:s0.on.map(k=>k&&{...k}),q:s0.q,gone:s0.gone,lost:false},old=new Set(s.on);for(const j of g)s.b[L.lanes[j][s.p[j]++]]++;
  const room=k=>{let n=0;L.carts[k.k].want.forEach((_,j)=>{if(!(k.got>>j&1))n++});return n};
  for(let ch=true;ch;){ch=false;const o=s.on.map((k,a)=>a).filter(a=>s.on[a]).sort((x,y)=>(s.on[x].left||99)-(s.on[y].left||99)||room(s.on[x])-room(s.on[y])||x-y);
   for(const a of o){const k=s.on[a],W=L.carts[k.k].want;for(let j=0;j<W.length;j++)if(!(k.got>>j&1)&&s.b[W[j]]){s.b[W[j]]--;k.got|=1<<j;ch=true;if(log)log.push([W[j],k.k,j])}
    if(k.got==(1<<W.length)-1){s.gone++;s.on[a]=this.come(L,s);if(log&&s.on[a])log.push([-1,s.on[a].k,a]);ch=true;break}}}
  for(const k of s.on)if(k&&old.has(k)&&k.left&&!--k.left)s.lost=true;
  return s},
 won:(L,s)=>!s.lost&&s.q==L.carts.length&&s.on.every(k=>!k),
 // the chutes worth trying from here, one for each pair of strapped bags
 moves(L,s){const o=[];if(!s.lost)for(let i=0;i<L.lanes.length;i++){const g=this.group(L,s,i);if(typeof g!='string'&&g[0]==i)o.push(i)}return o},
 // Everything about a run of taps that the page needs: the state after it, which trolleys stood in each place, and where
 // every bag went. Bags are named chute:place. fate has [trolley, seat], and belt the ones still riding.
 run(L,taps){
  let s=this.start(L);const seq=s.on.map(k=>k?[k.k]:[]),fate={},ride=Array.from({length:8},()=>[]);
  for(const i of taps){const g=this.group(L,s,i),log=[],t=this.go(L,s,i,log);if(!t)return null;for(const j of g)ride[L.lanes[j][s.p[j]]].push(j+':'+s.p[j]);
   for(const[c,k,j]of log)if(c<0)seq[j].push(k);else fate[ride[c].shift()]=[k,j];s=t}
  return{s,seq,fate,belt:ride.flat()}},
 // how much sense tapping chute i makes at first glance, for trying the likely ones first and for the pretend player in tune.js
 looks(L,s,i){let v=1;for(const j of this.group(L,s,i)){const c=L.lanes[j][s.p[j]];let w=0;for(const k of s.on)if(k)L.carts[k.k].want.forEach((q,z)=>{if(q==c&&!(k.got>>z&1))w=Math.max(w,k.left?14:8)});
   if(!w){let d=0;while(d<5&&s.q+d<L.carts.length&&!L.carts[s.q+d].want.includes(c))d++;w=d<5&&s.q+d<L.carts.length?2.4/(1+d):.25}v*=w}return v},
 key:s=>s.p.join('')+'|'+s.on.map(k=>k?k.k+'.'+k.got+'.'+k.left:'').join(),
 // A way to finish from s, as chutes to tap, or null. sure says whether null means there is none, or only that it gave up.
 solve(L,s0,most=20000){
  const bad=new Set();let nodes=0;
  const go=s=>{
   if(this.won(L,s))return[];const key=this.key(s);if(bad.has(key)||++nodes>most)return null;
   let o=this.moves(L,s);if(!o.length){bad.add(key);return null}
   if(o.length>1)o=o.map(i=>[this.looks(L,s,i),i]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
   for(const i of o){const r=go(this.go(L,s,i));if(r)return[i,...r];if(nodes>most)return null}
   bad.add(key);return null};
  const r=go(s0);this.sure=nodes<=most;this.nodes=nodes;return r},
 // whether the level can't be finished any more after these taps. null when it is not sure
 dead(L,taps){const r=this.run(L,taps);return r?this.solve(L,r.s,150000)?false:this.sure||null:null},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Trolley sizes',text:'Trolleys take two, three or four bags. Count the empty seats.',on:L=>L.carts.some(k=>k.want.length!=3)},
  31:{name:'Tied bags',text:'Two strapped bags go together. Both have to be in front.',on:L=>L.ties.length>0},
  51:{name:'Locked chute',text:'It opens after that many trolleys have left.',on:L=>L.locks.some(Boolean)},
  81:{name:'Mixed trolley',text:'It takes one bag of each color it shows.',on:L=>L.carts.some(k=>new Set(k.want).size>1)},
  121:{name:'Last call',text:'It leaves after that many more taps. If it isn\u2019t full by then, you have to restart.',on:L=>L.carts.some(k=>k.left)}}
};
