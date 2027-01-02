// Shared parts: seeded random numbers, colours with symbols, the header, buttons, level list and saving.
const $=i=>document.getElementById(i);
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COL=['#e23b3b','#2f6fe0','#f7c51e','#2fa64a','#8a45c9','#f58220','#17b3b0','#ff7fb5','#8a5232','#b4dc3a','#f4ead9','#9aa3ad'];
const NAMES=['red','blue','yellow','green','purple','orange','teal','pink','brown','lime','cream','grey'];
const DARK=[2,7,9,10,11,5,6]; // these colours carry a dark symbol, the rest a white one
const MARK=['M0-8A8 8 0 1 1 0 8A8 8 0 1 1 0-8Z','M-7-7H7V7H-7Z','M0-8.5L9 7H-9Z','M0-10L2.6-3.4L9.6-3L4.2 1.5L6 8.4L0 4.6L-6 8.4L-4.2 1.5L-9.6-3L-2.6-3.4Z','M0-10L8 0L0 10L-8 0Z','M0 8.5L-8 .5A4.6 4.6 0 0 1 0-5A4.6 4.6 0 0 1 8 .5Z','M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z','M3-9A9 9 0 1 0 3 9A11.5 11.5 0 0 1 3-9Z','M-9-6H9V-1.5H-9ZM-9 1.5H9V6H-9Z','M-4.5-8H4.5L9 0L4.5 8H-4.5L-9 0Z','M-6-9L0-3L6-9L9-6L3 0L9 6L6 9L0 3L-6 9L-9 6L-3 0L-9-6Z','M-8 7V-7L0 0L8-7V7Z'];
const mark=(c,s=1,x=0,y=0)=>`<path d="${MARK[c]}" transform="translate(${x} ${y}) scale(${s})" fill="${DARK.includes(c)?'#2a1a14':'#fff'}"/>`;

