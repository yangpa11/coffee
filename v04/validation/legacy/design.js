()=>{
 const warnings=[]
 const nodes=s=>Array.from(document.querySelectorAll(s)).filter(a=>a.clientWidth&&!a.hidden)
 const box=a=>a.getBoundingClientRect()
 const screen=box(document.querySelector('#book'))
 for(const a of nodes('header,#page,h1,button:not(#ready),.feedback,.copy p,.place,.detail,.label')){
  const id=a.tagName+' '+a.className
  if(!a.matches('#page.zoom')&&(a.scrollWidth>a.clientWidth+2||a.scrollHeight>a.clientHeight+2))warnings.push('영역 초과 '+id)
  if(parseFloat(getComputedStyle(a).fontSize)<18)warnings.push('작은 글자 '+id)
  const r=box(a)
  if(r.left<screen.left-1||r.top<screen.top-1||r.bottom>screen.bottom+1||r.right>screen.right+1)warnings.push('화면 이탈 '+id)
 }
 for(const a of nodes('h1,.copy p,.feedback span,.detail,.options button,.place')){
  const range=document.createRange();range.selectNodeContents(a)
  const lines=[...range.getClientRects()].filter(r=>r.width>1&&r.height<100);if(lines.length===2&&Math.abs(lines[0].top-lines[1].top)<5)continue
  if(lines.length===2&&lines[0].width>=lines[1].width)warnings.push('두 줄 순서 '+a.innerText)
 }
 for(const group of ['header button,header a,header output,header b','.pin,.place','.options button','.sequence button','.frame','.card']){
  const list=nodes(group)
  for(let i=0;i<list.length;i++)for(const other of list.slice(i+1)){
   const a=box(list[i]),b=box(other)
   if(Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1)warnings.push('겹침 '+group)
  }
 }
 const expected=document.querySelector('#book').classList.contains('active')?'rgb(53, 128, 70)':'rgb(217, 99, 34)'
 if(getComputedStyle(document.querySelector('#bar')).backgroundColor!==expected)warnings.push('진행바 색상')
 return warnings
}
