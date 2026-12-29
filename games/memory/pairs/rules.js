// Pairs: little monsters put together from parts, so later levels can use ones that look alike.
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
