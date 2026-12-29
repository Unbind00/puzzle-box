// Switcheroo: things on a tray.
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
