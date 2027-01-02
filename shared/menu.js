// Draws the home page, the page inside one box (data-box on the body) or the progress page (data-page), from the list in games.js.
{
// a game's folder is inside its box's folder, and is its name in lower case, with dashes for spaces
const folder=(g,b=box)=>'games/'+b.id+'/'+g.name.toLowerCase().replace(/ /g,'-')+'/',read=k=>{try{return JSON.parse(localStorage.getItem(k+'-v1'))||{}}catch{return{}}};
const live=b=>b.games.filter(g=>!g.soon),solved=list=>list.reduce((n,g)=>n+(read(g.id).done||[]).length,0),count=(n,w)=>`${n.toLocaleString()} ${w}${n==1?'':'s'}`;
const SHAPE={circle:0,square:1,triangle:2,star:3,diamond:4,heart:5,hexagon:9},SIDE=['52,29,-52,29,0,-58','52,29,0,58,-52,-29','52,-29,0,58,0,0'];
const sign=(k,f)=>k=='eyes'?`<circle cx="-14" cy="-6" r="13" fill="${f}"/><circle cx="14" cy="-6" r="13" fill="${f}"/><circle cx="-11" cy="-4" r="6" fill="#231a2e"/><circle cx="17" cy="-4" r="6" fill="#231a2e"/><path d="M-14 18Q0 30 14 18" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/>`
 :k in SHAPE?`<path d="${MARK[SHAPE[k]]}" transform="scale(3)" fill="${f}"/>`:`<text y="21.600" text-anchor="middle" font-family="Digits,Nunito,system-ui" font-weight="900" font-size="60" fill="${f}">${k}</text>`;
const block=b=>`<svg class="block" viewBox="-56 -62 112 124" aria-hidden="true">${b.block.map(([back,k,f],i)=>`<g transform="matrix(${SIDE[i]})"><path d="M0 0H1V1H0Z" fill="${back}"/><g transform="translate(.5 .5) scale(.0125)">${sign(k,f)}</g></g>`).join('')}<path d="M0-58L52-29V29L0 58L-52 29V-29ZM-52-29L0 0L52-29M0 0V58" fill="none" stroke="#16181d" stroke-width="4.500" stroke-linejoin="round"/></svg>`;
const icon=id=>`<svg class="ico" viewBox="-40 -40 80 80" aria-hidden="true"><rect x="-40" y="-40" width="80" height="80" rx="18" fill="${ICONS[id].tile}"/>${ICONS[id].art}</svg>`;
const tags=(a,c='')=>a.length?`<ul class="${c}">${a.map(t=>`<li>${t}</li>`).join('')}</ul>`:'',pills=p=>p.length?`<ul>${p.map(k=>`<li class="pill ${k}">${PILLS[k]}</li>`).join('')}</ul>`:'',paint=x=>`style="--c:${x.back};--i:${x.ink}"`;
const box=BOXES.find(b=>b.id==document.body.dataset.box),nav=document.querySelector('nav');
// The progress page: a bar graph of the levels completed in every game, most first. Each row fills up with the game's color, and the
// longest one is full. The label is there twice: on top of the color it is in the game's ink, and next to it in white.
const progress=document.body.dataset.page=='progress';
const ranks=()=>{
 const all=BOXES.flatMap(b=>live(b).map(g=>({b,g,level:+read(g.id).level||1,done:solved([g])}))).sort((a,b)=>b.done-a.done||b.level-a.level),most=all[0].done;
 $('totals').textContent='Total levels completed: '+all.reduce((n,x)=>n+x.done,0).toLocaleString();
 nav.innerHTML=all.map(({b,g,done})=>{const label=`<b>${g.name}</b><i>${done.toLocaleString()}</i>`;
  return`<a href="${folder(g,b)}" class="${done?'':'none'}" aria-label="${g.name}, ${count(done,'level')} completed" style="--c:${g.bar||g.back};--i:${g.ink}">${icon(g.id)}<div class="row">${label}${done?`<div class="row fill" style="--w:${Math.max(2,done/most*100)}%">${label}</div>`:''}</div></a>`}).join('')};
const show=()=>{
 if(progress)return ranks();
 if(!box){nav.style.setProperty('--n',BOXES.length);nav.classList.toggle('many',BOXES.length>3);
  nav.innerHTML=`<a class="mine" href="progress.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V12M12 21V3M20 21V8" fill="none" stroke="#ffd45c" stroke-width="5" stroke-linecap="round"/></svg><b>Your progress</b><svg class="go" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2L10 10L2 18" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`+BOXES.map(b=>`<a href="${b.id}.html" ${paint(b)}><div><h2>${b.name}</h2><p>${b.about}</p>${tags([count(live(b).length,'game'),solved(live(b)).toLocaleString()+' completed'])}</div>${block(b)}</a>`).join('');return}
 $('totals').innerHTML=tags([count(live(box).length,'game'),count(solved(live(box)),'level')+' completed']);
 nav.innerHTML=box.games.map(g=>{const d=read(g.id),t=g.soon?'section':'a';
  return`<${t} ${g.soon?`aria-label="${g.name}, coming soon"`:`href="${folder(g)}"`} ${paint(g)}><div><h2>${g.name}</h2><p>${g.about}</p>${pills([...g.soon?['soon']:[],...g.pills||[]])}${tags(g.soon?[]:['Level '+(+d.level||1).toLocaleString(),solved([g]).toLocaleString()+' completed'],'stats')}</div>${icon(g.id)}</${t}>`}).join('')};
show();addEventListener('pageshow',e=>{if(e.persisted)show()});
// Two cards on the home page, one after the other and never both at once. The note that this is a beta shows each time the app
// is opened or refreshed, but not on the way back from a game. Then comes the What's new card, from the list in updates.js. It opens by itself once after an update, and from its
// button. Both show the same list, with what the player hasn't seen yet under Latest, in a card that is always the same size and
// scrolls inside. Someone new to the app doesn't get it by itself, because everything is new to them.
if(!box&&!progress){
 const KEY='puzzle-box-seen',last=UPDATES[0].n;let seen=last;
 try{const s=localStorage.getItem(KEY);seen=s!=null?+s||0:BOXES.some(b=>b.games.some(g=>localStorage.getItem(g.id+'-v1')))?0:last;localStorage.setItem(KEY,seen)}catch{seen=last}
 const row=([id,text])=>{const b=BOXES.find(b=>b.games.some(g=>g.id==id)),g=b.games.find(g=>g.id==id);
  return`<a href="${folder(g,b)}" ${paint(g)}>${icon(id)}<span><b>${g.name}</b>${text}</span><svg class="go" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2L10 10L2 18" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`};
 // something new that isn't about one game: looks the same, but there is nothing to open
 const more=text=>`<div class="more"><i class="ico"><svg viewBox="-40 -40 80 80" aria-hidden="true"><rect x="-40" y="-40" width="80" height="80" rx="18" fill="#16181d"/><path d="M0-25V6" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cy="25" r="7.500" fill="#fff"/></svg></i><span><b>Across the box</b>${text}</span></div>`;
 document.querySelector('header div').insertAdjacentHTML('beforeend','<button id="new">What\u2019s new</button>');
 const card=(id,title,inside)=>{document.body.insertAdjacentHTML('beforeend',`<dialog id="${id}" class="card" aria-labelledby="${id}h"><h2 id="${id}h">${title}</h2><section>${inside}</section><button autofocus>Got it</button></dialog>`);
  const d=$(id),c={open(){if(d.showModal)d.showModal();else{d.classList.add('old');d.setAttribute('open','')}d.querySelector('section').scrollTop=0},then:null};
  const done=()=>{const f=c.then;c.then=null;if(f)f()},shut=()=>{if(d.close)d.close();else{d.classList.remove('old');d.removeAttribute('open');done()}};
  d.addEventListener('close',done);d.querySelector('button').onclick=shut;d.onclick=e=>{if(e.target==d)shut()};return c};
 const beta=card('beta','Games are changing','<p>Puzzle Box is in beta, so expect changes. We\u2019re updating the games one at a time. Every game\u2019s difficulty will change so it scales better as you play. Some games may also get new mechanics.</p><p>Look for the labels on each game to see what\u2019s new. To play one again from the start, open it and tap Levels, then Reset progress.</p>');
 const news=card('news','What\u2019s new',''),show=late=>{$('news').querySelector('section').innerHTML=UPDATES.map((u,i)=>(i==0||i==late?`<h3>${i?'Earlier':'Latest'}</h3>`:'')+Object.entries(u.games||{}).map(row).join('')+(u.more?more(u.more):'')).join('');news.open()};
 $('new').onclick=()=>show(Math.max(1,fresh.length));
 const fresh=UPDATES.filter(u=>u.n>seen),next=()=>{if(fresh.length){try{localStorage.setItem(KEY,last)}catch{}show(fresh.length)}};
 let told=false;try{told=sessionStorage.getItem('puzzle-box-news');sessionStorage.setItem('puzzle-box-news',1)}catch{}
 if(!told||performance.getEntriesByType('navigation')[0]?.type=='reload'){beta.then=next;beta.open()}else next();
}
}
