// La aplicación se actualiza al abrirla con conexión. Las visitas siguen en el navegador.
const cachePocket='swoop-pocket-app-v1';
const raiz=new URL('./',self.location.href);
const ficheros=['index.html','app.webmanifest','icono-192.png','icono-512.png'].map(f=>new URL(f,raiz).href);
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
 const red=fetch(event.request,{cache:'no-cache'}).catch(()=>null);
 event.waitUntil((async()=>{
 const respuesta=await red;
 if(respuesta?.ok&&!respuesta.redirected){const copia=respuesta.clone();await (await caches.open(cachePocket)).put(clave,copia)}
 })());
 event.respondWith((async()=>{
 const respuesta=await red;
 if(respuesta?.ok)return respuesta;
 return (await (await caches.open(cachePocket)).match(clave))||respuesta||Response.error();
 })());
});
