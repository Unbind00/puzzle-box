// Pictures and level makers for the Memory Box games.
const NAMES=['red','blue','yellow','green','purple','orange','teal','pink','brown','lime','cream','grey'];

// ---- Pairs: little monsters put together from parts, so later levels can use ones that look alike.
const Monster={
 make(n,r){
  const [cols,rows]=n<2?[2,3]:n<4?[3,4]:n<8?[4,4]:n<14?[4,5]:n<22?[5,6]:n<32?[6,6]:[6,7],k=cols*rows/2;
  const tints=shuffle([0,1,2,3,4,5,6,7],r).slice(0,n<8?8:n<16?5:n<30?4:3),seen=new Set(),set=[];
  while(set.length<k){const m={c:tints[set.length%tints.length],b:Math.floor(r()*4),e:1+Math.floor(r()*3),t:Math.floor(r()*5),m:Math.floor(r()*4)},id=[m.c,m.b,m.e,m.t].join();
   // while there are few cards, no two share a body and a colour
   if(seen.has(id)||(n<14&&set.some(q=>q.c==m.c&&q.b==m.b)))continue;seen.add(id);set.push(m)}
  return{cols,rows,set,deck:shuffle([...set.keys(),...set.keys()],r)};
 },
 draw(m){const c=COL[m.c],d='#231a2e',top=[-22,-21,-22,-22][m.b];
  const body=['<circle r="22"','<rect x="-21" y="-21" width="42" height="43" rx="11"','<path d="M-20 22V-2A20 20 0 0 1 20-2V22L10 15L0 22L-10 15Z"','<path d="M0-22C9-22 23 9 22 16Q21 22 14 22H-14Q-21 22-22 16C-23 9-9-22 0-22Z"'][m.b]+` fill="${c}"/>`;
  const w=m.b==3?6:12,head=['',`<path d="M${-w-5} -12L${-w-7}-31L${-w+6}-17ZM${w+5} -12L${w+7}-31L${w-6}-17Z" fill="#fff0cf" stroke="${d}" stroke-width="1.5" stroke-linejoin="round"/>`,`<path d="M-5-18L-10-31M5-18L10-31" stroke="${c}" stroke-width="3.5"/><circle cx="-10" cy="-31" r="4.500" fill="${d}"/><circle cx="10" cy="-31" r="4.500" fill="${d}"/>`,`<circle cx="${-w-3}" cy="-20" r="8.500" fill="${c}"/><circle cx="${w+3}" cy="-20" r="8.500" fill="${c}"/><circle cx="${-w-3}" cy="-20" r="4" fill="${d}" opacity=".35"/><circle cx="${w+3}" cy="-20" r="4" fill="${d}" opacity=".35"/>`,`<path d="M-9-17L-7-31L-2-22L1-34L5-22L9-30L9-17Z" fill="${d}"/>`][m.t];
  const y=m.b==3?-1:-5,xs={1:[0],2:[-8,8],3:[-11,0,11]}[m.e],q=m.e==1?8.5:m.e==2?6:4.6;
  const eyes=xs.map(x=>`<circle cx="${x}" cy="${y}" r="${q}" fill="#fff"/><circle cx="${x+1}" cy="${y+1}" r="${q*.5}" fill="${d}"/>`).join('');
  const mouth=['<path d="M-7 9Q0 16 7 9" fill="none" stroke="#231a2e" stroke-width="3" stroke-linecap="round"/>','<ellipse cy="12" rx="6" ry="4.500" fill="#231a2e"/>','<path d="M-9 8H9V11Q9 16 4 16H-4Q-9 16-9 11Z" fill="#231a2e"/><path d="M-5 8H-1V12ZM1 8H5V12Z" fill="#fff"/>','<path d="M-7 12H7" stroke="#231a2e" stroke-width="3" stroke-linecap="round"/>'][m.m];
  return head+body+eyes+mouth},
 say:m=>`${NAMES[m.c]} monster, ${m.e} ${m.e==1?'eye':'eyes'}, ${['bare head','horns','feelers','round ears','spiky hair'][m.t]}`
};

