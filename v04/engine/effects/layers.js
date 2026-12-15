registerEffect('layers',old=>{
 for(const node of all('.p2-stage>[data-node]')){
  if(!old?.has(node.dataset.node)&&!node.matches('.route,.meter'))animate(node,[{opacity:0},{opacity:1}],380)
 }
 return 380
})
