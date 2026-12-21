// La portada guardada se puede abrir aunque la red del móvil tarde en responder.
const cachePocket='swoop-pocket-app-v1';
const raiz=new URL('./',self.location.href);
const ficheros=['index.html','app.webmanifest','icono-192.png','icono-512.png','abrir.html'].map(f=>new URL(f,raiz).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const app=await caches.open(cachePocket);
 await app.addAll(ficheros.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==raiz.origin||!url.pathname.startsWith(raiz.pathname))return;
 const clave=url.pathname===raiz.pathname?ficheros[0]:url.origin+url.pathname;
 if(!ficheros.includes(clave))return;
 const copia=caches.open(cachePocket).then(cache=>cache.match(clave)).catch(()=>null);
 const red=fetch(event.request,{cache:'no-cache'}).then(async r=>{
   if(!r.ok||r.redirected)return null;
   // Esperar al documento completo antes de sustituir la copia válida.
   await r.clone().arrayBuffer();
   return r;
 }).catch(()=>null);
 event.waitUntil(red.then(async r=>{
   if(!r)return;
   const clon=r.clone();
   try{await (await caches.open(cachePocket)).put(clave,clon)}catch{}
 }));
 event.respondWith((async()=>{
   const anterior=await copia;
   if(anterior){
     if(clave===ficheros[4])return anterior;
     const pausa=new Promise(ok=>setTimeout(()=>ok(null),1100));
     return (await Promise.race([red,pausa]))||anterior;
   }
   return (await red)||Response.error();
 })());
});