// ---- What changed?: things on a tray.
const w='#fff',b='#4a2a16',THINGS=[
 ['cup',c=>`<path d="M9-6H12Q17-6 17-1T12 4H9" fill="none" stroke="${c}" stroke-width="4"/><path d="M-14-11H10V6Q10 14 2 14H-6Q-14 14-14 6Z" fill="${c}"/><path d="M-9-5V5" stroke="${w}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`],
 ['key',c=>`<circle cx="-8" r="7.500" fill="none" stroke="${c}" stroke-width="5.500"/><path d="M0 0H17M10 0V8M16 0V7" stroke="${c}" stroke-width="5"/>`],
 ['ball',c=>`<circle r="15" fill="${c}"/><path d="M-14-4Q0 5 14-4M-12 8Q0 15 12 8" fill="none" stroke="${w}" stroke-width="4"/>`],
 ['apple',c=>`<path d="M0-6C-6-12-17-8-15 3C-14 12-6 17 0 14C6 17 14 12 15 3C17-8 6-12 0-6Z" fill="${c}"/><path d="M0-6Q0-13 4-16" fill="none" stroke="${b}" stroke-width="3"/><path d="M4-11Q10-18 15-13Q10-7 4-11Z" fill="#3a9a4a"/>`],
 ['book',c=>`<rect x="-13" y="-16" width="27" height="32" rx="3" fill="${c}"/><path d="M-7-16V16" stroke="#000" stroke-opacity=".28" stroke-width="3"/><rect x="-2" y="-10" width="11" height="6" rx="1.500" fill="${w}"/>`],
 ['fish',c=>`<path d="M7 0L18-10V10Z" fill="${c}"/><ellipse cx="-3" rx="14" ry="10" fill="${c}"/><circle cx="-10" cy="-3" r="3" fill="${w}"/><circle cx="-10.500" cy="-3" r="1.500" fill="#111"/><path d="M-3-6Q1 0-3 6" fill="none" stroke="${w}" stroke-width="2.500" opacity=".7"/>`],
 ['mushroom',c=>`<path d="M-7 1H7L5 15H-5Z" fill="#fbeed3" stroke="${b}" stroke-opacity=".25"/><path d="M-17 3A17 18 0 0 1 17 3Z" fill="${c}"/><g fill="${w}"><circle cx="-7" cy="-4" r="3"/><circle cx="3" cy="-9" r="3"/><circle cx="10" cy="-2" r="2.500"/></g>`],
 ['umbrella',c=>`<path d="M0-1V11Q0 16 4.500 16T9 11" fill="none" stroke="${b}" stroke-width="3.500"/><path d="M-18 1A18 17 0 0 1 18 1Q12-4 6 1Q0-4-6 1Q-12-4-18 1Z" fill="${c}"/>`],
 ['bell',c=>`<circle cy="13" r="4" fill="${b}"/><path d="M-15 11Q-10 6-10-3A10 11 0 0 1 10-3Q10 6 15 11Z" fill="${c}"/><path d="M-5-4Q-5-9-1-10" fill="none" stroke="${w}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`],
 ['sock',c=>`<path d="M-9-16H6V1L13 6Q18 12 11 16H0Q-9 15-9 5Z" fill="${c}"/><path d="M-9-11H6" stroke="${w}" stroke-width="4"/>`],
 ['candle',c=>`<path d="M0-17Q7-9 0-5Q-7-9 0-17Z" fill="#ff9a1f" stroke="${b}" stroke-opacity=".3"/><rect x="-7" y="-4" width="14" height="20" rx="2" fill="${c}"/><path d="M-3-4V3" stroke="${w}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`],
 ['house',c=>`<rect x="-12" y="-4" width="24" height="19" fill="#fbeed3" stroke="${b}" stroke-opacity=".3"/><path d="M-18-2L0-17L18-2Z" fill="${c}"/><rect x="-4" y="3" width="8" height="12" fill="${c}"/>`],
 ['plant',c=>`<path d="M0 4Q-16 0-13-14Q0-11 0 4Q0-11 13-14Q16 0 0 4Z" fill="#3a9a4a"/><path d="M-10 3H10L7 16H-7Z" fill="${c}"/>`],
 ['hat',c=>`<rect x="-18" y="6" width="36" height="7" rx="3.500" fill="${c}"/><path d="M-10 7L-11-14H11L10 7Z" fill="${c}"/><path d="M-10 3H10" stroke="#000" stroke-opacity=".45" stroke-width="5"/>`],
 ['gift',c=>`<rect x="-14" y="-7" width="28" height="23" rx="2" fill="${c}"/><path d="M0-7V16M-14 3H14" stroke="${w}" stroke-width="5"/><path d="M0-8Q-11-19-9-9ZM0-8Q11-19 9-9Z" fill="${w}" stroke="${b}" stroke-opacity=".3"/>`],
 ['boat',c=>`<path d="M-1-17V2H-14Z" fill="${w}" stroke="${b}" stroke-opacity=".3"/><path d="M2-13V2H12Z" fill="#fbeed3" stroke="${b}" stroke-opacity=".3"/><path d="M-17 5H17L11 15H-11Z" fill="${c}"/>`]];
