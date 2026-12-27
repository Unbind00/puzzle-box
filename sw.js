// Keeps a copy of the game on the phone so it opens without internet.
const C='loose-ends';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 e.respondWith(caches.open(C).then(async c=>{try{const r=await fetch(e.request);if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r}catch(x){const m=await c.match(e.request,{ignoreSearch:true});if(m)return m;throw x}}))});
