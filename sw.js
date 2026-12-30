/* versão 97c98554156a. Usa IndexedDB e não Cache: outra app no mesmo endereço (Wanderboard) apaga as caches que não são dela */
const V='e/97c98554156a/',F=['','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
const bd=()=>new Promise((r,j)=>{const q=indexedDB.open('guia-offline',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const faz=async(m,f)=>{const d=await bd();try{return await new Promise((r,j)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>j(t.error)})}finally{d.close()}};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const L=await Promise.all(F.map(async f=>{const r=await fetch(new Request('./'+f,{cache:'reload'}));if(!r.ok)throw Error(f+' '+r.status);return[V+f,{b:await r.arrayBuffer(),t:r.headers.get('Content-Type')||''}]}));
 await faz('readwrite',s=>{for(const[k,v]of L)s.put(v,k)});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const K=await faz('readonly',s=>s.getAllKeys());await faz('readwrite',s=>{for(const k of K)if(k.startsWith('e/')&&!k.startsWith(V))s.delete(k)});await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),b=new URL('./',location.href).pathname;if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(b))return;
 const f=e.request.mode==='navigate'?'':u.pathname.slice(b.length);if(!F.includes(f))return;
 e.respondWith(faz('readonly',s=>s.get(V+f)).catch(()=>null).then(r=>r?new Response(r.b,{headers:{'Content-Type':r.t}}):fetch(e.request)))});
