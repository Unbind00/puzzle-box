// Shared parts: seeded random numbers, colours with symbols, the header, buttons, level list and saving.
const $=i=>document.getElementById(i);
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COL=['#e23b3b','#2f6fe0','#f7c51e','#2fa64a','#8a45c9','#f58220','#17b3b0','#ff7fb5','#8a5232','#b4dc3a','#f4ead9','#9aa3ad'];
const DARK=[2,7,9,10,11,5,6]; // these colours carry a dark symbol, the rest a white one
const MARK=['M0-8A8 8 0 1 1 0 8A8 8 0 1 1 0-8Z','M-7-7H7V7H-7Z','M0-8.5L9 7H-9Z','M0-10L2.6-3.4L9.6-3L4.2 1.5L6 8.4L0 4.6L-6 8.4L-4.2 1.5L-9.6-3L-2.6-3.4Z','M0-10L8 0L0 10L-8 0Z','M0 8.5L-8 .5A4.6 4.6 0 0 1 0-5A4.6 4.6 0 0 1 8 .5Z','M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z','M3-9A9 9 0 1 0 3 9A11.5 11.5 0 0 1 3-9Z','M-9-6H9V-1.5H-9ZM-9 1.5H9V6H-9Z','M-4.5-8H4.5L9 0L4.5 8H-4.5L-9 0Z','M-6-9L0-3L6-9L9-6L3 0L9 6L6 9L0 3L-6 9L-9 6L-3 0L-9-6Z','M-8 7V-7L0 0L8-7V7Z'];
const mark=(c,s=1,x=0,y=0)=>`<path d="${MARK[c]}" transform="translate(${x} ${y}) scale(${s})" fill="${DARK.includes(c)?'#2a1a14':'#fff'}"/>`;

