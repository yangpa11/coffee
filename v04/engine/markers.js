// Coordinates follow the full image, independent of the viewport or display scale.
function markLocations(p,art,copy){
 const im=one('.lab-zoom',art)
 if(p.mapPins)im.style.objectFit='contain'
 if(k%2){
  el('div',resume?'자유 방문　/　전체로 복귀':'현재 위치','geo-tag',copy)
  return
 }
 if(!p.mapPins)return
 im.style.objectFit='contain'
 const box=el('div','','geo-pins',art)
 function place(){
  if(!im.naturalWidth||!box.isConnected)return
  const ratio=Math.min(art.clientWidth/im.naturalWidth,art.clientHeight/im.naturalHeight)
  Object.assign(box.style,{width:im.naturalWidth*ratio+'px',height:im.naturalHeight*ratio+'px'})
 }
 im.addEventListener('load',place,{once:true});place()
 for(const [a,f] of p.frames.entries()){
  if(!(a%2))continue
  const pin=button(String((a+1)/2),()=>labSelect(a),box,'geo-dot')
  pin.setAttribute('aria-label',f.name+' 확대')
  pin.style.left=f.lens[0]+'%';pin.style.top=f.lens[1]+'%'
  if(visits.has(p.id+'-'+a))pin.classList.add('visited')
 }
}
