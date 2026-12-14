let preparing=false
async function prepare(){
 if(preparing)return
 preparing=true
 const status=(label,cls='')=>{
  $('ready').disabled=cls!=='fail'
  $('ready').textContent=cls==='fail'?'↻':cls==='ok'?'✓':''
  $('ready').title=label;$('ready').setAttribute('aria-label',label);$('ready').className=cls
 }
 if(data.inline)return status('파일 내장','ok')
 status('자료 준비 중')
 try{
  await navigator.serviceWorker.register('./edu-worker.js')
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('worker timeout')),12000))])
  if(!navigator.serviceWorker.controller)await new Promise((resolve,reject)=>{
   navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true})
   setTimeout(()=>navigator.serviceWorker.controller?resolve():reject(Error('control')),5000)
  })
  const base=new URL('./',location.href).href
  const prefix='edu:'+base+'|'+data.id+':',name=prefix+data.version
  const cache=await caches.open(name)
  const files=[location.href.split('#')[0],...new Set(Object.values(media).map(m=>m.url))]
  for(const [j,url] of files.entries()){
   for(let attempt=0;attempt<3;attempt++){
    try{
     let r=await cache.match(url)
     if(!r&&j){
      for(const old of await caches.keys()){
       if(!old.startsWith('edu:'+base+'|')||old===name)continue
       r=await (await caches.open(old)).match(url)
       if(r){await cache.put(url,r);break}
      }
     }
     if(!r){
      r=await fetch(url,{cache:j?'default':'reload',signal:AbortSignal.timeout(12000)})
      if(!r.ok)throw Error(url)
      if(j){const blob=await r.clone().blob(),bitmap=await createImageBitmap(blob);bitmap.close()}
      else if(!(await r.clone().text()).includes(data.version))throw Error('version')
      await cache.put(url,r)
     }
     break
    }catch(err){
     if(attempt===2)throw err
     await new Promise(res=>setTimeout(res,400*(attempt+1)))
    }
   }
  }
  await cache.put(base+'__ready__',new Response(data.version))
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
  status('오프라인 준비 완료','ok')
 }catch{status('오프라인 준비 실패 · 눌러서 재시도','fail');$('ready').onclick=prepare}finally{preparing=false}
}
paint();prepare()
