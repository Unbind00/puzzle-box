// Parking jam rules. A lot is {N, cars, rocks, gate, best}. N squares each way. Cars only slide along their own line.
// cars   {x, y, down, len} is where it starts, whether it goes up and down, and its length, plus for some:
//        one   1 or -1: a one-way car, which only ever moves that way
//        tie   the car it is towed with. They always move together
//        out   it has to leave. The first car is red and leaves on the right. A second one is blue and leaves at the
//              bottom, or at the top if up is set
// rocks  squares with a planter
// gate   {car, v}: the red car can only leave while that car is parked at place v
// While playing, p has the place of each car along its line, or GONE.
const Parking={
 GONE:7,
 SQ:'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLM',
 // How a level is written: fewest moves and N | each car's first square and shape (a, b: across, 2 or 3 long; c, d: down,
 // 2 or 3 long), then + or - for one-way | planters | towed pairs | t or b if there is a blue car, for top or bottom | gate car and place
 read(t){
  const[a,cs,rocks,tie,blue,gate]=t.split('|'),N=+a[1],at=c=>this.SQ.indexOf(c),cars=[];
  for(const[,q,s,o]of cs.matchAll(/(.)([a-d])([+-]?)/g)){const k='abcd'.indexOf(s);cars.push({x:at(q)%N,y:at(q)/N|0,down:k>1,len:2+k%2,one:o?+(o+1):0,tie:-1})}
  cars[0].out=true;if(blue){cars[1].out=true;cars[1].up=blue=='t'}
  for(let i=0;i<tie.length;i+=2){const[p,q]=[at(tie[i]),at(tie[i+1])];cars[p].tie=q;cars[q].tie=p}
  return{N,cars,rocks:[...rocks].map(at),gate:gate?{car:at(gate[0]),v:+gate[1]}:null,best:parseInt(a[0],36)}},
 write(L,p,best){const S=this.SQ;return best.toString(36)+L.N+'|'+L.cars.map((c,i)=>S[c.down?p[i]*L.N+c.x:c.y*L.N+p[i]]+'abcd'[(c.down?2:0)+c.len-2]+(c.one?c.one>0?'+':'-':'')).join('')+'|'+L.rocks.map(q=>S[q]).join('')+'|'+L.cars.map((c,i)=>c.tie>i?S[i]+S[c.tie]:'').join('')+'|'+(L.cars[1].out?L.cars[1].up?'t':'b':'')+'|'+(L.gate?S[L.gate.car]+L.gate.v:'')},
 // The levels are ready made, in levels.js, by tune.js. Past the last one, the later half comes round again, turned
 // upside down every other time and always in other colors.
 make(n){
  const E=LOTS.length,half=E>>1,m=n<=E?n:E-half+1+(n-E-1)%half,L=this.read(LOTS[m-1]),N=L.N;L.n=n;L.text=n+':'+LOTS[m-1];
  if(m==n||(n-E-1)/half&1)return L;
  for(const c of L.cars){if(c.down){c.y=N-c.len-c.y;c.one=-c.one;if(c.out)c.up=!c.up}else c.y=N-1-c.y}
  L.rocks=L.rocks.map(q=>(N-1-(q/N|0))*N+q%N);if(L.gate&&L.cars[L.gate.car].down)L.gate.v=N-L.cars[L.gate.car].len-L.gate.v;
  return L},
 start:L=>L.cars.map(c=>c.down?c.y:c.x),
 grid(L,p){const N=L.N,g=new Int8Array(N*N).fill(-1);for(const q of L.rocks)g[q]=99;L.cars.forEach((c,i)=>{if(p[i]!=this.GONE)for(let k=0;k<c.len;k++)g[c.down?(p[i]+k)*N+c.x:c.y*N+p[i]+k]=i});return g},
 team:(L,i)=>L.cars[i].tie<0?[i]:[i,L.cars[i].tie],
 // the lowest and highest place car i can slide to, together with a car it is towed with
 room(L,p,i,g=this.grid(L,p)){
  const N=L.N,me=L.cars[i],T=this.team(L,i),can=(d,k)=>{for(const j of T){const c=L.cars[j],v=d<0?p[j]-k:p[j]+c.len-1+k;if(v<0||v>=N)return false;const at=g[c.down?v*N+c.x:c.y*N+v];if(at>=0&&!T.includes(at))return false}return true};
  let a=0,b=0;if(me.one<=0)while(can(-1,a+1))a++;if(me.one>=0)while(can(1,b+1))b++;return[p[i]-a,p[i]+b]},
 open:(L,p)=>!L.gate||p[L.gate.car]==L.gate.v,
 // the lot after car i slides to place v. A car that reaches its way out leaves at once
 go(L,p,i,v){const t=p.slice(),d=v-p[i];for(const j of this.team(L,i))t[j]+=d;
  if(t[0]==L.N-L.cars[0].len&&this.open(L,t))t[0]=this.GONE;const b=L.cars[1];if(b.out&&t[1]==(b.up?0:L.N-b.len))t[1]=this.GONE;return t},
 moves(L,p){const g=this.grid(L,p),o=[];for(let i=0;i<p.length;i++){if(p[i]==this.GONE||L.cars[i].tie>=0&&L.cars[i].tie<i)continue;const[a,b]=this.room(L,p,i,g);for(let v=a;v<=b;v++)if(v!=p[i])o.push([i,v])}return o},
 won(L,p){return p[0]==this.GONE&&(!L.cars[1].out||p[1]==this.GONE)},
 key(p){let k=0;for(const v of p)k=k*8+v;return k},
 // shortest way to finish, as [car, new place] steps, or null when there is none
 solve(L,p0){const seen=new Map([[this.key(p0),null]]),q=[p0];
  for(let h=0;h<q.length;h++){const p=q[h],from=this.key(p);if(this.won(L,p)){const o=[];for(let k=from,s;s=seen.get(k);k=s[0])o.unshift(s[1]);return o}
   for(const m of this.moves(L,p)){const t=this.go(L,p,m[0],m[1]),k=this.key(t);if(!seen.has(k)){seen.set(k,[from,m]);q.push(t)}}}
  return null},
 // Whether nobody can get out from p any more. Only a one-way car can cause that. null when there is too much to try.
 dead(L,p){return L.cars.some(c=>c.one)?!this.solve(L,p):false},
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>=20&&n%10==0,
 // New twists: the level each one starts on, its name, what to say about it, and whether level L has it. The first time a
 // player meets one, a card explains it. The pictures are in shared/twists.js.
 NEWS:{
  16:{name:'Planters',text:'They never move, so work around them.',on:L=>L.rocks.length>0},
  31:{name:'One-way cars',text:'They only drive the way the arrow points, and can\u2019t back up.',on:L=>L.cars.some(c=>c.one)},
  51:{name:'Towed cars',text:'Two cars joined by a bar move together. Both need room.',on:L=>L.cars.some(c=>c.tie>=0)},
  81:{name:'Two cars out',text:'The blue striped car has to leave too, by its own exit.',on:L=>!!L.cars[1].out},
  121:{name:'Gate',text:'Park the key car on the key spot to open the exit for the red car.',on:L=>!!L.gate}}
};