// Works out a level early, while the player is still enjoying the last one, so Next level is instant.
const EARLY=new WeakMap();
function ahead(o,n){if(!EARLY.has(o)){const make=o.make;EARLY.set(o,{make,kept:null});o.make=function(k){const e=EARLY.get(o),v=e.kept;e.kept=null;return v&&v[0]==k?v[1]:make.call(o,k)}}const e=EARLY.get(o);e.kept=[n,e.make.call(o,n)]}
// g: {key, back, pause(), open(level, saved, viaNext), undo(), restart(), hint(), tools: [[id, label], ...]}
const HINTS=3; // how many hints each level comes with
function kit(g){
 const T=g.tools||[['undo','Undo'],['restart','Restart'],['hint','Hint']];let act;
 document.body.insertAdjacentHTML('afterbegin',`<header><div><h1 id="title"></h1><a class="btn" href="${g.back||'color.html'}">Exit</a><button id="levels">Levels</button><button id="how" aria-label="How to play">?</button></div><p id="status" aria-live="polite"></p></header>`);
 document.body.insertAdjacentHTML('beforeend',`<footer><div id="tools" style="grid-template-columns:repeat(${T.length},minmax(0,1fr))">${T.map(([i,t])=>`<button id="${i}">${t}</button>`).join('')}</div><button id="next" hidden>Next level</button></footer><dialog id="picker" aria-labelledby="ph"><div><h2 id="ph">Levels</h2><button id="close">Close</button></div><section id="list"></section></dialog>`);
 const label=T.find(t=>t[0]=='hint')[1],id=g.key.replace('-v1',''),[name,steps,done,tip]=HOW[id];
 document.body.insertAdjacentHTML('beforeend',`<dialog id="guide" aria-labelledby="gh"><div><i class="ico"><svg viewBox="-40 -40 80 80" aria-hidden="true"><rect x="-40" y="-40" width="80" height="80" rx="18" fill="${ICONS[id].tile}" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>${ICONS[id].art}</svg></i><h2 id="gh"><small>How to play</small>${name}</h2></div><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol><section><b>Level complete when</b>${done}</section><p>${tip} ${label=='Hint'?`You get ${HINTS} hints on each level.`:`You can use ${label} ${HINTS} times on each level.`}</p><button id="gotit">Got it</button></dialog>`);
 let S={level:1,done:[],state:null,used:0},off=false,free=false;
 try{const d=JSON.parse(localStorage.getItem(g.key));if(d)S={level:Math.max(1,Math.floor(+d.level)||1),done:Array.isArray(d.done)?d.done.filter(Number.isInteger):[],state:d.state||null,used:Math.max(0,Math.floor(+d.used)||0)}}catch{}
 const write=()=>{try{localStorage.setItem(g.key,JSON.stringify(S))}catch{}};
 const hints=()=>{const n=Math.max(0,HINTS-S.used);$('hint').innerHTML=`${label}<b>${n}</b>`;$('hint').disabled=off||!n;$('hint').setAttribute('aria-label',`${label}, ${n} left`)};
 const pick=$('picker'),hide=()=>{pick.close?pick.close():pick.removeAttribute('open')};
 // while a panel is open, games that play a pattern hold it and start it over afterwards
 const isOpen=()=>document.querySelector('dialog[open]'),waiting=[],hold=()=>{g.pause&&g.pause()};
 new MutationObserver(()=>{if(!isOpen())waiting.splice(0).forEach(f=>f())}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 const api={
  ready:()=>isOpen()?new Promise(r=>waiting.push(r)):Promise.resolve(),
  status:t=>{if($('status').textContent!==t)$('status').textContent=t},
  tools:(u,r)=>{if($('undo'))$('undo').disabled=!u;$('restart').disabled=!r},
  // one big button in place of the tools, such as Start
  prompt:(t,f)=>{$('tools').hidden=true;$('next').hidden=false;$('next').textContent=t;act=f},
  play:()=>{$('tools').hidden=false;$('next').hidden=true},
  // hintOff(true) greys the button for a moment. noHint(message) is for a hint that could not help, so it isn't used up
  hintOff:x=>{off=x;hints()},
  noHint:t=>{free=true;if(t)api.status(t)},
  store:s=>{S.state=s;write()},
  // For games that deal at random: deals again until it is one this player has never had. If a level has run out of
  // new ones, extra goes up so the game can make it a little longer.
  fresh:(deal,sig)=>{const k=g.key+'-seen';let seen=[];try{seen=JSON.parse(localStorage.getItem(k))||[]}catch{}
   const had=new Set(seen);let d,h;for(let t=0;t<640;t++){d=deal(Math.floor(t/80));h=2166136261;for(const c of sig(d))h=Math.imul(h^c.charCodeAt(0),16777619);h=(h>>>0).toString(36);if(!had.has(h))break}
   seen.push(h);try{localStorage.setItem(k,JSON.stringify(seen.slice(-6000)))}catch{}
   return d},
  win:t=>{api.status(t);api.prompt('Next level',()=>api.go(S.level+1,false,true));if(!S.done.includes(S.level))S.done.push(S.level);write();
   if(g.maker)setTimeout(n=>S.level==n&&ahead(g.maker,n+1),450,S.level)},
  go:(n,keep,via)=>{S.level=n;off=false;if(!keep){S.state=null;S.used=0}hints();$('title').textContent='Level '+n;
   const m=document.querySelector('main');m.classList.remove('in');void m.offsetWidth;m.classList.add('in'); // the new board slides in
  $('tools').hidden=false;$('next').hidden=true;
   try{g.open(n,S.state,via)}catch(e){if(!S.state)throw e;S.state=null;g.open(n,null,via)}write()}
 };
 if($('undo'))$('undo').onclick=()=>g.undo();$('restart').onclick=()=>g.restart();$('hint').onclick=()=>{free=false;g.hint();if(!free){S.used++;write();hints()}};
 $('next').onclick=()=>act();
 $('levels').onclick=()=>{
  const top=Math.max(60,...S.done,S.level)+20,done=new Set(S.done);
  $('list').innerHTML=Array.from({length:top},(_,i)=>`<button data-n="${i+1}" class="${done.has(i+1)?'done':''}"${i+1==S.level?' aria-current="true"':''} aria-label="Level ${i+1}${done.has(i+1)?', solved':''}">${i+1}</button>`).join('');
  if(pick.showModal)pick.showModal();else{pick.className='old';pick.setAttribute('open','')}
  hold();
  $('list').querySelector('[aria-current]').scrollIntoView({block:'center'})};
 const guide=$('guide'),shut=()=>guide.close?guide.close():guide.removeAttribute('open');
 $('how').onclick=()=>{if(guide.showModal)guide.showModal();else{guide.className='old';guide.setAttribute('open','')}hold()};$('gotit').onclick=shut;guide.onclick=e=>{if(e.target==guide)shut()};
 $('close').onclick=hide;pick.onclick=e=>{if(e.target==pick)hide()};
 $('list').onclick=e=>{const n=+e.target.dataset.n;if(!n)return;hide();if(n!=S.level)api.go(n)};
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('touchstart',()=>{},{passive:true}); // iPhones only show pressed buttons when this exists
 api.start=()=>api.go(S.level,true);
 return api;
}
if(typeof navigator!='undefined'&&navigator.serviceWorker)navigator.serviceWorker.register('sw.js').catch(()=>{});
