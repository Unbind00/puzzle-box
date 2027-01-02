// Echo: patterns that grow a step each round, and the twists that come in along the way. How much there is to remember on each
// level is set by aim, and the length of the pattern follows from that. The pattern itself is made fresh every time.
const Echo={
 // the level each twist first shows up on. The first three are signs in the pattern, the others change how it is answered
 FROM:{doubles:11,pairs:26,encore:101,moves:46,back:71,trade:131},
 MOST:9, // the most steps in a pattern. Hard levels can have one more
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 easy:n=>n>20&&n%10==1,
 hearts:n=>n<6?0:3,
 line(p,n){for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(n-a)/(b-a)}return p[p.length-1][1]},
 // how much there is to remember on level n, where 1 is one plain step. See load
 aim(n){return this.line([[1,2.8],[5,5],[15,6.3],[30,7],[60,7.7],[100,8.5],[160,9.4],[250,10.4]],n)+(this.NEWS[n]&&n>6?-1.3:this.easy(n)?-1.3:this.hard(n)?.9:n>20&&n%10==5?.3:0)},
 // Which twists level n has. A new one comes alone. After that, there are more signs as the levels go up, and never more than one
 // of the twists that change the answer. An encore and a backwards finale don't come together either, because nobody could say
 // which way round the encore goes. Breathers have fewer, and hard levels always have one of each kind once there are some.
 twists(n){
  const F=this.FROM,t={};for(const k in F)if(F[k]==n){t[k]=1;return t}
  const r=rng(n*157+11),open=l=>shuffle(l.filter(k=>F[k]<n),r),bag=(l,s)=>shuffle(l,rng(Math.floor(n/10)*983+s))[n%10];
  let signs=open(['doubles','pairs','encore']),rules=open(['moves','back','trade']);
  let a=bag(n<26?[0,0,1,1,1,1,1,1,1,1]:n<46?[0,1,1,1,1,1,1,1,2,2]:n<101?[0,0,1,1,1,1,1,1,2,2]:n<161?[0,1,1,1,1,1,1,2,2,2]:[1,1,1,2,2,2,2,2,2,3],5),b=bag(n<161?[0,0,0,0,0,1,1,1,1,1]:[0,0,0,1,1,1,1,1,1,1],41);
  if(this.hard(n)){const l=['moves','back','trade'].filter(k=>F[k]<n);rules=[l[n/10%l.length]].filter(Boolean); // hard levels take turns
   b=1;a=Math.max(a,n<101?1:2)}
  rules=rules.slice(0,b);if(rules[0]=='back')signs=signs.filter(k=>k!='encore');
  if(this.easy(n))a=Math.min(a,(n<161?1:2)-rules.length);
  if(n>100&&!a&&!rules.length)a=1;
  for(const k of[...signs.slice(0,a),...rules])t[k]=1;return t},
 level(n){
  const t=this.twists(n),r=rng(n*7919+3),first=n>6&&!!this.NEWS[n],pads=n<8?4:n<61?6:9;
  const L={n,pads,cols:pads<9?2:3,first,hearts:this.hearts(n),on:Math.round(this.line([[1,540],[50,430],[150,370],[300,340]],n)),
   doubles:0,pairs:0,encore:t.encore?1:0,moves:t.moves?n>150&&(this.hard(n)||r()<.4)?2:1:0,back:t.back?1:0,trade:t.trade?1:0,aim:this.aim(n)};
  // Every length and number of signs is tried. Any of those that come close to what there should be to remember will do, so that
  // levels with the same twists still differ. At least half of the steps are plain ones.
  const many=on=>!on?[0]:first?[1]:n<161?[1,2]:[1,2,3],all=[];
  for(const doubles of many(t.doubles))for(const pairs of many(t.pairs))for(let goal=first?4:3;goal<=this.MOST+(this.hard(n)?1:0);goal++){
   if(doubles+pairs+L.encore>goal/2||L.encore&&goal<6)continue;
   const M=this.size({...L,doubles,pairs},goal);let sum=0,got=0;for(let i=0;i<40;i++){const p=this.raw(M,r);if(p){sum+=this.load(M,p);got++}}
   if(got)all.push([Math.abs(sum/got-L.aim),M])}
  all.sort((x,y)=>x[0]-y[0]);const near=all.filter(x=>x[0]<Math.max(.35,all[0][0]+.01));return near[Math.floor(r()*near.length)][1]},
 // the same level with a pattern of another length. The first round plays start steps, and each round after that adds one
 size(L,goal){const rounds=Math.min(this.hard(L.n)&&L.n>50?4:3,goal-1);return{...L,goal,rounds,start:goal-rounds+1}},
 // A pattern and the colors that trade jobs, or null when it came out badly. A step is {t:[tile]}, {t:[tile],x:2} for a double tap,
 // {t:[tile,tile]} for two at once, or {e:1} for the encore.
 raw(L,r){
  const kind=Array(L.goal).fill(''),spots=from=>shuffle([...kind.keys()].filter(i=>i>=from&&!kind[i]&&(!L.first||i<L.start)),r);
  if(L.encore)kind[L.first?3:spots(3)[0]]='e';
  for(const i of spots(L.first?1:0).slice(0,L.doubles))kind[i]='x';for(const i of spots(L.first?1:0).slice(0,L.pairs))kind[i]='p';
  const seq=[],tile=()=>Math.floor(r()*L.pads);let old=[];
  for(const k of kind){if(k=='e'){if(seq.length<3||seq[seq.length-3].t.some(a=>old.includes(a)))return null;seq.push({e:1});continue}
   let a=tile(),b;while(old.includes(a)&&(L.doubles||L.pairs||L.encore||r()<.8))a=tile();
   if(k=='p'){do b=tile();while(b==a||old.includes(b))}
   old=b==null?[a]:[a,b];seq.push(k=='x'?{t:old,x:2}:{t:old})}
  let trade=null;if(L.trade){const has=(s,c)=>s.t&&s.t.includes(c),ok=[];
   for(let a=0;a<L.pads;a++)for(let b=a+1;b<L.pads;b++)if(seq.filter(s=>has(s,a)||has(s,b)).length>1&&seq.slice(0,L.start).some(s=>has(s,a)||has(s,b))&&!seq.some(s=>has(s,a)&&has(s,b)))ok.push([a,b]);
   if(!ok.length)return null;trade=ok[Math.floor(r()*ok.length)]}
  const p={seq,trade};if(L.back){const x=this.answer({...L,back:0},p,L.goal),y=this.answer(L,p,L.goal);if(JSON.stringify(x)==JSON.stringify(y))return null}
  return p},
 // How much there is to remember in a pattern. Going straight back to a tile is easier than a new one, two at once is less than
 // two steps, and an encore is hardly more than one. The guesses are only good for comparing levels with each other.
 load(L,{seq,trade}){let c=0;const one=(i,j)=>seq[j]&&seq[j].t&&seq[i].t.length==1&&seq[j].t.length==1&&seq[i].t[0]==seq[j].t[0];
  seq.forEach((s,i)=>{c+=s.e?1.2:s.t.length>1?1.7:one(i,i-1)?.4:one(i,i-2)?.7:1;if(s.x)c+=.35;if(trade&&s.t&&s.t.some(k=>trade.includes(k)))c+=.25});
  return(c+L.moves*.7+(L.trade?.5:0))*(L.back?1.18:1)*(1+.06*Math.log2(L.pads/4))*(1+.12*(540-L.on)/280)},
 // a new pattern: the one out of a handful that comes closest to what the level should be
 deal(L,r){let best,off=99;for(let k=0;k<12;){const p=this.raw(L,r);if(!p)continue;k++;const d=Math.abs(this.load(L,p)-L.aim);if(d<off){off=d;best=p}}return best},
 last:(L,len)=>len==L.goal,
 // What to tap when the pattern is len steps long: a list of steps, each with the tiles it takes.
 answer(L,{seq,trade},len){const swap=k=>!trade?k:k==trade[0]?trade[1]:k==trade[1]?trade[0]:k,
   one=s=>Array.from({length:s.x||1},()=>s.t.map(swap)),out=seq.slice(0,len).flatMap((s,i)=>s.e?seq.slice(i-3,i).flatMap(one):one(s));
  return L.back&&this.last(L,len)?out.reverse():out},
 // Tiles trade places before the round that plays len steps. At least one of each two is in the pattern. Gives back the ones that moved.
 move(L,s,len,r){const used=new Set(s.seq.slice(0,len).flatMap(x=>x.t||[])),all=shuffle([...s.place.keys()],r),moved=[];
  for(let k=0;k<L.moves;k++){const a=all.find(i=>used.has(i)&&!moved.includes(i)),b=all.find(i=>i!=a&&!moved.includes(i));if(a==null||b==null)break;[s.place[a],s.place[b]]=[s.place[b],s.place[a]];moved.push(a,b)}
  return moved},
 lost:(L,s)=>!!L.hearts&&s.slips>=L.hearts,
 NEWS:{
  6:{name:'Hearts',text:'You have three hearts for the whole level. A slip costs one, and the round plays again.',on:L=>!!L.hearts},
  11:{name:'Double tap',text:'A tile with \u00d72 on it counts twice. Tap it two times.',on:L=>!!L.doubles},
  26:{name:'Two at once',text:'Two tiles light up together. Tap both, in any order.',on:L=>!!L.pairs},
  46:{name:'Moving tiles',text:'Tiles trade places between rounds. Follow the colors, not the spots.',on:L=>!!L.moves},
  71:{name:'Backwards finale',text:'In the last round, tap the whole pattern from the end to the start.',on:L=>!!L.back},
  101:{name:'Encore',text:'When this sign flashes, the last three steps come again. Tap them one more time.',on:L=>!!L.encore},
  131:{name:'Trading jobs',text:'Two colors swap jobs. When one of them lights up, tap the other one.',on:L=>!!L.trade}}
};
