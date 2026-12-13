const version='marketland-113-__HASH__',urls=__URLS__;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 for(let i=0;i<urls.length;i+=12)await cache.addAll(urls.slice(i,i+12));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('marketland-113-')&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET')return;
 e.respondWith((async()=>{
  const cache=await caches.open(version);
  return await cache.match(u.pathname==='/'?'/index.html':e.request,{ignoreSearch:true})||fetch(e.request);
 })());
});
