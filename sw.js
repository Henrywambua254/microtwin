'use strict';
const STORE='microtwin-1';
const FILES=['./','index.html','extras.js','opening.js','accuracy.js','report.js','assignment.js','topics.js','course.js','account.js','layout.js','usage.js','windows.js','mobile.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
const plain=u=>{const x=new URL(u,self.registration.scope);return x.origin+x.pathname};
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(STORE).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.ok?c.put(plain(f),r):null).catch(()=>null)))));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('microtwin-')&&n!==STORE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||/\/(admin|signin)\.html$/.test(u.pathname))return;
  e.respondWith((async()=>{
    const c=await caches.open(STORE),key=plain(u.href),old=await c.match(key);
    const live=fetch(u.href,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!old)return live;
    live.catch(()=>{});
    return Promise.race([live.then(r=>r.ok?r:old).catch(()=>old),new Promise(f=>setTimeout(()=>f(old),5000))]);
  })());
});
