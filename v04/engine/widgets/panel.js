let panelSource=null
const drawer=el('dialog','','w-drawer',document.body)
drawer.setAttribute('aria-label','보충 설명')
drawer.onclose=()=>{if(panelSource?.isConnected)panelSource.focus({preventScroll:true});panelSource=null}
document.addEventListener('keydown',e=>{
 if(!drawer.open)return
 if(['ArrowRight','ArrowLeft','PageDown','PageUp','Escape'].includes(e.key)){e.preventDefault();drawer.close()}
 e.stopImmediatePropagation()
},true)
drawer.addEventListener('click',e=>{if(e.target===drawer){
 const b=drawer.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)drawer.close()
}})
widgets.panel=(p,s,a)=>{
 const grid=grid3(a,p.items.length)
 p.items.forEach(([name,detail,extra],j)=>{
  const b=button('',()=>{
   drawer.replaceChildren();drawer.dataset.side=p.side||'right';panelSource=b
   const h=el('div','','w-row',drawer)
   el('strong','더 알아보기','',h);button('닫기 ×',()=>drawer.close(),h,'w-button')
   image(p.images[j],drawer)
   el('h2',name,'',drawer);el('p',extra,'',drawer)
   drawer.showModal()
   animate(drawer,[{translate:(p.side==='left'?'-':'')+'80% 0',opacity:.4},{translate:'0 0',opacity:1}],400)
  },grid,'w-card')
  image(p.images[j],b);el('strong',name,'',b);el('span',detail,'',b);el('small','자세히 보기　↗','',b)
 })
}
