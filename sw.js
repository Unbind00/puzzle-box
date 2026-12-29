// Keeps a copy of the games on the phone. Online it always checks for a newer version first.
const C='puzzle-box-21',FILES=['./','index.html','color.html','menu.css','icons.js','games.js','menu.js','loose-ends.html','carousel.html','carousel.js','belts.js','juice.html','juice.js','metro.html','metro.js','number.html','memory.html','memory.js','pairs.html','echo.html','changed.html','way.html','numbers.js','numbers.css','sudoku.html','cross.html','make.html','pyramid.html','parking.html','parking.js','flash.html','beams.html','beams.js','kakuro.html','kakuro.js','balance.html','balance.js','shells.html','chomp.html','chomp.js','candy.js','chomp-levels.js','how.js','kit.js','kit.css','icon-180.png','icon-512.png','fonts/sniglet-latin-800-normal.woff2','fonts/nunito-latin-700-normal.woff2','fonts/nunito-latin-900-normal.woff2','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&/^(loose-ends|puzzle-box)/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 const mine=new URL(e.request.url).origin==location.origin;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true});
  if(!mine&&old)return old; // fonts never change
  const net=(mine?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,2500,old))])})())});