const Tray={
 tints:[0,1,3,4,5,6,7,8],
 make(n,r){
  const [cols,rows]=n<4?[3,3]:n<10?[3,4]:n<20?[4,4]:[4,5],many=Math.min(cols*rows-(n<20?2:3),4+Math.floor(n/2.2));
  const slots=Array(cols*rows).fill(null),where=shuffle([...slots.keys()],r).slice(0,many),kinds=shuffle([...THINGS.keys()],r);
  where.forEach((s,i)=>slots[s]={k:kinds[i%kinds.length],c:this.tints[Math.floor(r()*this.tints.length)]});
  return{cols,rows,slots};
 },
 // Makes one change. Returns the new tray, the places that count as right, and what to say.
 change(T,n,r){
  const s=T.slots.map(x=>x&&{...x}),full=s.map((x,i)=>x?i:-1).filter(i=>i>=0),gap=s.map((x,i)=>x?-1:i).filter(i=>i>=0),any=a=>a[Math.floor(r()*a.length)];
  const kinds=['gone','new','other'];if(n>3)kinds.push('moved','moved');if(n>7)kinds.push('swap','swap');if(n>11)kinds.push('paint','paint');
  const free=[...THINGS.keys()].filter(k=>!s.some(x=>x&&x.k==k)),name=i=>THINGS[s[i].k][0];
  for(;;){const t=any(kinds),i=any(full);
   if(t=='gone'&&full.length>3){const say=`The ${name(i)} is gone.`;s[i]=null;return{t,slots:s,spots:[i],say}}
   if(t=='new'&&gap.length>1&&free.length){const j=any(gap);s[j]={k:any(free),c:any(this.tints)};return{t,slots:s,spots:[j],say:`The ${name(j)} is new.`}}
   if(t=='other'&&free.length){const a=name(i);s[i]={k:any(free),c:s[i].c};return{t,slots:s,spots:[i],say:`The ${a} turned into a different thing.`}}
   if(t=='moved'&&gap.length){const j=any(gap),say=`The ${name(i)} moved.`;s[j]=s[i];s[i]=null;return{t,slots:s,spots:[i,j],say}}
   if(t=='swap'){const j=any(full);if(i==j||(s[i].k==s[j].k&&s[i].c==s[j].c))continue;const say=`The ${name(i)} and the ${name(j)} swapped places.`;[s[i],s[j]]=[s[j],s[i]];return{t,slots:s,spots:[i,j],say}}
   if(t=='paint'){const c=any(this.tints.filter(c=>c!=s[i].c)),say=`The ${name(i)} was ${NAMES[s[i].c]} before.`;s[i].c=c;return{t,slots:s,spots:[i],say}}
  }
 }
};

