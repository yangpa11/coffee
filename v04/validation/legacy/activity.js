()=>{
 const warn=[],rect=e=>e.getBoundingClientRect()
 const bg=getComputedStyle(pg).backgroundImage
 if(bg.includes('linear-gradient') && !/^linear-gradient\((90deg|270deg|to right|to left)/.test(bg)){
  const stops=bg.match(/[\d.]+%/g)||[]
  if(stops.some((v,n)=>n&&stops[n-1]===v))warn.push('배경 경계 확인')
 }
 const coords=[]
 for(const e of all('.options button,.options img,.feedback .reveal')){
  const r=rect(e)
  coords.push(r.left,r.top,r.width,r.height)
  if(e.tagName==='IMG'){
   const scale=Math.min(r.width/e.naturalWidth,r.height/e.naturalHeight)
   const area=rect(e.parentNode)
   if(e.naturalWidth*scale<area.width*.85||e.naturalWidth*e.naturalHeight*scale*scale<area.width*area.height*.52)warn.push('사진 여백 확인')
  }
 }
 for(const cap of all(".caption")){if(cap.scrollWidth>cap.clientWidth+1)warn.push("보기 넘침")}
 for(const e of all(".options .yes:has(img)")){if(getComputedStyle(e).backgroundColor==="rgb(49, 87, 57)")warn.push("선택 배경 확인")}
 const btns=all('.feedback button')
 if(btns.some(e=>Math.abs(rect(e).top-rect(btns[0]).top)>1))warn.push('버튼 정렬')
 if(coords.length){
  const saved=(window.quizBoxes??={})[current().id]??=coords
  if(saved.length!==coords.length||saved.some((x,j)=>Math.abs(x-coords[j])>1))warn.push('공개 전후 이동')
 }
 return warn
}
