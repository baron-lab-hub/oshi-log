const CACHE_NAME = 'oshilog-shell-v0.9.27-icon2';
const ASSETS = ['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png','./manifest.json?v=2','./icon-180.png?v=2','./icon-192.png?v=2','./icon-512.png?v=2'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS.map(url => new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('oshilog-shell-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  const nav=req.mode==='navigate';
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try{
      const response=await fetch(req,nav?{cache:'no-store'}:{});
      if(response.ok&&response.type==='basic')await cache.put(nav?new Request(new URL('./index.html',self.registration.scope)):req,response.clone()).catch(()=>{});
      return response;
    }catch(e){return (await cache.match(nav?'./index.html':req))||Response.error();}
  })());
});
