const cleanups=new Set()
function halt(){for(const f of cleanups)f();cleanups.clear();playing.forEach(x=>x.cancel());playing=[];all('.ghost,.lab-ghost',$('book')).forEach(x=>x.remove())}
function animate(el,frames,ms=380,delay=0,pseudoElement=null){
 if(!enabled||!el)return;
 let a=el.animate(frames,{pseudoElement,duration:ms,delay,easing:'cubic-bezier(.25,.72,.25,1)',fill:'backwards'});playing.push(a);return a
}
function motionLabel(){ $('motion').textContent='전환 효과 '+(enabled?'켬':'끔');$('motion').setAttribute('aria-pressed',String(enabled));$('book').classList.toggle('still',!enabled)}
$('motion').onclick=()=>{halt();lock=0;enabled=!enabled;motionLabel()};motionLabel();
function processBox(){
 const list=new Map()
 for(const item of pg.querySelectorAll('.sample'))list.set(item.dataset.asset,item.getBoundingClientRect())
 return list.size?list:null
}
function movePhoto(before){
 const scale=$('book').getBoundingClientRect().width/1920
 for(const item of pg.querySelectorAll('.sample')){
  const a=before.get(item.dataset.asset),b=item.getBoundingClientRect()
  if(!a){animate(item,[{opacity:0},{opacity:1}],300,280);continue}
  const dx=(a.left+a.width/2-b.left-b.width/2)/scale
  const dy=(a.top+a.height/2-b.top-b.height/2)/scale
  animate(item,[{transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+')'},{transform:'none'}],600)
 }
 return 600
}

function captureMotion(){
 const cam=one('.lab-zoom,.scene')
 return {cam:cam?.src, transform:cam?.style.transform, samples:processBox(), token:one('.token')?.getBoundingClientRect(),
   nodes:typeof stageSnapshot==='function'?stageSnapshot():null}
}
function playTransition(old,prior){
 if(!enabled)return 0
 const p=current(),same=prior[0]===i
 if(p.scene)return playStage(same?old.nodes:null)
 const cam=one('.lab-zoom,.scene')
 if(cam&&old.cam===cam.src&&old.transform!==cam.style.transform){
  animate(cam,[{transform:old.transform},{transform:cam.style.transform}],900)
  return 900
 }
 if(p.lab==='layers'&&same&&Math.abs(prior[1]-k)===1)return labSeparate(prior[1])
 if(old.samples&&processBox())return movePhoto(old.samples)
 const token=one('.token')
 if(token&&old.token){
   const scale=$('book').getBoundingClientRect().width/1920
   animate(token,[{transform:'translateX('+((old.token.left-token.getBoundingClientRect().left)/scale)+'px)'},{transform:'none'}],600)
   return 600
 }
 if(same&&p.lab==='branch'){
  if(k>prior[1])animate(one('.fork-leaf:last-child .fork-line'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],380)
  return 380
 }
 if(same&&(['sort','compare','locate'].includes(p.lab)||p.type==='quiz'||p.studio==='tickets'))return 100
 animate(pg,[{opacity:.78},{opacity:1}],380)
 return 380
}
