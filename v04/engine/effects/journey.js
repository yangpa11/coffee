registerEffect('journey',old=>{
 for(const node of all('.p2-stage>.tile')){
  if(!old?.has(node.dataset.node))animate(node,[{opacity:.55},{opacity:1}],360)
 }
 return 360
})
