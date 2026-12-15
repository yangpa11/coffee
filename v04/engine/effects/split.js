registerEffect('split',old=>{
 for(const node of all('.p2-stage>.tile,.p2-stage>.photo')){
  if(!old?.has(node.dataset.node))animate(node,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],480)
 }
 return 480
})
