()=>{
 const issues=[]
 for(const a of all('.fork-board,.fork-root,.fork-leaf,.compare-grid,.compare-row,.lab-body,.lab-art,.lab-copy,.lab-feedback,.lab-insight,.lab-strip,.lab-order,.lab-choice,.lab-detail')){
  if(a.matches('.lab-focus .lab-art')){
   const r=a.getBoundingClientRect(),f=a.querySelector('img').getBoundingClientRect()
   if(getComputedStyle(a).overflow!=='hidden'||f.top>r.top+1||f.bottom<r.bottom-1||f.left>r.left+1||f.right<r.right-1)issues.push('확대 영역 경계 확인')
   continue
  }
  if(a.scrollHeight>a.clientHeight+2||a.scrollWidth>a.clientWidth+2)issues.push('영역 초과 '+a.className)
 }
 for(const group of ['.lab-tab','.lab-part','.lab-choice','.lab-feedback button']){
  const boxes=all(group).map(a=>a.getBoundingClientRect())
  for(const [j,a] of boxes.entries())for(const b of boxes.slice(j+1)){
   if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)issues.push('겹침 '+group)
  }
 }
 return issues
}
