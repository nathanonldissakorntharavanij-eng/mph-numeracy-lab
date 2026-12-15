const CACHE='mph-numeracy-v2.3'; const ROOT=new URL('./',self.location.href); const ASSETS=['index.html','manifest.webmanifest','pwa.js','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mph-numeracy-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==ROOT.origin)return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(async r=>{
      if(!r.ok)throw new Error(`Navigation request failed: ${r.status}`);
      const c=await caches.open(CACHE);
      await c.put(ASSETS[0],r.clone());
      return r;
    }).catch(()=>caches.open(CACHE).then(c=>c.match(ASSETS[0])).then(r=>r||Response.error())));
    return;
  }
  if(ASSETS.includes(e.request.url)){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(async r=>{
      if(!r.ok)throw new Error(`Asset request failed: ${r.status}`);
      const c=await caches.open(CACHE);
      await c.put(e.request,r.clone());
      return r;
    }).catch(()=>caches.open(CACHE).then(c=>c.match(e.request))));
  }
});