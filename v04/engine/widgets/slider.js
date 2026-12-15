widgets.slider=(p,s,a,msg)=>{
 const left=el('div','','w-photo',a),right=el('div','','w-controller',a)
 const scenario=p.widget==='scenario'
 const range=el('input','','w-range',right)
 range.type='range';range.min=0;range.max=p.items.length-1;range.step=1
 range.setAttribute('aria-label',scenario?'주문 선택':'커피 단계')
 const buttons=el('div','','w-ticks',right),output=el('div','','w-output',right),pic=image(p.images[k],left)
 function display(index,fx){
  const [name,detail,desc]=p.items[index],value=scenario?detail:index+1,max=scenario?Math.max(...p.items.map(x=>x[1])):p.items.length
  range.value=index;range.setAttribute('aria-valuetext',name)
  const asset=p.images[index]
  pic.src=media[asset].url;pic.alt=media[asset].alt;pic.dataset.asset=asset
  Array.from(buttons.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
  output.replaceChildren()
  const heading=el('div','','w-row',output)
  el('strong',name,'',heading);el('b',scenario?value+'잔':value+' / '+max,'',heading)
  const bar=el('div','','w-graph',output)
  for(let j=0;j<max;j++)el('i','',j<value?'filled':'',bar)
  el('p',scenario?desc:detail,'',output)
  msg.textContent=scenario?'주문 예시　·　'+name+' '+value+'잔':desc
  if(fx)animate(pic,[{opacity:.6},{opacity:1}],350)
 }
 function choose(j){
  if(j===k)return
  halt();lock=0;historyStack.push([...point(),resume])
  if(guided&&j!==k+1&&!resume)resume=point()
  else if(resume&&resume[0]===i&&resume[1]===j)resume=null
  k=j;pg.dataset.stop=key();visits.add(key())
  $('prev').disabled=false;$('resume').hidden=!resume;$('next').disabled=!target()
  display(j,true)
 }
 p.items.forEach(([name],j)=>button(name,()=>choose(j),buttons,'w-tick'))
 range.oninput=()=>choose(Number(range.value))
 range.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))e.stopPropagation();else if(e.code==='KeyN'){e.stopPropagation();pg.focus();document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyN'}))}}
 display(k,false)
}
widgets.scenario=widgets.slider
