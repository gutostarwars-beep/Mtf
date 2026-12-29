const VERSION='mtf-568562c9a2';
const FILES=["./", "manifest.webmanifest", "jspdf.umd.min.js", "jspdf.plugin.autotable.min.js", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mtf-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Abre na hora pelo cache (funciona sem sinal) e atualiza em segundo plano.
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const cache=caches.open(VERSION);
  const net=fetch(req).then(async res=>{if(res.ok&&!res.redirected)await (await cache).put(req,res.clone());return res});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(cache.then(async c=>(await c.match(req,{ignoreSearch:true}))||net));
});
