function moveObjects(old,filter=()=>true,duration=600){
 if(!old)return 0
 let changed=false
 for(const node of all('.p2-stage>[data-node]')){
  const a=old.get(node.dataset.node)
  if(!a||a.asset!==node.dataset.asset||!filter(node))continue
  const dx=a.x+a.w/2-node.offsetLeft-node.offsetWidth/2
  const dy=a.y+a.h/2-node.offsetTop-node.offsetHeight/2
  const z=Math.min(a.w/node.offsetWidth,a.h/node.offsetHeight)
  if(!dx&&!dy&&z===1)continue
  changed=true
  animate(node,[{transform:'translate('+dx+'px,'+dy+'px) scale('+z+')'},{transform:'none'}],duration)
 }
 return changed?duration:0
}
registerEffect('morph',old=>moveObjects(old))
