// Lab-only frame controls. No lesson data is written to persistent storage.
const side=window.frameElement.id==='a'?0:1,oldPlayer=data.engine==='0.3.0-rc7'
const overlay=()=>document.querySelector('dialog[open]')
const originalJump=jump
let priorFrame=null, redoing=false
jump=function(...args){
 if(!redoing)priorFrame=point()
 originalJump(...args)
}
const controls=()=>[...document.querySelectorAll('main button,main [role=button],dialog[open] button')]
function revisit(){
 if(overlay())return
 const original=point(),r=resume
 if(priorFrame&&enabled&&priorFrame[0]===i&&!['exam','sequence','mapMatch','locate'].includes(current().widget)){
  const older=priorFrame
  redoing=true
  enabled=false;originalJump(...older,true,null)
  enabled=true;originalJump(...original,true,r)
  redoing=false
 }else{
  halt();animate(pg,[{opacity:.38},{opacity:1}],380)
  lock=performance.now()+(enabled?380/window.rate:80)
 }
}
function navigate(n){
 if(overlay())overlay().close()
 const before=enabled;enabled=false
 resume=null;priorFrame=null
 originalJump(oldPlayer?0:n,0,true,null)
 historyStack.length=0;$('prev').disabled=true;enabled=before
 lock=0;motionLabel()
}
window.live={
 go:n=>navigate(n),
 state:()=>({idx:oldPlayer?(i===0?1:2):i,stage:k,id:key(),title:current().title,mode:guided,fx:enabled,canNext:!$('next').disabled||!!overlay(),canPrev:!$('prev').disabled||!!overlay(),dialog:!!overlay(),busy:performance.now()<lock||playing.some(a=>a.playState==='running')}),
 speed:s=>window.rate=s,
 motion:on=>{if(enabled!==on)$('motion').click()},
 theme:t=>{if(!oldPlayer)setTheme(t)},
 cmd:(cmd,arg)=>{
  if(cmd==='replay')return revisit()
  if(cmd==='notes'&&overlay()?.matches('.w-drawer'))return
  if(cmd==='notes')return document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyN'}))
  if(cmd==='close'){overlay()?.close();return}
  if(cmd==='toc'){ $('toc').click();return }
  if(cmd==='range'){
   const slider=one('input[type=range]')
   if(slider){slider.value=arg;slider.dispatchEvent(new Event('input'))}
   return
  }
  if(cmd==='drop'){
   const data=new DataTransfer();data.setData('text/plain',arg[1])
   all('.w-dot')[arg[0]]?.dispatchEvent(new DragEvent('drop',{dataTransfer:data}));return
  }
  if(cmd==='map'){all('.lab-tab')[arg]?.click();return}
  if(cmd==='control'){
   const node=controls()[arg]
   if(node?.click)node.click()
   else if(node)node.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))
   return
  }
  if(overlay()){overlay().close();return}
  $(cmd)?.click()
 }
}
$('full').onclick=()=>parent.screenMode()
document.addEventListener('drop',e=>{
 if(!oldPlayer&&e.isTrusted&&e.target.matches('.w-dot'))parent.mirrorDrop(side,all('.w-dot').indexOf(e.target),e.dataTransfer.getData('text/plain'))
},true)
document.addEventListener('click',e=>{
 if(!e.isTrusted)return
 if(e.target.matches('dialog.w-drawer')){
  const r=e.target.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){
   parent.intercept(side,'close');e.stopImmediatePropagation();return
  }
 }
 const b=e.target.closest('button,[role=button]')
 if(!b)return
 let cmd=b.id,arg
 if(b.matches('.lab-tab')){cmd='map';arg=all('.lab-tab').indexOf(b)}
 else if(b.matches('.geo-dot')){cmd='map';arg=1+all('.geo-dot').indexOf(b)}
 else if(!cmd&&controls().includes(b)){cmd='control';arg=controls().indexOf(b)}
 if(['next','prev','method','resume','map','control','close','toc'].includes(cmd)&&parent.intercept(side,cmd,arg)){
   e.stopImmediatePropagation();e.preventDefault()
 }
},true)
document.addEventListener('input',e=>{
 if(e.isTrusted&&e.target.matches('.w-range'))parent.mirrorSlider(side,e.target.value)
},true)
window.addEventListener('keydown',e=>{
 if(!e.isTrusted||e.target.matches('input,textarea,select'))return
 if(e.target.matches('svg [role=button]')&&['Enter',' '].includes(e.key)&&!e.repeat){
  if(parent.intercept(side,'control',controls().indexOf(e.target))){e.stopImmediatePropagation();e.preventDefault()}
  return
 }
 const cmd=({ArrowRight:'next',ArrowLeft:'prev',PageUp:'prev',PageDown:'next',Escape:'close'})[e.key]||(e.code==='KeyN'?'notes':'')
 if(!cmd||e.repeat||!parent.intercept(side,cmd))return
 e.preventDefault();e.stopImmediatePropagation()
},true)
// A native action inside the frame can change the stage without a host command.
for(const name of ['input','change','click','keydown','drop','close','cancel']){
 window.addEventListener(name,()=>parent.scheduleUpdate(),true)
}
parent.attached(side,window.live)