// ---- Echo: how many tiles, how long, how fast.
const Echo={
 level(n){const pads=n<7?4:n<16?6:n<28?9:12,goal=n<7?3+Math.floor(n*.6):n<16?5+Math.floor((n-7)/3):n<28?5+Math.floor((n-16)/3):Math.min(12,6+Math.floor((n-28)/5));
  return{pads,cols:pads<9?2:3,goal,start:Math.max(2,goal-2),on:Math.max(260,540-n*8)}},
 tune(L,r){const s=[];while(s.length<L.goal){const p=Math.floor(r()*L.pads);if(p==s[s.length-1]&&(r()<.7||p==s[s.length-2]))continue;s.push(p)}return s}
};

// ---- Way back: a route over lily pads that never doubles back beside itself.
const Way={
 level(n){const[cols,rows]=[[3,3],[3,4],[4,4],[4,5],[5,5],[5,6],[6,6],[6,7]][Math.min(7,Math.floor((n-1)/4))];return{cols,rows,len:Math.min(17,Math.floor(cols*rows*.48),4+Math.floor(n*.35)),hop:Math.max(230,540-n*9)}},
 near(L,c){const x=c%L.cols,y=c/L.cols|0,o=[];if(x)o.push(c-1);if(x<L.cols-1)o.push(c+1);if(y)o.push(c-L.cols);if(y<L.rows-1)o.push(c+L.cols);return o},
 route(L,r){for(;;){const p=[Math.floor(r()*L.cols*L.rows)];
  while(p.length<L.len){const o=this.near(L,p[p.length-1]).filter(c=>!p.includes(c)&&this.near(L,c).filter(q=>p.includes(q)).length==1);if(!o.length)break;p.push(o[Math.floor(r()*o.length)])}
  if(p.length==L.len)return p}}
};

// ---- Number flash: numbers in random places. From level 9, some levels skip numbers, so counting on won't help.
const Flash={
 level(n){const many=Math.min(15,4+Math.floor(n*.28)),[cols,rows]=many<6?[3,4]:many<9?[4,5]:[5,6];return{many,cols,rows,skip:n>8&&n%3==0,time:Math.max(330,720-n*9)}},
 lay(L,round,r){const k=Math.max(3,L.many-2+round-1),where=shuffle([...Array(L.cols*L.rows).keys()],r).slice(0,k);let v=0;return where.map(c=>({c,v:v+=L.skip?1+Math.floor(r()*5):1}))}
};

// ---- Shell game: where the cups stand, and how they get shuffled. A move is a list of loops, and each cup in a loop goes to the next place.
const Shells={
 spots:{3:[[60,150],[180,150],[300,150]],4:[[105,90],[255,90],[105,250],[255,250]],5:[[60,90],[180,90],[300,90],[120,250],[240,250]],6:[[60,90],[180,90],[300,90],[60,250],[180,250],[300,250]]},
 level(n){return{cups:n<6?3:n<14?4:n<26?5:6,moves:Math.min(17,3+Math.floor(n*.35)),balls:n>17&&n%2==0?2:1,time:Math.max(200,620-n*12),double:n>9,loop:n>15}},
 deal(L,round,r){const N=L.cups,balls=shuffle([...Array(N).keys()],r).slice(0,L.balls),moves=[];let last='';
  while(moves.length<L.moves+round-1){const p=shuffle([...Array(N).keys()],r),q=r(),m=L.loop&&q<.2?[p.slice(0,3)]:L.double&&N>3&&q<.45?[p.slice(0,2),p.slice(2,4)]:[p.slice(0,2)],k=JSON.stringify(m.map(c=>[...c].sort()).sort());
   if(k==last||(!moves.length&&!m.flat().some(s=>balls.includes(s))))continue;last=k;moves.push(m)}
  return{balls,moves}}
};
