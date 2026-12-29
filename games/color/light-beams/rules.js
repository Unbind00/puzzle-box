// Light beams rules. Lamps shine across the board, mirrors turn the light, and each gem needs light of its own color.
// A level is {w, h, kind, gem, tint, lamps, link, start}. Squares are numbered from the top left, row by row.
// kind   what is in each square: 0 nothing, 1 mirror, 2 wall, 3 lamp, 4 gem, 5 splitter, 6 colored glass, 7 owl
// gem    the color or colors each gem needs
// tint   the color of each piece of glass
// lamps  {c, d, col}: the square, which way it shines (0 up, 1 right, 2 down, 3 left) and its color. No two are the same color
// link   the letter on each linked mirror. The ones with the same letter turn together
// start  how each mirror leans at the start: 1 for / and 0 for \. While playing, m has the same for right now.
const Beams={
 step:[[0,-1],[1,0],[0,1],[-1,0]],
 turn:(d,m)=>(m?[1,0,3,2]:[3,2,1,0])[d],
 next(L,c,d){const x=c%L.w+this.step[d][0],y=(c/L.w|0)+this.step[d][1];return x<0||y<0||x>=L.w||y>=L.h?-1:y*L.w+x},
 // How a level is written: width and height, then every square | each lamp's color and direction | each gem's colors, with a
 // comma between gems | each glass's color | squares of linked mirrors, two characters each, two mirrors to a letter.
 // Squares: . nothing, a and b a mirror leaning \ and /, c and d a splitter, # wall, L lamp, G gem, F glass, O owl
 read(t){
  const[a,lamps,gems,glass,link]=t.split('|'),w=+a[0],h=+a[1],s=[...a.slice(2)],L={w,h,kind:s.map(q=>({'.':0,a:1,b:1,'#':2,L:3,G:4,c:5,d:5,F:6,O:7})[q]),gem:{},tint:{},lamps:[],link:{},start:{}},G=gems.split(',');let g=0,f=0,l=0;
  s.forEach((q,c)=>{if(q=='G')L.gem[c]=[...G[g++]].map(Number);if(q=='F')L.tint[c]=+glass[f++];if(q=='L'){L.lamps.push({c,col:+lamps[l],d:+lamps[l+1]});l+=2}if('abcd'.includes(q))L.start[c]='bd'.includes(q)?1:0});
  for(let i=0;i<link.length;i+=2)L.link[parseInt(link.substr(i,2),36)]='ABCDEF'[i>>2];
  return L},
 write(L){const s=L.kind.map((k,c)=>k==1?'ab'[L.start[c]]:k==5?'cd'[L.start[c]]:'.?#LG?FO'[k]),on=k=>L.kind.map((x,c)=>x==k?c:-1).filter(c=>c>=0),lk=Object.keys(L.link).sort((a,b)=>L.link[a]<L.link[b]?-1:L.link[a]>L.link[b]?1:a-b);
  return`${L.w}${L.h}${s.join('')}|${on(3).map(c=>{const l=L.lamps.find(l=>l.c==c);return''+l.col+l.d}).join('')}|${on(4).map(c=>L.gem[c].join('')).join()}|${on(6).map(c=>L.tint[c]).join('')}|${lk.map(c=>(+c).toString(36).padStart(2,'0')).join('')}`},
 // The levels are ready made, in levels.js, by tune.js. Past the last one, the later half comes round again in other
 // colors, and flipped left to right every other time.
 make(n){
  const E=RAYS.length,half=E>>1,m=n<=E?n:E-half+1+(n-E-1)%half,L=this.read(RAYS[m-1]);L.n=n;L.text=n+':'+RAYS[m-1];if(m==n)return L;
  const all=[0,1,2,3,5,7],to=shuffle([...all],rng(n*6151+77)),col=c=>to[all.indexOf(c)];
  for(const l of L.lamps)l.col=col(l.col);for(const c in L.gem)L.gem[c]=L.gem[c].map(col);for(const c in L.tint)L.tint[c]=col(L.tint[c]);
  if((n-E-1)/half&1)return L;
  const f=c=>+c-c%L.w+L.w-1-c%L.w,move=(o,g=x=>x)=>Object.fromEntries(Object.keys(o).map(c=>[f(c),g(o[c])]));
  L.kind=L.kind.map((_,c)=>L.kind[f(c)]);L.gem=move(L.gem);L.tint=move(L.tint);L.link=move(L.link);L.start=move(L.start,x=>1-x);L.lamps=L.lamps.map(l=>({...l,c:f(l.c),d:l.d%2?4-l.d:l.d}));
  return L},
 // Follows all the light. segs has each stretch of it, with its squares and why it ended. got has the colors reaching each
 // gem, lit whether each gem has all of its colors, and woke the owls with light on them.
 trace(L,m){
  const got={},woke=new Set(),segs=[];
  for(const l of L.lamps){const seen=new Set(),todo=[[l.c,l.d]];
   while(todo.length){let[c,d]=todo.pop(),p=[c],end='edge';
    for(;;){const q=this.next(L,c,d);if(q<0)break;const k=L.kind[q];if(k==2||k==3||k==6&&L.tint[q]!=l.col){end='wall';break}
     p.push(q);c=q;const key=q*4+d;if(seen.has(key)){end='on';break}seen.add(key);
     if(k==4){end='on';if(L.gem[q].includes(l.col))(got[q]??=new Set()).add(l.col);break}if(k==7){end='on';woke.add(q);break}
     if(k==5)todo.push([q,this.turn(d,m[q])]);if(k==1)d=this.turn(d,m[q])}
    segs.push({col:l.col,p,end,d})}}
  const lit={};for(const c in L.gem)lit[c]=got[c]?.size==L.gem[c].length;
  return{segs,got,lit,woke,won:Object.values(lit).every(Boolean)&&!woke.size}},
 // the mirrors that turn when the one in square c is tapped
 group:(L,c)=>L.link[c]?Object.keys(L.link).filter(k=>L.link[k]==L.link[c]).map(Number):[+c],
 tap(L,m,c){const t={...m};for(const q of this.group(L,c))t[q]=1-t[q];return t},
 // every separate thing to tap, as lists of squares
 knobs(L){const seen=new Set(),o=[];for(const c of Object.keys(L.start).map(Number))if(!seen.has(c)){const g=this.group(L,c);g.forEach(q=>seen.add(q));o.push(g)}return o},
 // Every way one lamp can light all the gems that need it without waking an owl, with only the taps that matter: on says which
 // knobs matter and val which of those are turned from the start, one bit each. null when there are too many to look at.
 routes(L,lamp,K=this.knobs(L)){
  const at={};K.forEach((g,i)=>g.forEach(c=>at[c]=i));const need=Object.keys(L.gem).filter(c=>L.gem[c].includes(lamp.col)).length,out=[];let nodes=0;
  const go=(todo,seen,lit,on,val)=>{
   if(++nodes>30000)return;todo=todo.slice();seen=new Set(seen);lit=new Set(lit);
   while(todo.length){let[c,d]=todo.pop();
    for(;;){const q=this.next(L,c,d);if(q<0)break;const k=L.kind[q];if(k==2||k==3||k==6&&L.tint[q]!=lamp.col)break;if(k==7)return;
     const key=q*4+d;if(k==1||k==5){const b=1<<at[q];if(!(on&b)){todo.push([c,d]);go(todo,seen,lit,on|b,val);go(todo,seen,lit,on|b,val|b);return}}
     if(seen.has(key))break;seen.add(key);c=q;if(k==4){if(L.gem[q].includes(lamp.col))lit.add(q);break}
     if(k==1||k==5){const t=this.turn(d,L.start[q]^(val>>at[q]&1));if(k==5)todo.push([q,t]);else d=t}}}
   if(lit.size==need)out.push({on,val})};
  go([[lamp.c,lamp.d]],new Set(),new Set(),0,0);out.nodes=nodes;return nodes>30000?null:out},
 // the ways to finish the level, up to most of them, in the same form
 answers(L,most=2,K=this.knobs(L)){
  const R=[];for(const l of L.lamps){const r=this.routes(L,l,K);if(!r)return null;R.push(r)}R.sort((a,b)=>a.length-b.length);const out=[];
  const go=(i,on,val)=>{if(out.length>=most)return;if(i==R.length){out.push({on,val});return}for(const r of R[i])if(!((val^r.val)&on&r.on))go(i+1,on|r.on,val|r.val)};go(0,0,0);return out},
 // The square to tap next on a way to the answer that never wakes an owl, or -1 when none was found.
 hint(L,m){
  const K=this.knobs(L),a=L.answer??=this.answers(L,1,K)?.[0];if(!a)return-1;
  let now=0;K.forEach((g,i)=>{if(m[g[0]]!=L.start[g[0]])now|=1<<i});const off=s=>(s^a.val)&a.on;
  const set=s=>{const t={};K.forEach((g,i)=>g.forEach(c=>t[c]=L.start[c]^(s>>i&1)));return t},safe=s=>!this.trace(L,set(s)).woke.size;
  if(!L.kind.includes(7)){const d=off(now);return d?K[31-Math.clz32(d&-d)][0]:-1}
  // first only the taps that are needed, then any at all
  for(const any of[false,true]){const seen=new Map([[now,-1]]),q=[now];
   for(let h=0;h<q.length&&q.length<20000;h++){const s=q[h],d=off(s);if(!d)return seen.get(s)<0?-1:K[seen.get(s)][0];
    for(let i=0;i<K.length;i++){const b=1<<i;if(!any&&!(d&b))continue;const t=s^b;if(seen.has(t)||!safe(t))continue;seen.set(t,s==now?i:seen.get(s));q.push(t)}}}
  return-1},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Splitter',text:'Half the light goes straight on, and half turns.',on:L=>L.kind.includes(5)},
  31:{name:'Linked mirrors',text:'Mirrors with the same letter turn together.',on:L=>Object.keys(L.link).length>0},
  51:{name:'Two-color gem',text:'It needs both of its colors at the same time.',on:L=>Object.values(L.gem).some(g=>g.length>1)},
  81:{name:'Colored glass',text:'Only light of the same color gets through.',on:L=>L.kind.includes(6)},
  121:{name:'Sleeping owl',text:'Don\u2019t let any light touch it. If it wakes up, you have to restart.',on:L=>L.kind.includes(7)}}
};
