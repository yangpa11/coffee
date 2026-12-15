widgets.poll=(p,s,a,msg)=>{
 const grid=grid3(a,p.labels.length,p.palette)
 p.labels.forEach((x,j)=>{
  const active=s.selection.includes(j)
  const b=photoCard(grid,p,j,()=>{
   const list=active?s.selection.filter(v=>v!==j):s.selection.concat(j)
   refresh(p,{selection:list,feedback:list.length?'내가 마셔 본 음료　'+list.length+'가지':''})
  })
  b.setAttribute('aria-pressed',active)
  if(active)flag(b,'✓ 선택',true)
 })
}
widgets.sequence=(p,s,a,msg,btn,demo)=>{
 const grid=grid3(a,p.labels.length,'Q')
 const shown=p.order.slice(s.done.length,s.done.length+k)
 p.labels.forEach((name,j)=>{
  const b=photoCard(grid,p,j,()=>{
   const ok=p.order[s.done.length]===j
   mark(p,ok)
   if(ok)s.done.push(j)
   refresh(p,{pick:j,feedback:ok?(s.done.length===p.order.length?'순서를 모두 맞혔어요.':'직접 완료　'+s.done.length+' / '+p.order.length):'다시 생각해 봐요. 지금 고를 것은 '+(s.done.length===0?'열매예요.':'볶기 전의 씨예요.')})
  })
  b.disabled=demo||s.done.includes(j)
  if(s.done.includes(j))flag(b,'직접 '+(s.done.indexOf(j)+1),true)
  else if(shown.includes(j))flag(b,'시범 '+(p.order.indexOf(j)+1),true)
  else if(!demo&&s.pick===j)flag(b,'↻ 재도전',false)
 })
 if(demo)msg.textContent='직접 완료 '+s.done.length+'개　·　시범 '+shown.length+'개'
}
