// Код и данные берём из сети, а без сети из запаса. Рисунки сразу из запаса.
const C='kinodom-2a812303';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const net=()=>fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.ok){ const c=r.clone(); caches.open(C).then(x=>x.put(e.request,c)); } return r; });
  e.respondWith(/\.(webp|png|woff2)$/.test(u.pathname)?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request).then(r=>r||caches.match('./')))); });
