function halt(){playing.forEach(x=>x.cancel());playing=[];all('.ghost,.lab-ghost',$('book')).forEach(x=>x.remove())}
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
