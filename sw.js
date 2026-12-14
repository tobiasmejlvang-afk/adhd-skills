const prefix='pusterum-adhd-skills-',cacheName=prefix+'v2';
const files=['./','./index.html','./app.js','./play.js','./plan.js','./toys.js','./sounds.js','./icons.js','./app.css','./plan.css','./sounds.css','./toys.css','./nat.webp','./puls.svg','./nunito.woff2','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
const known=new Set(files.map(item=>new URL(item,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 url.hash='';
 url.search='';
 if(!known.has(url.href))return;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(url.href))||fetch(event.request)));
});
