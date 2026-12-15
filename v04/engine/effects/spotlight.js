registerEffect('spotlight',old=>{
 for(const node of all('.p2-stage>.ring')){
  const a=old?.get(node.dataset.node)
  if(!a)animate(node,[{opacity:0},{opacity:1}],380)
  else animate(node,[{transform:'translate('+(a.x-node.offsetLeft)+'px,'+(a.y-node.offsetTop)+'px)'},{transform:'none'}],440)
 }
 return 440
})
