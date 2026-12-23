const version='a3ce46007e643b';
const nombre='swoop-pocket-vitrina-'+version;
const raiz=new URL('./',self.location.href);
const rutas=['index.html','app.webmanifest','icono-192.png','icono-512.png','abrir.html','agenda.html','kocinax.html','martonda.html','lusan.html'].map(f=>new URL(f,raiz).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const app=await caches.open(nombre);
 await Promise.all(rutas.map(async url=>{
   const r=await fetch(url+'?v='+version,{cache:'reload'});
   if(!r.ok||r.redirected)throw Error('Paquete incompleto');
   if(url.endsWith('agenda.html')&&!(await r.clone().text()).includes('name="pocket" content="'+version+'"'))throw Error('Actualización en curso');
   await app.put(url,r);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const cliente of await self.clients.matchAll({type:'window'})){
   if(cliente.url.startsWith(raiz.href))cliente.postMessage({version});
 }
 for(const key of await caches.keys()){
   if(key.startsWith('swoop-pocket-vitrina-')&&key!==nombre)await caches.delete(key);
 }
})()));
self.addEventListener('message',e=>{if(e.data==='version')e.source?.postMessage({version})});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==raiz.origin||!url.pathname.startsWith(raiz.pathname))return;
 const clave=url.pathname===raiz.pathname?rutas[0]:url.origin+url.pathname;
 if(!rutas.includes(clave))return;
 event.respondWith((async()=>{
   const r=await (await caches.open(nombre)).match(clave);
   return r||fetch(event.request,{cache:'reload'});
 })());
});
