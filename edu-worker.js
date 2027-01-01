// Only regular lessons and their versioned pictures. Never intercept the exam or other subjects.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,base=self.registration.scope
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const url=new URL(req.url),rel=req.url.slice(base.length).split('?')[0]
 const page=req.mode==='navigate'&&/^(check|lesson\d+)\.html$/.test(rel)
 const image=req.destination==='image'&&rel.startsWith('assets/')&&url.searchParams.has('v')
 if(!page&&!image||image&&req.cache==='reload')return
 async function lookup(){
  const prefix='edu:'+base+'|',marker=base+'__ready__'
  let repair
  for(const name of (await caches.keys()).reverse()){
   if(!name.startsWith(prefix))continue
   if(page&&rel!=='check.html'&&!name.startsWith(prefix+rel.slice(0,-5)+':'))continue
   const cache=await caches.open(name)
   const ready=await cache.match(marker)
   if(!ready)continue
   const version=name.slice(name.lastIndexOf(':')+1)
   const marked=await ready.text()===version
   const hit=await cache.match(req)
   if(!hit?.ok)continue
   if(page&&version.length===64){
    if(!await validPage(hit,version)){await cache.delete(marker);continue}
    // A damaged marker must never outrank a complete generation. A valid
    // document may still reopen for a full check if nothing else survives.
    if(!marked){repair=hit;continue}
   }else if(!marked)continue
   if(image){
    const v=url.searchParams.get('v')
    if(!v||!(await checksum(await hit.clone().arrayBuffer())).startsWith(v))continue
   }
   return hit
  }
  return repair
 }
 if(page)event.respondWith(fetch(req).then(async r=>r.status>=500?(await lookup()||r):r)
       .catch(async()=>await lookup()||Response.error()))
 else event.respondWith(lookup().then(hit=>hit||fetch(req)))
})

async function checksum(bytes){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function validPage(response,generation){
 if(!response?.ok)return false
 const html=(await response.clone().text()).replace(/\r\n?/g,'\n')
 const stamp="/*edu-revision*/'"+generation+"'"
 if(!html.includes(stamp))return false
 return await checksum(new TextEncoder().encode(html.replace(stamp,"/*edu-revision*/'BUILD'")))===generation
}