// Works out a level early, while the player is still enjoying the last one, so Next level is instant.
const EARLY=new WeakMap();
function ahead(o,n){if(!EARLY.has(o)){const make=o.make;EARLY.set(o,{make,kept:null});o.make=function(k){const e=EARLY.get(o),v=e.kept;e.kept=null;return v&&v[0]==k?v[1]:make.call(o,k)}}const e=EARLY.get(o);e.kept=[n,e.make.call(o,n)]}
// g: {key, back, pause(), open(level, saved, viaNext), undo(), restart(), hint(), news, hard(n), judge, tools: [[id, label], ...]}
// news: the game's twists, as {level: {name, text, on(L)}}. After opening a level the game calls ui.meet(L), and a card
// explains any twist this player hasn't met. The ? button lists the ones on the level, too.
// hard: whether level n is a hard one. Those get a red Hard level tag under the header.
// judge: the name of the game's rules, for games where a wrong move can make a level impossible. The game calls
// ui.check(L, position) after every change. When its rules say dead, a red bar says so until an undo or restart fixes it.
// Restart, or New puzzle in the memory games, turns into a red Confirm button first. It turns back after 4 seconds or a tap anywhere else.
// It doesn't ask when restarting is the only thing left to do: the level is lost, or it can't be solved and the undos are used up.
const HERE=document.currentScript.src;
const HINTS=3; // how many hints each level comes with
const UNDOS=5; // how many undos, too. Restart gives these back, but not the hints
function kit(g){
 const T=g.tools||[['undo','Undo'],['restart','Restart'],['hint','Hint']];let act;
 const limited=T.some(t=>t[0]=='undo');
 document.body.insertAdjacentHTML('afterbegin',`<header><div><h1 id="title"></h1><a class="btn" href="${g.back||'../../../'}">Exit</a><button id="levels">Levels</button><button id="how" aria-label="How to play">?</button></div><p id="status" aria-live="polite"></p>${g.hard?'<strong id="hard" hidden><svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1C11 6 17 8 17 15A7 7 0 0 1 3 15C3 11 6 10 6 6C8 7 9 8 9.5 10C11 7 11 4 10 1Z" fill="#ffd23c"/><path d="M10 13C11 15 13 16 13 18.5A3 3 0 0 1 7 18.5C7 16.5 9 15.5 10 13Z" fill="#fff"/></svg>Hard level</strong>':''}</header>`);
 document.body.insertAdjacentHTML('beforeend',`<footer><div id="stuck" role="alert"></div><div id="tools" style="grid-template-columns:repeat(${T.length},minmax(0,1fr))">${T.map(([i,t])=>`<button id="${i}">${t}</button>`).join('')}</div><button id="next" hidden>Next level</button></footer><dialog id="picker" aria-labelledby="ph"><div><h2 id="ph">Levels</h2><button id="close">Close</button></div><section id="list"></section><button id="reset">Reset progress</button></dialog>`);
 const label=T.find(t=>t[0]=='hint')[1],id=g.key.replace('-v1',''),[name,steps,done,tip]=HOW[id];
 document.body.insertAdjacentHTML('beforeend',`<dialog id="guide" aria-labelledby="gh"><div><i class="ico"><svg viewBox="-40 -40 80 80" aria-hidden="true"><rect x="-40" y="-40" width="80" height="80" rx="18" fill="${ICONS[id].tile}" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>${ICONS[id].art}</svg></i><h2 id="gh"><small>How to play</small>${name}</h2></div><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol><aside id="here"></aside><section><b>Level complete when</b>${done}</section><p>${tip} ${label=='Hint'?`You get ${HINTS} hints on each level.`:`You can use ${label} ${HINTS} times on each level.`}${limited?` You also get ${UNDOS} undos. Restarting gives them back.`:''}</p><button id="gotit">Got it</button></dialog>`);
 if(g.news)document.body.insertAdjacentHTML('beforeend','<dialog id="twist" aria-labelledby="th"><h2 id="th"></h2><section></section><button>Got it</button></dialog>');
 const card=k=>`<article><svg viewBox="-60 -40 120 80" aria-hidden="true">${PICS[id][k]}</svg><h3>${g.news[k].name}</h3><p>${g.news[k].text}</p></article>`;let here=[];
 let S={level:1,done:[],state:null,used:0,undone:0,met:[],best:[]},can=false,off=false,free=false,dead=false,lost=false,judge=null,asked=0,open=0;
 try{const d=JSON.parse(localStorage.getItem(g.key));if(d)S={level:Math.max(1,Math.floor(+d.level)||1),done:Array.isArray(d.done)?d.done.filter(Number.isInteger):[],state:d.state||null,used:Math.max(0,Math.floor(+d.used)||0),undone:Math.max(0,Math.floor(+d.undone)||0),met:Array.isArray(d.met)?d.met.map(String):[],best:Array.isArray(d.best)?d.best.filter(Number.isInteger):[]}}catch{}
 const write=()=>{try{localStorage.setItem(g.key,JSON.stringify(S))}catch{}};
 const hints=()=>{const n=Math.max(0,HINTS-S.used);$('hint').innerHTML=`${label}<b>${n}</b>`;$('hint').disabled=off||dead||!n;$('hint').setAttribute('aria-label',`${label}, ${n} left`)};
 const undos=()=>{if(!limited)return;const n=Math.max(0,UNDOS-S.undone);$('undo').innerHTML=`Undo<b>${n}</b>`;$('undo').disabled=!can||lost||!n;$('undo').setAttribute('aria-label',`Undo, ${n} left`)};
 const pick=$('picker'),hide=()=>{pick.close?pick.close():pick.removeAttribute('open')};
 // while a panel is open, games that play a pattern hold it and start it over afterwards
 const isOpen=()=>document.querySelector('dialog[open]'),waiting=[],hold=()=>{g.pause&&g.pause()};
 new MutationObserver(()=>{if(!isOpen())waiting.splice(0).forEach(f=>f())}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 const api={
  ready:()=>isOpen()?new Promise(r=>waiting.push(r)):Promise.resolve(),
  status:t=>{if($('status').textContent!==t)$('status').textContent=t},
  tools:(u,r)=>{can=!!u;undos();$('restart').disabled=!r},
  // advice for a dead end: t while there are undos left, otherwise to restart
  back:t=>S.undone<UNDOS?t:'You\u2019re out of undos. Restart to try again.',
  // one big button in place of the tools, such as Start
  prompt:(t,f)=>{$('tools').hidden=true;$('next').hidden=false;$('next').textContent=t;act=f},
  play:()=>{$('tools').hidden=false;$('next').hidden=true},
  // hintOff(true) greys the button for a moment. noHint(message) is for a hint that could not help, so it isn't used up
  hintOff:x=>{off=x;hints()},
  // Shows or hides the bar that says a level can't be finished any more. why is for a move that loses the level outright, as
  // [what happened, what to do]. Undo doesn't work then, only Restart.
  stuck:(x,why)=>{dead=!!x;lost=dead&&!!why;hints();undos();document.body.classList.toggle('dead',dead);document.body.classList.toggle('lost',lost);document.body.classList.toggle('spent',lost||S.undone>=UNDOS);
   $('stuck').innerHTML=lost?`<b>${why[0]}</b>${why[1]}`:dead?`<b>Can\u2019t be solved from here</b>${S.undone<UNDOS?'Undo your last move or restart':'You\u2019re out of undos, so restart'}`:''},
  check:(L,s)=>{const id=++asked,here=()=>setTimeout(()=>{if(id==asked)api.stuck((0,eval)(g.judge).dead(L,s))},50);
   try{if(judge&&open&&Date.now()-open>800){judge.terminate();judge=null} // still busy with an older position
    if(!judge){judge=new Worker(new URL('judge.js',HERE));judge.postMessage({file:new URL('rules.js',location.href).href,name:g.judge})}
    judge.onmessage=e=>{if(e.data.id==asked){open=0;api.stuck(e.data.dead)}};judge.onerror=e=>{e.preventDefault();judge=null;here()}; // could not start: work it out right here
    judge.postMessage({id,L,s});open=open||Date.now()}catch{judge=null;here()}},
  noHint:t=>{free=true;if(t)api.status(t)},
  store:s=>{S.state=s;write()},
  meet:L=>{here=Object.keys(g.news).filter(k=>g.news[k].on(L));const fresh=here.filter(k=>!S.met.includes(k)),d=$('twist');if(!fresh.length)return;
   $('th').textContent=fresh.length>1?'New twists':'New twist';d.querySelector('section').innerHTML=fresh.map(card).join('');d.classList.toggle('many',fresh.length>1);
   d.shown=fresh;if(!d.hasAttribute('open')){if(d.showModal)d.showModal();else{d.className+=' old';d.setAttribute('open','')}}},
  // For games that deal at random: deals again until it is one this player has never had. If a level has run out of
  // new ones, extra goes up so the game can make it a little longer.
  fresh:(deal,sig)=>{const k=g.key+'-seen';let seen=[];try{seen=JSON.parse(localStorage.getItem(k))||[]}catch{}
   const had=new Set(seen);let d,h;for(let t=0;t<640;t++){d=deal(Math.floor(t/80));h=2166136261;for(const c of sig(d))h=Math.imul(h^c.charCodeAt(0),16777619);h=(h>>>0).toString(36);if(!had.has(h))break}
   seen.push(h);try{localStorage.setItem(k,JSON.stringify(seen.slice(-6000)))}catch{}
   return d},
  // gives all the hints back, for a game that deals a new board after a loss
  refill:()=>{S.used=0;write();hints()},
  // star: the level was solved without a mistake, for games that keep track. It shows on the list of levels
  win:(t,star)=>{asked++;if(star&&!S.best.includes(S.level))S.best.push(S.level);api.stuck(false);api.status(t);api.prompt('Next level',()=>api.go(S.level+1,false,true));if(!S.done.includes(S.level))S.done.push(S.level);write();
   if(g.maker)setTimeout(n=>S.level==n&&ahead(g.maker,n+1),450,S.level)},
  go:(n,keep,via)=>{S.level=n;off=false;if(!keep){S.state=null;S.used=0;S.undone=0}asked++;api.stuck(false);settle();hints();undos();$('title').textContent='Level '+n;if(g.hard){const h=!!g.hard(n);$('hard').hidden=!h;document.querySelector('header').classList.toggle('tough',h)}
   const m=document.querySelector('main');m.classList.remove('in');void m.offsetWidth;m.classList.add('in'); // the new board slides in
  $('tools').hidden=false;$('next').hidden=true;
   try{g.open(n,S.state,via)}catch(e){if(!S.state)throw e;S.state=null;g.open(n,null,via)}write()}
 };
 if(limited)$('undo').onclick=()=>{if(S.undone>=UNDOS)return;S.undone++;asked++;if(!g.judge)api.stuck(false);g.undo();write();undos()};
 const again=$('restart'),named=again&&again.textContent;let asking=0,began=0;const settle=()=>{clearTimeout(asking);asking=0;if(again&&again.classList.contains('sure')){again.textContent=named;again.classList.remove('sure')}};
 if(again){again.onclick=()=>{if(!asking&&!(dead&&(lost||S.undone>=UNDOS))){again.textContent='Confirm';again.classList.add('sure');asking=setTimeout(settle,4000);return}
  settle();S.undone=0;asked++;began=Date.now();api.stuck(false);g.restart();write();undos()};
  addEventListener('pointerdown',e=>{if(asking&&!again.contains(e.target))settle()},true);addEventListener('keydown',e=>{if(asking&&!again.contains(e.target))settle()},true)}
 $('hint').onclick=()=>{free=false;g.hint();if(!free){S.used++;write();hints()}};
 $('next').onclick=()=>{if(Date.now()-began>500)act()}; // a second tap on restart, out of habit, shouldn't press the button that takes its place
 const wipe=$('reset');let sure=0;const calm=()=>{clearTimeout(sure);sure=0;wipe.textContent='Reset progress';wipe.classList.remove('sure')};
 addEventListener('pointerdown',e=>{if(sure&&!wipe.contains(e.target))calm()},true);
 wipe.onclick=()=>{if(!sure){sure=setTimeout(calm,4000);wipe.textContent='Tap again to erase every completed level';wipe.classList.add('sure');return}
  hide();S.done=[];S.met=[];S.best=[];api.go(1)};
 $('levels').onclick=()=>{calm();wipe.disabled=!S.done.length&&S.level==1;
  const top=Math.max(60,...S.done,S.level)+20,done=new Set(S.done),best=new Set(S.best);
  $('list').innerHTML=Array.from({length:top},(_,i)=>`<button data-n="${i+1}" class="${done.has(i+1)?'done':''}${best.has(i+1)?' best':''}"${i+1==S.level?' aria-current="true"':''} aria-label="Level ${i+1}${best.has(i+1)?', perfect':done.has(i+1)?', solved':''}">${i+1}</button>`).join('');
  if(pick.showModal)pick.showModal();else{pick.className='old';pick.setAttribute('open','')}
  hold();
  $('list').querySelector('[aria-current]').scrollIntoView({block:'center'})};
 const guide=$('guide'),shut=()=>guide.close?guide.close():guide.removeAttribute('open');
 if(g.news){const d=$('twist'),met=()=>{S.met.push(...d.shown.filter(k=>!S.met.includes(k)));write()};d.querySelector('button').onclick=()=>{met();if(d.close)d.close();else d.removeAttribute('open')};d.oncancel=met}
 $('how').onclick=()=>{$('here').innerHTML=here.length?'<b>On this level</b>'+here.map(card).join(''):'';if(guide.showModal)guide.showModal();else{guide.className='old';guide.setAttribute('open','')}hold()};$('gotit').onclick=shut;guide.onclick=e=>{if(e.target==guide)shut()};
 $('close').onclick=hide;pick.onclick=e=>{if(e.target==pick)hide()};
 $('list').onclick=e=>{const n=+e.target.dataset.n;if(!n)return;hide();if(n!=S.level)api.go(n)};
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('touchstart',()=>{},{passive:true}); // iPhones only show pressed buttons when this exists
 api.start=()=>api.go(S.level,true);
 return api;
}
if(typeof navigator!='undefined'&&navigator.serviceWorker)navigator.serviceWorker.register(new URL('../sw.js',document.currentScript.src)).catch(()=>{});
