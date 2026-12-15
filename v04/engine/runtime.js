let guided=true, enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches,playing=[],lock=0
const pages=data.pages, historyStack=[],seen=new Set(), exposed=new Set(), answers={}, chosen={},done={}
let i=0,k=0,resume=null,reversing=false
const current=()=>pages[i], point=()=>[i,k], key=()=>current().scene?.[k].id || current().id+'-'+k
const el=(tag,text='',cls='',parent=pg)=>{
 const a=document.createElement(tag)
 a.className=cls;a.textContent=text;parent.append(a);return a
}
function button(text,fn,parent,cls='action'){
 const b=el('button',text,cls,parent)
 b.onclick=fn;return b
}
function show(title,write){
 $('dtitle').textContent=title; inside.replaceChildren();write()
 dialog.showModal();dialog.scrollTop=0;alignLines(dialog)
}

// history records the sequential return anchor, never the student's answers.
const visits=new Set()
const locked=()=>performance.now()<lock
function jump(j,t=0,reverse=false,anchor=resume){
 if(!pages[j])return
 if(dialog.open)dialog.close()
 if(!reverse)historyStack.push([...point(),resume])
 const prior=point(), before=enabled?captureMotion():null
 halt()
 i=j;k=t;resume=anchor;reversing=reverse
 paint()
 const duration=playTransition(before,prior)
 lock=performance.now()+(enabled?duration:90)
 pg.focus({preventScroll:true})
 const frame=current().scene?.[k]
 const returned=frame?.overview&&prior[0]===i?frame.nodes.find(n=>n.to===prior[1]):null
 const focus=returned?.id||frame?.focus
 if(focus)one('[data-node="'+focus+'"]')?.focus({preventScroll:true})
}
function back(){
 if(reversing&&locked())return
 if(historyStack.length){
  const [j,t,r]=historyStack.pop()
  jump(j,t,true,r)
 }
}
function detour(j,t=0){
 if(locked()||j===i&&t===k)return
 jump(j,t,false,resume||point())
}
function restore(){
 if(resume)jump(...resume,false,null)
}
function goToPage(j){jump(j,0,false,null)}
function target(){
 const p=current()
 if(resume)return [...resume,null]
 if(p.scene)return k+1<p.scene.length?[i,k+1]:endPage()
 if(p.lab||p.studio){
  const n=p.lab?labTarget(p):studioTarget(p)
  return n==null?endPage():[i,n]
 }
 if(p.cases){
  const n=Math.floor(k/2)
  if(guided&&k%2===0&&casePicks[n]!==p.cases[n][1])return [i,k+1]
  if(n+1<p.cases.length)return [i,(n+1)*2]
 }
 if(p.point&&!k)return [i,1]
 if(guided&&p.type==='quiz'&&k<2&&answers[i]!==p.answer)return [i,k+1]
 if(p.type==='process'&&k<p.images.length-1)return [i,k+1]
 if(p.type==='steps'&&Math.max(k,done[i]||0)<p.options.length)return [i,Math.max(k,done[i]||0)+1]
 return endPage()
}
function endPage(){return i+1<pages.length?[i+1,0]:null}
function forward(){
 if(locked())return
 if(resume)return restore()
 const dest=target()
 if(!dest)return
 const p=current()
 if(p.type==='quiz'&&dest[0]===i){
   exposed.add(i);(log[p.id]??={miss:0,tries:0,practice:0}).shown=true;save()
 }
 jump(...dest)
}
