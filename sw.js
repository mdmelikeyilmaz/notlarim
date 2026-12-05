const CACHE='notlarim-v28';
const SHELL=['./','./index.html','./supabase.js','./591.supabase.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const putIndex=r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c))}return r};
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.hostname.endsWith('supabase.co')||url.pathname.endsWith('/version.txt'))return;
  if(req.mode==='navigate'){
    // Hızlı açılış: kayıtlı sayfayı hemen göster, arkada yenisini indir. ?fresh ile açılırsa (güncelleme) doğrudan ağdan al.
    if(url.searchParams.has('fresh')){e.respondWith(fetch(req,{cache:'no-store'}).then(putIndex).catch(()=>caches.match('./index.html')));return}
    e.respondWith(caches.match('./index.html').then(hit=>{const net=fetch(req,{cache:'no-store'}).then(putIndex).catch(()=>hit);if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
    return;
  }
  if(url.pathname.endsWith('/index.html')){e.respondWith(fetch(req,{cache:'no-store'}).then(putIndex).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{if(r.ok&&(url.origin===location.origin||url.hostname.includes('fonts.')))caches.open(CACHE).then(x=>x.put(req,r.clone()));return r}).catch(()=>hit);
    return hit||net;
  }));
});
