function routeShape(node,n){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 '+n.box.slice(2).join(' '))
 const line=document.createElementNS(ns,'path')
 line.setAttribute('d',n.d);line.setAttribute('pathLength','1')
 svg.append(line);node.append(svg)
}
registerEffect('path',old=>{
 for(const line of all('.p2-stage .route path')){
  if(!old?.has(line.closest('.route').dataset.node))animate(line,[{strokeDashoffset:1},{strokeDashoffset:0}],580)
 }
 return 580
})
