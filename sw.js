const prefix='pusterum-adhd-skills-',cacheName=prefix+'v5';
const files=['./home.css','./home.js','./chat.js','./spark.js','./forge.css','./touchfx.js','./engine.js','./ideas.js','./ideas.css','./screening.js','./screening.css','./','./mechanics.css','./mechanics.js','./flow.css','./flow.js','./daily.js','./daily.css','./surface.css','./library.js','./lava.js','./index.html','./app.js','./play.js','./plan.js','./toys.js','./sounds.js','./icons.js','./app.css','./plan.css','./sounds.css','./toys.css','./nat.webp','./puls.svg','./nunito.woff2','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
const known=new Set(files.map(item=>new URL(item,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 url.hash='';
 url.search='';
 if(!known.has(url.href))return;
 event.respondWith(caches.open(cacheName).then(async cache=>{
   // Serve HTML and scripts from one release. The browser checks sw.js independently.
   return (await cache.match(url.href))||fetch(event.request);
 }));
});
