// Offline-Cache. Bei jeder Änderung an den Dateien VERSION erhöhen.
const VERSION='bd-v12';
const FILES=['./','index.html','style.css','editorial.css','sport.css','vendor/fonts/Geist.woff2','vendor/fonts/GeistMono.woff2','vendor/fonts/Quicksand.woff2','app.js','store.js','theme.js','motion.js','report.js','health.js','insights.js','manifest.webmanifest','icons/favicon.png','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable.png','vendor/inter/Inter.woff2','vendor/inter/Inter-Regular.ttf','vendor/inter/Inter-SemiBold.ttf','vendor/inter/Inter-Bold.ttf','vendor/jspdf.umd.min.js','vendor/jspdf.plugin.autotable.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Netzwerk zuerst (Updates kommen sofort an), offline aus dem Cache.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
