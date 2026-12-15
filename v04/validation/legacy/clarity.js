()=>{
 const p=current(),issues=[]
 if(p.type!=='quiz'&&!['locate','sort','compare'].includes(p.lab)&&p.studio!=='tickets')return issues
 const checked=new Set()
 for(const item of [pg,...pg.querySelectorAll('img,.lab-choice,.options button,.compare-gap,.lab-feedback,.st-opt')]){
  for(let a=item;a&&a!==pg.parentElement;a=a.parentElement){
   if(checked.has(a))break
   checked.add(a)
   const s=getComputedStyle(a)
   if(+s.opacity<.995||/opacity\(|brightness\(|blur\(|grayscale\(/.test(s.filter))issues.push('응답 화면 흐림 '+a.tagName+'.'+a.className+' '+s.opacity+' '+s.filter)
  }
 }
 return issues
}
