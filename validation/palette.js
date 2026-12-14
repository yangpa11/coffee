()=>{
 const issues=[],layout=pg.dataset.layout
 const luma=s=>{
  const [r,g,b]=s.match(/[0-9.]+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
 }
 if(pg.querySelector('h1')&&!pg.querySelector('h1 em'))issues.push('제목 강조 누락')
 if(current().focusBody&&pg.querySelector('.words p,.local p')&&!pg.querySelector('p em'))issues.push('본문 강조 누락')
 for(const e of pg.querySelectorAll('em')){
  let bg='rgb(245,235,216)'
  for(let a=e.parentElement;a;a=a.parentElement){
   const c=getComputedStyle(a).backgroundColor
   if(!c.includes('rgba')){bg=c;break}
  }
  if(e.closest('.local'))bg='rgb(87,59,44)'
  const a=luma(bg)+.05,b=luma(getComputedStyle(e).color)+.05
  if(Math.max(a/b,b/a)<4.5)issues.push('대비 확인 '+e.textContent)
 }
 return issues
}
