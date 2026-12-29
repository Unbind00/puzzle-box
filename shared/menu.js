// Draws the home page (no data-box on the body) or the page inside one box, from the list in games.js.
{
// a game's folder is inside its box's folder, and is its name in lower case, with dashes for spaces
const folder=g=>'games/'+box.id+'/'+g.name.toLowerCase().replace(/ /g,'-')+'/',read=k=>{try{return JSON.parse(localStorage.getItem(k+'-v1'))||{}}catch{return{}}};
const live=b=>b.games.filter(g=>!g.soon),solved=list=>list.reduce((n,g)=>n+(read(g.id).done||[]).length,0),count=(n,w)=>`${n.toLocaleString()} ${w}${n==1?'':'s'}`;
const SHAPE={circle:0,square:1,triangle:2,star:3,diamond:4,heart:5,hexagon:9},SIDE=['52,29,-52,29,0,-58','52,29,0,58,-52,-29','52,-29,0,58,0,0'];
const sign=(k,f)=>k=='eyes'?`<circle cx="-14" cy="-6" r="13" fill="${f}"/><circle cx="14" cy="-6" r="13" fill="${f}"/><circle cx="-11" cy="-4" r="6" fill="#231a2e"/><circle cx="17" cy="-4" r="6" fill="#231a2e"/><path d="M-14 18Q0 30 14 18" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/>`
 :k in SHAPE?`<path d="${MARK[SHAPE[k]]}" transform="scale(3)" fill="${f}"/>`:`<text y="21.600" text-anchor="middle" font-family="Digits,Nunito,system-ui" font-weight="900" font-size="60" fill="${f}">${k}</text>`;
const block=b=>`<svg class="block" viewBox="-56 -62 112 124" aria-hidden="true">${b.block.map(([back,k,f],i)=>`<g transform="matrix(${SIDE[i]})"><path d="M0 0H1V1H0Z" fill="${back}"/><g transform="translate(.5 .5) scale(.0125)">${sign(k,f)}</g></g>`).join('')}<path d="M0-58L52-29V29L0 58L-52 29V-29ZM-52-29L0 0L52-29M0 0V58" fill="none" stroke="#16181d" stroke-width="4.500" stroke-linejoin="round"/></svg>`;
const icon=id=>`<svg class="ico" viewBox="-40 -40 80 80" aria-hidden="true"><rect x="-40" y="-40" width="80" height="80" rx="18" fill="${ICONS[id].tile}"/>${ICONS[id].art}</svg>`;
const tags=(a,c='')=>a.length?`<ul class="${c}">${a.map(t=>`<li>${t}</li>`).join('')}</ul>`:'',pills=p=>p.length?`<ul>${p.map(k=>`<li class="pill ${k}">${PILLS[k]}</li>`).join('')}</ul>`:'',paint=x=>`style="--c:${x.back};--i:${x.ink}"`;
const box=BOXES.find(b=>b.id==document.body.dataset.box),nav=document.querySelector('nav');
const show=()=>{
 if(!box){nav.style.setProperty('--n',BOXES.length);nav.classList.toggle('many',BOXES.length>3);
  nav.innerHTML=BOXES.map(b=>`<a href="${b.id}.html" ${paint(b)}><div><h2>${b.name}</h2><p>${b.about}</p>${tags([count(live(b).length,'game'),solved(live(b)).toLocaleString()+' completed'])}</div>${block(b)}</a>`).join('');return}
 $('totals').innerHTML=tags([count(live(box).length,'game'),count(solved(live(box)),'level')+' completed']);
 nav.innerHTML=box.games.map(g=>{const d=read(g.id),t=g.soon?'section':'a';
  return`<${t} ${g.soon?`aria-label="${g.name}, coming soon"`:`href="${folder(g)}"`} ${paint(g)}><div><h2>${g.name}</h2><p>${g.about}</p>${pills([...g.soon?['soon']:[],...g.pills||[]])}${tags(g.soon?[]:['Level '+(+d.level||1).toLocaleString(),solved([g]).toLocaleString()+' completed'],'stats')}</div>${icon(g.id)}</${t}>`}).join('')};
show();addEventListener('pageshow',e=>{if(e.persisted)show()});
// The message about changes shows each time the app is opened or refreshed, but not on the way back from a game.
if(!box){let seen=false;try{seen=sessionStorage.getItem('puzzle-box-news');sessionStorage.setItem('puzzle-box-news',1)}catch{}
 if(!seen||performance.getEntriesByType('navigation')[0]?.type=='reload'){
  document.body.insertAdjacentHTML('beforeend',`<dialog id="news" aria-labelledby="nh"><h2 id="nh">Games are changing</h2><p>We\u2019re updating the games one at a time. Every game\u2019s difficulty will change so it scales better as you play. Some games may also get new mechanics.</p><p>Look for the labels on each game to see what\u2019s new. To play one again from the start, open it and tap Levels, then Reset progress.</p><button>Got it</button></dialog>`);
  const d=$('news'),shut=()=>d.close?d.close():d.removeAttribute('open');d.querySelector('button').onclick=shut;d.onclick=e=>{if(e.target==d)shut()};
  if(d.showModal)d.showModal();else{d.className='old';d.setAttribute('open','')}}}
}
