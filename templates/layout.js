function image(id,root,cls=''){
 const a=el('img','',cls,root);a.dataset.asset=id;a.alt=media[id].alt;a.src=media[id].url
 return a
}
function render(p){
 pg.className=p.type
 if(p.type==='map'||p.type==='zoom'){
  const a=image(p.image,pg,'scene'),[x,y,z]=p.focus||[50,50,1]
  const offset=t=>Math.min(0,Math.max(100*(1-z),50-t*z))
  a.style.transform='translate('+offset(x)+'%,'+offset(y)+'%) scale('+z+')'
  if(p.focus)seen.add(p.id)
  const first=pages.findIndex((q,j)=>j>i&&q.type==='zoom'&&q.image===p.image)
  if(!p.focus)pages.forEach((q,j)=>{
   if(q.type!=='zoom'||q.image!==p.image)return
   const b=button((j===first?'다음 · ':seen.has(q.id)?'방문 · ':'')+q.title,()=>j===first?jump(j):detour(j),pg,'pin'+(j===first?' target':''))
   b.style.left=q.focus[0]+'%';b.style.top=q.focus[1]+'%'
  })
  el('div',p.focus?'현재 · '+p.title+'　'+p.text:p.title,'place')
  return
 }
 if(['cover','summary','info'].includes(p.type)){
  if(p.image)image(p.image,pg,'hero')
  const block=el('div','','copy')
  el('div',data.title,'label',block);el('h1',p.title,'',block);el('p',p.text,'',block)
  if(p.type==='summary')button('오답 기록',shelf,block)
  if(p.url){const a=el('a','유튜브에서 영상 보기 ↗','action',block);a.href=p.url;a.target='_blank';a.rel='noopener noreferrer'}
  return
 }
 el('div',({process:'과정 살펴보기',quiz:'필기 연습',cards:'사진 비교',steps:'순서 익히기'})[p.type],'label')
 el('h1',p.title)
 if(p.type==='process')processView(p)
 if(p.type==='quiz')quiz(p)
 if(p.type==='steps')steps(p)
 if(p.type==='cards'){
  const row=el('div','','cardsRow')
  p.images.forEach((id,j)=>{
   const b=button('',()=>{chosen[i]=j;paint()},row,'card')
   image(id,b);el('span',(chosen[i]===j?'✓ ':'')+p.options[j],'',b)
   b.setAttribute('aria-pressed',chosen[i]===j)
  })
 }
}
function processView(p){
 const row=el('div','','film')
 p.images.forEach((id,j)=>{
  const b=button('',()=>{if(j!==k&&performance.now()>=lock){if(j>k+1)detour(i,j);else jump(i,j)}},row,'frame')
  b.disabled=guided&&j>k
  b.setAttribute('aria-current',String(j===k))
  if(j<=k)image(id,b,'sample')
  el('span',(j+1)+'　'+p.options[j],'',b)
 })
 el('p',p.details?.[k]||'','detail')
}
