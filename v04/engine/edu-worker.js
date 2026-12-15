// Only serve complete caches. The preview is scoped to its own directory.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,base=self.registration.scope
 if(req.method!=='GET'||req.cache==='reload')return
 const url=new URL(req.url)
 if(url.origin!==self.location.origin)return
 const page=req.mode==='navigate'&&req.url.startsWith(base)&&/\/(workshop|preview|check|lesson\d+)\.html$/.test(url.pathname)
 const picture=req.destination==='image'&&url.pathname.includes('/assets/')&&url.searchParams.has('v')
 if(!page&&!picture)return
 async function lookup(){
  for(const name of (await caches.keys()).reverse()){
   if(!name.startsWith('edu:'+base+'|'))continue
   const cache=await caches.open(name)
   if(!await cache.match(base+'__ready__'))continue
   const hit=await cache.match(req)
   if(hit)return hit
  }
 }
 if(page)event.respondWith(fetch(req).then(async r=>r.status>=500?(await lookup()||r):r).catch(async()=>await lookup()||Response.error()))
 else event.respondWith(lookup().then(hit=>hit||fetch(req)))
})
