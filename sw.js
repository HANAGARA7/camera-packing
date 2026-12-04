const CACHE='camera-packing-v3';
const PREFIX='camera-packing-v';
const scope=self.registration.scope;
const indexURL=new URL('index.html',scope).href;
const rootURL=new URL('./',scope).href;
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(['./','./index.html','./manifest.webmanifest','./icon.png'].map(url=>new Request(new URL(url,scope),{cache:'reload'})));
 await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name!==CACHE&&name.startsWith(PREFIX)&&/^\d+$/.test(name.slice(PREFIX.length)))await caches.delete(name);
 await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(scope))e.respondWith((async()=>{
  const c=await caches.open(CACHE);return (await c.match(e.request))||fetch(e.request);
 })());
});
self.addEventListener('message',e=>{
 if(!e.data||e.data.type!=='MANUAL_REFRESH'||!e.ports[0])return;
 const port=e.ports[0];e.waitUntil((async()=>{
  try{
   const response=await fetch(indexURL,{cache:'no-store'});
   if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw new Error('Invalid HTML');
   const html=await response.clone().text();if(!html.includes('const sections=')||!html.includes('id="manual-update"'))throw new Error('Invalid app');
   const c=await caches.open(CACHE);await c.put(indexURL,response.clone());await c.put(rootURL,response.clone());
   port.postMessage({ok:true});
  }catch(e){port.postMessage({ok:false})}
 })());
});
