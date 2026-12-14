// Visual explorations are data-driven. Only learner input writes to labResponses.
const labResponses=new Map(),labSeen=new Set()
function labState(id=key()){
 if(!labResponses.has(id))labResponses.set(id,{pick:null,progress:0})
 return labResponses.get(id)
}
function labTarget(p){
 if(p.lab==='locate'){
  const n=Math.floor(k/2)
  if(guided&&k%2===0&&labState().pick!==p.tasks[n].target)return k+1
  return n+1<p.tasks.length?2*n+2:null
 }
 if(p.lab==='sort'){
  const n=Math.max(k,labState(p.id).progress)
  return n<p.options.length?n+1:null
 }
 return guided&&k+1<p.frames.length?k+1:null
}
function labForward(p){
 if(resume&&resume[0]===i){restore();return true}
 const next=labTarget(p)
 if(next==null)return false
 jump(i,next);return true
}
function labSelect(j){
 if(j===k||performance.now()<lock)return
 if(guided&&j!==k+1)return detour(i,j)
 jump(i,j)
}
function labSvg(p,parent){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 '+p.box.join(' '))
 svg.setAttribute('aria-label',p.alt)
 parent.append(svg);return svg
}
function labPath(svg,part,fn){
 const node=document.createElementNS(svg.namespaceURI,'path')
 node.setAttribute('d',part.path)
 node.setAttribute('fill',part.color)
 node.setAttribute('fill-rule','evenodd')
 svg.append(node)
 if(fn){
  node.setAttribute('tabindex',0);node.setAttribute('role','button')
  node.setAttribute('aria-label',part.label||part.name)
  node.onclick=e=>{e.stopPropagation();fn()}
  node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)fn()}}
 }
 return node
}
function labView(p){
 pg.className='lab lab-'+p.lab
 el('div',p.section,'label');el('h1',p.title)
 if(p.lab==='sort')return labSort(p)
 const body=el('div','','lab-body'),art=el('div','','lab-art',body),copy=el('div','','lab-copy',body)
 if(p.lab==='locate')return labLocate(p,art,copy)
 const frame=p.frames[k]
 labSeen.add(key())
 if(p.lab==='focus'){
  const im=image(frame.asset,art,'lab-zoom')
  const [x,y,z]=frame.lens||[50,50,1]
  const pan=t=>Math.min(0,Math.max(100*(1-z),50-t*z))
  im.style.transform='translate('+pan(x)+'%,'+pan(y)+'%) scale('+z+')'
  if(frame.spot){
   const [a,b]=frame.spot
   const pin=button('＋',()=>labSelect(k+1),art,'lab-pin')
   pin.setAttribute('aria-label',p.frames[k+1].name+' 확대')
   pin.style.left=a+'%';pin.style.top=b+'%'
  }
  el('b',frame.name,'lab-name',copy)
  el('p',frame.text,'',copy)
  if(frame.detail)el('div',frame.detail,'lab-detail',copy)
 }else labLayers(p,art,copy)
 const strip=el('div','','lab-strip')
 p.frames.forEach((f,j)=>{
  const b=button('',()=>labSelect(j),strip,'lab-tab')
  b.setAttribute('aria-current',k===j)
  el('small',k===j?'현재':labSeen.has(p.id+'-'+j)?'✓':String(j+1).padStart(2,'0'),'',b)
  el('span',f.tag||f.name,'',b)
 })
}
function labLayers(p,art,copy){
 const last=p.frames.length-1,frame=p.frames[k]
 if(k===0||k===last)image(p.images[Number(k===last)],art,'lab-whole')
 else{
  const svg=labSvg(p,art)
  p.parts.forEach((part,j)=>{
   const node=labPath(svg,part,()=>labSelect(j+2))
   node.dataset.layer=j
   if(j<k-2)node.classList.add('lab-removed')
   if(j===k-2)node.classList.add('lab-now')
  })
 }
 const list=el('div','','lab-list',copy)
 p.parts.forEach((part,j)=>{
  const b=button('',()=>labSelect(j+2),list,'lab-part')
  b.setAttribute('aria-current',j+2===k)
  if(j+2<=k){
   const miniature=labSvg(p,b)
   labPath(miniature,part)
   el('strong',part.name,'',b)
   el('span',part.gloss,'',b)
  }else el('span',(j+1)+'번째 층','',b)
 })
 el('p',frame.text,'lab-insight',copy)
 el('small',frame.caption||p.caption,'lab-caption',art)
}
function labSeparate(old){
 const p=current(),j=Math.max(old,k)-2
 if(j<0||j>=p.parts.length||!enabled){animate(pg,[{opacity:.72},{opacity:1}],260);return 260}
 const shell=one('.lab-art svg'),target=all('.lab-part')[j]
 const a=shell.getBoundingClientRect(),b=target.getBoundingClientRect(),scale=$('book').getBoundingClientRect().width/1920
 const ghost=labSvg(p,pg);ghost.classList.add('lab-ghost')
 const bounds=pg.getBoundingClientRect()
 Object.assign(ghost.style,{left:(a.left-bounds.left)/scale+'px',top:(a.top-bounds.top)/scale+'px',width:a.width/scale+'px',height:a.height/scale+'px'})
 labPath(ghost,p.parts[j])
 const dx=(b.left-a.left-a.width/2)/scale+54,dy=(b.top+b.height/2-a.top-a.height/2)/scale
 const frames=[{transform:'none',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.13)',opacity:.8}]
 if(old>k)frames.reverse()
 const motion=animate(ghost,frames,480)
 motion.onfinish=motion.oncancel=()=>ghost.remove()
 if(k>old)animate(target,[{opacity:.18},{opacity:1}],180,320)
 return 510
}
function labLocate(p,art,copy){
 const n=Math.floor(k/2),q=p.tasks[n],demo=k%2===1,s=labState()
 const picked=demo?q.target:s.pick,ok=picked===q.target
 const choose=j=>{if(!demo){s.pick=j;paint()}}
 if(p.photo)image(p.images[0],art,'lab-real')
 const svg=labSvg(p,art)
 if(!demo){
  svg.onclick=()=>choose(-1)
  if(p.photo)art.onclick=e=>{if(e.target===art)choose(-1)}
 }
 p.parts.forEach((part,j)=>{
  const node=labPath(svg,part,demo?null:()=>choose(j))
  if(p.photo)node.classList.add('lab-region')
  if(picked===j)node.classList.add(ok?'lab-correct':'lab-miss')
 })
 el('b',(demo?'시범　':'')+q.question,'lab-name',copy)
 if(p.photo&&!ok&&p.prompt)el('p',p.prompt,'lab-insight',copy)
 else image(p.images[p.photo&&ok?1:0],copy)
 const foot=el('div','','lab-feedback')
 foot.setAttribute('aria-live','polite')
 el('span',ok?(demo?'시범　':'✓ 정답　')+q.reason:picked==null?p.text:'재도전　'+q.hint,'',foot)
 if(demo)button('직접 풀기',()=>jump(i,k-1),foot)
 else{
  button('다시 하기',()=>{s.pick=null;paint()},foot)
  if(n+1<p.tasks.length)button(p.advance||'다음 활동',()=>jump(i,k+2),foot).disabled=!ok
 }
}
function labSort(p){
 const state=labState(p.id),n=Math.max(state.progress,k)
 const row=el('div','','lab-order')
 p.options.forEach((s,j)=>el('b',j<n?s:String(j+1),j<n?'lab-done':'',row))
 const choices=el('div','','lab-choices')
 for(const j of p.order){
  const b=button('',()=>{
   if(j===n){state.progress++;state.pick=null}else state.pick=j
   paint()
  },choices,'lab-choice')
  b.disabled=!!k||j<n
  b.classList.toggle('lab-done',j<n)
  image(p.images[j],b);el('span',(j<n?'✓　':'')+p.options[j],'',b)
 }
 const foot=el('div','','lab-feedback')
 el('span',k?'시범　'+n+' / '+p.options.length:n===p.options.length?p.reason:state.pick!=null?'재도전　'+p.hints[n]:p.text,'',foot)
 button('다시 하기',()=>{labResponses.delete(p.id);jump(i)},foot)
}
