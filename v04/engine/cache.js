// Public web output only. A verified generation stays usable while a candidate is loading.
let preparing=false
function statusLabel(label,kind=''){
 const node=$('ready')
 node.disabled=kind!=='fail'
 node.textContent=kind==='fail'?'↻':kind==='ok'?'✓':''
 node.title=label;node.setAttribute('aria-label',label);node.className=kind
}
async function verifyResponse(response,url,isImage,decoded){
 if(!response?.ok)throw Error('read '+url)
 if(!isImage){
  if(!(await response.clone().text()).includes(data.version))throw Error('version')
  return
 }
 const bytes=await response.clone().arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
 if(hash.slice(0,16)!==new URL(url,location.href).searchParams.get('v'))throw Error('changed '+url)
 // Only a completed generation with matching bytes may reuse a prior decode check.
 if(decoded)return
 const bitmap=await createImageBitmap(new Blob([bytes]));bitmap.close()
}
async function prepare(){
 if(preparing)return
 preparing=true;statusLabel('자료 준비 중')
 try{
  const base=new URL('./',location.href).href
  await navigator.serviceWorker.register('./edu-worker.js',{scope:base})
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('worker timeout')),12000))])
  if(!navigator.serviceWorker.controller)await new Promise((resolve,reject)=>{
    navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true})
    setTimeout(()=>navigator.serviceWorker.controller?resolve():reject(Error('control')),5000)
  })
  const prefix='edu:'+base+'|'+data.id+':',name=prefix+data.version
  const cache=await caches.open(name),old=(await caches.keys()).filter(n=>n.startsWith(prefix)&&n!==name)
  const page=location.href.split('#')[0]
  const marker=base+'__ready__'
  const complete=await (await cache.match(marker))?.text()===data.version
  const pending=new Set(Object.values(media).map(m=>m.url))
  let fetchedPage=false,failed=null
  async function ensure(url,isImage){
   for(let attempt=0;attempt<3;attempt++){
    try{
     let r=await cache.match(url),write=!r
     if(!r&&isImage&&!attempt)for(const n of old){
      r=await (await caches.open(n)).match(url)
      if(r)break
     }
     if(!r){
      r=await fetch(url,{cache:isImage&&!attempt?'force-cache':'reload',signal:AbortSignal.timeout(12000)})
      if(!isImage)fetchedPage=true
     }
     await verifyResponse(r,url,isImage,complete&&!write)
     if(write)await cache.put(url,r)
     return
    }catch(err){
     if(complete)await cache.delete(marker)
     await cache.delete(url)
     if(attempt===2)throw err
     await new Promise(res=>setTimeout(res,300*(attempt+1)))
    }
   }
  }
  await ensure(page,false)
  // A short queue bounds peak decode memory. A detour takes priority at the next slot.
  async function fill(){
   while(pending.size&&!failed){
    const priority=all('img').map(a=>media[a.dataset.asset]?.url).find(x=>pending.has(x))
    const url=priority||pending.values().next().value
    pending.delete(url)
    try{await ensure(url,true)}catch(e){failed=e}
   }
  }
  await Promise.all([fill(),fill()])
  if(failed)throw failed
  await cache.put(marker,new Response(data.version))
  for(const pic of all('img'))if(pic.complete&&!pic.naturalWidth)pic.src=pic.src
  // A failed upgrade can leave its HTML in the candidate cache. Retire the
  // previous version only after an online confirmation of the current revision.
  if(old.length&&!complete&&!fetchedPage){
   try{
    const fresh=await fetch(page,{cache:'reload',signal:AbortSignal.timeout(3000)})
    await verifyResponse(fresh,page,false)
    fetchedPage=true
   }catch{} // The last working offline generation is still useful.
  }
  if(fetchedPage)for(const n of old){
   if(await caches.match(marker,{cacheName:n}))await caches.delete(n)
  }
  statusLabel('오프라인 준비 완료','ok')
 }catch(error){
  statusLabel('오프라인 준비 실패 · 눌러서 재시도','fail')
  $('ready').onclick=prepare
 }finally{preparing=false}
}
paint()
// Let the visible cover reach the renderer before background verification.
// A timeout also starts preparation in a hidden or suspended animation tab.
let started=false
function beginPreparation(){
 if(started)return
 started=true
 prepare()
}
const cover=one('img')
if(cover){
 cover.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(beginPreparation)))
 setTimeout(beginPreparation,220)
}else beginPreparation()
