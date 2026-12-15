function picturePlane(p,a){
 const id=p.images[0], [w,h]=media[id].size
 const view=el('div','','w-view',a)
 const plane=el('div','','w-plane',view)
 const scale=Math.min(1020/w,620/h)
 plane.style.width=w*scale+'px';plane.style.height=h*scale+'px'
 image(id,plane)
 return plane
}
widgets.locate=(p,s,a,msg,btn,demo)=>{
 const plane=picturePlane(p,a)
 const list=el('div','','w-list',a)
 const pick=j=>{
  const ok=j===p.answer
  mark(p,ok)
  refresh(p,{pick:j,correct:ok,feedback:ok?'✓ 정답　껍질 안에 있던 씨예요.':'↻ 재도전　빨간 껍질 밖을 살펴보세요.'})
 }
 p.zones.forEach(([x,y,w,h],j)=>{
  const target=button(String(j+1),()=>pick(j),plane,'w-region')
  target.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+w*100+'%;height:'+h*100+'%'
  const choice=button('사진 '+(j+1)+'번',()=>pick(j),list,'w-choice')
  for(const b of [choice,target]){
   b.disabled=demo
   if((demo?p.answer:s.pick)===j)b.classList.add(j===p.answer?'right':'wrong')
  }
 })
 if(demo)msg.textContent='시범　'+(p.answer+1)+'번이 '+p.labels[p.answer]+'예요.'
}
widgets.mapMatch=(p,s,a,msg,btn,demo)=>{
 const plane=picturePlane(p,a),list=el('div','','w-list',a)
 const shown=p.labels.map((_,j)=>j).filter(j=>!s.done.includes(j)).slice(0,k)
 function pair(j,v){
  if(demo||s.done.includes(j)||s.done.includes(v))return
  if(v==null)return refresh(p,{spot:j,feedback:'이곳에 해당하는 나라를 눌러 보세요.'})
  const ok=j===v
  mark(p,ok);if(ok)s.done.push(j)
  refresh(p,{pick:null,spot:null,wrong:ok?null:j,feedback:ok?'✓ '+p.labels[j]+' 연결　·　직접 완료 '+s.done.length+' / '+p.labels.length:'↻ 재도전　나라가 있는 대륙을 떠올려 보세요.'})
 }
 p.zones.forEach(([x,y],j)=>{
  const linked=s.done.includes(j)||shown.includes(j)
  const b=button(linked?p.labels[j]:String(j+1),()=>pair(j,s.pick),plane,'w-dot')
  b.style.left=x*100+'%';b.style.top=y*100+'%'
  b.disabled=demo||linked
  if(linked)b.classList.add('right')
  else if(!demo&&s.spot===j)b.classList.add('selected')
  else if(!demo&&s.wrong===j)b.classList.add('wrong')
  b.ondragover=e=>e.preventDefault()
  b.ondrop=e=>{e.preventDefault();const v=e.dataTransfer.getData('text/plain');if(/^tag[0-9]+$/.test(v)&&Number(v.slice(3))<p.labels.length)pair(j,Number(v.slice(3)))}
 })
 p.order.forEach(j=>{
  const linked=s.done.includes(j),seen=shown.includes(j)
  const b=button((linked?'✓ 직접　':seen?'시범　':'')+p.labels[j],()=>{
    if(s.spot!=null)return pair(s.spot,j)
    refresh(p,{pick:j,wrong:null,feedback:'지도에서 '+p.labels[j]+'의 위치를 눌러 보세요.'})
  },list,'w-choice')
  b.disabled=demo||linked;b.draggable=!b.disabled
  b.ondragstart=e=>e.dataTransfer.setData('text/plain','tag'+j)
  b.setAttribute('aria-pressed',!demo&&s.pick===j)
  if(linked||seen)b.classList.add('right')
 })
 if(demo)msg.textContent='직접 완료 '+s.done.length+'개　·　시범 '+shown.length+'개'
}
