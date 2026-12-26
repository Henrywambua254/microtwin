/* MicroTwin offline copy. Copyright (c) 2026 Henry Wambua. MIT licence. */
'use strict';
const CACHE='microtwin-2',SCOPE=self.registration.scope;
const BASE=['./','index.html','guide','guide.html','privacy.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
const key=u=>{const x=new URL(u,SCOPE);return x.origin+x.pathname};
let slow=0;

/* First visit: save the page, the guide and every script the page lists. */
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  const save=async u=>{
    const r=await fetch(new URL(u,SCOPE),{cache:'reload'});
    if(r.ok)await c.put(key(u),r);
    else if(r.status!==404)throw new Error('Not saved: '+u);
  };
  const page=await fetch(SCOPE,{cache:'reload'});
  if(!page.ok)throw new Error('Page not available');
  const html=await page.text();
  const scripts=[...html.matchAll(/<script[^>]+src=["']([^"':]+\.js(?:\?[^"']*)?)["']/g)].map(m=>m[1]);
  await Promise.all([...new Set([...BASE,...scripts])].map(save));
  await c.put(key('offline-ready'),new Response('yes'));
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('microtwin-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));

/* Newest copy first. The saved copy is used when the internet is slow or missing. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.cache==='no-store'||!u.href.startsWith(SCOPE)||/\/(admin|signin)\.html$/.test(u.pathname))return;
  const k=key(r.url),got=fetch(r);
  const keep=got.then(async res=>{
    if(!res.ok||res.redirected)return;
    const copy=res.clone(),c=await caches.open(CACHE);
    await c.put(k,copy);
  });
  e.waitUntil(keep.catch(()=>{}));
  e.respondWith((async()=>{
    const hit=await caches.match(k,{cacheName:CACHE});
    if(!hit){
      try{return await got}
      catch(err){
        const home=r.mode==='navigate'&&await caches.match(key('index.html'),{cacheName:CACHE});
        if(home)return home;
        throw err;
      }
    }
    /* A script with a new version number must not be replaced by the old one. */
    if(u.search.startsWith('?v=')&&hit.url&&new URL(hit.url).search!==u.search){
      try{const n=await got;return n.ok?n:hit}catch(err){return hit}
    }
    if(Date.now()-slow<30000)return hit;
    const n=await Promise.race([got.catch(()=>null),new Promise(ok=>setTimeout(()=>ok(null),5000))]);
    if(n&&n.ok)return n;
    slow=Date.now();
    return hit;
  })());
});
