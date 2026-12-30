// Keeps a copy of the games on the phone. Online it always checks for a newer version first.
const C='puzzle-box-31',FILES=[
 './','index.html','color.html','number.html','memory.html','manifest.webmanifest','icon-180.png','icon-512.png','shared/kit.js','shared/kit.css','shared/how.js','shared/icons.js','shared/twists.js','shared/judge.js','shared/games.js','shared/updates.js','shared/menu.js','shared/menu.css','shared/numbers.css','shared/fonts/nunito-latin-700-normal.woff2','shared/fonts/nunito-latin-900-normal.woff2','shared/fonts/sniglet-latin-800-normal.woff2',
 'games/color/carousel/','games/color/carousel/rules.js','games/color/carousel/levels.js','games/color/carousel/belts.js',
 'games/color/juice-bar/','games/color/juice-bar/rules.js','games/color/juice-bar/levels.js',
 'games/color/metro/','games/color/metro/rules.js','games/color/metro/levels.js',
 'games/color/loose-ends/','games/color/loose-ends/rules.js','games/color/loose-ends/levels.js',
 'games/color/parking-jam/','games/color/parking-jam/rules.js','games/color/parking-jam/levels.js',
 'games/color/light-beams/','games/color/light-beams/rules.js','games/color/light-beams/levels.js',
 'games/color/critter-chomp/','games/color/critter-chomp/rules.js','games/color/critter-chomp/candy.js','games/color/critter-chomp/levels.js',
 'games/number/sudoku/','games/number/sudoku/rules.js','games/number/sudoku/levels.js',
 'games/number/cross-out/','games/number/cross-out/rules.js','games/number/cross-out/levels.js',
 'games/number/number-crunch/','games/number/number-crunch/rules.js','games/number/number-crunch/levels.js',
 'games/number/pyramid/','games/number/pyramid/rules.js','games/number/pyramid/levels.js',
 'games/number/kakuro/','games/number/kakuro/rules.js','games/number/kakuro/levels.js',
 'games/number/balance/','games/number/balance/rules.js','games/number/balance/levels.js',
 'games/memory/pairs/','games/memory/pairs/rules.js',
 'games/memory/echo/','games/memory/echo/rules.js',
 'games/memory/switcheroo/','games/memory/switcheroo/rules.js',
 'games/memory/way-back/','games/memory/way-back/rules.js',
 'games/memory/number-flash/','games/memory/number-flash/rules.js',
 'games/memory/shell-game/','games/memory/shell-game/rules.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&/^(loose-ends|puzzle-box)/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 const mine=new URL(e.request.url).origin==location.origin;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true});
  if(!mine&&old)return old; // fonts never change
  const net=(mine?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,2500,old))])})())});
