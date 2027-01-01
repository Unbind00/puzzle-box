// Keeps a copy of the games on the phone. Online it always checks for a newer version first.
const C='puzzle-box-33',FILES=[
 './','index.html','sorting.html','connecting.html','number.html','memory.html','manifest.webmanifest','icon-180.png','icon-512.png','shared/kit.js','shared/kit.css','shared/how.js','shared/icons.js','shared/twists.js','shared/judge.js','shared/games.js','shared/updates.js','shared/menu.js','shared/menu.css','shared/numbers.css','shared/fonts/nunito-latin-700-normal.woff2','shared/fonts/nunito-latin-900-normal.woff2','shared/fonts/sniglet-latin-800-normal.woff2',
 'games/sorting/carousel/','games/sorting/carousel/rules.js','games/sorting/carousel/levels.js','games/sorting/carousel/belts.js',
 'games/sorting/juice-bar/','games/sorting/juice-bar/rules.js','games/sorting/juice-bar/levels.js',
 'games/connecting/metro/','games/connecting/metro/rules.js','games/connecting/metro/levels.js',
 'games/connecting/loose-ends/','games/connecting/loose-ends/rules.js','games/connecting/loose-ends/levels.js',
 'games/sorting/parking-jam/','games/sorting/parking-jam/rules.js','games/sorting/parking-jam/levels.js',
 'games/connecting/light-beams/','games/connecting/light-beams/rules.js','games/connecting/light-beams/levels.js',
 'games/sorting/critter-chomp/','games/sorting/critter-chomp/rules.js','games/sorting/critter-chomp/candy.js','games/sorting/critter-chomp/levels.js',
 'games/number/sudoku/','games/number/sudoku/rules.js','games/number/sudoku/levels.js',
 'games/number/cross-out/','games/number/cross-out/rules.js','games/number/cross-out/levels.js',
 'games/number/number-crunch/','games/number/number-crunch/rules.js','games/number/number-crunch/levels.js',
 'games/number/pyramid/','games/number/pyramid/rules.js','games/number/pyramid/levels.js',
 'games/number/kakuro/','games/number/kakuro/rules.js','games/number/kakuro/levels.js',
 'games/number/balance/','games/number/balance/rules.js','games/number/balance/levels.js',
 'games/memory/monster-match/','games/memory/monster-match/rules.js','games/memory/monster-match/levels.js',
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
