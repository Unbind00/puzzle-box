// Monster Match: little monsters put together from parts, so later levels can use ones that look alike. The size of each level and its
// twists are in levels.js, and tune.js is what chose them. Which card goes where is dealt fresh every time.
const Monster={
 // The monsters of level L. The fewer colors, the more of them look alike. The first few are the chameleons. Nobody else has their
 // body, eyes and hat, because their color is no help.
 make(L,r){
  const tints=shuffle([0,1,2,3,4,5,6,7],r).slice(0,L.colors),seen=new Set(),set=[],plain=L.n<16,shape=m=>[m.b,m.e,m.t].join();
  while(set.length<L.pairs){const k=set.length,m={c:tints[k%tints.length],b:Math.floor(r()*4),e:1+Math.floor(r()*3),t:Math.floor(r()*5),m:Math.floor(r()*4)},id=m.c+','+shape(m);
   // on plain levels, no two share a body and a color
   if(seen.has(id)||(plain&&set.some(q=>q.c==m.c&&q.b==m.b))||set.some((q,j)=>(j<L.chameleons||k<L.chameleons)&&shape(q)==shape(m)))continue;seen.add(id);set.push(m)}
  return set},
 draw(m){const c=COL[m.c],d='#231a2e',top=[-22,-21,-22,-22][m.b];
  const body=['<circle r="22"','<rect x="-21" y="-21" width="42" height="43" rx="11"','<path d="M-20 22V-2A20 20 0 0 1 20-2V22L10 15L0 22L-10 15Z"','<path d="M0-22C9-22 23 9 22 16Q21 22 14 22H-14Q-21 22-22 16C-23 9-9-22 0-22Z"'][m.b]+` fill="${c}"/>`;
  const w=m.b==3?6:12,head=['',`<path d="M${-w-5} -12L${-w-7}-31L${-w+6}-17ZM${w+5} -12L${w+7}-31L${w-6}-17Z" fill="#fff0cf" stroke="${d}" stroke-width="1.5" stroke-linejoin="round"/>`,`<path d="M-5-18L-10-31M5-18L10-31" stroke="${c}" stroke-width="3.5"/><circle cx="-10" cy="-31" r="4.500" fill="${d}"/><circle cx="10" cy="-31" r="4.500" fill="${d}"/>`,`<circle cx="${-w-3}" cy="-20" r="8.500" fill="${c}"/><circle cx="${w+3}" cy="-20" r="8.500" fill="${c}"/><circle cx="${-w-3}" cy="-20" r="4" fill="${d}" opacity=".35"/><circle cx="${w+3}" cy="-20" r="4" fill="${d}" opacity=".35"/>`,`<path d="M-9-17L-7-31L-2-22L1-34L5-22L9-30L9-17Z" fill="${d}"/>`][m.t];
  const y=m.b==3?-1:-5,xs={1:[0],2:[-8,8],3:[-11,0,11]}[m.e],q=m.e==1?8.5:m.e==2?6:4.6;
  const eyes=xs.map(x=>`<circle cx="${x}" cy="${y}" r="${q}" fill="#fff"/><circle cx="${x+1}" cy="${y+1}" r="${q*.5}" fill="${d}"/>`).join('');
  const mouth=['<path d="M-7 9Q0 16 7 9" fill="none" stroke="#231a2e" stroke-width="3" stroke-linecap="round"/>','<ellipse cy="12" rx="6" ry="4.500" fill="#231a2e"/>','<path d="M-9 8H9V11Q9 16 4 16H-4Q-9 16-9 11Z" fill="#231a2e"/><path d="M-5 8H-1V12ZM1 8H5V12Z" fill="#fff"/>','<path d="M-7 12H7" stroke="#231a2e" stroke-width="3" stroke-linecap="round"/>'][m.m];
  return head+body+eyes+mouth},
 say:m=>`${NAMES[m.c]} ${['round','square','ghostly','pear-shaped'][m.b]} monster, ${m.e} ${m.e==1?'eye':'eyes'}, ${['bare head','horns','feelers','round ears','spiky hair'][m.t]}`,
 lantern:'<path d="M-9-20Q0-34 9-20" fill="none" stroke="#5a3d10" stroke-width="4"/><rect x="-14" y="-21" width="28" height="7" rx="3" fill="#5a3d10"/><rect x="-12" y="-14" width="24" height="30" fill="#ffc93c"/><path d="M0-9Q9 2 5 9Q0 14-5 9Q-9 2 0-9Z" fill="#f2711c"/><rect x="-16" y="16" width="32" height="8" rx="3" fill="#5a3d10"/>',
 // the one that matches any card, and the mark on a chameleon
 joker:Array.from({length:6},(_,i)=>{const p=k=>[Math.cos(k*Math.PI/3-Math.PI/2),Math.sin(k*Math.PI/3-Math.PI/2)].map(v=>(v*24).toFixed(1)).join(' ');return`<path d="M0 0L${p(i)}A24 24 0 0 1 ${p(i+1)}Z" fill="${['#e23b3b','#f58220','#f7c51e','#2fa64a','#2f6fe0','#8a45c9'][i]}"/>`}).join('')+'<circle cx="-8" cy="-4" r="6.500" fill="#fff"/><circle cx="8" cy="-4" r="6.500" fill="#fff"/><circle cx="-7" cy="-3" r="3.200" fill="#231a2e"/><circle cx="9" cy="-3" r="3.200" fill="#231a2e"/><path d="M-9 9Q0 18 9 9" fill="none" stroke="#231a2e" stroke-width="3.500" stroke-linecap="round"/>',
 swirl:['#e23b3b','#f7c51e','#2f6fe0'].map((c,i)=>`<circle cx="${20+i*5}" cy="${27-i%2*5}" r="4.500" fill="${c}" stroke="#fff" stroke-width="1.200"/>`).join(''),
 // the one that has no match
 grump:'<path d="M-24 18Q-30-4-18-14L-20-27L-9-19L0-29L9-19L20-27L18-14Q30-4 24 18Q0 28-24 18Z" fill="#c43d5b"/><path d="M-17-9L-4-3M17-9L4-3" stroke="#231a2e" stroke-width="4" stroke-linecap="round"/><circle cx="-9" cy="2" r="5" fill="#fff"/><circle cx="9" cy="2" r="5" fill="#fff"/><circle cx="-8" cy="3" r="2.500" fill="#231a2e"/><circle cx="8" cy="3" r="2.500" fill="#231a2e"/><path d="M-9 16Q0 8 9 16" fill="none" stroke="#231a2e" stroke-width="3.500" stroke-linecap="round"/>'
};
// Cards are numbered. Cards 2k and 2k+1 are the two of monster k. After those come the grumps, and then the joker. A position is
// {piles, seen, got, slips, streak, hinted, joker}: piles has the cards of each place from the bottom up, seen the cards that were
// turned over, got the monsters found, streak how many pairs came in a row, hinted the monster that the last hint gave away, and
// joker whether the joker was used.
const Pairs={
 // the level each twist first shows up on
 FROM:{grumps:16,lanterns:36,stacks:51,curtain:76,joker:121,chameleons:161},
 LAST:300,
 // every tenth level is a hard one, and the one after it is a breather
 hard:n=>n>19&&n%10==0,
 // Five hearts, and four from level 101. One less on hard levels, and one more when there are grumps. None on the first five levels, where misses are free.
 hearts(n,grumps){return n<6?0:(n<101?5:4)-(this.hard(n)?1:0)+(grumps?1:0)},
 // Which twists level n has. A new one comes alone. After that, how many come together goes by the level. Breathers have two at
 // most, and hard levels two at least from 70. From 150, there are always stacks or a curtain, except on
 // breathers, and curtains can have stacks behind them. A joker comes with grumps or stacks, so that the cards come out even.
 twists(n){
  const F=this.FROM,t={};if(n<16)return t;for(const k in F)if(F[k]==n){t[k]=1;return t}
  const mix=n<31?[5,15]:n<51?[2,12,6]:n<101?[0,9,8,3]:n<201?[0,6,9,5]:[0,2,10,8],r=rng(n*157+11),open=shuffle(Object.keys(F).filter(k=>F[k]<n),r);
  const many=shuffle(mix.flatMap((c,k)=>Array(c).fill(k)),rng(Math.floor((n-1)/20)*983+mix[1]*41+5))[(n-1)%20],got=open.slice(0,n%10==1?Math.min(many,2):n>69&&n%10==0?Math.max(many,2):many);
  if(n>149&&n%10!=1&&!got.includes('stacks')&&!got.includes('curtain'))got[got.length-1]=r()<.5?'stacks':'curtain';
  if(got.includes('joker')&&!got.includes('grumps')&&!got.includes('stacks'))got[got.length>2?got.findIndex(k=>k!='joker'&&k!='curtain'):got.length]='grumps';
  got.forEach(k=>t[k]=1);return t},
 // A level is written as columns, rows, pairs, grumps, colors, 1 for lanterns, rows behind the curtain, pairs that open it, 1 for a
 // joker, and chameleons. Cards that don't fit on the board go under others. The last pair is the lanterns.
 read(n){const k=n>this.LAST?this.LAST/2+1+(n-this.LAST-1)%(this.LAST/2):n,[cols,rows,pairs,grumps,colors,lanterns,curtain,need,joker,chameleons]=LEVELS[k-1].split('.').map(Number);
  return this.fill({n,cols,rows,pairs,grumps,colors,lanterns,curtain,need,joker,chameleons,key:LEVELS[k-1]})},
 fill(L){L.hearts=this.hearts(L.n,L.grumps);L.streak=L.n>10;L.stacks=2*L.pairs+L.grumps+L.joker-L.cols*L.rows;L.J=L.joker?2*(L.pairs+Math.ceil(L.grumps/2)):-1;return L},
 grump:(L,c)=>c>=2*L.pairs&&c!=L.J,
 joker:(L,c)=>c==L.J,
 lantern:(L,c)=>!!L.lanterns&&c>>1==L.pairs-1,
 chameleon:(L,c)=>c>>1<L.chameleons,
 top:p=>p[p.length-1],
 // how many places are in front of the curtain
 front:L=>(L.rows-L.curtain)*L.cols,
 shut:(L,s)=>L.curtain>0&&s.got.length<L.need,
 hidden(L,s,i){return this.shut(L,s)&&i>=this.front(L)},
 // Deals the cards. Grumps and the joker are never in a stack. With a curtain, enough pairs to open it are in front. There is
 // always a pair to find: taking one never spoils another, so finding whatever is on top until nothing is left shows that a deal
 // can be finished.
 deal(L,r){
  const cells=L.cols*L.rows,F=this.front(L);
  for(;;){const spots=shuffle([...Array(cells).keys()],r),piles=Array.from({length:cells},()=>[]);let k=0;
   for(let g=0;g<L.grumps;g++)piles[spots[k++]].push(2*L.pairs+g);if(L.joker)piles[spots[k++]].push(L.J);
   const free=spots.slice(k),slot=Array.from({length:2*L.pairs},(_,i)=>free[i%free.length]),card=[];
   let ids=shuffle([...Array(2*L.pairs).keys()],r);
   if(L.curtain){const early=shuffle([...Array(L.pairs).keys()],r).slice(0,L.need).flatMap(m=>[2*m,2*m+1]),near=shuffle(slot.map((_,i)=>i).filter(i=>slot[i]<F),r);if(near.length<early.length)continue;
    early.forEach((c,i)=>card[near[i]]=c);ids=ids.filter(c=>!early.includes(c))}
   slot.forEach((p,i)=>piles[p].push(card[i]??ids.pop()));
   if(L.stacks<1&&!L.curtain||this.open(L,piles))return piles}},
 open(L,piles){const at=piles.map(p=>p.length-1),F=this.front(L);let got=0;
  for(;;){const on=new Map();let hit=0;at.forEach((h,i)=>{if(h<0||L.curtain&&got<L.need&&i>=F)return;const c=piles[i][h];if(c>=2*L.pairs)return;const k=c>>1;if(on.has(k)){at[i]--;at[on.get(k)]--;got++;hit=1}else on.set(k,i)});if(got==L.pairs)return true;if(!hit)return false}},
 // is the card on top of place i still to be found, and can it be reached?
 down(L,s,i){const c=this.top(s.piles[i]);return!this.hidden(L,s,i)&&(c==L.J?!s.joker:!s.got.includes(c>>1))},
 // where the match of card c is, or -1 when it is under another card or behind the curtain
 mate(L,s,c){return s.piles.findIndex((p,i)=>this.top(p)==(c^1)&&c<2*L.pairs&&!this.hidden(L,s,i))},
 // the places that two lanterns light up: theirs and all those next to them, where there is something left to find
 around(L,s,two){return s.piles.map((_,i)=>i).filter(i=>this.down(L,s,i)&&two.some(t=>Math.abs(t%L.cols-i%L.cols)<2&&Math.abs((t/L.cols|0)-(i/L.cols|0))<2))},
 // Turns over the card on top of place i. first is the place of the card that is already up, or null. Gives back what came of
 // it: 'up' (one more to go), 'match', 'miss' or 'slip'. A slip is a miss that didn't have to be: the match of the first card
 // had been turned over before, or the grump had. slips counts the hearts it costs: one, or two for a grump.
 // Three pairs in a row win a heart back, and then back is true. With no heart to win, the streak stays full until a miss. A
 // pair that a hint gave away doesn't add to it.
 turn(L,s,i,first){const how=this.flip(L,s,i,first);s.back=false;
  if(how=='match'){if(s.got[s.got.length-1]!==s.hinted)s.streak=Math.min(3,(s.streak||0)+1);if(L.streak&&s.streak>2&&s.slips>0){s.slips--;s.streak=0;s.back=true}}else if(how!='up')s.streak=0;
  return how},
 flip(L,s,i,first){
  const c=this.top(s.piles[i]),met=s.seen.includes(c);if(!met)s.seen.push(c);
  if(first==null){if(!this.grump(L,c))return'up';if(met)s.slips+=2;return met?'slip':'miss'}
  const a=this.top(s.piles[first]);
  if((a^1)==c&&a<2*L.pairs)return this.take(s,a);
  // the joker brings the match of the other card along, even from under a card or behind the curtain
  if((a==L.J||c==L.J)&&!this.grump(L,c)){s.joker=true;return this.take(s,a==L.J?c:a)}
  const cost=met&&this.grump(L,c)?2:this.mate(L,s,a)>=0&&s.seen.includes(a^1)?1:0;s.slips+=cost;return cost?'slip':'miss'},
 take(s,a){s.got.push(a>>1);for(const x of[a,a^1])for(const p of s.piles)if(p.length>1&&p.includes(x))p.splice(p.indexOf(x),1);return'match'},
 // The places a hint shows: the match of the card that is up, or a pair, best one the player has seen before. Empty when the
 // match can't be reached.
 tip(L,s,up){if(up!=null){const m=this.mate(L,s,this.top(s.piles[up]));return m<0?[]:[m]}
  const seen=c=>s.seen.includes(c)?1:0;let best=null,top=-1;s.piles.forEach((p,i)=>{const c=this.top(p);if(c%2||c>=2*L.pairs||!this.down(L,s,i))return;const m=this.mate(L,s,c),q=seen(c)+seen(c^1);if(m>=0&&q>top){top=q;best=[i,m]}});return best||[]},
 won:(L,s)=>s.got.length==L.pairs,
 lost:(L,s)=>!!L.hearts&&s.slips>=L.hearts,
 NEWS:{
  6:{name:'Hearts',text:'A miss costs a heart only if you had already seen the match. Bad luck is free.',on:L=>!!L.hearts},
  11:{name:'Streak',text:'Find three pairs in a row to win a heart back.',on:L=>!!L.streak},
  16:{name:'Grumps',text:'They have no match. Meeting one is free. Waking the same one again costs two hearts.',on:L=>!!L.grumps},
  36:{name:'Lanterns',text:'Match the two lanterns, and the cards around them light up for a moment.',on:L=>!!L.lanterns},
  51:{name:'Stacked cards',text:'There is another card underneath. Match the top one to get to it.',on:L=>L.stacks>0},
  76:{name:'Curtain',text:'Part of the board is hidden. Find enough pairs and the curtain opens.',on:L=>L.curtain>0},
  121:{name:'Joker',text:'It matches any card. That card\u2019s real match joins in, wherever it is.',on:L=>!!L.joker},
  161:{name:'Chameleons',text:'They change color every time. Go by their body, hat and eyes.',on:L=>L.chameleons>0}}
};
