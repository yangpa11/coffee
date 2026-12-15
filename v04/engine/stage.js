// Draw final positions first. Optional transitions never change navigation or grading.
const hooks=new Map()
function registerEffect(id,fn){hooks.set(id,fn)}
function stageSnapshot(){
 const list=new Map()
 for(const node of all('.p2-stage>[data-node]')){
  list.set(node.dataset.node,{x:node.offsetLeft,y:node.offsetTop,w:node.offsetWidth,h:node.offsetHeight,
   asset:node.dataset.asset,value:Number(node.dataset.value||0)})
 }
 return list
}
function pickingReturn(index){return !!current().scene[index].overview}
function stageChoice(index){
 if(locked()||k===index)return
 if(resume&&(index===resume[1]||pickingReturn(index)))return restore()
 if(index!==k+1)return detour(i,index)
 jump(i,index)
}
function renderStage(p){
 pg.className='p2'
 const f=p.scene[k]
 el('div',p.section,'label')
 el('h1',p.title)
 const stage=el('div','','p2-stage')
 for(const n of f.nodes){
  const [x,y,w,h]=n.box
  const cls='object '+(n.kind==='label'?'copy':n.kind)+' '+(n.tone||'paper')
  const node=n.to==null?el('div','',cls,stage):button('',()=>stageChoice(n.to),stage,cls)
  node.dataset.node=n.id
  Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
  if(n.asset){
   node.dataset.asset=n.asset
   image(n.asset,node)
  }
  if(n.kind==='route')routeShape(node,n)
  if(n.kind==='meter')meterShape(node,n)
  else if(n.text)el('strong',n.text,'',node)
  if(n.sub)el('span',n.sub,'',node)
  if(n.to!=null)node.setAttribute('aria-label',n.action||n.text||media[n.asset].alt)
  if(n.to!=null&&n.kind==='tile'&&visits.has(p.scene[n.to].id)){
   node.classList.add('visited')
   node.setAttribute('aria-label',node.getAttribute('aria-label')+' 방문')
  }
 }
 const row=el('div','','p2-row')
 el('p',f.caption,'',row)
 const rail=el('div','','p2-rail',row)
 p.scene.forEach((step,index)=>{
  if(step.overview&&index!==0)return
  if(step.overview&&index===0){
   const there=f.overview?k:(resume?resume[1]:k+1)
   const b=button('전체',()=>stageChoice(there),rail,'p2-tab')
   b.disabled=!!f.overview;b.setAttribute('aria-current',String(b.disabled));return
  }
  const b=button(step.label,()=>stageChoice(index),rail,'p2-tab')
  b.setAttribute('aria-current',String(index===k))
  b.disabled=index===k
 })
}
function playStage(prev){
 const f=current().scene[k]
 let ms=0
 for(const name of f.effects||[]){
  const run=hooks.get(name)
  if(!run)throw Error('missing effect '+name)
  ms=Math.max(ms,run(prev,f)||0)
 }
 if(!ms){animate(one('.p2-stage'),[{opacity:.8},{opacity:1}],360);ms=360}
 return ms
}
