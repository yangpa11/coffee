function meterShape(node,n){
 node.dataset.value=n.value
 node.dataset.max=n.max
 node.dataset.decimals=n.decimals||0
 el('strong',n.text,'',node)
 el('output',n.value.toFixed(n.decimals||0),'',node)
 el('span',n.unit,'',node)
 const bar=el('div','','meter-track',node)
 el('i','','',bar).style.transform='scaleX('+n.value/n.max+')'
 node.setAttribute('aria-label',n.text+' '+n.value+n.unit)
}
registerEffect('count',old=>{
 for(const node of all('.p2-stage>.meter')){
  const start=old?.get(node.dataset.node)?.value||0
  const end=Number(node.dataset.value),out=one('output',node),t0=performance.now()
  if(start===end)continue
  const digits=Number(node.dataset.decimals)
  let raf
  function finish(){cancelAnimationFrame(raf);out.textContent=end.toFixed(digits);cleanups.delete(finish)}
  function update(t){
   const part=Math.min(1,Math.max(0,(t-t0)/600))
   if(part>=1)return finish()
   const text=(start+(end-start)*part).toFixed(digits)
   if(out.textContent!==text)out.textContent=text
   raf=requestAnimationFrame(update)
  }
  cleanups.add(finish);update(t0)
  const frame=v=>({transform:'scaleX('+v/node.dataset.max+')'})
  const tween=animate(one('i',node),[frame(start),frame(end)],600)
  tween.effect.updateTiming({easing:'linear'})
 }
 return 600
})
