const CACHE='ros-photos-17';
const base=new URL('assets/',self.registration.scope).href;
const pending=new Map();
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function photo(request){
 const key=request.url;
 let task=pending.get(key);
 if(!task){
  task=(async()=>{
   const cache=await caches.open(CACHE).catch(()=>null);
   const hit=await cache?.match(key).catch(()=>null);
   if(hit)return hit;
   const response=await fetch(request);
   if(cache && response.ok && response.headers.get('content-type')?.startsWith('image/')){
    await cache.put(key,response.clone()).catch(()=>{});
   }
   return response;
  })().finally(()=>pending.delete(key));
  pending.set(key,task);
 }
 return (await task).clone();
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method==='GET' && r.destination==='image' && r.url.startsWith(base) && !r.headers.has('range'))e.respondWith(photo(r));
});